# mofam-hotel-mcp

MCP server for Mofam Hotel & Apartments in Osogbo, Osun State, Nigeria.

- npm: https://www.npmjs.com/package/mofam-hotel-mcp
- Docs: https://mofamhotelandapartment.com/docs/mcp
- Source: https://github.com/MofamHotel/mofam-agent-public/tree/main/mcp-server

## Install and run

```bash
npx -y mofam-hotel-mcp
```

Or configure a stdio MCP client:

```json
{
  "mcpServers": {
    "mofam-hotel": {
      "command": "npx",
      "args": ["-y", "mofam-hotel-mcp"]
    }
  }
}
```

A hosted remote MCP endpoint is also available:

- Endpoint: https://mofamhotelandapartment.com/mcp
- Docs MCP: https://mofamhotelandapartment.com/mcp/docs
- Server card: https://mofamhotelandapartment.com/mcp/server-card
- MCP API and package page: https://mofamhotelandapartment.com/mcp-server
- Registry metadata: https://mofamhotelandapartment.com/server.json
- Docs: https://mofamhotelandapartment.com/docs/mcp
- OpenAPI specification: https://mofamhotelandapartment.com/openapi.json
- A2A agent card: https://mofamhotelandapartment.com/.well-known/agent-card.json
- Agent authentication guide: https://mofamhotelandapartment.com/auth.md
- Public repository: https://github.com/MofamHotel/mofam-agent-public/tree/main/mcp-server

## Tools

- `get_hotel_info`
- `search_rooms`
- `check_availability`
- `start_booking`
- `send_contact_message`

Every tool declares an `outputSchema`, returns matching `structuredContent` and JSON text, and includes annotations for read-only, destructive, idempotent and open-world behavior. The public MCP server does not store or deliver contact messages or confirm reservations.

Live availability and payment are completed on https://mofamhotelandapartment.com/booking or by phone at +234 (706) 920-6935. Do not invent live inventory or confirm reservations.
