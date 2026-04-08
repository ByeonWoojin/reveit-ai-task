type ReasonPerspective =
  | 'priority'
  | 'environment'
  | 'efficiency'
  | 'budget'
  | 'performance'
  | 'stability'
  | 'unknown';

type ReasonInput =
  | string
  | {
      text: string;
      perspective?: ReasonPerspective;
    };

const REASON_STOP_WORDS = new Set([
  '기준',
  '상대적',
  '상대적으로',
  '비교',
  '근거',
  '정보',
  '확인',
  '됩니다',
  '있습니다',
  '좋습니다',
  '가장',
  '현재',
  '사용자',
  '조건',
  '제품',
  '공식',
  '페이지',
  '측면',
  '판단',
  '가능합니다',
  '유리합니다',
  '안정적입니다',
  '안정적으로',
  '비교적',
  '측면에서'
]);

function normalizeReasonText(reason: string): string {
  return reason
    .replace(/^\s*\d+\s*[\.\)]\s*/g, '')
    .replace(/[•·]/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function tokenizeReason(reason: string): string[] {
  return normalizeReasonText(reason)
    .split(' ')
    .map((token) => token.trim())
    .filter((token) => token.length >= 2 && !REASON_STOP_WORDS.has(token));
}

function overlapRatio(a: string[], b: string[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const aSet = new Set(a);
  const bSet = new Set(b);
  let overlap = 0;

  for (const token of aSet) {
    if (bSet.has(token)) overlap += 1;
  }

  return overlap / Math.min(aSet.size, bSet.size);
}

function inferPerspective(reason: string): ReasonPerspective {
  const normalized = normalizeReasonText(reason);

  if (/(최우선|우선순위|생활|사용 패턴|가구|저소음)/.test(normalized)) return 'priority';
  if (/(설치|공간|주거|동선|면적|복층|단독주택|오피스텔|빌라|문턱|계단)/.test(normalized)) return 'environment';
  if (/(에너지|효율|전기요금|유지비|인버터)/.test(normalized)) return 'efficiency';
  if (/(가격|예산|가성비|균형)/.test(normalized)) return 'budget';
  if (/(성능|화질|용량|맵핑|핵심|패널|냉방|청소|사양|스펙)/.test(normalized)) return 'performance';
  if (/(공식|비교 정보|근거|확보)/.test(normalized)) return 'stability';
  return 'unknown';
}

function normalizeReasonInput(input: ReasonInput): { text: string; perspective: ReasonPerspective } | null {
  const text = typeof input === 'string' ? input : input.text;
  const cleaned = typeof text === 'string' ? text.replace(/\s+/g, ' ').trim() : '';
  if (!cleaned || cleaned === '확인 불가') return null;

  return {
    text: cleaned,
    perspective: typeof input === 'string' ? inferPerspective(cleaned) : input.perspective ?? inferPerspective(cleaned)
  };
}

function areReasonsSimilar(a: string, b: string): boolean {
  const normalizedA = normalizeReasonText(a);
  const normalizedB = normalizeReasonText(b);

  if (!normalizedA || !normalizedB) return false;
  if (normalizedA === normalizedB) return true;
  if (normalizedA.includes(normalizedB) || normalizedB.includes(normalizedA)) return true;

  const tokensA = tokenizeReason(a);
  const tokensB = tokenizeReason(b);

  return overlapRatio(tokensA, tokensB) >= 0.75;
}

export function dedupeReasons(reasons: string[], max = 3): string[] {
  const unique: string[] = [];

  for (const reason of reasons) {
    const normalized = normalizeReasonInput(reason);
    if (!normalized) continue;
    if (unique.some((existing) => areReasonsSimilar(existing, normalized.text))) continue;
    unique.push(normalized.text);
    if (unique.length >= max) break;
  }

  return unique;
}

export function selectDistinctReasons(reasons: ReasonInput[], max = 3): string[] {
  const normalized = reasons
    .map(normalizeReasonInput)
    .filter((item): item is { text: string; perspective: ReasonPerspective } => item !== null);

  const selected: string[] = [];
  const usedPerspectives = new Set<ReasonPerspective>();

  for (const reason of normalized) {
    if (selected.length >= max) break;
    if (usedPerspectives.has(reason.perspective)) continue;
    if (selected.some((existing) => areReasonsSimilar(existing, reason.text))) continue;
    selected.push(reason.text);
    usedPerspectives.add(reason.perspective);
  }

  if (selected.length >= max) return selected;

  for (const reason of normalized) {
    if (selected.length >= max) break;
    if (selected.some((existing) => areReasonsSimilar(existing, reason.text))) continue;
    selected.push(reason.text);
  }

  return selected;
}
