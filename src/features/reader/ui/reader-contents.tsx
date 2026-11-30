"use client";

import { List, Check, ChevronDown } from "lucide-react";
import { useLocalUIState } from "@/shared/hooks/use-local-ui-state";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/shared/ui/popover";
import { TooltipHint } from "@/shared/ui/tooltip";
import type { ReaderEntry } from "../model/reader-archive";

export function ReaderContents({ entries, index, navigate, open, onOpenChange, comic }: { entries: ReaderEntry[]; index: number; navigate: (index: number) => void; open: boolean; onOpenChange: (open: boolean) => void; comic: boolean }) {
  const [query, setQuery] = useLocalUIState("");
  const items = entries.map((entry, i) => ({ ...entry, index: i })).filter((entry) => entry.label.toLowerCase().includes(query.trim().toLowerCase()));
  return <Popover open={open} onOpenChange={onOpenChange}>
    <TooltipHint content={`${comic ? "Go to page" : "Contents"} (G)`}><PopoverTrigger render={<Button variant="secondary" size="sm" className="min-w-0 max-w-64 flex-1 justify-start" aria-label={comic ? "Go to page" : "Table of contents"} />}><List /><span className="min-w-0 flex-1 truncate text-left">{entries[index].label}</span><ChevronDown className="size-3 text-muted-foreground" /></PopoverTrigger></TooltipHint>
    <PopoverContent align="start" className="w-80 max-w-[calc(100vw-2rem)] gap-3 p-3">
      <PopoverTitle>{comic ? "Pages" : "Contents"}</PopoverTitle>
      <Input aria-label={comic ? "Find a page" : "Find a chapter"} placeholder={comic ? "Find a page…" : "Find a chapter…"} value={query} onChange={(event) => setQuery(event.target.value)} />
      <nav aria-label="Book contents" className="max-h-[min(26rem,50dvh)] space-y-1 overflow-y-auto">
        {items.map((item) => <Button key={item.path} variant="ghost" aria-current={index === item.index ? "page" : undefined}
          className={`h-auto min-h-9 w-full justify-start gap-3 rounded-selection px-3 py-2 text-left ${index === item.index ? "bg-selected" : ""}`}
          onClick={() => { if (item.index !== index) navigate(item.index); onOpenChange(false); }}>
          <span className="w-5 shrink-0 text-xs tabular-nums text-muted-foreground">{item.index + 1}</span>
          <span className="min-w-0 flex-1 whitespace-normal">{item.label}</span>{index === item.index && <Check className="size-3.5" />}
        </Button>)}
        {!items.length && <p className="p-3 text-sm text-muted-foreground">No matching {comic ? "pages" : "chapters"}.</p>}
      </nav>
    </PopoverContent>
  </Popover>;
}
