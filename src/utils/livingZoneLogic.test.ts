import test from 'node:test';
import assert from 'node:assert/strict';
import { DONGNAM_LIVING_ZONE_PLAN } from '../data/livingZones';
import {
  filterLivingZones,
  getDistrictCounts,
  getRegionLivingZonePlan,
  hasRegionLivingZonePlan,
  resolveInitialLivingZoneSelection,
} from './livingZoneLogic';

test('Dongnam 2030 living zone dataset has exact 4 districts, 22 zones, and 85 administrative dongs', () => {
  const plan = getRegionLivingZonePlan('dongnam');
  assert.ok(plan);
  assert.equal(plan.districtSummaries.length, 4);
  assert.equal(plan.livingZones.length, 22);
  assert.equal(plan.totalZones, 22);

  const counts = getDistrictCounts(plan);
  assert.deepEqual(
    counts.map((c) => ({ district: c.districtName, zones: c.zoneCount })),
    [
      { district: '서초구', zones: 4 },
      { district: '강남구', zones: 6 },
      { district: '송파구', zones: 7 },
      { district: '강동구', zones: 5 },
    ],
  );

  const totalDongs = plan.livingZones.reduce((acc, z) => acc + z.dongs.length, 0);
  const totalDongDetails = plan.livingZones.reduce(
    (acc, z) => acc + z.dongDetails.length,
    0,
  );
  assert.equal(totalDongs, 85);
  assert.equal(totalDongDetails, 85);
  assert.equal(plan.totalDongs, totalDongs);
});

test('Every living zone has complete ① redevelopment, ② infra/transit, ③ future highlights, and matching dong details', () => {
  const ids = new Set<string>();
  for (const zone of DONGNAM_LIVING_ZONE_PLAN.livingZones) {
    assert.ok(!ids.has(zone.id), `Duplicate zone id: ${zone.id}`);
    ids.add(zone.id);

    assert.ok(zone.agingRedevelopmentDirection.summary.length > 10);
    assert.ok(zone.agingRedevelopmentDirection.points.length >= 2);
    assert.ok(zone.infraTransitTasks.summary.length > 10);
    assert.ok(zone.infraTransitTasks.points.length >= 2);
    assert.ok(zone.futureEnvironmentHighlights.summary.length > 10);
    assert.ok(zone.futureEnvironmentHighlights.points.length >= 2);

    assert.deepEqual(
      zone.dongDetails.map((d) => d.name),
      zone.dongs,
      `Dong details mismatch in ${zone.name}`,
    );

    for (const dong of zone.dongDetails) {
      assert.ok(dong.locationNote.length > 4);
      assert.ok(dong.majorPlans.length > 4);
      assert.ok(dong.physicalIssues.length > 4);
      assert.ok(dong.socialIssues.length > 4);
    }
  }
});

test('filterLivingZones filters by district name and dong/project keywords accurately', () => {
  const zones = DONGNAM_LIVING_ZONE_PLAN.livingZones;

  const gangnamZones = filterLivingZones(zones, {
    districtName: '강남구',
    searchQuery: '',
  });
  assert.equal(gangnamZones.length, 6);

  const dunchonSearch = filterLivingZones(zones, {
    districtName: 'all',
    searchQuery: '둔촌1동',
  });
  assert.equal(dunchonSearch.length, 1);
  assert.equal(dunchonSearch[0].id, 'gangdong-gildong-dunchon');

  const eunmaSearch = filterLivingZones(zones, {
    districtName: '강남구',
    searchQuery: '은마',
  });
  assert.equal(eunmaSearch.length, 1);
  assert.equal(eunmaSearch[0].id, 'gangnam-daechi-dogok');

  const macheonSearch = filterLivingZones(zones, {
    districtName: '송파구',
    searchQuery: '마천2구역',
  });
  assert.equal(macheonSearch.length, 1);
  assert.equal(macheonSearch[0].id, 'songpa-geoyeo-macheon');

  const emptySearch = filterLivingZones(zones, {
    districtName: '서초구',
    searchQuery: '존재하지않는동',
  });
  assert.equal(emptySearch.length, 0);
});

test('resolveInitialLivingZoneSelection maps Dongnam hubs to matching districts and living zones', () => {
  const plan = getRegionLivingZonePlan('dongnam');
  assert.deepEqual(resolveInitialLivingZoneSelection(plan, 'jamsil'), {
    districtName: '송파구',
    zoneId: 'songpa-jamsil1',
  });
  assert.deepEqual(resolveInitialLivingZoneSelection(plan, 'godeok-gangil'), {
    districtName: '강동구',
    zoneId: 'gangdong-gangil-sangil',
  });
  assert.deepEqual(resolveInitialLivingZoneSelection(plan, null), {
    districtName: 'all',
    zoneId: 'seocho-bangbae',
  });
});

test('Non-Dongnam regions return null cleanly without errors', () => {
  assert.equal(hasRegionLivingZonePlan('dongnam'), true);
  assert.equal(hasRegionLivingZonePlan('dosim'), false);
  assert.equal(hasRegionLivingZonePlan('all'), false);
  assert.equal(getRegionLivingZonePlan('dongbuk'), null);
  assert.deepEqual(resolveInitialLivingZoneSelection(null, null), {
    districtName: 'all',
    zoneId: null,
  });
});
