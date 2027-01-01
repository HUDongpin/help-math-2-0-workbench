// Option A with the helper hand's white dots removed or moved. Reads help-math-logo-a.svg; changes nothing else.
import fs from "node:fs"; import sharp from "sharp";
const src = fs.readFileSync("help-math-logo-a.svg", "utf8");
const re = /<g fill="#fff">(<circle[^>]*>)+<\/g>/;
if (!re.test(src) || !src.includes('stroke-width="7"')) throw new Error("Option A markup changed");
const g = (pts, r) => `<g fill="#fff">${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("")}</g>`;
const V = {
  1: ["", 10],                                                                              // removed, stronger line
  2: [g([[41.2,28.3],[97.2,5],[152.1,21.8],[197.1,67.1],[-9.9,119.1]], 10), 7],             // on the line, at the tips
  3: [g([[70,110],[101,98],[132,109],[158,132],[54,151]], 7.5), 7],                         // at the base of each finger
};
await Promise.all(Object.entries(V).map(async ([k, [dots, w]]) => {
  const out = src.replace(re, dots).replace('stroke-width="7"', `stroke-width="${w}"`)
    .replace("translate(151 260) rotate(10) scale(.66)", k === "1" ? "translate(148 262) rotate(8) scale(.65)" : "$&"); // keep clear of the plus
  fs.writeFileSync(`help-math-logo-a${k}.svg`, out);
  await sharp(Buffer.from(out), { density: 144 }).resize(1024).png().toFile(`help-math-logo-a${k}.png`);
}));
