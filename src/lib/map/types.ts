export type MapRegion = "DE" | "DACH";

export type MapVersion = "lennert" | "rico";

export interface RicoLabEntry {
  id: string;
  row_number: number;
  institution: string;
  stadt: string;
  land: string;
  country: "DE" | "CH";
  lat: number;
  lng: number;
  arbeitsgruppe: string;
  leitung: string;
  forschungsschwerpunkt: string;
  fachrichtung: string;
  fachrichtungen: string[];
  studien_link: string;
  moeglichkeiten_fuer_studis: string;
  has_student_opportunities: boolean;
  website: string;
  kontakt_url: string | null;
  kontakt_email: string | null;
  kontakt_privat_im_original: boolean;
  interessant_fuer_psng: string;
  anmerkungen: string;
  quelle: string;
  recherchiert_am: string;
  status: string;
}

export interface RicoDataset {
  meta: {
    source: string;
    total: number;
    de: number;
    ch: number;
  };
  entries: RicoLabEntry[];
}

export type EntityType =
  | "academic_lab"
  | "clinical_trial_site"
  | "forensic_toxicology"
  | "ngo_society"
  | "industry";

export type LocalizedText = {
  de: string;
  en: string;
};

export interface StudentOpportunities {
  available: boolean;
  types: string[];
  note: LocalizedText;
  url?: string;
}

export interface MapLab {
  id: string;
  name: LocalizedText;
  institution: string;
  city: string;
  state: string;
  country: "DE" | "CH";
  lat: number;
  lng: number;
  entity_type: EntityType;
  disciplines: string[];
  substances: string[];
  focus: LocalizedText;
  student_opportunities: StudentOpportunities;
  website_url: string;
  contact_url: string;
  public_email: string | null;
  pi_names: string[];
  rico_listed: boolean;
  verification_status: string;
  researcher_ids: string[];
  trial_ids: string[];
  paper_dois: string[];
}

export interface MapResearcher {
  id: string;
  name: string;
  role: string;
  stage: string;
  inst: string;
  city: string;
  country_current: string;
  in_germany_now: boolean;
  lab_id: string | null;
  substances: string[];
  indications: string[];
  methods: string[];
  n: number;
  cites: number;
  fy: number | null;
  ly: number | null;
  orcid: string;
  profile: string;
  verification_status: string;
}

export interface MapTrial {
  id: string;
  registry: string;
  title: string;
  phase: string;
  study_type: string;
  status: string;
  start: string;
  sponsor: string;
  sponsor_class: string;
  conditions: string;
  interventions: string;
  cities: string[];
  url: string;
  also: string;
  lab_ids: string[];
}

export interface MapPaper {
  doi: string;
  title: string;
  year: number | null;
  journal: string;
  citations: number;
  german_authors: string[];
  substances: string[];
  indications: string[];
  lab_ids: string[];
}

export interface ResearchMapDataset {
  meta: {
    generated: string;
    counts: {
      labs_de: number;
      labs_ch: number;
      labs_total: number;
      researchers_included: number;
      researchers_master_total: number;
      trials_de: number;
      papers_key: number;
      papers_kept_total: number;
    };
  };
  labs: MapLab[];
  researchers: MapResearcher[];
  trials: MapTrial[];
  papers: MapPaper[];
}

export type GeoCountryCode =
  | "DE"
  | "CH"
  | "AT"
  | "FR"
  | "NL"
  | "BE"
  | "LU"
  | "DK"
  | "PL"
  | "CZ";

export interface GeoFeature {
  type: "Feature";
  properties: {
    name: string;
    code: string;
    country: GeoCountryCode;
  };
  geometry: {
    type: "Polygon" | "MultiPolygon";
    coordinates: number[][][] | number[][][][];
  };
}

export interface GeoCollection {
  type: "FeatureCollection";
  features: GeoFeature[];
}

export interface CityCluster {
  key: string;
  city: string;
  country: "DE" | "CH";
  lat: number;
  lng: number;
  labs: MapLab[];
  hasTrials: boolean;
  hasStudentOpps: boolean;
  isForensicOnly: boolean;
}
