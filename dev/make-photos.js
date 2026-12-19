// Prepares tribute photos for the web: node make-photos.js <folder of originals> <name-prefix>
// Each photo is turned upright, resized to at most 1400px on its long side, saved as JPEG,
// and stripped of all metadata (camera details, GPS location). Output: src/public/photos/<prefix>-NN.jpg
// Originals are never copied into the repo.
const fs = require("fs");
const path = require("path");
let sharp;
try { sharp = require("sharp"); } catch { sharp = require("/opt/npm-tools/node_modules/sharp"); }
const [src, prefix = "photo"] = process.argv.slice(2);
if (!src) { console.error("usage: node make-photos.js <folder> <prefix>"); process.exit(1); }
const out = path.join(__dirname, "src", "public", "photos");
fs.mkdirSync(out, { recursive: true });
const files = fs.readdirSync(src).filter((f) => /\.(jpe?g|png|heic|heif|webp)$/i.test(f)).sort();
(async () => {
  let n = 0;
  for (const f of files) {
    n++;
    const name = `${prefix}-${String(n).padStart(2, "0")}.jpg`;
    const info = await sharp(path.join(src, f)).rotate().resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(out, name));
    console.log(`${f} -> photos/${name} (${info.width}x${info.height}, ${Math.round(info.size / 1024)} KB)`);
  }
})();
