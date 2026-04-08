import { Card } from '../ui/Card';

type SingleProductEvaluationCardProps = {
  product: {
    brand: string;
    name: string;
    modelName: string;
    priceText: string;
    shortSummary: string;
    scoreSummary: string;
    selected: boolean;
  };
};

export function SingleProductEvaluationCard({ product }: SingleProductEvaluationCardProps) {
  return (
    <Card className={product.selected ? 'border-primary/60 bg-primary/5 px-6 py-6' : 'px-6 py-6'}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500">{product.brand}</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-900">{product.name}</h2>
        </div>
        {product.selected ? (
          <span className="rounded-full bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white">평가 대상</span>
        ) : null}
      </div>

      <dl className="mt-5 grid gap-4 md:grid-cols-2">
        <div>
          <dt className="text-xs text-slate-500">모델명</dt>
          <dd className="mt-1 text-sm text-slate-800">{product.modelName}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">가격</dt>
          <dd className="mt-1 text-sm text-slate-800">{product.priceText}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">핵심 요약</dt>
          <dd className="mt-1 text-sm text-slate-800">{product.shortSummary}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">판단 포인트</dt>
          <dd className="mt-1 text-sm text-slate-800">{product.scoreSummary}</dd>
        </div>
      </dl>
    </Card>
  );
}
