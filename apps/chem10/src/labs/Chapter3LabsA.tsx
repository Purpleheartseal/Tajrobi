import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
} from '../components/LabUI';

/* =========================================================
   LAB 3-1: Solutions, ppm & Mass Percent (% w/w)
   ========================================================= */
export const Lab3_1: React.FC = () => {
  const [mode, setMode] = useState<'ppm' | 'masspct'>('ppm');
  // ppm mode: mg of dissolved O2 or F- in kg of water
  const [soluteMg, setSoluteMg] = useState(67.5);
  const [waterKg, setWaterKg] = useState(9.0);
  // mass percent mode: g of KCl in g of water (p.96 book example: 8g KCl + 42g H2O = 50g -> 16%)
  const [saltG, setSaltG] = useState(8);
  const [solventG, setSolventG] = useState(42);

  const ppmVal = soluteMg / waterKg;
  const ppmAsPct = ppmVal / 1e4;
  const fishSafe = ppmVal >= 5;

  const totalSolG = saltG + solventG;
  const massPct = (saltG / totalSolG) * 100;
  const pctAsPpm = massPct * 1e4;

  const tintAlpha =
    mode === 'ppm'
      ? Math.min(0.55, 0.08 + (ppmVal / 25) * 0.45)
      : Math.min(0.75, 0.1 + (massPct / 40) * 0.65);

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'ppm', label: 'غلظت بسیار رقیق (ppm)' },
                { value: 'masspct', label: 'درصد جرمی (% w/w)' },
              ]}
            />
          </div>

          <svg viewBox="0 0 450 225" className="w-full h-auto max-h-[245px]">
            {/* Beaker */}
            <path
              d="M 140 42 L 140 175 Q 140 188 154 188 L 296 188 Q 310 188 310 175 L 310 42"
              fill="none"
              stroke="#64748b"
              strokeWidth="3"
            />
            {/* Liquid inside */}
            <rect
              x="144"
              y="76"
              width="162"
              height="109"
              rx="8"
              fill={mode === 'ppm' ? '#06b6d4' : '#7c3aed'}
              opacity={tintAlpha}
            />
            <line x1="144" y1="76" x2="306" y2="76" stroke={mode === 'ppm' ? '#0891b2' : '#7c3aed'} strokeWidth="2" />

            {/* Solute particles inside beaker */}
            {Array.from({ length: Math.min(30, Math.max(3, Math.round((mode === 'ppm' ? ppmVal : massPct) * 1.1))) }, (_, i) => (
              <circle
                key={i}
                cx={156 + ((i * 31) % 138)}
                cy={88 + ((i * 23) % 86)}
                r="3.8"
                fill={mode === 'ppm' ? '#0284c7' : '#6d28d9'}
                opacity="0.85"
              />
            ))}

            {/* Center concentration overlay */}
            <rect x="166" y="106" width="118" height="48" rx="10" className="fill-white/90 dark:fill-slate-900/90" stroke="#cbd5e1" strokeWidth="1.2" />
            <text x="225" y="128" textAnchor="middle" fontSize="16" fontWeight="900" fill={mode === 'ppm' ? '#0284c7' : '#7c3aed'}>
              {mode === 'ppm' ? `${ppmVal.toFixed(2)} ppm` : `${massPct.toFixed(1)} %`}
            </text>
            <text x="225" y="146" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-slate-500 dark:fill-slate-400">
              {mode === 'ppm' ? `${soluteMg} mg / ${waterKg} kg` : `${saltG}g در ${totalSolG}g محلول`}
            </text>

            {/* Fish survival indicator in ppm mode */}
            {mode === 'ppm' && (
              <g>
                <rect
                  x="16"
                  y="74"
                  width="110"
                  height="64"
                  rx="12"
                  className="fill-white dark:fill-slate-800"
                  stroke={fishSafe ? '#10b981' : '#ef4444'}
                  strokeWidth="1.8"
                />
                <text x="71" y="96" textAnchor="middle" fontSize="10.5" fontWeight="800" className="fill-slate-500 dark:fill-slate-400">
                  زیست ماهی‌ها (O₂)
                </text>
                <text x="71" y="118" textAnchor="middle" fontSize="12" fontWeight="900" fill={fishSafe ? '#059669' : '#dc2626'}>
                  {fishSafe ? 'مناسب (> 5 ppm)' : 'خطرناک (< 5 ppm)'}
                </text>
              </g>
            )}

            {/* Digital scale base under beaker */}
            <rect x="128" y="192" width="194" height="22" rx="6" fill="#334155" />
            <text x="225" y="207" textAnchor="middle" fontSize="11" fontWeight="900" fill="#4ade80" fontFamily="monospace">
              {mode === 'ppm' ? `جرم کل ≈ ${waterKg.toFixed(1)} kg` : `جرم محلول = ${totalSolG.toFixed(1)} g`}
            </text>
          </svg>
        </div>
      }
      controls={
        mode === 'ppm' ? (
          <div className="space-y-4">
            <SliderControl
              label="جرم حل‌شونده (مثلاً اکسیژن)"
              symbol="m_{\text{solute}}"
              value={soluteMg}
              min={1}
              max={150}
              step={0.5}
              unit="mg"
              accentClass="text-cyan-600"
              onChange={setSoluteMg}
            />
            <SliderControl
              label="جرم محلول (آب)"
              symbol="m_{\text{sol}}"
              value={waterKg}
              min={1}
              max={20}
              step={0.5}
              unit="kg"
              accentClass="text-indigo-600"
              onChange={setWaterKg}
            />
          </div>
        ) : (
          <div className="space-y-4">
            <SliderControl
              label="جرم حل‌شونده (نمک)"
              symbol="m_{\text{solute}}"
              value={saltG}
              min={1}
              max={40}
              step={1}
              unit="g"
              accentClass="text-violet-600"
              onChange={setSaltG}
            />
            <SliderControl
              label="جرم حلال (آب خالص)"
              symbol="m_{\text{solvent}}"
              value={solventG}
              min={10}
              max={150}
              step={2}
              unit="g"
              accentClass="text-cyan-600"
              onChange={setSolventG}
            />
            <div className="rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-2.5 text-xs text-amber-800 dark:text-amber-200">
              تله کنکور: مخرج درصد جرمی <strong>جرم کل محلول ({totalSolG} g)</strong> است، نه جرم آب ({solventG} g)!
            </div>
          </div>
        )
      }
      formula={
        mode === 'ppm' ? (
          <LiveFormulaCard
            title="رابطه قسمت در میلیون (ppm) و هم‌ارزی mg/kg"
            formulaTex="\text{ppm} = \frac{m_{\text{حل‌شونده}}}{m_{\text{محلول}}} \times 10^6 = \frac{m_{\text{حل‌شونده}}(\text{mg})}{m_{\text{محلول}}(\text{kg})}"
            substitutedTex={`\\text{ppm} = \\frac{${soluteMg}\\;\\text{mg}}{${waterKg}\\;\\text{kg}} = ${ppmVal.toFixed(2)}\\;\\text{ppm}`}
            symbols={[
              { symbol: '\\text{ppm}', meaning: 'گرم حل‌شونده در یک میلیون گرم محلول', unit: 'ppm' },
              { symbol: 'm_{\\text{حل‌شونده}}', meaning: 'جرم ماده حل‌شده در محلول', unit: 'mg یا g' },
              { symbol: 'm_{\\text{محلول}}', meaning: 'جرم کل محلول (حلال + حل‌شونده)', unit: 'kg یا g' },
            ]}
            insight="وقتی جرم حل‌شونده برحسب میلی‌گرم و جرم محلول برحسب کیلوگرم داده شود، حاصل تقسیم آن‌ها مستقیماً برابر $\text{ppm}$ است!"
          />
        ) : (
          <LiveFormulaCard
            title="رابطه درصد جرمی و تبدیل آن به ppm"
            formulaTex="\%\,(w/w) = \frac{m_{\text{حل‌شونده}}}{m_{\text{حلال}} + m_{\text{حل‌شونده}}} \times 100, \qquad \text{ppm} = \%\,(w/w) \times 10^4"
            substitutedTex={`\\%(w/w) = \\frac{${saltG}}{${solventG} + ${saltG}} \\times 100 = \\frac{${saltG}}{${totalSolG}} \\times 100 = ${massPct.toFixed(2)}\\%`}
            symbols={[
              { symbol: '\\%(w/w)', meaning: 'گرم حل‌شونده در $100\\;\\text{g}$ محلول', unit: '%' },
              { symbol: 'm_{\\text{حلال}}', meaning: 'جرم حلال خالص (آب)', unit: 'g' },
              { symbol: 'm_{\\text{محلول}}', meaning: 'مجموع جرم حلال و حل‌شونده', unit: 'g' },
            ]}
            insight="مثالی از صفحه ۹۶ کتاب: با افزودن $8\;\text{g}$ پتاسیم کلرید به $42\;\text{g}$ آب، دقیقاً $50\;\text{g}$ محلول با درصد جرمی $16\%$ به دست می‌آید."
          />
        )
      }
      metrics={
        mode === 'ppm' ? (
          <>
            <MetricCard label="غلظت برحسب ppm" value={ppmVal.toFixed(2)} unit="ppm" color="cyan" />
            <MetricCard label="معادل درصد جرمی" value={ppmAsPct.toFixed(5)} unit="%" color="violet" />
            <MetricCard label="وضعیت اکسیژن ماهی" value={fishSafe ? 'مناسب ✓' : 'ناکافی ✗'} color={fishSafe ? 'emerald' : 'rose'} />
            <MetricCard label="در ۱ میلیون گرم آب" value={ppmVal.toFixed(2)} unit="g" color="amber" />
          </>
        ) : (
          <>
            <MetricCard label="درصد جرمی" value={massPct.toFixed(2)} unit="%" color="violet" />
            <MetricCard label="جرم کل محلول" value={`${totalSolG}`} unit="g" sublabel="$m_{\text{حلال}} + m_{\text{حل‌شونده}}$" color="indigo" />
            <MetricCard label="معادل ppm" value={Math.round(pctAsPpm).toLocaleString()} unit="ppm" color="cyan" />
            <MetricCard label="در ۱۰۰ گرم محلول" value={massPct.toFixed(1)} unit="g نمک" color="emerald" />
          </>
        )
      }
    />
  );
};

/* =========================================================
   LAB 3-2: Molarity, Dilution (M1V1 = M2V2) & Ion Concentration
   ========================================================= */
const IONIC_SALTS = [
  { id: 'NaCl', label: 'NaCl', M: 58.5, cat: 'Na⁺', catN: 1, ani: 'Cl⁻', aniN: 1 },
  { id: 'CaCl2', label: 'CaCl₂', M: 111, cat: 'Ca²⁺', catN: 1, ani: 'Cl⁻', aniN: 2 },
  { id: 'Na2SO4', label: 'Na₂SO₄', M: 142, cat: 'Na⁺', catN: 2, ani: 'SO₄²⁻', aniN: 1 },
  { id: 'AlCl3', label: 'AlCl₃', M: 133.5, cat: 'Al³⁺', catN: 1, ani: 'Cl⁻', aniN: 3 },
  { id: 'Al2(SO4)3', label: 'Al₂(SO₄)₃', M: 342, cat: 'Al³⁺', catN: 2, ani: 'SO₄²⁻', aniN: 3 },
];

export const Lab3_2: React.FC = () => {
  const [saltId, setSaltId] = useState('CaCl2');
  const [m1, setM1] = useState(0.8);
  const [v1, setV1] = useState(100); // mL
  const [vAdd, setVAdd] = useState(100); // added pure water mL

  const salt = IONIC_SALTS.find((s) => s.id === saltId) || IONIC_SALTS[0];
  const v2 = v1 + vAdd;
  const moles = (m1 * v1) / 1000;
  const massSolute = moles * salt.M;
  const m2 = (m1 * v1) / v2;
  const catM = m2 * salt.catN;
  const aniM = m2 * salt.aniN;

  const h1 = Math.min(115, 22 + (v1 / 400) * 100);
  const h2 = Math.min(115, 22 + (v2 / 400) * 100);
  const a1 = Math.min(0.85, 0.15 + m1 * 0.35);
  const a2 = Math.min(0.85, 0.15 + m2 * 0.35);

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex flex-wrap justify-center gap-1.5">
            {IONIC_SALTS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSaltId(s.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                  saltId === s.id
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
            {/* Initial beaker (left) */}
            <path d="M 52 52 L 52 174 Q 52 184 62 184 L 154 184 Q 164 184 164 174 L 164 52" fill="none" stroke="#64748b" strokeWidth="2.8" />
            <rect x="55" y={181 - h1} width="106" height={h1} rx="5" fill="#7c3aed" opacity={a1} />
            <text x="108" y="34" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#6d28d9">
              محلول اولیه (۱)
            </text>
            <text x="108" y="203" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-700 dark:fill-slate-200">
              M₁={m1.toFixed(2)} M | V₁={v1} mL
            </text>

            {/* Plus water arrow */}
            <line x1="178" y1="120" x2="262" y2="120" stroke="#06b6d4" strokeWidth="3" />
            <polygon points="270,120 258,113 258,127" fill="#06b6d4" />
            <rect x="178" y="84" width="84" height="24" rx="8" fill="#cffafe" stroke="#06b6d4" strokeWidth="1.5" />
            <text x="220" y="100" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#0e7490">
              +{vAdd} mL آب
            </text>
            <text x="220" y="144" textAnchor="middle" fontSize="10" fontWeight="800" className="fill-slate-500 dark:fill-slate-400">
              n = {moles.toFixed(3)} mol ثابت!
            </text>

            {/* Diluted beaker (right) */}
            <path d="M 284 52 L 284 174 Q 284 184 294 184 L 386 184 Q 396 184 396 174 L 396 52" fill="none" stroke="#64748b" strokeWidth="2.8" />
            <rect x="287" y={181 - h2} width="106" height={h2} rx="5" fill="#7c3aed" opacity={a2} />
            <text x="340" y="34" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#059669">
              محلول رقیق‌شده (۲)
            </text>
            <text x="340" y="203" textAnchor="middle" fontSize="11" fontWeight="800" fill="#059669">
              M₂={m2.toFixed(2)} M | V₂={v2} mL
            </text>

            {/* Same number of solute particles in both beakers to illustrate conservation of moles! */}
            {Array.from({ length: 12 }, (_, i) => (
              <g key={i}>
                <circle
                  cx={66 + ((i * 23) % 84)}
                  cy={172 - ((i * 19) % Math.max(18, h1 - 12))}
                  r="3.2"
                  fill="#ffffff"
                  stroke="#4c1d95"
                  strokeWidth="1.2"
                />
                <circle
                  cx={298 + ((i * 23) % 84)}
                  cy={172 - ((i * 27) % Math.max(18, h2 - 12))}
                  r="3.2"
                  fill="#ffffff"
                  stroke="#4c1d95"
                  strokeWidth="1.2"
                />
              </g>
            ))}
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <SliderControl
            label="غلظت مولی اولیه"
            symbol="M_1"
            value={m1}
            min={0.2}
            max={2.0}
            step={0.1}
            unit="mol/L"
            accentClass="text-violet-600"
            onChange={setM1}
          />
          <SliderControl
            label="حجم اولیه محلول"
            symbol="V_1"
            value={v1}
            min={50}
            max={250}
            step={25}
            unit="mL"
            accentClass="text-indigo-600"
            onChange={setV1}
          />
          <SliderControl
            label="حجم آب مقطر اضافه‌شده"
            symbol="V_{\text{آب}}"
            value={vAdd}
            min={0}
            max={300}
            step={25}
            unit="mL"
            accentClass="text-cyan-600"
            onChange={setVAdd}
          />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="قانون رقیق‌سازی (پایستگی مول حل‌شونده) و غلظت یون‌ها"
          formulaTex="M_1 V_1 = M_2 V_2 \quad (V_2 = V_1 + V_{\text{آب}}), \qquad n = M_1 V_1(\text{L})"
          substitutedTex={`${m1.toFixed(2)} \\times ${v1} = M_2 \\times ${v2} \\;\\Longrightarrow\\; M_2 = ${m2.toFixed(3)}\\;\\text{mol}\\cdot\\text{L}^{-1}`}
          symbols={[
            { symbol: 'M_1, M_2', meaning: 'غلظت مولی پیش و پس از افزودن آب', unit: 'mol/L' },
            { symbol: 'V_1, V_2', meaning: 'حجم اولیه و حجم نهایی کل محلول', unit: 'mL یا L' },
            { symbol: 'n', meaning: 'شمار مول ثابت حل‌شونده در هر دو بشر', unit: 'mol' },
          ]}
          insight={`در محلول نهایی ${salt.label} با غلظت $${m2.toFixed(2)}\\;\\text{M}$، غلظت کاتیون ${salt.cat} برابر $${catM.toFixed(2)}\\;\\text{M}$ و غلظت آنیون ${salt.ani} برابر $${aniM.toFixed(2)}\\;\\text{M}$ است!`}
        />
      }
      metrics={
        <>
          <MetricCard label="غلظت نهایی ($M_2$)" value={m2.toFixed(2)} unit="mol/L" color="emerald" />
          <MetricCard label={`غلظت ${salt.cat}`} value={catM.toFixed(2)} unit="mol/L" sublabel={`ضریب ${salt.catN}`} color="cyan" />
          <MetricCard label={`غلظت ${salt.ani}`} value={aniM.toFixed(2)} unit="mol/L" sublabel={`ضریب ${salt.aniN}`} color="violet" />
          <MetricCard label="جرم نمک حل‌شده" value={massSolute.toFixed(2)} unit="g" sublabel={`$${moles.toFixed(3)}\\;\\text{mol}$`} color="amber" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 3-3: Solubility Curves & Crystallization Beaker
   ========================================================= */
interface SaltCurve {
  id: string;
  label: string;
  color: string;
  fn: (t: number) => number; // g per 100g H2O at theta in [0..100]
  formulaHint: string;
}

const SALT_CURVES: SaltCurve[] = [
  {
    id: 'NaNO3',
    label: 'NaNO₃',
    color: '#ef4444',
    fn: (t) => 0.8 * t + 72,
    formulaHint: 'S = 0.8\\theta + 72 \\;(\\text{خطی صعودی})',
  },
  {
    id: 'KNO3',
    label: 'KNO₃',
    color: '#8b5cf6',
    fn: (t) => 13 + 0.42 * t + 0.0155 * t * t,
    formulaHint: '\\text{افزایش شدید و غیرخطی با دما}',
  },
  {
    id: 'KCl',
    label: 'KCl',
    color: '#0284c7',
    fn: (t) => 27 + 0.317 * t,
    formulaHint: 'S \\approx 0.32\\theta + 27 \\;(\\text{خطی ملایم})',
  },
  {
    id: 'NaCl',
    label: 'NaCl',
    color: '#10b981',
    fn: (t) => 35.7 + 0.035 * t,
    formulaHint: '\\text{وابستگی بسیار ناچیز به دما (}\\approx 36\\text{–}39\\text{)}',
  },
  {
    id: 'Li2SO4',
    label: 'Li₂SO₄',
    color: '#f59e0b',
    fn: (t) => 35 - 0.085 * t,
    formulaHint: '\\text{نزولی! با افزایش دما کاهش می‌یابد}',
  },
];

export const Lab3_3: React.FC = () => {
  const [saltId, setSaltId] = useState('KNO3');
  const [temp, setTemp] = useState(40);
  const [addedMass, setAddedMass] = useState(80); // g added into 100g water

  const salt = SALT_CURVES.find((s) => s.id === saltId) || SALT_CURVES[0];
  const S = Number(salt.fn(temp).toFixed(1));
  const dissolved = Math.min(addedMass, S);
  const precipitate = Math.max(0, Number((addedMass - S).toFixed(1)));
  const satPct = (S / (100 + S)) * 100;

  const status =
    Math.abs(addedMass - S) < 1.5
      ? 'محلول سیرشده (روی منحنی)'
      : addedMass < S
      ? 'محلول سیرنشده (زیر منحنی)'
      : 'سیرشده + رسوب / فراسیرشده (بالای منحنی)';

  // SVG plot helpers: x in [48..328] for T 0..100; y in [190..26] for S 0..160
  const mapT = (t: number) => 48 + (t / 100) * 276;
  const mapS = (s: number) => 190 - (Math.min(s, 160) / 160) * 164;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex flex-wrap justify-center gap-1.5">
            {SALT_CURVES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSaltId(s.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                  saltId === s.id
                    ? 'text-white border-transparent shadow-sm'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
                style={saltId === s.id ? { background: s.color } : undefined}
              >
                {s.label}
              </button>
            ))}
          </div>

          <svg viewBox="0 0 460 228" className="w-full h-auto max-h-[250px]">
            {/* Grid & Axes */}
            {[0, 40, 80, 120, 160].map((sv) => (
              <g key={sv}>
                <line x1="48" y1={mapS(sv)} x2="324" y2={mapS(sv)} stroke="#cbd5e1" strokeWidth="0.8" strokeDasharray="3 3" />
                <text x="42" y={mapS(sv) + 3.5} textAnchor="end" fontSize="9.5" className="fill-slate-500 dark:fill-slate-400">
                  {sv}
                </text>
              </g>
            ))}
            {[0, 20, 40, 60, 80, 100].map((tv) => (
              <g key={tv}>
                <line x1={mapT(tv)} y1="26" x2={mapT(tv)} y2="190" stroke="#cbd5e1" strokeWidth="0.8" strokeDasharray="3 3" />
                <text x={mapT(tv)} y="205" textAnchor="middle" fontSize="9.5" className="fill-slate-500 dark:fill-slate-400">
                  {tv}°
                </text>
              </g>
            ))}
            <line x1="48" y1="26" x2="48" y2="190" stroke="#475569" strokeWidth="2" />
            <line x1="48" y1="190" x2="328" y2="190" stroke="#475569" strokeWidth="2" />
            <text x="186" y="221" textAnchor="middle" fontSize="10.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
              دما (°C) — انحلال‌پذیری در 100g آب
            </text>

            {/* All 5 curves */}
            {SALT_CURVES.map((c) => {
              const pts = Array.from({ length: 26 }, (_, i) => {
                const t = i * 4;
                const val = c.fn(t);
                if (val > 160) return null;
                return `${mapT(t).toFixed(1)},${mapS(val).toFixed(1)}`;
              })
                .filter(Boolean)
                .join(' ');
              const active = c.id === saltId;
              return (
                <polyline
                  key={c.id}
                  points={pts}
                  fill="none"
                  stroke={c.color}
                  strokeWidth={active ? 3.5 : 1.5}
                  opacity={active ? 1 : 0.35}
                />
              );
            })}

            {/* Current state point (temp, addedMass) */}
            <line x1={mapT(temp)} y1="190" x2={mapT(temp)} y2={mapS(addedMass)} stroke={salt.color} strokeWidth="1.2" strokeDasharray="4 3" />
            <circle cx={mapT(temp)} cy={mapS(S)} r="5" fill={salt.color} stroke="#fff" strokeWidth="1.5" />
            <circle cx={mapT(temp)} cy={mapS(addedMass)} r="6.5" fill={precipitate > 0 ? '#ef4444' : '#10b981'} stroke="#fff" strokeWidth="2" />

            {/* Live mini beaker on right showing precipitate pile */}
            <path d="M 352 62 L 352 178 Q 352 188 362 188 L 434 188 Q 444 188 444 178 L 444 62" fill="none" stroke="#64748b" strokeWidth="2.5" />
            <rect x="355" y="92" width="86" height="93" rx="6" fill={salt.color} opacity="0.2" />
            {/* Crystal pile at bottom */}
            {precipitate > 0 && (
              <path
                d={`M 358 184 Q 398 ${184 - Math.min(46, 8 + precipitate * 0.55)} 438 184 Z`}
                fill={salt.color}
                opacity="0.92"
              />
            )}
            <text x="398" y="48" textAnchor="middle" fontSize="11" fontWeight="900" fill={salt.color}>
              بشر 100g آب
            </text>
            <text x="398" y="206" textAnchor="middle" fontSize="10.5" fontWeight="900" fill={precipitate > 0 ? '#dc2626' : '#059669'}>
              {precipitate > 0 ? `رسوب: ${precipitate} g` : 'بدون رسوب ✓'}
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <SliderControl
            label="دمای آب (سرد یا گرم کردن)"
            symbol="\theta"
            value={temp}
            min={0}
            max={95}
            step={5}
            unit="°C"
            accentClass="text-rose-500"
            onChange={setTemp}
          />
          <SliderControl
            label="جرم نمک افزوده‌شده به 100g آب"
            symbol="m"
            value={addedMass}
            min={10}
            max={150}
            step={2}
            unit="g"
            accentClass="text-violet-600"
            onChange={setAddedMass}
          />
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
            وضعیت محلول در دمای <strong>{temp}°C</strong>: <strong className="text-indigo-600 dark:text-indigo-400">{status}</strong>
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="انحلال‌پذیری و درصد جرمی محلول سیرشده در این دما"
          formulaTex={`\\%(w/w)_{\\text{سیرشده}} = \\frac{S}{100 + S} \\times 100, \\qquad ${salt.formulaHint}`}
          substitutedTex={`S(${temp}^\\circ\\text{C}) = ${S}\\;\\text{g / 100g H}_2\\text{O} \\;\\Longrightarrow\\; \\%(w/w)_{\\text{سیرشده}} = \\frac{${S}}{${(100 + S).toFixed(1)}} \\times 100 = ${satPct.toFixed(1)}\\%`}
          symbols={[
            { symbol: 'S', meaning: 'انحلال‌پذیری نمک در $100\\;\\text{g}$ آب در دمای $\\theta$', unit: 'g/100g آب' },
            { symbol: 'm_{\\text{رسوب}}', meaning: 'مقدار نمک اضافی ته‌نشین‌شده ($m - S$ وقتی $m>S$)', unit: 'g' },
          ]}
          insight="نمک $\text{Li}_2\text{SO}_4$ را انتخاب کنید و دما را بالا ببرید: می‌بینید که برعکس بقیه نمک‌ها، با **گرم کردن** محلول سیرشده آن، رسوب تشکیل می‌شود!"
        />
      }
      metrics={
        <>
          <MetricCard label={`انحلال‌پذیری ${salt.label}`} value={`${S}`} unit="g/100g" color="violet" />
          <MetricCard label="نمک حل‌شده در آب" value={dissolved.toFixed(1)} unit="g" color="emerald" />
          <MetricCard label="بلور ته‌نشین‌شده" value={precipitate.toFixed(1)} unit="g" color={precipitate > 0 ? 'rose' : 'cyan'} />
          <MetricCard label="درصد جرمی سیرشده" value={satPct.toFixed(1)} unit="%" color="amber" />
        </>
      }
    />
  );
};
