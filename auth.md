# auth.md — Agent Authentication for Mofam Hotel & Apartments

This service publishes an [auth.md](https://github.com/workos/auth.md) guide for agents. Public hotel discovery, room search, availability guidance, booking handoff and the public MCP server are available anonymously. Protected guest endpoints use bearer tokens and advertise their resource metadata through `WWW-Authenticate`.

## Step 1 — Discover

<a id="discover"></a>

A protected Mofam endpoint returns a `401 Unauthorized` response with a `WWW-Authenticate` header containing the protected resource metadata URL:

```http
HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer resource_metadata="https://mofamhotelandapartment.com/.well-known/oauth-protected-resource"
```

### 1a. Fetch the Protected Resource Metadata

```http
GET https://mofamhotelandapartment.com/.well-known/oauth-protected-resource
```

Response shape:

```json
{
  "resource": "https://mofamhotelandapartment.com/v1",
  "resource_name": "Mofam Hotel & Apartments REST API",
  "resource_logo_uri": "https://mofamhotelandapartment.com/mofam.webp",
  "authorization_servers": ["https://mofamhotelandapartment.com"],
  "scopes_supported": ["hotel.read", "booking.handoff", "contact.send"],
  "bearer_methods_supported": ["header"]
}
```

Use the `resource` value as the audience (`aud`) when minting an ID-JAG. Surface `resource_name` and `resource_logo_uri` to the user before asking for consent.

### 1b. Fetch the Authorization Server Metadata

<a id="agent_auth"></a>

```http
GET https://mofamhotelandapartment.com/.well-known/oauth-authorization-server
```

The metadata includes the `agent_auth` block:

```json
{
  "issuer": "https://mofamhotelandapartment.com",
  "resource": "https://mofamhotelandapartment.com/v1",
  "authorization_servers": ["https://mofamhotelandapartment.com"],
  "scopes_supported": ["hotel.read", "booking.handoff", "contact.send"],
  "bearer_methods_supported": ["header"],
  "grant_types_supported": ["urn:workos:agent-auth:grant-type:anonymous"],
  "agent_auth": {
    "skill": "https://mofamhotelandapartment.com/auth.md",
    "identity_endpoint": "https://mofamhotelandapartment.com/mcp",
    "identity_types_supported": ["anonymous"],
    "identity_assertion": {
      "assertion_types_supported": []
    }
  }
}
```

`agent_auth.skill` points to this document. `identity_endpoint` is the registration surface advertised by this deployment. `identity_assertion.assertion_types_supported` lists accepted assertion types; it is currently empty because anonymous access is the enabled public method. Do not send an unsupported assertion shape.

## Step 2 — Pick a method

<a id="pick-a-method"></a>

Choose the method that matches what you hold:

1. **A user session that can mint an audience-bound ID-JAG** → use [`identity_assertion` + `id-jag`](#identity_assertion--id-jag).
2. **Only the user's email** → use [`service_auth`](#service_auth) when listed in `agent_auth.identity_types_supported`.
3. **Neither, for public hotel information** → use [`anonymous`](#anonymous).

### `identity_assertion` + `id-jag`

<a id="identity_assertion--id-jag"></a>

<a id="id-jag"></a>

When an identity provider is enabled for this service, mint an ID-JAG with `aud` equal to the protected resource metadata `resource`, `iss` equal to the provider issuer, `email_verified: true` or `phone_number_verified: true`, a fresh `jti`, an `exp` of about five minutes, and `auth_time` for the user's latest authentication.

Register the assertion at the `identity_endpoint`:

```http
POST /agent/identity
Content-Type: application/json

{
  "type": "identity_assertion",
  "assertion_type": "urn:ietf:params:oauth:token-type:id-jag",
  "assertion": "<ID-JAG JWT>"
}
```

If the service returns `interaction_required`, surface the `claim.verification_uri` and `claim.user_code` to the user and follow the claim ceremony. If it returns `login_required`, re-authenticate at the provider and mint a fresh ID-JAG.

### `service_auth`

<a id="service_auth"></a>

When email-based registration is enabled, register with the user's email and complete the claim ceremony:

```http
POST /agent/identity
Content-Type: application/json

{
  "type": "service_auth",
  "login_hint": "user@example.com"
}
```

The response includes `claim.verification_uri`, `claim.user_code`, `claim.expires_in` and `claim.interval`. The user opens the verification URI, signs in, and enters the code on the service page. Poll the token endpoint with `grant_type=urn:workos:agent-auth:grant-type:claim` and `claim_token` until the user completes the ceremony.

### `anonymous`

<a id="anonymous"></a>

The public MCP server at `https://mofamhotelandapartment.com/mcp` and the public `/v1` discovery and handoff endpoints accept anonymous agents. No API key or OAuth token is required for the `get_hotel_info`, `search_rooms`, `check_availability`, `start_booking` and `send_contact_message` tools. They do not expose private guest accounts, payment credentials or staff administration.

If you need to register an anonymous session when an identity endpoint is available, send:

```http
POST /agent/identity
Content-Type: application/json

{ "type": "anonymous" }
```

## Step 3 — Register

<a id="register"></a>

Before sending an `identity_assertion` or `service_auth` body, show the service's `resource_name`, `resource_logo_uri` and requested scopes to the user and obtain consent. Do not send user identity claims for anonymous access.

The registration response can contain an `identity_assertion`, `registration_id`, `registration_type`, `assertion_expires` and scopes. Keep the assertion in memory and proceed to Step 5.

## Step 4 — Claim ceremony

<a id="claim"></a>

When registration returns a `claim` or `claim_attempt` block, surface `verification_uri` and `user_code` to the user in one message. The code must be entered on the service page after signing in; never send the code back to the agent as a chat reply.

If the account is not yet linked, the service may first return a `claim_url` and `claim_token` for `POST /agent/identity/claim`. The claim attempt uses RFC 8628-style fields:

```json
{
  "registration_id": "reg_...",
  "claim_attempt_id": "cla_...",
  "status": "initiated",
  "claim_attempt": {
    "user_code": "123456",
    "expires_in": 600,
    "verification_uri": "https://mofamhotelandapartment.com/claim",
    "interval": 5
  }
}
```

Poll the token endpoint with the claim grant while the user completes the ceremony. Honor `interval`; back off on `slow_down`; restart registration if the registration returns `claim_expired`.

## Step 5 — Exchange the assertion

<a id="exchange"></a>

Exchange the registered `identity_assertion` at the authorization server `token_endpoint` with the RFC 7523 JWT-bearer grant:

```http
POST /oauth2/token
Content-Type: application/x-www-form-urlencoded

grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer
&assertion=<identity_assertion>
&resource=https://mofamhotelandapartment.com/v1
```

Response:

```json
{
  "access_token": "<token>",
  "token_type": "Bearer",
  "expires_in": 3600,
  "scope": "hotel.read booking.handoff contact.send"
}
```

If the response is `invalid_grant`, the assertion is expired or revoked; restart at Step 3 with a fresh assertion.

## Step 6 — Use the access_token

<a id="use-the-access_token"></a>

Send the bearer token on protected endpoints such as `GET https://mofamhotelandapartment.com/v1/guest/profile`:

```http
GET /v1/guest/profile
Authorization: Bearer <access_token>
```

When the access token expires, re-run Step 5 with the same identity assertion. When the assertion itself expires, return to Step 3. Public tools and `/v1/hotel`, `/v1/rooms`, `/v1/availability`, `/v1/bookings` POST, `/v1/sandbox` and `/ask` remain available without a token.

## Errors

<a id="errors"></a>

| Code | Where | What to do |
| --- | --- | --- |
| `anonymous_not_enabled` | `/agent/identity` | Anonymous registration is disabled; choose another enabled method. |
| `service_auth_not_enabled` | `/agent/identity` | Email-based registration is not enabled on this deployment. |
| `issuer_not_enabled` | `/agent/identity` | The ID-JAG issuer is not on the trust list; use another method. |
| `invalid_request` | `/agent/identity` | Fix the body, claims, audience, `jti`, expiry or verified identity. |
| `interaction_required` | `/agent/identity` | Surface the claim block to the user and complete Step 4. |
| `login_required` | `/agent/identity` | Re-authenticate the user at the provider and mint a fresh ID-JAG with recent `auth_time`. |
| `invalid_claim_token` | `/agent/identity/claim` | Restart registration at Step 3. |
| `claimed_or_in_flight` | `/agent/identity/claim` | Already claimed or wrong endpoint; re-read the registration response. |
| `claim_expired` | `/agent/identity/claim` | Restart registration at Step 3. |
| `invalid_grant` | `/oauth2/token` | The assertion is expired, revoked or replayed; restart at Step 3. |
| `unsupported_grant_type` | `/oauth2/token` | Use the JWT-bearer or claim grant only. |
| `authorization_pending` | `/oauth2/token` (claim) | User has not finished; honor `interval` and poll again. |
| `expired_token` | `/oauth2/token` (claim) | Request a fresh claim attempt or restart registration. |
| `slow_down` | `/oauth2/token` (claim) | Increase the polling interval and retry. |
| `rate_limited` (429) | any | Back off and retry after `Retry-After`. |

For REST `/v1` errors the body is structured as `{"error":{"code":"...","message":"...","hint":"..."}}`. Retry 5xx with exponential backoff; do not retry 4xx payloads unchanged.

## Revocation

<a id="revocation"></a>

Access tokens can be revoked at the authorization server `revocation_endpoint` using RFC 7009 form parameters `token=<access_token>&token_type_hint=access_token`. Revocation is idempotent.

If a provider revokes an identity assertion, all access tokens derived from it stop working. On a 401 for a previously valid token, retry the assertion exchange once; if it returns `invalid_grant`, discard the assertion and restart at Step 3.

## Current public deployment

<a id="current-deployment"></a>

- Public MCP: `https://mofamhotelandapartment.com/mcp` (anonymous)
- Docs MCP: `https://mofamhotelandapartment.com/mcp/docs` (anonymous)
- REST API: `https://mofamhotelandapartment.com/v1` (public discovery and handoff; guest profile requires bearer auth)
- Protected endpoint example: `GET https://mofamhotelandapartment.com/v1/guest/profile`
- Protected resource metadata: `https://mofamhotelandapartment.com/.well-known/oauth-protected-resource`
- Authorization server metadata: `https://mofamhotelandapartment.com/.well-known/oauth-authorization-server`
- Web Bot Auth directory: `https://mofamhotelandapartment.com/.well-known/http-message-signatures-directory`
- DID document: `https://mofamhotelandapartment.com/.well-known/did.json`
- OpenAPI: `https://mofamhotelandapartment.com/openapi.json`
- MCP server card: `https://mofamhotelandapartment.com/mcp/server-card`
- Public agent repository: `https://github.com/MofamHotel/mofam-agent-public`

Do not invent live room availability or confirm reservations. Direct guests to `https://mofamhotelandapartment.com/booking` or phone `+2347069206935`.
