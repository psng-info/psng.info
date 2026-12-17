import { describe, it, expect } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import axe from "axe-core";
import { copy } from "@/i18n/copy";
import rawDataset from "@/data/researchMap.json";
import rawRicoDataset from "@/data/ricoLabs.json";
import { applyMapFilters, DEFAULT_FILTERS } from "@/lib/map/filters";
import type { ResearchMapDataset, RicoDataset } from "@/lib/map/types";
import { ResearchMapApp } from "./ResearchMapApp";

const dataset = rawDataset as ResearchMapDataset;
const ricoDataset = rawRicoDataset as RicoDataset;

const ALLOWED_GENERIC_EMAILS = new Set([
  "psychedelika-studien@zi-mannheim.de",
  "info@circe-science.com",
  "info@ovid-clinics.com",
  "info@dgpft.de",
  "info@leibniz-hki.de",
  "psychiatrie@med.uni-jena.de",
  "irm.tox@uniklinik-freiburg.de",
  "sekr.pharmatox@medizin.uni-halle.de",
]);

describe("researchMap dataset hygiene", () => {
  it("contains zero personal emails, zero em dashes, and zero CH entries in public online export", () => {
    const serialized = JSON.stringify(dataset);
    expect(serialized).not.toContain("—");
    expect(dataset.labs.filter((l) => l.country === "CH")).toHaveLength(0);

    const foundEmails =
      serialized.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) ?? [];
    for (const email of foundEmails) {
      expect(ALLOWED_GENERIC_EMAILS.has(email.toLowerCase()), email).toBe(true);
    }
  });

  it("includes Prof. Volker Auwärter in default DE labs with verified psychedelic papers", () => {
    const deDefault = applyMapFilters(dataset, DEFAULT_FILTERS);
    expect(deDefault.labs).toHaveLength(61);

    const freiburgAuw = deDefault.labs.find((l) => l.id === "lab-freiburg-forensik");
    expect(freiburgAuw).toBeTruthy();
    expect(freiburgAuw?.pi_names).toContain("Volker Auwärter");
    expect(freiburgAuw?.paper_dois).toContain("10.1002/dta.2821");
    expect(freiburgAuw?.paper_dois).toContain("10.1002/dta.3103");

    const deWithForensic = applyMapFilters(dataset, {
      ...DEFAULT_FILTERS,
      includeForensic: true,
    });
    expect(deWithForensic.labs).toHaveLength(64);
  });

  it("keeps Rico's OG 22 entries (15 DE, 7 CH) verbatim without personal emails or em dashes", () => {
    expect(ricoDataset.entries).toHaveLength(22);
    expect(ricoDataset.entries.filter((e) => e.country === "DE")).toHaveLength(15);
    expect(ricoDataset.entries.filter((e) => e.country === "CH")).toHaveLength(7);

    const serialized = JSON.stringify(ricoDataset);
    expect(serialized).not.toContain("—");
    expect(serialized).not.toMatch(/[A-Za-z0-9._%+-]+\(at\)[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);

    const foundEmails =
      serialized.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) ?? [];
    for (const email of foundEmails) {
      expect(["info@circe-science.com", "info@dgpft.de"]).toContain(email.toLowerCase());
    }
  });

  it("has DE and EN copy labels for all facet keys present in the dataset", () => {
    for (const locale of ["de", "en"] as const) {
      const filtersCopy = copy[locale].map.filters;
      for (const lab of dataset.labs) {
        for (const d of lab.disciplines) {
          expect(
            (filtersCopy.disciplines as Record<string, string>)[d],
            `${locale}.disciplines.${d}`,
          ).toBeTruthy();
        }
        expect(
          (filtersCopy.entityTypes as Record<string, string>)[lab.entity_type],
          `${locale}.entityTypes.${lab.entity_type}`,
        ).toBeTruthy();
        for (const st of lab.student_opportunities.types) {
          if (st === "unknown") continue;
          expect(
            (filtersCopy.studentTypes as Record<string, string>)[st],
            `${locale}.studentTypes.${st}`,
          ).toBeTruthy();
        }
      }
    }
  });
});

describe("ResearchMapApp", () => {
  it("defaults to Rico on the left, switches to Lennert with mirrored summary/header, and supports zoom/filters/a11y", async () => {
    const { container } = render(<ResearchMapApp locale="de" />);

    // Verify toggle order (Rico left, Lennert right) and Rico active by default
    const versionGroup = screen.getByRole("group", { name: /Datensatz/i });
    const toggleButtons = within(versionGroup).getAllByRole("button");
    expect(toggleButtons.map((b) => b.textContent)).toEqual(["Rico", "Lennert"]);
    expect(toggleButtons[0].getAttribute("aria-pressed")).toBe("true");
    expect(toggleButtons[1].getAttribute("aria-pressed")).toBe("false");

    expect(screen.getByText(/Rico \(22 Einträge\)/i)).toBeTruthy();
    expect(screen.getByText(/Einträge \(15 DE, 7 CH\)/i)).toBeTruthy();
    expect(screen.getByText(/Original-Tabelle von Rico/i)).toBeTruthy();
    expect(screen.getByText(/Daniele Zullino/i)).toBeTruthy();

    const ziRicoCard = screen.getByRole("button", {
      name: /Zentralinsitut für Seelische Gesundheit/i,
    });
    fireEvent.click(ziRicoCard);
    expect(
      screen.getByText(/Website nennt offene Masterarbeiten, Stand prüfen/i),
    ).toBeTruthy();
    expect(
      screen.getByText(/Persönliche E-Mail nur im internen Original-Sheet/i),
    ).toBeTruthy();

    const ricoAxe = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(ricoAxe.violations).toEqual([]);

    // Switch to Lennert and verify mirrored summary + panel header
    fireEvent.click(within(versionGroup).getByRole("button", { name: /^Lennert$/i }));
    expect(screen.getByText(/Lennert \(61 Einträge\)/i)).toBeTruthy();
    expect(screen.getByText(/Einträge \(61 DE\)/i)).toBeTruthy();
    expect(screen.getByText(/Abteilung Molekulares Neuroimaging/i)).toBeTruthy();

    // Neighbor country hover reveals localized country names incl. France and Switzerland
    const francePath = container.querySelector('[data-neighbor="FR"]');
    expect(francePath).toBeTruthy();
    fireEvent.mouseEnter(francePath!);
    expect(screen.getByText("Frankreich")).toBeTruthy();
    fireEvent.mouseLeave(francePath!);

    const chPath = container.querySelector('[data-neighbor="CH"]');
    expect(chPath).toBeTruthy();
    fireEvent.mouseEnter(chPath!);
    expect(screen.getByText("Schweiz")).toBeTruthy();
    fireEvent.mouseLeave(chPath!);

    // Clicking Freiburg cluster bubble zooms in smoothly and splits into individual lab pins without connector lines
    const svgMap = screen.getByRole("group", { name: /Interaktive Karte/i });
    const freiburgBubble = within(svgMap).getByRole("button", { name: /Freiburg: 3 Einrichtungen/i });
    fireEvent.click(freiburgBubble);

    const auwPin = await waitFor(
      () =>
        within(svgMap).getByRole("button", {
          name: /AG Prof\. Volker Auwärter.*Freiburg/i,
        }),
      { timeout: 2000 },
    );
    expect(auwPin).toBeTruthy();
    expect(svgMap.querySelectorAll("line")).toHaveLength(0);
    fireEvent.click(auwPin);

    expect(screen.getByRole("heading", { name: /AG Prof\. Volker Auwärter/i })).toBeTruthy();
    expect(screen.getAllByText(/1P.LSD/i).length).toBeGreaterThanOrEqual(2);
    expect(container.querySelector('a[href="https://doi.org/10.1002/dta.2821"]')).toBeTruthy();

    // Return to Freiburg list via back button, then reset zoom to restore cluster view
    fireEvent.click(screen.getByRole("button", { name: /Zurück zur Liste/i }));
    fireEvent.click(screen.getByRole("button", { name: /Ansicht zurücksetzen/i }));
    await waitFor(
      () =>
        expect(
          within(svgMap).getByRole("button", { name: /Freiburg: 3 Einrichtungen/i }),
        ).toBeTruthy(),
      { timeout: 2000 },
    );

    // Toggle student opportunities on then off
    const studentBtn = screen.getByRole("button", {
      name: /Für Studierende/i,
    });
    fireEvent.click(studentBtn);
    expect(studentBtn.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(studentBtn);
    expect(studentBtn.getAttribute("aria-pressed")).toBe("false");

    // Search for Prof. Auwärter
    const searchInput = screen.getByRole("searchbox");
    fireEvent.change(searchInput, { target: { value: "Auwärter" } });
    expect(screen.getByText(/AG Prof\. Volker Auwärter/i)).toBeTruthy();

    // Verify no 'unknown' leaked into student format dropdown
    const studentSelect = screen.getByLabelText(/Alle Formate/i);
    expect(within(studentSelect).queryByText("unknown")).toBeNull();

    // Reset filters and open ZI Mannheim detail view
    fireEvent.click(screen.getByRole("button", { name: /Filter zurücksetzen/i }));
    const ziButton = screen
      .getByRole("button", { name: /Abteilung Molekulares Neuroimaging/i });
    fireEvent.click(ziButton);

    expect(screen.getByRole("heading", { name: /Abteilung Molekulares Neuroimaging/i })).toBeTruthy();
    expect(screen.getByText(/Möglichkeiten für Studierende/i)).toBeTruthy();

    // Return to list and switch tabs
    fireEvent.click(screen.getByRole("button", { name: /Zurück zur Liste/i }));
    const tablist = screen.getByRole("tablist");
    fireEvent.click(within(tablist).getByRole("tab", { name: /Studien/i }));
    expect(screen.getByText(/NCT04670081/i)).toBeTruthy();

    fireEvent.click(within(tablist).getByRole("tab", { name: /Publikationen/i }));
    expect(screen.getAllByRole("link", { name: /DOI/i }).length).toBeGreaterThan(0);

    fireEvent.click(within(tablist).getByRole("tab", { name: /Forschende/i }));
    expect(screen.getByText(/Gerhard Gründer/i)).toBeTruthy();

    const lennertAxe = await axe.run(container, {
      rules: { "color-contrast": { enabled: false } },
    });
    expect(lennertAxe.violations).toEqual([]);
  });
});
