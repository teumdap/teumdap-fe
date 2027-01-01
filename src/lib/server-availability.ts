export type ServerAvailability = "available" | "unavailable";

/** @description 서버 연결 상태. fetcher가 응답을 받을 때마다 갱신하고 점검 화면이 구독한다. */
function createServerAvailability() {
  let current: ServerAvailability = "available";
  const listeners = new Set<() => void>();

  function update(next: ServerAvailability) {
    if (current === next) return;
    current = next;
    for (const listener of listeners) listener();
  }

  return {
    markAvailable: () => update("available"),
    markUnavailable: () => update("unavailable"),
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot: () => current,
    getServerSnapshot: (): ServerAvailability => "available",
  } as const;
}

export const serverAvailability = createServerAvailability();
