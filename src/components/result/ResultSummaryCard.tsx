import { Card } from '../ui/Card';
import { dedupeReasons } from '../../lib/reasons';

interface ResultSummaryCardProps {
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
  decisionConfidence: string;
}

const BADGE_STYLES: Record<ResultSummaryCardProps['badge']['type'], string> = {
  primary: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  caution: 'bg-amber-50 text-amber-700 border-amber-100'
};

export function ResultSummaryCard({ badge, summary, decisionConfidence }: ResultSummaryCardProps) {
  const supportMessage =
    typeof decisionConfidence === 'string' && decisionConfidence.trim() && decisionConfidence.trim() !== '확인 불가'
      ? decisionConfidence.trim()
      : summary.headline;
  const visibleReasons = dedupeReasons(summary.reasons, 3);

  return (
    <Card className="flex flex-col gap-4 px-4 py-5 sm:px-6 sm:py-6 md:px-8 md:py-7">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div
          className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${BADGE_STYLES[badge.type]}`}
        >
          {badge.label}
        </div>
        <p className="text-xs leading-5 text-slate-500">입력하신 생활 상황과 후보 제품을 종합적으로 분석한 결과입니다.</p>
      </div>

      <div>
        <p className="text-sm font-medium text-slate-500">{summary.name}</p>
        <h1 className="mt-1 text-xl font-semibold tracking-tight text-slate-900 md:text-2xl">{summary.headline}</h1>
        <ol className="mt-3 space-y-1.5 text-sm text-slate-700">
          {visibleReasons.map((reason, index) => (
            <li key={index}>
              {index + 1}. {reason}
            </li>
          ))}
        </ol>
        {summary.recommendedReason ? (
          <div className="mt-4 rounded-2xl border border-sky-100 bg-sky-50/70 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-sky-700">추천 이유</p>
            <p className="mt-1 text-sm leading-6 text-slate-700">{summary.recommendedReason}</p>
          </div>
        ) : null}
        {summary.comparisonSummary ? (
          <div className="mt-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">후보 비교 해석</p>
            <p className="mt-1 text-sm leading-6 text-slate-700">{summary.comparisonSummary}</p>
          </div>
        ) : null}
        {supportMessage ? (
          <p className="mt-4 rounded-2xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700">{supportMessage}</p>
        ) : null}
      </div>
    </Card>
  );
}
