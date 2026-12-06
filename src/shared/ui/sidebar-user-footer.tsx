"use client";

import { type ReactNode } from "react";
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/shared/ui/sidebar";
import {
  DropdownMenu,
  DropdownTrigger,
  DropdownContent,
} from "@/shared/ui/dropdown";
import { cn } from "@/shared/lib/utils";
import { useSize } from "@/shared/lib/size-context";
import { useIcons } from "@/shared/lib/icon-context";
import { SIDEBAR_MENU_POPUP } from "@/shared/lib/sidebar-menu-grid";

// ---------------------------------------------------------------------------
// Footer user row: identity anchors the sidebar's outer edge. The 20px
// avatar pulls -ml-0.5 to centre on the rows' leading icon axis; the
// chevron rides a 24px slot pulled -mr-0.5 onto the trailing action axis —
// the same axes every other sidebar row uses. Its menu opens upward on the
// shared sidebar menu grid, so labels and trailing glyphs line up with the
// trigger row exactly.
// ---------------------------------------------------------------------------

export interface SidebarUserFooterProps {
  /** Display name shown in the row. */
  name: ReactNode;
  /** 20px avatar — e.g. <img className="size-5 rounded-full outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10" …/>. The row
   *  positions it on the leading icon axis; the element owns its look. */
  avatar: ReactNode;
  /** Dropdown content (MenuItem rows). */
  menu: ReactNode;
  /** "large" gives identity more room: a 32px avatar, a bigger name, and a
   *  second line for `subtitle`. @default "default" */
  size?: "default" | "large";
  /** Second line under the name (large size only), e.g. a role or title. */
  subtitle?: ReactNode;
  /** Extra classes for the wrapping SidebarMenu — pass "min-w-0 flex-1" when
   *  the row shares a horizontal footer line with icon buttons. */
  className?: string;
}

export function SidebarUserFooter({
  name,
  avatar,
  menu,
  size = "default",
  subtitle,
  className,
}: SidebarUserFooterProps) {
  const large = size === "large";
  const iconSize = useSize().icon;
  const icons = useIcons();
  const ChevronsUpDown = icons["chevrons-up-down"];
  return (
    <SidebarMenu aria-label="User" className={cn(className)}>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownTrigger
            render={
              <SidebarMenuButton aria-label="Open user menu" className={cn(large && "h-12 gap-2.5 py-1.5")}>
                <span className={cn("flex shrink-0 items-center justify-center", large ? "-ml-1 size-8" : "-ml-0.5 -mr-0.5 size-5")}>
                  {avatar}
                </span>
                {large ? (
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-[length:var(--fs-subtitle,14px)] leading-[var(--lh-subtitle,20px)] font-medium text-foreground">
                      {name}
                    </span>
                    {subtitle && (
                      <span className="truncate text-[length:var(--fs-caption,12px)] leading-[var(--lh-caption,16px)] text-muted-foreground">
                        {subtitle}
                      </span>
                    )}
                  </span>
                ) : (
                  <span className="min-w-0 truncate text-[length:var(--fs-body,13px)] leading-[var(--lh-body,20px)] text-foreground">
                    {name}
                  </span>
                )}
                <span className="ml-auto -mr-0.5 flex size-6 shrink-0 items-center justify-center">
                  <ChevronsUpDown
                    size={iconSize}
                    strokeWidth={1.75}
                    className="text-muted-foreground"
                  />
                </span>
              </SidebarMenuButton>
            }
          />
          <DropdownContent
            className={SIDEBAR_MENU_POPUP}
            side="top"
            align="start"
            sideOffset={6}
          >
            {menu}
          </DropdownContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
