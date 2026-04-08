'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useFlowStore } from '../../store/flowStore';

export function GlobalHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const resetFlow = useFlowStore((state) => state.resetFlow);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    if (!isDialogOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsDialogOpen(false);
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleEscape);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isDialogOpen]);

  const handleLogoClick = () => {
    if (pathname === '/') {
      router.push('/');
      return;
    }

    setIsDialogOpen(true);
  };

  const handleConfirmNavigation = () => {
    resetFlow();
    setIsDialogOpen(false);
    router.push('/');
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <button
            type="button"
            onClick={handleLogoClick}
            className="group inline-flex min-w-0 items-center gap-3 rounded-2xl border border-transparent px-1 py-1.5 text-left transition duration-200 hover:border-slate-200/80 hover:bg-white/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F8FC] sm:gap-4 sm:px-2"
            aria-label="Decido 홈으로 이동"
          >
            <Image
              src="/use/logo.png"
              alt="Decido"
              width={42}
              height={42}
              priority
              className="h-9 w-9 rounded-xl object-contain sm:h-10 sm:w-10"
            />

            <span className="flex min-w-0 flex-col leading-tight">
              <span className="text-base font-semibold tracking-[-0.02em] text-slate-900 sm:text-lg">
                Decido
              </span>
              <span className="hidden text-xs text-slate-500 sm:inline">
                AI Decision Agent for high-involvement purchases
              </span>
            </span>
          </button>

          <p className="shrink-0 text-[11px] text-slate-500 sm:text-sm sm:text-slate-600">레브잇_AI agent_변우진</p>
        </div>
      </header>

      {isDialogOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="home-navigation-title"
          aria-describedby="home-navigation-description"
        >
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/28 backdrop-blur-[2px]"
            aria-label="모달 닫기"
            onClick={() => setIsDialogOpen(false)}
          />

          <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_28px_80px_rgba(15,23,42,0.18)] sm:p-7">
            <div className="flex items-start gap-4">
              <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 ring-1 ring-sky-100">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 8v5" strokeLinecap="round" />
                  <circle cx="12" cy="16" r="0.8" fill="currentColor" stroke="none" />
                  <path
                    d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <div className="min-w-0">
                <h2 id="home-navigation-title" className="text-lg font-semibold tracking-[-0.02em] text-slate-950">
                  홈으로 이동하시겠습니까?
                </h2>
                <p id="home-navigation-description" className="mt-2 text-sm leading-6 text-slate-600">
                  홈으로 이동하면 현재 저장된 내용이 초기화됩니다. 진행 중인 비교와 입력 내용을 비우고
                  처음 화면으로 돌아갑니다.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setIsDialogOpen(false)}
                className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition duration-200 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-300 focus-visible:ring-offset-2"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleConfirmNavigation}
                className="inline-flex items-center justify-center rounded-full bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition duration-200 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2"
              >
                홈으로 이동
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
