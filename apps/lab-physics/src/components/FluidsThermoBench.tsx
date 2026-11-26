import React, { useState, useMemo, useRef } from 'react';
import {
  Droplets,
  Thermometer,
  Sparkles,
  Sliders,
  Plus,
  Minus,
  Gauge,
} from 'lucide-react';
import { MathTex } from './MathTex';
import {
  solveBuoyancy,
  solveHydrostaticPressure,
  solveCalorimeter,
  SUBSTANCES,
  SubstanceId,
  CalorimeterItem,
} from '../utils/physicsEngines';

type FluidsMode = 'buoyancy' | 'calorimeter';

interface FluidOption {
  id: string;
  nameFa: string;
  rho: number;
  fillTop: string;
  fillBottom: string;
}

const FLUIDS: FluidOption[] = [
  { id: 'water', nameFa: 'آب (1000)', rho: 1000, fillTop: 'rgba(56, 189, 248, 0.45)', fillBottom: 'rgba(2, 132, 199, 0.72)' },
  { id: 'oil', nameFa: 'نفت (800)', rho: 800, fillTop: 'rgba(251, 191, 36, 0.42)', fillBottom: 'rgba(217, 119, 6, 0.68)' },
  { id: 'glycerin', nameFa: 'گلیسیرین (1260)', rho: 1260, fillTop: 'rgba(52, 211, 153, 0.42)', fillBottom: 'rgba(5, 150, 105, 0.72)' },
  { id: 'mercury', nameFa: 'جیوه (13600)', rho: 13600, fillTop: 'rgba(203, 213, 225, 0.78)', fillBottom: 'rgba(100, 116, 139, 0.94)' },
];

const OBJECT_SAMPLES = [
  { nameFa: 'چوب', rho: 600, color: '#b45309' },
  { nameFa: 'یخ', rho: 917, color: '#7dd3fc' },
  { nameFa: 'آلومینیم', rho: 2700, color: '#94a3b8' },
  { nameFa: 'آهن', rho: 7870, color: '#475569' },
  { nameFa: 'طلا', rho: 19300, color: '#eab308' },
];

export const FluidsThermoBench: React.FC = () => {
  const [mode, setMode] = useState<FluidsMode>('buoyancy');
  const [activePresetId, setActivePresetId] = useState<string>('float-wood-ice');

  // Mode 1: Buoyancy & Hydrostatic Pressure
  const [fluidId, setFluidId] = useState('water');
  const [rhoObj, setRhoObj] = useState(917);
  const [volLiters, setVolLiters] = useState(2.5);
  const [probeDepthM, setProbeDepthM] = useState(2.0); // 0..5 m
  const [draggingProbe, setDraggingProbe] = useState(false);
  const tankSvgRef = useRef<SVGSVGElement | null>(null);

  // Mode 2: Multi-substance Calorimeter (2 or 3 items)
  const [useThirdItem, setUseThirdItem] = useState(false);
  const [items, setItems] = useState<CalorimeterItem[]>([
    { substance: 'ice', massKg: 0.5, tempC: -20 },
    { substance: 'water', massKg: 0.6, tempC: 40 },
    { substance: 'copper', massKg: 0.4, tempC: 180 },
  ]);

  const fluid = useMemo(() => FLUIDS.find((f) => f.id === fluidId) ?? FLUIDS[0], [fluidId]);
  const buoyancy = useMemo(() => solveBuoyancy(fluid.rho, rhoObj, volLiters, 9.8), [fluid.rho, rhoObj, volLiters]);
  const hydro = useMemo(() => solveHydrostaticPressure(fluid.rho, probeDepthM, 9.8), [fluid.rho, probeDepthM]);

  const activeCalItems = useMemo(() => (useThirdItem ? items : items.slice(0, 2)), [items, useThirdItem]);
  const calResult = useMemo(() => solveCalorimeter(activeCalItems), [activeCalItems]);

  const updateCalItem = (idx: number, patch: Partial<CalorimeterItem>) => {
    setItems((prev) =>
      prev.map((it, i) => {
        if (i !== idx) return it;
        const next = { ...it, ...patch };
        if (patch.substance) {
          const meta = SUBSTANCES[patch.substance];
          next.tempC = meta.defaultT;
          next.massKg = meta.defaultMass;
        }
        return next;
      })
    );
  };

  // Drag pressure gauge probe inside fluid tank
  const handleTankPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingProbe || !tankSvgRef.current) return;
    const rect = tankSvgRef.current.getBoundingClientRect();
    const svgY = ((e.clientY - rect.top) / rect.height) * 370;
    const surfaceY = 135;
    const bottomY = 335;
    const frac = Math.max(0, Math.min(1, (svgY - surfaceY) / (bottomY - surfaceY)));
    setProbeDepthM(Number((frac * 5.0).toFixed(2)));
  };

  // 4 Curated Presets
  const presets = useMemo(
    () => [
      {
        id: 'float-wood-ice',
        shortTitle: 'شناوری چوب و یخ',
        badge: 'دهم فصل ۲ — ارشمیدس',
        description:
          'یخ با چگالی ۹۱۷ در آب با چگالی ۱۰۰۰ شناور می‌ماند و دقیقاً ۹۱.۷٪ حجم آن زیر آب قرار می‌گیرد! وزن ظاهری روی نیروسنج صفر است زیرا نیروی شناوری با وزن برابر است.',
        apply: () => {
          setMode('buoyancy');
          setFluidId('water');
          setRhoObj(917);
          setVolLiters(2.5);
          setProbeDepthM(2.0);
        },
      },
      {
        id: 'sink-metal-mercury',
        shortTitle: 'فرورفتن فلز در آب/جیوه',
        badge: 'دهم فصل ۲ — چگالی',
        description:
          'آهن (۷۸۷۰) در آب کاملاً فرو می‌رود و نیروسنج وزن ظاهری آن را نشان می‌دهد، اما روی جیوه (۱۳۶۰۰) شناور می‌ماند! شاره را بین آب و جیوه جابه‌جا کنید و اختلاف فشار عمق را ببینید.',
        apply: () => {
          setMode('buoyancy');
          setFluidId('mercury');
          setRhoObj(7870);
          setVolLiters(2.0);
          setProbeDepthM(1.5);
        },
      },
      {
        id: 'ice-water-eq',
        shortTitle: 'تعادل گرمایی یخ و آب',
        badge: 'دهم فصل ۴ — تغییر حالت',
        description:
          'نیم کیلوگرم یخ منفی ۲۰ درجه با ۰.۶ کیلوگرم آب ۴۰ درجه مخلوط می‌شود. گرمای آب تنها برای ذوب بخشی از یخ کافی است و تعادل دقیقاً در دمای ۰°C با مخلوط یخ و آب برقرار می‌شود!',
        apply: () => {
          setMode('calorimeter');
          setUseThirdItem(false);
          setItems([
            { substance: 'ice', massKg: 0.5, tempC: -20 },
            { substance: 'water', massKg: 0.6, tempC: 40 },
            { substance: 'copper', massKg: 0.4, tempC: 180 },
          ]);
        },
      },
      {
        id: 'hot-metal-calorimeter',
        shortTitle: 'مخلوط فلز داغ در کالری‌سنج',
        badge: 'دهم فصل ۴ — گرماسنجی',
        description:
          '۰.۸ کیلوگرم مس داغ ۲۲۰ درجه درون ۰.۵ کیلوگرم آب ۲۰ درجه انداخته می‌شود. به‌دلیل ظرفیت گرمایی ویژه بسیار بالای آب (۴۲۰۰)، دمای تعادل نزدیک به دمای اولیه آب باقی می‌ماند!',
        apply: () => {
          setMode('calorimeter');
          setUseThirdItem(false);
          setItems([
            { substance: 'copper', massKg: 0.8, tempC: 220 },
            { substance: 'water', massKg: 0.5, tempC: 20 },
            { substance: 'ice', massKg: 0.2, tempC: -10 },
          ]);
        },
      },
    ],
    []
  );

  // Build Calorimeter Thermal Approach Curves for SVG chart
  const calChart = useMemo(() => {
    const temps = activeCalItems.map((it) => it.tempC).concat([calResult.finalTempC]);
    const tMin = Math.min(-20, ...temps) - 10;
    const tMax = Math.max(100, ...temps) + 15;
    const toY = (temp: number) => 126 - ((temp - tMin) / Math.max(1, tMax - tMin)) * 108;

    const curves = activeCalItems.map((it) => {
      const pts: string[] = [];
      for (let s = 0; s <= 40; s++) {
        const u = s / 40;
        const x = 38 + u * 304;
        // Smooth thermal exponential approach with plateau flattening at 0C or 100C for phase change
        let T = calResult.finalTempC + (it.tempC - calResult.finalTempC) * Math.exp(-4.2 * u);
        if (it.substance === 'ice' && calResult.finalTempC >= 0 && u > 0.22 && u < 0.62) {
          T = Math.min(0, T);
          if (u > 0.35) T = 0;
        }
        if (it.substance === 'steam' && calResult.finalTempC <= 100 && u > 0.22 && u < 0.62) {
          T = Math.max(100, T);
          if (u > 0.35) T = 100;
        }
        pts.push(`${x.toFixed(1)},${toY(T).toFixed(1)}`);
      }
      return { color: SUBSTANCES[it.substance].color, label: SUBSTANCES[it.substance].nameFa, pts: pts.join(' ') };
    });

    return { tMin, tMax, toY, curves };
  }, [activeCalItems, calResult.finalTempC]);

  const activePreset = presets.find((p) => p.id === activePresetId);

  const objectColor = useMemo(() => {
    if (rhoObj <= 700) return '#b45309';
    if (rhoObj <= 1050) return '#7dd3fc';
    if (rhoObj <= 3500) return '#94a3b8';
    if (rhoObj <= 10000) return '#475569';
    return '#eab308';
  }, [rhoObj]);

  return (
    <div className="space-y-4 pb-10">
      {/* Header */}
      <div className="rounded-3xl border border-amber-200/80 dark:border-slate-700/80 bg-gradient-to-l from-amber-50/90 via-white to-teal-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-teal-950/60 p-4 sm:p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-500 via-teal-500 to-emerald-600 text-white flex items-center justify-center shadow-md">
              <Droplets className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                  میز شاره‌ها، شناوری ارشمیدس و گرماسنجی
                </h2>
                <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-teal-100 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                  فیزیک دهم فصل ۲ و ۴
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                مخزن شاره با نیروسنج فنری و فشارسنج عمق‌سنج متحرک + گرماسنج آزاد مخلوط‌ها با حل دقیق تغییر حالت یخ، آب و بخار
              </p>
            </div>
          </div>
        </div>

        {/* 2 Sub-Mode Tabs */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {(
            [
              { id: 'buoyancy', label: '۱. مخزن شاره، شناوری و فشارسنج عمق', sub: 'نیروی شناوری ارشمیدس، وزن ظاهری و فشار هیدرواستاتیک', icon: Droplets },
              { id: 'calorimeter', label: '۲. گرماسنج آزاد مخلوط‌ها و تغییر حالت', sub: 'ترکیب ۲ تا ۳ ماده (یخ، آب، بخار و فلزات) با دمای تعادل دقیق', icon: Thermometer },
            ] as const
          ).map((m) => {
            const Icon = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`text-right p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
                  active
                    ? 'border-teal-600 bg-teal-600 text-white shadow-md shadow-teal-500/20'
                    : 'border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/70 text-slate-800 dark:text-slate-200 hover:border-teal-400'
                }`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${active ? 'bg-white/20' : 'bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-black truncate">{m.label}</div>
                  <div className={`text-[10.5px] truncate ${active ? 'text-teal-100' : 'text-slate-500 dark:text-slate-400'}`}>
                    {m.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Workbench Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left/Center Tactile Visual Stage (8 cols) */}
        <div className="xl:col-span-8 space-y-4">
          <div className="rounded-3xl border-2 border-amber-200/90 dark:border-slate-700 bg-[#fbf8f1] dark:bg-[#0b1220] overflow-hidden shadow-md">
            {/* Top Telemetry Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-amber-200/70 dark:border-slate-800 bg-amber-50/70 dark:bg-slate-900/80 text-xs font-bold">
              {mode === 'buoyancy' ? (
                <>
                  <div className="flex flex-wrap items-center gap-3" dir="ltr">
                    <span className="font-mono text-amber-700 dark:text-amber-300">W = {buoyancy.weightN.toFixed(1)} N</span>
                    <span className="font-mono text-cyan-700 dark:text-cyan-300">Fb = {buoyancy.buoyantForceN.toFixed(1)} N</span>
                    <span className="font-mono text-indigo-700 dark:text-indigo-300">W&apos; = {buoyancy.apparentWeightN.toFixed(1)} N</span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                      buoyancy.floats
                        ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                        : 'bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300'
                    }`}
                  >
                    {buoyancy.floats
                      ? `شناور (${(buoyancy.submergedFraction * 100).toFixed(1)}٪ زیر شاره)`
                      : 'غوطه‌ور / فرورفته در ته مخزن (۱۰۰٪)'}
                  </span>
                </>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-3" dir="ltr">
                    <span className="font-mono text-rose-700 dark:text-rose-300">Teq = {calResult.finalTempC.toFixed(2)} °C</span>
                    {calResult.totalH2OMassKg > 0 && (
                      <>
                        <span className="font-mono text-sky-700 dark:text-sky-300">Ice: {calResult.icePct.toFixed(0)}%</span>
                        <span className="font-mono text-blue-700 dark:text-blue-300">Water: {calResult.waterPct.toFixed(0)}%</span>
                        <span className="font-mono text-slate-600 dark:text-slate-300">Steam: {calResult.steamPct.toFixed(0)}%</span>
                      </>
                    )}
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-teal-100 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300">
                    {calResult.regime === 'ice_water_mix'
                      ? 'توقف در نقطه ذوب ۰°C (یخ + آب)'
                      : calResult.regime === 'water_steam_mix'
                      ? 'توقف در نقطه جوش ۱۰۰°C (آب + بخار)'
                      : calResult.regime === 'solid_ice'
                      ? 'فاز نهایی: کاملاً یخ'
                      : calResult.regime === 'steam'
                      ? 'فاز نهایی: کاملاً بخار'
                      : calResult.regime === 'metals_only'
                      ? 'تعادل گرمایی بین فلزات'
                      : 'فاز نهایی: آب مایع'}
                  </span>
                </>
              )}
            </div>

            {/* Interactive SVG Viewport */}
            <div dir="ltr" className="w-full overflow-x-auto select-none touch-none">
              {mode === 'buoyancy' ? (
                <svg
                  ref={tankSvgRef}
                  viewBox="0 0 740 370"
                  className="w-full h-auto min-w-[580px] block"
                  onPointerMove={handleTankPointerMove}
                  onPointerUp={() => setDraggingProbe(false)}
                  onPointerLeave={() => setDraggingProbe(false)}
                >
                  <defs>
                    <pattern id="fluidGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" strokeWidth="0.6" className="text-amber-900/10 dark:text-sky-400/10" />
                    </pattern>
                    <linearGradient id="fluidFillGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={fluid.fillTop} />
                      <stop offset="100%" stopColor={fluid.fillBottom} />
                    </linearGradient>
                    <marker id="flArrW" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
                    </marker>
                    <marker id="flArrB" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#06b6d4" />
                    </marker>
                  </defs>
                  <rect x="0" y="0" width="740" height="370" fill="url(#fluidGrid)" />

                  {(() => {
                    const tankX = 110;
                    const tankW = 360;
                    const tankTop = 95;
                    const tankBottom = 338;
                    // Base liquid surface at y=155, rises visibly with submerged volume!
                    const risePx = Math.min(34, buoyancy.submergedVolumeM3 * 3600);
                    const surfaceY = 158 - risePx;

                    // Block size scales slightly with volume
                    const blockSize = 54 + Math.min(32, volLiters * 3.2);
                    const blockX = tankX + 125;
                    const blockY = buoyancy.floats
                      ? surfaceY - blockSize * (1 - buoyancy.submergedFraction)
                      : tankBottom - blockSize - 10;

                    // Pressure probe depth mapped to [surfaceY .. tankBottom-6]
                    const probeY = surfaceY + (probeDepthM / 5.0) * (tankBottom - 8 - surfaceY);
                    const probeX = tankX + tankW - 55;

                    // Analog pressure dial needle angle (-120 deg to +120 deg)
                    const gaugeFrac = Math.min(1, hydro.gaugeKPa / 400);
                    const needleAng = (-120 + gaugeFrac * 240) * (Math.PI / 180);

                    return (
                      <g>
                        {/* Spring Scale Overhead Assembly */}
                        <rect x={blockX - 42} y="10" width="84" height="34" rx="8" fill="#1e293b" stroke="#475569" strokeWidth="2" />
                        <text x={blockX} y="24" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#94a3b8" fontFamily="monospace">
                          SCALE W&apos;
                        </text>
                        <text x={blockX} y="38" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#34d399" fontFamily="monospace">
                          {buoyancy.apparentWeightN.toFixed(1)} N
                        </text>
                        <line
                          x1={blockX}
                          y1="44"
                          x2={blockX}
                          y2={blockY}
                          stroke={buoyancy.floats ? '#94a3b8' : '#0f172a'}
                          strokeWidth="2.2"
                          strokeDasharray={buoyancy.floats ? '4 4' : undefined}
                        />

                        {/* Fluid Body inside Glass Tank */}
                        <rect
                          x={tankX + 3}
                          y={surfaceY}
                          width={tankW - 6}
                          height={tankBottom - surfaceY}
                          fill="url(#fluidFillGrad)"
                        />
                        {/* Liquid Surface Meniscus */}
                        <line x1={tankX + 3} y1={surfaceY} x2={tankX + tankW - 3} y2={surfaceY} stroke="#ffffff" strokeWidth="2.5" opacity="0.8" />

                        {/* Depth ruler ticks along tank left wall */}
                        {[0, 1, 2, 3, 4, 5].map((m) => {
                          const ty = surfaceY + (m / 5) * (tankBottom - 8 - surfaceY);
                          return (
                            <g key={m}>
                              <line x1={tankX - 6} y1={ty} x2={tankX + 10} y2={ty} stroke="#334155" strokeWidth="1.8" />
                              <text x={tankX - 12} y={ty + 4} textAnchor="end" fontSize="9.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300" fontFamily="monospace">
                                {m}m
                              </text>
                            </g>
                          );
                        })}

                        {/* Floating / Sinking Block */}
                        <rect
                          x={blockX - blockSize / 2}
                          y={blockY}
                          width={blockSize}
                          height={blockSize}
                          rx="7"
                          fill={objectColor}
                          stroke="#0f172a"
                          strokeWidth="2.4"
                        />
                        <text x={blockX} y={blockY + blockSize / 2 - 2} textAnchor="middle" fontSize="11" fontWeight="900" fill="#ffffff" fontFamily="monospace">
                          {rhoObj}
                        </text>
                        <text x={blockX} y={blockY + blockSize / 2 + 12} textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#f8fafc" fontFamily="monospace">
                          kg/m³
                        </text>

                        {/* Weight Vector W (down) */}
                        <line
                          x1={blockX - 14}
                          y1={blockY + blockSize / 2}
                          x2={blockX - 14}
                          y2={Math.min(358, blockY + blockSize / 2 + 54)}
                          stroke="#f59e0b"
                          strokeWidth="3.2"
                          markerEnd="url(#flArrW)"
                        />
                        {/* Buoyant Force Vector Fb (up) */}
                        <line
                          x1={blockX + 14}
                          y1={blockY + blockSize / 2}
                          x2={blockX + 14}
                          y2={Math.max(48, blockY + blockSize / 2 - 54 * Math.min(1.1, buoyancy.buoyantForceN / Math.max(1, buoyancy.weightN)))}
                          stroke="#06b6d4"
                          strokeWidth="3.2"
                          markerEnd="url(#flArrB)"
                        />

                        {/* Glass Tank Walls */}
                        <path
                          d={`M ${tankX} ${tankTop} L ${tankX} ${tankBottom} L ${tankX + tankW} ${tankBottom} L ${tankX + tankW} ${tankTop}`}
                          fill="none"
                          stroke="#334155"
                          strokeWidth="5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />

                        {/* Draggable Depth Pressure Probe */}
                        <g
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            setDraggingProbe(true);
                          }}
                          className="cursor-ns-resize"
                        >
                          {/* Tube connecting probe to gauge */}
                          <path
                            d={`M ${probeX} ${probeY} L ${probeX} 70 L 602 70 L 602 126`}
                            fill="none"
                            stroke="#475569"
                            strokeWidth="3.5"
                            strokeLinejoin="round"
                          />
                          <circle cx={probeX} cy={probeY} r="14" fill="#ef4444" stroke="#ffffff" strokeWidth="2.5" />
                          <text x={probeX} y={probeY + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff" fontFamily="monospace">
                            P
                          </text>
                        </g>

                        {/* Analog + Digital Pressure Gauge Panel (Right side) */}
                        <g transform="translate(602, 188)">
                          <circle cx="0" cy="0" r="64" fill="#0f172a" stroke="#475569" strokeWidth="4" />
                          <circle cx="0" cy="0" r="54" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
                          {/* Dial ticks */}
                          {[-120, -60, 0, 60, 120].map((deg) => {
                            const r = (deg - 90) * (Math.PI / 180);
                            return (
                              <line
                                key={deg}
                                x1={42 * Math.cos(r)}
                                y1={42 * Math.sin(r)}
                                x2={52 * Math.cos(r)}
                                y2={52 * Math.sin(r)}
                                stroke="#94a3b8"
                                strokeWidth="2"
                              />
                            );
                          })}
                          {/* Needle */}
                          <line
                            x1="0"
                            y1="0"
                            x2={42 * Math.sin(needleAng)}
                            y2={-42 * Math.cos(needleAng)}
                            stroke="#ef4444"
                            strokeWidth="3"
                            strokeLinecap="round"
                          />
                          <circle cx="0" cy="0" r="5" fill="#f8fafc" />
                          <text x="0" y="28" textAnchor="middle" fontSize="11" fontWeight="900" fill="#38bdf8" fontFamily="monospace">
                            {hydro.absoluteKPa.toFixed(1)} kPa
                          </text>
                          <text x="0" y="42" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#fbbf24" fontFamily="monospace">
                            {hydro.absoluteAtm.toFixed(2)} atm
                          </text>
                        </g>

                        <rect x="524" y="270" width="158" height="58" rx="12" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
                        <text x="603" y="290" textAnchor="middle" fontSize="10" fontWeight="700" fill="#94a3b8" fontFamily="monospace">
                          Depth h = {probeDepthM.toFixed(2)} m
                        </text>
                        <text x="603" y="308" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#34d399" fontFamily="monospace">
                          ρgh = {hydro.gaugeKPa.toFixed(1)} kPa
                        </text>
                        <text x="603" y="322" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#cbd5e1">
                          Drag red P probe vertically
                        </text>
                      </g>
                    );
                  })()}
                </svg>
              ) : (
                /* Calorimeter Vessel + Animated Thermometer SVG */
                <svg viewBox="0 0 740 350" className="w-full h-auto min-w-[580px] block">
                  <defs>
                    <pattern id="calGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" strokeWidth="0.6" className="text-amber-900/10 dark:text-sky-400/10" />
                    </pattern>
                  </defs>
                  <rect x="0" y="0" width="740" height="350" fill="url(#calGrid)" />

                  {(() => {
                    const tempClamped = Math.max(-40, Math.min(160, calResult.finalTempC));
                    const thermFrac = (tempClamped + 40) / 200; // 0..-40C to 1..160C
                    const mercH = 18 + thermFrac * 185;
                    const mercColor =
                      calResult.finalTempC <= 0 ? '#0284c7' : calResult.finalTempC < 60 ? '#f59e0b' : '#ef4444';
                    const hasMetal = activeCalItems.some((it) => !SUBSTANCES[it.substance].isH2O);
                    const metalSample = activeCalItems.find((it) => !SUBSTANCES[it.substance].isH2O);

                    return (
                      <g>
                        {/* Insulated Calorimeter Outer Jacket */}
                        <rect x="112" y="76" width="276" height="236" rx="18" fill="#334155" stroke="#0f172a" strokeWidth="3" />
                        {/* Inner Vessel Chamber */}
                        <rect x="134" y="96" width="232" height="196" rx="10" fill="#f8fafc" stroke="#64748b" strokeWidth="2" />

                        {/* Liquid Water Fill */}
                        {calResult.waterPct > 1 && (
                          <rect
                            x="136"
                            y={290 - Math.max(28, (calResult.waterPct / 100) * 145)}
                            width="228"
                            height={Math.max(28, (calResult.waterPct / 100) * 145)}
                            rx="6"
                            fill="rgba(14, 165, 233, 0.55)"
                          />
                        )}

                        {/* Ice Cubes Floating / Solid Ice */}
                        {calResult.icePct > 1 &&
                          Array.from({ length: Math.max(1, Math.min(6, Math.round(calResult.icePct / 16))) }, (_, idx) => (
                            <rect
                              key={idx}
                              x={152 + idx * 34}
                              y={calResult.waterPct > 5 ? 148 + (idx % 2) * 8 : 220 - (idx % 2) * 18}
                              width="26"
                              height="26"
                              rx="5"
                              fill="#bae6fd"
                              stroke="#0284c7"
                              strokeWidth="2"
                            />
                          ))}

                        {/* Rising Steam Plumes */}
                        {calResult.steamPct > 1 && (
                          <g opacity={Math.min(0.95, 0.35 + calResult.steamPct / 100)}>
                            {[175, 225, 275, 325].map((sx) => (
                              <path
                                key={sx}
                                d={`M ${sx} 156 Q ${sx - 10} 135 ${sx} 118 T ${sx} 96`}
                                fill="none"
                                stroke="#94a3b8"
                                strokeWidth="3.5"
                                strokeLinecap="round"
                              />
                            ))}
                          </g>
                        )}

                        {/* Submerged Metal Block if any metal is included */}
                        {hasMetal && metalSample && (
                          <g>
                            <rect
                              x="208"
                              y="236"
                              width="84"
                              height="46"
                              rx="6"
                              fill={SUBSTANCES[metalSample.substance].color}
                              stroke="#0f172a"
                              strokeWidth="2.2"
                            />
                            <text x="250" y="263" textAnchor="middle" fontSize="11" fontWeight="900" fill="#ffffff" fontFamily="monospace">
                              {metalSample.massKg.toFixed(2)} kg
                            </text>
                          </g>
                        )}

                        {/* Insulated Lid */}
                        <rect x="104" y="64" width="292" height="20" rx="8" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
                        <text x="250" y="78" textAnchor="middle" fontSize="10" fontWeight="800" fill="#e2e8f0" fontFamily="monospace">
                          ADIABATIC CALORIMETER (ΣQ = 0)
                        </text>

                        {/* Large Digital + Mercury Thermometer */}
                        <g transform="translate(476, 48)">
                          <rect x="-14" y="0" width="28" height="225" rx="14" fill="#f1f5f9" stroke="#334155" strokeWidth="2.5" />
                          <circle cx="0" cy="236" r="24" fill={mercColor} stroke="#334155" strokeWidth="2.5" />
                          <rect x="-6" y={222 - mercH} width="12" height={mercH + 8} rx="5" fill={mercColor} />
                          {[-40, 0, 50, 100, 150].map((tickT) => {
                            const ty = 222 - (18 + ((tickT + 40) / 200) * 185);
                            return (
                              <g key={tickT}>
                                <line x1="14" y1={ty} x2="26" y2={ty} stroke="#475569" strokeWidth="1.8" />
                                <text x="32" y={ty + 4} fontSize="10" fontWeight="800" className="fill-slate-700 dark:fill-slate-300" fontFamily="monospace">
                                  {tickT}°C
                                </text>
                              </g>
                            );
                          })}
                        </g>

                        {/* Digital Equilibrium Readout Card */}
                        <rect x="568" y="88" width="150" height="86" rx="16" fill="#0f172a" stroke="#334155" strokeWidth="2" />
                        <text x="643" y="112" textAnchor="middle" fontSize="10" fontWeight="700" fill="#94a3b8" fontFamily="monospace">
                          EQUILIBRIUM TEMP
                        </text>
                        <text x="643" y="144" textAnchor="middle" fontSize="22" fontWeight="900" fill={mercColor} fontFamily="monospace">
                          {calResult.finalTempC.toFixed(1)}°C
                        </text>
                        <text x="643" y="164" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#cbd5e1" fontFamily="monospace">
                          {(calResult.finalTempC + 273.15).toFixed(1)} K
                        </text>

                        {/* Phase Composition Pills */}
                        {calResult.totalH2OMassKg > 0 && (
                          <g transform="translate(568, 194)">
                            <rect x="0" y="0" width="150" height="98" rx="14" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
                            <text x="75" y="20" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#94a3b8" fontFamily="monospace">
                              H2O FINAL PHASES
                            </text>
                            <text x="14" y="42" fontSize="10.5" fontWeight="800" fill="#7dd3fc" fontFamily="monospace">
                              Ice: {calResult.icePct.toFixed(1)}% ({calResult.iceMassKg.toFixed(2)}kg)
                            </text>
                            <text x="14" y="64" fontSize="10.5" fontWeight="800" fill="#38bdf8" fontFamily="monospace">
                              Water: {calResult.waterPct.toFixed(1)}% ({calResult.waterMassKg.toFixed(2)}kg)
                            </text>
                            <text x="14" y="86" fontSize="10.5" fontWeight="800" fill="#cbd5e1" fontFamily="monospace">
                              Steam: {calResult.steamPct.toFixed(1)}% ({calResult.steamMassKg.toFixed(2)}kg)
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  })()}
                </svg>
              )}
            </div>
          </div>

          {/* Calorimeter Thermal Mixing Curve Card */}
          {mode === 'calorimeter' && (
            <div className="rounded-3xl border border-slate-200 dark:border-slate-700/80 bg-slate-950 text-white p-4 shadow-sm space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold flex items-center gap-2">
                  <Thermometer className="w-4 h-4 text-amber-400" />
                  منحنی رسیدن به تعادل گرمایی (با فلات تغییر حالت در ۰°C و ۱۰۰°C)
                </span>
                <span dir="ltr" className="text-xs font-mono font-bold text-emerald-300">
                  Teq = {calResult.finalTempC.toFixed(2)} °C
                </span>
              </div>

              <div dir="ltr">
                <svg viewBox="0 0 360 140" className="w-full h-auto rounded-xl bg-slate-900 border border-slate-800">
                  {/* 0C and 100C reference lines */}
                  {[0, 100].map((refT) => {
                    const y = calChart.toY(refT);
                    if (y < 14 || y > 130) return null;
                    return (
                      <g key={refT}>
                        <line x1="38" y1={y} x2="344" y2={y} stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
                        <text x="34" y={y + 3} textAnchor="end" fontSize="8" fill="#64748b" fontFamily="monospace">{refT}°</text>
                      </g>
                    );
                  })}
                  {/* Final equilibrium dashed line */}
                  <line x1="38" y1={calChart.toY(calResult.finalTempC)} x2="344" y2={calChart.toY(calResult.finalTempC)} stroke="#10b981" strokeWidth="1.4" strokeDasharray="5 3" />

                  {calChart.curves.map((c, idx) => (
                    <polyline key={idx} fill="none" stroke={c.color} strokeWidth="2.4" points={c.pts} />
                  ))}
                </svg>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold">
                {activeCalItems.map((it, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: SUBSTANCES[it.substance].color }} />
                    <span>{SUBSTANCES[it.substance].nameFa}:</span>
                    <span dir="ltr" className="font-mono text-slate-300">
                      Q = {(calResult.itemHeatJ[idx] / 1000).toFixed(1)} kJ
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Active Preset Tip */}
          {activePreset && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-xs text-slate-600 dark:text-slate-300 leading-6 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-teal-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold text-slate-800 dark:text-white">{activePreset.shortTitle}: </span>
                {activePreset.description}
              </div>
            </div>
          )}
        </div>

        {/* Right Side Controls & Live KaTeX (4 cols) */}
        <div className="xl:col-span-4 space-y-4">
          <div className="rounded-3xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-black text-slate-800 dark:text-white">
                <Sliders className="w-4 h-4 text-teal-500" />
                <span>{mode === 'buoyancy' ? 'تنظیم شاره، جسم و فشارسنج' : 'مواد داخل گرماسنج'}</span>
              </div>
              {mode === 'calorimeter' && (
                <button
                  type="button"
                  onClick={() => setUseThirdItem((v) => !v)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 text-[11px] font-bold cursor-pointer"
                >
                  {useThirdItem ? <Minus className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                  {useThirdItem ? 'حذف ماده سوم' : 'افزودن ماده سوم'}
                </button>
              )}
            </div>

            {mode === 'buoyancy' ? (
              <div className="space-y-3.5">
                {/* Fluid Selector */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-500">انتخاب شاره مخزن:</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {FLUIDS.map((fl) => (
                      <button
                        key={fl.id}
                        type="button"
                        onClick={() => setFluidId(fl.id)}
                        className={`py-1.5 px-2 rounded-xl text-[11px] font-bold border cursor-pointer ${
                          fluidId === fl.id
                            ? 'border-teal-600 bg-teal-600 text-white'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {fl.nameFa}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quick Object Material Presets */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-500">جنس پیشنهادی جسم:</div>
                  <div className="flex flex-wrap gap-1">
                    {OBJECT_SAMPLES.map((ob) => (
                      <button
                        key={ob.nameFa}
                        type="button"
                        onClick={() => setRhoObj(ob.rho)}
                        className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold border cursor-pointer ${
                          rhoObj === ob.rho
                            ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                            : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {ob.nameFa}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Object Density */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>چگالی جسم (ρ_obj)</span>
                    <span dir="ltr" className="font-mono text-indigo-600 dark:text-indigo-400">{rhoObj} kg/m³</span>
                  </div>
                  <input type="range" dir="ltr" min={200} max={20000} step={50} value={rhoObj} onChange={(e) => setRhoObj(parseFloat(e.target.value))} className="w-full accent-indigo-600" />
                </div>

                {/* Object Volume */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>حجم جسم (V)</span>
                    <span dir="ltr" className="font-mono text-teal-600 dark:text-teal-400">{volLiters.toFixed(1)} L</span>
                  </div>
                  <input type="range" dir="ltr" min={0.5} max={10} step={0.5} value={volLiters} onChange={(e) => setVolLiters(parseFloat(e.target.value))} className="w-full accent-teal-600" />
                </div>

                {/* Probe Depth Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>عمق فشارسنج متحرک (h)</span>
                    <span dir="ltr" className="font-mono text-rose-600 dark:text-rose-400">{probeDepthM.toFixed(2)} m</span>
                  </div>
                  <input type="range" dir="ltr" min={0} max={5} step={0.05} value={probeDepthM} onChange={(e) => setProbeDepthM(parseFloat(e.target.value))} className="w-full accent-rose-600" />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {activeCalItems.map((it, idx) => {
                  const meta = SUBSTANCES[it.substance];
                  return (
                    <div key={idx} className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black text-slate-800 dark:text-white">ماده {idx + 1}</span>
                        <select
                          value={it.substance}
                          onChange={(e) => updateCalItem(idx, { substance: e.target.value as SubstanceId })}
                          className="rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 px-2 py-1 text-xs font-bold text-slate-800 dark:text-white"
                        >
                          {Object.values(SUBSTANCES).map((sub) => (
                            <option key={sub.id} value={sub.id}>
                              {sub.nameFa} (c={sub.c})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-bold">
                          <span>جرم (m)</span>
                          <span dir="ltr" className="font-mono text-teal-600 dark:text-teal-400">{it.massKg.toFixed(2)} kg</span>
                        </div>
                        <input
                          type="range"
                          dir="ltr"
                          min={0.05}
                          max={2.5}
                          step={0.05}
                          value={it.massKg}
                          onChange={(e) => updateCalItem(idx, { massKg: parseFloat(e.target.value) })}
                          className="w-full accent-teal-600"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-bold">
                          <span>دمای اولیه (θ)</span>
                          <span dir="ltr" className="font-mono text-amber-600 dark:text-amber-400">{it.tempC.toFixed(0)} °C</span>
                        </div>
                        <input
                          type="range"
                          dir="ltr"
                          min={meta.tMin}
                          max={meta.tMax}
                          step={1}
                          value={it.tempC}
                          onChange={(e) => updateCalItem(idx, { tempC: parseFloat(e.target.value) })}
                          className="w-full accent-amber-600"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Live KaTeX Formula Card */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-2.5">
            <div className="text-xs font-extrabold text-teal-700 dark:text-teal-300 flex items-center gap-1.5">
              <Gauge className="w-4 h-4" />
              <span>روابط فیزیکی زنده</span>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 space-y-2 text-xs">
              {mode === 'buoyancy' ? (
                <>
                  <MathTex tex={'F_b = \\rho_f V_{\\text{sub}} g, \\qquad P = P_0 + \\rho_f g h'} block />
                  <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 text-teal-700 dark:text-teal-300">
                    <MathTex
                      tex={`\\frac{V_{\\text{sub}}}{V} = ${(buoyancy.submergedFraction * 100).toFixed(1)}\\%, \\quad P = ${hydro.absoluteKPa.toFixed(1)}\\;\\text{kPa} = ${hydro.absoluteAtm.toFixed(2)}\\;\\text{atm}`}
                      block
                    />
                  </div>
                </>
              ) : (
                <>
                  <MathTex tex={'\\sum Q_i = 0, \\quad Q = m c \\Delta\\theta, \\quad Q_{\\text{فاز}} = m L'} block />
                  <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 text-teal-700 dark:text-teal-300">
                    <MathTex
                      tex={`L_F = 334\\;\\text{kJ/kg}, \\quad L_V = 2260\\;\\text{kJ/kg} \\implies \\theta_{\\text{eq}} = ${calResult.finalTempC.toFixed(2)}^\\circ\\text{C}`}
                      block
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 4 Curated Presets Strip */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
        <div className="text-xs sm:text-sm font-black text-slate-800 dark:text-white flex items-center gap-2">
          <Droplets className="w-4 h-4 text-teal-500" />
          <span>آزمایش‌های آماده شاره‌ها و گرماسنجی:</span>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {presets.map((pr) => {
            const active = activePresetId === pr.id;
            return (
              <button
                key={pr.id}
                type="button"
                onClick={() => {
                  setActivePresetId(pr.id);
                  pr.apply();
                }}
                className={`text-right p-3 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                  active
                    ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/60 ring-2 ring-teal-500/20'
                    : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/60 hover:border-teal-400'
                }`}
              >
                <span className="text-[10px] font-bold text-teal-600 dark:text-teal-400">{pr.badge}</span>
                <span className="text-xs font-extrabold text-slate-900 dark:text-white leading-snug">{pr.shortTitle}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
