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
   LAB 5-1: Vertical-Line Test & Function-Machine Lab
   ========================================================= */
export const Lab5_1: React.FC = () => {
  const [curve, setCurve] = useState<'parabola' | 'circle' | 'horizPara' | 'line'>('circle');
  const [xProbe, setXProbe] = useState(1.5);

  const mapX = (x: number) => 230 + (x / 5) * 180;
  const mapY = (y: number) => 122 - (y / 4.5) * 98;

  // Compute y intersection(s) at x = xProbe
  const intersections: number[] = (() => {
    if (curve === 'parabola') return [0.5 * xProbe * xProbe - 2];
    if (curve === 'line') return [0.6 * xProbe + 0.5];
    if (curve === 'circle') {
      const r2 = 9 - xProbe * xProbe;
      if (r2 < -1e-6) return [];
      if (Math.abs(r2) < 1e-6) return [0];
      const s = Math.sqrt(r2);
      return [-s, s];
    }
    // horizPara: x = y^2 - 2 => y^2 = x + 2
    const v = xProbe + 2;
    if (v < -1e-6) return [];
    if (Math.abs(v) < 1e-6) return [0];
    const s = Math.sqrt(v);
    return [-s, s];
  })();

  const isFunction = curve === 'parabola' || curve === 'line';
  const failsHere = intersections.length > 1;

  // Curve polyline(s)
  const parabolaPts = Array.from({ length: 101 }, (_, i) => {
    const x = -4 + (i / 100) * 8;
    const y = 0.5 * x * x - 2;
    if (Math.abs(y) > 4.6) return null;
    return `${mapX(x).toFixed(1)},${mapY(y).toFixed(1)}`;
  })
    .filter(Boolean)
    .join(' ');

  const horizParaPts = Array.from({ length: 101 }, (_, i) => {
    const y = -2.6 + (i / 100) * 5.2;
    const x = y * y - 2;
    if (x > 4.8) return null;
    return `${mapX(x).toFixed(1)},${mapY(y).toFixed(1)}`;
  })
    .filter(Boolean)
    .join(' ');

  const curveTex =
    curve === 'parabola'
      ? 'y = 0.5x^2 - 2'
      : curve === 'line'
      ? 'y = 0.6x + 0.5'
      : curve === 'circle'
      ? 'x^2 + y^2 = 9'
      : 'x = y^2 - 2';

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-rose-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={curve}
              onChange={setCurve}
              options={[
                { value: 'circle', label: 'دایره (غیرتابع)' },
                { value: 'horizPara', label: 'سهمی افقی (غیرتابع)' },
                { value: 'parabola', label: 'سهمی قائم (تابع)' },
                { value: 'line', label: 'خط مایل (تابع)' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 242" className="w-full h-auto max-h-[255px]">
            {/* Axes */}
            <line x1="35" y1="122" x2="428" y2="122" stroke="#475569" strokeWidth="2" />
            <line x1="230" y1="232" x2="230" y2="16" stroke="#475569" strokeWidth="2" />
            <text x="433" y="126" fontSize="11" fontWeight="900" className="fill-slate-600 dark:fill-slate-300">x</text>
            <text x="230" y="12" textAnchor="middle" fontSize="11" fontWeight="900" className="fill-slate-600 dark:fill-slate-300">y</text>

            {/* Curve */}
            {curve === 'circle' && (
              <ellipse cx="230" cy="122" rx={(3 / 5) * 180} ry={(3 / 4.5) * 98} fill="none" stroke="#e11d48" strokeWidth="3.2" />
            )}
            {curve === 'parabola' && <polyline fill="none" stroke="#059669" strokeWidth="3.2" points={parabolaPts} />}
            {curve === 'horizPara' && <polyline fill="none" stroke="#e11d48" strokeWidth="3.2" points={horizParaPts} />}
            {curve === 'line' && (
              <line x1={mapX(-4.5)} y1={mapY(0.6 * -4.5 + 0.5)} x2={mapX(4.5)} y2={mapY(0.6 * 4.5 + 0.5)} stroke="#059669" strokeWidth="3.2" />
            )}

            {/* Vertical Line Scanner x = xProbe */}
            <line
              x1={mapX(xProbe)}
              y1="16"
              x2={mapX(xProbe)}
              y2="232"
              stroke={failsHere ? '#ef4444' : '#0284c7'}
              strokeWidth="2.5"
              strokeDasharray="6 4"
            />
            <text x={mapX(xProbe) + 6} y="32" fontSize="11" fontWeight="900" fill={failsHere ? '#ef4444' : '#0284c7'}>
              x = {xProbe}
            </text>

            {/* Intersections */}
            {intersections.map((yv, idx) => (
              <g key={idx}>
                <circle cx={mapX(xProbe)} cy={mapY(yv)} r="7" fill={failsHere ? '#ef4444' : '#10b981'} stroke="#fff" strokeWidth="2" />
                <text x={mapX(xProbe) + 10} y={mapY(yv) + 4} fontSize="10.5" fontWeight="900" fill={failsHere ? '#dc2626' : '#047857'}>
                  y{intersections.length > 1 ? idx + 1 : ''} = {yv.toFixed(2)}
                </text>
              </g>
            ))}

            {/* Verdict badge */}
            <rect x="30" y="14" width="180" height="24" rx="8" fill={isFunction ? '#10b981' : '#e11d48'} />
            <text x="120" y="30" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">
              {isFunction ? '✓ آزمون خط قائم موفق ← تابع است' : '✗ دو برخورد با خط قائم ← تابع نیست'}
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
            حرکت خط قائم (آزمون تابع بودن)
          </div>
          <SliderControl label="مکان خط قائم" symbol="x_0" value={xProbe} min={-4} max={4} step={0.5} accentClass="text-rose-600" onChange={setXProbe} />
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-3 text-xs leading-6">
            <div className="font-bold text-slate-700 dark:text-slate-200 mb-1">ماشین رابطه برای ورودی x = {xProbe}:</div>
            <div dir="ltr" className="font-mono font-bold text-indigo-700 dark:text-indigo-300">
              {intersections.length === 0
                ? 'ورودی خارج از دامنه است (۰ خروجی)'
                : intersections.length === 1
                ? `${xProbe}  ──▶  y = ${intersections[0].toFixed(2)}  (یکتا ✓)`
                : `${xProbe}  ──▶  { ${intersections.map((v) => v.toFixed(2)).join(' , ')} }  (دو خروجی ✗)`}
            </div>
          </div>
        </div>
      }
      metrics={
        <>
          <MetricCard label="تعداد برخورد در این x" value={String(intersections.length)} color={failsHere ? 'rose' : 'emerald'} sublabel={failsHere ? 'بیش از ۱ خروجی!' : 'حداکثر ۱ خروجی'} />
          <MetricCard label="نتیجه نهایی رابطه" value={isFunction ? 'تابع است' : 'تابع نیست'} color={isFunction ? 'emerald' : 'rose'} sublabel="آزمون خط قائم" />
        </>
      }
      formula={
        <LiveFormulaCard
          formulaTex={`${curveTex}`}
          substitutedTex={
            intersections.length === 0
              ? `x = ${xProbe} \\implies \\text{خروجی حقیقی ندارد}`
              : intersections.length === 1
              ? `x = ${xProbe} \\implies y = ${intersections[0].toFixed(2)}`
              : `x = ${xProbe} \\implies y \\in \\{ ${intersections.map((v) => v.toFixed(2)).join(', ')} \\}`
          }
          symbols={[
            { symbol: 'x_0', meaning: 'خط عمودی $x = x_0$ برای اجرای آزمون خط قائم' },
            { symbol: 'f(x)', meaning: 'در تابع، به ازای هر $x$ در دامنه دقیقاً یک $y$ وجود دارد' },
          ]}
          insight="کافی است **حتی یک** خط عمودی نمودار را در ۲ نقطه قطع کند تا کل رابطه دیگر تابع نباشد (مثل دایره و سهمی افقی)!"
        />
      }
    />
  );
};

/* =========================================================
   LAB 5-2: Live Domain & Range Graph Projector
   ========================================================= */
export const Lab5_2: React.FC = () => {
  const [kind, setKind] = useState<'sqrt' | 'frac' | 'quadClip'>('sqrt');
  const [shiftX, setShiftX] = useState(-2);
  const [shiftY, setShiftY] = useState(1);
  const [domR, setDomR] = useState(3);

  const mapX = (x: number) => 230 + (x / 6) * 185;
  const mapY = (y: number) => 126 - (y / 6) * 96;

  // Build curve points and domain/range intervals
  let domTex = '';
  let rngTex = '';
  let formulaTex = '';
  let subTex = '';
  let xShadow: [number, number][] = [];
  let yShadow: [number, number][] = [];

  const curveSegments: string[] = [];

  if (kind === 'sqrt') {
    formulaTex = 'f(x) = \\sqrt{x - a} + b';
    subTex = `f(x) = \\sqrt{x ${shiftX >= 0 ? `- ${shiftX}` : `+ ${Math.abs(shiftX)}`}} ${shiftY >= 0 ? `+ ${shiftY}` : `- ${Math.abs(shiftY)}`}`;
    domTex = `[${shiftX}, +\\infty)`;
    rngTex = `[${shiftY}, +\\infty)`;
    xShadow = [[shiftX, 6]];
    yShadow = [[shiftY, 6]];
    const pts = Array.from({ length: 80 }, (_, i) => {
      const x = shiftX + (i / 79) * (6 - shiftX);
      const y = Math.sqrt(Math.max(0, x - shiftX)) + shiftY;
      if (y > 6) return null;
      return `${mapX(x).toFixed(1)},${mapY(y).toFixed(1)}`;
    })
      .filter(Boolean)
      .join(' ');
    curveSegments.push(pts);
  } else if (kind === 'frac') {
    formulaTex = 'f(x) = \\frac{1}{x - a} + b';
    subTex = `f(x) = \\frac{1}{x ${shiftX >= 0 ? `- ${shiftX}` : `+ ${Math.abs(shiftX)}`}} ${shiftY >= 0 ? `+ ${shiftY}` : `- ${Math.abs(shiftY)}`}`;
    domTex = `\\mathbb{R} - \\{${shiftX}\\}`;
    rngTex = `\\mathbb{R} - \\{${shiftY}\\}`;
    xShadow = [[-6, shiftX - 0.15], [shiftX + 0.15, 6]];
    yShadow = [[-6, shiftY - 0.15], [shiftY + 0.15, 6]];
    const leftPts = Array.from({ length: 50 }, (_, i) => {
      const x = -6 + (i / 49) * (shiftX - 0.18 + 6);
      const y = 1 / (x - shiftX) + shiftY;
      if (Math.abs(y) > 6.2) return null;
      return `${mapX(x).toFixed(1)},${mapY(y).toFixed(1)}`;
    })
      .filter(Boolean)
      .join(' ');
    const rightPts = Array.from({ length: 50 }, (_, i) => {
      const x = shiftX + 0.18 + (i / 49) * (6 - (shiftX + 0.18));
      const y = 1 / (x - shiftX) + shiftY;
      if (Math.abs(y) > 6.2) return null;
      return `${mapX(x).toFixed(1)},${mapY(y).toFixed(1)}`;
    })
      .filter(Boolean)
      .join(' ');
    curveSegments.push(leftPts, rightPts);
  } else {
    // Restricted parabola f(x) = 0.5 x^2 - 1 on [shiftX, domR]
    const L = Math.min(shiftX, domR);
    const R = Math.max(shiftX, domR);
    const fVal = (x: number) => 0.5 * x * x - 1;
    const yL = fVal(L);
    const yR = fVal(R);
    const includesVertex = L <= 0 && R >= 0;
    const yMin = includesVertex ? -1 : Math.min(yL, yR);
    const yMax = Math.max(yL, yR);
    formulaTex = 'f(x) = 0.5x^2 - 1 \\qquad (x \\in [L, R])';
    subTex = `D_f = [${L}, ${R}], \\qquad R_f = [${formatNum(yMin, 2)}, ${formatNum(yMax, 2)}]`;
    domTex = `[${L}, ${R}]`;
    rngTex = `[${formatNum(yMin, 2)}, ${formatNum(yMax, 2)}]`;
    xShadow = [[L, R]];
    yShadow = [[yMin, yMax]];
    const pts = Array.from({ length: 65 }, (_, i) => {
      const x = L + (i / 64) * (R - L);
      const y = fVal(x);
      if (Math.abs(y) > 6) return null;
      return `${mapX(x).toFixed(1)},${mapY(y).toFixed(1)}`;
    })
      .filter(Boolean)
      .join(' ');
    curveSegments.push(pts);
  }

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-rose-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={kind}
              onChange={setKind}
              options={[
                { value: 'sqrt', label: 'رادیکالی √(x−a)+b' },
                { value: 'frac', label: 'کسری 1/(x−a)+b' },
                { value: 'quadClip', label: 'بازه محدود [L, R]' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 245" className="w-full h-auto max-h-[260px]">
            {/* Axes */}
            <line x1="40" y1="126" x2="424" y2="126" stroke="#475569" strokeWidth="2" />
            <line x1="230" y1="230" x2="230" y2="22" stroke="#475569" strokeWidth="2" />
            <text x="428" y="130" fontSize="11" fontWeight="900" fill="#0284c7">x (دامنه)</text>
            <text x="230" y="15" textAnchor="middle" fontSize="11" fontWeight="900" fill="#e11d48">y (بُرد)</text>

            {/* Domain shadow on x-axis (cyan) */}
            {xShadow.map(([a, b], i) => (
              <line key={i} x1={mapX(a)} y1="126" x2={mapX(b)} y2="126" stroke="#0284c7" strokeWidth="8" opacity="0.55" />
            ))}
            {/* Range shadow on y-axis (rose) */}
            {yShadow.map(([a, b], i) => (
              <line key={i} x1="230" y1={mapY(a)} x2="230" y2={mapY(b)} stroke="#e11d48" strokeWidth="8" opacity="0.55" />
            ))}

            {/* Asymptotes for frac */}
            {kind === 'frac' && (
              <>
                <line x1={mapX(shiftX)} y1="22" x2={mapX(shiftX)} y2="230" stroke="#ef4444" strokeDasharray="5 4" strokeWidth="1.8" />
                <line x1="40" y1={mapY(shiftY)} x2="424" y2={mapY(shiftY)} stroke="#ef4444" strokeDasharray="5 4" strokeWidth="1.8" />
                <circle cx={mapX(shiftX)} cy="126" r="5" fill="#fff" stroke="#0284c7" strokeWidth="2.5" />
                <circle cx="230" cy={mapY(shiftY)} r="5" fill="#fff" stroke="#e11d48" strokeWidth="2.5" />
              </>
            )}

            {/* Curve */}
            {curveSegments.map((pts, i) => (
              <polyline key={i} fill="none" stroke="#4f46e5" strokeWidth="3.2" points={pts} />
            ))}

            {/* Start point for sqrt */}
            {kind === 'sqrt' && (
              <circle cx={mapX(shiftX)} cy={mapY(shiftY)} r="6" fill="#4f46e5" stroke="#fff" strokeWidth="2" />
            )}

            {/* Legend */}
            <rect x="28" y="16" width="135" height="44" rx="8" fill="rgba(255,255,255,0.85)" className="dark:fill-slate-900/90" stroke="#cbd5e1" />
            <line x1="38" y1="31" x2="62" y2="31" stroke="#0284c7" strokeWidth="5" />
            <text x="68" y="35" fontSize="10" fontWeight="800" fill="#0284c7">سایه آبی = دامنه D_f</text>
            <line x1="38" y1="49" x2="62" y2="49" stroke="#e11d48" strokeWidth="5" />
            <text x="68" y="53" fontSize="10" fontWeight="800" fill="#e11d48">سایه قرمز = بُرد R_f</text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
            تنظیم پارامترهای تابع
          </div>
          {kind !== 'quadClip' ? (
            <>
              <SliderControl label="پارامتر افقی (a)" symbol="a" value={shiftX} min={-4} max={3} step={1} accentClass="text-cyan-600" onChange={setShiftX} />
              <SliderControl label="پارامتر عمودی (b)" symbol="b" value={shiftY} min={-3} max={3} step={1} accentClass="text-rose-600" onChange={setShiftY} />
            </>
          ) : (
            <>
              <SliderControl label="کران چپ دامنه (L)" symbol="L" value={shiftX} min={-3} max={2} step={1} accentClass="text-cyan-600" onChange={setShiftX} />
              <SliderControl label="کران راست دامنه (R)" symbol="R" value={domR} min={-2} max={3} step={1} accentClass="text-rose-600" onChange={setDomR} />
            </>
          )}
        </div>
      }
      metrics={
        <>
          <MetricCard label="دامنه تابع (سایه روی محور x)" value={kind === 'sqrt' ? `[${shiftX}, +∞)` : kind === 'frac' ? `ℝ − {${shiftX}}` : `[${Math.min(shiftX, domR)}, ${Math.max(shiftX, domR)}]`} color="cyan" sublabel="مقادیر مجاز ورودی" />
          <MetricCard
            label="بُرد تابع (سایه روی محور y)"
            value={kind === 'sqrt' ? `[${shiftY}, +∞)` : kind === 'frac' ? `ℝ − {${shiftY}}` : rngTex.replace(/\\/g, '')}
            color="rose"
            sublabel="مقادیر تولیدشده خروجی"
          />
        </>
      }
      formula={
        <LiveFormulaCard
          formulaTex={formulaTex}
          substitutedTex={`${subTex} \\implies D_f = ${domTex}, \\; R_f = ${rngTex}`}
          symbols={[
            { symbol: 'D_f', meaning: 'دامنه تابع (تصویر نمودار روی محور $x$ها)' },
            { symbol: 'R_f', meaning: 'بُرد تابع (تصویر نمودار روی محور $y$ها)' },
            { symbol: 'x \\neq a', meaning: 'در تابع کسری ریشه مخرج از دامنه حذف می‌شود' },
          ]}
          insight="در تابع درجه دوم روی بازه محدود $[L, R]$، حتماً ببینید آیا رأس سهمی ($x = 0$) درون بازه قرار گرفته یا نه؛ اگر درون بازه باشد، کمینه برد در رأس رخ می‌دهد نه در دو سر بازه!"
        />
      }
    />
  );
};

/* =========================================================
   LAB 5-3: Piecewise, Step, Absolute-Value & Shift Plotter
   ========================================================= */
export const Lab5_3: React.FC = () => {
  const [mode, setMode] = useState<'abs' | 'piecewise' | 'step'>('abs');
  const [h, setH] = useState(2);
  const [k, setK] = useState(1);
  const [xProbe, setXProbe] = useState(1.5);

  const mapX = (x: number) => 230 + (x / 6) * 185;
  const mapY = (y: number) => 165 - (y / 7) * 135;

  const evalF = (x: number): number => {
    if (mode === 'abs') return Math.abs(x - h) + k;
    if (mode === 'piecewise') return x >= 1 ? x + 1 : 0.5 * x * x;
    // step function (parking tariff): [0,1)->2, [1,2)->3.5, [2,3)->5, [3,4]->6.5
    if (x < 0) return 1;
    if (x < 1) return 2;
    if (x < 2) return 3.5;
    if (x < 3) return 5;
    return 6.5;
  };

  const yProbe = evalF(xProbe);

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-rose-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'abs', label: 'انتقال |x − h| + k' },
                { value: 'piecewise', label: 'تابع چندضابطه‌ای' },
                { value: 'step', label: 'تابع پلکانی' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 235" className="w-full h-auto max-h-[250px]">
            {/* Axes */}
            <line x1="35" y1="165" x2="428" y2="165" stroke="#475569" strokeWidth="2" />
            <line x1="230" y1="220" x2="230" y2="18" stroke="#475569" strokeWidth="2" />
            <text x="433" y="169" fontSize="11" fontWeight="900" className="fill-slate-600 dark:fill-slate-300">x</text>
            <text x="230" y="13" textAnchor="middle" fontSize="11" fontWeight="900" className="fill-slate-600 dark:fill-slate-300">y</text>

            {mode === 'abs' && (
              <g>
                {/* Reference |x| dashed */}
                <polyline
                  fill="none"
                  stroke="#94a3b8"
                  strokeDasharray="5 4"
                  strokeWidth="2"
                  points={`${mapX(-5.5)},${mapY(5.5)} ${mapX(0)},${mapY(0)} ${mapX(5.5)},${mapY(5.5)}`}
                />
                {/* Shifted |x-h|+k */}
                <polyline
                  fill="none"
                  stroke="#e11d48"
                  strokeWidth="3.2"
                  points={`${mapX(-5.5)},${mapY(Math.abs(-5.5 - h) + k)} ${mapX(h)},${mapY(k)} ${mapX(5.5)},${mapY(Math.abs(5.5 - h) + k)}`}
                />
                <circle cx={mapX(h)} cy={mapY(k)} r="5.5" fill="#e11d48" stroke="#fff" strokeWidth="2" />
                <text x={mapX(h)} y={mapY(k) + 18} textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#e11d48">
                  رأس ({h}, {k})
                </text>
              </g>
            )}

            {mode === 'piecewise' && (
              <g>
                {/* Left branch: 0.5x^2 for x < 1 */}
                <polyline
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth="3.2"
                  points={Array.from({ length: 40 }, (_, i) => {
                    const x = -3.5 + (i / 39) * 4.5;
                    return `${mapX(x).toFixed(1)},${mapY(0.5 * x * x).toFixed(1)}`;
                  }).join(' ')}
                />
                <circle cx={mapX(1)} cy={mapY(0.5)} r="5.5" fill="#fff" stroke="#0284c7" strokeWidth="2.5" />

                {/* Right branch: x + 1 for x >= 1 */}
                <line x1={mapX(1)} y1={mapY(2)} x2={mapX(5)} y2={mapY(6)} stroke="#e11d48" strokeWidth="3.2" />
                <circle cx={mapX(1)} cy={mapY(2)} r="5.5" fill="#e11d48" stroke="#fff" strokeWidth="2" />
              </g>
            )}

            {mode === 'step' && (
              <g>
                {[
                  { l: -2, r: 0, y: 1 },
                  { l: 0, r: 1, y: 2 },
                  { l: 1, r: 2, y: 3.5 },
                  { l: 2, r: 3, y: 5 },
                  { l: 3, r: 5, y: 6.5 },
                ].map((s, idx) => (
                  <g key={idx}>
                    <line x1={mapX(s.l)} y1={mapY(s.y)} x2={mapX(s.r)} y2={mapY(s.y)} stroke="#7c3aed" strokeWidth="3.5" />
                    <circle cx={mapX(s.l)} cy={mapY(s.y)} r="5" fill="#7c3aed" stroke="#fff" strokeWidth="1.5" />
                    <circle cx={mapX(s.r)} cy={mapY(s.y)} r="5" fill="#fff" stroke="#7c3aed" strokeWidth="2" />
                  </g>
                ))}
              </g>
            )}

            {/* Probe dot */}
            <line x1={mapX(xProbe)} y1="165" x2={mapX(xProbe)} y2={mapY(yProbe)} stroke="#10b981" strokeDasharray="4 3" strokeWidth="2" />
            <circle cx={mapX(xProbe)} cy={mapY(yProbe)} r="6.5" fill="#10b981" stroke="#fff" strokeWidth="2" />
            <text x={Math.min(395, mapX(xProbe) + 8)} y={Math.max(28, mapY(yProbe) - 8)} fontSize="11" fontWeight="900" fill="#059669">
              f({xProbe}) = {formatNum(yProbe, 2)}
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
            کاوش ضابطه و انتقال نمودار
          </div>
          <SliderControl label="نقطه ورودی آزمون" symbol="x_0" value={xProbe} min={-3} max={4.5} step={0.5} accentClass="text-emerald-600" onChange={setXProbe} />
          {mode === 'abs' && (
            <>
              <SliderControl label="انتقال افقی (+ راست، − چپ)" symbol="h" value={h} min={-3} max={3} step={0.5} accentClass="text-rose-600" onChange={setH} />
              <SliderControl label="انتقال عمودی (+ بالا، − پایین)" symbol="k" value={k} min={-2} max={3} step={0.5} accentClass="text-indigo-600" onChange={setK} />
            </>
          )}
        </div>
      }
      metrics={
        <>
          <MetricCard label={`مقدار f(${xProbe})`} value={formatNum(yProbe, 2)} color="emerald" sublabel="نقطه سبزرنگ روی نمودار" />
          <MetricCard
            label={mode === 'abs' ? 'بُرد تابع قدرمطلق' : mode === 'piecewise' ? 'ضابطه فعال در x₀' : 'پله فعال'}
            value={mode === 'abs' ? `[${k}, +∞)` : mode === 'piecewise' ? (xProbe >= 1 ? 'x + 1' : '0.5 x²') : `ثابت y = ${yProbe}`}
            color="rose"
            sublabel={mode === 'abs' ? `رأس در (${h}, ${k})` : 'براساس شرط دامنه'}
          />
        </>
      }
      formula={
        <LiveFormulaCard
          formulaTex={
            mode === 'abs'
              ? 'g(x) = |x - h| + k'
              : mode === 'piecewise'
              ? 'f(x) = \\begin{cases} x + 1 & x \\ge 1 \\\\ 0.5x^2 & x < 1 \\end{cases}'
              : 'f(x) = \\text{ثابت در هر پله } [m, m+1)'
          }
          substitutedTex={
            mode === 'abs'
              ? `g(${xProbe}) = |${xProbe} ${h >= 0 ? `- ${h}` : `+ ${Math.abs(h)}`}| ${k >= 0 ? `+ ${k}` : `- ${Math.abs(k)}`} = ${formatNum(yProbe, 2)}`
              : `f(${xProbe}) = ${formatNum(yProbe, 2)}`
          }
          symbols={[
            { symbol: 'h, k', meaning: 'مقدار انتقال افقی و عمودی نمودار پایه' },
            { symbol: 'x_0', meaning: 'ورودی انتخاب‌شده جهت بررسی ضابطه فعال' },
            { symbol: '\\bullet / \\circ', meaning: 'دایره توپر (شامل مرز $\\ge$) و توخالی (بدون مرز $<$)' },
          ]}
          insight="در انتقال نمودار $f(x - h) + k$، علامت داخل پرانتز برعکس جهت حرکت افقی است: برای رفتن به راست از $x$ کم می‌کنیم ($x - h$)!"
        />
      }
    />
  );
};
