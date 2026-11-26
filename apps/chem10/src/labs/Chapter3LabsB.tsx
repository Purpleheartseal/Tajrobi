import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
} from '../components/LabUI';

/* =========================================================
   LAB 3-4: Molecular Polarity & Electric Field Stream Deflection
   ========================================================= */
const LIQUIDS = [
  { id: 'H2O', name: 'آب', formula: 'H₂O', tex: '\\text{H}_2\\text{O}', mu: 1.85, polar: true, color: '#0284c7', bp: 100 },
  { id: 'acetone', name: 'استون', formula: 'C₃H₆O', tex: '\\text{C}_3\\text{H}_6\\text{O}', mu: 2.88, polar: true, color: '#8b5cf6', bp: 56 },
  { id: 'ethanol', name: 'اتانول', formula: 'C₂H₅OH', tex: '\\text{C}_2\\text{H}_5\\text{OH}', mu: 1.69, polar: true, color: '#06b6d4', bp: 78 },
  { id: 'hexane', name: 'هگزان', formula: 'C₆H₁₄', tex: '\\text{C}_6\\text{H}_{14}', mu: 0.0, polar: false, color: '#f59e0b', bp: 69 },
];

const FIELD_MOLS = [
  { id: 'H2O', label: 'H₂O (قطبی)', polar: true, mu: '1.85 D', bp: '100°C' },
  { id: 'HCl', label: 'HCl (قطبی)', polar: true, mu: '1.08 D', bp: '-85°C' },
  { id: 'CO', label: 'CO (قطبی)', polar: true, mu: '0.11 D', bp: '-191°C' },
  { id: 'CO2', label: 'CO₂ (ناقطبی)', polar: false, mu: '0 D', bp: '-78°C' },
  { id: 'CH4', label: 'CH₄ (ناقطبی)', polar: false, mu: '0 D', bp: '-161°C' },
  { id: 'F2', label: 'F₂ (ناقطبی)', polar: false, mu: '0 D', bp: '-188°C' },
];

export const Lab3_4: React.FC = () => {
  const [mode, setMode] = useState<'stream' | 'field'>('stream');
  const [liqId, setLiqId] = useState('H2O');
  const [rodCharge, setRodCharge] = useState<'neg' | 'off' | 'pos'>('neg');
  const [fieldMolId, setFieldMolId] = useState('HCl');
  const [fieldOn, setFieldOn] = useState(true);

  const liq = LIQUIDS.find((l) => l.id === liqId) || LIQUIDS[0];
  const fMol = FIELD_MOLS.find((m) => m.id === fieldMolId) || FIELD_MOLS[0];

  const bend = rodCharge === 'off' || !liq.polar ? 0 : Math.min(68, 22 + liq.mu * 17);

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'stream', label: 'آزمایش انحراف باریکه مایع' },
                { value: 'field', label: 'جهت‌گیری در میدان الکتریکی' },
              ]}
            />
          </div>

          {mode === 'stream' ? (
            <svg viewBox="0 0 450 230" className="w-full h-auto max-h-[250px]">
              {/* Burette nozzle at top */}
              <rect x="200" y="10" width="24" height="32" rx="4" fill="#94a3b8" />
              <polygon points="204,42 220,42 215,56 209,56" fill="#64748b" />

              {/* Liquid stream curving toward rod if polar and charged */}
              <path
                d={`M 212 56 Q ${212 + bend * 0.65} 120 ${212 + bend} 192`}
                fill="none"
                stroke={liq.color}
                strokeWidth="6"
                strokeLinecap="round"
              />

              {/* Receiving beaker at bottom */}
              <path d="M 165 186 L 165 218 L 315 218 L 315 186" fill="none" stroke="#64748b" strokeWidth="2.5" />
              <rect x="168" y="198" width="144" height="18" fill={liq.color} opacity="0.28" />

              {/* Charged rod on the right */}
              <rect
                x="306"
                y="96"
                width="105"
                height="22"
                rx="11"
                fill={rodCharge === 'neg' ? '#3b82f6' : rodCharge === 'pos' ? '#ef4444' : '#94a3b8'}
              />
              <text x="358" y="112" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fff">
                {rodCharge === 'neg' ? 'میله منفی (−−−)' : rodCharge === 'pos' ? 'میله مثبت (+++)' : 'میله خنثی (0)'}
              </text>

              {/* Zoomed orientation callout on left */}
              <rect x="16" y="68" width="154" height="92" rx="12" className="fill-white dark:fill-slate-800" stroke={liq.color} strokeWidth="1.6" />
              <text x="93" y="88" textAnchor="middle" fontSize="11" fontWeight="900" fill={liq.color}>
                {liq.name} ({liq.formula})
              </text>
              <text x="93" y="110" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-700 dark:fill-slate-200">
                {liq.polar ? `قطبی (μ = ${liq.mu} D)` : 'ناقطبی (μ ≈ 0)'}
              </text>
              <text x="93" y="132" textAnchor="middle" fontSize="10.5" fontWeight="800" fill={bend > 0 ? '#059669' : '#64748b'}>
                {bend > 0
                  ? rodCharge === 'neg'
                    ? 'جذب سر مثبت (δ⁺) به میله!'
                    : 'جذب سر منفی (δ⁻) به میله!'
                  : 'بدون انحراف!'}
              </text>
              <text x="93" y="150" textAnchor="middle" fontSize="9.5" className="fill-slate-400">
                (هر دو بار + و − آب را جذب می‌کنند)
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 450 230" className="w-full h-auto max-h-[250px]">
              {/* Capacitor plates */}
              <rect x="42" y="34" width="18" height="162" rx="4" fill={fieldOn ? '#ef4444' : '#94a3b8'} />
              <rect x="390" y="34" width="18" height="162" rx="4" fill={fieldOn ? '#3b82f6' : '#94a3b8'} />
              <text x="51" y="24" textAnchor="middle" fontSize="13" fontWeight="900" fill={fieldOn ? '#ef4444' : '#94a3b8'}>
                {fieldOn ? '+' : '0'}
              </text>
              <text x="399" y="24" textAnchor="middle" fontSize="13" fontWeight="900" fill={fieldOn ? '#3b82f6' : '#94a3b8'}>
                {fieldOn ? '−' : '0'}
              </text>

              {/* Molecules between plates */}
              {[
                { x: 135, y: 74, randDeg: 35 },
                { x: 225, y: 74, randDeg: 145 },
                { x: 315, y: 74, randDeg: -50 },
                { x: 135, y: 152, randDeg: -120 },
                { x: 225, y: 152, randDeg: 75 },
                { x: 315, y: 152, randDeg: 20 },
              ].map((pos, idx) => {
                // Polar aligns horizontally (neg left toward +, pos right toward -), nonpolar stays random
                const deg = fieldOn && fMol.polar ? 0 : pos.randDeg;
                return (
                  <g key={idx} transform={`translate(${pos.x},${pos.y}) rotate(${deg})`}>
                    {fMol.polar ? (
                      <>
                        <ellipse cx="0" cy="0" rx="28" ry="13" fill="#ede9fe" stroke="#7c3aed" strokeWidth="1.8" />
                        <circle cx="-13" cy="0" r="8" fill="#3b82f6" />
                        <text x="-13" y="4" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fff">δ⁻</text>
                        <circle cx="13" cy="0" r="8" fill="#ef4444" />
                        <text x="13" y="4" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fff">δ⁺</text>
                      </>
                    ) : (
                      <>
                        <ellipse cx="0" cy="0" rx="28" ry="13" fill="#fef3c7" stroke="#d97706" strokeWidth="1.8" />
                        <text x="0" y="4" textAnchor="middle" fontSize="11" fontWeight="900" fill="#92400e">
                          {fMol.id}
                        </text>
                      </>
                    )}
                  </g>
                );
              })}

              <text x="225" y="214" textAnchor="middle" fontSize="11.5" fontWeight="900" fill={fieldOn && fMol.polar ? '#059669' : '#64748b'}>
                {!fieldOn
                  ? 'میدان خاموش است: جهت‌گیری کاتوره‌ای مولکول‌ها'
                  : fMol.polar
                  ? `جهت‌گیری منظم مولکول‌های قطبی ${fMol.id} در میدان الکتریکی!`
                  : `مولکول ${fMol.id} ناقطبی است (μ=0) و در میدان جهت‌گیری نمی‌کند!`}
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        mode === 'stream' ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400">۱. انتخاب مایع درون بورت:</div>
              <div className="grid grid-cols-2 gap-1.5">
                {LIQUIDS.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLiqId(l.id)}
                    className={`p-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      liqId === l.id
                        ? 'bg-violet-600 text-white border-violet-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {l.name} ({l.formula})
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-500 dark:text-slate-400">۲. نوع بار میله نزدیک‌شده:</div>
              <SegmentedButtons
                value={rodCharge}
                onChange={setRodCharge}
                options={[
                  { value: 'neg', label: 'میله منفی (−)' },
                  { value: 'off', label: 'خنثی (۰)' },
                  { value: 'pos', label: 'میله مثبت (+)' },
                ]}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">کلید میدان الکتریکی:</span>
              <button
                type="button"
                onClick={() => setFieldOn((v) => !v)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                  fieldOn ? 'bg-emerald-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {fieldOn ? 'میدان روشن (ON)' : 'میدان خاموش (OFF)'}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {FIELD_MOLS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setFieldMolId(m.id)}
                  className={`p-2 rounded-xl text-xs font-bold border cursor-pointer ${
                    fieldMolId === m.id
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        )
      }
      formula={
        <LiveFormulaCard
          title="گشتاور دوقطبی و مقایسه نیروهای بین‌مولکولی"
          formulaTex="\mu > 0\;(\text{قطبی: جهت‌گیری در میدان}) \qquad | \qquad \mu = 0\;(\text{ناقطبی: بدون جهت‌گیری})"
          substitutedTex={
            mode === 'stream'
              ? `${liq.tex} \\;:\\; \\mu = ${liq.mu.toFixed(2)}\\;\\text{D}, \\quad T_b = ${liq.bp}^\\circ\\text{C}`
              : `\\text{${fMol.id}} \\;:\\; \\mu = ${fMol.mu}, \\quad T_b = ${fMol.bp}`
          }
          symbols={[
            { symbol: '\\mu', meaning: 'گشتاور دوقطبی مولکول (میزان قطبیت)', unit: 'D (دبای)' },
            { symbol: '\\delta^+, \\delta^-', meaning: 'سرهای جزئی مثبت و منفی مولکول قطبی', unit: 'بار جزئی' },
          ]}
          insight="توجه به تله کنکوری: باریکه آب (و هر مایع قطبی دیگر) به سمت **هر دو** میله با بار مثبت و منفی جذب و منحرف می‌شود؛ فقط جهت چرخش مولکول‌های آب برعکس می‌گردد!"
        />
      }
      metrics={
        mode === 'stream' ? (
          <>
            <MetricCard label="گشتاور دوقطبی ($\mu$)" value={liq.mu.toFixed(2)} unit="D" color="violet" />
            <MetricCard label="نوع مولکول" value={liq.polar ? 'قطبی' : 'ناقطبی'} color={liq.polar ? 'cyan' : 'amber'} />
            <MetricCard label="انحراف باریکه" value={bend > 0 ? 'جذب می‌شود ✓' : 'بدون انحراف'} color={bend > 0 ? 'emerald' : 'indigo'} />
            <MetricCard label="نقطه جوش" value={`${liq.bp}`} unit="°C" color="rose" />
          </>
        ) : (
          <>
            <MetricCard label="مولکول انتخابی" value={fMol.id} color="indigo" />
            <MetricCard label="گشتاور دوقطبی" value={fMol.mu} color="violet" />
            <MetricCard label="جهت‌گیری در میدان" value={fMol.polar ? 'منظم ✓' : 'خیر ✗'} color={fMol.polar ? 'emerald' : 'amber'} />
            <MetricCard label="نقطه جوش" value={fMol.bp} color="cyan" />
          </>
        )
      }
    />
  );
};

/* =========================================================
   LAB 3-5: Hydrogen Bonding Boiling Points & Water/Ice Structure
   ========================================================= */
const HYDRIDE_GROUPS = {
  g16: {
    label: 'گروه ۱۶ (H₂O تا H₂Te)',
    color: '#0284c7',
    pts: [
      { f: 'H₂O', p: 2, bp: 100, expected: -80, hbond: true },
      { f: 'H₂S', p: 3, bp: -60, expected: -60, hbond: false },
      { f: 'H₂Se', p: 4, bp: -41, expected: -41, hbond: false },
      { f: 'H₂Te', p: 5, bp: -2, expected: -2, hbond: false },
    ],
  },
  g17: {
    label: 'گروه ۱۷ (HF تا HI)',
    color: '#10b981',
    pts: [
      { f: 'HF', p: 2, bp: 19, expected: -110, hbond: true },
      { f: 'HCl', p: 3, bp: -85, expected: -85, hbond: false },
      { f: 'HBr', p: 4, bp: -67, expected: -67, hbond: false },
      { f: 'HI', p: 5, bp: -35, expected: -35, hbond: false },
    ],
  },
  g15: {
    label: 'گروه ۱۵ (NH₃ تا SbH₃)',
    color: '#8b5cf6',
    pts: [
      { f: 'NH₃', p: 2, bp: -33.5, expected: -115, hbond: true },
      { f: 'PH₃', p: 3, bp: -87.5, expected: -87.5, hbond: false },
      { f: 'AsH₃', p: 4, bp: -62.5, expected: -62.5, hbond: false },
      { f: 'SbH₃', p: 5, bp: -17, expected: -17, hbond: false },
    ],
  },
};

export const Lab3_5: React.FC = () => {
  const [mode, setMode] = useState<'boiling' | 'ice'>('boiling');
  const [grpKey, setGrpKey] = useState<'g16' | 'g17' | 'g15'>('g16');
  const [waterState, setWaterState] = useState<'ice' | 'liquid' | 'steam'>('ice');

  const grp = HYDRIDE_GROUPS[grpKey];
  const mapX = (p: number) => 85 + (p - 2) * 105;
  const mapY = (bp: number) => 195 - ((bp + 125) / 245) * 165;

  const densityVal = waterState === 'ice' ? 0.92 : waterState === 'liquid' ? 1.0 : 0.0006;
  const volOf100g = waterState === 'ice' ? 108.7 : waterState === 'liquid' ? 100.0 : 167000;

  // Hexagonal ring coordinates for ice lattice
  const hexCenter = { x: 225, y: 112 };
  const hexR = 54;
  const hexPts = Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3 - Math.PI / 6;
    return { x: hexCenter.x + hexR * Math.cos(a), y: hexCenter.y + hexR * Math.sin(a) };
  });

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'boiling', label: 'نقطه جوش غیرعادی هیدریدها' },
                { value: 'ice', label: 'ساختار شش‌ضلعی یخ و چگالی آب' },
              ]}
            />
          </div>

          {mode === 'boiling' ? (
            <svg viewBox="0 0 460 228" className="w-full h-auto max-h-[250px]">
              {[-100, -50, 0, 50, 100].map((tv) => (
                <g key={tv}>
                  <line x1="55" y1={mapY(tv)} x2="425" y2={mapY(tv)} stroke="#cbd5e1" strokeWidth="0.9" strokeDasharray="3 3" />
                  <text x="48" y={mapY(tv) + 4} textAnchor="end" fontSize="9.5" className="fill-slate-500 dark:fill-slate-400">
                    {tv}°
                  </text>
                </g>
              ))}
              <line x1="55" y1="22" x2="55" y2="198" stroke="#475569" strokeWidth="2" />
              <line x1="55" y1="198" x2="430" y2="198" stroke="#475569" strokeWidth="2" />

              {/* Dashed expected Van der Waals line without H-bonding */}
              <line
                x1={mapX(2)}
                y1={mapY(grp.pts[0].expected)}
                x2={mapX(3)}
                y2={mapY(grp.pts[1].bp)}
                stroke="#94a3b8"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              <circle cx={mapX(2)} cy={mapY(grp.pts[0].expected)} r="4" fill="#94a3b8" />
              <text x={mapX(2) + 8} y={mapY(grp.pts[0].expected) + 4} fontSize="9" fontWeight="700" className="fill-slate-400">
                بدون پیوند هیدروژنی ({grp.pts[0].expected}°)
              </text>

              {/* Actual curve */}
              <polyline
                points={grp.pts.map((pt) => `${mapX(pt.p)},${mapY(pt.bp)}`).join(' ')}
                fill="none"
                stroke={grp.color}
                strokeWidth="3.2"
              />

              {/* Jump highlight arrow */}
              <line
                x1={mapX(2) - 18}
                y1={mapY(grp.pts[0].expected)}
                x2={mapX(2) - 18}
                y2={mapY(grp.pts[0].bp) + 6}
                stroke="#ef4444"
                strokeWidth="2.5"
              />
              <polygon
                points={`${mapX(2) - 18},${mapY(grp.pts[0].bp)} ${mapX(2) - 23},${mapY(grp.pts[0].bp) + 9} ${mapX(2) - 13},${mapY(grp.pts[0].bp) + 9}`}
                fill="#ef4444"
              />

              {/* Data points */}
              {grp.pts.map((pt) => (
                <g key={pt.f}>
                  <circle
                    cx={mapX(pt.p)}
                    cy={mapY(pt.bp)}
                    r={pt.hbond ? 7 : 5.5}
                    fill={pt.hbond ? '#ef4444' : grp.color}
                    stroke="#fff"
                    strokeWidth="1.8"
                  />
                  <text
                    x={mapX(pt.p)}
                    y={mapY(pt.bp) - 11}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="900"
                    fill={pt.hbond ? '#dc2626' : grp.color}
                  >
                    {pt.f} ({pt.bp}°)
                  </text>
                  <text x={mapX(pt.p)} y="214" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-slate-500 dark:fill-slate-400">
                    دوره {pt.p}
                  </text>
                </g>
              ))}
            </svg>
          ) : (
            <svg viewBox="0 0 460 228" className="w-full h-auto max-h-[250px]">
              {waterState === 'ice' && (
                <g>
                  {/* Hexagonal hydrogen-bonded ring */}
                  {hexPts.map((pt, i) => {
                    const next = hexPts[(i + 1) % 6];
                    return (
                      <line
                        key={`hb-${i}`}
                        x1={pt.x}
                        y1={pt.y}
                        x2={next.x}
                        y2={next.y}
                        stroke="#06b6d4"
                        strokeWidth="2.8"
                        strokeDasharray="5 4"
                      />
                    );
                  })}
                  {hexPts.map((pt, i) => (
                    <g key={`mol-${i}`}>
                      <circle cx={pt.x} cy={pt.y} r="11" fill="#ef4444" stroke="#fff" strokeWidth="1.5" />
                      <text x={pt.x} y={pt.y + 4} textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">
                        O
                      </text>
                      {/* Two covalent H atoms */}
                      <circle cx={pt.x + 12} cy={pt.y - 8} r="5.5" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />
                      <circle cx={pt.x - 11} cy={pt.y + 9} r="5.5" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />
                    </g>
                  ))}
                  <text x="225" y="116" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0284c7">
                    فضای خالی منظم
                  </text>
                  <text x="225" y="205" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#0284c7">
                    یخ (۰°C): حلقه شش‌ضلعی کندویی ← حجم بیشتر، چگالی کمتر (0.92 g/cm³)
                  </text>
                </g>
              )}

              {waterState === 'liquid' && (
                <g>
                  {[
                    [150, 82], [202, 74], [254, 86], [300, 78],
                    [168, 125], [220, 118], [272, 128], [192, 160], [248, 158],
                  ].map(([x, y], i) => (
                    <g key={i}>
                      {i < 8 && (
                        <line x1={x} y1={y} x2={x + 38} y2={y + (i % 2 === 0 ? 12 : -8)} stroke="#06b6d4" strokeWidth="2" strokeDasharray="3 3" opacity="0.7" />
                      )}
                      <circle cx={x} cy={y} r="10" fill="#ef4444" stroke="#fff" strokeWidth="1.5" />
                      <circle cx={x + 10} cy={y - 6} r="4.8" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />
                      <circle cx={x - 9} cy={y + 7} r="4.8" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />
                    </g>
                  ))}
                  <text x="225" y="205" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#059669">
                    آب مایع: مولکول‌ها نزدیک‌ترند و با پیوند هیدروژنی روی هم می‌لغزند (1.00 g/cm³)
                  </text>
                </g>
              )}

              {waterState === 'steam' && (
                <g>
                  {[
                    [82, 55], [215, 48], [365, 62],
                    [125, 145], [285, 132], [385, 155],
                  ].map(([x, y], i) => (
                    <g key={i}>
                      <circle cx={x} cy={y} r="10" fill="#ef4444" stroke="#fff" strokeWidth="1.5" />
                      <circle cx={x + 10} cy={y - 6} r="4.8" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />
                      <circle cx={x - 9} cy={y + 7} r="4.8" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />
                    </g>
                  ))}
                  <text x="225" y="205" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#ea580c">
                    بخار آب (بالای 100°C): مولکول‌ها جدا از هم هستند (عملاً بدون پیوند هیدروژنی!)
                  </text>
                </g>
              )}
            </svg>
          )}
        </div>
      }
      controls={
        mode === 'boiling' ? (
          <div className="space-y-3">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
              انتخاب گروه جدول دوره‌ای (جدول صفحه ۱۰۶ و ۱۰۷ کتاب):
            </div>
            <div className="grid grid-cols-1 gap-2">
              {(['g16', 'g17', 'g15'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setGrpKey(k)}
                  className={`p-3 rounded-xl text-right text-xs font-bold border cursor-pointer transition-all ${
                    grpKey === k
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {HYDRIDE_GROUPS[k].label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
              حالت فیزیکی آب را تغییر دهید تا شبکه پیوندهای هیدروژنی را ببینید:
            </div>
            <SegmentedButtons
              value={waterState}
              onChange={setWaterState}
              options={[
                { value: 'ice', label: 'یخ (جامد)' },
                { value: 'liquid', label: 'آب (مایع)' },
                { value: 'steam', label: 'بخار (گاز)' },
              ]}
            />
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
              در ساختار یخ، هر اتم اکسیژن به <strong>۲ اتم هیدروژن با پیوند اشتراکی</strong> و به{' '}
              <strong>۲ اتم هیدروژن دیگر با پیوند هیدروژنی</strong> متصل است.
            </div>
          </div>
        )
      }
      formula={
        <LiveFormulaCard
          title="شرط پیوند هیدروژنی و مقایسه چگالی آب و یخ"
          formulaTex="\text{H}-\text{X}\cdots\text{X}\;(\text{X}\in\{\text{F},\text{O},\text{N}\}), \qquad d_{\text{یخ}}\,(0.92) < d_{\text{آب}}\,(1.00)\;\text{g}\cdot\text{cm}^{-3}"
          substitutedTex={
            mode === 'boiling'
              ? `\\text{جهش پیوند هیدروژنی در } ${grp.pts[0].f} : ${grp.pts[0].expected}^\\circ\\text{C} \\longrightarrow ${grp.pts[0].bp}^\\circ\\text{C}`
              : `100\\;\\text{g } \\text{H}_2\\text{O} \\;\\Longrightarrow\\; V \\approx ${volOf100g.toLocaleString()}\\;\\text{cm}^3, \\quad d = ${densityVal}\\;\\text{g/cm}^3`
          }
          symbols={[
            { symbol: '\\text{F, O, N}', meaning: 'سه اتمی که با اتصال به $\\text{H}$ پیوند هیدروژنی می‌سازند', unit: 'اتم' },
            { symbol: 'd', meaning: 'چگالی ماده ($m/V$)', unit: 'g/cm³' },
          ]}
          insight="در هر سه گروه ۱۵، ۱۶ و ۱۷، عضو سبک‌تر دوره دوم ($\text{NH}_3, \text{H}_2\text{O}, \text{HF}$) به دلیل پیوند هیدروژنی، نقطه جوشی بسیار بالاتر از روند عادی وان‌دروالس دارد!"
        />
      }
      metrics={
        mode === 'boiling' ? (
          <>
            <MetricCard label="دارای پیوند هیدروژنی" value={grp.pts[0].f} color="rose" />
            <MetricCard label="نقطه جوش واقعی" value={`${grp.pts[0].bp}`} unit="°C" color="cyan" />
            <MetricCard label="انتظار بدون H-Bond" value={`~${grp.pts[0].expected}`} unit="°C" color="indigo" />
            <MetricCard label="جهش دمای جوش" value={`+${(grp.pts[0].bp - grp.pts[0].expected).toFixed(0)}`} unit="°C" color="amber" />
          </>
        ) : (
          <>
            <MetricCard label="چگالی فعلی ($d$)" value={`${densityVal}`} unit="g/cm³" color="cyan" />
            <MetricCard label="حجم 100g آب" value={waterState === 'steam' ? '~167 L' : `${volOf100g.toFixed(1)} cm³`} color="violet" />
            <MetricCard label="پیوند هیدروژنی" value={waterState === 'ice' ? 'منظم و ثابت' : waterState === 'liquid' ? 'قوی و لغزان' : 'عملاً صفر'} color="emerald" />
            <MetricCard label="شناوری در آب" value={waterState === 'ice' ? 'شناور روی آب ✓' : '—'} color="amber" />
          </>
        )
      }
    />
  );
};

/* =========================================================
   LAB 3-6: Gas Solubility (Henry's Law), Hydration & Reverse Osmosis
   ========================================================= */
const HENRY_GASES = [
  { id: 'NO', name: 'نیتروژن مونوکسید (قطبی)', k20: 0.0061, color: '#ef4444' },
  { id: 'O2', name: 'اکسیژن (ناقطبی)', k20: 0.0044, color: '#0284c7' },
  { id: 'N2', name: 'نیتروژن (ناقطبی)', k20: 0.0019, color: '#8b5cf6' },
];

export const Lab3_6: React.FC = () => {
  const [mode, setMode] = useState<'henry' | 'osmosis'>('henry');
  const [gasId, setGasId] = useState('O2');
  const [pressure, setPressure] = useState(4); // atm
  const [tempC, setTempC] = useState(20); // °C
  const [seawater, setSeawater] = useState(false);

  // Reverse osmosis pressure slider (0..10 atm; osmotic threshold ~4 atm)
  const [osmP, setOsmP] = useState(6);

  const gas = HENRY_GASES.find((g) => g.id === gasId) || HENRY_GASES[1];
  // Temperature reduces gas solubility; salinity reduces by ~20%
  const tempFactor = Math.max(0.45, 1 - (tempC - 20) * 0.015);
  const saltFactor = seawater ? 0.8 : 1.0;
  const S_g = gas.k20 * pressure * tempFactor * saltFactor;
  const S_mg = S_g * 1000;

  const mapP = (p: number) => 52 + (p / 10) * 230;
  const mapS = (s: number) => 188 - (Math.min(s, 0.07) / 0.07) * 156;

  const isReverseOsmosis = osmP > 4;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'henry', label: 'انحلال‌پذیری گازها (قانون هنری)' },
                { value: 'osmosis', label: 'اسمز و اسمز معکوس (تصفیه آب)' },
              ]}
            />
          </div>

          {mode === 'henry' ? (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              {/* Left: Henry's Law graph (P vs S) */}
              {[0, 0.02, 0.04, 0.06].map((sv) => (
                <g key={sv}>
                  <line x1="52" y1={mapS(sv)} x2="282" y2={mapS(sv)} stroke="#cbd5e1" strokeWidth="0.8" strokeDasharray="3 3" />
                  <text x="46" y={mapS(sv) + 3.5} textAnchor="end" fontSize="9" className="fill-slate-500 dark:fill-slate-400">
                    {sv}
                  </text>
                </g>
              ))}
              <line x1="52" y1="26" x2="52" y2="188" stroke="#475569" strokeWidth="2" />
              <line x1="52" y1="188" x2="286" y2="188" stroke="#475569" strokeWidth="2" />
              <text x="167" y="212" textAnchor="middle" fontSize="10" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                فشار گاز P (atm) — قانون هنری (خطی از مبدأ)
              </text>

              {HENRY_GASES.map((g) => {
                const sEnd = g.k20 * 10 * tempFactor * saltFactor;
                const active = g.id === gasId;
                return (
                  <g key={g.id}>
                    <line
                      x1={mapP(0)}
                      y1={mapS(0)}
                      x2={mapP(10)}
                      y2={mapS(sEnd)}
                      stroke={g.color}
                      strokeWidth={active ? 3.2 : 1.5}
                      opacity={active ? 1 : 0.35}
                    />
                    <text x={mapP(10) + 4} y={mapS(sEnd) + 4} fontSize="9.5" fontWeight="900" fill={g.color} opacity={active ? 1 : 0.5}>
                      {g.id}
                    </text>
                  </g>
                );
              })}
              <circle cx={mapP(pressure)} cy={mapS(S_g)} r="6" fill={gas.color} stroke="#fff" strokeWidth="2" />

              {/* Right: Pressurized Water Chamber */}
              <rect x="318" y="34" width="122" height="154" rx="12" fill="none" stroke="#475569" strokeWidth="2.5" />
              {/* Piston pressing gas */}
              <rect x="320" y={36 + pressure * 4.5} width="118" height="10" fill="#64748b" />
              {/* Water below */}
              <rect x="321" y="108" width="116" height="77" rx="6" fill="#06b6d4" opacity={seawater ? 0.35 : 0.2} />
              {/* Dissolved gas bubbles proportional to S_mg */}
              {Array.from({ length: Math.min(26, Math.max(2, Math.round(S_mg * 0.45))) }, (_, i) => (
                <circle
                  key={i}
                  cx={332 + ((i * 29) % 94)}
                  cy={118 + ((i * 19) % 58)}
                  r="3.2"
                  fill={gas.color}
                />
              ))}
              <text x="379" y="206" textAnchor="middle" fontSize="10.5" fontWeight="900" fill={gas.color}>
                محلول: {S_mg.toFixed(1)} mg/100g
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              {/* U-chamber split by semi-permeable membrane */}
              <rect x="36" y="42" width="388" height="138" rx="14" className="fill-white dark:fill-slate-800" stroke="#475569" strokeWidth="2.5" />
              {/* Left: Saltwater */}
              <rect x="39" y="76" width="189" height="101" rx="6" fill="#f59e0b" opacity="0.24" />
              {/* Right: Freshwater */}
              <rect x="232" y="76" width="189" height="101" rx="6" fill="#06b6d4" opacity="0.22" />
              {/* Semi-permeable membrane */}
              <line x1="230" y1="42" x2="230" y2="180" stroke="#7c3aed" strokeWidth="4.5" strokeDasharray="7 5" />

              {/* Piston on left (Saltwater side) */}
              <rect x="42" y="54" width="182" height="14" rx="4" fill={isReverseOsmosis ? '#ef4444' : '#94a3b8'} />
              <text x="133" y="34" textAnchor="middle" fontSize="11" fontWeight="900" fill={isReverseOsmosis ? '#dc2626' : '#64748b'}>
                فشار پمپ: {osmP} atm
              </text>

              {/* Salt ions trapped on left */}
              {[
                [72, 102], [110, 146], [156, 114], [190, 152], [86, 158], [138, 96],
              ].map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r="7" fill={i % 2 === 0 ? '#d97706' : '#059669'} />
              ))}

              {/* Water flow arrow across membrane */}
              {isReverseOsmosis ? (
                <g>
                  <line x1="196" y1="128" x2="266" y2="128" stroke="#0284c7" strokeWidth="4" />
                  <polygon points="274,128 262,121 262,135" fill="#0284c7" />
                  <text x="326" y="132" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0284c7">
                    تولید آب شیرین ✓
                  </text>
                </g>
              ) : (
                <g>
                  <line x1="264" y1="128" x2="194" y2="128" stroke="#7c3aed" strokeWidth="4" />
                  <polygon points="186,128 198,121 198,135" fill="#7c3aed" />
                  <text x="326" y="132" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#7c3aed">
                    اسمز طبیعی (رقیق ← غلیظ)
                  </text>
                </g>
              )}

              <text x="133" y="198" textAnchor="middle" fontSize="11" fontWeight="800" fill="#d97706">
                آب دریا (شور — یون‌ها عبور نمی‌کنند)
              </text>
              <text x="326" y="198" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0284c7">
                سمت آب شیرین (فقط H₂O عبور می‌کند)
              </text>
              <text x="230" y="216" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7c3aed">
                غشای نیمه‌تراوا (فقط مولکول‌های ریز آب عبور می‌کنند)
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        mode === 'henry' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {HENRY_GASES.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGasId(g.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                    gasId === g.id
                      ? 'text-white border-transparent'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                  style={gasId === g.id ? { background: g.color } : undefined}
                >
                  {g.id} — {g.name.split(' ')[0]}
                </button>
              ))}
            </div>
            <SliderControl
              label="فشار گاز روی آب (قانون هنری)"
              symbol="P"
              value={pressure}
              min={1}
              max={10}
              step={1}
              unit="atm"
              accentClass="text-violet-600"
              onChange={setPressure}
            />
            <SliderControl
              label="دمای آب (اثر معکوس دما!)"
              symbol="\theta"
              value={tempC}
              min={5}
              max={50}
              step={5}
              unit="°C"
              accentClass="text-rose-500"
              onChange={setTempC}
            />
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300">نوع آب (شوری):</span>
              <SegmentedButtons
                value={seawater ? 'sea' : 'fresh'}
                onChange={(v) => setSeawater(v === 'sea')}
                options={[
                  { value: 'fresh', label: 'آب آشامیدنی (شیرین)' },
                  { value: 'sea', label: 'آب دریا (شور)' },
                ]}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <SliderControl
              label="فشار واردشده به سمت آب شور"
              symbol="P_{\text{پمپ}}"
              value={osmP}
              min={0}
              max={10}
              step={1}
              unit="atm"
              accentClass="text-violet-600"
              onChange={setOsmP}
            />
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
              {isReverseOsmosis ? (
                <>فشار پمپ از فشار اسمزی بیشتر است: پدیده <strong>اسمز معکوس</strong> رخ داده و آب شیرین از غشای نیمه‌تراوا خارج می‌شود!</>
              ) : (
                <>فشار کم است: پدیده <strong>اسمز طبیعی</strong> رخ می‌دهد و آب خودبه‌خود از محیط رقیق به محیط غلیظ می‌رود.</>
              )}
            </div>
          </div>
        )
      }
      formula={
        mode === 'henry' ? (
          <LiveFormulaCard
            title="قانون هنری و اثر دما و شوری بر انحلال‌پذیری گازها"
            formulaTex="S = k_H \cdot P \quad (T\text{ ثابت}), \qquad \theta \uparrow \;\Longrightarrow\; S_{\text{گاز}} \downarrow"
            substitutedTex={`S(\\text{${gas.id}}) \\approx ${S_g.toFixed(4)}\\;\\text{g / 100g H}_2\\text{O} = ${S_mg.toFixed(1)}\\;\\text{mg / 100g H}_2\\text{O}`}
            symbols={[
              { symbol: 'S', meaning: 'انحلال‌پذیری گاز در $100\\;\\text{g}$ آب', unit: 'g/100g آب' },
              { symbol: 'P', meaning: 'فشار گاز روی سطح آب (نسبت مستقیم)', unit: 'atm' },
              { symbol: 'k_H', meaning: 'شیب خط قانون هنری ($\\text{NO} > \\text{O}_2 > \\text{N}_2$)', unit: 'g/(100g·atm)' },
            ]}
            insight="برخلاف اغلب نمک‌های جامد، انحلال‌پذیری گازها با **افزایش دما** و با **افزایش نمک** در آب **کاهش** می‌یابد و با **افزایش فشار** به طور خطی زیاد می‌شود!"
          />
        ) : (
          <LiveFormulaCard
            title="سازوکار اسمز، اسمز معکوس و انحلال یونی در آب"
            formulaTex="\text{NaCl}(s) \xrightarrow{\text{H}_2\text{O}} \text{Na}^+(aq) + \text{Cl}^-(aq) \qquad | \qquad (A\cdots B) > \frac{(A\cdots A)+(B\cdots B)}{2}"
            substitutedTex={
              isReverseOsmosis
                ? `P = ${osmP}\\;\\text{atm} > P_{\\text{اسمزی}} \\;\\Longrightarrow\\; \\text{اسمز معکوس (تولید آب شیرین)}`
                : `P = ${osmP}\\;\\text{atm} \\le P_{\\text{اسمزی}} \\;\\Longrightarrow\\; \\text{اسمز طبیعی (رقیق} \\to \\text{غلیظ)}`
            }
            symbols={[
              { symbol: '\\text{Na}^+(aq)', meaning: 'کاتیون آبپوشیده (سر اکسیژن آب به سمت آن است)', unit: 'یون آبپوشیده' },
              { symbol: '\\text{Cl}^-(aq)', meaning: 'آنیون آبپوشیده (سر هیدروژن آب به سمت آن است)', unit: 'یون آبپوشیده' },
            ]}
            insight="در تصفیه آب: **تقطیر** میکروب و فلزات سمی را حذف می‌کند ولی ترکیبات آلی فرّار را نه؛ **صافی کربن** ترکیبات آلی فرّار را جذب می‌کند؛ **اسمز معکوس** نمک‌زدایی می‌کند."
          />
        )
      }
      metrics={
        mode === 'henry' ? (
          <>
            <MetricCard label="انحلال‌پذیری گاز" value={S_mg.toFixed(1)} unit="mg/100g" color="violet" />
            <MetricCard label="برحسب گرم" value={S_g.toFixed(4)} unit="g/100g" color="cyan" />
            <MetricCard label="اثر افزایش دما" value="کاهشی ↓" sublabel={`دمای فعلی ${tempC}°C`} color="rose" />
            <MetricCard label="اثر شوری آب" value={seawater ? '−۲۰٪ کمتر' : 'آب شیرین'} color="amber" />
          </>
        ) : (
          <>
            <MetricCard label="فرایند فعال" value={isReverseOsmosis ? 'اسمز معکوس' : 'اسمز طبیعی'} color={isReverseOsmosis ? 'emerald' : 'violet'} />
            <MetricCard label="جهت حرکت آب" value={isReverseOsmosis ? 'شور ← شیرین' : 'شیرین ← شور'} color="cyan" />
            <MetricCard label="عبور یون‌ها از غشا" value="مسدود ✗" sublabel="غشای نیمه‌تراوا" color="amber" />
            <MetricCard label="ردپای آب فردی" value="~10⁶" unit="L/سال" sublabel="بیشترین سهم: کشاورزی" color="indigo" />
          </>
        )
      }
    />
  );
};
