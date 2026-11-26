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
   LAB 4-1: Temperature Scales (Celsius, Kelvin, Fahrenheit)
   ========================================================= */
export const Lab4_1: React.FC = () => {
  const [theta, setTheta] = useState(25); // °C

  const kelvin = theta + 273.15;
  const fahr = 1.8 * theta + 32;

  const pct = Math.max(0, Math.min(1, (theta + 273.15) / (200 + 273.15)));
  const fillH = pct * 130;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-amber-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex flex-wrap justify-center gap-1.5">
            {[
              { label: 'صفر مطلق (-273.15°)', val: -273 },
              { label: 'تلاقی C=F (-40°)', val: -40 },
              { label: 'انجماد آب (0°)', val: 0 },
              { label: 'بدن انسان (37°)', val: 37 },
              { label: 'جوش آب (100°)', val: 100 },
              { label: 'F=2C (160°)', val: 160 },
            ].map((p) => (
              <button
                key={p.val}
                type="button"
                onClick={() => setTheta(p.val)}
                className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-amber-400 cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
            {[
              { x: 105, title: 'سلسیوس (°C)', val: `${theta.toFixed(1)} °C`, color: '#f59e0b', sub: '0° تا 100° (100 قسمت)' },
              { x: 230, title: 'کلوین (K - SI)', val: `${kelvin.toFixed(2)} K`, color: '#ef4444', sub: '273.15 تا 373.15 K' },
              { x: 355, title: 'فارنهایت (°F)', val: `${fahr.toFixed(1)} °F`, color: '#0284c7', sub: '32° تا 212° (180 قسمت)' },
            ].map((th) => (
              <g key={th.title}>
                <text x={th.x} y="22" textAnchor="middle" fontSize="11" fontWeight="900" fill={th.color}>{th.title}</text>
                {/* Thermometer tube */}
                <rect x={th.x - 10} y="32" width="20" height="136" rx="10" fill="#e2e8f0" stroke="#64748b" strokeWidth="2" />
                <rect x={th.x - 6} y={164 - fillH} width="12" height={fillH + 4} rx="6" fill={th.color} />
                <circle cx={th.x} cy="176" r="15" fill={th.color} stroke="#64748b" strokeWidth="2" />
                <text x={th.x} y="206" textAnchor="middle" fontSize="11.5" fontWeight="900" className="fill-slate-800 dark:fill-white">
                  {th.val}
                </text>
              </g>
            ))}
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <SliderControl
            label="دما در مقیاس سلسیوس"
            symbol="\theta"
            value={theta}
            min={-273}
            max={200}
            step={1}
            unit="°C"
            accentClass="text-amber-600 dark:text-amber-400"
            onChange={setTheta}
          />
          <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-3 text-xs leading-6 space-y-1">
            <div><strong className="text-amber-800 dark:text-amber-300">نکته تغییر دما:</strong> <RichMathText text="افزایش $10^\circ\text{C}$ دقیقاً برابر افزایش $10\;\text{K}$ و افزایش $18^\circ\text{F}$ است!" /></div>
            {Math.abs(theta - -40) < 0.5 && (
              <div className="font-bold text-emerald-700 dark:text-emerald-400"><RichMathText text="★ نقطه تلاقی: دماسنج سلسیوس و فارنهایت هر دو عدد $-40$ را نشان می‌دهند!" /></div>
            )}
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="تبدیل سه مقیاس دمایی (رابطه ۴-۱)"
          formulaTex="T = \theta + 273.15, \qquad F = \frac{9}{5}\theta + 32 = 1.8\theta + 32"
          substitutedTex={`T = ${theta} + 273.15 = ${kelvin.toFixed(2)}\\;\\text{K}, \\qquad F = 1.8(${theta}) + 32 = ${fahr.toFixed(1)}^\\circ\\text{F}`}
          symbols={[
            { symbol: '\\theta', meaning: 'دما برحسب درجه سلسیوس', unit: '°C' },
            { symbol: 'T', meaning: 'دمای مطلق برحسب کلوین (یکای SI، بدون علامت درجه)', unit: 'K' },
            { symbol: 'F', meaning: 'دما برحسب درجه فارنهایت', unit: '°F' },
          ]}
          insight="کمینه دمای ممکن در طبیعت صفر مطلق ($0\;\text{K} = -273.15^\circ\text{C}$) است و برای دما حد بالایی وجود ندارد."
        />
      }
      metrics={
        <>
          <MetricCard label="دمای مطلق (SI)" value={kelvin.toFixed(2)} unit="K" color="rose" />
          <MetricCard label="دمای فارنهایت" value={fahr.toFixed(1)} unit="°F" color="cyan" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 4-2: Thermal Expansion (Linear/Hole, Overflow, Water Anomaly)
   ========================================================= */
const solidAlphas = [
  { name: 'شیشه پیرکس', alpha: 3.2e-6 },
  { name: 'شیشه معمولی', alpha: 9e-6 },
  { name: 'فولاد', alpha: 12e-6 },
  { name: 'مس', alpha: 17e-6 },
  { name: 'برنج', alpha: 19e-6 },
  { name: 'آلومینیم', alpha: 23e-6 },
];

export const Lab4_2: React.FC = () => {
  const [mode, setMode] = useState<'linear' | 'overflow' | 'water'>('linear');
  const [matIdx, setMatIdx] = useState(3); // Copper
  const [l1, setL1] = useState(2.0); // m
  const [dT, setDT] = useState(100); // °C

  // Overflow mode
  const [v1, setV1] = useState(200); // cm3
  const [betaLiq, setBetaLiq] = useState(4.9e-4); // Glycerin (×10^-4)
  const [dTOv, setDTOv] = useState(40); // °C
  const alphaGlass = 9e-6;

  // Water anomaly mode
  const [tWater, setTWater] = useState(4); // 0..10 °C

  const mat = solidAlphas[matIdx];
  const dLmm = mat.alpha * l1 * dT * 1000; // mm
  const pctA = 2 * mat.alpha * dT * 100;

  const dVLiq = betaLiq * v1 * dTOv;
  const dVGlass = 3 * alphaGlass * v1 * dTOv;
  const dVOverflow = Math.max(0, dVLiq - dVGlass);

  // Water density curve approx peaking at 4°C (1000 kg/m3)
  const waterRho = (t: number) => 1000 - 0.0082 * (t - 4) * (t - 4);
  const rhoNow = waterRho(tWater);

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-amber-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'linear', label: 'انبساط طولی و حفره' },
                { value: 'overflow', label: 'سرریز مایع از ظرف' },
                { value: 'water', label: 'انبساط غیرعادی آب (0–4°C)' },
              ]}
            />
          </div>

          {mode === 'linear' && (
            <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
              {/* Metal Rod expanding (exaggerated visually) */}
              <text x="140" y="34" textAnchor="middle" fontSize="11" fontWeight="900" className="fill-slate-600 dark:fill-slate-300">
                انبساط میله ({mat.name})
              </text>
              <rect x="30" y="55" width="180" height="24" rx="4" fill="#94a3b8" />
              <rect x="210" y="55" width={Math.min(70, dLmm * 9)} height="24" rx="2" fill="#f59e0b" />
              <text x="120" y="71" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">L₁ = {l1.toFixed(1)} m</text>
              <text x="210" y="96" fontSize="10.5" fontWeight="900" fill="#d97706">
                +ΔL = {dLmm.toFixed(2)} mm
              </text>

              {/* Circular Plate with Expanding Hole */}
              <g transform="translate(355, 118)">
                <text x="0" y="-76" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#ea580c">
                  انبساط حفره (سوراخ بزرگ می‌شود!)
                </text>
                <circle cx="0" cy="0" r={54 + Math.min(12, pctA * 14)} fill="#ea580c" fillOpacity="0.82" stroke="#9a3412" strokeWidth="2.5" />
                <circle cx="0" cy="0" r={22 + Math.min(8, pctA * 9)} fill="#f8fafc" stroke="#dc2626" strokeWidth="2" strokeDasharray="4 2" />
                <text x="0" y="4" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#dc2626">
                  +{pctA.toFixed(2)}%
                </text>
              </g>

              {/* Bimetallic strip hint */}
              <rect x="30" y="130" width="215" height="65" rx="12" className="fill-white/95 dark:fill-slate-800/95 stroke-amber-200 dark:stroke-amber-800" />
              <text x="137" y="152" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#d97706">نوار دوفلزه (بی‌متال)</text>
              <text x="137" y="172" textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">
                با گرم شدن به سمت فلز با α کوچک‌تر خم می‌شود!
              </text>
            </svg>
          )}

          {mode === 'overflow' && (
            <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
              {/* Flask */}
              <path d="M 110 48 L 110 190 L 240 190 L 240 48" fill="#fef3c7" fillOpacity="0.45" stroke="#475569" strokeWidth="3.5" />
              <rect x="113" y="52" width="124" height="135" fill="#f59e0b" fillOpacity="0.65" />
              {/* Spilled droplet arc */}
              <path d="M 240 54 Q 275 54 275 140" fill="none" stroke="#f59e0b" strokeWidth="5" strokeDasharray="6 4" />
              {/* Overflow cup */}
              <rect x="255" y="140" width="70" height="50" rx="6" fill="none" stroke="#64748b" strokeWidth="2.5" />
              <rect x="257" y={188 - Math.min(44, dVOverflow * 4)} width="66" height={Math.min(44, dVOverflow * 4)} fill="#f59e0b" />

              <text x="175" y="125" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#78350f">
                V₁ = {v1} cm³
              </text>
              <text x="290" y="130" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#d97706">
                سرریز: {dVOverflow.toFixed(2)} cm³
              </text>
              <text x="385" y="75" textAnchor="middle" fontSize="10" fontWeight="800" fill="#d97706">
                ΔV_مایع = {dVLiq.toFixed(2)} cm³
              </text>
              <text x="385" y="100" textAnchor="middle" fontSize="10" fontWeight="800" className="fill-slate-500">
                ΔV_ظرف = {dVGlass.toFixed(2)} cm³
              </text>
            </svg>
          )}

          {mode === 'water' && (
            <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
              {/* Density vs T curve for Water 0..10°C */}
              <line x1="55" y1="180" x2="290" y2="180" stroke="#64748b" strokeWidth="2" />
              <line x1="55" y1="185" x2="55" y2="28" stroke="#64748b" strokeWidth="2" />
              <text x="295" y="184" fontSize="10" fontWeight="900" className="fill-slate-500">θ(°C)</text>
              <text x="48" y="25" textAnchor="end" fontSize="10" fontWeight="900" className="fill-slate-500">ρ</text>

              {(() => {
                const mapT = (t: number) => 55 + (t / 10) * 225;
                const mapR = (r: number) => 170 - ((r - 999.65) / 0.4) * 125;
                const pts = Array.from({ length: 41 }, (_, i) => {
                  const t = i * 0.25;
                  return `${mapT(t).toFixed(1)},${mapR(waterRho(t)).toFixed(1)}`;
                }).join(' ');
                return (
                  <g>
                    <polyline points={pts} fill="none" stroke="#0284c7" strokeWidth="3.5" />
                    <line x1={mapT(4)} y1={mapR(1000)} x2={mapT(4)} y2="180" stroke="#10b981" strokeDasharray="4 3" strokeWidth="1.8" />
                    <text x={mapT(4)} y="196" textAnchor="middle" fontSize="10" fontWeight="900" fill="#059669">4°C (بیشینه چگالی)</text>
                    <circle cx={mapT(tWater)} cy={mapR(rhoNow)} r="7" fill="#ef4444" stroke="#fff" strokeWidth="2" />
                  </g>
                );
              })()}

              {/* Winter Lake Diagram on right */}
              <rect x="325" y="42" width="115" height="142" rx="10" fill="#0284c7" fillOpacity="0.28" stroke="#0369a1" strokeWidth="2" />
              <rect x="327" y="44" width="111" height="22" rx="4" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1.5" />
              <text x="382" y="59" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0369a1">لایه یخ (0°C)</text>
              <text x="382" y="88" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0284c7">1°C — 2°C</text>
              <text x="382" y="168" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#047857">کف دریاچه: 4°C</text>
              <text x="382" y="200" textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-slate-500">حفظ حیات آبزیان</text>
            </svg>
          )}
        </div>
      }
      controls={
        <div className="space-y-3.5">
          {mode === 'linear' && (
            <>
              <SliderControl label="انتخاب جنس فلز/شیشه" value={matIdx} min={0} max={solidAlphas.length - 1} step={1} displayValue={`${mat.name} (${(mat.alpha * 1e6).toFixed(1)}×10⁻⁶)`} accentClass="text-amber-600" onChange={setMatIdx} />
              <SliderControl label="طول اولیه میله" symbol="L_1" value={l1} min={0.5} max={5.0} step={0.5} unit="m" accentClass="text-indigo-600" onChange={setL1} />
              <SliderControl label="افزایش دما" symbol="\Delta T" value={dT} min={10} max={250} step={10} unit="°C" accentClass="text-rose-600" onChange={setDT} />
            </>
          )}
          {mode === 'overflow' && (
            <>
              <SliderControl label="گنجایش اولیه ظرف شیشه‌ای" symbol="V_1" value={v1} min={100} max={500} step={50} unit="cm³" accentClass="text-cyan-600" onChange={setV1} />
              <SliderControl label="ضریب انبساط حجمی مایع (×10⁻⁴)" symbol="\beta" value={Number((betaLiq * 1e4).toFixed(1))} min={1.8} max={12.0} step={0.5} unit="×10⁻⁴ /K" accentClass="text-amber-600" onChange={(v) => setBetaLiq(v * 1e-4)} />
              <SliderControl label="افزایش دما" symbol="\Delta T" value={dTOv} min={10} max={80} step={5} unit="°C" accentClass="text-rose-600" onChange={setDTOv} />
            </>
          )}
          {mode === 'water' && (
            <SliderControl label="دمای آب خالص (بازه غیرعادی)" symbol="\theta" value={tWater} min={0} max={10} step={0.5} unit="°C" accentClass="text-cyan-600" onChange={setTWater} />
          )}
        </div>
      }
      formula={
        <LiveFormulaCard
          title="فرمول زنده انبساط گرمایی"
          formulaTex={
            mode === 'linear'
              ? '\\Delta L = \\alpha L_1 \\Delta T, \\qquad \\Delta A = 2\\alpha A_1 \\Delta T'
              : mode === 'overflow'
              ? '\\Delta V_{\\text{سرریز}} = (\\beta_{\\text{مایع}} - 3\\alpha_{\\text{ظرف}}) V_1 \\Delta T'
              : '\\rho_{\\text{آب}}(4^\\circ\\text{C}) = \\rho_{\\max} \\approx 1000\\;\\text{kg/m}^3'
          }
          substitutedTex={
            mode === 'linear'
              ? `\\Delta L = (${(mat.alpha * 1e6).toFixed(1)}\\times 10^{-6})(${l1})(${dT}) = ${dLmm.toFixed(2)}\\;\\text{mm}`
              : mode === 'overflow'
              ? `\\Delta V_{\\text{سرریز}} = ${dVLiq.toFixed(2)} - ${dVGlass.toFixed(2)} = ${dVOverflow.toFixed(2)}\\;\\text{cm}^3`
              : `\\theta = ${tWater}^\\circ\\text{C} \\implies \\rho \\approx ${rhoNow.toFixed(2)}\\;\\text{kg/m}^3`
          }
          symbols={[
            { symbol: '\\alpha', meaning: 'ضریب انبساط طولی جامد', unit: '1/K' },
            { symbol: '\\beta', meaning: 'ضریب انبساط حجمی (برای جامد $3\\alpha$)', unit: '1/K' },
            { symbol: '\\Delta T', meaning: 'تغییر دما (سلسیوس یا کلوین)', unit: '°C یا K' },
          ]}
          insight="با گرم شدن یک صفحه فلزی سوراخ‌دار، سوراخ (حفره) نیز دقیقاً مانند خود فلز منبسط و بزرگ‌تر می‌شود!"
        />
      }
      metrics={
        mode === 'linear' ? (
          <>
            <MetricCard label="افزایش طول (ΔL)" value={dLmm.toFixed(2)} unit="mm" color="amber" />
            <MetricCard label="رشد مساحت حفره" value={`+${pctA.toFixed(3)}%`} color="rose" />
          </>
        ) : mode === 'overflow' ? (
          <>
            <MetricCard label="حجم سرریز مایع" value={dVOverflow.toFixed(2)} unit="cm³" color="amber" />
            <MetricCard label="انبساط ظرف شیشه‌ای" value={dVGlass.toFixed(2)} unit="cm³" color="cyan" />
          </>
        ) : (
          <>
            <MetricCard label="چگالی آب در این دما" value={rhoNow.toFixed(2)} unit="kg/m³" color="cyan" />
            <MetricCard label="رفتار حجم با گرم شدن" value={tWater < 4 ? 'منقبض می‌شود!' : 'منبسط می‌شود'} color={tWater < 4 ? 'emerald' : 'amber'} />
          </>
        )
      }
    />
  );
};

/* =========================================================
   LAB 4-3: Heat, Specific Heat & Thermal Equilibrium (ΣQ = 0)
   ========================================================= */
const metals4_3 = [
  { name: 'آلومینیم', c: 900, color: '#94a3b8' },
  { name: 'فولاد', c: 450, color: '#64748b' },
  { name: 'مس', c: 386, color: '#ea580c' },
  { name: 'نقره', c: 236, color: '#cbd5e1' },
  { name: 'سرب', c: 128, color: '#475569' },
];

export const Lab4_3: React.FC = () => {
  const [metalIdx, setMetalIdx] = useState(0); // Al
  const [m1, setM1] = useState(1.0); // kg metal
  const [t1, setT1] = useState(100); // °C metal
  const [m2, setM2] = useState(1.0); // kg water
  const [t2, setT2] = useState(20); // °C water

  const metal = metals4_3[metalIdx];
  const cWater = 4200;
  const c1Cap = m1 * metal.c;
  const c2Cap = m2 * cWater;
  const tEq = (c1Cap * t1 + c2Cap * t2) / (c1Cap + c2Cap);
  const qTransfer = c2Cap * (tEq - t2); // J absorbed by water

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-amber-50/40 dark:from-slate-900 dark:to-slate-950 space-y-2">
          <div className="text-center text-xs font-extrabold text-amber-700 dark:text-amber-300">
            <RichMathText text="گرماسنج عایق: تعیین دمای تعادل گرمایی فلز داغ و آب سرد ($\sum Q = 0$)" />
          </div>
          <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
            {/* Calorimeter Tank */}
            <rect x="45" y="42" width="220" height="156" rx="14" fill="#e0f2fe" stroke="#475569" strokeWidth="4" />
            <rect x="49" y="82" width="212" height="112" rx="10" fill="#38bdf8" fillOpacity="0.45" />

            {/* Hot Metal Block inside water */}
            <rect x="115" y="124" width="80" height="58" rx="10" fill={metal.color} stroke="#1e293b" strokeWidth="2.5" />
            <text x="155" y="148" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">{metal.name}</text>
            <text x="155" y="166" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fef08a">{t1}°C → {tEq.toFixed(1)}°C</text>

            {/* Heat Flow arrows out of hot metal */}
            <path d="M 110 150 L 82 150" stroke="#ef4444" strokeWidth="3" strokeDasharray="4 2" />
            <path d="M 200 150 L 228 150" stroke="#ef4444" strokeWidth="3" strokeDasharray="4 2" />
            <path d="M 155 120 L 155 96" stroke="#ef4444" strokeWidth="3" strokeDasharray="4 2" />

            <text x="155" y="66" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#0369a1">
              آب: {m2.toFixed(1)} kg ({t2}°C → {tEq.toFixed(1)}°C)
            </text>

            {/* Equilibrium Panel */}
            <rect x="285" y="42" width="155" height="156" rx="14" className="fill-white/95 dark:fill-slate-800/95 stroke-amber-200 dark:stroke-amber-800" />
            <text x="362" y="68" textAnchor="middle" fontSize="11" fontWeight="900" fill="#d97706">دمای تعادل نهایی</text>
            <text x="362" y="102" textAnchor="middle" fontSize="22" fontWeight="900" fill="#059669">{tEq.toFixed(1)} °C</text>
            <text x="362" y="130" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-slate-500">
              گرمای مبادله‌شده:
            </text>
            <text x="362" y="150" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#ef4444">
              {(qTransfer / 1000).toFixed(1)} kJ
            </text>
            <text x="362" y="176" textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-slate-400">
              نزدیک‌تر به جسم با C = mc بیشتر!
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-3">
          <SliderControl label="جنس فلز داغ" value={metalIdx} min={0} max={metals4_3.length - 1} step={1} displayValue={`${metal.name} (c=${metal.c})`} accentClass="text-amber-600" onChange={setMetalIdx} />
          <SliderControl label="جرم فلز" symbol="m_1" value={m1} min={0.5} max={4.0} step={0.5} unit="kg" onChange={setM1} />
          <SliderControl label="دمای اولیه فلز" symbol="\theta_1" value={t1} min={40} max={150} step={10} unit="°C" accentClass="text-rose-600" onChange={setT1} />
          <SliderControl label="جرم آب سرد" symbol="m_2" value={m2} min={0.5} max={3.0} step={0.5} unit="kg" accentClass="text-cyan-600" onChange={setM2} />
          <SliderControl label="دمای اولیه آب" symbol="\theta_2" value={t2} min={5} max={35} step={5} unit="°C" accentClass="text-cyan-600" onChange={setT2} />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="معادله دمای تعادل گرمایی (روابط ۴-۷ و ۴-۸)"
          formulaTex="Q_1 + Q_2 = 0 \implies \theta_e = \frac{m_1 c_1 \theta_1 + m_2 c_2 \theta_2}{m_1 c_1 + m_2 c_2}"
          substitutedTex={`\\theta_e = \\frac{(${c1Cap.toFixed(0)})(${t1}) + (${c2Cap.toFixed(0)})(${t2})}{${c1Cap.toFixed(0)} + ${c2Cap.toFixed(0)}} = ${tEq.toFixed(1)}^\\circ\\text{C}`}
          symbols={[
            { symbol: 'c_1, c_2', meaning: 'گرمای ویژه فلز و آب ($4200\\;\\text{J/(kg}\\cdot\\text{K)}$)', unit: 'J/(kg·K)' },
            { symbol: 'C = mc', meaning: 'ظرفیت گرمایی هر جسم', unit: 'J/K' },
            { symbol: '\\theta_e', meaning: 'دمای تعادل نهایی مجموعه', unit: '°C' },
          ]}
          insight="چون گرمای ویژه آب بسیار بزرگ است ($4200$ در برابر $386$ مس)، دمای تعادل همواره بسیار نزدیک به دمای اولیه آب می‌ماند!"
        />
      }
      metrics={
        <>
          <MetricCard label="دمای تعادل (θ_e)" value={tEq.toFixed(1)} unit="°C" color="emerald" />
          <MetricCard label="گرمای مبادله‌شده" value={(qTransfer / 1000).toFixed(1)} unit="kJ" color="amber" />
        </>
      }
    />
  );
};
