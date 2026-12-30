import { commonText, serverMessages } from "@/lib/text";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const TOKEN_KEY = "mla_token";

// An error that carries the HTTP status (401, 404, ...) and optional server code
export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function friendlyError(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    const translated = serverMessages[err.message];
    if (translated) return translated;
    return fallback;
  }
  return fallback;
}

// The login token lives in the browser
export const tokenStore = {
  get(): string | null {
    if (typeof window === "undefined") return null;
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token: string) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {}
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {}
  },
};

type Options = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  auth?: boolean; // attach the token (default true)
};

// Usage: const data = await api<ResponseType>("/api/courses")
export async function api<T>(
  path: string,
  { method = "GET", body, auth = true }: Options = {}
): Promise<T> {
  const headers: Record<string, string> = {};

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  const token = auth ? tokenStore.get() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(commonText.serverUnreachable, 0);
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const code = typeof data.code === "string" ? data.code : undefined;
    const error = new ApiError(
      data.message || commonText.somethingWentWrong,
      res.status,
      code
    );

    // A blocked account loses its token and is sent to the blocked page.
    // Sign-in is called with auth: false, so the form can show the message itself.
    if (code === "ACCOUNT_BLOCKED" && token) {
      tokenStore.clear();
      if (typeof window !== "undefined") {
        // Full navigation is intentional here: it clears in-memory auth state too
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/blocked");
      }
    }

    throw error;
  }

  return data as T;
}