import type {
  CityCluster,
  MapLab,
  MapPaper,
  MapRegion,
  MapResearcher,
  MapTrial,
  ResearchMapDataset,
} from "./types";

export interface MapFilterState {
  region: MapRegion;
  includeForensic: boolean;
  studentOnly: boolean;
  studentType: string | null;
  discipline: string | null;
  substance: string | null;
  entityType: string | null;
  query: string;
  selectedCity: string | null;
}

export const DEFAULT_FILTERS: MapFilterState = {
  region: "DE",
  includeForensic: false,
  studentOnly: false,
  studentType: null,
  discipline: null,
  substance: null,
  entityType: null,
  query: "",
  selectedCity: null,
};

export function cityKey(city: string, country: string): string {
  return `${city}::${country}`;
}

export function extractFilterOptions(dataset: ResearchMapDataset) {
  const substanceCounts = new Map<string, number>();
  const disciplineSet = new Set<string>();
  const studentTypeSet = new Set<string>();

  for (const lab of dataset.labs) {
    for (const d of lab.disciplines) disciplineSet.add(d);
    for (const s of lab.substances) {
      substanceCounts.set(s, (substanceCounts.get(s) ?? 0) + 1);
    }
    for (const st of lab.student_opportunities.types) {
      if (st && st !== "unknown") studentTypeSet.add(st);
    }
  }

  const substances = [...substanceCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name]) => name);

  return {
    disciplines: [...disciplineSet],
    substances,
    studentTypes: [...studentTypeSet],
  };
}

export function labMatchesFilters(
  lab: MapLab,
  filters: MapFilterState,
  researcherById: Map<string, MapResearcher>,
  trialById: Map<string, MapTrial>,
  ignoreCity = false,
): boolean {
  if (filters.region === "DE" && lab.country !== "DE") return false;

  if (!filters.includeForensic && filters.entityType !== "forensic_toxicology" && lab.entity_type === "forensic_toxicology") {
    return false;
  }

  if (filters.entityType && lab.entity_type !== filters.entityType) return false;

  if (filters.studentOnly || filters.studentType) {
    if (!lab.student_opportunities.available) return false;
    if (filters.studentType && !lab.student_opportunities.types.includes(filters.studentType)) {
      return false;
    }
  }

  if (filters.discipline && !lab.disciplines.includes(filters.discipline)) return false;
  if (filters.substance && !lab.substances.includes(filters.substance)) return false;

  if (!ignoreCity && filters.selectedCity && cityKey(lab.city, lab.country) !== filters.selectedCity) {
    return false;
  }

  const q = filters.query.trim().toLowerCase();
  if (q) {
    const researcherNames = lab.researcher_ids
      .map((id) => researcherById.get(id)?.name ?? "")
      .join(" ");
    const trialText = lab.trial_ids
      .map((id) => {
        const t = trialById.get(id);
        return t ? `${t.id} ${t.title} ${t.interventions} ${t.conditions}` : id;
      })
      .join(" ");

    const haystack = [
      lab.name.de,
      lab.name.en,
      lab.institution,
      lab.city,
      lab.state,
      lab.focus.de,
      lab.focus.en,
      lab.student_opportunities.note.de,
      lab.student_opportunities.note.en,
      lab.pi_names.join(" "),
      lab.substances.join(" "),
      lab.disciplines.join(" "),
      researcherNames,
      trialText,
    ]
      .join(" ")
      .toLowerCase();

    if (!haystack.includes(q)) return false;
  }

  return true;
}

export interface FilteredMapResult {
  /** Labs passing all non-city filters (used to render city pins on the map). */
  mapLabs: MapLab[];
  /** Labs passing all filters including selectedCity (used for list panel). */
  labs: MapLab[];
  clusters: CityCluster[];
  researchers: MapResearcher[];
  trials: MapTrial[];
  papers: MapPaper[];
}

export function applyMapFilters(dataset: ResearchMapDataset, filters: MapFilterState): FilteredMapResult {
  const researcherById = new Map(dataset.researchers.map((r) => [r.id, r]));
  const trialById = new Map(dataset.trials.map((t) => [t.id, t]));

  const mapLabs = dataset.labs.filter((lab) =>
    labMatchesFilters(lab, filters, researcherById, trialById, true),
  );

  // Build clusters from mapLabs so clicking a pin works cleanly while keeping siblings visible
  const clusterMap = new Map<string, MapLab[]>();
  for (const lab of mapLabs) {
    const key = cityKey(lab.city, lab.country);
    const list = clusterMap.get(key) ?? [];
    list.push(lab);
    clusterMap.set(key, list);
  }

  const clusters: CityCluster[] = [...clusterMap.entries()].map(([key, group]) => {
    const lat = group.reduce((sum, l) => sum + l.lat, 0) / group.length;
    const lng = group.reduce((sum, l) => sum + l.lng, 0) / group.length;
    return {
      key,
      city: group[0].city,
      country: group[0].country,
      lat,
      lng,
      labs: group,
      hasTrials: group.some((l) => l.trial_ids.length > 0),
      hasStudentOpps: group.some((l) => l.student_opportunities.available),
      isForensicOnly: group.every((l) => l.entity_type === "forensic_toxicology"),
    };
  });

  // Order labs: Rico-curated + active trials + student-available + researchers count
  const sortLabs = (a: MapLab, b: MapLab) => {
    const score = (l: MapLab) =>
      (l.rico_listed ? 4 : 0) +
      (l.trial_ids.length > 0 ? 3 : 0) +
      (l.student_opportunities.available ? 2 : 0) +
      Math.min(l.researcher_ids.length, 30) / 30;
    return score(b) - score(a) || a.city.localeCompare(b.city);
  };

  const labs = (
    filters.selectedCity
      ? mapLabs.filter((l) => cityKey(l.city, l.country) === filters.selectedCity)
      : [...mapLabs]
  ).sort(sortLabs);

  const activeLabIds = new Set(labs.map((l) => l.id));
  const mapLabIds = new Set(mapLabs.map((l) => l.id));
  const q = filters.query.trim().toLowerCase();
  const hasFacetFilter =
    Boolean(filters.studentOnly) ||
    Boolean(filters.studentType) ||
    Boolean(filters.discipline) ||
    Boolean(filters.entityType) ||
    Boolean(filters.selectedCity);

  const researchers = dataset.researchers
    .filter((r) => {
      if (r.lab_id) {
        if (!activeLabIds.has(r.lab_id)) return false;
      } else {
        if (hasFacetFilter) return false;
        if (filters.region === "DE" && !r.in_germany_now) return false;
        if (filters.substance && !r.substances.includes(filters.substance)) return false;
        if (q) {
          const hay = `${r.name} ${r.inst} ${r.city} ${r.substances.join(" ")} ${r.methods.join(" ")}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
      }
      return true;
    })
    .sort((a, b) => (b.in_germany_now ? 1 : 0) - (a.in_germany_now ? 1 : 0) || b.cites - a.cites);

  const trials = dataset.trials.filter((t) => {
    const linked = t.lab_ids.filter((id) => activeLabIds.has(id));
    if (linked.length === 0) {
      if (hasFacetFilter || filters.substance || q) {
        // Check if query or substance directly matches trial when city is selected only via cities array
        if (filters.selectedCity) return false;
        const anyMapLinked = t.lab_ids.some((id) => mapLabIds.has(id));
        if (!anyMapLinked && filters.entityType) return false;
        if (filters.substance && !`${t.interventions} ${t.title}`.toLowerCase().includes(filters.substance.toLowerCase())) {
          return false;
        }
        if (q && !`${t.id} ${t.title} ${t.sponsor} ${t.interventions} ${t.cities.join(" ")}`.toLowerCase().includes(q)) {
          return false;
        }
        return !hasFacetFilter;
      }
      return true;
    }
    return true;
  });

  const papers = dataset.papers
    .filter((p) => {
      const linked = p.lab_ids.some((id) => activeLabIds.has(id));
      if (hasFacetFilter || filters.selectedCity) {
        if (!linked) return false;
      } else if (p.lab_ids.length > 0 && !linked) {
        return false;
      }
      if (filters.substance && !p.substances.includes(filters.substance)) return false;
      if (q) {
        const hay = `${p.title} ${p.journal} ${p.german_authors.join(" ")} ${p.doi}`.toLowerCase();
        if (!hay.includes(q) && !linked) return false;
      }
      return true;
    })
    .sort((a, b) => (b.citations ?? 0) - (a.citations ?? 0) || (b.year ?? 0) - (a.year ?? 0));

  return {
    mapLabs,
    labs,
    clusters,
    researchers,
    trials,
    papers,
  };
}
