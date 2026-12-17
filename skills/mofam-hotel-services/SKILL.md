---
name: mofam-hotel-services
description: Answer guest questions about Mofam Hotel & Apartments services in Osogbo, Nigeria: spa and wellness, fitness center, valet parking, dining, events and business facilities.
---

# Mofam Hotel & Apartments Services

Use this skill when a guest asks about amenities, spa treatments, fitness facilities, valet parking, dining, room service, meetings or events at Mofam Hotel & Apartments in Osogbo, Osun State, Nigeria.

## Services

- Spa & wellness treatments: https://mofamhotelandapartment.com/spa-wellness
- Fitness center: https://mofamhotelandapartment.com/fitness-center
- Valet parking and vehicle services: https://mofamhotelandapartment.com/valet-parking
- Dining and room service
- Business, meeting and event facilities
- Hotel booking and serviced apartments: https://mofamhotelandapartment.com/booking

## Workflow

1. For general hotel contact details, amenities and services, call the MCP tool `get_hotel_info`.
2. Use the service page links above for details; do not invent treatment prices, opening hours or availability that are not published.
3. For bookings or service questions, direct the guest to the booking page, phone +234 (706) 920-6935 or email info@mofamhotelandapartment.com.
4. Confirm with the guest before sending an inquiry with `send_contact_message`.

## MCP server

- Endpoint: https://mofamhotelandapartment.com/mcp (Streamable HTTP, JSON-RPC 2.0)
- Docs: https://mofamhotelandapartment.com/docs/mcp
- OpenAPI: https://mofamhotelandapartment.com/openapi.json
