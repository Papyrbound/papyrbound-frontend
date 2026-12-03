//! Library IPC commands.
use crate::services::{library_files::OpenedLibraryFiles, storage::LibraryStorage};
use tauri::Manager;

#[tauri::command]
pub fn pending_library_files(state: tauri::State<'_, OpenedLibraryFiles>) -> Vec<String> {
    state.drain()
}

#[tauri::command]
pub async fn pick_library_files(
    app: tauri::AppHandle,
    kind: String,
) -> Result<Vec<String>, String> {
    let extension = match kind.as_str() {
        "books" => "epub",
        "comics" => "cbz",
        _ => return Err("Choose Books or Comics before importing.".into()),
    };
    let mut dialog = rfd::AsyncFileDialog::new()
        .set_title("Import into Papyrbound")
        .add_filter(
            if kind == "books" {
                "EPUB books"
            } else {
                "CBZ comics"
            },
            &[extension],
        );
    if let Some(window) = app.get_webview_window("main") {
        dialog = dialog.set_parent(&window);
    }
    let Some(files) = dialog.pick_files().await else {
        return Ok(Vec::new());
    };
    Ok(app
        .state::<OpenedLibraryFiles>()
        .authorize(files.into_iter().map(|file| file.path().to_path_buf())))
}

#[tauri::command]
pub async fn read_library_file(
    app: tauri::AppHandle,
    path: String,
) -> Result<tauri::ipc::Response, String> {
    tauri::async_runtime::spawn_blocking(move || {
        app.state::<OpenedLibraryFiles>()
            .read(std::path::Path::new(&path))
    })
    .await
    .map_err(|_| "File reading was interrupted.".to_string())?
    .map(tauri::ipc::Response::new)
}

async fn blocking<T: Send + 'static>(
    run: impl FnOnce() -> Result<T, String> + Send + 'static,
) -> Result<T, String> {
    tauri::async_runtime::spawn_blocking(run)
        .await
        .map_err(|_| "File access was interrupted.".to_string())?
}

/// Copies a file the user chose into the library folder.
#[tauri::command]
pub async fn store_library_file(
    app: tauri::AppHandle,
    id: String,
    path: String,
) -> Result<u64, String> {
    blocking(move || {
        let source = app
            .state::<OpenedLibraryFiles>()
            .allowed(std::path::Path::new(&path))?;
        app.state::<LibraryStorage>().copy_from(&id, &source)
    })
    .await
}

/// Saves bytes the app already holds, such as an undo or a restored backup.
#[tauri::command]
pub async fn write_library_file(
    app: tauri::AppHandle,
    request: tauri::ipc::Request<'_>,
) -> Result<u64, String> {
    let id = request
        .headers()
        .get("library-id")
        .and_then(|value| value.to_str().ok())
        .ok_or("This library item has an invalid ID.")?
        .to_string();
    let tauri::ipc::InvokeBody::Raw(bytes) = request.body() else {
        return Err("Send the file as raw bytes.".into());
    };
    let bytes = bytes.clone();
    blocking(move || {
        app.state::<LibraryStorage>()
            .write_from(&id, &mut bytes.as_slice())
    })
    .await
}

#[tauri::command]
pub async fn read_stored_file(
    app: tauri::AppHandle,
    id: String,
) -> Result<tauri::ipc::Response, String> {
    blocking(move || app.state::<LibraryStorage>().read(&id))
        .await
        .map(tauri::ipc::Response::new)
}

#[tauri::command]
pub async fn delete_stored_file(app: tauri::AppHandle, id: String) -> Result<(), String> {
    blocking(move || app.state::<LibraryStorage>().delete(&id)).await
}

#[tauri::command]
pub async fn stored_file_ids(app: tauri::AppHandle) -> Result<Vec<String>, String> {
    blocking(move || Ok(app.state::<LibraryStorage>().ids())).await
}
