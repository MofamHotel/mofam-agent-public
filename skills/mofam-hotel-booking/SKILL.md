---
name: mofam-hotel-booking
description: Search room types, compare starting nightly rates in NGN, check availability guidance and hand a guest to Mofam Hotel & Apartments booking in Osogbo, Nigeria.
---

# Mofam Hotel & Apartments Booking

Use this skill when a guest wants to book a hotel room or serviced apartment at Mofam Hotel & Apartments, compare room types, or check availability in Osogbo, Osun State, Nigeria.

## Booking essentials

- Booking page: https://mofamhotelandapartment.com/booking
- Pricing page: https://mofamhotelandapartment.com/pricing
- Phone: +234 (706) 920-6935
- Email: info@mofamhotelandapartment.com
- Address: 19 Ofatedo Road, Osogbo, Osun State, Nigeria

## Room types and starting rates

- Standard Room: from NGN 35,000 per night, up to 2 guests
- Business Room: from NGN 45,000 per night, up to 2 guests
- Executive Room: from NGN 70,000 per night, up to 3 guests
- Royal Apartment: price on request, up to 4 guests
- VVIP Apartment: price on request, up to 4 guests

## Workflow

1. Call MCP tool `search_rooms` with the guest count to compare room types and starting rates.
2. Call `check_availability` with `checkIn`, `checkOut` (YYYY-MM-DD) and optional `guests` to return the pre-filled booking URL.
3. Call `start_booking` only after confirming dates and guest count with the guest, then open the returned URL.
4. Do not invent live availability or confirm a reservation; live availability, final rates and payment happen on the booking page or by phone.

## MCP server

- Endpoint: https://mofamhotelandapartment.com/mcp (Streamable HTTP, JSON-RPC 2.0)
- Docs: https://mofamhotelandapartment.com/docs/mcp
- Server card: https://mofamhotelandapartment.com/mcp/server-card
- OpenAPI: https://mofamhotelandapartment.com/openapi.json
