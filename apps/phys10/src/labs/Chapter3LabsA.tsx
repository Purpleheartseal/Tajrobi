import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
} from '../components/LabUI';
import { RichMathText } from '../components/MathTex';

/* =========================================================
   LAB 3-1: Kinetic Energy (K = 1/2 m v^2)
   ========================================================= */
export const Lab3_1: React.FC = () => {
  const [mass, setMass] = useState(800); // kg
  const [speedMs, setSpeedMs] = useState(15); // m/s

  const kmh = speedMs * 3.6;
  const kJoule = 0.5 * mass * speedMs * speedMs;
  const kKJ = kJoule / 1000;

  // Parabolic curve K(v) for current mass from v=0..30 m/s
  const maxK = 0.5 * 1600 * 30 * 30 / 1000; // 720 kJ
  const mapV = (v: number) => 60 + (v / 30) * 360;
  const mapK = (kj: number) => 185 - Math.min(1, kj / maxK) * 145;
  const curvePts = Array.from({ length: 31 }, (_, v) => {
    const kj = (0.5 * mass * v * v) / 1000;
    return `${mapV(v).toFixed(1)},${mapK(kj).toFixed(1)}`;
  }).join(' ');

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-2">
          <div className="text-center text-xs font-extrabold text-violet-700 dark:text-violet-300">
            <RichMathText text="نمودار سهموی انرژی جنبشی برحسب تندی ($K = \frac{1}{2}mv^2$) — رشد درجه‌دوم با تندی" />
          </div>
          <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
            {/* Axes */}
            <line x1="60" y1="185" x2="432" y2="185" stroke="#64748b" strokeWidth="2" />
            <line x1="60" y1="190" x2="60" y2="25" stroke="#64748b" strokeWidth="2" />
            <text x="435" y="189" fontSize="10.5" fontWeight="900" className="fill-slate-600 dark:fill-slate-300">v(m/s)</text>
            <text x="54" y="22" textAnchor="end" fontSize="10.5" fontWeight="900" className="fill-slate-600 dark:fill-slate-300">K(kJ)</text>

            {[0, 5, 10, 15, 20, 25, 30].map((v) => (
              <g key={v}>
                <line x1={mapV(v)} y1="181" x2={mapV(v)} y2="189" stroke="#94a3b8" />
                <text x={mapV(v)} y="203" textAnchor="middle" fontSize="9.5" className="fill-slate-500">{v}</text>
              </g>
            ))}

            {/* Parabola */}
            <polyline points={curvePts} fill="none" stroke="#7c3aed" strokeWidth="3.2" />

            {/* Drop lines for current point */}
            <line x1={mapV(speedMs)} y1={mapK(kKJ)} x2={mapV(speedMs)} y2="185" stroke="#8b5cf6" strokeDasharray="4 3" strokeWidth="1.8" />
            <line x1="60" y1={mapK(kKJ)} x2={mapV(speedMs)} y2={mapK(kKJ)} stroke="#8b5cf6" strokeDasharray="4 3" strokeWidth="1.8" />
            <circle cx={mapV(speedMs)} cy={mapK(kKJ)} r="7" fill="#7c3aed" stroke="#fff" strokeWidth="2.5" />

            {/* Callout */}
            <rect x="78" y="28" width="215" height="50" rx="12" className="fill-white/95 dark:fill-slate-800/95 stroke-violet-200 dark:stroke-violet-800" />
            <text x="185" y="49" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#7c3aed">
              K = {kKJ.toFixed(1)} kJ ({kmh.toFixed(0)} km/h)
            </text>
            <text x="185" y="67" textAnchor="middle" fontSize="9.5" fontWeight="700" className="fill-slate-500 dark:fill-slate-400">
              با دو برابر شدن v، انرژی جنبشی ۴ برابر می‌شود!
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <SliderControl label="جرم جسم (خودرو)" symbol="m" value={mass} min={200} max={1600} step={100} unit="kg" accentClass="text-violet-600" onChange={setMass} />
          <SliderControl label="تندی حرکت" symbol="v" value={speedMs} min={0} max={30} step={1} unit="m/s" accentClass="text-indigo-600" onChange={setSpeedMs} />
          <div className="rounded-xl bg-violet-50/70 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 p-3 text-xs leading-6">
            <RichMathText text={`تندی معادل برحسب کیلومتر بر ساعت: **${kmh.toFixed(1)} km/h**. اگر تندی ۲۰٪ افزایش یابد ($v_2 = 1.2 v$)، انرژی جنبشی ۴۴٪ زیاد شده و به **${(kKJ * 1.44).toFixed(1)} kJ** می‌رسد!`} />
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="فرمول زنده انرژی جنبشی (رابطه ۳-۱)"
          formulaTex="K = \frac{1}{2} m v^2"
          substitutedTex={`K = \\frac{1}{2} (${mass}) (${speedMs})^2 = ${kJoule.toLocaleString('en-US')}\\;\\text{J} = ${kKJ.toFixed(1)}\\;\\text{kJ}`}
          symbols={[
            { symbol: 'K', meaning: 'انرژی جنبشی (نرده‌ای و نامنفی)', unit: 'J' },
            { symbol: 'm', meaning: 'جرم جسم متحرک', unit: 'kg' },
            { symbol: 'v', meaning: 'تندی جسم در لحظه بررسی', unit: 'm/s' },
          ]}
          insight="انرژی جنبشی کمیتی نرده‌ای، همواره نامنفی و مستقل از جهت حرکت است؛ تنها به جرم و مربع تندی بستگی دارد."
        />
      }
      metrics={
        <>
          <MetricCard label="انرژی جنبشی" value={kKJ.toFixed(1)} unit="kJ" color="violet" />
          <MetricCard label="تندی خودرو" value={kmh.toFixed(0)} unit="km/h" sublabel={`${speedMs} m/s`} color="indigo" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 3-2: Work Done by a Constant Force (W = Fd cos θ)
   ========================================================= */
export const Lab3_2: React.FC = () => {
  const [force, setForce] = useState(120); // N
  const [theta, setTheta] = useState(60); // deg
  const [dist, setDist] = useState(10); // m
  const [fk, setFk] = useState(20); // N

  const rad = (theta * Math.PI) / 180;
  const fx = force * Math.cos(rad);
  const fy = force * Math.sin(rad);
  const wF = fx * dist;
  const wFk = -fk * dist;
  const wTotal = wF + wFk;

  const workSign =
    Math.abs(wF) < 1e-3 ? 'صفر (نیرو عمود بر جابه‌جایی)' : wF > 0 ? 'مثبت (در راستای حرکت)' : 'منفی (مخالف جهت حرکت)';

  const bx = 175;
  const by = 132;
  const vecLen = 40 + (force / 200) * 55;
  const ex = bx + Math.cos(rad) * vecLen;
  const ey = by - Math.sin(rad) * vecLen;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-2">
          <div className="text-center text-xs font-extrabold text-violet-700 dark:text-violet-300">
            تجزیه نیروی ثابت و محاسبه کار نیروهای وارد بر جعبه (شکل ۳-۳ کتاب)
          </div>
          <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
            {/* Floor */}
            <line x1="25" y1="162" x2="435" y2="162" stroke="#64748b" strokeWidth="3" />
            {/* Crate */}
            <rect x="135" y="108" width="80" height="54" rx="8" fill="#6366f1" stroke="#312e81" strokeWidth="2.5" />
            <text x="175" y="140" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#fff">جعبه</text>

            {/* Displacement arrow d */}
            <line x1="175" y1="186" x2={175 + dist * 13} y2="186" stroke="#10b981" strokeWidth="4" />
            <polygon points={`${175 + dist * 13 + 7},186 ${175 + dist * 13 - 4},180 ${175 + dist * 13 - 4},192`} fill="#10b981" />
            <text x={175 + dist * 6.5} y="206" textAnchor="middle" fontSize="11" fontWeight="900" fill="#059669">
              جابه‌جایی d = {dist} m →
            </text>

            {/* Applied Force F */}
            <line x1={bx} y1={by} x2={ex} y2={ey} stroke={wF > 0 ? '#0284c7' : wF < 0 ? '#ef4444' : '#f59e0b'} strokeWidth="4.5" strokeLinecap="round" />
            <circle cx={ex} cy={ey} r="5" fill={wF > 0 ? '#0284c7' : wF < 0 ? '#ef4444' : '#f59e0b'} />
            <text x={ex + (Math.cos(rad) >= 0 ? 10 : -10)} y={ey - 6} textAnchor={Math.cos(rad) >= 0 ? 'start' : 'end'} fontSize="11" fontWeight="900" fill="#0284c7">
              F = {force} N (θ={theta}°)
            </text>

            {/* F cos theta component */}
            <line x1={bx} y1={by} x2={ex} y2={by} stroke="#7c3aed" strokeWidth="2.5" strokeDasharray="4 3" />

            {/* Friction vector */}
            {fk > 0 && (
              <g>
                <line x1="135" y1="154" x2={135 - Math.min(85, fk * 1.1)} y2="154" stroke="#ef4444" strokeWidth="3.5" />
                <text x={130 - Math.min(85, fk * 1.1)} y="146" textAnchor="end" fontSize="10" fontWeight="900" fill="#dc2626">
                  f_k = {fk} N
                </text>
              </g>
            )}

            {/* Weight & Normal zero work labels */}
            <text x="360" y="42" textAnchor="middle" fontSize="10" fontWeight="800" className="fill-slate-500">
              W_N = 0 , W_mg = 0 (θ = 90°)
            </text>
            <text x="360" y="62" textAnchor="middle" fontSize="11" fontWeight="900" fill={wF > 0 ? '#059669' : wF < 0 ? '#dc2626' : '#d97706'}>
              کار نیروی F: {workSign}
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-3.5">
          <SliderControl label="اندازه نیروی ثابت" symbol="F" value={force} min={20} max={200} step={10} unit="N" accentClass="text-cyan-600" onChange={setForce} />
          <SliderControl label="زاویه نیرو با جابه‌جایی" symbol="\theta" value={theta} min={0} max={180} step={15} unit="°" accentClass="text-violet-600" onChange={setTheta} />
          <SliderControl label="اندازه جابه‌جایی" symbol="d" value={dist} min={2} max={16} step={1} unit="m" accentClass="text-emerald-600" onChange={setDist} />
          <SliderControl label="نیروی اصطکاک جنبشی" symbol="f_k" value={fk} min={0} max={80} step={5} unit="N" accentClass="text-rose-600" onChange={setFk} />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="فرمول زنده کار نیروی ثابت و کار کل (رابطه ۳-۳)"
          formulaTex="W_F = (F\cos\theta)\,d, \qquad W_t = W_F + W_{f_k} = F d\cos\theta - f_k d"
          substitutedTex={`W_F = (${force})(\\cos ${theta}^\\circ)(${dist}) = ${wF.toFixed(0)}\\;\\text{J}, \\quad W_t = ${wF.toFixed(0)} + (${wFk.toFixed(0)}) = ${wTotal.toFixed(0)}\\;\\text{J}`}
          symbols={[
            { symbol: 'W_F', meaning: 'کار نیروی ثابت $\\vec{F}$ (مثبت، صفر یا منفی)', unit: 'J' },
            { symbol: '\\theta', meaning: 'زاویه بین بردار نیرو و بردار جابه‌جایی', unit: '°' },
            { symbol: 'W_{f_k}', meaning: 'کار نیروی اصطکاک ($-f_k d$، همواره منفی)', unit: 'J' },
            { symbol: 'W_t', meaning: 'کار کل (جمع جبری کار همه نیروها)', unit: 'J' },
          ]}
          insight={`فقط مؤلفه موازی جابه‌جایی ($F\\cos\\theta = ${fx.toFixed(1)}\\;\\text{N}$) کار انجام می‌دهد و مؤلفه عمود ($F\\sin\\theta = ${fy.toFixed(1)}\\;\\text{N}$) کاری انجام نمی‌دهد!`}
        />
      }
      metrics={
        <>
          <MetricCard label="کار نیروی F" value={wF.toFixed(0)} unit="J" color={wF > 0 ? 'emerald' : wF < 0 ? 'rose' : 'amber'} />
          <MetricCard label="کار کل (W_t)" value={wTotal.toFixed(0)} unit="J" sublabel={`کار اصطکاک: ${wFk.toFixed(0)} J`} color="violet" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 3-3: Work-Energy Theorem (W_t = ΔK)
   ========================================================= */
export const Lab3_3: React.FC = () => {
  const [mass, setMass] = useState(4); // kg
  const [v1, setV1] = useState(6); // m/s
  const [fNet, setFNet] = useState(20); // N (-50 to +50)
  const [d, setD] = useState(5); // m

  const k1 = 0.5 * mass * v1 * v1;
  const wtRaw = fNet * d;
  const k2 = Math.max(0, k1 + wtRaw);
  const actualWt = k2 - k1;
  const v2 = Math.sqrt((2 * k2) / mass);
  const stoppedEarly = k1 + wtRaw < 0;
  const stopDist = fNet < 0 ? k1 / Math.abs(fNet) : Infinity;

  const maxBar = Math.max(250, k1, k2, Math.abs(actualWt));
  const hK1 = (k1 / maxBar) * 125;
  const hK2 = (k2 / maxBar) * 125;
  const hWt = (Math.abs(actualWt) / maxBar) * 125;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-2">
          <div className="text-center text-xs font-extrabold text-violet-700 dark:text-violet-300">
            <RichMathText text="قضیه کار–انرژی جنبشی ($W_t = K_2 - K_1$) — نمودار میله‌ای انتقال انرژی" />
          </div>
          <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
            <line x1="45" y1="175" x2="415" y2="175" stroke="#64748b" strokeWidth="2.5" />

            {/* Bar 1: K1 */}
            <rect x="85" y={175 - hK1} width="70" height={hK1} rx="8" fill="#0284c7" />
            <text x="120" y={168 - hK1} textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#0284c7">{k1.toFixed(0)} J</text>
            <text x="120" y="196" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">K₁ (اولیه)</text>

            <text x="178" y="128" textAnchor="middle" fontSize="18" fontWeight="900" className="fill-slate-400">
              {actualWt >= 0 ? '+' : '−'}
            </text>

            {/* Bar 2: Wt */}
            <rect x="200" y={175 - hWt} width="70" height={hWt} rx="8" fill={actualWt >= 0 ? '#10b981' : '#ef4444'} />
            <text x="235" y={168 - hWt} textAnchor="middle" fontSize="11.5" fontWeight="900" fill={actualWt >= 0 ? '#059669' : '#dc2626'}>
              {actualWt >= 0 ? `+${actualWt.toFixed(0)}` : actualWt.toFixed(0)} J
            </text>
            <text x="235" y="196" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">کار کل (W_t)</text>

            <text x="293" y="128" textAnchor="middle" fontSize="18" fontWeight="900" className="fill-slate-400">=</text>

            {/* Bar 3: K2 */}
            <rect x="315" y={175 - hK2} width="70" height={hK2} rx="8" fill="#7c3aed" />
            <text x="350" y={168 - hK2} textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#7c3aed">{k2.toFixed(0)} J</text>
            <text x="350" y="196" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">K₂ (نهایی)</text>

            <text x="230" y="25" textAnchor="middle" fontSize="11" fontWeight="900" fill={stoppedEarly ? '#dc2626' : '#4f46e5'}>
              {stoppedEarly
                ? `جسم پس از طی مسافت توقف ${stopDist.toFixed(1)} m کاملاً متوقف شد (v₂ = 0)!`
                : `تندی جسم از ${v1} m/s به ${v2.toFixed(2)} m/s تغییر کرد`}
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-3.5">
          <SliderControl label="جرم جسم" symbol="m" value={mass} min={1} max={10} step={1} unit="kg" accentClass="text-violet-600" onChange={setMass} />
          <SliderControl label="تندی اولیه" symbol="v_1" value={v1} min={0} max={14} step={1} unit="m/s" accentClass="text-cyan-600" onChange={setV1} />
          <SliderControl label="نیروی برآیند (مثبت=تندشونده، منفی=ترمز)" symbol="F_{\text{net}}" value={fNet} min={-40} max={40} step={5} unit="N" accentClass={fNet >= 0 ? 'text-emerald-600' : 'text-rose-600'} onChange={setFNet} />
          <SliderControl label="مسافت اعمال نیرو" symbol="d" value={d} min={1} max={10} step={1} unit="m" accentClass="text-indigo-600" onChange={setD} />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="قضیه کار و انرژی جنبشی (رابطه ۳-۴)"
          formulaTex="W_t = K_2 - K_1 = \frac{1}{2} m v_2^2 - \frac{1}{2} m v_1^2"
          substitutedTex={`${actualWt.toFixed(0)} = ${k2.toFixed(0)} - ${k1.toFixed(0)} \\implies v_2 = \\sqrt{\\frac{2(${k2.toFixed(0)})}{${mass}}} = ${v2.toFixed(2)}\\;\\text{m/s}`}
          symbols={[
            { symbol: 'W_t', meaning: 'کار کل نیروهای وارد بر جسم ($F_{\\text{net}} d$)', unit: 'J' },
            { symbol: 'K_1, K_2', meaning: 'انرژی جنبشی آغاز و پایان مسیر', unit: 'J' },
            { symbol: 'v_1, v_2', meaning: 'تندی اولیه و نهایی جسم', unit: 'm/s' },
          ]}
          insight="هرگاه $W_t > 0$ باشد تندی جسم زیاد، هرگاه $W_t < 0$ باشد تندی کم (مثل ترمز) و هرگاه $W_t = 0$ باشد تندی در ابتدا و انتها برابر است!"
        />
      }
      metrics={
        <>
          <MetricCard label="تندی نهایی (v₂)" value={v2.toFixed(2)} unit="m/s" color="violet" />
          <MetricCard label="تغییر انرژی جنبشی" value={`${actualWt >= 0 ? '+' : ''}${actualWt.toFixed(0)}`} unit="J" color={actualWt >= 0 ? 'emerald' : 'rose'} />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 3-4: Gravitational Potential Energy & Reference Level
   ========================================================= */
export const Lab3_4: React.FC = () => {
  const [mass, setMass] = useState(5); // kg
  const [y1, setY1] = useState(8); // m above ground
  const [y2, setY2] = useState(3); // m above ground
  const [origin, setOrigin] = useState<'ground' | 'mid' | 'top'>('ground');

  const g = 10;
  const originY = origin === 'ground' ? 0 : origin === 'mid' ? 5 : 10;
  const h1 = y1 - originY;
  const h2 = y2 - originY;
  const u1 = mass * g * h1;
  const u2 = mass * g * h2;
  const deltaU = u2 - u1;
  const wWeight = -deltaU;

  const mapY = (y: number) => 195 - (y / 12) * 165;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={origin}
              onChange={setOrigin}
              options={[
                { value: 'ground', label: 'مبدأ: سطح زمین (0 m)' },
                { value: 'mid', label: 'مبدأ: روی میز (5 m)' },
                { value: 'top', label: 'مبدأ: سقف (10 m)' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
            {/* Ground */}
            <line x1="35" y1={mapY(0)} x2="425" y2={mapY(0)} stroke="#475569" strokeWidth="3" />
            <text x="422" y={mapY(0) + 14} textAnchor="end" fontSize="9.5" fontWeight="700" className="fill-slate-500">سطح زمین</text>

            {/* Reference h = 0 dashed line */}
            <line x1="35" y1={mapY(originY)} x2="425" y2={mapY(originY)} stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="6 4" />
            <text x="44" y={mapY(originY) - 6} fontSize="10.5" fontWeight="900" fill="#d97706">
              خط مبدأ انتخابی (h = 0)
            </text>

            {/* Curved arbitrary path between pos 1 and pos 2 */}
            <path
              d={`M 145 ${mapY(y1)} C 215 ${mapY(Math.max(y1, y2) + 2)} 255 ${mapY(Math.min(y1, y2) - 1)} 315 ${mapY(y2)}`}
              fill="none"
              stroke="#8b5cf6"
              strokeWidth="2.5"
              strokeDasharray="5 3"
            />

            {/* Position 1 */}
            <circle cx="145" cy={mapY(y1)} r="10" fill="#0284c7" stroke="#fff" strokeWidth="2" />
            <text x="145" y={mapY(y1) - 16} textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#0284c7">
              نقطه ۱ (h₁={h1} m)
            </text>
            <text x="145" y={mapY(y1) + 22} textAnchor="middle" fontSize="10" fontWeight="800" fill="#0369a1">
              U₁ = {u1} J
            </text>

            {/* Position 2 */}
            <circle cx="315" cy={mapY(y2)} r="10" fill="#10b981" stroke="#fff" strokeWidth="2" />
            <text x="315" y={mapY(y2) - 16} textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#059669">
              نقطه ۲ (h₂={h2} m)
            </text>
            <text x="315" y={mapY(y2) + 22} textAnchor="middle" fontSize="10" fontWeight="800" fill="#047857">
              U₂ = {u2} J
            </text>

            <text x="230" y="20" textAnchor="middle" fontSize="11" fontWeight="900" fill="#7c3aed">
              با تغییر مبدأ، U₁ و U₂ عوض می‌شوند اما ΔU = {deltaU} J و W_وزن = {wWeight} J ثابت می‌مانند!
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-3.5">
          <SliderControl label="جرم جسم" symbol="m" value={mass} min={1} max={20} step={1} unit="kg" accentClass="text-violet-600" onChange={setMass} />
          <SliderControl label="ارتفاع نقطه آغاز (از زمین)" symbol="y_1" value={y1} min={0} max={10} step={1} unit="m" accentClass="text-cyan-600" onChange={setY1} />
          <SliderControl label="ارتفاع نقطه پایان (از زمین)" symbol="y_2" value={y2} min={0} max={10} step={1} unit="m" accentClass="text-emerald-600" onChange={setY2} />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="انرژی پتانسیل گرانشی و کار نیروی وزن (روابط ۳-۵ و ۳-۶)"
          formulaTex="U = mgh, \qquad W_{\text{وزن}} = -\Delta U = -(U_2 - U_1) = -mg(h_2 - h_1)"
          substitutedTex={`U_1 = ${u1}\\;\\text{J}, \\; U_2 = ${u2}\\;\\text{J} \\implies W_{\\text{وزن}} = -(${u2} - (${u1})) = ${wWeight}\\;\\text{J}`}
          symbols={[
            { symbol: 'U', meaning: 'انرژی پتانسیل گرانشی سامانه جسم–زمین', unit: 'J' },
            { symbol: '\\Delta U', meaning: 'تغییر انرژی پتانسیل (مستقل از مبدأ ارتفاع!)', unit: 'J' },
            { symbol: 'W_{\\text{وزن}}', meaning: 'کار نیروی وزن (مستقل از شکل مسیر!)', unit: 'J' },
          ]}
          insight="مبدأ ارتفاع ($h=0$) را هر کجا بگیرید، $W_{\text{وزن}}$ و $\Delta U$ دقیقاً ثابت می‌مانند. در حرکت به پایین $W_{\text{وزن}} > 0$ و به بالا $W_{\text{وزن}} < 0$ است."
        />
      }
      metrics={
        <>
          <MetricCard label="تغییر پتانسیل (ΔU)" value={`${deltaU > 0 ? '+' : ''}${deltaU}`} unit="J" color="violet" />
          <MetricCard label="کار نیروی وزن" value={`${wWeight > 0 ? '+' : ''}${wWeight}`} unit="J" sublabel="مستقل از مسیر و مبدأ" color={wWeight >= 0 ? 'emerald' : 'rose'} />
        </>
      }
    />
  );
};
