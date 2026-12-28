import { Home, Sparkles, TrendingUp } from 'lucide-react';
import type { RegionalScorecard } from '../types/planning';
import {
  computeCompositeScore,
  computeRadarPolygonPoints,
} from '../utils/layer3Logic';

interface ScorecardSummaryProps {
  titleLabel: string;
  scorecard: RegionalScorecard;
  isTripleOverlap: boolean;
  isG3MetroCore: boolean;
}

const AXES = [
  {
    key: 'spatialHierarchy' as const,
    rationaleKey: 'spatial' as const,
    label: '공간 위계 (2040)',
    shortLabel: '공간위계',
    barClass: 'bg-indigo-600',
    textClass: 'text-indigo-700',
  },
  {
    key: 'redevFeasibility' as const,
    rationaleKey: 'feasibility' as const,
    label: '정비 사업성 (2030)',
    shortLabel: '정비사업성',
    barClass: 'bg-emerald-600',
    textClass: 'text-emerald-700',
  },
  {
    key: 'policyMomentum' as const,
    rationaleKey: 'momentum' as const,
    label: '최신 정책 모멘텀 (2026)',
    shortLabel: '정책모멘텀',
    barClass: 'bg-amber-600',
    textClass: 'text-amber-700',
  },
];

export function ScorecardSummary({
  titleLabel,
  scorecard,
  isTripleOverlap,
  isG3MetroCore,
}: ScorecardSummaryProps) {
  const composite = computeCompositeScore(scorecard);
  const cx = 66;
  const cy = 62;
  const maxR = 40;

  const gridLevels = [0.33, 0.66, 1];
  const axisAngles = [-90, 30, 150];
  const valuePolygon = computeRadarPolygonPoints(scorecard, cx, cy, maxR);

  const getVertex = (angleDeg: number, radius: number) => {
    const rad = (angleDeg * Math.PI) / 180;
    return {
      x: cx + Math.cos(rad) * radius,
      y: cy + Math.sin(rad) * radius,
    };
  };

  return (
    <section
      aria-label={`${titleLabel} 3개 레이어 종합 투자 스코어카드`}
      className="rounded-xl border border-slate-200 bg-white overflow-hidden"
    >
      {/* Compact Header Row */}
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 flex-wrap">
        <div className="min-w-0">
          <div className="text-[10px] font-mono-num font-bold text-slate-500 tracking-wide uppercase">
            3-LAYER COMPOSITE SCORECARD
          </div>
          <h3 className="text-xs sm:text-sm font-bold text-slate-900 truncate mt-0.5">
            {titleLabel} 종합 투자 스코어카드
          </h3>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {isTripleOverlap && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold whitespace-nowrap">
              <Sparkles className="w-3 h-3 text-amber-700" aria-hidden="true" />
              3중 호재 중첩
            </span>
          )}
          {isG3MetroCore && (
            <span className="px-2 py-0.5 rounded bg-[#0F172A] text-amber-300 text-[10px] font-bold whitespace-nowrap">
              ★ G3 광역도심
            </span>
          )}
          <div className="text-right pl-1">
            <span className="font-mono-num text-base font-extrabold text-slate-900">
              {composite.toFixed(1)}
            </span>
            <span className="font-mono-num text-[11px] text-slate-500 font-semibold">
              {' '}
              / 5.0
            </span>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* 5-Point 3-Axis Radar + Horizontal Progress Bars */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          {/* Compact 3-Axis Triangle Radar SVG */}
          <div className="sm:col-span-5 flex justify-center">
            <svg
              viewBox="0 0 132 114"
              className="w-[138px] h-[118px] overflow-visible select-none"
              role="img"
              aria-label={`3축 레이더 차트: 공간 위계 ${scorecard.spatialHierarchy}점, 정비 사업성 ${scorecard.redevFeasibility}점, 정책 모멘텀 ${scorecard.policyMomentum}점`}
            >
              {/* Concentric Triangle Grid */}
              {gridLevels.map((lvl) => {
                const pts = axisAngles
                  .map((a) => {
                    const p = getVertex(a, maxR * lvl);
                    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                  })
                  .join(' ');
                return (
                  <polygon
                    key={lvl}
                    points={pts}
                    fill={lvl === 1 ? '#F8FAFC' : 'none'}
                    stroke="#CBD5E1"
                    strokeWidth="0.9"
                    strokeDasharray={lvl === 1 ? undefined : '2 2'}
                  />
                );
              })}

              {/* Radial Spokes */}
              {axisAngles.map((a) => {
                const p = getVertex(a, maxR);
                return (
                  <line
                    key={a}
                    x1={cx}
                    y1={cy}
                    x2={p.x}
                    y2={p.y}
                    stroke="#CBD5E1"
                    strokeWidth="0.9"
                  />
                );
              })}

              {/* Value Polygon */}
              <polygon
                points={valuePolygon}
                fill="#4F46E5"
                fillOpacity="0.18"
                stroke="#3730A3"
                strokeWidth="2"
                strokeLinejoin="round"
              />

              {/* Colored Vertex Dots */}
              {[
                { angle: -90, val: scorecard.spatialHierarchy, color: '#4F46E5' },
                { angle: 30, val: scorecard.redevFeasibility, color: '#059669' },
                { angle: 150, val: scorecard.policyMomentum, color: '#D97706' },
              ].map((dot) => {
                const p = getVertex(dot.angle, (Math.max(0, Math.min(5, dot.val)) / 5) * maxR);
                return (
                  <circle
                    key={dot.angle}
                    cx={p.x}
                    cy={p.y}
                    r="3.2"
                    fill={dot.color}
                    stroke="#FFFFFF"
                    strokeWidth="1.4"
                  />
                );
              })}

              {/* Axis Labels */}
              <text
                x={cx}
                y="13"
                textAnchor="middle"
                fontSize="9"
                fontWeight="700"
                fill="#3730A3"
              >
                공간위계 {scorecard.spatialHierarchy.toFixed(1)}
              </text>
              <text
                x="108"
                y="98"
                textAnchor="middle"
                fontSize="9"
                fontWeight="700"
                fill="#047857"
              >
                정비 {scorecard.redevFeasibility.toFixed(1)}
              </text>
              <text
                x="24"
                y="98"
                textAnchor="middle"
                fontSize="9"
                fontWeight="700"
                fill="#B45309"
              >
                모멘텀 {scorecard.policyMomentum.toFixed(1)}
              </text>
            </svg>
          </div>

          {/* 3-Axis Horizontal Progress Bars */}
          <div className="sm:col-span-7 space-y-2.5">
            {AXES.map((axis) => {
              const score = scorecard[axis.key];
              const pct = Math.max(0, Math.min(100, (score / 5) * 100));
              return (
                <div key={axis.key}>
                  <div className="flex items-baseline justify-between gap-2 text-[11px]">
                    <span className="font-bold text-slate-800">{axis.label}</span>
                    <span className={`font-mono-num font-extrabold ${axis.textClass}`}>
                      {score.toFixed(1)}
                      <span className="text-slate-400 font-medium"> / 5.0</span>
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${axis.barClass}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                    {scorecard.rationale[axis.rationaleKey]}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2026~2030 Core Investment Strategy: 2-Column Split (실거주 관점 vs 투자 관점) */}
        <div className="pt-3 border-t border-slate-200">
          <div className="text-xs font-bold text-slate-900 mb-2.5">
            2026~2030 핵심 투자 전략 (실거주 관점 vs 투자 관점)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* 실거주 관점 */}
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-800">
                <Home className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>실거주 관점</span>
              </div>
              <p className="text-xs font-bold text-slate-900 leading-snug">
                {scorecard.strategySplit.endUserHeadline}
              </p>
              <ul className="space-y-1 pt-0.5">
                {scorecard.strategySplit.endUserPoints.map((pt, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-1.5 text-[11px] text-slate-600 leading-relaxed"
                  >
                    <span
                      className="w-1 h-1 rounded-full bg-indigo-500 mt-1.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 투자 관점 */}
            <div className="p-3 rounded-lg bg-amber-50/50 border border-amber-200/90 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-900">
                <TrendingUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>투자 관점</span>
              </div>
              <p className="text-xs font-bold text-slate-900 leading-snug">
                {scorecard.strategySplit.investorHeadline}
              </p>
              <ul className="space-y-1 pt-0.5">
                {scorecard.strategySplit.investorPoints.map((pt, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-1.5 text-[11px] text-slate-700 leading-relaxed"
                  >
                    <span
                      className="w-1 h-1 rounded-full bg-amber-600 mt-1.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
