import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
  fmtNum,
} from '../components/LabUI';

/* =========================================================
   LAB 2-1: Compass & Straightedge Geometric Constructions
   ========================================================= */
export const Lab2_1: React.FC = () => {
  const [tool, setTool] = useState<'perpBis' | 'angleBis' | 'perpOut'>('perpBis');
  const [step, setStep] = useState(4);
  const [playing, setPlaying] = useState(false);
  const [radiusRatio, setRadiusRatio] = useState(0.7);
  const [angleDeg, setAngleDeg] = useState(64);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStep((s) => {
        if (s >= 4) {
          setPlaying(false);
          return 4;
        }
        return s + 1;
      });
    }, 1100);
    return () => window.clearInterval(id);
  }, [playing]);

  const handleModeChange = (next: 'perpBis' | 'angleBis' | 'perpOut') => {
    setTool(next);
    setPlaying(false);
    setStep(4);
  };

  // Perp bisector geometry: A(120, 145), B(340, 145), AB = 220
  const Ax = 120, Bx = 340, AB = 220, yMid = 145;
  const rPB = radiusRatio * AB;
  const pbValid = rPB > AB / 2 + 2;
  const pbH = pbValid ? Math.sqrt(rPB * rPB - (AB / 2) * (AB / 2)) : 0;

  // Angle bisector geometry: O(95, 220), ray1 horizontal right, ray2 at angleDeg
  const Ox = 95, Oy = 220;
  const radA = (angleDeg * Math.PI) / 180;
  const r1 = 115;
  const P1x = Ox + r1, P1y = Oy;
  const P2x = Ox + r1 * Math.cos(radA), P2y = Oy - r1 * Math.sin(radA);
  const r2 = 95;
  const halfRad = radA / 2;
  const distOM = r1 * Math.cos(halfRad) + Math.sqrt(Math.max(1, r2 * r2 - Math.pow(r1 * Math.sin(halfRad), 2)));
  const Mx = Ox + distOM * Math.cos(halfRad);
  const My = Oy - distOM * Math.sin(halfRad);

  // Perp from external point P(230, 58) to line y = 200
  const Px = 230, Py = 58, lineY = 200;
  const rOut = 165;
  const dxOut = Math.sqrt(rOut * rOut - (lineY - Py) * (lineY - Py));
  const Q1x = Px - dxOut, Q2x = Px + dxOut;

  const stepDesc: Record<'perpBis' | 'angleBis' | 'perpOut', string[]> = {
    perpBis: [
      'گام ۰: پاره‌خط $AB$ رسم شده است.',
      'گام ۱: دهانه پرگار را بیش از نصف $AB$ باز کرده و به مرکز $A$ کمان می‌زنیم.',
      'گام ۲: با همان شعاع ثابت، به مرکز $B$ کمان دوم را می‌زنیم.',
      'گام ۳: دو نقطه تلاقی کمان‌ها ($C$ و $D$) از دو سر $A$ و $B$ هم‌فاصله‌اند.',
      'گام ۴: با خط‌کش $C$ و $D$ را وصل می‌کنیم؛ این خط **عمودمنصف** $AB$ است!',
    ],
    angleBis: [
      'گام ۰: زاویه $\\widehat{uOv}$ داده شده است.',
      'گام ۱: به مرکز رأس $O$ کمانی می‌زنیم تا دو ضلع را در $A$ و $B$ قطع کند ($OA=OB$).',
      'گام ۲: به مرکز $A$ با شعاع دلخواه کمانی درون زاویه می‌زنیم.',
      'گام ۳: با همان شعاع به مرکز $B$ کمان می‌زنیم تا در نقطه $M$ تلاقی کنند.',
      'گام ۴: نیم‌خط $OM$ زاویه را به دو نیمه مساوی ($\\frac{\\theta}{2}$) تقسیم می‌کند (**نیمساز**)!',
    ],
    perpOut: [
      'گام ۰: خط $d$ و نقطه $P$ خارج از آن داده شده است.',
      'گام ۱: به مرکز $P$ کمانی می‌زنیم تا خط $d$ را در دو نقطه $A$ و $B$ قطع کند ($PA=PB$).',
      'گام ۲: با شعاع برابر به مراکز $A$ و $B$ دو کمان زیر خط $d$ می‌زنیم.',
      'گام ۳: محل تقاطع کمان‌ها ($Q$) روی عمودمنصف $AB$ قرار دارد.',
      'گام ۴: خط $PQ$ از نقطه $P$ می‌گذرد و دقیقاً بر خط $d$ **عمود** است!',
    ],
  };

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={tool}
              onChange={handleModeChange}
              options={[
                { value: 'perpBis', label: 'ترسیم عمودمنصف' },
                { value: 'angleBis', label: 'ترسیم نیمساز زاویه' },
                { value: 'perpOut', label: 'عمود از نقطه خارج خط' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 280" className="w-full h-auto max-h-[290px]">
            <rect x="16" y="10" width="428" height="260" rx="12" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1.2" />

            {tool === 'perpBis' && (
              <g>
                {/* Arc from A */}
                {step >= 1 && (
                  <circle cx={Ax} cy={yMid} r={rPB} fill="none" stroke="#06b6d4" strokeWidth="1.8" strokeDasharray="6 4" opacity="0.75" />
                )}
                {/* Arc from B */}
                {step >= 2 && (
                  <circle cx={Bx} cy={yMid} r={rPB} fill="none" stroke="#f59e0b" strokeWidth="1.8" strokeDasharray="6 4" opacity="0.75" />
                )}
                {/* Segment AB */}
                <line x1={Ax} y1={yMid} x2={Bx} y2={yMid} stroke="#334155" strokeWidth="3" className="dark:stroke-slate-300" />
                <circle cx={Ax} cy={yMid} r="5" fill="#0284c7" />
                <text x={Ax - 14} y={yMid + 4} fontSize="12" fontWeight="900" fill="#0284c7">A</text>
                <circle cx={Bx} cy={yMid} r="5" fill="#d97706" />
                <text x={Bx + 10} y={yMid + 4} fontSize="12" fontWeight="900" fill="#d97706">B</text>

                {pbValid && step >= 3 && (
                  <>
                    <circle cx={230} cy={yMid - pbH} r="5" fill="#10b981" stroke="#fff" strokeWidth="1.5" />
                    <text x={239} y={yMid - pbH + 4} fontSize="11" fontWeight="900" fill="#059669">C</text>
                    <circle cx={230} cy={yMid + pbH} r="5" fill="#10b981" stroke="#fff" strokeWidth="1.5" />
                    <text x={239} y={yMid + pbH + 4} fontSize="11" fontWeight="900" fill="#059669">D</text>
                  </>
                )}
                {pbValid && step >= 4 && (
                  <>
                    <line x1={230} y1={Math.max(18, yMid - pbH - 22)} x2={230} y2={Math.min(262, yMid + pbH + 22)} stroke="#10b981" strokeWidth="3" />
                    {/* Right angle symbol */}
                    <rect x="230" y={yMid - 12} width="12" height="12" fill="none" stroke="#10b981" strokeWidth="1.8" />
                    {/* Equal half-ticks */}
                    <line x1="175" y1={yMid - 6} x2="175" y2={yMid + 6} stroke="#ef4444" strokeWidth="2.2" />
                    <line x1="285" y1={yMid - 6} x2="285" y2={yMid + 6} stroke="#ef4444" strokeWidth="2.2" />
                    {/* Equal distances CA = CB */}
                    <line x1={Ax} y1={yMid} x2={230} y2={yMid - pbH} stroke="#10b981" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.65" />
                    <line x1={Bx} y1={yMid} x2={230} y2={yMid - pbH} stroke="#10b981" strokeWidth="1.2" strokeDasharray="3 3" opacity="0.65" />
                  </>
                )}
                {!pbValid && (
                  <text x="230" y="45" textAnchor="middle" fontSize="12" fontWeight="900" fill="#e11d48">
                    خطا! شعاع پرگار باید بیش از نصف AB باشد (r &gt; AB/2)
                  </text>
                )}
              </g>
            )}

            {tool === 'angleBis' && (
              <g>
                {/* Rays Ou and Ov */}
                <line x1={Ox} y1={Oy} x2={410} y2={Oy} stroke="#334155" strokeWidth="2.8" className="dark:stroke-slate-300" />
                <line
                  x1={Ox}
                  y1={Oy}
                  x2={Ox + 300 * Math.cos(radA)}
                  y2={Oy - 300 * Math.sin(radA)}
                  stroke="#334155"
                  strokeWidth="2.8"
                  className="dark:stroke-slate-300"
                />
                <circle cx={Ox} cy={Oy} r="5" fill="#0f172a" className="dark:fill-white" />
                <text x={Ox - 16} y={Oy + 5} fontSize="12" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">O</text>

                {/* Step 1: Arc centered at O */}
                {step >= 1 && (
                  <>
                    <path
                      d={`M ${P1x} ${P1y} A ${r1} ${r1} 0 0 0 ${P2x} ${P2y}`}
                      fill="none"
                      stroke="#06b6d4"
                      strokeWidth="2"
                      strokeDasharray="5 3"
                    />
                    <circle cx={P1x} cy={P1y} r="4.5" fill="#0284c7" />
                    <text x={P1x} y={P1y + 16} textAnchor="middle" fontSize="11" fontWeight="900" fill="#0284c7">A</text>
                    <circle cx={P2x} cy={P2y} r="4.5" fill="#0284c7" />
                    <text x={P2x - 10} y={P2y - 6} fontSize="11" fontWeight="900" fill="#0284c7">B</text>
                  </>
                )}
                {/* Step 2 & 3: Arcs from A and B */}
                {step >= 2 && (
                  <circle cx={P1x} cy={P1y} r={r2} fill="none" stroke="#f59e0b" strokeWidth="1.6" strokeDasharray="5 4" opacity="0.7" />
                )}
                {step >= 3 && (
                  <>
                    <circle cx={P2x} cy={P2y} r={r2} fill="none" stroke="#8b5cf6" strokeWidth="1.6" strokeDasharray="5 4" opacity="0.7" />
                    <circle cx={Mx} cy={My} r="5.5" fill="#10b981" stroke="#fff" strokeWidth="1.8" />
                    <text x={Mx + 10} y={My - 6} fontSize="11" fontWeight="900" fill="#059669">M</text>
                  </>
                )}
                {/* Step 4: Bisector ray OM */}
                {step >= 4 && (
                  <>
                    <line
                      x1={Ox}
                      y1={Oy}
                      x2={Ox + 290 * Math.cos(halfRad)}
                      y2={Oy - 290 * Math.sin(halfRad)}
                      stroke="#10b981"
                      strokeWidth="3"
                    />
                    <text x={Ox + 64 * Math.cos(halfRad / 2)} y={Oy - 64 * Math.sin(halfRad / 2)} fontSize="10" fontWeight="800" fill="#059669">
                      {fmtNum(angleDeg / 2, 1)}°
                    </text>
                    <text x={Ox + 64 * Math.cos(halfRad * 1.5)} y={Oy - 64 * Math.sin(halfRad * 1.5)} fontSize="10" fontWeight="800" fill="#059669">
                      {fmtNum(angleDeg / 2, 1)}°
                    </text>
                  </>
                )}
              </g>
            )}

            {tool === 'perpOut' && (
              <g>
                {/* Line d */}
                <line x1="40" y1={lineY} x2="420" y2={lineY} stroke="#334155" strokeWidth="2.8" className="dark:stroke-slate-300" />
                <text x="412" y={lineY - 8} fontSize="12" fontWeight="900" className="fill-slate-600 dark:fill-slate-300">d</text>
                {/* External point P */}
                <circle cx={Px} cy={Py} r="5.5" fill="#ef4444" stroke="#fff" strokeWidth="1.8" />
                <text x={Px + 10} y={Py + 4} fontSize="12" fontWeight="900" fill="#dc2626">P</text>

                {step >= 1 && (
                  <>
                    <path
                      d={`M ${Q1x - 10} ${lineY - 8} A ${rOut} ${rOut} 0 0 0 ${Q2x + 10} ${lineY - 8}`}
                      fill="none"
                      stroke="#06b6d4"
                      strokeWidth="2"
                      strokeDasharray="5 3"
                    />
                    <circle cx={Q1x} cy={lineY} r="4.5" fill="#0284c7" />
                    <text x={Q1x - 10} y={lineY - 9} fontSize="11" fontWeight="900" fill="#0284c7">A</text>
                    <circle cx={Q2x} cy={lineY} r="4.5" fill="#0284c7" />
                    <text x={Q2x + 8} y={lineY - 9} fontSize="11" fontWeight="900" fill="#0284c7">B</text>
                  </>
                )}
                {step >= 2 && (
                  <>
                    <path d={`M ${Px - 20} ${lineY + 52} A 105 105 0 0 1 ${Px + 12} ${lineY + 66}`} fill="none" stroke="#f59e0b" strokeWidth="1.8" strokeDasharray="5 3" />
                    <path d={`M ${Px + 20} ${lineY + 52} A 105 105 0 0 0 ${Px - 12} ${lineY + 66}`} fill="none" stroke="#8b5cf6" strokeWidth="1.8" strokeDasharray="5 3" />
                  </>
                )}
                {step >= 3 && (
                  <>
                    <circle cx={Px} cy={lineY + 56} r="5" fill="#10b981" stroke="#fff" strokeWidth="1.5" />
                    <text x={Px + 10} y={lineY + 60} fontSize="11" fontWeight="900" fill="#059669">Q</text>
                  </>
                )}
                {step >= 4 && (
                  <>
                    <line x1={Px} y1={Py - 10} x2={Px} y2={lineY + 64} stroke="#10b981" strokeWidth="3" />
                    <rect x={Px} y={lineY - 12} width="12" height="12" fill="none" stroke="#10b981" strokeWidth="1.8" />
                  </>
                )}
              </g>
            )}
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
              پخش گام‌به‌گام ترسیم با خط‌کش و پرگار
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (step >= 4) setStep(0);
                  setPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {playing ? 'توقف' : 'پخش'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStep(0);
                }}
                className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                aria-label="بازنشانی مراحل"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <SliderControl label="مرحله ترسیم" symbol="step" value={step} min={0} max={4} step={1} onChange={(v) => { setPlaying(false); setStep(v); }} accentClass="text-emerald-600" />

          {tool === 'perpBis' && (
            <SliderControl
              label="نسبت شعاع پرگار به طول $AB$"
              symbol="r/AB"
              value={radiusRatio}
              min={0.4}
              max={0.85}
              step={0.05}
              onChange={setRadiusRatio}
              accentClass="text-cyan-600"
            />
          )}

          {tool === 'angleBis' && (
            <SliderControl
              label="اندازه زاویه اولیه"
              symbol="\theta"
              value={angleDeg}
              min={30}
              max={100}
              step={2}
              unit="°"
              onChange={setAngleDeg}
              accentClass="text-violet-600"
            />
          )}

          <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
            {stepDesc[tool][step].replace(/\$/g, '')}
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          formulaTex={
            tool === 'angleBis'
              ? 'P \\in \\text{نیمساز } \\widehat{uOv} \\iff d(P, Ou) = d(P, Ov)'
              : 'W \\in \\text{عمودمنصف } AB \\iff WA = WB'
          }
          substitutedTex={
            tool === 'perpBis'
              ? `r = ${fmtNum(radiusRatio, 2)}\\,AB \\; ${pbValid ? '> 0.5\\,AB \\;(\\text{دو کمان متقاطع‌اند})' : '\\le 0.5\\,AB \\;(\\text{تقاطع ندارند!})'}`
              : tool === 'angleBis'
              ? `\\widehat{uOM} = \\widehat{MOv} = \\frac{${angleDeg}^\\circ}{2} = ${fmtNum(angleDeg / 2, 1)}^\\circ`
              : 'PA = PB \\;\\land\\; QA = QB \\Rightarrow PQ \\perp d'
          }
          symbols={[
            { symbol: 'WA, WB', meaning: 'فاصله نقطه دلخواه تا دو سر پاره‌خط $AB$' },
            { symbol: 'r', meaning: 'شعاع دهانه پرگار (برای عمودمنصف باید $r > \\frac{1}{2}AB$)' },
            { symbol: 'd(P, Ou)', meaning: 'فاصله عمودی نقطه روی نیمساز تا ضلع زاویه' },
          ]}
          insight="تمام ترسیم‌های این درس بر یک ایده واحد استوارند: ساختن دو مثلث هم‌نهشت (لوزی یا بادبادک) به کمک پرگار!"
        />
      }
      metrics={
        <>
          <MetricCard label="گام فعال" value={`${step} / 4`} color="emerald" />
          <MetricCard
            label={tool === 'perpBis' ? 'شرط تلاقی کمان‌ها' : tool === 'angleBis' ? 'نصف زاویه' : 'زاویه تقاطع'}
            value={tool === 'perpBis' ? (pbValid ? 'برقرار' : 'ناممکن') : tool === 'angleBis' ? `${fmtNum(angleDeg / 2, 1)}°` : '90°'}
            color={tool === 'perpBis' && !pbValid ? 'rose' : 'cyan'}
          />
          <MetricCard label="هم‌رسی در مثلث" value={tool === 'angleBis' ? 'محاطی داخلی' : 'محیطی'} color="violet" />
          <MetricCard label="ابزار مجاز" value="خط‌کش + پرگار" color="amber" sublabel="بدون نقاله و خط‌کش مدرج" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 2-2: Thales Theorem & Converse Proportional Slider
   ========================================================= */
export const Lab2_2: React.FC = () => {
  const [converseTest, setConverseTest] = useState<'thales' | 'converse'>('thales');
  const [ad, setAd] = useState(6);
  const [db, setDb] = useState(4);
  const [bc, setBc] = useState(15);
  const [aeOffset, setAeOffset] = useState(0); // used in converse mode to break parallelism

  const ab = ad + db;
  const ratioL = ad / ab;
  const ac = 12;
  const aeIdeal = ratioL * ac;
  const ae = converseTest === 'thales' ? aeIdeal : Math.max(1, Math.min(ac - 1, aeIdeal + aeOffset));
  const ec = ac - ae;
  const isParallel = Math.abs(ad / db - ae / ec) < 0.02;
  const de = ratioL * bc;

  // Triangle coordinates: A(230, 32), B(75, 240), C(385, 240)
  const Ax = 230, Ay = 32;
  const Bx = 75, By = 240;
  const Cx = 385, Cy = 240;
  const tL = ad / ab;
  const tR = ae / ac;
  const Dx = Ax + tL * (Bx - Ax);
  const Dy = Ay + tL * (By - Ay);
  const Ex = Ax + tR * (Cx - Ax);
  const Ey = Ay + tR * (Cy - Ay);

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={converseTest}
              onChange={(v) => {
                setConverseTest(v);
                if (v === 'thales') setAeOffset(0);
              }}
              options={[
                { value: 'thales', label: 'قضیه تالس و تعمیم ($DE \\parallel BC$)' },
                { value: 'converse', label: 'آزمون عکس تالس' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 272" className="w-full h-auto max-h-[285px]">
            <rect x="16" y="10" width="428" height="252" rx="12" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1.2" />

            {/* Shaded upper triangle ADE */}
            <polygon
              points={`${Ax},${Ay} ${Dx},${Dy} ${Ex},${Ey}`}
              fill={isParallel ? 'rgba(16,185,129,0.14)' : 'rgba(244,63,94,0.12)'}
            />
            {/* Main triangle ABC */}
            <polygon
              points={`${Ax},${Ay} ${Bx},${By} ${Cx},${Cy}`}
              fill="none"
              stroke="#334155"
              strokeWidth="2.5"
              className="dark:stroke-slate-300"
            />
            {/* Segment DE */}
            <line
              x1={Dx}
              y1={Dy}
              x2={Ex}
              y2={Ey}
              stroke={isParallel ? '#10b981' : '#ef4444'}
              strokeWidth="3.2"
            />

            {/* Vertices */}
            <circle cx={Ax} cy={Ay} r="4.5" fill="#0f172a" className="dark:fill-white" />
            <text x={Ax} y={Ay - 9} textAnchor="middle" fontSize="12" fontWeight="900" className="fill-slate-800 dark:fill-slate-100">A</text>
            <circle cx={Bx} cy={By} r="4.5" fill="#0f172a" className="dark:fill-white" />
            <text x={Bx - 14} y={By + 5} fontSize="12" fontWeight="900" className="fill-slate-800 dark:fill-slate-100">B</text>
            <circle cx={Cx} cy={Cy} r="4.5" fill="#0f172a" className="dark:fill-white" />
            <text x={Cx + 10} y={Cy + 5} fontSize="12" fontWeight="900" className="fill-slate-800 dark:fill-slate-100">C</text>

            <circle cx={Dx} cy={Dy} r="5.5" fill={isParallel ? '#10b981' : '#ef4444'} stroke="#fff" strokeWidth="1.8" />
            <text x={Dx - 15} y={Dy + 4} fontSize="11" fontWeight="900" fill={isParallel ? '#059669' : '#dc2626'}>D</text>
            <circle cx={Ex} cy={Ey} r="5.5" fill={isParallel ? '#10b981' : '#ef4444'} stroke="#fff" strokeWidth="1.8" />
            <text x={Ex + 10} y={Ey + 4} fontSize="11" fontWeight="900" fill={isParallel ? '#059669' : '#dc2626'}>E</text>

            {/* Length labels */}
            <text x={(Ax + Dx) / 2 - 18} y={(Ay + Dy) / 2} fontSize="11" fontWeight="800" fill="#0284c7">AD={ad}</text>
            <text x={(Dx + Bx) / 2 - 18} y={(Dy + By) / 2} fontSize="11" fontWeight="800" fill="#7c3aed">DB={db}</text>
            <text x={(Ax + Ex) / 2 + 12} y={(Ay + Ey) / 2} fontSize="11" fontWeight="800" fill="#0284c7">AE={fmtNum(ae, 1)}</text>
            <text x={(Ex + Cx) / 2 + 12} y={(Ey + Cy) / 2} fontSize="11" fontWeight="800" fill="#7c3aed">EC={fmtNum(ec, 1)}</text>
            <text x={(Dx + Ex) / 2} y={(Dy + Ey) / 2 - 7} textAnchor="middle" fontSize="11" fontWeight="900" fill={isParallel ? '#059669' : '#dc2626'}>
              {isParallel ? `DE = ${fmtNum(de, 1)}` : 'DE ∦ BC'}
            </text>
            <text x="230" y={By + 17} textAnchor="middle" fontSize="11" fontWeight="900" className="fill-slate-600 dark:fill-slate-300">
              BC = {bc}
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-3.5">
          <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
            تنظیم پاره‌خط‌ها روی اضلاع مثلث $ABC$
          </div>
          <SliderControl label="طول بالایی چپ" symbol="AD" value={ad} min={1} max={12} step={1} onChange={setAd} accentClass="text-cyan-600" />
          <SliderControl label="طول پایینی چپ" symbol="DB" value={db} min={1} max={12} step={1} onChange={setDb} accentClass="text-violet-600" />
          <SliderControl label="طول قاعده" symbol="BC" value={bc} min={5} max={25} step={1} onChange={setBc} accentClass="text-emerald-600" />
          {converseTest === 'converse' && (
            <SliderControl
              label="جابه‌جایی نقطه $E$ (شکستن تناسب)"
              symbol="\Delta AE"
              value={aeOffset}
              min={-3}
              max={3}
              step={0.5}
              onChange={setAeOffset}
              accentClass="text-rose-600"
            />
          )}
        </div>
      }
      formula={
        <LiveFormulaCard
          formulaTex="\frac{AD}{DB} = \frac{AE}{EC} \iff DE \parallel BC, \qquad \frac{AD}{AB} = \frac{DE}{BC}"
          substitutedTex={`\\frac{${ad}}{${db}} = ${fmtNum(ad / db, 2)} ${isParallel ? '=' : '\\neq'} \\frac{${fmtNum(ae, 1)}}{${fmtNum(ec, 1)}} = ${fmtNum(ae / ec, 2)} \\quad \\Rightarrow \\quad ${isParallel ? `DE = \\frac{${ad}}{${ab}} \\times ${bc} = ${fmtNum(de, 2)}` : 'DE \\nparallel BC'}`}
          symbols={[
            { symbol: 'AD, DB', meaning: 'پاره‌خط‌های جداشده روی ضلع $AB$' },
            { symbol: 'AE, EC', meaning: 'پاره‌خط‌های متناظر روی ضلع $AC$' },
            { symbol: 'AB', meaning: 'کل ضلع سمت چپ ($AD + DB$)' },
            { symbol: 'DE, BC', meaning: 'ضلع میانی و قاعده مثلث' },
          ]}
          insight="دقت کنید برای محاسبه طول $DE$ از نسبت جزء به کل ($\frac{AD}{AB}$) استفاده می‌شود، نه از $\frac{AD}{DB}$!"
        />
      }
      metrics={
        <>
          <MetricCard label="نسبت سمت چپ ($AD/DB$)" value={fmtNum(ad / db, 2)} color="cyan" />
          <MetricCard label="نسبت سمت راست ($AE/EC$)" value={fmtNum(ae / ec, 2)} color={isParallel ? 'emerald' : 'rose'} />
          <MetricCard label="طول $DE$ (تعمیم تالس)" value={isParallel ? fmtNum(de, 2) : 'ناموازی'} color="violet" sublabel={`k = AD/AB = ${fmtNum(ratioL, 2)}`} />
          <MetricCard label="وضعیت $DE$ و $BC$" value={isParallel ? 'موازی (∥)' : 'ناموازی (∦)'} color={isParallel ? 'emerald' : 'rose'} />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 2-3: Similar Triangles (k vs k^2) & Right Triangle Relations
   ========================================================= */
export const Lab2_3: React.FC = () => {
  const [mode, setMode] = useState<'scale' | 'right'>('scale');
  const [k, setK] = useState(1.5);
  const [dSeg, setDSeg] = useState(4);
  const [eSeg, setESeg] = useState(9);

  // Scale mode: base triangle sides 3, 4, 5 (right triangle, P1=12, S1=6)
  const p1 = 12;
  const s1 = 6;
  const p2 = p1 * k;
  const s2 = s1 * k * k;

  // Right triangle relations
  const hyp = dSeg + eSeg;
  const hAlt = Math.sqrt(dSeg * eSeg);
  const bLeg = Math.sqrt(hyp * eSeg);
  const cLeg = Math.sqrt(hyp * dSeg);

  // SVG right triangle drawing scaled nicely
  const rxL = 55;
  const rxR = 405;
  const ryBase = 225;
  const span = rxR - rxL;
  const hx = rxL + (dSeg / hyp) * span;
  const hPx = Math.min(165, (hAlt / hyp) * span);
  const hy = ryBase - hPx;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'scale', label: 'نسبت محیط ($k$) و مساحت ($k^2$)' },
                { value: 'right', label: 'روابط طولی مثلث قائم‌الزاویه' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 270" className="w-full h-auto max-h-[285px]">
            <rect x="16" y="10" width="428" height="250" rx="12" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" strokeWidth="1.2" />

            {mode === 'scale' ? (
              <g>
                {/* Small triangle (base 4*22=88, height 3*22=66) */}
                <polygon points="45,215 133,215 45,149" fill="rgba(6,182,212,0.18)" stroke="#0284c7" strokeWidth="2.5" />
                <text x="89" y="232" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0284c7">4</text>
                <text x="35" y="185" textAnchor="end" fontSize="11" fontWeight="800" fill="#0284c7">3</text>
                <text x="98" y="176" fontSize="11" fontWeight="800" fill="#0284c7">5</text>
                <text x="72" y="202" fontSize="11" fontWeight="900" fill="#0369a1">S₁ = 6</text>

                {/* Arrow */}
                <text x="172" y="182" textAnchor="middle" fontSize="13" fontWeight="900" fill="#7c3aed">× k ({fmtNum(k, 1)})</text>

                {/* Scaled triangle */}
                {(() => {
                  const baseW = 88 * k;
                  const baseH = 66 * k;
                  const x0 = 225;
                  const y0 = 215;
                  return (
                    <>
                      <polygon
                        points={`${x0},${y0} ${x0 + baseW},${y0} ${x0},${y0 - baseH}`}
                        fill="rgba(16,185,129,0.2)"
                        stroke="#10b981"
                        strokeWidth="2.8"
                      />
                      <text x={x0 + baseW / 2} y={y0 + 17} textAnchor="middle" fontSize="11" fontWeight="900" fill="#059669">
                        {fmtNum(4 * k, 1)}
                      </text>
                      <text x={x0 - 8} y={y0 - baseH / 2 + 4} textAnchor="end" fontSize="11" fontWeight="900" fill="#059669">
                        {fmtNum(3 * k, 1)}
                      </text>
                      <text x={x0 + baseW / 2 + 12} y={y0 - baseH / 2 - 4} fontSize="11" fontWeight="900" fill="#059669">
                        {fmtNum(5 * k, 1)}
                      </text>
                      <text x={x0 + baseW * 0.34} y={y0 - baseH * 0.22} fontSize="12" fontWeight="900" fill="#047857">
                        S₂ = {fmtNum(s2, 1)}
                      </text>
                    </>
                  );
                })()}
              </g>
            ) : (
              <g>
                {/* Left similar sub-triangle */}
                <polygon points={`${rxL},${ryBase} ${hx},${ryBase} ${hx},${hy}`} fill="rgba(6,182,212,0.14)" />
                {/* Right similar sub-triangle */}
                <polygon points={`${hx},${ryBase} ${rxR},${ryBase} ${hx},${hy}`} fill="rgba(139,92,246,0.14)" />
                {/* Outer right triangle */}
                <polygon points={`${rxL},${ryBase} ${rxR},${ryBase} ${hx},${hy}`} fill="none" stroke="#334155" strokeWidth="2.6" className="dark:stroke-slate-300" />
                {/* Altitude h */}
                <line x1={hx} y1={hy} x2={hx} y2={ryBase} stroke="#10b981" strokeWidth="2.8" strokeDasharray="5 3" />
                <rect x={hx} y={ryBase - 11} width="11" height="11" fill="none" stroke="#10b981" strokeWidth="1.6" />

                {/* Labels */}
                <text x={hx} y={hy - 9} textAnchor="middle" fontSize="12" fontWeight="900" fill="#059669">A (90°)</text>
                <text x={rxL - 12} y={ryBase + 4} fontSize="12" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">B</text>
                <text x={rxR + 9} y={ryBase + 4} fontSize="12" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">C</text>
                <text x={hx} y={ryBase + 16} textAnchor="middle" fontSize="11" fontWeight="900" fill="#059669">H</text>

                <text x={(rxL + hx) / 2} y={ryBase + 18} textAnchor="middle" fontSize="11" fontWeight="800" fill="#0284c7">d = {dSeg}</text>
                <text x={(hx + rxR) / 2} y={ryBase + 18} textAnchor="middle" fontSize="11" fontWeight="800" fill="#7c3aed">e = {eSeg}</text>
                <text x={hx + 9} y={(hy + ryBase) / 2} fontSize="11" fontWeight="900" fill="#059669">h = {fmtNum(hAlt, 2)}</text>
                <text x={(rxL + hx) / 2 - 14} y={(ryBase + hy) / 2 - 4} textAnchor="end" fontSize="11" fontWeight="800" fill="#0284c7">c = {fmtNum(cLeg, 2)}</text>
                <text x={(rxR + hx) / 2 + 14} y={(ryBase + hy) / 2 - 4} fontSize="11" fontWeight="800" fill="#7c3aed">b = {fmtNum(bLeg, 2)}</text>
              </g>
            )}
          </svg>
        </div>
      }
      controls={
        mode === 'scale' ? (
          <div className="space-y-4">
            <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
              مقیاس‌دهی مثلث متشابه (۳–۴–۵) با نسبت تشابه $k$
            </div>
            <SliderControl label="نسبت تشابه" symbol="k" value={k} min={0.5} max={2.2} step={0.1} onChange={setK} accentClass="text-emerald-600" />
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3 text-xs leading-6 text-slate-600 dark:text-slate-300">
              وقتی $k = 2$ شود، محیط دقیقاً $2$ برابر ($12 \to 24$) ولی مساحت $2^2 = 4$ برابر ($6 \to 24$) می‌شود!
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
              تصویر اضلاع قائمه روی وتر ($a = d + e$)
            </div>
            <SliderControl label="تصویر ضلع $c$ روی وتر" symbol="d" value={dSeg} min={1} max={16} step={1} onChange={setDSeg} accentClass="text-cyan-600" />
            <SliderControl label="تصویر ضلع $b$ روی وتر" symbol="e" value={eSeg} min={1} max={16} step={1} onChange={setESeg} accentClass="text-violet-600" />
          </div>
        )
      }
      formula={
        mode === 'scale' ? (
          <LiveFormulaCard
            formulaTex="\frac{P_2}{P_1} = k, \qquad \frac{S_2}{S_1} = k^2"
            substitutedTex={`P_2 = ${fmtNum(k, 1)} \\times ${p1} = ${fmtNum(p2, 1)}, \\qquad S_2 = (${fmtNum(k, 1)})^2 \\times ${s1} = ${fmtNum(s2, 2)}`}
            symbols={[
              { symbol: 'k', meaning: 'نسبت تشابه (نسبت اضلاع متناظر و محیط‌ها)' },
              { symbol: 'k^2', meaning: 'نسبت مساحت‌های دو مثلث متشابه' },
              { symbol: 'P_1, P_2', meaning: 'محیط‌های مثلث اول و دوم' },
              { symbol: 'S_1, S_2', meaning: 'مساحت‌های مثلث اول و دوم' },
            ]}
            insight="هر کمیت یک‌بعدی (ضلع، ارتفاع، میانه، نیمساز، محیط) در $k$ ضرب می‌شود، اما مساحت (دوبعدی) در $k^2$ ضرب می‌شود."
          />
        ) : (
          <LiveFormulaCard
            formulaTex="h^2 = d \cdot e, \qquad c^2 = a \cdot d, \qquad b^2 = a \cdot e, \qquad b \cdot c = a \cdot h"
            substitutedTex={`h = \\sqrt{${dSeg} \\times ${eSeg}} = ${fmtNum(hAlt, 2)}, \\qquad b \\cdot c = ${fmtNum(bLeg * cLeg, 2)} = a \\cdot h`}
            symbols={[
              { symbol: 'a', meaning: 'وتر مثلث قائم‌الزاویه ($a = d + e$)' },
              { symbol: 'h', meaning: 'ارتفاع وارد بر وتر (میانگین هندسی $d$ و $e$)' },
              { symbol: 'd, e', meaning: 'دو قطعه وتر زیر اضلاع قائمه $c$ و $b$' },
              { symbol: 'b, c', meaning: 'طول دو ضلع قائمه مثلث' },
            ]}
            insight="ارتفاع $AH$ مثلث قائم‌الزاویه $ABC$ را به دو مثلث کوچک‌تر متشابه با خود $ABC$ تقسیم می‌کند؛ تمام این چهار رابطه مستقیم از تشابه آن‌ها می‌آیند!"
          />
        )
      }
      metrics={
        mode === 'scale' ? (
          <>
            <MetricCard label="نسبت تشابه ($k$)" value={fmtNum(k, 2)} color="emerald" />
            <MetricCard label="نسبت مساحت ($k^2$)" value={fmtNum(k * k, 2)} color="violet" />
            <MetricCard label="محیط جدید ($P_2$)" value={fmtNum(p2, 2)} color="cyan" sublabel="P₁ = 12" />
            <MetricCard label="مساحت جدید ($S_2$)" value={fmtNum(s2, 2)} color="amber" sublabel="S₁ = 6" />
          </>
        ) : (
          <>
            <MetricCard label="وتر ($a = d + e$)" value={fmtNum(hyp, 1)} color="indigo" />
            <MetricCard label="ارتفاع ($h = \sqrt{de}$)" value={fmtNum(hAlt, 2)} color="emerald" />
            <MetricCard label="ضلع $c$ ($\sqrt{ad}$)" value={fmtNum(cLeg, 2)} color="cyan" />
            <MetricCard label="ضلع $b$ ($\sqrt{ae}$)" value={fmtNum(bLeg, 2)} color="violet" />
          </>
        )
      }
    />
  );
};
