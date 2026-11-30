"use client";
import { useId } from "react";
import { Keyboard, Minus, Plus, Settings2 } from "lucide-react";
import { useSettingsUI } from "@/features/profile/stores/settings-ui-store";
import { Button } from "@/shared/ui/button";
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
    { label: "Page colour", value: ui.page, options: ["White", "Paper", "Dark"], change: (page: string) => ui.patch({ page }) },
    { label: "Reading font", value: ui.font, options: ["Georgia", "Sans serif"], change: (font: string) => ui.patch({ font }) },
    { label: "Line spacing", value: ui.spacing, options: ["Compact", "Comfortable", "Spacious"], change: (spacing: string) => ui.patch({ spacing }) },
    { label: "Text width", value: ui.reader.measure ?? "Comfortable", options: ["Narrow", "Comfortable", "Wide"], change: (value: string) => patch({ measure: value as typeof ui.reader.measure }) },
    { label: "Margins", value: ui.reader.margins ?? "Comfortable", options: ["Narrow", "Comfortable", "Wide"], change: (value: string) => patch({ margins: value as typeof ui.reader.margins }) },
  ];
  return <Popover open={open} onOpenChange={onOpenChange}>
    <TooltipHint content={title}><PopoverTrigger aria-label={title} render={<Button size="icon-sm" variant="ghost" />}><Settings2 /></PopoverTrigger></TooltipHint>
    <PopoverContent align="end" className="w-80 max-h-[calc(100dvh-5rem)] max-w-[calc(100vw-2rem)] gap-4 overflow-y-auto">
      <PopoverTitle>{title}</PopoverTitle>
      {comic ? <>
        <div role="group" aria-label="Page sizing" className="grid grid-cols-3 gap-1 rounded-control bg-field p-1">
          {([['width', 'Fit width'], ['page', 'Fit page'], ['original', 'Original']] as const).map(([fit, label]) => <Button key={fit} size="sm" variant="ghost" className={`rounded-lg px-2 text-xs ${ui.reader.fit === fit ? "bg-selected-strong" : "text-muted-foreground"}`} aria-pressed={ui.reader.fit === fit} onClick={() => patch({ fit, zoom: 1 })}>{label}</Button>)}
        </div>
        <p className="text-xs leading-5 text-muted-foreground">Original uses the image’s native dimensions. Fit modes avoid enlarging small images at the default scale.</p>
        <label htmlFor={spreadId} className="flex items-center justify-between gap-4 border-t border-soft-border pt-4 text-sm">Two-page spreads<Switch id={spreadId} checked={ui.reader.spread} onCheckedChange={(spread) => patch({ spread })} /></label>
        <label htmlFor={directionId} className="flex items-center justify-between gap-4 text-sm">Read right to left<Switch id={directionId} checked={ui.reader.direction === "rtl"} onCheckedChange={(rtl) => patch({ direction: rtl ? "rtl" : "ltr" })} /></label>
      </> : <>
        {choices.map(choice => <label key={choice.label} className="flex items-center justify-between gap-3 text-sm">{choice.label}<Select items={choice.options.map(value => ({ label: value, value }))} value={choice.value} onValueChange={value => { if (value) choice.change(value); }}><SelectTrigger aria-label={choice.label} size="sm" className="w-36"><SelectValue /></SelectTrigger><SelectContent alignItemWithTrigger={false}><SelectGroup>{choice.options.map(value => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectGroup></SelectContent></Select></label>)}
        <div className="flex items-center justify-between border-t border-soft-border pt-4 text-sm"><span>Text size</span><div className="flex items-center gap-2"><Button size="icon-sm" variant="secondary" aria-label="Smaller text" disabled={ui.reader.fontSize <= 14} onClick={() => patch({ fontSize: ui.reader.fontSize - 2 })}><Minus /></Button><span className="w-10 text-center tabular-nums">{ui.reader.fontSize}px</span><Button size="icon-sm" variant="secondary" aria-label="Larger text" disabled={ui.reader.fontSize >= 32} onClick={() => patch({ fontSize: ui.reader.fontSize + 2 })}><Plus /></Button></div></div>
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
