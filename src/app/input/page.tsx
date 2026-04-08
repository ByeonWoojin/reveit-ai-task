'use client';

import { useEffect, useRef, useState } from 'react';
import { PageShell } from '../../components/layout/PageShell';
import { FormCard } from '../../components/form/FormCard';
import { PillSelector, type PillOption } from '../../components/form/PillSelector';
import { PrioritySelector } from '../../components/form/PrioritySelector';
import { TextInput } from '../../components/form/TextInput';
import { Button } from '../../components/ui/Button';
import { useRouter } from 'next/navigation';
import { useFlowStore } from '../../store/flowStore';

const CATEGORY_OPTIONS: PillOption[] = [
  { value: 'washer_dryer', label: '세탁기 & 건조기' },
  { value: 'fridge', label: '냉장고' },
  { value: 'tv', label: 'TV' },
  { value: 'robot_vacuum', label: '로봇청소기' },
  { value: 'air_conditioner', label: '에어컨' }
];

const HOUSEHOLD_OPTIONS: PillOption[] = [
  { value: '1', label: '1인 가구' },
  { value: '2', label: '2인 가구' },
  { value: '3', label: '3인 가구' },
  { value: '4', label: '4인 가구' },
  { value: '5+', label: '5인 이상' }
];

const HOUSING_OPTIONS: PillOption[] = [
  { value: 'apt', label: '아파트' },
  { value: 'villa', label: '빌라' },
  { value: 'house', label: '단독주택' },
  { value: 'duplex', label: '복층' },
  { value: 'officetel', label: '오피스텔' },
  { value: 'etc', label: '기타' }
];

const FACTOR_OPTIONS = ['저소음', '용량', '가격', '에너지효율', '설치 공간', '브랜드&AS', '디자인', '급속&시간 절약'];

function sampleOne<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

function sampleMany<T>(items: T[], count: number) {
  const shuffled = [...items].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export default function InputPage() {
  const router = useRouter();
  const timersRef = useRef<number[]>([]);
  const [isRandomizing, setIsRandomizing] = useState(false);
  const category = useFlowStore((s) => s.category);
  const householdSize = useFlowStore((s) => s.householdSize);
  const housingType = useFlowStore((s) => s.housingType);
  const priorities = useFlowStore((s) => s.priorities);
  const budget = useFlowStore((s) => s.budget);
  const hasCandidate = useFlowStore((s) => s.hasCandidate);

  const setCategory = useFlowStore((s) => s.setCategory);
  const setHouseholdSize = useFlowStore((s) => s.setHouseholdSize);
  const setHousingType = useFlowStore((s) => s.setHousingType);
  const setPriorities = useFlowStore((s) => s.setPriorities);
  const setBudget = useFlowStore((s) => s.setBudget);
  const setHasCandidate = useFlowStore((s) => s.setHasCandidate);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const handleBudgetChange = (value: string) => {
    const numeric = value.replace(/[^0-9]/g, '');
    setBudget(numeric);
  };

  const fillRandomSelections = () => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
    setIsRandomizing(true);

    const nextCategory = sampleOne(CATEGORY_OPTIONS).value;
    const nextHousehold = sampleOne(HOUSEHOLD_OPTIONS).value;
    const nextHousing = sampleOne(HOUSING_OPTIONS).value;
    const nextPriorityCount = Math.random() > 0.5 ? 3 : 2;
    const nextPriorities = sampleMany(FACTOR_OPTIONS, nextPriorityCount);
    const nextHasCandidate = Math.random() > 0.5;

    const actions = [
      () => setCategory(nextCategory),
      () => setHouseholdSize(nextHousehold),
      () => setHousingType(nextHousing),
      () => setPriorities(nextPriorities),
      () => setHasCandidate(nextHasCandidate),
      () => setIsRandomizing(false)
    ];

    actions.forEach((action, index) => {
      const timer = window.setTimeout(action, index * 90);
      timersRef.current.push(timer);
    });
  };

  const goNext = () => {
    if (hasCandidate === null) return;
    if (hasCandidate) {
      router.push('/input/candidate');
    } else {
      router.push('/recommend');
    }
  };

  return (
    <PageShell>
      <div className="flex w-full flex-col gap-5 sm:gap-6">
        <header className="mb-1 flex flex-col gap-4 sm:mb-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">STEP 1</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              사용자 상황 입력
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              정확한 추천을 위해 몇 가지 질문에 답해주세요. 입력 내용은 추천 가전을 계산하는 데만
              사용됩니다.
            </p>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={fillRandomSelections}
            disabled={isRandomizing}
            className="w-full shrink-0 gap-2 px-4 py-2 text-sm shadow-[0_1px_2px_rgba(15,23,42,0.02)] hover:shadow-sm sm:w-auto"
          >
            <svg
              viewBox="0 0 20 20"
              className="h-4 w-4 text-sky-500"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden
            >
              <path d="M5 7.5h9.5" strokeLinecap="round" />
              <path d="M11.5 4.5 14.5 7.5l-3 3" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M15 12.5H5.5" strokeLinecap="round" />
              <path d="M8.5 9.5 5.5 12.5l3 3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {isRandomizing ? '선택 중...' : '임의로 선택하기'}
          </Button>
        </header>

        <FormCard title="제품 카테고리" description="어떤 제품을 고민 중이신가요?">
          <PillSelector options={CATEGORY_OPTIONS} value={category} onChange={setCategory} />
        </FormCard>

        <FormCard title="가구 구성원" description="현재 함께 거주 중인 인원을 선택해주세요.">
          <PillSelector options={HOUSEHOLD_OPTIONS} value={householdSize} onChange={setHouseholdSize} />
        </FormCard>

        <FormCard title="주거 형태" description="설치 환경을 파악하기 위해 주거 형태를 알려주세요.">
          <PillSelector options={HOUSING_OPTIONS} value={housingType} onChange={setHousingType} />
        </FormCard>

        <FormCard
          title="중요 요소"
          description="가장 중요하게 생각하는 요소를 최대 3개까지 선택해주세요. 선택 순서가 AI 판단의 우선 기준이 됩니다."
        >
          <PrioritySelector options={FACTOR_OPTIONS} selected={priorities} onChange={setPriorities} />
        </FormCard>

        <FormCard title="예산 (선택)" description="대략적인 예산 범위를 입력하면 더 정교한 추천이 가능합니다.">
          <div className="w-full max-w-xs">
            <TextInput
              value={budget}
              onChange={(e) => handleBudgetChange(e.target.value)}
              placeholder="예: 2000000"
              inputMode="numeric"
              pattern="[0-9]*"
            />
          </div>
        </FormCard>

        <FormCard title="이미 보고 있는 제품이 있나요?">
          <div className="flex flex-wrap gap-2.5">
            <Button
              type="button"
              variant={hasCandidate === true ? 'secondary' : 'ghost'}
              size="md"
              onClick={() => setHasCandidate(true)}
            >
              있음
            </Button>
            <Button
              type="button"
              variant={hasCandidate === false ? 'secondary' : 'ghost'}
              size="md"
              onClick={() => setHasCandidate(false)}
            >
              없음
            </Button>
          </div>
        </FormCard>

        <div className="mt-1 flex justify-stretch sm:mt-2 sm:justify-end">
          <Button
            size="lg"
            className="w-full px-7 sm:min-w-[140px] sm:w-auto"
            type="button"
            disabled={hasCandidate === null}
            onClick={goNext}
          >
            다음
          </Button>
        </div>
      </div>
    </PageShell>
  );
}
