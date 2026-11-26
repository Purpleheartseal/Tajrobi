import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Gauge,
  Activity,
  Sparkles,
  Flame,
  ArrowDown,
  Waves,
  Sliders,
} from 'lucide-react';
import { MathTex } from './MathTex';

type MechMode = 'dynamics' | 'shm' | 'freefall';

interface PlanetOption {
  id: 'earth' | 'moon' | 'mars' | 'vacuum';
  nameFa: string;
  g: number;
  skyTop: string;
  skyBottom: string;
  ground: string;
}

const PLANETS: PlanetOption[] = [
  { id: 'earth', nameFa: 'زمین (9.8)', g: 9.8, skyTop: '#e0f2fe', skyBottom: '#fef3c7', ground: '#b45309' },
  { id: 'moon', nameFa: 'ماه (1.6)', g: 1.6, skyTop: '#1e293b', skyBottom: '#334155', ground: '#64748b' },
  { id: 'mars', nameFa: 'مریخ (3.7)', g: 3.7, skyTop: '#ffedd5', skyBottom: '#fed7aa', ground: '#c2410c' },
  { id: 'vacuum', nameFa: 'خلاء (0)', g: 0, skyTop: '#0f172a', skyBottom: '#1e1b4b', ground: '#475569' },
];

interface MechPreset {
  id: string;
  shortTitle: string;
  badge: string;
  mode: MechMode;
  description: string;
  apply: () => void;
}

interface DynState {
  t: number;
  x: number; // position along track/ramp [0..20] m
  v: number; // m/s
  a: number; // m/s^2
  fFriction: number; // signed friction force along track (N)
  isStatic: boolean;
  eThermal: number; // J
  history: { t: number; x: number; v: number; a: number }[];
}

interface ShmState {
  t: number;
  x: number; // m
  v: number; // m/s
  a: number; // m/s^2
  history: { t: number; x: number; v: number }[];
}

interface FallState {
  t: number;
  y: number; // altitude remaining [0..H] m
  v: number; // downward speed >= 0 m/s
  a: number; // downward accel m/s^2
  fDrag: number; // N
  landed: boolean;
  history: { t: number; v: number; y: number }[];
}

const TRACK_LEN = 20; // meters

function makeInitialDyn(x0 = 2): DynState {
  return {
    t: 0,
    x: x0,
    v: 0,
    a: 0,
    fFriction: 0,
    isStatic: true,
    eThermal: 0,
    history: [{ t: 0, x: x0, v: 0, a: 0 }],
  };
}

function makeInitialShm(amp: number, k: number, m: number): ShmState {
  const a0 = -(k * amp) / Math.max(0.1, m);
  return {
    t: 0,
    x: amp,
    v: 0,
    a: a0,
    history: [{ t: 0, x: amp, v: 0 }],
  };
}

function makeInitialFall(H: number, g: number): FallState {
  return {
    t: 0,
    y: H,
    v: 0,
    a: g,
    fDrag: 0,
    landed: false,
    history: [{ t: 0, v: 0, y: H }],
  };
}

export const MechanicsBench: React.FC = () => {
  const [mode, setMode] = useState<MechMode>('dynamics');
  const [running, setRunning] = useState(true);
  const [simSpeed, setSimSpeed] = useState<0.5 | 1 | 2>(1);
  const [activePresetId, setActivePresetId] = useState<string>('const-accel');

  // Mode 1: Dynamics, Friction & Ramp Energy
  const [dynMass, setDynMass] = useState(4);
  const [dynForce, setDynForce] = useState(20);
  const [muS, setMuS] = useState(0);
  const [muK, setMuK] = useState(0);
  const [planetId, setPlanetId] = useState<PlanetOption['id']>('earth');
  const [rampDeg, setRampDeg] = useState(0); // 0..35 deg
  const [dynX0, setDynX0] = useState(2);

  // Mode 2: SHM Spring-Mass
  const [shmMass, setShmMass] = useState(2);
  const [shmK, setShmK] = useState(50);
  const [shmAmp, setShmAmp] = useState(0.8);
  const [shmDamp, setShmDamp] = useState(0);

  // Mode 3: Free-fall with Air Drag
  const [fallMass, setFallMass] = useState(70);
  const [dragK, setDragK] = useState(0.28);
  const [dropH, setDropH] = useState(400);

  const planet = useMemo(() => PLANETS.find((p) => p.id === planetId) ?? PLANETS[0], [planetId]);

  const [dynView, setDynView] = useState<DynState>(() => makeInitialDyn(2));
  const [shmView, setShmView] = useState<ShmState>(() => makeInitialShm(0.8, 50, 2));
  const [fallView, setFallView] = useState<FallState>(() => makeInitialFall(400, 9.8));

  const dynRef = useRef<DynState>(dynView);
  const shmRef = useRef<ShmState>(shmView);
  const fallRef = useRef<FallState>(fallView);

  const [draggingBlock, setDraggingBlock] = useState(false);
  const dynSvgRef = useRef<SVGSVGElement | null>(null);

  // Latest params in ref for 60fps loop
  const paramsRef = useRef({
    mode,
    running,
    simSpeed,
    dynMass,
    dynForce,
    muS,
    muK,
    g: planet.g,
    rampDeg,
    shmMass,
    shmK,
    shmAmp,
    shmDamp,
    fallMass,
    dragK,
    dropH,
    draggingBlock,
  });

  useEffect(() => {
    paramsRef.current = {
      mode,
      running,
      simSpeed,
      dynMass,
      dynForce,
      muS,
      muK,
      g: planet.g,
      rampDeg,
      shmMass,
      shmK,
      shmAmp,
      shmDamp,
      fallMass,
      dragK,
      dropH,
      draggingBlock,
    };
  }, [
    mode,
    running,
    simSpeed,
    dynMass,
    dynForce,
    muS,
    muK,
    planet.g,
    rampDeg,
    shmMass,
    shmK,
    shmAmp,
    shmDamp,
    fallMass,
    dragK,
    dropH,
    draggingBlock,
  ]);

  const resetCurrentMode = useCallback(
    (override?: { mode?: MechMode; x0?: number; amp?: number; k?: number; m?: number; H?: number; g?: number }) => {
      const targetMode = override?.mode ?? mode;
      if (targetMode === 'dynamics') {
        const st = makeInitialDyn(override?.x0 ?? dynX0);
        dynRef.current = st;
        setDynView(st);
      } else if (targetMode === 'shm') {
        const st = makeInitialShm(override?.amp ?? shmAmp, override?.k ?? shmK, override?.m ?? shmMass);
        shmRef.current = st;
        setShmView(st);
      } else {
        const st = makeInitialFall(override?.H ?? dropH, override?.g ?? planet.g);
        fallRef.current = st;
        setFallView(st);
      }
    },
    [mode, dynX0, shmAmp, shmK, shmMass, dropH, planet.g]
  );

  // 60fps real-time physics integration loop
  useEffect(() => {
    let rafId = 0;
    let lastTs = typeof performance !== 'undefined' ? performance.now() : 0;

    const tick = (now: number) => {
      const rawDt = Math.min(0.04, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const p = paramsRef.current;

      if (p.running && !p.draggingBlock) {
        const dtTotal = rawDt * p.simSpeed;

        if (p.mode === 'dynamics') {
          const st = { ...dynRef.current };
          const sub = 6;
          const dt = dtTotal / sub;
          const theta = (p.rampDeg * Math.PI) / 180;
          const N = p.dynMass * p.g * Math.cos(theta);
          const fgPar = -p.dynMass * p.g * Math.sin(theta);
          const fDrive = p.dynForce + fgPar;
          const fsMax = p.muS * N;
          const fkMag = Math.min(p.muK, p.muS) * N;

          for (let s = 0; s < sub; s++) {
            const atRest = Math.abs(st.v) < 1e-3;
            if (atRest && Math.abs(fDrive) <= fsMax + 1e-6) {
              st.v = 0;
              st.a = 0;
              st.fFriction = -fDrive;
              st.isStatic = true;
            } else {
              st.isStatic = false;
              const dir = Math.abs(st.v) > 1e-3 ? Math.sign(st.v) : Math.sign(fDrive);
              const fFric = -dir * fkMag;
              const fNet = fDrive + fFric;
              const acc = fNet / Math.max(0.1, p.dynMass);
              const vNext = st.v + acc * dt;
              // Clean zero-crossing check so friction stops cleanly without sign oscillation
              if (st.v !== 0 && Math.sign(vNext) !== Math.sign(st.v) && Math.abs(fDrive) <= fsMax) {
                st.v = 0;
                st.a = 0;
                st.fFriction = -fDrive;
                st.isStatic = true;
              } else {
                const dx = st.v * dt + 0.5 * acc * dt * dt;
                st.eThermal += Math.abs(fFric * dx);
                st.v = vNext;
                st.a = acc;
                st.fFriction = fFric;
                st.x += dx;
              }
            }

            // Track ends with clean stop
            if (st.x <= 0) {
              st.x = 0;
              if (st.v < 0) {
                st.v = 0;
                if (fDrive < 0) st.a = 0;
              }
            } else if (st.x >= TRACK_LEN) {
              st.x = TRACK_LEN;
              if (st.v > 0) {
                st.v = 0;
                if (fDrive > 0) st.a = 0;
              }
            }
            st.t += dt;
          }

          const lastH = st.history[st.history.length - 1];
          if (!lastH || st.t - lastH.t >= 0.04) {
            const nextHist = [...st.history, { t: st.t, x: st.x, v: st.v, a: st.a }];
            st.history = nextHist.length > 160 ? nextHist.slice(nextHist.length - 160) : nextHist;
          }
          dynRef.current = st;
          setDynView(st);
        } else if (p.mode === 'shm') {
          const st = { ...shmRef.current };
          const sub = 6;
          const dt = dtTotal / sub;
          const m = Math.max(0.1, p.shmMass);
          const k = p.shmK;
          const b = p.shmDamp;
          const accelOf = (x: number, v: number) => (-k * x - b * v) / m;

          for (let s = 0; s < sub; s++) {
            const k1x = st.v;
            const k1v = accelOf(st.x, st.v);
            const k2x = st.v + 0.5 * dt * k1v;
            const k2v = accelOf(st.x + 0.5 * dt * k1x, k2x);
            const k3x = st.v + 0.5 * dt * k2v;
            const k3v = accelOf(st.x + 0.5 * dt * k2x, k3x);
            const k4x = st.v + dt * k3v;
            const k4v = accelOf(st.x + dt * k3x, k4x);

            st.x += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
            st.v += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
            st.a = accelOf(st.x, st.v);
            st.t += dt;
          }
          const lastH = st.history[st.history.length - 1];
          if (!lastH || st.t - lastH.t >= 0.035) {
            const nextHist = [...st.history, { t: st.t, x: st.x, v: st.v }];
            st.history = nextHist.length > 160 ? nextHist.slice(nextHist.length - 160) : nextHist;
          }
          shmRef.current = st;
          setShmView(st);
        } else {
          // Free-fall with quadratic air drag
          const st = { ...fallRef.current };
          if (!st.landed) {
            const sub = 6;
            const dt = dtTotal / sub;
            const m = Math.max(0.1, p.fallMass);
            const kd = Math.max(0, p.dragK);
            const g = p.g;
            const accelOf = (v: number) => g - (kd * v * Math.abs(v)) / m;

            for (let s = 0; s < sub; s++) {
              const k1v = accelOf(st.v);
              const k2v = accelOf(st.v + 0.5 * dt * k1v);
              const k3v = accelOf(st.v + 0.5 * dt * k2v);
              const k4v = accelOf(st.v + dt * k3v);
              const vNext = Math.max(0, st.v + (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v));
              const dy = 0.5 * (st.v + vNext) * dt;
              st.v = vNext;
              st.y -= dy;
              st.fDrag = kd * st.v * st.v;
              st.a = accelOf(st.v);
              st.t += dt;
              if (st.y <= 0) {
                st.y = 0;
                st.landed = true;
                break;
              }
            }
            const lastH = st.history[st.history.length - 1];
            if (!lastH || st.t - lastH.t >= 0.05 || st.landed) {
              const nextHist = [...st.history, { t: st.t, v: st.v, y: st.y }];
              st.history = nextHist.length > 160 ? nextHist.slice(nextHist.length - 160) : nextHist;
            }
            fallRef.current = st;
            setFallView(st);
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // 5 Curated Presets
  const presets: MechPreset[] = useMemo(
    () => [
      {
        id: 'const-accel',
        shortTitle: 'شتاب ثابت',
        badge: 'دوازدهم فصل ۱ و ۲',
        mode: 'dynamics',
        description:
          'جسم ۴ کیلوگرمی روی سطح بدون اصطکاک با نیروی ثابت ۲۰ نیوتن شتاب ثابت ۵ m/s² می‌گیرد و نمودار سرعت-زمان خطی و مکان-زمان سهمی رسم می‌شود.',
        apply: () => {
          setMode('dynamics');
          setDynMass(4);
          setDynForce(20);
          setMuS(0);
          setMuK(0);
          setPlanetId('earth');
          setRampDeg(0);
          setDynX0(1);
          resetCurrentMode({ mode: 'dynamics', x0: 1 });
          setRunning(true);
        },
      },
      {
        id: 'friction-threshold',
        shortTitle: 'آستانه اصطکاک ایستایی/جنبشی',
        badge: 'دوازدهم فصل ۲',
        mode: 'dynamics',
        description:
          'آستانه لغزش جسم ۵ کیلوگرمی با μs=0.5 برابر ۲۴.۵ نیوتن است! نیرو روی ۲۴ نیوتن تنظیم شده و جسم ساکن است؛ اسلایدر نیرو را اندکی بالای ۲۵ نیوتن ببرید تا ناگهان بلغزد و با μk=0.35 شتاب بگیرد!',
        apply: () => {
          setMode('dynamics');
          setDynMass(5);
          setDynForce(24);
          setMuS(0.5);
          setMuK(0.35);
          setPlanetId('earth');
          setRampDeg(0);
          setDynX0(2);
          resetCurrentMode({ mode: 'dynamics', x0: 2 });
          setRunning(true);
        },
      },
      {
        id: 'shm-spring',
        shortTitle: 'نوسانگر هماهنگ ساده فنر',
        badge: 'دوازدهم فصل ۳',
        mode: 'shm',
        description:
          'دستگاه جرم-فنر ایده‌آل بدون میرایی با جرم ۲ کیلوگرم و ثابت فنر ۵۰ نیوتن بر متر. تبدیل پیوسته انرژی پتانسیل کشسانی و جنبشی را با دوره تناوب دقیق T = 2π√(m/k) مشاهده کنید.',
        apply: () => {
          setMode('shm');
          setShmMass(2);
          setShmK(50);
          setShmAmp(0.8);
          setShmDamp(0);
          resetCurrentMode({ mode: 'shm', amp: 0.8, k: 50, m: 2 });
          setRunning(true);
        },
      },
      {
        id: 'terminal-vel',
        shortTitle: 'سقوط آزاد با مقاومت هوا و سرعت حدی',
        badge: 'دوازدهم فصل ۲',
        mode: 'freefall',
        description:
          'چترباز ۷۰ کیلوگرمی از ارتفاع ۴۰۰ متر سقوط می‌کند. با افزایش سرعت، مقاومت هوا (kd·v²) رشد کرده تا با وزن mg برابر شود و سرعت به مقدار مجانبی سرعت حدی vT نزدیک گردد!',
        apply: () => {
          setMode('freefall');
          setFallMass(70);
          setDragK(0.28);
          setDropH(400);
          setPlanetId('earth');
          resetCurrentMode({ mode: 'freefall', H: 400, g: 9.8 });
          setRunning(true);
        },
      },
      {
        id: 'ramp-energy',
        shortTitle: 'پایستگی انرژی مکانیکی روی پیست',
        badge: 'دهم فصل ۳',
        mode: 'dynamics',
        description:
          'جسم ۲ کیلوگرمی از بالای پیست شیب‌دار ۲۵ درجه بدون اصطکاک و بدون نیروی هل‌دهنده رها می‌شود. ببینید چگونه انرژی پتانسیل گرانشی دقیقاً به انرژی جنبشی تبدیل شده و انرژی مکانیکی ثابت می‌ماند!',
        apply: () => {
          setMode('dynamics');
          setDynMass(2);
          setDynForce(0);
          setMuS(0);
          setMuK(0);
          setPlanetId('earth');
          setRampDeg(25);
          setDynX0(17);
          resetCurrentMode({ mode: 'dynamics', x0: 17 });
          setRunning(true);
        },
      },
    ],
    [resetCurrentMode]
  );

  const handleSelectPreset = (p: MechPreset) => {
    setActivePresetId(p.id);
    p.apply();
  };

  // Derived Dynamics telemetry
  const thetaRad = (rampDeg * Math.PI) / 180;
  const dynNormal = dynMass * planet.g * Math.cos(thetaRad);
  const dynWeight = dynMass * planet.g;
  const dynFsMax = muS * dynNormal;
  const dynHeight = dynView.x * Math.sin(thetaRad);
  const dynK = 0.5 * dynMass * dynView.v * dynView.v;
  const dynUg = dynMass * planet.g * dynHeight;
  const dynEmech = dynK + dynUg;
  const dynETotalScale = Math.max(100, dynEmech + dynView.eThermal, dynMass * Math.max(1, planet.g) * (TRACK_LEN * Math.sin(thetaRad) + 2));

  // Derived SHM telemetry
  const shmOmega = Math.sqrt(shmK / Math.max(0.1, shmMass));
  const shmPeriod = (2 * Math.PI) / Math.max(1e-6, shmOmega);
  const shmK_E = 0.5 * shmMass * shmView.v * shmView.v;
  const shmU_E = 0.5 * shmK * shmView.x * shmView.x;
  const shmE_init = 0.5 * shmK * shmAmp * shmAmp;
  const shmE_cur = shmK_E + shmU_E;

  // Derived Free-fall telemetry
  const fallWeight = fallMass * planet.g;
  const fallVt = dragK > 1e-4 && planet.g > 0 ? Math.sqrt(fallWeight / dragK) : null;

  // Pointer drag on dynamics track to reposition block directly
  const handleDynPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingBlock || !dynSvgRef.current) return;
    const rect = dynSvgRef.current.getBoundingClientRect();
    const svgX = ((e.clientX - rect.left) / rect.width) * 740;
    const trackStartX = 76;
    const trackEndX = 664;
    const frac = Math.max(0, Math.min(1, (svgX - trackStartX) / (trackEndX - trackStartX)));
    const newX = frac * TRACK_LEN;
    const st = makeInitialDyn(newX);
    dynRef.current = st;
    setDynView(st);
    setDynX0(Number(newX.toFixed(1)));
  };

  // Render helper for Dynamics ramp geometry
  const dynTrackGeom = useMemo(() => {
    const x0 = 76;
    const y0 = 264;
    const lenPx = 588;
    const x1 = x0 + lenPx * Math.cos(thetaRad);
    const y1 = y0 - lenPx * Math.sin(thetaRad);
    const frac = dynView.x / TRACK_LEN;
    const bx = x0 + frac * (x1 - x0);
    const by = y0 + frac * (y1 - y0);
    return { x0, y0, x1, y1, bx, by, lenPx };
  }, [thetaRad, dynView.x]);

  // Helper to build polyline points safely
  const buildPolyline = (
    vals: number[],
    xStart: number,
    width: number,
    yMid: number,
    yHalfSpan: number,
    maxAbs: number
  ) => {
    if (vals.length < 2) return '';
    const safeMax = Math.max(1e-4, maxAbs);
    return vals
      .map((val, idx) => {
        const px = xStart + (idx / (vals.length - 1)) * width;
        const py = yMid - Math.max(-1, Math.min(1, val / safeMax)) * yHalfSpan;
        return `${px.toFixed(1)},${py.toFixed(1)}`;
      })
      .join(' ');
  };

  // Dynamics triple-trace chart points
  const dynChart = useMemo(() => {
    const h = dynView.history;
    const maxV = Math.max(5, ...h.map((s) => Math.abs(s.v))) * 1.15;
    const maxA = Math.max(5, ...h.map((s) => Math.abs(s.a))) * 1.15;
    const xPts = h
      .map((s, idx) => {
        const px = 34 + (idx / Math.max(1, h.length - 1)) * 310;
        const py = 114 - (s.x / TRACK_LEN) * 96;
        return `${px.toFixed(1)},${py.toFixed(1)}`;
      })
      .join(' ');
    const vPts = buildPolyline(h.map((s) => s.v), 34, 310, 66, 46, maxV);
    const aPts = buildPolyline(h.map((s) => s.a), 34, 310, 66, 46, maxA);
    return { xPts, vPts, aPts, maxV, maxA };
  }, [dynView.history]);

  // SHM oscilloscope points
  const shmChart = useMemo(() => {
    const h = shmView.history;
    const maxX = Math.max(0.2, shmAmp * 1.15);
    const maxV = Math.max(0.5, shmAmp * shmOmega * 1.15);
    return {
      xPts: buildPolyline(h.map((s) => s.x), 34, 310, 66, 46, maxX),
      vPts: buildPolyline(h.map((s) => s.v), 34, 310, 66, 46, maxV),
      maxX,
      maxV,
    };
  }, [shmView.history, shmAmp, shmOmega]);

  // Free-fall v(t) chart points
  const fallChart = useMemo(() => {
    const h = fallView.history;
    const maxV = Math.max(20, fallVt ? fallVt * 1.25 : 60, ...h.map((s) => s.v) ) * 1.05;
    const pts = h
      .map((s, idx) => {
        const px = 38 + (idx / Math.max(1, h.length - 1)) * 304;
        const py = 114 - (s.v / maxV) * 96;
        return `${px.toFixed(1)},${py.toFixed(1)}`;
      })
      .join(' ');
    const vtY = fallVt !== null ? 114 - (fallVt / maxV) * 96 : null;
    return { pts, maxV, vtY };
  }, [fallView.history, fallVt]);

  // SHM spring path helper
  const shmSpringPath = useMemo(() => {
    const wallX = 72;
    const eqX = 370;
    const scalePx = 155; // px per meter
    const blockCenterX = Math.max(150, Math.min(610, eqX + shmView.x * scalePx));
    const endX = blockCenterX - 34;
    const coils = 14;
    const usable = Math.max(36, endX - wallX - 24);
    const step = usable / coils;
    let d = `M ${wallX} 160 L ${wallX + 12} 160`;
    for (let i = 0; i < coils; i++) {
      const cx = wallX + 12 + (i + 0.5) * step;
      const ex = wallX + 12 + (i + 1) * step;
      const ampY = i % 2 === 0 ? 136 : 184;
      d += ` L ${cx.toFixed(1)} ${ampY} L ${ex.toFixed(1)} 160`;
    }
    d += ` L ${endX.toFixed(1)} 160`;
    return { d, blockCenterX, eqX, scalePx };
  }, [shmView.x]);

  const activePreset = presets.find((p) => p.id === activePresetId);

  return (
    <div className="space-y-4 pb-10">
      {/* Top Studio Header Bar */}
      <div className="rounded-3xl border border-amber-200/80 dark:border-slate-700/80 bg-gradient-to-l from-amber-50/90 via-white to-sky-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/60 p-4 sm:p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-sky-500 via-indigo-500 to-violet-600 text-white flex items-center justify-center shadow-md">
              <Gauge className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                  میز مکانیک، نیرو، نوسان و انرژی
                </h2>
                <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-sky-100 dark:bg-sky-950/80 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                  فیزیک دهم فصل ۳ + دوازدهم ۱ تا ۳
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                شبیه‌ساز زنده ۶۰ فریم بر ثانیه با بردارهای نیرو، نمودارهای هم‌زمان حرکت، نوسانگر فنری و مقاومت هوا
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold text-white shadow-sm cursor-pointer transition-all ${
                running ? 'bg-teal-600 hover:bg-teal-700' : 'bg-amber-600 hover:bg-amber-700'
              }`}
            >
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {running ? 'در حال اجرا' : 'متوقف‌شده'}
            </button>

            <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-0.5 text-[11px] font-bold" dir="ltr">
              {([0.5, 1, 2] as const).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSimSpeed(sp)}
                  className={`px-2 py-1 rounded-lg cursor-pointer transition-colors ${
                    simSpeed === sp
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {sp}x
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => resetCurrentMode()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-rose-400 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              شروع مجدد
            </button>
          </div>
        </div>

        {/* 3 Mode Switcher Tabs */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(
            [
              { id: 'dynamics', label: '۱. دینامیک، اصطکاک و انرژی', sub: 'نیرو، سطح شیب‌دار، اصطکاک و کار-انرژی', icon: Flame },
              { id: 'shm', label: '۲. نوسانگر هماهنگ ساده (SHM)', sub: 'جرم-فنر، بسامد زاویه‌ای و انرژی کشسانی', icon: Waves },
              { id: 'freefall', label: '۳. سقوط آزاد و سرعت حدی', sub: 'مقاومت هوا، وزن و مجانب سرعت حدی', icon: ArrowDown },
            ] as const
          ).map((m) => {
            const Icon = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMode(m.id);
                  resetCurrentMode({ mode: m.id });
                }}
                className={`text-right p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
                  active
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                    : 'border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/70 text-slate-800 dark:text-slate-200 hover:border-indigo-400'
                }`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${active ? 'bg-white/20' : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-black truncate">{m.label}</div>
                  <div className={`text-[10.5px] truncate ${active ? 'text-indigo-100' : 'text-slate-500 dark:text-slate-400'}`}>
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
        {/* Interactive Canvas + Energy Stack (8 cols) */}
        <div className="xl:col-span-8 space-y-4">
          <div className="rounded-3xl border-2 border-amber-200/90 dark:border-slate-700 bg-[#fbf8f1] dark:bg-[#0b1220] overflow-hidden shadow-md">
            {/* Live Telemetry Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-amber-200/70 dark:border-slate-800 bg-amber-50/70 dark:bg-slate-900/80 text-xs font-bold">
              {mode === 'dynamics' && (
                <>
                  <div className="flex flex-wrap items-center gap-3" dir="ltr">
                    <span className="font-mono text-indigo-700 dark:text-indigo-300">t = {dynView.t.toFixed(2)} s</span>
                    <span className="font-mono text-emerald-700 dark:text-emerald-300">x = {dynView.x.toFixed(2)} m</span>
                    <span className="font-mono text-cyan-700 dark:text-cyan-300">v = {dynView.v.toFixed(2)} m/s</span>
                    <span className="font-mono text-amber-700 dark:text-amber-300">a = {dynView.a.toFixed(2)} m/s²</span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                      dynView.isStatic
                        ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                        : 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                    }`}
                  >
                    {dynView.isStatic ? 'اصطکاک ایستایی (ساکن)' : 'در حال حرکت (جنبشی)'}
                  </span>
                </>
              )}
              {mode === 'shm' && (
                <>
                  <div className="flex flex-wrap items-center gap-3" dir="ltr">
                    <span className="font-mono text-indigo-700 dark:text-indigo-300">t = {shmView.t.toFixed(2)} s</span>
                    <span className="font-mono text-emerald-700 dark:text-emerald-300">x = {shmView.x.toFixed(3)} m</span>
                    <span className="font-mono text-cyan-700 dark:text-cyan-300">v = {shmView.v.toFixed(2)} m/s</span>
                    <span className="font-mono text-amber-700 dark:text-amber-300">T = {shmPeriod.toFixed(2)} s</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-violet-100 dark:bg-violet-950/70 text-violet-800 dark:text-violet-300" dir="ltr">
                    ω = {shmOmega.toFixed(2)} rad/s
                  </span>
                </>
              )}
              {mode === 'freefall' && (
                <>
                  <div className="flex flex-wrap items-center gap-3" dir="ltr">
                    <span className="font-mono text-indigo-700 dark:text-indigo-300">t = {fallView.t.toFixed(2)} s</span>
                    <span className="font-mono text-emerald-700 dark:text-emerald-300">h = {fallView.y.toFixed(1)} m</span>
                    <span className="font-mono text-cyan-700 dark:text-cyan-300">v = {fallView.v.toFixed(1)} m/s</span>
                    <span className="font-mono text-amber-700 dark:text-amber-300">a = {fallView.a.toFixed(2)} m/s²</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300" dir="ltr">
                    {fallVt !== null ? `vT = ${fallVt.toFixed(1)} m/s` : 'سقوط در خلاء (بدون حد)'}
                  </span>
                </>
              )}
            </div>

            {/* Interactive SVG Viewport */}
            <div dir="ltr" className="w-full overflow-x-auto select-none touch-none">
              {mode === 'dynamics' && (
                <svg
                  ref={dynSvgRef}
                  viewBox="0 0 740 330"
                  className="w-full h-auto min-w-[580px] block"
                  onPointerMove={handleDynPointerMove}
                  onPointerUp={() => setDraggingBlock(false)}
                  onPointerLeave={() => setDraggingBlock(false)}
                >
                  <defs>
                    <pattern id="mechGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" strokeWidth="0.6" className="text-amber-900/10 dark:text-sky-400/10" />
                    </pattern>
                    <marker id="arrEmerald" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
                    </marker>
                    <marker id="arrRose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e" />
                    </marker>
                    <marker id="arrCyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#06b6d4" />
                    </marker>
                    <marker id="arrAmber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
                    </marker>
                  </defs>

                  <rect x="0" y="0" width="740" height="330" fill="url(#mechGrid)" />

                  {/* Ground Base */}
                  <line x1="36" y1={dynTrackGeom.y0} x2="704" y2={dynTrackGeom.y0} stroke="#64748b" strokeWidth="2.5" strokeDasharray="6 4" opacity="0.55" />

                  {/* Ramp Wedge & Surface */}
                  {rampDeg > 0 && (
                    <polygon
                      points={`${dynTrackGeom.x0},${dynTrackGeom.y0} ${dynTrackGeom.x1},${dynTrackGeom.y1} ${dynTrackGeom.x1},${dynTrackGeom.y0}`}
                      fill="rgba(217, 119, 6, 0.14)"
                      stroke="#d97706"
                      strokeWidth="2"
                    />
                  )}
                  <line
                    x1={dynTrackGeom.x0}
                    y1={dynTrackGeom.y0}
                    x2={dynTrackGeom.x1}
                    y2={dynTrackGeom.y1}
                    stroke={muS > 0 ? '#92400e' : '#0284c7'}
                    strokeWidth="6"
                    strokeLinecap="round"
                  />

                  {/* Meter Ticks along Track */}
                  {[0, 5, 10, 15, 20].map((mTick) => {
                    const f = mTick / TRACK_LEN;
                    const tx = dynTrackGeom.x0 + f * (dynTrackGeom.x1 - dynTrackGeom.x0);
                    const ty = dynTrackGeom.y0 + f * (dynTrackGeom.y1 - dynTrackGeom.y0);
                    return (
                      <g key={mTick}>
                        <circle cx={tx} cy={ty} r="3" fill="#475569" />
                        <text x={tx} y={ty + 18} textAnchor="middle" fontSize="10" fontWeight="700" className="fill-slate-600 dark:fill-slate-400" fontFamily="monospace">
                          {mTick}m
                        </text>
                      </g>
                    );
                  })}

                  {/* Elevation height dashed indicator when ramp > 0 */}
                  {rampDeg > 0 && dynHeight > 0.05 && (
                    <g>
                      <line
                        x1={dynTrackGeom.bx}
                        y1={dynTrackGeom.by}
                        x2={dynTrackGeom.bx}
                        y2={dynTrackGeom.y0}
                        stroke="#8b5cf6"
                        strokeWidth="1.8"
                        strokeDasharray="4 3"
                      />
                      <text
                        x={dynTrackGeom.bx + 8}
                        y={(dynTrackGeom.by + dynTrackGeom.y0) / 2}
                        fontSize="10.5"
                        fontWeight="800"
                        fill="#7c3aed"
                        fontFamily="monospace"
                      >
                        h={dynHeight.toFixed(1)}m
                      </text>
                    </g>
                  )}

                  {/* Draggable Block + Force Vectors */}
                  {(() => {
                    const nx = -Math.sin(thetaRad);
                    const ny = -Math.cos(thetaRad);
                    const tx = Math.cos(thetaRad);
                    const ty = -Math.sin(thetaRad);
                    const cx = dynTrackGeom.bx + nx * 24;
                    const cy = dynTrackGeom.by + ny * 24;
                    const vecScale = 0.85;
                    const clampVec = (f: number) => Math.sign(f) * Math.min(110, Math.max(22, Math.abs(f) * vecScale));

                    return (
                      <g>
                        {/* Block body (rotated along ramp) */}
                        <g
                          transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${-rampDeg})`}
                          onPointerDown={(e) => {
                            e.stopPropagation();
                            setDraggingBlock(true);
                          }}
                          className="cursor-grab active:cursor-grabbing"
                        >
                          <rect
                            x="-30"
                            y="-22"
                            width="60"
                            height="44"
                            rx="8"
                            fill="#334155"
                            stroke="#0f172a"
                            strokeWidth="2.5"
                          />
                          <rect x="-24" y="-16" width="48" height="32" rx="4" fill="#4f46e5" opacity="0.85" />
                          <text x="0" y="4" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fff" fontFamily="monospace">
                            {dynMass.toFixed(1)}kg
                          </text>
                        </g>

                        {/* Gravity mg vector (always straight down) */}
                        {dynWeight > 0.5 && (
                          <g>
                            <line
                              x1={cx}
                              y1={cy}
                              x2={cx}
                              y2={cy + clampVec(dynWeight)}
                              stroke="#f59e0b"
                              strokeWidth="3.2"
                              markerEnd="url(#arrAmber)"
                            />
                            <text x={cx + 8} y={cy + clampVec(dynWeight) - 2} fontSize="10.5" fontWeight="800" fill="#d97706" fontFamily="monospace">
                              mg={dynWeight.toFixed(1)}N
                            </text>
                          </g>
                        )}

                        {/* Normal N vector (perpendicular to surface) */}
                        {dynNormal > 0.5 && (
                          <g>
                            <line
                              x1={cx}
                              y1={cy}
                              x2={cx + nx * clampVec(dynNormal)}
                              y2={cy + ny * clampVec(dynNormal)}
                              stroke="#06b6d4"
                              strokeWidth="3.2"
                              markerEnd="url(#arrCyan)"
                            />
                            <text
                              x={cx + nx * clampVec(dynNormal) + 8}
                              y={cy + ny * clampVec(dynNormal) + 4}
                              fontSize="10.5"
                              fontWeight="800"
                              fill="#0891b2"
                              fontFamily="monospace"
                            >
                              N={dynNormal.toFixed(1)}N
                            </text>
                          </g>
                        )}

                        {/* Applied Force F vector (along surface) */}
                        {Math.abs(dynForce) > 0.5 && (
                          <g>
                            <line
                              x1={cx}
                              y1={cy}
                              x2={cx + tx * clampVec(dynForce)}
                              y2={cy + ty * clampVec(dynForce)}
                              stroke="#10b981"
                              strokeWidth="3.6"
                              markerEnd="url(#arrEmerald)"
                            />
                            <text
                              x={cx + tx * clampVec(dynForce)}
                              y={cy + ty * clampVec(dynForce) - 10}
                              textAnchor="middle"
                              fontSize="11"
                              fontWeight="900"
                              fill="#059669"
                              fontFamily="monospace"
                            >
                              F={dynForce.toFixed(0)}N
                            </text>
                          </g>
                        )}

                        {/* Friction f vector (along surface, near contact face) */}
                        {Math.abs(dynView.fFriction) > 0.4 && (
                          <g>
                            <line
                              x1={dynTrackGeom.bx}
                              y1={dynTrackGeom.by - 4}
                              x2={dynTrackGeom.bx + tx * clampVec(dynView.fFriction)}
                              y2={dynTrackGeom.by - 4 + ty * clampVec(dynView.fFriction)}
                              stroke="#f43f5e"
                              strokeWidth="3.2"
                              markerEnd="url(#arrRose)"
                            />
                            <text
                              x={dynTrackGeom.bx + tx * clampVec(dynView.fFriction)}
                              y={dynTrackGeom.by + 16 + ty * clampVec(dynView.fFriction)}
                              textAnchor="middle"
                              fontSize="10.5"
                              fontWeight="800"
                              fill="#e11d48"
                              fontFamily="monospace"
                            >
                              f={Math.abs(dynView.fFriction).toFixed(1)}N
                            </text>
                          </g>
                        )}
                      </g>
                    );
                  })()}

                  {/* Interactive hint badge */}
                  <rect x="18" y="14" width="215" height="24" rx="12" fill="rgba(15,23,42,0.82)" />
                  <text x="125" y="30" textAnchor="middle" fontSize="10" fontWeight="700" fill="#f8fafc">
                    Drag block to change x0 &amp; height h
                  </text>
                </svg>
              )}

              {mode === 'shm' && (
                <svg viewBox="0 0 740 310" className="w-full h-auto min-w-[580px] block">
                  <defs>
                    <pattern id="shmGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" strokeWidth="0.6" className="text-amber-900/10 dark:text-sky-400/10" />
                    </pattern>
                    <marker id="shmArrF" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e" />
                    </marker>
                    <marker id="shmArrV" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#06b6d4" />
                    </marker>
                  </defs>
                  <rect x="0" y="0" width="740" height="310" fill="url(#shmGrid)" />

                  {/* Fixed Left Wall */}
                  <rect x="44" y="76" width="28" height="150" rx="4" fill="#334155" stroke="#0f172a" strokeWidth="2" />
                  {[88, 108, 128, 148, 168, 188, 208].map((wy) => (
                    <line key={wy} x1="46" y1={wy} x2="68" y2={wy - 10} stroke="#64748b" strokeWidth="2" />
                  ))}

                  {/* Frictionless rail */}
                  <line x1="72" y1="204" x2="690" y2="204" stroke="#0284c7" strokeWidth="5" strokeLinecap="round" />

                  {/* Equilibrium x=0 and +-A lines */}
                  <line x1={shmSpringPath.eqX} y1="64" x2={shmSpringPath.eqX} y2="240" stroke="#6366f1" strokeWidth="1.8" strokeDasharray="5 4" />
                  <text x={shmSpringPath.eqX} y="56" textAnchor="middle" fontSize="11" fontWeight="900" fill="#4f46e5" fontFamily="monospace">
                    x = 0
                  </text>

                  {[-1, 1].map((sgn) => {
                    const px = shmSpringPath.eqX + sgn * shmAmp * shmSpringPath.scalePx;
                    if (px < 100 || px > 685) return null;
                    return (
                      <g key={sgn}>
                        <line x1={px} y1="82" x2={px} y2="226" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="3 4" />
                        <text x={px} y="246" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#d97706" fontFamily="monospace">
                          {sgn > 0 ? `+A (${shmAmp.toFixed(1)}m)` : `-A (-${shmAmp.toFixed(1)}m)`}
                        </text>
                      </g>
                    );
                  })}

                  {/* Animated Helical Spring */}
                  <path d={shmSpringPath.d} fill="none" stroke="#d97706" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />

                  {/* Oscillating Mass Block */}
                  <g transform={`translate(${shmSpringPath.blockCenterX.toFixed(1)}, 160)`}>
                    <rect x="-34" y="-34" width="68" height="68" rx="10" fill="#4f46e5" stroke="#1e1b4b" strokeWidth="2.5" />
                    <text x="0" y="-4" textAnchor="middle" fontSize="13" fontWeight="900" fill="#ffffff" fontFamily="monospace">
                      {shmMass.toFixed(1)}kg
                    </text>
                    <text x="0" y="14" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#e0e7ff" fontFamily="monospace">
                      k={shmK}N/m
                    </text>
                  </g>

                  {/* Restoring Force Arrow F = -kx */}
                  {Math.abs(shmView.x) > 0.03 && (
                    <g>
                      <line
                        x1={shmSpringPath.blockCenterX}
                        y1="112"
                        x2={shmSpringPath.blockCenterX - Math.sign(shmView.x) * Math.min(110, 22 + Math.abs(shmK * shmView.x) * 1.1)}
                        y2="112"
                        stroke="#f43f5e"
                        strokeWidth="3.2"
                        markerEnd="url(#shmArrF)"
                      />
                      <text x={shmSpringPath.blockCenterX} y="98" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#e11d48" fontFamily="monospace">
                        Fs = {(-shmK * shmView.x).toFixed(1)} N
                      </text>
                    </g>
                  )}

                  {/* Velocity Arrow */}
                  {Math.abs(shmView.v) > 0.08 && (
                    <g>
                      <line
                        x1={shmSpringPath.blockCenterX}
                        y1="268"
                        x2={shmSpringPath.blockCenterX + Math.sign(shmView.v) * Math.min(100, 20 + Math.abs(shmView.v) * 16)}
                        y2="268"
                        stroke="#06b6d4"
                        strokeWidth="3.2"
                        markerEnd="url(#shmArrV)"
                      />
                      <text x={shmSpringPath.blockCenterX} y="286" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0891b2" fontFamily="monospace">
                        v = {shmView.v.toFixed(2)} m/s
                      </text>
                    </g>
                  )}
                </svg>
              )}

              {mode === 'freefall' && (
                <svg viewBox="0 0 740 340" className="w-full h-auto min-w-[580px] block">
                  <defs>
                    <linearGradient id="skyShaftGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={planet.skyTop} />
                      <stop offset="100%" stopColor={planet.skyBottom} />
                    </linearGradient>
                    <marker id="ffArrG" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
                    </marker>
                    <marker id="ffArrD" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0ea5e9" />
                    </marker>
                  </defs>

                  <rect x="0" y="0" width="740" height="340" fill="url(#skyShaftGrad)" opacity="0.65" />

                  {/* Altitude ruler on left */}
                  <line x1="88" y1="30" x2="88" y2="296" stroke="#334155" strokeWidth="2.2" />
                  {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                    const py = 296 - frac * 260;
                    const alt = frac * dropH;
                    return (
                      <g key={frac}>
                        <line x1="80" y1={py} x2="96" y2={py} stroke="#334155" strokeWidth="2" />
                        <line x1="96" y1={py} x2="680" y2={py} stroke="#64748b" strokeWidth="0.8" strokeDasharray="4 4" opacity="0.35" />
                        <text x="74" y={py + 4} textAnchor="end" fontSize="10" fontWeight="800" fill="#334155" fontFamily="monospace">
                          {alt.toFixed(0)}m
                        </text>
                      </g>
                    );
                  })}

                  {/* Ground layer */}
                  <rect x="0" y="296" width="740" height="44" fill={planet.ground} opacity="0.85" />

                  {/* Falling object & live force vectors */}
                  {(() => {
                    const objY = 296 - (fallView.y / Math.max(1, dropH)) * 250 - 16;
                    const objX = 365;
                    const maxArrow = 92;
                    const refF = Math.max(10, fallWeight);
                    const wLen = fallWeight > 0.5 ? Math.min(maxArrow, 24 + (fallWeight / refF) * 62) : 0;
                    const dLen = fallView.fDrag > 0.5 ? Math.min(maxArrow, 18 + (fallView.fDrag / refF) * 68) : 0;
                    const nearTerminal = fallVt !== null && fallView.v > 0.94 * fallVt;

                    return (
                      <g>
                        {/* Wind streaks when moving fast in air */}
                        {dragK > 0 && fallView.v > 3 && !fallView.landed && (
                          <g opacity={Math.min(0.85, fallView.v / 50)}>
                            {[-42, -22, 24, 44].map((dx, i) => (
                              <line
                                key={dx}
                                x1={objX + dx}
                                y1={objY - 30 - ((fallView.t * 140 + i * 25) % 45)}
                                x2={objX + dx}
                                y2={objY - 8 - ((fallView.t * 140 + i * 25) % 45)}
                                stroke="#0284c7"
                                strokeWidth="2"
                                strokeLinecap="round"
                              />
                            ))}
                          </g>
                        )}

                        {/* Parachute canopy when kd >= 0.2 */}
                        {dragK >= 0.2 && (
                          <g>
                            <path
                              d={`M ${objX - 38} ${objY - 34} Q ${objX} ${objY - 72} ${objX + 38} ${objY - 34} Z`}
                              fill="#ef4444"
                              stroke="#991b1b"
                              strokeWidth="2"
                              opacity="0.9"
                            />
                            <line x1={objX - 34} y1={objY - 34} x2={objX - 8} y2={objY - 12} stroke="#475569" strokeWidth="1.4" />
                            <line x1={objX + 34} y1={objY - 34} x2={objX + 8} y2={objY - 12} stroke="#475569" strokeWidth="1.4" />
                          </g>
                        )}

                        {/* Falling sphere / payload */}
                        <circle cx={objX} cy={objY} r="18" fill="#1e293b" stroke="#f8fafc" strokeWidth="2.5" />
                        <text x={objX} y={objY + 4} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#f8fafc" fontFamily="monospace">
                          {fallMass}kg
                        </text>

                        {/* Downward Weight Vector mg */}
                        {wLen > 0 && (
                          <g>
                            <line x1={objX + 26} y1={objY} x2={objX + 26} y2={objY + wLen} stroke="#f59e0b" strokeWidth="3.6" markerEnd="url(#ffArrG)" />
                            <text x={objX + 36} y={objY + wLen * 0.65} fontSize="11" fontWeight="900" fill="#b45309" fontFamily="monospace">
                              mg = {fallWeight.toFixed(0)} N
                            </text>
                          </g>
                        )}

                        {/* Upward Drag Vector Fd */}
                        {dLen > 0 && (
                          <g>
                            <line x1={objX - 26} y1={objY} x2={objX - 26} y2={objY - dLen} stroke="#0ea5e9" strokeWidth="3.6" markerEnd="url(#ffArrD)" />
                            <text x={objX - 36} y={objY - dLen * 0.55} textAnchor="end" fontSize="11" fontWeight="900" fill="#0369a1" fontFamily="monospace">
                              Fd = {fallView.fDrag.toFixed(0)} N
                            </text>
                          </g>
                        )}

                        {/* Status pill */}
                        <rect x="520" y="18" width="200" height="30" rx="15" fill={fallView.landed ? '#0f172a' : nearTerminal ? '#047857' : '#1e293b'} />
                        <text x="620" y="37" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff" fontFamily="monospace">
                          {fallView.landed
                            ? `Landed! v = ${fallView.v.toFixed(1)} m/s`
                            : nearTerminal
                            ? `Terminal Velocity! a ~ 0`
                            : `v = ${fallView.v.toFixed(1)} m/s`}
                        </text>
                      </g>
                    );
                  })()}
                </svg>
              )}
            </div>
          </div>

          {/* Live Energy Transfer Bars */}
          {mode !== 'freefall' && (
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm font-black text-slate-800 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  {mode === 'dynamics' ? 'تراز زنده انرژی‌ها (جنبشی، پتانسیل گرانشی و گرمایی)' : 'تبدیل زنده انرژی کشسانی و جنبشی در نوسان'}
                </span>
                <span dir="ltr" className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  {mode === 'dynamics'
                    ? `E_mech = ${dynEmech.toFixed(1)} J`
                    : `E_tot = ${shmE_cur.toFixed(2)} J`}
                </span>
              </div>

              {mode === 'dynamics' ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { label: 'انرژی جنبشی (K)', val: dynK, pct: Math.min(100, (dynK / dynETotalScale) * 100), color: 'bg-cyan-500', text: 'text-cyan-700 dark:text-cyan-300' },
                    { label: 'پتانسیل گرانشی (Ug)', val: dynUg, pct: Math.min(100, (dynUg / dynETotalScale) * 100), color: 'bg-violet-500', text: 'text-violet-700 dark:text-violet-300' },
                    { label: 'گرمای اصطکاک (Eth)', val: dynView.eThermal, pct: Math.min(100, (dynView.eThermal / dynETotalScale) * 100), color: 'bg-rose-500', text: 'text-rose-700 dark:text-rose-300' },
                  ].map((bar) => (
                    <div key={bar.label} className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 p-3 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className={bar.text}>{bar.label}</span>
                        <span dir="ltr" className="font-mono text-slate-800 dark:text-white">{bar.val.toFixed(1)} J</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div className={`h-full rounded-full ${bar.color} transition-all duration-75`} style={{ width: `${bar.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { label: 'انرژی جنبشی (K)', val: shmK_E, pct: Math.min(100, (shmK_E / Math.max(0.01, shmE_init)) * 100), color: 'bg-cyan-500', text: 'text-cyan-700 dark:text-cyan-300' },
                    { label: 'پتانسیل فنر (Us)', val: shmU_E, pct: Math.min(100, (shmU_E / Math.max(0.01, shmE_init)) * 100), color: 'bg-amber-500', text: 'text-amber-700 dark:text-amber-300' },
                    { label: 'انرژی کل (E = K+Us)', val: shmE_cur, pct: Math.min(100, (shmE_cur / Math.max(0.01, shmE_init)) * 100), color: 'bg-indigo-500', text: 'text-indigo-700 dark:text-indigo-300' },
                  ].map((bar) => (
                    <div key={bar.label} className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 p-3 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className={bar.text}>{bar.label}</span>
                        <span dir="ltr" className="font-mono text-slate-800 dark:text-white">{bar.val.toFixed(2)} J</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div className={`h-full rounded-full ${bar.color} transition-all duration-75`} style={{ width: `${bar.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Active Preset Tip */}
          {activePreset && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-xs text-slate-600 dark:text-slate-300 leading-6 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold text-slate-800 dark:text-white">{activePreset.shortTitle}: </span>
                {activePreset.description}
              </div>
            </div>
          )}
        </div>

        {/* Right Side Controls + Live Oscilloscope + KaTeX (4 cols) */}
        <div className="xl:col-span-4 space-y-4">
          {/* Controls Card */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3.5">
            <div className="flex items-center gap-2 text-xs font-black text-slate-800 dark:text-white">
              <Sliders className="w-4 h-4 text-indigo-500" />
              <span>کنترل پارامترهای آزمایش</span>
            </div>

            {mode === 'dynamics' && (
              <div className="space-y-3">
                {/* Planet Gravity Selector */}
                <div className="space-y-1">
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">شتاب گرانش محیط (سیاره):</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {PLANETS.map((pl) => (
                      <button
                        key={pl.id}
                        type="button"
                        onClick={() => setPlanetId(pl.id)}
                        className={`py-1.5 px-2 rounded-xl text-[11px] font-bold border cursor-pointer transition-all ${
                          planetId === pl.id
                            ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {pl.nameFa}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mass */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>جرم جسم (m)</span>
                    <span dir="ltr" className="font-mono text-indigo-600 dark:text-indigo-400">{dynMass.toFixed(1)} kg</span>
                  </div>
                  <input type="range" dir="ltr" min={0.5} max={20} step={0.5} value={dynMass} onChange={(e) => setDynMass(parseFloat(e.target.value))} className="w-full accent-indigo-600" />
                </div>

                {/* Applied Force */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>نیروی اعمالی (F)</span>
                    <span dir="ltr" className="font-mono text-emerald-600 dark:text-emerald-400">{dynForce.toFixed(0)} N</span>
                  </div>
                  <input type="range" dir="ltr" min={-100} max={150} step={1} value={dynForce} onChange={(e) => setDynForce(parseFloat(e.target.value))} className="w-full accent-emerald-600" />
                </div>

                {/* Static & Kinetic Friction */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span>اصطکاک ایستایی</span>
                      <span dir="ltr" className="font-mono text-rose-600 dark:text-rose-400">{muS.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      dir="ltr"
                      min={0}
                      max={1}
                      step={0.05}
                      value={muS}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        setMuS(v);
                        if (muK > v) setMuK(v);
                      }}
                      className="w-full accent-rose-600"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span>اصطکاک جنبشی</span>
                      <span dir="ltr" className="font-mono text-amber-600 dark:text-amber-400">{muK.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      dir="ltr"
                      min={0}
                      max={Math.max(0.05, muS)}
                      step={0.05}
                      value={Math.min(muK, muS)}
                      onChange={(e) => setMuK(parseFloat(e.target.value))}
                      className="w-full accent-amber-600"
                    />
                  </div>
                </div>

                {/* Ramp angle */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>شیب پیست / ارتفاع سطح (θ)</span>
                    <span dir="ltr" className="font-mono text-violet-600 dark:text-violet-400">
                      {rampDeg}° (h_max = {(TRACK_LEN * Math.sin((rampDeg * Math.PI) / 180)).toFixed(1)} m)
                    </span>
                  </div>
                  <input type="range" dir="ltr" min={0} max={35} step={1} value={rampDeg} onChange={(e) => setRampDeg(parseFloat(e.target.value))} className="w-full accent-violet-600" />
                </div>
              </div>
            )}

            {mode === 'shm' && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>جرم وزنه (m)</span>
                    <span dir="ltr" className="font-mono text-indigo-600 dark:text-indigo-400">{shmMass.toFixed(1)} kg</span>
                  </div>
                  <input type="range" dir="ltr" min={0.2} max={10} step={0.2} value={shmMass} onChange={(e) => setShmMass(parseFloat(e.target.value))} className="w-full accent-indigo-600" />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>ثابت فنر (k)</span>
                    <span dir="ltr" className="font-mono text-amber-600 dark:text-amber-400">{shmK} N/m</span>
                  </div>
                  <input type="range" dir="ltr" min={5} max={200} step={5} value={shmK} onChange={(e) => setShmK(parseFloat(e.target.value))} className="w-full accent-amber-600" />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>دامنه اولیه (A)</span>
                    <span dir="ltr" className="font-mono text-emerald-600 dark:text-emerald-400">{shmAmp.toFixed(2)} m</span>
                  </div>
                  <input
                    type="range"
                    dir="ltr"
                    min={0.1}
                    max={1.5}
                    step={0.05}
                    value={shmAmp}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setShmAmp(val);
                      resetCurrentMode({ mode: 'shm', amp: val });
                    }}
                    className="w-full accent-emerald-600"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>میرایی اختیاری (b)</span>
                    <span dir="ltr" className="font-mono text-rose-600 dark:text-rose-400">{shmDamp.toFixed(2)} N·s/m</span>
                  </div>
                  <input type="range" dir="ltr" min={0} max={2} step={0.05} value={shmDamp} onChange={(e) => setShmDamp(parseFloat(e.target.value))} className="w-full accent-rose-600" />
                </div>
              </div>
            )}

            {mode === 'freefall' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-1.5">
                  {PLANETS.filter((pl) => pl.g > 0).map((pl) => (
                    <button
                      key={pl.id}
                      type="button"
                      onClick={() => {
                        setPlanetId(pl.id);
                        resetCurrentMode({ mode: 'freefall', g: pl.g });
                      }}
                      className={`py-1.5 px-2 rounded-xl text-[11px] font-bold border cursor-pointer ${
                        planetId === pl.id
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {pl.nameFa}
                    </button>
                  ))}
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>جرم جسم / چترباز (m)</span>
                    <span dir="ltr" className="font-mono text-indigo-600 dark:text-indigo-400">{fallMass} kg</span>
                  </div>
                  <input type="range" dir="ltr" min={1} max={120} step={1} value={fallMass} onChange={(e) => setFallMass(parseFloat(e.target.value))} className="w-full accent-indigo-600" />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>ضریب مقاومت هوا (kd)</span>
                    <span dir="ltr" className="font-mono text-sky-600 dark:text-sky-400">{dragK.toFixed(2)} kg/m</span>
                  </div>
                  <input type="range" dir="ltr" min={0} max={2} step={0.02} value={dragK} onChange={(e) => setDragK(parseFloat(e.target.value))} className="w-full accent-sky-600" />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>ارتفاع رهاسازی (H)</span>
                    <span dir="ltr" className="font-mono text-amber-600 dark:text-amber-400">{dropH} m</span>
                  </div>
                  <input
                    type="range"
                    dir="ltr"
                    min={40}
                    max={600}
                    step={20}
                    value={dropH}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setDropH(val);
                      resetCurrentMode({ mode: 'freefall', H: val });
                    }}
                    className="w-full accent-amber-600"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Synced Live Oscilloscope Chart */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-700/80 bg-slate-950 text-white p-4 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-extrabold">
                  {mode === 'dynamics'
                    ? 'نمودار هم‌زمان x(t) ، v(t) و a(t)'
                    : mode === 'shm'
                    ? 'اسیلوسکوپ نوسان x(t) و v(t)'
                    : 'نمودار سرعت-زمان v(t) و سرعت حدی'}
                </span>
              </div>
            </div>

            <div dir="ltr">
              <svg viewBox="0 0 360 132" className="w-full h-auto rounded-xl bg-slate-900 border border-slate-800">
                <line x1="34" y1="66" x2="346" y2="66" stroke="#334155" strokeWidth="1" />
                <line x1="34" y1="18" x2="346" y2="18" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="34" y1="114" x2="346" y2="114" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="34" y1="14" x2="34" y2="118" stroke="#334155" strokeWidth="1" />

                {mode === 'dynamics' && (
                  <>
                    <text x="30" y="22" textAnchor="end" fontSize="8" fill="#818cf8" fontFamily="monospace">20m</text>
                    <text x="30" y="69" textAnchor="end" fontSize="8" fill="#64748b" fontFamily="monospace">0</text>
                    {dynChart.xPts && <polyline fill="none" stroke="#818cf8" strokeWidth="2.1" points={dynChart.xPts} />}
                    {dynChart.vPts && <polyline fill="none" stroke="#38bdf8" strokeWidth="2.0" points={dynChart.vPts} />}
                    {dynChart.aPts && <polyline fill="none" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="4 3" points={dynChart.aPts} />}
                  </>
                )}

                {mode === 'shm' && (
                  <>
                    <text x="30" y="22" textAnchor="end" fontSize="8" fill="#818cf8" fontFamily="monospace">+{shmAmp.toFixed(1)}</text>
                    <text x="30" y="69" textAnchor="end" fontSize="8" fill="#64748b" fontFamily="monospace">0</text>
                    <text x="30" y="116" textAnchor="end" fontSize="8" fill="#818cf8" fontFamily="monospace">-{shmAmp.toFixed(1)}</text>
                    {shmChart.vPts && <polyline fill="none" stroke="#38bdf8" strokeWidth="1.6" strokeDasharray="4 3" points={shmChart.vPts} />}
                    {shmChart.xPts && <polyline fill="none" stroke="#a78bfa" strokeWidth="2.3" points={shmChart.xPts} />}
                  </>
                )}

                {mode === 'freefall' && (
                  <>
                    <text x="32" y="22" textAnchor="end" fontSize="8" fill="#38bdf8" fontFamily="monospace">{fallChart.maxV.toFixed(0)}</text>
                    <text x="32" y="116" textAnchor="end" fontSize="8" fill="#64748b" fontFamily="monospace">0</text>
                    {fallChart.vtY !== null && (
                      <>
                        <line x1="34" y1={fallChart.vtY} x2="346" y2={fallChart.vtY} stroke="#10b981" strokeWidth="1.4" strokeDasharray="5 3" />
                        <text x="342" y={Math.max(18, fallChart.vtY - 4)} textAnchor="end" fontSize="8.5" fontWeight="800" fill="#34d399" fontFamily="monospace">
                          vT = {fallVt?.toFixed(1)} m/s
                        </text>
                      </>
                    )}
                    {fallChart.pts && <polyline fill="none" stroke="#38bdf8" strokeWidth="2.4" points={fallChart.pts} />}
                  </>
                )}
              </svg>
            </div>

            {mode === 'dynamics' && (
              <div className="flex items-center justify-between text-[10.5px] font-mono" dir="ltr">
                <span className="text-indigo-300 font-bold">━ x(t)</span>
                <span className="text-sky-300 font-bold">━ v(t)</span>
                <span className="text-amber-300 font-bold">┅ a(t)</span>
              </div>
            )}
            {mode === 'shm' && (
              <div className="flex items-center justify-between text-[10.5px] font-mono" dir="ltr">
                <span className="text-violet-300 font-bold">━ x(t) = {shmView.x.toFixed(2)} m</span>
                <span className="text-sky-300 font-bold">┅ v(t) = {shmView.v.toFixed(2)} m/s</span>
              </div>
            )}
            {mode === 'freefall' && (
              <div className="flex items-center justify-between text-[10.5px] font-mono" dir="ltr">
                <span className="text-sky-300 font-bold">━ v(t) = {fallView.v.toFixed(1)} m/s</span>
                <span className="text-emerald-300 font-bold">┅ vT = {fallVt !== null ? `${fallVt.toFixed(1)} m/s` : '∞'}</span>
              </div>
            )}
          </div>

          {/* Live KaTeX Formula Card */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-2.5">
            <div className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
              روابط فیزیکی زنده
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 space-y-2 text-xs">
              {mode === 'dynamics' && (
                <>
                  <MathTex tex={'\\sum F = m a, \\qquad f_{s,\\max} = \\mu_s N = \\mu_s m g \\cos\\theta'} block />
                  <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 text-indigo-700 dark:text-indigo-300">
                    <MathTex
                      tex={`f_{s,\\max} = ${dynFsMax.toFixed(1)}\\;\\text{N}, \\quad a = ${dynView.a.toFixed(2)}\\;\\text{m/s}^2`}
                      block
                    />
                  </div>
                </>
              )}
              {mode === 'shm' && (
                <>
                  <MathTex tex={'x(t) = A\\cos(\\omega t), \\qquad T = 2\\pi\\sqrt{\\frac{m}{k}}'} block />
                  <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 text-indigo-700 dark:text-indigo-300">
                    <MathTex
                      tex={`T = 2\\pi\\sqrt{\\frac{${shmMass.toFixed(1)}}{${shmK}}} = ${shmPeriod.toFixed(2)}\\;\\text{s}, \\quad E_0 = ${shmE_init.toFixed(2)}\\;\\text{J}`}
                      block
                    />
                  </div>
                </>
              )}
              {mode === 'freefall' && (
                <>
                  <MathTex tex={'F_{\\text{net}} = m g - k_d v^2, \\qquad v_T = \\sqrt{\\frac{m g}{k_d}}'} block />
                  <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 text-indigo-700 dark:text-indigo-300">
                    <MathTex
                      tex={
                        fallVt !== null
                          ? `v_T = \\sqrt{\\frac{${fallWeight.toFixed(0)}}{${dragK.toFixed(2)}}} = ${fallVt.toFixed(1)}\\;\\text{m/s}`
                          : `k_d = 0 \\implies a = g = ${planet.g.toFixed(1)}\\;\\text{m/s}^2`
                      }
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
          <Gauge className="w-4 h-4 text-sky-500" />
          <span>آزمایش‌های آماده مکانیک (کلیک کنید تا تنظیمات بارگذاری شود):</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {presets.map((pr) => {
            const active = activePresetId === pr.id;
            return (
              <button
                key={pr.id}
                type="button"
                onClick={() => handleSelectPreset(pr)}
                className={`text-right p-3 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                  active
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 ring-2 ring-indigo-500/20'
                    : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/60 hover:border-indigo-400'
                }`}
              >
                <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">{pr.badge}</span>
                <span className="text-xs font-extrabold text-slate-900 dark:text-white leading-snug">{pr.shortTitle}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
