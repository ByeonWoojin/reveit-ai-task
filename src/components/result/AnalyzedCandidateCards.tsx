import { Card } from '../ui/Card';

type CandidateCard = {
  candidateId: string;
  brand: string;
  name: string;
  displayName: string;
  modelName: string;
  priceText: string;
  shortSummary: string;
  scoreSummary: string;
  selected: boolean;
  fitExplanation?: string;
};

type AnalyzedCandidateCardsProps = {
  items: CandidateCard[];
};

export function AnalyzedCandidateCards({ items }: AnalyzedCandidateCardsProps) {
  if (items.length === 0) return null;

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold text-slate-900">분석된 후보 요약</h2>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <Card
            key={item.candidateId}
            className={item.selected ? 'border-primary/60 bg-primary/5 px-5 py-5' : 'px-5 py-5'}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">{item.brand}</p>
                <p className="mt-1 break-words text-sm font-semibold text-slate-900 [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2] overflow-hidden">
                  {item.displayName}
                </p>
              </div>
              {item.selected ? (
                <span className="rounded-full bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white">Best 1</span>
              ) : null}
            </div>
            <dl className="mt-4 space-y-2 text-sm text-slate-700">
              <div>
                <dt className="text-xs text-slate-500">모델명</dt>
                <dd>{item.modelName}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">가격</dt>
                <dd>{item.priceText}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">핵심 요약</dt>
                <dd>{item.shortSummary}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">판단 포인트</dt>
                <dd>{item.scoreSummary}</dd>
              </div>
              {item.fitExplanation ? (
                <div>
                  <dt className="text-xs text-slate-500">AI 해석</dt>
                  <dd>{item.fitExplanation}</dd>
                </div>
              ) : null}
            </dl>
          </Card>
        ))}
      </div>
    </section>
  );
}
