import React, { useState, useEffect } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
} from '../components/LabUI';

/* =========================================================
   LAB 2-4: Buoyancy & Archimedes Principle
   ========================================================= */
export const Lab2_4: React.FC = () => {
  const [rhoObj, setRhoObj] = useState(800); // kg/m3
  const [rhoFluid, setRhoFluid] = useState(1000); // kg/m3
  const [volL, setVolL] = useState(2.0); // liters (dm3)

  const g = 10;
  const volM3 = volL * 1e-3;
  const weight = rhoObj * volM3 * g;
  const isFloating = rhoObj < rhoFluid;
  const isNeutral = Math.abs(rhoObj - rhoFluid) < 1;

  const subFraction = isFloating ? rhoObj / rhoFluid : 1;
  const volSubM3 = volM3 * subFraction;
  const fb = rhoFluid * volSubM3 * g;
  const apparentW = Math.max(0, weight - fb);

  // Visual block position in tank (water surface at y = 92, bottom at y = 200)
  const blockH = 54;
  const blockY = isFloating
    ? 92 - (1 - subFraction) * blockH
    : isNeutral
    ? 122
    : 200 - blockH;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-2">
          <div className="text-center text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
            آزمایشگاه اصل ارشمیدس، شناوری و وزن ظاهری (شکل صفحه ۴۲ کتاب)
          </div>
          <svg viewBox="0 0 460 230" className="w-full h-auto max-h-[250px]">
            {/* Spring scale at top */}
            <rect x="165" y="10" width="50" height="32" rx="6" fill="#334155" />
            <text x="190" y="30" textAnchor="middle" fontSize="11" fontWeight="900" fill="#34d399">
              {apparentW.toFixed(1)} N
            </text>
            <line x1="190" y1="42" x2="190" y2={blockY} stroke="#475569" strokeWidth="2" strokeDasharray="3 2" />

            {/* Tank with overflow spout */}
            <path
              d="M 80 78 L 80 202 L 295 202 L 295 96 L 325 104"
              fill="none"
              stroke="#475569"
              strokeWidth="3"
            />
            <rect x="82" y="92" width="211" height="108" fill="#38bdf8" fillOpacity="0.35" />

            {/* Overflow catch cup */}
            <rect x="330" y="142" width="80" height="60" rx="6" fill="none" stroke="#64748b" strokeWidth="2.5" />
            <rect
              x="332"
              y={200 - subFraction * 44}
              width="76"
              height={subFraction * 44}
              fill="#38bdf8"
              fillOpacity="0.55"
            />
            <text x="370" y="132" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0284c7">
              وزن شاره جابه‌جا
            </text>
            <text x="370" y="180" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#0369a1">
              {fb.toFixed(1)} N
            </text>

            {/* Object block */}
            <rect
              x="152"
              y={blockY}
              width="76"
              height={blockH}
              rx="8"
              fill={isFloating ? '#f59e0b' : isNeutral ? '#10b981' : '#64748b'}
              stroke="#1e293b"
              strokeWidth="2.5"
            />
            <text x="190" y={blockY + 31} textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#fff">
              ρ = {rhoObj}
            </text>

            {/* Force Vectors */}
            {/* Upward Buoyancy */}
            <line x1="242" y1={blockY + 34} x2="242" y2={blockY + 34 - Math.min(55, fb * 1.3)} stroke="#10b981" strokeWidth="4" />
            <text x="250" y={blockY + 12} fontSize="10.5" fontWeight="900" fill="#059669">
              F_b = {fb.toFixed(1)} N ↑
            </text>
            {/* Downward Weight */}
            <line x1="138" y1={blockY + 20} x2="138" y2={blockY + 20 + Math.min(55, weight * 1.3)} stroke="#ef4444" strokeWidth="4" />
            <text x="132" y={blockY + 42} textAnchor="end" fontSize="10.5" fontWeight="900" fill="#dc2626">
              W = {weight.toFixed(1)} N ↓
            </text>

            <text x="230" y="222" textAnchor="middle" fontSize="11" fontWeight="900" fill={isFloating ? '#d97706' : isNeutral ? '#059669' : '#475569'}>
              {isFloating
                ? `شناور (${(subFraction * 100).toFixed(0)}٪ زیر سطح مایع — F_b = W)`
                : isNeutral
                ? 'غوطه‌ور در تعادل (ρ_جسم = ρ_شاره — F_b = W)'
                : `ته‌نشین (F_b < W — کاهش وزن ظاهری به ${apparentW.toFixed(1)} N)`}
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <SliderControl
            label="چگالی جسم"
            symbol="\rho_{\text{جسم}}"
            value={rhoObj}
            min={200}
            max={3000}
            step={100}
            unit="kg/m³"
            accentClass="text-amber-600 dark:text-amber-400"
            onChange={setRhoObj}
          />
          <SliderControl
            label="چگالی شاره (مایع)"
            symbol="\rho_{\text{شاره}}"
            value={rhoFluid}
            min={600}
            max={2000}
            step={100}
            unit="kg/m³"
            accentClass="text-cyan-600 dark:text-cyan-400"
            onChange={setRhoFluid}
          />
          <SliderControl
            label="حجم کل جسم"
            symbol="V"
            value={volL}
            min={0.5}
            max={4.0}
            step={0.5}
            unit="L"
            accentClass="text-emerald-600 dark:text-emerald-400"
            onChange={setVolL}
          />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="اصل ارشمیدس و وزن ظاهری"
          formulaTex="F_b = \rho_{\text{شاره}} V_{\text{فرو رفته}} g, \qquad W_{\text{ظاهری}} = W - F_b"
          substitutedTex={`F_b = (${rhoFluid})(${(volSubM3 * 1000).toFixed(2)}\\times 10^{-3})(10) = ${fb.toFixed(1)}\\;\\text{N}, \\quad W_{\\text{ظاهری}} = ${apparentW.toFixed(1)}\\;\\text{N}`}
          symbols={[
            { symbol: 'F_b', meaning: 'نیروی شناوری برابر وزن شاره جابه‌جاشده', unit: 'N' },
            { symbol: '\\rho_{\\text{شاره}}', meaning: 'چگالی شاره اطراف جسم', unit: 'kg/m³' },
            { symbol: 'V_{\\text{فرو رفته}}', meaning: 'حجم بخش زیر سطح مایع', unit: 'm³' },
            { symbol: 'W_{\\text{ظاهری}}', meaning: 'عدد نیروسنج در داخل مایع', unit: 'N' },
          ]}
          insight="برای جسم شناور در تعادل، $F_b = W$ است و درصد حجم فرورفته دقیقاً برابر $\frac{\rho_{\text{جسم}}}{\rho_{\text{شاره}}} \times 100$ است!"
        />
      }
      metrics={
        <>
          <MetricCard label="نیروی شناوری" value={fb.toFixed(1)} unit="N" sublabel={`وزن جسم: ${weight.toFixed(1)} N`} color="emerald" />
          <MetricCard label="کسر فرورفته" value={`${(subFraction * 100).toFixed(0)}%`} sublabel={`وزن ظاهری: ${apparentW.toFixed(1)} N`} color="cyan" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 2-5: Continuity Equation & Bernoulli Principle (Venturi)
   ========================================================= */
export const Lab2_5: React.FC = () => {
  const [mode, setMode] = useState<'venturi' | 'wing'>('venturi');
  const [d1, setD1] = useState(6); // cm
  const [d2, setD2] = useState(3); // cm
  const [v1, setV1] = useState(2.0); // m/s
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => (t + 1) % 100), 60);
    return () => clearInterval(id);
  }, []);

  const a1 = Math.PI * (d1 / 2) ** 2; // cm2
  const a2 = Math.PI * (d2 / 2) ** 2;
  const v2 = v1 * (a1 / a2);
  const qFlow = (a1 * 1e-4) * v1 * 1000; // L/s

  // Visual pressure column heights (qualitative Bernoulli drop: dP = 0.5 * rho * (v2^2 - v1^2))
  const dpKpa = 0.5 * 1000 * (v2 * v2 - v1 * v1) / 1000;
  const hCol1 = 76;
  const hCol2 = Math.max(14, hCol1 - Math.min(60, dpKpa * 0.9));

  const halfH1 = 14 + d1 * 4.5;
  const halfH2 = 10 + d2 * 4.5;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'venturi', label: 'لوله ونتوری (پیوستگی + برنولی)' },
                { value: 'wing', label: 'بال هواپیما و نیروی بالابر' },
              ]}
            />
          </div>

          {mode === 'venturi' ? (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              {/* Pressure Standpipes */}
              <rect x="92" y="18" width="22" height={155 - halfH1} fill="#f8fafc" stroke="#475569" strokeWidth="2" />
              <rect x="94" y={155 - halfH1 - hCol1} width="18" height={hCol1} fill="#38bdf8" />
              <text x="103" y="13" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0284c7">P₁ (زیاد)</text>

              <rect x="242" y="18" width="22" height={155 - halfH2} fill="#f8fafc" stroke="#475569" strokeWidth="2" />
              <rect x="244" y={155 - halfH2 - hCol2} width="18" height={hCol2} fill="#f59e0b" />
              <text x="253" y="13" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#d97706">P₂ (کم)</text>

              {/* Venturi Pipe Shape */}
              <path
                d={`M 30 ${155 - halfH1} L 155 ${155 - halfH1} C 185 ${155 - halfH1} 190 ${155 - halfH2} 215 ${155 - halfH2} L 295 ${155 - halfH2} C 320 ${155 - halfH2} 325 ${155 - halfH1} 355 ${155 - halfH1} L 430 ${155 - halfH1}
                    L 430 ${155 + halfH1} L 355 ${155 + halfH1} C 325 ${155 + halfH1} 320 ${155 + halfH2} 295 ${155 + halfH2} L 215 ${155 + halfH2} C 190 ${155 + halfH2} 185 ${155 + halfH1} 155 ${155 + halfH1} L 30 ${155 + halfH1} Z`}
                fill="#0ea5e9"
                fillOpacity="0.24"
                stroke="#0369a1"
                strokeWidth="2.5"
              />

              {/* Animated flow dots */}
              {[0, 1, 2, 3, 4].map((i) => {
                const pos = ((tick * 1.4 + i * 20) % 100) / 100;
                const px = 38 + pos * 384;
                const inThroat = px > 195 && px < 310;
                const offsetY = (i % 3 - 1) * (inThroat ? halfH2 * 0.45 : halfH1 * 0.45);
                return (
                  <circle key={i} cx={px} cy={155 + offsetY} r="4.5" fill={inThroat ? '#ef4444' : '#0284c7'} />
                );
              })}

              <text x="103" y="213" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#0369a1">
                v₁ = {v1.toFixed(1)} m/s (d₁={d1} cm)
              </text>
              <text x="255" y="213" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#dc2626">
                v₂ = {v2.toFixed(1)} m/s (d₂={d2} cm)
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              {/* Streamlines over airfoil */}
              <path d="M 30 75 Q 190 42 430 78" fill="none" stroke="#ef4444" strokeWidth="2.2" strokeDasharray="8 5" />
              <path d="M 30 98 Q 190 62 430 98" fill="none" stroke="#ef4444" strokeWidth="2.2" strokeDasharray="8 5" />
              <path d="M 30 154 Q 210 162 430 152" fill="none" stroke="#0284c7" strokeWidth="2.2" strokeDasharray="8 5" />
              <path d="M 30 176 Q 210 182 430 176" fill="none" stroke="#0284c7" strokeWidth="2.2" strokeDasharray="8 5" />

              {/* Airfoil */}
              <path
                d="M 110 128 C 125 84, 240 84, 345 126 C 265 138, 155 142, 110 128 Z"
                fill="#475569"
                stroke="#0f172a"
                strokeWidth="2.5"
              />

              {/* Lift arrow */}
              <line x1="215" y1="108" x2="215" y2="38" stroke="#10b981" strokeWidth="4.5" />
              <polygon points="215,28 207,44 223,44" fill="#10b981" />
              <text x="228" y="48" fontSize="11" fontWeight="900" fill="#059669">نیروی بالابر رو به بالا ↑</text>

              <text x="340" y="62" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#dc2626">
                بالای بال: جریان تند ← فشار کم
              </text>
              <text x="230" y="205" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#0284c7">
                زیر بال: جریان کُندتر ← فشار بیشتر
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        <div className="space-y-4">
          <SliderControl label="قطر بخش پهن لوله" symbol="d_1" value={d1} min={4} max={10} step={1} unit="cm" accentClass="text-cyan-600" onChange={(val) => { setD1(val); if (d2 > val) setD2(val); }} />
          <SliderControl label="قطر بخش تنگ لوله" symbol="d_2" value={d2} min={2} max={d1} step={1} unit="cm" accentClass="text-rose-600" onChange={setD2} />
          <SliderControl label="تندی ورودی شاره" symbol="v_1" value={v1} min={0.5} max={5.0} step={0.5} unit="m/s" accentClass="text-emerald-600" onChange={setV1} />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="معادله پیوستگی و آهنگ شارش حجمی"
          formulaTex="A_1 v_1 = A_2 v_2 \implies v_2 = v_1 \left(\frac{d_1}{d_2}\right)^2, \qquad Q_V = \frac{\Delta V}{\Delta t} = A v"
          substitutedTex={`v_2 = ${v1.toFixed(1)} \\times \\left(\\frac{${d1}}{${d2}}\\right)^2 = ${v2.toFixed(2)}\\;\\text{m/s}, \\quad v_2 > v_1 \\Rightarrow P_2 < P_1`}
          symbols={[
            { symbol: 'A_1, A_2', meaning: 'مساحت مقطع بخش پهن و بخش تنگ لوله', unit: 'm²' },
            { symbol: 'v_1, v_2', meaning: 'تندی جریان لایه‌ای شاره در دو مقطع', unit: 'm/s' },
            { symbol: 'Q_V', meaning: 'آهنگ شارش حجمی (حجم عبوری در هر ثانیه)', unit: 'm³/s' },
          ]}
          insight="هرگاه قطر لوله نصف شود، تندی شاره ۴ برابر می‌شود و طبق اصل برنولی فشار درون بخش باریک‌تر کاهش می‌یابد!"
        />
      }
      metrics={
        <>
          <MetricCard label="تندی در تنگنا (v₂)" value={v2.toFixed(2)} unit="m/s" sublabel={`${(v2 / v1).toFixed(1)} برابر تندی ورودی`} color="rose" />
          <MetricCard label="آهنگ شارش حجمی" value={qFlow.toFixed(2)} unit="L/s" sublabel="ثابت در کل لوله" color="emerald" />
        </>
      }
    />
  );
};
