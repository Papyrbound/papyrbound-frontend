# Papyrbound — Project Reference

Stable reference. Current branch state and next steps are in [status.md](status.md).

## 1. Product overview

Papyrbound is a local-first desktop reader for EPUB books and CBZ comics. The goal is a refined, distraction-free reading application that feels like a native desktop product rather than a traditional website packaged inside a desktop shell.

The application currently supports library management, native file importing, EPUB and comic readers, collections, default reading shelves, annotations for books, bookmarks, reading activity, profiles, reader customization, backup and restore, and an offline dictionary.

There is currently no account server, cloud sync, remote database, or authentication system. User data stays on the device.

- Repository: <https://github.com/Papyrbound/papyrbound-frontend>
- Local workspace: `C:/Users/joshd/codebases/papyrbound-frontend`

## 2. Technology stack

### Desktop

- Tauri 2.12
- Rust 1.90 / edition 2024
- Native file dialogs through `rfd`
- Native EPUB and CBZ file associations
- Single-instance handling
- Native drag-and-drop and operating-system file opening

### Frontend

- Next.js 16.3.8
- React 19.2
- TypeScript 5
- Tailwind CSS 4
- Zustand 5
- Motion 14
- shadcn/ui with Base UI primitives
- Base Maia shadcn style
- Lucide and some Tabler icons
- Recharts
- Sonner notifications
- DOMPurify
- `fflate` for ZIP, EPUB, and CBZ handling

The frontend uses a Next.js static export for Tauri:

```ts
output: "export"
```

Next images are unoptimized so they work in the exported desktop build.

Important configuration files:

- `package.json`
- `next.config.ts`
- `components.json`
- `src-tauri/tauri.conf.json`
- `src-tauri/Cargo.toml`

## 3. Architecture

The project follows a feature-oriented structure:

```text
src/app          Routes and layouts
src/app-shell    Persistent sidebar, header, navigation, and workspace state
src/features     Domain logic, stores, models, and feature UI
src/shared       Shared utilities and shadcn components
src-tauri        Rust commands, services, types, and native configuration
```

The intended dependency direction is:

```text
app → app-shell/features → shared
```

`shared` should not import feature-specific logic.

### Frontend feature areas

```text
src/features/
├── annotations
├── collections
├── home
├── library
├── profile
├── reader
└── reading-lists
```

### Rust structure

```text
src-tauri/src/
├── commands
│   ├── dictionary.rs   lookup_dictionary
│   ├── library.rs      import picking, imported file storage
│   └── reader.rs       comic_pages and the papyrbound-page protocol
└── services
    ├── cbz.rs          reads one comic page at a time from a stored CBZ
    ├── dictionary.rs
    ├── library_files.rs  files the user chose, dropped or opened
    └── storage.rs      imported files in <app data>/library
```

Registered IPC commands:

- `pending_library_files`, `pick_library_files`, `read_library_file`: files the user chose
- `store_library_file`, `write_library_file`, `read_stored_file`, `delete_stored_file`, `stored_file_ids`: imported file storage
- `comic_pages`: a stored comic's page list
- `lookup_dictionary`

Comic pages load through the `papyrbound-page` protocol, one page per request.

Native file reading is delegated to a blocking Rust worker so large file reads do not freeze the UI.

## 4. Application shell

The root layout mounts the persistent application services:

- Appearance provider
- Reading-motion provider
- Reading-list and library provider
- Collections provider
- Annotations provider
- Tooltip provider
- Sidebar
- Sticky application header
- Toast notifications
- Global reader host
- Global file-import host
- Native context-menu guard

The primary routes are:

- `/` — Reading Now
- `/library`
- `/annotations`
- `/collections`
- `/reading-lists`
- `/profile`
- `/reading-activity`
- `/reading-titles`
- `/settings`

The app remembers:

- Active Books or Comics library
- Grid/list library view
- Details-panel visibility
- Reader preferences
- Account creation date
- Profile
- Theme
- Collections
- Shelves
- Reading positions and sessions

## 5. Books and comics separation

Books and comics share the same core library model but are filtered through the active library context.

The active library determines:

- Terminology: book/books versus comic/comics
- Accepted import format
- Navigation options
- Reader controls
- Shelves and collection membership
- Reading activity context
- Whether annotation functionality is available

### Intentional differences

Books support:

- Highlights
- Notes
- Text selection
- Dictionary lookup
- Passage search
- EPUB table of contents
- Reading typography and page themes

Comics support:

- Page bookmarks
- Page-preview drawer
- Single and double-page display
- Manga direction
- Zoom and fit controls
- Comic-specific shortcuts

Comics intentionally do not expose annotations or text highlighting. The sidebar also hides the Annotations destination when the active library is Comics.

## 6. Import system

The import button opens a native file explorer in Tauri.

Accepted formats:

- Books: `.epub`
- Comics: `.cbz`

The interface and copy adapt to the active Books/Comics switcher.

### Import limits

- EPUB: 250 MiB
- CBZ: 1 GiB

### Import behavior

The importer:

- Validates extension and active library
- Rejects empty or malformed archives
- Extracts metadata
- Finds EPUB covers
- Reads EPUB spine and table-of-contents information
- Reads CBZ `ComicInfo.xml`
- Counts comic pages using natural ordering
- Generates a stable content-based ID
- Prevents duplicate imports
- Persists original file bytes
- Stores the native source path
- Displays the actual path in book details
- Supports Tauri file opening, drag-and-drop, and native file associations

Imported binaries and metadata are persisted separately. Library state contains metadata and order, while imported file storage retains the original file bytes.

## 7. Library experience

The library supports:

- Books and Comics switching
- Grid and list views
- Filters: All, In progress, Not started, and Finished
- Sorting: Recently added, Title A–Z, and Title Z–A
- Details panel
- Full native file location
- Search
- Selection mode
- Bulk actions
- Add to collection
- Favourites
- Want to Read
- Finished state
- Edit title and author
- Delete confirmation
- Recoverable undo actions

Book-cover rounding is intentionally smaller than general card rounding.

The user-facing library is local and content-first. Imported books are kept distinct from optional fictional demo data.

## 8. Reading Now / home screen

The Reading Now screen includes:

- Recent reads
- Next Up
- Recently added
- Finished
- Empty state when the library has no reading data
- Progress indicators
- Direct navigation into titles and shelves

Progress bars were intentionally reduced to a thin four-pixel presentation.

Demo books can be shown through settings but are hidden by default so sample content is not mistaken for the user's real library.

## 9. Default shelves and collections

### Default shelves

The permanent shelves are:

- Favourites
- Want to Read
- Finished

These are state-aware:

- Finishing a book adds it to Finished
- Returning it to unread removes it from Finished
- Starting a book removes it from Want to Read
- Favourites are independently toggled

### Custom reading lists

Custom reading-list creation was intentionally removed from the user interface because it overlapped with Collections.

The current product distinction is:

- Shelves represent fixed reading states
- Collections represent user-created thematic organization

The reading-list model still loads custom lists created before this change, and the sidebar still lets people rename, pin and delete them. Collections own custom grouping going forward.

### Collections

Collections support:

- Books and comics independently
- Cover stacks
- Grid/list display
- Pinning
- Sorting by name, creation date, or last title added
- Opening the collection as a filtered library
- Marking all contents as finished
- Editing and deleting
- Adding and removing titles

The collection editor replaced the earlier small checkbox list with a large searchable cover gallery.

## 10. EPUB reader

The EPUB reader supports:

- Windowed opening by default
- Optional full-view mode
- Full-view restore shortcut
- Persistent footer information in both modes
- Table of contents
- Chapter navigation
- Text search across chapters
- Bookmarks
- Highlights
- Notes
- Offline dictionary
- Custom selection context menu
- Reading-position auto-save
- Page and chapter progress
- Keyboard shortcuts
- Arrow-key pagination
- Sanitized EPUB rendering
- Local resource resolution
- Protection against active scripts and remote content

### Page layouts

- Scrolling
- Single-page
- Two-page spread

### Reader appearance

Themes:

- White
- Silver
- Sepia/Paper
- Night
- Solarized
- Custom background and foreground

Typography:

- Georgia
- Sans serif
- Legacy Literata preferences migrate to Georgia

User controls include:

- Font size
- Reading width
- Margins
- Line spacing
- Page layout
- Footer layout
- Custom page colors

### Footer layouts

Available combinations include:

- Chapter pages · Chapter · Progress
- Chapter pages · Chapter · Book pages
- Book pages · Chapter · Progress
- Chapter · Book pages
- No footer

The footer currently uses simplified labels:

- Left: current page/total
- Center: `Chapter N`
- Right: reading percentage

## 11. Comic reader

The comic reader supports:

- Single-page view
- Double-page spread
- Manga right-to-left direction
- Fit width
- Fit page
- Original size
- Zoom
- Animated page-preview drawer
- Page-number jumping
- Bookmarks
- Previous/next navigation
- Arrow-key navigation
- Full-view mode
- Keyboard-shortcut help
- Auto-saved position and progress
- Efficient bounded decoded-page cache

The spread logic preserves a single cover and handles odd endings. Pages are joined at the center without the earlier excessive gap.

The comic reader does not expose:

- Highlights
- Notes
- Annotation drawer
- Annotation shortcuts
- Text dictionary selection

## 12. Reader keyboard behavior

Reader keyboard handling is designed to work even when the Close button initially holds focus.

Supported categories include:

- Previous/next
- Page up/down
- Fine scrolling
- Start/end
- First/last page
- Search
- Contents
- Bookmarks
- Annotations for EPUB
- Comic previews
- Zoom or font-size changes
- Reset
- Fit modes
- Spread mode
- Manga direction
- Enter or exit distraction-free view
- Finish book
- Escape

Shortcuts avoid intercepting:

- Text inputs
- Active menus
- Listboxes
- Popovers
- Text composition
- Normal button activation
- Active text selections

## 13. Annotation system

Annotations are EPUB-only.

Supported records:

- Highlight
- Highlight with note
- Standalone note
- Bookmark

Annotation information includes:

- Exact book ID
- Chapter
- Text range
- Quote
- Location
- Highlight color
- Starred state
- Created date

The system avoids merging separate occurrences of the same word or quote incorrectly.

The annotations page supports:

- Search
- Sorting
- Filtering
- Grouping
- Book context
- Markdown export
- Editing
- Navigation back to the exact reader location

The shared trace component is located at `src/shared/ui/trace.tsx`.

## 14. Offline dictionary

Papyrbound contains a built-in dictionary flow for EPUB text.

The selection context menu can expose:

- Copy
- Highlight
- Add note
- Look up
- Other reader-specific actions

Dictionary behavior:

- Accepts a single selected word
- Rejects passages and unsafe input
- Supports irregular word forms
- Returns definitions
- Can include pronunciation and examples
- Has a Rust dictionary service available through Tauri

The feature is intended to remain usable without an internet connection.

## 15. Reading progress and activity

Papyrbound tracks:

- Current reader entry or chapter
- Offset inside the entry
- Overall percentage
- Last-read timestamp
- Reading sessions
- Time spent reading
- Pages viewed
- Daily activity

Reading sessions:

- Stop counting when hidden or idle
- Split correctly across local midnight
- Avoid crediting activity to the wrong day
- Exclude fictional demo books
- Cap delayed heartbeat intervals
- Retain up to 10,000 session records

The Reading Activity screen supports books and comics and uses the local account creation date as the earliest possible calendar boundary.

The week and date picker:

- Uses shadcn calendar components
- Prevents navigation before account creation
- Prevents future invalid ranges
- Supports year selection without the earlier native-select overflow

## 16. Profile system

The public profile and edit-profile experience are intentionally separate.

Profile supports:

- Display name
- Reading title
- Bio
- Avatar
- Uploaded profile photo
- Banner image
- Reading statistics
- Reading activity
- Currently reading section
- Finished titles
- Reading-title achievements

Edit Profile supports:

- Navii avatar selection
- Uploaded photo
- Banner add, change, and remove
- Display name
- Bio
- Reading title

Profile data is local to the device.

The account creation timestamp is preserved across reloads and migrations and is used by activity and calendar calculations.

## 17. Settings

Settings are grouped into clearer areas rather than a single flat form.

### Appearance

- Light
- Dark
- System
- Interface size
- Reduced motion
- Decorative activity dots

### Reading

- Resume reading
- Page theme
- Font
- Spacing
- Reader-specific preferences
- Reading goal

### Library

- Demo-content visibility
- Backup
- Restore
- Storage and error feedback

### Keyboard

- Shortcut-reference dialog

Preferences persist locally.

## 18. Backup and restore

Backup archives can include:

- Library metadata
- Imported file bytes
- Book and comic ordering
- Shelves
- Collections
- Annotations
- Reading positions
- Reading sessions
- Reader preferences
- Workspace preferences
- Profile
- Uploaded profile photos
- Banner images
- Account creation date

Restore behavior validates:

- Archive version
- Metadata
- Required imported files
- Stored file integrity
- File-size constraints

Restore operations attempt rollback when storage fails so the user is not left with partially replaced state.

## 19. Persistence model

Important device-storage keys:

```text
papyrbound-account-v1
papyrbound-library-v1
papyrbound-collections-v1
papyrbound-annotations-v1
papyrbound-reading-settings-v1
papyrbound-workspace-v1
```

Broad responsibilities:

- `account`: profile, account date, theme, and preferences
- `library`: metadata, shelves, activity, reading data, and title order
- `collections`: collection records and membership
- `annotations`: highlights, notes, and bookmarks
- `reading-settings`: reader and interface preferences
- `workspace`: active library, grid/list view, and panel state

Imported file bytes live in the app data folder (`<app data>/library/<id>`), managed by Rust. Each write is verified against the file's content-based ID (`import-<sha256>`). IndexedDB (`papyrbound-imports`) keeps import metadata only; its `files` store holds bytes saved by older versions until they migrate on launch. Originals are deleted only after their copy is verified, and failures retry on the next launch. In a plain browser, without Tauri, IndexedDB still keeps file bytes.

## 20. Design system

The canonical design document is `docs/design-system.md`.

### Design influences

- HeroUI: visual refinement
- Uber Base: semantic hierarchy and consistency
- Apple Human Interface Guidelines: native desktop interaction patterns
- shadcn/ui: implementation foundation

HeroUI and BoardUI were tested on separate branches, but the chosen direction is to retain shadcn/ui.

### Active shadcn direction

- Preset: `bbVJxYW`
- Style: Base Maia
- Font: Inter
- Icon system: primarily Lucide
- Menu accent: subtle
- Existing Papyrbound colors remain authoritative

### Product personality

Papyrbound should feel:

- Calm
- Minimal
- Sophisticated
- Premium
- Content-focused
- Desktop-native
- Predictable
- Accessible

Avoid:

- Generic dashboard layouts
- Excessive cards
- Oversized headings
- Heavy shadows
- Decorative gradients
- Excessive pill rounding
- Animations that delay actions

### Radius system

- Dialogs: 24px
- Groups and menus: 16px
- Controls: 12px
- Selection and menu interiors: 8–12px
- Book covers: 4–6px
- Avatars, switches, and progress tracks retain functional shapes

### Surface hierarchy

Semantic surface roles:

- `shell`
- `surface`
- `tray`
- `raised`
- `control`
- `field`
- `selected`
- `popover`

### Dark palette

```text
Shell             #131211
Surface           #1A1918
Tray              #141312
Raised            #1F1E1C
Control           #252422
Field             #232220
Selected          #262523
Strong selection  #2A2927
Primary text      #F2F1EE
Secondary text    #B5B4AF
Tertiary text     #9C9B96
Disabled          #6E6D69
Link              #7FB2F5
```

Light mode uses a warm paper and ink companion palette.

## 21. Accessibility and interaction standards

The project aims to provide:

- Keyboard-operable controls
- Visible focus rings
- Accessible names for icon-only buttons
- Semantic selected and pressed states
- Sufficient contrast
- Screen-reader labels
- Reduced-motion support
- Click-away dismissal for menus and popovers
- Delayed tooltips rather than immediate tooltips
- Selection indicators beyond color alone
- Responsive behavior for compact desktop windows

Global native context menus are suppressed where Papyrbound provides an application-specific equivalent.

## 22. Automated testing

`npm test` runs the frontend suite; `cargo test` in `src-tauri` runs the Rust tests. Test counts and the latest results are tracked in [status.md](status.md).

Covered areas include:

- Import validation
- EPUB metadata and cover resolution
- CBZ natural ordering and metadata
- Size limits
- Duplicate imports
- Storage migrations, including moving file bytes to the data folder
- Library persistence
- Bulk actions and undo
- Collection membership
- Annotation filtering and merging
- Reading progress
- Reading activity
- Calendar bounds and daylight-saving changes
- Backup and restore
- EPUB sanitization
- Local resource resolution
- Comic caching
- Reader preferences
- Page layouts
- Keyboard shortcuts
- Dictionary lookup
- Book search
- Highlight-location integrity
- Rust: content-verified file storage, path safety, single-page CBZ reads, page protocol decoding

The production app runs under a strict Content Security Policy (`src-tauri/tauri.conf.json`): no remote or inline scripts, and images and fonts only from the app, blobs, data URLs and the page protocol. EPUB chapters also get a sandboxed iframe with their own stricter policy.
