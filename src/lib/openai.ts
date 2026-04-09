import type { CandidateErrorItem, EnrichedCandidate, OfficialProductCandidate, TextCandidate } from './candidateTypes';
import { selectDistinctReasons } from './reasons';
import { cleanProductName } from './displayName';

type UserProfile = {
  category?: string;
  categoryLabel?: string;
  householdSize?: string;
  householdLabel?: string;
  housingType?: string;
  housingLabel?: string;
  priorities?: string[];
  budget?: number | null;
  hasCandidate?: boolean;
};

type SupportedCategory = 'washer_dryer' | 'fridge' | 'tv' | 'robot_vacuum' | 'air_conditioner';
type ComparisonMode = 'single' | 'dual' | 'multi';
type AddonType = '설치 보조' | '유지관리' | '성능 보완' | '수납 보완' | '청소 보완' | '연결 보조';

type ComparisonValue = {
  candidateId: string;
  value: string;
};

export type ComparisonRow = {
  label: string;
  values: ComparisonValue[];
};

export type AnalyzedCandidateCard = {
  candidateId: string;
  brand: string;
  name: string;
  displayName: string;
  modelName: string;
  priceText: string;
  shortSummary: string;
  scoreSummary: string;
  selected: boolean;
  input?: string;
  url?: string;
  fitExplanation?: string;
  pros?: string[];
  cons?: string[];
};

type BaseNormalizedCandidate = {
  category: SupportedCategory;
  candidateId: string;
  inputIndex: number;
  sourceType: 'official_url' | 'text';
  input?: string;
  url?: string;
  brand: string;
  name: string;
  modelName: string;
  priceText: string;
  energyGradeText: string;
  sizeText: string;
  specsText: string;
  features: string[];
  priceNumber: number | null;
  energyGradeNumber: number | null;
  installWidth: number | null;
  installDepth: number | null;
  installHeight: number | null;
};

type WasherDryerCandidate = BaseNormalizedCandidate & {
  category: 'washer_dryer';
  capacityKg: number | null;
  laundryType: '드럼' | '통돌이' | '건조기' | '일반';
  noiseText: string;
  vibrationFeature: boolean;
};

type FridgeCandidate = BaseNormalizedCandidate & {
  category: 'fridge';
  capacityL: number | null;
  fridgeType: '양문형' | '4도어' | '상냉장고' | '일반형' | '확인 불가';
  doorFeature: string;
  coolingFeature: string;
};

type TvCandidate = BaseNormalizedCandidate & {
  category: 'tv';
  sizeInch: number | null;
  resolution: 'FHD' | 'UHD' | '4K' | '8K' | '확인 불가';
  panelType: 'OLED' | 'QLED' | 'LED' | '확인 불가';
  refreshRate: number | null;
  smartFeature: string;
  hdmiPorts: number | null;
  soundFeature: string;
};

type RobotVacuumCandidate = BaseNormalizedCandidate & {
  category: 'robot_vacuum';
  suctionPower: number | null;
  batteryTime: number | null;
  mappingType: 'Lidar' | 'Camera' | 'None';
  mopFeature: boolean | null;
  dustStation: boolean | null;
  noiseText: string;
  thresholdHeight: number | null;
  cliffSensor: boolean | null;
};

type AirConditionerCandidate = BaseNormalizedCandidate & {
  category: 'air_conditioner';
  coolingCapacity: number | null;
  airConditionerType: '스탠드' | '벽걸이' | '멀티' | '확인 불가';
  inverter: boolean | null;
  coverageArea: number | null;
  installType: string;
};

type NormalizedCandidate =
  | WasherDryerCandidate
  | FridgeCandidate
  | TvCandidate
  | RobotVacuumCandidate
  | AirConditionerCandidate;

type ScoredCandidate = {
  candidate: NormalizedCandidate;
  totalScore: number;
  coreScore: number;
  energyScore: number;
  budgetScore: number;
  priorityScore: number;
  environmentScore: number;
  penaltyScore: number;
  hardFiltered: boolean;
  hasCriticalData: boolean;
  summaryReason: string;
  environmentNotes: string[];
};

export type AnalysisResult = {
  recommendedCandidateId?: string | null;
  decision_status: 'SUCCESS' | 'INSUFFICIENT_DATA';
  badge: {
    label: '추천' | '조건부 추천';
    type: 'primary' | 'caution';
  };
  summary: {
    name: string;
    headline: string;
    reasons: string[];
    recommendedReason?: string;
    comparisonSummary?: string;
  };
  cta: {
    decisionConfidence: string;
  };
  detail: {
    comparisonMode: ComparisonMode;
    comparisonTable: ComparisonRow[];
    pros: string[];
    cons: string[];
  };
  addons: Array<{
    name: string;
    reason: string;
    type: AddonType;
  }>;
  analyzedCandidates: AnalyzedCandidateCard[];
  meta?: {
    aiUsed: boolean;
    aiStatus: 'success' | 'skipped_no_key' | 'fallback_rule_based' | 'error';
    aiModel: string | null;
  };
};

export type AnalyzeApiResponse = AnalysisResult & {
  failedItems: CandidateErrorItem[];
};

export type RuleAnalysisCandidateContext = {
  candidateId: string;
  brand: string;
  name: string;
  displayName: string;
  modelName: string;
  priceText: string;
  shortSummary: string;
  scoreSummary: string;
  environmentNotes: string[];
  interpretation: {
    label: string;
    summary: string;
    pros: string[];
    cons: string[];
  };
  scores: {
    totalScore: number;
    coreScore: number;
    energyScore: number;
    budgetScore: number;
    priorityScore: number;
    environmentScore: number;
    penaltyScore: number;
    hardFiltered: boolean;
    hasCriticalData: boolean;
  };
  normalizedSpecs: Record<string, string | number | boolean | null>;
};

export type RuleAnalysisContext = {
  userProfile: UserProfile;
  category: SupportedCategory | null;
  comparisonMode: ComparisonMode;
  comparisonTable: ComparisonRow[];
  selectedId: string | null;
  candidates: RuleAnalysisCandidateContext[];
};

type AddonDefinition = { name: string; type: AddonType };

type InterpretationBlock = {
  label: string;
  summary: string;
  pros: string[];
  cons: string[];
};

const ADDON_CATALOG: Record<SupportedCategory, AddonDefinition[]> = {
  washer_dryer: [
    { name: '진동 방지 패드', type: '설치 보조' },
    { name: '세탁조 클리너', type: '유지관리' },
    { name: '세제 디스펜서', type: '수납 보완' },
    { name: '건조기 시트', type: '성능 보완' },
    { name: '배수 호스', type: '연결 보조' }
  ],
  fridge: [
    { name: '밀폐용기 세트', type: '수납 보완' },
    { name: '탈취제', type: '유지관리' },
    { name: '수납 트레이', type: '수납 보완' },
    { name: '도어 정리함', type: '수납 보완' },
    { name: '패킹 클리너', type: '유지관리' }
  ],
  tv: [
    { name: '사운드바', type: '성능 보완' },
    { name: '벽걸이 브라켓', type: '설치 보조' },
    { name: 'HDMI 2.1 케이블', type: '연결 보조' },
    { name: '셋탑 정리함', type: '수납 보완' },
    { name: '눈부심 방지 필름', type: '성능 보완' }
  ],
  robot_vacuum: [
    { name: '교체용 브러시', type: '유지관리' },
    { name: '물걸레 패드', type: '청소 보완' },
    { name: '먼지봉투', type: '유지관리' },
    { name: '바닥 정리 매트', type: '설치 보조' },
    { name: '진입 금지 테이프', type: '설치 보조' }
  ],
  air_conditioner: [
    { name: '실외기 커버', type: '설치 보조' },
    { name: '배수 호스 키트', type: '연결 보조' },
    { name: '전용 멀티탭', type: '연결 보조' },
    { name: '공기청정 필터', type: '유지관리' },
    { name: '서큘레이터', type: '성능 보완' }
  ]
};

function ensureText(value: unknown, fallback = '확인 불가'): string {
  if (typeof value !== 'string') return fallback;
  const normalized = value.replace(/\s+/g, ' ').trim();
  return normalized || fallback;
}

function normalizeUserProfile(profile: unknown): UserProfile {
  if (!profile || typeof profile !== 'object') return {};
  return profile as UserProfile;
}

function supportsCategory(category: string | undefined): category is SupportedCategory {
  return (
    category === 'washer_dryer' ||
    category === 'fridge' ||
    category === 'tv' ||
    category === 'robot_vacuum' ||
    category === 'air_conditioner'
  );
}

function isOfficialProductCandidate(candidate: EnrichedCandidate): candidate is OfficialProductCandidate {
  return candidate !== null && typeof candidate === 'object' && 'sourceType' in candidate && candidate.sourceType === 'official_url';
}

function isTextCandidate(candidate: EnrichedCandidate): candidate is TextCandidate {
  return candidate !== null && typeof candidate === 'object' && 'sourceType' in candidate && candidate.sourceType === 'text';
}

function parsePriceNumber(value: string): number | null {
  const numeric = Number(value.replace(/[^0-9]/g, ''));
  return Number.isFinite(numeric) && numeric > 0 ? numeric : null;
}

function parseEnergyGradeNumber(value: string): number | null {
  const matched = value.match(/([1-5])\s*등급/);
  return matched ? Number(matched[1]) : null;
}

function parseDimensionNumbers(value: string): { width: number | null; depth: number | null; height: number | null } {
  const matched =
    value.match(/(\d{2,4})\s?(?:x|X|×)\s?(\d{2,4})\s?(?:x|X|×)\s?(\d{2,4})\s?(?:mm|cm)/i) ||
    value.match(/폭\s*(\d{2,4}).{0,12}?깊이\s*(\d{2,4}).{0,12}?높이\s*(\d{2,4})/i) ||
    value.match(/가로\s*(\d{2,4}).{0,12}?세로\s*(\d{2,4}).{0,12}?(?:높이|두께)\s*(\d{2,4})/i);

  if (!matched) {
    return { width: null, depth: null, height: null };
  }

  return {
    width: Number(matched[1]) || null,
    depth: Number(matched[2]) || null,
    height: Number(matched[3]) || null
  };
}

function parseNumberByRegex(value: string, regex: RegExp): number | null {
  const matched = value.match(regex);
  if (!matched) return null;
  const numeric = Number(matched[1]);
  return Number.isFinite(numeric) ? numeric : null;
}

function pickFirstRegex(value: string, patterns: RegExp[]): string | null {
  for (const pattern of patterns) {
    const matched = value.match(pattern);
    if (matched?.[1]) return matched[1];
  }
  return null;
}

function buildSearchText(candidate: OfficialProductCandidate | TextCandidate): string {
  const brand = 'brand' in candidate ? candidate.brand : '';
  const specsText = 'specsText' in candidate ? ensureText(candidate.specsText, '') : '';
  const summary = 'summary' in candidate ? ensureText(candidate.summary, '') : '';
  const features = 'features' in candidate && Array.isArray(candidate.features) ? candidate.features.join(' ') : '';
  const typeText = 'typeText' in candidate ? ensureText(candidate.typeText, '') : '';
  const noiseText = 'noiseText' in candidate ? ensureText(candidate.noiseText, '') : '';
  const sizeText = 'sizeText' in candidate ? ensureText(candidate.sizeText, '') : '';
  const energy = 'energyGradeText' in candidate ? ensureText(candidate.energyGradeText, '') : '';
  const capacity = 'capacityText' in candidate ? ensureText(candidate.capacityText, '') : '';
  return [brand, candidate.name, specsText, summary, features, typeText, noiseText, sizeText, energy, capacity].filter(Boolean).join(' ');
}

function buildBaseNormalizedCandidate(
  category: SupportedCategory,
  candidate: OfficialProductCandidate | TextCandidate,
  index: number
): BaseNormalizedCandidate {
  const priceText = isOfficialProductCandidate(candidate) ? ensureText(candidate.priceText) : '확인 불가';
  const energyGradeText = isOfficialProductCandidate(candidate) ? ensureText(candidate.energyGradeText) : '확인 불가';
  const sizeText = isOfficialProductCandidate(candidate) ? ensureText(candidate.sizeText) : '확인 불가';
  const specsText = isOfficialProductCandidate(candidate) ? ensureText(candidate.specsText) : ensureText(candidate.summary);
  const features =
    'features' in candidate && Array.isArray(candidate.features)
      ? candidate.features.map((item) => ensureText(item, '')).filter(Boolean)
      : [];
  const dimensions = parseDimensionNumbers(`${sizeText} ${specsText}`);

  return {
    category,
    candidateId: `cand_${index + 1}`,
    inputIndex: index,
    sourceType: candidate.sourceType,
    input: candidate.input,
    url: 'url' in candidate ? candidate.url : candidate.input,
    brand: ensureText('brand' in candidate ? candidate.brand : '공식 후보', '공식 후보'),
    name: ensureText(candidate.name),
    modelName: ensureText('modelName' in candidate ? candidate.modelName : null),
    priceText,
    energyGradeText,
    sizeText,
    specsText,
    features,
    priceNumber: parsePriceNumber(priceText),
    energyGradeNumber: parseEnergyGradeNumber(energyGradeText),
    installWidth: dimensions.width,
    installDepth: dimensions.depth,
    installHeight: dimensions.height
  };
}

function normalizeWasherDryerCandidate(candidate: OfficialProductCandidate | TextCandidate, index: number): WasherDryerCandidate {
  const base = buildBaseNormalizedCandidate('washer_dryer', candidate, index);
  const search = buildSearchText(candidate);
  const capacityKg =
    parseNumberByRegex(search, /(\d{1,2}(?:\.\d+)?)\s?kg/i) ?? parseNumberByRegex(search, /용량\s*(\d{1,2}(?:\.\d+)?)/i);
  const laundryType = search.includes('건조기')
    ? '건조기'
    : search.includes('드럼')
      ? '드럼'
      : search.includes('통돌이')
        ? '통돌이'
        : '일반';

  return {
    ...base,
    category: 'washer_dryer',
    capacityKg,
    laundryType,
    noiseText: isOfficialProductCandidate(candidate) ? ensureText(candidate.noiseText) : '확인 불가',
    vibrationFeature: /(진동|저진동|댐퍼|ai dd|저소음)/i.test(search)
  };
}

function normalizeFridgeCandidate(candidate: OfficialProductCandidate | TextCandidate, index: number): FridgeCandidate {
  const base = buildBaseNormalizedCandidate('fridge', candidate, index);
  const search = buildSearchText(candidate);
  const fridgeType = search.includes('4도어')
    ? '4도어'
    : search.includes('양문형')
      ? '양문형'
      : search.includes('상냉장')
        ? '상냉장고'
        : search
          ? '일반형'
          : '확인 불가';

  return {
    ...base,
    category: 'fridge',
    capacityL: parseNumberByRegex(search, /(\d{3,4}(?:\.\d+)?)\s?l/i),
    fridgeType,
    doorFeature: pickFirstRegex(search, [/(매직스페이스)/i, /(키친핏)/i, /(오토오픈도어)/i]) ?? '확인 불가',
    coolingFeature: pickFirstRegex(search, [/(메탈쿨링)/i, /(도어쿨링)/i, /(리니어쿨링)/i, /(멀티냉각)/i]) ?? '확인 불가'
  };
}

function normalizeTvCandidate(candidate: OfficialProductCandidate | TextCandidate, index: number): TvCandidate {
  const base = buildBaseNormalizedCandidate('tv', candidate, index);
  const search = buildSearchText(candidate);
  const resolution = search.match(/\b8k\b/i)
    ? '8K'
    : search.match(/\b4k\b/i)
      ? '4K'
      : search.match(/\buhd\b/i)
        ? 'UHD'
        : search.match(/\bfhd\b/i)
          ? 'FHD'
          : '확인 불가';
  const panelType = search.match(/\boled\b/i)
    ? 'OLED'
    : search.match(/\bqled\b/i)
      ? 'QLED'
      : search.match(/\bled\b/i)
        ? 'LED'
        : '확인 불가';

  return {
    ...base,
    category: 'tv',
    sizeInch: parseNumberByRegex(search, /(\d{2,3})\s?(?:형|inch|인치)/i),
    resolution,
    panelType,
    refreshRate: parseNumberByRegex(search, /(\d{2,3})\s?hz/i),
    smartFeature: /(타이젠|webos|스마트tv|넷플릭스|유튜브)/i.test(search) ? '지원' : '확인 불가',
    hdmiPorts: parseNumberByRegex(search, /hdmi\s*(\d)/i) ?? parseNumberByRegex(search, /(\d)\s*개의?\s*hdmi/i),
    soundFeature: pickFirstRegex(search, [/(돌비 애트모스)/i, /(돌비 비전)/i, /(ai 사운드)/i, /(서라운드)/i]) ?? '확인 불가'
  };
}

function normalizeRobotVacuumCandidate(candidate: OfficialProductCandidate | TextCandidate, index: number): RobotVacuumCandidate {
  const base = buildBaseNormalizedCandidate('robot_vacuum', candidate, index);
  const search = buildSearchText(candidate);
  const mappingType = /(lidar|라이다)/i.test(search) ? 'Lidar' : /(camera|카메라)/i.test(search) ? 'Camera' : 'None';
  return {
    ...base,
    category: 'robot_vacuum',
    suctionPower: parseNumberByRegex(search, /(\d{3,5})\s?(?:pa|PA)/),
    batteryTime: parseNumberByRegex(search, /(\d{2,3})\s?(?:분|minute|min)/i),
    mappingType,
    mopFeature: /(물걸레|mop)/i.test(search) ? true : /(미지원|없음)/i.test(search) ? false : null,
    dustStation: /(자동 비움|자동비움|먼지통 비움|dust station)/i.test(search) ? true : /(미지원|없음)/i.test(search) ? false : null,
    noiseText: isOfficialProductCandidate(candidate) ? ensureText(candidate.noiseText) : '확인 불가',
    thresholdHeight: parseNumberByRegex(search, /(\d(?:\.\d+)?)\s?cm\s?(?:문턱|threshold)/i),
    cliffSensor: /(추락 방지|낙하 방지|cliff sensor)/i.test(search) ? true : null
  };
}

function normalizeAirConditionerCandidate(candidate: OfficialProductCandidate | TextCandidate, index: number): AirConditionerCandidate {
  const base = buildBaseNormalizedCandidate('air_conditioner', candidate, index);
  const search = buildSearchText(candidate);
  const airConditionerType = search.includes('멀티')
    ? '멀티'
    : search.includes('스탠드')
      ? '스탠드'
      : search.includes('벽걸이')
        ? '벽걸이'
        : '확인 불가';
  return {
    ...base,
    category: 'air_conditioner',
    coolingCapacity: parseNumberByRegex(search, /(\d{3,5})\s?(?:w|W|kw|KW)/i),
    airConditionerType,
    inverter: /(인버터)/i.test(search) ? true : /(정속형)/i.test(search) ? false : null,
    coverageArea: parseNumberByRegex(search, /(\d{1,3}(?:\.\d+)?)\s?(?:㎡|m2|평형|평)/i),
    installType: pickFirstRegex(search, [/(매립배관)/i, /(일반배관)/i, /(스탠드형 설치)/i, /(벽걸이 설치)/i]) ?? '확인 불가'
  };
}

function normalizeCandidateByCategory(
  category: SupportedCategory,
  candidate: OfficialProductCandidate | TextCandidate,
  index: number
): NormalizedCandidate {
  if (category === 'washer_dryer') return normalizeWasherDryerCandidate(candidate, index);
  if (category === 'fridge') return normalizeFridgeCandidate(candidate, index);
  if (category === 'tv') return normalizeTvCandidate(candidate, index);
  if (category === 'robot_vacuum') return normalizeRobotVacuumCandidate(candidate, index);
  return normalizeAirConditionerCandidate(candidate, index);
}

function scoreEnergy(energyGradeNumber: number | null): number {
  if (energyGradeNumber === 1) return 20;
  if (energyGradeNumber === 2) return 20;
  if (energyGradeNumber === 3) return 10;
  return 0;
}

function scoreBudget(priceNumber: number | null, budget: number | null | undefined): { score: number; hardFiltered: boolean } {
  if (!budget || budget <= 0 || priceNumber === null) return { score: 0, hardFiltered: false };
  if (priceNumber <= budget) return { score: 10, hardFiltered: false };
  const overRatio = (priceNumber - budget) / budget;
  if (overRatio <= 0.1) return { score: 5, hardFiltered: false };
  if (overRatio <= 0.2) return { score: 0, hardFiltered: false };
  return { score: 0, hardFiltered: true };
}

function scoreWasherDryerCapacity(capacityKg: number | null, householdSize: string | undefined): number {
  if (capacityKg === null) return 0;
  if (householdSize === '1' || householdSize === '2') {
    if (capacityKg >= 12 && capacityKg <= 14) return 30;
    if ((capacityKg >= 9 && capacityKg <= 11) || (capacityKg >= 15 && capacityKg <= 17)) return 15;
    return 0;
  }
  if (householdSize === '3') {
    if (capacityKg >= 16 && capacityKg <= 21) return 30;
    if ((capacityKg >= 12 && capacityKg <= 15) || (capacityKg >= 22 && capacityKg <= 24)) return 15;
    return 0;
  }
  if (capacityKg >= 21) return 30;
  if (capacityKg >= 17 && capacityKg <= 20) return 15;
  return 0;
}

function scoreFridgeCapacity(capacityL: number | null, householdSize: string | undefined): number {
  if (capacityL === null) return 0;
  if (householdSize === '1' || householdSize === '2') return capacityL >= 400 && capacityL <= 600 ? 30 : 0;
  if (householdSize === '3') return capacityL >= 600 && capacityL <= 800 ? 30 : 0;
  if (householdSize === '4') return capacityL >= 800 && capacityL <= 870 ? 30 : 0;
  return capacityL >= 870 ? 30 : 0;
}

function getHouseholdLabel(householdSize: string | undefined): string {
  if (householdSize === '1') return '1인 가구';
  if (householdSize === '2') return '2인 가구';
  if (householdSize === '3') return '3인 가구';
  if (householdSize === '4') return '3~4인 가족';
  if (householdSize === '5+') return '대가족';
  return '현재 가구';
}

function interpretFridgeCapacityText(capacityL: number | null, householdSize: string | undefined): InterpretationBlock | null {
  if (capacityL === null) return null;

  if (householdSize === '1' || householdSize === '2') {
    if (capacityL >= 400 && capacityL <= 600) {
      return {
        label: '1~2인 가구 무난',
        summary: `${capacityL}L 기준 ${getHouseholdLabel(householdSize)}가 쓰기에 무난한 용량입니다.`,
        pros: ['자취나 신혼 가구가 주 1~2회 장보는 패턴에도 기본 보관 공간을 확보하기 좋습니다.'],
        cons: ['대용량 장보기나 냉동 식품 비중이 높다면 여유가 크지는 않을 수 있습니다.']
      };
    }
    if (capacityL < 400) {
      return {
        label: '1~2인 가구 빠듯',
        summary: `${capacityL}L 기준 ${getHouseholdLabel(householdSize)}라도 식재료를 자주 쌓아두면 빠듯할 수 있습니다.`,
        pros: ['공간을 적게 차지해 좁은 주방에는 부담이 덜한 편입니다.'],
        cons: ['주말 장보기나 밀프렙 비중이 높으면 냉장·냉동 공간이 금방 찰 수 있습니다.']
      };
    }
    return {
      label: '1~2인 가구 여유',
      summary: `${capacityL}L 기준 ${getHouseholdLabel(householdSize)}에는 여유 있는 편이라 넉넉하게 쓰기 좋습니다.`,
      pros: ['식재료를 한 번에 많이 사두거나 음료 보관이 많은 집에도 대응하기 좋습니다.'],
      cons: ['주방 규모가 작다면 실제 체감은 다소 큰 편일 수 있습니다.']
    };
  }

  if (householdSize === '3') {
    if (capacityL >= 600 && capacityL <= 800) {
      return {
        label: '3인 가구 무난',
        summary: `${capacityL}L 기준 3인 가족이 쓰기에 무난한 용량입니다.`,
        pros: ['가족 단위 식재료와 반찬을 함께 보관하기에 기본 여유가 있는 편입니다.'],
        cons: ['냉동 보관이 많거나 한 번에 많이 장보는 집은 상위 용량이 더 편할 수 있습니다.']
      };
    }
    if (capacityL < 600) {
      return {
        label: '3인 가구 빠듯',
        summary: `${capacityL}L 기준 3인 가족이 쓰기에는 상황에 따라 빠듯할 수 있습니다.`,
        pros: ['제품 외형이 상대적으로 덜 커 공간 부담은 줄일 수 있습니다.'],
        cons: ['식재료를 넉넉히 보관하는 집에는 냉장·냉동 공간이 부족하게 느껴질 수 있습니다.']
      };
    }
    return {
      label: '3인 가구 여유',
      summary: `${capacityL}L 기준 3인 가족에는 꽤 여유 있는 편입니다.`,
      pros: ['장보기 주기가 길거나 음료·냉동 보관이 많은 집에도 대응하기 좋습니다.'],
      cons: ['주방 통로가 좁다면 설치 전 깊이와 문 열림 공간을 함께 봐야 합니다.']
    };
  }

  if (householdSize === '4') {
    if (capacityL >= 800 && capacityL <= 870) {
      return {
        label: '3~4인 가족 무난',
        summary: `${capacityL}L 기준 3~4인 가족이 쓰기에 무난한 용량입니다.`,
        pros: ['가족 단위 장보기와 반찬 보관을 함께 감당하기 좋은 기본 체급입니다.'],
        cons: ['냉동식품 비중이 높거나 대용량 식재료를 자주 보관하면 추가 여유가 아쉬울 수 있습니다.']
      };
    }
    if (capacityL < 800) {
      return {
        label: '3~4인 가족 빠듯',
        summary: `${capacityL}L 기준 3~4인 가족이 쓰기에는 다소 빠듯할 수 있습니다.`,
        pros: ['주방 공간이 크지 않을 때는 부피 부담을 줄이기 쉽습니다.'],
        cons: ['가족 수 대비 식재료를 넉넉히 쌓아두는 집에는 부족하게 느껴질 가능성이 있습니다.']
      };
    }
    return {
      label: '3~4인 가족 여유',
      summary: `${capacityL}L 기준 3~4인 가족에도 여유 있는 편이라 대용량 보관에 유리합니다.`,
      pros: ['대량 장보기나 냉동 보관 비중이 큰 집에도 대응하기 좋습니다.'],
      cons: ['설치 공간이 작다면 제품 깊이와 도어 열림 범위를 꼭 확인해야 합니다.']
    };
  }

  if (capacityL >= 870) {
    return {
      label: '대가족 대응',
      summary: `${capacityL}L 기준 대가족이나 식재료 보관량이 많은 집에 맞는 대용량에 가깝습니다.`,
      pros: ['식재료를 한 번에 많이 사두는 집에도 보관 여유를 확보하기 좋습니다.'],
      cons: ['가구 수가 적다면 공간과 전력 측면에서 과하게 느껴질 수 있습니다.']
    };
  }

  return {
    label: '대가족엔 부족 가능',
    summary: `${capacityL}L 기준 대가족이 쓰기에는 보관 여유가 아쉬울 수 있습니다.`,
    pros: ['중대형 주방이 아니어도 배치 부담은 상대적으로 덜한 편입니다.'],
    cons: ['가족 수가 많고 장보기 양이 큰 집에는 빠듯할 수 있습니다.']
  };
}

function interpretWasherCapacityText(capacityKg: number | null, householdSize: string | undefined): InterpretationBlock | null {
  if (capacityKg === null) return null;

  if (householdSize === '1' || householdSize === '2') {
    if (capacityKg >= 12 && capacityKg <= 14) {
      return {
        label: '1~2인 가구 무난',
        summary: `${capacityKg}kg 기준 ${getHouseholdLabel(householdSize)}가 쓰기에 무난한 세탁 용량입니다.`,
        pros: ['평소 빨래량과 침구 세탁을 함께 돌리기에도 크게 부족하지 않은 편입니다.'],
        cons: ['이불 빨래가 잦지 않다면 다소 크게 느껴질 수 있습니다.']
      };
    }
    if (capacityKg < 12) {
      return {
        label: '1~2인 가구 소형',
        summary: `${capacityKg}kg 기준 ${getHouseholdLabel(householdSize)}에는 맞출 수 있지만 빨래를 몰아서 하면 빠듯할 수 있습니다.`,
        pros: ['설치 공간이 작은 집에는 상대적으로 부담이 적습니다.'],
        cons: ['침구나 수건을 한 번에 많이 돌리는 패턴에는 용량이 작게 느껴질 수 있습니다.']
      };
    }
    return {
      label: '1~2인 가구 여유',
      summary: `${capacityKg}kg 기준 ${getHouseholdLabel(householdSize)}에는 여유 있는 편입니다.`,
      pros: ['빨래를 몰아서 하거나 큰 빨랫감을 함께 돌리기 좋습니다.'],
      cons: ['주거 공간이 작다면 제품 크기와 진동 관리가 더 중요해질 수 있습니다.']
    };
  }

  if (householdSize === '3') {
    if (capacityKg >= 16 && capacityKg <= 21) {
      return {
        label: '3인 가구 무난',
        summary: `${capacityKg}kg 기준 3인 가구가 일상 빨래를 소화하기에 무난한 용량입니다.`,
        pros: ['수건, 의류, 침구 세탁을 번갈아 돌릴 때도 기본 여유가 있습니다.'],
        cons: ['빨래를 자주 몰아서 하거나 대형 이불 비중이 높으면 상위 용량이 더 편할 수 있습니다.']
      };
    }
    if (capacityKg < 16) {
      return {
        label: '3인 가구 빠듯',
        summary: `${capacityKg}kg 기준 3인 가구에는 빨래량에 따라 빠듯할 수 있습니다.`,
        pros: ['제품 체급이 작아 설치 공간 부담은 줄이기 쉽습니다.'],
        cons: ['주말에 한꺼번에 빨래하는 집은 여러 번 나눠 돌려야 할 가능성이 있습니다.']
      };
    }
    return {
      label: '3인 가구 여유',
      summary: `${capacityKg}kg 기준 3인 가구에는 여유 있는 편이라 큰 빨랫감 대응이 수월합니다.`,
      pros: ['이불 빨래나 수건 빨래 비중이 큰 집에도 대응하기 좋습니다.'],
      cons: ['평소 세탁량이 적다면 체급이 크게 느껴질 수 있습니다.']
    };
  }

  if (capacityKg >= 21) {
    return {
      label: '3~4인 이상 대응',
      summary: `${capacityKg}kg 기준 빨래량이 많은 3~4인 가족이나 이불 빨래가 잦은 집에도 대응하기 좋은 편입니다.`,
      pros: ['대용량 세탁과 큰 빨랫감 처리에 유리해 가족 단위 사용에 안정적입니다.'],
      cons: ['가구 수가 적다면 공간과 가격 면에서 과할 수 있습니다.']
    };
  }

  if (capacityKg >= 17) {
    return {
      label: '3~4인 가구 무난',
      summary: `${capacityKg}kg 기준 3~4인 가구가 쓰기에 무난한 용량입니다.`,
      pros: ['일상 빨래를 소화하기에 기본 체급이 확보된 편입니다.'],
      cons: ['침구 세탁 비중이 크면 상위 용량이 더 편할 수 있습니다.']
    };
  }

  return {
    label: '4인 이상엔 빠듯',
    summary: `${capacityKg}kg 기준 가족 수가 많거나 빨래량이 많은 집에는 빠듯할 수 있습니다.`,
    pros: ['제품 체급이 비교적 작아 설치 부담은 덜 수 있습니다.'],
    cons: ['빨래를 몰아서 하는 집에는 여러 번 나눠 돌려야 할 가능성이 큽니다.']
  };
}

function interpretTvSizeText(sizeInch: number | null, housingType: string | undefined): InterpretationBlock | null {
  if (sizeInch === null) return null;

  if (housingType === 'villa' || housingType === 'officetel') {
    if (sizeInch >= 75) {
      return {
        label: '중소형 공간엔 큼',
        summary: `${sizeInch}인치는 오피스텔이나 중소형 거실 기준으로는 다소 크게 느껴질 수 있습니다.`,
        pros: ['영화나 스포츠 중심 사용이라면 화면 몰입감은 확실한 편입니다.'],
        cons: ['시청 거리 확보가 어렵다면 눈에 부담이 가거나 공간 압박이 생길 수 있습니다.']
      };
    }
    if (sizeInch >= 65) {
      return {
        label: '공간 확인 필요',
        summary: `${sizeInch}인치는 오피스텔이나 중소형 거실에서도 가능하지만 배치에 따라 체감이 갈릴 수 있습니다.`,
        pros: ['몰입감과 공간 활용 사이의 균형을 노려볼 수 있는 크기입니다.'],
        cons: ['거실 폭이 짧으면 시청 거리와 가구 배치를 먼저 확인하는 편이 안전합니다.']
      };
    }
    return {
      label: '중소형 공간 무난',
      summary: `${sizeInch}인치는 오피스텔이나 중소형 거실에서도 비교적 무리 없는 크기입니다.`,
      pros: ['시청 거리와 가구 배치 부담을 상대적으로 줄이기 쉽습니다.'],
      cons: ['대화면 몰입감을 중시하면 약간 아쉽게 느껴질 수 있습니다.']
    };
  }

  if (sizeInch >= 75) {
    return {
      label: '대형 거실 적합',
      summary: `${sizeInch}인치는 거실 폭이 어느 정도 나오는 집에서 대화면 체감을 살리기 좋은 크기입니다.`,
      pros: ['영화나 콘솔 게임처럼 몰입감을 중시하는 환경에 유리합니다.'],
      cons: ['가구 배치가 빡빡한 거실에서는 존재감이 꽤 크게 느껴질 수 있습니다.']
    };
  }
  if (sizeInch >= 65) {
    return {
      label: '거실용 무난',
      summary: `${sizeInch}인치는 일반적인 거실에서 무난하게 검토하기 좋은 크기입니다.`,
      pros: ['화면 몰입감과 공간 부담 사이의 균형을 기대할 수 있습니다.'],
      cons: ['거실 폭이 좁다면 설치 위치와 시청 거리를 함께 확인해야 합니다.']
    };
  }
  return {
    label: '소형 거실 무난',
    summary: `${sizeInch}인치는 작은 거실이나 방에서 부담을 줄이기 쉬운 크기입니다.`,
    pros: ['배치가 수월하고 시야 부담이 상대적으로 덜한 편입니다.'],
    cons: ['대형 화면을 원하는 경우엔 체감이 작게 느껴질 수 있습니다.']
  };
}

function interpretRobotHousingFitText(candidate: RobotVacuumCandidate, housingType: string | undefined): InterpretationBlock {
  if (housingType === 'house' || housingType === 'duplex') {
    if (candidate.cliffSensor === true && candidate.thresholdHeight !== null && candidate.thresholdHeight >= 2) {
      return {
        label: '복층/문턱 대응 무난',
        summary: '복층이나 문턱이 있는 집에서도 비교적 무난하게 검토할 수 있는 편입니다.',
        pros: ['문턱 대응과 추락 방지 정보를 함께 확인할 수 있어 집 구조 적합성이 좋습니다.'],
        cons: ['층간 이동 자체를 대신해 주는 것은 아니어서 구역 관리가 여전히 필요합니다.']
      };
    }
    return {
      label: '집 구조 확인 필요',
      summary: '복층이나 문턱이 있는 집에서는 이동성과 안전 정보를 조금 더 확인할 필요가 있습니다.',
      pros: ['맵핑이나 자동 비움 같은 기본 편의 기능은 활용할 수 있습니다.'],
      cons: ['문턱 높이나 추락 방지 정보가 부족하면 실제 동선에서 제약이 생길 수 있습니다.']
    };
  }

  if (candidate.mappingType === 'Lidar') {
    return {
      label: '소형 주거 적합',
      summary: '오피스텔이나 아파트처럼 일반적인 실내 구조에서 동선 학습과 구역 관리에 유리한 편입니다.',
      pros: ['공간 인식이 비교적 안정적이라 방별 청소 동선을 잡기 좋습니다.'],
      cons: ['가구가 매우 빽빽한 구조에서는 초기 맵핑 정확도를 따로 확인하는 편이 좋습니다.']
    };
  }

  return {
    label: '기본형 주거 무난',
    summary: '복잡하지 않은 실내 구조에서는 기본 청소용으로 무난하게 볼 수 있습니다.',
    pros: ['단순한 공간에서는 큰 설정 없이 사용하기 편한 편입니다.'],
    cons: ['방 구조가 복잡하면 구역 인식이나 회피 성능 차이가 체감될 수 있습니다.']
  };
}

function interpretAirConditionerCoverageText(candidate: AirConditionerCandidate, housingType: string | undefined): InterpretationBlock | null {
  if (candidate.coverageArea === null) return null;

  if (housingType === 'officetel' || housingType === 'villa') {
    if (candidate.coverageArea >= 10 && candidate.coverageArea <= 30) {
      return {
        label: '원룸·소형 거실 무난',
        summary: `${candidate.coverageArea}㎡ 기준 원룸이나 소형 거실에서 무난하게 검토하기 좋은 냉방 범위입니다.`,
        pros: ['작은 공간에서 과하게 크지 않은 냉방 범위라 효율적으로 쓰기 좋습니다.'],
        cons: ['실내 구조가 길거나 햇빛이 강하면 체감 냉방은 달라질 수 있습니다.']
      };
    }
    if (candidate.coverageArea < 10) {
      return {
        label: '소형 공간 전용',
        summary: `${candidate.coverageArea}㎡ 기준 아주 작은 방 위주로 보는 편이 안전합니다.`,
        pros: ['작은 공간에서는 과한 체급 없이 간단히 쓰기 좋습니다.'],
        cons: ['거실까지 함께 커버하려면 냉방 범위가 부족할 수 있습니다.']
      };
    }
    return {
      label: '소형 주거엔 큼',
      summary: `${candidate.coverageArea}㎡ 기준 원룸이나 소형 주거에는 다소 큰 편일 수 있습니다.`,
      pros: ['넓은 거실까지 빠르게 식히는 데는 유리할 수 있습니다.'],
      cons: ['공간 대비 체급이 크면 설치와 가격 면에서 부담이 생길 수 있습니다.']
    };
  }

  if (candidate.coverageArea >= 20) {
    return {
      label: '거실형 무난',
      summary: `${candidate.coverageArea}㎡ 기준 일반적인 거실 공간에서 무난하게 검토할 수 있는 냉방 범위입니다.`,
      pros: ['가족이 함께 쓰는 메인 공간 냉방용으로 보기 좋습니다.'],
      cons: ['확장형 구조나 채광이 강한 집은 체감 냉방 차이가 날 수 있습니다.']
    };
  }

  return {
    label: '중대형 거실엔 부족 가능',
    summary: `${candidate.coverageArea}㎡ 기준 큰 거실 전체를 커버하기엔 부족할 수 있습니다.`,
    pros: ['방 단위나 작은 공간에서는 효율적으로 쓸 가능성이 있습니다.'],
    cons: ['넓은 거실 중심 사용이라면 상위 냉방 면적 제품이 더 안정적일 수 있습니다.']
  };
}

function scoreTvCore(candidate: TvCandidate, housingType: string | undefined): { score: number; penalty: number; notes: string[] } {
  let score = 0;
  let penalty = 0;
  const notes: string[] = [];

  if (candidate.sizeInch !== null) {
    if (candidate.sizeInch >= 55 && candidate.sizeInch <= 65) score += 30;
    if (candidate.sizeInch >= 65 && candidate.sizeInch <= 75 && (housingType === 'apt' || housingType === 'house')) score += 30;
    if (candidate.sizeInch >= 75 && (housingType === 'villa' || housingType === 'officetel')) {
      penalty -= 20;
      notes.push('공간 대비 TV 크기가 커 시청 거리 확보가 필요합니다.');
    } else if (candidate.sizeInch >= 75) {
      score += 20;
    } else if (candidate.sizeInch >= 65 && candidate.sizeInch <= 74 && (housingType === 'villa' || housingType === 'officetel')) {
      notes.push('설치 공간에 따라 시청 거리 확보가 필요할 수 있습니다.');
    }
  }

  if (candidate.panelType === 'OLED') score += 20;
  return { score, penalty, notes };
}

function scoreRobotCore(candidate: RobotVacuumCandidate, housingType: string | undefined): { score: number; notes: string[] } {
  let score = 0;
  const notes: string[] = [];
  if (candidate.mappingType === 'Lidar') score += 30;
  if (candidate.dustStation === true) score += 20;
  if (candidate.mopFeature === true) score += 10;

  if (housingType === 'house' || housingType === 'duplex') {
    if (candidate.thresholdHeight !== null && candidate.thresholdHeight >= 2) score += 15;
    if (candidate.cliffSensor === true) score += 15;
    if (candidate.thresholdHeight === null) {
      notes.push('문턱 대응 높이 정보가 없어 실제 이동 가능 여부 확인이 필요합니다.');
    }
    if (candidate.cliffSensor === null) {
      notes.push('추락 방지 센서 여부가 확인되지 않아 계단 환경에서 사용 시 주의가 필요합니다.');
    }
  }

  if (housingType === 'villa' || housingType === 'officetel') {
    if (candidate.mappingType === 'Lidar') score += 20;
    if (candidate.dustStation === true) score += 10;
  }

  return { score, notes };
}

function scoreAirConditionerCore(candidate: AirConditionerCandidate, housingType: string | undefined): number {
  let score = 0;
  if (candidate.inverter === true) score += 30;
  if (candidate.energyGradeNumber === 1 || candidate.energyGradeNumber === 2) score += 20;
  if (candidate.coverageArea !== null) {
    if (housingType === 'officetel' || housingType === 'villa') {
      if (candidate.coverageArea >= 10 && candidate.coverageArea <= 30) score += 30;
    } else if (candidate.coverageArea >= 20) {
      score += 30;
    }
  }
  return score;
}

function scorePriorityMatch(candidate: NormalizedCandidate, priority: string): number {
  if (priority === '가격') return candidate.priceNumber !== null ? 1 : 0;
  if (priority === '에너지효율') return candidate.energyGradeNumber !== null ? (candidate.energyGradeNumber <= 2 ? 1 : 0.5) : 0;
  if (priority === '설치 공간') {
    if (candidate.installWidth && candidate.installDepth && candidate.installHeight) return 1;
    if (candidate.sizeText !== '확인 불가') return 0.5;
    return 0;
  }
  if (priority === '저소음') {
    if ('noiseText' in candidate && candidate.noiseText !== '확인 불가') return 1;
    return 0;
  }
  if (priority === '브랜드&AS') return candidate.brand === 'Samsung' || candidate.brand === 'LG' ? 1 : 0.5;
  if (priority === '디자인') {
    const search = `${candidate.name} ${candidate.specsText} ${candidate.features.join(' ')}`;
    if (/(oled|qled|비스포크|오브제|키친핏|슬림)/i.test(search)) return 1;
    return 0;
  }
  if (priority === '급속&시간 절약') {
    const search = `${candidate.specsText} ${candidate.features.join(' ')}`;
    if (/(인버터|자동 비움|스마트|퀵|급속|ai)/i.test(search)) return 1;
    return 0;
  }
  if (priority === '용량') {
    if (candidate.category === 'washer_dryer') return candidate.capacityKg !== null ? 1 : 0;
    if (candidate.category === 'fridge') return candidate.capacityL !== null ? 1 : 0;
    if (candidate.category === 'tv') return candidate.sizeInch !== null ? 1 : 0;
    if (candidate.category === 'robot_vacuum') return candidate.batteryTime !== null ? 1 : 0.5;
    return candidate.coverageArea !== null ? 1 : 0;
  }
  return 0;
}

function scorePriorityTotal(candidate: NormalizedCandidate, priorities: string[] | undefined): number {
  const weights = [15, 9, 6];
  return (priorities ?? [])
    .slice(0, 3)
    .reduce((total, priority, index) => total + weights[index] * scorePriorityMatch(candidate, priority), 0);
}

function hasCriticalData(candidate: NormalizedCandidate): boolean {
  if (candidate.modelName === '확인 불가') return false;
  if (candidate.category === 'washer_dryer') return candidate.capacityKg !== null || candidate.energyGradeNumber !== null || candidate.noiseText !== '확인 불가';
  if (candidate.category === 'fridge') return candidate.capacityL !== null || candidate.energyGradeNumber !== null || candidate.installDepth !== null;
  if (candidate.category === 'tv') return candidate.sizeInch !== null || candidate.panelType !== '확인 불가' || candidate.resolution !== '확인 불가';
  if (candidate.category === 'robot_vacuum') return candidate.mappingType !== 'None' || candidate.dustStation !== null || candidate.mopFeature !== null;
  return candidate.inverter !== null || candidate.coverageArea !== null || candidate.energyGradeNumber !== null;
}

function buildScoreSummary(candidate: NormalizedCandidate, scored: Pick<ScoredCandidate, 'coreScore' | 'energyScore' | 'environmentScore' | 'penaltyScore'>): string {
  if (scored.penaltyScore < 0) return '환경 기준 경고가 있습니다';
  if (scored.environmentScore >= 20) return '주거 환경 조건과 잘 맞습니다';
  if (scored.energyScore >= 20) return '에너지 효율에서 강점이 있습니다';
  if (scored.coreScore >= 30) return '핵심 성능 조건을 안정적으로 충족합니다';
  if (candidate.sizeText === '확인 불가') return '설치 정보 확인이 필요합니다';
  return '핵심 스펙 일부 확인이 필요합니다';
}

function scoreCandidate(candidate: NormalizedCandidate, userProfile: UserProfile): ScoredCandidate {
  let coreScore = 0;
  let energyScore = 0;
  let environmentScore = 0;
  let penaltyScore = 0;
  let environmentNotes: string[] = [];

  if (candidate.category === 'washer_dryer') {
    coreScore = scoreWasherDryerCapacity(candidate.capacityKg, userProfile.householdSize);
    energyScore = candidate.energyGradeNumber !== null ? scoreEnergy(candidate.energyGradeNumber) : 0;
    if (userProfile.housingType === 'villa' || userProfile.housingType === 'officetel') {
      if (candidate.vibrationFeature) environmentScore += 15;
      if (candidate.noiseText !== '확인 불가') environmentScore += 10;
    }
  } else if (candidate.category === 'fridge') {
    coreScore = scoreFridgeCapacity(candidate.capacityL, userProfile.householdSize);
    energyScore = candidate.energyGradeNumber !== null ? scoreEnergy(candidate.energyGradeNumber) : 0;
    if (candidate.installWidth && candidate.installDepth && candidate.installHeight) environmentScore += 15;
    if ((userProfile.housingType === 'villa' || userProfile.housingType === 'officetel') && candidate.installDepth !== null && candidate.installDepth <= 800) {
      environmentScore += 15;
    }
  } else if (candidate.category === 'tv') {
    const tvCore = scoreTvCore(candidate, userProfile.housingType);
    coreScore = tvCore.score;
    penaltyScore = tvCore.penalty;
    environmentNotes = tvCore.notes;
  } else if (candidate.category === 'robot_vacuum') {
    const robotCore = scoreRobotCore(candidate, userProfile.housingType);
    coreScore = robotCore.score;
    environmentNotes = robotCore.notes;
  } else {
    coreScore = scoreAirConditionerCore(candidate, userProfile.housingType);
    energyScore = candidate.energyGradeNumber !== null ? scoreEnergy(candidate.energyGradeNumber) : 0;
    if (candidate.installType !== '확인 불가') environmentScore += 10;
  }

  const budget = scoreBudget(candidate.priceNumber, userProfile.budget);
  const priorityScore = scorePriorityTotal(candidate, userProfile.priorities);

  return {
    candidate,
    totalScore: coreScore + energyScore + environmentScore + priorityScore + budget.score + penaltyScore,
    coreScore,
    energyScore,
    budgetScore: budget.score,
    priorityScore,
    environmentScore,
    penaltyScore,
    hardFiltered: budget.hardFiltered,
    hasCriticalData: hasCriticalData(candidate),
    summaryReason: buildScoreSummary(candidate, { coreScore, energyScore, environmentScore, penaltyScore }),
    environmentNotes
  };
}

function compareScoredCandidates(a: ScoredCandidate, b: ScoredCandidate): number {
  if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
  if (b.coreScore !== a.coreScore) return b.coreScore - a.coreScore;
  return (a.candidate.priceNumber ?? Number.MAX_SAFE_INTEGER) - (b.candidate.priceNumber ?? Number.MAX_SAFE_INTEGER);
}

function getComparisonMode(count: number): ComparisonMode {
  if (count <= 1) return 'single';
  if (count === 2) return 'dual';
  return 'multi';
}

function buildShortSummary(candidate: NormalizedCandidate): string {
  if (candidate.category === 'washer_dryer') {
    return [candidate.capacityKg ? `${candidate.capacityKg}kg` : null, candidate.energyGradeText, candidate.laundryType]
      .filter((value) => value && value !== '확인 불가')
      .join(' / ') || '핵심 스펙 확인 필요';
  }
  if (candidate.category === 'fridge') {
    return [candidate.capacityL ? `${candidate.capacityL}L` : null, candidate.energyGradeText, candidate.doorFeature]
      .filter((value) => value && value !== '확인 불가')
      .join(' / ') || '핵심 스펙 확인 필요';
  }
  if (candidate.category === 'tv') {
    return [candidate.sizeInch ? `${candidate.sizeInch}인치` : null, candidate.panelType, candidate.resolution]
      .filter((value) => value && value !== '확인 불가')
      .join(' / ') || '핵심 스펙 확인 필요';
  }
  if (candidate.category === 'robot_vacuum') {
    return [candidate.mappingType !== 'None' ? candidate.mappingType : null, candidate.dustStation ? '자동 비움' : null, candidate.mopFeature ? '물걸레' : null]
      .filter(Boolean)
      .join(' / ') || '핵심 스펙 확인 필요';
  }
  return [candidate.airConditionerType, candidate.inverter ? '인버터' : null, candidate.coverageArea ? `${candidate.coverageArea}㎡` : null]
    .filter((value) => value && value !== '확인 불가')
    .join(' / ') || '핵심 스펙 확인 필요';
}

function getCandidateInterpretation(candidate: NormalizedCandidate, userProfile: UserProfile): InterpretationBlock | null {
  if (candidate.category === 'washer_dryer') {
    return interpretWasherCapacityText(candidate.capacityKg, userProfile.householdSize);
  }
  if (candidate.category === 'fridge') {
    return interpretFridgeCapacityText(candidate.capacityL, userProfile.householdSize);
  }
  if (candidate.category === 'tv') {
    return interpretTvSizeText(candidate.sizeInch, userProfile.housingType);
  }
  if (candidate.category === 'robot_vacuum') {
    return interpretRobotHousingFitText(candidate, userProfile.housingType);
  }
  return interpretAirConditionerCoverageText(candidate, userProfile.housingType);
}

function buildAnalyzedCandidateCards(candidates: ScoredCandidate[], selectedId: string | null): AnalyzedCandidateCard[] {
  return candidates.map((item) => ({
    candidateId: item.candidate.candidateId,
    brand: item.candidate.brand,
    name: item.candidate.name,
    displayName: cleanProductName(item.candidate.name),
    modelName: item.candidate.modelName,
    priceText: item.candidate.priceText,
    shortSummary: buildShortSummary(item.candidate),
    scoreSummary: item.summaryReason,
    selected: item.candidate.candidateId === selectedId,
    input: item.candidate.input,
    url: item.candidate.url
  }));
}

function toAiSpecRecord(candidate: NormalizedCandidate): Record<string, string | number | boolean | null> {
  const base: Record<string, string | number | boolean | null> = {
    category: candidate.category,
    brand: candidate.brand,
    modelName: candidate.modelName,
    priceText: candidate.priceText,
    energyGradeText: candidate.energyGradeText,
    sizeText: candidate.sizeText,
    installWidth: candidate.installWidth,
    installDepth: candidate.installDepth,
    installHeight: candidate.installHeight
  };

  if (candidate.category === 'washer_dryer') {
    return {
      ...base,
      capacityKg: candidate.capacityKg,
      laundryType: candidate.laundryType,
      noiseText: candidate.noiseText,
      vibrationFeature: candidate.vibrationFeature
    };
  }

  if (candidate.category === 'fridge') {
    return {
      ...base,
      capacityL: candidate.capacityL,
      fridgeType: candidate.fridgeType,
      doorFeature: candidate.doorFeature,
      coolingFeature: candidate.coolingFeature
    };
  }

  if (candidate.category === 'tv') {
    return {
      ...base,
      sizeInch: candidate.sizeInch,
      resolution: candidate.resolution,
      panelType: candidate.panelType,
      refreshRate: candidate.refreshRate,
      smartFeature: candidate.smartFeature,
      hdmiPorts: candidate.hdmiPorts,
      soundFeature: candidate.soundFeature
    };
  }

  if (candidate.category === 'robot_vacuum') {
    return {
      ...base,
      suctionPower: candidate.suctionPower,
      batteryTime: candidate.batteryTime,
      mappingType: candidate.mappingType,
      mopFeature: candidate.mopFeature,
      dustStation: candidate.dustStation,
      noiseText: candidate.noiseText,
      thresholdHeight: candidate.thresholdHeight,
      cliffSensor: candidate.cliffSensor
    };
  }

  return {
    ...base,
    coolingCapacity: candidate.coolingCapacity,
    airConditionerType: candidate.airConditionerType,
    inverter: candidate.inverter,
    coverageArea: candidate.coverageArea,
    installType: candidate.installType
  };
}

function buildRuleAnalysisContext(
  userProfile: UserProfile,
  category: SupportedCategory | null,
  comparisonMode: ComparisonMode,
  comparisonTable: ComparisonRow[],
  selectedId: string | null,
  candidates: ScoredCandidate[]
): RuleAnalysisContext {
  return {
    userProfile,
    category,
    comparisonMode,
    comparisonTable,
    selectedId,
    candidates: candidates.map((item) => {
      const interpretation = getCandidateInterpretation(item.candidate, userProfile);

      return {
        candidateId: item.candidate.candidateId,
        brand: item.candidate.brand,
        name: item.candidate.name,
        displayName: cleanProductName(item.candidate.name),
        modelName: item.candidate.modelName,
        priceText: item.candidate.priceText,
        shortSummary: buildShortSummary(item.candidate),
        scoreSummary: item.summaryReason,
        environmentNotes: item.environmentNotes,
        interpretation: interpretation ?? {
          label: '추가 해석 필요',
          summary: '핵심 스펙은 확인되지만 생활형 해석을 위해 추가 정보 확인이 필요합니다.',
          pros: [],
          cons: []
        },
        scores: {
          totalScore: item.totalScore,
          coreScore: item.coreScore,
          energyScore: item.energyScore,
          budgetScore: item.budgetScore,
          priorityScore: item.priorityScore,
          environmentScore: item.environmentScore,
          penaltyScore: item.penaltyScore,
          hardFiltered: item.hardFiltered,
          hasCriticalData: item.hasCriticalData
        },
        normalizedSpecs: toAiSpecRecord(item.candidate)
      };
    })
  };
}

function rowValue(candidate: NormalizedCandidate, label: string): string {
  if (label === '브랜드') return candidate.brand;
  if (label === '제품명') return cleanProductName(candidate.name);
  if (label === '모델명') return candidate.modelName;
  if (label === '가격') return candidate.priceText;
  if (label === '에너지') return candidate.energyGradeText;
  if (label === '크기') return candidate.sizeText;

  if (candidate.category === 'washer_dryer') {
    if (label === '용량') return candidate.capacityKg ? `${candidate.capacityKg}kg` : '확인 불가';
    if (label === '타입') return candidate.laundryType;
    if (label === '소음') return candidate.noiseText;
    if (label === '진동 완화') return candidate.vibrationFeature ? '지원' : '확인 불가';
  }

  if (candidate.category === 'fridge') {
    if (label === '용량') return candidate.capacityL ? `${candidate.capacityL}L` : '확인 불가';
    if (label === '타입') return candidate.fridgeType;
    if (label === '도어 기능') return candidate.doorFeature;
    if (label === '냉각 기능') return candidate.coolingFeature;
    if (label === '설치 깊이') return candidate.installDepth ? `${candidate.installDepth}mm` : '확인 불가';
  }

  if (candidate.category === 'tv') {
    if (label === '크기(인치)') return candidate.sizeInch ? `${candidate.sizeInch}인치` : '확인 불가';
    if (label === '해상도') return candidate.resolution;
    if (label === '패널') return candidate.panelType;
    if (label === '주사율') return candidate.refreshRate ? `${candidate.refreshRate}Hz` : '확인 불가';
    if (label === 'HDMI') return candidate.hdmiPorts ? `${candidate.hdmiPorts}개` : '확인 불가';
  }

  if (candidate.category === 'robot_vacuum') {
    if (label === '흡입력') return candidate.suctionPower ? `${candidate.suctionPower}Pa` : '확인 불가';
    if (label === '배터리') return candidate.batteryTime ? `${candidate.batteryTime}분` : '확인 불가';
    if (label === '맵핑') return candidate.mappingType;
    if (label === '물걸레') return candidate.mopFeature === null ? '확인 불가' : candidate.mopFeature ? '지원' : '미지원';
    if (label === '자동 비움') return candidate.dustStation === null ? '확인 불가' : candidate.dustStation ? '지원' : '미지원';
  }

  if (candidate.category === 'air_conditioner') {
    if (label === '냉방능력') return candidate.coolingCapacity ? `${candidate.coolingCapacity}` : '확인 불가';
    if (label === '타입') return candidate.airConditionerType;
    if (label === '인버터') return candidate.inverter === null ? '확인 불가' : candidate.inverter ? '지원' : '미지원';
    if (label === '면적') return candidate.coverageArea ? `${candidate.coverageArea}㎡` : '확인 불가';
    if (label === '설치 타입') return candidate.installType;
  }

  return '확인 불가';
}

function getComparisonLabels(category: SupportedCategory): string[] {
  if (category === 'washer_dryer') return ['브랜드', '제품명', '모델명', '용량', '타입', '소음', '가격'];
  if (category === 'fridge') return ['브랜드', '제품명', '모델명', '용량', '타입', '설치 깊이', '가격', '에너지'];
  if (category === 'tv') return ['브랜드', '제품명', '모델명', '크기(인치)', '해상도', '패널', '주사율', '가격'];
  if (category === 'robot_vacuum') return ['브랜드', '제품명', '모델명', '흡입력', '맵핑', '물걸레', '자동 비움', '가격'];
  return ['브랜드', '제품명', '모델명', '타입', '면적', '인버터', '에너지', '가격'];
}

function shouldKeepComparisonRow(label: string, values: string[]): boolean {
  const normalized = values.map((value) => value.trim());
  const available = normalized.filter((value) => value && value !== '확인 불가');

  if (label === '브랜드' || label === '제품명' || label === '모델명' || label === '가격') {
    return available.length > 0;
  }

  return available.length > 0;
}

function buildComparisonTable(category: SupportedCategory, candidates: ScoredCandidate[]): ComparisonRow[] {
  if (candidates.length <= 1) return [];
  return getComparisonLabels(category)
    .map((label) => ({
      label,
      values: candidates.map((item) => ({
        candidateId: item.candidate.candidateId,
        value: rowValue(item.candidate, label)
      }))
    }))
    .filter((row) => shouldKeepComparisonRow(row.label, row.values.map((value) => value.value)));
}

function pushUnique(target: string[], message: string) {
  if (!target.includes(message)) target.push(message);
}

function buildCons(category: SupportedCategory, selected: ScoredCandidate | null, userProfile: UserProfile): string[] {
  const cons: string[] = [];
  const candidate = selected?.candidate ?? null;
  if (!candidate) {
    return ['핵심 스펙이 부족해 비교 판단을 진행할 수 없습니다.'];
  }
  const interpretation = getCandidateInterpretation(candidate, userProfile);

  const addMissingSharedCons = () => {
    if ('noiseText' in candidate && candidate.noiseText === '확인 불가') {
      pushUnique(cons, '소음 정보가 없어 실제 사용 시 확인이 필요합니다.');
    }
    if (candidate.sizeText === '확인 불가') {
      pushUnique(cons, '설치 공간 정보가 없어 실측이 필요합니다.');
    }
    if (candidate.energyGradeText === '확인 불가') {
      pushUnique(cons, '에너지 정보가 없어 전기요금 예측이 어렵습니다.');
    }
  };

  if (category === 'fridge' && (userProfile.housingType === 'villa' || userProfile.housingType === 'officetel')) {
    if (candidate.installDepth === null) {
      cons.push('4도어 냉장고는 깊이가 깊어 주방 통로를 방해할 수 있으니 실측이 필수입니다.');
    }
  }

  if (category === 'tv' && (userProfile.housingType === 'villa' || userProfile.housingType === 'officetel') && candidate.category === 'tv') {
    if (candidate.sizeInch !== null && candidate.sizeInch >= 75) {
      cons.push('공간 대비 TV 크기가 커 시청 거리 확보가 필요합니다.');
    } else if (candidate.sizeInch !== null && candidate.sizeInch >= 65 && candidate.sizeInch <= 74) {
      cons.push('설치 공간에 따라 시청 거리 확보가 필요할 수 있습니다.');
    }
  }

  if (category === 'robot_vacuum' && (userProfile.housingType === 'house' || userProfile.housingType === 'duplex') && candidate.category === 'robot_vacuum') {
    if (candidate.thresholdHeight === null) {
      cons.push('문턱 대응 높이 정보가 없어 실제 이동 가능 여부 확인이 필요합니다.');
    }
    if (candidate.cliffSensor === null) {
      cons.push('추락 방지 센서 여부가 확인되지 않아 계단 환경에서 사용 시 주의가 필요합니다.');
    }
  }

  addMissingSharedCons();

  if (category === 'washer_dryer' && candidate.category === 'washer_dryer' && candidate.capacityKg === null) {
    pushUnique(cons, '용량 정보가 없어 가구 규모 적합성 판단이 어렵습니다.');
  }
  if (category === 'fridge' && candidate.category === 'fridge' && candidate.capacityL === null) {
    pushUnique(cons, '용량 정보가 없어 식재료 보관량 기준 판단이 어렵습니다.');
  }
  if (category === 'tv' && candidate.category === 'tv' && candidate.sizeInch === null) {
    pushUnique(cons, '화면 크기 정보가 없어 시청 거리 적합성 판단이 어렵습니다.');
  }
  if (category === 'robot_vacuum' && candidate.category === 'robot_vacuum' && candidate.mappingType === 'None') {
    pushUnique(cons, '맵핑 방식 정보가 부족해 공간 적응 성능을 판단하기 어렵습니다.');
  }
  if (category === 'air_conditioner' && candidate.category === 'air_conditioner' && candidate.coverageArea === null) {
    pushUnique(cons, '적정 냉방 면적 정보가 없어 공간 적합성 판단이 어렵습니다.');
  }

  for (const message of interpretation?.cons ?? []) {
    pushUnique(cons, message);
  }

  if (cons.length < 2) {
    pushUnique(cons, '세부 사용 환경에 따라 체감 성능은 달라질 수 있습니다.');
  }

  return cons.slice(0, 4);
}

function buildPros(category: SupportedCategory, selected: ScoredCandidate | null, userProfile: UserProfile): string[] {
  if (!selected) return ['현재 확인된 공식 정보만으로는 핵심 강점을 확정하기 어렵습니다.'];
  const candidate = selected.candidate;
  const pros: string[] = [];
  const interpretation = getCandidateInterpretation(candidate, userProfile);

  if (category === 'washer_dryer' && candidate.category === 'washer_dryer') {
    if (interpretation?.summary) pros.push(interpretation.summary);
    if (candidate.vibrationFeature) pros.push('진동 저감 관련 정보가 확인되어 주거 환경 대응에 유리합니다.');
  }
  if (category === 'fridge' && candidate.category === 'fridge') {
    if (interpretation?.summary) pros.push(interpretation.summary);
    if (candidate.installDepth !== null && (userProfile.housingType === 'villa' || userProfile.housingType === 'officetel')) {
      pros.push(`설치 깊이 ${candidate.installDepth}mm 정보가 있어 주방 동선 판단에 도움이 됩니다.`);
    }
  }
  if (category === 'tv' && candidate.category === 'tv') {
    if (candidate.panelType === 'OLED') pros.push('OLED 패널 정보가 확인되어 화질 강점이 분명합니다.');
    if (interpretation?.summary) pros.push(interpretation.summary);
  }
  if (category === 'robot_vacuum' && candidate.category === 'robot_vacuum') {
    if (interpretation?.summary) pros.push(interpretation.summary);
    if (candidate.mappingType === 'Lidar') pros.push('Lidar 맵핑이 확인되어 공간 인식 성능 측면에서 유리합니다.');
    if (candidate.dustStation === true) pros.push('자동 비움 기능이 있어 유지관리 부담을 줄이기 좋습니다.');
  }
  if (category === 'air_conditioner' && candidate.category === 'air_conditioner') {
    if (candidate.inverter === true) pros.push('인버터 적용이 확인되어 전력 효율과 제어 안정성 측면에서 유리합니다.');
    if (interpretation?.summary) pros.push(interpretation.summary);
  }

  for (const message of interpretation?.pros ?? []) {
    pushUnique(pros, message);
  }

  if (candidate.energyGradeText !== '확인 불가') {
    pros.push(`${candidate.energyGradeText} 에너지 정보가 확인되어 유지비 비교 근거가 있습니다.`);
  }
  if (candidate.priceText !== '확인 불가' && selected.budgetScore >= 5) {
    pros.push('예산 기준에서 크게 벗어나지 않는 가격대로 확인됩니다.');
  }
  if (pros.length < 2) {
    pros.push('공식 제품 페이지 기준으로 핵심 비교 정보가 상대적으로 잘 확보되었습니다.');
  }

  return pros.slice(0, 4);
}

function buildAddonReason(category: SupportedCategory, item: string, candidate: NormalizedCandidate | null, userProfile: UserProfile): string {
  if (category === 'washer_dryer' && userProfile.housingType === 'villa' && item === '진동 방지 패드') {
    return '빌라 환경에서 진동과 소음 전달을 줄이는 데 도움이 됩니다.';
  }
  if (candidate?.sizeText === '확인 불가' && /(브라켓|배수 호스|배수 호스 키트|배수 호스|진입 금지 테이프|벽걸이 브라켓|배수 호스)/.test(item)) {
    return '설치 또는 배치 정보가 부족해 현장 대응용으로 함께 준비하는 편이 안전합니다.';
  }
  if (category === 'tv' && item === '사운드바') {
    return '내장 사운드 정보가 제한적일 때 체감 음질을 보완하는 데 유리합니다.';
  }
  if (category === 'robot_vacuum' && item === '진입 금지 테이프') {
    return '복잡한 동선이나 계단 주변 구역을 구분해 안전하게 운용하는 데 도움이 됩니다.';
  }
  if (category === 'air_conditioner' && item === '서큘레이터') {
    return '냉기를 넓게 순환시켜 체감 냉방 효율을 보완하는 데 도움이 됩니다.';
  }
  return '제품 약점이나 사용 환경 보완용으로 함께 고려할 만합니다.';
}

function buildAddons(category: SupportedCategory, selected: ScoredCandidate | null, userProfile: UserProfile): AnalysisResult['addons'] {
  const candidate = selected?.candidate ?? null;
  const picks: string[] = [];

  if (category === 'washer_dryer' && userProfile.housingType === 'villa') {
    picks.push('진동 방지 패드');
  }

  if ((candidate?.sizeText === '확인 불가' || candidate?.installDepth === null) && category === 'fridge') {
    picks.push('수납 트레이');
  }
  if ((candidate?.sizeText === '확인 불가' || candidate?.installDepth === null) && category === 'tv') {
    picks.push('벽걸이 브라켓');
  }
  if ((candidate?.sizeText === '확인 불가' || candidate?.installDepth === null) && category === 'air_conditioner') {
    picks.push('배수 호스 키트');
  }
  if (category === 'robot_vacuum' && (userProfile.housingType === 'house' || userProfile.housingType === 'duplex')) {
    picks.push('진입 금지 테이프');
  }

  for (const addon of ADDON_CATALOG[category]) {
    if (picks.length >= 3) break;
    if (!picks.includes(addon.name)) picks.push(addon.name);
  }

  return picks.slice(0, 3).map((name) => {
    const matched = ADDON_CATALOG[category].find((item) => item.name === name)!;
    return {
      name,
      type: matched.type,
      reason: buildAddonReason(category, name, candidate, userProfile)
    };
  });
}

function buildCoreSummaryReason(category: SupportedCategory, candidate: NormalizedCandidate, userProfile: UserProfile): string | null {
  if (category === 'washer_dryer' && candidate.category === 'washer_dryer') {
    return interpretWasherCapacityText(candidate.capacityKg, userProfile.householdSize)?.summary
      ?? (candidate.capacityKg !== null || candidate.laundryType !== '일반'
        ? '용량과 세탁 타입 정보가 확인되어 사용 패턴 기준 비교가 명확합니다.'
        : null);
  }
  if (category === 'fridge' && candidate.category === 'fridge') {
    return interpretFridgeCapacityText(candidate.capacityL, userProfile.householdSize)?.summary
      ?? (candidate.capacityL !== null || candidate.fridgeType !== '확인 불가'
        ? '용량과 냉장고 타입 정보가 확인되어 식재료 보관 기준 비교가 수월합니다.'
        : null);
  }
  if (category === 'tv' && candidate.category === 'tv') {
    return interpretTvSizeText(candidate.sizeInch, userProfile.housingType)?.summary
      ?? (candidate.sizeInch !== null || candidate.panelType !== '확인 불가'
        ? '화면 크기와 패널 정보가 확인되어 시청 환경 기준 비교가 분명합니다.'
        : null);
  }
  if (category === 'robot_vacuum' && candidate.category === 'robot_vacuum') {
    return interpretRobotHousingFitText(candidate, userProfile.housingType).summary;
  }
  if (category === 'air_conditioner' && candidate.category === 'air_conditioner') {
    return interpretAirConditionerCoverageText(candidate, userProfile.housingType)?.summary
      ?? (candidate.coverageArea !== null || candidate.inverter === true
        ? '냉방 면적과 핵심 기능 정보가 확인되어 실사용 기준 비교가 명확합니다.'
        : null);
  }

  return '핵심 성능 기준에서 상대적으로 높은 점수를 받았습니다.';
}

function buildEnvironmentSummaryReason(category: SupportedCategory, candidate: NormalizedCandidate, userProfile: UserProfile): string | null {
  if (category === 'washer_dryer' && candidate.category === 'washer_dryer') {
    if ((userProfile.housingType === 'villa' || userProfile.housingType === 'officetel') && (candidate.vibrationFeature || candidate.noiseText !== '확인 불가')) {
      return '오피스텔이나 빌라처럼 진동과 소음이 신경 쓰이는 환경에서 비교적 무난하게 보기 좋습니다.';
    }
  }
  if (category === 'fridge' && candidate.category === 'fridge') {
    if (candidate.installDepth !== null) {
      return `설치 깊이 ${candidate.installDepth}mm 기준으로 주방 통로와 수납 동선을 미리 가늠해볼 수 있습니다.`;
    }
  }
  if (category === 'tv' && candidate.category === 'tv') {
    const interpretation = interpretTvSizeText(candidate.sizeInch, userProfile.housingType);
    if (interpretation) {
      return interpretation.summary;
    }
  }
  if (category === 'robot_vacuum' && candidate.category === 'robot_vacuum') {
    const interpretation = interpretRobotHousingFitText(candidate, userProfile.housingType);
    if (interpretation) {
      return interpretation.summary;
    }
  }
  if (category === 'air_conditioner' && candidate.category === 'air_conditioner') {
    const interpretation = interpretAirConditionerCoverageText(candidate, userProfile.housingType);
    if (interpretation) {
      return interpretation.summary;
    }
  }

  return null;
}

function isFallbackRecommendation(selected: ScoredCandidate | null): boolean {
  if (!selected) return true;
  return selected.priorityScore < 15 || !selected.hasCriticalData || selected.coreScore < 20;
}

function buildSummaryReasons(category: SupportedCategory, selected: ScoredCandidate | null, userProfile: UserProfile): string[] {
  if (!selected) {
    return selectDistinctReasons([
      { text: '우선순위 정보가 부족해 조건 기반 비교는 제한적입니다.', perspective: 'priority' },
      { text: '핵심 성능 기준에서 상대적으로 안정적인 제품을 기준으로 추천했습니다.', perspective: 'performance' },
      { text: '공식 스펙 기준 비교 정보가 안정적으로 확보된 후보를 우선 선택했습니다.', perspective: 'stability' }
    ]);
  }

  const candidate = selected.candidate;
  const fallbackMode = isFallbackRecommendation(selected);
  const reasons: Array<{ text: string; perspective?: 'priority' | 'environment' | 'efficiency' | 'budget' | 'performance' | 'stability' }> = [];

  if (fallbackMode) {
    reasons.push({
      text: '우선순위 반영은 제한적이지만 현재 후보 중 기본 성능 점수가 가장 안정적입니다.',
      perspective: 'priority'
    });
    reasons.push({
      text: '공식 스펙 기준 비교 정보가 안정적으로 확보된 제품입니다.',
      perspective: 'stability'
    });
    reasons.push({
      text: '전반적인 성능 대비 리스크가 가장 낮은 선택지에 가깝습니다.',
      perspective: 'performance'
    });
    if (selected.energyScore >= 20) {
      reasons.push({ text: '에너지 효율 정보가 확인되어 유지비 측면에서도 비교 우위가 있습니다.', perspective: 'efficiency' });
    }
    if (selected.budgetScore >= 5 && candidate.priceText !== '확인 불가') {
      reasons.push({ text: '가격과 핵심 기능의 균형이 비교적 안정적입니다.', perspective: 'budget' });
    }
    if (selected.environmentScore >= 15) {
      const environmentReason = buildEnvironmentSummaryReason(category, candidate, userProfile);
      if (environmentReason) reasons.push({ text: environmentReason, perspective: 'environment' });
    }

    return selectDistinctReasons(reasons, 3);
  }

  if (selected.priorityScore >= 15 && userProfile.priorities?.[0]) {
    reasons.push({
      text: `최우선 조건인 ${userProfile.priorities[0]} 기준에서 강점이 확인됩니다.`,
      perspective: 'priority'
    });
  }

  if (selected.environmentScore >= 15) {
    const environmentReason = buildEnvironmentSummaryReason(category, candidate, userProfile);
    if (environmentReason) reasons.push({ text: environmentReason, perspective: 'environment' });
  }

  if (selected.energyScore >= 20) {
    reasons.push({ text: '에너지 효율 정보가 확인되어 유지비 측면에서 유리합니다.', perspective: 'efficiency' });
  }

  if (selected.budgetScore >= 5 && candidate.priceText !== '확인 불가') {
    reasons.push({ text: '가격과 핵심 기능의 균형이 비교적 안정적입니다.', perspective: 'budget' });
  }

  if (selected.coreScore >= 30) {
    reasons.push({ text: buildCoreSummaryReason(category, candidate, userProfile) ?? '핵심 성능 기준에서 상대적으로 높은 점수를 받았습니다.', perspective: 'performance' });
  }

  reasons.push({
    text: '공식 제품 페이지 기준으로 비교 정보가 상대적으로 잘 확보되었습니다.',
    perspective: 'stability'
  });

  const selectedReasons = selectDistinctReasons(reasons, 3);
  if (selectedReasons.length > 0) return selectedReasons;

  return selectDistinctReasons([
    { text: `${candidate.name}의 공식 스펙 기준으로 비교 근거가 가장 안정적입니다.`, perspective: 'stability' }
  ], 3);
}

function buildHeadline(categoryLabel: string | undefined, selected: ScoredCandidate | null): string {
  if (!selected) return '현재 조건 기준으로 우선순위 반영은 제한적이지만, 기본 성능 기준에서 가장 안정적인 제품입니다.';
  if (isFallbackRecommendation(selected)) {
    return '현재 조건 기준으로 우선순위 반영은 제한적이지만, 기본 성능 기준에서 가장 안정적인 제품입니다.';
  }
  return `${categoryLabel ?? '제품'} 후보 중 현재 조건에 가장 잘 맞는 제품입니다.`;
}

export function buildAIRequestPayload(input: { userProfile: unknown; candidates: EnrichedCandidate[] }) {
  return {
    userProfile: input.userProfile,
    candidates: input.candidates.map((candidate) => {
      if (isOfficialProductCandidate(candidate)) {
        return {
          sourceType: candidate.sourceType,
          input: candidate.input,
          rawInput: candidate.rawInput,
          url: candidate.url,
          brand: candidate.brand,
          name: candidate.name,
          modelName: candidate.modelName,
          priceText: candidate.priceText,
          energyGradeText: candidate.energyGradeText,
          sizeText: candidate.sizeText,
          specsText: candidate.specsText,
          features: candidate.features
        };
      }
      if (isTextCandidate(candidate)) {
        return {
          sourceType: candidate.sourceType,
          input: candidate.input,
          rawInput: candidate.rawInput,
          name: candidate.name,
          summary: candidate.summary,
          tags: candidate.tags
        };
      }
      return candidate;
    })
  };
}

export async function analyzeRuleBasedScenario(input: {
  userProfile: unknown;
  candidates: EnrichedCandidate[];
  onRawResponse?: (raw: string) => void;
}): Promise<{ result: AnalyzeApiResponse; context: RuleAnalysisContext }> {
  const userProfile = normalizeUserProfile(input.userProfile);
  const category = supportsCategory(userProfile.category) ? userProfile.category : null;
  const validCandidates = input.candidates.filter((candidate): candidate is OfficialProductCandidate | TextCandidate => {
    return isOfficialProductCandidate(candidate) || isTextCandidate(candidate);
  });

  if (!category || validCandidates.length === 0) {
    const result: AnalyzeApiResponse = {
      recommendedCandidateId: null,
      decision_status: 'SUCCESS',
      badge: { label: '추천', type: 'primary' },
      summary: {
        name: `${userProfile.categoryLabel ?? '제품'} 기본 추천`,
        headline: '현재 조건 기준으로 우선순위 반영은 제한적이지만, 기본 성능 기준에서 가장 안정적인 제품입니다.',
        reasons: selectDistinctReasons([
          { text: '우선순위 정보가 부족해 조건 기반 비교는 제한적입니다.', perspective: 'priority' },
          { text: '공식 스펙 기준 비교 정보가 안정적으로 확보된 후보를 우선 선택하도록 설계되어 있습니다.', perspective: 'stability' },
          { text: '추가 정보가 없을 때는 기본 성능 기준의 안정성을 우선해 의사결정을 돕습니다.', perspective: 'performance' }
        ])
      },
      cta: {
        decisionConfidence: '입력 정보가 제한적일 때는 기본 성능 기준의 안정성을 우선해 추천합니다.'
      },
      detail: {
        comparisonMode: 'single',
        comparisonTable: [],
        pros: ['입력 정보가 제한적일 때도 기본 성능 기준으로 의사결정을 이어갈 수 있습니다.'],
        cons: ['후보 정보가 더 보강되면 우선순위 반영 정확도를 높일 수 있습니다.']
      },
      addons: [],
      analyzedCandidates: [],
      failedItems: [],
      meta: {
        aiUsed: false,
        aiStatus: 'fallback_rule_based',
        aiModel: null
      }
    };
    return {
      result,
      context: {
        userProfile,
        category,
        comparisonMode: 'single',
        comparisonTable: [],
        selectedId: null,
        candidates: []
      }
    };
  }

  const normalized = validCandidates.map((candidate, index) => normalizeCandidateByCategory(category, candidate, index));
  const scored = normalized.map((candidate) => scoreCandidate(candidate, userProfile));
  const ranked = scored.filter((item) => !item.hardFiltered).sort(compareScoredCandidates);
  const fallbackPool = ranked.length > 0 ? ranked : [...scored].sort(compareScoredCandidates);
  const recommended = ranked.find((item) => item.hasCriticalData) ?? fallbackPool[0] ?? null;
  const ordered = recommended
    ? [recommended, ...ranked.filter((item) => item.candidate.candidateId !== recommended.candidate.candidateId)]
    : ranked.length > 0
      ? ranked
      : scored;
  const comparisonMode = getComparisonMode(ordered.length);
  const selectedId = recommended?.candidate.candidateId ?? null;
  const decisionStatus: AnalysisResult['decision_status'] = 'SUCCESS';
  const analyzedCandidates = buildAnalyzedCandidateCards(ordered, selectedId);
  const comparisonTable = buildComparisonTable(category, ordered);
  const context = buildRuleAnalysisContext(userProfile, category, comparisonMode, comparisonTable, selectedId, ordered);
  const payloadPreview = {
    category,
    scored: ordered.map((item) => ({
      candidateId: item.candidate.candidateId,
      totalScore: item.totalScore,
      coreScore: item.coreScore,
      environmentScore: item.environmentScore,
      penaltyScore: item.penaltyScore
    }))
  };
  input.onRawResponse?.(JSON.stringify(payloadPreview));

  const result: AnalyzeApiResponse = {
    recommendedCandidateId: selectedId,
    decision_status: decisionStatus,
    badge: {
      label: '추천',
      type: 'primary'
    },
    summary: {
      name: recommended ? recommended.candidate.name : `${userProfile.categoryLabel ?? '제품'} 비교 보류`,
      headline: buildHeadline(userProfile.categoryLabel, recommended),
      reasons: buildSummaryReasons(category, recommended, userProfile)
    },
    cta: {
      decisionConfidence: isFallbackRecommendation(recommended)
        ? `${ordered.length}개 후보 중 우선순위 반영이 제한될 경우 기본 성능 기준이 가장 안정적인 제품을 추천했습니다.`
        : `${ordered.length}개 후보를 구조화 스펙과 주거 환경 기준으로 비교했습니다.`
    },
    detail: {
      comparisonMode,
      comparisonTable,
      pros: buildPros(category, recommended, userProfile),
      cons: buildCons(category, recommended, userProfile)
    },
    addons: buildAddons(category, recommended, userProfile),
    analyzedCandidates,
    failedItems: [],
    meta: {
      aiUsed: false,
      aiStatus: 'fallback_rule_based',
      aiModel: null
    }
  };

  return { result, context };
}

export async function analyzeApplianceScenario(input: {
  userProfile: unknown;
  candidates: EnrichedCandidate[];
  onRawResponse?: (raw: string) => void;
}): Promise<AnalyzeApiResponse> {
  const { result } = await analyzeRuleBasedScenario(input);
  return result;
}
