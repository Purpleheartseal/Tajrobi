import { PracticeQuestion } from '../types/math';

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

function makeMcqFromTex(correctTex: string, distractors: string[]) {
  const unique: string[] = [correctTex];
  for (const d of distractors) {
    if (!unique.includes(d)) unique.push(d);
  }
  const shuffled = unique
    .slice(0, 4)
    .map((tex, i) => ({ tex, isCorrect: i === 0, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort);
  return {
    options: shuffled.map((x) => ({ label: '', tex: x.tex })),
    correctIndex: shuffled.findIndex((x) => x.isCorrect),
  };
}

function fmtSigned(n: number): string {
  return n >= 0 ? `+ ${n}` : `- ${Math.abs(n)}`;
}

export function generateDynamicProblem(subsectionId: string): PracticeQuestion | null {
  const stamp = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;

  switch (subsectionId) {
    case '1-1': {
      // Quadratic decreasing interval (-inf, a]: max a = x_V
      const h = pick([-4, -3, -2, 1, 2, 3, 4, 5]);
      const k = pick([-5, -2, 1, 3, 7]);
      const b = -2 * h;
      const c = h * h + k;
      return {
        id: `dyn-1-1-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی (بازه یکنوایی سهمی)',
        prompt: `اگر تابع $f(x) = x^2 ${fmtSigned(b)}x ${fmtSigned(c)}$ روی بازه $(-\\infty, a]$ اکیداً نزولی باشد، بیشترین مقدار ممکن برای عدد حقیقی $a$ چقدر است؟`,
        numericAnswer: h,
        tolerance: 0.01,
        hint: 'برای سهمی با دهانه رو به بالا ($a > 0$)، مرز تغییر نزولی به صعودی دقیقاً طول رأس $x_V = -\\frac{b}{2a}$ است.',
        solutionSteps: [
          {
            text: 'محاسبه طول رأس سهمی:',
            tex: `x_V = -\\frac{${b}}{2(1)} = ${h} \\implies a_{\\max} = ${h}`,
          },
        ],
      };
    }

    case '1-2': {
      // Evaluate (f o g)(x0)
      const a = pick([2, 3, 4]);
      const b = pick([-5, -3, -1, 2, 4]);
      const c = pick([-3, -2, 1, 2, 3]);
      const x0 = pick([-2, -1, 1, 2, 3]);
      const gx = x0 * x0 + c;
      const ans = a * gx + b;
      return {
        id: `dyn-1-2-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی (محاسبه ترکیب توابع)',
        prompt: `اگر $f(x) = ${a}x ${fmtSigned(b)}$ و $g(x) = x^2 ${fmtSigned(c)}$ باشد، مقدار $(f \\circ g)(${x0})$ چقدر است؟`,
        numericAnswer: ans,
        tolerance: 0.01,
        hint: `ابتدا خروجی تابع درونی $g(${x0})$ را محاسبه کنید و سپس آن را در $f$ قرار دهید.`,
        solutionSteps: [
          {
            text: 'مرحله اول (ورودی در تابع درونی $g$):',
            tex: `g(${x0}) = (${x0})^2 ${fmtSigned(c)} = ${gx}`,
          },
          {
            text: 'مرحله دوم (خروجی $g$ در تابع بیرونی $f$):',
            tex: `f(${gx}) = ${a}(${gx}) ${fmtSigned(b)} = ${ans}`,
          },
        ],
      };
    }

    case '1-3': {
      // Homographic inverse evaluation f^-1(y0) or self-inverse parameter
      const a = pick([2, 3, 4, 5]);
      const b = pick([-5, -3, 1, 3, 7]);
      const d = pick([-4, -2, 1, 2, 3]);
      // pick x0 != -d such that (a*x0 + b)/(x0 + d) is clean integer or use linear/cubic
      const x0 = pick([-2, -1, 1, 2, 3]);
      const y0 = x0 * x0 * x0 + a * x0 + b;
      return {
        id: `dyn-1-3-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی (محاسبه مقدار تابع وارون)',
        prompt: `اگر ضابطه تابع اکیداً صعودی $f$ برابر $f(x) = x^3 + ${a}x ${fmtSigned(b)}$ باشد، مقدار $f^{-1}(${y0})$ چقدر است؟`,
        numericAnswer: x0,
        tolerance: 0.01,
        hint: `برای یافتن $f^{-1}(${y0})$ معادله $f(x) = ${y0}$ را حل کنید (چون $f$ اکیداً صعودی است فقط یک جواب دارد).`,
        solutionSteps: [
          {
            text: 'تشکیل معادله $f(x) = y_0$:',
            tex: `x^3 + ${a}x ${fmtSigned(b)} = ${y0} \\implies x^3 + ${a}x = ${y0 - b}`,
          },
          {
            text: `با بررسی عدد صحیح $x = ${x0}$ داریم $(${x0})^3 + ${a}(${x0}) = ${y0 - b}$؛ پس $f^{-1}(${y0}) = ${x0}$.`,
          },
        ],
      };
    }

    case '2-1': {
      // Max + Min or Period of y = a sin(bx) + c
      const a = pick([-5, -4, -3, -2, 2, 3, 4, 5]);
      const b = pick([2, 3, 4, 6]);
      const c = pick([-3, -1, 1, 2, 4, 5]);
      const maxVal = Math.abs(a) + c;
      const minVal = -Math.abs(a) + c;
      const ans = maxVal - minVal; // = 2|a|
      const askMax = pick([true, false]);
      if (askMax) {
        return {
          id: `dyn-2-1-${stamp}`,
          type: 'numeric',
          difficulty: 'تمرین کتاب',
          source: 'تمرین تصادفی (ماکزیمم موج سینوسی)',
          prompt: `بیشترین مقدار (ماکزیمم) تابع $f(x) = ${c} ${fmtSigned(a)}\\sin(${b}x)$ چقدر است؟`,
          numericAnswer: maxVal,
          tolerance: 0.01,
          hint: 'ماکزیمم تابع $a\\sin(bx) + c$ همیشه برابر $|a| + c$ است (علامت منفی $a$ در قدر مطلق حذف می‌شود!).',
          solutionSteps: [
            {
              text: 'جایگذاری در فرمول ماکزیمم:',
              tex: `M = |${a}| + (${c}) = ${Math.abs(a)} ${fmtSigned(c)} = ${maxVal}`,
            },
          ],
        };
      }
      return {
        id: `dyn-2-1-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی (اختلاف ماکزیمم و مینیمم)',
        prompt: `اختلاف ماکزیمم و مینیمم تابع $f(x) = ${a}\\cos(${b}x) ${fmtSigned(c)}$ چقدر است؟`,
        numericAnswer: ans,
        tolerance: 0.01,
        hint: 'ماکزیمم $|a| + c$ و مینیمم $-|a| + c$ است؛ اختلافشان برابر $2|a|$ می‌شود.',
        solutionSteps: [
          {
            text: 'محاسبه ماکزیمم و مینیمم و تفاضل آن‌ها:',
            tex: `M = ${maxVal}, \\quad m = ${minVal} \\implies M - m = 2|${a}| = ${ans}`,
          },
        ],
      };
    }

    case '2-2': {
      // Count roots of sin(nx) = a or cos(nx) = a in [0, 2pi]
      const n = pick([2, 3, 4, 5]);
      const isSin = pick([true, false]);
      const val = pick(['\\frac{1}{2}', '-\\frac{1}{2}', '\\frac{\\sqrt{3}}{2}', '-\\frac{\\sqrt{2}}{2}']);
      const ans = 2 * n;
      const fnName = isSin ? '\\sin' : '\\cos';
      return {
        id: `dyn-2-2-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی (شمارش ریشه‌های معادله مثلثاتی)',
        prompt: `معادله مثلثاتی $${fnName}(${n}x) = ${val}$ در بازه $[0, 2\\pi]$ دقیقاً چند جواب دارد؟`,
        numericAnswer: ans,
        tolerance: 0.01,
        hint: `با تغییر متغیر $u = ${n}x$، کمان $u$ دقیقاً $${n}$ دور کامل روی دایره مثلثاتی می‌چرخد و در هر دور ۲ جواب داریم.`,
        solutionSteps: [
          {
            text: `وقتی $x \\in [0, 2\\pi]$ باشد، $u = ${n}x \\in [0, ${2 * n}\\pi]$ (معادل ${n} دور کامل).`,
          },
          {
            text: `چون مقدار سمت راست بین $-1$ و $1$ و غیرصفر است، در هر دور ۲ ریشه درونی داریم (و دو سر بازه ریشه نیستند):`,
            tex: `\\text{تعداد جواب‌ها} = ${n} \\times 2 = ${ans}`,
          },
        ],
      };
    }

    case '3-1': {
      // One-sided infinite limit sign L / (x - a)^n
      const k = pick([-5, -3, -2, 2, 3, 4]);
      const a = pick([-2, -1, 1, 2, 3]);
      const n = pick([1, 2, 3]);
      const fromRight = pick([true, false]);
      const denPos = fromRight ? true : n % 2 === 0;
      const isPosInf = (k > 0 && denPos) || (k < 0 && !denPos);
      const ansTex = isPosInf ? '+\\infty' : '-\\infty';
      const { options, correctIndex } = makeMcqFromTex(ansTex, [
        isPosInf ? '-\\infty' : '+\\infty',
        '0',
        `${k}`,
      ]);
      const sideTex = fromRight ? `${a}^+` : `${a}^-`;
      return {
        id: `dyn-3-1-${stamp}`,
        type: 'mcq',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی (تعیین علامت حد بی‌نهایت)',
        prompt: `حاصل حد $\\lim_{x \\to ${sideTex}} \\frac{${k}}{(x ${fmtSigned(-a)})^{${n}}}$ کدام است؟`,
        options,
        correctIndex,
        hint: 'ابتدا علامت مخرج را در همسایگی خواسته‌شده ($0^+$ یا $0^-$) مشخص کرده و سپس علامت صورت را بر آن تقسیم کنید.',
        solutionSteps: [
          {
            text: `در $x \\to ${sideTex}$ علامت مخرج برابر $${denPos ? '0^+' : '0^-'}$ است:`,
            tex: `\\lim_{x \\to ${sideTex}} \\frac{${k}}{(x ${fmtSigned(-a)})^{${n}}} = \\frac{${k}}{${denPos ? '0^+' : '0^-'}} = ${ansTex}`,
          },
        ],
      };
    }

    case '3-2': {
      // Radical limit as x -> -infinity: (sqrt(a^2 x^2 + 3) + c x) / (b x - 5)
      const a = pick([2, 3, 4, 5]);
      const c = pick([-2, -1, 1, 2, 3]);
      const b = pick([1, 2]);
      const numCoeff = -a + c; // because sqrt(a^2 x^2) = a|x| = -a x as x -> -inf
      const ans = numCoeff / b;
      return {
        id: `dyn-3-2-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی (حد رادیکالی در $-\\infty$)',
        prompt: `حاصل حد $\\lim_{x \\to -\\infty} \\frac{\\sqrt{${a * a}x^2 + 3} ${fmtSigned(c)}x}{${b === 1 ? '' : b}x - 5}$ چقدر است؟`,
        numericAnswer: ans,
        tolerance: 0.01,
        hint: `دقت کنید وقتی $x \\to -\\infty$ است، $\\sqrt{${a * a}x^2} = ${a}|x| = -${a}x$ می‌شود!`,
        solutionSteps: [
          {
            text: 'خارج کردن $x^2$ از زیر رادیکال در $x \\to -\\infty$ با علامت منفی:',
            tex: `\\lim_{x \\to -\\infty} \\frac{-${a}x ${fmtSigned(c)}x}{${b === 1 ? '' : b}x} = \\frac{${numCoeff}}{${b}} = ${ans}`,
          },
        ],
      };
    }

    case '4-1': {
      // Limit definition of derivative: lim_{h->0} (f(a+ph)-f(a+qh))/(rh) = ((p-q)/r) f'(a)
      const p = pick([2, 3, 4, 5]);
      const q = pick([-3, -2, -1, 0, 1]);
      const r = pick([1, 2]);
      const dfA = pick([-4, -2, 2, 4, 6]);
      const aVal = pick([1, 2, 3]);
      const ans = ((p - q) / r) * dfA;
      const secondTerm = q === 0 ? `f(${aVal})` : `f(${aVal} ${fmtSigned(q)}h)`;
      return {
        id: `dyn-4-1-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی (تعریف حدی مشتق)',
        prompt: `اگر تابع $f$ در $x = ${aVal}$ مشتق‌پذیر و $f'(${aVal}) = ${dfA}$ باشد، حاصل حد $\\lim_{h \\to 0} \\frac{f(${aVal} + ${p}h) - ${secondTerm}}{${r === 1 ? '' : r}h}$ چقدر است؟`,
        numericAnswer: ans,
        tolerance: 0.01,
        hint: 'از رابطه $\\lim_{h \\to 0} \\frac{f(a+ph) - f(a+qh)}{rh} = \\frac{p - q}{r} f\'(a)$ استفاده کنید.',
        solutionSteps: [
          {
            text: 'جایگذاری ضرایب $h$ در فرمول تعریف مشتق:',
            tex: `\\frac{${p} - (${q})}{${r}} f'(${aVal}) = \\frac{${p - q}}{${r}} \\times (${dfA}) = ${ans}`,
          },
        ],
      };
    }

    case '4-2': {
      // Differentiability of piecewise function at x = 1: x^2 + ax (x<1) and m x + b (x>=1)
      const m = pick([4, 5, 6, 8]);
      const a = m - 2; // 2(1) + a = m
      const b = 1 + a - m; // 1 + a = m + b
      const ans = a + b;
      return {
        id: `dyn-4-2-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی (مشتق‌پذیری تابع چندضابطه‌ای)',
        prompt: `اگر تابع چندضابطه‌ای زیر در $x = 1$ مشتق‌پذیر باشد، حاصل $a + b$ چقدر است؟`,
        promptTex: `f(x) = \\begin{cases} x^2 + ax & x < 1 \\\\ ${m}x + b & x \\ge 1 \\end{cases}`,
        numericAnswer: ans,
        tolerance: 0.01,
        hint: 'ابتدا از برابری مشتق چپ و راست در $x = 1$ مقدار $a$ و سپس از پیوستگی مقدار $b$ را بیابید.',
        solutionSteps: [
          {
            text: 'برابری مشتق چپ و راست در $x = 1$:',
            tex: `2(1) + a = ${m} \\implies a = ${a}`,
          },
          {
            text: 'شرط پیوستگی در $x = 1$:',
            tex: `1 + ${a} = ${m} + b \\implies b = ${b} \\implies a + b = ${ans}`,
          },
        ],
      };
    }

    case '4-3': {
      // Vertical throw h(t) = -5 t^2 + v0 t -> max height
      const v0 = pick([20, 30, 40, 50, 60]);
      const tPeak = v0 / 10;
      const hMax = (v0 * v0) / 20;
      return {
        id: `dyn-4-3-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی (آهنگ تغییر — پرتاب عمودی)',
        prompt: `جسمی با معادله ارتفاع $h(t) = -5t^2 + ${v0}t$ (برحسب متر و ثانیه) رو به بالا پرتاب می‌شود. بیشترین ارتفاعی که جسم به آن می‌رسد چند متر است؟`,
        numericAnswer: hMax,
        tolerance: 0.01,
        unit: 'm',
        hint: 'در لحظه اوج سرعت لحظه‌ای $v(t) = h\'(t) = 0$ است.',
        solutionSteps: [
          {
            text: 'یافتن زمان اوج از مشتق اول:',
            tex: `v(t) = -10t + ${v0} = 0 \\implies t = ${tPeak}\\;\\text{s}`,
          },
          {
            text: 'جایگذاری در معادله ارتفاع:',
            tex: `h(${tPeak}) = -5(${tPeak})^2 + ${v0}(${tPeak}) = ${hMax}\\;\\text{m}`,
          },
        ],
      };
    }

    case '5-1': {
      // Difference between local max and local min of f(x) = x^3 - 3 k^2 x + d
      const k = pick([1, 2, 3]);
      const d = pick([-4, -1, 2, 5, 7]);
      const diff = 4 * k * k * k;
      const fNeg = 2 * k * k * k + d;
      const fPos = -2 * k * k * k + d;
      return {
        id: `dyn-5-1-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی (اکسترمم نسبی تابع درجه ۳)',
        prompt: `اختلاف مقدار ماکزیمم نسبی و مینیمم نسبی تابع $f(x) = x^3 - ${3 * k * k}x ${fmtSigned(d)}$ چقدر است؟`,
        numericAnswer: diff,
        tolerance: 0.01,
        hint: `نقاط بحرانی را از $f'(x) = 3x^2 - ${3 * k * k} = 0$ بیابید و مقدار $f(-${k}) - f(${k})$ را حساب کنید.`,
        solutionSteps: [
          {
            text: 'یافتن نقاط بحرانی از ریشه‌های مشتق:',
            tex: `f'(x) = 3x^2 - ${3 * k * k} = 0 \\implies x = -${k}, \\; x = ${k}`,
          },
          {
            text: 'محاسبه ماکزیمم نسبی، مینیمم نسبی و اختلافشان:',
            tex: `f(-${k}) = ${fNeg}, \\quad f(${k}) = ${fPos} \\implies ${fNeg} - (${fPos}) = ${diff}`,
          },
        ],
      };
    }

    case '5-2': {
      // Cardboard box max volume from square sheet a x a (a multiple of 6)
      const a = pick([12, 18, 24, 30, 36]);
      const xOpt = a / 6;
      const base = a - 2 * xOpt;
      const vol = xOpt * base * base;
      return {
        id: `dyn-5-2-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی (بهینه‌سازی حجم جعبه)',
        prompt: `از چهار گوشه یک ورق مربعی به ضلع $${a}\\;\\text{cm}$ مربع‌هایی به ضلع $x$ می‌بریم و جعبه درباز می‌سازیم. بیشترین حجم ممکن این جعبه چند سانتی‌متر مکعب است؟`,
        numericAnswer: vol,
        tolerance: 0.01,
        unit: 'cm³',
        hint: 'تابع حجم $V(x) = x(a - 2x)^2$ در برش بهینه $x = \\frac{a}{6}$ بیشینه می‌شود.',
        solutionSteps: [
          {
            text: 'یافتن برش بهینه از $V\'(x) = (a - 2x)(a - 6x) = 0$:',
            tex: `x^* = \\frac{${a}}{6} = ${xOpt}\\;\\text{cm}`,
          },
          {
            text: 'محاسبه بیشترین حجم:',
            tex: `V_{\\max} = ${xOpt}(${a} - ${2 * xOpt})^2 = ${xOpt} \\times ${base}^2 = ${vol}\\;\\text{cm}^3`,
          },
        ],
      };
    }

    case '6-1': {
      // Ellipse focal length 2c from major 2a and minor 2b using Pythagorean triples
      const [b, c, a] = pick([
        [3, 4, 5],
        [4, 3, 5],
        [5, 12, 13],
        [6, 8, 10],
        [8, 6, 10],
        [8, 15, 17],
      ]);
      return {
        id: `dyn-6-1-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی (قطرها و فاصله کانونی بیضی)',
        prompt: `در یک بیضی طول قطر بزرگ برابر $${2 * a}$ و طول قطر کوچک برابر $${2 * b}$ است. فاصله کانونی این بیضی ($FF' = 2c$) چقدر است؟`,
        numericAnswer: 2 * c,
        tolerance: 0.01,
        hint: 'ابتدا نیم‌قطرها $a$ و $b$ را پیدا کرده، از $a^2 = b^2 + c^2$ مقدار $c$ را بیابید و در $2$ ضرب کنید!',
        solutionSteps: [
          {
            text: 'محاسبه $a, b$ و سپس $c$:',
            tex: `a = ${a}, \\; b = ${b} \\implies c = \\sqrt{${a}^2 - ${b}^2} = ${c} \\implies 2c = ${2 * c}`,
          },
        ],
      };
    }

    case '6-2': {
      // Circle radius from center O and chord length L on line 3x - 4y + c = 0
      const [d, halfL, r] = pick([
        [3, 4, 5],
        [4, 3, 5],
        [5, 12, 13],
        [6, 8, 10],
      ]);
      const x0 = pick([-2, -1, 1, 2, 3]);
      const y0 = pick([-2, -1, 1, 2]);
      const lineC = 5 * d - (3 * x0 - 4 * y0);
      return {
        id: `dyn-6-2-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی (وتر جداشده خط از دایره)',
        prompt: `مرکز دایره‌ای نقطه $O(${x0}, ${y0})$ است و این دایره روی خط $3x - 4y ${fmtSigned(lineC)} = 0$ وتری به طول $${2 * halfL}$ جدا می‌کند. شعاع این دایره چقدر است؟`,
        numericAnswer: r,
        tolerance: 0.01,
        hint: 'ابتدا فاصله عمودی مرکز تا خط ($d$) را حساب کنید و سپس از فیثاغورس $r = \\sqrt{d^2 + (L/2)^2}$ استفاده نمایید.',
        solutionSteps: [
          {
            text: 'فاصله مرکز از خط:',
            tex: `d = \\frac{|3(${x0}) - 4(${y0}) ${fmtSigned(lineC)}|}{\\sqrt{3^2 + (-4)^2}} = \\frac{${5 * d}}{5} = ${d}`,
          },
          {
            text: 'محاسبه شعاع با نصف وتر:',
            tex: `r = \\sqrt{${d}^2 + ${halfL}^2} = ${r}`,
          },
        ],
      };
    }

    case '7-1': {
      // Law of Total Probability: two factory machines
      const p1 = pick([20, 30, 40, 60, 70, 80]);
      const p2 = 100 - p1;
      const d1 = pick([5, 10, 15, 20]);
      const d2 = pick([5, 10, 20, 25]);
      const ansPct = Number(((p1 * d1 + p2 * d2) / 100).toFixed(2));
      return {
        id: `dyn-7-1-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی (قانون احتمال کل — کارخانه)',
        prompt: `در یک کارخانه دستگاه اول $${p1}\\%$ و دستگاه دوم $${p2}\\%$ محصولات را تولید می‌کند. اگر $${d1}\\%$ تولیدات دستگاه اول و $${d2}\\%$ تولیدات دستگاه دوم معیوب باشند، چند درصد کل محصولات کارخانه معیوب هستند؟`,
        numericAnswer: ansPct,
        tolerance: 0.01,
        unit: '%',
        hint: 'از قانون احتمال کل $P(D) = P(B_1)P(D|B_1) + P(B_2)P(D|B_2)$ استفاده کنید.',
        solutionSteps: [
          {
            text: 'محاسبه با نمودار درختی و قانون احتمال کل:',
            tex: `P(D) = (${p1 / 100})(${d1}\\%) + (${p2 / 100})(${d2}\\%) = ${(p1 * d1) / 100}\\% + ${(p2 * d2) / 100}\\% = ${ansPct}\\%`,
          },
        ],
      };
    }

    default:
      return null;
  }
}
