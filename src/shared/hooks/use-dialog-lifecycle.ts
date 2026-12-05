"use client";

import { useEffect, useRef, type RefObject } from "react";
import { exitFallbackMs, spring } from "@/shared/lib/springs";

/**
 * Runs `onClosed` once a dialog has closed and its exit animation has had time to finish.
 * Fluid's Dialog has no close-complete callback, so editors that unmount themselves wait here.
 */
export function useAfterDialogClose(open: boolean, onClosed: () => void) {
  const latest = useRef(onClosed);
  useEffect(() => { latest.current = onClosed; });
  useEffect(() => {
    if (open) return;
    // Dialogs exit on the slow spring tier.
    const timer = setTimeout(() => latest.current(), exitFallbackMs(spring.slow));
    return () => clearTimeout(timer);
  }, [open]);
}

/** Moves focus to `target` each time a dialog opens, in place of Base UI's initialFocus. */
export function useInitialFocus(target: RefObject<HTMLElement | null>, open = true) {
  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => target.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [target, open]);
}
