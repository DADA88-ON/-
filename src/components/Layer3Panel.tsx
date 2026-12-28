import {
  Building2,
  CheckCircle2,
  Coins,
  Eye,
  Landmark,
  MapPin,
  Sparkles,
  Train,
} from 'lucide-react';
import { HUB_MAP } from '../data/hubs';
import {
  G3_METRO_CORES,
  G3_METRO_CORE_MAP,
  G3_SEOUL_PLAN_OVERVIEW,
  HUB_LAYER3_INFO,
  REGION_LAYER3_PLANS,
  STATION_RELAXATION_202605,
  TRIPLE_OVERLAP_HUB_IDS,
} from '../data/layer3';
import { REGION_MAP, REGIONS } from '../data/regions';
import type { RegionId } from '../types/planning';
import { getStationRelaxationDistricts } from '../utils/layer3Logic';

interface Layer3PanelProps {
  selectedRegionId: RegionId | 'all';
  selectedHubId: string | null;
  layer3Active: boolean;
  onEnableLayer3: () => void;
  onSelectRegion: (regionId: RegionId | 'all') => void;
  onSelectHub: (hubId: string) => void;
  onActivateTripleOverlap: () => void;
}

const CATEGORY_STYLE: Record<string, string> = {
  교통: 'text-indigo-700 bg-indigo-50 border-indigo-200',
  '산업·일자리': 'text-amber-800 bg-amber-50 border-amber-200',
  '주거·정비': 'text-emerald-800 bg-emerald-50 border-emerald-200',
  '녹색·문화': 'text-teal-800 bg-teal-50 border-teal-200',
  '재정·제도': 'text-slate-800 bg-slate-100 border-slate-200',
};

export function Layer3Panel({
  selectedRegionId,
  selectedHubId,
  layer3Active,
  onEnableLayer3,
  onSelectRegion,
  onSelectHub,
  onActivateTripleOverlap,
}: Layer3PanelProps) {
  const selectedStandaloneCore =
    selectedHubId && G3_METRO_CORE_MAP[selectedHubId]?.isStandaloneNode
      ? G3_METRO_CORE_MAP[selectedHubId]
      : null;

  const selectedHub =
    selectedHubId && !selectedStandaloneCore ? HUB_MAP[selectedHubId] ?? null : null;
  const selectedHubL3 = selectedHub ? HUB_LAYER3_INFO[selectedHub.id] ?? null : null;

  const effectiveRegionId: RegionId | 'all' = selectedStandaloneCore
    ? selectedStandaloneCore.regionId
    : selectedHub
      ? selectedHub.regionId
      : selectedRegionId;

  const selectedRegion =
    effectiveRegionId !== 'all' ? REGION_MAP[effectiveRegionId] : null;
  const regionPlan =
    effectiveRegionId !== 'all' ? REGION_LAYER3_PLANS[effectiveRegionId] : null;

  const eligibleDistricts = getStationRelaxationDistricts(effectiveRegionId);

  return (
    <div className="space-y-4">
      {/* Enable Layer 3 Map Overlay Prompt when currently OFF */}
      {!layer3Active && (
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-between gap-3">
          <div className="text-xs text-amber-950 leading-snug">
            <strong className="font-bold">지도 Layer 3 오버레이가 꺼져 있습니다.</strong>{' '}
            4대 광역도심 ★ 마커와 16조·7.3조 투자 뱃지를 지도 위에 함께 표시할 수 있습니다.
          </div>
          <button
            type="button"
            onClick={onEnableLayer3}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span>지도에 켜기</span>
          </button>
        </div>
      )}

      {/* Standalone G3 Metro Core Deep-Dive: 고덕·강일 */}
      {selectedStandaloneCore && (
        <div className="p-4 rounded-xl border border-amber-300 bg-amber-50/40 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-mono-num font-bold text-amber-800">
                ★ G3 서울플랜 4대 광역도심 · 동남권 신규 격상
              </div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 mt-0.5">
                {selectedStandaloneCore.name} 광역도심 실행전략
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded bg-amber-600 text-white text-[10px] font-bold whitespace-nowrap shrink-0">
              NEW 광역도심
            </span>
          </div>

          <p className="text-xs text-slate-700 leading-relaxed">
            {selectedStandaloneCore.roleSummary}
          </p>

          <div className="p-2.5 rounded-lg bg-white border border-amber-200 text-xs space-y-1">
            <div className="font-semibold text-amber-900">{selectedStandaloneCore.budgetNote}</div>
            <div className="text-[11px] text-slate-600 font-mono-num">
              핵심 일정: {selectedStandaloneCore.timeline}
            </div>
          </div>

          <ul className="space-y-1.5">
            {selectedStandaloneCore.keyProjects.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed"
              >
                <span
                  className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="pt-2 border-t border-amber-200/80 text-xs font-semibold text-slate-900 leading-relaxed">
            “{selectedStandaloneCore.investmentVerdict}”
          </div>
        </div>
      )}

      {/* Selected Regular Hub Layer 3 Execution & Triple-Overlap Card */}
      {selectedHub && selectedHubL3 && (
        <div className="p-4 rounded-xl border border-amber-200 bg-white space-y-3">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <div className="text-[11px] font-bold text-amber-700">
                {selectedHubL3.planBadge}
              </div>
              <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                {selectedHub.name}
                {selectedHubL3.g3MetroCoreName &&
                  selectedHubL3.g3MetroCoreName !== selectedHub.name && (
                    <span className="text-amber-700">
                      {' '}
                      (G3 {selectedHubL3.g3MetroCoreName})
                    </span>
                  )}{' '}
                2026 실행·예산 분석
              </h3>
            </div>
            {selectedHubL3.budgetTag && (
              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-950 font-mono-num text-[11px] font-bold whitespace-nowrap">
                {selectedHubL3.budgetTag}
              </span>
            )}
          </div>

          <div className="text-[11px] font-mono-num font-semibold text-slate-600 bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5">
            핵심 마일스톤: {selectedHubL3.timelineHighlight}
          </div>

          <ul className="space-y-1.5">
            {selectedHubL3.keyExecutionProjects.map((proj, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed"
              >
                <span
                  className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{proj}</span>
              </li>
            ))}
          </ul>

          {/* Station Relaxation Indicator for this hub */}
          <div
            className={`p-2.5 rounded-lg border text-xs ${
              selectedHubL3.stationRelaxationApplies
                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <div className="font-bold text-[11px] mb-0.5">
              2026.5 역세권 규제 완화 (325개 전역 · 11개구 공공기여 30%)
            </div>
            <p className="text-[11px] leading-relaxed">{selectedHubL3.stationRelaxationDetail}</p>
          </div>

          {/* Triple-Overlap Synergy Matrix if applicable */}
          {selectedHubL3.tripleOverlapReason && (
            <div className="p-3 rounded-lg bg-[#0F172A] text-white space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>3층 레이어 중첩 핵심 수혜 판별 결과</span>
              </div>
              <div className="space-y-1.5 text-[11px] leading-relaxed">
                <div className="flex items-start gap-2">
                  <span className="font-mono-num font-bold text-indigo-300 shrink-0">L1</span>
                  <span className="text-slate-200">{selectedHubL3.tripleOverlapReason.layer1}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-mono-num font-bold text-emerald-300 shrink-0">L2</span>
                  <span className="text-slate-200">{selectedHubL3.tripleOverlapReason.layer2}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-mono-num font-bold text-amber-300 shrink-0">L3</span>
                  <span className="text-slate-200">{selectedHubL3.tripleOverlapReason.layer3}</span>
                </div>
              </div>
              <p className="pt-2 border-t border-slate-700 text-xs font-semibold text-amber-200 leading-relaxed">
                {selectedHubL3.tripleOverlapReason.synergyVerdict}
              </p>
            </div>
          )}
        </div>
      )}

      {/* G3 Seoul Plan Macro Banner (2026.9 확정 · 86조 1천억 원) */}
      <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-[11px] font-mono-num font-bold text-amber-700">
              {G3_SEOUL_PLAN_OVERVIEW.confirmedDate} · 민선 9기 최상위 실행전략
            </div>
            <h3 className="text-sm font-bold text-slate-900 mt-0.5">
              G3 서울플랜 (2026~2030) · {G3_SEOUL_PLAN_OVERVIEW.totalBudgetLabel}
            </h3>
          </div>
          <Coins className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
        </div>

        {/* Housing Supply Acceleration 3-Col Strip */}
        <div className="grid grid-cols-3 gap-2">
          {G3_SEOUL_PLAN_OVERVIEW.housingSupplyTargets.map((item) => (
            <div
              key={item.label}
              className="p-2.5 rounded-lg bg-slate-50 border border-slate-200"
            >
              <div className="text-[10px] font-semibold text-slate-500">{item.label}</div>
              <div className="text-xs sm:text-sm font-extrabold font-mono-num text-slate-900 mt-0.5">
                {item.value}
              </div>
            </div>
          ))}
        </div>

        {/* 4대 광역도심 Quick-Jump Cards */}
        <div className="pt-1">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-bold text-slate-800">
              ★ G3 4대 광역도심 집중 육성 (클릭 시 이동)
            </span>
            <span className="text-[10px] text-amber-800 font-semibold">
              고덕·강일 신규 격상
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {G3_METRO_CORES.map((core) => {
              const targetId = core.linkedHubId ?? core.id;
              const isSelected = selectedHubId === targetId;
              const regName = REGION_MAP[core.regionId].shortName;
              return (
                <button
                  key={core.id}
                  type="button"
                  onClick={() => onSelectHub(targetId)}
                  className={`text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#0F172A] border-[#0F172A] text-white'
                      : 'bg-amber-50/50 border-amber-200 hover:border-amber-500 text-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold truncate">
                      ★ {core.name}
                    </span>
                    <span
                      className={`text-[10px] font-mono-num shrink-0 ${
                        isSelected ? 'text-amber-300' : 'text-amber-800'
                      }`}
                    >
                      {regName}
                    </span>
                  </div>
                  <div
                    className={`text-[10px] truncate mt-0.5 ${
                      isSelected ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {core.isStandaloneNode ? 'G3 신규 4대 광역도심' : '2040 7광역 → G3 광역도심'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Region Execution Plan & Concrete Budget / Projects */}
      {selectedRegion && regionPlan ? (
        <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-800">
                <Landmark className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{regionPlan.planName}</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                {selectedRegion.name} 2026~2030 핵심 실행계획 &amp; 예산
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded bg-amber-600 text-white font-mono-num text-[11px] font-bold whitespace-nowrap">
              {regionPlan.budgetLabel}
            </span>
          </div>

          <div className="p-2.5 rounded-lg bg-amber-50/60 border border-amber-200/80 space-y-1">
            <p className="text-xs font-bold text-slate-900 leading-snug">
              {regionPlan.headline}
            </p>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              {regionPlan.budgetBreakdown}
            </p>
          </div>

          <div className="space-y-2">
            {regionPlan.projects.map((proj) => (
              <div
                key={proj.id}
                className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 space-y-1"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`px-1.5 py-0.5 rounded border text-[10px] font-bold whitespace-nowrap shrink-0 ${
                        CATEGORY_STYLE[proj.category] ?? 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {proj.category}
                    </span>
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {proj.name}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono-num font-semibold text-amber-800 whitespace-nowrap shrink-0">
                    {proj.timeline}
                  </span>
                </div>
                <div className="text-[11px] font-mono-num font-semibold text-slate-800">
                  규모·재원: {proj.budgetOrScale}
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">{proj.detail}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* All-Seoul Sub-Plan Comparison (강북 2.0 16조 vs 서남권 2.0 7.3조 vs 325 역세권) */
        <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
            <Train className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
            <span>2026 서울시 3대 실행 패키지 (권역 클릭 시 상세 전환)</span>
          </div>

          <div className="space-y-2">
            {G3_SEOUL_PLAN_OVERVIEW.subPlans.map((plan) => (
              <div
                key={plan.id}
                className="p-3 rounded-lg border border-slate-200 bg-slate-50/60 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold text-slate-900">
                    {plan.title}{' '}
                    <span className="font-mono-num text-[10px] font-normal text-slate-500">
                      ({plan.announcedDate})
                    </span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-950 font-mono-num text-[11px] font-bold whitespace-nowrap">
                    {plan.budget}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">{plan.detail}</p>
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {plan.regions.map((rid) => (
                    <button
                      key={rid}
                      type="button"
                      onClick={() => onSelectRegion(rid)}
                      className="px-2 py-0.5 rounded bg-white border border-slate-200 hover:border-amber-500 text-[10px] font-semibold text-slate-700 cursor-pointer transition-colors"
                    >
                      {REGION_MAP[rid].shortName} 상세 →
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 325개 전역 역세권 규제 완화 & 11개 자치구 공공기여 50%→30% 완화 */}
      <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="text-[11px] font-mono-num font-bold text-emerald-700">
              {STATION_RELAXATION_202605.announcedDate}
            </div>
            <h3 className="text-sm font-bold text-slate-900 mt-0.5">
              325개 全 역세권 규제 완화 &amp; 공공기여 50%→30%
            </h3>
          </div>
          <Building2 className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-[10px] text-slate-500 font-semibold">일반상업 상향 대상</div>
            <div className="font-mono-num font-extrabold text-slate-900 mt-0.5">
              153 → 325개역 (+172)
            </div>
            <div className="text-[10px] text-slate-500 mt-0.5">
              일반 250m · 환승/지역중심 350m
            </div>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200">
            <div className="text-[10px] text-emerald-800 font-semibold">
              11개 자치구 공공기여 완화
            </div>
            <div className="font-mono-num font-extrabold text-emerald-950 mt-0.5">
              50% → 30% (-20%p)
            </div>
            <div className="text-[10px] text-emerald-800 mt-0.5">
              공시지가 평균 60% 이하 자치구
            </div>
          </div>
        </div>

        {selectedRegion && regionPlan ? (
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-900">
                {selectedRegion.name} 공공기여 30% 완화 해당 자치구
              </span>
              <span
                className={`font-mono-num text-[11px] font-bold ${
                  eligibleDistricts.length > 0 ? 'text-emerald-700' : 'text-slate-500'
                }`}
              >
                {eligibleDistricts.length > 0 ? `${eligibleDistricts.length}개구 해당` : '해당 없음'}
              </span>
            </div>
            {eligibleDistricts.length > 0 && (
              <div className="text-xs font-bold text-emerald-900">
                {eligibleDistricts.join(' · ')}
              </div>
            )}
            <p className="text-[11px] text-slate-600 leading-relaxed">
              {regionPlan.stationRelaxationNote}
            </p>
          </div>
        ) : (
          <div className="space-y-1.5 text-xs">
            <div className="text-[11px] font-bold text-slate-700">
              공공기여 30% 완화 11개 자치구 권역별 분포
            </div>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
              {REGIONS.map((reg) => {
                const dists = getStationRelaxationDistricts(reg.id);
                return (
                  <button
                    key={reg.id}
                    type="button"
                    onClick={() => onSelectRegion(reg.id)}
                    className="w-full px-3 py-2 bg-white hover:bg-slate-50 flex items-center justify-between gap-2 text-left cursor-pointer transition-colors"
                  >
                    <span className="text-xs font-bold text-slate-900 shrink-0">
                      {reg.shortName}
                    </span>
                    <span
                      className={`text-[11px] truncate ${
                        dists.length > 0 ? 'text-emerald-800 font-semibold' : 'text-slate-400'
                      }`}
                    >
                      {dists.length > 0 ? `${dists.join('·')} (${dists.length})` : '해당 없음 (일반상업 상향만 적용)'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Triple-Overlap Hub Quick Explorer */}
      <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
            <CheckCircle2 className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
            <span>3층 레이어 중첩 핵심 수혜지 (8+1)</span>
          </div>
          <button
            type="button"
            onClick={onActivateTripleOverlap}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold cursor-pointer transition-colors whitespace-nowrap"
          >
            <MapPin className="w-3 h-3" aria-hidden="true" />
            <span>지도 필터로 모아보기</span>
          </button>
        </div>

        <p className="text-[11px] text-slate-600 leading-relaxed">
          Layer 1(공간 위계·혁신축) + Layer 2(정비가능구역·보정계수) + Layer 3(G3 4대 광역도심·23.3조 집중투자)이 모두 겹치는 핵심 수혜 거점입니다.
        </p>

        <div className="flex flex-wrap gap-1.5">
          {[...TRIPLE_OVERLAP_HUB_IDS, 'godeok-gangil'].map((id) => {
            const label =
              id === 'godeok-gangil'
                ? '★ 고덕·강일'
                : id === 'gasan-daerim'
                  ? '★ 가산·구로'
                  : id === 'changdong-sanggye'
                    ? '★ 창동·상계'
                    : HUB_MAP[id]?.name ?? id;
            const isCurrent = selectedHubId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectHub(id)}
                className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                  isCurrent
                    ? 'bg-[#0F172A] border-[#0F172A] text-amber-300'
                    : 'bg-white border-amber-200 text-slate-800 hover:border-amber-500'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
