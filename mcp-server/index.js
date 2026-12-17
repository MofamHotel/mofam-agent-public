#!/usr/bin/env node
import readline from "node:readline";

const SITE_URL = "https://mofamhotelandapartment.com";
const HOTEL = {
  name: "Mofam Hotel & Apartments",
  address: "19 Ofatedo Road, Osogbo, Osun State, Nigeria",
  phone: "+2347069206935",
  email: "info@mofamhotelandapartment.com",
  website: SITE_URL,
  bookingUrl: `${SITE_URL}/booking`,
  services: ["Hotel booking", "Serviced apartments", "Spa & wellness", "Fitness center", "Valet parking", "Dining and events"],
};
const ROOMS = [
  { name: "Standard Room", priceFrom: 35000, currency: "NGN", maxGuests: 2 },
  { name: "Business Room", priceFrom: 45000, currency: "NGN", maxGuests: 2 },
  { name: "Executive Room", priceFrom: 70000, currency: "NGN", maxGuests: 3 },
  { name: "Royal Apartment", price: "Price on request", currency: "NGN", maxGuests: 4 },
  { name: "VVIP Apartment", price: "Price on request", currency: "NGN", maxGuests: 4 },
];
const INSTRUCTIONS =
  "Public MCP server for Mofam Hotel & Apartments in Osogbo, Nigeria. Start with get_hotel_info, use search_rooms to compare room types, then check_availability and start_booking for booking handoff. Use send_contact_message to prepare a guest-confirmed inquiry. Do not invent live availability or confirmed reservations; live booking happens at https://mofamhotelandapartment.com/booking or +2347069206935.";

const OUTPUT_SCHEMAS = {
  get_hotel_info: {
    type: "object",
    required: ["name", "address", "phone", "email", "website", "bookingUrl", "services", "rooms"],
    properties: {
      name: { type: "string" },
      address: { type: "string" },
      phone: { type: "string" },
      email: { type: "string", format: "email" },
      website: { type: "string", format: "uri" },
      bookingUrl: { type: "string", format: "uri" },
      services: { type: "array", items: { type: "string" } },
      rooms: { type: "array", items: { type: "object", additionalProperties: true } },
    },
    additionalProperties: true,
  },
  search_rooms: {
    type: "object",
    required: ["rooms", "bookingUrl", "currency", "liveAvailability"],
    properties: {
      rooms: { type: "array", items: { type: "object", additionalProperties: true } },
      requestedGuests: { type: ["integer", "null"] },
      bookingUrl: { type: "string", format: "uri" },
      currency: { type: "string" },
      liveAvailability: { type: "boolean" },
    },
    additionalProperties: true,
  },
  check_availability: {
    type: "object",
    required: ["checkIn", "checkOut", "liveAvailability", "bookingUrl", "phone", "message"],
    properties: {
      checkIn: { type: "string" },
      checkOut: { type: "string" },
      guests: { type: "integer" },
      liveAvailability: { type: "boolean" },
      bookingUrl: { type: "string", format: "uri" },
      phone: { type: "string" },
      message: { type: "string" },
    },
    additionalProperties: true,
  },
  start_booking: {
    type: "object",
    required: ["checkIn", "checkOut", "bookingUrl", "reservationConfirmed", "phone", "message"],
    properties: {
      checkIn: { type: "string" },
      checkOut: { type: "string" },
      guests: { type: "integer" },
      bookingUrl: { type: "string", format: "uri" },
      reservationConfirmed: { type: "boolean" },
      phone: { type: "string" },
      message: { type: "string" },
    },
    additionalProperties: true,
  },
  send_contact_message: {
    type: "object",
    required: ["status", "name", "email", "phone", "hotelEmail", "message"],
    properties: {
      status: { type: "string" },
      name: { type: "string" },
      email: { type: "string" },
      phone: { type: "string" },
      hotelEmail: { type: "string", format: "email" },
      message: { type: "string" },
    },
    additionalProperties: true,
  },
};

const TOOLS = [
  {
    name: "get_hotel_info",
    title: "Get Mofam Hotel & Apartments information",
    description:
      "Get Mofam Hotel & Apartments contact details, address, phone, email, booking URL, amenities, services and room types in Osogbo, Osun State, Nigeria. Use this first for general hotel questions or before choosing a room; returns structured JSON with hotel profile and rooms.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    outputSchema: OUTPUT_SCHEMAS.get_hotel_info,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "search_rooms",
    title: "Search rooms and rates",
    description:
      "Search Mofam Hotel & Apartments room types and starting nightly rates in Nigerian Naira for a guest count, returning matching rooms, occupancy limits and a booking URL. Use this when comparing Standard, Business, Executive, Royal or VVIP options before availability guidance.",
    inputSchema: {
      type: "object",
      properties: { guests: { type: "integer", minimum: 1, maximum: 10, description: "Number of guests staying (1-10)" } },
      additionalProperties: false,
    },
    outputSchema: OUTPUT_SCHEMAS.search_rooms,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "check_availability",
    title: "Check availability guidance",
    description:
      "Get live availability guidance for Mofam Hotel & Apartments for check-in and check-out dates with optional guest count, returning a pre-filled booking URL, phone fallback and a clear note that live inventory is not invented. Use this before start_booking.",
    inputSchema: {
      type: "object",
      properties: {
        checkIn: { type: "string", format: "date", description: "Check-in date (YYYY-MM-DD)" },
        checkOut: { type: "string", format: "date", description: "Check-out date (YYYY-MM-DD)" },
        guests: { type: "integer", minimum: 1, maximum: 10, description: "Number of guests" },
      },
      required: ["checkIn", "checkOut"],
      additionalProperties: false,
    },
    outputSchema: OUTPUT_SCHEMAS.check_availability,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "start_booking",
    title: "Start booking handoff",
    description:
      "Start a Mofam Hotel & Apartments booking handoff by returning the booking page URL with check-in, check-out and guest count pre-filled, plus phone fallback. Use after the guest confirms dates; it prepares handoff and does not confirm a reservation or take payment.",
    inputSchema: {
      type: "object",
      properties: {
        checkIn: { type: "string", format: "date", description: "Check-in date (YYYY-MM-DD)" },
        checkOut: { type: "string", format: "date", description: "Check-out date (YYYY-MM-DD)" },
        guests: { type: "integer", minimum: 1, maximum: 10, description: "Number of guests" },
      },
      required: ["checkIn", "checkOut"],
      additionalProperties: false,
    },
    outputSchema: OUTPUT_SCHEMAS.start_booking,
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true },
  },
  {
    name: "send_contact_message",
    title: "Prepare contact inquiry",
    description:
      "Prepare a contact or booking inquiry for Mofam Hotel & Apartments using the guest's name, email and message, returning handoff guidance with direct phone and email fallback. Confirm the message with the guest before calling; the public MCP server does not store or deliver messages.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", minLength: 1, description: "Sender full name" },
        email: { type: "string", format: "email", description: "Sender email address" },
        message: { type: "string", minLength: 1, description: "Message to the hotel" },
      },
      required: ["name", "email", "message"],
      additionalProperties: false,
    },
    outputSchema: OUTPUT_SCHEMAS.send_contact_message,
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
  },
];

function structured(value) {
  return {
    content: [{ type: "text", text: JSON.stringify(value, null, 2) }],
    structuredContent: value,
  };
}

function bookingUrl(args = {}) {
  const params = new URLSearchParams();
  if (args.checkIn) params.set("checkIn", String(args.checkIn));
  if (args.checkOut) params.set("checkOut", String(args.checkOut));
  if (args.guests) params.set("adults", String(args.guests));
  const query = params.toString();
  return query ? `${HOTEL.bookingUrl}?${query}` : HOTEL.bookingUrl;
}

function callTool(name, args = {}) {
  if (name === "get_hotel_info") return structured({ ...HOTEL, rooms: ROOMS });
  if (name === "search_rooms") {
    const wanted = args.guests ? Number(args.guests) : 0;
    return structured({
      rooms: ROOMS.filter((room) => !wanted || room.maxGuests >= wanted),
      requestedGuests: wanted || null,
      bookingUrl: HOTEL.bookingUrl,
      currency: "NGN",
      liveAvailability: false,
    });
  }
  if (name === "check_availability") {
    const url = bookingUrl(args);
    return structured({
      checkIn: args.checkIn,
      checkOut: args.checkOut,
      ...(args.guests ? { guests: Number(args.guests) } : {}),
      liveAvailability: false,
      bookingUrl: url,
      phone: HOTEL.phone,
      message: `To check live availability for ${args.checkIn} to ${args.checkOut}${args.guests ? ` for ${args.guests} guest(s)` : ""}, complete the booking at ${url} or call ${HOTEL.phone}. Mofam does not provide live inventory through this tool.`,
    });
  }
  if (name === "start_booking") {
    const url = bookingUrl(args);
    return structured({
      checkIn: args.checkIn,
      checkOut: args.checkOut,
      ...(args.guests ? { guests: Number(args.guests) } : {}),
      bookingUrl: url,
      reservationConfirmed: false,
      phone: HOTEL.phone,
      message: `Open the Mofam Hotel & Apartments booking page to choose a room and complete the reservation: ${url}. Live availability and payment happen on the booking page; you can also call ${HOTEL.phone}.`,
    });
  }
  if (name === "send_contact_message" || name === "contact_hotel") {
    return structured({
      status: "handoff_ready",
      name: args.name || "",
      email: args.email || "",
      phone: HOTEL.phone,
      hotelEmail: HOTEL.email,
      message: `Thanks ${args.name || ""}. Your inquiry is ready for Mofam Hotel & Apartments. Send it through the website contact form, email ${HOTEL.email}, or call ${HOTEL.phone}; this public MCP server does not store or deliver messages.`,
    });
  }
  return null;
}

function handle(message) {
  if (!message || typeof message !== "object") return null;
  const { id, method, params } = message;
  if (id === undefined && typeof method === "string" && method.startsWith("notifications/")) return null;
  const reply = (result) => ({ jsonrpc: "2.0", id: id ?? null, result });
  const fail = (code, messageText) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message: messageText } });

  switch (method) {
    case "initialize":
      return reply({
        protocolVersion: params?.protocolVersion || "2025-03-26",
        capabilities: { tools: { listChanged: false }, resources: { listChanged: false, subscribe: false } },
        serverInfo: { name: "mofam-hotel", title: "Mofam Hotel & Apartments", version: "1.0.0" },
        instructions: INSTRUCTIONS,
      });
    case "ping":
      return reply({});
    case "tools/list":
      return reply({ tools: TOOLS });
    case "tools/call": {
      const result = callTool(params?.name, params?.arguments || {});
      if (!result) return fail(-32601, `Unknown tool: ${params?.name}`);
      return reply(result);
    }
    case "resources/list":
      return reply({ resources: [] });
    case "resources/templates/list":
      return reply({ resourceTemplates: [] });
    case "prompts/list":
      return reply({ prompts: [] });
    default:
      return fail(-32601, `Method not found: ${method}`);
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    const response = handle(JSON.parse(trimmed));
    if (response) process.stdout.write(`${JSON.stringify(response)}\n`);
  } catch (error) {
    process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: `Parse error: ${error.message}` } })}\n`);
  }
});
