//! Imported file storage in the app data folder.
//!
//! Each imported EPUB or CBZ lives at `<app data>/library/<id>`. Imports use
//! content-based IDs (`import-<sha256>`), so every write is checked against
//! its ID before it replaces anything, and a failed write leaves no file.
use sha2::{Digest, Sha256};
use std::{
    fs,
    io::{Read, Write},
    path::{Path, PathBuf},
};

pub struct LibraryStorage {
    root: PathBuf,
}

/// IDs become file names, so only allow the characters imports use.
fn valid_id(id: &str) -> bool {
    !id.is_empty()
        && id.len() <= 128
        && id
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_')
}

/// Content-based import IDs carry the expected SHA-256 of the file.
fn expected_digest(id: &str) -> Option<&str> {
    id.strip_prefix("import-")
        .filter(|hex| hex.len() == 64 && hex.bytes().all(|b| b.is_ascii_hexdigit()))
}

fn hex(bytes: &[u8]) -> String {
    bytes.iter().map(|b| format!("{b:02x}")).collect()
}

impl LibraryStorage {
    pub fn new(root: PathBuf) -> Self {
        Self { root }
    }

    pub fn path(&self, id: &str) -> Result<PathBuf, String> {
        if !valid_id(id) {
            return Err("This library item has an invalid ID.".into());
        }
        Ok(self.root.join(id))
    }

    /// Streams `source` into storage, then verifies and moves it into place.
    pub fn write_from(&self, id: &str, source: &mut impl Read) -> Result<u64, String> {
        let target = self.path(id)?;
        fs::create_dir_all(&self.root).map_err(|_| "Could not create the library folder.")?;
        let partial = self.root.join(format!("{id}.partial"));
        let result = (|| {
            let mut file = fs::File::create(&partial).map_err(|_| "Could not save this file.")?;
            let mut hasher = Sha256::new();
            let mut buffer = vec![0; 1024 * 1024];
            let mut size = 0u64;
            loop {
                let read = source
                    .read(&mut buffer)
                    .map_err(|_| "Could not read this file.")?;
                if read == 0 {
                    break;
                }
                hasher.update(&buffer[..read]);
                file.write_all(&buffer[..read])
                    .map_err(|_| "Could not save this file. Check available disk space.")?;
                size += read as u64;
            }
            file.sync_all()
                .map_err(|_| "Could not save this file. Check available disk space.")?;
            if size == 0 {
                return Err("This file is empty.".to_string());
            }
            if let Some(expected) = expected_digest(id)
                && !hex(&hasher.finalize()).eq_ignore_ascii_case(expected)
            {
                return Err(
                    "The saved file did not match the original. Nothing was changed.".into(),
                );
            }
            Ok(size)
        })();
        match result {
            Ok(size) => {
                fs::rename(&partial, &target).map_err(|_| "Could not save this file.")?;
                Ok(size)
            }
            Err(error) => {
                let _ = fs::remove_file(&partial);
                Err(error)
            }
        }
    }

    pub fn copy_from(&self, id: &str, source: &Path) -> Result<u64, String> {
        let mut file = fs::File::open(source).map_err(|_| "This file is no longer available.")?;
        self.write_from(id, &mut file)
    }

    pub fn read(&self, id: &str) -> Result<Vec<u8>, String> {
        fs::read(self.path(id)?).map_err(|_| {
            "The original file is unavailable on this device. Restore a backup containing this title to read it again.".into()
        })
    }

    pub fn delete(&self, id: &str) -> Result<(), String> {
        match fs::remove_file(self.path(id)?) {
            Err(error) if error.kind() != std::io::ErrorKind::NotFound => {
                Err("Could not remove this file from the library folder.".into())
            }
            _ => Ok(()),
        }
    }

    pub fn ids(&self) -> Vec<String> {
        let Ok(entries) = fs::read_dir(&self.root) else {
            return Vec::new();
        };
        entries
            .filter_map(|entry| entry.ok()?.file_name().into_string().ok())
            .filter(|name| valid_id(name))
            .collect()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn storage(name: &str) -> (LibraryStorage, PathBuf) {
        let root =
            std::env::temp_dir().join(format!("papyrbound-storage-{name}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&root);
        (LibraryStorage::new(root.clone()), root)
    }

    fn content_id(bytes: &[u8]) -> String {
        format!("import-{}", hex(&Sha256::digest(bytes)))
    }

    #[test]
    fn writes_verify_content_ids_and_leave_nothing_on_failure() {
        let (store, root) = storage("verify");
        let id = content_id(b"comic bytes");
        assert_eq!(store.write_from(&id, &mut &b"comic bytes"[..]).unwrap(), 11);
        assert_eq!(store.read(&id).unwrap(), b"comic bytes");
        assert_eq!(store.ids(), vec![id.clone()]);

        let other = content_id(b"other");
        assert!(store.write_from(&other, &mut &b"tampered"[..]).is_err());
        assert!(!store.path(&other).unwrap().exists());
        assert_eq!(store.ids(), vec![id.clone()]);

        store.delete(&id).unwrap();
        store.delete(&id).unwrap();
        assert!(store.read(&id).is_err());
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn ids_cannot_escape_the_library_folder() {
        let (store, _) = storage("escape");
        for id in ["../secret", "a/b", "a\\b", "", "C:"] {
            assert!(store.path(id).is_err(), "{id}");
        }
        assert!(store.path("restored-title_1").is_ok());
    }
}
