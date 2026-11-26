// Quantitative Chemistry Simulation Engine for Iranian High School (Chem 10, 11, 12)
// Pure TypeScript, SSR-safe, NaN-free, standard KaTeX markup only.

export const KW = 1.0e-14;
export const FARADAY = 96485; // C / mol e-
export const STP_MOLAR_VOL = 22.4; // L / mol
export const R_GAS_KJ = 0.008314; // kJ / (mol.K)

export function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, val));
}

export function formatSciTex(val: number, digits = 2): string {
  if (!Number.isFinite(val) || val === 0) return '0';
  const abs = Math.abs(val);
  if (abs >= 1e-2 && abs < 1e4) {
    return val.toFixed(digits);
  }
  const exp = Math.floor(Math.log10(abs));
  const mant = val / Math.pow(10, exp);
  return `${mant.toFixed(digits)} \\times 10^{${exp}}`;
}

// ============================================================================
// 1. ACID-BASE & TITRATION pH ENGINE (Chem 12 Ch. 1)
// ============================================================================

export type AcidId = 'hcl' | 'hno3' | 'h2so4' | 'hf' | 'hcooh' | 'ch3cooh' | 'hcn';
export type BaseId = 'naoh' | 'koh';
export type IndicatorId = 'phenolphthalein' | 'methyl_orange' | 'bromothymol_blue' | 'universal';

export interface AcidSpec {
  id: AcidId;
  formulaTex: string;
  anionTex: string;
  nameFa: string;
  strong: boolean;
  protons: 1 | 2;
  ka: number; // Infinity for strong
  pKa: number | null;
  badgeFa: string;
}

export interface BaseSpec {
  id: BaseId;
  formulaTex: string;
  cationTex: string;
  nameFa: string;
}

export interface IndicatorSpec {
  id: IndicatorId;
  nameFa: string;
  rangeFa: string;
  acidColorFa: string;
  baseColorFa: string;
  pKaRange: [number, number];
}

export const ACIDS: AcidSpec[] = [
  {
    id: 'hcl',
    formulaTex: '\\text{HCl}',
    anionTex: '\\text{Cl}^-',
    nameFa: 'هیدروکلریک اسید',
    strong: true,
    protons: 1,
    ka: Infinity,
    pKa: null,
    badgeFa: 'اسید قوی (تک‌پروتونی)',
  },
  {
    id: 'hno3',
    formulaTex: '\\text{HNO}_3',
    anionTex: '\\text{NO}_3^-',
    nameFa: 'نیتریک اسید',
    strong: true,
    protons: 1,
    ka: Infinity,
    pKa: null,
    badgeFa: 'اسید قوی (تک‌پروتونی)',
  },
  {
    id: 'h2so4',
    formulaTex: '\\text{H}_2\\text{SO}_4',
    anionTex: '\\text{SO}_4^{2-}',
    nameFa: 'سولفوریک اسید',
    strong: true,
    protons: 2,
    ka: Infinity,
    pKa: null,
    badgeFa: 'اسید قوی (دوپروتونی)',
  },
  {
    id: 'hf',
    formulaTex: '\\text{HF}',
    anionTex: '\\text{F}^-',
    nameFa: 'هیدروفلوئوریک اسید',
    strong: false,
    protons: 1,
    ka: 6.8e-4,
    pKa: 3.17,
    badgeFa: 'اسید ضعیف (نسبتاً قوی‌تر)',
  },
  {
    id: 'hcooh',
    formulaTex: '\\text{HCOOH}',
    anionTex: '\\text{HCOO}^-',
    nameFa: 'فرمیک اسید (متانوئیک)',
    strong: false,
    protons: 1,
    ka: 1.8e-4,
    pKa: 3.74,
    badgeFa: 'اسید ضعیف آلی',
  },
  {
    id: 'ch3cooh',
    formulaTex: '\\text{CH}_3\\text{COOH}',
    anionTex: '\\text{CH}_3\\text{COO}^-',
    nameFa: 'استیک اسید (اتانوئیک)',
    strong: false,
    protons: 1,
    ka: 1.8e-5,
    pKa: 4.74,
    badgeFa: 'اسید ضعیف (سرکه)',
  },
  {
    id: 'hcn',
    formulaTex: '\\text{HCN}',
    anionTex: '\\text{CN}^-',
    nameFa: 'هیدروسیانیک اسید',
    strong: false,
    protons: 1,
    ka: 4.9e-10,
    pKa: 9.31,
    badgeFa: 'اسید بسیار ضعیف',
  },
];

export const BASES: BaseSpec[] = [
  { id: 'naoh', formulaTex: '\\text{NaOH}', cationTex: '\\text{Na}^+', nameFa: 'سدیم هیدروکسید' },
  { id: 'koh', formulaTex: '\\text{KOH}', cationTex: '\\text{K}^+', nameFa: 'پتاسیم هیدروکسید' },
];

export const INDICATORS: IndicatorSpec[] = [
  {
    id: 'phenolphthalein',
    nameFa: 'فنل‌فتالئین',
    rangeFa: '۸.۲ تا ۱۰.۰',
    acidColorFa: 'بی‌رنگ',
    baseColorFa: 'سرخابی / ارغوانی',
    pKaRange: [8.2, 10.0],
  },
  {
    id: 'methyl_orange',
    nameFa: 'متیل‌اورنج',
    rangeFa: '۳.۱ تا ۴.۴',
    acidColorFa: 'قرمز',
    baseColorFa: 'زرد',
    pKaRange: [3.1, 4.4],
  },
  {
    id: 'bromothymol_blue',
    nameFa: 'برموتیمول آبی',
    rangeFa: '۶.۰ تا ۷.۶',
    acidColorFa: 'زرد',
    baseColorFa: 'آبی (سبز در خنثی)',
    pKaRange: [6.0, 7.6],
  },
  {
    id: 'universal',
    nameFa: 'شناساگر همگانی',
    rangeFa: '۰ تا ۱۴ (طیف کامل)',
    acidColorFa: 'قرمز تا نارنجی',
    baseColorFa: 'آبی تا بنفش',
    pKaRange: [0, 14],
  },
];

export function getAcidSpec(id: AcidId): AcidSpec {
  return ACIDS.find((a) => a.id === id) ?? ACIDS[0];
}

export function getBaseSpec(id: BaseId): BaseSpec {
  return BASES.find((b) => b.id === id) ?? BASES[0];
}

export interface TitrationInput {
  acidId: AcidId;
  acidConcM: number; // mol/L (0.01 - 0.5)
  acidVolMl: number; // mL (10 - 50)
  baseId: BaseId;
  baseConcM: number; // mol/L (0.01 - 0.5)
  baseVolMl: number; // mL (0 - 60)
}

export interface TitrationResult {
  pH: number;
  pOH: number;
  h3o: number;
  oh: number;
  haConc: number;
  aMinusConc: number;
  cationConc: number;
  alphaInitial: number; // ionization degree of pure initial acid (0..1)
  alphaCurrent: number; // fraction ionized in current mixture (0..1)
  vEqMl: number; // equivalence volume of base in mL
  pHEq: number; // pH at exact equivalence point
  conductivityMs: number; // relative specific conductivity (mS/cm proxy)
  bulbBrightness: number; // 0..1 for visual glowing lamp
  regimeFa: string;
  formulaHintTex: string;
}

function solveWeakAcidChargeBalance(caMix: number, cbMix: number, ka: number): number {
  // Exact charge balance: h + cbMix = Kw/h + caMix * Ka / (h + Ka)
  // f(pH) = h + cbMix - Kw/h - caMix * Ka / (h + Ka), strictly decreasing in pH!
  // At pH = -1 (h = 10): f > 0. At pH = 15 (h = 1e-15): f < 0.
  let lo = -1.0;
  let hi = 15.0;
  for (let i = 0; i < 64; i++) {
    const mid = 0.5 * (lo + hi);
    const h = Math.pow(10, -mid);
    const f = h + cbMix - KW / h - (caMix * ka) / (h + ka);
    if (f > 0) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return Math.pow(10, -0.5 * (lo + hi));
}

function solvePointCore(
  acid: AcidSpec,
  acidConcM: number,
  acidVolMl: number,
  baseConcM: number,
  baseVolMl: number
): { h3o: number; oh: number; haConc: number; aMinusConc: number; cationConc: number } {
  const va = Math.max(acidVolMl, 0.1);
  const vb = Math.max(baseVolMl, 0);
  const vTot = va + vb;
  const caMix = (acidConcM * va) / vTot;
  const cbMix = (baseConcM * vb) / vTot;

  if (acid.strong) {
    const delta = acid.protons * caMix - cbMix;
    let h3o: number;
    let oh: number;
    if (delta >= 0) {
      h3o = 0.5 * (delta + Math.sqrt(delta * delta + 4 * KW));
      oh = KW / h3o;
    } else {
      oh = 0.5 * (-delta + Math.sqrt(delta * delta + 4 * KW));
      h3o = KW / oh;
    }
    return {
      h3o,
      oh,
      haConc: 0,
      aMinusConc: caMix,
      cationConc: cbMix,
    };
  }

  const h3o = solveWeakAcidChargeBalance(caMix, cbMix, acid.ka);
  const oh = KW / h3o;
  const aMinusConc = (caMix * acid.ka) / (h3o + acid.ka);
  const haConc = Math.max(0, caMix - aMinusConc);
  return {
    h3o,
    oh,
    haConc,
    aMinusConc,
    cationConc: cbMix,
  };
}

export function calculateTitrationPoint(input: TitrationInput): TitrationResult {
  const acid = getAcidSpec(input.acidId);
  const ca = clamp(input.acidConcM, 0.005, 1.0);
  const va = clamp(input.acidVolMl, 5, 100);
  const cb = clamp(input.baseConcM, 0.005, 1.0);
  const vb = clamp(input.baseVolMl, 0, 100);

  const vEqMl = (acid.protons * ca * va) / cb;
  const core = solvePointCore(acid, ca, va, cb, vb);
  const eqCore = solvePointCore(acid, ca, va, cb, vEqMl);

  const pH = clamp(-Math.log10(Math.max(core.h3o, 1e-16)), 0, 14);
  const pOH = clamp(14 - pH, 0, 14);
  const pHEq = clamp(-Math.log10(Math.max(eqCore.h3o, 1e-16)), 0, 14);

  // Initial pure-acid ionization degree
  let alphaInitial = 1;
  if (!acid.strong) {
    const h0 = solveWeakAcidChargeBalance(ca, 0, acid.ka);
    alphaInitial = clamp((acid.ka) / (h0 + acid.ka), 0, 1);
  }

  const totalAcidMix = core.haConc + core.aMinusConc;
  const alphaCurrent = acid.strong
    ? 1
    : totalAcidMix > 1e-12
    ? clamp(core.aMinusConc / totalAcidMix, 0, 1)
    : 0;

  // Limiting molar conductivity weighted (mS/cm proxy for 0..0.5 M solutions)
  // H3O+ ~ 350, OH- ~ 198, Na+/K+ ~ 60, A- ~ 65 (x protons for SO4^2-)
  const anionChargeFactor = acid.protons === 2 ? 2.4 : 1.0;
  const kappa =
    350 * core.h3o +
    198 * core.oh +
    60 * core.cationConc +
    65 * anionChargeFactor * core.aMinusConc;
  const conductivityMs = Number(kappa.toFixed(2));
  const bulbBrightness = clamp(Math.pow(kappa / 34, 0.48), 0.04, 1);

  let regimeFa = '';
  let formulaHintTex = '';

  const relEq = vEqMl > 0 ? vb / vEqMl : 0;
  if (vb <= 0.01) {
    if (acid.strong) {
      regimeFa = 'اسید قوی خالص (یونش ۱۰۰٪)';
      formulaHintTex =
        acid.protons === 2
          ? `[\\text{H}_3\\text{O}^+] = 2C_a = ${(2 * ca).toFixed(3)}\\ \\text{M} \\implies \\text{pH} = ${pH.toFixed(2)}`
          : `[\\text{H}_3\\text{O}^+] = C_a = ${ca.toFixed(3)}\\ \\text{M} \\implies \\text{pH} = ${pH.toFixed(2)}`;
    } else {
      regimeFa = 'اسید ضعیف خالص (تعادل یونش جزئی)';
      formulaHintTex = `K_a = \\frac{[\\text{H}_3\\text{O}^+][\\text{A}^-]}{[\\text{HA}]} = ${formatSciTex(acid.ka)}, \\quad \\alpha = ${(alphaInitial * 100).toFixed(2)}\\%`;
    }
  } else if (Math.abs(vb - vEqMl) <= Math.max(0.15, vEqMl * 0.01)) {
    if (acid.strong) {
      regimeFa = 'نقطه هم‌ارزی (خنثی کامل، pH = 7)';
      formulaHintTex = `n_{\\text{H}^+} = n_{\\text{OH}^-} \\implies [\\text{H}_3\\text{O}^+] = 10^{-7}\\ \\text{M}, \\quad \\text{pH} = 7.00`;
    } else {
      regimeFa = 'نقطه هم‌ارزی (آبکافت آنیون باز مزدوج → محیط بازی)';
      formulaHintTex = `K_b = \\frac{K_w}{K_a} = ${formatSciTex(KW / acid.ka)} \\implies \\text{pH}_{\\text{eq}} = ${pHEq.toFixed(2)} > 7`;
    }
  } else if (vb < vEqMl) {
    if (acid.strong) {
      regimeFa = 'پیش از هم‌ارزی (اسید قوی اضافی)';
      formulaHintTex = `[\\text{H}_3\\text{O}^+] = \\frac{n_{\\text{H}^+} - n_{\\text{OH}^-}}{V_{\\text{total}}} = ${formatSciTex(core.h3o)}\\ \\text{M}`;
    } else if (Math.abs(relEq - 0.5) < 0.06) {
      regimeFa = 'نقطه نیم‌هم‌ارزی (بافر حداکثری: pH ≈ pKa)';
      formulaHintTex = `[\\text{HA}] \\approx [\\text{A}^-] \\implies \\text{pH} \\approx \\text{p}K_a = ${acid.pKa?.toFixed(2)}`;
    } else {
      regimeFa = 'ناحیه بافر اسیدی (مخلوط HA و A⁻)';
      formulaHintTex = `\\text{pH} = \\text{p}K_a + \\log\\frac{[\\text{A}^-]}{[\\text{HA}]} = ${pH.toFixed(2)}`;
    }
  } else {
    regimeFa = 'پس از نقطه هم‌ارزی (باز قوی اضافی)';
    formulaHintTex = `[\\text{OH}^-] = \\frac{n_{\\text{OH}^-} - n_{\\text{H}^+}}{V_{\\text{total}}} = ${formatSciTex(core.oh)}\\ \\text{M}, \\quad \\text{pH} = ${pH.toFixed(2)}`;
  }

  return {
    pH,
    pOH,
    h3o: core.h3o,
    oh: core.oh,
    haConc: core.haConc,
    aMinusConc: core.aMinusConc,
    cationConc: core.cationConc,
    alphaInitial,
    alphaCurrent,
    vEqMl,
    pHEq,
    conductivityMs,
    bulbBrightness,
    regimeFa,
    formulaHintTex,
  };
}

export interface TitrationCurvePoint {
  vBaseMl: number;
  pH: number;
}

export function generateTitrationCurve(
  input: Omit<TitrationInput, 'baseVolMl'>,
  maxVolMl = 60
): TitrationCurvePoint[] {
  const acid = getAcidSpec(input.acidId);
  const vEq = (acid.protons * input.acidConcM * input.acidVolMl) / Math.max(input.baseConcM, 0.005);

  const sampleVols = new Set<number>();
  for (let v = 0; v <= maxVolMl; v += 1.0) {
    sampleVols.add(Number(v.toFixed(2)));
  }
  // Extra resolution right around the equivalence steep jump!
  if (vEq > 0 && vEq <= maxVolMl) {
    for (let dv = -2.0; dv <= 2.0; dv += 0.1) {
      const v = clamp(vEq + dv, 0, maxVolMl);
      sampleVols.add(Number(v.toFixed(3)));
    }
    sampleVols.add(Number(vEq.toFixed(4)));
  }

  const sorted = Array.from(sampleVols).sort((a, b) => a - b);
  return sorted.map((vBaseMl) => {
    const res = calculateTitrationPoint({ ...input, baseVolMl: vBaseMl });
    return { vBaseMl, pH: res.pH };
  });
}

// Smooth RGB color interpolation for the 4 indicators
type RGB = [number, number, number];

function lerpRgb(c1: RGB, c2: RGB, t: number): RGB {
  const u = clamp(t, 0, 1);
  return [
    Math.round(c1[0] + (c2[0] - c1[0]) * u),
    Math.round(c1[1] + (c2[1] - c1[1]) * u),
    Math.round(c1[2] + (c2[2] - c1[2]) * u),
  ];
}

function rgbToHex([r, g, b]: RGB): string {
  const hex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

export interface IndicatorColorResult {
  hex: string;
  rgba: string;
  alphaOpacity: number;
  labelFa: string;
}

export function getIndicatorColor(indicatorId: IndicatorId, pH: number): IndicatorColorResult {
  const p = clamp(pH, 0, 14);

  if (indicatorId === 'phenolphthalein') {
    // Colorless below 8.2 -> vibrant magenta pink at 10.0
    const t = clamp((p - 8.2) / (10.0 - 8.2), 0, 1);
    const rgb = lerpRgb([224, 242, 254], [236, 72, 153], t);
    const alpha = 0.24 + 0.58 * t;
    const labelFa = t < 0.08 ? 'بی‌رنگ (شفاف)' : t < 0.55 ? 'صورتی کمرنگ (آستانه تغییر رنگ)' : 'سرخابی پررنگ';
    return {
      hex: rgbToHex(rgb),
      rgba: `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(2)})`,
      alphaOpacity: alpha,
      labelFa,
    };
  }

  if (indicatorId === 'methyl_orange') {
    // Red (<3.1) -> Orange (3.7) -> Yellow (>4.4)
    let rgb: RGB;
    let labelFa: string;
    if (p <= 3.1) {
      rgb = [239, 68, 68];
      labelFa = 'قرمز';
    } else if (p < 3.75) {
      rgb = lerpRgb([239, 68, 68], [249, 115, 22], (p - 3.1) / 0.65);
      labelFa = 'قرمز-نارنجی';
    } else if (p < 4.4) {
      rgb = lerpRgb([249, 115, 22], [250, 204, 21], (p - 3.75) / 0.65);
      labelFa = 'نارنجی-زرد';
    } else {
      rgb = [250, 204, 21];
      labelFa = 'زرد';
    }
    return {
      hex: rgbToHex(rgb),
      rgba: `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.72)`,
      alphaOpacity: 0.72,
      labelFa,
    };
  }

  if (indicatorId === 'bromothymol_blue') {
    // Yellow (<6.0) -> Green (7.0) -> Blue (>7.6)
    let rgb: RGB;
    let labelFa: string;
    if (p <= 6.0) {
      rgb = [250, 204, 21];
      labelFa = 'زرد (محیط اسیدی)';
    } else if (p < 7.0) {
      rgb = lerpRgb([250, 204, 21], [34, 197, 94], (p - 6.0) / 1.0);
      labelFa = p > 6.7 ? 'سبز (نزدیک خنثی)' : 'زرد مایل به سبز';
    } else if (p < 7.6) {
      rgb = lerpRgb([34, 197, 94], [37, 99, 235], (p - 7.0) / 0.6);
      labelFa = p < 7.25 ? 'سبز (خنثی)' : 'سبز-آبی';
    } else {
      rgb = [37, 99, 235];
      labelFa = 'آبی (محیط بازی)';
    }
    return {
      hex: rgbToHex(rgb),
      rgba: `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.72)`,
      alphaOpacity: 0.72,
      labelFa,
    };
  }

  // Universal indicator stops (pH 0..14)
  const stops: { pH: number; rgb: RGB; labelFa: string }[] = [
    { pH: 0, rgb: [185, 28, 28], labelFa: 'قرمز بسیار پررنگ' },
    { pH: 2, rgb: [239, 68, 68], labelFa: 'قرمز' },
    { pH: 4, rgb: [249, 115, 22], labelFa: 'نارنجی' },
    { pH: 6, rgb: [234, 179, 8], labelFa: 'زرد' },
    { pH: 7, rgb: [34, 197, 94], labelFa: 'سبز خنثی' },
    { pH: 8.5, rgb: [20, 184, 166], labelFa: 'فیروزه‌ای' },
    { pH: 10.5, rgb: [37, 99, 235], labelFa: 'آبی' },
    { pH: 12.5, rgb: [99, 102, 241], labelFa: 'نیلی' },
    { pH: 14, rgb: [126, 34, 206], labelFa: 'بنفش عمیق' },
  ];

  for (let i = 0; i < stops.length - 1; i++) {
    if (p >= stops[i].pH && p <= stops[i + 1].pH) {
      const t = (p - stops[i].pH) / (stops[i + 1].pH - stops[i].pH);
      const rgb = lerpRgb(stops[i].rgb, stops[i + 1].rgb, t);
      const labelFa = t < 0.5 ? stops[i].labelFa : stops[i + 1].labelFa;
      return {
        hex: rgbToHex(rgb),
        rgba: `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.76)`,
        alphaOpacity: 0.76,
        labelFa,
      };
    }
  }
  const last = stops[stops.length - 1];
  return {
    hex: rgbToHex(last.rgb),
    rgba: `rgba(${last.rgb[0]}, ${last.rgb[1]}, ${last.rgb[2]}, 0.76)`,
    alphaOpacity: 0.76,
    labelFa: last.labelFa,
  };
}

// ============================================================================
// 2. SOLUBILITY CURVES & CRYSTALLIZATION ENGINE (Chem 10 Ch. 3)
// ============================================================================

export type SaltId = 'kno3' | 'nano3' | 'kcl' | 'nacl' | 'li2so4';

export interface SaltSpec {
  id: SaltId;
  formulaTex: string;
  nameFa: string;
  color: string;
  crystalColor: string;
  exothermic: boolean;
  noteFa: string;
  // g per 100g H2O at 0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100 °C
  curvePoints: number[];
}

export const SALTS: SaltSpec[] = [
  {
    id: 'kno3',
    formulaTex: '\\text{KNO}_3',
    nameFa: 'پتاسیم نیترات',
    color: '#ef4444',
    crystalColor: '#fecaca',
    exothermic: false,
    noteFa: 'انحلال شدیداً گرماگیر — مناسب‌ترین نمک برای تبلور با سردکردن!',
    curvePoints: [13.3, 20.9, 31.6, 45.8, 63.9, 85.5, 110.0, 138.0, 169.0, 202.0, 246.0],
  },
  {
    id: 'nano3',
    formulaTex: '\\text{NaNO}_3',
    nameFa: 'سدیم نیترات',
    color: '#f59e0b',
    crystalColor: '#fef3c7',
    exothermic: false,
    noteFa: 'انحلال‌پذیری بسیار زیاد در آب و افزایش خطی ملایم با دما.',
    curvePoints: [73.0, 80.0, 88.0, 96.0, 104.0, 114.0, 124.0, 136.0, 148.0, 162.0, 176.0],
  },
  {
    id: 'kcl',
    formulaTex: '\\text{KCl}',
    nameFa: 'پتاسیم کلرید',
    color: '#10b981',
    crystalColor: '#d1fae5',
    exothermic: false,
    noteFa: 'افزایش خطی و منظم انحلال‌پذیری با افزایش دما.',
    curvePoints: [27.6, 31.0, 34.0, 37.0, 40.0, 42.6, 45.5, 48.3, 51.1, 54.0, 56.7],
  },
  {
    id: 'nacl',
    formulaTex: '\\text{NaCl}',
    nameFa: 'سدیم کلرید (نمک خوراکی)',
    color: '#3b82f6',
    crystalColor: '#dbeafe',
    exothermic: false,
    noteFa: 'انحلال‌پذیری تقریباً مستقل از دما (شیب بسیار کم).',
    curvePoints: [35.7, 35.8, 36.0, 36.3, 36.6, 37.0, 37.3, 37.8, 38.4, 39.0, 39.8],
  },
  {
    id: 'li2so4',
    formulaTex: '\\text{Li}_2\\text{SO}_4',
    nameFa: 'لیتیم سولفات',
    color: '#8b5cf6',
    crystalColor: '#ede9fe',
    exothermic: true,
    noteFa: 'استثنای مهم کتاب درسی! انحلال گرمازا ← با افزایش دما انحلال‌پذیری کم می‌شود.',
    curvePoints: [36.1, 35.5, 34.8, 34.2, 33.7, 33.2, 32.6, 32.0, 31.4, 30.8, 30.0],
  },
];

export function getSaltSpec(id: SaltId): SaltSpec {
  return SALTS.find((s) => s.id === id) ?? SALTS[0];
}

export function getSolubilityPer100g(saltId: SaltId, tempC: number): number {
  const salt = getSaltSpec(saltId);
  const t = clamp(tempC, 0, 100);
  const idx = Math.min(Math.floor(t / 10), 9);
  const frac = (t - idx * 10) / 10;
  return salt.curvePoints[idx] + (salt.curvePoints[idx + 1] - salt.curvePoints[idx]) * frac;
}

export interface SolubilityState {
  solubilityPer100g: number;
  maxDissolvableG: number;
  dissolvedG: number;
  precipitateG: number;
  massPercent: number;
  status: 'unsaturated' | 'saturated' | 'precipitate';
  statusFa: string;
}

export function calculateSolubilityState(
  saltId: SaltId,
  tempC: number,
  addedSaltG: number,
  waterMassG = 100
): SolubilityState {
  const s100 = getSolubilityPer100g(saltId, tempC);
  const w = Math.max(waterMassG, 10);
  const maxDiss = s100 * (w / 100);
  const added = Math.max(addedSaltG, 0);
  const dissolvedG = Math.min(added, maxDiss);
  const precipitateG = Math.max(0, added - maxDiss);
  const massPercent = dissolvedG > 0 ? (dissolvedG / (w + dissolvedG)) * 100 : 0;

  let status: 'unsaturated' | 'saturated' | 'precipitate';
  let statusFa: string;
  if (precipitateG > 0.4) {
    status = 'precipitate';
    statusFa = 'سیرشده همراه با بلور و رسوب';
  } else if (Math.abs(added - maxDiss) <= 0.4 && added > 0) {
    status = 'saturated';
    statusFa = 'سیرشده دقیق (در آستانه تبلور)';
  } else {
    status = 'unsaturated';
    statusFa = 'سیرنشده (قابلیت حل نمک بیشتر)';
  }

  return {
    solubilityPer100g: Number(s100.toFixed(1)),
    maxDissolvableG: Number(maxDiss.toFixed(1)),
    dissolvedG: Number(dissolvedG.toFixed(1)),
    precipitateG: Number(precipitateG.toFixed(1)),
    massPercent: Number(massPercent.toFixed(1)),
    status,
    statusFa,
  };
}

// ============================================================================
// 3. STOICHIOMETRY, PURITY, YIELD, KINETICS & THERMOCHEMISTRY (Chem 10/11)
// ============================================================================

export type ReactionId = 'zn_hcl' | 'ch4_o2' | 'thermite' | 'airbag' | 'hcl_naoh';
export type SurfaceAreaLevel = 'ingot' | 'chips' | 'powder';

export interface ReactionSpec {
  id: ReactionId;
  titleFa: string;
  equationTex: string;
  gradeTag: string;
  singleReactant: boolean;
  reactantA: { labelFa: string; formulaTex: string; molarMass: number; stoich: number; defaultMassG: number; maxMassG: number };
  reactantB: { labelFa: string; formulaTex: string; molarMass: number; stoich: number; defaultMassG: number; maxMassG: number };
  mainProduct: { labelFa: string; formulaTex: string; molarMass: number; stoich: number };
  gasProduct: { formulaTex: string; nameFa: string; stoich: number } | null;
  deltaHKJ: number; // per 1 mol reaction extent (negative = exothermic)
  eaKJ: number;
  eaCatalyzedKJ: number;
  catalystNameFa: string;
  hasSolidSurface: boolean;
  calorimeterHeatCapKJPerC: number;
  baseRateK: number; // s^-1 at 25°C, chips, no catalyst
  liquidColor: string;
  noteFa: string;
}

export const REACTIONS: ReactionSpec[] = [
  {
    id: 'zn_hcl',
    titleFa: 'فلز روی + هیدروکلریک اسید',
    equationTex: '\\text{Zn}(s) + 2\\text{HCl}(aq) \\longrightarrow \\text{ZnCl}_2(aq) + \\text{H}_2(g)',
    gradeTag: 'شیمی ۱۱ فصل ۲',
    singleReactant: false,
    reactantA: { labelFa: 'فلز روی (Zn)', formulaTex: '\\text{Zn}', molarMass: 65.4, stoich: 1, defaultMassG: 13.1, maxMassG: 65 },
    reactantB: { labelFa: 'هیدروکلریک اسید (HCl)', formulaTex: '\\text{HCl}', molarMass: 36.5, stoich: 2, defaultMassG: 18.25, maxMassG: 75 },
    mainProduct: { labelFa: 'گاز هیدروژن', formulaTex: '\\text{H}_2', molarMass: 2.02, stoich: 1 },
    gasProduct: { formulaTex: '\\text{H}_2', nameFa: 'گاز هیدروژن', stoich: 1 },
    deltaHKJ: -153,
    eaKJ: 68,
    eaCatalyzedKJ: 46,
    catalystNameFa: 'ردپای یون Cu²⁺',
    hasSolidSurface: true,
    calorimeterHeatCapKJPerC: 2.092,
    baseRateK: 0.065,
    liquidColor: '#bae6fd',
    noteFa: 'افزایش سطح تماس (پودر روی) و دما سرعت خروج حباب‌های هیدروژن را به شدت افزایش می‌دهد.',
  },
  {
    id: 'ch4_o2',
    titleFa: 'سوختن کامل متان',
    equationTex: '\\text{CH}_4(g) + 2\\text{O}_2(g) \\longrightarrow \\text{CO}_2(g) + 2\\text{H}_2\\text{O}(g)',
    gradeTag: 'شیمی ۱۰ فصل ۲ / شیمی ۱۱ فصل ۲',
    singleReactant: false,
    reactantA: { labelFa: 'گاز متان (CH₄)', formulaTex: '\\text{CH}_4', molarMass: 16.0, stoich: 1, defaultMassG: 8.0, maxMassG: 32 },
    reactantB: { labelFa: 'گاز اکسیژن (O₂)', formulaTex: '\\text{O}_2', molarMass: 32.0, stoich: 2, defaultMassG: 32.0, maxMassG: 100 },
    mainProduct: { labelFa: 'کربن دی‌اکسید', formulaTex: '\\text{CO}_2', molarMass: 44.0, stoich: 1 },
    gasProduct: { formulaTex: '\\text{CO}_2', nameFa: 'کربن دی‌اکسید', stoich: 1 },
    deltaHKJ: -890,
    eaKJ: 150,
    eaCatalyzedKJ: 95,
    catalystNameFa: 'پلاتین (Pt)',
    hasSolidSurface: false,
    calorimeterHeatCapKJPerC: 10.5,
    baseRateK: 0.055,
    liquidColor: '#fed7aa',
    noteFa: 'واکنش بسیار گرمازا با آنتالپی سوختن منفی ۸۹۰ کیلوژول بر مول متان.',
  },
  {
    id: 'thermite',
    titleFa: 'واکنش ترمیت (جوشکاری ریل راه‌آهن)',
    equationTex: '\\text{Fe}_2\\text{O}_3(s) + 2\\text{Al}(s) \\longrightarrow 2\\text{Fe}(l) + \\text{Al}_2\\text{O}_3(s)',
    gradeTag: 'شیمی ۱۱ فصل ۲',
    singleReactant: false,
    reactantA: { labelFa: 'آهن(III) اکسید', formulaTex: '\\text{Fe}_2\\text{O}_3', molarMass: 159.7, stoich: 1, defaultMassG: 32.0, maxMassG: 160 },
    reactantB: { labelFa: 'فلز آلومینیم', formulaTex: '\\text{Al}', molarMass: 27.0, stoich: 2, defaultMassG: 13.5, maxMassG: 60 },
    mainProduct: { labelFa: 'آهن مذاب', formulaTex: '\\text{Fe}', molarMass: 55.8, stoich: 2 },
    gasProduct: null,
    deltaHKJ: -852,
    eaKJ: 180,
    eaCatalyzedKJ: 122,
    catalystNameFa: 'پودر منیزیم آغازگر',
    hasSolidSurface: true,
    calorimeterHeatCapKJPerC: 6.5,
    baseRateK: 0.05,
    liquidColor: '#fdba74',
    noteFa: 'انرژی فعال‌سازی بالا ولی بسیار گرمازا؛ گرمای آزادشده آهن را ذوب می‌کند.',
  },
  {
    id: 'airbag',
    titleFa: 'تجزیه سدیم آزید (کیسه هوای خودرو)',
    equationTex: '2\\text{NaN}_3(s) \\longrightarrow 2\\text{Na}(s) + 3\\text{N}_2(g)',
    gradeTag: 'شیمی ۱۰ فصل ۲ / استوکیومتری گازها',
    singleReactant: true,
    reactantA: { labelFa: 'سدیم آزید (NaN₃)', formulaTex: '\\text{NaN}_3', molarMass: 65.0, stoich: 2, defaultMassG: 65.0, maxMassG: 160 },
    reactantB: { labelFa: '—', formulaTex: '', molarMass: 1, stoich: 0, defaultMassG: 0, maxMassG: 1 },
    mainProduct: { labelFa: 'گاز نیتروژن', formulaTex: '\\text{N}_2', molarMass: 28.0, stoich: 3 },
    gasProduct: { formulaTex: '\\text{N}_2', nameFa: 'گاز نیتروژن', stoich: 3 },
    deltaHKJ: -43.4,
    eaKJ: 85,
    eaCatalyzedKJ: 54,
    catalystNameFa: 'جرقه الکتریکی + KNO₃',
    hasSolidSurface: true,
    calorimeterHeatCapKJPerC: 2.092,
    baseRateK: 0.11,
    liquidColor: '#e0e7ff',
    noteFa: 'از هر ۲ مول سدیم آزید، ۳ مول گاز نیتروژن (۶۷.۲ لیتر در STP) آزاد می‌شود.',
  },
  {
    id: 'hcl_naoh',
    titleFa: 'خنثی شدن اسید و باز در گرماسنج',
    equationTex: '\\text{HCl}(aq) + \\text{NaOH}(aq) \\longrightarrow \\text{NaCl}(aq) + \\text{H}_2\\text{O}(l)',
    gradeTag: 'شیمی ۱۱ فصل ۲ / گرماسنجی',
    singleReactant: false,
    reactantA: { labelFa: 'هیدروکلریک اسید (HCl)', formulaTex: '\\text{HCl}', molarMass: 36.5, stoich: 1, defaultMassG: 14.6, maxMassG: 50 },
    reactantB: { labelFa: 'سدیم هیدروکسید (NaOH)', formulaTex: '\\text{NaOH}', molarMass: 40.0, stoich: 1, defaultMassG: 20.0, maxMassG: 60 },
    mainProduct: { labelFa: 'آب تولیدی', formulaTex: '\\text{H}_2\\text{O}', molarMass: 18.0, stoich: 1 },
    gasProduct: null,
    deltaHKJ: -57.3,
    eaKJ: 34,
    eaCatalyzedKJ: 26,
    catalystNameFa: 'هم‌زدن سریع محلول',
    hasSolidSurface: false,
    calorimeterHeatCapKJPerC: 1.255, // 300g water
    baseRateK: 0.12,
    liquidColor: '#a7f3d0',
    noteFa: 'آنتالپی خنثی شدن اسید قوی و باز قوی برابر منفی ۵۷.۳ کیلوژول بر مول آب تولیدی است.',
  },
];

export function getReactionSpec(id: ReactionId): ReactionSpec {
  return REACTIONS.find((r) => r.id === id) ?? REACTIONS[0];
}

export interface KineticsInput {
  reactionId: ReactionId;
  massAG: number;
  massBG: number;
  purityAPercent: number; // 10..100
  yieldPercent: number; // 10..100
  tempC: number; // 10..90
  surfaceArea: SurfaceAreaLevel;
  catalyst: boolean;
  timeSec: number; // 0..60
}

export interface KineticsPoint {
  t: number;
  nA: number;
  nB: number;
  nProd: number;
}

export interface KineticsResult {
  nA0: number;
  nB0: number;
  nAEnd: number;
  nBEnd: number;
  nProdEnd: number;
  nAT: number;
  nBT: number;
  nProdT: number;
  limiting: 'A' | 'B' | 'stoichiometric';
  limitingLabelFa: string;
  excessMolesEnd: number;
  xiTheoretical: number;
  xiActual: number;
  xiCurrent: number;
  kEffective: number;
  progressFrac: number; // 0..1 of actual extent
  avgRateMolPerS: number;
  instRateMolPerS: number;
  gasVolStpL: number;
  gasVolStpCurrentL: number;
  heatReleasedKJ: number;
  deltaTCurrent: number;
  deltaTFinal: number;
  eaActiveKJ: number;
  curve: KineticsPoint[];
}

export function calculateReactionKinetics(input: KineticsInput): KineticsResult {
  const rxn = getReactionSpec(input.reactionId);
  const purity = clamp(input.purityAPercent, 10, 100) / 100;
  const yieldFrac = clamp(input.yieldPercent, 10, 100) / 100;
  const tempC = clamp(input.tempC, 10, 90);
  const timeSec = clamp(input.timeSec, 0, 60);

  const nA0 = (Math.max(input.massAG, 0.1) * purity) / rxn.reactantA.molarMass;
  const nB0 = rxn.singleReactant
    ? 0
    : Math.max(input.massBG, 0.1) / rxn.reactantB.molarMass;

  const capA = nA0 / rxn.reactantA.stoich;
  const capB = rxn.singleReactant ? Infinity : nB0 / rxn.reactantB.stoich;

  let limiting: 'A' | 'B' | 'stoichiometric';
  let limitingLabelFa: string;
  if (rxn.singleReactant) {
    limiting = 'A';
    limitingLabelFa = rxn.reactantA.labelFa;
  } else if (capA < capB - 1e-4) {
    limiting = 'A';
    limitingLabelFa = rxn.reactantA.labelFa;
  } else if (capB < capA - 1e-4) {
    limiting = 'B';
    limitingLabelFa = rxn.reactantB.labelFa;
  } else {
    limiting = 'stoichiometric';
    limitingLabelFa = 'نسبت استوکیومتری دقیق (هر دو تمام می‌شوند)';
  }

  const xiTheoretical = Math.min(capA, capB);
  const xiActual = xiTheoretical * yieldFrac;

  // Rate modulation by Temperature (Arrhenius), Surface Area, Catalyst
  const eaActiveKJ = input.catalyst ? rxn.eaCatalyzedKJ : rxn.eaKJ;
  const tK = tempC + 273.15;
  const arrheniusFactor = Math.exp(((eaActiveKJ * 0.42) / R_GAS_KJ) * (1 / 298.15 - 1 / tK));
  const surfaceFactor = !rxn.hasSolidSurface
    ? 1.0
    : input.surfaceArea === 'powder'
    ? 2.2
    : input.surfaceArea === 'ingot'
    ? 0.42
    : 1.0;
  const catalystFactor = input.catalyst ? Math.exp((rxn.eaKJ - rxn.eaCatalyzedKJ) / 36) : 1.0;
  const kEffective = clamp(rxn.baseRateK * arrheniusFactor * surfaceFactor * catalystFactor, 0.008, 0.85);

  const progressFrac = 1 - Math.exp(-kEffective * timeSec);
  const xiCurrent = xiActual * progressFrac;

  const nAT = Math.max(0, nA0 - rxn.reactantA.stoich * xiCurrent);
  const nBT = rxn.singleReactant ? 0 : Math.max(0, nB0 - rxn.reactantB.stoich * xiCurrent);
  const nProdT = rxn.mainProduct.stoich * xiCurrent;

  const nAEnd = Math.max(0, nA0 - rxn.reactantA.stoich * xiActual);
  const nBEnd = rxn.singleReactant ? 0 : Math.max(0, nB0 - rxn.reactantB.stoich * xiActual);
  const nProdEnd = rxn.mainProduct.stoich * xiActual;

  const excessMolesEnd =
    rxn.singleReactant ? nAEnd : limiting === 'A' ? nBEnd : limiting === 'B' ? nAEnd : Math.max(nAEnd, nBEnd);

  const avgRateMolPerS = timeSec > 0.05 ? nProdT / timeSec : rxn.mainProduct.stoich * xiActual * kEffective;
  const instRateMolPerS = rxn.mainProduct.stoich * xiActual * kEffective * Math.exp(-kEffective * timeSec);

  const gasStoich = rxn.gasProduct ? rxn.gasProduct.stoich : 0;
  const gasVolStpL = gasStoich * xiActual * STP_MOLAR_VOL;
  const gasVolStpCurrentL = gasStoich * xiCurrent * STP_MOLAR_VOL;

  const heatReleasedKJ = Math.abs(rxn.deltaHKJ) * xiActual;
  const deltaTFinal = (-rxn.deltaHKJ * xiActual) / rxn.calorimeterHeatCapKJPerC;
  const deltaTCurrent = (-rxn.deltaHKJ * xiCurrent) / rxn.calorimeterHeatCapKJPerC;

  const curve: KineticsPoint[] = [];
  for (let t = 0; t <= 60; t += 1.5) {
    const xi = xiActual * (1 - Math.exp(-kEffective * t));
    curve.push({
      t,
      nA: Math.max(0, nA0 - rxn.reactantA.stoich * xi),
      nB: rxn.singleReactant ? 0 : Math.max(0, nB0 - rxn.reactantB.stoich * xi),
      nProd: rxn.mainProduct.stoich * xi,
    });
  }

  return {
    nA0,
    nB0,
    nAEnd,
    nBEnd,
    nProdEnd,
    nAT,
    nBT,
    nProdT,
    limiting,
    limitingLabelFa,
    excessMolesEnd,
    xiTheoretical,
    xiActual,
    xiCurrent,
    kEffective,
    progressFrac,
    avgRateMolPerS,
    instRateMolPerS,
    gasVolStpL,
    gasVolStpCurrentL,
    heatReleasedKJ,
    deltaTCurrent,
    deltaTFinal,
    eaActiveKJ,
    curve,
  };
}

// ============================================================================
// 4. ELECTROCHEMISTRY ENGINE (Chem 12 Ch. 2)
// ============================================================================

export type ElectrodeId = 'mg' | 'al' | 'zn' | 'fe' | 'ni' | 'h2' | 'cu' | 'ag';
export type ElectrolysisMode = 'water' | 'molten_nacl' | 'copper_plating';

export interface ElectrodeSpec {
  id: ElectrodeId;
  symbol: string;
  nameFa: string;
  metalTex: string;
  ionTex: string;
  e0: number; // V
  n: number; // electrons per formula unit
  molarMass: number; // g/mol
  isGas?: boolean;
  metalColor: string;
  solutionColor: string;
  reductionHalfTex: string;
  oxidationHalfTex: string;
}

export const ELECTRODES: ElectrodeSpec[] = [
  {
    id: 'mg',
    symbol: 'Mg',
    nameFa: 'منیزیم',
    metalTex: '\\text{Mg}(s)',
    ionTex: '\\text{Mg}^{2+}(aq)',
    e0: -2.37,
    n: 2,
    molarMass: 24.3,
    metalColor: '#cbd5e1',
    solutionColor: 'rgba(226, 232, 240, 0.55)',
    reductionHalfTex: '\\text{Mg}^{2+}(aq) + 2e^- \\longrightarrow \\text{Mg}(s)',
    oxidationHalfTex: '\\text{Mg}(s) \\longrightarrow \\text{Mg}^{2+}(aq) + 2e^-',
  },
  {
    id: 'al',
    symbol: 'Al',
    nameFa: 'آلومینیم',
    metalTex: '\\text{Al}(s)',
    ionTex: '\\text{Al}^{3+}(aq)',
    e0: -1.66,
    n: 3,
    molarMass: 27.0,
    metalColor: '#d4d4d8',
    solutionColor: 'rgba(241, 245, 249, 0.55)',
    reductionHalfTex: '\\text{Al}^{3+}(aq) + 3e^- \\longrightarrow \\text{Al}(s)',
    oxidationHalfTex: '\\text{Al}(s) \\longrightarrow \\text{Al}^{3+}(aq) + 3e^-',
  },
  {
    id: 'zn',
    symbol: 'Zn',
    nameFa: 'روی',
    metalTex: '\\text{Zn}(s)',
    ionTex: '\\text{Zn}^{2+}(aq)',
    e0: -0.76,
    n: 2,
    molarMass: 65.4,
    metalColor: '#94a3b8',
    solutionColor: 'rgba(203, 213, 225, 0.55)',
    reductionHalfTex: '\\text{Zn}^{2+}(aq) + 2e^- \\longrightarrow \\text{Zn}(s)',
    oxidationHalfTex: '\\text{Zn}(s) \\longrightarrow \\text{Zn}^{2+}(aq) + 2e^-',
  },
  {
    id: 'fe',
    symbol: 'Fe',
    nameFa: 'آهن',
    metalTex: '\\text{Fe}(s)',
    ionTex: '\\text{Fe}^{2+}(aq)',
    e0: -0.44,
    n: 2,
    molarMass: 55.8,
    metalColor: '#64748b',
    solutionColor: 'rgba(134, 239, 172, 0.48)',
    reductionHalfTex: '\\text{Fe}^{2+}(aq) + 2e^- \\longrightarrow \\text{Fe}(s)',
    oxidationHalfTex: '\\text{Fe}(s) \\longrightarrow \\text{Fe}^{2+}(aq) + 2e^-',
  },
  {
    id: 'ni',
    symbol: 'Ni',
    nameFa: 'نیکل',
    metalTex: '\\text{Ni}(s)',
    ionTex: '\\text{Ni}^{2+}(aq)',
    e0: -0.25,
    n: 2,
    molarMass: 58.7,
    metalColor: '#a1a1aa',
    solutionColor: 'rgba(52, 211, 153, 0.45)',
    reductionHalfTex: '\\text{Ni}^{2+}(aq) + 2e^- \\longrightarrow \\text{Ni}(s)',
    oxidationHalfTex: '\\text{Ni}(s) \\longrightarrow \\text{Ni}^{2+}(aq) + 2e^-',
  },
  {
    id: 'h2',
    symbol: 'H2',
    nameFa: 'هیدروژن استاندارد (SHE)',
    metalTex: '\\text{H}_2(g)',
    ionTex: '\\text{H}^+(aq)',
    e0: 0.0,
    n: 2,
    molarMass: 2.02,
    isGas: true,
    metalColor: '#475569',
    solutionColor: 'rgba(186, 230, 253, 0.45)',
    reductionHalfTex: '2\\text{H}^+(aq) + 2e^- \\longrightarrow \\text{H}_2(g)',
    oxidationHalfTex: '\\text{H}_2(g) \\longrightarrow 2\\text{H}^+(aq) + 2e^-',
  },
  {
    id: 'cu',
    symbol: 'Cu',
    nameFa: 'مس',
    metalTex: '\\text{Cu}(s)',
    ionTex: '\\text{Cu}^{2+}(aq)',
    e0: 0.34,
    n: 2,
    molarMass: 63.5,
    metalColor: '#d97706',
    solutionColor: 'rgba(56, 189, 248, 0.56)',
    reductionHalfTex: '\\text{Cu}^{2+}(aq) + 2e^- \\longrightarrow \\text{Cu}(s)',
    oxidationHalfTex: '\\text{Cu}(s) \\longrightarrow \\text{Cu}^{2+}(aq) + 2e^-',
  },
  {
    id: 'ag',
    symbol: 'Ag',
    nameFa: 'نقره',
    metalTex: '\\text{Ag}(s)',
    ionTex: '\\text{Ag}^+(aq)',
    e0: 0.8,
    n: 1,
    molarMass: 107.9,
    metalColor: '#e2e8f0',
    solutionColor: 'rgba(226, 232, 240, 0.48)',
    reductionHalfTex: '\\text{Ag}^+(aq) + e^- \\longrightarrow \\text{Ag}(s)',
    oxidationHalfTex: '\\text{Ag}(s) \\longrightarrow \\text{Ag}^+(aq) + e^-',
  },
];

export function getElectrodeSpec(id: ElectrodeId): ElectrodeSpec {
  return ELECTRODES.find((e) => e.id === id) ?? ELECTRODES[2];
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function lcm(a: number, b: number): number {
  return (a * b) / gcd(a, b);
}

export interface GalvanicResult {
  sameElectrode: boolean;
  leftSpec: ElectrodeSpec;
  rightSpec: ElectrodeSpec;
  anode: ElectrodeSpec;
  cathode: ElectrodeSpec;
  anodeSide: 'left' | 'right' | 'none';
  emfV: number;
  molesElectrons: number;
  chargeC: number;
  anodeDeltaMassG: number; // negative for solid metal dissolution
  cathodeDeltaMassG: number; // positive for solid metal plating
  h2GasVolStpL: number; // if SHE participates
  overallTex: string;
  cellNotationTex: string;
}

export function calculateGalvanicCell(
  leftId: ElectrodeId,
  rightId: ElectrodeId,
  molesElectrons: number
): GalvanicResult {
  const leftSpec = getElectrodeSpec(leftId);
  const rightSpec = getElectrodeSpec(rightId);
  const ne = clamp(molesElectrons, 0, 2.0);

  if (leftSpec.id === rightSpec.id) {
    return {
      sameElectrode: true,
      leftSpec,
      rightSpec,
      anode: leftSpec,
      cathode: rightSpec,
      anodeSide: 'none',
      emfV: 0,
      molesElectrons: ne,
      chargeC: 0,
      anodeDeltaMassG: 0,
      cathodeDeltaMassG: 0,
      h2GasVolStpL: 0,
      overallTex: '\\text{دو نیم‌سلول یکسان هستند} \\implies \\text{emf} = 0.00\\ \\text{V}',
      cellNotationTex: `\\text{emf} = E^\\circ_{\\text{cat}} - E^\\circ_{\\text{an}} = 0.00\\ \\text{V}`,
    };
  }

  const anodeSide: 'left' | 'right' = leftSpec.e0 < rightSpec.e0 ? 'left' : 'right';
  const anode = anodeSide === 'left' ? leftSpec : rightSpec;
  const cathode = anodeSide === 'left' ? rightSpec : leftSpec;

  const emfV = Number((cathode.e0 - anode.e0).toFixed(2));
  const chargeC = ne * FARADAY;

  const anodeDeltaMassG = anode.isGas ? 0 : -Number(((ne / anode.n) * anode.molarMass).toFixed(2));
  const cathodeDeltaMassG = cathode.isGas ? 0 : Number(((ne / cathode.n) * cathode.molarMass).toFixed(2));
  const h2GasVolStpL =
    anode.isGas || cathode.isGas ? Number(((ne / 2) * STP_MOLAR_VOL).toFixed(2)) : 0;

  const nLcm = lcm(anode.n, cathode.n);
  const cAn = nLcm / anode.n;
  const cCat = nLcm / cathode.n;
  const coeff = (k: number) => (k === 1 ? '' : `${k}`);

  const anLeft = anode.isGas ? `${coeff(cAn)}\\text{H}_2(g)` : `${coeff(cAn)}${anode.metalTex}`;
  const anRight = anode.isGas ? `${coeff(cAn * 2)}\\text{H}^+(aq)` : `${coeff(cAn)}${anode.ionTex}`;
  const catLeft = cathode.isGas ? `${coeff(cCat * 2)}\\text{H}^+(aq)` : `${coeff(cCat)}${cathode.ionTex}`;
  const catRight = cathode.isGas ? `${coeff(cCat)}\\text{H}_2(g)` : `${coeff(cCat)}${cathode.metalTex}`;

  const overallTex = `${anLeft} + ${catLeft} \\longrightarrow ${anRight} + ${catRight}`;
  const cellNotationTex = `${anode.isGas ? '\\text{Pt}|\\text{H}_2' : `\\text{${anode.symbol}}`}\\,|\\,${anode.ionTex.replace('(aq)', '')}\\,||\\,${cathode.ionTex.replace('(aq)', '')}\\,|\\,${cathode.isGas ? '\\text{H}_2|\\text{Pt}' : `\\text{${cathode.symbol}}`}`;

  return {
    sameElectrode: false,
    leftSpec,
    rightSpec,
    anode,
    cathode,
    anodeSide,
    emfV,
    molesElectrons: ne,
    chargeC,
    anodeDeltaMassG,
    cathodeDeltaMassG,
    h2GasVolStpL,
    overallTex,
    cellNotationTex,
  };
}

export interface ElectrolysisResult {
  mode: ElectrolysisMode;
  titleFa: string;
  minVoltageV: number;
  isActive: boolean;
  cathodeHalfTex: string;
  anodeHalfTex: string;
  overallTex: string;
  cathodeProductFa: string;
  anodeProductFa: string;
  cathodeMetric: string;
  anodeMetric: string;
  cathodeGasL: number;
  anodeGasL: number;
  cathodeMassG: number;
  anodeMassDeltaG: number;
}

export function calculateElectrolysis(
  mode: ElectrolysisMode,
  voltageV: number,
  molesElectrons: number
): ElectrolysisResult {
  const v = clamp(voltageV, 0, 10);
  const ne = clamp(molesElectrons, 0, 2.0);

  if (mode === 'water') {
    const minV = 1.23;
    const active = v >= minV;
    const effNe = active ? ne : 0;
    const vH2 = (effNe / 2) * STP_MOLAR_VOL;
    const vO2 = (effNe / 4) * STP_MOLAR_VOL;
    return {
      mode,
      titleFa: 'برقکافت آب (نسبت حجمی ۲ به ۱)',
      minVoltageV: minV,
      isActive: active,
      cathodeHalfTex: '4\\text{H}_2\\text{O}(l) + 4e^- \\longrightarrow 2\\text{H}_2(g) + 4\\text{OH}^-(aq)',
      anodeHalfTex: '2\\text{H}_2\\text{O}(l) \\longrightarrow \\text{O}_2(g) + 4\\text{H}^+(aq) + 4e^-',
      overallTex: '2\\text{H}_2\\text{O}(l) \\xrightarrow{\\text{برقکافت}} 2\\text{H}_2(g) + \\text{O}_2(g)',
      cathodeProductFa: 'گاز هیدروژن (H₂) — ۲ برابر حجم اکسیژن',
      anodeProductFa: 'گاز اکسیژن (O₂)',
      cathodeMetric: `${vH2.toFixed(2)} L (STP)`,
      anodeMetric: `${vO2.toFixed(2)} L (STP)`,
      cathodeGasL: vH2,
      anodeGasL: vO2,
      cathodeMassG: (effNe / 2) * 2.02,
      anodeMassDeltaG: 0,
    };
  }

  if (mode === 'molten_nacl') {
    const minV = 4.07;
    const active = v >= minV;
    const effNe = active ? ne : 0;
    const mNa = effNe * 23.0;
    const vCl2 = (effNe / 2) * STP_MOLAR_VOL;
    return {
      mode,
      titleFa: 'برقکافت NaCl مذاب (سلول داونز)',
      minVoltageV: minV,
      isActive: active,
      cathodeHalfTex: '\\text{Na}^+(l) + e^- \\longrightarrow \\text{Na}(l)',
      anodeHalfTex: '2\\text{Cl}^-(l) \\longrightarrow \\text{Cl}_2(g) + 2e^-',
      overallTex: '2\\text{NaCl}(l) \\xrightarrow{\\text{برقکافت}} 2\\text{Na}(l) + \\text{Cl}_2(g)',
      cathodeProductFa: 'فلز سدیم مذاب (Na)',
      anodeProductFa: 'گاز کلر زرد-سبز (Cl₂)',
      cathodeMetric: `${mNa.toFixed(1)} g Na`,
      anodeMetric: `${vCl2.toFixed(2)} L Cl₂ (STP)`,
      cathodeGasL: 0,
      anodeGasL: vCl2,
      cathodeMassG: mNa,
      anodeMassDeltaG: 0,
    };
  }

  // copper_plating
  const minV = 0.3;
  const active = v >= minV;
  const effNe = active ? ne : 0;
  const mCu = (effNe / 2) * 63.5;
  return {
    mode,
    titleFa: 'آبکاری فلز با مس (الکترولیت CuSO₄)',
    minVoltageV: minV,
    isActive: active,
    cathodeHalfTex: '\\text{Cu}^{2+}(aq) + 2e^- \\longrightarrow \\text{Cu}(s)\\ \\text{(رسوب روی قاشق)}',
    anodeHalfTex: '\\text{Cu}(s) \\longrightarrow \\text{Cu}^{2+}(aq) + 2e^-\\ \\text{(خورده شدن آند مس)}',
    overallTex: '\\text{Cu}(\\text{آند}) \\xrightarrow{\\text{CuSO}_4(aq)} \\text{Cu}(\\text{کاتد})',
    cathodeProductFa: 'پوشش درخشان مس روی شیء (کاتد)',
    anodeProductFa: 'حل شدن تیغه مس خالص (آند)',
    cathodeMetric: `+${mCu.toFixed(2)} g Cu`,
    anodeMetric: `-${mCu.toFixed(2)} g Cu`,
    cathodeGasL: 0,
    anodeGasL: 0,
    cathodeMassG: mCu,
    anodeMassDeltaG: -mCu,
  };
}

// ============================================================================
// 5. LE CHATELIER EQUILIBRIUM ENGINE (Chem 12 Ch. 4)
// ============================================================================

export type EquilibriumSystemId = 'haber' | 'no2_dimer';

export interface EquilibriumSystemSpec {
  id: EquilibriumSystemId;
  titleFa: string;
  equationTex: string;
  kExprTex: string;
  deltaHKJ: number; // <0 exothermic, >0 endothermic
  tRefK: number;
  tMinK: number;
  tMaxK: number;
  kRef: number;
  speciesLabels: [string, string, string]; // [A, B (empty for no2), C]
  speciesTex: [string, string, string];
  defaultMoles: [number, number, number]; // [nA, nB, nC] in mol at V=2L
  defaultVolL: number;
}

export const EQUILIBRIUM_SYSTEMS: EquilibriumSystemSpec[] = [
  {
    id: 'haber',
    titleFa: 'فرایند هابر (سنتز آمونیاک)',
    equationTex: '\\text{N}_2(g) + 3\\text{H}_2(g) \\rightleftharpoons 2\\text{NH}_3(g) \\quad (\\Delta H = -92\\ \\text{kJ})',
    kExprTex: 'K = \\frac{[\\text{NH}_3]^2}{[\\text{N}_2][\\text{H}_2]^3}',
    deltaHKJ: -92,
    tRefK: 700,
    tMinK: 580,
    tMaxK: 820,
    kRef: 0.5,
    speciesLabels: ['N₂', 'H₂', 'NH₃'],
    speciesTex: ['\\text{N}_2', '\\text{H}_2', '\\text{NH}_3'],
    defaultMoles: [1.6, 2.4, 1.32],
    defaultVolL: 2.0,
  },
  {
    id: 'no2_dimer',
    titleFa: 'تعادل رنگی دیمرشدن نیتروژن دی‌اکسید',
    equationTex: '\\text{N}_2\\text{O}_4(g)\\ (\\text{بی‌رنگ}) \\rightleftharpoons 2\\text{NO}_2(g)\\ (\\text{قهوه‌ای}) \\quad (\\Delta H = +57.2\\ \\text{kJ})',
    kExprTex: 'K = \\frac{[\\text{NO}_2]^2}{[\\text{N}_2\\text{O}_4]}',
    deltaHKJ: 57.2,
    tRefK: 320,
    tMinK: 273,
    tMaxK: 373,
    kRef: 0.65,
    speciesLabels: ['N₂O₄', '', 'NO₂'],
    speciesTex: ['\\text{N}_2\\text{O}_4', '', '\\text{NO}_2'],
    defaultMoles: [1.5, 0, 1.4],
    defaultVolL: 2.0,
  },
];

export function getEquilibriumSystem(id: EquilibriumSystemId): EquilibriumSystemSpec {
  return EQUILIBRIUM_SYSTEMS.find((s) => s.id === id) ?? EQUILIBRIUM_SYSTEMS[0];
}

export function getEquilibriumK(systemId: EquilibriumSystemId, tempK: number): number {
  const sys = getEquilibriumSystem(systemId);
  const t = clamp(tempK, sys.tMinK, sys.tMaxK);
  // Exact Van 't Hoff: ln(K2/K1) = (-ΔH/R) * (1/T2 - 1/T1)
  const exponent = (-sys.deltaHKJ / R_GAS_KJ) * (1 / t - 1 / sys.tRefK);
  return sys.kRef * Math.exp(clamp(exponent, -12, 12));
}

export function computeReactionQuotient(
  systemId: EquilibriumSystemId,
  moles: [number, number, number],
  volumeL: number
): number {
  const V = Math.max(volumeL, 0.25);
  const cA = Math.max(moles[0] / V, 1e-9);
  const cB = Math.max(moles[1] / V, 1e-9);
  const cC = Math.max(moles[2] / V, 0);
  if (systemId === 'haber') {
    return (cC * cC) / (cA * cB * cB * cB);
  }
  return (cC * cC) / cA;
}

export interface EquilibriumSolveResult {
  qInitial: number;
  kValue: number;
  shift: 'forward' | 'reverse' | 'equilibrium';
  shiftFa: string;
  extentX: number;
  eqMoles: [number, number, number];
  initialConc: [number, number, number];
  eqConc: [number, number, number];
}

export function solveEquilibrium(
  systemId: EquilibriumSystemId,
  moles: [number, number, number],
  volumeL: number,
  tempK: number
): EquilibriumSolveResult {
  const V = clamp(volumeL, 0.5, 5.0);
  const nA = Math.max(moles[0], 0.01);
  const nB = systemId === 'haber' ? Math.max(moles[1], 0.01) : 0;
  const nC = Math.max(moles[2], 0.01);

  const kValue = getEquilibriumK(systemId, tempK);
  const qInitial = computeReactionQuotient(systemId, [nA, nB, nC], V);

  // Reaction extent x:
  // Haber: nA - x, nB - 3x, nC + 2x => x in (-nC/2, min(nA, nB/3))
  // NO2:   nA - x, nC + 2x         => x in (-nC/2, nA)
  const xMin = -nC / 2 + 1e-7;
  const xMax = (systemId === 'haber' ? Math.min(nA, nB / 3) : nA) - 1e-7;

  let lo = xMin;
  let hi = xMax;
  for (let i = 0; i < 64; i++) {
    const mid = 0.5 * (lo + hi);
    const mA = nA - mid;
    const mB = systemId === 'haber' ? nB - 3 * mid : 0;
    const mC = nC + 2 * mid;
    const qMid = computeReactionQuotient(systemId, [mA, mB, mC], V);
    if (qMid < kValue) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  const extentX = 0.5 * (lo + hi);
  const eqMoles: [number, number, number] = [
    Math.max(0.001, nA - extentX),
    systemId === 'haber' ? Math.max(0.001, nB - 3 * extentX) : 0,
    Math.max(0.001, nC + 2 * extentX),
  ];

  const relDiff = Math.abs(qInitial - kValue) / Math.max(kValue, 1e-9);
  let shift: 'forward' | 'reverse' | 'equilibrium';
  let shiftFa: string;
  if (relDiff < 0.02 || Math.abs(extentX) < 0.003) {
    shift = 'equilibrium';
    shiftFa = 'در حالت تعادل پویا (Q = K)';
  } else if (qInitial < kValue) {
    shift = 'forward';
    shiftFa = 'جابه‌جایی به سمت راست / رفت (تولید فراورده بیشتر)';
  } else {
    shift = 'reverse';
    shiftFa = 'جابه‌جایی به سمت چپ / برگشت (تولید واکنش‌دهنده بیشتر)';
  }

  return {
    qInitial,
    kValue,
    shift,
    shiftFa,
    extentX,
    eqMoles,
    initialConc: [nA / V, nB / V, nC / V],
    eqConc: [eqMoles[0] / V, eqMoles[1] / V, eqMoles[2] / V],
  };
}

// ============================================================================
// 6. ATOM BUILDER (Z = 1..36) & VSEPR MOLECULES (Chem 10 Ch. 1 + VSEPR)
// ============================================================================

export interface ElementMeta {
  z: number;
  symbol: string;
  nameFa: string;
  mass: number;
  group: number;
  period: number;
  categoryFa: string;
  block: 's' | 'p' | 'd';
}

export const ELEMENTS_36: ElementMeta[] = [
  { z: 1, symbol: 'H', nameFa: 'هیدروژن', mass: 1.008, group: 1, period: 1, categoryFa: 'نافلز', block: 's' },
  { z: 2, symbol: 'He', nameFa: 'هلیم', mass: 4.003, group: 18, period: 1, categoryFa: 'گاز نجیب', block: 's' },
  { z: 3, symbol: 'Li', nameFa: 'لیتیم', mass: 6.94, group: 1, period: 2, categoryFa: 'فلز قلیایی', block: 's' },
  { z: 4, symbol: 'Be', nameFa: 'بریلیم', mass: 9.012, group: 2, period: 2, categoryFa: 'فلز قلیایی خاکی', block: 's' },
  { z: 5, symbol: 'B', nameFa: 'بور', mass: 10.81, group: 13, period: 2, categoryFa: 'شبه‌فلز', block: 'p' },
  { z: 6, symbol: 'C', nameFa: 'کربن', mass: 12.01, group: 14, period: 2, categoryFa: 'نافلز', block: 'p' },
  { z: 7, symbol: 'N', nameFa: 'نیتروژن', mass: 14.01, group: 15, period: 2, categoryFa: 'نافلز', block: 'p' },
  { z: 8, symbol: 'O', nameFa: 'اکسیژن', mass: 16.0, group: 16, period: 2, categoryFa: 'نافلز', block: 'p' },
  { z: 9, symbol: 'F', nameFa: 'فلوئور', mass: 19.0, group: 17, period: 2, categoryFa: 'هالوژن', block: 'p' },
  { z: 10, symbol: 'Ne', nameFa: 'نئون', mass: 20.18, group: 18, period: 2, categoryFa: 'گاز نجیب', block: 'p' },
  { z: 11, symbol: 'Na', nameFa: 'سدیم', mass: 22.99, group: 1, period: 3, categoryFa: 'فلز قلیایی', block: 's' },
  { z: 12, symbol: 'Mg', nameFa: 'منیزیم', mass: 24.31, group: 2, period: 3, categoryFa: 'فلز قلیایی خاکی', block: 's' },
  { z: 13, symbol: 'Al', nameFa: 'آلومینیم', mass: 26.98, group: 13, period: 3, categoryFa: 'فلز پس‌واسطه', block: 'p' },
  { z: 14, symbol: 'Si', nameFa: 'سیلیسیم', mass: 28.09, group: 14, period: 3, categoryFa: 'شبه‌فلز', block: 'p' },
  { z: 15, symbol: 'P', nameFa: 'فسفر', mass: 30.97, group: 15, period: 3, categoryFa: 'نافلز', block: 'p' },
  { z: 16, symbol: 'S', nameFa: 'گوگرد', mass: 32.06, group: 16, period: 3, categoryFa: 'نافلز', block: 'p' },
  { z: 17, symbol: 'Cl', nameFa: 'کلر', mass: 35.45, group: 17, period: 3, categoryFa: 'هالوژن', block: 'p' },
  { z: 18, symbol: 'Ar', nameFa: 'آرگون', mass: 39.95, group: 18, period: 3, categoryFa: 'گاز نجیب', block: 'p' },
  { z: 19, symbol: 'K', nameFa: 'پتاسیم', mass: 39.1, group: 1, period: 4, categoryFa: 'فلز قلیایی', block: 's' },
  { z: 20, symbol: 'Ca', nameFa: 'کلسیم', mass: 40.08, group: 2, period: 4, categoryFa: 'فلز قلیایی خاکی', block: 's' },
  { z: 21, symbol: 'Sc', nameFa: 'اسکاندیم', mass: 44.96, group: 3, period: 4, categoryFa: 'فلز واسطه', block: 'd' },
  { z: 22, symbol: 'Ti', nameFa: 'تیتانیم', mass: 47.87, group: 4, period: 4, categoryFa: 'فلز واسطه', block: 'd' },
  { z: 23, symbol: 'V', nameFa: 'وانادیم', mass: 50.94, group: 5, period: 4, categoryFa: 'فلز واسطه', block: 'd' },
  { z: 24, symbol: 'Cr', nameFa: 'کروم', mass: 52.0, group: 6, period: 4, categoryFa: 'فلز واسطه (استثنای آفبا)', block: 'd' },
  { z: 25, symbol: 'Mn', nameFa: 'منگنز', mass: 54.94, group: 7, period: 4, categoryFa: 'فلز واسطه', block: 'd' },
  { z: 26, symbol: 'Fe', nameFa: 'آهن', mass: 55.85, group: 8, period: 4, categoryFa: 'فلز واسطه', block: 'd' },
  { z: 27, symbol: 'Co', nameFa: 'کبالت', mass: 58.93, group: 9, period: 4, categoryFa: 'فلز واسطه', block: 'd' },
  { z: 28, symbol: 'Ni', nameFa: 'نیکل', mass: 58.69, group: 10, period: 4, categoryFa: 'فلز واسطه', block: 'd' },
  { z: 29, symbol: 'Cu', nameFa: 'مس', mass: 63.55, group: 11, period: 4, categoryFa: 'فلز واسطه (استثنای آفبا)', block: 'd' },
  { z: 30, symbol: 'Zn', nameFa: 'روی', mass: 65.38, group: 12, period: 4, categoryFa: 'فلز واسطه', block: 'd' },
  { z: 31, symbol: 'Ga', nameFa: 'گالیم', mass: 69.72, group: 13, period: 4, categoryFa: 'فلز پس‌واسطه', block: 'p' },
  { z: 32, symbol: 'Ge', nameFa: 'ژرمانیم', mass: 72.63, group: 14, period: 4, categoryFa: 'شبه‌فلز', block: 'p' },
  { z: 33, symbol: 'As', nameFa: 'آرسنیک', mass: 74.92, group: 15, period: 4, categoryFa: 'شبه‌فلز', block: 'p' },
  { z: 34, symbol: 'Se', nameFa: 'سلنیم', mass: 78.97, group: 16, period: 4, categoryFa: 'نافلز', block: 'p' },
  { z: 35, symbol: 'Br', nameFa: 'برم', mass: 79.9, group: 17, period: 4, categoryFa: 'هالوژن', block: 'p' },
  { z: 36, symbol: 'Kr', nameFa: 'کریپتون', mass: 83.8, group: 18, period: 4, categoryFa: 'گاز نجیب', block: 'p' },
];

export interface SubshellOccupancy {
  label: string;
  n: number;
  sub: 's' | 'p' | 'd';
  capacity: number;
  count: number;
}

export interface AtomConfigResult {
  element: ElementMeta;
  subshellsShellOrder: SubshellOccupancy[];
  shells: number[]; // electrons per principal shell n=1..period
  fullConfigTex: string;
  nobleGasTex: string;
  plainConfig: string; // e.g. "[Ar] 3d5 4s1"
  valenceElectrons: number;
  unpairedElectrons: number;
  isException: boolean;
  exceptionNoteFa: string | null;
}

const AUFBAU_ORDER: { label: string; n: number; sub: 's' | 'p' | 'd'; capacity: number }[] = [
  { label: '1s', n: 1, sub: 's', capacity: 2 },
  { label: '2s', n: 2, sub: 's', capacity: 2 },
  { label: '2p', n: 2, sub: 'p', capacity: 6 },
  { label: '3s', n: 3, sub: 's', capacity: 2 },
  { label: '3p', n: 3, sub: 'p', capacity: 6 },
  { label: '4s', n: 4, sub: 's', capacity: 2 },
  { label: '3d', n: 3, sub: 'd', capacity: 10 },
  { label: '4p', n: 4, sub: 'p', capacity: 6 },
];

const SHELL_SORT_ORDER = ['1s', '2s', '2p', '3s', '3p', '3d', '4s', '4p'];

export function getAtomConfig(zInput: number): AtomConfigResult {
  const z = clamp(Math.round(zInput), 1, 36);
  const element = ELEMENTS_36[z - 1];

  const counts: Record<string, number> = {};
  let remaining = z;
  for (const orb of AUFBAU_ORDER) {
    if (remaining <= 0) break;
    const take = Math.min(remaining, orb.capacity);
    counts[orb.label] = take;
    remaining -= take;
  }

  let isException = false;
  let exceptionNoteFa: string | null = null;
  if (z === 24) {
    counts['3d'] = 5;
    counts['4s'] = 1;
    isException = true;
    exceptionNoteFa =
      'استثنای معروف کروم (Z=24): انتقال یک الکترون از 4s به 3d باعث نیمه‌پر و متقارن شدن زیرلایه 3d⁵ و افزایش پایداری اتم می‌شود.';
  } else if (z === 29) {
    counts['3d'] = 10;
    counts['4s'] = 1;
    isException = true;
    exceptionNoteFa =
      'استثنای معروف مس (Z=29): انتقال یک الکترون از 4s به 3d باعث پر و متقارن شدن کامل زیرلایه 3d¹⁰ و افزایش پایداری اتم می‌شود.';
  }

  const subshellsShellOrder: SubshellOccupancy[] = SHELL_SORT_ORDER
    .filter((lbl) => (counts[lbl] ?? 0) > 0)
    .map((lbl) => {
      const def = AUFBAU_ORDER.find((o) => o.label === lbl)!;
      return { ...def, count: counts[lbl] };
    });

  // Principal shells K, L, M, N
  const maxN = element.period;
  const shells: number[] = Array.from({ length: maxN }, () => 0);
  for (const s of subshellsShellOrder) {
    shells[s.n - 1] += s.count;
  }

  const fullConfigTex = subshellsShellOrder.map((s) => `${s.label}^{${s.count}}`).join('\\,');

  // Noble gas core shorthand
  let coreSymbol = '';
  let coreZ = 0;
  let coreCutIndex = 0;
  if (z > 18) {
    coreSymbol = 'Ar';
    coreZ = 18;
    coreCutIndex = SHELL_SORT_ORDER.indexOf('3p') + 1;
  } else if (z > 10) {
    coreSymbol = 'Ne';
    coreZ = 10;
    coreCutIndex = SHELL_SORT_ORDER.indexOf('2p') + 1;
  } else if (z > 2) {
    coreSymbol = 'He';
    coreZ = 2;
    coreCutIndex = SHELL_SORT_ORDER.indexOf('1s') + 1;
  }

  const tail = subshellsShellOrder.filter(
    (s) => SHELL_SORT_ORDER.indexOf(s.label) >= coreCutIndex
  );
  const nobleGasTex =
    coreZ > 0
      ? `[\\text{${coreSymbol}}]\\,${tail.map((s) => `${s.label}^{${s.count}}`).join('\\,')}`
      : fullConfigTex;

  const plainConfig =
    coreZ > 0
      ? `[${coreSymbol}] ${tail.map((s) => `${s.label}${s.count}`).join(' ')}`
      : subshellsShellOrder.map((s) => `${s.label}${s.count}`).join(' ');

  // Valence electrons (Iranian Chem10/11 convention: outer s+p for main-group, 3d+4s for d-block)
  let valenceElectrons: number;
  if (element.block === 'd') {
    valenceElectrons = (counts['3d'] ?? 0) + (counts['4s'] ?? 0);
  } else {
    valenceElectrons = (counts[`${maxN}s`] ?? 0) + (counts[`${maxN}p`] ?? 0);
  }

  // Unpaired electrons via Hund's rule
  let unpairedElectrons = 0;
  for (const s of subshellsShellOrder) {
    const orbitals = s.capacity / 2;
    if (s.count <= orbitals) {
      unpairedElectrons += s.count;
    } else {
      unpairedElectrons += s.capacity - s.count;
    }
  }

  return {
    element,
    subshellsShellOrder,
    shells,
    fullConfigTex,
    nobleGasTex,
    plainConfig,
    valenceElectrons,
    unpairedElectrons,
    isException,
    exceptionNoteFa,
  };
}

// 8 Textbook VSEPR Molecules with 3D coordinates for rotatable interactive SVG
export interface VseprAtom3D {
  id: string;
  symbol: string;
  x: number;
  y: number;
  z: number;
  radius: number;
  color: string;
  bondOrder?: 1 | 2 | 3; // bond to center atom (0 for center)
  bondDipoleToAtom?: boolean; // true if terminal atom is more electronegative than center
}

export interface VseprMolecule {
  id: string;
  formulaTex: string;
  nameFa: string;
  geometryFa: string;
  vseprClass: string;
  bondAngleFa: string;
  bondingDomains: number;
  lonePairsCenter: number;
  polar: boolean;
  polarityReasonFa: string;
  dipoleDir: [number, number, number] | null; // net molecular dipole vector
  atoms: VseprAtom3D[];
  lonePairDirs: [number, number, number][];
}

export const VSEPR_MOLECULES: VseprMolecule[] = [
  {
    id: 'co2',
    formulaTex: '\\text{CO}_2',
    nameFa: 'کربن دی‌اکسید',
    geometryFa: 'خطی (Linear)',
    vseprClass: 'AX₂',
    bondAngleFa: '۱۸۰°',
    bondingDomains: 2,
    lonePairsCenter: 0,
    polar: false,
    polarityReasonFa: 'دو پیوند قطبی C=O با زاویه ۱۸۰° کاملاً یکدیگر را خنثی می‌کنند ← ناقطبی (μ = 0).',
    dipoleDir: null,
    atoms: [
      { id: 'c', symbol: 'C', x: 0, y: 0, z: 0, radius: 22, color: '#334155' },
      { id: 'o1', symbol: 'O', x: -1.15, y: 0, z: 0, radius: 19, color: '#ef4444', bondOrder: 2, bondDipoleToAtom: true },
      { id: 'o2', symbol: 'O', x: 1.15, y: 0, z: 0, radius: 19, color: '#ef4444', bondOrder: 2, bondDipoleToAtom: true },
    ],
    lonePairDirs: [],
  },
  {
    id: 'h2o',
    formulaTex: '\\text{H}_2\\text{O}',
    nameFa: 'آب',
    geometryFa: 'خمیده / زاویه‌دار (Bent)',
    vseprClass: 'AX₂E₂',
    bondAngleFa: '۱۰۴.۵°',
    bondingDomains: 2,
    lonePairsCenter: 2,
    polar: true,
    polarityReasonFa: 'دو جفت الکترون ناپیوندی روی اکسیژن شکل مولکول را خمیده می‌کنند و برآیند دوقطبی‌ها صفر نمی‌شود ← قطبی.',
    dipoleDir: [0, -1, 0],
    atoms: [
      { id: 'o', symbol: 'O', x: 0, y: -0.1, z: 0, radius: 22, color: '#ef4444' },
      { id: 'h1', symbol: 'H', x: -0.82, y: 0.62, z: 0, radius: 14, color: '#e2e8f0', bondOrder: 1, bondDipoleToAtom: false },
      { id: 'h2', symbol: 'H', x: 0.82, y: 0.62, z: 0, radius: 14, color: '#e2e8f0', bondOrder: 1, bondDipoleToAtom: false },
    ],
    lonePairDirs: [
      [0, -0.78, 0.72],
      [0, -0.78, -0.72],
    ],
  },
  {
    id: 'bf3',
    formulaTex: '\\text{BF}_3',
    nameFa: 'بور تری‌فلوئورید',
    geometryFa: 'مثلث مسطح (Trigonal Planar)',
    vseprClass: 'AX₃',
    bondAngleFa: '۱۲۰°',
    bondingDomains: 3,
    lonePairsCenter: 0,
    polar: false,
    polarityReasonFa: 'سه پیوند یکسان B–F در یک صفحه با زاویه ۱۲۰° برآیند برداری صفر می‌سازند ← ناقطبی.',
    dipoleDir: null,
    atoms: [
      { id: 'b', symbol: 'B', x: 0, y: 0, z: 0, radius: 21, color: '#f59e0b' },
      { id: 'f1', symbol: 'F', x: 0, y: -1.1, z: 0, radius: 17, color: '#22c55e', bondOrder: 1, bondDipoleToAtom: true },
      { id: 'f2', symbol: 'F', x: 0.95, y: 0.55, z: 0, radius: 17, color: '#22c55e', bondOrder: 1, bondDipoleToAtom: true },
      { id: 'f3', symbol: 'F', x: -0.95, y: 0.55, z: 0, radius: 17, color: '#22c55e', bondOrder: 1, bondDipoleToAtom: true },
    ],
    lonePairDirs: [],
  },
  {
    id: 'so2',
    formulaTex: '\\text{SO}_2',
    nameFa: 'گوگرد دی‌اکسید',
    geometryFa: 'خمیده (Bent)',
    vseprClass: 'AX₂E',
    bondAngleFa: '۱۱۹°',
    bondingDomains: 2,
    lonePairsCenter: 1,
    polar: true,
    polarityReasonFa: 'وجود یک جفت ناپیوندی روی گوگرد ساختار را خمیده می‌کند ← برآیند دوقطبی غیرصفر (قطبی).',
    dipoleDir: [0, 1, 0],
    atoms: [
      { id: 's', symbol: 'S', x: 0, y: -0.1, z: 0, radius: 24, color: '#eab308' },
      { id: 'o1', symbol: 'O', x: -0.98, y: 0.52, z: 0, radius: 19, color: '#ef4444', bondOrder: 2, bondDipoleToAtom: true },
      { id: 'o2', symbol: 'O', x: 0.98, y: 0.52, z: 0, radius: 19, color: '#ef4444', bondOrder: 2, bondDipoleToAtom: true },
    ],
    lonePairDirs: [[0, -1.05, 0]],
  },
  {
    id: 'ch4',
    formulaTex: '\\text{CH}_4',
    nameFa: 'متان',
    geometryFa: 'چهاروجهی منتظم (Tetrahedral)',
    vseprClass: 'AX₄',
    bondAngleFa: '۱۰۹.۵°',
    bondingDomains: 4,
    lonePairsCenter: 0,
    polar: false,
    polarityReasonFa: 'تقارن کامل چهاروجهی منتظم با چهار اتم یکسان H ← برآیند دوقطبی صفر (ناقطبی).',
    dipoleDir: null,
    atoms: [
      { id: 'c', symbol: 'C', x: 0, y: 0, z: 0, radius: 22, color: '#334155' },
      { id: 'h1', symbol: 'H', x: 0, y: -1.1, z: 0, radius: 14, color: '#e2e8f0', bondOrder: 1, bondDipoleToAtom: false },
      { id: 'h2', symbol: 'H', x: 1.04, y: 0.37, z: 0, radius: 14, color: '#e2e8f0', bondOrder: 1, bondDipoleToAtom: false },
      { id: 'h3', symbol: 'H', x: -0.52, y: 0.37, z: 0.9, radius: 14, color: '#e2e8f0', bondOrder: 1, bondDipoleToAtom: false },
      { id: 'h4', symbol: 'H', x: -0.52, y: 0.37, z: -0.9, radius: 14, color: '#e2e8f0', bondOrder: 1, bondDipoleToAtom: false },
    ],
    lonePairDirs: [],
  },
  {
    id: 'nh3',
    formulaTex: '\\text{NH}_3',
    nameFa: 'آمونیاک',
    geometryFa: 'هرم مثلث‌القاعده (Trigonal Pyramidal)',
    vseprClass: 'AX₃E',
    bondAngleFa: '۱۰۷°',
    bondingDomains: 3,
    lonePairsCenter: 1,
    polar: true,
    polarityReasonFa: 'جفت ناپیوندی روی نیتروژن، سه پیوند N–H را به پایین فشار می‌دهد ← ساختار هرمی و قطبی.',
    dipoleDir: [0, -1, 0],
    atoms: [
      { id: 'n', symbol: 'N', x: 0, y: -0.1, z: 0, radius: 22, color: '#3b82f6' },
      { id: 'h1', symbol: 'H', x: 0.96, y: 0.48, z: 0, radius: 14, color: '#e2e8f0', bondOrder: 1, bondDipoleToAtom: false },
      { id: 'h2', symbol: 'H', x: -0.48, y: 0.48, z: 0.84, radius: 14, color: '#e2e8f0', bondOrder: 1, bondDipoleToAtom: false },
      { id: 'h3', symbol: 'H', x: -0.48, y: 0.48, z: -0.84, radius: 14, color: '#e2e8f0', bondOrder: 1, bondDipoleToAtom: false },
    ],
    lonePairDirs: [[0, -1.05, 0]],
  },
  {
    id: 'hcn',
    formulaTex: '\\text{HCN}',
    nameFa: 'هیدروژن سیانید',
    geometryFa: 'خطی نامتقارن (Linear)',
    vseprClass: 'AX₂',
    bondAngleFa: '۱۸۰°',
    bondingDomains: 2,
    lonePairsCenter: 0,
    polar: true,
    polarityReasonFa: 'با اینکه خطی است، دو اتم کناری (H و N) متفاوت‌اند و دوقطبی‌ها یکدیگر را خنثی نمی‌کنند ← قطبی.',
    dipoleDir: [1, 0, 0],
    atoms: [
      { id: 'c', symbol: 'C', x: 0, y: 0, z: 0, radius: 22, color: '#334155' },
      { id: 'h', symbol: 'H', x: -1.05, y: 0, z: 0, radius: 14, color: '#e2e8f0', bondOrder: 1, bondDipoleToAtom: false },
      { id: 'n', symbol: 'N', x: 1.12, y: 0, z: 0, radius: 20, color: '#3b82f6', bondOrder: 3, bondDipoleToAtom: true },
    ],
    lonePairDirs: [],
  },
  {
    id: 'ch2o',
    formulaTex: '\\text{CH}_2\\text{O}',
    nameFa: 'فرمالدهید (متانال)',
    geometryFa: 'مثلث مسطح نامتقارن (Trigonal Planar)',
    vseprClass: 'AX₃',
    bondAngleFa: 'حدود ۱۲۰°',
    bondingDomains: 3,
    lonePairsCenter: 0,
    polar: true,
    polarityReasonFa: 'پیوند دوگانه قطبی C=O با دو پیوند C–H خنثی نمی‌شود ← مولکول قطبی است.',
    dipoleDir: [0, -1, 0],
    atoms: [
      { id: 'c', symbol: 'C', x: 0, y: 0, z: 0, radius: 22, color: '#334155' },
      { id: 'o', symbol: 'O', x: 0, y: -1.12, z: 0, radius: 19, color: '#ef4444', bondOrder: 2, bondDipoleToAtom: true },
      { id: 'h1', symbol: 'H', x: 0.9, y: 0.56, z: 0, radius: 14, color: '#e2e8f0', bondOrder: 1, bondDipoleToAtom: false },
      { id: 'h2', symbol: 'H', x: -0.9, y: 0.56, z: 0, radius: 14, color: '#e2e8f0', bondOrder: 1, bondDipoleToAtom: false },
    ],
    lonePairDirs: [],
  },
];
