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
} from "lucide-react";

import { useWorkspace } from "@/app-shell/workspace-store";

import { Button } from "@/shared/ui/button";
import { Tooltip } from "@/shared/ui/tooltip";
import { libraryCopy } from "../model/library-kind";

import { DropdownMenu, DropdownTrigger, DropdownContent, DropdownLabel, DropdownSeparator } from "@/shared/ui/dropdown";
import { DropdownRadioGroup } from "@/shared/ui/dropdown-radio-group";
import { MenuItem } from "@/shared/ui/menu-item";

export function LibraryFilter({ iconOnly = false }: { iconOnly?: boolean }) {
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
  return (
    <DropdownMenu>
      <Tooltip content={`Filter ${plural}`}><DropdownTrigger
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
      </DropdownTrigger></Tooltip>
      <DropdownContent align="end">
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
