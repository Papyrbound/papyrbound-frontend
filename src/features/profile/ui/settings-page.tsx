"use client";

import { useAccount, updatePreferences } from "../stores/account-store";

import { readerSurface } from "@/features/reader/model/reader-preferences";
import { useSettingsUI } from "../stores/settings-ui-store";

import { EditProfileDialog } from "./edit-profile-dialog";

import { Button } from "@/shared/ui/button";
import { useLocalUIState } from "@/shared/hooks/use-local-ui-state";
import { Accessibility, BookA, BookOpen, Library, Palette, UserRound } from "lucide-react";

import { Switch } from "@/shared/ui/switch";

import { useId, type ReactNode } from "react";

import { Select, SelectContent, SelectItem, SelectTrigger } from "@/shared/ui/select";

function Choice({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    // Fluid's trigger shows the chosen item's label on its own.
    <Select value={value} onValueChange={(next) => { if (next) onChange(next); }}>
      <SelectTrigger aria-label={label} className="w-44" />
      <SelectContent>
        {options.map((option, index) => <SelectItem key={option} index={index} value={option}>{option}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

function SettingsRow({
  label,
  description,
  children,
}: {
  label: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4 sm:flex-nowrap">
      <div className="min-w-0">
        <h3 className="text-[13px] font-medium leading-5">{label}</h3>
        {description && (
          <p className="text-[13px] leading-5 text-muted-foreground">{description}</p>
        )}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

/** One settings section: a title and description over rows split by hairlines. */
function SettingsSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="max-w-2xl">
      <h2 id={titleId} className="text-ui-section font-semibold">{title}</h2>
      <p className="mt-1 text-[13px] leading-5 text-muted-foreground">{description}</p>
      <div className="mt-4 divide-y divide-soft-border border-t border-soft-border">{children}</div>
    </section>
  );
}

const sections = [
  { id: "profile", label: "Profile", icon: UserRound, group: "Account" },
  { id: "appearance", label: "Appearance", icon: Palette, group: "Preferences" },
  { id: "reading", label: "Reading", icon: BookOpen, group: "Preferences" },
  { id: "library", label: "Library", icon: Library, group: "Preferences" },
  { id: "dictionary", label: "Dictionary", icon: BookA, group: "Preferences" },
  { id: "accessibility", label: "Accessibility", icon: Accessibility, group: "Preferences" },
] as const;
type SectionId = (typeof sections)[number]["id"];
const groups = [...new Set(sections.map((section) => section.group))];

const themes = { System: "system", Light: "light", Dark: "dark" } as const;

export function SettingsPage() {
  const { preferences, profile } = useAccount();
  const ui = useSettingsUI();
  const [section, setSection] = useLocalUIState<SectionId>("profile");
  const surface = readerSurface(ui.page, ui.reader);
  const themeLabel = (Object.keys(themes) as (keyof typeof themes)[]).find((key) => themes[key] === preferences.theme) ?? "System";
  return (
    <main className="flex min-h-full flex-col md:flex-row">
      <nav aria-label="Settings" className="shrink-0 border-soft-border px-3 pb-2 pt-6 md:w-56 md:border-r md:pb-6">
        <h1 className="px-2 text-ui-section font-semibold">Settings</h1>
        {groups.map((group) => (
          <div key={group} className="mt-5">
            <p className="px-2 pb-1 text-xs leading-4 text-muted-foreground">{group}</p>
            <ul className="flex gap-0.5 overflow-x-auto md:flex-col">
              {sections.filter((item) => item.group === group).map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-current={active ? "page" : undefined}
                      onClick={() => setSection(item.id)}
                      className={`flex h-8 w-full items-center gap-2 whitespace-nowrap rounded-selection px-2 text-[13px] leading-5 outline-none transition-colors focus-visible:ring-1 focus-visible:ring-ring ${active ? "bg-selected font-medium text-foreground" : "text-muted-foreground hover:bg-hover hover:text-foreground"}`}
                    >
                      <Icon aria-hidden="true" className="size-4" strokeWidth={1.75} />
                      {item.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="min-w-0 flex-1 px-6 py-6 lg:px-10">
        {section === "profile" && (
          <SettingsSection title="Profile" description="How you appear in Papyrbound. Saved on this device.">
            <SettingsRow label={profile.name} description="Your name, photo and banner.">
              <Button variant="tertiary" size="compact" onClick={() => ui.patch({ editing: true })}>Edit profile</Button>
            </SettingsRow>
          </SettingsSection>
        )}
        {section === "appearance" && (
          <SettingsSection title="Appearance" description="Theme and interface preferences.">
            <SettingsRow label="Theme" description="Choose how Papyrbound looks.">
              <Choice label="Theme" value={themeLabel} options={Object.keys(themes)} onChange={(value) => updatePreferences({ theme: themes[value as keyof typeof themes] })} />
            </SettingsRow>
            <SettingsRow label="Interface text size" description="Adjust labels and navigation.">
              <Choice label="Interface text size" value={ui.interfaceSize} options={["Small", "Default", "Large"]} onChange={(interfaceSize) => ui.patch({ interfaceSize })} />
            </SettingsRow>
            <SettingsRow label="Show sidebar labels" description="Name each item in the sidebar.">
              {/* The row shows the label, so the switch keeps it for its accessible name only. */}
              <Switch label="Show sidebar labels" className="[&>span:last-child]:sr-only" checked={ui.labels} onToggle={() => ui.patch({ labels: !ui.labels })} />
            </SettingsRow>
          </SettingsSection>
        )}
        {section === "reading" && (
          <>
            <SettingsSection title="Reading" description="Defaults for the EPUB reader. You can change them while reading, too.">
              <SettingsRow label="Page colour" description="Set the default reading background.">
                <Choice label="Page colour" value={ui.page} options={["White", "Silver", "Paper", "Dark", "Solarized", "Custom"]} onChange={(page) => ui.patch({ page })} />
              </SettingsRow>
              <SettingsRow label="Reading font" description="Choose a comfortable typeface.">
                <Choice label="Reading font" value={ui.font} options={["Georgia", "Sans serif"]} onChange={(font) => ui.patch({ font })} />
              </SettingsRow>
              <SettingsRow label="Line spacing" description="Give your words room to breathe.">
                <Choice label="Line spacing" value={ui.spacing} options={["Compact", "Comfortable", "Spacious"]} onChange={(spacing) => ui.patch({ spacing })} />
              </SettingsRow>
              <SettingsRow label="Text size" description="Size of the text inside your books.">
                <Choice label="Reading text size" value={String(ui.reader.fontSize)} options={["14", "16", "18", "20", "22", "24", "26", "28", "30", "32"]} onChange={(value) => ui.patch({ reader: { ...ui.reader, fontSize: Number(value) } })} />
              </SettingsRow>
              <SettingsRow label="Text width" description="Keep lines at a comfortable reading length.">
                <Choice label="Text width" value={ui.reader.measure ?? "Comfortable"} options={["Narrow", "Comfortable", "Wide"]} onChange={(value) => ui.patch({ reader: { ...ui.reader, measure: value as NonNullable<typeof ui.reader.measure> } })} />
              </SettingsRow>
              <SettingsRow label="Margins" description="Space around the text on each page.">
                <Choice label="Margins" value={ui.reader.margins ?? "Comfortable"} options={["Narrow", "Comfortable", "Wide"]} onChange={(value) => ui.patch({ reader: { ...ui.reader, margins: value as NonNullable<typeof ui.reader.margins> } })} />
              </SettingsRow>
              <SettingsRow label="Resume where you left off" description="Open books at your last reading position.">
                <Switch label="Resume where you left off" className="[&>span:last-child]:sr-only" checked={ui.resume} onToggle={() => ui.patch({ resume: !ui.resume })} />
              </SettingsRow>
            </SettingsSection>
            <section aria-label="Reading preview" className="mt-8 max-w-2xl">
              <h3 className="text-[13px] font-medium leading-5">Preview</h3>
              <div
                className="relative mt-3 min-h-80 rounded-section border border-soft-border pb-20 pt-10"
                style={{ background: surface.background, color: surface.foreground, paddingInline: ui.reader.margins === "Narrow" ? 16 : ui.reader.margins === "Wide" ? 56 : 32 }}
              >
                <p style={{ color: surface.muted }} className="text-center text-xs leading-5">CHAPTER ONE</p>
                <h4 className={`mb-6 mt-8 text-2xl font-normal leading-8 ${ui.font === "Georgia" ? "font-[Georgia,serif]" : "font-sans"}`}>
                  A place between pages
                </h4>
                <div
                  style={{ fontSize: ui.reader.fontSize, lineHeight: ui.spacing === "Compact" ? 1.5 : ui.spacing === "Spacious" ? 2 : 1.75 }}
                  className={`space-y-6 ${ui.font === "Georgia" ? "font-[Georgia,serif]" : "font-sans"}`}
                >
                  <p>
                    The room grew quiet as the afternoon light moved across the floor. She turned the page, and for a
                    moment the rest of the world could wait.
                  </p>
                </div>
                <p style={{ color: surface.muted }} className="absolute inset-x-0 bottom-8 text-center text-xs">1</p>
              </div>
            </section>
          </>
        )}
        {section === "library" && (
          <SettingsSection title="Library" description="What your library shows.">
            <SettingsRow label="Show demo content" description="Explore fictional books and sample collections. These do not unlock reading titles.">
              <Switch label="Show demo content" className="[&>span:last-child]:sr-only" checked={ui.showDemo} onToggle={() => ui.patch({ showDemo: !ui.showDemo })} />
            </SettingsRow>
          </SettingsSection>
        )}
        {section === "dictionary" && (
          <SettingsSection title="Dictionary" description="English definitions are included for offline reading. Select a word in an EPUB and choose Look up.">
            <p className="py-4 text-xs leading-5 text-muted-foreground">
              Open English WordNet 2025, by the Open English WordNet Community, derived from Princeton WordNet. Adapted under CC BY 4.0.{" "}
              <a href="/dictionary/NOTICE.txt" target="_blank" rel="noreferrer" className="text-link underline underline-offset-2">Source and attribution</a>
            </p>
          </SettingsSection>
        )}
        {section === "accessibility" && (
          <SettingsSection title="Accessibility" description="Make Papyrbound easier to use.">
            <SettingsRow label="Reduce animations" description="Use less motion throughout the interface.">
              <Switch label="Reduce animations" className="[&>span:last-child]:sr-only" checked={preferences.reduceMotion} onToggle={() => updatePreferences({ reduceMotion: !preferences.reduceMotion })} />
            </SettingsRow>
          </SettingsSection>
        )}
      </div>
      {ui.editing && <EditProfileDialog onClose={() => ui.patch({ editing: false })} />}
    </main>
  );
}
