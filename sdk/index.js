export const DEFAULT_BASE_URL = "https://mofamhotelandapartment.com";

export class MofamApiError extends Error {
  constructor(message, { status, code, hint, body } = {}) {
    super(message);
    this.name = "MofamApiError";
    this.status = status;
    this.code = code;
    this.hint = hint;
    this.body = body;
  }
}

export class MofamClient {
  constructor({ baseUrl = DEFAULT_BASE_URL, headers = {}, fetch: fetchImpl } = {}) {
    this.baseUrl = String(baseUrl).replace(/\/+$/, "");
    this.headers = { ...headers };
    this.fetch = fetchImpl || globalThis.fetch;
    if (typeof this.fetch !== "function") {
      throw new TypeError("A fetch implementation is required. Use Node.js 18+ or pass { fetch }.");
    }
  }

  buildUrl(path, query) {
    const url = new URL(path, `${this.baseUrl}/`);
    if (query) {
      for (const [key, value] of Object.entries(query)) {
        if (value !== undefined && value !== null && value !== "") {
          url.searchParams.set(key, String(value));
        }
      }
    }
    return url;
  }

  async request(path, { method = "GET", body, query, headers = {} } = {}) {
    const url = this.buildUrl(path, query);
    const requestHeaders = { Accept: "application/json", ...this.headers, ...headers };
    const init = { method, headers: requestHeaders };
    if (body !== undefined) {
      requestHeaders["Content-Type"] = "application/json";
      init.body = JSON.stringify(body);
    }

    let response;
    try {
      response = await this.fetch(url, init);
    } catch (error) {
      throw new MofamApiError(`Request to ${url.pathname} failed: ${error?.message || "network error"}`, {
        status: 0,
        code: "network_error",
        hint: "Check connectivity and retry.",
      });
    }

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
      const message =
        (apiError && typeof apiError === "object" && apiError.message) ||
        (typeof payload === "string" && payload) ||
        `Request failed with status ${response.status}`;
      throw new MofamApiError(message, {
        status: response.status,
        code: apiError?.code || "api_error",
        hint: apiError?.hint,
        body: payload,
      });
    }

    return payload;
  }

  withIdempotency(options = {}) {
    const headers = { ...(options.headers || {}) };
    if (options.idempotencyKey) headers["Idempotency-Key"] = options.idempotencyKey;
    return headers;
  }

  getApiIndex() {
    return this.request("/v1");
  }

  getHotel() {
    return this.request("/v1/hotel");
  }

  listRooms({ guests, limit, cursor } = {}) {
    return this.request("/v1/rooms", { query: { guests, limit, cursor } });
  }

  getRoom(roomId) {
    return this.request(`/v1/rooms/${encodeURIComponent(roomId)}`);
  }

  checkAvailability(input, options = {}) {
    return this.request("/v1/availability", {
      method: "POST",
      body: input,
      headers: this.withIdempotency(options),
    });
  }

  createBookingHandoff(input, options = {}) {
    return this.request("/v1/bookings", {
      method: "POST",
      body: input,
      headers: this.withIdempotency(options),
    });
  }

  getJob(jobId) {
    return this.request(`/v1/jobs/${encodeURIComponent(jobId)}`);
  }

  sendContact(input, options = {}) {
    return this.request("/v1/contact", {
      method: "POST",
      body: input,
      headers: this.withIdempotency(options),
    });
  }

  async ask(query, { streaming = false, headers = {} } = {}) {
    const text = typeof query === "string" ? query : query?.query?.text || query?.text || "";
    const body = { query: { text } };
    if (streaming) body.streaming = true;
    const url = this.buildUrl("/ask");
    const response = await this.fetch(url, {
      method: "POST",
      headers: {
        Accept: streaming ? "text/event-stream" : "application/json",
        "Content-Type": "application/json",
        ...this.headers,
        ...headers,
      },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      const apiError = payload?.error;
      throw new MofamApiError(apiError?.message || `Request failed with status ${response.status}`, {
        status: response.status,
        code: apiError?.code || "api_error",
        hint: apiError?.hint,
        body: payload,
      });
    }
    if (!streaming) return response.json();
    const raw = await response.text();
    const events = raw
      .split(/\n\n+/)
      .map((chunk) => {
        const eventLine = chunk.split(/\r?\n/).find((line) => line.startsWith("event:"));
        const dataLine = chunk.split(/\r?\n/).find((line) => line.startsWith("data:"));
        if (!dataLine) return null;
        const dataText = dataLine.slice(5).trim();
        let data = dataText;
        try {
          data = JSON.parse(dataText);
        } catch {}
        return { event: eventLine ? eventLine.slice(6).trim() : "message", data };
      })
      .filter(Boolean);
    return { streaming: true, events };
  }

  sandboxIndex() {
    return this.request("/v1/sandbox");
  }

  sandboxRooms() {
    return this.request("/v1/sandbox/rooms");
  }

  sandboxAvailability(input) {
    return this.request("/v1/sandbox/availability", { method: "POST", body: input });
  }
}
