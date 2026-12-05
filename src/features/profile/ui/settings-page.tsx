"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSettingsUI } from "../stores/settings-ui-store";

/** Settings live in a dialog now; an old /settings link opens it over Reading Now. */
export function SettingsPage() {
  const router = useRouter();
  useEffect(() => {
    useSettingsUI.getState().patch({ open: true });
    router.replace("/");
  }, [router]);
  return null;
}
