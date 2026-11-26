// ============================================================================
// Pure Physics Solvers for Mechanics, Optics/Waves, Fluids & Calorimetry
// Designed for zero-NaN stability and unit verification.
// ============================================================================

// ---------------------------- OPTICS & PHOTONS ------------------------------

export const HC_EV_NM = 1239.84193; // eV * nm
export const C_LIGHT = 2.99792458e8; // m/s

export interface SnellResult {
  theta1Deg: number;
  theta2Deg: number | null; // null when Total Internal Reflection occurs
  criticalAngleDeg: number | null; // only when n1 > n2
  isTIR: boolean;
  reflectance: number; // Fresnel unpolarized reflectance [0..1]
  transmittance: number; // 1 - reflectance [0..1]
  sinTheta2Raw: number;
}

export function solveSnell(n1: number, n2: number, theta1Deg: number): SnellResult {
  const safeN1 = Math.max(1.0, n1);
  const safeN2 = Math.max(1.0, n2);
  const t1 = Math.max(0, Math.min(89.5, theta1Deg));
  const t1Rad = (t1 * Math.PI) / 180;

  const criticalAngleDeg =
    safeN1 > safeN2 ? (Math.asin(safeN2 / safeN1) * 180) / Math.PI : null;

  const sinT2 = (safeN1 / safeN2) * Math.sin(t1Rad);
  if (sinT2 >= 1 - 1e-9) {
    return {
      theta1Deg: t1,
      theta2Deg: null,
      criticalAngleDeg,
      isTIR: true,
      reflectance: 1,
      transmittance: 0,
      sinTheta2Raw: sinT2,
    };
  }

  const t2Rad = Math.asin(Math.max(-1, Math.min(1, sinT2)));
  const theta2Deg = (t2Rad * 180) / Math.PI;

  // Unpolarized Fresnel reflectance
  const cos1 = Math.cos(t1Rad);
  const cos2 = Math.cos(t2Rad);
  const rsNum = safeN1 * cos1 - safeN2 * cos2;
  const rsDen = safeN1 * cos1 + safeN2 * cos2;
  const rpNum = safeN1 * cos2 - safeN2 * cos1;
  const rpDen = safeN1 * cos2 + safeN2 * cos1;
  const Rs = rsDen !== 0 ? (rsNum / rsDen) ** 2 : 0;
  const Rp = rpDen !== 0 ? (rpNum / rpDen) ** 2 : 0;
  const reflectance = Math.max(0, Math.min(1, 0.5 * (Rs + Rp)));

  return {
    theta1Deg: t1,
    theta2Deg,
    criticalAngleDeg,
    isTIR: false,
    reflectance,
    transmittance: 1 - reflectance,
    sinTheta2Raw: sinT2,
  };
}

/**
 * Cauchy dispersion approximation for optical glass around base index nD (at 589 nm).
 */
export function cauchyGlassIndex(lambdaNm: number, baseIndex = 1.52, dispersionStrength = 0.012): number {
  const lamUm = Math.max(0.25, lambdaNm / 1000);
  const refUm = 0.589;
  return baseIndex + dispersionStrength * (1 / (lamUm * lamUm) - 1 / (refUm * refUm));
}

export interface PrismRayResult {
  lambdaNm: number;
  nPrism: number;
  i1Deg: number;
  r1Deg: number;
  r2Deg: number;
  i2Deg: number | null; // null if TIR on second face
  deviationDeg: number | null;
  tirOnExit: boolean;
}

export function solvePrismRay(
  i1Deg: number,
  apexAngleDeg: number,
  nOutside: number,
  nPrism: number,
  lambdaNm: number
): PrismRayResult {
  const s1 = solveSnell(nOutside, nPrism, i1Deg);
  const r1Deg = s1.theta2Deg ?? 0;
  const r2Deg = apexAngleDeg - r1Deg;

  if (r2Deg < 0) {
    // Ray hits above normal on exit face
    const s2 = solveSnell(nPrism, nOutside, Math.abs(r2Deg));
    const i2Deg = s2.theta2Deg !== null ? -s2.theta2Deg : null;
    const deviationDeg = i2Deg !== null ? i1Deg + i2Deg - apexAngleDeg : null;
    return { lambdaNm, nPrism, i1Deg, r1Deg, r2Deg, i2Deg, deviationDeg, tirOnExit: s2.isTIR };
  }

  const s2 = solveSnell(nPrism, nOutside, r2Deg);
  if (s2.isTIR || s2.theta2Deg === null) {
    return {
      lambdaNm,
      nPrism,
      i1Deg,
      r1Deg,
      r2Deg,
      i2Deg: null,
      deviationDeg: null,
      tirOnExit: true,
    };
  }
  const i2Deg = s2.theta2Deg;
  const deviationDeg = i1Deg + i2Deg - apexAngleDeg;
  return { lambdaNm, nPrism, i1Deg, r1Deg, r2Deg, i2Deg, deviationDeg, tirOnExit: false };
}

/**
 * Converts wavelength (150..780 nm) into a vivid display hex/rgb color string.
 * UV (<380nm) renders as luminous violet-magenta so students can see the UV beam.
 */
export function wavelengthToColor(nm: number): string {
  if (nm < 380) {
    return '#a855f7'; // UV luminous violet
  }
  let r = 0;
  let g = 0;
  let b = 0;
  if (nm >= 380 && nm < 440) {
    r = -(nm - 440) / (440 - 380);
    g = 0;
    b = 1;
  } else if (nm >= 440 && nm < 490) {
    r = 0;
    g = (nm - 440) / (490 - 440);
    b = 1;
  } else if (nm >= 490 && nm < 510) {
    r = 0;
    g = 1;
    b = -(nm - 510) / (510 - 490);
  } else if (nm >= 510 && nm < 580) {
    r = (nm - 510) / (580 - 510);
    g = 1;
    b = 0;
  } else if (nm >= 580 && nm < 645) {
    r = 1;
    g = -(nm - 645) / (645 - 580);
    b = 0;
  } else if (nm >= 645 && nm <= 780) {
    r = 1;
    g = 0;
    b = 0;
  } else {
    r = 0.7;
    g = 0;
    b = 0;
  }

  let factor = 1.0;
  if (nm >= 380 && nm < 420) {
    factor = 0.45 + 0.55 * ((nm - 380) / (420 - 380));
  } else if (nm > 700 && nm <= 780) {
    factor = 0.45 + 0.55 * ((780 - nm) / (780 - 700));
  }

  const gamma = 0.8;
  const toByte = (c: number) => Math.round(255 * Math.pow(Math.max(0, c * factor), gamma));
  const R = toByte(r);
  const G = toByte(g);
  const B = toByte(b);
  return `rgb(${R}, ${G}, ${B})`;
}

export interface PhotoelectricResult {
  photonEnergyEv: number;
  workFunctionEv: number;
  cutoffWavelengthNm: number;
  emitted: boolean;
  kMaxEv: number;
  stoppingVoltageV: number;
  maxElectronSpeedMs: number;
  currentMicroA: number;
}

export function solvePhotoelectric(
  wavelengthNm: number,
  workFunctionEv: number,
  intensityPct: number,
  biasVoltageV = 0
): PhotoelectricResult {
  const safeLam = Math.max(50, wavelengthNm);
  const photonEnergyEv = HC_EV_NM / safeLam;
  const cutoffWavelengthNm = HC_EV_NM / Math.max(0.1, workFunctionEv);
  const emitted = photonEnergyEv > workFunctionEv;
  const kMaxEv = emitted ? photonEnergyEv - workFunctionEv : 0;
  const stoppingVoltageV = kMaxEv; // in Volts numerically equal to K_max in eV

  const electronMassKg = 9.1093837e-31;
  const eCharge = 1.602176634e-19;
  const maxElectronSpeedMs = emitted
    ? Math.sqrt((2 * kMaxEv * eCharge) / electronMassKg)
    : 0;

  let currentMicroA = 0;
  if (emitted) {
    // biasVoltageV < 0 is retarding potential; cutoff when biasVoltageV <= -stoppingVoltageV
    if (biasVoltageV <= -stoppingVoltageV) {
      currentMicroA = 0;
    } else if (biasVoltageV >= 0) {
      currentMicroA = intensityPct * 0.45;
    } else {
      const frac = Math.max(0, 1 + biasVoltageV / Math.max(1e-6, stoppingVoltageV));
      currentMicroA = intensityPct * 0.45 * Math.pow(frac, 0.8);
    }
  }

  return {
    photonEnergyEv,
    workFunctionEv,
    cutoffWavelengthNm,
    emitted,
    kMaxEv,
    stoppingVoltageV,
    maxElectronSpeedMs,
    currentMicroA,
  };
}

// ------------------------- FLUIDS & BUOYANCY --------------------------------

export const P_ATM_PA = 101325; // 1 atm in Pa

export interface BuoyancyResult {
  rhoFluid: number;
  rhoObject: number;
  volumeM3: number;
  massKg: number;
  weightN: number;
  floats: boolean;
  submergedFraction: number; // 0..1
  submergedVolumeM3: number;
  buoyantForceN: number;
  apparentWeightN: number; // spring scale reading in fluid
  netAccelMs2: number; // initial free-release accel if fully submerged
}

export function solveBuoyancy(
  rhoFluid: number,
  rhoObject: number,
  volumeLiters: number,
  g = 9.8
): BuoyancyResult {
  const safeFluid = Math.max(100, rhoFluid);
  const safeObj = Math.max(50, rhoObject);
  const volumeM3 = Math.max(0.0001, volumeLiters / 1000);
  const massKg = safeObj * volumeM3;
  const weightN = massKg * g;
  const floats = safeObj <= safeFluid;
  const submergedFraction = floats ? safeObj / safeFluid : 1;
  const submergedVolumeM3 = volumeM3 * submergedFraction;
  const buoyantForceN = safeFluid * submergedVolumeM3 * g;
  const apparentWeightN = Math.max(0, weightN - buoyantForceN);
  const netAccelMs2 = ((safeObj - safeFluid) / safeObj) * g;

  return {
    rhoFluid: safeFluid,
    rhoObject: safeObj,
    volumeM3,
    massKg,
    weightN,
    floats,
    submergedFraction,
    submergedVolumeM3,
    buoyantForceN,
    apparentWeightN,
    netAccelMs2,
  };
}

export interface HydrostaticResult {
  depthM: number;
  gaugePa: number;
  absolutePa: number;
  gaugeKPa: number;
  absoluteKPa: number;
  absoluteAtm: number;
}

export function solveHydrostaticPressure(
  rhoFluid: number,
  depthM: number,
  g = 9.8
): HydrostaticResult {
  const h = Math.max(0, depthM);
  const gaugePa = rhoFluid * g * h;
  const absolutePa = P_ATM_PA + gaugePa;
  return {
    depthM: h,
    gaugePa,
    absolutePa,
    gaugeKPa: gaugePa / 1000,
    absoluteKPa: absolutePa / 1000,
    absoluteAtm: absolutePa / P_ATM_PA,
  };
}

// --------------------- CALORIMETER & PHASE CHANGES --------------------------

export const C_ICE = 2100; // J/(kg.K)
export const C_WATER = 4200; // J/(kg.K)
export const C_STEAM = 2000; // J/(kg.K)
export const L_FUSION = 334000; // J/kg
export const L_VAPOR = 2260000; // J/kg

export type SubstanceId = 'ice' | 'water' | 'steam' | 'copper' | 'iron' | 'aluminum';

export interface SubstanceMeta {
  id: SubstanceId;
  nameFa: string;
  isH2O: boolean;
  c: number; // J/(kg.K) for current phase / metal
  tMin: number;
  tMax: number;
  defaultT: number;
  defaultMass: number;
  color: string;
}

export const SUBSTANCES: Record<SubstanceId, SubstanceMeta> = {
  ice: {
    id: 'ice',
    nameFa: 'یخ',
    isH2O: true,
    c: C_ICE,
    tMin: -40,
    tMax: 0,
    defaultT: -20,
    defaultMass: 0.5,
    color: '#38bdf8',
  },
  water: {
    id: 'water',
    nameFa: 'آب مایع',
    isH2O: true,
    c: C_WATER,
    tMin: 0,
    tMax: 100,
    defaultT: 40,
    defaultMass: 0.6,
    color: '#0284c7',
  },
  steam: {
    id: 'steam',
    nameFa: 'بخار آب',
    isH2O: true,
    c: C_STEAM,
    tMin: 100,
    tMax: 160,
    defaultT: 110,
    defaultMass: 0.1,
    color: '#94a3b8',
  },
  copper: {
    id: 'copper',
    nameFa: 'مس (Cu)',
    isH2O: false,
    c: 385,
    tMin: -30,
    tMax: 350,
    defaultT: 220,
    defaultMass: 0.8,
    color: '#d97706',
  },
  iron: {
    id: 'iron',
    nameFa: 'آهن (Fe)',
    isH2O: false,
    c: 450,
    tMin: -30,
    tMax: 350,
    defaultT: 200,
    defaultMass: 0.7,
    color: '#64748b',
  },
  aluminum: {
    id: 'aluminum',
    nameFa: 'آلومینیم (Al)',
    isH2O: false,
    c: 900,
    tMin: -30,
    tMax: 350,
    defaultT: 180,
    defaultMass: 0.5,
    color: '#0ea5e9',
  },
};

export interface CalorimeterItem {
  substance: SubstanceId;
  massKg: number;
  tempC: number;
}

export interface CalorimeterResult {
  finalTempC: number;
  totalH2OMassKg: number;
  iceMassKg: number;
  waterMassKg: number;
  steamMassKg: number;
  icePct: number;
  waterPct: number;
  steamPct: number;
  regime: 'solid_ice' | 'ice_water_mix' | 'liquid_water' | 'water_steam_mix' | 'steam' | 'metals_only';
  itemHeatJ: number[]; // Q_i absorbed (>0) or released (<0) by each item; sum == 0
}

/**
 * Enthalpy of a single item relative to liquid water at 0°C (or metal at 0°C).
 */
function itemInitialEnthalpy(item: CalorimeterItem): number {
  const m = Math.max(0, item.massKg);
  const T = item.tempC;
  const meta = SUBSTANCES[item.substance];
  if (!meta.isH2O) {
    return m * meta.c * T;
  }
  if (item.substance === 'ice') {
    const clampedT = Math.min(0, T);
    return m * (-L_FUSION + C_ICE * clampedT);
  }
  if (item.substance === 'steam') {
    const clampedT = Math.max(100, T);
    return m * (C_WATER * 100 + L_VAPOR + C_STEAM * (clampedT - 100));
  }
  // liquid water
  const clampedT = Math.max(0, Math.min(100, T));
  return m * C_WATER * clampedT;
}

/**
 * Exact enthalpy-conservation solver for 2 or 3 arbitrary substances (including H2O phase transitions).
 */
export function solveCalorimeter(items: CalorimeterItem[]): CalorimeterResult {
  const active = items.filter((it) => it.massKg > 1e-9);
  if (active.length === 0) {
    return {
      finalTempC: 20,
      totalH2OMassKg: 0,
      iceMassKg: 0,
      waterMassKg: 0,
      steamMassKg: 0,
      icePct: 0,
      waterPct: 0,
      steamPct: 0,
      regime: 'metals_only',
      itemHeatJ: items.map(() => 0),
    };
  }

  let totalH = 0;
  let mH2O = 0;
  let cMetalSum = 0;

  const hInit = items.map((it) => {
    const h = itemInitialEnthalpy(it);
    totalH += h;
    const meta = SUBSTANCES[it.substance];
    if (meta.isH2O) mH2O += Math.max(0, it.massKg);
    else cMetalSum += Math.max(0, it.massKg) * meta.c;
    return h;
  });

  let finalTempC = 0;
  let iceMassKg = 0;
  let waterMassKg = 0;
  let steamMassKg = 0;
  let regime: CalorimeterResult['regime'] = 'liquid_water';

  if (mH2O <= 1e-9) {
    // Only metals
    finalTempC = cMetalSum > 0 ? totalH / cMetalSum : 20;
    regime = 'metals_only';
  } else {
    const H_0_minus = -mH2O * L_FUSION; // all H2O solid ice at 0°C, metals at 0°C
    const H_0_plus = 0; // all H2O liquid water at 0°C, metals at 0°C
    const H_100_minus = (mH2O * C_WATER + cMetalSum) * 100; // all H2O liquid at 100°C
    const H_100_plus = H_100_minus + mH2O * L_VAPOR; // all H2O steam at 100°C

    if (totalH < H_0_minus) {
      // All ice below 0°C
      finalTempC = (totalH - H_0_minus) / (mH2O * C_ICE + cMetalSum);
      iceMassKg = mH2O;
      regime = 'solid_ice';
    } else if (totalH <= H_0_plus) {
      // Ice + water equilibrium at exactly 0°C
      finalTempC = 0;
      waterMassKg = (totalH - H_0_minus) / L_FUSION;
      iceMassKg = Math.max(0, mH2O - waterMassKg);
      regime = 'ice_water_mix';
    } else if (totalH < H_100_minus) {
      // All liquid water between 0°C and 100°C
      finalTempC = totalH / (mH2O * C_WATER + cMetalSum);
      waterMassKg = mH2O;
      regime = 'liquid_water';
    } else if (totalH <= H_100_plus) {
      // Water + steam equilibrium at exactly 100°C
      finalTempC = 100;
      steamMassKg = (totalH - H_100_minus) / L_VAPOR;
      waterMassKg = Math.max(0, mH2O - steamMassKg);
      regime = 'water_steam_mix';
    } else {
      // Superheated steam above 100°C
      finalTempC = 100 + (totalH - H_100_plus) / (mH2O * C_STEAM + cMetalSum);
      steamMassKg = mH2O;
      regime = 'steam';
    }
  }

  // Final specific enthalpy of H2O at equilibrium (per kg)
  let hH2OFinalPerKg = 0;
  if (mH2O > 1e-9) {
    const hMetalsFinal = cMetalSum * finalTempC;
    hH2OFinalPerKg = (totalH - hMetalsFinal) / mH2O;
  }

  const itemHeatJ = items.map((it, idx) => {
    const meta = SUBSTANCES[it.substance];
    const hFinal = meta.isH2O
      ? Math.max(0, it.massKg) * hH2OFinalPerKg
      : Math.max(0, it.massKg) * meta.c * finalTempC;
    return hFinal - hInit[idx];
  });

  const icePct = mH2O > 1e-9 ? (iceMassKg / mH2O) * 100 : 0;
  const waterPct = mH2O > 1e-9 ? (waterMassKg / mH2O) * 100 : 0;
  const steamPct = mH2O > 1e-9 ? (steamMassKg / mH2O) * 100 : 0;

  return {
    finalTempC,
    totalH2OMassKg: mH2O,
    iceMassKg,
    waterMassKg,
    steamMassKg,
    icePct,
    waterPct,
    steamPct,
    regime,
    itemHeatJ,
  };
}
