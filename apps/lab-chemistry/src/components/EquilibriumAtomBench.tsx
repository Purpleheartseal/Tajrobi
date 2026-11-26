import React, { useEffect, useMemo, useState } from 'react';
import {
  Atom,
  ArrowLeftRight,
  Flame,
  Snowflake,
  Minimize2,
  Maximize2,
  Plus,
  Minus,
  RotateCcw,
  Zap,
  Shapes,
  AlertTriangle,
  Eye,
} from 'lucide-react';
import { MathTex } from './MathTex';
import {
  EQUILIBRIUM_SYSTEMS,
  EquilibriumSystemId,
  VSEPR_MOLECULES,
  getEquilibriumSystem,
  solveEquilibrium,
  getAtomConfig,
  clamp,
} from '../utils/chemEngine';

type SubMode = 'equilibrium' | 'atom_vsepr';
type AtomSubTab = 'atom' | 'vsepr';

interface HistorySample {
  step: number;
  cA: number;
  cB: number;
  cC: number;
}

function buildInitialEquilibriumState(sysId: EquilibriumSystemId) {
  const sys = getEquilibriumSystem(sysId);
  const solved = solveEquilibrium(sysId, sys.defaultMoles, sys.defaultVolL, sys.tRefK);
  const eqC = solved.eqConc;
  const history: HistorySample[] = [
    { step: 0, cA: eqC[0], cB: eqC[1], cC: eqC[2] },
    { step: 1, cA: eqC[0], cB: eqC[1], cC: eqC[2] },
    { step: 2, cA: eqC[0], cB: eqC[1], cC: eqC[2] },
  ];
  return {
    moles: solved.eqMoles,
    volumeL: sys.defaultVolL,
    tempK: sys.tRefK,
    history,
    lastEventFa: 'سیستم در حالت تعادل اولیه پایدار است.',
  };
}

export const EquilibriumAtomBench: React.FC = () => {
  const [mode, setMode] = useState<SubMode>('equilibrium');

  // --- Mode 1: Le Chatelier Equilibrium State ---
  const [sysId, setSysId] = useState<EquilibriumSystemId>('no2_dimer');
  const [eqState, setEqState] = useState(() => buildInitialEquilibriumState('no2_dimer'));
  const [catalyst, setCatalyst] = useState<boolean>(false);
  const [relaxFrac, setRelaxFrac] = useState<number>(1); // 0 right after disturbance -> 1 settled
  const [disturbedStart, setDisturbedStart] = useState<[number, number, number]>(eqState.moles);

  // --- Mode 2: Atom Builder & VSEPR State ---
  const [atomSubTab, setAtomSubTab] = useState<AtomSubTab>('atom');
  const [atomicZ, setAtomicZ] = useState<number>(24); // Starts on Cr exception to amaze immediately!
  const [vseprId, setVseprId] = useState<string>('h2o');
  const [rotYDeg, setRotYDeg] = useState<number>(22);
  const [rotXDeg, setRotXDeg] = useState<number>(16);
  const [showLonePairs, setShowLonePairs] = useState<boolean>(true);
  const [showDipoles, setShowDipoles] = useState<boolean>(true);

  const sys = getEquilibriumSystem(sysId);

  const switchSystem = (nextId: EquilibriumSystemId) => {
    const fresh = buildInitialEquilibriumState(nextId);
    setSysId(nextId);
    setEqState(fresh);
    setDisturbedStart(fresh.moles);
    setRelaxFrac(1);
  };

  const solvedEq = useMemo(
    () => solveEquilibrium(sysId, disturbedStart, eqState.volumeL, eqState.tempK),
    [sysId, disturbedStart, eqState.volumeL, eqState.tempK]
  );

  // Animate smooth relaxation after disturbance (catalyst makes it 2.4x faster!)
  useEffect(() => {
    if (relaxFrac >= 1) return;
    const stepSize = catalyst ? 0.14 : 0.06;
    const timer = setInterval(() => {
      setRelaxFrac((prev) => {
        const next = Math.min(1, prev + stepSize);
        if (next >= 1) {
          setEqState((cur) => ({ ...cur, moles: solvedEq.eqMoles }));
        }
        return next;
      });
    }, 65);
    return () => clearInterval(timer);
  }, [relaxFrac, catalyst, solvedEq.eqMoles]);

  // Live interpolated moles during re-equilibration
  const liveMoles: [number, number, number] = useMemo(() => {
    const u = 1 - Math.pow(1 - clamp(relaxFrac, 0, 1), 2.2);
    return [
      disturbedStart[0] + (solvedEq.eqMoles[0] - disturbedStart[0]) * u,
      disturbedStart[1] + (solvedEq.eqMoles[1] - disturbedStart[1]) * u,
      disturbedStart[2] + (solvedEq.eqMoles[2] - disturbedStart[2]) * u,
    ];
  }, [disturbedStart, solvedEq.eqMoles, relaxFrac]);

  const liveConc: [number, number, number] = [
    liveMoles[0] / eqState.volumeL,
    liveMoles[1] / eqState.volumeL,
    liveMoles[2] / eqState.volumeL,
  ];

  // Apply disturbance helper
  const applyDisturbance = (
    labelFa: string,
    updater: (cur: { moles: [number, number, number]; volumeL: number; tempK: number }) => {
      moles: [number, number, number];
      volumeL: number;
      tempK: number;
    }
  ) => {
    const baseMoles = liveMoles;
    const updated = updater({ moles: baseMoles, volumeL: eqState.volumeL, tempK: eqState.tempK });
    const nextSolved = solveEquilibrium(sysId, updated.moles, updated.volumeL, updated.tempK);

    // Append sharp disturbance point + smooth re-equilibration curve to history
    const prevHist = eqState.history.slice(-14);
    const baseStep = prevHist.length > 0 ? prevHist[prevHist.length - 1].step : 0;
    const nextHist: HistorySample[] = [
      ...prevHist,
      {
        step: baseStep + 0.15,
        cA: nextSolved.initialConc[0],
        cB: nextSolved.initialConc[1],
        cC: nextSolved.initialConc[2],
      },
      {
        step: baseStep + 1.1,
        cA: nextSolved.initialConc[0] + (nextSolved.eqConc[0] - nextSolved.initialConc[0]) * 0.55,
        cB: nextSolved.initialConc[1] + (nextSolved.eqConc[1] - nextSolved.initialConc[1]) * 0.55,
        cC: nextSolved.initialConc[2] + (nextSolved.eqConc[2] - nextSolved.initialConc[2]) * 0.55,
      },
      {
        step: baseStep + 2.4,
        cA: nextSolved.eqConc[0],
        cB: nextSolved.eqConc[1],
        cC: nextSolved.eqConc[2],
      },
    ];

    setDisturbedStart(updated.moles);
    setEqState({
      moles: nextSolved.eqMoles,
      volumeL: updated.volumeL,
      tempK: updated.tempK,
      history: nextHist,
      lastEventFa: labelFa,
    });
    setRelaxFrac(0);
  };

  // Gas color for N2O4 <-> 2 NO2 (brown intensity proportional to live [NO2])
  const no2BrownAlpha = clamp(liveConc[2] / 2.2, 0.06, 0.88);
  const pistonY = clamp(24 + ((4.0 - eqState.volumeL) / 3.2) * 86, 24, 114);

  // Concentration-vs-Time Chart helpers
  const eW = 420;
  const eH = 210;
  const ePadL = 42;
  const ePadR = 16;
  const ePadT = 16;
  const ePadB = 30;
  const ePlotW = eW - ePadL - ePadR;
  const ePlotH = eH - ePadT - ePadB;
  const hist = eqState.history;
  const minStep = hist[0]?.step ?? 0;
  const maxStep = Math.max(hist[hist.length - 1]?.step ?? 3, minStep + 3);
  const maxC = Math.max(
    1.5,
    ...hist.flatMap((h) => [h.cA, h.cB, h.cC])
  ) * 1.15;
  const ex = (s: number) => ePadL + ((s - minStep) / (maxStep - minStep)) * ePlotW;
  const ey = (c: number) => ePadT + ((maxC - clamp(c, 0, maxC)) / maxC) * ePlotH;

  // --- Atom & VSEPR computations ---
  const atomConfig = useMemo(() => getAtomConfig(atomicZ), [atomicZ]);
  const vseprMol = useMemo(
    () => VSEPR_MOLECULES.find((m) => m.id === vseprId) ?? VSEPR_MOLECULES[1],
    [vseprId]
  );

  // 3D rotation helper for VSEPR SVG
  const project3D = (x: number, y: number, z: number) => {
    const ry = (rotYDeg * Math.PI) / 180;
    const rx = (rotXDeg * Math.PI) / 180;
    const x1 = x * Math.cos(ry) + z * Math.sin(ry);
    const z1 = -x * Math.sin(ry) + z * Math.cos(ry);
    const y2 = y * Math.cos(rx) - z1 * Math.sin(rx);
    const z2 = y * Math.sin(rx) + z1 * Math.cos(rx);
    const scale = 68 * (1 + z2 * 0.14);
    return { sx: 170 + x1 * scale, sy: 140 + y2 * scale, depth: z2, rScale: 1 + z2 * 0.15 };
  };

  return (
    <div className="space-y-5">
      {/* Sub-mode switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200/80 bg-white/85 p-3 shadow-sm backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/80">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('equilibrium')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              mode === 'equilibrium'
                ? 'bg-gradient-to-l from-amber-600 to-rose-600 text-white shadow-md shadow-amber-500/20'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            <ArrowLeftRight className="h-4 w-4" />
            <span>راکتور پیستونی تعادل (لوشاتلیه)</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('atom_vsepr')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              mode === 'atom_vsepr'
                ? 'bg-gradient-to-l from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            <Atom className="h-4 w-4" />
            <span>سازنده اتم (Z=1..36) و هندسه مولکولی VSEPR</span>
          </button>
        </div>

        <div className="flex gap-1.5 text-[11px] font-bold">
          <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
            شیمی ۱۰ فصل ۱
          </span>
          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
            شیمی ۱۲ فصل ۳ و ۴
          </span>
        </div>
      </div>

      {mode === 'equilibrium' ? (
        <>
          {/* Reaction Switcher */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {EQUILIBRIUM_SYSTEMS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => switchSystem(s.id)}
                className={`rounded-2xl border p-3 text-right transition ${
                  sysId === s.id
                    ? 'border-amber-500 bg-amber-50/90 shadow-sm dark:border-amber-500 dark:bg-amber-950/40'
                    : 'border-slate-200 bg-white/85 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/80'
                }`}
              >
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-800 dark:text-white">{s.titleFa}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      s.deltaHKJ < 0
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                        : 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300'
                    }`}
                  >
                    {s.deltaHKJ < 0 ? 'گرمازا (ΔH < 0)' : 'گرماگیر (ΔH > 0)'}
                  </span>
                </div>
                <MathTex tex={s.equationTex} className="text-xs text-slate-700 dark:text-slate-200" />
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* LEFT: Piston Chamber + Q vs K + Concentration-Time Chart */}
            <div className="space-y-4 lg:col-span-7">
              {/* Q vs K Status Banner */}
              <div className="rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-amber-100 px-3 py-1.5 text-center dark:bg-amber-950/60">
                      <div className="text-[10px] font-bold text-amber-800 dark:text-amber-300">خارج‌قسمت واکنش (Q)</div>
                      <div className="text-base font-black text-amber-900 tabular-nums dark:text-amber-200">
                        {solvedEq.qInitial < 100 ? solvedEq.qInitial.toFixed(3) : solvedEq.qInitial.toExponential(2)}
                      </div>
                    </div>
                    <div className="text-lg font-black text-slate-400">
                      {solvedEq.shift === 'forward' ? '<' : solvedEq.shift === 'reverse' ? '>' : '='}
                    </div>
                    <div className="rounded-xl bg-emerald-100 px-3 py-1.5 text-center dark:bg-emerald-950/60">
                      <div className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300">
                        ثابت تعادل K({eqState.tempK} K)
                      </div>
                      <div className="text-base font-black text-emerald-900 tabular-nums dark:text-emerald-200">
                        {solvedEq.kValue < 100 ? solvedEq.kValue.toFixed(3) : solvedEq.kValue.toExponential(2)}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                      solvedEq.shift === 'forward'
                        ? 'bg-emerald-600 text-white'
                        : solvedEq.shift === 'reverse'
                        ? 'bg-rose-600 text-white'
                        : 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100'
                    }`}
                  >
                    {solvedEq.shiftFa}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <span>آخرین تغییر: <strong className="text-slate-800 dark:text-slate-200">{eqState.lastEventFa}</strong></span>
                  <MathTex tex={sys.kExprTex} />
                </div>
              </div>

              {/* Piston Reactor Chamber SVG */}
              <div className="rounded-3xl border border-amber-200/80 bg-white/90 p-4 shadow-md dark:border-slate-700 dark:bg-slate-900/85">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-extrabold text-slate-800 dark:text-white">
                    استوانه پیستونی واکنشگاه تعادل
                  </span>
                  <span className="font-bold text-slate-600 tabular-nums dark:text-slate-300">
                    V = {eqState.volumeL.toFixed(2)} L | T = {eqState.tempK} K ({eqState.tempK - 273}°C)
                  </span>
                </div>

                <div dir="ltr" className="w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-b from-slate-50 to-amber-50/30 dark:border-slate-800 dark:from-slate-950 dark:to-slate-900">
                  <svg viewBox="0 0 440 245" className="h-auto w-full select-none">
                    {/* Thermal Base Plate */}
                    <rect
                      x="92"
                      y="214"
                      width="196"
                      height="16"
                      rx="6"
                      fill={eqState.tempK > sys.tRefK + 10 ? '#ef4444' : eqState.tempK < sys.tRefK - 10 ? '#38bdf8' : '#64748b'}
                    />
                    <text x="190" y="225" fontSize="9" fontWeight="800" textAnchor="middle" fill="#ffffff">
                      {eqState.tempK > sys.tRefK + 10
                        ? `HEATED (${eqState.tempK} K)`
                        : eqState.tempK < sys.tRefK - 10
                        ? `COOLED (${eqState.tempK} K)`
                        : `THERMOSTAT (${eqState.tempK} K)`}
                    </text>

                    {/* Gas Chamber Interior */}
                    <rect
                      x="104"
                      y={pistonY + 18}
                      width="172"
                      height={212 - (pistonY + 18)}
                      fill={
                        sysId === 'no2_dimer'
                          ? `rgba(154, 52, 18, ${no2BrownAlpha.toFixed(2)})`
                          : 'rgba(16, 185, 129, 0.14)'
                      }
                    />

                    {/* Molecules inside chamber */}
                    {(() => {
                      const topY = pistonY + 26;
                      const availH = Math.max(24, 204 - topY);
                      const nADots = clamp(Math.round(liveMoles[0] * 5), 1, 14);
                      const nBDots = sysId === 'haber' ? clamp(Math.round(liveMoles[1] * 4), 1, 16) : 0;
                      const nCDots = clamp(Math.round(liveMoles[2] * 5), 1, 16);
                      const dots: { kind: 'A' | 'B' | 'C'; x: number; y: number }[] = [];
                      const all: ('A' | 'B' | 'C')[] = [
                        ...Array<'A'>(nADots).fill('A'),
                        ...Array<'B'>(nBDots).fill('B'),
                        ...Array<'C'>(nCDots).fill('C'),
                      ];
                      all.forEach((kind, i) => {
                        dots.push({
                          kind,
                          x: 116 + ((i * 47 + 19) % 148),
                          y: topY + ((i * 31 + 11) % availH),
                        });
                      });
                      return dots.map((d, i) => (
                        <circle
                          key={i}
                          cx={d.x}
                          cy={d.y}
                          r={d.kind === 'B' ? 3.2 : 4.8}
                          fill={
                            d.kind === 'A'
                              ? sysId === 'no2_dimer'
                                ? '#e2e8f0'
                                : '#3b82f6'
                              : d.kind === 'B'
                              ? '#f59e0b'
                              : sysId === 'no2_dimer'
                              ? '#7c2d12'
                              : '#10b981'
                          }
                          stroke="#ffffff"
                          strokeWidth="1"
                        />
                      ));
                    })()}

                    {/* Cylinder Walls */}
                    <path d="M 102 22 L 102 213 L 278 213 L 278 22" fill="none" stroke="#334155" strokeWidth="4" />

                    {/* Movable Piston Head & Rod */}
                    <rect x="184" y="2" width="12" height={pistonY} fill="#64748b" />
                    <rect x="156" y="2" width="68" height="8" rx="3" fill="#334155" />
                    <rect x="104" y={pistonY} width="172" height="18" rx="3" fill="#475569" stroke="#1e293b" strokeWidth="1.5" />
                    <text x="190" y={pistonY + 12.5} fontSize="9" fontWeight="800" textAnchor="middle" fill="#e2e8f0">
                      PISTON — V = {eqState.volumeL.toFixed(2)} L
                    </text>

                    {/* Live Molarities Panel on Right */}
                    <g transform="translate(296, 36)">
                      <rect x="0" y="0" width="132" height="148" rx="12" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
                      <text x="66" y="20" fontSize="9.5" fontWeight="800" textAnchor="middle" fill="#94a3b8">
                        LIVE MOLARITIES
                      </text>
                      <text x="12" y="48" fontSize="11" fontWeight="800" fill="#60a5fa">
                        [{sys.speciesLabels[0]}] = {liveConc[0].toFixed(2)} M
                      </text>
                      {sysId === 'haber' && (
                        <text x="12" y="74" fontSize="11" fontWeight="800" fill="#fbbf24">
                          [{sys.speciesLabels[1]}] = {liveConc[1].toFixed(2)} M
                        </text>
                      )}
                      <text x="12" y={sysId === 'haber' ? '100' : '78'} fontSize="11" fontWeight="800" fill={sysId === 'no2_dimer' ? '#fb923c' : '#34d399'}>
                        [{sys.speciesLabels[2]}] = {liveConc[2].toFixed(2)} M
                      </text>
                      {sysId === 'no2_dimer' && (
                        <g transform="translate(12, 98)">
                          <rect x="0" y="0" width="108" height="18" rx="5" fill={`rgba(154, 52, 18, ${no2BrownAlpha.toFixed(2)})`} stroke="#fdba74" strokeWidth="1" />
                          <text x="54" y="12.5" fontSize="8.5" fontWeight="700" textAnchor="middle" fill="#fff">
                            NO₂ Brown Intensity
                          </text>
                        </g>
                      )}
                      <text x="66" y="136" fontSize="9" fontWeight="700" textAnchor="middle" fill={catalyst ? '#34d399' : '#64748b'}>
                        {catalyst ? 'Catalyst: FAST (No shift)' : 'Catalyst: OFF'}
                      </text>
                    </g>
                  </svg>
                </div>
              </div>

              {/* Concentration vs Time Chart */}
              <div className="rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
                <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold text-slate-800 dark:text-white">
                  <span>نمودار غلظت بر حسب زمان (پرش تغییر + بازگشت به تعادل جدید)</span>
                  <div className="flex items-center gap-2 text-[10px]">
                    <span className="text-blue-600">● {sys.speciesLabels[0]}</span>
                    {sysId === 'haber' && <span className="text-amber-600">● {sys.speciesLabels[1]}</span>}
                    <span className="text-emerald-600">● {sys.speciesLabels[2]}</span>
                  </div>
                </div>
                <div dir="ltr" className="w-full">
                  <svg viewBox={`0 0 ${eW} ${eH}`} className="h-auto w-full">
                    {[0, 0.25, 0.5, 0.75, 1].map((f) => {
                      const val = maxC * f;
                      return (
                        <g key={f}>
                          <line x1={ePadL} y1={ey(val)} x2={eW - ePadR} y2={ey(val)} stroke="#cbd5e1" strokeWidth="0.7" opacity="0.5" />
                          <text x={ePadL - 6} y={ey(val) + 3} fontSize="9" textAnchor="end" fill="#64748b">
                            {val.toFixed(1)}
                          </text>
                        </g>
                      );
                    })}
                    <line x1={ePadL} y1={ePadT} x2={ePadL} y2={eH - ePadB} stroke="#475569" strokeWidth="1.5" />
                    <line x1={ePadL} y1={eH - ePadB} x2={eW - ePadR} y2={eH - ePadB} stroke="#475569" strokeWidth="1.5" />
                    <text x={ePadL + ePlotW / 2} y={eH - 6} fontSize="9.5" fontWeight="700" textAnchor="middle" fill="#64748b">
                      Time (Disturbance → New Equilibrium)
                    </text>

                    <path
                      d={hist.map((h, i) => `${i === 0 ? 'M' : 'L'} ${ex(h.step).toFixed(1)} ${ey(h.cA).toFixed(1)}`).join(' ')}
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="2.5"
                    />
                    {sysId === 'haber' && (
                      <path
                        d={hist.map((h, i) => `${i === 0 ? 'M' : 'L'} ${ex(h.step).toFixed(1)} ${ey(h.cB).toFixed(1)}`).join(' ')}
                        fill="none"
                        stroke="#d97706"
                        strokeWidth="2.5"
                      />
                    )}
                    <path
                      d={hist.map((h, i) => `${i === 0 ? 'M' : 'L'} ${ex(h.step).toFixed(1)} ${ey(h.cC).toFixed(1)}`).join(' ')}
                      fill="none"
                      stroke={sysId === 'no2_dimer' ? '#c2410c' : '#059669'}
                      strokeWidth="2.8"
                    />
                  </svg>
                </div>
              </div>
            </div>

            {/* RIGHT: Le Chatelier Perturbation Controls */}
            <div className="space-y-4 lg:col-span-5">
              {/* Species Injection / Removal */}
              <div className="space-y-2.5 rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-white">
                  ۱. تغییر غلظت (تزریق یا خارج کردن ماده)
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      applyDisturbance(`تزریق ۰.۷ مول ${sys.speciesLabels[0]} ← جابه‌جایی به راست`, (cur) => ({
                        ...cur,
                        moles: [cur.moles[0] + 0.7, cur.moles[1], cur.moles[2]],
                      }))
                    }
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-blue-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-blue-700"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>افزودن {sys.speciesLabels[0]}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyDisturbance(`تزریق ۰.۷ مول ${sys.speciesLabels[2]} ← جابه‌جایی به چپ`, (cur) => ({
                        ...cur,
                        moles: [cur.moles[0], cur.moles[1], cur.moles[2] + 0.7],
                      }))
                    }
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-emerald-700"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>افزودن {sys.speciesLabels[2]}</span>
                  </button>
                  {sysId === 'haber' && (
                    <button
                      type="button"
                      onClick={() =>
                        applyDisturbance('تزریق ۰.۹ مول H₂ ← تولید بیشتر NH₃', (cur) => ({
                          ...cur,
                          moles: [cur.moles[0], cur.moles[1] + 0.9, cur.moles[2]],
                        }))
                      }
                      className="inline-flex items-center justify-center gap-1 rounded-xl bg-amber-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-amber-700"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>افزودن H₂</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      applyDisturbance(`خارج کردن نیمی از ${sys.speciesLabels[2]} ← جابه‌جایی به راست`, (cur) => ({
                        ...cur,
                        moles: [cur.moles[0], cur.moles[1], Math.max(0.12, cur.moles[2] * 0.45)],
                      }))
                    }
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-extrabold text-rose-700 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    <Minus className="h-3.5 w-3.5" />
                    <span>برداشت {sys.speciesLabels[2]}</span>
                  </button>
                </div>
              </div>

              {/* Pressure / Volume (Piston) */}
              <div className="space-y-2.5 rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-white">
                  ۲. تغییر حجم و فشار (حرکت پیستون)
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      applyDisturbance('فشردن پیستون (افزایش فشار) ← به سمت مول گازی کمتر', (cur) => ({
                        ...cur,
                        volumeL: clamp(cur.volumeL * 0.65, 0.8, 4.0),
                      }))
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2.5 text-xs font-extrabold text-white hover:bg-indigo-700"
                  >
                    <Minimize2 className="h-3.5 w-3.5" />
                    <span>فشردن پیستون (↑P)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyDisturbance('باز کردن پیستون (کاهش فشار) ← به سمت مول گازی بیشتر', (cur) => ({
                        ...cur,
                        volumeL: clamp(cur.volumeL * 1.45, 0.8, 4.0),
                      }))
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-3 py-2.5 text-xs font-extrabold text-white hover:bg-sky-700"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    <span>انبساط پیستون (↓P)</span>
                  </button>
                </div>
              </div>

              {/* Temperature (changes K!) */}
              <div className="space-y-2.5 rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-white">
                  ۳. تغییر دما (تنها عامل تغییردهنده ثابت K!)
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      applyDisturbance(
                        sys.deltaHKJ < 0
                          ? 'افزایش دما (واکنش گرمازا) ← کاهش K و جابه‌جایی به چپ'
                          : 'افزایش دما (واکنش گرماگیر) ← افزایش K و پررنگ‌تر شدن NO₂',
                        (cur) => ({
                          ...cur,
                          tempK: clamp(cur.tempK + 35, sys.tMinK, sys.tMaxK),
                        })
                      )
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2.5 text-xs font-extrabold text-white hover:bg-rose-700"
                  >
                    <Flame className="h-3.5 w-3.5" />
                    <span>گرم کردن (+35 K)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      applyDisturbance(
                        sys.deltaHKJ < 0
                          ? 'سرد کردن (واکنش گرمازا) ← افزایش K و تولید NH₃ بیشتر'
                          : 'سرد کردن (واکنش گرماگیر) ← کاهش K و بی‌رنگ‌تر شدن مخلوط',
                        (cur) => ({
                          ...cur,
                          tempK: clamp(cur.tempK - 35, sys.tMinK, sys.tMaxK),
                        })
                      )
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-cyan-600 px-3 py-2.5 text-xs font-extrabold text-white hover:bg-cyan-700"
                  >
                    <Snowflake className="h-3.5 w-3.5" />
                    <span>سرد کردن (−35 K)</span>
                  </button>
                </div>
              </div>

              {/* Catalyst & Reset */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCatalyst((c) => !c)}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-2xl border py-2.5 text-xs font-extrabold transition ${
                    catalyst
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  <Zap className="h-4 w-4" />
                  <span>{catalyst ? 'کاتالیزگر فعال (تعادل سریع‌تر، بدون جابه‌جایی)' : 'افزودن کاتالیزگر'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => switchSystem(sysId)}
                  className="inline-flex items-center gap-1 rounded-2xl bg-slate-200 px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>بازنشانی</span>
                </button>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* ==================== MODE 2: ATOM BUILDER & VSEPR ==================== */
        <div className="space-y-4">
          {/* Inner toggle between Atom Builder and VSEPR */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setAtomSubTab('atom')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                atomSubTab === 'atom'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              <Atom className="h-4 w-4" />
              <span>سازنده آزاد اتم (آرایش الکترونی آفبا Z=1..36)</span>
            </button>
            <button
              type="button"
              onClick={() => setAtomSubTab('vsepr')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                atomSubTab === 'vsepr'
                  ? 'bg-violet-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              <Shapes className="h-4 w-4" />
              <span>هندسه مولکولی VSEPR و قطبیت (۸ مولکول کتاب درسی)</span>
            </button>
          </div>

          {atomSubTab === 'atom' ? (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* LEFT: Bohr Concentric Shells SVG */}
              <div className="rounded-3xl border border-amber-200/80 bg-white/90 p-4 shadow-md dark:border-slate-700 dark:bg-slate-900/85 lg:col-span-6">
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-black text-slate-900 dark:text-white">
                      {atomConfig.element.nameFa} ({atomConfig.element.symbol}) — Z = {atomConfig.element.z}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      دوره {atomConfig.element.period} | گروه {atomConfig.element.group} | {atomConfig.element.categoryFa}
                    </p>
                  </div>
                  <span className="rounded-xl bg-indigo-100 px-3 py-1 text-xs font-black text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300">
                    لایه ظرفیت: {atomConfig.valenceElectrons} e⁻
                  </span>
                </div>

                <div dir="ltr" className="mx-auto max-w-[330px]">
                  <svg viewBox="0 0 320 320" className="h-auto w-full select-none">
                    <defs>
                      <radialGradient id="nucGlow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#6366f1" />
                        <stop offset="100%" stopColor="#312e81" />
                      </radialGradient>
                    </defs>

                    {/* Concentric Bohr Shells */}
                    {atomConfig.shells.map((eCount, shellIdx) => {
                      const radius = 48 + shellIdx * 32;
                      const isOuter = shellIdx === atomConfig.shells.length - 1;
                      return (
                        <g key={shellIdx}>
                          <circle
                            cx="160"
                            cy="160"
                            r={radius}
                            fill="none"
                            stroke={isOuter ? '#f59e0b' : '#94a3b8'}
                            strokeWidth={isOuter ? 2 : 1.3}
                            strokeDasharray={isOuter ? undefined : '4 4'}
                            opacity={isOuter ? 0.9 : 0.55}
                          />
                          {Array.from({ length: eCount }).map((_, eIdx) => {
                            const angle = (2 * Math.PI * eIdx) / Math.max(eCount, 1) - Math.PI / 2;
                            const exPos = 160 + Math.cos(angle) * radius;
                            const eyPos = 160 + Math.sin(angle) * radius;
                            return (
                              <circle
                                key={eIdx}
                                cx={exPos}
                                cy={eyPos}
                                r={isOuter ? 5.8 : 4.5}
                                fill={isOuter ? '#f59e0b' : '#38bdf8'}
                                stroke="#ffffff"
                                strokeWidth="1.4"
                              />
                            );
                          })}
                        </g>
                      );
                    })}

                    {/* Nucleus */}
                    <circle cx="160" cy="160" r="26" fill="url(#nucGlow)" stroke="#c7d2fe" strokeWidth="2.5" />
                    <text x="160" y="158" fontSize="15" fontWeight="900" textAnchor="middle" fill="#ffffff">
                      {atomConfig.element.symbol}
                    </text>
                    <text x="160" y="172" fontSize="9.5" fontWeight="700" textAnchor="middle" fill="#c7d2fe">
                      +{atomConfig.element.z}p
                    </text>
                  </svg>
                </div>

                {/* Shells distribution pills */}
                <div className="mt-2 flex flex-wrap justify-center gap-2 text-xs">
                  {atomConfig.shells.map((cnt, idx) => (
                    <span
                      key={idx}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      لایه {['K (n=1)', 'L (n=2)', 'M (n=3)', 'N (n=4)'][idx]}: {cnt}
                    </span>
                  ))}
                </div>
              </div>

              {/* RIGHT: Slider, Quick Elements, Aufbau KaTeX & Exception Alert */}
              <div className="space-y-4 lg:col-span-6">
                <div className="rounded-3xl border border-indigo-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-extrabold text-slate-800 dark:text-white">
                      تغییر عدد اتمی (تعداد پروتون و الکترون)
                    </span>
                    <span className="rounded-xl bg-indigo-600 px-3 py-1 text-sm font-black text-white tabular-nums">
                      Z = {atomicZ}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={36}
                    step={1}
                    value={atomicZ}
                    onChange={(e) => setAtomicZ(Number(e.target.value))}
                    className="chem-slider w-full bg-indigo-200 text-indigo-600 dark:bg-slate-700 dark:text-indigo-400"
                  />

                  {/* Quick Element Jump Pills */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {[
                      { z: 1, lbl: 'H (1)' },
                      { z: 6, lbl: 'C (6)' },
                      { z: 8, lbl: 'O (8)' },
                      { z: 11, lbl: 'Na (11)' },
                      { z: 17, lbl: 'Cl (17)' },
                      { z: 20, lbl: 'Ca (20)' },
                      { z: 24, lbl: '★ Cr (24)' },
                      { z: 26, lbl: 'Fe (26)' },
                      { z: 29, lbl: '★ Cu (29)' },
                      { z: 30, lbl: 'Zn (30)' },
                      { z: 36, lbl: 'Kr (36)' },
                    ].map((item) => (
                      <button
                        key={item.z}
                        type="button"
                        onClick={() => setAtomicZ(item.z)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                          atomicZ === item.z
                            ? 'bg-indigo-600 text-white'
                            : item.z === 24 || item.z === 29
                            ? 'border border-amber-400 bg-amber-50 text-amber-900 dark:bg-amber-950/50 dark:text-amber-300'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {item.lbl}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Exception Highlight Alert for Cr (24) & Cu (29) */}
                {atomConfig.isException && atomConfig.exceptionNoteFa && (
                  <div className="flex items-start gap-2.5 rounded-2xl border border-amber-400 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950 shadow-sm dark:border-amber-600 dark:bg-amber-950/50 dark:text-amber-200">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                    <div>
                      <div className="font-black">استثنای اصل آفبا (مهم‌ترین نکته کنکور!)</div>
                      <p className="mt-0.5">{atomConfig.exceptionNoteFa}</p>
                    </div>
                  </div>
                )}

                {/* Full & Noble-Gas Configuration Cards */}
                <div className="space-y-3 rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
                  <div>
                    <div className="mb-1 text-xs font-bold text-slate-500 dark:text-slate-400">
                      آرایش الکترونی کامل (به ترتیب لایه اصلی):
                    </div>
                    <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/80">
                      <MathTex block tex={atomConfig.fullConfigTex} className="text-sm text-slate-900 dark:text-white" />
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 text-xs font-bold text-slate-500 dark:text-slate-400">
                      آرایش فشرده با گاز نجیب:
                    </div>
                    <div className="rounded-xl bg-indigo-50/80 p-2.5 dark:bg-indigo-950/50">
                      <MathTex block tex={atomConfig.nobleGasTex} className="text-base font-bold text-indigo-900 dark:text-indigo-200" />
                    </div>
                  </div>

                  {/* Key Quantum Telemetry */}
                  <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                    <div className="rounded-xl bg-slate-100 p-2 dark:bg-slate-800">
                      <div className="text-[10px] font-semibold text-slate-500">جرم اتمی</div>
                      <div className="text-sm font-black text-slate-800 dark:text-white">{atomConfig.element.mass}</div>
                    </div>
                    <div className="rounded-xl bg-slate-100 p-2 dark:bg-slate-800">
                      <div className="text-[10px] font-semibold text-slate-500">دسته عنصر</div>
                      <div className="text-sm font-black text-indigo-600 dark:text-indigo-400">دسته {atomConfig.element.block}</div>
                    </div>
                    <div className="rounded-xl bg-slate-100 p-2 dark:bg-slate-800">
                      <div className="text-[10px] font-semibold text-slate-500">الکترون منفرد</div>
                      <div className="text-sm font-black text-emerald-600 dark:text-emerald-400">{atomConfig.unpairedElectrons}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* ==================== VSEPR 3D-LIKE INSPECTOR ==================== */
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* LEFT: Rotatable 3D-Projected VSEPR SVG */}
              <div className="rounded-3xl border border-amber-200/80 bg-white/90 p-4 shadow-md dark:border-slate-700 dark:bg-slate-900/85 lg:col-span-7">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MathTex tex={vseprMol.formulaTex} className="text-lg font-black text-slate-900 dark:text-white" />
                    <span className="text-sm font-extrabold text-slate-700 dark:text-slate-200">
                      — {vseprMol.nameFa} ({vseprMol.geometryFa})
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-3 py-0.5 text-xs font-black ${
                      vseprMol.polar
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                    }`}
                  >
                    {vseprMol.polar ? 'مولکول قطبی (μ > 0)' : 'مولکول ناقطبی (μ = 0)'}
                  </span>
                </div>

                <div dir="ltr" className="mx-auto max-w-[380px] rounded-2xl border border-slate-200/80 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:border-slate-800 dark:from-slate-950 dark:to-slate-900">
                  <svg viewBox="0 0 340 280" className="h-auto w-full select-none">
                    {(() => {
                      const center = vseprMol.atoms[0];
                      const pCenter = project3D(center.x, center.y, center.z);
                      const projectedAtoms = vseprMol.atoms.map((a) => ({
                        atom: a,
                        proj: project3D(a.x, a.y, a.z),
                      }));

                      // Sort by depth so closer atoms paint on top!
                      const sorted = [...projectedAtoms].sort((a, b) => a.proj.depth - b.proj.depth);

                      return (
                        <>
                          {/* Lone pair teardrop clouds */}
                          {showLonePairs &&
                            vseprMol.lonePairDirs.map((dir, i) => {
                              const pLobe = project3D(dir[0] * 0.85, dir[1] * 0.85, dir[2] * 0.85);
                              const mx = (pCenter.sx + pLobe.sx) / 2;
                              const my = (pCenter.sy + pLobe.sy) / 2;
                              return (
                                <g key={`lp-${i}`}>
                                  <line x1={pCenter.sx} y1={pCenter.sy} x2={pLobe.sx} y2={pLobe.sy} stroke="#a855f7" strokeWidth="16" strokeLinecap="round" opacity="0.22" />
                                  <circle cx={pLobe.sx} cy={pLobe.sy} r="16" fill="#a855f7" fillOpacity="0.24" stroke="#9333ea" strokeWidth="1.2" strokeDasharray="3 2" />
                                  <circle cx={mx + 4} cy={my - 2} r="3" fill="#7e22ce" />
                                  <circle cx={mx - 4} cy={my + 2} r="3" fill="#7e22ce" />
                                </g>
                              );
                            })}

                          {/* Bonds from center to terminal atoms */}
                          {projectedAtoms.slice(1).map(({ atom, proj }) => {
                            const dx = proj.sx - pCenter.sx;
                            const dy = proj.sy - pCenter.sy;
                            const len = Math.hypot(dx, dy) || 1;
                            const nx = -dy / len;
                            const ny = dx / len;
                            const order = atom.bondOrder ?? 1;
                            const offsets = order === 1 ? [0] : order === 2 ? [-4, 4] : [-5.5, 0, 5.5];
                            return (
                              <g key={`bond-${atom.id}`}>
                                {offsets.map((off, idx) => (
                                  <line
                                    key={idx}
                                    x1={pCenter.sx + nx * off}
                                    y1={pCenter.sy + ny * off}
                                    x2={proj.sx + nx * off}
                                    y2={proj.sy + ny * off}
                                    stroke="#64748b"
                                    strokeWidth="4.2"
                                    strokeLinecap="round"
                                  />
                                ))}
                              </g>
                            );
                          })}

                          {/* Depth-sorted Atom Spheres */}
                          {sorted.map(({ atom, proj }) => (
                            <g key={atom.id}>
                              <circle
                                cx={proj.sx}
                                cy={proj.sy}
                                r={atom.radius * proj.rScale}
                                fill={atom.color}
                                stroke="#0f172a"
                                strokeWidth="1.6"
                              />
                              {/* Specular highlight */}
                              <circle
                                cx={proj.sx - atom.radius * 0.28}
                                cy={proj.sy - atom.radius * 0.28}
                                r={atom.radius * 0.26}
                                fill="#ffffff"
                                fillOpacity="0.45"
                              />
                              <text
                                x={proj.sx}
                                y={proj.sy + 4.5}
                                fontSize="12"
                                fontWeight="900"
                                textAnchor="middle"
                                fill={atom.symbol === 'H' ? '#0f172a' : '#ffffff'}
                              >
                                {atom.symbol}
                              </text>
                            </g>
                          ))}

                          {/* Net Molecular Dipole Vector */}
                          {showDipoles && vseprMol.dipoleDir && (
                            (() => {
                              const dEnd = project3D(
                                vseprMol.dipoleDir[0] * 1.45,
                                vseprMol.dipoleDir[1] * 1.45,
                                vseprMol.dipoleDir[2] * 1.45
                              );
                              return (
                                <g>
                                  <line
                                    x1={pCenter.sx}
                                    y1={pCenter.sy}
                                    x2={dEnd.sx}
                                    y2={dEnd.sy}
                                    stroke="#f97316"
                                    strokeWidth="3.5"
                                    strokeLinecap="round"
                                  />
                                  <circle cx={dEnd.sx} cy={dEnd.sy} r="5" fill="#f97316" />
                                  <text x={dEnd.sx + 8} y={dEnd.sy + 4} fontSize="11" fontWeight="900" fill="#ea580c">
                                    μ (Dipole)
                                  </text>
                                </g>
                              );
                            })()
                          )}
                        </>
                      );
                    })()}
                  </svg>
                </div>

                {/* Rotation & Layer Controls */}
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                      <span>چرخش افقی سه‌بعدی</span>
                      <span>{rotYDeg}°</span>
                    </div>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      step={2}
                      value={rotYDeg}
                      onChange={(e) => setRotYDeg(Number(e.target.value))}
                      className="chem-slider w-full bg-violet-200 text-violet-600 dark:bg-slate-700 dark:text-violet-400"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                      <span>زاویه دید عمودی</span>
                      <span>{rotXDeg}°</span>
                    </div>
                    <input
                      type="range"
                      min={-75}
                      max={75}
                      step={2}
                      value={rotXDeg}
                      onChange={(e) => setRotXDeg(Number(e.target.value))}
                      className="chem-slider w-full bg-violet-200 text-violet-600 dark:bg-slate-700 dark:text-violet-400"
                    />
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setShowLonePairs((v) => !v)}
                    className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold ${
                      showLonePairs
                        ? 'border-purple-500 bg-purple-50 text-purple-800 dark:bg-purple-950/60 dark:text-purple-200'
                        : 'border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-800'
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>نمایش جفت ناپیوندی</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowDipoles((v) => !v)}
                    className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold ${
                      showDipoles
                        ? 'border-orange-500 bg-orange-50 text-orange-800 dark:bg-orange-950/60 dark:text-orange-200'
                        : 'border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-800'
                    }`}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>نمایش بردار دوقطبی (μ)</span>
                  </button>
                </div>
              </div>

              {/* RIGHT: 8 Molecules Shelf & Structural Details */}
              <div className="space-y-4 lg:col-span-5">
                <div className="rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
                  <h3 className="mb-2.5 text-sm font-extrabold text-slate-800 dark:text-white">
                    انتخاب مولکول کتاب درسی
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {VSEPR_MOLECULES.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setVseprId(m.id)}
                        className={`rounded-xl border p-2.5 text-right transition ${
                          vseprId === m.id
                            ? 'border-violet-500 bg-violet-50 shadow-sm dark:border-violet-500 dark:bg-violet-950/50'
                            : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <MathTex tex={m.formulaTex} className="text-sm font-black text-slate-900 dark:text-white" />
                          <span className="text-[10px] font-bold text-slate-500">{m.vseprClass}</span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">{m.nameFa}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Details Card */}
                <div className="space-y-3 rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl bg-slate-100 p-2 dark:bg-slate-800">
                      <div className="text-[10px] font-semibold text-slate-500">زاویه پیوندی</div>
                      <div className="text-sm font-black text-violet-700 dark:text-violet-300">{vseprMol.bondAngleFa}</div>
                    </div>
                    <div className="rounded-xl bg-slate-100 p-2 dark:bg-slate-800">
                      <div className="text-[10px] font-semibold text-slate-500">قلمرو پیوندی</div>
                      <div className="text-sm font-black text-slate-800 dark:text-white">{vseprMol.bondingDomains}</div>
                    </div>
                    <div className="rounded-xl bg-slate-100 p-2 dark:bg-slate-800">
                      <div className="text-[10px] font-semibold text-slate-500">جفت ناپیوندی</div>
                      <div className="text-sm font-black text-purple-600 dark:text-purple-400">{vseprMol.lonePairsCenter}</div>
                    </div>
                  </div>
                  <p className="rounded-2xl bg-violet-50/80 p-3 text-xs leading-relaxed text-violet-950 dark:bg-violet-950/40 dark:text-violet-200">
                    {vseprMol.polarityReasonFa}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
