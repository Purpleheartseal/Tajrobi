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
   LAB 4-1: Secant-to-Tangent Derivative Microscope (h -> 0)
   ========================================================= */
export const Lab4_1: React.FC = () => {
  const [curve, setCurve] = useState<'parabola' | 'bookArc' | 'cubic'>('parabola');
  const [a, setA] = useState(1);
  const [h, setH] = useState(1.5);

  const curves = {
    parabola: {
      tex: 'f(x) = x^2 - 1',
      dfTex: "f'(x) = 2x",
      f: (x: number) => x * x - 1,
      df: (x: number) => 2 * x,
      xMin: -3.5,
      xMax: 4.5,
      yMin: -2.5,
      yMax: 9,
      aMin: -2,
      aMax: 2.5,
    },
    bookArc: {
      tex: 'f(x) = -0.5x^2 + 3x',
      dfTex: "f'(x) = -x + 3",
      f: (x: number) => -0.5 * x * x + 3 * x,
      df: (x: number) => -x + 3,
      xMin: -1,
      xMax: 7,
      yMin: -2,
      yMax: 6.5,
      aMin: 0.5,
      aMax: 5,
    },
    cubic: {
      tex: 'f(x) = 0.25x^3 - x + 1',
      dfTex: "f'(x) = 0.75x^2 - 1",
      f: (x: number) => 0.25 * x * x * x - x + 1,
      df: (x: number) => 0.75 * x * x - 1,
      xMin: -3.5,
      xMax: 3.5,
      yMin: -3.5,
      yMax: 5.5,
      aMin: -2,
      aMax: 2,
    },
  };

  const c = curves[curve];
  const safeA = Math.max(c.aMin, Math.min(c.aMax, a));
  const safeH = Math.abs(h) < 0.04 ? (h >= 0 ? 0.05 : -0.05) : h;

  const fa = c.f(safeA);
  const bX = safeA + safeH;
  const fb = c.f(bX);
  const secSlope = (fb - fa) / safeH;
  const tanSlope = c.df(safeA);
  const tanIntercept = fa - tanSlope * safeA;

  const toX = (x: number) => 28 + ((x - c.xMin) / (c.xMax - c.xMin)) * 404;
  const toY = (y: number) => 264 - ((y - c.yMin) / (c.yMax - c.yMin)) * 244;

  const pts: string[] = [];
  for (let i = 0; i <= 160; i++) {
    const x = c.xMin + (i / 160) * (c.xMax - c.xMin);
    const y = c.f(x);
    pts.push(`${i === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
  }

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-amber-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={curve}
              onChange={(v) => {
                setCurve(v);
                setA(v === 'bookArc' ? 2 : 1);
              }}
              options={[
                { value: 'parabola', label: 'سهمی x² - 1' },
                { value: 'bookArc', label: 'سهمی کتاب (قوس)' },
                { value: 'cubic', label: 'منحنی درجه ۳' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 285" className="w-full h-auto max-h-[295px]">
            <defs>
              <clipPath id="clip12-4-1">
                <rect x="20" y="12" width="420" height="260" rx="10" />
              </clipPath>
            </defs>
            <rect x="20" y="12" width="420" height="260" rx="10" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" />
            <g clipPath="url(#clip12-4-1)">
              {/* Axes */}
              <line x1="20" y1={toY(0)} x2="440" y2={toY(0)} stroke="#94a3b8" strokeWidth="1.4" />
              <line x1={toX(0)} y1="272" x2={toX(0)} y2="12" stroke="#94a3b8" strokeWidth="1.4" />

              {/* Curve */}
              <path d={pts.join(' ')} fill="none" stroke="#475569" strokeWidth="2.8" className="dark:stroke-slate-300" />

              {/* Tangent line at A */}
              <line
                x1={toX(c.xMin)}
                y1={toY(fa + tanSlope * (c.xMin - safeA))}
                x2={toX(c.xMax)}
                y2={toY(fa + tanSlope * (c.xMax - safeA))}
                stroke="#10b981"
                strokeWidth="2.6"
              />

              {/* Secant line through A and B */}
              <line
                x1={toX(c.xMin)}
                y1={toY(fa + secSlope * (c.xMin - safeA))}
                x2={toX(c.xMax)}
                y2={toY(fa + secSlope * (c.xMax - safeA))}
                stroke="#f59e0b"
                strokeWidth="2.2"
                strokeDasharray="6 4"
              />

              {/* Right triangle dx=h, dy */}
              <line x1={toX(safeA)} y1={toY(fa)} x2={toX(bX)} y2={toY(fa)} stroke="#06b6d4" strokeWidth="1.6" strokeDasharray="3 3" />
              <line x1={toX(bX)} y1={toY(fa)} x2={toX(bX)} y2={toY(fb)} stroke="#ec4899" strokeWidth="1.6" strokeDasharray="3 3" />

              {/* Points A and B */}
              <circle cx={toX(bX)} cy={toY(fb)} r="5.5" fill="#f59e0b" stroke="#fff" strokeWidth="1.8" />
              <text x={toX(bX) + 8} y={toY(fb) - 6} fontSize="10" fontWeight="800" fill="#d97706">B(a+h)</text>

              <circle cx={toX(safeA)} cy={toY(fa)} r="6.5" fill="#10b981" stroke="#fff" strokeWidth="2" />
              <text x={toX(safeA) - 18} y={toY(fa) - 9} fontSize="10.5" fontWeight="900" fill="#059669">A(a)</text>

              {/* Live Badge */}
              <rect x="28" y="20" width="182" height="38" rx="8" className="fill-amber-50/95 dark:fill-amber-950/80 stroke-amber-200 dark:stroke-amber-800" />
              <text x="119" y="35" textAnchor="middle" fontSize="10" fontWeight="800" fill="#d97706">
                Secant m_AB = {fmtNum(secSlope, 3)}
              </text>
              <text x="119" y="50" textAnchor="middle" fontSize="10" fontWeight="900" fill="#059669">
                Tangent f&apos;(a) = {fmtNum(tanSlope, 3)}
              </text>
            </g>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
            <RichMathText text="اسلایدر $h$ را به صفر نزدیک کنید!" />
          </h3>
          <SliderControl
            label="فاصله افقی نقطه $B$ از $A$"
            symbol="h"
            value={safeH}
            min={-2}
            max={2}
            step={0.05}
            accentClass="text-amber-600"
            onChange={setH}
          />
          <SliderControl
            label="طول نقطه تماس $A$"
            symbol="a"
            value={safeA}
            min={c.aMin}
            max={c.aMax}
            step={0.25}
            accentClass="text-emerald-600"
            onChange={setA}
          />
          <div className="flex flex-wrap gap-1.5">
            {[1.5, 0.5, 0.1, 0.05, -0.05].map((hv) => (
              <button
                key={hv}
                type="button"
                onClick={() => setH(hv)}
                className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 cursor-pointer"
              >
                h = {hv}
              </button>
            ))}
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="حد شیب خط قاطع و معادله خط مماس"
          formulaTex={`f'(a) = \\lim_{h\\to 0}\\frac{f(a+h)-f(a)}{h}, \\qquad y - f(a) = f'(a)(x - a)`}
          substitutedTex={`\\frac{f(${fmtNum(bX, 2)}) - f(${fmtNum(safeA, 2)})}{${fmtNum(safeH, 2)}} = ${fmtNum(secSlope, 3)} \\xrightarrow{h\\to 0} ${fmtNum(tanSlope, 2)}, \\quad y = ${fmtNum(tanSlope, 2)}x ${fmtSign(tanIntercept, 2)}`}
          symbols={[
            { symbol: 'h = \\Delta x', meaning: 'فاصله افقی دو نقطه $A$ و $B$ روی منحنی' },
            { symbol: 'm_{AB}', meaning: 'شیب خط قاطع (نارنجی خط‌چین)' },
            { symbol: "f'(a)", meaning: 'شیب خط مماس دقیق در نقطه $A$ (خط سبز)' },
          ]}
          insight="هرچه $|h|$ کوچک‌تر شود (مثلاً دکمه `h = 0.05` را بزنید)، خط نارنجی قاطع دقیقاً روی خط سبز مماس منطبق می‌شود و اختلاف دو شیب به صفر میل می‌کند!"
        />
      }
      metrics={
        <>
          <MetricCard
            label="شیب وتر در برابر مماس"
            value={`${fmtNum(secSlope, 2)} vs ${fmtNum(tanSlope, 2)}`}
            sublabel={`خطا: ${fmtNum(Math.abs(secSlope - tanSlope), 3)}`}
            color="amber"
          />
          <MetricCard
            label="معادله خط مماس در $A$"
            value={`y = ${fmtNum(tanSlope, 1)}x ${fmtSign(tanIntercept, 1)}`}
            sublabel={`نقطه تماس: $(${fmtNum(safeA, 1)}, ${fmtNum(fa, 2)})$`}
            color="emerald"
          />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 4-2: Differentiability Inspector & Derivative Rule Workbench
   ========================================================= */
export const Lab4_2: React.FC = () => {
  const [mode, setMode] = useState<'diff' | 'rules'>('diff');
  const [caseType, setCaseType] = useState<'smooth' | 'corner' | 'vertical' | 'jump'>('corner');
  const [ruleType, setRuleType] = useState<'chain' | 'product' | 'quotient' | 'trig'>('chain');
  const [pA, setPA] = useState(2);
  const [pB, setPB] = useState(1);
  const [x0, setX0] = useState(1);

  const cx = 230;
  const cy = 148;
  const sc = 36;
  const toX = (x: number) => cx + x * sc;
  const toY = (y: number) => cy - y * sc;

  const evalCase = (x: number) => {
    if (caseType === 'smooth') return 0.5 * x * x - 1;
    if (caseType === 'corner') return Math.abs(x);
    if (caseType === 'vertical') return Math.cbrt(x) * 1.4;
    return x < 0 ? -1 : 1.5;
  };

  const caseInfo = {
    smooth: {
      title: 'مشتق‌پذیر و هموار ($f(x) = \\frac{1}{2}x^2 - 1$)',
      cont: 'بله (پیوسته)',
      diff: 'بله ($f\'(0) = 0$)',
      leftD: '0',
      rightD: '0',
      tex: "f'_-(0) = f'_+(0) = 0 \\implies \\text{مشتق‌پذیر}",
      insight: 'در نقطه هموار، نیم‌مماس چپ و راست در یک راستا (شیب برابر و متناهی) هستند.',
    },
    corner: {
      title: 'نقطه گوشه‌دار ($f(x) = |x|$)',
      cont: 'بله (پیوسته)',
      diff: 'خیر (نقطه زاویه‌دار)',
      leftD: '-1',
      rightD: '+1',
      tex: "f'_-(0) = -1 \\neq f'_+(0) = +1 \\implies \\text{مشتق‌ناپذیر}",
      insight: 'تابع در $x = 0$ پیوسته است اما شیب نیم‌مماس چپ ($-1$) با نیم‌مماس راست ($+1$) نابرابر است!',
    },
    vertical: {
      title: 'مماس قائم ($f(x) = \\sqrt[3]{x}$)',
      cont: 'بله (پیوسته)',
      diff: 'خیر (مماس قائم)',
      leftD: '+∞',
      rightD: '+∞',
      tex: "\\lim_{h\\to 0}\\frac{\\sqrt[3]{h}}{h} = +\\infty \\implies \\text{مماس قائم } x=0",
      insight: 'نمودار پیوسته و بدون گوشه تیز است، اما خط مماس در مبدأ کاملاً عمودی (شیب بی‌نهایت) می‌شود؛ پس مشتق موجود نیست!',
    },
    jump: {
      title: 'ناپیوستگی پرشی',
      cont: 'خیر (ناپیوسته)',
      diff: 'خیر (ناپیوستگی ⇒ مشتق‌ناپذیری)',
      leftD: 'ندارد',
      rightD: 'ندارد',
      tex: "\\lim_{x\\to 0^-} f(x) \\neq \\lim_{x\\to 0^+} f(x) \\implies \\text{قطعاً مشتق‌ناپذیر}",
      insight: 'قضیه کتاب درسی: پیوستگی شرط لازم مشتق‌پذیری است؛ پس هرجا تابع ناپیوسته باشد بدون محاسبه مشتق‌ناپذیر است.',
    },
  }[caseType];

  // Rule workbench computation
  const ruleData = (() => {
    if (ruleType === 'chain') {
      const fVal = Math.sqrt(pA * x0 * x0 + pB + 4);
      const dfVal = (pA * x0) / Math.sqrt(pA * x0 * x0 + pB + 4);
      return {
        fTex: `f(x) = \\sqrt{${pA}x^2 + ${pB + 4}}`,
        dfTex: `f'(x) = \\frac{${2 * pA}x}{2\\sqrt{${pA}x^2 + ${pB + 4}}} = \\frac{${pA}x}{\\sqrt{${pA}x^2 + ${pB + 4}}}`,
        fVal,
        dfVal,
        ruleName: 'قاعده زنجیره‌ای رادیکال: $(\\sqrt{u})\' = \\frac{u\'}{2\\sqrt{u}}$',
      };
    }
    if (ruleType === 'product') {
      // (pA x + 1)(x^2 + pB)
      const fVal = (pA * x0 + 1) * (x0 * x0 + pB);
      const dfVal = pA * (x0 * x0 + pB) + (pA * x0 + 1) * (2 * x0);
      return {
        fTex: `f(x) = (${pA}x + 1)(x^2 ${fmtSign(pB, 0)})`,
        dfTex: `f'(x) = ${pA}(x^2 ${fmtSign(pB, 0)}) + (${pA}x + 1)(2x)`,
        fVal,
        dfVal,
        ruleName: 'قاعده ضرب: $(fg)\' = f\'g + fg\'$',
      };
    }
    if (ruleType === 'quotient') {
      // (pA x + pB)/(x + 2) -> derivative (2 pA - pB)/(x + 2)^2
      const safeX = Math.abs(x0 + 2) < 0.2 ? 0 : x0;
      const fVal = (pA * safeX + pB) / (safeX + 2);
      const dfVal = (2 * pA - pB) / Math.pow(safeX + 2, 2);
      return {
        fTex: `f(x) = \\frac{${pA}x ${fmtSign(pB, 0)}}{x + 2}`,
        dfTex: `f'(x) = \\frac{${pA}(x+2) - (${pA}x ${fmtSign(pB, 0)})}{(x+2)^2} = \\frac{${2 * pA - pB}}{(x+2)^2}`,
        fVal,
        dfVal,
        ruleName: 'قاعده تقسیم: $(\\frac{f}{g})\' = \\frac{f\'g - fg\'}{g^2}$',
      };
    }
    // trig: pA sin(pB x)
    const freq = Math.max(1, Math.abs(pB));
    const fVal = pA * Math.sin(freq * x0);
    const dfVal = pA * freq * Math.cos(freq * x0);
    return {
      fTex: `f(x) = ${pA}\\sin(${freq}x)`,
      dfTex: `f'(x) = ${pA * freq}\\cos(${freq}x)`,
      fVal,
      dfVal,
      ruleName: 'مشتق تابع مثلثاتی زنجیره‌ای: $(\\sin(bx))\' = b\\cos(bx)$',
    };
  })();

  const buildDiffPath = (from: number, to: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 100; i++) {
      const x = from + (i / 100) * (to - from);
      pts.push(`${i === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(evalCase(x)).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-amber-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'diff', label: 'میکروسکوپ مشتق‌پذیری (۴ حالت)' },
                { value: 'rules', label: 'میز کار قواعد مشتق‌گیری' },
              ]}
            />
          </div>

          {mode === 'diff' ? (
            <svg viewBox="0 0 460 280" className="w-full h-auto max-h-[290px]">
              <rect x="20" y="12" width="420" height="256" rx="10" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" />
              <line x1="20" y1={cy} x2="440" y2={cy} stroke="#94a3b8" strokeWidth="1.4" />
              <line x1={cx} y1="268" x2={cx} y2="12" stroke="#94a3b8" strokeWidth="1.4" />

              {caseType === 'jump' ? (
                <>
                  <path d={buildDiffPath(-4.5, -0.02)} fill="none" stroke="#f59e0b" strokeWidth="3.2" />
                  <path d={buildDiffPath(0.02, 4.5)} fill="none" stroke="#f59e0b" strokeWidth="3.2" />
                  <circle cx={cx} cy={toY(-1)} r="5" className="fill-white dark:fill-slate-950" stroke="#ef4444" strokeWidth="2.4" />
                  <circle cx={cx} cy={toY(1.5)} r="5" fill="#ef4444" stroke="#fff" strokeWidth="1.5" />
                </>
              ) : (
                <path d={buildDiffPath(-4.5, 4.5)} fill="none" stroke="#f59e0b" strokeWidth="3.2" />
              )}

              {/* Half-tangents / vertical tangent visual */}
              {caseType === 'smooth' && (
                <line x1={toX(-2.5)} y1={toY(-1)} x2={toX(2.5)} y2={toY(-1)} stroke="#10b981" strokeWidth="2.4" />
              )}
              {caseType === 'corner' && (
                <>
                  <line x1={toX(-2.4)} y1={toY(2.4)} x2={cx} y2={cy} stroke="#ef4444" strokeWidth="2.2" strokeDasharray="5 3" />
                  <line x1={cx} y1={cy} x2={toX(2.4)} y2={toY(2.4)} stroke="#06b6d4" strokeWidth="2.2" strokeDasharray="5 3" />
                  <text x={toX(-2.3)} y={toY(2.6)} fontSize="10" fontWeight="900" fill="#dc2626">m⁻ = -1</text>
                  <text x={toX(1.7)} y={toY(2.6)} fontSize="10" fontWeight="900" fill="#0891b2">m⁺ = +1</text>
                </>
              )}
              {caseType === 'vertical' && (
                <>
                  <line x1={cx} y1="26" x2={cx} y2="256" stroke="#ef4444" strokeWidth="2.5" strokeDasharray="6 4" />
                  <text x={cx + 8} y="36" fontSize="10.5" fontWeight="900" fill="#dc2626">Vertical Tangent (m = ∞)</text>
                </>
              )}

              {caseType !== 'jump' && (
                <circle cx={cx} cy={toY(evalCase(0))} r="6" fill={caseType === 'smooth' ? '#10b981' : '#ef4444'} stroke="#fff" strokeWidth="2" />
              )}
            </svg>
          ) : (
            <div className="p-4 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="text-xs font-extrabold text-amber-700 dark:text-amber-300">
                <RichMathText text={ruleData.ruleName} />
              </div>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-900 p-3 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] text-slate-500">
                    <RichMathText text={`مقدار تابع در $x_0 = ${fmtNum(x0, 1)}$`} />
                  </div>
                  <div dir="ltr" className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1">
                    {fmtNum(ruleData.fVal, 3)}
                  </div>
                </div>
                <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 p-3 border border-amber-200 dark:border-amber-800">
                  <div className="text-[11px] text-amber-700 dark:text-amber-300">
                    <RichMathText text="مقدار مشتق $f'(x_0)$" />
                  </div>
                  <div dir="ltr" className="text-2xl font-black text-amber-700 dark:text-amber-300 mt-1">
                    {fmtNum(ruleData.dfVal, 3)}
                  </div>
                </div>
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 leading-6">
                <RichMathText text="با تغییر ضرایب $a, b$ و نقطه $x_0$ در پنل کناری، ساختار فرمول مشتق و مقدار عددی آن را در لحظه مقایسه کنید." />
              </div>
            </div>
          )}
        </div>
      }
      controls={
        mode === 'diff' ? (
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              انتخاب نوع نقطه برای بررسی پیوستگی و مشتق‌پذیری
            </h3>
            <SegmentedButtons
              value={caseType}
              onChange={setCaseType}
              options={[
                { value: 'smooth', label: 'هموار' },
                { value: 'corner', label: 'گوشه‌دار |x|' },
                { value: 'vertical', label: 'مماس قائم ∛x' },
                { value: 'jump', label: 'ناپیوستگی پرشی' },
              ]}
            />
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1.5 leading-6">
              <div><strong>عنوان:</strong> <RichMathText text={caseInfo.title} /></div>
              <div><strong>پیوستگی در <RichMathText text="$x = 0$" />:</strong> {caseInfo.cont}</div>
              <div><strong>مشتق‌پذیری در <RichMathText text="$x = 0$" />:</strong> <RichMathText text={caseInfo.diff} /></div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              انتخاب قاعده مشتق‌گیری و ضرایب
            </h3>
            <SegmentedButtons
              value={ruleType}
              onChange={setRuleType}
              options={[
                { value: 'chain', label: 'زنجیره‌ای' },
                { value: 'product', label: 'ضرب' },
                { value: 'quotient', label: 'تقسیم' },
                { value: 'trig', label: 'مثلثاتی' },
              ]}
            />
            <SliderControl label="ضریب اول" symbol="a" value={pA} min={1} max={5} step={1} accentClass="text-amber-600" onChange={setPA} />
            <SliderControl label="ضریب دوم" symbol="b" value={pB} min={1} max={4} step={1} accentClass="text-indigo-600" onChange={setPB} />
            <SliderControl label="نقطه محاسبه مشتق" symbol="x_0" value={x0} min={-1} max={3} step={0.5} accentClass="text-emerald-600" onChange={setX0} />
          </div>
        )
      }
      formula={
        <LiveFormulaCard
          title={mode === 'diff' ? 'آزمون مشتق چپ و راست در نقطه $x = 0$' : 'ضابطه تابع و مشتق آن'}
          formulaTex={mode === 'diff' ? caseInfo.tex : ruleData.fTex}
          substitutedTex={mode === 'diff' ? undefined : ruleData.dfTex}
          symbols={
            mode === 'diff'
              ? [
                  { symbol: "f'_-(0)", meaning: 'مشتق چپ (شیب نیم‌مماس چپ)' },
                  { symbol: "f'_+(0)", meaning: 'مشتق راست (شیب نیم‌مماس راست)' },
                ]
              : [
                  { symbol: 'f(x)', meaning: 'ضابطه تابع اولیه' },
                  { symbol: "f'(x)", meaning: 'تابع مشتق به دست آمده از قاعده انتخابی' },
                ]
          }
          insight={mode === 'diff' ? caseInfo.insight : 'همیشه پیش از جایگذاری $x_0$، اول تابع مشتق $f\'(x)$ را به‌دقت تشکیل دهید و سپس عدد را قرار دهید.'}
        />
      }
      metrics={
        mode === 'diff' ? (
          <>
            <MetricCard label="مشتق چپ / راست" value={`${caseInfo.leftD} | ${caseInfo.rightD}`} sublabel="در نقطه $x = 0$" color="amber" />
            <MetricCard
              label="نتیجه نهایی"
              value={caseType === 'smooth' ? 'مشتق‌پذیر ✓' : 'مشتق‌ناپذیر ✗'}
              sublabel={caseInfo.cont}
              color={caseType === 'smooth' ? 'emerald' : 'rose'}
            />
          </>
        ) : (
          <>
            <MetricCard label={`مقدار $f(${fmtNum(x0, 1)})$`} value={fmtNum(ruleData.fVal, 2)} color="indigo" />
            <MetricCard label={`مقدار $f'(${fmtNum(x0, 1)})$`} value={fmtNum(ruleData.dfVal, 2)} sublabel="شیب خط مماس" color="amber" />
          </>
        )
      }
    />
  );
};

/* =========================================================
   LAB 4-3: Rate of Change Lab (Vertical Throw & Geometry)
   ========================================================= */
export const Lab4_3: React.FC = () => {
  const [mode, setMode] = useState<'throw' | 'geom'>('throw');
  const [v0, setV0] = useState(40);
  const [t1, setT1] = useState(2);
  const [t2, setT2] = useState(6);
  const [radius, setRadius] = useState(4);
  const [shape, setShape] = useState<'circle' | 'sphere'>('circle');

  // Projectile h(t) = -5 t^2 + v0 t
  const tFlight = v0 / 5;
  const tPeak = v0 / 10;
  const hMax = (v0 * v0) / 20;
  const safeT1 = Math.min(t1, tFlight);
  const safeT2 = Math.min(Math.max(t2, safeT1 + 0.5), tFlight);

  const hAt = (t: number) => -5 * t * t + v0 * t;
  const vAt = (t: number) => -10 * t + v0;

  const h1 = hAt(safeT1);
  const h2 = hAt(safeT2);
  const avgV = (h2 - h1) / (safeT2 - safeT1);
  const instV = vAt(safeT1);

  const toX = (t: number) => 42 + (t / Math.max(tFlight, 1)) * 335;
  const toY = (y: number) => 248 - (y / Math.max(hMax * 1.12, 1)) * 212;

  const arcPts: string[] = [];
  for (let i = 0; i <= 100; i++) {
    const t = (i / 100) * tFlight;
    arcPts.push(`${i === 0 ? 'M' : 'L'} ${toX(t).toFixed(1)} ${toY(hAt(t)).toFixed(1)}`);
  }

  // Geometry mode
  const geomVal = shape === 'circle' ? Math.PI * radius * radius : (4 / 3) * Math.PI * radius * radius * radius;
  const geomRate = shape === 'circle' ? 2 * Math.PI * radius : 4 * Math.PI * radius * radius;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-amber-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'throw', label: 'پرتاب عمودی (مثال ص ۹۸ کتاب)' },
                { value: 'geom', label: 'آهنگ تغییر مساحت و حجم' },
              ]}
            />
          </div>

          {mode === 'throw' ? (
            <svg viewBox="0 0 460 280" className="w-full h-auto max-h-[290px]">
              <rect x="16" y="12" width="428" height="256" rx="10" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" />
              {/* Axes */}
              <line x1="42" y1="248" x2="386" y2="248" stroke="#64748b" strokeWidth="1.5" />
              <line x1="42" y1="248" x2="42" y2="24" stroke="#64748b" strokeWidth="1.5" />
              <text x="382" y="262" fontSize="10" fontWeight="800" className="fill-slate-500">t (s)</text>
              <text x="48" y="34" fontSize="10" fontWeight="800" className="fill-slate-500">h (m)</text>

              {/* Height curve */}
              <path d={arcPts.join(' ')} fill="none" stroke="#f59e0b" strokeWidth="3" />

              {/* Peak point */}
              <circle cx={toX(tPeak)} cy={toY(hMax)} r="4.5" fill="#6366f1" />
              <text x={toX(tPeak)} y={toY(hMax) - 8} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#4f46e5">
                Peak ({fmtNum(tPeak, 1)}s, {fmtNum(hMax, 0)}m)
              </text>

              {/* Secant line between t1 and t2 (Average velocity) */}
              <line x1={toX(safeT1)} y1={toY(h1)} x2={toX(safeT2)} y2={toY(h2)} stroke="#06b6d4" strokeWidth="2.4" strokeDasharray="5 3" />
              {/* Tangent segment at t1 (Instantaneous velocity) */}
              <line
                x1={toX(Math.max(0, safeT1 - 1.1))}
                y1={toY(h1 + instV * (Math.max(0, safeT1 - 1.1) - safeT1))}
                x2={toX(Math.min(tFlight, safeT1 + 1.1))}
                y2={toY(h1 + instV * (Math.min(tFlight, safeT1 + 1.1) - safeT1))}
                stroke="#10b981"
                strokeWidth="2.6"
              />
              <circle cx={toX(safeT1)} cy={toY(h1)} r="5.5" fill="#10b981" stroke="#fff" strokeWidth="1.8" />
              <circle cx={toX(safeT2)} cy={toY(h2)} r="5" fill="#06b6d4" stroke="#fff" strokeWidth="1.6" />

              {/* Live Projectile Vertical Shaft on right */}
              <rect x="404" y="34" width="24" height="214" rx="12" className="fill-slate-100 dark:fill-slate-800" />
              <circle cx="416" cy={toY(h1)} r="8" fill="#f59e0b" stroke="#fff" strokeWidth="2" />
              <text x="416" y="262" textAnchor="middle" fontSize="9" fontWeight="800" className="fill-slate-500">Ball</text>
            </svg>
          ) : (
            <svg viewBox="0 0 460 280" className="w-full h-auto max-h-[290px]">
              <rect x="16" y="12" width="428" height="256" rx="10" className="fill-white dark:fill-slate-950 stroke-slate-200 dark:stroke-slate-800" />
              {/* Outer shell dr */}
              <circle cx="230" cy="140" r={radius * 13 + 10} fill="rgba(245,158,11,0.22)" stroke="#f59e0b" strokeWidth="2" strokeDasharray="5 3" />
              {/* Main circle/sphere */}
              <circle
                cx="230"
                cy="140"
                r={radius * 13}
                fill={shape === 'circle' ? 'rgba(99,102,241,0.18)' : 'rgba(6,182,212,0.22)'}
                stroke={shape === 'circle' ? '#4f46e5' : '#0891b2'}
                strokeWidth="2.8"
              />
              {shape === 'sphere' && (
                <ellipse cx="230" cy="140" rx={radius * 13} ry={radius * 4} fill="none" stroke="#0891b2" strokeWidth="1.4" strokeDasharray="4 4" />
              )}
              <line x1="230" y1="140" x2={230 + radius * 13} y2="140" stroke="#e11d48" strokeWidth="2.2" />
              <circle cx="230" cy="140" r="4" fill="#e11d48" />
              <text x={230 + radius * 6.5} y="132" textAnchor="middle" fontSize="11" fontWeight="900" fill="#e11d48">
                r = {radius}
              </text>
              <text x="230" y="254" textAnchor="middle" fontSize="10.5" fontWeight="800" className="fill-amber-700 dark:fill-amber-400">
                {shape === 'circle'
                  ? `Thin ring dA/dr = Circumference = 2πr = ${fmtNum(2 * radius, 1)}π`
                  : `Thin shell dV/dr = Surface Area = 4πr² = ${fmtNum(4 * radius * radius, 1)}π`}
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        mode === 'throw' ? (
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              <RichMathText text="کنترل پرتاب عمودی $h(t) = -5t^2 + v_0 t$" />
            </h3>
            <SliderControl label="سرعت اولیه پرتاب" symbol="v_0" value={v0} min={20} max={60} step={10} unit="m/s" accentClass="text-amber-600" onChange={setV0} />
            <SliderControl label="لحظه اول (سرعت لحظه‌ای)" symbol="t_1" value={safeT1} min={0} max={tFlight - 0.5} step={0.5} unit="s" accentClass="text-emerald-600" onChange={setT1} />
            <SliderControl label="لحظه دوم (پایان بازه متوسط)" symbol="t_2" value={safeT2} min={safeT1 + 0.5} max={tFlight} step={0.5} unit="s" accentClass="text-cyan-600" onChange={setT2} />
          </div>
        ) : (
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              تعبیر هندسی آهنگ لحظه‌ای تغییر
            </h3>
            <SegmentedButtons
              value={shape}
              onChange={setShape}
              options={[
                { value: 'circle', label: 'مساحت دایره A(r) = πr²' },
                { value: 'sphere', label: 'حجم کره V(r) = 4/3 πr³' },
              ]}
            />
            <SliderControl label="شعاع" symbol="r" value={radius} min={1} max={7} step={0.5} unit="cm" accentClass="text-indigo-600" onChange={setRadius} />
          </div>
        )
      }
      formula={
        <LiveFormulaCard
          title={mode === 'throw' ? 'سرعت متوسط (وتر) در برابر سرعت لحظه‌ای (مشتق)' : 'مشتق مساحت/حجم نسبت به شعاع'}
          formulaTex={
            mode === 'throw'
              ? `h(t) = -5t^2 + ${v0}t, \\qquad v(t) = h'(t) = -10t + ${v0}, \\qquad a(t) = -10`
              : shape === 'circle'
              ? `A(r) = \\pi r^2 \\implies A'(r) = 2\\pi r`
              : `V(r) = \\frac{4}{3}\\pi r^3 \\implies V'(r) = 4\\pi r^2`
          }
          substitutedTex={
            mode === 'throw'
              ? `\\bar{v}_{[${fmtNum(safeT1, 1)}, ${fmtNum(safeT2, 1)}]} = ${fmtNum(avgV, 1)}\\;\\text{m/s}, \\qquad v(${fmtNum(safeT1, 1)}) = ${fmtNum(instV, 1)}\\;\\text{m/s}`
              : shape === 'circle'
              ? `A'(${radius}) = 2\\pi(${radius}) = ${fmtNum(2 * radius, 1)}\\pi \\approx ${fmtNum(geomRate, 2)}`
              : `V'(${radius}) = 4\\pi(${radius})^2 = ${fmtNum(4 * radius * radius, 1)}\\pi \\approx ${fmtNum(geomRate, 2)}`
          }
          symbols={
            mode === 'throw'
              ? [
                  { symbol: '\\bar{v}', meaning: 'سرعت متوسط در بازه $[t_1, t_2]$ (شیب خط وتر آبی)' },
                  { symbol: 'v(t)', meaning: 'سرعت لحظه‌ای در $t_1$ (شیب خط مماس سبز)' },
                  { symbol: 'a(t)', meaning: 'شتاب لحظه‌ای (مشتق دوم ارتفاع: $-10\\;\\text{m/s}^2$)' },
                ]
              : [
                  { symbol: 'r', meaning: 'شعاع دایره یا کره', unit: 'cm' },
                  { symbol: "A'(r), V'(r)", meaning: 'آهنگ لحظه‌ای تغییر نسبت به شعاع (محیط دایره یا مساحت سطح کره)' },
                ]
          }
          insight={
            mode === 'throw'
              ? `در لحظه $t = ${fmtNum(tPeak, 1)}\\;\\text{s}$ سرعت لحظه‌ای صفر شده و جسم به بیشترین ارتفاع $h_{\\max} = ${fmtNum(hMax, 0)}\\;\\text{m}$ می‌رسد.`
              : 'یک زیبایی شگفت‌انگیز ریاضی: مشتق مساحت دایره برابر محیط آن ($2\\pi r$) و مشتق حجم کره برابر مساحت رویه آن ($4\\pi r^2$) است!'
          }
        />
      }
      metrics={
        mode === 'throw' ? (
          <>
            <MetricCard label={`سرعت لحظه‌ای در $t_1 = ${fmtNum(safeT1, 1)}$`} value={fmtNum(instV, 1)} unit="m/s" sublabel={instV > 0 ? 'حرکت رو به بالا ↑' : instV < 0 ? 'سقوط رو به پایین ↓' : 'نقطه اوج!'} color="emerald" />
            <MetricCard label="سرعت متوسط در بازه" value={fmtNum(avgV, 1)} unit="m/s" sublabel={`بازه $[${fmtNum(safeT1, 1)}, ${fmtNum(safeT2, 1)}]$`} color="cyan" />
          </>
        ) : (
          <>
            <MetricCard label={shape === 'circle' ? 'مساحت دایره' : 'حجم کره'} value={fmtNum(geomVal, 1)} unit={shape === 'circle' ? 'cm²' : 'cm³'} color="indigo" />
            <MetricCard label="آهنگ لحظه‌ای تغییر" value={fmtNum(geomRate, 1)} unit={shape === 'circle' ? 'cm²/cm' : 'cm³/cm'} sublabel={shape === 'circle' ? 'برابر محیط دایره' : 'برابر مساحت کره'} color="amber" />
          </>
        )
      }
    />
  );
};
