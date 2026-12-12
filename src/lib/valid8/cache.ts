const TTL_MS = 60_000;

type Slot = {
  at: number;
  value?: unknown;
  pending?: Promise<unknown>;
};

const slots = new Map<string, Slot>();

/** Share one database read across concurrent requests, then reuse it for 60 seconds. */
export function remember<T>(key: string, load: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const slot = slots.get(key);
  if (slot?.value !== undefined && now - slot.at < TTL_MS) return Promise.resolve(slot.value as T);
  if (slot?.pending) return slot.pending as Promise<T>;

  const pending = load()
    .then((value) => {
      slots.set(key, { at: Date.now(), value });
      return value;
    })
    .catch((error: unknown) => {
      const current = slots.get(key);
      if (current?.value !== undefined) {
        slots.set(key, { at: current.at, value: current.value });
        return current.value as T;
      }
      slots.delete(key);
      throw error;
    });

  slots.set(key, { at: slot?.at ?? 0, value: slot?.value, pending });
  return pending;
}
