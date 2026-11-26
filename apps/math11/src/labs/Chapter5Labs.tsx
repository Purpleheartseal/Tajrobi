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
   LAB 5-1: Exponential Function f(x) = a^x + c & Growth/Decay
   ========================================================= */
export const Lab5_1: React.FC = () => {
  const [base, setBase] = useState(2);
  const [c, setC] = useState(0);
  const [xProbe, setXProbe] = useState(2);

  const safeBase = Math.abs(base - 1) < 0.05 ? 1.2 : base;
  const isGrowth = safeBase > 1;
  const yVal = Math.pow(safeBase, xProbe) + c;
  const yInt = 1 + c;

  // Map math coords x in [-4, 4], y in [-3, 9] to SVG (460 x 285)
  const mapX = (x: number) => 230 + x * 46;
  const mapY = (y: number) => 210 - y * 20;

  const pts: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const x = -4 + (i / 120) * 8;
    const y = Math.pow(safeBase, x) + c;
    if (y >= -4 && y <= 11) {
      pts.push(`${mapX(x).toFixed(1)},${mapY(y).toFixed(1)}`);
    }
  }

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-rose-50/40 dark:from-slate-900 dark:to-slate-950 space-y-2">
          <svg viewBox="0 0 460 285" className="w-full h-auto max-h-[295px]">
            <rect x="14" y="10" width="432" height="265" rx="12" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1.2" />
            {/* Grid lines */}
            {[-3, -2, -1, 1, 2, 3].map((gx) => (
              <line key={`gx-${gx}`} x1={mapX(gx)} y1="18" x2={mapX(gx)} y2="268" stroke="#e2e8f0" strokeWidth="0.8" className="dark:stroke-slate-800" />
            ))}
            {[-2, 2, 4, 6, 8].map((gy) => (
              <line key={`gy-${gy}`} x1="22" y1={mapY(gy)} x2="438" y2={mapY(gy)} stroke="#e2e8f0" strokeWidth="0.8" className="dark:stroke-slate-800" />
            ))}
            {/* Axes */}
            <line x1="22" y1={mapY(0)} x2="438" y2={mapY(0)} stroke="#94a3b8" strokeWidth="1.5" />
            <line x1={mapX(0)} y1="18" x2={mapX(0)} y2="268" stroke="#94a3b8" strokeWidth="1.5" />
            <text x="432" y={mapY(0) - 6} fontSize="11" className="fill-slate-500 font-mono">x</text>
            <text x={mapX(0) + 7} y="29" fontSize="11" className="fill-slate-500 font-mono">y</text>

            {/* Horizontal Asymptote y = c */}
            <line x1="22" y1={mapY(c)} x2="438" y2={mapY(c)} stroke="#f59e0b" strokeWidth="1.8" strokeDasharray="6 4" />
            <text x="30" y={mapY(c) - 6} fontSize="11" className="fill-amber-600 dark:fill-amber-400 font-bold" direction="ltr">
              y = {c}
            </text>

            {/* Curve */}
            {pts.length > 1 && (
              <polyline fill="none" stroke={isGrowth ? '#e11d48' : '#0284c7'} strokeWidth="2.8" points={pts.join(' ')} />
            )}

            {/* Y-intercept (0, 1+c) */}
            <circle cx={mapX(0)} cy={mapY(yInt)} r="5" fill="#10b981" stroke="#fff" strokeWidth="1.5" />
            <text x={mapX(0) + 9} y={mapY(yInt) - 6} fontSize="10.5" className="fill-emerald-600 dark:fill-emerald-400 font-mono font-bold" direction="ltr">
              (0, {fmtNum(yInt, 1)})
            </text>

            {/* Probe Point */}
            {yVal >= -3 && yVal <= 9.5 && (
              <>
                <line x1={mapX(xProbe)} y1={mapY(0)} x2={mapX(xProbe)} y2={mapY(yVal)} stroke="#6366f1" strokeWidth="1.2" strokeDasharray="3 3" />
                <line x1={mapX(0)} y1={mapY(yVal)} x2={mapX(xProbe)} y2={mapY(yVal)} stroke="#6366f1" strokeWidth="1.2" strokeDasharray="3 3" />
                <circle cx={mapX(xProbe)} cy={mapY(yVal)} r="5.5" fill="#6366f1" stroke="#fff" strokeWidth="1.6" />
              </>
            )}
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <SliderControl label="پایه تابع نمایی" symbol="a" value={base} min={0.25} max={3.5} step={0.25} accentClass="text-rose-600" onChange={setBase} />
          <SliderControl label="انتقال عمودی (مجانب افقی)" symbol="c" value={c} min={-2} max={3} step={0.5} accentClass="text-amber-600" onChange={setC} />
          <SliderControl label="نقطه آزمایشی" symbol="x" value={xProbe} min={-3} max={3} step={0.5} accentClass="text-indigo-600" onChange={setXProbe} />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="ضابطه و ویژگی‌های تابع نمایی"
          formulaTex="f(x) = a^x + c \quad (a > 0,\; a \neq 1)"
          substitutedTex={`f(${fmtNum(xProbe, 1)}) = (${fmtNum(safeBase, 2)})^{${fmtNum(xProbe, 1)}} ${c === 0 ? '' : fmtSign(c, 1)} = ${fmtNum(yVal, 2)}`}
          symbols={[
            { symbol: 'a', meaning: 'پایه نمایی ($a>1$ صعودی، $0<a<1$ نزولی)', unit: 'مثبت ≠ ۱' },
            { symbol: 'c', meaning: 'مجانب افقی $y=c$ و کف برد $(c, +\\infty)$', unit: 'عدد حقیقی' },
            { symbol: 'D_f', meaning: 'دامنه تابع نمایی همواره $\\mathbb{R}$', unit: 'بازه' },
          ]}
          insight={
            isGrowth
              ? 'چون $a > 1$ است، تابع **اکیداً صعودی** (رشد نمایی) است و با کاهش $x$ به مجانب افقی $y=c$ نزدیک می‌شود.'
              : 'چون $0 < a < 1$ است، تابع **اکیداً نزولی** (زوال نمایی) است و با افزایش $x$ به مجانب افقی $y=c$ میل می‌کند.'
          }
        />
      }
      metrics={
        <>
          <MetricCard label="رفتار یکنوایی" value={isGrowth ? 'اکیداً صعودی' : 'اکیداً نزولی'} color={isGrowth ? 'rose' : 'sky'} />
          <MetricCard label="عرض از مبدأ" value={`(0, ${fmtNum(yInt, 1)})`} color="emerald" />
          <MetricCard label="برد تابع" value={`(${fmtNum(c, 1)}, +∞)`} color="amber" />
          <MetricCard label={`مقدار f(${fmtNum(xProbe, 1)})`} value={fmtNum(yVal, 2)} color="indigo" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 5-2: Logarithmic Function f(x) = log_a(x - h) + k
   ========================================================= */
export const Lab5_2: React.FC = () => {
  const [base, setBase] = useState(2);
  const [h, setH] = useState(0);
  const [k, setK] = useState(0);
  const [xProbe, setXProbe] = useState(4);

  const safeBase = Math.abs(base - 1) < 0.05 ? 2 : base;
  const validX = xProbe > h;
  const yVal = validX ? Math.log(xProbe - h) / Math.log(safeBase) + k : NaN;
  const xInt = Math.pow(safeBase, -k) + h;

  const mapX = (x: number) => 120 + x * 36; // x in [-3, 9]
  const mapY = (y: number) => 145 - y * 28; // y in [-4, 4]

  const pts: string[] = [];
  for (let i = 1; i <= 140; i++) {
    const x = h + 0.04 + (i / 140) * (9 - h);
    if (x > 9) break;
    const y = Math.log(x - h) / Math.log(safeBase) + k;
    if (y >= -4.4 && y <= 4.4) {
      pts.push(`${mapX(x).toFixed(1)},${mapY(y).toFixed(1)}`);
    }
  }

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-indigo-50/40 dark:from-slate-900 dark:to-slate-950 space-y-2">
          <svg viewBox="0 0 460 285" className="w-full h-auto max-h-[295px]">
            <rect x="14" y="10" width="432" height="265" rx="12" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1.2" />
            {/* Forbidden domain shade x <= h */}
            <rect x="16" y="12" width={Math.max(0, mapX(h) - 16)} height="261" rx="8" fill="#f43f5e" fillOpacity="0.09" />
            {/* Axes */}
            <line x1="20" y1={mapY(0)} x2="440" y2={mapY(0)} stroke="#94a3b8" strokeWidth="1.4" />
            <line x1={mapX(0)} y1="16" x2={mapX(0)} y2="270" stroke="#94a3b8" strokeWidth="1.4" />
            {/* Vertical asymptote x = h */}
            <line x1={mapX(h)} y1="16" x2={mapX(h)} y2="270" stroke="#e11d48" strokeWidth="2" strokeDasharray="6 4" />
            <text x={mapX(h) + 6} y="30" fontSize="11" className="fill-rose-600 dark:fill-rose-400 font-bold" direction="ltr">
              x = {h}
            </text>

            {/* Log curve */}
            {pts.length > 1 && (
              <polyline fill="none" stroke="#4f46e5" strokeWidth="2.8" points={pts.join(' ')} />
            )}

            {/* Key point (h+1, k) */}
            <circle cx={mapX(h + 1)} cy={mapY(k)} r="5" fill="#10b981" stroke="#fff" strokeWidth="1.5" />
            <text x={mapX(h + 1) + 7} y={mapY(k) - 7} fontSize="10.5" className="fill-emerald-600 dark:fill-emerald-400 font-mono font-bold" direction="ltr">
              ({fmtNum(h + 1, 1)}, {fmtNum(k, 1)})
            </text>

            {/* Probe */}
            {validX && yVal >= -4.2 && yVal <= 4.2 && (
              <>
                <line x1={mapX(xProbe)} y1={mapY(0)} x2={mapX(xProbe)} y2={mapY(yVal)} stroke="#f59e0b" strokeWidth="1.3" strokeDasharray="3 3" />
                <circle cx={mapX(xProbe)} cy={mapY(yVal)} r="5.5" fill="#f59e0b" stroke="#fff" strokeWidth="1.5" />
              </>
            )}
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <SliderControl label="پایه لگاریتم" symbol="a" value={base} min={0.5} max={4} step={0.5} accentClass="text-indigo-600" onChange={setBase} />
          <SliderControl label="انتقال افقی (مجانب قائم)" symbol="h" value={h} min={-2} max={3} step={0.5} accentClass="text-rose-600" onChange={setH} />
          <SliderControl label="انتقال عمودی" symbol="k" value={k} min={-2} max={2} step={0.5} accentClass="text-emerald-600" onChange={setK} />
          <SliderControl label="ورودی آزمایشی" symbol="x" value={xProbe} min={-1} max={8} step={0.5} accentClass="text-amber-600" onChange={setXProbe} />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="تعریف و دامنه تابع لگاریتمی"
          formulaTex="y = \log_a(x - h) + k \iff a^{y - k} = x - h"
          substitutedTex={
            validX
              ? `f(${fmtNum(xProbe, 1)}) = \\log_{${fmtNum(safeBase, 1)}}(${fmtNum(xProbe - h, 1)}) ${k === 0 ? '' : fmtSign(k, 1)} = ${fmtNum(yVal, 2)}`
              : `x = ${fmtNum(xProbe, 1)} \\le ${fmtNum(h, 1)} \\Rightarrow \\text{خارج از دامنه!}`
          }
          symbols={[
            { symbol: 'x - h > 0', meaning: 'شرط دامنه لگاریتم (جلوی لگاریتم اکیداً مثبت)', unit: 'دامنه' },
            { symbol: 'a', meaning: 'پایه لگاریتم ($a>0, a\\neq 1$)', unit: 'پایه' },
            { symbol: 'R_f', meaning: 'برد تابع لگاریتمی همواره $\\mathbb{R}$ است', unit: 'برد' },
          ]}
          insight="ناحیه قرمز در نمودار خارج از دامنه است! هنگام حل معادلات لگاریتمی، ریشه‌هایی که جلوی لگاریتم را صفر یا منفی می‌کنند **غیرقابل قبول** هستند."
        />
      }
      metrics={
        <>
          <MetricCard label="دامنه تابع" value={`(${fmtNum(h, 1)}, +∞)`} color="rose" />
          <MetricCard label="مجانب قائم" value={`x = ${fmtNum(h, 1)}`} color="indigo" />
          <MetricCard label="طول از مبدأ (ریشه)" value={xInt < 50 ? fmtNum(xInt, 2) : '> 50'} color="emerald" />
          <MetricCard label={`f(${fmtNum(xProbe, 1)})`} value={validX ? fmtNum(yVal, 2) : 'تعریف‌نشده'} color="amber" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 5-3: Symmetry a^x vs log_a(x) & Richter / pH Applications
   ========================================================= */
export const Lab5_3: React.FC = () => {
  const [mode, setMode] = useState<'symmetry' | 'richter' | 'ph'>('symmetry');
  const [base, setBase] = useState(2);
  const [m1, setM1] = useState(5);
  const [m2, setM2] = useState(7);
  const [phVal, setPhVal] = useState(3);

  const safeBase = Math.abs(base - 1) < 0.05 ? 2 : base;
  const mapX = (x: number) => 170 + x * 32;
  const mapY = (y: number) => 175 - y * 24;

  const expPts: string[] = [];
  const logPts: string[] = [];
  for (let i = 0; i <= 100; i++) {
    const x = -3.5 + (i / 100) * 10;
    const ye = Math.pow(safeBase, x);
    if (ye >= -3.5 && ye <= 6.5) expPts.push(`${mapX(x).toFixed(1)},${mapY(ye).toFixed(1)}`);
    if (x > 0.05) {
      const yl = Math.log(x) / Math.log(safeBase);
      if (yl >= -3.5 && yl <= 6.5) logPts.push(`${mapX(x).toFixed(1)},${mapY(yl).toFixed(1)}`);
    }
  }

  const ampRatio = Math.pow(10, m2 - m1);
  const hConcExp = -phVal;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'symmetry', label: 'تقارن نمایی و لگاریتمی' },
                { value: 'richter', label: 'مقیاس ریشتر زلزله' },
                { value: 'ph', label: 'مقیاس pH محلول' },
              ]}
            />
          </div>

          {mode === 'symmetry' && (
            <svg viewBox="0 0 460 270" className="w-full h-auto max-h-[280px]">
              <rect x="14" y="8" width="432" height="254" rx="12" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1.2" />
              <line x1="22" y1={mapY(0)} x2="438" y2={mapY(0)} stroke="#94a3b8" strokeWidth="1.3" />
              <line x1={mapX(0)} y1="14" x2={mapX(0)} y2="256" stroke="#94a3b8" strokeWidth="1.3" />
              {/* y = x mirror line */}
              <line x1={mapX(-3.2)} y1={mapY(-3.2)} x2={mapX(6.2)} y2={mapY(6.2)} stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="5 4" />
              <text x={mapX(5.2)} y={mapY(5.6)} fontSize="11" className="fill-slate-500 font-mono">y = x</text>

              {expPts.length > 1 && <polyline fill="none" stroke="#e11d48" strokeWidth="2.6" points={expPts.join(' ')} />}
              {logPts.length > 1 && <polyline fill="none" stroke="#4f46e5" strokeWidth="2.6" points={logPts.join(' ')} />}

              {/* Symmetric points (0,1) and (1,0) */}
              <circle cx={mapX(0)} cy={mapY(1)} r="4.5" fill="#e11d48" />
              <circle cx={mapX(1)} cy={mapY(0)} r="4.5" fill="#4f46e5" />
              <line x1={mapX(0)} y1={mapY(1)} x2={mapX(1)} y2={mapY(0)} stroke="#10b981" strokeWidth="1.3" strokeDasharray="3 2" />
              <text x="30" y="30" fontSize="11" className="fill-rose-600 font-bold" direction="ltr">y = {fmtNum(safeBase, 1)}^x</text>
              <text x="30" y="48" fontSize="11" className="fill-indigo-600 font-bold" direction="ltr">y = log_{fmtNum(safeBase, 1)}(x)</text>
            </svg>
          )}

          {mode === 'richter' && (
            <svg viewBox="0 0 460 230" className="w-full h-auto max-h-[245px]">
              <rect x="14" y="8" width="432" height="214" rx="12" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1.2" />
              <text x="230" y="34" textAnchor="middle" fontSize="13" className="fill-slate-700 dark:fill-slate-200 font-bold">
                مقایسه شدت موج لرزه‌ای دو زلزله (مقیاس لگاریتمی پایه ۱۰)
              </text>
              {/* Seismograph wave 1 */}
              <text x="415" y="75" textAnchor="end" fontSize="11.5" className="fill-sky-600 font-bold">زلزله اول: M₁ = {m1}</text>
              <path
                d={`M 40 95 ${Array.from({ length: 36 }, (_, i) => `L ${40 + i * 10} ${95 + Math.sin(i * 1.4) * (4 + (m1 - 3) * 3)}`).join(' ')}`}
                fill="none"
                stroke="#0284c7"
                strokeWidth="2.2"
              />
              {/* Seismograph wave 2 */}
              <text x="415" y="145" textAnchor="end" fontSize="11.5" className="fill-rose-600 font-bold">زلزله دوم: M₂ = {m2}</text>
              <path
                d={`M 40 170 ${Array.from({ length: 36 }, (_, i) => `L ${40 + i * 10} ${170 + Math.sin(i * 1.4) * (4 + (m2 - 3) * 5.2)}`).join(' ')}`}
                fill="none"
                stroke="#e11d48"
                strokeWidth="2.5"
              />
            </svg>
          )}

          {mode === 'ph' && (
            <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[235px]">
              <rect x="14" y="8" width="432" height="204" rx="12" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1.2" />
              <defs>
                <linearGradient id="phGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#ef4444" />
                  <stop offset="50%" stopColor="#22c55e" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
              </defs>
              <rect x="40" y="95" width="380" height="28" rx="8" fill="url(#phGrad)" />
              {[0, 2, 4, 7, 10, 12, 14].map((p) => (
                <text key={p} x={40 + (p / 14) * 380} y="142" textAnchor="middle" fontSize="11" className="fill-slate-600 dark:fill-slate-300 font-mono">
                  {p}
                </text>
              ))}
              {/* Pointer */}
              <polygon
                points={`${40 + (phVal / 14) * 380},88 ${33 + (phVal / 14) * 380},72 ${47 + (phVal / 14) * 380},72`}
                fill="#0f172a"
                className="dark:fill-white"
              />
              <text x="230" y="48" textAnchor="middle" fontSize="13.5" className="fill-slate-800 dark:fill-slate-100 font-bold">
                {phVal < 7 ? 'محلول اسیدی' : phVal === 7 ? 'محلول خنثی (آب خالص)' : 'محلول بازی (قلیایی)'} — pH = {phVal}
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        <div className="space-y-4">
          {mode === 'symmetry' && (
            <SliderControl label="پایه مشترک دو تابع وارون" symbol="a" value={base} min={0.5} max={4} step={0.5} accentClass="text-rose-600" onChange={setBase} />
          )}
          {mode === 'richter' && (
            <>
              <SliderControl label="بزرگی زلزله اول" symbol="M_1" value={m1} min={3} max={8} step={0.5} accentClass="text-sky-600" onChange={setM1} />
              <SliderControl label="بزرگی زلزله دوم" symbol="M_2" value={m2} min={3} max={9} step={0.5} accentClass="text-rose-600" onChange={setM2} />
            </>
          )}
          {mode === 'ph' && (
            <SliderControl label="مقدار pH محلول" symbol="\text{pH}" value={phVal} min={1} max={13} step={1} accentClass="text-emerald-600" onChange={setPhVal} />
          )}
        </div>
      }
      formula={
        mode === 'symmetry' ? (
          <LiveFormulaCard
            title="تقارن دو تابع نمایی و لگاریتمی (وارون یکدیگر)"
            formulaTex="f(x) = a^x \;\xleftrightarrow{\text{قرینه نسبت به } y=x}\; f^{-1}(x) = \log_a x"
            symbols={[
              { symbol: 'y = x', meaning: 'نیمساز ربع اول و سوم (محور تقارن دو نمودار)', unit: 'خط' },
              { symbol: '(0, 1) \\leftrightarrow (1, 0)', meaning: 'تبدیل نقاط و مجانب افقی به قائم', unit: 'نقطه' },
            ]}
            insight="وقتی پایه $a$ را تغییر می‌دهید، نقاط برخورد و مجانب‌های $a^x$ و $\log_a x$ دقیقاً قرینه یکدیگر نسبت به خط $y = x$ می‌مانند."
          />
        ) : mode === 'richter' ? (
          <LiveFormulaCard
            title="نسبت شدت دو زلزله در مقیاس ریشتر"
            formulaTex="M_2 - M_1 = \log\left(\frac{I_2}{I_1}\right) \implies \frac{I_2}{I_1} = 10^{M_2 - M_1}"
            substitutedTex={`\\frac{I_2}{I_1} = 10^{${fmtNum(m2 - m1, 1)}} = ${ampRatio >= 1000 ? ampRatio.toExponential(1) : fmtNum(ampRatio, 2)}`}
            symbols={[
              { symbol: 'M', meaning: 'بزرگی زلزله در مقیاس ریشتر', unit: 'بی‌بعد' },
              { symbol: 'I', meaning: 'شدت (دامنه موج) زلزله', unit: 'نسبی' },
            ]}
            insight="افزایش هر ۱ واحد ریشتر، شدت موج زلزله را **۱۰ برابر** و افزایش ۲ واحد، آن را **۱۰۰ برابر** می‌کند!"
          />
        ) : (
          <LiveFormulaCard
            title="رابطه لگاریتمی pH محلول"
            formulaTex="\text{pH} = -\log[\text{H}^+] \implies [\text{H}^+] = 10^{-\text{pH}}"
            substitutedTex={`[\\text{H}^+] = 10^{${hConcExp}}\\text{ mol/L}`}
            symbols={[
              { symbol: '\\text{pH}', meaning: 'شاخص اسیدی یا بازی بودن محلول (۰ تا ۱۴)', unit: 'بی‌بعد' },
              { symbol: '[\\text{H}^+]', meaning: 'غلظت مولی یون هیدروژن', unit: 'mol/L' },
            ]}
            insight="کاهش هر ۱ واحد $\text{pH}$ به معنای **۱۰ برابر شدن** اسیدیته (غلظت $[\text{H}^+]$) است."
          />
        )
      }
      metrics={
        mode === 'symmetry' ? (
          <>
            <MetricCard label="نقطه ثابت نمایی" value="(0, 1)" color="rose" />
            <MetricCard label="نقطه ثابت لگاریتمی" value="(1, 0)" color="indigo" />
          </>
        ) : mode === 'richter' ? (
          <>
            <MetricCard label="اختلاف بزرگی" value={fmtNum(m2 - m1, 1)} color="amber" />
            <MetricCard label="نسبت شدت I₂/I₁" value={ampRatio >= 1e4 ? ampRatio.toExponential(1) : fmtNum(ampRatio, 1)} color="rose" />
          </>
        ) : (
          <>
            <MetricCard label="ماهیت محلول" value={phVal < 7 ? 'اسیدی' : phVal === 7 ? 'خنثی' : 'بازی'} color={phVal < 7 ? 'rose' : phVal === 7 ? 'emerald' : 'sky'} />
            <MetricCard label="غلظت H⁺" value={`10^(${hConcExp})`} unit="M" color="indigo" />
          </>
        )
      }
    />
  );
};
