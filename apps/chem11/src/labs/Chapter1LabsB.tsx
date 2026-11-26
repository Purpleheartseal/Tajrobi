import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
} from '../components/LabUI';

/* =========================================================
   LAB 1-5: Alkane IUPAC Structural Builder & Crude Oil Tower
   ========================================================= */
const CHAIN_NAMES = ['', 'متان', 'اتان', 'پروپان', 'بوتان', 'پنتان', 'هگزان', 'هپتان', 'اوکتان', 'نونان', 'دکان'];
const BP_ALKANE = [0, -162, -89, -42, -0.5, 36, 69, 98, 126, 151, 174];

const FRACTIONS = [
  { id: 'gas', name: 'گاز پالایشگاهی', range: 'C₁ – C₄', temp: '< 25°C', use: 'سوخت خانگی و خوراک پتروشیمی', color: '#38bdf8' },
  { id: 'gasoline', name: 'بنزین', range: 'C₅ – C₁₀', temp: '40 – 180°C', use: 'سوخت خودرو (48 kJ/g)', color: '#22d3ee' },
  { id: 'naphtha', name: 'نفتا', range: 'C₆ – C₁₀', temp: '70 – 150°C', use: 'خوراک اصلی صنایع پتروشیمی و پلاستیک', color: '#34d399' },
  { id: 'kerosene', name: 'نفت سفید', range: 'C₁₀ – C₁₅', temp: '180 – 250°C', use: 'سوخت هواپیما و گرمایش', color: '#a3e635' },
  { id: 'diesel', name: 'گازوئیل', range: 'C₁₄ – C₂₀', temp: '250 – 340°C', use: 'سوخت دیزلی کامیون و قطار', color: '#fbbf24' },
  { id: 'fueloil', name: 'نفت کوره', range: 'C₂₀ – C₃₅', temp: '340 – 370°C', use: 'سوخت کشتی‌های اقیانوس‌پیما و نیروگاه', color: '#fb923c' },
  { id: 'asphalt', name: 'آسفالت و قیر', range: '> C₃₅', temp: '> 370°C', use: 'راه‌سازی و عایق‌بندی (بیشترین گران‌روی)', color: '#64748b' },
];

export const Lab1_5: React.FC = () => {
  const [mode, setMode] = useState<'iupac' | 'tower'>('iupac');
  const [chainLen, setChainLen] = useState(6);
  const [branchPos, setBranchPos] = useState(3);
  const [branchType, setBranchType] = useState<'none' | 'methyl' | 'ethyl'>('methyl');
  const [cutIdx, setCutIdx] = useState(1);

  const safePos = Math.min(Math.max(branchPos, 2), Math.max(2, chainLen - 1));
  const branchCarbons = branchType === 'none' ? 0 : branchType === 'methyl' ? 1 : 2;
  const totalC = chainLen + branchCarbons;
  const totalH = 2 * totalC + 2;
  const molarMass = 14 * totalC + 2;
  const totalBonds = 3 * totalC + 1;

  // Check if ethyl at position 2 or chainLen-1 extends the main chain!
  const ethylExtends = branchType === 'ethyl' && (safePos === 2 || safePos === chainLen - 1);
  let iupacMainLen = chainLen;
  let iupacBranchPos = Math.min(safePos, chainLen + 1 - safePos);
  let iupacBranchName = branchType === 'methyl' ? 'متیل' : branchType === 'ethyl' ? 'اتیل' : '';
  if (ethylExtends) {
    iupacMainLen = chainLen + 1;
    iupacBranchPos = 3;
    iupacBranchName = 'متیل';
  }
  const iupacName =
    branchType === 'none'
      ? CHAIN_NAMES[chainLen]
      : `${iupacBranchPos}-${iupacBranchName} ${CHAIN_NAMES[iupacMainLen]}`;

  const stateFa = totalC <= 4 ? 'گاز' : totalC <= 17 ? 'مایع' : 'جامد';
  const bpApprox = BP_ALKANE[Math.min(totalC, 10)] ?? 195;

  const selectedCut = FRACTIONS[cutIdx];

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'iupac', label: 'سازنده آلکان و نام آیوپاک' },
                { value: 'tower', label: 'برج تقطیر نفت خام' },
              ]}
            />
          </div>

          {mode === 'iupac' ? (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              {/* Main carbon chain zig-zag */}
              {Array.from({ length: chainLen }, (_, i) => {
                const startX = 230 - ((chainLen - 1) * 46) / 2;
                const x1 = startX + i * 46;
                const y1 = i % 2 === 0 ? 115 : 85;
                const x2 = startX + (i + 1) * 46;
                const y2 = (i + 1) % 2 === 0 ? 115 : 85;
                return (
                  <g key={i}>
                    {i < chainLen - 1 && (
                      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#0f172a" className="dark:stroke-slate-200" strokeWidth="3.5" />
                    )}
                    {/* Branch */}
                    {branchType !== 'none' && i + 1 === safePos && (
                      <g>
                        <line
                          x1={x1}
                          y1={y1}
                          x2={x1}
                          y2={y1 > 100 ? y1 + 42 : y1 - 42}
                          stroke={ethylExtends ? '#f43f5e' : '#0284c7'}
                          strokeWidth="3.5"
                        />
                        <circle
                          cx={x1}
                          cy={y1 > 100 ? y1 + 42 : y1 - 42}
                          r="12"
                          fill={ethylExtends ? '#f43f5e' : '#0284c7'}
                        />
                        <text
                          x={x1}
                          y={(y1 > 100 ? y1 + 42 : y1 - 42) + 4}
                          textAnchor="middle"
                          fontSize="9.5"
                          fontWeight="900"
                          fill="#ffffff"
                        >
                          {branchType === 'methyl' ? 'CH₃' : 'CH₂'}
                        </text>
                        {branchType === 'ethyl' && (
                          <g>
                            <line
                              x1={x1}
                              y1={y1 > 100 ? y1 + 54 : y1 - 54}
                              x2={x1 + 34}
                              y2={y1 > 100 ? y1 + 64 : y1 - 64}
                              stroke={ethylExtends ? '#f43f5e' : '#0284c7'}
                              strokeWidth="3"
                            />
                            <circle
                              cx={x1 + 34}
                              cy={y1 > 100 ? y1 + 64 : y1 - 64}
                              r="12"
                              fill={ethylExtends ? '#f43f5e' : '#0284c7'}
                            />
                            <text
                              x={x1 + 34}
                              y={(y1 > 100 ? y1 + 64 : y1 - 64) + 4}
                              textAnchor="middle"
                              fontSize="9.5"
                              fontWeight="900"
                              fill="#ffffff"
                            >
                              CH₃
                            </text>
                          </g>
                        )}
                      </g>
                    )}
                    {/* Carbon node */}
                    <circle cx={x1} cy={y1} r="14" fill="#0f172a" className="dark:fill-indigo-600" />
                    <text x={x1} y={y1 + 4} textAnchor="middle" fontSize="11" fontWeight="900" fill="#ffffff">
                      C{i + 1}
                    </text>
                  </g>
                );
              })}

              {/* Bottom info banner */}
              <rect x="24" y="180" width="412" height="36" rx="10" className="fill-white/90 dark:fill-slate-900" stroke={ethylExtends ? '#f43f5e' : '#cbd5e1'} strokeWidth="1.5" />
              <text x="230" y="203" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={ethylExtends ? '#e11d48' : '#0f172a'} className={ethylExtends ? '' : 'dark:fill-slate-100'}>
                {ethylExtends
                  ? `Chain extended! True longest chain = ${iupacMainLen} C → ${iupacName}`
                  : `Formula: C${totalC}H${totalH}  |  Boiling Point ≈ ${bpApprox}°C  |  Bonds = ${totalBonds}`}
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              {/* Tower silhouette */}
              <rect x="46" y="16" width="110" height="196" rx="18" className="fill-slate-100 dark:fill-slate-800" stroke="#475569" strokeWidth="2.5" />
              {FRACTIONS.map((f, i) => {
                const y = 24 + i * 26;
                const active = i === cutIdx;
                return (
                  <g key={f.id} onClick={() => setCutIdx(i)} className="cursor-pointer">
                    <rect
                      x="52"
                      y={y}
                      width="98"
                      height="22"
                      rx="5"
                      fill={f.color}
                      fillOpacity={active ? 0.95 : 0.45}
                      stroke={active ? '#0f172a' : 'none'}
                      strokeWidth="2"
                    />
                    <text x="101" y={y + 14.5} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0f172a">
                      {f.range} ({f.temp})
                    </text>
                    {active && (
                      <line x1="154" y1={y + 11} x2="205" y2={y + 11} stroke={f.color} strokeWidth="3" />
                    )}
                  </g>
                );
              })}
              {/* Temperature gradient bar */}
              <text x="22" y="34" textAnchor="middle" fontSize="9" fontWeight="800" fill="#0284c7">Cool</text>
              <line x1="22" y1="42" x2="22" y2="188" stroke="#f97316" strokeWidth="3" />
              <text x="22" y="205" textAnchor="middle" fontSize="9" fontWeight="800" fill="#ea580c">370°C</text>

              {/* Details panel */}
              <rect x="208" y="32" width="232" height="160" rx="14" className="fill-white dark:fill-slate-900" stroke={selectedCut.color} strokeWidth="2.5" />
              <text x="324" y="64" textAnchor="middle" fontSize="14" fontWeight="900" className="fill-slate-900 dark:fill-white">
                {selectedCut.name}
              </text>
              <text x="324" y="92" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0284c7">
                Carbons: {selectedCut.range}
              </text>
              <text x="324" y="116" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#ea580c">
                Boiling Range: {selectedCut.temp}
              </text>
              <text x="324" y="146" textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">
                Top → Higher Volatility, Lower BP
              </text>
              <text x="324" y="168" textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">
                Bottom → Higher Viscosity & Mass
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        mode === 'iupac' ? (
          <div className="space-y-4">
            <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              طراحی ساختار آلکان و آزمون قوانین آیوپاک
            </div>
            <SliderControl
              label="طول زنجیر افقی"
              symbol="n_{\text{chain}}"
              value={chainLen}
              min={4}
              max={8}
              step={1}
              unit="کربن"
              accentClass="text-cyan-600 dark:text-cyan-400"
              onChange={(v) => {
                setChainLen(v);
                if (branchPos >= v) setBranchPos(v - 1);
              }}
            />
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300">نوع شاخه فرعی (آلکیل):</div>
              <SegmentedButtons
                value={branchType}
                onChange={(v) => setBranchType(v as 'none' | 'methyl' | 'ethyl')}
                options={[
                  { value: 'none', label: 'بدون شاخه' },
                  { value: 'methyl', label: 'متیل (-CH₃)' },
                  { value: 'ethyl', label: 'اتیل (-C₂H₅)' },
                ]}
              />
            </div>
            {branchType !== 'none' && (
              <SliderControl
                label="محل اتصال شاخه روی زنجیر"
                symbol="\text{pos}"
                value={safePos}
                min={2}
                max={chainLen - 1}
                step={1}
                displayValue={`کربن شماره ${safePos}`}
                accentClass="text-indigo-600 dark:text-indigo-400"
                onChange={setBranchPos}
              />
            )}
            <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 p-3 text-xs leading-6">
              <span className="font-extrabold text-indigo-700 dark:text-indigo-300">نام درست آیوپاک: </span>
              <span className="font-black text-slate-900 dark:text-white">{iupacName}</span>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              انتخاب برش نفتی در برج تقطیر جزء‌به‌جزء
            </div>
            <SliderControl
              label="ارتفاع سینی در برج (بالا تا پایین)"
              symbol="T"
              value={cutIdx}
              min={0}
              max={FRACTIONS.length - 1}
              step={1}
              displayValue={selectedCut.name}
              accentClass="text-amber-600 dark:text-amber-400"
              onChange={setCutIdx}
            />
            <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
              <div className="font-extrabold text-amber-800 dark:text-amber-300">کاربرد اصلی {selectedCut.name}:</div>
              <div>{selectedCut.use}</div>
            </div>
          </div>
        )
      }
      metrics={
        <>
          <MetricCard label="فرمول مولکولی" value={`C${totalC}H${totalH}`} sublabel={`حالت در ۲۲°C: ${stateFa}`} color="cyan" />
          <MetricCard label="جرم مولی آلکان" value={`${molarMass}`} unit="g/mol" sublabel="M = 14n + 2" color="indigo" />
          <MetricCard label="مجموع پیوندهای اشتراکی" value={`${totalBonds}`} sublabel={`${totalC - 1} تا C–C و ${totalH} تا C–H`} color="emerald" />
          <MetricCard label="نام آیوپاک صحیح" value={iupacName} sublabel={ethylExtends ? 'شاخه ۲-اتیل زنجیر را بلندتر کرد!' : 'مطابق قواعد آیوپاک'} color={ethylExtends ? 'rose' : 'amber'} />
        </>
      }
      formula={
        <LiveFormulaCard
          title="فرمول عمومی آلکان‌ها و شمار پیوندها"
          formulaTex="\text{C}_n\text{H}_{2n+2}, \qquad M = 14n + 2, \qquad N_{\text{پیوند}} = 3n + 1"
          substitutedTex={`\\text{C}_{${totalC}}\\text{H}_{${totalH}}: \\quad M = 14(${totalC}) + 2 = ${molarMass}\\;\\text{g/mol}, \\quad N_{\\text{پیوند}} = 3(${totalC})+1 = ${totalBonds}`}
          symbols={[
            { symbol: 'n', meaning: 'شمار کل اتم‌های کربن در آلکان', unit: 'عدد' },
            { symbol: 'M', meaning: 'جرم مولی آلکان', unit: 'g/mol' },
            { symbol: 'N_{\\text{پیوند}}', meaning: 'کل پیوندهای اشتراکی یگانه ($n-1$ تا $\\text{C}-\\text{C}$ و $2n+2$ تا $\\text{C}-\\text{H}$)', unit: 'پیوند' },
          ]}
          insight="هرگز نمی‌توان روی کربن شماره ۲ یک آلکان، شاخه **اتیل** گذاشت؛ زیرا شاخه اتیل طول زنجیر اصلی را یک کربن افزایش می‌دهد (مثلاً «۲-اتیل پنتان» در واقع **۳-متیل هگزان** است — خود را بیازمایید صفحه ۴۰)."
        />
      }
    />
  );
};

/* =========================================================
   LAB 1-6: Alkenes, Alkynes & Addition Reactions Lab
   ========================================================= */
export const Lab1_6: React.FC = () => {
  const [family, setFamily] = useState<'alkene' | 'alkyne'>('alkene');
  const [nC, setNC] = useState(2);
  const [reagent, setReagent] = useState<'br2' | 'h2' | 'h2o'>('br2');
  const [molIn, setMolIn] = useState(1.0);

  const nH = family === 'alkene' ? 2 * nC : 2 * nC - 2;
  const M_hc = 12 * nC + nH;
  const stoichMult = reagent === 'h2o' ? 1 : family === 'alkene' ? 1 : 2;
  const molesReagent = molIn * stoichMult;
  const massReagent =
    reagent === 'br2' ? molesReagent * 160 : reagent === 'h2' ? molesReagent * 2 : molesReagent * 18;
  const massHc = molIn * M_hc;
  const massProduct = massHc + massReagent;
  const chMassRatio = (12 * nC) / nH;

  const namesAlkene = ['', '', 'اتن', 'پروپن', '۱-بوتن', '۱-پنتن', '۱-هگزن'];
  const namesAlkyne = ['', '', 'اتین', 'پروپین', '۱-بوتین', '۱-پنتین', '۱-هگزین'];
  const hcName = family === 'alkene' ? namesAlkene[nC] : namesAlkyne[nC];

  const rxnTex =
    reagent === 'br2'
      ? `\\text{C}_{${nC}}\\text{H}_{${nH}} + ${stoichMult === 1 ? '' : '2'}\\text{Br}_2 \\rightarrow \\text{C}_{${nC}}\\text{H}_{${nH}}\\text{Br}_{${2 * stoichMult}}`
      : reagent === 'h2'
      ? `\\text{C}_{${nC}}\\text{H}_{${nH}} + ${stoichMult === 1 ? '' : '2'}\\text{H}_2 \\xrightarrow{\\text{Ni}} \\text{C}_{${nC}}\\text{H}_{${2 * nC + 2}}`
      : `\\text{CH}_2=\\text{CH}_2 + \\text{H}_2\\text{O} \\xrightarrow{\\text{H}_2\\text{SO}_4} \\text{CH}_3\\text{CH}_2\\text{OH}`;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-rose-50/30 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex flex-wrap justify-center gap-2">
            <SegmentedButtons
              value={family}
              onChange={(v) => {
                setFamily(v as 'alkene' | 'alkyne');
                if (v === 'alkyne' && reagent === 'h2o') setReagent('br2');
              }}
              options={[
                { value: 'alkene', label: 'آلکن (C=C)' },
                { value: 'alkyne', label: 'آلکین (C≡C)' },
              ]}
            />
            <SegmentedButtons
              value={reagent}
              onChange={(v) => setReagent(v as 'br2' | 'h2' | 'h2o')}
              options={
                family === 'alkene'
                  ? [
                      { value: 'br2', label: 'آزمون آب برم (Br₂)' },
                      { value: 'h2', label: 'هیدروژن‌دار (+H₂/Ni)' },
                      { value: 'h2o', label: 'تهیه الکل (+H₂O)' },
                    ]
                  : [
                      { value: 'br2', label: 'آزمون آب برم (2Br₂)' },
                      { value: 'h2', label: 'هیدروژن‌دار (+2H₂/Ni)' },
                    ]
              }
            />
          </div>

          <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
            {/* Reactant unsaturated bond diagram */}
            <rect x="18" y="34" width="166" height="128" rx="14" className="fill-white dark:fill-slate-900" stroke="#64748b" strokeWidth="1.5" />
            <text x="101" y="56" textAnchor="middle" fontSize="11.5" fontWeight="900" className="fill-slate-800 dark:fill-slate-100">
              Unsaturated: C{nC}H{nH}
            </text>
            {/* Multiple bond */}
            <circle cx="65" cy="102" r="15" fill="#0f172a" className="dark:fill-indigo-600" />
            <text x="65" y="106" textAnchor="middle" fontSize="12" fontWeight="900" fill="#ffffff">C</text>
            <circle cx="137" cy="102" r="15" fill="#0f172a" className="dark:fill-indigo-600" />
            <text x="137" y="106" textAnchor="middle" fontSize="12" fontWeight="900" fill="#ffffff">C</text>
            <line x1="80" y1="97" x2="122" y2="97" stroke="#e11d48" strokeWidth="3.2" />
            <line x1="80" y1="107" x2="122" y2="107" stroke="#e11d48" strokeWidth="3.2" />
            {family === 'alkyne' && <line x1="80" y1="102" x2="122" y2="102" stroke="#f59e0b" strokeWidth="2.8" />}
            <text x="101" y="144" textAnchor="middle" fontSize="10" fontWeight="700" fill="#e11d48">
              {family === 'alkene' ? '1 Double Bond (breaks 1)' : '1 Triple Bond (breaks 2)'}
            </text>

            {/* Arrow + Reagent */}
            <line x1="194" y1="98" x2="256" y2="98" stroke="#10b981" strokeWidth="3.5" />
            <polygon points="264,98 252,91 252,105" fill="#10b981" />
            <text x="226" y="84" textAnchor="middle" fontSize="11.5" fontWeight="900" fill={reagent === 'br2' ? '#b91c1c' : '#0284c7'}>
              + {stoichMult > 1 ? `${stoichMult} ` : ''}
              {reagent === 'br2' ? 'Br₂ (red)' : reagent === 'h2' ? 'H₂ (Ni)' : 'H₂O (H₂SO₄)'}
            </text>

            {/* Product saturated diagram */}
            <rect x="274" y="34" width="168" height="128" rx="14" className="fill-emerald-50/70 dark:fill-emerald-950/30" stroke="#10b981" strokeWidth="2" />
            <text x="358" y="56" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#059669">
              Saturated Product
            </text>
            <circle cx="322" cy="102" r="15" fill="#059669" />
            <text x="322" y="106" textAnchor="middle" fontSize="12" fontWeight="900" fill="#ffffff">C</text>
            <circle cx="394" cy="102" r="15" fill="#059669" />
            <text x="394" y="106" textAnchor="middle" fontSize="12" fontWeight="900" fill="#ffffff">C</text>
            <line x1="337" y1="102" x2="379" y2="102" stroke="#059669" strokeWidth="3.5" />
            {/* Added groups */}
            <line x1="322" y1="87" x2="322" y2="68" stroke="#0284c7" strokeWidth="2.5" />
            <line x1="394" y1="87" x2="394" y2="68" stroke="#0284c7" strokeWidth="2.5" />
            <text x="322" y="65" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0284c7">
              {reagent === 'br2' ? 'Br' : 'H'}
            </text>
            <text x="394" y="65" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0284c7">
              {reagent === 'br2' ? 'Br' : reagent === 'h2' ? 'H' : 'OH'}
            </text>
            {family === 'alkyne' && (
              <g>
                <line x1="322" y1="117" x2="322" y2="134" stroke="#0284c7" strokeWidth="2.5" />
                <line x1="394" y1="117" x2="394" y2="134" stroke="#0284c7" strokeWidth="2.5" />
                <text x="322" y="146" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0284c7">
                  {reagent === 'br2' ? 'Br' : 'H'}
                </text>
                <text x="394" y="146" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0284c7">
                  {reagent === 'br2' ? 'Br' : 'H'}
                </text>
              </g>
            )}

            {/* Bromine color indicator bar */}
            <rect x="18" y="176" width="424" height="32" rx="10" className="fill-white/90 dark:fill-slate-900" stroke="#cbd5e1" strokeWidth="1" />
            <text x="230" y="196" textAnchor="middle" fontSize="11" fontWeight="800" fill={reagent === 'br2' ? '#059669' : '#4f46e5'}>
              {reagent === 'br2'
                ? `Red Bromine solution turns COLORLESS! (${molesReagent.toFixed(1)} mol Br₂ = ${massReagent.toFixed(1)} g added)`
                : reagent === 'h2'
                ? `Catalytic Hydrogenation (Ni): ${molesReagent.toFixed(1)} mol H₂ (${(molesReagent * 22.4).toFixed(1)} L STP) → Alkane`
                : `Industrial Hydration (H₂SO₄): Ethene + Water → Ethanol (C₂H₅OH)`}
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
            تنظیم هیدروکربن سیرنشده ({hcName})
          </div>
          <SliderControl
            label="شمار اتم‌های کربن"
            symbol="n"
            value={nC}
            min={2}
            max={6}
            step={1}
            displayValue={`${nC} کربن (${hcName})`}
            accentClass="text-rose-600 dark:text-rose-400"
            onChange={setNC}
          />
          <SliderControl
            label="مقدار مولی هیدروکربن"
            symbol="n_{\text{HC}}"
            value={molIn}
            min={0.5}
            max={4.0}
            step={0.5}
            unit="mol"
            accentClass="text-indigo-600 dark:text-indigo-400"
            onChange={setMolIn}
          />
        </div>
      }
      metrics={
        <>
          <MetricCard label="جرم هیدروکربن" value={massHc.toFixed(1)} unit="g" sublabel={`M = ${M_hc} g/mol`} color="indigo" />
          <MetricCard label="جرم واکنش‌دهنده افزایشی" value={massReagent.toFixed(1)} unit="g" sublabel={`${molesReagent.toFixed(1)} mol`} color="rose" />
          <MetricCard label="جرم کل فراورده سیرشده" value={massProduct.toFixed(1)} unit="g" sublabel="بدون فراورده جانبی" color="emerald" />
          <MetricCard label="نسبت جرمی C به H" value={chMassRatio.toFixed(2)} sublabel={family === 'alkene' ? 'ثابت و همیشه برابر ۶!' : 'بیشتر از ۶'} color="amber" />
        </>
      }
      formula={
        <LiveFormulaCard
          title="معادله واکنش افزایشی زنده"
          formulaTex={rxnTex}
          substitutedTex={`${massHc.toFixed(1)}\\;\\text{g} + ${massReagent.toFixed(1)}\\;\\text{g} \\longrightarrow ${massProduct.toFixed(1)}\\;\\text{g}`}
          symbols={[
            { symbol: 'n', meaning: 'شمار اتم‌های کربن در هیدروکربن سیرنشده ($n \\ge 2$)', unit: 'عدد' },
            { symbol: '\\text{Br}_2', meaning: 'محلول قرمزرنگ برم؛ در واکنش با آلکن/آلکین بی‌رنگ می‌شود', unit: '160 g/mol' },
            { symbol: '\\text{Ni}', meaning: 'کاتالیزگر فلزی برای هیدروژن‌دار کردن آلکن و آلکین', unit: 'کاتالیزگر' },
          ]}
          insight="هر مول آلکن برای سیرشدن به ۱ مول $\text{Br}_2$ (یا $\text{H}_2$) و هر مول آلکین به ۲ مول نیاز دارد. همچنین نسبت جرمی کربن به هیدروژن در تمام آلکن‌ها دقیقاً برابر $6$ است!"
        />
      }
    />
  );
};

/* =========================================================
   LAB 1-7: Cyclic & Aromatic Ring Explorer
   ========================================================= */
const RING_DATA = {
  cyclohexane: {
    name: 'سیکلوهگزان',
    formulaTex: '\\text{C}_6\\text{H}_{12}',
    c: 6,
    h: 12,
    doubleBonds: 0,
    ccBonds: 6,
    saturated: true,
    aromatic: false,
    br2Test: 'واکنش نمی‌دهد (قرمز می‌ماند)',
    desc: 'هیدروکربن حلقوی سیرشده؛ ایزومر ۱-هگزن است ولی همه پیوندهایش یگانه هستند.',
  },
  benzene: {
    name: 'بنزن',
    formulaTex: '\\text{C}_6\\text{H}_6',
    c: 6,
    h: 6,
    doubleBonds: 3,
    ccBonds: 6,
    saturated: false,
    aromatic: true,
    br2Test: 'حلقه آروماتیک پایدار دارد',
    desc: 'سرگروه خانواده آروماتیک‌ها؛ هر کربن فقط به یک هیدروژن متصل است و فرمول تجربی CH (مانند اتین) دارد.',
  },
  naphthalene: {
    name: 'نفتالن',
    formulaTex: '\\text{C}_{10}\\text{H}_8',
    c: 10,
    h: 8,
    doubleBonds: 5,
    ccBonds: 11,
    saturated: false,
    aromatic: true,
    br2Test: 'آروماتیک دوحلقه‌ای (ضدبید)',
    desc: 'از چسبیدن دو حلقه بنزنی تشکیل شده؛ ۲ کربن مشترک وسط بدون هیدروژن و ۸ کربن پیرامونی هر کدام با یک H.',
  },
  hexene: {
    name: '۱-هگزن (مقایسه با سیکلوهگزان)',
    formulaTex: '\\text{C}_6\\text{H}_{12}',
    c: 6,
    h: 12,
    doubleBonds: 1,
    ccBonds: 5,
    saturated: false,
    aromatic: false,
    br2Test: 'محلول برم را بی‌رنگ می‌کند!',
    desc: 'آلکن راست‌زنجیر هم‌فرمول (ایزومر) با سیکلوهگزان، اما سیرنشده است و با Br₂ واکنش افزایشی می‌دهد.',
  },
} as const;

type RingKey = keyof typeof RING_DATA;

export const Lab1_7: React.FC = () => {
  const [mol, setMol] = useState<RingKey>('benzene');
  const d = RING_DATA[mol];
  const M = 12 * d.c + d.h;
  const bondPairs = (4 * d.c + d.h) / 2;
  const cMassPct = ((12 * d.c) / M) * 100;

  // Regular hexagon helper
  const hexPts = (cx: number, cy: number, r: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const ang = (Math.PI / 3) * i - Math.PI / 6;
      return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)];
    });

  const p1 = hexPts(mol === 'naphthalene' ? 175 : 230, 108, 52);
  const p2 = hexPts(265, 108, 52);

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mol}
              onChange={(v) => setMol(v as RingKey)}
              options={[
                { value: 'cyclohexane', label: 'سیکلوهگزان' },
                { value: 'benzene', label: 'بنزن' },
                { value: 'naphthalene', label: 'نفتالن' },
                { value: 'hexene', label: '۱-هگزن (ایزومر)' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
            {mol === 'hexene' ? (
              <g>
                {[0, 1, 2, 3, 4, 5].map((i) => {
                  const x1 = 90 + i * 56;
                  const y1 = i % 2 === 0 ? 124 : 88;
                  const x2 = 90 + (i + 1) * 56;
                  const y2 = (i + 1) % 2 === 0 ? 124 : 88;
                  return (
                    <g key={i}>
                      {i < 5 && (
                        <>
                          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={i === 0 ? '#e11d48' : '#0f172a'} className={i === 0 ? '' : 'dark:stroke-slate-200'} strokeWidth="3.5" />
                          {i === 0 && <line x1={x1 + 3} y1={y1 - 8} x2={x2 + 3} y2={y2 - 8} stroke="#e11d48" strokeWidth="3" />}
                        </>
                      )}
                      <circle cx={x1} cy={y1} r="13" fill={i <= 1 ? '#e11d48' : '#0f172a'} className={i <= 1 ? '' : 'dark:fill-indigo-600'} />
                      <text x={x1} y={y1 + 4} textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#ffffff">C{i + 1}</text>
                    </g>
                  );
                })}
                <text x="230" y="40" textAnchor="middle" fontSize="12" fontWeight="900" fill="#e11d48">
                  1-Hexene (CH₂=CH-CH₂-CH₂-CH₂-CH₃) — Open Chain, Unsaturated
                </text>
              </g>
            ) : (
              <g>
                {/* Ring 1 */}
                <polygon
                  points={p1.map((pt) => pt.join(',')).join(' ')}
                  fill={d.aromatic ? '#8b5cf6' : '#06b6d4'}
                  fillOpacity="0.12"
                  stroke="#0f172a"
                  className="dark:stroke-slate-200"
                  strokeWidth="3"
                />
                {mol === 'benzene' && (
                  <circle cx="230" cy="108" r="32" fill="none" stroke="#7c3aed" strokeWidth="3" strokeDasharray="8 5" />
                )}
                {mol === 'naphthalene' && (
                  <>
                    <polygon
                      points={p2.map((pt) => pt.join(',')).join(' ')}
                      fill="#8b5cf6"
                      fillOpacity="0.12"
                      stroke="#0f172a"
                      className="dark:stroke-slate-200"
                      strokeWidth="3"
                    />
                    <circle cx="175" cy="108" r="30" fill="none" stroke="#7c3aed" strokeWidth="2.6" strokeDasharray="7 5" />
                    <circle cx="265" cy="108" r="30" fill="none" stroke="#7c3aed" strokeWidth="2.6" strokeDasharray="7 5" />
                    {/* Highlight 2 shared carbons */}
                    <circle cx="220" cy="82" r="9" fill="#f43f5e" />
                    <circle cx="220" cy="134" r="9" fill="#f43f5e" />
                    <text x="220" y="34" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#e11d48">
                      Red dots = 2 shared carbons (0 H atoms!)
                    </text>
                  </>
                )}
                {p1.map((pt, i) => (
                  <circle
                    key={`p1-${i}`}
                    cx={pt[0]}
                    cy={pt[1]}
                    r={mol === 'naphthalene' && (i === 0 || i === 1) ? 0 : 7}
                    fill={d.aromatic ? '#7c3aed' : '#0284c7'}
                  />
                ))}
                {mol === 'naphthalene' &&
                  p2.map((pt, i) => (
                    <circle
                      key={`p2-${i}`}
                      cx={pt[0]}
                      cy={pt[1]}
                      r={i === 3 || i === 4 ? 0 : 7}
                      fill="#7c3aed"
                    />
                  ))}
              </g>
            )}

            <rect x="28" y="176" width="404" height="32" rx="10" className="fill-white/90 dark:fill-slate-900" stroke="#cbd5e1" strokeWidth="1" />
            <text x="230" y="196" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-800 dark:fill-slate-100">
              C{d.c}H{d.h}  |  Double Bonds: {d.doubleBonds}  |  Bonding e⁻ Pairs: {bondPairs}  |  %C = {cMassPct.toFixed(1)}%
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{d.name}</div>
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3.5 text-xs leading-6 text-slate-700 dark:text-slate-200">
            {d.desc}
          </div>
          <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-3 text-xs leading-6">
            <span className="font-extrabold text-amber-800 dark:text-amber-300">رفتار با محلول برم: </span>
            <span className="text-slate-700 dark:text-slate-200">{d.br2Test}</span>
          </div>
        </div>
      }
      metrics={
        <>
          <MetricCard label="جرم مولی" value={`${M}`} unit="g/mol" sublabel={`C=${d.c}، H=${d.h}`} color="indigo" />
          <MetricCard label="جفت‌الکترون پیوندی" value={`${bondPairs}`} sublabel="(4x + y) / 2" color="violet" />
          <MetricCard label="درصد جرمی کربن" value={`${cMassPct.toFixed(1)}%`} sublabel={`سیرشده: ${d.saturated ? 'بله' : 'خیر'}`} color="cyan" />
          <MetricCard label="شمار پیوند دوگانه" value={`${d.doubleBonds}`} sublabel={d.aromatic ? 'آروماتیک (حلقوی پایدار)' : 'غیرآروماتیک'} color={d.aromatic ? 'amber' : 'emerald'} />
        </>
      }
      formula={
        <LiveFormulaCard
          title="فرمول سریع شمار جفت‌الکترون پیوندی هیدروکربن‌ها"
          formulaTex="N_{\text{جفت پیوندی}} = \frac{4x + y}{2}, \qquad \% \text{C} = \frac{12x}{12x + y} \times 100"
          substitutedTex={`${d.formulaTex}: \\quad N = \\frac{4(${d.c}) + ${d.h}}{2} = ${bondPairs}, \\qquad \\%\\text{C} = \\frac{${12 * d.c}}{${M}} \\times 100 = ${cMassPct.toFixed(1)}\\%`}
          symbols={[
            { symbol: 'x', meaning: 'تعداد اتم‌های کربن در مولکول', unit: 'عدد' },
            { symbol: 'y', meaning: 'تعداد اتم‌های هیدروژن در مولکول', unit: 'عدد' },
            { symbol: 'N_{\\text{جفت پیوندی}}', meaning: 'تعداد کل خطوط پیوند (هر پیوند دوگانه ۲ خط محسوب می‌شود)', unit: 'جفت‌الکترون' },
          ]}
          insight="سیکلوهگزان ($\text{C}_6\text{H}_{12}$) و ۱-هگزن ایزومرند اما سیکلوهگزان سیرشده است. در نفتالن ($\text{C}_{10}\text{H}_8$) دو کربن مشترک بین دو حلقه هیچ اتم هیدروژنی ندارند."
        />
      }
    />
  );
};
