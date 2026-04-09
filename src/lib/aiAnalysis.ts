import OpenAI from 'openai';
import { z } from 'zod';
import type { AnalyzeApiResponse, RuleAnalysisContext } from './openai';

const AI_ANALYSIS_SCHEMA = z.object({
  summary: z.string().min(1),
  recommendedProductId: z.string().min(1),
  recommendedReason: z.string().min(1),
  comparisonSummary: z.string().min(1),
  decisionConfidence: z.enum(['high', 'medium', 'low']),
  candidateAnalyses: z.array(
    z.object({
      candidateId: z.string().min(1),
      pros: z.array(z.string().min(1)).min(1).max(4),
      cons: z.array(z.string().min(1)).min(1).max(4),
      fitExplanation: z.string().min(1)
    })
  ).min(1)
});

export type AIAnalysisOutput = z.infer<typeof AI_ANALYSIS_SCHEMA>;

// This layer rewrites already-scored candidate data into short purchase advice,
// so we default to a lighter model and allow upgrades only via env override.
const DEFAULT_OPENAI_MODEL = 'gpt-4.1-nano';

function isDevelopment() {
  return process.env.NODE_ENV !== 'production';
}

function getOpenAIClient(): OpenAI | null {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return null;
  return new OpenAI({ apiKey });
}

function buildPrompt(input: {
  userProfile: RuleAnalysisContext['userProfile'];
  category: RuleAnalysisContext['category'];
  ruleResult: AnalyzeApiResponse;
  ruleContext: RuleAnalysisContext;
}) {
  const payload = {
    userProfile: input.userProfile,
    category: input.category,
    currentRuleBasedRecommendation: {
      recommendedCandidateId: input.ruleResult.recommendedCandidateId,
      headline: input.ruleResult.summary.headline,
      reasons: input.ruleResult.summary.reasons,
      pros: input.ruleResult.detail.pros,
      cons: input.ruleResult.detail.cons,
      comparisonMode: input.ruleResult.detail.comparisonMode
    },
    candidates: input.ruleContext.candidates,
    comparisonTable: input.ruleContext.comparisonTable,
    interpretationGuide: '각 후보에는 interpretation.label, interpretation.summary, interpretation.pros, interpretation.cons가 포함되어 있으며, 이는 기존 규칙 기반 threshold를 생활 언어로 풀어 쓴 해석값이다. AI는 이 해석값을 우선 참고해 과장 없이 정리해야 한다.'
  };

  return JSON.stringify(payload, null, 2);
}

function buildJsonFormatGuide() {
  return [
    '{',
    '  "summary": "이 사용자의 조건에서는 cand_1이 가장 적합합니다.",',
    '  "recommendedProductId": "cand_1",',
    '  "recommendedReason": "1~2인 가구와 오피스텔 환경 기준에서 공간 부담이 적고 핵심 기능과 예산 균형이 가장 안정적입니다.",',
    '  "comparisonSummary": "cand_1은 공간 적합성과 가격 균형이 좋고, cand_2는 성능은 높지만 현재 조건에서는 과한 편이며, cand_3는 가격은 무난하지만 핵심 기능 정보가 부족합니다.",',
    '  "decisionConfidence": "high",',
    '  "candidateAnalyses": [',
    '    {',
    '      "candidateId": "cand_1",',
    '      "pros": ["공간 제약에 비교적 잘 맞습니다.", "예산 기준에서 크게 벗어나지 않습니다.", "핵심 비교 스펙이 확보되어 있습니다."],',
    '      "cons": ["프리미엄 기능은 제한적일 수 있습니다.", "세부 설치 전 실측 확인이 필요할 수 있습니다."],',
    '      "fitExplanation": "현재 사용자 조건에서는 용량과 설치 부담의 균형이 좋아 우선 검토 대상으로 적합합니다."',
    '    }',
    '  ]',
    '}'
  ].join('\n');
}

export async function generateAIAnalysis(input: {
  userProfile: RuleAnalysisContext['userProfile'];
  category: RuleAnalysisContext['category'];
  ruleResult: AnalyzeApiResponse;
  ruleContext: RuleAnalysisContext;
}): Promise<{ output: AIAnalysisOutput; model: string } | null> {
  const client = getOpenAIClient();
  if (!client) return null;

  const model = process.env.OPENAI_MODEL?.trim() || DEFAULT_OPENAI_MODEL;
  const prompt = buildPrompt(input);
  const formatGuide = buildJsonFormatGuide();

  try {
    const response = await client.chat.completions.create({
      model,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            [
              '당신은 가전 구매 의사결정을 돕는 분석가다.',
              '반드시 한국어로 작성하라.',
              '반드시 아래 JSON 형식만 반환하고 다른 텍스트는 포함하지 말 것.',
              '코드블록 마크다운(```)을 쓰지 말 것.',
              '설명 문단, 서론, 후기, 주석을 추가하지 말 것.',
              '추측하지 말고 제공된 데이터만 사용하라.',
              '마케팅 문구를 쓰지 말고 구매 조언 형태로 간결하게 설명하라.',
              'recommendedProductId는 반드시 제공된 candidateId 중 하나여야 한다.',
              'summary, recommendedProductId, recommendedReason, comparisonSummary, decisionConfidence, candidateAnalyses를 모두 반드시 포함하라.',
              'candidateAnalyses의 각 항목에는 candidateId, pros, cons, fitExplanation을 모두 반드시 포함하라.',
              'pros와 cons는 각각 1개 이상 4개 이하의 문자열 배열로 작성하라.',
              'decisionConfidence는 high, medium, low 중 하나만 사용하라.',
              'candidateAnalyses는 가능하면 모든 후보를 포함하라.',
              '정보가 부족한 경우에도 필드를 생략하지 말고 부족하다는 취지로 문장을 작성하라.'
            ].join(' ')
        },
        {
          role: 'user',
          content: [
            '아래 입력을 바탕으로 최종 추천 해석을 생성하라.',
            '출력 JSON은 반드시 아래 구조와 정확히 같은 키를 포함해야 한다.',
            '필수 JSON 구조:',
            '{',
            '  "summary": string,',
            '  "recommendedProductId": string,',
            '  "recommendedReason": string,',
            '  "comparisonSummary": string,',
            '  "decisionConfidence": "high" | "medium" | "low",',
            '  "candidateAnalyses": [',
            '    {',
            '      "candidateId": string,',
            '      "pros": string[],',
            '      "cons": string[],',
            '      "fitExplanation": string',
            '    }',
            '  ]',
            '}',
            '',
            '예시 JSON:',
            formatGuide,
            '',
            '작성 규칙:',
            '- 사용자 입력값 전체를 반영할 것',
            '- 후보별 정규화 스펙과 규칙 기반 점수 정보를 참고할 것',
            '- 후보별 interpretation 필드가 있으면 이를 우선 참고해 생활 언어로 정리할 것',
            '- 용량, 크기, 면적 해석은 interpretation의 표현 강도를 크게 벗어나지 말 것',
            '- summary는 한두 문장으로 전체 추천 결론을 요약할 것',
            '- recommendedProductId는 반드시 실제 후보 ID 중 하나로 채울 것',
            '- recommendedReason은 왜 1순위인지 명확히 설명할 것',
            '- comparisonSummary에는 왜 다른 후보가 밀리는지도 함께 설명할 것',
            '- 각 candidateAnalyses 항목마다 fitExplanation을 반드시 포함할 것',
            '- 정보가 부족하면 그 사실을 문장에 포함하되 필드는 생략하지 말 것',
            '- 출력은 JSON 객체 하나만 반환할 것',
            '',
            prompt
          ].join('\n')
        }
      ]
    });

    const content = response.choices[0]?.message?.content;
    if (!content) return null;

    if (isDevelopment()) {
      console.log('[ai-analysis] raw-response', content);
    }

    const parsed = JSON.parse(content) as unknown;
    const output = AI_ANALYSIS_SCHEMA.parse(parsed);
    return { output, model };
  } catch (error) {
    if (isDevelopment()) {
      console.error('[ai-analysis] failed', error);
    }
    return null;
  }
}
