import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
} from '../components/LabUI';
import { RichMathText } from '../components/MathTex';

/* =========================================================
   LAB 4-4: Phase Change Heating Curve (Ice -20°C -> Steam 120°C)
   ========================================================= */
export const Lab4_4: React.FC = () => {
  const [mass, setMass] = useState(1.0); // kg
  const [qAddedKj, setQAddedKj] = useState(650); // kJ

  // Constants (Textbook rounded Konkoor friendly: c_ice=2.1, L_F=336, c_w=4.2, L_V=2260, c_s=2.0 kJ/kg)
  const q1 = mass * 2.1 * 20; // -20 -> 0 ice
  const q2 = q1 + mass * 336; // melting at 0
  const q3 = q2 + mass * 4.2 * 100; // 0 -> 100 water
  const q4 = q3 + mass * 2260; // boiling at 100
  const q5 = q4 + mass * 2.0 * 20; // 100 -> 120 steam

  const qClamped = Math.min(qAddedKj, q5);

  let temp = -20;
  let phaseLabel = 'یخ (گرم شدن جامد)';
  let activeEq = 'Q = m c_{\\text{یخ}} \\Delta\\theta';
  let iceFrac = 1;
  let steamFrac = 0;

  if (qClamped <= q1) {
    temp = -20 + (qClamped / Math.max(0.01, q1)) * 20;
    phaseLabel = 'مرحله ۱: گرم شدن یخ (جامد)';
    activeEq = 'Q_1 = m c_{\\text{یخ}} \\Delta\\theta';
  } else if (qClamped <= q2) {
    temp = 0;
    const meltPct = (qClamped - q1) / (q2 - q1);
    iceFrac = 1 - meltPct;
    phaseLabel = `مرحله ۲: ذوب یخ در 0°C (${(meltPct * 100).toFixed(0)}٪ ذوب‌شده)`;
    activeEq = 'Q_2 = m L_F \\quad (\\text{دما ثابت!})';
  } else if (qClamped <= q3) {
    temp = ((qClamped - q2) / (q3 - q2)) * 100;
    iceFrac = 0;
    phaseLabel = 'مرحله ۳: گرم شدن آب (مایع)';
    activeEq = 'Q_3 = m c_{\\text{آب}} \\Delta\\theta';
  } else if (qClamped <= q4) {
    temp = 100;
    iceFrac = 0;
    steamFrac = (qClamped - q3) / (q4 - q3);
    phaseLabel = `مرحله ۴: تبخیر آب در 100°C (${(steamFrac * 100).toFixed(0)}٪ بخار شده)`;
    activeEq = 'Q_4 = m L_V \\quad (\\text{دما ثابت!})';
  } else {
    temp = 100 + ((qClamped - q4) / Math.max(0.01, q5 - q4)) * 20;
    iceFrac = 0;
    steamFrac = 1;
    phaseLabel = 'مرحله ۵: گرم شدن بخار آب (گاز)';
    activeEq = 'Q_5 = m c_{\\text{بخار}} \\Delta\\theta';
  }

  const mapQ = (q: number) => 52 + (q / q5) * 380;
  const mapT = (t: number) => 185 - ((t + 25) / 155) * 150;

  const curvePts = [
    [0, -20],
    [q1, 0],
    [q2, 0],
    [q3, 100],
    [q4, 100],
    [q5, 120],
  ]
    .map(([q, t]) => `${mapQ(q).toFixed(1)},${mapT(t).toFixed(1)}`)
    .join(' ');

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-amber-50/40 dark:from-slate-900 dark:to-slate-950 space-y-2">
          <div className="text-center text-xs font-extrabold text-amber-700 dark:text-amber-300">
            <RichMathText text="نمودار کامل دما–گرما (تبدیل یخ $-20^\circ\text{C}$ به بخار $120^\circ\text{C}$)" />
          </div>
          <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
            {/* Axes */}
            <line x1="52" y1="185" x2="442" y2="185" stroke="#64748b" strokeWidth="2" />
            <line x1="52" y1="192" x2="52" y2="22" stroke="#64748b" strokeWidth="2" />
            <text x="444" y="189" fontSize="10" fontWeight="900" className="fill-slate-500">Q</text>
            <text x="46" y="24" textAnchor="end" fontSize="10" fontWeight="900" className="fill-slate-500">θ(°C)</text>

            {/* Horizontal 0°C and 100°C guidelines */}
            <line x1="52" y1={mapT(0)} x2="435" y2={mapT(0)} stroke="#bae6fd" strokeDasharray="4 3" />
            <text x="46" y={mapT(0) + 4} textAnchor="end" fontSize="9.5" fontWeight="800" fill="#0284c7">0°</text>
            <line x1="52" y1={mapT(100)} x2="435" y2={mapT(100)} stroke="#fca5a5" strokeDasharray="4 3" />
            <text x="46" y={mapT(100) + 4} textAnchor="end" fontSize="9.5" fontWeight="800" fill="#dc2626">100°</text>

            {/* Heating Curve */}
            <polyline points={curvePts} fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeLinejoin="round" />

            {/* Plateau labels */}
            <text x={(mapQ(q1) + mapQ(q2)) / 2} y={mapT(0) - 8} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0284c7">
              ذوب (L_F)
            </text>
            <text x={(mapQ(q3) + mapQ(q4)) / 2} y={mapT(100) - 8} textAnchor="middle" fontSize="10" fontWeight="900" fill="#dc2626">
              تبخیر (L_V ≈ 6.7 L_F!)
            </text>

            {/* Active state point */}
            <circle cx={mapQ(qClamped)} cy={mapT(temp)} r="7.5" fill="#ef4444" stroke="#fff" strokeWidth="2.5" />

            {/* Phase banner */}
            <text x="245" y="212" textAnchor="middle" fontSize="11" fontWeight="900" fill="#b45309">
              {phaseLabel} — دما: {temp.toFixed(1)}°C
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <SliderControl
            label="جرم نمونه آب/یخ"
            symbol="m"
            value={mass}
            min={0.5}
            max={2.0}
            step={0.5}
            unit="kg"
            accentClass="text-cyan-600"
            onChange={(m) => {
              setMass(m);
              setQAddedKj((prev) => Math.min(prev, Math.round(m * 3080)));
            }}
          />
          <SliderControl
            label="مقدار گرمای داده‌شده از آغاز"
            symbol="Q"
            value={Math.round(qClamped)}
            min={0}
            max={Math.round(q5)}
            step={20}
            unit="kJ"
            accentClass="text-amber-600"
            onChange={setQAddedKj}
          />
          <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-3 text-xs leading-6">
            <RichMathText text="بخش افقی تبخیر ($L_V \approx 2260\;\text{kJ/kg}$) حدود **۶.۷ برابر** طولانی‌تر از بخش افقی ذوب ($L_F \approx 336\;\text{kJ/kg}$) است!" />
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="رابطه فعال در مرحله فعلی نمودار (روابط ۴-۱۰ و ۴-۱۱)"
          formulaTex={activeEq}
          substitutedTex={`Q = ${qClamped.toFixed(0)}\\;\\text{kJ}, \\quad \\theta = ${temp.toFixed(1)}^\\circ\\text{C}, \\quad m = ${mass.toFixed(1)}\\;\\text{kg}`}
          symbols={[
            { symbol: 'L_F', meaning: 'گرمای نهان ذوب یخ ($336\\;\\text{kJ/kg}$)', unit: 'J/kg' },
            { symbol: 'L_V', meaning: 'گرمای نهان تبخیر آب در $100^\\circ\\text{C}$ ($2256\\;\\text{kJ/kg}$)', unit: 'J/kg' },
            { symbol: 'c_{\\text{آب}}', meaning: 'گرمای ویژه آب ($4200\\;\\text{J/(kg}\\cdot\\text{K)}$)', unit: 'J/(kg·K)' },
          ]}
          insight="در طول بخش‌های افقی (ذوب و تبخیر)، دما کاملاً ثابت است ولی گرمای جذب‌شده انرژی درونی ماده را افزایش می‌دهد تا پیوندهای بین‌مولکولی سست شوند."
        />
      }
      metrics={
        <>
          <MetricCard label="دمای فعلی نمونه" value={temp.toFixed(1)} unit="°C" color={temp <= 0 ? 'cyan' : temp < 100 ? 'amber' : 'rose'} />
          <MetricCard label="فاز غالب" value={iceFrac > 0.5 ? 'جامد (یخ)' : steamFrac > 0.5 ? 'بخار' : 'مایع (آب)'} sublabel={`Q کل تا بخار 120°: ${q5.toFixed(0)} kJ`} color="indigo" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 4-5: Heat Transfer (Conduction, Convection & Vacuum Flask)
   ========================================================= */
const condMaterials = [
  { name: 'مس (فلز رسانا)', k: 400, role: 'الکترون‌های آزاد + ارتعاش' },
  { name: 'آلومینیم (فلز)', k: 237, role: 'الکترون‌های آزاد + ارتعاش' },
  { name: 'آهن/فولاد', k: 80, role: 'الکترون‌های آزاد + ارتعاش' },
  { name: 'شیشه (عایق)', k: 0.8, role: 'فقط ارتعاش اتم‌ها' },
  { name: 'چوب (عایق قوی)', k: 0.15, role: 'فقط ارتعاش اتم‌ها' },
];

export const Lab4_5: React.FC = () => {
  const [mode, setMode] = useState<'conduction' | 'convection' | 'flask'>('conduction');

  // Conduction
  const [matIdx, setMatIdx] = useState(0);
  const [dT, setDT] = useState(80); // °C
  const [lenCm, setLenCm] = useState(20); // cm

  // Convection
  const [timeOfDay, setTimeOfDay] = useState<'day' | 'night'>('day');

  // Flask toggles
  const [hasVacuum, setHasVacuum] = useState(true);
  const [hasSilver, setHasSilver] = useState(true);
  const [hasLid, setHasLid] = useState(true);

  const mat = condMaterials[matIdx];
  const area = 0.002; // 20 cm2
  const heatRate = (mat.k * area * dT) / (lenCm / 100); // W

  const lossCond = hasVacuum ? 2 : 38;
  const lossConv = (hasVacuum ? 0 : 25) + (hasLid ? 3 : 32);
  const lossRad = hasSilver ? 3 : 28;
  const totalLoss = lossCond + lossConv + lossRad;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-amber-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'conduction', label: 'رسانش گرمایی' },
                { value: 'convection', label: 'همرفت (نسیم ساحلی)' },
                { value: 'flask', label: 'فلاسک خلأ و تابش' },
              ]}
            />
          </div>

          {mode === 'conduction' && (
            <svg viewBox="0 0 460 215" className="w-full h-auto max-h-[235px]">
              <defs>
                <linearGradient id="heatGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ef4444" />
                  <stop offset="50%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#0284c7" />
                </linearGradient>
              </defs>
              {/* Hot source left */}
              <rect x="28" y="60" width="66" height="96" rx="12" fill="#ef4444" />
              <text x="61" y="102" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">منبع گرم</text>
              <text x="61" y="122" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#fef08a">{20 + dT}°C</text>

              {/* Conducting bar */}
              <rect x="94" y="88" width={120 + lenCm * 3.5} height="40" rx="4" fill="url(#heatGrad)" stroke="#334155" strokeWidth="2" />
              <text x={94 + (120 + lenCm * 3.5) / 2} y="112" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">
                {mat.name} (L = {lenCm} cm)
              </text>

              {/* Cold sink right */}
              <rect x={94 + 120 + lenCm * 3.5} y="60" width="66" height="96" rx="12" fill="#0284c7" />
              <text x={127 + 120 + lenCm * 3.5} y="102" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">منبع سرد</text>
              <text x={127 + 120 + lenCm * 3.5} y="122" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#e0f2fe">20°C</text>

              <text x="230" y="190" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#d97706">
                آهنگ رسانش: H = {heatRate.toFixed(1)} W ({mat.role})
              </text>
            </svg>
          )}

          {mode === 'convection' && (
            <svg viewBox="0 0 460 215" className="w-full h-auto max-h-[235px]">
              {/* Sky */}
              <rect x="20" y="15" width="420" height="140" rx="14" fill={timeOfDay === 'day' ? '#e0f2fe' : '#1e293b'} />
              {/* Sun or Moon */}
              <circle cx="385" cy="48" r="18" fill={timeOfDay === 'day' ? '#facc15' : '#e2e8f0'} />
              {/* Sea left */}
              <rect x="20" y="150" width="210" height="50" rx="8" fill="#0284c7" />
              <text x="125" y="180" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">
                دریا ({timeOfDay === 'day' ? 'خنک‌تر' : 'گرم‌تر'})
              </text>
              {/* Land right */}
              <rect x="230" y="150" width="210" height="50" rx="8" fill="#d97706" />
              <text x="335" y="180" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">
                ساحل ({timeOfDay === 'day' ? 'گرم‌تر' : 'سردتر'})
              </text>

              {/* Convection Loop */}
              <rect x="115" y="55" width="230" height="75" rx="34" fill="none" stroke={timeOfDay === 'day' ? '#ef4444' : '#38bdf8'} strokeWidth="3.5" strokeDasharray="8 5" />
              <text x="230" y="118" textAnchor="middle" fontSize="11.5" fontWeight="900" fill={timeOfDay === 'day' ? '#0369a1' : '#38bdf8'}>
                {timeOfDay === 'day' ? 'نسیم روز: از دریا به ساحل →' : '← نسیم شب: از ساحل به دریا'}
              </text>
              <text x="230" y="42" textAnchor="middle" fontSize="10.5" fontWeight="800" fill={timeOfDay === 'day' ? '#dc2626' : '#f8fafc'}>
                {timeOfDay === 'day' ? 'هوای گرم ساحل بالا می‌رود (همرفت طبیعی)' : 'هوای گرم روی دریا بالا می‌رود (همرفت طبیعی)'}
              </text>
            </svg>
          )}

          {mode === 'flask' && (
            <svg viewBox="0 0 460 215" className="w-full h-auto max-h-[235px]">
              {/* Outer shell */}
              <rect x="95" y="48" width="130" height="148" rx="18" fill={hasVacuum ? '#0f172a' : '#cbd5e1'} stroke="#475569" strokeWidth="3" />
              {/* Silvered inner wall */}
              <rect x="113" y="56" width="94" height="126" rx="12" fill="#f97316" fillOpacity="0.85" stroke={hasSilver ? '#e2e8f0' : '#334155'} strokeWidth={hasSilver ? 5 : 2} />
              {/* Cap */}
              {hasLid && <rect x="122" y="26" width="76" height="26" rx="8" fill="#334155" stroke="#0f172a" strokeWidth="2" />}
              <text x="160" y="122" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#fff">چای داغ 90°C</text>

              {/* Loss Meter Panel */}
              <rect x="248" y="34" width="192" height="162" rx="14" className="fill-white/95 dark:fill-slate-800/95 stroke-slate-200 dark:stroke-slate-700" />
              <text x="344" y="58" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#d97706">اتلاف گرمای فلاسک</text>
              <text x="344" y="84" textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-slate-700 dark:fill-slate-200">رسانش: {lossCond} W</text>
              <text x="344" y="106" textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-slate-700 dark:fill-slate-200">همرفت: {lossConv} W</text>
              <text x="344" y="128" textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-slate-700 dark:fill-slate-200">تابش: {lossRad} W</text>
              <line x1="268" y1="142" x2="420" y2="142" stroke="#e2e8f0" />
              <text x="344" y="168" textAnchor="middle" fontSize="13.5" fontWeight="900" fill={totalLoss < 15 ? '#059669' : '#dc2626'}>
                مجموع اتلاف: {totalLoss} W
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        <div className="space-y-3.5">
          {mode === 'conduction' && (
            <>
              <SliderControl label="جنس میله رسانا/عایق" value={matIdx} min={0} max={condMaterials.length - 1} step={1} displayValue={`${mat.name} (k=${mat.k})`} accentClass="text-amber-600" onChange={setMatIdx} />
              <SliderControl label="اختلاف دمای دو سر" symbol="\Delta T" value={dT} min={10} max={120} step={10} unit="°C" accentClass="text-rose-600" onChange={setDT} />
              <SliderControl label="طول/ضخامت جسم" symbol="L" value={lenCm} min={5} max={40} step={5} unit="cm" accentClass="text-indigo-600" onChange={setLenCm} />
            </>
          )}
          {mode === 'convection' && (
            <div className="space-y-3">
              <SegmentedButtons
                value={timeOfDay}
                onChange={setTimeOfDay}
                options={[
                  { value: 'day', label: 'روز (ساحل داغ‌تر از دریا)' },
                  { value: 'night', label: 'شب (دریا گرم‌تر از ساحل)' },
                ]}
              />
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 text-xs leading-6">
                به دلیل گرمای ویژه بزرگ‌تر آب نسبت به خاک، دمای آب دریا در شبانه‌روز تغییر کمی دارد؛ اما ساحل در روز بسیار داغ‌تر و در شب سردتر از آب است و جریان <strong>همرفت طبیعی</strong> نسیم می‌سازد.
              </div>
            </div>
          )}
          {mode === 'flask' && (
            <div className="space-y-2">
              <button type="button" onClick={() => setHasVacuum((v) => !v)} className={`w-full px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${hasVacuum ? 'bg-emerald-50 border-emerald-400 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300' : 'bg-rose-50 border-rose-400 text-rose-700'}`}>
                خلأ بین دو جداره (ضد رسانش و همرفت): {hasVacuum ? 'فعال ✓' : 'غیرفعال ✕'}
              </button>
              <button type="button" onClick={() => setHasSilver((v) => !v)} className={`w-full px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${hasSilver ? 'bg-emerald-50 border-emerald-400 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300' : 'bg-rose-50 border-rose-400 text-rose-700'}`}>
                پوشش نقره‌اندود براق (ضد تابش): {hasSilver ? 'فعال ✓' : 'غیرفعال ✕'}
              </button>
              <button type="button" onClick={() => setHasLid((v) => !v)} className={`w-full px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${hasLid ? 'bg-emerald-50 border-emerald-400 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300' : 'bg-rose-50 border-rose-400 text-rose-700'}`}>
                درپوش عایق (ضد همرفت دهانه): {hasLid ? 'فعال ✓' : 'غیرفعال ✕'}
              </button>
            </div>
          )}
        </div>
      }
      formula={
        <LiveFormulaCard
          title="مقایسه سه روش انتقال گرما (رسانش، همرفت، تابش)"
          formulaTex="H = \frac{Q}{t} = k A \frac{\Delta T}{L}"
          substitutedTex={
            mode === 'conduction'
              ? `H = (${mat.k})(0.002)\\frac{${dT}}{${(lenCm / 100).toFixed(2)}} = ${heatRate.toFixed(1)}\\;\\text{W}`
              : mode === 'convection'
              ? '\\text{همرفت: فقط در شاره‌ها (مایع و گاز) همراه با جابه‌جایی ماده}'
              : `P_{\\text{اتلاف فلاسک}} = ${lossCond} + ${lossConv} + ${lossRad} = ${totalLoss}\\;\\text{W}`
          }
          symbols={[
            { symbol: 'H', meaning: 'آهنگ (توان) انتقال گرما', unit: 'W' },
            { symbol: 'k', meaning: 'رسانندگی گرمایی ماده (در فلزات بسیار زیاد)', unit: 'W/(m·K)' },
            { symbol: 'A', meaning: 'مساحت سطح مقطع مسیر رسانش', unit: 'm²' },
            { symbol: 'L', meaning: 'طول یا ضخامت جسم', unit: 'm' },
          ]}
          insight="تابش گرمایی تنها روشی است که به محیط مادی نیاز ندارد (در خلأ انجام می‌شود)؛ سطوح تیره و مات هم گسیلنده و هم جاذب قوی‌تر تابش هستند!"
        />
      }
      metrics={
        mode === 'conduction' ? (
          <>
            <MetricCard label="آهنگ رسانش گرما" value={heatRate.toFixed(1)} unit="W" color="amber" />
            <MetricCard label="مکانیزم غالب" value={mat.k > 10 ? 'الکترون آزاد' : 'ارتعاش اتمی'} color="indigo" />
          </>
        ) : mode === 'convection' ? (
          <>
            <MetricCard label="جهت نسیم" value={timeOfDay === 'day' ? 'دریا ← ساحل' : 'ساحل ← دریا'} color="cyan" />
            <MetricCard label="نوع همرفت" value="طبیعی" sublabel="ناشی از اختلاف چگالی" color="emerald" />
          </>
        ) : (
          <>
            <MetricCard label="مجموع اتلاف گرما" value={`${totalLoss}`} unit="W" color={totalLoss < 15 ? 'emerald' : 'rose'} />
            <MetricCard label="عملکرد عایق‌بندی" value={totalLoss < 15 ? 'عالی' : 'ضعیف'} color={totalLoss < 15 ? 'emerald' : 'amber'} />
          </>
        )
      }
    />
  );
};
