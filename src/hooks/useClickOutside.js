import { useEffect } from "react";

export default function useClickOutside(ref, handler, enabled = true) {
  useEffect(() => {
    if (!enabled) {
      return;
    }

    function handleEvent(event) {
      const element = ref?.current;
      if (!element || element.contains(event.target)) {
        return;
      }
      if (typeof handler === "function") {
        handler(event);
      }
    }

    document.addEventListener("mousedown", handleEvent);
    document.addEventListener("touchstart", handleEvent);

    return () => {
      document.removeEventListener("mousedown", handleEvent);
      document.removeEventListener("touchstart", handleEvent);
    };
  }, [ref, handler, enabled]);
}