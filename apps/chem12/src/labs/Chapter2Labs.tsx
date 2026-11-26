import React, { useState, useEffect } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
} from '../components/LabUI';
import { RichMathText } from '../components/MathTex';

/* =========================================================
   LAB 2-1: Oxidation Numbers & Redox Electron-Transfer Visualizer
   ========================================================= */
const REDOX_REACTIONS = [
  {
    id: 'zncu',
    label: 'Zn + Cu²⁺',
    eqTex: '\\text{Zn}(\\text{s}) + \\text{Cu}^{2+}(\\text{aq}) \\rightarrow \\text{Zn}^{2+}(\\text{aq}) + \\text{Cu}(\\text{s})',
    oxSpecies: 'Zn',
    oxFrom: 0,
    oxTo: 2,
    redSpecies: 'Cu²⁺',
    redFrom: 2,
    redTo: 0,
    ePerMolReductant: 2,
    reductant: 'Zn(s)',
    oxidant: 'Cu²⁺(aq)',
    note: 'شدت رنگ آبی محلول کم و دمای محلول زیاد می‌شود (گرماده).',
  },
  {
    id: 'alcu',
    label: 'Al + Cu²⁺',
    eqTex: '2\\text{Al}(\\text{s}) + 3\\text{Cu}^{2+}(\\text{aq}) \\rightarrow 2\\text{Al}^{3+}(\\text{aq}) + 3\\text{Cu}(\\text{s})',
    oxSpecies: 'Al',
    oxFrom: 0,
    oxTo: 3,
    redSpecies: 'Cu²⁺',
    redFrom: 2,
    redTo: 0,
    ePerMolReductant: 3,
    reductant: 'Al(s)',
    oxidant: 'Cu²⁺(aq)',
    note: 'در معادله موازنه‌شده دقیقاً ۶ مول الکترون میان Al و Cu²⁺ مبادله می‌شود.',
  },
  {
    id: 'znhcl',
    label: 'Zn + H⁺',
    eqTex: '\\text{Zn}(\\text{s}) + 2\\text{H}^+(\\text{aq}) \\rightarrow \\text{Zn}^{2+}(\\text{aq}) + \\text{H}_2(\\text{g})',
    oxSpecies: 'Zn',
    oxFrom: 0,
    oxTo: 2,
    redSpecies: 'H⁺',
    redFrom: 1,
    redTo: 0,
    ePerMolReductant: 2,
    reductant: 'Zn(s)',
    oxidant: 'H⁺(aq)',
    note: 'فلزهای با E° منفی با اسید واکنش داده و گاز هیدروژن آزاد می‌کنند.',
  },
  {
    id: 'ch4o2',
    label: 'CH₄ + O₂',
    eqTex: '\\text{CH}_4(\\text{g}) + 2\\text{O}_2(\\text{g}) \\rightarrow \\text{CO}_2(\\text{g}) + 2\\text{H}_2\\text{O}(\\text{g})',
    oxSpecies: 'C (در CH₄)',
    oxFrom: -4,
    oxTo: 4,
    redSpecies: 'O (در O₂)',
    redFrom: 0,
    redTo: -2,
    ePerMolReductant: 8,
    reductant: 'CH₄(g)',
    oxidant: 'O₂(g)',
    note: 'کربن از کمترین عدد اکسایش (−4) به بیشترین عدد اکسایش (+4) می‌رسد (۸ الکترون)!',
  },
  {
    id: 'alfe',
    label: 'Al + Fe₂O₃',
    eqTex: '2\\text{Al}(\\text{s}) + \\text{Fe}_2\\text{O}_3(\\text{s}) \\rightarrow \\text{Al}_2\\text{O}_3(\\text{s}) + 2\\text{Fe}(\\text{s})',
    oxSpecies: 'Al',
    oxFrom: 0,
    oxTo: 3,
    redSpecies: 'Fe (در Fe₂O₃)',
    redFrom: 3,
    redTo: 0,
    ePerMolReductant: 3,
    reductant: 'Al(s)',
    oxidant: 'Fe₂O₃(s)',
    note: 'واکنش ترمیت: آلومینیم کاهنده قوی‌تر از آهن است و آن را از اکسیدش می‌کاهد.',
  },
] as const;

export const Lab2_1: React.FC = () => {
  const [rxnId, setRxnId] = useState<(typeof REDOX_REACTIONS)[number]['id']>('zncu');
  const [molesReductant, setMolesReductant] = useState(0.5);

  const rxn = REDOX_REACTIONS.find((r) => r.id === rxnId) ?? REDOX_REACTIONS[0];
  const totalE = Number((molesReductant * rxn.ePerMolReductant).toFixed(2));
  const mapOx = (n: number) => 45 + ((n + 4) / 10) * 370; // -4 .. +6

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <svg viewBox="0 0 460 235" className="w-full h-auto max-h-[250px]">
            {/* Oxidation Number Scale (-4 to +6) matching p.52 */}
            <line x1="35" y1="125" x2="430" y2="125" stroke="#64748b" strokeWidth="2.5" />
            {[-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map((n) => {
              const x = mapOx(n);
              return (
                <g key={n}>
                  <line x1={x} y1="118" x2={x} y2="132" stroke="#94a3b8" strokeWidth="1.5" />
                  <text x={x} y="146" textAnchor="middle" fontSize="10" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                    {n > 0 ? `+${n}` : n}
                  </text>
                </g>
              );
            })}

            {/* Oxidation Arc (Top, Red/Amber: increasing oxidation number) */}
            <path
              d={`M ${mapOx(rxn.oxFrom)} 115 Q ${(mapOx(rxn.oxFrom) + mapOx(rxn.oxTo)) / 2} 34 ${mapOx(rxn.oxTo)} 115`}
              fill="none"
              stroke="#ef4444"
              strokeWidth="3.5"
            />
            <circle cx={mapOx(rxn.oxFrom)} cy="125" r="6" fill="#fca5a5" stroke="#dc2626" strokeWidth="2" />
            <circle cx={mapOx(rxn.oxTo)} cy="125" r="7" fill="#ef4444" />
            <text
              x={(mapOx(rxn.oxFrom) + mapOx(rxn.oxTo)) / 2}
              y="52"
              textAnchor="middle"
              fontSize="11"
              fontWeight="900"
              fill="#dc2626"
            >
              اکسایش ({rxn.oxSpecies}): {rxn.oxFrom > 0 ? `+${rxn.oxFrom}` : rxn.oxFrom} → +{rxn.oxTo} (از دست دادن e⁻)
            </text>

            {/* Reduction Arc (Bottom, Emerald/Blue: decreasing oxidation number) */}
            <path
              d={`M ${mapOx(rxn.redFrom)} 136 Q ${(mapOx(rxn.redFrom) + mapOx(rxn.redTo)) / 2} 214 ${mapOx(rxn.redTo)} 136`}
              fill="none"
              stroke="#059669"
              strokeWidth="3.5"
            />
            <circle cx={mapOx(rxn.redFrom)} cy="125" r="6" fill="#6ee7b7" stroke="#059669" strokeWidth="2" />
            <circle cx={mapOx(rxn.redTo)} cy="125" r="7" fill="#059669" />
            <text
              x={(mapOx(rxn.redFrom) + mapOx(rxn.redTo)) / 2}
              y="206"
              textAnchor="middle"
              fontSize="11"
              fontWeight="900"
              fill="#059669"
            >
              کاهش ({rxn.redSpecies}): {rxn.redFrom > 0 ? `+${rxn.redFrom}` : rxn.redFrom} → {rxn.redTo} (گرفتن e⁻)
            </text>

            {/* Summary badges */}
            <rect x="26" y="10" width="175" height="24" rx="8" fill="#fee2e2" />
            <text x="113" y="26" textAnchor="middle" fontSize="10" fontWeight="900" fill="#991b1b">
              کاهنده (اکسایش‌یافته): {rxn.reductant}
            </text>
            <rect x="259" y="10" width="175" height="24" rx="8" fill="#d1fae5" />
            <text x="346" y="26" textAnchor="middle" fontSize="10" fontWeight="900" fill="#065f46">
              اکسنده (کاهش‌یافته): {rxn.oxidant}
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-slate-600 dark:text-slate-300">انتخاب واکنش اکسایش–کاهش کتاب:</div>
            <SegmentedButtons
              value={rxnId}
              onChange={setRxnId}
              options={REDOX_REACTIONS.map((r) => ({ value: r.id, label: r.label }))}
            />
          </div>

          <SliderControl
            label={`مقدار کاهنده مصرفی (${rxn.reductant})`}
            symbol="n_{\text{کاهنده}}"
            value={molesReductant}
            min={0.1}
            max={2.0}
            step={0.1}
            unit="mol"
            accentClass="text-emerald-600 dark:text-emerald-400"
            onChange={setMolesReductant}
          />

          <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
            {rxn.note}
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="معادله موازنه‌شده و شمار مول الکترون مبادله‌شده"
          formulaTex={rxn.eqTex}
          substitutedTex={`n(e^-) = n_{\\text{کاهنده}} \\times \\Delta(\\text{عدد اکسایش}) = ${molesReductant} \\times ${rxn.ePerMolReductant} = ${totalE}\\;\\text{mol}\\;e^-`}
          symbols={[
            { symbol: 'n(e^-)', meaning: 'شمار کل مول‌های الکترون منتقل‌شده از کاهنده به اکسنده', unit: 'mol' },
            { symbol: 'n_{\\text{کاهنده}}', meaning: 'شمار مول گونه کاهنده مصرف‌شده', unit: 'mol' },
            { symbol: '\\Delta(\\text{ox})', meaning: 'تغییر عدد اکسایش در هر مول کاهنده', unit: 'واحد' },
          ]}
          insight="افزایش عدد اکسایش (حرکت به راست روی محور) همواره به معنای **اکسایش** و نقش **کاهنده** است؛ کاهش عدد اکسایش (حرکت به چپ) به معنای **کاهش** و نقش **اکسنده** است."
        />
      }
      metrics={
        <>
          <MetricCard label="گونه کاهنده" value={rxn.reductant} color="rose" sublabel="اکسایش می‌یابد" />
          <MetricCard label="گونه اکسنده" value={rxn.oxidant} color="emerald" sublabel="کاهش می‌یابد" />
          <MetricCard label="تغییر عدد اکسایش" value={`+${rxn.oxTo - rxn.oxFrom}`} color="amber" sublabel={`برای ${rxn.oxSpecies}`} />
          <MetricCard label="الکترون مبادله‌شده" value={`${totalE}`} unit="mol e⁻" color="indigo" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 2-2: Animated Galvanic Cell & Standard Potential (E°)
   ========================================================= */
export const E0_SERIES = [
  { id: 'Mg', name: 'منیزیم (Mg²⁺/Mg)', ion: 'Mg²⁺', e0: -2.37, n: 2, molarMass: 24.3, color: '#cbd5e1' },
  { id: 'Al', name: 'آلومینیم (Al³⁺/Al)', ion: 'Al³⁺', e0: -1.66, n: 3, molarMass: 27.0, color: '#94a3b8' },
  { id: 'Mn', name: 'منگنز (Mn²⁺/Mn)', ion: 'Mn²⁺', e0: -1.18, n: 2, molarMass: 54.9, color: '#a8a29e' },
  { id: 'Zn', name: 'روی (Zn²⁺/Zn)', ion: 'Zn²⁺', e0: -0.76, n: 2, molarMass: 65.4, color: '#64748b' },
  { id: 'Fe', name: 'آهن (Fe²⁺/Fe)', ion: 'Fe²⁺', e0: -0.44, n: 2, molarMass: 55.8, color: '#78716c' },
  { id: 'Sn', name: 'قلع (Sn²⁺/Sn)', ion: 'Sn²⁺', e0: -0.14, n: 2, molarMass: 118.7, color: '#9ca3af' },
  { id: 'H2', name: 'هیدروژن (SHE)', ion: 'H⁺', e0: 0.0, n: 2, molarMass: 2.0, color: '#38bdf8' },
  { id: 'Cu', name: 'مس (Cu²⁺/Cu)', ion: 'Cu²⁺', e0: 0.34, n: 2, molarMass: 63.5, color: '#d97706' },
  { id: 'Ag', name: 'نقره (Ag⁺/Ag)', ion: 'Ag⁺', e0: 0.8, n: 1, molarMass: 107.9, color: '#e2e8f0' },
  { id: 'Pt', name: 'پلاتین (Pt²⁺/Pt)', ion: 'Pt²⁺', e0: 1.2, n: 2, molarMass: 195.1, color: '#cbd5e1' },
  { id: 'Au', name: 'طلا (Au³⁺/Au)', ion: 'Au³⁺', e0: 1.5, n: 3, molarMass: 197.0, color: '#eab308' },
] as const;

export const Lab2_2: React.FC = () => {
  const [leftId, setLeftId] = useState<string>('Zn');
  const [rightId, setRightId] = useState<string>('Cu');
  const [nElectron, setNElectron] = useState(0.2); // mol e- passed
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => (t + 1) % 100), 90);
    return () => clearInterval(id);
  }, []);

  const leftM = E0_SERIES.find((m) => m.id === leftId) ?? E0_SERIES[3];
  const rightM = E0_SERIES.find((m) => m.id === rightId) ?? E0_SERIES[7];

  const same = leftM.id === rightM.id;
  const leftIsAnode = leftM.e0 <= rightM.e0;
  const anode = leftIsAnode ? leftM : rightM;
  const cathode = leftIsAnode ? rightM : leftM;
  const emf = same ? 0 : Number((cathode.e0 - anode.e0).toFixed(2));

  const dMassAnode = same || anode.id === 'H2' ? 0 : Number(((nElectron / anode.n) * anode.molarMass).toFixed(2));
  const dMassCathode = same || cathode.id === 'H2' ? 0 : Number(((nElectron / cathode.n) * cathode.molarMass).toFixed(2));

  // Electron animation positions along top wire (x: 112 -> 348 if leftIsAnode, else 348 -> 112)
  const dir = leftIsAnode ? 1 : -1;
  const eDots = same
    ? []
    : [0, 25, 50, 75].map((offset) => {
        const p = ((tick + offset) % 100) / 100;
        const x = dir === 1 ? 115 + p * 230 : 345 - p * 230;
        return x;
      });

  const leftWidth = same ? 22 : leftIsAnode ? Math.max(11, 22 - nElectron * 18) : Math.min(34, 22 + nElectron * 18);
  const rightWidth = same ? 22 : !leftIsAnode ? Math.max(11, 22 - nElectron * 18) : Math.min(34, 22 + nElectron * 18);

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <svg viewBox="0 0 460 255" className="w-full h-auto max-h-[270px]">
            {/* Top Wire & Voltmeter */}
            <polyline points="112,102 112,38 348,38 348,102" fill="none" stroke="#334155" strokeWidth="3" />
            <rect x="182" y="14" width="96" height="44" rx="10" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
            <text x="230" y="30" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#94a3b8">VOLTMETER</text>
            <text x="230" y="49" textAnchor="middle" fontSize="15" fontWeight="900" fontFamily="monospace" fill="#4ade80">
              {emf.toFixed(2)} V
            </text>

            {/* Animated flowing electrons */}
            {eDots.map((x, idx) =>
              x < 176 || x > 284 ? (
                <g key={idx}>
                  <circle cx={x} cy="38" r="5" fill="#facc15" stroke="#b45309" strokeWidth="1" />
                  <text x={x} y="40.5" textAnchor="middle" fontSize="7" fontWeight="900" fill="#0f172a">e⁻</text>
                </g>
              ) : null
            )}

            {/* Electron flow direction arrow */}
            {!same && (
              <text x="230" y="75" textAnchor="middle" fontSize="10" fontWeight="900" fill="#059669">
                {leftIsAnode ? 'جهت حرکت الکترون‌ها: چپ (آند −) ⟶ راست (کاتد +)' : 'جهت حرکت الکترون‌ها: راست (آند −) ⟵ چپ (کاتد +)'}
              </text>
            )}

            {/* Left Half-cell Beaker */}
            <rect x="46" y="102" width="138" height="128" rx="12" fill={leftM.id === 'Cu' ? '#bae6fd' : '#e2e8f0'} fillOpacity="0.45" stroke="#475569" strokeWidth="2" />
            <rect x={112 - leftWidth / 2} y="92" width={leftWidth} height="102" rx="4" fill={leftM.color} stroke="#334155" strokeWidth="1.5" />
            <text x="112" y="148" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0f172a">{leftM.id}</text>
            <text x="115" y="218" textAnchor="middle" fontSize="10.5" fontWeight="900" fill={leftIsAnode ? '#dc2626' : '#059669'}>
              {same ? 'همسان' : leftIsAnode ? 'آند (−) کاهش جرم' : 'کاتد (+) افزایش جرم'}
            </text>
            <text x="115" y="244" textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">
              E° = {leftM.e0 >= 0 ? `+${leftM.e0.toFixed(2)}` : leftM.e0.toFixed(2)} V
            </text>

            {/* Right Half-cell Beaker */}
            <rect x="276" y="102" width="138" height="128" rx="12" fill={rightM.id === 'Cu' ? '#bae6fd' : '#e2e8f0'} fillOpacity="0.45" stroke="#475569" strokeWidth="2" />
            <rect x={348 - rightWidth / 2} y="92" width={rightWidth} height="102" rx="4" fill={rightM.color} stroke="#334155" strokeWidth="1.5" />
            <text x="348" y="148" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0f172a">{rightM.id}</text>
            <text x="345" y="218" textAnchor="middle" fontSize="10.5" fontWeight="900" fill={!leftIsAnode ? '#dc2626' : '#059669'}>
              {same ? 'همسان' : !leftIsAnode ? 'آند (−) کاهش جرم' : 'کاتد (+) افزایش جرم'}
            </text>
            <text x="345" y="244" textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">
              E° = {rightM.e0 >= 0 ? `+${rightM.e0.toFixed(2)}` : rightM.e0.toFixed(2)} V
            </text>

            {/* Salt Bridge U-Tube */}
            <path
              d="M 156 155 L 156 112 Q 156 92 178 92 L 282 92 Q 304 92 304 112 L 304 155"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="16"
              strokeLinecap="round"
              opacity="0.72"
            />
            <text x="230" y="96" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#78350f">
              پل نمکی
            </text>
            {!same && (
              <>
                <text x="230" y="128" textAnchor="middle" fontSize="9" fontWeight="800" fill="#2563eb">
                  {leftIsAnode ? 'کاتیون‌ها ⟶ کاتد' : 'کاتد ⟵ کاتیون‌ها'}
                </text>
                <text x="230" y="144" textAnchor="middle" fontSize="9" fontWeight="800" fill="#dc2626">
                  {leftIsAnode ? 'آند ⟵ آنیون‌ها' : 'آنیون‌ها ⟶ آند'}
                </text>
              </>
            )}
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block">نیم‌سلول سمت چپ:</label>
            <select
              value={leftId}
              onChange={(e) => setLeftId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-bold"
            >
              {E0_SERIES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.e0 >= 0 ? `+${m.e0.toFixed(2)}` : m.e0.toFixed(2)} V)
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block">نیم‌سلول سمت راست:</label>
            <select
              value={rightId}
              onChange={(e) => setRightId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-bold"
            >
              {E0_SERIES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.e0 >= 0 ? `+${m.e0.toFixed(2)}` : m.e0.toFixed(2)} V)
                </option>
              ))}
            </select>
          </div>

          <SliderControl
            label="مقدار الکترون عبوری در مدار"
            symbol="n(e^-)"
            value={nElectron}
            min={0.05}
            max={0.5}
            step={0.05}
            unit="mol"
            accentClass="text-emerald-600 dark:text-emerald-400"
            onChange={setNElectron}
          />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="ولتاژ استاندارد سلول گالوانی و تغییر جرم الکترودها"
          formulaTex="\text{emf} = E^\circ_{\text{کاتد}} - E^\circ_{\text{آند}}, \qquad \Delta m = \frac{n(e^-)}{z} \times M"
          substitutedTex={
            same
              ? '\\text{دو نیم‌سلول یکسان‌اند} \\Rightarrow \\text{emf} = 0.00\\;\\text{V}'
              : `\\text{emf} = (${cathode.e0 >= 0 ? '+' : ''}${cathode.e0.toFixed(2)}) - (${anode.e0 >= 0 ? '+' : ''}${anode.e0.toFixed(2)}) = +${emf.toFixed(2)}\\;\\text{V}`
          }
          symbols={[
            { symbol: '\\text{emf}', meaning: 'نیروی الکتروموتوری (ولتاژ سلول گالوانی)', unit: 'V' },
            { symbol: 'E^\\circ_{\\text{کاتد}}', meaning: 'پتانسیل کاهشی استاندارد نیم‌سلول بزرگ‌تر (کاتد +)', unit: 'V' },
            { symbol: 'E^\\circ_{\\text{آند}}', meaning: 'پتانسیل کاهشی استاندارد نیم‌سلول کوچک‌تر (آند −)', unit: 'V' },
            { symbol: 'z', meaning: 'تعداد الکترون در نیم‌واکنش هر مول فلز (بار کاتیون)', unit: 'عدد صحیح' },
          ]}
          insight="در هر سلول گالوانی، نیم‌سلول با $E^\circ$ کوچک‌تر **آند (−)** است (جرمش کم می‌شود و آنیون‌های پل نمکی به سمتش می‌آیند) و نیم‌سلول با $E^\circ$ بزرگ‌تر **کاتد (+)** است (جرمش زیاد می‌شود و کاتیون‌ها به سمتش می‌روند)."
        />
      }
      metrics={
        <>
          <MetricCard label="ولتاژ سلول (emf)" value={`+${emf.toFixed(2)}`} unit="V" color="emerald" />
          <MetricCard label="آند (−) / کاتد (+)" value={`${anode.id} / ${cathode.id}`} color="indigo" />
          <MetricCard label={`کاهش جرم آند (${anode.id})`} value={`-${dMassAnode}`} unit="g" color="rose" />
          <MetricCard label={`افزایش جرم کاتد (${cathode.id})`} value={`+${dMassCathode}`} unit="g" color="cyan" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 2-3: emf Spontaneity Matrix & Container Checker
   ========================================================= */
export const Lab2_3: React.FC = () => {
  const [metalId, setMetalId] = useState<string>('Fe');
  const [ionId, setIonId] = useState<string>('H2');

  const metal = E0_SERIES.find((m) => m.id === metalId) ?? E0_SERIES[4];
  const ion = E0_SERIES.find((m) => m.id === ionId) ?? E0_SERIES[6];
  const emf = Number((ion.e0 - metal.e0).toFixed(2));
  const spontaneous = emf > 0;

  const mapE = (v: number) => 210 - ((v + 2.5) / 4.2) * 175; // -2.5 .. +1.7 -> y

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <svg viewBox="0 0 460 235" className="w-full h-auto max-h-[250px]">
            {/* Vertical Electrochemical Series Ladder */}
            <line x1="95" y1="25" x2="95" y2="215" stroke="#64748b" strokeWidth="2.5" />
            {[-2, -1, 0, 1].map((v) => (
              <g key={v}>
                <line x1="88" y1={mapE(v)} x2="102" y2={mapE(v)} stroke="#94a3b8" strokeWidth="1.5" />
                <text x="76" y={mapE(v) + 4} textAnchor="end" fontSize="9.5" fontWeight="700" className="fill-slate-500">
                  {v > 0 ? `+${v}V` : `${v}V`}
                </text>
              </g>
            ))}

            {/* Plot key metals on ladder */}
            {E0_SERIES.filter((m) => ['Mg', 'Al', 'Zn', 'Fe', 'Sn', 'H2', 'Cu', 'Ag', 'Au'].includes(m.id)).map((m) => {
              const y = mapE(m.e0);
              const isM = m.id === metalId;
              const isI = m.id === ionId;
              return (
                <g key={m.id}>
                  <circle
                    cx="95"
                    cy={y}
                    r={isM || isI ? 6 : 3.5}
                    fill={isI ? '#059669' : isM ? '#ef4444' : '#94a3b8'}
                  />
                  <text
                    x="110"
                    y={y + 3.5}
                    fontSize={isM || isI ? '10.5' : '8.5'}
                    fontWeight={isM || isI ? '900' : '600'}
                    fill={isI ? '#059669' : isM ? '#dc2626' : '#64748b'}
                  >
                    {m.id} ({m.e0 >= 0 ? `+${m.e0.toFixed(2)}` : m.e0.toFixed(2)})
                  </text>
                </g>
              );
            })}

            {/* Right: Metal Container with Solution Test */}
            <rect
              x="235"
              y="32"
              width="202"
              height="182"
              rx="16"
              fill={spontaneous ? '#fef2f2' : '#ecfdf5'}
              className={spontaneous ? 'dark:fill-rose-950/30' : 'dark:fill-emerald-950/30'}
              stroke={spontaneous ? '#ef4444' : '#10b981'}
              strokeWidth="2.5"
            />
            <text x="336" y="56" textAnchor="middle" fontSize="11.5" fontWeight="900" fill={spontaneous ? '#dc2626' : '#059669'}>
              {spontaneous ? 'واکنش خودبه‌خودی رخ می‌دهد!' : 'واکنش انجام نمی‌شود (ایمن)'}
            </text>

            {/* Vessel */}
            <path
              d="M 282 78 L 282 162 Q 282 172 292 172 L 380 172 Q 390 172 390 162 L 390 78"
              fill={ionId === 'Cu' ? '#38bdf8' : '#94a3b8'}
              fillOpacity="0.28"
              stroke={metal.color}
              strokeWidth="6"
            />
            <text x="336" y="128" textAnchor="middle" fontSize="12" fontWeight="900" className="fill-slate-800 dark:fill-white">
              محلول {ion.ion}
            </text>
            <text x="336" y="148" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">
              درون ظرف فلزی {metal.id}
            </text>

            {/* Corrosion bubbles if spontaneous */}
            {spontaneous &&
              [298, 318, 342, 366].map((bx, i) => (
                <circle key={i} cx={bx} cy={98 + (i % 2) * 14} r="4" fill="#ef4444" opacity="0.75" />
              ))}

            <text x="336" y="198" textAnchor="middle" fontSize="10" fontWeight="800" fill={spontaneous ? '#b91c1c' : '#047857'}>
              {spontaneous ? 'ظرف خورده و سوراخ می‌شود!' : `نگهداری ${ion.ion} در ظرف ${metal.id} مجاز است`}
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block">
              انتخاب فلز (تیغه یا جنس ظرف):
            </label>
            <select
              value={metalId}
              onChange={(e) => setMetalId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-bold"
            >
              {E0_SERIES.filter((m) => m.id !== 'H2').map((m) => (
                <option key={m.id} value={m.id}>
                  فلز {m.name} ({m.e0 >= 0 ? `+${m.e0.toFixed(2)}` : m.e0.toFixed(2)} V)
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block">
              انتخاب محلول (اسید یا نمک فلزی):
            </label>
            <select
              value={ionId}
              onChange={(e) => setIonId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-bold"
            >
              {E0_SERIES.map((m) => (
                <option key={m.id} value={m.id}>
                  محلول حاوی {m.ion} ({m.e0 >= 0 ? `+${m.e0.toFixed(2)}` : m.e0.toFixed(2)} V)
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setMetalId('Cu');
                setIonId('H2');
              }}
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-emerald-100 dark:bg-slate-800 cursor-pointer"
            >
              HCl در ظرف مسی
            </button>
            <button
              type="button"
              onClick={() => {
                setMetalId('Fe');
                setIonId('H2');
              }}
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-rose-100 dark:bg-slate-800 cursor-pointer"
            >
              HCl در ظرف آهنی
            </button>
            <button
              type="button"
              onClick={() => {
                setMetalId('Mg');
                setIonId('Au');
              }}
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-amber-100 dark:bg-slate-800 cursor-pointer"
            >
              بیشترین ولتاژ (Mg–Au)
            </button>
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="پیش‌بینی خودبه‌خودی بودن واکنش با emf"
          formulaTex="\text{emf} = E^\circ(\text{کاتیون محلول}) - E^\circ(\text{فلز ظرف})"
          substitutedTex={`\\text{emf} = (${ion.e0 >= 0 ? '+' : ''}${ion.e0.toFixed(2)}) - (${metal.e0 >= 0 ? '+' : ''}${metal.e0.toFixed(2)}) = ${emf >= 0 ? '+' : ''}${emf.toFixed(2)}\\;\\text{V} \\;\\Rightarrow\\; ${spontaneous ? '\\text{خودبه‌خودی (> 0)}' : '\\text{غیرخودبه‌خودی (\\le 0)}'}`}
          symbols={[
            { symbol: 'E^\\circ(\\text{کاتیون})', meaning: 'پتانسیل کاهشی استاندارد یون موجود در محلول', unit: 'V' },
            { symbol: 'E^\\circ(\\text{فلز})', meaning: 'پتانسیل کاهشی استاندارد فلز تیغه یا ظرف', unit: 'V' },
            { symbol: '\\text{emf} > 0', meaning: 'شرط انجام خودبه‌خودی واکنش و خورده شدن ظرف', unit: 'V' },
          ]}
          insight="قانون طلایی کنکور: برای نگهداری ایمن یک محلول در ظرف فلزی، باید $E^\circ$ فلز ظرف **بزرگ‌تر** از $E^\circ$ کاتیون محلول باشد تا $\text{emf} < 0$ شود و واکنشی رخ ندهد."
        />
      }
      metrics={
        <>
          <MetricCard label="مقدار emf واکنش" value={`${emf >= 0 ? '+' : ''}${emf.toFixed(2)}`} unit="V" color={spontaneous ? 'rose' : 'emerald'} />
          <MetricCard label="وضعیت واکنش" value={spontaneous ? 'خودبه‌خودی' : 'انجام نمی‌شود'} color={spontaneous ? 'amber' : 'cyan'} />
          <MetricCard label="E° فلز ظرف" value={`${metal.e0 >= 0 ? '+' : ''}${metal.e0.toFixed(2)}`} unit="V" color="indigo" />
          <MetricCard label="E° کاتیون محلول" value={`${ion.e0 >= 0 ? '+' : ''}${ion.e0.toFixed(2)}`} unit="V" color="violet" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 2-4: H2-O2 PEM Fuel Cell & Lithium-Ion Battery Simulator
   ========================================================= */
export const Lab2_4: React.FC = () => {
  const [device, setDevice] = useState<'fuel' | 'li'>('fuel');
  const [h2Rate, setH2Rate] = useState(0.5); // mol H2
  const [liMode, setLiMode] = useState<'discharge' | 'charge'>('discharge');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => (t + 1) % 100), 100);
    return () => clearInterval(id);
  }, []);

  const o2Rate = Number((h2Rate / 2).toFixed(2));
  const h2oRate = Number(h2Rate.toFixed(2));
  const eMoles = Number((h2Rate * 2).toFixed(2));
  const h2Mass = Number((h2Rate * 2).toFixed(2));
  const h2oMass = Number((h2oRate * 18).toFixed(1));

  const pX = 165 + ((tick % 100) / 100) * 130;
  const liX = liMode === 'discharge' ? 140 + ((tick % 100) / 100) * 180 : 320 - ((tick % 100) / 100) * 180;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={device}
              onChange={setDevice}
              options={[
                { value: 'fuel', label: 'سلول سوختی H₂–O₂ (PEM)' },
                { value: 'li', label: 'باتری لیتیومی (دشارژ / شارژ)' },
              ]}
            />
          </div>

          {device === 'fuel' ? (
            <svg viewBox="0 0 460 235" className="w-full h-auto max-h-[250px]">
              {/* Top external circuit + lamp */}
              <polyline points="150,76 150,28 310,28 310,76" fill="none" stroke="#334155" strokeWidth="3" />
              <circle cx="230" cy="28" r="14" fill="#fef08a" stroke="#eab308" strokeWidth="2" />
              <text x="230" y="32" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#854d0e">1.23V</text>

              {/* Anode chamber */}
              <rect x="48" y="76" width="84" height="122" rx="10" fill="#dbeafe" className="dark:fill-blue-950/50" stroke="#2563eb" strokeWidth="2" />
              <text x="90" y="102" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1d4ed8">ورود H₂</text>
              <text x="90" y="120" textAnchor="middle" fontSize="9" fontWeight="700" fill="#1e40af">{h2Rate} mol</text>
              <text x="90" y="185" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1d4ed8">آند (−)</text>

              {/* Anode catalyst electrode */}
              <rect x="132" y="76" width="28" height="122" fill="#475569" />
              <text x="146" y="140" textAnchor="middle" fontSize="8" fontWeight="900" fill="#fff" transform="rotate(-90 146 140)">
                کاتالیزگر آند
              </text>

              {/* Proton Exchange Membrane (PEM) */}
              <rect x="160" y="76" width="140" height="122" fill="#fef3c7" className="dark:fill-amber-950/40" stroke="#f59e0b" strokeWidth="2" />
              <text x="230" y="96" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#b45309">
                غشای مبادله‌کننده H⁺
              </text>
              {/* Animated H+ crossing PEM */}
              {[0, 35, 70].map((d, i) => {
                const cx = 168 + (((tick + d) % 100) / 100) * 124;
                return (
                  <g key={i}>
                    <circle cx={cx} cy={125 + i * 24} r="8" fill="#ef4444" />
                    <text x={cx} y={128 + i * 24} textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#fff">H⁺</text>
                  </g>
                );
              })}

              {/* Cathode catalyst electrode */}
              <rect x="300" y="76" width="28" height="122" fill="#475569" />
              <text x="314" y="140" textAnchor="middle" fontSize="8" fontWeight="900" fill="#fff" transform="rotate(-90 314 140)">
                کاتالیزگر کاتد
              </text>

              {/* Cathode chamber */}
              <rect x="328" y="76" width="84" height="122" rx="10" fill="#d1fae5" className="dark:fill-emerald-950/50" stroke="#059669" strokeWidth="2" />
              <text x="370" y="102" textAnchor="middle" fontSize="11" fontWeight="900" fill="#047857">ورود O₂</text>
              <text x="370" y="120" textAnchor="middle" fontSize="9" fontWeight="700" fill="#065f46">{o2Rate} mol</text>
              <text x="370" y="156" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0284c7">خروج H₂O</text>
              <text x="370" y="185" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#047857">کاتد (+)</text>

              {/* Efficiency comparison bar at bottom */}
              <text x="230" y="220" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#059669">
                بازده سلول سوختی (~60%) ≈ ۳ برابر موتور درون‌سوز هیدروژنی (~20%) | بدون CO₂
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 460 230" className="w-full h-auto max-h-[245px]">
              <polyline points="120,76 120,28 340,28 340,76" fill="none" stroke="#334155" strokeWidth="3" />
              <rect x="172" y="12" width="116" height="32" rx="8" fill={liMode === 'discharge' ? '#059669' : '#4f46e5'} />
              <text x="230" y="32" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#fff">
                {liMode === 'discharge' ? 'دشارژ (سلول گالوانی)' : 'شارژ (سلول الکترولیتی)'}
              </text>

              {/* Graphite + Li */}
              <rect x="75" y="76" width="75" height="120" rx="10" fill="#334155" />
              <text x="112" y="128" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">گرافیت + Li</text>
              <text x="112" y="148" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#fde047">
                {liMode === 'discharge' ? 'آند (−)' : 'کاتد (−)'}
              </text>

              {/* Organic Electrolyte */}
              <rect x="150" y="76" width="160" height="120" fill="#e0e7ff" className="dark:fill-indigo-950/50" stroke="#6366f1" strokeWidth="1.5" />
              <text x="230" y="100" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#4338ca">الکترولیت آلی حاوی Li⁺</text>
              <circle cx={liX} cy="138" r="10" fill="#4f46e5" />
              <text x={liX} y="141" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#fff">Li⁺</text>
              <text x="230" y="176" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#3730a3">
                {liMode === 'discharge' ? 'Li⁺ و e⁻ ⟶ به سمت MnO₂' : 'Li⁺ و e⁻ ⟵ بازگشت به گرافیت'}
              </text>

              {/* MnO2 electrode */}
              <rect x="310" y="76" width="75" height="120" rx="10" fill="#0f766e" />
              <text x="347" y="128" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">MnO₂(s)</text>
              <text x="347" y="148" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#99f6e4">
                {liMode === 'discharge' ? 'کاتد (+)' : 'آند (+)'}
              </text>
              <text x="230" y="216" textAnchor="middle" fontSize="10" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                چگالی لیتیم: 0.53 g/cm³ (کمترین) | E°(Li⁺/Li) = −3.04 V (کمترین)
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        device === 'fuel' ? (
          <div className="space-y-4">
            <SliderControl
              label="مقدار گاز هیدروژن ورودی (سوخت)"
              symbol="n(\text{H}_2)"
              value={h2Rate}
              min={0.1}
              max={2.0}
              step={0.1}
              unit="mol"
              accentClass="text-emerald-600 dark:text-emerald-400"
              onChange={setH2Rate}
            />
            <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
              <RichMathText text="در سلول سوختی $\\text{H}_2\\text{–}\\text{O}_2$، سوخت به‌طور پیوسته وارد آند و اکسیژن وارد کاتد می‌شود؛ هم الکترون‌ها و هم پروتون‌ها ($\\text{H}^+$) از آند به کاتد حرکت می‌کنند." />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-600 dark:text-slate-300">حالت کارکرد باتری لیتیومی:</div>
            <SegmentedButtons
              value={liMode}
              onChange={setLiMode}
              options={[
                { value: 'discharge', label: 'مصرف (گالوانی)' },
                { value: 'charge', label: 'شارژ (الکترولیتی)' },
              ]}
            />
            <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
              هنگام مصرف (روشن بودن گوشی)، باتری یک <strong>سلول گالوانی</strong> است؛ اما هنگام شارژ شدن با برق شهر، جهت الکترون و یون Li⁺ برعکس شده و باتری نقش <strong>سلول الکترولیتی</strong> را دارد.
            </div>
          </div>
        )
      }
      formula={
        <LiveFormulaCard
          title={device === 'fuel' ? 'واکنش کلی و استوکیومتری سلول سوختی' : 'واکنش دشارژ و شارژ باتری لیتیومی'}
          formulaTex={
            device === 'fuel'
              ? '2\\text{H}_2(\\text{g}) + \\text{O}_2(\\text{g}) \\rightarrow 2\\text{H}_2\\text{O}(\\text{l}), \\qquad \\text{emf} = +1.23\\;\\text{V}'
              : '\\text{Li}(\\text{s}) + \\text{MnO}_2(\\text{s}) \\rightleftharpoons \\text{LiMnO}_2(\\text{s})'
          }
          substitutedTex={
            device === 'fuel'
              ? `n(\\text{H}_2) = ${h2Rate}\\;\\text{mol} \\Rightarrow n(\\text{O}_2) = ${o2Rate}\\;\\text{mol}, \\; n(e^-) = ${eMoles}\\;\\text{mol}, \\; m(\\text{H}_2\\text{O}) = ${h2oMass}\\;\\text{g}`
              : liMode === 'discharge'
              ? '\\text{دشارژ (رفت): } \\text{Mn}(+4 \\rightarrow +3) \\text{ کاهش، } \\text{Li}(0 \\rightarrow +1) \\text{ اکسایش}'
              : '\\text{شارژ (برگشت): } \\text{Mn}(+3 \\rightarrow +4) \\text{ اکسایش، } \\text{Li}(+1 \\rightarrow 0) \\text{ کاهش}'
          }
          symbols={[
            { symbol: 'n(\\text{H}_2)', meaning: 'مول سوخت هیدروژن مصرف‌شده در آند', unit: 'mol' },
            { symbol: 'n(e^-)', meaning: 'مول الکترون مبادله‌شده ($= 2 \\times n(\\text{H}_2)$)', unit: 'mol' },
            { symbol: '\\text{emf}', meaning: 'ولتاژ استاندارد سلول سوختی ($1.23 - 0.00$)', unit: '1.23 V' },
          ]}
          insight="هر مول گاز هیدروژن هنگام اکسایش در سلول سوختی، دقیقاً $2\;\text{mol}$ الکترون آزاد کرده و $1\;\text{mol}$ ($18\;\text{g}$) آب خالص تولید می‌کند."
        />
      }
      metrics={
        <>
          <MetricCard label="ولتاژ سلول سوختی" value="+1.23" unit="V" color="emerald" />
          <MetricCard label="الکترون مبادله‌شده" value={`${eMoles}`} unit="mol e⁻" color="indigo" />
          <MetricCard label="جرم H₂ مصرفی" value={`${h2Mass}`} unit="g" color="cyan" />
          <MetricCard label="آب خالص تولیدی" value={`${h2oMass}`} unit="g" color="amber" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 2-5: Electrolytic Cell (Electrolysis/Hall/Plating) & Corrosion Protection
   ========================================================= */
export const Lab2_5: React.FC = () => {
  const [mode, setMode] = useState<'electrolysis' | 'corrosion'>('electrolysis');
  const [proc, setProc] = useState<'water' | 'nacl' | 'hall' | 'plate'>('water');
  const [nE, setNE] = useState(1.0); // mol e-

  const [coat, setCoat] = useState<'bare' | 'galvanized' | 'tinplate'>('galvanized');
  const [scratched, setScratched] = useState(true);
  const [acidicEnv, setAcidicEnv] = useState(false);

  const procInfo = {
    water: {
      title: 'برقکافت آب (با اندکی الکترولیت)',
      eq: '2\\text{H}_2\\text{O}(\\text{l}) \\rightarrow 2\\text{H}_2(\\text{g}) + \\text{O}_2(\\text{g})',
      cathodeLabel: `H₂(g): ${(nE / 2).toFixed(2)} mol (${(nE * 11.2).toFixed(1)} L)`,
      anodeLabel: `O₂(g): ${(nE / 4).toFixed(2)} mol (${(nE * 5.6).toFixed(1)} L)`,
      cathodeNote: 'محیط بازی (OH⁻)',
      anodeNote: 'محیط اسیدی (H⁺)',
      mCat: `${(nE * 1.0).toFixed(2)} g H₂`,
      mAn: `${(nE * 8.0).toFixed(2)} g O₂`,
    },
    nacl: {
      title: 'برقکافت NaCl مذاب (سلول دانز)',
      eq: '2\\text{NaCl}(\\text{l}) \\rightarrow 2\\text{Na}(\\text{l}) + \\text{Cl}_2(\\text{g})',
      cathodeLabel: `Na(l): ${nE.toFixed(2)} mol`,
      anodeLabel: `Cl₂(g): ${(nE / 2).toFixed(2)} mol`,
      cathodeNote: 'کاهش Na⁺ به Na مذاب',
      anodeNote: 'اکسایش Cl⁻ به گاز Cl₂',
      mCat: `${(nE * 23).toFixed(1)} g Na`,
      mAn: `${(nE * 35.5).toFixed(1)} g Cl₂`,
    },
    hall: {
      title: 'فرایند هال (تولید آلومینیم از Al₂O₃)',
      eq: '2\\text{Al}_2\\text{O}_3(\\text{l}) + 3\\text{C}(\\text{s}) \\rightarrow 4\\text{Al}(\\text{l}) + 3\\text{CO}_2(\\text{g})',
      cathodeLabel: `Al(l): ${(nE / 3).toFixed(2)} mol`,
      anodeLabel: `CO₂(g): ${(nE / 4).toFixed(2)} mol`,
      cathodeNote: 'تولید Al مذاب در کف',
      anodeNote: 'مصرف آند گرافیتی (C)',
      mCat: `${(nE * 9).toFixed(1)} g Al`,
      mAn: `${(nE * 11).toFixed(1)} g CO₂`,
    },
    plate: {
      title: 'آبکاری قاشق فولادی با نقره',
      eq: '\\text{آند (+): } \\text{Ag} \\rightarrow \\text{Ag}^+ + e^-, \\quad \\text{کاتد (−): } \\text{Ag}^+ + e^- \\rightarrow \\text{Ag}',
      cathodeLabel: `قاشق (کاتد −): +${(nE * 108).toFixed(1)} g Ag`,
      anodeLabel: `میله نقره (آند +): −${(nE * 108).toFixed(1)} g Ag`,
      cathodeNote: 'نشستن لایه نقره روی قاشق',
      anodeNote: 'حل شدن میله نقره در محلول',
      mCat: `+${(nE * 108).toFixed(1)} g`,
      mAn: `-${(nE * 108).toFixed(1)} g`,
    },
  }[proc];

  const o2E0 = acidicEnv ? 1.23 : 0.4;
  const corrEmf = Number((o2E0 - -0.44).toFixed(2));
  const ironRusts = coat === 'bare' || (coat === 'tinplate' && scratched);

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'electrolysis', label: 'سلول الکترولیتی و آبکاری' },
                { value: 'corrosion', label: 'خوردگی آهن و حفاظت کاتدی' },
              ]}
            />
          </div>

          {mode === 'electrolysis' ? (
            <svg viewBox="0 0 460 238" className="w-full h-auto max-h-[255px]">
              {/* Power supply battery on top */}
              <polyline points="140,86 140,34 320,34 320,86" fill="none" stroke="#334155" strokeWidth="3" />
              <rect x="188" y="16" width="84" height="34" rx="8" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
              <text x="230" y="37" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fbbf24">
                (−)  DC  (+)
              </text>

              {/* Electrolytic bath */}
              <rect x="65" y="76" width="330" height="132" rx="14" fill="#e0f2fe" className="dark:fill-sky-950/50" stroke="#0284c7" strokeWidth="2.5" />

              {/* Left Electrode: Cathode (-) */}
              <rect x="128" y="86" width="24" height="94" rx="4" fill={proc === 'plate' ? '#94a3b8' : '#334155'} stroke="#2563eb" strokeWidth="2" />
              <text x="140" y="70" textAnchor="middle" fontSize="11" fontWeight="900" fill="#2563eb">
                کاتد (−) کاهش
              </text>
              {/* Cathode bubbles/coating */}
              {proc === 'water' &&
                Array.from({ length: 8 }).map((_, i) => (
                  <circle key={i} cx={116 + (i % 3) * 24} cy={104 + Math.floor(i / 3) * 22} r="4.5" fill="#3b82f6" opacity="0.8" />
                ))}
              {proc === 'plate' && (
                <rect x="125" y="92" width="30" height="82" rx="6" fill="none" stroke="#e2e8f0" strokeWidth="4" />
              )}

              {/* Right Electrode: Anode (+) */}
              <rect x="308" y="86" width="24" height="94" rx="4" fill={proc === 'plate' ? '#e2e8f0' : '#334155'} stroke="#dc2626" strokeWidth="2" />
              <text x="320" y="70" textAnchor="middle" fontSize="11" fontWeight="900" fill="#dc2626">
                آند (+) اکسایش
              </text>
              {(proc === 'water' || proc === 'nacl' || proc === 'hall') &&
                Array.from({ length: 4 }).map((_, i) => (
                  <circle key={i} cx={302 + (i % 2) * 36} cy={106 + Math.floor(i / 2) * 28} r="4.5" fill="#ef4444" opacity="0.8" />
                ))}

              {/* Ion migration labels */}
              <text x="230" y="125" textAnchor="middle" fontSize="10" fontWeight="900" fill="#2563eb">
                ⟵ کاتیون‌ها به سوی کاتد (−)
              </text>
              <text x="230" y="148" textAnchor="middle" fontSize="10" fontWeight="900" fill="#dc2626">
                آنیون‌ها به سوی آند (+) ⟶
              </text>

              {/* Product callouts */}
              <text x="140" y="200" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1d4ed8">
                {procInfo.cathodeLabel}
              </text>
              <text x="320" y="200" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#b91c1c">
                {procInfo.anodeLabel}
              </text>
              <text x="230" y="228" textAnchor="middle" fontSize="10" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                {procInfo.cathodeNote} | {procInfo.anodeNote}
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 460 230" className="w-full h-auto max-h-[245px]">
              {/* Water droplet on top */}
              <path
                d="M 145 128 Q 230 56 315 128 Z"
                fill={acidicEnv ? '#fca5a5' : '#bae6fd'}
                opacity="0.7"
                stroke={acidicEnv ? '#ef4444' : '#0284c7'}
                strokeWidth="2"
              />
              <text x="230" y="96" textAnchor="middle" fontSize="10" fontWeight="900" fill={acidicEnv ? '#991b1b' : '#0369a1'}>
                قطره آب + O₂ ({acidicEnv ? 'محیط اسیدی: E°=+1.23V' : 'محیط خنثی: E°=+0.40V'})
              </text>

              {/* Protective coating layer (Zn or Sn) */}
              {coat !== 'bare' && (
                <>
                  <rect
                    x="55"
                    y="128"
                    width={scratched ? 155 : 350}
                    height="18"
                    fill={coat === 'galvanized' ? '#94a3b8' : '#cbd5e1'}
                    stroke="#475569"
                    strokeWidth="1.5"
                  />
                  {scratched && (
                    <rect
                      x="250"
                      y="128"
                      width="155"
                      height="18"
                      fill={coat === 'galvanized' ? '#94a3b8' : '#cbd5e1'}
                      stroke="#475569"
                      strokeWidth="1.5"
                    />
                  )}
                  <text x="125" y="141" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0f172a">
                    {coat === 'galvanized' ? 'پوشش روی Zn (−0.76V)' : 'پوشش قلع Sn (−0.14V)'}
                  </text>
                </>
              )}

              {/* Iron Base Plate */}
              <rect x="55" y="146" width="350" height="50" rx="6" fill="#57534e" stroke="#292524" strokeWidth="2" />
              <text x="230" y="176" textAnchor="middle" fontSize="12" fontWeight="900" fill="#f5f5f4">
                ورقه آهن Fe (E° = −0.44 V)
              </text>

              {/* Rust pit if iron rusts */}
              {ironRusts && (
                <g>
                  <ellipse cx="230" cy="146" rx="34" ry="13" fill="#c2410c" opacity="0.92" />
                  <text x="230" y="149" textAnchor="middle" fontSize="9" fontWeight="900" fill="#fff">
                    زنگ آهن Fe(OH)₃
                  </text>
                </g>
              )}

              {/* Sacrificial Zn oxidation if scratched galvanized */}
              {coat === 'galvanized' && scratched && (
                <g>
                  <circle cx="204" cy="120" r="11" fill="#0284c7" />
                  <text x="204" y="123" textAnchor="middle" fontSize="8" fontWeight="900" fill="#fff">Zn²⁺</text>
                  <circle cx="256" cy="120" r="11" fill="#0284c7" />
                  <text x="256" y="123" textAnchor="middle" fontSize="8" fontWeight="900" fill="#fff">Zn²⁺</text>
                </g>
              )}

              <text
                x="230"
                y="218"
                textAnchor="middle"
                fontSize="11"
                fontWeight="900"
                fill={ironRusts ? '#dc2626' : '#059669'}
              >
                {coat === 'bare'
                  ? 'آهن بدون پوشش به‌شدت زنگ می‌زند!'
                  : coat === 'galvanized'
                  ? scratched
                    ? 'حفاظت کاتدی: روی فدا (اکسید) می‌شود و آهن سالم می‌ماند!'
                    : 'پوشش روی سالم است و از آهن محافظت می‌کند.'
                  : scratched
                  ? 'هشدار! در ورق حلبیِ خراش‌خورده، آهن سریع‌تر از حالت عادی می‌پوسد!'
                  : 'تا وقتی پوشش قلع سالم است، آهن زنگ نمی‌زند.'}
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        mode === 'electrolysis' ? (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300">انتخاب فرایند الکترولیتی:</div>
              <SegmentedButtons
                value={proc}
                onChange={setProc}
                options={[
                  { value: 'water', label: 'برقکافت آب' },
                  { value: 'nacl', label: 'NaCl مذاب' },
                  { value: 'hall', label: 'فرایند هال' },
                  { value: 'plate', label: 'آبکاری نقره' },
                ]}
              />
            </div>

            <SliderControl
              label="مول الکترون عبوری از سلول"
              symbol="n(e^-)"
              value={nE}
              min={0.2}
              max={2.4}
              step={0.2}
              unit="mol"
              accentClass="text-amber-600 dark:text-amber-400"
              onChange={setNE}
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300">نوع پوشش روی ورقه آهن:</div>
              <SegmentedButtons
                value={coat}
                onChange={setCoat}
                options={[
                  { value: 'bare', label: 'آهن ساده' },
                  { value: 'galvanized', label: 'آهن گالوانیزه (روی)' },
                  { value: 'tinplate', label: 'ورق حلبی (قلع)' },
                ]}
              />
            </div>

            {coat !== 'bare' && (
              <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={scratched}
                  onChange={(e) => setScratched(e.target.checked)}
                  className="w-4 h-4 rounded accent-rose-600"
                />
                ایجاد خراش در سطح پوشش (تماس هم‌زمان دو فلز با آب و اکسیژن)
              </label>
            )}

            <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={acidicEnv}
                onChange={(e) => setAcidicEnv(e.target.checked)}
                className="w-4 h-4 rounded accent-amber-600"
              />
              <RichMathText text="محیط اسیدی (باران اسیدی: افزایش $E^\\circ$ اکسیژن به $+1.23\\;\\text{V}$)" />
            </label>
          </div>
        )
      }
      formula={
        <LiveFormulaCard
          title={mode === 'electrolysis' ? procInfo.title : 'واکنش خوردگی و مقایسه حفاظت کاتدی'}
          formulaTex={
            mode === 'electrolysis'
              ? procInfo.eq
              : '4\\text{Fe}(\\text{s}) + 3\\text{O}_2(\\text{g}) + 6\\text{H}_2\\text{O}(\\text{l}) \\rightarrow 4\\text{Fe(OH)}_3(\\text{s})'
          }
          substitutedTex={
            mode === 'electrolysis'
              ? `n(e^-) = ${nE.toFixed(1)}\\;\\text{mol} \\Rightarrow \\text{کاتد (−): } ${procInfo.mCat}, \\quad \\text{آند (+): } ${procInfo.mAn}`
              : `\\text{emf}_{\\text{خوردگی آهن}} = ${o2E0.toFixed(2)} - (-0.44) = +${corrEmf.toFixed(2)}\\;\\text{V}`
          }
          symbols={[
            { symbol: '\\text{آند (+)}', meaning: 'در سلول الکترولیتی متصل به قطب مثبت (محل اکسایش)', unit: 'قطب +' },
            { symbol: '\\text{کاتد (−)}', meaning: 'در سلول الکترولیتی متصل به قطب منفی (محل کاهش)', unit: 'قطب −' },
            { symbol: 'E^\\circ(\\text{Zn/Fe/Sn})', meaning: 'روی $-0.76$، آهن $-0.44$، قلع $-0.14$ ولت', unit: 'V' },
          ]}
          insight="در برقکافت، جای قطب‌های مثبت و منفی نسبت به گالوانی برعکس است اما همچنان **اکسایش در آند** و **کاهش در کاتد** است. در حفاظت کاتدی، فلز کاهنده‌تر ($E^\circ$ منفی‌تر مثل $\text{Zn}$ یا $\text{Mg}$) فدا می‌شود تا آهن نقش کاتد را بگیرد."
        />
      }
      metrics={
        mode === 'electrolysis' ? (
          <>
            <MetricCard label="محصول کاتد (−)" value={procInfo.mCat} color="indigo" />
            <MetricCard label="محصول آند (+)" value={procInfo.mAn} color="rose" />
            <MetricCard label="الکترون عبوری" value={`${nE.toFixed(1)}`} unit="mol" color="amber" />
            <MetricCard label="نوع سلول" value="الکترولیتی" color="cyan" sublabel="مصرف برق" />
          </>
        ) : (
          <>
            <MetricCard label="وضعیت آهن" value={ironRusts ? 'خورده می‌شود' : 'محافظت‌شده'} color={ironRusts ? 'rose' : 'emerald'} />
            <MetricCard label="emf خوردگی آهن" value={`+${corrEmf.toFixed(2)}`} unit="V" color="amber" />
            <MetricCard label="فلز فداشونده (آند)" value={coat === 'galvanized' && scratched ? 'روی (Zn)' : ironRusts ? 'آهن (Fe)' : 'هیچ‌کدام'} color="indigo" />
            <MetricCard label="E° کاهش O₂" value={`+${o2E0.toFixed(2)}`} unit="V" color="cyan" />
          </>
        )
      }
    />
  );
};
