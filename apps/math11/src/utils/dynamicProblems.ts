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
      // Distance from point to line with Pythagorean triple (3,4,5) or (5,12,13) or (6,8,10)
      const [a, b, r] = pick([
        [3, 4, 5],
        [3, -4, 5],
        [4, 3, 5],
        [5, -12, 13],
      ]);
      const x0 = pick([-2, -1, 1, 2, 3]);
      const y0 = pick([-2, 1, 2, 3]);
      const k = pick([1, 2, 3]);
      const sign = pick([-1, 1]);
      // Choose c so |a*x0 + b*y0 + c| = k * r
      const c = sign * k * r - (a * x0 + b * y0);
      const ans = k;
      return {
        id: `dyn-1-1-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی (فاصله نقطه از خط)',
        prompt: `فاصله نقطه $P(${x0}, ${y0})$ از خط $L: ${a}x ${fmtSigned(b)}y ${fmtSigned(c)} = 0$ چقدر است؟`,
        numericAnswer: ans,
        tolerance: 0.01,
        hint: 'از فرمول $d = \\frac{|ax_0 + by_0 + c|}{\\sqrt{a^2 + b^2}}$ استفاده کنید.',
        solutionSteps: [
          {
            text: 'جایگذاری مختصات $P$ در فرمول فاصله نقطه از خط:',
            tex: `d = \\frac{|(${a})(${x0}) + (${b})(${y0}) ${fmtSigned(c)}|}{\\sqrt{(${a})^2 + (${b})^2}} = \\frac{|${sign * k * r}|}{${r}} = ${ans}`,
          },
        ],
      };
    }

    case '1-2': {
      // Parabola vertex / max-min or alpha^2 + beta^2
      const a = pick([1, 2, -1, -2]);
      const h = pick([-3, -2, -1, 1, 2, 3, 4]);
      const k = pick([-5, -3, 1, 3, 5, 7]);
      const b = -2 * a * h;
      const c = a * h * h + k;
      const extremumWord = a > 0 ? 'کمینه (مینیمم)' : 'بیشینه (ماکزیمم)';
      return {
        id: `dyn-1-2-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی (رأس و ماکزیمم/مینیمم سهمی)',
        prompt: `مقدار ${extremumWord} تابع درجه دوم $f(x) = ${a === 1 ? '' : a === -1 ? '-' : a}x^2 ${fmtSigned(b)}x ${fmtSigned(c)}$ چقدر است؟`,
        numericAnswer: k,
        tolerance: 0.01,
        hint: 'ابتدا طول رأس $x_V = -\\frac{b}{2a}$ را بیابید و سپس در $f(x)$ جایگذاری کنید.',
        solutionSteps: [
          {
            text: 'یافتن طول رأس سهمی:',
            tex: `x_V = -\\frac{${b}}{2(${a})} = ${h}`,
          },
          {
            text: `محاسبه مقدار ${extremumWord} در رأس سهمی:`,
            tex: `y_V = f(${h}) = ${a}(${h})^2 ${fmtSigned(b)}(${h}) ${fmtSigned(c)} = ${k}`,
          },
        ],
      };
    }

    case '1-3': {
      // Radical equation sqrt(a*x + b) = x with one valid root r1 > 0 and one extraneous root r2 < 0
      const r1 = pick([3, 4, 5, 6]);
      const r2 = -pick([1, 2, 3]);
      // x^2 - (r1+r2)x + r1*r2 = 0 => x^2 = (r1+r2)x - r1*r2
      const coeff = r1 + r2;
      const cst = -r1 * r2;
      const { options, correctIndex } = makeMcqFromTex(`${r1}`, [
        `${r1 + r2}`,
        `${r2}`,
        `${r1 - r2}`,
      ]);
      return {
        id: `dyn-1-3-${stamp}`,
        type: 'mcq',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی (معادله رادیکالی و ریشه اضافی)',
        prompt: `مجموع ریشه‌های **قابل قبول** معادله رادیکالی $\\sqrt{${coeff}x + ${cst}} = x$ کدام است؟`,
        options,
        correctIndex,
        hint: 'دو طرف را به توان ۲ برسانید و فقط ریشه‌هایی را بپذیرید که شرط $x \\ge 0$ را دارند.',
        solutionSteps: [
          {
            text: 'شرط نامنفی بودن سمت راست $x \\ge 0$ است. با به توان ۲ رساندن داریم:',
            tex: `x^2 = ${coeff}x + ${cst} \\Rightarrow x^2 - ${coeff}x - ${cst} = 0 \\Rightarrow (x - ${r1})(x + ${Math.abs(r2)}) = 0`,
          },
          {
            text: `ریشه $x = ${r2}$ به دلیل منفی بودن غیرقابل قبول (اضافی) است؛ پس تنها جواب معتبر $x = ${r1}$ است.`,
          },
        ],
      };
    }

    case '2-2': {
      // Thales extension DE || BC: AD/AB = DE/BC
      const ad = pick([3, 4, 6, 8]);
      const db = pick([2, 4, 6]);
      const ab = ad + db;
      const mult = pick([2, 3, 4]);
      const bc = ab * mult;
      const de = ad * mult;
      return {
        id: `dyn-2-2-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی (تعمیم قضیه تالس)',
        prompt: `در مثلث $ABC$، پاره‌خط $DE$ موازی قاعده $BC$ است. اگر $AD = ${ad}$، $DB = ${db}$ و $BC = ${bc}$ باشد، طول $DE$ چقدر است؟`,
        numericAnswer: de,
        tolerance: 0.01,
        hint: 'از تعمیم تالس $\\frac{AD}{AB} = \\frac{DE}{BC}$ استفاده کنید (دقت کنید $AB = AD + DB$).',
        solutionSteps: [
          {
            text: 'محاسبه کل ضلع $AB$ و اعمال تعمیم تالس:',
            tex: `AB = ${ad} + ${db} = ${ab} \\Rightarrow \\frac{${ad}}{${ab}} = \\frac{DE}{${bc}} \\Rightarrow DE = ${de}`,
          },
        ],
      };
    }

    case '2-3': {
      // Similar triangles area ratio or right triangle altitude
      const mode = pick(['area', 'right']);
      if (mode === 'area') {
        const kNum = pick([2, 3, 4]);
        const kDen = pick([5, 7]);
        const sSmall = kNum * kNum * pick([2, 3]);
        const sBig = Number(((sSmall * kDen * kDen) / (kNum * kNum)).toFixed(2));
        return {
          id: `dyn-2-3-${stamp}`,
          type: 'numeric',
          difficulty: 'کنکوری',
          source: 'تمرین تصادفی (نسبت مساحت در تشابه)',
          prompt: `نسبت تشابه مثلث $ABC$ به مثلث $DEF$ برابر $\\frac{${kNum}}{${kDen}}$ است. اگر مساحت مثلث کوچک‌تر ($ABC$) برابر $${sSmall}$ باشد، مساحت مثلث بزرگ‌تر ($DEF$) چقدر است؟`,
          numericAnswer: sBig,
          tolerance: 0.01,
          hint: 'نسبت مساحت دو مثلث متشابه برابر مربع نسبت تشابه ($k^2$) است.',
          solutionSteps: [
            {
              text: 'نوشتن نسبت مساحت‌ها:',
              tex: `\\frac{S_1}{S_2} = \\left(\\frac{${kNum}}{${kDen}}\\right)^2 = \\frac{${kNum * kNum}}{${kDen * kDen}} \\Rightarrow S_2 = ${sSmall} \\times \\frac{${kDen * kDen}}{${kNum * kNum}} = ${sBig}`,
            },
          ],
        };
      } else {
        const [d, e, h] = pick([
          [2, 8, 4],
          [4, 9, 6],
          [3, 12, 6],
          [4, 16, 8],
          [9, 16, 12],
        ]);
        return {
          id: `dyn-2-3-${stamp}`,
          type: 'numeric',
          difficulty: 'تمرین کتاب',
          source: 'تمرین تصادفی (روابط مثلث قائم‌الزاویه)',
          prompt: `در مثلث قائم‌الزاویه، ارتفاع وارد بر وتر، وتر را به دو قطعه به طول‌های $d = ${d}$ و $e = ${e}$ تقسیم کرده است. طول این ارتفاع ($h$) چقدر است؟`,
          numericAnswer: h,
          tolerance: 0.01,
          hint: 'از رابطه $h^2 = d \\cdot e$ استفاده کنید.',
          solutionSteps: [
            {
              text: 'جایگذاری در فرمول ارتفاع وارد بر وتر:',
              tex: `h^2 = d \\cdot e = ${d} \\times ${e} = ${d * e} \\Rightarrow h = ${h}`,
            },
          ],
        };
      }
    }

    case '3-1': {
      // Floor + Abs evaluation
      const x1 = pick([-3.7, -2.4, -1.8, -0.3]);
      const x2 = pick([1.9, 2.6, 3.2, 4.8]);
      const c = pick([-2, -3, 2, 3]);
      const f1 = Math.floor(x1);
      const f2 = Math.floor(x2);
      const ans = f1 + f2 + Math.abs(c);
      return {
        id: `dyn-3-1-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی (جزء صحیح و قدر مطلق)',
        prompt: `حاصل عبارت $[${x1}] + [${x2}] + |${c}|$ چقدر است؟`,
        numericAnswer: ans,
        tolerance: 0.01,
        hint: 'برای عدد منفی غیرصحیح، جزء صحیح برابر اولین عدد صحیح سمت چپ آن است.',
        solutionSteps: [
          {
            text: 'محاسبه هر جمله:',
            tex: `[${x1}] = ${f1}, \\qquad [${x2}] = ${f2}, \\qquad |${c}| = ${Math.abs(c)}`,
          },
          {
            text: 'جمع نهایی:',
            tex: `${f1} + ${f2} + ${Math.abs(c)} = ${ans}`,
          },
        ],
      };
    }

    case '3-2': {
      // Inverse evaluation f^-1(y0) for linear or shifted quadratic
      const a = pick([2, 3, 4, 5]);
      const b = pick([-7, -5, -3, 2, 4, 6]);
      const x0 = pick([-2, 1, 2, 3, 4, 5]);
      const y0 = a * x0 + b;
      return {
        id: `dyn-3-2-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی (محاسبه مقدار تابع وارون)',
        prompt: `اگر ضابطه تابع یک‌به‌یک $f$ برابر $f(x) = ${a}x ${fmtSigned(b)}$ باشد، مقدار $f^{-1}(${y0})$ چقدر است؟`,
        numericAnswer: x0,
        tolerance: 0.01,
        hint: 'برای یافتن $f^{-1}(c)$ کافی است معادله $f(x) = c$ را حل کنید.',
        solutionSteps: [
          {
            text: 'حل معادله $f(x) = y_0$:',
            tex: `${a}x ${fmtSigned(b)} = ${y0} \\Rightarrow ${a}x = ${y0 - b} \\Rightarrow x = ${x0} \\Rightarrow f^{-1}(${y0}) = ${x0}`,
          },
        ],
      };
    }

    case '3-3': {
      // Domain of f/g with two square roots
      const a = pick([-4, -3, -2, -1, 0, 1]);
      const b = pick([3, 4, 5, 6, 7]);
      const { options, correctIndex } = makeMcqFromTex(`[${a}, ${b})`, [
        `[${a}, ${b}]`,
        `(${a}, ${b}]`,
        `(${a}, ${b})`,
      ]);
      return {
        id: `dyn-3-3-${stamp}`,
        type: 'mcq',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی (دامنه تقسیم دو تابع)',
        prompt: `اگر $f(x) = \\sqrt{x ${fmtSigned(-a)}}$ و $g(x) = \\sqrt{${b} - x}$ باشند، دامنه تابع $\\frac{f}{g}$ کدام بازه است؟`,
        options,
        correctIndex,
        hint: 'اشتراک دامنه‌ها را بگیرید و ریشه مخرج $g(x) = 0$ را حذف کنید.',
        solutionSteps: [
          {
            text: 'تعیین دامنه دو تابع و اشتراک آن‌ها:',
            tex: `D_f = [${a}, +\\infty), \\quad D_g = (-\\infty, ${b}] \\Rightarrow D_f \\cap D_g = [${a}, ${b}]`,
          },
          {
            text: `حذف ریشه مخرج $g(x) = 0 \\Rightarrow x = ${b}$:`,
            tex: `D_{f/g} = [${a}, ${b})`,
          },
        ],
      };
    }

    case '4-1': {
      // Arc length & sector area
      const R = pick([4, 6, 8, 10, 12]);
      const degOptions: [number, string, number][] = [
        [60, '\\frac{\\pi}{3}', 1 / 3],
        [90, '\\frac{\\pi}{2}', 1 / 2],
        [120, '\\frac{2\\pi}{3}', 2 / 3],
        [150, '\\frac{5\\pi}{6}', 5 / 6],
        [240, '\\frac{4\\pi}{3}', 4 / 3],
      ];
      const [deg, radTex, frac] = pick(degOptions);
      const areaCoeff = Number((0.5 * R * R * frac).toFixed(2));
      return {
        id: `dyn-4-1-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی (مساحت قطاع دایره)',
        prompt: `در دایره‌ای به شعاع $R = ${R}\\;\\text{cm}$، زاویه مرکزی یک قطاع برابر $${deg}^\\circ$ است. اگر مساحت این قطاع برابر $k\\pi\\;\\text{cm}^2$ باشد، مقدار $k$ چقدر است؟`,
        numericAnswer: areaCoeff,
        tolerance: 0.02,
        hint: 'ابتدا زاویه را به رادیان تبدیل کنید و در $S = \\frac{1}{2}R^2\\alpha$ بگذارید.',
        solutionSteps: [
          {
            text: 'تبدیل درجه به رادیان:',
            tex: `\\alpha = ${deg}^\\circ \\times \\frac{\\pi}{180^\\circ} = ${radTex}\\;\\text{rad}`,
          },
          {
            text: 'محاسبه مساحت قطاع:',
            tex: `S = \\frac{1}{2}(${R})^2 \\cdot ${radTex} = ${areaCoeff}\\pi \\Rightarrow k = ${areaCoeff}`,
          },
        ],
      };
    }

    case '4-2': {
      // Quadrant reduction of standard angle
      const items: { expr: string; ans: string; dists: string[]; step: string }[] = [
        {
          expr: '\\sin\\left(\\frac{5\\pi}{6}\\right) + \\cos\\left(\\frac{2\\pi}{3}\\right)',
          ans: '0',
          dists: ['1', '-1', '\\frac{1}{2}'],
          step: '\\frac{1}{2} + \\left(-\\frac{1}{2}\\right) = 0',
        },
        {
          expr: '\\sin\\left(\\frac{7\\pi}{6}\\right) + \\cos\\left(\\frac{4\\pi}{3}\\right)',
          ans: '-1',
          dists: ['1', '0', '-\\frac{1}{2}'],
          step: '-\\frac{1}{2} + \\left(-\\frac{1}{2}\\right) = -1',
        },
        {
          expr: '\\tan\\left(\\frac{3\\pi}{4}\\right) + \\cot\\left(\\frac{5\\pi}{4}\\right)',
          ans: '0',
          dists: ['2', '-2', '1'],
          step: '-1 + 1 = 0',
        },
        {
          expr: '\\cos(120^\\circ) - \\sin(210^\\circ)',
          ans: '0',
          dists: ['-1', '1', '\\frac{1}{2}'],
          step: '-\\frac{1}{2} - \\left(-\\frac{1}{2}\\right) = 0',
        },
        {
          expr: '\\sin(150^\\circ) + \\cos(300^\\circ) + \\tan(225^\\circ)',
          ans: '2',
          dists: ['1', '0', '-1'],
          step: '\\frac{1}{2} + \\frac{1}{2} + 1 = 2',
        },
      ];
      const item = pick(items);
      const { options, correctIndex } = makeMcqFromTex(item.ans, item.dists);
      return {
        id: `dyn-4-2-${stamp}`,
        type: 'mcq',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی (کاهش زوایای مثلثاتی)',
        prompt: `حاصل عبارت $${item.expr}$ کدام است؟`,
        options,
        correctIndex,
        hint: 'هر زاویه را با کمک $\\pi \\pm \\alpha$ یا $2\\pi - \\alpha$ به ربع اول منتقل کرده و علامت ربع را چک کنید.',
        solutionSteps: [
          {
            text: 'کاهش هر نسبت مثلثاتی به ربع اول و جمع مقادیر:',
            tex: `${item.expr} = ${item.step}`,
          },
        ],
      };
    }

    case '4-3': {
      // Max/min and period of y = a sin(bx) + c
      const a = pick([-4, -3, -2, 2, 3, 4, 5]);
      const b = pick([2, 3, 4]);
      const c = pick([-3, -2, -1, 1, 2, 3, 4]);
      const fn = pick(['\\sin', '\\cos']);
      const ymax = c + Math.abs(a);
      const ymin = c - Math.abs(a);
      return {
        id: `dyn-4-3-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی (بیشینه تابع مثلثاتی)',
        prompt: `بیشینه مقدار تابع $f(x) = ${a}${fn}(${b}x) ${fmtSigned(c)}$ چقدر است؟`,
        numericAnswer: ymax,
        tolerance: 0.01,
        hint: 'بیشینه برابر $c + |a|$ است (حتماً قدر مطلق $a$ را در نظر بگیرید!).',
        solutionSteps: [
          {
            text: 'محاسبه کمینه و بیشینه از $y_{\\min} = c - |a|$ و $y_{\\max} = c + |a|$:',
            tex: `y_{\\min} = ${c} - |${a}| = ${ymin}, \\qquad y_{\\max} = ${c} + |${a}| = ${ymax}`,
          },
        ],
      };
    }

    case '5-1': {
      // Exponential equation a^(2x + k) = a^m
      const base = pick([2, 3, 5]);
      const xAns = pick([-2, -1, 1, 2, 3]);
      const m = pick([1, 2, 3]);
      const p = pick([2, 3]);
      const rhsExp = p * xAns + m;
      // Ensure rhsExp >= 0 and small enough to display cleanly
      if (rhsExp >= 0 && rhsExp <= 5) {
        const rhsVal = Math.pow(base, rhsExp);
        return {
          id: `dyn-5-1-${stamp}`,
          type: 'numeric',
          difficulty: 'تمرین کتاب',
          source: 'تمرین تصادفی (معادله نمایی)',
          prompt: `ریشه معادله نمایی $${base}^{${p}x + ${m}} = ${rhsVal}$ کدام عدد است؟`,
          numericAnswer: xAns,
          tolerance: 0.01,
          hint: `سمت راست را به صورت توانی از $${base}$ بنویسید و توان‌ها را مساوی قرار دهید.`,
          solutionSteps: [
            {
              text: 'هم‌پایه کردن دو طرف معادله:',
              tex: `${base}^{${p}x + ${m}} = ${base}^{${rhsExp}} \\Rightarrow ${p}x + ${m} = ${rhsExp} \\Rightarrow x = ${xAns}`,
            },
          ],
        };
      }
      // Fallback simple clean exponential equation
      const val = Math.pow(2, xAns + 3);
      return {
        id: `dyn-5-1-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی (معادله نمایی)',
        prompt: `اگر $2^{x + 3} = ${val}$ باشد، مقدار $x$ چقدر است؟`,
        numericAnswer: xAns,
        tolerance: 0.01,
        hint: 'هر دو طرف را بر پایه $2$ بنویسید.',
        solutionSteps: [
          {
            text: 'برابر قرار دادن توان‌ها:',
            tex: `2^{x+3} = 2^{${xAns + 3}} \\Rightarrow x + 3 = ${xAns + 3} \\Rightarrow x = ${xAns}`,
          },
        ],
      };
    }

    case '5-2': {
      // Log equation log_a(px + q) = k
      const a = pick([2, 3, 5]);
      const k = pick([2, 3]);
      const rhs = Math.pow(a, k);
      const p = pick([2, 3]);
      const xAns = pick([2, 3, 4, 5]);
      const q = rhs - p * xAns;
      return {
        id: `dyn-5-2-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی (معادله لگاریتمی)',
        prompt: `جواب معادله لگاریتمی $\\log_{${a}}(${p}x ${fmtSigned(q)}) = ${k}$ چقدر است؟`,
        numericAnswer: xAns,
        tolerance: 0.01,
        hint: 'از تعریف لگاریتم $\\log_a u = k \\iff u = a^k$ استفاده کنید.',
        solutionSteps: [
          {
            text: 'تبدیل به فرم نمایی و حل معادله:',
            tex: `${p}x ${fmtSigned(q)} = ${a}^{${k}} = ${rhs} \\Rightarrow ${p}x = ${rhs - q} \\Rightarrow x = ${xAns}`,
          },
        ],
      };
    }

    case '5-3': {
      // Richter scale or bacteria growth
      const mode = pick(['richter', 'bacteria']);
      if (mode === 'richter') {
        const m1 = pick([4, 4.5, 5, 5.5]);
        const dm = pick([2, 4]);
        const m2 = m1 + dm;
        const exp = Math.round(1.5 * dm);
        const { options, correctIndex } = makeMcqFromTex(`10^{${exp}}`, [
          `10^{${dm}}`,
          `10^{${exp - 1}}`,
          `${dm * 1.5}`,
        ]);
        return {
          id: `dyn-5-3-${stamp}`,
          type: 'mcq',
          difficulty: 'کنکوری',
          source: 'تمرین تصادفی (مقیاس ریشتر)',
          prompt: `طبق فرمول $\\log E = 11.8 + 1.5 M$، انرژی آزادشده در زلزله $${m2}$ ریشتری چند برابر انرژی زلزله $${m1}$ ریشتری است؟`,
          options,
          correctIndex,
          hint: 'نسبت انرژی‌ها برابر $10^{1.5(M_2 - M_1)}$ است.',
          solutionSteps: [
            {
              text: 'تفاضل دو معادله ریشتر:',
              tex: `\\log\\left(\\frac{E_2}{E_1}\\right) = 1.5(${m2} - ${m1}) = ${exp} \\Rightarrow \\frac{E_2}{E_1} = 10^{${exp}}`,
            },
          ],
        };
      } else {
        const p0 = pick([50, 100, 200]);
        const nDoubles = pick([3, 4, 5]);
        const t = nDoubles * 2;
        const pFinal = p0 * Math.pow(2, nDoubles);
        return {
          id: `dyn-5-3-${stamp}`,
          type: 'numeric',
          difficulty: 'تمرین کتاب',
          source: 'تمرین تصادفی (رشد نمایی جمعیت)',
          prompt: `جمعیت نوعی باکتری با ضابطه $P(t) = ${p0} \\times 2^{t/2}$ (برحسب ساعت) افزایش می‌یابد. پس از چند ساعت جمعیت به $${pFinal}$ می‌رسد؟`,
          numericAnswer: t,
          tolerance: 0.01,
          unit: 'ساعت',
          hint: 'طرفین را بر جمعیت اولیه تقسیم کرده و به صورت توانی از $2$ بنویسید.',
          solutionSteps: [
            {
              text: 'حل معادله نمایی برای $t$:',
              tex: `2^{t/2} = \\frac{${pFinal}}{${p0}} = ${Math.pow(2, nDoubles)} = 2^{${nDoubles}} \\Rightarrow \\frac{t}{2} = ${nDoubles} \\Rightarrow t = ${t}\\;\\text{ساعت}`,
            },
          ],
        };
      }
    }

    case '6-1': {
      // Piecewise limit existence parameter k
      const a = pick([1, 2, 3]);
      const m = pick([2, 3, 4]);
      const b = pick([-3, -1, 2, 5]);
      const rhsVal = a * a + b;
      const k = rhsVal - m * a;
      return {
        id: `dyn-6-1-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی (شرط وجود حد در تابع دوضابطه‌ای)',
        prompt: `اگر تابع $f(x) = \\begin{cases} ${m}x + k & x < ${a} \\\\ x^2 ${fmtSigned(b)} & x > ${a} \\end{cases}$ در نقطه $x = ${a}$ دارای حد باشد، مقدار $k$ چقدر است؟`,
        numericAnswer: k,
        tolerance: 0.01,
        hint: 'حد چپ و حد راست را در $x = a$ محاسبه و برابر قرار دهید.',
        solutionSteps: [
          {
            text: 'برابری حد چپ و راست در نقطه مرزی:',
            tex: `${m}(${a}) + k = (${a})^2 ${fmtSigned(b)} = ${rhsVal} \\Rightarrow k = ${rhsVal} - ${m * a} = ${k}`,
          },
        ],
      };
    }

    case '6-2': {
      // 0/0 factoring limit: lim_{x->a} (x^2 + (b-a)x - a*b) / (x - a) = a + b
      const a = pick([1, 2, 3, 4]);
      const b = pick([2, 3, 5, 6, -1]);
      const mid = b - a;
      const cst = -a * b;
      const ans = a + b;
      const midStr = mid === 0 ? '' : mid === 1 ? '+ x' : mid === -1 ? '- x' : `${fmtSigned(mid)}x`;
      return {
        id: `dyn-6-2-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی (رفع ابهام ۰/۰ با تجزیه)',
        prompt: `حاصل حد $\\lim_{x \\to ${a}} \\frac{x^2 ${midStr} ${fmtSigned(cst)}}{x - ${a}}$ چقدر است؟`,
        numericAnswer: ans,
        tolerance: 0.01,
        hint: 'صورت را با عامل $(x - a)$ تجزیه کنید، سپس ساده کرده و $x = a$ را جایگذاری کنید.',
        solutionSteps: [
          {
            text: 'تجزیه صورت برای رفع ابهام $\\frac{0}{0}$:',
            tex: `\\lim_{x \\to ${a}} \\frac{(x - ${a})(x ${fmtSigned(b)})}{x - ${a}} = \\lim_{x \\to ${a}} (x ${fmtSigned(b)}) = ${a} ${fmtSigned(b)} = ${ans}`,
          },
        ],
      };
    }

    case '6-3': {
      // Continuity of removable discontinuity function
      const a = pick([1, 2, 3, 4]);
      const limVal = 2 * a;
      const m = pick([2, 3]);
      const c = pick([-2, -1, 1, 2]);
      const kVal = Number(((limVal - c) / m).toFixed(2));
      // Pick clean integer k
      const kInt = pick([1, 2, 3, 4, 5]);
      const offset = limVal - m * kInt;
      void kVal;
      return {
        id: `dyn-6-3-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی (پیوستگی در نقطه)',
        prompt: `تابع $f(x) = \\begin{cases} \\frac{x^2 - ${a * a}}{x - ${a}} & x \\neq ${a} \\\\ ${m}k ${fmtSigned(offset)} & x = ${a} \\end{cases}$ در نقطه $x = ${a}$ پیوسته است. مقدار $k$ چقدر است؟`,
        numericAnswer: kInt,
        tolerance: 0.01,
        hint: 'ابتدا حد تابع را در $x \\to a$ بیابید و سپس آن را مساوی $f(a)$ قرار دهید.',
        solutionSteps: [
          {
            text: 'محاسبه حد در نقطه $x = a$:',
            tex: `\\lim_{x \\to ${a}} \\frac{(x - ${a})(x + ${a})}{x - ${a}} = ${a} + ${a} = ${limVal}`,
          },
          {
            text: 'شرط پیوستگی ($f(a) = L$):',
            tex: `${m}k ${fmtSigned(offset)} = ${limVal} \\Rightarrow ${m}k = ${m * kInt} \\Rightarrow k = ${kInt}`,
          },
        ],
      };
    }

    case '7-1': {
      // Independent events union P(A U B) = 1 - (1-pA)(1-pB)
      const pA = pick([0.4, 0.5, 0.6, 0.7, 0.8]);
      const pB = pick([0.3, 0.5, 0.6, 0.75]);
      const ans = Number((1 - (1 - pA) * (1 - pB)).toFixed(4));
      return {
        id: `dyn-7-1-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی (پیشامدهای مستقل)',
        prompt: `دو پیشامد $A$ و $B$ از یکدیگر مستقل‌اند و $P(A) = ${pA}$ و $P(B) = ${pB}$ است. احتمال وقوع حداقل یکی از آن‌ها ($P(A \\cup B)$) چقدر است؟`,
        numericAnswer: ans,
        tolerance: 0.01,
        hint: 'برای پیشامدهای مستقل: $P(A \\cup B) = 1 - P(A\')P(B\') = P(A) + P(B) - P(A)P(B)$.',
        solutionSteps: [
          {
            text: 'محاسبه با رابطه استقلال:',
            tex: `P(A \\cup B) = ${pA} + ${pB} - (${pA})(${pB}) = ${Number((pA + pB).toFixed(2))} - ${Number((pA * pB).toFixed(4))} = ${ans}`,
          },
        ],
      };
    }

    case '7-2': {
      // Linear transformation of variance/SD or direct variance of symmetric 5-number set
      const step = pick([1, 2, 3, 4]);
      const mean = pick([5, 8, 10, 12, 15]);
      const data = [mean - 2 * step, mean - step, mean, mean + step, mean + 2 * step];
      const variance = 2 * step * step; // (4+1+0+1+4)*step^2 / 5 = 2*step^2
      return {
        id: `dyn-7-2-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی (محاسبه واریانس)',
        prompt: `واریانس پنج داده آماری $${data.join(',\\; ')}$ چقدر است؟`,
        numericAnswer: variance,
        tolerance: 0.01,
        hint: 'ابتدا میانگین ($\\bar{x}$) را بیابید، سپس میانگین مجذور اختلاف‌ها از میانگین را محاسبه کنید.',
        solutionSteps: [
          {
            text: `میانگین داده‌های متقارن برابر داده وسط یعنی $\\bar{x} = ${mean}$ است.`,
          },
          {
            text: 'محاسبه واریانس:',
            tex: `\\sigma^2 = \\frac{(-${2 * step})^2 + (-${step})^2 + 0^2 + (${step})^2 + (${2 * step})^2}{5} = \\frac{${10 * step * step}}{5} = ${variance}`,
          },
        ],
      };
    }

    default:
      return null;
  }
}
