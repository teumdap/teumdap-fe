import { useSyncExternalStore } from "react";
import { serverAvailability } from "@/lib/server-availability";

export function useServerAvailability() {
  return useSyncExternalStore(
    serverAvailability.subscribe,
    serverAvailability.getSnapshot,
    serverAvailability.getServerSnapshot,
  );
}
