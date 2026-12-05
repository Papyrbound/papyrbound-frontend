"use client";

import { useLocalUIState } from "@/shared/hooks/use-local-ui-state";
import { BackupRestoreDialog } from "./backup-restore-dialog";
import { KeyboardShortcutsDialog } from "./keyboard-shortcuts-dialog";
import { useRouter } from "next/navigation";
import { useAccount } from "@/features/profile/stores/account-store";
import { useReadingTitles } from "@/features/profile/model/reading-titles";
import { ReaderAvatar } from "./reader-avatar";
import { DropdownSeparator } from "@/shared/ui/dropdown";
import { SidebarUserFooter } from "@/shared/ui/sidebar-user-footer";
import { MenuItem } from "@/shared/ui/menu-item";
import { useSettingsUI } from "../stores/settings-ui-store";
import { useSidebar } from "@/shared/ui/sidebar";
import {
  ArchiveRestoreIcon,
  KeyboardIcon,
  SettingsIcon,
  TrophyIcon,
} from "lucide-react";

export function NavProfile() {
  const [backupOpen, setBackupOpen] = useLocalUIState(false);
  const [shortcutsOpen, setShortcutsOpen] = useLocalUIState(false);
  const { profile } = useAccount();
  const { activeTitle } = useReadingTitles();
  const { setOpenMobile } = useSidebar();
  const router = useRouter();
  function navigate(path: string) {
    setOpenMobile(false);
    router.push(path);
  }

  return (
    <>
      {/* Fluid's sidebar-user-footer: a 20px avatar on the rows' icon axis and
          a menu that opens upward on the sidebar's menu grid. */}
      <SidebarUserFooter
        name={<span title={`${profile.name}, ${activeTitle}`}>{profile.name}</span>}
        avatar={<ReaderAvatar seed={profile.avatarSeed} src={profile.avatarUrl} size={20} />}
        menu={
          <>
            <MenuItem
              index={0}
              label={profile.name}
              aria-label={`Open profile: ${profile.name}, ${activeTitle}`}
              leading={<ReaderAvatar seed={profile.avatarSeed} src={profile.avatarUrl} size={20} />}
              onSelect={() => navigate("/profile")}
            />
            <DropdownSeparator />
            <MenuItem index={1} icon={TrophyIcon} label="Reading titles" onSelect={() => navigate("/reading-titles")} />
            <MenuItem index={2} icon={ArchiveRestoreIcon} label="Back up & restore" onSelect={() => setBackupOpen(true)} />
            <MenuItem index={3} icon={KeyboardIcon} label="Keyboard shortcuts" onSelect={() => setShortcutsOpen(true)} />
            <MenuItem index={4} icon={SettingsIcon} label="Settings" onSelect={() => { setOpenMobile(false); useSettingsUI.getState().patch({ open: true }); }} />
          </>
        }
      />
      {backupOpen && <BackupRestoreDialog onClose={() => setBackupOpen(false)} />}
      {shortcutsOpen && <KeyboardShortcutsDialog onClose={() => setShortcutsOpen(false)} />}
    </>
  );
}
