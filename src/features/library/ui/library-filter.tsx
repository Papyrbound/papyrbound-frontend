"use client";

import {
  ListFilter,
  Library,
  BookOpen,
  Bookmark,
  CircleCheck,
  Clock,
  ArrowDownAZ,
  ArrowUpAZ,
  ChevronDown,
} from "lucide-react";

import { useWorkspace } from "@/app-shell/workspace-store";

import { Button } from "@/shared/ui/button";
import { Tooltip } from "@/shared/ui/tooltip";
import { libraryCopy } from "../model/library-kind";

import { DropdownMenu, DropdownTrigger, DropdownContent, DropdownLabel, DropdownSeparator } from "@/shared/ui/dropdown";
import { DropdownRadioGroup } from "@/shared/ui/dropdown-radio-group";
import { MenuItem } from "@/shared/ui/menu-item";

/** The library's Show / Sort by menu. With `count`, the trigger reads as the
 *  annotations page's: the filter icon, what is shown, how many, a chevron. */
export function LibraryFilter({ iconOnly = false, count }: { iconOnly?: boolean; count?: number }) {
  const { filter, setFilter, sort, setSort, libraryKind } = useWorkspace();
  const { plural } = libraryCopy[libraryKind];
  const active = filter !== "all" || sort !== "recent";
  const filters = [
    ["all", `All ${plural}`, Library],
    ["reading", "In progress", BookOpen],
    ["new", "Not started", Bookmark],
    ["finished", "Finished", CircleCheck],
  ] as const;
  const sorts = [
    ["recent", "Recently added", Clock],
    ["az", "Title: A–Z", ArrowDownAZ],
    ["za", "Title: Z–A", ArrowUpAZ],
  ] as const;
  const shown = filters.find(([v]) => v === filter)?.[1] ?? filters[0][1];
  const trigger = count === undefined ? null : (
    <DropdownTrigger render={<Button variant="ghost" size="compact" className="-ml-2 gap-1.5 font-medium" aria-label={`Showing ${shown.toLowerCase()}, ${count}`} />}>
      <ListFilter />
      {shown}
      <span className="tabular-nums text-muted-foreground">{count}</span>
      <ChevronDown className="text-muted-foreground" />
    </DropdownTrigger>
  );
  return (
    <DropdownMenu>
      {trigger ?? <Tooltip content={`Filter ${plural}`}><DropdownTrigger
        render={
          <Button
            variant={active ? "secondary" : "ghost"}
            size={iconOnly ? "icon-sm" : "default"}
            aria-label={`Filter ${plural}${active ? ", active filters" : ""}`}
            className={active ? "bg-selected text-foreground ring-1 ring-foreground/20" : ""}
          />
        }
      >
        <ListFilter />
        {!iconOnly && "Filter"}
      </DropdownTrigger></Tooltip>}
      <DropdownContent align={trigger ? "start" : "end"}>
        <DropdownLabel>Show</DropdownLabel>
        <DropdownRadioGroup value={filters.findIndex(([v]) => v === filter)}>
          {filters.map(([v, l, Icon], index) => (
            <MenuItem key={v} index={index} icon={Icon} label={l} checked={filter === v} onSelect={() => setFilter(v)} />
          ))}
        </DropdownRadioGroup>
        <DropdownSeparator />
        <DropdownLabel>Sort by</DropdownLabel>
        <DropdownRadioGroup value={filters.length + sorts.findIndex(([v]) => v === sort)}>
          {sorts.map(([v, l, Icon], index) => (
            <MenuItem key={v} index={filters.length + index} icon={Icon} label={l} checked={sort === v} onSelect={() => setSort(v)} />
          ))}
        </DropdownRadioGroup>
      </DropdownContent>
    </DropdownMenu>
  );
}
