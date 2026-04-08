import * as cheerio from 'cheerio';
import type {
  CandidateErrorItem,
  CandidateInput,
  OfficialBrand,
  OfficialProductCandidate,
  SpecConfidenceLevel
} from '../candidateTypes';

const REJECT_SPEC_KEYWORDS = [
  '배송',
  '배송비',
  '무료배송',
  '설치',
  '설치비',
  '기사',
  '방문',
  '문자',
  'sms',
  '주문',
  '주문조회',
  '혜택',
  '카드',
  '할부',
  '이벤트',
  '사은품',
  '프로모션',
  '쿠폰',
  '적립',
  '리뷰',
  '별점',
  '후기'
];

const SUPPORT_OR_PROMO_PATTERNS = [
  '고객센터',
  '상담',
  '문의',
  'as 안내',
  '배송 안내',
  '설치 안내',
  '주문 안내',
  '구매 혜택',
  '구매 안내',
  '결제 혜택',
  '트래킹',
  'tracking'
];

const SPEC_NUMERIC_PATTERN =
  /(\d+\s?(kg|KG|l|L|dB|DB|mm|MM|cm|CM|w|W|kWh|KWH|rpm|RPM|Hz|HZ|등급))/;
const FEATURE_HINT_PATTERN =
  /(ai\s?dd|인버터|저소음|절약|급속|스팀|드럼|통돌이|진동|세탁|건조|냉장|냉동|에너지|소음|모델명)/i;
const MODEL_TOKEN_PATTERN = /[A-Z]{1,4}[A-Z0-9-]{5,}/g;

export function cleanText(value?: string | null): string | null {
  const normalized = value?.replace(/\s+/g, ' ').trim();
  return normalized ? normalized : null;
}

export function toCleanString(value: unknown): string | null {
  if (typeof value === 'string') {
    const normalized = value.replace(/\s+/g, ' ').trim();
    return normalized || null;
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  return null;
}

export function looksDirtyText(value: string | null): boolean {
  if (!value) return false;
  const lower = value.toLowerCase();
  return (
    lower.includes('<script') ||
    lower.includes('window.__') ||
    lower.includes('function(') ||
    lower.includes('var ') ||
    lower.includes('const ') ||
    lower.includes('document.') ||
    lower.includes('undefined copyright') ||
    lower.includes('html') ||
    lower.includes('body{')
  );
}

export function sanitizeDisplayText(value: unknown, maxLength = 300): string | null {
  const normalized = toCleanString(value);
  if (!normalized) return null;
  if (looksDirtyText(normalized)) return null;
  if (normalized.length > maxLength) return normalized.slice(0, maxLength).trim();
  return normalized;
}

export function sanitizeFeatureList(values: unknown[]): string[] {
  return values
    .flatMap((value) => splitTextLines(value))
    .map((value) => sanitizeDisplayText(value, 120))
    .filter((value): value is string => Boolean(value))
    .filter((value) => !looksRejectedSpecText(value))
    .filter((value) => isFeatureLikeText(value) || hasSpecLikeNumericPattern(value))
    .filter((value, index, arr) => arr.indexOf(value) === index)
    .slice(0, 6);
}

const PROMO_KEYWORDS = [
  '카드',
  '할인',
  '혜택',
  '이벤트',
  '쿠폰',
  '청구',
  '무이자',
  '적립',
  '사은품',
  '캐시백',
  '멤버십',
  '행사',
  '프로모션',
  '구독',
  '렌탈'
];

const SPEC_KEYWORDS = [
  '용량',
  'kg',
  '크기',
  '치수',
  'mm',
  'cm',
  '에너지',
  '효율',
  '소비전력',
  '설치',
  '방문설치',
  '모델',
  '인버터',
  '세척',
  '건조',
  '냉장',
  '냉동',
  '도어',
  '소음'
];

export function looksPromotionalText(value: string | null): boolean {
  if (!value) return false;
  return PROMO_KEYWORDS.some((keyword) => value.includes(keyword));
}

export function looksProductFeatureText(value: string | null): boolean {
  if (!value) return false;
  if (looksPromotionalText(value)) return false;
  return SPEC_KEYWORDS.some((keyword) => value.includes(keyword));
}

export function collectRelevantSpecEntries($: cheerio.CheerioAPI): Array<{ label: string; value: string }> {
  const entries: Array<{ label: string; value: string }> = [];
  const seen = new Set<string>();

  const remember = (label: unknown, value: unknown) => {
    const cleanLabel = sanitizeDisplayText(label, 60);
    const cleanValue = sanitizeDisplayText(value, 120);
    if (!cleanLabel || !cleanValue) return;
    if (looksPromotionalText(cleanLabel) || looksPromotionalText(cleanValue)) return;
    if (!looksProductFeatureText(`${cleanLabel} ${cleanValue}`)) return;
    const key = `${cleanLabel}:${cleanValue}`;
    if (seen.has(key)) return;
    seen.add(key);
    entries.push({ label: cleanLabel, value: cleanValue });
  };

  $('table tr').each((_, row) => {
    const th = $(row).find('th').first().text();
    const td = $(row).find('td').first().text();
    remember(th, td);
  });

  $('dl').each((_, dl) => {
    const dtList = $(dl).find('dt');
    const ddList = $(dl).find('dd');
    dtList.each((index, dt) => {
      remember($(dt).text(), ddList.eq(index).text());
    });
  });

  return entries;
}

export function buildRelevantSpecsText(entries: Array<{ label: string; value: string }>): string | null {
  const lines = filterSpecLikeLines(entries.map((entry) => `${entry.label} ${entry.value}`), 'entries').filtered;
  if (lines.length === 0) return null;
  return lines.slice(0, 6).join(' / ');
}

export function buildRelevantSummary(entries: Array<{ label: string; value: string }>): string | null {
  const summary = buildRelevantSpecsText(entries);
  return sanitizeDisplayText(summary, 220);
}

export function pickKeyFeatures(values: unknown[]): string[] {
  return sanitizeFeatureList(values);
}

export function isLikelyUrlText(value: string | null): boolean {
  if (!value) return false;
  return /^https?:\/\//i.test(value);
}

export function absoluteUrl(rawUrl: string, candidateUrl: string): string | null {
  try {
    return new URL(rawUrl, candidateUrl).toString();
  } catch {
    return null;
  }
}

export function extractJsonLdProduct($: cheerio.CheerioAPI) {
  const scripts = $('script[type="application/ld+json"]')
    .map((_, element) => $(element).contents().text())
    .get();

  for (const script of scripts) {
    try {
      const parsed = JSON.parse(script) as unknown;
      const queue = Array.isArray(parsed) ? [...parsed] : [parsed];

      while (queue.length > 0) {
        const current = queue.shift();
        if (!current || typeof current !== 'object') continue;
        if (Array.isArray(current)) {
          queue.push(...current);
          continue;
        }

        const record = current as Record<string, unknown>;
        const typeValue = record['@type'];
        const types = Array.isArray(typeValue) ? typeValue : [typeValue];
        const isProduct = types.some((value) => typeof value === 'string' && /product/i.test(value));
        if (isProduct) return record;

        if (Array.isArray(record['@graph'])) queue.push(...(record['@graph'] as unknown[]));
        queue.push(...Object.values(record));
      }
    } catch {
      // Ignore malformed json-ld.
    }
  }

  return null;
}

export function buildExtractorError(
  candidate: CandidateInput,
  rawInput: string,
  code: CandidateErrorItem['code'],
  message: string,
  domain?: string | null
): CandidateErrorItem {
  return {
    ...candidate,
    rawInput,
    sourceType: 'candidate_error',
    ok: false,
    code,
    message,
    domain: domain ?? null
  };
}

export function buildOfficialCandidate(
  candidate: CandidateInput,
  rawInput: string,
  product: Omit<OfficialProductCandidate, 'rawInput' | 'sourceType'>
): OfficialProductCandidate {
  const normalizedFeatures = sanitizeFeatureList(product.features);
  const normalizedSpecsText = buildFilteredSpecsText(product.specsText ? [product.specsText] : [], `candidate:${rawInput}`);

  return {
    ...candidate,
    rawInput,
    sourceType: 'official_url',
    brand: product.brand,
    name: sanitizeDisplayText(product.name, 160) ?? product.name,
    modelName: sanitizeDisplayText(product.modelName, 80),
    url: product.url,
    imageUrl: product.imageUrl,
    priceText: sanitizeDisplayText(product.priceText, 60),
    ratingText: sanitizeDisplayText(product.ratingText, 40),
    reviewCountText: sanitizeDisplayText(product.reviewCountText, 60),
    capacityText: sanitizeDisplayText(product.capacityText, 60),
    energyGradeText: sanitizeDisplayText(product.energyGradeText, 40),
    typeText: sanitizeDisplayText(product.typeText, 40),
    noiseText: sanitizeDisplayText(product.noiseText, 40),
    sizeText: sanitizeDisplayText(product.sizeText, 80),
    summary: sanitizeDisplayText(product.summary, 220),
    features: normalizedFeatures,
    specsText: normalizedSpecsText,
    specConfidence: product.specConfidence
  };
}

export function validateOfficialCandidateCore(
  brand: OfficialBrand,
  name: string | null
): { ok: true } | { ok: false; message: string } {
  if (!brand) {
    return { ok: false, message: '브랜드 정보를 추출하지 못했습니다.' };
  }
  if (!name) {
    return { ok: false, message: '제품명을 추출하지 못했습니다.' };
  }
  return { ok: true };
}

export function splitTextLines(value: unknown): string[] {
  const normalized = toCleanString(value);
  if (!normalized) return [];
  return normalized
    .split(/\n|\/|\||•|·|▪|▶|■/g)
    .map((part) => cleanText(part))
    .filter((part): part is string => Boolean(part));
}

export function looksRejectedSpecText(value: string | null): boolean {
  if (!value) return false;
  const lower = value.toLowerCase();
  return (
    REJECT_SPEC_KEYWORDS.some((keyword) => lower.includes(keyword.toLowerCase())) ||
    SUPPORT_OR_PROMO_PATTERNS.some((pattern) => lower.includes(pattern.toLowerCase()))
  );
}

export function hasSpecLikeNumericPattern(value: string | null): boolean {
  if (!value) return false;
  return SPEC_NUMERIC_PATTERN.test(value);
}

export function isFeatureLikeText(value: string | null): boolean {
  if (!value || looksRejectedSpecText(value)) return false;
  if (value.length > 120) return false;
  return FEATURE_HINT_PATTERN.test(value) || looksProductFeatureText(value);
}

function isPlausibleModelToken(value: string): boolean {
  return /[A-Z]/.test(value) && /\d/.test(value) && value.replace(/-/g, '').length >= 6;
}

function chooseBestModelToken(tokens: string[]): string | null {
  const candidates = tokens
    .map((token) => token.trim().toUpperCase())
    .filter((token) => isPlausibleModelToken(token))
    .sort((a, b) => b.replace(/-/g, '').length - a.replace(/-/g, '').length);
  return candidates[0] ?? null;
}

function extractModelTokens(value: string | null): string[] {
  if (!value) return [];
  const normalized = value.toUpperCase();
  return normalized.match(MODEL_TOKEN_PATTERN) ?? [];
}

export function extractModelName(rawInput: string, title?: string | null, fallback?: string | null): string | null {
  let modelFromUrl: string | null = null;
  try {
    const parsed = new URL(rawInput);
    const decodedPath = decodeURIComponent(parsed.pathname).toUpperCase();
    modelFromUrl = chooseBestModelToken(extractModelTokens(decodedPath));
  } catch {
    modelFromUrl = null;
  }
  console.log('[extractor] model-from-url', { rawInput, modelName: modelFromUrl });

  const titleSource = cleanText([title, fallback].filter(Boolean).join(' '));
  const modelFromTitle = chooseBestModelToken(extractModelTokens(titleSource));
  console.log('[extractor] model-from-title', { rawInput, modelName: modelFromTitle });

  return modelFromUrl ?? modelFromTitle ?? sanitizeDisplayText(fallback, 80);
}

export function filterSpecLikeLines(lines: unknown[], context: string) {
  const rawLines = lines
    .flatMap((line) => splitTextLines(line))
    .map((line) => sanitizeDisplayText(line, 180))
    .filter((line): line is string => Boolean(line))
    .filter((line, index, arr) => arr.indexOf(line) === index);

  const filtered: string[] = [];
  const rejected: string[] = [];

  for (const line of rawLines) {
    if (looksRejectedSpecText(line) || !hasSpecLikeNumericPattern(line)) {
      rejected.push(line);
      continue;
    }
    filtered.push(line);
  }

  console.log('[preprocess] raw-spec-lines', { context, lines: rawLines });
  console.log('[preprocess] filtered-spec-lines', { context, lines: filtered });
  console.log('[preprocess] rejected-spec-lines', { context, lines: rejected });

  return {
    raw: rawLines,
    filtered,
    rejected
  };
}

export function buildFilteredSpecsText(lines: unknown[], context: string): string | null {
  const result = filterSpecLikeLines(lines, context);
  const joined = result.filtered.length > 0 ? result.filtered.join(' / ') : null;
  return sanitizeDisplayText(joined, 500);
}

export function collectSpecTextFromSelectors($: cheerio.CheerioAPI, selectors: string[]): string[] {
  const lines: string[] = [];
  const seen = new Set<string>();

  for (const selector of selectors) {
    $(selector).each((_, element) => {
      const text = sanitizeDisplayText($(element).text(), 180);
      if (!text || seen.has(text)) return;
      seen.add(text);
      lines.push(text);
    });
  }

  return lines;
}

export function logPreprocessResult(rawInput: string, modelName: string | null, specsText: string | null) {
  console.log('[preprocess] final-modelName', { rawInput, modelName });
  console.log('[preprocess] final-specsText-length', { rawInput, length: specsText?.length ?? 0 });
}

export function extractCapacityText(value: string | null): string | null {
  if (!value) return null;
  const matched = value.match(/\b(\d{1,2}(?:\.\d+)?)\s?(kg|KG|l|L)\b/);
  return matched ? `${matched[1]}${matched[2].toUpperCase() === 'L' ? 'L' : 'kg'}` : null;
}

export function extractEnergyGradeText(value: string | null): string | null {
  if (!value) return null;
  const matched = value.match(/([1-5])\s*등급/);
  return matched ? `${matched[1]}등급` : null;
}

export function extractTypeText(value: string | null): string | null {
  if (!value) return null;
  if (value.includes('드럼')) return '드럼';
  if (value.includes('통돌이')) return '통돌이';
  return null;
}

export function extractNoiseText(value: string | null): string | null {
  if (!value) return null;
  const matched = value.match(/\b(\d{1,2})\s?dB\b/i);
  return matched ? `${matched[1]}dB` : null;
}

export function extractSizeText(value: string | null): string | null {
  if (!value) return null;
  const matched =
    value.match(/\b\d{2,4}\s?(?:x|X|×)\s?\d{2,4}\s?(?:x|X|×)\s?\d{2,4}\s?(?:mm|cm)\b/i) ||
    value.match(/\b\d{2,4}\s?mm\s?[xX×]\s?\d{2,4}\s?mm\s?[xX×]\s?\d{2,4}\s?mm\b/i);
  return matched ? cleanText(matched[0]) : null;
}

export function summarizeStructuredSpecs(fields: {
  capacityText?: string | null;
  energyGradeText?: string | null;
  typeText?: string | null;
  noiseText?: string | null;
  sizeText?: string | null;
}): string | null {
  const parts = [
    fields.capacityText ? `용량 ${fields.capacityText}` : null,
    fields.energyGradeText ? `에너지등급 ${fields.energyGradeText}` : null,
    fields.typeText ? `타입 ${fields.typeText}` : null,
    fields.noiseText ? `소음 ${fields.noiseText}` : null,
    fields.sizeText ? `크기 ${fields.sizeText}` : null
  ].filter((part): part is string => Boolean(part));
  return parts.length > 0 ? parts.join(' / ') : null;
}

export function hasMajorFitField(candidate: Pick<OfficialProductCandidate, 'capacityText' | 'typeText' | 'energyGradeText'>): boolean {
  return Boolean(candidate.capacityText || candidate.typeText || candidate.energyGradeText);
}

export function inferConfidence(value: string | null, source: 'page' | 'title' | 'none'): SpecConfidenceLevel {
  if (!value) return 'none';
  if (source === 'page') return 'high';
  if (source === 'title') return 'low';
  return 'none';
}
