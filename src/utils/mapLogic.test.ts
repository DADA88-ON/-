import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BLOG_POSTS } from '../data/blogPosts';
import { CORRIDORS, HUBS, SEVEN_GOALS } from '../data/hubs';
import { REGIONS } from '../data/regions';
import {
  getGoalBeneficiaryRegions,
  getHubsByRegion,
  getRegionStats,
  getRelatedBlogPosts,
  getVisibleCorridors,
  getVisibleHubs,
  resolvePanelMode,
} from './mapLogic';

describe('2040 Seoul Urban Planning Dataset Integrity', () => {
  it('contains exactly 5 regions and 22 hubs (3 도심, 7 광역중심, 12 지역중심)', () => {
    assert.equal(REGIONS.length, 5);
    assert.equal(HUBS.length, 22);

    const stats = getRegionStats(HUBS, 'all');
    assert.equal(stats.totalHubs, 22);
    assert.equal(stats.dosimCount, 3);
    assert.equal(stats.gwangyeokCount, 7);
    assert.equal(stats.jiyeokCount, 12);
  });

  it('contains 4 innovation corridors and 7 core goals', () => {
    assert.equal(CORRIDORS.length, 4);
    assert.equal(SEVEN_GOALS.length, 7);

    const orders = SEVEN_GOALS.map((g) => g.order);
    assert.deepEqual(orders, [1, 2, 3, 4, 5, 6, 7]);
  });

  it('ensures every hub references a valid region and valid corridors, with full ①~④ profiles', () => {
    const regionIds = new Set(REGIONS.map((r) => r.id));
    const corridorIds = new Set(CORRIDORS.map((c) => c.id));

    for (const hub of HUBS) {
      assert.ok(regionIds.has(hub.regionId), `Invalid regionId on hub ${hub.id}`);
      for (const cid of hub.corridorIds) {
        assert.ok(corridorIds.has(cid), `Invalid corridorId ${cid} on hub ${hub.id}`);
      }
      assert.ok(hub.investment.visionSummary.length > 20, `Missing vision on ${hub.id}`);
      assert.ok(hub.investment.infraCatalysts.length >= 3, `Too few catalysts on ${hub.id}`);
      assert.ok(hub.investment.promisingAssets.length >= 3, `Too few assets on ${hub.id}`);
      assert.ok(hub.investment.investmentOneLiner.length > 15, `Missing one-liner on ${hub.id}`);
      assert.ok(hub.investment.risks.length >= 2, `Too few risks on ${hub.id}`);
    }
  });

  it('ensures every blog post references valid regions and hubs', () => {
    const regionIds = new Set(REGIONS.map((r) => r.id));
    const hubIds = new Set(HUBS.map((h) => h.id));

    assert.ok(BLOG_POSTS.length >= 6);
    for (const post of BLOG_POSTS) {
      for (const rid of post.regionIds) {
        assert.ok(regionIds.has(rid), `Invalid regionId ${rid} on blog post ${post.id}`);
      }
      for (const hid of post.hubIds) {
        assert.ok(hubIds.has(hid), `Invalid hubId ${hid} on blog post ${post.id}`);
      }
    }
  });
});

describe('Map & Analysis Panel Logic', () => {
  it('hides hubs and corridors when Layer 1 is toggled OFF', () => {
    const layerOff = { layer1: false, layer2: false, layer3: false };
    assert.equal(getVisibleHubs(HUBS, layerOff, 'all').length, 0);
    assert.equal(getVisibleCorridors(CORRIDORS, layerOff, 'all').length, 0);
  });

  it('keeps hubs visible while hiding corridors when only Layer 2 is ON', () => {
    const layer2Only = { layer1: false, layer2: true, layer3: false };
    assert.equal(getVisibleHubs(HUBS, layer2Only, 'all').length, 22);
    assert.equal(getVisibleCorridors(CORRIDORS, layer2Only, 'all').length, 0);
  });

  it('filters visible hubs and corridors by region and corridor when Layer 1 is ON', () => {
    const layerOn = { layer1: true, layer2: false, layer3: false };

    const dosimHubs = getVisibleHubs(HUBS, layerOn, 'dosim');
    assert.equal(dosimHubs.length, 3);

    const orderedDosim = getHubsByRegion(HUBS, 'dosim');
    assert.deepEqual(
      orderedDosim.map((h) => h.id),
      ['seoul-dosim', 'yongsan', 'dongdaemun'],
    );

    const youthTechHubs = getVisibleHubs(HUBS, layerOn, 'all', 'youth_tech');
    assert.equal(youthTechHubs.length, 3);

    const dongnamCorridors = getVisibleCorridors(CORRIDORS, layerOn, 'dongnam');
    assert.deepEqual(
      dongnamCorridors.map((c) => c.id),
      ['future_convergence'],
    );
  });

  it('resolves panel modes and related blog posts accurately', () => {
    assert.equal(resolvePanelMode('all', null), 'overview');
    assert.equal(resolvePanelMode('dosim', null), 'region');
    assert.equal(resolvePanelMode('dosim', 'yongsan'), 'hub');

    const yongsanPosts = getRelatedBlogPosts(BLOG_POSTS, 'dosim', 'yongsan');
    assert.ok(yongsanPosts.some((p) => p.id === 'post-yongsan-cbd-axis'));

    const infraRegions = getGoalBeneficiaryRegions('infra_3d', SEVEN_GOALS, REGIONS);
    assert.equal(infraRegions.length, 5);
    assert.equal(infraRegions[0].id, 'dosim');
  });
});
