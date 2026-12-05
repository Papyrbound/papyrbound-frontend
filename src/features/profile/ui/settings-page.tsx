"use client";

import { useAccount, updatePreferences } from "../stores/account-store";

import { readerSurface } from "@/features/reader/model/reader-preferences";
import { useSettingsUI } from "../stores/settings-ui-store";

import { EditProfileDialog } from "./edit-profile-dialog";

import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";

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
      <SelectTrigger aria-label={label} className="w-40 sm:w-60" />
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
  className = "",
}: {
  label: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex min-h-18 flex-wrap items-center justify-between gap-3 border-b border-border/60 py-4 last:border-0 sm:flex-nowrap sm:gap-5 ${className}`}
    >
      <div className="min-w-0">
        <h3 className="text-sm font-medium leading-6">{label}</h3>
        {description && (
          <p className="mt-1 text-[13px] leading-5 text-text-secondary">
            {description}
          </p>
        )}
      </div>
      {children}
    </div>
  );
}

function SettingsGroup({ title, children }: { title: string; children: ReactNode }) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId} className="mb-3 px-1 text-sm font-semibold leading-5">{title}</h2>
      <Card className="gap-0 px-5 py-0">{children}</Card>
    </section>
  );
}

export function SettingsPage() {
  const { preferences, profile } = useAccount();
  const ui = useSettingsUI();
  const surface = readerSurface(ui.page, ui.reader);
  return (
    <main className="mx-auto max-w-7xl px-6 py-8 lg:px-10">
      <header className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-ui-title">Settings</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Make Papyrbound feel like your own.
          </p>
        </div>
        <Button variant="tertiary" onClick={() => ui.patch({ editing: true })}>
          Edit profile
        </Button>
      </header>
      <div className="grid min-w-0 items-start gap-8 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,1fr)]">
        <div className="space-y-7">
          <SettingsGroup title="Appearance">
            <SettingsRow
              label="Theme"
              description="Choose how Papyrbound looks."
            >
              <div
                className="flex h-9 w-full shrink-0 rounded-control bg-field p-1 sm:w-60"
                role="group"
                aria-label="Theme"
              >
                {(["system", "light", "dark"] as const).map((theme) => (
                  <Button
                    key={theme}
                    variant="ghost"
                    size="sm"
                    aria-pressed={preferences.theme === theme}
                    className={`h-7 flex-1 rounded-lg px-2 text-[13px] capitalize ${preferences.theme === theme ? "bg-popover text-foreground shadow-soft hover:bg-popover dark:bg-selected-strong dark:hover:bg-selected-strong" : "text-text-secondary"}`}
                    onClick={() => updatePreferences({ theme })}
                  >
                    {theme}
                  </Button>
                ))}
              </div>
            </SettingsRow>
            <SettingsRow
              label="Interface text size"
              description="Adjust labels and navigation."
              className="min-h-18"
            >
              <Choice
                label="Interface text size"
                value={ui.interfaceSize}
                options={["Small", "Default", "Large"]}
                onChange={(interfaceSize) => ui.patch({ interfaceSize })}
              />
            </SettingsRow>
            <SettingsRow
              label="Show sidebar labels"
              className="min-h-18 border-0"
            >
              {/* The row shows the label, so the switch keeps it for its accessible name only. */}
              <Switch
                label="Show sidebar labels"
                className="[&>span:last-child]:sr-only"
                checked={ui.labels}
                onToggle={() => ui.patch({ labels: !ui.labels })}
              />
            </SettingsRow>
          </SettingsGroup>
          <SettingsGroup title="Reading">
            {[
              [
                "Page colour",
                "Set the default reading background.",
                ui.page,
                ["White", "Silver", "Paper", "Dark", "Solarized", "Custom"],
                (page: string) => ui.patch({ page }),
              ],
              [
                "Reading font",
                "Choose a comfortable typeface.",
                ui.font,
                ["Georgia", "Sans serif"],
                (font: string) => ui.patch({ font }),
              ],
              [
                "Line spacing",
                "Give your words room to breathe.",
                ui.spacing,
                ["Compact", "Comfortable", "Spacious"],
                (spacing: string) => ui.patch({ spacing }),
              ],
            ].map(([label, desc, value, options, change], index) => (
              <SettingsRow
                key={String(label)}
                label={String(label)}
                description={String(desc)}
                className={index ? "min-h-18" : ""}
              >
                <Choice
                  label={String(label)}
                  value={String(value)}
                  options={options as string[]}
                  onChange={change as (v: string) => void}
                />
              </SettingsRow>
            ))}
            <SettingsRow label="Text size" description="Size of the text inside your books.">
              <Choice label="Reading text size" value={String(ui.reader.fontSize)} options={["14", "16", "18", "20", "22", "24", "26", "28", "30", "32"]} onChange={(value) => ui.patch({ reader: { ...ui.reader, fontSize: Number(value) } })} />
            </SettingsRow>
            <SettingsRow label="Text width" description="Keep lines at a comfortable reading length.">
              <Choice label="Text width" value={ui.reader.measure ?? "Comfortable"} options={["Narrow", "Comfortable", "Wide"]} onChange={(value) => ui.patch({ reader: { ...ui.reader, measure: value as NonNullable<typeof ui.reader.measure> } })} />
            </SettingsRow>
            <SettingsRow label="Margins" description="Space around the text on each page.">
              <Choice label="Margins" value={ui.reader.margins ?? "Comfortable"} options={["Narrow", "Comfortable", "Wide"]} onChange={(value) => ui.patch({ reader: { ...ui.reader, margins: value as NonNullable<typeof ui.reader.margins> } })} />
            </SettingsRow>
            <SettingsRow
              label="Resume where you left off"
              description="Open books at your last reading position."
              className="min-h-18 border-0"
            >
              <Switch
                label="Resume where you left off"
                className="[&>span:last-child]:sr-only"
                checked={ui.resume}
                onToggle={() => ui.patch({ resume: !ui.resume })}
              />
            </SettingsRow>
            <p className="pb-4 text-xs leading-5 text-text-secondary">
              These defaults apply to your EPUB reader.
            </p>
          </SettingsGroup>
          <SettingsGroup title="Library">
            <SettingsRow label="Show demo content" description="Explore fictional books and sample collections. These do not unlock reading titles."><Switch label="Show demo content" className="[&>span:last-child]:sr-only" checked={ui.showDemo} onToggle={() => ui.patch({ showDemo: !ui.showDemo })} /></SettingsRow>
          </SettingsGroup>
          <SettingsGroup title="Dictionary">
            <div className="py-4">
              <p className="text-sm leading-6 text-text-secondary">English definitions are included for offline reading. Select a word in an EPUB and choose Look up.</p>
              <p className="mt-3 text-xs leading-5 text-text-secondary">Open English WordNet 2025, by the Open English WordNet Community, derived from Princeton WordNet. Adapted under CC BY 4.0. <a href="/dictionary/NOTICE.txt" target="_blank" rel="noreferrer" className="text-link underline underline-offset-2">Source and attribution</a></p>
            </div>
          </SettingsGroup>
          <SettingsGroup title="Accessibility">
            <SettingsRow label="Reduce animations" description="Use less motion throughout the interface.">
              <Switch label="Reduce animations" className="[&>span:last-child]:sr-only" checked={preferences.reduceMotion} onToggle={() => updatePreferences({ reduceMotion: !preferences.reduceMotion })} />
            </SettingsRow>
          </SettingsGroup>
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-muted-foreground">
            <span>
              {profile.name} · Profile and appearance saved on this device.
            </span>
          </div>
        </div>
        <section className="pt-1 xl:sticky xl:top-20">
          <h2 className="text-base font-semibold leading-7">Reading preview</h2>
          <p className="mb-[18px] mt-3 text-[13px] leading-[22px] text-muted-foreground">
            Your default reading appearance.
          </p>
          <div
            className="relative min-h-96 rounded-section border border-soft-border pb-24 pt-10"
            style={{ background: surface.background, color: surface.foreground, paddingInline: ui.reader.margins === "Narrow" ? 16 : ui.reader.margins === "Wide" ? 56 : 32 }}
          >
            <p style={{ color: surface.muted }} className="text-center text-xs leading-5">
              CHAPTER ONE
            </p>
            <h3
              className={`mb-6 mt-8 text-2xl font-normal leading-8 ${ui.font === "Georgia" ? "font-[Georgia,serif]" : "font-sans"}`}
            >
              A place between pages
            </h3>
            <div
              style={{ fontSize: ui.reader.fontSize, lineHeight: ui.spacing === "Compact" ? 1.5 : ui.spacing === "Spacious" ? 2 : 1.75 }}
              className={`space-y-6 ${ui.font === "Georgia" ? "font-[Georgia,serif]" : "font-sans"}`}
            >
              <p>
                The room grew quiet as the afternoon light moved across the
                floor. She turned the page, and for a moment the rest of the
                world could wait.
              </p>
              <p>
                There was something reassuring about a story held open: a place
                to return to, a thought left unfinished, a small promise of what
                might come next.
              </p>
            </div>
            <p style={{ color: surface.muted }} className="absolute inset-x-0 bottom-10 text-center text-xs">
              1
            </p>
          </div>
          <p className="mt-6 text-xs leading-5 text-muted-foreground">
            You can change these options while reading, too.
          </p>
        </section>
      </div>
      {ui.editing && (
        <EditProfileDialog onClose={() => ui.patch({ editing: false })} />
      )}
    </main>
  );
}
