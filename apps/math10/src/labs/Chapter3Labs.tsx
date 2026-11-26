import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
  formatNum,
} from '../components/LabUI';

/* =========================================================
   LAB 3-1: Power, Scientific Notation & Radical Bounds Visualizer
   ========================================================= */
export const Lab3_1: React.FC = () => {
  const [mode, setMode] = useState<'bounds' | 'sci'>('bounds');
  const [radicand, setRadicand] = useState(40);
  const [rootN, setRootN] = useState(3);

  const [mantissa, setMantissa] = useState(6.02);
  const [exp10, setExp10] = useState(4);

  const rootVal =
    radicand >= 0
      ? Math.pow(radicand, 1 / rootN)
      : rootN % 2 === 1
      ? -Math.pow(Math.abs(radicand), 1 / rootN)
      : NaN;
  const kLow = isFinite(rootVal) ? Math.floor(rootVal) : 0;
  const kHigh = kLow + 1;
  const powLow = Math.pow(kLow, rootN);
  const powHigh = Math.pow(kHigh, rootN);

  const fracPos = isFinite(rootVal) ? rootVal - kLow : 0.5;
  const mapAxis = (v: number) => 65 + ((v - (kLow - 1)) / 3) * 330;

  const fullSciVal = mantissa * Math.pow(10, exp10);

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'bounds', label: 'تقریب رادیکال روی محور' },
                { value: 'sci', label: 'نماد علمی (a × 10ⁿ)' },
              ]}
            />
          </div>

          {mode === 'bounds' ? (
            <svg viewBox="0 0 460 215" className="w-full h-auto max-h-[235px]">
              {!isFinite(rootVal) ? (
                <text x="230" y="110" textAnchor="middle" fontSize="14" fontWeight="900" fill="#ef4444">
                  فرجه زوج ({rootN}) برای عدد منفی ({radicand}) ریشه حقیقی ندارد!
                </text>
              ) : (
                <g>
                  <text x="230" y="28" textAnchor="middle" fontSize="12" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                    جایگاه تقریبی ریشه {rootN}ام عدد {radicand} بین دو عدد صحیح متوالی
                  </text>

                  {/* Highlight segment [kLow, kHigh] */}
                  <rect x={mapAxis(kLow)} y="102" width={mapAxis(kHigh) - mapAxis(kLow)} height="16" rx="8" fill="rgba(124,58,237,0.22)" />

                  {/* Main Axis */}
                  <line x1="35" y1="110" x2="425" y2="110" stroke="#64748b" strokeWidth="2.5" />
                  {[kLow - 1, kLow, kHigh, kHigh + 1].map((tick) => {
                    const tx = mapAxis(tick);
                    return (
                      <g key={tick}>
                        <line x1={tx} y1="100" x2={tx} y2="120" stroke="#475569" strokeWidth="2" />
                        <text x={tx} y="140" textAnchor="middle" fontSize="13" fontWeight="900" className="fill-slate-800 dark:fill-white">
                          {tick}
                        </text>
                        <text x={tx} y="158" textAnchor="middle" fontSize="10" fill="#7c3aed">
                          ({tick}^{rootN} = {Math.pow(tick, rootN)})
                        </text>
                      </g>
                    );
                  })}

                  {/* Exact point marker */}
                  <line x1={mapAxis(kLow + fracPos)} y1="54" x2={mapAxis(kLow + fracPos)} y2="110" stroke="#e11d48" strokeWidth="2.5" strokeDasharray="4 3" />
                  <circle cx={mapAxis(kLow + fracPos)} cy="110" r="7" fill="#e11d48" stroke="#fff" strokeWidth="2" />
                  <rect x={mapAxis(kLow + fracPos) - 52} y="42" width="104" height="24" rx="8" fill="#e11d48" />
                  <text x={mapAxis(kLow + fracPos)} y="58" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#fff">
                    ≈ {rootVal.toFixed(2)}
                  </text>

                  <text x="230" y="192" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#059669">
                    {powLow} ≤ {radicand} &lt; {powHigh}  ⇒  {kLow} ≤ ⁿ√a &lt; {kHigh}
                  </text>
                </g>
              )}
            </svg>
          ) : (
            <svg viewBox="0 0 460 215" className="w-full h-auto max-h-[235px]">
              <text x="230" y="34" textAnchor="middle" fontSize="13" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                نمایش استاندارد نماد علمی و جابه‌جایی ممیز
              </text>
              <rect x="40" y="56" width="380" height="58" rx="14" fill="rgba(124,58,237,0.12)" stroke="#7c3aed" strokeWidth="2" />
              <text x="230" y="92" textAnchor="middle" fontSize="22" fontWeight="900" fill="#6d28d9">
                {mantissa.toFixed(2)} × 10^{exp10}
              </text>

              <rect x="40" y="132" width="380" height="56" rx="14" fill="rgba(16,185,129,0.12)" stroke="#10b981" strokeWidth="2" />
              <text x="230" y="153" textAnchor="middle" fontSize="11" fontWeight="700" fill="#047857">مقدار عددی اعشاری:</text>
              <text x="230" y="176" textAnchor="middle" fontSize="15" fontWeight="900" className="fill-slate-800 dark:fill-white">
                {exp10 >= 0
                  ? Math.round(fullSciVal).toLocaleString('en-US')
                  : fullSciVal.toFixed(Math.min(8, Math.abs(exp10) + 2))}
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        <div className="space-y-4">
          {mode === 'bounds' ? (
            <>
              <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
                پارامترهای ریشه و تقریب
              </div>
              <SliderControl label="عدد زیر رادیکال" symbol="a" value={radicand} min={-64} max={150} step={1} accentClass="text-violet-600" onChange={setRadicand} />
              <SliderControl label="فرجه رادیکال" symbol="n" value={rootN} min={2} max={4} step={1} accentClass="text-rose-600" onChange={setRootN} />
            </>
          ) : (
            <>
              <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
                تنظیم نماد علمی استاندارد
              </div>
              <SliderControl label="ضریب علمی (1 ≤ a < 10)" symbol="a" value={mantissa} min={1} max={9.9} step={0.1} accentClass="text-violet-600" onChange={setMantissa} />
              <SliderControl label="توان ۱۰" symbol="n" value={exp10} min={-5} max={7} step={1} accentClass="text-emerald-600" onChange={setExp10} />
            </>
          )}
        </div>
      }
      metrics={
        mode === 'bounds' ? (
          <>
            <MetricCard label="مقدار تقریبی ریشه" value={isFinite(rootVal) ? rootVal.toFixed(3) : 'ناموجود'} color="rose" sublabel={`فرجه ${rootN}`} />
            <MetricCard label="بازه دو صحیح متوالی" value={isFinite(rootVal) ? `[${kLow}, ${kHigh}]` : '—'} color="violet" sublabel="کران پایین و بالا" />
          </>
        ) : (
          <>
            <MetricCard label="مرتبه بزرگی" value={`10^${exp10}`} color="violet" sublabel={exp10 >= 0 ? 'عدد بزرگ (ممیز به راست)' : 'عدد کوچک (ممیز به چپ)'} />
            <MetricCard label="شرط استاندارد" value="1 ≤ |a| < 10" color="emerald" sublabel={`a = ${mantissa.toFixed(2)} معتبر است`} />
          </>
        )
      }
      formula={
        <LiveFormulaCard
          formulaTex={mode === 'bounds' ? 'k^n \\le a < (k+1)^n \\iff k \\le \\sqrt[n]{a} < k+1' : 'x = a \\times 10^n \\qquad (1 \\le |a| < 10, \\; n \\in \\mathbb{Z})'}
          substitutedTex={
            mode === 'bounds'
              ? isFinite(rootVal)
                ? `${kLow} \\le \\sqrt[${rootN}]{${radicand}} < ${kHigh} \\qquad (\\approx ${rootVal.toFixed(3)})`
                : `\\sqrt[${rootN}]{${radicand}} \\notin \\mathbb{R}`
              : `x = ${mantissa.toFixed(2)} \\times 10^{${exp10}}`
          }
          symbols={
            mode === 'bounds'
              ? [
                  { symbol: 'a', meaning: 'عدد زیر رادیکال' },
                  { symbol: 'n', meaning: 'فرجه رادیکال ($2, 3, 4$)' },
                  { symbol: 'k', meaning: 'بزرگ‌ترین عدد صحیح کمتر یا مساوی $\\sqrt[n]{a}$' },
                ]
              : [
                  { symbol: 'a', meaning: 'ضریب اعشاری استاندارد بین $1$ و $10$' },
                  { symbol: 'n', meaning: 'توان صحیح پایه ۱۰ (تعداد حرکت ممیز)' },
                ]
          }
          insight={
            mode === 'bounds'
              ? 'در فرجه فرد (مثل $n = 3$) حتی اعداد منفی هم ریشه حقیقی یکتا دارند؛ اما با فرجه زوج ($n = 2, 4$) عدد منفی ریشه حقیقی ندارد!'
              : 'مثال کتاب (عدد آووگادرو $6.022 \\times 10^{23}$): نماد علمی مقایسه و ضرب اعداد بسیار بزرگ و بسیار کوچک را فوق‌العاده آسان می‌کند.'
          }
        />
      }
    />
  );
};

/* =========================================================
   LAB 3-2: n-th Root Graph & Even/Odd Parity Explorer
   ========================================================= */
export const Lab3_2: React.FC = () => {
  const [n, setN] = useState(2);
  const [a, setA] = useState(4);
  const [testX, setTestX] = useState(-3);

  const isEven = n % 2 === 0;
  const roots: number[] =
    isEven
      ? a > 0
        ? [-Math.pow(a, 1 / n), Math.pow(a, 1 / n)]
        : a === 0
        ? [0]
        : []
      : [Math.sign(a) * Math.pow(Math.abs(a), 1 / n)];

  // Plot y = x^n for x in [-2.6, 2.6], y in [-16, 16]
  const mapX = (x: number) => 230 + (x / 2.8) * 185;
  const mapY = (y: number) => 122 - (y / 17) * 98;

  const pts = Array.from({ length: 105 }, (_, i) => {
    const x = -2.6 + (i / 104) * 5.2;
    const y = Math.pow(x, n);
    if (Math.abs(y) > 17) return null;
    return `${mapX(x).toFixed(1)},${mapY(y).toFixed(1)}`;
  })
    .filter(Boolean)
    .join(' ');

  const simplifyRes = isEven ? Math.abs(testX) : testX;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={String(n)}
              onChange={(v) => setN(Number(v))}
              options={[
                { value: '2', label: 'فرجه زوج n = 2' },
                { value: '3', label: 'فرجه فرد n = 3' },
                { value: '4', label: 'فرجه زوج n = 4' },
                { value: '5', label: 'فرجه فرد n = 5' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 235" className="w-full h-auto max-h-[250px]">
            {/* Axes */}
            <line x1="35" y1="122" x2="428" y2="122" stroke="#64748b" strokeWidth="1.8" />
            <line x1="230" y1="222" x2="230" y2="18" stroke="#64748b" strokeWidth="1.8" />
            <text x="433" y="126" fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">x</text>
            <text x="230" y="12" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">y = x^{n}</text>

            {/* Curve y = x^n */}
            <polyline fill="none" stroke="#7c3aed" strokeWidth="3" points={pts} />

            {/* Horizontal line y = a */}
            <line x1="40" y1={mapY(a)} x2="420" y2={mapY(a)} stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="6 3" />
            <text x="415" y={mapY(a) - 6} textAnchor="end" fontSize="11" fontWeight="900" fill="#d97706">
              y = {a}
            </text>

            {/* Intersection dots */}
            {roots.map((r, i) => (
              <g key={i}>
                <line x1={mapX(r)} y1={mapY(a)} x2={mapX(r)} y2="122" stroke="#10b981" strokeWidth="2" strokeDasharray="3 3" />
                <circle cx={mapX(r)} cy={mapY(a)} r="6.5" fill="#10b981" stroke="#fff" strokeWidth="2" />
                <text x={mapX(r)} y="138" textAnchor="middle" fontSize="11" fontWeight="900" fill="#059669">
                  {r.toFixed(2)}
                </text>
              </g>
            ))}

            {roots.length === 0 && (
              <text x="230" y="42" textAnchor="middle" fontSize="12" fontWeight="900" fill="#ef4444">
                خط y = {a} منحنی زوج y = x^{n} را قطع نمی‌کند ← بدون ریشه حقیقی!
              </text>
            )}
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
            حل معادله xⁿ = a و آزمون قدرمطلق
          </div>
          <SliderControl label="مقدار عدد a" symbol="a" value={a} min={-12} max={12} step={1} accentClass="text-amber-600" onChange={setA} />
          <SliderControl label="مقدار آزمون برای ⁿ√(xⁿ)" symbol="x" value={testX} min={-8} max={8} step={1} accentClass="text-violet-600" onChange={setTestX} />
        </div>
      }
      metrics={
        <>
          <MetricCard
            label="تعداد ریشه‌های حقیقی xⁿ = a"
            value={String(roots.length)}
            color={roots.length === 0 ? 'rose' : 'emerald'}
            sublabel={roots.length === 2 ? 'دو ریشه قرینه (±)' : roots.length === 1 ? 'یک ریشه یکتا' : 'ریشه حقیقی ندارد'}
          />
          <MetricCard
            label={`حاصل ⁿ√((${testX})ⁿ)`}
            value={String(simplifyRes)}
            color="violet"
            sublabel={isEven ? `فرجه زوج ← |${testX}| = ${simplifyRes}` : `فرجه فرد ← خود ${testX}`}
          />
        </>
      }
      formula={
        <LiveFormulaCard
          formulaTex={isEven ? '\\sqrt[2k]{x^{2k}} = |x|' : '\\sqrt[2k+1]{x^{2k+1}} = x'}
          substitutedTex={`\\sqrt[${n}]{(${testX})^{${n}}} = ${isEven ? `|${testX}| = ${Math.abs(testX)}` : `${testX}`}`}
          symbols={[
            { symbol: 'n', meaning: `فرجه رادیکال (${isEven ? 'زوج' : 'فرد'})` },
            { symbol: '|x|', meaning: 'قدرمطلق $x$ (الزامی برای فرجه‌های زوج)' },
            { symbol: 'x^n = a', meaning: 'تعداد نقاط برخورد منحنی $y=x^n$ با خط افقی $y=a$' },
          ]}
          insight="نگاه به نمودار $y = x^n$ همه‌چیز را شفاف می‌کند: در فرجه زوج نمودار Uشکل و بالای محور $x$هاست، پس با $y < 0$ برخورد ندارد و با $y > 0$ دو برخورد متقارن دارد!"
        />
      }
    />
  );
};

/* =========================================================
   LAB 3-3: Rational Exponent Curve & Converter
   ========================================================= */
export const Lab3_3: React.FC = () => {
  const [base, setBase] = useState(8);
  const [m, setM] = useState(2);
  const [n, setN] = useState(3);

  const val = Math.pow(base, m / n);
  const rootFirst = Math.pow(base, 1 / n);

  const mapX = (x: number) => 50 + (x / 16) * 370;
  const maxY = Math.max(16, Math.min(80, Math.ceil(val * 1.25)));
  const mapY = (y: number) => 195 - (Math.min(y, maxY) / maxY) * 160;

  const curvePts = Array.from({ length: 80 }, (_, i) => {
    const x = 0.25 + (i / 79) * 15.75;
    const y = Math.pow(x, m / n);
    if (!isFinite(y) || y > maxY) return null;
    return `${mapX(x).toFixed(1)},${mapY(y).toFixed(1)}`;
  })
    .filter(Boolean)
    .join(' ');

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex flex-wrap justify-center gap-1.5">
            {[
              { label: '8^(2/3) = 4', a: 8, m: 2, n: 3 },
              { label: '16^(3/4) = 8', a: 16, m: 3, n: 4 },
              { label: '9^(3/2) = 27', a: 9, m: 3, n: 2 },
              { label: '4^(-1/2) = 0.5', a: 4, m: -1, n: 2 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setBase(p.a);
                  setM(p.m);
                  setN(p.n);
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-bold bg-white dark:bg-slate-800 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
            <line x1="50" y1="195" x2="432" y2="195" stroke="#64748b" strokeWidth="2" />
            <line x1="50" y1="205" x2="50" y2="20" stroke="#64748b" strokeWidth="2" />
            <text x="436" y="199" fontSize="11" fontWeight="900" className="fill-slate-600 dark:fill-slate-300">x</text>
            <text x="50" y="14" textAnchor="middle" fontSize="11" fontWeight="900" className="fill-slate-600 dark:fill-slate-300">
              y = x^({m}/{n})
            </text>

            {/* Reference y = x line */}
            <line x1={mapX(0)} y1={mapY(0)} x2={mapX(Math.min(16, maxY))} y2={mapY(Math.min(16, maxY))} stroke="#94a3b8" strokeDasharray="4 4" strokeWidth="1.5" />

            {/* Power Curve */}
            <polyline fill="none" stroke="#7c3aed" strokeWidth="3" points={curvePts} />

            {/* Highlighted Point */}
            {val <= maxY && (
              <g>
                <line x1={mapX(base)} y1="195" x2={mapX(base)} y2={mapY(val)} stroke="#10b981" strokeDasharray="4 3" strokeWidth="2" />
                <line x1="50" y1={mapY(val)} x2={mapX(base)} y2={mapY(val)} stroke="#10b981" strokeDasharray="4 3" strokeWidth="2" />
                <circle cx={mapX(base)} cy={mapY(val)} r="6.5" fill="#10b981" stroke="#fff" strokeWidth="2" />
                <text x={Math.min(395, mapX(base) + 8)} y={Math.max(36, mapY(val) - 8)} fontSize="11" fontWeight="900" fill="#059669">
                  ({base}, {formatNum(val, 2)})
                </text>
              </g>
            )}

            {[4, 8, 12, 16].map((tx) => (
              <text key={tx} x={mapX(tx)} y="212" textAnchor="middle" fontSize="10" className="fill-slate-500">{tx}</text>
            ))}
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
            پارامترهای توان گویا (پایه مثبت a &gt; 0)
          </div>
          <SliderControl label="پایه مثبت" symbol="a" value={base} min={1} max={16} step={1} accentClass="text-violet-600" onChange={setBase} />
          <SliderControl label="صورت توان" symbol="m" value={m} min={-2} max={4} step={1} accentClass="text-emerald-600" onChange={setM} />
          <SliderControl label="مخرج توان (فرجه)" symbol="n" value={n} min={2} max={5} step={1} accentClass="text-amber-600" onChange={setN} />
        </div>
      }
      metrics={
        <>
          <MetricCard label={`مقدار دقیق ${base}^(${m}/${n})`} value={formatNum(val, 3)} color="emerald" sublabel="نتیجه نهایی" />
          <MetricCard label={`ابتدا ریشه ${n}ام`} value={formatNum(rootFirst, 3)} color="violet" sublabel={`سپس به توان ${m}`} />
        </>
      }
      formula={
        <LiveFormulaCard
          formulaTex="a^{\frac{m}{n}} = \sqrt[n]{a^m} = \left(\sqrt[n]{a}\right)^m \qquad (a > 0)"
          substitutedTex={`${base}^{\\frac{${m}}{${n}}} = \\left(\\sqrt[${n}]{${base}}\\right)^{${m}} \\approx (${rootFirst.toFixed(2)})^{${m}} = ${formatNum(val, 3)}`}
          symbols={[
            { symbol: 'a', meaning: 'پایه حقیقی مثبت ($a > 0$)' },
            { symbol: 'm', meaning: 'صورت کسر (توان پایه)' },
            { symbol: 'n', meaning: 'مخرج کسر (فرجه رادیکال)' },
          ]}
          insight="برای محاسبه ذهنی بدون ماشین‌حساب، همیشه ابتدا **ریشه $n$ام** بگیرید تا عدد کوچک شود و سپس به توان $m$ برسانید!"
        />
      }
    />
  );
};

/* =========================================================
   LAB 3-4: Algebraic Identities Geometry & Rationalizer
   ========================================================= */
export const Lab3_4: React.FC = () => {
  const [mode, setMode] = useState<'area' | 'cube' | 'rat'>('area');
  const [a, setA] = useState(5);
  const [b, setB] = useState(3);
  const [ratDeg, setRatDeg] = useState<'2' | '3'>('2');

  const total = a + b;
  const sScale = 165 / Math.max(total, 1);
  const aPx = a * sScale;
  const bPx = b * sScale;

  const cubeSum = Math.pow(a + b, 3);
  const sumOfCubes = Math.pow(a, 3) + Math.pow(b, 3);

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'area', label: 'هندسه (a+b)²' },
                { value: 'cube', label: 'مکعب و چاق و لاغر' },
                { value: 'rat', label: 'گویاساز مخرج' },
              ]}
            />
          </div>

          {mode === 'area' && (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              <text x="230" y="20" textAnchor="middle" fontSize="12" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                اثبات هندسی اتحاد مربع مجموع: (a + b)² = a² + 2ab + b²
              </text>
              <g transform="translate(145, 34)">
                {/* a^2 */}
                <rect x="0" y="0" width={aPx} height={aPx} fill="#6366f1" opacity="0.82" stroke="#fff" strokeWidth="2" />
                <text x={aPx / 2} y={aPx / 2 + 5} textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff">
                  a² = {a * a}
                </text>
                {/* ab top-right */}
                <rect x={aPx} y="0" width={bPx} height={aPx} fill="#10b981" opacity="0.82" stroke="#fff" strokeWidth="2" />
                <text x={aPx + bPx / 2} y={aPx / 2 + 5} textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#fff">
                  ab={a * b}
                </text>
                {/* ab bottom-left */}
                <rect x="0" y={aPx} width={aPx} height={bPx} fill="#10b981" opacity="0.82" stroke="#fff" strokeWidth="2" />
                <text x={aPx / 2} y={aPx + bPx / 2 + 5} textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#fff">
                  ab={a * b}
                </text>
                {/* b^2 */}
                <rect x={aPx} y={aPx} width={bPx} height={bPx} fill="#f59e0b" opacity="0.88" stroke="#fff" strokeWidth="2" />
                <text x={aPx + bPx / 2} y={aPx + bPx / 2 + 5} textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">
                  b²={b * b}
                </text>

                {/* Dimension labels */}
                <text x={aPx / 2} y="-6" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f46e5">a = {a}</text>
                <text x={aPx + bPx / 2} y="-6" textAnchor="middle" fontSize="11" fontWeight="800" fill="#d97706">b = {b}</text>
                <text x="-10" y={aPx / 2 + 4} textAnchor="end" fontSize="11" fontWeight="800" fill="#4f46e5">a</text>
                <text x="-10" y={aPx + bPx / 2 + 4} textAnchor="end" fontSize="11" fontWeight="800" fill="#d97706">b</text>
              </g>
            </svg>
          )}

          {mode === 'cube' && (
            <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
              <text x="230" y="24" textAnchor="middle" fontSize="12" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                مقایسه (a + b)³ با a³ + b³ (تله بزرگ: برابر نیستند!)
              </text>
              <rect x="40" y="46" width="380" height="44" rx="10" fill="#6366f1" opacity="0.88" />
              <text x="230" y="73" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff">
                (a + b)³ = ({a} + {b})³ = {cubeSum}
              </text>

              <rect x="40" y="106" width={Math.max(120, (sumOfCubes / cubeSum) * 380)} height="40" rx="10" fill="#10b981" opacity="0.88" />
              <text x="54" y="131" fontSize="12" fontWeight="900" fill="#fff">
                a³ + b³ = {a ** 3} + {b ** 3} = {sumOfCubes}
              </text>

              <rect x={40 + (sumOfCubes / cubeSum) * 380} y="106" width={Math.max(40, ((cubeSum - sumOfCubes) / cubeSum) * 380)} height="40" rx="10" fill="#f59e0b" opacity="0.88" />
              <text x="412" y="131" textAnchor="end" fontSize="11.5" fontWeight="900" fill="#fff">
                3ab(a+b) = {cubeSum - sumOfCubes}
              </text>

              <rect x="40" y="164" width="380" height="40" rx="10" fill="rgba(124,58,237,0.12)" stroke="#7c3aed" />
              <text x="230" y="189" textAnchor="middle" fontSize="12" fontWeight="900" fill="#6d28d9">
                چاق و لاغر: a³ + b³ = ({a + b}) × ({a * a - a * b + b * b}) = {sumOfCubes}
              </text>
            </svg>
          )}

          {mode === 'rat' && (
            <div className="p-4 space-y-3 text-center">
              <div className="flex justify-center">
                <SegmentedButtons
                  value={ratDeg}
                  onChange={setRatDeg}
                  options={[
                    { value: '2', label: 'مزدوج فرجه ۲ (√a − √b)' },
                    { value: '3', label: 'چاق و لاغر فرجه ۳ (∛a − ∛b)' },
                  ]}
                />
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-violet-200 dark:border-violet-800 p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-8">
                {a === b ? (
                  <span className="text-rose-600 font-bold">مقدار a و b برابرند و مخرج صفر می‌شود! یکی از اسلایدرها را تغییر دهید.</span>
                ) : ratDeg === '2' ? (
                  <span>
                    صورت و مخرج را در مزدوج <strong>√{a} + √{b}</strong> ضرب می‌کنیم تا مخرج از رادیکال خارج شده و برابر <strong>{a} − {b} = {a - b}</strong> شود!
                  </span>
                ) : (
                  <span>
                    صورت و مخرج را در پرانتز چاق <strong>∛{a * a} + ∛{a * b} + ∛{b * b}</strong> ضرب می‌کنیم تا مخرج دقیقاً برابر <strong>{a} − {b} = {a - b}</strong> شود!
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
            مقادیر عددی a و b برای بررسی اتحادها
          </div>
          <SliderControl label="مقدار a" symbol="a" value={a} min={1} max={8} step={1} accentClass="text-indigo-600" onChange={setA} />
          <SliderControl label="مقدار b" symbol="b" value={b} min={1} max={8} step={1} accentClass="text-amber-600" onChange={setB} />
        </div>
      }
      metrics={
        <>
          <MetricCard label="(a + b)²" value={String(total * total)} color="indigo" sublabel={`${a * a} + 2(${a * b}) + ${b * b}`} />
          <MetricCard label="a³ − b³" value={String(a ** 3 - b ** 3)} color="violet" sublabel={`(${a - b}) × (${a * a + a * b + b * b})`} />
        </>
      }
      formula={
        <LiveFormulaCard
          formulaTex={
            mode === 'area'
              ? '(a + b)^2 = a^2 + 2ab + b^2'
              : mode === 'cube'
              ? 'a^3 + b^3 = (a + b)(a^2 - ab + b^2)'
              : ratDeg === '2'
              ? '\\frac{1}{\\sqrt{a} - \\sqrt{b}} = \\frac{\\sqrt{a} + \\sqrt{b}}{a - b}'
              : '\\frac{1}{\\sqrt[3]{a} - \\sqrt[3]{b}} = \\frac{\\sqrt[3]{a^2} + \\sqrt[3]{ab} + \\sqrt[3]{b^2}}{a - b}'
          }
          substitutedTex={
            mode === 'area'
              ? `(${a} + ${b})^2 = ${a * a} + ${2 * a * b} + ${b * b} = ${total * total}`
              : mode === 'cube'
              ? `${a}^3 + ${b}^3 = (${a + b})(${a * a - a * b + b * b}) = ${sumOfCubes}`
              : a === b
              ? '\\text{مخرج صفر است (} a = b \\text{)}'
              : ratDeg === '2'
              ? `\\frac{1}{\\sqrt{${a}} - \\sqrt{${b}}} = \\frac{\\sqrt{${a}} + \\sqrt{${b}}}{${a - b}}`
              : `\\frac{1}{\\sqrt[3]{${a}} - \\sqrt[3]{${b}}} = \\frac{\\sqrt[3]{${a * a}} + \\sqrt[3]{${a * b}} + \\sqrt[3]{${b * b}}}{${a - b}}`
          }
          symbols={[
            { symbol: 'a, b', meaning: 'دو جمله دلخواه در اتحاد یا زیر رادیکال' },
            { symbol: 'a^2 - ab + b^2', meaning: 'پرانتز چاق در اتحاد مجموع مکعبات (بدون ضریب ۲)' },
            { symbol: '\\sqrt{a} + \\sqrt{b}', meaning: 'مزدوج عبارت $\\sqrt{a} - \\sqrt{b}$' },
          ]}
          insight="اختلاف $(a+b)^3$ و $a^3+b^3$ دقیقاً برابر $3ab(a+b)$ است؛ هیچ‌گاه توان ۳ را روی جمع پخش نکنید!"
        />
      }
    />
  );
};
