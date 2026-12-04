import * as React from "react"
import { cn } from "cn"

import { ItemGroup } from "@/shared/ui/item"

/**
 * Rows that belong together, separated by whitespace rather than a container.
 * Use `Item` children; interactive rows render as buttons or links and highlight on hover.
 */
function GroupedList({ className, ...props }: React.ComponentProps<typeof ItemGroup>) {
  return (
    <ItemGroup
      data-slot="grouped-list"
      className={cn(
        "gap-0.5",
        "[&>[data-slot=item]]:-mx-3 [&>[data-slot=item]]:w-[calc(100%+1.5rem)] [&>[data-slot=item]]:rounded-selection",
        "[&>button[data-slot=item]]:cursor-default [&>button[data-slot=item]]:text-left [&>button[data-slot=item]:hover]:bg-hover",
        className,
      )}
      {...props}
    />
  )
}

export { GroupedList }
