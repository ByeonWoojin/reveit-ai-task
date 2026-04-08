import type { FlowSnapshot } from '../store/flowStore';
import type { CandidateInput } from './candidateTypes';

const CATEGORY_LABELS: Record<string, string> = {
  washer_dryer: '세탁기 & 건조기',
  fridge: '냉장고',
  tv: 'TV',
  robot_vacuum: '로봇청소기',
  air_conditioner: '에어컨'
};

const HOUSEHOLD_LABELS: Record<string, string> = {
  '1': '1인 가구',
  '2': '2인 가구',
  '3': '3인 가구',
  '4': '4인 가구',
  '5+': '5인 이상'
};

const HOUSING_LABELS: Record<string, string> = {
  apt: '아파트',
  villa: '빌라',
  house: '단독주택',
  duplex: '복층',
  officetel: '오피스텔',
  etc: '기타'
};

export type AnalyzeRequestBody = {
  userProfile: {
    category: string;
    categoryLabel: string;
    householdSize: string;
    householdLabel: string;
    housingType: string;
    housingLabel: string;
    priorities: string[];
    budget: number | null;
    hasCandidate: boolean;
  };
  candidates: CandidateInput[];
};

export function buildAnalyzePayload(
  state: FlowSnapshot
): { ok: true; body: AnalyzeRequestBody } | { ok: false; error: string } {
  if (!state.category || !state.householdSize || !state.housingType) {
    return { ok: false, error: '필수 항목(카테고리, 가구, 주거 형태)이 비어 있습니다.' };
  }
  if (state.priorities.length === 0) {
    return { ok: false, error: '중요 요소를 1개 이상 선택해주세요.' };
  }
  if (state.hasCandidate === null) {
    return { ok: false, error: '이미 관심 제품 여부를 선택해주세요.' };
  }

  let budgetNum: number | null = null;
  if (state.budget.trim() !== '') {
    const parsed = Number(state.budget);
    if (Number.isNaN(parsed) || parsed < 0) {
      return { ok: false, error: '예산은 올바른 숫자로 입력해주세요.' };
    }
    budgetNum = parsed;
  }

  const userProfile: AnalyzeRequestBody['userProfile'] = {
    category: state.category,
    categoryLabel: CATEGORY_LABELS[state.category] ?? state.category,
    householdSize: state.householdSize,
    householdLabel: HOUSEHOLD_LABELS[state.householdSize] ?? state.householdSize,
    housingType: state.housingType,
    housingLabel: HOUSING_LABELS[state.housingType] ?? state.housingType,
    priorities: state.priorities,
    budget: budgetNum,
    hasCandidate: state.hasCandidate
  };

  if (state.hasCandidate) {
    const trimmed = state.candidateInputs.map((c) => c.trim()).filter(Boolean);
    if (trimmed.length === 0) {
      return { ok: false, error: '비교할 후보 제품을 1개 이상 입력해주세요.' };
    }
    const candidates = trimmed.slice(0, 5).map((input) => ({
      name: input,
      input
    }));
    return { ok: true, body: { userProfile, candidates } };
  }

  if (state.selectedRecommendeds.length === 0) {
    return { ok: false, error: '추천 제품을 1개 이상 선택해주세요.' };
  }

  const candidates = state.selectedRecommendeds.map(({ name, summary, tags, url }) => ({
    name,
    input: url,
    summary,
    tags,
    source: 'recommend_page_selection' as const
  }));

  return { ok: true, body: { userProfile, candidates } };
}

export function candidateLabelsForComparison(state: FlowSnapshot): string[] {
  if (state.hasCandidate === true) {
    return state.candidateInputs.map((c) => c.trim()).filter(Boolean).slice(0, 5);
  }
  if (state.selectedRecommendeds.length > 0) {
    return state.selectedRecommendeds.map((product) => product.name);
  }
  return [];
}
