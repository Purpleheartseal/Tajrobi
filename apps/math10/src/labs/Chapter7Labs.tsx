import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
} from '../components/LabUI';

function comb(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  let num = 1;
  let den = 1;
  for (let i = 1; i <= r; i++) {
    num *= n - i + 1;
    den *= i;
  }
  return Math.round(num / den);
}

/* =========================================================
   LAB 7-1: Interactive Dice Sample Space & Urn Probability Simulator
   ========================================================= */
export const Lab7_1: React.FC = () => {
  const [mode, setMode] = useState<'dice' | 'urn'>('dice');
  const [eventType, setEventType] = useState<'sum' | 'bothEven' | 'double' | 'atLeastOne6'>('sum');
  const [targetSum, setTargetSum] = useState(7);
  const [simTrials, setSimTrials] = useState(0);
  const [simHits, setSimHits] = useState(0);

  const [redCount, setRedCount] = useState(4);
  const [blueCount, setBlueCount] = useState(3);

  const isHit = (d1: number, d2: number): boolean => {
    if (eventType === 'sum') return d1 + d2 === targetSum;
    if (eventType === 'bothEven') return d1 % 2 === 0 && d2 % 2 === 0;
    if (eventType === 'double') return d1 === d2;
    return d1 === 6 || d2 === 6;
  };

  let favorable = 0;
  for (let i = 1; i <= 6; i++) {
    for (let j = 1; j <= 6; j++) {
      if (isHit(i, j)) favorable++;
    }
  }
  const probDice = favorable / 36;

  const runSim = (count: number) => {
    let hits = 0;
    for (let t = 0; t < count; t++) {
      const d1 = 1 + Math.floor(Math.random() * 6);
      const d2 = 1 + Math.floor(Math.random() * 6);
      if (isHit(d1, d2)) hits++;
    }
    setSimTrials((p) => p + count);
    setSimHits((p) => p + hits);
  };

  const resetSim = () => {
    setSimTrials(0);
    setSimHits(0);
  };

  const totBalls = redCount + blueCount;
  const urnTotal = comb(totBalls, 2);
  const urnTwoRed = comb(redCount, 2);
  const urnTwoBlue = comb(blueCount, 2);
  const urnMixed = redCount * blueCount;
  const probTwoRed = urnTotal > 0 ? urnTwoRed / urnTotal : 0;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-indigo-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={(v) => {
                setMode(v);
                resetSim();
              }}
              options={[
                { value: 'dice', label: 'فضای نمونه ۳۶تایی دو تاس' },
                { value: 'urn', label: 'انتخاب ۲ مهره از کیسه' },
              ]}
            />
          </div>

          {mode === 'dice' ? (
            <svg viewBox="0 0 460 250" className="w-full h-auto max-h-[265px]">
              <text x="230" y="18" textAnchor="middle" fontSize="11.5" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                جدول فضای نمونه پرتاب دو تاس: {favorable} حالت مطلوب از ۳۶ حالت هم‌شانس
              </text>
              {[1, 2, 3, 4, 5, 6].map((col) => (
                <text key={`hc-${col}`} x={115 + (col - 1) * 46} y="38" textAnchor="middle" fontSize="11" fontWeight="900" fill="#4f46e5">
                  تاس ۲ = {col}
                </text>
              ))}
              {[1, 2, 3, 4, 5, 6].map((row) => (
                <g key={`r-${row}`}>
                  <text x="68" y={58 + (row - 1) * 32} textAnchor="end" fontSize="11" fontWeight="900" fill="#4f46e5">
                    تاس ۱ = {row}
                  </text>
                  {[1, 2, 3, 4, 5, 6].map((col) => {
                    const hit = isHit(row, col);
                    const x = 94 + (col - 1) * 46;
                    const y = 44 + (row - 1) * 32;
                    return (
                      <g key={`${row}-${col}`}>
                        <rect
                          x={x}
                          y={y}
                          width="42"
                          height="27"
                          rx="6"
                          fill={hit ? '#4f46e5' : 'rgba(148,163,184,0.14)'}
                          stroke={hit ? '#3730a3' : '#cbd5e1'}
                          strokeWidth="1.2"
                        />
                        <text
                          x={x + 21}
                          y={y + 17}
                          textAnchor="middle"
                          fontSize="10.5"
                          fontWeight="800"
                          fill={hit ? '#ffffff' : '#475569'}
                          className={!hit ? 'dark:fill-slate-300' : ''}
                        >
                          ({row},{col})
                        </text>
                      </g>
                    );
                  })}
                </g>
              ))}
            </svg>
          ) : (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              <text x="230" y="24" textAnchor="middle" fontSize="12" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                کیسه شامل {redCount} مهره قرمز و {blueCount} مهره آبی (کل: {totBalls} مهره)
              </text>
              <rect x="75" y="42" width="310" height="96" rx="20" fill="rgba(99,102,241,0.08)" stroke="#6366f1" strokeWidth="2.5" />
              {Array.from({ length: redCount }, (_, i) => (
                <circle key={`red-${i}`} cx={108 + (i % 5) * 34} cy={72 + Math.floor(i / 5) * 34} r="13" fill="#e11d48" stroke="#fff" strokeWidth="2" />
              ))}
              {Array.from({ length: blueCount }, (_, i) => (
                <circle key={`blue-${i}`} cx={275 + (i % 3) * 34} cy={72 + Math.floor(i / 3) * 34} r="13" fill="#0284c7" stroke="#fff" strokeWidth="2" />
              ))}

              {/* Probability distribution bars */}
              <text x="230" y="162" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#e11d48">
                هر دو قرمز: {urnTwoRed}/{urnTotal} ({(probTwoRed * 100).toFixed(1)}%)
              </text>
              <text x="230" y="185" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#7c3aed">
                یک قرمز و یک آبی: {urnMixed}/{urnTotal} ({((urnMixed / urnTotal) * 100).toFixed(1)}%)
              </text>
              <text x="230" y="208" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#0284c7">
                هر دو آبی: {urnTwoBlue}/{urnTotal} ({((urnTwoBlue / urnTotal) * 100).toFixed(1)}%)
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        <div className="space-y-4">
          {mode === 'dice' ? (
            <>
              <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
                انتخاب پیشامد و شبیه‌سازی تصادفی
              </div>
              <SegmentedButtons
                value={eventType}
                onChange={(v) => {
                  setEventType(v);
                  resetSim();
                }}
                options={[
                  { value: 'sum', label: 'مجموع = k' },
                  { value: 'bothEven', label: 'هر دو زوج' },
                  { value: 'double', label: 'جفت (برابر)' },
                  { value: 'atLeastOne6', label: 'حداقل یک ۶' },
                ]}
              />
              {eventType === 'sum' && (
                <SliderControl
                  label="مجموع دو تاس"
                  symbol="k"
                  value={targetSum}
                  min={2}
                  max={12}
                  step={1}
                  accentClass="text-indigo-600"
                  onChange={(v) => {
                    setTargetSum(v);
                    resetSim();
                  }}
                />
              )}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => runSim(100)}
                  className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                >
                  شبیه‌سازی +۱۰۰ پرتاب تصادفی
                </button>
                {simTrials > 0 && (
                  <button
                    type="button"
                    onClick={resetSim}
                    className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold cursor-pointer"
                  >
                    صفر کردن
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
                تعداد مهره‌های داخل کیسه
              </div>
              <SliderControl label="مهره‌های قرمز" symbol="R" value={redCount} min={2} max={8} step={1} accentClass="text-rose-600" onChange={setRedCount} />
              <SliderControl label="مهره‌های آبی" symbol="B" value={blueCount} min={2} max={6} step={1} accentClass="text-sky-600" onChange={setBlueCount} />
            </>
          )}
        </div>
      }
      metrics={
        mode === 'dice' ? (
          <>
            <MetricCard label="احتمال نظری P(A)" value={`${favorable}/36`} color="indigo" sublabel={`≈ ${(probDice * 100).toFixed(1)}%`} />
            <MetricCard
              label="فراوانی نسبی آزمایش"
              value={simTrials > 0 ? `${((simHits / simTrials) * 100).toFixed(1)}%` : '—'}
              color="emerald"
              sublabel={simTrials > 0 ? `${simHits} رخداد در ${simTrials} پرتاب` : 'دکمه شبیه‌سازی را بزنید'}
            />
          </>
        ) : (
          <>
            <MetricCard label="فضای نمونه C(N, 2)" value={String(urnTotal)} color="indigo" sublabel={`C(${totBalls}, 2)`} />
            <MetricCard label="احتمال هر دو قرمز" value={`${urnTwoRed}/${urnTotal}`} color="rose" sublabel={`≈ ${(probTwoRed * 100).toFixed(1)}%`} />
          </>
        )
      }
      formula={
        <LiveFormulaCard
          formulaTex={
            mode === 'dice'
              ? 'P(A) = \\frac{n(A)}{n(S)}, \\qquad P(A\') = 1 - P(A)'
              : 'P(\\text{هر دو قرمز}) = \\frac{\\binom{R}{2}}{\\binom{R+B}{2}}'
          }
          substitutedTex={
            mode === 'dice'
              ? `P(A) = \\frac{${favorable}}{36} \\approx ${probDice.toFixed(3)}, \\qquad P(A') = \\frac{${36 - favorable}}{36}`
              : `P = \\frac{\\binom{${redCount}}{2}}{\\binom{${totBalls}}{2}} = \\frac{${urnTwoRed}}{${urnTotal}} \\approx ${probTwoRed.toFixed(3)}`
          }
          symbols={[
            { symbol: 'n(A)', meaning: 'تعداد برآمدهای مطلوب (سلول‌های رنگ‌شده)' },
            { symbol: 'n(S)', meaning: 'تعداد کل اعضای فضای نمونه هم‌شانس' },
            { symbol: "P(A')", meaning: 'احتمال پیشامد متمم (رخ ندادن $A$)' },
          ]}
          insight="با چند بار کلیک روی «شبیه‌سازی +۱۰۰ پرتاب»، قانون اعداد بزرگ را زنده ببینید: هرچه تعداد پرتاب‌ها بیشتر شود، فراوانی نسبی آزمایشی به احتمال نظری دقیق نزدیک‌تر می‌شود!"
        />
      }
    />
  );
};

/* =========================================================
   LAB 7-2: Stratified Sampling & Sampling-Error Simulator
   ========================================================= */
export const Lab7_2: React.FC = () => {
  const [n1, setN1] = useState(300);
  const [n2, setN2] = useState(200);
  const [n3, setN3] = useState(100);
  const [sampleSize, setSampleSize] = useState(60);
  const [biased, setBiased] = useState(false);
  const [seed, setSeed] = useState(1);

  const N = n1 + n2 + n3;
  const q1 = Math.round((n1 / N) * sampleSize);
  const q2 = Math.round((n2 / N) * sampleSize);
  const q3 = Math.max(0, sampleSize - q1 - q2);

  // True trait proportions per stratum: 20%, 40%, 60%
  const pTrue = (n1 * 0.2 + n2 * 0.4 + n3 * 0.6) / N;

  // Deterministic pseudo-random sample estimate per seed
  const hash = (i: number) => {
    const x = Math.sin(seed * 9301 + i * 49297) * 10000;
    return x - Math.floor(x);
  };

  let hits = 0;
  for (let i = 0; i < sampleSize; i++) {
    const u = hash(i);
    if (biased) {
      // Biased: samples exclusively from Stratum 3 (60% trait rate!)
      if (u < 0.6) hits++;
    } else {
      const rate = i < q1 ? 0.2 : i < q1 + q2 ? 0.4 : 0.6;
      if (u < rate) hits++;
    }
  }
  const pHat = hits / sampleSize;
  const errPct = Math.abs(pHat - pTrue) * 100;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-indigo-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={biased ? 'bias' : 'strat'}
              onChange={(v) => setBiased(v === 'bias')}
              options={[
                { value: 'strat', label: 'نمونه‌گیری طبقه‌ای متناسب (درست)' },
                { value: 'bias', label: 'نمونه‌گیری جانبدارانه (سوگیرانه!)' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
            <text x="230" y="22" textAnchor="middle" fontSize="12" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
              مقایسه ساختار جامعه (N = {N}) و سهم نمونه (n = {sampleSize})
            </text>

            {/* Population stacked bar */}
            <text x="35" y="54" fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">جامعه کل (N):</text>
            <rect x="35" y="62" width={(n1 / N) * 390} height="34" rx="6" fill="#0284c7" />
            <rect x={35 + (n1 / N) * 390} y="62" width={(n2 / N) * 390} height="34" rx="6" fill="#7c3aed" />
            <rect x={35 + ((n1 + n2) / N) * 390} y="62" width={(n3 / N) * 390} height="34" rx="6" fill="#f59e0b" />

            <text x={35 + ((n1 / N) * 390) / 2} y="83" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#fff">طبقه ۱ ({n1})</text>
            <text x={35 + (n1 / N) * 390 + ((n2 / N) * 390) / 2} y="83" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#fff">طبقه ۲ ({n2})</text>
            <text x={35 + ((n1 + n2) / N) * 390 + ((n3 / N) * 390) / 2} y="83" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#fff">۳ ({n3})</text>

            {/* Sample bar */}
            <text x="35" y="124" fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">سهم نمونه (n):</text>
            {biased ? (
              <>
                <rect x="35" y="132" width="390" height="34" rx="6" fill="#e11d48" />
                <text x="230" y="153" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#fff">
                  همه {sampleSize} نفر فقط از طبقه ۳ انتخاب شدند ← سوگیری شدید!
                </text>
              </>
            ) : (
              <>
                <rect x="35" y="132" width={(q1 / sampleSize) * 390} height="34" rx="6" fill="#0284c7" />
                <rect x={35 + (q1 / sampleSize) * 390} y="132" width={(q2 / sampleSize) * 390} height="34" rx="6" fill="#7c3aed" />
                <rect x={35 + ((q1 + q2) / sampleSize) * 390} y="132" width={(q3 / sampleSize) * 390} height="34" rx="6" fill="#f59e0b" />
                <text x={35 + ((q1 / sampleSize) * 390) / 2} y="153" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#fff">{q1} نفر</text>
                <text x={35 + (q1 / sampleSize) * 390 + ((q2 / sampleSize) * 390) / 2} y="153" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#fff">{q2} نفر</text>
                <text x={35 + ((q1 + q2) / sampleSize) * 390 + ((q3 / sampleSize) * 390) / 2} y="153" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#fff">{q3}</text>
              </>
            )}

            {/* Estimate comparison */}
            <rect x="35" y="182" width="390" height="28" rx="8" fill={biased ? 'rgba(225,29,72,0.12)' : 'rgba(16,185,129,0.12)'} />
            <text x="230" y="200" textAnchor="middle" fontSize="11.5" fontWeight="900" fill={biased ? '#be123c' : '#047857'}>
              نسبت واقعی جامعه: {(pTrue * 100).toFixed(1)}%   |   برآورد نمونه: {(pHat * 100).toFixed(1)}%   (خطا: {errPct.toFixed(1)}%)
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
            اندازه طبقات جامعه و اندازه نمونه
          </div>
          <SliderControl label="جمعیت طبقه اول" symbol="N_1" value={n1} min={100} max={500} step={50} accentClass="text-sky-600" onChange={setN1} />
          <SliderControl label="جمعیت طبقه دوم" symbol="N_2" value={n2} min={100} max={500} step={50} accentClass="text-violet-600" onChange={setN2} />
          <SliderControl label="جمعیت طبقه سوم" symbol="N_3" value={n3} min={50} max={300} step={50} accentClass="text-amber-600" onChange={setN3} />
          <SliderControl label="اندازه کل نمونه" symbol="n" value={sampleSize} min={20} max={180} step={10} accentClass="text-emerald-600" onChange={setSampleSize} />
          <button
            type="button"
            onClick={() => setSeed((s) => s + 1)}
            className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
          >
            اجرای مجدد نمونه‌گیری تصادفی (نمونه #{seed})
          </button>
        </div>
      }
      metrics={
        <>
          <MetricCard label="سهم طبقات در نمونه" value={biased ? `0 / 0 / ${sampleSize}` : `${q1} / ${q2} / ${q3}`} color="indigo" sublabel="طبقه ۱ / طبقه ۲ / طبقه ۳" />
          <MetricCard label="خطای برآورد نمونه" value={`${errPct.toFixed(1)}%`} color={biased ? 'rose' : 'emerald'} sublabel={biased ? 'خطای ناشی از سوگیری!' : 'خطای طبیعی نمونه‌گیری'} />
        </>
      }
      formula={
        <LiveFormulaCard
          formulaTex="n_i = \frac{N_i}{N} \times n, \qquad \hat{p} = \frac{k}{n}"
          substitutedTex={`n_1 = \\frac{${n1}}{${N}} \\times ${sampleSize} \\approx ${q1}, \\quad n_2 \\approx ${q2}, \\quad n_3 \\approx ${q3}`}
          symbols={[
            { symbol: 'N, N_i', meaning: 'اندازه کل جامعه و اندازه هر طبقه' },
            { symbol: 'n, n_i', meaning: 'اندازه کل نمونه و سهم متناسب هر طبقه' },
            { symbol: '\\hat{p}', meaning: 'نسبت برآوردشده از نمونه' },
          ]}
          insight="اندازه نمونه را تا $180$ بالا ببرید: در حالت طبقه‌ای خطا کوچک‌تر می‌شود، اما در حالت جانبدارانه (سوگیرانه) حتی افزایش اندازه نمونه هم خطا را از بین نمی‌برد!"
        />
      }
    />
  );
};

/* =========================================================
   LAB 7-3: Interactive Variable-Type Classifier & Frequency Chart
   ========================================================= */
type VarType = 'quant_cont' | 'quant_disc' | 'qual_nom' | 'qual_ord';

const VAR_ITEMS: { name: string; sample: string; type: VarType; reason: string }[] = [
  { name: 'قد دانش‌آموزان (سانتی‌متر)', sample: '172.4 cm', type: 'quant_cont', reason: 'قابل اندازه‌گیری در یک بازه پیوسته (هر عدد اعشاری بین دو مقدار ممکن است).' },
  { name: 'تعداد فرزندان خانواده', sample: '0, 1, 2, 3', type: 'quant_disc', reason: 'عددی و شمارشی است؛ نمی‌تواند ۲.۴ فرزند باشد!' },
  { name: 'گروه خونی افراد', sample: 'A, B, AB, O', type: 'qual_nom', reason: 'صفت غیرعددی بدون ترتیب طبیعی بین گروه‌ها.' },
  { name: 'مقام در مسابقه ورزشی', sample: 'اول، دوم، سوم', type: 'qual_ord', reason: 'دارای ترتیب طبیعی است ولی فاصله عددی قابل اندازه‌گیری نیست.' },
  { name: 'شماره کد ملی', sample: '0012345678', type: 'qual_nom', reason: 'تله معروف! اگرچه رقم است اما فقط برچسب شناسایی است و میانگین آن بی‌معناست.' },
  { name: 'میزان بارندگی سالانه (mm)', sample: '248.6 mm', type: 'quant_cont', reason: 'با ابزار اندازه‌گیری می‌شود و هر مقدار حقیقی نامنفی می‌تواند بگیرد.' },
  { name: 'میزان رضایت از خدمات', sample: 'کم، متوسط، زیاد', type: 'qual_ord', reason: 'کیفی است و بین سطوح آن ترتیب طبیعی وجود دارد.' },
  { name: 'تعداد مسافران یک قطار', sample: '340 نفر', type: 'quant_disc', reason: 'با شمارش به دست می‌آید و مقادیر جداجدا دارد.' },
];

const VAR_LABELS: Record<VarType, string> = {
  quant_cont: 'کمّی پیوسته',
  quant_disc: 'کمّی گسسته',
  qual_nom: 'کیفی اسمی',
  qual_ord: 'کیفی ترتیبی',
};

export const Lab7_3: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const [guess, setGuess] = useState<VarType | null>(null);
  const [score, setScore] = useState(0);
  const [chartType, setChartType] = useState<'bar' | 'hist'>('bar');

  const item = VAR_ITEMS[idx];
  const isRight = guess === item.type;

  const handlePick = (t: VarType) => {
    if (guess === null && t === item.type) {
      setScore((s) => s + 1);
    }
    setGuess(t);
  };

  const nextItem = () => {
    setIdx((i) => (i + 1) % VAR_ITEMS.length);
    setGuess(null);
  };

  const barData = [
    { label: 'O', val: 14, col: '#0284c7' },
    { label: 'A', val: 11, col: '#7c3aed' },
    { label: 'B', val: 9, col: '#10b981' },
    { label: 'AB', val: 6, col: '#f59e0b' },
  ];
  const histData = [
    { range: '150-160', val: 5 },
    { range: '160-170', val: 14 },
    { range: '170-180', val: 16 },
    { range: '180-190', val: 5 },
  ];

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-indigo-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={chartType}
              onChange={setChartType}
              options={[
                { value: 'bar', label: 'نمودار میله‌ای (کیفی / گسسته)' },
                { value: 'hist', label: 'بافت‌نگار پیوسته (Histogram)' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
            <text x="230" y="22" textAnchor="middle" fontSize="11.5" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
              {chartType === 'bar'
                ? 'نمودار ستونی با فاصله بین میله‌ها — مناسب گروه خونی (کیفی اسمی)'
                : 'بافت‌نگار بدون فاصله بین ستون‌ها — مناسب قد دانش‌آموزان (کمّی پیوسته)'}
            </text>

            <line x1="55" y1="184" x2="420" y2="184" stroke="#64748b" strokeWidth="2" />
            <line x1="55" y1="188" x2="55" y2="38" stroke="#64748b" strokeWidth="2" />

            {chartType === 'bar'
              ? barData.map((d, i) => {
                  const h = (d.val / 18) * 130;
                  const x = 90 + i * 82;
                  return (
                    <g key={d.label}>
                      <rect x={x} y={184 - h} width="46" height={h} rx="6" fill={d.col} opacity="0.88" />
                      <text x={x + 23} y={184 - h - 6} textAnchor="middle" fontSize="11" fontWeight="900" fill={d.col}>{d.val}</text>
                      <text x={x + 23} y="203" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">{d.label}</text>
                    </g>
                  );
                })
              : histData.map((d, i) => {
                  const h = (d.val / 18) * 130;
                  const x = 85 + i * 76;
                  return (
                    <g key={d.range}>
                      <rect x={x} y={184 - h} width="76" height={h} fill="#4f46e5" opacity="0.8" stroke="#ffffff" strokeWidth="2" />
                      <text x={x + 38} y={184 - h - 6} textAnchor="middle" fontSize="11" fontWeight="900" fill="#4f46e5">{d.val}</text>
                      <text x={x + 38} y="203" textAnchor="middle" fontSize="10" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">{d.range}</text>
                    </g>
                  );
                })}
          </svg>
        </div>
      }
      controls={
        <div className="space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
            <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              آزمون تشخیص نوع متغیر ({idx + 1} از {VAR_ITEMS.length})
            </span>
            <button
              type="button"
              onClick={nextItem}
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              متغیر بعدی ←
            </button>
          </div>

          <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 p-3 space-y-1">
            <div className="text-sm font-black text-indigo-900 dark:text-indigo-100">{item.name}</div>
            <div className="text-xs text-slate-600 dark:text-slate-300">نمونه مقدار: <span dir="ltr" className="font-mono font-bold">{item.sample}</span></div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(['quant_cont', 'quant_disc', 'qual_nom', 'qual_ord'] as VarType[]).map((t) => {
              const picked = guess === t;
              const right = t === item.type;
              let cls = 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400';
              if (guess !== null) {
                if (right) cls = 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-200';
                else if (picked) cls = 'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-800 dark:text-rose-200';
              }
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => handlePick(t)}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer transition-all ${cls}`}
                >
                  {VAR_LABELS[t]}
                </button>
              );
            })}
          </div>

          {guess !== null && (
            <div className={`text-xs rounded-xl p-2.5 leading-6 ${isRight ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200' : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200'}`}>
              <strong>{isRight ? 'درست!' : `پاسخ درست: ${VAR_LABELS[item.type]}`}</strong> — {item.reason}
            </div>
          )}
        </div>
      }
      metrics={
        <>
          <MetricCard label="امتیاز تشخیص صحیح" value={`${score} / ${VAR_ITEMS.length}`} color="emerald" sublabel="تمرین مثال‌های کتاب" />
          <MetricCard label="کل فراوانی نمودار" value="40" color="indigo" sublabel="∑ fᵢ = 40 (مجموع فراوانی‌ها)" />
        </>
      }
      formula={
        <LiveFormulaCard
          formulaTex="r_i = \frac{f_i}{n}, \qquad \sum_{i=1}^{k} r_i = 1"
          substitutedTex="\text{فراوانی نسبی بزرگ‌ترین دسته} = \frac{16}{40} = 0.40 = 40\%"
          symbols={[
            { symbol: 'f_i', meaning: 'فراوانی (تعداد تکرار) دسته یا بازه $i$ام' },
            { symbol: 'r_i', meaning: 'فراوانی نسبی دسته $i$ام (بین $0$ و $1$)' },
            { symbol: 'n', meaning: 'تعداد کل داده‌ها ($n = \\sum f_i$)' },
          ]}
          insight="تفاوت کلیدی دو نمودار بالا: در **بافت‌نگار** (متغیر پیوسته) ستون‌ها به هم چسبیده‌اند چون بین بازه‌ها شکافی وجود ندارد، اما در نمودار میله‌ای (کیفی یا گسسته) بین ستون‌ها فاصله می‌گذاریم!"
        />
      }
    />
  );
};
