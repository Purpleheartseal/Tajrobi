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
   LAB 3-1: Infinite Limits & Vertical Asymptote Sign Tester
   ========================================================= */
export const Lab3_1: React.FC = () => {
  const [mode, setMode] = useState<'asymptote' | 'hole'>('asymptote');
  const [k, setK] = useState(2);
  const [a, setA] = useState(1);
  const [nPow, setNPow] = useState(1);
  const [delta, setDelta] = useState(0.5);

  const cx = 230;
  const cy = 145;
  const sx = 38;
  const sy = 16;
  const toX = (x: number) => cx + x * sx;
  const toY = (y: number) => cy - y * sy;

  const evalFn = (x: number) => {
    if (mode === 'hole') {
      return Math.abs(x - a) < 1e-6 ? NaN : ((x - a) * (x + k)) / (x - a);
    }
    return k / Math.pow(x - a, nPow);
  };

  const xRight = a + delta;
  const xLeft = a - delta;
  const yRight = evalFn(xRight);
  const yLeft = evalFn(xLeft);

  const rightSign = mode === 'hole' ? fmtNum(a + k, 1) : k > 0 ? '+∞' : '-∞';
  const leftSign =
    mode === 'hole'
      ? fmtNum(a + k, 1)
      : (nPow % 2 === 0 ? (k > 0 ? '+∞' : '-∞') : k > 0 ? '-∞' : '+∞');
  const twoSided =
    mode === 'hole'
      ? fmtNum(a + k, 1)
      : leftSign === rightSign
      ? rightSign
      : 'موجود نیست';

  const buildBranch = (from: number, to: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 120; i++) {
      const x = from + (i / 120) * (to - from);
      const y = evalFn(x);
      if (isFinite(y) && Math.abs(y) < 12) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  };

  const leftBranch = buildBranch(-5.5, a - 0.06);
  const rightBranch = buildBranch(a + 0.06, 5.5);

  const formulaTex =
    mode === 'asymptote'
      ? `f(x) = \\frac{${fmtNum(k, 1)}}{(x ${fmtSign(-a, 1)})^{${nPow}}}`
      : `f(x) = \\frac{(x ${fmtSign(-a, 1)})(x ${fmtSign(k, 1)})}{x ${fmtSign(-a, 1)}}`;

  const subTex =
    mode === 'asymptote'
      ? `\\lim_{x\\to ${fmtNum(a, 1)}^-} f(x) = \\frac{${fmtNum(k, 1)}}{${nPow % 2 === 0 ? '0^+' : '0^-'}} = ${leftSign.replace('∞', '\\infty')}, \\quad \\lim_{x\\to ${fmtNum(a, 1)}^+} f(x) = \\frac{${fmtNum(k, 1)}}{0^+} = ${rightSign.replace('∞', '\\infty')}`
      : `\\lim_{x\\to ${fmtNum(a, 1)}} f(x) = \\lim_{x\\to ${fmtNum(a, 1)}} (x ${fmtSign(k, 1)}) = ${fmtNum(a + k, 1)} \\;\\text{(حفره، نه مجانب قائم!)}`;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'asymptote', label: 'مجانب قائم L / 0±' },
                { value: 'hole', label: 'تله حفره (رفع ابهام 0/0)' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 285" className="w-full h-auto max-h-[295px]">
            <defs>
              <clipPath id="clip12-3-1">
                <rect x="20" y="12" width="420" height="260" rx="10" />
              </clipPath>
            </defs>
            <rect x="20" y="12" width="420" height="260" rx="10" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" />
            <g clipPath="url(#clip12-3-1)">
              {[-4, -3, -2, -1, 1, 2, 3, 4].map((g) => (
                <line key={`gx-${g}`} x1={toX(g)} y1="12" x2={toX(g)} y2="272" className="stroke-slate-100 dark:stroke-slate-800/70" />
              ))}
              {[-6, -3, 3, 6].map((g) => (
                <line key={`gy-${g}`} x1="20" y1={toY(g)} x2="440" y2={toY(g)} className="stroke-slate-100 dark:stroke-slate-800/70" />
              ))}
              <line x1="20" y1={cy} x2="440" y2={cy} stroke="#64748b" strokeWidth="1.4" />
              <line x1={cx} y1="272" x2={cx} y2="12" stroke="#64748b" strokeWidth="1.4" />

              {/* Vertical Asymptote or Hole Guide */}
              <line
                x1={toX(a)}
                y1="12"
                x2={toX(a)}
                y2="272"
                stroke={mode === 'asymptote' ? '#ef4444' : '#94a3b8'}
                strokeWidth={mode === 'asymptote' ? '2.2' : '1.4'}
                strokeDasharray="6 4"
              />
              <text x={toX(a) + 6} y="28" fontSize="10.5" fontWeight="900" fill={mode === 'asymptote' ? '#dc2626' : '#64748b'}>
                x = {fmtNum(a, 1)} {mode === 'asymptote' ? '(VA)' : '(Hole)'}
              </text>

              {/* Curve Branches */}
              <path d={leftBranch} fill="none" stroke="#7c3aed" strokeWidth="3" />
              <path d={rightBranch} fill="none" stroke="#7c3aed" strokeWidth="3" />

              {/* Removable Hole circle */}
              {mode === 'hole' && (
                <circle cx={toX(a)} cy={toY(a + k)} r="5.5" className="fill-white dark:fill-slate-950" stroke="#e11d48" strokeWidth="2.5" />
              )}

              {/* Approach probe points a - delta and a + delta */}
              {[
                { x: xLeft, y: yLeft, col: '#f59e0b', tag: 'a⁻' },
                { x: xRight, y: yRight, col: '#10b981', tag: 'a⁺' },
              ].map((pt) => {
                const clampedY = Math.max(-7.6, Math.min(7.6, pt.y));
                return (
                  <g key={pt.tag}>
                    <line x1={toX(pt.x)} y1={cy} x2={toX(pt.x)} y2={toY(clampedY)} stroke={pt.col} strokeWidth="1.5" strokeDasharray="3 3" />
                    <circle cx={toX(pt.x)} cy={toY(clampedY)} r="5.5" fill={pt.col} stroke="#fff" strokeWidth="1.6" />
                  </g>
                );
              })}

              {/* Status badge */}
              <rect x="28" y="20" width="168" height="36" rx="8" className="fill-violet-50/95 dark:fill-violet-950/80 stroke-violet-200 dark:stroke-violet-800" />
              <text x="112" y="34" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#d97706">
                Left ({fmtNum(xLeft, 2)}): {fmtNum(yLeft, 1)}
              </text>
              <text x="112" y="49" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#059669">
                Right ({fmtNum(xRight, 2)}): {fmtNum(yRight, 1)}
              </text>
            </g>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
            <RichMathText text="بررسی همسایگی چپ و راست نقطه $x = a$" />
          </h3>
          <SliderControl
            label="ضریب صورت $k$"
            symbol="k"
            value={k}
            min={-4}
            max={4}
            step={1}
            accentClass="text-violet-600"
            onChange={(v) => setK(v === 0 ? 1 : v)}
          />
          <SliderControl
            label="ریشه مخرج (مکان خط قائم)"
            symbol="a"
            value={a}
            min={-2}
            max={2}
            step={0.5}
            accentClass="text-rose-600"
            onChange={setA}
          />
          {mode === 'asymptote' && (
            <SliderControl
              label="توان عامل $(x - a)^n$ (زوج یا فرد)"
              symbol="n"
              value={nPow}
              min={1}
              max={3}
              step={1}
              accentClass="text-indigo-600"
              onChange={setNPow}
            />
          )}
          <SliderControl
            label="فاصله نزدیک شدن به $a$ (همسایگی)"
            symbol="\delta"
            value={delta}
            min={0.1}
            max={1.5}
            step={0.05}
            accentClass="text-emerald-600"
            onChange={setDelta}
          />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="تحلیل علامت مخرج و حدهای یک‌طرفه"
          formulaTex={formulaTex}
          substitutedTex={subTex}
          symbols={[
            { symbol: 'a^+, a^-', meaning: 'میل متغیر $x$ به $a$ از همسایگی راست و چپ' },
            { symbol: '0^+, 0^-', meaning: 'مخرج نزدیک صفر با علامت مثبت یا منفی' },
            { symbol: 'x = a', meaning: 'مجانب قائم (فقط وقتی حداقل یک حد یک‌طرفه $\\pm\\infty$ شود)' },
          ]}
          insight="هرگاه توان $(x-a)^n$ در مخرج **زوج** باشد هر دو شاخه به یک سمت بی‌نهایت می‌روند و حد دوطرفه بی‌نهایت داریم؛ اما اگر توان **فرد** باشد شاخه‌ها در دو جهت مخالف می‌روند!"
        />
      }
      metrics={
        <>
          <MetricCard
            label="حد چپ / حد راست"
            value={`${leftSign}  |  ${rightSign}`}
            sublabel={`مخرج چپ: ${mode === 'hole' ? 'ساده شد' : nPow % 2 === 0 ? '$0^+$' : '$0^-$'}`}
            color="violet"
          />
          <MetricCard
            label="حد دوطرفه در $a$"
            value={twoSided}
            sublabel={mode === 'asymptote' ? `خط $x = ${fmtNum(a, 1)}$ مجانب قائم است` : 'حفره (بدون مجانب قائم)'}
            color={mode === 'asymptote' ? 'rose' : 'emerald'}
          />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 3-2: Limits at Infinity & Horizontal Asymptote Lab
   ========================================================= */
export const Lab3_2: React.FC = () => {
  const [mode, setMode] = useState<'rational' | 'radical'>('rational');
  const [degN, setDegN] = useState(2);
  const [degM, setDegM] = useState(2);
  const [aLead, setALead] = useState(4);
  const [bLead, setBLead] = useState(2);
  const [radA, setRadA] = useState(3); // sqrt(radA^2 x^2 + 4) + radC x  over  radB x + 1
  const [radC, setRadC] = useState(1);
  const [radB, setRadB] = useState(2);
  const [probeX, setProbeX] = useState(10);

  const cx = 230;
  const cy = 145;
  const sx = 16;
  const sy = 22;
  const toX = (x: number) => cx + x * sx;
  const toY = (y: number) => cy - y * sy;

  const evalFn = (x: number) => {
    if (mode === 'rational') {
      const num = aLead * Math.pow(x, degN) + 2;
      const den = bLead * Math.pow(x, degM) + 1;
      return Math.abs(den) < 0.05 ? NaN : num / den;
    }
    const den = radB * x + 1;
    if (Math.abs(den) < 0.15) return NaN;
    return (Math.sqrt(radA * radA * x * x + 4) + radC * x) / den;
  };

  const limPos =
    mode === 'rational'
      ? degN < degM
        ? 0
        : degN === degM
        ? aLead / bLead
        : aLead / bLead > 0
        ? Infinity
        : -Infinity
      : (radA + radC) / radB;

  const limNeg =
    mode === 'rational'
      ? degN < degM
        ? 0
        : degN === degM
        ? aLead / bLead
        : (degN - degM) % 2 === 0
        ? aLead / bLead > 0
          ? Infinity
          : -Infinity
        : aLead / bLead > 0
        ? -Infinity
        : Infinity
      : (-radA + radC) / radB;

  const segs: string[] = [];
  let cur: string[] = [];
  for (let i = 0; i <= 240; i++) {
    const x = -13 + (i / 240) * 26;
    const y = evalFn(x);
    if (!isFinite(y) || Math.abs(y) > 6.5) {
      if (cur.length > 1) segs.push(cur.join(' '));
      cur = [];
    } else {
      cur.push(`${cur.length === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
    }
  }
  if (cur.length > 1) segs.push(cur.join(' '));

  const formulaTex =
    mode === 'rational'
      ? `f(x) = \\frac{${aLead}x^{${degN}} + 2}{${bLead}x^{${degM}} + 1}`
      : `f(x) = \\frac{\\sqrt{${radA * radA}x^2 + 4} ${fmtSign(radC, 0)}x}{${radB}x + 1}`;

  const subTex =
    mode === 'rational'
      ? degN < degM
        ? `n = ${degN} < m = ${degM} \\implies \\lim_{x\\to\\pm\\infty} f(x) = 0`
        : degN === degM
        ? `n = m = ${degN} \\implies \\lim_{x\\to\\pm\\infty} f(x) = \\frac{${aLead}}{${bLead}} = ${fmtNum(aLead / bLead, 2)}`
        : `n = ${degN} > m = ${degM} \\implies \\text{مجانب افقی ندارد (حد } \\pm\\infty \\text{)}`
      : `x\\to +\\infty: \\frac{+${radA}x ${fmtSign(radC, 0)}x}{${radB}x} = ${fmtNum(limPos, 2)}, \\quad x\\to -\\infty: \\frac{-${radA}x ${fmtSign(radC, 0)}x}{${radB}x} = ${fmtNum(limNeg, 2)}`;

  const valPosProbe = evalFn(probeX);
  const valNegProbe = evalFn(-probeX);

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'rational', label: 'مقایسه درجات صورت و مخرج' },
                { value: 'radical', label: 'تله رادیکال √(x²) = |x|' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 285" className="w-full h-auto max-h-[295px]">
            <defs>
              <clipPath id="clip12-3-2">
                <rect x="20" y="12" width="420" height="260" rx="10" />
              </clipPath>
            </defs>
            <rect x="20" y="12" width="420" height="260" rx="10" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" />
            <g clipPath="url(#clip12-3-2)">
              {[-10, -5, 5, 10].map((g) => (
                <line key={`gx-${g}`} x1={toX(g)} y1="12" x2={toX(g)} y2="272" className="stroke-slate-100 dark:stroke-slate-800/70" />
              ))}
              {[-4, -2, 2, 4].map((g) => (
                <line key={`gy-${g}`} x1="20" y1={toY(g)} x2="440" y2={toY(g)} className="stroke-slate-100 dark:stroke-slate-800/70" />
              ))}
              <line x1="20" y1={cy} x2="440" y2={cy} stroke="#64748b" strokeWidth="1.4" />
              <line x1={cx} y1="272" x2={cx} y2="12" stroke="#64748b" strokeWidth="1.4" />

              {/* Horizontal Asymptotes */}
              {isFinite(limPos) && Math.abs(limPos) <= 5.5 && (
                <>
                  <line x1={cx} y1={toY(limPos)} x2="440" y2={toY(limPos)} stroke="#10b981" strokeWidth="2" strokeDasharray="6 4" />
                  <text x="432" y={toY(limPos) - 6} textAnchor="end" fontSize="10" fontWeight="900" fill="#059669">
                    y = {fmtNum(limPos, 2)} (+∞)
                  </text>
                </>
              )}
              {isFinite(limNeg) && Math.abs(limNeg) <= 5.5 && (
                <>
                  <line x1="20" y1={toY(limNeg)} x2={cx} y2={toY(limNeg)} stroke="#f59e0b" strokeWidth="2" strokeDasharray="6 4" />
                  <text x="28" y={toY(limNeg) - 6} textAnchor="start" fontSize="10" fontWeight="900" fill="#d97706">
                    y = {fmtNum(limNeg, 2)} (-∞)
                  </text>
                </>
              )}

              {/* Function curve */}
              {segs.map((d, idx) => (
                <path key={idx} d={d} fill="none" stroke="#7c3aed" strokeWidth="2.8" />
              ))}

              {/* Probe points at +X and -X */}
              {probeX <= 12.5 && isFinite(valPosProbe) && Math.abs(valPosProbe) < 6 && (
                <circle cx={toX(probeX)} cy={toY(valPosProbe)} r="5" fill="#10b981" stroke="#fff" strokeWidth="1.5" />
              )}
              {probeX <= 12.5 && isFinite(valNegProbe) && Math.abs(valNegProbe) < 6 && (
                <circle cx={toX(-probeX)} cy={toY(valNegProbe)} r="5" fill="#f59e0b" stroke="#fff" strokeWidth="1.5" />
              )}
            </g>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
            <RichMathText text="تنظیم درجات و بررسی رفتار در $\pm\infty$" />
          </h3>
          {mode === 'rational' ? (
            <>
              <SliderControl label="درجه صورت" symbol="n" value={degN} min={1} max={3} step={1} accentClass="text-violet-600" onChange={setDegN} />
              <SliderControl label="درجه مخرج" symbol="m" value={degM} min={1} max={3} step={1} accentClass="text-indigo-600" onChange={setDegM} />
              <SliderControl label="ضریب پرتوان صورت" symbol="a_n" value={aLead} min={-6} max={6} step={1} accentClass="text-emerald-600" onChange={(v) => setALead(v === 0 ? 1 : v)} />
              <SliderControl label="ضریب پرتوان مخرج" symbol="b_m" value={bLead} min={1} max={4} step={1} accentClass="text-amber-600" onChange={setBLead} />
            </>
          ) : (
            <>
              <SliderControl label="ضریب $a$ در $\sqrt{a^2 x^2 + 4}$" symbol="a" value={radA} min={1} max={4} step={1} accentClass="text-violet-600" onChange={setRadA} />
              <SliderControl label="ضریب $c x$ در صورت" symbol="c" value={radC} min={-3} max={3} step={1} accentClass="text-emerald-600" onChange={setRadC} />
              <SliderControl label="ضریب مخرج $b x$" symbol="b" value={radB} min={1} max={4} step={1} accentClass="text-amber-600" onChange={setRadB} />
            </>
          )}
          <SliderControl label="نقطه تست بزرگ $\pm X$" symbol="X" value={probeX} min={2} max={100} step={2} accentClass="text-cyan-600" onChange={setProbeX} />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="قضیه حد در بی‌نهایت و مجانب افقی"
          formulaTex={formulaTex}
          substitutedTex={subTex}
          symbols={[
            { symbol: 'n, m', meaning: 'بزرگ‌ترین توان صورت و مخرج در تابع گویا' },
            { symbol: '\\sqrt{x^2} = |x|', meaning: 'در $+\\infty$ برابر $+x$ و در $-\\infty$ برابر $-x$' },
            { symbol: 'y = L', meaning: 'خط مجانب افقی نمودار در جهت $+\\infty$ یا $-\\infty$' },
          ]}
          insight={
            mode === 'radical'
              ? 'ببینید! خط سبز ($+\\infty$) و خط نارنجی ($-\\infty$) دو مجانب افقی کاملاً متفاوت هستند زیرا هنگام $x \\to -\\infty$ علامت $\\sqrt{x^2} = -x$ برعکس می‌شود!'
              : 'مقایسه سریع: اگر $n < m$ مجانب افقی $y=0$ است، اگر $n = m$ مجانب افقی نسبت ضرایب پرتوان $y = a_n / b_m$ است، و اگر $n > m$ مجانب افقی نداریم.'
          }
        />
      }
      metrics={
        <>
          <MetricCard
            label={`مقدار در $x = +${probeX}$ / حد $+\\infty$`}
            value={`${fmtNum(valPosProbe, 2)} → ${isFinite(limPos) ? fmtNum(limPos, 2) : limPos > 0 ? '+∞' : '-∞'}`}
            sublabel="همگرایی به خط سبز"
            color="emerald"
          />
          <MetricCard
            label={`مقدار در $x = -${probeX}$ / حد $-\\infty$`}
            value={`${fmtNum(valNegProbe, 2)} → ${isFinite(limNeg) ? fmtNum(limNeg, 2) : limNeg > 0 ? '+∞' : '-∞'}`}
            sublabel="همگرایی به خط نارنجی"
            color="amber"
          />
        </>
      }
    />
  );
};
