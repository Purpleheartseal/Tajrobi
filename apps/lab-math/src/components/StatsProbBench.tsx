import React, { useState, useMemo } from 'react';
import { Play, RotateCcw, Plus, Trash2 } from 'lucide-react';
import { computeStats } from '../utils/mathEngine';
import { MathTex } from './MathTex';

export const StatsProbBench: React.FC = () => {
  const [mode, setMode] = useState<'montecarlo' | 'stats'>('montecarlo');

  // Law of Total Probability Monte Carlo
  const [pB1, setPB1] = useState(0.4);
  const [pA_B1, setPA_B1] = useState(0.8);
  const [pA_B2, setPA_B2] = useState(0.2);
  const [trials, setTrials] = useState(0);
  const [hitsA, setHitsA] = useState(0);
  const [hitsB1andA, setHitsB1andA] = useState(0);
  const [history, setHistory] = useState<number[]>([]);

  const pB2 = Math.max(0, Number((1 - pB1).toFixed(2)));
  const theoPA = pB1 * pA_B1 + pB2 * pA_B2;
  const theoBayesB1 = theoPA > 0 ? (pB1 * pA_B1) / theoPA : 0;

  const runBatch = (n: number) => {
    let addA = 0;
    let addB1A = 0;
    let curTotal = trials;
    let curA = hitsA;
    const newHist: number[] = [];
    const stride = Math.max(1, Math.floor(n / 25));

    for (let k = 1; k <= n; k++) {
      const inB1 = Math.random() < pB1;
      const inA = inB1 ? Math.random() < pA_B1 : Math.random() < pA_B2;
      curTotal++;
      if (inA) {
        addA++;
        curA++;
        if (inB1) addB1A++;
      }
      if (k % stride === 0 || k === n) {
        newHist.push(curA / curTotal);
      }
    }
    setTrials(curTotal);
    setHitsA(curA);
    setHitsB1andA((prev) => prev + addB1A);
    setHistory((prev) => [...prev, ...newHist].slice(-90));
  };

  const resetMC = () => {
    setTrials(0);
    setHitsA(0);
    setHitsB1andA(0);
    setHistory([]);
  };

  // Descriptive Statistics Editable Dataset
  const [dataset, setDataset] = useState<number[]>([8, 10, 12, 12, 14, 16, 18, 20]);
  const [newVal, setNewVal] = useState('15');
  const [linA, setLinA] = useState(1);
  const [linB, setLinB] = useState(0);

  const transformed = useMemo(
    () => dataset.map((x) => linA * x + linB),
    [dataset, linA, linB]
  );
  const stats = useMemo(() => computeStats(transformed), [transformed]);

  const spanMin = Math.min(0, stats.min - 2);
  const spanMax = Math.max(24, stats.max + 2);
  const mapStatX = (v: number) => 45 + ((v - spanMin) / (spanMax - spanMin || 1)) * 570;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={() => setMode('montecarlo')}
          className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-extrabold border cursor-pointer ${
            mode === 'montecarlo'
              ? 'bg-violet-600 text-white border-violet-600'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
          }`}
        >
          شبیه‌ساز مونت‌کارلو قانون احتمال کل و بیز (فصل ۷ دهم تا دوازدهم)
        </button>
        <button
          type="button"
          onClick={() => setMode('stats')}
          className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-extrabold border cursor-pointer ${
            mode === 'stats'
              ? 'bg-violet-600 text-white border-violet-600'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
          }`}
        >
          میز آمار توصیفی، نمودار جعبه‌ای و تبدیل خطی (فصل ۷ یازدهم)
        </button>
      </div>

      {mode === 'montecarlo' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          <div className="xl:col-span-8 rounded-3xl border-2 border-violet-200/80 dark:border-slate-700 bg-[#fbf8f1] dark:bg-[#0b1220] p-4 shadow-md space-y-3">
            <div dir="ltr" className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Two-stage Probability Tree SVG */}
              <svg viewBox="0 0 340 245" className="w-full h-auto rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <line x1="35" y1="122" x2="145" y2="62" stroke="#0284c7" strokeWidth="2.6" />
                <line x1="35" y1="122" x2="145" y2="182" stroke="#7c3aed" strokeWidth="2.6" />

                <line x1="145" y1="62" x2="270" y2="34" stroke="#10b981" strokeWidth="2.4" />
                <line x1="145" y1="62" x2="270" y2="90" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 3" />

                <line x1="145" y1="182" x2="270" y2="154" stroke="#10b981" strokeWidth="2.4" />
                <line x1="145" y1="182" x2="270" y2="210" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 3" />

                <circle cx="35" cy="122" r="5" fill="#0f172a" />
                <circle cx="145" cy="62" r="14" fill="#0284c7" />
                <circle cx="145" cy="182" r="14" fill="#7c3aed" />
                <text x="145" y="66" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">B₁</text>
                <text x="145" y="186" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">B₂</text>

                <text x="82" y="82" fontSize="10.5" fontWeight="800" fill="#0284c7">{pB1.toFixed(2)}</text>
                <text x="82" y="170" fontSize="10.5" fontWeight="800" fill="#7c3aed">{pB2.toFixed(2)}</text>
                <text x="205" y="42" fontSize="10" fontWeight="800" fill="#059669">A|B₁: {pA_B1.toFixed(2)}</text>
                <text x="205" y="162" fontSize="10" fontWeight="800" fill="#059669">A|B₂: {pA_B2.toFixed(2)}</text>

                <text x="278" y="38" fontSize="10.5" fontWeight="900" fill="#059669">A ✓</text>
                <text x="278" y="94" fontSize="10" fill="#64748b">A&apos;</text>
                <text x="278" y="158" fontSize="10.5" fontWeight="900" fill="#059669">A ✓</text>
                <text x="278" y="214" fontSize="10" fill="#64748b">A&apos;</text>
              </svg>

              {/* Empirical Convergence Chart */}
              <svg viewBox="0 0 340 245" className="w-full h-auto rounded-2xl bg-slate-950 border border-slate-800">
                <line x1="36" y1="210" x2="320" y2="210" stroke="#334155" strokeWidth="1.2" />
                <line x1="36" y1="24" x2="36" y2="210" stroke="#334155" strokeWidth="1.2" />
                {/* Theoretical line */}
                <line
                  x1="36"
                  y1={210 - theoPA * 180}
                  x2="320"
                  y2={210 - theoPA * 180}
                  stroke="#10b981"
                  strokeWidth="2"
                  strokeDasharray="6 4"
                />
                <text x="316" y={204 - theoPA * 180} textAnchor="end" fontSize="9.5" fontWeight="800" fill="#34d399">
                  نظری P(A) = {(theoPA * 100).toFixed(1)}%
                </text>
                {history.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="2.4"
                    points={history
                      .map((v, i) => `${(36 + (i / (history.length - 1)) * 280).toFixed(1)},${(210 - v * 180).toFixed(1)}`)
                      .join(' ')}
                  />
                )}
                <text x="178" y="233" textAnchor="middle" fontSize="10" fill="#94a3b8">
                  آزمایش: {trials.toLocaleString()}  |  تجربی: {trials > 0 ? `${((hitsA / trials) * 100).toFixed(2)}٪` : '—'}
                </text>
              </svg>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button type="button" onClick={() => runBatch(1)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer">
                <Play className="w-3.5 h-3.5" /> ۱ آزمایش
              </button>
              <button type="button" onClick={() => runBatch(100)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-extrabold cursor-pointer">
                <Play className="w-3.5 h-3.5" /> ۱۰۰ آزمایش
              </button>
              <button type="button" onClick={() => runBatch(5000)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer">
                <Play className="w-3.5 h-3.5" /> ۵٬۰۰۰ آزمایش سریع
              </button>
              <button type="button" onClick={resetMC} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer">
                <RotateCcw className="w-3.5 h-3.5" /> صفر کردن
              </button>
            </div>
          </div>

          <div className="xl:col-span-4 rounded-3xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
            <div className="text-sm font-black">تنظیم احتمالات شاخه‌ها</div>
            <div className="space-y-3 text-xs font-bold">
              <div>
                <div className="flex justify-between"><span>احتمال شاخه اول P(B₁)</span><span dir="ltr">{pB1.toFixed(2)}</span></div>
                <input type="range" dir="ltr" min={0.1} max={0.9} step={0.05} value={pB1} onChange={(e) => { setPB1(parseFloat(e.target.value)); resetMC(); }} className="w-full accent-sky-600" />
              </div>
              <div>
                <div className="flex justify-between"><span>احتمال شرطی P(A | B₁)</span><span dir="ltr">{pA_B1.toFixed(2)}</span></div>
                <input type="range" dir="ltr" min={0.05} max={0.95} step={0.05} value={pA_B1} onChange={(e) => { setPA_B1(parseFloat(e.target.value)); resetMC(); }} className="w-full accent-emerald-600" />
              </div>
              <div>
                <div className="flex justify-between"><span>احتمال شرطی P(A | B₂)</span><span dir="ltr">{pA_B2.toFixed(2)}</span></div>
                <input type="range" dir="ltr" min={0.05} max={0.95} step={0.05} value={pA_B2} onChange={(e) => { setPA_B2(parseFloat(e.target.value)); resetMC(); }} className="w-full accent-violet-600" />
              </div>
            </div>
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 space-y-2 text-xs">
              <MathTex tex={`P(A) = (${pB1.toFixed(2)})(${pA_B1.toFixed(2)}) + (${pB2.toFixed(2)})(${pA_B2.toFixed(2)}) = ${theoPA.toFixed(3)}`} block />
              <MathTex tex={`P(B_1 \\mid A) = \\frac{P(B_1 \\cap A)}{P(A)} = ${theoBayesB1.toFixed(3)}`} block />
              {hitsA > 0 && (
                <div className="text-[11px] font-bold text-amber-700 dark:text-amber-300 pt-1 border-t border-slate-200 dark:border-slate-800">
                  سهم تجربی B₁ در وقوع A: {((hitsB1andA / hitsA) * 100).toFixed(1)}٪ (نظری: {(theoBayesB1 * 100).toFixed(1)}٪)
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          <div className="xl:col-span-8 rounded-3xl border-2 border-violet-200/80 dark:border-slate-700 bg-[#fbf8f1] dark:bg-[#0b1220] p-4 shadow-md space-y-3">
            <div dir="ltr">
              <svg viewBox="0 0 660 250" className="w-full h-auto block rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <line x1="40" y1="205" x2="620" y2="205" stroke="#94a3b8" strokeWidth="1.5" />
                {/* Whiskers */}
                <line x1={mapStatX(stats.min)} y1="110" x2={mapStatX(stats.q1)} y2="110" stroke="#475569" strokeWidth="2.6" />
                <line x1={mapStatX(stats.q3)} y1="110" x2={mapStatX(stats.max)} y2="110" stroke="#475569" strokeWidth="2.6" />
                <line x1={mapStatX(stats.min)} y1="88" x2={mapStatX(stats.min)} y2="132" stroke="#475569" strokeWidth="2.6" />
                <line x1={mapStatX(stats.max)} y1="88" x2={mapStatX(stats.max)} y2="132" stroke="#475569" strokeWidth="2.6" />
                {/* Box */}
                <rect
                  x={mapStatX(stats.q1)}
                  y="78"
                  width={Math.max(4, mapStatX(stats.q3) - mapStatX(stats.q1))}
                  height="64"
                  rx="6"
                  fill="rgba(79,70,229,0.22)"
                  stroke="#4f46e5"
                  strokeWidth="2.6"
                />
                {/* Median & Mean */}
                <line x1={mapStatX(stats.median)} y1="78" x2={mapStatX(stats.median)} y2="142" stroke="#e11d48" strokeWidth="3.2" />
                <circle cx={mapStatX(stats.mean)} cy="110" r="6" fill="#10b981" stroke="#fff" strokeWidth="1.8" />

                <text x={mapStatX(stats.min)} y="160" textAnchor="middle" fontSize="10" className="fill-slate-500 font-mono">min={stats.min.toFixed(1)}</text>
                <text x={mapStatX(stats.q1)} y="66" textAnchor="middle" fontSize="10.5" className="fill-indigo-600 font-mono font-bold">Q₁={stats.q1.toFixed(1)}</text>
                <text x={mapStatX(stats.median)} y="160" textAnchor="middle" fontSize="10.5" className="fill-rose-600 font-mono font-bold">Q₂={stats.median.toFixed(1)}</text>
                <text x={mapStatX(stats.q3)} y="66" textAnchor="middle" fontSize="10.5" className="fill-indigo-600 font-mono font-bold">Q₃={stats.q3.toFixed(1)}</text>
                <text x={mapStatX(stats.max)} y="160" textAnchor="middle" fontSize="10" className="fill-slate-500 font-mono">max={stats.max.toFixed(1)}</text>

                {stats.sorted.map((v, i) => (
                  <circle key={i} cx={mapStatX(v)} cy="205" r="5" fill="#0284c7" stroke="#fff" strokeWidth="1.4" />
                ))}
              </svg>
            </div>

            {/* Editable Data Chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              {dataset.map((val, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold"
                >
                  {val}
                  {dataset.length > 3 && (
                    <button
                      type="button"
                      onClick={() => setDataset((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-rose-500 hover:text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </span>
              ))}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const parsed = parseFloat(newVal);
                  if (!isNaN(parsed) && dataset.length < 18) {
                    setDataset((prev) => [...prev, parsed]);
                    setNewVal('');
                  }
                }}
                className="inline-flex items-center gap-1"
              >
                <input
                  type="number"
                  dir="ltr"
                  step="any"
                  value={newVal}
                  onChange={(e) => setNewVal(e.target.value)}
                  placeholder="عدد جدید"
                  className="w-20 px-2 py-1 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-xs font-mono"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> افزودن
                </button>
              </form>
            </div>
          </div>

          <div className="xl:col-span-4 rounded-3xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
            <div className="text-sm font-black">تبدیل خطی داده‌ها (y = ax + b)</div>
            <div className="space-y-3 text-xs font-bold">
              <div>
                <div className="flex justify-between"><span>ضریب مقیاس (a)</span><span dir="ltr">{linA}</span></div>
                <input type="range" dir="ltr" min={0.5} max={3} step={0.5} value={linA} onChange={(e) => setLinA(parseFloat(e.target.value))} className="w-full accent-indigo-600" />
              </div>
              <div>
                <div className="flex justify-between"><span>مقدار انتقال (b)</span><span dir="ltr">{linB}</span></div>
                <input type="range" dir="ltr" min={-5} max={10} step={1} value={linB} onChange={(e) => setLinB(parseFloat(e.target.value))} className="w-full accent-emerald-600" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-center text-xs" dir="ltr">
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 p-2.5 border border-emerald-200/70 dark:border-emerald-800">
                <div className="text-[10px] font-bold text-emerald-700" dir="rtl">میانگین (x̄)</div>
                <div className="text-sm font-black font-mono">{stats.mean.toFixed(2)}</div>
              </div>
              <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 p-2.5 border border-rose-200/70 dark:border-rose-800">
                <div className="text-[10px] font-bold text-rose-700" dir="rtl">دامنه میان‌چارکی</div>
                <div className="text-sm font-black font-mono">{stats.iqr.toFixed(2)}</div>
              </div>
              <div className="rounded-xl bg-indigo-50 dark:bg-indigo-950/40 p-2.5 border border-indigo-200/70 dark:border-indigo-800">
                <div className="text-[10px] font-bold text-indigo-700" dir="rtl">واریانس (σ²)</div>
                <div className="text-sm font-black font-mono">{stats.variance.toFixed(2)}</div>
              </div>
              <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 p-2.5 border border-amber-200/70 dark:border-amber-800">
                <div className="text-[10px] font-bold text-amber-700" dir="rtl">ضریب تغییرات (CV)</div>
                <div className="text-sm font-black font-mono">{stats.cv.toFixed(3)}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
