import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
  formatSci,
  formatSciPlain,
} from '../components/LabUI';

/* =========================================================
   LAB 1-1: Isotopes, Nuclear Stability & E = mc^2 Fusion
   ========================================================= */
const ELEMENT_SYMBOLS = [
  '', 'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne',
  'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca',
];

const ISOTOPE_PRESETS = [
  { label: '¹H (پایدار)', Z: 1, N: 0, q: 0 },
  { label: '³H (تریتیم)', Z: 1, N: 2, q: 0 },
  { label: '⁷H (ناپایدارترین)', Z: 1, N: 6, q: 0 },
  { label: '²⁴Mg', Z: 12, N: 12, q: 0 },
  { label: '²⁶Mg²⁺', Z: 12, N: 14, q: 2 },
  { label: '¹⁴C (پرتوزا)', Z: 6, N: 8, q: 0 },
  { label: '¹⁷Cl⁻', Z: 17, N: 20, q: -1 },
];

export const Lab1_1: React.FC = () => {
  const [mode, setMode] = useState<'isotope' | 'fusion'>('isotope');

  // Isotope mode state
  const [Z, setZ] = useState(12);
  const [N, setN] = useState(12);
  const [charge, setCharge] = useState(0);

  // Fusion E = mc^2 mode state
  const [massMg, setMassMg] = useState(2.4); // milligrams (like 0.0024 g in book p.4!)

  const A = Z + N;
  const electrons = Math.max(0, Z - charge);
  const nzRatio = Z > 0 ? N / Z : 0;
  const isUnstable = nzRatio >= 1.5 || (Z === 6 && N === 8);
  const sym = ELEMENT_SYMBOLS[Z] || 'E';
  const chargeTex =
    charge === 0 ? '' : charge > 0 ? `${charge === 1 ? '' : charge}+` : `${charge === -1 ? '' : Math.abs(charge)}-`;

  // Nucleus nucleon positions (deterministic spiral)
  const displayNucleons = Math.min(A, 32);
  const nucleonDots = Array.from({ length: displayNucleons }, (_, i) => {
    const angle = i * 2.39996;
    const rad = Math.sqrt(i + 0.5) * 7.2;
    const isProton = i < Math.round((Z / Math.max(A, 1)) * displayNucleons);
    return {
      x: 225 + Math.cos(angle) * rad,
      y: 112 + Math.sin(angle) * rad,
      isProton,
    };
  });

  // Electron shells for visualization (up to 20)
  const shellCaps = [2, 8, 8, 2];
  let remE = electrons;
  const shells = shellCaps.map((cap) => {
    const count = Math.min(remE, cap);
    remE -= count;
    return count;
  });

  // Fusion calculations: m in kg = massMg * 1e-6
  const massKg = massMg * 1e-6;
  const energyJ = massKg * 9e16;
  const energyGJ = energyJ / 1e9;
  const homeYears = Math.round(energyJ / (3.6e6 * 4800)); // ~4800 kWh/yr home

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'isotope', label: 'ساختار هسته و ایزوتوپ‌ها' },
                { value: 'fusion', label: 'انرژی هسته‌ای ($E = mc^2$)' },
              ]}
            />
          </div>

          {mode === 'isotope' ? (
            <svg viewBox="0 0 450 230" className="w-full h-auto max-h-[250px]">
              {/* Electron orbits */}
              {shells.map((cnt, sIdx) => {
                if (cnt === 0) return null;
                const r = 55 + sIdx * 17;
                return (
                  <g key={sIdx}>
                    <circle
                      cx="225"
                      cy="112"
                      r={r}
                      fill="none"
                      stroke="#94a3b8"
                      strokeWidth="1"
                      strokeDasharray="4 3"
                      opacity="0.65"
                    />
                    {Array.from({ length: cnt }, (_, eIdx) => {
                      const a = (2 * Math.PI * eIdx) / cnt - Math.PI / 2;
                      return (
                        <circle
                          key={eIdx}
                          cx={225 + r * Math.cos(a)}
                          cy={112 + r * Math.sin(a)}
                          r="4"
                          fill="#06b6d4"
                          stroke="#fff"
                          strokeWidth="1"
                        />
                      );
                    })}
                  </g>
                );
              })}

              {/* Nucleus glow */}
              <circle
                cx="225"
                cy="112"
                r="42"
                fill={isUnstable ? '#ef4444' : '#0284c7'}
                opacity="0.12"
              />
              {nucleonDots.map((d, idx) => (
                <circle
                  key={idx}
                  cx={d.x}
                  cy={d.y}
                  r="5.2"
                  fill={d.isProton ? '#ef4444' : '#3b82f6'}
                  stroke="#ffffff"
                  strokeWidth="1"
                />
              ))}

              {/* Nuclide symbol card (left) */}
              <rect
                x="14"
                y="18"
                width="102"
                height="92"
                rx="14"
                className="fill-white/90 dark:fill-slate-800/90"
                stroke="#cbd5e1"
                strokeWidth="1.5"
              />
              <text x="50" y="47" textAnchor="end" fontSize="15" fontWeight="900" fill="#0f172a" className="dark:fill-white">
                {A}
              </text>
              <text x="50" y="88" textAnchor="end" fontSize="15" fontWeight="900" fill="#ef4444">
                {Z}
              </text>
              <text x="54" y="76" fontSize="30" fontWeight="900" className="fill-slate-900 dark:fill-white">
                {sym}
              </text>
              {charge !== 0 && (
                <text x="95" y="45" fontSize="13" fontWeight="900" fill="#0284c7">
                  {charge > 0 ? `${charge === 1 ? '' : charge}+` : `${charge === -1 ? '' : Math.abs(charge)}-`}
                </text>
              )}

              {/* Stability gauge (right) */}
              <rect
                x="336"
                y="18"
                width="102"
                height="92"
                rx="14"
                className="fill-white/90 dark:fill-slate-800/90"
                stroke={isUnstable ? '#f87171' : '#34d399'}
                strokeWidth="1.5"
              />
              <text x="387" y="40" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-500 dark:fill-slate-400">
                N / Z
              </text>
              <text
                x="387"
                y="68"
                textAnchor="middle"
                fontSize="20"
                fontWeight="900"
                fill={isUnstable ? '#dc2626' : '#059669'}
              >
                {nzRatio.toFixed(2)}
              </text>
              <text
                x="387"
                y="93"
                textAnchor="middle"
                fontSize="11"
                fontWeight="800"
                fill={isUnstable ? '#dc2626' : '#059669'}
              >
                {isUnstable ? 'ناپایدار (پرتوزا)' : 'محدوده پایدار'}
              </text>

              {/* Legend bottom */}
              <g transform="translate(88, 212)">
                <circle cx="0" cy="-4" r="4.5" fill="#ef4444" />
                <text x="10" y="0" fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">
                  پروتون (p⁺: {Z})
                </text>
                <circle cx="105" cy="-4" r="4.5" fill="#3b82f6" />
                <text x="115" y="0" fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">
                  نوترون (n⁰: {N})
                </text>
                <circle cx="215" cy="-4" r="4.5" fill="#06b6d4" />
                <text x="225" y="0" fontSize="11" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">
                  الکترون (e⁻: {electrons})
                </text>
              </g>
            </svg>
          ) : (
            <svg viewBox="0 0 450 230" className="w-full h-auto max-h-[250px]">
              <defs>
                <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="45%" stopColor="#f59e0b" />
                  <stop offset="85%" stopColor="#ea580c" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
                </radialGradient>
              </defs>
              {/* Star backdrop */}
              <rect x="10" y="10" width="430" height="210" rx="16" fill="#0f172a" />
              {/* Glowing star core */}
              <circle
                cx="225"
                cy="115"
                r={42 + Math.min(massMg * 5, 45)}
                fill="url(#sunGlow)"
                className="animate-pulse-glow"
              />
              <circle cx="225" cy="115" r="28" fill="#fef08a" />

              {/* H -> He fusion arrows */}
              <circle cx="115" cy="80" r="13" fill="#38bdf8" stroke="#fff" strokeWidth="1.5" />
              <text x="115" y="84" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0f172a">
                ¹H
              </text>
              <circle cx="115" cy="150" r="13" fill="#38bdf8" stroke="#fff" strokeWidth="1.5" />
              <text x="115" y="154" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0f172a">
                ¹H
              </text>
              <line x1="133" y1="86" x2="188" y2="108" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="4 3" />
              <line x1="133" y1="144" x2="188" y2="122" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="4 3" />

              <line x1="262" y1="115" x2="318" y2="115" stroke="#fbbf24" strokeWidth="3" />
              <polygon points="325,115 315,109 315,121" fill="#fbbf24" />

              <circle cx="348" cy="115" r="19" fill="#f97316" stroke="#fef08a" strokeWidth="2" />
              <text x="348" y="120" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff">
                ⁴He
              </text>

              <text x="225" y="34" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fde047">
                همجوشی هسته‌ای در درون ستارگان (تبدیل جرم به انرژی)
              </text>
              <text x="225" y="205" textAnchor="middle" fontSize="12" fontWeight="800" fill="#38bdf8">
                Δm = {massMg.toFixed(1)} mg  →  E = {energyGJ.toFixed(1)} GJ ({formatSciPlain(energyJ, 2)} J)
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        mode === 'isotope' ? (
          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
              انتخاب سریع نمونه‌های کتاب درسی:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ISOTOPE_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setZ(p.Z);
                    setN(p.N);
                    setCharge(p.q);
                  }}
                  className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 hover:bg-cyan-100 dark:bg-slate-800 dark:hover:bg-cyan-950 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 cursor-pointer transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
            <SliderControl
              label="عدد اتمی (پروتون)"
              symbol="Z"
              value={Z}
              min={1}
              max={20}
              step={1}
              accentClass="text-rose-500"
              onChange={(v) => {
                setZ(v);
                if (charge > v) setCharge(0);
              }}
            />
            <SliderControl
              label="شمار نوترون‌ها"
              symbol="N"
              value={N}
              min={0}
              max={26}
              step={1}
              accentClass="text-blue-500"
              onChange={setN}
            />
            <SliderControl
              label="بار الکتریکی گونه"
              symbol="q"
              value={charge}
              min={-3}
              max={3}
              step={1}
              displayValue={charge > 0 ? `+${charge}` : `${charge}`}
              accentClass="text-cyan-600"
              onChange={setCharge}
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
              جرم تبدیل‌شده به انرژی در واکنش هسته‌ای (مثال کتاب صفحه ۴: <span dir="ltr">0.0024 g = 2.4 mg</span>):
            </div>
            <SliderControl
              label="کاهش جرم ماده"
              symbol="m"
              value={massMg}
              min={0.2}
              max={10}
              step={0.2}
              unit="mg"
              accentClass="text-amber-500"
              onChange={setMassMg}
            />
            <div className="flex flex-wrap gap-1.5">
              {[0.5, 1.0, 2.4, 5.0, 10.0].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setMassMg(v)}
                  className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800 cursor-pointer"
                >
                  {v} mg {v === 2.4 ? '(مثال کتاب)' : ''}
                </button>
              ))}
            </div>
          </div>
        )
      }
      formula={
        mode === 'isotope' ? (
          <LiveFormulaCard
            title="نماد ایزوتوپ و معادله شمارش ذره‌ها"
            formulaTex="^{A}_{Z}\text{E}^{q} \quad \Longrightarrow \quad A = Z + N, \quad e^- = Z - q"
            substitutedTex={`^{${A}}_{${Z}}\\text{${sym}}^{${chargeTex}} \\;:\\; A = ${Z} + ${N} = ${A}, \\quad e^- = ${Z} - (${charge}) = ${electrons}, \\quad \\frac{N}{Z} = ${nzRatio.toFixed(2)}`}
            symbols={[
              { symbol: 'A', meaning: 'عدد جرمی (مجموع پروتون و نوترون)', unit: 'عدد صحیح' },
              { symbol: 'Z', meaning: 'عدد اتمی (شمار پروتون‌ها و تعیین‌کننده عنصر)', unit: 'عدد صحیح' },
              { symbol: 'N', meaning: 'شمار نوترون‌های هسته ($A - Z$)', unit: 'عدد صحیح' },
              { symbol: 'e^-', meaning: 'شمار الکترون‌ها ($Z - q$)', unit: 'عدد صحیح' },
            ]}
            insight="تغییر شمار نوترون‌ها ($N$) نوع عنصر را عوض نمی‌کند و فقط ایزوتوپ جدیدی می‌سازد؛ اما اگر نسبت $N/Z \ge 1.5$ شود هسته اغلب ناپایدار و پرتوزا می‌شود."
          />
        ) : (
          <LiveFormulaCard
            title="رابطه هم‌ارزی جرم و انرژی اینشتین"
            formulaTex="E = m c^2 \qquad (c = 3 \times 10^8\;\text{m}\cdot\text{s}^{-1})"
            substitutedTex={`E = (${formatSci(massKg, 2)}\\;\\text{kg}) \\times (3 \\times 10^8)^2 = ${formatSci(energyJ, 2)}\\;\\text{J} = ${energyGJ.toFixed(1)}\\;\\text{GJ}`}
            symbols={[
              { symbol: 'E', meaning: 'انرژی آزادشده در واکنش هسته‌ای', unit: 'J' },
              { symbol: 'm', meaning: 'جرم تبدیل‌شده به انرژی (برحسب کیلوگرم)', unit: 'kg' },
              { symbol: 'c', meaning: 'تندی نور در خلأ ($3 \\times 10^8$)', unit: 'm/s' },
            ]}
            insight="تبدیل مقدار بسیار ناچیزی جرم ($2.4\;\text{mg} = 0.0024\;\text{g}$) انرژی عظیمی برابر $2.16 \times 10^{11}\;\text{J}$ آزاد می‌کند؛ به همین دلیل انرژی واکنش‌های هسته‌ای بسیار فراتر از واکنش‌های شیمیایی است."
          />
        )
      }
      metrics={
        mode === 'isotope' ? (
          <>
            <MetricCard label="عدد جرمی ($A$)" value={`${A}`} sublabel={`مجموع $p + n$`} color="cyan" />
            <MetricCard label="شمار الکترون‌ها" value={`${electrons}`} sublabel={charge === 0 ? 'اتم خنثی' : charge > 0 ? 'کاتیون' : 'آنیون'} color="indigo" />
            <MetricCard label="مجموع ذره‌های زیراتمی" value={`${A + electrons}`} sublabel="$p + n + e^-$" color="violet" />
            <MetricCard
              label="وضعیت پایداری هسته"
              value={isUnstable ? 'ناپایدار' : 'پایدار'}
              sublabel={`نسبت $N/Z = ${nzRatio.toFixed(2)}$`}
              color={isUnstable ? 'rose' : 'emerald'}
            />
          </>
        ) : (
          <>
            <MetricCard label="جرم به کیلوگرم" value={formatSciPlain(massKg, 2)} unit="kg" color="cyan" />
            <MetricCard label="انرژی آزادشده (ژول)" value={formatSciPlain(energyJ, 2)} unit="J" color="amber" />
            <MetricCard label="انرژی به گیگاژول" value={energyGJ.toFixed(1)} unit="GJ" color="emerald" />
            <MetricCard label="معادل مصرف برق سالانه" value={`~${homeYears}`} unit="خانه" sublabel="(با مصرف $4800\;\text{kWh}$)" color="violet" />
          </>
        )
      }
    />
  );
};

/* =========================================================
   LAB 1-2: Average Atomic Mass Weighted Balance
   ========================================================= */
const MASS_PRESETS = [
  { label: 'کلر (Cl)', m1: 35, m2: 37, f1: 75.8 },
  { label: 'لیتیم (Li)', m1: 6, m2: 7, f1: 6.0 },
  { label: 'بور (B)', m1: 10, m2: 11, f1: 20.0 },
  { label: 'برم (Br)', m1: 79, m2: 81, f1: 50.5 },
  { label: 'مس (Cu)', m1: 63, m2: 65, f1: 69.2 },
];

export const Lab1_2: React.FC = () => {
  const [m1, setM1] = useState(35);
  const [m2, setM2] = useState(37);
  const [f1, setF1] = useState(75.8);

  const f2 = Number((100 - f1).toFixed(1));
  const avg = (m1 * f1 + m2 * f2) / 100;
  const span = Math.max(m2 - m1, 0.5);
  const normPos = (avg - m1) / span; // 0 at m1, 1 at m2
  const fulcrumX = 95 + normPos * 260;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex flex-wrap justify-center gap-1.5">
            {MASS_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setM1(p.m1);
                  setM2(p.m2);
                  setF1(p.f1);
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-bold bg-white dark:bg-slate-800 hover:bg-cyan-50 dark:hover:bg-cyan-950 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <svg viewBox="0 0 450 225" className="w-full h-auto max-h-[245px]">
            {/* Scale ruler axis */}
            <line x1="65" y1="158" x2="385" y2="158" stroke="#64748b" strokeWidth="3" strokeLinecap="round" />
            <line x1="95" y1="150" x2="95" y2="166" stroke="#0284c7" strokeWidth="2.5" />
            <line x1="355" y1="150" x2="355" y2="166" stroke="#8b5cf6" strokeWidth="2.5" />
            <line x1="225" y1="153" x2="225" y2="163" stroke="#94a3b8" strokeWidth="1.5" />

            {/* Isotope 1 bowl (left at x=95) */}
            <circle cx="95" cy={112 - (f1 / 100) * 18} r={14 + (f1 / 100) * 24} fill="#0284c7" opacity="0.88" />
            <text x="95" y={116 - (f1 / 100) * 18} textAnchor="middle" fontSize="12" fontWeight="900" fill="#fff">
              {f1.toFixed(1)}%
            </text>
            <text x="95" y="182" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0284c7">
              M₁ = {m1} amu
            </text>

            {/* Isotope 2 bowl (right at x=355) */}
            <circle cx="355" cy={112 - (f2 / 100) * 18} r={14 + (f2 / 100) * 24} fill="#8b5cf6" opacity="0.88" />
            <text x="355" y={116 - (f2 / 100) * 18} textAnchor="middle" fontSize="12" fontWeight="900" fill="#fff">
              {f2.toFixed(1)}%
            </text>
            <text x="355" y="182" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7c3aed">
              M₂ = {m2} amu
            </text>

            {/* Lever arms distance lines */}
            <line x1="95" y1="142" x2={fulcrumX} y2="142" stroke="#0284c7" strokeWidth="2" strokeDasharray="4 3" />
            <line x1={fulcrumX} y1="142" x2="355" y2="142" stroke="#8b5cf6" strokeWidth="2" strokeDasharray="4 3" />

            {/* Fulcrum triangle at weighted mean */}
            <polygon
              points={`${fulcrumX},158 ${fulcrumX - 13},182 ${fulcrumX + 13},182`}
              fill="#f59e0b"
              stroke="#fff"
              strokeWidth="1.5"
            />
            <rect
              x={Math.max(40, Math.min(300, fulcrumX - 55))}
              y="188"
              width="110"
              height="28"
              rx="8"
              fill="#f59e0b"
            />
            <text
              x={Math.max(95, Math.min(355, fulcrumX))}
              y="206"
              textAnchor="middle"
              fontSize="12"
              fontWeight="900"
              fill="#0f172a"
            >
              M̄ = {avg.toFixed(2)} amu
            </text>

            {/* Top title */}
            <text x="225" y="24" textAnchor="middle" fontSize="12" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
              قانون اهرم جرم اتمی میانگین (نقطه تعادل به ایزوتوپ فراوان‌تر نزدیک‌تر است)
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <SliderControl
            label="درصد فراوانی ایزوتوپ سبک‌تر"
            symbol="f_1"
            value={f1}
            min={0}
            max={100}
            step={0.5}
            unit="%"
            accentClass="text-cyan-600"
            onChange={setF1}
          />
          <SliderControl
            label="جرم ایزوتوپ اول (سبک‌تر)"
            symbol="M_1"
            value={m1}
            min={6}
            max={80}
            step={1}
            unit="amu"
            accentClass="text-blue-600"
            onChange={(v) => {
              setM1(v);
              if (m2 <= v) setM2(v + 1);
            }}
          />
          <SliderControl
            label="جرم ایزوتوپ دوم (سنگین‌تر)"
            symbol="M_2"
            value={m2}
            min={m1 + 1}
            max={m1 + 6}
            step={1}
            unit="amu"
            accentClass="text-violet-600"
            onChange={setM2}
          />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="فرمول جرم اتمی میانگین"
          formulaTex="\bar{M} = \frac{M_1 f_1 + M_2 f_2}{100}"
          substitutedTex={`\\bar{M} = \\frac{(${m1} \\times ${f1.toFixed(1)}) + (${m2} \\times ${f2.toFixed(1)})}{100} = ${avg.toFixed(2)}\\;\\text{amu}`}
          symbols={[
            { symbol: '\\bar{M}', meaning: 'جرم اتمی میانگین درج‌شده در جدول دوره‌ای', unit: 'amu' },
            { symbol: 'M_1, M_2', meaning: 'جرم اتمی ایزوتوپ اول و دوم', unit: 'amu' },
            { symbol: 'f_1, f_2', meaning: 'درصد فراوانی ایزوتوپ‌ها ($f_1 + f_2 = 100\\%$)', unit: '%' },
          ]}
          insight={`دقت کنید که فاصله میانگین از $M_1$ برابر $${(avg - m1).toFixed(2)}$ و از $M_2$ برابر $${(m2 - avg).toFixed(2)}$ است؛ هرچه فراوانی یک ایزوتوپ بیشتر باشد، نقطه تعادل به آن نزدیک‌تر می‌شود!`}
        />
      }
      metrics={
        <>
          <MetricCard label="جرم اتمی میانگین" value={avg.toFixed(2)} unit="amu" color="amber" />
          <MetricCard label="فراوانی ایزوتوپ ۲ ($f_2$)" value={f2.toFixed(1)} unit="%" color="violet" />
          <MetricCard
            label="ایزوتوپ غالب"
            value={Math.abs(f1 - f2) < 2 ? 'تقریباً برابر' : f1 > f2 ? `ایزوتوپ ۱ (${m1})` : `ایزوتوپ ۲ (${m2})`}
            color="cyan"
          />
          <MetricCard
            label="میانگین حسابی ساده"
            value={((m1 + m2) / 2).toFixed(2)}
            unit="amu"
            sublabel="فقط وقتی $f_1=f_2=50\%$"
            color="emerald"
          />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 1-3: Mole, Avogadro Number & Mass Analytical Balance
   ========================================================= */
const SUBSTANCES = [
  { id: 'C', label: 'کربن (C)', tex: '\\text{C}', M: 12, atomsPerUnit: 1, color: '#334155' },
  { id: 'Fe', label: 'آهن (Fe)', tex: '\\text{Fe}', M: 56, atomsPerUnit: 1, color: '#64748b' },
  { id: 'Cu', label: 'مس (Cu)', tex: '\\text{Cu}', M: 64, atomsPerUnit: 1, color: '#ea580c' },
  { id: 'H2O', label: 'آب (H₂O)', tex: '\\text{H}_2\\text{O}', M: 18, atomsPerUnit: 3, color: '#0284c7' },
  { id: 'CH4', label: 'متان (CH₄)', tex: '\\text{CH}_4', M: 16, atomsPerUnit: 5, color: '#10b981' },
  { id: 'CO2', label: 'کربن دی‌اکسید', tex: '\\text{CO}_2', M: 44, atomsPerUnit: 3, color: '#8b5cf6' },
];

export const Lab1_3: React.FC = () => {
  const [subId, setSubId] = useState('H2O');
  const [mass, setMass] = useState(36);

  const sub = SUBSTANCES.find((s) => s.id === subId) || SUBSTANCES[0];
  const moles = mass / sub.M;
  const particles = moles * 6.02e23;
  const totalAtoms = particles * sub.atomsPerUnit;
  const dotCount = Math.min(28, Math.max(2, Math.round(moles * 6)));

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex flex-wrap justify-center gap-1.5">
            {SUBSTANCES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSubId(s.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer border transition-colors ${
                  subId === s.id
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <svg viewBox="0 0 450 225" className="w-full h-auto max-h-[245px]">
            {/* Digital lab scale (left) */}
            <rect x="24" y="135" width="150" height="58" rx="12" fill="#334155" />
            <rect x="40" y="148" width="118" height="32" rx="6" fill="#0f172a" />
            <text x="99" y="170" textAnchor="middle" fontSize="15" fontWeight="900" fill="#22c55e" fontFamily="monospace">
              {mass.toFixed(1)} g
            </text>
            {/* Pan */}
            <rect x="34" y="124" width="130" height="9" rx="4" fill="#94a3b8" />
            {/* Sample pile on pan */}
            <ellipse
              cx="99"
              cy={124 - Math.min(26, 6 + mass * 0.2)}
              rx={24 + Math.min(26, mass * 0.25)}
              ry={10 + Math.min(18, mass * 0.16)}
              fill={sub.color}
              opacity="0.9"
            />
            <text x="99" y="42" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
              جرم نمونه (ترازوی آزمایشگاهی)
            </text>
            <text x="99" y="60" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0284c7">
              M = {sub.M} g/mol
            </text>

            {/* Bridge arrow to mole & particles */}
            <line x1="184" y1="115" x2="236" y2="115" stroke="#6366f1" strokeWidth="3" />
            <polygon points="244,115 234,109 234,121" fill="#6366f1" />
            <rect x="180" y="84" width="60" height="22" rx="6" fill="#6366f1" />
            <text x="210" y="99" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">
              {moles.toFixed(2)} mol
            </text>

            {/* Magnified particle chamber (right) */}
            <circle cx="338" cy="115" r="74" className="fill-white dark:fill-slate-800" stroke="#6366f1" strokeWidth="2.5" />
            {Array.from({ length: dotCount }, (_, i) => {
              const ang = i * 2.4;
              const rad = Math.sqrt((i + 1) / (dotCount + 1)) * 54;
              const px = 338 + Math.cos(ang) * rad;
              const py = 115 + Math.sin(ang) * rad;
              return (
                <g key={i}>
                  <circle cx={px} cy={py} r="5.5" fill={sub.color} stroke="#fff" strokeWidth="1" />
                  {sub.atomsPerUnit > 1 && (
                    <circle cx={px + 4.5} cy={py - 3.5} r="2.8" fill="#38bdf8" />
                  )}
                  {sub.atomsPerUnit >= 3 && (
                    <circle cx={px - 4.5} cy={py - 3.5} r="2.8" fill="#38bdf8" />
                  )}
                </g>
              );
            })}
            <text x="338" y="210" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f46e5">
              N = {formatSciPlain(particles, 2)} ذره ({sub.atomsPerUnit > 1 ? 'مولکول' : 'اتم'})
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <SliderControl
            label="جرم نمونه روی ترازو"
            symbol="m"
            value={mass}
            min={2}
            max={120}
            step={1}
            unit="g"
            accentClass="text-indigo-600"
            onChange={setMass}
          />
          <div className="flex flex-wrap gap-1.5">
            {[sub.M * 0.5, sub.M, sub.M * 2].filter((v) => v <= 120).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setMass(v)}
                className="px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 cursor-pointer"
              >
                {v} g ({(v / sub.M).toFixed(1)} mol)
              </button>
            ))}
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            هر واحد از این ماده دارای <strong>{sub.atomsPerUnit} اتم</strong> است؛ بنابراین در شمارش کل اتم‌ها، شمار مولکول‌ها در {sub.atomsPerUnit} ضرب می‌شود.
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="زنجیره عامل تبدیل جرم ← مول ← شمار ذره‌ها"
          formulaTex="n = \frac{m}{M} = \frac{N}{N_A}, \qquad N_{\text{اتم}} = N \times k"
          substitutedTex={`n = \\frac{${mass}}{${sub.M}} = ${moles.toFixed(2)}\\;\\text{mol} \\;\\Longrightarrow\\; N = ${formatSci(particles, 2)}, \\quad N_{\\text{اتم}} = ${formatSci(totalAtoms, 2)}`}
          symbols={[
            { symbol: 'n', meaning: 'شمار مول نمونه', unit: 'mol' },
            { symbol: 'm', meaning: 'جرم نمونه روی ترازو', unit: 'g' },
            { symbol: 'M', meaning: 'جرم مولی ماده ($\\text{g/mol}$)', unit: 'g/mol' },
            { symbol: 'N_A', meaning: 'عدد آووگادرو ($6.02 \\times 10^{23}$)', unit: '1/mol' },
            { symbol: 'k', meaning: 'تعداد اتم در هر واحد/مولکول ماده', unit: 'اتم' },
          ]}
          insight="اگر جرم دو ماده متفاوت برابر باشد (مثلاً $36\;\text{g}$ آب و $36\;\text{g}$ کربن)، ماده‌ای که جرم مولی کمتری دارد مول بیشتری خواهد داشت!"
        />
      }
      metrics={
        <>
          <MetricCard label="شمار مول ($n$)" value={moles.toFixed(2)} unit="mol" color="indigo" />
          <MetricCard label="جرم مولی ($M$)" value={`${sub.M}`} unit="g/mol" color="cyan" />
          <MetricCard label={sub.atomsPerUnit > 1 ? 'شمار مولکول‌ها' : 'شمار اتم‌ها'} value={formatSciPlain(particles, 2)} color="emerald" />
          <MetricCard label="شمار کل اتم‌ها" value={formatSciPlain(totalAtoms, 2)} sublabel={`$k = ${sub.atomsPerUnit}$ اتم/واحد`} color="amber" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 1-4: Bohr Hydrogen Emission Spectrum & Flame Test
   ========================================================= */
const FLAME_SALTS = [
  { id: 'Li', label: 'نمک‌های لیتیم (Li)', salts: 'LiCl, LiNO₃, Li₂SO₄', flameColor: '#ef4444', innerColor: '#fca5a5', lines: [671, 610, 497, 460], desc: 'شعله سرخ (۴ خط مرئی شاخص)' },
  { id: 'Na', label: 'نمک‌های سدیم (Na)', salts: 'NaCl, NaNO₃, Na₂SO₄', flameColor: '#eab308', innerColor: '#fef08a', lines: [589, 589.6], desc: 'شعله زرد درخشان (مانند لامپ بزرگراه‌ها)' },
  { id: 'Cu', label: 'نمک‌های مس (Cu)', salts: 'CuCl₂, Cu(NO₃)₂, CuSO₄', flameColor: '#10b981', innerColor: '#a7f3d0', lines: [511, 515, 522, 578], desc: 'شعله سبز زمردی' },
  { id: 'H', label: 'هیدروژن (H)', salts: 'لامپ تخلیه الکتریکی H₂', flameColor: '#a855f7', innerColor: '#e9d5ff', lines: [410, 434, 486, 656], desc: '۴ خط مرئی معروف طیف هیدروژن' },
];

function wavelengthToColor(nm: number): string {
  if (nm < 380) return '#a855f7'; // UV represented violet-glow
  if (nm < 425) return '#7c3aed';
  if (nm < 455) return '#3b82f6';
  if (nm < 505) return '#06b6d4';
  if (nm < 565) return '#10b981';
  if (nm < 600) return '#eab308';
  if (nm < 630) return '#f97316';
  if (nm <= 750) return '#ef4444';
  return '#be123c'; // IR
}

export const Lab1_4: React.FC = () => {
  const [mode, setMode] = useState<'bohr' | 'flame'>('bohr');
  const [nInit, setNInit] = useState(4);
  const [nFinal, setNFinal] = useState(2);
  const [saltId, setSaltId] = useState('Li');

  // Exact Rydberg wavelength for Hydrogen: 1/lambda = R (1/nf^2 - 1/ni^2), R = 1.097e7 m^-1
  const hi = Math.max(nInit, nFinal);
  const lo = Math.min(nInit, nFinal);
  const deltaE_eV = hi === lo ? 0 : 13.6 * (1 / (lo * lo) - 1 / (hi * hi));
  const lambdaNm = hi === lo ? 0 : 1240 / deltaE_eV;
  const region =
    hi === lo
      ? 'بدون گذار'
      : lambdaNm < 395
      ? 'فرابنفش (UV)'
      : lambdaNm <= 700
      ? 'گستره مرئی'
      : 'فروسرخ (IR)';
  const photonColor = hi === lo ? '#94a3b8' : wavelengthToColor(lambdaNm);

  // Energy level Y coordinates (non-uniform spacing just like book fig 22!)
  const levelY: Record<number, number> = {
    1: 162,
    2: 96,
    3: 64,
    4: 46,
    5: 34,
    6: 25,
  };

  const salt = FLAME_SALTS.find((s) => s.id === saltId) || FLAME_SALTS[0];
  const mapWl = (nm: number) => 45 + ((nm - 390) / (710 - 390)) * 360;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'bohr', label: 'ترازهای انرژی بور و طیف هیدروژن' },
                { value: 'flame', label: 'آزمون شعله فلزها و نمک‌ها' },
              ]}
            />
          </div>

          {mode === 'bohr' ? (
            <svg viewBox="0 0 450 245" className="w-full h-auto max-h-[265px]">
              {/* Energy ladder */}
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <g key={n}>
                  <line
                    x1="55"
                    y1={levelY[n]}
                    x2="395"
                    y2={levelY[n]}
                    stroke={n === nInit || n === nFinal ? '#4f46e5' : '#94a3b8'}
                    strokeWidth={n === nInit || n === nFinal ? 2.5 : 1.3}
                  />
                  <text x="42" y={levelY[n] + 4} textAnchor="end" fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                    n={n}
                  </text>
                </g>
              ))}

              {/* Reference 4 visible Balmer transitions softly */}
              {[
                { ni: 3, x: 130, c: '#ef4444', wl: '656' },
                { ni: 4, x: 185, c: '#06b6d4', wl: '486' },
                { ni: 5, x: 240, c: '#3b82f6', wl: '434' },
                { ni: 6, x: 295, c: '#7c3aed', wl: '410' },
              ].map((b) => (
                <g key={b.ni} opacity={hi === b.ni && lo === 2 ? 1 : 0.25}>
                  <line x1={b.x} y1={levelY[b.ni]} x2={b.x} y2={levelY[2] - 4} stroke={b.c} strokeWidth="2.5" />
                  <polygon points={`${b.x},${levelY[2]} ${b.x - 4},${levelY[2] - 8} ${b.x + 4},${levelY[2] - 8}`} fill={b.c} />
                  <text x={b.x} y={levelY[b.ni] - 5} textAnchor="middle" fontSize="9" fontWeight="800" fill={b.c}>
                    {b.wl}nm
                  </text>
                </g>
              ))}

              {/* Active user transition arrow */}
              {hi !== lo && (
                <g>
                  <line
                    x1="352"
                    y1={levelY[hi]}
                    x2="352"
                    y2={levelY[lo] - 6}
                    stroke={photonColor}
                    strokeWidth="4"
                  />
                  <polygon
                    points={`352,${levelY[lo]} 346,${levelY[lo] - 10} 358,${levelY[lo] - 10}`}
                    fill={photonColor}
                  />
                  <circle cx="352" cy={levelY[hi]} r="5" fill="#0f172a" stroke="#fff" strokeWidth="1.5" />
                  <text x="366" y={(levelY[hi] + levelY[lo]) / 2 + 4} fontSize="11" fontWeight="900" fill={photonColor}>
                    {lambdaNm.toFixed(0)} nm
                  </text>
                </g>
              )}

              {/* Visible emission spectrum bar */}
              <rect x="45" y="185" width="360" height="32" rx="6" fill="#0f172a" />
              {[410, 434, 486, 656].map((wl) => {
                const isSelected = hi !== lo && Math.abs(lambdaNm - wl) < 8;
                return (
                  <g key={wl}>
                    <line
                      x1={mapWl(wl)}
                      y1="186"
                      x2={mapWl(wl)}
                      y2="216"
                      stroke={wavelengthToColor(wl)}
                      strokeWidth={isSelected ? 4.5 : 2}
                      opacity={isSelected ? 1 : 0.65}
                    />
                    <text
                      x={mapWl(wl)}
                      y="233"
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight={isSelected ? '900' : '600'}
                      fill={wavelengthToColor(wl)}
                    >
                      {wl}
                    </text>
                  </g>
                );
              })}
              <text x="45" y="233" textAnchor="start" fontSize="9" className="fill-slate-400">
                400nm
              </text>
              <text x="405" y="233" textAnchor="end" fontSize="9" className="fill-slate-400">
                700nm
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 450 245" className="w-full h-auto max-h-[265px]">
              {/* Burner & flame */}
              <rect x="195" y="150" width="60" height="22" rx="5" fill="#475569" />
              <rect x="215" y="110" width="20" height="42" fill="#64748b" />
              {/* Outer colored flame */}
              <path
                d="M 225 18 Q 262 62 242 110 L 208 110 Q 188 62 225 18 Z"
                fill={salt.flameColor}
                opacity="0.9"
                className="animate-pulse-glow"
              />
              {/* Inner flame core */}
              <path
                d="M 225 48 Q 243 76 234 110 L 216 110 Q 207 76 225 48 Z"
                fill={salt.innerColor}
                opacity="0.85"
              />
              <text x="225" y="13" textAnchor="middle" fontSize="11" fontWeight="900" fill={salt.flameColor}>
                {salt.desc}
              </text>
              <text x="85" y="75" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                نمک‌های معادل:
              </text>
              <text x="85" y="95" textAnchor="middle" fontSize="11" fontWeight="900" fill="#4f46e5">
                {salt.salts}
              </text>

              {/* Fingerprint spectrum strip */}
              <rect x="45" y="185" width="360" height="32" rx="6" fill="#0f172a" />
              {salt.lines.map((wl, i) => (
                <g key={i}>
                  <line
                    x1={mapWl(wl)}
                    y1="186"
                    x2={mapWl(wl)}
                    y2="216"
                    stroke={wavelengthToColor(wl)}
                    strokeWidth="3.2"
                  />
                  <text x={mapWl(wl)} y="233" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={wavelengthToColor(wl)}>
                    {wl.toFixed(0)}
                  </text>
                </g>
              ))}
            </svg>
          )}
        </div>
      }
      controls={
        mode === 'bohr' ? (
          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
              انتخاب سریع ۴ خط مرئی طیف هیدروژن:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { ni: 3, label: 'سرخ (3→2)' },
                { ni: 4, label: 'آبی-سبز (4→2)' },
                { ni: 5, label: 'آبی (5→2)' },
                { ni: 6, label: 'بنفش (6→2)' },
              ].map((p) => (
                <button
                  key={p.ni}
                  type="button"
                  onClick={() => {
                    setNInit(p.ni);
                    setNFinal(2);
                  }}
                  className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 hover:bg-indigo-100 dark:bg-slate-800 dark:hover:bg-indigo-950 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
            <SliderControl
              label="لایه آغازین الکترون (بالاتر)"
              symbol="n_i"
              value={nInit}
              min={2}
              max={6}
              step={1}
              accentClass="text-violet-600"
              onChange={(v) => {
                setNInit(v);
                if (nFinal >= v) setNFinal(Math.max(1, v - 1));
              }}
            />
            <SliderControl
              label="لایه پایانی الکترون (پایین‌تر)"
              symbol="n_f"
              value={nFinal}
              min={1}
              max={Math.max(1, nInit - 1)}
              step={1}
              accentClass="text-cyan-600"
              onChange={setNFinal}
            />
          </div>
        ) : (
          <div className="space-y-3">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
              یک فلز یا نمک را برای پاشیدن روی شعله انتخاب کنید:
            </div>
            <div className="grid grid-cols-1 gap-2">
              {FLAME_SALTS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSaltId(s.id)}
                  className={`text-right px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-bold cursor-pointer transition-all flex items-center justify-between ${
                    saltId === s.id
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <span>{s.label}</span>
                  <span className="w-4 h-4 rounded-full border border-white/60" style={{ background: s.flameColor }} />
                </button>
              ))}
            </div>
          </div>
        )
      }
      formula={
        <LiveFormulaCard
          title="رابطه انرژی گذار الکترونی و طول موج نور نشرشده"
          formulaTex="\Delta E = E_{n_i} - E_{n_f} \propto \frac{1}{\lambda}"
          substitutedTex={
            mode === 'bohr' && hi !== lo
              ? `n=${hi} \\longrightarrow n=${lo} \\;:\\; \\Delta E = ${deltaE_eV.toFixed(2)}\\;\\text{eV}, \\quad \\lambda \\approx ${lambdaNm.toFixed(0)}\\;\\text{nm}`
              : `\\text{${salt.id}} \\;:\\; \\lambda \\in \\{${salt.lines.map((l) => l.toFixed(0)).join(', ')}\\}\\;\\text{nm}`
          }
          symbols={[
            { symbol: '\\Delta E', meaning: 'تفاوت انرژی میان دو لایه الکترونی', unit: 'eV یا J' },
            { symbol: '\\lambda', meaning: 'طول موج نور گسیل‌شده (عکس انرژی)', unit: 'nm' },
            { symbol: 'n_i, n_f', meaning: 'شماره لایه آغازین و پایانی الکترون', unit: 'عدد طبیعی' },
          ]}
          insight="هرچه فاصله انرژی دو لایه بیشتر باشد، طول موج نور نشرشده کوتاه‌تر است. به همین دلیل در گذارهای به $n=2$، گذار $6\to 2$ نور بنفش ($410\;\text{nm}$) و گذار $3\to 2$ نور سرخ ($656\;\text{nm}$) تولید می‌کند."
        />
      }
      metrics={
        mode === 'bohr' ? (
          <>
            <MetricCard label="طول موج نشرشده" value={lambdaNm > 0 ? lambdaNm.toFixed(0) : '—'} unit="nm" color="violet" />
            <MetricCard label="انرژی فوتون" value={deltaE_eV.toFixed(2)} unit="eV" color="amber" />
            <MetricCard label="ناحیه طیفی" value={region} color="cyan" />
            <MetricCard label="گذار فعال" value={`${hi} → ${lo}`} sublabel="بازگشت از برانگیخته به پایین‌تر" color="emerald" />
          </>
        ) : (
          <>
            <MetricCard label="فلز تعیین‌کننده رنگ" value={salt.id} color="amber" />
            <MetricCard label="شمار خطوط مرئی شاخص" value={`${salt.lines.length}`} unit="خط" color="cyan" />
            <MetricCard label="کوتاه‌ترین طول موج" value={`${Math.min(...salt.lines).toFixed(0)}`} unit="nm" color="violet" />
            <MetricCard label="اثر آنیون نمک" value="بی‌اثر" sublabel="فقط فلز رنگ شعله را می‌سازد" color="emerald" />
          </>
        )
      }
    />
  );
};
