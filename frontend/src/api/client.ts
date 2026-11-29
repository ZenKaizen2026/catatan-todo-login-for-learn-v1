import type { ApiErrorPayload, ErrorCode } from '../types/api';

export const ACCESS_TOKEN_KEY = 'todo_access_token';

const DEFAULT_API_BASE_URL = 'http://localhost:3000';
const DEFAULT_UNAUTHORIZED_MESSAGE =
  'Sesi Anda telah berakhir. Silakan login kembali.';

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: ErrorCode;

  constructor(status: number, code: ErrorCode, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

type UnauthorizedHandler = (message: string) => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;

export function registerUnauthorizedHandler(
  handler: UnauthorizedHandler | null
): void {
  unauthorizedHandler = handler;
}

export function notifyUnauthorized(message?: string): void {
  clearAccessToken();
  if (unauthorizedHandler) {
    unauthorizedHandler(message ?? DEFAULT_UNAUTHORIZED_MESSAGE);
  }
}

export function getAccessToken(): string | null {
  try {
    return window.localStorage.getItem(ACCESS_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAccessToken(token: string): void {
  try {
    window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
  } catch {
    // Abaikan jika storage tidak tersedia
  }
}

export function clearAccessToken(): void {
  try {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  } catch {
    // Abaikan jika storage tidak tersedia
  }
}

export function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL;
  if (typeof configured === 'string' && configured.trim().length > 0) {
    return configured.trim().replace(/\/+$/, '');
  }
  return DEFAULT_API_BASE_URL;
}

export function isMockMode(): boolean {
  const raw = import.meta.env.VITE_USE_MOCK;
  if (typeof raw === 'string') {
    return raw.toLowerCase() !== 'false';
  }
  return true;
}

function isApiErrorPayload(value: unknown): value is ApiErrorPayload {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as { error?: unknown };
  if (typeof candidate.error !== 'object' || candidate.error === null) {
    return false;
  }
  const detail = candidate.error as { code?: unknown; message?: unknown };
  return typeof detail.code === 'string' && typeof detail.message === 'string';
}

export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return fallback;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const token = getAccessToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const url = `${getApiBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      0,
      'INTERNAL_SERVER_ERROR',
      'Gagal terhubung ke server. Periksa koneksi internet Anda lalu coba lagi.'
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  let parsedBody: unknown = null;
  try {
    parsedBody = await response.json();
  } catch {
    parsedBody = null;
  }

  if (!response.ok) {
    if (isApiErrorPayload(parsedBody)) {
      const { code, message } = parsedBody.error;
      if (response.status === 401 && code === 'UNAUTHORIZED') {
        notifyUnauthorized(message);
      }
      throw new ApiError(response.status, code, message);
    }

    if (response.status === 401) {
      notifyUnauthorized(DEFAULT_UNAUTHORIZED_MESSAGE);
      throw new ApiError(401, 'UNAUTHORIZED', DEFAULT_UNAUTHORIZED_MESSAGE);
    }

    throw new ApiError(
      response.status,
      'INTERNAL_SERVER_ERROR',
      'Terjadi kesalahan pada server. Silakan coba lagi nanti.'
    );
  }

  return parsedBody as T;
}
