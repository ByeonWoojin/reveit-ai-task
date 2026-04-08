import { create } from 'zustand';

export type RecommendedProduct = {
  id: string;
  name: string;
  summary: string;
  tags: string[];
  url: string;
};

export type FlowSnapshot = {
  category: string | null;
  householdSize: string | null;
  housingType: string | null;
  priorities: string[];
  budget: string;
  /** true: 제품 있음 → 후보 입력 / false: 없음 → 추천 선택 */
  hasCandidate: boolean | null;
  candidateInputs: string[];
  selectedRecommendeds: RecommendedProduct[];
};

type FlowActions = {
  setCategory: (category: string | null) => void;
  setHouseholdSize: (householdSize: string | null) => void;
  setHousingType: (housingType: string | null) => void;
  setPriorities: (priorities: string[]) => void;
  setBudget: (budget: string) => void;
  setHasCandidate: (hasCandidate: boolean | null) => void;
  setCandidateInputs: (candidateInputs: string[]) => void;
  setSelectedRecommendeds: (products: RecommendedProduct[]) => void;
  resetFlow: () => void;
};

const initialState: FlowSnapshot = {
  category: null,
  householdSize: null,
  housingType: null,
  priorities: [],
  budget: '',
  hasCandidate: null,
  candidateInputs: [''],
  selectedRecommendeds: []
};

export const useFlowStore = create<FlowSnapshot & FlowActions>((set) => ({
  ...initialState,
  setCategory: (category) => set({ category }),
  setHouseholdSize: (householdSize) => set({ householdSize }),
  setHousingType: (housingType) => set({ housingType }),
  setPriorities: (priorities) => set({ priorities }),
  setBudget: (budget) => set({ budget }),
  setHasCandidate: (hasCandidate) => set({ hasCandidate }),
  setCandidateInputs: (candidateInputs) => set({ candidateInputs }),
  setSelectedRecommendeds: (selectedRecommendeds) => set({ selectedRecommendeds }),
  resetFlow: () => set(initialState)
}));
