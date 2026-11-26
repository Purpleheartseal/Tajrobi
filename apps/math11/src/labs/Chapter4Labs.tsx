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
   LAB 4-1: Radian / Degree Arc Length & Sector Area Wheel
   ========================================================= */
export const Lab4_1: React.FC = () => {
  const [deg, setDeg] = useState(120);
  const [R, setR] = useState(6);

  const rad = (deg * Math.PI) / 180;
  const arcLen = R * rad;
  const sectorArea = 0.5 * R * R * rad;
  const sectorPerim = 2 * R + arcLen;

  // Visual circle centered at (230, 145)
  const cx = 230;
  const cy = 145;
  const rPx = 42 + R * 6.5; // scales visually with R in [2..12]
  const ex = cx + rPx * Math.cos(rad);
  const ey = cy - rPx * Math.sin(rad);
  const largeArc = deg > 180 ? 1 : 0;

  // Format pi fraction nicely for common angles
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const g = gcd(deg, 180);
  const piNum = deg / g;
  const piDen = 180 / g;
  const piFracTex =
    deg === 0
      ? '0'
      : piDen === 1
      ? `${piNum === 1 ? '' : piNum}\\pi`
      : `\\frac{${piNum === 1 ? '' : piNum}\\pi}{${piDen}}`;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-amber-50/40 dark:from-slate-900 dark:to-slate-950 space-y-2">
          <svg viewBox="0 0 460 285" className="w-full h-auto max-h-[295px]">
            <rect x="16" y="10" width="428" height="265" rx="12" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1.2" />

            {/* Axes */}
            <line x1="65" y1={cy} x2="395" y2={cy} stroke="#cbd5e1" strokeWidth="1.2" className="dark:stroke-slate-700" />
            <line x1={cx} y1="22" x2={cx} y2="268" stroke="#cbd5e1" strokeWidth="1.2" className="dark:stroke-slate-700" />

            {/* Full circle outline */}
            <circle cx={cx} cy={cy} r={rPx} fill="none" stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="5 4" />

            {/* Shaded Sector */}
            {deg > 0 && deg < 360 && (
              <path
                d={`M ${cx} ${cy} L ${cx + rPx} ${cy} A ${rPx} ${rPx} 0 ${largeArc} 0 ${ex} ${ey} Z`}
                fill="rgba(245,158,11,0.22)"
                stroke="#d97706"
                strokeWidth="2"
              />
            )}
            {deg === 360 && (
              <circle cx={cx} cy={cy} r={rPx} fill="rgba(245,158,11,0.22)" stroke="#d97706" strokeWidth="2.5" />
            )}

            {/* Highlighted Arc l = R * alpha */}
            {deg > 0 && deg < 360 && (
              <path
                d={`M ${cx + rPx} ${cy} A ${rPx} ${rPx} 0 ${largeArc} 0 ${ex} ${ey}`}
                fill="none"
                stroke="#ef4444"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
            )}

            {/* 1 radian reference tick (~57.3 deg) */}
            <circle cx={cx + rPx * Math.cos(1)} cy={cy - rPx * Math.sin(1)} r="3.5" fill="#0284c7" />
            <text x={cx + (rPx + 14) * Math.cos(1)} y={cy - (rPx + 14) * Math.sin(1)} fontSize="9.5" fontWeight="800" fill="#0284c7">
              1 rad (≈57.3°)
            </text>

            {/* Radius & Center */}
            <line x1={cx} y1={cy} x2={cx + rPx} y2={cy} stroke="#0f172a" strokeWidth="2.2" className="dark:stroke-slate-200" />
            <circle cx={cx} cy={cy} r="4.5" fill="#0f172a" className="dark:fill-white" />
            <text x={cx + rPx / 2} y={cy + 16} textAnchor="middle" fontSize="11" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
              R = {R}
            </text>

            {/* Info badges */}
            <rect x="26" y="20" width="120" height="42" rx="8" className="fill-amber-50 dark:fill-amber-950/70 stroke-amber-200 dark:stroke-amber-800" />
            <text x="86" y="37" textAnchor="middle" fontSize="11" fontWeight="900" fill="#b45309">θ = {deg}°</text>
            <text x="86" y="53" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#d97706">α ≈ {fmtNum(rad, 2)} rad</text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-xs font-extrabold text-amber-700 dark:text-amber-300">
            تنظیم زاویه مرکزی و شعاع دایره
          </div>
          <SliderControl label="زاویه مرکزی (درجه)" symbol="\theta" value={deg} min={0} max={360} step={15} unit="°" onChange={setDeg} accentClass="text-amber-600" />
          <SliderControl label="شعاع دایره" symbol="R" value={R} min={2} max={12} step={1} unit="cm" onChange={setR} accentClass="text-cyan-600" />
          <div className="flex flex-wrap gap-1.5">
            {[30, 45, 60, 90, 120, 150, 180, 270].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDeg(d)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer border ${
                  deg === d
                    ? 'bg-amber-500 text-white border-amber-500'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {d}°
              </button>
            ))}
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          formulaTex="\frac{\theta}{180^\circ} = \frac{\alpha}{\pi}, \qquad l = R\alpha, \qquad S = \frac{1}{2}R^2\alpha"
          substitutedTex={`\\alpha = ${piFracTex} \\approx ${fmtNum(rad, 2)}\\;\\text{rad}, \\qquad l = ${R} \\times ${fmtNum(rad, 2)} = ${fmtNum(arcLen, 2)}, \\qquad S = ${fmtNum(sectorArea, 2)}`}
          symbols={[
            { symbol: '\\theta', meaning: 'زاویه مرکزی برحسب درجه', unit: '°' },
            { symbol: '\\alpha', meaning: 'زاویه مرکزی برحسب رادیان', unit: 'rad' },
            { symbol: 'l', meaning: 'طول کمان روبه‌روی زاویه (قرمز)', unit: 'cm' },
            { symbol: 'S', meaning: 'مساحت قطاع دایره (بخش نارنجی)', unit: 'cm²' },
          ]}
          insight="نقطه آبی روی دایره دقیقاً $1\;\text{rad} \approx 57.3^\circ$ را نشان می‌دهد؛ جایی که طول کمان قرمز با خود شعاع $R$ برابر می‌شود!"
        />
      }
      metrics={
        <>
          <MetricCard label="زاویه (رادیان)" value={fmtNum(rad, 3)} unit="rad" color="amber" />
          <MetricCard label="طول کمان ($l = R\alpha$)" value={fmtNum(arcLen, 2)} unit="cm" color="rose" />
          <MetricCard label="مساحت قطاع ($S$)" value={fmtNum(sectorArea, 2)} unit="cm²" color="emerald" />
          <MetricCard label="محیط قطاع ($2R + l$)" value={fmtNum(sectorPerim, 2)} unit="cm" color="cyan" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 4-2: Quadrant Reduction Unit Circle Explorer
   ========================================================= */
export const Lab4_2: React.FC = () => {
  const [alphaDeg, setAlphaDeg] = useState(30);
  const [rel, setRel] = useState<'neg' | 'piMinus' | 'piPlus' | 'halfMinus' | 'halfPlus' | 'threeHalfMinus' | 'twoPiMinus'>('piMinus');

  const relInfo: Record<
    typeof rel,
    { label: string; thetaDeg: (a: number) => number; sinTex: string; cosTex: string; tanTex: string; axis: string }
  > = {
    neg: { label: '-α', thetaDeg: (a) => -a, sinTex: '-\\sin\\alpha', cosTex: '+\\cos\\alpha', tanTex: '-\\tan\\alpha', axis: 'محور افقی (نام ثابت)' },
    piMinus: { label: 'π - α', thetaDeg: (a) => 180 - a, sinTex: '+\\sin\\alpha', cosTex: '-\\cos\\alpha', tanTex: '-\\tan\\alpha', axis: 'محور افقی (نام ثابت)' },
    piPlus: { label: 'π + α', thetaDeg: (a) => 180 + a, sinTex: '-\\sin\\alpha', cosTex: '-\\cos\\alpha', tanTex: '+\\tan\\alpha', axis: 'محور افقی (نام ثابت)' },
    halfMinus: { label: 'π/2 - α', thetaDeg: (a) => 90 - a, sinTex: '+\\cos\\alpha', cosTex: '+\\sin\\alpha', tanTex: '+\\cot\\alpha', axis: 'محور قائم (تبدیل به متمم)' },
    halfPlus: { label: 'π/2 + α', thetaDeg: (a) => 90 + a, sinTex: '+\\cos\\alpha', cosTex: '-\\sin\\alpha', tanTex: '-\\cot\\alpha', axis: 'محور قائم (تبدیل به متمم)' },
    threeHalfMinus: { label: '3π/2 - α', thetaDeg: (a) => 270 - a, sinTex: '-\\cos\\alpha', cosTex: '-\\sin\\alpha', tanTex: '+\\cot\\alpha', axis: 'محور قائم (تبدیل به متمم)' },
    twoPiMinus: { label: '2π - α', thetaDeg: (a) => 360 - a, sinTex: '-\\sin\\alpha', cosTex: '+\\cos\\alpha', tanTex: '-\\tan\\alpha', axis: 'محور افقی (نام ثابت)' },
  };

  const info = relInfo[rel];
  const thetaDeg = info.thetaDeg(alphaDeg);
  const aRad = (alphaDeg * Math.PI) / 180;
  const tRad = (thetaDeg * Math.PI) / 180;

  const cx = 230;
  const cy = 142;
  const R = 102;

  const ax = cx + R * Math.cos(aRad);
  const ay = cy - R * Math.sin(aRad);
  const tx = cx + R * Math.cos(tRad);
  const ty = cy - R * Math.sin(tRad);

  const sinT = Math.sin(tRad);
  const cosT = Math.cos(tRad);
  const tanT = Math.tan(tRad);

  const normDeg = ((thetaDeg % 360) + 360) % 360;
  const quad = normDeg < 90 ? 'ربع اول (I)' : normDeg < 180 ? 'ربع دوم (II)' : normDeg < 270 ? 'ربع سوم (III)' : 'ربع چهارم (IV)';

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-amber-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={rel}
              onChange={setRel}
              options={[
                { value: 'neg', label: '-α' },
                { value: 'piMinus', label: 'π-α' },
                { value: 'piPlus', label: 'π+α' },
                { value: 'halfMinus', label: 'π/2-α' },
                { value: 'halfPlus', label: 'π/2+α' },
                { value: 'threeHalfMinus', label: '3π/2-α' },
                { value: 'twoPiMinus', label: '2π-α' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 282" className="w-full h-auto max-h-[292px]">
            <rect x="16" y="8" width="428" height="266" rx="12" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1.2" />

            {/* Quadrant sign labels */}
            <text x="368" y="34" fontSize="10" fontWeight="800" className="fill-slate-400">I: همه +</text>
            <text x="32" y="34" fontSize="10" fontWeight="800" className="fill-slate-400">II: فقط sin +</text>
            <text x="32" y="262" fontSize="10" fontWeight="800" className="fill-slate-400">III: فقط tan/cot +</text>
            <text x="352" y="262" fontSize="10" fontWeight="800" className="fill-slate-400">IV: فقط cos +</text>

            {/* Axes */}
            <line x1="85" y1={cy} x2="375" y2={cy} stroke="#64748b" strokeWidth="1.5" />
            <line x1={cx} y1="22" x2={cx} y2="262" stroke="#64748b" strokeWidth="1.5" />
            <text x="380" y={cy + 4} fontSize="10.5" fontWeight="900" fill="#0284c7">cos</text>
            <text x={cx + 6} y="26" fontSize="10.5" fontWeight="900" fill="#e11d48">sin</text>

            {/* Unit Circle */}
            <circle cx={cx} cy={cy} r={R} fill="none" stroke="#94a3b8" strokeWidth="2" />

            {/* Reference angle alpha (ghost) */}
            <line x1={cx} y1={cy} x2={ax} y2={ay} stroke="#94a3b8" strokeWidth="1.8" strokeDasharray="4 3" />
            <circle cx={ax} cy={ay} r="4.5" fill="#94a3b8" />
            <text x={ax + 8} y={ay - 5} fontSize="10" fontWeight="800" className="fill-slate-500">α ({alphaDeg}°)</text>

            {/* Target angle theta */}
            <line x1={cx} y1={cy} x2={tx} y2={ty} stroke="#f59e0b" strokeWidth="3" />
            {/* Cos projection (horizontal) */}
            <line x1={cx} y1={cy} x2={tx} y2={cy} stroke="#0284c7" strokeWidth="3.5" />
            {/* Sin projection (vertical) */}
            <line x1={tx} y1={cy} x2={tx} y2={ty} stroke="#ef4444" strokeWidth="3.5" />
            <circle cx={tx} cy={ty} r="6.5" fill="#f59e0b" stroke="#fff" strokeWidth="2" />
            <text x={tx + (tx >= cx ? 10 : -10)} y={ty + (ty <= cy ? -8 : 15)} textAnchor={tx >= cx ? 'start' : 'end'} fontSize="11" fontWeight="900" fill="#d97706">
              {info.label} ({thetaDeg}°)
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-xs font-extrabold text-amber-700 dark:text-amber-300">
            انتخاب زاویه حاده مرجع $\alpha$ و مشاهده تصویر در ربع مقصد
          </div>
          <SliderControl label="زاویه مرجع ربع اول" symbol="\alpha" value={alphaDeg} min={10} max={80} step={5} unit="°" onChange={setAlphaDeg} accentClass="text-amber-600" />
          <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200 space-y-1">
            <div><strong className="text-amber-700 dark:text-amber-400">ربع مقصد:</strong> {quad}</div>
            <div><strong className="text-amber-700 dark:text-amber-400">قاعده محور:</strong> {info.axis}</div>
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          formulaTex={`\\sin(${info.label.replace('α', '\\alpha').replace('π', '\\pi')}) = ${info.sinTex}, \\qquad \\cos(${info.label.replace('α', '\\alpha').replace('π', '\\pi')}) = ${info.cosTex}`}
          substitutedTex={`\\sin(${thetaDeg}^\\circ) = ${fmtNum(sinT, 3)}, \\quad \\cos(${thetaDeg}^\\circ) = ${fmtNum(cosT, 3)}, \\quad \\tan(${thetaDeg}^\\circ) = ${fmtNum(tanT, 3)}`}
          symbols={[
            { symbol: '\\cos\\theta', meaning: 'تصویر افقی (خط آبی) روی محور طول‌ها' },
            { symbol: '\\sin\\theta', meaning: 'تصویر عمودی (خط قرمز) روی محور عرض‌ها' },
            { symbol: '\\sin^2\\theta+\\cos^2\\theta', meaning: 'اتحاد فیثاغورس دایره واحد (همواره برابر $1$)' },
          ]}
          insight="مقایسه طول خطوط آبی ($\cos$) و قرمز ($\sin$) با زاویه مرجع $\alpha$: هرگاه از محور قائم ($\frac{\pi}{2}, \frac{3\pi}{2}$) حرکت کنید، جای طول آبی و قرمز با هم عوض می‌شود ($\sin \leftrightarrow \cos$)!"
        />
      }
      metrics={
        <>
          <MetricCard label={`sin(${thetaDeg}°)`} value={fmtNum(sinT, 3)} color="rose" sublabel={sinT >= 0 ? 'مثبت (+)' : 'منفی (-)'} />
          <MetricCard label={`cos(${thetaDeg}°)`} value={fmtNum(cosT, 3)} color="cyan" sublabel={cosT >= 0 ? 'مثبت (+)' : 'منفی (-)'} />
          <MetricCard label={`tan(${thetaDeg}°)`} value={fmtNum(tanT, 3)} color="amber" sublabel={tanT >= 0 ? 'مثبت (+)' : 'منفی (-)'} />
          <MetricCard label="بررسی فیثاغورس" value={fmtNum(sinT * sinT + cosT * cosT, 2)} color="emerald" sublabel="sin²θ + cos²θ = 1" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 4-3: Trig Waves y = a sin(bx) + c & y = a cos(bx) + c
   ========================================================= */
export const Lab4_3: React.FC = () => {
  const [waveFn, setWaveFn] = useState<'sin' | 'cos'>('sin');
  const [a, setA] = useState(2);
  const [b, setB] = useState(1);
  const [c, setC] = useState(0.5);

  const cx = 60; // x = 0 at 60px, x = 2pi at 410px (width = 350px)
  const cy = 145;
  const scaleX = 350 / (2 * Math.PI);
  const scaleY = 26;
  const toX = (x: number) => cx + x * scaleX;
  const toY = (y: number) => cy - y * scaleY;

  const evalBase = (x: number) => (waveFn === 'sin' ? Math.sin(x) : Math.cos(x));
  const evalWave = (x: number) => a * evalBase(b * x) + c;

  const basePts = Array.from({ length: 141 }, (_, i) => {
    const x = (i / 140) * 2 * Math.PI;
    return `${toX(x).toFixed(1)},${toY(evalBase(x)).toFixed(1)}`;
  }).join(' ');

  const wavePts = Array.from({ length: 181 }, (_, i) => {
    const x = (i / 180) * 2 * Math.PI;
    return `${toX(x).toFixed(1)},${toY(evalWave(x)).toFixed(1)}`;
  }).join(' ');

  const yMax = c + Math.abs(a);
  const yMin = c - Math.abs(a);
  const period = (2 * Math.PI) / Math.abs(b);
  const periodEndX = Math.min(2 * Math.PI, period);

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-amber-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={waveFn}
              onChange={setWaveFn}
              options={[
                { value: 'sin', label: 'موج سینوسی y = a sin(bx) + c' },
                { value: 'cos', label: 'موج کسینوسی y = a cos(bx) + c' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 280" className="w-full h-auto max-h-[290px]">
            <defs>
              <clipPath id="clip4-3">
                <rect x="20" y="10" width="420" height="260" rx="10" />
              </clipPath>
            </defs>
            <rect x="20" y="10" width="420" height="260" rx="10" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1.2" />
            <g clipPath="url(#clip4-3)">
              {/* X ticks at pi/2, pi, 3pi/2, 2pi */}
              {[
                { val: Math.PI / 2, lbl: 'π/2' },
                { val: Math.PI, lbl: 'π' },
                { val: 1.5 * Math.PI, lbl: '3π/2' },
                { val: 2 * Math.PI, lbl: '2π' },
              ].map((tk) => (
                <g key={tk.lbl}>
                  <line x1={toX(tk.val)} y1="14" x2={toX(tk.val)} y2="266" className="stroke-slate-100 dark:stroke-slate-800/70" />
                  <text x={toX(tk.val)} y={cy + 14} textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-slate-400">
                    {tk.lbl}
                  </text>
                </g>
              ))}

              {/* Axes */}
              <line x1="20" y1={cy} x2="438" y2={cy} stroke="#64748b" strokeWidth="1.5" />
              <line x1={cx} y1="12" x2={cx} y2="268" stroke="#64748b" strokeWidth="1.5" />

              {/* Max/Min & Equilibrium lines */}
              <line x1={cx} y1={toY(yMax)} x2="430" y2={toY(yMax)} stroke="#10b981" strokeWidth="1.2" strokeDasharray="4 4" />
              <line x1={cx} y1={toY(yMin)} x2="430" y2={toY(yMin)} stroke="#ef4444" strokeWidth="1.2" strokeDasharray="4 4" />
              <line x1={cx} y1={toY(c)} x2="430" y2={toY(c)} stroke="#8b5cf6" strokeWidth="1.4" strokeDasharray="6 3" />

              <text x="54" y={toY(yMax) + 3} textAnchor="end" fontSize="9.5" fontWeight="800" fill="#059669">{fmtNum(yMax, 1)}</text>
              <text x="54" y={toY(yMin) + 3} textAnchor="end" fontSize="9.5" fontWeight="800" fill="#dc2626">{fmtNum(yMin, 1)}</text>

              {/* Ghost base wave */}
              <polyline points={basePts} fill="none" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="5 4" opacity="0.65" />

              {/* Active wave */}
              <polyline points={wavePts} fill="none" stroke="#f59e0b" strokeWidth="3.2" />

              {/* Period bracket */}
              <line x1={toX(0)} y1="252" x2={toX(periodEndX)} y2="252" stroke="#0284c7" strokeWidth="2.5" />
              <line x1={toX(0)} y1="247" x2={toX(0)} y2="257" stroke="#0284c7" strokeWidth="2" />
              <line x1={toX(periodEndX)} y1="247" x2={toX(periodEndX)} y2="257" stroke="#0284c7" strokeWidth="2" />
              <text x={(toX(0) + toX(periodEndX)) / 2} y="246" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0284c7">
                T = 2π/{b}
              </text>
            </g>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-3.5">
          <div className="text-xs font-extrabold text-amber-700 dark:text-amber-300">
            تنظیم دامنه نوسان ($a$)، بسامد ($b$) و انتقال عمودی ($c$)
          </div>
          <SliderControl label="ضریب عمودی (دامنه $|a|$)" symbol="a" value={a} min={-3} max={3} step={0.5} onChange={(v) => setA(Math.abs(v) < 0.1 ? 0.5 : v)} accentClass="text-amber-600" />
          <SliderControl label="ضریب زاویه (تغییر دوره)" symbol="b" value={b} min={0.5} max={4} step={0.5} onChange={setB} accentClass="text-cyan-600" />
          <SliderControl label="انتقال عمودی (خط میانی)" symbol="c" value={c} min={-2} max={2} step={0.5} onChange={setC} accentClass="text-violet-600" />
        </div>
      }
      formula={
        <LiveFormulaCard
          formulaTex={`y = a\\${waveFn}(bx) + c, \\qquad y_{\\max} = c + |a|, \\qquad T = \\frac{2\\pi}{|b|}`}
          substitutedTex={`y = ${fmtNum(a, 1)}\\${waveFn}(${fmtNum(b, 1)}x) ${fmtSign(c, 1)} \\quad \\Rightarrow \\quad R_f = [${fmtNum(yMin, 1)},\\; ${fmtNum(yMax, 1)}]`}
          symbols={[
            { symbol: '|a|', meaning: 'دامنه نوسان (فاصله قله از خط میانی)' },
            { symbol: 'b', meaning: 'تعداد چرخه‌های کامل در بازه $[0, 2\\pi]$' },
            { symbol: 'c', meaning: 'خط میانی (تعادل) موج' },
            { symbol: 'T', meaning: 'دوره تناوب اصلی تابع' },
          ]}
          insight="منحنی خاکستری خط‌چین تابع پایه ($a=1, b=1, c=0$) است. ببینید چگونه با منفی کردن $a$، موج نسبت به خط بنفش $y = c$ قرینه می‌شود ولی برد آن تغییر نمی‌کند!"
        />
      }
      metrics={
        <>
          <MetricCard label="بیشینه ($c + |a|$)" value={fmtNum(yMax, 2)} color="emerald" />
          <MetricCard label="کمینه ($c - |a|$)" value={fmtNum(yMin, 2)} color="rose" />
          <MetricCard label="دوره تناوب ($T$)" value={`${fmtNum(2 / b, 2)}π`} color="cyan" sublabel={`≈ ${fmtNum(period, 2)} rad`} />
          <MetricCard label="دامنه نوسان ($|a|$)" value={fmtNum(Math.abs(a), 1)} color="amber" sublabel={`اختلاف قله و دره = ${fmtNum(2 * Math.abs(a), 1)}`} />
        </>
      }
    />
  );
};
