import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HUBS } from '../data/hubs';
import {
  ALLOWABLE_INCENTIVE_12_ITEMS,
  FEASIBILITY_GUIDELINE_DETAILS,
  HOUSING_202506_REVISION_HIGHLIGHTS,
  HOUSING_FAR_SYSTEM_TABLE,
  HOUSING_FEASIBILITY_BY_REGION,
  SEOUL_AVG_LAND_PRICE_2025,
  SEOUL_RECONSTRUCTION_STATS_2030,
  URBAN_REDEVELOPMENT_BY_HUB,
} from '../data/redevelopment';
import {
  calculateAlphaFactor,
  calculateBetaFactor,
  calculateEcoIncentiveFactor,
  calculateFeasibilityFactor,
  calculateHeightZonePublicContribution,
  calculateOvercrowdedReconAllowableFar,
  calculateOvercrowdedUpzoningContribution,
  calculateRedevelopmentCurrentFar,
  calculateRedevelopmentCurrentFarWithRules,
  ceilTo2,
} from './feasibilityCalc';

describe('feasibilityCalc — 2030 정비사업 사업성 보정계수 연산', () => {
  it('uses exact 2026년 2월 공고 (2025년 서울시 평균 공시지가) benchmarks', () => {
    assert.equal(SEOUL_AVG_LAND_PRICE_2025.reconstruction, 8_043_979);
    assert.equal(SEOUL_AVG_LAND_PRICE_2025.redevelopment, 6_302_982);
  });

  it('rounds up at the 3rd decimal place (소수점 셋째자리 올림)', () => {
    assert.equal(ceilTo2(1.0), 1.0);
    assert.equal(ceilTo2(1.50071), 1.51);
    assert.equal(ceilTo2(6_302_982 / 4_200_000), 1.51);
    assert.equal(ceilTo2(8_043_979 / 8_043_979), 1.0);
  });

  it('computes redevelopment mid-range factor and FAR conversion accurately', () => {
    const res = calculateFeasibilityFactor({
      projectType: 'redevelopment',
      landPricePerSqm: 4_200_000,
    });
    assert.equal(res.isValid, true);
    assert.equal(res.seoulAvgPrice, 6_302_982);
    assert.equal(res.landPriceFactor, 1.51);
    assert.equal(res.alphaFactor, 0);
    assert.equal(res.betaFactor, 0);
    assert.equal(res.finalFactor, 1.51);
    assert.equal(res.allowableIncrementAdjusted, 30.2);
    assert.equal(res.allowableFarAdjusted, 240.2);
    assert.equal(res.upperFarAdjusted, 260.2);
    assert.equal(res.publicRentalFarAdjusted, 19.9);
    assert.equal(res.saleableFarAdjusted, 280.1);
    assert.equal(res.saleableGainPctP, 5.1);
  });

  it('floors high-land-price districts at 1.00', () => {
    const res = calculateFeasibilityFactor({
      projectType: 'reconstruction',
      landPricePerSqm: 15_000_000,
    });
    assert.equal(res.isValid, true);
    assert.equal(res.isFlooredAtMin, true);
    assert.equal(res.finalFactor, 1.0);
    assert.equal(res.allowableFarAdjusted, 230);
    assert.equal(res.saleableFarAdjusted, 275);
    assert.equal(res.publicRentalFarAdjusted, 25);
    assert.equal(res.impactGrade, '기본 적용');
  });

  it('caps low-land-price districts at 2.00 matching 3종일반 285%/15% PDF benchmark', () => {
    const res = calculateFeasibilityFactor({
      projectType: 'reconstruction',
      landPricePerSqm: 3_500_000,
    });
    assert.equal(res.isValid, true);
    assert.equal(res.isCappedAtMax, true);
    assert.equal(res.finalFactor, 2.0);
    assert.equal(res.allowableIncrementAdjusted, 40);
    assert.equal(res.allowableFarAdjusted, 250);
    assert.equal(res.upperFarAdjusted, 270);
    assert.equal(res.publicRentalFarAdjusted, 15);
    assert.equal(res.saleableFarAdjusted, 285);
    assert.equal(res.saleableGainPctP, 10);
    assert.equal(res.impactGrade, '최대 개선');
  });

  it('applies α (site area < 20,000㎡) and β (exclusive < 85㎡) only to reconstruction', () => {
    assert.equal(calculateAlphaFactor(10_000), 0.2);
    assert.equal(calculateAlphaFactor(15_000), 0.15);
    assert.equal(calculateAlphaFactor(20_000), 0);
    assert.equal(calculateBetaFactor(55), 0.2);
    assert.equal(calculateBetaFactor(59), 0.2);
    assert.equal(calculateBetaFactor(72), 0.15);
    assert.equal(calculateBetaFactor(84.9), 0.1);
    assert.equal(calculateBetaFactor(85), 0);

    const recon = calculateFeasibilityFactor({
      projectType: 'reconstruction',
      landPricePerSqm: 8_043_979,
      siteAreaSqm: 15_000,
      avgExclusiveAreaSqm: 72,
    });
    assert.equal(recon.landPriceFactor, 1.0);
    assert.equal(recon.alphaFactor, 0.15);
    assert.equal(recon.betaFactor, 0.15);
    assert.equal(recon.finalFactor, 1.3);

    const redev = calculateFeasibilityFactor({
      projectType: 'redevelopment',
      landPricePerSqm: 6_302_982,
      siteAreaSqm: 10_000,
      avgExclusiveAreaSqm: 55,
    });
    assert.equal(redev.alphaFactor, 0);
    assert.equal(redev.betaFactor, 0);
    assert.equal(redev.finalFactor, 1.0);
  });

  it('handles invalid or zero land price safely without NaN', () => {
    const res = calculateFeasibilityFactor({
      projectType: 'redevelopment',
      landPricePerSqm: 0,
    });
    assert.equal(res.isValid, false);
    assert.equal(res.finalFactor, 1.0);
    assert.equal(Number.isNaN(res.saleableFarAdjusted), false);
  });

  it('verifies Layer 2 data integrity: 22 hubs mapped, exactly 14 target zones and 3 NEW zones', () => {
    assert.equal(HUBS.length, 22);
    for (const hub of HUBS) {
      assert.ok(URBAN_REDEVELOPMENT_BY_HUB[hub.id], `Missing Layer 2 entry for hub ${hub.id}`);
    }

    const entries = Object.values(URBAN_REDEVELOPMENT_BY_HUB);
    const targets = entries.filter((e) => e.isTarget14);
    const dosimTargets = targets.filter((e) => e.targetTier === 'dosim');
    const gwangyeokTargets = targets.filter((e) => e.targetTier === 'gwangyeok');
    const jiyeokTargets = targets.filter((e) => e.targetTier === 'jiyeok');
    const newZones = targets.filter((e) => e.isNew202511).map((e) => e.hubId).sort();

    assert.equal(targets.length, 14);
    assert.equal(dosimTargets.length, 2);
    assert.equal(gwangyeokTargets.length, 5);
    assert.equal(jiyeokTargets.length, 7);
    assert.deepEqual(newZones, ['changdong-sanggye', 'gangnam', 'jamsil']);
  });

  it('calculates redevelopment current FAR recognition accurately (표 52)', () => {
    assert.equal(calculateRedevelopmentCurrentFar('type1', 0), 150);
    assert.equal(calculateRedevelopmentCurrentFar('type1', 25), 175);
    assert.equal(calculateRedevelopmentCurrentFar('type1', 50), 200);
    assert.equal(calculateRedevelopmentCurrentFar('type1', 70), 200);

    assert.equal(calculateRedevelopmentCurrentFar('type2', 0), 190);
    assert.equal(calculateRedevelopmentCurrentFar('type2', 15), 208);
    assert.equal(calculateRedevelopmentCurrentFar('type2', 30), 226);
    assert.equal(calculateRedevelopmentCurrentFar('type2', 50), 250);
    assert.equal(calculateRedevelopmentCurrentFar('type2', 80), 250);
  });

  it('calculates height-zone proportional public contribution reduction (2025.6.26 제348호 p.160)', () => {
    assert.equal(calculateHeightZonePublicContribution(10, 50, 20), 4);
    assert.equal(calculateHeightZonePublicContribution(10, 200, 100), 5);
    assert.equal(calculateHeightZonePublicContribution(10, 50, 50), 10);
    assert.equal(calculateHeightZonePublicContribution(10, 50, 0), 0);
  });

  it('matches official 2030 Seoul reconstruction & overcrowded complex totals and rule tables', () => {
    const regions = Object.values(HOUSING_FEASIBILITY_BY_REGION);
    const total2030 = regions.reduce((sum, r) => sum + r.reconstruction2030Count, 0);
    const totalEligible = regions.reduce((sum, r) => sum + r.existingEligibleCount, 0);
    const totalOvercrowded = regions.reduce((sum, r) => sum + r.overcrowdedCount, 0);

    assert.equal(total2030, SEOUL_RECONSTRUCTION_STATS_2030.totalNew2030Count);
    assert.equal(total2030, 875);
    assert.equal(totalEligible, SEOUL_RECONSTRUCTION_STATS_2030.totalExistingEligibleCount);
    assert.equal(totalEligible, 437);
    assert.equal(totalOvercrowded, SEOUL_RECONSTRUCTION_STATS_2030.totalOvercrowdedCount);
    assert.equal(totalOvercrowded, 149);

    assert.equal(HOUSING_202506_REVISION_HIGHLIGHTS.length, 5);
    assert.equal(HOUSING_FAR_SYSTEM_TABLE.length, 7);
    assert.equal(ALLOWABLE_INCENTIVE_12_ITEMS.length, 12);
    assert.equal(FEASIBILITY_GUIDELINE_DETAILS.landPriceTimingRules.length, 3);
    assert.equal(FEASIBILITY_GUIDELINE_DETAILS.overcrowdedReconFarTable.length, 5);
    assert.equal(FEASIBILITY_GUIDELINE_DETAILS.redevOverlapCases.length, 2);
    assert.equal(FEASIBILITY_GUIDELINE_DETAILS.redevUpzoningCapCases.length, 2);
    assert.equal(FEASIBILITY_GUIDELINE_DETAILS.historicalAvgComparison.pdfReconstructionAvg, 7_192_258);
    assert.equal(FEASIBILITY_GUIDELINE_DETAILS.historicalAvgComparison.pdfRedevelopmentAvg, 5_861_129);
  });

  it('calculates eco-incentive factor (0~2.0, excluding alpha & beta)', () => {
    // Gangnam high land price: ratio < 1.0 is NOT clamped to 1.0 for eco-incentive
    const gangnamRatio = SEOUL_AVG_LAND_PRICE_2025.reconstruction / 14_000_000;
    assert.equal(calculateEcoIncentiveFactor(gangnamRatio), 0.58);
    assert.equal(calculateEcoIncentiveFactor(2.45), 2.0);
    assert.equal(calculateEcoIncentiveFactor(0), 0);
    assert.equal(calculateEcoIncentiveFactor(-1), 0);

    // Verify calculateFeasibilityFactor excludes alpha & beta from ecoIncentiveFactor
    const res = calculateFeasibilityFactor({
      projectType: 'reconstruction',
      landPricePerSqm: 13_500_000,
      siteAreaSqm: 10_000, // alpha = 0.20
      avgExclusiveAreaSqm: 58, // beta = 0.20
    });
    assert.equal(res.finalFactor, 1.0); // 0.60 + 0.20 + 0.20 = 1.00
    assert.equal(res.ecoIncentiveFactor, 0.6); // ceilTo2(8043979/13500000) = 0.60, excluding alpha/beta
  });

  it('calculates overcrowded reconstruction allowable FAR and upzoning contribution (PDF p.5~6)', () => {
    assert.equal(calculateOvercrowdedReconAllowableFar(270, 2.0, 300), 290);
    assert.equal(calculateOvercrowdedReconAllowableFar(270, 1.5, 300), 280);
    assert.equal(calculateOvercrowdedReconAllowableFar(290, 2.0, 300), 300);
    assert.equal(calculateOvercrowdedUpzoningContribution(10, 100, 200), 5);
    assert.equal(calculateOvercrowdedUpzoningContribution(10, 250, 200), 10);
    assert.equal(calculateOvercrowdedUpzoningContribution(10, 0, 200), 0);
  });

  it('calculates redevelopment current FAR overlap & upzoning cap rules (PDF p.7~8)', () => {
    // 2종 초과 15% → 현황 208% <= 완화범위 210% → 최대 210% 중복 적용
    const underRelief = calculateRedevelopmentCurrentFarWithRules('type2', 15, {
      applyBaseRelief20: true,
    });
    assert.equal(underRelief.rawCurrentFar, 208);
    assert.equal(underRelief.recognizedBaseFar, 210);

    // 2종 초과 30% → 현황 226% > 완화범위 210% → 중복 미적용, 226% 인정
    const overRelief = calculateRedevelopmentCurrentFarWithRules('type2', 30, {
      applyBaseRelief20: true,
    });
    assert.equal(overRelief.rawCurrentFar, 226);
    assert.equal(overRelief.recognizedBaseFar, 226);

    // 1종→2종 종상향 (초과 45%, 산식 195%) → 2종 기준 190% 상한
    const upzone1to2 = calculateRedevelopmentCurrentFarWithRules('type1', 45, {
      upzoneTo: 'type2',
    });
    assert.equal(upzone1to2.rawCurrentFar, 195);
    assert.equal(upzone1to2.recognizedBaseFar, 190);

    // 2종→3종 종상향 (초과 40%, 산식 238%) → 3종 기준 210% 상한
    const upzone2to3 = calculateRedevelopmentCurrentFarWithRules('type2', 40, {
      upzoneTo: 'type3',
    });
    assert.equal(upzone2to3.rawCurrentFar, 238);
    assert.equal(upzone2to3.recognizedBaseFar, 210);
  });
});
