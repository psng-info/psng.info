import fs from "fs";
import path from "path";
import sharp from "sharp";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";

/*
 * Das allgemeine Vorschaubild der Seite: public/og-image.jpg (1200 × 630).
 * Gleiche Gestaltung wie die Event-Bilder (scripts/og-images.mjs), Überschrift
 * wie im Hero der Startseite. Aufruf: npm run og:site
 */

const fontDir = path.resolve("scripts/og-fonts");
const font = (f) => fs.readFileSync(path.join(fontDir, f));
const fonts = [
  { name: "Schibsted Grotesk", data: font("SchibstedGrotesk-Bold-latin.ttf"), weight: 700, style: "normal" },
  { name: "Schibsted Grotesk", data: font("SchibstedGrotesk-Bold-latin-ext.ttf"), weight: 700, style: "normal" },
  { name: "DM Sans", data: font("DMSans-Medium-latin.ttf"), weight: 500, style: "normal" },
];
const h = (type, style, children) => ({ type, props: { style: { display: "flex", ...style }, children } });

const logo = await sharp("src/assets/PSNG-Logo-centered-transparent.webp").resize(430, 430, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
const logoUri = `data:image/png;base64,${logo.toString("base64")}`;

const tree = h("div", { width: 1200, height: 630, boxSizing: "border-box", background: "#faf5f7", padding: "0 72px", borderTop: "14px solid #c72a65", alignItems: "center" }, [
  h("div", { flexDirection: "column", flex: 1 }, [
    h("div", { color: "#c72a65", fontFamily: "DM Sans", fontWeight: 500, fontSize: 28, marginBottom: 26 }, "Psychedelic Student Network Germany"),
    h("div", { flexWrap: "wrap", color: "#2a1f24", fontFamily: "Schibsted Grotesk", fontWeight: 700, fontSize: 60, lineHeight: 1.1 }, [
      { type: "span", props: { children: "Deutschlands studentisches Netzwerk für " } },
      { type: "span", props: { style: { color: "#c72a65" }, children: "psychedelische Wissenschaft" } },
    ]),
  ]),
  h("div", { marginLeft: 20 }, [{ type: "img", props: { src: logoUri, width: 430, height: 430, style: { width: 430, height: 430 } } }]),
]);

const svg = await satori(tree, { width: 1200, height: 630, fonts });
await sharp(new Resvg(svg).render().asPng()).jpeg({ quality: 90, mozjpeg: true }).toFile("public/og-image.jpg");
console.log("public/og-image.jpg erzeugt.");
