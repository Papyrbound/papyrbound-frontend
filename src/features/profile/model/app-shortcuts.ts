import { SIDEBAR_KEYBOARD_SHORTCUT } from "@/shared/ui/sidebar-core";

const shortcuts = [
  { label: "Search library", keys: ["Ctrl / ⌘", "K"] },
  { label: "Add books or comics", keys: ["Ctrl / ⌘", "O"] },
  // The sidebar listens for its own key, with no modifier.
  { label: "Toggle sidebar", keys: [SIDEBAR_KEYBOARD_SHORTCUT] },
];
const navigation = [
  { label: "Move through search results", keys: ["↑", "↓"] },
  { label: "Select a result or menu item", keys: ["Enter"] },
  { label: "Move between controls", keys: ["Tab"] },
  { label: "Close a menu or dialog", keys: ["Esc"] },
];
/** The app-wide shortcuts, listed in the Keyboard section of Settings. */
export const shortcutGroups = [{ title: "Anywhere", rows: shortcuts }, { title: "Navigation", rows: navigation }];
