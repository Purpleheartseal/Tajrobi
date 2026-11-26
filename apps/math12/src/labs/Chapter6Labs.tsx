import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
  fmtNum,
  fmtSign,
} from '../components/LabUI';
import { RichMathText } from '../components/MathTex';

/* =========================================================
   LAB 6-1: Conic Section Angle Slicer & Ellipse Foci String Lab
   ========================================================= */
export const Lab6_1: React.FC = () => {
  const [mode, setMode] = useState<'ellipse' | 'cone'>('ellipse');

  // Ellipse string mode: a > b
  const [a, setA] = useState(5);
  const [b, setB] = useState(3);
  const [phiDeg, setPhiDeg] = useState(50);

  // Cone slicer mode: cone generator angle from horizontal = 60 deg (half-apex 30 deg)
  const [tiltDeg, setTiltDeg] = useState(25);

  const safeB = Math.min(b, a - 0.5);
  const c = Math.sqrt(Math.max(0.01, a * a - safeB * safeB));
  const ecc = c / a;
  const phi = (phiDeg * Math.PI) / 180;
  const px = a * Math.cos(phi);
  const py = safeB * Math.sin(phi);
  const pf1 = Math.hypot(px - c, py);
  const pf2 = Math.hypot(px + c, py);

  const ecx = 230;
  const ecy = 144;
  const esc = 32;
  const toEX = (x: number) => ecx + x * esc;
  const toEY = (y: number) => ecy - y * esc;

  // Cone classification (generator tilt from horizontal = 60 deg)
  const conicKind =
    tiltDeg === 0
      ? { name: 'دایره (Circle)', en: 'Circle', col: '#0284c7', desc: 'صفحه بر محور مخروط عمود است ($\\theta = 0^\\circ$).' }
      : tiltDeg < 60
      ? { name: 'بیضی (Ellipse)', en: 'Ellipse', col: '#10b981', desc: 'صفحه مایل است و همه مولدهای یک پوسته را قطع می‌کند ($0^\\circ < \\theta < 60^\\circ$).' }
      : tiltDeg === 60
      ? { name: 'سهمی (Parabola)', en: 'Parabola', col: '#f59e0b', desc: 'صفحه دقیقاً **موازی با مولد مخروط** است ($\\theta = 60^\\circ$).' }
      : { name: 'هذلولی (Hyperbola)', en: 'Hyperbola', col: '#e11d48', desc: 'صفحه هر دو پوسته بالا و پایین مخروط را قطع می‌کند ($\\theta > 60^\\circ$).' };

  const radTilt = (tiltDeg * Math.PI) / 180;
  const planeDx = Math.cos(radTilt) * 90;
  const planeDy = Math.sin(radTilt) * 90;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-sky-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'ellipse', label: 'مکان هندسی بیضی (PF + PF\' = 2a)' },
                { value: 'cone', label: 'برش سطح مخروطی با صفحه' },
              ]}
            />
          </div>

          {mode === 'ellipse' ? (
            <svg viewBox="0 0 460 284" className="w-full h-auto max-h-[295px]">
              <rect x="16" y="12" width="428" height="260" rx="10" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" />
              <line x1="24" y1={ecy} x2="436" y2={ecy} stroke="#cbd5e1" strokeWidth="1.2" />
              <line x1={ecx} y1="22" x2={ecx} y2="266" stroke="#cbd5e1" strokeWidth="1.2" />

              {/* Ellipse */}
              <ellipse
                cx={ecx}
                cy={ecy}
                rx={a * esc}
                ry={safeB * esc}
                fill="rgba(14,165,233,0.08)"
                stroke="#0284c7"
                strokeWidth="3"
              />

              {/* Right triangle O-B-F showing a^2 = b^2 + c^2 */}
              <polygon
                points={`${ecx},${ecy} ${toEX(c)},${ecy} ${ecx},${toEY(safeB)}`}
                fill="rgba(99,102,241,0.14)"
                stroke="#6366f1"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <text x={(ecx + toEX(c)) / 2} y={ecy + 14} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#4f46e5">c={fmtNum(c, 1)}</text>
              <text x={ecx - 18} y={(ecy + toEY(safeB)) / 2} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#4f46e5">b={fmtNum(safeB, 1)}</text>

              {/* Taut String PF + PF' */}
              <line x1={toEX(-c)} y1={ecy} x2={toEX(px)} y2={toEY(py)} stroke="#f59e0b" strokeWidth="2.6" />
              <line x1={toEX(c)} y1={ecy} x2={toEX(px)} y2={toEY(py)} stroke="#e11d48" strokeWidth="2.6" />

              {/* Foci F' and F */}
              <circle cx={toEX(-c)} cy={ecy} r="5.5" fill="#f59e0b" stroke="#fff" strokeWidth="1.8" />
              <text x={toEX(-c)} y={ecy + 18} textAnchor="middle" fontSize="10" fontWeight="900" fill="#d97706">F&apos;</text>
              <circle cx={toEX(c)} cy={ecy} r="5.5" fill="#e11d48" stroke="#fff" strokeWidth="1.8" />
              <text x={toEX(c)} y={ecy + 18} textAnchor="middle" fontSize="10" fontWeight="900" fill="#e11d48">F</text>

              {/* Moving point P */}
              <circle cx={toEX(px)} cy={toEY(py)} r="6.5" fill="#0284c7" stroke="#fff" strokeWidth="2" />
              <text x={toEX(px) + 10} y={toEY(py) - 8} fontSize="10.5" fontWeight="900" fill="#0284c7">P</text>

              {/* Constant sum badge */}
              <rect x="26" y="20" width="214" height="24" rx="7" className="fill-sky-50 dark:fill-sky-950/80 stroke-sky-200 dark:stroke-sky-800" />
              <text x="133" y="36" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0369a1">
                PF + PF&apos; = {fmtNum(pf1, 2)} + {fmtNum(pf2, 2)} = {fmtNum(2 * a, 1)} = 2a
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 460 284" className="w-full h-auto max-h-[295px]">
              <rect x="16" y="12" width="428" height="260" rx="10" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" />
              {/* Double Cone on Left (apex at 130, 142) */}
              <line x1="130" y1="24" x2="130" y2="260" stroke="#94a3b8" strokeWidth="1.3" strokeDasharray="5 4" />
              {/* Upper cone */}
              <polygon points="130,142 74,44 186,44" fill="rgba(14,165,233,0.12)" stroke="#0284c7" strokeWidth="2" />
              <ellipse cx="130" cy="44" rx="56" ry="12" fill="rgba(14,165,233,0.16)" stroke="#0284c7" strokeWidth="1.6" />
              {/* Lower cone */}
              <polygon points="130,142 74,240 186,240" fill="rgba(14,165,233,0.12)" stroke="#0284c7" strokeWidth="2" />
              <ellipse cx="130" cy="240" rx="56" ry="12" fill="rgba(14,165,233,0.16)" stroke="#0284c7" strokeWidth="1.6" />

              {/* Cutting Plane (pivoting at lower cone midpoint 145, 192) */}
              <line
                x1={145 - planeDx}
                y1={192 + planeDy}
                x2={145 + planeDx}
                y2={192 - planeDy}
                stroke={conicKind.col}
                strokeWidth="3.2"
              />
              <circle cx="130" cy="142" r="4" fill="#64748b" />
              <text x="130" y="264" textAnchor="middle" fontSize="9.5" fontWeight="800" className="fill-slate-500">
                Plane Tilt θ = {tiltDeg}° (Generator = 60°)
              </text>

              {/* Right Pane: Resulting 2D Conic Cross-Section */}
              <rect x="242" y="34" width="186" height="214" rx="12" className="fill-slate-50 dark:fill-slate-900 stroke-slate-200 dark:stroke-slate-800" />
              <text x="335" y="58" textAnchor="middle" fontSize="12" fontWeight="900" fill={conicKind.col}>
                {conicKind.en}
              </text>

              {tiltDeg === 0 && (
                <circle cx="335" cy="148" r="52" fill="rgba(2,132,199,0.12)" stroke="#0284c7" strokeWidth="3.2" />
              )}
              {tiltDeg > 0 && tiltDeg < 60 && (
                <ellipse
                  cx="335"
                  cy="148"
                  rx={42 + (tiltDeg / 60) * 32}
                  ry={46 - (tiltDeg / 60) * 14}
                  fill="rgba(16,185,129,0.12)"
                  stroke="#10b981"
                  strokeWidth="3.2"
                />
              )}
              {tiltDeg === 60 && (
                <path d="M 272 222 Q 335 56 398 222" fill="none" stroke="#f59e0b" strokeWidth="3.4" />
              )}
              {tiltDeg > 60 && (
                <>
                  <path d="M 284 78 Q 335 138 386 78" fill="none" stroke="#e11d48" strokeWidth="3.2" />
                  <path d="M 284 222 Q 335 162 386 222" fill="none" stroke="#e11d48" strokeWidth="3.2" />
                </>
              )}
            </svg>
          )}
        </div>
      }
      controls={
        mode === 'ellipse' ? (
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              تنظیم قطرهای بیضی و حرکت مداد روی نخ ثابت
            </h3>
            <SliderControl label="نیم‌قطر بزرگ" symbol="a" value={a} min={2.5} max={5.5} step={0.5} accentClass="text-sky-600" onChange={setA} />
            <SliderControl label="نیم‌قطر کوچک" symbol="b" value={safeB} min={1} max={Math.max(1.5, a - 0.5)} step={0.5} accentClass="text-indigo-600" onChange={setB} />
            <SliderControl label="موقعیت نقطه $P$ روی بیضی" symbol="\varphi" value={phiDeg} min={0} max={360} step={5} unit="°" accentClass="text-amber-600" onChange={setPhiDeg} />
          </div>
        ) : (
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              زاویه صفحه برش نسبت به افق را تغییر دهید
            </h3>
            <SliderControl label="زاویه شیب صفحه برش" symbol="\theta" value={tiltDeg} min={0} max={90} step={5} unit="°" accentClass="text-sky-600" onChange={setTiltDeg} />
            <div className="flex flex-wrap gap-1.5">
              {[
                { deg: 0, lbl: 'دایره (0°)' },
                { deg: 30, lbl: 'بیضی (30°)' },
                { deg: 60, lbl: 'سهمی (60°)' },
                { deg: 80, lbl: 'هذلولی (80°)' },
              ].map((bItem) => (
                <button
                  key={bItem.deg}
                  type="button"
                  onClick={() => setTiltDeg(bItem.deg)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800 cursor-pointer"
                >
                  {bItem.lbl}
                </button>
              ))}
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-3 text-xs leading-6 text-slate-700 dark:text-slate-300">
              <strong>مقطع حاصل: {conicKind.name}</strong>
              <br />
              <RichMathText text={conicKind.desc} />
            </div>
          </div>
        )
      }
      formula={
        <LiveFormulaCard
          title={mode === 'ellipse' ? 'روابط بنیادی بیضی و خروج از مرکز' : 'قانون تشکیل مقاطع مخروطی'}
          formulaTex={
            mode === 'ellipse'
              ? `PF + PF' = 2a, \\qquad a^2 = b^2 + c^2, \\qquad e = \\frac{c}{a}`
              : `\\theta = 0^\\circ \\;(\\text{دایره}), \\quad 0^\\circ < \\theta < 60^\\circ \\;(\\text{بیضی}), \\quad \\theta = 60^\\circ \\;(\\text{سهمی}), \\quad \\theta > 60^\\circ \\;(\\text{هذلولی})`
          }
          substitutedTex={
            mode === 'ellipse'
              ? `c = \\sqrt{${fmtNum(a, 1)}^2 - ${fmtNum(safeB, 1)}^2} = ${fmtNum(c, 2)}, \\qquad e = \\frac{${fmtNum(c, 2)}}{${fmtNum(a, 1)}} = ${fmtNum(ecc, 3)}`
              : `\\text{زاویه فعلی: } \\theta = ${tiltDeg}^\\circ \\implies \\text{${conicKind.name}}`
          }
          symbols={
            mode === 'ellipse'
              ? [
                  { symbol: '2a, 2b', meaning: 'طول قطر بزرگ و قطر کوچک بیضی' },
                  { symbol: '2c', meaning: 'فاصله کانونی $FF\'$' },
                  { symbol: 'e = c/a', meaning: 'خروج از مرکز ($0 < e < 1$؛ هرچه کوچک‌تر، دایره‌ای‌تر)' },
                ]
              : [
                  { symbol: '\\theta', meaning: 'زاویه صفحه برش با صفحه افقی عمود بر محور مخروط' },
                  { symbol: '60^\\circ', meaning: 'زاویه مولد این مخروط با افق (مرز دقیق تشکیل سهمی)' },
                ]
          }
          insight={
            mode === 'ellipse'
              ? 'با چرخاندن نقطه $P$ دور بیضی می‌بینید که تکه‌های زرد و قرمز تغییر طول می‌دهند ولی مجموعشان همیشه ثابت و برابر $2a$ است!'
              : 'وقتی صفحه برش دقیقاً موازی مولد مخروط ($60^\\circ$) شود، منحنی باز شده و سهمی پدید می‌آید.'
          }
        />
      }
      metrics={
        mode === 'ellipse' ? (
          <>
            <MetricCard label="فاصله کانونی ($2c$)" value={fmtNum(2 * c, 2)} sublabel={`قطر بزرگ: $${fmtNum(2 * a, 1)}$ | کوچک: $${fmtNum(2 * safeB, 1)}$`} color="sky" />
            <MetricCard label="خروج از مرکز ($e = c/a$)" value={fmtNum(ecc, 3)} sublabel={ecc < 0.4 ? 'نزدیک به دایره' : ecc > 0.8 ? 'بسیار کشیده' : 'بیضی متعادل'} color="indigo" />
          </>
        ) : (
          <>
            <MetricCard label="نوع مقطع مخروطی" value={conicKind.en} sublabel={conicKind.name} color="sky" />
            <MetricCard label="زاویه صفحه برش" value={`${tiltDeg}°`} sublabel="مقایسه با زاویه مولد $60^\circ$" color="amber" />
          </>
        )
      }
    />
  );
};

/* =========================================================
   LAB 6-2: Circle Equation & Line-Circle Tangency/Secant Comparator
   ========================================================= */
export const Lab6_2: React.FC = () => {
  const [alpha, setAlpha] = useState(1);
  const [beta, setBeta] = useState(-1);
  const [radius, setRadius] = useState(3);
  const [lineC, setLineC] = useState(-10); // Line: 3x - 4y + lineC = 0

  // General form: x^2 + y^2 + ax + by + c = 0
  const genA = -2 * alpha;
  const genB = -2 * beta;
  const genC = alpha * alpha + beta * beta - radius * radius;
  const disc = genA * genA + genB * genB - 4 * genC;

  // Line L: 3x - 4y + lineC = 0
  const A = 3;
  const B = -4;
  const denom = 5;
  const raw = A * alpha + B * beta + lineC;
  const dist = Math.abs(raw) / denom;
  const footX = alpha - (A * raw) / 25;
  const footY = beta - (B * raw) / 25;

  const isTangent = Math.abs(dist - radius) < 0.08;
  const isSecant = dist < radius - 0.08;
  const chordLen = isSecant ? 2 * Math.sqrt(Math.max(0, radius * radius - dist * dist)) : 0;

  // Intersection points if secant (direction vector of line is (4, 3) / 5)
  const halfChord = chordLen / 2;
  const p1X = footX + (4 / 5) * halfChord;
  const p1Y = footY + (3 / 5) * halfChord;
  const p2X = footX - (4 / 5) * halfChord;
  const p2Y = footY - (3 / 5) * halfChord;

  // SVG coords: x in [-6, 6], y in [-5, 5]
  const cx = 230;
  const cy = 144;
  const sc = 26;
  const toX = (x: number) => cx + x * sc;
  const toY = (y: number) => cy - y * sc;

  const lx1 = -7;
  const ly1 = (A * lx1 + lineC) / 4;
  const lx2 = 7;
  const ly2 = (A * lx2 + lineC) / 4;

  const statusText = isTangent
    ? 'مماس بر دایره (d = R)'
    : isSecant
    ? 'متقاطع در ۲ نقطه (d < R)'
    : 'متخارج / بی‌برخورد (d > R)';

  // Snap lineC to make line tangent!
  const snapTangent = () => {
    // 3*alpha - 4*beta + C = -5*R (or +5*R)
    const targetC = Math.round(5 * radius - (3 * alpha - 4 * beta));
    setLineC(Math.max(-25, Math.min(25, targetC)));
  };

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-sky-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <svg viewBox="0 0 460 286" className="w-full h-auto max-h-[296px]">
            <defs>
              <clipPath id="clip12-6-2">
                <rect x="20" y="12" width="420" height="262" rx="10" />
              </clipPath>
            </defs>
            <rect x="20" y="12" width="420" height="262" rx="10" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" />
            <g clipPath="url(#clip12-6-2)">
              {[-6, -4, -2, 2, 4, 6].map((g) => (
                <line key={`gx-${g}`} x1={toX(g)} y1="12" x2={toX(g)} y2="274" className="stroke-slate-100 dark:stroke-slate-800/70" />
              ))}
              {[-4, -2, 2, 4].map((g) => (
                <line key={`gy-${g}`} x1="20" y1={toY(g)} x2="440" y2={toY(g)} className="stroke-slate-100 dark:stroke-slate-800/70" />
              ))}
              <line x1="20" y1={cy} x2="440" y2={cy} stroke="#64748b" strokeWidth="1.4" />
              <line x1={cx} y1="274" x2={cx} y2="12" stroke="#64748b" strokeWidth="1.4" />

              {/* Circle */}
              <circle
                cx={toX(alpha)}
                cy={toY(beta)}
                r={radius * sc}
                fill="rgba(14,165,233,0.10)"
                stroke="#0284c7"
                strokeWidth="3"
              />

              {/* Line L */}
              <line
                x1={toX(lx1)}
                y1={toY(ly1)}
                x2={toX(lx2)}
                y2={toY(ly2)}
                stroke={isTangent ? '#10b981' : isSecant ? '#f59e0b' : '#ef4444'}
                strokeWidth="2.6"
              />

              {/* Highlighted chord AB if secant */}
              {isSecant && (
                <>
                  <line x1={toX(p1X)} y1={toY(p1Y)} x2={toX(p2X)} y2={toY(p2Y)} stroke="#d97706" strokeWidth="4" />
                  <circle cx={toX(p1X)} cy={toY(p1Y)} r="4.5" fill="#d97706" stroke="#fff" strokeWidth="1.4" />
                  <circle cx={toX(p2X)} cy={toY(p2Y)} r="4.5" fill="#d97706" stroke="#fff" strokeWidth="1.4" />
                </>
              )}

              {/* Perpendicular distance d = OH */}
              <line
                x1={toX(alpha)}
                y1={toY(beta)}
                x2={toX(footX)}
                y2={toY(footY)}
                stroke="#e11d48"
                strokeWidth="2.2"
                strokeDasharray="4 3"
              />
              <circle cx={toX(footX)} cy={toY(footY)} r="4.5" fill={isTangent ? '#10b981' : '#e11d48'} stroke="#fff" strokeWidth="1.5" />

              {/* Center O */}
              <circle cx={toX(alpha)} cy={toY(beta)} r="5.5" fill="#0284c7" stroke="#fff" strokeWidth="2" />
              <text x={toX(alpha) + 8} y={toY(beta) - 8} fontSize="10" fontWeight="900" fill="#0369a1">
                O({alpha}, {beta})
              </text>

              {/* Status badge */}
              <rect x="28" y="20" width="184" height="24" rx="7" className="fill-slate-100/95 dark:fill-slate-900/95 stroke-slate-200 dark:stroke-slate-700" />
              <text
                x="120"
                y="36"
                textAnchor="middle"
                fontSize="10"
                fontWeight="900"
                fill={isTangent ? '#059669' : isSecant ? '#d97706' : '#dc2626'}
              >
                d = {fmtNum(dist, 2)}  {isTangent ? '=' : isSecant ? '<' : '>'}  R = {radius}
              </text>
            </g>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
            <RichMathText text="تنظیم مرکز و شعاع دایره و جابه‌جایی خط $3x - 4y + C = 0$" />
          </h3>
          <SliderControl label="طول مرکز دایره" symbol="\alpha" value={alpha} min={-3} max={3} step={1} accentClass="text-sky-600" onChange={setAlpha} />
          <SliderControl label="عرض مرکز دایره" symbol="\beta" value={beta} min={-2} max={2} step={1} accentClass="text-indigo-600" onChange={setBeta} />
          <SliderControl label="شعاع دایره" symbol="R" value={radius} min={1} max={4} step={0.5} accentClass="text-cyan-600" onChange={setRadius} />
          <SliderControl label="عدد ثابت خط $3x - 4y + C = 0$" symbol="C" value={lineC} min={-25} max={25} step={1} accentClass="text-amber-600" onChange={setLineC} />
          <button
            type="button"
            onClick={snapTangent}
            className="w-full py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-extrabold cursor-pointer"
          >
            <RichMathText text="تنظیم دقیق خط به حالت **مماس** ($d = R$)" />
          </button>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="معادله استاندارد، گسترده و فاصله مرکز از خط"
          formulaTex={`(x ${fmtSign(-alpha, 0)})^2 + (y ${fmtSign(-beta, 0)})^2 = ${fmtNum(radius * radius, 2)} \\iff x^2 + y^2 ${fmtSign(genA, 0)}x ${fmtSign(genB, 0)}y ${fmtSign(genC, 2)} = 0`}
          substitutedTex={`d(O, L) = \\frac{|3(${alpha}) - 4(${beta}) ${fmtSign(lineC, 0)}|}{\\sqrt{3^2 + (-4)^2}} = \\frac{${Math.abs(raw)}}{5} = ${fmtNum(dist, 2)}`}
          symbols={[
            { symbol: 'O(\\alpha, \\beta)', meaning: 'مرکز دایره ($\\alpha = -a/2,\\; \\beta = -b/2$)' },
            { symbol: 'a^2+b^2-4c', meaning: `شرط تشکیل دایره (در اینجا برابر $${fmtNum(disc, 1)} > 0$)` },
            { symbol: 'd(O, L)', meaning: 'فاصله عمودی مرکز دایره تا خط $3x - 4y + C = 0$' },
          ]}
          insight="هرگاه $d < R$ باشد، خط از دایره وتری به طول $2\sqrt{R^2 - d^2}$ جدا می‌کند؛ و دقیقاً وقتی $d = R$ شود، طول وتر صفر شده و خط بر دایره مماس می‌گردد!"
        />
      }
      metrics={
        <>
          <MetricCard
            label="وضعیت خط و دایره"
            value={isTangent ? 'مماس (d = R)' : isSecant ? 'متقاطع (d < R)' : 'بی‌برخورد (d > R)'}
            sublabel={statusText}
            color={isTangent ? 'emerald' : isSecant ? 'amber' : 'rose'}
          />
          <MetricCard
            label="طول وتر جداشده ($2\sqrt{R^2 - d^2}$)"
            value={isSecant ? fmtNum(chordLen, 2) : '0'}
            sublabel={isSecant ? 'پاره‌خط ضخیم نارنجی' : isTangent ? 'تنها ۱ نقطه تماس' : 'بدون نقطه مشترک'}
            color="sky"
          />
        </>
      }
    />
  );
};
