"use client";

import { useLocalUIState } from "@/shared/hooks/use-local-ui-state";
import { BackupRestoreDialog } from "./backup-restore-dialog";
import { KeyboardShortcutsDialog } from "./keyboard-shortcuts-dialog";
import { useRouter } from "next/navigation";
import { useAccount } from "@/features/profile/stores/account-store";
import { useReadingTitles } from "@/features/profile/model/reading-titles";
import { ReaderAvatar } from "./reader-avatar";
import { DropdownMenu, DropdownTrigger, DropdownContent, DropdownSeparator } from "@/shared/ui/dropdown";
import { MenuItem } from "@/shared/ui/menu-item";
import { useSettingsUI } from "../stores/settings-ui-store";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/shared/ui/sidebar";
import {
  ArchiveRestoreIcon,
  KeyboardIcon,
  ChevronsUpDownIcon,
  SettingsIcon,
  TrophyIcon,
} from "lucide-react";

export function NavProfile() {
  const [backupOpen, setBackupOpen] = useLocalUIState(false);
  const [shortcutsOpen, setShortcutsOpen] = useLocalUIState(false);
  const { profile } = useAccount();
  const { activeTitle } = useReadingTitles();
  const { isMobile, setOpenMobile } = useSidebar();
  const router = useRouter();
  function navigate(path: string) {
    setOpenMobile(false);
    router.push(path);
  }

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownTrigger
              aria-label={`${profile.name}, ${activeTitle}`}
              render={
                <SidebarMenuButton
                  size="lg"
                  className="gap-3 px-2 aria-expanded:bg-hover"
                />
              }
            >
              <ReaderAvatar seed={profile.avatarSeed} src={profile.avatarUrl} size={28} />
              <div className="grid min-w-0 flex-1 text-left text-[13px] leading-[22px] group-data-[collapsible=icon]:hidden">
                <span className="truncate font-normal">{profile.name}</span>
                <span className="truncate text-[11px] leading-[18px] text-muted-foreground">
                  {activeTitle}
                </span>
              </div>
              <ChevronsUpDownIcon className="ml-auto size-4 group-data-[collapsible=icon]:hidden" />
            </DropdownTrigger>
            <DropdownContent
              className="w-64"
              side={isMobile ? "top" : "right"}
              align="end"
              sideOffset={8}
            >
              {/* Fluid's rows hold a label and an icon, so the profile row's avatar rides in `leading`. */}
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
            </DropdownContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
      {backupOpen && <BackupRestoreDialog onClose={() => setBackupOpen(false)} />}
      {shortcutsOpen && <KeyboardShortcutsDialog onClose={() => setShortcutsOpen(false)} />}
    </>
  );
}
