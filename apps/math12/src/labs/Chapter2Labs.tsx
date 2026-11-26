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
   LAB 2-1: Periodicity (sin/cos) & Tangent Asymptotes Explorer
   ========================================================= */
export const Lab2_1: React.FC = () => {
  const [fnType, setFnType] = useState<'sin' | 'cos' | 'tan'>('sin');
  const [a, setA] = useState(2);
  const [b, setB] = useState(2);
  const [c, setC] = useState(1);

  // Plot x in [-2pi, 2pi], y in [-5, 5] on 460x285
  const cx = 230;
  const cy = 148;
  const xMin = -2 * Math.PI;
  const xMax = 2 * Math.PI;
  const toX = (x: number) => 24 + ((x - xMin) / (xMax - xMin)) * 412;
  const toY = (y: number) => cy - y * 24;

  const period = fnType === 'tan' ? Math.PI / Math.abs(b) : (2 * Math.PI) / Math.abs(b);
  const maxVal = Math.abs(a) + c;
  const minVal = -Math.abs(a) + c;

  const evalFn = (x: number) => {
    if (fnType === 'sin') return a * Math.sin(b * x) + c;
    if (fnType === 'cos') return a * Math.cos(b * x) + c;
    return a * Math.tan(b * x) + c;
  };

  // Sample segments (splitting at asymptotes for tan)
  const segments: string[] = [];
  let cur: string[] = [];
  const N = 360;
  for (let i = 0; i <= N; i++) {
    const x = xMin + (i / N) * (xMax - xMin);
    const y = evalFn(x);
    if (!isFinite(y) || Math.abs(y) > 5.8) {
      if (cur.length > 1) segments.push(cur.join(' '));
      cur = [];
    } else {
      cur.push(`${cur.length === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
    }
  }
  if (cur.length > 1) segments.push(cur.join(' '));

  // Tangent asymptotes x = (k*pi + pi/2)/b in [xMin, xMax]
  const asymptotes: number[] = [];
  if (fnType === 'tan') {
    for (let k = -10; k <= 10; k++) {
      const xa = (k * Math.PI + Math.PI / 2) / b;
      if (xa > xMin + 0.05 && xa < xMax - 0.05) asymptotes.push(xa);
    }
  }

  const periodFracTex =
    fnType === 'tan'
      ? b === 1
        ? '\\pi'
        : `\\frac{\\pi}{${fmtNum(Math.abs(b), 1)}}`
      : b === 1
      ? '2\\pi'
      : b === 2
      ? '\\pi'
      : `\\frac{2\\pi}{${fmtNum(Math.abs(b), 1)}}`;

  const fnName = fnType === 'sin' ? '\\sin' : fnType === 'cos' ? '\\cos' : '\\tan';
  const aStr = a === 1 ? '' : a === -1 ? '-' : fmtNum(a, 1);
  const bStr = b === 1 ? '' : fmtNum(b, 1);
  const cStr = c === 0 ? '' : ` ${fmtSign(c, 1)}`;
  const formulaTex = `y = ${aStr}${fnName}(${bStr}x)${cStr}`;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={fnType}
              onChange={setFnType}
              options={[
                { value: 'sin', label: 'موج سینوسی (sin)' },
                { value: 'cos', label: 'موج کسینوسی (cos)' },
                { value: 'tan', label: 'تابع تانژانت (tan)' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 285" className="w-full h-auto max-h-[295px]">
            <defs>
              <clipPath id="clip12-2-1">
                <rect x="20" y="12" width="420" height="260" rx="10" />
              </clipPath>
            </defs>
            <rect
              x="20"
              y="12"
              width="420"
              height="260"
              rx="10"
              className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800"
              strokeWidth="1.2"
            />
            <g clipPath="url(#clip12-2-1)">
              {/* Vertical grid at pi multiples */}
              {[-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2].map((m) => (
                <line
                  key={`gx-${m}`}
                  x1={toX(m * Math.PI)}
                  y1="12"
                  x2={toX(m * Math.PI)}
                  y2="272"
                  className="stroke-slate-100 dark:stroke-slate-800/70"
                />
              ))}
              {[-4, -2, 2, 4].map((y) => (
                <line key={`gy-${y}`} x1="20" y1={toY(y)} x2="440" y2={toY(y)} className="stroke-slate-100 dark:stroke-slate-800/70" />
              ))}

              {/* Axes */}
              <line x1="20" y1={cy} x2="440" y2={cy} stroke="#64748b" strokeWidth="1.5" />
              <line x1={cx} y1="272" x2={cx} y2="12" stroke="#64748b" strokeWidth="1.5" />
              {[
                { val: -2 * Math.PI, lbl: '-2π' },
                { val: -Math.PI, lbl: '-π' },
                { val: Math.PI, lbl: 'π' },
                { val: 2 * Math.PI, lbl: '2π' },
              ].map((t) => (
                <text key={t.lbl} x={toX(t.val)} y={cy + 14} textAnchor="middle" fontSize="9.5" className="fill-slate-400">
                  {t.lbl}
                </text>
              ))}

              {/* Max / Min / Midline for sin & cos */}
              {fnType !== 'tan' && (
                <>
                  <line x1="20" y1={toY(maxVal)} x2="440" y2={toY(maxVal)} stroke="#10b981" strokeWidth="1.2" strokeDasharray="4 4" />
                  <line x1="20" y1={toY(minVal)} x2="440" y2={toY(minVal)} stroke="#f43f5e" strokeWidth="1.2" strokeDasharray="4 4" />
                  <line x1="20" y1={toY(c)} x2="440" y2={toY(c)} stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
                  <text x="28" y={toY(maxVal) - 4} fontSize="9.5" fontWeight="800" fill="#059669">Max = {fmtNum(maxVal, 1)}</text>
                  <text x="28" y={toY(minVal) + 12} fontSize="9.5" fontWeight="800" fill="#e11d48">Min = {fmtNum(minVal, 1)}</text>
                </>
              )}

              {/* Vertical asymptotes for tan */}
              {asymptotes.map((xa, idx) => (
                <line
                  key={`asym-${idx}`}
                  x1={toX(xa)}
                  y1="12"
                  x2={toX(xa)}
                  y2="272"
                  stroke="#f43f5e"
                  strokeWidth="1.4"
                  strokeDasharray="5 4"
                />
              ))}

              {/* Period highlight band [0, T] */}
              <rect
                x={toX(0)}
                y="18"
                width={Math.max(4, toX(period) - toX(0))}
                height="248"
                fill="rgba(16,185,129,0.08)"
              />
              <line x1={toX(0)} y1="28" x2={toX(period)} y2="28" stroke="#059669" strokeWidth="2" />
              <text x={(toX(0) + toX(period)) / 2} y="24" textAnchor="middle" fontSize="10" fontWeight="900" fill="#059669">
                T = {fmtNum(period / Math.PI, 2)}π
              </text>

              {/* Function Curve */}
              {segments.map((d, idx) => (
                <path key={idx} d={d} fill="none" stroke="#059669" strokeWidth="2.8" />
              ))}
            </g>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
            <RichMathText text="تغییر دامنه، فرکانس ($b$) و انتقال عمودی ($c$)" />
          </h3>
          <SliderControl
            label="ضریب دامنه / کشش عمودی"
            symbol="a"
            value={a}
            min={-3}
            max={3}
            step={0.5}
            accentClass="text-emerald-600"
            onChange={(v) => setA(Math.abs(v) < 0.1 ? 0.5 : v)}
          />
          <SliderControl
            label="ضریب کمان (تعیین‌کننده دوره تناوب)"
            symbol="b"
            value={b}
            min={0.5}
            max={4}
            step={0.5}
            accentClass="text-teal-600"
            onChange={setB}
          />
          <SliderControl
            label="انتقال عمودی (خط میانی)"
            symbol="c"
            value={c}
            min={-2}
            max={2}
            step={0.5}
            accentClass="text-indigo-600"
            onChange={setC}
          />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="رابطه دوره تناوب و کران‌های نمودار"
          formulaTex={formulaTex}
          substitutedTex={
            fnType === 'tan'
              ? `T = \\frac{\\pi}{|b|} = ${periodFracTex}, \\qquad R_f = \\mathbb{R}`
              : `T = \\frac{2\\pi}{|b|} = ${periodFracTex}, \\quad M = |${fmtNum(a, 1)}| ${fmtSign(c, 1)} = ${fmtNum(maxVal, 1)}, \\quad m = ${fmtNum(minVal, 1)}`
          }
          symbols={[
            { symbol: 'T', meaning: 'دوره تناوب اصلی (ناحیه سبز یک چرخه کامل است)' },
            { symbol: '|a|', meaning: 'دامنه نوسان؛ فقط بر ماکزیمم و مینیمم اثر می‌گذارد نه دوره تناوب' },
            { symbol: 'b', meaning: 'ضریب $x$؛ فقط بر دوره تناوب (و مکان مجانب‌های تانژانت) اثر می‌گذارد' },
            { symbol: 'c', meaning: 'میانگین ماکزیمم و مینیمم (انتقال عمودی موج)' },
          ]}
          insight={
            fnType === 'tan'
              ? 'خطوط قرمز عمودی مجانب‌های قائم $x = \\frac{(2k+1)\\pi}{2b}$ هستند. فاصله دو مجانب متوالی دقیقاً برابر دوره تناوب $T = \\frac{\\pi}{|b|}$ است.'
              : 'مشاهده کنید که تغییر $a$ و $c$ پهنای نوار سبز ($T$) را اصلاً تغییر نمی‌دهد و تغییر $b$ ارتفاع خط‌های Max و Min را ثابت نگه می‌دارد!'
          }
        />
      }
      metrics={
        <>
          <MetricCard
            label="دوره تناوب اصلی $T$"
            value={`${fmtNum(period / Math.PI, 2)}π`}
            sublabel={fnType === 'tan' ? 'فرمول $\\pi/|b|$' : 'فرمول $2\\pi/|b|$'}
            color="emerald"
          />
          <MetricCard
            label={fnType === 'tan' ? 'تعداد مجانب در $[-2\\pi, 2\\pi]$' : 'بازه برد $[m, M]$'}
            value={fnType === 'tan' ? `${asymptotes.length}` : `[${fmtNum(minVal, 1)}, ${fmtNum(maxVal, 1)}]`}
            sublabel={fnType === 'tan' ? 'برد کل $\\mathbb{R}$ بدون اکسترمم' : `خط میانی $y = ${fmtNum(c, 1)}$`}
            color="cyan"
          />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 2-2: Unit-Circle Trig Equation Root Finder in [0, 2pi]
   ========================================================= */
export const Lab2_2: React.FC = () => {
  const [eqType, setEqType] = useState<'sin' | 'cos' | 'tan'>('sin');
  const [nFreq, setNFreq] = useState(2);
  const [rhs, setRhs] = useState(0.5);

  // Compute all roots in [0, 2*pi] (closed interval!)
  const roots: number[] = [];
  const eps = 1e-6;
  const twoPi = 2 * Math.PI;

  const pushUnique = (val: number) => {
    if (val < -eps || val > twoPi + eps) return;
    const clamped = Math.max(0, Math.min(twoPi, val));
    if (!roots.some((r) => Math.abs(r - clamped) < 1e-4)) {
      roots.push(clamped);
    }
  };

  if (eqType === 'sin' && Math.abs(rhs) <= 1 + eps) {
    const a = Math.asin(Math.max(-1, Math.min(1, rhs)));
    for (let k = -2; k <= 6; k++) {
      pushUnique((2 * k * Math.PI + a) / nFreq);
      pushUnique(((2 * k + 1) * Math.PI - a) / nFreq);
    }
  } else if (eqType === 'cos' && Math.abs(rhs) <= 1 + eps) {
    const a = Math.acos(Math.max(-1, Math.min(1, rhs)));
    for (let k = -2; k <= 6; k++) {
      pushUnique((2 * k * Math.PI + a) / nFreq);
      pushUnique((2 * k * Math.PI - a) / nFreq);
    }
  } else if (eqType === 'tan') {
    const a = Math.atan(rhs);
    for (let k = -2; k <= 8; k++) {
      pushUnique((k * Math.PI + a) / nFreq);
    }
  }
  roots.sort((u, v) => u - v);

  // Unit circle base solutions for u = nFreq * x in [0, 2pi)
  const baseAngles: number[] = [];
  if (eqType === 'sin' && Math.abs(rhs) <= 1) {
    const a = Math.asin(rhs);
    baseAngles.push((a + twoPi) % twoPi);
    const b = (Math.PI - a + twoPi) % twoPi;
    if (Math.abs(b - baseAngles[0]) > 1e-3) baseAngles.push(b);
  } else if (eqType === 'cos' && Math.abs(rhs) <= 1) {
    const a = Math.acos(rhs);
    baseAngles.push(a);
    const b = (twoPi - a) % twoPi;
    if (Math.abs(b - a) > 1e-3) baseAngles.push(b);
  } else if (eqType === 'tan') {
    const a = (Math.atan(rhs) + twoPi) % twoPi;
    baseAngles.push(a, (a + Math.PI) % twoPi);
  }

  // Unit circle geometry (left pane: cx=105, cy=140, R=70)
  const ucx = 105;
  const ucy = 140;
  const R = 68;

  // Wave plot geometry (right pane: x in [210, 442], y in [42, 238])
  const wLeft = 212;
  const wRight = 438;
  const wMidY = 140;
  const wScaleY = eqType === 'tan' ? 28 : 74;
  const wToX = (x: number) => wLeft + (x / twoPi) * (wRight - wLeft);
  const wToY = (y: number) => wMidY - y * wScaleY;

  const waveSegments: string[] = [];
  let cur: string[] = [];
  for (let i = 0; i <= 240; i++) {
    const x = (i / 240) * twoPi;
    const y = eqType === 'sin' ? Math.sin(nFreq * x) : eqType === 'cos' ? Math.cos(nFreq * x) : Math.tan(nFreq * x);
    if (!isFinite(y) || Math.abs(y) > 3.2) {
      if (cur.length > 1) waveSegments.push(cur.join(' '));
      cur = [];
    } else {
      cur.push(`${cur.length === 0 ? 'M' : 'L'} ${wToX(x).toFixed(1)} ${wToY(y).toFixed(1)}`);
    }
  }
  if (cur.length > 1) waveSegments.push(cur.join(' '));

  const alphaDeg =
    eqType === 'sin'
      ? Math.abs(rhs) <= 1
        ? (Math.asin(rhs) * 180) / Math.PI
        : NaN
      : eqType === 'cos'
      ? Math.abs(rhs) <= 1
        ? (Math.acos(rhs) * 180) / Math.PI
        : NaN
      : (Math.atan(rhs) * 180) / Math.PI;

  const fnSym = eqType === 'sin' ? '\\sin' : eqType === 'cos' ? '\\cos' : '\\tan';
  const genSolTex =
    eqType === 'sin'
      ? Math.abs(rhs) > 1
        ? '\\text{بدون جواب حقیقی } (|a| > 1)'
        : `${nFreq === 1 ? '' : nFreq}x = 2k\\pi + \\alpha \\;\\text{ یا }\\; (2k+1)\\pi - \\alpha`
      : eqType === 'cos'
      ? Math.abs(rhs) > 1
        ? '\\text{بدون جواب حقیقی } (|a| > 1)'
        : `${nFreq === 1 ? '' : nFreq}x = 2k\\pi \\pm \\alpha`
      : `${nFreq === 1 ? '' : nFreq}x = k\\pi + \\alpha`;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={eqType}
              onChange={(v) => {
                setEqType(v);
                if (v !== 'tan' && Math.abs(rhs) > 1.2) setRhs(0.5);
              }}
              options={[
                { value: 'sin', label: 'sin(nx) = a' },
                { value: 'cos', label: 'cos(nx) = a' },
                { value: 'tan', label: 'tan(nx) = a' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 278" className="w-full h-auto max-h-[290px]">
            <defs>
              <clipPath id="clip12-2-2-wave">
                <rect x="206" y="24" width="238" height="232" rx="8" />
              </clipPath>
            </defs>
            <rect x="12" y="10" width="436" height="258" rx="12" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" />

            {/* Left Pane: Unit Circle */}
            <text x={ucx} y="28" textAnchor="middle" fontSize="10.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
              Unit Circle (u = {nFreq}x)
            </text>
            <line x1={ucx - R - 18} y1={ucy} x2={ucx + R + 18} y2={ucy} stroke="#94a3b8" strokeWidth="1.2" />
            <line x1={ucx} y1={ucy + R + 18} x2={ucx} y2={ucy - R - 18} stroke="#94a3b8" strokeWidth="1.2" />
            <circle cx={ucx} cy={ucy} r={R} fill="none" stroke="#64748b" strokeWidth="1.8" />

            {/* Reference cut line */}
            {eqType === 'sin' && Math.abs(rhs) <= 1.25 && (
              <line x1={ucx - R - 12} y1={ucy - rhs * R} x2={ucx + R + 12} y2={ucy - rhs * R} stroke="#f59e0b" strokeWidth="1.8" strokeDasharray="4 3" />
            )}
            {eqType === 'cos' && Math.abs(rhs) <= 1.25 && (
              <line x1={ucx + rhs * R} y1={ucy - R - 12} x2={ucx + rhs * R} y2={ucy + R + 12} stroke="#f59e0b" strokeWidth="1.8" strokeDasharray="4 3" />
            )}
            {eqType === 'tan' && (
              <line x1={ucx + R} y1={ucy - R - 16} x2={ucx + R} y2={ucy + R + 16} stroke="#f59e0b" strokeWidth="1.6" strokeDasharray="4 3" />
            )}

            {/* Angle rays & dots on unit circle */}
            {baseAngles.map((ang, i) => {
              const px = ucx + Math.cos(ang) * R;
              const py = ucy - Math.sin(ang) * R;
              return (
                <g key={i}>
                  <line x1={ucx} y1={ucy} x2={px} y2={py} stroke="#10b981" strokeWidth="2.2" />
                  <circle cx={px} cy={py} r="5.5" fill="#10b981" stroke="#fff" strokeWidth="1.6" />
                </g>
              );
            })}

            {/* Right Pane: Wave Intersection on [0, 2pi] */}
            <rect x="206" y="24" width="238" height="232" rx="8" className="fill-slate-50/70 dark:fill-slate-900/70 stroke-slate-200 dark:stroke-slate-800" />
            <g clipPath="url(#clip12-2-2-wave)">
              <line x1="206" y1={wMidY} x2="444" y2={wMidY} stroke="#94a3b8" strokeWidth="1.3" />
              {[0, Math.PI / 2, Math.PI, 1.5 * Math.PI, twoPi].map((t, idx) => (
                <line key={idx} x1={wToX(t)} y1="24" x2={wToX(t)} y2="256" className="stroke-slate-200/70 dark:stroke-slate-800/70" />
              ))}
              {waveSegments.map((d, idx) => (
                <path key={idx} d={d} fill="none" stroke="#059669" strokeWidth="2.4" />
              ))}
              {/* Horizontal line y = a */}
              <line x1="206" y1={wToY(rhs)} x2="444" y2={wToY(rhs)} stroke="#f59e0b" strokeWidth="2" strokeDasharray="5 3" />
              {/* Root dots */}
              {roots.map((r, i) => (
                <circle key={i} cx={wToX(r)} cy={wToY(rhs)} r="4.8" fill="#e11d48" stroke="#fff" strokeWidth="1.5" />
              ))}
            </g>
            <text x={wToX(0)} y="252" textAnchor="start" fontSize="9" className="fill-slate-500">0</text>
            <text x={wToX(Math.PI)} y="252" textAnchor="middle" fontSize="9" className="fill-slate-500">π</text>
            <text x={wToX(twoPi)} y="252" textAnchor="end" fontSize="9" className="fill-slate-500">2π</text>
            <text x="325" y="39" textAnchor="middle" fontSize="10" fontWeight="900" fill="#e11d48">
              Roots in [0, 2π]: {roots.length}
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
            <RichMathText text="تنظیم معادله مثلثاتی در بازه $[0, 2\pi]$" />
          </h3>
          <SliderControl
            label="ضریب کمان (تعداد دور در $[0, 2\pi]$)"
            symbol="n"
            value={nFreq}
            min={1}
            max={3}
            step={1}
            accentClass="text-emerald-600"
            onChange={setNFreq}
          />
          <SliderControl
            label="مقدار سمت راست معادله"
            symbol="a"
            value={rhs}
            min={eqType === 'tan' ? -2 : -1.2}
            max={eqType === 'tan' ? 2 : 1.2}
            step={0.1}
            accentClass="text-amber-600"
            onChange={setRhs}
          />
          <div className="flex flex-wrap gap-1.5">
            {[-1, -0.5, 0, 0.5, 1].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setRhs(v)}
                className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-slate-100 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-950 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                a = {v}
              </button>
            ))}
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="فرم معادله و جواب عمومی آن"
          formulaTex={`${fnSym}(${nFreq === 1 ? '' : nFreq}x) = ${fmtNum(rhs, 1)}`}
          substitutedTex={genSolTex}
          symbols={[
            { symbol: 'n', meaning: 'تعداد دورهای کامل کمان $u = nx$ روی دایره در بازه $[0, 2\\pi]$' },
            { symbol: 'a', meaning: 'مقدار نسبت مثلثاتی (برای سینوس و کسینوس شرط $|a| \\le 1$ لازم است)' },
            { symbol: '\\alpha', meaning: 'زاویه مبنای اصلی که نسبت مثلثاتی آن برابر $a$ است' },
            { symbol: 'k', meaning: 'عدد صحیح دلخواه ($k \\in \\mathbb{Z}$)' },
          ]}
          insight="وقتی $a = 0$ یا $a = \pm 1$ باشد، به نقاط مرزی $0$ و $2\pi$ دقت کنید! در بازه بسته $[0, 2\pi]$ ریشه‌های روی مرز هر دو شمرده می‌شوند."
        />
      }
      metrics={
        <>
          <MetricCard
            label="تعداد ریشه‌ها در $[0, 2\pi]$"
            value={`${roots.length}`}
            sublabel="تعداد نقاط قرمز روی نمودار"
            color={roots.length > 0 ? 'rose' : 'indigo'}
          />
          <MetricCard
            label="زاویه مبنا $\alpha$"
            value={isNaN(alphaDeg) ? 'ندارد' : `${fmtNum(alphaDeg, 1)}°`}
            sublabel={isNaN(alphaDeg) ? '$|a| > 1$ غیرممکن است' : `روی دایره: ${baseAngles.length} نقطه در هر دور`}
            color="emerald"
          />
        </>
      }
    />
  );
};
