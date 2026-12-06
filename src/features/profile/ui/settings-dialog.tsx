"use client";

import type { ReactNode } from "react";
import { BookOpen, Keyboard, Library, Palette, UserRound, type LucideIcon } from "lucide-react";

import { readerSurface } from "@/features/reader/model/reader-preferences";
import { readerShortcutHints } from "@/features/reader/model/reader-shortcuts";
import { useAccount, updatePreferences } from "../stores/account-store";
import { cornerShapes, useSettingsUI, type CornerShape, type SettingsSection } from "../stores/settings-ui-store";
import { shortcutGroups } from "./keyboard-shortcuts-dialog";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/shared/ui/dialog";
import { SidebarProvider, Sidebar, SidebarHeader, SidebarContent, SidebarGroup, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/shared/ui/sidebar";
import { ScrollArea } from "@/shared/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/shared/ui/select";
import { Switch } from "@/shared/ui/switch";
import { Tabs, TabsItem } from "@/shared/ui/tabs";
import { Button } from "@/shared/ui/button";
import { Kbd, KbdGroup } from "@/shared/ui/kbd";
import { fontWeights } from "@/shared/lib/font-weight";

// ---------------------------------------------------------------------------
// Settings, as in the Fluid design: Fluid's dialog-sidebar block — the xl
// Dialog as a canvas, a non-collapsing Sidebar of sections down its left
// edge, and a scrolling panel of rows (label and description on the left,
// the control on the right). Below `sm` a Select takes over navigation.
// ---------------------------------------------------------------------------

const sections: { id: SettingsSection; label: string; icon: LucideIcon }[] = [
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "reading", label: "Reading", icon: BookOpen },
  { id: "library", label: "Library", icon: Library },
  { id: "keyboard", label: "Keyboard", icon: Keyboard },
  { id: "profile", label: "Profile", icon: UserRound },
];

// Switches carry their own label for assistive tech; the row already shows it.
const hiddenLabel = "[&>span:last-child]:sr-only";

function Row({ label, description, children }: { label: string; description?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6 border-b border-border/60 py-4 last:border-b-0">
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[13px] font-medium leading-5 text-foreground">{label}</span>
        {description && <span className="text-xs leading-4 text-muted-foreground">{description}</span>}
      </div>
      {children && <div className="shrink-0">{children}</div>}
    </div>
  );
}

/** A borderless select that reads like the design's "Default ⌄". */
function Choice({ label, value, options, onChange }: { label: string; value: string; options: readonly string[]; onChange: (value: string) => void }) {
  return (
    <Select size="compact" value={value} onValueChange={(next) => { if (next) onChange(next); }}>
      <SelectTrigger aria-label={label} variant="borderless" className="-mr-2 min-w-0 gap-1.5" />
      <SelectContent>
        {options.map((option, index) => <SelectItem key={option} index={index} value={option}>{option}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

const themes = ["system", "light", "dark"] as const;
const themeLabels = { system: "System", light: "Light", dark: "Dark" } as const;

function AppearancePanel() {
  const { preferences } = useAccount();
  const ui = useSettingsUI();
  return (
    <div className="flex flex-col">
      <Row label="Theme">
        <Tabs aria-label="Theme" size="compact" selectedIndex={Math.max(0, themes.indexOf(preferences.theme))} onSelect={(index) => updatePreferences({ theme: themes[index] })}>
          {themes.map((theme, index) => <TabsItem key={theme} index={index} label={themeLabels[theme]} />)}
        </Tabs>
      </Row>
      <Row label="Interface size" description="Scales labels and navigation across the app.">
        <Choice label="Interface size" value={ui.interfaceSize} options={["Small", "Default", "Large"]} onChange={(interfaceSize) => ui.patch({ interfaceSize })} />
      </Row>
      <Row label="Corner shape" description="The corners of buttons, menus and panels.">
        <Choice label="Corner shape" value={ui.corners} options={cornerShapes} onChange={(corners) => ui.patch({ corners: corners as CornerShape })} />
      </Row>
      <Row label="Sidebar labels" description="Names each item in the sidebar.">
        <Switch label="Sidebar labels" className={hiddenLabel} checked={ui.labels} onToggle={() => ui.patch({ labels: !ui.labels })} />
      </Row>
      <Row label="Reduced motion" description="Uses less motion throughout the interface.">
        <Switch label="Reduced motion" className={hiddenLabel} checked={preferences.reduceMotion} onToggle={() => updatePreferences({ reduceMotion: !preferences.reduceMotion })} />
      </Row>
    </div>
  );
}

function ReadingPanel() {
  const ui = useSettingsUI();
  const surface = readerSurface(ui.page, ui.reader);
  const serif = ui.font === "Georgia" ? "font-[Georgia,serif]" : "font-sans";
  return (
    <>
      <div className="flex flex-col">
        <Row label="Page colour" description="The default reading background.">
          <Choice label="Page colour" value={ui.page} options={["White", "Silver", "Paper", "Dark", "Solarized", "Custom"]} onChange={(page) => ui.patch({ page })} />
        </Row>
        <Row label="Font" description="A comfortable typeface for your books.">
          <Choice label="Reading font" value={ui.font} options={["Georgia", "Sans serif"]} onChange={(font) => ui.patch({ font })} />
        </Row>
        <Row label="Text size" description="Size of the text inside your books.">
          <Choice label="Reading text size" value={String(ui.reader.fontSize)} options={["14", "16", "18", "20", "22", "24", "26", "28", "30", "32"]} onChange={(value) => ui.patch({ reader: { ...ui.reader, fontSize: Number(value) } })} />
        </Row>
        <Row label="Line spacing" description="Room between lines.">
          <Choice label="Line spacing" value={ui.spacing} options={["Compact", "Comfortable", "Spacious"]} onChange={(spacing) => ui.patch({ spacing })} />
        </Row>
        <Row label="Text width" description="Keeps lines at a comfortable length.">
          <Choice label="Text width" value={ui.reader.measure ?? "Comfortable"} options={["Narrow", "Comfortable", "Wide"]} onChange={(value) => ui.patch({ reader: { ...ui.reader, measure: value as NonNullable<typeof ui.reader.measure> } })} />
        </Row>
        <Row label="Margins" description="Space around the text on each page.">
          <Choice label="Margins" value={ui.reader.margins ?? "Comfortable"} options={["Narrow", "Comfortable", "Wide"]} onChange={(value) => ui.patch({ reader: { ...ui.reader, margins: value as NonNullable<typeof ui.reader.margins> } })} />
        </Row>
        <Row label="Resume where you left off" description="Opens books at your last reading position.">
          <Switch label="Resume where you left off" className={hiddenLabel} checked={ui.resume} onToggle={() => ui.patch({ resume: !ui.resume })} />
        </Row>
      </div>
      <section aria-label="Reading preview">
        <h4 className="mb-2 text-xs font-medium text-muted-foreground">Preview</h4>
        <div
          className="rounded-xl border border-border/60 px-8 py-6"
          style={{ background: surface.background, color: surface.foreground, paddingInline: ui.reader.margins === "Narrow" ? 16 : ui.reader.margins === "Wide" ? 48 : 32 }}
        >
          <p style={{ color: surface.muted }} className="text-center text-[11px] tracking-wide">CHAPTER ONE</p>
          <p className={`mt-3 ${serif}`} style={{ fontSize: ui.reader.fontSize, lineHeight: ui.spacing === "Compact" ? 1.5 : ui.spacing === "Spacious" ? 2 : 1.75 }}>
            The room grew quiet as the afternoon light moved across the floor. She turned the page, and for a moment the rest of the world could wait.
          </p>
        </div>
      </section>
      <p className="text-xs leading-5 text-muted-foreground">
        Look up words offline with Open English WordNet 2025, by the Open English WordNet Community, derived from Princeton WordNet. Adapted under CC BY 4.0.{" "}
        <a href="/dictionary/NOTICE.txt" target="_blank" rel="noreferrer" className="text-link underline underline-offset-2">Source and attribution</a>
      </p>
    </>
  );
}

function LibraryPanel() {
  const ui = useSettingsUI();
  return (
    <div className="flex flex-col">
      <Row label="Demo content" description="Fictional books and sample collections to explore. They don't unlock reading titles.">
        <Switch label="Demo content" className={hiddenLabel} checked={ui.showDemo} onToggle={() => ui.patch({ showDemo: !ui.showDemo })} />
      </Row>
    </div>
  );
}

function KeyboardPanel() {
  return (
    <>
      {[...shortcutGroups, { title: "While reading", rows: readerShortcutHints }].map(({ title, rows }) => (
        <section key={title} aria-label={title}>
          <h4 className="text-xs font-medium text-muted-foreground">{title}</h4>
          <dl className="flex flex-col">
            {rows.map(({ label, keys }) => (
              <div key={label} className="flex items-center justify-between gap-6 border-b border-border/60 py-3 last:border-b-0">
                <dt className="text-[13px] leading-5">{label}</dt>
                <dd className="shrink-0"><KbdGroup>{keys.map((key) => <Kbd key={key} className="rounded-md px-1.5">{key}</Kbd>)}</KbdGroup></dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      <p className="text-xs text-muted-foreground">Use Ctrl on Windows and Linux, or ⌘ on Mac.</p>
    </>
  );
}

function ProfilePanel() {
  const { profile } = useAccount();
  const ui = useSettingsUI();
  return (
    <div className="flex flex-col">
      <Row label={profile.name} description="Your name, photo and banner. Saved on this device.">
        <Button variant="secondary" size="sm" onClick={() => ui.patch({ editing: true })}>Edit profile</Button>
      </Row>
    </div>
  );
}

const panels: Record<SettingsSection, () => ReactNode> = {
  appearance: AppearancePanel,
  reading: ReadingPanel,
  library: LibraryPanel,
  keyboard: KeyboardPanel,
  profile: ProfilePanel,
};

export function SettingsDialog() {
  const ui = useSettingsUI();
  const current = sections.find((s) => s.id === ui.section) ?? sections[0];
  const Panel = panels[current.id];
  return (
    <Dialog open={ui.open} onOpenChange={(open) => ui.patch({ open })}>
      <DialogContent size="xl" className="flex h-[min(640px,calc(100dvh-4rem))] overflow-hidden p-0">
        <SidebarProvider persist={false} shortcut={null} width="13rem" className="h-full min-h-0">
          <Sidebar collapsible="none" className="hidden h-full bg-[rgb(var(--overlay)/0.03)] sm:flex">
            <SidebarHeader className="px-4 pb-2 pt-5">
              <DialogTitle style={{ fontVariationSettings: fontWeights.normal }}>Settings</DialogTitle>
              <DialogDescription className="sr-only">Appearance, reading, library, keyboard and profile settings.</DialogDescription>
            </SidebarHeader>
            <SidebarContent>
              <SidebarGroup>
                <SidebarMenu focusRing={false}>
                  {sections.map((s) => (
                    <SidebarMenuItem key={s.id}>
                      <SidebarMenuButton icon={s.icon} isActive={s.id === current.id} onClick={() => ui.patch({ section: s.id })}>
                        {s.label}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>

          <div className="flex min-w-0 flex-1 flex-col">
            {/* pr-12 keeps clear of the dialog's ✕. */}
            <div className="flex shrink-0 flex-col gap-1 px-6 pb-2 pr-12 pt-5">
              <div className="sm:hidden">
                <h2 className="mb-3 text-base text-foreground" style={{ fontVariationSettings: fontWeights.normal }}>Settings</h2>
                <Select value={current.id} onValueChange={(section) => { if (section) ui.patch({ section: section as SettingsSection }); }}>
                  <SelectTrigger aria-label="Section" />
                  <SelectContent>
                    {sections.map((s, index) => <SelectItem key={s.id} index={index} value={s.id} icon={s.icon}>{s.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <h3 className="hidden text-base font-semibold text-foreground sm:block">{current.label}</h3>
            </div>
            <ScrollArea viewportClassName="[&>div]:min-w-0!" className="min-h-0 flex-1">
              <div className="flex flex-col gap-6 px-6 pb-6">
                <Panel />
              </div>
            </ScrollArea>
          </div>
        </SidebarProvider>
      </DialogContent>
    </Dialog>
  );
}
