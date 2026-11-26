import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
  formatSci,
  formatSciPlain,
} from '../components/LabUI';
import { RichMathText } from '../components/MathTex';

/* =========================================================
   LAB 1-1: Soap Micelle, Hard Water Precipitation & Colloid Light Beam
   ========================================================= */
export const Lab1_1: React.FC = () => {
  const [mode, setMode] = useState<'wash' | 'colloid'>('wash');
  const [cleaner, setCleaner] = useState<'soap' | 'detergent'>('soap');
  const [hardness, setHardness] = useState(40); // mmol/L Ca2+/Mg2+
  const [temp, setTemp] = useState(40); // °C
  const [hasEnzyme, setHasEnzyme] = useState(true);
  const [fabric, setFabric] = useState<'cotton' | 'polyester'>('cotton');

  const [mixType, setMixType] = useState<'solution' | 'colloid' | 'suspension'>('colloid');

  // Wash calculations (for 100 mmol soap/detergent in 1 L)
  const initialSoapMmol = 100;
  const precipMmol = cleaner === 'soap' ? Math.min(hardness, initialSoapMmol / 2) : 0;
  const activeRatio = Math.max(0, (initialSoapMmol - 2 * precipMmol) / initialSoapMmol);
  const foamCm =
    cleaner === 'soap'
      ? Math.max(0.5, Number((activeRatio * 8.5 * (0.7 + temp / 100)).toFixed(1)))
      : Number((9.2 * (0.75 + temp / 120)).toFixed(1));

  // Remaining stain % based on textbook table p.9 + hard water penalty
  const baseRemain =
    (fabric === 'cotton' ? 25 : 40) -
    (temp - 30) * 0.8 -
    (hasEnzyme ? 15 : 0) -
    (cleaner === 'detergent' ? 8 : 0) +
    (cleaner === 'soap' ? hardness * 0.45 : 0);
  const stainRemain = Math.max(0, Math.min(95, Math.round(baseRemain)));
  const cleanEff = 100 - stainRemain;

  const mixInfo = {
    solution: {
      name: 'محلول (مثلاً مس(II) سولفات در آب)',
      homo: 'همگن',
      light: 'نور را عبور می‌دهد (پخش نمی‌کند)',
      stability: 'پایدار (ته‌نشین نمی‌شود)',
      particles: 'یون‌ها و مولکول‌های بسیار ریز',
      beamOpacity: 0.08,
      bg: '#0ea5e9',
    },
    colloid: {
      name: 'کلوئید (شیر، ژله، آب+روغن+صابون)',
      homo: 'ناهمگن (به‌ظاهر همگن)',
      light: 'نور را پخش می‌کند (اثر تیندال)',
      stability: 'پایدار (ته‌نشین نمی‌شود)',
      particles: 'توده‌های مولکولی درشت‌تر از محلول',
      beamOpacity: 0.72,
      bg: '#f59e0b',
    },
    suspension: {
      name: 'سوسپانسیون (شربت معده، آب و گل)',
      homo: 'ناهمگن',
      light: 'نور را پخش می‌کند / کدر',
      stability: 'ناپایدار (ته‌نشین می‌شود)',
      particles: 'ذره‌های ریز ماده (بسیار درشت)',
      beamOpacity: 0.9,
      bg: '#94a3b8',
    },
  }[mixType];

  const foamHeightPx = Math.min(46, foamCm * 4.2);
  const precipHeightPx = Math.min(28, precipMmol * 0.55);

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'wash', label: 'عملکرد شوینده و آب سخت' },
                { value: 'colloid', label: 'آزمایش نور: محلول، کلوئید و سوسپانسیون' },
              ]}
            />
          </div>

          {mode === 'wash' ? (
            <svg viewBox="0 0 460 245" className="w-full h-auto max-h-[260px]">
              {/* Beaker */}
              <rect
                x="45"
                y="42"
                width="200"
                height="178"
                rx="12"
                fill="#e0f2fe"
                className="dark:fill-sky-950/60"
                stroke="#0284c7"
                strokeWidth="2.5"
              />
              {/* Foam layer */}
              <rect
                x="47"
                y={44}
                width="196"
                height={foamHeightPx}
                rx="8"
                fill="#ffffff"
                opacity="0.92"
              />
              {Array.from({ length: 12 }).map((_, i) => (
                <circle
                  key={i}
                  cx={60 + i * 16}
                  cy={44 + foamHeightPx - 4 - (i % 3) * 4}
                  r={4 + (i % 3)}
                  fill="#bae6fd"
                  opacity="0.7"
                />
              ))}
              <text x="145" y="34" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0369a1">
                کف تشکیل‌شده: {foamCm} cm
              </text>

              {/* Grease droplet being emulsified */}
              <circle
                cx="145"
                cy="138"
                r={Math.max(10, 26 * (1 - cleanEff / 140))}
                fill="#f59e0b"
                stroke="#b45309"
                strokeWidth="1.5"
              />
              <text x="145" y="142" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">
                چربی
              </text>

              {/* Surrounding amphiphilic soap/detergent molecules (micelle) */}
              {Array.from({ length: 10 }).map((_, i) => {
                const ang = (i * Math.PI * 2) / 10;
                const rInner = Math.max(12, 27 * (1 - cleanEff / 140));
                const rOuter = rInner + 22;
                const x1 = 145 + Math.cos(ang) * rInner;
                const y1 = 138 + Math.sin(ang) * rInner;
                const x2 = 145 + Math.cos(ang) * rOuter;
                const y2 = 138 + Math.sin(ang) * rOuter;
                return (
                  <g key={i} opacity={Math.max(0.25, activeRatio)}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#ea580c" strokeWidth="2.2" />
                    <circle
                      cx={x2}
                      cy={y2}
                      r="4.5"
                      fill={cleaner === 'soap' ? '#0284c7' : '#7c3aed'}
                      stroke="#fff"
                      strokeWidth="1"
                    />
                  </g>
                );
              })}

              {/* Hard water Ca2+/Mg2+ ions */}
              {hardness > 0 &&
                Array.from({ length: Math.min(8, Math.ceil(hardness / 12)) }).map((_, i) => (
                  <g key={i}>
                    <circle cx={65 + (i % 4) * 52} cy={98 + Math.floor(i / 4) * 78} r="7" fill="#ef4444" opacity="0.85" />
                    <text
                      x={65 + (i % 4) * 52}
                      y={101 + Math.floor(i / 4) * 78}
                      textAnchor="middle"
                      fontSize="7"
                      fontWeight="900"
                      fill="#fff"
                    >
                      Ca²⁺
                    </text>
                  </g>
                ))}

              {/* Precipitate layer at bottom */}
              {precipHeightPx > 0 && (
                <g>
                  <rect
                    x="47"
                    y={218 - precipHeightPx}
                    width="196"
                    height={precipHeightPx}
                    rx="6"
                    fill="#f8fafc"
                    stroke="#cbd5e1"
                    strokeWidth="1"
                  />
                  <text
                    x="145"
                    y={214 - precipHeightPx / 2 + 4}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="800"
                    fill="#475569"
                  >
                    رسوب سفید (RCOO)₂Ca
                  </text>
                </g>
              )}

              {/* Right Diagram: Structure & Fabric Cleanliness */}
              <rect
                x="265"
                y="42"
                width="175"
                height="84"
                rx="14"
                fill="#ffffff"
                className="dark:fill-slate-800/80"
                stroke="#cbd5e1"
                strokeWidth="1.5"
              />
              <text x="352" y="61" textAnchor="middle" fontSize="10.5" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                ساختار ذره {cleaner === 'soap' ? 'صابون (RCOONa)' : 'پاک‌کننده غیرصابونی'}
              </text>
              {/* Hydrophobic zigzag tail */}
              <polyline
                points="282,92 294,84 306,92 318,84 330,92 342,84 354,92 366,84 378,92"
                fill="none"
                stroke="#ea580c"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Hydrophilic head */}
              <circle
                cx="396"
                cy="90"
                r="13"
                fill={cleaner === 'soap' ? '#0284c7' : '#7c3aed'}
              />
              <text x="396" y="93" textAnchor="middle" fontSize="8" fontWeight="900" fill="#fff">
                {cleaner === 'soap' ? 'COO⁻' : 'SO₃⁻'}
              </text>
              <text x="328" y="113" textAnchor="middle" fontSize="9" fontWeight="700" fill="#c2410c">
                دم ناقطبی (چربی‌دوست)
              </text>
              <text x="400" y="113" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0369a1">
                سر قطبی
              </text>

              {/* Fabric swatch result */}
              <rect
                x="265"
                y="138"
                width="175"
                height="82"
                rx="14"
                fill="#ffffff"
                className="dark:fill-slate-800/80"
                stroke="#cbd5e1"
                strokeWidth="1.5"
              />
              <text x="352" y="158" textAnchor="middle" fontSize="10.5" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                پارچه {fabric === 'cotton' ? 'نخی' : 'پلی‌استر'} پس از شست‌وشو
              </text>
              <rect x="285" y="170" width="135" height="16" rx="8" fill="#e2e8f0" />
              <rect
                x="285"
                y="170"
                width={1.35 * cleanEff}
                height="16"
                rx="8"
                fill={cleanEff >= 75 ? '#10b981' : cleanEff >= 45 ? '#f59e0b' : '#ef4444'}
              />
              <text x="352" y="206" textAnchor="middle" fontSize="10" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                پاک‌شدگی: {cleanEff}% | لکه مانده: {stainRemain}%
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 460 230" className="w-full h-auto max-h-[250px]">
              {/* Laser source */}
              <rect x="22" y="102" width="62" height="28" rx="6" fill="#334155" />
              <rect x="84" y="110" width="10" height="12" fill="#ef4444" />
              <text x="53" y="120" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">
                لیزر
              </text>
              {/* Beam before beaker */}
              <line x1="94" y1="116" x2="155" y2="116" stroke="#ef4444" strokeWidth="4" />

              {/* Glass Beaker */}
              <rect
                x="155"
                y="42"
                width="175"
                height="155"
                rx="12"
                fill={mixInfo.bg}
                fillOpacity="0.16"
                stroke="#475569"
                strokeWidth="2.5"
              />

              {/* Beam inside beaker (Tyndall scattering) */}
              <polygon
                points="155,112 330,104 330,128 155,120"
                fill="#ef4444"
                opacity={mixInfo.beamOpacity}
              />

              {/* Particles inside */}
              {mixType === 'solution' &&
                Array.from({ length: 18 }).map((_, i) => (
                  <circle
                    key={i}
                    cx={172 + (i % 6) * 27}
                    cy={64 + Math.floor(i / 6) * 42}
                    r="2"
                    fill="#0284c7"
                  />
                ))}
              {mixType === 'colloid' &&
                Array.from({ length: 14 }).map((_, i) => (
                  <circle
                    key={i}
                    cx={176 + (i % 5) * 33}
                    cy={68 + Math.floor(i / 5) * 42}
                    r="6"
                    fill="#f59e0b"
                    opacity="0.85"
                  />
                ))}
              {mixType === 'suspension' && (
                <>
                  {Array.from({ length: 8 }).map((_, i) => (
                    <circle
                      key={i}
                      cx={182 + (i % 4) * 40}
                      cy={76 + Math.floor(i / 4) * 40}
                      r="9"
                      fill="#64748b"
                      opacity="0.7"
                    />
                  ))}
                  <rect x="158" y="172" width="169" height="22" rx="6" fill="#64748b" opacity="0.85" />
                  <text x="242" y="187" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">
                    رسوب ته‌نشین‌شده (ناپایدار)
                  </text>
                </>
              )}

              {/* Exiting beam */}
              <line
                x1="330"
                y1="116"
                x2="430"
                y2="116"
                stroke="#ef4444"
                strokeWidth={mixType === 'solution' ? '4' : mixType === 'colloid' ? '2.5' : '1'}
                opacity={mixType === 'suspension' ? 0.3 : 0.9}
              />
              <text x="242" y="30" textAnchor="middle" fontSize="12" fontWeight="900" className="fill-slate-800 dark:fill-slate-100">
                {mixInfo.name}
              </text>
              <text x="242" y="218" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0369a1">
                {mixInfo.light} • {mixInfo.stability}
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        mode === 'wash' ? (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300">نوع ماده شوینده:</div>
              <SegmentedButtons
                value={cleaner}
                onChange={setCleaner}
                options={[
                  { value: 'soap', label: 'صابون (RCOONa)' },
                  { value: 'detergent', label: 'پاک‌کننده غیرصابونی' },
                ]}
              />
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300">نوع پارچه:</div>
              <SegmentedButtons
                value={fabric}
                onChange={setFabric}
                options={[
                  { value: 'cotton', label: 'پارچه نخی' },
                  { value: 'polyester', label: 'پارچه پلی‌استر' },
                ]}
              />
            </div>

            <SliderControl
              label="سختی آب (یون‌های Ca²⁺ و Mg²⁺)"
              symbol="[\text{M}^{2+}]"
              value={hardness}
              min={0}
              max={60}
              step={2}
              unit="mmol/L"
              accentClass="text-rose-600 dark:text-rose-400"
              onChange={setHardness}
            />

            <SliderControl
              label="دمای آب شست‌وشو"
              symbol="T"
              value={temp}
              min={20}
              max={60}
              step={5}
              unit="°C"
              accentClass="text-amber-600 dark:text-amber-400"
              onChange={setTemp}
            />

            <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={hasEnzyme}
                onChange={(e) => setHasEnzyme(e.target.checked)}
                className="w-4 h-4 rounded accent-cyan-600"
              />
              افزودن آنزیم به شوینده (افزایش قدرت پاک‌کنندگی)
            </label>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-600 dark:text-slate-300">انتخاب نوع مخلوط:</div>
            <SegmentedButtons
              value={mixType}
              onChange={setMixType}
              options={[
                { value: 'solution', label: 'محلول' },
                { value: 'colloid', label: 'کلوئید' },
                { value: 'suspension', label: 'سوسپانسیون' },
              ]}
            />
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3.5 text-xs space-y-2 leading-6 text-slate-700 dark:text-slate-200">
              <div><strong>همگنی:</strong> {mixInfo.homo}</div>
              <div><strong>رفتار در برابر نور:</strong> {mixInfo.light}</div>
              <div><strong>پایداری:</strong> {mixInfo.stability}</div>
              <div><strong>ذرات سازنده:</strong> {mixInfo.particles}</div>
            </div>
          </div>
        )
      }
      formula={
        <LiveFormulaCard
          title="واکنش صابون در آب سخت و مقایسه پاک‌کننده غیرصابونی"
          formulaTex="2\text{RCOONa}(\text{aq}) + \text{Ca}^{2+}(\text{aq}) \rightarrow (\text{RCOO})_2\text{Ca}(\text{s}) + 2\text{Na}^+(\text{aq})"
          substitutedTex={
            cleaner === 'soap'
              ? `n_{\\text{رسوب}} = ${precipMmol}\\;\\text{mmol}, \\quad \\text{صابون مؤثر باقی‌مانده} = ${Math.round(activeRatio * 100)}\\%`
              : `\\text{پاک‌کننده غیرصابونی در آب سخت } (${hardness}\\;\\text{mmol/L}) \\text{ رسوب نمی‌دهد} \\Rightarrow n_{\\text{رسوب}} = 0`
          }
          symbols={[
            { symbol: '\\text{RCOONa}', meaning: 'صابون جامد با دم ناقطبی و سر قطبی', unit: 'mmol' },
            { symbol: '\\text{Ca}^{2+}', meaning: 'یون عامل سختی آب (همراه با $\\text{Mg}^{2+}$)', unit: 'mmol/L' },
            { symbol: '(\\text{RCOO})_2\\text{Ca}', meaning: 'رسوب سفید و نامحلول صابون در آب سخت', unit: 'mmol' },
            { symbol: 'T', meaning: 'دمای آب (افزایش دما پاک‌کنندگی را زیاد می‌کند)', unit: '°C' },
          ]}
          insight="هرچه سختی آب بیشتر باشد، بخش بیشتری از صابون صرف رسوب با $\text{Ca}^{2+}$ و $\text{Mg}^{2+}$ می‌شود؛ اما پاک‌کننده غیرصابونی در آب سخت رسوب نداده و کف و پاک‌کنندگی خود را حفظ می‌کند."
        />
      }
      metrics={
        <>
          <MetricCard label="قدرت پاک‌کنندگی" value={`${cleanEff}%`} color="emerald" sublabel={`لکه مانده: ${stainRemain}%`} />
          <MetricCard label="ارتفاع کف" value={`${foamCm}`} unit="cm" color="cyan" />
          <MetricCard label="رسوب آب سخت" value={`${precipMmol}`} unit="mmol" color="rose" sublabel={cleaner === 'detergent' ? 'بدون رسوب!' : 'نسبت ۲ به ۱'} />
          <MetricCard label="شوینده فعال" value={`${Math.round(activeRatio * 100)}%`} color="indigo" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 1-2: Arrhenius Acid/Base Neutralization & Acidic/Basic Oxides
   ========================================================= */
export const Lab1_2: React.FC = () => {
  const [mode, setMode] = useState<'neutral' | 'oxide'>('neutral');
  const [baseType, setBaseType] = useState<'NaOH' | 'MgOH2'>('MgOH2');
  const [acidVol, setAcidVol] = useState(200); // mL
  const [acidM, setAcidM] = useState(0.1); // mol/L
  const [baseMmol, setBaseMmol] = useState(10); // mmol

  const [oxide, setOxide] = useState<'SO3' | 'CO2' | 'Na2O' | 'CaO'>('SO3');

  const nH = Number((acidVol * acidM).toFixed(2)); // mmol H+
  const ohFactor = baseType === 'MgOH2' ? 2 : 1;
  const nOH = Number((baseMmol * ohFactor).toFixed(2)); // mmol OH-
  const diff = Number((nH - nOH).toFixed(2)); // >0 acidic, <0 basic, 0 neutral
  const waterFormed = Math.min(nH, nOH);

  const beakerTint =
    Math.abs(diff) < 0.05 ? '#10b981' : diff > 0 ? '#ef4444' : '#3b82f6';
  const statusLabel =
    Math.abs(diff) < 0.05
      ? 'خنثی (واکنش کامل!)'
      : diff > 0
      ? `اسیدی (${diff} mmol یون H⁺ اضافه)`
      : `بازی (${Math.abs(diff)} mmol یون OH⁻ اضافه)`;

  const oxideData = {
    SO3: {
      name: 'گوگرد تری‌اکسید',
      type: 'اکسید اسیدی (اسید آرنیوس)',
      eq: '\\text{SO}_3(\\text{g}) + \\text{H}_2\\text{O}(\\text{l}) \\rightarrow \\text{H}_2\\text{SO}_4(\\text{aq})',
      ion: '\\text{H}_3\\text{O}^+',
      color: '#ef4444',
      paper: 'سرخ (اسیدی، pH < 7)',
    },
    CO2: {
      name: 'کربن دی‌اکسید',
      type: 'اکسید اسیدی (اسید آرنیوس)',
      eq: '\\text{CO}_2(\\text{g}) + \\text{H}_2\\text{O}(\\text{l}) \\rightleftharpoons \\text{H}_2\\text{CO}_3(\\text{aq})',
      ion: '\\text{H}_3\\text{O}^+',
      color: '#f97316',
      paper: 'نارنجی/زرد (اسیدی ضعیف)',
    },
    Na2O: {
      name: 'سدیم اکسید',
      type: 'اکسید بازی (باز آرنیوس)',
      eq: '\\text{Na}_2\\text{O}(\\text{s}) + \\text{H}_2\\text{O}(\\text{l}) \\rightarrow 2\\text{Na}^+(\\text{aq}) + 2\\text{OH}^-(\\text{aq})',
      ion: '\\text{OH}^-',
      color: '#6366f1',
      paper: 'آبی/بنفش (بازی قوی، pH > 7)',
    },
    CaO: {
      name: 'کلسیم اکسید (آهک)',
      type: 'اکسید بازی (باز آرنیوس)',
      eq: '\\text{CaO}(\\text{s}) + \\text{H}_2\\text{O}(\\text{l}) \\rightarrow \\text{Ca}^{2+}(\\text{aq}) + 2\\text{OH}^-(\\text{aq})',
      ion: '\\text{OH}^-',
      color: '#3b82f6',
      paper: 'آبی (بازی، خنثی‌کننده خاک اسیدی)',
    },
  }[oxide];

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'neutral', label: 'واکنش خنثی‌شدن و ضداسید' },
                { value: 'oxide', label: 'اکسیدهای اسیدی و بازی در آب' },
              ]}
            />
          </div>

          {mode === 'neutral' ? (
            <svg viewBox="0 0 460 235" className="w-full h-auto max-h-[250px]">
              {/* Beaker */}
              <rect
                x="55"
                y="48"
                width="175"
                height="160"
                rx="12"
                fill={beakerTint}
                fillOpacity="0.18"
                stroke={beakerTint}
                strokeWidth="2.5"
              />
              {/* pH strip */}
              <rect x="195" y="18" width="18" height="70" rx="3" fill="#fef08a" stroke="#ca8a04" strokeWidth="1" />
              <rect x="195" y="55" width="18" height="33" rx="2" fill={beakerTint} />
              <text x="142" y="34" textAnchor="middle" fontSize="11" fontWeight="900" fill={beakerTint}>
                {statusLabel}
              </text>

              {/* Particles inside beaker */}
              {Array.from({ length: Math.min(8, Math.ceil(waterFormed / 4)) }).map((_, i) => (
                <g key={`w-${i}`}>
                  <circle cx={80 + (i % 4) * 36} cy={100 + Math.floor(i / 4) * 32} r="10" fill="#06b6d4" opacity="0.85" />
                  <text x={80 + (i % 4) * 36} y={103 + Math.floor(i / 4) * 32} textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#fff">
                    H₂O
                  </text>
                </g>
              ))}
              {diff > 0.05 &&
                Array.from({ length: Math.min(6, Math.ceil(diff / 4)) }).map((_, i) => (
                  <g key={`h-${i}`}>
                    <circle cx={78 + i * 24} cy="176" r="9.5" fill="#ef4444" />
                    <text x={78 + i * 24} y="179" textAnchor="middle" fontSize="8" fontWeight="900" fill="#fff">
                      H⁺
                    </text>
                  </g>
                ))}
              {diff < -0.05 &&
                Array.from({ length: Math.min(6, Math.ceil(Math.abs(diff) / 4)) }).map((_, i) => (
                  <g key={`oh-${i}`}>
                    <circle cx={78 + i * 24} cy="176" r="9.5" fill="#3b82f6" />
                    <text x={78 + i * 24} y="179" textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#fff">
                      OH⁻
                    </text>
                  </g>
                ))}

              {/* Right comparison bars */}
              <rect x="255" y="48" width="185" height="160" rx="14" fill="#ffffff" className="dark:fill-slate-800/80" stroke="#cbd5e1" strokeWidth="1.5" />
              <text x="347" y="70" textAnchor="middle" fontSize="11" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                موازنه میلی‌مول یون‌ها (mmol)
              </text>

              <text x="270" y="98" fontSize="10" fontWeight="800" fill="#ef4444">H⁺ اسید: {nH}</text>
              <rect x="270" y="104" width="150" height="12" rx="6" fill="#fee2e2" />
              <rect x="270" y="104" width={Math.min(150, (nH / 50) * 150)} height="12" rx="6" fill="#ef4444" />

              <text x="270" y="138" fontSize="10" fontWeight="800" fill="#2563eb">OH⁻ باز: {nOH}</text>
              <rect x="270" y="144" width="150" height="12" rx="6" fill="#dbeafe" />
              <rect x="270" y="144" width={Math.min(150, (nOH / 50) * 150)} height="12" rx="6" fill="#2563eb" />

              <text x="270" y="178" fontSize="10" fontWeight="800" fill="#0d9488">H₂O تولیدشده: {waterFormed}</text>
              <rect x="270" y="184" width="150" height="12" rx="6" fill="#ccfbf1" />
              <rect x="270" y="184" width={Math.min(150, (waterFormed / 50) * 150)} height="12" rx="6" fill="#14b8a6" />
            </svg>
          ) : (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[240px]">
              {/* Oxide molecule entering water */}
              <rect x="40" y="55" width="90" height="50" rx="12" fill={oxideData.color} fillOpacity="0.16" stroke={oxideData.color} strokeWidth="2" />
              <text x="85" y="78" textAnchor="middle" fontSize="15" fontWeight="900" fill={oxideData.color}>
                {oxide}
              </text>
              <text x="85" y="96" textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">
                {oxideData.name}
              </text>

              <line x1="138" y1="80" x2="188" y2="80" stroke={oxideData.color} strokeWidth="3" />
              <polygon points="196,80 185,74 185,86" fill={oxideData.color} />

              {/* Water beaker */}
              <rect x="205" y="34" width="220" height="156" rx="14" fill={oxideData.color} fillOpacity="0.15" stroke={oxideData.color} strokeWidth="2.5" />
              <text x="315" y="58" textAnchor="middle" fontSize="12" fontWeight="900" fill={oxideData.color}>
                {oxideData.type}
              </text>

              {/* Produced ions */}
              {Array.from({ length: 6 }).map((_, i) => (
                <g key={i}>
                  <circle cx={238 + (i % 3) * 56} cy={95 + Math.floor(i / 3) * 44} r="15" fill={oxideData.color} />
                  <text x={238 + (i % 3) * 56} y={99 + Math.floor(i / 3) * 44} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fff">
                    {oxide === 'SO3' || oxide === 'CO2' ? 'H₃O⁺' : 'OH⁻'}
                  </text>
                </g>
              ))}
              <text x="315" y="210" textAnchor="middle" fontSize="11" fontWeight="800" fill={oxideData.color}>
                رنگ کاغذ pH: {oxideData.paper}
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        mode === 'neutral' ? (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300">نوع باز خنثی‌کننده:</div>
              <SegmentedButtons
                value={baseType}
                onChange={setBaseType}
                options={[
                  { value: 'MgOH2', label: 'شیر منیزی Mg(OH)₂' },
                  { value: 'NaOH', label: 'سود سوزآور NaOH' },
                ]}
              />
            </div>
            <SliderControl
              label="حجم محلول HCl"
              symbol="V_{\text{HCl}}"
              value={acidVol}
              min={50}
              max={400}
              step={25}
              unit="mL"
              accentClass="text-rose-600 dark:text-rose-400"
              onChange={setAcidVol}
            />
            <SliderControl
              label="غلظت مولی HCl"
              symbol="M_{\text{HCl}}"
              value={acidM}
              min={0.02}
              max={0.2}
              step={0.02}
              unit="mol/L"
              accentClass="text-rose-600 dark:text-rose-400"
              onChange={setAcidM}
            />
            <SliderControl
              label={`مقدار باز ${baseType === 'MgOH2' ? 'Mg(OH)₂' : 'NaOH'}`}
              symbol="n_{\text{باز}}"
              value={baseMmol}
              min={0}
              max={25}
              step={1}
              unit="mmol"
              accentClass="text-blue-600 dark:text-blue-400"
              onChange={setBaseMmol}
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-600 dark:text-slate-300">انتخاب اکسید برای انحلال در آب:</div>
            <SegmentedButtons
              value={oxide}
              onChange={setOxide}
              options={[
                { value: 'SO3', label: 'SO₃' },
                { value: 'CO2', label: 'CO₂' },
                { value: 'Na2O', label: 'Na₂O' },
                { value: 'CaO', label: 'CaO' },
              ]}
            />
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
              <RichMathText text="اکسیدهای **نافلزی** (مانند گوگرد تری‌اکسید و کربن دی‌اکسید) در آب اسید تولید می‌کنند و اکسیدهای **فلزی** (مانند سدیم اکسید و آهک) با واکنش هر یون اکسید با آب ($2\text{OH}^-$) محلول بازی می‌سازند." />
            </div>
          </div>
        )
      }
      formula={
        <LiveFormulaCard
          title={mode === 'neutral' ? 'معادله خنثی‌شدن و موازنه میلی‌مول' : 'واکنش اکسید انتخابی با آب'}
          formulaTex={
            mode === 'neutral'
              ? baseType === 'MgOH2'
                ? '2\\text{HCl}(\\text{aq}) + \\text{Mg(OH)}_2(\\text{s}) \\rightarrow \\text{MgCl}_2(\\text{aq}) + 2\\text{H}_2\\text{O}(\\text{l})'
                : '\\text{HCl}(\\text{aq}) + \\text{NaOH}(\\text{aq}) \\rightarrow \\text{NaCl}(\\text{aq}) + \\text{H}_2\\text{O}(\\text{l})'
              : oxideData.eq
          }
          substitutedTex={
            mode === 'neutral'
              ? `n(\\text{H}^+) = ${nH}\\;\\text{mmol}, \\quad n(\\text{OH}^-) = ${baseMmol} \\times ${ohFactor} = ${nOH}\\;\\text{mmol} \\Rightarrow n(\\text{H}_2\\text{O}) = ${waterFormed}\\;\\text{mmol}`
              : `\\text{یون غالب تولیدشده در آب: } ${oxideData.ion}`
          }
          symbols={[
            { symbol: 'n(\\text{H}^+)', meaning: 'میلی‌مول یون هیدرونیوم آزادشده از اسید ($V \\times M$)', unit: 'mmol' },
            { symbol: 'n(\\text{OH}^-)', meaning: 'میلی‌مول یون هیدروکسید آزادشده از باز', unit: 'mmol' },
            { symbol: '\\text{O}^{2-}', meaning: 'یون اکسید فلزی (هر مول آن $2\\;\\text{mol}$ یون $\\text{OH}^-$ می‌سازد)', unit: 'mol' },
          ]}
          insight="به ضریب ۲ در $\text{Mg(OH)}_2$ دقت کنید: هر $1\;\text{mmol}$ شیر منیزی می‌تواند $2\;\text{mmol}$ اسید معده ($\text{HCl}$) را خنثی کند!"
        />
      }
      metrics={
        <>
          <MetricCard label="یون H⁺ اسید" value={`${nH}`} unit="mmol" color="rose" />
          <MetricCard label="یون OH⁻ باز" value={`${nOH}`} unit="mmol" color="indigo" />
          <MetricCard label="آب تشکیل‌شده" value={`${waterFormed}`} unit="mmol" color="cyan" />
          <MetricCard
            label="جرم باز مصرفی"
            value={`${(baseMmol * (baseType === 'MgOH2' ? 0.058 : 0.04)).toFixed(2)}`}
            unit="g"
            color="emerald"
          />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 1-3: Conductivity Bulb & Degree of Ionization (alpha)
   ========================================================= */
export const Lab1_3: React.FC = () => {
  const [preset, setPreset] = useState<'HCl' | 'HF' | 'CH3COOH' | 'sugar'>('HF');
  const [M, setM] = useState(0.2);
  const [alphaPct, setAlphaPct] = useState(8);

  const handlePreset = (p: 'HCl' | 'HF' | 'CH3COOH' | 'sugar') => {
    setPreset(p);
    if (p === 'HCl') setAlphaPct(100);
    else if (p === 'HF') setAlphaPct(8);
    else if (p === 'CH3COOH') setAlphaPct(1.4);
    else setAlphaPct(0);
  };

  const alpha = alphaPct / 100;
  const cH = M * alpha;
  const cHA = M * (1 - alpha);
  const totalIonsM = 2 * cH;
  const brightness = Math.min(1, Math.pow(totalIonsM / 0.8, 0.55));

  // Represent 20 dissolved molecules in the beaker
  const ionizedCount = Math.round(20 * alpha);
  const intactCount = 20 - ionizedCount;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <svg viewBox="0 0 460 250" className="w-full h-auto max-h-[265px]">
            {/* Battery */}
            <rect x="48" y="34" width="52" height="30" rx="6" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
            <text x="74" y="53" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fbbf24">
              +  9V  −
            </text>

            {/* Wires */}
            <polyline points="100,49 175,49" fill="none" stroke="#475569" strokeWidth="2.5" />
            <polyline points="225,49 275,49 275,112" fill="none" stroke="#475569" strokeWidth="2.5" />
            <polyline points="48,49 32,49 32,88 150,88 150,112" fill="none" stroke="#475569" strokeWidth="2.5" />

            {/* Light Bulb with Dynamic Glow */}
            {brightness > 0.04 && (
              <circle
                cx="200"
                cy="42"
                r={20 + brightness * 24}
                fill="#facc15"
                opacity={0.14 + brightness * 0.42}
              />
            )}
            <circle
              cx="200"
              cy="42"
              r="18"
              fill={brightness > 0.04 ? `rgba(250, 204, 21, ${0.22 + brightness * 0.75})` : '#e2e8f0'}
              stroke="#64748b"
              strokeWidth="2"
            />
            <path d="M 194 46 Q 200 32 206 46" fill="none" stroke={brightness > 0.2 ? '#b45309' : '#64748b'} strokeWidth="2" />
            <rect x="192" y="58" width="16" height="8" rx="2" fill="#475569" />
            <text x="200" y="16" textAnchor="middle" fontSize="10.5" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
              {brightness > 0.65
                ? 'نور زیاد (الکترولیت قوی)'
                : brightness > 0.05
                ? 'نور کم (الکترولیت ضعیف)'
                : 'خاموش (غیرالکترولیت)'}
            </text>

            {/* Solution Beaker */}
            <rect
              x="108"
              y="100"
              width="210"
              height="132"
              rx="12"
              fill="#e0f2fe"
              className="dark:fill-sky-950/60"
              stroke="#0284c7"
              strokeWidth="2.5"
            />
            {/* Electrodes */}
            <rect x="144" y="106" width="12" height="90" rx="3" fill="#475569" />
            <text x="150" y="100" textAnchor="middle" fontSize="10" fontWeight="900" fill="#ef4444">+</text>
            <rect x="269" y="106" width="12" height="90" rx="3" fill="#475569" />
            <text x="275" y="100" textAnchor="middle" fontSize="10" fontWeight="900" fill="#3b82f6">−</text>

            {/* Ions (H+ near -, A- near +) */}
            {Array.from({ length: Math.min(8, ionizedCount) }).map((_, i) => (
              <g key={`ion-${i}`}>
                <circle cx={238 + (i % 2) * 20} cy={125 + Math.floor(i / 2) * 24} r="7.5" fill="#ef4444" />
                <text x={238 + (i % 2) * 20} y={128 + Math.floor(i / 2) * 24} textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#fff">
                  H⁺
                </text>
                <circle cx={170 + (i % 2) * 20} cy={125 + Math.floor(i / 2) * 24} r="7.5" fill="#2563eb" />
                <text x={170 + (i % 2) * 20} y={128 + Math.floor(i / 2) * 24} textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#fff">
                  A⁻
                </text>
              </g>
            ))}

            {/* Intact HA molecules */}
            {Array.from({ length: Math.min(10, intactCount) }).map((_, i) => (
              <g key={`ha-${i}`}>
                <rect
                  x={196 + (i % 2) * 20}
                  y={118 + Math.floor(i / 2) * 21}
                  width="18"
                  height="13"
                  rx="6"
                  fill="#64748b"
                  opacity="0.82"
                />
                <text
                  x={205 + (i % 2) * 20}
                  y={127 + Math.floor(i / 2) * 21}
                  textAnchor="middle"
                  fontSize="7"
                  fontWeight="800"
                  fill="#fff"
                >
                  {preset === 'sugar' ? 'M' : 'HA'}
                </text>
              </g>
            ))}

            {/* Species Bar Chart on Right */}
            <rect x="332" y="100" width="115" height="132" rx="12" fill="#ffffff" className="dark:fill-slate-800/80" stroke="#cbd5e1" strokeWidth="1.5" />
            <text x="389" y="118" textAnchor="middle" fontSize="9.5" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
              غلظت نسبی گونه‌ها
            </text>
            {/* HA bar */}
            <rect x="348" y={208 - (1 - alpha) * 76} width="22" height={(1 - alpha) * 76} rx="4" fill="#64748b" />
            <text x="359" y="222" textAnchor="middle" fontSize="8.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">HA</text>
            {/* H+ bar */}
            <rect x="378" y={208 - alpha * 76} width="22" height={alpha * 76} rx="4" fill="#ef4444" />
            <text x="389" y="222" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#ef4444">H⁺</text>
            {/* A- bar */}
            <rect x="408" y={208 - alpha * 76} width="22" height={alpha * 76} rx="4" fill="#2563eb" />
            <text x="419" y="222" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#2563eb">A⁻</text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-slate-600 dark:text-slate-300">انتخاب محلول آزمایش (یا تنظیم دلخواه):</div>
            <SegmentedButtons
              value={preset}
              onChange={handlePreset}
              options={[
                { value: 'HCl', label: 'HCl قوی' },
                { value: 'HF', label: 'HF ضعیف' },
                { value: 'CH3COOH', label: 'استیک اسید' },
                { value: 'sugar', label: 'شکر/اتانول' },
              ]}
            />
          </div>

          <SliderControl
            label="غلظت مولی اولیه اسید"
            symbol="M"
            value={M}
            min={0.05}
            max={1.0}
            step={0.05}
            unit="mol/L"
            accentClass="text-cyan-600 dark:text-cyan-400"
            onChange={setM}
          />

          <SliderControl
            label="درصد یونش"
            symbol="\alpha \times 100"
            value={alphaPct}
            min={0}
            max={100}
            step={0.2}
            unit="%"
            accentClass="text-indigo-600 dark:text-indigo-400"
            onChange={setAlphaPct}
          />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="رابطه درجه یونش و غلظت کل یون‌ها"
          formulaTex="\alpha = \frac{n_{\text{ionized}}}{n_{\text{initial}}} = \frac{[\text{H}_3\text{O}^+]}{M}, \qquad [\text{کل یون‌ها}] = 2M\alpha"
          substitutedTex={`\\alpha = ${alpha.toFixed(3)} \\;(${alphaPct.toFixed(1)}\\%), \\quad [\\text{H}_3\\text{O}^+] = ${formatSci(cH, 3)}\\;\\text{M}, \\quad [\\text{HA}] = ${formatSci(cHA, 3)}\\;\\text{M}`}
          symbols={[
            { symbol: '\\alpha', meaning: 'درجه یونش (کسری از مولکول‌های یونیده‌شده، بین $0$ و $1$)', unit: 'بدون یکا' },
            { symbol: 'M', meaning: 'غلظت مولی اولیه اسید تک‌پروتون‌دار', unit: 'mol/L' },
            { symbol: '[\\text{H}_3\\text{O}^+]', meaning: 'غلظت یون هیدرونیوم (برابر $[\\text{A}^-]$)', unit: 'mol/L' },
            { symbol: '[\\text{HA}]', meaning: 'غلظت مولکول‌های یونیده‌نشده باقی‌مانده ($M(1-\\alpha)$)', unit: 'mol/L' },
          ]}
          insight="هرچه غلظت کل یون‌ها ($2M\alpha$) بیشتر باشد، رسانایی یونی محلول و نور لامپ بیشتر است. در اسید قوی ($\alpha \approx 1$) تقریباً مولکول یونیده‌نشده‌ای در محلول باقی نمی‌ماند."
        />
      }
      metrics={
        <>
          <MetricCard label="درجه یونش α" value={alpha.toFixed(3)} color="indigo" sublabel={`${alphaPct.toFixed(1)}% یونش`} />
          <MetricCard label="غلظت [H₃O⁺]" value={formatSciPlain(cH, 2)} unit="M" color="rose" />
          <MetricCard label="مولکول [HA]" value={formatSciPlain(cHA, 2)} unit="M" color="cyan" />
          <MetricCard label="مجموع ذرات حل‌شده" value={formatSciPlain(M * (1 + alpha), 3)} unit="M" color="emerald" sublabel="M(1 + α)" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 1-4: Acid Ionization Constant (Ka) & Weak Acid Equilibrium
   ========================================================= */
const ACID_TABLE = [
  { id: 'HF', name: 'هیدروفلوئوریک اسید (HF)', ka: 6.0e-4, kaTex: '6.0 \\times 10^{-4}' },
  { id: 'HNO2', name: 'نیترو اسید (HNO₂)', ka: 4.5e-4, kaTex: '4.5 \\times 10^{-4}' },
  { id: 'HCOOH', name: 'فورمیک اسید (HCOOH)', ka: 1.8e-4, kaTex: '1.8 \\times 10^{-4}' },
  { id: 'CH3COOH', name: 'استیک اسید (CH₃COOH)', ka: 1.8e-5, kaTex: '1.8 \\times 10^{-5}' },
  { id: 'H2CO3', name: 'کربنیک اسید (H₂CO₃)', ka: 4.5e-7, kaTex: '4.5 \\times 10^{-7}' },
  { id: 'HCN', name: 'هیدروسیانیک اسید (HCN)', ka: 4.9e-10, kaTex: '4.9 \\times 10^{-10}' },
] as const;

export const Lab1_4: React.FC = () => {
  const [acidId, setAcidId] = useState<(typeof ACID_TABLE)[number]['id']>('HCOOH');
  const [M, setM] = useState(0.1);

  const acid = ACID_TABLE.find((a) => a.id === acidId) ?? ACID_TABLE[2];
  // Exact quadratic solution: x^2 + Ka*x - Ka*M = 0
  const xExact = (-acid.ka + Math.sqrt(acid.ka * acid.ka + 4 * acid.ka * M)) / 2;
  const alphaExact = xExact / M;
  const alphaApprox = Math.min(1, Math.sqrt(acid.ka / M));
  const phVal = -Math.log10(xExact);
  const bubbleCount = Math.max(2, Math.min(16, Math.round((6 - phVal) * 4)));

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-indigo-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <svg viewBox="0 0 460 235" className="w-full h-auto max-h-[250px]">
            {/* Left: Test tube with Mg ribbon reacting */}
            <rect x="42" y="34" width="110" height="175" rx="22" fill="#e0f2fe" className="dark:fill-sky-950/60" stroke="#0284c7" strokeWidth="2.5" />
            <text x="97" y="24" textAnchor="middle" fontSize="10.5" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
              واکنش با نوار Mg
            </text>
            {/* Mg ribbon at bottom */}
            <rect x="65" y="180" width="64" height="12" rx="4" fill="#94a3b8" stroke="#475569" strokeWidth="1.5" />
            <text x="97" y="189" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#0f172a">Mg(s)</text>

            {/* H2 bubbles proportional to [H+] */}
            {Array.from({ length: bubbleCount }).map((_, i) => (
              <circle
                key={i}
                cx={66 + ((i * 23) % 62)}
                cy={168 - ((i * 19) % 118)}
                r={3 + (i % 3) * 1.4}
                fill="#ffffff"
                stroke="#0ea5e9"
                strokeWidth="1.3"
                opacity="0.9"
              />
            ))}
            <text x="97" y="224" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0369a1">
              سرعت تولید H₂: {phVal < 2.3 ? 'بسیار سریع' : phVal < 3.5 ? 'متوسط' : 'بسیار کُند'}
            </text>

            {/* Right: Ka comparison chart of all 6 textbook acids */}
            <rect x="175" y="28" width="268" height="190" rx="14" fill="#ffffff" className="dark:fill-slate-800/80" stroke="#cbd5e1" strokeWidth="1.5" />
            <text x="309" y="48" textAnchor="middle" fontSize="11" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
              مقایسه قدرت اسیدهای جدول کتاب (مقیاس −log Ka)
            </text>
            {ACID_TABLE.map((item, idx) => {
              const y = 66 + idx * 24;
              // Larger Ka -> longer bar (log10(Ka) from -10 to -3)
              const score = Math.max(12, ((Math.log10(item.ka) + 10.5) / 7.5) * 155);
              const selected = item.id === acidId;
              return (
                <g key={item.id}>
                  <text
                    x="185"
                    y={y + 11}
                    fontSize="9.5"
                    fontWeight={selected ? '900' : '700'}
                    className={selected ? 'fill-indigo-600 dark:fill-indigo-300' : 'fill-slate-600 dark:fill-slate-300'}
                  >
                    {item.id}
                  </text>
                  <rect x="242" y={y} width="155" height="14" rx="5" fill="#f1f5f9" className="dark:fill-slate-900" />
                  <rect
                    x="242"
                    y={y}
                    width={score}
                    height="14"
                    rx="5"
                    fill={selected ? '#4f46e5' : '#94a3b8'}
                  />
                  <text x="403" y={y + 10.5} fontSize="8" fontWeight="700" className="fill-slate-500 dark:fill-slate-400">
                    {item.ka.toExponential(1)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block">
              انتخاب اسید ضعیف از جدول ۱ صفحه ۲۳ کتاب:
            </label>
            <select
              value={acidId}
              onChange={(e) => setAcidId(e.target.value as (typeof ACID_TABLE)[number]['id'])}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {ACID_TABLE.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          <SliderControl
            label="غلظت مولی اولیه اسید"
            symbol="M"
            value={M}
            min={0.01}
            max={1.0}
            step={0.01}
            unit="mol/L"
            accentClass="text-indigo-600 dark:text-indigo-400"
            onChange={setM}
          />

          <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
            <RichMathText text="**آزمایش رقیق‌سازی:** اسلایدر غلظت $M$ را به سمت چپ (رقیق‌تر) بکشید و ببینید که $K_a$ کاملاً ثابت می‌ماند، $[\\text{H}_3\\text{O}^+]$ کم می‌شود، اما **درصد یونش ($\\alpha$) زیاد می‌شود**!" />
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="ثابت یونش اسیدی و مقایسه حل دقیق با تقریب ۵٪"
          formulaTex="K_a = \frac{[\text{H}_3\text{O}^+][\text{A}^-]}{[\text{HA}]} = \frac{M\alpha^2}{1 - \alpha}"
          substitutedTex={`K_a = ${acid.kaTex}, \\quad [\\text{H}_3\\text{O}^+] = ${formatSci(xExact, 2)}\\;\\text{M}, \\quad \\alpha_{\\text{دقیق}} = ${(alphaExact * 100).toFixed(2)}\\% \\;(\\alpha_{\\text{تقریبی}} = ${(alphaApprox * 100).toFixed(2)}\\%)`}
          symbols={[
            { symbol: 'K_a', meaning: 'ثابت یونش اسید در $25^\\circ\\text{C}$ (مستقل از غلظت)', unit: 'mol/L' },
            { symbol: 'M', meaning: 'غلظت مولی اولیه اسید ضعیف', unit: 'mol/L' },
            { symbol: '\\alpha', meaning: 'درجه یونش تعادلی اسید', unit: 'بدون یکا' },
            { symbol: '[\\text{H}_3\\text{O}^+]', meaning: 'غلظت تعادلی یون هیدرونیوم ($= M\\alpha$)', unit: 'mol/L' },
          ]}
          insight="هرگاه $\alpha \le 5\%$ باشد، تقریب $K_a \approx M\alpha^2$ بسیار دقیق است؛ اما در غلظت‌های خیلی کم یا اسیدهای با $K_a$ بزرگ‌تر (مانند $\text{HF}$ در $0.01\;\text{M}$) باید از $1 - \alpha$ در مخرج استفاده کرد."
        />
      }
      metrics={
        <>
          <MetricCard label="ثابت یونش Ka" value={formatSciPlain(acid.ka, 1)} color="indigo" sublabel="ثابت در 25°C" />
          <MetricCard label="درصد یونش" value={`${(alphaExact * 100).toFixed(2)}%`} color="cyan" />
          <MetricCard label="غلظت [H₃O⁺]" value={formatSciPlain(xExact, 2)} unit="M" color="rose" />
          <MetricCard label="مقدار pH محلول" value={phVal.toFixed(2)} color="amber" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 1-5: Digital pH/pOH Meter, Indicator & Dilution Lab
   ========================================================= */
function phToColor(ph: number): string {
  const stops: [number, string][] = [
    [0, '#dc2626'],
    [2, '#ef4444'],
    [4, '#f97316'],
    [5.5, '#eab308'],
    [7, '#22c55e'],
    [9, '#06b6d4'],
    [11, '#3b82f6'],
    [13, '#6366f1'],
    [14, '#7e22ce'],
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    if (ph <= stops[i + 1][0]) return stops[i][1];
  }
  return '#7e22ce';
}

export const Lab1_5: React.FC = () => {
  const [kind, setKind] = useState<'acid' | 'base'>('acid');
  const [expConc, setExpConc] = useState(-2.0); // log10(M0) from -5 to 0
  const [dilExp, setDilExp] = useState(0); // dilution 10^dilExp (0 to 3)

  const M0 = Math.pow(10, expConc);
  const dilFactor = Math.pow(10, dilExp);
  const Mfinal = M0 / dilFactor;

  // Include water autoionization [H+][OH-] = 1e-14 so pH NEVER crosses 7!
  const kw = 1e-14;
  const cH =
    kind === 'acid'
      ? (Mfinal + Math.sqrt(Mfinal * Mfinal + 4 * kw)) / 2
      : (2 * kw) / (Mfinal + Math.sqrt(Mfinal * Mfinal + 4 * kw));
  const cOH = kw / cH;
  const pH = Math.max(0, Math.min(14, -Math.log10(cH)));
  const pOH = 14 - pH;
  const color = phToColor(pH);

  const markerX = 40 + (pH / 14) * 380;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-amber-50/30 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <svg viewBox="0 0 460 250" className="w-full h-auto max-h-[265px]">
            {/* Digital pH Meter Box */}
            <rect x="34" y="20" width="136" height="84" rx="14" fill="#0f172a" stroke="#334155" strokeWidth="2" />
            <text x="102" y="39" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#94a3b8">
              DIGITAL pH METER (25°C)
            </text>
            <rect x="48" y="47" width="108" height="42" rx="8" fill="#1e293b" />
            <text x="102" y="75" textAnchor="middle" fontSize="22" fontWeight="900" fontFamily="monospace" fill="#4ade80">
              {pH.toFixed(2)}
            </text>

            {/* Probe Cable & Glass Electrode into Beaker */}
            <path d="M 170 62 Q 210 62 210 105 L 210 154" fill="none" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
            <rect x="205" y="105" width="10" height="52" rx="4" fill="#cbd5e1" stroke="#475569" strokeWidth="1.2" />

            {/* Beaker with Live Universal Indicator Color */}
            <rect x="178" y="84" width="118" height="94" rx="12" fill={color} fillOpacity="0.32" stroke={color} strokeWidth="2.5" />
            <text x="237" y="128" textAnchor="middle" fontSize="11" fontWeight="900" className="fill-slate-800 dark:fill-white">
              {pH < 6.95 ? 'محیط اسیدی' : pH > 7.05 ? 'محیط بازی' : 'محیط خنثی'}
            </text>
            <text x="237" y="146" textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-slate-700 dark:fill-slate-200">
              رقیق‌سازی: {dilFactor >= 10 ? `${Math.round(dilFactor)}×` : `${dilFactor.toFixed(1)}×`}
            </text>

            {/* Right: [H3O+] vs [OH-] log columns */}
            <rect x="312" y="20" width="132" height="158" rx="14" fill="#ffffff" className="dark:fill-slate-800/80" stroke="#cbd5e1" strokeWidth="1.5" />
            <text x="378" y="38" textAnchor="middle" fontSize="9.5" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
              مقایسه لگاریتمی یون‌ها
            </text>
            {/* H+ height proportional to (14 - pH) */}
            <rect x="334" y={154 - (14 - pH) * 7.2} width="32" height={Math.max(4, (14 - pH) * 7.2)} rx="5" fill="#ef4444" />
            <text x="350" y="169" textAnchor="middle" fontSize="9" fontWeight="900" fill="#ef4444">H₃O⁺</text>

            {/* OH- height proportional to pH */}
            <rect x="388" y={154 - pH * 7.2} width="32" height={Math.max(4, pH * 7.2)} rx="5" fill="#3b82f6" />
            <text x="404" y="169" textAnchor="middle" fontSize="9" fontWeight="900" fill="#3b82f6">OH⁻</text>

            {/* Bottom pH Color Spectrum Bar (0 to 14) */}
            <defs>
              <linearGradient id="phGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#dc2626" />
                <stop offset="28%" stopColor="#f97316" />
                <stop offset="50%" stopColor="#22c55e" />
                <stop offset="75%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#7e22ce" />
              </linearGradient>
            </defs>
            <rect x="40" y="204" width="380" height="16" rx="8" fill="url(#phGrad)" />
            {[0, 2, 4, 7, 10, 12, 14].map((tick) => (
              <text key={tick} x={40 + (tick / 14) * 380} y="236" textAnchor="middle" fontSize="9.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                {tick}
              </text>
            ))}
            {/* Active pH pointer */}
            <polygon points={`${markerX},202 ${markerX - 6},191 ${markerX + 6},191`} fill="#0f172a" className="dark:fill-white" />
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-slate-600 dark:text-slate-300">نوع محلول قوی:</div>
            <SegmentedButtons
              value={kind}
              onChange={setKind}
              options={[
                { value: 'acid', label: 'اسید قوی (HCl / HNO₃)' },
                { value: 'base', label: 'باز قوی (NaOH / KOH)' },
              ]}
            />
          </div>

          <SliderControl
            label="غلظت اولیه (توان ۱۰)"
            symbol="\log M_0"
            value={expConc}
            min={-5}
            max={0}
            step={0.1}
            displayValue={`10^(${expConc.toFixed(1)})`}
            unit="M"
            accentClass={kind === 'acid' ? 'text-rose-600 dark:text-rose-400' : 'text-blue-600 dark:text-blue-400'}
            onChange={setExpConc}
          />

          <SliderControl
            label="رقیق‌سازی با آب مقطر (۱۰ به توان k برابر)"
            symbol="k"
            value={dilExp}
            min={0}
            max={3}
            step={0.5}
            displayValue={`${Math.round(dilFactor)}×`}
            accentClass="text-cyan-600 dark:text-cyan-400"
            onChange={setDilExp}
          />

          <div className="flex flex-wrap gap-1.5 pt-1">
            {[
              { label: 'شیره معده (1.5)', k: 'acid' as const, e: -1.52 },
              { label: 'شیر ترش (2.7)', k: 'acid' as const, e: -2.7 },
              { label: 'باران (5.4)', k: 'acid' as const, e: -5.0 },
              { label: 'سود 0.1M (13)', k: 'base' as const, e: -1.0 },
            ].map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => {
                  setKind(sample.k);
                  setExpConc(sample.e);
                  setDilExp(0);
                }}
                className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-indigo-100 dark:bg-slate-800 dark:hover:bg-indigo-950 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="رابطه pH، pOH و ثابت یونش آب در دمای 25°C"
          formulaTex="\text{pH} = -\log[\text{H}_3\text{O}^+], \qquad [\text{H}_3\text{O}^+][\text{OH}^-] = 10^{-14} \;\Rightarrow\; \text{pH} + \text{pOH} = 14"
          substitutedTex={`[\\text{H}_3\\text{O}^+] = ${formatSci(cH, 2)}\\;\\text{M}, \\quad [\\text{OH}^-] = ${formatSci(cOH, 2)}\\;\\text{M} \\;\\Rightarrow\\; \\text{pH} = ${pH.toFixed(2)}, \\; \\text{pOH} = ${pOH.toFixed(2)}`}
          symbols={[
            { symbol: '\\text{pH}', meaning: 'شاخص اسیدی/بازی محلول ($0$ تا $14$)', unit: 'بدون یکا' },
            { symbol: '\\text{pOH}', meaning: 'منفی لگاریتم غلظت یون هیدروکسید ($14 - \\text{pH}$)', unit: 'بدون یکا' },
            { symbol: '[\\text{H}_3\\text{O}^+]', meaning: 'غلظت مولی یون هیدرونیوم', unit: 'mol/L' },
            { symbol: '[\\text{OH}^-]', meaning: 'غلظت مولی یون هیدروکسید', unit: 'mol/L' },
          ]}
          insight="هرچه اسلایدر رقیق‌سازی را زیاد کنید، $\text{pH}$ اسید افزایش و $\text{pH}$ باز کاهش می‌یابد و به $7$ نزدیک می‌شود اما به‌دلیل خودیونش آب **هرگز** از $7$ عبور نمی‌کند!"
        />
      }
      metrics={
        <>
          <MetricCard label="مقدار pH" value={pH.toFixed(2)} color={pH < 7 ? 'rose' : pH > 7 ? 'indigo' : 'emerald'} />
          <MetricCard label="مقدار pOH" value={pOH.toFixed(2)} color="cyan" />
          <MetricCard label="غلظت [H₃O⁺]" value={formatSciPlain(cH, 2)} unit="M" color="amber" />
          <MetricCard label="غلظت [OH⁻]" value={formatSciPlain(cOH, 2)} unit="M" color="violet" />
        </>
      }
    />
  );
};
