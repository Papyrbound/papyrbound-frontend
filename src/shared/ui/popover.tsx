"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { cn } from "@/shared/lib/utils"
import { Elevated } from "@/shared/lib/elevated"
import { PopupShield, popupMotionClass } from "@/shared/lib/popup"
import { usePopupShape } from "@/shared/lib/shape-context"
import { typeClass } from "@/shared/lib/type-scale"

// A popover built from Fluid Functionalism's popup parts, so it opens, sits
// and closes like the dropdown, select and combobox: the same raised surface
// (Elevated, two steps above whatever it opens over), the shape system's
// popup corners, the side-aware 4px slide, and the clear shield under it.
// The shield is what makes any press outside close it, including presses on
// content Base UI cannot hear, such as a reader's book page inside an iframe.

function Popover({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  shield = true,
  children,
  ...props
}: PopoverPrimitive.Root.Props & {
  /** Lay Fluid's clear shield under the open popover. Turn it off for a
   *  transient bar that must leave the page live, such as a reader's
   *  selection actions; that popover then closes itself. @default true */
  shield?: boolean
}) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultOpen)
  const open = openProp ?? uncontrolled
  return (
    <PopoverPrimitive.Root
      data-slot="popover"
      open={open}
      onOpenChange={(next, details) => {
        setUncontrolled(next)
        onOpenChange?.(next, details)
      }}
      {...props}
    >
      {/* Base UI also takes a render function here; nothing in the app uses one. */}
      {children as React.ReactNode}
      <PopupShield open={shield && open} />
    </PopoverPrimitive.Root>
  )
}

function PopoverTrigger({ ...props }: PopoverPrimitive.Trigger.Props) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

function PopoverContent({
  className,
  align = "center",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  anchor,
  children,
  ...props
}: PopoverPrimitive.Popup.Props &
  Pick<
    PopoverPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "anchor"
  >) {
  const shape = usePopupShape()
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        anchor={anchor}
        collisionPadding={8}
        className="z-[var(--z-popover,60)] outline-none"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          render={<Elevated offset={2} shadowLevel={3} minLevel={5} />}
          className={cn(
            "flex w-72 max-h-(--available-height) flex-col gap-3 overflow-y-auto p-3 text-foreground outline-none",
            typeClass("body", "default"),
            shape.container,
            // Fluid's popup motion: grow from the anchored edge with a 4px
            // slide and a slight vertical scale, on the resolved side.
            popupMotionClass,
            "transition-[opacity,translate,scale] duration-150 ease-out",
            "data-[starting-style]:translate-y-(--popup-enter-y) data-[starting-style]:scale-y-96 data-[starting-style]:opacity-0",
            "data-[ending-style]:translate-y-(--popup-enter-y) data-[ending-style]:scale-y-96 data-[ending-style]:opacity-0 data-[ending-style]:duration-100",
            className
          )}
          {...props}
        >
          {children}
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-1", className)}
      {...props}
    />
  )
}

function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn(typeClass("title", "default"), "font-medium", className)}
      {...props}
    />
  )
}

function PopoverDescription({
  className,
  ...props
}: PopoverPrimitive.Description.Props) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={cn(typeClass("caption", "default"), "text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}
