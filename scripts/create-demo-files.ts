// Builds the demo library's reading files into public/demo: short original
// EPUBs for a few demo books and an original CBZ comic, so the demo titles
// open in the reader. Run with `npx tsx scripts/create-demo-files.ts`.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { strToU8, zipSync, type Zippable } from "fflate";
import sharp from "sharp";

type Chapter = { title: string; paragraphs: string[] };
type DemoBook = { file: string; id: string; title: string; author: string; cover?: string; chapters: Chapter[] };

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const books: DemoBook[] = [
  {
    file: "light-door.epub",
    id: "papyrbound-demo-light-door",
    title: "Light Door",
    author: "Clara Hart",
    cover: "public/covers/light-door.png",
    chapters: [
      {
        title: "The Door in the Hedge",
        paragraphs: [
          "Nobody in Wren Lane remembered planting the hedge, and nobody remembered the door. It stood at the end of the garden where the lavender gave way to bramble, a narrow thing of grey oak with a brass handle worn pale by hands that had never been seen.",
          "Ada found it on the first warm evening of April, while she was looking for the cat. The cat was sitting in front of the door as if waiting for it to open, tail curled around its paws, eyes half closed against the low sun.",
          "Light came from underneath. Not the orange light of the evening, which lay over everything else in the garden, but a clear white light, like the first hour of a winter morning. It spilled across the grass in a thin bright line and made the dew shine.",
          "She knelt beside the cat and put her palm flat against the wood. It was warm. Somewhere on the other side, very faintly, someone was humming a tune she almost knew.",
        ],
      },
      {
        title: "Keys and Questions",
        paragraphs: [
          "Her grandmother kept keys in a biscuit tin on the top shelf of the pantry: keys to houses long sold, to bicycles long rusted, to suitcases that had travelled further than anyone in the family. Ada took the tin down while the kettle boiled and spread the keys across the kitchen table.",
          "“Looking for something?” her grandmother asked from the doorway, a library book held to her chest.",
          "“A door,” Ada said. “At the end of the garden.”",
          "Her grandmother did not laugh, which Ada had expected, or frown, which she had feared. She set her book down, sat across the table, and picked out a small key with a ribbon of faded blue threaded through its bow. “Then you will want this one,” she said. “Though I should warn you: it does not open the door. It only reminds the door who you are.”",
        ],
      },
      {
        title: "The Other Morning",
        paragraphs: [
          "The handle turned without the key. Ada held it anyway, the ribbon wound twice around her fingers, as she stepped through into a morning that was not her own.",
          "Frost lay on a long field. A river moved slowly beneath a skin of mist, and on the far bank stood a house exactly like her grandmother’s, except that every window was open and every curtain was moving, though there was no wind.",
          "The humming was louder here. It came from the house, from the kitchen, and when Ada reached the gate she could smell toast and smoke and something sweet, like apples left too long in the sun.",
          "She did not knock. She had the feeling, as she sometimes did in dreams, that she was expected, and that knocking would only be a way of pretending she was not.",
        ],
      },
    ],
  },
  {
    file: "crimson-vow.epub",
    id: "papyrbound-demo-crimson-vow",
    title: "Crimson Vow",
    author: "Elena Vale",
    cover: "public/covers/crimson-vow.png",
    chapters: [
      {
        title: "Letters in a Borrowed Book",
        paragraphs: [
          "The book came from the seaside library on Harbour Street, a slim volume of tide tables that nobody had borrowed in eleven years. Nell took it out because the cover was the colour of a ripe cherry and because the afternoon was empty.",
          "Inside, pressed between the June and July tables, were three letters on onion-skin paper. Each was folded into thirds and sealed with a smear of crimson wax that had cracked but never quite broken.",
          "She read the first one standing at the counter, then sat down on the floor between the shelves to read it again. It began without a greeting: If you are reading this, you have the kind of patience I have always loved in people.",
          "The librarian, a tall man with ink on his cuffs, looked over the desk at her and said nothing at all, which Nell decided was a kindness.",
        ],
      },
      {
        title: "The Tide Clock",
        paragraphs: [
          "The second letter asked her to visit the clock at the end of the pier at a quarter past four, when the tide turned. Nell told herself she would not go. At ten past four she was walking along the boards with her hands in her pockets and the wind in her hair.",
          "The clock was older than the pier, its face green with salt, its hands moving in small reluctant steps. Beneath it someone had screwed a brass plate engraved with a single line: Notice what returns.",
          "She watched the water for a long time. Boats came back to their moorings. Gulls came back to the rail. A woman she had seen every morning for years came back along the beach with her dog, and for the first time Nell lifted a hand to wave, and the woman waved back.",
        ],
      },
      {
        title: "A Promise Kept",
        paragraphs: [
          "The third letter was the shortest. It said only: The vow is simple. Look up from your own feet once a day, and write down what you see.",
          "So Nell bought a notebook with a red cover and began. The baker’s first loaf of the morning. A child teaching her grandfather to skip stones. The particular blue of the harbour after rain, which was not like any other blue she knew.",
          "By the end of summer the notebook was full, and she found she had stopped wondering who had written the letters. It seemed more important that she return the book on time, with a fourth letter folded between August and September, for whoever was patient enough to find it.",
        ],
      },
    ],
  },
  {
    file: "field-notes-on-rain.epub",
    id: "papyrbound-demo-field-notes-on-rain",
    title: "Field Notes on Rain",
    author: "Ines Paredes",
    chapters: [
      {
        title: "Before",
        paragraphs: [
          "The hour before rain has its own weather. The swifts fly lower. The leaves of the poplars turn their pale undersides to the sky. The air grows heavy enough that sound carries further, so a dog barking two farms away seems to be standing at the gate.",
          "I have kept notes on rain for nine years now, in a series of cheap notebooks that swell and wrinkle because I insist on writing in them outside. This essay is a small field guide drawn from those pages.",
        ],
      },
      {
        title: "During",
        paragraphs: [
          "There are at least four kinds of rain worth naming in our valley. There is mist that never quite falls, which beads on wool and spider silk. There is the steady grey rain of autumn, patient as a clock. There is summer rain, warm and sudden, that smells of hot stone. And there is the rare rain that falls while the sun is shining, which my grandmother called a fox’s wedding.",
          "Each has its own sound on the roof of the shed. Mist makes none. Autumn rain makes a hush, like a held breath. Summer rain drums. The fox’s wedding sounds, to me, like a crowd of people laughing quietly in another room.",
        ],
      },
      {
        title: "After",
        paragraphs: [
          "After rain the garden is louder. Blackbirds go hunting across the soft lawn. Water gathers in the cups of the lady’s mantle and holds there, perfectly round, like small dropped moons.",
          "I go out with the notebook and write down the time, the colour of the sky, the depth of the puddle by the gate. None of it is useful. All of it is a way of paying attention, which is, I have come to think, a kind of thanks.",
        ],
      },
    ],
  },
];

function chapterXhtml(chapter: Chapter) {
  return `<?xml version="1.0" encoding="utf-8"?>
<html xmlns="http://www.w3.org/1999/xhtml" xml:lang="en" lang="en"><head><title>${escape(chapter.title)}</title></head><body><h1>${escape(chapter.title)}</h1>${chapter.paragraphs.map((text) => `<p>${escape(text)}</p>`).join("")}</body></html>`;
}

async function epub(book: DemoBook) {
  const files: Zippable = {
    // The mimetype entry is stored first and uncompressed, as EPUB requires.
    mimetype: [strToU8("application/epub+zip"), { level: 0 }],
    "META-INF/container.xml": strToU8('<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OPS/book.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'),
  };
  const items: string[] = [];
  const spine: string[] = [];
  const links: string[] = [];
  book.chapters.forEach((chapter, index) => {
    const name = `chapter-${index + 1}.xhtml`;
    files[`OPS/${name}`] = strToU8(chapterXhtml(chapter));
    items.push(`<item id="c${index + 1}" href="${name}" media-type="application/xhtml+xml"/>`);
    spine.push(`<itemref idref="c${index + 1}"/>`);
    links.push(`<li><a href="${name}">${escape(chapter.title)}</a></li>`);
  });
  if (book.cover) {
    files["OPS/images/cover.png"] = new Uint8Array(await readFile(book.cover));
    items.push('<item id="cover" href="images/cover.png" media-type="image/png" properties="cover-image"/>');
  }
  files["OPS/nav.xhtml"] = strToU8(`<?xml version="1.0" encoding="utf-8"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>Contents</title></head><body><nav epub:type="toc"><h1>Contents</h1><ol>${links.join("")}</ol></nav></body></html>`);
  files["OPS/book.opf"] = strToU8(`<?xml version="1.0" encoding="utf-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">${book.id}</dc:identifier><dc:title>${escape(book.title)}</dc:title><dc:creator>${escape(book.author)}</dc:creator><dc:language>en</dc:language><meta property="dcterms:modified">2026-12-05T00:00:00Z</meta>${book.cover ? '<meta name="cover" content="cover"/>' : ""}</metadata><manifest><item id="nav" href="nav.xhtml" properties="nav" media-type="application/xhtml+xml"/>${items.join("")}</manifest><spine>${spine.join("")}</spine></package>`);
  return zipSync(files);
}

// Paper Kites: six original pages drawn as SVG and rendered to PNG.
const kitePages: { sky: string; caption: string; scene: string }[] = [
  { sky: "#f6e7c1", caption: "Every spring, Lola built a kite from the week’s newspapers.", scene: "<rect x='120' y='820' width='560' height='260' fill='#c99a5b'/><polygon points='400,260 520,420 400,620 280,420' fill='#fffaf0' stroke='#7a4b12' stroke-width='8'/><line x1='400' y1='620' x2='400' y2='820' stroke='#7a4b12' stroke-width='4'/>" },
  { sky: "#cfe6f0", caption: "Her brother said paper could never fly.", scene: "<circle cx='640' cy='200' r='70' fill='#f7d27a'/><rect x='0' y='900' width='800' height='300' fill='#8fb36b'/><rect x='250' y='640' width='60' height='260' rx='24' fill='#7a4b12'/><rect x='480' y='680' width='56' height='220' rx='24' fill='#3d5a80'/>" },
  { sky: "#b7d8ea", caption: "The wind disagreed.", scene: "<rect x='0' y='940' width='800' height='260' fill='#8fb36b'/><polygon points='520,180 620,300 520,450 420,300' fill='#fffaf0' stroke='#7a4b12' stroke-width='8'/><path d='M520 450 C 460 620, 360 700, 300 900' stroke='#7a4b12' stroke-width='4' fill='none'/><path d='M80 300 C 200 260, 300 340, 420 300' stroke='#ffffff' stroke-width='10' fill='none' opacity='0.7'/>" },
  { sky: "#a6cbe0", caption: "Soon the whole street was building kites.", scene: "<rect x='0' y='960' width='800' height='240' fill='#8fb36b'/>" + [[160, 260, "#f2b38a"], [380, 180, "#fffaf0"], [600, 300, "#d9cae9"], [270, 460, "#5ee0d0"], [520, 520, "#ff9a8a"]].map(([x, y, c]) => `<polygon points='${x},${y} ${Number(x) + 60},${Number(y) + 80} ${x},${Number(y) + 170} ${Number(x) - 60},${Number(y) + 80}' fill='${c}' stroke='#5a3b22' stroke-width='6'/>`).join("") },
  { sky: "#f3c79b", caption: "They flew until the sky turned the colour of peaches.", scene: "<circle cx='400' cy='760' r='170' fill='#f6a55c'/><rect x='0' y='860' width='800' height='340' fill='#5a6b3c'/><polygon points='300,280 380,380 300,500 220,380' fill='#fffaf0' stroke='#5a3b22' stroke-width='6'/><polygon points='520,220 600,320 520,440 440,320' fill='#fffaf0' stroke='#5a3b22' stroke-width='6'/>" },
  { sky: "#2d2440", caption: "That night, the newspapers dreamed of flying.", scene: "<circle cx='600' cy='220' r='60' fill='#f2e6c9'/>" + Array.from({ length: 24 }, (_, i) => `<circle cx='${(i * 97) % 760 + 20}' cy='${(i * 53) % 520 + 40}' r='3' fill='#f2e6c9'/>`).join("") + "<rect x='160' y='720' width='480' height='360' fill='#3a2f52'/><rect x='300' y='860' width='80' height='100' fill='#f7d27a'/><rect x='440' y='860' width='80' height='100' fill='#f7d27a'/>" },
];

async function comic() {
  const entries: Zippable = {};
  for (const [index, page] of kitePages.entries()) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1200" viewBox="0 0 800 1200"><rect width="800" height="1200" fill="${page.sky}"/>${page.scene}<rect x="40" y="40" width="720" height="120" rx="16" fill="#fffaf0" stroke="#7a4b12" stroke-width="4"/><text x="400" y="108" font-family="Georgia, serif" font-size="24" fill="#3a2a12" text-anchor="middle">${escape(page.caption)}</text><rect x="12" y="12" width="776" height="1176" fill="none" stroke="#1d140a" stroke-width="12"/></svg>`;
    entries[`pages/${String(index + 1).padStart(2, "0")}.png`] = new Uint8Array(await sharp(Buffer.from(svg)).png().toBuffer());
  }
  entries["ComicInfo.xml"] = strToU8("<ComicInfo><Title>Paper Kites</Title><Writer>Tomás Reyes</Writer><Summary>An original Papyrbound demo comic.</Summary></ComicInfo>");
  return zipSync(entries);
}

async function main() {
  const output = "public/demo";
  await mkdir(output, { recursive: true });
  for (const book of books) await writeFile(`${output}/${book.file}`, await epub(book));
  await writeFile(`${output}/paper-kites.cbz`, await comic());
  console.log(`Created ${books.length} demo EPUBs and 1 demo CBZ in ${output}.`);
}

void main().catch((error) => { console.error(error); process.exitCode = 1; });
