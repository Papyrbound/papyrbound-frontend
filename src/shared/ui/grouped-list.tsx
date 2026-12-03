import * as React from "react"
import { cn } from "cn"

import { ItemGroup } from "@/shared/ui/item"

/**
 * Rows that belong together on one raised surface, split by hairlines.
 * Use `Item` children; interactive rows render as buttons or links.
 */
function GroupedList({ className, ...props }: React.ComponentProps<typeof ItemGroup>) {
  return (
    <ItemGroup
      data-slot="grouped-list"
      className={cn(
        "gap-0 overflow-hidden rounded-section bg-surface-raised ring-1 ring-soft-border",
        "[&>[data-slot=item]]:rounded-none [&>[data-slot=item]:not(:first-child)]:border-t-soft-border",
        "[&>button[data-slot=item]]:cursor-default [&>button[data-slot=item]]:text-left [&>button[data-slot=item]:hover]:bg-hover",
        className,
      )}
      {...props}
    />
  )
}

export { GroupedList }
