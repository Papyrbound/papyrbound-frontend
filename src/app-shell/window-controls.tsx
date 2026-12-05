"use client";

import { useEffect, useState } from "react";
import { Copy, Minus, Square, X } from "lucide-react";
import { cn } from "@/shared/lib/utils";

type AppWindow = Awaited<ReturnType<typeof loadWindow>>;

async function loadWindow() {
  const { isTauri } = await import("@tauri-apps/api/core");
  if (!isTauri()) return undefined;
  const { getCurrentWindow } = await import("@tauri-apps/api/window");
  return getCurrentWindow();
}

const button =
  "flex h-full w-11 items-center justify-center text-muted-foreground outline-none transition-colors duration-80 hover:bg-hover hover:text-foreground focus-visible:bg-hover focus-visible:text-foreground [&_svg]:size-3.5";

/**
 * The window's minimise, maximise and close buttons, drawn in the app's own
 * top bar now that the desktop window has no native title bar (as in the
 * Fluid designs). Renders nothing outside the desktop app.
 */
export function WindowControls({ className }: { className?: string }) {
  const [appWindow, setAppWindow] = useState<AppWindow>();
  const [maximized, setMaximized] = useState(false);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let cancelled = false;
    loadWindow().then(async (current) => {
      if (!current || cancelled) return;
      setAppWindow(current);
      setMaximized(await current.isMaximized());
      stop = await current.onResized(async () => setMaximized(await current.isMaximized()));
    });
    return () => { cancelled = true; stop?.(); };
  }, []);

  if (!appWindow) return null;
  return (
    <div role="group" aria-label="Window" className={cn("flex h-full shrink-0 items-stretch", className)}>
      <button type="button" aria-label="Minimise" title="Minimise" className={button} onClick={() => appWindow.minimize()}>
        <Minus aria-hidden="true" />
      </button>
      <button type="button" aria-label={maximized ? "Restore" : "Maximise"} title={maximized ? "Restore" : "Maximise"} className={button} onClick={() => appWindow.toggleMaximize()}>
        {maximized ? <Copy aria-hidden="true" className="-scale-x-100" /> : <Square aria-hidden="true" className="size-3!" />}
      </button>
      <button type="button" aria-label="Close" title="Close" className={cn(button, "hover:bg-[#C42B1C] hover:text-white focus-visible:bg-[#C42B1C] focus-visible:text-white")} onClick={() => appWindow.close()}>
        <X aria-hidden="true" />
      </button>
    </div>
  );
}
