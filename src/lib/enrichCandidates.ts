import type { CandidateErrorItem, CandidateInput, EnrichedCandidate } from './candidateTypes';
import { detectSupportedOfficialDomain, isProbablyUrl, parseHostname } from './officialUrl';
import { extractLgProduct } from './extractors/lgExtractor';
import { enrichCandidateByModelLookup } from './extractors/modelLookup';
import { extractSamsungProduct } from './extractors/samsungExtractor';

function getRawInput(candidate: CandidateInput): string {
  if (typeof candidate.input === 'string' && candidate.input.trim()) return candidate.input.trim();
  if (typeof candidate.name === 'string' && candidate.name.trim()) return candidate.name.trim();
  return '';
}

function buildCandidateError(
  candidate: CandidateInput,
  rawInput: string,
  code: CandidateErrorItem['code'],
  message: string
): CandidateErrorItem {
  return {
    ...candidate,
    rawInput,
    sourceType: 'candidate_error',
    ok: false,
    code,
    message,
    domain: parseHostname(rawInput)
  };
}

export async function enrichCandidates(candidates: unknown[]): Promise<EnrichedCandidate[]> {
  if (!Array.isArray(candidates) || candidates.length === 0) return [];

  const results: EnrichedCandidate[] = [];

  for (const candidate of candidates) {
    if (candidate === null || typeof candidate !== 'object') {
      results.push(candidate as EnrichedCandidate);
      continue;
    }

    const typed = candidate as CandidateInput;
    const rawInput = getRawInput(typed);

    if (!rawInput) {
      results.push(buildCandidateError(typed, rawInput, 'INVALID_INPUT', '제품 URL을 입력해주세요.'));
      continue;
    }

    if (!isProbablyUrl(rawInput)) {
      results.push(
        buildCandidateError(
          typed,
          rawInput,
          'INVALID_INPUT',
          '삼성 또는 LG 공식 제품 URL만 입력할 수 있습니다.'
        )
      );
      continue;
    }

    const detectedDomain = detectSupportedOfficialDomain(rawInput);
    console.log('[candidate-router] detected-domain', { rawInput, detectedDomain });

    if (detectedDomain === 'samsung') {
      const extracted = await extractSamsungProduct(typed, rawInput);
      results.push(
        extracted && typeof extracted === 'object' && 'sourceType' in extracted && extracted.sourceType === 'official_url'
          ? await enrichCandidateByModelLookup(typed, extracted)
          : extracted
      );
      continue;
    }

    if (detectedDomain === 'lg') {
      const extracted = await extractLgProduct(typed, rawInput);
      results.push(
        extracted && typeof extracted === 'object' && 'sourceType' in extracted && extracted.sourceType === 'official_url'
          ? await enrichCandidateByModelLookup(typed, extracted)
          : extracted
      );
      continue;
    }

    results.push(
      buildCandidateError(
        typed,
        rawInput,
        'UNSUPPORTED_DOMAIN',
        'Only Samsung and LG official product URLs are supported.'
      )
    );
  }

  return results;
}
