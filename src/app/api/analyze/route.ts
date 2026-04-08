import { NextResponse } from 'next/server';
import { analyzeApplianceScenario, buildAIRequestPayload } from '../../../lib/openai';
import type { CandidateErrorItem, EnrichedCandidate, OfficialProductCandidate, TextCandidate } from '../../../lib/candidateTypes';
import { enrichCandidates } from '../../../lib/enrichCandidates';

function isValidBody(body: unknown): body is { userProfile: unknown; candidates: unknown[] } {
  if (body === null || typeof body !== 'object') return false;
  const o = body as Record<string, unknown>;
  if (!('userProfile' in o) || o.userProfile === null || typeof o.userProfile !== 'object') return false;
  if (!Array.isArray(o.candidates) || o.candidates.length === 0) return false;
  return true;
}

function isOfficialCandidate(candidate: EnrichedCandidate): candidate is OfficialProductCandidate {
  return candidate !== null && typeof candidate === 'object' && 'sourceType' in candidate && candidate.sourceType === 'official_url';
}

function isTextCandidate(candidate: EnrichedCandidate): candidate is TextCandidate {
  return candidate !== null && typeof candidate === 'object' && 'sourceType' in candidate && candidate.sourceType === 'text';
}

function isFailedCandidate(candidate: EnrichedCandidate): candidate is CandidateErrorItem {
  return candidate !== null && typeof candidate === 'object' && 'sourceType' in candidate && candidate.sourceType === 'candidate_error';
}

function isDirtyOfficialCandidate(candidate: OfficialProductCandidate): boolean {
  const values = [
    candidate.name,
    candidate.modelName,
    candidate.ratingText,
    candidate.reviewCountText,
    candidate.summary,
    candidate.specsText,
    ...candidate.features
  ].filter((value): value is string => Boolean(value));

  return values.some((value) => {
    const lower = value.toLowerCase();
    return (
      /^https?:\/\//i.test(value) ||
      lower.includes('<script') ||
      lower.includes('window.__') ||
      lower.includes('function(') ||
      lower.includes('document.') ||
      lower.includes('undefined copyright')
    );
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);

    if (!isValidBody(body)) {
      return NextResponse.json(
        { error: '요청 본문에 userProfile과 비어 있지 않은 candidates 배열이 필요합니다.' },
        { status: 400 }
      );
    }

    console.log('[analyze-api] incoming-candidates', body.candidates);

    const enriched = await enrichCandidates(body.candidates);
    const dirtyCandidates = enriched
      .filter(isOfficialCandidate)
      .filter(isDirtyOfficialCandidate)
      .map((candidate) => ({
        input: candidate.input,
        rawInput: candidate.rawInput,
        sourceType: 'candidate_error' as const,
        ok: false as const,
        code: 'INVALID_PRODUCT_DATA' as const,
        message: '추출된 제품 정보에 정제되지 않은 원본 텍스트가 포함되어 분석을 중단했습니다.',
        domain: new URL(candidate.url).hostname
      }));

    const validCandidates = enriched
      .filter((candidate) => isOfficialCandidate(candidate) || isTextCandidate(candidate))
      .filter((candidate) => !isOfficialCandidate(candidate) || !isDirtyOfficialCandidate(candidate));
    const failedCandidates = [...enriched.filter(isFailedCandidate), ...dirtyCandidates];

    console.log('[analyze-api] valid-candidates-count', validCandidates.length);
    console.log('[analyze-api] failed-candidates-count', failedCandidates.length);

    if (validCandidates.length === 0) {
      return NextResponse.json(
        {
          error: '분석 가능한 공식 제품 URL이 없습니다. 삼성 또는 LG 공식 제품 페이지 URL만 지원합니다.',
          failedItems: failedCandidates
        },
        { status: 400 }
      );
    }

    const aiRequestPayload = buildAIRequestPayload({
      userProfile: body.userProfile,
      candidates: validCandidates
    });
    console.log('[analyze-api] ai-request-payload', aiRequestPayload);

    const result = await analyzeApplianceScenario({
      userProfile: body.userProfile,
      candidates: validCandidates,
      onRawResponse: (raw) => console.log('[analyze-api] ai-response', raw)
    });

    return NextResponse.json({
      ...result,
      failedItems: failedCandidates
    });
  } catch (error) {
    console.error('Analyze API error:', error);

    if (error instanceof Error && error.message.includes('OPENAI_API_KEY')) {
      return NextResponse.json(
        {
          error: '서버에 OPENAI_API_KEY가 설정되지 않았습니다. .env.local을 확인해주세요.'
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        error: 'AI 분석 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.'
      },
      { status: 500 }
    );
  }
}
