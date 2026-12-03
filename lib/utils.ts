import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Shape of a single row returned by the `/users` backend function. */
export interface UserRow {
  id?: string | number;
  'First Name'?: string;
  'Last Name'?: string;
  Email?: string;
  City?: string;
  Country?: string;
  Occupation?: string;
  [key: string]: any;
}

/** Successful response shape from the `/users` backend function. */
export interface UsersResult {
  users: UserRow[];
}

/** Error payload returned by the backend so the UI can react to specific codes. */
export interface UsersApiErrorBody {
  error?: unknown;
  code?: unknown;
}

/**
 * Error thrown by `getUsers()` that preserves the backend `code` (for example
 * `MISSING_ENV`) and the HTTP status so the UI can render a specific message.
 */
export class UsersApiError extends Error {
  code?: string;
  status?: number;

  constructor(message: string, opts?: { code?: string; status?: number }) {
    super(message);
    this.name = 'UsersApiError';
    this.code = opts?.code;
    this.status = opts?.status;
    // Restore prototype chain for environments that downlevel classes.
    Object.setPrototypeOf(this, UsersApiError.prototype);
  }
}

const REQUEST_TIMEOUT_MS = 10000;
const TIMEOUT_MESSAGE = 'Request timed out. Please try again.';

export async function getUsers(): Promise<UsersResult> {
  const host =
    process.env.NODE_ENV === 'development' ? 'http://localhost:8088' : '';

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(`${host}/users`, { signal: controller.signal });

    if (!res.ok) {
      // Try to surface the backend's real error message when it is JSON.
      let body: UsersApiErrorBody | undefined;
      try {
        body = (await res.json()) as UsersApiErrorBody;
      } catch {
        body = undefined;
      }

      const rawError = body?.error;
      const message =
        typeof rawError === 'string' && rawError.trim()
          ? rawError.trim()
          : `HTTP ${res.status}`;
      const code = typeof body?.code === 'string' ? body.code : undefined;

      throw new UsersApiError(message, { code, status: res.status });
    }

    return (await res.json()) as UsersResult;
  } catch (error) {
    if (error instanceof UsersApiError) {
      throw error;
    }
    // `AbortController` rejections surface as an `AbortError` DOMException.
    if (error instanceof Error && error.name === 'AbortError') {
      throw new UsersApiError(TIMEOUT_MESSAGE, { code: 'TIMEOUT' });
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}
