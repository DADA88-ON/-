import { HUBS, HUB_MAP } from '../data/hubs';
import {
  G3_METRO_CORE_MAP,
  G3_SEOUL_PLAN_OVERVIEW,
  HUB_LAYER3_INFO,
  REGION_LAYER3_PLANS,
  STATION_RELAXATION_202605,
} from '../data/layer3';
import {
  HOUSING_FEASIBILITY_BY_REGION,
  URBAN_REDEVELOPMENT_BY_HUB,
} from '../data/redevelopment';
import { REGION_MAP } from '../data/regions';
import type {
  BlogCategory,
  BlogPostLink,
  RegionId,
  RegionalScorecard,
} from '../types/planning';
import {
  computeCompositeScore,
  isTripleOverlapHub,
  resolveActiveScorecard,
} from './layer3Logic';

export const BLOG_CATEGORIES: BlogCategory[] = [
  '재건축',
  '재개발',
  '입지분석',
  '정책해설',
];

export interface BlogArchiveFilter {
  regionId: RegionId | 'all';
  category: BlogCategory | 'all';
  searchQuery: string;
}

/**
 * Filters blog archive posts by region, category, and free-text query
 * across title, summary, tags, and hub/region labels.
 */
export function filterBlogPosts(
  posts: BlogPostLink[],
  filter: BlogArchiveFilter,
): BlogPostLink[] {
  const normalizedQuery = filter.searchQuery.trim().toLowerCase();

  return posts.filter((post) => {
    const matchesRegion =
      filter.regionId === 'all' ||
      post.regionId === filter.regionId ||
      (post.regionId === 'all' && post.regionIds.includes(filter.regionId));

    const matchesCategory =
      filter.category === 'all' || post.category === filter.category;

    if (!matchesRegion || !matchesCategory) return false;

    if (!normalizedQuery) return true;

    const haystack = [
      post.title,
      post.summary,
      post.category,
      post.layerTag,
      ...post.tags,
      post.hubId ? HUB_MAP[post.hubId]?.name ?? G3_METRO_CORE_MAP[post.hubId]?.name ?? '' : '',
      post.regionId !== 'all' ? REGION_MAP[post.regionId]?.name ?? '' : '서울 전체',
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

/**
 * Counts posts per category under the active region filter.
 */
export function getBlogCategoryCounts(
  posts: BlogPostLink[],
  regionId: RegionId | 'all',
): Record<BlogCategory | 'all', number> {
  const scoped = filterBlogPosts(posts, {
    regionId,
    category: 'all',
    searchQuery: '',
  });

  const counts: Record<BlogCategory | 'all', number> = {
    all: scoped.length,
    재건축: 0,
    재개발: 0,
    입지분석: 0,
    정책해설: 0,
  };

  for (const post of scoped) {
    counts[post.category] += 1;
  }

  return counts;
}

export interface SnapshotCardData {
  slug: string;
  title: string;
  subtitle: string;
  scopeLabel: string;
  analysisDate: string;
  layerBadges: string[];
  isTripleOverlap: boolean;
  isG3Core: boolean;
  layer1Summary: {
    headline: string;
    detail: string;
  };
  layer2Summary: {
    headline: string;
    detail: string;
  };
  layer3Summary: {
    headline: string;
    detail: string;
  };
  investmentPoints: string[];
  riskChecks: string[];
  scorecard: RegionalScorecard;
  compositeScore: number;
}

/**
 * Builds deterministic 860px Blog Snapshot Studio infographic card data
 * for 서울 전체, any of the 5 regions, any of the 22 hubs, or standalone 고덕·강일.
 */
export function buildSnapshotCardData(
  selectedRegionId: RegionId | 'all',
  selectedHubId: string | null,
): SnapshotCardData {
  const analysisDate = '2026.12';
  const scorecard = resolveActiveScorecard(selectedRegionId, selectedHubId, HUBS);
  const compositeScore = computeCompositeScore(scorecard);

  // Case 1: Standalone G3 Metro Core (고덕·강일)
  const standaloneCore =
    selectedHubId && G3_METRO_CORE_MAP[selectedHubId]?.isStandaloneNode
      ? G3_METRO_CORE_MAP[selectedHubId]
      : null;

  if (standaloneCore) {
    const region = REGION_MAP[standaloneCore.regionId];
    const regionHousing = HOUSING_FEASIBILITY_BY_REGION[standaloneCore.regionId];
    const regionL3 = REGION_LAYER3_PLANS[standaloneCore.regionId];
    return {
      slug: standaloneCore.id,
      title: `★ ${standaloneCore.name}`,
      subtitle: standaloneCore.roleSummary,
      scopeLabel: `${region.name} · G3 4대 광역도심 신규 격상`,
      analysisDate,
      layerBadges: ['Layer 1 · 2040', 'Layer 2 · 2030', 'Layer 3 · G3 광역도심'],
      isTripleOverlap: isTripleOverlapHub(standaloneCore.id),
      isG3Core: true,
      layer1Summary: {
        headline: '동남권 동부 관문 자족·첨단일자리 거점',
        detail: `2040 천호·길동 중심축과 고덕비즈밸리·강동 첨단업무단지가 결합된 신성장 생활권 (${region.keyMetrics.primaryAxis})`,
      },
      layer2Summary: {
        headline: `천호·길동 정비가능구역 연계 · 권역 보정계수 ${regionHousing.estimatedFactorRange}`,
        detail: `${regionHousing.summary}`,
      },
      layer3Summary: {
        headline: `G3 서울플랜(86.1조) 4대 광역도심 신규 격상`,
        detail: `${standaloneCore.timeline} · ${regionL3.budgetLabel}`,
      },
      investmentPoints: [
        standaloneCore.keyProjects[0] ?? standaloneCore.investmentVerdict,
        standaloneCore.keyProjects[1] ?? scorecard.strategySplit.investorHeadline,
        standaloneCore.keyProjects[2] ?? scorecard.strategySplit.endUserHeadline,
      ],
      riskChecks: [
        '강동·하남 대규모 입주 소화 및 9호선 연장(강동하남남양주선) 공정 일정 점검 필수',
        '동남권 토지거래허가구역 및 높은 공시지가로 정비사업 보정계수 적용은 제한적',
      ],
      scorecard,
      compositeScore,
    };
  }

  // Case 2: Standard 22 Hub
  const hub = selectedHubId ? HUB_MAP[selectedHubId] ?? null : null;
  if (hub) {
    const region = REGION_MAP[hub.regionId];
    const urban = URBAN_REDEVELOPMENT_BY_HUB[hub.id];
    const housing = HOUSING_FEASIBILITY_BY_REGION[hub.regionId];
    const hubL3 = HUB_LAYER3_INFO[hub.id];
    const regionL3 = REGION_LAYER3_PLANS[hub.regionId];
    const isTriple = isTripleOverlapHub(hub.id);

    const layerBadges = ['Layer 1 · 2040'];
    if (urban?.isTarget14) {
      layerBadges.push(
        urban.isNew202511 ? 'Layer 2 · 정비가능구역 NEW' : 'Layer 2 · 정비가능구역 14곳',
      );
    } else {
      layerBadges.push(`Layer 2 · 보정계수 ${housing.estimatedFactorRange}`);
    }
    if (hubL3?.isG3MetroCore) {
      layerBadges.push('Layer 3 · G3 4대 광역도심');
    } else if (hubL3?.planBadge) {
      layerBadges.push(`Layer 3 · ${hubL3.planBadge}`);
    } else {
      layerBadges.push('Layer 3 · 2026 실행전략');
    }

    const investmentPoints = [
      hub.investment.investmentOneLiner,
      hubL3?.keyExecutionProjects[0] ?? hub.investment.infraCatalysts[0],
      urban?.isTarget14
        ? `${urban.designationStatusLabel} — ${urban.farHighlight}`
        : `유망 자산: ${hub.investment.promisingAssets.slice(0, 3).join(' · ')}`,
    ];

    const riskChecks = [
      hub.investment.risks[0] ?? '대규모 인프라·정비사업 인허가 및 착공 시점 지연 변수 점검',
      hub.investment.risks[1] ?? housing.cautionNote,
    ];

    return {
      slug: hub.id,
      title: hub.name,
      subtitle: hub.roleTitle,
      scopeLabel: `${region.name} · ${hub.tierLabel}`,
      analysisDate,
      layerBadges,
      isTripleOverlap: isTriple,
      isG3Core: Boolean(hubL3?.isG3MetroCore),
      layer1Summary: {
        headline: `${hub.tierLabel} · ${region.keyMetrics.primaryAxis}`,
        detail: hub.investment.visionSummary,
      },
      layer2Summary: {
        headline: urban?.isTarget14
          ? `${urban.designationStatusLabel} (${urban.farHighlight})`
          : `주거정비 보정계수 ${housing.estimatedFactorRange} (${housing.advantageLevel})`,
        detail: urban?.isTarget14
          ? `${urban.zoneFocus} · ${urban.investorNote}`
          : housing.summary,
      },
      layer3Summary: {
        headline: hubL3
          ? `${hubL3.planBadge}${hubL3.budgetTag ? ` · ${hubL3.budgetTag}` : ''}`
          : `${regionL3.planName} (${regionL3.budgetLabel})`,
        detail: hubL3
          ? `${hubL3.timelineHighlight} · ${hubL3.stationRelaxationDetail}`
          : regionL3.headline,
      },
      investmentPoints,
      riskChecks,
      scorecard,
      compositeScore,
    };
  }

  // Case 3: Region Deep-Dive
  if (selectedRegionId !== 'all') {
    const region = REGION_MAP[selectedRegionId];
    const housing = HOUSING_FEASIBILITY_BY_REGION[selectedRegionId];
    const regionL3 = REGION_LAYER3_PLANS[selectedRegionId];
    const relaxDistricts =
      STATION_RELAXATION_202605.eligibleDistrictsByRegion[selectedRegionId];

    return {
      slug: region.id,
      title: `${region.name} 3-Layer 투자 리포트`,
      subtitle: `“${region.directionQuote}” (${region.districts.join(' · ')})`,
      scopeLabel: `${region.englishCode} · ${region.keyMetrics.hubCountLabel}`,
      analysisDate,
      layerBadges: [
        `Layer 1 · ${region.keyMetrics.primaryAxis}`,
        `Layer 2 · 보정계수 ${housing.estimatedFactorRange}`,
        `Layer 3 · ${regionL3.budgetLabel}`,
      ],
      isTripleOverlap: false,
      isG3Core: regionL3.g3MetroCoreIds.length > 0,
      layer1Summary: {
        headline: `${region.keyMetrics.primaryAxis} · ${region.keyMetrics.coreTheme}`,
        detail: region.investment.visionSummary,
      },
      layer2Summary: {
        headline: `보정계수 ${housing.estimatedFactorRange} (${housing.advantageLevel}) · 재건축 ${housing.reconstruction2030Count}개소`,
        detail: `${housing.summary} (과밀단지 ${housing.overcrowdedCount}곳 / ${housing.overcrowdedRatioPct}%)`,
      },
      layer3Summary: {
        headline: `${regionL3.planName} · ${regionL3.budgetLabel}`,
        detail: `${regionL3.headline} · 역세권 공공기여 30% 완화: ${
          relaxDistricts.length > 0 ? `${relaxDistricts.join('·')} (${relaxDistricts.length}개구)` : '일반상업 상향만 적용'
        }`,
      },
      investmentPoints: [
        region.investment.investmentOneLiner,
        regionL3.projects[0]
          ? `${regionL3.projects[0].name} (${regionL3.projects[0].budgetOrScale}, ${regionL3.projects[0].timeline})`
          : region.investment.infraCatalysts[0],
        `유망 자산: ${region.investment.promisingAssets.slice(0, 3).join(' · ')}`,
      ],
      riskChecks: [
        region.investment.risks[0] ?? '정비사업 인허가 속도 및 공사비 상승에 따른 분담금 변동성',
        region.investment.risks[1] ?? housing.cautionNote,
      ],
      scorecard,
      compositeScore,
    };
  }

  // Case 4: All-Seoul Overview
  return {
    slug: 'seoul-all-overview',
    title: '서울특별시 전체 3층 레이어 투자 리포트',
    subtitle: '2040 기본계획 · 2030 정비사업 룰 · 2026 G3 서울플랜(86.1조) 핵심 요약',
    scopeLabel: '605.96km² · 5대 권역 · 22개 중심지 + G3 4대 광역도심',
    analysisDate,
    layerBadges: [
      'Layer 1 · 3도심·4대 혁신축',
      'Layer 2 · 정비가능 14곳 + 보정계수 2.0',
      'Layer 3 · G3 86.1조 · 강북16조 · 서남7.3조',
    ],
    isTripleOverlap: true,
    isG3Core: true,
    layer1Summary: {
      headline: '3도심·7광역·12지역 + 4대 혁신축 + 35층 폐지',
      detail:
        '지상철도 101.2km·차량기지 4.6㎢ 입체화와 Beyond Zoning으로 도심 고밀 복합화 및 한강 수변 재편 추진',
    },
    layer2Summary: {
      headline: '정비가능구역 14곳(NEW 3) · 사업성 보정계수 최대 2.0',
      detail:
        '2025년 서울시 평균 공시지가(재건축 804만·재개발 630만/㎡) 기준 비강남권 분양용적률 최대 +10%p 개선',
    },
    layer3Summary: {
      headline: `G3 서울플랜 ${G3_SEOUL_PLAN_OVERVIEW.totalBudgetLabel} · 4대 광역도심`,
      detail:
        '강북 2.0(16조)·서남권 2.0(7.3조)·신통기획 2.0(31만 호)·325개 전역 역세권 상향 및 11개구 공공기여 30% 완화',
    },
    investmentPoints: [
      '3중 호재 중첩 8+1 거점(창동·상계, 용산, 여의도, 가산·구로, 강남, 잠실, 청량리, 천호, 고덕·강일) 중심 압축 선별',
      '비강남권(동북 6구·서남 3구·서북 2구)은 보정계수 2.0 + 역세권 공공기여 30% + 23.3조 재정투입의 3중 사업성 레버리지',
      '핵심지(용산·여의도·강남·잠실)는 정비가능구역 NEW·35층 폐지·MICE 랜드마크 희소성 기반 초격차 프리미엄',
    ],
    riskChecks: [
      '공사비 상승·조합원 분담금 부담 및 철도·지하도로 대규모 재정사업의 예비타당성·착공 시점 지연 리스크',
      '권역별 정비사업·신규 입주 물량 집중 시기의 단기 공급 압력 및 토지거래허가구역 규제 변수 상시 점검',
    ],
    scorecard,
    compositeScore,
  };
}
