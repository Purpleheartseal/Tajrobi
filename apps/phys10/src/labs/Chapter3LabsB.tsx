import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
} from '../components/LabUI';
import { RichMathText } from '../components/MathTex';

/* =========================================================
   LAB 3-5: Conservation of Mechanical Energy (Coaster & Pendulum)
   ========================================================= */
export const Lab3_5: React.FC = () => {
  const [mass, setMass] = useState(2); // kg
  const [h1, setH1] = useState(20); // m
  const [v1, setV1] = useState(0); // m/s
  const [posPct, setPosPct] = useState(50); // 0..100 along track

  const g = 10;
  // Track height function h(p) from h1 down to 0 at p=55%, up to 0.75*h1 at p=100%
  const trackH = (p: number) => {
    const t = p / 100;
    if (t <= 0.55) {
      const u = t / 0.55;
      return h1 * Math.cos((u * Math.PI) / 2) ** 2;
    }
    const u = (t - 0.55) / 0.45;
    return h1 * 0.75 * Math.sin((u * Math.PI) / 2) ** 2;
  };

  const hNow = trackH(posPct);
  const eMech = 0.5 * mass * v1 * v1 + mass * g * h1;
  const uNow = mass * g * hNow;
  const kNow = Math.max(0, eMech - uNow);
  const vNow = Math.sqrt((2 * kNow) / mass);

  const mapX = (p: number) => 45 + (p / 100) * 285;
  const mapY = (h: number) => 195 - (h / 25) * 155;
  const trackPts = Array.from({ length: 51 }, (_, i) => {
    const p = i * 2;
    return `${mapX(p).toFixed(1)},${mapY(trackH(p)).toFixed(1)}`;
  }).join(' ');

  const barMax = Math.max(1, eMech);
  const hBarU = (uNow / barMax) * 120;
  const hBarK = (kNow / barMax) * 120;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-2">
          <div className="text-center text-xs font-extrabold text-violet-700 dark:text-violet-300">
            <RichMathText text="پایستگی انرژی مکانیکی روی پیست بدون اصطکاک ($E = K + U = \text{ثابت}$)" />
          </div>
          <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
            {/* Ground */}
            <line x1="30" y1="195" x2="345" y2="195" stroke="#64748b" strokeWidth="2.5" />
            {/* Track */}
            <polyline points={trackPts} fill="none" stroke="#6366f1" strokeWidth="4" strokeLinecap="round" />

            {/* Cart */}
            <circle cx={mapX(posPct)} cy={mapY(hNow) - 7} r="9" fill="#f59e0b" stroke="#fff" strokeWidth="2.5" />
            <text x={mapX(posPct)} y={mapY(hNow) - 22} textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#d97706">
              v = {vNow.toFixed(1)} m/s
            </text>

            {/* Stacked Energy Bars on right */}
            <rect x="360" y="25" width="90" height="175" rx="12" className="fill-white/95 dark:fill-slate-800/95 stroke-slate-200 dark:stroke-slate-700" />
            <text x="405" y="44" textAnchor="middle" fontSize="10" fontWeight="900" fill="#4f46e5">E = {eMech.toFixed(0)} J</text>
            {/* U bar (bottom) */}
            <rect x="385" y={180 - hBarU} width="40" height={hBarU} rx="4" fill="#8b5cf6" />
            {/* K bar (stacked on top of U) */}
            <rect x="385" y={180 - hBarU - hBarK} width="40" height={hBarK} rx="4" fill="#06b6d4" />

            <text x="405" y="195" textAnchor="middle" fontSize="9.5" fontWeight="800" className="fill-slate-500">
              آبی: K | بنفش: U
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-3.5">
          <SliderControl label="موقعیت جسم روی مسیر" value={posPct} min={0} max={100} step={2} unit="%" accentClass="text-amber-600" onChange={setPosPct} />
          <SliderControl label="ارتفاع آغاز حرکت" symbol="h_1" value={h1} min={5} max={24} step={1} unit="m" accentClass="text-violet-600" onChange={setH1} />
          <SliderControl label="تندی اولیه" symbol="v_1" value={v1} min={0} max={12} step={2} unit="m/s" accentClass="text-cyan-600" onChange={setV1} />
          <SliderControl label="جرم جسم (تندی مستقل از m!)" symbol="m" value={mass} min={1} max={10} step={1} unit="kg" accentClass="text-indigo-600" onChange={setMass} />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="اصل پایستگی انرژی مکانیکی (روابط ۳-۷ و ۳-۸)"
          formulaTex="E = K_1 + U_1 = K_2 + U_2 \implies v_2 = \sqrt{v_1^2 + 2g(h_1 - h_2)}"
          substitutedTex={`K + U = ${kNow.toFixed(0)} + ${uNow.toFixed(0)} = ${eMech.toFixed(0)}\\;\\text{J}, \\quad v = ${vNow.toFixed(2)}\\;\\text{m/s}`}
          symbols={[
            { symbol: 'E', meaning: 'انرژی مکانیکی کل (در کل مسیر ثابت!)', unit: 'J' },
            { symbol: 'K', meaning: 'انرژی جنبشی لحظه‌ای ($\\frac{1}{2}mv^2$)', unit: 'J' },
            { symbol: 'U', meaning: 'انرژی پتانسیل گرانشی لحظه‌ای ($mgh$)', unit: 'J' },
          ]}
          insight="در نبود اصطکاک و مقاومت هوا، تغییر جرم $m$ اندازه $K$ و $U$ را تغییر می‌دهد اما هیچ اثری بر تندی $v$ در هیچ نقطه‌ای از مسیر ندارد!"
        />
      }
      metrics={
        <>
          <MetricCard label="تندی لحظه‌ای" value={vNow.toFixed(2)} unit="m/s" sublabel={`ارتفاع فعلی: ${hNow.toFixed(1)} m`} color="cyan" />
          <MetricCard label="انرژی مکانیکی کل" value={eMech.toFixed(0)} unit="J" sublabel={`K=${kNow.toFixed(0)} | U=${uNow.toFixed(0)}`} color="violet" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 3-6: Work & Internal Energy (Air Drag / Friction Loss)
   ========================================================= */
export const Lab3_6: React.FC = () => {
  const [mass, setMass] = useState(20); // kg
  const [h1, setH1] = useState(40); // m
  const [v1, setV1] = useState(10); // m/s
  const [lossPct, setLossPct] = useState(45); // % of E1 lost to internal energy

  const g = 10;
  const k1 = 0.5 * mass * v1 * v1;
  const u1 = mass * g * h1;
  const e1 = k1 + u1;
  const eInt = (lossPct / 100) * e1;
  const wf = -eInt;
  const e2 = e1 - eInt; // all K2 at ground (h2 = 0)
  const v2 = Math.sqrt((2 * e2) / mass);
  const v2NoDrag = Math.sqrt((2 * e1) / mass);

  const barScale = 125 / Math.max(1, e1);

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-2">
          <div className="text-center text-xs font-extrabold text-violet-700 dark:text-violet-300">
            سقوط بسته با مقاومت هوا (مثال ۳-۱۳ کتاب) — تبدیل انرژی مکانیکی به انرژی درونی
          </div>
          <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
            {/* Balloon + falling package left */}
            <circle cx="95" cy="48" r="24" fill="#f59e0b" stroke="#b45309" strokeWidth="2" />
            <line x1="85" y1="71" x2="90" y2="85" stroke="#475569" strokeWidth="1.5" />
            <line x1="105" y1="71" x2="100" y2="85" stroke="#475569" strokeWidth="1.5" />
            <rect x="86" y="85" width="18" height="14" rx="3" fill="#6366f1" />
            <line x1="95" y1="102" x2="95" y2="182" stroke="#94a3b8" strokeDasharray="4 3" strokeWidth="2" />
            <rect x="82" y="176" width="26" height="18" rx="4" fill="#6366f1" stroke="#312e81" strokeWidth="2" />
            <line x1="35" y1="194" x2="165" y2="194" stroke="#475569" strokeWidth="3" />
            <text x="95" y="212" textAnchor="middle" fontSize="10" fontWeight="900" fill="#4f46e5">
              v₂ = {v2.toFixed(1)} m/s (بدون هوا: {v2NoDrag.toFixed(1)})
            </text>

            {/* Energy Accounting Bars */}
            <line x1="190" y1="184" x2="435" y2="184" stroke="#64748b" strokeWidth="2" />

            {/* E1 bar = K1 + U1 */}
            <rect x="215" y={184 - u1 * barScale} width="55" height={u1 * barScale} rx="4" fill="#8b5cf6" />
            <rect x="215" y={184 - (u1 + k1) * barScale} width="55" height={k1 * barScale} rx="4" fill="#06b6d4" />
            <text x="242" y="199" textAnchor="middle" fontSize="10" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
              آغاز (E₁)
            </text>
            <text x="242" y={177 - e1 * barScale} textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#4f46e5">
              {(e1 / 1000).toFixed(1)} kJ
            </text>

            <text x="295" y="124" textAnchor="middle" fontSize="18" fontWeight="900" className="fill-slate-400">=</text>

            {/* E2 bar = K2 */}
            <rect x="315" y={184 - e2 * barScale} width="45" height={e2 * barScale} rx="4" fill="#06b6d4" />
            <text x="337" y="199" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#0284c7">E₂ = K₂</text>
            <text x="337" y={177 - e2 * barScale} textAnchor="middle" fontSize="10" fontWeight="900" fill="#0284c7">
              {(e2 / 1000).toFixed(1)} kJ
            </text>

            <text x="372" y="124" textAnchor="middle" fontSize="16" fontWeight="900" className="fill-slate-400">+</text>

            {/* ΔE_int bar */}
            <rect x="384" y={184 - eInt * barScale} width="45" height={eInt * barScale} rx="4" fill="#ef4444" />
            <text x="406" y="199" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#dc2626">ΔE_int</text>
            <text x="406" y={177 - eInt * barScale} textAnchor="middle" fontSize="10" fontWeight="900" fill="#dc2626">
              {(eInt / 1000).toFixed(1)} kJ
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-3.5">
          <SliderControl label="جرم بسته" symbol="m" value={mass} min={5} max={40} step={5} unit="kg" accentClass="text-violet-600" onChange={setMass} />
          <SliderControl label="ارتفاع رها شدن" symbol="h_1" value={h1} min={10} max={60} step={5} unit="m" accentClass="text-indigo-600" onChange={setH1} />
          <SliderControl label="تندی اولیه بسته" symbol="v_1" value={v1} min={0} max={20} step={2} unit="m/s" accentClass="text-cyan-600" onChange={setV1} />
          <SliderControl label="درصد انرژی تلف‌شده به مقاومت هوا" value={lossPct} min={0} max={80} step={5} unit="%" accentClass="text-rose-600" onChange={setLossPct} />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="کار نیروهای اتلافی و افزایش انرژی درونی"
          formulaTex="W_f = E_2 - E_1 = -\Delta E_{\text{int}} \implies E_1 = E_2 + \Delta E_{\text{int}}"
          substitutedTex={`W_f = ${(e2 / 1000).toFixed(2)} - ${(e1 / 1000).toFixed(2)} = ${(wf / 1000).toFixed(2)}\\;\\text{kJ} \\implies \\Delta E_{\\text{int}} = ${(eInt / 1000).toFixed(2)}\\;\\text{kJ}`}
          symbols={[
            { symbol: 'W_f', meaning: 'کار نیروی مقاومت هوا / اصطکاک (همواره منفی)', unit: 'J' },
            { symbol: 'E_1, E_2', meaning: 'انرژی مکانیکی آغاز و پایان حرکت', unit: 'J' },
            { symbol: '\\Delta E_{\\text{int}}', meaning: 'افزایش انرژی درونی جسم و محیط (انرژی تلف‌شده)', unit: 'J' },
          ]}
          insight="با حضور مقاومت هوا یا اصطکاک، انرژی مکانیکی کاهش می‌یابد اما **انرژی کل** سامانه منزوی ($E_2 + \Delta E_{\text{int}} = E_1$) همواره پایسته است!"
        />
      }
      metrics={
        <>
          <MetricCard label="کار مقاومت هوا (W_f)" value={(wf / 1000).toFixed(2)} unit="kJ" color="rose" />
          <MetricCard label="تندی برخورد به زمین" value={v2.toFixed(1)} unit="m/s" sublabel={`بدون مقاومت هوا: ${v2NoDrag.toFixed(1)} m/s`} color="cyan" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 3-7: Power & Efficiency (Pump & Sankey Energy Flow)
   ========================================================= */
export const Lab3_7: React.FC = () => {
  const [pInKw, setPInKw] = useState(15); // kW
  const [eta, setEta] = useState(70); // %
  const [height, setHeight] = useState(15); // m

  const g = 10;
  const pInW = pInKw * 1000;
  const pOutW = pInW * (eta / 100);
  const pLossW = pInW - pOutW;
  const pOutHp = pOutW / 746;
  const litersPerSec = pOutW / (g * height); // since 1 L water = 1 kg

  const outH = Math.max(12, (eta / 100) * 90);
  const lossH = Math.max(8, ((100 - eta) / 100) * 90);

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-2">
          <div className="text-center text-xs font-extrabold text-violet-700 dark:text-violet-300">
            طرح‌واره توان و بازده تلمبه آب (شکل ۳-۱۰ و مثال ۳-۱۶ کتاب)
          </div>
          <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
            {/* Input flow arrow */}
            <rect x="20" y="65" width="115" height="90" rx="10" fill="#6366f1" fillOpacity="0.2" stroke="#4f46e5" strokeWidth="2.5" />
            <text x="77" y="98" textAnchor="middle" fontSize="11" fontWeight="900" fill="#4338ca">توان ورودی</text>
            <text x="77" y="120" textAnchor="middle" fontSize="14" fontWeight="900" fill="#4338ca">{pInKw} kW</text>
            <text x="77" y="138" textAnchor="middle" fontSize="9.5" className="fill-slate-500">100%</text>

            {/* System box */}
            <rect x="155" y="55" width="95" height="110" rx="16" fill="#334155" stroke="#0f172a" strokeWidth="2.5" />
            <text x="202" y="102" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fff">سامانه تلمبه</text>
            <text x="202" y="126" textAnchor="middle" fontSize="14" fontWeight="900" fill="#34d399">η = {eta}%</text>

            {/* Useful Output Branch */}
            <rect x="272" y="34" width="168" height={outH} rx="10" fill="#10b981" fillOpacity="0.22" stroke="#059669" strokeWidth="2.5" />
            <text x="356" y={34 + outH / 2 - 4} textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#047857">
              توان مفید: {(pOutW / 1000).toFixed(2)} kW ({eta}%)
            </text>
            <text x="356" y={34 + outH / 2 + 12} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#059669">
              پمپاژ {litersPerSec.toFixed(1)} لیتر/ثانیه تا ارتفاع {height} m
            </text>

            {/* Loss Branch */}
            <rect x="272" y={194 - lossH} width="168" height={lossH} rx="10" fill="#ef4444" fillOpacity="0.2" stroke="#dc2626" strokeWidth="2.2" />
            <text x="356" y={194 - lossH / 2 + 4} textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#b91c1c">
              اتلاف گرمایی: {(pLossW / 1000).toFixed(2)} kW ({100 - eta}%)
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <SliderControl label="توان ورودی موتور تلمبه" symbol="P_{\text{ورودی}}" value={pInKw} min={5} max={30} step={1} unit="kW" accentClass="text-indigo-600" onChange={setPInKw} />
          <SliderControl label="بازده سامانه" symbol="\eta" value={eta} min={20} max={95} step={5} unit="%" accentClass="text-emerald-600" onChange={setEta} />
          <SliderControl label="ارتفاع مخزن آب" symbol="h" value={height} min={5} max={30} step={5} unit="m" accentClass="text-cyan-600" onChange={setHeight} />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="توان متوسط و بازده سامانه (روابط ۳-۹ و ۳-۱۰)"
          formulaTex="P_{\text{av}} = \frac{W}{\Delta t} = \frac{mgh}{\Delta t}, \qquad \eta = \frac{P_{\text{مفید}}}{P_{\text{ورودی}}} \times 100"
          substitutedTex={`P_{\\text{مفید}} = ${(eta / 100).toFixed(2)} \\times ${pInKw}\\;\\text{kW} = ${(pOutW / 1000).toFixed(2)}\\;\\text{kW} \\approx ${pOutHp.toFixed(1)}\\;\\text{hp}`}
          symbols={[
            { symbol: 'P_{\\text{av}}', meaning: 'توان متوسط (آهنگ انجام کار)', unit: 'W (J/s)' },
            { symbol: '\\eta', meaning: 'بازده سامانه (همواره کمتر از ۱۰۰٪)', unit: '%' },
            { symbol: '\\text{hp}', meaning: 'اسب‌بخار ($1\\;\\text{hp} = 746\\;\\text{W}$)', unit: '746 W' },
          ]}
          insight="هرچه بازده سامانه کمتر باشد، سهم بیشتری از انرژی ورودی به گرمای تلف‌شده (اصطکاک لوله و گرمایش موتور) تبدیل می‌شود!"
        />
      }
      metrics={
        <>
          <MetricCard label="آب پمپاژشده در ثانیه" value={litersPerSec.toFixed(1)} unit="L/s" sublabel={`تا ارتفاع ${height} m`} color="cyan" />
          <MetricCard label="توان مفید خروجی" value={(pOutW / 1000).toFixed(2)} unit="kW" sublabel={`معادل ${pOutHp.toFixed(1)} hp`} color="emerald" />
        </>
      }
    />
  );
};
