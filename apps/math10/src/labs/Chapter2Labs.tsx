import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
  formatNum,
} from '../components/LabUI';

/* =========================================================
   LAB 2-1: Live Right-Triangle Trig Workbench
   ========================================================= */
export const Lab2_1: React.FC = () => {
  const [opp, setOpp] = useState(3);
  const [adj, setAdj] = useState(4);

  const hyp = Math.hypot(opp, adj);
  const sinA = opp / hyp;
  const cosA = adj / hyp;
  const tanA = opp / adj;
  const cotA = adj / opp;
  const degA = (Math.atan2(opp, adj) * 180) / Math.PI;
  const degC = 90 - degA;

  // Scale triangle cleanly inside SVG
  const maxSide = Math.max(opp, adj, 1);
  const scale = Math.min(250 / adj, 145 / opp, 240 / maxSide);
  const pxW = adj * scale;
  const pxH = opp * scale;
  const xB = 360;
  const yB = 190;
  const xA = xB - pxW;
  const yA = yB;
  const xC = xB;
  const yC = yB - pxH;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex flex-wrap justify-center gap-1.5">
            {[
              { label: 'مثلث (۳، ۴، ۵)', a: 3, b: 4 },
              { label: 'زاویه ۳۰°', a: 1, b: Number(Math.sqrt(3).toFixed(2)) },
              { label: 'زاویه ۴۵°', a: 4, b: 4 },
              { label: 'زاویه ۶۰°', a: Number((4 * Math.sqrt(3)).toFixed(2)), b: 4 },
              { label: 'مثلث (۵، ۱۲، ۱۳)', a: 5, b: 12 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setOpp(p.a);
                  setAdj(p.b);
                }}
                className="px-2.5 py-1 rounded-lg text-xs font-bold bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
            {/* Triangle Fill */}
            <polygon
              points={`${xA},${yA} ${xB},${yB} ${xC},${yC}`}
              fill="rgba(16, 185, 129, 0.1)"
            />

            {/* Right angle square at B */}
            <polyline
              points={`${xB - 14},${yB} ${xB - 14},${yB - 14} ${xB},${yB - 14}`}
              fill="none"
              stroke="#475569"
              strokeWidth="2"
            />

            {/* Adjacent side AB (cyan) */}
            <line x1={xA} y1={yA} x2={xB} y2={yB} stroke="#0284c7" strokeWidth="4" />
            <text x={(xA + xB) / 2} y={yB + 20} textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#0284c7">
              مجاور (b) = {formatNum(adj, 2)}
            </text>

            {/* Opposite side BC (rose) */}
            <line x1={xB} y1={yB} x2={xC} y2={yC} stroke="#e11d48" strokeWidth="4" />
            <text x={xB + 12} y={(yB + yC) / 2 + 4} textAnchor="start" fontSize="11.5" fontWeight="900" fill="#e11d48">
              مقابل (a) = {formatNum(opp, 2)}
            </text>

            {/* Hypotenuse AC (indigo) */}
            <line x1={xA} y1={yA} x2={xC} y2={yC} stroke="#4f46e5" strokeWidth="4" />
            <text
              x={(xA + xC) / 2 - 14}
              y={(yA + yC) / 2 - 10}
              textAnchor="end"
              fontSize="11.5"
              fontWeight="900"
              fill="#4f46e5"
            >
              وتر (c) = {formatNum(hyp, 2)}
            </text>

            {/* Vertices & angles */}
            <circle cx={xA} cy={yA} r="4.5" fill="#0f172a" />
            <circle cx={xB} cy={yB} r="4.5" fill="#0f172a" />
            <circle cx={xC} cy={yC} r="4.5" fill="#0f172a" />

            <text x={xA - 14} y={yA + 5} textAnchor="end" fontSize="13" fontWeight="900" className="fill-slate-800 dark:fill-white">
              A ({degA.toFixed(1)}°)
            </text>
            <text x={xB + 10} y={yB + 14} fontSize="12" fontWeight="900" className="fill-slate-700 dark:fill-slate-300">
              B (90°)
            </text>
            <text x={xC} y={yC - 10} textAnchor="middle" fontSize="12" fontWeight="900" className="fill-emerald-700 dark:fill-emerald-300">
              C ({degC.toFixed(1)}°)
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
            تنظیم اضلاع قائمه مثلث
          </div>
          <SliderControl label="ضلع مقابل زاویه A" symbol="a" value={opp} min={1} max={12} step={0.5} accentClass="text-rose-600" onChange={setOpp} />
          <SliderControl label="ضلع مجاور زاویه A" symbol="b" value={adj} min={1} max={12} step={0.5} accentClass="text-cyan-600" onChange={setAdj} />
        </div>
      }
      metrics={
        <>
          <MetricCard label="سینوس A (= کسینوس C)" value={sinA.toFixed(3)} color="rose" sublabel={`a/c = ${formatNum(opp)}/${formatNum(hyp)}`} />
          <MetricCard label="کسینوس A (= سینوس C)" value={cosA.toFixed(3)} color="cyan" sublabel={`b/c = ${formatNum(adj)}/${formatNum(hyp)}`} />
          <MetricCard label="تانژانت A (= کتانژانت C)" value={tanA.toFixed(3)} color="emerald" sublabel={`a/b = ${formatNum(opp)}/${formatNum(adj)}`} />
          <MetricCard label="کتانژانت A (= تانژانت C)" value={cotA.toFixed(3)} color="violet" sublabel={`1 / tan A`} />
        </>
      }
      formula={
        <LiveFormulaCard
          formulaTex="\sin A = \frac{a}{c}, \quad \cos A = \frac{b}{c}, \quad \tan A = \frac{a}{b}, \quad \cot A = \frac{b}{a}"
          substitutedTex={`c = \\sqrt{${formatNum(opp)}^2 + ${formatNum(adj)}^2} = ${formatNum(hyp, 2)}, \\quad A \\approx ${degA.toFixed(1)}^\\circ, \\quad C \\approx ${degC.toFixed(1)}^\\circ`}
          symbols={[
            { symbol: 'a', meaning: 'ضلع مقابل زاویه $A$ (و مجاور زاویه $C$)' },
            { symbol: 'b', meaning: 'ضلع مجاور زاویه $A$ (و مقابل زاویه $C$)' },
            { symbol: 'c', meaning: 'وتر مثلث قائم‌الزاویه ($\\sqrt{a^2 + b^2}$)' },
            { symbol: '90^\\circ - A', meaning: 'زاویه متمم $C$ که $\\sin C = \\cos A$' },
          ]}
          insight="دقت کنید اگر هر دو ضلع $a$ و $b$ را دو برابر کنید، وتر هم دو برابر می‌شود ولی زاویه $A$ و هر چهار نسبت مثلثاتی کاملاً ثابت می‌مانند!"
        />
      }
    />
  );
};

/* =========================================================
   LAB 2-2: Interactive Unit Circle & Quadrant Sign Explorer
   ========================================================= */
export const Lab2_2: React.FC = () => {
  const [deg, setDeg] = useState(135);

  const rad = (deg * Math.PI) / 180;
  const rawCos = Math.cos(rad);
  const rawSin = Math.sin(rad);
  const cosV = Math.abs(rawCos) < 1e-10 ? 0 : rawCos;
  const sinV = Math.abs(rawSin) < 1e-10 ? 0 : rawSin;
  const tanUndef = Math.abs(cosV) < 1e-9;
  const cotUndef = Math.abs(sinV) < 1e-9;
  const tanV = tanUndef ? NaN : sinV / cosV;
  const cotV = cotUndef ? NaN : cosV / sinV;

  const quadrantLabel =
    deg === 0 || deg === 90 || deg === 180 || deg === 270 || deg === 360
      ? 'زاویه محوری (روی محور)'
      : deg < 90
      ? 'ربع اول (I): همه مثبت'
      : deg < 180
      ? 'ربع دوم (II): فقط sin مثبت'
      : deg < 270
      ? 'ربع سوم (III): فقط tan و cot مثبت'
      : 'ربع چهارم (IV): فقط cos مثبت';

  const cx = 230;
  const cy = 135;
  const R = 95;
  const px = cx + R * cosV;
  const py = cy - R * sinV;

  // Arc path for angle
  const arcR = 26;
  const ax = cx + arcR * cosV;
  const ay = cy - arcR * sinV;
  const largeArc = deg > 180 ? 1 : 0;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex flex-wrap justify-center gap-1">
            {[0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 270, 315, 360].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDeg(d)}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer border ${
                  deg === d
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {d}°
              </button>
            ))}
          </div>

          <svg viewBox="0 0 460 270" className="w-full h-auto max-h-[280px]">
            {/* Quadrant Tint */}
            {deg > 0 && deg < 90 && <rect x={cx} y={cy - 115} width="145" height="115" fill="rgba(16,185,129,0.09)" />}
            {deg > 90 && deg < 180 && <rect x={cx - 145} y={cy - 115} width="145" height="115" fill="rgba(244,63,94,0.09)" />}
            {deg > 180 && deg < 270 && <rect x={cx - 145} y={cy} width="145" height="115" fill="rgba(245,158,11,0.09)" />}
            {deg > 270 && deg < 360 && <rect x={cx} y={cy} width="145" height="115" fill="rgba(14,165,233,0.09)" />}

            {/* Axes */}
            <line x1="70" y1={cy} x2="395" y2={cy} stroke="#64748b" strokeWidth="2" />
            <line x1={cx} y1="255" x2={cx} y2="18" stroke="#64748b" strokeWidth="2" />
            <text x="400" y={cy + 4} fontSize="11" fontWeight="900" fill="#0284c7">cos (x)</text>
            <text x={cx} y="14" textAnchor="middle" fontSize="11" fontWeight="900" fill="#e11d48">sin (y)</text>

            {/* Quadrant Roman Labels */}
            <text x="345" y="42" fontSize="11" fontWeight="800" className="fill-slate-400">ربع I (+,+)</text>
            <text x="105" y="42" fontSize="11" fontWeight="800" className="fill-slate-400">ربع II (−,+)</text>
            <text x="105" y="242" fontSize="11" fontWeight="800" className="fill-slate-400">ربع III (−,−)</text>
            <text x="345" y="242" fontSize="11" fontWeight="800" className="fill-slate-400">ربع IV (+,−)</text>

            {/* Unit Circle */}
            <circle cx={cx} cy={cy} r={R} fill="none" stroke="#94a3b8" strokeWidth="2.5" />

            {/* Angle Arc */}
            {deg > 0 && deg < 360 && (
              <path
                d={`M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${largeArc} 0 ${ax.toFixed(1)} ${ay.toFixed(1)}`}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="3"
              />
            )}

            {/* Projections */}
            <line x1={cx} y1={cy} x2={px} y2={cy} stroke="#0284c7" strokeWidth="4" />
            <line x1={px} y1={cy} x2={px} y2={py} stroke="#e11d48" strokeWidth="4" />
            <line x1={cx} y1={py} x2={px} y2={py} stroke="#e11d48" strokeWidth="1.2" strokeDasharray="4 3" opacity="0.6" />

            {/* Radius Vector */}
            <line x1={cx} y1={cy} x2={px} y2={py} stroke="#10b981" strokeWidth="3.5" />
            <circle cx={px} cy={py} r="6.5" fill="#10b981" stroke="#fff" strokeWidth="2" />

            {/* Point Label */}
            <text
              x={px + (cosV >= 0 ? 10 : -10)}
              y={py + (sinV >= 0 ? -10 : 18)}
              textAnchor={cosV >= 0 ? 'start' : 'end'}
              fontSize="11"
              fontWeight="900"
              className="fill-slate-800 dark:fill-white"
            >
              P({cosV.toFixed(2)}, {sinV.toFixed(2)})
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
            چرخش زاویه روی دایره مثلثاتی
          </div>
          <SliderControl label="زاویه پادساعتگرد" symbol="\theta" value={deg} min={0} max={360} step={1} unit="°" accentClass="text-emerald-600" onChange={setDeg} />
          <div className="rounded-xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-3 py-2 text-xs font-bold text-emerald-800 dark:text-emerald-200">
            موقعیت فعلی: {quadrantLabel}
          </div>
        </div>
      }
      metrics={
        <>
          <MetricCard label="سینوس (عرض نقطه P)" value={sinV.toFixed(3)} color="rose" sublabel={sinV > 0 ? 'مثبت (+)' : sinV < 0 ? 'منفی (−)' : 'صفر'} />
          <MetricCard label="کسینوس (طول نقطه P)" value={cosV.toFixed(3)} color="cyan" sublabel={cosV > 0 ? 'مثبت (+)' : cosV < 0 ? 'منفی (−)' : 'صفر'} />
          <MetricCard label="تانژانت (= شیب خط m)" value={tanUndef ? 'تعریف‌نشده' : tanV.toFixed(3)} color="emerald" sublabel={tanUndef ? 'مخرج cos=0' : `m = tan(${deg}°)`} />
          <MetricCard label="کتانژانت" value={cotUndef ? 'تعریف‌نشده' : cotV.toFixed(3)} color="violet" sublabel={cotUndef ? 'مخرج sin=0' : 'cos / sin'} />
        </>
      }
      formula={
        <LiveFormulaCard
          formulaTex="P(x, y) = (\cos\theta, \sin\theta), \qquad m = \tan\theta = \frac{\sin\theta}{\cos\theta}"
          substitutedTex={`\\theta = ${deg}^\\circ \\implies \\cos(${deg}^\\circ) = ${cosV.toFixed(3)}, \\; \\sin(${deg}^\\circ) = ${sinV.toFixed(3)}`}
          symbols={[
            { symbol: 'x = \\cos\\theta', meaning: 'تصویر نقطه $P$ روی محور افقی (محور کسینوس‌ها)' },
            { symbol: 'y = \\sin\\theta', meaning: 'تصویر نقطه $P$ روی محور قائم (محور سینوس‌ها)' },
            { symbol: 'm = \\tan\\theta', meaning: 'شیب خط گذرنده از مبدأ و نقطه $P$' },
            { symbol: 'R = 1', meaning: 'شعاع دایره مثلثاتی ($x^2 + y^2 = 1$)' },
          ]}
          insight="هر زمان زاویه روی $90^\circ$ یا $270^\circ$ می‌افتد خط عمودی شده و تانژانت (شیب) **تعریف‌نشده** می‌شود!"
        />
      }
    />
  );
};

/* =========================================================
   LAB 2-3: Trig Identity Verifier & Symmetry Explorer
   ========================================================= */
export const Lab2_3: React.FC = () => {
  const [alpha, setAlpha] = useState(37);
  const [mode, setMode] = useState<'pyth' | 'tansec' | 'sym'>('pyth');

  const rad = (alpha * Math.PI) / 180;
  const s = Math.sin(rad);
  const c = Math.cos(rad);
  const s2 = s * s;
  const c2 = c * c;
  const t = Math.abs(c) < 1e-6 ? NaN : s / c;
  const lhsTan = 1 + t * t;
  const rhsSec = 1 / (c * c);

  const sinSupp = Math.sin(((180 - alpha) * Math.PI) / 180);
  const cosSupp = Math.cos(((180 - alpha) * Math.PI) / 180);

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'pyth', label: 'sin²α + cos²α = 1' },
                { value: 'tansec', label: '1 + tan²α = 1/cos²α' },
                { value: 'sym', label: 'مکمل و قرینه' },
              ]}
            />
          </div>

          {mode !== 'sym' ? (
            <svg viewBox="0 0 460 215" className="w-full h-auto max-h-[235px]">
              <text x="230" y="24" textAnchor="middle" fontSize="12" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
                {mode === 'pyth'
                  ? `نوار مساحت اتحاد فیثاغورثی در زاویه α = ${alpha}°`
                  : `تساوی دو طرف اتحاد 1 + tan²α = 1/cos²α در α = ${alpha}°`}
              </text>

              {mode === 'pyth' ? (
                <g>
                  {/* Stacked bar of total length 360 = 1.000 */}
                  <rect x="50" y="58" width="360" height="46" rx="10" fill="rgba(148,163,184,0.2)" stroke="#64748b" strokeWidth="1.5" />
                  <rect x="50" y="58" width={360 * s2} height="46" rx="10" fill="#e11d48" opacity="0.85" />
                  <rect x={50 + 360 * s2} y="58" width={360 * c2} height="46" rx="10" fill="#0284c7" opacity="0.85" />

                  <text x={50 + (360 * s2) / 2} y="86" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#fff">
                    {s2 > 0.14 ? `sin² = ${s2.toFixed(3)}` : ''}
                  </text>
                  <text x={50 + 360 * s2 + (360 * c2) / 2} y="86" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#fff">
                    {c2 > 0.14 ? `cos² = ${c2.toFixed(3)}` : ''}
                  </text>

                  {/* Sum indicator */}
                  <line x1="50" y1="122" x2="410" y2="122" stroke="#10b981" strokeWidth="3" />
                  <text x="230" y="144" textAnchor="middle" fontSize="13" fontWeight="900" fill="#059669">
                    مجموع دقیقاً همیشه برابر ۱.۰۰۰ است!
                  </text>

                  {/* (sin + cos)^2 check */}
                  <rect x="50" y="162" width="360" height="36" rx="10" fill="rgba(99,102,241,0.1)" stroke="#6366f1" />
                  <text x="230" y="185" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#4f46e5">
                    (sin α + cos α)² = {((s + c) * (s + c)).toFixed(3)}  =  1 + 2·sin α·cos α = {(1 + 2 * s * c).toFixed(3)}
                  </text>
                </g>
              ) : (
                <g>
                  {!isFinite(lhsTan) ? (
                    <text x="230" y="115" textAnchor="middle" fontSize="13" fontWeight="900" fill="#ef4444">
                      در این زاویه cos α = 0 است؛ هر دو طرف تعریف‌نشده‌اند!
                    </text>
                  ) : (
                    <>
                      <text x="50" y="68" fontSize="11.5" fontWeight="800" fill="#059669">طرف چپ: 1 + tan²α</text>
                      <rect x="50" y="76" width={Math.min(350, (lhsTan / Math.max(lhsTan, 5)) * 340)} height="32" rx="8" fill="#10b981" />
                      <text x="410" y="97" textAnchor="end" fontSize="12" fontWeight="900" fill="#059669">{lhsTan.toFixed(3)}</text>

                      <text x="50" y="136" fontSize="11.5" fontWeight="800" fill="#4f46e5">طرف راست: 1 / cos²α</text>
                      <rect x="50" y="144" width={Math.min(350, (rhsSec / Math.max(lhsTan, 5)) * 340)} height="32" rx="8" fill="#4f46e5" />
                      <text x="410" y="165" textAnchor="end" fontSize="12" fontWeight="900" fill="#4f46e5">{rhsSec.toFixed(3)}</text>
                    </>
                  )}
                </g>
              )}
            </svg>
          ) : (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[240px]">
              <circle cx="230" cy="118" r="82" fill="none" stroke="#94a3b8" strokeWidth="2" />
              <line x1="125" y1="118" x2="335" y2="118" stroke="#64748b" strokeWidth="1.5" />
              <line x1="230" y1="20" x2="230" y2="215" stroke="#64748b" strokeWidth="1.5" />

              {/* Original alpha */}
              <line x1="230" y1="118" x2={230 + 82 * c} y2={118 - 82 * s} stroke="#10b981" strokeWidth="3" />
              <circle cx={230 + 82 * c} cy={118 - 82 * s} r="6" fill="#10b981" />
              <text x={230 + 96 * c} y={118 - 90 * s} textAnchor="middle" fontSize="11" fontWeight="900" fill="#059669">α ({alpha}°)</text>

              {/* Supplementary 180 - alpha */}
              <line x1="230" y1="118" x2={230 + 82 * cosSupp} y2={118 - 82 * sinSupp} stroke="#7c3aed" strokeWidth="2.5" strokeDasharray="5 3" />
              <circle cx={230 + 82 * cosSupp} cy={118 - 82 * sinSupp} r="5.5" fill="#7c3aed" />
              <text x={230 + 98 * cosSupp} y={118 - 90 * sinSupp} textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#7c3aed">180°−α</text>

              {/* Opposite -alpha */}
              <line x1="230" y1="118" x2={230 + 82 * c} y2={118 + 82 * s} stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="5 3" />
              <circle cx={230 + 82 * c} cy={118 + 82 * s} r="5.5" fill="#f59e0b" />
              <text x={230 + 96 * c} y={118 + 94 * s} textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#d97706">−α</text>

              {/* Symmetry lines */}
              <line x1={230 + 82 * c} y1={118 - 82 * s} x2={230 + 82 * cosSupp} y2={118 - 82 * sinSupp} stroke="#e11d48" strokeWidth="1.5" strokeDasharray="3 3" />
              <line x1={230 + 82 * c} y1={118 - 82 * s} x2={230 + 82 * c} y2={118 + 82 * s} stroke="#0284c7" strokeWidth="1.5" strokeDasharray="3 3" />
            </svg>
          )}
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
            آزمون زنده اتحادهای مثلثاتی
          </div>
          <SliderControl label="زاویه آزمون" symbol="\alpha" value={alpha} min={5} max={85} step={1} unit="°" accentClass="text-emerald-600" onChange={setAlpha} />
        </div>
      }
      metrics={
        <>
          <MetricCard label="sin²α + cos²α" value={(s2 + c2).toFixed(4)} color="emerald" sublabel="همواره ثابت = 1" />
          <MetricCard label="tan α · cot α" value={(t * (1 / t)).toFixed(4)} color="cyan" sublabel="معکوس یکدیگر" />
          <MetricCard label="sin(180° − α)" value={sinSupp.toFixed(3)} color="violet" sublabel={`برابر sin α = ${s.toFixed(3)}`} />
          <MetricCard label="cos(180° − α)" value={cosSupp.toFixed(3)} color="amber" sublabel={`برابر −cos α = ${(-c).toFixed(3)}`} />
        </>
      }
      formula={
        <LiveFormulaCard
          formulaTex="\sin^2\alpha + \cos^2\alpha = 1, \qquad 1 + \tan^2\alpha = \frac{1}{\cos^2\alpha}"
          substitutedTex={`(${s.toFixed(2)})^2 + (${c.toFixed(2)})^2 = ${s2.toFixed(3)} + ${c2.toFixed(3)} = 1`}
          symbols={[
            { symbol: '\\sin^2\\alpha', meaning: 'توان دوم سینوس زاویه $\\alpha$' },
            { symbol: '\\cos^2\\alpha', meaning: 'توان دوم کسینوس زاویه $\\alpha$' },
            { symbol: '180^\\circ - \\alpha', meaning: 'زاویه مکمل (سینوس برابر، کسینوس قرینه)' },
            { symbol: '-\\alpha', meaning: 'زاویه قرینه (کسینوس برابر، سینوس قرینه)' },
          ]}
          insight="اتحادها به ازای **هر زاویه مجاز** برقرارند! با تغییر اسلایدر $\alpha$ ببینید که مساحت کل دو نوار $\sin^2\alpha$ و $\cos^2\alpha$ هرگز از $1$ تکان نمی‌خورد."
        />
      }
    />
  );
};
