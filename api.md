# Mofam Hotel & Apartments REST API

Mofam Hotel & Apartments is a luxury hotel and serviced apartments property at 19 Ofatedo Road, Osogbo, Osun State, Nigeria. The versioned REST API lives at `https://mofamhotelandapartment.com/v1` and provides hotel information, room types and starting rates in NGN, availability guidance, booking handoff jobs, contact handoff and sandbox endpoints.

Live availability and payment happen on https://mofamhotelandapartment.com/booking or by phone at +234 (706) 920-6935. Do not invent live inventory or claim a reservation is confirmed.

## Quick start

```bash
# API index
curl -sS https://mofamhotelandapartment.com/v1

# Hotel profile and room summary
curl -sS https://mofamhotelandapartment.com/v1/hotel

# Room search with cursor pagination
curl -sS 'https://mofamhotelandapartment.com/v1/rooms?guests=2&limit=5'

# Availability guidance with idempotency
curl -sS https://mofamhotelandapartment.com/v1/availability \
  -H 'Content-Type: application/json' \
  -H 'Idempotency-Key: stay-2026-12-20-2-guests' \
  -d '{"checkIn":"2026-12-20","checkOut":"2026-12-22","guests":2}'
```

## Authentication

Public discovery and handoff endpoints are anonymous. Protected guest endpoints return `401 Unauthorized` with `WWW-Authenticate: Bearer resource_metadata="https://mofamhotelandapartment.com/.well-known/oauth-protected-resource"` until bearer authentication is configured. That metadata names the protected resource `https://mofamhotelandapartment.com/v1`, which covers all `/v1` guest endpoints.

- Agent authentication guide: https://mofamhotelandapartment.com/auth.md
- Protected resource metadata: https://mofamhotelandapartment.com/.well-known/oauth-protected-resource
- Authorization server metadata: https://mofamhotelandapartment.com/.well-known/oauth-authorization-server

## Headers and conventions

- `X-API-Version: 1.0.0` and `Link` to the OpenAPI specification on `/v1` responses.
- Rate limit: 240 requests per 60-second window. Responses include `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` and `RateLimit-Policy`; `429` responses include `Retry-After`.
- `Idempotency-Key` on `POST /v1/availability`, `POST /v1/bookings` and `POST /v1/contact`. Keys must be 8-128 characters using letters, digits, dot, underscore, colon or hyphen and are retained for 24 hours. Replays include `Idempotent-Replayed: true`.
- Pagination: `GET /v1/rooms` returns `data` and `pagination` with `limit`, `count`, `total`, `hasMore` and `nextCursor`. Pass `nextCursor` as `cursor` for the next page.
- Async jobs: `POST /v1/bookings` returns `202 Accepted` with `Location: /v1/jobs/{jobId}` and `Retry-After`. Jobs expire after one hour.
- Errors use `{"error":{"code":"...","message":"...","hint":"..."}}`.
- Sandbox responses include `X-Sandbox: true` and are never persisted.

## Endpoints

| Method and path | Purpose | Notes |
| --- | --- | --- |
| `GET /v1` | API index | Version and discovery URLs for docs, OpenAPI, MCP, docs MCP, NLWeb and sandbox. |
| `GET /v1/hotel` | Hotel profile | Name, address, phone, email, website, booking URL, services and rooms. |
| `GET /v1/rooms` | List room types | Optional `guests` (1-10), `limit` (1-5) and opaque `cursor`. |
| `GET /v1/rooms/{roomId}` | Single room type | Slugs: `standard-room`, `business-room`, `executive-room`, `royal-apartment`, `vvip-apartment`. |
| `POST /v1/availability` | Availability guidance | Requires valid `checkIn` and `checkOut` (YYYY-MM-DD), optional `guests`. Returns `liveAvailability: false` and a pre-filled booking URL. |
| `POST /v1/bookings` | Create booking handoff job | Returns `202 Accepted` and a job URL. Does not create or confirm a reservation. |
| `GET /v1/jobs/{jobId}` | Poll async job | Returns `queued` or `completed` plus the booking handoff result. |
| `POST /v1/contact` | Contact handoff | Validates `name`, `email` and `message`; returns `mailtoUrl`, phone and email fallback. Does not store messages. |
| `GET /v1/guest/profile` | Protected example | Returns `401` with `WWW-Authenticate` until bearer authentication is configured. |
| `GET /v1/bookings` | Protected example | Returns `401` with `WWW-Authenticate` until bearer authentication is configured. |
| `GET /v1/sandbox` | Sandbox index | Returns sandbox endpoints and notes. |
| `GET /v1/sandbox/rooms` | Sample rooms | Returns rooms with sample availability labels. |
| `POST /v1/sandbox/availability` | Sample availability | Returns sample room availability and a booking URL for testing. |
| `GET /ask`, `POST /ask` | NLWeb endpoint | Accepts `?query=...` or `{"query":{"text":"..."}}`; returns JSON or SSE streaming. |

## Example responses

```json
{
  "checkIn": "2026-12-20",
  "checkOut": "2026-12-22",
  "guests": 2,
  "liveAvailability": false,
  "availability": "check_booking_page_or_phone",
  "bookingUrl": "https://mofamhotelandapartment.com/booking?checkIn=2026-12-20&checkOut=2026-12-22&adults=2",
  "phone": "+2347069206935"
}
```

```json
{
  "jobId": "job_...",
  "type": "booking_handoff",
  "status": "queued",
  "pollUrl": "https://mofamhotelandapartment.com/v1/jobs/job_...",
  "retryAfterSeconds": 1
}
```

```json
{
  "error": {
    "code": "invalid_dates",
    "message": "checkIn and checkOut must be valid YYYY-MM-DD dates.",
    "hint": "Example: 2026-12-20 and 2026-12-22."
  }
}
```

## Sandbox and test mode

Use the non-persistent sandbox surface at https://mofamhotelandapartment.com/v1/sandbox to exercise the API without touching production data:

```bash
curl -sS https://mofamhotelandapartment.com/v1/sandbox
curl -sS https://mofamhotelandapartment.com/v1/sandbox/rooms

curl -sS https://mofamhotelandapartment.com/v1/sandbox/availability \
  -H 'Content-Type: application/json' \
  -d '{"checkIn":"2026-12-20","checkOut":"2026-12-22","guests":2}'
```

Sandbox responses include `X-Sandbox: true`, `sandbox: true`, `writesPersisted: false` and sample availability only. They never create reservations, send messages or write production data.

## NLWeb /ask

```bash
curl -sS 'https://mofamhotelandapartment.com/ask?query=rooms%20for%202%20guests' \
  -H 'Accept: application/json'
```

Responses use the NLWeb v0.55 envelope with `_meta.response_type: "answer"` and `_meta.version: "0.55"`.

Request SSE streaming with `Accept: text/event-stream`, `?streaming=true`, `{"streaming":true}` or `{"prefer":{"streaming":true}}`. Streams follow NLWeb v0.55 SSE events named `start`, `result`, `error` and `complete`. `start` and `result` carry `_meta.response_type: "answer"`, `_meta.version: "0.55"` and `_meta.streaming: true`; each `result` carries `index` and `item`; `complete` carries the final `_meta`.

## Legacy API

`/api/send-email` and `/api/feedback-analysis` are deprecated. Responses include `Deprecation`, `Sunset`, `Link` and `Warning` headers pointing to `/v1`. Use `POST /v1/contact` for public contact handoff.

## Related resources

- OpenAPI 3.1 specification: https://mofamhotelandapartment.com/openapi.json
- REST API page: https://mofamhotelandapartment.com/api
- MCP server docs: https://mofamhotelandapartment.com/docs/mcp
- MCP API and package page: https://mofamhotelandapartment.com/mcp-server
- CLI: https://mofamhotelandapartment.com/cli
- SDK: https://mofamhotelandapartment.com/sdk
- API catalog: https://mofamhotelandapartment.com/.well-known/api-catalog
- AI catalog: https://mofamhotelandapartment.com/.well-known/ai-catalog.json
- ARD catalog: https://mofamhotelandapartment.com/.well-known/ard.json
- Public agent repository: https://github.com/MofamHotel/mofam-agent-public

## Contact

Mofam Hotel & Apartments
19 Ofatedo Road, Osogbo, Osun State, Nigeria
Phone: +234 (706) 920-6935
Email: info@mofamhotelandapartment.com
