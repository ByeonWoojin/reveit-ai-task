import type { EnrichedCandidate } from './candidateTypes';
import { generateAIAnalysis } from './aiAnalysis';
import type { AIAnalysisOutput } from './aiAnalysis';
import { dedupeReasons } from './reasons';
import type { AnalyzeApiResponse } from './ruleAnalysis';
import { analyzeRuleBasedScenario } from './ruleAnalysis';

function buildDecisionConfidenceText(level: 'high' | 'medium' | 'low', fallback: string) {
  if (level === 'high') return '규칙 기반 점수와 AI 해석이 대체로 일치해 추천 신뢰도가 높은 편입니다.';
  if (level === 'medium') return '핵심 조건은 비교적 잘 맞지만, 일부 스펙은 추가 확인 후 결정하는 편이 좋습니다.';
  if (level === 'low') return '추천은 가능하지만 정보가 부족하거나 후보 간 차이가 작아 추가 확인이 필요합니다.';
  return fallback;
}

type AIStatus = 'success' | 'skipped_no_key' | 'fallback_rule_based' | 'error';

type CandidateDisplayMap = Map<string, { rawName: string; displayName: string; modelName: string }>;

function markAiFallback(result: AnalyzeApiResponse, aiStatus: AIStatus): AnalyzeApiResponse {
  return {
    ...result,
    meta: {
      aiUsed: false,
      aiStatus,
      aiModel: null
    }
  };
}

function buildCandidateDisplayMap(result: AnalyzeApiResponse): CandidateDisplayMap {
  return new Map(
    result.analyzedCandidates.map((candidate) => [
      candidate.candidateId,
      {
        rawName: candidate.name,
        displayName: candidate.displayName,
        modelName: candidate.modelName
      }
    ])
  );
}

function replaceCandidateIdsInText(text: string, candidates: CandidateDisplayMap): string {
  let next = text;

  for (const [candidateId, info] of candidates.entries()) {
    const safeName = info.displayName;
    next = next.replaceAll(candidateId, safeName);
  }

  return next;
}

function replaceProductNames(text: string, candidates: CandidateDisplayMap): string {
  const replacements = Array.from(candidates.values())
    .map((info) => ({
      rawName: info.rawName,
      displayName: info.displayName
    }))
    .filter((item) => item.rawName !== item.displayName)
    .sort((a, b) => b.rawName.length - a.rawName.length);

  let next = text;

  for (const replacement of replacements) {
    next = next.replaceAll(replacement.rawName, replacement.displayName);
  }

  return next;
}

function replaceDisplayText(text: string, candidates: CandidateDisplayMap): string {
  return replaceProductNames(replaceCandidateIdsInText(text, candidates), candidates);
}

function toDisplayAiOutput(output: AIAnalysisOutput, candidates: CandidateDisplayMap): AIAnalysisOutput {
  return {
    ...output,
    summary: replaceDisplayText(output.summary, candidates),
    recommendedReason: replaceDisplayText(output.recommendedReason, candidates),
    comparisonSummary: replaceDisplayText(output.comparisonSummary, candidates),
    candidateAnalyses: output.candidateAnalyses.map((item) => ({
      ...item,
      pros: item.pros.map((value) => replaceDisplayText(value, candidates)),
      cons: item.cons.map((value) => replaceDisplayText(value, candidates)),
      fitExplanation: replaceDisplayText(item.fitExplanation, candidates)
    }))
  };
}

export async function analyzeApplianceScenario(input: {
  userProfile: unknown;
  candidates: EnrichedCandidate[];
  onRawResponse?: (raw: string) => void;
}): Promise<AnalyzeApiResponse> {
  const { result: ruleResult, context } = await analyzeRuleBasedScenario(input);

  if (!process.env.OPENAI_API_KEY?.trim()) {
    return markAiFallback(ruleResult, 'skipped_no_key');
  }

  const ai = await generateAIAnalysis({
    userProfile: context.userProfile,
    category: context.category,
    ruleResult,
    ruleContext: context
  });

  if (!ai) {
    return markAiFallback(ruleResult, 'error');
  }

  const candidateDisplayMap = buildCandidateDisplayMap(ruleResult);
  const aiOutput = toDisplayAiOutput(ai.output, candidateDisplayMap);
  const validCandidateIds = new Set(ruleResult.analyzedCandidates.map((candidate) => candidate.candidateId));
  const recommendedId = validCandidateIds.has(aiOutput.recommendedProductId)
    ? aiOutput.recommendedProductId
    : ruleResult.recommendedCandidateId ?? ruleResult.analyzedCandidates[0]?.candidateId ?? null;

  const analysesById = new Map(aiOutput.candidateAnalyses.map((item) => [item.candidateId, item]));
  const recommendedAnalysis = recommendedId ? analysesById.get(recommendedId) ?? null : null;

  const analyzedCandidates = ruleResult.analyzedCandidates.map((candidate) => {
    const analysis = analysesById.get(candidate.candidateId);
    return {
      ...candidate,
      selected: candidate.candidateId === recommendedId,
      fitExplanation: analysis?.fitExplanation,
      pros: analysis?.pros,
      cons: analysis?.cons
    };
  });

  const selectedCandidate =
    analyzedCandidates.find((candidate) => candidate.candidateId === recommendedId) ??
    analyzedCandidates.find((candidate) => candidate.selected) ??
    analyzedCandidates[0] ??
    null;

  return {
    ...ruleResult,
    recommendedCandidateId: recommendedId,
    summary: {
      ...ruleResult.summary,
      name: selectedCandidate?.displayName ?? selectedCandidate?.name ?? ruleResult.summary.name,
      headline: aiOutput.summary,
      reasons: dedupeReasons([aiOutput.recommendedReason, aiOutput.comparisonSummary, ...ruleResult.summary.reasons], 3),
      recommendedReason: aiOutput.recommendedReason,
      comparisonSummary: aiOutput.comparisonSummary
    },
    cta: {
      decisionConfidence: buildDecisionConfidenceText(aiOutput.decisionConfidence, ruleResult.cta.decisionConfidence)
    },
    detail: {
      ...ruleResult.detail,
      pros: recommendedAnalysis?.pros ?? ruleResult.detail.pros,
      cons: recommendedAnalysis?.cons ?? ruleResult.detail.cons
    },
    analyzedCandidates,
    meta: {
      aiUsed: true,
      aiStatus: 'success',
      aiModel: ai.model
    }
  };
}
