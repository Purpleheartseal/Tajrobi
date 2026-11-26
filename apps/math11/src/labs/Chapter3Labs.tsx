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

/* =========================================================
   LAB 3-1: Absolute Value |ax+b|+c & Floor [ax+b] Grapher
   ========================================================= */
export const Lab3_1: React.FC = () => {
  const [fnType, setFnType] = useState<'floor' | 'abs'>('floor');
  const [a, setA] = useState(1);
  const [b, setB] = useState(0);
  const [c, setC] = useState(0);
  const [probeX, setProbeX] = useState(-1.4);

  const cx = 230;
  const cy = 145;
  const scaleX = 36;
  const scaleY = 26;
  const toX = (x: number) => cx + x * scaleX;
  const toY = (y: number) => cy - y * scaleY;

  const yProbe = fnType === 'floor' ? Math.floor(a * probeX + b) + c : a * Math.abs(probeX + b) + c;

  // Build steps for floor y = [a*x + b] + c for a > 0 or a < 0
  const steps: { xL: number; xR: number; y: number; leftClosed: boolean }[] = [];
  if (fnType === 'floor' && Math.abs(a) > 1e-6) {
    for (let n = -8; n <= 8; n++) {
      // n <= a*x + b < n + 1
      const p1 = (n - b) / a;
      const p2 = (n + 1 - b) / a;
      const xL = Math.min(p1, p2);
      const xR = Math.max(p1, p2);
      if (xR >= -6 && xL <= 6) {
        steps.push({ xL, xR, y: n + c, leftClosed: a > 0 });
      }
    }
  }

  // Abs curve y = a*|x + b| + c (vertex at x = -b, y = c)
  const absPts = Array.from({ length: 121 }, (_, i) => {
    const x = -6 + i * 0.1;
    const y = a * Math.abs(x + b) + c;
    return `${toX(x).toFixed(1)},${toY(y).toFixed(1)}`;
  }).join(' ');

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={fnType}
              onChange={setFnType}
              options={[
                { value: 'floor', label: 'تابع جزء صحیح $[ax+b]+c$' },
                { value: 'abs', label: 'تابع قدر مطلق $a|x+b|+c$' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 280" className="w-full h-auto max-h-[290px]">
            <defs>
              <clipPath id="clip3-1">
                <rect x="20" y="12" width="420" height="256" rx="10" />
              </clipPath>
            </defs>
            <rect x="20" y="12" width="420" height="256" rx="10" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1.2" />
            <g clipPath="url(#clip3-1)">
              {[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map((g) => (
                <line key={`gx-${g}`} x1={toX(g)} y1="12" x2={toX(g)} y2="268" className="stroke-slate-100 dark:stroke-slate-800/70" />
              ))}
              {[-4, -3, -2, -1, 1, 2, 3, 4].map((g) => (
                <line key={`gy-${g}`} x1="20" y1={toY(g)} x2="440" y2={toY(g)} className="stroke-slate-100 dark:stroke-slate-800/70" />
              ))}
              <line x1="20" y1={cy} x2="440" y2={cy} stroke="#64748b" strokeWidth="1.6" />
              <line x1={cx} y1="12" x2={cx} y2="268" stroke="#64748b" strokeWidth="1.6" />
              {[-4, -2, 2, 4].map((t) => (
                <text key={`tx-${t}`} x={toX(t)} y={cy + 13} textAnchor="middle" fontSize="9" className="fill-slate-400">{t}</text>
              ))}
              {[-4, -2, 2, 4].map((t) => (
                <text key={`ty-${t}`} x={cx - 8} y={toY(t) + 3} textAnchor="end" fontSize="9" className="fill-slate-400">{t}</text>
              ))}

              {fnType === 'floor' ? (
                steps.map((st, idx) => (
                  <g key={idx}>
                    <line
                      x1={toX(st.xL)}
                      y1={toY(st.y)}
                      x2={toX(st.xR)}
                      y2={toY(st.y)}
                      stroke="#7c3aed"
                      strokeWidth="3"
                    />
                    <circle
                      cx={toX(st.xL)}
                      cy={toY(st.y)}
                      r="4"
                      fill={st.leftClosed ? '#7c3aed' : '#ffffff'}
                      stroke="#7c3aed"
                      strokeWidth="2"
                    />
                    <circle
                      cx={toX(st.xR)}
                      cy={toY(st.y)}
                      r="4"
                      fill={st.leftClosed ? '#ffffff' : '#7c3aed'}
                      stroke="#7c3aed"
                      strokeWidth="2"
                    />
                  </g>
                ))
              ) : (
                <>
                  <line x1={toX(-b)} y1="14" x2={toX(-b)} y2="266" stroke="#a855f7" strokeWidth="1.3" strokeDasharray="5 4" />
                  <polyline points={absPts} fill="none" stroke="#7c3aed" strokeWidth="3" />
                  <circle cx={toX(-b)} cy={toY(c)} r="5.5" fill="#0284c7" stroke="#fff" strokeWidth="1.8" />
                </>
              )}

              {/* Probe marker */}
              <line x1={toX(probeX)} y1={cy} x2={toX(probeX)} y2={toY(yProbe)} stroke="#ef4444" strokeWidth="1.6" strokeDasharray="4 3" />
              <line x1={cx} y1={toY(yProbe)} x2={toX(probeX)} y2={toY(yProbe)} stroke="#ef4444" strokeWidth="1.6" strokeDasharray="4 3" />
              <circle cx={toX(probeX)} cy={toY(yProbe)} r="6" fill="#ef4444" stroke="#fff" strokeWidth="2" />
              <rect x="26" y="18" width="144" height="24" rx="7" className="fill-rose-50 dark:fill-rose-950/80 stroke-rose-200 dark:stroke-rose-800" />
              <text x="98" y="34" textAnchor="middle" fontSize="11" fontWeight="900" fill="#e11d48">
                f({fmtNum(probeX, 1)}) = {fmtNum(yProbe, 2)}
              </text>
            </g>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-3.5">
          <div className="text-xs font-extrabold text-violet-700 dark:text-violet-300">
            تنظیم پارامترهای نمودار و نقطه کاوشگر $x_0$
          </div>
          <SliderControl
            label={fnType === 'floor' ? 'ضریب افقی $x$ (طول پله $= 1/|a|$)' : 'ضریب بازشدگی قدر مطلق'}
            symbol="a"
            value={a}
            min={-2}
            max={2}
            step={0.5}
            onChange={(v) => setA(Math.abs(v) < 0.1 ? 0.5 : v)}
            accentClass="text-violet-600"
          />
          <SliderControl label="انتقال افقی" symbol="b" value={b} min={-3} max={3} step={0.5} onChange={setB} accentClass="text-cyan-600" />
          <SliderControl label="انتقال عمودی" symbol="c" value={c} min={-3} max={3} step={1} onChange={setC} accentClass="text-emerald-600" />
          <SliderControl label="نقطه ورودی دلخواه" symbol="x_0" value={probeX} min={-4.5} max={4.5} step={0.1} onChange={setProbeX} accentClass="text-rose-600" />
        </div>
      }
      formula={
        fnType === 'floor' ? (
          <LiveFormulaCard
            formulaTex="f(x) = [ax + b] + c, \qquad L_{\text{پله}} = \frac{1}{|a|}"
            substitutedTex={`f(${fmtNum(probeX, 1)}) = [${fmtNum(a * probeX + b, 2)}] ${fmtSign(c, 0)} = ${Math.floor(a * probeX + b)} ${fmtSign(c, 0)} = ${yProbe}`}
            symbols={[
              { symbol: '[u]', meaning: 'بزرگ‌ترین عدد صحیح کوچک‌تر یا مساوی $u$' },
              { symbol: 'L_{\\text{پله}}', meaning: 'طول هر پله افقی نمودار ($\\frac{1}{|a|}$)' },
              { symbol: 'c', meaning: 'انتقال عمودی کل پله‌ها' },
            ]}
            insight="دقت کنید وقتی $a > 0$ است سمت چپ هر پله **توپر** و سمت راست **توخالی** است؛ با منفی کردن $a$ جای نقاط توپر و توخالی برعکس می‌شود!"
          />
        ) : (
          <LiveFormulaCard
            formulaTex="f(x) = a|x + b| + c, \qquad V(-b, c)"
            substitutedTex={`f(${fmtNum(probeX, 1)}) = ${fmtNum(a, 1)}|${fmtNum(probeX + b, 1)}| ${fmtSign(c, 0)} = ${fmtNum(yProbe, 2)}`}
            symbols={[
              { symbol: 'V(-b, c)', meaning: 'نقطه شکست (رأس) نمودار قدر مطلق' },
              { symbol: 'a', meaning: 'شیب شاخه راست (مثبت: رو به بالا، منفی: رو به پایین)' },
              { symbol: 'c', meaning: 'مقدار اکسترمم (کمینه یا بیشینه تابع)' },
            ]}
            insight="نمودار $y = a|x + b| + c$ نسبت به خط قائم $x = -b$ متقارن است و در این نقطه گوشه تیز دارد."
          />
        )
      }
      metrics={
        fnType === 'floor' ? (
          <>
            <MetricCard label="خروجی در $x_0$" value={fmtNum(yProbe, 0)} color="rose" />
            <MetricCard label="طول هر پله ($1/|a|$)" value={fmtNum(1 / Math.abs(a), 2)} color="violet" />
            <MetricCard label="دامنه تابع" value="ℝ" color="cyan" />
            <MetricCard label="برد تابع" value="ℤ" color="emerald" sublabel="اعداد صحیح" />
          </>
        ) : (
          <>
            <MetricCard label="رأس نقطه شکست" value={`(${fmtNum(-b, 1)}, ${c})`} color="violet" />
            <MetricCard label="خروجی در $x_0$" value={fmtNum(yProbe, 2)} color="rose" />
            <MetricCard label="برد تابع" value={a > 0 ? `[${c}, +∞)` : `(-∞, ${c}]`} color="emerald" />
            <MetricCard label="محور تقارن" value={`x = ${fmtNum(-b, 1)}`} color="cyan" />
          </>
        )
      }
    />
  );
};

/* =========================================================
   LAB 3-2: One-to-One Horizontal Line Test & Inverse Mirror y=x
   ========================================================= */
export const Lab3_2: React.FC = () => {
  const [preset, setPreset] = useState<'linear' | 'quadPos' | 'quadAll' | 'cubic'>('quadPos');
  const [yLine, setYLine] = useState(2);
  const [xSample, setXSample] = useState(1.5);

  const cx = 230;
  const cy = 148;
  const scale = 28;
  const toX = (x: number) => cx + x * scale;
  const toY = (y: number) => cy - y * scale;

  const evalF = (x: number): number | null => {
    if (preset === 'linear') return 0.5 * x + 1.5;
    if (preset === 'quadPos') return x >= 0 ? 0.5 * x * x - 1 : null;
    if (preset === 'quadAll') return 0.5 * x * x - 1;
    return 0.25 * x * x * x;
  };

  const evalInv = (y: number): number | null => {
    if (preset === 'linear') return 2 * (y - 1.5);
    if (preset === 'quadPos') return y >= -1 ? Math.sqrt(2 * (y + 1)) : null;
    if (preset === 'cubic') return Math.cbrt(4 * y);
    return null;
  };

  const isOneToOne = preset !== 'quadAll';

  // Intersections with horizontal line y = yLine
  const hIntersections: number[] = [];
  if (preset === 'linear') hIntersections.push(2 * (yLine - 1.5));
  else if (preset === 'quadPos') {
    if (yLine >= -1) hIntersections.push(Math.sqrt(2 * (yLine + 1)));
  } else if (preset === 'quadAll') {
    if (yLine > -1) {
      const r = Math.sqrt(2 * (yLine + 1));
      hIntersections.push(-r, r);
    } else if (Math.abs(yLine + 1) < 1e-6) {
      hIntersections.push(0);
    }
  } else {
    hIntersections.push(Math.cbrt(4 * yLine));
  }

  // Build curves
  const fPts: string[] = [];
  const invPts: string[] = [];
  for (let i = 0; i <= 140; i++) {
    const t = -7 + i * 0.1;
    const yf = evalF(t);
    if (yf !== null && Math.abs(yf) <= 6) fPts.push(`${toX(t).toFixed(1)},${toY(yf).toFixed(1)}`);
    if (isOneToOne) {
      const yi = evalInv(t);
      if (yi !== null && Math.abs(yi) <= 6) invPts.push(`${toX(t).toFixed(1)},${toY(yi).toFixed(1)}`);
    }
  }

  const xClamped = preset === 'quadPos' ? Math.max(0, xSample) : xSample;
  const ySample = evalF(xClamped) ?? 0;

  const metaTex: Record<typeof preset, { f: string; inv: string; dom: string; rng: string }> = {
    linear: { f: 'f(x) = 0.5x + 1.5', inv: 'f^{-1}(x) = 2x - 3', dom: 'ℝ', rng: 'ℝ' },
    quadPos: { f: 'f(x) = 0.5x^2 - 1 \\;(x\\ge 0)', inv: 'f^{-1}(x) = \\sqrt{2(x+1)}', dom: '[0, +∞)', rng: '[-1, +∞)' },
    quadAll: { f: 'f(x) = 0.5x^2 - 1 \\;(x\\in\\mathbb{R})', inv: '\\text{وارون‌پذیر نیست (یک‌به‌یک نیست!)}', dom: 'ℝ', rng: '[-1, +∞)' },
    cubic: { f: 'f(x) = 0.25x^3', inv: 'f^{-1}(x) = \\sqrt[3]{4x}', dom: 'ℝ', rng: 'ℝ' },
  };

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={preset}
              onChange={setPreset}
              options={[
                { value: 'linear', label: 'خطی' },
                { value: 'quadPos', label: 'سهمی ($x\\ge 0$)' },
                { value: 'quadAll', label: 'سهمی کامل ($\\mathbb{R}$)' },
                { value: 'cubic', label: 'درجه ۳' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 280" className="w-full h-auto max-h-[290px]">
            <defs>
              <clipPath id="clip3-2">
                <rect x="20" y="12" width="420" height="256" rx="10" />
              </clipPath>
            </defs>
            <rect x="20" y="12" width="420" height="256" rx="10" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1.2" />
            <g clipPath="url(#clip3-2)">
              {[-6, -4, -2, 2, 4, 6].map((g) => (
                <line key={`gx-${g}`} x1={toX(g)} y1="12" x2={toX(g)} y2="268" className="stroke-slate-100 dark:stroke-slate-800/70" />
              ))}
              {[-4, -2, 2, 4].map((g) => (
                <line key={`gy-${g}`} x1="20" y1={toY(g)} x2="440" y2={toY(g)} className="stroke-slate-100 dark:stroke-slate-800/70" />
              ))}
              <line x1="20" y1={cy} x2="440" y2={cy} stroke="#64748b" strokeWidth="1.5" />
              <line x1={cx} y1="12" x2={cx} y2="268" stroke="#64748b" strokeWidth="1.5" />

              {/* Mirror axis y = x */}
              <line x1={toX(-6)} y1={toY(-6)} x2={toX(6)} y2={toY(6)} stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="6 4" />
              <text x={toX(3.7)} y={toY(4.1)} fontSize="10" fontWeight="800" className="fill-slate-400">y = x</text>

              {/* Horizontal test line */}
              <line
                x1="20"
                y1={toY(yLine)}
                x2="440"
                y2={toY(yLine)}
                stroke={hIntersections.length > 1 ? '#ef4444' : '#f59e0b'}
                strokeWidth="1.8"
                strokeDasharray="4 3"
              />

              {/* f(x) curve */}
              {fPts.length > 1 && <polyline points={fPts.join(' ')} fill="none" stroke="#0284c7" strokeWidth="3" />}
              {/* f^-1(x) curve */}
              {isOneToOne && invPts.length > 1 && <polyline points={invPts.join(' ')} fill="none" stroke="#10b981" strokeWidth="3" />}

              {/* Horizontal line intersections */}
              {hIntersections.map((ix, idx) => (
                <circle
                  key={idx}
                  cx={toX(ix)}
                  cy={toY(yLine)}
                  r="5.5"
                  fill={hIntersections.length > 1 ? '#ef4444' : '#f59e0b'}
                  stroke="#fff"
                  strokeWidth="1.8"
                />
              ))}

              {/* Mirror point pair (a, b) <-> (b, a) */}
              {isOneToOne && (
                <>
                  <line x1={toX(xClamped)} y1={toY(ySample)} x2={toX(ySample)} y2={toY(xClamped)} stroke="#8b5cf6" strokeWidth="1.5" strokeDasharray="3 3" />
                  <circle cx={toX(xClamped)} cy={toY(ySample)} r="5.5" fill="#0284c7" stroke="#fff" strokeWidth="1.8" />
                  <text x={toX(xClamped) + 8} y={toY(ySample) - 6} fontSize="10" fontWeight="900" fill="#0284c7">
                    ({fmtNum(xClamped, 1)}, {fmtNum(ySample, 1)})
                  </text>
                  <circle cx={toX(ySample)} cy={toY(xClamped)} r="5.5" fill="#10b981" stroke="#fff" strokeWidth="1.8" />
                  <text x={toX(ySample) + 8} y={toY(xClamped) + 14} fontSize="10" fontWeight="900" fill="#059669">
                    ({fmtNum(ySample, 1)}, {fmtNum(xClamped, 1)})
                  </text>
                </>
              )}

              {/* Legend */}
              <text x="30" y="28" fontSize="10" fontWeight="800" fill="#0284c7">— نمودار f(x)</text>
              {isOneToOne && <text x="30" y="42" fontSize="10" fontWeight="800" fill="#059669">— نمودار وارون f⁻¹(x)</text>}
            </g>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-xs font-extrabold text-violet-700 dark:text-violet-300">
            آزمون خط افقی و تقارن زوج‌های مرتب نسبت به $y = x$
          </div>
          <SliderControl
            label="ارتفاع خط افقی آزمون"
            symbol="y = c"
            value={yLine}
            min={-3.5}
            max={3.5}
            step={0.5}
            onChange={setYLine}
            accentClass={hIntersections.length > 1 ? 'text-rose-600' : 'text-amber-600'}
          />
          {isOneToOne && (
            <SliderControl
              label="نقطه نمونه روی $f$"
              symbol="x_0"
              value={xClamped}
              min={preset === 'quadPos' ? 0 : -2.5}
              max={3}
              step={0.5}
              onChange={setXSample}
              accentClass="text-cyan-600"
            />
          )}
          <div className={`rounded-xl p-3 text-xs font-bold border ${hIntersections.length > 1 ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800' : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'}`}>
            {hIntersections.length > 1
              ? `رد آزمون خط افقی! خط y = ${yLine} نمودار را در ۲ نقطه قطع کرد؛ پس تابع یک‌به‌یک نیست.`
              : `تعداد تقاطع خط افقی y = ${yLine} با نمودار: ${hIntersections.length} نقطه (حداکثر ۱ نقطه).`}
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          formulaTex={`${metaTex[preset].f} \\quad \\Longleftrightarrow \\quad ${metaTex[preset].inv}`}
          substitutedTex={
            isOneToOne
              ? `(${fmtNum(xClamped, 1)},\\; ${fmtNum(ySample, 1)}) \\in f \\iff (${fmtNum(ySample, 1)},\\; ${fmtNum(xClamped, 1)}) \\in f^{-1}`
              : 'f(-x) = f(x) \\Rightarrow \\text{دو ورودی متفاوت، خروجی یکسان دارند!}'
          }
          symbols={[
            { symbol: 'f^{-1}', meaning: 'تابع وارون $f$ (قرینه نسبت به خط $y = x$)' },
            { symbol: 'D_{f^{-1}}', meaning: 'دامنه وارون، دقیقاً برابر برد تابع اصلی ($R_f$)' },
            { symbol: 'R_{f^{-1}}', meaning: 'برد وارون، دقیقاً برابر دامنه تابع اصلی ($D_f$)' },
          ]}
          insight="با انتخاب حالت «سهمی کامل» و سپس «سهمی ($x \ge 0$)» ببینید چگونه محدود کردن دامنه به یک سمت رأس، تابع را یک‌به‌یک و وارون‌پذیر می‌کند!"
        />
      }
      metrics={
        <>
          <MetricCard label="وضعیت یک‌به‌یک" value={isOneToOne ? 'بله (وارون‌پذیر)' : 'خیر'} color={isOneToOne ? 'emerald' : 'rose'} />
          <MetricCard label="تقاطع خط افقی" value={`${hIntersections.length} نقطه`} color={hIntersections.length > 1 ? 'rose' : 'amber'} />
          <MetricCard label="دامنه $f$ (= برد $f^{-1}$)" value={metaTex[preset].dom} color="cyan" />
          <MetricCard label="برد $f$ (= دامنه $f^{-1}$)" value={metaTex[preset].rng} color="violet" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 3-3: Algebraic Operations on Functions & Domain Intersection
   ========================================================= */
export const Lab3_3: React.FC = () => {
  const [op, setOp] = useState<'add' | 'sub' | 'mul' | 'div'>('add');
  const [aDom, setADom] = useState(-2); // f(x) = sqrt(x - aDom), D_f = [aDom, +inf)
  const [bDom, setBDom] = useState(4);  // g(x) = sqrt(bDom - x), D_g = (-inf, bDom]
  const [xProbe, setXProbe] = useState(1);

  const cx = 230;
  const cy = 155;
  const scaleX = 36;
  const scaleY = 26;
  const toX = (x: number) => cx + x * scaleX;
  const toY = (y: number) => cy - y * scaleY;

  const hasOverlap = aDom <= bDom;
  const evalOp = (x: number): number | null => {
    if (x < aDom - 1e-6 || x > bDom + 1e-6) return null;
    const fx = Math.sqrt(Math.max(0, x - aDom));
    const gx = Math.sqrt(Math.max(0, bDom - x));
    if (op === 'add') return fx + gx;
    if (op === 'sub') return fx - gx;
    if (op === 'mul') return fx * gx;
    if (Math.abs(gx) < 1e-5) return null;
    return fx / gx;
  };

  const fPts: string[] = [];
  const gPts: string[] = [];
  const hPts: string[] = [];
  for (let i = 0; i <= 240; i++) {
    const x = -5.5 + i * 0.046;
    if (x >= aDom) fPts.push(`${toX(x).toFixed(1)},${toY(Math.sqrt(x - aDom)).toFixed(1)}`);
    if (x <= bDom) gPts.push(`${toX(x).toFixed(1)},${toY(Math.sqrt(bDom - x)).toFixed(1)}`);
    const hv = evalOp(x);
    if (hv !== null && Math.abs(hv) <= 5.5) hPts.push(`${toX(x).toFixed(1)},${toY(hv).toFixed(1)}`);
  }

  const probeVal = evalOp(xProbe);
  const opSym = op === 'add' ? '+' : op === 'sub' ? '-' : op === 'mul' ? '\\cdot' : '/';
  const domainText = !hasOverlap
    ? '∅ (تهی)'
    : op === 'div'
    ? aDom === bDom
      ? '∅ (تهی)'
      : `[${aDom}, ${bDom})`
    : `[${aDom}, ${bDom}]`;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={op}
              onChange={setOp}
              options={[
                { value: 'add', label: 'جمع (f + g)' },
                { value: 'sub', label: 'تفریق (f - g)' },
                { value: 'mul', label: 'ضرب (f · g)' },
                { value: 'div', label: 'تقسیم (f / g)' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 285" className="w-full h-auto max-h-[295px]">
            <defs>
              <clipPath id="clip3-3">
                <rect x="20" y="10" width="420" height="205" rx="10" />
              </clipPath>
            </defs>
            <rect x="20" y="10" width="420" height="205" rx="10" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1.2" />
            <g clipPath="url(#clip3-3)">
              {[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map((g) => (
                <line key={`gx-${g}`} x1={toX(g)} y1="10" x2={toX(g)} y2="215" className="stroke-slate-100 dark:stroke-slate-800/70" />
              ))}
              <line x1="20" y1={cy} x2="440" y2={cy} stroke="#64748b" strokeWidth="1.5" />
              <line x1={cx} y1="10" x2={cx} y2="215" stroke="#64748b" strokeWidth="1.5" />

              {/* Domain overlap highlight band */}
              {hasOverlap && (
                <rect
                  x={toX(aDom)}
                  y="10"
                  width={Math.max(2, toX(bDom) - toX(aDom))}
                  height="205"
                  fill="rgba(139,92,246,0.08)"
                />
              )}
              {fPts.length > 1 && <polyline points={fPts.join(' ')} fill="none" stroke="#0284c7" strokeWidth="2" strokeDasharray="5 3" />}
              {gPts.length > 1 && <polyline points={gPts.join(' ')} fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="5 3" />}
              {hPts.length > 1 && <polyline points={hPts.join(' ')} fill="none" stroke="#7c3aed" strokeWidth="3.2" />}

              {probeVal !== null && Math.abs(probeVal) <= 5.5 && (
                <>
                  <line x1={toX(xProbe)} y1={cy} x2={toX(xProbe)} y2={toY(probeVal)} stroke="#ef4444" strokeWidth="1.5" strokeDasharray="3 3" />
                  <circle cx={toX(xProbe)} cy={toY(probeVal)} r="5.5" fill="#ef4444" stroke="#fff" strokeWidth="1.8" />
                </>
              )}
              <text x="30" y="26" fontSize="10" fontWeight="800" fill="#0284c7">-- f(x)=√(x{fmtSign(-aDom, 0)})</text>
              <text x="155" y="26" fontSize="10" fontWeight="800" fill="#d97706">-- g(x)=√({bDom}-x)</text>
              <text x="295" y="26" fontSize="10" fontWeight="900" fill="#7c3aed">— نتیجه عمل جبری</text>
            </g>

            {/* Domain Intersection Bar at bottom */}
            <rect x="20" y="222" width="420" height="54" rx="10" className="fill-slate-100/90 dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-800" />
            <text x="32" y="238" fontSize="9.5" fontWeight="800" fill="#0284c7">D_f</text>
            <line x1={toX(aDom)} y1="235" x2="432" y2="235" stroke="#0284c7" strokeWidth="3" />
            <circle cx={toX(aDom)} cy="235" r="3.5" fill="#0284c7" />

            <text x="32" y="252" fontSize="9.5" fontWeight="800" fill="#d97706">D_g</text>
            <line x1="60" y1="249" x2={toX(bDom)} y2="249" stroke="#f59e0b" strokeWidth="3" />
            <circle cx={toX(bDom)} cy="249" r="3.5" fill="#f59e0b" />

            <text x="32" y="267" fontSize="9.5" fontWeight="900" fill="#7c3aed">دامنه</text>
            {hasOverlap && !(op === 'div' && aDom === bDom) && (
              <>
                <line x1={toX(aDom)} y1="263" x2={toX(bDom)} y2="263" stroke="#7c3aed" strokeWidth="4" />
                <circle cx={toX(aDom)} cy="263" r="4" fill="#7c3aed" />
                <circle
                  cx={toX(bDom)}
                  cy="263"
                  r="4"
                  fill={op === 'div' ? '#ffffff' : '#7c3aed'}
                  stroke="#7c3aed"
                  strokeWidth="2"
                />
              </>
            )}
          </svg>
        </div>
      }
      controls={
        <div className="space-y-3.5">
          <div className="text-xs font-extrabold text-violet-700 dark:text-violet-300">
            تنظیم مرز دامنه‌های $f(x) = \sqrt{`{x - a}`}$ و $g(x) = \sqrt{`{b - x}`}$
          </div>
          <SliderControl label="مرز چپ دامنه $f$" symbol="a" value={aDom} min={-4} max={4} step={1} onChange={setADom} accentClass="text-cyan-600" />
          <SliderControl label="مرز راست دامنه $g$" symbol="b" value={bDom} min={-4} max={4} step={1} onChange={setBDom} accentClass="text-amber-600" />
          <SliderControl label="نقطه آزمایش ورودی" symbol="x_0" value={xProbe} min={-4.5} max={4.5} step={0.5} onChange={setXProbe} accentClass="text-rose-600" />
        </div>
      }
      formula={
        <LiveFormulaCard
          formulaTex={
            op === 'div'
              ? 'D_{f/g} = (D_f \\cap D_g) - \\{x \\mid g(x) = 0\\}'
              : `D_{f ${opSym} g} = D_f \\cap D_g`
          }
          substitutedTex={`D = [${aDom}, +\\infty) \\cap (-\\infty, ${bDom}] ${op === 'div' ? `- \\{${bDom}\\}` : ''} = ${!hasOverlap || (op === 'div' && aDom === bDom) ? '\\emptyset' : op === 'div' ? `[${aDom}, ${bDom})` : `[${aDom}, ${bDom}]`}`}
          symbols={[
            { symbol: 'D_f', meaning: 'دامنه تابع اول ($x \\ge a$)' },
            { symbol: 'D_g', meaning: 'دامنه تابع دوم ($x \\le b$)' },
            { symbol: 'D_f \\cap D_g', meaning: 'اشتراک دو دامنه (نوار بنفش در پایین نمودار)' },
          ]}
          insight={
            op === 'div'
              ? `در تقسیم $f/g$، نقطه $x = ${bDom}$ چون $g(${bDom}) = 0$ می‌شود با دایره توخالی از دامنه حذف شده است!`
              : 'وقتی $a > b$ شود، اشتراک دو دامنه تهی ($\\emptyset$) شده و تابع ترکیبی اصلاً وجود نخواهد داشت.'
          }
        />
      }
      metrics={
        <>
          <MetricCard label="دامنه $f$" value={`[${aDom}, +∞)`} color="cyan" />
          <MetricCard label="دامنه $g$" value={`(-∞, ${bDom}]`} color="amber" />
          <MetricCard label="دامنه نتیجه" value={domainText} color={hasOverlap ? 'violet' : 'rose'} />
          <MetricCard label={`مقدار در x₀ = ${xProbe}`} value={probeVal !== null ? fmtNum(probeVal, 2) : 'خارج از دامنه'} color={probeVal !== null ? 'emerald' : 'rose'} />
        </>
      }
    />
  );
};
