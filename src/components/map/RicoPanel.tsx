import { ArrowLeft, BookOpen, ExternalLink, Globe, GraduationCap, Mail, X } from "lucide-react";
import { useCopy } from "@/i18n/copy";
import type { RicoLabEntry } from "@/lib/map/types";

interface RicoPanelProps {
  entries: RicoLabEntry[];
  allEntriesById: Map<string, RicoLabEntry>;
  selectedCity: string | null;
  selectedEntryId: string | null;
  onSelectEntry: (id: string | null) => void;
  onClearCity: () => void;
  onResetFilters: () => void;
}

export function RicoPanel({
  entries,
  allEntriesById,
  selectedCity,
  selectedEntryId,
  onSelectEntry,
  onClearCity,
  onResetFilters,
}: RicoPanelProps) {
  const c = useCopy();
  const v = c.map.versions;
  const selected = selectedEntryId ? (allEntriesById.get(selectedEntryId) ?? null) : null;

  if (selected) {
    const title = selected.arbeitsgruppe || selected.institution;
    return (
      <div className="rounded-2xl border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5">
          <button
            type="button"
            onClick={() => onSelectEntry(null)}
            className="inline-flex items-center gap-1.5 font-heading text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {c.map.detail.back}
          </button>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="chip">
              {selected.stadt}, {selected.land}
            </span>
            {selected.status && <span className="chip">{selected.status}</span>}
            <span className="chip">
              {v.rowLabel} {selected.row_number}
            </span>
          </div>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          <div>
            <h2 className="font-heading text-xl font-bold leading-snug text-foreground sm:text-2xl">
              {title}
            </h2>
            {selected.arbeitsgruppe && (
              <p className="mt-1 font-heading text-sm font-medium text-muted-foreground">
                {selected.institution}
              </p>
            )}
          </div>

          {selected.leitung && (
            <div>
              <h3 className="mb-1 font-heading text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {v.lead}
              </h3>
              <p className="text-sm text-foreground">{selected.leitung}</p>
            </div>
          )}

          {selected.forschungsschwerpunkt && (
            <div>
              <h3 className="mb-1 font-heading text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {v.focus}
              </h3>
              <p className="text-reading whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                {selected.forschungsschwerpunkt}
              </p>
            </div>
          )}

          {selected.fachrichtung && (
            <div>
              <h3 className="mb-1.5 font-heading text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {v.discipline}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {selected.fachrichtungen.map((f) => (
                  <span key={f} className="chip">
                    {f}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-border bg-secondary/70 p-4">
            <h3 className="inline-flex items-center gap-2 font-heading text-sm font-semibold text-foreground">
              <GraduationCap className="h-4 w-4 text-primary" aria-hidden="true" />
              {v.studentOpps}
            </h3>
            <p className="text-reading mt-2 text-sm leading-relaxed text-foreground/85">
              {selected.moeglichkeiten_fuer_studis || "-"}
            </p>
          </div>

          {selected.anmerkungen && (
            <div className="border-t border-border pt-4">
              <h3 className="mb-1 font-heading text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {v.notes}
              </h3>
              <p className="text-reading text-sm leading-relaxed text-foreground/85">
                {selected.anmerkungen}
              </p>
            </div>
          )}

          <div className="space-y-2 border-t border-border pt-4">
            <h3 className="font-heading text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {c.map.detail.linksTitle}
            </h3>
            <div className="flex flex-wrap gap-4 text-xs">
              {selected.website && (
                <a
                  href={selected.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-heading font-semibold text-primary underline underline-offset-4 hover:no-underline"
                >
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  {v.website}
                </a>
              )}
              {selected.studien_link && (
                <a
                  href={selected.studien_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-heading font-semibold text-primary underline underline-offset-4 hover:no-underline"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  {v.studiesLink}
                </a>
              )}
              {selected.kontakt_url && (
                <a
                  href={selected.kontakt_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-heading font-semibold text-primary underline underline-offset-4 hover:no-underline"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  {v.contact}
                </a>
              )}
              {selected.kontakt_email && (
                <a
                  href={`mailto:${selected.kontakt_email}`}
                  className="inline-flex items-center gap-1.5 font-heading font-semibold text-primary underline underline-offset-4 hover:no-underline"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  {selected.kontakt_email}
                </a>
              )}
            </div>
            {selected.kontakt_privat_im_original && (
              <p className="text-xs text-muted-foreground">{v.privateEmailNote}</p>
            )}
          </div>

          <dl className="grid grid-cols-2 gap-3 border-t border-border pt-4 text-xs sm:grid-cols-3">
            <div>
              <dt className="font-heading font-semibold text-muted-foreground">{v.source}</dt>
              <dd className="mt-0.5 text-foreground">{selected.quelle || "-"}</dd>
            </div>
            <div>
              <dt className="font-heading font-semibold text-muted-foreground">{v.researchedOn}</dt>
              <dd className="mt-0.5 tabular-nums text-foreground">{selected.recherchiert_am || "-"}</dd>
            </div>
            <div>
              <dt className="font-heading font-semibold text-muted-foreground">{v.psngInterest}</dt>
              <dd className="mt-0.5 text-foreground">{selected.interessant_fuer_psng || "-"}</dd>
            </div>
          </dl>
        </div>
      </div>
    );
  }

  const activeCityName = selectedCity ? selectedCity.split("::")[0] : null;

  return (
    <div className="rounded-2xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3.5">
        <span className="font-heading text-sm font-semibold text-foreground">
          {v.rico} ({entries.length} {v.entriesCount})
        </span>
        {activeCityName && (
          <button
            type="button"
            onClick={onClearCity}
            className="inline-flex items-center gap-1 font-heading text-xs font-semibold text-primary underline-offset-4 hover:underline"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            {c.map.mapCanvas.cityPrefix}: {activeCityName}
          </button>
        )}
      </div>

      <div className="max-h-[620px] overflow-y-auto p-4 sm:p-5">
        {entries.length === 0 ? (
          <div className="py-12 text-center">
            <h3 className="font-heading text-base font-semibold text-foreground">
              {c.map.list.emptyTitle}
            </h3>
            <p className="text-reading mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              {c.map.list.emptyBody}
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-4 inline-flex min-h-10 items-center justify-center rounded-lg bg-primary px-4 py-2 font-heading text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              {c.map.filters.reset}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => {
              const title = entry.arbeitsgruppe || entry.institution;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => onSelectEntry(entry.id)}
                  className="block w-full rounded-xl border border-border bg-background p-4 text-left transition-shadow hover:border-primary/40 hover:shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-heading text-xs font-semibold text-muted-foreground">
                      {entry.stadt}, {entry.land}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {entry.has_student_opportunities && (
                        <span className="chip-accent text-[11px]">
                          {entry.moeglichkeiten_fuer_studis}
                        </span>
                      )}
                      {entry.fachrichtung && (
                        <span className="chip text-[11px]">{entry.fachrichtung}</span>
                      )}
                    </div>
                  </div>

                  <h3 className="mt-1.5 font-heading text-base font-semibold leading-snug text-foreground">
                    {title}
                  </h3>
                  {entry.arbeitsgruppe && (
                    <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                      {entry.institution}
                    </p>
                  )}

                  {entry.forschungsschwerpunkt && (
                    <p className="text-reading mt-2 line-clamp-2 text-sm leading-relaxed text-foreground/80">
                      {entry.forschungsschwerpunkt}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    {entry.leitung && <span>{v.lead}: {entry.leitung}</span>}
                    {entry.status && <span>{entry.status}</span>}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
