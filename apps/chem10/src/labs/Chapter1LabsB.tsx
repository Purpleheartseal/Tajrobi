import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
} from '../components/LabUI';
import { MathTex } from '../components/MathTex';

/* =========================================================
   LAB 1-5: Interactive Aufbau Electron Configuration (Z=1..36)
   ========================================================= */
interface ElementInfo36 {
  Z: number;
  sym: string;
  name: string;
  period: number;
  group: number;
  block: 's' | 'p' | 'd';
}

const ELEMENTS_36: ElementInfo36[] = [
  { Z: 1, sym: 'H', name: 'هیدروژن', period: 1, group: 1, block: 's' },
  { Z: 2, sym: 'He', name: 'هلیم', period: 1, group: 18, block: 's' },
  { Z: 3, sym: 'Li', name: 'لیتیم', period: 2, group: 1, block: 's' },
  { Z: 4, sym: 'Be', name: 'بریلیم', period: 2, group: 2, block: 's' },
  { Z: 5, sym: 'B', name: 'بور', period: 2, group: 13, block: 'p' },
  { Z: 6, sym: 'C', name: 'کربن', period: 2, group: 14, block: 'p' },
  { Z: 7, sym: 'N', name: 'نیتروژن', period: 2, group: 15, block: 'p' },
  { Z: 8, sym: 'O', name: 'اکسیژن', period: 2, group: 16, block: 'p' },
  { Z: 9, sym: 'F', name: 'فلوئور', period: 2, group: 17, block: 'p' },
  { Z: 10, sym: 'Ne', name: 'نئون', period: 2, group: 18, block: 'p' },
  { Z: 11, sym: 'Na', name: 'سدیم', period: 3, group: 1, block: 's' },
  { Z: 12, sym: 'Mg', name: 'منیزیم', period: 3, group: 2, block: 's' },
  { Z: 13, sym: 'Al', name: 'آلومینیم', period: 3, group: 13, block: 'p' },
  { Z: 14, sym: 'Si', name: 'سیلیسیم', period: 3, group: 14, block: 'p' },
  { Z: 15, sym: 'P', name: 'فسفر', period: 3, group: 15, block: 'p' },
  { Z: 16, sym: 'S', name: 'گوگرد', period: 3, group: 16, block: 'p' },
  { Z: 17, sym: 'Cl', name: 'کلر', period: 3, group: 17, block: 'p' },
  { Z: 18, sym: 'Ar', name: 'آرگون', period: 3, group: 18, block: 'p' },
  { Z: 19, sym: 'K', name: 'پتاسیم', period: 4, group: 1, block: 's' },
  { Z: 20, sym: 'Ca', name: 'کلسیم', period: 4, group: 2, block: 's' },
  { Z: 21, sym: 'Sc', name: 'اسکاندیم', period: 4, group: 3, block: 'd' },
  { Z: 22, sym: 'Ti', name: 'تیتانیم', period: 4, group: 4, block: 'd' },
  { Z: 23, sym: 'V', name: 'وانادیم', period: 4, group: 5, block: 'd' },
  { Z: 24, sym: 'Cr', name: 'کروم (استثنا!)', period: 4, group: 6, block: 'd' },
  { Z: 25, sym: 'Mn', name: 'منگنز', period: 4, group: 7, block: 'd' },
  { Z: 26, sym: 'Fe', name: 'آهن', period: 4, group: 8, block: 'd' },
  { Z: 27, sym: 'Co', name: 'کبالت', period: 4, group: 9, block: 'd' },
  { Z: 28, sym: 'Ni', name: 'نیکل', period: 4, group: 10, block: 'd' },
  { Z: 29, sym: 'Cu', name: 'مس (استثنا!)', period: 4, group: 11, block: 'd' },
  { Z: 30, sym: 'Zn', name: 'روی', period: 4, group: 12, block: 'd' },
  { Z: 31, sym: 'Ga', name: 'گالیم', period: 4, group: 13, block: 'p' },
  { Z: 32, sym: 'Ge', name: 'ژرمانیم', period: 4, group: 14, block: 'p' },
  { Z: 33, sym: 'As', name: 'آرسنیک', period: 4, group: 15, block: 'p' },
  { Z: 34, sym: 'Se', name: 'سلنیم', period: 4, group: 16, block: 'p' },
  { Z: 35, sym: 'Br', name: 'برم', period: 4, group: 17, block: 'p' },
  { Z: 36, sym: 'Kr', name: 'کریپتون', period: 4, group: 18, block: 'p' },
];

const AUFBAU_SUBSHELLS = [
  { id: '1s', n: 1, l: 0, cap: 2, color: '#06b6d4' },
  { id: '2s', n: 2, l: 0, cap: 2, color: '#06b6d4' },
  { id: '2p', n: 2, l: 1, cap: 6, color: '#8b5cf6' },
  { id: '3s', n: 3, l: 0, cap: 2, color: '#06b6d4' },
  { id: '3p', n: 3, l: 1, cap: 6, color: '#8b5cf6' },
  { id: '4s', n: 4, l: 0, cap: 2, color: '#06b6d4' },
  { id: '3d', n: 3, l: 2, cap: 10, color: '#f59e0b' },
  { id: '4p', n: 4, l: 1, cap: 6, color: '#8b5cf6' },
];

function getSubshellCounts(Z: number): Record<string, number> {
  const counts: Record<string, number> = {};
  let rem = Z;
  for (const sub of AUFBAU_SUBSHELLS) {
    const fill = Math.min(rem, sub.cap);
    counts[sub.id] = fill;
    rem -= fill;
  }
  // Exceptions in Chem10 textbook: Cr (24) & Cu (29)
  if (Z === 24) {
    counts['4s'] = 1;
    counts['3d'] = 5;
  } else if (Z === 29) {
    counts['4s'] = 1;
    counts['3d'] = 10;
  }
  return counts;
}

export const Lab1_5: React.FC = () => {
  const [Z, setZ] = useState(24);

  const el = ELEMENTS_36[Z - 1];
  const counts = getSubshellCounts(Z);
  const isException = Z === 24 || Z === 29;

  // Shell order for writing (3d before 4s!)
  const writeOrder = ['1s', '2s', '2p', '3s', '3p', '3d', '4s', '4p'];
  const fullConfigTex = writeOrder
    .filter((id) => counts[id] > 0)
    .map((id) => `${id}^{${counts[id]}}`)
    .join('\\,');

  // Compressed noble gas configuration
  let compressedTex = fullConfigTex;
  if (Z > 18) {
    const rest = ['3d', '4s', '4p']
      .filter((id) => counts[id] > 0)
      .map((id) => `${id}^{${counts[id]}}`)
      .join('\\,');
    compressedTex = `[\\text{Ar}]\\,${rest}`;
  } else if (Z > 10) {
    const rest = ['3s', '3p']
      .filter((id) => counts[id] > 0)
      .map((id) => `${id}^{${counts[id]}}`)
      .join('\\,');
    compressedTex = `[\\text{Ne}]\\,${rest}`;
  } else if (Z > 2) {
    const rest = ['2s', '2p']
      .filter((id) => counts[id] > 0)
      .map((id) => `${id}^{${counts[id]}}`)
      .join('\\,');
    compressedTex = `[\\text{He}]\\,${rest}`;
  }

  const sCount = counts['1s'] + counts['2s'] + counts['3s'] + counts['4s'];
  const pCount = counts['2p'] + counts['3p'] + counts['4p'];
  const dCount = counts['3d'];

  // Valence electrons according to Chem10 textbook (p.33): d-block includes 3d + 4s; main group includes outermost shell
  const valenceCount =
    el.block === 'd'
      ? counts['3d'] + counts['4s']
      : el.period === 1
      ? counts['1s']
      : el.period === 2
      ? counts['2s'] + counts['2p']
      : el.period === 3
      ? counts['3s'] + counts['3p']
      : counts['4s'] + counts['4p'];

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-black text-sm" dir="ltr">
                Z = {Z} ({el.sym})
              </span>
              <span className="text-sm font-extrabold text-slate-800 dark:text-white">{el.name}</span>
            </div>
            {isException && (
              <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-700">
                استثنای قاعده آفبا (4s¹)
              </span>
            )}
          </div>

          <svg viewBox="0 0 460 235" className="w-full h-auto max-h-[255px]">
            <text x="230" y="18" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-500 dark:fill-slate-400">
              ترتیب پر شدن زیرلایه‌ها طبق قاعده آفبا (افزایش n + l از پایین به بالا)
            </text>

            {AUFBAU_SUBSHELLS.map((sub, idx) => {
              const y = 198 - idx * 23;
              const filled = counts[sub.id];
              const barW = 240;
              const slotW = barW / sub.cap;
              return (
                <g key={sub.id}>
                  {/* Subshell name + n+l */}
                  <text x="38" y={y + 13} textAnchor="end" fontSize="12" fontWeight="900" fill={sub.color}>
                    {sub.id}
                  </text>
                  <rect x="46" y={y + 1} width="46" height="16" rx="4" className="fill-slate-100 dark:fill-slate-800" />
                  <text x="69" y={y + 13} textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-slate-500 dark:fill-slate-400">
                    n+l={sub.n + sub.l}
                  </text>

                  {/* Electron slots */}
                  {Array.from({ length: sub.cap }, (_, sIdx) => {
                    const isFilled = sIdx < filled;
                    return (
                      <rect
                        key={sIdx}
                        x={104 + sIdx * slotW}
                        y={y + 1}
                        width={slotW - 2.5}
                        height="16"
                        rx="3.5"
                        fill={isFilled ? sub.color : 'transparent'}
                        stroke={sub.color}
                        strokeWidth="1.2"
                        opacity={isFilled ? 0.92 : 0.3}
                      />
                    );
                  })}

                  {/* Fill count */}
                  <text x="358" y={y + 13} fontSize="11" fontWeight="800" className="fill-slate-700 dark:fill-slate-200">
                    {filled} / {sub.cap}
                  </text>
                  {filled === sub.cap && (
                    <text x="415" y={y + 13} fontSize="10" fontWeight="800" fill="#10b981">
                      پر ✓
                    </text>
                  )}
                  {filled > 0 && filled === sub.cap / 2 && (
                    <text x="415" y={y + 13} fontSize="10" fontWeight="800" fill="#f59e0b">
                      نیمه‌پر
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <SliderControl
            label="عدد اتمی عنصر (تا کریپتون ۳۶)"
            symbol="Z"
            value={Z}
            min={1}
            max={36}
            step={1}
            accentClass="text-cyan-600"
            onChange={setZ}
          />
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
            انتخاب عنصرهای پرتکرار و استثناها:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { z: 6, t: '₆C' },
              { z: 11, t: '₁₁Na' },
              { z: 17, t: '₁₇Cl' },
              { z: 20, t: '₂₀Ca' },
              { z: 24, t: '₂₄Cr ★' },
              { z: 26, t: '₂₆Fe' },
              { z: 29, t: '₂₉Cu ★' },
              { z: 35, t: '₃₅Br' },
              { z: 36, t: '₃₆Kr' },
            ].map((item) => (
              <button
                key={item.z}
                type="button"
                onClick={() => setZ(item.z)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer border ${
                  Z === item.z
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                {item.t}
              </button>
            ))}
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3 text-xs space-y-1 text-slate-700 dark:text-slate-300">
            <div className="font-bold">شمار الکترون‌ها برحسب عدد کوانتومی فرعی (l):</div>
            <div className="flex gap-3 pt-1 font-mono font-bold" dir="ltr">
              <span className="text-cyan-600 dark:text-cyan-400">l=0 (s): {sCount}</span>
              <span className="text-violet-600 dark:text-violet-400">l=1 (p): {pCount}</span>
              <span className="text-amber-600 dark:text-amber-400">l=2 (d): {dCount}</span>
            </div>
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="آرایش الکترونی گسترده و فشرده (گاز نجیب)"
          formulaTex={`_{${Z}}\\text{${el.sym}} : ${fullConfigTex}`}
          substitutedTex={`\\text{فشرده:} \\quad _{${Z}}\\text{${el.sym}} : ${compressedTex}`}
          symbols={[
            { symbol: 'n', meaning: 'عدد کوانتومی اصلی (شماره دوره = بزرگ‌ترین $n$)', unit: '1..4' },
            { symbol: 'l', meaning: 'عدد کوانتومی فرعی ($s=0, p=1, d=2$)', unit: '0..2' },
            { symbol: '4l+2', meaning: 'گنجایش زیرلایه ($s:2,\\; p:6,\\; d:10$)', unit: 'الکترون' },
          ]}
          insight={
            isException
              ? `اتم ${el.name} از قاعده آفبا پیروی نمی‌کند! برای پایداری بیشتر زیرلایه $3d$ (نیمه‌پر $3d^5$ یا پر $3d^{10}$)، تنها یک الکترون در زیرلایه بیرونی $4s^1$ قرار می‌گیرد.`
              : `زیرلایه $4s$ ($n+l=4$) زودتر از $3d$ ($n+l=5$) پر می‌شود، ولی هنگام نوشتن آرایش و جدا شدن الکترون، $3d$ در لایه سوم و $4s$ در لایه چهارم (بیرونی‌تر) جای دارند.`
          }
        />
      }
      metrics={
        <>
          <MetricCard label="شماره دوره" value={`${el.period}`} sublabel={`بزرگ‌ترین $n = ${el.period}$`} color="cyan" />
          <MetricCard label="شماره گروه" value={`${el.group}`} sublabel={`دسته $${el.block}$`} color="indigo" />
          <MetricCard label="الکترون‌های ظرفیت" value={`${valenceCount}`} sublabel={el.block === 'd' ? 'شامل $3d + 4s$' : 'لایه بیرونی'} color="amber" />
          <MetricCard label="دسته در جدول" value={el.block.toUpperCase()} sublabel={el.group === 18 ? 'گاز نجیب پایدار' : 'واکنش‌پذیر'} color="violet" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 1-6: Ionic Bond & Lewis Electron-Dot Transfer Builder
   ========================================================= */
const METALS = [
  { sym: 'Li', name: 'لیتیم', charge: 1, val: 1 },
  { sym: 'Na', name: 'سدیم', charge: 1, val: 1 },
  { sym: 'K', name: 'پتاسیم', charge: 1, val: 1 },
  { sym: 'Mg', name: 'منیزیم', charge: 2, val: 2 },
  { sym: 'Ca', name: 'کلسیم', charge: 2, val: 2 },
  { sym: 'Al', name: 'آلومینیم', charge: 3, val: 3 },
];

const NONMETALS = [
  { sym: 'F', anionName: 'فلوئورید', charge: 1, val: 7 },
  { sym: 'Cl', anionName: 'کلرید', charge: 1, val: 7 },
  { sym: 'Br', anionName: 'برمید', charge: 1, val: 7 },
  { sym: 'O', anionName: 'اکسید', charge: 2, val: 6 },
  { sym: 'S', anionName: 'سولفید', charge: 2, val: 6 },
  { sym: 'N', anionName: 'نیترید', charge: 3, val: 5 },
  { sym: 'P', anionName: 'فسفید', charge: 3, val: 5 },
];

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

const DOT_OFFSETS = [
  [18, -4], [18, 4], // right
  [-4, 18], [4, 18], // bottom
  [-18, -4], [-18, 4], // left
  [-4, -18], [4, -18], // top
];

export const Lab1_6: React.FC = () => {
  const [metalSym, setMetalSym] = useState('Al');
  const [nonSym, setNonSym] = useState('O');
  const [bonded, setBonded] = useState(true);

  const m = METALS.find((x) => x.sym === metalSym) || METALS[0];
  const nm = NONMETALS.find((x) => x.sym === nonSym) || NONMETALS[0];

  const g = gcd(m.charge, nm.charge);
  const a = nm.charge / g; // metal count
  const b = m.charge / g; // nonmetal count
  const transferredE = a * m.charge;

  const formulaTex = `\\text{${m.sym}}${a > 1 ? `_${a}` : ''}\\text{${nm.sym}}${b > 1 ? `_${b}` : ''}`;
  const compoundName = `${m.name} ${nm.anionName}`;

  const renderLewisDots = (cx: number, cy: number, count: number, color: string) => {
    // Follow textbook Lewis placement: 1 per side first, then pair
    const order = [0, 2, 4, 6, 1, 3, 5, 7];
    return order.slice(0, count).map((posIdx, i) => (
      <circle
        key={i}
        cx={cx + DOT_OFFSETS[posIdx][0]}
        cy={cy + DOT_OFFSETS[posIdx][1]}
        r="2.8"
        fill={color}
      />
    ));
  };

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-sm font-black text-slate-800 dark:text-white">{compoundName}</span>
            <button
              type="button"
              onClick={() => setBonded((v) => !v)}
              className="px-3 py-1 rounded-lg text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer transition-colors"
            >
              {bonded ? 'نمایش اتم‌های خنثی پیش از واکنش' : 'انجام دادوستد الکترون (تشکیل پیوند یونی)'}
            </button>
          </div>

          <svg viewBox="0 0 450 220" className="w-full h-auto max-h-[245px]">
            {/* Left group: Metals */}
            {Array.from({ length: a }, (_, idx) => {
              const cy = a === 1 ? 110 : a === 2 ? 68 + idx * 84 : 46 + idx * 64;
              return (
                <g key={`m-${idx}`}>
                  <circle
                    cx="112"
                    cy={cy}
                    r="23"
                    fill={bonded ? '#dbeafe' : '#f1f5f9'}
                    stroke="#0284c7"
                    strokeWidth="2"
                  />
                  <text x="112" y={cy + 5} textAnchor="middle" fontSize="14" fontWeight="900" fill="#0369a1">
                    {m.sym}
                  </text>
                  {!bonded ? (
                    renderLewisDots(112, cy, m.val, '#ef4444')
                  ) : (
                    <text x="139" y={cy - 14} fontSize="12" fontWeight="900" fill="#0284c7">
                      {m.charge > 1 ? `${m.charge}+` : '+'}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Transfer arrows in center */}
            <g>
              <line x1="168" y1="110" x2="274" y2="110" stroke="#f59e0b" strokeWidth="3" strokeDasharray={bonded ? '' : '6 4'} />
              <polygon points="282,110 270,103 270,117" fill="#f59e0b" />
              <rect x="176" y="76" width="96" height="24" rx="8" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.5" />
              <text x="224" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#b45309">
                انتقال {transferredE} e⁻
              </text>
              <text x="224" y="136" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                {bonded ? 'جاذبه الکتروستاتیکی (یونی)' : 'پیش از دادوستد'}
              </text>
            </g>

            {/* Right group: Nonmetals */}
            {Array.from({ length: b }, (_, idx) => {
              const cy = b === 1 ? 110 : b === 2 ? 68 + idx * 84 : 46 + idx * 64;
              return (
                <g key={`nm-${idx}`}>
                  <circle
                    cx="336"
                    cy={cy}
                    r="23"
                    fill={bonded ? '#ede9fe' : '#f1f5f9'}
                    stroke="#7c3aed"
                    strokeWidth="2"
                  />
                  <text x="336" y={cy + 5} textAnchor="middle" fontSize="14" fontWeight="900" fill="#5b21b6">
                    {nm.sym}
                  </text>
                  {!bonded ? (
                    renderLewisDots(336, cy, nm.val, '#7c3aed')
                  ) : (
                    <>
                      {renderLewisDots(336, cy, 8, '#7c3aed')}
                      <text x="366" y={cy - 14} fontSize="12" fontWeight="900" fill="#dc2626">
                        {nm.charge > 1 ? `${nm.charge}-` : '-'}
                      </text>
                    </>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400">۱. انتخاب فلز (تشکیل‌دهنده کاتیون):</div>
            <div className="grid grid-cols-3 gap-1.5">
              {METALS.map((x) => (
                <button
                  key={x.sym}
                  type="button"
                  onClick={() => setMetalSym(x.sym)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                    metalSym === x.sym
                      ? 'bg-cyan-600 text-white border-cyan-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {x.name} ({x.sym}{x.charge > 1 ? `${x.charge}+` : '+'})
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400">۲. انتخاب نافلز (تشکیل‌دهنده آنیون):</div>
            <div className="grid grid-cols-3 gap-1.5">
              {NONMETALS.map((x) => (
                <button
                  key={x.sym}
                  type="button"
                  onClick={() => setNonSym(x.sym)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                    nonSym === x.sym
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {x.anionName} ({x.sym}{x.charge > 1 ? `${x.charge}-` : '-'})
                </button>
              ))}
            </div>
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="موازنه بار الکتریکی و فرمول شیمیایی ترکیب یونی"
          formulaTex="a\,(+m) + b\,(-n) = 0 \quad \Longrightarrow \quad \text{M}_a\text{X}_b"
          substitutedTex={`${a}\\,(+${m.charge}) + ${b}\\,(-${nm.charge}) = 0 \\;\\Longrightarrow\\; ${formulaTex} \\;(\\text{${compoundName}})`}
          symbols={[
            { symbol: 'a', meaning: 'شمار کاتیون‌ها در یک واحد فرمولی', unit: 'عدد' },
            { symbol: 'b', meaning: 'شمار آنیون‌ها در یک واحد فرمولی', unit: 'عدد' },
            { symbol: '+m, -n', meaning: 'بار الکتریکی کاتیون فلزی و آنیون نافلزی', unit: 'بار نسبی' },
          ]}
          insight={`برای ساخت هر واحد فرمولی $${formulaTex}$، دقیقاً **${transferredE} الکترون** از ${a} اتم ${m.name} به ${b} اتم نافلز منتقل می‌شود تا هر دو به آرایش گاز نجیب برسند!`}
        />
      }
      metrics={
        <>
          <MetricCard label="فرمول ترکیب" value={`${m.sym}${a > 1 ? a : ''}${nm.sym}${b > 1 ? b : ''}`} sublabel={compoundName} color="indigo" />
          <MetricCard label="الکترون مبادله‌شده" value={`${transferredE}`} unit="e⁻ / واحد" color="amber" />
          <MetricCard label="مجموع یون‌ها در واحد" value={`${a + b}`} sublabel={`${a} کاتیون + ${b} آنیون`} color="cyan" />
          <MetricCard label="بار خالص ترکیب" value="0" sublabel="از نظر الکتریکی خنثی" color="emerald" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 1-7: Covalent Bonding & Textbook Lewis Structures
   ========================================================= */
interface LewisMol {
  id: string;
  name: string;
  formulaTex: string;
  valence: number;
  bondingPairs: number;
  lonePairs: number;
  centralLonePairs: number;
  atoms: { sym: string; x: number; y: number; loneAngles: number[]; isH?: boolean }[];
  bonds: { from: number; to: number; order: 1 | 2 | 3 }[];
  note: string;
}

const LEWIS_MOLECULES: LewisMol[] = [
  {
    id: 'H2O',
    name: 'آب',
    formulaTex: '\\text{H}_2\\text{O}',
    valence: 8,
    bondingPairs: 2,
    lonePairs: 2,
    centralLonePairs: 2,
    atoms: [
      { sym: 'O', x: 225, y: 105, loneAngles: [-125, -55] },
      { sym: 'H', x: 150, y: 148, loneAngles: [], isH: true },
      { sym: 'H', x: 300, y: 148, loneAngles: [], isH: true },
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 0, to: 2, order: 1 },
    ],
    note: 'اکسیژن مرکزی ۲ جفت پیوندی و ۲ جفت ناپیوندی دارد (ساختار خمیده Vشکل).',
  },
  {
    id: 'CO2',
    name: 'کربن دی‌اکسید',
    formulaTex: '\\text{CO}_2',
    valence: 16,
    bondingPairs: 4,
    lonePairs: 4,
    centralLonePairs: 0,
    atoms: [
      { sym: 'C', x: 225, y: 110, loneAngles: [] },
      { sym: 'O', x: 118, y: 110, loneAngles: [135, -135] },
      { sym: 'O', x: 332, y: 110, loneAngles: [45, -45] },
    ],
    bonds: [
      { from: 0, to: 1, order: 2 },
      { from: 0, to: 2, order: 2 },
    ],
    note: 'دو پیوند دوگانه بر پیوند سه‌گانه+یگانه مقدم است؛ کربن مرکزی ۰ جفت ناپیوندی دارد.',
  },
  {
    id: 'CH4',
    name: 'متان',
    formulaTex: '\\text{CH}_4',
    valence: 8,
    bondingPairs: 4,
    lonePairs: 0,
    centralLonePairs: 0,
    atoms: [
      { sym: 'C', x: 225, y: 112, loneAngles: [] },
      { sym: 'H', x: 225, y: 38, loneAngles: [], isH: true },
      { sym: 'H', x: 225, y: 186, loneAngles: [], isH: true },
      { sym: 'H', x: 145, y: 112, loneAngles: [], isH: true },
      { sym: 'H', x: 305, y: 112, loneAngles: [], isH: true },
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 0, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 },
      { from: 0, to: 4, order: 1 },
    ],
    note: 'تمام ۸ الکترون ظرفیت در پیوندهای یگانه مصرف شده‌اند (۰ جفت ناپیوندی).',
  },
  {
    id: 'NH3',
    name: 'آمونیاک',
    formulaTex: '\\text{NH}_3',
    valence: 8,
    bondingPairs: 3,
    lonePairs: 1,
    centralLonePairs: 1,
    atoms: [
      { sym: 'N', x: 225, y: 98, loneAngles: [-90] },
      { sym: 'H', x: 148, y: 148, loneAngles: [], isH: true },
      { sym: 'H', x: 225, y: 175, loneAngles: [], isH: true },
      { sym: 'H', x: 302, y: 148, loneAngles: [], isH: true },
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 0, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 },
    ],
    note: 'نیتروژن ۳ پیوند یگانه با هیدروژن و ۱ جفت الکترون ناپیوندی دارد.',
  },
  {
    id: 'HCN',
    name: 'هیدروژن سیانید',
    formulaTex: '\\text{HCN}',
    valence: 10,
    bondingPairs: 4,
    lonePairs: 1,
    centralLonePairs: 0,
    atoms: [
      { sym: 'C', x: 220, y: 110, loneAngles: [] },
      { sym: 'H', x: 120, y: 110, loneAngles: [], isH: true },
      { sym: 'N', x: 325, y: 110, loneAngles: [0] },
    ],
    bonds: [
      { from: 0, to: 1, order: 1 },
      { from: 0, to: 2, order: 3 },
    ],
    note: 'کربن با هیدروژن پیوند یگانه و با نیتروژن پیوند سه‌گانه می‌سازد؛ ۱ جفت ناپیوندی روی نیتروژن.',
  },
  {
    id: 'O3',
    name: 'اوزون',
    formulaTex: '\\text{O}_3',
    valence: 18,
    bondingPairs: 3,
    lonePairs: 6,
    centralLonePairs: 1,
    atoms: [
      { sym: 'O', x: 225, y: 88, loneAngles: [-90] },
      { sym: 'O', x: 132, y: 142, loneAngles: [150, -135] },
      { sym: 'O', x: 318, y: 142, loneAngles: [30, -45, 95] },
    ],
    bonds: [
      { from: 0, to: 1, order: 2 },
      { from: 0, to: 2, order: 1 },
    ],
    note: 'مشابه $\\text{SO}_2$: یک پیوند دوگانه + یک پیوند یگانه، ۶ جفت ناپیوندی کل (۱ جفت روی اتم مرکزی).',
  },
  {
    id: 'SO3',
    name: 'گوگرد تری‌اکسید',
    formulaTex: '\\text{SO}_3',
    valence: 24,
    bondingPairs: 4,
    lonePairs: 8,
    centralLonePairs: 0,
    atoms: [
      { sym: 'S', x: 225, y: 115, loneAngles: [] },
      { sym: 'O', x: 225, y: 40, loneAngles: [-130, -50] },
      { sym: 'O', x: 142, y: 162, loneAngles: [160, 100, -140] },
      { sym: 'O', x: 308, y: 162, loneAngles: [20, 80, -40] },
    ],
    bonds: [
      { from: 0, to: 1, order: 2 },
      { from: 0, to: 2, order: 1 },
      { from: 0, to: 3, order: 1 },
    ],
    note: 'در سطح شیمی دهم با رعایت قاعده هشت‌تایی: ۱ پیوند دوگانه، ۲ پیوند یگانه، ۸ جفت ناپیوندی و ۰ جفت روی گوگرد.',
  },
  {
    id: 'N2',
    name: 'گاز نیتروژن',
    formulaTex: '\\text{N}_2',
    valence: 10,
    bondingPairs: 3,
    lonePairs: 2,
    centralLonePairs: 1,
    atoms: [
      { sym: 'N', x: 170, y: 110, loneAngles: [180] },
      { sym: 'N', x: 280, y: 110, loneAngles: [0] },
    ],
    bonds: [{ from: 0, to: 1, order: 3 }],
    note: 'پیوند سه‌گانه بسیار قوی دلیل اصلی واکنش‌ناپذیری گاز نیتروژن در دمای اتاق است.',
  },
  {
    id: 'NOCl',
    name: 'نیتروزیل کلرید',
    formulaTex: '\\text{NOCl}',
    valence: 18,
    bondingPairs: 3,
    lonePairs: 6,
    centralLonePairs: 1,
    atoms: [
      { sym: 'N', x: 225, y: 112, loneAngles: [-90] },
      { sym: 'O', x: 122, y: 112, loneAngles: [135, -135] },
      { sym: 'Cl', x: 328, y: 112, loneAngles: [0, 75, -75] },
    ],
    bonds: [
      { from: 0, to: 1, order: 2 },
      { from: 0, to: 2, order: 1 },
    ],
    note: 'تمرین صفحه ۸۲ کتاب: کلر کناری فقط یک پیوند می‌دهد و نیتروژن با اکسیژن پیوند دوگانه می‌سازد.',
  },
];

export const Lab1_7: React.FC = () => {
  const [molId, setMolId] = useState('CO2');
  const [showOctet, setShowOctet] = useState(true);

  const mol = LEWIS_MOLECULES.find((m) => m.id === molId) || LEWIS_MOLECULES[0];

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-sm font-black text-slate-800 dark:text-white flex items-center gap-2">
              <span>{mol.name}</span>
              <MathTex tex={mol.formulaTex} />
            </span>
            <button
              type="button"
              onClick={() => setShowOctet((v) => !v)}
              className="px-3 py-1 rounded-lg text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-indigo-600 dark:text-indigo-300 cursor-pointer"
            >
              {showOctet ? 'مخفی‌کردن حلقه‌های هشت‌تایی' : 'نمایش حلقه‌های هشت‌تایی'}
            </button>
          </div>

          <svg viewBox="0 0 450 225" className="w-full h-auto max-h-[245px]">
            {/* Octet dashed rings */}
            {showOctet &&
              mol.atoms.map((at, idx) => (
                <circle
                  key={`oct-${idx}`}
                  cx={at.x}
                  cy={at.y}
                  r={at.isH ? 28 : 42}
                  fill="none"
                  stroke={at.isH ? '#10b981' : '#06b6d4'}
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                  opacity="0.55"
                />
              ))}

            {/* Covalent bonds (1, 2, or 3 parallel lines) */}
            {mol.bonds.map((b, bIdx) => {
              const a1 = mol.atoms[b.from];
              const a2 = mol.atoms[b.to];
              const dx = a2.x - a1.x;
              const dy = a2.y - a1.y;
              const len = Math.hypot(dx, dy) || 1;
              const nx = -dy / len;
              const ny = dx / len;
              const offsets = b.order === 1 ? [0] : b.order === 2 ? [-4.5, 4.5] : [-7, 0, 7];
              return (
                <g key={`b-${bIdx}`}>
                  {offsets.map((off, oIdx) => (
                    <line
                      key={oIdx}
                      x1={a1.x + nx * off}
                      y1={a1.y + ny * off}
                      x2={a2.x + nx * off}
                      y2={a2.y + ny * off}
                      stroke="#4f46e5"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                  ))}
                </g>
              );
            })}

            {/* Atoms + lone pairs */}
            {mol.atoms.map((at, idx) => (
              <g key={`a-${idx}`}>
                <circle
                  cx={at.x}
                  cy={at.y}
                  r={at.isH ? 16 : 20}
                  className="fill-white dark:fill-slate-800"
                  stroke={idx === 0 ? '#0284c7' : '#64748b'}
                  strokeWidth="2.2"
                />
                <text
                  x={at.x}
                  y={at.y + 5}
                  textAnchor="middle"
                  fontSize={at.isH ? 13 : 15}
                  fontWeight="900"
                  className="fill-slate-900 dark:fill-white"
                >
                  {at.sym}
                </text>

                {/* Lone electron pairs */}
                {at.loneAngles.map((deg, lIdx) => {
                  const rad = (deg * Math.PI) / 180;
                  const r = 29;
                  const bx = at.x + Math.cos(rad) * r;
                  const by = at.y + Math.sin(rad) * r;
                  const tx = -Math.sin(rad) * 4.2;
                  const ty = Math.cos(rad) * 4.2;
                  return (
                    <g key={lIdx}>
                      <circle cx={bx + tx} cy={by + ty} r="3.1" fill="#f59e0b" />
                      <circle cx={bx - tx} cy={by - ty} r="3.1" fill="#f59e0b" />
                    </g>
                  );
                })}
              </g>
            ))}

            {/* Legend */}
            <g transform="translate(88, 212)">
              <line x1="0" y1="-4" x2="22" y2="-4" stroke="#4f46e5" strokeWidth="3.2" />
              <text x="28" y="0" fontSize="10.5" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">
                جفت پیوندی ({mol.bondingPairs})
              </text>
              <circle cx="155" cy="-4" r="3.2" fill="#f59e0b" />
              <circle cx="163" cy="-4" r="3.2" fill="#f59e0b" />
              <text x="172" y="0" fontSize="10.5" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">
                جفت ناپیوندی ({mol.lonePairs})
              </text>
            </g>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-3">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
            مولکول‌های کلیدی کتاب شیمی دهم را انتخاب کنید:
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {LEWIS_MOLECULES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMolId(m.id)}
                className={`py-2 px-2 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
                  molId === m.id
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                <div dir="ltr">{m.id}</div>
                <div className="text-[10px] opacity-80 mt-0.5">{m.name}</div>
              </button>
            ))}
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="شمارش الکترون‌های ظرفیت، جفت پیوندی و ناپیوندی"
          formulaTex="V_{\text{کل}} = 2\,(\text{جفت پیوندی}) + 2\,(\text{جفت ناپیوندی})"
          substitutedTex={`${mol.formulaTex} \\;:\\; V_{\\text{کل}} = ${mol.valence} = 2(${mol.bondingPairs}) + 2(${mol.lonePairs})`}
          symbols={[
            { symbol: 'V_{\\text{کل}}', meaning: 'مجموع الکترون‌های ظرفیت همه اتم‌های مولکول', unit: 'الکترون' },
            { symbol: '\\text{جفت پیوندی}', meaning: 'تعداد خطوط پیوند اشتراکی در کل مولکول', unit: 'جفت' },
            { symbol: '\\text{جفت ناپیوندی}', meaning: 'تعداد جفت نقطه‌های آزاد (نارنجی)', unit: 'جفت' },
          ]}
          insight={mol.note}
        />
      }
      metrics={
        <>
          <MetricCard label="الکترون ظرفیت کل" value={`${mol.valence}`} unit="e⁻" color="indigo" />
          <MetricCard label="جفت پیوندی" value={`${mol.bondingPairs}`} sublabel={`${mol.bondingPairs * 2} الکترون پیوندی`} color="cyan" />
          <MetricCard label="جفت ناپیوندی کل" value={`${mol.lonePairs}`} sublabel={`${mol.lonePairs * 2} الکترون ناپیوندی`} color="amber" />
          <MetricCard label="ناپیوندی روی مرکزی" value={`${mol.centralLonePairs}`} unit="جفت" color="violet" />
        </>
      }
    />
  );
};
