import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  ChevronDown,
  ChevronUp,
  Compass,
  MapPin,
  Search,
  Sparkles,
  Train,
  X,
} from 'lucide-react';
import type { RegionId } from '../types/planning';
import {
  filterLivingZones,
  getDistrictCounts,
  getRegionLivingZonePlan,
  resolveInitialLivingZoneSelection,
} from '../utils/livingZoneLogic';

interface LivingZonePanelProps {
  regionId: RegionId;
  regionName: string;
  selectedHubId: string | null;
  onJumpToDongnam: () => void;
}

export function LivingZonePanel({
  regionId,
  regionName,
  selectedHubId,
  onJumpToDongnam,
}: LivingZonePanelProps) {
  const plan = useMemo(() => getRegionLivingZonePlan(regionId), [regionId]);

  const initialSelection = useMemo(
    () => resolveInitialLivingZoneSelection(plan, selectedHubId),
    [plan, selectedHubId],
  );

  const [selectedDistrict, setSelectedDistrict] = useState<string>(
    initialSelection.districtName,
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(
    initialSelection.zoneId,
  );
  const [expandedDongs, setExpandedDongs] = useState<Record<string, boolean>>({});

  // Sync default selection when region or hub changes
  useEffect(() => {
    setSelectedDistrict(initialSelection.districtName);
    setSelectedZoneId(initialSelection.zoneId);
    setSearchQuery('');
    setExpandedDongs({});
  }, [initialSelection.districtName, initialSelection.zoneId, regionId]);

  const districtCounts = useMemo(
    () => (plan ? getDistrictCounts(plan) : []),
    [plan],
  );

  const filteredZones = useMemo(() => {
    if (!plan) return [];
    return filterLivingZones(plan.livingZones, {
      districtName: selectedDistrict,
      searchQuery,
    });
  }, [plan, selectedDistrict, searchQuery]);

  const activeZone = useMemo(() => {
    if (filteredZones.length === 0) return null;
    const found = filteredZones.find((z) => z.id === selectedZoneId);
    return found ?? filteredZones[0];
  }, [filteredZones, selectedZoneId]);

  // Reset expanded dong state cleanly when switching active living zone
  useEffect(() => {
    if (!activeZone) return;
    const q = searchQuery.trim().toLowerCase();
    const matchedDong = q
      ? activeZone.dongDetails.find(
          (d) =>
            d.name.toLowerCase().includes(q) ||
            d.majorPlans.toLowerCase().includes(q) ||
            d.physicalIssues.toLowerCase().includes(q) ||
            d.socialIssues.toLowerCase().includes(q),
        )
      : null;

    const defaultOpenDong = matchedDong?.name ?? activeZone.dongDetails[0]?.name;
    setExpandedDongs(defaultOpenDong ? { [defaultOpenDong]: true } : {});
  }, [activeZone, searchQuery]);

  if (!plan) {
    return (
      <section
        aria-label="세부 주거생활권 분석 안내"
        className="p-5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-3"
      >
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
          <h3 className="text-sm font-bold text-slate-900">
            {regionName} 2030 주거생활권계획 반영 대기 중
          </h3>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed break-keep">
          현재 세부 주거생활권(동 단위) 정밀 데이터는{' '}
          <strong className="text-slate-900">동남권(서초·강남·송파·강동 · 22개 생활권 · 85개 행정동)</strong>
          이 먼저 구축되어 있습니다. {regionName} 2030 주거생활권계획 PDF를 추가로
          업로드하면 동일한 구조로 즉시 확장됩니다.
        </p>
        <button
          type="button"
          onClick={onJumpToDongnam}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
        >
          <Compass className="w-3.5 h-3.5 text-teal-300" aria-hidden="true" />
          <span>동남권 세부 주거생활권(동 단위) 보기</span>
        </button>
      </section>
    );
  }

  const activeDistrictSummary =
    selectedDistrict !== 'all'
      ? plan.districtSummaries.find((d) => d.districtName === selectedDistrict)
      : null;

  const allDongsExpanded =
    activeZone !== null &&
    activeZone.dongDetails.length > 0 &&
    activeZone.dongDetails.every((d) => expandedDongs[d.name]);

  const toggleDong = (dongName: string) => {
    setExpandedDongs((prev) => ({
      ...prev,
      [dongName]: !prev[dongName],
    }));
  };

  const toggleAllDongs = () => {
    if (!activeZone) return;
    if (allDongsExpanded) {
      setExpandedDongs({});
    } else {
      const next: Record<string, boolean> = {};
      for (const d of activeZone.dongDetails) {
        next[d.name] = true;
      }
      setExpandedDongs(next);
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Region Living Zone Plan Summary */}
      <section
        aria-label={`${plan.documentTitle} 개요`}
        className="p-4 rounded-lg border border-slate-200 bg-slate-50/70 space-y-3"
      >
        <div>
          <div className="text-[11px] font-mono-num font-bold text-teal-700 tracking-wide">
            2030 RESIDENTIAL LIVING ZONES · {plan.totalDistricts}개 자치구 ·{' '}
            {plan.totalZones}개 생활권 · {plan.totalDongs}개 행정동
          </div>
          <h3 className="text-sm font-bold text-slate-900 mt-0.5">
            {plan.documentTitle}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {plan.sourceSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/90">
          <div>
            <div className="text-[10px] font-semibold text-slate-500">계획 면적</div>
            <div className="text-xs font-bold font-mono-num text-slate-900 mt-0.5">
              {plan.totalAreaSqKm.toFixed(1)}㎢
            </div>
          </div>
          <div>
            <div className="text-[10px] font-semibold text-slate-500">거주 인구</div>
            <div className="text-xs font-bold font-mono-num text-slate-900 mt-0.5">
              {(plan.totalPopulation / 10000).toFixed(1)}만명
            </div>
          </div>
          <div>
            <div className="text-[10px] font-semibold text-slate-500">총 세대수</div>
            <div className="text-xs font-bold font-mono-num text-slate-900 mt-0.5">
              {(plan.totalHouseholds / 10000).toFixed(1)}만세대
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed break-keep">
          {plan.commonDirectionSummary}
        </p>
      </section>

      {/* 2. District Filter & Search Controls */}
      <div className="space-y-2.5">
        <div
          role="group"
          aria-label="자치구 필터"
          className="flex flex-wrap gap-1.5"
        >
          <button
            type="button"
            onClick={() => setSelectedDistrict('all')}
            aria-pressed={selectedDistrict === 'all'}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              selectedDistrict === 'all'
                ? 'bg-[#0F172A] text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            전체 <span className="font-mono-num opacity-80">{plan.totalZones}</span>
          </button>

          {districtCounts.map((item) => {
            const isActive = selectedDistrict === item.districtName;
            return (
              <button
                key={item.districtName}
                type="button"
                onClick={() => setSelectedDistrict(item.districtName)}
                aria-pressed={isActive}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-teal-700 text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-teal-300 hover:bg-teal-50/50'
                }`}
              >
                {item.districtName}{' '}
                <span className="font-mono-num opacity-80">{item.zoneCount}</span>
              </button>
            );
          })}
        </div>

        {activeDistrictSummary && (
          <div className="px-3 py-2 rounded-md border border-teal-200/80 bg-teal-50/40 text-[11px] text-slate-700 leading-relaxed">
            <span className="font-bold text-teal-900">
              {activeDistrictSummary.districtName} 관리방향
            </span>
            <span className="text-slate-400 mx-1.5">·</span>
            <span className="font-mono-num text-slate-600">
              {activeDistrictSummary.areaSqKm}㎢ /{' '}
              {activeDistrictSummary.households.toLocaleString()}세대
            </span>
            <div className="mt-0.5 text-slate-700">
              {activeDistrictSummary.managementFocus}
            </div>
          </div>
        )}

        {/* Search Input */}
        <div className="relative">
          <label htmlFor="living-zone-search" className="sr-only">
            행정동, 생활권 또는 정비사업 검색
          </label>
          <Search
            className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="living-zone-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="행정동·생활권·정비사업 검색 (예: 압구정, 마천2동, 둔촌1동)"
            className="w-full pl-8 pr-8 py-1.5 rounded-md border border-slate-200 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-600"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="검색어 지우기"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* 3. Living Zone Selector Grid */}
      {filteredZones.length === 0 ? (
        <div className="p-5 rounded-lg border border-slate-200 bg-slate-50 text-center space-y-2">
          <p className="text-xs text-slate-600">
            “<strong className="text-slate-900">{searchQuery}</strong>”에 해당하는
            세부 주거생활권이 없습니다.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedDistrict('all');
              setSearchQuery('');
            }}
            className="px-3 py-1 rounded-md border border-slate-300 bg-white hover:bg-slate-100 text-[11px] font-bold text-slate-700 cursor-pointer"
          >
            필터 초기화
          </button>
        </div>
      ) : (
        <>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold text-slate-600">
                세부 주거생활권 선택 ({filteredZones.length}곳)
              </span>
              <span className="text-[10px] font-mono-num text-slate-400">
                클릭하여 동 단위 분석 보기
              </span>
            </div>
            <div
              role="listbox"
              aria-label="세부 주거생활권 목록"
              className="grid grid-cols-2 gap-1.5 max-h-44 overflow-y-auto report-scroll pr-0.5"
            >
              {filteredZones.map((zone) => {
                const isSelected = activeZone?.id === zone.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => setSelectedZoneId(zone.id)}
                    className={`text-left px-2.5 py-2 rounded-md border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-teal-700 bg-teal-700 text-white'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-teal-400 hover:bg-teal-50/40'
                    }`}
                  >
                    <div className="text-xs font-bold truncate">
                      {zone.name.replace(' 주거생활권', '')}
                    </div>
                    <div
                      className={`text-[10px] font-mono-num mt-0.5 truncate ${
                        isSelected ? 'text-teal-100' : 'text-slate-500'
                      }`}
                    >
                      {zone.districtName} · {zone.dongs.length}개동 ·{' '}
                      {zone.areaSqKm}㎢
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Active Living Zone Full Report */}
          {activeZone && (
            <article
              aria-label={`${activeZone.name} 상세 분석`}
              className="space-y-3.5 pt-2 border-t border-slate-200"
            >
              {/* Zone Header */}
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="text-base font-bold text-slate-900 tracking-tight">
                    {activeZone.name}
                  </h4>
                  <span className="text-[11px] font-mono-num font-semibold text-slate-500 shrink-0">
                    {activeZone.districtName} · {activeZone.pdfPages}
                  </span>
                </div>

                <div className="text-[11px] font-mono-num text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span>면적 {activeZone.areaSqKm}㎢</span>
                  <span className="text-slate-300">·</span>
                  <span>인구 {activeZone.population.toLocaleString()}명</span>
                  <span className="text-slate-300">·</span>
                  <span>{activeZone.households.toLocaleString()}세대</span>
                  <span className="text-slate-300">·</span>
                  <span>건축물 {activeZone.buildingsCount.toLocaleString()}동</span>
                </div>

                <div className="text-xs text-slate-700">
                  <span className="font-semibold text-slate-500">관할 행정동: </span>
                  <span className="font-medium text-slate-900">
                    {activeZone.dongs.join(' · ')}
                  </span>
                </div>

                <div className="text-[11px] text-teal-800 font-semibold">
                  핵심 정비유형: {activeZone.redevModes.join('  /  ')}
                </div>
              </div>

              {/* ① 노후 주거지 정비 방향 */}
              <div className="p-3.5 rounded-lg border border-slate-200 bg-white space-y-2">
                <div className="flex items-center gap-1.5">
                  <Building2
                    className="w-3.5 h-3.5 text-emerald-700 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-mono-num text-[11px] font-bold text-emerald-700">
                    01
                  </span>
                  <h5 className="text-xs font-bold text-slate-900">
                    노후 주거지 정비 방향
                  </h5>
                </div>
                <p className="text-xs font-semibold text-slate-800 leading-relaxed break-keep">
                  {activeZone.agingRedevelopmentDirection.summary}
                </p>
                <ul className="space-y-1.5">
                  {activeZone.agingRedevelopmentDirection.points.map((pt, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed break-keep"
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* ② 생활인프라·교통 보완 과제 */}
              <div className="p-3.5 rounded-lg border border-slate-200 bg-white space-y-2">
                <div className="flex items-center gap-1.5">
                  <Train
                    className="w-3.5 h-3.5 text-indigo-700 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-mono-num text-[11px] font-bold text-indigo-700">
                    02
                  </span>
                  <h5 className="text-xs font-bold text-slate-900">
                    생활인프라·교통 보완 과제
                  </h5>
                </div>
                <p className="text-xs font-semibold text-slate-800 leading-relaxed break-keep">
                  {activeZone.infraTransitTasks.summary}
                </p>
                <ul className="space-y-1.5">
                  {activeZone.infraTransitTasks.points.map((pt, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed break-keep"
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-1.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* ③ 향후 주거환경 변화 핵심 포인트 */}
              <div className="p-3.5 rounded-lg border border-teal-200 bg-teal-50/40 space-y-2">
                <div className="flex items-center gap-1.5">
                  <Sparkles
                    className="w-3.5 h-3.5 text-teal-700 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-mono-num text-[11px] font-bold text-teal-700">
                    03
                  </span>
                  <h5 className="text-xs font-bold text-teal-950">
                    향후 주거환경 변화 핵심 포인트
                  </h5>
                </div>
                <p className="text-xs font-bold text-[#0F172A] leading-relaxed break-keep">
                  {activeZone.futureEnvironmentHighlights.summary}
                </p>
                <ul className="space-y-1.5">
                  {activeZone.futureEnvironmentHighlights.points.map((pt, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-xs text-slate-800 leading-relaxed break-keep"
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-teal-600 mt-1.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* 행정동 단위 세부 분석 (Accordion) */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-bold text-slate-900">
                    행정동 단위 세부 현황 ({activeZone.dongDetails.length}개 동)
                  </div>
                  <button
                    type="button"
                    onClick={toggleAllDongs}
                    className="text-[11px] font-semibold text-teal-700 hover:text-teal-900 cursor-pointer whitespace-nowrap"
                  >
                    {allDongsExpanded ? '모두 접기' : '모두 펼치기'}
                  </button>
                </div>

                <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white overflow-hidden">
                  {activeZone.dongDetails.map((dong) => {
                    const isOpen = Boolean(expandedDongs[dong.name]);
                    return (
                      <div key={dong.name}>
                        <button
                          type="button"
                          onClick={() => toggleDong(dong.name)}
                          aria-expanded={isOpen}
                          className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <span className="text-xs font-bold text-slate-900">
                              {dong.name}
                            </span>
                            <span className="text-[11px] text-slate-500 ml-2 truncate">
                              {dong.locationNote}
                            </span>
                          </div>
                          {isOpen ? (
                            <ChevronUp
                              className="w-4 h-4 text-slate-400 shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <ChevronDown
                              className="w-4 h-4 text-slate-400 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </button>

                        {isOpen && (
                          <div className="px-3.5 pb-3.5 pt-1 bg-slate-50/60 space-y-2 text-xs">
                            <dl className="grid grid-cols-1 gap-1.5">
                              <div>
                                <dt className="text-[10px] font-bold text-slate-500">
                                  주거지 특성 · 인구구조
                                </dt>
                                <dd className="text-slate-800 leading-relaxed mt-0.5 break-keep">
                                  {dong.housingTrait} ({dong.demographicNote})
                                </dd>
                              </div>
                              <div>
                                <dt className="text-[10px] font-bold text-emerald-700">
                                  주요 정비·개발계획
                                </dt>
                                <dd className="text-slate-800 leading-relaxed mt-0.5 break-keep">
                                  {dong.majorPlans}
                                </dd>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-slate-200/80">
                                <div>
                                  <dt className="text-[10px] font-bold text-indigo-700">
                                    물리적·교통 보완
                                  </dt>
                                  <dd className="text-slate-700 leading-relaxed mt-0.5 break-keep">
                                    {dong.physicalIssues}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="text-[10px] font-bold text-amber-700">
                                    사회적·생활SOC 보완
                                  </dt>
                                  <dd className="text-slate-700 leading-relaxed mt-0.5 break-keep">
                                    {dong.socialIssues}
                                  </dd>
                                </div>
                              </div>
                            </dl>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </article>
          )}
        </>
      )}
    </div>
  );
}
