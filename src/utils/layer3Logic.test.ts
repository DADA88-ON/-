import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { HUBS } from '../data/hubs';
import {
  G3_METRO_CORES,
  G3_SEOUL_PLAN_OVERVIEW,
  LAYER3_BUDGET_BADGES,
  STATION_RELAXATION_202605,
  TRIPLE_OVERLAP_HUB_IDS,
} from '../data/layer3';
import { REGIONS } from '../data/regions';
import {
  computeCompositeScore,
  computeRadarPolygonPoints,
  getActiveTripleOverlapIds,
  getStationRelaxationDistricts,
  getVisibleG3MetroCores,
  isAllThreeLayersActive,
  isTripleOverlapHub,
  resolveActiveScorecard,
} from './layer3Logic';

describe('Layer 3 G3 Seoul Plan & 2026 Execution Dataset Integrity', () => {
  it('encodes all 4 G3 Metro Cores including standalone godeok-gangil in dongnam', () => {
    assert.equal(G3_METRO_CORES.length, 4);
    const ids = G3_METRO_CORES.map((c) => c.id);
    assert.deepEqual(ids, ['sangam-susaek', 'gasan-guro', 'changdong-sanggye', 'godeok-gangil']);

    const godeok = G3_METRO_CORES.find((c) => c.id === 'godeok-gangil');
    assert.ok(godeok);
    assert.equal(godeok.regionId, 'dongnam');
    assert.equal(godeok.isStandaloneNode, true);
    assert.equal(godeok.linkedHubId, null);
  });

  it('encodes exact 11 districts eligible for 50%->30% station public contribution relaxation', () => {
    assert.equal(STATION_RELAXATION_202605.totalStations, 325);
    assert.equal(STATION_RELAXATION_202605.existingCenterStations, 153);
    assert.equal(STATION_RELAXATION_202605.addedNonCenterStations, 172);
    assert.equal(STATION_RELAXATION_202605.allEligibleDistricts.length, 11);

    assert.equal(getStationRelaxationDistricts('dongbuk').length, 6);
    assert.equal(getStationRelaxationDistricts('seobuk').length, 2);
    assert.equal(getStationRelaxationDistricts('seonam').length, 3);
    assert.equal(getStationRelaxationDistricts('dosim').length, 0);
    assert.equal(getStationRelaxationDistricts('dongnam').length, 0);
  });

  it('attaches Layer 3 plans and 5-point scorecards onto all 5 REGIONS and all 22 HUBS', () => {
    assert.equal(G3_SEOUL_PLAN_OVERVIEW.totalBudgetLabel, '총 86조 1천억 원');
    assert.equal(LAYER3_BUDGET_BADGES.length, 2);

    for (const region of REGIONS) {
      assert.ok(region.layer3, `Missing layer3 plan on region ${region.id}`);
      assert.ok(region.layer3.projects.length >= 4, `Too few L3 projects on ${region.id}`);
      assert.ok(region.scorecard, `Missing scorecard on region ${region.id}`);
      assert.ok(region.scorecard.strategySplit.endUserPoints.length >= 2);
      assert.ok(region.scorecard.strategySplit.investorPoints.length >= 2);
    }

    for (const hub of HUBS) {
      assert.ok(hub.layer3, `Missing layer3 info on hub ${hub.id}`);
      assert.ok(hub.layer3.keyExecutionProjects.length >= 3, `Too few L3 projects on ${hub.id}`);
    }
  });
});

describe('Triple-Overlap & Layer 3 Logic Functions', () => {
  it('activates triple-overlap auto-highlights only when all 3 layers are ON or filter is forced', () => {
    const onlyL1L2 = { layer1: true, layer2: true, layer3: false };
    const allThree = { layer1: true, layer2: true, layer3: true };

    assert.equal(isAllThreeLayersActive(onlyL1L2), false);
    assert.equal(isAllThreeLayersActive(allThree), true);

    assert.equal(getActiveTripleOverlapIds(onlyL1L2, false, 'all', HUBS).length, 0);

    const autoOverlap = getActiveTripleOverlapIds(allThree, false, 'all', HUBS);
    assert.equal(autoOverlap.length, TRIPLE_OVERLAP_HUB_IDS.length + 1);
    assert.ok(autoOverlap.includes('changdong-sanggye'));
    assert.ok(autoOverlap.includes('yongsan'));
    assert.ok(autoOverlap.includes('yeouido-yeongdeungpo'));
    assert.ok(autoOverlap.includes('gasan-daerim'));
    assert.ok(autoOverlap.includes('gangnam'));
    assert.ok(autoOverlap.includes('jamsil'));
    assert.ok(autoOverlap.includes('cheonho-gildong'));
    assert.ok(autoOverlap.includes('godeok-gangil'));

    // Scoped to dongbuk should include changdong-sanggye and cheongnyangni-wangsimni
    const dongbukOverlap = getActiveTripleOverlapIds(allThree, true, 'dongbuk', HUBS);
    assert.deepEqual(dongbukOverlap.sort(), ['changdong-sanggye', 'cheongnyangni-wangsimni']);
    assert.equal(isTripleOverlapHub('godeok-gangil'), true);
    assert.equal(isTripleOverlapHub('mia'), false);
  });

  it('filters visible G3 Metro Cores by Layer 3 toggle and region', () => {
    const l3Off = { layer1: true, layer2: true, layer3: false };
    const l3On = { layer1: true, layer2: false, layer3: true };

    assert.equal(getVisibleG3MetroCores(l3Off, 'all').length, 0);
    assert.equal(getVisibleG3MetroCores(l3On, 'all').length, 4);
    assert.deepEqual(
      getVisibleG3MetroCores(l3On, 'dongnam').map((c) => c.id),
      ['godeok-gangil'],
    );
    assert.deepEqual(
      getVisibleG3MetroCores(l3On, 'dosim').map((c) => c.id),
      [],
    );
  });

  it('computes clamped composite scores, resolves scorecards, and generates valid radar SVG points', () => {
    const changdongCard = resolveActiveScorecard('dongbuk', 'changdong-sanggye', HUBS);
    assert.equal(changdongCard.policyMomentum, 5.0);
    assert.equal(computeCompositeScore(changdongCard), 4.8);

    const godeokCard = resolveActiveScorecard('dongnam', 'godeok-gangil', HUBS);
    assert.equal(godeokCard.policyMomentum, 4.8);

    const clamped = computeCompositeScore({
      ...changdongCard,
      spatialHierarchy: 7,
      redevFeasibility: -2,
      policyMomentum: 4,
    });
    assert.equal(clamped, 3.0);

    const points = computeRadarPolygonPoints(changdongCard, 60, 60, 44);
    const vertices = points.split(' ');
    assert.equal(vertices.length, 3);
    for (const v of vertices) {
      const [x, y] = v.split(',').map(Number);
      assert.ok(Number.isFinite(x) && Number.isFinite(y));
    }
  });
});
