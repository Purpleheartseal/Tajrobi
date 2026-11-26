import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
} from '../components/LabUI';

/* =========================================================
   LAB 2-1: Calorimeter (Q = mcΔθ) & Food Energy Lab
   ========================================================= */
const SUBSTANCES = [
  { id: 'water', name: 'آب خالص', c: 4.184, color: '#0284c7' },
  { id: 'ethanol', name: 'اتانول', c: 2.43, color: '#8b5cf6' },
  { id: 'oil', name: 'روغن زیتون', c: 1.97, color: '#ca8a04' },
  { id: 'al', name: 'آلومینیم', c: 0.9, color: '#64748b' },
  { id: 'ag', name: 'نقره', c: 0.236, color: '#94a3b8' },
  { id: 'au', name: 'طلا', c: 0.128, color: '#eab308' },
] as const;

export const Lab2_1: React.FC = () => {
  const [mode, setMode] = useState<'cal' | 'food'>('cal');

  // Mode 1: Calorimeter
  const [subIdx, setSubIdx] = useState(0);
  const [mass, setMass] = useState(200);
  const [t1, setT1] = useState(25);
  const [t2, setT2] = useState(75);

  // Mode 2: Food energy
  const [carb, setCarb] = useState(40);
  const [prot, setProt] = useState(15);
  const [fat, setFat] = useState(20);

  const sub = SUBSTANCES[subIdx];
  const dT = t2 - t1;
  const C_cap = mass * sub.c;
  const Q_J = C_cap * dT;
  const Q_kJ = Q_J / 1000;
  const Q_kcal = Q_kJ / 4.18;

  // Water comparison for same mass & dT
  const Q_water_kJ = (mass * 4.184 * dT) / 1000;

  // Food calculations
  const eCarb = carb * 17;
  const eProt = prot * 17;
  const eFat = fat * 38;
  const eTotal = eCarb + eProt + eFat;
  const mFood = Math.max(1, carb + prot + fat);
  const avgFuel = eTotal / mFood;
  const kcalFood = eTotal / 4.18;

  const thermFill = Math.max(8, Math.min(100, t2));

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'cal', label: 'گرماسنجی (Q = mcΔθ)' },
                { value: 'food', label: 'ارزش سوختی مواد غذایی' },
              ]}
            />
          </div>

          {mode === 'cal' ? (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              {/* Beaker with substance */}
              <g transform="translate(36, 30)">
                <path d="M 10 10 L 10 132 Q 10 144 22 144 L 128 144 Q 140 144 140 132 L 140 10" fill="none" stroke="#475569" strokeWidth="3" />
                <rect x="14" y="54" width="122" height="86" rx="8" fill={sub.color} fillOpacity="0.45" />
                <text x="75" y="102" textAnchor="middle" fontSize="13" fontWeight="900" className="fill-slate-900 dark:fill-white">
                  {sub.name}
                </text>
                <text x="75" y="122" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-700 dark:fill-slate-200">
                  {mass} g  |  c = {sub.c}
                </text>
                {/* Thermometer */}
                <rect x="114" y="0" width="12" height="106" rx="6" className="fill-white dark:fill-slate-800" stroke="#64748b" strokeWidth="1.5" />
                <rect x="117" y={102 - thermFill * 0.85} width="6" height={thermFill * 0.85} rx="3" fill={dT >= 0 ? '#ef4444' : '#3b82f6'} />
                <circle cx="120" cy="108" r="9" fill={dT >= 0 ? '#ef4444' : '#3b82f6'} />
                <text x="75" y="164" textAnchor="middle" fontSize="10.5" fontWeight="800" fill={dT >= 0 ? '#e11d48' : '#2563eb'}>
                  {t1}°C → {t2}°C (Δθ = {dT > 0 ? `+${dT}` : dT}°C)
                </text>
              </g>

              {/* Heat bar comparison vs Water */}
              <text x="325" y="42" textAnchor="middle" fontSize="11.5" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                Heat Comparison (same m &amp; Δθ)
              </text>
              {/* Selected bar */}
              <text x="218" y="80" fontSize="10.5" fontWeight="800" className="fill-slate-700 dark:fill-slate-200">
                {sub.name}: {Math.abs(Q_kJ).toFixed(2)} kJ
              </text>
              <rect x="218" y="88" width="215" height="22" rx="6" className="fill-slate-200 dark:fill-slate-800" />
              <rect
                x="218"
                y="88"
                width={Math.max(8, Math.min(215, (sub.c / 4.184) * 215))}
                height="22"
                rx="6"
                fill={sub.color}
              />

              {/* Water reference bar */}
              <text x="218" y="138" fontSize="10.5" fontWeight="800" fill="#0284c7">
                Water ref: {Math.abs(Q_water_kJ).toFixed(2)} kJ
              </text>
              <rect x="218" y="146" width="215" height="22" rx="6" fill="#0284c7" fillOpacity="0.82" />

              <text x="325" y="194" textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-slate-500 dark:fill-slate-400">
                Heat Capacity C = m·c = {C_cap.toFixed(1)} J/°C
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              <text x="230" y="24" textAnchor="middle" fontSize="12" fontWeight="900" className="fill-slate-800 dark:fill-slate-100">
                Macronutrient Energy Breakdown (Total: {eTotal} kJ = {kcalFood.toFixed(0)} kcal)
              </text>

              {/* Stacked bar */}
              {(() => {
                const tot = Math.max(1, eTotal);
                const wC = (eCarb / tot) * 390;
                const wP = (eProt / tot) * 390;
                const wF = (eFat / tot) * 390;
                return (
                  <g>
                    <rect x="35" y="42" width={wC} height="34" rx="4" fill="#0284c7" />
                    <rect x={35 + wC} y="42" width={wP} height="34" fill="#10b981" />
                    <rect x={35 + wC + wP} y="42" width={wF} height="34" rx="4" fill="#f59e0b" />
                  </g>
                );
              })()}

              {/* 3 Fuel cards */}
              {[
                { label: 'Carbs (17 kJ/g)', g: carb, e: eCarb, x: 35, color: '#0284c7' },
                { label: 'Protein (17 kJ/g)', g: prot, e: eProt, x: 170, color: '#10b981' },
                { label: 'Fat (38 kJ/g)', g: fat, e: eFat, x: 305, color: '#f59e0b' },
              ].map((b) => (
                <g key={b.label}>
                  <rect x={b.x} y="96" width="120" height="72" rx="12" className="fill-white dark:fill-slate-900" stroke={b.color} strokeWidth="2" />
                  <text x={b.x + 60} y="116" textAnchor="middle" fontSize="10" fontWeight="800" fill={b.color}>
                    {b.label}
                  </text>
                  <text x={b.x + 60} y="138" textAnchor="middle" fontSize="13.5" fontWeight="900" className="fill-slate-900 dark:fill-white">
                    {b.e} kJ
                  </text>
                  <text x={b.x + 60} y="156" textAnchor="middle" fontSize="10" className="fill-slate-500">
                    {b.g} g ({eTotal > 0 ? Math.round((b.e / eTotal) * 100) : 0}%)
                  </text>
                </g>
              ))}

              <text x="230" y="200" textAnchor="middle" fontSize="11" fontWeight="800" fill="#059669">
                Fat stores 2.24× more energy per gram than Carbs/Protein!
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        mode === 'cal' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {SUBSTANCES.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSubIdx(i)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer transition-all ${
                    subIdx === i
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
            <SliderControl label="جرم نمونه" symbol="m" value={mass} min={20} max={500} step={20} unit="g" accentClass="text-emerald-600" onChange={setMass} />
            <SliderControl label="دمای آغازی" symbol="\theta_1" value={t1} min={0} max={90} step={5} unit="°C" accentClass="text-cyan-600" onChange={setT1} />
            <SliderControl label="دمای پایانی" symbol="\theta_2" value={t2} min={0} max={100} step={5} unit="°C" accentClass="text-rose-600" onChange={setT2} />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              ترکیب درشت‌مغذی‌های خوراکی (جدول ۴ کتاب)
            </div>
            <SliderControl label="جرم کربوهیدرات (17 kJ/g)" symbol="m_{\text{C}}" value={carb} min={0} max={100} step={5} unit="g" accentClass="text-cyan-600" onChange={setCarb} />
            <SliderControl label="جرم پروتئین (17 kJ/g)" symbol="m_{\text{P}}" value={prot} min={0} max={100} step={5} unit="g" accentClass="text-emerald-600" onChange={setProt} />
            <SliderControl label="جرم چربی (38 kJ/g)" symbol="m_{\text{F}}" value={fat} min={0} max={100} step={5} unit="g" accentClass="text-amber-600" onChange={setFat} />
          </div>
        )
      }
      metrics={
        mode === 'cal' ? (
          <>
            <MetricCard label="گرمای مبادله‌شده (Q)" value={Q_kJ.toFixed(2)} unit="kJ" sublabel={`${Q_J.toFixed(0)} J`} color={dT >= 0 ? 'rose' : 'cyan'} />
            <MetricCard label="ظرفیت گرمایی (C=mc)" value={C_cap.toFixed(1)} unit="J/°C" sublabel={`گرمای ویژه c=${sub.c}`} color="emerald" />
            <MetricCard label="معادل کیلوکالری" value={Q_kcal.toFixed(2)} unit="kcal" sublabel="1 cal = 4.18 J" color="amber" />
            <MetricCard label="جهت فرایند" value={dT > 0 ? 'گرماگیر' : dT < 0 ? 'گرماده' : 'هم‌دما'} sublabel={`Δθ = ${dT}°C`} color="indigo" />
          </>
        ) : (
          <>
            <MetricCard label="انرژی کل (کیلوژول)" value={`${eTotal}`} unit="kJ" sublabel={`جرم کل مغذی: ${carb + prot + fat} g`} color="emerald" />
            <MetricCard label="معادل کیلوکالری" value={kcalFood.toFixed(1)} unit="kcal" sublabel="تقسیم بر 4.18" color="amber" />
            <MetricCard label="ارزش سوختی میانگین" value={avgFuel.toFixed(1)} unit="kJ/g" sublabel="هرچه چربی بیشتر ← بالاتر" color="indigo" />
            <MetricCard label="سهم انرژی از چربی" value={`${eTotal > 0 ? Math.round((eFat / eTotal) * 100) : 0}%`} sublabel={`${eFat} kJ از چربی`} color="rose" />
          </>
        )
      }
      formula={
        mode === 'cal' ? (
          <LiveFormulaCard
            title="رابطه زنده گرما و ظرفیت گرمایی"
            formulaTex="Q = m \cdot c \cdot \Delta\theta = C \cdot (\theta_2 - \theta_1)"
            substitutedTex={`Q = ${mass} \\times ${sub.c} \\times (${t2} - ${t1}) = ${Q_J.toFixed(0)}\\;\\text{J} = ${Q_kJ.toFixed(2)}\\;\\text{kJ}`}
            symbols={[
              { symbol: 'Q', meaning: 'گرمای جذب‌شده ($+$) یا آزادشده ($-$)', unit: 'J' },
              { symbol: 'm', meaning: 'جرم نمونه ماده', unit: 'g' },
              { symbol: 'c', meaning: 'گرمای ویژه (تنها وابسته به نوع ماده)', unit: 'J/(g·°C)' },
              { symbol: '\\Delta\\theta', meaning: 'تغییر دما ($\\theta_2 - \\theta_1 = \\Delta T$)', unit: '°C یا K' },
            ]}
            insight="گرمای ویژه آب ($4.184$) بیش از دو برابر روغن زیتون ($1.97$) است؛ بنابراین $200\;\text{g}$ آب در دمای $75^{\circ}\text{C}$ بیش از دو برابر روغن زیتون انرژی گرمایی منتقل می‌کند و تخم‌مرغ را می‌پزد!"
          />
        ) : (
          <LiveFormulaCard
            title="محاسبه انرژی کل مواد غذایی"
            formulaTex="E_{\text{کل}} = 17\,m_{\text{کربوهیدرات}} + 17\,m_{\text{پروتئین}} + 38\,m_{\text{چربی}}"
            substitutedTex={`E = 17(${carb}) + 17(${prot}) + 38(${fat}) = ${eTotal}\\;\\text{kJ} \\approx ${kcalFood.toFixed(1)}\\;\\text{kcal}`}
            symbols={[
              { symbol: '17', meaning: 'ارزش سوختی کربوهیدرات و پروتئین', unit: 'kJ/g' },
              { symbol: '38', meaning: 'ارزش سوختی چربی (بیش از ۲ برابر)', unit: 'kJ/g' },
              { symbol: 'E_{\\text{کل}}', meaning: 'کل انرژی آزادشده از اکسایش غذا در بدن', unit: 'kJ' },
            ]}
            insight="ارزش سوختی همیشه بدون علامت منفی گزارش می‌شود. به دلیل بالا بودن ارزش سوختی چربی ($38\;\text{kJ/g}$)، بدن انرژی مازاد را عمدتاً به شکل چربی ذخیره می‌کند."
          />
        )
      }
    />
  );
};

/* =========================================================
   LAB 2-2: Enthalpy Energy-Level Diagram & Thermostoichiometry
   ========================================================= */
const THERMO_RXNS = [
  {
    id: 'hcl',
    name: 'تشکیل HCl (گرماده)',
    fwdTex: '\\text{H}_2(g) + \\text{Cl}_2(g) \\rightarrow 2\\text{HCl}(g)',
    revTex: '2\\text{HCl}(g) \\rightarrow \\text{H}_2(g) + \\text{Cl}_2(g)',
    rLabel: 'H₂(g) + Cl₂(g)',
    pLabel: '2HCl(g)',
    dH: -184,
    coefMain: 2,
    mainSpecies: 'HCl',
  },
  {
    id: 'haber',
    name: 'تولید آمونیاک (هابر)',
    fwdTex: '\\text{N}_2(g) + 3\\text{H}_2(g) \\rightarrow 2\\text{NH}_3(g)',
    revTex: '2\\text{NH}_3(g) \\rightarrow \\text{N}_2(g) + 3\\text{H}_2(g)',
    rLabel: 'N₂(g) + 3H₂(g)',
    pLabel: '2NH₃(g)',
    dH: -92,
    coefMain: 2,
    mainSpecies: 'NH₃',
  },
  {
    id: 'water_vap',
    name: 'تبخیر آب (یخچال صحرایی)',
    fwdTex: '\\text{H}_2\\text{O}(l) \\rightarrow \\text{H}_2\\text{O}(g)',
    revTex: '\\text{H}_2\\text{O}(g) \\rightarrow \\text{H}_2\\text{O}(l)',
    rLabel: 'H₂O(l)',
    pLabel: 'H₂O(g)',
    dH: 44.1,
    coefMain: 1,
    mainSpecies: 'H₂O',
  },
  {
    id: 'ozone',
    name: 'تولید اوزون (گرماگیر)',
    fwdTex: '3\\text{O}_2(g) \\rightarrow 2\\text{O}_3(g)',
    revTex: '2\\text{O}_3(g) \\rightarrow 3\\text{O}_2(g)',
    rLabel: '3O₂(g)',
    pLabel: '2O₃(g)',
    dH: 286,
    coefMain: 2,
    mainSpecies: 'O₃',
  },
  {
    id: 'coldpack',
    name: 'کیسه سرد (NH₄NO₃)',
    fwdTex: '\\text{NH}_4\\text{NO}_3(s) \\rightarrow \\text{NH}_4^+(aq) + \\text{NO}_3^-(aq)',
    revTex: '\\text{NH}_4^+(aq) + \\text{NO}_3^-(aq) \\rightarrow \\text{NH}_4\\text{NO}_3(s)',
    rLabel: 'NH₄NO₃(s)',
    pLabel: 'NH₄⁺(aq) + NO₃⁻(aq)',
    dH: 26,
    coefMain: 1,
    mainSpecies: 'NH₄NO₃',
  },
  {
    id: 'hotpack',
    name: 'کیسه گرم (CaCl₂)',
    fwdTex: '\\text{CaCl}_2(s) \\rightarrow \\text{Ca}^{2+}(aq) + 2\\text{Cl}^-(aq)',
    revTex: '\\text{Ca}^{2+}(aq) + 2\\text{Cl}^-(aq) \\rightarrow \\text{CaCl}_2(s)',
    rLabel: 'CaCl₂(s)',
    pLabel: 'Ca²⁺(aq) + 2Cl⁻(aq)',
    dH: -83,
    coefMain: 1,
    mainSpecies: 'CaCl₂',
  },
] as const;

export const Lab2_2: React.FC = () => {
  const [rxnIdx, setRxnIdx] = useState(0);
  const [reverse, setReverse] = useState(false);
  const [moles, setMoles] = useState(2.0);

  const rxn = THERMO_RXNS[rxnIdx];
  const dH = reverse ? -rxn.dH : rxn.dH;
  const isExo = dH < 0;
  const rText = reverse ? rxn.pLabel : rxn.rLabel;
  const pText = reverse ? rxn.rLabel : rxn.pLabel;
  const eqTex = reverse ? rxn.revTex : rxn.fwdTex;
  const Q_total = (moles / rxn.coefMain) * Math.abs(dH);

  const yR = isExo ? 64 : 156;
  const yP = isExo ? 156 : 64;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-amber-50/30 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex flex-wrap justify-center gap-1.5">
            {THERMO_RXNS.map((r, i) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setRxnIdx(i);
                  setReverse(false);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer transition-all ${
                  rxnIdx === i
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                {r.name}
              </button>
            ))}
          </div>

          <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
            {/* Enthalpy vertical axis */}
            <line x1="48" y1="200" x2="48" y2="24" stroke="#64748b" strokeWidth="2.5" />
            <polygon points="48,18 42,30 54,30" fill="#64748b" />
            <text x="34" y="34" textAnchor="end" fontSize="12" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
              H
            </text>
            <line x1="48" y1="200" x2="435" y2="200" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="430" y="215" textAnchor="end" fontSize="10" fontWeight="700" className="fill-slate-500">
              Reaction Progress →
            </text>

            {/* Reactants shelf */}
            <line x1="72" y1={yR} x2="205" y2={yR} stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
            <text x="138" y={yR - 10} textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#0284c7">
              {rText}
            </text>
            <text x="138" y={yR + 17} textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-slate-500">
              Reactants ({isExo ? 'Higher H, Less Stable' : 'Lower H, More Stable'})
            </text>

            {/* Products shelf */}
            <line x1="275" y1={yP} x2="415" y2={yP} stroke="#10b981" strokeWidth="4" strokeLinecap="round" />
            <text x="345" y={yP - 10} textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#059669">
              {pText}
            </text>
            <text x="345" y={yP + 17} textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-slate-500">
              Products ({isExo ? 'Lower H, More Stable' : 'Higher H, Less Stable'})
            </text>

            {/* Connecting curve & vertical ΔH arrow */}
            <path
              d={`M 205 ${yR} C 240 ${yR}, 240 ${yP}, 275 ${yP}`}
              fill="none"
              stroke="#94a3b8"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            <line
              x1="240"
              y1={yR}
              x2="240"
              y2={isExo ? yP - 8 : yP + 8}
              stroke={isExo ? '#e11d48' : '#2563eb'}
              strokeWidth="3.5"
            />
            <polygon
              points={isExo ? `240,${yP} 233,${yP - 12} 247,${yP - 12}` : `240,${yP} 233,${yP + 12} 247,${yP + 12}`}
              fill={isExo ? '#e11d48' : '#2563eb'}
            />
            <rect x="195" y="96" width="90" height="28" rx="8" fill={isExo ? '#ffe4e6' : '#dbeafe'} stroke={isExo ? '#e11d48' : '#2563eb'} strokeWidth="1.5" />
            <text x="240" y="114" textAnchor="middle" fontSize="11.5" fontWeight="900" fill={isExo ? '#be123c' : '#1d4ed8'}>
              ΔH = {dH > 0 ? `+${dH}` : dH} kJ
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100">جهت واکنش:</span>
            <SegmentedButtons
              value={reverse ? 'rev' : 'fwd'}
              onChange={(v) => setReverse(v === 'rev')}
              options={[
                { value: 'fwd', label: 'واکنش رفت' },
                { value: 'rev', label: 'واکنش برگشت (وارونه)' },
              ]}
            />
          </div>
          <SliderControl
            label={`مقدار مولی گونه شاخص (${rxn.mainSpecies})`}
            symbol="n"
            value={moles}
            min={0.5}
            max={6.0}
            step={0.5}
            unit="mol"
            accentClass="text-emerald-600 dark:text-emerald-400"
            onChange={setMoles}
          />
          <div className={`rounded-xl p-3 text-xs leading-6 border ${isExo ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200' : 'bg-sky-50/70 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800 text-sky-900 dark:text-sky-200'}`}>
            {isExo
              ? `این واکنش گرماده است (ΔH < 0): سطح آنتالپی فراورده‌ها پایین‌تر است، پس فراورده‌ها پایدارترند و گرما به محیط آزاد می‌شود.`
              : `این واکنش گرماگیر است (ΔH > 0): سطح آنتالپی واکنش‌دهنده‌ها پایین‌تر و پایدارتر است و سامانه از محیط گرما جذب می‌کند.`}
          </div>
        </div>
      }
      metrics={
        <>
          <MetricCard label="تغییر آنتالپی معادله" value={dH > 0 ? `+${dH}` : `${dH}`} unit="kJ" sublabel={isExo ? 'گرماده (خروج گرما)' : 'گرماگیر (جذب گرما)'} color={isExo ? 'rose' : 'cyan'} />
          <MetricCard label={`گرما برای ${moles} مول ${rxn.mainSpecies}`} value={Q_total.toFixed(1)} unit="kJ" sublabel={isExo ? 'آزادشده' : 'جذب‌شده'} color="amber" />
          <MetricCard label="سمت پایدارتر" value={isExo ? 'فراورده‌ها' : 'واکنش‌دهنده‌ها'} sublabel="دارای سطح آنتالپی پایین‌تر" color="emerald" />
          <MetricCard label="ضریب گونه شاخص" value={`${rxn.coefMain}`} sublabel={`به ازای ${rxn.coefMain} mol ${rxn.mainSpecies}`} color="indigo" />
        </>
      }
      formula={
        <LiveFormulaCard
          title="معادله گرماشیمیایی و استوکیومتری گرما"
          formulaTex={`${eqTex}, \\qquad \\Delta H = ${dH > 0 ? `+${dH}` : dH}\\;\\text{kJ}`}
          substitutedTex={`Q = \\frac{${moles}\\;\\text{mol}}{${rxn.coefMain}\\;\\text{mol}} \\times ${Math.abs(dH)}\\;\\text{kJ} = ${Q_total.toFixed(1)}\\;\\text{kJ}`}
          symbols={[
            { symbol: '\\Delta H', meaning: 'تغییر آنتالپی معادله موازنه‌شده ($H_P - H_R$)', unit: 'kJ' },
            { symbol: 'n', meaning: 'تعداد مول مصرفی یا تولیدی گونه شاخص', unit: 'mol' },
            { symbol: 'Q', meaning: 'مقدار گرمای کل مبادله‌شده با محیط', unit: 'kJ' },
          ]}
          insight="با وارونه کردن هر معادله گرماشیمیایی، جای واکنش‌دهنده‌ها و فراورده‌ها عوض شده و علامت $\Delta H$ قرینه می‌شود اما بزرگی آن تغییر نمی‌کند."
        />
      }
    />
  );
};

/* =========================================================
   LAB 2-3: Bond Enthalpy & Combustion Trend Lab
   ========================================================= */
const BOND_RXNS = [
  {
    id: 'hcl',
    title: 'H₂ + Cl₂ → 2HCl',
    eqTex: '\\text{H}-\\text{H} + \\text{Cl}-\\text{Cl} \\rightarrow 2\\,\\text{H}-\\text{Cl}',
    broken: [{ b: 'H-H', n: 1, e: 436 }, { b: 'Cl-Cl', n: 1, e: 242 }],
    formed: [{ b: 'H-Cl', n: 2, e: 431 }],
    expDH: -184,
  },
  {
    id: 'h2o',
    title: '2H₂ + O₂ → 2H₂O(g)',
    eqTex: '2\\,\\text{H}-\\text{H} + \\text{O}=\\text{O} \\rightarrow 2\\,\\text{H}-\\text{O}-\\text{H}',
    broken: [{ b: 'H-H', n: 2, e: 436 }, { b: 'O=O', n: 1, e: 495 }],
    formed: [{ b: 'O-H', n: 4, e: 463 }],
    expDH: -484,
  },
  {
    id: 'hydro',
    title: 'C₂H₄ + H₂ → C₂H₆',
    eqTex: '\\text{C}_2\\text{H}_4(g) + \\text{H}_2(g) \\rightarrow \\text{C}_2\\text{H}_6(g)',
    broken: [{ b: 'C=C', n: 1, e: 614 }, { b: 'H-H', n: 1, e: 436 }],
    formed: [{ b: 'C-C', n: 1, e: 348 }, { b: 'C-H', n: 2, e: 415 }],
    expDH: -136,
  },
  {
    id: 'n2h4',
    title: 'N₂ + 2H₂ → N₂H₄',
    eqTex: '\\text{N}\\equiv\\text{N} + 2\\,\\text{H}-\\text{H} \\rightarrow \\text{H}_2\\text{N}-\\text{NH}_2',
    broken: [{ b: 'N≡N', n: 1, e: 945 }, { b: 'H-H', n: 2, e: 436 }],
    formed: [{ b: 'N-N', n: 1, e: 163 }, { b: 'N-H', n: 4, e: 391 }],
    expDH: 91,
  },
] as const;

const COMB_DATA = [
  { formula: 'CH₄', name: 'متان', M: 16, dH: -890, family: 'آلکان', color: '#0284c7' },
  { formula: 'C₂H₆', name: 'اتان', M: 30, dH: -1560, family: 'آلکان', color: '#0369a1' },
  { formula: 'C₂H₄', name: 'اتن', M: 28, dH: -1410, family: 'آلکن', color: '#10b981' },
  { formula: 'C₃H₆', name: 'پروپن', M: 42, dH: -2058, family: 'آلکن', color: '#059669' },
  { formula: 'C₂H₂', name: 'اتین', M: 26, dH: -1300, family: 'آلکین', color: '#8b5cf6' },
  { formula: 'C₃H₄', name: 'پروپین', M: 40, dH: -1938, family: 'آلکین', color: '#6d28d9' },
  { formula: 'CH₃OH', name: 'متانول', M: 32, dH: -726, family: 'الکل', color: '#f59e0b' },
  { formula: 'C₂H₅OH', name: 'اتانول', M: 46, dH: -1368, family: 'الکل', color: '#d97706' },
];

export const Lab2_3: React.FC = () => {
  const [mode, setMode] = useState<'bond' | 'comb'>('bond');
  const [rxnIdx, setRxnIdx] = useState(0);
  const [combIdx, setCombIdx] = useState(1);

  const r = BOND_RXNS[rxnIdx];
  const sumBroken = r.broken.reduce((s, x) => s + x.n * x.e, 0);
  const sumFormed = r.formed.reduce((s, x) => s + x.n * x.e, 0);
  const calcDH = sumBroken - sumFormed;

  const comb = COMB_DATA[combIdx];
  const fuelVal = Math.abs(comb.dH) / comb.M;

  // Map enthalpy path for SVG
  const yAtoms = 32;
  const yR = calcDH < 0 ? 128 : 168;
  const yP = calcDH < 0 ? 176 : 124;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/30 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'bond', label: 'آنتالپی پیوند (شکست و تشکیل)' },
                { value: 'comb', label: 'مقایسه آنتالپی سوختن (جدول ۶)' },
              ]}
            />
          </div>

          {mode === 'bond' ? (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              {/* Top gaseous atoms plateau */}
              <line x1="145" y1={yAtoms} x2="315" y2={yAtoms} stroke="#8b5cf6" strokeWidth="3.5" strokeDasharray="6 3" />
              <text x="230" y="22" textAnchor="middle" fontSize="11" fontWeight="900" fill="#7c3aed">
                Separated Gaseous Atoms
              </text>

              {/* Reactants shelf */}
              <line x1="32" y1={yR} x2="145" y2={yR} stroke="#0284c7" strokeWidth="4" />
              <text x="88" y={yR + 18} textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#0284c7">
                Reactants
              </text>

              {/* Products shelf */}
              <line x1="315" y1={yP} x2="428" y2={yP} stroke="#10b981" strokeWidth="4" />
              <text x="372" y={yP + 18} textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#059669">
                Products
              </text>

              {/* Arrow UP: Bond Breaking (+sumBroken) */}
              <line x1="158" y1={yR} x2="158" y2={yAtoms + 10} stroke="#e11d48" strokeWidth="3.2" />
              <polygon points={`158,${yAtoms + 2} 151,${yAtoms + 14} 165,${yAtoms + 14}`} fill="#e11d48" />
              <text x="148" y={(yR + yAtoms) / 2} textAnchor="end" fontSize="10.5" fontWeight="900" fill="#e11d48">
                a = +{sumBroken} kJ
              </text>
              <text x="148" y={(yR + yAtoms) / 2 + 13} textAnchor="end" fontSize="9" className="fill-slate-500">
                (Bonds Broken)
              </text>

              {/* Arrow DOWN: Bond Forming (-sumFormed) */}
              <line x1="302" y1={yAtoms} x2="302" y2={yP - 10} stroke="#059669" strokeWidth="3.2" />
              <polygon points={`302,${yP - 2} 295,${yP - 14} 309,${yP - 14}`} fill="#059669" />
              <text x="312" y={(yP + yAtoms) / 2} textAnchor="start" fontSize="10.5" fontWeight="900" fill="#059669">
                b = -{sumFormed} kJ
              </text>
              <text x="312" y={(yP + yAtoms) / 2 + 13} textAnchor="start" fontSize="9" className="fill-slate-500">
                (Bonds Formed)
              </text>

              {/* Net ΔH box */}
              <rect x="172" y="138" width="116" height="44" rx="10" fill={calcDH < 0 ? '#ffe4e6' : '#dbeafe'} stroke={calcDH < 0 ? '#e11d48' : '#2563eb'} strokeWidth="1.8" />
              <text x="230" y="157" textAnchor="middle" fontSize="11.5" fontWeight="900" fill={calcDH < 0 ? '#be123c' : '#1d4ed8'}>
                ΔH = {calcDH > 0 ? `+${calcDH}` : calcDH} kJ
              </text>
              <text x="230" y="174" textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-slate-600">
                Exp: {r.expDH > 0 ? `+${r.expDH}` : r.expDH} kJ
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              <text x="230" y="20" textAnchor="middle" fontSize="11" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                Combustion Enthalpy Magnitude |ΔH| (kJ/mol) at 25°C — Table 6
              </text>
              {COMB_DATA.map((item, i) => {
                const bx = 26 + i * 52;
                const h = (Math.abs(item.dH) / 2150) * 140;
                const active = i === combIdx;
                return (
                  <g key={item.formula} onClick={() => setCombIdx(i)} className="cursor-pointer">
                    <rect
                      x={bx}
                      y={180 - h}
                      width="38"
                      height={h}
                      rx="6"
                      fill={item.color}
                      fillOpacity={active ? 1 : 0.45}
                      stroke={active ? '#0f172a' : 'none'}
                      strokeWidth="2"
                    />
                    <text x={bx + 19} y={174 - h} textAnchor="middle" fontSize="9.5" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                      {Math.abs(item.dH)}
                    </text>
                    <text x={bx + 19} y="196" textAnchor="middle" fontSize="9.5" fontWeight="900" className={active ? 'fill-indigo-600 dark:fill-indigo-300' : 'fill-slate-600 dark:fill-slate-400'}>
                      {item.formula}
                    </text>
                    <text x={bx + 19} y="210" textAnchor="middle" fontSize="8.5" className="fill-slate-400">
                      {item.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      }
      controls={
        mode === 'bond' ? (
          <div className="space-y-4">
            <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              انتخاب واکنش گازی کتاب درسی:
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {BOND_RXNS.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRxnIdx(i)}
                  dir="ltr"
                  className={`px-2.5 py-2 rounded-xl text-xs font-extrabold border cursor-pointer transition-all ${
                    rxnIdx === i
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {item.title}
                </button>
              ))}
            </div>
            <div className="space-y-2 text-xs">
              <div className="rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 p-2.5">
                <span className="font-extrabold text-rose-700 dark:text-rose-300">پیوندهای شکسته (+): </span>
                <span dir="ltr" className="font-mono">
                  {r.broken.map((x) => `${x.n}×(${x.b}: ${x.e})`).join(' + ')} = +{sumBroken} kJ
                </span>
              </div>
              <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-2.5">
                <span className="font-extrabold text-emerald-700 dark:text-emerald-300">پیوندهای تشکیل‌شده (-): </span>
                <span dir="ltr" className="font-mono">
                  {r.formed.map((x) => `${x.n}×(${x.b}: ${x.e})`).join(' + ')} = -{sumFormed} kJ
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              انتخاب سوخت آلی از جدول ۶ کتاب
            </div>
            <SliderControl
              label="ترکیب آلی"
              symbol="X"
              value={combIdx}
              min={0}
              max={COMB_DATA.length - 1}
              step={1}
              displayValue={`${comb.name} (${comb.formula})`}
              accentClass="text-emerald-600"
              onChange={setCombIdx}
            />
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
              هرچه تعداد کربن (و گروه –CH₂–) در یک خانواده افزایش یابد، گرمای سوختن حدود 650 kJ/mol بیشتر می‌شود. الکل‌ها به دلیل داشتن اکسیژن، آنتالپی سوختن کمتری از آلکان هم‌کربن دارند.
            </div>
          </div>
        )
      }
      metrics={
        mode === 'bond' ? (
          <>
            <MetricCard label="انرژی شکست پیوندها (a)" value={`+${sumBroken}`} unit="kJ" sublabel="گرماگیر (سمت چپ)" color="rose" />
            <MetricCard label="انرژی تشکیل پیوندها (b)" value={`-${sumFormed}`} unit="kJ" sublabel="گرماده (سمت راست)" color="emerald" />
            <MetricCard label="ΔH محاسبه‌شده" value={calcDH > 0 ? `+${calcDH}` : `${calcDH}`} unit="kJ" sublabel="a + b" color="indigo" />
            <MetricCard label="ΔH تجربی کتاب" value={r.expDH > 0 ? `+${r.expDH}` : `${r.expDH}`} unit="kJ" sublabel="اختلاف به علت میانگین پیوند" color="amber" />
          </>
        ) : (
          <>
            <MetricCard label="آنتالپی سوختن مولی" value={`${comb.dH}`} unit="kJ/mol" sublabel={`${comb.name} (${comb.family})`} color="rose" />
            <MetricCard label="ارزش سوختی جرمی" value={fuelVal.toFixed(1)} unit="kJ/g" sublabel="|ΔH| / M" color="emerald" />
            <MetricCard label="جرم مولی" value={`${comb.M}`} unit="g/mol" sublabel={comb.formula} color="indigo" />
            <MetricCard label="خانواده آلی" value={comb.family} sublabel="دمای 25°C و فشار 1 atm" color="amber" />
          </>
        )
      }
      formula={
        <LiveFormulaCard
          title={mode === 'bond' ? 'محاسبه زنده ΔH از آنتالپی پیوندها' : 'رابطه ارزش سوختی و آنتالپی سوختن'}
          formulaTex={
            mode === 'bond'
              ? '\\Delta H = \\sum E_{\\text{broken}} - \\sum E_{\\text{formed}}'
              : '\\text{ارزش سوختی} = \\frac{|\\Delta H_{\\text{comb}}|}{M}'
          }
          substitutedTex={
            mode === 'bond'
              ? `\\Delta H = ${sumBroken} - ${sumFormed} = ${calcDH > 0 ? `+${calcDH}` : calcDH}\\;\\text{kJ}`
              : `\\text{ارزش سوختی }(\\text{${comb.formula}}) = \\frac{${Math.abs(comb.dH)}}{${comb.M}} = ${fuelVal.toFixed(2)}\\;\\text{kJ/g}`
          }
          symbols={
            mode === 'bond'
              ? [
                  { symbol: '\\sum E_{\\text{broken}}', meaning: 'مجموع آنتالپی پیوندهای شکسته در واکنش‌دهنده‌ها', unit: 'kJ' },
                  { symbol: '\\sum E_{\\text{formed}}', meaning: 'مجموع آنتالپی پیوندهای تشکیل‌شده در فراورده‌ها', unit: 'kJ' },
                  { symbol: '\\Delta H', meaning: 'تغییر آنتالپی برآوردی واکنش گازی', unit: 'kJ' },
                ]
              : [
                  { symbol: '\\Delta H_{\\text{comb}}', meaning: 'آنتالپی سوختن یک مول ماده در $25^{\\circ}\\text{C}$', unit: 'kJ/mol' },
                  { symbol: 'M', meaning: 'جرم مولی سوخت آلی', unit: 'g/mol' },
                ]
          }
          insight={
            mode === 'bond'
              ? 'در محاسبه با آنتالپی پیوند، فقط برای واکنش‌های تماماً **گازی** معتبر است و هرچه مولکول‌ها ساده‌تر باشند (مانند $\\text{H}_2+\\text{Cl}_2$) به مقدار تجربی دقیق‌تر نزدیک می‌شود.'
              : 'اتانول ($29.7\\;\\text{kJ/g}$) نسبت به اتان ($52\\;\\text{kJ/g}$) ارزش سوختی کمتر ولی تولید $\\text{CO}_2$ بسیار کمتری به ازای هر گرم دارد و یک سوخت سبز تجدیدپذیر است.'
          }
        />
      }
    />
  );
};
