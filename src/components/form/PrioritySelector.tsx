import clsx from 'clsx';

interface PrioritySelectorProps {
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
}

export function PrioritySelector({ options, selected, onChange }: PrioritySelectorProps) {
  const toggle = (option: string) => {
    const exists = selected.includes(option);
    if (exists) {
      onChange(selected.filter((item) => item !== option));
      return;
    }
    if (selected.length >= 3) return;
    onChange([...selected, option]);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2.5">
        {options.map((option) => {
          const index = selected.findIndex((s) => s === option);
          const isActive = index !== -1;
          const orderLabel = isActive ? index + 1 : null;

          return (
            <button
              key={option}
              type="button"
              onClick={() => toggle(option)}
              className={clsx(
                'group relative flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-all duration-200 ease-out',
                isActive
                  ? 'border-sky-300 bg-sky-100 text-slate-900 shadow-sm'
                  : 'border-[rgba(15,23,42,0.08)] bg-white text-slate-600 hover:scale-[1.02] hover:border-[#BDE0FE] hover:bg-[#F0F9FF]'
              )}
            >
              {orderLabel && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-[10px] font-semibold text-white shadow-sm">
                  {orderLabel}
                </span>
              )}
              <span>{option}</span>
            </button>
          );
        })}
      </div>
      <p className="text-xs leading-5 text-slate-500">
        가장 중요하게 생각하는 요소를 최대 3개까지 선택해주세요.
        <br />
        <span className="font-medium text-slate-600">선택 순서가 AI 판단의 우선 기준이 됩니다.</span>
      </p>
    </div>
  );
}
