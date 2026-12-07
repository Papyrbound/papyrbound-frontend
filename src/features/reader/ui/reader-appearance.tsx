"use client";
import type { ReactNode } from "react";
import { Keyboard, Minus, Plus, Settings2, RotateCcw } from "lucide-react";
import { useSettingsUI } from "@/features/profile/stores/settings-ui-store";
import { Button } from "@/shared/ui/button";
import { Slider } from "@/shared/ui/slider";
import { ColorPickerPopover } from "@/shared/ui/color-picker";
import { readerThemes, readerSurface, readerFooters } from "../model/reader-preferences";
import { Switch } from "@/shared/ui/switch";
import { Kbd, KbdGroup } from "@/shared/ui/kbd";
import { Tooltip } from "@/shared/ui/tooltip";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/shared/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/shared/ui/select";
import { readerHints } from "../model/reader-shortcuts";

type Controlled = { open: boolean; onOpenChange: (open: boolean) => void; comic: boolean };

// Fluid Functionalism's menu anatomy, as in the Penpot reader: a 288px
// surface-3 panel with a 4px inset, caption group labels, 36px rows whose
// muted labels sit beside their control, and full-bleed hairline separators.
const panelClass = "w-72 max-h-[calc(100dvh-5rem)] max-w-[calc(100vw-1rem)] gap-0.5 overflow-y-auto p-1";

function Group({ label }: { label: string }) {
  return <p className="px-2 py-1.5 text-xs leading-4 text-muted-foreground">{label}</p>;
}

function Separator() {
  return <div role="separator" className="-mx-1 my-1 h-px shrink-0 bg-border/60" />;
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex h-9 shrink-0 items-center justify-between gap-3 rounded-lg px-2 text-[13px] leading-5 text-muted-foreground transition-colors duration-80 hover:bg-hover hover:text-foreground">
      <span className="truncate">{label}</span>
      {children}
    </div>
  );
}

function Choice({ label, value, options, onChange }: { label: string; value: string; options: readonly { value: string; label: string }[]; onChange: (value: string) => void }) {
  return (
    <Select size="compact" value={value} onValueChange={(next) => { if (next) onChange(next); }}>
      <SelectTrigger aria-label={label} className="w-36 min-w-0" />
      <SelectContent>
        {options.map((option, index) => <SelectItem key={option.value} index={index} value={option.value}>{option.label}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}

const plain = (...values: string[]) => values.map((value) => ({ value, label: value }));
const layouts = [
  { value: "scroll", label: "Continuous scroll" },
  { value: "single", label: "Single page" },
  { value: "spread", label: "Two pages" },
] as const;
const fits = [
  { value: "width", label: "Fit width" },
  { value: "page", label: "Fit page" },
  { value: "original", label: "Original size" },
] as const;

export function ReaderAppearance({ comic, open, onOpenChange }: Controlled) {
  const ui = useSettingsUI();
  const patch = (value: Partial<typeof ui.reader>) => ui.patch({ reader: { ...ui.reader, ...value } });
  const title = comic ? "Comic reading options" : "Reading appearance";
  const toggle = (label: string, checked: boolean, onToggle: () => void) => (
    <Row label={label}>
      {/* The row names the switch, so its own label is for assistive tech only. */}
      <Switch size="compact" label={label} className="[&>span:last-child]:sr-only" checked={checked} onToggle={onToggle} />
    </Row>
  );
  return <Popover open={open} onOpenChange={onOpenChange}>
    <Tooltip content={title}><PopoverTrigger aria-label={title} render={<Button size="icon-sm" variant="ghost" />}><Settings2 /></PopoverTrigger></Tooltip>
    <PopoverContent align="end" className={panelClass}>
      <PopoverTitle className="sr-only">{title}</PopoverTitle>
      {comic ? <>
        <Group label="Page" />
        <Row label="Page sizing">
          <Choice label="Page sizing" value={ui.reader.fit ?? "width"} options={fits} onChange={(value) => patch({ fit: value as NonNullable<typeof ui.reader.fit>, zoom: 1 })} />
        </Row>
        <p className="px-2 pb-1.5 text-xs leading-4 text-muted-foreground">Original uses the image’s native size. Fit modes don’t enlarge small images.</p>
        <Separator />
        <Group label="Layout" />
        {toggle("Two-page spreads", ui.reader.spread, () => patch({ spread: !ui.reader.spread }))}
        {toggle("Read right to left", ui.reader.direction === "rtl", () => patch({ direction: ui.reader.direction === "rtl" ? "ltr" : "rtl" }))}
      </> : <>
        <Group label="Page" />
        <div role="radiogroup" aria-label="Page theme" className="grid grid-cols-6 gap-1 px-1 pb-1.5">
          {readerThemes.map((theme) => {
            const surface = readerSurface(theme.value, ui.reader);
            const selected = ui.page === theme.value;
            return (
              <button
                key={theme.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => ui.patch({ page: theme.value })}
                className="group/theme flex flex-col items-center gap-1 rounded-lg p-0.5 text-[11px] leading-4 text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-1 focus-visible:ring-ring aria-checked:text-foreground"
              >
                <span
                  className="flex h-8 w-full items-center justify-center rounded-lg text-xs ring-1 ring-border/60 transition-shadow group-aria-checked/theme:ring-2 group-aria-checked/theme:ring-ring"
                  style={{ backgroundColor: surface.background, color: surface.foreground }}
                >
                  Aa
                </span>
                <span className="w-full truncate text-center">{theme.label}</span>
              </button>
            );
          })}
        </div>
        {ui.page === "Custom" && <>
          <Row label="Background">
            <ColorPickerPopover size="compact" aria-label="Custom page background" value={ui.reader.customBackground ?? "#f3f0e7"} onValueChange={(_, parsed) => patch({ customBackground: parsed.hex.slice(0, 7) })} />
          </Row>
          <Row label="Text">
            <ColorPickerPopover size="compact" aria-label="Custom page text" value={ui.reader.customForeground ?? "#343434"} onValueChange={(_, parsed) => patch({ customForeground: parsed.hex.slice(0, 7) })} />
          </Row>
        </>}
        <Separator />
        <Group label="Text" />
        <Row label="Font">
          <Choice label="Reading font" value={ui.font} options={plain("Georgia", "Sans serif")} onChange={(font) => ui.patch({ font })} />
        </Row>
        <Row label="Text size">
          <div role="group" aria-label="Text size" className="flex h-7 w-36 items-center justify-between rounded-lg border border-border px-0.5">
            <Button size="icon-sm" variant="ghost" className="size-6 rounded-md" aria-label="Smaller text" disabled={ui.reader.fontSize <= 14} onClick={() => patch({ fontSize: ui.reader.fontSize - 2 })}><Minus /></Button>
            <span aria-live="polite" className="text-xs tabular-nums text-foreground">{ui.reader.fontSize}</span>
            <Button size="icon-sm" variant="ghost" className="size-6 rounded-md" aria-label="Larger text" disabled={ui.reader.fontSize >= 32} onClick={() => patch({ fontSize: ui.reader.fontSize + 2 })}><Plus /></Button>
          </div>
        </Row>
        <Row label="Line spacing">
          <Choice label="Line spacing" value={ui.spacing} options={plain("Compact", "Comfortable", "Spacious")} onChange={(spacing) => ui.patch({ spacing })} />
        </Row>
        <Separator />
        <Group label="Layout" />
        <Row label="Pages">
          <Choice label="Page layout" value={ui.reader.layout ?? "scroll"} options={layouts} onChange={(value) => {
            const layout = value as (typeof layouts)[number]["value"];
            patch({ layout, ...(ui.reader.readingWidth === undefined ? { readingWidth: layout === "spread" ? 90 : 70 } : {}) });
          }} />
        </Row>
        <div className="px-2 py-1">
          <Slider size="compact" label="Text width" min={40} max={100} step={5} value={ui.reader.readingWidth ?? 70} formatValue={(value) => `${value}%`} onChange={(value) => patch({ readingWidth: typeof value === "number" ? value : value[0] })} />
        </div>
        <Row label="Margins">
          <Choice label="Margins" value={ui.reader.margins ?? "Comfortable"} options={plain("Narrow", "Comfortable", "Wide")} onChange={(value) => patch({ margins: value as NonNullable<typeof ui.reader.margins> })} />
        </Row>
        <Row label="Footer">
          <Choice label="Footer layout" value={ui.reader.footer ?? "chapter-title-progress"} options={readerFooters} onChange={(value) => { const footer = readerFooters.find((item) => item.value === value)?.value; if (footer) patch({ footer }); }} />
        </Row>
        <Separator />
        <Button
          variant="ghost"
          size="compact"
          className="h-9 justify-start rounded-lg px-2 font-normal text-muted-foreground hover:text-foreground"
          onClick={() => ui.patch({ page: "Paper", spacing: "Comfortable", reader: { ...ui.reader, layout: "scroll", readingWidth: undefined, margins: "Comfortable", footer: "chapter-title-progress", customBackground: undefined, customForeground: undefined } })}
        >
          <RotateCcw />
          Reset appearance
        </Button>
      </>}
    </PopoverContent>
  </Popover>;
}

export function ReaderShortcutHelp({ open, onOpenChange, comic }: Controlled) {
  return <Popover open={open} onOpenChange={onOpenChange}>
    <Tooltip content="Keyboard shortcuts (?)"><PopoverTrigger aria-label="Reader keyboard shortcuts" render={<Button size="icon-sm" variant="ghost" />}><Keyboard /></PopoverTrigger></Tooltip>
    <PopoverContent align="end" className={`${panelClass} w-96`}>
      <PopoverTitle className="px-2 py-1.5 text-xs font-normal leading-4 text-muted-foreground">Keyboard shortcuts</PopoverTitle>
      <dl>{readerHints(comic).map(({ label, keys }) => <div key={label} className="flex h-9 items-center justify-between gap-4 rounded-lg px-2 text-[13px] leading-5 text-muted-foreground hover:bg-hover hover:text-foreground"><dt className="truncate">{label}</dt><dd className="shrink-0"><KbdGroup>{keys.map(key => <Kbd key={key}>{key}</Kbd>)}</KbdGroup></dd></div>)}</dl>
      <Separator />
      <p className="px-2 py-1.5 text-xs leading-5 text-muted-foreground">{comic ? "W: original size · D: spreads · J: reading direction. S or Escape closes page previews. Horizontal arrows follow your reading direction." : "Page navigation scrolls within a chapter before moving to the next one."} Shortcuts pause while typing or using a menu. Escape closes the topmost menu or reader.</p>
    </PopoverContent>
  </Popover>;
}
