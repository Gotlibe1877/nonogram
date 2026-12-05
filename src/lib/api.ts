import type { AccountExport } from "@/lib/account";

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");
const AUTH_KEY = "nonogram:auth";

export const apiEnabled = API_URL.length > 0;

export type CloudUser = {
  id: string;
  email: string;
};

export type CloudAuth = {
  token: string;
  record: CloudUser;
};

export function readCloudAuth(): CloudAuth | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      typeof (parsed as CloudAuth).token === "string" &&
      typeof (parsed as CloudAuth).record?.id === "string" &&
      typeof (parsed as CloudAuth).record?.email === "string"
    ) {
      return parsed as CloudAuth;
    }
  } catch {
    /* localStorage может быть недоступен */
  }
  return null;
}

export function saveCloudAuth(auth: CloudAuth) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
}

export function clearCloudAuth() {
  localStorage.removeItem(AUTH_KEY);
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  token?: string,
): Promise<T> {
  if (!API_URL) throw new Error("API is not configured");

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: token } : {}),
      ...init.headers,
    },
  });

  if (response.status === 401) clearCloudAuth();
  if (!response.ok) {
    let message = `API error ${response.status}`;
    try {
      const body = (await response.json()) as { message?: string };
      if (body.message) message = body.message;
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

async function requestVoid(
  path: string,
  init: RequestInit = {},
  token?: string,
): Promise<void> {
  if (!API_URL) throw new Error("API is not configured");

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: token } : {}),
      ...init.headers,
    },
  });

  if (!response.ok) {
    let message = `API error ${response.status}`;
    try {
      const body = (await response.json()) as { message?: string };
      if (body.message) message = body.message;
    } catch {
      /* тело может быть пустым */
    }
    throw new Error(message);
  }
}

/** Письмо со ссылкой на сброс пароля. Ответ одинаковый для любого email. */
export async function requestPasswordReset(email: string): Promise<void> {
  return requestVoid("/api/collections/users/request-password-reset", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

/** Установка нового пароля по токену из письма. */
export async function confirmPasswordReset(
  token: string,
  password: string,
  passwordConfirm: string,
): Promise<void> {
  return requestVoid("/api/collections/users/confirm-password-reset", {
    method: "POST",
    body: JSON.stringify({ token, password, passwordConfirm }),
  });
}

/** Повторная отправка письма с подтверждением email. */
export async function requestEmailVerification(email: string): Promise<void> {
  return requestVoid("/api/collections/users/request-verification", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

/** Подтверждение email по токену из письма. */
export async function confirmEmailVerification(token: string): Promise<void> {
  return requestVoid("/api/collections/users/confirm-verification", {
    method: "POST",
    body: JSON.stringify({ token }),
  });
}

export async function login(email: string, password: string): Promise<CloudAuth> {
  return request<CloudAuth>("/api/collections/users/auth-with-password", {
    method: "POST",
    body: JSON.stringify({ identity: email, password }),
  });
}

export async function register(
  email: string,
  password: string,
): Promise<CloudAuth> {
  await request("/api/collections/users/records", {
    method: "POST",
    body: JSON.stringify({
      email,
      password,
      passwordConfirm: password,
      emailVisibility: false,
    }),
  });
  return login(email, password);
}

export async function logout() {
  clearCloudAuth();
}

/** Отмечает активность аккаунта: по ней удаляются заброшенные аккаунты. */
export async function touchAccount(auth: CloudAuth): Promise<void> {
  return requestVoid(
    `/api/collections/users/records/${encodeURIComponent(auth.record.id)}`,
    {
      method: "PATCH",
      body: JSON.stringify({ lastSeenAt: new Date().toISOString() }),
    },
    auth.token,
  );
}

/**
 * Удаляет аккаунт навсегда: пароль подтверждает, что действие выполняет владелец.
 * Запись пользователя удаляется каскадом вместе с облачным прогрессом.
 */
export async function deleteAccount(
  auth: CloudAuth,
  password: string,
): Promise<void> {
  let fresh: CloudAuth;
  try {
    fresh = await login(auth.record.email, password);
  } catch {
    throw new Error("invalid-password");
  }

  await requestVoid(
    `/api/collections/users/records/${encodeURIComponent(auth.record.id)}`,
    { method: "DELETE" },
    fresh.token,
  );
  clearCloudAuth();
}

type ProgressRecord = {
  id: string;
  data: AccountExport;
};

export async function fetchCloudProgress(
  auth: CloudAuth,
): Promise<ProgressRecord | null> {
  const filter = encodeURIComponent(`user="${auth.record.id}"`);
  const result = await request<{ items: ProgressRecord[] }>(
    `/api/collections/progress/records?perPage=1&filter=${filter}`,
    {},
    auth.token,
  );
  return result.items[0] ?? null;
}

export async function saveCloudProgress(
  auth: CloudAuth,
  recordId: string | null,
  data: AccountExport,
): Promise<ProgressRecord> {
  const body = JSON.stringify({ user: auth.record.id, data });

  if (recordId) {
    return request<ProgressRecord>(
      `/api/collections/progress/records/${recordId}`,
      { method: "PATCH", body },
      auth.token,
    );
  }

  return request<ProgressRecord>(
    "/api/collections/progress/records",
    { method: "POST", body },
    auth.token,
  );
}
