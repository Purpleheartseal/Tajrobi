import React, { useState, useMemo, useRef } from 'react';
import {
  Plus,
  Trash2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Eye,
  Compass,
} from 'lucide-react';
import {
  parseMathExpression,
  numericDerivative,
  findSpecialPoints,
  MathParams,
} from '../utils/mathEngine';
import { MathTex } from './MathTex';

interface FnEntry {
  id: string;
  label: string;
  expr: string;
  color: string;
  visible: boolean;
}

const COLORS = ['#4f46e5', '#e11d48', '#0d9488', '#d97706'];

const GRAPH_PRESETS = [
  {
    id: 'cubic-extrema',
    title: 'چندجمله‌ای درجه ۳ و اکسترمم',
    badge: 'دوازدهم — مشتق',
    fns: ['a*x^3 - 3*b*x + c', ''],
    params: { a: 0.5, b: 1.5, c: 0 },
    x0: 1,
    showDeriv: true,
    showTangent: true,
    showInverse: false,
  },
  {
    id: 'limit-hole',
    title: 'رفع ابهام 0/0 و حد',
    badge: 'یازدهم — حد',
    fns: ['(x^2 - 4)/(x - 2)', 'x + 2'],
    params: { a: 1, b: 1, c: 0 },
    x0: 2,
    showDeriv: false,
    showTangent: false,
    showInverse: false,
  },
  {
    id: 'exp-log-inv',
    title: 'تقارن نمایی و لگاریتم',
    badge: 'یازدهم — نمایی/لگاریتم',
    fns: ['2^x', 'log2(x)'],
    params: { a: 1, b: 1, c: 0 },
    x0: 1,
    showDeriv: false,
    showTangent: true,
    showInverse: true,
  },
  {
    id: 'abs-floor',
    title: 'قدرمطلق و جزء صحیح [x]',
    badge: 'یازدهم — تابع',
    fns: ['abs(x - a) + b', '[x]'],
    params: { a: 1, b: -1, c: 0 },
    x0: 1,
    showDeriv: false,
    showTangent: false,
    showInverse: false,
  },
  {
    id: 'trig-tan',
    title: 'سینوس و تانژانت متناوب',
    badge: 'دوازدهم — مثلثات',
    fns: ['a*sin(b*x)', 'tan(x)'],
    params: { a: 2, b: 1, c: 0 },
    x0: 0.8,
    showDeriv: true,
    showTangent: true,
    showInverse: false,
  },
  {
    id: 'homographic',
    title: 'تابع هموگرافیک و مجانب‌ها',
    badge: 'دوازدهم — حد بی‌نهایت',
    fns: ['(2*x + 1)/(x - 1)', ''],
    params: { a: 1, b: 1, c: 0 },
    x0: 2.5,
    showDeriv: false,
    showTangent: true,
    showInverse: true,
  },
];

const KEYPAD_KEYS = ['x', '^2', '^3', 'sqrt(', 'abs(', '[x]', 'sin(', 'cos(', 'tan(', 'ln(', 'log(', 'pi', 'a', 'b', 'c'];

const W = 720;
const H = 420;

export const GraphCalculusBench: React.FC = () => {
  const [entries, setEntries] = useState<FnEntry[]>([
    { id: 'f1', label: 'f(x)', expr: '0.5*x^3 - 3*x', color: COLORS[0], visible: true },
    { id: 'f2', label: 'g(x)', expr: '', color: COLORS[1], visible: true },
  ]);
  const [activeInputId, setActiveInputId] = useState('f1');
  const [params, setParams] = useState<MathParams>({ a: 1, b: 1, c: 0 });
  const [view, setView] = useState({ cx: 0, cy: 0, spanX: 12 }); // x from cx - spanX/2 to cx + spanX/2
  const [x0, setX0] = useState(1.2);
  const [showTangent, setShowTangent] = useState(true);
  const [showDeriv, setShowDeriv] = useState(true);
  const [showInverse, setShowInverse] = useState(false);
  const [showSpecials, setShowSpecials] = useState(true);
  const [showLimitScope, setShowLimitScope] = useState(true);
  const [piGrid, setPiGrid] = useState(false);

  const dragRef = useRef<{ startX: number; startY: number; origCx: number; origCy: number } | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const aspect = H / W;
  const spanY = view.spanX * aspect;
  const xMin = view.cx - view.spanX / 2;
  const xMax = view.cx + view.spanX / 2;
  const yMin = view.cy - spanY / 2;
  const yMax = view.cy + spanY / 2;

  const mapX = (x: number) => ((x - xMin) / (xMax - xMin)) * W;
  const mapY = (y: number) => H - ((y - yMin) / (yMax - yMin)) * H;

  const parsedEntries = useMemo(
    () =>
      entries.map((e) => ({
        ...e,
        parsed: e.expr.trim() ? parseMathExpression(e.expr) : { fn: null, error: null },
      })),
    [entries]
  );

  const primaryFn = parsedEntries[0]?.parsed.fn ?? null;
  const secondaryFn = parsedEntries[1]?.parsed.fn ?? null;

  const specialPoints = useMemo(() => {
    if (!primaryFn || !showSpecials) return [];
    return findSpecialPoints(primaryFn, params, xMin, xMax, secondaryFn);
  }, [primaryFn, secondaryFn, params, xMin, xMax, showSpecials]);

  // Build polyline segments for any compiled function (splitting cleanly on asymptotes/jumps)
  const buildSegments = (fn: (x: number) => number, samples = 360): string[] => {
    const segs: string[] = [];
    let cur: string[] = [];
    let prevY: number | null = null;
    const maxJump = spanY * 1.1;

    for (let i = 0; i <= samples; i++) {
      const x = xMin + (i / samples) * (xMax - xMin);
      const y = fn(x);
      if (!isFinite(y) || y < yMin - spanY * 2 || y > yMax + spanY * 2) {
        if (cur.length > 1) segs.push(cur.join(' '));
        cur = [];
        prevY = null;
        continue;
      }
      if (prevY !== null && Math.abs(y - prevY) > maxJump) {
        if (cur.length > 1) segs.push(cur.join(' '));
        cur = [];
      }
      cur.push(`${mapX(x).toFixed(1)},${mapY(y).toFixed(1)}`);
      prevY = y;
    }
    if (cur.length > 1) segs.push(cur.join(' '));
    return segs;
  };

  // Inverse reflection segments (x, y) -> (y, x)
  const buildInverseSegments = (fn: (x: number) => number): string[] => {
    const segs: string[] = [];
    let cur: string[] = [];
    let prevY: number | null = null;
    const scanMin = Math.min(xMin, yMin) - 2;
    const scanMax = Math.max(xMax, yMax) + 2;
    for (let i = 0; i <= 320; i++) {
      const t = scanMin + (i / 320) * (scanMax - scanMin);
      const y = fn(t);
      if (!isFinite(y) || y < xMin - spanY || y > xMax + spanY) {
        if (cur.length > 1) segs.push(cur.join(' '));
        cur = [];
        prevY = null;
        continue;
      }
      if (prevY !== null && Math.abs(y - prevY) > spanY) {
        if (cur.length > 1) segs.push(cur.join(' '));
        cur = [];
      }
      // Mirror: plot (y, t)
      cur.push(`${mapX(y).toFixed(1)},${mapY(t).toFixed(1)}`);
      prevY = y;
    }
    if (cur.length > 1) segs.push(cur.join(' '));
    return segs;
  };

  // Probe evaluations at x0
  const y0 = primaryFn ? primaryFn(x0, params) : NaN;
  const slope0 = primaryFn ? numericDerivative(primaryFn, x0, params) : NaN;
  const leftLim = primaryFn ? primaryFn(x0 - 1e-4, params) : NaN;
  const rightLim = primaryFn ? primaryFn(x0 + 1e-4, params) : NaN;
  const hasLimit = isFinite(leftLim) && isFinite(rightLim) && Math.abs(leftLim - rightLim) < 0.05;
  const isCont = hasLimit && isFinite(y0) && Math.abs(y0 - (leftLim + rightLim) / 2) < 0.05;

  const handleLoadPreset = (pid: string) => {
    const p = GRAPH_PRESETS.find((x) => x.id === pid);
    if (!p) return;
    setEntries([
      { id: 'f1', label: 'f(x)', expr: p.fns[0], color: COLORS[0], visible: true },
      { id: 'f2', label: 'g(x)', expr: p.fns[1] ?? '', color: COLORS[1], visible: true },
    ]);
    setParams(p.params);
    setX0(p.x0);
    setShowDeriv(p.showDeriv);
    setShowTangent(p.showTangent);
    setShowInverse(p.showInverse);
    setView({ cx: 0, cy: 0, spanX: p.id === 'trig-tan' ? 4 * Math.PI : 12 });
    setPiGrid(p.id === 'trig-tan');
  };

  const handleAddEntry = () => {
    if (entries.length >= 4) return;
    const labels = ['f(x)', 'g(x)', 'h(x)', 'k(x)'];
    const idx = entries.length;
    const id = `f${Date.now().toString(36)}`;
    setEntries((prev) => [
      ...prev,
      { id, label: labels[idx] ?? `f${idx + 1}(x)`, expr: '', color: COLORS[idx % COLORS.length], visible: true },
    ]);
    setActiveInputId(id);
  };

  const insertKey = (token: string) => {
    setEntries((prev) =>
      prev.map((e) => (e.id === activeInputId ? { ...e, expr: e.expr + token } : e))
    );
  };

  // Grid ticks
  const stepX = piGrid ? Math.PI / 2 : view.spanX > 24 ? 4 : view.spanX > 10 ? 1 : 0.5;
  const stepY = spanY > 18 ? 4 : spanY > 8 ? 1 : 0.5;
  const xTicks: number[] = [];
  for (let gx = Math.ceil(xMin / stepX) * stepX; gx <= xMax; gx += stepX) {
    if (Math.abs(gx) > 1e-6) xTicks.push(gx);
  }
  const yTicks: number[] = [];
  for (let gy = Math.ceil(yMin / stepY) * stepY; gy <= yMax; gy += stepY) {
    if (Math.abs(gy) > 1e-6) yTicks.push(gy);
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Main Interactive Graph Plotter (8 cols) */}
        <div className="xl:col-span-8 space-y-3">
          <div className="rounded-3xl border-2 border-violet-200/80 dark:border-slate-700 bg-[#fbf8f1] dark:bg-[#0b1220] overflow-hidden shadow-md">
            {/* Plotter Top Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-violet-200/60 dark:border-slate-800 bg-violet-50/70 dark:bg-slate-900/80 text-xs font-bold">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowTangent((v) => !v)}
                  className={`px-2.5 py-1 rounded-lg border cursor-pointer transition-colors ${
                    showTangent
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  خط مماس
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeriv((v) => !v)}
                  className={`px-2.5 py-1 rounded-lg border cursor-pointer transition-colors ${
                    showDeriv
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  نمودار مشتق f&apos;(x)
                </button>
                <button
                  type="button"
                  onClick={() => setShowInverse((v) => !v)}
                  className={`px-2.5 py-1 rounded-lg border cursor-pointer transition-colors ${
                    showInverse
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  وارون (قرینه y=x)
                </button>
                <button
                  type="button"
                  onClick={() => setShowSpecials((v) => !v)}
                  className={`px-2.5 py-1 rounded-lg border cursor-pointer transition-colors ${
                    showSpecials
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  ریشه و اکسترمم
                </button>
                <button
                  type="button"
                  onClick={() => setPiGrid((v) => !v)}
                  className={`px-2.5 py-1 rounded-lg border cursor-pointer transition-colors ${
                    piGrid
                      ? 'bg-cyan-600 text-white border-cyan-600'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  محور π
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setView((v) => ({ ...v, spanX: Math.max(2, v.spanX * 0.72) }))}
                  title="بزرگ‌نمایی"
                  className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setView((v) => ({ ...v, spanX: Math.min(48, v.spanX * 1.38) }))}
                  title="کوچک‌نمایی"
                  className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setView({ cx: 0, cy: 0, spanX: 12 })}
                  title="بازنشانی نما"
                  className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Interactive SVG Coordinate Plane */}
            <div dir="ltr" className="w-full select-none touch-none overflow-hidden">
              <svg
                ref={svgRef}
                viewBox={`0 0 ${W} ${H}`}
                className="w-full h-auto block cursor-grab active:cursor-grabbing"
                onPointerDown={(e) => {
                  dragRef.current = {
                    startX: e.clientX,
                    startY: e.clientY,
                    origCx: view.cx,
                    origCy: view.cy,
                  };
                }}
                onPointerMove={(e) => {
                  if (!dragRef.current || !svgRef.current) return;
                  const rect = svgRef.current.getBoundingClientRect();
                  const dxPx = e.clientX - dragRef.current.startX;
                  const dyPx = e.clientY - dragRef.current.startY;
                  const dxMath = (dxPx / rect.width) * view.spanX;
                  const dyMath = (dyPx / rect.height) * spanY;
                  setView((v) => ({
                    ...v,
                    cx: dragRef.current!.origCx - dxMath,
                    cy: dragRef.current!.origCy + dyMath,
                  }));
                }}
                onPointerUp={() => {
                  dragRef.current = null;
                }}
                onPointerLeave={() => {
                  dragRef.current = null;
                }}
              >
                {/* Grid lines */}
                {xTicks.map((gx, idx) => (
                  <g key={`gx-${idx}`}>
                    <line
                      x1={mapX(gx)}
                      y1="0"
                      x2={mapX(gx)}
                      y2={H}
                      stroke="currentColor"
                      strokeWidth="0.7"
                      className="text-slate-300/70 dark:text-slate-800"
                    />
                    <text
                      x={mapX(gx)}
                      y={Math.min(H - 6, Math.max(14, mapY(0) + 14))}
                      textAnchor="middle"
                      fontSize="9.5"
                      className="fill-slate-400 font-mono"
                    >
                      {piGrid ? `${(gx / Math.PI).toFixed(1)}π` : Number(gx.toFixed(1))}
                    </text>
                  </g>
                ))}
                {yTicks.map((gy, idx) => (
                  <g key={`gy-${idx}`}>
                    <line
                      x1="0"
                      y1={mapY(gy)}
                      x2={W}
                      y2={mapY(gy)}
                      stroke="currentColor"
                      strokeWidth="0.7"
                      className="text-slate-300/70 dark:text-slate-800"
                    />
                    <text
                      x={Math.min(W - 14, Math.max(20, mapX(0) - 8))}
                      y={mapY(gy) + 3}
                      textAnchor="end"
                      fontSize="9.5"
                      className="fill-slate-400 font-mono"
                    >
                      {Number(gy.toFixed(1))}
                    </text>
                  </g>
                ))}

                {/* Main Axes */}
                <line x1="0" y1={mapY(0)} x2={W} y2={mapY(0)} stroke="#64748b" strokeWidth="1.8" />
                <line x1={mapX(0)} y1="0" x2={mapX(0)} y2={H} stroke="#64748b" strokeWidth="1.8" />
                <text x={W - 14} y={Math.max(14, mapY(0) - 6)} fontSize="12" fontWeight="800" className="fill-slate-500 font-mono">x</text>
                <text x={Math.min(W - 16, mapX(0) + 8)} y="16" fontSize="12" fontWeight="800" className="fill-slate-500 font-mono">y</text>

                {/* y = x mirror line when Inverse is toggled */}
                {showInverse && (
                  <line
                    x1={mapX(xMin)}
                    y1={mapY(xMin)}
                    x2={mapX(xMax)}
                    y2={mapY(xMax)}
                    stroke="#94a3b8"
                    strokeWidth="1.4"
                    strokeDasharray="6 4"
                  />
                )}

                {/* Inverse curve for f(x) */}
                {showInverse &&
                  primaryFn &&
                  buildInverseSegments((x) => primaryFn(x, params)).map((pts, i) => (
                    <polyline
                      key={`inv-${i}`}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="2.2"
                      strokeDasharray="5 3"
                      points={pts}
                    />
                  ))}

                {/* Derivative curve f'(x) */}
                {showDeriv &&
                  primaryFn &&
                  buildSegments((x) => numericDerivative(primaryFn, x, params), 280).map((pts, i) => (
                    <polyline
                      key={`der-${i}`}
                      fill="none"
                      stroke="#d97706"
                      strokeWidth="2.2"
                      strokeDasharray="6 4"
                      points={pts}
                    />
                  ))}

                {/* Plotted user functions */}
                {parsedEntries.map((entry) => {
                  if (!entry.visible || !entry.parsed.fn) return null;
                  const fn = entry.parsed.fn;
                  return buildSegments((x) => fn(x, params)).map((pts, i) => (
                    <polyline
                      key={`${entry.id}-${i}`}
                      fill="none"
                      stroke={entry.color}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={pts}
                    />
                  ));
                })}

                {/* Special Points (Roots, Extrema, Intersections) */}
                {specialPoints.map((pt, i) => {
                  const fill =
                    pt.kind === 'root'
                      ? '#0284c7'
                      : pt.kind === 'max'
                      ? '#e11d48'
                      : pt.kind === 'min'
                      ? '#10b981'
                      : '#7c3aed';
                  return (
                    <g key={`sp-${i}`}>
                      <circle cx={mapX(pt.x)} cy={mapY(pt.y)} r="5.2" fill={fill} stroke="#fff" strokeWidth="1.8" />
                      <text
                        x={mapX(pt.x) + 7}
                        y={mapY(pt.y) - 7}
                        fontSize="9.5"
                        fontWeight="800"
                        fill={fill}
                        fontFamily="monospace"
                      >
                        ({pt.x.toFixed(1)}, {pt.y.toFixed(1)})
                      </text>
                    </g>
                  );
                })}

                {/* Tangent Line & Probe Point at x0 */}
                {primaryFn && (
                  <g>
                    <line
                      x1={mapX(x0)}
                      y1="0"
                      x2={mapX(x0)}
                      y2={H}
                      stroke="#6366f1"
                      strokeWidth="1"
                      strokeDasharray="3 4"
                      opacity="0.5"
                    />
                    {showTangent && isFinite(y0) && isFinite(slope0) && (
                      <line
                        x1={mapX(xMin)}
                        y1={mapY(y0 + slope0 * (xMin - x0))}
                        x2={mapX(xMax)}
                        y2={mapY(y0 + slope0 * (xMax - x0))}
                        stroke="#e11d48"
                        strokeWidth="2.2"
                      />
                    )}
                    {isFinite(y0) ? (
                      <circle cx={mapX(x0)} cy={mapY(y0)} r="6.5" fill="#e11d48" stroke="#fff" strokeWidth="2" />
                    ) : (
                      hasLimit && (
                        <circle
                          cx={mapX(x0)}
                          cy={mapY((leftLim + rightLim) / 2)}
                          r="6.5"
                          fill="#ffffff"
                          stroke="#e11d48"
                          strokeWidth="2.6"
                        />
                      )
                    )}
                  </g>
                )}
              </svg>
            </div>
          </div>

          {/* Curated Math Presets Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {GRAPH_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleLoadPreset(p.id)}
                className="text-right p-2.5 rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 hover:border-violet-400 transition-all cursor-pointer space-y-1"
              >
                <div className="text-[10px] font-bold text-violet-600 dark:text-violet-400">{p.badge}</div>
                <div className="text-xs font-extrabold text-slate-800 dark:text-white leading-snug">{p.title}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Controls, Expression Inputs, Sliders & Live Calculus Microscope (4 cols) */}
        <div className="xl:col-span-4 space-y-4">
          {/* Function Inputs */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-800 dark:text-white flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-violet-600" />
                ضابطه توابع (تایپ آزاد)
              </span>
              {entries.length < 4 && (
                <button
                  type="button"
                  onClick={handleAddEntry}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  افزودن تابع
                </button>
              )}
            </div>

            <div className="space-y-2">
              {parsedEntries.map((entry, idx) => (
                <div key={entry.id} className="space-y-1">
                  <div
                    className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 transition-all ${
                      activeInputId === entry.id
                        ? 'border-violet-500 ring-2 ring-violet-500/20 bg-violet-50/40 dark:bg-violet-950/30'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setEntries((prev) =>
                          prev.map((e) => (e.id === entry.id ? { ...e, visible: !e.visible } : e))
                        )
                      }
                      title="نمایش / مخفی"
                      className="w-4 h-4 rounded-full shrink-0 cursor-pointer border-2 border-white shadow-sm"
                      style={{ backgroundColor: entry.visible ? entry.color : '#cbd5e1' }}
                    />
                    <span dir="ltr" className="text-xs font-mono font-bold text-slate-500 shrink-0">
                      {entry.label}=
                    </span>
                    <input
                      type="text"
                      dir="ltr"
                      value={entry.expr}
                      onFocus={() => setActiveInputId(entry.id)}
                      onChange={(e) =>
                        setEntries((prev) =>
                          prev.map((item) => (item.id === entry.id ? { ...item, expr: e.target.value } : item))
                        )
                      }
                      placeholder="مثلاً x^3 - 3x یا sin(2x)"
                      className="w-full bg-transparent text-xs sm:text-sm font-mono font-bold text-slate-900 dark:text-white outline-none"
                    />
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => setEntries((prev) => prev.filter((item) => item.id !== entry.id))}
                        className="text-slate-400 hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  {entry.parsed.error && (
                    <div className="text-[11px] font-bold text-rose-600 pr-2">{entry.parsed.error}</div>
                  )}
                </div>
              ))}
            </div>

            {/* Quick Math Keypad */}
            <div className="flex flex-wrap gap-1 pt-1" dir="ltr">
              {KEYPAD_KEYS.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => insertKey(k)}
                  className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-violet-100 dark:bg-slate-800 dark:hover:bg-violet-900/60 text-slate-700 dark:text-slate-200 font-mono text-[11px] font-bold cursor-pointer"
                >
                  {k}
                </button>
              ))}
            </div>

            {/* Interactive Parameters a, b, c */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              {(['a', 'b', 'c'] as const).map((k) => (
                <div key={k} className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono font-bold" dir="ltr">
                    <span className="text-violet-600 dark:text-violet-400">{k}</span>
                    <span>{params[k].toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    dir="ltr"
                    min={-4}
                    max={4}
                    step={0.5}
                    value={params[k]}
                    onChange={(e) => setParams((p) => ({ ...p, [k]: parseFloat(e.target.value) }))}
                    className="w-full accent-violet-600"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Live Point Probe, Tangent & Limit Microscope */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-800 dark:text-white flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-rose-500" />
                میکروسکوپ نقطه، حد و خط مماس روی f(x)
              </span>
              <button
                type="button"
                onClick={() => setShowLimitScope((v) => !v)}
                className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                حد چپ/راست
              </button>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span>نقطه بررسی روی محور طول‌ها</span>
                <span dir="ltr" className="font-mono text-rose-600 dark:text-rose-400">
                  x₀ = {x0.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                dir="ltr"
                min={Number(xMin.toFixed(1))}
                max={Number(xMax.toFixed(1))}
                step={0.05}
                value={Math.min(xMax, Math.max(xMin, x0))}
                onChange={(e) => setX0(parseFloat(e.target.value))}
                className="w-full accent-rose-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-center" dir="ltr">
              <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-800 p-2">
                <div className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300">f(x₀)</div>
                <div className="text-sm font-black font-mono mt-0.5">
                  {isFinite(y0) ? y0.toFixed(3) : 'تعریف‌نشده'}
                </div>
              </div>
              <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200/70 dark:border-rose-800 p-2">
                <div className="text-[10px] font-bold text-rose-700 dark:text-rose-300">شیب مماس f&apos;(x₀)</div>
                <div className="text-sm font-black font-mono mt-0.5">
                  {isFinite(slope0) ? slope0.toFixed(3) : 'مشتق‌ناپذیر'}
                </div>
              </div>
            </div>

            {showLimitScope && (
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-3 space-y-2 text-xs">
                <div className="grid grid-cols-2 gap-2 font-mono text-[11px]" dir="ltr">
                  <div className="text-sky-700 dark:text-sky-300">
                    lim(x₀⁻) ≈ {isFinite(leftLim) ? leftLim.toFixed(3) : '∞ / ∅'}
                  </div>
                  <div className="text-violet-700 dark:text-violet-300">
                    lim(x₀⁺) ≈ {isFinite(rightLim) ? rightLim.toFixed(3) : '∞ / ∅'}
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] font-bold pt-1 border-t border-slate-200 dark:border-slate-800">
                  <span>وضعیت در این نقطه:</span>
                  <span className={isCont ? 'text-emerald-600' : hasLimit ? 'text-amber-600' : 'text-rose-600'}>
                    {isCont ? 'پیوسته ✓' : hasLimit ? 'حد دارد ولی حفره دارد!' : 'ناپیوسته (حد ندارد)'}
                  </span>
                </div>
              </div>
            )}

            {isFinite(y0) && isFinite(slope0) && (
              <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/50 p-2.5 text-xs">
                <div className="text-[11px] font-bold text-amber-800 dark:text-amber-300 mb-1 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  معادله خط مماس در نقطه:
                </div>
                <MathTex
                  tex={`y = ${slope0.toFixed(2)}(x ${x0 >= 0 ? '-' : '+'} ${Math.abs(x0).toFixed(2)}) ${y0 >= 0 ? '+' : '-'} ${Math.abs(y0).toFixed(2)}`}
                  block
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
