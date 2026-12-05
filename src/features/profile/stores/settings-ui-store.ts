"use client";
import { create } from "zustand";
import { isRecord, readDeviceValue, subscribeDeviceState } from "@/shared/lib/device-storage";
import { useReadingLists } from "@/features/reading-lists/stores/reading-lists-store";
import { defaultReaderPreferences, validReaderPreferences, type ReaderPreferences } from "@/features/reader/model/reader-preferences";
export type SettingsSection = "appearance" | "reading" | "library" | "keyboard" | "profile";
export const useSettingsUI = create<{
  showDemo: boolean;
  reader: ReaderPreferences;
  page: string;
  font: string;
  spacing: string;
  interfaceSize: string;
  labels: boolean;
  resume: boolean;
  editing: boolean;
  /** The settings dialog, and the section it shows. */
  open: boolean;
  section: SettingsSection;
  patch: (
    v: Partial<{
      showDemo: boolean;
      reader: ReaderPreferences;
      page: string;
      font: string;
      spacing: string;
      interfaceSize: string;
      labels: boolean;
      resume: boolean;
      editing: boolean;
      open: boolean;
      section: SettingsSection;
    }>,
  ) => void;
}>((set) => ({
  showDemo: false,
  reader: defaultReaderPreferences,
  page: "Paper",
  font: "Georgia",
  spacing: "Comfortable",
  interfaceSize: "Default",
  labels: true,
  resume: true,
  editing: false,
  open: false,
  section: "appearance",
  patch: (v) => set(v),
}));

export function startSettingsPersistence() {
  const select = ({ page, font, spacing, interfaceSize, labels, resume, reader, showDemo }: ReturnType<typeof useSettingsUI.getState>) => ({ page, font, spacing, interfaceSize, labels, resume, reader, showDemo });
  const report = (storageError: string) => useReadingLists.setState({ storageError });
  const saved = readDeviceValue("papyrbound-reading-settings-v1", (value): value is ReturnType<typeof select> =>
    isRecord(value) && (value.showDemo === undefined || typeof value.showDemo === "boolean") && ["White", "Silver", "Paper", "Dark", "Solarized", "Custom"].includes(String(value.page)) &&
    ["Literata", "Georgia", "Sans serif"].includes(String(value.font)) && (value.reader === undefined || validReaderPreferences(value.reader)) && ["Compact", "Comfortable", "Spacious"].includes(String(value.spacing)) &&
    ["Small", "Default", "Large"].includes(String(value.interfaceSize)) && typeof value.labels === "boolean" && typeof value.resume === "boolean", report);
  if (saved) useSettingsUI.setState({ ...saved, showDemo: saved.showDemo ?? false, font: saved.font === "Literata" ? "Georgia" : saved.font, reader: { ...defaultReaderPreferences, ...saved.reader } });
  return subscribeDeviceState(useSettingsUI, "papyrbound-reading-settings-v1", select, report);
}
