"use client";

import { create } from "zustand";
import { isRecord, readDeviceValue, subscribeDeviceState } from "@/shared/lib/device-storage";

type View = "grid" | "list";
export const COVER_SIZES = { min: 120, max: 240 } as const;
/** Cover thumbnail width in the list view, in CSS pixels. */
export const ROW_COVER_SIZES = { min: 20, max: 44 } as const;
type WorkspaceState = {
  libraryKind: "books" | "comics";
  selectedId: string | null;
  readerId: string | null;
  readerLocation?: import("@/features/annotations/model/annotation").Annotation["location"];
  panelOpen: boolean;
  view: View;
  /** Cover width in the book grids, in CSS pixels. */
  coverSize: number;
  /** Cover thumbnail width in the book lists, in CSS pixels. */
  rowCoverSize: number;
  selectionMode: boolean;
  selectedIds: string[];
  query: string;
  filter: string;
  sort: string;
  dialog: "synopsis" | "collections" | "delete" | "edit" | "reader" | null;
  setLibraryKind: (kind: WorkspaceState["libraryKind"]) => void;
  selectBook: (id: string) => void;
  openReader: (id: string, location?: import("@/features/annotations/model/annotation").Annotation["location"]) => void;
  revealBook: (id: string) => void;
  setPanelOpen: (open: boolean) => void;
  setView: (view: View) => void;
  setCoverSize: (coverSize: number) => void;
  setRowCoverSize: (rowCoverSize: number) => void;
  setSelectionMode: (enabled: boolean) => void;
  toggleSelection: (id: string) => void;
  setQuery: (query: string) => void;
  setFilter: (filter: string) => void;
  setSort: (sort: string) => void;
  setDialog: (dialog: WorkspaceState["dialog"]) => void;
};

export const useWorkspace = create<WorkspaceState>((set) => ({
  libraryKind: "books",
  selectedId: null,
  readerId: null,
  panelOpen: true,
  view: "grid",
  coverSize: 168,
  rowCoverSize: 20,
  selectionMode: false,
  selectedIds: [],
  query: "",
  filter: "all",
  sort: "recent",
  dialog: null,
  setLibraryKind: (libraryKind) => set((state) => state.libraryKind === libraryKind ? {} : { libraryKind, selectedId: null, dialog: null, query: "", selectionMode: false, selectedIds: [] }),
  selectBook: (selectedId) => set({ selectedId, panelOpen: true }),
  openReader: (readerId, readerLocation) => set({ readerId, readerLocation, selectedId: readerId, dialog: "reader", selectionMode: false, selectedIds: [] }),
  revealBook: (selectedId) => set({ selectedId, panelOpen: true, filter: "all", query: "", dialog: null, selectionMode: false, selectedIds: [] }),
  setPanelOpen: (panelOpen) => set({ panelOpen }),
  setView: (view) => set({ view }),
  setCoverSize: (coverSize) => set({ coverSize: Math.min(COVER_SIZES.max, Math.max(COVER_SIZES.min, Math.round(coverSize))) }),
  setRowCoverSize: (rowCoverSize) => set({ rowCoverSize: Math.min(ROW_COVER_SIZES.max, Math.max(ROW_COVER_SIZES.min, Math.round(rowCoverSize))) }),
  setSelectionMode: (selectionMode) => set({ selectionMode, selectedIds: [] }),
  toggleSelection: (id) => set((state) => ({ selectionMode: true, selectedIds: state.selectedIds.includes(id) ? state.selectedIds.filter((item) => item !== id) : [...state.selectedIds, id] })),
  setQuery: (query) => set({ query }),
  setFilter: (filter) => set({ filter }),
  setSort: (sort) => set({ sort }),
  setDialog: (dialog) => set({ dialog }),
}));

export function startWorkspacePersistence(onError: (message: string) => void) {
  const select = ({ libraryKind, view, panelOpen, coverSize, rowCoverSize }: WorkspaceState) => ({ libraryKind, view, panelOpen, coverSize, rowCoverSize });
  const saved = readDeviceValue("papyrbound-workspace-v1", (value): value is ReturnType<typeof select> => isRecord(value) &&
    (value.libraryKind === "books" || value.libraryKind === "comics") && (value.view === "grid" || value.view === "list") && typeof value.panelOpen === "boolean" &&
    (value.coverSize === undefined || (typeof value.coverSize === "number" && value.coverSize >= COVER_SIZES.min && value.coverSize <= COVER_SIZES.max)) &&
    (value.rowCoverSize === undefined || (typeof value.rowCoverSize === "number" && value.rowCoverSize >= ROW_COVER_SIZES.min && value.rowCoverSize <= ROW_COVER_SIZES.max)), onError);
  if (saved) useWorkspace.setState(saved);
  return subscribeDeviceState(useWorkspace, "papyrbound-workspace-v1", select, onError);
}
