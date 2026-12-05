"use client";

import { useSettingsUI, startSettingsPersistence } from "../stores/settings-ui-store";
import { startWorkspacePersistence } from "@/app-shell/workspace-store";
import { useReadingLists } from "@/features/reading-lists/stores/reading-lists-store";
import { useEffect, type PropsWithChildren } from "react";
import { useShapeContext, type ShapeVariant } from "@/shared/lib/shape-context";
import {
  useAccount,
  hydrateAccount,
} from "@/features/profile/stores/account-store";

export function AppearanceProvider({ children }: PropsWithChildren) {
  const { preferences } = useAccount();
  const interfaceSize = useSettingsUI((s) => s.interfaceSize);
  const corners = useSettingsUI((s) => s.corners);
  const { setShape } = useShapeContext();
  // Every Fluid component reads its corners from the shape provider; the
  // provider cross-fades the radii when this changes.
  useEffect(() => {
    const shape = corners.toLowerCase() as ShapeVariant;
    setShape(shape);
    // The app's own radius tokens follow through CSS (see globals.css).
    document.documentElement.dataset.shape = shape;
  }, [corners, setShape]);
  useEffect(() => {
    const settings = startSettingsPersistence();
    const workspace = startWorkspacePersistence((storageError) => useReadingLists.setState({ storageError }));
    return () => { settings(); workspace(); };
  }, []);
  useEffect(() => {
    document.documentElement.style.fontSize =
      interfaceSize === "Large"
        ? "18px"
        : interfaceSize === "Small"
          ? "15px"
          : "16px";
  }, [interfaceSize]);
  useEffect(() => {
    hydrateAccount();
    window.addEventListener("storage", hydrateAccount);
    return () => window.removeEventListener("storage", hydrateAccount);
  }, []);
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    function applyTheme() {
      document.documentElement.classList.toggle(
        "dark",
        preferences.theme === "dark" ||
          (preferences.theme === "system" && media.matches),
      );
    }
    applyTheme();
    document.documentElement.dataset.showDots = String(preferences.showDots);
    document.documentElement.dataset.reduceMotion = String(
      preferences.reduceMotion,
    );
    media.addEventListener("change", applyTheme);
    return () => media.removeEventListener("change", applyTheme);
  }, [preferences]);
  return children;
}
