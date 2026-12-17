---
name: mofam-hotel
description: Search rooms, check availability, start bookings and contact Mofam Hotel & Apartments in Osogbo, Osun State, Nigeria.
---

# Mofam Hotel & Apartments

Use this skill when a guest wants to find or book a hotel room or serviced apartment, compare rates, check availability, or contact Mofam Hotel & Apartments in Osogbo, Osun State, Nigeria.

## Contact

- Phone: +234 (706) 920-6935
- Email: info@mofamhotelandapartment.com
- Address: 19 Ofatedo Road, Osogbo, Osun State, Nigeria
- Website: https://mofamhotelandapartment.com/
- Booking: https://mofamhotelandapartment.com/booking

## Room types

- Standard Room: from NGN 35,000 per night, up to 2 guests
- Business Room: from NGN 45,000 per night, up to 2 guests
- Executive Room: from NGN 70,000 per night, up to 3 guests
- Royal Apartment: price on request, up to 4 guests
- VVIP Apartment: price on request, up to 4 guests

## Services

Hotel booking, serviced apartments, spa & wellness, fitness center, valet parking, dining, and business/event facilities.

## How to use

1. For general questions about address, phone, email, amenities or services, call the MCP tool `get_hotel_info`.
2. To find room types and starting rates for a guest count, call `search_rooms`.
3. To check live availability, call `check_availability` with `checkIn` and `checkOut` dates (YYYY-MM-DD) and optional `guests`, then direct the guest to the returned booking URL or call the hotel.
4. To hand the guest to the booking flow, call `start_booking` with dates and guest count and open the returned URL.
5. To send an inquiry, call `send_contact_message` with the guest's name, email and message. Confirm with the guest before sending because it is consequential.

## MCP server

- Endpoint: `https://mofamhotelandapartment.com/mcp` (Streamable HTTP, JSON-RPC, no authentication required)
- Server card: `https://mofamhotelandapartment.com/mcp/server-card`
- Docs: `https://mofamhotelandapartment.com/docs/mcp`

## When not to use

Do not invent live room availability or confirm a reservation yourself; live availability and payment are completed on the booking page or by phone. If a tool call fails, give the guest the direct phone number `+2347069206935` and booking URL.
