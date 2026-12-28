import {
  G3_METRO_CORES,
  G3_METRO_CORE_MAP,
  HUB_LAYER3_INFO,
  HUB_SCORECARD_OVERRIDES,
  REGION_LAYER3_PLANS,
  REGION_SCORECARDS,
  SEOUL_OVERVIEW_SCORECARD,
  STATION_RELAXATION_202605,
  TRIPLE_OVERLAP_G3_STANDALONE_IDS,
  TRIPLE_OVERLAP_HUB_IDS,
} from '../data/layer3';
import type {
  G3MetroCoreNode,
  HubData,
  LayerState,
  RegionId,
  RegionalScorecard,
} from '../types/planning';

/**
 * Returns true when all 3 planning layers (2040 + 2030 + 2026) are simultaneously active.
 */
export function isAllThreeLayersActive(layerState: LayerState): boolean {
  return layerState.layer1 && layerState.layer2 && layerState.layer3;
}

/**
 * Checks if a hub ID (or standalone G3 metro core ID like 'godeok-gangil') is a
 * Triple-Overlap core beneficiary where Layer 1, Layer 2, and Layer 3 policies converge.
 */
export function isTripleOverlapHub(id: string): boolean {
  return (
    TRIPLE_OVERLAP_HUB_IDS.includes(id) ||
    TRIPLE_OVERLAP_G3_STANDALONE_IDS.includes(id)
  );
}

/**
 * Returns the set of Triple-Overlap hub IDs currently highlighted on the map.
 * Active automatically whenever all 3 layers are ON, or when the explicit
 * "3중 호재 중첩 핵심 거점 필터" mode is enabled.
 */
export function getActiveTripleOverlapIds(
  layerState: LayerState,
  tripleOverlapFilterActive: boolean,
  regionId: RegionId | 'all' = 'all',
  hubs: HubData[] = [],
): string[] {
  if (!tripleOverlapFilterActive && !isAllThreeLayersActive(layerState)) {
    return [];
  }

  const scopedHubIds =
    regionId === 'all'
      ? [...TRIPLE_OVERLAP_HUB_IDS]
      : TRIPLE_OVERLAP_HUB_IDS.filter((id) => {
          const match = hubs.find((h) => h.id === id);
          return match ? match.regionId === regionId : false;
        });

  const scopedStandalone =
    regionId === 'all' || regionId === 'dongnam'
      ? [...TRIPLE_OVERLAP_G3_STANDALONE_IDS]
      : [];

  return [...scopedHubIds, ...scopedStandalone];
}

/**
 * Filters the 4 G3 Metro Cores (상암·수색, 가산·구로, 창동·상계, 고덕·강일)
 * for map rendering when Layer 3 is ON.
 */
export function getVisibleG3MetroCores(
  layerState: LayerState,
  activeRegionId: RegionId | 'all',
): G3MetroCoreNode[] {
  if (!layerState.layer3) {
    return [];
  }
  if (activeRegionId === 'all') {
    return G3_METRO_CORES;
  }
  return G3_METRO_CORES.filter((core) => core.regionId === activeRegionId);
}

/**
 * Returns the 11-district station public-contribution relaxation (50% -> 30%) list for a region.
 */
export function getStationRelaxationDistricts(regionId: RegionId | 'all'): string[] {
  if (regionId === 'all') {
    return [...STATION_RELAXATION_202605.allEligibleDistricts];
  }
  return [...STATION_RELAXATION_202605.eligibleDistrictsByRegion[regionId]];
}

/**
 * Computes the clamped (0~5) composite average score rounded to 1 decimal place.
 */
export function computeCompositeScore(scorecard: RegionalScorecard): number {
  const clamp = (v: number) => Math.max(0, Math.min(5, v));
  const avg =
    (clamp(scorecard.spatialHierarchy) +
      clamp(scorecard.redevFeasibility) +
      clamp(scorecard.policyMomentum)) /
    3;
  return Math.round(avg * 10) / 10;
}

/**
 * Resolves the appropriate RegionalScorecard for the currently selected hub,
 * standalone G3 metro core (e.g. 'godeok-gangil'), region, or all-Seoul overview.
 */
export function resolveActiveScorecard(
  selectedRegionId: RegionId | 'all',
  selectedHubId: string | null,
  hubs: HubData[],
): RegionalScorecard {
  if (selectedHubId) {
    if (G3_METRO_CORE_MAP[selectedHubId]) {
      return G3_METRO_CORE_MAP[selectedHubId].scorecard;
    }
    if (HUB_SCORECARD_OVERRIDES[selectedHubId]) {
      return HUB_SCORECARD_OVERRIDES[selectedHubId]!;
    }
    const hub = hubs.find((h) => h.id === selectedHubId);
    if (hub) {
      const base = REGION_SCORECARDS[hub.regionId];
      const hubL3 = HUB_LAYER3_INFO[hub.id];
      const tierBonus = hub.tier === 'dosim' ? 0.3 : hub.tier === 'gwangyeok' ? 0.15 : 0;
      const clamp5 = (n: number) => Math.round(Math.min(5, Math.max(0, n)) * 10) / 10;
      return {
        spatialHierarchy: clamp5(base.spatialHierarchy + tierBonus),
        redevFeasibility: clamp5(
          base.redevFeasibility + (hubL3?.stationRelaxationApplies ? 0.1 : 0),
        ),
        policyMomentum: clamp5(
          base.policyMomentum + (hubL3?.isG3MetroCore ? 0.2 : 0),
        ),
        rationale: {
          spatial: `${hub.name}(${hub.tierLabel}) · ${hub.roleTitle}`,
          feasibility: hubL3?.stationRelaxationDetail ?? base.rationale.feasibility,
          momentum: hubL3?.timelineHighlight ?? base.rationale.momentum,
        },
        strategySplit: base.strategySplit,
      };
    }
  }

  if (selectedRegionId !== 'all') {
    return REGION_SCORECARDS[selectedRegionId];
  }

  return SEOUL_OVERVIEW_SCORECARD;
}

/**
 * Computes 3-axis SVG triangle radar polygon coordinates for a given scorecard.
 * Axes: Top (공간 위계 2040), Bottom-Right (정비 사업성 2030), Bottom-Left (최신 정책 모멘텀 2026).
 */
export function computeRadarPolygonPoints(
  scorecard: RegionalScorecard,
  cx: number,
  cy: number,
  maxRadius: number,
): string {
  const clampRatio = (v: number) => Math.max(0, Math.min(5, v)) / 5;
  const anglesDeg = [-90, 30, 150];
  const values = [
    clampRatio(scorecard.spatialHierarchy),
    clampRatio(scorecard.redevFeasibility),
    clampRatio(scorecard.policyMomentum),
  ];

  return values
    .map((ratio, idx) => {
      const rad = (anglesDeg[idx] * Math.PI) / 180;
      const x = cx + Math.cos(rad) * maxRadius * ratio;
      const y = cy + Math.sin(rad) * maxRadius * ratio;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

/**
 * Resolves the RegionLayer3Plan for a selected region or hub.
 */
export function resolveRegionLayer3Plan(regionId: RegionId) {
  return REGION_LAYER3_PLANS[regionId];
}
