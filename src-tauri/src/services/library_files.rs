use std::{
    collections::HashSet,
    path::{Path, PathBuf},
    sync::{LazyLock, Mutex},
};

#[derive(serde::Deserialize)]
struct FileSizeLimits {
    books: u64,
    comics: u64,
}

static FILE_SIZE_LIMITS: LazyLock<FileSizeLimits> = LazyLock::new(|| {
    serde_json::from_str(include_str!(concat!(
        env!("CARGO_MANIFEST_DIR"),
        "/../src/features/library/model/file-size-limits.json"
    )))
    .expect("The checked-in library file limits must be valid")
});

fn validate_size(path: &Path, size: u64) -> Result<(), String> {
    if size == 0 {
        return Err("This file is empty.".into());
    }
    let comic = path
        .extension()
        .is_some_and(|ext| ext.eq_ignore_ascii_case("cbz"));
    let (limit, format, label) = if comic {
        (FILE_SIZE_LIMITS.comics, "CBZ comic", "1 GiB")
    } else {
        (FILE_SIZE_LIMITS.books, "EPUB book", "250 MiB")
    };
    if size > limit {
        return Err(format!(
            "This {} is {:.1} MiB. The limit is {}.",
            format,
            size as f64 / (1024.0 * 1024.0),
            label
        ));
    }
    Ok(())
}

#[derive(Default)]
pub struct OpenedLibraryFiles {
    pending: Mutex<Vec<String>>,
    allowed: Mutex<HashSet<PathBuf>>,
}

fn supported(path: &Path) -> bool {
    path.extension()
        .and_then(|ext| ext.to_str())
        .is_some_and(|ext| ext.eq_ignore_ascii_case("epub") || ext.eq_ignore_ascii_case("cbz"))
}

impl OpenedLibraryFiles {
    /// Only OS file selection, launch arguments and drop events authorize reads.
    pub fn authorize(&self, paths: impl IntoIterator<Item = PathBuf>) -> Vec<String> {
        let mut selected = Vec::new();
        for path in paths {
            let Ok(path) = path.canonicalize() else {
                continue;
            };
            if !supported(&path) || !path.is_file() {
                continue;
            }
            self.allowed.lock().unwrap().insert(path.clone());
            let path = path.to_string_lossy().into_owned();
            if !selected.contains(&path) {
                selected.push(path);
            }
        }
        selected
    }
    pub fn enqueue(&self, paths: impl IntoIterator<Item = PathBuf>) {
        let selected = self.authorize(paths);
        let mut pending = self.pending.lock().unwrap();
        for path in selected {
            if !pending.contains(&path) {
                pending.push(path);
            }
        }
    }
    /// Canonical path of a file the user chose, if it is still readable.
    pub fn allowed(&self, path: &Path) -> Result<PathBuf, String> {
        let path = path
            .canonicalize()
            .map_err(|_| "This file is no longer available.")?;
        if !supported(&path) || !self.allowed.lock().unwrap().contains(&path) {
            return Err("Choose or drop this EPUB/CBZ file before opening it.".into());
        }
        let meta = std::fs::metadata(&path).map_err(|_| "Could not read this file.")?;
        if !meta.is_file() {
            return Err("Choose a file, not a folder.".into());
        }
        validate_size(&path, meta.len())?;
        Ok(path)
    }
    pub fn drain(&self) -> Vec<String> {
        std::mem::take(&mut *self.pending.lock().unwrap())
    }
    pub fn read(&self, path: &Path) -> Result<Vec<u8>, String> {
        let path = self.allowed(path)?;
        std::fs::read(path).map_err(|_| "Could not read this file. Check its permissions.".into())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn comics_and_books_use_the_shared_size_limits() {
        let comic = Path::new("large.CBZ");
        let book = Path::new("large.epub");
        assert!(validate_size(comic, 251 * 1024 * 1024).is_ok());
        assert!(validate_size(comic, 1024 * 1024 * 1024).is_ok());
        assert!(
            validate_size(comic, 1024 * 1024 * 1024 + 1)
                .unwrap_err()
                .contains("1 GiB")
        );
        assert!(validate_size(book, 250 * 1024 * 1024).is_ok());
        assert!(
            validate_size(book, 250 * 1024 * 1024 + 1)
                .unwrap_err()
                .contains("250 MiB")
        );
        assert!(validate_size(comic, 0).unwrap_err().contains("empty"));
    }
    #[test]
    #[ignore = "Set PAPYRBOUND_LARGE_CBZ_FIXTURE to a real CBZ larger than 250 MiB"]
    fn large_cbz_native_read() {
        let path = PathBuf::from(std::env::var_os("PAPYRBOUND_LARGE_CBZ_FIXTURE").unwrap());
        let files = OpenedLibraryFiles::default();
        assert_eq!(files.authorize([path.clone()]).len(), 1);
        let bytes = files.read(&path).unwrap();
        assert!(bytes.len() > 250 * 1024 * 1024);
        assert_eq!(bytes.len() as u64, std::fs::metadata(path).unwrap().len());
        assert_eq!(&bytes[..2], b"PK");
    }
    #[test]
    fn native_reads_require_an_explicit_supported_file() {
        let root =
            std::env::temp_dir().join(format!("papyrbound-native-test-{}", std::process::id()));
        std::fs::create_dir_all(&root).unwrap();
        let epub = root.join("original.epub");
        let other = root.join("private.txt");
        std::fs::write(&epub, b"original bytes").unwrap();
        std::fs::write(&other, b"private").unwrap();
        let files = OpenedLibraryFiles::default();
        assert!(files.read(&epub).is_err());
        files.enqueue([epub.clone(), other.clone(), epub.clone()]);
        assert_eq!(files.drain().len(), 1);
        assert!(files.drain().is_empty());
        assert_eq!(files.read(&epub).unwrap(), b"original bytes");
        assert!(files.read(&other).is_err());
        std::fs::remove_file(epub).unwrap();
        std::fs::remove_file(other).unwrap();
        std::fs::remove_dir(root).unwrap();
    }
}
