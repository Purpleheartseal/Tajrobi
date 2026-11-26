import React, { useState } from 'react';
import { MathTex } from './MathTex';

export const SequenceOptimizeBench: React.FC = () => {
  const [mode, setMode] = useState<'optimize' | 'sequence'>('optimize');

  // Optimization state
  const [optKind, setOptKind] = useState<'box' | 'parabola' | 'fence'>('box');
  const [sheetL, setSheetL] = useState(24);
  const [cutX, setCutX] = useState(4);

  // Sequence state
  const [seqKind, setSeqKind] = useState<'arith' | 'geom'>('arith');
  const [a1, setA1] = useState(2);
  const [stepVal, setStepVal] = useState(2);
  const [nTerms, setNTerms] = useState(8);

  // Optimization math
  const maxCut = optKind === 'box' ? sheetL / 2 - 0.5 : optKind === 'parabola' ? 2.9 : sheetL / 2 - 0.5;
  const safeX = Math.min(maxCut, Math.max(0.5, cutX));

  const evalObj = (x: number) => {
    if (optKind === 'box') return x * Math.pow(Math.max(0, sheetL - 2 * x), 2);
    if (optKind === 'parabola') return 2 * x * Math.max(0, 9 - x * x); // rectangle under y = 9 - x^2
    return x * Math.max(0, sheetL - 2 * x); // fenced rectangle against wall: P = 2x + y = sheetL
  };

  const optX =
    optKind === 'box' ? sheetL / 6 : optKind === 'parabola' ? Math.sqrt(3) : sheetL / 4;
  const optVal = evalObj(optX);
  const curVal = evalObj(safeX);

  // Sequence computations
  const terms = Array.from({ length: nTerms }, (_, idx) => {
    const n = idx + 1;
    const val = seqKind === 'arith' ? a1 + (n - 1) * stepVal : a1 * Math.pow(stepVal, n - 1);
    return { n, val };
  });
  const sumN = terms.reduce((s, t) => s + t.val, 0);
  const maxAbsT = Math.max(1, ...terms.map((t) => Math.abs(t.val)));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={() => setMode('optimize')}
          className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-extrabold border cursor-pointer ${
            mode === 'optimize'
              ? 'bg-violet-600 text-white border-violet-600'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
          }`}
        >
          کارگاه بهینه‌سازی هندسی با مشتق (فصل ۵ دوازدهم)
        </button>
        <button
          type="button"
          onClick={() => setMode('sequence')}
          className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-extrabold border cursor-pointer ${
            mode === 'sequence'
              ? 'bg-violet-600 text-white border-violet-600'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
          }`}
        >
          کاوشگر دنباله‌های حسابی و هندسی (فصل ۱ دهم)
        </button>
      </div>

      {mode === 'optimize' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          <div className="xl:col-span-8 rounded-3xl border-2 border-violet-200/80 dark:border-slate-700 bg-[#fbf8f1] dark:bg-[#0b1220] p-4 shadow-md space-y-3">
            <div className="flex flex-wrap justify-center gap-1.5">
              {(
                [
                  { id: 'box', label: 'بیشینه حجم جعبه مقوایی' },
                  { id: 'parabola', label: 'بیشینه مستطیل زیر سهمی' },
                  { id: 'fence', label: 'بیشینه مساحت حصارکشی کنار دیوار' },
                ] as const
              ).map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => {
                    setOptKind(k.id);
                    setCutX(k.id === 'parabola' ? 1.5 : 4);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    optKind === k.id
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {k.label}
                </button>
              ))}
            </div>

            <div dir="ltr" className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
              {/* Geometry visual */}
              <svg viewBox="0 0 320 260" className="w-full h-auto rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                {optKind === 'box' && (() => {
                  const side = 190;
                  const cPx = (safeX / sheetL) * side;
                  const ox = 65;
                  const oy = 35;
                  return (
                    <g>
                      <rect x={ox} y={oy} width={side} height={side} fill="#fde68a" stroke="#b45309" strokeWidth="2" />
                      {/* 4 corner cuts */}
                      <rect x={ox} y={oy} width={cPx} height={cPx} fill="#fecdd3" stroke="#e11d48" strokeDasharray="4 2" />
                      <rect x={ox + side - cPx} y={oy} width={cPx} height={cPx} fill="#fecdd3" stroke="#e11d48" strokeDasharray="4 2" />
                      <rect x={ox} y={oy + side - cPx} width={cPx} height={cPx} fill="#fecdd3" stroke="#e11d48" strokeDasharray="4 2" />
                      <rect x={ox + side - cPx} y={oy + side - cPx} width={cPx} height={cPx} fill="#fecdd3" stroke="#e11d48" strokeDasharray="4 2" />
                      {/* Folded base */}
                      <rect x={ox + cPx} y={oy + cPx} width={Math.max(4, side - 2 * cPx)} height={Math.max(4, side - 2 * cPx)} fill="rgba(79,70,229,0.18)" stroke="#4f46e5" strokeWidth="2" strokeDasharray="5 3" />
                      <text x="160" y="246" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                        برش گوشه x = {safeX.toFixed(1)} | قاعده = {(sheetL - 2 * safeX).toFixed(1)}
                      </text>
                    </g>
                  );
                })()}

                {optKind === 'parabola' && (() => {
                  const mx = (x: number) => 160 + x * 40;
                  const my = (y: number) => 225 - y * 20;
                  const pts = Array.from({ length: 61 }, (_, i) => {
                    const x = -3 + (i / 60) * 6;
                    return `${mx(x).toFixed(1)},${my(9 - x * x).toFixed(1)}`;
                  }).join(' ');
                  const hRect = 9 - safeX * safeX;
                  return (
                    <g>
                      <line x1="20" y1={my(0)} x2="300" y2={my(0)} stroke="#94a3b8" strokeWidth="1.4" />
                      <line x1={mx(0)} y1="15" x2={mx(0)} y2="240" stroke="#94a3b8" strokeWidth="1.4" />
                      <polyline fill="none" stroke="#4f46e5" strokeWidth="2.8" points={pts} />
                      <rect
                        x={mx(-safeX)}
                        y={my(hRect)}
                        width={2 * safeX * 40}
                        height={hRect * 20}
                        fill="rgba(16,185,129,0.25)"
                        stroke="#059669"
                        strokeWidth="2.2"
                      />
                      <text x="160" y="248" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                        عرض = {(2 * safeX).toFixed(2)} | ارتفاع = {hRect.toFixed(2)}
                      </text>
                    </g>
                  );
                })()}

                {optKind === 'fence' && (() => {
                  const yLen = sheetL - 2 * safeX;
                  const scale = 190 / sheetL;
                  const wPx = Math.max(8, yLen * scale);
                  const hPx = Math.max(8, safeX * scale);
                  return (
                    <g>
                      <rect x="40" y="34" width="240" height="14" fill="#64748b" rx="3" />
                      <text x="160" y="45" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#fff">دیوار ثابت</text>
                      <rect x={160 - wPx / 2} y="48" width={wPx} height={hPx} fill="rgba(16,185,129,0.25)" stroke="#059669" strokeWidth="2.6" />
                      <text x="160" y="244" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                        عرض x = {safeX.toFixed(1)} | طول y = {yLen.toFixed(1)}
                      </text>
                    </g>
                  );
                })()}
              </svg>

              {/* Objective curve f(x) */}
              <svg viewBox="0 0 320 260" className="w-full h-auto rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <line x1="36" y1="220" x2="300" y2="220" stroke="#94a3b8" strokeWidth="1.5" />
                <line x1="36" y1="24" x2="36" y2="220" stroke="#94a3b8" strokeWidth="1.5" />
                {(() => {
                  const pts = Array.from({ length: 80 }, (_, i) => {
                    const x = (i / 79) * (maxCut + 0.5);
                    const y = evalObj(x);
                    const px = 36 + (x / (maxCut + 0.5)) * 256;
                    const py = 220 - (y / (optVal * 1.15 || 1)) * 184;
                    return `${px.toFixed(1)},${py.toFixed(1)}`;
                  }).join(' ');
                  const curPx = 36 + (safeX / (maxCut + 0.5)) * 256;
                  const curPy = 220 - (curVal / (optVal * 1.15 || 1)) * 184;
                  const optPx = 36 + (optX / (maxCut + 0.5)) * 256;
                  const optPy = 220 - (optVal / (optVal * 1.15 || 1)) * 184;
                  return (
                    <>
                      <polyline fill="none" stroke="#4f46e5" strokeWidth="2.8" points={pts} />
                      <line x1={optPx} y1={optPy} x2={optPx} y2="220" stroke="#10b981" strokeWidth="1.5" strokeDasharray="4 3" />
                      <circle cx={optPx} cy={optPy} r="5.5" fill="#10b981" stroke="#fff" strokeWidth="1.5" />
                      <circle cx={curPx} cy={curPy} r="6.5" fill="#e11d48" stroke="#fff" strokeWidth="2" />
                    </>
                  );
                })()}
                <text x="168" y="246" textAnchor="middle" fontSize="10.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                  نقطه سبز = بیشینه مطلق (f&apos;(x)=0) | قرمز = مقدار فعلی
                </text>
              </svg>
            </div>
          </div>

          <div className="xl:col-span-4 rounded-3xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
            <div className="text-sm font-black">تنظیم متغیر بهینه‌سازی</div>
            {optKind !== 'parabola' && (
              <div className="space-y-1 text-xs font-bold">
                <div className="flex justify-between">
                  <span>{optKind === 'box' ? 'طول ضلع مقوا (L)' : 'طول کل سیم حصار (L)'}</span>
                  <span dir="ltr">{sheetL}</span>
                </div>
                <input type="range" dir="ltr" min={12} max={36} step={6} value={sheetL} onChange={(e) => setSheetL(parseInt(e.target.value, 10))} className="w-full accent-indigo-600" />
              </div>
            )}
            <div className="space-y-1 text-xs font-bold">
              <div className="flex justify-between"><span>مقدار متغیر x</span><span dir="ltr">{safeX.toFixed(2)}</span></div>
              <input type="range" dir="ltr" min={0.5} max={Number(maxCut.toFixed(1))} step={0.1} value={safeX} onChange={(e) => setCutX(parseFloat(e.target.value))} className="w-full accent-rose-600" />
            </div>
            <button
              type="button"
              onClick={() => setCutX(Number(optX.toFixed(2)))}
              className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer"
            >
              پرش دقیق به نقطه بهینه (x* = {optX.toFixed(2)})
            </button>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 space-y-2 text-xs">
              <MathTex
                tex={
                  optKind === 'box'
                    ? `V(x) = x(${sheetL}-2x)^2 \\implies V'(x)=0 \\Rightarrow x^* = \\frac{${sheetL}}{6} = ${optX.toFixed(1)}`
                    : optKind === 'parabola'
                    ? `S(x) = 2x(9-x^2) \\implies S'(x)=0 \\Rightarrow x^* = \\sqrt{3} \\approx 1.73`
                    : `S(x) = x(${sheetL}-2x) \\implies S'(x)=0 \\Rightarrow x^* = \\frac{${sheetL}}{4} = ${optX.toFixed(1)}`
                }
                block
              />
              <div className="flex justify-between font-extrabold pt-1 border-t border-slate-200 dark:border-slate-800">
                <span>مقدار فعلی: {curVal.toFixed(1)}</span>
                <span className="text-emerald-600">بیشینه مطلق: {optVal.toFixed(1)}</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          <div className="xl:col-span-8 rounded-3xl border-2 border-violet-200/80 dark:border-slate-700 bg-[#fbf8f1] dark:bg-[#0b1220] p-4 shadow-md">
            <div dir="ltr">
              <svg viewBox="0 0 680 320" className="w-full h-auto block">
                <line x1="45" y1="265" x2="650" y2="265" stroke="#64748b" strokeWidth="1.6" />
                <line x1="45" y1="24" x2="45" y2="265" stroke="#64748b" strokeWidth="1.6" />
                {terms.map((t, idx) => {
                  const x = 80 + (idx / Math.max(1, nTerms - 1)) * 540;
                  const hBar = (Math.abs(t.val) / maxAbsT) * 200;
                  const yTop = 265 - hBar;
                  return (
                    <g key={t.n}>
                      <line x1={x} y1="265" x2={x} y2={yTop} stroke={seqKind === 'arith' ? '#0284c7' : '#7c3aed'} strokeWidth="4" />
                      <circle cx={x} cy={yTop} r="6.5" fill={seqKind === 'arith' ? '#0284c7' : '#7c3aed'} stroke="#fff" strokeWidth="2" />
                      <text x={x} y={yTop - 10} textAnchor="middle" fontSize="10" fontWeight="800" className="fill-slate-700 dark:fill-slate-200 font-mono">
                        {Number(t.val.toFixed(1))}
                      </text>
                      <text x={x} y="285" textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-slate-500 font-mono">
                        a{t.n}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="xl:col-span-4 rounded-3xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSeqKind('arith');
                  setStepVal(3);
                }}
                className={`py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                  seqKind === 'arith' ? 'bg-sky-600 text-white border-sky-600' : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                دنباله حسابی
              </button>
              <button
                type="button"
                onClick={() => {
                  setSeqKind('geom');
                  setStepVal(1.5);
                }}
                className={`py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                  seqKind === 'geom' ? 'bg-violet-600 text-white border-violet-600' : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                دنباله هندسی
              </button>
            </div>
            <div className="space-y-3 text-xs font-bold">
              <div>
                <div className="flex justify-between"><span>جمله اول (a₁)</span><span dir="ltr">{a1}</span></div>
                <input type="range" dir="ltr" min={1} max={10} step={1} value={a1} onChange={(e) => setA1(parseFloat(e.target.value))} className="w-full accent-indigo-600" />
              </div>
              <div>
                <div className="flex justify-between"><span>{seqKind === 'arith' ? 'قدر نسبت حسابی (d)' : 'قدر نسبت هندسی (r)'}</span><span dir="ltr">{stepVal}</span></div>
                <input type="range" dir="ltr" min={seqKind === 'arith' ? -5 : 0.5} max={seqKind === 'arith' ? 8 : 2.5} step={seqKind === 'arith' ? 1 : 0.25} value={stepVal} onChange={(e) => setStepVal(parseFloat(e.target.value))} className="w-full accent-violet-600" />
              </div>
              <div>
                <div className="flex justify-between"><span>تعداد جملات (n)</span><span dir="ltr">{nTerms}</span></div>
                <input type="range" dir="ltr" min={4} max={12} step={1} value={nTerms} onChange={(e) => setNTerms(parseInt(e.target.value, 10))} className="w-full accent-emerald-600" />
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 space-y-2 text-xs">
              <MathTex
                tex={
                  seqKind === 'arith'
                    ? `a_n = ${a1} + (n-1)(${stepVal}), \\quad S_{${nTerms}} = ${sumN.toFixed(1)}`
                    : `a_n = ${a1} \\cdot (${stepVal})^{n-1}, \\quad S_{${nTerms}} = ${sumN.toFixed(1)}`
                }
                block
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
