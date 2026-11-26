import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
  fmtNum,
  fmtSign,
} from '../components/LabUI';
import { RichMathText } from '../components/MathTex';

/* =========================================================
   LAB 1-1: Cubic Function & Monotonicity Interval Explorer
   ========================================================= */
export const Lab1_1: React.FC = () => {
  const [mode, setMode] = useState<'cubic' | 'mono'>('cubic');
  const [a, setA] = useState(1);
  const [h, setH] = useState(1);
  const [k, setK] = useState(0);
  const [x1, setX1] = useState(-1);
  const [x2, setX2] = useState(2);
  const [showX2Compare, setShowX2Compare] = useState(false);

  const [monoPreset, setMonoPreset] = useState<'quad' | 'abs' | 'xplusabs' | 'cubicWave'>('cubicWave');

  const cx = 230;
  const cy = 145;
  const sx = 34;
  const sy = 20;
  const toX = (x: number) => cx + x * sx;
  const toY = (y: number) => cy - y * sy;

  const evalCubic = (x: number) => a * Math.pow(x - h, 3) + k;

  const evalMono = (x: number) => {
    if (monoPreset === 'quad') return 0.5 * (x - 1) * (x - 1) - 2;
    if (monoPreset === 'abs') return Math.abs(x) - 2;
    if (monoPreset === 'xplusabs') return x + Math.abs(x) - 1;
    return 0.4 * (x * x * x - 3 * x);
  };

  // Build SVG path
  const buildPath = (fn: (x: number) => number, xMin: number, xMax: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 160; i++) {
      const x = xMin + (i / 160) * (xMax - xMin);
      const y = fn(x);
      if (Math.abs(y) < 12) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  };

  // Build colored monotonicity segments
  const monoSegments = () => {
    if (monoPreset === 'quad') {
      return [
        { from: -5.5, to: 1, color: '#ef4444', label: 'اکیداً نزولی' },
        { from: 1, to: 5.5, color: '#10b981', label: 'اکیداً صعودی' },
      ];
    }
    if (monoPreset === 'abs') {
      return [
        { from: -5.5, to: 0, color: '#ef4444', label: 'اکیداً نزولی' },
        { from: 0, to: 5.5, color: '#10b981', label: 'اکیداً صعودی' },
      ];
    }
    if (monoPreset === 'xplusabs') {
      return [
        { from: -5.5, to: 0, color: '#f59e0b', label: 'ثابت (صعودی و نزولی)' },
        { from: 0, to: 5.5, color: '#10b981', label: 'اکیداً صعودی' },
      ];
    }
    return [
      { from: -5.5, to: -1, color: '#10b981', label: 'اکیداً صعودی' },
      { from: -1, to: 1, color: '#ef4444', label: 'اکیداً نزولی' },
      { from: 1, to: 5.5, color: '#10b981', label: 'اکیداً صعودی' },
    ];
  };

  const loX = Math.min(x1, x2);
  const hiX = Math.max(x1, x2);
  const yLo = mode === 'cubic' ? evalCubic(loX) : evalMono(loX);
  const yHi = mode === 'cubic' ? evalCubic(hiX) : evalMono(hiX);
  const cubicMonoLabel = a > 0 ? 'اکیداً صعودی روی R' : 'اکیداً نزولی روی R';

  const presetMeta = {
    quad: {
      tex: 'f(x) = \\frac{1}{2}(x - 1)^2 - 2',
      summary: 'روی $(-\\infty, 1]$ اکیداً نزولی و روی $[1, +\\infty)$ اکیداً صعودی',
    },
    abs: {
      tex: 'f(x) = |x| - 2',
      summary: 'روی $(-\\infty, 0]$ اکیداً نزولی و روی $[0, +\\infty)$ اکیداً صعودی',
    },
    xplusabs: {
      tex: 'f(x) = x + |x| - 1',
      summary: 'روی $(-\\infty, 0]$ ثابت و روی $[0, +\\infty)$ اکیداً صعودی ← روی کل $\\mathbb{R}$ صعودی (نه اکیداً)',
    },
    cubicWave: {
      tex: 'f(x) = 0.4(x^3 - 3x)',
      summary: 'روی $(-\\infty, -1]$ و $[1, +\\infty)$ اکیداً صعودی، و روی $[-1, 1]$ اکیداً نزولی',
    },
  }[monoPreset];

  const aTex = a === 1 ? '' : a === -1 ? '-' : fmtNum(a, 1);
  const hPart = h === 0 ? 'x' : `(x ${fmtSign(-h, 1)})`;
  const kPart = k === 0 ? '' : ` ${fmtSign(k, 1)}`;
  const cubicFormulaTex = `f(x) = ${aTex}${hPart}^3${kPart}`;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'cubic', label: 'تابع درجه ۳ و انتقال‌ها' },
                { value: 'mono', label: 'بازه‌های صعودی و نزولی' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 290" className="w-full h-auto max-h-[300px]">
            <defs>
              <clipPath id="clip12-1-1">
                <rect x="20" y="12" width="420" height="266" rx="10" />
              </clipPath>
            </defs>
            <rect
              x="20"
              y="12"
              width="420"
              height="266"
              rx="10"
              className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800"
              strokeWidth="1.2"
            />
            <g clipPath="url(#clip12-1-1)">
              {[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map((g) => (
                <line
                  key={`gx-${g}`}
                  x1={toX(g)}
                  y1="12"
                  x2={toX(g)}
                  y2="278"
                  className="stroke-slate-100 dark:stroke-slate-800/70"
                />
              ))}
              {[-6, -4, -2, 2, 4, 6].map((g) => (
                <line
                  key={`gy-${g}`}
                  x1="20"
                  y1={toY(g)}
                  x2="440"
                  y2={toY(g)}
                  className="stroke-slate-100 dark:stroke-slate-800/70"
                />
              ))}
              <line x1="20" y1={cy} x2="440" y2={cy} stroke="#64748b" strokeWidth="1.5" />
              <line x1={cx} y1="278" x2={cx} y2="12" stroke="#64748b" strokeWidth="1.5" />
              <text x="428" y={cy - 6} fontSize="11" fontWeight="800" className="fill-slate-500">x</text>
              <text x={cx + 7} y="25" fontSize="11" fontWeight="800" className="fill-slate-500">y</text>

              {mode === 'cubic' ? (
                <>
                  {showX2Compare && (
                    <path
                      d={buildPath((x) => x * x, -5.5, 5.5)}
                      fill="none"
                      stroke="#94a3b8"
                      strokeWidth="1.8"
                      strokeDasharray="5 4"
                    />
                  )}
                  <path
                    d={buildPath(evalCubic, -5.5, 5.5)}
                    fill="none"
                    stroke={a > 0 ? '#06b6d4' : '#f43f5e'}
                    strokeWidth="3"
                  />
                  {/* Symmetry center (h, k) */}
                  <circle cx={toX(h)} cy={toY(k)} r="6" fill="#6366f1" stroke="#fff" strokeWidth="2" />
                  <text x={toX(h) + 9} y={toY(k) - 7} fontSize="10.5" fontWeight="800" fill="#6366f1">
                    C({fmtNum(h, 1)}, {fmtNum(k, 1)})
                  </text>
                  {/* Comparison points x1, x2 */}
                  {[
                    { x: loX, y: yLo, lbl: 'x₁', col: '#10b981' },
                    { x: hiX, y: yHi, lbl: 'x₂', col: '#f59e0b' },
                  ].map((pt) =>
                    Math.abs(pt.y) <= 7 ? (
                      <g key={pt.lbl}>
                        <line
                          x1={toX(pt.x)}
                          y1={cy}
                          x2={toX(pt.x)}
                          y2={toY(pt.y)}
                          stroke={pt.col}
                          strokeWidth="1.4"
                          strokeDasharray="3 3"
                        />
                        <circle cx={toX(pt.x)} cy={toY(pt.y)} r="5" fill={pt.col} stroke="#fff" strokeWidth="1.5" />
                      </g>
                    ) : null
                  )}
                  <rect
                    x="28"
                    y="20"
                    width="155"
                    height="24"
                    rx="7"
                    className="fill-cyan-50 dark:fill-cyan-950/80 stroke-cyan-200 dark:stroke-cyan-800"
                  />
                  <text x="105" y="36" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0891b2">
                    {a > 0 ? 'x₁ < x₂ ⇒ f(x₁) < f(x₂)' : 'x₁ < x₂ ⇒ f(x₁) > f(x₂)'}
                  </text>
                </>
              ) : (
                <>
                  {monoSegments().map((seg, idx) => (
                    <path
                      key={idx}
                      d={buildPath(evalMono, seg.from, seg.to)}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="3.3"
                    />
                  ))}
                  {/* Legend */}
                  <rect x="28" y="20" width="248" height="24" rx="7" className="fill-slate-100/90 dark:fill-slate-900/90" />
                  <circle cx="42" cy="32" r="4.5" fill="#10b981" />
                  <text x="51" y="35.5" fontSize="9.5" fontWeight="700" className="fill-slate-700 dark:fill-slate-200">
                    Increasing (+)
                  </text>
                  <circle cx="128" cy="32" r="4.5" fill="#ef4444" />
                  <text x="137" y="35.5" fontSize="9.5" fontWeight="700" className="fill-slate-700 dark:fill-slate-200">
                    Decreasing (-)
                  </text>
                  <circle cx="218" cy="32" r="4.5" fill="#f59e0b" />
                  <text x="227" y="35.5" fontSize="9.5" fontWeight="700" className="fill-slate-700 dark:fill-slate-200">
                    Const
                  </text>
                </>
              )}
            </g>
          </svg>
        </div>
      }
      controls={
        mode === 'cubic' ? (
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              تنظیم پارامترهای تابع درجه ۳
            </h3>
            <SliderControl
              label="ضریب کشش و جهت"
              symbol="a"
              value={a}
              min={-2}
              max={2}
              step={0.5}
              accentClass="text-cyan-600"
              onChange={(v) => setA(Math.abs(v) < 0.1 ? (v >= 0 ? 0.5 : -0.5) : v)}
            />
            <SliderControl
              label="انتقال افقی (طول مرکز تقارن)"
              symbol="h"
              value={h}
              min={-3}
              max={3}
              step={0.5}
              accentClass="text-indigo-600"
              onChange={setH}
            />
            <SliderControl
              label="انتقال عمودی (عرض مرکز تقارن)"
              symbol="k"
              value={k}
              min={-3}
              max={3}
              step={0.5}
              accentClass="text-violet-600"
              onChange={setK}
            />
            <div className="grid grid-cols-2 gap-3 pt-1 border-t border-slate-100 dark:border-slate-800">
              <SliderControl label="نقطه تست ۱" symbol="x_1" value={x1} min={-2.5} max={2.5} step={0.5} accentClass="text-emerald-600" onChange={setX1} />
              <SliderControl label="نقطه تست ۲" symbol="x_2" value={x2} min={-2.5} max={2.5} step={0.5} accentClass="text-amber-600" onChange={setX2} />
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={showX2Compare}
                onChange={(e) => setShowX2Compare(e.target.checked)}
                className="rounded accent-cyan-600"
              />
              <span>
                <RichMathText text="نمایش نمودار $y = x^2$ برای مقایسه با $y = x^3$" />
              </span>
            </label>
          </div>
        ) : (
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              انتخاب تابع نمونه از کتاب درسی
            </h3>
            <SegmentedButtons
              value={monoPreset}
              onChange={setMonoPreset}
              options={[
                { value: 'cubicWave', label: 'درجه ۳ موجی' },
                { value: 'quad', label: 'سهمی' },
                { value: 'abs', label: 'قدرمطلق |x|' },
                { value: 'xplusabs', label: 'x + |x|' },
              ]}
            />
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-3 text-xs leading-7 text-slate-700 dark:text-slate-300">
              <RichMathText text={presetMeta.summary} />
            </div>
          </div>
        )
      }
      formula={
        <LiveFormulaCard
          title={mode === 'cubic' ? 'ضابطه و آزمون یکنوایی تابع درجه ۳' : 'تحلیل بازه‌های یکنوایی تابع'}
          formulaTex={mode === 'cubic' ? cubicFormulaTex : presetMeta.tex}
          substitutedTex={
            mode === 'cubic'
              ? `f(${fmtNum(loX, 1)}) = ${fmtNum(yLo, 2)}, \\quad f(${fmtNum(hiX, 1)}) = ${fmtNum(yHi, 2)}`
              : `x_1 < x_2 \\implies f(x_1) \\le f(x_2) \\;(\\text{صعودی}), \\quad f(x_1) \\ge f(x_2) \\;(\\text{نزولی})`
          }
          symbols={[
            { symbol: '(h, k)', meaning: 'مرکز تقارن نمودار درجه ۳ (نقطه عطف ساده)' },
            { symbol: 'a', meaning: 'ضریب تعیین‌کننده اکیداً صعودی ($a>0$) یا نزولی ($a<0$) بودن' },
            { symbol: 'D_f, R_f', meaning: 'دامنه و برد هر تابع $a(x-h)^3+k$ برابر $\\mathbb{R}$ است' },
          ]}
          insight="هر تابع اکیداً صعودی یا اکیداً نزولی حتماً یک‌به‌یک است. روی بازه $(0, 1)$ همیشه $x^3 < x^2$ و روی $(1, +\infty)$ همیشه $x^3 > x^2$ است."
        />
      }
      metrics={
        <>
          <MetricCard
            label="وضعیت یکنوایی"
            value={mode === 'cubic' ? (a > 0 ? 'Strictly ↑' : 'Strictly ↓') : monoPreset === 'xplusabs' ? 'Mono ↑' : 'Mixed'}
            sublabel={mode === 'cubic' ? cubicMonoLabel : 'بسته به زیربازه'}
            color={mode === 'cubic' ? (a > 0 ? 'emerald' : 'rose') : 'cyan'}
          />
          <MetricCard
            label="مرکز تقارن / مرز تغییر"
            value={mode === 'cubic' ? `(${fmtNum(h, 1)}, ${fmtNum(k, 1)})` : monoPreset === 'cubicWave' ? 'x = -1, 1' : monoPreset === 'quad' ? 'x = 1' : 'x = 0'}
            sublabel={mode === 'cubic' ? 'یک‌به‌یک و وارون‌پذیر' : 'نقطه تغییر روند'}
            color="indigo"
          />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 1-2: Two-Machine Function Composition (g -> f) & Domain Filter
   ========================================================= */
export const Lab1_2: React.FC = () => {
  const [preset, setPreset] = useState<'radQuad' | 'recip' | 'linearQuad'>('radQuad');
  const [xVal, setXVal] = useState(2.5);

  const presets = {
    radQuad: {
      label: 'f=√(x-1), g=x²-3',
      fTex: 'f(u) = \\sqrt{u - 1}',
      gTex: 'g(x) = x^2 - 3',
      fogTex: '(f \\circ g)(x) = \\sqrt{x^2 - 4}',
      gofTex: '(g \\circ f)(x) = (\\sqrt{x - 1})^2 - 3 = x - 4',
      domFogTex: 'D_{f \\circ g} = (-\\infty, -2] \\cup [2, +\\infty)',
      inDg: (_x: number) => true,
      g: (x: number) => x * x - 3,
      inDf: (u: number) => u >= 1 - 1e-9,
      f: (u: number) => Math.sqrt(Math.max(0, u - 1)),
      dgDesc: 'همه اعداد حقیقی ($\\mathbb{R}$)',
      dfDesc: '$u \\ge 1$',
      domSegments: [
        [-4, -2],
        [2, 4],
      ] as [number, number][],
    },
    recip: {
      label: 'f=1/(x-2), g=1/x',
      fTex: 'f(u) = \\frac{1}{u - 2}',
      gTex: 'g(x) = \\frac{1}{x}',
      fogTex: '(f \\circ g)(x) = \\frac{1}{\\frac{1}{x} - 2} = \\frac{x}{1 - 2x}',
      gofTex: '(g \\circ f)(x) = x - 2 \\; (x \\neq 2)',
      domFogTex: 'D_{f \\circ g} = \\mathbb{R} - \\{0, 0.5\\}',
      inDg: (x: number) => Math.abs(x) > 0.05,
      g: (x: number) => 1 / x,
      inDf: (u: number) => Math.abs(u - 2) > 0.05,
      f: (u: number) => 1 / (u - 2),
      dgDesc: '$x \\neq 0$',
      dfDesc: '$u \\neq 2$',
      domSegments: [
        [-4, -0.08],
        [0.08, 0.42],
        [0.58, 4],
      ] as [number, number][],
    },
    linearQuad: {
      label: 'f=2x-5, g=x²-3x+8',
      fTex: 'f(u) = 2u - 5',
      gTex: 'g(x) = x^2 - 3x + 8',
      fogTex: '(f \\circ g)(x) = 2x^2 - 6x + 11',
      gofTex: '(g \\circ f)(x) = 4x^2 - 26x + 48',
      domFogTex: 'D_{f \\circ g} = \\mathbb{R}',
      inDg: (_x: number) => true,
      g: (x: number) => x * x - 3 * x + 8,
      inDf: (_u: number) => true,
      f: (u: number) => 2 * u - 5,
      dgDesc: '$\\mathbb{R}$',
      dfDesc: '$\\mathbb{R}$',
      domSegments: [[-4, 4]] as [number, number][],
    },
  };

  const p = presets[preset];
  const passG = p.inDg(xVal);
  const uVal = passG ? p.g(xVal) : NaN;
  const passF = passG && p.inDf(uVal);
  const outFog = passF ? p.f(uVal) : NaN;

  // Also compute (g o f)(xVal) to show non-commutativity!
  const passFfirst = p.inDf(xVal);
  const fFirst = passFfirst ? p.f(xVal) : NaN;
  const passGsecond = passFfirst && p.inDg(fFirst);
  const outGof = passGsecond ? p.g(fFirst) : NaN;

  const lineToX = (v: number) => 45 + ((v + 4) / 8) * 370;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={preset}
              onChange={setPreset}
              options={[
                { value: 'radQuad', label: 'رادیکال و درجه ۲' },
                { value: 'recip', label: 'تله دامنه کسری' },
                { value: 'linearQuad', label: 'خطی و سهمی (ص ۲۳)' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 275" className="w-full h-auto max-h-[285px]">
            <rect
              x="16"
              y="10"
              width="428"
              height="255"
              rx="12"
              className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800"
              strokeWidth="1.2"
            />
            {/* Stage 1: Input x */}
            <rect x="28" y="42" width="76" height="58" rx="12" className="fill-slate-100 dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" />
            <text x="66" y="64" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-slate-500">Input x</text>
            <text x="66" y="86" textAnchor="middle" fontSize="15" fontWeight="900" className="fill-slate-900 dark:fill-white">{fmtNum(xVal, 2)}</text>

            {/* Arrow 1 */}
            <line x1="104" y1="71" x2="140" y2="71" stroke={passG ? '#10b981' : '#ef4444'} strokeWidth="2.8" />
            <polygon points="142,71 134,66 134,76" fill={passG ? '#10b981' : '#ef4444'} />

            {/* Machine g */}
            <rect
              x="144"
              y="32"
              width="98"
              height="78"
              rx="14"
              fill={passG ? 'rgba(6,182,212,0.12)' : 'rgba(239,68,68,0.12)'}
              stroke={passG ? '#06b6d4' : '#ef4444'}
              strokeWidth="2.2"
            />
            <text x="193" y="54" textAnchor="middle" fontSize="11" fontWeight="900" fill={passG ? '#0891b2' : '#dc2626'}>
              Stage 1: g(x)
            </text>
            <text x="193" y="76" textAnchor="middle" fontSize="13.5" fontWeight="900" className="fill-slate-900 dark:fill-white">
              {passG ? `u = ${fmtNum(uVal, 2)}` : 'BLOCKED!'}
            </text>
            <text x="193" y="98" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={passG ? '#10b981' : '#ef4444'}>
              {passG ? 'x ∈ D_g ✓' : 'x ∉ D_g ✗'}
            </text>

            {/* Arrow 2 */}
            <line x1="242" y1="71" x2="278" y2="71" stroke={passF ? '#10b981' : '#ef4444'} strokeWidth="2.8" />
            <polygon points="280,71 272,66 272,76" fill={passF ? '#10b981' : '#ef4444'} />

            {/* Machine f */}
            <rect
              x="282"
              y="32"
              width="148"
              height="78"
              rx="14"
              fill={passF ? 'rgba(99,102,241,0.12)' : 'rgba(239,68,68,0.12)'}
              stroke={passF ? '#6366f1' : '#ef4444'}
              strokeWidth="2.2"
            />
            <text x="356" y="54" textAnchor="middle" fontSize="11" fontWeight="900" fill={passF ? '#4f46e5' : '#dc2626'}>
              Stage 2: f(g(x))
            </text>
            <text x="356" y="76" textAnchor="middle" fontSize="14.5" fontWeight="900" className="fill-slate-900 dark:fill-white">
              {passF ? fmtNum(outFog, 2) : 'NOT IN D_f'}
            </text>
            <text x="356" y="98" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={passF ? '#10b981' : '#ef4444'}>
              {passF ? 'g(x) ∈ D_f ✓' : passG ? 'g(x) ∉ D_f ✗' : 'Stopped at g'}
            </text>

            {/* Non-commutativity comparison badge */}
            <rect x="28" y="128" width="402" height="44" rx="10" className="fill-amber-50/80 dark:fill-amber-950/30 stroke-amber-200 dark:stroke-amber-800" />
            <text x="229" y="146" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#b45309">
              Non-Commutativity Check at x = {fmtNum(xVal, 2)}:
            </text>
            <text x="229" y="164" textAnchor="middle" fontSize="11.5" fontWeight="900" className="fill-slate-800 dark:fill-slate-200">
              (f∘g)({fmtNum(xVal, 2)}) = {passF ? fmtNum(outFog, 2) : 'undef'}   vs   (g∘f)({fmtNum(xVal, 2)}) = {passGsecond ? fmtNum(outGof, 2) : 'undef'}
            </text>

            {/* Domain Number Line */}
            <text x="229" y="196" textAnchor="middle" fontSize="10.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
              Valid Domain Filter D_(f∘g) on [-4, 4]
            </text>
            <line x1="45" y1="224" x2="415" y2="224" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
            {p.domSegments.map(([s, e], i) => (
              <line
                key={i}
                x1={lineToX(s)}
                y1="224"
                x2={lineToX(e)}
                y2="224"
                stroke="#10b981"
                strokeWidth="7"
                strokeLinecap="round"
              />
            ))}
            {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((t) => (
              <g key={t}>
                <line x1={lineToX(t)} y1="217" x2={lineToX(t)} y2="231" stroke="#64748b" strokeWidth="1.2" />
                <text x={lineToX(t)} y="247" textAnchor="middle" fontSize="9.5" className="fill-slate-500">{t}</text>
              </g>
            ))}
            {/* Current x marker */}
            <circle cx={lineToX(xVal)} cy="224" r="7" fill={passF ? '#4f46e5' : '#ef4444'} stroke="#fff" strokeWidth="2" />
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
            <RichMathText text="آزمون ورودی $x$ در دو مرحله ترکیب" />
          </h3>
          <SliderControl
            label="مقدار ورودی"
            symbol="x"
            value={xVal}
            min={-3.5}
            max={3.5}
            step={0.25}
            accentClass="text-indigo-600"
            onChange={setXVal}
          />
          <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-3 space-y-1.5 text-xs text-slate-700 dark:text-slate-300 leading-6">
            <div>
              <RichMathText text={`**شرط مرحله ۱ ($D_g$):** ${p.dgDesc}`} />
            </div>
            <div>
              <RichMathText text={`**شرط مرحله ۲ ($D_f$):** ${p.dfDesc}`} />
            </div>
            <div className="text-emerald-700 dark:text-emerald-400 font-bold">
              {passF
                ? 'این ورودی از هر دو فیلتر عبور کرد و خروجی معتبر دارد!'
                : 'این ورودی توسط فیلتر دامنه مسدود شد؛ پس عضو دامنه ترکیب نیست.'}
            </div>
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="ضابطه و دامنه تابع مرکب"
          formulaTex={`${p.fogTex}, \\qquad ${p.domFogTex}`}
          substitutedTex={
            passF
              ? `g(${fmtNum(xVal, 2)}) = ${fmtNum(uVal, 2)} \\implies f(${fmtNum(uVal, 2)}) = ${fmtNum(outFog, 2)}`
              : `x = ${fmtNum(xVal, 2)} \\notin D_{f \\circ g}`
          }
          symbols={[
            { symbol: 'g', meaning: 'تابع درونی (اولین دستگاه که روی $x$ عمل می‌کند)' },
            { symbol: 'f', meaning: 'تابع بیرونی (روی خروجی $u = g(x)$ عمل می‌کند)' },
            { symbol: 'D_{f \\circ g}', meaning: 'مجموعه تمام $x \\in D_g$ که $g(x) \\in D_f$ باشد' },
          ]}
          insight="در حالت کسری، حتی اگر ضابطه $(f \circ g)(x)$ پس از ساده شدن در $x = 0$ تعریف شود، باز هم $x = 0$ به دلیل $0 \notin D_g$ از دامنه ترکیب حذف است!"
        />
      }
      metrics={
        <>
          <MetricCard
            label="خروجی $(f \circ g)(x)$"
            value={passF ? fmtNum(outFog, 2) : 'تعریف‌نشده'}
            sublabel={passF ? 'عبور موفق از هر دو تابع' : 'خارج از دامنه ترکیب'}
            color={passF ? 'indigo' : 'rose'}
          />
          <MetricCard
            label="خروجی برعکس $(g \circ f)(x)$"
            value={passGsecond ? fmtNum(outGof, 2) : 'تعریف‌نشده'}
            sublabel="معمولاً با $f \circ g$ نابرابر است"
            color="amber"
          />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 1-3: Inverse Function Mirror Across y = x
   ========================================================= */
export const Lab1_3: React.FC = () => {
  const [mode, setMode] = useState<'quad' | 'homo' | 'radical'>('quad');
  const [branch, setBranch] = useState<'right' | 'left'>('right');
  const [h, setH] = useState(1);
  const [k, setK] = useState(1);
  // Homographic: (a x + b) / (x + d)
  const [ha, setHa] = useState(2);
  const [hb, setHb] = useState(-1);
  const [hd, setHd] = useState(-2);
  // Test point x0
  const [tParam, setTParam] = useState(2.5);

  const cx = 230;
  const cy = 145;
  const sc = 26;
  const toX = (x: number) => cx + x * sc;
  const toY = (y: number) => cy - y * sc;

  const sampleCurve = (fn: (x: number) => number | null, xMin: number, xMax: number) => {
    const segs: string[] = [];
    let cur: string[] = [];
    for (let i = 0; i <= 180; i++) {
      const x = xMin + (i / 180) * (xMax - xMin);
      const y = fn(x);
      if (y === null || !isFinite(y) || Math.abs(y) > 7.5) {
        if (cur.length > 1) segs.push(cur.join(' '));
        cur = [];
      } else {
        cur.push(`${cur.length === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
      }
    }
    if (cur.length > 1) segs.push(cur.join(' '));
    return segs;
  };

  let fFn: (x: number) => number | null;
  let invFn: (x: number) => number | null;
  let fTex = '';
  let invTex = '';
  let ptX = 2;
  let ptY = 2;
  let selfInverse = false;

  if (mode === 'quad') {
    fFn = (x) => ((branch === 'right' && x >= h) || (branch === 'left' && x <= h) ? (x - h) * (x - h) + k : null);
    invFn = (x) => (x >= k ? (branch === 'right' ? h + Math.sqrt(x - k) : h - Math.sqrt(x - k)) : null);
    fTex = `f(x) = (x ${fmtSign(-h, 1)})^2 ${fmtSign(k, 1)}, \\; x ${branch === 'right' ? '\\ge' : '\\le'} ${fmtNum(h, 1)}`;
    invTex = `f^{-1}(x) = ${fmtNum(h, 1)} ${branch === 'right' ? '+' : '-'} \\sqrt{x ${fmtSign(-k, 1)}}, \\; x \\ge ${fmtNum(k, 1)}`;
    ptX = branch === 'right' ? h + Math.abs(tParam - 1) + 0.5 : h - Math.abs(tParam - 1) - 0.5;
    ptY = (ptX - h) * (ptX - h) + k;
  } else if (mode === 'homo') {
    const det = ha * hd - hb;
    fFn = (x) => (Math.abs(x + hd) < 0.12 ? null : (ha * x + hb) / (x + hd));
    invFn = (x) => (Math.abs(x - ha) < 0.12 ? null : (-hd * x + hb) / (x - ha));
    fTex = `f(x) = \\frac{${ha}x ${fmtSign(hb, 0)}}{x ${fmtSign(hd, 0)}}`;
    invTex = `f^{-1}(x) = \\frac{${-hd}x ${fmtSign(hb, 0)}}{x ${fmtSign(-ha, 0)}}`;
    ptX = Math.abs(tParam + hd) < 0.35 ? tParam + 0.8 : tParam;
    ptY = (ha * ptX + hb) / (ptX + hd);
    selfInverse = ha + hd === 0 && det !== 0;
  } else {
    fFn = (x) => (x >= -k ? Math.sqrt(x + k) : null);
    invFn = (x) => (x >= 0 ? x * x - k : null);
    fTex = `f(x) = \\sqrt{x ${fmtSign(k, 1)}}, \\; x \\ge ${fmtNum(-k, 1)}`;
    invTex = `f^{-1}(x) = x^2 ${fmtSign(-k, 1)}, \\; x \\ge 0`;
    ptX = Math.max(-k + 0.25, tParam);
    ptY = Math.sqrt(ptX + k);
  }

  const fSegs = sampleCurve(fFn, -6.5, 6.5);
  const invSegs = sampleCurve(invFn, -6.5, 6.5);
  const ptVisible = Math.abs(ptX) <= 6.2 && Math.abs(ptY) <= 5.5;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'quad', label: 'درجه ۲ محدودشده' },
                { value: 'homo', label: 'کسری هموگرافیک' },
                { value: 'radical', label: 'تابع رادیکالی' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 290" className="w-full h-auto max-h-[300px]">
            <defs>
              <clipPath id="clip12-1-3">
                <rect x="20" y="12" width="420" height="266" rx="10" />
              </clipPath>
            </defs>
            <rect
              x="20"
              y="12"
              width="420"
              height="266"
              rx="10"
              className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800"
              strokeWidth="1.2"
            />
            <g clipPath="url(#clip12-1-3)">
              {[-6, -4, -2, 2, 4, 6].map((g) => (
                <line key={`gx-${g}`} x1={toX(g)} y1="12" x2={toX(g)} y2="278" className="stroke-slate-100 dark:stroke-slate-800/70" />
              ))}
              {[-4, -2, 2, 4].map((g) => (
                <line key={`gy-${g}`} x1="20" y1={toY(g)} x2="440" y2={toY(g)} className="stroke-slate-100 dark:stroke-slate-800/70" />
              ))}
              <line x1="20" y1={cy} x2="440" y2={cy} stroke="#64748b" strokeWidth="1.4" />
              <line x1={cx} y1="278" x2={cx} y2="12" stroke="#64748b" strokeWidth="1.4" />

              {/* Mirror line y = x */}
              <line x1={toX(-7)} y1={toY(-7)} x2={toX(7)} y2={toY(7)} stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="6 4" />
              <text x={toX(4.3)} y={toY(4.7)} fontSize="10.5" fontWeight="800" className="fill-slate-400">y = x</text>

              {/* f(x) */}
              {fSegs.map((d, i) => (
                <path key={`f-${i}`} d={d} fill="none" stroke="#06b6d4" strokeWidth="3" />
              ))}
              {/* f^-1(x) */}
              {invSegs.map((d, i) => (
                <path key={`inv-${i}`} d={d} fill="none" stroke="#f43f5e" strokeWidth="3" />
              ))}

              {/* Reflected pair (a, b) <-> (b, a) */}
              {ptVisible && (
                <>
                  <line
                    x1={toX(ptX)}
                    y1={toY(ptY)}
                    x2={toX(ptY)}
                    y2={toY(ptX)}
                    stroke="#f59e0b"
                    strokeWidth="1.6"
                    strokeDasharray="4 3"
                  />
                  <circle cx={toX(ptX)} cy={toY(ptY)} r="5.5" fill="#06b6d4" stroke="#fff" strokeWidth="1.8" />
                  <circle cx={toX(ptY)} cy={toY(ptX)} r="5.5" fill="#f43f5e" stroke="#fff" strokeWidth="1.8" />
                  <text x={toX(ptX) + 8} y={toY(ptY) - 6} fontSize="9.5" fontWeight="800" fill="#0891b2">
                    ({fmtNum(ptX, 1)}, {fmtNum(ptY, 1)})
                  </text>
                  <text x={toX(ptY) + 8} y={toY(ptX) + 12} fontSize="9.5" fontWeight="800" fill="#e11d48">
                    ({fmtNum(ptY, 1)}, {fmtNum(ptX, 1)})
                  </text>
                </>
              )}

              {/* Legend */}
              <rect x="28" y="20" width="165" height="24" rx="7" className="fill-slate-100/90 dark:fill-slate-900/90" />
              <circle cx="42" cy="32" r="4.5" fill="#06b6d4" />
              <text x="51" y="35.5" fontSize="10" fontWeight="800" fill="#0891b2">f(x)</text>
              <circle cx="96" cy="32" r="4.5" fill="#f43f5e" />
              <text x="105" y="35.5" fontSize="10" fontWeight="800" fill="#e11d48">f⁻¹(x)</text>
            </g>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
            <RichMathText text="کنترل ضابطه و نقطه قرینه روی آینه $y = x$" />
          </h3>
          {mode === 'quad' && (
            <>
              <SegmentedButtons
                value={branch}
                onChange={setBranch}
                options={[
                  { value: 'right', label: 'شاخه راست (x ≥ h)' },
                  { value: 'left', label: 'شاخه چپ (x ≤ h)' },
                ]}
              />
              <SliderControl label="طول رأس" symbol="h" value={h} min={-2} max={2} step={0.5} accentClass="text-cyan-600" onChange={setH} />
              <SliderControl label="عرض رأس" symbol="k" value={k} min={-2} max={2} step={0.5} accentClass="text-rose-600" onChange={setK} />
            </>
          )}
          {mode === 'homo' && (
            <>
              <SliderControl label="ضریب $a$" symbol="a" value={ha} min={-3} max={3} step={1} accentClass="text-cyan-600" onChange={setHa} />
              <SliderControl label="عدد ثابت $b$" symbol="b" value={hb} min={-3} max={3} step={1} accentClass="text-indigo-600" onChange={setHb} />
              <SliderControl label="عدد ثابت $d$" symbol="d" value={hd} min={-3} max={3} step={1} accentClass="text-rose-600" onChange={setHd} />
            </>
          )}
          {mode === 'radical' && (
            <SliderControl label="انتقال زیر رادیکال" symbol="k" value={k} min={-2} max={3} step={0.5} accentClass="text-cyan-600" onChange={setK} />
          )}
          <SliderControl label="جابه‌جایی نقطه نمونه روی $f$" symbol="x_0" value={tParam} min={-2.5} max={3.5} step={0.25} accentClass="text-amber-600" onChange={setTParam} />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="رابطه تابع اصلی و تابع وارون"
          formulaTex={fTex}
          substitutedTex={invTex}
          symbols={[
            { symbol: 'f^{-1}', meaning: 'تابع وارون؛ قرینه $f$ نسبت به نیمساز $y = x$' },
            { symbol: 'D_{f^{-1}} = R_f', meaning: 'دامنه تابع وارون دقیقاً برابر برد تابع اصلی است' },
            { symbol: '(a, b) \\leftrightarrow (b, a)', meaning: 'با جابه‌جا شدن طول و عرض، نقاط روی نمودار وارون می‌افتند' },
          ]}
          insight={
            mode === 'homo' && selfInverse
              ? 'شرط $a + d = 0$ برقرار است! این تابع **خودوارون** است ($f = f^{-1}$) و نمودارهای آبی و قرمز دقیقاً روی هم افتاده‌اند!'
              : 'دقت کنید در وارون شاخه چپ سهمی ($x \\le h$) حتماً علامت منفی پشت رادیکال ظاهر می‌شود.'
          }
        />
      }
      metrics={
        <>
          <MetricCard
            label="نقطه روی $f$"
            value={`(${fmtNum(ptX, 2)}, ${fmtNum(ptY, 2)})`}
            sublabel="ورودی و خروجی $f$"
            color="cyan"
          />
          <MetricCard
            label="قرینه روی $f^{-1}$"
            value={`(${fmtNum(ptY, 2)}, ${fmtNum(ptX, 2)})`}
            sublabel={selfInverse ? 'خودوارون ($f = f^{-1}$)' : 'متقارن نسبت به $y = x$'}
            color="rose"
          />
        </>
      }
    />
  );
};
