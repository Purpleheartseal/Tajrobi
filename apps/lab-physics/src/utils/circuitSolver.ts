// ============================================================================
// Modified Nodal Analysis (MNA) Transient Circuit Solver for Physics 11 Studio
// Supports: DC Battery (with internal r), DC Supply, AC Sine Supply, Ground,
// Resistor, Capacitor (transient charge/discharge), Inductor, Lamp, Fuse,
// Diode (non-linear Vf), LED, Switch, Ammeter, Voltmeter.
// ============================================================================

export type ComponentType =
  | 'battery'
  | 'dc_supply'
  | 'ac_supply'
  | 'ground'
  | 'resistor'
  | 'capacitor'
  | 'inductor'
  | 'lamp'
  | 'fuse'
  | 'diode'
  | 'led'
  | 'switch'
  | 'ammeter'
  | 'voltmeter';

export type LedColor = 'red' | 'emerald' | 'amber' | 'cyan';

export interface CircuitComponent {
  id: string;
  type: ComponentType;
  label: string;
  x: number; // grid coordinate (pixels, snapped to 24px)
  y: number;
  rotation: 0 | 90 | 180 | 270; // degrees clockwise
  // Parameters (depending on component type)
  voltage?: number; // V (battery emf, dc_supply V, ac_supply Vpeak)
  internalR?: number; // Ohm (battery internal resistance r)
  frequency?: number; // Hz (ac_supply)
  resistance?: number; // Ohm (resistor, lamp)
  capacitance?: number; // uF (capacitor)
  inductance?: number; // mH (inductor)
  maxCurrent?: number; // A (fuse rating)
  forwardVoltage?: number; // V (diode 0.7, led 2.0)
  ledColor?: LedColor;
  closed?: boolean; // switch state (true = closed/conducting)
  blown?: boolean; // fuse blown state
  powerOn?: boolean; // dc_supply / ac_supply switch
}

export interface CircuitWire {
  id: string;
  fromComp: string;
  fromPin: 0 | 1;
  toComp: string;
  toPin: 0 | 1;
}

export interface ComponentTelemetry {
  voltage: number; // V(pin0) - V(pin1)
  current: number; // A flowing from pin0 -> pin1 (conventional)
  power: number; // W absorbed (>0) or delivered (<0)
  vPin0: number;
  vPin1: number;
  conducting?: boolean; // for diode / led
  overheated?: boolean;
  shorted?: boolean;
  brightness?: number; // 0..1 for lamp/led
  charge?: number; // Coulombs for capacitor
  energy?: number; // Joules for capacitor/inductor
  fuseHeat?: number; // 0..1 thermal buildup toward melting
}

export interface SolverState {
  time: number; // simulation seconds
  capVoltages: Record<string, number>; // V(pin0) - V(pin1)
  indCurrents: Record<string, number>; // I(pin0 -> pin1)
  fuseHeat: Record<string, number>; // 0..1
  blownFuses: Record<string, boolean>;
  telemetry: Record<string, ComponentTelemetry>;
  nodeVoltages: Record<string, number>; // key: `${compId}:${pin}` -> Volts
  wireCurrents: Record<string, number>; // signed A from fromPin -> toPin
  hasShortCircuit: boolean;
}

export interface CircuitPreset {
  id: string;
  title: string;
  shortTitle: string;
  chapterBadge: string;
  description: string;
  defaultScopeId?: string;
  components: CircuitComponent[];
  wires: CircuitWire[];
}

export const GRID_SIZE = 24;
export const PIN_OFFSET = 48; // distance from component center to each terminal pin

export function snapToGrid(v: number): number {
  return Math.round(v / GRID_SIZE) * GRID_SIZE;
}

/**
 * Returns pin positions in canvas SVG coordinates.
 * Pin 0 = Left (at rot=0): usually + for sources, anode for diode/led.
 * Pin 1 = Right (at rot=0): usually - for sources, cathode for diode/led.
 * Ground has only pin 0 (at top: offset (0, -24)).
 */
export function getPinPosition(comp: CircuitComponent, pin: 0 | 1): { x: number; y: number } {
  if (comp.type === 'ground') {
    const rad = (comp.rotation * Math.PI) / 180;
    const dx = 0;
    const dy = -24;
    return {
      x: comp.x + Math.round(dx * Math.cos(rad) - dy * Math.sin(rad)),
      y: comp.y + Math.round(dx * Math.sin(rad) + dy * Math.cos(rad)),
    };
  }
  const localX = pin === 0 ? -PIN_OFFSET : PIN_OFFSET;
  const rad = (comp.rotation * Math.PI) / 180;
  return {
    x: comp.x + Math.round(localX * Math.cos(rad)),
    y: comp.y + Math.round(localX * Math.sin(rad)),
  };
}

export function getComponentPins(type: ComponentType): (0 | 1)[] {
  return type === 'ground' ? [0] : [0, 1];
}

export function createInitialSolverState(): SolverState {
  return {
    time: 0,
    capVoltages: {},
    indCurrents: {},
    fuseHeat: {},
    blownFuses: {},
    telemetry: {},
    nodeVoltages: {},
    wireCurrents: {},
    hasShortCircuit: false,
  };
}

// Gaussian elimination with partial pivoting for Ax = b
function solveLinearSystem(A: number[][], b: number[]): number[] {
  const n = b.length;
  if (n === 0) return [];
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let maxRow = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(M[r][col]);
      if (v > maxVal) {
        maxVal = v;
        maxRow = r;
      }
    }
    if (maxVal < 1e-15) {
      M[col][col] = 1e-12;
      continue;
    }
    if (maxRow !== col) {
      const tmp = M[col];
      M[col] = M[maxRow];
      M[maxRow] = tmp;
    }
    const pivot = M[col][col];
    for (let r = col + 1; r < n; r++) {
      const factor = M[r][col] / pivot;
      if (Math.abs(factor) < 1e-18) continue;
      for (let c = col; c <= n; c++) {
        M[r][c] -= factor * M[col][c];
      }
    }
  }

  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = M[i][n];
    for (let j = i + 1; j < n; j++) {
      sum -= M[i][j] * x[j];
    }
    const diag = M[i][i];
    x[i] = Math.abs(diag) > 1e-15 ? sum / diag : 0;
  }
  return x;
}

/**
 * Advances the circuit simulation by `dt` seconds using Backward Euler MNA.
 */
export function stepCircuitSimulation(
  components: CircuitComponent[],
  wires: CircuitWire[],
  prevState: SolverState,
  dt: number
): SolverState {
  const tNext = prevState.time + dt;

  // 1. Build Union-Find over all component pins connected by wires
  const pinKeys: string[] = [];
  for (const c of components) {
    for (const p of getComponentPins(c.type)) {
      pinKeys.push(`${c.id}:${p}`);
    }
  }
  const parent = new Map<string, string>();
  const find = (k: string): string => {
    let cur = k;
    while (parent.get(cur) && parent.get(cur) !== cur) {
      cur = parent.get(cur)!;
    }
    let ptr = k;
    while (ptr !== cur) {
      const nxt = parent.get(ptr)!;
      parent.set(ptr, cur);
      ptr = nxt;
    }
    return cur;
  };
  const unite = (a: string, b: string) => {
    if (!parent.has(a) || !parent.has(b)) return;
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(ra, rb);
  };

  for (const k of pinKeys) parent.set(k, k);
  for (const w of wires) {
    unite(`${w.fromComp}:${w.fromPin}`, `${w.toComp}:${w.toPin}`);
  }

  // Also merge pins that sit on the exact same canvas coordinate (implicit node touch)
  const coordOwner = new Map<string, string>();
  for (const c of components) {
    for (const p of getComponentPins(c.type)) {
      const pos = getPinPosition(c, p);
      const ck = `${Math.round(pos.x / 6)},${Math.round(pos.y / 6)}`;
      const pk = `${c.id}:${p}`;
      if (coordOwner.has(ck)) {
        unite(coordOwner.get(ck)!, pk);
      } else {
        coordOwner.set(ck, pk);
      }
    }
  }

  // Determine ground root(s)
  const explicitGroundRoots = new Set<string>();
  for (const c of components) {
    if (c.type === 'ground') {
      explicitGroundRoots.add(find(`${c.id}:0`));
    }
  }
  if (explicitGroundRoots.size === 0) {
    // Auto-ground negative terminal (pin 1) of first power source so circuits work out-of-the-box
    const firstSource = components.find(
      (c) => c.type === 'battery' || c.type === 'dc_supply' || c.type === 'ac_supply'
    );
    if (firstSource) {
      explicitGroundRoots.add(find(`${firstSource.id}:1`));
    } else if (pinKeys.length > 0) {
      explicitGroundRoots.add(find(pinKeys[0]));
    }
  }

  // Assign MNA node indices (0 = ground, 1..numNodes = unknown voltages)
  const rootToNode = new Map<string, number>();
  let numNodes = 0;
  for (const k of pinKeys) {
    const r = find(k);
    if (explicitGroundRoots.has(r)) {
      rootToNode.set(r, 0);
    } else if (!rootToNode.has(r)) {
      numNodes++;
      rootToNode.set(r, numNodes);
    }
  }

  const nodeOf = (compId: string, pin: 0 | 1): number => {
    const r = find(`${compId}:${pin}`);
    return rootToNode.get(r) ?? 0;
  };

  // Identify diodes / LEDs for piecewise-linear iteration
  const diodeComps = components.filter((c) => c.type === 'diode' || c.type === 'led');
  const diodeConducting = new Map<string, boolean>();
  for (const d of diodeComps) {
    diodeConducting.set(d.id, prevState.telemetry[d.id]?.conducting ?? false);
  }

  // Voltage sources that use explicit MNA branch-current rows (dc_supply, ac_supply, ideal battery with r=0)
  // Actually, giving every voltage source a tiny minimum series resistance (0.02 Ohm for supplies, internalR for battery)
  // makes Norton-equivalent stamping immune to parallel ideal voltage source singularities while staying physically exact!
  const GMIN = 1e-9;

  const solveOnce = (): { vNodes: number[]; branchI: Record<string, number> } => {
    const A: number[][] = Array.from({ length: numNodes }, () => new Array(numNodes).fill(0));
    const b: number[] = new Array(numNodes).fill(0);

    // GMIN to ground for numerical stability on floating subcircuits
    for (let i = 0; i < numNodes; i++) {
      A[i][i] += GMIN;
    }

    const stampG = (n1: number, n2: number, g: number) => {
      if (n1 > 0) A[n1 - 1][n1 - 1] += g;
      if (n2 > 0) A[n2 - 1][n2 - 1] += g;
      if (n1 > 0 && n2 > 0) {
        A[n1 - 1][n2 - 1] -= g;
        A[n2 - 1][n1 - 1] -= g;
      }
    };

    // Current source flowing from nFrom -> nTo
    const stampI = (nFrom: number, nTo: number, current: number) => {
      if (nFrom > 0) b[nFrom - 1] -= current;
      if (nTo > 0) b[nTo - 1] += current;
    };

    // Stamp all components
    for (const c of components) {
      if (c.type === 'ground') continue;
      const n0 = nodeOf(c.id, 0);
      const n1 = nodeOf(c.id, 1);

      if (c.type === 'battery' || c.type === 'dc_supply' || c.type === 'ac_supply') {
        const isOn = c.powerOn !== false;
        let vSrc = 0;
        if (isOn) {
          if (c.type === 'ac_supply') {
            const vp = c.voltage ?? 12;
            const freq = c.frequency ?? 1;
            vSrc = vp * Math.sin(2 * Math.PI * freq * tNext);
          } else {
            vSrc = c.voltage ?? 9;
          }
        }
        const rSeries = Math.max(0.02, c.type === 'battery' ? (c.internalR ?? 0.5) : 0.05);
        const g = 1 / rSeries;
        // Thevenin V_src (pin0 positive wrt pin1) in series with rSeries -> Norton I_n = V_src / rSeries from pin1 -> pin0
        stampG(n0, n1, g);
        stampI(n1, n0, vSrc * g);
      } else if (c.type === 'resistor' || c.type === 'lamp') {
        const r = Math.max(0.1, c.resistance ?? (c.type === 'lamp' ? 24 : 100));
        stampG(n0, n1, 1 / r);
      } else if (c.type === 'switch') {
        const g = c.closed ? 1 / 0.01 : 1e-9;
        stampG(n0, n1, g);
      } else if (c.type === 'fuse') {
        const isBlown = Boolean(c.blown || prevState.blownFuses[c.id]);
        const g = isBlown ? 1e-9 : 1 / 0.02;
        stampG(n0, n1, g);
      } else if (c.type === 'ammeter') {
        stampG(n0, n1, 1 / 0.01);
      } else if (c.type === 'voltmeter') {
        stampG(n0, n1, 1e-7); // 10 MOhm
      } else if (c.type === 'capacitor') {
        const capF = Math.max(1e-7, (c.capacitance ?? 1000) * 1e-6);
        const vPrev = prevState.capVoltages[c.id] ?? 0;
        const gEq = capF / dt;
        const iEq = gEq * vPrev; // flows from n1 -> n0 to maintain V_c = V(n0) - V(n1)
        stampG(n0, n1, gEq + 1e-9);
        stampI(n1, n0, iEq);
      } else if (c.type === 'inductor') {
        const indH = Math.max(1e-4, (c.inductance ?? 500) * 1e-3);
        const iPrev = prevState.indCurrents[c.id] ?? 0;
        const gEq = dt / indH;
        // Series winding resistance 0.2 Ohm for realism & stability
        const rTot = 1 / gEq + 0.2;
        const gTot = 1 / rTot;
        const vIndHist = iPrev / gEq;
        // I(n0 -> n1) = gTot * (V0 - V1 + vIndHist) -> Norton current gTot*vIndHist from n0 -> n1
        stampG(n0, n1, gTot);
        stampI(n0, n1, gTot * vIndHist);
      } else if (c.type === 'diode' || c.type === 'led') {
        const vf = c.forwardVoltage ?? (c.type === 'led' ? 2.0 : 0.7);
        const isOn = diodeConducting.get(c.id) ?? false;
        if (isOn) {
          const rOn = c.type === 'led' ? 4 : 1.0;
          const g = 1 / rOn;
          // Forward biased: V0 - V1 = Vf + I*rOn => I(n0->n1) = g*(V0 - V1 - Vf)
          // Norton equivalent: conductance g in parallel with current source +g*Vf from n1 -> n0
          stampG(n0, n1, g);
          stampI(n1, n0, g * vf);
        } else {
          stampG(n0, n1, 1e-7); // reverse leakage 10 MOhm
        }
      }
    }

    const vUnknown = solveLinearSystem(A, b);
    const vNodes = [0, ...vUnknown];
    const branchI: Record<string, number> = {};

    // Compute exact branch currents I(pin0 -> pin1)
    for (const c of components) {
      if (c.type === 'ground') continue;
      const v0 = vNodes[nodeOf(c.id, 0)] ?? 0;
      const v1 = vNodes[nodeOf(c.id, 1)] ?? 0;
      const dv = v0 - v1;

      if (c.type === 'battery' || c.type === 'dc_supply' || c.type === 'ac_supply') {
        const isOn = c.powerOn !== false;
        let vSrc = 0;
        if (isOn) {
          vSrc =
            c.type === 'ac_supply'
              ? (c.voltage ?? 12) * Math.sin(2 * Math.PI * (c.frequency ?? 1) * tNext)
              : (c.voltage ?? 9);
        }
        const rSeries = Math.max(0.02, c.type === 'battery' ? (c.internalR ?? 0.5) : 0.05);
        // Conventional current leaving + (pin0) into external circuit is I_out = (vSrc - dv)/rSeries
        // So internal pin0 -> pin1 current is (dv - vSrc)/rSeries
        branchI[c.id] = (dv - vSrc) / rSeries;
      } else if (c.type === 'resistor' || c.type === 'lamp') {
        const r = Math.max(0.1, c.resistance ?? (c.type === 'lamp' ? 24 : 100));
        branchI[c.id] = dv / r;
      } else if (c.type === 'switch') {
        branchI[c.id] = c.closed ? dv / 0.01 : dv * 1e-9;
      } else if (c.type === 'fuse') {
        const isBlown = Boolean(c.blown || prevState.blownFuses[c.id]);
        branchI[c.id] = isBlown ? dv * 1e-9 : dv / 0.02;
      } else if (c.type === 'ammeter') {
        branchI[c.id] = dv / 0.01;
      } else if (c.type === 'voltmeter') {
        branchI[c.id] = dv * 1e-7;
      } else if (c.type === 'capacitor') {
        const capF = Math.max(1e-7, (c.capacitance ?? 1000) * 1e-6);
        const vPrev = prevState.capVoltages[c.id] ?? 0;
        branchI[c.id] = (capF / dt) * (dv - vPrev);
      } else if (c.type === 'inductor') {
        const indH = Math.max(1e-4, (c.inductance ?? 500) * 1e-3);
        const iPrev = prevState.indCurrents[c.id] ?? 0;
        const gEq = dt / indH;
        const rTot = 1 / gEq + 0.2;
        const vIndHist = iPrev / gEq;
        branchI[c.id] = (dv + vIndHist) / rTot;
      } else if (c.type === 'diode' || c.type === 'led') {
        const vf = c.forwardVoltage ?? (c.type === 'led' ? 2.0 : 0.7);
        const isOn = diodeConducting.get(c.id) ?? false;
        if (isOn) {
          const rOn = c.type === 'led' ? 4 : 1.0;
          branchI[c.id] = (dv - vf) / rOn;
        } else {
          branchI[c.id] = dv * 1e-7;
        }
      }
    }

    return { vNodes, branchI };
  };

  // Iterative piecewise-linear convergence for diodes & LEDs
  let solution = solveOnce();
  if (diodeComps.length > 0) {
    for (let iter = 0; iter < 12; iter++) {
      let changed = false;
      for (const d of diodeComps) {
        const vf = d.forwardVoltage ?? (d.type === 'led' ? 2.0 : 0.7);
        const v0 = solution.vNodes[nodeOf(d.id, 0)] ?? 0;
        const v1 = solution.vNodes[nodeOf(d.id, 1)] ?? 0;
        const dv = v0 - v1;
        const curOn = diodeConducting.get(d.id) ?? false;
        const iCur = solution.branchI[d.id] ?? 0;
        if (!curOn && dv > vf + 1e-4) {
          diodeConducting.set(d.id, true);
          changed = true;
        } else if (curOn && iCur < -1e-6) {
          diodeConducting.set(d.id, false);
          changed = true;
        }
      }
      if (!changed) break;
      solution = solveOnce();
    }
  }

  // Update dynamic states & build telemetry
  const nextCapVoltages: Record<string, number> = {};
  const nextIndCurrents: Record<string, number> = {};
  const nextFuseHeat: Record<string, number> = { ...prevState.fuseHeat };
  const nextBlownFuses: Record<string, boolean> = { ...prevState.blownFuses };
  const telemetry: Record<string, ComponentTelemetry> = {};
  const nodeVoltages: Record<string, number> = {};
  let hasShortCircuit = false;

  for (const c of components) {
    const v0 = solution.vNodes[nodeOf(c.id, 0)] ?? 0;
    const v1 = c.type === 'ground' ? 0 : (solution.vNodes[nodeOf(c.id, 1)] ?? 0);
    nodeVoltages[`${c.id}:0`] = v0;
    if (c.type !== 'ground') nodeVoltages[`${c.id}:1`] = v1;

    const dv = v0 - v1;
    const i = solution.branchI[c.id] ?? 0;
    const p = dv * i;

    if (c.type === 'capacitor') {
      nextCapVoltages[c.id] = dv;
      const capF = (c.capacitance ?? 1000) * 1e-6;
      telemetry[c.id] = {
        voltage: dv,
        current: i,
        power: p,
        vPin0: v0,
        vPin1: v1,
        charge: capF * dv,
        energy: 0.5 * capF * dv * dv,
      };
    } else if (c.type === 'inductor') {
      nextIndCurrents[c.id] = i;
      const indH = (c.inductance ?? 500) * 1e-3;
      telemetry[c.id] = {
        voltage: dv,
        current: i,
        power: p,
        vPin0: v0,
        vPin1: v1,
        energy: 0.5 * indH * i * i,
      };
    } else if (c.type === 'fuse') {
      const rating = c.maxCurrent ?? 2.0;
      const absI = Math.abs(i);
      let heat = nextFuseHeat[c.id] ?? 0;
      let isBlown = Boolean(c.blown || nextBlownFuses[c.id]);
      if (!isBlown) {
        if (absI > rating) {
          const overloadRatio = absI / rating;
          heat = Math.min(1, heat + dt * 0.9 * (overloadRatio * overloadRatio));
          if (heat >= 1) {
            isBlown = true;
            nextBlownFuses[c.id] = true;
          }
        } else {
          heat = Math.max(0, heat - dt * 0.5);
        }
      }
      nextFuseHeat[c.id] = heat;
      telemetry[c.id] = {
        voltage: dv,
        current: i,
        power: Math.abs(p),
        vPin0: v0,
        vPin1: v1,
        fuseHeat: heat,
        overheated: isBlown || heat > 0.4,
      };
    } else if (c.type === 'lamp') {
      const watts = Math.abs(p);
      // Nominal bright lamp around ~6W (e.g. 12V on 24 Ohm = 6W)
      const brightness = Math.min(1, Math.pow(watts / 6, 0.55));
      telemetry[c.id] = {
        voltage: dv,
        current: i,
        power: watts,
        vPin0: v0,
        vPin1: v1,
        brightness,
        overheated: watts > 35,
      };
    } else if (c.type === 'led') {
      const conducting = Boolean(diodeConducting.get(c.id)) && i > 0.001;
      const brightness = conducting ? Math.min(1, i / 0.025) : 0;
      telemetry[c.id] = {
        voltage: dv,
        current: i,
        power: Math.max(0, p),
        vPin0: v0,
        vPin1: v1,
        conducting,
        brightness,
        overheated: i > 0.08,
      };
    } else if (c.type === 'diode') {
      const conducting = Boolean(diodeConducting.get(c.id)) && i > 1e-4;
      telemetry[c.id] = {
        voltage: dv,
        current: i,
        power: Math.max(0, p),
        vPin0: v0,
        vPin1: v1,
        conducting,
      };
    } else if (c.type === 'battery' || c.type === 'dc_supply' || c.type === 'ac_supply') {
      const iOut = -i; // positive when delivering current out of pin 0
      const shorted = Math.abs(iOut) > 15;
      if (shorted) hasShortCircuit = true;
      telemetry[c.id] = {
        voltage: dv,
        current: iOut,
        power: dv * iOut, // power delivered to external circuit
        vPin0: v0,
        vPin1: v1,
        shorted,
      };
    } else {
      telemetry[c.id] = {
        voltage: dv,
        current: i,
        power: Math.abs(p),
        vPin0: v0,
        vPin1: v1,
        overheated: c.type === 'resistor' && Math.abs(p) > 25,
      };
    }
  }

  // Estimate wire currents for animated current-flow visualization
  // For each wire, infer current from the connected pin(s) so dashes flow smoothly along every active wire
  const wireCurrents: Record<string, number> = {};
  const pinWireCount = new Map<string, number>();
  for (const w of wires) {
    const k1 = `${w.fromComp}:${w.fromPin}`;
    const k2 = `${w.toComp}:${w.toPin}`;
    pinWireCount.set(k1, (pinWireCount.get(k1) ?? 0) + 1);
    pinWireCount.set(k2, (pinWireCount.get(k2) ?? 0) + 1);
  }

  // Outgoing current from a component's pin into the wire network:
  // branchI[c] is current entering pin 0 and leaving pin 1 (so pin 0 outgoing = -branchI, pin 1 outgoing = +branchI)
  const getPinOutgoing = (compId: string, pin: 0 | 1): number => {
    const c = components.find((x) => x.id === compId);
    if (!c || c.type === 'ground') return 0;
    const bi = solution.branchI[compId] ?? 0;
    return pin === 0 ? -bi : bi;
  };

  for (const w of wires) {
    const kFrom = `${w.fromComp}:${w.fromPin}`;
    const kTo = `${w.toComp}:${w.toPin}`;
    const degFrom = pinWireCount.get(kFrom) ?? 1;
    const degTo = pinWireCount.get(kTo) ?? 1;
    const outFrom = getPinOutgoing(w.fromComp, w.fromPin);
    const outTo = getPinOutgoing(w.toComp, w.toPin);

    // If either end has degree 1 (series wire), its current is exact!
    if (degFrom === 1 && Math.abs(outFrom) > 1e-6) {
      wireCurrents[w.id] = outFrom;
    } else if (degTo === 1 && Math.abs(outTo) > 1e-6) {
      wireCurrents[w.id] = -outTo;
    } else {
      // Branch junction: use dominant divided estimate
      const est = (outFrom / degFrom - outTo / degTo) * 0.5;
      wireCurrents[w.id] = est;
    }
  }

  return {
    time: tNext,
    capVoltages: nextCapVoltages,
    indCurrents: nextIndCurrents,
    fuseHeat: nextFuseHeat,
    blownFuses: nextBlownFuses,
    telemetry,
    nodeVoltages,
    wireCurrents,
    hasShortCircuit,
  };
}

// ============================================================================
// Curated Presets (Inspired by How It's Wired + Physics 11 Curriculum)
// ============================================================================
export const CIRCUIT_PRESETS: CircuitPreset[] = [
  {
    id: 'basic-lamp-fuse',
    title: '۱. مدار ساده لامپ، کلید و فیوز ایمنی',
    shortTitle: 'لامپ و فیوز',
    chapterBadge: 'فصل ۲ — مدار ساده',
    description:
      'باتری واقعی با مقاومت درونی، کلید قطع‌و‌وصل، فیوز ایمنی، آمپرسنج و لامپ. ولتاژ را بالا ببرید تا ببینید چطور فیوز در جریان بیش از حد مجاز داغ شده و می‌سوزد!',
    defaultScopeId: 'lamp1',
    components: [
      { id: 'bat1', type: 'battery', label: 'باتری', x: 144, y: 216, rotation: 270, voltage: 12, internalR: 1 },
      { id: 'sw1', type: 'switch', label: 'کلید', x: 288, y: 96, rotation: 0, closed: true },
      { id: 'fuse1', type: 'fuse', label: 'فیوز', x: 456, y: 96, rotation: 0, maxCurrent: 1.2 },
      { id: 'lamp1', type: 'lamp', label: 'لامپ', x: 600, y: 216, rotation: 90, resistance: 15 },
      { id: 'amm1', type: 'ammeter', label: 'آمپرسنج', x: 372, y: 336, rotation: 180 },
    ],
    wires: [
      { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'sw1', toPin: 0 },
      { id: 'w2', fromComp: 'sw1', fromPin: 1, toComp: 'fuse1', toPin: 0 },
      { id: 'w3', fromComp: 'fuse1', fromPin: 1, toComp: 'lamp1', toPin: 0 },
      { id: 'w4', fromComp: 'lamp1', fromPin: 1, toComp: 'amm1', toPin: 0 },
      { id: 'w5', fromComp: 'amm1', fromPin: 1, toComp: 'bat1', toPin: 1 },
    ],
  },
  {
    id: 'series-parallel',
    title: '۲. ترکیب موازی لامپ و مقاومت + ولت‌سنج و آمپرسنج',
    shortTitle: 'مدار موازی',
    chapterBadge: 'فصل ۲ — ترکیب مقاومت‌ها',
    description:
      'دو شاخه موازی با کلید مستقل برای شاخه دوم! کلید شاخه دوم را ببندید و ببینید چرا ولتاژ دو سر باتری واقعی (V = ε - rI) افت می‌کند و نور لامپ اول کمی کم می‌شود!',
    defaultScopeId: 'bat1',
    components: [
      { id: 'bat1', type: 'battery', label: 'باتری واقعی', x: 120, y: 216, rotation: 270, voltage: 12, internalR: 2 },
      { id: 'amm1', type: 'ammeter', label: 'آمپرسنج کل', x: 264, y: 96, rotation: 0 },
      { id: 'lamp1', type: 'lamp', label: 'لامپ ۱', x: 408, y: 216, rotation: 90, resistance: 12 },
      { id: 'sw2', type: 'switch', label: 'کلید شاخه ۲', x: 528, y: 96, rotation: 0, closed: false },
      { id: 'res2', type: 'resistor', label: 'مقاومت ۲', x: 600, y: 216, rotation: 90, resistance: 6 },
      { id: 'volt1', type: 'voltmeter', label: 'ولت‌سنج باتری', x: 264, y: 216, rotation: 90 },
    ],
    wires: [
      { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'amm1', toPin: 0 },
      { id: 'w2', fromComp: 'bat1', fromPin: 0, toComp: 'volt1', toPin: 0 },
      { id: 'w3', fromComp: 'volt1', fromPin: 1, toComp: 'bat1', toPin: 1 },
      { id: 'w4', fromComp: 'amm1', fromPin: 1, toComp: 'lamp1', toPin: 0 },
      { id: 'w5', fromComp: 'amm1', fromPin: 1, toComp: 'sw2', toPin: 0 },
      { id: 'w6', fromComp: 'sw2', fromPin: 1, toComp: 'res2', toPin: 0 },
      { id: 'w7', fromComp: 'lamp1', fromPin: 1, toComp: 'bat1', toPin: 1 },
      { id: 'w8', fromComp: 'res2', fromPin: 1, toComp: 'lamp1', toPin: 1 },
    ],
  },
  {
    id: 'rc-charging',
    title: '۳. شارژ و دشارژ خازن در مدار RC',
    shortTitle: 'شارژ خازن RC',
    chapterBadge: 'فصل ۱ — خازن',
    description:
      'کلید شارژ را ببندید و نمودار نمایی افزایش ولتاژ خازن Vc(t) و کاهش جریان شارژ را زنده در اسیلوسکوپ تماشا کنید! سپس کلید منبع را باز و کلید دشارژ را ببندید تا انرژی خازن لامپ را روشن کند.',
    defaultScopeId: 'cap1',
    components: [
      { id: 'sup1', type: 'dc_supply', label: 'منبع DC', x: 120, y: 216, rotation: 270, voltage: 12, powerOn: true },
      { id: 'sw1', type: 'switch', label: 'کلید شارژ', x: 240, y: 96, rotation: 0, closed: true },
      { id: 'res1', type: 'resistor', label: 'مقاومت R', x: 384, y: 96, rotation: 0, resistance: 400 },
      { id: 'cap1', type: 'capacitor', label: 'خازن C', x: 480, y: 216, rotation: 90, capacitance: 2500 },
      { id: 'sw2', type: 'switch', label: 'کلید دشارژ', x: 576, y: 96, rotation: 0, closed: false },
      { id: 'lamp1', type: 'lamp', label: 'لامپ تخلیه', x: 648, y: 216, rotation: 90, resistance: 25 },
    ],
    wires: [
      { id: 'w1', fromComp: 'sup1', fromPin: 0, toComp: 'sw1', toPin: 0 },
      { id: 'w2', fromComp: 'sw1', fromPin: 1, toComp: 'res1', toPin: 0 },
      { id: 'w3', fromComp: 'res1', fromPin: 1, toComp: 'cap1', toPin: 0 },
      { id: 'w4', fromComp: 'cap1', fromPin: 0, toComp: 'sw2', toPin: 0 },
      { id: 'w5', fromComp: 'sw2', fromPin: 1, toComp: 'lamp1', toPin: 0 },
      { id: 'w6', fromComp: 'cap1', fromPin: 1, toComp: 'sup1', toPin: 1 },
      { id: 'w7', fromComp: 'lamp1', fromPin: 1, toComp: 'cap1', toPin: 1 },
    ],
  },
  {
    id: 'diode-led',
    title: '۴. دیود یک‌طرفه و LED با مقاومت محافظ',
    shortTitle: 'دیود و LED',
    chapterBadge: 'نیمه‌رسانا — بایاس',
    description:
      'دیود جریان را فقط در یک جهت (آند به کاتد) عبور می‌دهد. دیود را ۱۸۰ درجه بچرخانید تا بایاس معکوس شود و ببینید جریان و نور LED فوراً قطع می‌شود!',
    defaultScopeId: 'led1',
    components: [
      { id: 'bat1', type: 'battery', label: 'باتری', x: 144, y: 216, rotation: 270, voltage: 9, internalR: 0.5 },
      { id: 'res1', type: 'resistor', label: 'مقاومت محافظ', x: 312, y: 96, rotation: 0, resistance: 220 },
      { id: 'd1', type: 'diode', label: 'دیود D1', x: 480, y: 96, rotation: 0, forwardVoltage: 0.7 },
      { id: 'led1', type: 'led', label: 'LED سبز', x: 600, y: 216, rotation: 90, forwardVoltage: 2.0, ledColor: 'emerald' },
      { id: 'amm1', type: 'ammeter', label: 'آمپرسنج', x: 372, y: 336, rotation: 180 },
    ],
    wires: [
      { id: 'w1', fromComp: 'bat1', fromPin: 0, toComp: 'res1', toPin: 0 },
      { id: 'w2', fromComp: 'res1', fromPin: 1, toComp: 'd1', toPin: 0 },
      { id: 'w3', fromComp: 'd1', fromPin: 1, toComp: 'led1', toPin: 0 },
      { id: 'w4', fromComp: 'led1', fromPin: 1, toComp: 'amm1', toPin: 0 },
      { id: 'w5', fromComp: 'amm1', fromPin: 1, toComp: 'bat1', toPin: 1 },
    ],
  },
  {
    id: 'ac-rectifier',
    title: '۵. یکسوساز نیم‌موج AC + خازن صافی',
    shortTitle: 'یکسوساز AC',
    chapterBadge: 'فصل ۳ — AC و دیود',
    description:
      'منبع متناوب سینوسی (AC) به دیود وصل شده و نیم‌موج منفی را حذف می‌کند! در اسیلوسکوپ ولتاژ دو سر مقاومت بار را ببینید، سپس کلید خازن صافی را ببندید تا موج تقریباً به DC صاف تبدیل شود!',
    defaultScopeId: 'load1',
    components: [
      { id: 'ac1', type: 'ac_supply', label: 'منبع AC', x: 120, y: 216, rotation: 270, voltage: 12, frequency: 0.8, powerOn: true },
      { id: 'd1', type: 'diode', label: 'دیود یکسوساز', x: 288, y: 96, rotation: 0, forwardVoltage: 0.7 },
      { id: 'load1', type: 'resistor', label: 'مقاومت بار', x: 432, y: 216, rotation: 90, resistance: 300 },
      { id: 'sw_f', type: 'switch', label: 'کلید صافی', x: 528, y: 96, rotation: 0, closed: false },
      { id: 'cap_f', type: 'capacitor', label: 'خازن صافی', x: 624, y: 216, rotation: 90, capacitance: 3300 },
      { id: 'gnd1', type: 'ground', label: 'زمین', x: 120, y: 360, rotation: 0 },
    ],
    wires: [
      { id: 'w1', fromComp: 'ac1', fromPin: 0, toComp: 'd1', toPin: 0 },
      { id: 'w2', fromComp: 'd1', fromPin: 1, toComp: 'load1', toPin: 0 },
      { id: 'w3', fromComp: 'd1', fromPin: 1, toComp: 'sw_f', toPin: 0 },
      { id: 'w4', fromComp: 'sw_f', fromPin: 1, toComp: 'cap_f', toPin: 0 },
      { id: 'w5', fromComp: 'load1', fromPin: 1, toComp: 'ac1', toPin: 1 },
      { id: 'w6', fromComp: 'cap_f', fromPin: 1, toComp: 'load1', toPin: 1 },
      { id: 'w7', fromComp: 'ac1', fromPin: 1, toComp: 'gnd1', toPin: 0 },
    ],
  },
  {
    id: 'rl-inductor',
    title: '۶. خودالقایی سیم‌لوله (مدار RL فصل ۳)',
    shortTitle: 'مدار RL القاگر',
    chapterBadge: 'فصل ۳ — القاگر',
    description:
      'سیم‌لوله (القاگر) در برابر تغییر ناگهانی جریان مقاومت می‌کند! کلید را قطع و وصل کنید و رشد تدریجی جریان در اسیلوسکوپ و شدت میدان مغناطیسی سیم‌لوله را ببینید.',
    defaultScopeId: 'ind1',
    components: [
      { id: 'sup1', type: 'dc_supply', label: 'منبع DC', x: 144, y: 216, rotation: 270, voltage: 12, powerOn: true },
      { id: 'sw1', type: 'switch', label: 'کلید', x: 288, y: 96, rotation: 0, closed: true },
      { id: 'ind1', type: 'inductor', label: 'القاگر L', x: 456, y: 96, rotation: 0, inductance: 1500 },
      { id: 'lamp1', type: 'lamp', label: 'لامپ بار', x: 600, y: 216, rotation: 90, resistance: 12 },
      { id: 'amm1', type: 'ammeter', label: 'آمپرسنج', x: 372, y: 336, rotation: 180 },
    ],
    wires: [
      { id: 'w1', fromComp: 'sup1', fromPin: 0, toComp: 'sw1', toPin: 0 },
      { id: 'w2', fromComp: 'sw1', fromPin: 1, toComp: 'ind1', toPin: 0 },
      { id: 'w3', fromComp: 'ind1', fromPin: 1, toComp: 'lamp1', toPin: 0 },
      { id: 'w4', fromComp: 'lamp1', fromPin: 1, toComp: 'amm1', toPin: 0 },
      { id: 'w5', fromComp: 'amm1', fromPin: 1, toComp: 'sup1', toPin: 1 },
    ],
  },
  {
    id: 'bridge-rectifier',
    title: '۷. پل دیودی تمام‌موج (Bridge Rectifier) + خازن صافی',
    shortTitle: 'پل دیودی تمام‌موج',
    chapterBadge: 'فصل ۳ — یکسوساز تمام‌موج',
    description:
      'چهار دیود در آرایش پل تمام‌موج هر دو نیم‌موج مثبت و منفی منبع AC را به ولتاژ مثبت روی مقاومت بار تبدیل می‌کنند! در اسیلوسکوپ دو قله مثبت متوالی را ببینید و با بستن کلید صافی، ریپل خروجی را صاف کنید.',
    defaultScopeId: 'load1',
    components: [
      { id: 'ac1', type: 'ac_supply', label: 'منبع AC', x: 96, y: 216, rotation: 90, voltage: 12, frequency: 0.8, powerOn: true },
      { id: 'd1', type: 'diode', label: 'دیود D1', x: 288, y: 96, rotation: 0, forwardVoltage: 0.7 },
      { id: 'd3', type: 'diode', label: 'دیود D3', x: 288, y: 168, rotation: 0, forwardVoltage: 0.7 },
      { id: 'd4', type: 'diode', label: 'دیود D4', x: 288, y: 264, rotation: 180, forwardVoltage: 0.7 },
      { id: 'd2', type: 'diode', label: 'دیود D2', x: 288, y: 336, rotation: 180, forwardVoltage: 0.7 },
      { id: 'load1', type: 'resistor', label: 'مقاومت بار', x: 504, y: 216, rotation: 90, resistance: 220 },
      { id: 'sw_f', type: 'switch', label: 'کلید صافی', x: 600, y: 96, rotation: 0, closed: false },
      { id: 'cap_f', type: 'capacitor', label: 'خازن صافی', x: 672, y: 216, rotation: 90, capacitance: 2200 },
      { id: 'gnd1', type: 'ground', label: 'زمین DC', x: 504, y: 360, rotation: 0 },
    ],
    wires: [
      { id: 'bw1', fromComp: 'ac1', fromPin: 0, toComp: 'd1', toPin: 0 },
      { id: 'bw2', fromComp: 'd1', fromPin: 1, toComp: 'load1', toPin: 0 },
      { id: 'bw3', fromComp: 'load1', fromPin: 1, toComp: 'd2', toPin: 0 },
      { id: 'bw4', fromComp: 'd2', fromPin: 1, toComp: 'ac1', toPin: 1 },
      { id: 'bw5', fromComp: 'ac1', fromPin: 1, toComp: 'd3', toPin: 0 },
      { id: 'bw6', fromComp: 'd3', fromPin: 1, toComp: 'load1', toPin: 0 },
      { id: 'bw7', fromComp: 'load1', fromPin: 1, toComp: 'd4', toPin: 0 },
      { id: 'bw8', fromComp: 'd4', fromPin: 1, toComp: 'ac1', toPin: 0 },
      { id: 'bw9', fromComp: 'load1', fromPin: 0, toComp: 'sw_f', toPin: 0 },
      { id: 'bw10', fromComp: 'sw_f', fromPin: 1, toComp: 'cap_f', toPin: 0 },
      { id: 'bw11', fromComp: 'cap_f', fromPin: 1, toComp: 'load1', toPin: 1 },
      { id: 'bw12', fromComp: 'load1', fromPin: 1, toComp: 'gnd1', toPin: 0 },
    ],
  },
  {
    id: 'voltage-divider',
    title: '۸. تقسیم‌کننده ولتاژ مقاومتی + ولت‌سنج (Voltage Divider)',
    shortTitle: 'تقسیم‌کننده ولتاژ',
    chapterBadge: 'فصل ۲ — تقسیم ولتاژ',
    description:
      'دو مقاومت متوالی R1 و R2 ولتاژ منبع DC را به نسبت مقاومت‌ها تقسیم می‌کنند: Vout = Vin × R2 / (R1 + R2). روی سیم میانی بین R1 و R2 کلیک کنید تا پتانسیل دقیق گره نسبت به زمین (GND) را ببینید!',
    defaultScopeId: 'r2',
    components: [
      { id: 'sup1', type: 'dc_supply', label: 'منبع DC', x: 144, y: 216, rotation: 90, voltage: 12, powerOn: true },
      { id: 'amm1', type: 'ammeter', label: 'آمپرسنج', x: 240, y: 72, rotation: 0 },
      { id: 'r1', type: 'resistor', label: 'مقاومت R1', x: 336, y: 120, rotation: 90, resistance: 200 },
      { id: 'r2', type: 'resistor', label: 'مقاومت R2', x: 336, y: 288, rotation: 90, resistance: 400 },
      { id: 'volt2', type: 'voltmeter', label: 'ولت‌سنج R2', x: 528, y: 288, rotation: 90 },
      { id: 'gnd1', type: 'ground', label: 'زمین (0V)', x: 144, y: 384, rotation: 0 },
    ],
    wires: [
      { id: 'vw1', fromComp: 'sup1', fromPin: 0, toComp: 'amm1', toPin: 0 },
      { id: 'vw2', fromComp: 'amm1', fromPin: 1, toComp: 'r1', toPin: 0 },
      { id: 'vw3', fromComp: 'r1', fromPin: 1, toComp: 'r2', toPin: 0 },
      { id: 'vw4', fromComp: 'r2', fromPin: 0, toComp: 'volt2', toPin: 0 },
      { id: 'vw5', fromComp: 'r2', fromPin: 1, toComp: 'volt2', toPin: 1 },
      { id: 'vw6', fromComp: 'r2', fromPin: 1, toComp: 'sup1', toPin: 1 },
      { id: 'vw7', fromComp: 'sup1', fromPin: 1, toComp: 'gnd1', toPin: 0 },
    ],
  },
  {
    id: 'blank-sandbox',
    title: '۹. میز کار خالی (ساخت مدار آزاد از صفر)',
    shortTitle: 'میز کار خالی',
    chapterBadge: 'ساخت آزاد',
    description:
      'قطعات دلخواه خود را از جعبه ابزار بالا به میز کار اضافه کنید، روی پایه‌ها کلیک کنید تا سیم بکشید و مدار دلخواهتان را آزمایش کنید!',
    components: [
      { id: 'bat1', type: 'battery', label: 'باتری', x: 168, y: 216, rotation: 270, voltage: 9, internalR: 0.5 },
    ],
    wires: [],
  },
];

export const COMPONENT_CATALOG: {
  type: ComponentType;
  nameFa: string;
  group: 'sources' | 'passives' | 'control' | 'meters';
  defaults: Partial<CircuitComponent>;
}[] = [
  { type: 'battery', nameFa: 'باتری DC', group: 'sources', defaults: { voltage: 9, internalR: 0.5, powerOn: true } },
  { type: 'dc_supply', nameFa: 'منبع DC', group: 'sources', defaults: { voltage: 12, powerOn: true } },
  { type: 'ac_supply', nameFa: 'منبع AC', group: 'sources', defaults: { voltage: 12, frequency: 1, powerOn: true } },
  { type: 'ground', nameFa: 'زمین (GND)', group: 'sources', defaults: {} },
  { type: 'resistor', nameFa: 'مقاومت', group: 'passives', defaults: { resistance: 100 } },
  { type: 'capacitor', nameFa: 'خازن', group: 'passives', defaults: { capacitance: 1000 } },
  { type: 'inductor', nameFa: 'القاگر (سیم‌لوله)', group: 'passives', defaults: { inductance: 500 } },
  { type: 'lamp', nameFa: 'لامپ', group: 'passives', defaults: { resistance: 24 } },
  { type: 'fuse', nameFa: 'فیوز ایمنی', group: 'passives', defaults: { maxCurrent: 1.5, blown: false } },
  { type: 'diode', nameFa: 'دیود', group: 'control', defaults: { forwardVoltage: 0.7 } },
  { type: 'led', nameFa: 'دیود LED', group: 'control', defaults: { forwardVoltage: 2.0, ledColor: 'emerald' } },
  { type: 'switch', nameFa: 'کلید', group: 'control', defaults: { closed: true } },
  { type: 'ammeter', nameFa: 'آمپرسنج', group: 'meters', defaults: {} },
  { type: 'voltmeter', nameFa: 'ولت‌سنج', group: 'meters', defaults: {} },
];

export function formatCurrent(amps: number): string {
  const abs = Math.abs(amps);
  if (abs < 1e-5) return '0 A';
  if (abs < 0.01) return `${(amps * 1000).toFixed(2)} mA`;
  if (abs < 1) return `${(amps * 1000).toFixed(1)} mA`;
  return `${amps.toFixed(2)} A`;
}

export function formatVoltage(volts: number): string {
  if (Math.abs(volts) < 1e-3) return '0.00 V';
  if (Math.abs(volts) < 10) return `${volts.toFixed(2)} V`;
  return `${volts.toFixed(1)} V`;
}

export function formatPower(watts: number): string {
  const abs = Math.abs(watts);
  if (abs < 1e-4) return '0 W';
  if (abs < 0.1) return `${(watts * 1000).toFixed(1)} mW`;
  return `${watts.toFixed(2)} W`;
}
