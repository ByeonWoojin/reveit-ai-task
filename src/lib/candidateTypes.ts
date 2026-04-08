export type CandidateInput = {
  name?: string;
  input?: string;
  summary?: string;
  tags?: string[];
  source?: string;
};

export type TextCandidate = CandidateInput & {
  rawInput: string;
  sourceType: 'text';
};

export type OfficialBrand = 'Samsung' | 'LG';
export type SpecConfidenceLevel = 'high' | 'low' | 'none';

export type OfficialProductCandidate = {
  input?: string;
  source?: string;
  rawInput: string;
  sourceType: 'official_url';
  brand: OfficialBrand;
  name: string;
  modelName: string | null;
  url: string;
  imageUrl: string | null;
  priceText: string | null;
  ratingText: string | null;
  reviewCountText: string | null;
  capacityText: string | null;
  energyGradeText: string | null;
  typeText: string | null;
  noiseText: string | null;
  sizeText: string | null;
  summary: string | null;
  features: string[];
  specsText: string | null;
  specConfidence: {
    modelName: SpecConfidenceLevel;
    capacity: SpecConfidenceLevel;
    energyGrade: SpecConfidenceLevel;
    type: SpecConfidenceLevel;
    noise: SpecConfidenceLevel;
    size: SpecConfidenceLevel;
  };
};

export type CandidateErrorCode =
  | 'UNSUPPORTED_DOMAIN'
  | 'EXTRACTION_FAILED'
  | 'INVALID_PRODUCT_DATA'
  | 'INVALID_INPUT';

export type CandidateErrorItem = {
  input?: string;
  name?: string;
  source?: string;
  rawInput: string;
  sourceType: 'candidate_error';
  ok: false;
  code: CandidateErrorCode;
  message: string;
  domain?: string | null;
};

export type EnrichedCandidate = TextCandidate | OfficialProductCandidate | CandidateErrorItem | CandidateInput;

export type CandidateSummary = {
  label: string;
  brand?: string;
  priceText?: string;
  keySpecs: Array<{
    label: string;
    value: string;
  }>;
};

export function isCandidateInput(value: unknown): value is CandidateInput {
  return value !== null && typeof value === 'object';
}
