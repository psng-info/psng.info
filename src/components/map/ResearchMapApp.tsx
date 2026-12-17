import { useMemo, useState } from "react";
import { GraduationCap, RotateCcw, Search, X } from "lucide-react";
import { useCopy } from "@/i18n/copy";
import { withLocale } from "@/i18n/locale";
import rawDataset from "@/data/researchMap.json";
import {
  applyMapFilters,
  DEFAULT_FILTERS,
  extractFilterOptions,
  type MapFilterState,
} from "@/lib/map/filters";
import type { MapRegion, ResearchMapDataset } from "@/lib/map/types";
import { GermanyDachMap } from "./GermanyDachMap";
import { LabPanel, type PanelTab } from "./LabPanel";

const dataset = rawDataset as ResearchMapDataset;

const ENTITY_TYPE_ORDER = [
  "academic_lab",
  "clinical_trial_site",
  "ngo_society",
  "industry",
  "forensic_toxicology",
] as const;

function ResearchMapInner() {
  const c = useCopy();

  const [filters, setFilters] = useState<MapFilterState>(DEFAULT_FILTERS);
  const [selectedLabId, setSelectedLabId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<PanelTab>("labs");

  const options = useMemo(() => extractFilterOptions(dataset), []);

  const { allLabsById, allResearchersById, allTrialsById, allPapersByDoi } = useMemo(
    () => ({
      allLabsById: new Map(dataset.labs.map((l) => [l.id, l])),
      allResearchersById: new Map(dataset.researchers.map((r) => [r.id, r])),
      allTrialsById: new Map(dataset.trials.map((t) => [t.id, t])),
      allPapersByDoi: new Map(dataset.papers.map((p) => [p.doi, p])),
    }),
    [],
  );

  const filtered = useMemo(() => applyMapFilters(dataset, filters), [filters]);

  const studentReadyCount = useMemo(
    () => filtered.mapLabs.filter((l) => l.student_opportunities.available).length,
    [filtered.mapLabs],
  );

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

  const updateFilters = (patch: Partial<MapFilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setSelectedLabId(null);
  };

  const handleSelectCity = (key: string | null) => {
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
    if (!labId) {
      // If returning from a 1-lab city jump, clear city filter so the full list is visible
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
      {/* Compact filter bar */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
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

          {/* Region segmented control */}
          <div
            role="group"
            aria-label={c.map.region.de}
            className="grid h-11 w-full grid-cols-2 rounded-xl border border-border bg-secondary p-1 sm:inline-flex sm:w-auto"
          >
            {(["DE", "DACH"] as MapRegion[]).map((reg) => {
              const active = filters.region === reg;
              const label = reg === "DE" ? c.map.region.de : c.map.region.dach;
              return (
                <button
                  key={reg}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedLabId(null);
                    updateFilters({ region: reg, selectedCity: null });
                  }}
                  className={`rounded-lg px-3.5 font-heading text-xs font-semibold transition-colors ${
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

        {/* Single-line live count summary */}
        <p className="mt-3 border-t border-border pt-2.5 font-heading text-xs text-muted-foreground">
          <span className="font-semibold tabular-nums text-foreground">
            {filtered.mapLabs.length}
          </span>{" "}
          {c.map.summary.labs} ·{" "}
          <span className="font-semibold tabular-nums text-foreground">
            {studentReadyCount}
          </span>{" "}
          {c.map.summary.studentReady} ·{" "}
          <span className="font-semibold tabular-nums text-foreground">
            {filtered.trials.length}
          </span>{" "}
          {c.map.summary.trials}
        </p>
      </div>

      {/* Main 2-column map + browser workspace */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.15fr)]">
        <div className="lg:sticky lg:top-24">
          <GermanyDachMap
            region={filters.region}
            labs={filtered.mapLabs}
            selectedCity={filters.selectedCity}
            selectedLabId={selectedLabId}
            onSelectCity={handleSelectCity}
            onSelectLab={handleSelectLab}
          />
        </div>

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
      </div>
    </div>
  );
}

export const ResearchMapApp = withLocale(ResearchMapInner);
