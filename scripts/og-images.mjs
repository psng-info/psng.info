import fs from "fs";
import path from "path";
import sharp from "sharp";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import YAML from "yaml";

/*
 * Erzeugt für jedes Event das Vorschaubild für geteilte Links (1200 × 630):
 * src/content/events/<slug>/social-generated.jpg
 *
 * Inhalt: Sprecherfoto (falls vorhanden), Titel, Datum, PSNG-Logo. Aufruf:
 *   npm run og            alle Events, die es brauchen
 *   npm run og -- <slug>  nur dieses Event, auch wenn es schon ein Bild hat
 *
 * Übersprungen wird ein Event, wenn es ein von Hand gestaltetes `socialImage`
 * in event.yaml hat. Bei Events ohne Sprecherfoto, aber mit Cover, Fotos oder
 * Video-Standbild bleibt deren Bild der Fallback (siehe socialImageOf).
 *
 * Liegt `og-photo.webp` (z. B. ein Gruppenfoto) im Event-Ordner, kommt es
 * unten rechts ins Bild, das Logo wandert groß nach oben rechts.
 */

const root = path.resolve("src/content/events");
const fontDir = path.resolve("scripts/og-fonts");
const only = process.argv[2];

const INK = "#2a1f24"; // tiefe-tinte
const MUTED = "#6d5f65"; // gedaempfte-tinte
const BERRY = "#c72a65"; // himbeer-pink
const CORAL = "#ef6f61"; // koralle
const MIST = "#faf5f7"; // rose-nebel

const font = (file) => fs.readFileSync(path.join(fontDir, file));
const fonts = [
  { name: "Schibsted Grotesk", data: font("SchibstedGrotesk-Bold-latin.ttf"), weight: 700, style: "normal" },
  { name: "Schibsted Grotesk", data: font("SchibstedGrotesk-Bold-latin-ext.ttf"), weight: 700, style: "normal" },
  { name: "DM Sans", data: font("DMSans-Regular-latin.ttf"), weight: 400, style: "normal" },
  { name: "DM Sans", data: font("DMSans-Regular-latin-ext.ttf"), weight: 400, style: "normal" },
  { name: "DM Sans", data: font("DMSans-Medium-latin.ttf"), weight: 500, style: "normal" },
];

const de = (v) => (typeof v === "string" ? v : v?.de ?? "");
const h = (type, style, children) => ({ type, props: { style: { display: "flex", ...style }, children } });

function dateLabel(e) {
  const d = new Date(`${e.date}T12:00:00Z`);
  const day = new Intl.DateTimeFormat("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(d);
  return e.startTime ? `${day}, ${e.startTime} Uhr` : day;
}

/** Den Titel kurz halten: Sprecher-Lectures heißen "Lecture mit X", das steht ohnehin im Kopf. */
function headline(e) {
  const sub = de(e.subtitle);
  if (e.speaker && sub) return sub;
  return de(e.title);
}

function kicker(e) {
  const kinds = { lecture: "PSNG × BPSA Lecture", gathering: "Community", workshop: "Workshop", conference: "Konferenz", kickoff: "Kickoff" };
  const base = kinds[e.category] ?? "Event";
  return e.category === "lecture" && e.role === "own" ? "PSNG Lecture" : base;
}

async function photoDataUri(file) {
  const buf = await sharp(file).resize(420, 420, { fit: "cover", position: "attention" }).png().toBuffer();
  return `data:image/png;base64,${buf.toString("base64")}`;
}

/** Gruppenfoto mit weich auslaufendem linken und oberen Rand. */
async function groupDataUri(file, w, hgt) {
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${hgt}">
    <defs>
      <linearGradient id="x" x1="0" x2="1"><stop offset="0" stop-color="#000"/><stop offset="0.3" stop-color="#fff"/></linearGradient>
      <linearGradient id="y" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="0.32" stop-color="#fff"/></linearGradient>
      <mask id="m"><rect width="100%" height="100%" fill="url(#y)"/></mask>
    </defs>
    <rect width="100%" height="100%" fill="url(#x)" mask="url(#m)"/>
  </svg>`);
  const alpha = await sharp(mask).resize(w, hgt).extractChannel(0).toBuffer();
  const rgb = await sharp(file).resize(w, hgt, { fit: "cover" }).removeAlpha().toBuffer();
  const buf = await sharp(rgb).joinChannel(alpha).png().toBuffer();
  return `data:image/png;base64,${buf.toString("base64")}`;
}

async function renderWithGroup(e, dir, groupFile) {
  const logo = fs.readFileSync(path.resolve("public/psng-logo.png"));
  const logoUri = `data:image/png;base64,${logo.toString("base64")}`;
  const title = headline(e);
  const gw = 660, gh = Math.round((660 * 418) / 718);
  const city = de(e.location).split(/[ ,(]/)[0];
  const place = e.attendance === "hybrid" && city ? `${city} & online` : e.attendance === "online" ? "Online" : city;
  const tree = h("div", { width: 1200, height: 630, boxSizing: "border-box", background: MIST, borderTop: `14px solid ${BERRY}`, position: "relative" }, [
    { type: "img", props: { src: await groupDataUri(groupFile, gw, gh), width: gw, height: gh, style: { position: "absolute", right: 0, bottom: 0, width: gw, height: gh } } },
    { type: "img", props: { src: logoUri, width: 132, height: 132, style: { position: "absolute", right: 64, top: 42, width: 132, height: 132 } } },
    h("div", { position: "absolute", left: 72, top: 56, width: 500, flexDirection: "column" }, [
      h("div", { color: BERRY, fontFamily: "DM Sans", fontWeight: 500, fontSize: 28, marginBottom: 22 }, kicker(e)),
      h("div", { color: INK, fontFamily: "Schibsted Grotesk", fontWeight: 700, fontSize: 76, lineHeight: 1.05 }, title),
    ]),
    h("div", { position: "absolute", left: 72, bottom: 60, flexDirection: "column" }, [
      h("div", { color: INK, fontFamily: "DM Sans", fontWeight: 500, fontSize: 28 }, dateLabel(e)),
      place ? h("div", { color: MUTED, fontFamily: "DM Sans", fontSize: 26, marginTop: 8 }, place) : h("div", {}, ""),
    ]),
  ]);
  return tree;
}

async function render(slug, e, dir) {
  const groupFile = path.join(dir, "og-photo.webp");
  if (fs.existsSync(groupFile)) return write(await renderWithGroup(e, dir, groupFile), dir);
  const photoFile = typeof e.speakerPhoto === "string" ? path.join(dir, e.speakerPhoto) : null;
  const hasPhoto = photoFile && fs.existsSync(photoFile);
  const logo = fs.readFileSync(path.resolve("public/psng-logo.png"));
  const logoUri = `data:image/png;base64,${logo.toString("base64")}`;
  const title = headline(e);
  const size = title.length > 90 ? 44 : title.length > 55 ? 52 : 60;

  const left = h("div", { flexDirection: "column", justifyContent: "space-between", flex: 1, height: "100%", boxSizing: "border-box" }, [
    h("div", { flexDirection: "column" }, [
      h("div", { color: BERRY, fontFamily: "DM Sans", fontWeight: 500, fontSize: 28, marginBottom: 22 }, kicker(e)),
      h("div", { color: INK, fontFamily: "Schibsted Grotesk", fontWeight: 700, fontSize: size, lineHeight: 1.12 }, title),
      e.speaker
        ? h("div", { color: MUTED, fontFamily: "DM Sans", fontSize: 32, marginTop: 26 }, e.speaker)
        : h("div", {}, ""),
    ]),
    h("div", { alignItems: "center", justifyContent: "space-between" }, [
      h("div", { color: INK, fontFamily: "DM Sans", fontWeight: 500, fontSize: 28 }, dateLabel(e)),
      { type: "img", props: { src: logoUri, width: 64, height: 64, style: { width: 64, height: 64 } } },
    ]),
  ]);

  const children = [left];
  if (hasPhoto) {
    children.push(
      h("div", { marginLeft: 48, alignItems: "center" }, [
        { type: "img", props: { src: await photoDataUri(photoFile), width: 360, height: 360, style: { width: 360, height: 360, borderRadius: 180, border: `8px solid ${CORAL}` } } },
      ]),
    );
  }

  const tree = h("div", { width: 1200, height: 630, boxSizing: "border-box", background: MIST, padding: "56px 72px 60px", borderTop: `14px solid ${BERRY}` }, children);
  return write(tree, dir);
}

async function write(tree, dir) {
  const svg = await satori(tree, { width: 1200, height: 630, fonts });
  const png = new Resvg(svg).render().asPng();
  const out = path.join(dir, "social-generated.jpg");
  await sharp(png).jpeg({ quality: 88, mozjpeg: true }).toFile(out);
  return out;
}

let made = 0;
for (const slug of fs.readdirSync(root)) {
  const dir = path.join(root, slug);
  const yamlFile = path.join(dir, "event.yaml");
  if (!fs.existsSync(yamlFile) || (only && only !== slug)) continue;
  const e = YAML.parse(fs.readFileSync(yamlFile, "utf8"));
  if (e.socialImage) continue;
  const hasOther = e.cover || e.photos?.length || e.recording?.thumbnail;
  if (!e.speakerPhoto && hasOther && only !== slug) continue;
  console.log("→", await render(slug, e, dir));
  made++;
}
console.log(`${made} Bild(er) erzeugt.`);
