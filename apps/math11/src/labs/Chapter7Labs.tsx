import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  fmtNum,
} from '../components/LabUI';

/* =========================================================
   LAB 7-1: Conditional Probability & Independence Venn Lab
   ========================================================= */
export const Lab7_1: React.FC = () => {
  const [pA, setPA] = useState(0.5);
  const [pB, setPB] = useState(0.4);
  const [pInter, setPInter] = useState(0.2);

  const minInter = Math.max(0, Number((pA + pB - 1).toFixed(2)));
  const maxInter = Math.min(pA, pB);
  const safeInter = Math.min(maxInter, Math.max(minInter, pInter));

  const pAgivenB = pB > 0 ? safeInter / pB : 0;
  const pBgivenA = pA > 0 ? safeInter / pA : 0;
  const prod = pA * pB;
  const isIndependent = Math.abs(safeInter - prod) < 0.008;
  const pUnion = pA + pB - safeInter;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-indigo-50/40 dark:from-slate-900 dark:to-slate-950 space-y-2">
          <svg viewBox="0 0 460 250" className="w-full h-auto max-h-[265px]">
            <rect x="16" y="10" width="428" height="230" rx="14" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1.4" />
            <text x="34" y="34" fontSize="12" className="fill-slate-500 font-mono font-bold">S (P = 1)</text>
            {/* Circle A */}
            <circle cx="178" cy="130" r="78" fill="#06b6d4" fillOpacity="0.22" stroke="#0891b2" strokeWidth="2.4" />
            {/* Circle B */}
            <circle cx="282" cy="130" r="78" fill="#8b5cf6" fillOpacity="0.22" stroke="#7c3aed" strokeWidth="2.4" />

            <text x="132" y="124" textAnchor="middle" fontSize="13" className="fill-cyan-700 dark:fill-cyan-300 font-bold">A - B</text>
            <text x="132" y="144" textAnchor="middle" fontSize="12" className="fill-cyan-800 dark:fill-cyan-200 font-mono font-bold">
              {fmtNum(pA - safeInter, 2)}
            </text>

            <text x="230" y="122" textAnchor="middle" fontSize="12" className="fill-indigo-700 dark:fill-indigo-300 font-bold">A ∩ B</text>
            <text x="230" y="142" textAnchor="middle" fontSize="13" className="fill-indigo-900 dark:fill-indigo-100 font-mono font-bold">
              {fmtNum(safeInter, 2)}
            </text>

            <text x="328" y="124" textAnchor="middle" fontSize="13" className="fill-violet-700 dark:fill-violet-300 font-bold">B - A</text>
            <text x="328" y="144" textAnchor="middle" fontSize="12" className="fill-violet-800 dark:fill-violet-200 font-mono font-bold">
              {fmtNum(pB - safeInter, 2)}
            </text>

            <text x="415" y="225" textAnchor="end" fontSize="11.5" className="fill-slate-500 font-mono">
              بیرون: {fmtNum(Math.max(0, 1 - pUnion), 2)}
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <SliderControl label="احتمال پیشامد A" symbol="P(A)" value={pA} min={0.1} max={0.9} step={0.05} accentClass="text-cyan-600" onChange={setPA} />
          <SliderControl label="احتمال پیشامد B" symbol="P(B)" value={pB} min={0.1} max={0.9} step={0.05} accentClass="text-violet-600" onChange={setPB} />
          <SliderControl
            label="احتمال اشتراک دو پیشامد"
            symbol="P(A \cap B)"
            value={safeInter}
            min={minInter}
            max={Math.max(minInter + 0.01, maxInter)}
            step={0.01}
            accentClass="text-indigo-600"
            onChange={setPInter}
          />
          <button
            type="button"
            onClick={() => setPInter(Number((pA * pB).toFixed(2)))}
            className="w-full py-2 px-3 rounded-xl text-xs font-bold bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700 transition-colors cursor-pointer"
          >
            تنظیم دقیق روی حالت مستقل: P(A ∩ B) = P(A) · P(B)
          </button>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="احتمال شرطی و شرط استقلال دو پیشامد"
          formulaTex="P(A \mid B) = \frac{P(A \cap B)}{P(B)}, \qquad \text{مستقل} \iff P(A \cap B) = P(A) \cdot P(B)"
          substitutedTex={`P(A \\mid B) = \\frac{${fmtNum(safeInter, 2)}}{${fmtNum(pB, 2)}} = ${fmtNum(pAgivenB, 2)}, \\quad P(A)\\cdot P(B) = ${fmtNum(prod, 2)}`}
          symbols={[
            { symbol: 'P(A\\mid B)', meaning: 'احتمال رخ دادن A به شرط وقوع B (فضای نمونه به B کوچک می‌شود)', unit: '[0,1]' },
            { symbol: 'P(A\\cap B)', meaning: 'احتمال وقوع هم‌زمان A و B', unit: '[0,1]' },
          ]}
          insight={
            isIndependent
              ? 'دو پیشامد $A$ و $B$ **مستقل** هستند؛ دقت کنید که $P(A \\mid B) = P(A)$ شده است!'
              : 'دو پیشامد **وابسته** هستند، زیرا $P(A \\cap B) \\neq P(A)\\cdot P(B)$ است.'
          }
        />
      }
      metrics={
        <>
          <MetricCard label="احتمال شرطی P(A|B)" value={fmtNum(pAgivenB, 2)} color="indigo" />
          <MetricCard label="احتمال شرطی P(B|A)" value={fmtNum(pBgivenA, 2)} color="violet" />
          <MetricCard label="اجتماع P(A∪B)" value={fmtNum(pUnion, 2)} color="cyan" />
          <MetricCard label="وضعیت استقلال" value={isIndependent ? 'مستقل ✓' : 'وابسته'} color={isIndependent ? 'emerald' : 'amber'} />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 7-2: Descriptive Statistics, Box Plot, Variance & CV
   ========================================================= */
export const Lab7_2: React.FC = () => {
  const [scaleA, setScaleA] = useState(1);
  const [shiftB, setShiftB] = useState(0);
  const [outlier, setOutlier] = useState(16);

  const rawBase = [6, 8, 10, 12, 14, 16, outlier];
  const data = rawBase.map((x) => scaleA * x + shiftB).sort((u, v) => u - v);
  const n = data.length;
  const mean = data.reduce((acc, v) => acc + v, 0) / n;
  const variance = data.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / n;
  const sd = Math.sqrt(variance);
  const cv = mean !== 0 ? sd / Math.abs(mean) : 0;

  // For n = 7 sorted: Q1 = data[1], Q2 = data[3], Q3 = data[5]
  const minV = data[0];
  const q1 = data[1];
  const q2 = data[3];
  const q3 = data[5];
  const maxV = data[6];
  const iqr = q3 - q1;

  const spanMin = Math.min(0, minV - 2);
  const spanMax = Math.max(30, maxV + 2);
  const mapX = (v: number) => 40 + ((v - spanMin) / (spanMax - spanMin || 1)) * 380;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-amber-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[240px]">
            <rect x="14" y="8" width="432" height="209" rx="12" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1.2" />
            <text x="230" y="34" textAnchor="middle" fontSize="13" className="fill-slate-700 dark:fill-slate-200 font-bold">
              نمودار جعبه‌ای (Box Plot) و اثر تبدیل خطی y = ax + b
            </text>

            {/* Whiskers */}
            <line x1={mapX(minV)} y1="108" x2={mapX(q1)} y2="108" stroke="#475569" strokeWidth="2.4" />
            <line x1={mapX(q3)} y1="108" x2={mapX(maxV)} y2="108" stroke="#475569" strokeWidth="2.4" />
            <line x1={mapX(minV)} y1="90" x2={mapX(minV)} y2="126" stroke="#475569" strokeWidth="2.4" />
            <line x1={mapX(maxV)} y1="90" x2={mapX(maxV)} y2="126" stroke="#475569" strokeWidth="2.4" />

            {/* Box Q1 to Q3 */}
            <rect
              x={mapX(q1)}
              y="80"
              width={Math.max(4, mapX(q3) - mapX(q1))}
              height="56"
              rx="6"
              fill="#6366f1"
              fillOpacity="0.22"
              stroke="#4f46e5"
              strokeWidth="2.4"
            />
            {/* Median Q2 */}
            <line x1={mapX(q2)} y1="80" x2={mapX(q2)} y2="136" stroke="#e11d48" strokeWidth="3" />
            {/* Mean diamond */}
            <circle cx={mapX(mean)} cy="108" r="5" fill="#10b981" stroke="#fff" strokeWidth="1.5" />

            {/* Labels */}
            <text x={mapX(minV)} y="154" textAnchor="middle" fontSize="10" className="fill-slate-500 font-mono">min={fmtNum(minV, 1)}</text>
            <text x={mapX(q1)} y="70" textAnchor="middle" fontSize="10.5" className="fill-indigo-600 font-mono font-bold">Q₁={fmtNum(q1, 1)}</text>
            <text x={mapX(q2)} y="154" textAnchor="middle" fontSize="10.5" className="fill-rose-600 font-mono font-bold">Q₂={fmtNum(q2, 1)}</text>
            <text x={mapX(q3)} y="70" textAnchor="middle" fontSize="10.5" className="fill-indigo-600 font-mono font-bold">Q₃={fmtNum(q3, 1)}</text>
            <text x={mapX(maxV)} y="154" textAnchor="middle" fontSize="10" className="fill-slate-500 font-mono">max={fmtNum(maxV, 1)}</text>

            {/* Data dots */}
            {data.map((d, i) => (
              <circle key={i} cx={mapX(d)} cy="186" r="4" fill="#0284c7" />
            ))}
            <line x1="35" y1="186" x2="425" y2="186" stroke="#cbd5e1" strokeWidth="1.2" />
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <SliderControl label="ضریب مقیاس (تبدیل خطی)" symbol="a" value={scaleA} min={1} max={3} step={0.5} accentClass="text-indigo-600" onChange={setScaleA} />
          <SliderControl label="مقدار انتقال (جمع با داده‌ها)" symbol="b" value={shiftB} min={-4} max={10} step={1} accentClass="text-emerald-600" onChange={setShiftB} />
          <SliderControl label="تغییر بزرگ‌ترین داده (بررسی داده پرت)" symbol="x_7" value={outlier} min={16} max={36} step={2} accentClass="text-rose-600" onChange={setOutlier} />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="شاخص‌های پراکندگی و اثر تبدیل خطی y = ax + b"
          formulaTex="\sigma^2 = \frac{\sum (x_i - \bar{x})^2}{n}, \quad CV = \frac{\sigma}{\bar{x}}, \quad \sigma_y = |a|\sigma_x"
          substitutedTex={`\\bar{y} = ${fmtNum(mean, 2)}, \\quad \\sigma^2 = ${fmtNum(variance, 2)}, \\quad \\sigma = ${fmtNum(sd, 2)}, \\quad IQR = ${fmtNum(iqr, 1)}`}
          symbols={[
            { symbol: 'IQR', meaning: 'دامنه میان‌چارکی ($Q_3 - Q_1$؛ مقاوم در برابر داده پرت)', unit: 'یکای داده' },
            { symbol: '\\sigma', meaning: 'انحراف معیار (با جمع عدد $b$ تغییر نمی‌کند!)', unit: 'یکای داده' },
            { symbol: 'CV', meaning: 'ضریب تغییرات (بی‌بعد؛ مناسب مقایسه دو جامعه متفاوت)', unit: 'بی‌بعد' },
          ]}
          insight="با تغییر $b$ ببینید که میانگین و میانه جابه‌جا می‌شوند اما واریانس $\sigma^2$، انحراف معیار $\sigma$ و $IQR$ **هیچ تغییری نمی‌کنند**!"
        />
      }
      metrics={
        <>
          <MetricCard label="میانگین (x̄)" value={fmtNum(mean, 2)} color="emerald" />
          <MetricCard label="میانه (Q₂)" value={fmtNum(q2, 1)} color="rose" />
          <MetricCard label="انحراف معیار (σ)" value={fmtNum(sd, 2)} color="indigo" />
          <MetricCard label="ضریب تغییرات (CV)" value={fmtNum(cv, 3)} color="amber" />
        </>
      }
    />
  );
};
