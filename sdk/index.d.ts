export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };
export type JsonResponse = Record<string, unknown>;

export const DEFAULT_BASE_URL: string;

export interface MofamClientOptions {
  baseUrl?: string;
  headers?: Record<string, string>;
  fetch?: typeof fetch;
}

export interface MofamRequestOptions {
  method?: string;
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  headers?: Record<string, string>;
}

export interface IdempotentOptions {
  idempotencyKey?: string;
  headers?: Record<string, string>;
}

export interface StayInput {
  checkIn: string;
  checkOut: string;
  guests?: number;
}

export interface ContactInput {
  name: string;
  email: string;
  message: string;
}

export class MofamApiError extends Error {
  status?: number;
  code?: string;
  hint?: string;
  body?: unknown;
  constructor(message: string, details?: { status?: number; code?: string; hint?: string; body?: unknown });
}

export class MofamClient {
  constructor(options?: MofamClientOptions);
  getApiIndex(): Promise<JsonResponse>;
  getHotel(): Promise<JsonResponse>;
  listRooms(params?: { guests?: number; limit?: number; cursor?: string }): Promise<JsonResponse>;
  getRoom(roomId: string): Promise<JsonResponse>;
  checkAvailability(input: StayInput, options?: IdempotentOptions): Promise<JsonResponse>;
  createBookingHandoff(input: StayInput, options?: IdempotentOptions): Promise<JsonResponse>;
  getJob(jobId: string): Promise<JsonResponse>;
  sendContact(input: ContactInput, options?: IdempotentOptions): Promise<JsonResponse>;
  ask(query: string | { text?: string; query?: { text?: string } }, options?: { streaming?: boolean; headers?: Record<string, string> }): Promise<JsonResponse>;
  sandboxIndex(): Promise<JsonResponse>;
  sandboxRooms(): Promise<JsonResponse>;
  sandboxAvailability(input: StayInput): Promise<JsonResponse>;
}
