//! CBZ page access straight from stored files, one page at a time.
use std::{fs::File, io::Read, path::Path, sync::Mutex};
use zip::ZipArchive;

const PAGE_LIMIT: u64 = 64 * 1024 * 1024;
const MAX_PAGES: usize = 20_000;

pub fn page_mime(name: &str) -> Option<&'static str> {
    let ext = name.rsplit_once('.')?.1.to_ascii_lowercase();
    Some(match ext.as_str() {
        "jpg" | "jpeg" => "image/jpeg",
        "png" => "image/png",
        "gif" => "image/gif",
        "webp" => "image/webp",
        _ => return None,
    })
}

fn readable(name: &str) -> bool {
    !name.ends_with('/')
        && !name.starts_with("__MACOSX/")
        && !name.split('/').any(|part| part.starts_with('.'))
        && page_mime(name).is_some()
}

/// Keeps the most recently opened comic's index so page turns skip re-reading it.
#[derive(Default)]
pub struct OpenComic(Mutex<Option<(String, ZipArchive<File>)>>);

fn damaged() -> String {
    "This comic could not be opened. It may be damaged or encrypted.".into()
}

impl OpenComic {
    fn with<T>(
        &self,
        id: &str,
        path: &Path,
        run: impl FnOnce(&mut ZipArchive<File>) -> Result<T, String>,
    ) -> Result<T, String> {
        let mut open = self.0.lock().unwrap();
        if open.as_ref().is_none_or(|(current, _)| current != id) {
            let file = File::open(path).map_err(|_| {
                "The original file is unavailable on this device. Restore a backup containing this title to read it again.".to_string()
            })?;
            *open = Some((
                id.to_string(),
                ZipArchive::new(file).map_err(|_| damaged())?,
            ));
        }
        run(&mut open.as_mut().unwrap().1)
    }

    /// Page image names in archive order. The reader sorts them naturally.
    pub fn pages(&self, id: &str, path: &Path) -> Result<Vec<String>, String> {
        self.with(id, path, |archive| {
            let pages: Vec<String> = archive
                .file_names()
                .filter(|name| readable(name))
                .map(str::to_string)
                .collect();
            if pages.len() > MAX_PAGES {
                return Err("This archive contains too many resources.".into());
            }
            Ok(pages)
        })
    }

    pub fn page(&self, id: &str, path: &Path, name: &str) -> Result<Vec<u8>, String> {
        if !readable(name) {
            return Err("This page is not a supported image.".into());
        }
        self.with(id, path, |archive| {
            let mut entry = archive
                .by_name(name)
                .map_err(|_| "This page is missing from the comic.".to_string())?;
            if entry.size() > PAGE_LIMIT {
                return Err("An image in this archive is too large to display.".into());
            }
            let mut bytes = Vec::with_capacity(entry.size() as usize);
            entry
                .by_ref()
                .take(PAGE_LIMIT + 1)
                .read_to_end(&mut bytes)
                .map_err(|_| damaged())?;
            if bytes.len() as u64 > PAGE_LIMIT {
                return Err("An image in this archive is too large to display.".into());
            }
            Ok(bytes)
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;

    #[test]
    fn lists_and_reads_single_pages() {
        let path = std::env::temp_dir().join(format!("papyrbound-cbz-{}.cbz", std::process::id()));
        {
            let mut zip = zip::ZipWriter::new(File::create(&path).unwrap());
            let options = zip::write::SimpleFileOptions::default();
            for (name, bytes) in [
                ("page10.jpg", &b"ten"[..]),
                ("page2.PNG", b"two"),
                ("notes.txt", b"skip"),
                ("__MACOSX/page1.jpg", b"skip"),
                (".hidden/page.jpg", b"skip"),
            ] {
                zip.start_file(name, options).unwrap();
                zip.write_all(bytes).unwrap();
            }
            zip.finish().unwrap();
        }
        let comic = OpenComic::default();
        let mut pages = comic.pages("a", &path).unwrap();
        pages.sort();
        assert_eq!(pages, ["page10.jpg", "page2.PNG"]);
        assert_eq!(comic.page("a", &path, "page2.PNG").unwrap(), b"two");
        assert!(comic.page("a", &path, "notes.txt").is_err());
        assert!(comic.page("a", &path, "missing.jpg").is_err());
        std::fs::remove_file(path).unwrap();
    }
}
