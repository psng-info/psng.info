# Regeln für KI-Assistenten in diesem Repo

## Vorschaubild (OG-Bild) für jedes Event: IMMER selbst erzeugen und mitpushen

Jedes Event braucht ein Vorschaubild für geteilte Links (WhatsApp, LinkedIn). Das Marketing-Team macht das nicht. Es ist deine Aufgabe, jedes Mal, ohne dass jemand daran erinnert.

Wann: Immer wenn du ein Event anlegst oder änderst (`src/content/events/<slug>/event.yaml`), also auch bei neuem Titel, Untertitel, Datum, Uhrzeit oder Sprecherfoto.

Ablauf:

1. Lege bei Sprecher-Events das Foto als `speaker.webp` neben `event.yaml` und setze `speakerPhoto: ./speaker.webp`.
2. Führe `npm run og` aus (nur ein Event: `npm run og -- <slug>`). Das erzeugt `src/content/events/<slug>/social-generated.jpg` aus Sprecherfoto, Titel, Datum und Logo.
3. Sieh dir das Bild an. Prüfe, dass Titel nicht abgeschnitten ist, Umlaute stimmen und das Foto gut zugeschnitten ist.
4. Committe `social-generated.jpg` zusammen mit der `event.yaml` im selben Commit und pushe. Ein Event ohne aktuelles Bild gilt als unfertig.

Details:

- Die Seite nimmt das erzeugte Bild automatisch (`socialImageOf` in `src/lib/events/view.ts`). Du musst in `event.yaml` nichts eintragen.
- Reihenfolge: von Hand gestaltetes `socialImage` > erzeugtes Bild > `cover` > Fotos > Video-Standbild > allgemeines `/og-image.jpg`.
- Hat ein Event ein `socialImage`, wird es nicht überschrieben.
- Events ohne Sprecherfoto, aber mit Cover, Fotos oder Video-Standbild behalten dieses Bild. Ohne all das entsteht ein reines Titelbild (Titel, Datum, Logo).
- Kein Sprecherfoto vorhanden: nicht raten und kein Foto aus dem Web nehmen. Titelbild erzeugen und in der Antwort kurz erwähnen, dass das Foto fehlt.
- Ändert sich Titel oder Datum später, wird das Bild neu erzeugt (`npm run og -- <slug>`), sonst steht Veraltetes im Link.
- Schriften liegen als TTF in `scripts/og-fonts/`, das Layout in `scripts/og-images.mjs`. Design (Farben, Schriften) folgt `DESIGN.md`.

## Allgemeines Vorschaubild der Seite

`public/og-image.jpg` (Fallback für alle Seiten ohne eigenes Bild) wird mit `npm run og:site` aus `scripts/og-site.mjs` erzeugt. Ändert sich die Hero-Überschrift der Startseite (`hero` in `src/i18n/copy.ts`) oder das Logo, passe das Skript an und erzeuge das Bild neu. Im selben Commit mitpushen.
