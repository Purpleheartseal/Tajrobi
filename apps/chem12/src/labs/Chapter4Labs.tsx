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
import { RichMathText } from '../components/MathTex';

/* =========================================================
   LAB 4-1: Activation Energy (Ea) & Catalytic Converter Visualizer
   ========================================================= */
export const Lab4_1: React.FC = () => {
  const [eaFwd, setEaFwd] = useState(200); // kJ
  const [deltaH, setDeltaH] = useState(-90); // kJ (-180..+100)
  const [useCat, setUseCat] = useState(true);
  const [catDrop, setCatDrop] = useState(70); // kJ reduction

  // Ensure Ea_fwd > max(0, deltaH) + 20 for physical validity
  const minEa = Math.max(40, deltaH + 30);
  const effEaFwd = Math.max(minEa, eaFwd);
  const effDrop = useCat ? Math.min(catDrop, effEaFwd - Math.max(15, deltaH + 10)) : 0;

  const eaFwdCat = effEaFwd - effDrop;
  const eaRev = effEaFwd - deltaH;
  const eaRevCat = eaRev - effDrop;

  // Map energy (-180..+450) to SVG y (205..28)
  const reactH = 120;
  const prodH = reactH + deltaH;
  const peakUncat = reactH + effEaFwd;
  const peakCat = reactH + eaFwdCat;

  const mapY = (e: number) => 205 - ((e + 120) / 620) * 172;
  const yR = mapY(reactH);
  const yP = mapY(prodH);
  const yPeak = mapY(peakUncat);
  const yPeakCat = mapY(peakCat);

  const curveUncat = `M 36 ${yR} L 105 ${yR} C 165 ${yR}, 180 ${yPeak}, 230 ${yPeak} C 280 ${yPeak}, 295 ${yP}, 355 ${yP} L 424 ${yP}`;
  const curveCat = `M 36 ${yR} L 105 ${yR} C 165 ${yR}, 180 ${yPeakCat}, 230 ${yPeakCat} C 280 ${yPeakCat}, 295 ${yP}, 355 ${yP} L 424 ${yP}`;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-amber-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <svg viewBox="0 0 460 242" className="w-full h-auto max-h-[255px]">
            {/* Axes */}
            <line x1="34" y1="216" x2="438" y2="216" stroke="#64748b" strokeWidth="2" />
            <line x1="34" y1="216" x2="34" y2="18" stroke="#64748b" strokeWidth="2" />
            <text x="42" y="28" fontSize="10" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">انرژی (kJ)</text>
            <text x="430" y="232" textAnchor="end" fontSize="10" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">پیشرفت واکنش</text>

            {/* Reference level lines */}
            <line x1="105" y1={yR} x2="345" y2={yR} stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 4" />
            <line x1="230" y1={yP} x2="365" y2={yP} stroke="#94a3b8" strokeWidth="1" strokeDasharray="4 4" />

            {/* Uncatalyzed Curve */}
            <path
              d={curveUncat}
              fill="none"
              stroke={useCat ? '#94a3b8' : '#d97706'}
              strokeWidth={useCat ? '2.5' : '3.5'}
              strokeDasharray={useCat ? '6 4' : undefined}
            />

            {/* Catalyzed Curve */}
            {useCat && (
              <path d={curveCat} fill="none" stroke="#10b981" strokeWidth="3.5" />
            )}

            {/* Ea_fwd arrow */}
            <line x1="214" y1={yR} x2="214" y2={useCat ? yPeakCat : yPeak} stroke="#10b981" strokeWidth="2.5" />
            <text x="196" y={(yR + (useCat ? yPeakCat : yPeak)) / 2} textAnchor="end" fontSize="9.5" fontWeight="900" fill="#059669">
              Ea(رفت) = {eaFwdCat} kJ
            </text>

            {/* Ea_rev arrow */}
            <line x1="248" y1={yP} x2="248" y2={useCat ? yPeakCat : yPeak} stroke="#6366f1" strokeWidth="2.2" />
            <text x="256" y={(yP + (useCat ? yPeakCat : yPeak)) / 2} fontSize="9.5" fontWeight="900" fill="#4f46e5">
              Ea(برگشت) = {eaRevCat} kJ
            </text>

            {/* Delta H vertical bracket */}
            <line x1="382" y1={yR} x2="382" y2={yP} stroke="#ef4444" strokeWidth="3" />
            <text x="390" y={(yR + yP) / 2 + 4} fontSize="10" fontWeight="900" fill="#dc2626">
              ΔH = {deltaH > 0 ? `+${deltaH}` : deltaH}
            </text>

            {/* Reactants & Products labels */}
            <text x="70" y={yR - 8} textAnchor="middle" fontSize="10" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
              واکنش‌دهنده‌ها
            </text>
            <text x="395" y={yP - 8} textAnchor="middle" fontSize="10" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
              فراورده‌ها
            </text>

            {/* Catalytic Converter Mini Banner */}
            <rect x="44" y="182" width="388" height="24" rx="8" fill="#fef3c7" className="dark:fill-amber-950/50" stroke="#f59e0b" strokeWidth="1" />
            <text x="238" y="198" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#b45309">
              مبدل کاتالیستی بنزینی (Pt / Pd / Rh): کاهش CO (5.99→0.61) و NO (1.04→0.04 g/km)
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setEaFwd(260);
                setDeltaH(-181);
                setUseCat(true);
                setCatDrop(90);
              }}
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-100 hover:bg-amber-200 dark:bg-amber-950 text-amber-800 dark:text-amber-200 cursor-pointer"
            >
              تجزیه 2NO (گرماده −181)
            </button>
            <button
              type="button"
              onClick={() => {
                setEaFwd(180);
                setDeltaH(80);
                setUseCat(true);
                setCatDrop(50);
              }}
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-indigo-100 hover:bg-indigo-200 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-200 cursor-pointer"
            >
              واکنش گرماگیر (+80)
            </button>
          </div>

          <SliderControl
            label="انرژی فعال‌سازی رفت (بدون کاتالیزگر)"
            symbol="E_{a,\text{رفت}}"
            value={effEaFwd}
            min={50}
            max={380}
            step={10}
            unit="kJ"
            accentClass="text-amber-600 dark:text-amber-400"
            onChange={setEaFwd}
          />

          <SliderControl
            label="آنتالپی واکنش"
            symbol="\Delta H"
            value={deltaH}
            min={-180}
            max={120}
            step={10}
            unit="kJ"
            accentClass="text-rose-600 dark:text-rose-400"
            onChange={setDeltaH}
          />

          <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={useCat}
              onChange={(e) => setUseCat(e.target.checked)}
              className="w-4 h-4 rounded accent-emerald-600"
            />
            افزودن کاتالیزگر مناسب (مسیر سبز با سد انرژی پایین‌تر)
          </label>

          {useCat && (
            <SliderControl
              label="کاهش سد انرژی توسط کاتالیزگر"
              symbol="\Delta E_a"
              value={effDrop}
              min={10}
              max={150}
              step={5}
              unit="kJ"
              accentClass="text-emerald-600 dark:text-emerald-400"
              onChange={setCatDrop}
            />
          )}
        </div>
      }
      formula={
        <LiveFormulaCard
          title="رابطه آنتالپی واکنش با انرژی فعال‌سازی رفت و برگشت"
          formulaTex="\Delta H = E_{a,\text{رفت}} - E_{a,\text{برگشت}} = E'_{a,\text{رفت}} - E'_{a,\text{برگشت}}"
          substitutedTex={`\\Delta H = ${effEaFwd} - ${eaRev} = ${eaFwdCat} - ${eaRevCat} = ${deltaH > 0 ? `+${deltaH}` : deltaH}\\;\\text{kJ} \\;(${deltaH < 0 ? '\\text{گرماده}' : deltaH > 0 ? '\\text{گرماگیر}' : '\\text{بی‌اثر گرمایی}'})`}
          symbols={[
            { symbol: '\\Delta H', meaning: 'آنتالپی واکنش (در حضور کاتالیزگر کاملاً ثابت می‌ماند!)', unit: 'kJ' },
            { symbol: 'E_{a,\\text{رفت}}', meaning: 'انرژی فعال‌سازی رفت (از واکنش‌دهنده تا قله)', unit: 'kJ' },
            { symbol: 'E_{a,\\text{برگشت}}', meaning: 'انرژی فعال‌سازی برگشت (از فراورده تا قله)', unit: 'kJ' },
            { symbol: '\\Delta E_a', meaning: 'مقدار کاهش یکسان انرژی فعال‌سازی رفت و برگشت توسط کاتالیزگر', unit: 'kJ' },
          ]}
          insight="توجه کنید: با تغییر اسلایدر کاتالیزگر، هم $E_{a,\text{رفت}}$ و هم $E_{a,\text{برگشت}}$ دقیقاً به یک اندازه ($-\Delta E_a$) کم می‌شوند و خط قرمز $\Delta H$ ذره‌ای تکان نمی‌خورد!"
        />
      }
      metrics={
        <>
          <MetricCard label="Ea رفت (نهایی)" value={`${eaFwdCat}`} unit="kJ" color="emerald" sublabel={useCat ? `کاهش: ${effDrop} kJ` : 'بدون کاتالیزگر'} />
          <MetricCard label="Ea برگشت (نهایی)" value={`${eaRevCat}`} unit="kJ" color="indigo" />
          <MetricCard label="آنتالپی ΔH" value={`${deltaH > 0 ? `+${deltaH}` : deltaH}`} unit="kJ" color={deltaH < 0 ? 'amber' : 'rose'} sublabel="مستقل از کاتالیزگر" />
          <MetricCard label="نوع واکنش" value={deltaH < 0 ? 'گرماده' : deltaH > 0 ? 'گرماگیر' : 'خنثی'} color="cyan" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 4-2: Haber Equilibrium & Concentration-Time Simulator
   ========================================================= */
export const Lab4_2: React.FC = () => {
  const [n2Init, setN2Init] = useState(0.5);
  const [h2Init, setH2Init] = useState(1.2);
  const [temp, setTemp] = useState(450); // °C
  const [hasCatalyst, setHasCatalyst] = useState(true);

  // K decreases strongly with T for exothermic Haber process
  // Calibrated near textbook: 200°C -> ~2.24, 400°C -> ~6.2e-4, 450°C -> ~2e-4
  const logK = 0.35 - ((temp - 200) / 200) * 3.55;
  const K = Math.pow(10, logK);

  // Solve extent x in [0, min(n2Init, h2Init/3)) where (2x)^2 / ((n2Init-x)(h2Init-3x)^3) = K
  const xMax = Math.min(n2Init, h2Init / 3) - 1e-6;
  let lo = 0;
  let hi = xMax;
  for (let i = 0; i < 45; i++) {
    const mid = (lo + hi) / 2;
    const q = (4 * mid * mid) / ((n2Init - mid) * Math.pow(h2Init - 3 * mid, 3));
    if (q < K) lo = mid;
    else hi = mid;
  }
  const xEq = (lo + hi) / 2;
  const n2Eq = n2Init - xEq;
  const h2Eq = h2Init - 3 * xEq;
  const nh3Eq = 2 * xEq;
  const yieldPct = Math.round((nh3Eq / (n2Eq + h2Eq + nh3Eq)) * 100);

  // Time constant faster with Fe catalyst
  const tau = hasCatalyst ? 1.6 : 4.2;
  const mapT = (t: number) => 46 + (t / 10) * 380;
  const mapC = (c: number) => 194 - (c / 1.6) * 150;

  const buildCurve = (c0: number, cEq: number) =>
    Array.from({ length: 41 }, (_, i) => {
      const t = i * 0.25;
      const c = cEq + (c0 - cEq) * Math.exp(-t / tau);
      return `${mapT(t).toFixed(1)},${mapC(c).toFixed(1)}`;
    }).join(' ');

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-amber-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <svg viewBox="0 0 460 240" className="w-full h-auto max-h-[255px]">
            {/* Axes */}
            <line x1="46" y1="196" x2="432" y2="196" stroke="#64748b" strokeWidth="2" />
            <line x1="46" y1="196" x2="46" y2="26" stroke="#64748b" strokeWidth="2" />
            <text x="54" y="34" fontSize="9.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">غلظت (mol/L)</text>
            <text x="428" y="212" textAnchor="end" fontSize="9.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">زمان (واحد دلخواه)</text>

            {/* Equilibrium reached dashed line */}
            <line
              x1={mapT(hasCatalyst ? 4.2 : 8.5)}
              y1="30"
              x2={mapT(hasCatalyst ? 4.2 : 8.5)}
              y2="196"
              stroke="#10b981"
              strokeWidth="1.8"
              strokeDasharray="5 4"
            />
            <text
              x={mapT(hasCatalyst ? 4.2 : 8.5)}
              y="22"
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="900"
              fill="#059669"
            >
              رسیدن به تعادل ({hasCatalyst ? 'سریع با Fe' : 'کُند بدون Fe'})
            </text>

            {/* Concentration curves */}
            <polyline points={buildCurve(h2Init, h2Eq)} fill="none" stroke="#0284c7" strokeWidth="3" />
            <polyline points={buildCurve(n2Init, n2Eq)} fill="none" stroke="#7c3aed" strokeWidth="3" />
            <polyline points={buildCurve(0, nh3Eq)} fill="none" stroke="#d97706" strokeWidth="3.2" />

            {/* End labels */}
            <text x="434" y={mapC(h2Eq) + 3} fontSize="9" fontWeight="900" fill="#0284c7">H₂</text>
            <text x="434" y={mapC(n2Eq) + 3} fontSize="9" fontWeight="900" fill="#7c3aed">N₂</text>
            <text x="434" y={mapC(nh3Eq) + 3} fontSize="9" fontWeight="900" fill="#d97706">NH₃</text>

            {/* Condenser info strip */}
            <rect x="46" y="216" width="386" height="20" rx="6" fill="#e0f2fe" className="dark:fill-sky-950/50" />
            <text x="239" y="229" textAnchor="middle" fontSize="9" fontWeight="800" fill="#0369a1">
              سردکننده هابر (−40°C): مایع کردن NH₃ (−33°C) و بازگرداندن N₂ (−196°C) و H₂ (−253°C)
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <SliderControl
            label="غلظت اولیه نیتروژن"
            symbol="[\text{N}_2]_0"
            value={n2Init}
            min={0.2}
            max={1.0}
            step={0.1}
            unit="mol/L"
            accentClass="text-violet-600 dark:text-violet-400"
            onChange={setN2Init}
          />
          <SliderControl
            label="غلظت اولیه هیدروژن"
            symbol="[\text{H}_2]_0"
            value={h2Init}
            min={0.5}
            max={1.5}
            step={0.1}
            unit="mol/L"
            accentClass="text-cyan-600 dark:text-cyan-400"
            onChange={setH2Init}
          />
          <SliderControl
            label="دمای راکتور (اثر بر K)"
            symbol="T"
            value={temp}
            min={200}
            max={500}
            step={25}
            unit="°C"
            accentClass="text-amber-600 dark:text-amber-400"
            onChange={setTemp}
          />
          <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={hasCatalyst}
              onChange={(e) => setHasCatalyst(e.target.checked)}
              className="w-4 h-4 rounded accent-emerald-600"
            />
            <RichMathText text="حضور کاتالیزگر آهن ($\\text{Fe(s)}$) — تسریع رسیدن به تعادل بدون تغییر $K$" />
          </label>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="عبارت ثابت تعادل فرایند هابر در دمای انتخابی"
          formulaTex="K = \frac{[\text{NH}_3]^2}{[\text{N}_2][\text{H}_2]^3}"
          substitutedTex={`K(${temp}^\\circ\\text{C}) = \\frac{(${nh3Eq.toFixed(3)})^2}{(${n2Eq.toFixed(3)})(${h2Eq.toFixed(3)})^3} \\approx ${formatSci(K, 2)}`}
          symbols={[
            { symbol: 'K', meaning: 'ثابت تعادل هابر (با افزایش دما به‌شدت کاهش می‌یابد)', unit: 'L²/mol²' },
            { symbol: '[\\text{NH}_3]', meaning: 'غلظت تعادلی آمونیاک تولیدشده', unit: 'mol/L' },
            { symbol: '[\\text{N}_2], [\\text{H}_2]', meaning: 'غلظت تعادلی واکنش‌دهنده‌های باقی‌مانده', unit: 'mol/L' },
          ]}
          insight="تیک کاتالیزگر آهن را بزنید و بردارید: کاتالیزگر تنها **زمان رسیدن به تعادل** را کوتاه می‌کند و غلظت‌های نهایی تعادلی و مقدار $K$ را هیچ تغییری نمی‌دهد!"
        />
      }
      metrics={
        <>
          <MetricCard label="ثابت تعادل K" value={formatSciPlain(K, 2)} color="amber" />
          <MetricCard label="غلظت تعادلی NH₃" value={nh3Eq.toFixed(3)} unit="M" color="emerald" />
          <MetricCard label="درصد مولی NH₃" value={`${yieldPct}%`} color="indigo" />
          <MetricCard label="شرایط بهینه هابر" value="450°C / 200atm" color="cyan" sublabel="با کاتالیزگر Fe (≈28%)" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 4-3: Interactive Le Chatelier Disturbance Chamber
   ========================================================= */
type EqSystemId = 'haber' | 'so3' | 'hi';
type DisturbanceId = 'none' | 'addR' | 'remP' | 'compV' | 'expV' | 'heat' | 'cool' | 'cat';

const EQ_SYSTEMS = {
  haber: {
    label: 'هابر (گرماده، 4→2)',
    eqTex: '\\text{N}_2(\\text{g}) + 3\\text{H}_2(\\text{g}) \\rightleftharpoons 2\\text{NH}_3(\\text{g}) \\quad (\\Delta H < 0)',
    exo: true,
    deltaN: -2,
  },
  so3: {
    label: 'تجزیه SO₃ (گرماگیر، 2→3)',
    eqTex: '2\\text{SO}_3(\\text{g}) \\rightleftharpoons 2\\text{SO}_2(\\text{g}) + \\text{O}_2(\\text{g}) \\quad (\\Delta H > 0)',
    exo: false,
    deltaN: 1,
  },
  hi: {
    label: 'تولید HI (Δn = 0)',
    eqTex: '\\text{H}_2(\\text{g}) + \\text{I}_2(\\text{g}) \\rightleftharpoons 2\\text{HI}(\\text{g}) \\quad (\\Delta n_{\\text{gas}} = 0)',
    exo: false,
    deltaN: 0,
  },
} as const;

export const Lab4_3: React.FC = () => {
  const [sysId, setSysId] = useState<EqSystemId>('haber');
  const [dist, setDist] = useState<DisturbanceId>('compV');

  const sys = EQ_SYSTEMS[sysId];

  // Determine shift direction ('right' | 'left' | 'none') and K change ('up' | 'down' | 'same')
  let shift: 'right' | 'left' | 'none' = 'none';
  let kChange: 'up' | 'down' | 'same' = 'same';
  let reason = 'سامانه در حالت تعادل اولیه قرار دارد (سرعت رفت = سرعت برگشت).';

  if (dist === 'addR') {
    shift = 'right';
    reason = 'افزایش غلظت واکنش‌دهنده در دمای ثابت → جابه‌جایی به راست (مصرف ماده اضافه‌شده)؛ K ثابت می‌ماند.';
  } else if (dist === 'remP') {
    shift = 'right';
    reason = 'کاهش غلظت فراورده در دمای ثابت → جابه‌جایی به راست (تولید مجدد فراورده)؛ K ثابت می‌ماند.';
  } else if (dist === 'compV') {
    if (sys.deltaN < 0) {
      shift = 'right';
      reason = 'کاهش حجم (افزایش فشار) → جابه‌جایی به سمت شمار مول‌های گازی کمتر (راست)؛ K ثابت می‌ماند.';
    } else if (sys.deltaN > 0) {
      shift = 'left';
      reason = 'کاهش حجم (افزایش فشار) → جابه‌جایی به سمت شمار مول‌های گازی کمتر (چپ)؛ K ثابت می‌ماند.';
    } else {
      shift = 'none';
      reason = 'چون Δn_gas = 0 است، کاهش حجم تعادل را جابه‌جا نمی‌کند (مول‌ها ثابت اما غلظت همه گازها زیاد می‌شود)؛ K ثابت است.';
    }
  } else if (dist === 'expV') {
    if (sys.deltaN < 0) {
      shift = 'left';
      reason = 'افزایش حجم (کاهش فشار) → جابه‌جایی به سمت شمار مول‌های گازی بیشتر (چپ)؛ K ثابت می‌ماند.';
    } else if (sys.deltaN > 0) {
      shift = 'right';
      reason = 'افزایش حجم (کاهش فشار) → جابه‌جایی به سمت شمار مول‌های گازی بیشتر (راست)؛ K ثابت می‌ماند.';
    } else {
      shift = 'none';
      reason = 'چون Δn_gas = 0 است، افزایش حجم تعادل را جابه‌جا نمی‌کند (مول‌ها ثابت اما غلظت‌ها کم می‌شوند)؛ K ثابت است.';
    }
  } else if (dist === 'heat') {
    if (sys.exo) {
      shift = 'left';
      kChange = 'down';
      reason = 'واکنش گرماده است: افزایش دما تعادل را در جهت گرماگیر (برگشت / چپ) می‌راند و ثابت تعادل K را کاهش می‌دهد!';
    } else {
      shift = 'right';
      kChange = 'up';
      reason = 'واکنش گرماگیر است: افزایش دما تعادل را در جهت گرماگیر (رفت / راست) می‌راند و ثابت تعادل K را افزایش می‌دهد!';
    }
  } else if (dist === 'cool') {
    if (sys.exo) {
      shift = 'right';
      kChange = 'up';
      reason = 'واکنش گرماده است: کاهش دما تعادل را در جهت گرماده (رفت / راست) می‌راند و ثابت تعادل K را افزایش می‌دهد!';
    } else {
      shift = 'left';
      kChange = 'down';
      reason = 'واکنش گرماگیر است: کاهش دما تعادل را در جهت گرماده (برگشت / چپ) می‌راند و ثابت تعادل K را کاهش می‌دهد!';
    }
  } else if (dist === 'cat') {
    shift = 'none';
    kChange = 'same';
    reason = 'کاتالیزگر سرعت رفت و برگشت را به یک اندازه زیاد می‌کند؛ تعادل جابه‌جا نمی‌شود و K ثابت می‌ماند!';
  }

  const pistonY = dist === 'compV' ? 96 : dist === 'expV' ? 42 : 68;
  const chamberColor = dist === 'heat' ? '#fee2e2' : dist === 'cool' ? '#dbeafe' : '#f8fafc';

  // Simple reactant/product concentration trace before & after t0 (x=295)
  const rAfter =
    dist === 'addR' ? 76 : dist === 'compV' ? (shift === 'right' ? 88 : 74) : shift === 'right' ? 116 : shift === 'left' ? 78 : 98;
  const pAfter =
    dist === 'remP' ? 156 : dist === 'compV' ? (shift === 'right' ? 114 : 132) : shift === 'right' ? 122 : shift === 'left' ? 164 : 144;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-amber-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <svg viewBox="0 0 460 236" className="w-full h-auto max-h-[250px]">
            {/* Left: Gas Piston Cylinder */}
            <rect x="26" y="34" width="146" height="176" rx="8" fill={chamberColor} stroke="#475569" strokeWidth="2.5" />
            {/* Movable Piston */}
            <rect x="28" y={pistonY} width="142" height="14" fill="#64748b" />
            <rect x="92" y="14" width="14" height={pistonY - 14} fill="#94a3b8" />
            <text x="99" y={pistonY + 10.5} textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#fff">پیستون</text>

            {/* Gas particles inside chamber */}
            {Array.from({ length: 10 }).map((_, i) => {
              const isProd = i < (shift === 'right' ? 7 : shift === 'left' ? 3 : 5);
              const px = 44 + (i % 5) * 26;
              const py = pistonY + 28 + Math.floor(i / 5) * ((188 - pistonY) / 2.2);
              return (
                <circle
                  key={i}
                  cx={px}
                  cy={Math.min(196, py)}
                  r="6"
                  fill={isProd ? '#d97706' : '#0284c7'}
                  opacity="0.88"
                />
              );
            })}
            <text x="99" y="226" textAnchor="middle" fontSize="9.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
              آبی = واکنش‌دهنده | نارنجی = فراورده
            </text>

            {/* Right: Shift Verdict & Concentration Profile */}
            <rect x="192" y="20" width="250" height="62" rx="14" fill="#ffffff" className="dark:fill-slate-800/80" stroke={shift === 'right' ? '#10b981' : shift === 'left' ? '#ef4444' : '#64748b'} strokeWidth="2" />
            <text x="317" y="45" textAnchor="middle" fontSize="13" fontWeight="900" fill={shift === 'right' ? '#059669' : shift === 'left' ? '#dc2626' : '#475569'}>
              {shift === 'right'
                ? 'جابه‌جایی به سمت رفت (راست ⟶)'
                : shift === 'left'
                ? 'جابه‌جایی به سمت برگشت (چپ ⟵)'
                : 'بدون جابه‌جایی تعادل (⇌)'}
            </text>
            <text x="317" y="68" textAnchor="middle" fontSize="10.5" fontWeight="800" fill={kChange === 'up' ? '#059669' : kChange === 'down' ? '#dc2626' : '#4f46e5'}>
              ثابت تعادل K: {kChange === 'up' ? 'افزایش می‌یابد ▲' : kChange === 'down' ? 'کاهش می‌یابد ▼' : 'کاملاً ثابت می‌ماند (=)'}
            </text>

            {/* Mini Concentration-Time Disturbance Graph */}
            <rect x="192" y="94" width="250" height="116" rx="14" fill="#ffffff" className="dark:fill-slate-800/80" stroke="#cbd5e1" strokeWidth="1.5" />
            <line x1="295" y1="102" x2="295" y2="202" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="295" y="206" textAnchor="middle" fontSize="8.5" fontWeight="800" className="fill-slate-500">اعمال تغییر</text>

            {/* Reactant curve */}
            <path
              d={`M 206 122 L 295 122 ${dist === 'addR' ? 'L 297 104' : dist === 'compV' ? 'L 297 106' : ''} Q 340 ${rAfter + 22} 428 ${rAfter + 22}`}
              fill="none"
              stroke="#0284c7"
              strokeWidth="2.8"
            />
            {/* Product curve */}
            <path
              d={`M 206 164 L 295 164 ${dist === 'remP' ? 'L 297 184' : dist === 'compV' ? 'L 297 148' : ''} Q 340 ${pAfter + 18} 428 ${pAfter + 18}`}
              fill="none"
              stroke="#d97706"
              strokeWidth="2.8"
            />
            <text x="210" y="114" fontSize="8.5" fontWeight="900" fill="#0284c7">واکنش‌دهنده</text>
            <text x="210" y="182" fontSize="8.5" fontWeight="900" fill="#d97706">فراورده</text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-slate-600 dark:text-slate-300">انتخاب سامانه تعادلی گازی:</div>
            <SegmentedButtons
              value={sysId}
              onChange={setSysId}
              options={[
                { value: 'haber', label: 'هابر (گرماده)' },
                { value: 'so3', label: '2SO₃ (گرماگیر)' },
                { value: 'hi', label: 'HI (Δn = 0)' },
              ]}
            />
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-bold text-slate-600 dark:text-slate-300">اعمال عامل برهم‌زننده تعادل:</div>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  ['addR', '+ افزودن واکنش‌دهنده'],
                  ['remP', '− حذف فراورده'],
                  ['compV', '⬇ کاهش حجم (فشار ↑)'],
                  ['expV', '⬆ افزایش حجم (فشار ↓)'],
                  ['heat', '🔥 افزایش دما'],
                  ['cool', '❄️ کاهش دما'],
                  ['cat', '⚡ افزودن کاتالیزگر'],
                  ['none', '↺ حالت تعادل اولیه'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDist(id)}
                  className={`px-2.5 py-2 rounded-xl text-xs font-bold border text-right transition-all cursor-pointer ${
                    dist === id
                      ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
            {reason}
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="پیش‌بینی جهت جابه‌جایی تعادل و وضعیت K"
          formulaTex={sys.eqTex}
          substitutedTex={`\\Delta n_{\\text{gas}} = ${sys.deltaN} \\;\\Rightarrow\\; \\text{جهت: } ${shift === 'right' ? '\\text{رفت (⟶)}' : shift === 'left' ? '\\text{برگشت (⟵)}' : '\\text{ثابت (⇌)}'}, \\quad K: ${kChange === 'up' ? '\\text{افزایش}' : kChange === 'down' ? '\\text{کاهش}' : '\\text{ثابت}'}`}
          symbols={[
            { symbol: '\\Delta n_{\\text{gas}}', meaning: 'تفاوت شمار مول گازهای فراورده منهای واکنش‌دهنده', unit: 'mol' },
            { symbol: '\\Delta H', meaning: 'علامت آنتالپی (تعیین‌کننده جهت واکنش با تغییر دما)', unit: 'kJ' },
            { symbol: 'K', meaning: 'ثابت تعادل (فقط با تغییر **دما** عوض می‌شود!)', unit: 'وابسته به Δn' },
          ]}
          insight="مهم‌ترین کلید تست‌های لوشاتلیه: از میان همه عوامل (غلظت، حجم، فشار، دما و کاتالیزگر)، **تنها تغییر دما** می‌تواند عدد ثابت تعادل $K$ را تغییر دهد!"
        />
      }
      metrics={
        <>
          <MetricCard label="جهت جابه‌جایی" value={shift === 'right' ? 'رفت (⟶)' : shift === 'left' ? 'برگشت (⟵)' : 'بدون تغییر'} color={shift === 'right' ? 'emerald' : shift === 'left' ? 'rose' : 'indigo'} />
          <MetricCard label="تغییر ثابت K" value={kChange === 'up' ? 'افزایش ▲' : kChange === 'down' ? 'کاهش ▼' : 'ثابت (=)'} color={kChange === 'same' ? 'cyan' : 'amber'} />
          <MetricCard label="تغییر مول گازی Δn" value={`${sys.deltaN}`} color="violet" />
          <MetricCard label="نوع حرارتی" value={sys.exo ? 'گرماده (ΔH<0)' : 'گرماگیر (ΔH>0)'} color="rose" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 4-4: Chemical Technology Value Chain & PET Synthesis/Recycling
   ========================================================= */
const PET_STAGES = [
  {
    id: 0,
    short: '۱. خوراک خام',
    title: 'جداسازی خوراک‌های پتروشیمی از نفت خام و گاز طبیعی',
    eq: '\\text{نفت خام / گاز طبیعی} \\longrightarrow \\text{C}_2\\text{H}_4\\;(\\text{اتن}) + \\text{پارازایلن} + \\text{CH}_4',
    oxInfo: 'مواد اولیه هیدروکربنی و ارزان (ارزش افزوده خام‌فروشی بسیار پایین)',
    valueMult: 1,
    detail: 'ترفتالیک اسید و اتیلن گلیکول در نفت خام وجود ندارند؛ اما اتن و پارازایلن از پالایش نفت خام به دست می‌آیند.',
  },
  {
    id: 1,
    short: '۲. ترفتالیک اسید',
    title: 'اکسایش پارازایلن به ترفتالیک اسید (اسید دوعاملی)',
    eq: '\\text{CH}_3\\text{–C}_6\\text{H}_4\\text{–CH}_3 \\xrightarrow{\\text{KMnO}_4\\text{ غلیظ / گرما یا }\\text{O}_2} \\text{HOOC–C}_6\\text{H}_4\\text{–COOH}',
    oxInfo: 'کربن متیل: −3 → +3 (+6 واحد اکسایش) | منگنز: +7 → +4 (−3 واحد کاهش)',
    valueMult: 4.5,
    detail: 'این واکنش انرژی فعال‌سازی زیادی دارد؛ در آزمایشگاه با KMnO₄ غلیظ و گرما و در صنعت با اکسیژن هوا و کاتالیزگر انجام می‌شود.',
  },
  {
    id: 2,
    short: '۳. اتیلن گلیکول',
    title: 'اکسایش اتن به اتیلن گلیکول (الکل دوعاملی / ضدیخ)',
    eq: '\\text{CH}_2\\text{=CH}_2 \\xrightarrow{\\text{KMnO}_4\\text{ آبی رقیق}} \\text{HOCH}_2\\text{–CH}_2\\text{OH}',
    oxInfo: 'کربن‌های اتن: −2 → −1 (+1 واحد اکسایش برای هر کربن)',
    valueMult: 5.0,
    detail: 'اتن یکی از مهم‌ترین خوراک‌های پتروشیمی است و علاوه بر اتیلن گلیکول، برای ساخت اتانول، کلرواتان، پلی‌اتن و اتیل استات به‌کار می‌رود.',
  },
  {
    id: 3,
    short: '۴. سنتز PET',
    title: 'پلیمری شدن تراکمی (استری شدن) و تولید بطری PET',
    eq: 'n\\,\\text{ترفتالیک اسید} + n\\,\\text{اتیلن گلیکول} \\longrightarrow \\text{PET (پلی‌استر)} + 2n\\,\\text{H}_2\\text{O}',
    oxInfo: 'نوع پلیمر: پلی‌استر (چگالی کم، نفوذناپذیر در برابر هوا و آب، زیست‌تخریب‌ناپذیر)',
    valueMult: 11,
    detail: 'پلی‌اتیلن ترفتالات (PET) با واکنش اسید دوعاملی و الکل دوعاملی ساخته شده و به‌دلیل ماندگاری بالا نیاز جدی به بازیافت دارد.',
  },
  {
    id: 4,
    short: '۵. بازیافت و متانول',
    title: 'بازیافت فیزیکی (پرک) در برابر بازیافت شیمیایی با متانول',
    eq: '\\text{CH}_4 + \\text{H}_2\\text{O} \\rightarrow \\text{CO} + 3\\text{H}_2, \\qquad \\text{CO} + 2\\text{H}_2 \\xrightarrow{350^\\circ\\text{C},\\;30\\text{–}50\\;\\text{atm}} \\text{CH}_3\\text{OH}',
    oxInfo: 'بازیافت شیمیایی: واکنش PET با متانول و بازگشت به مونومرهای اولیه (اقتصاد چرخشی)',
    valueMult: 15,
    detail: 'در بازیافت شیمیایی، PET با متانول واکنش داده و به مواد اولیه ارزشمند تبدیل می‌شود؛ این فناوری ارزش افزوده و حفاظت زیست‌محیطی بالایی دارد.',
  },
] as const;

export const Lab4_4: React.FC = () => {
  const [stageIdx, setStageIdx] = useState(1);
  const [usefulMass, setUsefulMass] = useState(85); // % atom economy demo

  const stage = PET_STAGES[stageIdx];
  const wastePct = 100 - usefulMass;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-amber-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <svg viewBox="0 0 460 236" className="w-full h-auto max-h-[250px]">
            {/* 5-Stage Circular Value Chain Pipeline */}
            {PET_STAGES.map((st, idx) => {
              const x = 48 + idx * 90;
              const active = idx === stageIdx;
              const done = idx < stageIdx;
              return (
                <g key={st.id} onClick={() => setStageIdx(idx)} className="cursor-pointer">
                  {idx < 4 && (
                    <line
                      x1={x + 24}
                      y1="54"
                      x2={x + 66}
                      y2="54"
                      stroke={done ? '#10b981' : '#cbd5e1'}
                      strokeWidth="3.5"
                    />
                  )}
                  <circle
                    cx={x}
                    cy="54"
                    r={active ? 22 : 18}
                    fill={active ? '#d97706' : done ? '#10b981' : '#e2e8f0'}
                    stroke={active ? '#92400e' : '#64748b'}
                    strokeWidth={active ? '2.5' : '1.5'}
                  />
                  <text x={x} y="58" textAnchor="middle" fontSize="11" fontWeight="900" fill={active || done ? '#fff' : '#334155'}>
                    {idx + 1}
                  </text>
                  <text x={x} y="92" textAnchor="middle" fontSize="8.8" fontWeight={active ? '900' : '700'} className={active ? 'fill-amber-700 dark:fill-amber-300' : 'fill-slate-600 dark:fill-slate-300'}>
                    {st.short.split('. ')[1]}
                  </text>
                </g>
              );
            })}

            {/* Recycling loop arc from stage 5 back to stage 4 */}
            <path d="M 408 32 Q 360 4 318 32" fill="none" stroke="#10b981" strokeWidth="2.2" strokeDasharray="4 3" />
            <text x="363" y="16" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#059669">
              بازیافت چرخشی PET
            </text>

            {/* Detail Box */}
            <rect x="24" y="108" width="412" height="114" rx="14" fill="#ffffff" className="dark:fill-slate-800/80" stroke="#f59e0b" strokeWidth="1.8" />
            <text x="230" y="130" textAnchor="middle" fontSize="11.5" fontWeight="900" className="fill-amber-700 dark:fill-amber-300">
              {stage.title}
            </text>
            <text x="230" y="152" textAnchor="middle" fontSize="9.8" fontWeight="800" className="fill-indigo-700 dark:fill-indigo-300">
              {stage.oxInfo}
            </text>

            {/* Green Chemistry Atom Economy Bar */}
            <text x="230" y="178" textAnchor="middle" fontSize="9.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
              صرفه اقتصادی از دیدگاه اتمی (شیمی سبز): فراورده سودمند {usefulMass}% | پسماند {wastePct}%
            </text>
            <rect x="64" y="188" width="332" height="16" rx="8" fill="#fecdd3" />
            <rect x="64" y="188" width={3.32 * usefulMass} height="16" rx="8" fill="#10b981" />
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-slate-600 dark:text-slate-300">انتخاب مرحله مسیر سنتز و بازیافت PET:</div>
            <div className="grid grid-cols-1 gap-1.5">
              {PET_STAGES.map((st, idx) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStageIdx(idx)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold text-right border transition-all cursor-pointer ${
                    stageIdx === idx
                      ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                  }`}
                >
                  {st.short}: {st.title}
                </button>
              ))}
            </div>
          </div>

          <SliderControl
            label="بهره اتمی (درصد اتم‌های تبدیل‌شده به فراورده سودمند)"
            symbol="\text{AE}"
            value={usefulMass}
            min={30}
            max={100}
            step={5}
            unit="%"
            accentClass="text-emerald-600 dark:text-emerald-400"
            onChange={setUsefulMass}
          />

          <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
            {stage.detail}
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="واکنش کلیدی مرحله انتخابی و صرفه اتمی"
          formulaTex={stage.eq}
          substitutedTex={`\\text{ارزش افزوده نسبی مرحله ${stageIdx + 1}}: \\; \\approx ${stage.valueMult}\\times \\;\\text{ماده خام} \\quad | \\quad \\text{پسماند}: ${wastePct}\\%`}
          symbols={[
            { symbol: '\\text{PET}', meaning: 'پلی‌اتیلن ترفتالات (پلی‌استر سازنده بطری آب)', unit: 'پلیمر' },
            { symbol: '\\text{CH}_3\\text{OH}', meaning: 'متانول (ساده‌ترین الکل؛ مورد استفاده در بازیافت شیمیایی $\\text{PET}$)', unit: 'mol' },
            { symbol: '\\text{AE}', meaning: 'صرفه اقتصادی از دیدگاه اتمی در شیمی سبز', unit: '%' },
          ]}
          insight="در تبدیل پارازایلن به ترفتالیک اسید، تنها کربن‌های گروه متیل ($-3 \rightarrow +3$) اکسایش می‌یابند و کربن‌های حلقه بنزنی ($0 \rightarrow 0$) هیچ تغییر عدد اکسایشی ندارند!"
        />
      }
      metrics={
        <>
          <MetricCard label="ارزش افزوده فناوری" value={`${stage.valueMult}×`} color="amber" sublabel="نسبت به خام‌فروشی" />
          <MetricCard label="بهره اتمی (شیمی سبز)" value={`${usefulMass}%`} color="emerald" />
          <MetricCard label="سهم پسماند" value={`${wastePct}%`} color={wastePct > 30 ? 'rose' : 'cyan'} />
          <MetricCard label="تغییر عدد اکسایش C" value="−3 → +3" color="indigo" sublabel="پارازایلن ← ترفتالیک" />
        </>
      }
    />
  );
};
