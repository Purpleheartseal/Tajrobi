import React, { useEffect, useMemo, useState } from 'react';
import {
  BatteryCharging,
  Zap,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  ArrowLeftRight,
  Cpu,
} from 'lucide-react';
import { MathTex } from './MathTex';
import {
  ELECTRODES,
  ElectrodeId,
  ElectrolysisMode,
  calculateGalvanicCell,
  calculateElectrolysis,
  clamp,
} from '../utils/chemEngine';

type SubMode = 'galvanic' | 'electrolytic';

export const ElectrochemBench: React.FC = () => {
  const [mode, setMode] = useState<SubMode>('galvanic');

  // --- Galvanic state ---
  const [leftId, setLeftId] = useState<ElectrodeId>('zn');
  const [rightId, setRightId] = useState<ElectrodeId>('cu');
  const [galvMolesE, setGalvMolesE] = useState<number>(0.4);
  const [galvPlaying, setGalvPlaying] = useState<boolean>(false);

  // --- Electrolytic state ---
  const [elecMode, setElecMode] = useState<ElectrolysisMode>('water');
  const [voltageV, setVoltageV] = useState<number>(4.5);
  const [elecMolesE, setElecMolesE] = useState<number>(0.5);
  const [elecPlaying, setElecPlaying] = useState<boolean>(false);

  // Animate galvanic electron flow
  useEffect(() => {
    if (!galvPlaying || mode !== 'galvanic') return;
    const t = setInterval(() => {
      setGalvMolesE((prev) => {
        if (prev >= 1.5) {
          setGalvPlaying(false);
          return 1.5;
        }
        return Number(Math.min(1.5, prev + 0.03).toFixed(2));
      });
    }, 90);
    return () => clearInterval(t);
  }, [galvPlaying, mode]);

  // Animate electrolysis progress
  useEffect(() => {
    if (!elecPlaying || mode !== 'electrolytic') return;
    const t = setInterval(() => {
      setElecMolesE((prev) => {
        if (prev >= 1.5) {
          setElecPlaying(false);
          return 1.5;
        }
        return Number(Math.min(1.5, prev + 0.03).toFixed(2));
      });
    }, 90);
    return () => clearInterval(t);
  }, [elecPlaying, mode]);

  const galv = useMemo(
    () => calculateGalvanicCell(leftId, rightId, galvMolesE),
    [leftId, rightId, galvMolesE]
  );

  const elec = useMemo(
    () => calculateElectrolysis(elecMode, voltageV, elecMolesE),
    [elecMode, voltageV, elecMolesE]
  );

  const applyGalvPreset = (l: ElectrodeId, r: ElectrodeId) => {
    setGalvPlaying(false);
    setLeftId(l);
    setRightId(r);
    setGalvMolesE(0.4);
  };

  // Visual thickness change for anode/cathode strips
  const progressNorm = clamp(galvMolesE / 1.5, 0, 1);
  const leftWidth =
    galv.sameElectrode || galv.leftSpec.isGas
      ? 24
      : galv.anodeSide === 'left'
      ? 26 - progressNorm * 12
      : 24 + progressNorm * 13;
  const rightWidth =
    galv.sameElectrode || galv.rightSpec.isGas
      ? 24
      : galv.anodeSide === 'right'
      ? 26 - progressNorm * 12
      : 24 + progressNorm * 13;

  return (
    <div className="space-y-5">
      {/* Sub-mode switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200/80 bg-white/85 p-3 shadow-sm backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/80">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setElecPlaying(false);
              setMode('galvanic');
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              mode === 'galvanic'
                ? 'bg-gradient-to-l from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-500/20'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            <BatteryCharging className="h-4 w-4" />
            <span>سلول گالوانی آزاد (سری E°)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setGalvPlaying(false);
              setMode('electrolytic');
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              mode === 'electrolytic'
                ? 'bg-gradient-to-l from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/20'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            <Zap className="h-4 w-4" />
            <span>سلول الکترولیتی (برقکافت و آبکاری)</span>
          </button>
        </div>

        <span className="rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-bold text-cyan-700 dark:border-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300">
          شیمی ۱۲ فصل ۲ — الکتروشیمی
        </span>
      </div>

      {mode === 'galvanic' ? (
        <>
          {/* Curated Presets */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 font-bold text-slate-600 dark:text-slate-300">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              سلول‌های معروف:
            </span>
            <button
              type="button"
              onClick={() => applyGalvPreset('zn', 'cu')}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:border-cyan-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              سلول دانیل (<MathTex tex="\text{Zn}-\text{Cu}" />, +1.10 V)
            </button>
            <button
              type="button"
              onClick={() => applyGalvPreset('mg', 'ag')}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:border-cyan-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              ولتاژ بسیار بالا (<MathTex tex="\text{Mg}-\text{Ag}" />, +3.17 V)
            </button>
            <button
              type="button"
              onClick={() => applyGalvPreset('h2', 'cu')}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:border-cyan-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              الکترود هیدروژن (<MathTex tex="\text{SHE}-\text{Cu}" />)
            </button>
            <button
              type="button"
              onClick={() => applyGalvPreset('fe', 'ag')}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:border-cyan-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              آهن و نقره (<MathTex tex="\text{Fe}-\text{Ag}" />)
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* LEFT: 2-Beaker Galvanic Cell SVG + Reactions */}
            <div className="space-y-4 lg:col-span-7">
              {/* Telemetry Pills */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
                  <div className="text-[11px] font-semibold text-slate-500">ولتاژ استاندارد (emf)</div>
                  <div className="mt-1 text-2xl font-black text-emerald-600 tabular-nums dark:text-emerald-400">
                    +{galv.emfV.toFixed(2)} <span className="text-xs">V</span>
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
                  <div className="text-[11px] font-semibold text-slate-500">آند (−) / تغییر جرم</div>
                  <div className="mt-1 text-sm font-black text-rose-600 dark:text-rose-400">
                    {galv.sameElectrode ? '—' : galv.anode.nameFa}
                  </div>
                  <div className="text-xs font-bold text-slate-600 tabular-nums dark:text-slate-300">
                    {galv.sameElectrode
                      ? '0 g'
                      : galv.anode.isGas
                      ? `مصرف H₂: ${galv.h2GasVolStpL} L`
                      : `${galv.anodeDeltaMassG.toFixed(2)} g`}
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
                  <div className="text-[11px] font-semibold text-slate-500">کاتد (+) / تغییر جرم</div>
                  <div className="mt-1 text-sm font-black text-blue-600 dark:text-blue-400">
                    {galv.sameElectrode ? '—' : galv.cathode.nameFa}
                  </div>
                  <div className="text-xs font-bold text-slate-600 tabular-nums dark:text-slate-300">
                    {galv.sameElectrode
                      ? '0 g'
                      : galv.cathode.isGas
                      ? `تولید H₂: ${galv.h2GasVolStpL} L`
                      : `+${galv.cathodeDeltaMassG.toFixed(2)} g`}
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
                  <div className="text-[11px] font-semibold text-slate-500">بار الکتریکی مبادله‌شده</div>
                  <div className="mt-1 text-lg font-black text-amber-600 tabular-nums dark:text-amber-400">
                    {(galv.chargeC / 1000).toFixed(1)} <span className="text-xs">kC</span>
                  </div>
                  <div className="text-[10px] text-slate-500">{galvMolesE.toFixed(2)} mol e⁻</div>
                </div>
              </div>

              {/* Galvanic Cell Apparatus SVG */}
              <div className="rounded-3xl border border-amber-200/80 bg-white/90 p-4 shadow-md dark:border-slate-700 dark:bg-slate-900/85">
                <div className="mb-2 flex items-center justify-between text-xs">
                  <span className="font-extrabold text-slate-800 dark:text-white">
                    سلول گالوانی دوظرفی با پل نمکی (<MathTex tex="\text{KNO}_3" />) و ولت‌سنج دیجیتال
                  </span>
                  <span className="font-bold text-cyan-700 dark:text-cyan-300">
                    {galv.sameElectrode
                      ? 'اختلاف پتانسیل صفر'
                      : galv.anodeSide === 'left'
                      ? 'جریان الکترون: چپ ← راست'
                      : 'جریان الکترون: راست ← چپ'}
                  </span>
                </div>

                <div dir="ltr" className="w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-b from-slate-50 to-amber-50/40 dark:border-slate-800 dark:from-slate-950 dark:to-slate-900">
                  <svg viewBox="0 0 480 295" className="h-auto w-full select-none">
                    {/* Bench */}
                    <rect x="16" y="274" width="448" height="12" rx="4" fill="#cbd5e1" className="dark:fill-slate-700" />

                    {/* External Circuit Wire */}
                    <path
                      d="M 110 120 L 110 46 L 195 46 M 285 46 L 370 46 L 370 120"
                      fill="none"
                      stroke="#334155"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />

                    {/* Electron flow direction arrow & animated glowing electrons */}
                    {!galv.sameElectrode && (
                      <g>
                        {galv.anodeSide === 'left' ? (
                          <>
                            <text x="152" y="37" fontSize="10" fontWeight="800" textAnchor="middle" fill="#d97706">
                              e⁻ ──►
                            </text>
                            <text x="328" y="37" fontSize="10" fontWeight="800" textAnchor="middle" fill="#d97706">
                              e⁻ ──►
                            </text>
                          </>
                        ) : (
                          <>
                            <text x="152" y="37" fontSize="10" fontWeight="800" textAnchor="middle" fill="#d97706">
                              ◄── e⁻
                            </text>
                            <text x="328" y="37" fontSize="10" fontWeight="800" textAnchor="middle" fill="#d97706">
                              ◄── e⁻
                            </text>
                          </>
                        )}
                        {/* Moving electron dots along top wire */}
                        {[0, 1, 2].map((idx) => {
                          const offset = ((galvMolesE * 65 + idx * 28) % 75);
                          const x1 = galv.anodeSide === 'left' ? 115 + offset : 190 - offset;
                          const x2 = galv.anodeSide === 'left' ? 290 + offset : 365 - offset;
                          return (
                            <g key={idx}>
                              <circle cx={x1} cy="46" r="4" fill="#facc15" stroke="#b45309" strokeWidth="1" />
                              <circle cx={x2} cy="46" r="4" fill="#facc15" stroke="#b45309" strokeWidth="1" />
                            </g>
                          );
                        })}
                      </g>
                    )}

                    {/* Digital Voltmeter */}
                    <g transform="translate(192, 22)">
                      <rect x="0" y="0" width="96" height="48" rx="10" fill="#0f172a" stroke="#475569" strokeWidth="2" />
                      <text x="48" y="15" fontSize="8.5" fontWeight="700" textAnchor="middle" fill="#94a3b8">
                        VOLTMETER (emf)
                      </text>
                      <rect x="10" y="20" width="76" height="22" rx="4" fill="#064e3b" />
                      <text x="48" y="36" fontSize="14" fontWeight="900" textAnchor="middle" fill="#34d399" fontFamily="monospace">
                        +{galv.emfV.toFixed(2)} V
                      </text>
                    </g>

                    {/* LEFT BEAKER */}
                    <g>
                      <rect x="52" y="176" width="136" height="92" rx="6" fill={galv.leftSpec.solutionColor} />
                      {/* Electrode strip (or SHE Pt+H2) */}
                      <rect
                        x={110 - leftWidth / 2}
                        y="114"
                        width={leftWidth}
                        height="130"
                        rx="3"
                        fill={galv.leftSpec.metalColor}
                        stroke="#334155"
                        strokeWidth="1.8"
                      />
                      {/* Cathode plating shimmer or Anode corrosion dots */}
                      {!galv.sameElectrode && !galv.leftSpec.isGas && galv.anodeSide !== 'left' && galvMolesE > 0.05 && (
                        <rect
                          x={110 - leftWidth / 2 - 2}
                          y="176"
                          width={leftWidth + 4}
                          height="68"
                          rx="3"
                          fill={galv.leftSpec.metalColor}
                          fillOpacity="0.6"
                          stroke="#f59e0b"
                          strokeWidth="1.4"
                          strokeDasharray="3 2"
                        />
                      )}
                      {galv.leftSpec.isGas && (
                        <g>
                          <rect x="92" y="140" width="36" height="106" rx="6" fill="none" stroke="#64748b" strokeWidth="1.4" strokeDasharray="3 2" />
                          <circle cx="104" cy="222" r="3" fill="#fff" stroke="#0284c7" className="animate-bubble" />
                          <circle cx="116" cy="214" r="2.5" fill="#fff" stroke="#0284c7" className="animate-bubble" />
                        </g>
                      )}
                      <path d="M 48 136 L 52 140 L 52 264 Q 52 270 60 270 L 180 270 Q 188 270 188 264 L 188 140 L 192 136" fill="none" stroke="#475569" strokeWidth="2.6" />
                      {/* Label pill */}
                      <rect x="64" y="84" width="92" height="22" rx="11" fill={galv.anodeSide === 'left' ? '#ffe4e6' : galv.sameElectrode ? '#e2e8f0' : '#dbeafe'} stroke={galv.anodeSide === 'left' ? '#f43f5e' : '#3b82f6'} strokeWidth="1.2" />
                      <text x="110" y="99" fontSize="9.5" fontWeight="800" textAnchor="middle" fill={galv.anodeSide === 'left' ? '#be123c' : '#1d4ed8'}>
                        {galv.leftSpec.symbol} ({galv.sameElectrode ? '0' : galv.anodeSide === 'left' ? 'ANODE −' : 'CATHODE +'})
                      </text>
                      <text x="110" y="260" fontSize="10" fontWeight="700" textAnchor="middle" fill="#334155">
                        E° = {galv.leftSpec.e0 >= 0 ? `+${galv.leftSpec.e0.toFixed(2)}` : galv.leftSpec.e0.toFixed(2)} V
                      </text>
                    </g>

                    {/* RIGHT BEAKER */}
                    <g>
                      <rect x="292" y="176" width="136" height="92" rx="6" fill={galv.rightSpec.solutionColor} />
                      <rect
                        x={370 - rightWidth / 2}
                        y="114"
                        width={rightWidth}
                        height="130"
                        rx="3"
                        fill={galv.rightSpec.metalColor}
                        stroke="#334155"
                        strokeWidth="1.8"
                      />
                      {!galv.sameElectrode && !galv.rightSpec.isGas && galv.anodeSide !== 'right' && galvMolesE > 0.05 && (
                        <rect
                          x={370 - rightWidth / 2 - 2}
                          y="176"
                          width={rightWidth + 4}
                          height="68"
                          rx="3"
                          fill={galv.rightSpec.metalColor}
                          fillOpacity="0.6"
                          stroke="#f59e0b"
                          strokeWidth="1.4"
                          strokeDasharray="3 2"
                        />
                      )}
                      {galv.rightSpec.isGas && (
                        <g>
                          <rect x="352" y="140" width="36" height="106" rx="6" fill="none" stroke="#64748b" strokeWidth="1.4" strokeDasharray="3 2" />
                          <circle cx="364" cy="222" r="3" fill="#fff" stroke="#0284c7" className="animate-bubble" />
                          <circle cx="376" cy="214" r="2.5" fill="#fff" stroke="#0284c7" className="animate-bubble" />
                        </g>
                      )}
                      <path d="M 288 136 L 292 140 L 292 264 Q 292 270 300 270 L 420 270 Q 428 270 428 264 L 428 140 L 432 136" fill="none" stroke="#475569" strokeWidth="2.6" />
                      <rect x="324" y="84" width="92" height="22" rx="11" fill={galv.anodeSide === 'right' ? '#ffe4e6' : galv.sameElectrode ? '#e2e8f0' : '#dbeafe'} stroke={galv.anodeSide === 'right' ? '#f43f5e' : '#3b82f6'} strokeWidth="1.2" />
                      <text x="370" y="99" fontSize="9.5" fontWeight="800" textAnchor="middle" fill={galv.anodeSide === 'right' ? '#be123c' : '#1d4ed8'}>
                        {galv.rightSpec.symbol} ({galv.sameElectrode ? '0' : galv.anodeSide === 'right' ? 'ANODE −' : 'CATHODE +'})
                      </text>
                      <text x="370" y="260" fontSize="10" fontWeight="700" textAnchor="middle" fill="#334155">
                        E° = {galv.rightSpec.e0 >= 0 ? `+${galv.rightSpec.e0.toFixed(2)}` : galv.rightSpec.e0.toFixed(2)} V
                      </text>
                    </g>

                    {/* SALT BRIDGE U-TUBE */}
                    <path
                      d="M 164 214 L 164 134 Q 164 114 184 114 L 296 114 Q 316 114 316 134 L 316 214"
                      fill="none"
                      stroke="#64748b"
                      strokeWidth="22"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 164 214 L 164 134 Q 164 114 184 114 L 296 114 Q 316 114 316 134 L 316 214"
                      fill="none"
                      stroke="#fef9c3"
                      strokeWidth="17"
                      strokeLinecap="round"
                    />
                    <text x="240" y="118" fontSize="9" fontWeight="800" textAnchor="middle" fill="#854d0e">
                      Salt Bridge (KNO₃)
                    </text>
                    {!galv.sameElectrode && (
                      <>
                        <text x="240" y="138" fontSize="9" fontWeight="800" textAnchor="middle" fill="#dc2626">
                          {galv.anodeSide === 'left' ? '◄── NO₃⁻ (to Anode)' : 'NO₃⁻ (to Anode) ──►'}
                        </text>
                        <text x="240" y="152" fontSize="9" fontWeight="800" textAnchor="middle" fill="#2563eb">
                          {galv.anodeSide === 'left' ? 'K⁺ (to Cathode) ──►' : '◄── K⁺ (to Cathode)'}
                        </text>
                      </>
                    )}
                  </svg>
                </div>
              </div>

              {/* Live Half-Reactions & Overall KaTeX Card */}
              <div className="space-y-2.5 rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-3 dark:border-rose-900/60 dark:bg-rose-950/35">
                    <div className="mb-1 text-xs font-extrabold text-rose-800 dark:text-rose-300">
                      نیم‌واکنش آند (اکسایش −)
                    </div>
                    <MathTex block tex={galv.anode.oxidationHalfTex} className="text-xs text-rose-950 dark:text-rose-100" />
                  </div>
                  <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-3 dark:border-blue-900/60 dark:bg-blue-950/35">
                    <div className="mb-1 text-xs font-extrabold text-blue-800 dark:text-blue-300">
                      نیم‌واکنش کاتد (کاهش +)
                    </div>
                    <MathTex block tex={galv.cathode.reductionHalfTex} className="text-xs text-blue-950 dark:text-blue-100" />
                  </div>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3 text-center dark:border-emerald-900/60 dark:bg-emerald-950/35">
                  <div className="mb-1 text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
                    واکنش کلی موازنه‌شده و نماد سلول
                  </div>
                  <MathTex block tex={galv.overallTex} className="text-sm text-emerald-950 dark:text-emerald-100" />
                  <div className="mt-1.5 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-700 dark:text-slate-300">
                    <MathTex tex={`\\text{emf} = E^\\circ_{\\text{cat}} - E^\\circ_{\\text{an}} = (${galv.cathode.e0.toFixed(2)}) - (${galv.anode.e0.toFixed(2)}) = +${galv.emfV.toFixed(2)}\\ \\text{V}`} />
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT CONTROLS: Electrode Pickers + Electron Transfer + E° Ladder */}
            <div className="space-y-4 lg:col-span-5">
              {/* Electron Transfer Controls */}
              <div className="rounded-3xl border border-cyan-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-extrabold text-slate-800 dark:text-white">
                    مقدار الکترون مبادله‌شده (<MathTex tex="n_{e^-}" />)
                  </span>
                  <span className="rounded-lg bg-cyan-100 px-2 py-0.5 text-xs font-black text-cyan-800 tabular-nums dark:bg-cyan-950 dark:text-cyan-300">
                    {galvMolesE.toFixed(2)} mol e⁻
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1.5}
                  step={0.02}
                  value={galvMolesE}
                  onChange={(e) => {
                    setGalvPlaying(false);
                    setGalvMolesE(Number(e.target.value));
                  }}
                  className="chem-slider w-full bg-cyan-200 text-cyan-600 dark:bg-slate-700 dark:text-cyan-400"
                />
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (galvMolesE >= 1.48) setGalvMolesE(0);
                      setGalvPlaying((p) => !p);
                    }}
                    disabled={galv.sameElectrode}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold text-white transition disabled:opacity-40 ${
                      galvPlaying ? 'bg-rose-600 hover:bg-rose-700' : 'bg-cyan-600 hover:bg-cyan-700'
                    }`}
                  >
                    {galvPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    <span>{galvPlaying ? 'توقف جریان' : 'اجرای کارکرد سلول'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const tmp = leftId;
                      setLeftId(rightId);
                      setRightId(tmp);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                    title="جابه‌جایی دو نیم‌سلول"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    <span>تعویض</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGalvPlaying(false);
                      setGalvMolesE(0);
                    }}
                    className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Electrode Pickers */}
              <div className="rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="mb-2 text-xs font-extrabold text-slate-700 dark:text-slate-200">
                      نیم‌سلول چپ
                    </div>
                    <div className="space-y-1.5">
                      {ELECTRODES.map((el) => (
                        <button
                          key={el.id}
                          type="button"
                          onClick={() => setLeftId(el.id)}
                          className={`flex w-full items-center justify-between rounded-xl border px-2.5 py-1.5 text-xs font-bold transition ${
                            leftId === el.id
                              ? 'border-cyan-500 bg-cyan-50 text-cyan-900 dark:bg-cyan-950/60 dark:text-cyan-200'
                              : 'border-slate-200 bg-slate-50/70 text-slate-700 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300'
                          }`}
                        >
                          <span>{el.nameFa}</span>
                          <span dir="ltr" className="font-mono text-[11px] opacity-80">
                            {el.e0 >= 0 ? `+${el.e0.toFixed(2)}` : el.e0.toFixed(2)} V
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="mb-2 text-xs font-extrabold text-slate-700 dark:text-slate-200">
                      نیم‌سلول راست
                    </div>
                    <div className="space-y-1.5">
                      {ELECTRODES.map((el) => (
                        <button
                          key={el.id}
                          type="button"
                          onClick={() => setRightId(el.id)}
                          className={`flex w-full items-center justify-between rounded-xl border px-2.5 py-1.5 text-xs font-bold transition ${
                            rightId === el.id
                              ? 'border-blue-500 bg-blue-50 text-blue-900 dark:bg-blue-950/60 dark:text-blue-200'
                              : 'border-slate-200 bg-slate-50/70 text-slate-700 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300'
                          }`}
                        >
                          <span>{el.nameFa}</span>
                          <span dir="ltr" className="font-mono text-[11px] opacity-80">
                            {el.e0 >= 0 ? `+${el.e0.toFixed(2)}` : el.e0.toFixed(2)} V
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* ==================== MODE 2: ELECTROLYTIC CELL ==================== */
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            {/* Mode Tabs */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(
                [
                  { id: 'water', title: 'برقکافت آب', sub: 'نسبت ۲ به ۱ (H₂ / O₂)' },
                  { id: 'molten_nacl', title: 'برقکافت NaCl مذاب', sub: 'سلول داونز (Na + Cl₂)' },
                  { id: 'copper_plating', title: 'آبکاری با مس', sub: 'پوشش‌دهی کاتد در CuSO₄' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setElecPlaying(false);
                    setElecMode(item.id);
                    setVoltageV(item.id === 'molten_nacl' ? 5.5 : item.id === 'water' ? 3.0 : 1.5);
                  }}
                  className={`rounded-2xl border p-3 text-right transition ${
                    elecMode === item.id
                      ? 'border-violet-500 bg-violet-50/90 shadow-sm dark:border-violet-500 dark:bg-violet-950/50'
                      : 'border-slate-200 bg-white/85 dark:border-slate-800 dark:bg-slate-900/80'
                  }`}
                >
                  <div className="text-xs font-extrabold text-slate-800 dark:text-white">{item.title}</div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{item.sub}</div>
                </button>
              ))}
            </div>

            {/* Electrolytic Tank Illustration SVG */}
            <div className="rounded-3xl border border-amber-200/80 bg-white/90 p-4 shadow-md dark:border-slate-700 dark:bg-slate-900/85">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-extrabold text-slate-800 dark:text-white">{elec.titleFa}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    elec.isActive
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                  }`}
                >
                  {elec.isActive
                    ? `برقکافت فعال (${voltageV.toFixed(1)} V ≥ ${elec.minVoltageV} V)`
                    : `ولتاژ ناکافی (حداقل ${elec.minVoltageV} V لازم است)`}
                </span>
              </div>

              <div dir="ltr" className="w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-b from-slate-50 to-indigo-50/30 dark:border-slate-800 dark:from-slate-950 dark:to-slate-900">
                <svg viewBox="0 0 460 285" className="h-auto w-full select-none">
                  {/* DC Power Supply at top */}
                  <g transform="translate(160, 14)">
                    <rect x="0" y="0" width="140" height="46" rx="10" fill="#1e1b4b" stroke="#6366f1" strokeWidth="2" />
                    <text x="70" y="16" fontSize="8.5" fontWeight="700" textAnchor="middle" fill="#a5b4fc">
                      DC POWER SUPPLY
                    </text>
                    <text x="70" y="36" fontSize="15" fontWeight="900" textAnchor="middle" fill="#fde047" fontFamily="monospace">
                      {voltageV.toFixed(1)} V
                    </text>
                    <circle cx="14" cy="36" r="5" fill="#3b82f6" />
                    <text x="14" y="39" fontSize="8" fontWeight="900" textAnchor="middle" fill="#fff">
                      −
                    </text>
                    <circle cx="126" cy="36" r="5" fill="#ef4444" />
                    <text x="126" y="39" fontSize="8" fontWeight="900" textAnchor="middle" fill="#fff">
                      +
                    </text>
                  </g>

                  {/* Wires: Left = Cathode (−), Right = Anode (+) */}
                  <path d="M 160 44 L 146 44 L 146 120" fill="none" stroke="#3b82f6" strokeWidth="3" />
                  <path d="M 300 44 L 314 44 L 314 120" fill="none" stroke="#ef4444" strokeWidth="3" />

                  {/* Electrolytic Tank */}
                  <rect
                    x="74"
                    y="148"
                    width="312"
                    height="118"
                    rx="10"
                    fill={
                      elecMode === 'water'
                        ? 'rgba(186, 230, 253, 0.45)'
                        : elecMode === 'molten_nacl'
                        ? 'rgba(251, 146, 60, 0.42)'
                        : 'rgba(56, 189, 248, 0.52)'
                    }
                  />
                  <path d="M 70 120 L 74 126 L 74 260 Q 74 268 84 268 L 376 268 Q 386 268 386 260 L 386 126 L 390 120" fill="none" stroke="#475569" strokeWidth="2.8" />

                  {elecMode === 'water' ? (
                    <>
                      {/* Inverted graduated collection tubes showing exact 2:1 H2 vs O2 ratio! */}
                      {(() => {
                        const h2Fill = elec.isActive ? clamp((elec.cathodeGasL / 18) * 76, 4, 76) : 0;
                        const o2Fill = h2Fill / 2;
                        return (
                          <>
                            {/* Left Tube (Cathode - H2) */}
                            <rect x="120" y="96" width="52" height="122" rx="18" fill="rgba(255,255,255,0.28)" stroke="#475569" strokeWidth="2" />
                            {/* Gas pocket at top of H2 tube */}
                            <rect x="122" y="98" width="48" height={h2Fill} rx="14" fill="#dbeafe" fillOpacity="0.88" />
                            <text x="146" y={108 + Math.min(22, h2Fill / 2)} fontSize="10" fontWeight="800" textAnchor="middle" fill="#1d4ed8">
                              H₂ (2V)
                            </text>
                            <rect x="140" y="182" width="12" height="58" rx="2" fill="#334155" />

                            {/* Right Tube (Anode - O2) */}
                            <rect x="288" y="96" width="52" height="122" rx="18" fill="rgba(255,255,255,0.28)" stroke="#475569" strokeWidth="2" />
                            {/* Gas pocket at top of O2 tube (EXACTLY HALF HEIGHT!) */}
                            <rect x="290" y="98" width="48" height={o2Fill} rx="14" fill="#fee2e2" fillOpacity="0.88" />
                            <text x="314" y={108 + Math.min(18, o2Fill / 2)} fontSize="10" fontWeight="800" textAnchor="middle" fill="#b91c1c">
                              O₂ (1V)
                            </text>
                            <rect x="308" y="182" width="12" height="58" rx="2" fill="#334155" />

                            {/* Bubbles when active */}
                            {elec.isActive && elecMolesE > 0 && (
                              <g>
                                {[0, 1, 2, 3].map((i) => (
                                  <circle
                                    key={`h-${i}`}
                                    cx={138 + i * 5}
                                    cy={204 - (i % 2) * 14}
                                    r="3"
                                    fill="#fff"
                                    stroke="#2563eb"
                                    className="animate-bubble"
                                    style={{ animationDelay: `${i * 0.25}s` }}
                                  />
                                ))}
                                {[0, 1].map((i) => (
                                  <circle
                                    key={`o-${i}`}
                                    cx={308 + i * 10}
                                    cy={204 - i * 10}
                                    r="3"
                                    fill="#fff"
                                    stroke="#dc2626"
                                    className="animate-bubble"
                                    style={{ animationDelay: `${i * 0.4}s` }}
                                  />
                                ))}
                              </g>
                            )}
                          </>
                        );
                      })()}
                    </>
                  ) : elecMode === 'molten_nacl' ? (
                    <>
                      {/* Inert Graphite Electrodes in Molten NaCl */}
                      <rect x="134" y="114" width="24" height="128" rx="3" fill="#334155" />
                      <rect x="302" y="114" width="24" height="128" rx="3" fill="#334155" />
                      {/* Silvery Molten Na layer at cathode */}
                      {elec.isActive && elecMolesE > 0.02 && (
                        <ellipse
                          cx="146"
                          cy="152"
                          rx={14 + clamp(elecMolesE * 14, 0, 22)}
                          ry="7"
                          fill="#e2e8f0"
                          stroke="#64748b"
                          strokeWidth="1.5"
                        />
                      )}
                      {/* Greenish Cl2 gas bubbles at anode */}
                      {elec.isActive && elecMolesE > 0.02 &&
                        [0, 1, 2, 3].map((i) => (
                          <circle
                            key={i}
                            cx={304 + i * 7}
                            cy={200 - (i % 2) * 16}
                            r="3.8"
                            fill="#bef264"
                            stroke="#65a30d"
                            className="animate-bubble"
                            style={{ animationDelay: `${i * 0.28}s` }}
                          />
                        ))}
                      <text x="230" y="254" fontSize="10" fontWeight="800" textAnchor="middle" fill="#9a3412">
                        Molten NaCl (801°C) — Na⁺ → Cathode (−) | Cl⁻ → Anode (+)
                      </text>
                    </>
                  ) : (
                    <>
                      {/* Copper Electroplating: Spoon at Cathode, Pure Cu Bar at Anode */}
                      {(() => {
                        const coat = elec.isActive ? clamp(elecMolesE / 1.5, 0, 1) : 0;
                        return (
                          <>
                            {/* Spoon / Key object at Cathode getting copper-plated */}
                            <rect x="142" y="114" width="8" height="72" rx="3" fill="#94a3b8" />
                            <ellipse
                              cx="146"
                              cy="210"
                              rx={18 + coat * 5}
                              ry={28 + coat * 4}
                              fill={coat > 0.05 ? '#d97706' : '#94a3b8'}
                              fillOpacity={coat > 0.05 ? 0.35 + coat * 0.65 : 1}
                              stroke="#92400e"
                              strokeWidth={1.5 + coat * 2}
                            />
                            {/* Pure Copper Anode thinning */}
                            <rect
                              x={314 - (14 - coat * 6)}
                              y="114"
                              width={28 - coat * 12}
                              height="128"
                              rx="3"
                              fill="#d97706"
                              stroke="#78350f"
                              strokeWidth="1.8"
                            />
                            {/* Cu2+ migration arrow */}
                            {elec.isActive && (
                              <text x="230" y="198" fontSize="10.5" fontWeight="800" textAnchor="middle" fill="#0369a1">
                                ◄── Cu²⁺(aq) ──
                              </text>
                            )}
                          </>
                        );
                      })()}
                    </>
                  )}

                  {/* Polarity Labels */}
                  <text x="146" y="84" fontSize="10" fontWeight="800" textAnchor="middle" fill="#1d4ed8">
                    CATHODE (−) کاهش
                  </text>
                  <text x="314" y="84" fontSize="10" fontWeight="800" textAnchor="middle" fill="#b91c1c">
                    ANODE (+) اکسایش
                  </text>
                </svg>
              </div>
            </div>

            {/* Half-reactions for Electrolysis */}
            <div className="space-y-2.5 rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-3 dark:border-blue-900 dark:bg-blue-950/35">
                  <div className="mb-1 text-xs font-extrabold text-blue-800 dark:text-blue-300">
                    کاتد (−): {elec.cathodeProductFa}
                  </div>
                  <MathTex block tex={elec.cathodeHalfTex} className="text-xs text-blue-950 dark:text-blue-100" />
                  <div className="mt-1 text-center text-xs font-black text-blue-700 dark:text-blue-300">
                    {elec.cathodeMetric}
                  </div>
                </div>
                <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-3 dark:border-rose-900 dark:bg-rose-950/35">
                  <div className="mb-1 text-xs font-extrabold text-rose-800 dark:text-rose-300">
                    آند (+): {elec.anodeProductFa}
                  </div>
                  <MathTex block tex={elec.anodeHalfTex} className="text-xs text-rose-950 dark:text-rose-100" />
                  <div className="mt-1 text-center text-xs font-black text-rose-700 dark:text-rose-300">
                    {elec.anodeMetric}
                  </div>
                </div>
              </div>
              <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-2.5 text-center dark:border-violet-900 dark:bg-violet-950/35">
                <MathTex block tex={elec.overallTex} className="text-sm text-violet-950 dark:text-violet-100" />
              </div>
            </div>
          </div>

          {/* RIGHT CONTROLS: DC Power Supply & Faraday Moles */}
          <div className="space-y-4 lg:col-span-5">
            <div className="space-y-4 rounded-3xl border border-violet-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
              <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-800 dark:text-white">
                <Cpu className="h-4 w-4 text-violet-500" />
                تنظیمات منبع تغذیه مستقیم (DC)
              </h3>

              <div>
                <div className="mb-1 flex justify-between text-xs font-bold">
                  <span className="text-slate-700 dark:text-slate-200">ولتاژ باتری / منبع DC</span>
                  <span className="text-sm font-black text-violet-600 tabular-nums dark:text-violet-400">
                    {voltageV.toFixed(1)} V
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={8}
                  step={0.1}
                  value={voltageV}
                  onChange={(e) => setVoltageV(Number(e.target.value))}
                  className="chem-slider w-full bg-violet-200 text-violet-600 dark:bg-slate-700 dark:text-violet-400"
                />
                <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  ولتاژ آستانه تئوری این سلول: <strong className="text-slate-800 dark:text-slate-200">{elec.minVoltageV} V</strong>
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs font-bold">
                  <span className="text-slate-700 dark:text-slate-200">
                    مول الکترون عبوری (<MathTex tex="n_{e^-}" />)
                  </span>
                  <span className="text-sm font-black text-indigo-600 tabular-nums dark:text-indigo-400">
                    {elecMolesE.toFixed(2)} mol
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1.5}
                  step={0.02}
                  value={elecMolesE}
                  onChange={(e) => {
                    setElecPlaying(false);
                    setElecMolesE(Number(e.target.value));
                  }}
                  className="chem-slider w-full bg-indigo-200 text-indigo-600 dark:bg-slate-700 dark:text-indigo-400"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (elecMolesE >= 1.48) setElecMolesE(0);
                    setElecPlaying((p) => !p);
                  }}
                  disabled={!elec.isActive}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold text-white transition disabled:opacity-40 ${
                    elecPlaying ? 'bg-rose-600 hover:bg-rose-700' : 'bg-violet-600 hover:bg-violet-700'
                  }`}
                >
                  {elecPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  <span>{elecPlaying ? 'توقف برقکافت' : 'شروع برقکافت'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setElecPlaying(false);
                    setElecMolesE(0);
                  }}
                  className="rounded-xl bg-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="rounded-3xl border border-amber-200/80 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/35 dark:text-amber-200">
              <div className="mb-1.5 font-extrabold">نکته طلایی مقایسه سلول گالوانی و الکترولیتی:</div>
              <ul className="list-disc space-y-1 pr-4">
                <li>در <strong>هر دو سلول</strong>، آند محل اکسایش و کاتد محل کاهش است.</li>
                <li>در سلول گالوانی آند قطب <strong>منفی</strong> و کاتد قطب <strong>مثبت</strong> است؛ ولی در سلول الکترولیتی آند به قطب <strong>مثبت</strong> باتری و کاتد به قطب <strong>منفی</strong> باتری وصل می‌شود!</li>
                <li>در برقکافت آب، حجم گاز <MathTex tex="\text{H}_2" /> تولیدی در کاتد دقیقاً <strong>۲ برابر</strong> حجم گاز <MathTex tex="\text{O}_2" /> در آند است.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
