import { Card } from '../ui/Card';

interface RelatedItem {
  name: string;
  reason: string;
  type: string;
}

interface RelatedItemsProps {
  items: RelatedItem[];
}

export function RelatedItems({ items }: RelatedItemsProps) {
  if (items.length === 0) return null;

  return (
    <section className="space-y-3">
      <h2 className="text-sm font-semibold text-slate-900">함께 고려할 보완 아이템</h2>
      <div className="grid gap-3 md:grid-cols-3">
        {items.map((item) => (
          <Card key={item.name} className="flex flex-col px-4 py-4">
            <div className="mb-3">
              <p className="break-words text-sm font-semibold text-slate-900">{item.name}</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">{item.reason}</p>
              <p className="mt-2 text-[11px] font-medium text-sky-700">{item.type}</p>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
