import { Card } from '../ui/Card';

interface ProsConsListProps {
  pros: string[];
  cons: string[];
}

export function ProsConsList({ pros, cons }: ProsConsListProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="px-4 py-5 sm:px-6">
        <h3 className="text-sm font-semibold text-slate-900">장점</h3>
        <ul className="mt-3 space-y-1.5 text-sm text-slate-700">
          {pros.map((item, index) => (
            <li key={index}>✔ {item}</li>
          ))}
        </ul>
      </Card>
      <Card className="px-4 py-5 sm:px-6">
        <h3 className="text-sm font-semibold text-slate-900">고려사항</h3>
        <ul className="mt-3 space-y-1.5 text-sm text-slate-700">
          {cons.map((item, index) => (
            <li key={index}>• {item}</li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
