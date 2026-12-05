"use client";

import type { ReactNode } from "react";
import { Menu } from "@base-ui/react/menu";

/**
 * One set of radio rows inside a Fluid DropdownContent that holds several
 * (Show, Sort by, Order). DropdownContent's own radio group follows its single
 * `checkedIndex`; this nearer group gives its rows their own checked value so
 * each set announces its choice. Rows keep their menu-wide `index`.
 */
export function DropdownRadioGroup({ value, children }: { value: number | null; children: ReactNode }) {
  return (
    <Menu.RadioGroup value={value} className="contents">
      {children}
    </Menu.RadioGroup>
  );
}
