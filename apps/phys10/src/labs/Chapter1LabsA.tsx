import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
} from '../components/LabUI';

/* =========================================================
   LAB 1-1: Physics as a Fundamental Science (Atomic Models & Scales)
   ========================================================= */
const atomicModels = [
  {
    id: 'dalton',
    year: 1807,
    name: 'دالتون',
    modelTitle: 'مدل توپ بیلیارد',
    desc: 'اتم به صورت کره‌ای توپُر، یکنواخت و تجزیه‌ناپذیر در نظر گرفته می‌شد.',
    limitation: 'کشف الکترون (ذره با بار منفی) نشان داد اتم تجزیه‌پذیر است.',
  },
  {
    id: 'thomson',
    year: 1903,
    name: 'تامسون',
    modelTitle: 'مدل کیک کشمشی',
    desc: 'الکترون‌های منفی درون ابری یکنواخت از بار مثبت پراکنده شده‌اند.',
    limitation: 'آزمایش ورقه طلای رادرفورد نشان داد بار مثبت در هسته بسیار کوچک متمرکز است.',
  },
  {
    id: 'rutherford',
    year: 1911,
    name: 'رادرفورد',
    modelTitle: 'مدل هسته‌ای',
    desc: 'بیشتر جرم و بار مثبت در هسته مرکزی کوچک قرار دارد و الکترون‌ها اطراف آن هستند.',
    limitation: 'نتوانست پایداری اتم و طیف خطی گسسته عناصر را توضیح دهد.',
  },
  {
    id: 'bohr',
    year: 1913,
    name: 'بور',
    modelTitle: 'مدل سیاره‌ای (ترازهای کوانتومی)',
    desc: 'الکترون‌ها تنها در مدارهای مجاز با انرژی کوانتومی مشخص به دور هسته می‌چرخند.',
    limitation: 'برای اتم‌های چندالکترونی و رفتار موجی الکترون ناکافی بود.',
  },
  {
    id: 'schrodinger',
    year: 1926,
    name: 'شرودینگر',
    modelTitle: 'مدل ابر الکترونی (کوانتومی)',
    desc: 'مکان الکترون با احتمال حضور در نواحی سه‌بعدی (اوربیتال/ابر الکترونی) توصیف می‌شود.',
    limitation: 'مبنای مکانیک کوانتومی نوین و فناوری نیمه‌رساناها و پردازنده‌ها.',
  },
];

const universeScales = [
  { exp: -15, label: 'هسته اتم (پروتون)', example: '≈ 1 fm' },
  { exp: -10, label: 'قطر اتم هیدروژن', example: '≈ 1 Å' },
  { exp: -6, label: 'قطر گلبول قرمز / موی انسان', example: '≈ 1–80 µm' },
  { exp: 0, label: 'مقیاس بدن انسان', example: '≈ 1.7 m' },
  { exp: 7, label: 'قطر کره زمین', example: '≈ 1.3 × 10⁷ m' },
  { exp: 11, label: 'فاصله زمین تا خورشید', example: '≈ 1.5 × 10¹¹ m' },
  { exp: 21, label: 'قطر کهکشان راه شیری', example: '≈ 10²¹ m' },
  { exp: 26, label: 'عالم قابل مشاهده', example: '≈ 10²⁶ m' },
];

export const Lab1_1: React.FC = () => {
  const [modelIdx, setModelIdx] = useState(3);
  const [scaleIdx, setScaleIdx] = useState(1);

  const m = atomicModels[modelIdx];
  const sc = universeScales[scaleIdx];

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="text-center text-xs font-extrabold text-cyan-700 dark:text-cyan-300">
            تحول مدل‌های اتمی در طول زمان (شکل ۱-۱ کتاب) — {m.name} ({m.year} میلادی)
          </div>

          <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[240px]">
            {/* Timeline bar at bottom */}
            <line x1="40" y1="196" x2="420" y2="196" stroke="#94a3b8" strokeWidth="2.5" />
            {atomicModels.map((item, idx) => {
              const cx = 55 + idx * 87.5;
              const active = idx === modelIdx;
              return (
                <g key={item.id} onClick={() => setModelIdx(idx)} className="cursor-pointer">
                  <circle
                    cx={cx}
                    cy={196}
                    r={active ? 9 : 6}
                    fill={active ? '#0284c7' : '#cbd5e1'}
                    stroke="#fff"
                    strokeWidth="2"
                  />
                  <text
                    x={cx}
                    y={216}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight={active ? '900' : '600'}
                    className={active ? 'fill-cyan-600 dark:fill-cyan-300' : 'fill-slate-500'}
                  >
                    {item.year}
                  </text>
                </g>
              );
            })}

            {/* Central Atomic Model Graphic */}
            <g transform="translate(155, 92)">
              {m.id === 'dalton' && (
                <>
                  <defs>
                    <radialGradient id="daltonGrad" cx="35%" cy="35%">
                      <stop offset="0%" stopColor="#67e8f9" />
                      <stop offset="100%" stopColor="#0369a1" />
                    </radialGradient>
                  </defs>
                  <circle cx="0" cy="0" r="56" fill="url(#daltonGrad)" stroke="#0284c7" strokeWidth="2" />
                  <text x="0" y="5" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff">
                    کره توپُر
                  </text>
                </>
              )}

              {m.id === 'thomson' && (
                <>
                  <circle cx="0" cy="0" r="56" fill="#fda4af" fillOpacity="0.45" stroke="#e11d48" strokeWidth="2.5" />
                  <text x="-30" y="-20" fontSize="14" fontWeight="900" fill="#be123c">+</text>
                  <text x="26" y="-26" fontSize="14" fontWeight="900" fill="#be123c">+</text>
                  <text x="30" y="25" fontSize="14" fontWeight="900" fill="#be123c">+</text>
                  <text x="-28" y="30" fontSize="14" fontWeight="900" fill="#be123c">+</text>
                  {[
                    [-24, -4],
                    [18, -14],
                    [2, 22],
                    [-12, 28],
                    [28, 6],
                    [0, -32],
                  ].map(([ex, ey], i) => (
                    <g key={i}>
                      <circle cx={ex} cy={ey} r="7" fill="#0284c7" />
                      <text x={ex} y={ey + 3.5} textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">-</text>
                    </g>
                  ))}
                </>
              )}

              {m.id === 'rutherford' && (
                <>
                  <ellipse cx="0" cy="0" rx="64" ry="26" fill="none" stroke="#38bdf8" strokeWidth="1.8" transform="rotate(28)" />
                  <ellipse cx="0" cy="0" rx="64" ry="26" fill="none" stroke="#38bdf8" strokeWidth="1.8" transform="rotate(-28)" />
                  <ellipse cx="0" cy="0" rx="64" ry="26" fill="none" stroke="#38bdf8" strokeWidth="1.8" transform="rotate(90)" />
                  <circle cx="0" cy="0" r="12" fill="#e11d48" />
                  <text x="0" y="4" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fff">+</text>
                  {[
                    [50, 26],
                    [-48, 28],
                    [0, -64],
                  ].map(([ex, ey], i) => (
                    <circle key={i} cx={ex} cy={ey} r="6" fill="#0284c7" stroke="#fff" strokeWidth="1.5" />
                  ))}
                </>
              )}

              {m.id === 'bohr' && (
                <>
                  <circle cx="0" cy="0" r="28" fill="none" stroke="#0ea5e9" strokeWidth="2" strokeDasharray="4 3" />
                  <circle cx="0" cy="0" r="46" fill="none" stroke="#6366f1" strokeWidth="2" strokeDasharray="4 3" />
                  <circle cx="0" cy="0" r="64" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeDasharray="4 3" />
                  <circle cx="0" cy="0" r="11" fill="#e11d48" />
                  <text x="0" y="4" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">+</text>
                  <circle cx="28" cy="0" r="5.5" fill="#0284c7" />
                  <circle cx="-32" cy="-33" r="5.5" fill="#4f46e5" />
                  <circle cx="44" cy="46" r="5.5" fill="#7c3aed" />
                  <text x="34" y="-12" fontSize="9.5" fontWeight="700" fill="#0284c7">n=1</text>
                  <text x="48" y="-26" fontSize="9.5" fontWeight="700" fill="#4f46e5">n=2</text>
                  <text x="64" y="-36" fontSize="9.5" fontWeight="700" fill="#7c3aed">n=3</text>
                </>
              )}

              {m.id === 'schrodinger' && (
                <>
                  <defs>
                    <radialGradient id="cloudGrad">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity="0.85" />
                      <stop offset="45%" stopColor="#38bdf8" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.02" />
                    </radialGradient>
                  </defs>
                  <circle cx="0" cy="0" r="68" fill="url(#cloudGrad)" />
                  <circle cx="0" cy="0" r="44" fill="url(#cloudGrad)" />
                  <circle cx="0" cy="0" r="8" fill="#e11d48" />
                  <text x="0" y="3.5" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">+</text>
                  {Array.from({ length: 24 }, (_, i) => {
                    const ang = i * 2.4;
                    const rad = 16 + ((i * 19) % 44);
                    return (
                      <circle
                        key={i}
                        cx={Math.cos(ang) * rad}
                        cy={Math.sin(ang) * rad}
                        r="2.2"
                        fill="#0284c7"
                        opacity="0.75"
                      />
                    );
                  })}
                </>
              )}
            </g>

            {/* Right info card inside SVG */}
            <rect
              x="255"
              y="26"
              width="190"
              height="135"
              rx="14"
              className="fill-white/90 dark:fill-slate-800/90 stroke-slate-200 dark:stroke-slate-700"
            />
            <text x="350" y="52" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0284c7">
              {m.modelTitle}
            </text>
            <text x="350" y="74" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">
              سال ارائه: {m.year} میلادی
            </text>
            <text x="350" y="102" textAnchor="middle" fontSize="10" fontWeight="800" fill="#10b981">
              گستره مقیاس فیزیک:
            </text>
            <text x="350" y="122" textAnchor="middle" fontSize="12" fontWeight="900" className="fill-indigo-600 dark:fill-indigo-300">
              10^{sc.exp} m
            </text>
            <text x="350" y="142" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-slate-500 dark:fill-slate-400">
              {sc.label}
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
            کاوشگر تحول نظریه‌های فیزیک و مقیاس‌های طبیعت
          </div>
          <SliderControl
            label="مرحله تحول مدل اتمی"
            value={modelIdx}
            min={0}
            max={atomicModels.length - 1}
            step={1}
            displayValue={`${m.name} (${m.year})`}
            accentClass="text-cyan-600 dark:text-cyan-400"
            onChange={setModelIdx}
          />
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 text-xs space-y-1.5 leading-6">
            <div>
              <span className="font-bold text-cyan-700 dark:text-cyan-300">ویژگی مدل: </span>
              {m.desc}
            </div>
            <div>
              <span className="font-bold text-amber-700 dark:text-amber-300">چرا بازنگری شد؟ </span>
              {m.limitation}
            </div>
          </div>
          <SliderControl
            label="گستره طول در طبیعت (توان ۱۰)"
            value={scaleIdx}
            min={0}
            max={universeScales.length - 1}
            step={1}
            displayValue={`10^${sc.exp} m`}
            accentClass="text-indigo-600 dark:text-indigo-400"
            onChange={setScaleIdx}
          />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="گستره اندازه‌ها در فیزیک (مرتبه بزرگی)"
          formulaTex="\frac{L_{\text{عالم}}}{L_{\text{هسته}}} \approx \frac{10^{26}\;\text{m}}{10^{-15}\;\text{m}} = 10^{41}"
          substitutedTex={`L_{\\text{انتخابی}} \\approx 10^{${sc.exp}}\\;\\text{m} \\quad (${sc.example})`}
          symbols={[
            { symbol: '10^n', meaning: 'مرتبه بزرگی مقیاس طولی پدیده', unit: 'm' },
            { symbol: 'L_{\\text{هسته}}', meaning: 'مقیاس زیراتمی (پروتون و هسته)', unit: '10⁻¹⁵ m' },
            { symbol: 'L_{\\text{عالم}}', meaning: 'مقیاس کیهانی (عالم قابل مشاهده)', unit: '10²⁶ m' },
          ]}
          insight="آزمون‌پذیری و اصلاح‌پذیری نظریه‌ها (مانند ۵ مرحله تحول مدل اتمی) نقطه قوت دانش فیزیک است، نه ضعف آن!"
        />
      }
      metrics={
        <>
          <MetricCard label="مدل انتخاب‌شده" value={m.name} sublabel={m.modelTitle} color="cyan" />
          <MetricCard label="مقیاس طولی" value={`10^${sc.exp}`} unit="m" sublabel={sc.label} color="indigo" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 1-2: Modeling in Physics (Basketball Projectile Assumptions)
   ========================================================= */
export const Lab1_2: React.FC = () => {
  const [v0, setV0] = useState(14);
  const [angle, setAngle] = useState(50);
  const [includeGravity, setIncludeGravity] = useState(true);
  const [includeDrag, setIncludeDrag] = useState(false);

  const rad = (angle * Math.PI) / 180;
  const vx0 = v0 * Math.cos(rad);
  const vy0 = v0 * Math.sin(rad);
  const g = 9.8;

  // Compute idealized trajectory (gravity only)
  const tFlightIdeal = (2 * vy0) / g;
  const rangeIdeal = vx0 * tFlightIdeal;
  const hMaxIdeal = (vy0 * vy0) / (2 * g);

  const mapX = (x: number) => 45 + (x / 24) * 380;
  const mapY = (y: number) => 190 - (y / 14) * 155;

  const idealPts = Array.from({ length: 45 }, (_, i) => {
    const t = (i / 44) * tFlightIdeal;
    const x = vx0 * t;
    const y = vy0 * t - 0.5 * g * t * t;
    return `${mapX(x).toFixed(1)},${mapY(Math.max(0, y)).toFixed(1)}`;
  }).join(' ');

  // Compute simulated trajectory with active toggles
  const simPtsArr: { x: number; y: number }[] = [];
  let x = 0;
  let y = 0;
  let vx = vx0;
  let vy = vy0;
  const dt = 0.04;
  const kDrag = 0.06;
  for (let i = 0; i < 120; i++) {
    simPtsArr.push({ x, y });
    const ax = includeDrag ? -kDrag * vx * Math.hypot(vx, vy) : 0;
    const ay = (includeGravity ? -g : 0) + (includeDrag ? -kDrag * vy * Math.hypot(vx, vy) : 0);
    vx += ax * dt;
    vy += ay * dt;
    x += vx * dt;
    y += vy * dt;
    if (y < 0 || x > 24 || y > 14.5) {
      simPtsArr.push({ x: Math.min(x, 24), y: Math.max(0, Math.min(y, 14.5)) });
      break;
    }
  }
  const simPts = simPtsArr.map((p) => `${mapX(p.x).toFixed(1)},${mapY(p.y).toFixed(1)}`).join(' ');
  const simRange = includeGravity ? simPtsArr[simPtsArr.length - 1].x : Infinity;
  const simHMax = Math.max(...simPtsArr.map((p) => p.y));

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-2">
          <div className="text-center text-xs font-extrabold text-cyan-700 dark:text-cyan-300">
            آزمایشگاه مدل‌سازی حرکت توپ بسکتبال (شکل ۱-۳ کتاب)
          </div>
          <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
            {/* Ground */}
            <line x1="30" y1="190" x2="435" y2="190" stroke="#64748b" strokeWidth="2.5" />
            <line x1="45" y1="195" x2="45" y2="20" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 3" />
            <text x="430" y="206" textAnchor="end" fontSize="10" fontWeight="700" className="fill-slate-500">
              x (m)
            </text>
            <text x="38" y="24" textAnchor="end" fontSize="10" fontWeight="700" className="fill-slate-500">
              y (m)
            </text>

            {/* Idealized dashed reference */}
            <polyline points={idealPts} fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 4" />

            {/* Active modeled path */}
            <polyline
              points={simPts}
              fill="none"
              stroke={includeGravity ? (includeDrag ? '#f59e0b' : '#0284c7') : '#ef4444'}
              strokeWidth="3.5"
            />

            {/* Launch point ball */}
            <circle cx={mapX(0)} cy={mapY(0)} r="8" fill="#f97316" stroke="#fff" strokeWidth="2" />
            {/* Midpoint ball */}
            {simPtsArr.length > 8 && (
              <circle
                cx={mapX(simPtsArr[Math.floor(simPtsArr.length / 2)].x)}
                cy={mapY(simPtsArr[Math.floor(simPtsArr.length / 2)].y)}
                r="6.5"
                fill={includeGravity ? '#0284c7' : '#ef4444'}
                stroke="#fff"
                strokeWidth="2"
              />
            )}

            {/* Status banner */}
            <rect
              x="160"
              y="14"
              width="282"
              height="38"
              rx="10"
              className="fill-white/90 dark:fill-slate-800/90 stroke-slate-200 dark:stroke-slate-700"
            />
            <text
              x="301"
              y="30"
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="900"
              fill={includeGravity ? '#0284c7' : '#ef4444'}
            >
              {!includeGravity
                ? 'هشدار! حذف عامل اصلی (گرانش) ← مدل نامعتبر!'
                : includeDrag
                ? 'مدل واقعی‌تر (با مقاومت هوا — برد کمتر)'
                : 'مدل آرمانی کتاب (ذره نقطه‌ای + گرانش ثابت)'}
            </text>
            <text x="301" y="45" textAnchor="middle" fontSize="9.5" className="fill-slate-500 dark:fill-slate-400">
              خط‌چین خاکستری: مسیر مدل آرمانی استاندارد
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
            انتخاب فرض‌های مدل‌سازی
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setIncludeGravity((v) => !v)}
              className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                includeGravity
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-50 dark:bg-rose-950/50 border-rose-400 text-rose-700 dark:text-rose-300'
              }`}
            >
              نیروی گرانش (اصلی): {includeGravity ? 'فعال ✓' : 'حذف‌شده ✕'}
            </button>
            <button
              type="button"
              onClick={() => setIncludeDrag((v) => !v)}
              className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                includeDrag
                  ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-400 text-amber-700 dark:text-amber-300'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              مقاومت هوا (جزئی): {includeDrag ? 'لحاظ شده' : 'صرف‌نظر شده'}
            </button>
          </div>
          <SliderControl
            label="تندی پرتاب اولیه"
            symbol="v_0"
            value={v0}
            min={8}
            max={16}
            step={1}
            unit="m/s"
            accentClass="text-cyan-600 dark:text-cyan-400"
            onChange={setV0}
          />
          <SliderControl
            label="زاویه پرتاب"
            symbol="\theta"
            value={angle}
            min={25}
            max={75}
            step={5}
            unit="°"
            accentClass="text-indigo-600 dark:text-indigo-400"
            onChange={setAngle}
          />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="پیش‌بینی مدل آرمانی توپ بسکتبال (بدون مقاومت هوا)"
          formulaTex="h_{\max} = \frac{(v_0\sin\theta)^2}{2g}, \qquad R = \frac{v_0^2 \sin(2\theta)}{g}"
          substitutedTex={
            includeGravity
              ? `h_{\\max,\\text{آرمانی}} = ${hMaxIdeal.toFixed(1)}\\;\\text{m}, \\qquad R_{\\text{آرمانی}} = ${rangeIdeal.toFixed(1)}\\;\\text{m}`
              : '\\text{با حذف گرانش: } g = 0 \\implies y(x) = x\\tan\\theta \\;(\\text{خط مستقیم تا بی‌نهایت!})'
          }
          symbols={[
            { symbol: 'v_0', meaning: 'تندی پرتاب اولیه توپ', unit: 'm/s' },
            { symbol: '\\theta', meaning: 'زاویه پرتاب نسبت به افق', unit: '°' },
            { symbol: 'g', meaning: 'شتاب گرانش زمین (اثر تعیین‌کننده)', unit: '9.8 m/s²' },
            { symbol: 'R', meaning: 'برد افقی توپ در مدل آرمانی', unit: 'm' },
          ]}
          insight="هنگام مدل‌سازی باید اثرهای جزئی (مثل درز توپ و مقاومت هوای ناچیز) را حذف کنیم نه عامل تعیین‌کننده (گرانش زمین)!"
        />
      }
      metrics={
        <>
          <MetricCard
            label="برد مدل فعلی"
            value={isFinite(simRange) ? simRange.toFixed(1) : '∞'}
            unit={isFinite(simRange) ? 'm' : ''}
            sublabel={`برد مدل آرمانی: ${rangeIdeal.toFixed(1)} m`}
            color={includeGravity ? 'cyan' : 'rose'}
          />
          <MetricCard
            label="بیشینه ارتفاع"
            value={includeGravity ? simHMax.toFixed(1) : '∞'}
            unit={includeGravity ? 'm' : ''}
            sublabel={includeDrag ? 'کاهش جزئی به علت مقاومت هوا' : 'دقیقاً مطابق مدل آرمانی'}
            color="indigo"
          />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 1-3: Scalar vs Vector Quantities Visualizer
   ========================================================= */
export const Lab1_3: React.FC = () => {
  const [kind, setKind] = useState<'vector' | 'scalar'>('vector');
  const [mag, setMag] = useState(40);
  const [deg, setDeg] = useState(37);
  const [scalarVal, setScalarVal] = useState(65);

  const rad = (deg * Math.PI) / 180;
  const fx = mag * Math.cos(rad);
  const fy = mag * Math.sin(rad);

  const ox = 150;
  const oy = 150;
  const scale = 2.0;
  const ex = ox + fx * scale;
  const ey = oy - fy * scale;

  const dirLabel =
    deg === 0
      ? 'شرق (+x)'
      : deg === 90
      ? 'شمال (+y)'
      : deg === 180
      ? 'غرب (-x)'
      : deg < 90
      ? `${deg}° شمالِ شرق`
      : `${180 - deg}° شمالِ غرب`;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={kind}
              onChange={setKind}
              options={[
                { value: 'vector', label: 'کمیت برداری (عدد + یکا + جهت)' },
                { value: 'scalar', label: 'کمیت نرده‌ای (عدد + یکا)' },
              ]}
            />
          </div>

          {kind === 'vector' ? (
            <svg viewBox="0 0 460 215" className="w-full h-auto max-h-[235px]">
              {/* Axes */}
              <line x1="40" y1={oy} x2="290" y2={oy} stroke="#94a3b8" strokeWidth="1.8" />
              <line x1={ox} y1="200" x2={ox} y2="25" stroke="#94a3b8" strokeWidth="1.8" />
              <text x="296" y={oy + 4} fontSize="11" fontWeight="800" className="fill-slate-500">شرق (+x)</text>
              <text x={ox} y="18" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-500">شمال (+y)</text>

              {/* Projection dashed lines */}
              <line x1={ex} y1={ey} x2={ex} y2={oy} stroke="#cbd5e1" strokeDasharray="4 3" strokeWidth="1.5" />
              <line x1={ex} y1={ey} x2={ox} y2={ey} stroke="#cbd5e1" strokeDasharray="4 3" strokeWidth="1.5" />

              {/* Component arrows */}
              <line x1={ox} y1={oy} x2={ex} y2={oy} stroke="#10b981" strokeWidth="3" />
              <line x1={ox} y1={oy} x2={ox} y2={ey} stroke="#f59e0b" strokeWidth="3" />

              {/* Main Vector Arrow */}
              <line x1={ox} y1={oy} x2={ex} y2={ey} stroke="#0284c7" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx={ex} cy={ey} r="5.5" fill="#0284c7" stroke="#fff" strokeWidth="1.5" />
              <circle cx={ox} cy={oy} r="4.5" fill="#334155" />

              {/* Info Box */}
              <rect
                x="315"
                y="34"
                width="135"
                height="135"
                rx="14"
                className="fill-white/90 dark:fill-slate-800/90 stroke-slate-200 dark:stroke-slate-700"
              />
              <text x="382" y="58" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0284c7">
                بردار نیرو (F→)
              </text>
              <text x="382" y="82" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-700 dark:fill-slate-200">
                اندازه: {mag} N
              </text>
              <text x="382" y="104" textAnchor="middle" fontSize="10" fontWeight="700" fill="#7c3aed">
                جهت: {dirLabel}
              </text>
              <text x="382" y="128" textAnchor="middle" fontSize="10" fontWeight="700" fill="#059669">
                Fx = {fx.toFixed(1)} N
              </text>
              <text x="382" y="148" textAnchor="middle" fontSize="10" fontWeight="700" fill="#d97706">
                Fy = {fy.toFixed(1)} N
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 460 215" className="w-full h-auto max-h-[235px]">
              {/* Digital Scale visual for Mass (Scalar) */}
              <rect x="85" y="135" width="290" height="55" rx="14" fill="#334155" />
              <rect x="130" y="147" width="200" height="32" rx="8" fill="#0f172a" />
              <text x="230" y="169" textAnchor="middle" fontSize="17" fontWeight="900" fill="#34d399" fontFamily="monospace">
                {scalarVal.toFixed(1)} kg
              </text>
              {/* Mass block on top */}
              <rect
                x={230 - (30 + scalarVal * 0.45)}
                y={135 - (35 + scalarVal * 0.45)}
                width={60 + scalarVal * 0.9}
                height={35 + scalarVal * 0.45}
                rx="10"
                fill="#0284c7"
                stroke="#fff"
                strokeWidth="2.5"
              />
              <text
                x="230"
                y={135 - (15 + scalarVal * 0.22)}
                textAnchor="middle"
                fontSize="13"
                fontWeight="900"
                fill="#fff"
              >
                m = {scalarVal} kg
              </text>
              <text x="230" y="28" textAnchor="middle" fontSize="11.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                کمیت نرده‌ای (جرم، فشار، کار، دما، تندی): بدون جهت کاملاً مشخص است!
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        <div className="space-y-4">
          {kind === 'vector' ? (
            <>
              <SliderControl
                label="اندازه بردار نیرو"
                symbol="F"
                value={mag}
                min={10}
                max={50}
                step={5}
                unit="N"
                accentClass="text-cyan-600 dark:text-cyan-400"
                onChange={setMag}
              />
              <SliderControl
                label="زاویه جهت نسبت به شرق"
                symbol="\theta"
                value={deg}
                min={0}
                max={180}
                step={1}
                unit="°"
                accentClass="text-violet-600 dark:text-violet-400"
                onChange={setDeg}
              />
            </>
          ) : (
            <SliderControl
              label="جرم جسم (کمیت نرده‌ای)"
              symbol="m"
              value={scalarVal}
              min={10}
              max={100}
              step={5}
              unit="kg"
              accentClass="text-emerald-600 dark:text-emerald-400"
              onChange={setScalarVal}
            />
          )}
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 text-xs leading-6 space-y-1">
            <div><strong className="text-emerald-600 dark:text-emerald-400">نرده‌ای‌ها:</strong> جرم، طول، زمان، تندی، مسافت، چگالی، فشار، کار، انرژی، توان، دما، جریان الکتریکی.</div>
            <div><strong className="text-cyan-600 dark:text-cyan-400">برداری‌ها:</strong> جابه‌جایی، سرعت، شتاب، نیرو (وزن، اصطکاک، شناوری).</div>
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="نمایش ریاضی کمیت‌های برداری در برابر نرده‌ای"
          formulaTex="\vec{F} = F_x\,\vec{i} + F_y\,\vec{j}, \qquad F = |\vec{F}| = \sqrt{F_x^2 + F_y^2}"
          substitutedTex={
            kind === 'vector'
              ? `F = ${mag}\\;\\text{N}, \\quad F_x = ${fx.toFixed(1)}\\;\\text{N}, \\quad F_y = ${fy.toFixed(1)}\\;\\text{N}`
              : `m = ${scalarVal}\\;\\text{kg} \\quad (\\text{فقط عدد و یکا؛ بدون جهت})`
          }
          symbols={[
            { symbol: '\\vec{F}', meaning: 'کمیت برداری (عدد + یکا + جهت)', unit: 'N' },
            { symbol: 'F', meaning: 'اندازه بردار (بدون پیکان)', unit: 'N' },
            { symbol: 'F_x, F_y', meaning: 'مؤلفه‌های افقی و قائم بردار', unit: 'N' },
            { symbol: 'm', meaning: 'کمیت نرده‌ای (فقط عدد + یکا)', unit: 'kg' },
          ]}
          insight="تله پرتکرار کنکور: فشار، کار، انرژی، گرما و جریان الکتریکی همگی کمیت‌های نرده‌ای (اسکالر) هستند!"
        />
      }
      metrics={
        kind === 'vector' ? (
          <>
            <MetricCard label="اندازه بردار" value={`${mag}`} unit="N" sublabel={`جهت: ${dirLabel}`} color="cyan" />
            <MetricCard label="مؤلفه‌ها" value={`(${fx.toFixed(1)}, ${fy.toFixed(1)})`} unit="N" color="emerald" />
          </>
        ) : (
          <>
            <MetricCard label="کمیت نرده‌ای" value={`${scalarVal}`} unit="kg" sublabel="نیازی به جهت ندارد" color="emerald" />
            <MetricCard label="نوع کمیت" value="اسکالر" sublabel="جمع جبری معمولی" color="indigo" />
          </>
        )
      }
    />
  );
};
