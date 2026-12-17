# Mofam Hotel & Apartments API & MCP Documentation

Mofam Hotel & Apartments is a luxury hotel and serviced apartments property at 19 Ofatedo Road, Osogbo, Osun State, Nigeria. This documentation explains how developers and AI agents can discover the hotel, look up contact details, search rooms, check availability guidance, start a booking handoff and send an inquiry.

Live bookings: do not invent live room availability or claim a reservation is confirmed. Live availability and payment happen on the booking page (https://mofamhotelandapartment.com/booking) or by phone at +234 (706) 920-6935.

## Quick start

The main machine interface is a remote Model Context Protocol (MCP) server over Streamable HTTP at `https://mofamhotelandapartment.com/mcp`. It uses JSON-RPC 2.0 and requires no authentication for these public read and handoff tools.

```bash
curl -sS https://mofamhotelandapartment.com/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"docs-example","version":"1.0.0"}}}'
```

List tools:

```bash
curl -sS https://mofamhotelandapartment.com/mcp \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}'
```

Call a tool:

```bash
curl -sS https://mofamhotelandapartment.com/mcp \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"check_availability","arguments":{"checkIn":"2026-12-20","checkOut":"2026-12-22","guests":2}}}'
```

## Endpoints

| Endpoint | Description |
| --- | --- |
| `GET /v1` | Versioned REST API index with docs, OpenAPI, MCP, docs MCP, NLWeb and sandbox URLs. |
| `GET /v1/hotel` | Hotel profile, contact details, services and room summary. |
| `GET /v1/rooms` | Room types and starting rates in NGN with optional `guests`, `limit` and cursor pagination. |
| `POST /v1/availability` | Availability guidance with a pre-filled booking URL; supports `Idempotency-Key`. |
| `POST /v1/bookings` | Create a `202 Accepted` booking handoff job and poll `GET /v1/jobs/{jobId}`. |
| `POST /v1/contact` | Prepare a contact handoff with `mailtoUrl` and direct contact fallback. |
| `GET /v1/sandbox` | Non-persistent sandbox index with sample rooms and availability. |
| `GET /ask`, `POST /ask` | NLWeb v0.55 endpoint returning JSON or SSE streaming answers. |
| `POST /mcp` | MCP Streamable HTTP JSON-RPC endpoint: `initialize`, `tools/list`, `tools/call`, `resources/list`, `resources/read`. |
| `GET /mcp` | Human-readable summary of the MCP server, version and tool names. |
| `GET /mcp/server-card` | MCP server card with title, icon, description and `remotes[].url`. |
| `POST /mcp/docs` | Documentation MCP server with `search_docs`, `get_doc` and `list_docs`. |
| `GET /mcp/docs/server-card` | Docs MCP server card. |
| `GET /server.json` | Official MCP registry metadata for the product server and npm package. |
| `GET /api`, `GET /mcp-server`, `GET /cli`, `GET /sdk` | Dedicated REST API, MCP API, CLI and SDK discovery pages with Markdown twins. |
| `GET /.well-known/ard.json` | Agentic Resource Discovery catalog with DID trust manifests and signatures. |
| `GET /.well-known/ai-catalog.json` | AI Catalog Standard (`specVersion` 0.9) discovery catalog. |
| `GET /.well-known/agent-skills/index.json` | Agent Skills discovery index (v0.2.0) with artifact URL and SHA-256 digest. |
| `GET /openapi.json` | OpenAPI 3.1 specification for the API and MCP surface. |
| `GET /.well-known/agent-card.json` | A2A Agent Card with skills, capabilities and contact endpoint. |
| `GET /auth.md` | Agent authentication guide, plus RFC 9728 and RFC 8414 metadata under `/.well-known/`. |
| `GET /plugin.json` and `GET /mcp.json` | Agent Plugins manifest and MCP server configuration. |
| `GET /llms.txt` | LLM-oriented site and developer index, with focused `/docs/llms.txt` and `/pricing/llms.txt` indexes. |
| `GET /<page>.md` | Markdown twin for content pages, such as `/about.md`, `/pricing.md` and `/docs/mcp.md`. |
| `GET /schema-map.xml` and `GET /schema-feed.jsonl` | Schema Feeds map and JSON Lines schema.org feed. |

## MCP tools

| Tool | Purpose |
| --- | --- |
| `get_hotel_info` | Read contact details, address, amenities, services and room summary. |
| `search_rooms` | Search room types and starting nightly rates in NGN for a guest count. |
| `check_availability` | Return availability guidance and a pre-filled booking URL for dates and guests; never invents live inventory. |
| `start_booking` | Hand the guest to the booking page with check-in, check-out and guest count pre-filled. |
| `send_contact_message` | Prepare a guest inquiry handoff with name, email and message plus direct phone and email fallback; does not store or deliver messages. |

Each tool declares an `outputSchema`, returns matching `structuredContent` and JSON text, and includes annotations for read-only, destructive, idempotent and open-world behavior.

## REST API, CLI and SDK

- [REST API documentation](https://mofamhotelandapartment.com/api): versioned `/v1` API, rate limits, idempotency, pagination, async jobs, sandbox and NLWeb.
- [MCP API and package](https://mofamhotelandapartment.com/mcp-server): product MCP, docs MCP, server cards, `mofam-hotel-mcp` npm package (https://www.npmjs.com/package/mofam-hotel-mcp) and registry metadata.
- [CLI documentation](https://mofamhotelandapartment.com/cli): `mofam-hotel-cli` command reference (npm: https://www.npmjs.com/package/mofam-hotel-cli).
- [JavaScript SDK documentation](https://mofamhotelandapartment.com/sdk): `mofam-hotel-sdk` client for Node.js and browsers (npm: https://www.npmjs.com/package/mofam-hotel-sdk).
- [REST API Markdown](https://mofamhotelandapartment.com/api.md), [MCP API Markdown](https://mofamhotelandapartment.com/mcp-server.md), [CLI Markdown](https://mofamhotelandapartment.com/cli.md) and [SDK Markdown](https://mofamhotelandapartment.com/sdk.md).

## Docs MCP server

The companion documentation MCP server at `https://mofamhotelandapartment.com/mcp/docs` exposes `search_docs`, `get_doc` and `list_docs` for searching and reading these developer docs and discovery files. It is anonymous and read-only.

## WebMCP

The homepage registers five browser tools with `document.modelContext.registerTool()` and falls back to `navigator.modelContext` only when needed. Every tool declares an `inputSchema`, an `outputSchema`, a concise description of what it does and returns, and an `execute` handler returning structured JSON. Read-only tools declare `readOnlyHint: true`; booking handoff and inquiry sending declare `consequentialHint: true`.

## Agent plugin and skills

The public GitHub repository https://github.com/MofamHotel/mofam-agent-public (organization: https://github.com/MofamHotel) contains `AGENTS.md`, `.cursorrules`, a `plugin.json` manifest conforming to Agent Plugins 1.0.0, `mcp.json`, and hotel skills. Focused skills: https://mofamhotelandapartment.com/skills/mofam-hotel-booking/SKILL.md, https://mofamhotelandapartment.com/skills/mofam-hotel-services/SKILL.md, https://mofamhotelandapartment.com/skills/mofam-hotel-contact/SKILL.md, and the full https://mofamhotelandapartment.com/skills/mofam-hotel/SKILL.md. Installable npm packages: `mofam-hotel-mcp` (https://www.npmjs.com/package/mofam-hotel-mcp), `mofam-hotel-cli` (https://www.npmjs.com/package/mofam-hotel-cli) and `mofam-hotel-sdk` (https://www.npmjs.com/package/mofam-hotel-sdk).

## Discovery files

- https://mofamhotelandapartment.com/.well-known/ard.json - ARD catalog with DID trust manifests
- https://mofamhotelandapartment.com/.well-known/ai-catalog.json - AI catalog
- https://mofamhotelandapartment.com/.well-known/mcp/server-card.json - MCP server card
- https://mofamhotelandapartment.com/.well-known/agent-skills/index.json - Agent Skills index
- https://mofamhotelandapartment.com/.well-known/api-catalog - RFC 9727 linkset
- https://mofamhotelandapartment.com/.well-known/did.json - DID document
- https://mofamhotelandapartment.com/.well-known/http-message-signatures-directory - Web Bot Auth JWKS directory
- https://mofamhotelandapartment.com/openapi.json - OpenAPI 3.1 specification
- https://mofamhotelandapartment.com/server.json - MCP registry metadata
- https://mofamhotelandapartment.com/.well-known/agent-card.json - A2A Agent Card
- https://mofamhotelandapartment.com/auth.md - auth.md agent authentication guide
- https://mofamhotelandapartment.com/.well-known/oauth-protected-resource - RFC 9728 metadata
- https://mofamhotelandapartment.com/.well-known/oauth-authorization-server - RFC 8414 metadata
- https://mofamhotelandapartment.com/schema-map.xml - Schema Feeds map
- https://mofamhotelandapartment.com/schema-feed.jsonl - Schema Feeds JSONL feed
- https://mofamhotelandapartment.com/pricing - pricing page
- https://mofamhotelandapartment.com/privacy - privacy policy
- https://mofamhotelandapartment.com/sitemap.xml - XML sitemap

## Contact

Mofam Hotel & Apartments
19 Ofatedo Road, Osogbo, Osun State, Nigeria
Phone: +234 (706) 920-6935
Email: info@mofamhotelandapartment.com
