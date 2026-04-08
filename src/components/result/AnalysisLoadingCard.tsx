const LOADING_STEPS = [
  '상품 정보를 불러오는 중입니다',
  '핵심 스펙을 정리하고 있습니다',
  '규칙 기반 점수를 계산하고 있습니다',
  'AI가 최종 판단 설명을 정리하고 있습니다'
] as const;

export function AnalysisLoadingCard() {
  return (
    <div className="overflow-hidden rounded-3xl border border-[#BDE0FE]/80 bg-white shadow-soft">
      <div className="border-b border-[#BDE0FE]/70 bg-[#BDE0FE]/30 px-6 py-4">
        <p className="text-xs font-semibold tracking-wide text-slate-500">ANALYSIS IN PROGRESS</p>
        <h2 className="mt-1 text-lg font-semibold text-slate-900">분석 준비가 진행 중입니다</h2>
        <p className="mt-1 text-sm text-slate-600">
          판매 페이지를 확인하고 핵심 스펙을 구조화한 뒤, 사용자 조건에 맞춰 판단하고 있습니다.
        </p>
      </div>

      <div className="space-y-4 px-6 py-5">
        {LOADING_STEPS.map((step, index) => (
          <div
            key={step}
            className="flex items-center gap-4 rounded-2xl bg-slate-50 px-4 py-3 animate-loading-step"
            style={{ animationDelay: `${index * 0.25}s` }}
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#BDE0FE] text-xs font-semibold text-slate-700">
              {index + 1}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-slate-800">{step}</p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#BDE0FE]/40">
                <div className="h-full w-2/3 rounded-full bg-[#8EC5F8] animate-loading-bar" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
