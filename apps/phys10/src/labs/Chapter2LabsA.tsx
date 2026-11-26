import React, { useState, useEffect } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
} from '../components/LabUI';

/* =========================================================
   LAB 2-1: States of Matter (Crystal/Amorphous, Liquid, Gas, Plasma)
   ========================================================= */
export const Lab2_1: React.FC = () => {
  const [stateType, setStateType] = useState<'crystal' | 'amorphous' | 'liquid' | 'gas' | 'plasma'>('crystal');
  const [temp, setTemp] = useState(300); // K
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => (t + 1) % 360), 90);
    return () => clearInterval(id);
  }, []);

  const infoMap = {
    crystal: {
      title: 'جامد بلورین (سردسازی آرام)',
      force: 'بسیار قوی',
      motion: 'نوسان بسیار کوچک در شبکه منظم سه‌بعدی',
      examples: 'الماس، یخ، نمک، فلزات',
    },
    amorphous: {
      title: 'جامد بی‌شکل / آمورف (سردسازی سریع)',
      force: 'قوی ولی نامنظم',
      motion: 'نوسان در جایگاه‌های نامنظم بدون الگوی بلوری',
      examples: 'شیشه، قیر، فلزات سریع‌سردشده',
    },
    liquid: {
      title: 'مایع (شاره تراکم‌ناپذیر)',
      force: 'متوسط',
      motion: 'لغزش ذرات روی هم؛ شکل ظرف ولی حجم معین',
      examples: 'آب، جیوه، روغن، الکل',
    },
    gas: {
      title: 'گاز (پدیده پخش بسیار سریع)',
      force: 'بسیار ضعیف (فواصل زیاد)',
      motion: 'حرکت کاتوره‌ای و سریع در کل حجم ظرف',
      examples: 'هوا، اکسیژن، بخار آب، هلیم',
    },
    plasma: {
      title: 'پلاسما (حالت چهارم ماده)',
      force: 'برهم‌کنش یون‌ها و الکترون‌های آزاد',
      motion: 'گاز بسیار داغ یونیده شده در دماهای خیلی بالا',
      examples: 'ستارگان، آذرخش، شفق قطبی، لامپ مهتابی',
    },
  }[stateType];

  const particles = Array.from({ length: 20 }, (_, i) => {
    const col = i % 5;
    const row = Math.floor(i / 5);
    const phase = tick * 0.14 + i * 1.1;
    if (stateType === 'crystal') {
      const jitter = (temp / 600) * 2.4;
      return {
        x: 110 + col * 58 + Math.sin(phase) * jitter,
        y: 55 + row * 38 + Math.cos(phase) * jitter,
        charge: 0,
      };
    }
    if (stateType === 'amorphous') {
      const ox = ((i * 37) % 29) - 14;
      const oy = ((i * 53) % 25) - 12;
      return {
        x: 112 + col * 56 + ox + Math.sin(phase) * 1.5,
        y: 56 + row * 36 + oy + Math.cos(phase) * 1.5,
        charge: 0,
      };
    }
    if (stateType === 'liquid') {
      return {
        x: 90 + ((col * 64 + Math.sin(phase * 0.7) * 22 + 280) % 280),
        y: 95 + row * 24 + Math.cos(phase * 0.8) * 9,
        charge: 0,
      };
    }
    // gas or plasma
    const speed = stateType === 'plasma' ? 1.8 : 1.0 + (temp - 200) / 500;
    return {
      x: 55 + ((i * 73 + tick * 4.2 * speed * (i % 2 === 0 ? 1 : -1) + 3500) % 350),
      y: 35 + ((i * 47 + tick * 3.1 * speed * (i % 3 === 0 ? 1 : -1) + 1500) % 150),
      charge: stateType === 'plasma' ? (i % 2 === 0 ? 1 : -1) : 0,
    };
  });

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={stateType}
              onChange={setStateType}
              options={[
                { value: 'crystal', label: 'جامد بلورین' },
                { value: 'amorphous', label: 'بی‌شکل' },
                { value: 'liquid', label: 'مایع' },
                { value: 'gas', label: 'گاز' },
                { value: 'plasma', label: 'پلاسما' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 215" className="w-full h-auto max-h-[235px]">
            <rect
              x="35"
              y="18"
              width="390"
              height="182"
              rx="16"
              fill={stateType === 'plasma' ? '#1e1b4b' : '#f8fafc'}
              className={stateType === 'plasma' ? '' : 'dark:fill-slate-900'}
              stroke={stateType === 'plasma' ? '#a855f7' : '#94a3b8'}
              strokeWidth="2.5"
            />

            {/* Liquid fill backdrop */}
            {stateType === 'liquid' && (
              <rect x="37" y="84" width="386" height="114" rx="14" fill="#38bdf8" fillOpacity="0.16" />
            )}

            {/* Crystal spring bonds */}
            {stateType === 'crystal' &&
              particles.map((p, i) => {
                const col = i % 5;
                const row = Math.floor(i / 5);
                const right = col < 4 ? particles[i + 1] : null;
                const down = row < 3 ? particles[i + 5] : null;
                return (
                  <g key={`b-${i}`} stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 2">
                    {right && <line x1={p.x} y1={p.y} x2={right.x} y2={right.y} />}
                    {down && <line x1={p.x} y1={p.y} x2={down.x} y2={down.y} />}
                  </g>
                );
              })}

            {/* Particles */}
            {particles.map((p, i) => (
              <g key={i}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={p.charge === -1 ? 6 : 10}
                  fill={
                    stateType === 'plasma'
                      ? p.charge > 0
                        ? '#f43f5e'
                        : '#38bdf8'
                      : stateType === 'crystal'
                      ? '#10b981'
                      : stateType === 'amorphous'
                      ? '#8b5cf6'
                      : stateType === 'liquid'
                      ? '#0284c7'
                      : '#f59e0b'
                  }
                  stroke="#fff"
                  strokeWidth="1.8"
                />
                {stateType === 'plasma' && (
                  <text x={p.x} y={p.y + 3.5} textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">
                    {p.charge > 0 ? '+' : '-'}
                  </text>
                )}
              </g>
            ))}
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
            {infoMap.title}
          </div>
          <SliderControl
            label="دمای محیط (جنبش ذرات و سرعت پخش)"
            symbol="T"
            value={temp}
            min={200}
            max={900}
            step={50}
            unit="K"
            accentClass="text-emerald-600 dark:text-emerald-400"
            onChange={setTemp}
          />
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 text-xs leading-6 space-y-1.5">
            <div><strong className="text-slate-800 dark:text-white">نیروی بین‌مولکولی:</strong> {infoMap.force}</div>
            <div><strong className="text-slate-800 dark:text-white">حرکت ذرات:</strong> {infoMap.motion}</div>
            <div><strong className="text-slate-800 dark:text-white">مثال‌های کتاب:</strong> {infoMap.examples}</div>
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="مقیاس اندازه ذرات و ویژگی‌های چهار حالت ماده"
          formulaTex="d_{\text{اتم}} \approx 1\;\text{\AA} = 10^{-10}\;\text{m}, \qquad v_{\text{پخش در گاز}} \gg v_{\text{پخش در مایع}}"
          substitutedTex={`\\text{دمای شبیه‌سازی: } T = ${temp}\\;\\text{K} \\quad (${temp - 273}^\\circ\\text{C})`}
          symbols={[
            { symbol: '\\text{\\AA}', meaning: 'آنگستروم ($10^{-10}\\;\\text{m}$)', unit: '10⁻¹⁰ m' },
            { symbol: 'T', meaning: 'دمای مطلق (تعیین‌کننده جنبش و سرعت پخش)', unit: 'K' },
          ]}
          insight="مایع‌ها و گازها هر دو «شاره» هستند. در سردسازی آرام جامد بلورین و در سردسازی سریع جامد بی‌شکل (آمورف) تشکیل می‌شود."
        />
      }
      metrics={
        <>
          <MetricCard label="حالت انتخابی" value={stateType === 'plasma' ? 'پلاسما' : stateType === 'gas' ? 'گاز' : stateType === 'liquid' ? 'مایع' : 'جامد'} sublabel={infoMap.force} color="emerald" />
          <MetricCard label="تراکم‌پذیری" value={stateType === 'gas' || stateType === 'plasma' ? 'بسیار زیاد' : 'ناچیز'} sublabel={stateType === 'gas' ? 'پخش بسیار سریع' : 'فواصل ذرات کم'} color="cyan" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 2-2: Intermolecular Forces, Surface Tension & Capillarity
   ========================================================= */
export const Lab2_2: React.FC = () => {
  const [liquid, setLiquid] = useState<'water' | 'mercury'>('water');
  const [diameter, setDiameter] = useState(2); // mm
  const [tempC, setTempC] = useState(20);
  const [detergent, setDetergent] = useState(false);

  // Height proportional to 1/d and decreases with temp or detergent
  const stFactor = (1 - (tempC - 20) * 0.004) * (detergent && liquid === 'water' ? 0.45 : 1);
  const hWater = (14.8 / diameter) * stFactor; // mm
  const hMercury = -(5.2 / diameter) * (1 - (tempC - 20) * 0.002); // mm
  const h = liquid === 'water' ? hWater : hMercury;

  const baseLevelY = 148;
  const colY = Math.max(32, Math.min(188, baseLevelY - h * 5.2));
  const tubeW = 12 + diameter * 5;
  const tubeX = 230 - tubeW / 2;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={liquid}
              onChange={setLiquid}
              options={[
                { value: 'water', label: 'آب در لوله شیشه‌ای تمیز (بالا رفتن)' },
                { value: 'mercury', label: 'جیوه در لوله شیشه‌ای (پایین رفتن)' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
            {/* Beaker */}
            <rect x="85" y="128" width="290" height="80" rx="10" fill="none" stroke="#64748b" strokeWidth="3" />
            <rect
              x="88"
              y={baseLevelY}
              width="284"
              height={205 - baseLevelY}
              rx="6"
              fill={liquid === 'water' ? '#38bdf8' : '#94a3b8'}
              fillOpacity={liquid === 'water' ? 0.45 : 0.7}
            />

            {/* Capillary Tube */}
            <rect
              x={tubeX}
              y="22"
              width={tubeW}
              height="168"
              fill="#ffffff"
              fillOpacity="0.85"
              stroke="#475569"
              strokeWidth="2.2"
            />
            {/* Liquid inside capillary */}
            <rect
              x={tubeX + 1.5}
              y={colY}
              width={tubeW - 3}
              height={188 - colY}
              fill={liquid === 'water' ? '#0284c7' : '#64748b'}
              fillOpacity="0.85"
            />

            {/* Meniscus curve */}
            {liquid === 'water' ? (
              <path
                d={`M ${tubeX + 1.5} ${colY - 5} Q 230 ${colY + 8} ${tubeX + tubeW - 1.5} ${colY - 5} L ${tubeX + tubeW - 1.5} ${colY + 4} L ${tubeX + 1.5} ${colY + 4} Z`}
                fill="#0284c7"
              />
            ) : (
              <path
                d={`M ${tubeX + 1.5} ${colY + 5} Q 230 ${colY - 8} ${tubeX + tubeW - 1.5} ${colY + 5} Z`}
                fill="#64748b"
              />
            )}

            {/* Height measurement arrow */}
            <line x1={tubeX + tubeW + 18} y1={baseLevelY} x2={tubeX + tubeW + 18} y2={colY} stroke="#ef4444" strokeWidth="2.5" />
            <text x={tubeX + tubeW + 26} y={(baseLevelY + colY) / 2 + 4} fontSize="11" fontWeight="900" fill="#dc2626">
              h = {h > 0 ? `+${h.toFixed(1)}` : h.toFixed(1)} mm
            </text>

            {/* Surface force annotation */}
            <text x="115" y="45" fontSize="10.5" fontWeight="900" fill={liquid === 'water' ? '#0284c7' : '#475569'}>
              {liquid === 'water' ? 'دگرچسبی > هم‌چسبی' : 'هم‌چسبی > دگرچسبی'}
            </text>
            <text x="115" y="64" fontSize="10" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">
              {liquid === 'water' ? 'سطح هلالی مقعر (ترکننده)' : 'سطح هلالی محدب (ترنکننده)'}
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <SliderControl
            label="قطر داخلی لوله مویین"
            symbol="d"
            value={diameter}
            min={0.5}
            max={4.0}
            step={0.5}
            unit="mm"
            accentClass="text-emerald-600 dark:text-emerald-400"
            onChange={setDiameter}
          />
          <SliderControl
            label="دمای مایع"
            symbol="\theta"
            value={tempC}
            min={10}
            max={80}
            step={10}
            unit="°C"
            accentClass="text-amber-600 dark:text-amber-400"
            onChange={setTempC}
          />
          {liquid === 'water' && (
            <button
              type="button"
              onClick={() => setDetergent((v) => !v)}
              className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                detergent
                  ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-400 text-amber-700 dark:text-amber-300'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              افزودن ماده شوینده (کاهش کشش سطحی): {detergent ? 'اضافه شد ✓' : 'آب خالص'}
            </button>
          )}
        </div>
      }
      formula={
        <LiveFormulaCard
          title="رابطه کیفی اثر مویینگی و کشش سطحی"
          formulaTex="h \propto \frac{1}{d}, \qquad \text{کشش سطحی } \downarrow \text{ با افزایش دما یا شوینده}"
          substitutedTex={
            liquid === 'water'
              ? `F_{\\text{دگرچسبی}} > F_{\\text{هم‌چسبی}} \\implies h = +${h.toFixed(1)}\\;\\text{mm} \\;\\;(d = ${diameter}\\;\\text{mm})`
              : `F_{\\text{هم‌چسبی}} > F_{\\text{دگرچسبی}} \\implies h = ${h.toFixed(1)}\\;\\text{mm} \\;\\;(d = ${diameter}\\;\\text{mm})`
          }
          symbols={[
            { symbol: 'h', meaning: 'میزان بالا رفتن (+) یا پایین رفتن (−) مایع', unit: 'mm' },
            { symbol: 'd', meaning: 'قطر داخلی لوله مویین (رابطه وارون با $h$)', unit: 'mm' },
            { symbol: 'F_{\\text{هم‌چسبی}}', meaning: 'جاذبه مولکول‌های همسان مایع', unit: 'N' },
            { symbol: 'F_{\\text{دگرچسبی}}', meaning: 'جاذبه مولکول‌های مایع و دیواره جامد', unit: 'N' },
          ]}
          insight="هرچه لوله مویین باریک‌تر باشد، ارتفاع صعود آب (یا افت جیوه) بیشتر است! همچنین افزودن شوینده یا گرم کردن آب کشش سطحی را کم می‌کند."
        />
      }
      metrics={
        <>
          <MetricCard label="جابه‌جایی سطح مایع" value={`${h > 0 ? '+' : ''}${h.toFixed(1)}`} unit="mm" color={liquid === 'water' ? 'cyan' : 'indigo'} />
          <MetricCard label="نوع سطح هلالی" value={liquid === 'water' ? 'مقعر' : 'محدب'} sublabel={liquid === 'water' ? 'شیشه را تر می‌کند' : 'شیشه را تر نمی‌کند'} color="emerald" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 2-3: Fluid Pressure, U-Tube & Hydraulic Lift (Pascal)
   ========================================================= */
export const Lab2_3: React.FC = () => {
  const [mode, setMode] = useState<'depth' | 'utube' | 'pascal'>('depth');

  // Depth mode
  const [rhoD, setRhoD] = useState(1000); // kg/m3
  const [depth, setDepth] = useState(10); // m
  const p0 = 101000; // Pa
  const g = 10;

  // U-Tube mode (Mercury + Liquid 2)
  const [rhoL2, setRhoL2] = useState(1000); // water default
  const [hL2, setHL2] = useState(34); // cm
  const rhoHg = 13600;
  const hHg = (rhoL2 * hL2) / rhoHg; // cm

  // Pascal mode
  const [r1, setR1] = useState(4); // cm
  const [r2, setR2] = useState(20); // cm
  const [f1, setF1] = useState(400); // N

  const pGauge = rhoD * g * depth;
  const pAbs = p0 + pGauge;

  const ratioArea = (r2 / r1) ** 2;
  const f2 = f1 * ratioArea;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'depth', label: 'فشار در عمق (P = P₀ + ρgh)' },
                { value: 'utube', label: 'لوله U شکل (ρ₁h₁ = ρ₂h₂)' },
                { value: 'pascal', label: 'بالابر هیدرولیکی (پاسکال)' },
              ]}
            />
          </div>

          {mode === 'depth' && (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              {/* Water tank */}
              <rect x="65" y="42" width="230" height="165" rx="8" fill="#38bdf8" fillOpacity="0.28" stroke="#0284c7" strokeWidth="2.5" />
              {/* Surface line */}
              <line x1="65" y1="42" x2="295" y2="42" stroke="#0284c7" strokeWidth="3" />
              <text x="180" y="30" textAnchor="middle" fontSize="11" fontWeight="900" className="fill-slate-600 dark:fill-slate-300">
                فشار جو P₀ = 101 kPa
              </text>

              {/* Probe at depth h */}
              {(() => {
                const py = 50 + (depth / 30) * 145;
                return (
                  <g>
                    <line x1="95" y1="42" x2="95" y2={py} stroke="#ef4444" strokeWidth="2.5" strokeDasharray="4 3" />
                    <text x="102" y={(42 + py) / 2 + 4} fontSize="11" fontWeight="900" fill="#dc2626">
                      h = {depth} m
                    </text>
                    <circle cx="180" cy={py} r="10" fill="#ef4444" stroke="#fff" strokeWidth="2.5" />
                    {/* Pressure arrows inward */}
                    <line x1="152" y1={py} x2="167" y2={py} stroke="#ef4444" strokeWidth="2" />
                    <line x1="208" y1={py} x2="193" y2={py} stroke="#ef4444" strokeWidth="2" />
                    <line x1="180" y1={py - 26} x2="180" y2={py - 13} stroke="#ef4444" strokeWidth="2" />
                    <line x1="180" y1={py + 26} x2="180" y2={py + 13} stroke="#ef4444" strokeWidth="2" />
                  </g>
                );
              })()}

              {/* Pressure Gauge readout */}
              <rect x="312" y="45" width="136" height="150" rx="14" className="fill-white/95 dark:fill-slate-800/95 stroke-slate-200 dark:stroke-slate-700" />
              <text x="380" y="70" textAnchor="middle" fontSize="10.5" fontWeight="800" className="fill-slate-500">فشار پیمانه‌ای (ρgh)</text>
              <text x="380" y="94" textAnchor="middle" fontSize="14" fontWeight="900" fill="#0284c7">{(pGauge / 1000).toFixed(1)} kPa</text>
              <line x1="328" y1="110" x2="432" y2="110" stroke="#e2e8f0" />
              <text x="380" y="132" textAnchor="middle" fontSize="10.5" fontWeight="800" className="fill-slate-500">فشار کل (مطلق)</text>
              <text x="380" y="158" textAnchor="middle" fontSize="15" fontWeight="900" fill="#059669">{(pAbs / 1000).toFixed(1)} kPa</text>
              <text x="380" y="180" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-slate-400">
                ≈ {(pAbs / 101000).toFixed(2)} atm
              </text>
            </svg>
          )}

          {mode === 'utube' && (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              {/* U-Tube outline */}
              <path
                d="M 135 28 L 135 165 Q 135 205 180 205 L 250 205 Q 295 205 295 165 L 295 28"
                fill="none"
                stroke="#475569"
                strokeWidth="36"
                strokeLinecap="butt"
              />
              <path
                d="M 135 28 L 135 165 Q 135 205 180 205 L 250 205 Q 295 205 295 165 L 295 28"
                fill="none"
                stroke="#f8fafc"
                strokeWidth="30"
              />

              {/* Mercury bottom fill */}
              {(() => {
                const baseLine = 152;
                const leftTop = Math.max(40, baseLine - hHg * 8);
                const rightTop = Math.max(34, baseLine - hL2 * 2.1);
                return (
                  <g>
                    {/* Mercury column */}
                    <path
                      d={`M 135 ${leftTop} L 135 165 Q 135 205 180 205 L 250 205 Q 295 205 295 165 L 295 ${baseLine}`}
                      fill="none"
                      stroke="#64748b"
                      strokeWidth="29"
                    />
                    {/* Liquid 2 on right branch */}
                    <line x1="295" y1={baseLine} x2="295" y2={rightTop} stroke="#0ea5e9" strokeWidth="29" />

                    {/* Isobar reference line A-B */}
                    <line x1="90" y1={baseLine} x2="345" y2={baseLine} stroke="#ef4444" strokeWidth="2" strokeDasharray="5 3" />
                    <circle cx="135" cy={baseLine} r="4.5" fill="#ef4444" />
                    <circle cx="295" cy={baseLine} r="4.5" fill="#ef4444" />
                    <text x="106" y={baseLine - 6} fontSize="11" fontWeight="900" fill="#dc2626">A</text>
                    <text x="322" y={baseLine - 6} fontSize="11" fontWeight="900" fill="#dc2626">B</text>

                    {/* Heights */}
                    <text x="82" y={(leftTop + baseLine) / 2 + 4} textAnchor="end" fontSize="11" fontWeight="900" fill="#475569">
                      h₁ = {hHg.toFixed(2)} cm
                    </text>
                    <text x="340" y={(rightTop + baseLine) / 2 + 4} fontSize="11" fontWeight="900" fill="#0284c7">
                      h₂ = {hL2} cm
                    </text>
                    <text x="215" y="24" textAnchor="middle" fontSize="11" fontWeight="900" fill="#dc2626">
                      خط هم‌تراز در جیوه: P_A = P_B
                    </text>
                  </g>
                );
              })()}
            </svg>
          )}

          {mode === 'pascal' && (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              {/* Hydraulic fluid U-chamber */}
              <path
                d="M 75 100 L 75 190 L 385 190 L 385 100 L 265 100 L 265 150 L 135 150 L 135 100 Z"
                fill="#10b981"
                fillOpacity="0.28"
                stroke="#059669"
                strokeWidth="2.5"
              />
              {/* Small piston left */}
              <rect x="75" y="88" width="60" height="14" rx="3" fill="#475569" />
              <line x1="105" y1="36" x2="105" y2="82" stroke="#ef4444" strokeWidth="4" />
              <polygon points="105,88 98,76 112,76" fill="#ef4444" />
              <text x="105" y="28" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#dc2626">
                F₁ = {f1} N (r₁={r1} cm)
              </text>

              {/* Big piston right */}
              <rect x="265" y="88" width="120" height="14" rx="3" fill="#475569" />
              <rect x="282" y="44" width="86" height="44" rx="8" fill="#0284c7" stroke="#0369a1" strokeWidth="2" />
              <text x="325" y="64" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#fff">
                نیروی بالابر
              </text>
              <text x="325" y="80" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#fde047">
                {f2.toFixed(0)} N
              </text>
              <text x="325" y="34" textAnchor="middle" fontSize="10.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                پیستون بزرگ (r₂={r2} cm)
              </text>

              <text x="230" y="213" textAnchor="middle" fontSize="11" fontWeight="900" fill="#059669">
                مزیت مکانیکی = (r₂/r₁)² = {ratioArea.toFixed(1)} برابر!
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        <div className="space-y-3.5">
          {mode === 'depth' && (
            <>
              <SliderControl label="عمق از سطح مایع" symbol="h" value={depth} min={0} max={30} step={1} unit="m" accentClass="text-cyan-600" onChange={setDepth} />
              <SliderControl label="چگالی مایع" symbol="\rho" value={rhoD} min={800} max={2000} step={100} unit="kg/m³" accentClass="text-emerald-600" onChange={setRhoD} />
            </>
          )}
          {mode === 'utube' && (
            <>
              <SliderControl label="چگالی مایع شاخه راست" symbol="\rho_2" value={rhoL2} min={600} max={2000} step={100} unit="kg/m³" accentClass="text-cyan-600" onChange={setRhoL2} />
              <SliderControl label="ارتفاع مایع شاخه راست" symbol="h_2" value={hL2} min={10} max={50} step={2} unit="cm" accentClass="text-indigo-600" onChange={setHL2} />
            </>
          )}
          {mode === 'pascal' && (
            <>
              <SliderControl label="شعاع پیستون کوچک" symbol="r_1" value={r1} min={2} max={8} step={1} unit="cm" onChange={setR1} />
              <SliderControl label="شعاع پیستون بزرگ" symbol="r_2" value={r2} min={10} max={30} step={2} unit="cm" accentClass="text-emerald-600" onChange={setR2} />
              <SliderControl label="نیروی ورودی" symbol="F_1" value={f1} min={100} max={1000} step={50} unit="N" accentClass="text-rose-600" onChange={setF1} />
            </>
          )}
        </div>
      }
      formula={
        <LiveFormulaCard
          title="فرمول زنده فشار در شاره‌ها"
          formulaTex={
            mode === 'depth'
              ? 'P = P_0 + \\rho g h'
              : mode === 'utube'
              ? '\\rho_{\\text{Hg}} h_1 = \\rho_2 h_2 \\implies h_1 = \\frac{\\rho_2}{\\rho_{\\text{Hg}}} h_2'
              : '\\frac{F_1}{A_1} = \\frac{F_2}{A_2} \\implies F_2 = F_1\\left(\\frac{r_2}{r_1}\\right)^2'
          }
          substitutedTex={
            mode === 'depth'
              ? `P = 101\\;\\text{kPa} + (${rhoD})(10)(${depth}) = ${(pAbs / 1000).toFixed(1)}\\;\\text{kPa}`
              : mode === 'utube'
              ? `h_1 = \\frac{${rhoL2}}{13600} \\times ${hL2} = ${hHg.toFixed(2)}\\;\\text{cm}`
              : `F_2 = ${f1} \\times \\left(\\frac{${r2}}{${r1}}\\right)^2 = ${f2.toFixed(0)}\\;\\text{N}`
          }
          symbols={[
            { symbol: 'P_0', meaning: 'فشار جو در سطح آزاد ($101\\;\\text{kPa}$)', unit: 'Pa' },
            { symbol: '\\rho', meaning: 'چگالی شاره همگن', unit: 'kg/m³' },
            { symbol: 'h', meaning: 'عمق عمودی یا ارتفاع ستون مایع', unit: 'm یا cm' },
            { symbol: 'A = \\pi r^2', meaning: 'مساحت مقطع پیستون دایره‌ای', unit: 'm²' },
          ]}
          insight="در لوله U شکل خط تراز $P_A = P_B$ حتماً باید درون مایع مشترک پایینی (جیوه) کشیده شود! در بالابر هیدرولیکی کار پیستون‌ها یکسان است ($F_1 d_1 = F_2 d_2$)."
        />
      }
      metrics={
        mode === 'depth' ? (
          <>
            <MetricCard label="فشار کل (مطلق)" value={(pAbs / 1000).toFixed(1)} unit="kPa" color="emerald" />
            <MetricCard label="فشار پیمانه‌ای" value={(pGauge / 1000).toFixed(1)} unit="kPa" color="cyan" />
          </>
        ) : mode === 'utube' ? (
          <>
            <MetricCard label="اختلاف ارتفاع جیوه" value={hHg.toFixed(2)} unit="cm" color="indigo" />
            <MetricCard label="نسبت چگالی‌ها" value={(rhoHg / rhoL2).toFixed(1)} sublabel="ρ_Hg / ρ₂" color="cyan" />
          </>
        ) : (
          <>
            <MetricCard label="نیروی خروجی" value={f2.toFixed(0)} unit="N" color="emerald" />
            <MetricCard label="تقویت نیرو" value={`${ratioArea.toFixed(1)}×`} sublabel="(r₂/r₁)²" color="amber" />
          </>
        )
      }
    />
  );
};
