import React, { useState, useMemo } from 'react';
import { analyzeLineCircle, solveTrigInRange } from '../utils/mathEngine';
import { MathTex } from './MathTex';

export const GeometryTrigBench: React.FC = () => {
  const [mode, setMode] = useState<'circle' | 'ellipse' | 'trig'>('circle');

  // Circle & Line state
  const [cx, setCx] = useState(1);
  const [cy, setCy] = useState(1);
  const [R, setR] = useState(3);
  const [lineM, setLineM] = useState(1);
  const [lineH, setLineH] = useState(2);

  // Ellipse state
  const [semiA, setSemiA] = useState(4);
  const [semiB, setSemiB] = useState(2.5);
  const [ellAngle, setEllAngle] = useState(50);

  // Trig equation state
  const [trigKind, setTrigKind] = useState<'sin' | 'cos' | 'tan'>('sin');
  const [trigB, setTrigB] = useState(2);
  const [trigK, setTrigK] = useState(0.5);

  // Line y = m*x + h  =>  m*x - y + h = 0
  const circleRes = useMemo(
    () => analyzeLineCircle(cx, cy, R, lineM, -1, lineH),
    [cx, cy, R, lineM, lineH]
  );

  const trigRoots = useMemo(
    () => solveTrigInRange(trigKind, trigB, trigK, 2 * Math.PI),
    [trigKind, trigB, trigK]
  );

  // Coordinate mapping for Geometry plane: x in [-7, 7], y in [-4.5, 4.5]
  const mapX = (x: number) => 340 + x * 46;
  const mapY = (y: number) => 205 - y * 42;

  // Ellipse computations
  const major = Math.max(semiA, semiB);
  const minor = Math.min(semiA, semiB);
  const focalC = Math.sqrt(Math.max(0, major * major - minor * minor));
  const ecc = major > 0 ? focalC / major : 0;
  const radE = (ellAngle * Math.PI) / 180;
  const pxE = semiA * Math.cos(radE);
  const pyE = semiB * Math.sin(radE);
  const f1 = semiA >= semiB ? { x: -focalC, y: 0 } : { x: 0, y: -focalC };
  const f2 = semiA >= semiB ? { x: focalC, y: 0 } : { x: 0, y: focalC };
  const pf1 = Math.hypot(pxE - f1.x, pyE - f1.y);
  const pf2 = Math.hypot(pxE - f2.x, pyE - f2.y);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-center gap-2">
        {(
          [
            { id: 'circle', label: 'دایره و وضعیت نسبی خط (فصل ۶ دوازدهم + ۱ یازدهم)' },
            { id: 'ellipse', label: 'مکان هندسی بیضی (PF₁ + PF₂ = 2a)' },
            { id: 'trig', label: 'دایره مثلثاتی و حل معادله مثلثاتی [0, 2π]' },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-extrabold border transition-all cursor-pointer ${
              mode === m.id
                ? 'bg-violet-600 text-white border-violet-600 shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-violet-400'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div className="xl:col-span-8 rounded-3xl border-2 border-violet-200/80 dark:border-slate-700 bg-[#fbf8f1] dark:bg-[#0b1220] p-4 shadow-md">
          {mode === 'circle' && (
            <div dir="ltr">
              <svg viewBox="0 0 680 410" className="w-full h-auto block">
                {[-6, -4, -2, 2, 4, 6].map((g) => (
                  <line key={`x-${g}`} x1={mapX(g)} y1="12" x2={mapX(g)} y2="398" stroke="currentColor" strokeWidth="0.7" className="text-slate-300/70 dark:text-slate-800" />
                ))}
                {[-4, -2, 2, 4].map((g) => (
                  <line key={`y-${g}`} x1="12" y1={mapY(g)} x2="668" y2={mapY(g)} stroke="currentColor" strokeWidth="0.7" className="text-slate-300/70 dark:text-slate-800" />
                ))}
                <line x1="12" y1={mapY(0)} x2="668" y2={mapY(0)} stroke="#64748b" strokeWidth="1.6" />
                <line x1={mapX(0)} y1="12" x2={mapX(0)} y2="398" stroke="#64748b" strokeWidth="1.6" />

                {/* Circle */}
                <ellipse
                  cx={mapX(cx)}
                  cy={mapY(cy)}
                  rx={R * 46}
                  ry={R * 42}
                  fill="rgba(79,70,229,0.1)"
                  stroke="#4f46e5"
                  strokeWidth="2.8"
                />
                <circle cx={mapX(cx)} cy={mapY(cy)} r="5" fill="#4f46e5" />

                {/* Line y = mx + h */}
                <line
                  x1={mapX(-7.5)}
                  y1={mapY(lineM * -7.5 + lineH)}
                  x2={mapX(7.5)}
                  y2={mapY(lineM * 7.5 + lineH)}
                  stroke={
                    circleRes.relation === 'secant'
                      ? '#10b981'
                      : circleRes.relation === 'tangent'
                      ? '#f59e0b'
                      : '#e11d48'
                  }
                  strokeWidth="2.8"
                />

                {/* Intersections */}
                {circleRes.intersections.map((pt, idx) => (
                  <g key={idx}>
                    <circle cx={mapX(pt.x)} cy={mapY(pt.y)} r="6" fill="#e11d48" stroke="#fff" strokeWidth="2" />
                    <text x={mapX(pt.x) + 8} y={mapY(pt.y) - 8} fontSize="10.5" fontWeight="800" fill="#e11d48" fontFamily="monospace">
                      ({pt.x.toFixed(1)}, {pt.y.toFixed(1)})
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          )}

          {mode === 'ellipse' && (
            <div dir="ltr">
              <svg viewBox="0 0 680 410" className="w-full h-auto block">
                <line x1="16" y1={mapY(0)} x2="664" y2={mapY(0)} stroke="#64748b" strokeWidth="1.5" />
                <line x1={mapX(0)} y1="16" x2={mapX(0)} y2="394" stroke="#64748b" strokeWidth="1.5" />
                <ellipse
                  cx={mapX(0)}
                  cy={mapY(0)}
                  rx={semiA * 46}
                  ry={semiB * 42}
                  fill="rgba(14,165,233,0.1)"
                  stroke="#0284c7"
                  strokeWidth="2.8"
                />
                {/* Foci strings */}
                <line x1={mapX(f1.x)} y1={mapY(f1.y)} x2={mapX(pxE)} y2={mapY(pyE)} stroke="#e11d48" strokeWidth="2.4" />
                <line x1={mapX(f2.x)} y1={mapY(f2.y)} x2={mapX(pxE)} y2={mapY(pyE)} stroke="#10b981" strokeWidth="2.4" />
                <circle cx={mapX(f1.x)} cy={mapY(f1.y)} r="5.5" fill="#e11d48" />
                <circle cx={mapX(f2.x)} cy={mapY(f2.y)} r="5.5" fill="#10b981" />
                <circle cx={mapX(pxE)} cy={mapY(pyE)} r="6.5" fill="#4f46e5" stroke="#fff" strokeWidth="2" />
                <text x={mapX(f1.x) - 10} y={mapY(f1.y) + 18} fontSize="11" fontWeight="900" fill="#e11d48">F₁</text>
                <text x={mapX(f2.x) + 6} y={mapY(f2.y) + 18} fontSize="11" fontWeight="900" fill="#10b981">F₂</text>
                <text x={mapX(pxE) + 10} y={mapY(pyE) - 8} fontSize="11" fontWeight="900" fill="#4f46e5">
                  P({pxE.toFixed(1)}, {pyE.toFixed(1)})
                </text>
              </svg>
            </div>
          )}

          {mode === 'trig' && (
            <div dir="ltr" className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
              {/* Unit Circle showing root rays */}
              <svg viewBox="0 0 320 320" className="w-full h-auto block">
                <line x1="20" y1="160" x2="300" y2="160" stroke="#94a3b8" strokeWidth="1.5" />
                <line x1="160" y1="20" x2="160" y2="300" stroke="#94a3b8" strokeWidth="1.5" />
                <circle cx="160" cy="160" r="110" fill="none" stroke="#4f46e5" strokeWidth="2.4" />
                {trigRoots.map((r, idx) => {
                  const rx = 160 + 110 * Math.cos(r);
                  const ry = 160 - 110 * Math.sin(r);
                  return (
                    <g key={idx}>
                      <line x1="160" y1="160" x2={rx} y2={ry} stroke="#e11d48" strokeWidth="2" strokeDasharray="4 3" />
                      <circle cx={rx} cy={ry} r="5.5" fill="#e11d48" stroke="#fff" strokeWidth="1.5" />
                    </g>
                  );
                })}
                <text x="160" y="308" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-500">
                  ریشه‌ها روی دایره مثلثاتی
                </text>
              </svg>

              {/* Wave on [0, 2pi] */}
              <svg viewBox="0 0 340 280" className="w-full h-auto block">
                <line x1="25" y1="140" x2="325" y2="140" stroke="#94a3b8" strokeWidth="1.5" />
                <line x1="25" y1="20" x2="25" y2="260" stroke="#94a3b8" strokeWidth="1.5" />
                {/* Horizontal target line y = k */}
                <line
                  x1="25"
                  y1={140 - trigK * 70}
                  x2="325"
                  y2={140 - trigK * 70}
                  stroke="#f59e0b"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                />
                {/* Wave */}
                {(() => {
                  const segs: string[] = [];
                  let cur: string[] = [];
                  for (let i = 0; i <= 240; i++) {
                    const x = (i / 240) * 2 * Math.PI;
                    const y =
                      trigKind === 'sin'
                        ? Math.sin(trigB * x)
                        : trigKind === 'cos'
                        ? Math.cos(trigB * x)
                        : Math.tan(trigB * x);
                    if (!isFinite(y) || Math.abs(y) > 2.2) {
                      if (cur.length > 1) segs.push(cur.join(' '));
                      cur = [];
                      continue;
                    }
                    cur.push(`${(25 + (x / (2 * Math.PI)) * 290).toFixed(1)},${(140 - y * 70).toFixed(1)}`);
                  }
                  if (cur.length > 1) segs.push(cur.join(' '));
                  return segs.map((pts, idx) => (
                    <polyline key={idx} fill="none" stroke="#4f46e5" strokeWidth="2.6" points={pts} />
                  ));
                })()}
                {/* Root dots */}
                {trigRoots.map((r, idx) => (
                  <circle
                    key={idx}
                    cx={25 + (r / (2 * Math.PI)) * 290}
                    cy={140 - trigK * 70}
                    r="5"
                    fill="#e11d48"
                    stroke="#fff"
                    strokeWidth="1.5"
                  />
                ))}
                <text x="170" y="272" textAnchor="middle" fontSize="10.5" fontWeight="800" className="fill-slate-500">
                  بازه [0, 2π] — تعداد جواب: {trigRoots.length}
                </text>
              </svg>
            </div>
          )}
        </div>

        {/* Right Controls & Formulas */}
        <div className="xl:col-span-4 rounded-3xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
          {mode === 'circle' && (
            <>
              <div className="text-sm font-black text-slate-900 dark:text-white">تنظیم دایره و خط</div>
              <div className="space-y-3 text-xs font-bold">
                <div>
                  <div className="flex justify-between"><span>طول مرکز (α)</span><span dir="ltr">{cx}</span></div>
                  <input type="range" dir="ltr" min={-3} max={3} step={0.5} value={cx} onChange={(e) => setCx(parseFloat(e.target.value))} className="w-full accent-indigo-600" />
                </div>
                <div>
                  <div className="flex justify-between"><span>عرض مرکز (β)</span><span dir="ltr">{cy}</span></div>
                  <input type="range" dir="ltr" min={-2} max={2} step={0.5} value={cy} onChange={(e) => setCy(parseFloat(e.target.value))} className="w-full accent-indigo-600" />
                </div>
                <div>
                  <div className="flex justify-between"><span>شعاع دایره (R)</span><span dir="ltr">{R}</span></div>
                  <input type="range" dir="ltr" min={1} max={4} step={0.25} value={R} onChange={(e) => setR(parseFloat(e.target.value))} className="w-full accent-indigo-600" />
                </div>
                <div>
                  <div className="flex justify-between"><span>شیب خط (m)</span><span dir="ltr">{lineM}</span></div>
                  <input type="range" dir="ltr" min={-3} max={3} step={0.25} value={lineM} onChange={(e) => setLineM(parseFloat(e.target.value))} className="w-full accent-emerald-600" />
                </div>
                <div>
                  <div className="flex justify-between"><span>عرض از مبدأ خط (h)</span><span dir="ltr">{lineH}</span></div>
                  <input type="range" dir="ltr" min={-4} max={4} step={0.25} value={lineH} onChange={(e) => setLineH(parseFloat(e.target.value))} className="w-full accent-emerald-600" />
                </div>
              </div>
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 space-y-2 text-xs">
                <MathTex tex={`d = \\frac{|${lineM}(${cx}) - (${cy}) + (${lineH})|}{\\sqrt{${lineM}^2 + 1}} = ${circleRes.distance.toFixed(2)}`} block />
                <div className="flex items-center justify-between font-extrabold pt-1 border-t border-slate-200 dark:border-slate-800">
                  <span>وضعیت خط و دایره:</span>
                  <span className={circleRes.relation === 'secant' ? 'text-emerald-600' : circleRes.relation === 'tangent' ? 'text-amber-600' : 'text-rose-600'}>
                    {circleRes.relation === 'secant'
                      ? `متقاطع (طول وتر = ${circleRes.chordLength.toFixed(2)})`
                      : circleRes.relation === 'tangent'
                      ? 'مماس (d = R)'
                      : 'خارجی (d > R)'}
                  </span>
                </div>
              </div>
            </>
          )}

          {mode === 'ellipse' && (
            <>
              <div className="text-sm font-black text-slate-900 dark:text-white">پارامترهای بیضی</div>
              <div className="space-y-3 text-xs font-bold">
                <div>
                  <div className="flex justify-between"><span>نیم‌قطر افقی (a)</span><span dir="ltr">{semiA}</span></div>
                  <input type="range" dir="ltr" min={1.5} max={5.5} step={0.5} value={semiA} onChange={(e) => setSemiA(parseFloat(e.target.value))} className="w-full accent-sky-600" />
                </div>
                <div>
                  <div className="flex justify-between"><span>نیم‌قطر قائم (b)</span><span dir="ltr">{semiB}</span></div>
                  <input type="range" dir="ltr" min={1} max={3.8} step={0.2} value={semiB} onChange={(e) => setSemiB(parseFloat(e.target.value))} className="w-full accent-sky-600" />
                </div>
                <div>
                  <div className="flex justify-between"><span>موقعیت نقطه P روی بیضی</span><span dir="ltr">{ellAngle}°</span></div>
                  <input type="range" dir="ltr" min={0} max={360} step={5} value={ellAngle} onChange={(e) => setEllAngle(parseFloat(e.target.value))} className="w-full accent-indigo-600" />
                </div>
              </div>
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 space-y-2 text-xs">
                <MathTex tex={`PF_1 + PF_2 = ${pf1.toFixed(2)} + ${pf2.toFixed(2)} = ${(pf1 + pf2).toFixed(2)} = 2a`} block />
                <MathTex tex={`c = \\sqrt{a^2 - b^2} = ${focalC.toFixed(2)}, \\quad e = \\frac{c}{a} = ${ecc.toFixed(2)}`} block />
              </div>
            </>
          )}

          {mode === 'trig' && (
            <>
              <div className="text-sm font-black text-slate-900 dark:text-white">تنظیم معادله مثلثاتی</div>
              <div className="grid grid-cols-3 gap-1.5">
                {(['sin', 'cos', 'tan'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setTrigKind(k)}
                    className={`py-1.5 rounded-xl text-xs font-mono font-black border cursor-pointer ${
                      trigKind === k ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {k}(bx) = k
                  </button>
                ))}
              </div>
              <div className="space-y-3 text-xs font-bold">
                <div>
                  <div className="flex justify-between"><span>ضریب کمان (b)</span><span dir="ltr">{trigB}</span></div>
                  <input type="range" dir="ltr" min={1} max={4} step={1} value={trigB} onChange={(e) => setTrigB(parseInt(e.target.value, 10))} className="w-full accent-indigo-600" />
                </div>
                <div>
                  <div className="flex justify-between"><span>مقدار سمت راست (k)</span><span dir="ltr">{trigK.toFixed(2)}</span></div>
                  <input type="range" dir="ltr" min={trigKind === 'tan' ? -2 : -1.2} max={trigKind === 'tan' ? 2 : 1.2} step={0.1} value={trigK} onChange={(e) => setTrigK(parseFloat(e.target.value))} className="w-full accent-amber-600" />
                </div>
              </div>
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3 space-y-2 text-xs">
                <MathTex tex={`\\${trigKind}(${trigB === 1 ? '' : trigB}x) = ${trigK.toFixed(2)} \\quad x \\in [0, 2\\pi)`} block />
                <div className="font-extrabold text-indigo-700 dark:text-indigo-300">
                  تعداد جواب در بازه [0, 2π): {trigRoots.length} ریشه
                </div>
                <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300" dir="ltr">
                  {trigRoots.length > 0
                    ? trigRoots.map((r) => `${Math.round((r * 180) / Math.PI)}°`).join(', ')
                    : 'جوابی ندارد (خارج از برد [-1, 1])'}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
