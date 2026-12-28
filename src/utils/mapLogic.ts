import type {
  BlogPostLink,
  CorridorId,
  GoalId,
  HubData,
  InnovationCorridor,
  LayerState,
  RegionData,
  RegionId,
  SevenGoalData,
} from '../types/planning';

export type PanelMode = 'overview' | 'region' | 'hub';

export interface RegionStats {
  totalHubs: number;
  dosimCount: number;
  gwangyeokCount: number;
  jiyeokCount: number;
}

/**
 * Resolves which hubs should be rendered on the map based on Layer 1 state,
 * active region filter, and optional corridor filter.
 */
export function getVisibleHubs(
  hubs: HubData[],
  layerState: LayerState,
  activeRegionId: RegionId | 'all',
  activeCorridorId: CorridorId | null = null,
): HubData[] {
  if (!layerState.layer1 && !layerState.layer2 && !layerState.layer3) {
    return [];
  }

  return hubs.filter((hub) => {
    const matchesRegion = activeRegionId === 'all' || hub.regionId === activeRegionId;
    const matchesCorridor =
      activeCorridorId === null || hub.corridorIds.includes(activeCorridorId);
    return matchesRegion && matchesCorridor;
  });
}

/**
 * Resolves which innovation corridors should be highlighted/rendered on the map.
 */
export function getVisibleCorridors(
  corridors: InnovationCorridor[],
  layerState: LayerState,
  activeRegionId: RegionId | 'all',
  activeCorridorId: CorridorId | null = null,
): InnovationCorridor[] {
  if (!layerState.layer1) {
    return [];
  }

  return corridors.filter((corridor) => {
    const matchesRegion =
      activeRegionId === 'all' || corridor.regionIds.includes(activeRegionId);
    const matchesCorridor = activeCorridorId === null || corridor.id === activeCorridorId;
    return matchesRegion && matchesCorridor;
  });
}

/**
 * Returns hubs belonging to a specific region, ordered by hierarchy tier:
 * 3도심 -> 7광역중심 -> 12지역중심.
 */
export function getHubsByRegion(hubs: HubData[], regionId: RegionId): HubData[] {
  const tierWeight: Record<HubData['tier'], number> = {
    dosim: 0,
    gwangyeok: 1,
    jiyeok: 2,
  };

  return hubs
    .filter((hub) => hub.regionId === regionId)
    .sort((a, b) => tierWeight[a.tier] - tierWeight[b.tier]);
}

/**
 * Computes hub counts by hierarchy tier for a given region or all of Seoul.
 */
export function getRegionStats(hubs: HubData[], regionId: RegionId | 'all'): RegionStats {
  const scoped = regionId === 'all' ? hubs : hubs.filter((h) => h.regionId === regionId);
  return scoped.reduce<RegionStats>(
    (acc, hub) => {
      acc.totalHubs += 1;
      if (hub.tier === 'dosim') acc.dosimCount += 1;
      else if (hub.tier === 'gwangyeok') acc.gwangyeokCount += 1;
      else acc.jiyeokCount += 1;
      return acc;
    },
    { totalHubs: 0, dosimCount: 0, gwangyeokCount: 0, jiyeokCount: 0 },
  );
}

/**
 * Filters blog posts relevant to the currently selected hub, region, or all-Seoul view.
 */
export function getRelatedBlogPosts(
  posts: BlogPostLink[],
  selectedRegionId: RegionId | 'all',
  selectedHubId: string | null,
): BlogPostLink[] {
  if (selectedHubId) {
    const directHubMatches = posts.filter(
      (post) => post.hubId === selectedHubId || post.hubIds.includes(selectedHubId),
    );
    if (directHubMatches.length > 0) {
      if (selectedRegionId !== 'all') {
        const regionExtra = posts.filter(
          (post) =>
            !directHubMatches.some((m) => m.id === post.id) &&
            (post.regionId === selectedRegionId || post.regionIds.includes(selectedRegionId)) &&
            post.regionId !== 'all',
        );
        return [...directHubMatches, ...regionExtra];
      }
      return directHubMatches;
    }
  }

  if (selectedRegionId !== 'all') {
    const regionSpecific = posts.filter(
      (post) => post.regionId === selectedRegionId,
    );
    const regionShared = posts.filter(
      (post) =>
        post.regionId === 'all' && post.regionIds.includes(selectedRegionId),
    );
    return [...regionSpecific, ...regionShared];
  }

  return posts;
}

/**
 * Resolves beneficiary RegionData objects for a given 2040 goal.
 */
export function getGoalBeneficiaryRegions(
  goalId: GoalId,
  goals: SevenGoalData[],
  regions: RegionData[],
): RegionData[] {
  const goal = goals.find((g) => g.id === goalId);
  if (!goal) return [];
  return goal.beneficiaryRegions
    .map((id) => regions.find((r) => r.id === id))
    .filter((r): r is RegionData => Boolean(r));
}

/**
 * Determines which view mode the right-hand investment analysis panel should render.
 */
export function resolvePanelMode(
  selectedRegionId: RegionId | 'all',
  selectedHubId: string | null,
): PanelMode {
  if (selectedHubId) return 'hub';
  if (selectedRegionId !== 'all') return 'region';
  return 'overview';
}
