import clsx from 'clsx';

export interface PillOption {
  value: string;
  label: string;
}

interface PillSelectorProps {
  options: PillOption[];
  value: string | null;
  onChange: (value: string) => void;
}

export function PillSelector({ options, value, onChange }: PillSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {options.map((option) => {
        const isActive = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={clsx(
              'rounded-full border px-4 py-2.5 text-sm font-medium transition-all duration-200 ease-out',
              isActive
                ? 'border-sky-300 bg-sky-100 text-slate-900 shadow-sm'
                : 'border-[rgba(15,23,42,0.08)] bg-white text-slate-600 hover:scale-[1.02] hover:border-[#BDE0FE] hover:bg-[#F0F9FF]'
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
