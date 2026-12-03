/** Imported file bytes kept by the desktop app in its data folder, outside web view storage. */
export type NativeFiles = {
  /** Saves bytes under `id`. A chosen source path is copied by Rust without sending bytes over IPC. */
  store: (id: string, file: Blob, sourcePath?: string) => Promise<void>;
  read: (id: string) => Promise<Blob | undefined>;
  delete: (id: string) => Promise<void>;
  ids: () => Promise<string[]>;
};

async function core() {
  const api = await import("@tauri-apps/api/core");
  return api.isTauri() ? api : undefined;
}

export const tauriFiles: NativeFiles = {
  async store(id, file, sourcePath) {
    const { invoke } = (await core())!;
    if (sourcePath) {
      try {
        if (await invoke<number>("store_library_file", { id, path: sourcePath }) === file.size) return;
      } catch { /* The path may not be authorized this session, so send the bytes instead. */ }
    }
    const size = await invoke<number>("write_library_file", new Uint8Array(await file.arrayBuffer()), { headers: { "library-id": id } });
    if (size !== file.size) throw new Error("The saved file did not match the original. Nothing was changed.");
  },
  async read(id) {
    const { invoke } = (await core())!;
    if (!(await invoke<string[]>("stored_file_ids")).includes(id)) return;
    return new Blob([await invoke<ArrayBuffer>("read_stored_file", { id })]);
  },
  async delete(id) { await (await core())!.invoke("delete_stored_file", { id }); },
  async ids() { return (await core())!.invoke<string[]>("stored_file_ids"); },
};

let override: NativeFiles | null | undefined;
let detected: Promise<NativeFiles | undefined> | undefined;

/** The desktop file store, or undefined in a plain browser where IndexedDB keeps file bytes. */
export function nativeFiles(): Promise<NativeFiles | undefined> {
  if (override !== undefined) return Promise.resolve(override ?? undefined);
  detected ??= typeof window === "undefined" ? Promise.resolve(undefined) : core().then((api) => api && tauriFiles, () => undefined);
  return detected;
}

/** Tests swap in an in-memory store, or pass null to force browser storage. */
export function setNativeFiles(files: NativeFiles | null | undefined) { override = files; }
