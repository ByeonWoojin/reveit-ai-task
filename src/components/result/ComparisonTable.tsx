import { Card } from '../ui/Card';

type ComparisonTableProps = {
  columns: Array<{
    candidateId: string;
    label: string;
    selected?: boolean;
  }>;
  rows: Array<{
    label: string;
    values: Array<{
      candidateId: string;
      value: string;
    }>;
  }>;
};

export function ComparisonTable({ columns, rows }: ComparisonTableProps) {
  return (
    <>
      <Card className="overflow-hidden px-0 py-0 md:hidden">
        <div className="divide-y divide-slate-100">
          {rows.map((row) => (
            <div key={row.label} className="px-4 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">{row.label}</p>
              <div className="mt-3 space-y-2.5">
                {columns.map((column) => {
                  const matched = row.values.find((value) => value.candidateId === column.candidateId);
                  return (
                    <div
                      key={column.candidateId}
                      className={`rounded-2xl border px-3.5 py-3 ${
                        column.selected ? 'border-sky-200 bg-sky-50/70' : 'border-slate-100 bg-slate-50/80'
                      }`}
                    >
                      <p className="text-xs font-medium text-slate-500">{column.label}</p>
                      <p className="mt-1 text-sm leading-6 text-slate-800">{matched?.value ?? '확인 불가'}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="hidden overflow-hidden px-0 py-0 md:block">
        <div className="overflow-x-auto">
          <div className="min-w-[720px]">
            <div
              className="grid border-b border-slate-100 bg-slate-50 px-5 py-3 text-xs font-semibold text-slate-500"
              style={{ gridTemplateColumns: `108px repeat(${columns.length}, minmax(160px, 1fr))` }}
            >
              <span>비교 항목</span>
              {columns.map((column) => (
                <span
                  key={column.candidateId}
                  className={`[display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2] overflow-hidden ${column.selected ? 'text-slate-900' : ''}`}
                >
                  {column.label}
                </span>
              ))}
            </div>
            <div className="divide-y divide-slate-100">
              {rows.map((row) => (
                <div
                  key={row.label}
                  className="grid gap-3 px-5 py-4 text-sm text-slate-700"
                  style={{ gridTemplateColumns: `108px repeat(${columns.length}, minmax(160px, 1fr))` }}
                >
                  <span className="font-medium text-slate-500">{row.label}</span>
                  {columns.map((column) => {
                    const matched = row.values.find((value) => value.candidateId === column.candidateId);
                    return (
                      <span key={column.candidateId} className={column.selected ? 'font-medium text-slate-900' : undefined}>
                        {matched?.value ?? '확인 불가'}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </>
  );
}
