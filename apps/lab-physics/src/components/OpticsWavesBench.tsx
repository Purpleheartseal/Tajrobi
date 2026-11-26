import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  Waves,
  Sun,
  Play,
  Pause,
  Sliders,
  Zap,
  Radio,
} from 'lucide-react';
import { MathTex } from './MathTex';
import {
  solveSnell,
  cauchyGlassIndex,
  solvePrismRay,
  wavelengthToColor,
  solvePhotoelectric,
  HC_EV_NM,
} from '../utils/physicsEngines';

type OpticsMode = 'optics' | 'waves' | 'photoelectric';

interface MediumOption {
  id: string;
  nameFa: string;
  n: number;
  fill: string;
}

const MEDIA_OPTIONS: MediumOption[] = [
  { id: 'air', nameFa: 'هوا (1.00)', n: 1.0, fill: 'rgba(224, 242, 254, 0.25)' },
  { id: 'water', nameFa: 'آب (1.33)', n: 1.33, fill: 'rgba(14, 165, 233, 0.22)' },
  { id: 'glass', nameFa: 'شیشه (1.52)', n: 1.52, fill: 'rgba(99, 102, 241, 0.22)' },
  { id: 'diamond', nameFa: 'الماس (2.42)', n: 2.42, fill: 'rgba(168, 85, 247, 0.24)' },
  { id: 'custom', nameFa: 'دلخواه', n: 1.65, fill: 'rgba(20, 184, 166, 0.22)' },
];

interface MetalOption {
  id: string;
  symbol: string;
  nameFa: string;
  workEv: number;
  plateColor: string;
}

const METALS: MetalOption[] = [
  { id: 'Cs', symbol: 'Cs', nameFa: 'سزیم (Cs)', workEv: 2.1, plateColor: '#eab308' },
  { id: 'Na', symbol: 'Na', nameFa: 'سدیم (Na)', workEv: 2.3, plateColor: '#94a3b8' },
  { id: 'Zn', symbol: 'Zn', nameFa: 'روی (Zn)', workEv: 4.3, plateColor: '#64748b' },
  { id: 'Cu', symbol: 'Cu', nameFa: 'مس (Cu)', workEv: 4.7, plateColor: '#d97706' },
  { id: 'Pt', symbol: 'Pt', nameFa: 'پلاتین (Pt)', workEv: 5.6, plateColor: '#cbd5e1' },
];

const RAINBOW_WAVELENGTHS = [680, 610, 580, 532, 485, 445, 405];

export const OpticsWavesBench: React.FC = () => {
  const [mode, setMode] = useState<OpticsMode>('optics');
  const [activePresetId, setActivePresetId] = useState<string>('air-water');

  // Mode 1: Optics & Laser Bench
  const [prismView, setPrismView] = useState(false);
  const [whiteLight, setWhiteLight] = useState(true);
  const [theta1, setTheta1] = useState(45);
  const [lambdaNm, setLambdaNm] = useState(532);
  const [n1Id, setN1Id] = useState('air');
  const [n2Id, setN2Id] = useState('water');
  const [n1Custom, setN1Custom] = useState(1.0);
  const [n2Custom, setN2Custom] = useState(1.33);
  const [prismBaseN, setPrismBaseN] = useState(1.54);

  // Mode 2: Waves Superposition & Doppler
  const [waveSubMode, setWaveSubMode] = useState<'superposition' | 'doppler'>('superposition');
  const [waveRunning, setWaveRunning] = useState(true);
  const [waveTime, setWaveTime] = useState(0);
  const [amp1, setAmp1] = useState(1.0);
  const [freq1, setFreq1] = useState(2.0);
  const [phase1, setPhase1] = useState(0);
  const [dir1, setDir1] = useState<1 | -1>(1);
  const [amp2, setAmp2] = useState(1.0);
  const [freq2, setFreq2] = useState(2.0);
  const [phase2, setPhase2] = useState(0);
  const [dir2, setDir2] = useState<1 | -1>(-1);
  const [dopplerBeta, setDopplerBeta] = useState(0.45); // vs / v
  const [dopplerF0, setDopplerF0] = useState(400); // Hz

  // Mode 3: Photoelectric Lab
  const [metalId, setMetalId] = useState('Na');
  const [photoLam, setPhotoLam] = useState(360);
  const [photoIntensity, setPhotoIntensity] = useState(75);
  const [biasV, setBiasV] = useState(0);
  const [photoAnimT, setPhotoAnimT] = useState(0);

  // Real-time animation loop for Waves & Photoelectric electron particles
  useEffect(() => {
    let raf = 0;
    let last = typeof performance !== 'undefined' ? performance.now() : 0;
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (mode === 'waves' && waveRunning) {
        setWaveTime((t) => (t + dt) % 60);
      } else if (mode === 'photoelectric') {
        setPhotoAnimT((t) => (t + dt) % 100);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [mode, waveRunning]);

  const n1Val = n1Id === 'custom' ? n1Custom : (MEDIA_OPTIONS.find((m) => m.id === n1Id)?.n ?? 1.0);
  const n2Val = n2Id === 'custom' ? n2Custom : (MEDIA_OPTIONS.find((m) => m.id === n2Id)?.n ?? 1.33);
  const m1Meta = MEDIA_OPTIONS.find((m) => m.id === n1Id) ?? MEDIA_OPTIONS[0];
  const m2Meta = MEDIA_OPTIONS.find((m) => m.id === n2Id) ?? MEDIA_OPTIONS[1];

  const snell = useMemo(() => solveSnell(n1Val, n2Val, theta1), [n1Val, n2Val, theta1]);
  const laserColor = useMemo(() => wavelengthToColor(lambdaNm), [lambdaNm]);

  const metal = useMemo(() => METALS.find((m) => m.id === metalId) ?? METALS[1], [metalId]);
  const photo = useMemo(
    () => solvePhotoelectric(photoLam, metal.workEv, photoIntensity, biasV),
    [photoLam, metal.workEv, photoIntensity, biasV]
  );
  const photoColor = useMemo(() => wavelengthToColor(photoLam), [photoLam]);

  // Prism geometry calculations (equilateral prism A = 60 deg)
  const prismRays = useMemo(() => {
    const wavelengths = whiteLight ? RAINBOW_WAVELENGTHS : [lambdaNm];
    return wavelengths.map((wl) => {
      const nGlass = cauchyGlassIndex(wl, prismBaseN, 0.018);
      const res = solvePrismRay(theta1, 60, 1.0, nGlass, wl);
      return { ...res, color: wavelengthToColor(wl) };
    });
  }, [whiteLight, lambdaNm, prismBaseN, theta1]);

  // Wave superposition polyline points
  const wavePaths = useMemo(() => {
    const N = 160;
    const xStart = 36;
    const width = 668;
    const midY = 165;
    const yScale = 44;
    const p1: string[] = [];
    const p2: string[] = [];
    const pSum: string[] = [];

    for (let i = 0; i <= N; i++) {
      const u = i / N; // 0..1 across 2 meters virtual string
      const xPos = u * 2.0;
      const sx = xStart + u * width;
      const k1 = Math.PI * freq1;
      const w1 = 2 * Math.PI * freq1 * 0.7;
      const k2 = Math.PI * freq2;
      const w2 = 2 * Math.PI * freq2 * 0.7;

      const y1 = amp1 * Math.sin(k1 * xPos - dir1 * w1 * waveTime + (phase1 * Math.PI) / 180);
      const y2 = amp2 * Math.sin(k2 * xPos - dir2 * w2 * waveTime + (phase2 * Math.PI) / 180);
      const ys = y1 + y2;

      p1.push(`${sx.toFixed(1)},${(midY - y1 * yScale).toFixed(1)}`);
      p2.push(`${sx.toFixed(1)},${(midY - y2 * yScale).toFixed(1)}`);
      pSum.push(`${sx.toFixed(1)},${(midY - ys * yScale).toFixed(1)}`);
    }

    const isStanding = Math.abs(freq1 - freq2) < 0.05 && dir1 !== dir2 && Math.abs(amp1 - amp2) < 0.15;
    const dPhi = (((phase1 - phase2) % 360) + 360) % 360;
    const isConstructive = Math.abs(freq1 - freq2) < 0.05 && dir1 === dir2 && (dPhi < 15 || dPhi > 345);
    const isDestructive = Math.abs(freq1 - freq2) < 0.05 && dir1 === dir2 && Math.abs(dPhi - 180) < 15;

    return {
      y1Pts: p1.join(' '),
      y2Pts: p2.join(' '),
      sumPts: pSum.join(' '),
      isStanding,
      isConstructive,
      isDestructive,
    };
  }, [amp1, freq1, phase1, dir1, amp2, freq2, phase2, dir2, waveTime]);

  // 5 Curated Presets
  const presets = useMemo(
    () => [
      {
        id: 'air-water',
        shortTitle: 'شکست هوا-آب',
        badge: 'دوازدهم فصل ۳',
        description:
          'پرتو لیزر سبز ۵۳۲ نانومتر با زاویه ۴۵ درجه از هوا به آب می‌تابد و با نزدیک شدن به خط عمود می‌شکند. شدت پرتو بازتابی و شکسته با معادله فرنل محاسبه می‌شود.',
        apply: () => {
          setMode('optics');
          setPrismView(false);
          setN1Id('air');
          setN2Id('water');
          setTheta1(45);
          setLambdaNm(532);
        },
      },
      {
        id: 'fiber-tir',
        shortTitle: 'بازتاب کلی فیبر نوری',
        badge: 'دوازدهم فصل ۳',
        description:
          'نور از محیط غلیظ‌تر شیشه (n=1.52) به هوا (n=1.00) با زاویه ۵۰ درجه بزرگ‌تر از زاویه حد ۴۱.۱ درجه می‌تابد؛ پرتو شکسته حذف شده و بازتاب کلی ۱۰۰٪ رخ می‌دهد!',
        apply: () => {
          setMode('optics');
          setPrismView(false);
          setN1Id('glass');
          setN2Id('air');
          setTheta1(50);
          setLambdaNm(633);
        },
      },
      {
        id: 'prism-dispersion',
        shortTitle: 'پاشندگی منشور',
        badge: 'دوازدهم فصل ۳',
        description:
          'نور سفید به منشور شیشه‌ای ۶۰ درجه می‌تابد. چون ضریب شکست شیشه برای طول‌موج بنفش بزرگ‌تر از قرمز است، نور به طیف رنگین‌کمانی تجزیه می‌شود!',
        apply: () => {
          setMode('optics');
          setPrismView(true);
          setWhiteLight(true);
          setTheta1(48);
          setPrismBaseN(1.56);
        },
      },
      {
        id: 'standing-wave',
        shortTitle: 'تداخل دو موج و موج ایستاده',
        badge: 'دوازدهم فصل ۳',
        description:
          'دو موج هم‌دامنه و هم‌بسامد در دو جهت مخالف با هم برهم‌نهی کرده و موج ایستاده با گره‌ها (ساکن) و شکم‌های بیشینه می‌سازند!',
        apply: () => {
          setMode('waves');
          setWaveSubMode('superposition');
          setAmp1(1.0);
          setFreq1(2.0);
          setPhase1(0);
          setDir1(1);
          setAmp2(1.0);
          setFreq2(2.0);
          setPhase2(0);
          setDir2(-1);
          setWaveRunning(true);
        },
      },
      {
        id: 'photoelectric-na',
        shortTitle: 'اثر فوتوالکتریک',
        badge: 'دوازدهم فصل ۴',
        description:
          'پرتو فرابنفش ۳۶۰ نانومتر به فلز سدیم (W0 = 2.3 eV) می‌تابد و الکترون‌ها با انرژی جنبشی ۱.۱۴ eV آزاد می‌شوند. طول‌موج را بالای ۵۴۰ نانومتر ببرید تا ببینید حتی با شدت ۱۰۰٪، هیچ الکترونی جدا نمی‌شود!',
        apply: () => {
          setMode('photoelectric');
          setMetalId('Na');
          setPhotoLam(360);
          setPhotoIntensity(80);
          setBiasV(0);
        },
      },
    ],
    []
  );

  const activePreset = presets.find((p) => p.id === activePresetId);

  return (
    <div className="space-y-4 pb-10">
      {/* Header Banner */}
      <div className="rounded-3xl border border-amber-200/80 dark:border-slate-700/80 bg-gradient-to-l from-amber-50/90 via-white to-violet-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-purple-950/60 p-4 sm:p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-amber-500 text-white flex items-center justify-center shadow-md">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                  میز اپتیک، موج، دوپلر و فوتوالکتریک
                </h2>
                <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-violet-100 dark:bg-violet-950/80 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800">
                  فیزیک دوازدهم فصل ۳ و ۴
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                قانون اسنل و بازتاب کلی با رنگ واقعی طول‌موج، پاشندگی منشور، تداخل و موج ایستاده، اثر دوپلر و اثر فوتوالکتریک
              </p>
            </div>
          </div>

          {mode === 'waves' && (
            <button
              type="button"
              onClick={() => setWaveRunning((r) => !r)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold text-white shadow-sm cursor-pointer ${
                waveRunning ? 'bg-teal-600 hover:bg-teal-700' : 'bg-amber-600 hover:bg-amber-700'
              }`}
            >
              {waveRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {waveRunning ? 'موج در حال انتشار' : 'متوقف‌شده'}
            </button>
          )}
        </div>

        {/* 3 Mode Switcher Tabs */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(
            [
              { id: 'optics', label: '۱. میز اپتیک، لیزر و منشور', sub: 'اسنل، بازتاب کلی، فرنل و پاشندگی', icon: Sun },
              { id: 'waves', label: '۲. موج‌ساز، تداخل و دوپلر', sub: 'برهم‌نهی دو موج، موج ایستاده و دوپلر', icon: Waves },
              { id: 'photoelectric', label: '۳. آزمایشگاه فوتوالکتریک', sub: 'انرژی فوتون، تابع کار و بسامد آستانه', icon: Zap },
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
                    ? 'border-violet-600 bg-violet-600 text-white shadow-md shadow-violet-500/20'
                    : 'border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/70 text-slate-800 dark:text-slate-200 hover:border-violet-400'
                }`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${active ? 'bg-white/20' : 'bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-black truncate">{m.label}</div>
                  <div className={`text-[10.5px] truncate ${active ? 'text-violet-100' : 'text-slate-500 dark:text-slate-400'}`}>
                    {m.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Main Interactive Bench Stage (8 cols) */}
        <div className="xl:col-span-8 space-y-4">
          <div className="rounded-3xl border-2 border-amber-200/90 dark:border-slate-700 bg-[#0b1220] overflow-hidden shadow-md text-white">
            {/* Stage Sub-toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-800 bg-slate-900/90 text-xs font-bold">
              {mode === 'optics' && (
                <>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPrismView(false)}
                      className={`px-3 py-1 rounded-lg cursor-pointer transition-colors ${
                        !prismView ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      مرز دو محیط (اسنل و بازتاب کلی)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrismView(true)}
                      className={`px-3 py-1 rounded-lg cursor-pointer transition-colors ${
                        prismView ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      پاشندگی منشور (Prism)
                    </button>
                  </div>
                  <div className="flex items-center gap-3 font-mono" dir="ltr">
                    {!prismView ? (
                      <>
                        <span className="text-amber-300">θ1 = {theta1.toFixed(1)}°</span>
                        <span className={snell.isTIR ? 'text-rose-400 font-black' : 'text-emerald-300'}>
                          {snell.isTIR ? 'TIR (100%)' : `θ2 = ${snell.theta2Deg?.toFixed(1)}°`}
                        </span>
                        {snell.criticalAngleDeg !== null && (
                          <span className="text-sky-300">θc = {snell.criticalAngleDeg.toFixed(1)}°</span>
                        )}
                      </>
                    ) : (
                      <span className="text-amber-300">
                        {whiteLight ? 'White Spectrum (405–680 nm)' : `λ = ${lambdaNm} nm`}
                      </span>
                    )}
                  </div>
                </>
              )}

              {mode === 'waves' && (
                <>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setWaveSubMode('superposition')}
                      className={`px-3 py-1 rounded-lg cursor-pointer transition-colors ${
                        waveSubMode === 'superposition' ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      برهم‌نهی و موج ایستاده
                    </button>
                    <button
                      type="button"
                      onClick={() => setWaveSubMode('doppler')}
                      className={`px-3 py-1 rounded-lg cursor-pointer transition-colors ${
                        waveSubMode === 'doppler' ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      اثر دوپلر (چشمه متحرک)
                    </button>
                  </div>
                  <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-700/60">
                    {waveSubMode === 'doppler'
                      ? `نسبت سرعت چشمه: ${(dopplerBeta * 100).toFixed(0)}٪ سرعت موج`
                      : wavePaths.isStanding
                      ? 'موج ایستاده (گره و شکم ثابت)'
                      : wavePaths.isConstructive
                      ? 'تداخل کاملاً سازنده'
                      : wavePaths.isDestructive
                      ? 'تداخل کاملاً ویرانگر'
                      : Math.abs(freq1 - freq2) > 0.05
                      ? 'برهم‌نهی دو بسامد (ضربان)'
                      : 'تداخل عمومی'}
                  </span>
                </>
              )}

              {mode === 'photoelectric' && (
                <>
                  <div className="flex items-center gap-2">
                    <span className="text-amber-300">فلز هدف: {metal.nameFa}</span>
                    <span className="text-slate-500">•</span>
                    <span dir="ltr" className="font-mono text-sky-300">W0 = {metal.workEv.toFixed(1)} eV</span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                      photo.emitted
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                        : 'bg-rose-950 text-rose-300 border border-rose-700'
                    }`}
                  >
                    {photo.emitted ? 'گسیل فوتوالکترون فعال!' : 'زیر آستانه (بدون گسیل الکترون)'}
                  </span>
                </>
              )}
            </div>

            {/* Interactive SVG Optical / Wave / Quantum Bench */}
            <div dir="ltr" className="w-full overflow-x-auto select-none">
              {mode === 'optics' && !prismView && (
                <svg viewBox="0 0 740 380" className="w-full h-auto min-w-[580px] block">
                  {/* Top medium n1 & Bottom medium n2 */}
                  <rect x="0" y="0" width="740" height="190" fill={m1Meta.fill} />
                  <rect x="0" y="190" width="740" height="190" fill={m2Meta.fill} />

                  {/* Interface line */}
                  <line x1="0" y1="190" x2="740" y2="190" stroke="#94a3b8" strokeWidth="2" />
                  {/* Normal dashed line */}
                  <line x1="370" y1="20" x2="370" y2="360" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="6 5" opacity="0.65" />

                  {/* Protractor Circle */}
                  <circle cx="370" cy="190" r="135" fill="none" stroke="#475569" strokeWidth="1.2" strokeDasharray="3 4" />
                  {[0, 30, 45, 60, 90].map((deg) => {
                    const rad = (deg * Math.PI) / 180;
                    const xA = 370 - 135 * Math.sin(rad);
                    const yA = 190 - 135 * Math.cos(rad);
                    return (
                      <text key={deg} x={xA - 6} y={yA - 6} textAnchor="middle" fontSize="9.5" fill="#94a3b8" fontFamily="monospace">
                        {deg}°
                      </text>
                    );
                  })}

                  {/* Critical Angle Marker if n1 > n2 */}
                  {snell.criticalAngleDeg !== null && (() => {
                    const rc = (snell.criticalAngleDeg * Math.PI) / 180;
                    const cx1 = 370 - 165 * Math.sin(rc);
                    const cy1 = 190 - 165 * Math.cos(rc);
                    return (
                      <g>
                        <line x1="370" y1="190" x2={cx1} y2={cy1} stroke="#f59e0b" strokeWidth="1.6" strokeDasharray="4 4" />
                        <text x={cx1 - 8} y={cy1 - 6} textAnchor="end" fontSize="10" fontWeight="800" fill="#fbbf24" fontFamily="monospace">
                          θc={snell.criticalAngleDeg.toFixed(1)}°
                        </text>
                      </g>
                    );
                  })()}

                  {/* Incident, Reflected & Refracted Rays */}
                  {(() => {
                    const r1 = (theta1 * Math.PI) / 180;
                    const rayLen = 210;
                    const incX = 370 - rayLen * Math.sin(r1);
                    const incY = 190 - rayLen * Math.cos(r1);
                    const refX = 370 + rayLen * Math.sin(r1);
                    const refY = 190 - rayLen * Math.cos(r1);

                    const r2 = snell.theta2Deg !== null ? (snell.theta2Deg * Math.PI) / 180 : null;
                    const traX = r2 !== null ? 370 + rayLen * Math.sin(r2) : 0;
                    const traY = r2 !== null ? 190 + rayLen * Math.cos(r2) : 0;

                    return (
                      <g>
                        {/* Glow halo on incident */}
                        <line x1={incX} y1={incY} x2="370" y2="190" stroke={laserColor} strokeWidth="9" opacity="0.25" strokeLinecap="round" />
                        <line x1={incX} y1={incY} x2="370" y2="190" stroke={laserColor} strokeWidth="3.2" strokeLinecap="round" />

                        {/* Laser Emitter Housing */}
                        <g transform={`translate(${incX.toFixed(1)}, ${incY.toFixed(1)}) rotate(${90 - theta1})`}>
                          <rect x="-26" y="-10" width="32" height="20" rx="5" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
                          <circle cx="4" cy="0" r="4" fill={laserColor} />
                        </g>

                        {/* Reflected Ray (brightness proportional to Fresnel reflectance) */}
                        <line
                          x1="370"
                          y1="190"
                          x2={refX}
                          y2={refY}
                          stroke={laserColor}
                          strokeWidth={snell.isTIR ? 10 : 7}
                          opacity={0.12 + snell.reflectance * 0.35}
                          strokeLinecap="round"
                        />
                        <line
                          x1="370"
                          y1="190"
                          x2={refX}
                          y2={refY}
                          stroke={laserColor}
                          strokeWidth={snell.isTIR ? 3.4 : 2.6}
                          opacity={Math.max(0.22, snell.reflectance)}
                          strokeLinecap="round"
                        />

                        {/* Refracted Ray (when NOT TIR) */}
                        {!snell.isTIR && r2 !== null && (
                          <>
                            <line
                              x1="370"
                              y1="190"
                              x2={traX}
                              y2={traY}
                              stroke={laserColor}
                              strokeWidth="8"
                              opacity={0.15 + snell.transmittance * 0.28}
                              strokeLinecap="round"
                            />
                            <line
                              x1="370"
                              y1="190"
                              x2={traX}
                              y2={traY}
                              stroke={laserColor}
                              strokeWidth="3.0"
                              opacity={Math.max(0.25, snell.transmittance)}
                              strokeLinecap="round"
                            />
                          </>
                        )}

                        {/* TIR bright flash ring at incidence point */}
                        {snell.isTIR && (
                          <g>
                            <circle cx="370" cy="190" r="14" fill={laserColor} opacity="0.32" />
                            <rect x="270" y="218" width="200" height="28" rx="14" fill="rgba(190, 18, 60, 0.88)" />
                            <text x="370" y="236" textAnchor="middle" fontSize="11" fontWeight="900" fill="#ffffff">
                              Total Internal Reflection (100%)
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  })()}

                  {/* Media labels */}
                  <text x="20" y="30" fontSize="12" fontWeight="800" fill="#e2e8f0" fontFamily="monospace">
                    n1 = {n1Val.toFixed(2)}
                  </text>
                  <text x="20" y="216" fontSize="12" fontWeight="800" fill="#e2e8f0" fontFamily="monospace">
                    n2 = {n2Val.toFixed(2)}
                  </text>
                  <text x="720" y="30" textAnchor="end" fontSize="11" fontWeight="700" fill="#94a3b8" fontFamily="monospace">
                    Reflectance R = {(snell.reflectance * 100).toFixed(1)}%
                  </text>
                  <text x="720" y="216" textAnchor="end" fontSize="11" fontWeight="700" fill="#94a3b8" fontFamily="monospace">
                    Transmittance T = {(snell.transmittance * 100).toFixed(1)}%
                  </text>
                </svg>
              )}

              {mode === 'optics' && prismView && (
                <svg viewBox="0 0 740 380" className="w-full h-auto min-w-[580px] block">
                  {/* Equilateral Glass Prism centered around (370, 220), apex at top */}
                  {(() => {
                    const topX = 370;
                    const topY = 72;
                    const side = 230;
                    const h = (Math.sqrt(3) / 2) * side;
                    const leftX = topX - side / 2;
                    const rightX = topX + side / 2;
                    const baseY = topY + h;

                    // Hit point midway on left face
                    const hit1X = (topX + leftX) / 2;
                    const hit1Y = (topY + baseY) / 2;

                    // Left face normal points outward-up-left at angle -150 deg (standard screen: dx=-cos30, dy=-sin30)
                    // Wait: left face vector goes from top(370,72) to left(255,271): dx=-115, dy=+199.
                    // Outward normal to left face: (-199, -115) normalized = (-sqrt3/2, -1/2), i.e., angle 210 deg in SVG (+x right, +y down).
                    // Inward normal to left face: (+sqrt3/2, +1/2), angle +30 deg from +x axis!
                    const inDirAngle = ((30 - theta1) * Math.PI) / 180; // incident ray traveling toward hit1 from left-below
                    const srcX = hit1X - 210 * Math.cos(inDirAngle);
                    const srcY = hit1Y - 210 * Math.sin(inDirAngle);

                    return (
                      <g>
                        {/* Prism glass triangle */}
                        <polygon
                          points={`${topX},${topY} ${leftX},${baseY} ${rightX},${baseY}`}
                          fill="rgba(148, 163, 184, 0.16)"
                          stroke="#cbd5e1"
                          strokeWidth="2.4"
                        />

                        {/* Incident Beam */}
                        <line
                          x1={srcX}
                          y1={srcY}
                          x2={hit1X}
                          y2={hit1Y}
                          stroke={whiteLight ? '#ffffff' : laserColor}
                          strokeWidth="8"
                          opacity="0.28"
                          strokeLinecap="round"
                        />
                        <line
                          x1={srcX}
                          y1={srcY}
                          x2={hit1X}
                          y2={hit1Y}
                          stroke={whiteLight ? '#f8fafc' : laserColor}
                          strokeWidth="3.4"
                          strokeLinecap="round"
                        />

                        {/* Dispersed Internal & Exit Rays */}
                        {prismRays.map((ray) => {
                          // Internal ray angle wrt +x: inward normal is +30 deg, bent toward normal by r1 -> angle = (30 - r1) deg!
                          const intAng = ((30 - ray.r1Deg) * Math.PI) / 180;
                          const dx = Math.cos(intAng);
                          const dy = Math.sin(intAng);

                          // Intersect ray (hit1 + t*(dx,dy)) with right face line from (topX,topY) to (rightX,baseY)
                          const rx = rightX - topX;
                          const ry = baseY - topY;
                          const denom = dx * ry - dy * rx;
                          let tHit = 120;
                          if (Math.abs(denom) > 1e-6) {
                            tHit = ((topX - hit1X) * ry - (topY - hit1Y) * rx) / denom;
                          }
                          tHit = Math.max(20, Math.min(220, tHit));
                          const hit2X = hit1X + tHit * dx;
                          const hit2Y = hit1Y + tHit * dy;

                          // Outward normal to right face is at angle -30 deg (+sqrt3/2, -1/2)
                          // Exit ray deflects downward from outward normal by i2 -> angle = (-30 + i2) deg!
                          const exitAng = ray.i2Deg !== null ? ((-30 + ray.i2Deg) * Math.PI) / 180 : null;
                          const exX = exitAng !== null ? hit2X + 260 * Math.cos(exitAng) : hit2X;
                          const exY = exitAng !== null ? hit2Y + 260 * Math.sin(exitAng) : hit2Y;

                          return (
                            <g key={ray.lambdaNm}>
                              <line x1={hit1X} y1={hit1Y} x2={hit2X} y2={hit2Y} stroke={ray.color} strokeWidth={whiteLight ? 2.1 : 3.2} opacity="0.9" />
                              {!ray.tirOnExit && exitAng !== null && (
                                <>
                                  <line x1={hit2X} y1={hit2Y} x2={exX} y2={exY} stroke={ray.color} strokeWidth={whiteLight ? 5 : 8} opacity="0.22" />
                                  <line x1={hit2X} y1={hit2Y} x2={exX} y2={exY} stroke={ray.color} strokeWidth={whiteLight ? 2.4 : 3.4} />
                                </>
                              )}
                            </g>
                          );
                        })}

                        <text x={topX} y={topY - 14} textAnchor="middle" fontSize="11" fontWeight="800" fill="#cbd5e1" fontFamily="monospace">
                          A = 60° (nD = {prismBaseN.toFixed(2)})
                        </text>
                        <text x="720" y="34" textAnchor="end" fontSize="11" fontWeight="700" fill="#94a3b8" fontFamily="monospace">
                          {whiteLight
                            ? `Red δ=${prismRays[0]?.deviationDeg?.toFixed(1) ?? 'TIR'}° · Violet δ=${prismRays[prismRays.length - 1]?.deviationDeg?.toFixed(1) ?? 'TIR'}°`
                            : `δ = ${prismRays[0]?.deviationDeg?.toFixed(1) ?? 'TIR'}°`}
                        </text>
                      </g>
                    );
                  })()}
                </svg>
              )}

              {mode === 'waves' && waveSubMode === 'superposition' && (
                <svg viewBox="0 0 740 330" className="w-full h-auto min-w-[580px] block">
                  {/* Grid */}
                  <line x1="36" y1="165" x2="704" y2="165" stroke="#475569" strokeWidth="1.4" />
                  {[77, 121, 209, 253].map((gy) => (
                    <line key={gy} x1="36" y1={gy} x2="704" y2={gy} stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" />
                  ))}

                  {/* Wave 1 (cyan dashed) */}
                  <polyline fill="none" stroke="#38bdf8" strokeWidth="1.8" strokeDasharray="5 4" opacity="0.75" points={wavePaths.y1Pts} />
                  {/* Wave 2 (amber dashed) */}
                  <polyline fill="none" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="5 4" opacity="0.75" points={wavePaths.y2Pts} />
                  {/* Resultant y1 + y2 (vivid glow) */}
                  <polyline fill="none" stroke="#a78bfa" strokeWidth="7" opacity="0.22" points={wavePaths.sumPts} />
                  <polyline fill="none" stroke="#c4b5fd" strokeWidth="3.2" points={wavePaths.sumPts} />

                  {/* Node markers when standing wave */}
                  {wavePaths.isStanding &&
                    Array.from({ length: Math.round(freq1 * 2) + 1 }, (_, nIdx) => {
                      const u = nIdx / Math.max(1, Math.round(freq1 * 2));
                      const nx = 36 + u * 668;
                      return (
                        <g key={nIdx}>
                          <circle cx={nx} cy="165" r="5" fill="#f43f5e" stroke="#ffffff" strokeWidth="1.5" />
                        </g>
                      );
                    })}

                  <text x="42" y="26" fontSize="11" fontWeight="800" fill="#38bdf8" fontFamily="monospace">┅ y1(x,t)</text>
                  <text x="130" y="26" fontSize="11" fontWeight="800" fill="#fbbf24" fontFamily="monospace">┅ y2(x,t)</text>
                  <text x="220" y="26" fontSize="11" fontWeight="900" fill="#c4b5fd" fontFamily="monospace">━ y = y1 + y2</text>
                </svg>
              )}

              {mode === 'waves' && waveSubMode === 'doppler' && (
                <svg viewBox="0 0 740 330" className="w-full h-auto min-w-[580px] block">
                  {(() => {
                    const waveSpeedPx = 110;
                    const srcSpeedPx = dopplerBeta * waveSpeedPx;
                    const cy = 165;
                    // Moving source loops across canvas smoothly
                    const periodSpan = 4.5;
                    const tMod = waveTime % periodSpan;
                    const srcX = 120 + (tMod / periodSpan) * 460;
                    const emitInterval = 0.28;
                    const rings: { cx: number; r: number; op: number }[] = [];
                    for (let k = 0; k < 14; k++) {
                      const age = (waveTime % emitInterval) + k * emitInterval;
                      const r = age * waveSpeedPx;
                      const cx = srcX - age * srcSpeedPx;
                      if (r > 3 && r < 420) {
                        rings.push({ cx, r, op: Math.max(0.08, 1 - r / 360) });
                      }
                    }
                    const fApproach = dopplerF0 / Math.max(0.05, 1 - dopplerBeta);
                    const fRecede = dopplerF0 / (1 + dopplerBeta);

                    return (
                      <g>
                        {rings.map((ring, idx) => (
                          <circle
                            key={idx}
                            cx={ring.cx}
                            cy={cy}
                            r={ring.r}
                            fill="none"
                            stroke="#38bdf8"
                            strokeWidth="2"
                            opacity={ring.op}
                          />
                        ))}
                        {/* Left Receding Observer */}
                        <circle cx="46" cy={cy} r="14" fill="#ef4444" stroke="#ffffff" strokeWidth="2" />
                        <text x="46" y={cy + 30} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#fca5a5" fontFamily="monospace">
                          f- = {fRecede.toFixed(0)} Hz
                        </text>

                        {/* Right Approaching Observer */}
                        <circle cx="694" cy={cy} r="14" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
                        <text x="694" y={cy + 30} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#6ee7b7" fontFamily="monospace">
                          f+ = {fApproach.toFixed(0)} Hz
                        </text>

                        {/* Moving Wave Source */}
                        <circle cx={srcX} cy={cy} r="11" fill="#fbbf24" stroke="#ffffff" strokeWidth="2.5" />
                        <text x={srcX} y={cy - 18} textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#fde68a" fontFamily="monospace">
                          vs = {dopplerBeta.toFixed(2)}v
                        </text>
                      </g>
                    );
                  })()}
                </svg>
              )}

              {mode === 'photoelectric' && (
                <svg viewBox="0 0 740 350" className="w-full h-auto min-w-[580px] block">
                  {/* Vacuum Quartz Tube */}
                  <rect x="130" y="74" width="480" height="190" rx="95" fill="rgba(30, 41, 59, 0.65)" stroke="#64748b" strokeWidth="2.5" />

                  {/* Cathode Target Metal Plate (Left) */}
                  <rect x="205" y="106" width="22" height="126" rx="4" fill={metal.plateColor} stroke="#f8fafc" strokeWidth="2" />
                  <text x="216" y="96" textAnchor="middle" fontSize="11" fontWeight="900" fill="#f8fafc" fontFamily="monospace">
                    {metal.symbol} (W0={metal.workEv}eV)
                  </text>

                  {/* Anode Collector Plate (Right) */}
                  <rect x="515" y="106" width="18" height="126" rx="4" fill="#475569" stroke="#cbd5e1" strokeWidth="2" />
                  <text x="524" y="96" textAnchor="middle" fontSize="11" fontWeight="800" fill="#cbd5e1" fontFamily="monospace">
                    Collector (+)
                  </text>

                  {/* Laser Lamp & Animated Photon Beam hitting Cathode */}
                  <g>
                    <polygon points="36,34 86,20 96,46 46,60" fill="#334155" stroke="#94a3b8" strokeWidth="2" />
                    <line x1="90" y1="36" x2="205" y2="168" stroke={photoColor} strokeWidth="24" opacity={0.08 + (photoIntensity / 100) * 0.25} strokeLinecap="round" />
                    {Array.from({ length: Math.max(2, Math.round(photoIntensity / 16)) }, (_, idx) => {
                      const phase = (photoAnimT * 1.4 + idx / Math.max(2, Math.round(photoIntensity / 16))) % 1;
                      const px = 90 + phase * (205 - 90);
                      const py = 36 + phase * (168 - 36);
                      return <circle key={idx} cx={px} cy={py} r="4.5" fill={photoColor} opacity="0.95" />;
                    })}
                    <text x="68" y="80" textAnchor="middle" fontSize="10.5" fontWeight="900" fill={photoColor} fontFamily="monospace">
                      λ = {photoLam} nm
                    </text>
                  </g>

                  {/* Emitted Photoelectrons flying from Cathode to Anode */}
                  {photo.emitted &&
                    Array.from({ length: Math.max(2, Math.round(photoIntensity / 14)) }, (_, idx) => {
                      const speedFactor = 0.45 + Math.sqrt(Math.max(0.05, photo.kMaxEv)) * 0.55;
                      const count = Math.max(2, Math.round(photoIntensity / 14));
                      const p = (photoAnimT * speedFactor + idx / count) % 1;
                      // If retarding potential stops electrons before reaching collector
                      const blocked = biasV <= -photo.stoppingVoltageV;
                      const maxReach = blocked
                        ? Math.max(0.15, Math.min(0.82, photo.stoppingVoltageV / Math.max(0.1, Math.abs(biasV))))
                        : 1;
                      const frac = blocked ? (p < 0.5 ? (p * 2) * maxReach : (2 - p * 2) * maxReach) : p;
                      const ex = 230 + frac * (512 - 230);
                      const ey = 126 + ((idx * 37) % 86);
                      return (
                        <g key={idx}>
                          <circle cx={ex} cy={ey} r="6" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.2" />
                          <text x={ex} y={ey + 3} textAnchor="middle" fontSize="8" fontWeight="900" fill="#0f172a">
                            e-
                          </text>
                        </g>
                      );
                    })}

                  {/* External Circuit & Microammeter */}
                  <path d="M 216 232 L 216 312 L 524 312 L 524 232" fill="none" stroke="#94a3b8" strokeWidth="3" />
                  <rect x="315" y="292" width="110" height="40" rx="10" fill="#0f172a" stroke="#06b6d4" strokeWidth="2" />
                  <text x="370" y="308" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#94a3b8" fontFamily="monospace">
                    PHOTOCURRENT
                  </text>
                  <text x="370" y="324" textAnchor="middle" fontSize="12" fontWeight="900" fill="#34d399" fontFamily="monospace">
                    {photo.currentMicroA.toFixed(1)} μA
                  </text>
                </svg>
              )}
            </div>
          </div>

          {/* Preset Description */}
          {activePreset && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-xs text-slate-600 dark:text-slate-300 leading-6 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-violet-500 shrink-0 mt-0.5" />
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
            <div className="flex items-center gap-2 text-xs font-black text-slate-800 dark:text-white">
              <Sliders className="w-4 h-4 text-violet-500" />
              <span>تنظیمات اپتیک و موج</span>
            </div>

            {mode === 'optics' && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>زاویه تابش (θ₁)</span>
                    <span dir="ltr" className="font-mono text-violet-600 dark:text-violet-400">{theta1.toFixed(1)}°</span>
                  </div>
                  <input type="range" dir="ltr" min={0} max={85} step={0.5} value={theta1} onChange={(e) => setTheta1(parseFloat(e.target.value))} className="w-full accent-violet-600" />
                </div>

                {prismView ? (
                  <>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setWhiteLight(true)}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                          whiteLight ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300' : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        نور سفید (طیف رنگین‌کمان)
                      </button>
                      <button
                        type="button"
                        onClick={() => setWhiteLight(false)}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                          !whiteLight ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300' : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        لیزر تک‌رنگ
                      </button>
                    </div>
                    {!whiteLight && (
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-bold">
                          <span>طول‌موج لیزر (λ)</span>
                          <span dir="ltr" className="font-mono font-black" style={{ color: laserColor }}>{lambdaNm} nm</span>
                        </div>
                        <input type="range" dir="ltr" min={380} max={750} step={2} value={lambdaNm} onChange={(e) => setLambdaNm(parseFloat(e.target.value))} className="w-full accent-indigo-600" />
                      </div>
                    )}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-bold">
                        <span>ضریب شکست پایه شیشه منشور</span>
                        <span dir="ltr" className="font-mono text-indigo-600 dark:text-indigo-400">{prismBaseN.toFixed(2)}</span>
                      </div>
                      <input type="range" dir="ltr" min={1.35} max={1.85} step={0.01} value={prismBaseN} onChange={(e) => setPrismBaseN(parseFloat(e.target.value))} className="w-full accent-indigo-600" />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-bold">
                        <span>طول‌موج لیزر (λ)</span>
                        <span dir="ltr" className="font-mono font-black" style={{ color: laserColor }}>{lambdaNm} nm</span>
                      </div>
                      <input type="range" dir="ltr" min={380} max={750} step={2} value={lambdaNm} onChange={(e) => setLambdaNm(parseFloat(e.target.value))} className="w-full accent-indigo-600" />
                    </div>

                    {/* Medium 1 */}
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold text-slate-500">محیط اول (n₁):</div>
                      <div className="flex flex-wrap gap-1">
                        {MEDIA_OPTIONS.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setN1Id(m.id)}
                            className={`px-2 py-1 rounded-lg text-[10.5px] font-bold border cursor-pointer ${
                              n1Id === m.id ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {m.nameFa}
                          </button>
                        ))}
                      </div>
                      {n1Id === 'custom' && (
                        <input type="range" dir="ltr" min={1.0} max={2.6} step={0.02} value={n1Custom} onChange={(e) => setN1Custom(parseFloat(e.target.value))} className="w-full accent-indigo-600" />
                      )}
                    </div>

                    {/* Medium 2 */}
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold text-slate-500">محیط دوم (n₂):</div>
                      <div className="flex flex-wrap gap-1">
                        {MEDIA_OPTIONS.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => setN2Id(m.id)}
                            className={`px-2 py-1 rounded-lg text-[10.5px] font-bold border cursor-pointer ${
                              n2Id === m.id ? 'border-cyan-600 bg-cyan-600 text-white' : 'border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {m.nameFa}
                          </button>
                        ))}
                      </div>
                      {n2Id === 'custom' && (
                        <input type="range" dir="ltr" min={1.0} max={2.6} step={0.02} value={n2Custom} onChange={(e) => setN2Custom(parseFloat(e.target.value))} className="w-full accent-cyan-600" />
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            {mode === 'waves' && waveSubMode === 'superposition' && (
              <div className="space-y-3">
                {/* Wave 1 Controls */}
                <div className="rounded-2xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200/70 dark:border-sky-800/50 p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs font-black text-sky-700 dark:text-sky-300">
                    <span>موج ۱ (آبی)</span>
                    <button
                      type="button"
                      onClick={() => setDir1((d) => (d === 1 ? -1 : 1))}
                      className="px-2 py-0.5 rounded-lg bg-sky-600 text-white text-[10.5px] cursor-pointer"
                    >
                      جهت: {dir1 === 1 ? 'راست →' : '← چپ'}
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[10.5px] font-bold">
                    <div>
                      <div className="flex justify-between"><span>A₁</span><span dir="ltr">{amp1.toFixed(1)}</span></div>
                      <input type="range" dir="ltr" min={0} max={1.5} step={0.1} value={amp1} onChange={(e) => setAmp1(parseFloat(e.target.value))} className="w-full accent-sky-600" />
                    </div>
                    <div>
                      <div className="flex justify-between"><span>f₁</span><span dir="ltr">{freq1.toFixed(1)}</span></div>
                      <input type="range" dir="ltr" min={0.5} max={4} step={0.5} value={freq1} onChange={(e) => setFreq1(parseFloat(e.target.value))} className="w-full accent-sky-600" />
                    </div>
                    <div>
                      <div className="flex justify-between"><span>φ₁</span><span dir="ltr">{phase1}°</span></div>
                      <input type="range" dir="ltr" min={0} max={360} step={15} value={phase1} onChange={(e) => setPhase1(parseFloat(e.target.value))} className="w-full accent-sky-600" />
                    </div>
                  </div>
                </div>

                {/* Wave 2 Controls */}
                <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/50 p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs font-black text-amber-700 dark:text-amber-300">
                    <span>موج ۲ (نارنجی)</span>
                    <button
                      type="button"
                      onClick={() => setDir2((d) => (d === 1 ? -1 : 1))}
                      className="px-2 py-0.5 rounded-lg bg-amber-600 text-white text-[10.5px] cursor-pointer"
                    >
                      جهت: {dir2 === 1 ? 'راست →' : '← چپ'}
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[10.5px] font-bold">
                    <div>
                      <div className="flex justify-between"><span>A₂</span><span dir="ltr">{amp2.toFixed(1)}</span></div>
                      <input type="range" dir="ltr" min={0} max={1.5} step={0.1} value={amp2} onChange={(e) => setAmp2(parseFloat(e.target.value))} className="w-full accent-amber-600" />
                    </div>
                    <div>
                      <div className="flex justify-between"><span>f₂</span><span dir="ltr">{freq2.toFixed(1)}</span></div>
                      <input type="range" dir="ltr" min={0.5} max={4} step={0.5} value={freq2} onChange={(e) => setFreq2(parseFloat(e.target.value))} className="w-full accent-amber-600" />
                    </div>
                    <div>
                      <div className="flex justify-between"><span>φ₂</span><span dir="ltr">{phase2}°</span></div>
                      <input type="range" dir="ltr" min={0} max={360} step={15} value={phase2} onChange={(e) => setPhase2(parseFloat(e.target.value))} className="w-full accent-amber-600" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {mode === 'waves' && waveSubMode === 'doppler' && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>نسبت سرعت چشمه به سرعت موج (vs / v)</span>
                    <span dir="ltr" className="font-mono text-amber-600 dark:text-amber-400">{dopplerBeta.toFixed(2)}</span>
                  </div>
                  <input type="range" dir="ltr" min={0} max={0.85} step={0.05} value={dopplerBeta} onChange={(e) => setDopplerBeta(parseFloat(e.target.value))} className="w-full accent-amber-600" />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>بسامد اصلی چشمه (f₀)</span>
                    <span dir="ltr" className="font-mono text-indigo-600 dark:text-indigo-400">{dopplerF0} Hz</span>
                  </div>
                  <input type="range" dir="ltr" min={100} max={1000} step={50} value={dopplerF0} onChange={(e) => setDopplerF0(parseFloat(e.target.value))} className="w-full accent-indigo-600" />
                </div>
              </div>
            )}

            {mode === 'photoelectric' && (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-500">انتخاب فلز کاتد (تابع کار W₀):</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {METALS.map((mt) => (
                      <button
                        key={mt.id}
                        type="button"
                        onClick={() => setMetalId(mt.id)}
                        className={`py-1.5 px-2 rounded-xl text-[11px] font-bold border cursor-pointer ${
                          metalId === mt.id
                            ? 'border-violet-600 bg-violet-600 text-white'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {mt.symbol} ({mt.workEv}eV)
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>طول‌موج پرتو (λ)</span>
                    <span dir="ltr" className="font-mono font-black" style={{ color: photoColor }}>
                      {photoLam} nm {photoLam < 380 ? '(UV)' : ''}
                    </span>
                  </div>
                  <input type="range" dir="ltr" min={150} max={700} step={5} value={photoLam} onChange={(e) => setPhotoLam(parseFloat(e.target.value))} className="w-full accent-violet-600" />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>شدت تابش (تعداد فوتون‌ها)</span>
                    <span dir="ltr" className="font-mono text-amber-600 dark:text-amber-400">{photoIntensity}%</span>
                  </div>
                  <input type="range" dir="ltr" min={10} max={100} step={5} value={photoIntensity} onChange={(e) => setPhotoIntensity(parseFloat(e.target.value))} className="w-full accent-amber-600" />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>ولتاژ متوقف‌کننده / بایاس (V)</span>
                    <span dir="ltr" className="font-mono text-cyan-600 dark:text-cyan-400">{biasV.toFixed(2)} V</span>
                  </div>
                  <input type="range" dir="ltr" min={-5} max={5} step={0.1} value={biasV} onChange={(e) => setBiasV(parseFloat(e.target.value))} className="w-full accent-cyan-600" />
                </div>

                {/* Live Telemetry Pills */}
                <div className="grid grid-cols-3 gap-2 text-center" dir="ltr">
                  <div className="rounded-xl bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800 p-2">
                    <div className="text-[10px] font-bold text-violet-700 dark:text-violet-300" dir="rtl">انرژی فوتون</div>
                    <div className="text-xs font-black font-mono mt-0.5">{photo.photonEnergyEv.toFixed(2)} eV</div>
                  </div>
                  <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-2">
                    <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300" dir="rtl">K_max</div>
                    <div className="text-xs font-black font-mono mt-0.5">{photo.kMaxEv.toFixed(2)} eV</div>
                  </div>
                  <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-2">
                    <div className="text-[10px] font-bold text-amber-700 dark:text-amber-300" dir="rtl">طول‌موج آستانه</div>
                    <div className="text-xs font-black font-mono mt-0.5">{photo.cutoffWavelengthNm.toFixed(0)} nm</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Live KaTeX Formula Card */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-2.5">
            <div className="text-xs font-extrabold text-violet-700 dark:text-violet-300 flex items-center gap-1.5">
              <Radio className="w-4 h-4" />
              <span>معادلات و محاسبه زنده</span>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 space-y-2 text-xs">
              {mode === 'optics' && !prismView && (
                <>
                  <MathTex tex={'n_1 \\sin\\theta_1 = n_2 \\sin\\theta_2, \\qquad \\sin\\theta_c = \\frac{n_2}{n_1}'} block />
                  <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 text-violet-700 dark:text-violet-300">
                    <MathTex
                      tex={
                        snell.isTIR
                          ? `\\theta_1 = ${theta1.toFixed(1)}^\\circ \\ge \\theta_c = ${(snell.criticalAngleDeg ?? 0).toFixed(1)}^\\circ \\implies \\text{بازتاب کلی}`
                          : `${n1Val.toFixed(2)}\\sin(${theta1.toFixed(1)}^\\circ) = ${n2Val.toFixed(2)}\\sin(${(snell.theta2Deg ?? 0).toFixed(1)}^\\circ)`
                      }
                      block
                    />
                  </div>
                </>
              )}

              {mode === 'optics' && prismView && (
                <>
                  <MathTex tex={'A = r_1 + r_2, \\qquad \\delta = i_1 + i_2 - A'} block />
                  <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 text-violet-700 dark:text-violet-300">
                    <MathTex
                      tex={`n(\\lambda) = n_0 + \\frac{B}{\\lambda^2} \\implies \\delta_{\\text{بنفش}} > \\delta_{\\text{قرمز}}`}
                      block
                    />
                  </div>
                </>
              )}

              {mode === 'waves' && waveSubMode === 'superposition' && (
                <>
                  <MathTex tex={'y(x,t) = y_1(x,t) + y_2(x,t)'} block />
                  <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 text-violet-700 dark:text-violet-300">
                    <MathTex
                      tex={
                        wavePaths.isStanding
                          ? `y = 2A\\sin(kx)\\cos(\\omega t), \\quad A_{\\text{شکم}} = ${(amp1 + amp2).toFixed(1)}`
                          : `A_1 = ${amp1.toFixed(1)}, \\; f_1 = ${freq1.toFixed(1)}\\;\\text{Hz}, \\quad A_2 = ${amp2.toFixed(1)}, \\; f_2 = ${freq2.toFixed(1)}\\;\\text{Hz}`
                      }
                      block
                    />
                  </div>
                </>
              )}

              {mode === 'waves' && waveSubMode === 'doppler' && (
                <>
                  <MathTex tex={"f' = f_0 \\frac{v}{v \\mp v_s}"} block />
                  <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 text-violet-700 dark:text-violet-300">
                    <MathTex
                      tex={`f_+ = ${(dopplerF0 / Math.max(0.05, 1 - dopplerBeta)).toFixed(0)}\\;\\text{Hz}, \\qquad f_- = ${(dopplerF0 / (1 + dopplerBeta)).toFixed(0)}\\;\\text{Hz}`}
                      block
                    />
                  </div>
                </>
              )}

              {mode === 'photoelectric' && (
                <>
                  <MathTex tex={'E_{\\text{فوتون}} = \\frac{hc}{\\lambda}, \\qquad K_{\\max} = E_{\\text{فوتون}} - W_0'} block />
                  <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 text-violet-700 dark:text-violet-300">
                    <MathTex
                      tex={`E = \\frac{${HC_EV_NM.toFixed(0)}}{${photoLam}} = ${photo.photonEnergyEv.toFixed(2)}\\;\\text{eV}, \\quad \\lambda_0 = ${photo.cutoffWavelengthNm.toFixed(0)}\\;\\text{nm}`}
                      block
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 5 Curated Presets Strip */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
        <div className="text-xs sm:text-sm font-black text-slate-800 dark:text-white flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-violet-500" />
          <span>آزمایش‌های آماده اپتیک، موج و فوتوالکتریک:</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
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
                    ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/60 ring-2 ring-violet-500/20'
                    : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/60 hover:border-violet-400'
                }`}
              >
                <span className="text-[10px] font-bold text-violet-600 dark:text-violet-400">{pr.badge}</span>
                <span className="text-xs font-extrabold text-slate-900 dark:text-white leading-snug">{pr.shortTitle}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
