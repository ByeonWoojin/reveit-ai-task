import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

interface AlternativeProductsProps {
  alternatives: {
    name: string;
    reason: string;
  }[];
}

export function AlternativeProducts({ alternatives }: AlternativeProductsProps) {
  return (
    <Card className="px-6 py-5">
      <h3 className="text-sm font-semibold text-slate-900">대안 제품</h3>
      <div className="mt-3 space-y-3 text-sm">
        {alternatives.map((alt) => (
          <div
            key={alt.name}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-3"
          >
            <div>
              <p className="font-medium text-slate-900">{alt.name}</p>
              <p className="mt-1 text-xs text-slate-500">{alt.reason}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex justify-end">
        <Button variant="ghost" size="sm" className="border border-slate-200 bg-white text-xs">
          다른 후보와도 비교하기
        </Button>
      </div>
    </Card>
  );
}

