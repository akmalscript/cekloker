"use client";

import { useEffect } from "react";

/**
 * Runs `onRestore` when the browser brings the page back from the back/forward
 * cache, which keeps the old state (for example a spinner started before
 * leaving for Google). Pass a stable function, such as one from useCallback.
 */
export function usePageRestore(onRestore: () => void): void {
  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) onRestore();
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, [onRestore]);
}
