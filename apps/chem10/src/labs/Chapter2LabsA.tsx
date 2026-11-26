import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
} from '../components/LabUI';

/* =========================================================
   LAB 2-1: Atmosphere Layers & Fractional Distillation of Liquid Air
   ========================================================= */
const AIR_COMPONENTS = [
  { sym: 'He', name: 'هلیم', bp: -269, pct: '0.0005%', color: '#f43f5e' },
  { sym: 'N₂', name: 'نیتروژن', bp: -196, pct: '78.08%', color: '#3b82f6' },
  { sym: 'Ar', name: 'آرگون', bp: -186, pct: '0.93%', color: '#8b5cf6' },
  { sym: 'O₂', name: 'اکسیژن', bp: -183, pct: '20.95%', color: '#10b981' },
  { sym: 'CO₂', name: 'کربن دی‌اکسید', bp: -78, pct: '0.04%', color: '#f59e0b', sublimes: true },
  { sym: 'H₂O', name: 'بخار آب', bp: 0, pct: '~1%', color: '#06b6d4', freezesAt0: true },
];

export const Lab2_1: React.FC = () => {
  const [mode, setMode] = useState<'distill' | 'atmo'>('distill');
  const [tempC, setTempC] = useState(-190);
  const [altKm, setAltKm] = useState(6);
  const [groundTemp, setGroundTemp] = useState(14);

  const tempK = tempC + 273;
  const getPhase = (c: (typeof AIR_COMPONENTS)[number]) => {
    if (c.freezesAt0) return tempC <= 0 ? 'جامد (یخ)' : 'مایع/بخار';
    if (c.sublimes) return tempC <= -78 ? 'جامد (یخ خشک)' : 'گاز';
    return tempC >= c.bp ? 'گاز (جداشده)' : 'مایع';
  };

  // Troposphere model
  const altTempC = groundTemp - 6 * altKm;
  const altTempK = altTempC + 273;
  const pressureAtm = Math.max(0.18, Math.exp(-altKm / 7.8));

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'distill', label: 'تقطیر جزءبه‌جزء هوای مایع' },
                { value: 'atmo', label: 'افت دما و فشار در تروپوسفر' },
              ]}
            />
          </div>

          {mode === 'distill' ? (
            <svg viewBox="0 0 460 235" className="w-full h-auto max-h-[255px]">
              {/* Thermometer bar on left */}
              <rect x="26" y="25" width="16" height="180" rx="8" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
              <rect
                x="28"
                y={203 - Math.max(8, ((tempC + 270) / 295) * 176)}
                width="12"
                height={Math.max(8, ((tempC + 270) / 295) * 176)}
                rx="6"
                fill={tempC < -180 ? '#06b6d4' : tempC < 0 ? '#3b82f6' : '#ef4444'}
              />
              <text x="34" y="222" textAnchor="middle" fontSize="10.5" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                {tempC}°C
              </text>

              {/* Distillation column container */}
              <rect
                x="78"
                y="22"
                width="362"
                height="192"
                rx="16"
                className="fill-white dark:fill-slate-800/80"
                stroke="#cbd5e1"
                strokeWidth="1.8"
              />
              <text x="259" y="42" textAnchor="middle" fontSize="11.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                وضعیت فیزیکی اجزای هوا در دمای {tempC}°C ({tempK} K)
              </text>

              {AIR_COMPONENTS.map((c, idx) => {
                const x = 108 + idx * 60;
                const phase = getPhase(c);
                const isGas = phase.startsWith('گاز');
                const isSolid = phase.startsWith('جامد');
                const cy = isGas ? 84 : isSolid ? 168 : 132;
                return (
                  <g key={c.sym}>
                    <line x1={x} y1="54" x2={x} y2="188" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />
                    {/* Particle representation */}
                    {isSolid ? (
                      <rect x={x - 16} y={cy - 14} width="32" height="28" rx="4" fill={c.color} opacity="0.9" />
                    ) : isGas ? (
                      <>
                        <circle cx={x - 9} cy={cy - 8} r="7" fill={c.color} opacity="0.8" />
                        <circle cx={x + 10} cy={cy + 6} r="7" fill={c.color} opacity="0.8" />
                        <circle cx={x + 2} cy={cy - 14} r="5.5" fill={c.color} opacity="0.6" />
                      </>
                    ) : (
                      <ellipse cx={x} cy={cy} rx="18" ry="13" fill={c.color} opacity="0.92" />
                    )}
                    <text x={x} y={isGas ? cy + 28 : cy + 4} textAnchor="middle" fontSize="11" fontWeight="900" fill={isGas ? c.color : '#fff'}>
                      {c.sym}
                    </text>
                    <text x={x} y="203" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={c.color}>
                      {isGas ? 'گاز' : isSolid ? 'جامد' : 'مایع'}
                    </text>
                  </g>
                );
              })}
            </svg>
          ) : (
            <svg viewBox="0 0 460 235" className="w-full h-auto max-h-[255px]">
              <defs>
                <linearGradient id="skyGrad" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="70%" stopColor="#1d4ed8" />
                  <stop offset="100%" stopColor="#0f172a" />
                </linearGradient>
              </defs>
              <rect x="20" y="16" width="420" height="202" rx="16" fill="url(#skyGrad)" />
              {/* Mountain / Ground */}
              <polygon points="20,218 85,172 150,218" fill="#15803d" />
              <polygon points="110,218 210,160 315,218" fill="#166534" />
              <rect x="20" y="204" width="420" height="14" fill="#14532d" />

              {/* Altitude marker */}
              {(() => {
                const y = 200 - (altKm / 12) * 165;
                return (
                  <g>
                    <line x1="40" y1={y} x2="420" y2={y} stroke="#fde047" strokeWidth="2" strokeDasharray="5 4" />
                    <circle cx="220" cy={y} r="9" fill="#facc15" stroke="#fff" strokeWidth="2" />
                    <rect x="255" y={Math.max(24, y - 22)} width="155" height="44" rx="10" fill="#0f172a" fillOpacity="0.82" stroke="#fde047" strokeWidth="1.2" />
                    <text x="332" y={Math.max(42, y - 4)} textAnchor="middle" fontSize="11" fontWeight="900" fill="#fde047">
                      ارتفاع: {altKm} km
                    </text>
                    <text x="332" y={Math.max(58, y + 12)} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#38bdf8">
                      θ = {altTempC}°C | P ≈ {pressureAtm.toFixed(2)} atm
                    </text>
                  </g>
                );
              })()}
              <text x="55" y="34" fontSize="11" fontWeight="800" fill="#e2e8f0">
                انتهای تروپوسفر (~12 km)
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        mode === 'distill' ? (
          <div className="space-y-4">
            <SliderControl
              label="دمای ستون تقطیر"
              symbol="\theta"
              value={tempC}
              min={-270}
              max={25}
              step={1}
              unit="°C"
              accentClass="text-emerald-600"
              onChange={setTempC}
            />
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
              دماهای کلیدی کتاب درسی (صفحه ۵۲):
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { t: -200, label: '-200°C (هوای مایع)' },
                { t: -195, label: '-195°C (خروج N₂)' },
                { t: -185, label: '-185°C (خروج Ar)' },
                { t: -180, label: '-180°C (خروج O₂)' },
                { t: -80, label: '-80°C (جامد CO₂)' },
              ].map((p) => (
                <button
                  key={p.t}
                  type="button"
                  onClick={() => setTempC(p.t)}
                  className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 hover:bg-emerald-100 dark:bg-slate-800 dark:hover:bg-emerald-950 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <SliderControl
              label="ارتفاع از سطح زمین"
              symbol="h"
              value={altKm}
              min={0}
              max={12}
              step={0.5}
              unit="km"
              accentClass="text-emerald-600"
              onChange={setAltKm}
            />
            <SliderControl
              label="دمای سطح زمین"
              symbol="\theta_0"
              value={groundTemp}
              min={0}
              max={35}
              step={1}
              unit="°C"
              accentClass="text-amber-500"
              onChange={setGroundTemp}
            />
          </div>
        )
      }
      formula={
        mode === 'distill' ? (
          <LiveFormulaCard
            title="تبدیل دمای سلسیوس به کلوین و ترتیب جداسازی در تقطیر هوا"
            formulaTex="T(\text{K}) = \theta(^\circ\text{C}) + 273, \qquad T_b:\; \text{He}(-269) < \text{N}_2(-196) < \text{Ar}(-186) < \text{O}_2(-183)"
            substitutedTex={`T = (${tempC}) + 273 = ${tempK}\\;\\text{K}`}
            symbols={[
              { symbol: 'T', meaning: 'دمای مطلق برحسب کلوین', unit: 'K' },
              { symbol: '\\theta', meaning: 'دما برحسب درجه سلسیوس', unit: '°C' },
              { symbol: 'T_b', meaning: 'نقطه جوش گاز در فشار $1\\;\\text{atm}$', unit: '°C' },
            ]}
            insight="چون نقطه جوش نیتروژن ($-196^\circ\text{C}$) پایین‌تر از آرگون ($-186^\circ\text{C}$) و اکسیژن ($-183^\circ\text{C}$) است، با گرم کردن هوای مایع ابتدا نیتروژن تبخیر و جدا می‌شود."
          />
        ) : (
          <LiveFormulaCard
            title="رابطه افت دما با ارتفاع در لایه تروپوسفر"
            formulaTex="\theta(h) = \theta_0 - 6\,h \qquad (0 \le h \le 12\;\text{km})"
            substitutedTex={`\\theta(${altKm}) = ${groundTemp} - 6(${altKm}) = ${altTempC}^\\circ\\text{C} = ${altTempK}\\;\\text{K}`}
            symbols={[
              { symbol: '\\theta_0', meaning: 'میانگین دمای سطح زمین', unit: '°C' },
              { symbol: 'h', meaning: 'ارتفاع از سطح زمین در تروپوسفر', unit: 'km' },
              { symbol: '6', meaning: 'آهنگ افت دما به ازای هر کیلومتر ارتفاع', unit: '°C/km' },
            ]}
            insight="حدود $75\%$ جرم هواکره در تروپوسفر قرار دارد و با افزایش ارتفاع هم دما (در تروپوسفر) و هم فشار هوا و فشار گاز اکسیژن کاهش می‌یابد."
          />
        )
      }
      metrics={
        mode === 'distill' ? (
          <>
            <MetricCard label="دمای کلوین ($T$)" value={`${tempK}`} unit="K" color="emerald" />
            <MetricCard label="حالت نیتروژن ($\text{N}_2$)" value={tempC >= -196 ? 'گاز' : 'مایع'} sublabel="$T_b = -196^\circ\text{C}$" color="cyan" />
            <MetricCard label="حالت آرگون ($\text{Ar}$)" value={tempC >= -186 ? 'گاز' : 'مایع'} sublabel="$T_b = -186^\circ\text{C}$" color="violet" />
            <MetricCard label="حالت اکسیژن ($\text{O}_2$)" value={tempC >= -183 ? 'گاز' : 'مایع'} sublabel="$T_b = -183^\circ\text{C}$" color="amber" />
          </>
        ) : (
          <>
            <MetricCard label="دمای سلسیوس" value={`${altTempC}`} unit="°C" color="cyan" />
            <MetricCard label="دمای کلوین" value={`${altTempK}`} unit="K" color="indigo" />
            <MetricCard label="فشار تقریبی هوا" value={pressureAtm.toFixed(2)} unit="atm" color="emerald" />
            <MetricCard label="فشار تقریبی $\text{O}_2$" value={(pressureAtm * 0.21).toFixed(2)} unit="atm" sublabel="$\sim 21\%$ هوا" color="amber" />
          </>
        )
      }
    />
  );
};

/* =========================================================
   LAB 2-2: Basic vs Acidic Oxides (pH Lab) & Nomenclature
   ========================================================= */
const OXIDES = [
  { id: 'CaO', name: 'کلسیم اکسید (آهک)', type: 'بازی (فلزی)', ph: 12.2, color: '#2563eb', rxn: '\\text{CaO}(s) + \\text{H}_2\\text{O}(l) \\rightarrow \\text{Ca(OH)}_2(aq)', use: 'کنترل اسیدی بودن خاک کشاورزی و دریاچه‌های اسیدی' },
  { id: 'Na2O', name: 'سدیم اکسید', type: 'بازی (فلزی)', ph: 13.0, color: '#1d4ed8', rxn: '\\text{Na}_2\\text{O}(s) + \\text{H}_2\\text{O}(l) \\rightarrow 2\\text{NaOH}(aq)', use: 'اکسید فلزی قوی، تولید محلول بسیار بازی' },
  { id: 'MgO', name: 'منیزیم اکسید', type: 'بازی (فلزی)', ph: 10.3, color: '#0284c7', rxn: '\\text{MgO}(s) + \\text{H}_2\\text{O}(l) \\rightarrow \\text{Mg(OH)}_2(aq)', use: 'خاصیت بازی ملایم و جذب‌کننده $\\text{CO}_2$' },
  { id: 'CO2', name: 'کربن دی‌اکسید', type: 'اسیدی (نافلزی)', ph: 4.5, color: '#f97316', rxn: '\\text{CO}_2(g) + \\text{H}_2\\text{O}(l) \\rightarrow \\text{H}_2\\text{CO}_3(aq)', use: 'آب گازدار؛ افزایش آن در دریا به اسکلت آهکی مرجان‌ها آسیب می‌زند' },
  { id: 'SO2', name: 'گوگرد دی‌اکسید', type: 'اسیدی (نافلزی)', ph: 2.8, color: '#ef4444', rxn: '\\text{SO}_2(g) + \\text{H}_2\\text{O}(l) \\rightarrow \\text{H}_2\\text{SO}_3(aq)', use: 'عامل اصلی باران اسیدی ناشی از سوختن زغال سنگ' },
  { id: 'SO3', name: 'گوگرد تری‌اکسید', type: 'اسیدی (نافلزی)', ph: 1.5, color: '#dc2626', rxn: '\\text{SO}_3(g) + \\text{H}_2\\text{O}(l) \\rightarrow \\text{H}_2\\text{SO}_4(aq)', use: 'تولید صنعتی سولفوریک اسید (اکسید اسیدی قوی)' },
];

const NAMING_ITEMS = [
  { formula: 'FeO', tex: '\\text{FeO}', name: 'آهن (II) اکسید', kind: 'یونی (فلز چندظرفیتی)', rule: 'چون $\\text{O}^{2-}$ است، بار آهن $+2$ $\\leftarrow$ عدد رومی II' },
  { formula: 'Fe2O3', tex: '\\text{Fe}_2\\text{O}_3', name: 'آهن (III) اکسید', kind: 'یونی (فلز چندظرفیتی)', rule: 'سه یون $\\text{O}^{2-}$ با دو یون $\\text{Fe}^{3+}$ خنثی می‌شود $\\leftarrow$ عدد رومی III' },
  { formula: 'Cu2S', tex: '\\text{Cu}_2\\text{S}', name: 'مس (I) سولفید', kind: 'یونی (فلز چندظرفیتی)', rule: 'یک $\\text{S}^{2-}$ با دو $\\text{Cu}^+$ خنثی می‌شود $\\leftarrow$ عدد رومی I' },
  { formula: 'N2O4', tex: '\\text{N}_2\\text{O}_4', name: 'دی‌نیتروژن تترا اکسید', kind: 'مولکولی (نافلز+نافلز)', rule: '۲ نیتروژن (دی) + ۴ اکسیژن (تترا) + پسوند ید' },
  { formula: 'CO', tex: '\\text{CO}', name: 'کربن مونوکسید', kind: 'مولکولی (نافلز+نافلز)', rule: 'حذف «مونو» پیش از عنصر سمت چپ + مونوکسید' },
  { formula: 'SiBr4', tex: '\\text{SiBr}_4', name: 'سیلیسیم تترا برمید', kind: 'مولکولی (نافلز+نافلز)', rule: '۱ سیلیسیم (بدون مونو) + ۴ برم (تترا برمید)' },
];

export const Lab2_2: React.FC = () => {
  const [mode, setMode] = useState<'oxides' | 'naming'>('oxides');
  const [oxideId, setOxideId] = useState('CaO');
  const [namingIdx, setNamingIdx] = useState(0);

  const ox = OXIDES.find((o) => o.id === oxideId) || OXIDES[0];
  const nm = NAMING_ITEMS[namingIdx];
  const isBasic = ox.ph > 7;
  const phX = 45 + (ox.ph / 14) * 360;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'oxides', label: 'آزمایشگاه کاغذ pH اکسیدها' },
                { value: 'naming', label: 'تحلیلگر نام‌گذاری ترکیبات' },
              ]}
            />
          </div>

          {mode === 'oxides' ? (
            <svg viewBox="0 0 450 230" className="w-full h-auto max-h-[250px]">
              {/* Beaker */}
              <path
                d="M 155 45 L 155 152 Q 155 162 165 162 L 285 162 Q 295 162 295 152 L 295 45"
                fill="none"
                stroke="#64748b"
                strokeWidth="3"
              />
              {/* Liquid inside beaker */}
              <rect x="158" y="88" width="134" height="71" rx="6" fill={ox.color} opacity="0.22" />
              <line x1="158" y1="88" x2="292" y2="88" stroke={ox.color} strokeWidth="2" />

              {/* pH paper dipped in beaker */}
              <rect x="214" y="28" width="22" height="58" rx="3" fill="#fef08a" stroke="#eab308" strokeWidth="1.2" />
              <rect x="214" y="86" width="22" height="46" rx="3" fill={ox.color} stroke={ox.color} strokeWidth="1.2" />
              <text x="225" y="148" textAnchor="middle" fontSize="11" fontWeight="900" fill={ox.color}>
                pH ≈ {ox.ph.toFixed(1)}
              </text>

              {/* Oxide badge */}
              <rect x="20" y="55" width="112" height="54" rx="12" className="fill-white dark:fill-slate-800" stroke={ox.color} strokeWidth="1.8" />
              <text x="76" y="77" textAnchor="middle" fontSize="14" fontWeight="900" fill={ox.color}>
                {ox.id}
              </text>
              <text x="76" y="97" textAnchor="middle" fontSize="10.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                {ox.type}
              </text>

              {/* Status badge right */}
              <rect x="318" y="55" width="112" height="54" rx="12" className="fill-white dark:fill-slate-800" stroke={ox.color} strokeWidth="1.8" />
              <text x="374" y="78" textAnchor="middle" fontSize="12" fontWeight="900" fill={ox.color}>
                {isBasic ? 'محلول بازی' : 'محلول اسیدی'}
              </text>
              <text x="374" y="97" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                {isBasic ? 'pH > 7' : 'pH < 7'}
              </text>

              {/* pH scale gradient bar */}
              <defs>
                <linearGradient id="phBar" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#dc2626" />
                  <stop offset="35%" stopColor="#f59e0b" />
                  <stop offset="50%" stopColor="#10b981" />
                  <stop offset="75%" stopColor="#0284c7" />
                  <stop offset="100%" stopColor="#1d4ed8" />
                </linearGradient>
              </defs>
              <rect x="45" y="185" width="360" height="14" rx="7" fill="url(#phBar)" />
              <polygon points={`${phX},183 ${phX - 6},173 ${phX + 6},173`} fill="#0f172a" className="dark:fill-white" />
              <text x="45" y="215" fontSize="10" fontWeight="800" fill="#dc2626">0 (اسیدی قوی)</text>
              <text x="225" y="215" textAnchor="middle" fontSize="10" fontWeight="800" fill="#059669">7 (خنثی)</text>
              <text x="405" y="215" textAnchor="end" fontSize="10" fontWeight="800" fill="#1d4ed8">14 (بازی قوی)</text>
            </svg>
          ) : (
            <svg viewBox="0 0 450 220" className="w-full h-auto max-h-[240px]">
              <rect x="25" y="22" width="400" height="176" rx="18" className="fill-white dark:fill-slate-800/90" stroke="#10b981" strokeWidth="2" />
              <text x="225" y="54" textAnchor="middle" fontSize="12" fontWeight="800" fill="#059669">
                {nm.kind}
              </text>
              <text x="225" y="106" textAnchor="middle" fontSize="34" fontWeight="900" className="fill-slate-900 dark:fill-white">
                {nm.formula}
              </text>
              <line x1="85" y1="126" x2="365" y2="126" stroke="#e2e8f0" strokeWidth="1.5" />
              <text x="225" y="158" textAnchor="middle" fontSize="18" fontWeight="900" fill="#4f46e5">
                {nm.name}
              </text>
              <text x="225" y="184" textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-slate-500 dark:fill-slate-400">
                قاعده کتاب درسی صفحات ۵۶ و ۵۷
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        mode === 'oxides' ? (
          <div className="space-y-3">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
              اکسید موردنظر را برای انحلال در آب انتخاب کنید:
            </div>
            <div className="grid grid-cols-2 gap-2">
              {OXIDES.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setOxideId(o.id)}
                  className={`p-2.5 rounded-xl border text-right text-xs font-bold cursor-pointer transition-all ${
                    oxideId === o.id
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span>{o.name}</span>
                    <span dir="ltr" className="font-mono">{o.id}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
              نمونه‌های کلیدی نام‌گذاری یونی و مولکولی:
            </div>
            <div className="grid grid-cols-2 gap-2">
              {NAMING_ITEMS.map((item, idx) => (
                <button
                  key={item.formula}
                  type="button"
                  onClick={() => setNamingIdx(idx)}
                  className={`p-2.5 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                    namingIdx === idx
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div dir="ltr" className="font-mono">{item.formula}</div>
                  <div className="text-[10px] opacity-85 mt-0.5">{item.name}</div>
                </button>
              ))}
            </div>
          </div>
        )
      }
      formula={
        mode === 'oxides' ? (
          <LiveFormulaCard
            title="واکنش اکسید با آب و خاصیت اسیدی/بازی"
            formulaTex={ox.rxn}
            symbols={[
              { symbol: '\\text{pH} > 7', meaning: 'محلول بازی حاصل از اکسید فلزی', unit: 'بازی' },
              { symbol: '\\text{pH} < 7', meaning: 'محلول اسیدی حاصل از اکسید نافلزی', unit: 'اسیدی' },
            ]}
            insight={ox.use}
          />
        ) : (
          <LiveFormulaCard
            title="قاعده نام‌گذاری ترکیب انتخاب‌شده"
            formulaTex={`${nm.tex} \\;\\Longleftrightarrow\\; \\text{${nm.name}}`}
            symbols={[
              { symbol: '\\text{I, II, III}', meaning: 'اعداد رومی برای فلزهای چندظرفیتی (آهن، مس، کروم)', unit: 'یونی' },
              { symbol: '\\text{دی، تری، تترا}', meaning: 'پیشوند شمارش اتم‌ها در ترکیبات مولکولی', unit: 'مولکولی' },
            ]}
            insight={nm.rule}
          />
        )
      }
      metrics={
        mode === 'oxides' ? (
          <>
            <MetricCard label="نوع اکسید" value={ox.type} color={isBasic ? 'cyan' : 'rose'} />
            <MetricCard label="pH تقریبی محلول" value={ox.ph.toFixed(1)} color={isBasic ? 'indigo' : 'amber'} />
            <MetricCard label="عنصر متصل به O" value={isBasic ? 'فلز' : 'نافلز'} color="emerald" />
            <MetricCard label="تأثیر بر آب" value={isBasic ? 'تولید باز' : 'تولید اسید'} color="violet" />
          </>
        ) : (
          <>
            <MetricCard label="نوع ترکیب" value={nm.kind.split(' ')[0]} color="emerald" />
            <MetricCard label="فرمول" value={nm.formula} color="indigo" />
            <MetricCard label="پیشوند یونانی" value={nm.kind.startsWith('مولکولی') ? 'لازم است' : 'ممنوع!'} color="amber" />
            <MetricCard label="عدد رومی" value={nm.kind.startsWith('یونی') ? 'لازم است' : 'ممنوع!'} color="cyan" />
          </>
        )
      }
    />
  );
};

/* =========================================================
   LAB 2-3: Interactive Chemical Equation Balancer
   ========================================================= */
interface BalanceRxn {
  id: string;
  label: string;
  species: { formula: string; tex: string; side: 'L' | 'R'; atoms: Record<string, number> }[];
  solution: number[];
  elements: string[];
}

const BALANCE_RXNS: BalanceRxn[] = [
  {
    id: 'CH4',
    label: 'سوختن متان',
    species: [
      { formula: 'CH₄', tex: '\\text{CH}_4', side: 'L', atoms: { C: 1, H: 4 } },
      { formula: 'O₂', tex: '\\text{O}_2', side: 'L', atoms: { O: 2 } },
      { formula: 'CO₂', tex: '\\text{CO}_2', side: 'R', atoms: { C: 1, O: 2 } },
      { formula: 'H₂O', tex: '\\text{H}_2\\text{O}', side: 'R', atoms: { H: 2, O: 1 } },
    ],
    solution: [1, 2, 1, 2],
    elements: ['C', 'H', 'O'],
  },
  {
    id: 'C3H8',
    label: 'سوختن پروپان',
    species: [
      { formula: 'C₃H₈', tex: '\\text{C}_3\\text{H}_8', side: 'L', atoms: { C: 3, H: 8 } },
      { formula: 'O₂', tex: '\\text{O}_2', side: 'L', atoms: { O: 2 } },
      { formula: 'CO₂', tex: '\\text{CO}_2', side: 'R', atoms: { C: 1, O: 2 } },
      { formula: 'H₂O', tex: '\\text{H}_2\\text{O}', side: 'R', atoms: { H: 2, O: 1 } },
    ],
    solution: [1, 5, 3, 4],
    elements: ['C', 'H', 'O'],
  },
  {
    id: 'C2H5OH',
    label: 'سوختن اتانول',
    species: [
      { formula: 'C₂H₅OH', tex: '\\text{C}_2\\text{H}_5\\text{OH}', side: 'L', atoms: { C: 2, H: 6, O: 1 } },
      { formula: 'O₂', tex: '\\text{O}_2', side: 'L', atoms: { O: 2 } },
      { formula: 'CO₂', tex: '\\text{CO}_2', side: 'R', atoms: { C: 1, O: 2 } },
      { formula: 'H₂O', tex: '\\text{H}_2\\text{O}', side: 'R', atoms: { H: 2, O: 1 } },
    ],
    solution: [1, 3, 2, 3],
    elements: ['C', 'H', 'O'],
  },
  {
    id: 'Fe2O3',
    label: 'ذوب‌آهن (Fe₂O₃+C)',
    species: [
      { formula: 'Fe₂O₃', tex: '\\text{Fe}_2\\text{O}_3', side: 'L', atoms: { Fe: 2, O: 3 } },
      { formula: 'C', tex: '\\text{C}', side: 'L', atoms: { C: 1 } },
      { formula: 'Fe', tex: '\\text{Fe}', side: 'R', atoms: { Fe: 1 } },
      { formula: 'CO₂', tex: '\\text{CO}_2', side: 'R', atoms: { C: 1, O: 2 } },
    ],
    solution: [2, 3, 4, 3],
    elements: ['Fe', 'C', 'O'],
  },
  {
    id: 'NH3',
    label: 'اکسایش آمونیاک',
    species: [
      { formula: 'NH₃', tex: '\\text{NH}_3', side: 'L', atoms: { N: 1, H: 3 } },
      { formula: 'O₂', tex: '\\text{O}_2', side: 'L', atoms: { O: 2 } },
      { formula: 'NO', tex: '\\text{NO}', side: 'R', atoms: { N: 1, O: 1 } },
      { formula: 'H₂O', tex: '\\text{H}_2\\text{O}', side: 'R', atoms: { H: 2, O: 1 } },
    ],
    solution: [4, 5, 4, 6],
    elements: ['N', 'H', 'O'],
  },
  {
    id: 'Ca3P2',
    label: 'واکنش Ca₃P₂ + H₂O',
    species: [
      { formula: 'Ca₃P₂', tex: '\\text{Ca}_3\\text{P}_2', side: 'L', atoms: { Ca: 3, P: 2 } },
      { formula: 'H₂O', tex: '\\text{H}_2\\text{O}', side: 'L', atoms: { H: 2, O: 1 } },
      { formula: 'Ca(OH)₂', tex: '\\text{Ca(OH)}_2', side: 'R', atoms: { Ca: 1, O: 2, H: 2 } },
      { formula: 'PH₃', tex: '\\text{PH}_3', side: 'R', atoms: { P: 1, H: 3 } },
    ],
    solution: [1, 6, 3, 2],
    elements: ['Ca', 'P', 'H', 'O'],
  },
];

function gcdList(nums: number[]): number {
  const g = (a: number, b: number): number => (b === 0 ? a : g(b, a % b));
  return nums.reduce((acc, v) => g(acc, v));
}

export const Lab2_3: React.FC = () => {
  const [rxnIdx, setRxnIdx] = useState(1);
  const [coeffs, setCoeffs] = useState<number[]>([1, 1, 1, 1]);

  const rxn = BALANCE_RXNS[rxnIdx];

  const handleSelectRxn = (idx: number) => {
    setRxnIdx(idx);
    setCoeffs(BALANCE_RXNS[idx].species.map(() => 1));
  };

  const updateCoeff = (i: number, delta: number) => {
    setCoeffs((prev) => prev.map((c, idx) => (idx === i ? Math.max(1, Math.min(12, c + delta)) : c)));
  };

  const counts = rxn.elements.map((el) => {
    let left = 0;
    let right = 0;
    rxn.species.forEach((sp, i) => {
      const n = (sp.atoms[el] || 0) * coeffs[i];
      if (sp.side === 'L') left += n;
      else right += n;
    });
    return { el, left, right, ok: left === right };
  });

  const allEqual = counts.every((c) => c.ok);
  const isSimplified = gcdList(coeffs) === 1;
  const isPerfect = allEqual && isSimplified;
  const sumCoeffs = coeffs.reduce((a, b) => a + b, 0);

  const leftTex = rxn.species
    .map((sp, i) => (sp.side === 'L' ? `${coeffs[i] === 1 ? '' : coeffs[i]}${sp.tex}` : null))
    .filter(Boolean)
    .join(' + ');
  const rightTex = rxn.species
    .map((sp, i) => (sp.side === 'R' ? `${coeffs[i] === 1 ? '' : coeffs[i]}${sp.tex}` : null))
    .filter(Boolean)
    .join(' + ');

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
              ترازوی پایستگی اتم‌ها (سمت چپ در برابر سمت راست)
            </span>
            <span
              className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${
                isPerfect
                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                  : allEqual
                  ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                  : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
              }`}
            >
              {isPerfect
                ? 'کاملاً موازنه و ساده شد! ✓'
                : allEqual
                ? 'موازنه است اما ضرایب ساده نیستند!'
                : 'هنوز موازنه نیست'}
            </span>
          </div>

          <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
            {counts.map((c, idx) => {
              const rowY = 34 + idx * (170 / counts.length);
              const maxBar = Math.max(c.left, c.right, 1);
              const wL = (c.left / maxBar) * 140;
              const wR = (c.right / maxBar) * 140;
              return (
                <g key={c.el}>
                  {/* Center element badge */}
                  <circle
                    cx="230"
                    cy={rowY + 12}
                    r="16"
                    fill={c.ok ? '#10b981' : '#ef4444'}
                  />
                  <text x="230" y={rowY + 17} textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff">
                    {c.el}
                  </text>

                  {/* Left bar (Reactants) */}
                  <rect x={202 - wL} y={rowY + 2} width={wL} height="20" rx="6" fill={c.ok ? '#34d399' : '#38bdf8'} />
                  <text x={196 - wL} y={rowY + 16} textAnchor="end" fontSize="12" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                    {c.left}
                  </text>

                  {/* Right bar (Products) */}
                  <rect x="258" y={rowY + 2} width={wR} height="20" rx="6" fill={c.ok ? '#34d399' : '#f97316'} />
                  <text x={264 + wR} y={rowY + 16} textAnchor="start" fontSize="12" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                    {c.right}
                  </text>
                </g>
              );
            })}
            <text x="115" y="18" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0284c7">
              اتم‌های واکنش‌دهنده (چپ)
            </text>
            <text x="345" y="18" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ea580c">
              اتم‌های فراورده (راست)
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {BALANCE_RXNS.map((r, idx) => (
              <button
                key={r.id}
                type="button"
                onClick={() => handleSelectRxn(idx)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                  rxnIdx === idx
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
              ضرایب استوکیومتری را تنظیم کنید:
            </div>
            <div className="grid grid-cols-2 gap-2">
              {rxn.species.map((sp, i) => (
                <div
                  key={`${sp.formula}-${i}`}
                  className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3 py-2"
                >
                  <span className="text-xs font-extrabold" dir="ltr">
                    {sp.formula} <span className="text-[10px] opacity-60">({sp.side === 'L' ? 'چپ' : 'راست'})</span>
                  </span>
                  <div className="flex items-center gap-1.5" dir="ltr">
                    <button
                      type="button"
                      onClick={() => updateCoeff(i, -1)}
                      className="w-6 h-6 rounded-md bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 font-black text-sm cursor-pointer"
                    >
                      −
                    </button>
                    <span className="w-5 text-center font-mono font-black text-sm">{coeffs[i]}</span>
                    <button
                      type="button"
                      onClick={() => updateCoeff(i, 1)}
                      className="w-6 h-6 rounded-md bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 font-black text-sm cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCoeffs([...rxn.solution])}
              className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
            >
              نمایش پاسخ موازنه‌شده
            </button>
            <button
              type="button"
              onClick={() => setCoeffs(rxn.species.map(() => 1))}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer"
            >
              بازنشانی
            </button>
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="معادله شیمیایی با ضرایب فعلی شما"
          formulaTex={`${leftTex} \\longrightarrow ${rightTex}`}
          substitutedTex={`\\text{مجموع ضرایب فعلی} = ${coeffs.join(' + ')} = ${sumCoeffs}`}
          symbols={[
            { symbol: '\\longrightarrow', meaning: 'تبدیل واکنش‌دهنده‌ها (چپ) به فراورده‌ها (راست)', unit: 'واکنش' },
            { symbol: '\\sum m', meaning: 'طبق پایستگی جرم، شمار هر اتم در دو طرف برابر است', unit: 'ثابت' },
          ]}
          insight="در روش وارسی ابتدا به پیچیده‌ترین ترکیب ضریب $1$ بدهید و اگر ضریب کسری ظاهر شد، تمام ضرایب را در مخرج مشترک ضرب کنید تا کوچک‌ترین اعداد طبیعی به دست آیند."
        />
      }
      metrics={
        <>
          <MetricCard label="مجموع ضرایب" value={`${sumCoeffs}`} color="indigo" />
          <MetricCard label="وضعیت موازنه" value={isPerfect ? 'موازنه ✓' : 'نامتوازن'} color={isPerfect ? 'emerald' : 'rose'} />
          <MetricCard label="ب.م.م ضرایب" value={`${gcdList(coeffs)}`} sublabel="برای سادگی باید ۱ باشد" color="cyan" />
          <MetricCard label="عنصرهای متوازن" value={`${counts.filter((c) => c.ok).length} / ${counts.length}`} color="amber" />
        </>
      }
    />
  );
};
