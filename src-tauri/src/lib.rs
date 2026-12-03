mod commands;
mod services;
mod types;
use services::{cbz::OpenComic, library_files::OpenedLibraryFiles, storage::LibraryStorage};
use tauri::{Emitter, Manager};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(OpenedLibraryFiles::default())
        .manage(OpenComic::default())
        .register_asynchronous_uri_scheme_protocol(
            commands::reader::PAGE_PROTOCOL,
            commands::reader::page_protocol,
        )
        .plugin(tauri_plugin_single_instance::init(|app, args, cwd| {
            app.state::<OpenedLibraryFiles>().enqueue(
                args.into_iter()
                    .skip(1)
                    .map(|path| std::path::Path::new(&cwd).join(path)),
            );
            let _ = app.emit("library-files-available", ());
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.unminimize();
                let _ = window.set_focus();
            }
        }))
        .invoke_handler(tauri::generate_handler![
            commands::library::pending_library_files,
            commands::library::read_library_file,
            commands::library::pick_library_files,
            commands::library::store_library_file,
            commands::library::write_library_file,
            commands::library::read_stored_file,
            commands::library::delete_stored_file,
            commands::library::stored_file_ids,
            commands::reader::comic_pages,
            commands::dictionary::lookup_dictionary
        ])
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::DragDrop(tauri::DragDropEvent::Drop { paths, .. }) = event {
                window.state::<OpenedLibraryFiles>().enqueue(paths.clone());
                let _ = window.emit("library-files-available", ());
            }
        })
        .setup(|app| {
            app.manage(LibraryStorage::new(
                app.path().app_data_dir()?.join("library"),
            ));
            let config = app.config().app.windows[0].clone();
            let builder = tauri::WebviewWindowBuilder::from_config(app, &config)?;
            // Retain the legacy WebView profile so existing local libraries survive branding changes.
            #[cfg(windows)]
            let builder = {
                let legacy = app
                    .path()
                    .app_local_data_dir()?
                    .parent()
                    .unwrap()
                    .join("com.tauri.dev");
                if legacy.is_dir() {
                    builder.data_directory(legacy)
                } else {
                    builder
                }
            };
            builder.build()?;
            app.state::<OpenedLibraryFiles>()
                .enqueue(std::env::args_os().skip(1).map(std::path::PathBuf::from));
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while building tauri application");
}
