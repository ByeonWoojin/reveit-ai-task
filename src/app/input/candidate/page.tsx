'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PageShell } from '../../../components/layout/PageShell';
import { FormCard } from '../../../components/form/FormCard';
import { CandidateInput } from '../../../components/form/CandidateInput';
import { Button } from '../../../components/ui/Button';
import { detectSupportedOfficialDomain, isProbablyUrl } from '../../../lib/officialUrl';
import { useFlowStore } from '../../../store/flowStore';

const MAX_CANDIDATES = 5;
const SAMPLE_CANDIDATE_LINKS: Record<string, string[]> = {
  washer_dryer: [
    'https://www.samsung.com/sec/washing-machines/onebody-wf2420hceec-d2c/WF2420HCWWC/',
    'https://www.lge.co.kr/wash-tower/wa2525ymzf',
    'https://www.lge.co.kr/washing-machines/f17htp?sKwd=%ED%8A%B8%EB%A1%AC%20%EC%84%B8%ED%83%81%EA%B8%B0%2017KG&sTab=unit_product_list&sRank=1'
  ],
  fridge: [
    'https://www.samsung.com/sec/refrigerators/french-door-rm70f90r2a-d2c/RM70F90R2A/',
    'https://www.lge.co.kr/object-collection/t873mee111',
    'https://www.samsung.com/sec/refrigerators/bespoke-refrigerator-rf60c9013ap-9doors-d2c/RF60C9013AP/'
  ],
  tv: [
    'https://www.lge.co.kr/tvs/oled97g6kna-wall',
    'https://www.samsung.com/sec/tvs/neo-qled-4k-qnf90b-d2c/KQ75QNF90BFXKR/',
    'https://www.lge.co.kr/tvs/50ua7500kna-stand?sKwd=%EC%9A%B8%ED%8A%B8%EB%9D%BC%20HD%20TV&sTab=unit_product_list&sRank=1'
  ],
  robot_vacuum: [
    'https://www.samsung.com/sec/ai-subs-living/VR90F01SAG98CS-subscribe2-d2c/VR90F01SAG98CS/',
    'https://www.lge.co.kr/vacuum-cleaners/b95awbth',
    'https://www.samsung.com/sec/vacuum-cleaners/package-vr90f01sags-d2c/VR90F01SAGS/'
  ],
  air_conditioner: [
    'https://www.samsung.com/sec/air-conditioners/package-af90h17d35wrt-d2c/AF90H17D35WRT/',
    'https://www.lge.co.kr/care-solutions/air-conditioners/sq06ea1wcs-akor?dpType=careTab&subscCategoryKeyId=240131',
    'https://www.samsung.com/sec/air-conditioners/package-af80f18d28wrt-d2c/AF80F18D28WRT/'
  ]
};

export default function CandidatePage() {
  const router = useRouter();
  const category = useFlowStore((s) => s.category);
  const hasCandidate = useFlowStore((s) => s.hasCandidate);
  const candidates = useFlowStore((s) => s.candidateInputs);
  const setCandidateInputs = useFlowStore((s) => s.setCandidateInputs);

  const getInlineError = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (!isProbablyUrl(trimmed)) return '삼성 또는 LG 공식 제품 URL만 입력할 수 있습니다.';
    if (!detectSupportedOfficialDomain(trimmed)) return '삼성 또는 LG 공식 제품 URL만 지원합니다.';
    return null;
  };

  useEffect(() => {
    if (hasCandidate === null) {
      router.replace('/input');
      return;
    }
    if (hasCandidate === false) {
      router.replace('/recommend');
    }
  }, [hasCandidate, router]);

  useEffect(() => {
    if (hasCandidate !== true) return;
    if (candidates.length === 0) {
      setCandidateInputs(['']);
    }
  }, [hasCandidate, candidates.length, setCandidateInputs]);

  const addCandidate = () => {
    if (candidates.length >= MAX_CANDIDATES) return;
    setCandidateInputs([...candidates, '']);
  };

  const updateCandidate = (index: number, value: string) => {
    const next = [...candidates];
    next[index] = value;
    setCandidateInputs(next);
  };

  const removeCandidate = (index: number) => {
    const next = candidates.filter((_, i) => i !== index);
    setCandidateInputs(next.length > 0 ? next : ['']);
  };

  const fillSampleLinks = () => {
    const sampleLinks = SAMPLE_CANDIDATE_LINKS[category ?? 'washer_dryer'] ?? SAMPLE_CANDIDATE_LINKS.washer_dryer;
    setCandidateInputs(sampleLinks.slice(0, MAX_CANDIDATES));
  };

  const submit = () => {
    const trimmed = candidates.map((c) => c.trim()).filter(Boolean).slice(0, MAX_CANDIDATES);
    if (trimmed.length === 0) return;
    if (trimmed.some((value) => getInlineError(value))) return;
    setCandidateInputs(trimmed);
    router.push('/result');
  };

  const canSubmit =
    candidates.some((c) => c.trim().length > 0) &&
    candidates.every((value) => !getInlineError(value));

  if (hasCandidate !== true) {
    return null;
  }

  return (
    <PageShell>
      <div className="flex w-full flex-col gap-5 sm:gap-6">
        <header className="mb-2 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">STEP 2</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">후보 제품 입력</h1>
            <p className="mt-2 text-sm text-slate-500">비교하고 싶은 제품을 최대 5개까지 등록해주세요.</p>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={fillSampleLinks}
            className="w-full shrink-0 gap-2 self-start border-sky-200/80 bg-sky-50/80 px-4 py-2 text-sm text-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.02)] hover:-translate-y-[1px] hover:border-sky-300 hover:bg-sky-100/80 hover:text-slate-900 hover:shadow-sm sm:w-auto"
          >
            <svg
              viewBox="0 0 20 20"
              className="h-4 w-4 text-sky-500"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden
            >
              <path d="M4.5 10h11" strokeLinecap="round" />
              <path d="M10 4.5v11" strokeLinecap="round" />
            </svg>
            임의로 링크 넣기
          </Button>
        </header>

        <FormCard title="후보 제품" description="삼성 또는 LG 공식 제품 페이지 URL만 지원합니다.">
          <div className="space-y-3">
            {candidates.map((value, index) => (
              <CandidateInput
                key={index}
                index={index}
                value={value}
                onChange={(e) => updateCandidate(index, e.target.value)}
                error={getInlineError(value) ?? undefined}
                placeholder="삼성/LG 공식 제품 URL 붙여넣기"
                removable={candidates.length > 1}
                onRemove={() => removeCandidate(index)}
              />
            ))}
            {candidates.length < MAX_CANDIDATES && (
              <button
                type="button"
                onClick={addCandidate}
                className="w-full rounded-xl border border-dashed border-slate-200 bg-slate-50 py-2.5 text-sm font-medium text-slate-500 hover:bg-slate-100"
              >
                + 제품 추가
              </button>
            )}
            <p className="text-xs leading-5 text-sky-700">`임의로 링크 넣기`를 누르면 현재 카테고리에 맞는 테스트용 공식 링크가 자동 입력됩니다.</p>
            <p className="text-[11px] leading-5 text-slate-400">삼성(samsung.com) 또는 LG(lge.co.kr) 공식 제품 URL을 최대 5개까지 비교할 수 있습니다.</p>
          </div>
        </FormCard>

        <div className="mt-1 flex justify-stretch sm:mt-2 sm:justify-end">
          <Button size="lg" className="w-full sm:min-w-[160px] sm:w-auto" type="button" disabled={!canSubmit} onClick={submit}>
            분석하기
          </Button>
        </div>
      </div>
    </PageShell>
  );
}
