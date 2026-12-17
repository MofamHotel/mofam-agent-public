---
name: mofam-hotel-contact
description: Get Mofam Hotel & Apartments contact details, address, phone, email and social profiles in Osogbo, Nigeria, and send a guest-confirmed inquiry.
---

# Mofam Hotel & Apartments Contact

Use this skill when a guest wants the phone number, email address, physical address, directions or a contact inquiry for Mofam Hotel & Apartments in Osogbo, Osun State, Nigeria.

## Contact details

- Website: https://mofamhotelandapartment.com/
- Contact page: https://mofamhotelandapartment.com/contact
- Phone: +234 (706) 920-6935
- Email: info@mofamhotelandapartment.com
- Address: 19 Ofatedo Road, Osogbo, Osun State, Nigeria
- Instagram: https://www.instagram.com/mofamhotelandapartments
- Facebook: https://www.facebook.com/share/19CeKxqrAr/
- TikTok: https://www.tiktok.com/@mofamhotelandapartments
- GitHub: https://github.com/MofamHotel

## Workflow

1. Call the MCP tool `get_hotel_info` to read structured contact details and services.
2. To send an inquiry, call `send_contact_message` with the guest's name, email and message only after confirming the details with the guest.
3. If the tool fails or the guest prefers direct contact, provide the phone number and email above.
4. Do not invent live availability or confirm reservations; direct bookings to https://mofamhotelandapartment.com/booking.

## MCP server

- Endpoint: https://mofamhotelandapartment.com/mcp (Streamable HTTP, JSON-RPC 2.0)
- Docs: https://mofamhotelandapartment.com/docs/mcp
- OpenAPI: https://mofamhotelandapartment.com/openapi.json
