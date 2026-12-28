import { SEOUL_AVG_LAND_PRICE_2025 } from '../data/redevelopment';
import type { FeasibilityCalcInput, FeasibilityCalcResult } from '../types/planning';

/**
 * 서울시 사업성 개선 세부기준:
 * 공시지가 보정계수 및 재건축 추가 보정계수(α, β)는 각각 소수점 셋째자리에서 올림(소수 둘째자리까지 산정)
 */
export function ceilTo2(value: number): number {
  if (!Number.isFinite(value) || value <= 0) {
    return 0;
  }
  return Math.ceil(Math.round(value * 1e9) / 1e7) / 100;
}

/**
 * 상한용적률 친환경 인센티브 보정계수(보정비율)
 * - 허용용적률의 공시지가 보정계수만 적용 (α, β 제외)
 * - 소수점 셋째자리 올림, 범위 0.00 ~ 2.00 (하한 1.0 제한 없음)
 */
export function calculateEcoIncentiveFactor(landPriceRatio: number): number {
  if (!Number.isFinite(landPriceRatio) || landPriceRatio <= 0) return 0;
  return Math.min(2.0, Math.max(0, ceilTo2(landPriceRatio)));
}

/**
 * 재건축 대지면적 보정계수 α (20,000㎡ 미만 단지)
 * - 10,000㎡ 이하: 0.20
 * - 10,000㎡ 초과 ~ 20,000㎡ 미만: 0.20 ~ 0.10 직선보간 (소수점 셋째자리 올림)
 * - 20,000㎡ 이상 또는 미입력: 0
 */
export function calculateAlphaFactor(siteAreaSqm?: number): number {
  if (siteAreaSqm === undefined || !Number.isFinite(siteAreaSqm) || siteAreaSqm <= 0) {
    return 0;
  }
  if (siteAreaSqm >= 20_000) {
    return 0;
  }
  if (siteAreaSqm <= 10_000) {
    return 0.2;
  }
  const linear = 0.2 - ((siteAreaSqm - 10_000) / 10_000) * 0.1;
  return ceilTo2(Math.max(0.1, linear));
}

/**
 * 재건축 세대밀도 보정계수 β (가용용적률 전체 조합원 분양 시 평균 전용 85㎡ 미만 단지)
 * - 전용 59㎡ 미만: 0.20
 * - 전용 59㎡ 이상 ~ 85㎡ 미만: 0.20 ~ 0.10 직선보간 (소수점 셋째자리 올림)
 * - 전용 85㎡ 이상 또는 미입력: 0
 */
export function calculateBetaFactor(avgExclusiveAreaSqm?: number): number {
  if (
    avgExclusiveAreaSqm === undefined ||
    !Number.isFinite(avgExclusiveAreaSqm) ||
    avgExclusiveAreaSqm <= 0
  ) {
    return 0;
  }
  if (avgExclusiveAreaSqm >= 85) {
    return 0;
  }
  if (avgExclusiveAreaSqm < 59) {
    return 0.2;
  }
  if (avgExclusiveAreaSqm >= 84.9) {
    return 0.1;
  }
  const linear = 0.2 - ((avgExclusiveAreaSqm - 59) / (84.9 - 59)) * 0.1;
  return ceilTo2(Math.max(0.1, linear));
}

/**
 * 정비사업 사업성 보정계수 체감 계산기 순수 연산 로직
 * - 기준: 2026년 2월 공고(2025년 서울시 평균 공시지가)
 *   - 재건축: 8,043,979원/㎡
 *   - 재개발: 6,302,982원/㎡
 * - 시뮬레이션 모델: 3종일반주거지역 기준(기준 210%, 기본 허용 +20%p → 최대 +40%p, 법적상한 300%)
 */
export function calculateFeasibilityFactor(input: FeasibilityCalcInput): FeasibilityCalcResult {
  const seoulAvgPrice =
    input.projectType === 'reconstruction'
      ? SEOUL_AVG_LAND_PRICE_2025.reconstruction
      : SEOUL_AVG_LAND_PRICE_2025.redevelopment;

  const baseFar = 210;
  const allowableIncrementBase = 20;
  const allowableFarBase = 230;
  const upperFarBase = 250;
  const legalMaxFar = 300;
  const saleableFarBase = 275;
  const publicRentalFarBase = 25;

  if (!Number.isFinite(input.landPricePerSqm) || input.landPricePerSqm <= 0) {
    return {
      isValid: false,
      projectType: input.projectType,
      seoulAvgPrice,
      landPricePerSqm: 0,
      relativeToSeoulPct: 0,
      landPriceRatio: 0,
      landPriceFactor: 1,
      alphaFactor: 0,
      betaFactor: 0,
      rawCombinedFactor: 1,
      finalFactor: 1,
      ecoIncentiveFactor: 0,
      isCappedAtMax: false,
      isFlooredAtMin: true,
      baseFar,
      allowableIncrementBase,
      allowableIncrementAdjusted: allowableIncrementBase,
      allowableFarBase,
      allowableFarAdjusted: allowableFarBase,
      upperFarBase,
      upperFarAdjusted: upperFarBase,
      legalMaxFar,
      saleableFarBase,
      saleableFarAdjusted: saleableFarBase,
      publicRentalFarBase,
      publicRentalFarAdjusted: publicRentalFarBase,
      saleableGainPctP: 0,
      impactGrade: '기본 적용',
      headline: '대상지 추정 공시지가를 입력해 주세요.',
      interpretation: '0원보다 큰 ㎡당 공시지가를 입력하면 서울 평균 대비 보정계수와 용적률 변화를 즉시 계산합니다.',
    };
  }

  const relativeToSeoulPct = Math.round((input.landPricePerSqm / seoulAvgPrice) * 1000) / 10;
  const landPriceRatio = seoulAvgPrice / input.landPricePerSqm;
  const landPriceFactor = ceilTo2(landPriceRatio);

  const alphaFactor =
    input.projectType === 'reconstruction' ? calculateAlphaFactor(input.siteAreaSqm) : 0;
  const betaFactor =
    input.projectType === 'reconstruction' ? calculateBetaFactor(input.avgExclusiveAreaSqm) : 0;

  const rawCombinedFactor = Math.round((landPriceFactor + alphaFactor + betaFactor) * 100) / 100;
  const isCappedAtMax = rawCombinedFactor > 2.0;
  const isFlooredAtMin = rawCombinedFactor < 1.0;
  const finalFactor = Math.min(2.0, Math.max(1.0, rawCombinedFactor));

  const allowableIncrementAdjusted = Math.round(allowableIncrementBase * finalFactor * 10) / 10;
  const allowableFarAdjusted = Math.round((baseFar + allowableIncrementAdjusted) * 10) / 10;
  const upperFarAdjusted = Math.round((allowableFarAdjusted + 20) * 10) / 10;
  const publicRentalFarAdjusted =
    Math.round(((legalMaxFar - upperFarAdjusted) / 2) * 10) / 10;
  const saleableFarAdjusted = Math.round((legalMaxFar - publicRentalFarAdjusted) * 10) / 10;
  const saleableGainPctP = Math.round((saleableFarAdjusted - saleableFarBase) * 10) / 10;

  let impactGrade: FeasibilityCalcResult['impactGrade'];
  let headline: string;
  let interpretation: string;

  if (finalFactor >= 1.8) {
    impactGrade = '최대 개선';
    headline = `허용용적률 인센티브 최대권(${finalFactor.toFixed(2)}배) · 분양물량 +${saleableGainPctP.toFixed(1)}%p 확대`;
    interpretation = `서울 평균 공시지가 대비 ${relativeToSeoulPct.toFixed(1)}% 수준으로 지가가 낮아 허용용적률 인센티브가 대폭 확대됩니다. 3종일반 기준 공공임대 비중이 ${publicRentalFarBase}%에서 ${publicRentalFarAdjusted.toFixed(1)}%로 줄고 분양 가능 용적률이 ${saleableFarAdjusted.toFixed(1)}%까지 늘어나 조합원 분담금 완화 체감이 매우 큰 구간입니다.`;
  } else if (finalFactor >= 1.35) {
    impactGrade = '유의미한 개선';
    headline = `허용용적률 인센티브 ${finalFactor.toFixed(2)}배 확대 · 분양물량 +${saleableGainPctP.toFixed(1)}%p 개선`;
    interpretation = `서울 평균 대비 ${relativeToSeoulPct.toFixed(1)}% 지가 수준으로 허용용적률 가산폭이 기본 20%p에서 ${allowableIncrementAdjusted.toFixed(1)}%p로 확대됩니다. 공공임대 부담이 ${saleableGainPctP.toFixed(1)}%p 줄어들어 일반분양 수입 증가로 직결됩니다.`;
  } else if (finalFactor > 1.0) {
    impactGrade = '완만한 개선';
    headline = `허용용적률 인센티브 ${finalFactor.toFixed(2)}배 소폭 상향 (+${saleableGainPctP.toFixed(1)}%p 분양 전환)`;
    interpretation = `서울 평균 공시지가와 유사한 구간(${relativeToSeoulPct.toFixed(1)}%)으로 완만한 보정 효과가 발생합니다. 현황용적률 인정, 입체공원, 친환경·장수명 인센티브를 병행 검토하면 사업성 개선 폭을 더 키울 수 있습니다.`;
  } else {
    impactGrade = '기본 적용';
    headline = '보정계수 하한(1.00) 적용 · 기본 허용용적률(+20%p) 체계 유지';
    interpretation = `서울 평균 공시지가(${seoulAvgPrice.toLocaleString('ko-KR')}원/㎡)를 상회하는 고지가 구간(${relativeToSeoulPct.toFixed(1)}%)으로 보정계수 1.00이 적용됩니다. 지가 보정 대신 현황용적률 인정, 종상향 공공기여율 10% 기준, 일반분양가 경쟁력이 사업성의 핵심 변수입니다.`;
  }

  return {
    isValid: true,
    projectType: input.projectType,
    seoulAvgPrice,
    landPricePerSqm: input.landPricePerSqm,
    relativeToSeoulPct,
    landPriceRatio,
    landPriceFactor,
    alphaFactor,
    betaFactor,
    rawCombinedFactor,
    finalFactor,
    ecoIncentiveFactor: calculateEcoIncentiveFactor(landPriceRatio),
    isCappedAtMax,
    isFlooredAtMin,
    baseFar,
    allowableIncrementBase,
    allowableIncrementAdjusted,
    allowableFarBase,
    allowableFarAdjusted,
    upperFarBase,
    upperFarAdjusted,
    legalMaxFar,
    saleableFarBase,
    saleableFarAdjusted,
    publicRentalFarBase,
    publicRentalFarAdjusted,
    saleableGainPctP,
    impactGrade,
    headline,
    interpretation,
  };
}

/**
 * 주택정비형 재개발 1·2종일반주거지역 현황용적률 인정 기준용적률 산정 (표 52)
 * - 조례용적률 초과 건축물 대지면적 비율 0% → 50% 이상 직선보간 (소수 첫째자리 올림)
 * - 1종일반: 150% ~ 200%, 2종일반: 190% ~ 250%
 */
export function calculateRedevelopmentCurrentFar(
  zoneType: 'type1' | 'type2',
  excessRatioPct: number
): number {
  const clamped = Math.min(50, Math.max(0, excessRatioPct));
  const ratio = clamped / 50;
  const raw = zoneType === 'type1' ? 150 + 50 * ratio : 190 + 60 * ratio;
  return Math.ceil(raw - 1e-9);
}

/**
 * 높이규제지역 용도지역 상향 시 공공기여율 비례 감경 산정 (2025.6.26 변경 고시 제348호 p.160)
 * - 기본 공공기여율 × (실제 추가 확보 용적률 / 법적상한 증가 용적률)
 * - 예: 1종→2종 법적상한 +50%p 중 높이규제로 +20%p만 확보 시 10% × (20/50) = 4.0%
 */
export function calculateHeightZonePublicContribution(
  baseRatePct: number,
  legalFarGainPctP: number,
  achievableFarGainPctP: number
): number {
  if (baseRatePct <= 0 || legalFarGainPctP <= 0 || achievableFarGainPctP <= 0) {
    return 0;
  }
  if (achievableFarGainPctP >= legalFarGainPctP) {
    return Math.round(baseRatePct * 10) / 10;
  }
  return Math.round(baseRatePct * (achievableFarGainPctP / legalFarGainPctP) * 10) / 10;
}

/**
 * 과밀 재건축단지 현황용적률 인정 + 사업성 보정계수 보정 (세부기준 p.5~6)
 * - 허용용적률 총량 중 20% 범위까지 사업성 보정계수를 통한 보정 허용
 * - 예: 현황 270%, 보정계수 2.0 → 270 + 20×(2.0-1) = 290%
 * - 예: 현황 270%, 보정계수 1.5 → 270 + 20×(1.5-1) = 280%
 */
export function calculateOvercrowdedReconAllowableFar(
  currentFar: number,
  feasibilityFactor: number,
  maxCap: number
): number {
  if (!Number.isFinite(currentFar) || currentFar <= 0 || maxCap <= 0) return 0;
  const clampedFactor = Math.min(2.0, Math.max(1.0, Number.isFinite(feasibilityFactor) ? feasibilityFactor : 1.0));
  const boosted = currentFar + 20 * (clampedFactor - 1.0);
  return Math.min(maxCap, Math.round(boosted * 10) / 10);
}

/**
 * 과밀 재건축단지 종상향 시 최대용적률 제한에 따른 종상향 공공기여율 비례 조정 (세부기준 p.6)
 * - 종상향 공공기여율 = 기본계획상 종상향 공공기여율 × (실제 최대용적률 증가량 / 기본계획상 최대용적률 증가량)
 * - 예: 3종→준주거 최대 400%만 허용 시 10% × (100% / 200%) = 5%
 */
export function calculateOvercrowdedUpzoningContribution(
  baseContributionPct: number,
  actualMaxFarGain: number,
  standardMaxFarGain: number
): number {
  if (baseContributionPct <= 0 || actualMaxFarGain <= 0 || standardMaxFarGain <= 0) {
    return 0;
  }
  const ratio = Math.min(1, actualMaxFarGain / standardMaxFarGain);
  return Math.round(baseContributionPct * ratio * 10) / 10;
}

/**
 * 재개발 현황용적률 인정 + 기준용적률 완화(+20%p) 중복 제한 및 종상향 캡 적용 (세부기준 p.7~8)
 * - 기준용적률 완화(20%p) 이내인 경우에만 최대 완화범위(1종 170%, 2종 210%)까지 중복 적용 가능
 * - 용도지역 상향 시 변경 후 용도지역의 기준용적률(2종 190%, 3종 210%) 초과 불가
 */
export function calculateRedevelopmentCurrentFarWithRules(
  zoneType: 'type1' | 'type2',
  excessRatioPct: number,
  options?: { applyBaseRelief20?: boolean; upzoneTo?: 'type2' | 'type3' }
): { rawCurrentFar: number; recognizedBaseFar: number; appliedRule: string } {
  const rawCurrentFar = calculateRedevelopmentCurrentFar(zoneType, excessRatioPct);

  if (options?.upzoneTo === 'type2' && zoneType === 'type1') {
    const cap = 190;
    const recognizedBaseFar = Math.min(rawCurrentFar, cap);
    return {
      rawCurrentFar,
      recognizedBaseFar,
      appliedRule:
        rawCurrentFar > cap
          ? `1종→2종 종상향 시 2종 기준용적률(${cap}%) 상한 적용`
          : `1종→2종 종상향 현황용적률(${recognizedBaseFar}%) 인정`,
    };
  }

  if (options?.upzoneTo === 'type3' && zoneType === 'type2') {
    const cap = 210;
    const recognizedBaseFar = Math.min(rawCurrentFar, cap);
    return {
      rawCurrentFar,
      recognizedBaseFar,
      appliedRule:
        rawCurrentFar > cap
          ? `2종→3종 종상향 시 3종 기준용적률(${cap}%) 상한 적용`
          : `2종→3종 종상향 현황용적률(${recognizedBaseFar}%) 인정`,
    };
  }

  if (options?.applyBaseRelief20) {
    const reliefCap = zoneType === 'type1' ? 170 : 210;
    if (rawCurrentFar <= reliefCap) {
      return {
        rawCurrentFar,
        recognizedBaseFar: reliefCap,
        appliedRule: `기준용적률 완화범위(${reliefCap}%) 이내 → 최대 ${reliefCap}% 중복 적용`,
      };
    }
    return {
      rawCurrentFar,
      recognizedBaseFar: rawCurrentFar,
      appliedRule: `기준용적률 완화범위(${reliefCap}%) 초과 → 완화 미적용, 현황용적률 ${rawCurrentFar}% 인정`,
    };
  }

  return {
    rawCurrentFar,
    recognizedBaseFar: rawCurrentFar,
    appliedRule: `현황용적률 ${rawCurrentFar}% 인정`,
  };
}
