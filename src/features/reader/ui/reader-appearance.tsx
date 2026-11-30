"use client";
import { useId } from "react";
import { Keyboard, Minus, Plus, Settings2, AlignJustify, RectangleHorizontal, Columns2, RotateCcw, Check } from "lucide-react";
import { useSettingsUI } from "@/features/profile/stores/settings-ui-store";
import { Button } from "@/shared/ui/button";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/shared/ui/collapsible";
import { Slider } from "@/shared/ui/slider";
import { Input } from "@/shared/ui/input";
import { readerThemes, readerSurface, readerFooters } from "../model/reader-preferences";
import { Switch } from "@/shared/ui/switch";
import { Kbd, KbdGroup } from "@/shared/ui/kbd";
import { TooltipHint } from "@/shared/ui/tooltip";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/shared/ui/popover";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { readerHints } from "../model/reader-shortcuts";

type Controlled = { open: boolean; onOpenChange: (open: boolean) => void; comic: boolean };

export function ReaderAppearance({ comic, open, onOpenChange }: Controlled) {
  const ui = useSettingsUI();
  const spreadId = useId();
  const directionId = useId();
  const patch = (value: Partial<typeof ui.reader>) => ui.patch({ reader: { ...ui.reader, ...value } });
  const title = comic ? "Comic reading options" : "Reading appearance";
  const choices = [
    { label: "Reading font", value: ui.font, options: ["Georgia", "Sans serif"], change: (font: string) => ui.patch({ font }) },
    { label: "Line spacing", value: ui.spacing, options: ["Compact", "Comfortable", "Spacious"], change: (spacing: string) => ui.patch({ spacing }) },
    { label: "Margins", value: ui.reader.margins ?? "Comfortable", options: ["Narrow", "Comfortable", "Wide"], change: (value: string) => patch({ margins: value as typeof ui.reader.margins }) },
  ];
  return <Popover open={open} onOpenChange={onOpenChange}>
    <TooltipHint content={title}><PopoverTrigger aria-label={title} render={<Button size="icon-sm" variant="ghost" />}><Settings2 /></PopoverTrigger></TooltipHint>
    <PopoverContent align="end" className="w-[26rem] max-h-[calc(100dvh-5rem)] max-w-[calc(100vw-2rem)] gap-4 overflow-y-auto">
      <PopoverTitle>{title}</PopoverTitle>
      {comic ? <>
        <div role="group" aria-label="Page sizing" className="grid grid-cols-3 gap-1 rounded-control bg-field p-1">
          {([['width', 'Fit width'], ['page', 'Fit page'], ['original', 'Original']] as const).map(([fit, label]) => <Button key={fit} size="sm" variant="ghost" className={`rounded-lg px-2 text-xs ${ui.reader.fit === fit ? "bg-selected-strong" : "text-muted-foreground"}`} aria-pressed={ui.reader.fit === fit} onClick={() => patch({ fit, zoom: 1 })}>{label}</Button>)}
        </div>
        <p className="text-xs leading-5 text-muted-foreground">Original uses the image’s native dimensions. Fit modes avoid enlarging small images at the default scale.</p>
        <label htmlFor={spreadId} className="flex items-center justify-between gap-4 border-t border-soft-border pt-4 text-sm">Two-page spreads<Switch id={spreadId} checked={ui.reader.spread} onCheckedChange={(spread) => patch({ spread })} /></label>
        <label htmlFor={directionId} className="flex items-center justify-between gap-4 text-sm">Read right to left<Switch id={directionId} checked={ui.reader.direction === "rtl"} onCheckedChange={(rtl) => patch({ direction: rtl ? "rtl" : "ltr" })} /></label>
      </> : <>
        <fieldset className="space-y-2"><legend className="mb-2 text-sm">Page themes</legend><div className="grid grid-cols-3 gap-2">
          {readerThemes.map(theme => { const surface = readerSurface(theme.value, ui.reader); return <Button key={theme.value} variant="outline" className="relative h-11 rounded-control text-xs" style={{ backgroundColor: surface.background, color: surface.foreground, outline: ui.page === theme.value ? "2px solid var(--ring)" : undefined, outlineOffset: 1 }} aria-pressed={ui.page === theme.value} onClick={() => ui.patch({ page: theme.value })}>{theme.label}{ui.page === theme.value && <Check className="absolute right-1 top-1 size-3" />}</Button>; })}
        </div></fieldset>
        {ui.page === "Custom" && <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1 text-xs">Background<Input type="color" aria-label="Custom page background" value={ui.reader.customBackground ?? "#f3f0e7"} onChange={event => patch({ customBackground: event.target.value })} className="mt-1 h-9 w-full cursor-pointer p-1" /></label>
          <label className="space-y-1 text-xs">Text<Input type="color" aria-label="Custom page text" value={ui.reader.customForeground ?? "#343434"} onChange={event => patch({ customForeground: event.target.value })} className="mt-1 h-9 w-full cursor-pointer p-1" /></label>
        </div>}
        <fieldset className="space-y-2"><legend className="mb-2 text-sm">Page layout</legend><div className="grid grid-cols-3 gap-2">
          {([ ["scroll", "Continuous scroll", AlignJustify], ["single", "Single page", RectangleHorizontal], ["spread", "Two pages", Columns2] ] as const).map(([layout, label, Icon]) => <TooltipHint key={layout} content={label}><Button variant="outline" aria-label={label} aria-pressed={(ui.reader.layout ?? "scroll") === layout} className={`h-10 rounded-control ${(ui.reader.layout ?? "scroll") === layout ? "ring-2 ring-ring ring-offset-1" : ""}`} onClick={() => patch({ layout, ...(ui.reader.readingWidth === undefined ? { readingWidth: layout === "spread" ? 90 : 70 } : {}) })}><Icon /></Button></TooltipHint>)}
        </div></fieldset>
        <div className="space-y-3"><div className="flex items-center justify-between text-sm"><span>Reading width</span><span className="text-xs tabular-nums text-muted-foreground">{ui.reader.readingWidth ?? 70}%</span></div><Slider key={ui.reader.readingWidth ?? "default"} min={40} max={100} step={5} defaultValue={[ui.reader.readingWidth ?? 70]} thumbProps={{ "aria-label": "Reading width" }} onValueCommitted={value => patch({ readingWidth: Array.isArray(value) ? value[0] : value })} className="py-2 [&_[data-slot=slider-track]]:h-1" /></div>
        <label className="space-y-2 text-sm">Footer layout<Select items={[...readerFooters]} value={ui.reader.footer ?? "chapter-title-progress"} onValueChange={value => { if (value) patch({ footer: value }); }}><SelectTrigger aria-label="Footer layout" className="mt-2 w-full text-xs"><SelectValue /></SelectTrigger><SelectContent alignItemWithTrigger={false}><SelectGroup>{readerFooters.map(footer => <SelectItem key={footer.value} value={footer.value}>{footer.label}</SelectItem>)}</SelectGroup></SelectContent></Select></label>
        <div className="border-t border-soft-border" />
        <Collapsible><CollapsibleTrigger render={<Button variant="ghost" size="sm" className="w-full justify-start text-xs" />}>Typography and margins</CollapsibleTrigger><CollapsibleContent className="space-y-3 pt-3">
        {choices.map(choice => <label key={choice.label} className="flex items-center justify-between gap-3 text-sm">{choice.label}<Select items={choice.options.map(value => ({ label: value, value }))} value={choice.value} onValueChange={value => { if (value) choice.change(value); }}><SelectTrigger aria-label={choice.label} size="sm" className="w-36"><SelectValue /></SelectTrigger><SelectContent alignItemWithTrigger={false}><SelectGroup>{choice.options.map(value => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectGroup></SelectContent></Select></label>)}
        <div className="flex items-center justify-between border-t border-soft-border pt-4 text-sm"><span>Text size</span><div className="flex items-center gap-2"><Button size="icon-sm" variant="secondary" aria-label="Smaller text" disabled={ui.reader.fontSize <= 14} onClick={() => patch({ fontSize: ui.reader.fontSize - 2 })}><Minus /></Button><span className="w-10 text-center tabular-nums">{ui.reader.fontSize}px</span><Button size="icon-sm" variant="secondary" aria-label="Larger text" disabled={ui.reader.fontSize >= 32} onClick={() => patch({ fontSize: ui.reader.fontSize + 2 })}><Plus /></Button></div></div>
        </CollapsibleContent></Collapsible>
        <div className="flex justify-end"><TooltipHint content="Reset page theme, layout, width and footer"><Button size="icon-sm" variant="ghost" aria-label="Reset page appearance" onClick={() => ui.patch({ page: "Paper", reader: { ...ui.reader, layout: "scroll", readingWidth: undefined, footer: "chapter-title-progress", customBackground: undefined, customForeground: undefined } })}><RotateCcw /></Button></TooltipHint></div>
      </>}
    </PopoverContent>
  </Popover>;
}

export function ReaderShortcutHelp({ open, onOpenChange, comic }: Controlled) {
  return <Popover open={open} onOpenChange={onOpenChange}>
    <TooltipHint content="Keyboard shortcuts (?)"><PopoverTrigger aria-label="Reader keyboard shortcuts" render={<Button size="icon-sm" variant="ghost" />}><Keyboard /></PopoverTrigger></TooltipHint>
    <PopoverContent align="end" className="w-96 max-h-[calc(100dvh-5rem)] max-w-[calc(100vw-2rem)] gap-3 overflow-y-auto">
      <PopoverTitle>Keyboard shortcuts</PopoverTitle>
      <dl className="divide-y divide-soft-border">{readerHints(comic).map(({ label, keys }) => <div key={label} className="flex items-center justify-between gap-4 py-2.5"><dt className="text-xs">{label}</dt><dd className="shrink-0"><KbdGroup>{keys.map(key => <Kbd key={key}>{key}</Kbd>)}</KbdGroup></dd></div>)}</dl>
      <p className="text-xs leading-5 text-muted-foreground">{comic ? "W: original size · D: spreads · J: reading direction. S or Escape closes page previews. Horizontal arrows follow your reading direction." : "Page navigation scrolls within a chapter before moving to the next one."} Shortcuts pause while typing or using a menu. Escape closes the topmost menu or reader.</p>
    </PopoverContent>
  </Popover>;
}
