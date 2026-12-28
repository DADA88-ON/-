import { useEffect } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Target, TrendingUp, X } from 'lucide-react';
import { SEVEN_GOALS } from '../data/hubs';
import { REGIONS } from '../data/regions';
import type { GoalId, RegionId } from '../types/planning';
import { getGoalBeneficiaryRegions } from '../utils/mapLogic';

interface GoalsKpiBarProps {
  activeGoalId: GoalId | null;
  onOpenGoal: (goalId: GoalId) => void;
  onCloseGoal: () => void;
  onSelectRegionFromGoal: (regionId: RegionId) => void;
}

export function GoalsKpiBar({
  activeGoalId,
  onOpenGoal,
  onCloseGoal,
  onSelectRegionFromGoal,
}: GoalsKpiBarProps) {
  const activeGoal = activeGoalId
    ? SEVEN_GOALS.find((g) => g.id === activeGoalId) ?? null
    : null;

  useEffect(() => {
    if (!activeGoal) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseGoal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeGoal, onCloseGoal]);

  const beneficiaryRegions = activeGoal
    ? getGoalBeneficiaryRegions(activeGoal.id, SEVEN_GOALS, REGIONS)
    : [];

  return (
    <>
      <section
        aria-label="2040 서울도시기본계획 7대 목표 요약 바"
        className="bg-slate-50 border-b border-slate-200"
      >
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 py-2 flex items-center gap-3 overflow-x-auto">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F172A] whitespace-nowrap shrink-0 pr-2 border-r border-slate-300">
            <Target className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
            <span>2040 7대 목표</span>
          </div>

          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            {SEVEN_GOALS.map((goal) => {
              const isSelected = activeGoalId === goal.id;
              return (
                <button
                  key={goal.id}
                  type="button"
                  onClick={() => onOpenGoal(goal.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 ${
                    isSelected
                      ? 'bg-[#0F172A] border-[#0F172A] text-white font-semibold'
                      : 'bg-white border-slate-200 text-slate-700 font-medium hover:border-indigo-400 hover:text-indigo-900'
                  }`}
                >
                  <span
                    className={`font-mono-num text-[11px] font-bold ${
                      isSelected ? 'text-indigo-300' : 'text-indigo-600'
                    }`}
                  >
                    0{goal.order}
                  </span>
                  <span>{goal.shortTitle}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Accessible Goal Detail Modal */}
      {activeGoal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[1px]"
          onClick={onCloseGoal}
        >
          <div
            role="dialog"
            data-testid="goal-detail-modal"
            aria-modal="true"
            aria-labelledby="goal-modal-title"
            className="w-full max-w-2xl bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 bg-[#0F172A] text-white flex items-start justify-between gap-4">
              <div>
                <div className="text-[11px] font-mono-num text-indigo-300 font-semibold tracking-wide">
                  GOAL 0{activeGoal.order} · {activeGoal.category} · {activeGoal.pdfReference}
                </div>
                <h2
                  id="goal-modal-title"
                  className="text-lg sm:text-xl font-bold tracking-tight mt-1"
                >
                  {activeGoal.fullTitle}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                  {activeGoal.subtitle}
                </p>
              </div>
              <button
                type="button"
                aria-label="7대 목표 상세 닫기"
                onClick={onCloseGoal}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto report-scroll space-y-5">
              {/* Key Metric Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-4 py-3 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-xs font-semibold text-slate-500">
                  핵심 정량 지표 · 목표치
                </span>
                <span className="text-sm font-bold text-[#0F172A] font-mono-num">
                  {activeGoal.keyMetric}
                </span>
              </div>

              {/* Summary */}
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 mb-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                  <span>정책 핵심 요약</span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {activeGoal.summary}
                </p>
              </div>

              {/* Core Strategies */}
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 mb-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                  <span>주요 추진 전략 (2040 기본계획 원문 기준)</span>
                </div>
                <ul className="space-y-2">
                  {activeGoal.coreStrategies.map((strategy, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                    >
                      <span className="font-mono-num text-xs font-bold text-indigo-600 mt-0.5 shrink-0">
                        {idx + 1}.
                      </span>
                      <span>{strategy}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Real Estate Investment Implication */}
              <div className="p-4 rounded-lg bg-indigo-50/70 border border-indigo-200">
                <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-950 mb-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                  <span>부동산 투자 시사점</span>
                </div>
                <p className="text-sm text-indigo-950/90 leading-relaxed font-medium">
                  {activeGoal.investmentImplication}
                </p>
              </div>

              {/* Beneficiary Regions */}
              <div>
                <div className="text-xs font-bold text-slate-900 mb-2">
                  주요 수혜 권역 (클릭 시 해당 권역 분석으로 이동)
                </div>
                <div className="flex flex-wrap gap-2">
                  {beneficiaryRegions.map((region) => (
                    <button
                      key={region.id}
                      type="button"
                      onClick={() => {
                        onSelectRegionFromGoal(region.id);
                        onCloseGoal();
                      }}
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:border-indigo-500 hover:bg-indigo-50/60 text-xs font-semibold text-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: region.accentColor }}
                        aria-hidden="true"
                      />
                      <span>{region.name}</span>
                      <span className="text-[11px] font-normal text-slate-500">
                        ({region.districts.slice(0, 2).join('·')} 등)
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-500">
                ESC 키 또는 배경 클릭으로 닫기
              </span>
              <button
                type="button"
                onClick={onCloseGoal}
                className="px-3.5 py-1.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                지도로 돌아가기
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
