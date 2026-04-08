import type { KeyboardEvent } from 'react';
import clsx from 'clsx';
import { Tag } from '../ui/Tag';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface ProductCardProps {
  id: string;
  name: string;
  summary: string;
  tags: string[];
  url: string;
  selected?: boolean;
  onSelect?: () => void;
}

export function ProductCard({ id, name, summary, tags, url, selected, onSelect }: ProductCardProps) {
  return (
    <Card
      className={clsx(
        'rounded-3xl border p-0',
        selected ? 'border-sky-300 bg-white shadow-sm ring-1 ring-sky-200/70' : 'border-[rgba(15,23,42,0.08)] bg-white'
      )}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={onSelect}
        onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onSelect?.();
          }
        }}
        className={clsx(
          'group flex h-full cursor-pointer flex-col rounded-3xl px-5 py-5 transition-all duration-200 ease-out',
          selected ? 'bg-white' : 'hover:-translate-y-[1px] hover:bg-[#F0F9FF]'
        )}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Candidate {id}</p>
            <h3 className="mt-2 break-words text-base font-semibold text-slate-900">{name}</h3>
            <p className="mt-1.5 text-sm leading-6 text-slate-500">{summary}</p>
          </div>

          <span
            className={clsx(
              'mt-0.5 inline-flex h-7 min-w-7 items-center justify-center rounded-full border text-xs font-semibold transition-all',
              selected
                ? 'border-sky-300 bg-sky-100 text-slate-900'
                : 'border-[rgba(15,23,42,0.08)] bg-white text-slate-400 group-hover:border-sky-200 group-hover:text-sky-500'
            )}
            aria-hidden
          >
            {selected ? (
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3.5 8.5 6.5 11.5 12.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              '+'
            )}
          </span>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-100 bg-slate-50/80 px-3.5 py-3 text-xs leading-5 text-slate-500">
          <span className="font-medium text-slate-700">공식 링크</span>
          <p className="mt-1 break-all">{url}</p>
        </div>

        <div className="mt-auto">
          <Button
            fullWidth
            size="md"
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onSelect?.();
            }}
            variant={selected ? 'secondary' : 'ghost'}
            className="mt-5"
          >
            {selected ? '선택됨' : '선택하기'}
          </Button>
        </div>
      </div>
    </Card>
  );
}
