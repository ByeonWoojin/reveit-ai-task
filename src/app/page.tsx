import Link from 'next/link';
import { PageShell } from '../components/layout/PageShell';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

function HeroApplianceDecor() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Light scan grid */}
      <div
        className="absolute -left-1/4 top-1/2 h-[140%] w-[150%] -translate-y-1/2 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(90deg, rgb(14 165 233) 1px, transparent 1px), linear-gradient(rgb(14 165 233) 1px, transparent 1px)',
          backgroundSize: '48px 48px'
        }}
      />
      {/* Fridge — line art */}
      <svg
        viewBox="0 0 120 200"
        className="absolute -left-4 bottom-2 h-40 w-[9rem] text-slate-400/25 sm:left-4 sm:h-52 sm:w-[8.5rem]" fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      >
        <rect x="18" y="12" width="84" height="176" rx="10" />
        <line x1="18" y1="72" x2="102" y2="72" />
        <line x1="60" y1="12" x2="60" y2="188" />
        <circle cx="46" cy="44" r="3" className="text-sky-400/50" fill="currentColor" stroke="none" />
        <circle cx="74" cy="120" r="2.5" className="text-sky-400/40" fill="currentColor" stroke="none" />
        <path d="M88 38h8M88 46h8" className="text-sky-400/35" strokeWidth="1.5" />
      </svg>
      {/* Washer */}
      <svg
        viewBox="0 0 140 160"
        className="absolute -right-6 bottom-0 h-40 w-[9rem] text-slate-400/22 sm:right-2 sm:h-48 sm:w-[10rem]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      >
        <rect x="22" y="24" width="96" height="120" rx="14" />
        <circle cx="70" cy="84" r="34" />
        <circle cx="70" cy="84" r="22" className="text-sky-400/30" />
        <rect x="48" y="36" width="44" height="10" rx="3" />
        <circle cx="56" cy="41" r="2" className="text-sky-400/45" fill="currentColor" stroke="none" />
        <path d="M96 38v6M102 41h-8" className="text-sky-400/35" strokeWidth="1.5" />
      </svg>
      {/* Floating data points */}
      <div className="absolute left-[18%] top-[22%] h-1.5 w-1.5 rounded-full bg-sky-400/35 shadow-[0_0_0_6px_rgba(56,189,248,0.08)]" />
      <div className="absolute right-[22%] top-[30%] h-1 w-1 rounded-full bg-sky-400/40" />
      <div className="absolute left-[42%] bottom-[28%] h-2 w-2 rounded-full border border-sky-300/25 bg-sky-200/20" />
    </div>
  );
}

function StepConnector() {
  return (
    <div
      className="flex w-8 shrink-0 items-center justify-center self-center text-slate-300 sm:w-10 md:w-12"
      aria-hidden
    >
      <span className="hidden md:inline text-xl font-light leading-none tracking-tight text-slate-400">→</span>
      <span className="flex flex-col gap-1 md:hidden">
        <span className="h-1 w-1 rounded-full bg-slate-300" />
        <span className="h-1 w-1 rounded-full bg-slate-200" />
        <span className="h-1 w-1 rounded-full bg-slate-200" />
      </span>
    </div>
  );
}

function Step1Icon() {
  return (
    <svg viewBox="0 0 48 48" className="h-11 w-11 text-slate-800" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 22h28v18a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V22Z" />
      <path d="M16 22V12a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10" />
      <path d="M14 34h20" />
      <path d="M20 14l-4 4M28 14l4 4" className="text-sky-500/90" strokeWidth="1.5" />
      <path d="M32 38v-6l-4-3-4 2-3-3h-5" />
      <rect x="30" y="30" width="10" height="10" rx="2" className="text-sky-500" strokeWidth="1.5" />
      <path d="M35 33v4M33 35h4" className="text-sky-500" strokeWidth="1.5" />
    </svg>
  );
}

function Step2Icon() {
  return (
    <svg viewBox="0 0 56 48" className="h-11 w-14 text-slate-800" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <rect x="4" y="8" width="14" height="34" rx="2" />
      <line x1="4" y1="20" x2="18" y2="20" />
      <circle cx="9" cy="14" r="1.2" fill="#38bdf8" stroke="none" opacity="0.85" />
      <rect x="36" y="12" width="16" height="30" rx="3" />
      <circle cx="44" cy="27" r="6" />
      <circle cx="44" cy="27" r="3.5" fill="#7dd3fc" stroke="none" opacity="0.45" />
      <circle cx="27" cy="36" r="7" fill="#e0f2fe" stroke="#0ea5e9" strokeWidth="1.5" />
      <path d="M27 32.5v7M23.5 36h7" stroke="#0369a1" strokeWidth="1.8" />
    </svg>
  );
}

function Step3Icon() {
  return (
    <svg viewBox="0 0 48 48" className="h-11 w-11 text-slate-800" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 10h26v28H14V10Z" />
      <path d="M18 16h18M18 22h12M18 28h16" />
      <path d="M18 34h8" className="text-sky-500/90" />
      <path d="M11 38H8a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h26a2 2 0 0 1 2 2v3" />
      <path d="M8 12l3 3 5-6" className="text-emerald-500/90" strokeWidth="1.7" />
      <path d="M32 40c4-1 7-5 8-9-2 2-4 2.5-5.5 1.8" className="text-sky-500" strokeWidth="1.6" />
      <path d="M35 36.5L37 39l5-4" className="text-sky-500" strokeWidth="1.6" />
    </svg>
  );
}

export default function LandingPage() {
  return (
    <PageShell>
      <div className="flex w-full flex-col gap-14 lg:gap-20">
        {/* Hero — centered white module (survey-style) */}
        <section className="w-full">
          {/* max-w-3xl을 제거하고 w-full을 유지하여 하단 섹션과 너비를 맞춤 */}
          <Card className="relative mx-auto w-full overflow-hidden rounded-[1.35rem] border border-slate-200/60 bg-white px-6 py-12 shadow-[0_22px_55px_rgba(15,23,42,0.07)] sm:px-10 sm:py-14 lg:rounded-3xl">
            <HeroApplianceDecor />
            <div className="relative z-[1] mx-auto max-w-none text-center">
              <h1 className="text-[1.65rem] font-bold leading-snug tracking-[-0.03em] text-slate-950 sm:text-3xl sm:leading-tight lg:text-[2rem]">
                3분 안에 나에게 맞는 가전 결정을 도와주는 AI
              </h1>
              <p className="mx-auto mt-5 max-w-[680px] text-[0.9375rem] leading-[1.65] text-slate-600 sm:text-base sm:leading-7 lg:whitespace-nowrap">
                제품 스펙이 아닌, 당신의 생활 상황을 이해한 뒤 수많은 후보 중 최적의 선택지를 정리해 드립니다.
              </p>  
              <div className="mt-9 flex flex-col items-center gap-3">
                <Link href="/input" className="inline-block">
                  <Button
                    size="lg"
                    className="rounded-full border-0 bg-sky-500 px-10 py-3.5 text-[0.9375rem] font-semibold text-white shadow-[0_14px_32px_rgba(14,165,233,0.35)] transition duration-200 hover:bg-sky-600 hover:shadow-[0_18px_38px_rgba(14,165,233,0.28)] focus-visible:ring-sky-400"
                  >
                    시작하기
                  </Button>
                </Link>
                <p className="max-w-md px-2 text-sm font-medium leading-relaxed text-slate-600 sm:text-[0.9375rem]">
                  설문과 후보 입력만으로, 비교·분석 리포트를 바로 받아보세요.
                </p>
              </div>
            </div>
          </Card>
        </section>

        {/* Process steps — horizontal scroll + connectors */}
        <section className="w-full">
          <div className="mb-8 px-1 text-center sm:text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-600">Process</p>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              입력부터 추천까지, 한 흐름으로 이어집니다
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              비교를 많이 보여주는 도구가 아니라, 지금 내 상황에서 무엇을 사야 하는지 결정하게 만드는 흐름입니다.
            </p>
          </div>

          <div className="-mx-2 flex snap-x snap-mandatory gap-0 overflow-x-auto pb-3 pl-2 pr-2 pt-1 [scrollbar-width:thin] md:mx-0 md:grid md:grid-cols-[1fr_auto_1fr_auto_1fr] md:gap-0 md:overflow-visible md:pb-0 md:pl-0 md:pr-0">
            <div className="flex min-w-[85vw] max-w-[20rem] flex-none snap-center sm:min-w-[min(100%,18.5rem)] md:min-w-0 md:max-w-none">
              <Card className="flex h-full min-h-[220px] w-full flex-col px-5 py-6 shadow-[0_16px_40px_rgba(15,23,42,0.05)]">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-sky-600">STEP 1</span>
                  <Step1Icon />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">생활 정보 입력</h3>
                <p className="mt-2 text-sm font-normal leading-6 text-slate-600">
                  가구 구성, 주거 형태, 예산, 우선순위를 입력합니다.
                </p>
              </Card>
            </div>

            <StepConnector />

            <div className="flex min-w-[85vw] max-w-[20rem] flex-none snap-center sm:min-w-[min(100%,18.5rem)] md:min-w-0 md:max-w-none">
              <Card className="flex h-full min-h-[220px] w-full flex-col px-5 py-6 shadow-[0_16px_40px_rgba(15,23,42,0.05)]">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-sky-600">STEP 2</span>
                  <Step2Icon />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">후보 제품 등록</h3>
                <p className="mt-2 text-sm font-normal leading-6 text-slate-600">
                  비교하고 싶은 제품 링크나 모델명을 최대 5개까지 등록합니다.
                </p>
              </Card>
            </div>

            <StepConnector />

            <div className="flex min-w-[85vw] max-w-[20rem] flex-none snap-center sm:min-w-[min(100%,18.5rem)] md:min-w-0 md:max-w-none">
              <Card className="flex h-full min-h-[220px] w-full flex-col px-5 py-6 shadow-[0_16px_40px_rgba(15,23,42,0.05)]">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-sky-600">STEP 3</span>
                  <Step3Icon />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">AI 분석 리포트 확인</h3>
                <p className="mt-2 text-sm font-normal leading-6 text-slate-600">
                  상황에 맞는 최적안 1개와 이유, 주의점, 대안을 함께 확인합니다.
                </p>
              </Card>
            </div>
          </div>

          {/* Progress dots — mobile hint */}
          <div className="mt-2 flex justify-center gap-1.5 sm:hidden" aria-hidden>
            <span className="h-1 w-5 rounded-full bg-sky-400/50" />
            <span className="h-1 w-2 rounded-full bg-slate-200" />
            <span className="h-1 w-2 rounded-full bg-slate-200" />
          </div>
        </section>
      </div>
    </PageShell>
  );
}