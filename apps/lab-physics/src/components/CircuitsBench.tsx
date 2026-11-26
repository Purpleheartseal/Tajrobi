import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Trash2,
  Zap,
  AlertTriangle,
  Activity,
  Sliders,
  Sigma,
  HelpCircle,
  Power,
  RefreshCw,
  Cable,
  Sparkles,
  Flame,
  Eye,
} from 'lucide-react';
import {
  CircuitComponent,
  CircuitWire,
  ComponentType,
  SolverState,
  CIRCUIT_PRESETS,
  COMPONENT_CATALOG,
  GRID_SIZE,
  snapToGrid,
  getPinPosition,
  getComponentPins,
  createInitialSolverState,
  stepCircuitSimulation,
  formatCurrent,
  formatVoltage,
  formatPower,
  LedColor,
} from '../utils/circuitSolver';
import { MathTex } from './MathTex';

const CANVAS_W = 768;
const CANVAS_H = 432;

interface ScopeSample {
  t: number;
  v: number;
  i: number;
}

const ledPalette: Record<LedColor, { fill: string; glow: string; label: string }> = {
  red: { fill: '#ef4444', glow: 'rgba(239,68,68,0.65)', label: 'قرمز' },
  emerald: { fill: '#10b981', glow: 'rgba(16,185,129,0.65)', label: 'سبز' },
  amber: { fill: '#f59e0b', glow: 'rgba(245,158,11,0.65)', label: 'زرد' },
  cyan: { fill: '#06b6d4', glow: 'rgba(6,182,212,0.65)', label: 'آبی' },
};

// Compute clean orthogonal Manhattan path between two pins
function computeWirePath(x1: number, y1: number, x2: number, y2: number): string {
  if (Math.abs(x1 - x2) < 2 || Math.abs(y1 - y2) < 2) {
    return `M ${x1} ${y1} L ${x2} ${y2}`;
  }
  const midX = snapToGrid((x1 + x2) / 2);
  // Prefer clean L-bend if one leg is short, else Z-bend
  if (Math.abs(x1 - x2) <= 72 || Math.abs(y1 - y2) <= 72) {
    return `M ${x1} ${y1} L ${x2} ${y1} L ${x2} ${y2}`;
  }
  return `M ${x1} ${y1} L ${midX} ${y1} L ${midX} ${y2} L ${x2} ${y2}`;
}

// Render resistor color bands based on resistance value
function getResistorBands(r: number): [string, string, string] {
  const colors = [
    '#1e293b', // 0 black
    '#92400e', // 1 brown
    '#dc2626', // 2 red
    '#f97316', // 3 orange
    '#eab308', // 4 yellow
    '#16a34a', // 5 green
    '#2563eb', // 6 blue
    '#7c3aed', // 7 violet
    '#64748b', // 8 gray
    '#f8fafc', // 9 white
  ];
  const val = Math.max(1, Math.round(r));
  const str = String(val);
  if (str.length === 1) return [colors[0], colors[val], colors[0]];
  const d1 = parseInt(str[0], 10) || 1;
  const d2 = parseInt(str[1], 10) || 0;
  const mult = Math.min(6, Math.max(0, str.length - 2));
  return [colors[d1], colors[d2], colors[mult]];
}

// Mini component symbol for the palette buttons
const PaletteMiniIcon: React.FC<{ type: ComponentType }> = ({ type }) => {
  switch (type) {
    case 'battery':
      return (
        <svg viewBox="0 0 36 22" className="w-7 h-4 shrink-0">
          <line x1="2" y1="11" x2="13" y2="11" stroke="currentColor" strokeWidth="2" />
          <line x1="13" y1="4" x2="13" y2="18" stroke="#dc2626" strokeWidth="2.5" />
          <line x1="20" y1="7" x2="20" y2="15" stroke="currentColor" strokeWidth="3.2" />
          <line x1="20" y1="11" x2="34" y2="11" stroke="currentColor" strokeWidth="2" />
        </svg>
      );
    case 'dc_supply':
      return (
        <svg viewBox="0 0 36 22" className="w-7 h-4 shrink-0">
          <rect x="6" y="3" width="24" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="2" />
          <text x="18" y="14" textAnchor="middle" fontSize="8" fontWeight="800" fill="currentColor">DC</text>
        </svg>
      );
    case 'ac_supply':
      return (
        <svg viewBox="0 0 36 22" className="w-7 h-4 shrink-0">
          <circle cx="18" cy="11" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M 13 11 Q 15.5 6 18 11 T 23 11" fill="none" stroke="#f59e0b" strokeWidth="2" />
        </svg>
      );
    case 'ground':
      return (
        <svg viewBox="0 0 36 22" className="w-7 h-4 shrink-0">
          <line x1="18" y1="3" x2="18" y2="11" stroke="currentColor" strokeWidth="2" />
          <line x1="10" y1="11" x2="26" y2="11" stroke="currentColor" strokeWidth="2" />
          <line x1="13" y1="15" x2="23" y2="15" stroke="currentColor" strokeWidth="2" />
          <line x1="16" y1="19" x2="20" y2="19" stroke="currentColor" strokeWidth="2" />
        </svg>
      );
    case 'resistor':
      return (
        <svg viewBox="0 0 36 22" className="w-7 h-4 shrink-0">
          <line x1="2" y1="11" x2="8" y2="11" stroke="currentColor" strokeWidth="2" />
          <rect x="8" y="6" width="20" height="10" rx="3" fill="#fde68a" stroke="#b45309" strokeWidth="1.6" />
          <line x1="13" y1="6" x2="13" y2="16" stroke="#dc2626" strokeWidth="2" />
          <line x1="18" y1="6" x2="18" y2="16" stroke="#16a34a" strokeWidth="2" />
          <line x1="23" y1="6" x2="23" y2="16" stroke="#2563eb" strokeWidth="2" />
          <line x1="28" y1="11" x2="34" y2="11" stroke="currentColor" strokeWidth="2" />
        </svg>
      );
    case 'capacitor':
      return (
        <svg viewBox="0 0 36 22" className="w-7 h-4 shrink-0">
          <line x1="2" y1="11" x2="15" y2="11" stroke="currentColor" strokeWidth="2" />
          <line x1="15" y1="4" x2="15" y2="18" stroke="#0284c7" strokeWidth="2.6" />
          <line x1="21" y1="4" x2="21" y2="18" stroke="#0284c7" strokeWidth="2.6" />
          <line x1="21" y1="11" x2="34" y2="11" stroke="currentColor" strokeWidth="2" />
        </svg>
      );
    case 'inductor':
      return (
        <svg viewBox="0 0 36 22" className="w-7 h-4 shrink-0">
          <path d="M 2 14 L 8 14 A 3.5 5 0 0 1 15 14 A 3.5 5 0 0 1 22 14 A 3.5 5 0 0 1 29 14 L 34 14" fill="none" stroke="#d97706" strokeWidth="2" />
        </svg>
      );
    case 'lamp':
      return (
        <svg viewBox="0 0 36 22" className="w-7 h-4 shrink-0">
          <circle cx="18" cy="11" r="7.5" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.8" />
          <path d="M 14 14 L 16 9 L 18 13 L 20 9 L 22 14" fill="none" stroke="#b45309" strokeWidth="1.5" />
        </svg>
      );
    case 'fuse':
      return (
        <svg viewBox="0 0 36 22" className="w-7 h-4 shrink-0">
          <rect x="8" y="6" width="20" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M 3 11 L 12 11 Q 18 6 24 11 L 33 11" fill="none" stroke="#ea580c" strokeWidth="1.8" />
        </svg>
      );
    case 'diode':
      return (
        <svg viewBox="0 0 36 22" className="w-7 h-4 shrink-0">
          <line x1="2" y1="11" x2="34" y2="11" stroke="currentColor" strokeWidth="2" />
          <polygon points="12,5 12,17 23,11" fill="#4f46e5" />
          <line x1="23" y1="5" x2="23" y2="17" stroke="currentColor" strokeWidth="2.4" />
        </svg>
      );
    case 'led':
      return (
        <svg viewBox="0 0 36 22" className="w-7 h-4 shrink-0">
          <line x1="2" y1="12" x2="34" y2="12" stroke="currentColor" strokeWidth="2" />
          <polygon points="12,7 12,17 22,12" fill="#10b981" />
          <line x1="22" y1="7" x2="22" y2="17" stroke="#10b981" strokeWidth="2.2" />
          <path d="M 21 5 L 25 2 M 25 7 L 29 4" stroke="#10b981" strokeWidth="1.5" />
        </svg>
      );
    case 'switch':
      return (
        <svg viewBox="0 0 36 22" className="w-7 h-4 shrink-0">
          <line x1="2" y1="14" x2="12" y2="14" stroke="currentColor" strokeWidth="2" />
          <line x1="12" y1="14" x2="24" y2="6" stroke="#0d9488" strokeWidth="2.4" />
          <line x1="24" y1="14" x2="34" y2="14" stroke="currentColor" strokeWidth="2" />
          <circle cx="12" cy="14" r="2.2" fill="currentColor" />
          <circle cx="24" cy="14" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'ammeter':
      return (
        <svg viewBox="0 0 36 22" className="w-7 h-4 shrink-0">
          <circle cx="18" cy="11" r="8" fill="#ecfeff" stroke="#0891b2" strokeWidth="1.8" />
          <text x="18" y="14.5" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0e7490">A</text>
        </svg>
      );
    case 'voltmeter':
      return (
        <svg viewBox="0 0 36 22" className="w-7 h-4 shrink-0">
          <circle cx="18" cy="11" r="8" fill="#f5f3ff" stroke="#7c3aed" strokeWidth="1.8" />
          <text x="18" y="14.5" textAnchor="middle" fontSize="10" fontWeight="900" fill="#6d28d9">V</text>
        </svg>
      );
  }
};

export const CircuitsBench: React.FC = () => {
  const initialPreset = CIRCUIT_PRESETS[0];
  const [activePresetId, setActivePresetId] = useState<string>(initialPreset.id);
  const [components, setComponents] = useState<CircuitComponent[]>(() =>
    initialPreset.components.map((c) => ({ ...c }))
  );
  const [wires, setWires] = useState<CircuitWire[]>(() =>
    initialPreset.wires.map((w) => ({ ...w }))
  );

  const [selectedCompId, setSelectedCompId] = useState<string | null>(
    initialPreset.defaultScopeId ?? initialPreset.components[0]?.id ?? null
  );
  const [selectedWireId, setSelectedWireId] = useState<string | null>(null);
  const [inspectorTab, setInspectorTab] = useState<'controls' | 'maths' | 'guide'>('controls');
  const [running, setRunning] = useState(true);
  const [simSpeed, setSimSpeed] = useState<0.25 | 1 | 2>(1);
  const [electronFlow, setElectronFlow] = useState(false);
  const [showCallouts, setShowCallouts] = useState(true);
  const [paletteGroup, setPaletteGroup] = useState<'all' | 'sources' | 'passives' | 'control' | 'meters'>('all');

  // Wiring interaction state
  const [wiringFrom, setWiringFrom] = useState<{ compId: string; pin: 0 | 1 } | null>(null);
  const [cursorSvg, setCursorSvg] = useState<{ x: number; y: number } | null>(null);

  // Dragging interaction state
  const [dragging, setDragging] = useState<{
    compId: string;
    offsetX: number;
    offsetY: number;
    moved: boolean;
  } | null>(null);

  // Solver state + animation phase + oscilloscope history
  const solverRef = useRef<SolverState>(createInitialSolverState());
  const [solverView, setSolverView] = useState<SolverState>(() =>
    stepCircuitSimulation(initialPreset.components, initialPreset.wires, createInitialSolverState(), 0.016)
  );
  const [dashPhase, setDashPhase] = useState(0);
  const [scopeHistory, setScopeHistory] = useState<ScopeSample[]>([]);
  const [scopeTargetId, setScopeTargetId] = useState<string | null>(
    initialPreset.defaultScopeId ?? initialPreset.components[0]?.id ?? null
  );

  const svgRef = useRef<SVGSVGElement | null>(null);
  const compsRef = useRef(components);
  const wiresRef = useRef(wires);
  const runningRef = useRef(running);
  const speedRef = useRef(simSpeed);
  const scopeTargetRef = useRef(scopeTargetId);

  useEffect(() => {
    compsRef.current = components;
  }, [components]);
  useEffect(() => {
    wiresRef.current = wires;
  }, [wires]);
  useEffect(() => {
    runningRef.current = running;
  }, [running]);
  useEffect(() => {
    speedRef.current = simSpeed;
  }, [simSpeed]);
  useEffect(() => {
    scopeTargetRef.current = scopeTargetId;
  }, [scopeTargetId]);

  // Keep scope locked to selected component when user selects a non-ground component
  useEffect(() => {
    if (!selectedCompId) return;
    const c = components.find((x) => x.id === selectedCompId);
    if (c && c.type !== 'ground') {
      setScopeTargetId(c.id);
    }
  }, [selectedCompId, components]);

  // Main real-time simulation loop (sub-stepped Backward Euler MNA at ~30fps UI refresh)
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let uiAcc = 0;

    const tick = (now: number) => {
      const elapsedSec = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      if (runningRef.current) {
        const simDtTotal = elapsedSec * speedRef.current;
        const subSteps = 4;
        const subDt = Math.max(0.002, simDtTotal / subSteps);
        let st = solverRef.current;
        for (let s = 0; s < subSteps; s++) {
          st = stepCircuitSimulation(compsRef.current, wiresRef.current, st, subDt);
        }
        solverRef.current = st;

        uiAcc += elapsedSec;
        if (uiAcc >= 0.032) {
          uiAcc = 0;
          setSolverView(st);
          setDashPhase((p) => (p + 2.4 * speedRef.current) % 1000);
          const targetId = scopeTargetRef.current;
          if (targetId && st.telemetry[targetId]) {
            const tel = st.telemetry[targetId];
            setScopeHistory((prev) => {
              const next = [...prev, { t: st.time, v: tel.voltage, i: tel.current }];
              return next.length > 150 ? next.slice(next.length - 150) : next;
            });
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Helper: convert client pointer coords to SVG canvas coords
  const clientToSvg = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((clientY - rect.top) / rect.height) * CANVAS_H;
    return { x, y };
  }, []);

  // Load a curated preset
  const handleLoadPreset = (presetId: string) => {
    const preset = CIRCUIT_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const nextComps = preset.components.map((c) => ({ ...c }));
    const nextWires = preset.wires.map((w) => ({ ...w }));
    setActivePresetId(preset.id);
    setComponents(nextComps);
    setWires(nextWires);
    const focusId = preset.defaultScopeId ?? nextComps[0]?.id ?? null;
    setSelectedCompId(focusId);
    setScopeTargetId(focusId);
    setSelectedWireId(null);
    setWiringFrom(null);
    const fresh = stepCircuitSimulation(nextComps, nextWires, createInitialSolverState(), 0.01);
    solverRef.current = fresh;
    setSolverView(fresh);
    setScopeHistory([]);
    setRunning(true);
  };

  // Reset transient simulation state (discharge caps, restore blown fuses, t=0)
  const handleResetSim = () => {
    setComponents((prev) => prev.map((c) => (c.type === 'fuse' ? { ...c, blown: false } : c)));
    const fresh = createInitialSolverState();
    solverRef.current = fresh;
    setSolverView(stepCircuitSimulation(compsRef.current, wiresRef.current, fresh, 0.01));
    setScopeHistory([]);
  };

  // Add new component from palette onto a clear snapped grid position
  const handleAddComponent = (type: ComponentType) => {
    const meta = COMPONENT_CATALOG.find((x) => x.type === type);
    if (!meta) return;
    const count = components.filter((c) => c.type === type).length + 1;
    // Find a free center-ish spot so stacked items don't overlap
    let x = snapToGrid(360 + ((count * 48) % 240) - 96);
    let y = snapToGrid(216 + ((count * 48) % 144) - 48);
    x = Math.max(96, Math.min(CANVAS_W - 96, x));
    y = Math.max(72, Math.min(CANVAS_H - 72, y));

    const newComp: CircuitComponent = {
      id: `${type}_${Date.now().toString(36)}`,
      type,
      label: `${meta.nameFa} ${count}`,
      x,
      y,
      rotation: type === 'battery' || type === 'dc_supply' || type === 'ac_supply' ? 270 : 0,
      ...meta.defaults,
    };
    setComponents((prev) => [...prev, newComp]);
    setSelectedCompId(newComp.id);
    setSelectedWireId(null);
    setWiringFrom(null);
  };

  // Rotate selected component 90 deg clockwise
  const handleRotateSelected = useCallback(() => {
    if (!selectedCompId) return;
    setComponents((prev) =>
      prev.map((c) =>
        c.id === selectedCompId
          ? { ...c, rotation: (((c.rotation + 90) % 360) as 0 | 90 | 180 | 270) }
          : c
      )
    );
  }, [selectedCompId]);

  // Delete selected component or wire
  const handleDeleteSelected = useCallback(() => {
    if (selectedWireId) {
      setWires((prev) => prev.filter((w) => w.id !== selectedWireId));
      setSelectedWireId(null);
      return;
    }
    if (!selectedCompId) return;
    setComponents((prev) => prev.filter((c) => c.id !== selectedCompId));
    setWires((prev) => prev.filter((w) => w.fromComp !== selectedCompId && w.toComp !== selectedCompId));
    setSelectedCompId(null);
  }, [selectedCompId, selectedWireId]);

  // Update parameter on a component
  const updateComp = (id: string, patch: Partial<CircuitComponent>) => {
    setComponents((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  // Replace a blown fuse
  const handleReplaceFuse = (id: string) => {
    updateComp(id, { blown: false });
    solverRef.current = {
      ...solverRef.current,
      blownFuses: { ...solverRef.current.blownFuses, [id]: false },
      fuseHeat: { ...solverRef.current.fuseHeat, [id]: 0 },
    };
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Escape') {
        setWiringFrom(null);
        setSelectedWireId(null);
      } else if (e.key === 'r' || e.key === 'R') {
        handleRotateSelected();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        handleDeleteSelected();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleRotateSelected, handleDeleteSelected]);

  // Terminal pin click -> start or complete wire
  const handlePinClick = (e: React.MouseEvent, compId: string, pin: 0 | 1) => {
    e.stopPropagation();
    setSelectedWireId(null);
    if (!wiringFrom) {
      setWiringFrom({ compId, pin });
      const comp = components.find((c) => c.id === compId);
      if (comp) setCursorSvg(getPinPosition(comp, pin));
      return;
    }
    if (wiringFrom.compId === compId && wiringFrom.pin === pin) {
      setWiringFrom(null);
      return;
    }
    // Avoid duplicate identical wire
    const exists = wires.some(
      (w) =>
        (w.fromComp === wiringFrom.compId && w.fromPin === wiringFrom.pin && w.toComp === compId && w.toPin === pin) ||
        (w.fromComp === compId && w.fromPin === pin && w.toComp === wiringFrom.compId && w.toPin === wiringFrom.pin)
    );
    if (!exists) {
      setWires((prev) => [
        ...prev,
        {
          id: `w_${Date.now().toString(36)}_${Math.floor(Math.random() * 999)}`,
          fromComp: wiringFrom.compId,
          fromPin: wiringFrom.pin,
          toComp: compId,
          toPin: pin,
        },
      ]);
    }
    setWiringFrom(null);
  };

  // SVG pointer handlers for dragging components & live wire preview
  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const pt = clientToSvg(e.clientX, e.clientY);
    if (wiringFrom) {
      setCursorSvg(pt);
    }
    if (dragging) {
      const nx = Math.max(72, Math.min(CANVAS_W - 72, snapToGrid(pt.x - dragging.offsetX)));
      const ny = Math.max(60, Math.min(CANVAS_H - 60, snapToGrid(pt.y - dragging.offsetY)));
      setComponents((prev) =>
        prev.map((c) => {
          if (c.id !== dragging.compId) return c;
          if (c.x === nx && c.y === ny) return c;
          return { ...c, x: nx, y: ny };
        })
      );
      if (!dragging.moved) {
        setDragging((d) => (d ? { ...d, moved: true } : null));
      }
    }
  };

  const handleSvgPointerUp = () => {
    if (dragging) {
      setDragging(null);
    }
  };

  const selectedComp = useMemo(
    () => components.find((c) => c.id === selectedCompId) ?? null,
    [components, selectedCompId]
  );
  const selectedWire = useMemo(
    () => wires.find((w) => w.id === selectedWireId) ?? null,
    [wires, selectedWireId]
  );
  const selectedWireNodeVoltage = useMemo(() => {
    if (!selectedWire) return null;
    return solverView.nodeVoltages[`${selectedWire.fromComp}:${selectedWire.fromPin}`] ?? 0;
  }, [selectedWire, solverView.nodeVoltages]);
  const selectedTel = selectedComp ? solverView.telemetry[selectedComp.id] : undefined;
  const scopeComp = useMemo(
    () => components.find((c) => c.id === scopeTargetId) ?? null,
    [components, scopeTargetId]
  );

  // Check if any fuse is currently blown
  const blownFuseComps = components.filter(
    (c) => c.type === 'fuse' && (c.blown || solverView.blownFuses[c.id])
  );

  const visibleCatalog = COMPONENT_CATALOG.filter(
    (item) => paletteGroup === 'all' || item.group === paletteGroup
  );

  // Build live MathTex formula for selected component
  const selectedMathInfo = useMemo(() => {
    if (!selectedComp || !selectedTel) return null;
    const V = selectedTel.voltage;
    const I = selectedTel.current;
    const P = Math.abs(selectedTel.power);

    switch (selectedComp.type) {
      case 'battery': {
        const eps = selectedComp.voltage ?? 9;
        const r = selectedComp.internalR ?? 0.5;
        const eta = eps > 0 ? Math.max(0, (V / eps) * 100) : 0;
        return {
          title: 'باتری واقعی با مقاومت درونی (فصل ۲)',
          formula: 'V = \\varepsilon - rI, \\qquad \\eta = \\frac{V}{\\varepsilon} \\times 100',
          sub: `V = ${eps.toFixed(1)} - (${r.toFixed(1)})(${Math.abs(I).toFixed(2)}) = ${V.toFixed(2)}\\;\\text{V}, \\quad \\eta \\approx ${eta.toFixed(0)}\\%`,
          note: 'هرچه جریان خروجی از باتری بیشتر شود، افت ولتاژ درونی rI افزایش یافته و اختلاف پتانسیل دو سر باتری کمتر می‌شود.',
        };
      }
      case 'dc_supply':
        return {
          title: 'منبع تغذیه DC و توان تحویلی',
          formula: 'P_{\\text{خروجی}} = V \\cdot I',
          sub: `P = (${V.toFixed(2)})(${I.toFixed(2)}) = ${P.toFixed(2)}\\;\\text{W}`,
          note: 'منبع DC ولتاژ ثابت تولید می‌کند و جریان را بر اساس مقاومت کل مدار تنظیم می‌نماید.',
        };
      case 'ac_supply': {
        const vp = selectedComp.voltage ?? 12;
        const f = selectedComp.frequency ?? 1;
        const vrms = vp / Math.SQRT2;
        return {
          title: 'منبع جریان متناوب سینوسی (فصل ۳)',
          formula: 'v(t) = V_{\\max}\\sin(2\\pi f t), \\qquad V_{\\text{rms}} = \\frac{V_{\\max}}{\\sqrt{2}}',
          sub: `V_{\\max} = ${vp.toFixed(1)}\\;\\text{V}, \\quad V_{\\text{rms}} = ${vrms.toFixed(2)}\\;\\text{V}, \\quad f = ${f.toFixed(1)}\\;\\text{Hz}`,
          note: 'قطبیت منبع AC در هر دوره تناوب T = 1/f دو بار عوض می‌شود؛ این ویژگی را با دیود و اسیلوسکوپ بررسی کنید.',
        };
      }
      case 'resistor':
      case 'lamp': {
        const R = selectedComp.resistance ?? 24;
        return {
          title: selectedComp.type === 'lamp' ? 'توان و درخشندگی لامپ (قانون اهم)' : 'قانون اهم و توان تلف‌شده در مقاومت',
          formula: 'I = \\frac{V}{R}, \\qquad P = V I = R I^2 = \\frac{V^2}{R}',
          sub: `I = \\frac{${Math.abs(V).toFixed(2)}}{${R}} = ${Math.abs(I).toFixed(3)}\\;\\text{A}, \\quad P = ${P.toFixed(2)}\\;\\text{W}`,
          note:
            selectedComp.type === 'lamp'
              ? 'درخشندگی لامپ مستقیماً متناسب با توان مصرفی واقعی آن (P = V²/R) است.'
              : 'مقاومت انرژی الکتریکی را به گرما تبدیل می‌کند؛ در توان‌های بالا هشدار داغ شدن ظاهر می‌شود.',
        };
      }
      case 'capacitor': {
        const C = selectedComp.capacitance ?? 1000;
        const qMc = Math.abs((selectedTel.charge ?? 0) * 1000);
        const uMj = (selectedTel.energy ?? 0) * 1000;
        return {
          title: 'ظرفیت، بار و انرژی ذخیره در خازن (فصل ۱)',
          formula: 'q = C \\cdot V, \\qquad U = \\frac{1}{2} C V^2',
          sub: `q = ${qMc.toFixed(2)}\\;\\text{mC}, \\qquad U = ${uMj.toFixed(2)}\\;\\text{mJ} \\quad (V_C = ${V.toFixed(2)}\\;\\text{V})`,
          note: 'در مدار DC، خازن در لحظه اول مثل اتصال کوتاه جریان می‌کشد و پس از شارژ کامل، جریان شاخه‌اش به صفر می‌رسد.',
        };
      }
      case 'inductor': {
        const L = selectedComp.inductance ?? 500;
        const uMj = (selectedTel.energy ?? 0) * 1000;
        return {
          title: 'انرژی مغناطیسی ذخیره در القاگر (فصل ۳)',
          formula: 'U_B = \\frac{1}{2} L I^2, \\qquad \\varepsilon_L = -L\\frac{\\Delta I}{\\Delta t}',
          sub: `L = ${L}\\;\\text{mH}, \\quad I = ${I.toFixed(3)}\\;\\text{A} \\implies U_B = ${uMj.toFixed(2)}\\;\\text{mJ}`,
          note: 'سیم‌لوله طبق قانون لنز با تغییر سریع جریان مخالفت می‌کند و انرژی را در میدان مغناطیسی خود ذخیره می‌سازد.',
        };
      }
      case 'diode':
      case 'led': {
        const vf = selectedComp.forwardVoltage ?? (selectedComp.type === 'led' ? 2.0 : 0.7);
        return {
          title: selectedComp.type === 'led' ? 'دیود نورانی (LED)' : 'دیود یک‌طرفه نیمه‌رسانا',
          formula: 'V_A - V_K > V_f \\implies \\text{بایاس مستقیم (رسانا)}',
          sub: `V_{AK} = ${V.toFixed(2)}\\;\\text{V}, \\quad V_f = ${vf.toFixed(1)}\\;\\text{V} \\implies ${selectedTel.conducting ? '\\text{روشن / رسانا}' : '\\text{خاموش / قطع}'}`,
          note: 'اگر دیود را ۱۸۰ درجه بچرخانید، در بایاس معکوس قرار گرفته و جریان را کاملاً سد می‌کند.',
        };
      }
      case 'fuse': {
        const maxI = selectedComp.maxCurrent ?? 1.5;
        const isBlown = Boolean(selectedComp.blown || solverView.blownFuses[selectedComp.id]);
        return {
          title: 'فیوز ایمنی و حفاظت در برابر اضافه‌جریان',
          formula: '|I| > I_{\\max} \\implies \\text{ذوب سیم فیوز و قطع مدار}',
          sub: `|I| = ${Math.abs(I).toFixed(2)}\\;\\text{A}, \\quad I_{\\max} = ${maxI.toFixed(1)}\\;\\text{A} \\; (${isBlown ? '\\text{سوخته!}' : '\\text{سالم}'})`,
          note: 'فیوز همیشه به‌صورت متوالی در مسیر جریان اصلی قرار می‌گیرد تا پیش از آسیب به سیم‌ها و قطعات، مدار را قطع کند.',
        };
      }
      default:
        return {
          title: 'اندازه‌گیری در مدار الکتریکی',
          formula: 'V = V_A - V_B, \\qquad I = \\frac{\\Delta q}{\\Delta t}',
          sub: `V = ${V.toFixed(2)}\\;\\text{V}, \\qquad I = ${formatCurrent(I)}`,
          note: 'آمپرسنج (مقاومت ناچیز) همیشه متوالی و ولت‌سنج (مقاومت بسیار بالا) همیشه موازی با قطعه بسته می‌شود.',
        };
    }
  }, [selectedComp, selectedTel, solverView.blownFuses]);

  // Render an individual interactive component SVG on the canvas
  const renderComponentSvg = (comp: CircuitComponent) => {
    const tel = solverView.telemetry[comp.id];
    const isSelected = selectedCompId === comp.id;
    const pins = getComponentPins(comp.type);
    const isBlown = comp.type === 'fuse' && Boolean(comp.blown || solverView.blownFuses[comp.id]);

    // Badge text for floating engineering-style telemetry pill (inspired by how-its-wired)
    let badgeText = '';
    let badgeTone: 'neutral' | 'amber' | 'emerald' | 'rose' | 'cyan' = 'neutral';
    if (tel) {
      if (comp.type === 'lamp') {
        badgeText = tel.power > 0.05 ? formatPower(tel.power) : 'خاموش';
        badgeTone = tel.power > 0.05 ? 'amber' : 'neutral';
      } else if (comp.type === 'fuse') {
        badgeText = isBlown ? 'فیوز سوخت!' : (tel.fuseHeat ?? 0) > 0.25 ? 'در حال داغ شدن!' : `${(comp.maxCurrent ?? 1.5).toFixed(1)} A`;
        badgeTone = isBlown || (tel.fuseHeat ?? 0) > 0.25 ? 'rose' : 'neutral';
      } else if (comp.type === 'capacitor') {
        badgeText = formatVoltage(tel.voltage);
        badgeTone = Math.abs(tel.voltage) > 0.2 ? 'cyan' : 'neutral';
      } else if (comp.type === 'led') {
        badgeText = tel.overheated ? 'جریان زیاد!' : tel.conducting ? formatCurrent(tel.current) : 'خاموش';
        badgeTone = tel.overheated ? 'rose' : tel.conducting ? 'emerald' : 'neutral';
      } else if (comp.type === 'diode') {
        badgeText = tel.conducting ? 'رسانا →' : 'قطع ✕';
        badgeTone = tel.conducting ? 'emerald' : 'neutral';
      } else if (comp.type === 'battery' || comp.type === 'dc_supply' || comp.type === 'ac_supply') {
        badgeText = tel.shorted ? 'اتصال کوتاه!' : `${formatVoltage(tel.voltage)} · ${formatCurrent(tel.current)}`;
        badgeTone = tel.shorted ? 'rose' : comp.powerOn === false ? 'neutral' : 'amber';
      } else if (comp.type === 'resistor') {
        badgeText = tel.overheated ? `داغ! ${formatPower(tel.power)}` : `${comp.resistance ?? 100} Ω`;
        badgeTone = tel.overheated ? 'rose' : 'neutral';
      } else if (comp.type === 'inductor') {
        badgeText = `${comp.inductance ?? 500} mH · ${formatCurrent(tel.current)}`;
        badgeTone = Math.abs(tel.current) > 0.05 ? 'amber' : 'neutral';
      } else if (comp.type === 'switch') {
        badgeText = comp.closed ? 'بسته (وصل)' : 'باز (قطع)';
        badgeTone = comp.closed ? 'emerald' : 'neutral';
      }
    }

    const pillBg: Record<typeof badgeTone, string> = {
      neutral: '#1e293b',
      amber: '#b45309',
      emerald: '#047857',
      rose: '#be123c',
      cyan: '#0e7490',
    };

    return (
      <g key={comp.id}>
        <g
          transform={`translate(${comp.x}, ${comp.y}) rotate(${comp.rotation})`}
          onPointerDown={(e) => {
            e.stopPropagation();
            if (wiringFrom) return;
            const pt = clientToSvg(e.clientX, e.clientY);
            setSelectedCompId(comp.id);
            setSelectedWireId(null);
            setDragging({
              compId: comp.id,
              offsetX: pt.x - comp.x,
              offsetY: pt.y - comp.y,
              moved: false,
            });
          }}
          onClick={(e) => {
            e.stopPropagation();
            if (dragging?.moved) return;
            setSelectedCompId(comp.id);
            setSelectedWireId(null);
            // Direct tactile click on switch or supply rocker toggles it immediately!
            if (comp.type === 'switch') {
              updateComp(comp.id, { closed: !comp.closed });
            }
          }}
          className="cursor-grab active:cursor-grabbing"
        >
          {/* Selection Halo */}
          {isSelected && (
            <rect
              x={comp.type === 'ground' ? -22 : -44}
              y={comp.type === 'ground' ? -26 : -28}
              width={comp.type === 'ground' ? 44 : 88}
              height={comp.type === 'ground' ? 50 : 56}
              rx="12"
              fill="rgba(79,70,229,0.09)"
              stroke="#4f46e5"
              strokeWidth="2"
              strokeDasharray="5 3"
            />
          )}

          {/* Terminal Leads (except ground) */}
          {comp.type !== 'ground' && (
            <>
              <line x1="-48" y1="0" x2="-28" y2="0" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
              <line x1="28" y1="0" x2="48" y2="0" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
            </>
          )}

          {/* Component Specific Tactile Illustration */}
          {comp.type === 'battery' && (
            <g>
              {tel?.shorted && <circle cx="0" cy="0" r="34" fill="rgba(239,68,68,0.28)" />}
              <rect x="-26" y="-17" width="52" height="34" rx="6" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
              <rect x="-26" y="-17" width="16" height="34" rx="4" fill="#d97706" />
              <rect x="-31" y="-7" width="5" height="14" rx="2" fill="#f59e0b" />
              <text x="-18" y="4" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff">+</text>
              <text x="16" y="4" textAnchor="middle" fontSize="14" fontWeight="900" fill="#94a3b8">−</text>
              <text x="2" y="-3" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#fef3c7">
                {comp.voltage ?? 9}V
              </text>
              <text x="2" y="9" textAnchor="middle" fontSize="7" fontWeight="700" fill="#94a3b8">
                r={comp.internalR ?? 0.5}Ω
              </text>
            </g>
          )}

          {comp.type === 'dc_supply' && (
            <g>
              <rect x="-30" y="-22" width="60" height="44" rx="7" fill="#f8fafc" stroke="#334155" strokeWidth="2.2" />
              <rect x="-24" y="-16" width="34" height="16" rx="3" fill="#0f172a" />
              <text x="-7" y="-5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill={comp.powerOn === false ? '#64748b' : '#34d399'} fontFamily="monospace">
                {comp.powerOn === false ? 'OFF' : `${(comp.voltage ?? 12).toFixed(1)}V`}
              </text>
              <rect x="14" y="-15" width="11" height="14" rx="2" fill={comp.powerOn === false ? '#94a3b8' : '#ef4444'} />
              <circle cx="-18" cy="11" r="4" fill="#dc2626" />
              <circle cx="18" cy="11" r="4" fill="#1e293b" />
              <text x="-18" y="13.5" textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#fff">+</text>
              <text x="18" y="13.5" textAnchor="middle" fontSize="8" fontWeight="900" fill="#fff">−</text>
              <text x="0" y="14" textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#475569">DC</text>
            </g>
          )}

          {comp.type === 'ac_supply' && (
            <g>
              <rect x="-30" y="-22" width="60" height="44" rx="7" fill="#fffbeb" stroke="#b45309" strokeWidth="2.2" />
              <rect x="-24" y="-16" width="48" height="20" rx="3" fill="#0f172a" />
              <path
                d="M -18 -6 Q -12 -14 -6 -6 T 6 -6 T 18 -6"
                fill="none"
                stroke={comp.powerOn === false ? '#475569' : '#fbbf24'}
                strokeWidth="2"
              />
              <text x="0" y="15" textAnchor="middle" fontSize="8" fontWeight="900" fill="#92400e">
                AC {comp.voltage ?? 12}V · {comp.frequency ?? 1}Hz
              </text>
            </g>
          )}

          {comp.type === 'ground' && (
            <g>
              <line x1="0" y1="-24" x2="0" y2="-2" stroke="#475569" strokeWidth="3" />
              <line x1="-16" y1="-2" x2="16" y2="-2" stroke="#0f172a" strokeWidth="3" className="dark:stroke-slate-200" />
              <line x1="-10" y1="5" x2="10" y2="5" stroke="#0f172a" strokeWidth="2.6" className="dark:stroke-slate-200" />
              <line x1="-4" y1="12" x2="4" y2="12" stroke="#0f172a" strokeWidth="2.2" className="dark:stroke-slate-200" />
            </g>
          )}

          {comp.type === 'resistor' && (() => {
            const [b1, b2, b3] = getResistorBands(comp.resistance ?? 100);
            return (
              <g>
                {tel?.overheated && <rect x="-32" y="-18" width="64" height="36" rx="10" fill="rgba(239,68,68,0.28)" />}
                <rect x="-28" y="-12" width="56" height="24" rx="7" fill="#fef3c7" stroke="#92400e" strokeWidth="2" />
                <rect x="-16" y="-11" width="5" height="22" fill={b1} />
                <rect x="-6" y="-11" width="5" height="22" fill={b2} />
                <rect x="4" y="-11" width="5" height="22" fill={b3} />
                <rect x="15" y="-11" width="4" height="22" fill="#d97706" />
              </g>
            );
          })()}

          {comp.type === 'capacitor' && (() => {
            const vc = tel?.voltage ?? 0;
            const chargeFrac = Math.min(1, Math.abs(vc) / 12);
            const posLeft = vc >= 0;
            return (
              <g>
                <rect x="-12" y="-22" width="7" height="44" rx="2" fill={chargeFrac > 0.05 ? (posLeft ? '#ef4444' : '#0284c7') : '#334155'} />
                <rect x="5" y="-22" width="7" height="44" rx="2" fill={chargeFrac > 0.05 ? (posLeft ? '#0284c7' : '#ef4444') : '#334155'} />
                <rect x="-5" y="-18" width="10" height="36" fill="rgba(14,165,233,0.14)" />
                <line x1="-28" y1="0" x2="-12" y2="0" stroke="#475569" strokeWidth="3" />
                <line x1="12" y1="0" x2="28" y2="0" stroke="#475569" strokeWidth="3" />
                {chargeFrac > 0.08 && (
                  <>
                    <text x="-18" y="-12" textAnchor="middle" fontSize="11" fontWeight="900" fill={posLeft ? '#dc2626' : '#0284c7'}>
                      {posLeft ? '+' : '−'}
                    </text>
                    <text x="19" y="-12" textAnchor="middle" fontSize="11" fontWeight="900" fill={posLeft ? '#0284c7' : '#dc2626'}>
                      {posLeft ? '−' : '+'}
                    </text>
                  </>
                )}
              </g>
            );
          })()}

          {comp.type === 'inductor' && (() => {
            const fieldAlpha = Math.min(0.85, Math.abs(tel?.current ?? 0) * 0.7);
            return (
              <g>
                {fieldAlpha > 0.06 && (
                  <>
                    <ellipse cx="0" cy="0" rx="28" ry="20" fill="none" stroke="#8b5cf6" strokeWidth="1.8" strokeDasharray="4 3" opacity={fieldAlpha} />
                    <ellipse cx="0" cy="0" rx="34" ry="26" fill="none" stroke="#8b5cf6" strokeWidth="1.2" strokeDasharray="3 4" opacity={fieldAlpha * 0.65} />
                  </>
                )}
                <path
                  d="M -28 0 C -28 -16 -14 -16 -14 0 C -14 -16 0 -16 0 0 C 0 -16 14 -16 14 0 C 14 -16 28 -16 28 0"
                  fill="none"
                  stroke="#d97706"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <line x1="-24" y1="8" x2="24" y2="8" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" />
              </g>
            );
          })()}

          {comp.type === 'lamp' && (() => {
            const b = tel?.brightness ?? 0;
            return (
              <g>
                {b > 0.04 && (
                  <>
                    <circle cx="0" cy="0" r={24 + b * 24} fill={`rgba(250, 204, 21, ${(0.12 + b * 0.42).toFixed(2)})`} />
                    <circle cx="0" cy="0" r={18 + b * 10} fill={`rgba(254, 240, 138, ${(0.25 + b * 0.55).toFixed(2)})`} />
                  </>
                )}
                <circle
                  cx="0"
                  cy="0"
                  r="20"
                  fill={b > 0.05 ? '#fef9c3' : '#f1f5f9'}
                  stroke={b > 0.05 ? '#ca8a04' : '#475569'}
                  strokeWidth="2.2"
                />
                <path
                  d="M -12 8 L -6 -6 L 0 5 L 6 -6 L 12 8"
                  fill="none"
                  stroke={b > 0.05 ? '#ea580c' : '#64748b'}
                  strokeWidth={b > 0.05 ? '2.6' : '1.8'}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            );
          })()}

          {comp.type === 'fuse' && (() => {
            const heat = tel?.fuseHeat ?? 0;
            return (
              <g>
                <rect x="-26" y="-11" width="52" height="22" rx="4" fill={isBlown ? '#fee2e2' : '#f8fafc'} stroke={isBlown ? '#dc2626' : '#475569'} strokeWidth="2" />
                <rect x="-26" y="-11" width="9" height="22" rx="2" fill="#94a3b8" />
                <rect x="17" y="-11" width="9" height="22" rx="2" fill="#94a3b8" />
                {isBlown ? (
                  <>
                    <line x1="-17" y1="0" x2="-4" y2="-4" stroke="#dc2626" strokeWidth="2.4" />
                    <line x1="4" y1="4" x2="17" y2="0" stroke="#dc2626" strokeWidth="2.4" />
                  </>
                ) : (
                  <path
                    d="M -17 0 Q -8 -7 0 0 T 17 0"
                    fill="none"
                    stroke={heat > 0.2 ? '#ef4444' : '#f59e0b'}
                    strokeWidth={2 + heat * 2}
                  />
                )}
              </g>
            );
          })()}

          {comp.type === 'diode' && (
            <g>
              <rect x="-24" y="-14" width="48" height="28" rx="5" fill="#1e293b" stroke={tel?.conducting ? '#10b981' : '#475569'} strokeWidth="2.2" />
              <polygon points="-10,-9 -10,9 9,0" fill={tel?.conducting ? '#34d399' : '#94a3b8'} />
              <rect x="11" y="-13" width="5" height="26" fill="#e2e8f0" />
            </g>
          )}

          {comp.type === 'led' && (() => {
            const pal = ledPalette[comp.ledColor ?? 'emerald'];
            const b = tel?.brightness ?? 0;
            return (
              <g>
                {b > 0.05 && <circle cx="0" cy="0" r={18 + b * 20} fill={pal.glow} opacity={0.25 + b * 0.55} />}
                <circle cx="0" cy="0" r="16" fill={b > 0.05 ? pal.fill : '#e2e8f0'} stroke={pal.fill} strokeWidth="2.2" />
                <polygon points="-7,-7 -7,7 7,0" fill="#ffffff" opacity={b > 0.05 ? 0.95 : 0.7} />
                <line x1="7" y1="-7" x2="7" y2="7" stroke="#ffffff" strokeWidth="2.4" />
              </g>
            );
          })()}

          {comp.type === 'switch' && (
            <g>
              <rect x="-26" y="-14" width="52" height="28" rx="6" fill="#f8fafc" stroke={comp.closed ? '#0d9488' : '#64748b'} strokeWidth="2" />
              <circle cx="-14" cy="4" r="4" fill="#334155" />
              <circle cx="14" cy="4" r="4" fill="#334155" />
              <line
                x1="-14"
                y1="4"
                x2={comp.closed ? '14' : '11'}
                y2={comp.closed ? '4' : '-13'}
                stroke={comp.closed ? '#0d9488' : '#e11d48'}
                strokeWidth="4"
                strokeLinecap="round"
              />
            </g>
          )}

          {comp.type === 'ammeter' && (
            <g>
              <circle cx="0" cy="0" r="22" fill="#ecfeff" stroke="#0891b2" strokeWidth="2.4" />
              <g transform={`rotate(${-comp.rotation})`}>
                <text x="0" y="-4" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0e7490">A</text>
                <text x="0" y="10" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#0f172a" fontFamily="monospace">
                  {formatCurrent(Math.abs(tel?.current ?? 0))}
                </text>
              </g>
            </g>
          )}

          {comp.type === 'voltmeter' && (
            <g>
              <circle cx="0" cy="0" r="22" fill="#f5f3ff" stroke="#7c3aed" strokeWidth="2.4" />
              <g transform={`rotate(${-comp.rotation})`}>
                <text x="0" y="-4" textAnchor="middle" fontSize="11" fontWeight="900" fill="#6d28d9">V</text>
                <text x="0" y="10" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#0f172a" fontFamily="monospace">
                  {formatVoltage(Math.abs(tel?.voltage ?? 0))}
                </text>
              </g>
            </g>
          )}
        </g>

        {/* Floating Engineering Callout & Live Telemetry Pill (Unrotated for clean readability!) */}
        {showCallouts && comp.type !== 'ground' && comp.type !== 'ammeter' && comp.type !== 'voltmeter' && (
          <g pointerEvents="none">
            <text
              x={comp.x}
              y={comp.y - (comp.rotation % 180 === 90 ? 54 : 30)}
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="800"
              className="fill-slate-700 dark:fill-slate-200"
            >
              {comp.label}
            </text>
            {badgeText && (
              <g transform={`translate(${comp.x}, ${comp.y + (comp.rotation % 180 === 90 ? 58 : 34)})`}>
                <rect
                  x={-Math.max(30, badgeText.length * 3.7 + 10)}
                  y="-10"
                  width={Math.max(60, badgeText.length * 7.4 + 20)}
                  height="19"
                  rx="9.5"
                  fill={pillBg[badgeTone]}
                />
                <text
                  x="0"
                  y="3"
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="800"
                  fill="#ffffff"
                  fontFamily="monospace"
                >
                  {badgeText}
                </text>
              </g>
            )}
          </g>
        )}

        {/* Clickable Terminal Pins */}
        {pins.map((pin) => {
          const pos = getPinPosition(comp, pin);
          const isStart = wiringFrom?.compId === comp.id && wiringFrom?.pin === pin;
          return (
            <g
              key={`${comp.id}-pin-${pin}`}
              onClick={(e) => handlePinClick(e, comp.id, pin)}
              className="cursor-crosshair"
            >
              <circle cx={pos.x} cy={pos.y} r="10" fill="transparent" />
              <circle
                cx={pos.x}
                cy={pos.y}
                r={isStart ? 6.5 : 4.8}
                fill={isStart ? '#4f46e5' : '#ffffff'}
                stroke={isStart ? '#ffffff' : '#0f172a'}
                strokeWidth="2.2"
              />
            </g>
          );
        })}
      </g>
    );
  };

  // Oscilloscope SVG calculations
  const scopeMaxV = Math.max(2, ...scopeHistory.map((s) => Math.abs(s.v))) * 1.15;
  const scopeMaxI = Math.max(0.05, ...scopeHistory.map((s) => Math.abs(s.i))) * 1.15;
  const scopeVPoints = scopeHistory
    .map((s, idx) => {
      const x = 32 + (idx / Math.max(1, scopeHistory.length - 1)) * 310;
      const y = 64 - (s.v / scopeMaxV) * 48;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const scopeIPoints = scopeHistory
    .map((s, idx) => {
      const x = 32 + (idx / Math.max(1, scopeHistory.length - 1)) * 310;
      const y = 64 - (s.i / scopeMaxI) * 48;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="space-y-4 pb-10">
      {/* Top Studio Header Bar (How It's Wired Engineering Workbench Aesthetic) */}
      <div className="rounded-3xl border border-amber-200/80 dark:border-slate-700/80 bg-gradient-to-l from-amber-50/90 via-white to-cyan-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/60 p-4 sm:p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 text-white flex items-center justify-center shadow-md">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                  آزمایشگاه آزاد مدارساز (Circuit Studio)
                </h1>
                <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  شبیه‌ساز واقعی MNA
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                قطعات را روی میز کار بگذارید، با کلیک روی پایه‌ها (●) سیم بکشید، کلیدها را بزنید و رفتار مدار و اسیلوسکوپ را زنده ببینید!
              </p>
            </div>
          </div>

          {/* Global Simulation Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold text-white shadow-sm cursor-pointer transition-all ${
                running ? 'bg-teal-600 hover:bg-teal-700' : 'bg-amber-600 hover:bg-amber-700'
              }`}
            >
              {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {running ? 'شبیه‌سازی فعال' : 'متوقف‌شده'}
            </button>

            <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-0.5 text-[11px] font-bold" dir="ltr">
              {([0.25, 1, 2] as const).map((sp) => (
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
              onClick={() => setElectronFlow((e) => !e)}
              title="تغییر نمایش جهت جریان قراردادی (+ به −) یا حرکت الکترون‌ها (− به +)"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-indigo-400 cursor-pointer"
            >
              <Activity className="w-3.5 h-3.5 text-amber-500" />
              {electronFlow ? 'حرکت الکترون (− به +)' : 'جریان قراردادی (+ به −)'}
            </button>

            <button
              type="button"
              onClick={() => setShowCallouts((v) => !v)}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              برچسب‌ها
            </button>

            <button
              type="button"
              onClick={handleResetSim}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-rose-400 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              ریست زمان
            </button>
          </div>
        </div>
      </div>

      {/* Component Parts Bin (Palette) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 shadow-sm space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200 ml-1">
              افزودن قطعه به مدار:
            </span>
            {(
              [
                { id: 'all', label: 'همه (۱۴ قطعه)' },
                { id: 'sources', label: 'منابع تغذیه' },
                { id: 'passives', label: 'مقاومت، خازن، لامپ، فیوز' },
                { id: 'control', label: 'دیود، LED، کلید' },
                { id: 'meters', label: 'ابزار اندازه‌گیری' },
              ] as const
            ).map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setPaletteGroup(g.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                  paletteGroup === g.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>

          {wiringFrom && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-bold animate-pulse">
              <Cable className="w-3.5 h-3.5" />
              حالت سیم‌کشی فعال: روی پایه مقصد کلیک کنید (یا Esc برای لغو)
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {visibleCatalog.map((item) => (
            <button
              key={item.type}
              type="button"
              onClick={() => handleAddComponent(item.type)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/70 hover:border-indigo-400 hover:bg-indigo-50/70 dark:hover:bg-indigo-950/50 text-xs font-bold text-slate-700 dark:text-slate-200 transition-all cursor-pointer"
            >
              <PaletteMiniIcon type={item.type} />
              <span>{item.nameFa}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Workbench Grid: Left/Center Canvas + Right Inspector & Live Oscilloscope */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Interactive Blueprint Canvas (8 cols) */}
        <div className="xl:col-span-8 space-y-3">
          {/* Active Alerts (Blown Fuse / Short Circuit — How It's Wired recovery style!) */}
          {(solverView.hasShortCircuit || blownFuseComps.length > 0) && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/60 px-4 py-2.5 text-xs font-bold text-rose-800 dark:text-rose-200">
              <div className="flex items-center gap-2">
                {blownFuseComps.length > 0 ? (
                  <Flame className="w-4 h-4 text-rose-600 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                <span>
                  {blownFuseComps.length > 0
                    ? 'فیوز ایمنی به‌دلیل جریان بیش از حد مجاز ذوب شد و مدار را قطع کرد!'
                    : 'هشدار اتصال کوتاه! جریان منبع بسیار بالاست — مقاومت یا بار به مدار اضافه کنید یا کلید را قطع نمایید.'}
                </span>
              </div>
              {blownFuseComps.length > 0 && (
                <button
                  type="button"
                  onClick={() => blownFuseComps.forEach((f) => handleReplaceFuse(f.id))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  تعویض فیوز سوخته
                </button>
              )}
            </div>
          )}

          {/* Canvas Container */}
          <div className="relative rounded-3xl border-2 border-amber-200/90 dark:border-slate-700 bg-[#fbf8f1] dark:bg-[#0b1220] overflow-hidden shadow-md">
            {/* Quick Canvas Floating Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b border-amber-200/70 dark:border-slate-800 bg-amber-50/70 dark:bg-slate-900/80 text-[11px] font-bold">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <span>قطعات: {components.length}</span>
                <span>•</span>
                <span>سیم‌ها: {wires.length}</span>
                <span>•</span>
                <span dir="ltr" className="font-mono text-indigo-700 dark:text-indigo-300">
                  t = {solverView.time.toFixed(1)} s
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!selectedCompId}
                  onClick={handleRotateSelected}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 disabled:opacity-40 text-slate-700 dark:text-slate-200 hover:border-indigo-400 cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  چرخش ۹۰° (R)
                </button>
                <button
                  type="button"
                  disabled={!selectedCompId && !selectedWireId}
                  onClick={handleDeleteSelected}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 disabled:opacity-40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  حذف (Del)
                </button>
              </div>
            </div>

            {/* Interactive SVG Circuit Stage (LTR coordinates for crisp schematics) */}
            <div dir="ltr" className="w-full overflow-x-auto select-none touch-none">
              <svg
                ref={svgRef}
                viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
                className="w-full h-auto min-w-[620px] block"
                onPointerMove={handleSvgPointerMove}
                onPointerUp={handleSvgPointerUp}
                onClick={() => {
                  setWiringFrom(null);
                  setSelectedWireId(null);
                }}
              >
                <defs>
                  <pattern id="circuitGrid" width={GRID_SIZE} height={GRID_SIZE} patternUnits="userSpaceOnUse">
                    <path
                      d={`M ${GRID_SIZE} 0 L 0 0 0 ${GRID_SIZE}`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="0.6"
                      className="text-amber-900/10 dark:text-sky-400/10"
                    />
                    <circle cx="0" cy="0" r="1" className="fill-amber-900/20 dark:fill-sky-400/20" />
                  </pattern>
                </defs>

                <rect x="0" y="0" width={CANVAS_W} height={CANVAS_H} fill="url(#circuitGrid)" />

                {/* Rendered Insulated Wires with Animated Current Dashes */}
                {wires.map((w) => {
                  const c1 = components.find((c) => c.id === w.fromComp);
                  const c2 = components.find((c) => c.id === w.toComp);
                  if (!c1 || !c2) return null;
                  const p1 = getPinPosition(c1, w.fromPin);
                  const p2 = getPinPosition(c2, w.toPin);
                  const pathD = computeWirePath(p1.x, p1.y, p2.x, p2.y);

                  const vNode = solverView.nodeVoltages[`${w.fromComp}:${w.fromPin}`] ?? 0;
                  const iWire = solverView.wireCurrents[w.id] ?? 0;
                  const absI = Math.abs(iWire);
                  const isSel = selectedWireId === w.id;

                  // Wire jacket color inspired by How It's Wired (warm brown/amber for live potential, blue for neutral/ground)
                  const jacketColor = isSel
                    ? '#4f46e5'
                    : absI > 12
                    ? '#dc2626'
                    : vNode > 1.5
                    ? '#b45309'
                    : vNode < -1.5
                    ? '#7c3aed'
                    : '#0284c7';

                  // Flow sign: conventional vs electron flow
                  const flowSign = (iWire >= 0 ? 1 : -1) * (electronFlow ? -1 : 1);
                  const speedScale = Math.min(4.5, 0.7 + Math.log10(1 + absI * 18) * 2.2);
                  const dashOffset = -flowSign * dashPhase * speedScale;

                  return (
                    <g
                      key={w.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedWireId(w.id);
                        setSelectedCompId(null);
                      }}
                      className="cursor-pointer"
                    >
                      {/* Wide invisible click hitbox */}
                      <path d={pathD} fill="none" stroke="transparent" strokeWidth="14" />
                      {/* Outer cable jacket */}
                      <path
                        d={pathD}
                        fill="none"
                        stroke={jacketColor}
                        strokeWidth={isSel ? 6 : 4.2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      {/* Animated directional current dashes (yellow for conventional, cyan for electrons) */}
                      {absI > 0.0008 && (
                        <path
                          d={pathD}
                          fill="none"
                          stroke={electronFlow ? '#38bdf8' : '#fde047'}
                          strokeWidth="2.4"
                          strokeDasharray="6 10"
                          strokeDashoffset={dashOffset}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      )}
                    </g>
                  );
                })}

                {/* Active Wire Preview while Connecting Two Pins */}
                {wiringFrom && cursorSvg && (() => {
                  const srcComp = components.find((c) => c.id === wiringFrom.compId);
                  if (!srcComp) return null;
                  const p1 = getPinPosition(srcComp, wiringFrom.pin);
                  const previewD = computeWirePath(p1.x, p1.y, cursorSvg.x, cursorSvg.y);
                  return (
                    <path
                      d={previewD}
                      fill="none"
                      stroke="#4f46e5"
                      strokeWidth="3"
                      strokeDasharray="6 4"
                      pointerEvents="none"
                    />
                  );
                })()}

                {/* Rendered Components */}
                {components.map((comp) => renderComponentSvg(comp))}
              </svg>
            </div>
          </div>

          {/* Preset Description Strip */}
          {CIRCUIT_PRESETS.find((p) => p.id === activePresetId) && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3 text-xs text-slate-600 dark:text-slate-300 leading-6 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold text-slate-800 dark:text-white">
                  {CIRCUIT_PRESETS.find((p) => p.id === activePresetId)?.title}:{' '}
                </span>
                {CIRCUIT_PRESETS.find((p) => p.id === activePresetId)?.description}
              </div>
            </div>
          )}
        </div>

        {/* Right Side Panel: Inspector + Live Oscilloscope (4 cols) */}
        <div className="xl:col-span-4 space-y-4">
          {/* Inspector Card (Tabs: Controls / Maths / Guide — How It's Wired pattern) */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
            <div className="grid grid-cols-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 text-xs font-extrabold">
              <button
                type="button"
                onClick={() => setInspectorTab('controls')}
                className={`py-3 flex items-center justify-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
                  inspectorTab === 'controls'
                    ? 'border-indigo-600 text-indigo-700 dark:text-indigo-300 bg-white dark:bg-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                تنظیمات قطعه
              </button>
              <button
                type="button"
                onClick={() => setInspectorTab('maths')}
                className={`py-3 flex items-center justify-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
                  inspectorTab === 'maths'
                    ? 'border-indigo-600 text-indigo-700 dark:text-indigo-300 bg-white dark:bg-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Sigma className="w-3.5 h-3.5" />
                فرمول زنده
              </button>
              <button
                type="button"
                onClick={() => setInspectorTab('guide')}
                className={`py-3 flex items-center justify-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
                  inspectorTab === 'guide'
                    ? 'border-indigo-600 text-indigo-700 dark:text-indigo-300 bg-white dark:bg-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                راهنما
              </button>
            </div>

            <div className="p-4 space-y-4">
              {inspectorTab === 'controls' && (
                <>
                  {selectedWire ? (
                    <div className="space-y-3.5 py-2">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-sm font-black text-slate-900 dark:text-white">
                            گره و سیم انتخاب‌شده
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {components.find((c) => c.id === selectedWire.fromComp)?.label ?? selectedWire.fromComp}
                            {' ←→ '}
                            {components.find((c) => c.id === selectedWire.toComp)?.label ?? selectedWire.toComp}
                          </div>
                        </div>
                        <span className="text-[10.5px] font-extrabold px-2.5 py-1 rounded-full bg-indigo-100 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                          پروب گره
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-center" dir="ltr">
                        <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 p-2.5">
                          <div className="text-[10px] font-bold text-amber-700 dark:text-amber-300" dir="rtl">
                            پتانسیل گره نسبت به زمین
                          </div>
                          <div className="text-sm font-black font-mono text-slate-900 dark:text-white mt-0.5">
                            {formatVoltage(selectedWireNodeVoltage ?? 0)}
                          </div>
                        </div>
                        <div className="rounded-xl bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-200/80 dark:border-cyan-800/60 p-2.5">
                          <div className="text-[10px] font-bold text-cyan-700 dark:text-cyan-300" dir="rtl">
                            جریان عبوری سیم
                          </div>
                          <div className="text-sm font-black font-mono text-slate-900 dark:text-white mt-0.5">
                            {formatCurrent(Math.abs(solverView.wireCurrents[selectedWire.id] ?? 0))}
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 p-2.5 text-xs">
                        <MathTex
                          tex={`V_{\\text{node}} - V_{\\text{GND}} = ${(selectedWireNodeVoltage ?? 0).toFixed(2)}\\;\\text{V}`}
                          block
                        />
                      </div>

                      <p className="text-[11.5px] text-slate-500 dark:text-slate-400 leading-5">
                        همه نقاط متصل به یک سیم بدون مقاومت هم‌پتانسیل هستند؛ این عدد پتانسیل دقیق گره نسبت به گره مرجع زمین (۰ ولت) است.
                      </p>

                      <button
                        type="button"
                        onClick={handleDeleteSelected}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        حذف این سیم
                      </button>
                    </div>
                  ) : !selectedComp ? (
                    <div className="text-center py-6 text-xs text-slate-500 dark:text-slate-400">
                      روی یکی از قطعات مدار کلیک کنید تا مقادیر زنده و اسلایدرهای تنظیم آن نمایش داده شود.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-sm font-black text-slate-900 dark:text-white">
                            {selectedComp.label}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {COMPONENT_CATALOG.find((x) => x.type === selectedComp.type)?.nameFa}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={handleRotateSelected}
                            title="چرخش ۹۰ درجه"
                            className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                          >
                            <RotateCw className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={handleDeleteSelected}
                            title="حذف قطعه"
                            className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Live Telemetry Cards */}
                      {selectedTel && selectedComp.type !== 'ground' && (
                        <div className="grid grid-cols-3 gap-2 text-center" dir="ltr">
                          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/70 dark:border-amber-800/60 p-2">
                            <div className="text-[10px] font-bold text-amber-700 dark:text-amber-300" dir="rtl">ولتاژ (V)</div>
                            <div className="text-xs font-black font-mono text-slate-900 dark:text-white mt-0.5">
                              {formatVoltage(selectedTel.voltage)}
                            </div>
                          </div>
                          <div className="rounded-xl bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-200/70 dark:border-cyan-800/60 p-2">
                            <div className="text-[10px] font-bold text-cyan-700 dark:text-cyan-300" dir="rtl">جریان (I)</div>
                            <div className="text-xs font-black font-mono text-slate-900 dark:text-white mt-0.5">
                              {formatCurrent(selectedTel.current)}
                            </div>
                          </div>
                          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-800/60 p-2">
                            <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300" dir="rtl">توان (P)</div>
                            <div className="text-xs font-black font-mono text-slate-900 dark:text-white mt-0.5">
                              {formatPower(Math.abs(selectedTel.power))}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Parameter Sliders & Controls */}
                      <div className="space-y-3 pt-1">
                        {(selectedComp.type === 'battery' ||
                          selectedComp.type === 'dc_supply' ||
                          selectedComp.type === 'ac_supply') && (
                          <>
                            {selectedComp.type !== 'battery' && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateComp(selectedComp.id, { powerOn: selectedComp.powerOn === false })
                                }
                                className={`w-full py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                                  selectedComp.powerOn === false
                                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                }`}
                              >
                                <Power className="w-3.5 h-3.5" />
                                {selectedComp.powerOn === false ? 'منبع خاموش است (کلیک برای روشن)' : 'منبع روشن است'}
                              </button>
                            )}

                            <div className="space-y-1">
                              <div className="flex justify-between text-xs font-bold">
                                <span>
                                  {selectedComp.type === 'ac_supply'
                                    ? 'دامنه ولتاژ پیک (Vmax)'
                                    : selectedComp.type === 'battery'
                                    ? 'نیروی محرکه باتری (ε)'
                                    : 'ولتاژ خروجی منبع'}
                                </span>
                                <span dir="ltr" className="font-mono text-indigo-600 dark:text-indigo-400">
                                  {(selectedComp.voltage ?? 12).toFixed(1)} V
                                </span>
                              </div>
                              <input
                                type="range"
                                dir="ltr"
                                min={1}
                                max={30}
                                step={0.5}
                                value={selectedComp.voltage ?? 12}
                                onChange={(e) => updateComp(selectedComp.id, { voltage: parseFloat(e.target.value) })}
                                className="w-full accent-indigo-600"
                              />
                            </div>
                          </>
                        )}

                        {selectedComp.type === 'battery' && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs font-bold">
                              <span>مقاومت درونی باتری (r)</span>
                              <span dir="ltr" className="font-mono text-amber-600 dark:text-amber-400">
                                {(selectedComp.internalR ?? 0.5).toFixed(1)} Ω
                              </span>
                            </div>
                            <input
                              type="range"
                              dir="ltr"
                              min={0}
                              max={5}
                              step={0.1}
                              value={selectedComp.internalR ?? 0.5}
                              onChange={(e) => updateComp(selectedComp.id, { internalR: parseFloat(e.target.value) })}
                              className="w-full accent-amber-600"
                            />
                          </div>
                        )}

                        {selectedComp.type === 'ac_supply' && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs font-bold">
                              <span>بسامد موج سینوسی (f)</span>
                              <span dir="ltr" className="font-mono text-amber-600 dark:text-amber-400">
                                {(selectedComp.frequency ?? 1).toFixed(1)} Hz
                              </span>
                            </div>
                            <input
                              type="range"
                              dir="ltr"
                              min={0.2}
                              max={5}
                              step={0.2}
                              value={selectedComp.frequency ?? 1}
                              onChange={(e) => updateComp(selectedComp.id, { frequency: parseFloat(e.target.value) })}
                              className="w-full accent-amber-600"
                            />
                          </div>
                        )}

                        {(selectedComp.type === 'resistor' || selectedComp.type === 'lamp') && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs font-bold">
                              <span>{selectedComp.type === 'lamp' ? 'مقاومت رشته لامپ' : 'مقدار مقاومت (R)'}</span>
                              <span dir="ltr" className="font-mono text-indigo-600 dark:text-indigo-400">
                                {selectedComp.resistance ?? 100} Ω
                              </span>
                            </div>
                            <input
                              type="range"
                              dir="ltr"
                              min={selectedComp.type === 'lamp' ? 4 : 5}
                              max={selectedComp.type === 'lamp' ? 100 : 2000}
                              step={selectedComp.type === 'lamp' ? 1 : 5}
                              value={selectedComp.resistance ?? 100}
                              onChange={(e) => updateComp(selectedComp.id, { resistance: parseFloat(e.target.value) })}
                              className="w-full accent-indigo-600"
                            />
                          </div>
                        )}

                        {selectedComp.type === 'capacitor' && (
                          <div className="space-y-2">
                            <div className="space-y-1">
                              <div className="flex justify-between text-xs font-bold">
                                <span>ظرفیت خازن (C)</span>
                                <span dir="ltr" className="font-mono text-cyan-600 dark:text-cyan-400">
                                  {selectedComp.capacitance ?? 1000} μF
                                </span>
                              </div>
                              <input
                                type="range"
                                dir="ltr"
                                min={100}
                                max={5000}
                                step={100}
                                value={selectedComp.capacitance ?? 1000}
                                onChange={(e) => updateComp(selectedComp.id, { capacitance: parseFloat(e.target.value) })}
                                className="w-full accent-cyan-600"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                solverRef.current = {
                                  ...solverRef.current,
                                  capVoltages: { ...solverRef.current.capVoltages, [selectedComp.id]: 0 },
                                };
                              }}
                              className="w-full py-1.5 rounded-xl bg-cyan-50 hover:bg-cyan-100 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800 text-xs font-bold cursor-pointer"
                            >
                              تخلیه فوری بار خازن (Vc = 0)
                            </button>
                          </div>
                        )}

                        {selectedComp.type === 'inductor' && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs font-bold">
                              <span>ضریب خودالقایی (L)</span>
                              <span dir="ltr" className="font-mono text-violet-600 dark:text-violet-400">
                                {selectedComp.inductance ?? 500} mH
                              </span>
                            </div>
                            <input
                              type="range"
                              dir="ltr"
                              min={100}
                              max={3000}
                              step={100}
                              value={selectedComp.inductance ?? 500}
                              onChange={(e) => updateComp(selectedComp.id, { inductance: parseFloat(e.target.value) })}
                              className="w-full accent-violet-600"
                            />
                          </div>
                        )}

                        {selectedComp.type === 'fuse' && (
                          <div className="space-y-2.5">
                            <div className="space-y-1">
                              <div className="flex justify-between text-xs font-bold">
                                <span>حداکثر جریان مجاز فیوز</span>
                                <span dir="ltr" className="font-mono text-amber-600 dark:text-amber-400">
                                  {(selectedComp.maxCurrent ?? 1.5).toFixed(1)} A
                                </span>
                              </div>
                              <input
                                type="range"
                                dir="ltr"
                                min={0.2}
                                max={5}
                                step={0.1}
                                value={selectedComp.maxCurrent ?? 1.5}
                                onChange={(e) => updateComp(selectedComp.id, { maxCurrent: parseFloat(e.target.value) })}
                                className="w-full accent-amber-600"
                              />
                            </div>
                            {(selectedComp.blown || solverView.blownFuses[selectedComp.id]) && (
                              <button
                                type="button"
                                onClick={() => handleReplaceFuse(selectedComp.id)}
                                className="w-full py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer flex items-center justify-center gap-1.5"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                                جایگذاری فیوز سالم جدید
                              </button>
                            )}
                          </div>
                        )}

                        {selectedComp.type === 'switch' && (
                          <button
                            type="button"
                            onClick={() => updateComp(selectedComp.id, { closed: !selectedComp.closed })}
                            className={`w-full py-2.5 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                              selectedComp.closed
                                ? 'bg-teal-600 hover:bg-teal-700 text-white'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            {selectedComp.closed ? 'کلید بسته است (برای قطع کلیک کنید)' : 'کلید باز است (برای وصل کلیک کنید)'}
                          </button>
                        )}

                        {selectedComp.type === 'led' && (
                          <div className="space-y-1.5">
                            <div className="text-xs font-bold">رنگ دیود نورانی (LED):</div>
                            <div className="grid grid-cols-4 gap-1.5">
                              {(['emerald', 'red', 'amber', 'cyan'] as LedColor[]).map((clr) => (
                                <button
                                  key={clr}
                                  type="button"
                                  onClick={() => updateComp(selectedComp.id, { ledColor: clr })}
                                  className={`py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                                    (selectedComp.ledColor ?? 'emerald') === clr
                                      ? 'border-indigo-500 ring-2 ring-indigo-500/30 bg-indigo-50 dark:bg-indigo-950/60'
                                      : 'border-slate-200 dark:border-slate-700'
                                  }`}
                                >
                                  {ledPalette[clr].label}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {(selectedComp.type === 'diode' || selectedComp.type === 'led' || selectedComp.type === 'battery') && (
                          <button
                            type="button"
                            onClick={() => {
                              const cid = selectedComp.id;
                              updateComp(cid, {
                                rotation: (((selectedComp.rotation + 180) % 360) as 0 | 90 | 180 | 270),
                              });
                              setWires((prev) =>
                                prev.map((w) => ({
                                  ...w,
                                  fromPin: w.fromComp === cid ? (w.fromPin === 0 ? 1 : 0) : w.fromPin,
                                  toPin: w.toComp === cid ? (w.toPin === 0 ? 1 : 0) : w.toPin,
                                }))
                              );
                            }}
                            className="w-full py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-bold cursor-pointer"
                          >
                            {selectedComp.type === 'battery'
                              ? 'معکوس کردن قطب‌های باتری (+ و −)'
                              : 'معکوس کردن جهت دیود (تست بایاس معکوس)'}
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}

              {inspectorTab === 'maths' && (
                <div className="space-y-3">
                  {selectedWire && selectedWireNodeVoltage !== null ? (
                    <>
                      <div className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
                        پتانسیل الکتریکی گره (نسبت به زمین GND)
                      </div>
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 space-y-2 text-xs">
                        <MathTex tex={'V_{\\text{node}} = V_P - V_{\\text{GND}}, \\qquad V_{\\text{GND}} = 0\\;\\text{V}'} block />
                        <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 text-indigo-700 dark:text-indigo-300">
                          <MathTex
                            tex={`V_{\\text{node}} = ${selectedWireNodeVoltage.toFixed(2)}\\;\\text{V}, \\qquad |I_{\\text{wire}}| = ${Math.abs(solverView.wireCurrents[selectedWire.id] ?? 0).toFixed(3)}\\;\\text{A}`}
                            block
                          />
                        </div>
                      </div>
                      <div className="rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/50 p-3 text-xs text-slate-700 dark:text-slate-300 leading-6">
                        در تحلیل گره (MNA)، سیم‌های رابط ایده‌آل در نظر گرفته می‌شوند و بنابراین پتانسیل الکتریکی در تمام طول سیم یکسان است.
                      </div>
                    </>
                  ) : selectedMathInfo ? (
                    <>
                      <div className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
                        {selectedMathInfo.title}
                      </div>
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 space-y-2 text-xs">
                        <MathTex tex={selectedMathInfo.formula} block />
                        <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 text-indigo-700 dark:text-indigo-300">
                          <MathTex tex={selectedMathInfo.sub} block />
                        </div>
                      </div>
                      <div className="rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/50 p-3 text-xs text-slate-700 dark:text-slate-300 leading-6">
                        {selectedMathInfo.note}
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-slate-500 text-center py-5">
                      یک قطعه را از روی مدار انتخاب کنید تا رابطه فیزیکی زنده آن محاسبه شود.
                    </div>
                  )}
                </div>
              )}

              {inspectorTab === 'guide' && (
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-6 list-disc pr-4">
                  <li>
                    <strong>افزودن قطعه:</strong> روی هر قطعه در نوار بالای بوم کلیک کنید تا روی شبکه اضافه شود.
                  </li>
                  <li>
                    <strong>سیم‌کشی:</strong> روی دایره سفید پایه (●) قطعه اول کلیک کنید، سپس روی پایه قطعه دوم کلیک کنید.
                  </li>
                  <li>
                    <strong>جابه‌جایی و چرخش:</strong> قطعات را با ماوس بکشید؛ با دکمه «چرخش» یا کلید <code className="px-1 rounded bg-slate-100 dark:bg-slate-800">R</code> بچرخانید.
                  </li>
                  <li>
                    <strong>کلید قطع‌و‌وصل:</strong> کافی است مستقیم روی خود کلید داخل مدار کلیک کنید تا باز یا بسته شود.
                  </li>
                  <li>
                    <strong>حذف سیم یا قطعه:</strong> روی آن کلیک کرده و دکمه «حذف» یا کلید <code className="px-1 rounded bg-slate-100 dark:bg-slate-800">Delete</code> را بزنید.
                  </li>
                </ul>
              )}
            </div>
          </div>

          {/* Live Dual-Channel Oscilloscope (How It's Wired style!) */}
          <div className="rounded-3xl border border-slate-200 dark:border-slate-700/80 bg-slate-950 text-white p-4 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-extrabold">
                  اسیلوسکوپ زنده: {scopeComp ? scopeComp.label : 'انتخاب قطعه'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setScopeHistory([])}
                className="text-[10.5px] font-bold text-slate-400 hover:text-white cursor-pointer"
              >
                پاک کردن نمودار
              </button>
            </div>

            <div dir="ltr">
              <svg viewBox="0 0 360 128" className="w-full h-auto rounded-xl bg-slate-900 border border-slate-800">
              {/* Grid lines */}
              <line x1="32" y1="64" x2="346" y2="64" stroke="#334155" strokeWidth="1" />
              <line x1="32" y1="16" x2="346" y2="16" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="32" y1="112" x2="346" y2="112" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="32" y1="12" x2="32" y2="116" stroke="#334155" strokeWidth="1" />

              <text x="28" y="20" textAnchor="end" fontSize="8.5" fill="#fbbf24" fontFamily="monospace">
                +{scopeMaxV.toFixed(0)}V
              </text>
              <text x="28" y="67" textAnchor="end" fontSize="8.5" fill="#64748b" fontFamily="monospace">
                0
              </text>
              <text x="28" y="114" textAnchor="end" fontSize="8.5" fill="#fbbf24" fontFamily="monospace">
                -{scopeMaxV.toFixed(0)}V
              </text>

              {scopeHistory.length > 1 && (
                <>
                  <polyline fill="none" stroke="#38bdf8" strokeWidth="1.6" strokeDasharray="4 3" points={scopeIPoints} opacity="0.85" />
                  <polyline fill="none" stroke="#fbbf24" strokeWidth="2.3" points={scopeVPoints} />
                </>
              )}
              </svg>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono" dir="ltr">
              <span className="text-amber-300 font-bold">
                ━ V(t): {scopeComp && solverView.telemetry[scopeComp.id] ? formatVoltage(solverView.telemetry[scopeComp.id].voltage) : '0 V'}
              </span>
              <span className="text-sky-300 font-bold">
                ┅ I(t): {scopeComp && solverView.telemetry[scopeComp.id] ? formatCurrent(solverView.telemetry[scopeComp.id].current) : '0 A'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Curated Preset Strip (How It's Wired Lesson Strip!) */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs sm:text-sm font-black text-slate-800 dark:text-white flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" />
            <span>مدارهای آماده برای آزمایش و یادگیری سریع (کلیک کنید تا بارگذاری شود):</span>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {CIRCUIT_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleLoadPreset(preset.id)}
                className={`text-right p-3 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                  active
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 ring-2 ring-indigo-500/20'
                    : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/60 hover:border-indigo-400'
                }`}
              >
                <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                  {preset.chapterBadge}
                </span>
                <span className="text-xs font-extrabold text-slate-900 dark:text-white leading-snug">
                  {preset.shortTitle}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
