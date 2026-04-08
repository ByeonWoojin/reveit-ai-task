'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PageShell } from '../../components/layout/PageShell';
import { Tag } from '../../components/ui/Tag';
import { Button } from '../../components/ui/Button';
import { ProductCard } from '../../components/recommend/ProductCard';
import type { RecommendedProduct } from '../../store/flowStore';
import { useFlowStore } from '../../store/flowStore';

const RECOMMENDED_PRODUCTS: Record<string, RecommendedProduct[]> = {
  washer_dryer: [
    {
      id: 'wd-1',
      name: '삼성 비스포크 그랑데 AI 세탁기',
      summary: '대용량 세탁과 생활 편의 기능 중심으로 비교하기 좋은 후보입니다.',
      tags: ['대용량', '저소음', 'AI'],
      url: 'https://www.samsung.com/sec/washing-machines/onebody-wf2420hceec-d2c/WF2420HCWWC/'
    },
    {
      id: 'wd-2',
      name: 'LG 트롬 오브제컬렉션 워시타워',
      summary: '설치 정보와 세탁 동선을 함께 보려는 경우 비교 기준이 명확한 후보입니다.',
      tags: ['워시타워', '설치 편의', '프리미엄'],
      url: 'https://www.lge.co.kr/wash-tower/wa2525ymzf'
    },
    {
      id: 'wd-3',
      name: 'LG 트롬 세탁기 17kg',
      summary: '중형 가구 기준으로 용량과 가격 균형을 보기 좋은 후보입니다.',
      tags: ['균형형', '가성비', '에너지'],
      url: 'https://www.lge.co.kr/washing-machines/f17htp?sKwd=%ED%8A%B8%EB%A1%AC%20%EC%84%B8%ED%83%81%EA%B8%B0%2017KG&sTab=unit_product_list&sRank=1'
    }
  ],
  fridge: [
    {
      id: 'fr-1',
      name: '삼성 비스포크 4도어 냉장고',
      summary: '대용량 보관과 도어 편의 기능을 함께 비교하기 좋은 후보입니다.',
      tags: ['4도어', '대용량', '수납'],
      url: 'https://www.samsung.com/sec/refrigerators/french-door-rm70f90r2a-d2c/RM70F90R2A/'
    },
    {
      id: 'fr-2',
      name: 'LG 디오스 오브제컬렉션 냉장고',
      summary: '키친핏과 설치 깊이 같은 주방 공간 요소를 보기 좋은 후보입니다.',
      tags: ['키친핏', '공간 적합성', '프리미엄'],
      url: 'https://www.lge.co.kr/object-collection/t873mee111'
    },
    {
      id: 'fr-3',
      name: '삼성 양문형 냉장고',
      summary: '용량과 가격 균형 중심으로 비교하기 좋은 후보입니다.',
      tags: ['양문형', '균형형', '가성비'],
      url: 'https://www.samsungsmb.co.kr/goods/view?no=137'
    }
  ],
  tv: [
    {
      id: 'tv-1',
      name: 'LG OLED evo TV',
      summary: '패널 타입과 화질 중심 비교에 적합한 대표 후보입니다.',
      tags: ['OLED', '프리미엄 화질', '거실'],
      url: 'https://www.lge.co.kr/tvs/oled97g6kna-wall'
    },
    {
      id: 'tv-2',
      name: '삼성 Neo QLED TV',
      summary: '대화면과 고해상도 중심 비교에 적합한 후보입니다.',
      tags: ['QLED', '대화면', '4K'],
      url: 'https://www.samsung.com/sec/tvs/neo-qled-4k-qnf90b-d2c/KQ75QNF90BFXKR/'
    },
    {
      id: 'tv-3',
      name: 'LG UHD TV',
      summary: '가격과 화면 크기 균형을 비교하기 좋은 후보입니다.',
      tags: ['UHD', '가성비', '일반 가정'],
      url: 'https://www.lge.co.kr/tvs/50ua7500kna-stand?sKwd=%EC%9A%B8%ED%8A%B8%EB%9D%BC%20HD%20TV&sTab=unit_product_list&sRank=1'
    }
  ],
  robot_vacuum: [
    {
      id: 'rv-1',
      name: '삼성 BESPOKE 제트 봇',
      summary: '맵핑과 자동 비움 기능 중심으로 비교하기 좋은 후보입니다.',
      tags: ['Lidar', '자동 비움', '편의'],
      url: 'https://www.samsung.com/sec/ai-subs-living/VR90F01SAG98CS-subscribe2-d2c/VR90F01SAG98CS/'
    },
    {
      id: 'rv-2',
      name: 'LG 코드제로 로보킹 AI',
      summary: '공간 인식과 물걸레 기능 중심 비교에 적합한 후보입니다.',
      tags: ['물걸레', 'AI', '청소'],
      url: 'https://www.lge.co.kr/vacuum-cleaners/b95awbth'
    },
    {
      id: 'rv-3',
      name: '삼성 로봇청소기 스팀형',
      summary: '기본 청소 성능과 유지관리 편의성 비교에 적합한 후보입니다.',
      tags: ['유지관리', '청소 편의', '생활형'],
      url: 'https://www.samsung.com/sec/vacuum-cleaners/package-vr90f01sags-d2c/VR90F01SAGS/'
    }
  ],
  air_conditioner: [
    {
      id: 'ac-1',
      name: '삼성 무풍 스탠드 에어컨',
      summary: '냉방 면적과 인버터 효율 중심 비교에 적합한 후보입니다.',
      tags: ['스탠드', '인버터', '무풍'],
      url: 'https://www.samsung.com/sec/air-conditioners/package-af90h17d35wrt-d2c/AF90H17D35WRT/'
    },
    {
      id: 'ac-2',
      name: 'LG 휘센 벽걸이 에어컨',
      summary: '소형 공간 설치와 에너지 효율 비교에 적합한 후보입니다.',
      tags: ['벽걸이', '효율', '공간형'],
      url: 'https://www.lge.co.kr/care-solutions/air-conditioners/sq06ea1wcs-akor?dpType=careTab&subscCategoryKeyId=240131'
    },
    {
      id: 'ac-3',
      name: '삼성 멀티형 에어컨',
      summary: '복수 공간 운용과 설치 타입 비교에 적합한 후보입니다.',
      tags: ['멀티형', '확장성', '프리미엄'],
      url: 'https://www.samsung.com/sec/air-conditioners/package-af80f18d28wrt-d2c/AF80F18D28WRT/'
    }
  ]
};

export default function RecommendPage() {
  const router = useRouter();
  const category = useFlowStore((s) => s.category);
  const hasCandidate = useFlowStore((s) => s.hasCandidate);
  const priorities = useFlowStore((s) => s.priorities);
  const selectedRecommendeds = useFlowStore((s) => s.selectedRecommendeds);
  const setSelectedRecommendeds = useFlowStore((s) => s.setSelectedRecommendeds);
  const products = RECOMMENDED_PRODUCTS[category ?? 'washer_dryer'] ?? RECOMMENDED_PRODUCTS.washer_dryer;

  useEffect(() => {
    if (hasCandidate === null) {
      router.replace('/input');
      return;
    }
    if (hasCandidate === true) {
      router.replace('/input/candidate');
    }
  }, [category, hasCandidate, router]);

  const toggleProduct = (product: RecommendedProduct) => {
    const exists = selectedRecommendeds.some((item) => item.id === product.id);
    if (exists) {
      setSelectedRecommendeds(selectedRecommendeds.filter((item) => item.id !== product.id));
      return;
    }
    setSelectedRecommendeds([...selectedRecommendeds, product]);
  };

  const goToAnalysis = () => {
    if (selectedRecommendeds.length === 0) return;
    router.push('/result');
  };

  if (hasCandidate !== false) {
    return null;
  }

  return (
    <PageShell>
      <div className="flex w-full flex-col gap-5 sm:gap-6">
        <header>
          <p className="text-xs font-medium text-slate-500">STEP 3</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            추천 후보 선택
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            입력하신 상황과 중요 요소를 바탕으로 분석 가능한 공식 제품 후보를 골랐습니다. 원하는 제품을
            여러 개 선택한 뒤 정밀 분석으로 이어갈 수 있습니다.
          </p>
        </header>

        <section className="rounded-3xl border border-slate-100 bg-white px-4 py-5 shadow-soft sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">당신의 중요 요소</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {priorities.map((factor, index) => (
                  <Tag key={`${factor}-${index}`} active>
                    {index + 1}. {factor}
                  </Tag>
                ))}
              </div>
            </div>

            <div className="w-full rounded-2xl border border-slate-100 bg-slate-50/90 px-4 py-3 text-sm text-slate-600 sm:w-auto">
              <p className="font-medium text-slate-900">{selectedRecommendeds.length}개 선택됨</p>
              <p className="mt-1 text-xs text-slate-500">최대 3개 정도 선택하면 비교 결과가 더 선명합니다.</p>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              name={product.name}
              summary={product.summary}
              tags={product.tags}
              url={product.url}
              selected={selectedRecommendeds.some((item) => item.id === product.id)}
              onSelect={() => toggleProduct(product)}
            />
          ))}
        </section>

        <div className="sticky bottom-3 z-10 mt-1 sm:bottom-4 sm:mt-2">
          <section className="rounded-3xl border border-slate-200/80 bg-white/92 px-4 py-4 shadow-[0_18px_40px_rgba(15,23,42,0.08)] backdrop-blur sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900">선택한 제품으로 정밀 분석을 진행합니다</p>
                <p className="mt-1 text-sm text-slate-500">
                  선택한 공식 제품 링크를 기반으로 비교 분석을 수행합니다.
                </p>
              </div>

              <Button
                size="lg"
                type="button"
                disabled={selectedRecommendeds.length === 0}
                onClick={goToAnalysis}
                className="w-full px-7 sm:min-w-[190px] sm:w-auto"
              >
                {selectedRecommendeds.length > 0
                  ? `${selectedRecommendeds.length}개 제품 분석하기`
                  : '제품을 선택해주세요'}
              </Button>
            </div>
          </section>
        </div>
      </div>
    </PageShell>
  );
}
