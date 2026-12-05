"use client";

import { useSettingsUI } from "../stores/settings-ui-store";
import { EditProfileDialog } from "./edit-profile-dialog";
import { SettingsDialog } from "./settings-dialog";

/** Settings open over whatever page you're on, as in the Fluid design. */
export function SettingsHost() {
  const editing = useSettingsUI((state) => state.editing);
  return (
    <>
      <SettingsDialog />
      {editing && <EditProfileDialog onClose={() => useSettingsUI.getState().patch({ editing: false })} />}
    </>
  );
}
