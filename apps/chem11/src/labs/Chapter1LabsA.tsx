import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
} from '../components/LabUI';

/* =========================================================
   LAB 1-1: Periodic Trends & Atomic Radius Visualizer
   ========================================================= */
interface ElementTrend {
  symbol: string;
  nameFa: string;
  z: number;
  shells: number;
  radiusPm: number;
  category: 'فلز' | 'شبه‌فلز' | 'نافلز';
  valence: string;
  reactivityNote: string;
  color: string;
}

const PERIOD3: ElementTrend[] = [
  { symbol: 'Na', nameFa: 'سدیم', z: 11, shells: 3, radiusPm: 186, category: 'فلز', valence: '3s^1', reactivityNote: 'بیشترین خصلت فلزی در دوره سوم؛ واکنش شدید با آب و کلر', color: '#06b6d4' },
  { symbol: 'Mg', nameFa: 'منیزیم', z: 12, shells: 3, radiusPm: 160, category: 'فلز', valence: '3s^2', reactivityNote: 'فلز قلیایی خاکی؛ شعاع و واکنش‌پذیری کمتر از سدیم', color: '#0ea5e9' },
  { symbol: 'Al', nameFa: 'آلومینیم', z: 13, shells: 3, radiusPm: 143, category: 'فلز', valence: '3s^2 3p^1', reactivityNote: 'فلز سبک گروه ۱۳؛ کاتیون پایدار Al³⁺', color: '#3b82f6' },
  { symbol: 'Si', nameFa: 'سیلیسیم', z: 14, shells: 3, radiusPm: 118, category: 'شبه‌فلز', valence: '3s^2 3p^2', reactivityNote: 'شبه‌فلز (خواص فیزیکی شبیه فلز، شیمیایی شبیه نافلز)', color: '#8b5cf6' },
  { symbol: 'P', nameFa: 'فسفر', z: 15, shells: 3, radiusPm: 110, category: 'نافلز', valence: '3s^2 3p^3', reactivityNote: 'نافلز گروه ۱۵؛ تمایل به اشتراک یا گرفتن الکترون', color: '#f59e0b' },
  { symbol: 'S', nameFa: 'گوگرد', z: 16, shells: 3, radiusPm: 102, category: 'نافلز', valence: '3s^2 3p^4', reactivityNote: 'نافلز زردرنگ؛ خصلت نافلزی بیشتر از فسفر', color: '#eab308' },
  { symbol: 'Cl', nameFa: 'کلر', z: 17, shells: 3, radiusPm: 99, category: 'نافلز', valence: '3s^2 3p^5', reactivityNote: 'کوچک‌ترین شعاع و بیشترین خصلت نافلزی در دوره سوم', color: '#10b981' },
];

const GROUP1: ElementTrend[] = [
  { symbol: 'Li', nameFa: 'لیتیم', z: 3, shells: 2, radiusPm: 152, category: 'فلز', valence: '2s^1', reactivityNote: 'کمترین شعاع در گروه ۱؛ واکنش ملایم‌تر با کلر', color: '#06b6d4' },
  { symbol: 'Na', nameFa: 'سدیم', z: 11, shells: 3, radiusPm: 186, category: 'فلز', valence: '3s^1', reactivityNote: 'واکنش سریع و همراه با نور زرد در گاز کلر', color: '#0284c7' },
  { symbol: 'K', nameFa: 'پتاسیم', z: 19, shells: 4, radiusPm: 231, category: 'فلز', valence: '4s^1', reactivityNote: 'بیشترین شعاع و شدیدترین واکنش با کلر و آب سرد', color: '#2563eb' },
];

const GROUP2: ElementTrend[] = [
  { symbol: 'Mg', nameFa: 'منیزیم', z: 12, shells: 3, radiusPm: 160, category: 'فلز', valence: '3s^2', reactivityNote: 'کوچک‌ترین شعاع در این سه عنصر؛ تشکیل سخت‌تر کاتیون Mg²⁺', color: '#0ea5e9' },
  { symbol: 'Ca', nameFa: 'کلسیم', z: 20, shells: 4, radiusPm: 197, category: 'فلز', valence: '4s^2', reactivityNote: 'شعاع و خصلت فلزی بیشتر از منیزیم', color: '#0284c7' },
  { symbol: 'Sr', nameFa: 'استرانسیم', z: 38, shells: 5, radiusPm: 215, category: 'فلز', valence: '5s^2', reactivityNote: 'بزرگ‌ترین شعاع؛ آسان‌ترین تبدیل به کاتیون Sr²⁺', color: '#1d4ed8' },
];

const GROUP17: ElementTrend[] = [
  { symbol: 'F', nameFa: 'فلوئور', z: 9, shells: 2, radiusPm: 71, category: 'نافلز', valence: '2s^2 2p^5', reactivityNote: 'بیشترین خصلت نافلزی؛ واکنش سریع با H₂ حتی در -200°C', color: '#10b981' },
  { symbol: 'Cl', nameFa: 'کلر', z: 17, shells: 3, radiusPm: 99, category: 'نافلز', valence: '3s^2 3p^5', reactivityNote: 'واکنش آرام با گاز H₂ در دمای اتاق (25°C)', color: '#14b8a6' },
  { symbol: 'Br', nameFa: 'برم', z: 35, shells: 4, radiusPm: 114, category: 'نافلز', valence: '4s^2 4p^5', reactivityNote: 'واکنش با گاز H₂ در دمای 200°C (شعاع بزرگ‌تر ← فعالیت کمتر)', color: '#f97316' },
];

export const Lab1_1: React.FC = () => {
  const [series, setSeries] = useState<'p3' | 'g1' | 'g2' | 'g17'>('p3');
  const [idx, setIdx] = useState(0);

  const list = series === 'p3' ? PERIOD3 : series === 'g1' ? GROUP1 : series === 'g2' ? GROUP2 : GROUP17;
  const safeIdx = Math.min(idx, list.length - 1);
  const el = list[safeIdx];

  const handleSeriesChange = (s: 'p3' | 'g1' | 'g2' | 'g17') => {
    setSeries(s);
    setIdx(0);
  };

  const metallicPct =
    series === 'g17'
      ? Math.round((el.radiusPm / 240) * 35)
      : Math.min(100, Math.round((el.radiusPm / 235) * 100));
  const nonmetallicPct = 100 - metallicPct;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={series}
              onChange={handleSeriesChange}
              options={[
                { value: 'p3', label: 'دوره ۳ (Na←Cl)' },
                { value: 'g1', label: 'گروه ۱ (Li←K)' },
                { value: 'g2', label: 'گروه ۲ (Mg←Sr)' },
                { value: 'g17', label: 'گروه ۱۷ (F←Br)' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 235" className="w-full h-auto max-h-[250px]">
            {/* Trend arrow header */}
            <text x="230" y="18" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
              {series === 'p3'
                ? 'Period 3: Z increases → Shells = 3 (const) → Atomic Radius decreases'
                : 'Group (top → bottom): Shells increase → Atomic Radius increases'}
            </text>

            {/* Proportional circles row */}
            {list.map((item, i) => {
              const cx = list.length === 7 ? 45 + i * 62 : 95 + i * 135;
              const cy = 98;
              const rPx = Math.max(14, (item.radiusPm / 235) * 38);
              const active = i === safeIdx;
              return (
                <g key={item.symbol} onClick={() => setIdx(i)} className="cursor-pointer">
                  {active && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={rPx + 7}
                      fill="none"
                      stroke="#4f46e5"
                      strokeWidth="2.5"
                      strokeDasharray="4 3"
                    />
                  )}
                  {/* Shells rings */}
                  {Array.from({ length: item.shells }, (_, s) => (
                    <circle
                      key={s}
                      cx={cx}
                      cy={cy}
                      r={((s + 1) / item.shells) * rPx}
                      fill={s === item.shells - 1 ? item.color : 'none'}
                      fillOpacity={s === item.shells - 1 ? (active ? 0.25 : 0.14) : 0}
                      stroke={item.color}
                      strokeWidth={s === item.shells - 1 ? (active ? 2.5 : 1.5) : 0.9}
                      strokeOpacity={active ? 0.95 : 0.55}
                    />
                  ))}
                  {/* Nucleus */}
                  <circle cx={cx} cy={cy} r="5.5" fill={item.color} />
                  <text
                    x={cx}
                    y={cy + rPx + 18}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="900"
                    className={active ? 'fill-indigo-700 dark:fill-indigo-300' : 'fill-slate-700 dark:fill-slate-300'}
                  >
                    {item.z}{item.symbol}
                  </text>
                  <text
                    x={cx}
                    y={cy + rPx + 32}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    className="fill-slate-500 dark:fill-slate-400"
                  >
                    {item.radiusPm} pm
                  </text>
                </g>
              );
            })}

            {/* Bond distance bar at bottom */}
            <rect x="35" y="178" width="390" height="44" rx="10" className="fill-white/80 dark:fill-slate-900/90" stroke="#cbd5e1" strokeWidth="1" />
            <text x="52" y="196" fontSize="10.5" fontWeight="800" className="fill-slate-700 dark:fill-slate-200">
              {el.symbol}–{el.symbol} Bond / Interatomic Distance: d = {el.radiusPm * 2} pm
            </text>
            <text x="52" y="213" fontSize="10" fontWeight="700" fill="#0284c7">
              r({el.symbol}) = {el.radiusPm} pm  |  Shells: n = {el.shells}  |  Protons: Z = {el.z}
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
            انتخاب عنصر در {series === 'p3' ? 'دوره سوم' : series === 'g1' ? 'گروه ۱ (فلزهای قلیایی)' : series === 'g2' ? 'گروه ۲ (قلیایی خاکی)' : 'گروه ۱۷ (هالوژن‌ها)'}
          </div>
          <SliderControl
            label="جایگاه عنصر انتخابی"
            symbol="Z"
            value={safeIdx}
            min={0}
            max={list.length - 1}
            step={1}
            displayValue={`${el.nameFa} (${el.symbol}, Z=${el.z})`}
            accentClass="text-cyan-600 dark:text-cyan-400"
            onChange={setIdx}
          />

          <div className="space-y-2 pt-1">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-cyan-700 dark:text-cyan-300">خصلت فلزی (دادن الکترون)</span>
              <span className="text-emerald-700 dark:text-emerald-300">خصلت نافلزی (گرفتن الکترون)</span>
            </div>
            <div className="h-3 rounded-full bg-emerald-500/80 overflow-hidden flex">
              <div
                className="h-full bg-cyan-500 transition-all duration-300"
                style={{ width: `${metallicPct}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] font-mono text-slate-500" dir="ltr">
              <span>Metallic ~{metallicPct}%</span>
              <span>Nonmetallic ~{nonmetallicPct}%</span>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
            <span className="font-extrabold text-indigo-600 dark:text-indigo-400">رفتار شیمیایی {el.nameFa}: </span>
            {el.reactivityNote}
          </div>
        </div>
      }
      metrics={
        <>
          <MetricCard label="شعاع اتمی" value={`${el.radiusPm}`} unit="pm" sublabel={`فاصله دو هسته: ${el.radiusPm * 2} pm`} color="cyan" />
          <MetricCard label="دسته‌بندی عنصر" value={el.category} sublabel={`تعداد لایه الکترونی: ${el.shells}`} color={el.category === 'فلز' ? 'indigo' : el.category === 'شبه‌فلز' ? 'violet' : 'emerald'} />
          <MetricCard label="عدد اتمی (پروتون)" value={`${el.z}`} sublabel="بار مثبت هسته" color="amber" />
          <MetricCard label="آرایش لایه ظرفیت" value={el.valence.replace(/\^/g, '')} sublabel="مبنای واکنش‌پذیری" color="rose" />
        </>
      }
      formula={
        <LiveFormulaCard
          title="فرمول شعاع اتمی و تحلیل روند تناوبی"
          formulaTex="r = \frac{d_{\text{X}-\text{X}}}{2}, \qquad 1\;\text{pm} = 10^{-12}\;\text{m}"
          substitutedTex={`r(\\text{${el.symbol}}) = \\frac{${el.radiusPm * 2}\\;\\text{pm}}{2} = ${el.radiusPm}\\;\\text{pm} \\quad (Z=${el.z},\\; n=${el.shells})`}
          symbols={[
            { symbol: 'r', meaning: 'شعاع اتمی عنصر (معیار اندازه اتم)', unit: 'pm' },
            { symbol: 'd_{\\text{X}-\\text{X}}', meaning: 'فاصله میان هسته دو اتم یکسان مجاور', unit: 'pm' },
            { symbol: 'Z', meaning: 'عدد اتمی (شمار پروتون‌های هسته)', unit: 'عدد' },
            { symbol: 'n', meaning: 'تعداد لایه‌های الکترونی (شماره دوره)', unit: 'لایه' },
          ]}
          insight={
            series === 'p3'
              ? 'در دوره سوم تعداد لایه‌ها ثابت ($n=3$) است اما با افزایش $Z$ از $11$ تا $17$، جاذبه هسته بیشتر شده و شعاع اتمی از $186$ به $99\\;\\text{pm}$ کاهش می‌یابد.'
              : series === 'g17'
              ? 'در گروه ۱۷ از بالا به پایین شعاع اتمی افزایش و توانایی گرفتن الکترون (خصلت نافلزی) کاهش می‌یابد: واکنش‌پذیری با $\\text{H}_2$ به ترتیب $\\text{F}_2 > \\text{Cl}_2 > \\text{Br}_2 > \\text{I}_2$ است.'
              : 'در گروه‌های فلزی (۱ و ۲) از بالا به پایین با افزایش لایه‌های الکترونی، شعاع اتمی بزرگ‌تر شده و اتم آسان‌تر الکترون از دست می‌دهد (خصلت فلزی بیشتر می‌شود).'
          }
        />
      }
    />
  );
};

/* =========================================================
   LAB 1-2: d-Block Electron & Cation Configurator (Sc..Zn)
   ========================================================= */
interface DBlockElement {
  z: number;
  symbol: string;
  nameFa: string;
  d0: number;
  s0: number;
  isAnomaly?: boolean;
  commonIons: { charge: number; colorHex: string; colorFa: string; note: string }[];
}

const D_BLOCK: DBlockElement[] = [
  { z: 21, symbol: 'Sc', nameFa: 'اسکاندیم', d0: 1, s0: 2, commonIons: [{ charge: 3, colorHex: '#e2e8f0', colorFa: 'بی‌رنگ (آرایش Ar)', note: 'تنها کاتیون پایدار دسته d در کتاب که به آرایش گاز نجیب [Ar] می‌رسد!' }] },
  { z: 22, symbol: 'Ti', nameFa: 'تیتانیم', d0: 2, s0: 2, commonIons: [{ charge: 2, colorHex: '#8b5cf6', colorFa: 'بنفش', note: 'در آلیاژ دوچرخه و صنایع هوافضا؛ مقاوم و سبک' }, { charge: 3, colorHex: '#a855f7', colorFa: 'بنفش مایل به سرخ', note: 'دارای ۱ الکترون در 3d' }] },
  { z: 23, symbol: 'V', nameFa: 'وانادیم', d0: 3, s0: 2, commonIons: [{ charge: 2, colorHex: '#7c3aed', colorFa: 'بنفش', note: 'آرایش [Ar] 3d³ (تمرین صفحه ۱۶ کتاب)' }, { charge: 3, colorHex: '#10b981', colorFa: 'سبز', note: 'آرایش [Ar] 3d² (تمرین صفحه ۱۶ کتاب)' }] },
  { z: 24, symbol: 'Cr', nameFa: 'کروم', d0: 5, s0: 1, isAnomaly: true, commonIons: [{ charge: 2, colorHex: '#3b82f6', colorFa: 'آبی', note: 'آرایش [Ar] 3d⁴' }, { charge: 3, colorHex: '#059669', colorFa: 'سبز (در یاقوت: سرخ)', note: 'آرایش [Ar] 3d³؛ رنگ زیبای یاقوت و زمرد از Cr³⁺ است' }] },
  { z: 25, symbol: 'Mn', nameFa: 'منگنز', d0: 5, s0: 2, commonIons: [{ charge: 2, colorHex: '#fbcfe8', colorFa: 'صورتی کم‌رنگ', note: 'آرایش [Ar] 3d⁵ با ۵ الکترون جفت‌نشده' }, { charge: 3, colorHex: '#9333ea', colorFa: 'بنفش مایل به قرمز', note: 'آرایش [Ar] 3d⁴ (شکل صفحه ۱۶ کتاب)' }] },
  { z: 26, symbol: 'Fe', nameFa: 'آهن', d0: 6, s0: 2, commonIons: [{ charge: 2, colorHex: '#4ade80', colorFa: 'سبز روشن', note: 'آرایش [Ar] 3d⁶؛ با NaOH رسوب سبز Fe(OH)₂ می‌دهد' }, { charge: 3, colorHex: '#b45309', colorFa: 'زرد مایل به قهوه‌ای', note: 'آرایش [Ar] 3d⁵؛ موجود در زنگ آهن، با NaOH رسوب قرمز قهوه‌ای Fe(OH)₃' }] },
  { z: 27, symbol: 'Co', nameFa: 'کبالت', d0: 7, s0: 2, commonIons: [{ charge: 2, colorHex: '#f43f5e', colorFa: 'صورتی / سرخ', note: 'آرایش [Ar] 3d⁷؛ رنگ شیشه آبی کبالتی' }, { charge: 3, colorHex: '#2563eb', colorFa: 'آبی', note: 'آرایش [Ar] 3d⁶' }] },
  { z: 28, symbol: 'Ni', nameFa: 'نیکل', d0: 8, s0: 2, commonIons: [{ charge: 2, colorHex: '#22c55e', colorFa: 'سبز زمردی', note: 'آرایش [Ar] 3d⁸؛ کاتالیزگر هیدروژن‌دار کردن آلکن‌ها' }] },
  { z: 29, symbol: 'Cu', nameFa: 'مس', d0: 10, s0: 1, isAnomaly: true, commonIons: [{ charge: 1, colorHex: '#f1f5f9', colorFa: 'بی‌رنگ', note: 'آرایش [Ar] 3d¹⁰ (همه الکترون‌ها جفت‌شده)' }, { charge: 2, colorHex: '#0284c7', colorFa: 'آبی لاجوردی', note: 'آرایش [Ar] 3d⁹؛ عامل رنگ آبی کات کبود و فیروزه' }] },
  { z: 30, symbol: 'Zn', nameFa: 'روی', d0: 10, s0: 2, commonIons: [{ charge: 2, colorHex: '#e2e8f0', colorFa: 'بی‌رنگ', note: 'آرایش [Ar] 3d¹⁰؛ شبیه هیچ گاز نجیبی نیست (صفحه ۱۶ کتاب)' }] },
];

export const Lab1_2: React.FC = () => {
  const [z, setZ] = useState(26);
  const [charge, setCharge] = useState(0);

  const el = D_BLOCK.find((x) => x.z === z) ?? D_BLOCK[5];

  // Remove from 4s first, then 3d
  const removedFromS = Math.min(charge, el.s0);
  const sCur = el.s0 - removedFromS;
  const dCur = Math.max(0, el.d0 - (charge - removedFromS));

  // Unpaired electrons via Hund's rule
  const unpairedD = dCur <= 5 ? dCur : 10 - dCur;
  const unpairedS = sCur === 1 ? 1 : 0;
  const unpairedTotal = unpairedD + unpairedS;
  const n3Electrons = 8 + dCur; // 3s2 + 3p6 + 3d^x
  const isNobleGas = dCur === 0 && sCur === 0;

  const ionInfo = el.commonIons.find((ci) => ci.charge === charge);
  const configTex = `[_{18}\\text{Ar}]${dCur > 0 ? `\\,3d^{${dCur}}` : ''}${sCur > 0 ? `\\,4s^{${sCur}}` : ''}`;
  const speciesTex = `_{${el.z}}\\text{${el.symbol}}${charge > 0 ? `^{${charge === 1 ? '+' : `${charge}+`}}` : ''}`;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-indigo-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex flex-wrap justify-center gap-1">
            {D_BLOCK.map((item) => (
              <button
                key={item.z}
                type="button"
                onClick={() => {
                  setZ(item.z);
                  setCharge(0);
                }}
                className={`px-2 py-1 rounded-lg text-xs font-extrabold border transition-all cursor-pointer ${
                  z === item.z
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : item.isAnomaly
                    ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                {item.z}{item.symbol}
              </button>
            ))}
          </div>

          <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
            {/* Core [Ar] box */}
            <rect x="20" y="65" width="54" height="46" rx="10" className="fill-slate-200 dark:fill-slate-800" stroke="#64748b" strokeWidth="1.5" />
            <text x="47" y="93" textAnchor="middle" fontSize="13" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
              [Ar]
            </text>
            <text x="47" y="128" textAnchor="middle" fontSize="9.5" className="fill-slate-500">
              18 e⁻
            </text>

            {/* 5 orbital boxes for 3d */}
            <text x="195" y="48" textAnchor="middle" fontSize="12" fontWeight="900" fill="#4f46e5">
              3d subshell ({dCur} e⁻)
            </text>
            {Array.from({ length: 5 }, (_, box) => {
              const bx = 92 + box * 42;
              const hasUp = dCur > box;
              const hasDown = dCur > box + 5;
              return (
                <g key={box}>
                  <rect
                    x={bx}
                    y="62"
                    width="36"
                    height="50"
                    rx="7"
                    className={hasUp ? 'fill-indigo-50 dark:fill-indigo-950/60' : 'fill-white dark:fill-slate-900'}
                    stroke={hasUp ? '#4f46e5' : '#94a3b8'}
                    strokeWidth="2"
                  />
                  {hasUp && (
                    <g stroke="#0284c7" strokeWidth="2.4" strokeLinecap="round">
                      <line x1={bx + 12} y1="102" x2={bx + 12} y2="72" />
                      <polyline points={`${bx + 8},77 ${bx + 12},71 ${bx + 16},77`} fill="none" />
                    </g>
                  )}
                  {hasDown && (
                    <g stroke="#e11d48" strokeWidth="2.4" strokeLinecap="round">
                      <line x1={bx + 24} y1="72" x2={bx + 24} y2="102" />
                      <polyline points={`${bx + 20},97 ${bx + 24},103 ${bx + 28},97`} fill="none" />
                    </g>
                  )}
                </g>
              );
            })}

            {/* 1 orbital box for 4s */}
            <text x="342" y="48" textAnchor="middle" fontSize="12" fontWeight="900" fill="#d97706">
              4s ({sCur} e⁻)
            </text>
            <rect
              x="322"
              y="62"
              width="40"
              height="50"
              rx="7"
              className={sCur > 0 ? 'fill-amber-50 dark:fill-amber-950/50' : 'fill-slate-100 dark:fill-slate-800/50'}
              stroke={sCur > 0 ? '#d97706' : '#94a3b8'}
              strokeWidth="2"
              strokeDasharray={sCur === 0 ? '4 3' : undefined}
            />
            {sCur >= 1 && (
              <g stroke="#d97706" strokeWidth="2.4" strokeLinecap="round">
                <line x1="335" y1="102" x2="335" y2="72" />
                <polyline points="331,77 335,71 339,77" fill="none" />
              </g>
            )}
            {sCur >= 2 && (
              <g stroke="#ea580c" strokeWidth="2.4" strokeLinecap="round">
                <line x1="349" y1="72" x2="349" y2="102" />
                <polyline points="345,97 349,103 353,97" fill="none" />
              </g>
            )}
            {charge > 0 && (
              <text x="342" y="128" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#e11d48">
                4s emptied first!
              </text>
            )}

            {/* Colored ion solution beaker */}
            <g transform="translate(382, 46)">
              <path d="M 4 10 L 4 74 Q 4 82 12 82 L 54 82 Q 62 82 62 74 L 62 10" fill="none" stroke="#64748b" strokeWidth="2.2" />
              <rect
                x="7"
                y="34"
                width="52"
                height="45"
                rx="5"
                fill={ionInfo ? ionInfo.colorHex : '#cbd5e1'}
                fillOpacity={charge > 0 ? 0.78 : 0.35}
              />
              <text x="33" y="61" textAnchor="middle" fontSize="11" fontWeight="900" className="fill-slate-900">
                {el.symbol}{charge > 0 ? (charge === 1 ? '+' : `${charge}+`) : ''}
              </text>
              <text x="33" y="96" textAnchor="middle" fontSize="9" fontWeight="700" className="fill-slate-500">
                {charge === 0 ? 'Neutral Metal' : 'Aqueous Ion'}
              </text>
            </g>

            {/* Bottom status bar */}
            <rect x="20" y="156" width="420" height="54" rx="12" className="fill-white/85 dark:fill-slate-900/90" stroke="#cbd5e1" strokeWidth="1" />
            <text x="230" y="177" textAnchor="middle" fontSize="11.5" fontWeight="800" className="fill-slate-800 dark:fill-slate-100">
              {el.isAnomaly && charge === 0
                ? `Exception! ${el.symbol} shifts 1 electron from 4s to 3d for half/full-filled stability`
                : isNobleGas
                ? `${el.symbol}³⁺ achieves Noble Gas [Ar] configuration!`
                : charge > 0
                ? `${el.symbol}${charge === 1 ? '+' : `${charge}+`} does NOT have a Noble Gas configuration (outermost 4s lost first)`
                : `Group ${el.d0 + el.s0} | Total electrons = ${el.z} | Unpaired electrons = ${unpairedTotal}`}
            </text>
            <text x="230" y="198" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#4f46e5">
              Electrons in n=3 shell: {n3Electrons}  |  Electrons in l=2 (3d): {dCur}  |  Unpaired: {unpairedTotal}
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
            تنظیم عنصر دسته d و بار کاتیون
          </div>
          <SliderControl
            label="عدد اتمی فلز واسطه"
            symbol="Z"
            value={z}
            min={21}
            max={30}
            step={1}
            displayValue={`${el.nameFa} (${el.symbol}, Z=${el.z})`}
            accentClass="text-indigo-600 dark:text-indigo-400"
            onChange={(v) => {
              setZ(v);
              setCharge(0);
            }}
          />
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-slate-600 dark:text-slate-300">بار الکتریکی گونه (اتم یا کاتیون):</div>
            <SegmentedButtons
              value={String(charge)}
              onChange={(v) => setCharge(Number(v))}
              options={[
                { value: '0', label: 'اتم خنثی (0)' },
                { value: '1', label: 'کاتیون 1+' },
                { value: '2', label: 'کاتیون 2+' },
                { value: '3', label: 'کاتیون 3+' },
              ]}
            />
          </div>
          {ionInfo && (
            <div className="rounded-xl border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/40 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200 space-y-1">
              <div className="font-extrabold text-indigo-700 dark:text-indigo-300">
                رنگ یون در محلول / ترکیب: {ionInfo.colorFa}
              </div>
              <div>{ionInfo.note}</div>
            </div>
          )}
        </div>
      }
      metrics={
        <>
          <MetricCard label="الکترون‌های جفت‌نشده" value={`${unpairedTotal}`} sublabel="مطابق قاعده هوند" color="indigo" />
          <MetricCard label="الکترون‌های لایه سوم (n=3)" value={`${n3Electrons}`} sublabel={`3s² 3p⁶ 3d${dCur}`} color="cyan" />
          <MetricCard label="شماره گروه جدول" value={`${el.d0 + el.s0}`} sublabel="مجموع الکترون‌های 3d و 4s" color="emerald" />
          <MetricCard label="آرایش گاز نجیب؟" value={isNobleGas ? 'بله ([Ar])' : 'خیر'} sublabel="ویژگی اغلب فلزهای واسطه" color={isNobleGas ? 'amber' : 'rose'} />
        </>
      }
      formula={
        <LiveFormulaCard
          title="آرایش الکترونی فشرده زنده"
          formulaTex="_{Z}\text{M} \xrightarrow{-q\,e^-} \; _{Z}\text{M}^{q+} \quad (\text{خروج الکترون ابتدا از } 4s \text{ سپس } 3d)"
          substitutedTex={`${speciesTex}:\\; ${configTex} \\qquad (e^-_{\\text{کل}} = ${el.z - charge})`}
          symbols={[
            { symbol: 'Z', meaning: 'عدد اتمی عنصر ($21$ تا $30$ برای دسته $d$ دوره ۴)', unit: 'پروتون' },
            { symbol: 'q+', meaning: 'بار مثبت کاتیون (تعداد الکترون‌های ازدست‌رفته)', unit: 'بار' },
            { symbol: '3d^x', meaning: 'الکترون‌های زیرلایه $3d$ ($l=2$)', unit: '0 تا 10' },
            { symbol: '4s^y', meaning: 'الکترون‌های بیرونی‌ترین زیرلایه ($n=4$)', unit: '0 تا 2' },
          ]}
          insight="کروم ($_{24}\text{Cr}$) و مس ($_{29}\text{Cu}$) آرایش استثنایی $3d^5 4s^1$ و $3d^{10} 4s^1$ دارند. در تمام فلزهای واسطه دوره ۴، هنگام تشکیل کاتیون ابتدا الکترون‌های $4s$ جدا می‌شوند."
        />
      }
    />
  );
};

/* =========================================================
   LAB 1-3: Metal Extraction & Stoichiometry Lab
   ========================================================= */
const EXTRACTIONS = {
  blast: {
    name: 'استخراج آهن در کوره بلند',
    eqTex: '2\\text{Fe}_2\\text{O}_3(s) + 3\\text{C}(s) \\rightarrow 4\\text{Fe}(s) + 3\\text{CO}_2(g)',
    oreFormula: 'Fe₂O₃',
    oreName: 'آهن (III) اکسید (هماتیت)',
    metalFormula: 'Fe',
    metalName: 'فلز آهن',
    gasFormula: 'CO₂',
    a: 2,
    M_ore: 160,
    c: 4,
    M_metal: 56,
    g: 3,
    metalColor: '#f97316',
    note: 'در ذوب‌آهن اصفهان از کربن (کک) استفاده می‌شود زیرا ارزان‌تر از سدیم است و واکنش‌پذیری کربن از آهن بیشتر است.',
  },
  thermite: {
    name: 'واکنش ترمیت (جوشکاری ریل)',
    eqTex: '2\\text{Al}(s) + \\text{Fe}_2\\text{O}_3(s) \\rightarrow \\text{Al}_2\\text{O}_3(s) + 2\\text{Fe}(l)',
    oreFormula: 'Al',
    oreName: 'فلز آلومینیم',
    metalFormula: 'Fe(l)',
    metalName: 'آهن مذاب',
    gasFormula: 'بدون گاز',
    a: 2,
    M_ore: 27,
    c: 2,
    M_metal: 56,
    g: 0,
    metalColor: '#ef4444',
    note: 'آلومینیم فعال‌تر از آهن است و با آزادسازی گرمای بسیار زیاد، آهن مذاب برای جوش دادن خطوط راه‌آهن تولید می‌کند.',
  },
  copper: {
    name: 'استخراج مس (مس سرچشمه)',
    eqTex: '\\text{Cu}_2\\text{S}(s) + \\text{O}_2(g) \\rightarrow 2\\text{Cu}(s) + \\text{SO}_2(g)',
    oreFormula: 'Cu₂S',
    oreName: 'مس (I) سولفید',
    metalFormula: 'Cu',
    metalName: 'فلز مس خام',
    gasFormula: 'SO₂',
    a: 1,
    M_ore: 160,
    c: 2,
    M_metal: 64,
    g: 1,
    metalColor: '#ea580c',
    note: 'در این فرایند گاز سمی و آلاینده SO₂ آزاد می‌شود که عامل باران اسیدی است و باید کنترل شود.',
  },
} as const;

type ExtractKey = keyof typeof EXTRACTIONS;

export const Lab1_3: React.FC = () => {
  const [rxnKey, setRxnKey] = useState<ExtractKey>('blast');
  const [massIn, setMassIn] = useState(160);

  const rxn = EXTRACTIONS[rxnKey];
  const nOre = massIn / rxn.M_ore;
  const nMetal = (nOre * rxn.c) / rxn.a;
  const mMetal = nMetal * rxn.M_metal;
  const nGas = (nOre * rxn.g) / rxn.a;
  const vGasStp = nGas * 22.4;

  const metalFillH = Math.min(82, Math.max(10, (mMetal / 450) * 82));

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-orange-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={rxnKey}
              onChange={(k) => setRxnKey(k as ExtractKey)}
              options={[
                { value: 'blast', label: 'کوره بلند آهن' },
                { value: 'thermite', label: 'واکنش ترمیت' },
                { value: 'copper', label: 'استخراج مس' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
            {/* Reactivity strip top */}
            <rect x="20" y="10" width="420" height="30" rx="8" className="fill-slate-100 dark:fill-slate-800/80" />
            <text x="230" y="29" textAnchor="middle" fontSize="10.5" fontWeight="800" className="fill-slate-700 dark:fill-slate-200">
              Reactivity Series: K &gt; Na &gt; Mg &gt; Al &gt; C &gt; Zn &gt; Fe &gt; Cu &gt; Ag &gt; Au
            </text>

            {/* Input ore container */}
            <rect x="36" y="64" width="110" height="110" rx="12" className="fill-slate-200/70 dark:fill-slate-800" stroke="#64748b" strokeWidth="2" />
            <rect
              x="40"
              y={170 - Math.min(92, (massIn / 400) * 92)}
              width="102"
              height={Math.min(92, (massIn / 400) * 92)}
              rx="8"
              fill="#64748b"
              fillOpacity="0.65"
            />
            <text x="91" y="114" textAnchor="middle" fontSize="13" fontWeight="900" className="fill-slate-900 dark:fill-white">
              {rxn.oreFormula}
            </text>
            <text x="91" y="132" textAnchor="middle" fontSize="11" fontWeight="700" className="fill-slate-800 dark:fill-slate-200">
              {massIn} g ({nOre.toFixed(2)} mol)
            </text>
            <text x="91" y="194" textAnchor="middle" fontSize="10.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
              Reactant Input
            </text>

            {/* Furnace arrow */}
            <line x1="158" y1="118" x2="215" y2="118" stroke="#f97316" strokeWidth="4" />
            <polygon points="224,118 212,111 212,125" fill="#f97316" />
            <text x="190" y="106" textAnchor="middle" fontSize="10" fontWeight="800" fill="#ea580c">
              Stoichiometry
            </text>
            <text x="190" y="136" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-slate-500">
              {rxn.c}:{rxn.a} mol
            </text>

            {/* Molten metal crucible */}
            <path d="M 238 66 L 246 168 Q 248 176 258 176 L 326 176 Q 336 176 338 168 L 346 66" fill="none" stroke="#475569" strokeWidth="3" />
            <rect
              x="248"
              y={172 - metalFillH}
              width="88"
              height={metalFillH}
              rx="6"
              fill={rxn.metalColor}
              fillOpacity="0.82"
            />
            <text x="292" y="128" textAnchor="middle" fontSize="13" fontWeight="900" fill="#ffffff">
              {rxn.metalFormula}
            </text>
            <text x="292" y="146" textAnchor="middle" fontSize="11" fontWeight="800" fill="#ffffff">
              {mMetal.toFixed(1)} g
            </text>
            <text x="292" y="194" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ea580c">
              Metal Produced ({nMetal.toFixed(2)} mol)
            </text>

            {/* Exhaust gas bubble */}
            <rect x="364" y="66" width="80" height="108" rx="12" className="fill-cyan-50 dark:fill-cyan-950/40" stroke="#06b6d4" strokeWidth="1.8" strokeDasharray="4 3" />
            <text x="404" y="104" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0891b2">
              {rxn.gasFormula}
            </text>
            <text x="404" y="124" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-700 dark:fill-slate-200">
              {rxn.g > 0 ? `${vGasStp.toFixed(1)} L` : '0 L'}
            </text>
            <text x="404" y="142" textAnchor="middle" fontSize="9.5" className="fill-slate-500">
              {rxn.g > 0 ? `${nGas.toFixed(2)} mol (STP)` : 'Solid Al₂O₃'}
            </text>
            <text x="404" y="194" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0891b2">
              Gas Output
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{rxn.name}</div>
          <SliderControl
            label={`جرم خالص ${rxn.oreName}`}
            symbol="m"
            value={massIn}
            min={20}
            max={400}
            step={10}
            unit="g"
            accentClass="text-orange-600 dark:text-orange-400"
            onChange={setMassIn}
          />
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
            {rxn.note}
          </div>
        </div>
      }
      metrics={
        <>
          <MetricCard label={`مول مصرفی ${rxn.oreFormula}`} value={nOre.toFixed(2)} unit="mol" sublabel={`M = ${rxn.M_ore} g/mol`} color="indigo" />
          <MetricCard label={`جرم ${rxn.metalName}`} value={mMetal.toFixed(1)} unit="g" sublabel={`${nMetal.toFixed(2)} mol`} color="amber" />
          <MetricCard label="حجم گاز خروجی (STP)" value={vGasStp.toFixed(1)} unit="L" sublabel={rxn.g > 0 ? `${nGas.toFixed(2)} mol ${rxn.gasFormula}` : 'گازی آزاد نمی‌شود'} color="cyan" />
          <MetricCard label="نسبت جرمی فلز به خوراک" value={`${((mMetal / massIn) * 100).toFixed(1)}%`} sublabel="در حالت خالص و بازده ۱۰۰٪" color="emerald" />
        </>
      }
      formula={
        <LiveFormulaCard
          title="تناسب استوکیومتری مولی–جرمی زنده"
          formulaTex={`${rxn.eqTex}`}
          substitutedTex={`\\frac{${massIn}}{${rxn.a} \\times ${rxn.M_ore}} = \\frac{m(\\text{${rxn.metalFormula}})}{${rxn.c} \\times ${rxn.M_metal}} \\implies m = ${mMetal.toFixed(1)}\\;\\text{g}`}
          symbols={[
            { symbol: 'm', meaning: 'جرم ماده خالص مصرفی یا تولیدی', unit: 'g' },
            { symbol: 'M', meaning: 'جرم مولی ماده (از جدول دوره‌ای)', unit: 'g/mol' },
            { symbol: 'a, c', meaning: 'ضرایب استوکیومتری واکنش موازنه‌شده', unit: 'عدد' },
            { symbol: 'V_{\\text{STP}}', meaning: 'حجم گاز تولیدی در شرایط استاندارد ($n \\times 22.4$)', unit: 'L' },
          ]}
          insight="در استخراج آهن از هماتیت خالص ($\text{Fe}_2\text{O}_3$)، همواره دقیقاً $70\%$ جرم هماتیت به فلز آهن تبدیل می‌شود ($\frac{112}{160}=0.70$)."
        />
      }
    />
  );
};

/* =========================================================
   LAB 1-4: Purity & Percent Yield Beaker & Mass Meter
   ========================================================= */
export const Lab1_4: React.FC = () => {
  const [rxnType, setRxnType] = useState<'iron' | 'ferment' | 'copper'>('iron');
  const [sampleMass, setSampleMass] = useState(200);
  const [purity, setPurity] = useState(80);
  const [yieldPct, setYieldPct] = useState(75);

  const cfg =
    rxnType === 'iron'
      ? {
          title: 'استخراج آهن از هماتیت ناخالص',
          eqTex: '\\text{Fe}_2\\text{O}_3 + 3\\text{CO} \\rightarrow 2\\text{Fe} + 3\\text{CO}_2',
          rName: 'Fe₂O₃',
          pName: 'Fe',
          a: 1,
          Mr: 160,
          c: 2,
          Mp: 56,
        }
      : rxnType === 'ferment'
      ? {
          title: 'تخمیر گلوکز به سوخت سبز اتانول',
          eqTex: '\\text{C}_6\\text{H}_{12}\\text{O}_6 \\rightarrow 2\\text{C}_2\\text{H}_5\\text{OH} + 2\\text{CO}_2',
          rName: 'C₆H₁₂O₆',
          pName: 'C₂H₅OH',
          a: 1,
          Mr: 180,
          c: 2,
          Mp: 46,
        }
      : {
          title: 'استخراج مس از سنگ معدن سرچشمه',
          eqTex: '\\text{Cu}_2\\text{S} + \\text{O}_2 \\rightarrow 2\\text{Cu} + \\text{SO}_2',
          rName: 'Cu₂S',
          pName: 'Cu',
          a: 1,
          Mr: 160,
          c: 2,
          Mp: 64,
        };

  const pureMass = sampleMass * (purity / 100);
  const impurityMass = sampleMass - pureMass;
  const theoreticalMass = (pureMass / (cfg.a * cfg.Mr)) * cfg.c * cfg.Mp;
  const actualMass = theoreticalMass * (yieldPct / 100);
  const lostMass = theoreticalMass - actualMass;

  const hPure = Math.max(8, (purity / 100) * 110);
  const hImp = 110 - hPure;
  const hTheo = Math.max(14, Math.min(110, (theoreticalMass / Math.max(sampleMass, 1)) * 125));
  const hAct = hTheo * (yieldPct / 100);

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/30 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={rxnType}
              onChange={(v) => setRxnType(v as 'iron' | 'ferment' | 'copper')}
              options={[
                { value: 'iron', label: 'هماتیت ← آهن' },
                { value: 'ferment', label: 'گلوکز ← اتانول' },
                { value: 'copper', label: 'Cu₂S ← مس' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
            {/* Stage 1: Impure Sample */}
            <text x="80" y="28" textAnchor="middle" fontSize="11" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
              1) Sample ({sampleMass} g)
            </text>
            <rect x="35" y="42" width="90" height="110" rx="8" fill="none" stroke="#64748b" strokeWidth="2" />
            {/* Impurity top */}
            <rect x="37" y="44" width="86" height={hImp} rx="4" fill="#94a3b8" fillOpacity="0.55" />
            {/* Pure bottom */}
            <rect x="37" y={44 + hImp} width="86" height={hPure - 2} rx="4" fill="#0284c7" fillOpacity="0.82" />
            <text x="80" y={44 + hImp + hPure / 2 + 4} textAnchor="middle" fontSize="11" fontWeight="900" fill="#ffffff">
              Pure {purity}%
            </text>
            <text x="80" y="172" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0284c7">
              {pureMass.toFixed(1)} g {cfg.rName}
            </text>
            <text x="80" y="188" textAnchor="middle" fontSize="9.5" className="fill-slate-500">
              Impurity: {impurityMass.toFixed(1)} g
            </text>

            {/* Arrow 1 -> 2 */}
            <line x1="133" y1="98" x2="173" y2="98" stroke="#0284c7" strokeWidth="3" />
            <polygon points="180,98 170,92 170,104" fill="#0284c7" />
            <text x="155" y="88" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#0284c7">
              × Purity
            </text>

            {/* Stage 2: Theoretical Yield */}
            <text x="230" y="28" textAnchor="middle" fontSize="11" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
              2) Theoretical Yield
            </text>
            <rect x="185" y="42" width="90" height="110" rx="8" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeDasharray="5 3" />
            <rect x="187" y={150 - hTheo} width="86" height={hTheo} rx="5" fill="#8b5cf6" fillOpacity="0.45" />
            <text x="230" y={150 - hTheo / 2 + 4} textAnchor="middle" fontSize="11.5" fontWeight="900" className="fill-violet-900 dark:fill-violet-100">
              {theoreticalMass.toFixed(1)} g
            </text>
            <text x="230" y="172" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#7c3aed">
              100% Expected
            </text>
            <text x="230" y="188" textAnchor="middle" fontSize="9.5" className="fill-slate-500">
              Max {cfg.pName}
            </text>

            {/* Arrow 2 -> 3 */}
            <line x1="283" y1="98" x2="323" y2="98" stroke="#10b981" strokeWidth="3" />
            <polygon points="330,98 320,92 320,104" fill="#10b981" />
            <text x="305" y="88" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#059669">
              × {yieldPct}%
            </text>

            {/* Stage 3: Actual Yield */}
            <text x="380" y="28" textAnchor="middle" fontSize="11" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
              3) Actual Yield
            </text>
            <rect x="335" y="42" width="90" height="110" rx="8" fill="none" stroke="#10b981" strokeWidth="2.2" />
            {/* Lost gap */}
            <rect x="337" y={150 - hTheo} width="86" height={Math.max(0, hTheo - hAct)} rx="3" fill="#f43f5e" fillOpacity="0.22" />
            {/* Actual bar */}
            <rect x="337" y={150 - hAct} width="86" height={hAct} rx="5" fill="#10b981" fillOpacity="0.88" />
            <text x="380" y={150 - hAct / 2 + 4} textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#ffffff">
              {actualMass.toFixed(1)} g
            </text>
            <text x="380" y="172" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#059669">
              Actual {cfg.pName}
            </text>
            <text x="380" y="188" textAnchor="middle" fontSize="9.5" fill="#e11d48">
              Loss: {lostMass.toFixed(1)} g
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{cfg.title}</div>
          <SliderControl
            label="جرم نمونه ناخالص اولیه"
            symbol="m_{\text{sample}}"
            value={sampleMass}
            min={40}
            max={500}
            step={20}
            unit="g"
            accentClass="text-slate-700 dark:text-slate-300"
            onChange={setSampleMass}
          />
          <SliderControl
            label="درصد خلوص واکنش‌دهنده"
            symbol="P"
            value={purity}
            min={20}
            max={100}
            step={5}
            unit="%"
            accentClass="text-cyan-600 dark:text-cyan-400"
            onChange={setPurity}
          />
          <SliderControl
            label="بازده درصدی واکنش"
            symbol="Y"
            value={yieldPct}
            min={20}
            max={100}
            step={5}
            unit="%"
            accentClass="text-emerald-600 dark:text-emerald-400"
            onChange={setYieldPct}
          />
        </div>
      }
      metrics={
        <>
          <MetricCard label="جرم ماده خالص" value={pureMass.toFixed(1)} unit="g" sublabel={`ناخالصی: ${impurityMass.toFixed(1)} g`} color="cyan" />
          <MetricCard label="مقدار نظری فراورده" value={theoreticalMass.toFixed(1)} unit="g" sublabel="با بازده ۱۰۰٪" color="violet" />
          <MetricCard label="مقدار عملی فراورده" value={actualMass.toFixed(1)} unit="g" sublabel={`بازده ${yieldPct}%`} color="emerald" />
          <MetricCard label="هدررفت واکنش" value={lostMass.toFixed(1)} unit="g" sublabel="اختلاف نظری و عملی" color="rose" />
        </>
      }
      formula={
        <LiveFormulaCard
          title="فرمول ترکیبی خلوص و بازده درصدی"
          formulaTex="\text{خلوص} = \frac{m_{\text{pure}}}{m_{\text{sample}}}\times 100, \qquad m_{\text{actual}} = \frac{m_{\text{sample}} \cdot P}{a \cdot M_R} \cdot c \cdot M_P \cdot Y"
          substitutedTex={`m_{\\text{actual}} = \\frac{${sampleMass} \\times ${(purity / 100).toFixed(2)}}{${cfg.a} \\times ${cfg.Mr}} \\times ${cfg.c} \\times ${cfg.Mp} \\times ${(yieldPct / 100).toFixed(2)} = ${actualMass.toFixed(1)}\\;\\text{g}`}
          symbols={[
            { symbol: 'm_{\\text{sample}}', meaning: 'جرم کل نمونه ناخالص واکنش‌دهنده', unit: 'g' },
            { symbol: 'P', meaning: 'کسر خلوص واکنش‌دهنده ($\\text{درصد خلوص}/100$)', unit: 'بدون یکا' },
            { symbol: 'Y', meaning: 'کسر بازده واکنش ($\\text{بازده درصدی}/100$)', unit: 'بدون یکا' },
            { symbol: 'm_{\\text{actual}}', meaning: 'جرم عملی فراورده تولیدشده', unit: 'g' },
          ]}
          insight="قانون طلایی: در حرکت از واکنش‌دهنده به فراورده هم در کسر خلوص ($P$) و هم در کسر بازده ($Y$) ضرب می‌کنیم؛ در مسیر معکوس (یافتن نمونه ناخالص لازم) بر آن‌ها تقسیم می‌کنیم!"
        />
      }
    />
  );
};
