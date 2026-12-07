export async function fetchJson<T>(input: string, init?: RequestInit): Promise<T> {
  const response = await fetch(input, {
    cache: "no-store",
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const payload = (await response.json().catch(() => null)) as
    | (T & { error?: string; message?: string })
    | null;

  if (!response.ok || payload === null) {
    const message =
      payload?.error ?? payload?.message ?? `Request failed (${response.status}).`;
    throw new Error(message);
  }

  return payload as T;
}
