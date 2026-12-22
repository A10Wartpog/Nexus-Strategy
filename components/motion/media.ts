import { useSyncExternalStore } from "react";

// Phones and tablets: the same boundary as Tailwind's `max-lg:`
export const NARROW = "(width < 64rem)";

const subscribe = (onChange: () => void) => {
  const query = matchMedia(NARROW);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

// False on the server, so hydration matches the desktop markup
export function useNarrow() {
  return useSyncExternalStore(
    subscribe,
    () => matchMedia(NARROW).matches,
    () => false,
  );
}
