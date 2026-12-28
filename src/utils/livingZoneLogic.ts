import { REGION_LIVING_ZONE_PLANS } from '../data/livingZones';
import type {
  LivingZoneData,
  RegionId,
  RegionLivingZonePlan,
} from '../types/planning';

export interface LivingZoneFilterCriteria {
  districtName: string; // 'all' | '서초구' | '강남구' | ...
  searchQuery: string;
}

export function getRegionLivingZonePlan(
  regionId: RegionId | 'all',
): RegionLivingZonePlan | null {
  if (regionId === 'all') return null;
  return REGION_LIVING_ZONE_PLANS[regionId] ?? null;
}

export function hasRegionLivingZonePlan(regionId: RegionId | 'all'): boolean {
  return getRegionLivingZonePlan(regionId) !== null;
}

export function filterLivingZones(
  zones: LivingZoneData[],
  criteria: LivingZoneFilterCriteria,
): LivingZoneData[] {
  const normalizedQuery = criteria.searchQuery.trim().toLowerCase();

  return zones.filter((zone) => {
    if (
      criteria.districtName !== 'all' &&
      zone.districtName !== criteria.districtName
    ) {
      return false;
    }

    if (!normalizedQuery) return true;

    const searchableText = [
      zone.name,
      zone.districtName,
      ...zone.dongs,
      ...zone.redevModes,
      zone.agingRedevelopmentDirection.summary,
      ...zone.agingRedevelopmentDirection.points,
      zone.infraTransitTasks.summary,
      ...zone.infraTransitTasks.points,
      zone.futureEnvironmentHighlights.summary,
      ...zone.futureEnvironmentHighlights.points,
      ...zone.dongDetails.flatMap((d) => [
        d.name,
        d.locationNote,
        d.demographicNote,
        d.housingTrait,
        d.majorPlans,
        d.physicalIssues,
        d.socialIssues,
      ]),
    ]
      .join(' ')
      .toLowerCase();

    return searchableText.includes(normalizedQuery);
  });
}

const HUB_DEFAULT_LIVING_ZONE_MAP: Record<
  string,
  { districtName: string; zoneId: string }
> = {
  gangnam: { districtName: '강남구', zoneId: 'gangnam-yeoksam-nonhyeon' },
  jamsil: { districtName: '송파구', zoneId: 'songpa-jamsil1' },
  'suseo-munjeong': { districtName: '송파구', zoneId: 'songpa-munjeong' },
  'cheonho-gildong': {
    districtName: '강동구',
    zoneId: 'gangdong-cheonho-seongnae',
  },
  'godeok-gangil': {
    districtName: '강동구',
    zoneId: 'gangdong-gangil-sangil',
  },
};

export function resolveInitialLivingZoneSelection(
  plan: RegionLivingZonePlan | null,
  selectedHubId: string | null,
): { districtName: string; zoneId: string | null } {
  if (!plan || plan.livingZones.length === 0) {
    return { districtName: 'all', zoneId: null };
  }

  if (selectedHubId && HUB_DEFAULT_LIVING_ZONE_MAP[selectedHubId]) {
    const mapped = HUB_DEFAULT_LIVING_ZONE_MAP[selectedHubId];
    const exists = plan.livingZones.some((z) => z.id === mapped.zoneId);
    if (exists) {
      return mapped;
    }
  }

  return {
    districtName: 'all',
    zoneId: plan.livingZones[0].id,
  };
}

export function getDistrictCounts(
  plan: RegionLivingZonePlan,
): { districtName: string; zoneCount: number; dongCount: number }[] {
  return plan.districtSummaries.map((summary) => {
    const districtZones = plan.livingZones.filter(
      (z) => z.districtName === summary.districtName,
    );
    const dongCount = districtZones.reduce((acc, z) => acc + z.dongs.length, 0);
    return {
      districtName: summary.districtName,
      zoneCount: districtZones.length,
      dongCount,
    };
  });
}
