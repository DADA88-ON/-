import { CORRIDORS, HUBS, HUB_MAP } from '../data/hubs';
import {
  G3_METRO_CORE_MAP,
  HUB_LAYER3_INFO,
  REGION_LAYER3_PLANS,
} from '../data/layer3';
import {
  HOUSING_FEASIBILITY_BY_REGION,
  URBAN_REDEVELOPMENT_BY_HUB,
} from '../data/redevelopment';
import { REGION_MAP } from '../data/regions';
import type { RegionId, RegionalScorecard } from '../types/planning';
import {
  computeCompositeScore,
  isTripleOverlapHub,
  resolveActiveScorecard,
} from './layer3Logic';

export interface ComparableHubOption {
  id: string;
  name: string;
  regionId: RegionId;
  regionName: string;
  tierLabel: string;
  isG3Core: boolean;
  isTripleOverlap: boolean;
}

export interface ComparePreset {
  id: string;
  label: string;
  leftId: string;
  rightId: string;
}

export const POPULAR_COMPARE_PRESETS: ComparePreset[] = [
  {
    id: 'godeok-vs-changdong',
    label: '고덕·강일 vs 창동·상계',
    leftId: 'godeok-gangil',
    rightId: 'changdong-sanggye',
  },
  {
    id: 'yeouido-vs-yongsan',
    label: '여의도·영등포 vs 용산',
    leftId: 'yeouido-yeongdeungpo',
    rightId: 'yongsan',
  },
  {
    id: 'gangnam-vs-jamsil',
    label: '강남 vs 잠실',
    leftId: 'gangnam',
    rightId: 'jamsil',
  },
  {
    id: 'gasan-vs-sangam',
    label: '가산·구로 vs 상암·수색',
    leftId: 'gasan-daerim',
    rightId: 'sangam-susaek',
  },
];

/**
 * Returns all 23 comparable hubs (22 statutory 2040 hubs + standalone G3 core 고덕·강일).
 */
export function getComparableHubOptions(): ComparableHubOption[] {
  const standard: ComparableHubOption[] = HUBS.map((hub) => {
    const region = REGION_MAP[hub.regionId];
    const l3 = HUB_LAYER3_INFO[hub.id];
    const displayName =
      hub.id === 'gasan-daerim' ? '가산·대림 (G3 가산·구로)' : hub.name;
    return {
      id: hub.id,
      name: displayName,
      regionId: hub.regionId,
      regionName: region.name,
      tierLabel: hub.tierLabel,
      isG3Core: Boolean(l3?.isG3MetroCore),
      isTripleOverlap: isTripleOverlapHub(hub.id),
    };
  });

  const godeok = G3_METRO_CORE_MAP['godeok-gangil'];
  const standalone: ComparableHubOption[] = godeok
    ? [
        {
          id: godeok.id,
          name: `★ ${godeok.name} (G3 신규 광역도심)`,
          regionId: godeok.regionId,
          regionName: REGION_MAP[godeok.regionId].name,
          tierLabel: 'G3 4대 광역도심',
          isG3Core: true,
          isTripleOverlap: isTripleOverlapHub(godeok.id),
        },
      ]
    : [];

  return [...standalone, ...standard];
}

export interface HubComparisonProfile {
  id: string;
  name: string;
  regionId: RegionId;
  regionName: string;
  tierLabel: string;
  roleTitle: string;
  isG3Core: boolean;
  isTripleOverlap: boolean;
  scorecard: RegionalScorecard;
  compositeScore: number;
  layer1: {
    corridorsLabel: string;
    visionSummary: string;
    catalysts: string[];
  };
  layer2: {
    target14Status: string;
    isNew202511: boolean;
    farHighlight: string;
    housingFactorRange: string;
    housingAdvantage: string;
    investorNote: string;
  };
  layer3: {
    planBadge: string;
    budgetLabel: string;
    timelineHighlight: string;
    stationRelaxation: string;
    keyProjects: string[];
  };
  strategy: {
    oneLiner: string;
    endUserHeadline: string;
    investorHeadline: string;
    promisingAssets: string[];
    risks: string[];
  };
}

export function buildHubComparisonProfile(hubId: string): HubComparisonProfile {
  const standalone = G3_METRO_CORE_MAP[hubId];
  if (standalone?.isStandaloneNode) {
    const region = REGION_MAP[standalone.regionId];
    const housing = HOUSING_FEASIBILITY_BY_REGION[standalone.regionId];
    const regionL3 = REGION_LAYER3_PLANS[standalone.regionId];
    const scorecard = resolveActiveScorecard(standalone.regionId, standalone.id, HUBS);

    return {
      id: standalone.id,
      name: `★ ${standalone.name}`,
      regionId: standalone.regionId,
      regionName: region.name,
      tierLabel: 'G3 4대 광역도심 (신규)',
      roleTitle: standalone.roleSummary,
      isG3Core: true,
      isTripleOverlap: isTripleOverlapHub(standalone.id),
      scorecard,
      compositeScore: computeCompositeScore(scorecard),
      layer1: {
        corridorsLabel: region.keyMetrics.primaryAxis,
        visionSummary:
          '2040 동남권 동부 관문 자족거점(고덕비즈밸리·천호축 연계)에서 G3 서울플랜 4대 광역도심으로 한 단계 격상',
        catalysts: [
          '고덕비즈밸리·강동 첨단업무단지 대기업 및 글로벌 R&D 집적',
          '9호선 4단계 연장(강동하남남양주선)·강일역 광역복합환승센터',
          '한강 수변 녹지축·고덕차량기지 입체보행데크 연계',
        ],
      },
      layer2: {
        target14Status: '인접 천호·길동 정비가능구역 연계',
        isNew202511: false,
        farHighlight: '고덕·명일 노후택지 재건축 및 천호 정비사업 연동',
        housingFactorRange: housing.estimatedFactorRange,
        housingAdvantage: housing.advantageLevel,
        investorNote:
          '신축 대단지 기반 자족도시에 인접 명일·고덕 재건축 및 천호 뉴타운 정비가 맞물린 동남권 외곽 핵심 거점',
      },
      layer3: {
        planBadge: 'G3 서울플랜 4대 광역도심 (신규)',
        budgetLabel: `${regionL3.budgetLabel} · G3 86.1조`,
        timelineHighlight: standalone.timeline,
        stationRelaxation: '325개 일반상업 상향 적용 (공공기여 30% 완화 11개구 미해당)',
        keyProjects: standalone.keyProjects.slice(0, 3),
      },
      strategy: {
        oneLiner: standalone.investmentVerdict,
        endUserHeadline: scorecard.strategySplit.endUserHeadline,
        investorHeadline: scorecard.strategySplit.investorHeadline,
        promisingAssets: ['고덕·강일 신축 대단지', '명일·고덕 역세권 재건축', '9호선 연장 수혜 단지'],
        risks: [
          '강동·하남 대규모 입주 물량 소화 및 9호선 연장 착공 일정 점검',
          '동남권 토지거래허가·공시지가 수준에 따른 사업성 보정계수 한계',
        ],
      },
    };
  }

  const hub = HUB_MAP[hubId] ?? HUBS[0];
  const region = REGION_MAP[hub.regionId];
  const urban = URBAN_REDEVELOPMENT_BY_HUB[hub.id];
  const housing = HOUSING_FEASIBILITY_BY_REGION[hub.regionId];
  const hubL3 = HUB_LAYER3_INFO[hub.id];
  const regionL3 = REGION_LAYER3_PLANS[hub.regionId];
  const scorecard = resolveActiveScorecard(hub.regionId, hub.id, HUBS);

  const corridorsLabel =
    hub.corridorIds
      .map((cid) => CORRIDORS.find((c) => c.id === cid)?.name)
      .filter(Boolean)
      .join(' · ') || region.keyMetrics.primaryAxis;

  return {
    id: hub.id,
    name: hub.id === 'gasan-daerim' ? '가산·대림 (가산·구로)' : hub.name,
    regionId: hub.regionId,
    regionName: region.name,
    tierLabel: hub.tierLabel,
    roleTitle: hub.roleTitle,
    isG3Core: Boolean(hubL3?.isG3MetroCore),
    isTripleOverlap: isTripleOverlapHub(hub.id),
    scorecard,
    compositeScore: computeCompositeScore(scorecard),
    layer1: {
      corridorsLabel,
      visionSummary: hub.investment.visionSummary,
      catalysts: hub.investment.infraCatalysts.slice(0, 3),
    },
    layer2: {
      target14Status: urban?.isTarget14
        ? urban.designationStatusLabel
        : '정비가능구역 14곳 미포함 (주거정비 중심)',
      isNew202511: Boolean(urban?.isNew202511),
      farHighlight: urban?.farHighlight ?? '일반주거·준주거 2030 주거정비 기본체계 적용',
      housingFactorRange: housing.estimatedFactorRange,
      housingAdvantage: housing.advantageLevel,
      investorNote: urban?.investorNote ?? housing.summary,
    },
    layer3: {
      planBadge: hubL3?.planBadge ?? regionL3.planName,
      budgetLabel: hubL3?.budgetTag ?? regionL3.budgetLabel,
      timelineHighlight: hubL3?.timelineHighlight ?? regionL3.headline,
      stationRelaxation:
        hubL3?.stationRelaxationDetail ?? regionL3.stationRelaxationNote,
      keyProjects: (
        hubL3?.keyExecutionProjects ?? regionL3.projects.map((p) => `${p.name} (${p.budgetOrScale})`)
      ).slice(0, 3),
    },
    strategy: {
      oneLiner: hub.investment.investmentOneLiner,
      endUserHeadline: scorecard.strategySplit.endUserHeadline,
      investorHeadline: scorecard.strategySplit.investorHeadline,
      promisingAssets: hub.investment.promisingAssets.slice(0, 3),
      risks: hub.investment.risks.slice(0, 2),
    },
  };
}

export type AxisWinner = 'left' | 'right' | 'tie';

export interface HubComparisonResult {
  left: HubComparisonProfile;
  right: HubComparisonProfile;
  winners: {
    spatial: AxisWinner;
    feasibility: AxisWinner;
    momentum: AxisWinner;
    composite: AxisWinner;
  };
}

function resolveWinner(a: number, b: number): AxisWinner {
  if (Math.abs(a - b) < 0.05) return 'tie';
  return a > b ? 'left' : 'right';
}

export function compareTwoHubs(leftId: string, rightId: string): HubComparisonResult {
  const left = buildHubComparisonProfile(leftId);
  const right = buildHubComparisonProfile(rightId);

  return {
    left,
    right,
    winners: {
      spatial: resolveWinner(left.scorecard.spatialHierarchy, right.scorecard.spatialHierarchy),
      feasibility: resolveWinner(
        left.scorecard.redevFeasibility,
        right.scorecard.redevFeasibility,
      ),
      momentum: resolveWinner(left.scorecard.policyMomentum, right.scorecard.policyMomentum),
      composite: resolveWinner(left.compositeScore, right.compositeScore),
    },
  };
}
