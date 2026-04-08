'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageShell } from '../../components/layout/PageShell';
import { ResultSummaryCard } from '../../components/result/ResultSummaryCard';
import { ComparisonTable } from '../../components/result/ComparisonTable';
import { ProsConsList } from '../../components/result/ProsConsList';
import { RelatedItems } from '../../components/result/RelatedItems';
import { AnalyzedCandidateCards } from '../../components/result/AnalyzedCandidateCards';
import { AnalysisLoadingCard } from '../../components/result/AnalysisLoadingCard';
import { SingleProductEvaluationCard } from '../../components/result/SingleProductEvaluationCard';
import { Button } from '../../components/ui/Button';
import type { AnalyzeApiResponse } from '../../lib/openai';
import { buildAnalyzePayload } from '../../lib/buildAnalyzePayload';
import { dedupeReasons } from '../../lib/reasons';
import { useFlowStore } from '../../store/flowStore';

type LoadState = 'idle' | 'loading' | 'success' | 'error';

export default function ResultPage() {
  const router = useRouter();
  const [state, setState] = useState<LoadState>('idle');
  const [data, setData] = useState<AnalyzeApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const hasCandidate = useFlowStore((s) => s.hasCandidate);

  useEffect(() => {
    const fetchAnalysis = async () => {
      const flow = useFlowStore.getState();

      setState('loading');
      setError(null);

      const built = buildAnalyzePayload(flow);
      if (!built.ok) {
        setError(built.error);
        setState('error');
        return;
      }

      try {
        const res = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(built.body)
        });

        if (!res.ok) {
          const payload = await res.json().catch(() => ({}));
          throw new Error(payload.error ?? 'AI 분석 요청에 실패했습니다.');
        }

        const json = (await res.json()) as AnalyzeApiResponse;
        setData({
          ...json,
          summary: {
            ...json.summary,
            reasons: dedupeReasons(json.summary.reasons, 3)
          }
        });
        setState('success');
      } catch (err) {
        console.error(err);
        setError('AI 분석 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.');
        setState('error');
      }
    };

    void fetchAnalysis();
  }, []);

  const selectedCandidate = data?.analyzedCandidates.find((candidate) => candidate.selected) ?? data?.analyzedCandidates[0] ?? null;
  const purchaseTarget = selectedCandidate?.input || selectedCandidate?.url || null;
  const comparisonColumns = data?.analyzedCandidates.map((candidate) => ({
    candidateId: candidate.candidateId,
    label: candidate.selected ? `${candidate.displayName} (추천)` : candidate.displayName,
    selected: candidate.selected
  })) ?? [];

  const goToPreviousStep = () => {
    if (hasCandidate === true) {
      router.push('/input/candidate');
      return;
    }
    router.push('/recommend');
  };

  return (
    <PageShell>
      <div className="flex w-full flex-col gap-5 pb-10 sm:gap-6">
        {state === 'loading' && (
          <div className="space-y-4">
            <AnalysisLoadingCard />
            <div className="grid gap-4 md:grid-cols-2">
              <div className="h-40 animate-pulse rounded-3xl bg-slate-100/80" />
              <div className="h-40 animate-pulse rounded-3xl bg-slate-100/80" />
            </div>
          </div>
        )}

        {state === 'error' && (
          <div className="rounded-3xl border border-rose-100 bg-rose-50 px-6 py-5 text-sm text-rose-700">
            <p className="font-medium">분석 결과를 불러오지 못했습니다.</p>
            <p className="mt-1 text-xs text-rose-600">{error}</p>
          </div>
        )}

        {state === 'success' && data && (
          <>
            <ResultSummaryCard
              badge={data.badge}
              summary={data.summary}
              decisionConfidence={data.cta.decisionConfidence}
            />

            <section className="space-y-4">
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-4 text-left transition-all duration-200 hover:border-sky-200 hover:bg-[#F0F9FF]"
                aria-expanded={expanded}
              >
                <div>
                  <h2 className="text-base font-semibold text-slate-900">자세히 보기</h2>
                  <p className="mt-1 text-sm text-slate-500">비교 근거와 후보별 분석 내용을 확인할 수 있습니다.</p>
                </div>
                <span className="ml-4 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500">
                  {expanded ? (
                    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="m5 12.5 5-5 5 5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
              </button>

              {expanded ? (
                <div className="space-y-4">
                  {data.detail.comparisonMode === 'single' && selectedCandidate ? (
                    <SingleProductEvaluationCard product={selectedCandidate} />
                  ) : data.detail.comparisonTable.length > 0 ? (
                    <ComparisonTable columns={comparisonColumns} rows={data.detail.comparisonTable} />
                  ) : null}

                  <ProsConsList pros={data.detail.pros} cons={data.detail.cons} />

                  {data.analyzedCandidates.length > 1 ? <AnalyzedCandidateCards items={data.analyzedCandidates} /> : null}
                </div>
              ) : null}
            </section>

            <RelatedItems items={data.addons} />

            <section className="rounded-3xl border border-slate-200/80 bg-white px-4 py-5 shadow-soft sm:px-6">
              <div className="flex flex-col gap-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">다음 단계</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    지금 선택된 결과를 기준으로 바로 제품 페이지로 이동하거나, 이전 단계로 돌아가 다른 후보를
                    다시 볼 수 있습니다.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full text-base"
                    disabled={!purchaseTarget}
                    onClick={() => {
                      if (!purchaseTarget) return;
                      window.open(purchaseTarget, '_blank', 'noopener,noreferrer');
                    }}
                  >
                    이 제품으로 결정하기
                  </Button>

                  <Button variant="ghost" size="lg" className="w-full text-base" onClick={goToPreviousStep}>
                    다른 후보 보기
                  </Button>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </PageShell>
  );
}
