#!/usr/bin/env node
const DEFAULT_BASE_URL = "https://mofamhotelandapartment.com";

const HELP = `Mofam Hotel & Apartments CLI

Usage:
  mofam-hotel <command> [options]

Commands:
  hotel                                            Show hotel info and rooms
  rooms [--guests N] [--limit N] [--cursor C]      List room types and rates
  room <roomId>                                    Show one room type
  availability --checkin DATE --checkout DATE [--guests N]
                                                   Get availability guidance
  book --checkin DATE --checkout DATE [--guests N] Create booking handoff job
  contact --name NAME --email EMAIL --message TEXT Prepare contact handoff
  ask "question"                                   Query NLWeb /ask
  docs                                             Print documentation URLs
  mcp                                              Print MCP endpoint and config

Global options:
  --base-url URL   API origin (default: ${DEFAULT_BASE_URL}; env MOFAM_API_BASE_URL)
  --json           Compact JSON output
  --help           Show this help

The CLI never creates or confirms reservations and never sends or stores messages.`;

function parseArgv(argv) {
  const positionals = [];
  const options = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--json" || arg === "--help" || arg === "-h") {
      options[arg === "-h" ? "--help" : arg] = true;
    } else if (arg.startsWith("--")) {
      const eq = arg.indexOf("=");
      const key = eq === -1 ? arg.slice(2) : arg.slice(2, eq);
      if (eq !== -1) {
        options[key] = arg.slice(eq + 1);
      } else {
        const next = argv[i + 1];
        if (next === undefined || next.startsWith("--")) {
          options[key] = true;
        } else {
          options[key] = next;
          i += 1;
        }
      }
    } else {
      positionals.push(arg);
    }
  }
  return { positionals, options };
}

function requireOption(options, name) {
  const value = options[name];
  if (value === undefined || value === true || value === "") {
    throw new Error(`Missing required option --${name}`);
  }
  return String(value);
}

function optionalNumber(options, name) {
  if (options[name] === undefined) return undefined;
  const value = Number(options[name]);
  if (!Number.isFinite(value)) throw new Error(`Option --${name} must be a number`);
  return value;
}

function buildUrl(baseUrl, pathname, query) {
  const url = new URL(pathname, `${baseUrl}/`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url;
}

async function request(baseUrl, pathname, { method = "GET", body, query } = {}) {
  const url = buildUrl(baseUrl, pathname, query);
  const headers = { Accept: "application/json" };
  const init = { method, headers };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(body);
  }
  const response = await fetch(url, init);
  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }
  if (!response.ok) {
    const apiError = payload && typeof payload === "object" ? payload.error : null;
    const message = apiError?.message || (typeof payload === "string" ? payload : `Request failed with status ${response.status}`);
    const error = new Error(message);
    error.code = apiError?.code || "api_error";
    error.hint = apiError?.hint;
    error.status = response.status;
    throw error;
  }
  return payload;
}

function print(value, compact) {
  process.stdout.write(`${JSON.stringify(value, null, compact ? 0 : 2)}\n`);
}

async function main() {
  const { positionals, options } = parseArgv(process.argv.slice(2));
  const command = positionals[0];
  if (!command || options["--help"] || command === "help") {
    process.stdout.write(`${HELP}\n`);
    return;
  }

  const baseUrl = String(options["base-url"] || process.env.MOFAM_API_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, "");
  const compact = Boolean(options["--json"]);
  let result;

  switch (command) {
    case "hotel":
      result = await request(baseUrl, "/v1/hotel");
      break;
    case "rooms":
      result = await request(baseUrl, "/v1/rooms", {
        query: {
          guests: optionalNumber(options, "guests"),
          limit: optionalNumber(options, "limit"),
          cursor: options.cursor && options.cursor !== true ? String(options.cursor) : undefined,
        },
      });
      break;
    case "room": {
      const roomId = positionals[1];
      if (!roomId) throw new Error("Missing roomId. Example: mofam-hotel room standard-room");
      result = await request(baseUrl, `/v1/rooms/${encodeURIComponent(roomId)}`);
      break;
    }
    case "availability":
      result = await request(baseUrl, "/v1/availability", {
        method: "POST",
        body: {
          checkIn: requireOption(options, "checkin"),
          checkOut: requireOption(options, "checkout"),
          ...(options.guests !== undefined ? { guests: optionalNumber(options, "guests") } : {}),
        },
      });
      break;
    case "book":
      result = await request(baseUrl, "/v1/bookings", {
        method: "POST",
        body: {
          checkIn: requireOption(options, "checkin"),
          checkOut: requireOption(options, "checkout"),
          ...(options.guests !== undefined ? { guests: optionalNumber(options, "guests") } : {}),
        },
      });
      break;
    case "contact":
      result = await request(baseUrl, "/v1/contact", {
        method: "POST",
        body: {
          name: requireOption(options, "name"),
          email: requireOption(options, "email"),
          message: requireOption(options, "message"),
        },
      });
      break;
    case "ask": {
      const query = positionals.slice(1).join(" ").trim();
      if (!query) throw new Error('Missing question. Example: mofam-hotel ask "rooms for 2 guests"');
      result = await request(baseUrl, "/ask", { method: "POST", body: { query: { text: query } } });
      break;
    }
    case "docs":
      result = {
        docs: `${baseUrl}/docs`,
        restApi: `${baseUrl}/api`,
        mcpApi: `${baseUrl}/mcp-server`,
        cli: `${baseUrl}/cli`,
        sdk: `${baseUrl}/sdk`,
        openapi: `${baseUrl}/openapi.json`,
        llms: `${baseUrl}/llms.txt`,
        auth: `${baseUrl}/auth.md`,
        mcp: `${baseUrl}/mcp`,
        docsMcp: `${baseUrl}/mcp/docs`,
        serverCard: `${baseUrl}/mcp/server-card`,
        registry: `${baseUrl}/server.json`,
      };
      break;
    case "mcp":
      result = {
        endpoint: `${baseUrl}/mcp`,
        docsEndpoint: `${baseUrl}/mcp/docs`,
        serverCard: `${baseUrl}/mcp/server-card`,
        docsServerCard: `${baseUrl}/mcp/docs/server-card`,
        registry: `${baseUrl}/server.json`,
        npmPackage: "mofam-hotel-mcp",
        config: {
          mcpServers: {
            "mofam-hotel": {
              type: "streamable-http",
              url: `${baseUrl}/mcp`,
            },
          },
        },
      };
      break;
    default:
      throw new Error(`Unknown command: ${command}. Run mofam-hotel --help.`);
  }

  print(result, compact);
}

main().catch((error) => {
  const details = [error.code ? `[${error.code}]` : null, error.message, error.hint ? `Hint: ${error.hint}` : null]
    .filter(Boolean)
    .join(" ");
  process.stderr.write(`${details}\n`);
  process.exitCode = 1;
});
