# Comic import size fix

The native file service, frontend importer, reader and backup validation used
separate 250 MiB per-file caps. The native error combined empty files, folders
and oversized files in one message.

The native service and TypeScript now consume the same checked-in JSON limits:
CBZ comics up to 1 GiB (1,073,741,824 bytes), EPUB books up to 250 MiB
(262,144,000 bytes). Empty files and oversized files have distinct errors, and
oversized errors state the file's size and applicable limit. Archive resource,
page decoding and total backup limits remain in place. Single backups retain
their existing 1 GiB total cap, including manifest and archive overhead.

## Regression coverage

- Size boundaries, format-specific caps, empty files and pre-read rejection.
- Import and reader acceptance above the former 250 MiB cap.
- Backup manifests accept larger comics while still rejecting mismatched bytes
  and sizes beyond the comic limit.
- Native reads continue to require an explicitly authorized supported file.

For integration verification, an original ZIP-stored CBZ of **263,193,008 bytes**
was generated in the ignored `node_modules/.cache/papyrbound-import-check`
directory. It contains two PNG pages and an unused padding entry so it exceeds
the old cap without requiring oversized page images. The actual bytes passed
frontend metadata/cover import and reader opening/lazy page decoding.

The native integration test can be run with a similarly generated fixture:

```powershell
$env:PAPYRBOUND_LARGE_CBZ_FIXTURE = 'C:\path\to\large-comic.cbz'
cargo test --offline --lib services::library_files::tests -- --include-ignored
```

The large-file native test is ignored by default to keep routine tests small.
Run Cargo from `src-tauri`. Because the fix changes native Rust code, an already
running desktop process needs a rebuild/restart to use the new native gate.
