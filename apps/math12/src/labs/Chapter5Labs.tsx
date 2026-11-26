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
   LAB 5-1: Dual f(x) & f'(x) Critical-Point & Extremum Grapher
   ========================================================= */
export const Lab5_1: React.FC = () => {
  // f'(x) = 3 * sgn * (x - r1)(x - r2)  =>  f(x) = sgn * (x^3 - 1.5*(r1+r2)x^2 + 3*r1*r2*x)
  const [sgn, setSgn] = useState<'pos' | 'neg'>('pos');
  const [r1, setR1] = useState(-1);
  const [r2, setR2] = useState(1);
  const [leftB, setLeftB] = useState(-2);
  const [rightB, setRightB] = useState(2.5);

  const aSign = sgn === 'pos' ? 1 : -1;
  const loR = Math.min(r1, r2);
  const hiR = Math.max(r1, r2);
  const hasTwoRoots = Math.abs(hiR - loR) > 0.05;

  const bCoef = -1.5 * (r1 + r2) * aSign;
  const cCoef = 3 * r1 * r2 * aSign;

  const evalF = (x: number) => aSign * x * x * x + bCoef * x * x + cCoef * x;
  const evalDF = (x: number) => 3 * aSign * (x - r1) * (x - r2);

  const loB = Math.min(leftB, rightB - 0.5);
  const hiB = Math.max(rightB, loB + 0.5);

  // Candidates for absolute extrema on [loB, hiB]
  const cands = [loB, hiB];
  if (loR > loB && loR < hiB) cands.push(loR);
  if (hiR > loB && hiR < hiB && hasTwoRoots) cands.push(hiR);
  let absMaxX = cands[0];
  let absMinX = cands[0];
  for (const cx0 of cands) {
    if (evalF(cx0) > evalF(absMaxX)) absMaxX = cx0;
    if (evalF(cx0) < evalF(absMinX)) absMinX = cx0;
  }

  // Dual aligned coordinate mapping: x in [-3.5, 3.5] -> [32, 428]
  const xMin = -3.5;
  const xMax = 3.5;
  const toX = (x: number) => 32 + ((x - xMin) / (xMax - xMin)) * 396;
  // Top panel (f): y in [22, 168], center 95
  const topCy = 95;
  const topSy = 12;
  const toTopY = (y: number) => topCy - y * topSy;
  // Bottom panel (f'): y in [186, 278], center 232
  const botCy = 232;
  const botSy = 6.5;
  const toBotY = (y: number) => botCy - y * botSy;

  const buildCurve = (fn: (x: number) => number, mapY: (y: number) => number, yLim: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 180; i++) {
      const x = xMin + (i / 180) * (xMax - xMin);
      const y = fn(x);
      if (Math.abs(y) <= yLim) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${mapY(y).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  };

  // Sign intervals for f'
  const signLeft = evalDF(loR - 1) > 0 ? '+' : '-';
  const signMid = hasTwoRoots ? (evalDF((loR + hiR) / 2) > 0 ? '+' : '-') : signLeft;
  const signRight = evalDF(hiR + 1) > 0 ? '+' : '-';

  const bStr = Math.abs(bCoef) < 0.01 ? '' : ` ${fmtSign(bCoef, 1)}x^2`;
  const cStr = Math.abs(cCoef) < 0.01 ? '' : ` ${fmtSign(cCoef, 1)}x`;
  const fTex = `f(x) = ${aSign === 1 ? '' : '-'}x^3${bStr}${cStr}`;
  const dfTex = `f'(x) = ${3 * aSign}(x ${fmtSign(-r1, 1)})(x ${fmtSign(-r2, 1)})`;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-rose-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={sgn}
              onChange={setSgn}
              options={[
                { value: 'pos', label: 'ضریب پیشرو مثبت (+x³)' },
                { value: 'neg', label: 'ضریب پیشرو منفی (-x³)' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 296" className="w-full h-auto max-h-[305px]">
            <defs>
              <clipPath id="clip12-5-1-top">
                <rect x="20" y="12" width="420" height="162" rx="8" />
              </clipPath>
              <clipPath id="clip12-5-1-bot">
                <rect x="20" y="184" width="420" height="98" rx="8" />
              </clipPath>
            </defs>

            {/* Top Panel: f(x) */}
            <rect x="20" y="12" width="420" height="162" rx="8" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" />
            <g clipPath="url(#clip12-5-1-top)">
              {/* Closed interval [loB, hiB] highlight */}
              <rect x={toX(loB)} y="12" width={toX(hiB) - toX(loB)} height="162" fill="rgba(99,102,241,0.08)" />
              <line x1={toX(loB)} y1="12" x2={toX(loB)} y2="174" stroke="#6366f1" strokeWidth="1.2" strokeDasharray="4 3" />
              <line x1={toX(hiB)} y1="12" x2={toX(hiB)} y2="174" stroke="#6366f1" strokeWidth="1.2" strokeDasharray="4 3" />

              <line x1="20" y1={topCy} x2="440" y2={topCy} stroke="#94a3b8" strokeWidth="1.2" />
              <line x1={toX(0)} y1="12" x2={toX(0)} y2="174" stroke="#94a3b8" strokeWidth="1.2" />

              {/* Vertical guide lines at critical points */}
              <line x1={toX(loR)} y1="12" x2={toX(loR)} y2="174" stroke="#f43f5e" strokeWidth="1.1" strokeDasharray="3 3" />
              {hasTwoRoots && (
                <line x1={toX(hiR)} y1="12" x2={toX(hiR)} y2="174" stroke="#f43f5e" strokeWidth="1.1" strokeDasharray="3 3" />
              )}

              <path d={buildCurve(evalF, toTopY, 8)} fill="none" stroke="#e11d48" strokeWidth="3" />

              {/* Critical dots on f(x) */}
              {[loR, ...(hasTwoRoots ? [hiR] : [])].map((cr, idx) => {
                const yv = evalF(cr);
                if (Math.abs(yv) > 6.5) return null;
                return (
                  <g key={idx}>
                    <line x1={toX(cr) - 20} y1={toTopY(yv)} x2={toX(cr) + 20} y2={toTopY(yv)} stroke="#10b981" strokeWidth="2" />
                    <circle cx={toX(cr)} cy={toTopY(yv)} r="5" fill="#10b981" stroke="#fff" strokeWidth="1.6" />
                  </g>
                );
              })}

              {/* Absolute max & min markers */}
              {Math.abs(evalF(absMaxX)) <= 6.5 && (
                <circle cx={toX(absMaxX)} cy={toTopY(evalF(absMaxX))} r="7" fill="none" stroke="#f59e0b" strokeWidth="2.4" />
              )}
              {Math.abs(evalF(absMinX)) <= 6.5 && (
                <circle cx={toX(absMinX)} cy={toTopY(evalF(absMinX))} r="7" fill="none" stroke="#06b6d4" strokeWidth="2.4" />
              )}

              <text x="28" y="28" fontSize="10.5" fontWeight="900" fill="#e11d48">f(x)</text>
              <text x="432" y="28" textAnchor="end" fontSize="9.5" fontWeight="800" fill="#4f46e5">
                Interval [{fmtNum(loB, 1)}, {fmtNum(hiB, 1)}]
              </text>
            </g>

            {/* Bottom Panel: f'(x) Sign Chart */}
            <rect x="20" y="184" width="420" height="98" rx="8" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" />
            <g clipPath="url(#clip12-5-1-bot)">
              {/* Sign regions */}
              <rect x="20" y="184" width={toX(loR) - 20} height="98" fill={signLeft === '+' ? 'rgba(16,185,129,0.10)' : 'rgba(244,63,94,0.10)'} />
              {hasTwoRoots && (
                <rect x={toX(loR)} y="184" width={toX(hiR) - toX(loR)} height="98" fill={signMid === '+' ? 'rgba(16,185,129,0.10)' : 'rgba(244,63,94,0.10)'} />
              )}
              <rect x={toX(hiR)} y="184" width={440 - toX(hiR)} height="98" fill={signRight === '+' ? 'rgba(16,185,129,0.10)' : 'rgba(244,63,94,0.10)'} />

              <line x1="20" y1={botCy} x2="440" y2={botCy} stroke="#64748b" strokeWidth="1.4" />
              <line x1={toX(0)} y1="184" x2={toX(0)} y2="282" stroke="#94a3b8" strokeWidth="1.2" />

              <path d={buildCurve(evalDF, toBotY, 10)} fill="none" stroke="#4f46e5" strokeWidth="2.6" />

              {/* Roots of f' */}
              <circle cx={toX(loR)} cy={botCy} r="5" fill="#4f46e5" stroke="#fff" strokeWidth="1.5" />
              {hasTwoRoots && <circle cx={toX(hiR)} cy={botCy} r="5" fill="#4f46e5" stroke="#fff" strokeWidth="1.5" />}

              {/* Sign labels */}
              <text x={(20 + toX(loR)) / 2} y="200" textAnchor="middle" fontSize="11" fontWeight="900" fill={signLeft === '+' ? '#059669' : '#e11d48'}>
                f&apos; {signLeft} ({signLeft === '+' ? '↗' : '↘'})
              </text>
              {hasTwoRoots && (
                <text x={(toX(loR) + toX(hiR)) / 2} y="200" textAnchor="middle" fontSize="11" fontWeight="900" fill={signMid === '+' ? '#059669' : '#e11d48'}>
                  f&apos; {signMid} ({signMid === '+' ? '↗' : '↘'})
                </text>
              )}
              <text x={(toX(hiR) + 440) / 2} y="200" textAnchor="middle" fontSize="11" fontWeight="900" fill={signRight === '+' ? '#059669' : '#e11d48'}>
                f&apos; {signRight} ({signRight === '+' ? '↗' : '↘'})
              </text>
              <text x="28" y="274" fontSize="10" fontWeight="900" fill="#4f46e5">f&apos;(x)</text>
            </g>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
            <RichMathText text="تنظیم ریشه‌های مشتق ($f'(x)=0$) و بازه بسته $[a, b]$" />
          </h3>
          <SliderControl label="نقطه بحرانی اول" symbol="c_1" value={r1} min={-2} max={2} step={0.5} accentClass="text-rose-600" onChange={setR1} />
          <SliderControl label="نقطه بحرانی دوم" symbol="c_2" value={r2} min={-2} max={2} step={0.5} accentClass="text-indigo-600" onChange={setR2} />
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <SliderControl label="سر چپ بازه" symbol="a" value={loB} min={-3} max={1} step={0.5} accentClass="text-cyan-600" onChange={setLeftB} />
            <SliderControl label="سر راست بازه" symbol="b" value={hiB} min={-1} max={3} step={0.5} accentClass="text-amber-600" onChange={setRightB} />
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/60 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
            <RichMathText
              text={
                hasTwoRoots
                  ? `دو نقطه بحرانی متمایز در $x = ${fmtNum(loR, 1)}$ و $x = ${fmtNum(hiR, 1)}$ داریم که علامت $f'$ در آن‌ها عوض می‌شود.`
                  : `وقتی $c_1 = c_2 = ${fmtNum(loR, 1)}$ است، علامت $f'$ عوض **نمی‌شود** و تابع هیچ اکسترمم نسبی ندارد (مانند $y = x^3$)!`
              }
            />
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="رابطه تابع، مشتق اول و جدول تعیین علامت"
          formulaTex={fTex}
          substitutedTex={dfTex}
          symbols={[
            { symbol: 'c_1, c_2', meaning: 'نقاط بحرانی (ریشه‌های $f\'(x) = 0$)' },
            { symbol: "f'(x) > 0", meaning: 'ناحیه سبز در نمودار پایین ← تابع $f$ اکیداً صعودی است' },
            { symbol: "f'(x) < 0", meaning: 'ناحیه قرمز در نمودار پایین ← تابع $f$ اکیداً نزولی است' },
          ]}
          insight="اگر $c_1 = c_2$ قرار دهید، می‌بینید که نقطه بحرانی وجود دارد ($f'(c)=0$) اما چون $f'$ تغییر علامت نمی‌دهد، هیچ اکسترمم نسبی شکل نمی‌گیرد!"
        />
      }
      metrics={
        <>
          <MetricCard
            label={`ماکزیمم مطلق روی $[${fmtNum(loB, 1)}, ${fmtNum(hiB, 1)}]$`}
            value={fmtNum(evalF(absMaxX), 2)}
            sublabel={`رخ می‌دهد در $x = ${fmtNum(absMaxX, 1)}$ (حلقه زرد)`}
            color="amber"
          />
          <MetricCard
            label={`مینیمم مطلق روی $[${fmtNum(loB, 1)}, ${fmtNum(hiB, 1)}]$`}
            value={fmtNum(evalF(absMinX), 2)}
            sublabel={`رخ می‌دهد در $x = ${fmtNum(absMinX, 1)}$ (حلقه آبی)`}
            color="cyan"
          />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 5-2: Optimization Lab (Cardboard Box & Fenced Rectangle)
   ========================================================= */
export const Lab5_2: React.FC = () => {
  const [mode, setMode] = useState<'box' | 'fence'>('box');
  const [sheetA, setSheetA] = useState(30); // cm
  const [cutX, setCutX] = useState(5); // cm
  const [fenceL, setFenceL] = useState(40); // m
  const [wallSide, setWallSide] = useState<'wall' | 'free'>('wall');
  const [rectX, setRectX] = useState(10); // m

  // Box math: V(x) = x(a - 2x)^2 on (0, a/2), max at x* = a/6
  const maxCut = sheetA / 2 - 0.5;
  const safeCut = Math.max(0.5, Math.min(maxCut, cutX));
  const boxBase = sheetA - 2 * safeCut;
  const boxVol = safeCut * boxBase * boxBase;
  const optCut = sheetA / 6;
  const optVol = optCut * Math.pow(sheetA - 2 * optCut, 2);

  // Fence math:
  // wall: 2x + y = L => S(x) = x(L - 2x), max at x* = L/4, S_max = L^2 / 8
  // free: 2x + 2y = L => S(x) = x(L/2 - x), max at x* = L/4, S_max = L^2 / 16
  const maxRectX = fenceL / 2 - 1;
  const safeRectX = Math.max(1, Math.min(maxRectX, rectX));
  const rectY = wallSide === 'wall' ? fenceL - 2 * safeRectX : fenceL / 2 - safeRectX;
  const rectArea = safeRectX * rectY;
  const optRectX = fenceL / 4;
  const optArea = wallSide === 'wall' ? (fenceL * fenceL) / 8 : (fenceL * fenceL) / 16;

  // Curve plot on right side of SVG [232, 438], y in [34, 240]
  const pL = 236;
  const pR = 434;
  const pB = 242;
  const pT = 36;
  const buildOptCurve = () => {
    const pts: string[] = [];
    const maxXDomain = mode === 'box' ? sheetA / 2 : fenceL / 2;
    const maxYVal = mode === 'box' ? optVol * 1.12 : optArea * 1.12;
    for (let i = 0; i <= 100; i++) {
      const xv = (i / 100) * maxXDomain;
      const yv =
        mode === 'box'
          ? xv * Math.pow(sheetA - 2 * xv, 2)
          : wallSide === 'wall'
          ? xv * (fenceL - 2 * xv)
          : xv * (fenceL / 2 - xv);
      const px = pL + (xv / maxXDomain) * (pR - pL);
      const py = pB - (yv / (maxYVal || 1)) * (pB - pT);
      pts.push(`${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const maxXDomain = mode === 'box' ? sheetA / 2 : fenceL / 2;
  const maxYVal = mode === 'box' ? optVol * 1.12 : optArea * 1.12;
  const curXPlot = pL + ((mode === 'box' ? safeCut : safeRectX) / maxXDomain) * (pR - pL);
  const curYPlot = pB - ((mode === 'box' ? boxVol : rectArea) / (maxYVal || 1)) * (pB - pT);
  const optXPlot = pL + ((mode === 'box' ? optCut : optRectX) / maxXDomain) * (pR - pL);
  const optYPlot = pB - ((mode === 'box' ? optVol : optArea) / (maxYVal || 1)) * (pB - pT);

  // Blueprint dimensions on left side [28..198]
  const bpSize = 156;
  const bpX = 34;
  const bpY = 58;
  const cutPx = (safeCut / sheetA) * bpSize;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-rose-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'box', label: 'جعبه مقوایی (مثال ۲ ص ۱۱۵)' },
                { value: 'fence', label: 'مستطیل بیشینه مساحت (ص ۱۱۴)' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 278" className="w-full h-auto max-h-[290px]">
            <rect x="14" y="10" width="432" height="258" rx="12" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" />

            {/* Left Pane: Physical Blueprint */}
            {mode === 'box' ? (
              <g>
                <text x="112" y="34" textAnchor="middle" fontSize="10.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                  Sheet {sheetA}×{sheetA} cm (Cut x={fmtNum(safeCut, 1)})
                </text>
                {/* Full sheet */}
                <rect x={bpX} y={bpY} width={bpSize} height={bpSize} fill="rgba(244,63,94,0.12)" stroke="#e11d48" strokeWidth="2" />
                {/* Folded inner base */}
                <rect
                  x={bpX + cutPx}
                  y={bpY + cutPx}
                  width={Math.max(4, bpSize - 2 * cutPx)}
                  height={Math.max(4, bpSize - 2 * cutPx)}
                  fill="rgba(99,102,241,0.22)"
                  stroke="#4f46e5"
                  strokeWidth="1.8"
                  strokeDasharray="4 3"
                />
                {/* 4 corner cutouts */}
                {[
                  [bpX, bpY],
                  [bpX + bpSize - cutPx, bpY],
                  [bpX, bpY + bpSize - cutPx],
                  [bpX + bpSize - cutPx, bpY + bpSize - cutPx],
                ].map(([cx0, cy0], i) => (
                  <rect key={i} x={cx0} y={cy0} width={cutPx} height={cutPx} className="fill-white dark:fill-slate-950" stroke="#f43f5e" strokeWidth="1.4" strokeDasharray="3 2" />
                ))}
                <text x={bpX + bpSize / 2} y={bpY + bpSize / 2 + 4} textAnchor="middle" fontSize="10" fontWeight="900" fill="#4f46e5">
                  Base: {fmtNum(boxBase, 1)}×{fmtNum(boxBase, 1)}
                </text>
                <text x="112" y="236" textAnchor="middle" fontSize="10" fontWeight="800" fill="#e11d48">
                  Height h = {fmtNum(safeCut, 1)} cm
                </text>
              </g>
            ) : (
              <g>
                <text x="112" y="34" textAnchor="middle" fontSize="10.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                  {wallSide === 'wall' ? 'Wall + 3-Side Fence' : '4-Side Fixed Perimeter'}
                </text>
                {wallSide === 'wall' && (
                  <rect x="28" y="64" width="168" height="12" rx="3" fill="#64748b" />
                )}
                {(() => {
                  const maxDim = Math.max(safeRectX, rectY, 1);
                  const wPx = Math.max(18, (rectY / maxDim) * 140);
                  const hPx = Math.max(18, (safeRectX / maxDim) * 120);
                  const rx = 112 - wPx / 2;
                  const ry = wallSide === 'wall' ? 76 : 140 - hPx / 2;
                  return (
                    <>
                      <rect x={rx} y={ry} width={wPx} height={hPx} fill="rgba(16,185,129,0.20)" stroke="#059669" strokeWidth="2.4" />
                      <text x="112" y={ry + hPx / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="900" fill="#059669">
                        S = {fmtNum(rectArea, 1)} m²
                      </text>
                      <text x="112" y={ry + hPx + 16} textAnchor="middle" fontSize="10" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                        y = {fmtNum(rectY, 1)} m
                      </text>
                      <text x={rx - 6} y={ry + hPx / 2 + 4} textAnchor="end" fontSize="10" fontWeight="800" fill="#e11d48">
                        x={fmtNum(safeRectX, 1)}
                      </text>
                    </>
                  );
                })()}
              </g>
            )}

            {/* Right Pane: Objective Curve V(x) or S(x) */}
            <line x1={pL} y1={pB} x2={pR + 6} y2={pB} stroke="#64748b" strokeWidth="1.4" />
            <line x1={pL} y1={pB} x2={pL} y2={pT - 6} stroke="#64748b" strokeWidth="1.4" />
            <text x={pR} y={pB + 15} textAnchor="end" fontSize="9.5" fontWeight="800" className="fill-slate-500">x</text>
            <text x={pL + 6} y={pT + 2} fontSize="10" fontWeight="900" fill="#e11d48">
              {mode === 'box' ? 'V(x)' : 'S(x)'}
            </text>

            <path d={buildOptCurve()} fill="none" stroke="#e11d48" strokeWidth="2.8" />
            {/* Optimal peak marker */}
            <line x1={optXPlot} y1={pB} x2={optXPlot} y2={optYPlot} stroke="#10b981" strokeWidth="1.5" strokeDasharray="4 3" />
            <circle cx={optXPlot} cy={optYPlot} r="5.5" fill="#10b981" stroke="#fff" strokeWidth="1.8" />
            <text x={optXPlot} y={optYPlot - 9} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#059669">
              Max at x*={fmtNum(mode === 'box' ? optCut : optRectX, 1)}
            </text>
            {/* Current point */}
            <circle cx={curXPlot} cy={curYPlot} r="6.5" fill="#4f46e5" stroke="#fff" strokeWidth="2" />
          </svg>
        </div>
      }
      controls={
        mode === 'box' ? (
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              <RichMathText text="بهینه‌سازی حجم جعبه درباز ($V(x) = x(a - 2x)^2$)" />
            </h3>
            <SliderControl label="طول ضلع ورق مربعی" symbol="a" value={sheetA} min={12} max={36} step={6} unit="cm" accentClass="text-indigo-600" onChange={setSheetA} />
            <SliderControl label="اندازه برش گوشه (ارتفاع جعبه)" symbol="x" value={safeCut} min={0.5} max={maxCut} step={0.5} unit="cm" accentClass="text-rose-600" onChange={setCutX} />
            <button
              type="button"
              onClick={() => setCutX(optCut)}
              className="w-full py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-extrabold cursor-pointer"
            >
              <RichMathText text={`پرش به برش بهینه ($x^* = \\frac{a}{6} = ${fmtNum(optCut, 1)}\\;\\text{cm}$)`} />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              بهینه‌سازی مساحت مستطیل با فنس ثابت
            </h3>
            <SegmentedButtons
              value={wallSide}
              onChange={setWallSide}
              options={[
                { value: 'wall', label: '۳ ضلع کنار دیوار' },
                { value: 'free', label: '۴ ضلع آزاد (محیط ثابت)' },
              ]}
            />
            <SliderControl label="طول کل فنس / محیط" symbol="L" value={fenceL} min={16} max={60} step={4} unit="m" accentClass="text-indigo-600" onChange={setFenceL} />
            <SliderControl label="عرض مستطیل" symbol="x" value={safeRectX} min={1} max={maxRectX} step={0.5} unit="m" accentClass="text-emerald-600" onChange={setRectX} />
          </div>
        )
      }
      formula={
        <LiveFormulaCard
          title={mode === 'box' ? 'تابع هدف حجم و مشتق آن' : 'تابع هدف مساحت و مشتق آن'}
          formulaTex={
            mode === 'box'
              ? `V(x) = x(${sheetA} - 2x)^2, \\qquad V'(x) = (${sheetA} - 2x)(${sheetA} - 6x) = 0 \\implies x^* = \\frac{${sheetA}}{6}`
              : wallSide === 'wall'
              ? `S(x) = x(${fenceL} - 2x), \\qquad S'(x) = ${fenceL} - 4x = 0 \\implies x^* = \\frac{${fenceL}}{4}`
              : `S(x) = x(${fenceL / 2} - x), \\qquad S'(x) = ${fenceL / 2} - 2x = 0 \\implies x^* = \\frac{${fenceL}}{4}`
          }
          substitutedTex={
            mode === 'box'
              ? `V(${fmtNum(safeCut, 1)}) = ${fmtNum(safeCut, 1)}(${fmtNum(boxBase, 1)})^2 = ${fmtNum(boxVol, 1)}\\;\\text{cm}^3 \\quad (V_{\\max} = ${fmtNum(optVol, 1)})`
              : `S(${fmtNum(safeRectX, 1)}) = ${fmtNum(safeRectX, 1)} \\times ${fmtNum(rectY, 1)} = ${fmtNum(rectArea, 1)}\\;\\text{m}^2 \\quad (S_{\\max} = ${fmtNum(optArea, 1)})`
          }
          symbols={
            mode === 'box'
              ? [
                  { symbol: 'a', meaning: 'ضلع ورق مربعی اولیه', unit: 'cm' },
                  { symbol: 'x', meaning: 'ضلع برش گوشه‌ها (دامنه قابل قبول: $0 < x < a/2$)', unit: 'cm' },
                  { symbol: 'V(x)', meaning: 'حجم جعبه درباز ساخته‌شده', unit: 'cm³' },
                ]
              : [
                  { symbol: 'L', meaning: 'طول کل فنس یا محیط مستطیل', unit: 'm' },
                  { symbol: 'x, y', meaning: 'عرض و طول مستطیل', unit: 'm' },
                  { symbol: 'S(x)', meaning: 'مساحت مستطیل محصور', unit: 'm²' },
                ]
          }
          insight={
            mode === 'box'
              ? 'نقطه آبی را روی منحنی حجم بلغزانید: دقیقاً در $x = a/6$ خط مماس افقی ($V\' = 0$) و حجم به بیشترین مقدار می‌رسد!'
              : wallSide === 'wall'
              ? 'در حصارکشی کنار دیوار، در حالت بهینه طول موازی دیوار ($y$) دقیقاً دو برابر عرض ($x$) است!'
              : 'در بین همه مستطیل‌های با محیط ثابت، مربع ($x = y = L/4$) بیشترین مساحت را دارد!'
          }
        />
      }
      metrics={
        mode === 'box' ? (
          <>
            <MetricCard label="حجم فعلی جعبه" value={fmtNum(boxVol, 0)} unit="cm³" sublabel={`ابعاد: $${fmtNum(boxBase, 1)} \\times ${fmtNum(boxBase, 1)} \\times ${fmtNum(safeCut, 1)}$`} color="indigo" />
            <MetricCard label="بیشترین حجم ممکن ($x^* = a/6$)" value={fmtNum(optVol, 0)} unit="cm³" sublabel={`در برش بهینه $x^* = ${fmtNum(optCut, 1)}\\;\\text{cm}$`} color="emerald" />
          </>
        ) : (
          <>
            <MetricCard label="مساحت فعلی" value={fmtNum(rectArea, 1)} unit="m²" sublabel={`نسبت به بیشینه: ${fmtNum((rectArea / optArea) * 100, 0)}%`} color="indigo" />
            <MetricCard label="بیشترین مساحت ممکن" value={fmtNum(optArea, 1)} unit="m²" sublabel={`در $x^* = ${fmtNum(optRectX, 1)}\\;\\text{m}$`} color="emerald" />
          </>
        )
      }
    />
  );
};
