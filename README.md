# Mofam Hotel & Apartments — Public Agent Repository

Public agent-facing assets for **Mofam Hotel & Apartments** in Osogbo, Osun State, Nigeria.

This repository is the public integration and discovery companion to the live website at **https://mofamhotelandapartment.com/**. It contains only public documentation, discovery metadata, skills, manifests, and thin clients that call the public API and MCP endpoints. The production website source, backend logic, private configuration, and secrets are not included here.

## Live public endpoints

- Website: https://mofamhotelandapartment.com/
- Booking: https://mofamhotelandapartment.com/booking
- REST API: https://mofamhotelandapartment.com/v1
- REST API docs: https://mofamhotelandapartment.com/api
- Sandbox: https://mofamhotelandapartment.com/v1/sandbox
- OpenAPI 3.1: https://mofamhotelandapartment.com/openapi.json
- MCP (Streamable HTTP): https://mofamhotelandapartment.com/mcp
- Docs MCP: https://mofamhotelandapartment.com/mcp/docs
- MCP server card: https://mofamhotelandapartment.com/mcp/server-card
- MCP registry metadata: https://mofamhotelandapartment.com/server.json
- CLI docs: https://mofamhotelandapartment.com/cli
- SDK docs: https://mofamhotelandapartment.com/sdk
- NLWeb `/ask`: https://mofamhotelandapartment.com/ask
- Agent authentication guide: https://mofamhotelandapartment.com/auth.md
- Agent instructions: https://mofamhotelandapartment.com/AGENTS.md
- Cursor rules: https://mofamhotelandapartment.com/.cursorrules
- llms.txt: https://mofamhotelandapartment.com/llms.txt

## Repository layout

- `AGENTS.md` — agent instructions and safety rules
- `.cursorrules` — Cursor/agent setup guidance
- `llms.txt` and `docs/llms.txt` — agent-readable indexes
- `api.md` — REST API documentation
- `auth.md` — agent authentication guide
- `index.md` and `docs.md` — public site and developer documentation
- `openapi.json` — OpenAPI 3.1 specification
- `plugin.json` — Agent Plugins 1.0.0 manifest
- `mcp.json` — portable MCP client configuration
- `server.json` — official MCP registry metadata
- `.well-known/` — public discovery metadata mirrors
- `skills/` — public hotel booking, services, contact, and full skills
- `mcp-server/` — thin stdio MCP server package (`mofam-hotel-mcp`)
- `cli/` — thin Node.js CLI package (`mofam-hotel-cli`)
- `sdk/` — thin JavaScript SDK package (`mofam-hotel-sdk`)

## Packages

| Package | Directory | Install / run |
| --- | --- | --- |
| `mofam-hotel-mcp` | `mcp-server/` | `npx -y mofam-hotel-mcp` |
| `mofam-hotel-cli` | `cli/` | `npx -y mofam-hotel-cli hotel` |
| `mofam-hotel-sdk` | `sdk/` | `npm install mofam-hotel-sdk` |

All three packages have `publishConfig.access = "public"`, live documentation homepages, repository metadata pointing to this repository, and npm links:

- MCP server: https://www.npmjs.com/package/mofam-hotel-mcp
- CLI: https://www.npmjs.com/package/mofam-hotel-cli
- SDK: https://www.npmjs.com/package/mofam-hotel-sdk

From a clone of this repository:

```bash
node cli/index.js hotel
npm install ./sdk
node mcp-server/index.js
```

## Safety rules

- Do not invent live room availability or confirm reservations.
- Live availability and payment happen on https://mofamhotelandapartment.com/booking or by phone at +234 (706) 920-6935.
- The public MCP server and clients prepare booking/contact handoffs only; they do not store messages or confirm reservations.
- Never add secrets, tokens, environment files, or private website source to this repository.

## License

MIT. See [LICENSE](LICENSE).
