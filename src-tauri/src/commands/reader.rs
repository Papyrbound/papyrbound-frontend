//! Reader IPC commands and the comic page protocol.
use crate::services::{cbz::OpenComic, storage::LibraryStorage};
use tauri::{
    Manager, Runtime, UriSchemeContext, UriSchemeResponder,
    http::{Request, Response, StatusCode},
};

pub const PAGE_PROTOCOL: &str = "papyrbound-page";

#[tauri::command]
pub async fn comic_pages(app: tauri::AppHandle, id: String) -> Result<Vec<String>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let path = app.state::<LibraryStorage>().path(&id)?;
        app.state::<OpenComic>().pages(&id, &path)
    })
    .await
    .map_err(|_| "File access was interrupted.".to_string())?
}

fn decode(value: &str) -> Option<String> {
    let bytes = value.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'%' {
            let hex = std::str::from_utf8(bytes.get(i + 1..i + 3)?).ok()?;
            out.push(u8::from_str_radix(hex, 16).ok()?);
            i += 3;
        } else {
            out.push(bytes[i]);
            i += 1;
        }
    }
    String::from_utf8(out).ok()
}

/// `<id>/<page name>`, percent-encoded as one path segment.
fn page_request(path: &str) -> Option<(String, String)> {
    let decoded = decode(path.trim_start_matches('/'))?;
    let (id, name) = decoded.split_once('/')?;
    Some((id.to_string(), name.to_string()))
}

fn respond(status: StatusCode, mime: &str, body: Vec<u8>) -> Response<Vec<u8>> {
    Response::builder()
        .status(status)
        .header("Content-Type", mime)
        .header("Cache-Control", "private, max-age=31536000, immutable")
        .body(body)
        .unwrap()
}

pub fn page_protocol<R: Runtime>(
    ctx: UriSchemeContext<'_, R>,
    request: Request<Vec<u8>>,
    responder: UriSchemeResponder,
) {
    let app = ctx.app_handle().clone();
    let path = request.uri().path().to_string();
    tauri::async_runtime::spawn_blocking(move || {
        let response = page_request(&path)
            .ok_or_else(|| "Invalid page request.".to_string())
            .and_then(|(id, name)| {
                let file = app.state::<LibraryStorage>().path(&id)?;
                let mime =
                    crate::services::cbz::page_mime(&name).unwrap_or("application/octet-stream");
                Ok((mime, app.state::<OpenComic>().page(&id, &file, &name)?))
            });
        responder.respond(match response {
            Ok((mime, bytes)) => respond(StatusCode::OK, mime, bytes),
            Err(message) => respond(StatusCode::NOT_FOUND, "text/plain", message.into_bytes()),
        });
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn page_requests_decode_one_segment() {
        assert_eq!(
            page_request("/import-ab%2Fchapter%201%2Fp%C3%A9ge.jpg"),
            Some(("import-ab".into(), "chapter 1/pége.jpg".into()))
        );
        assert_eq!(page_request("/no-page"), None);
        assert_eq!(page_request("/bad%zz"), None);
    }
}
