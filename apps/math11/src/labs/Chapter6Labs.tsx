import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
  fmtNum,
} from '../components/LabUI';

/* =========================================================
   LAB 6-1: Left/Right Limit Zoom Microscope
   ========================================================= */
export const Lab6_1: React.FC = () => {
  const [caseType, setCaseType] = useState<'hole' | 'jump' | 'smooth'>('hole');
  const [delta, setDelta] = useState(0.5);

  // Target point a = 2
  const a = 2;
  const evalF = (x: number) => {
    if (caseType === 'smooth') return 0.5 * x + 2;
    if (caseType === 'hole') return Math.abs(x - a) < 1e-6 ? 5 : 0.5 * x + 2; // limit = 3, f(2) = 5
    return x < a ? 0.5 * x + 1 : 0.5 * x + 3; // left = 2, right = 4
  };

  const xLeft = a - delta;
  const xRight = a + delta;
  const yLeft = evalF(xLeft);
  const yRight = evalF(xRight);
  const limLeft = caseType === 'jump' ? 2 : 3;
  const limRight = caseType === 'jump' ? 4 : 3;
  const fAtA = caseType === 'hole' ? 5 : caseType === 'jump' ? 4 : 3;
  const limitExists = limLeft === limRight;

  const mapX = (x: number) => 60 + (x / 5) * 350; // x in [0, 5]
  const mapY = (y: number) => 245 - (y / 6) * 210; // y in [0, 6]

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-sky-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={caseType}
              onChange={setCaseType}
              options={[
                { value: 'hole', label: 'حفره (حد موجود است)' },
                { value: 'jump', label: 'پرش (حد وجود ندارد)' },
                { value: 'smooth', label: 'پیوسته' },
              ]}
            />
          </div>
          <svg viewBox="0 0 460 270" className="w-full h-auto max-h-[280px]">
            <rect x="14" y="8" width="432" height="254" rx="12" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1.2" />
            {/* Axes */}
            <line x1="35" y1={mapY(0)} x2="435" y2={mapY(0)} stroke="#94a3b8" strokeWidth="1.4" />
            <line x1={mapX(0)} y1="18" x2={mapX(0)} y2="255" stroke="#94a3b8" strokeWidth="1.4" />
            {/* Vertical guide x = 2 */}
            <line x1={mapX(a)} y1="18" x2={mapX(a)} y2={mapY(0)} stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="4 4" />
            <text x={mapX(a)} y={mapY(0) + 15} textAnchor="middle" fontSize="11" className="fill-slate-600 dark:fill-slate-300 font-mono font-bold">
              x = 2
            </text>

            {/* Left branch */}
            <line x1={mapX(0)} y1={mapY(evalF(0))} x2={mapX(a)} y2={mapY(limLeft)} stroke="#0284c7" strokeWidth="2.8" />
            {/* Right branch */}
            <line x1={mapX(a)} y1={mapY(limRight)} x2={mapX(4.8)} y2={mapY(evalF(4.8))} stroke="#7c3aed" strokeWidth="2.8" />

            {/* Endpoints at x = 2 */}
            {caseType === 'hole' && (
              <>
                <circle cx={mapX(a)} cy={mapY(3)} r="5.5" fill="#fff" stroke="#0284c7" strokeWidth="2.2" />
                <circle cx={mapX(a)} cy={mapY(5)} r="5.5" fill="#e11d48" />
                <text x={mapX(a) + 10} y={mapY(5) + 4} fontSize="11" className="fill-rose-600 font-mono font-bold">f(2) = 5</text>
              </>
            )}
            {caseType === 'jump' && (
              <>
                <circle cx={mapX(a)} cy={mapY(2)} r="5.5" fill="#fff" stroke="#0284c7" strokeWidth="2.2" />
                <circle cx={mapX(a)} cy={mapY(4)} r="5.5" fill="#7c3aed" />
              </>
            )}
            {caseType === 'smooth' && (
              <circle cx={mapX(a)} cy={mapY(3)} r="5.5" fill="#10b981" />
            )}

            {/* Approaching probes */}
            <circle cx={mapX(xLeft)} cy={mapY(yLeft)} r="5" fill="#0ea5e9" stroke="#fff" strokeWidth="1.5" />
            <circle cx={mapX(xRight)} cy={mapY(yRight)} r="5" fill="#8b5cf6" stroke="#fff" strokeWidth="1.5" />
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <SliderControl
            label="فاصله نزدیک شدن به $x=2$"
            symbol="\delta"
            value={delta}
            min={0.05}
            max={1.5}
            step={0.05}
            accentClass="text-sky-600"
            onChange={setDelta}
          />
          <div className="grid grid-cols-2 gap-2 text-xs font-mono" dir="ltr">
            <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 text-sky-800 dark:text-sky-200">
              x⁻ = {fmtNum(xLeft, 2)} → f = {fmtNum(yLeft, 2)}
            </div>
            <div className="p-2.5 rounded-xl bg-violet-50 dark:bg-violet-950/50 border border-violet-200 dark:border-violet-800 text-violet-800 dark:text-violet-200">
              x⁺ = {fmtNum(xRight, 2)} → f = {fmtNum(yRight, 2)}
            </div>
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="شرط لازم و کافی وجود حد در نقطه"
          formulaTex="\lim_{x \to a} f(x) = L \iff \lim_{x \to a^-} f(x) = \lim_{x \to a^+} f(x) = L"
          substitutedTex={
            limitExists
              ? `\\lim_{x \\to 2^-} f(x) = ${limLeft} = \\lim_{x \\to 2^+} f(x) \\implies \\lim_{x \\to 2} f(x) = ${limLeft}`
              : `\\lim_{x \\to 2^-} f(x) = ${limLeft} \\neq \\lim_{x \\to 2^+} f(x) = ${limRight} \\implies \\text{حد وجود ندارد}`
          }
          symbols={[
            { symbol: 'a^-', meaning: 'نزدیک شدن از سمت چپ ($x < a$)', unit: 'همسایگی چپ' },
            { symbol: 'a^+', meaning: 'نزدیک شدن از سمت راست ($x > a$)', unit: 'همسایگی راست' },
            { symbol: 'f(a)', meaning: 'مقدار خود نقطه (در وجود حد نقشی ندارد!)', unit: 'مقدار تابع' },
          ]}
          insight="در حالت حفره، مقدار $f(2)=5$ با حد برابر نیست ولی چون حد چپ و راست هر دو به $3$ میل می‌کنند، حد وجود دارد و برابر $3$ است."
        />
      }
      metrics={
        <>
          <MetricCard label="حد چپ (2⁻)" value={String(limLeft)} color="sky" />
          <MetricCard label="حد راست (2⁺)" value={String(limRight)} color="violet" />
          <MetricCard label="مقدار f(2)" value={String(fAtA)} color="rose" />
          <MetricCard label="حد کلی در x=2" value={limitExists ? String(limLeft) : 'موجود نیست'} color={limitExists ? 'emerald' : 'amber'} />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 6-2: 0/0 Indeterminacy & One-Sided Limits Explorer
   ========================================================= */
export const Lab6_2: React.FC = () => {
  const [kind, setKind] = useState<'factor' | 'radical' | 'abs'>('factor');
  const [a, setA] = useState(3);
  const [eps, setEps] = useState(0.2);

  // factor: (x^2 - a^2) / (x - a) -> 2a
  // radical: (sqrt(x) - sqrt(a)) / (x - a) -> 1/(2 sqrt(a))
  // abs: |x - a| / (x - a) -> +1 from right, -1 from left
  const xPos = a + eps;
  const xNeg = a - eps;

  const evalVal = (x: number) => {
    if (kind === 'factor') return (x * x - a * a) / (x - a);
    if (kind === 'radical') return (Math.sqrt(Math.max(0.01, x)) - Math.sqrt(a)) / (x - a);
    return Math.abs(x - a) / (x - a);
  };

  const exactLimit =
    kind === 'factor' ? 2 * a : kind === 'radical' ? 1 / (2 * Math.sqrt(a)) : NaN;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-indigo-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={kind}
              onChange={setKind}
              options={[
                { value: 'factor', label: 'تجزیه عامل صفر' },
                { value: 'radical', label: 'گویا کردن رادیکال' },
                { value: 'abs', label: 'حد قدر مطلق' },
              ]}
            />
          </div>
          <div className="rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <div className="text-center text-xs font-bold text-slate-500 dark:text-slate-400">
              جدول عددی نزدیک‌شدن به نقطه ابهام x = {a} (با فاصله ε = {fmtNum(eps, 2)})
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono" dir="ltr">
              <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800">
                <div className="text-slate-500">x = {fmtNum(xNeg, 2)} (چپ)</div>
                <div className="text-base font-bold text-sky-700 dark:text-sky-300 mt-1">{fmtNum(evalVal(xNeg), 3)}</div>
              </div>
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800">
                <div className="text-slate-500">x = {a} (مبهم)</div>
                <div className="text-base font-bold text-rose-600 dark:text-rose-400 mt-1">0 / 0</div>
              </div>
              <div className="p-3 rounded-xl bg-violet-50 dark:bg-violet-950/50 border border-violet-200 dark:border-violet-800">
                <div className="text-slate-500">x = {fmtNum(xPos, 2)} (راست)</div>
                <div className="text-base font-bold text-violet-700 dark:text-violet-300 mt-1">{fmtNum(evalVal(xPos), 3)}</div>
              </div>
            </div>
            <div className="text-center text-xs text-slate-600 dark:text-slate-300 leading-6">
              {kind === 'factor' && `با تجزیه صورت به (x-${a})(x+${a}) و حذف عامل صفر (x-${a})، عبارت به x + ${a} ساده می‌شود.`}
              {kind === 'radical' && `با ضرب صورت و مخرج در مزدوج رادیکالی، عامل صفر (x-${a}) حذف و حد برابر 1/(2√${a}) می‌شود.`}
              {kind === 'abs' && `عبارت |x-${a}|/(x-${a}) از سمت راست برابر +1 و از سمت چپ برابر -1 است؛ پس حد کلی وجود ندارد!`}
            </div>
          </div>
        </div>
      }
      controls={
        <div className="space-y-4">
          <SliderControl label="نقطه حدی" symbol="a" value={a} min={1} max={9} step={1} accentClass="text-indigo-600" onChange={setA} />
          <SliderControl label="فاصله تا نقطه حدی" symbol="\varepsilon" value={eps} min={0.01} max={0.5} step={0.01} accentClass="text-sky-600" onChange={setEps} />
        </div>
      }
      formula={
        kind === 'factor' ? (
          <LiveFormulaCard
            title="رفع ابهام 0/0 با تجزیه و حذف عامل صفر"
            formulaTex="\lim_{x \to a} \frac{x^2 - a^2}{x - a} = \lim_{x \to a} \frac{(x-a)(x+a)}{x-a} = 2a"
            substitutedTex={`\\lim_{x \\to ${a}} \\frac{x^2 - ${a * a}}{x - ${a}} = 2(${a}) = ${2 * a}`}
            symbols={[
              { symbol: 'x - a', meaning: 'عامل صفرکننده صورت و مخرج ($x\\neq a$)', unit: 'عامل' },
              { symbol: '2a', meaning: 'مقدار نهایی حد پس از رفع ابهام', unit: 'عدد' },
            ]}
            insight="چون در مفهوم حد همواره $x \neq a$ است، مجازیم عامل مشترک $(x-a)$ را از صورت و مخرج ساده کنیم."
          />
        ) : kind === 'radical' ? (
          <LiveFormulaCard
            title="رفع ابهام 0/0 با ضرب در مزدوج"
            formulaTex="\lim_{x \to a} \frac{\sqrt{x} - \sqrt{a}}{x - a} = \lim_{x \to a} \frac{1}{\sqrt{x} + \sqrt{a}} = \frac{1}{2\sqrt{a}}"
            substitutedTex={`\\lim_{x \\to ${a}} \\frac{\\sqrt{x} - \\sqrt{${a}}}{x - ${a}} = \\frac{1}{2\\sqrt{${a}}} \\approx ${fmtNum(exactLimit, 3)}`}
            symbols={[
              { symbol: '\\sqrt{x}+\\sqrt{a}', meaning: 'عبارت مزدوج برای حذف رادیکال صورت', unit: 'مزدوج' },
              { symbol: 'a > 0', meaning: 'مثبت بودن نقطه حدی زیر رادیکال', unit: 'شرط' },
            ]}
            insight="برای رفع ابهام رادیکال فرجه ۲، صورت و مخرج را در مزدوج ضرب می‌کنیم تا از اتحاد $(u-v)(u+v)=u^2-v^2$ استفاده شود."
          />
        ) : (
          <LiveFormulaCard
            title="حد یک‌طرفه تابع قدرمطلق (عامل صفر ریشه ساده)"
            formulaTex="\lim_{x \to a^+} \frac{|x-a|}{x-a} = +1, \qquad \lim_{x \to a^-} \frac{|x-a|}{x-a} = -1"
            substitutedTex={`\\lim_{x \\to ${a}} \\frac{|x-${a}|}{x-${a}} \\; \\text{وجود ندارد (حد چپ } -1 \\neq +1 \\text{ حد راست)}`}
            symbols={[
              { symbol: '|x-a|', meaning: 'برای $x>a$ برابر $+(x-a)$ و برای $x<a$ برابر $-(x-a)$', unit: 'علامت' },
            ]}
            insight="هرگاه نقطه حدی ریشه داخل قدرمطلق یا نقطه صحیح داخل براکت $[x]$ باشد، حتماً باید حد چپ و راست را جداگانه بررسی کنید."
          />
        )
      }
      metrics={
        <>
          <MetricCard label="نزدیک از چپ" value={fmtNum(evalVal(xNeg), 3)} color="sky" />
          <MetricCard label="نزدیک از راست" value={fmtNum(evalVal(xPos), 3)} color="violet" />
          <MetricCard label="مقدار دقیق حد" value={isNaN(exactLimit) ? 'موجود نیست' : fmtNum(exactLimit, 3)} color={isNaN(exactLimit) ? 'rose' : 'emerald'} />
          <MetricCard label="وضعیت ابهام" value="0 / 0" color="amber" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 6-3: Continuity Parameter Tuner
   ========================================================= */
export const Lab6_3: React.FC = () => {
  const [k, setK] = useState(1);
  // Piecewise at x = 2: for x < 2: x + 2 (left limit = 4); for x >= 2: k*x - 2 (right limit = 2k - 2)
  // Continuous iff 2k - 2 = 4 => k = 3
  const leftLim = 4;
  const rightLim = 2 * k - 2;
  const isCont = Math.abs(leftLim - rightLim) < 1e-6;

  const mapX = (x: number) => 60 + (x / 5) * 350;
  const mapY = (y: number) => 245 - ((y + 2) / 10) * 215; // y in [-2, 8]

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-2">
          <svg viewBox="0 0 460 270" className="w-full h-auto max-h-[280px]">
            <rect x="14" y="8" width="432" height="254" rx="12" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1.2" />
            <line x1="35" y1={mapY(0)} x2="435" y2={mapY(0)} stroke="#94a3b8" strokeWidth="1.3" />
            <line x1={mapX(0)} y1="18" x2={mapX(0)} y2="255" stroke="#94a3b8" strokeWidth="1.3" />
            <line x1={mapX(2)} y1="18" x2={mapX(2)} y2="255" stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="4 4" />

            {/* Left branch x + 2 on [0, 2) */}
            <line x1={mapX(0)} y1={mapY(2)} x2={mapX(2)} y2={mapY(4)} stroke="#0284c7" strokeWidth="3" />
            <circle cx={mapX(2)} cy={mapY(4)} r="5.5" fill={isCont ? '#10b981' : '#fff'} stroke="#0284c7" strokeWidth="2.2" />

            {/* Right branch kx - 2 on [2, 4.5] */}
            <line
              x1={mapX(2)}
              y1={mapY(rightLim)}
              x2={mapX(4.2)}
              y2={mapY(Math.min(8.2, Math.max(-2.2, k * 4.2 - 2)))}
              stroke={isCont ? '#10b981' : '#e11d48'}
              strokeWidth="3"
            />
            <circle cx={mapX(2)} cy={mapY(rightLim)} r="5.5" fill={isCont ? '#10b981' : '#e11d48'} />

            <text x="230" y="30" textAnchor="middle" fontSize="12.5" className={`font-bold ${isCont ? 'fill-emerald-600' : 'fill-rose-600'}`}>
              {isCont ? 'تابع در x = 2 پیوسته شد!' : 'ناپیوستگی پرشی در x = 2 — مقدار k را تنظیم کنید'}
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <SliderControl label="پارامتر ضابطه راست" symbol="k" value={k} min={1} max={5} step={0.5} accentClass="text-emerald-600" onChange={setK} />
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs leading-6 text-slate-600 dark:text-slate-300">
            برای پیوستگی تابع چندضابطه‌ای در نقطه مرزی x = 2، مقدار k را طوری تغییر دهید که دو شاخه دقیقاً در نقطه (2, 4) به هم برسند!
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="شرط پیوستگی تابع در نقطه مرزی"
          formulaTex="f(x) = \begin{cases} x + 2 & x < 2 \\ kx - 2 & x \ge 2 \end{cases}"
          substitutedTex={`\\lim_{x\\to 2^-} f(x) = 4, \\quad \\lim_{x\\to 2^+} f(x) = f(2) = 2(${fmtNum(k, 1)}) - 2 = ${fmtNum(rightLim, 1)}`}
          symbols={[
            { symbol: '\\lim_{x\\to 2^-}f(x)', meaning: 'حد چپ در نقطه مرزی', unit: '۴' },
            { symbol: '\\lim_{x\\to 2^+}f(x) = f(2)', meaning: 'حد راست و مقدار تابع در $x=2$', unit: '2k-2' },
          ]}
          insight="شرط پیوستگی در نقطه $x=a$: هم $f(a)$ تعریف‌شده باشد، هم حد چپ و راست برابر باشند و هم با $f(a)$ مساوی شوند ($2k-2=4 \Rightarrow k=3$)."
        />
      }
      metrics={
        <>
          <MetricCard label="حد چپ" value="4" color="sky" />
          <MetricCard label="حد راست و f(2)" value={fmtNum(rightLim, 1)} color={isCont ? 'emerald' : 'rose'} />
          <MetricCard label="اندازه پرش" value={fmtNum(Math.abs(rightLim - leftLim), 1)} color="amber" />
          <MetricCard label="وضعیت در x=2" value={isCont ? 'پیوسته ✓' : 'ناپیوسته ✗'} color={isCont ? 'emerald' : 'rose'} />
        </>
      }
    />
  );
};
