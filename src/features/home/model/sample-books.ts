// Original fixtures for the visual preview, separate from future imported books.
export type SampleBook = {
  kind?: "books" | "comics";
  format?: "EPUB" | "CBZ";
  sourceId?: string;
  sourceName?: string;
  sourcePath?: string;
  synopsis?: string;
  cover?: string;
  addedLabel?: string;
  addedAt?: string;
  lastOpenedLabel?: string;
  completedLabel?: string;
  lastReadAt?: string;
  id: string;
  title: string;
  author: string;
  genre: string;
  progress: number;
  pages: number;
  paper: string;
  ink: string;
  tone: string;
  art: "orbit" | "lines" | "wave";
};

export const sampleBooks: SampleBook[] = [
  {
    id: "quiet",
    lastReadAt: "2026-12-02T20:15:00Z",
    addedAt: "2026-10-28T12:00:00Z",
    addedLabel: "Added 3 days ago",
    cover: "/covers/crimson-vow.png",
    synopsis:
      "In a seaside town where every day seems the same, a young woman discovers a collection of letters tucked inside a borrowed book. Following their trail becomes an invitation to notice the small things she has spent a lifetime overlooking.",
    title: "Crimson Vow",
    author: "Elena Vale",
    genre: "Fiction",
    progress: 45,
    pages: 328,
    paper: "#d9cae9",
    ink: "#494059",
    tone: "var(--content-lilac)",
    art: "orbit",
  },
  {
    id: "wild",
    lastReadAt: "2026-11-29T19:05:00Z",
    addedAt: "2026-10-27T12:00:00Z",
    cover: "/covers/one-night-only.png",
    title: "One Night Only",
    author: "Jenna Jinks",
    genre: "Romance",
    progress: 100,
    completedLabel: "3 days ago",
    pages: 192,
    paper: "#d6dfbd",
    ink: "#3f513c",
    tone: "var(--content-sage)",
    art: "wave",
  },
  {
    id: "sun",
    lastReadAt: "2026-12-01T21:40:00Z",
    addedAt: "2026-10-30T12:00:00Z",
    addedLabel: "Added yesterday",
    cover: "/covers/the-midnight-labyrinth.png",
    synopsis:
      "A mysterious key leads a young archivist into a labyrinth of hidden rooms, where every door reveals a secret someone has tried to forget.",
    title: "The Midnight Labyrinth",
    author: "Taylor Wilson",
    genre: "Fantasy",
    progress: 67,
    pages: 144,
    paper: "#f0c6ac",
    ink: "#6b3d30",
    tone: "var(--content-peach)",
    art: "lines",
  },
  {
    id: "atlas",
    lastReadAt: "2026-11-27T22:30:00Z",
    addedAt: "2026-10-26T12:00:00Z",
    cover: "/covers/where-shadows-bloom.png",
    title: "Where Shadows Bloom",
    completedLabel: "3 days ago",
    author: "Mara Ellis",
    genre: "Fantasy",
    progress: 100,
    pages: 224,
    paper: "#aac7d0",
    ink: "#263f53",
    tone: "var(--content-lilac)",
    art: "lines",
  },
  {
    id: "night",
    addedAt: "2026-10-31T12:00:00Z",
    addedLabel: "Added today",
    cover: "/covers/light-door.png",
    title: "Light Door",
    author: "Clara Hart",
    genre: "Fantasy",
    progress: 0,
    pages: 208,
    paper: "#383d52",
    ink: "#e4d8b4",
    tone: "var(--content-sage)",
    art: "orbit",
  },
  // Generated-cover titles that fill every Reading Now section and give Comics a demo shelf.
  { id: "lanterns", addedAt: "2026-10-20T12:00:00Z", lastReadAt: "2026-11-30T21:10:00Z", title: "Paper Lanterns", author: "Mira Okafor", genre: "Literary", progress: 23, pages: 284, paper: "#f2dacb", ink: "#6b3f2a", tone: "var(--content-peach)", art: "lines" },
  { id: "salt", addedAt: "2026-10-18T12:00:00Z", lastReadAt: "2026-11-24T20:00:00Z", title: "The Salt Archive", author: "Theo Lindqvist", genre: "Mystery", progress: 58, pages: 412, paper: "#cfe0e8", ink: "#23414f", tone: "var(--content-sage)", art: "wave" },
  { id: "hours", addedAt: "2026-10-15T12:00:00Z", lastReadAt: "2026-11-15T22:45:00Z", title: "Small Hours", author: "Ada Moreau", genre: "Essays", progress: 12, pages: 176, paper: "#e8e1c9", ink: "#4a4026", tone: "var(--content-peach)", art: "orbit" },
  { id: "harbour", addedAt: "2026-10-12T12:00:00Z", lastReadAt: "2026-11-08T19:20:00Z", title: "Harbour Lights", author: "Sol Nakamura", genre: "Fiction", progress: 81, pages: 356, paper: "#1f2b3a", ink: "#e9d9a6", tone: "var(--content-sage)", art: "lines" },
  { id: "orbit", addedAt: "2026-10-10T12:00:00Z", lastReadAt: "2026-10-30T18:00:00Z", title: "A Quiet Orbit", author: "June Abara", genre: "Science Fiction", progress: 34, pages: 298, paper: "#2d2440", ink: "#d9cae9", tone: "var(--content-lilac)", art: "orbit" },
  { id: "ember", addedAt: "2026-10-05T12:00:00Z", lastReadAt: "2026-11-02T21:00:00Z", title: "Ember & Ash", author: "R. Castellan", genre: "Fantasy", progress: 100, pages: 384, paper: "#3a1f1c", ink: "#f2b38a", tone: "var(--content-peach)", art: "orbit" },
  { id: "rain", addedAt: "2026-10-24T12:00:00Z", addedLabel: "Added last week", title: "Field Notes on Rain", author: "Ines Paredes", genre: "Nature", progress: 0, pages: 224, paper: "#dbe5cd", ink: "#3f513c", tone: "var(--content-sage)", art: "wave" },
  { id: "cartographer", addedAt: "2026-10-22T12:00:00Z", addedLabel: "Added last week", title: "The Cartographer's Daughter", author: "Elias Brandt", genre: "Historical", progress: 0, pages: 448, paper: "#f0e4d0", ink: "#5a3b22", tone: "var(--content-peach)", art: "lines" },
  { id: "neon-tide", kind: "comics", format: "CBZ", addedAt: "2026-10-14T12:00:00Z", lastReadAt: "2026-11-28T20:30:00Z", title: "Neon Tide #1", author: "Kai Ortega", genre: "Science Fiction", progress: 60, pages: 32, paper: "#142a3a", ink: "#5ee0d0", tone: "var(--content-sage)", art: "wave" },
  { id: "static-saints", kind: "comics", format: "CBZ", addedAt: "2026-10-16T12:00:00Z", lastReadAt: "2026-11-26T21:15:00Z", title: "Static Saints #3", author: "Dara Quinn", genre: "Action", progress: 25, pages: 28, paper: "#3a1420", ink: "#ff9a8a", tone: "var(--content-peach)", art: "wave" },
  { id: "moth-moon", kind: "comics", format: "CBZ", addedAt: "2026-10-09T12:00:00Z", lastReadAt: "2026-11-20T19:40:00Z", title: "Moth & Moon Vol. 1", author: "Hana Ilves", genre: "Fantasy", progress: 100, pages: 148, paper: "#241a33", ink: "#f2c4e0", tone: "var(--content-lilac)", art: "orbit" },
  { id: "paper-kites", kind: "comics", format: "CBZ", addedAt: "2026-10-21T12:00:00Z", addedLabel: "Added last week", title: "Paper Kites", author: "Tomás Reyes", genre: "Slice of Life", progress: 0, pages: 96, paper: "#f6e7c1", ink: "#7a4b12", tone: "var(--content-peach)", art: "lines" },
];
