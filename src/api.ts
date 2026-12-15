const LOCAL_TOKEN_KEY = 'netwise_remember_token_v1';
const SESSION_TOKEN_KEY = 'netwise_session_token_v1';

function readInitialToken(): string {
  try {
    const remembered = localStorage.getItem(LOCAL_TOKEN_KEY);
    if (remembered) return remembered;
    const temp = sessionStorage.getItem(SESSION_TOKEN_KEY);
    if (temp) return temp;
  } catch {
    // ignore restricted storage
  }
  return '';
}

let inMemorySessionToken = readInitialToken();

export class ApiError extends Error {
  status: number;
  payload: Record<string, unknown>;

  constructor(message: string, status: number, payload: Record<string, unknown> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

export function setSessionToken(token: string, rememberMe = true): void {
  inMemorySessionToken = token;
  try {
    if (rememberMe && token) {
      localStorage.setItem(LOCAL_TOKEN_KEY, token);
      sessionStorage.removeItem(SESSION_TOKEN_KEY);
    } else if (token) {
      localStorage.removeItem(LOCAL_TOKEN_KEY);
      sessionStorage.setItem(SESSION_TOKEN_KEY, token);
    } else {
      clearSessionToken();
    }
  } catch {
    // ignore restricted storage
  }
}

export function getSessionToken(): string {
  return inMemorySessionToken;
}

export function clearSessionToken(): void {
  inMemorySessionToken = '';
  try {
    localStorage.removeItem(LOCAL_TOKEN_KEY);
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
  } catch {
    // ignore restricted storage
  }
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    headers?: Record<string, string>;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'NetWise-SPA',
    ...(options.headers || {}),
  };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (!headers.Authorization && inMemorySessionToken) {
    headers.Authorization = `Bearer ${inMemorySessionToken}`;
  }

  const res = await fetch(path, {
    method: options.method || 'GET',
    headers,
    credentials: 'include',
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const data = (await res.json().catch(() => ({}))) as T & {
    error?: string;
  } & Record<string, unknown>;
  if (!res.ok) {
    throw new ApiError(
      data.error || `Request failed (${res.status})`,
      res.status,
      data
    );
  }
  return data;
}
