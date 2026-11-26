import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
  fmtNum,
} from '../components/LabUI';
import { RichMathText } from '../components/MathTex';

/* =========================================================
   LAB 7-1: Interactive Two-Stage Probability Tree (Law of Total Probability)
   ========================================================= */
export const Lab7_1: React.FC = () => {
  const [scenario, setScenario] = useState<'medical' | 'factory' | 'urn'>('factory');
  const [pB1Pct, setPB1Pct] = useState(60); // P(B1) in %
  const [pAB1Pct, setPAB1Pct] = useState(5); // P(A | B1) in %
  const [pAB2Pct, setPAB2Pct] = useState(10); // P(A | B2) in %

  const applyPreset = (sc: 'medical' | 'factory' | 'urn') => {
    setScenario(sc);
    if (sc === 'medical') {
      setPB1Pct(10);
      setPAB1Pct(90);
      setPAB2Pct(20);
    } else if (sc === 'factory') {
      setPB1Pct(60);
      setPAB1Pct(5);
      setPAB2Pct(10);
    } else {
      setPB1Pct(50);
      setPAB1Pct(40);
      setPAB2Pct(70);
    }
  };

  const labels = {
    medical: {
      b1: 'بیمار (B₁)',
      b2: 'سالم (B₂)',
      a: 'تست مثبت (A)',
      notA: 'تست منفی (A\')',
      b1En: 'Sick (B1)',
      b2En: 'Healthy (B2)',
      aEn: 'Pos (+)',
      naEn: 'Neg (-)',
    },
    factory: {
      b1: 'دستگاه ۱ (B₁)',
      b2: 'دستگاه ۲ (B₂)',
      a: 'معیوب (A)',
      notA: 'سالم (A\')',
      b1En: 'Machine 1',
      b2En: 'Machine 2',
      aEn: 'Defect (A)',
      naEn: 'Good (A\')',
    },
    urn: {
      b1: 'ظرف ۱ (B₁)',
      b2: 'ظرف ۲ (B₂)',
      a: 'مهره قرمز (A)',
      notA: 'مهره آبی (A\')',
      b1En: 'Urn 1',
      b2En: 'Urn 2',
      aEn: 'Red (A)',
      naEn: 'Blue (A\')',
    },
  }[scenario];

  const pB1 = pB1Pct / 100;
  const pB2 = 1 - pB1;
  const pAB1 = pAB1Pct / 100;
  const pAB2 = pAB2Pct / 100;

  const joint1A = pB1 * pAB1;
  const joint1NA = pB1 * (1 - pAB1);
  const joint2A = pB2 * pAB2;
  const joint2NA = pB2 * (1 - pAB2);

  const pTotalA = joint1A + joint2A;
  const posteriorB1 = pTotalA > 1e-9 ? joint1A / pTotalA : 0;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-indigo-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={scenario}
              onChange={applyPreset}
              options={[
                { value: 'factory', label: 'تولید کارخانه' },
                { value: 'medical', label: 'تست تشخیص پزشکی' },
                { value: 'urn', label: 'انتخاب ظرف و مهره' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 286" className="w-full h-auto max-h-[296px]">
            <rect x="14" y="10" width="432" height="266" rx="12" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" />

            {/* Stage headers */}
            <text x="46" y="30" textAnchor="middle" fontSize="9.5" fontWeight="800" className="fill-slate-400">Start</text>
            <text x="172" y="30" textAnchor="middle" fontSize="9.5" fontWeight="800" className="fill-indigo-500">Stage 1: Partition Bᵢ</text>
            <text x="314" y="30" textAnchor="middle" fontSize="9.5" fontWeight="800" className="fill-rose-500">Stage 2: P(A|Bᵢ)</text>
            <text x="404" y="30" textAnchor="middle" fontSize="9.5" fontWeight="800" className="fill-emerald-600">Path Product</text>

            {/* Stage 1 Branches: Root (46, 146) -> B1 (172, 86), B2 (172, 206) */}
            <line x1="46" y1="146" x2="172" y2="86" stroke="#6366f1" strokeWidth={1.6 + pB1 * 3.5} />
            <line x1="46" y1="146" x2="172" y2="206" stroke="#06b6d4" strokeWidth={1.6 + pB2 * 3.5} />
            <text x="102" y="104" textAnchor="middle" fontSize="10" fontWeight="900" fill="#4f46e5">{fmtNum(pB1, 2)}</text>
            <text x="102" y="196" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0891b2">{fmtNum(pB2, 2)}</text>

            {/* Stage 2 Branches from B1 (172, 86) -> (314, 58) [A], (314, 114) [A'] */}
            <line x1="172" y1="86" x2="314" y2="58" stroke="#e11d48" strokeWidth={1.6 + pAB1 * 3.2} />
            <line x1="172" y1="86" x2="314" y2="114" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 3" />
            <text x="242" y="64" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#e11d48">{fmtNum(pAB1, 2)}</text>
            <text x="242" y="114" textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-slate-400">{fmtNum(1 - pAB1, 2)}</text>

            {/* Stage 2 Branches from B2 (172, 206) -> (314, 178) [A], (314, 234) [A'] */}
            <line x1="172" y1="206" x2="314" y2="178" stroke="#e11d48" strokeWidth={1.6 + pAB2 * 3.2} />
            <line x1="172" y1="206" x2="314" y2="234" stroke="#94a3b8" strokeWidth="1.6" strokeDasharray="4 3" />
            <text x="242" y="184" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#e11d48">{fmtNum(pAB2, 2)}</text>
            <text x="242" y="234" textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-slate-400">{fmtNum(1 - pAB2, 2)}</text>

            {/* Nodes */}
            <circle cx="46" cy="146" r="9" fill="#4f46e5" stroke="#fff" strokeWidth="2" />
            <text x="46" y="149.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fff">S</text>

            <rect x="134" y="72" width="76" height="28" rx="8" className="fill-indigo-50 dark:fill-indigo-950 stroke-indigo-400" strokeWidth="1.6" />
            <text x="172" y="89.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#4f46e5">{labels.b1En}</text>

            <rect x="134" y="192" width="76" height="28" rx="8" className="fill-cyan-50 dark:fill-cyan-950 stroke-cyan-400" strokeWidth="1.6" />
            <text x="172" y="209.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0891b2">{labels.b2En}</text>

            {/* Leaf badges */}
            {[
              { y: 58, lbl: labels.aEn, val: joint1A, target: true },
              { y: 114, lbl: labels.naEn, val: joint1NA, target: false },
              { y: 178, lbl: labels.aEn, val: joint2A, target: true },
              { y: 234, lbl: labels.naEn, val: joint2NA, target: false },
            ].map((leaf, i) => (
              <g key={i}>
                <rect
                  x="284"
                  y={leaf.y - 12}
                  width="64"
                  height="24"
                  rx="7"
                  className={
                    leaf.target
                      ? 'fill-rose-50 dark:fill-rose-950/80 stroke-rose-400'
                      : 'fill-slate-50 dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700'
                  }
                  strokeWidth="1.4"
                />
                <text
                  x="316"
                  y={leaf.y + 3.5}
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="800"
                  fill={leaf.target ? '#e11d48' : '#64748b'}
                >
                  {leaf.lbl}
                </text>
                <rect
                  x="362"
                  y={leaf.y - 12}
                  width="74"
                  height="24"
                  rx="7"
                  className={
                    leaf.target
                      ? 'fill-emerald-50 dark:fill-emerald-950/70 stroke-emerald-400'
                      : 'fill-slate-50 dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-800'
                  }
                  strokeWidth="1.4"
                />
                <text
                  x="399"
                  y={leaf.y + 3.5}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="900"
                  fill={leaf.target ? '#059669' : '#94a3b8'}
                >
                  {fmtNum(leaf.val, 4)}
                </text>
              </g>
            ))}

            {/* Bottom Total Sum Bar */}
            <rect x="26" y="252" width="408" height="18" rx="6" className="fill-indigo-50 dark:fill-indigo-950/60" />
            <text x="230" y="264" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#4f46e5">
              P(A) = {fmtNum(joint1A, 4)} + {fmtNum(joint2A, 4)} = {fmtNum(pTotalA, 4)} ({fmtNum(pTotalA * 100, 2)}%)
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
            تنظیم احتمال شاخه‌های افراز و احتمال‌های شرطی
          </h3>
          <SliderControl
            label={`سهم شاخه اول (${labels.b1})`}
            symbol="P(B_1)"
            value={pB1Pct}
            min={5}
            max={95}
            step={5}
            unit="%"
            accentClass="text-indigo-600"
            onChange={setPB1Pct}
          />
          <div className="text-[11px] text-cyan-700 dark:text-cyan-400 font-bold -mt-2">
            <RichMathText text={`احتمال شاخه دوم ($P(B_2) = 1 - P(B_1)$) به‌صورت خودکار برابر $${100 - pB1Pct}\\%$ است.`} />
          </div>
          <SliderControl
            label={`احتمال ${labels.a} به شرط ${labels.b1}`}
            symbol="P(A|B_1)"
            value={pAB1Pct}
            min={0}
            max={100}
            step={1}
            unit="%"
            accentClass="text-rose-600"
            onChange={setPAB1Pct}
          />
          <SliderControl
            label={`احتمال ${labels.a} به شرط ${labels.b2}`}
            symbol="P(A|B_2)"
            value={pAB2Pct}
            min={0}
            max={100}
            step={1}
            unit="%"
            accentClass="text-amber-600"
            onChange={setPAB2Pct}
          />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="فرمول قانون احتمال کل با افراز دوتایی"
          formulaTex="P(A) = P(B_1)P(A \mid B_1) + P(B_2)P(A \mid B_2)"
          substitutedTex={`P(A) = (${fmtNum(pB1, 2)})(${fmtNum(pAB1, 2)}) + (${fmtNum(pB2, 2)})(${fmtNum(pAB2, 2)}) = ${fmtNum(joint1A, 4)} + ${fmtNum(joint2A, 4)} = ${fmtNum(pTotalA, 4)}`}
          symbols={[
            { symbol: 'B_1, B_2', meaning: 'دو پیشامد ناسازگار و تشکیل‌دهنده افراز فضای نمونه ($P(B_1)+P(B_2)=1$)' },
            { symbol: 'P(A \\mid B_i)', meaning: 'احتمال شرطی رخ دادن $A$ در شاخه $i$ام' },
            { symbol: 'P(A)', meaning: 'احتمال کل رخ دادن $A$ (جمع مسیرهای سبز منتهی به $A$)' },
          ]}
          insight="در طول هر مسیر از ریشه تا برگ اعداد را در هم **ضرب** می‌کنیم و در پایان وزن مسیرهای منتهی به پیشامد $A$ را با هم **جمع** می‌کنیم!"
        />
      }
      metrics={
        <>
          <MetricCard
            label={`احتمال کل ${labels.a}`}
            value={`${fmtNum(pTotalA * 100, 2)}%`}
            sublabel={`مقدار اعشاری: $${fmtNum(pTotalA, 4)}$`}
            color="indigo"
          />
          <MetricCard
            label={`سهم شاخه اول از $A$ ($P(B_1|A)$)`}
            value={`${fmtNum(posteriorB1 * 100, 1)}%`}
            sublabel="احتمال شرطی پسینی (به‌شرط رخ دادن $A$)"
            color="emerald"
          />
        </>
      }
    />
  );
};
