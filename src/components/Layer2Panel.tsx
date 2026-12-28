import React, { useMemo, useState } from 'react';
import {
  Building2,
  Calculator,
  CheckCircle2,
  Home,
  Info,
  Layers,
  MapPin,
  Sparkles,
  TrendingUp,
  AlertCircle,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react';
import {
  Layer2SubTab,
  ProjectType,
  RegionId,
} from '../types/planning';
import { HUB_MAP, HUBS } from '../data/hubs';
import { REGION_MAP, REGIONS } from '../data/regions';
import {
  ALLOWABLE_INCENTIVE_12_ITEMS,
  CALCULATOR_PRESETS,
  DONATION_UPPER_FAR_FORMULA,
  FEASIBILITY_GUIDELINE_DETAILS,
  HOUSING_202506_REVISION_HIGHLIGHTS,
  HOUSING_FAR_SYSTEM_TABLE,
  HOUSING_FEASIBILITY_BY_REGION,
  HOUSING_MACRO_STATS_2030,
  HOUSING_REDEV_DESIGNATION_RULES,
  HOUSING_REDEVELOPMENT_COMMON_RULES,
  SEOUL_AVG_LAND_PRICE_2025,
  SEOUL_RECONSTRUCTION_STATS_2030,
  SMALL_SCALE_IMPROVEMENT_HUMAN_TOWN,
  TARGET_14_COUNTS,
  UPZONING_PUBLIC_CONTRIBUTION_TABLE,
  URBAN_REDEVELOPMENT_BY_HUB,
  URBAN_REDEVELOPMENT_COMMON_RULES,
} from '../data/redevelopment';
import { calculateFeasibilityFactor } from '../utils/feasibilityCalc';

interface Layer2PanelProps {
  selectedRegionId: RegionId | 'all';
  selectedHubId: string | null;
  layer2Active: boolean;
  onEnableLayer2: () => void;
  onSelectRegion: (regionId: RegionId | 'all') => void;
  onSelectHub: (hubId: string) => void;
}

const TARGET_14_HUBS = HUBS.filter(
  (hub) => URBAN_REDEVELOPMENT_BY_HUB[hub.id]?.isTarget14
);

function parsePositiveOptionalNumber(raw: string): number | undefined {
  const cleaned = raw.replace(/,/g, '').trim();
  if (!cleaned) return undefined;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

function getAdvantageBadgeClass(level: '매우 유리' | '유리' | '제한적'): string {
  switch (level) {
    case '매우 유리':
      return 'bg-emerald-600 text-white border-emerald-600';
    case '유리':
      return 'bg-teal-50 text-teal-800 border-teal-200';
    case '제한적':
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export const Layer2Panel: React.FC<Layer2PanelProps> = ({
  selectedRegionId,
  selectedHubId,
  layer2Active,
  onEnableLayer2,
  onSelectRegion,
  onSelectHub,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<Layer2SubTab>('urban');
  const [guidelineSubTab, setGuidelineSubTab] = useState<'common' | 'recon' | 'redev'>('common');
  const [projectType, setProjectType] = useState<ProjectType>('reconstruction');
  const [landPriceRaw, setLandPriceRaw] = useState<string>('5500000');
  const [siteAreaRaw, setSiteAreaRaw] = useState<string>('');
  const [avgExclusiveRaw, setAvgExclusiveRaw] = useState<string>('');
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  const selectedHub = selectedHubId ? HUB_MAP[selectedHubId] ?? null : null;
  const selectedUrbanZone = selectedHubId
    ? URBAN_REDEVELOPMENT_BY_HUB[selectedHubId] ?? null
    : null;
  const selectedRegion =
    selectedRegionId !== 'all' ? REGION_MAP[selectedRegionId] ?? null : null;
  const selectedHousingFeasibility =
    selectedRegionId !== 'all'
      ? HOUSING_FEASIBILITY_BY_REGION[selectedRegionId]
      : null;

  const parsedLandPrice = useMemo(() => {
    const cleaned = landPriceRaw.replace(/,/g, '').trim();
    if (!cleaned) return Number.NaN;
    return Number(cleaned);
  }, [landPriceRaw]);

  const calcResult = useMemo(() => {
    return calculateFeasibilityFactor({
      projectType,
      landPricePerSqm: parsedLandPrice,
      siteAreaSqm:
        projectType === 'reconstruction'
          ? parsePositiveOptionalNumber(siteAreaRaw)
          : undefined,
      avgExclusiveAreaSqm:
        projectType === 'reconstruction'
          ? parsePositiveOptionalNumber(avgExclusiveRaw)
          : undefined,
    });
  }, [projectType, parsedLandPrice, siteAreaRaw, avgExclusiveRaw]);

  const sliderValue = useMemo(() => {
    if (!Number.isFinite(parsedLandPrice) || parsedLandPrice <= 0) {
      return 5500000;
    }
    return Math.min(16000000, Math.max(2000000, Math.round(parsedLandPrice / 100000) * 100000));
  }, [parsedLandPrice]);

  const handleLaunchRegionCalculator = (regionId: RegionId) => {
    const housing = HOUSING_FEASIBILITY_BY_REGION[regionId];
    const price =
      projectType === 'reconstruction'
        ? housing.representativePriceReconstruction
        : housing.representativePriceRedevelopment;
    setLandPriceRaw(String(price));
    setSiteAreaRaw('');
    setAvgExclusiveRaw('');
    const matchedPreset = CALCULATOR_PRESETS.find((p) => p.regionId === regionId);
    setActivePresetId(matchedPreset ? matchedPreset.id : null);
    setActiveSubTab('calculator');
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = CALCULATOR_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const price =
      projectType === 'reconstruction'
        ? preset.reconstructionPrice
        : preset.redevelopmentPrice;
    setLandPriceRaw(String(price));
    setActivePresetId(preset.id);
    if (projectType === 'reconstruction') {
      setSiteAreaRaw('');
      setAvgExclusiveRaw('');
    }
  };

  const handleSwitchProjectType = (nextType: ProjectType) => {
    setProjectType(nextType);
    if (activePresetId) {
      const preset = CALCULATOR_PRESETS.find((p) => p.id === activePresetId);
      if (preset) {
        const nextPrice =
          nextType === 'reconstruction'
            ? preset.reconstructionPrice
            : preset.redevelopmentPrice;
        setLandPriceRaw(String(nextPrice));
      }
    }
  };

  const subTabs: Array<{
    id: Layer2SubTab;
    label: string;
    shortLabel: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'urban',
      label: '도시정비형 재개발',
      shortLabel: '도시정비형',
      icon: <Building2 className="w-3.5 h-3.5" />,
    },
    {
      id: 'housing',
      label: '주거환경정비',
      shortLabel: '주거환경정비',
      icon: <Home className="w-3.5 h-3.5" />,
    },
    {
      id: 'calculator',
      label: '보정계수 계산기',
      shortLabel: '보정계수 계산기',
      icon: <Calculator className="w-3.5 h-3.5" />,
    },
  ];

  return (
    <div className="space-y-3.5" data-testid="layer2-panel">
      {/* Map Overlay Prompt when Layer 2 map toggle is OFF */}
      {!layer2Active && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/90 px-3 py-2 text-xs text-emerald-900">
          <div className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
            <span>
              지도에서 <strong>정비가능구역 14곳</strong> 에메랄드 오버레이가 꺼져 있습니다.
            </span>
          </div>
          <button
            type="button"
            onClick={onEnableLayer2}
            className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700 transition-colors cursor-pointer"
          >
            지도에 Layer 2 켜기
          </button>
        </div>
      )}

      {/* Accessible 3-Sub-Tab Selector */}
      <div
        role="tablist"
        aria-label="Layer 2 정비사업 룰 및 사업성 분석 탭"
        className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1 border border-slate-200"
      >
        {subTabs.map((tab) => {
          const isSelected = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`l2-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`l2-panel-${tab.id}`}
              onClick={() => setActiveSubTab(tab.id)}
              className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-[11.5px] font-semibold transition-all cursor-pointer ${
                isSelected
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-white hover:text-slate-900'
              }`}
            >
              {tab.icon}
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: 도시정비형 재개발 */}
      {activeSubTab === 'urban' && (
        <div
          id="l2-panel-urban"
          role="tabpanel"
          aria-labelledby="l2-tab-urban"
          className="space-y-3.5"
        >
          {/* Selected Hub Urban Redevelopment Status Card */}
          {selectedHub && selectedUrbanZone ? (
            <div className="rounded-lg border border-emerald-200 bg-white p-3.5 shadow-2xs space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-slate-500">
                      {selectedHub.tierLabel}
                    </span>
                    {selectedUrbanZone.isTarget14 ? (
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                        <CheckCircle2 className="w-3 h-3" />
                        정비가능구역 14곳
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded bg-slate-100 border border-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                        정비가능구역 외 중심지
                      </span>
                    )}
                    {selectedUrbanZone.isNew202511 && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white font-mono-num">
                        <Sparkles className="w-2.5 h-2.5" />
                        2025.11 NEW
                      </span>
                    )}
                  </div>
                  <h4 className="mt-1 text-sm font-bold text-slate-900">
                    {selectedHub.name} · {selectedUrbanZone.designationStatusLabel}
                  </h4>
                </div>
              </div>

              {/* Aging & Parcel KPI Strip when available */}
              {(selectedUrbanZone.agingRate2025 !== undefined ||
                selectedUrbanZone.avgParcelSizeSqm !== undefined) && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {selectedUrbanZone.agingRate2025 !== undefined && (
                    <div className="rounded-md bg-slate-50 border border-slate-200/80 px-2.5 py-2">
                      <div className="text-[10px] font-medium text-slate-500">
                        30년+ 노후도 추이
                      </div>
                      <div className="mt-0.5 text-xs font-bold text-slate-900 font-mono-num">
                        {selectedUrbanZone.agingRate2025} →{' '}
                        <span className="text-emerald-700">
                          {selectedUrbanZone.agingRate2035}
                        </span>
                      </div>
                    </div>
                  )}
                  {selectedUrbanZone.avgParcelSizeSqm !== undefined && (
                    <div className="rounded-md bg-slate-50 border border-slate-200/80 px-2.5 py-2">
                      <div className="text-[10px] font-medium text-slate-500">
                        평균 필지규모
                      </div>
                      <div className="mt-0.5 text-xs font-bold text-slate-900 font-mono-num">
                        {selectedUrbanZone.avgParcelSizeSqm.toLocaleString('ko-KR')}㎡
                      </div>
                    </div>
                  )}
                  <div className="col-span-2 sm:col-span-1 rounded-md bg-slate-50 border border-slate-200/80 px-2.5 py-2">
                    <div className="text-[10px] font-medium text-slate-500">
                      핵심 정비대상
                    </div>
                    <div className="mt-0.5 text-[11px] font-semibold text-slate-800 leading-snug">
                      {selectedUrbanZone.zoneFocus}
                    </div>
                  </div>
                </div>
              )}

              {/* FAR & Non-target / Incentives */}
              <div className="rounded-md bg-emerald-50/70 border border-emerald-200/80 px-3 py-2 text-xs text-slate-800">
                <div className="text-[10.5px] font-bold text-emerald-800 mb-0.5">
                  용적률·개발밀도 포인트
                </div>
                <p className="leading-relaxed">{selectedUrbanZone.farHighlight}</p>
              </div>

              {selectedUrbanZone.nonTargetReason && (
                <div className="rounded-md bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-700">
                  <div className="text-[10.5px] font-bold text-slate-700 mb-0.5">
                    미포함 사유 및 대체 정비수단
                  </div>
                  <p className="leading-relaxed">{selectedUrbanZone.nonTargetReason}</p>
                </div>
              )}

              {selectedUrbanZone.incentiveHighlights.length > 0 && (
                <div>
                  <div className="text-[11px] font-bold text-slate-700 mb-1.5">
                    주요 적용 인센티브·특례
                  </div>
                  <ul className="space-y-1">
                    {selectedUrbanZone.incentiveHighlights.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-1.5 text-xs text-slate-700 leading-relaxed"
                      >
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="rounded-md bg-slate-900 text-slate-100 px-3 py-2.5 text-xs leading-relaxed">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 mb-0.5">
                  Analyst Note
                </div>
                {selectedUrbanZone.investorNote}
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 text-xs text-slate-700 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-emerald-900">
                  도시정비형 재개발 정비가능구역 {TARGET_14_COUNTS.total}곳 지정
                </span>
                <span className="font-mono-num text-[11px] font-semibold text-emerald-700">
                  도심 {TARGET_14_COUNTS.dosim} · 광역 {TARGET_14_COUNTS.gwangyeok} · 지역{' '}
                  {TARGET_14_COUNTS.jiyeok}
                </span>
              </div>
              <p className="leading-relaxed text-slate-600">
                지도에서 중심지를 클릭하거나 아래 14개 정비가능구역 중 한 곳을 선택하면
                노후도 추이, 필지 규모, 용적률·인센티브 적용 포인트를 확인할 수 있습니다.
              </p>
            </div>
          )}

          {/* 14개 정비가능구역 빠른 선택 칩 */}
          <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h5 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                정비가능구역 14곳 빠른 선택
              </h5>
              <span className="text-[10.5px] font-semibold text-emerald-700">
                NEW = 2025.11 신규 3곳
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {TARGET_14_HUBS.map((hub) => {
                const zone = URBAN_REDEVELOPMENT_BY_HUB[hub.id];
                const isSelected = selectedHubId === hub.id;
                return (
                  <button
                    key={hub.id}
                    type="button"
                    onClick={() => onSelectHub(hub.id)}
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-600 text-white border-emerald-700 shadow-2xs'
                        : zone?.isNew202511
                          ? 'bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50'
                    }`}
                  >
                    <span>{hub.name}</span>
                    {zone?.isNew202511 && (
                      <span
                        className={`rounded px-1 py-px text-[9px] font-bold font-mono-num ${
                          isSelected
                            ? 'bg-white text-emerald-700'
                            : 'bg-emerald-600 text-white'
                        }`}
                      >
                        NEW
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 구역지정 요건 (4-item Grid) */}
          <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h5 className="text-xs font-bold text-slate-900">
                도시정비형 재개발 구역지정 핵심 요건
              </h5>
              <span className="text-[10px] font-mono-num text-slate-500">
                2026.2 개정판 기준
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {URBAN_REDEVELOPMENT_COMMON_RULES.designationRequirements.map((req) => (
                <div
                  key={req.label}
                  className="rounded-md bg-slate-50 border border-slate-200/80 p-2.5"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10.5px] font-semibold text-slate-500 break-keep">
                      {req.label}
                    </span>
                    <span className="text-xs font-bold text-emerald-700 font-mono-num break-keep leading-snug">
                      {req.value}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-600 leading-snug break-keep">
                    {req.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 최신 용적률 체계 테이블 */}
          <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-2">
            <h5 className="text-xs font-bold text-slate-900">
              최신 용적률 체계 (상업·준주거·준공업)
            </h5>
            <div className="overflow-x-auto">
              <table className="w-full table-fixed text-left border-collapse text-[11px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[10.5px] font-semibold text-slate-600">
                    <th className="w-[35%] py-1.5 px-1.5">용도지역</th>
                    <th className="w-[20%] py-1.5 px-1 text-right">기준</th>
                    <th className="w-[23%] py-1.5 px-1 text-right">허용</th>
                    <th className="w-[22%] py-1.5 px-1 text-right">상한</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {URBAN_REDEVELOPMENT_COMMON_RULES.farTable.map((row) => (
                    <tr key={row.zoneType} className="align-top">
                      <td className="py-2 px-1.5">
                        <div className="font-bold text-slate-900 break-keep leading-snug">
                          {row.zoneType}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5 leading-snug break-keep">
                          {row.note}
                        </div>
                      </td>
                      <td className="py-2 px-1 text-right font-mono-num font-semibold text-slate-700 break-keep leading-tight text-[10.5px]">
                        {row.baseFar}
                      </td>
                      <td className="py-2 px-1 text-right font-mono-num font-bold text-emerald-700 break-keep leading-tight text-[10.5px]">
                        {row.allowableFar}
                      </td>
                      <td className="py-2 px-1 text-right font-mono-num text-[10.5px] text-slate-600 break-keep leading-tight">
                        {row.upperFar}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 2025.11~2026.1 주요 인센티브 변화 (7건) */}
          <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h5 className="text-xs font-bold text-slate-900">
                2025.11~2026.1 주요 인센티브·규제 완화
              </h5>
              <span className="text-[10px] font-mono-num text-emerald-700 font-semibold">
                총 {URBAN_REDEVELOPMENT_COMMON_RULES.incentiveChanges.length}개 항목
              </span>
            </div>
            <div className="space-y-2">
              {URBAN_REDEVELOPMENT_COMMON_RULES.incentiveChanges.map((inc) => (
                <div
                  key={inc.id}
                  className="rounded-md border border-slate-200/80 bg-slate-50/70 p-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-900">
                        {inc.title}
                      </span>
                      <span className="rounded bg-emerald-100 px-1.5 py-px text-[9.5px] font-semibold text-emerald-800">
                        {inc.revisionTag}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-700 font-mono-num">
                      {inc.benefit}
                    </span>
                  </div>
                  <p className="mt-1 text-[11.5px] text-slate-600 leading-relaxed">
                    {inc.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 주거환경정비 */}
      {activeSubTab === 'housing' && (
        <div
          id="l2-panel-housing"
          role="tabpanel"
          aria-labelledby="l2-tab-housing"
          className="space-y-3.5"
        >
          {/* Quick 5-Region Switcher */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSelectRegion('all')}
              className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                selectedRegionId === 'all'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              5대 권역 비교
            </button>
            {REGIONS.map((region) => {
              const isSelected = selectedRegionId === region.id;
              return (
                <button
                  key={region.id}
                  type="button"
                  onClick={() => onSelectRegion(region.id)}
                  className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/60'
                  }`}
                >
                  {region.name}
                </button>
              );
            })}
          </div>

          {/* Selected Region Feasibility Card OR 5-Region Comparison */}
          {selectedRegion && selectedHousingFeasibility ? (
            <div className="rounded-lg border border-emerald-200 bg-white p-3.5 shadow-2xs space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="text-[10.5px] font-semibold text-slate-500">
                    주거환경정비사업 · 권역별 사업성 보정계수 유불리
                  </div>
                  <h4 className="mt-0.5 text-sm font-bold text-slate-900">
                    {selectedRegion.name} ({selectedRegion.districts.join('·')})
                  </h4>
                </div>
                <span
                  className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-bold ${getAdvantageBadgeClass(
                    selectedHousingFeasibility.advantageLevel
                  )}`}
                >
                  보정계수 {selectedHousingFeasibility.advantageLevel}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-md bg-emerald-50/70 border border-emerald-200/80 px-2.5 py-2">
                  <div className="text-[10px] font-medium text-emerald-800">
                    예상 보정계수 범위
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-emerald-700 font-mono-num">
                    {selectedHousingFeasibility.estimatedFactorRange}
                  </div>
                </div>
                <div className="rounded-md bg-slate-50 border border-slate-200/80 px-2.5 py-2">
                  <div className="text-[10px] font-medium text-slate-500">
                    서울 평균 대비 지가
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-slate-900">
                    {selectedHousingFeasibility.relativePriceLabel}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-2">
                  <div className="text-[10.5px] font-medium text-slate-500">
                    2030 신규 재건축 대상
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-slate-900 font-mono-num">
                    {selectedHousingFeasibility.reconstruction2030Count}개소
                  </div>
                </div>
                <div className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-2">
                  <div className="text-[10.5px] font-medium text-slate-500">
                    기존 대상 중 과밀단지
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-emerald-700 font-mono-num">
                    {selectedHousingFeasibility.overcrowdedCount}/
                    {selectedHousingFeasibility.existingEligibleCount}개소 (
                    {selectedHousingFeasibility.overcrowdedRatioPct}%)
                  </div>
                </div>
              </div>
              <div className="rounded-md border border-slate-200/80 bg-white px-2.5 py-1.5 text-[11px] text-slate-600 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 border-b border-slate-100 pb-1">
                  <span className="font-semibold text-slate-800">권역 주거지 규모 (표 34·35)</span>
                  <span className="font-mono-num font-bold text-slate-900">
                    주거지 {selectedHousingFeasibility.residentialAreaSqKm}㎢ · 주거생활권{' '}
                    {selectedHousingFeasibility.livingZonesCount}개
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-slate-800">자치구 과밀 분포:</span>{' '}
                  {selectedHousingFeasibility.overcrowdedHighlights}
                </div>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed">
                {selectedHousingFeasibility.summary}
              </p>

              <ul className="space-y-1">
                {selectedHousingFeasibility.keyDrivers.map((driver, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-1.5 text-xs text-slate-700 leading-relaxed"
                  >
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                    <span>{driver}</span>
                  </li>
                ))}
              </ul>

              <div className="rounded-md bg-amber-50/70 border border-amber-200/80 px-3 py-2 text-[11.5px] text-amber-950 leading-relaxed">
                <strong className="font-semibold">체크포인트:</strong>{' '}
                {selectedHousingFeasibility.cautionNote}
              </div>

              <button
                type="button"
                onClick={() => handleLaunchRegionCalculator(selectedRegion.id)}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                <Calculator className="w-3.5 h-3.5" />
                이 권역 기준가로 계산기 실행
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="rounded-lg border border-slate-200 bg-white p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-bold text-slate-900">
                  5대 권역별 사업성 보정계수 유불리 비교
                </h4>
                <span className="text-[10.5px] text-slate-500">
                  권역 클릭 시 상세 분석
                </span>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold text-slate-600">
                  <span>서울시 2030 재건축·과밀단지 총괄 (표 76·77)</span>
                  <span className="font-mono-num text-emerald-700">
                    과밀비율 {SEOUL_RECONSTRUCTION_STATS_2030.totalOvercrowdedRatioPct}%
                  </span>
                </div>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5 text-[11px]">
                  <div className="rounded border border-slate-200 bg-white px-2 py-1.5">
                    <div className="text-[10px] text-slate-500">2030 신규 재건축 대상</div>
                    <div className="font-bold text-slate-900 font-mono-num">
                      {SEOUL_RECONSTRUCTION_STATS_2030.totalNew2030Count}개소 (
                      {SEOUL_RECONSTRUCTION_STATS_2030.totalNew2030AreaSqKm}㎢)
                    </div>
                  </div>
                  <div className="rounded border border-slate-200 bg-white px-2 py-1.5">
                    <div className="text-[10px] text-slate-500">기존 대상 중 과밀단지</div>
                    <div className="font-bold text-emerald-700 font-mono-num">
                      {SEOUL_RECONSTRUCTION_STATS_2030.totalOvercrowdedCount}/
                      {SEOUL_RECONSTRUCTION_STATS_2030.totalExistingEligibleCount} (
                      {SEOUL_RECONSTRUCTION_STATS_2030.totalOvercrowdedRatioPct}%)
                    </div>
                  </div>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[10.5px] text-slate-600 font-mono-num">
                  <span>
                    강북 {SEOUL_RECONSTRUCTION_STATS_2030.northOfHanOvercrowded} vs 강남{' '}
                    {SEOUL_RECONSTRUCTION_STATS_2030.southOfHanOvercrowded}
                  </span>
                  <span className="text-slate-500">
                    {SEOUL_RECONSTRUCTION_STATS_2030.remodelingOvercrowdedNote}
                  </span>
                </div>
                <div className="mt-2 pt-2 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[10.5px]">
                  <div className="rounded border border-slate-200 bg-white px-2 py-1.5">
                    <div className="text-[10px] text-slate-500">서울 주거지 · 생활권</div>
                    <div className="font-bold text-slate-900 font-mono-num">
                      {HOUSING_MACRO_STATS_2030.totalResidentialAreaSqKm}㎢ ·{' '}
                      {HOUSING_MACRO_STATS_2030.totalLivingZonesCount}개
                    </div>
                    <div className="text-[9.5px] text-slate-500">
                      {HOUSING_MACRO_STATS_2030.livingZonesChangeNote}
                    </div>
                  </div>
                  <div className="rounded border border-slate-200 bg-white px-2 py-1.5">
                    <div className="text-[10px] text-slate-500">주택재개발 추진</div>
                    <div className="font-bold text-slate-900 font-mono-num">
                      {HOUSING_MACRO_STATS_2030.redevOngoingCount}개소 (
                      {HOUSING_MACRO_STATS_2030.redevOngoingAreaHa}ha)
                    </div>
                    <div className="text-[9.5px] text-slate-500 font-mono-num">
                      신통 {HOUSING_MACRO_STATS_2030.redevFastTrackCount} · 평균{' '}
                      {HOUSING_MACRO_STATS_2030.redevAvgDurationLabel}
                    </div>
                  </div>
                  <div className="rounded border border-slate-200 bg-white px-2 py-1.5">
                    <div className="text-[10px] text-slate-500">공동주택 재건축 추진</div>
                    <div className="font-bold text-slate-900 font-mono-num">
                      {HOUSING_MACRO_STATS_2030.reconOngoingCount}개소 (평균 13년 3개월)
                    </div>
                    <div className="text-[9.5px] text-slate-500">
                      {HOUSING_MACRO_STATS_2030.reconTopDistrictsNote}
                    </div>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                {REGIONS.map((region) => {
                  const f = HOUSING_FEASIBILITY_BY_REGION[region.id];
                  return (
                    <button
                      key={region.id}
                      type="button"
                      onClick={() => onSelectRegion(region.id)}
                      className="w-full text-left rounded-md border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/30 p-2.5 transition-colors cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            {region.name}
                          </span>
                          <span
                            className={`rounded border px-1.5 py-px text-[10px] font-bold ${getAdvantageBadgeClass(
                              f.advantageLevel
                            )}`}
                          >
                            {f.advantageLevel}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-emerald-700 font-mono-num">
                          계수 {f.estimatedFactorRange}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-slate-600">
                        <span className="truncate">{f.relativePriceLabel}</span>
                        <span className="text-emerald-700 font-semibold shrink-0">
                          상세보기 →
                        </span>
                      </div>
                      <div className="mt-1 text-[10.5px] text-slate-500 font-mono-num">
                        주거지 {f.residentialAreaSqKm}㎢({f.livingZonesCount}생활권) · 2030 신규{' '}
                        {f.reconstruction2030Count}개소 · 과밀 {f.overcrowdedCount}/
                        {f.existingEligibleCount} ({f.overcrowdedRatioPct}%)
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 주거환경정비사업 핵심 룰 4개 카드 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h5 className="text-xs font-bold text-slate-900">
                2030 주거환경정비사업 핵심 룰 (2025.6 변경 고시 반영)
              </h5>
            </div>
            <div className="space-y-2.5">
              {HOUSING_REDEVELOPMENT_COMMON_RULES.map((rule) => (
                <div
                  key={rule.id}
                  className="rounded-lg border border-slate-200 bg-white p-3 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <h6 className="text-xs font-bold text-slate-900">{rule.title}</h6>
                    <span className="rounded bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                      {rule.badge}
                    </span>
                  </div>
                  <div className="rounded bg-slate-50 border border-slate-200/80 px-2.5 py-1.5 text-[11px] font-mono-num font-semibold text-slate-800">
                    {rule.formulaOrMetric}
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {rule.summary}
                  </p>
                  <ul className="space-y-1 pt-0.5">
                    {rule.details.map((detail, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-1.5 text-[11.5px] text-slate-600 leading-snug"
                      >
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* 2025.6.26 변경 고시(제348호) 핵심 개정 5선 */}
          <div className="rounded-lg border border-emerald-200 bg-white overflow-hidden">
            <div className="border-b border-emerald-100 bg-emerald-50/70 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-slate-900">
                2025.6.26 변경 고시(제348호) 핵심 개정 5선
              </h4>
              <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-100 px-1.5 py-0.5 rounded font-mono-num">
                고시 제348호
              </span>
            </div>
            <div className="divide-y divide-slate-100">
              {HOUSING_202506_REVISION_HIGHLIGHTS.map((item, idx) => (
                <div key={item.id} className="px-3.5 py-2.5 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-bold text-slate-900 leading-snug">
                      <span className="text-emerald-700 font-mono-num mr-1">
                        0{idx + 1}.
                      </span>
                      {item.title}
                    </div>
                    <span className="shrink-0 text-[10px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                      {item.badge}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-slate-600 leading-relaxed">
                    {item.summary}
                  </p>
                  {item.formulaOrExample && (
                    <div className="rounded bg-slate-50 border border-slate-200/80 px-2 py-1 text-[10.5px] font-medium text-slate-700 font-mono-num">
                      {item.formulaOrExample}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 주거지역 용적률 체계 & 종상향 공공기여율 기준 */}
          <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 bg-slate-50 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-slate-900">
                주거지역 용적률 체계 & 종상향 공공기여율 기준
              </h4>
              <span className="text-[10px] text-slate-500 font-mono-num">
                2030 본보고서
              </span>
            </div>
            <div className="p-3 space-y-3">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <th className="py-1.5 px-1.5 font-semibold">용도지역</th>
                      <th className="py-1.5 px-1 font-semibold text-right">기준</th>
                      <th className="py-1.5 px-1 font-semibold text-right">허용</th>
                      <th className="py-1.5 px-1 font-semibold text-right">상한</th>
                      <th className="py-1.5 px-1 font-semibold text-right">법상</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {HOUSING_FAR_SYSTEM_TABLE.map((row) => (
                      <tr key={row.zone} className="align-top">
                        <td className="py-1.5 px-1.5">
                          <div className="font-semibold text-slate-900">{row.zone}</div>
                          <div className="text-[10px] text-slate-500 leading-tight mt-0.5">
                            {row.note}
                          </div>
                        </td>
                        <td className="py-1.5 px-1 text-right font-mono-num text-slate-700 whitespace-nowrap">
                          {row.baseFar}
                        </td>
                        <td className="py-1.5 px-1 text-right font-mono-num font-semibold text-emerald-700 whitespace-nowrap">
                          {row.allowableFar}
                        </td>
                        <td className="py-1.5 px-1 text-right font-mono-num text-slate-700 whitespace-nowrap">
                          {row.upperFar}
                        </td>
                        <td className="py-1.5 px-1 text-right font-mono-num font-bold text-slate-900 whitespace-nowrap">
                          {row.legalUpperFar}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-slate-200 pt-2.5">
                <div className="text-[11px] font-bold text-slate-800 mb-1.5">
                  용도지역 상향 공공기여율 & 기부채납 계수
                </div>
                <div className="space-y-1.5">
                  {UPZONING_PUBLIC_CONTRIBUTION_TABLE.map((row) => (
                    <div
                      key={row.step}
                      className="flex items-start justify-between gap-2 rounded border border-slate-200/80 bg-slate-50/70 px-2.5 py-1.5 text-[11px]"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900">{row.step}</div>
                        <div className="text-[10.5px] text-slate-600 leading-snug">
                          {row.changeNote}
                        </div>
                      </div>
                      <span className="shrink-0 font-bold text-emerald-700 font-mono-num whitespace-nowrap">
                        {row.rate}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-2 rounded-md border border-emerald-200/80 bg-emerald-50/50 px-2.5 py-2 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold text-emerald-950">
                    <span>기부채납 상한용적률 산식</span>
                    <span className="text-[9.5px] font-medium text-emerald-700 font-mono-num">
                      p.171 · p.263
                    </span>
                  </div>
                  <div className="rounded bg-white/90 border border-emerald-200/70 px-2 py-1.5 text-[10.5px] font-mono-num font-semibold text-slate-900 leading-relaxed break-words">
                    {DONATION_UPPER_FAR_FORMULA.formula}
                  </div>
                  <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 text-[10px] text-slate-700 font-mono-num">
                    <span>· {DONATION_UPPER_FAR_FORMULA.coeffRentalAndStrategic}</span>
                    <span>· {DONATION_UPPER_FAR_FORMULA.coeffOtherBuilding}</span>
                    <span>· {DONATION_UPPER_FAR_FORMULA.coeffCash}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 허용용적률 인센티브 12개 항목표 */}
          <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 bg-slate-50 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-slate-900">
                허용용적률 인센티브 12개 항목표
              </h4>
              <span className="text-[10px] text-slate-500 font-mono-num">
                4대 분야 · 12개 항목
              </span>
            </div>
            <div className="p-3 space-y-2.5">
              {(['보행중심', '세대맞춤형', '환경친화·안전', '기타'] as const).map(
                (cat) => {
                  const items = ALLOWABLE_INCENTIVE_12_ITEMS.filter(
                    (it) => it.category === cat
                  );
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="text-[10.5px] font-bold text-slate-700 flex items-center justify-between">
                        <span>{cat}</span>
                        <span className="text-slate-400 font-mono-num">
                          {items.length}개 항목
                        </span>
                      </div>
                      <div className="grid grid-cols-1 gap-1">
                        {items.map((it) => (
                          <div
                            key={it.name}
                            className="flex items-start justify-between gap-2 rounded border border-slate-100 bg-slate-50/60 px-2.5 py-1.5 text-[11px]"
                          >
                            <div className="min-w-0">
                              <span className="font-semibold text-slate-900">
                                {it.name}
                              </span>
                              <span className="text-[10.5px] text-slate-500 ml-1.5">
                                {it.detail}
                              </span>
                            </div>
                            <span className="shrink-0 font-bold text-emerald-700 font-mono-num whitespace-nowrap">
                              {it.baseBonus}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>

          {/* 주택정비형 재개발 구역지정·소형주택 완화 & 소규모정비형(휴먼타운 2.0) */}
          <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div className="border-b border-slate-200 bg-slate-50 px-3.5 py-2.5 flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-slate-900">
                주택재개발 구역지정·소형주택 완화 & 휴먼타운 2.0
              </h4>
              <span className="text-[10px] text-slate-500 font-mono-num shrink-0">
                표 56·70 · p.211·340
              </span>
            </div>
            <div className="p-3 space-y-3">
              {/* A. 주택정비형 재개발 구역지정 요건 (표 70) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-900">
                    A. 주택정비형 재개발 구역지정 요건 (표 70)
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-700">
                    필수 2 + 선택 1↑
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {HOUSING_REDEV_DESIGNATION_RULES.mandatory.map((m) => (
                    <div
                      key={m.label}
                      className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5"
                    >
                      <div className="text-[10px] text-slate-500">필수 · {m.label}</div>
                      <div className="text-[11.5px] font-bold text-slate-900 font-mono-num">
                        {m.value}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="text-[10px] text-slate-500">
                  {HOUSING_REDEV_DESIGNATION_RULES.optionalNote}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {HOUSING_REDEV_DESIGNATION_RULES.optional.map((opt) => (
                    <div
                      key={opt.label}
                      className={`rounded border px-2 py-1.5 ${
                        opt.highlight
                          ? 'border-emerald-300 bg-emerald-50/70'
                          : 'border-slate-200/80 bg-white'
                      }`}
                    >
                      <div className="text-[10px] text-slate-600">{opt.label}</div>
                      <div
                        className={`text-[11px] font-bold font-mono-num ${
                          opt.highlight ? 'text-emerald-800' : 'text-slate-900'
                        }`}
                      >
                        {opt.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 소형주택 기준용적률 완화 세분화 (표 56) & 동의율 절차 (p.211) */}
              <div className="border-t border-slate-200 pt-2.5 space-y-2">
                <div className="space-y-1">
                  <div className="text-[11px] font-bold text-slate-900">
                    소형주택 기준용적률 완화 세분화 (표 56)
                  </div>
                  <div className="text-[10.5px] text-slate-600">
                    {HOUSING_REDEV_DESIGNATION_RULES.smallHousingNote}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {HOUSING_REDEV_DESIGNATION_RULES.smallHousingTiers.map((tier) => (
                      <div
                        key={tier.area}
                        className="rounded border border-slate-200 bg-slate-50/70 px-2 py-1.5 text-center"
                      >
                        <div className="text-[10px] text-slate-600">{tier.area}</div>
                        <div className="text-[11.5px] font-bold text-emerald-700 font-mono-num">
                          {tier.maxBonus}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-bold text-slate-900">
                    동의율 & 추진 절차 요약 (p.211)
                  </div>
                  <div className="space-y-1">
                    {HOUSING_REDEV_DESIGNATION_RULES.consentSteps.map((cs) => (
                      <div
                        key={cs.stage}
                        className="flex items-center justify-between gap-2 rounded border border-slate-200/80 bg-slate-50/60 px-2.5 py-1.5 text-[11px]"
                      >
                        <div className="min-w-0">
                          <span className="font-semibold text-slate-900">{cs.stage}</span>
                          <span className="text-[10px] text-slate-500 ml-1.5">{cs.note}</span>
                        </div>
                        <span className="shrink-0 font-bold text-slate-900 font-mono-num whitespace-nowrap">
                          {cs.requirement}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* B. 소규모정비형 주거환경개선사업 — 휴먼타운 2.0 (p.340~375) */}
              <div className="border-t border-slate-200 pt-2.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-900">
                    B. 소규모정비형 주거환경개선 · 휴먼타운 2.0
                  </span>
                  <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[9.5px] font-bold text-white font-mono-num shrink-0">
                    저층주거 전환
                  </span>
                </div>
                <p className="text-[11px] text-slate-700 leading-relaxed">
                  {SMALL_SCALE_IMPROVEMENT_HUMAN_TOWN.transitionNote}
                </p>
                <div className="grid grid-cols-3 gap-1.5">
                  <div className="rounded border border-slate-200 bg-slate-50 px-2 py-1.5">
                    <div className="text-[10px] text-slate-500">정비 사각지대</div>
                    <div className="text-[11.5px] font-bold text-slate-900 font-mono-num">
                      {SMALL_SCALE_IMPROVEMENT_HUMAN_TOWN.blindSpotAreaSqKm}㎢
                    </div>
                  </div>
                  <div className="rounded border border-slate-200 bg-slate-50 px-2 py-1.5">
                    <div className="text-[10px] text-slate-500">2030 신규 목표</div>
                    <div className="text-[11.5px] font-bold text-emerald-700 font-mono-num">
                      {SMALL_SCALE_IMPROVEMENT_HUMAN_TOWN.targetZonesBy2030}개 구역
                    </div>
                  </div>
                  <div className="rounded border border-slate-200 bg-slate-50 px-2 py-1.5">
                    <div className="text-[10px] text-slate-500">공공지원 규모</div>
                    <div className="text-[11.5px] font-bold text-slate-900 font-mono-num">
                      총 3,000억
                    </div>
                  </div>
                </div>
                <div className="rounded border border-emerald-200/80 bg-emerald-50/50 px-2.5 py-1.5 text-[10.5px] text-emerald-950 leading-relaxed">
                  <div>
                    · {SMALL_SCALE_IMPROVEMENT_HUMAN_TOWN.annualPaceNote} ·{' '}
                    {SMALL_SCALE_IMPROVEMENT_HUMAN_TOWN.perZoneSupportLabel} (
                    {SMALL_SCALE_IMPROVEMENT_HUMAN_TOWN.linkageNote})
                  </div>
                  <div className="font-semibold">
                    · {SMALL_SCALE_IMPROVEMENT_HUMAN_TOWN.densitySpecialNote}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 9. 정비사업 사업성 개선방안 세부기준 (서울시 방침) */}
          <div
            data-testid="feasibility-guideline-card"
            className="rounded-lg border border-emerald-200 bg-white overflow-hidden"
          >
            <div className="px-3.5 py-2.5 bg-emerald-50/70 border-b border-emerald-200/80 flex items-start justify-between gap-2">
              <div>
                <div className="text-[11.5px] font-bold text-emerald-950">
                  {FEASIBILITY_GUIDELINE_DETAILS.documentTitle}
                </div>
                <p className="text-[10.5px] text-emerald-800/90 mt-0.5 leading-snug">
                  {FEASIBILITY_GUIDELINE_DETAILS.basisNote}
                </p>
              </div>
              <span className="shrink-0 text-[10px] font-mono-num font-bold text-emerald-800 bg-white border border-emerald-200 rounded px-1.5 py-0.5">
                세부기준 p.1~9
              </span>
            </div>

            {/* 3 Sub-tabs */}
            <div
              role="tablist"
              aria-label="사업성 개선방안 세부기준 구분"
              className="grid grid-cols-3 border-b border-slate-200 bg-slate-50"
            >
              {(
                [
                  { id: 'common', label: '공통·행정사항', testId: 'guideline-tab-common' },
                  { id: 'recon', label: '재건축 과밀단지', testId: 'guideline-tab-recon' },
                  { id: 'redev', label: '재개발 중복·종상향', testId: 'guideline-tab-redev' },
                ] as const
              ).map((tab) => {
                const isActive = guidelineSubTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    data-testid={tab.testId}
                    onClick={() => setGuidelineSubTab(tab.id)}
                    className={`py-2 px-2 text-[11px] font-semibold transition-colors border-b-2 ${
                      isActive
                        ? 'border-emerald-600 bg-white text-emerald-900'
                        : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="p-3.5 space-y-3">
              {guidelineSubTab === 'common' && (
                <div data-testid="guideline-panel-common" className="space-y-3">
                  {/* 공시지가 기준시점 3원칙 */}
                  <div>
                    <div className="text-[11px] font-bold text-slate-800 mb-1.5">
                      공시지가 적용 기준시점 (면적 가중평균)
                    </div>
                    <div className="space-y-1.5">
                      {FEASIBILITY_GUIDELINE_DETAILS.landPriceTimingRules.map((item) => (
                        <div
                          key={item.label}
                          className="rounded border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-[11px]"
                        >
                          <div className="font-semibold text-slate-900">{item.label}</div>
                          <div className="text-slate-600 leading-relaxed mt-0.5">
                            {item.criterion}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 친환경 보정계수 & 상한용적률 산정 원칙 */}
                  <div>
                    <div className="text-[11px] font-bold text-slate-800 mb-1.5">
                      친환경 인센티브 보정계수 및 상한용적률 산정 기준
                    </div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {FEASIBILITY_GUIDELINE_DETAILS.ecoAndUpperFarRules.map((rule) => (
                        <div
                          key={rule.title}
                          className="rounded border border-emerald-200/70 bg-emerald-50/30 px-2.5 py-1.5 text-[11px]"
                        >
                          <div className="font-semibold text-emerald-950">{rule.title}</div>
                          <div className="text-slate-700 leading-relaxed mt-0.5">
                            {rule.detail}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 2023 원문 기준 vs 현행 2025 공고 평균 공시지가 비교 */}
                  <div className="rounded border border-slate-200 bg-slate-50/80 p-2.5 space-y-1.5">
                    <div className="text-[11px] font-bold text-slate-800">
                      서울시 평균 공시지가 기준 비교 (표준지공시지가 면적 가중평균)
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                      <div className="rounded bg-white border border-slate-200 px-2.5 py-1.5">
                        <div className="text-slate-500">
                          {FEASIBILITY_GUIDELINE_DETAILS.historicalAvgComparison.pdfBaseYear}
                        </div>
                        <div className="font-mono-num text-slate-800 font-semibold mt-0.5">
                          재건축{' '}
                          {FEASIBILITY_GUIDELINE_DETAILS.historicalAvgComparison.pdfReconstructionAvg.toLocaleString(
                            'ko-KR'
                          )}
                          원/㎡
                        </div>
                        <div className="font-mono-num text-slate-800 font-semibold">
                          재개발{' '}
                          {FEASIBILITY_GUIDELINE_DETAILS.historicalAvgComparison.pdfRedevelopmentAvg.toLocaleString(
                            'ko-KR'
                          )}
                          원/㎡
                        </div>
                      </div>
                      <div className="rounded bg-emerald-50/60 border border-emerald-200 px-2.5 py-1.5">
                        <div className="text-emerald-800 font-semibold">
                          {FEASIBILITY_GUIDELINE_DETAILS.historicalAvgComparison.activeBaseYear}
                        </div>
                        <div className="font-mono-num text-emerald-950 font-bold mt-0.5">
                          재건축{' '}
                          {FEASIBILITY_GUIDELINE_DETAILS.historicalAvgComparison.activeReconstructionAvg.toLocaleString(
                            'ko-KR'
                          )}
                          원/㎡
                        </div>
                        <div className="font-mono-num text-emerald-950 font-bold">
                          재개발{' '}
                          {FEASIBILITY_GUIDELINE_DETAILS.historicalAvgComparison.activeRedevelopmentAvg.toLocaleString(
                            'ko-KR'
                          )}
                          원/㎡
                        </div>
                      </div>
                    </div>
                    <div className="text-[10.5px] text-slate-600 leading-relaxed space-y-0.5 pt-0.5">
                      <div>
                        • <span className="font-semibold text-slate-800">재건축 표본:</span>{' '}
                        {FEASIBILITY_GUIDELINE_DETAILS.historicalAvgComparison.reconstructionSampleDesc}
                      </div>
                      <div>
                        • <span className="font-semibold text-slate-800">재개발 표본:</span>{' '}
                        {FEASIBILITY_GUIDELINE_DETAILS.historicalAvgComparison.redevelopmentSampleDesc}
                      </div>
                    </div>
                  </div>

                  {/* 행정사항 */}
                  <div className="rounded border border-slate-200 bg-white p-2.5 space-y-1">
                    <div className="text-[11px] font-bold text-slate-900">
                      Ⅳ. 행정사항 (적용대상·시행일·경과규정)
                    </div>
                    <dl className="space-y-1 text-[11px] text-slate-700 leading-relaxed">
                      <div>
                        <dt className="inline font-semibold text-slate-900">• 적용대상: </dt>
                        <dd className="inline">{FEASIBILITY_GUIDELINE_DETAILS.adminRules.target}</dd>
                      </div>
                      <div>
                        <dt className="inline font-semibold text-slate-900">• 단독주택재건축: </dt>
                        <dd className="inline">
                          {FEASIBILITY_GUIDELINE_DETAILS.adminRules.detachedHouseRule}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline font-semibold text-slate-900">• 재정비촉진지구: </dt>
                        <dd className="inline">
                          {FEASIBILITY_GUIDELINE_DETAILS.adminRules.promotionDistrictRule}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline font-semibold text-slate-900">• 시행일: </dt>
                        <dd className="inline">
                          {FEASIBILITY_GUIDELINE_DETAILS.adminRules.effectiveDate}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline font-semibold text-slate-900">• 경과규정: </dt>
                        <dd className="inline">
                          {FEASIBILITY_GUIDELINE_DETAILS.adminRules.transitionalRule}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              )}

              {guidelineSubTab === 'recon' && (
                <div data-testid="guideline-panel-recon" className="space-y-3">
                  {/* 과밀단지 산식 요약 */}
                  <div className="rounded border border-emerald-200/80 bg-emerald-50/40 p-2.5 space-y-1.5 text-[11px]">
                    <div className="font-bold text-emerald-950">
                      과밀단지 현황용적률 인정 산식 (재건축 p.4~6)
                    </div>
                    <div className="space-y-1 text-slate-700 leading-relaxed">
                      <div className="font-mono-num text-[10.5px] bg-white border border-emerald-200/70 rounded px-2 py-1 text-slate-900">
                        {FEASIBILITY_GUIDELINE_DETAILS.overcrowdedReconFormula.allowableTotalFormula}
                      </div>
                      <div className="font-mono-num text-[10.5px] bg-white border border-emerald-200/70 rounded px-2 py-1 text-slate-900">
                        {FEASIBILITY_GUIDELINE_DETAILS.overcrowdedReconFormula.itemRateFormula}
                      </div>
                      <div className="font-mono-num text-[10.5px] bg-white border border-emerald-200/70 rounded px-2 py-1 text-slate-900">
                        {FEASIBILITY_GUIDELINE_DETAILS.overcrowdedReconFormula.upperFarFormula3Type}
                      </div>
                      <div className="font-mono-num text-[10.5px] bg-white border border-emerald-200/70 rounded px-2 py-1 text-slate-900">
                        {
                          FEASIBILITY_GUIDELINE_DETAILS.overcrowdedReconFormula
                            .upzoningContributionFormula
                        }
                      </div>
                      <div className="text-[10.5px] text-emerald-900 font-medium pt-0.5">
                        ↳ {FEASIBILITY_GUIDELINE_DETAILS.overcrowdedReconFormula.upzoningExample}
                      </div>
                    </div>
                  </div>

                  {/* 과밀단지 특수 기준 4개 */}
                  <ul className="space-y-1 text-[11px] text-slate-700 leading-relaxed">
                    {FEASIBILITY_GUIDELINE_DETAILS.overcrowdedReconSpecialRules.map((rule, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="font-mono-num font-bold text-emerald-700 shrink-0">
                          {idx + 1}.
                        </span>
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>

                  {/* 과밀단지 용도지역별 용적률 체계 표 (5행) */}
                  <div>
                    <div className="text-[11px] font-bold text-slate-800 mb-1.5">
                      과밀단지 용적률 체계표 (p.6)
                    </div>
                    <div className="overflow-x-auto rounded border border-slate-200">
                      <table className="w-full text-[10.5px] text-left border-collapse min-w-[440px]">
                        <thead>
                          <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                            <th className="py-1.5 px-2 font-semibold">구분</th>
                            <th className="py-1.5 px-2 font-semibold">기준</th>
                            <th className="py-1.5 px-2 font-semibold">허용용적률</th>
                            <th className="py-1.5 px-2 font-semibold">상한용적률</th>
                            <th className="py-1.5 px-2 font-semibold">법적상한</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/80 bg-white">
                          {FEASIBILITY_GUIDELINE_DETAILS.overcrowdedReconFarTable.map((row) => (
                            <tr key={row.zone} className="hover:bg-slate-50/70">
                              <td className="py-1.5 px-2 font-semibold text-slate-900 whitespace-nowrap">
                                {row.zone}
                              </td>
                              <td className="py-1.5 px-2 font-mono-num text-slate-700 whitespace-nowrap">
                                {row.baseFar}
                              </td>
                              <td className="py-1.5 px-2 font-mono-num font-semibold text-emerald-800">
                                {row.allowableFar}
                              </td>
                              <td className="py-1.5 px-2 font-mono-num text-slate-700">
                                {row.upperFar}
                              </td>
                              <td className="py-1.5 px-2 font-mono-num font-semibold text-slate-900">
                                {row.legalMaxFar}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="mt-1.5 space-y-0.5 text-[10px] text-slate-500 leading-snug">
                      {FEASIBILITY_GUIDELINE_DETAILS.overcrowdedReconFootnotes.map((fn, idx) => (
                        <div key={idx}>※ {fn}</div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {guidelineSubTab === 'redev' && (
                <div data-testid="guideline-panel-redev" className="space-y-3">
                  {/* 기준용적률 완화(+20%p) 중복 적용 예시 */}
                  <div>
                    <div className="text-[11px] font-bold text-slate-800 mb-1">
                      ① 현황용적률 및 기준용적률 완화(+20%p) 중복 적용 기준 (p.7)
                    </div>
                    <p className="text-[10.5px] text-slate-600 mb-1.5 leading-snug">
                      현황용적률이 기준용적률 완화 범위(+20%p) 이내인 경우에 한해 완화 범위 내에서만
                      중복 적용 가능합니다.
                    </p>
                    <div className="overflow-x-auto rounded border border-slate-200">
                      <table className="w-full text-[10.5px] text-left border-collapse min-w-[440px]">
                        <thead>
                          <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                            <th className="py-1.5 px-2 font-semibold">구분 / 조건</th>
                            <th className="py-1.5 px-2 font-semibold">산출</th>
                            <th className="py-1.5 px-2 font-semibold">적용 기준</th>
                            <th className="py-1.5 px-2 font-semibold">허용(보정시)</th>
                            <th className="py-1.5 px-2 font-semibold">상한/법상</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/80 bg-white">
                          {FEASIBILITY_GUIDELINE_DETAILS.redevOverlapCases.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50/70 align-top">
                              <td className="py-1.5 px-2">
                                <div className="font-semibold text-slate-900">{item.title}</div>
                                <div className="text-[10px] text-slate-500 mt-0.5">
                                  {item.condition}
                                </div>
                              </td>
                              <td className="py-1.5 px-2 font-mono-num text-slate-700 whitespace-nowrap">
                                {item.rawCalculated}
                              </td>
                              <td className="py-1.5 px-2 font-mono-num font-bold text-emerald-800 whitespace-nowrap">
                                {item.appliedBaseFar}
                              </td>
                              <td className="py-1.5 px-2 font-mono-num text-slate-800 whitespace-nowrap">
                                {item.allowableFar}
                              </td>
                              <td className="py-1.5 px-2 font-mono-num text-slate-700 whitespace-nowrap">
                                {item.upperFar} / {item.legalMaxFar}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* 용도지역 상향 시 변경 후 기준용적률 상한 캡 */}
                  <div>
                    <div className="text-[11px] font-bold text-slate-800 mb-1">
                      ② 용도지역 상향 시 현황용적률 최대 적용 범위 (p.8)
                    </div>
                    <p className="text-[10.5px] text-slate-600 mb-1.5 leading-snug">
                      종상향 구역의 현황용적률은 형평성 확보를 위해{' '}
                      <strong className="text-slate-900">변경 후 용도지역의 기준용적률</strong>을
                      초과할 수 없습니다.
                    </p>
                    <div className="overflow-x-auto rounded border border-slate-200">
                      <table className="w-full text-[10.5px] text-left border-collapse min-w-[440px]">
                        <thead>
                          <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                            <th className="py-1.5 px-2 font-semibold">종상향 사례</th>
                            <th className="py-1.5 px-2 font-semibold">산식값</th>
                            <th className="py-1.5 px-2 font-semibold">기준(상한 캡)</th>
                            <th className="py-1.5 px-2 font-semibold">허용(보정시)</th>
                            <th className="py-1.5 px-2 font-semibold">상한/법상</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/80 bg-white">
                          {FEASIBILITY_GUIDELINE_DETAILS.redevUpzoningCapCases.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50/70 align-top">
                              <td className="py-1.5 px-2">
                                <div className="font-semibold text-slate-900">{item.title}</div>
                                <div className="text-[10px] text-slate-500 mt-0.5">
                                  {item.condition}
                                </div>
                              </td>
                              <td className="py-1.5 px-2 font-mono-num text-slate-500 whitespace-nowrap">
                                {item.rawCalculated}
                              </td>
                              <td className="py-1.5 px-2 font-mono-num font-bold text-emerald-800 whitespace-nowrap">
                                {item.appliedBaseFar}
                              </td>
                              <td className="py-1.5 px-2 font-mono-num text-slate-800 whitespace-nowrap">
                                {item.allowableFar}
                              </td>
                              <td className="py-1.5 px-2 font-mono-num text-slate-700 whitespace-nowrap">
                                {item.upperFar} / {item.legalMaxFar}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* 재개발 추가 유의사항 */}
                  <div className="rounded border border-slate-200 bg-slate-50/70 p-2.5 space-y-1 text-[10.5px] text-slate-700 leading-relaxed">
                    {FEASIBILITY_GUIDELINE_DETAILS.redevAdditionalNotes.map((note, idx) => (
                      <div key={idx}>• {note}</div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: 보정계수 계산기 */}
      {activeSubTab === 'calculator' && (
        <div
          id="l2-panel-calculator"
          role="tabpanel"
          aria-labelledby="l2-tab-calculator"
          className="space-y-3.5"
        >
          {/* Official Benchmark Reference Banner */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-600" />
                정비사업 사업성 보정계수 체감 계산기
              </span>
              <span className="text-[10px] font-mono-num font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-1.5 py-0.5">
                {SEOUL_AVG_LAND_PRICE_2025.announcedDate}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="rounded bg-white border border-slate-200/80 px-2.5 py-1.5">
                <div className="text-[10px] text-slate-500">
                  서울시 평균 공시지가 (재건축)
                </div>
                <div className="font-mono-num font-bold text-slate-900">
                  {SEOUL_AVG_LAND_PRICE_2025.reconstruction.toLocaleString('ko-KR')}원/㎡
                </div>
              </div>
              <div className="rounded bg-white border border-slate-200/80 px-2.5 py-1.5">
                <div className="text-[10px] text-slate-500">
                  서울시 평균 공시지가 (재개발)
                </div>
                <div className="font-mono-num font-bold text-slate-900">
                  {SEOUL_AVG_LAND_PRICE_2025.redevelopment.toLocaleString('ko-KR')}원/㎡
                </div>
              </div>
            </div>
            <div className="mt-1.5 pt-1.5 border-t border-slate-200/70 text-[10px] text-slate-500 leading-snug">
              ※ 세부기준 원문(’23년 기준): 재건축{' '}
              <span className="font-mono-num font-medium text-slate-700">
                {FEASIBILITY_GUIDELINE_DETAILS.historicalAvgComparison.pdfReconstructionAvg.toLocaleString(
                  'ko-KR'
                )}
                원/㎡
              </span>{' '}
              · 재개발{' '}
              <span className="font-mono-num font-medium text-slate-700">
                {FEASIBILITY_GUIDELINE_DETAILS.historicalAvgComparison.pdfRedevelopmentAvg.toLocaleString(
                  'ko-KR'
                )}
                원/㎡
              </span>{' '}
              (계산기는 최신 2025년 공고 기준 적용)
            </div>
          </div>

          {/* Input Controls Card */}
          <div className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-3.5">
            {/* Project Type Toggle */}
            <div>
              <span className="block text-[11px] font-bold text-slate-700 mb-1.5">
                1. 정비사업 유형 선택
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  aria-pressed={projectType === 'reconstruction'}
                  onClick={() => handleSwitchProjectType('reconstruction')}
                  className={`rounded-md border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    projectType === 'reconstruction'
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  재건축 (아파트)
                </button>
                <button
                  type="button"
                  aria-pressed={projectType === 'redevelopment'}
                  onClick={() => handleSwitchProjectType('redevelopment')}
                  className={`rounded-md border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    projectType === 'redevelopment'
                      ? 'bg-emerald-600 text-white border-emerald-700'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  재개발 (주택정비형)
                </button>
              </div>
            </div>

            {/* Region Presets */}
            <div>
              <span className="block text-[11px] font-bold text-slate-700 mb-1.5">
                2. 권역별 대표 지가 프리셋 (빠른 대입)
              </span>
              <div className="flex flex-wrap gap-1.5">
                {CALCULATOR_PRESETS.map((preset) => {
                  const isSelected = activePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset.id)}
                      className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/60'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Land Price Input + Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="calc-land-price"
                  className="text-[11px] font-bold text-slate-700"
                >
                  3. 대상지 평균 공시지가 (원/㎡)
                </label>
                {Number.isFinite(parsedLandPrice) && parsedLandPrice > 0 && (
                  <span className="text-[11px] font-mono-num text-emerald-700 font-semibold">
                    약 {Math.round((parsedLandPrice * 3.3058) / 10000).toLocaleString('ko-KR')}
                    만 원/평
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  id="calc-land-price"
                  type="text"
                  inputMode="numeric"
                  value={landPriceRaw}
                  onChange={(e) => {
                    setLandPriceRaw(e.target.value);
                    setActivePresetId(null);
                  }}
                  placeholder="예: 5500000"
                  aria-invalid={!calcResult.isValid}
                  className={`w-full rounded-md border px-3 py-2 pr-14 text-sm font-mono-num font-bold focus:outline-none focus:ring-2 ${
                    calcResult.isValid
                      ? 'border-slate-300 text-slate-900 focus:border-emerald-600 focus:ring-emerald-600/20'
                      : 'border-rose-400 bg-rose-50/40 text-rose-900 focus:border-rose-500 focus:ring-rose-500/20'
                  }`}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500">
                  원/㎡
                </span>
              </div>

              <div className="pt-1">
                <input
                  type="range"
                  aria-label="평균 공시지가 슬라이더"
                  min={2000000}
                  max={16000000}
                  step={100000}
                  value={sliderValue}
                  onChange={(e) => {
                    setLandPriceRaw(e.target.value);
                    setActivePresetId(null);
                  }}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono-num text-slate-400 mt-0.5">
                  <span>200만</span>
                  <span>630만(재개발)</span>
                  <span>804만(재건축)</span>
                  <span>1,600만</span>
                </div>
              </div>
            </div>

            {/* Optional Alpha / Beta Inputs for Reconstruction */}
            {projectType === 'reconstruction' && (
              <div className="rounded-md bg-slate-50 border border-slate-200/80 p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-700">
                    재건축 추가 계수 (α · β, 선택 입력)
                  </span>
                  <span className="text-[10px] text-slate-500">
                    미입력 시 α=0, β=0
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label
                      htmlFor="calc-site-area"
                      className="block text-[10.5px] font-semibold text-slate-600 mb-1"
                    >
                      대지면적 (㎡ · α)
                    </label>
                    <input
                      id="calc-site-area"
                      type="text"
                      inputMode="numeric"
                      value={siteAreaRaw}
                      onChange={(e) => setSiteAreaRaw(e.target.value)}
                      placeholder="예: 15000"
                      className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono-num text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="calc-avg-exclusive"
                      className="block text-[10.5px] font-semibold text-slate-600 mb-1"
                    >
                      평균 전용면적 (㎡ · β)
                    </label>
                    <input
                      id="calc-avg-exclusive"
                      type="text"
                      inputMode="decimal"
                      value={avgExclusiveRaw}
                      onChange={(e) => setAvgExclusiveRaw(e.target.value)}
                      placeholder="예: 72"
                      className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono-num text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Validation Error OR Live Calculation Result */}
          {!calcResult.isValid ? (
            <div
              role="alert"
              data-testid="calc-error-alert"
              className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">유효한 평균 공시지가를 입력해 주세요.</div>
                <p className="mt-0.5 text-rose-800">
                  0보다 큰 숫자(원/㎡ 단위)를 입력해야 사업성 보정계수와 3종일반 용적률
                  변화를 정확히 산출할 수 있습니다.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Primary Factor Result Card */}
              <div className="rounded-lg border border-emerald-300 bg-emerald-50/70 p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-semibold text-emerald-900">
                      최종 사업성 보정계수 (소수점 셋째자리 올림 · 최대 2.00)
                    </div>
                    <div className="mt-0.5 flex items-baseline gap-2">
                      <span
                        data-testid="calc-final-factor"
                        className="text-2xl font-extrabold text-emerald-700 font-mono-num"
                      >
                        {calcResult.finalFactor.toFixed(2)}
                      </span>
                      <span className="rounded bg-emerald-600 px-1.5 py-0.5 text-[10.5px] font-bold text-white">
                        {calcResult.impactGrade}
                      </span>
                      {calcResult.isCappedAtMax && (
                        <span className="text-[10.5px] font-semibold text-emerald-800">
                          (상한 2.00 적용)
                        </span>
                      )}
                      {calcResult.isFlooredAtMin && (
                        <span className="text-[10.5px] font-semibold text-slate-600">
                          (최소 1.00 적용)
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-500">서울 평균 대비</div>
                    <div className="text-xs font-bold font-mono-num text-slate-900">
                      {calcResult.relativeToSeoulPct.toFixed(1)}%
                    </div>
                  </div>
                </div>

                {/* Factor Breakdown Pills */}
                <div className="flex flex-wrap gap-1.5 text-[10.5px] font-mono-num">
                  <span className="rounded bg-white border border-emerald-200 px-2 py-0.5 text-slate-700">
                    지가비율 {calcResult.landPriceRatio.toFixed(2)}
                  </span>
                  <span className="rounded bg-white border border-emerald-200 px-2 py-0.5 text-slate-700">
                    지가계수 {calcResult.landPriceFactor.toFixed(2)}
                  </span>
                  {projectType === 'reconstruction' && (
                    <>
                      <span className="rounded bg-white border border-emerald-200 px-2 py-0.5 text-slate-700">
                        α {calcResult.alphaFactor.toFixed(2)}
                      </span>
                      <span className="rounded bg-white border border-emerald-200 px-2 py-0.5 text-slate-700">
                        β {calcResult.betaFactor.toFixed(2)}
                      </span>
                    </>
                  )}
                </div>

                {/* 상한용적률 친환경 인센티브 보정계수 (0.00~2.00, α·β 제외) */}
                <div
                  data-testid="calc-eco-factor"
                  className="mt-2 pt-2 border-t border-emerald-200/70 flex items-center justify-between gap-2 text-[11px]"
                >
                  <span className="text-emerald-950 font-semibold">
                    친환경 인센티브 보정계수{' '}
                    <span className="font-normal text-[10px] text-emerald-800">
                      (0~2.0 · α·β 제외 · 상한 친환경 적용)
                    </span>
                  </span>
                  <span
                    data-testid="calc-eco-factor-value"
                    className="font-mono-num font-bold text-emerald-900 bg-white border border-emerald-200 rounded px-2 py-0.5 shrink-0"
                  >
                    {calcResult.ecoIncentiveFactor.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* 3종일반주거지역 Before vs After Stacked FAR Visualization */}
              <div className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">
                      제3종일반주거지역 분양·임대 용적률 시뮬레이션
                    </h5>
                    <p className="text-[10.5px] text-slate-500">
                      기준 210% · 법적상한 300% · 허용용적률 인센티브 최대 20% 기준
                    </p>
                  </div>
                  <span className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[11px] font-bold font-mono-num text-emerald-700">
                    분양 +{calcResult.saleableGainPctP.toFixed(1)}%p
                  </span>
                </div>

                {/* Before Bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-600">
                      기존 (보정계수 1.00 · 허용 {calcResult.allowableFarBase.toFixed(0)}%)
                    </span>
                    <span className="font-mono-num text-slate-700">
                      분양 <strong>{calcResult.saleableFarBase.toFixed(1)}%</strong> · 임대{' '}
                      <strong>{calcResult.publicRentalFarBase.toFixed(1)}%</strong>
                    </span>
                  </div>
                  <div className="flex h-5 w-full overflow-hidden rounded bg-slate-100 border border-slate-200">
                    <div
                      style={{
                        width: `${(calcResult.saleableFarBase / calcResult.legalMaxFar) * 100}%`,
                      }}
                      className="bg-slate-600 flex items-center justify-center text-[10px] font-mono-num font-bold text-white"
                    >
                      {calcResult.saleableFarBase.toFixed(1)}%
                    </div>
                    <div
                      style={{
                        width: `${(calcResult.publicRentalFarBase / calcResult.legalMaxFar) * 100}%`,
                      }}
                      title={`공공임대 ${calcResult.publicRentalFarBase.toFixed(1)}%`}
                      className="bg-slate-300 flex items-center justify-center overflow-hidden whitespace-nowrap text-[9.5px] font-mono-num font-semibold text-slate-700"
                    >
                      {(calcResult.publicRentalFarBase / calcResult.legalMaxFar) * 100 >= 12
                        ? `${calcResult.publicRentalFarBase.toFixed(0)}%`
                        : ''}
                    </div>
                  </div>
                </div>

                {/* After Bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-emerald-800">
                      보정 후 (계수 {calcResult.finalFactor.toFixed(2)} · 허용{' '}
                      {calcResult.allowableFarAdjusted.toFixed(1)}%)
                    </span>
                    <span className="font-mono-num text-slate-900">
                      분양{' '}
                      <strong
                        data-testid="calc-saleable-far"
                        className="text-emerald-700"
                      >
                        {calcResult.saleableFarAdjusted.toFixed(1)}%
                      </strong>{' '}
                      · 임대{' '}
                      <strong
                        data-testid="calc-rental-far"
                        className="text-slate-700"
                      >
                        {calcResult.publicRentalFarAdjusted.toFixed(1)}%
                      </strong>
                    </span>
                  </div>
                  <div className="flex h-6 w-full overflow-hidden rounded bg-slate-100 border border-emerald-300">
                    <div
                      style={{
                        width: `${(calcResult.saleableFarAdjusted / calcResult.legalMaxFar) * 100}%`,
                      }}
                      className="bg-emerald-600 flex items-center justify-center text-[10.5px] font-mono-num font-bold text-white transition-all duration-200"
                    >
                      분양 {calcResult.saleableFarAdjusted.toFixed(1)}%
                    </div>
                    <div
                      style={{
                        width: `${(calcResult.publicRentalFarAdjusted / calcResult.legalMaxFar) * 100}%`,
                      }}
                      title={`공공임대 ${calcResult.publicRentalFarAdjusted.toFixed(1)}%`}
                      className="bg-amber-200 flex items-center justify-center overflow-hidden whitespace-nowrap text-[9.5px] font-mono-num font-bold text-amber-900 transition-all duration-200"
                    >
                      {(calcResult.publicRentalFarAdjusted / calcResult.legalMaxFar) * 100 >= 12
                        ? `${calcResult.publicRentalFarAdjusted.toFixed(1)}%`
                        : ''}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-[10.5px] text-slate-500 pt-0.5">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600 inline-block" />
                    분양가능 용적률 (조합원+일반분양)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-xs bg-amber-200 border border-amber-300 inline-block" />
                    공공임대 의무비율 (법적상한 초과분의 50%)
                  </span>
                </div>
              </div>

              {/* Analyst Interpretation */}
              <div className="rounded-lg bg-slate-900 text-slate-100 p-3 text-xs space-y-1">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-[11px]">
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  <span>{calcResult.headline}</span>
                </div>
                <p className="text-slate-200 leading-relaxed">
                  {calcResult.interpretation}
                </p>
              </div>
            </div>
          )}

          {/* 사업성 개선방안 세부기준 적용 유의사항 */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold text-slate-900">
                「사업성 개선방안 세부기준」 적용 유의사항
              </h4>
              <span className="text-[10px] font-semibold text-slate-600 bg-white border border-slate-200 px-1.5 py-0.5 rounded">
                공식 기준
              </span>
            </div>
            <ul className="space-y-1.5 text-[11px] text-slate-700 leading-relaxed">
              <li className="flex items-start gap-1.5">
                <span className="font-bold text-emerald-700 font-mono-num shrink-0">①</span>
                <span>
                  <strong className="text-slate-900">적용 용도지역·준공업 한도:</strong>{' '}
                  주거·준공업지역에 한해 적용(상업지역 제외)되며, 준공업지역은 도시계획 조례 용적률
                  범위까지만 적용하고 용적률 완화 목적 특별건축구역 지정은 원칙적으로 지양합니다.
                </span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="font-bold text-emerald-700 font-mono-num shrink-0">②</span>
                <span>
                  <strong className="text-slate-900">공시지가 기준시점·올림 기준:</strong>{' '}
                  사업시행인가 직전 년도(최초 정비계획은 주민공람 직전 년도, 기 구역지정지는 최초
                  변경공람·변경인가 전년도) 면적 가중평균 기준이며, 각 보정계수는{' '}
                  <span className="font-mono-num font-semibold">소수점 셋째자리 올림</span> 후
                  합산·<span className="font-mono-num font-semibold">1.00~2.00</span> 범위를
                  적용합니다.
                </span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="font-bold text-emerald-700 font-mono-num shrink-0">③</span>
                <span>
                  <strong className="text-slate-900">친환경 보정계수·상한 산정:</strong>{' '}
                  상한용적률의 친환경 인센티브 보정계수는 α·β 제외 공시지가 보정계수를{' '}
                  <span className="font-mono-num font-semibold">0.00~2.00</span> 범위로 적용하며,
                  상한 인센티브 산정 시 적용하는 허용용적률은 완화·현황·보정계수 미적용 원값 기준입니다.
                </span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="font-bold text-emerald-700 font-mono-num shrink-0">④</span>
                <span>
                  <strong className="text-slate-900">행정사항(단독재건축·촉진지구·착공지):</strong>{' '}
                  단독주택재건축은 재개발 기준을 적용하고, 재정비촉진지구는 별도 기준을 마련할
                  예정이며, 착공 이후 사업장은 기 계획 공공기여량 최대한 유지·일반분양 지장 없는
                  범위 내 적용합니다.
                </span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="font-bold text-emerald-700 font-mono-num shrink-0">⑤</span>
                <span>
                  <strong className="text-slate-900">2025.6.26 제348호 경과규정:</strong>{' '}
                  ’24.9.26. 시행일 이전 종전 2025 기본계획 주민공람 단지도 종전 기준(현황=기준용적률)
                  유지 + 2030 보정계수·건물 기부채납계수(1.0) 병행 적용이 가능합니다.
                </span>
              </li>
            </ul>
            <p
              data-testid="calc-disclaimer"
              className="pt-2 border-t border-slate-200 text-[10.5px] font-medium text-slate-600"
            >
              ※ 본 계산기는 공고 기준을 반영한 참고용 체감 시뮬레이션이며, 실제 구역별 최종 산정은
              정비계획 심의에 따릅니다.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
