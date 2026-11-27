const API_URL = import.meta.env.VITE_API_URL || "/api";
const TOKEN_KEY = "englishtech_student_token";

export type ApiError = Error & {
  status?: number;
  payload?: Record<string, unknown>;
};

type ResponseType = "json" | "blob";

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  auth?: boolean;
  responseType?: ResponseType;
};

let unauthorizedHandler: (() => void) | null = null;

/** Chamado quando a API responde 401 numa rota autenticada (sessão expirada). */
export function onUnauthorized(handler: () => void): void {
  unauthorizedHandler = handler;
}

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // storage indisponível (modo privado) — sessão fica só em memória
  }
}

function extractErrorMessage(payload: Record<string, unknown>, status: number): string {
  const errors = payload.errors;

  if (typeof errors === "string" && errors.trim()) {
    return errors;
  }

  if (errors && typeof errors === "object") {
    const messages = Object.values(errors as Record<string, unknown>)
      .flatMap((value) => (Array.isArray(value) ? value : [value]))
      .filter((value): value is string => typeof value === "string" && value.trim().length > 0);

    if (messages.length > 0) {
      return messages[0];
    }
  }

  if (typeof payload.message === "string" && payload.message) {
    return payload.message;
  }

  if (status === 401) return "Sessão expirada. Entre novamente.";
  if (status === 403) return "Acesso não permitido.";
  if (status === 404) return "Registro não encontrado.";

  return "Não foi possível completar a ação. Tente novamente.";
}

export async function api<T = unknown>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers, auth = true, responseType = "json", ...rest } = options;

  const token = getToken();
  const requestHeaders = new Headers(headers);

  if (!requestHeaders.has("Accept")) {
    requestHeaders.set("Accept", responseType === "blob" ? "*/*" : "application/json");
  }

  if (body !== undefined && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }

  if (auth && token) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...rest,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    const error = new Error("Sem conexão com o servidor. Verifique sua internet.") as ApiError;
    error.status = 0;
    throw error;
  }

  if (response.status === 204) {
    return undefined as T;
  }

  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;

    if (response.status === 401 && auth) {
      setToken(null);
      unauthorizedHandler?.();
    }

    const error = new Error(extractErrorMessage(payload, response.status)) as ApiError;
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  if (responseType === "blob") {
    return (await response.blob()) as T;
  }

  return (await response.json().catch(() => ({}))) as T;
}

export function errorMessage(error: unknown, fallback = "Algo deu errado."): string {
  return error instanceof Error && error.message ? error.message : fallback;
}
