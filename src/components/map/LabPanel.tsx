import { useState } from "react";
import {
  Activity,
  ArrowLeft,
  BookOpen,
  ExternalLink,
  Globe,
  GraduationCap,
  Mail,
  Users,
  X,
} from "lucide-react";
import { useCopy } from "@/i18n/copy";
import { useLocale } from "@/i18n/locale";
import type { MapLab, MapPaper, MapResearcher, MapTrial } from "@/lib/map/types";

export type PanelTab = "labs" | "researchers" | "trials" | "papers";

interface LabPanelProps {
  labs: MapLab[];
  researchers: MapResearcher[];
  trials: MapTrial[];
  papers: MapPaper[];
  allLabsById: Map<string, MapLab>;
  allResearchersById: Map<string, MapResearcher>;
  allTrialsById: Map<string, MapTrial>;
  allPapersByDoi: Map<string, MapPaper>;
  selectedCity: string | null;
  selectedLabId: string | null;
  activeTab: PanelTab;
  onTabChange: (tab: PanelTab) => void;
  onSelectLab: (labId: string | null) => void;
  onClearCity: () => void;
  onResetFilters: () => void;
}

const INITIAL_LIMIT = 24;
const DETAIL_SECTION_LIMIT = 6;

export function LabPanel({
  labs,
  researchers,
  trials,
  papers,
  allLabsById,
  allResearchersById,
  allTrialsById,
  allPapersByDoi,
  selectedCity,
  selectedLabId,
  activeTab,
  onTabChange,
  onSelectLab,
  onClearCity,
  onResetFilters,
}: LabPanelProps) {
  const c = useCopy();
  const locale = useLocale();

  const [showAllList, setShowAllList] = useState(false);
  const [showAllLabResearchers, setShowAllLabResearchers] = useState(false);
  const [showAllLabPapers, setShowAllLabPapers] = useState(false);

  const selectedLab = selectedLabId ? (allLabsById.get(selectedLabId) ?? null) : null;

  const disciplineLabel = (key: string) =>
    (c.map.filters.disciplines as Record<string, string>)[key] ?? key;

  const entityLabel = (key: string) =>
    (c.map.filters.entityTypes as Record<string, string>)[key] ?? key;

  const studentTypeLabel = (key: string) =>
    (c.map.filters.studentTypes as Record<string, string>)[key] ?? key;

  if (selectedLab) {
    const labResearchers = selectedLab.researcher_ids
      .map((id) => allResearchersById.get(id))
      .filter((r): r is MapResearcher => Boolean(r));
    const labTrials = selectedLab.trial_ids
      .map((id) => allTrialsById.get(id))
      .filter((t): t is MapTrial => Boolean(t));
    const labPapers = selectedLab.paper_dois
      .map((doi) => allPapersByDoi.get(doi))
      .filter((p): p is MapPaper => Boolean(p))
      .sort((a, b) => (b.citations ?? 0) - (a.citations ?? 0));

    const displayedResearchers = showAllLabResearchers
      ? labResearchers
      : labResearchers.slice(0, DETAIL_SECTION_LIMIT);
    const displayedPapers = showAllLabPapers
      ? labPapers
      : labPapers.slice(0, DETAIL_SECTION_LIMIT);

    const studentTypes = selectedLab.student_opportunities.types.filter(
      (t) => t && t !== "unknown",
    );
    const studentNote = selectedLab.student_opportunities.note[locale];

    return (
      <div className="rounded-2xl border border-border bg-card">
        {/* Back header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
          <button
            type="button"
            onClick={() => {
              setShowAllLabResearchers(false);
              setShowAllLabPapers(false);
              onSelectLab(null);
            }}
            className="inline-flex items-center gap-1.5 font-heading text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {c.map.detail.back}
          </button>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="chip">{selectedLab.city} ({selectedLab.country})</span>
            <span className="chip">{entityLabel(selectedLab.entity_type)}</span>
            {selectedLab.rico_listed && (
              <span className="chip-accent">{c.map.list.ricoTag}</span>
            )}
          </div>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          {/* Title & institution */}
          <div>
            <h2 className="font-heading text-xl font-bold leading-snug text-foreground sm:text-2xl">
              {selectedLab.name[locale]}
            </h2>
            <p className="mt-1 font-heading text-sm font-medium text-muted-foreground">
              {selectedLab.institution}
            </p>
          </div>

          {/* Research focus */}
          <div>
            <h3 className="mb-1.5 font-heading text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {c.map.detail.focusTitle}
            </h3>
            <p className="text-reading text-sm leading-relaxed text-foreground/90">
              {selectedLab.focus[locale]}
            </p>
          </div>

          {/* Highlighted student opportunities block */}
          <div className="rounded-xl border border-border bg-secondary/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-2 font-heading text-sm font-semibold text-foreground">
                <GraduationCap className="h-4 w-4 text-primary" aria-hidden="true" />
                {c.map.detail.studentSectionTitle}
              </h3>
              {selectedLab.student_opportunities.available && (
                <span className="chip-accent text-[11px]">
                  {c.map.detail.studentAvailable}
                </span>
              )}
            </div>

            {studentTypes.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {studentTypes.map((st) => (
                  <span key={st} className="chip bg-card text-xs">
                    {studentTypeLabel(st)}
                  </span>
                ))}
              </div>
            )}

            <p className="text-reading mt-2.5 text-sm leading-relaxed text-foreground/85">
              {studentNote || c.map.detail.studentUnknown}
            </p>

            {selectedLab.student_opportunities.url && (
              <a
                href={selectedLab.student_opportunities.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 inline-flex items-center gap-1.5 font-heading text-xs font-semibold text-primary underline underline-offset-4 hover:no-underline"
              >
                {c.map.detail.careerLink}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>

          {/* Disciplines, substances, PIs & official links */}
          <div className="grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
            {selectedLab.disciplines.length > 0 && (
              <div>
                <h3 className="mb-2 font-heading text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {c.map.detail.disciplinesTitle}
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {selectedLab.disciplines.map((d) => (
                    <span key={d} className="chip">
                      {disciplineLabel(d)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {selectedLab.substances.length > 0 && (
              <div>
                <h3 className="mb-2 font-heading text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {c.map.detail.substancesTitle}
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {selectedLab.substances.map((s) => (
                    <span key={s} className="chip bg-card">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {(selectedLab.pi_names.length > 0 ||
            selectedLab.website_url ||
            selectedLab.contact_url ||
            selectedLab.public_email) && (
            <div className="grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
              {selectedLab.pi_names.length > 0 && (
                <div>
                  <h3 className="mb-1.5 font-heading text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    {c.map.detail.piTitle}
                  </h3>
                  <p className="text-sm text-foreground">
                    {selectedLab.pi_names.join(", ")}
                  </p>
                </div>
              )}

              <div>
                <h3 className="mb-2 font-heading text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {c.map.detail.linksTitle}
                </h3>
                <div className="flex flex-wrap gap-3 text-sm">
                  {selectedLab.website_url && (
                    <a
                      href={selectedLab.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-heading text-xs font-semibold text-primary underline underline-offset-4 hover:no-underline"
                    >
                      <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                      {c.map.detail.website}
                    </a>
                  )}
                  {selectedLab.contact_url &&
                    selectedLab.contact_url !== selectedLab.website_url && (
                      <a
                        href={selectedLab.contact_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-heading text-xs font-semibold text-primary underline underline-offset-4 hover:no-underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        {c.map.detail.contactPage}
                      </a>
                    )}
                  {selectedLab.public_email && (
                    <a
                      href={`mailto:${selectedLab.public_email}`}
                      className="inline-flex items-center gap-1.5 font-heading text-xs font-semibold text-primary underline underline-offset-4 hover:no-underline"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      {selectedLab.public_email}
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Clinical trials */}
          <div className="border-t border-border pt-5">
            <h3 className="mb-3 flex items-center gap-2 font-heading text-sm font-semibold text-foreground">
              <Activity className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>{c.map.detail.trialsTitle}</span>
              <span className="font-heading text-xs font-medium tabular-nums text-muted-foreground">
                ({labTrials.length})
              </span>
            </h3>
            {labTrials.length === 0 ? (
              <p className="text-sm text-muted-foreground">{c.map.detail.noTrials}</p>
            ) : (
              <ul className="divide-y divide-border">
                {labTrials.map((t) => (
                  <li key={t.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <span className="chip-accent">{t.id}</span>
                      {t.phase && <span className="chip">{t.phase}</span>}
                      {t.status && <span className="chip">{t.status}</span>}
                    </div>
                    <p className="mt-1 text-sm font-medium text-foreground">{t.title}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      {t.interventions && <span>{t.interventions}</span>}
                      {t.url && (
                        <a
                          href={t.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-heading font-semibold text-primary underline underline-offset-4 hover:no-underline"
                        >
                          {c.map.detail.openTrial}
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Associated researchers */}
          <div className="border-t border-border pt-5">
            <h3 className="mb-3 flex items-center gap-2 font-heading text-sm font-semibold text-foreground">
              <Users className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>{c.map.detail.researchersTitle}</span>
              <span className="font-heading text-xs font-medium tabular-nums text-muted-foreground">
                ({labResearchers.length})
              </span>
            </h3>
            {labResearchers.length === 0 ? (
              <p className="text-sm text-muted-foreground">{c.map.detail.noResearchers}</p>
            ) : (
              <>
                <ul className="divide-y divide-border">
                  {displayedResearchers.map((r) => (
                    <li
                      key={r.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                    >
                      <div>
                        <span className="font-heading font-semibold text-foreground">
                          {r.name}
                        </span>
                        {r.role && (
                          <span className="ml-2 text-xs text-muted-foreground">{r.role}</span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2.5 text-xs">
                        {r.cites > 0 && (
                          <span className="tabular-nums text-muted-foreground">
                            {r.n} {c.map.list.papersCount}
                          </span>
                        )}
                        {r.orcid && (
                          <a
                            href={`https://orcid.org/${r.orcid}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-heading font-semibold text-primary underline underline-offset-4 hover:no-underline"
                          >
                            {c.map.detail.openOrcid}
                          </a>
                        )}
                        {r.profile && !r.orcid && (
                          <a
                            href={r.profile}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-heading font-semibold text-primary underline underline-offset-4 hover:no-underline"
                          >
                            {c.map.detail.openProfile}
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
                {labResearchers.length > DETAIL_SECTION_LIMIT && (
                  <button
                    type="button"
                    onClick={() => setShowAllLabResearchers((prev) => !prev)}
                    className="mt-2 font-heading text-xs font-semibold text-primary underline underline-offset-4 hover:no-underline"
                  >
                    {showAllLabResearchers
                      ? c.map.detail.showLess
                      : `${c.map.detail.showAll} (${labResearchers.length})`}
                  </button>
                )}
              </>
            )}
          </div>

          {/* Selected publications */}
          <div className="border-t border-border pt-5">
            <h3 className="mb-3 flex items-center gap-2 font-heading text-sm font-semibold text-foreground">
              <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>{c.map.detail.papersTitle}</span>
              <span className="font-heading text-xs font-medium tabular-nums text-muted-foreground">
                ({labPapers.length})
              </span>
            </h3>
            {labPapers.length === 0 ? (
              <p className="text-sm text-muted-foreground">{c.map.detail.noPapers}</p>
            ) : (
              <>
                <ul className="space-y-3">
                  {displayedPapers.map((p) => (
                    <li key={p.doi} className="text-sm">
                      <p className="font-medium leading-snug text-foreground">{p.title}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span>
                          {[p.journal, p.year].filter(Boolean).join(", ")}
                        </span>
                        <span className="tabular-nums">
                          {p.citations} {c.map.list.citations}
                        </span>
                        {p.doi && (
                          <a
                            href={`https://doi.org/${p.doi}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-heading font-semibold text-primary underline underline-offset-4 hover:no-underline"
                          >
                            {c.map.detail.openDoi}
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
                {labPapers.length > DETAIL_SECTION_LIMIT && (
                  <button
                    type="button"
                    onClick={() => setShowAllLabPapers((prev) => !prev)}
                    className="mt-3 font-heading text-xs font-semibold text-primary underline underline-offset-4 hover:no-underline"
                  >
                    {showAllLabPapers
                      ? c.map.detail.showLess
                      : `${c.map.detail.showAll} (${labPapers.length})`}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  const tabs: { key: PanelTab; label: string; count: number }[] = [
    { key: "labs", label: c.map.tabs.labs, count: labs.length },
    { key: "researchers", label: c.map.tabs.researchers, count: researchers.length },
    { key: "trials", label: c.map.tabs.trials, count: trials.length },
    { key: "papers", label: c.map.tabs.papers, count: papers.length },
  ];

  const activeCityName = selectedCity ? selectedCity.split("::")[0] : null;

  return (
    <div className="rounded-2xl border border-border bg-card">
      {/* Dataset summary header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3.5">
        <span className="font-heading text-sm font-semibold text-foreground">
          {c.map.versions.lennert} ({labs.length} {c.map.versions.entriesCount})
        </span>
      </div>

      {/* Segmented tabs */}
      <div
        role="tablist"
        aria-label={c.map.title}
        className="flex flex-wrap border-b border-border px-3 pt-2"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setShowAllList(false);
                onTabChange(tab.key);
              }}
              className={`inline-flex min-h-11 items-center gap-1.5 border-b-2 px-3 py-2 font-heading text-sm transition-colors ${
                isActive
                  ? "border-primary font-semibold text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <span>{tab.label}</span>
              <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium tabular-nums text-foreground/80">
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected city filter banner inside panel */}
      {activeCityName && (
        <div className="flex items-center justify-between gap-2 border-b border-border bg-secondary/60 px-4 py-2.5">
          <span className="font-heading text-xs font-semibold text-foreground">
            {c.map.mapCanvas.cityPrefix}: {activeCityName} ({labs.length})
          </span>
          <button
            type="button"
            onClick={onClearCity}
            className="inline-flex items-center gap-1 font-heading text-xs font-semibold text-primary underline-offset-4 hover:underline"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            {c.map.mapCanvas.resetCity}
          </button>
        </div>
      )}

      {/* List content */}
      <div className="max-h-[620px] overflow-y-auto p-4 sm:p-5">
        {activeTab === "labs" &&
          (labs.length === 0 ? (
            <EmptyPanelState onReset={onResetFilters} />
          ) : (
            <div className="space-y-3">
              {(showAllList ? labs : labs.slice(0, INITIAL_LIMIT)).map((lab) => (
                <button
                  key={lab.id}
                  type="button"
                  onClick={() => onSelectLab(lab.id)}
                  className="block w-full rounded-xl border border-border bg-background p-4 text-left transition-shadow hover:border-primary/40 hover:shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-heading text-xs font-semibold text-muted-foreground">
                      {lab.city}, {lab.country}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {lab.student_opportunities.available && (
                        <span className="chip-accent text-[11px]">
                          {c.map.list.studentBadge}
                        </span>
                      )}
                      <span className="chip text-[11px]">
                        {entityLabel(lab.entity_type)}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-1.5 font-heading text-base font-semibold leading-snug text-foreground">
                    {lab.name[locale]}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                    {lab.institution}
                  </p>

                  <p className="text-reading mt-2 line-clamp-2 text-sm leading-relaxed text-foreground/80">
                    {lab.focus[locale]}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    {lab.trial_ids.length > 0 && (
                      <span className="font-heading font-semibold tabular-nums text-primary">
                        {lab.trial_ids.length} {c.map.list.trialsCount}
                      </span>
                    )}
                    <span className="tabular-nums">
                      {lab.paper_dois.length} {c.map.list.papersCount}
                    </span>
                    <span className="tabular-nums">
                      {lab.researcher_ids.length} {c.map.list.researchersCount}
                    </span>
                    {lab.pi_names.length > 0 && (
                      <span className="truncate">PI: {lab.pi_names.slice(0, 2).join(", ")}</span>
                    )}
                  </div>
                </button>
              ))}
              {labs.length > INITIAL_LIMIT && (
                <ShowMoreToggle
                  expanded={showAllList}
                  total={labs.length}
                  onToggle={() => setShowAllList((v) => !v)}
                />
              )}
            </div>
          ))}

        {activeTab === "researchers" &&
          (researchers.length === 0 ? (
            <EmptyPanelState onReset={onResetFilters} />
          ) : (
            <div className="divide-y divide-border">
              {(showAllList ? researchers : researchers.slice(0, INITIAL_LIMIT)).map((r) => {
                const linkedLab = r.lab_id ? allLabsById.get(r.lab_id) : undefined;
                return (
                  <div key={r.id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-heading text-sm font-semibold text-foreground">
                        {r.name}
                      </h3>
                      <span className="text-xs tabular-nums text-muted-foreground">
                        {r.n} {c.map.list.papersCount} / {r.cites} {c.map.list.citations}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {[r.role, r.inst, r.city].filter(Boolean).join(" / ")}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      {!r.in_germany_now && (
                        <span className="chip text-[11px]">{c.map.list.movedAbroad}</span>
                      )}
                      {r.substances.slice(0, 3).map((s) => (
                        <span key={s} className="chip text-[11px]">
                          {s}
                        </span>
                      ))}
                      {linkedLab && (
                        <button
                          type="button"
                          onClick={() => onSelectLab(linkedLab.id)}
                          className="font-heading text-xs font-semibold text-primary underline underline-offset-4 hover:no-underline"
                        >
                          {linkedLab.name[locale]}
                        </button>
                      )}
                      {r.orcid && (
                        <a
                          href={`https://orcid.org/${r.orcid}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-heading text-xs font-semibold text-primary underline underline-offset-4 hover:no-underline"
                        >
                          ORCID
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
              {researchers.length > INITIAL_LIMIT && (
                <div className="pt-4">
                  <ShowMoreToggle
                    expanded={showAllList}
                    total={researchers.length}
                    onToggle={() => setShowAllList((v) => !v)}
                  />
                </div>
              )}
            </div>
          ))}

        {activeTab === "trials" &&
          (trials.length === 0 ? (
            <EmptyPanelState onReset={onResetFilters} />
          ) : (
            <div className="space-y-4">
              {trials.map((t) => (
                <div
                  key={t.id}
                  className="rounded-xl border border-border bg-background p-4"
                >
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="chip-accent">{t.id}</span>
                    {t.phase && <span className="chip">{t.phase}</span>}
                    {t.status && <span className="chip">{t.status}</span>}
                  </div>
                  <h3 className="mt-2 font-heading text-sm font-semibold leading-snug text-foreground">
                    {t.title}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {[t.interventions, t.conditions].filter(Boolean).join(" / ")}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
                    {t.sponsor && (
                      <span>
                        {c.map.list.sponsor}: {t.sponsor}
                      </span>
                    )}
                    {t.cities.length > 0 && (
                      <span>
                        {c.map.list.sites}: {t.cities.join(", ")}
                      </span>
                    )}
                    {t.url && (
                      <a
                        href={t.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-heading font-semibold text-primary underline underline-offset-4 hover:no-underline"
                      >
                        {c.map.detail.openTrial}
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                  {t.lab_ids.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {t.lab_ids.map((lid) => {
                        const lab = allLabsById.get(lid);
                        if (!lab) return null;
                        return (
                          <button
                            key={lid}
                            type="button"
                            onClick={() => onSelectLab(lid)}
                            className="font-heading text-xs font-semibold text-primary underline underline-offset-4 hover:no-underline"
                          >
                            {lab.city}: {lab.name[locale]}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}

        {activeTab === "papers" &&
          (papers.length === 0 ? (
            <EmptyPanelState onReset={onResetFilters} />
          ) : (
            <div className="divide-y divide-border">
              {(showAllList ? papers : papers.slice(0, INITIAL_LIMIT)).map((p) => (
                <div key={p.doi} className="py-3.5 first:pt-0 last:pb-0">
                  <h3 className="text-sm font-semibold leading-snug text-foreground">
                    {p.title}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span>{[p.journal, p.year].filter(Boolean).join(", ")}</span>
                    <span className="tabular-nums">
                      {p.citations} {c.map.list.citations}
                    </span>
                    {p.german_authors.length > 0 && (
                      <span>{p.german_authors.slice(0, 3).join(", ")}</span>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    {p.substances.slice(0, 3).map((s) => (
                      <span key={s} className="chip text-[11px]">
                        {s}
                      </span>
                    ))}
                    {p.lab_ids.slice(0, 2).map((lid) => {
                      const lab = allLabsById.get(lid);
                      if (!lab) return null;
                      return (
                        <button
                          key={lid}
                          type="button"
                          onClick={() => onSelectLab(lid)}
                          className="font-heading text-xs font-semibold text-primary underline underline-offset-4 hover:no-underline"
                        >
                          {lab.city}
                        </button>
                      );
                    })}
                    {p.doi && (
                      <a
                        href={`https://doi.org/${p.doi}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-heading text-xs font-semibold text-primary underline underline-offset-4 hover:no-underline"
                      >
                        DOI
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
              {papers.length > INITIAL_LIMIT && (
                <div className="pt-4">
                  <ShowMoreToggle
                    expanded={showAllList}
                    total={papers.length}
                    onToggle={() => setShowAllList((v) => !v)}
                  />
                </div>
              )}
            </div>
          ))}
      </div>
    </div>
  );
}

function EmptyPanelState({ onReset }: { onReset: () => void }) {
  const c = useCopy();
  return (
    <div className="py-12 text-center">
      <h3 className="font-heading text-base font-semibold text-foreground">
        {c.map.list.emptyTitle}
      </h3>
      <p className="text-reading mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
        {c.map.list.emptyBody}
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-4 inline-flex min-h-10 items-center justify-center rounded-lg bg-primary px-4 py-2 font-heading text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
      >
        {c.map.filters.reset}
      </button>
    </div>
  );
}

function ShowMoreToggle({
  expanded,
  total,
  onToggle,
}: {
  expanded: boolean;
  total: number;
  onToggle: () => void;
}) {
  const c = useCopy();
  return (
    <button
      type="button"
      onClick={onToggle}
      className="font-heading text-xs font-semibold text-primary underline underline-offset-4 hover:no-underline"
    >
      {expanded ? c.map.detail.showLess : `${c.map.detail.showAll} (${total})`}
    </button>
  );
}
