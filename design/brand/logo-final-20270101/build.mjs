/* HELP Math 2.0 final logo set (Option A1, chosen by Peter on 2027-01-01).
   Every file is drawn from hand-path.txt and the letters below:  node build.mjs */
import fs from "node:fs"; import { dirname, join } from "node:path"; import { fileURLToPath } from "node:url"; import sharp from "sharp";
const DIR = dirname(fileURLToPath(import.meta.url)), at = (f) => join(DIR, f);
const HAND = fs.readFileSync(at("hand-path.txt"), "utf8").trim();
const INK = "#14213d", PAPER = "#fffdf7", NAVY = "#12386b", ORANGE = "#f7941e";
const GLYPH = {
  H: [86, "M0 0h26v37h34V0h26v100H60V63H26v37H0Z"], E: [74, "M0 0h74v24H26v14h38v24H26v14h48v24H0Z"],
  L: [66, "M0 0h26v76h40v24H0Z"], P: [78, "M0 0h46a32 32 0 0 1 0 64H26v36H0Z M26 22h20a10 10 0 0 1 0 20H26Z"],
  M: [98, "M0 0h28l21 44 21-44h28v100H76V52L54 100H44L22 52v48H0Z"],
  A: [84, "M29 0h26l29 100H58l-6-22H32l-6 22H0Z M42 26l8 34H34Z"], T: [80, "M0 0h80v24H53v76H27V24H0Z"],
};
const width = (s, t) => [...s].reduce((w, c) => w + GLYPH[c][0], 0) + t * (s.length - 1);
const word = (s, t, x, y, k) => { let o = 0; return `<g transform="translate(${+x.toFixed(1)} ${y}) scale(${k})">` + [...s].map((c) => { const p = `<path transform="translate(${o} 0)" d="${GLYPH[c][1]}"/>`; o += GLYPH[c][0] + t; return p; }).join("") + "</g>"; };
const letters = (fill, inner) => `<g fill="${fill}" fill-rule="evenodd">${inner}</g>`;
const defs = (id) => `<defs>
  <linearGradient id="${id}-field" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1768d4"/><stop offset="1" stop-color="${NAVY}"/></linearGradient>
  <radialGradient id="${id}-glow" cx=".28" cy=".2" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <linearGradient id="${id}-gold" gradientUnits="userSpaceOnUse" x1="60" y1="20" x2="140" y2="215"><stop offset="0" stop-color="#ffdb7a"/><stop offset="1" stop-color="#f8bd42"/></linearGradient>
  <linearGradient id="${id}-mint" gradientUnits="userSpaceOnUse" x1="40" y1="215" x2="150" y2="20"><stop offset="0" stop-color="#7fe3c8"/><stop offset="1" stop-color="#d9fbf1"/></linearGradient>
</defs>`;
const field = (id) => ["field", "glow"].map((g) => `<rect width="512" height="512" rx="96" fill="url(#${id}-${g})"/>`).join("");
const pos = (x, y, r, s) => `translate(${x} ${y}) rotate(${r}) scale(${s}) translate(-100 -118)`;
const outline = (t, paint, w) => `<path transform="${t}" fill="none" stroke="${paint}" stroke-width="${w}" stroke-linejoin="round" d="${HAND}"/>`;
const solid = (t, paint) => `<path transform="${t}" fill="${paint}" d="${HAND}"/>`;
const plus = (x, y, a, w, c = "#fff") => `<path d="M${x} ${y - a}V${y + a}M${x - a} ${y}H${x + a}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const doc = (id, w, h, title, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="${id}-t">\n<title id="${id}-t">${title}</title>\n${body}\n</svg>\n`;
// The two hands and the plus, cropped in for icons. `w` is the outline weight.
const hands = (w, mint, gold, p) => outline(pos(144, 284, 8, .86), mint, w) + solid(pos(368, 268, -4, 1.02), gold) + plus(240, 158, 30, 19, p);
const mark = (id, w) => field(id) + hands(w, `url(#${id}-mint)`, `url(#${id}-gold)`);
const LT = 12, LS = .54, LX = 150, W2 = LX + width("HELP", LT) * LS + 30, LW = Math.round(W2 + width("MATH", LT) * LS);
const lockup = (id, ink) => doc(id, LW, 116, "HELP Math", defs(id) + `<g transform="scale(${116 / 512})">${mark(id, 12)}</g>` + letters(ink, word("HELP", LT, LX, 31, LS) + word("MATH", LT, W2, 31, LS)));
const S = {
  "logo-primary": doc("p", 512, 512, "HELP Math 2.0", defs("p") + field("p") + outline(pos(148, 262, 8, .65), "url(#p-mint)", 10) + solid(pos(357, 256, -4, .76), "url(#p-gold)") + plus(251, 216, 23, 14)
    + letters(ORANGE, word("HELP", 24, (512 - width("HELP", 24) * .92) / 2, 52, .92) + word("MATH", 10, (512 - width("MATH", 10) * .92) / 2, 366, .92))),
  "mark": doc("m", 512, 512, "HELP Math", defs("m") + mark("m", 11)),
  "mark-small": doc("s", 512, 512, "HELP Math", defs("s") + mark("s", 16)),
  "favicon": doc("f", 512, 512, "HELP Math", defs("f") + field("f") + solid(pos(300, 274, -4, 1.5), "url(#f-gold)") + plus(104, 126, 46, 34)),
  "lockup-horizontal": lockup("h", NAVY),
  "lockup-horizontal-dark": lockup("d", ORANGE),
  "mark-one-color-ink": doc("i", 512, 512, "HELP Math", hands(12, INK, INK, INK)),
  "mark-one-color-reversed": doc("r", 512, 512, "HELP Math", `<rect width="512" height="512" rx="96" fill="${INK}"/>` + hands(12, PAPER, PAPER, PAPER)),
};
const PNG = { "logo-primary": [1024, 512, 128], mark: [1024, 512, 192, 180], "mark-small": [512, 64, 48, 32], favicon: [32, 16], "lockup-horizontal": [1600], "lockup-horizontal-dark": [1600], "mark-one-color-ink": [1024], "mark-one-color-reversed": [1024] };
fs.mkdirSync(at("png"), { recursive: true });
await Promise.all(Object.entries(S).flatMap(([k, svg]) => {
  fs.writeFileSync(at(`helpmath-${k}.svg`), svg);
  return PNG[k].map((n) => sharp(Buffer.from(svg), { density: 288 }).resize(n).png().toFile(at(`png/helpmath-${k}-${n}.png`)));
}));
