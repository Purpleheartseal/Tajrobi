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

/* =========================================================
   LAB 1-1: Analytical Geometry (Point-to-Line & Two Points)
   ========================================================= */
export const Lab1_1: React.FC = () => {
  const [mode, setMode] = useState<'ptLine' | 'twoPts'>('ptLine');

  // Mode 1: Point P(x0, y0) and Line a*x + b*y + c = 0
  const [a, setA] = useState(3);
  const [b, setB] = useState(-4);
  const [c, setC] = useState(0);
  const [x0, setX0] = useState(2);
  const [y0, setY0] = useState(-1);

  // Mode 2: Two points A(x1, y1), B(x2, y2)
  const [x1, setX1] = useState(-3);
  const [y1, setY1] = useState(-1);
  const [x2, setX2] = useState(3);
  const [y2, setY2] = useState(3);

  // Coordinate mapping: x in [-6, 6], y in [-5, 5] on 460x280 SVG
  const cx = 230;
  const cy = 140;
  const scale = 25;
  const toX = (x: number) => cx + x * scale;
  const toY = (y: number) => cy - y * scale;

  // Mode 1 math
  const denom = Math.sqrt(a * a + b * b) || 1;
  const rawVal = a * x0 + b * y0 + c;
  const dist = Math.abs(rawVal) / denom;
  const footX = x0 - (a * rawVal) / (a * a + b * b || 1);
  const footY = y0 - (b * rawVal) / (a * a + b * b || 1);

  // Compute line endpoints clipped to [-7, 7] x [-6, 6]
  let lx1 = -7, ly1 = 0, lx2 = 7, ly2 = 0;
  if (Math.abs(b) > 0.01) {
    lx1 = -7;
    ly1 = -(a * lx1 + c) / b;
    lx2 = 7;
    ly2 = -(a * lx2 + c) / b;
  } else if (Math.abs(a) > 0.01) {
    lx1 = -c / a;
    lx2 = -c / a;
    ly1 = -6;
    ly2 = 6;
  }

  // Mode 2 math
  const dx = x2 - x1;
  const dy = y2 - y1;
  const segLen = Math.hypot(dx, dy);
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  const hasSlope = Math.abs(dx) > 1e-6;
  const slope = hasSlope ? dy / dx : Infinity;
  const perpSlope = hasSlope && Math.abs(slope) > 1e-6 ? -1 / slope : Infinity;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'ptLine', label: 'فاصله نقطه از خط' },
                { value: 'twoPts', label: 'فاصله دو نقطه، شیب و نقطه میانی' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 280" className="w-full h-auto max-h-[290px]">
            <defs>
              <clipPath id="clip1-1">
                <rect x="20" y="12" width="420" height="256" rx="10" />
              </clipPath>
            </defs>
            <rect
              x="20"
              y="12"
              width="420"
              height="256"
              rx="10"
              className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800"
              strokeWidth="1.2"
            />
            <g clipPath="url(#clip1-1)">
              {/* Grid */}
              {[-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6].map((g) => (
                <line
                  key={`gx-${g}`}
                  x1={toX(g)}
                  y1="12"
                  x2={toX(g)}
                  y2="268"
                  className="stroke-slate-100 dark:stroke-slate-800/70"
                  strokeWidth="1"
                />
              ))}
              {[-4, -3, -2, -1, 1, 2, 3, 4].map((g) => (
                <line
                  key={`gy-${g}`}
                  x1="20"
                  y1={toY(g)}
                  x2="440"
                  y2={toY(g)}
                  className="stroke-slate-100 dark:stroke-slate-800/70"
                  strokeWidth="1"
                />
              ))}

              {/* Axes */}
              <line x1="20" y1={cy} x2="438" y2={cy} stroke="#64748b" strokeWidth="1.6" />
              <line x1={cx} y1="268" x2={cx} y2="14" stroke="#64748b" strokeWidth="1.6" />
              <text x="426" y={cy - 6} fontSize="11" fontWeight="800" className="fill-slate-500">
                x
              </text>
              <text x={cx + 7} y="26" fontSize="11" fontWeight="800" className="fill-slate-500">
                y
              </text>
              {[-5, -3, -1, 1, 3, 5].map((t) => (
                <text key={`tx-${t}`} x={toX(t)} y={cy + 13} textAnchor="middle" fontSize="9" className="fill-slate-400">
                  {t}
                </text>
              ))}
              {[-4, -2, 2, 4].map((t) => (
                <text key={`ty-${t}`} x={cx - 10} y={toY(t) + 3} textAnchor="end" fontSize="9" className="fill-slate-400">
                  {t}
                </text>
              ))}

              {mode === 'ptLine' ? (
                <>
                  {/* Tangent circle around P */}
                  {dist > 0.05 && (
                    <circle
                      cx={toX(x0)}
                      cy={toY(y0)}
                      r={dist * scale}
                      fill="rgba(6,182,212,0.08)"
                      stroke="#06b6d4"
                      strokeWidth="1.3"
                      strokeDasharray="4 4"
                    />
                  )}
                  {/* Line L */}
                  <line
                    x1={toX(lx1)}
                    y1={toY(ly1)}
                    x2={toX(lx2)}
                    y2={toY(ly2)}
                    stroke="#0284c7"
                    strokeWidth="2.8"
                  />
                  {/* Perpendicular segment PH */}
                  <line
                    x1={toX(x0)}
                    y1={toY(y0)}
                    x2={toX(footX)}
                    y2={toY(footY)}
                    stroke="#ef4444"
                    strokeWidth="2.4"
                    strokeDasharray="5 3"
                  />
                  {/* Foot H */}
                  <circle cx={toX(footX)} cy={toY(footY)} r="4.5" fill="#0284c7" stroke="#fff" strokeWidth="1.5" />
                  <text
                    x={toX(footX) + 8}
                    y={toY(footY) - 6}
                    fontSize="10"
                    fontWeight="800"
                    fill="#0284c7"
                  >
                    H({fmtNum(footX, 1)}, {fmtNum(footY, 1)})
                  </text>
                  {/* Point P */}
                  <circle cx={toX(x0)} cy={toY(y0)} r="6.5" fill="#ef4444" stroke="#fff" strokeWidth="2" />
                  <text
                    x={toX(x0) + 9}
                    y={toY(y0) - 8}
                    fontSize="11"
                    fontWeight="900"
                    fill="#dc2626"
                  >
                    P({x0}, {y0})
                  </text>
                  {/* Distance badge */}
                  <rect x="28" y="20" width="138" height="24" rx="7" className="fill-rose-50 dark:fill-rose-950/80 stroke-rose-200 dark:stroke-rose-800" />
                  <text x="97" y="36" textAnchor="middle" fontSize="11" fontWeight="900" fill="#e11d48">
                    d(P, L) = {fmtNum(dist, 2)}
                  </text>
                </>
              ) : (
                <>
                  {/* Extended line AB */}
                  {segLen > 0.05 && (
                    <line
                      x1={toX(midX - (dx / segLen) * 10)}
                      y1={toY(midY - (dy / segLen) * 10)}
                      x2={toX(midX + (dx / segLen) * 10)}
                      y2={toY(midY + (dy / segLen) * 10)}
                      stroke="#94a3b8"
                      strokeWidth="1.4"
                      strokeDasharray="5 4"
                    />
                  )}
                  {/* Right triangle legs dx, dy */}
                  <line
                    x1={toX(x1)}
                    y1={toY(y1)}
                    x2={toX(x2)}
                    y2={toY(y1)}
                    stroke="#f59e0b"
                    strokeWidth="1.8"
                    strokeDasharray="4 3"
                  />
                  <line
                    x1={toX(x2)}
                    y1={toY(y1)}
                    x2={toX(x2)}
                    y2={toY(y2)}
                    stroke="#10b981"
                    strokeWidth="1.8"
                    strokeDasharray="4 3"
                  />
                  {/* Segment AB */}
                  <line
                    x1={toX(x1)}
                    y1={toY(y1)}
                    x2={toX(x2)}
                    y2={toY(y2)}
                    stroke="#0284c7"
                    strokeWidth="3"
                  />
                  {/* Midpoint M */}
                  <circle cx={toX(midX)} cy={toY(midY)} r="5.5" fill="#8b5cf6" stroke="#fff" strokeWidth="1.8" />
                  <text x={toX(midX) + 8} y={toY(midY) + 14} fontSize="10" fontWeight="800" fill="#7c3aed">
                    M({fmtNum(midX, 1)}, {fmtNum(midY, 1)})
                  </text>
                  {/* Points A & B */}
                  <circle cx={toX(x1)} cy={toY(y1)} r="6" fill="#10b981" stroke="#fff" strokeWidth="2" />
                  <text x={toX(x1) - 8} y={toY(y1) - 9} textAnchor="end" fontSize="11" fontWeight="900" fill="#059669">
                    A({x1}, {y1})
                  </text>
                  <circle cx={toX(x2)} cy={toY(y2)} r="6" fill="#ef4444" stroke="#fff" strokeWidth="2" />
                  <text x={toX(x2) + 8} y={toY(y2) - 9} fontSize="11" fontWeight="900" fill="#dc2626">
                    B({x2}, {y2})
                  </text>
                </>
              )}
            </g>
          </svg>
        </div>
      }
      controls={
        mode === 'ptLine' ? (
          <div className="space-y-3.5">
            <div className="text-xs font-extrabold text-cyan-700 dark:text-cyan-300">
              پارامترهای خط $ax + by + c = 0$ و نقطه $P(x_0, y_0)$
            </div>
            <SliderControl label="ضریب طول" symbol="a" value={a} min={-5} max={5} step={1} onChange={(v) => setA(v === 0 && b === 0 ? 1 : v)} accentClass="text-cyan-600" />
            <SliderControl label="ضریب عرض" symbol="b" value={b} min={-5} max={5} step={1} onChange={(v) => setB(v === 0 && a === 0 ? 1 : v)} accentClass="text-cyan-600" />
            <SliderControl label="مقدار ثابت" symbol="c" value={c} min={-10} max={10} step={1} onChange={setC} accentClass="text-indigo-600" />
            <SliderControl label="طول نقطه $P$" symbol="x_0" value={x0} min={-5} max={5} step={0.5} onChange={setX0} accentClass="text-rose-600" />
            <SliderControl label="عرض نقطه $P$" symbol="y_0" value={y0} min={-4} max={4} step={0.5} onChange={setY0} accentClass="text-rose-600" />
          </div>
        ) : (
          <div className="space-y-3.5">
            <div className="text-xs font-extrabold text-cyan-700 dark:text-cyan-300">
              مختصات دو نقطه $A(x_1, y_1)$ و $B(x_2, y_2)$
            </div>
            <SliderControl label="طول نقطه $A$" symbol="x_A" value={x1} min={-5} max={5} step={1} onChange={setX1} accentClass="text-emerald-600" />
            <SliderControl label="عرض نقطه $A$" symbol="y_A" value={y1} min={-4} max={4} step={1} onChange={setY1} accentClass="text-emerald-600" />
            <SliderControl label="طول نقطه $B$" symbol="x_B" value={x2} min={-5} max={5} step={1} onChange={setX2} accentClass="text-rose-600" />
            <SliderControl label="عرض نقطه $B$" symbol="y_B" value={y2} min={-4} max={4} step={1} onChange={setY2} accentClass="text-rose-600" />
          </div>
        )
      }
      formula={
        mode === 'ptLine' ? (
          <LiveFormulaCard
            formulaTex="d(P, L) = \frac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}}"
            substitutedTex={`d = \\frac{|(${a})(${x0}) + (${b})(${y0}) ${fmtSign(c, 0)}|}{\\sqrt{(${a})^2 + (${b})^2}} = \\frac{${fmtNum(Math.abs(rawVal), 2)}}{${fmtNum(denom, 2)}} = ${fmtNum(dist, 2)}`}
            symbols={[
              { symbol: 'P(x_0, y_0)', meaning: 'مختصات نقطه خارج (یا روی) خط' },
              { symbol: 'a, b, c', meaning: 'ضرایب معادله خط $ax + by + c = 0$' },
              { symbol: 'H', meaning: 'پای عمود از $P$ بر خط $L$' },
              { symbol: 'd', meaning: 'کوتاه‌ترین فاصله نقطه تا خط (شعاع دایره مماس)' },
            ]}
            insight="دایره خط‌چین آبی به مرکز $P$ و شعاع $d$ دقیقاً در پای عمود $H$ بر خط $L$ مماس است. اگر $d = 0$ شود نقطه $P$ روی خود خط قرار می‌گیرد."
          />
        ) : (
          <LiveFormulaCard
            formulaTex="AB = \sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}, \qquad m = \frac{y_B - y_A}{x_B - x_A}"
            substitutedTex={`AB = \\sqrt{(${dx})^2 + (${dy})^2} = ${fmtNum(segLen, 2)}, \\qquad M = (${fmtNum(midX, 1)},\\; ${fmtNum(midY, 1)})`}
            symbols={[
              { symbol: 'AB', meaning: 'فاصله دو نقطه (وتر مثلث قائم‌الزاویه)' },
              { symbol: 'M', meaning: 'نقطه وسط پاره‌خط $AB$' },
              { symbol: 'm', meaning: 'شیب خط $AB$ (برای خط موازی برابر $m$)' },
              { symbol: 'm_{\\perp}', meaning: 'شیب خط عمود بر $AB$ ($m \\cdot m_{\\perp} = -1$)' },
            ]}
            insight="ضلع‌های خط‌چین نارنجی ($\Delta x$) و سبز ($\Delta y$) مثلث فیثاغورس فاصله دو نقطه را می‌سازند؛ شیب برابر نسبت ضلع عمودی به افقی است."
          />
        )
      }
      metrics={
        mode === 'ptLine' ? (
          <>
            <MetricCard label="فاصله نقطه از خط ($d$)" value={fmtNum(dist, 2)} color="rose" sublabel={dist < 0.01 ? 'نقطه روی خط است!' : 'شعاع دایره مماس'} />
            <MetricCard label="شیب خط $L$" value={Math.abs(b) > 0.01 ? fmtNum(-a / b, 2) : 'تعریف‌نشده'} color="cyan" sublabel={Math.abs(b) > 0.01 ? 'm = -a/b' : 'خط قائم'} />
            <MetricCard label="شیب خط عمود ($PH$)" value={Math.abs(a) > 0.01 ? fmtNum(b / a, 2) : 'تعریف‌نشده'} color="indigo" sublabel="m · m' = -1" />
            <MetricCard label="مختصات پای عمود $H$" value={`(${fmtNum(footX, 1)}, ${fmtNum(footY, 1)})`} color="emerald" />
          </>
        ) : (
          <>
            <MetricCard label="فاصله دو نقطه ($AB$)" value={fmtNum(segLen, 2)} color="cyan" />
            <MetricCard label="نقطه وسط ($M$)" value={`(${fmtNum(midX, 1)}, ${fmtNum(midY, 1)})`} color="violet" />
            <MetricCard label="شیب خط ($m$)" value={hasSlope ? fmtNum(slope, 2) : '∞'} color="emerald" sublabel={hasSlope ? 'خط موازی همین شیب را دارد' : 'خط قائم'} />
            <MetricCard label="شیب عمودمنصف ($m_\perp$)" value={isFinite(perpSlope) ? fmtNum(perpSlope, 2) : '∞'} color="amber" />
          </>
        )
      }
    />
  );
};

/* =========================================================
   LAB 1-2: Parabola Vertex & Line-Parabola Intersection
   ========================================================= */
export const Lab1_2: React.FC = () => {
  const [a, setA] = useState(1);
  const [h, setH] = useState(1);
  const [k, setK] = useState(-2);
  const [showLine, setShowLine] = useState<'yes' | 'no'>('yes');
  const [m, setM] = useState(1);
  const [d, setD] = useState(0);

  // Expanded standard form: y = a*x^2 + b*x + c
  const b = -2 * a * h;
  const c = a * h * h + k;
  const deltaPar = b * b - 4 * a * c;

  // Intersection: a*x^2 + (b - m)*x + (c - d) = 0
  const bi = b - m;
  const ci = c - d;
  const deltaInt = bi * bi - 4 * a * ci;
  const interPts: { x: number; y: number }[] = [];
  if (showLine === 'yes' && Math.abs(a) > 1e-6 && deltaInt >= -1e-6) {
    const sq = Math.sqrt(Math.max(0, deltaInt));
    const ix1 = (-bi - sq) / (2 * a);
    const ix2 = (-bi + sq) / (2 * a);
    interPts.push({ x: ix1, y: m * ix1 + d });
    if (deltaInt > 1e-4) interPts.push({ x: ix2, y: m * ix2 + d });
  }

  const cx = 230;
  const cy = 155;
  const scaleX = 32;
  const scaleY = 22;
  const toX = (x: number) => cx + x * scaleX;
  const toY = (y: number) => cy - y * scaleY;

  const parPts = Array.from({ length: 131 }, (_, i) => {
    const x = -6.5 + i * 0.1;
    const y = a * (x - h) * (x - h) + k;
    return `${toX(x).toFixed(1)},${toY(y).toFixed(1)}`;
  }).join(' ');

  const interStatus =
    deltaInt > 1e-3 ? 'متقاطع در ۲ نقطه' : Math.abs(deltaInt) <= 1e-3 ? 'خط مماس بر سهمی!' : 'بدون نقطه برخورد';

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-indigo-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={showLine}
              onChange={setShowLine}
              options={[
                { value: 'yes', label: 'سهمی + برخورد با خط $y=mx+d$' },
                { value: 'no', label: 'فقط سهمی و رأس' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 280" className="w-full h-auto max-h-[290px]">
            <defs>
              <clipPath id="clip1-2">
                <rect x="20" y="12" width="420" height="256" rx="10" />
              </clipPath>
            </defs>
            <rect x="20" y="12" width="420" height="256" rx="10" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1.2" />
            <g clipPath="url(#clip1-2)">
              {[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map((g) => (
                <line key={`gx-${g}`} x1={toX(g)} y1="12" x2={toX(g)} y2="268" className="stroke-slate-100 dark:stroke-slate-800/70" />
              ))}
              {[-4, -2, 2, 4, 6].map((g) => (
                <line key={`gy-${g}`} x1="20" y1={toY(g)} x2="440" y2={toY(g)} className="stroke-slate-100 dark:stroke-slate-800/70" />
              ))}
              <line x1="20" y1={cy} x2="440" y2={cy} stroke="#64748b" strokeWidth="1.6" />
              <line x1={cx} y1="12" x2={cx} y2="268" stroke="#64748b" strokeWidth="1.6" />

              {/* Axis of symmetry */}
              <line x1={toX(h)} y1="14" x2={toX(h)} y2="266" stroke="#8b5cf6" strokeWidth="1.5" strokeDasharray="5 4" />
              <text x={toX(h) + 5} y="28" fontSize="10" fontWeight="800" fill="#7c3aed">
                x = {fmtNum(h, 1)}
              </text>

              {/* Parabola */}
              <polyline points={parPts} fill="none" stroke="#0284c7" strokeWidth="3" />

              {/* Line */}
              {showLine === 'yes' && (
                <line
                  x1={toX(-7)}
                  y1={toY(m * -7 + d)}
                  x2={toX(7)}
                  y2={toY(m * 7 + d)}
                  stroke="#f59e0b"
                  strokeWidth="2.5"
                />
              )}

              {/* Vertex V(h, k) */}
              <circle cx={toX(h)} cy={toY(k)} r="6" fill="#7c3aed" stroke="#fff" strokeWidth="2" />
              <text x={toX(h) + 9} y={toY(k) + (a > 0 ? 15 : -8)} fontSize="11" fontWeight="900" fill="#7c3aed">
                V({fmtNum(h, 1)}, {fmtNum(k, 1)})
              </text>

              {/* Intersection Points */}
              {interPts.map((pt, idx) => (
                <g key={idx}>
                  <circle cx={toX(pt.x)} cy={toY(pt.y)} r="5.5" fill="#ef4444" stroke="#fff" strokeWidth="2" />
                  <text x={toX(pt.x) - 6} y={toY(pt.y) - 9} textAnchor="end" fontSize="10" fontWeight="900" fill="#dc2626">
                    ({fmtNum(pt.x, 1)}, {fmtNum(pt.y, 1)})
                  </text>
                </g>
              ))}
            </g>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-3.5">
          <div className="text-xs font-extrabold text-cyan-700 dark:text-cyan-300">
            تنظیم سهمی $y = a(x - h)^2 + k$
          </div>
          <SliderControl
            label="ضریب بازشدگی دهانه"
            symbol="a"
            value={a}
            min={-2}
            max={2}
            step={0.5}
            onChange={(v) => setA(Math.abs(v) < 0.1 ? 0.5 : v)}
            accentClass="text-cyan-600"
          />
          <SliderControl label="طول رأس سهمی" symbol="h" value={h} min={-4} max={4} step={0.5} onChange={setH} accentClass="text-violet-600" />
          <SliderControl label="عرض رأس (اکسترمم)" symbol="k" value={k} min={-4} max={4} step={0.5} onChange={setK} accentClass="text-violet-600" />
          {showLine === 'yes' && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <div className="text-xs font-extrabold text-amber-600 dark:text-amber-400">
                تنظیم خط $y = mx + d$
              </div>
              <SliderControl label="شیب خط" symbol="m" value={m} min={-3} max={3} step={0.5} onChange={setM} accentClass="text-amber-600" />
              <SliderControl label="عرض از مبدأ خط" symbol="d" value={d} min={-5} max={5} step={0.5} onChange={setD} accentClass="text-amber-600" />
            </div>
          )}
        </div>
      }
      formula={
        <LiveFormulaCard
          formulaTex="y = a(x - h)^2 + k = ax^2 + bx + c, \qquad h = -\frac{b}{2a}"
          substitutedTex={`y = ${fmtNum(a, 1)}x^2 ${fmtSign(b, 1)}x ${fmtSign(c, 1)} \\quad (S = ${fmtNum(-b / a, 2)},\\; P = ${fmtNum(c / a, 2)})`}
          symbols={[
            { symbol: 'V(h, k)', meaning: 'مختصات رأس سهمی (ماکزیمم اگر $a<0$ و مینیمم اگر $a>0$)' },
            { symbol: '\\Delta', meaning: 'مبین معادله سهمی ($b^2 - 4ac$) تعیین‌کننده تعداد ریشه‌ها' },
            { symbol: 'S, P', meaning: 'مجموع ($-b/a$) و حاصل‌ضرب ($c/a$) ریشه‌های سهمی' },
            { symbol: '\\Delta_{\\text{تقاطع}}', meaning: 'مبین معادله برخورد خط و سهمی ($>0$ متقاطع، $=0$ مماس)' },
          ]}
          insight={
            showLine === 'yes'
              ? `وضعیت فعلی خط و سهمی: **${interStatus}** ($\\Delta_{\\text{تقاطع}} = ${fmtNum(deltaInt, 2)}$). با تنظیم $d$ ببینید چه زمانی خط دقیقاً مماس می‌شود!`
              : `چون $a ${a > 0 ? '> 0' : '< 0'}$ است، دهانه رو به ${a > 0 ? 'بالا' : 'پایین'} بوده و تابع دارای ${a > 0 ? 'کمینه' : 'بیشینه'} برابر $${fmtNum(k, 1)}$ در $x = ${fmtNum(h, 1)}$ است.`
          }
        />
      }
      metrics={
        <>
          <MetricCard label="مختصات رأس $V(h,k)$" value={`(${fmtNum(h, 1)}, ${fmtNum(k, 1)})`} color="violet" sublabel={a > 0 ? 'نقطه مینیمم' : 'نقطه ماکزیمم'} />
          <MetricCard label="مبین سهمی ($\Delta$)" value={fmtNum(deltaPar, 2)} color="cyan" sublabel={deltaPar > 0 ? '۲ ریشه حقیقی' : deltaPar === 0 ? '۱ ریشه مضاعف' : 'بدون ریشه حقیقی'} />
          <MetricCard label="وضعیت خط و سهمی" value={showLine === 'yes' ? `${interPts.length} نقطه` : 'خاموش'} color={deltaInt > 0 ? 'emerald' : Math.abs(deltaInt) <= 1e-3 ? 'amber' : 'rose'} sublabel={showLine === 'yes' ? interStatus : 'خط را فعال کنید'} />
          <MetricCard label="مجموع ریشه‌ها ($S$)" value={fmtNum(-b / a, 2)} color="indigo" sublabel={`ضرب ریشه‌ها P = ${fmtNum(c / a, 2)}`} />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 1-3: Rational & Radical Equations (Extraneous Root Detector)
   ========================================================= */
export const Lab1_3: React.FC = () => {
  const [mode, setMode] = useState<'radical' | 'rational'>('radical');

  // Radical mode: sqrt(p*x + q) = x + s  =>  x^2 + (2s - p)x + (s^2 - q) = 0
  const [p, setP] = useState(3);
  const [q, setQ] = useState(4);
  const [s, setS] = useState(0);

  // Rational mode: (x^2 - k^2) / (x - k) = 2x + c  (forbidden x = k)
  const [kHole, setKHole] = useState(2);
  const [cRat, setCRat] = useState(-2);

  const cx = 230;
  const cy = 155;
  const scaleX = 28;
  const scaleY = 24;
  const toX = (x: number) => cx + x * scaleX;
  const toY = (y: number) => cy - y * scaleY;

  // Radical candidates
  const qa = 1;
  const qb = 2 * s - p;
  const qc = s * s - q;
  const radDisc = qb * qb - 4 * qa * qc;
  const radRoots: { x: number; valid: boolean; rhs: number }[] = [];
  if (radDisc >= -1e-6) {
    const sq = Math.sqrt(Math.max(0, radDisc));
    const r1 = (-qb - sq) / 2;
    const r2 = (-qb + sq) / 2;
    const list = Math.abs(r1 - r2) < 1e-4 ? [r1] : [r1, r2];
    for (const r of list) {
      const under = p * r + q;
      const rhs = r + s;
      const valid = under >= -1e-5 && rhs >= -1e-5;
      radRoots.push({ x: r, valid, rhs });
    }
  }

  // Positive branch y = +sqrt(p*x + q) and ghost branch y = -sqrt(p*x + q)
  const posBranch: string[] = [];
  const negBranch: string[] = [];
  for (let i = 0; i <= 150; i++) {
    const x = -7 + i * 0.1;
    const under = p * x + q;
    if (under >= 0) {
      const y = Math.sqrt(under);
      posBranch.push(`${toX(x).toFixed(1)},${toY(y).toFixed(1)}`);
      negBranch.push(`${toX(x).toFixed(1)},${toY(-y).toFixed(1)}`);
    }
  }

  // Rational equation: (x^2 - k^2)/(x - k) = 2x + cRat => for x != k, x + k = 2x + cRat => x = k - cRat
  const ratCandidate = kHole - cRat;
  const ratIsExtraneous = Math.abs(ratCandidate - kHole) < 1e-6;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-rose-50/30 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'radical', label: 'معادله رادیکالی (شاخه کاذب)' },
                { value: 'rational', label: 'معادله گویا (حفره مخرج)' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 280" className="w-full h-auto max-h-[290px]">
            <defs>
              <clipPath id="clip1-3">
                <rect x="20" y="12" width="420" height="256" rx="10" />
              </clipPath>
            </defs>
            <rect x="20" y="12" width="420" height="256" rx="10" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1.2" />
            <g clipPath="url(#clip1-3)">
              {[-6, -4, -2, 2, 4, 6].map((g) => (
                <line key={`gx-${g}`} x1={toX(g)} y1="12" x2={toX(g)} y2="268" className="stroke-slate-100 dark:stroke-slate-800/70" />
              ))}
              {[-4, -2, 2, 4].map((g) => (
                <line key={`gy-${g}`} x1="20" y1={toY(g)} x2="440" y2={toY(g)} className="stroke-slate-100 dark:stroke-slate-800/70" />
              ))}
              <line x1="20" y1={cy} x2="440" y2={cy} stroke="#64748b" strokeWidth="1.6" />
              <line x1={cx} y1="12" x2={cx} y2="268" stroke="#64748b" strokeWidth="1.6" />

              {mode === 'radical' ? (
                <>
                  {/* Ghost negative sqrt branch (produces extraneous roots!) */}
                  {negBranch.length > 1 && (
                    <polyline points={negBranch.join(' ')} fill="none" stroke="#f43f5e" strokeWidth="1.8" strokeDasharray="5 4" opacity="0.65" />
                  )}
                  {/* True positive sqrt branch */}
                  {posBranch.length > 1 && (
                    <polyline points={posBranch.join(' ')} fill="none" stroke="#0284c7" strokeWidth="3" />
                  )}
                  {/* Line y = x + s */}
                  <line x1={toX(-7)} y1={toY(-7 + s)} x2={toX(7)} y2={toY(7 + s)} stroke="#f59e0b" strokeWidth="2.4" />

                  {/* Root markers */}
                  {radRoots.map((r, idx) => (
                    <g key={idx}>
                      {r.valid ? (
                        <>
                          <circle cx={toX(r.x)} cy={toY(r.rhs)} r="6.5" fill="#10b981" stroke="#fff" strokeWidth="2" />
                          <text x={toX(r.x) + 8} y={toY(r.rhs) - 8} fontSize="10" fontWeight="900" fill="#059669">
                            قابل قبول x={fmtNum(r.x, 1)}
                          </text>
                        </>
                      ) : (
                        <>
                          <circle cx={toX(r.x)} cy={toY(r.rhs)} r="6.5" fill="#ef4444" stroke="#fff" strokeWidth="2" />
                          <text x={toX(r.x) + 8} y={toY(r.rhs) + 14} fontSize="10" fontWeight="900" fill="#dc2626">
                            اضافی! x={fmtNum(r.x, 1)}
                          </text>
                        </>
                      )}
                    </g>
                  ))}
                  {/* Legend */}
                  <text x="30" y="30" fontSize="10" fontWeight="800" fill="#0284c7">
                    — y = +√({p}x {fmtSign(q, 0)})
                  </text>
                  <text x="30" y="45" fontSize="10" fontWeight="700" fill="#e11d48">
                    -- شاخه کاذب (ریشه اضافی)
                  </text>
                </>
              ) : (
                <>
                  {/* Forbidden vertical line x = kHole */}
                  <line x1={toX(kHole)} y1="14" x2={toX(kHole)} y2="266" stroke="#ef4444" strokeWidth="1.8" strokeDasharray="5 4" />
                  <text x={toX(kHole) + 5} y="28" fontSize="10" fontWeight="900" fill="#dc2626">
                    مخرج صفر: x ≠ {kHole}
                  </text>
                  {/* LHS curve y = x + kHole with hole at x = kHole */}
                  <line x1={toX(-7)} y1={toY(-7 + kHole)} x2={toX(7)} y2={toY(7 + kHole)} stroke="#0284c7" strokeWidth="3" />
                  <circle cx={toX(kHole)} cy={toY(2 * kHole)} r="6" fill="#fff" stroke="#ef4444" strokeWidth="2.5" />
                  {/* RHS line y = 2x + cRat */}
                  <line x1={toX(-7)} y1={toY(-14 + cRat)} x2={toX(7)} y2={toY(14 + cRat)} stroke="#f59e0b" strokeWidth="2.4" />
                  {/* Candidate intersection */}
                  {ratIsExtraneous ? (
                    <text x={toX(kHole) - 10} y={toY(2 * kHole) - 10} textAnchor="end" fontSize="11" fontWeight="900" fill="#dc2626">
                      برخورد در حفره! (ریشه اضافی)
                    </text>
                  ) : (
                    <>
                      <circle cx={toX(ratCandidate)} cy={toY(ratCandidate + kHole)} r="6" fill="#10b981" stroke="#fff" strokeWidth="2" />
                      <text x={toX(ratCandidate) + 9} y={toY(ratCandidate + kHole) - 8} fontSize="10" fontWeight="900" fill="#059669">
                        جواب معتبر x={fmtNum(ratCandidate, 1)}
                      </text>
                    </>
                  )}
                </>
              )}
            </g>
          </svg>
        </div>
      }
      controls={
        mode === 'radical' ? (
          <div className="space-y-3.5">
            <div className="text-xs font-extrabold text-cyan-700 dark:text-cyan-300">
              معادله $\sqrt{`{px + q}`} = x + s$
            </div>
            <SliderControl label="ضریب زیر رادیکال" symbol="p" value={p} min={1} max={5} step={1} onChange={setP} accentClass="text-cyan-600" />
            <SliderControl label="ثابت زیر رادیکال" symbol="q" value={q} min={0} max={8} step={1} onChange={setQ} accentClass="text-cyan-600" />
            <SliderControl label="عرض از مبدأ خط" symbol="s" value={s} min={-3} max={3} step={1} onChange={setS} accentClass="text-amber-600" />
          </div>
        ) : (
          <div className="space-y-3.5">
            <div className="text-xs font-extrabold text-cyan-700 dark:text-cyan-300">
              معادله گویای $\frac{`{x^2 - k^2}`}{`{x - k}`} = 2x + c$
            </div>
            <SliderControl label="ریشه مخرج (نقطه ممنوعه)" symbol="k" value={kHole} min={-2} max={3} step={1} onChange={setKHole} accentClass="text-rose-600" />
            <SliderControl label="عرض از مبدأ سمت راست" symbol="c" value={cRat} min={-4} max={4} step={1} onChange={setCRat} accentClass="text-amber-600" />
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              مقدار $c = 0$ را امتحان کنید تا ببینید خط دقیقاً از روی حفره $x = k$ عبور می‌کند و معادله هیچ جواب قابل قبولی ندارد!
            </p>
          </div>
        )
      }
      formula={
        mode === 'radical' ? (
          <LiveFormulaCard
            formulaTex="\sqrt{px + q} = x + s \iff \begin{cases} px + q = (x + s)^2 \\ x + s \ge 0 \end{cases}"
            substitutedTex={`\\sqrt{${p}x + ${q}} = x ${fmtSign(s, 0)} \\Rightarrow x^2 ${fmtSign(qb, 0)}x ${fmtSign(qc, 0)} = 0`}
            symbols={[
              { symbol: 'px + q \\ge 0', meaning: 'شرط تعریف شدن رادیکال با فرجه زوج' },
              { symbol: 'x + s \\ge 0', meaning: 'شرط نامنفی بودن سمت راست (حذف ریشه اضافی)' },
              { symbol: 'x_{\\text{اضافی}}', meaning: 'برخورد خط با شاخه منفی $-\\sqrt{px+q}$ (خط‌چین قرمز)' },
            ]}
            insight="وقتی دو طرف را به توان ۲ می‌رسانیم، هندسی یعنی شاخه منفی $-\sqrt{px+q}$ را هم اضافه کرده‌ایم! برخورد خط با شاخه قرمز دقیقاً همان ریشه اضافی است."
          />
        ) : (
          <LiveFormulaCard
            formulaTex="\frac{x^2 - k^2}{x - k} = 2x + c \quad (x \neq k)"
            substitutedTex={`x + (${kHole}) = 2x ${fmtSign(cRat, 0)} \\Rightarrow x = ${ratCandidate} \\quad (${ratIsExtraneous ? '\\text{ریشه اضافی!}' : '\\text{قابل قبول}'})`}
            symbols={[
              { symbol: 'x \\neq k', meaning: 'شرط دامنه (مخرج نباید صفر شود)' },
              { symbol: 'x_{\\text{کاندید}}', meaning: 'جواب حاصل پس از حذف مخرج مشترک' },
            ]}
            insight="پیش از ساده‌کردن عامل مشترک $(x - k)$ حتماً دامنه $x \neq k$ را بنویسید؛ اگر جواب به دست آمده برابر $k$ شد، جواب تهی است!"
          />
        )
      }
      metrics={
        mode === 'radical' ? (
          <>
            <MetricCard label="تعداد ریشه‌های جبری" value={`${radRoots.length}`} color="cyan" sublabel="پس از به توان ۲ رساندن" />
            <MetricCard label="ریشه‌های قابل قبول" value={radRoots.filter((r) => r.valid).map((r) => fmtNum(r.x, 2)).join(' , ') || 'ندارد'} color="emerald" />
            <MetricCard label="ریشه‌های اضافی (حذف‌شده)" value={radRoots.filter((r) => !r.valid).map((r) => fmtNum(r.x, 2)).join(' , ') || 'ندارد'} color="rose" />
            <MetricCard label="شرط قبولی سمت راست" value={`x ≥ ${-s}`} color="amber" />
          </>
        ) : (
          <>
            <MetricCard label="ریشه ممنوعه مخرج" value={`x ≠ ${kHole}`} color="rose" />
            <MetricCard label="کاندیدای جبری" value={`x = ${ratCandidate}`} color="cyan" />
            <MetricCard label="وضعیت نهایی معادله" value={ratIsExtraneous ? 'بدون جواب (∅)' : `x = ${ratCandidate}`} color={ratIsExtraneous ? 'rose' : 'emerald'} />
            <MetricCard label="مختصات حفره نمودار" value={`(${kHole}, ${2 * kHole})`} color="amber" />
          </>
        )
      }
    />
  );
};
