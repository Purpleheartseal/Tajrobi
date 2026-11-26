import React, { useEffect, useMemo, useState } from 'react';
import {
  Droplets,
  Flame,
  Lightbulb,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Thermometer,
  Beaker,
  Eye,
} from 'lucide-react';
import { MathTex } from './MathTex';
import {
  ACIDS,
  BASES,
  INDICATORS,
  SALTS,
  AcidId,
  BaseId,
  IndicatorId,
  SaltId,
  calculateTitrationPoint,
  generateTitrationCurve,
  getAcidSpec,
  getBaseSpec,
  getIndicatorColor,
  calculateSolubilityState,
  getSaltSpec,
  getSolubilityPer100g,
  formatSciTex,
  clamp,
} from '../utils/chemEngine';

type SubMode = 'titration' | 'solubility';

export const SolutionsTitrationBench: React.FC = () => {
  const [mode, setMode] = useState<SubMode>('titration');

  // --- Titration state ---
  const [acidId, setAcidId] = useState<AcidId>('hcl');
  const [acidConcM, setAcidConcM] = useState<number>(0.1);
  const [acidVolMl, setAcidVolMl] = useState<number>(25);
  const [baseId, setBaseId] = useState<BaseId>('naoh');
  const [baseConcM, setBaseConcM] = useState<number>(0.1);
  const [baseVolMl, setBaseVolMl] = useState<number>(0);
  const [indicatorId, setIndicatorId] = useState<IndicatorId>('phenolphthalein');
  const [autoDrip, setAutoDrip] = useState<boolean>(false);

  // --- Solubility state ---
  const [saltId, setSaltId] = useState<SaltId>('kno3');
  const [waterTempC, setWaterTempC] = useState<number>(30);
  const [addedSaltG, setAddedSaltG] = useState<number>(80);
  const [waterMassG, setWaterMassG] = useState<number>(100);

  // Auto-dripping burette effect
  useEffect(() => {
    if (!autoDrip || mode !== 'titration') return;
    const timer = setInterval(() => {
      setBaseVolMl((prev) => {
        if (prev >= 60) {
          setAutoDrip(false);
          return 60;
        }
        return Number(Math.min(60, prev + 0.5).toFixed(1));
      });
    }, 110);
    return () => clearInterval(timer);
  }, [autoDrip, mode]);

  const acidSpec = getAcidSpec(acidId);
  const baseSpec = getBaseSpec(baseId);

  const titrationRes = useMemo(
    () =>
      calculateTitrationPoint({
        acidId,
        acidConcM,
        acidVolMl,
        baseId,
        baseConcM,
        baseVolMl,
      }),
    [acidId, acidConcM, acidVolMl, baseId, baseConcM, baseVolMl]
  );

  const indicatorColor = useMemo(
    () => getIndicatorColor(indicatorId, titrationRes.pH),
    [indicatorId, titrationRes.pH]
  );

  const curvePoints = useMemo(
    () =>
      generateTitrationCurve(
        { acidId, acidConcM, acidVolMl, baseId, baseConcM },
        60
      ),
    [acidId, acidConcM, acidVolMl, baseId, baseConcM]
  );

  // Particle microscope deterministic particle layout based on actual species concentrations
  const particles = useMemo(() => {
    const totalScale = Math.max(
      titrationRes.h3o + titrationRes.oh + titrationRes.haConc + titrationRes.aMinusConc + titrationRes.cationConc,
      0.01
    );
    const maxDots = 26;
    const toCount = (c: number, minIfPresent = 0) => {
      const raw = Math.round((c / totalScale) * maxDots);
      if (c > 1e-4 && raw === 0) return minIfPresent;
      return clamp(raw, 0, 14);
    };

    const nH3O = titrationRes.pH < 6.5 ? Math.max(1, toCount(titrationRes.h3o, 1)) : titrationRes.pH < 7.5 ? 1 : 0;
    const nOH = titrationRes.pH > 7.5 ? Math.max(1, toCount(titrationRes.oh, 1)) : titrationRes.pH > 6.5 ? 1 : 0;
    const nHA = acidSpec.strong ? 0 : toCount(titrationRes.haConc, titrationRes.haConc > 1e-3 ? 1 : 0);
    const nA = toCount(titrationRes.aMinusConc, titrationRes.aMinusConc > 1e-3 ? 1 : 0);
    const nM = baseVolMl > 0.2 ? Math.max(1, toCount(titrationRes.cationConc, 1)) : 0;

    type ParticleType = 'H3O' | 'OH' | 'HA' | 'A' | 'M';
    const list: { type: ParticleType; x: number; y: number }[] = [];
    const types: ParticleType[] = [
      ...Array<ParticleType>(nH3O).fill('H3O'),
      ...Array<ParticleType>(nOH).fill('OH'),
      ...Array<ParticleType>(nHA).fill('HA'),
      ...Array<ParticleType>(nA).fill('A'),
      ...Array<ParticleType>(nM).fill('M'),
    ];
    // Deterministic phyllotaxis spiral inside radius 58 around (75, 75)
    types.forEach((type, idx) => {
      const angle = idx * 2.39996;
      const r = Math.min(54, 12 + Math.sqrt(idx + 0.5) * 10.5);
      list.push({
        type,
        x: 75 + Math.cos(angle) * r,
        y: 75 + Math.sin(angle) * r,
      });
    });
    return { list, nH3O, nOH, nHA, nA, nM };
  }, [titrationRes, acidSpec.strong, baseVolMl]);

  // --- Solubility computations ---
  const saltSpec = getSaltSpec(saltId);
  const solState = useMemo(
    () => calculateSolubilityState(saltId, waterTempC, addedSaltG, waterMassG),
    [saltId, waterTempC, addedSaltG, waterMassG]
  );

  // Titration presets
  const applyTitrationPreset = (preset: 'strong' | 'vinegar' | 'buffer' | 'diprotic') => {
    setAutoDrip(false);
    if (preset === 'strong') {
      setAcidId('hcl');
      setAcidConcM(0.1);
      setAcidVolMl(25);
      setBaseId('naoh');
      setBaseConcM(0.1);
      setBaseVolMl(0);
      setIndicatorId('bromothymol_blue');
    } else if (preset === 'vinegar') {
      setAcidId('ch3cooh');
      setAcidConcM(0.1);
      setAcidVolMl(25);
      setBaseId('naoh');
      setBaseConcM(0.1);
      setBaseVolMl(25);
      setIndicatorId('phenolphthalein');
    } else if (preset === 'buffer') {
      setAcidId('ch3cooh');
      setAcidConcM(0.12);
      setAcidVolMl(25);
      setBaseId('naoh');
      setBaseConcM(0.12);
      setBaseVolMl(12.5);
      setIndicatorId('universal');
    } else {
      setAcidId('h2so4');
      setAcidConcM(0.1);
      setAcidVolMl(20);
      setBaseId('koh');
      setBaseConcM(0.1);
      setBaseVolMl(40);
      setIndicatorId('bromothymol_blue');
    }
  };

  // SVG Titration curve coordinate helpers
  const chartW = 420;
  const chartH = 240;
  const padL = 42;
  const padR = 16;
  const padT = 16;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const xForV = (v: number) => padL + (clamp(v, 0, 60) / 60) * plotW;
  const yForPH = (p: number) => padT + ((14 - clamp(p, 0, 14)) / 14) * plotH;

  const fullPathD = useMemo(() => {
    return curvePoints
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xForV(pt.vBaseMl).toFixed(1)} ${yForPH(pt.pH).toFixed(1)}`)
      .join(' ');
  }, [curvePoints]);

  const activePathD = useMemo(() => {
    const pts = curvePoints.filter((pt) => pt.vBaseMl <= baseVolMl);
    pts.push({ vBaseMl: baseVolMl, pH: titrationRes.pH });
    return pts
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xForV(pt.vBaseMl).toFixed(1)} ${yForPH(pt.pH).toFixed(1)}`)
      .join(' ');
  }, [curvePoints, baseVolMl, titrationRes.pH]);

  const activeInd = INDICATORS.find((i) => i.id === indicatorId) ?? INDICATORS[0];

  // Solubility chart helpers
  const sChartW = 440;
  const sChartH = 260;
  const sPadL = 48;
  const sPadR = 18;
  const sPadT = 16;
  const sPadB = 36;
  const sPlotW = sChartW - sPadL - sPadR;
  const sPlotH = sChartH - sPadT - sPadB;
  const sxForT = (t: number) => sPadL + (clamp(t, 0, 100) / 100) * sPlotW;
  const syForS = (g: number) => sPadT + ((260 - clamp(g, 0, 260)) / 260) * sPlotH;
  const normalizedAddedPer100 = (addedSaltG / Math.max(waterMassG, 10)) * 100;

  return (
    <div className="space-y-5">
      {/* Sub-mode switcher + curriculum badges */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200/80 bg-white/85 p-3 shadow-sm backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/80">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('titration')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              mode === 'titration'
                ? 'bg-gradient-to-l from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-500/20'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <Droplets className="h-4 w-4" />
            <span>بورت تیتراسیون، pH و رسانایی</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoDrip(false);
              setMode('solubility');
            }}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition ${
              mode === 'solubility'
                ? 'bg-gradient-to-l from-amber-500 to-orange-600 text-white shadow-md shadow-amber-500/20'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <Flame className="h-4 w-4" />
            <span>انحلال‌پذیری و تبلور با چراغ بونزن</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            شیمی ۱۰ فصل ۳
          </span>
          <span className="rounded-full border border-cyan-200 bg-cyan-50 px-2.5 py-1 text-cyan-700 dark:border-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300">
            شیمی ۱۲ فصل ۱
          </span>
        </div>
      </div>

      {mode === 'titration' ? (
        <>
          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 font-bold text-slate-600 dark:text-slate-300">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              آزمایش‌های پیشنهادی:
            </span>
            <button
              type="button"
              onClick={() => applyTitrationPreset('strong')}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 transition hover:border-emerald-400 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
            >
              قوی + قوی (<MathTex tex="\text{HCl} + \text{NaOH}" />)
            </button>
            <button
              type="button"
              onClick={() => applyTitrationPreset('vinegar')}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 transition hover:border-pink-400 hover:text-pink-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
            >
              هم‌ارزی بازی استیک اسید (<MathTex tex="\text{pH}>7" />)
            </button>
            <button
              type="button"
              onClick={() => applyTitrationPreset('buffer')}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
            >
              نقطه نیم‌هم‌ارزی بافر (<MathTex tex="\text{pH}=\text{p}K_a" />)
            </button>
            <button
              type="button"
              onClick={() => applyTitrationPreset('diprotic')}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-slate-700 transition hover:border-cyan-400 hover:text-cyan-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
            >
              اسید دوپروتونی (<MathTex tex="\text{H}_2\text{SO}_4 + \text{KOH}" />)
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* LEFT/MAIN WORKBENCH: Glassware + Conductivity + Microscope */}
            <div className="space-y-4 lg:col-span-7">
              {/* Floating Telemetry Strip */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-3 shadow-sm dark:border-slate-700/80 dark:bg-slate-900/85">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">مقدار pH لحظه‌ای</div>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span
                      className="text-2xl font-black tabular-nums"
                      style={{ color: titrationRes.pH < 6.5 ? '#dc2626' : titrationRes.pH > 7.5 ? '#2563eb' : '#16a34a' }}
                    >
                      {titrationRes.pH.toFixed(2)}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                      pOH {titrationRes.pOH.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-3 shadow-sm dark:border-slate-700/80 dark:bg-slate-900/85">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">درجه یونش اسید (α)</div>
                  <div className="mt-1 text-xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {(titrationRes.alphaInitial * 100).toFixed(acidSpec.strong ? 0 : 2)}%
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    {acidSpec.strong ? 'الکترولیت قوی کامل' : 'در محلول اسید اولیه'}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-3 shadow-sm dark:border-slate-700/80 dark:bg-slate-900/85">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">حجم هم‌ارزی</div>
                  <div className="mt-1 text-xl font-black text-indigo-600 dark:text-indigo-400 tabular-nums">
                    {titrationRes.vEqMl.toFixed(1)} <span className="text-xs font-bold">mL</span>
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    pH هم‌ارزی: {titrationRes.pHEq.toFixed(2)}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-3 shadow-sm dark:border-slate-700/80 dark:bg-slate-900/85">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">رسانایی الکتریکی</div>
                  <div className="mt-1 flex items-center gap-1.5 text-xl font-black text-amber-600 dark:text-amber-400 tabular-nums">
                    <Lightbulb className="h-4 w-4" />
                    <span>{titrationRes.conductivityMs.toFixed(1)}</span>
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">mS/cm (نسبی)</div>
                </div>
              </div>

              {/* Interactive Glassware Bench SVG + Particle Microscope */}
              <div className="grid grid-cols-1 gap-4 rounded-3xl border border-amber-200/80 bg-white/90 p-4 shadow-md dark:border-slate-700/80 dark:bg-slate-900/85 md:grid-cols-12">
                {/* Burette + Erlenmeyer Flask + pH Meter + Conductivity Bulb SVG */}
                <div className="md:col-span-8">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700 dark:text-slate-200">
                      دستگاه تیتراسیون، pHسنج دیجیتال و مدار رسانایی
                    </span>
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                      style={{
                        backgroundColor: indicatorColor.rgba,
                        color: titrationRes.pH > 9 || (indicatorId === 'methyl_orange' && titrationRes.pH < 3.6) ? '#fff' : '#0f172a',
                      }}
                    >
                      رنگ محلول: {indicatorColor.labelFa}
                    </span>
                  </div>

                  <div dir="ltr" className="w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-b from-amber-50/40 to-slate-50/80 dark:border-slate-800 dark:from-slate-950/70 dark:to-slate-900/90">
                    <svg viewBox="0 0 430 340" className="h-auto w-full select-none">
                      <defs>
                        <radialGradient id="bulbGlow" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#fef08a" stopOpacity={0.95 * titrationRes.bulbBrightness} />
                          <stop offset="55%" stopColor="#f59e0b" stopOpacity={0.55 * titrationRes.bulbBrightness} />
                          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                        </radialGradient>
                        <clipPath id="flaskClip">
                          <path d="M 160 198 L 160 226 L 122 302 Q 116 314 130 314 L 222 314 Q 236 314 230 302 L 192 226 L 192 198 Z" />
                        </clipPath>
                      </defs>

                      {/* Lab bench base */}
                      <rect x="18" y="318" width="394" height="12" rx="4" fill="#cbd5e1" className="dark:fill-slate-700" />
                      <rect x="64" y="308" width="160" height="10" rx="3" fill="#64748b" />
                      {/* Retort vertical rod */}
                      <rect x="86" y="20" width="8" height="290" rx="3" fill="#94a3b8" />
                      {/* Burette clamp */}
                      <rect x="94" y="76" width="70" height="7" rx="3" fill="#475569" />
                      <rect x="158" y="72" width="36" height="15" rx="4" fill="#334155" />

                      {/* Burette tube */}
                      <rect x="166" y="24" width="20" height="136" rx="3" fill="rgba(226,232,240,0.45)" stroke="#64748b" strokeWidth="2" />
                      {/* Liquid remaining in burette (60 mL full -> 0 mL empty) */}
                      {(() => {
                        const remainFrac = clamp((60 - baseVolMl) / 60, 0, 1);
                        const liqH = remainFrac * 124;
                        return (
                          <rect
                            x="168"
                            y={158 - liqH}
                            width="16"
                            height={liqH}
                            fill="#38bdf8"
                            fillOpacity="0.45"
                          />
                        );
                      })()}
                      {/* Burette tick marks */}
                      {[0, 10, 20, 30, 40, 50, 60].map((ml) => {
                        const y = 34 + (ml / 60) * 124;
                        return (
                          <g key={ml}>
                            <line x1="167" y1={y} x2="174" y2={y} stroke="#475569" strokeWidth="1.2" />
                            <text x="161" y={y + 3} fontSize="8" textAnchor="end" fill="#64748b">
                              {ml}
                            </text>
                          </g>
                        );
                      })}
                      {/* Stopcock & nozzle */}
                      <path d="M 171 160 L 176 184 L 181 160 Z" fill="#94a3b8" stroke="#475569" strokeWidth="1.2" />
                      <rect
                        x={autoDrip ? '173' : '164'}
                        y={autoDrip ? '162' : '168'}
                        width={autoDrip ? '6' : '24'}
                        height={autoDrip ? '18' : '6'}
                        rx="2"
                        fill="#0ea5e9"
                      />
                      <text x="194" y="42" fontSize="10" fontWeight="700" fill="#0284c7">
                        {baseId.toUpperCase()} {baseConcM.toFixed(2)}M
                      </text>
                      <text x="194" y="55" fontSize="9.5" fill="#64748b">
                        Added: {baseVolMl.toFixed(1)} mL
                      </text>

                      {/* Falling drop when autoDrip active */}
                      {autoDrip && baseVolMl < 60 && (
                        <circle cx="176" cy="188" r="3.5" fill="#38bdf8" className="animate-drop" />
                      )}

                      {/* Liquid inside Erlenmeyer flask */}
                      <g clipPath="url(#flaskClip)">
                        {(() => {
                          const volTotal = acidVolMl + baseVolMl;
                          const fillFrac = clamp(0.28 + (volTotal / 100) * 0.56, 0.28, 0.85);
                          const liqTop = 314 - fillFrac * 102;
                          return (
                            <>
                              <rect
                                x="112"
                                y={liqTop}
                                width="128"
                                height={316 - liqTop}
                                fill={indicatorColor.rgba}
                              />
                              <ellipse
                                cx="176"
                                cy={liqTop}
                                rx="48"
                                ry="4"
                                fill={indicatorColor.hex}
                                fillOpacity="0.45"
                              />
                            </>
                          );
                        })()}
                      </g>

                      {/* Erlenmeyer Flask Glass Outline */}
                      <path
                        d="M 157 196 L 195 196 M 160 196 L 160 226 L 122 302 Q 116 314 130 314 L 222 314 Q 236 314 230 302 L 192 226 L 192 196"
                        fill="none"
                        stroke="#475569"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {/* Glass highlight */}
                      <path
                        d="M 150 258 L 136 296"
                        stroke="#ffffff"
                        strokeOpacity="0.65"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />

                      {/* Digital pH Meter box on right */}
                      <g transform="translate(268, 178)">
                        <rect x="0" y="0" width="136" height="82" rx="12" fill="#0f172a" stroke="#334155" strokeWidth="2" />
                        <text x="12" y="18" fontSize="9.5" fontWeight="700" fill="#94a3b8">
                          DIGITAL pH METER
                        </text>
                        <rect x="10" y="25" width="116" height="32" rx="6" fill="#064e3b" />
                        <text x="68" y="47" fontSize="19" fontWeight="800" textAnchor="middle" fill="#6ee7b7" fontFamily="monospace">
                          pH {titrationRes.pH.toFixed(2)}
                        </text>
                        {/* pH Rainbow bar */}
                        <rect x="10" y="64" width="116" height="7" rx="3.5" fill="#1e293b" />
                        <circle
                          cx={14 + (titrationRes.pH / 14) * 108}
                          cy="67.5"
                          r="4.5"
                          fill={indicatorColor.hex}
                          stroke="#ffffff"
                          strokeWidth="1.5"
                        />
                      </g>
                      {/* pH Probe cable + rod into flask */}
                      <path d="M 268 214 Q 236 186 188 214 L 188 292" fill="none" stroke="#334155" strokeWidth="2.4" />
                      <circle cx="188" cy="294" r="3.5" fill="#10b981" />

                      {/* Conductivity Lamp Circuit (Top Right) */}
                      <g transform="translate(288, 22)">
                        {/* Glow aura */}
                        <circle cx="48" cy="44" r={30 + titrationRes.bulbBrightness * 22} fill="url(#bulbGlow)" />
                        {/* Wires down into flask */}
                        <path d="M 28 82 L 28 110 L -116 110 L -116 266" fill="none" stroke="#ef4444" strokeWidth="1.8" strokeDasharray="3 2" opacity="0.7" />
                        <path d="M 68 82 L 68 118 L -102 118 L -102 266" fill="none" stroke="#3b82f6" strokeWidth="1.8" strokeDasharray="3 2" opacity="0.7" />
                        {/* Bulb glass */}
                        <circle
                          cx="48"
                          cy="44"
                          r="22"
                          fill={`rgba(254, 240, 138, ${(0.12 + titrationRes.bulbBrightness * 0.85).toFixed(2)})`}
                          stroke="#d97706"
                          strokeWidth="2"
                        />
                        {/* Filament */}
                        <path
                          d="M 41 56 L 44 40 L 48 46 L 52 40 L 55 56"
                          fill="none"
                          stroke={titrationRes.bulbBrightness > 0.35 ? '#f59e0b' : '#64748b'}
                          strokeWidth="2.2"
                        />
                        {/* Socket */}
                        <rect x="38" y="65" width="20" height="14" rx="3" fill="#475569" />
                        <text x="48" y="96" fontSize="9.5" fontWeight="700" textAnchor="middle" fill="#b45309">
                          Conductivity: {Math.round(titrationRes.bulbBrightness * 100)}%
                        </text>
                      </g>
                    </svg>
                  </div>
                </div>

                {/* Particle Microscope Cutaway */}
                <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/60 md:col-span-4">
                  <div>
                    <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                      <Eye className="h-3.5 w-3.5 text-emerald-500" />
                      <span>نمای میکروسکوپی ذرات</span>
                    </div>
                    <div dir="ltr" className="mx-auto w-full max-w-[180px]">
                      <svg viewBox="0 0 150 150" className="h-auto w-full">
                        <circle
                          cx="75"
                          cy="75"
                          r="68"
                          fill={indicatorColor.rgba}
                          fillOpacity="0.22"
                          stroke="#64748b"
                          strokeWidth="3"
                        />
                        {particles.list.map((p, idx) => {
                          if (p.type === 'H3O') {
                            return (
                              <g key={idx} transform={`translate(${p.x}, ${p.y})`}>
                                <circle r="6.5" fill="#ef4444" stroke="#fff" strokeWidth="1" />
                                <text y="2.8" fontSize="6.5" textAnchor="middle" fill="#fff" fontWeight="800">
                                  H+
                                </text>
                              </g>
                            );
                          }
                          if (p.type === 'OH') {
                            return (
                              <g key={idx} transform={`translate(${p.x}, ${p.y})`}>
                                <circle r="6.8" fill="#2563eb" stroke="#fff" strokeWidth="1" />
                                <text y="2.8" fontSize="6" textAnchor="middle" fill="#fff" fontWeight="800">
                                  OH-
                                </text>
                              </g>
                            );
                          }
                          if (p.type === 'HA') {
                            return (
                              <g key={idx} transform={`translate(${p.x}, ${p.y})`}>
                                <circle cx="-3" r="5" fill="#64748b" />
                                <circle cx="3.5" r="3.5" fill="#fca5a5" />
                              </g>
                            );
                          }
                          if (p.type === 'A') {
                            return (
                              <g key={idx} transform={`translate(${p.x}, ${p.y})`}>
                                <circle r="6" fill="#10b981" stroke="#fff" strokeWidth="1" />
                                <text y="2.5" fontSize="6.5" textAnchor="middle" fill="#fff" fontWeight="800">
                                  A-
                                </text>
                              </g>
                            );
                          }
                          return (
                            <g key={idx} transform={`translate(${p.x}, ${p.y})`}>
                              <circle r="5.5" fill="#f59e0b" stroke="#fff" strokeWidth="1" />
                              <text y="2.5" fontSize="6" textAnchor="middle" fill="#fff" fontWeight="800">
                                M+
                              </text>
                            </g>
                          );
                        })}
                      </svg>
                    </div>
                  </div>

                  {/* Legend & counts */}
                  <div className="mt-2 grid grid-cols-2 gap-1.5 text-[11px]">
                    <div className="flex items-center gap-1.5 rounded-lg bg-white px-2 py-1 dark:bg-slate-900">
                      <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                      <MathTex tex="\text{H}_3\text{O}^+" />
                    </div>
                    <div className="flex items-center gap-1.5 rounded-lg bg-white px-2 py-1 dark:bg-slate-900">
                      <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                      <MathTex tex="\text{OH}^-" />
                    </div>
                    <div className="flex items-center gap-1.5 rounded-lg bg-white px-2 py-1 dark:bg-slate-900">
                      <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
                      <MathTex tex="\text{HA}" />
                    </div>
                    <div className="flex items-center gap-1.5 rounded-lg bg-white px-2 py-1 dark:bg-slate-900">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                      <MathTex tex={acidSpec.anionTex} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Live pH vs V_base Titration Curve */}
              <div className="rounded-3xl border border-slate-200/90 bg-white/90 p-4 shadow-sm dark:border-slate-700/80 dark:bg-slate-900/85">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                    منحنی تیتراسیون زنده (<MathTex tex="\text{pH}" /> بر حسب <MathTex tex="V_{\text{base}}\ (\text{mL})" />)
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                    {titrationRes.regimeFa}
                  </span>
                </div>

                <div dir="ltr" className="w-full overflow-x-auto">
                  <svg viewBox={`0 0 ${chartW} ${chartH}`} className="h-auto w-full">
                    {/* Indicator transition band */}
                    {indicatorId !== 'universal' && (
                      <rect
                        x={padL}
                        y={yForPH(activeInd.pKaRange[1])}
                        width={plotW}
                        height={Math.max(4, yForPH(activeInd.pKaRange[0]) - yForPH(activeInd.pKaRange[1]))}
                        fill={indicatorId === 'phenolphthalein' ? '#ec4899' : indicatorId === 'methyl_orange' ? '#f97316' : '#22c55e'}
                        fillOpacity="0.16"
                      />
                    )}

                    {/* Grid lines */}
                    {[0, 2, 4, 7, 10, 12, 14].map((p) => (
                      <g key={p}>
                        <line
                          x1={padL}
                          y1={yForPH(p)}
                          x2={chartW - padR}
                          y2={yForPH(p)}
                          stroke={p === 7 ? '#94a3b8' : '#cbd5e1'}
                          strokeWidth={p === 7 ? 1.3 : 0.7}
                          strokeDasharray={p === 7 ? '4 3' : undefined}
                          opacity="0.55"
                        />
                        <text x={padL - 7} y={yForPH(p) + 3.5} fontSize="9.5" textAnchor="end" fill="#64748b">
                          {p}
                        </text>
                      </g>
                    ))}
                    {[0, 10, 20, 30, 40, 50, 60].map((v) => (
                      <g key={v}>
                        <line x1={xForV(v)} y1={padT} x2={xForV(v)} y2={chartH - padB} stroke="#cbd5e1" strokeWidth="0.7" opacity="0.45" />
                        <text x={xForV(v)} y={chartH - padB + 14} fontSize="9.5" textAnchor="middle" fill="#64748b">
                          {v}
                        </text>
                      </g>
                    ))}

                    {/* Axes */}
                    <line x1={padL} y1={padT} x2={padL} y2={chartH - padB} stroke="#475569" strokeWidth="1.6" />
                    <line x1={padL} y1={chartH - padB} x2={chartW - padR} y2={chartH - padB} stroke="#475569" strokeWidth="1.6" />
                    <text x={padL + plotW / 2} y={chartH - 5} fontSize="10" fontWeight="700" textAnchor="middle" fill="#475569">
                      Volume of Base Added (mL)
                    </text>
                    <text x="13" y={padT + plotH / 2} fontSize="10" fontWeight="700" textAnchor="middle" fill="#475569" transform={`rotate(-90 13 ${padT + plotH / 2})`}>
                      pH
                    </text>

                    {/* Full guide curve (faint) */}
                    <path d={fullPathD} fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 4" opacity="0.5" />
                    {/* Active traced curve */}
                    <path d={activePathD} fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

                    {/* Equivalence point marker */}
                    {titrationRes.vEqMl <= 60 && (
                      <g>
                        <line
                          x1={xForV(titrationRes.vEqMl)}
                          y1={yForPH(titrationRes.pHEq)}
                          x2={xForV(titrationRes.vEqMl)}
                          y2={chartH - padB}
                          stroke="#6366f1"
                          strokeWidth="1.3"
                          strokeDasharray="3 3"
                        />
                        <circle
                          cx={xForV(titrationRes.vEqMl)}
                          cy={yForPH(titrationRes.pHEq)}
                          r="4.5"
                          fill="#6366f1"
                          stroke="#ffffff"
                          strokeWidth="1.5"
                        />
                        <text
                          x={Math.min(chartW - 60, xForV(titrationRes.vEqMl) + 8)}
                          y={Math.max(28, yForPH(titrationRes.pHEq) - 6)}
                          fontSize="9.5"
                          fontWeight="700"
                          fill="#4f46e5"
                        >
                          Eq ({titrationRes.vEqMl.toFixed(1)} mL, pH {titrationRes.pHEq.toFixed(1)})
                        </text>
                      </g>
                    )}

                    {/* Current live point */}
                    <circle
                      cx={xForV(baseVolMl)}
                      cy={yForPH(titrationRes.pH)}
                      r="6"
                      fill={indicatorColor.hex}
                      stroke="#0f172a"
                      strokeWidth="2"
                    />
                  </svg>
                </div>

                {/* Live KaTeX formula explanation */}
                <div className="mt-2 rounded-xl border border-emerald-200/70 bg-emerald-50/70 p-2.5 text-center dark:border-emerald-900/70 dark:bg-emerald-950/40">
                  <MathTex block tex={titrationRes.formulaHintTex} className="text-sm text-emerald-950 dark:text-emerald-200" />
                </div>
              </div>
            </div>

            {/* RIGHT CONTROL PANEL: Shelf, Burette Valve, Concentrations, Indicator */}
            <div className="space-y-4 lg:col-span-5">
              {/* Burette Dispensing Controls */}
              <div className="rounded-3xl border border-emerald-200/80 bg-white/90 p-4 shadow-sm dark:border-slate-700/80 dark:bg-slate-900/85">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-white">
                    کنترل شیر بورت (افزودن باز <MathTex tex={baseSpec.formulaTex} />)
                  </h3>
                  <span className="rounded-lg bg-sky-100 px-2 py-0.5 text-xs font-black text-sky-800 tabular-nums dark:bg-sky-950/70 dark:text-sky-300">
                    {baseVolMl.toFixed(1)} mL
                  </span>
                </div>

                <input
                  type="range"
                  min={0}
                  max={60}
                  step={0.1}
                  value={baseVolMl}
                  onChange={(e) => {
                    setAutoDrip(false);
                    setBaseVolMl(Number(e.target.value));
                  }}
                  className="chem-slider w-full bg-sky-200 text-sky-600 dark:bg-slate-700 dark:text-sky-400"
                />

                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <button
                    type="button"
                    onClick={() => {
                      setAutoDrip(false);
                      setBaseVolMl((v) => Number(Math.min(60, v + 1).toFixed(1)));
                    }}
                    className="rounded-xl bg-sky-600 px-3 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-sky-700"
                  >
                    +1 mL
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAutoDrip(false);
                      setBaseVolMl((v) => Number(Math.min(60, v + 5).toFixed(1)));
                    }}
                    className="rounded-xl bg-indigo-600 px-3 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-indigo-700"
                  >
                    +5 mL
                  </button>
                  <button
                    type="button"
                    onClick={() => setAutoDrip((d) => !d)}
                    className={`inline-flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs font-extrabold text-white shadow-sm transition ${
                      autoDrip ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    {autoDrip ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{autoDrip ? 'توقف' : 'قطره‌چکان'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAutoDrip(false);
                      setBaseVolMl(0);
                    }}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-slate-200 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>صفر</span>
                  </button>
                </div>

                {titrationRes.vEqMl <= 60 && (
                  <button
                    type="button"
                    onClick={() => {
                      setAutoDrip(false);
                      setBaseVolMl(Number(titrationRes.vEqMl.toFixed(1)));
                    }}
                    className="mt-2 w-full rounded-xl border border-indigo-200 bg-indigo-50 py-1.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300"
                  >
                    پرش دقیق به نقطه هم‌ارزی ({titrationRes.vEqMl.toFixed(1)} mL)
                  </button>
                )}
              </div>

              {/* Acid Shelf */}
              <div className="rounded-3xl border border-slate-200/90 bg-white/90 p-4 shadow-sm dark:border-slate-700/80 dark:bg-slate-900/85">
                <h3 className="mb-2.5 text-sm font-extrabold text-slate-800 dark:text-white">
                  قفسه اسیدها (محلول داخل ارلن)
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {ACIDS.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => {
                        setAutoDrip(false);
                        setAcidId(a.id);
                      }}
                      className={`rounded-xl border p-2 text-right transition ${
                        acidId === a.id
                          ? 'border-emerald-500 bg-emerald-50 shadow-sm dark:border-emerald-500 dark:bg-emerald-950/60'
                          : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                          <MathTex tex={a.formulaTex} />
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            a.strong
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          }`}
                        >
                          {a.strong ? 'قوی' : 'ضعیف'}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {a.nameFa}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Acid sliders */}
                <div className="mt-3 space-y-2.5 border-t border-slate-200/80 pt-3 dark:border-slate-800">
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-bold">
                      <span className="text-slate-600 dark:text-slate-300">
                        غلظت اسید (<MathTex tex="C_a" />)
                      </span>
                      <span className="tabular-nums text-emerald-700 dark:text-emerald-400">{acidConcM.toFixed(2)} M</span>
                    </div>
                    <input
                      type="range"
                      min={0.05}
                      max={0.3}
                      step={0.01}
                      value={acidConcM}
                      onChange={(e) => setAcidConcM(Number(e.target.value))}
                      className="chem-slider w-full bg-emerald-200 text-emerald-600 dark:bg-slate-700 dark:text-emerald-400"
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-bold">
                      <span className="text-slate-600 dark:text-slate-300">
                        حجم اولیه اسید (<MathTex tex="V_a" />)
                      </span>
                      <span className="tabular-nums text-emerald-700 dark:text-emerald-400">{acidVolMl} mL</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={40}
                      step={5}
                      value={acidVolMl}
                      onChange={(e) => setAcidVolMl(Number(e.target.value))}
                      className="chem-slider w-full bg-emerald-200 text-emerald-600 dark:bg-slate-700 dark:text-emerald-400"
                    />
                  </div>
                </div>
              </div>

              {/* Base & Indicator Selector */}
              <div className="rounded-3xl border border-slate-200/90 bg-white/90 p-4 shadow-sm dark:border-slate-700/80 dark:bg-slate-900/85">
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-white">باز تیترانت و شناساگر</h3>
                  <div className="flex gap-1.5">
                    {BASES.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setBaseId(b.id)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                          baseId === b.id
                            ? 'bg-sky-600 text-white'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        <MathTex tex={b.formulaTex} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-3">
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-600 dark:text-slate-300">
                      غلظت باز (<MathTex tex="C_b" />)
                    </span>
                    <span className="tabular-nums text-sky-700 dark:text-sky-400">{baseConcM.toFixed(2)} M</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={0.3}
                    step={0.01}
                    value={baseConcM}
                    onChange={(e) => setBaseConcM(Number(e.target.value))}
                    className="chem-slider w-full bg-sky-200 text-sky-600 dark:bg-slate-700 dark:text-sky-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {INDICATORS.map((ind) => (
                    <button
                      key={ind.id}
                      type="button"
                      onClick={() => setIndicatorId(ind.id)}
                      className={`rounded-xl border p-2 text-right text-xs transition ${
                        indicatorId === ind.id
                          ? 'border-pink-500 bg-pink-50 dark:border-pink-500 dark:bg-pink-950/50'
                          : 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/50'
                      }`}
                    >
                      <div className="font-extrabold text-slate-800 dark:text-slate-100">{ind.nameFa}</div>
                      <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                        بازه: {ind.rangeFa}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Ion molarities summary */}
                <div className="mt-3 rounded-xl bg-slate-100/80 p-2.5 text-xs dark:bg-slate-800/70">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <MathTex tex={`[\\text{H}_3\\text{O}^+] = ${formatSciTex(titrationRes.h3o)}\\ \\text{M}`} />
                    <MathTex tex={`[\\text{OH}^-] = ${formatSciTex(titrationRes.oh)}\\ \\text{M}`} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* ==================== MODE 2: SOLUBILITY & BUNSEN BURNER ==================== */
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: Animated Beaker + Bunsen Burner + Solubility Chart */}
          <div className="space-y-4 lg:col-span-7">
            {/* Telemetry Strip */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
                <div className="text-[11px] font-semibold text-slate-500">انحلال‌پذیری در {waterTempC}°C</div>
                <div className="mt-1 text-xl font-black text-amber-600 dark:text-amber-400 tabular-nums">
                  {solState.solubilityPer100g} <span className="text-xs">g</span>
                </div>
                <div className="text-[10px] text-slate-500">در ۱۰۰ گرم آب</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
                <div className="text-[11px] font-semibold text-slate-500">مقدار حل‌شده</div>
                <div className="mt-1 text-xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {solState.dissolvedG} <span className="text-xs">g</span>
                </div>
                <div className="text-[10px] text-slate-500">از {addedSaltG} گرم نمک</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
                <div className="text-[11px] font-semibold text-slate-500">بلور و رسوب ته‌نشین</div>
                <div className="mt-1 text-xl font-black text-rose-600 dark:text-rose-400 tabular-nums">
                  {solState.precipitateG} <span className="text-xs">g</span>
                </div>
                <div className="text-[10px] text-slate-500">حل‌نشده در کف بشر</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white/90 p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
                <div className="text-[11px] font-semibold text-slate-500">درصد جرمی محلول</div>
                <div className="mt-1 text-xl font-black text-indigo-600 dark:text-indigo-400 tabular-nums">
                  {solState.massPercent}%
                </div>
                <div className="text-[10px] text-slate-500">در {waterMassG} گرم آب</div>
              </div>
            </div>

            {/* Beaker + Bunsen Burner SVG */}
            <div className="rounded-3xl border border-amber-200/80 bg-white/90 p-4 shadow-md dark:border-slate-700 dark:bg-slate-900/85">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-sm font-extrabold text-slate-800 dark:text-white">
                  <Beaker className="h-4 w-4 text-amber-500" />
                  بشر تبلور و چراغ بونزن — <MathTex tex={saltSpec.formulaTex} />
                </span>
                <span
                  className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                    solState.status === 'precipitate'
                      ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                      : solState.status === 'saturated'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                      : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                  }`}
                >
                  {solState.statusFa}
                </span>
              </div>

              <div dir="ltr" className="w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-b from-slate-50 to-amber-50/40 dark:border-slate-800 dark:from-slate-950 dark:to-slate-900">
                <svg viewBox="0 0 420 270" className="h-auto w-full select-none">
                  {/* Lab table */}
                  <rect x="20" y="250" width="380" height="12" rx="4" fill="#cbd5e1" className="dark:fill-slate-700" />

                  {/* Tripod Stand */}
                  <line x1="120" y1="168" x2="290" y2="168" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
                  <line x1="138" y1="170" x2="112" y2="250" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
                  <line x1="272" y1="170" x2="298" y2="250" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
                  <line x1="205" y1="170" x2="205" y2="250" stroke="#64748b" strokeWidth="3.5" strokeDasharray="3 3" opacity="0.4" />

                  {/* Bunsen Burner */}
                  <rect x="186" y="238" width="38" height="12" rx="3" fill="#334155" />
                  <rect x="199" y="198" width="12" height="42" rx="2" fill="#64748b" />
                  {/* Dynamic Flame (scales with temp > 22°C) */}
                  {waterTempC > 22 && (
                    <g className="animate-flame">
                      {(() => {
                        const fScale = clamp((waterTempC - 20) / 80, 0.2, 1.15);
                        const outerH = 26 * fScale;
                        const innerH = 16 * fScale;
                        return (
                          <>
                            <path
                              d={`M 205 ${198 - outerH} Q ${205 + 14 * fScale} ${198 - outerH * 0.4} 205 198 Q ${205 - 14 * fScale} ${198 - outerH * 0.4} 205 ${198 - outerH} Z`}
                              fill="#f97316"
                              fillOpacity="0.85"
                            />
                            <path
                              d={`M 205 ${198 - innerH} Q ${205 + 8 * fScale} ${198 - innerH * 0.35} 205 198 Q ${205 - 8 * fScale} ${198 - innerH * 0.35} 205 ${198 - innerH} Z`}
                              fill="#38bdf8"
                              fillOpacity="0.95"
                            />
                          </>
                        );
                      })()}
                    </g>
                  )}

                  {/* Ice bath glow when cold (< 15°C) */}
                  {waterTempC <= 15 && (
                    <g>
                      <rect x="136" y="148" width="138" height="18" rx="6" fill="#bae6fd" fillOpacity="0.7" stroke="#38bdf8" strokeWidth="1.5" />
                      <text x="205" y="160" fontSize="9" fontWeight="700" textAnchor="middle" fill="#0369a1">
                        ICE BATH ({waterTempC}°C)
                      </text>
                    </g>
                  )}

                  {/* Beaker Liquid */}
                  {(() => {
                    const waterH = clamp(50 + (waterMassG / 200) * 55, 50, 105);
                    const liqY = 162 - waterH;
                    const crystalH = clamp((solState.precipitateG / 140) * 32, 0, 32);
                    const tintOpacity = clamp(0.2 + (solState.massPercent / 70) * 0.45, 0.2, 0.65);
                    return (
                      <>
                        <rect
                          x="146"
                          y={liqY}
                          width="118"
                          height={waterH}
                          rx="4"
                          fill={saltSpec.color}
                          fillOpacity={tintOpacity * 0.55}
                        />
                        {/* Dissolved ions sparkles */}
                        {Array.from({ length: Math.min(18, Math.round(solState.dissolvedG / 8)) }).map((_, i) => (
                          <circle
                            key={i}
                            cx={156 + ((i * 29) % 98)}
                            cy={liqY + 10 + ((i * 19) % Math.max(18, waterH - 18))}
                            r="2.2"
                            fill={saltSpec.color}
                            opacity="0.7"
                          />
                        ))}
                        {/* Precipitate Crystal Mound at bottom */}
                        {solState.precipitateG > 0.4 && (
                          <g>
                            <path
                              d={`M 149 162 Q 205 ${162 - crystalH * 1.6} 261 162 Z`}
                              fill={saltSpec.crystalColor}
                              stroke={saltSpec.color}
                              strokeWidth="1.6"
                            />
                            {/* Faceted crystal diamonds */}
                            {Array.from({ length: Math.min(10, Math.ceil(solState.precipitateG / 10)) }).map((_, i) => {
                              const cx = 164 + ((i * 17) % 82);
                              const cy = 158 - ((i * 7) % Math.max(6, Math.round(crystalH)));
                              return (
                                <polygon
                                  key={i}
                                  points={`${cx},${cy - 4} ${cx + 4},${cy} ${cx},${cy + 4} ${cx - 4},${cy}`}
                                  fill="#ffffff"
                                  fillOpacity="0.85"
                                  stroke={saltSpec.color}
                                  strokeWidth="0.8"
                                />
                              );
                            })}
                          </g>
                        )}
                      </>
                    );
                  })()}

                  {/* Beaker Glass Wall */}
                  <path
                    d="M 140 42 L 145 46 L 145 158 Q 145 164 152 164 L 258 164 Q 265 164 265 158 L 265 46 L 270 42"
                    fill="none"
                    stroke="#475569"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />

                  {/* Thermometer inside beaker */}
                  <g transform="translate(242, 26)">
                    <rect x="0" y="0" width="8" height="114" rx="4" fill="#f8fafc" stroke="#475569" strokeWidth="1.4" />
                    <circle cx="4" cy="116" r="6.5" fill="#ef4444" stroke="#475569" strokeWidth="1.2" />
                    <rect
                      x="2.2"
                      y={104 - (waterTempC / 100) * 92}
                      width="3.6"
                      height={(waterTempC / 100) * 92 + 10}
                      fill="#ef4444"
                    />
                  </g>
                  <text x="278" y="64" fontSize="14" fontWeight="800" fill="#dc2626">
                    {waterTempC}°C
                  </text>
                  <text x="278" y="80" fontSize="9.5" fill="#64748b">
                    Water: {waterMassG} g
                  </text>
                  <text x="278" y="94" fontSize="9.5" fill="#64748b">
                    Added: {addedSaltG} g
                  </text>
                  {solState.precipitateG > 0.4 && (
                    <text x="278" y="112" fontSize="10" fontWeight="700" fill="#e11d48">
                      Crystals: {solState.precipitateG} g
                    </text>
                  )}
                </svg>
              </div>
            </div>

            {/* Live Solubility Curves Chart */}
            <div className="rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
              <div className="mb-2 flex items-center justify-between text-sm font-extrabold text-slate-800 dark:text-white">
                <span>منحنی انحلال‌پذیری نمک‌های کتاب درسی (بر حسب گرم در ۱۰۰ گرم آب)</span>
              </div>
              <div dir="ltr" className="w-full overflow-x-auto">
                <svg viewBox={`0 0 ${sChartW} ${sChartH}`} className="h-auto w-full">
                  {[0, 50, 100, 150, 200, 250].map((g) => (
                    <g key={g}>
                      <line x1={sPadL} y1={syForS(g)} x2={sChartW - sPadR} y2={syForS(g)} stroke="#cbd5e1" strokeWidth="0.7" opacity="0.5" />
                      <text x={sPadL - 7} y={syForS(g) + 3.5} fontSize="9.5" textAnchor="end" fill="#64748b">
                        {g}
                      </text>
                    </g>
                  ))}
                  {[0, 20, 40, 60, 80, 100].map((t) => (
                    <g key={t}>
                      <line x1={sxForT(t)} y1={sPadT} x2={sxForT(t)} y2={sChartH - sPadB} stroke="#cbd5e1" strokeWidth="0.7" opacity="0.5" />
                      <text x={sxForT(t)} y={sChartH - sPadB + 14} fontSize="9.5" textAnchor="middle" fill="#64748b">
                        {t}°C
                      </text>
                    </g>
                  ))}
                  <line x1={sPadL} y1={sPadT} x2={sPadL} y2={sChartH - sPadB} stroke="#475569" strokeWidth="1.6" />
                  <line x1={sPadL} y1={sChartH - sPadB} x2={sChartW - sPadR} y2={sChartH - sPadB} stroke="#475569" strokeWidth="1.6" />
                  <text x={sPadL + sPlotW / 2} y={sChartH - 5} fontSize="10" fontWeight="700" textAnchor="middle" fill="#475569">
                    Temperature (°C)
                  </text>
                  <text x="14" y={sPadT + sPlotH / 2} fontSize="9.5" fontWeight="700" textAnchor="middle" fill="#475569" transform={`rotate(-90 14 ${sPadT + sPlotH / 2})`}>
                    g / 100g H2O
                  </text>

                  {/* All 5 curves */}
                  {SALTS.map((s) => {
                    const isSel = s.id === saltId;
                    const path = s.curvePoints
                      .map((val, idx) => `${idx === 0 ? 'M' : 'L'} ${sxForT(idx * 10).toFixed(1)} ${syForS(val).toFixed(1)}`)
                      .join(' ');
                    return (
                      <g key={s.id}>
                        <path
                          d={path}
                          fill="none"
                          stroke={s.color}
                          strokeWidth={isSel ? 3.2 : 1.5}
                          opacity={isSel ? 1 : 0.32}
                          strokeLinecap="round"
                        />
                        <text
                          x={sxForT(100) - 4}
                          y={syForS(s.curvePoints[10]) - 4}
                          fontSize={isSel ? '10' : '8.5'}
                          fontWeight={isSel ? '800' : '600'}
                          textAnchor="end"
                          fill={s.color}
                          opacity={isSel ? 1 : 0.6}
                        >
                          {s.id.toUpperCase()}
                        </text>
                      </g>
                    );
                  })}

                  {/* Vertical gap line from saturation curve to added point */}
                  <line
                    x1={sxForT(waterTempC)}
                    y1={syForS(getSolubilityPer100g(saltId, waterTempC))}
                    x2={sxForT(waterTempC)}
                    y2={syForS(Math.min(260, normalizedAddedPer100))}
                    stroke={solState.precipitateG > 0.4 ? '#e11d48' : '#10b981'}
                    strokeWidth="2"
                    strokeDasharray="3 3"
                  />
                  {/* Point on curve */}
                  <circle
                    cx={sxForT(waterTempC)}
                    cy={syForS(getSolubilityPer100g(saltId, waterTempC))}
                    r="4.5"
                    fill="#ffffff"
                    stroke={saltSpec.color}
                    strokeWidth="2.5"
                  />
                  {/* Current experimental state point */}
                  <circle
                    cx={sxForT(waterTempC)}
                    cy={syForS(Math.min(260, normalizedAddedPer100))}
                    r="6"
                    fill={solState.precipitateG > 0.4 ? '#e11d48' : '#10b981'}
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Right Controls for Solubility */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
              <h3 className="mb-3 text-sm font-extrabold text-slate-800 dark:text-white">انتخاب نمک از قفسه</h3>
              <div className="grid grid-cols-1 gap-2">
                {SALTS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSaltId(s.id)}
                    className={`flex items-center justify-between rounded-xl border p-2.5 text-right transition ${
                      saltId === s.id
                        ? 'border-amber-500 bg-amber-50/90 shadow-sm dark:border-amber-500 dark:bg-amber-950/40'
                        : 'border-slate-200 bg-slate-50/70 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: s.color }} />
                      <div>
                        <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                          {s.nameFa} (<MathTex tex={s.formulaTex} />)
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {s.exothermic ? 'انحلال گرمازا (کاهش با دما)' : 'انحلال گرماگیر (افزایش با دما)'}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              <p className="mt-3 rounded-xl bg-amber-50/80 p-2.5 text-xs leading-relaxed text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                {saltSpec.noteFa}
              </p>
            </div>

            <div className="space-y-4 rounded-3xl border border-slate-200 bg-white/90 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900/85">
              <div>
                <div className="mb-1 flex items-center justify-between text-xs font-bold">
                  <span className="flex items-center gap-1 text-slate-700 dark:text-slate-200">
                    <Thermometer className="h-3.5 w-3.5 text-rose-500" />
                    دمای آب (شعله چراغ بونزن)
                  </span>
                  <span className="text-sm font-black text-rose-600 tabular-nums dark:text-rose-400">{waterTempC}°C</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={waterTempC}
                  onChange={(e) => setWaterTempC(Number(e.target.value))}
                  className="chem-slider w-full bg-rose-200 text-rose-600 dark:bg-slate-700 dark:text-rose-400"
                />
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setWaterTempC(10)}
                    className="flex-1 rounded-lg bg-sky-100 py-1 text-xs font-bold text-sky-800 hover:bg-sky-200 dark:bg-sky-950/60 dark:text-sky-300"
                  >
                    حمام یخ (۱۰°C)
                  </button>
                  <button
                    type="button"
                    onClick={() => setWaterTempC(80)}
                    className="flex-1 rounded-lg bg-orange-100 py-1 text-xs font-bold text-orange-800 hover:bg-orange-200 dark:bg-orange-950/60 dark:text-orange-300"
                  >
                    گرم کردن (۸۰°C)
                  </button>
                </div>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs font-bold">
                  <span className="text-slate-700 dark:text-slate-200">جرم نمک افزوده‌شده</span>
                  <span className="text-sm font-black text-amber-600 tabular-nums dark:text-amber-400">{addedSaltG} g</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={250}
                  step={2}
                  value={addedSaltG}
                  onChange={(e) => setAddedSaltG(Number(e.target.value))}
                  className="chem-slider w-full bg-amber-200 text-amber-600 dark:bg-slate-700 dark:text-amber-400"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs font-bold">
                  <span className="text-slate-700 dark:text-slate-200">جرم آب حلال</span>
                  <span className="text-sm font-black text-sky-600 tabular-nums dark:text-sky-400">{waterMassG} g</span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={200}
                  step={10}
                  value={waterMassG}
                  onChange={(e) => setWaterMassG(Number(e.target.value))}
                  className="chem-slider w-full bg-sky-200 text-sky-600 dark:bg-slate-700 dark:text-sky-400"
                />
              </div>

              <div className="rounded-xl border border-indigo-200/70 bg-indigo-50/70 p-2.5 dark:border-indigo-900 dark:bg-indigo-950/40">
                <MathTex
                  block
                  tex={`\\%\\text{w/w} = \\frac{${solState.dissolvedG}}{${waterMassG} + ${solState.dissolvedG}} \\times 100 = ${solState.massPercent}\\%`}
                  className="text-xs text-indigo-950 dark:text-indigo-200"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
