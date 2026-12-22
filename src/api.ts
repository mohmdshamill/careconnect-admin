import { useCallback, useEffect, useRef, useState } from "react";

// sessionStorage: the admin session ends when the tab closes.
const KEY = "careconnect.admin.token";
export const token = {
  get: () => sessionStorage.getItem(KEY),
  set: (v: string) => sessionStorage.setItem(KEY, v),
  clear: () => sessionStorage.removeItem(KEY),
};

async function request(path: string, method = "GET", body?: unknown) {
  const auth = token.get();
  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(auth ? { Authorization: `Bearer ${auth}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  }).catch(() => {
    throw new Error("Can't reach the server");
  });
  if (!res.ok) {
    if (res.status === 401 && auth) {
      token.clear();
      window.location.assign("/");
    }
    const data = await res.json().catch(() => null);
    throw new Error(data?.message ?? "The server is not responding. Is the backend running?");
  }
  return res;
}

export const api = async <T,>(path: string, method?: string, body?: unknown) =>
  (await (await request(path, method, body)).json()) as T;

export async function download(path: string, filename: string) {
  const url = URL.createObjectURL(await (await request(path)).blob());
  Object.assign(document.createElement("a"), { href: url, download: filename }).click();
  URL.revokeObjectURL(url);
}

export function useFetch<T>(path: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const latest = useRef(path);
  latest.current = path;
  const reload = useCallback(async () => {
    try {
      const result = await api<T>(path);
      if (latest.current === path) {
        setData(result);
        setError("");
      }
    } catch (e) {
      if (latest.current === path) setError((e as Error).message);
    }
  }, [path]);
  useEffect(() => {
    setData(undefined);
    setError("");
    reload();
  }, [reload]);
  return { data, error, reload };
}

/** For requests that answer with no body. */
export const send = async (path: string, method: string, body?: unknown) => void (await request(path, method, body));
