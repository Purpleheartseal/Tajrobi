import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
  formatNum,
} from '../components/LabUI';

/* =========================================================
   LAB 4-1: Interactive Quadratic Equation Solver & Delta Discriminator
   ========================================================= */
export const Lab4_1: React.FC = () => {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-3);
  const [c, setC] = useState(-4);

  const safeA = a === 0 ? 1 : a;
  const delta = b * b - 4 * safeA * c;
  const S = -b / safeA;
  const P = c / safeA;
  const roots =
    delta > 0
      ? [(-b - Math.sqrt(delta)) / (2 * safeA), (-b + Math.sqrt(delta)) / (2 * safeA)].sort((p, q) => p - q)
      : delta === 0
      ? [-b / (2 * safeA)]
      : [];

  const mapX = (x: number) => 230 + (x / 7) * 195;
  const mapY = (y: number) => 128 - (y / 14) * 100;

  const curvePts = Array.from({ length: 141 }, (_, i) => {
    const x = -7 + (i / 140) * 14;
    const y = safeA * x * x + b * x + c;
    if (Math.abs(y) > 15.5) return null;
    return `${mapX(x).toFixed(1)},${mapY(y).toFixed(1)}`;
  })
    .filter(Boolean)
    .join(' ');

  const signStr = (v: number, first = false) =>
    first ? `${v}` : v >= 0 ? `+ ${v}` : `- ${Math.abs(v)}`;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-amber-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex flex-wrap justify-center gap-1.5">
            {[
              { label: 'دو ریشه (Δ > 0)', a: 1, b: -3, c: -4 },
              { label: 'ریشه مضاعف (Δ = 0)', a: 1, b: -4, c: 4 },
              { label: 'بی‌ریشه (Δ < 0)', a: 1, b: -2, c: 5 },
              { label: 'دهانه پایین (a < 0)', a: -1, b: 2, c: 3 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setA(p.a);
                  setB(p.b);
                  setC(p.c);
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-bold bg-white dark:bg-slate-800 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <svg viewBox="0 0 460 245" className="w-full h-auto max-h-[260px]">
            {/* Grid */}
            {[-6, -4, -2, 0, 2, 4, 6].map((gx) => (
              <line key={gx} x1={mapX(gx)} y1="18" x2={mapX(gx)} y2="232" stroke="#cbd5e1" strokeWidth="0.8" opacity="0.45" />
            ))}
            {[-10, -5, 0, 5, 10].map((gy) => (
              <line key={gy} x1="30" y1={mapY(gy)} x2="430" y2={mapY(gy)} stroke="#cbd5e1" strokeWidth="0.8" opacity="0.45" />
            ))}

            {/* Axes */}
            <line x1="30" y1="128" x2="434" y2="128" stroke="#475569" strokeWidth="2" />
            <line x1="230" y1="235" x2="230" y2="16" stroke="#475569" strokeWidth="2" />
            <text x="438" y="132" fontSize="11" fontWeight="900" className="fill-slate-600 dark:fill-slate-300">x</text>
            <text x="230" y="12" textAnchor="middle" fontSize="11" fontWeight="900" className="fill-slate-600 dark:fill-slate-300">y</text>

            {/* Parabola */}
            <polyline fill="none" stroke="#d97706" strokeWidth="3.2" points={curvePts} />

            {/* Roots on x-axis */}
            {roots.map((r, i) => (
              <g key={i}>
                <circle cx={mapX(r)} cy="128" r="7" fill="#10b981" stroke="#fff" strokeWidth="2" />
                <text x={mapX(r)} y="150" textAnchor="middle" fontSize="11" fontWeight="900" fill="#059669">
                  x{roots.length === 1 ? '₀' : i + 1}={formatNum(r, 2)}
                </text>
              </g>
            ))}

            {/* Status Banner */}
            <rect x="35" y="14" width="185" height="24" rx="8" fill={delta > 0 ? '#10b981' : delta === 0 ? '#f59e0b' : '#ef4444'} />
            <text x="127" y="30" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">
              {delta > 0 ? `Δ = ${delta} > 0 ← دو ریشه متمایز` : delta === 0 ? 'Δ = 0 ← یک ریشه مضاعف (مماس)' : `Δ = ${delta} < 0 ← بدون ریشه حقیقی`}
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
            ضرایب معادله ax² + bx + c = 0
          </div>
          <SliderControl
            label="ضریب x² (غیرصفر)"
            symbol="a"
            value={safeA}
            min={-3}
            max={3}
            step={1}
            accentClass="text-amber-600"
            onChange={(v) => setA(v === 0 ? (safeA > 0 ? -1 : 1) : v)}
          />
          <SliderControl label="ضریب x" symbol="b" value={b} min={-8} max={8} step={1} accentClass="text-indigo-600" onChange={setB} />
          <SliderControl label="عدد ثابت" symbol="c" value={c} min={-8} max={8} step={1} accentClass="text-emerald-600" onChange={setC} />
        </div>
      }
      metrics={
        <>
          <MetricCard label="مبین (دلتا Δ)" value={String(delta)} color={delta > 0 ? 'emerald' : delta === 0 ? 'amber' : 'rose'} sublabel="b² − 4ac" />
          <MetricCard
            label="ریشه‌های حقیقی"
            value={roots.length === 0 ? 'ندارد (∅)' : roots.map((r) => formatNum(r, 2)).join(' , ')}
            color="cyan"
            sublabel={roots.length === 1 ? 'ریشه مضاعف' : roots.length === 2 ? 'دو ریشه متمایز' : 'Δ منفی است'}
          />
          <MetricCard label="مجموع ریشه‌ها (S)" value={delta >= 0 ? formatNum(S, 2) : '—'} color="indigo" sublabel="-b / a" />
          <MetricCard label="حاصل‌ضرب ریشه‌ها (P)" value={delta >= 0 ? formatNum(P, 2) : '—'} color="violet" sublabel="c / a" />
        </>
      }
      formula={
        <LiveFormulaCard
          formulaTex="\Delta = b^2 - 4ac, \qquad x = \frac{-b \pm \sqrt{\Delta}}{2a}"
          substitutedTex={`${signStr(safeA, true)}x^2 ${signStr(b)}x ${signStr(c)} = 0 \\implies \\Delta = (${b})^2 - 4(${safeA})(${c}) = ${delta}`}
          symbols={[
            { symbol: 'a, b, c', meaning: 'ضرایب استاندارد معادله درجه دوم ($a \\neq 0$)' },
            { symbol: '\\Delta', meaning: 'مبین معادله (تعیین‌کننده تعداد ریشه‌های حقیقی)' },
            { symbol: 'S = -\\frac{b}{a}', meaning: 'مجموع دو ریشه در صورت وجود ($\\Delta \\ge 0$)' },
            { symbol: 'P = \\frac{c}{a}', meaning: 'حاصل‌ضرب دو ریشه در صورت وجود ($\\Delta \\ge 0$)' },
          ]}
          insight="دقت کنید ریشه‌های معادله دقیقاً همان طول نقاط برخورد سهمی با محور $x$ها هستند؛ هرگاه سهمی محور $x$ را قطع نکند، $\Delta < 0$ است."
        />
      }
    />
  );
};

/* =========================================================
   LAB 4-2: Live Parabola Vertex, Symmetry Axis & Transform Plotter
   ========================================================= */
export const Lab4_2: React.FC = () => {
  const [a, setA] = useState(1);
  const [h, setH] = useState(2);
  const [k, setK] = useState(-3);

  const safeA = a === 0 ? 1 : a;
  // Expanded form y = a(x-h)^2 + k = a x^2 - 2ah x + (ah^2 + k)
  const b = -2 * safeA * h;
  const c = safeA * h * h + k;

  const mapX = (x: number) => 230 + (x / 7) * 190;
  const mapY = (y: number) => 126 - (y / 12) * 95;

  const curvePts = Array.from({ length: 141 }, (_, i) => {
    const x = -7 + (i / 140) * 14;
    const y = safeA * (x - h) * (x - h) + k;
    if (Math.abs(y) > 13) return null;
    return `${mapX(x).toFixed(1)},${mapY(y).toFixed(1)}`;
  })
    .filter(Boolean)
    .join(' ');

  const symL = { x: h - 2, y: safeA * 4 + k };
  const symR = { x: h + 2, y: safeA * 4 + k };

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-amber-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <svg viewBox="0 0 460 245" className="w-full h-auto max-h-[260px]">
            {/* Axes */}
            <line x1="30" y1="126" x2="432" y2="126" stroke="#475569" strokeWidth="2" />
            <line x1="230" y1="234" x2="230" y2="16" stroke="#475569" strokeWidth="2" />
            <text x="436" y="130" fontSize="11" fontWeight="900" className="fill-slate-600 dark:fill-slate-300">x</text>
            <text x="230" y="12" textAnchor="middle" fontSize="11" fontWeight="900" className="fill-slate-600 dark:fill-slate-300">y</text>

            {/* Symmetry Axis x = h */}
            <line x1={mapX(h)} y1="18" x2={mapX(h)} y2="232" stroke="#7c3aed" strokeWidth="2" strokeDasharray="6 4" />
            <text x={mapX(h) + 6} y="30" fontSize="10.5" fontWeight="900" fill="#7c3aed">
              خط تقارن x = {h}
            </text>

            {/* Parabola */}
            <polyline fill="none" stroke="#d97706" strokeWidth="3.5" points={curvePts} />

            {/* Symmetric pair */}
            {Math.abs(symL.y) <= 12 && (
              <g>
                <line x1={mapX(symL.x)} y1={mapY(symL.y)} x2={mapX(symR.x)} y2={mapY(symR.y)} stroke="#0284c7" strokeDasharray="3 3" strokeWidth="1.5" />
                <circle cx={mapX(symL.x)} cy={mapY(symL.y)} r="5" fill="#0284c7" stroke="#fff" strokeWidth="1.5" />
                <circle cx={mapX(symR.x)} cy={mapY(symR.y)} r="5" fill="#0284c7" stroke="#fff" strokeWidth="1.5" />
              </g>
            )}

            {/* Y-intercept (0, c) */}
            {Math.abs(c) <= 12 && (
              <g>
                <circle cx="230" cy={mapY(c)} r="5.5" fill="#10b981" stroke="#fff" strokeWidth="1.5" />
                <text x="238" y={mapY(c) + 4} fontSize="10" fontWeight="800" fill="#059669">
                  (0, {formatNum(c, 1)})
                </text>
              </g>
            )}

            {/* Vertex V(h, k) */}
            <circle cx={mapX(h)} cy={mapY(k)} r="7.5" fill="#e11d48" stroke="#fff" strokeWidth="2" />
            <text
              x={mapX(h)}
              y={safeA > 0 ? mapY(k) + 20 : mapY(k) - 12}
              textAnchor="middle"
              fontSize="11.5"
              fontWeight="900"
              fill="#e11d48"
            >
              رأس V({h}, {k})
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
            پارامترهای فرم استاندارد y = a(x − h)² + k
          </div>
          <SliderControl
            label="ضریب کشیدگی و جهت دهانه"
            symbol="a"
            value={safeA}
            min={-2}
            max={2}
            step={0.5}
            accentClass="text-amber-600"
            onChange={(v) => setA(v === 0 ? (safeA > 0 ? -0.5 : 0.5) : v)}
          />
          <SliderControl label="طول رأس (محور تقارن)" symbol="h" value={h} min={-4} max={4} step={0.5} accentClass="text-violet-600" onChange={setH} />
          <SliderControl label="عرض رأس (بیشینه/کمینه)" symbol="k" value={k} min={-7} max={7} step={0.5} accentClass="text-rose-600" onChange={setK} />
        </div>
      }
      metrics={
        <>
          <MetricCard label="جهت دهانه و اکسترمم" value={safeA > 0 ? `کمینه = ${k}` : `بیشینه = ${k}`} color="rose" sublabel={safeA > 0 ? 'دهانه رو به بالا (a > 0)' : 'دهانه رو به پایین (a < 0)'} />
          <MetricCard label="بُرد سهمی (R_f)" value={safeA > 0 ? `[${k}, +∞)` : `(-∞, ${k}]`} color="violet" sublabel={`عرض از مبدأ c = ${formatNum(c, 1)}`} />
        </>
      }
      formula={
        <LiveFormulaCard
          formulaTex="y = a(x - h)^2 + k = ax^2 + bx + c, \qquad h = -\frac{b}{2a}"
          substitutedTex={`y = ${formatNum(safeA)}(x ${h >= 0 ? `- ${h}` : `+ ${Math.abs(h)}`})^2 ${k >= 0 ? `+ ${k}` : `- ${Math.abs(k)}`} = ${formatNum(safeA)}x^2 ${b >= 0 ? `+ ${formatNum(b)}` : `- ${formatNum(Math.abs(b))}`}x ${c >= 0 ? `+ ${formatNum(c)}` : `- ${formatNum(Math.abs(c))}`}`}
          symbols={[
            { symbol: 'V(h, k)', meaning: 'مختصات رأس سهمی' },
            { symbol: 'x = h', meaning: 'معادله خط تقارن عمودی سهمی' },
            { symbol: 'a', meaning: 'علامت آن جهت دهانه و $|a|$ باریکی سهمی را تعیین می‌کند' },
            { symbol: 'c', meaning: 'عرض از مبدأ سهمی در $x = 0$' },
          ]}
          insight="هر دو نقطه آبی روی سهمی که عرض یکسان دارند، به فاصله مساوی در دو طرف خط تقارن $x = h$ قرار گرفته‌اند!"
        />
      }
    />
  );
};

/* =========================================================
   LAB 4-3: Interactive Sign-Table & Inequality Shade Plotter
   ========================================================= */
export const Lab4_3: React.FC = () => {
  const [mode, setMode] = useState<'quad' | 'frac' | 'abs'>('quad');
  const [r1, setR1] = useState(-2);
  const [r2, setR2] = useState(3);
  const [leadPos, setLeadPos] = useState(true);
  const [wantNeg, setWantNeg] = useState(true);

  const [absCenter, setAbsCenter] = useState(2);
  const [absRad, setAbsRad] = useState(3);
  const [absLess, setAbsLess] = useState(true);

  const low = Math.min(r1, r2);
  const high = Math.max(r1, r2);
  const mapX = (x: number) => 45 + ((x + 8) / 16) * 370;

  // Signs in 3 intervals: (-inf, low), (low, high), (high, +inf)
  const sOut = leadPos ? '+' : '−';
  const sMid = low === high ? sOut : leadPos ? '−' : '+';
  const targetSign = wantNeg ? '−' : '+';

  const solTex = (() => {
    if (mode === 'abs') {
      const L = absCenter - absRad;
      const R = absCenter + absRad;
      return absLess ? `[${L}, ${R}]` : `(-\\infty, ${L}] \\cup [${R}, +\\infty)`;
    }
    if (mode === 'quad') {
      if (low === high) {
        return targetSign === sOut ? '\\mathbb{R}' : `\\{${low}\\}`;
      }
      return targetSign === sMid
        ? `[${low}, ${high}]`
        : `(-\\infty, ${low}] \\cup [${high}, +\\infty)`;
    }
    // frac: (x - r1)/(x - r2), r2 is denom root (ALWAYS open!)
    const lClosed = low !== r2;
    const rClosed = high !== r2;
    if (low === high) return targetSign === sOut ? `\\mathbb{R} - \\{${r2}\\}` : '\\emptyset';
    if (targetSign === sMid) {
      return `${lClosed ? '[' : '('}${low}, ${high}${rClosed ? ']' : ')'}`;
    }
    return `(-\\infty, ${low}${lClosed ? ']' : ')'} \\cup ${rClosed ? '[' : '('}${high}, +\\infty)`;
  })();

  const shadeMid = mode === 'abs' ? absLess : targetSign === sMid;
  const shadeOut = mode === 'abs' ? !absLess : targetSign === sOut;
  const segL = mode === 'abs' ? absCenter - absRad : low;
  const segR = mode === 'abs' ? absCenter + absRad : high;
  const dotLClosed = mode === 'frac' ? low !== r2 : true;
  const dotRClosed = mode === 'frac' ? high !== r2 : true;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-amber-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'quad', label: 'نامعادله درجه دوم' },
                { value: 'frac', label: 'نامعادله کسری' },
                { value: 'abs', label: 'نامعادله قدرمطلقی' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
            {/* Sign Table Box */}
            {mode !== 'abs' ? (
              <g>
                <rect x="30" y="16" width="400" height="84" rx="10" fill="rgba(148,163,184,0.1)" stroke="#94a3b8" strokeWidth="1.5" />
                <line x1="30" y1="52" x2="430" y2="52" stroke="#94a3b8" strokeWidth="1.5" />
                <line x1="100" y1="16" x2="100" y2="100" stroke="#94a3b8" strokeWidth="1.5" />
                <text x="65" y="39" textAnchor="middle" fontSize="12" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">x</text>
                <text x="65" y="80" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#d97706">
                  {mode === 'quad' ? 'P(x)' : 'کسر'}
                </text>

                <text x="118" y="39" fontSize="11" fontWeight="800" className="fill-slate-500">−∞</text>
                <text x="210" y="39" textAnchor="middle" fontSize="12" fontWeight="900" fill="#4f46e5">{low}</text>
                <text x="320" y="39" textAnchor="middle" fontSize="12" fontWeight="900" fill="#4f46e5">{high}</text>
                <text x="415" y="39" textAnchor="end" fontSize="11" fontWeight="800" className="fill-slate-500">+∞</text>

                {/* Vertical markers at roots */}
                <line x1="210" y1="52" x2="210" y2="100" stroke={mode === 'frac' && low === r2 ? '#ef4444' : '#94a3b8'} strokeWidth={mode === 'frac' && low === r2 ? 3 : 1.5} />
                <line x1="320" y1="52" x2="320" y2="100" stroke={mode === 'frac' && high === r2 ? '#ef4444' : '#94a3b8'} strokeWidth={mode === 'frac' && high === r2 ? 3 : 1.5} />

                {/* 0 or undef */}
                <text x="210" y="80" textAnchor="middle" fontSize={mode === 'frac' && low === r2 ? '9.5' : '12'} fontWeight="900" fill={mode === 'frac' && low === r2 ? '#ef4444' : '#0f172a'}>
                  {mode === 'frac' && low === r2 ? 'تعریف‌نشده' : '0'}
                </text>
                <text x="320" y="80" textAnchor="middle" fontSize={mode === 'frac' && high === r2 ? '9.5' : '12'} fontWeight="900" fill={mode === 'frac' && high === r2 ? '#ef4444' : '#0f172a'}>
                  {mode === 'frac' && high === r2 ? 'تعریف‌نشده' : '0'}
                </text>

                {/* Signs */}
                <text x="155" y="82" textAnchor="middle" fontSize="18" fontWeight="900" fill={sOut === '+' ? '#10b981' : '#e11d48'}>{sOut}</text>
                <text x="265" y="82" textAnchor="middle" fontSize="18" fontWeight="900" fill={sMid === '+' ? '#10b981' : '#e11d48'}>{sMid}</text>
                <text x="372" y="82" textAnchor="middle" fontSize="18" fontWeight="900" fill={sOut === '+' ? '#10b981' : '#e11d48'}>{sOut}</text>
              </g>
            ) : (
              <g>
                <text x="230" y="42" textAnchor="middle" fontSize="13" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                  فاصله x از مرکز {absCenter} {absLess ? 'کمتر یا مساوی' : 'بزرگ‌تر یا مساوی'} شعاع {absRad}
                </text>
                <line x1={mapX(absCenter)} y1="62" x2={mapX(absCenter)} y2="155" stroke="#7c3aed" strokeDasharray="4 3" strokeWidth="2" />
                <text x={mapX(absCenter)} y="76" textAnchor="middle" fontSize="11" fontWeight="900" fill="#7c3aed">مرکز c = {absCenter}</text>
              </g>
            )}

            {/* Shaded Solution on Real Line */}
            <text x="230" y="132" textAnchor="middle" fontSize="11" fontWeight="800" fill="#059669">
              نمایش مجموعه جواب روی محور اعداد حقیقی
            </text>
            {shadeOut && (
              <>
                <line x1="35" y1="162" x2={mapX(segL)} y2="162" stroke="#10b981" strokeWidth="8" opacity="0.7" />
                <line x1={mapX(segR)} y1="162" x2="425" y2="162" stroke="#10b981" strokeWidth="8" opacity="0.7" />
              </>
            )}
            {shadeMid && (
              <line x1={mapX(segL)} y1="162" x2={mapX(segR)} y2="162" stroke="#10b981" strokeWidth="8" opacity="0.75" />
            )}

            <line x1="35" y1="162" x2="425" y2="162" stroke="#475569" strokeWidth="2" />
            {[-8, -6, -4, -2, 0, 2, 4, 6, 8].map((t) => (
              <g key={t}>
                <line x1={mapX(t)} y1="157" x2={mapX(t)} y2="167" stroke="#64748b" />
                <text x={mapX(t)} y="186" textAnchor="middle" fontSize="10" className="fill-slate-500">{t}</text>
              </g>
            ))}

            {/* Boundary endpoints */}
            <circle cx={mapX(segL)} cy="162" r="6.5" fill={dotLClosed ? '#10b981' : '#ffffff'} stroke={dotLClosed ? '#047857' : '#ef4444'} strokeWidth="2.5" />
            <circle cx={mapX(segR)} cy="162" r="6.5" fill={dotRClosed ? '#10b981' : '#ffffff'} stroke={dotRClosed ? '#047857' : '#ef4444'} strokeWidth="2.5" />
            <text x="230" y="212" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ef4444">
              {mode === 'frac' ? `تذکر طلایی: ریشه مخرج (x = ${r2}) همیشه توخالی (باز) است!` : ''}
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          {mode !== 'abs' ? (
            <>
              <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
                {mode === 'quad' ? 'ریشه‌ها و جهت نامعادله درجه دوم' : 'ریشه صورت (r₁) و ریشه مخرج (r₂)'}
              </div>
              <SliderControl label={mode === 'quad' ? 'ریشه اول' : 'ریشه صورت'} symbol="r_1" value={r1} min={-6} max={6} step={1} accentClass="text-indigo-600" onChange={setR1} />
              <SliderControl label={mode === 'quad' ? 'ریشه دوم' : 'ریشه مخرج (ممنوع!)'} symbol="r_2" value={r2} min={-6} max={6} step={1} accentClass="text-rose-600" onChange={setR2} />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setLeadPos((v) => !v)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 cursor-pointer"
                >
                  ضریب پیشرو: {leadPos ? 'مثبت (+1)' : 'منفی (−1)'}
                </button>
                <button
                  type="button"
                  onClick={() => setWantNeg((v) => !v)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 cursor-pointer"
                >
                  شرط نامعادله: {wantNeg ? '≤ 0 (منفی یا صفر)' : '≥ 0 (مثبت یا صفر)'}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
                تنظیم نامعادله قدرمطلقی |x − c| ≶ r
              </div>
              <SliderControl label="مرکز بازه" symbol="c" value={absCenter} min={-4} max={4} step={1} accentClass="text-violet-600" onChange={setAbsCenter} />
              <SliderControl label="شعاع (فاصله)" symbol="r" value={absRad} min={1} max={4} step={1} accentClass="text-emerald-600" onChange={setAbsRad} />
              <button
                type="button"
                onClick={() => setAbsLess((v) => !v)}
                className="px-3 py-1.5 rounded-lg text-xs font-bold border border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-200 cursor-pointer"
              >
                جهت نامعادله: {absLess ? '|x − c| ≤ r (بازه میانی)' : '|x − c| ≥ r (دو بازه بیرونی)'}
              </button>
            </>
          )}
        </div>
      }
      metrics={
        <>
          <MetricCard label="علامت بین دو ریشه" value={mode === 'abs' ? (absLess ? 'قبول' : 'رد') : sMid} color={sMid === '+' ? 'emerald' : 'rose'} sublabel="مخالف ضریب پیشرو" />
          <MetricCard label="علامت خارج دو ریشه" value={mode === 'abs' ? (!absLess ? 'قبول' : 'رد') : sOut} color={sOut === '+' ? 'emerald' : 'rose'} sublabel="موافق ضریب پیشرو" />
        </>
      }
      formula={
        <LiveFormulaCard
          formulaTex={
            mode === 'quad'
              ? `${leadPos ? '' : '-'}(x ${r1 >= 0 ? `- ${r1}` : `+ ${Math.abs(r1)}`})(x ${r2 >= 0 ? `- ${r2}` : `+ ${Math.abs(r2)}`}) ${wantNeg ? '\\le' : '\\ge'} 0`
              : mode === 'frac'
              ? `${leadPos ? '' : '-'}\\frac{x ${r1 >= 0 ? `- ${r1}` : `+ ${Math.abs(r1)}`}}{x ${r2 >= 0 ? `- ${r2}` : `+ ${Math.abs(r2)}`}} ${wantNeg ? '\\le' : '\\ge'} 0`
              : `|x ${absCenter >= 0 ? `- ${absCenter}` : `+ ${Math.abs(absCenter)}`}| ${absLess ? '\\le' : '\\ge'} ${absRad}`
          }
          substitutedTex={`x \\in ${solTex}`}
          symbols={[
            { symbol: 'r_1, r_2', meaning: mode === 'frac' ? 'ریشه صورت و ریشه مخرج (ریشه مخرج همیشه باز)' : 'ریشه‌های عبارت درجه دوم' },
            { symbol: 'c, r', meaning: 'مرکز و شعاع در نامعادله قدرمطلقی $|x - c| \\le r$' },
          ]}
          insight={
            mode === 'frac'
              ? 'در نامعادله کسری هرگز طرفین را در مخرج مجهول‌دار ضرب نکنید؛ در جدول تعیین علامت ریشه مخرج ($r_2$) با خط قرمز «تعریف‌نشده» جدا شده و همواره پرانتز باز می‌گیرد!'
              : 'برای عبارت درجه دوم با دو ریشه متمایز، قانون ثابت این است: بین دو ریشه **مخالف** علامت $a$ و خارج دو ریشه **موافق** علامت $a$!'
          }
        />
      }
    />
  );
};
