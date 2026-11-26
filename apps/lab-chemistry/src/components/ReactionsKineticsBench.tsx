import React, { useEffect, useMemo, useState } from 'react';
import {
  Flame,
  Gauge,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Thermometer,
  Zap,
  FlaskConical,
  Scale,
} from 'lucide-react';
import { MathTex } from './MathTex';
import {
  REACTIONS,
  ReactionId,
  SurfaceAreaLevel,
  calculateReactionKinetics,
  getReactionSpec,
  clamp,
} from '../utils/chemEngine';

export const ReactionsKineticsBench: React.FC = () => {
  const [reactionId, setReactionId] = useState<ReactionId>('zn_hcl');
  const rxn = getReactionSpec(reactionId);

  const [massAG, setMassAG] = useState<number>(rxn.reactantA.defaultMassG);
  const [massBG, setMassBG] = useState<number>(rxn.reactantB.defaultMassG);
  const [purityAPercent, setPurityAPercent] = useState<number>(90);
  const [yieldPercent, setYieldPercent] = useState<number>(95);
  const [tempC, setTempC] = useState<number>(25);
  const [surfaceArea, setSurfaceArea] = useState<SurfaceAreaLevel>('chips');
  const [catalyst, setCatalyst] = useState<boolean>(false);
  const [timeSec, setTimeSec] = useState<number>(18);
  const [playing, setPlaying] = useState<boolean>(false);

  const selectReaction = (id: ReactionId) => {
    const next = getReactionSpec(id);
    setPlaying(false);
    setReactionId(id);
    setMassAG(next.reactantA.defaultMassG);
    setMassBG(next.reactantB.defaultMassG);
    setPurityAPercent(100);
    setYieldPercent(100);
    setTempC(25);
    setSurfaceArea('chips');
    setCatalyst(false);
    setTimeSec(20);
  };

  useEffect(() => {
    if (!playing) return;
    const interval = setInterval(() => {
      setTimeSec((prev) => {
        if (prev >= 60) {
          setPlaying(false);
          return 60;
        }
        return Number(Math.min(60, prev + 0.6).toFixed(1));
      });
    }, 80);
    return () => clearInterval(interval);
  }, [playing]);

  const res = useMemo(
    () =>
      calculateReactionKinetics({
        reactionId,
        massAG,
        massBG,
        purityAPercent,
        yieldPercent,
        tempC,
        surfaceArea,
        catalyst,
        timeSec,
      }),
    [reactionId, massAG, massBG, purityAPercent, yieldPercent, tempC, surfaceArea, catalyst, timeSec]
  );

  const applyPreset = (type: 'fast_zn' | 'impure' | 'airbag_stp' | 'calorimeter') => {
    setPlaying(false);
    if (type === 'fast_zn') {
      setReactionId('zn_hcl');
      setMassAG(13.1);
      setMassBG(22.0);
      setPurityAPercent(100);
      setYieldPercent(100);
      setTempC(65);
      setSurfaceArea('powder');
      setCatalyst(true);
      setTimeSec(15);
    } else if (type === 'impure') {
      setReactionId('zn_hcl');
      setMassAG(20.0);
      setMassBG(25.0);
      setPurityAPercent(65);
      setYieldPercent(80);
      setTempC(30);
      setSurfaceArea('chips');
      setCatalyst(false);
      setTimeSec(30);
    } else if (type === 'airbag_stp') {
      setReactionId('airbag');
      setMassAG(65.0);
      setMassBG(0);
      setPurityAPercent(100);
      setYieldPercent(100);
      setTempC(45);
      setSurfaceArea('powder');
      setCatalyst(true);
      setTimeSec(25);
    } else {
      setReactionId('hcl_naoh');
      setMassAG(18.25);
      setMassBG(20.0);
      setPurityAPercent(100);
      setYieldPercent(100);
      setTempC(25);
      setSurfaceArea('chips');
      setCatalyst(false);
      setTimeSec(20);
    }
  };

  // --- Mole-vs-Time Chart coordinates ---
  const mW = 400;
  const mH = 220;
  const mPadL = 42;
  const mPadR = 16;
  const mPadT = 16;
  const mPadB = 32;
  const mPlotW = mW - mPadL - mPadR;
  const mPlotH = mH - mPadT - mPadB;
  const maxMol = Math.max(res.nA0, res.nB0, res.nProdEnd, 0.5) * 1.12;
  const mx = (t: number) => mPadL + (clamp(t, 0, 60) / 60) * mPlotW;
  const my = (n: number) => mPadT + ((maxMol - clamp(n, 0, maxMol)) / maxMol) * mPlotH;

  const pathA = res.curve.map((p, i) => `${i === 0 ? 'M' : 'L'} ${mx(p.t).toFixed(1)} ${my(p.nA).toFixed(1)}`).join(' ');
  const pathB = res.curve.map((p, i) => `${i === 0 ? 'M' : 'L'} ${mx(p.t).toFixed(1)} ${my(p.nB).toFixed(1)}`).join(' ');
  const pathP = res.curve.map((p, i) => `${i === 0 ? 'M' : 'L'} ${mx(p.t).toFixed(1)} ${my(p.nProd).toFixed(1)}`).join(' ');

  // --- Gas syringe plunger displacement (0..1) ---
  const syringeFrac = rxn.gasProduct ? clamp(res.gasVolStpCurrentL / Math.max(res.gasVolStpL, 5), 0, 1) : 0;
  const visualSyringeFill = rxn.gasProduct ? clamp(res.gasVolStpCurrentL / 45, 0, 1) * 0.65 + syringeFrac * 0.35 : 0;
  const thermoTemp = tempC + res.deltaTCurrent;
  const thermoFillFrac = clamp((thermoTemp - 10) / 110, 0.08, 1);

  return (
    <div className="space-y-5">
      {/* Reaction Selector Shelf */}
      <div className="rounded-3xl border border-amber-200/80 bg-white/90 p-3.5 shadow-sm backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/85">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-800 dark:text-white">
            <FlaskConical className="h-4 w-4 text-orange-500" />
            <span>انتخاب واکنش شیمیایی (استوکیومتری، سینتیک و گرماسنجی)</span>
          </div>
          <div className="flex gap-1.5 text-[11px] font-bold">
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
              شیمی ۱۰ فصل ۲
            </span>
            <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300">
              شیمی ۱۱ فصل ۱ و ۲
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {REACTIONS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => selectReaction(r.id)}
              className={`rounded-2xl border p-2.5 text-right transition ${
                reactionId === r.id
                  ? 'border-orange-500 bg-orange-50/90 shadow-sm dark:border-orange-500 dark:bg-orange-950/45'
                  : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/50'
              }`}
            >
              <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100">{r.titleFa}</div>
              <div className="mt-1 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                <MathTex tex={`\\Delta H = ${r.deltaHKJ}\\ \\text{kJ}`} />
              </div>
            </button>
          ))}
        </div>

        {/* Active Balanced Equation Banner */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-orange-200/70 bg-gradient-to-l from-amber-50/80 to-orange-50/70 px-4 py-2.5 dark:border-orange-900/50 dark:from-slate-800/80 dark:to-orange-950/30">
          <MathTex tex={rxn.equationTex} className="text-sm font-bold text-slate-900 dark:text-amber-100" />
          <span className="text-xs font-semibold text-orange-800 dark:text-orange-300">{rxn.noteFa}</span>
        </div>
      </div>

      {/* Curated Presets */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1 font-bold text-slate-600 dark:text-slate-300">
          <Sparkles className="h-3.5 w-3.5 text-amber-500" />
          سناریوهای آماده:
        </span>
        <button
          type="button"
          onClick={() => applyPreset('fast_zn')}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:border-orange-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          پودر روی + کاتالیزگر (سرعت بالا)
        </button>
        <button
          type="button"
          onClick={() => applyPreset('impure')}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:border-orange-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          ناخالصی ۶۵٪ + بازده ۸۰٪
        </button>
        <button
          type="button"
          onClick={() => applyPreset('airbag_stp')}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          کیسه هوا (۶۵ گرم سدیم آزید)
        </button>
        <button
          type="button"
          onClick={() => applyPreset('calorimeter')}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:border-emerald-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          گرماسنج خنثی‌شدن اسید و باز
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* LEFT: Animated Flask + Gas Syringe + Calorimeter + Charts */}
        <div className="space-y-4 lg:col-span-7">
          {/* Telemetry Pills */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
              <div className="text-[11px] font-semibold text-slate-500">واکنش‌دهنده محدودکننده</div>
              <div className="mt-1 truncate text-xs font-black text-rose-600 dark:text-rose-400">
                {res.limitingLabelFa}
              </div>
              <div className="mt-0.5 text-[10px] text-slate-500">
                اضافی باقی‌مانده: {res.excessMolesEnd.toFixed(2)} mol
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
              <div className="text-[11px] font-semibold text-slate-500">سرعت متوسط تولید</div>
              <div className="mt-1 text-lg font-black text-emerald-600 tabular-nums dark:text-emerald-400">
                {res.avgRateMolPerS.toFixed(4)}
              </div>
              <div className="text-[10px] text-slate-500">mol / s</div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
              <div className="text-[11px] font-semibold text-slate-500">
                {rxn.gasProduct ? `حجم گاز (STP)` : 'فراورده تولیدی'}
              </div>
              <div className="mt-1 text-lg font-black text-sky-600 tabular-nums dark:text-sky-400">
                {rxn.gasProduct ? `${res.gasVolStpCurrentL.toFixed(2)} L` : `${res.nProdT.toFixed(2)} mol`}
              </div>
              <div className="text-[10px] text-slate-500">
                {rxn.gasProduct ? `نهایی: ${res.gasVolStpL.toFixed(2)} L` : `نهایی: ${res.nProdEnd.toFixed(2)} mol`}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
              <div className="text-[11px] font-semibold text-slate-500">افزایش دمای گرماسنج</div>
              <div className="mt-1 text-lg font-black text-orange-600 tabular-nums dark:text-orange-400">
                +{res.deltaTCurrent.toFixed(1)}°C
              </div>
              <div className="text-[10px] text-slate-500">
                گرمای آزادشده: {res.heatReleasedKJ.toFixed(1)} kJ
              </div>
            </div>
          </div>

          {/* Animated Reactor Flask + Gas Syringe + Calorimeter SVG */}
          <div className="rounded-3xl border border-amber-200/80 bg-white/90 p-4 shadow-md dark:border-slate-700 dark:bg-slate-900/85">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-extrabold text-slate-800 dark:text-white">
                میز واکنش: ارلن گرماسنج، دماسنج و سرنگ جمع‌آوری گاز
              </span>
              <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-bold text-orange-800 tabular-nums dark:bg-orange-950/70 dark:text-orange-300">
                زمان: {timeSec.toFixed(1)} s — پیشرفت {Math.round(res.progressFrac * 100)}%
              </span>
            </div>

            <div dir="ltr" className="w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-b from-amber-50/40 to-slate-50 dark:border-slate-800 dark:from-slate-950 dark:to-slate-900">
              <svg viewBox="0 0 460 250" className="h-auto w-full select-none">
                <defs>
                  <radialGradient id="exoHeat" cx="50%" cy="60%" r="50%">
                    <stop offset="0%" stopColor="#fb923c" stopOpacity={clamp(res.progressFrac * 0.45, 0.05, 0.45)} />
                    <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Lab Bench */}
                <rect x="14" y="230" width="432" height="12" rx="4" fill="#cbd5e1" className="dark:fill-slate-700" />

                {/* Exothermic Glow behind flask */}
                <circle cx="130" cy="175" r="76" fill="url(#exoHeat)" />

                {/* Insulated Calorimeter Jacket */}
                <rect x="72" y="132" width="116" height="98" rx="14" fill="#e2e8f0" fillOpacity="0.45" stroke="#64748b" strokeWidth="2" strokeDasharray="5 3" />

                {/* Reaction Flask Liquid */}
                <path
                  d="M 92 152 L 168 152 L 178 214 Q 178 224 166 224 L 94 224 Q 82 224 82 214 Z"
                  fill={rxn.liquidColor}
                  fillOpacity="0.65"
                />

                {/* Solid Reactant representation (shrinks as reaction progresses!) */}
                {rxn.hasSolidSurface && (
                  <g opacity={clamp(1 - res.progressFrac * 0.85, 0.15, 1)}>
                    {surfaceArea === 'ingot' && (
                      <rect x="114" y="204" width="32" height="16" rx="3" fill="#475569" stroke="#1e293b" strokeWidth="1.4" />
                    )}
                    {surfaceArea === 'chips' &&
                      [0, 1, 2, 3, 4].map((i) => (
                        <rect
                          key={i}
                          x={100 + i * 13}
                          y={208 + (i % 2) * 5}
                          width="9"
                          height="7"
                          rx="2"
                          fill="#475569"
                        />
                      ))}
                    {surfaceArea === 'powder' &&
                      Array.from({ length: 14 }).map((_, i) => (
                        <circle key={i} cx={95 + ((i * 11) % 68)} cy={214 + (i % 3) * 3} r="2.6" fill="#334155" />
                      ))}
                  </g>
                )}

                {/* Active rising bubbles when gas is produced */}
                {rxn.gasProduct && res.instRateMolPerS > 0.001 && (
                  <g>
                    {Array.from({ length: clamp(Math.ceil(res.instRateMolPerS * 120), 3, 12) }).map((_, i) => (
                      <circle
                        key={i}
                        cx={102 + ((i * 17) % 56)}
                        cy={208 - (i % 3) * 14}
                        r={2.5 + (i % 2)}
                        fill="#ffffff"
                        stroke="#0ea5e9"
                        strokeWidth="1"
                        className="animate-bubble"
                        style={{ animationDelay: `${(i * 0.17).toFixed(2)}s` }}
                      />
                    ))}
                  </g>
                )}

                {/* Flask Glass Outline + Rubber Stopper */}
                <path
                  d="M 112 96 L 112 128 L 82 214 Q 80 225 94 225 L 166 225 Q 180 225 178 214 L 148 128 L 148 96"
                  fill="none"
                  stroke="#334155"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
                <rect x="109" y="84" width="42" height="16" rx="3" fill="#475569" />

                {/* Thermometer inserted through stopper */}
                <g transform="translate(118, 22)">
                  <rect x="0" y="0" width="8" height="175" rx="4" fill="#f8fafc" stroke="#475569" strokeWidth="1.4" />
                  <circle cx="4" cy="176" r="6" fill="#dc2626" />
                  <rect
                    x="2.2"
                    y={168 - thermoFillFrac * 140}
                    width="3.6"
                    height={thermoFillFrac * 140 + 8}
                    fill="#dc2626"
                  />
                </g>
                {/* Thermometer Digital Badge */}
                <rect x="20" y="34" width="84" height="44" rx="10" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
                <text x="62" y="51" fontSize="9" fontWeight="700" textAnchor="middle" fill="#94a3b8">
                  CALORIMETER
                </text>
                <text x="62" y="69" fontSize="14" fontWeight="800" textAnchor="middle" fill="#fb923c" fontFamily="monospace">
                  {thermoTemp.toFixed(1)}°C
                </text>

                {/* Delivery Glass Tube to Gas Syringe */}
                <path
                  d="M 140 86 L 140 52 Q 140 42 152 42 L 222 42 Q 232 42 232 54 L 232 106 L 250 106"
                  fill="none"
                  stroke="#64748b"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M 140 86 L 140 52 Q 140 42 152 42 L 222 42 Q 232 42 232 54 L 232 106 L 250 106"
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="2"
                  strokeLinecap="round"
                />

                {/* Gas Syringe Barrel */}
                <g transform="translate(250, 82)">
                  <rect x="0" y="0" width="150" height="48" rx="6" fill="rgba(226,232,240,0.45)" stroke="#475569" strokeWidth="2.4" />
                  {/* Gas volume fill */}
                  {rxn.gasProduct && (
                    <rect
                      x="2"
                      y="3"
                      width={Math.max(4, visualSyringeFill * 124)}
                      height="42"
                      rx="3"
                      fill="#38bdf8"
                      fillOpacity="0.34"
                    />
                  )}
                  {/* Graduation ticks */}
                  {[0, 20, 40, 60, 80, 100].map((pct) => (
                    <line
                      key={pct}
                      x1={8 + (pct / 100) * 124}
                      y1="0"
                      x2={8 + (pct / 100) * 124}
                      y2="10"
                      stroke="#64748b"
                      strokeWidth="1.2"
                    />
                  ))}
                  {/* Moving Plunger */}
                  {(() => {
                    const px = 8 + visualSyringeFill * 124;
                    return (
                      <g>
                        <rect x={px} y="3" width="12" height="42" rx="2" fill="#334155" />
                        <rect x={px + 12} y="20" width="44" height="8" rx="2" fill="#64748b" />
                        <rect x={px + 54} y="10" width="6" height="28" rx="2" fill="#334155" />
                      </g>
                    );
                  })()}
                  <text x="75" y="68" fontSize="10.5" fontWeight="800" textAnchor="middle" fill="#0284c7">
                    {rxn.gasProduct
                      ? `Gas Syringe: ${res.gasVolStpCurrentL.toFixed(2)} L (STP)`
                      : 'No gas evolved (Condensed phase)'}
                  </text>
                </g>

                {/* Catalyst badge inside workbench */}
                {catalyst && (
                  <g transform="translate(262, 174)">
                    <rect x="0" y="0" width="166" height="36" rx="10" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.6" />
                    <text x="83" y="15" fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#047857">
                      CATALYST ACTIVE
                    </text>
                    <text x="83" y="29" fontSize="9" fontWeight="700" textAnchor="middle" fill="#065f46">
                      Ea lowered: {rxn.eaKJ} → {rxn.eaCatalyzedKJ} kJ/mol
                    </text>
                  </g>
                )}
              </svg>
            </div>
          </div>

          {/* Two Charts: Mole-vs-Time & Activation Energy Diagram */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Mole-vs-Time Chart */}
            <div className="rounded-3xl border border-slate-200 bg-white/90 p-3.5 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
              <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold text-slate-800 dark:text-white">
                <span>نمودار مول بر حسب زمان</span>
                <div className="flex items-center gap-2 text-[10px]">
                  <span className="text-rose-600">● A</span>
                  {!rxn.singleReactant && <span className="text-amber-600">● B</span>}
                  <span className="text-emerald-600">● فراورده</span>
                </div>
              </div>
              <div dir="ltr" className="w-full">
                <svg viewBox={`0 0 ${mW} ${mH}`} className="h-auto w-full">
                  {[0, 0.25, 0.5, 0.75, 1].map((f) => {
                    const val = maxMol * f;
                    return (
                      <g key={f}>
                        <line x1={mPadL} y1={my(val)} x2={mW - mPadR} y2={my(val)} stroke="#cbd5e1" strokeWidth="0.7" opacity="0.5" />
                        <text x={mPadL - 6} y={my(val) + 3} fontSize="9" textAnchor="end" fill="#64748b">
                          {val.toFixed(1)}
                        </text>
                      </g>
                    );
                  })}
                  {[0, 15, 30, 45, 60].map((t) => (
                    <text key={t} x={mx(t)} y={mH - mPadB + 14} fontSize="9" textAnchor="middle" fill="#64748b">
                      {t}s
                    </text>
                  ))}
                  <line x1={mPadL} y1={mPadT} x2={mPadL} y2={mH - mPadB} stroke="#475569" strokeWidth="1.5" />
                  <line x1={mPadL} y1={mH - mPadB} x2={mW - mPadR} y2={mH - mPadB} stroke="#475569" strokeWidth="1.5" />

                  <path d={pathA} fill="none" stroke="#e11d48" strokeWidth="2.4" />
                  {!rxn.singleReactant && <path d={pathB} fill="none" stroke="#d97706" strokeWidth="2.4" />}
                  <path d={pathP} fill="none" stroke="#059669" strokeWidth="2.8" />

                  {/* Vertical time scrubber cursor */}
                  <line x1={mx(timeSec)} y1={mPadT} x2={mx(timeSec)} y2={mH - mPadB} stroke="#6366f1" strokeWidth="1.5" strokeDasharray="3 3" />
                  <circle cx={mx(timeSec)} cy={my(res.nAT)} r="4" fill="#e11d48" />
                  {!rxn.singleReactant && <circle cx={mx(timeSec)} cy={my(res.nBT)} r="4" fill="#d97706" />}
                  <circle cx={mx(timeSec)} cy={my(res.nProdT)} r="4.5" fill="#059669" />
                </svg>
              </div>
            </div>

            {/* Activation Energy Ea & Enthalpy ΔH Diagram */}
            <div className="rounded-3xl border border-slate-200 bg-white/90 p-3.5 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
              <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold text-slate-800 dark:text-white">
                <span>نمودار انرژی فعال‌سازی و آنتالپی</span>
                <MathTex tex={`E_a = ${res.eaActiveKJ}\\ \\text{kJ}`} className="text-[11px] text-emerald-600 dark:text-emerald-400" />
              </div>
              <div dir="ltr" className="w-full">
                <svg viewBox="0 0 360 220" className="h-auto w-full">
                  {/* Axes */}
                  <line x1="36" y1="18" x2="36" y2="190" stroke="#475569" strokeWidth="1.6" />
                  <line x1="36" y1="190" x2="344" y2="190" stroke="#475569" strokeWidth="1.6" />
                  <text x="190" y="208" fontSize="9.5" fontWeight="700" textAnchor="middle" fill="#64748b">
                    Reaction Progress
                  </text>
                  <text x="14" y="106" fontSize="9.5" fontWeight="700" textAnchor="middle" fill="#64748b" transform="rotate(-90 14 106)">
                    Energy (kJ)
                  </text>

                  {/* Reactants level y=108, Products level y=164 (exothermic) */}
                  <line x1="48" y1="108" x2="320" y2="108" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
                  <line x1="250" y1="164" x2="332" y2="164" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />

                  {/* Uncatalyzed curve (peak y=30) */}
                  <path
                    d="M 48 108 L 106 108 C 142 108 158 32 186 32 C 216 32 232 164 268 164 L 332 164"
                    fill="none"
                    stroke={catalyst ? '#94a3b8' : '#ef4444'}
                    strokeWidth={catalyst ? 2 : 3}
                    strokeDasharray={catalyst ? '5 4' : undefined}
                  />

                  {/* Catalyzed curve (lowered peak y=66) */}
                  {catalyst && (
                    <path
                      d="M 48 108 L 106 108 C 142 108 158 66 186 66 C 216 66 232 164 268 164 L 332 164"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="3.2"
                    />
                  )}

                  {/* Ea vertical arrow */}
                  <line x1="186" y1="108" x2="186" y2={catalyst ? 68 : 34} stroke={catalyst ? '#10b981' : '#ef4444'} strokeWidth="1.8" />
                  <text x="192" y={catalyst ? 84 : 62} fontSize="9.5" fontWeight="800" fill={catalyst ? '#059669' : '#dc2626'}>
                    Ea = {res.eaActiveKJ} kJ
                  </text>

                  {/* ΔH vertical arrow (invariant!) */}
                  <line x1="296" y1="108" x2="296" y2="162" stroke="#2563eb" strokeWidth="2" />
                  <text x="290" y="138" fontSize="9.5" fontWeight="800" textAnchor="end" fill="#2563eb">
                    ΔH = {rxn.deltaHKJ} kJ
                  </text>

                  <text x="72" y="102" fontSize="9" fontWeight="700" fill="#475569">
                    Reactants
                  </text>
                  <text x="296" y="178" fontSize="9" fontWeight="700" textAnchor="middle" fill="#475569">
                    Products
                  </text>
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT CONTROL PANEL */}
        <div className="space-y-4 lg:col-span-5">
          {/* Play/Pause Time Controls */}
          <div className="rounded-3xl border border-orange-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-sm font-extrabold text-slate-800 dark:text-white">
                <Gauge className="h-4 w-4 text-orange-500" />
                کنترل زمان شبیه‌سازی
              </span>
              <span className="rounded-lg bg-orange-100 px-2 py-0.5 text-xs font-black text-orange-800 tabular-nums dark:bg-orange-950/60 dark:text-orange-300">
                t = {timeSec.toFixed(1)} s
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={60}
              step={0.5}
              value={timeSec}
              onChange={(e) => {
                setPlaying(false);
                setTimeSec(Number(e.target.value));
              }}
              className="chem-slider w-full bg-orange-200 text-orange-600 dark:bg-slate-700 dark:text-orange-400"
            />

            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  if (timeSec >= 59.5) setTimeSec(0);
                  setPlaying((p) => !p);
                }}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold text-white shadow-sm transition ${
                  playing ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>{playing ? 'توقف واکنش' : 'اجرای زنده واکنش'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setTimeSec(0);
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>از نو</span>
              </button>
            </div>
          </div>

          {/* Stoichiometry, Purity & Yield */}
          <div className="space-y-3 rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
            <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-800 dark:text-white">
              <Scale className="h-4 w-4 text-emerald-500" />
              جرم، درصد خلوص و بازده درصدی
            </h3>

            <div>
              <div className="mb-1 flex justify-between text-xs font-bold">
                <span className="text-slate-700 dark:text-slate-200">جرم {rxn.reactantA.labelFa}</span>
                <span className="tabular-nums text-rose-600 dark:text-rose-400">
                  {massAG.toFixed(1)} g ({res.nA0.toFixed(2)} mol خالص)
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={rxn.reactantA.maxMassG}
                step={0.5}
                value={massAG}
                onChange={(e) => setMassAG(Number(e.target.value))}
                className="chem-slider w-full bg-rose-200 text-rose-600 dark:bg-slate-700 dark:text-rose-400"
              />
            </div>

            {!rxn.singleReactant && (
              <div>
                <div className="mb-1 flex justify-between text-xs font-bold">
                  <span className="text-slate-700 dark:text-slate-200">جرم {rxn.reactantB.labelFa}</span>
                  <span className="tabular-nums text-amber-600 dark:text-amber-400">
                    {massBG.toFixed(1)} g ({res.nB0.toFixed(2)} mol)
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={rxn.reactantB.maxMassG}
                  step={0.5}
                  value={massBG}
                  onChange={(e) => setMassBG(Number(e.target.value))}
                  className="chem-slider w-full bg-amber-200 text-amber-600 dark:bg-slate-700 dark:text-amber-400"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <div className="mb-1 flex justify-between text-xs font-bold">
                  <span className="text-slate-600 dark:text-slate-300">درصد خلوص A</span>
                  <span className="tabular-nums text-indigo-600 dark:text-indigo-400">{purityAPercent}%</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  step={5}
                  value={purityAPercent}
                  onChange={(e) => setPurityAPercent(Number(e.target.value))}
                  className="chem-slider w-full bg-indigo-200 text-indigo-600 dark:bg-slate-700 dark:text-indigo-400"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs font-bold">
                  <span className="text-slate-600 dark:text-slate-300">بازده درصدی</span>
                  <span className="tabular-nums text-emerald-600 dark:text-emerald-400">{yieldPercent}%</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  step={5}
                  value={yieldPercent}
                  onChange={(e) => setYieldPercent(Number(e.target.value))}
                  className="chem-slider w-full bg-emerald-200 text-emerald-600 dark:bg-slate-700 dark:text-emerald-400"
                />
              </div>
            </div>
          </div>

          {/* Kinetic Factors: Temp, Surface Area, Catalyst */}
          <div className="space-y-3 rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
            <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-800 dark:text-white">
              <Flame className="h-4 w-4 text-rose-500" />
              عوامل مؤثر بر سرعت واکنش
            </h3>

            <div>
              <div className="mb-1 flex items-center justify-between text-xs font-bold">
                <span className="flex items-center gap-1 text-slate-700 dark:text-slate-200">
                  <Thermometer className="h-3.5 w-3.5 text-rose-500" />
                  دمای محیط واکنش
                </span>
                <span className="tabular-nums text-rose-600 dark:text-rose-400">{tempC}°C</span>
              </div>
              <input
                type="range"
                min={10}
                max={90}
                step={5}
                value={tempC}
                onChange={(e) => setTempC(Number(e.target.value))}
                className="chem-slider w-full bg-rose-200 text-rose-600 dark:bg-slate-700 dark:text-rose-400"
              />
            </div>

            {rxn.hasSolidSurface && (
              <div>
                <div className="mb-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                  سطح تماس جامد
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'powder', label: 'پودر نرم (سریع)' },
                      { id: 'chips', label: 'تکه متوسط' },
                      { id: 'ingot', label: 'شمش (کند)' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSurfaceArea(opt.id)}
                      className={`rounded-xl border py-1.5 text-[11px] font-bold transition ${
                        surfaceArea === opt.id
                          ? 'border-orange-500 bg-orange-50 text-orange-800 dark:bg-orange-950/60 dark:text-orange-300'
                          : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setCatalyst((c) => !c)}
              className={`flex w-full items-center justify-between rounded-2xl border p-3 text-right transition ${
                catalyst
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50'
                  : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center gap-2">
                <Zap className={`h-4 w-4 ${catalyst ? 'text-emerald-600' : 'text-slate-400'}`} />
                <div>
                  <div className="text-xs font-extrabold text-slate-800 dark:text-white">
                    کاتالیزگر ({rxn.catalystNameFa})
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    کاهش انرژی فعال‌سازی بدون تغییر <MathTex tex="\Delta H" />
                  </div>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-black ${
                  catalyst ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                }`}
              >
                {catalyst ? 'فعال' : 'خاموش'}
              </span>
            </button>

            {/* Live Formula Box */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/90 p-2.5 dark:border-slate-800 dark:bg-slate-800/70">
              <MathTex
                block
                tex={`\\bar{R} = \\frac{\\Delta n}{\\Delta t} = ${res.avgRateMolPerS.toFixed(4)}\\ \\text{mol/s}, \\quad Q = ${res.heatReleasedKJ.toFixed(1)}\\ \\text{kJ}`}
                className="text-xs text-slate-800 dark:text-slate-200"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
