import { useMemo, useState } from "react";
import { GraduationCap, RotateCcw, Search, X } from "lucide-react";
import { useCopy } from "@/i18n/copy";
import { withLocale } from "@/i18n/locale";
import rawDataset from "@/data/researchMap.json";
import rawRicoDataset from "@/data/ricoLabs.json";
import {
  applyMapFilters,
  cityKey,
  DEFAULT_FILTERS,
  extractFilterOptions,
  type MapFilterState,
} from "@/lib/map/filters";
import type {
  MapLab,
  MapVersion,
  ResearchMapDataset,
  RicoDataset,
  RicoLabEntry,
} from "@/lib/map/types";
import { GermanyDachMap } from "./GermanyDachMap";
import { LabPanel, type PanelTab } from "./LabPanel";
import { RicoPanel } from "./RicoPanel";

const dataset = rawDataset as ResearchMapDataset;
const ricoDataset = rawRicoDataset as RicoDataset;

const ENTITY_TYPE_ORDER = [
  "academic_lab",
  "clinical_trial_site",
  "ngo_society",
  "industry",
  "forensic_toxicology",
] as const;

function ricoToPinLab(entry: RicoLabEntry): MapLab {
  const title = entry.arbeitsgruppe || entry.institution;
  return {
    id: entry.id,
    name: { de: title, en: title },
    institution: entry.institution,
    city: entry.stadt,
    state: entry.land,
    country: entry.country,
    lat: entry.lat,
    lng: entry.lng,
    entity_type: "academic_lab",
    disciplines: entry.fachrichtungen,
    substances: [],
    focus: { de: entry.forschungsschwerpunkt, en: entry.forschungsschwerpunkt },
    student_opportunities: {
      available: entry.has_student_opportunities,
      types: [],
      note: {
        de: entry.moeglichkeiten_fuer_studis,
        en: entry.moeglichkeiten_fuer_studis,
      },
    },
    website_url: entry.website,
    contact_url: entry.kontakt_url ?? "",
    public_email: entry.kontakt_email,
    pi_names: entry.leitung ? [entry.leitung] : [],
    rico_listed: true,
    verification_status: entry.status,
    researcher_ids: [],
    trial_ids: [],
    paper_dois: [],
  };
}

function ResearchMapInner() {
  const c = useCopy();

  const [version, setVersion] = useState<MapVersion>("rico");

  // Lennert view state
  const [filters, setFilters] = useState<MapFilterState>(DEFAULT_FILTERS);
  const [selectedLabId, setSelectedLabId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<PanelTab>("labs");

  // Rico verbatim OG sheet state
  const [ricoQuery, setRicoQuery] = useState("");
  const [ricoCountry, setRicoCountry] = useState<"" | "DE" | "CH">("");
  const [ricoDiscipline, setRicoDiscipline] = useState("");
  const [ricoStudentOnly, setRicoStudentOnly] = useState(false);
  const [ricoSelectedCity, setRicoSelectedCity] = useState<string | null>(null);
  const [ricoSelectedId, setRicoSelectedId] = useState<string | null>(null);

  const options = useMemo(() => extractFilterOptions(dataset), []);

  const ricoDisciplines = useMemo(() => {
    const set = new Set<string>();
    for (const entry of ricoDataset.entries) {
      for (const f of entry.fachrichtungen) set.add(f);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, []);

  const { allLabsById, allResearchersById, allTrialsById, allPapersByDoi, ricoById } =
    useMemo(
      () => ({
        allLabsById: new Map(dataset.labs.map((l) => [l.id, l])),
        allResearchersById: new Map(dataset.researchers.map((r) => [r.id, r])),
        allTrialsById: new Map(dataset.trials.map((t) => [t.id, t])),
        allPapersByDoi: new Map(dataset.papers.map((p) => [p.doi, p])),
        ricoById: new Map(ricoDataset.entries.map((e) => [e.id, e])),
      }),
      [],
    );

  const filtered = useMemo(() => applyMapFilters(dataset, filters), [filters]);

  const studentReadyCount = useMemo(
    () => filtered.mapLabs.filter((l) => l.student_opportunities.available).length,
    [filtered.mapLabs],
  );

  const ricoMapEntries = useMemo(() => {
    const q = ricoQuery.trim().toLowerCase();
    return ricoDataset.entries.filter((e) => {
      if (ricoCountry && e.country !== ricoCountry) return false;
      if (ricoStudentOnly && !e.has_student_opportunities) return false;
      if (ricoDiscipline && !e.fachrichtungen.includes(ricoDiscipline)) return false;
      if (q) {
        const hay = [
          e.institution,
          e.stadt,
          e.land,
          e.arbeitsgruppe,
          e.leitung,
          e.forschungsschwerpunkt,
          e.fachrichtung,
          e.moeglichkeiten_fuer_studis,
          e.anmerkungen,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [ricoQuery, ricoCountry, ricoDiscipline, ricoStudentOnly]);

  const ricoListEntries = useMemo(() => {
    if (!ricoSelectedCity) return ricoMapEntries;
    return ricoMapEntries.filter((e) => cityKey(e.stadt, e.country) === ricoSelectedCity);
  }, [ricoMapEntries, ricoSelectedCity]);

  const ricoMapPins = useMemo(() => ricoMapEntries.map(ricoToPinLab), [ricoMapEntries]);

  const hasCustomFilters =
    filters.region !== DEFAULT_FILTERS.region ||
    filters.includeForensic !== DEFAULT_FILTERS.includeForensic ||
    filters.studentOnly !== DEFAULT_FILTERS.studentOnly ||
    filters.studentType !== null ||
    filters.discipline !== null ||
    filters.substance !== null ||
    filters.entityType !== null ||
    filters.query.trim() !== "" ||
    filters.selectedCity !== null;

  const hasCustomRicoFilters =
    ricoQuery.trim() !== "" ||
    ricoCountry !== "" ||
    ricoDiscipline !== "" ||
    ricoStudentOnly ||
    ricoSelectedCity !== null;

  const updateFilters = (patch: Partial<MapFilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setSelectedLabId(null);
  };

  const handleResetRico = () => {
    setRicoQuery("");
    setRicoCountry("");
    setRicoDiscipline("");
    setRicoStudentOnly(false);
    setRicoSelectedCity(null);
    setRicoSelectedId(null);
  };

  const handleSelectCity = (key: string | null) => {
    if (version === "rico") {
      if (!key) {
        setRicoSelectedCity(null);
        setRicoSelectedId(null);
        return;
      }
      const matches = ricoMapEntries.filter((e) => cityKey(e.stadt, e.country) === key);
      setRicoSelectedCity(key);
      setRicoSelectedId(matches.length === 1 ? matches[0].id : null);
      return;
    }

    if (!key) {
      updateFilters({ selectedCity: null });
      setSelectedLabId(null);
      return;
    }

    const cluster = filtered.clusters.find((cl) => cl.key === key);
    updateFilters({ selectedCity: key });
    setActiveTab("labs");

    if (cluster && cluster.labs.length === 1) {
      setSelectedLabId(cluster.labs[0].id);
    } else {
      setSelectedLabId(null);
    }
  };

  const handleSelectLab = (labId: string | null) => {
    if (version === "rico") {
      if (!labId && ricoSelectedCity && ricoListEntries.length === 1) {
        setRicoSelectedCity(null);
      }
      setRicoSelectedId(labId);
      return;
    }

    if (!labId) {
      if (filters.selectedCity && filtered.labs.length === 1) {
        updateFilters({ selectedCity: null });
      }
      setSelectedLabId(null);
      return;
    }
    setSelectedLabId(labId);
  };

  const disciplineLabel = (key: string) =>
    (c.map.filters.disciplines as Record<string, string>)[key] ?? key;

  const entityLabel = (key: string) =>
    (c.map.filters.entityTypes as Record<string, string>)[key] ?? key;

  const studentTypeLabel = (key: string) =>
    (c.map.filters.studentTypes as Record<string, string>)[key] ?? key;

  return (
    <div className="space-y-5">
      {/* Compact filter bar with Lennert / Rico version toggle */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-heading text-xs font-semibold text-muted-foreground">
              {c.map.versions.label}:
            </span>
            <div
              role="group"
              aria-label={c.map.versions.label}
              className="grid h-10 grid-cols-2 rounded-xl border border-border bg-secondary p-1 sm:inline-flex"
            >
              {(["rico", "lennert"] as MapVersion[]).map((ver) => {
                const active = version === ver;
                const label = ver === "lennert" ? c.map.versions.lennert : c.map.versions.rico;
                return (
                  <button
                    key={ver}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setVersion(ver)}
                    className={`rounded-lg px-4 font-heading text-xs font-semibold transition-colors ${
                      active
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="font-heading text-xs text-muted-foreground">
            {version === "rico" ? c.map.versions.ricoBanner : c.map.versions.lennertBanner}
          </p>
        </div>

        {version === "lennert" ? (
          <>
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              {/* Search */}
              <div className="relative flex-1">
                <label htmlFor="map-search" className="sr-only">
                  {c.map.filters.searchLabel}
                </label>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  id="map-search"
                  type="search"
                  value={filters.query}
                  onChange={(e) => {
                    setSelectedLabId(null);
                    updateFilters({ query: e.target.value });
                  }}
                  placeholder={c.map.filters.searchPlaceholder}
                  className="h-11 w-full rounded-xl border border-border bg-background pl-9 pr-9 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                />
                {filters.query && (
                  <button
                    type="button"
                    aria-label={c.map.filters.clearSearch}
                    onClick={() => updateFilters({ query: "" })}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Prominent Student opportunities button */}
              <button
                type="button"
                aria-pressed={filters.studentOnly}
                onClick={() => {
                  setSelectedLabId(null);
                  updateFilters({
                    studentOnly: !filters.studentOnly,
                    studentType: !filters.studentOnly ? filters.studentType : null,
                  });
                }}
                className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-4 font-heading text-xs font-semibold transition-colors ${
                  filters.studentOnly
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-secondary"
                }`}
              >
                <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{c.map.filters.studentOnly}</span>
              </button>
            </div>

            {/* Facet dropdowns & forensic toggle */}
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <div className="min-w-[170px] flex-1 sm:flex-initial">
                <label htmlFor="filter-discipline" className="sr-only">
                  {c.map.filters.disciplineAll}
                </label>
                <select
                  id="filter-discipline"
                  value={filters.discipline ?? ""}
                  onChange={(e) => {
                    setSelectedLabId(null);
                    updateFilters({ discipline: e.target.value || null });
                  }}
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 font-heading text-xs text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <option value="">{c.map.filters.disciplineAll}</option>
                  {options.disciplines.map((d) => (
                    <option key={d} value={d}>
                      {disciplineLabel(d)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-[150px] flex-1 sm:flex-initial">
                <label htmlFor="filter-substance" className="sr-only">
                  {c.map.filters.substanceAll}
                </label>
                <select
                  id="filter-substance"
                  value={filters.substance ?? ""}
                  onChange={(e) => {
                    setSelectedLabId(null);
                    updateFilters({ substance: e.target.value || null });
                  }}
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 font-heading text-xs text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <option value="">{c.map.filters.substanceAll}</option>
                  {options.substances.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-[165px] flex-1 sm:flex-initial">
                <label htmlFor="filter-student-type" className="sr-only">
                  {c.map.filters.studentTypeAll}
                </label>
                <select
                  id="filter-student-type"
                  value={filters.studentType ?? ""}
                  onChange={(e) => {
                    const val = e.target.value || null;
                    setSelectedLabId(null);
                    updateFilters({
                      studentType: val,
                      studentOnly: val ? true : filters.studentOnly,
                    });
                  }}
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 font-heading text-xs text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <option value="">{c.map.filters.studentTypeAll}</option>
                  {options.studentTypes.map((st) => (
                    <option key={st} value={st}>
                      {studentTypeLabel(st)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-[165px] flex-1 sm:flex-initial">
                <label htmlFor="filter-entity-type" className="sr-only">
                  {c.map.filters.entityTypeAll}
                </label>
                <select
                  id="filter-entity-type"
                  value={filters.entityType ?? ""}
                  onChange={(e) => {
                    const val = e.target.value || null;
                    setSelectedLabId(null);
                    updateFilters({
                      entityType: val,
                      includeForensic:
                        val === "forensic_toxicology" ? true : filters.includeForensic,
                    });
                  }}
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 font-heading text-xs text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <option value="">{c.map.filters.entityTypeAll}</option>
                  {ENTITY_TYPE_ORDER.map((et) => (
                    <option key={et} value={et}>
                      {entityLabel(et)}
                    </option>
                  ))}
                </select>
              </div>

              <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3 font-heading text-xs text-foreground hover:bg-secondary/60">
                <input
                  type="checkbox"
                  checked={filters.includeForensic}
                  onChange={(e) => {
                    setSelectedLabId(null);
                    updateFilters({
                      includeForensic: e.target.checked,
                      entityType:
                        !e.target.checked && filters.entityType === "forensic_toxicology"
                          ? null
                          : filters.entityType,
                    });
                  }}
                  className="h-4 w-4 accent-primary"
                />
                <span>{c.map.filters.includeForensic}</span>
              </label>

              {hasCustomFilters && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 font-heading text-xs font-semibold text-primary underline-offset-4 hover:underline"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  {c.map.filters.reset}
                </button>
              )}
            </div>

            <p className="mt-3 border-t border-border pt-2.5 font-heading text-xs text-muted-foreground">
              <span className="font-semibold tabular-nums text-foreground">
                {filtered.mapLabs.length}
              </span>{" "}
              {c.map.versions.entriesCount} (
              {filtered.mapLabs.filter((l) => l.country === "DE").length} DE) ·{" "}
              <span className="font-semibold tabular-nums text-foreground">
                {studentReadyCount}
              </span>{" "}
              {c.map.summary.studentReady} ·{" "}
              <span className="font-semibold tabular-nums text-foreground">
                {filtered.trials.length}
              </span>{" "}
              {c.map.summary.trials}
            </p>
          </>
        ) : (
          <>
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <label htmlFor="rico-search" className="sr-only">
                  {c.map.filters.searchLabel}
                </label>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  id="rico-search"
                  type="search"
                  value={ricoQuery}
                  onChange={(e) => {
                    setRicoSelectedId(null);
                    setRicoQuery(e.target.value);
                  }}
                  placeholder={c.map.versions.searchPlaceholder}
                  className="h-11 w-full rounded-xl border border-border bg-background pl-9 pr-9 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                />
                {ricoQuery && (
                  <button
                    type="button"
                    aria-label={c.map.filters.clearSearch}
                    onClick={() => setRicoQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <button
                type="button"
                aria-pressed={ricoStudentOnly}
                onClick={() => {
                  setRicoSelectedId(null);
                  setRicoStudentOnly((v) => !v);
                }}
                className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-4 font-heading text-xs font-semibold transition-colors ${
                  ricoStudentOnly
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-secondary"
                }`}
              >
                <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{c.map.versions.studentToggle}</span>
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <div className="min-w-[170px] flex-1 sm:flex-initial">
                <label htmlFor="rico-country" className="sr-only">
                  {c.map.versions.allCountries}
                </label>
                <select
                  id="rico-country"
                  value={ricoCountry}
                  onChange={(e) => {
                    setRicoSelectedCity(null);
                    setRicoSelectedId(null);
                    setRicoCountry(e.target.value as "" | "DE" | "CH");
                  }}
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 font-heading text-xs text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <option value="">{c.map.versions.allCountries}</option>
                  <option value="DE">{c.map.versions.germany}</option>
                  <option value="CH">{c.map.versions.switzerland}</option>
                </select>
              </div>

              <div className="min-w-[170px] flex-1 sm:flex-initial">
                <label htmlFor="rico-discipline" className="sr-only">
                  {c.map.versions.allDisciplines}
                </label>
                <select
                  id="rico-discipline"
                  value={ricoDiscipline}
                  onChange={(e) => {
                    setRicoSelectedId(null);
                    setRicoDiscipline(e.target.value);
                  }}
                  className="h-10 w-full rounded-lg border border-border bg-background px-3 font-heading text-xs text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <option value="">{c.map.versions.allDisciplines}</option>
                  {ricoDisciplines.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              {hasCustomRicoFilters && (
                <button
                  type="button"
                  onClick={handleResetRico}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 font-heading text-xs font-semibold text-primary underline-offset-4 hover:underline"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  {c.map.filters.reset}
                </button>
              )}
            </div>

            <p className="mt-3 border-t border-border pt-2.5 font-heading text-xs text-muted-foreground">
              <span className="font-semibold tabular-nums text-foreground">
                {ricoMapEntries.length}
              </span>{" "}
              {c.map.versions.entriesCount} ({ricoMapEntries.filter((e) => e.country === "DE").length} DE,{" "}
              {ricoMapEntries.filter((e) => e.country === "CH").length} CH)
            </p>
          </>
        )}
      </div>

      {/* Main 2-column map + browser workspace */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)]">
        <div className="lg:sticky lg:top-24">
          <GermanyDachMap
            region={version === "rico" ? "DACH" : filters.region}
            labs={version === "rico" ? ricoMapPins : filtered.mapLabs}
            selectedCity={version === "rico" ? ricoSelectedCity : filters.selectedCity}
            selectedLabId={version === "rico" ? ricoSelectedId : selectedLabId}
            onSelectCity={handleSelectCity}
            onSelectLab={handleSelectLab}
          />
        </div>

        {version === "lennert" ? (
          <LabPanel
            labs={filtered.labs}
            researchers={filtered.researchers}
            trials={filtered.trials}
            papers={filtered.papers}
            allLabsById={allLabsById}
            allResearchersById={allResearchersById}
            allTrialsById={allTrialsById}
            allPapersByDoi={allPapersByDoi}
            selectedCity={filters.selectedCity}
            selectedLabId={selectedLabId}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onSelectLab={handleSelectLab}
            onClearCity={() => handleSelectCity(null)}
            onResetFilters={handleReset}
          />
        ) : (
          <RicoPanel
            entries={ricoListEntries}
            allEntriesById={ricoById}
            selectedCity={ricoSelectedCity}
            selectedEntryId={ricoSelectedId}
            onSelectEntry={handleSelectLab}
            onClearCity={() => handleSelectCity(null)}
            onResetFilters={handleResetRico}
          />
        )}
      </div>
    </div>
  );
}

export const ResearchMapApp = withLocale(ResearchMapInner);
