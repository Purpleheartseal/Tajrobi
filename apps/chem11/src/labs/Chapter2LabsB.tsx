import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
} from '../components/LabUI';

/* =========================================================
   LAB 2-4: Interactive Hess's Law Step Combiner
   ========================================================= */
interface HessStepDef {
  label: string;
  fwdEq: string;
  revEq: string;
  baseDH: number;
  targetMult: number; // signed multiplier needed for target!
}

interface HessPuzzle {
  id: string;
  title: string;
  targetTex: string;
  targetDH: number;
  steps: HessStepDef[];
}

const HESS_PUZZLES: HessPuzzle[] = [
  {
    id: 'ch4',
    title: 'تولید متان (مثال صفحه ۷۵)',
    targetTex: '\\text{C}(s,\\text{گرافیت}) + 2\\text{H}_2(g) \\rightarrow \\text{CH}_4(g)',
    targetDH: -75.5,
    steps: [
      { label: 'معادله ۱ (سوختن گرافیت)', fwdEq: 'C + O₂ → CO₂', revEq: 'CO₂ → C + O₂', baseDH: -393.5, targetMult: 1 },
      { label: 'معادله ۲ (سوختن H₂)', fwdEq: 'H₂ + ½O₂ → H₂O(l)', revEq: 'H₂O(l) → H₂ + ½O₂', baseDH: -286, targetMult: 2 },
      { label: 'معادله ۳ (سوختن متان)', fwdEq: 'CH₄ + 2O₂ → CO₂ + 2H₂O', revEq: 'CO₂ + 2H₂O → CH₄ + 2O₂', baseDH: -890, targetMult: -1 },
    ],
  },
  {
    id: 'cat',
    title: 'مبدل کاتالیستی (صفحه ۷۶)',
    targetTex: '2\\text{CO}(g) + 2\\text{NO}(g) \\rightarrow 2\\text{CO}_2(g) + \\text{N}_2(g)',
    targetDH: -747,
    steps: [
      { label: 'معادله ۱ (اکسایش CO)', fwdEq: 'CO + ½O₂ → CO₂', revEq: 'CO₂ → CO + ½O₂', baseDH: -283, targetMult: 2 },
      { label: 'معادله ۲ (تشکیل NO)', fwdEq: 'N₂ + O₂ → 2NO', revEq: '2NO → N₂ + O₂', baseDH: 181, targetMult: -1 },
    ],
  },
  {
    id: 'h2o2',
    title: 'تولید H₂O₂ (صفحه ۷۶)',
    targetTex: '\\text{H}_2(g) + \\text{O}_2(g) \\rightarrow \\text{H}_2\\text{O}_2(l)',
    targetDH: -188,
    steps: [
      { label: 'معادله ۱ (تشکیل آب)', fwdEq: 'H₂ + ½O₂ → H₂O(l)', revEq: 'H₂O(l) → H₂ + ½O₂', baseDH: -286, targetMult: 1 },
      { label: 'معادله ۲ (تجزیه H₂O₂)', fwdEq: '2H₂O₂ → 2H₂O + O₂', revEq: '2H₂O + O₂ → 2H₂O₂', baseDH: -196, targetMult: -0.5 },
    ],
  },
];

export const Lab2_4: React.FC = () => {
  const [puzIdx, setPuzIdx] = useState(0);
  const puzzle = HESS_PUZZLES[puzIdx];

  const [mults, setMults] = useState<number[]>([1, 2, -1]);

  const selectPuzzle = (idx: number) => {
    setPuzIdx(idx);
    const p = HESS_PUZZLES[idx];
    setMults(p.steps.map((s) => s.targetMult));
  };

  const updateStep = (i: number, newMult: number) => {
    setMults((prev) => {
      const next = [...prev];
      next[i] = newMult;
      return next;
    });
  };

  const activeMults = puzzle.steps.map((_, i) => mults[i] ?? 1);
  const sumDH = puzzle.steps.reduce((acc, s, i) => acc + s.baseDH * activeMults[i], 0);
  const isMatched = puzzle.steps.every((s, i) => Math.abs(activeMults[i] - s.targetMult) < 1e-6);

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex flex-wrap justify-center gap-1.5">
            {HESS_PUZZLES.map((p, i) => (
              <button
                key={p.id}
                type="button"
                onClick={() => selectPuzzle(i)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                  puzIdx === i
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                {p.title}
              </button>
            ))}
          </div>

          <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
            <text x="230" y="20" textAnchor="middle" fontSize="11" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
              Hess&apos;s Law Step Stack — Flip or Multiply each equation!
            </text>

            {puzzle.steps.map((step, i) => {
              const m = activeMults[i];
              const flipped = m < 0;
              const absM = Math.abs(m);
              const stepDH = step.baseDH * m;
              const ok = Math.abs(m - step.targetMult) < 1e-6;
              const y = 34 + i * 44;
              return (
                <g key={step.label}>
                  <rect
                    x="18"
                    y={y}
                    width="424"
                    height="36"
                    rx="9"
                    className={ok ? 'fill-emerald-50 dark:fill-emerald-950/50' : 'fill-amber-50/80 dark:fill-amber-950/30'}
                    stroke={ok ? '#10b981' : '#f59e0b'}
                    strokeWidth="1.6"
                  />
                  <text x="30" y={y + 22} fontSize="11" fontWeight="900" fill={flipped ? '#e11d48' : '#0284c7'}>
                    {absM === 0.5 ? '½×' : `${absM}×`} {flipped ? '[REV]' : '[FWD]'}
                  </text>
                  <text x="112" y={y + 22} fontSize="11" fontWeight="800" className="fill-slate-800 dark:fill-slate-100">
                    {flipped ? step.revEq : step.fwdEq}
                  </text>
                  <text x="430" y={y + 22} textAnchor="end" fontSize="11.5" fontWeight="900" fill={stepDH < 0 ? '#059669' : '#2563eb'}>
                    {stepDH > 0 ? `+${stepDH.toFixed(1)}` : stepDH.toFixed(1)} kJ
                  </text>
                </g>
              );
            })}

            {/* Divider & sum result */}
            <line x1="18" y1="170" x2="442" y2="170" stroke="#475569" strokeWidth="2.2" />
            <rect
              x="18"
              y="178"
              width="424"
              height="38"
              rx="10"
              fill={isMatched ? '#10b981' : '#f43f5e'}
              fillOpacity="0.16"
              stroke={isMatched ? '#10b981' : '#f43f5e'}
              strokeWidth="2"
            />
            <text x="32" y="201" fontSize="11.5" fontWeight="900" fill={isMatched ? '#047857' : '#be123c'}>
              {isMatched ? '✓ Target Equation Matched!' : '✗ Adjust multipliers/flip to match target!'}
            </text>
            <text x="430" y="201" textAnchor="end" fontSize="13" fontWeight="900" fill={isMatched ? '#047857' : '#be123c'}>
              ΣΔH = {sumDH > 0 ? `+${sumDH.toFixed(1)}` : sumDH.toFixed(1)} kJ
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-3.5">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
            تنظیم ضریب و جهت هر معادله کمکی:
          </div>
          {puzzle.steps.map((s, i) => {
            const m = activeMults[i];
            const sign = m < 0 ? -1 : 1;
            const mag = Math.abs(m);
            return (
              <div key={s.label} className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="text-slate-800 dark:text-slate-100">{s.label}</span>
                  <span dir="ltr" className="font-mono text-indigo-600 dark:text-indigo-400">
                    ΔH₀ = {s.baseDH > 0 ? `+${s.baseDH}` : s.baseDH} kJ
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => updateStep(i, -m)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer border ${
                      sign < 0
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    {sign < 0 ? 'وارونه شده (×-1)' : 'جهت مستقیم'}
                  </button>
                  <div className="flex items-center gap-1" dir="ltr">
                    {[0.5, 1, 2].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => updateStep(i, sign * val)}
                        className={`px-2 py-1 rounded-lg text-xs font-bold cursor-pointer border ${
                          mag === val
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        ×{val}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
          {!isMatched && (
            <button
              type="button"
              onClick={() => setMults(puzzle.steps.map((s) => s.targetMult))}
              className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer"
            >
              تنظیم خودکار روی پاسخ صحیح هس
            </button>
          )}
        </div>
      }
      metrics={
        <>
          <MetricCard label="جمع جبری فعلی" value={sumDH > 0 ? `+${sumDH.toFixed(1)}` : sumDH.toFixed(1)} unit="kJ" sublabel="Σ (kᵢ · ΔHᵢ)" color={isMatched ? 'emerald' : 'rose'} />
          <MetricCard label="ΔH دقیق هدف" value={puzzle.targetDH > 0 ? `+${puzzle.targetDH}` : `${puzzle.targetDH}`} unit="kJ" sublabel="مطابق کتاب درسی" color="indigo" />
          <MetricCard label="وضعیت تطابق" value={isMatched ? 'کامل ✓' : 'ناهمخوان'} sublabel={isMatched ? 'همه گونه‌های میانی حذف شدند' : 'ضریب‌ها را اصلاح کنید'} color={isMatched ? 'emerald' : 'amber'} />
          <MetricCard label="نوع واکنش هدف" value={puzzle.targetDH < 0 ? 'گرماده' : 'گرماگیر'} sublabel="مستقل از مسیر" color="cyan" />
        </>
      }
      formula={
        <LiveFormulaCard
          title="جمع‌پذیری گرمای واکنش‌ها (قانون هس)"
          formulaTex={`\\text{هدف: } ${puzzle.targetTex}`}
          substitutedTex={`\\Delta H = ${puzzle.steps
            .map((s, i) => `(${activeMults[i]})(${s.baseDH})`)
            .join(' + ')} = ${sumDH > 0 ? `+${sumDH.toFixed(1)}` : sumDH.toFixed(1)}\\;\\text{kJ}`}
          symbols={[
            { symbol: 'k_i', meaning: 'ضریب اعمالی هر معادله (منفی یعنی معادله وارونه شده)', unit: 'عدد' },
            { symbol: '\\Delta H_i', meaning: 'آنتالپی اولیه معادله کمکی $i$ام', unit: 'kJ' },
            { symbol: '\\Delta H', meaning: 'تغییر آنتالپی واکنش هدف (مستقل از مسیر)', unit: 'kJ' },
          ]}
          insight="در قانون هس، اگر معادله‌ای وارونه شود علامت $\Delta H$ قرینه، و اگر در عددی ضرب یا تقسیم شود، $\Delta H$ نیز در همان عدد ضرب یا تقسیم می‌شود."
        />
      }
    />
  );
};

/* =========================================================
   LAB 2-5: Kinetics Factors & Surface Area Cube Slicer
   ========================================================= */
export const Lab2_5: React.FC = () => {
  const [mode, setMode] = useState<'curve' | 'cube'>('curve');

  // Mode 1: Kinetics curve
  const [temp, setTemp] = useState(25);
  const [conc, setConc] = useState(1.0);
  const [powder, setPowder] = useState(false);
  const [additive, setAdditive] = useState<'none' | 'catalyst' | 'inhibitor'>('none');

  // Mode 2: Cube slicer (a = 2 cm, V = 8 cm³, A₀ = 24 cm²)
  const [kDiv, setKDiv] = useState(2);

  // Compute kinetic rate factor relative to baseline (T=25, C=1, strip, none)
  const kBase = 0.045;
  const fTemp = Math.pow(2, (temp - 25) / 15);
  const fConc = conc;
  const fSurf = powder ? 1.9 : 1.0;
  const fAdd = additive === 'catalyst' ? 1.8 : additive === 'inhibitor' ? 0.45 : 1.0;
  const kMod = kBase * fTemp * fConc * fSurf * fAdd;
  const relSpeed = kMod / kBase;

  const nMax = 1.0; // same limiting reactant amount!
  const ptsBase = Array.from({ length: 61 }, (_, i) => {
    const t = i * 2;
    const n = nMax * (1 - Math.exp(-kBase * t));
    return `${(48 + (t / 120) * 380).toFixed(1)},${(190 - (n / 1.15) * 155).toFixed(1)}`;
  }).join(' ');

  const ptsMod = Array.from({ length: 61 }, (_, i) => {
    const t = i * 2;
    const n = nMax * (1 - Math.exp(-kMod * t));
    return `${(48 + (t / 120) * 380).toFixed(1)},${(190 - (n / 1.15) * 155).toFixed(1)}`;
  }).join(' ');

  const t95Base = Math.round(3 / kBase);
  const t95Mod = Math.max(4, Math.round(3 / kMod));

  // Cube slicer stats (initial a = 2 cm)
  const volCube = 8;
  const numCubes = kDiv * kDiv * kDiv;
  const subEdge = 2 / kDiv;
  const totalArea = 24 * kDiv;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-indigo-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'curve', label: 'منحنی سرعت واکنش و عوامل مؤثر' },
                { value: 'cube', label: 'برش مکعب زغال (سطح تماس)' },
              ]}
            />
          </div>

          {mode === 'curve' ? (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              {/* Axes */}
              <line x1="48" y1="190" x2="438" y2="190" stroke="#64748b" strokeWidth="2" />
              <line x1="48" y1="190" x2="48" y2="24" stroke="#64748b" strokeWidth="2" />
              <text x="434" y="208" textAnchor="end" fontSize="10" fontWeight="800" className="fill-slate-500">Time (s)</text>
              <text x="42" y="34" textAnchor="end" fontSize="10" fontWeight="800" className="fill-slate-500">n(prod)</text>

              {/* Plateau guide */}
              <line x1="48" y1={190 - (1 / 1.15) * 155} x2="432" y2={190 - (1 / 1.15) * 155} stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="4 4" />
              <text x="430" y={185 - (1 / 1.15) * 155} textAnchor="end" fontSize="9.5" fontWeight="700" className="fill-slate-500">
                Same final product yield!
              </text>

              {/* Baseline curve */}
              <polyline points={ptsBase} fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="6 4" />
              {/* Modified curve */}
              <polyline points={ptsMod} fill="none" stroke={relSpeed >= 1 ? '#10b981' : '#e11d48'} strokeWidth="3.5" />

              {/* Legend */}
              <rect x="242" y="122" width="184" height="54" rx="10" className="fill-white/90 dark:fill-slate-900/90" stroke="#cbd5e1" strokeWidth="1" />
              <line x1="254" y1="139" x2="282" y2="139" stroke="#94a3b8" strokeWidth="2.5" strokeDasharray="5 3" />
              <text x="290" y="143" fontSize="10" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">Baseline (t ≈ {t95Base} s)</text>
              <line x1="254" y1="160" x2="282" y2="160" stroke={relSpeed >= 1 ? '#10b981' : '#e11d48'} strokeWidth="3.5" />
              <text x="290" y="164" fontSize="10" fontWeight="800" fill={relSpeed >= 1 ? '#059669' : '#e11d48'}>
                Current ({relSpeed.toFixed(2)}×, t ≈ {t95Mod} s)
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              {/* Front face of 2cm x 2cm cube divided into kDiv x kDiv */}
              <g transform="translate(80, 42)">
                <rect x="0" y="0" width="120" height="120" fill="#334155" stroke="#0f172a" strokeWidth="2.5" />
                {/* Top isometric face */}
                <polygon points="0,0 32,-24 152,-24 120,0" fill="#475569" stroke="#0f172a" strokeWidth="2" />
                {/* Right isometric face */}
                <polygon points="120,0 152,-24 152,96 120,120" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
                {/* Cut grid lines */}
                {Array.from({ length: kDiv - 1 }, (_, i) => {
                  const p = ((i + 1) / kDiv) * 120;
                  const isoX = ((i + 1) / kDiv) * 32;
                  const isoY = ((i + 1) / kDiv) * 24;
                  return (
                    <g key={i} stroke="#38bdf8" strokeWidth="2">
                      <line x1={p} y1="0" x2={p} y2="120" />
                      <line x1="0" y1={p} x2="120" y2={p} />
                      <line x1={p} y1="0" x2={p + 32} y2="-24" />
                      <line x1="120" y1={p} x2="152" y2={p - 24} />
                      <line x1={isoX} y1={-isoY} x2={isoX + 120} y2={-isoY} />
                      <line x1={120 + isoX} y1={-isoY} x2={120 + isoX} y2={120 - isoY} />
                    </g>
                  );
                })}
                <text x="60" y="144" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-700 dark:fill-slate-200">
                  Edge a = 2 cm → {numCubes} small cubes
                </text>
              </g>

              {/* Right comparison metrics panel */}
              <rect x="266" y="34" width="174" height="148" rx="14" className="fill-white dark:fill-slate-900" stroke="#0284c7" strokeWidth="2" />
              <text x="353" y="60" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#0284c7">
                Total Volume (Constant)
              </text>
              <text x="353" y="84" textAnchor="middle" fontSize="16" fontWeight="900" className="fill-slate-900 dark:fill-white">
                V = {volCube} cm³
              </text>
              <line x1="286" y1="100" x2="420" y2="100" stroke="#cbd5e1" strokeWidth="1" />
              <text x="353" y="122" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#059669">
                Total Surface Area
              </text>
              <text x="353" y="150" textAnchor="middle" fontSize="18" fontWeight="900" fill="#059669">
                A = {totalArea} cm²
              </text>
              <text x="353" y="170" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-slate-500">
                ({kDiv}× initial 24 cm²)
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        mode === 'curve' ? (
          <div className="space-y-4">
            <SliderControl label="دمای واکنش" symbol="\theta" value={temp} min={5} max={55} step={5} unit="°C" accentClass="text-rose-600" onChange={setTemp} />
            <SliderControl label="غلظت اسید / واکنش‌دهنده" symbol="C" value={conc} min={0.5} max={2.0} step={0.25} unit="mol/L" accentClass="text-cyan-600" onChange={setConc} />
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300">حالت جامد (سطح تماس):</div>
              <SegmentedButtons
                value={powder ? 'powder' : 'strip'}
                onChange={(v) => setPowder(v === 'powder')}
                options={[
                  { value: 'strip', label: 'نوار / تکه جامد' },
                  { value: 'powder', label: 'پودر (سطح تماس زیاد)' },
                ]}
              />
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300">افزودنی سینتیکی:</div>
              <SegmentedButtons
                value={additive}
                onChange={(v) => setAdditive(v as 'none' | 'catalyst' | 'inhibitor')}
                options={[
                  { value: 'none', label: 'بدون افزودنی' },
                  { value: 'catalyst', label: 'کاتالیزگر (+)' },
                  { value: 'inhibitor', label: 'بازدارنده (-)' },
                ]}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              پیوند با ریاضی صفحه ۸۴: خرد کردن مکعب زغال 2 cm
            </div>
            <SliderControl
              label="تعداد تقسیم هر ضلع مکعب"
              symbol="k"
              value={kDiv}
              min={1}
              max={6}
              step={1}
              displayValue={`${kDiv} بخش (${numCubes} مکعب کوچک)`}
              accentClass="text-cyan-600"
              onChange={setKDiv}
            />
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
              با پودر کردن یک جامد، جرم و حجم کل آن ثابت می‌ماند اما مساحت سطح تماس آن با شعله یا محلول به شدت افزایش یافته و سرعت واکنش بیشتر می‌شود.
            </div>
          </div>
        )
      }
      metrics={
        mode === 'curve' ? (
          <>
            <MetricCard label="ضریب سرعت نسبی" value={`${relSpeed.toFixed(2)}×`} sublabel="نسبت به حالت پایه" color={relSpeed >= 1 ? 'emerald' : 'rose'} />
            <MetricCard label="زمان تقریبی اتمام" value={`${t95Mod}`} unit="s" sublabel={`حالت پایه: ${t95Base} s`} color="indigo" />
            <MetricCard label="مول نهایی فراورده" value="ثابت (1.0)" unit="mol" sublabel="محدودکننده تغییر نکرده" color="amber" />
            <MetricCard label="اثر افزودنی" value={additive === 'catalyst' ? 'افزایش شیب' : additive === 'inhibitor' ? 'کاهش شیب' : 'عادی'} sublabel="بدون تغییر در ΔH" color="cyan" />
          </>
        ) : (
          <>
            <MetricCard label="حجم کل (ثابت)" value={`${volCube}`} unit="cm³" sublabel="a³ = 2³ = 8" color="indigo" />
            <MetricCard label="مساحت سطح تماس" value={`${totalArea}`} unit="cm²" sublabel={`${kDiv} برابر سطح اولیه`} color="emerald" />
            <MetricCard label="تعداد مکعب‌های کوچک" value={`${numCubes}`} sublabel="k³ مکعب هم‌اندازه" color="cyan" />
            <MetricCard label="طول ضلع هر تکه" value={subEdge.toFixed(2)} unit="cm" sublabel="2 / k" color="amber" />
          </>
        )
      }
      formula={
        <LiveFormulaCard
          title={mode === 'curve' ? 'تحلیل سینتیکی عوامل مؤثر بر سرعت' : 'رابطه ریاضی سطح تماس مکعب خردشده'}
          formulaTex={
            mode === 'curve'
              ? 'R \\propto f(T) \\cdot [\\text{غلظت}] \\cdot A_{\\text{سطح تماس}} \\cdot f_{\\text{کاتالیزگر}}'
              : 'V = a^3 = 8\\;\\text{cm}^3, \\qquad A_{\\text{کل}} = k \\cdot (6a^2)'
          }
          substitutedTex={
            mode === 'curve'
              ? `\\frac{R_{\\text{جدید}}}{R_{\\text{پایه}}} = ${fTemp.toFixed(2)} \\times ${fConc.toFixed(2)} \\times ${fSurf.toFixed(1)} \\times ${fAdd.toFixed(2)} = ${relSpeed.toFixed(2)}`
              : `A_{\\text{کل}} = ${kDiv} \\times 24 = ${totalArea}\\;\\text{cm}^2 \\quad (N = ${kDiv}^3 = ${numCubes})`
          }
          symbols={
            mode === 'curve'
              ? [
                  { symbol: 'T', meaning: 'دمای واکنش (افزایش دما سرعت را زیاد می‌کند)', unit: '°C' },
                  { symbol: 'A_{\\text{سطح تماس}}', meaning: 'مساحت تماس جامد (پودر بسیار بیشتر از تکه)', unit: 'cm²' },
                  { symbol: 'f_{\\text{کاتالیزگر}}', meaning: 'اثر کاتالیزگر ($>1$) یا بازدارنده ($<1$)', unit: 'ضریب' },
                ]
              : [
                  { symbol: 'a', meaning: 'طول ضلع مکعب اولیه زغال ($2\\;\\text{cm}$)', unit: 'cm' },
                  { symbol: 'k', meaning: 'تعداد تقسیم هر ضلع مکعب', unit: 'عدد' },
                  { symbol: 'A_{\\text{کل}}', meaning: 'مجموع مساحت همه وجه‌های مکعب‌های جدید', unit: 'cm²' },
                ]
          }
          insight="دقت کنکوری: تغییر دما، سطح تماس، افزودن کاتالیزگر یا بازدارنده، تنها **شیب نمودار و زمان پایان واکنش** را تغییر می‌دهند و هیچ تغییری در مقدار نهایی فراورده (ارتفاع افقی نمودار) ایجاد نمی‌کنند!"
        />
      }
    />
  );
};

/* =========================================================
   LAB 2-6: Live Mole-Time Curves & Average Reaction Rate
   ========================================================= */
const RATE_RXNS = {
  haber: {
    name: 'N₂ + 3H₂ → 2NH₃',
    eqTex: '\\text{N}_2(g) + 3\\text{H}_2(g) \\rightarrow 2\\text{NH}_3(g)',
    rName: 'H₂',
    pName: 'NH₃',
    coefR: 3,
    coefP: 2,
    nR0: 0.9,
    xiMax: 0.28,
    k: 0.045,
  },
  so3: {
    name: '2SO₂ + O₂ → 2SO₃',
    eqTex: '2\\text{SO}_2(g) + \\text{O}_2(g) \\rightarrow 2\\text{SO}_3(g)',
    rName: 'SO₂',
    pName: 'SO₃',
    coefR: 2,
    coefP: 2,
    nR0: 0.8,
    xiMax: 0.36,
    k: 0.05,
  },
  caco3: {
    name: 'CaCO₃ + 2HCl → CO₂ + ...',
    eqTex: '\\text{CaCO}_3(s) + 2\\text{HCl}(aq) \\rightarrow \\text{CaCl}_2(aq) + \\text{CO}_2(g) + \\text{H}_2\\text{O}(l)',
    rName: 'HCl',
    pName: 'CO₂',
    coefR: 2,
    coefP: 1,
    nR0: 0.8,
    xiMax: 0.35,
    k: 0.055,
  },
} as const;

type RateKey = keyof typeof RATE_RXNS;

export const Lab2_6: React.FC = () => {
  const [rxnKey, setRxnKey] = useState<RateKey>('haber');
  const [t1, setT1] = useState(10);
  const [t2, setT2] = useState(30);
  const [vol, setVol] = useState(2.0);

  const rxn = RATE_RXNS[rxnKey];
  const safeT2 = Math.max(t1 + 5, t2);
  const dt = safeT2 - t1;

  const xi = (t: number) => rxn.xiMax * (1 - Math.exp(-rxn.k * t));
  const nR = (t: number) => rxn.nR0 - rxn.coefR * xi(t);
  const nP = (t: number) => rxn.coefP * xi(t);

  const nR1 = nR(t1);
  const nR2 = nR(safeT2);
  const nP1 = nP(t1);
  const nP2 = nP(safeT2);

  const rR = -(nR2 - nR1) / dt;
  const rP = (nP2 - nP1) / dt;
  const rRxn = rP / rxn.coefP;
  const rRxnMin = rRxn * 60;
  const rRxnConc = rRxn / vol;

  const mapT = (t: number) => 52 + (t / 70) * 375;
  const mapN = (n: number) => 192 - (n / 1.0) * 160;

  const ptsR = Array.from({ length: 71 }, (_, t) => `${mapT(t).toFixed(1)},${mapN(nR(t)).toFixed(1)}`).join(' ');
  const ptsP = Array.from({ length: 71 }, (_, t) => `${mapT(t).toFixed(1)},${mapN(nP(t)).toFixed(1)}`).join(' ');

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={rxnKey}
              onChange={(v) => setRxnKey(v as RateKey)}
              options={[
                { value: 'haber', label: 'N₂ + 3H₂ → 2NH₃' },
                { value: 'so3', label: '2SO₂ + O₂ → 2SO₃' },
                { value: 'caco3', label: 'CaCO₃ + 2HCl → CO₂' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
            {/* Grid & Axes */}
            {[0, 0.2, 0.4, 0.6, 0.8, 1.0].map((v) => (
              <g key={v}>
                <line x1="52" y1={mapN(v)} x2="432" y2={mapN(v)} stroke="#cbd5e1" strokeWidth="0.7" strokeDasharray="3 3" />
                <text x="44" y={mapN(v) + 3.5} textAnchor="end" fontSize="9.5" className="fill-slate-500">{v.toFixed(1)}</text>
              </g>
            ))}
            {[0, 10, 20, 30, 40, 50, 60, 70].map((t) => (
              <text key={t} x={mapT(t)} y="208" textAnchor="middle" fontSize="9.5" className="fill-slate-500">{t}</text>
            ))}
            <line x1="52" y1="192" x2="435" y2="192" stroke="#475569" strokeWidth="2" />
            <line x1="52" y1="192" x2="52" y2="22" stroke="#475569" strokeWidth="2" />
            <text x="435" y="220" textAnchor="end" fontSize="9.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">Time (s)</text>
            <text x="58" y="24" fontSize="9.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">Moles (mol)</text>

            {/* Highlighted [t1, t2] band */}
            <rect x={mapT(t1)} y="28" width={mapT(safeT2) - mapT(t1)} height="164" fill="#6366f1" fillOpacity="0.08" />

            {/* Curves */}
            <polyline points={ptsR} fill="none" stroke="#e11d48" strokeWidth="3" />
            <polyline points={ptsP} fill="none" stroke="#10b981" strokeWidth="3" />

            {/* Secant lines on [t1, t2] */}
            <line x1={mapT(t1)} y1={mapN(nR1)} x2={mapT(safeT2)} y2={mapN(nR2)} stroke="#9f1239" strokeWidth="2.2" strokeDasharray="5 3" />
            <line x1={mapT(t1)} y1={mapN(nP1)} x2={mapT(safeT2)} y2={mapN(nP2)} stroke="#047857" strokeWidth="2.2" strokeDasharray="5 3" />

            {/* Endpoint dots */}
            <circle cx={mapT(t1)} cy={mapN(nR1)} r="4.5" fill="#e11d48" />
            <circle cx={mapT(safeT2)} cy={mapN(nR2)} r="4.5" fill="#e11d48" />
            <circle cx={mapT(t1)} cy={mapN(nP1)} r="4.5" fill="#10b981" />
            <circle cx={mapT(safeT2)} cy={mapN(nP2)} r="4.5" fill="#10b981" />

            {/* Curve labels */}
            <text x="424" y={mapN(nR(70)) - 7} textAnchor="end" fontSize="10.5" fontWeight="900" fill="#e11d48">
              Reactant: {rxn.rName} (coef {rxn.coefR})
            </text>
            <text x="424" y={mapN(nP(70)) - 7} textAnchor="end" fontSize="10.5" fontWeight="900" fill="#059669">
              Product: {rxn.pName} (coef {rxn.coefP})
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
            انتخاب بازه زمانی و حجم ظرف واکنش
          </div>
          <SliderControl
            label="لحظه آغاز بازه"
            symbol="t_1"
            value={t1}
            min={0}
            max={50}
            step={5}
            unit="s"
            accentClass="text-indigo-600"
            onChange={(v) => {
              setT1(v);
              if (t2 <= v) setT2(Math.min(70, v + 10));
            }}
          />
          <SliderControl
            label="لحظه پایان بازه"
            symbol="t_2"
            value={safeT2}
            min={Math.min(65, t1 + 5)}
            max={70}
            step={5}
            unit="s"
            accentClass="text-emerald-600"
            onChange={setT2}
          />
          <SliderControl
            label="حجم ظرف / محلول"
            symbol="V"
            value={vol}
            min={0.5}
            max={5.0}
            step={0.5}
            unit="L"
            accentClass="text-cyan-600"
            onChange={setVol}
          />
        </div>
      }
      metrics={
        <>
          <MetricCard label={`سرعت مصرف ${rxn.rName}`} value={rR.toFixed(4)} unit="mol/s" sublabel={`Δn = ${(nR2 - nR1).toFixed(3)} mol`} color="rose" />
          <MetricCard label={`سرعت تولید ${rxn.pName}`} value={rP.toFixed(4)} unit="mol/s" sublabel={`Δn = +${(nP2 - nP1).toFixed(3)} mol`} color="emerald" />
          <MetricCard label="سرعت واکنش (R̄)" value={rRxn.toFixed(4)} unit="mol/s" sublabel={`${rRxnMin.toFixed(3)} mol/min`} color="indigo" />
          <MetricCard label="سرعت غلظتی واکنش" value={rRxnConc.toFixed(4)} unit="mol/(L·s)" sublabel={`در ظرف ${vol} لیتری`} color="cyan" />
        </>
      }
      formula={
        <LiveFormulaCard
          title="فرمول زنده سرعت متوسط واکنش و نسبت شیب‌ها"
          formulaTex={`\\bar{R} = -\\frac{1}{${rxn.coefR}}\\frac{\\Delta n(\\text{${rxn.rName}})}{\\Delta t} = +\\frac{1}{${rxn.coefP}}\\frac{\\Delta n(\\text{${rxn.pName}})}{\\Delta t}`}
          substitutedTex={`\\bar{R} = \\frac{${(nP2 - nP1).toFixed(3)}}{${rxn.coefP} \\times ${dt}} = ${rRxn.toFixed(4)}\\;\\text{mol/s} = ${rRxnMin.toFixed(3)}\\;\\text{mol/min}`}
          symbols={[
            { symbol: '\\bar{R}', meaning: 'سرعت متوسط کل واکنش (مستقل از ضرایب)', unit: 'mol/s' },
            { symbol: '\\Delta n', meaning: 'تغییر مول در بازه $[t_1, t_2]$ ($n_2 - n_1$)', unit: 'mol' },
            { symbol: '\\Delta t', meaning: 'مدت بازه زمانی ($t_2 - t_1$)', unit: 's' },
            { symbol: 'V', meaning: 'حجم ظرف برای تبدیل به سرعت غلظتی ($\\bar{R}/V$)', unit: 'L' },
          ]}
          insight="بازه $[t_1, t_2]$ را به سمت زمان‌های بزرگ‌تر ببرید تا ببینید شیب هر دو منحنی و سرعت متوسط واکنش با گذشت زمان چگونه کاهش می‌یابد، ولی نسبت $\frac{\bar{R}(\text{واکنش‌دهنده})}{\bar{R}(\text{فراورده})}$ همواره دقیقاً برابر نسبت ضرایب استوکیومتری می‌ماند!"
        />
      }
    />
  );
};
