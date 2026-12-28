export type RegionId = 'dosim' | 'dongbuk' | 'seobuk' | 'seonam' | 'dongnam';

export type HubTier = 'dosim' | 'gwangyeok' | 'jiyeok';

export type CorridorId = 'youth_tech' | 'culture_media' | 'global_finance' | 'future_convergence';

export type GoalId =
  | 'walkable_city'
  | 'waterfront'
  | 'infra_3d'
  | 'hub_innovation'
  | 'future_mobility'
  | 'carbon_safe'
  | 'beyond_zoning';

export interface LayerState {
  layer1: boolean; // 2040 공간구조·혁신축 (Active in Phase 1)
  layer2: boolean; // 2030 정비사업 룰 (Active in Phase 2)
  layer3: boolean; // 2026 G3·대개조 실행전략 (Active in Phase 3)
}

export type PanelLayerTab = 'layer1' | 'layer2' | 'layer3';

export interface FutureLayerSlot {
  status: 'upcoming';
  phaseLabel: string;
  plannedTopics: string[];
  previewNote: string;
}

export interface RegionalScorecard {
  /** 공간 위계 (2040 기본계획) · 0~5점 */
  spatialHierarchy: number;
  /** 정비 사업성 (2030 정비사업 룰) · 0~5점 */
  redevFeasibility: number;
  /** 최신 정책 모멘텀 (2026 G3·대개조 2.0) · 0~5점 */
  policyMomentum: number;
  /** 3축 평가 핵심 근거 한 줄 요약 */
  rationale: {
    spatial: string;
    feasibility: string;
    momentum: string;
  };
  /** 2026~2030 실거주 vs 투자 관점 전략 비교 */
  strategySplit: {
    endUserHeadline: string;
    endUserPoints: string[];
    investorHeadline: string;
    investorPoints: string[];
  };
}

export interface Layer3ProjectItem {
  id: string;
  category: '교통' | '산업·일자리' | '주거·정비' | '녹색·문화' | '재정·제도';
  name: string;
  budgetOrScale: string;
  timeline: string;
  detail: string;
}

export interface RegionLayer3Plan {
  planName: string;
  budgetLabel: string;
  budgetBreakdown: string;
  headline: string;
  g3MetroCoreIds: string[];
  stationRelaxationDistricts: string[];
  stationRelaxationNote: string;
  projects: Layer3ProjectItem[];
  tripleOverlapSummary: string;
}

export interface HubLayer3Info {
  isG3MetroCore: boolean;
  g3MetroCoreName?: string;
  planBadge: string;
  budgetTag?: string;
  keyExecutionProjects: string[];
  timelineHighlight: string;
  stationRelaxationApplies: boolean;
  stationRelaxationDetail: string;
  tripleOverlapReason?: {
    layer1: string;
    layer2: string;
    layer3: string;
    synergyVerdict: string;
  };
}

export interface G3MetroCoreNode {
  id: string;
  linkedHubId: string | null;
  name: string;
  displayLabel: string;
  regionId: RegionId;
  x: number;
  y: number;
  labelOffset: {
    dx: number;
    dy: number;
    anchor: 'start' | 'middle' | 'end';
  };
  isStandaloneNode: boolean;
  roleSummary: string;
  keyProjects: string[];
  budgetNote: string;
  timeline: string;
  investmentVerdict: string;
  scorecard: RegionalScorecard;
}

export interface InvestmentProfile {
  /** ① 위계 및 핵심 비전 */
  visionSummary: string;
  /** ② 핵심 개발·인프라 호재 */
  infraCatalysts: string[];
  /** ③ 부동산 투자 포인트 */
  promisingAssets: string[];
  investmentOneLiner: string;
  /** ④ 체크해야 할 리스크 및 과제 */
  risks: string[];
}

export interface RegionData {
  id: RegionId;
  name: string;
  shortName: string;
  englishCode: string;
  districts: string[];
  directionQuote: string;
  svgPath: string;
  labelPos: { x: number; y: number };
  fillTint: string;
  hoverTint: string;
  activeTint: string;
  accentColor: string;
  corridorIds: CorridorId[];
  relatedGoalIds: GoalId[];
  keyMetrics: {
    hubCountLabel: string;
    primaryAxis: string;
    coreTheme: string;
  };
  investment: InvestmentProfile;
  layer2Slot: FutureLayerSlot;
  layer3Slot: FutureLayerSlot;
  layer3?: RegionLayer3Plan;
  scorecard?: RegionalScorecard;
}

export interface HubData {
  id: string;
  name: string;
  tier: HubTier;
  tierLabel: '3도심' | '7광역중심' | '12지역중심';
  regionId: RegionId;
  corridorIds: CorridorId[];
  roleTitle: string;
  x: number;
  y: number;
  labelOffset: {
    dx: number;
    dy: number;
    anchor: 'start' | 'middle' | 'end';
  };
  investment: InvestmentProfile;
  layer2Slot: FutureLayerSlot;
  layer3Slot: FutureLayerSlot;
  layer3?: HubLayer3Info;
  scorecard?: RegionalScorecard;
}

export interface InnovationCorridor {
  id: CorridorId;
  name: string;
  subtitle: string;
  industries: string;
  color: string;
  regionIds: RegionId[];
  hubIds: string[];
  anchorNodes: string[];
  summary: string;
  svgPaths: string[];
  labelPos: { x: number; y: number };
}

export interface SevenGoalData {
  id: GoalId;
  order: number;
  category: '삶의 질' | '도시경쟁력' | '가치와 방향';
  shortTitle: string;
  fullTitle: string;
  subtitle: string;
  keyMetric: string;
  summary: string;
  coreStrategies: string[];
  investmentImplication: string;
  beneficiaryRegions: RegionId[];
  pdfReference: string;
}

export type AppWorkspaceTab = 'map' | 'compare';

export type BlogCategory = '재건축' | '재개발' | '입지분석' | '정책해설';

/**
 * 블로그 포스팅 작성 시 src/data/blogPosts.ts 배열에 객체 1개만 추가하면 바로 반영되는 표준 스키마
 */
export interface BlogPostEntry {
  id: string;
  regionId: RegionId | 'all';
  hubId?: string;
  title: string;
  summary: string;
  category: BlogCategory;
  date: string;
  url: string;
  tags: string[];
  layerTag?: 'Layer 1' | 'Layer 2' | 'Layer 3';
}

export interface BlogPostLink extends BlogPostEntry {
  /** 내부 필터링·지도 연동용 정규화 배열 (자동 생성) */
  regionIds: RegionId[];
  hubIds: string[];
  layerTag: 'Layer 1' | 'Layer 2' | 'Layer 3';
}

export type ProjectType = 'reconstruction' | 'redevelopment';

export type Layer2SubTab = 'urban' | 'housing' | 'calculator';

export interface UrbanRedevelopmentZone {
  hubId: string;
  isTarget14: boolean;
  isNew202511: boolean;
  targetTier: 'dosim' | 'gwangyeok' | 'jiyeok' | 'none';
  designationStatusLabel: string;
  agingRate2025?: string;
  agingRate2035?: string;
  avgParcelSizeSqm?: number;
  zoneFocus: string;
  farHighlight: string;
  incentiveHighlights: string[];
  nonTargetReason?: string;
  investorNote: string;
}

export interface HousingRegionFeasibility {
  regionId: RegionId;
  advantageLevel: '매우 유리' | '유리' | '제한적';
  relativePriceLabel: string;
  estimatedFactorRange: string;
  representativePriceReconstruction: number;
  representativePriceRedevelopment: number;
  summary: string;
  keyDrivers: string[];
  cautionNote: string;
  /** 2030 기준 신규 재건축 가능단지 수 (개소, 표 76) */
  reconstruction2030Count: number;
  /** 기존 재건축 가능단지 수 (2024.3.31 기준, 표 77) */
  existingEligibleCount: number;
  /** 기존 재건축 가능단지 중 과밀단지 수 (표 77) */
  overcrowdedCount: number;
  /** 기존 재건축 가능단지 대비 과밀단지 비율 (%) */
  overcrowdedRatioPct: number;
  /** 권역 내 주요 과밀·재건축 집중 자치구 요약 */
  overcrowdedHighlights: string;
  /** 권역 주거지 면적 (㎢, 본보고서 표 34·35) */
  residentialAreaSqKm: number;
  /** 권역 주거생활권 수 (개, 본보고서 표 34·35) */
  livingZonesCount: number;
}

export interface CalculatorPreset {
  id: string;
  regionId: RegionId;
  label: string;
  subLabel: string;
  reconstructionPrice: number;
  redevelopmentPrice: number;
  sampleSiteAreaSqm?: number;
  sampleAvgExclusiveSqm?: number;
}

export interface FeasibilityCalcInput {
  projectType: ProjectType;
  landPricePerSqm: number;
  siteAreaSqm?: number;
  avgExclusiveAreaSqm?: number;
}

export interface FeasibilityCalcResult {
  isValid: boolean;
  projectType: ProjectType;
  seoulAvgPrice: number;
  landPricePerSqm: number;
  relativeToSeoulPct: number;
  landPriceRatio: number;
  landPriceFactor: number;
  alphaFactor: number;
  betaFactor: number;
  rawCombinedFactor: number;
  finalFactor: number;
  ecoIncentiveFactor: number;
  isCappedAtMax: boolean;
  isFlooredAtMin: boolean;
  baseFar: number;
  allowableIncrementBase: number;
  allowableIncrementAdjusted: number;
  allowableFarBase: number;
  allowableFarAdjusted: number;
  upperFarBase: number;
  upperFarAdjusted: number;
  legalMaxFar: number;
  saleableFarBase: number;
  saleableFarAdjusted: number;
  publicRentalFarBase: number;
  publicRentalFarAdjusted: number;
  saleableGainPctP: number;
  impactGrade: '최대 개선' | '유의미한 개선' | '완만한 개선' | '기본 적용';
  headline: string;
  interpretation: string;
}

export interface HousingFarTableRow {
  zone: string;
  baseFar: string;
  allowableFar: string;
  upperFar: string;
  legalUpperFar: string;
  note: string;
}

export interface UpzoningContributionRow {
  step: string;
  rate: string;
  changeNote: string;
}

export interface AllowableIncentiveItem {
  category: '보행중심' | '세대맞춤형' | '환경친화·안전' | '기타';
  name: string;
  baseBonus: string;
  detail: string;
}

export interface HousingRevisionHighlight {
  id: string;
  badge: string;
  title: string;
  summary: string;
  formulaOrExample?: string;
}

export interface HousingMacroStats2030 {
  totalResidentialAreaSqKm: number;
  totalLivingZonesCount: number;
  livingZonesChangeNote: string;
  redevOngoingCount: number;
  redevOngoingAreaHa: number;
  redevFastTrackCount: number;
  redevAvgDurationLabel: string;
  reconOngoingCount: number;
  reconTopDistrictsNote: string;
  reconAvgDurationLabel: string;
}

export interface DonationUpperFarFormula {
  formula: string;
  coeffRentalAndStrategic: string;
  coeffOtherBuilding: string;
  coeffCash: string;
  reference: string;
}

export interface HousingRedevDesignationRules {
  mandatory: { label: string; value: string }[];
  optionalNote: string;
  optional: { label: string; value: string; highlight?: boolean }[];
  smallHousingNote: string;
  smallHousingTiers: { area: string; maxBonus: string }[];
  consentSteps: { stage: string; requirement: string; note: string }[];
}

export interface HumanTown20Summary {
  transitionNote: string;
  blindSpotAreaSqKm: number;
  targetZonesBy2030: number;
  annualPaceNote: string;
  perZoneSupportLabel: string;
  totalSupportLabel: string;
  linkageNote: string;
  densitySpecialNote: string;
}

export interface OvercrowdedReconFarRow {
  zone: string;
  baseFar: string;
  allowableFar: string;
  upperFar: string;
  legalMaxFar: string;
}

export interface RedevCurrentFarCase {
  id: string;
  category: 'overlap' | 'upzone';
  title: string;
  condition: string;
  rawCalculated: string;
  appliedBaseFar: string;
  allowableFar: string;
  upperFar: string;
  legalMaxFar: string;
  note: string;
}

export interface FeasibilityGuidelineDetail {
  documentTitle: string;
  basisNote: string;
  landPriceTimingRules: {
    label: string;
    criterion: string;
  }[];
  historicalAvgComparison: {
    pdfBaseYear: string;
    pdfReconstructionAvg: number;
    pdfRedevelopmentAvg: number;
    activeBaseYear: string;
    activeReconstructionAvg: number;
    activeRedevelopmentAvg: number;
    reconstructionSampleDesc: string;
    redevelopmentSampleDesc: string;
  };
  ecoAndUpperFarRules: {
    title: string;
    detail: string;
  }[];
  overcrowdedReconFarTable: OvercrowdedReconFarRow[];
  overcrowdedReconFormula: {
    allowableTotalFormula: string;
    itemRateFormula: string;
    upperFarFormula3Type: string;
    upzoningContributionFormula: string;
    upzoningExample: string;
  };
  overcrowdedReconSpecialRules: string[];
  overcrowdedReconFootnotes: string[];
  redevOverlapCases: RedevCurrentFarCase[];
  redevUpzoningCapCases: RedevCurrentFarCase[];
  redevAdditionalNotes: string[];
  adminRules: {
    target: string;
    detachedHouseRule: string;
    promotionDistrictRule: string;
    effectiveDate: string;
    transitionalRule: string;
  };
}

export interface DongDetail {
  name: string;
  locationNote: string;
  demographicNote: string;
  housingTrait: string;
  majorPlans: string;
  physicalIssues: string;
  socialIssues: string;
}

export interface LivingZoneSection {
  summary: string;
  points: string[];
}

export interface LivingZoneData {
  id: string;
  regionId: RegionId;
  districtName: string;
  name: string;
  dongs: string[];
  areaSqKm: number;
  population: number;
  households: number;
  parcelsCount: number;
  buildingsCount: number;
  redevModes: string[];
  relatedHubIds: string[];
  agingRedevelopmentDirection: LivingZoneSection;
  infraTransitTasks: LivingZoneSection;
  futureEnvironmentHighlights: LivingZoneSection;
  dongDetails: DongDetail[];
  pdfPages: string;
}

export interface DistrictLivingZoneSummary {
  districtName: string;
  zoneCount: number;
  areaSqKm: number;
  population: number;
  households: number;
  managementFocus: string;
}

export interface RegionLivingZonePlan {
  regionId: RegionId;
  regionName: string;
  documentTitle: string;
  sourceSubtitle: string;
  totalDistricts: number;
  totalZones: number;
  totalDongs: number;
  totalAreaSqKm: number;
  totalPopulation: number;
  totalHouseholds: number;
  commonDirectionSummary: string;
  districtSummaries: DistrictLivingZoneSummary[];
  livingZones: LivingZoneData[];
}

