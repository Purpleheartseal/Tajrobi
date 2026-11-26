import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
} from '../components/LabUI';

function fact(n: number): number {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

function nCr(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  return Math.round(fact(n) / (fact(r) * fact(n - r)));
}

/* =========================================================
   LAB 6-1: Counting Tree-Diagram & Digit-Builder Lab
   ========================================================= */
export const Lab6_1: React.FC = () => {
  const [mode, setMode] = useState<'digits' | 'tree'>('digits');
  const [digits, setDigits] = useState<number[]>([0, 1, 2, 3, 4]);
  const [noRepeat, setNoRepeat] = useState(true);
  const [onlyEven, setOnlyEven] = useState(true);

  const [step1, setStep1] = useState(3);
  const [step2, setStep2] = useState(4);
  const [direct, setDirect] = useState(2);

  const toggleDigit = (d: number) => {
    setDigits((prev) => {
      if (prev.includes(d)) {
        return prev.length > 2 ? prev.filter((x) => x !== d) : prev;
      }
      return [...prev, d].sort((a, b) => a - b);
    });
  };

  // Exact 3-digit counter with explicit 2-case breakdown when needed!
  const hasZero = digits.includes(0);
  const nTot = digits.length;
  const nonZero = digits.filter((d) => d !== 0);
  const evenAll = digits.filter((d) => d % 2 === 0);
  const evenNonZero = nonZero.filter((d) => d % 2 === 0);

  let countTotal = 0;
  let formulaNote = '';
  let case1Val = 0;
  let case2Val = 0;
  let splitCases = false;

  if (!onlyEven) {
    if (noRepeat) {
      const s1 = nonZero.length;
      const s2 = Math.max(0, nTot - 1);
      const s3 = Math.max(0, nTot - 2);
      countTotal = s1 * s2 * s3;
      formulaNote = `${s1} \\times ${s2} \\times ${s3} = ${countTotal}`;
    } else {
      const s1 = nonZero.length;
      countTotal = s1 * nTot * nTot;
      formulaNote = `${s1} \\times ${nTot} \\times ${nTot} = ${countTotal}`;
    }
  } else {
    if (!noRepeat) {
      const s1 = nonZero.length;
      const s3 = evenAll.length;
      countTotal = s1 * nTot * s3;
      formulaNote = `${s1} \\times ${nTot} \\times ${s3} = ${countTotal}`;
    } else if (hasZero) {
      splitCases = true;
      // Case 1: units digit is 0
      case1Val = Math.max(0, (nTot - 1) * (nTot - 2) * 1);
      // Case 2: units digit is non-zero even
      case2Val = Math.max(0, evenNonZero.length * Math.max(0, nTot - 2) * Math.max(0, nTot - 2));
      countTotal = case1Val + case2Val;
      formulaNote = `(${nTot - 1}\\times${nTot - 2}\\times 1) + (${Math.max(0, nTot - 2)}\\times${Math.max(0, nTot - 2)}\\times${evenNonZero.length}) = ${case1Val} + ${case2Val} = ${countTotal}`;
    } else {
      const s3 = evenAll.length;
      const s1 = Math.max(0, nTot - 1);
      const s2 = Math.max(0, nTot - 2);
      countTotal = s1 * s2 * s3;
      formulaNote = `${s1} \\times ${s2} \\times ${s3} = ${countTotal}`;
    }
  }

  const treeTotal = step1 * step2 + direct;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-sky-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'digits', label: 'ساخت عدد ۳رقمی (جایگاه‌ها)' },
                { value: 'tree', label: 'نمودار درختی (اصل ضرب و جمع)' },
              ]}
            />
          </div>

          {mode === 'digits' ? (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              <text x="230" y="24" textAnchor="middle" fontSize="12" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                ارقام مجاز: {'{'}{digits.join(', ')}{'}'}  |  {noRepeat ? 'بدون تکرار' : 'با تکرار'}  |  {onlyEven ? 'فقط زوج' : 'همه اعداد'}
              </text>

              {splitCases ? (
                <g>
                  {/* Case 1: Units = 0 */}
                  <text x="230" y="54" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0284c7">
                    حالت اول: رقم یکان «۰» باشد ← {case1Val} عدد
                  </text>
                  {[
                    { title: 'صدگان', val: nTot - 1, col: '#0284c7' },
                    { title: 'دهگان', val: Math.max(0, nTot - 2), col: '#0284c7' },
                    { title: 'یکان (=0)', val: 1, col: '#10b981' },
                  ].map((b, i) => (
                    <g key={i} transform={`translate(${95 + i * 100}, 62)`}>
                      <rect width="74" height="44" rx="10" fill={b.col} opacity="0.14" stroke={b.col} strokeWidth="2" />
                      <text x="37" y="17" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={b.col}>{b.title}</text>
                      <text x="37" y="36" textAnchor="middle" fontSize="16" fontWeight="900" fill={b.col}>{b.val}</text>
                    </g>
                  ))}

                  {/* Case 2: Units = non-zero even */}
                  <text x="230" y="132" textAnchor="middle" fontSize="11" fontWeight="900" fill="#7c3aed">
                    حالت دوم: رقم یکان زوج غیرصفر ({evenNonZero.join(', ') || 'ندارد'}) باشد ← {case2Val} عدد
                  </text>
                  {[
                    { title: 'صدگان (≠0)', val: Math.max(0, nTot - 2), col: '#7c3aed' },
                    { title: 'دهگان', val: Math.max(0, nTot - 2), col: '#7c3aed' },
                    { title: 'یکان زوج≠0', val: evenNonZero.length, col: '#f59e0b' },
                  ].map((b, i) => (
                    <g key={i} transform={`translate(${95 + i * 100}, 140)`}>
                      <rect width="74" height="44" rx="10" fill={b.col} opacity="0.14" stroke={b.col} strokeWidth="2" />
                      <text x="37" y="17" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={b.col}>{b.title}</text>
                      <text x="37" y="36" textAnchor="middle" fontSize="16" fontWeight="900" fill={b.col}>{b.val}</text>
                    </g>
                  ))}

                  <text x="230" y="210" textAnchor="middle" fontSize="12" fontWeight="900" fill="#059669">
                    طبق اصل جمع: کل اعداد = {case1Val} + {case2Val} = {countTotal}
                  </text>
                </g>
              ) : (
                <g>
                  {[
                    { title: 'صدگان (≠0)', val: onlyEven && noRepeat ? Math.max(0, nTot - 1) : nonZero.length, col: '#0284c7' },
                    { title: 'دهگان', val: noRepeat ? Math.max(0, nTot - (onlyEven ? 2 : 1)) : nTot, col: '#7c3aed' },
                    { title: onlyEven ? 'یکان (زوج)' : 'یکان', val: onlyEven ? evenAll.length : noRepeat ? Math.max(0, nTot - 2) : nTot, col: '#10b981' },
                  ].map((b, i) => (
                    <g key={i} transform={`translate(${75 + i * 115}, 66)`}>
                      <rect width="84" height="74" rx="14" fill={b.col} opacity="0.14" stroke={b.col} strokeWidth="2.5" />
                      <text x="42" y="24" textAnchor="middle" fontSize="11" fontWeight="800" fill={b.col}>{b.title}</text>
                      <text x="42" y="56" textAnchor="middle" fontSize="24" fontWeight="900" fill={b.col}>{b.val}</text>
                      {i < 2 && <text x="99" y="48" textAnchor="middle" fontSize="20" fontWeight="900" fill="#64748b">×</text>}
                    </g>
                  ))}
                  <text x="230" y="182" textAnchor="middle" fontSize="14" fontWeight="900" fill="#059669">
                    تعداد کل اعداد ۳رقمی مجاز = {countTotal}
                  </text>
                </g>
              )}
            </svg>
          ) : (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              {/* Start City A -> B -> C + Direct A -> C */}
              <circle cx="55" cy="115" r="22" fill="#0284c7" />
              <text x="55" y="120" textAnchor="middle" fontSize="14" fontWeight="900" fill="#fff">A</text>

              <circle cx="230" cy="82" r="20" fill="#7c3aed" />
              <text x="230" y="87" textAnchor="middle" fontSize="14" fontWeight="900" fill="#fff">B</text>

              <circle cx="405" cy="115" r="22" fill="#10b981" />
              <text x="405" y="120" textAnchor="middle" fontSize="14" fontWeight="900" fill="#fff">C</text>

              {/* Edges A->B */}
              {Array.from({ length: step1 }, (_, i) => {
                const offset = (i - (step1 - 1) / 2) * 22;
                return (
                  <path
                    key={`ab-${i}`}
                    d={`M 77 108 Q 145 ${68 + offset} 210 82`}
                    fill="none"
                    stroke="#0284c7"
                    strokeWidth="2.5"
                  />
                );
              })}

              {/* Edges B->C */}
              {Array.from({ length: step2 }, (_, i) => {
                const offset = (i - (step2 - 1) / 2) * 20;
                return (
                  <path
                    key={`bc-${i}`}
                    d={`M 250 82 Q 325 ${68 + offset} 383 108`}
                    fill="none"
                    stroke="#7c3aed"
                    strokeWidth="2.5"
                  />
                );
              })}

              {/* Direct Edges A->C */}
              {Array.from({ length: direct }, (_, i) => {
                const offset = i * 24;
                return (
                  <path
                    key={`ac-${i}`}
                    d={`M 74 128 Q 230 ${168 + offset} 386 128`}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2.8"
                    strokeDasharray="6 3"
                  />
                );
              })}

              <text x="145" y="28" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0284c7">مرحله ۱: {step1} راه</text>
              <text x="320" y="28" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7c3aed">مرحله ۲: {step2} راه</text>
              <text x="230" y="212" textAnchor="middle" fontSize="12" fontWeight="900" fill="#d97706">
                مسیر مستقیم (یا): {direct} راه  ←  کل مسیرها = ({step1} × {step2}) + {direct} = {treeTotal}
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        <div className="space-y-4">
          {mode === 'digits' ? (
            <>
              <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
                انتخاب ارقام مجاز و شرایط مسئله
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[0, 1, 2, 3, 4, 5, 6, 7].map((d) => {
                  const active = digits.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => toggleDigit(d)}
                      className={`w-9 h-9 rounded-xl font-extrabold text-sm cursor-pointer border transition-all ${
                        active
                          ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setNoRepeat((v) => !v)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold border border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/50 text-sky-800 dark:text-sky-200 cursor-pointer"
                >
                  تکرار ارقام: {noRepeat ? 'ممنوع (متمایز)' : 'مجاز'}
                </button>
                <button
                  type="button"
                  onClick={() => setOnlyEven((v) => !v)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 cursor-pointer"
                >
                  شرط زوج بودن: {onlyEven ? 'فقط اعداد زوج' : 'همه اعداد'}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
                تنظیم تعداد مسیرها (اصل ضرب و اصل جمع)
              </div>
              <SliderControl label="مسیرهای A به B" symbol="n_1" value={step1} min={1} max={5} step={1} accentClass="text-sky-600" onChange={setStep1} />
              <SliderControl label="مسیرهای B به C" symbol="n_2" value={step2} min={1} max={5} step={1} accentClass="text-violet-600" onChange={setStep2} />
              <SliderControl label="مسیرهای مستقیم A به C" symbol="m" value={direct} min={0} max={4} step={1} accentClass="text-amber-600" onChange={setDirect} />
            </>
          )}
        </div>
      }
      metrics={
        mode === 'digits' ? (
          <>
            <MetricCard label="تعداد اعداد ۳رقمی مجاز" value={String(countTotal)} color="emerald" sublabel={splitCases ? 'تفکیک به ۲ حالت مجزا' : 'مستقیم با اصل ضرب'} />
            <MetricCard label="تعداد ارقام انتخابی" value={String(nTot)} color="sky" sublabel={hasZero ? 'شامل رقم صفر (تله!)' : 'بدون رقم صفر'} />
          </>
        ) : (
          <>
            <MetricCard label="از طریق B (اصل ضرب)" value={String(step1 * step2)} color="sky" sublabel={`${step1} × ${step2}`} />
            <MetricCard label="کل مسیرها (اصل جمع)" value={String(treeTotal)} color="emerald" sublabel={`${step1 * step2} + ${direct}`} />
          </>
        )
      }
      formula={
        <LiveFormulaCard
          formulaTex={mode === 'digits' ? 'N = \\text{اصل ضرب (و)} + \\text{اصل جمع (یا)}' : 'N = (n_1 \\times n_2) + m'}
          substitutedTex={mode === 'digits' ? `N = ${formulaNote}` : `N = (${step1} \\times ${step2}) + ${direct} = ${treeTotal}`}
          symbols={[
            { symbol: 'n_1 \\times n_2', meaning: 'اصل ضرب برای انجام دو مرحله متوالی («و»)' },
            { symbol: '+ m', meaning: 'اصل جمع برای افزودن روش‌های مجزا («یا»)' },
          ]}
          insight="هرگاه رقم **۰** بین ارقام باشد و بخواهیم اعداد **زوج بدون تکرار** بسازیم، آزمایشگاه به صورت خودکار مسئله را به دو حالت مجزا (یکان ۰ و یکان زوج غیرصفر) تفکیک می‌کند!"
        />
      }
    />
  );
};

/* =========================================================
   LAB 6-2: Live Permutation Slot & Bundling Visualizer
   ========================================================= */
export const Lab6_2: React.FC = () => {
  const [mode, setMode] = useState<'perm' | 'bundle'>('perm');
  const [n, setN] = useState(6);
  const [r, setR] = useState(3);
  const [kBundle, setKBundle] = useState(2);

  const safeR = Math.min(r, n);
  const safeK = Math.min(kBundle, n - 1);

  const pVal = Math.round(fact(n) / fact(n - safeR));
  const bundleOuter = n - safeK + 1;
  const bundleTotal = fact(bundleOuter) * fact(safeK);
  const notTogether = fact(n) - bundleTotal;

  const factors = Array.from({ length: safeR }, (_, i) => n - i);

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-sky-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'perm', label: 'تبدیل P(n, r)' },
                { value: 'bundle', label: 'بسته‌بندی (کنار هم بودن)' },
              ]}
            />
          </div>

          {mode === 'perm' ? (
            <svg viewBox="0 0 460 215" className="w-full h-auto max-h-[235px]">
              <text x="230" y="26" textAnchor="middle" fontSize="12" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                چیدن {safeR} جایگاه مرتب از میان {n} شیء متمایز (ترتیب مهم است!)
              </text>

              {factors.map((f, idx) => {
                const slotW = Math.min(60, 360 / safeR - 10);
                const totalW = safeR * (slotW + 12) - 12;
                const x = 230 - totalW / 2 + idx * (slotW + 12);
                return (
                  <g key={idx}>
                    <rect x={x} y="56" width={slotW} height="68" rx="12" fill="rgba(2,132,199,0.14)" stroke="#0284c7" strokeWidth="2.5" />
                    <text x={x + slotW / 2} y="76" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0369a1">
                      جایگاه {idx + 1}
                    </text>
                    <text x={x + slotW / 2} y="106" textAnchor="middle" fontSize="20" fontWeight="900" fill="#0284c7">
                      {f}
                    </text>
                    {idx < factors.length - 1 && (
                      <text x={x + slotW + 6} y="96" textAnchor="middle" fontSize="15" fontWeight="900" fill="#64748b">
                        ×
                      </text>
                    )}
                  </g>
                );
              })}

              <rect x="65" y="148" width="330" height="44" rx="12" fill="rgba(16,185,129,0.14)" stroke="#10b981" strokeWidth="2" />
              <text x="230" y="175" textAnchor="middle" fontSize="14" fontWeight="900" fill="#047857">
                P({n}, {safeR}) = {factors.join(' × ')} = {pVal.toLocaleString('en-US')}
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 460 215" className="w-full h-auto max-h-[235px]">
              <text x="230" y="24" textAnchor="middle" fontSize="12" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                بسته‌بندی {safeK} شیء ویژه از {n} شیء برای کنار هم ماندن
              </text>

              {/* Bundled group box */}
              <rect x="35" y="54" width={safeK * 44 + 18} height="66" rx="14" fill="rgba(245,158,11,0.16)" stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="6 3" />
              <text x={35 + (safeK * 44 + 18) / 2} y="47" textAnchor="middle" fontSize="10" fontWeight="900" fill="#d97706">
                بسته واحد ({safeK}! جایگشت درونی)
              </text>
              {Array.from({ length: safeK }, (_, i) => (
                <g key={`b-${i}`}>
                  <circle cx={65 + i * 44} cy="87" r="16" fill="#f59e0b" />
                  <text x={65 + i * 44} y="92" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fff">
                    A{i + 1}
                  </text>
                </g>
              ))}

              {/* Remaining items */}
              {Array.from({ length: n - safeK }, (_, i) => {
                const bx = 35 + safeK * 44 + 44 + i * 42;
                return (
                  <g key={`o-${i}`}>
                    <circle cx={Math.min(435, bx)} cy="87" r="15" fill="#0284c7" />
                    <text x={Math.min(435, bx)} y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">
                      B{i + 1}
                    </text>
                  </g>
                );
              })}

              <text x="230" y="150" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0369a1">
                تعداد کل اشیای بیرونی = ({n} − {safeK}) + 1 = {bundleOuter} شیء ← {bundleOuter}! حالت
              </text>
              <text x="230" y="182" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#059669">
                کل حالات کنار هم = {bundleOuter}! × {safeK}! = {bundleTotal.toLocaleString('en-US')}
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
            پارامترهای جایگشت
          </div>
          <SliderControl label="تعداد کل اشیای متمایز" symbol="n" value={n} min={3} max={8} step={1} accentClass="text-sky-600" onChange={setN} />
          {mode === 'perm' ? (
            <SliderControl label="تعداد جایگاه‌های مرتب" symbol="r" value={safeR} min={1} max={n} step={1} accentClass="text-indigo-600" onChange={setR} />
          ) : (
            <SliderControl label="تعداد اشیای داخل بسته" symbol="k" value={safeK} min={2} max={Math.max(2, n - 1)} step={1} accentClass="text-amber-600" onChange={setKBundle} />
          )}
        </div>
      }
      metrics={
        mode === 'perm' ? (
          <>
            <MetricCard label={`تبدیل P(${n}, ${safeR})`} value={pVal.toLocaleString('en-US')} color="sky" sublabel="انتخاب با اهمیت ترتیب" />
            <MetricCard label={`کل جایگشت‌ها (${n}!)`} value={fact(n).toLocaleString('en-US')} color="indigo" sublabel={`(n−r)! = ${fact(n - safeR)}`} />
          </>
        ) : (
          <>
            <MetricCard label="حالات کنار هم بودن" value={bundleTotal.toLocaleString('en-US')} color="amber" sublabel={`${bundleOuter}! × ${safeK}!`} />
            <MetricCard label="کل جایگشت بدون شرط" value={fact(n).toLocaleString('en-US')} color="sky" sublabel={safeK === 2 ? `کنار هم نباشند: ${notTogether}` : `${n}!`} />
          </>
        )
      }
      formula={
        <LiveFormulaCard
          formulaTex={
            mode === 'perm'
              ? 'P(n, r) = \\frac{n!}{(n - r)!}'
              : 'N_{\\text{کنار هم}} = (n - k + 1)! \\times k!'
          }
          substitutedTex={
            mode === 'perm'
              ? `P(${n}, ${safeR}) = \\frac{${n}!}{${n - safeR}!} = ${pVal}`
              : `N = (${n} - ${safeK} + 1)! \\times ${safeK}! = ${bundleOuter}! \\times ${safeK}! = ${bundleTotal}`
          }
          symbols={[
            { symbol: 'n!', meaning: 'فاکتوریل $n$ (تعداد کل جایگشت‌های $n$ شیء)' },
            { symbol: 'P(n, r)', meaning: 'تعداد جایگشت‌های $r$تایی از $n$ شیء متمایز' },
            { symbol: 'k!', meaning: 'تعداد جایگشت‌های درونی اعضای داخل بسته' },
          ]}
          insight="هرگاه شرط «کنار هم باشند» داشتیم، بسته را یک شیء فرض می‌کنیم و **حتماً** در جایگشت داخلی اعضای بسته ($k!$) ضرب می‌کنیم!"
        />
      }
    />
  );
};

/* =========================================================
   LAB 6-3: Pascal's Triangle & Combination Chooser
   ========================================================= */
export const Lab6_3: React.FC = () => {
  const [n, setN] = useState(6);
  const [r, setR] = useState(2);

  const safeR = Math.min(r, n);
  const val = nCr(n, safeR);
  const symR = n - safeR;
  const pLeft = n > 0 && safeR > 0 ? nCr(n - 1, safeR - 1) : 0;
  const pRight = n > 0 && safeR < n ? nCr(n - 1, safeR) : 0;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-sky-50/40 dark:from-slate-900 dark:to-slate-950 space-y-2">
          <div className="text-center text-xs font-extrabold text-slate-600 dark:text-slate-300">
            مثلث تعاملی خیام–پاسکال (روی هر عدد کلیک کنید تا اتحاد پاسکال را ببینید!)
          </div>
          <svg viewBox="0 0 460 250" className="w-full h-auto max-h-[265px]">
            {Array.from({ length: 8 }, (_, row) => {
              const y = 26 + row * 30;
              return (
                <g key={row}>
                  <text x="16" y={y + 4} fontSize="10" fontWeight="800" className="fill-slate-400">
                    n={row}
                  </text>
                  {Array.from({ length: row + 1 }, (__, col) => {
                    const x = 240 + (col - row / 2) * 48;
                    const cVal = nCr(row, col);
                    const isSelected = row === n && col === safeR;
                    const isParent = row === n - 1 && (col === safeR - 1 || col === safeR);
                    const isTwin = row === n && col === symR && col !== safeR;

                    const fill = isSelected
                      ? '#0284c7'
                      : isParent
                      ? '#f59e0b'
                      : isTwin
                      ? '#10b981'
                      : 'rgba(148,163,184,0.16)';
                    const txtFill = isSelected || isParent || isTwin ? '#ffffff' : '#334155';

                    return (
                      <g
                        key={`${row}-${col}`}
                        onClick={() => {
                          setN(row);
                          setR(col);
                        }}
                        style={{ cursor: 'pointer' }}
                      >
                        <rect x={x - 19} y={y - 12} width="38" height="24" rx="8" fill={fill} stroke={isSelected ? '#0369a1' : 'transparent'} strokeWidth="2" />
                        <text
                          x={x}
                          y={y + 4}
                          textAnchor="middle"
                          fontSize="11.5"
                          fontWeight="900"
                          fill={txtFill}
                          className={!isSelected && !isParent && !isTwin ? 'dark:fill-slate-200' : ''}
                        >
                          {cVal}
                        </text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
            انتخاب بدون ترتیب C(n, r)
          </div>
          <SliderControl label="تعداد کل اشیا (سطر مثلث)" symbol="n" value={n} min={0} max={7} step={1} accentClass="text-sky-600" onChange={setN} />
          <SliderControl label="تعداد انتخابی (ستون)" symbol="r" value={safeR} min={0} max={n} step={1} accentClass="text-emerald-600" onChange={setR} />
          <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1 bg-slate-50 dark:bg-slate-800/70 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
            <div><span className="inline-block w-2.5 h-2.5 rounded-full bg-sky-600 ml-1.5" /> سلول انتخابی: C({n}, {safeR}) = {val}</div>
            <div><span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-500 ml-1.5" /> دو والد بالایی (اتحاد پاسکال): {pLeft} + {pRight} = {val}</div>
            <div><span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 ml-1.5" /> قرینه در همان سطر: C({n}, {symR}) = {val}</div>
          </div>
        </div>
      }
      metrics={
        <>
          <MetricCard label={`ترکیب C(${n}, ${safeR})`} value={String(val)} color="sky" sublabel={`برابر قرینه‌اش C(${n}, ${symR})`} />
          <MetricCard label={`مجموع سطر ${n}ام (2ⁿ)`} value={String(Math.pow(2, n))} color="emerald" sublabel="تعداد کل زیرمجموعه‌ها" />
        </>
      }
      formula={
        <LiveFormulaCard
          formulaTex="\binom{n}{r} = \frac{n!}{r!(n-r)!}, \qquad \binom{n-1}{r-1} + \binom{n-1}{r} = \binom{n}{r}"
          substitutedTex={`\\binom{${n}}{${safeR}} = \\frac{${n}!}{${safeR}!\\,${n - safeR}!} = ${val}${n > 0 && safeR > 0 && safeR < n ? `, \\qquad ${pLeft} + ${pRight} = ${val}` : ''}`}
          symbols={[
            { symbol: '\\binom{n}{r}', meaning: 'تعداد زیرمجموعه‌های $r$ عضوی بدون اهمیت ترتیب' },
            { symbol: '\\binom{n}{n-r}', meaning: 'ترکیب متقارن (دقیقاً هم‌مقدار با $\\binom{n}{r}$)' },
            { symbol: '2^n', meaning: 'مجموع تمام اعداد سطر $n$ام مثلث خیام–پاسکال' },
          ]}
          insight="هر عدد نارنجی‌رنگ در مثلث خیام–پاسکال، دو والدِ عدد آبی پایینِ خود است؛ این اثبات بصری اتحاد $\binom{n-1}{r-1} + \binom{n-1}{r} = \binom{n}{r}$ است!"
        />
      }
    />
  );
};
