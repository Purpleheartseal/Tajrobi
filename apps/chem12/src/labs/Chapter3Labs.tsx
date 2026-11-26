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
   LAB 3-1: Covalent Solids Comparator (Diamond, Graphite, Graphene, Silica)
   ========================================================= */
const COVALENT_DATA = {
  diamond: {
    name: 'الماس (کربن سه‌بعدی)',
    dim: 'سه‌بعدی (شبکه چهاروجهی)',
    density: '3.51 g/cm³',
    hardness: 100,
    mp: '3550 °C',
    conducts: false,
    bondTex: '\\Delta H(\\text{C}-\\text{C}) = 348\\;\\text{kJ}\\cdot\\text{mol}^{-1}',
    use: 'مته‌های حفاری و ابزار برش شیشه',
    note: 'در الماس هر اتم کربن به ۴ اتم کربن دیگر با پیوندهای اشتراکی قوی متصل است و الکترون آزاد ندارد؛ پس بسیار سخت و نارسانای برق است.',
  },
  graphite: {
    name: 'گرافیت (لایه‌های دوبعدی)',
    dim: 'دوبعدی (لایه‌های شش‌گوشه روی هم)',
    density: '2.27 g/cm³',
    hardness: 18,
    mp: '3600 °C',
    conducts: true,
    bondTex: '\\text{لایه‌های شش‌گوشه کربن + جاذبه ضعیف بین لایه‌ها}',
    use: 'مغز مداد، الکترود سلول‌های الکترولیتی',
    note: 'نیروی میان لایه‌های گرافیت ضعیف است؛ با اعمال نیروی برشی لایه‌ها روی هم می‌لغزند (اثر گذاشتن روی کاغذ) و الکترون‌های غیرمستقر سبب رسانایی برق می‌شوند.',
  },
  graphene: {
    name: 'گرافن (تک‌لایه کربن)',
    dim: 'دوبعدی (ضخامت یک اتم کربن)',
    density: 'بسیار کم',
    hardness: 95,
    mp: '> 3500 °C',
    conducts: true,
    bondTex: '\\text{مقاومت کششی گرافن} \\approx 100 \\times \\text{فولاد}',
    use: 'الکترونیک پیشرفته، نمایشگرهای شفاف و انعطاف‌پذیر',
    note: 'گرافن تک‌لایه‌ای از گرافیت است؛ شفاف، انعطاف‌پذیر، رسانای عالی برق و دارای مقاومت کششی حدود ۱۰۰ برابر فولاد!',
  },
  silica: {
    name: 'سیلیس / کوارتز (SiO₂)',
    dim: 'سه‌بعدی (شبکه Si–O–Si)',
    density: '2.65 g/cm³',
    hardness: 75,
    mp: '1710 °C',
    conducts: false,
    bondTex: '\\text{شبکه پیوسته } \\text{Si}-\\text{O}-\\text{Si} \\;(\\text{دیرگداز و سخت})',
    use: 'منشور و عدسی نوری، سنگ‌نان سنگک، ساخت شیشه',
    note: 'برخلاف CO₂ مولکولی، سیلیس جامد کووالانسی با شبکه پیوسته است و پیوند Si–O قوی‌تر از Si–Si است.',
  },
} as const;

export const Lab3_1: React.FC = () => {
  const [solid, setSolid] = useState<keyof typeof COVALENT_DATA>('diamond');
  const [shear, setShear] = useState(0); // 0..100 shear force
  const [testVoltage, setTestVoltage] = useState(true);

  const info = COVALENT_DATA[solid];
  const slideOffset = solid === 'graphite' ? shear * 0.48 : solid === 'graphene' ? shear * 0.08 : 0;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <svg viewBox="0 0 460 235" className="w-full h-auto max-h-[250px]">
            {/* Left Crystal Network View */}
            <rect x="20" y="22" width="250" height="192" rx="16" fill="#ffffff" className="dark:fill-slate-800/80" stroke="#c4b5fd" strokeWidth="2" />
            <text x="145" y="42" textAnchor="middle" fontSize="11.5" fontWeight="900" className="fill-violet-700 dark:fill-violet-300">
              {info.name}
            </text>

            {solid === 'diamond' && (
              <g stroke="#6366f1" strokeWidth="2.5">
                {/* Tetrahedral 3D lattice */}
                <line x1="145" y1="68" x2="100" y2="112" />
                <line x1="145" y1="68" x2="190" y2="112" />
                <line x1="100" y1="112" x2="65" y2="158" />
                <line x1="100" y1="112" x2="132" y2="158" />
                <line x1="190" y1="112" x2="158" y2="158" />
                <line x1="190" y1="112" x2="225" y2="158" />
                <line x1="132" y1="158" x2="158" y2="158" />
                <line x1="65" y1="158" x2="100" y2="192" />
                <line x1="132" y1="158" x2="100" y2="192" />
                <line x1="158" y1="158" x2="190" y2="192" />
                <line x1="225" y1="158" x2="190" y2="192" />
                {[
                  [145, 68],
                  [100, 112],
                  [190, 112],
                  [65, 158],
                  [132, 158],
                  [158, 158],
                  [225, 158],
                  [100, 192],
                  [190, 192],
                ].map(([cx, cy], i) => (
                  <circle key={i} cx={cx} cy={cy} r="7.5" fill="#4f46e5" stroke="#fff" strokeWidth="1.5" />
                ))}
              </g>
            )}

            {solid === 'graphite' && (
              <g>
                {/* 3 stacked hexagonal 2D sheets sliding under shear */}
                {[0, 1, 2].map((layer) => {
                  const dy = 74 + layer * 48;
                  const dx = (layer - 1) * slideOffset;
                  return (
                    <g key={layer} transform={`translate(${dx}, 0)`}>
                      <line x1="56" y1={dy} x2="230" y2={dy} stroke="#334155" strokeWidth="3.5" />
                      {[65, 100, 135, 170, 205].map((x, idx) => (
                        <circle key={idx} cx={x} cy={dy} r="6.5" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.5" />
                      ))}
                      {layer < 2 && (
                        <>
                          <line x1="100" y1={dy + 8} x2="100" y2={dy + 38} stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 3" />
                          <line x1="170" y1={dy + 8} x2="170" y2={dy + 38} stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 3" />
                        </>
                      )}
                    </g>
                  );
                })}
                <text x="145" y="200" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#7c3aed">
                  {shear > 15 ? 'لغزش لایه‌ها بر اثر نیروی برشی (اثر مداد!)' : 'نیروهای ضعیف بین لایه‌ها (اسلایدر نیرو را بکشید)'}
                </text>
              </g>
            )}

            {solid === 'graphene' && (
              <g transform={`translate(0, ${Math.sin(shear * 0.05) * 4})`}>
                {/* Honeycomb single sheet */}
                {[
                  [95, 100],
                  [145, 100],
                  [195, 100],
                  [120, 144],
                  [170, 144],
                ].map(([cx, cy], idx) => {
                  const pts = Array.from({ length: 6 }, (_, k) => {
                    const a = (Math.PI / 3) * k - Math.PI / 6;
                    return `${(cx + 26 * Math.cos(a)).toFixed(1)},${(cy + 26 * Math.sin(a)).toFixed(1)}`;
                  }).join(' ');
                  return <polygon key={idx} points={pts} fill="#ede9fe" fillOpacity="0.4" stroke="#7c3aed" strokeWidth="2.2" />;
                })}
                <text x="145" y="198" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6d28d9">
                  تک‌لایه شش‌گوشه شفاف، منعطف و رسانا
                </text>
              </g>
            )}

            {solid === 'silica' && (
              <g>
                {/* Continuous Si-O-Si network */}
                {[
                  [95, 95, 145, 95],
                  [145, 95, 195, 95],
                  [95, 95, 95, 155],
                  [145, 95, 145, 155],
                  [195, 95, 195, 155],
                  [95, 155, 145, 155],
                  [145, 155, 195, 155],
                ].map(([x1, y1, x2, y2], i) => (
                  <g key={i}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#64748b" strokeWidth="2.5" />
                    <circle cx={(x1 + x2) / 2} cy={(y1 + y2) / 2} r="5.5" fill="#ef4444" />
                  </g>
                ))}
                {[
                  [95, 95],
                  [145, 95],
                  [195, 95],
                  [95, 155],
                  [145, 155],
                  [195, 155],
                ].map(([cx, cy], i) => (
                  <g key={i}>
                    <circle cx={cx} cy={cy} r="9" fill="#0284c7" />
                    <text x={cx} y={cy + 3} textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#fff">Si</text>
                  </g>
                ))}
                <text x="145" y="198" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#dc2626">
                  آبی = Si | قرمز = O (پیوند پیوسته اشتراکی)
                </text>
              </g>
            )}

            {/* Right Panel: Conductivity LED Test & Hardness Meter */}
            <rect x="286" y="22" width="156" height="192" rx="16" fill="#ffffff" className="dark:fill-slate-800/80" stroke="#cbd5e1" strokeWidth="1.5" />
            <text x="364" y="42" textAnchor="middle" fontSize="10.5" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
              تست رسانایی (کاوش ص ۷۳)
            </text>

            {/* LED Bulb */}
            {testVoltage && info.conducts && (
              <circle cx="364" cy="86" r="28" fill="#4ade80" opacity="0.28" />
            )}
            <circle
              cx="364"
              cy="86"
              r="16"
              fill={testVoltage && info.conducts ? '#22c55e' : '#cbd5e1'}
              stroke="#475569"
              strokeWidth="2"
            />
            <text x="364" y="120" textAnchor="middle" fontSize="10" fontWeight="900" fill={testVoltage && info.conducts ? '#15803d' : '#64748b'}>
              {info.conducts ? (testVoltage ? 'LED روشن (رسانا!)' : 'مدار باز است') : 'LED خاموش (نارسانا)'}
            </text>

            {/* Hardness bar */}
            <text x="364" y="152" textAnchor="middle" fontSize="9.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
              سختی / استحکام نسبی:
            </text>
            <rect x="304" y="160" width="120" height="12" rx="6" fill="#e2e8f0" />
            <rect x="304" y="160" width={info.hardness * 1.2} height="12" rx="6" fill="#7c3aed" />
            <text x="364" y="196" textAnchor="middle" fontSize="9" fontWeight="700" className="fill-slate-500 dark:fill-slate-400">
              چگالی: {info.density}
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-slate-600 dark:text-slate-300">انتخاب جامد کووالانسی:</div>
            <SegmentedButtons
              value={solid}
              onChange={setSolid}
              options={[
                { value: 'diamond', label: 'الماس' },
                { value: 'graphite', label: 'گرافیت' },
                { value: 'graphene', label: 'گرافن' },
                { value: 'silica', label: 'سیلیس SiO₂' },
              ]}
            />
          </div>

          <SliderControl
            label="نیروی برشی (تست لغزش لایه‌ها)"
            symbol="F_{\text{برشی}}"
            value={shear}
            min={0}
            max={100}
            step={5}
            unit="%"
            accentClass="text-violet-600 dark:text-violet-400"
            onChange={setShear}
          />

          <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={testVoltage}
              onChange={(e) => setTestVoltage(e.target.checked)}
              className="w-4 h-4 rounded accent-emerald-600"
            />
            وصل کردن باتری ۹ ولتی به مدار LED (بررسی رسانایی)
          </label>

          <div className="rounded-xl bg-violet-50/70 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
            {info.note}
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="رابطه پیوند اشتراکی گسترده و خواص جامدهای کووالانسی"
          formulaTex={info.bondTex}
          substitutedTex={`\\text{ساختار: } \\text{${info.dim}} \\quad | \\quad T_m \\approx ${info.mp}`}
          symbols={[
            { symbol: '\\Delta H(\\text{C}-\\text{C})', meaning: 'میانگین آنتالپی پیوند کربن–کربن ($348\\;\\text{kJ/mol}$)', unit: 'kJ/mol' },
            { symbol: '\\Delta H(\\text{Si}-\\text{Si})', meaning: 'میانگین آنتالپی پیوند سیلیسیم–سیلیسیم ($226\\;\\text{kJ/mol}$)', unit: 'kJ/mol' },
            { symbol: 'T_m', meaning: 'نقطه ذوب بسیار بالا (دیرگداز به‌دلیل شکستن پیوندهای اشتراکی)', unit: '°C' },
          ]}
          insight="هرچند همه جامدهای کووالانسی نقطه ذوب بسیار بالایی دارند، اما **گرافیت و گرافن** به‌دلیل ساختار لایه‌ای شش‌گوشه و الکترون‌های آزاد، رسانای عالی برق هستند در حالی که الماس و سیلیس نارسانایند."
        />
      }
      metrics={
        <>
          <MetricCard label="چگالی" value={info.density} color="violet" />
          <MetricCard label="نقطه ذوب" value={info.mp} color="amber" />
          <MetricCard label="رسانایی برق" value={info.conducts ? 'رسانا' : 'نارسانا'} color={info.conducts ? 'emerald' : 'rose'} />
          <MetricCard label="کاربرد کلیدی" value={info.use.split('،')[0]} color="indigo" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 3-2: Molecular Polarity, ESP Map & Solar Power Fluid Range
   ========================================================= */
const MOLECULES = {
  HCl: { name: 'HCl', geom: 'خطی (دواتمی ناجورهسته)', polar: true, lone: 0, note: 'کلر نافلزتر است (رنگ سرخ δ⁻ روی کلر و آبی δ⁺ روی هیدروژن).' },
  Cl2: { name: 'Cl₂', geom: 'خطی (دواتمی جورهسته)', polar: false, lone: 0, note: 'دو اتم همسان‌اند؛ توزیع بار متقارن و گشتاور دوقطبی صفر است.' },
  CO2: { name: 'CO₂', geom: 'خطی متقارن (O=C=O)', polar: false, lone: 0, note: 'پیوندها قطبی‌اند اما چون خطی و متقارن است، برآیند دوقطبی صفر (ناقطبی) می‌شود.' },
  COS: { name: 'COS', geom: 'خطی نامتقارن (O=C=S)', polar: true, lone: 0, note: 'با اینکه خطی است اما دو اتم اطراف یکسان نیستند؛ پس قطبی است (μ > 0)!' },
  H2O: { name: 'H₂O', geom: 'خمیده (۲ جفت ناپیوندی)', polar: true, lone: 2, note: 'جفت‌الکترون‌های ناپیوندی روی اکسیژن تقارن را برهم می‌زنند؛ قطبی قوی.' },
  SO3: { name: 'SO₃', geom: 'مثلث مسطح متقارن', polar: false, lone: 0, note: 'سه اکسیژن با تقارن کامل پیرامون گوگرد قرار دارند و جفت ناپیوندی نیست؛ ناقطبی.' },
  NH3: { name: 'NH₃', geom: 'هرم مثلث‌القاعده (۱ جفت ناپیوندی)', polar: true, lone: 1, note: 'یک جفت ناپیوندی روی نیتروژن سبب عدم تقارن و قطبی شدن مولکول می‌شود.' },
  CCl4: { name: 'CCl₄', geom: 'چهاروجهی متقارن', polar: false, lone: 0, note: 'چهار اتم کلر متقارن اطراف کربن‌اند؛ برآیند دوقطبی صفر (ناقطبی) است.' },
  CHCl3: { name: 'CHCl₃', geom: 'چهاروجهی نامتقارن (کلروفرم)', polar: true, lone: 0, note: 'جایگزینی یک H به جای Cl تقارن را می‌شکند؛ مولکول قطبی است.' },
} as const;

const SOLAR_FLUIDS = [
  { id: 'N2', name: 'نیتروژن (N₂)', tm: -210, tb: -196, type: 'مولکولی ناقطبی' },
  { id: 'CCl4', name: 'کربن تتراکلرید (CCl₄)', tm: -23, tb: 77, type: 'مولکولی ناقطبی' },
  { id: 'H2O', name: 'آب (H₂O)', tm: 0, tb: 100, type: 'مولکولی قطبی' },
  { id: 'NaCl', name: 'سدیم کلرید (NaCl)', tm: 801, tb: 1413, type: 'شاره یونی (برج خورشیدی)' },
  { id: 'Cu', name: 'مس (Cu)', tm: 1083, tb: 2500, type: 'فلزی' },
] as const;

export const Lab3_2: React.FC = () => {
  const [mode, setMode] = useState<'polarity' | 'solar'>('polarity');
  const [molId, setMolId] = useState<keyof typeof MOLECULES>('H2O');
  const [fieldOn, setFieldOn] = useState(true);
  const [solarTemp, setSolarTemp] = useState(1050);

  const mol = MOLECULES[molId];

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'polarity', label: 'قطبیت و جهت‌گیری در میدان الکتریکی' },
                { value: 'solar', label: 'گستره مایع بودن (نیروگاه خورشیدی)' },
              ]}
            />
          </div>

          {mode === 'polarity' ? (
            <svg viewBox="0 0 460 230" className="w-full h-auto max-h-[245px]">
              {/* Capacitor Plates */}
              <rect x="28" y="34" width="18" height="162" rx="5" fill={fieldOn ? '#ef4444' : '#94a3b8'} />
              <text x="37" y="120" textAnchor="middle" fontSize="14" fontWeight="900" fill="#fff">{fieldOn ? '+' : '0'}</text>

              <rect x="414" y="34" width="18" height="162" rx="5" fill={fieldOn ? '#3b82f6' : '#94a3b8'} />
              <text x="423" y="120" textAnchor="middle" fontSize="16" fontWeight="900" fill="#fff">{fieldOn ? '−' : '0'}</text>

              {/* Field lines */}
              {fieldOn &&
                [66, 115, 164].map((y) => (
                  <line key={y} x1="52" y1={y} x2="406" y2={y} stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="5 5" />
                ))}

              <text x="230" y="22" textAnchor="middle" fontSize="11.5" fontWeight="900" fill={mol.polar ? '#dc2626' : '#0284c7'}>
                {mol.name} — {mol.geom} ({mol.polar ? 'قطبی: μ > 0' : 'ناقطبی: μ = 0'})
              </text>

              {/* 4 Molecules inside field: align if polar & fieldOn, else tilted randomly */}
              {[
                { x: 145, y: 82, randAng: -32 },
                { x: 315, y: 82, randAng: 48 },
                { x: 145, y: 152, randAng: 125 },
                { x: 315, y: 152, randAng: -110 },
              ].map((pos, idx) => {
                const rot = fieldOn && mol.polar ? 0 : pos.randAng;
                return (
                  <g key={idx} transform={`translate(${pos.x}, ${pos.y}) rotate(${rot})`}>
                    {/* ESP gradient pill: red (δ-) left towards + plate, blue (δ+) right towards - plate */}
                    <defs>
                      <linearGradient id={`esp-${idx}`} x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor={mol.polar ? '#ef4444' : '#38bdf8'} />
                        <stop offset="50%" stopColor={mol.polar ? '#e2e8f0' : '#0284c7'} />
                        <stop offset="100%" stopColor={mol.polar ? '#3b82f6' : '#38bdf8'} />
                      </linearGradient>
                    </defs>
                    <ellipse cx="0" cy="0" rx="44" ry="20" fill={`url(#esp-${idx})`} stroke="#334155" strokeWidth="1.8" opacity="0.92" />
                    {mol.polar ? (
                      <>
                        <text x="-26" y="4" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">δ−</text>
                        <text x="0" y="4" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0f172a">{mol.name}</text>
                        <text x="26" y="4" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">δ+</text>
                      </>
                    ) : (
                      <text x="0" y="4" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">{mol.name}</text>
                    )}
                  </g>
                );
              })}

              <text x="230" y="216" textAnchor="middle" fontSize="10.5" fontWeight="800" className="fill-slate-700 dark:fill-slate-200">
                {!fieldOn
                  ? 'میدان خاموش: آرایش کاتوره‌ای (نامنظم) مولکول‌ها'
                  : mol.polar
                  ? 'مولکول قطبی است: سر δ− به سمت صفحه + و سر δ+ به سمت صفحه − جهت‌گیری کرد!'
                  : 'مولکول ناقطبی است (μ = 0): در میدان الکتریکی جهت‌گیری نمی‌کند!'}
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 460 230" className="w-full h-auto max-h-[245px]">
              <text x="230" y="22" textAnchor="middle" fontSize="11" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                گستره حالت مایع مواد جدول ص ۷۸ در دمای انتخابی ({solarTemp} °C)
              </text>
              {SOLAR_FLUIDS.map((f, idx) => {
                const y = 46 + idx * 34;
                const mapT = (t: number) => 125 + ((t + 250) / 2800) * 310;
                const x1 = mapT(f.tm);
                const x2 = mapT(f.tb);
                const state = solarTemp < f.tm ? 'جامد' : solarTemp > f.tb ? 'گاز' : 'مایع ✓';
                return (
                  <g key={f.id}>
                    <text x="118" y={y + 12} textAnchor="end" fontSize="10" fontWeight="800" className="fill-slate-700 dark:fill-slate-200">
                      {f.id} ({f.tb - f.tm}°)
                    </text>
                    <rect x="125" y={y} width="310" height="16" rx="6" fill="#e2e8f0" className="dark:fill-slate-800" />
                    <rect
                      x={x1}
                      y={y}
                      width={Math.max(6, x2 - x1)}
                      height="16"
                      rx="5"
                      fill={f.id === 'NaCl' ? '#7c3aed' : '#0ea5e9'}
                    />
                    <text x={Math.min(430, x2 + 6)} y={y + 12} fontSize="8.5" fontWeight="900" fill={state === 'مایع ✓' ? '#059669' : '#64748b'}>
                      {state}
                    </text>
                  </g>
                );
              })}
              {/* Current solar temperature line */}
              {(() => {
                const tx = 125 + ((solarTemp + 250) / 2800) * 310;
                return (
                  <g>
                    <line x1={tx} y1="36" x2={tx} y2="215" stroke="#ef4444" strokeWidth="2" strokeDasharray="4 3" />
                    <text x={tx} y="226" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ef4444">
                      {solarTemp}°C
                    </text>
                  </g>
                );
              })()}
            </svg>
          )}
        </div>
      }
      controls={
        mode === 'polarity' ? (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block">انتخاب مولکول از کتاب درسی:</label>
              <select
                value={molId}
                onChange={(e) => setMolId(e.target.value as keyof typeof MOLECULES)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-sm font-bold"
              >
                {Object.entries(MOLECULES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.name} — {v.geom}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={fieldOn}
                onChange={(e) => setFieldOn(e.target.checked)}
                className="w-4 h-4 rounded accent-violet-600"
              />
              اعمال میدان الکتریکی بین صفحات خازن
            </label>

            <div className="rounded-xl bg-violet-50/70 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
              {mol.note}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <SliderControl
              label="دمای برج گیرنده خورشیدی"
              symbol="T"
              value={solarTemp}
              min={-220}
              max={1600}
              step={20}
              unit="°C"
              accentClass="text-amber-600 dark:text-amber-400"
              onChange={setSolarTemp}
            />
            <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
              <RichMathText text="سدیم کلرید مذاب ($\\text{NaCl}$) در گستره $850\\text{–}1350^\\circ\\text{C}$ به‌عنوان شاره یونی انرژی گرمایی خورشید را ذخیره می‌کند، زیرا گستره مایع بودن آن ($612^\\circ\\text{C}$) بسیار بزرگ‌تر از مواد مولکولی است." />
            </div>
          </div>
        )
      }
      formula={
        <LiveFormulaCard
          title="قطبیت مولکول‌ها و گستره مایع بودن مواد"
          formulaTex="\Delta T_{\text{liquid}} = T_b - T_m, \qquad \mu = 0 \text{ (ناقطبی)} \;\text{ یا }\; \mu > 0 \text{ (قطبی)}"
          substitutedTex={
            mode === 'polarity'
              ? `\\text{${mol.name}}: \\; ${mol.polar ? '\\mu > 0 \\text{ (قطبی — جهت‌گیری در میدان)}' : '\\mu = 0 \\text{ (ناقطبی — بدون جهت‌گیری)}'}`
              : `\\Delta T(\\text{NaCl}) = 1413 - 801 = 612^\\circ\\text{C} \\gg \\Delta T(\\text{N}_2) = 14^\\circ\\text{C}`
          }
          symbols={[
            { symbol: '\\mu', meaning: 'گشتاور دوقطبی مولکول (معیار قطبیت)', unit: 'D' },
            { symbol: '\\delta^-, \\delta^+', meaning: 'بار جزئی منفی (سرخ) و مثبت (آبی) در نقشه پتانسیل', unit: 'بار نسبی' },
            { symbol: 'T_b - T_m', meaning: 'گستره دمایی مایع بودن (معیار شدت جاذبه بین ذرات)', unit: '°C' },
          ]}
          insight="هرگاه اتم مرکزی فاقد جفت‌الکترون ناپیوندی و همه اتم‌های متصل به آن یکسان باشند ($\text{CO}_2, \text{SO}_3, \text{CCl}_4$)، مولکول متقارن و **ناقطبی** است."
        />
      }
      metrics={
        <>
          <MetricCard label="نوع مولکول" value={mol.polar ? 'قطبی (μ > 0)' : 'ناقطبی (μ = 0)'} color={mol.polar ? 'rose' : 'cyan'} />
          <MetricCard label="جفت ناپیوندی مرکزی" value={`${mol.lone}`} color="violet" />
          <MetricCard label="گستره مایع NaCl" value="612" unit="°C" color="amber" />
          <MetricCard label="گستره مایع H₂O" value="100" unit="°C" color="indigo" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 3-3: Ionic Crystal Lattice & Lattice Energy Comparator
   ========================================================= */
const CATIONS = [
  { id: 'Li', label: 'Li⁺', q: 1, r: 76 },
  { id: 'Na', label: 'Na⁺', q: 1, r: 102 },
  { id: 'K', label: 'K⁺', q: 1, r: 138 },
  { id: 'Mg', label: 'Mg²⁺', q: 2, r: 72 },
  { id: 'Ca', label: 'Ca²⁺', q: 2, r: 99 },
] as const;

const ANIONS = [
  { id: 'F', label: 'F⁻', q: 1, r: 133 },
  { id: 'Cl', label: 'Cl⁻', q: 1, r: 181 },
  { id: 'Br', label: 'Br⁻', q: 1, r: 196 },
  { id: 'O', label: 'O²⁻', q: 2, r: 140 },
] as const;

const LATTICE_MAP: Record<string, { formula: string; dH: number }> = {
  'Li-F': { formula: 'LiF', dH: 1037 },
  'Li-Cl': { formula: 'LiCl', dH: 853 },
  'Li-Br': { formula: 'LiBr', dH: 807 },
  'Li-O': { formula: 'Li₂O', dH: 2814 },
  'Na-F': { formula: 'NaF', dH: 926 },
  'Na-Cl': { formula: 'NaCl', dH: 787 },
  'Na-Br': { formula: 'NaBr', dH: 747 },
  'Na-O': { formula: 'Na₂O', dH: 2488 },
  'K-F': { formula: 'KF', dH: 821 },
  'K-Cl': { formula: 'KCl', dH: 717 },
  'K-Br': { formula: 'KBr', dH: 689 },
  'K-O': { formula: 'K₂O', dH: 2238 },
  'Mg-F': { formula: 'MgF₂', dH: 2965 },
  'Mg-Cl': { formula: 'MgCl₂', dH: 2526 },
  'Mg-Br': { formula: 'MgBr₂', dH: 2440 },
  'Mg-O': { formula: 'MgO', dH: 3798 },
  'Ca-F': { formula: 'CaF₂', dH: 2630 },
  'Ca-Cl': { formula: 'CaCl₂', dH: 2258 },
  'Ca-Br': { formula: 'CaBr₂', dH: 2176 },
  'Ca-O': { formula: 'CaO', dH: 3414 },
};

export const Lab3_3: React.FC = () => {
  const [catId, setCatId] = useState<(typeof CATIONS)[number]['id']>('Na');
  const [anId, setAnId] = useState<(typeof ANIONS)[number]['id']>('Cl');
  const [disrupt, setDisrupt] = useState(0); // 0=solid crystal, 100=gaseous ions
  const [moles, setMoles] = useState(1.0);

  const cat = CATIONS.find((c) => c.id === catId) ?? CATIONS[1];
  const an = ANIONS.find((a) => a.id === anId) ?? ANIONS[1];
  const entry = LATTICE_MAP[`${cat.id}-${an.id}`];

  const cdCat = (cat.q / cat.r) * 100; // ×10^-2 pm^-1
  const cdAn = (an.q / an.r) * 100;
  const totalQ = Number((moles * entry.dH).toFixed(1));

  const spread = disrupt * 0.35;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <svg viewBox="0 0 460 238" className="w-full h-auto max-h-[255px]">
            {/* Left: Interactive Ionic Lattice -> Gaseous Ions */}
            <rect x="18" y="20" width="215" height="198" rx="16" fill="#ffffff" className="dark:fill-slate-800/80" stroke="#c4b5fd" strokeWidth="2" />
            <text x="125" y="40" textAnchor="middle" fontSize="11" fontWeight="900" className="fill-violet-700 dark:fill-violet-300">
              {disrupt < 30 ? `شبکه بلوری جامد ${entry.formula}(s)` : `فروپاشی به یون‌های گازی ${cat.label} و ${an.label}`}
            </text>

            {/* 3x3 alternating ion grid expanding smoothly with disrupt slider */}
            {Array.from({ length: 9 }).map((_, idx) => {
              const row = Math.floor(idx / 3) - 1;
              const col = (idx % 3) - 1;
              const isCat = (idx % 2) === 0;
              const cx = 125 + col * (38 + spread);
              const cy = 126 + row * (36 + spread * 0.8);
              const rPx = isCat ? Math.max(9, cat.r * 0.11) : Math.max(12, an.r * 0.095);
              return (
                <g key={idx}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={rPx}
                    fill={isCat ? '#7c3aed' : '#10b981'}
                    stroke="#ffffff"
                    strokeWidth="1.5"
                  />
                  <text x={cx} y={cy + 3.5} textAnchor="middle" fontSize="8" fontWeight="900" fill="#fff">
                    {isCat ? cat.label : an.label}
                  </text>
                </g>
              );
            })}
            <text x="125" y="208" textAnchor="middle" fontSize="9.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
              عدد هم‌آرایی NaCl = 6 | CsCl = 8
            </text>

            {/* Right: Lattice Energy Bar Comparison (Key Textbook Compounds) */}
            <rect x="246" y="20" width="198" height="198" rx="16" fill="#ffffff" className="dark:fill-slate-800/80" stroke="#cbd5e1" strokeWidth="1.5" />
            <text x="345" y="40" textAnchor="middle" fontSize="10.5" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
              مقایسه آنتالپی فروپاشی (kJ/mol)
            </text>
            {[
              { f: 'MgO', v: 3798 },
              { f: 'MgF₂', v: 2965 },
              { f: 'Na₂O', v: 2488 },
              { f: 'NaF', v: 926 },
              { f: 'NaCl', v: 787 },
              { f: 'KBr', v: 689 },
            ].map((bar, i) => {
              const y = 56 + i * 25;
              const active = bar.f === entry.formula;
              const w = (bar.v / 3900) * 112;
              return (
                <g key={bar.f}>
                  <text x="292" y={y + 11} textAnchor="end" fontSize="9.5" fontWeight={active ? '900' : '700'} fill={active ? '#7c3aed' : '#475569'}>
                    {bar.f}
                  </text>
                  <rect x="298" y={y} width="112" height="14" rx="4" fill="#f1f5f9" className="dark:fill-slate-900" />
                  <rect x="298" y={y} width={w} height="14" rx="4" fill={active ? '#7c3aed' : '#94a3b8'} />
                  <text x="415" y={y + 10.5} fontSize="8" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                    {bar.v}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="space-y-1.5">
            <div className="text-xs font-bold text-slate-600 dark:text-slate-300">انتخاب کاتیون (شعاع برحسب pm):</div>
            <SegmentedButtons
              value={catId}
              onChange={setCatId}
              options={CATIONS.map((c) => ({ value: c.id, label: `${c.label} (${c.r})` }))}
            />
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-bold text-slate-600 dark:text-slate-300">انتخاب آنیون (شعاع برحسب pm):</div>
            <SegmentedButtons
              value={anId}
              onChange={setAnId}
              options={ANIONS.map((a) => ({ value: a.id, label: `${a.label} (${a.r})` }))}
            />
          </div>

          <SliderControl
            label="فروپاشی شبکه به یون‌های گازی"
            symbol="\Delta H > 0"
            value={disrupt}
            min={0}
            max={100}
            step={5}
            unit="%"
            accentClass="text-violet-600 dark:text-violet-400"
            onChange={setDisrupt}
          />

          <SliderControl
            label="مقدار جامد یونی"
            symbol="n"
            value={moles}
            min={0.2}
            max={3.0}
            step={0.2}
            unit="mol"
            accentClass="text-emerald-600 dark:text-emerald-400"
            onChange={setMoles}
          />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="چگالی بار یون‌ها و گرمای فروپاشی شبکه بلوری"
          formulaTex="\text{نسبت بار به شعاع} = \frac{|q|}{r}, \qquad Q = n \times \Delta H_{\text{فروپاشی}}"
          substitutedTex={`\\Delta H_{\\text{فروپاشی}}(\\text{${entry.formula}}) = +${entry.dH}\\;\\text{kJ}\\cdot\\text{mol}^{-1} \\;\\Rightarrow\\; Q = ${moles.toFixed(1)} \\times ${entry.dH} = ${totalQ}\\;\\text{kJ}`}
          symbols={[
            { symbol: '|q|/r', meaning: 'نسبت بار به شعاع (معیار چگالی بار یون)', unit: 'pm⁻¹' },
            { symbol: '\\Delta H_{\\text{فروپاشی}}', meaning: 'گرمای لازم در فشار ثابت برای فروپاشی $1\\;\\text{mol}$ شبکه به یون‌های گازی', unit: 'kJ/mol' },
            { symbol: 'n', meaning: 'شمار مول جامد یونی', unit: 'mol' },
          ]}
          insight="مقایسه کنید: افزایش بار یون‌ها (مثلاً از $\text{NaCl}$ به $\text{MgO}$) آنتالپی فروپاشی را نزدیک به **۵ برابر** می‌کند؛ در بار یکسان، کاهش شعاع ($\text{KBr} \rightarrow \text{NaCl} \rightarrow \text{LiF}$) انرژی شبکه و نقطه ذوب را بالا می‌برد."
        />
      }
      metrics={
        <>
          <MetricCard label={`آنتالپی فروپاشی ${entry.formula}`} value={`+${entry.dH}`} unit="kJ/mol" color="violet" />
          <MetricCard label="گرمای لازم کل" value={`${totalQ}`} unit="kJ" color="rose" />
          <MetricCard label={`چگالی بار ${cat.label}`} value={`${cdCat.toFixed(2)}×10⁻²`} unit="pm⁻¹" color="indigo" />
          <MetricCard label={`چگالی بار ${an.label}`} value={`${cdAn.toFixed(2)}×10⁻²`} unit="pm⁻¹" color="emerald" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 3-4: Metallic Electron-Sea Malleability, Color & Titanium
   ========================================================= */
const COLOR_FILTERS = [
  { id: 'violet', absorbed: 'بنفش (~420 nm)', seen: 'زرد', absColor: '#7c3aed', seenColor: '#eab308', sample: 'محلول وانادیم(V)' },
  { id: 'orange', absorbed: 'نارنجی (~600 nm)', seen: 'آبی', absColor: '#f97316', seenColor: '#0284c7', sample: 'محلول مس(II) / وانادیم(IV)' },
  { id: 'red', absorbed: 'سرخ (~660 nm)', seen: 'سبز', absColor: '#ef4444', seenColor: '#16a34a', sample: 'محلول نیکل(II) / وانادیم(III)' },
  { id: 'green', absorbed: 'سبز (~530 nm)', seen: 'بنفش / ارغوانی', absColor: '#22c55e', seenColor: '#9333ea', sample: 'محلول وانادیم(II)' },
] as const;

export const Lab3_4: React.FC = () => {
  const [mode, setMode] = useState<'sea' | 'ti'>('sea');
  const [impact, setImpact] = useState(50); // 0..100 hammer strike
  const [colorId, setColorId] = useState<(typeof COLOR_FILTERS)[number]['id']>('red');

  const cf = COLOR_FILTERS.find((c) => c.id === colorId) ?? COLOR_FILTERS[2];
  const shiftPx = impact * 0.28;
  const crackGap = impact > 35 ? (impact - 35) * 0.35 : 0;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'sea', label: 'دریای الکترونی (چکش‌خواری vs شکنندگی)' },
                { value: 'ti', label: 'رنگ فلزهای واسطه و مقایسه تیتانیم' },
              ]}
            />
          </div>

          {mode === 'sea' ? (
            <svg viewBox="0 0 460 232" className="w-full h-auto max-h-[245px]">
              {/* Left: Metallic crystal (Malleable) */}
              <rect x="16" y="20" width="206" height="196" rx="14" fill="#dbeafe" className="dark:fill-blue-950/40" stroke="#2563eb" strokeWidth="2" />
              <text x="119" y="40" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#1d4ed8">
                جامد فلزی (دریای الکترونی: چکش‌خوار)
              </text>
              {/* Hammer arrow */}
              <line x1="26" y1="90" x2={46 + shiftPx * 0.4} y2="90" stroke="#f59e0b" strokeWidth="4" />
              <polygon points={`${52 + shiftPx * 0.4},90 ${42 + shiftPx * 0.4},84 ${42 + shiftPx * 0.4},96`} fill="#f59e0b" />

              {/* Top row of cations slides smoothly without breaking */}
              {[0, 1, 2, 3].map((i) => (
                <g key={`m1-${i}`} transform={`translate(${shiftPx}, 0)`}>
                  <circle cx={66 + i * 32} cy="92" r="12" fill="#3b82f6" stroke="#fff" strokeWidth="1.5" />
                  <text x={66 + i * 32} y="96" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#fff">M⁺</text>
                </g>
              ))}
              {/* Bottom row fixed */}
              {[0, 1, 2, 3].map((i) => (
                <g key={`m2-${i}`}>
                  <circle cx={66 + i * 32} cy="134" r="12" fill="#3b82f6" stroke="#fff" strokeWidth="1.5" />
                  <text x={66 + i * 32} y="138" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#fff">M⁺</text>
                </g>
              ))}
              {/* Delocalized valence electrons */}
              {[56, 86, 118, 148, 178, 72, 108, 140, 172].map((ex, i) => (
                <circle key={`e-${i}`} cx={ex} cy={i < 5 ? 113 : 158} r="3" fill="#facc15" />
              ))}
              <text x="119" y="198" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1e40af">
                لایه‌ها بدون گسستن پیوند می‌لغزند!
              </text>

              {/* Right: Ionic crystal (Brittle) */}
              <rect x="238" y="20" width="206" height="196" rx="14" fill="#fef2f2" className="dark:fill-rose-950/30" stroke="#ef4444" strokeWidth="2" />
              <text x="341" y="40" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#b91c1c">
                جامد یونی (بر اثر ضربه: شکننده!)
              </text>
              {[0, 1, 2, 3].map((i) => {
                const pos = i % 2 === 0;
                return (
                  <g key={`i1-${i}`} transform={`translate(${shiftPx}, ${-crackGap * 0.5})`}>
                    <circle cx={278 + i * 32} cy="92" r="12" fill={pos ? '#7c3aed' : '#10b981'} stroke="#fff" strokeWidth="1.5" />
                    <text x={278 + i * 32} y="96" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">{pos ? '+' : '−'}</text>
                  </g>
                );
              })}
              {[0, 1, 2, 3].map((i) => {
                const pos = i % 2 === 1;
                return (
                  <g key={`i2-${i}`} transform={`translate(0, ${crackGap * 0.5})`}>
                    <circle cx={278 + i * 32} cy="134" r="12" fill={pos ? '#7c3aed' : '#10b981'} stroke="#fff" strokeWidth="1.5" />
                    <text x={278 + i * 32} y="138" textAnchor="middle" fontSize="10" fontWeight="900" fill="#fff">{pos ? '+' : '−'}</text>
                  </g>
                );
              })}
              {impact > 35 && (
                <text x="341" y="118" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#dc2626">
                  دافعه شدید (+ با +) ← شکست!
                </text>
              )}
              <text x="341" y="198" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#991b1b">
                {impact > 35 ? 'بلور یونی در امتداد لایه خرد شد!' : 'اسلایدر ضربه را افزایش دهید'}
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 460 232" className="w-full h-auto max-h-[245px]">
              {/* Top: Visible Light Absorption -> Complementary Color */}
              <rect x="20" y="16" width="420" height="86" rx="14" fill="#ffffff" className="dark:fill-slate-800/80" stroke="#cbd5e1" strokeWidth="1.5" />
              <text x="68" y="64" textAnchor="middle" fontSize="10" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                نور سفید (400–700nm)
              </text>
              <line x1="125" y1="60" x2="180" y2="60" stroke="#94a3b8" strokeWidth="6" />
              <rect x="184" y="34" width="90" height="52" rx="10" fill={cf.seenColor} fillOpacity="0.88" stroke="#334155" strokeWidth="2" />
              <text x="229" y="57" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fff">جذب: {cf.absorbed.split(' ')[0]}</text>
              <text x="229" y="73" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#fff">{cf.sample}</text>
              <line x1="276" y1="60" x2="340" y2="60" stroke={cf.seenColor} strokeWidth="6" />
              <polygon points="348,60 336,53 336,67" fill={cf.seenColor} />
              <text x="394" y="57" textAnchor="middle" fontSize="10.5" fontWeight="900" fill={cf.seenColor}>
                رنگ دیده‌شده:
              </text>
              <text x="394" y="74" textAnchor="middle" fontSize="11.5" fontWeight="900" fill={cf.seenColor}>
                {cf.seen}
              </text>

              {/* Bottom: Titanium vs Steel Bar Chart (p.87) */}
              <rect x="20" y="114" width="420" height="106" rx="14" fill="#ffffff" className="dark:fill-slate-800/80" stroke="#cbd5e1" strokeWidth="1.5" />
              <text x="230" y="134" textAnchor="middle" fontSize="10.5" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                مقایسه تیتانیم (₂₂Ti) با فولاد زنگ‌نزن (جدول ص ۸۷ کتاب)
              </text>
              <text x="122" y="160" textAnchor="end" fontSize="9.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">نقطه ذوب (°C):</text>
              <rect x="130" y="148" width="166" height="10" rx="4" fill="#7c3aed" />
              <text x="302" y="157" fontSize="8.5" fontWeight="900" fill="#7c3aed">Ti: 1667°C</text>
              <rect x="130" y="161" width="153" height="10" rx="4" fill="#94a3b8" />
              <text x="289" y="170" fontSize="8.5" fontWeight="700" className="fill-slate-500">فولاد: 1535°C</text>

              <text x="122" y="198" textAnchor="end" fontSize="9.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">چگالی (g/mL):</text>
              <rect x="130" y="184" width="90" height="10" rx="4" fill="#059669" />
              <text x="226" y="193" fontSize="8.5" fontWeight="900" fill="#059669">Ti: 4.51 (سبک!)</text>
              <rect x="130" y="197" width="158" height="10" rx="4" fill="#94a3b8" />
              <text x="294" y="206" fontSize="8.5" fontWeight="700" className="fill-slate-500">فولاد: 7.90 (سنگین)</text>
            </svg>
          )}
        </div>
      }
      controls={
        mode === 'sea' ? (
          <div className="space-y-4">
            <SliderControl
              label="شدت ضربه چکش بر بلور"
              symbol="F"
              value={impact}
              min={0}
              max={100}
              step={5}
              unit="%"
              accentClass="text-indigo-600 dark:text-indigo-400"
              onChange={setImpact}
            />
            <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
              در فلزها، <strong>الکترون‌های ظرفیت</strong> نامستقر چیدمان کاتیون‌ها را حفظ می‌کنند و هنگام ضربه اجازه لغزش لایه‌ها را می‌دهند (چکش‌خواری). در جامد یونی با کمترین جابه‌جایی، یون‌های همنام روبه‌روی هم افتاده و بلور خرد می‌شود!
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300">انتخاب نور جذبی در محلول فلز واسطه:</div>
              <SegmentedButtons
                value={colorId}
                onChange={setColorId}
                options={COLOR_FILTERS.map((c) => ({ value: c.id, label: c.seen }))}
              />
            </div>
            <div className="rounded-xl bg-violet-50/70 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
              <strong>آلیاژ هوشمند نیتینول:</strong> نیکل (۵۵ تا ۶۰ درصد) + تیتانیم (۴۰ تا ۴۵ درصد) در ارتودنسی، استنت رگ و قاب عینک. غنی‌ترین معدن تیتانیم ایران در <strong>کهنوج (کرمان)</strong> است.
            </div>
          </div>
        )
      }
      formula={
        <LiveFormulaCard
          title="آرایش الکترونی تیتانیم و گستره نور مرئی"
          formulaTex="_{22}\text{Ti}: [\text{Ar}]\,3d^2 4s^2, \qquad \lambda_{\text{مرئی}} \in [400, 700]\;\text{nm}"
          substitutedTex={
            mode === 'sea'
              ? `\\text{نیروی ضربه} = ${impact}\\% \\;\\Rightarrow\\; \\text{فلز: شکل‌پذیر} \\;|\\; \\text{یونی: } ${impact > 35 ? '\\text{خرد شد!}' : '\\text{تنش داخلی}'}`
              : `\\text{جذب } ${cf.absorbed} \\;\\Rightarrow\\; \\text{عبور رنگ مکمل: } \\text{${cf.seen}}`
          }
          symbols={[
            { symbol: '\\lambda', meaning: 'طول موج نور مرئی قابل درک برای چشم انسان', unit: '400–700 nm' },
            { symbol: '_{22}\\text{Ti}', meaning: 'تیتانیم (دسته $d$ دوره ۴؛ سبک، دیرگداز و مقاوم در برابر خوردگی)', unit: 'g/mL = 4.51' },
            { symbol: '\\text{M}^+ + e^-', meaning: 'کاتیون فلزی و دریای الکترون‌های ظرفیت نامستقر', unit: 'شبکه فلزی' },
          ]}
          insight="یادآوری نمودار صفحه ۹۰ کتاب: تنها جامدی که سخت است، در حالت مایع رسانا است و در حالت جامد **شکننده نیست**، جامد **فلزی** است."
        />
      }
      metrics={
        <>
          <MetricCard label="نقطه ذوب Ti" value="1667" unit="°C" color="violet" sublabel="بالاتر از فولاد (1535)" />
          <MetricCard label="چگالی Ti" value="4.51" unit="g/mL" color="emerald" sublabel="سبک‌تر از فولاد (7.90)" />
          <MetricCard label="گستره نور مرئی" value="400–700" unit="nm" color="amber" />
          <MetricCard label="رنگ دیده‌شده" value={cf.seen} color="indigo" />
        </>
      }
    />
  );
};
