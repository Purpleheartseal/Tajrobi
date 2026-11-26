import { PracticeQuestion } from '../types/math';

const randInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const uid = (sub: string) =>
  `dyn-${sub}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

const round2 = (x: number) => Math.round(x * 100) / 100;

const fact = (n: number): number => {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
};

const comb = (n: number, r: number): number =>
  Math.round(fact(n) / (fact(r) * fact(n - r)));

const perm = (n: number, r: number): number =>
  Math.round(fact(n) / fact(n - r));

export function generateDynamicProblem(subsectionId: string): PracticeQuestion | null {
  switch (subsectionId) {
    /* 1-2: Complement & Inclusion-Exclusion n(A U B) */
    case '1-2': {
      const nU = randInt(30, 60);
      const nInter = randInt(4, 12);
      const nA = nInter + randInt(5, 15);
      const nB = nInter + randInt(5, 15);
      const nUnion = nA + nB - nInter;
      if (nUnion > nU) {
        const safeU = nUnion + randInt(4, 12);
        const compUnion = safeU - nUnion;
        return {
          id: uid('1-2'),
          type: 'numeric',
          difficulty: 'کنکوری',
          source: 'مولّد تصادفی ریاضی ۱۰',
          prompt: `در مجموعه مرجع $U$ با $n(U) = ${safeU}$، دو زیرمجموعه $A$ و $B$ داریم به‌طوری‌که $n(A) = ${nA}$، $n(B) = ${nB}$ و $n(A \\cap B) = ${nInter}$. مقدار $n(A' \\cap B')$ چقدر است؟`,
          numericAnswer: compUnion,
          tolerance: 0.01,
          hint: 'از قانون دمورگان $A\' \\cap B\' = (A \\cup B)\'$ و فرمول $n(A \\cup B) = n(A) + n(B) - n(A \\cap B)$ استفاده کنید.',
          solutionSteps: [
            {
              text: 'محاسبه تعداد اعضای اجتماع دو مجموعه:',
              tex: `n(A \\cup B) = ${nA} + ${nB} - ${nInter} = ${nUnion}`,
            },
            {
              text: 'اعمال قانون دمورگان:',
              tex: `n(A' \\cap B') = n((A \\cup B)') = n(U) - n(A \\cup B) = ${safeU} - ${nUnion} = ${compUnion}`,
            },
          ],
        };
      }
      const compUnion = nU - nUnion;
      return {
        id: uid('1-2'),
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'مولّد تصادفی ریاضی ۱۰',
        prompt: `در مجموعه مرجع $U$ با $n(U) = ${nU}$، داریم $n(A) = ${nA}$، $n(B) = ${nB}$ و $n(A \\cap B) = ${nInter}$. مقدار $n(A' \\cap B')$ را بیابید.`,
        numericAnswer: compUnion,
        tolerance: 0.01,
        hint: 'طبق قانون دمورگان، $n(A\' \\cap B\') = n(U) - n(A \\cup B)$ است.',
        solutionSteps: [
          {
            text: 'محاسبه $n(A \\cup B)$:',
            tex: `n(A \\cup B) = ${nA} + ${nB} - ${nInter} = ${nUnion}`,
          },
          {
            text: 'محاسبه متمم اجتماع:',
            tex: `n(A' \\cap B') = ${nU} - ${nUnion} = ${compUnion}`,
          },
        ],
      };
    }

    /* 1-3: Pattern & General Term of Sequence */
    case '1-3': {
      const a = pick([1, 2, 3]);
      const b = randInt(-3, 5);
      const c = randInt(-4, 6);
      const n = randInt(4, 9);
      const val = a * n * n + b * n + c;
      const bStr = b === 0 ? '' : b > 0 ? `+ ${b}n` : `- ${Math.abs(b)}n`;
      const cStr = c === 0 ? '' : c > 0 ? `+ ${c}` : `- ${Math.abs(c)}`;
      const formula = `${a === 1 ? '' : a}n^2 ${bStr} ${cStr}`;
      return {
        id: uid('1-3'),
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'مولّد تصادفی ریاضی ۱۰',
        prompt: `اگر جمله عمومی دنباله‌ای به‌صورت $a_n = ${formula}$ باشد، جمله $${n}$ام ($a_{${n}}$) چقدر است؟`,
        numericAnswer: val,
        tolerance: 0.01,
        hint: `کافی است به‌جای $n$ عدد $${n}$ را در ضابطه قرار دهید.`,
        solutionSteps: [
          {
            text: `جایگذاری $n = ${n}$ در ضابطه:`,
            tex: `a_{${n}} = ${a}(${n})^2 ${b >= 0 ? '+' : '-'} ${Math.abs(b)}(${n}) ${c >= 0 ? '+' : '-'} ${Math.abs(c)} = ${val}`,
          },
        ],
      };
    }

    /* 1-4: Arithmetic & Geometric Sequences */
    case '1-4': {
      if (Math.random() < 0.5) {
        const a1 = randInt(-5, 10);
        const d = pick([-4, -3, -2, 2, 3, 4, 5]);
        const n = randInt(7, 15);
        const an = a1 + (n - 1) * d;
        const sn = (n * (a1 + an)) / 2;
        return {
          id: uid('1-4'),
          type: 'numeric',
          difficulty: 'کنکوری',
          source: 'مولّد تصادفی ریاضی ۱۰',
          prompt: `در یک دنباله حسابی با جمله اول $a_1 = ${a1}$ و قدر نسبت $d = ${d}$، مجموع $${n}$ جمله اول ($S_{${n}}$) چقدر است؟`,
          numericAnswer: sn,
          tolerance: 0.01,
          hint: 'از رابطه $a_n = a_1 + (n-1)d$ و سپس $S_n = \\frac{n}{2}(a_1 + a_n)$ استفاده کنید.',
          solutionSteps: [
            {
              text: `محاسبه جمله $${n}$ام:`,
              tex: `a_{${n}} = ${a1} + (${n - 1})(${d}) = ${an}`,
            },
            {
              text: `محاسبه مجموع $${n}$ جمله اول:`,
              tex: `S_{${n}} = \\frac{${n}}{2}(${a1} + ${an}) = ${sn}`,
            },
          ],
        };
      }
      const a1 = pick([2, 3, 4, 5]);
      const r = pick([2, 3]);
      const n = pick([4, 5, 6]);
      const an = a1 * Math.pow(r, n - 1);
      return {
        id: uid('1-4'),
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'مولّد تصادفی ریاضی ۱۰',
        prompt: `در یک دنباله هندسی با جمله اول $a_1 = ${a1}$ و قدر نسبت $r = ${r}$، جمله $${n}$ام ($a_{${n}}$) کدام عدد است؟`,
        numericAnswer: an,
        tolerance: 0.01,
        hint: 'جمله عمومی دنباله هندسی $a_n = a_1 \\cdot r^{n-1}$ است.',
        solutionSteps: [
          {
            text: 'جایگذاری در فرمول جمله عمومی دنباله هندسی:',
            tex: `a_{${n}} = ${a1} \\times ${r}^{${n - 1}} = ${a1} \\times ${Math.pow(r, n - 1)} = ${an}`,
          },
        ],
      };
    }

    /* 2-1: Right-Triangle Trig Ratios (Pythagorean triples) */
    case '2-1': {
      const triple = pick([
        { opp: 3, adj: 4, hyp: 5 },
        { opp: 5, adj: 12, hyp: 13 },
        { opp: 8, adj: 15, hyp: 17 },
        { opp: 6, adj: 8, hyp: 10 },
      ]);
      const ratio = round2(triple.opp / triple.adj);
      return {
        id: uid('2-1'),
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'مولّد تصادفی ریاضی ۱۰',
        prompt: `در یک مثلث قائم‌الزاویه، اگر برای زاویه حاده $\\alpha$ داشته باشیم $\\sin\\alpha = \\frac{${triple.opp}}{${triple.hyp}}$، مقدار $\\tan\\alpha$ چقدر است؟ (به‌صورت کسر یا اعشار وارد کنید)`,
        numericAnswer: ratio,
        tolerance: 0.02,
        hint: 'ضلع مجاور را با قضیه فیثاغورس بیابید و سپس $\\tan\\alpha = \\frac{\\text{مقابل}}{\\text{مجاور}}$ را محاسبه کنید.',
        solutionSteps: [
          {
            text: 'محاسبه ضلع مجاور با قضیه فیثاغورس:',
            tex: `\\text{مجاور} = \\sqrt{${triple.hyp}^2 - ${triple.opp}^2} = ${triple.adj}`,
          },
          {
            text: 'محاسبه تانژانت زاویه:',
            tex: `\\tan\\alpha = \\frac{${triple.opp}}{${triple.adj}} = ${ratio}`,
          },
        ],
      };
    }

    /* 2-2: Unit Circle Quadrant & Signs */
    case '2-2': {
      const cases = [
        { deg: 120, q: 'دوم', sin: '+', cos: '-', tan: '-' },
        { deg: 150, q: 'دوم', sin: '+', cos: '-', tan: '-' },
        { deg: 210, q: 'سوم', sin: '-', cos: '-', tan: '+' },
        { deg: 225, q: 'سوم', sin: '-', cos: '-', tan: '+' },
        { deg: 300, q: 'چهارم', sin: '-', cos: '+', tan: '-' },
        { deg: 315, q: 'چهارم', sin: '-', cos: '+', tan: '-' },
      ];
      const c = pick(cases);
      const ansIdx = c.q === 'دوم' ? 1 : c.q === 'سوم' ? 2 : 3;
      return {
        id: uid('2-2'),
        type: 'mcq',
        difficulty: 'تمرین کتاب',
        source: 'مولّد تصادفی ریاضی ۱۰',
        prompt: `زاویه $${c.deg}^\\circ$ در کدام ناحیه دایره مثلثاتی قرار دارد و علامت $\\cos ${c.deg}^\\circ$ و $\\tan ${c.deg}^\\circ$ به ترتیب چگونه است؟`,
        options: [
          { label: 'ناحیه اول؛ $(+, +)$' },
          { label: 'ناحیه دوم؛ $(-, -)$' },
          { label: 'ناحیه سوم؛ $(-, +)$' },
          { label: 'ناحیه چهارم؛ $(+, -)$' },
        ],
        correctIndex: ansIdx,
        hint: 'بازه نواحی: اول $(0^\\circ, 90^\\circ)$، دوم $(90^\\circ, 180^\\circ)$، سوم $(180^\\circ, 270^\\circ)$ و چهارم $(270^\\circ, 360^\\circ)$ است.',
        solutionSteps: [
          {
            text: `زاویه $${c.deg}^\\circ$ در **ناحیه ${c.q}** است که در آن علامت $\\sin$ برابر $(${c.sin})$، علامت $\\cos$ برابر $(${c.cos})$ و علامت $\\tan$ برابر $(${c.tan})$ می‌باشد.`,
          },
        ],
      };
    }

    /* 2-3: Trigonometric Identities */
    case '2-3': {
      const k = pick([2, 3, 4]);
      // sin x + cos x => find sin x * cos x, or tan x = k => find 1/cos^2 x = 1 + k^2
      const val = 1 + k * k;
      return {
        id: uid('2-3'),
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'مولّد تصادفی ریاضی ۱۰',
        prompt: `اگر $\\tan\\alpha = ${k}$ باشد، مقدار عبارت $\\frac{1}{\\cos^2\\alpha}$ کدام عدد است؟`,
        numericAnswer: val,
        tolerance: 0.01,
        hint: 'از اتحاد پرکاربرد $1 + \\tan^2\\alpha = \\frac{1}{\\cos^2\\alpha}$ استفاده کنید.',
        solutionSteps: [
          {
            text: 'اعمال اتحاد مثلثاتی:',
            tex: `\\frac{1}{\\cos^2\\alpha} = 1 + \\tan^2\\alpha = 1 + ${k}^2 = ${val}`,
          },
        ],
      };
    }

    /* 3-1: Integer Exponents & Simplification */
    case '3-1': {
      const base = pick([2, 3]);
      const p1 = randInt(2, 5);
      const p2 = randInt(2, 4);
      const p3 = randInt(1, p1 + p2 - 1);
      const ans = Math.pow(base, p1 + p2 - p3);
      return {
        id: uid('3-1'),
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'مولّد تصادفی ریاضی ۱۰',
        prompt: `حاصل عبارت $\\frac{${base}^{${p1}} \\times ${base}^{${p2}}}{${base}^{${p3}}}$ برابر کدام عدد است؟`,
        numericAnswer: ans,
        tolerance: 0.01,
        hint: 'در ضرب پایه‌های مساوی توان‌ها جمع و در تقسیم از هم کم می‌شوند.',
        solutionSteps: [
          {
            text: 'استفاده از قوانین توان:',
            tex: `${base}^{${p1} + ${p2} - ${p3}} = ${base}^{${p1 + p2 - p3}} = ${ans}`,
          },
        ],
      };
    }

    /* 3-2: nth Root (Even vs Odd index) */
    case '3-2': {
      const a = randInt(2, 6);
      const b = randInt(2, 5);
      const val = a + (-b);
      return {
        id: uid('3-2'),
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'مولّد تصادفی ریاضی ۱۰',
        prompt: `حاصل عبارت $\\sqrt[4]{(-${a})^4} + \\sqrt[3]{(-${b})^3}$ چقدر است؟`,
        numericAnswer: val,
        tolerance: 0.01,
        hint: 'برای فرجه زوج داریم $\\sqrt[2k]{x^{2k}} = |x|$ و برای فرجه فرد داریم $\\sqrt[2k+1]{x^{2k+1}} = x$.',
        solutionSteps: [
          {
            text: 'محاسبه هر رادیکال با توجه به زوج یا فرد بودن فرجه:',
            tex: `\\sqrt[4]{(-${a})^4} = |-${a}| = ${a}, \\quad \\sqrt[3]{(-${b})^3} = -${b}`,
          },
          {
            text: 'جمع دو مقدار:',
            tex: `${a} + (-${b}) = ${val}`,
          },
        ],
      };
    }

    /* 3-3: Rational Exponents */
    case '3-3': {
      const item = pick([
        { base: 8, num: 2, den: 3, root: 2, ans: 4 },
        { base: 16, num: 3, den: 4, root: 2, ans: 8 },
        { base: 27, num: 2, den: 3, root: 3, ans: 9 },
        { base: 32, num: 3, den: 5, root: 2, ans: 8 },
        { base: 64, num: 2, den: 3, root: 4, ans: 16 },
        { base: 81, num: 3, den: 4, root: 3, ans: 27 },
      ]);
      return {
        id: uid('3-3'),
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'مولّد تصادفی ریاضی ۱۰',
        prompt: `حاصل عبارت $${item.base}^{\\frac{${item.num}}{${item.den}}}$ برابر کدام عدد است؟`,
        numericAnswer: item.ans,
        tolerance: 0.01,
        hint: 'ابتدا ریشه $n$ام پایه را بگیرید ($\\sqrt[n]{a}$) و سپس به توان صورت کسر برسانید.',
        solutionSteps: [
          {
            text: 'تبدیل توان گویا به رادیکال:',
            tex: `${item.base}^{\\frac{${item.num}}{${item.den}}} = (\\sqrt[${item.den}]{${item.base}})^{${item.num}} = ${item.root}^{${item.num}} = ${item.ans}`,
          },
        ],
      };
    }

    /* 3-4: Algebraic Identities (Sum/Product -> Sum of Squares) */
    case '3-4': {
      const s = randInt(5, 11);
      const p = randInt(2, 10);
      const ans = s * s - 2 * p;
      return {
        id: uid('3-4'),
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'مولّد تصادفی ریاضی ۱۰',
        prompt: `اگر $a + b = ${s}$ و $ab = ${p}$ باشد، مقدار $a^2 + b^2$ چقدر است؟`,
        numericAnswer: ans,
        tolerance: 0.01,
        hint: 'از اتحاد مربع دوجمله‌ای $a^2 + b^2 = (a + b)^2 - 2ab$ استفاده کنید.',
        solutionSteps: [
          {
            text: 'اعمال اتحاد مربع مجموع:',
            tex: `a^2 + b^2 = (a + b)^2 - 2ab = ${s}^2 - 2(${p}) = ${s * s} - ${2 * p} = ${ans}`,
          },
        ],
      };
    }

    /* 4-1: Quadratic Equation (Delta / Sum & Product of Roots) */
    case '4-1': {
      const r1 = randInt(-4, 6);
      const r2 = randInt(-3, 7);
      const S = r1 + r2;
      const P = r1 * r2;
      const sumSq = r1 * r1 + r2 * r2;
      const sTerm = S === 0 ? '' : S > 0 ? `- ${S}x` : `+ ${Math.abs(S)}x`;
      const pTerm = P === 0 ? '' : P > 0 ? `+ ${P}` : `- ${Math.abs(P)}`;
      return {
        id: uid('4-1'),
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'مولّد تصادفی ریاضی ۱۰',
        prompt: `اگر $x_1$ و $x_2$ ریشه‌های معادله درجه دوم $x^2 ${sTerm} ${pTerm} = 0$ باشند، مقدار $x_1^2 + x_2^2$ چقدر است؟`,
        numericAnswer: sumSq,
        tolerance: 0.01,
        hint: 'از روابط مجموع و حاصل‌ضرب ریشه‌ها ($S = -\\frac{b}{a}, P = \\frac{c}{a}$) و اتحاد $x_1^2 + x_2^2 = S^2 - 2P$ استفاده کنید.',
        solutionSteps: [
          {
            text: 'یافتن مجموع و حاصل‌ضرب ریشه‌ها:',
            tex: `S = x_1 + x_2 = ${S}, \\quad P = x_1 x_2 = ${P}`,
          },
          {
            text: 'محاسبه مجموع مربعات ریشه‌ها:',
            tex: `x_1^2 + x_2^2 = S^2 - 2P = (${S})^2 - 2(${P}) = ${sumSq}`,
          },
        ],
      };
    }

    /* 4-2: Parabola Vertex */
    case '4-2': {
      const a = pick([-2, -1, 1, 2]);
      const h = randInt(-4, 5);
      const k = randInt(-6, 8);
      const b = -2 * a * h;
      const c = a * h * h + k;
      const aStr = a === 1 ? '' : a === -1 ? '-' : String(a);
      const bStr = b === 0 ? '' : b > 0 ? `+ ${b}x` : `- ${Math.abs(b)}x`;
      const cStr = c === 0 ? '' : c > 0 ? `+ ${c}` : `- ${Math.abs(c)}`;
      return {
        id: uid('4-2'),
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'مولّد تصادفی ریاضی ۱۰',
        prompt: `عرض رأس سهمی $y = ${aStr}x^2 ${bStr} ${cStr}$ (بیشترین یا کمترین مقدار سهمی) چقدر است؟`,
        numericAnswer: k,
        tolerance: 0.01,
        hint: 'ابتدا طول رأس را از $x_v = -\\frac{b}{2a}$ بیابید و سپس در معادله سهمی قرار دهید.',
        solutionSteps: [
          {
            text: 'محاسبه طول رأس سهمی:',
            tex: `x_v = -\\frac{${b}}{2(${a})} = ${h}`,
          },
          {
            text: 'جایگذاری در ضابطه برای یافتن عرض رأس:',
            tex: `y_v = ${a}(${h})^2 ${b >= 0 ? '+' : '-'} ${Math.abs(b)}(${h}) ${c >= 0 ? '+' : '-'} ${Math.abs(c)} = ${k}`,
          },
        ],
      };
    }

    /* 4-3: Sign Determination & Integer Solutions of Quadratic Inequality */
    case '4-3': {
      const r1 = randInt(-3, 2);
      const r2 = r1 + randInt(3, 6);
      const countInt = r2 - r1 - 1;
      const s = r1 + r2;
      const p = r1 * r2;
      const sTerm = s === 0 ? '' : s > 0 ? `- ${s}x` : `+ ${Math.abs(s)}x`;
      const pTerm = p === 0 ? '' : p > 0 ? `+ ${p}` : `- ${Math.abs(p)}`;
      return {
        id: uid('4-3'),
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'مولّد تصادفی ریاضی ۱۰',
        prompt: `نامعادله $x^2 ${sTerm} ${pTerm} < 0$ چند جواب **صحیح** دارد؟`,
        numericAnswer: countInt,
        tolerance: 0.01,
        hint: 'عبارت درجه دوم با ضریب $a > 0$ بین دو ریشه منفی (مخالف علامت $a$) است.',
        solutionSteps: [
          {
            text: 'تجزیه و یافتن ریشه‌های عبارت درجه دوم:',
            tex: `(x - ${r1})(x - ${r2}) < 0 \\Rightarrow ${r1} < x < ${r2}`,
          },
          {
            text: `شمارش اعداد صحیح داخل بازه باز $(${r1}, ${r2})$:`,
            tex: `\\text{تعداد} = (${r2} - ${r1}) - 1 = ${countInt}`,
          },
        ],
      };
    }

    /* 5-2: Domain of Square Root / Rational Function */
    case '5-2': {
      const a = pick([2, 3, 4]);
      const r = randInt(-4, 6);
      const b = -a * r;
      const bStr = b === 0 ? '' : b > 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
      return {
        id: uid('5-2'),
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'مولّد تصادفی ریاضی ۱۰',
        prompt: `دامنه تابع $f(x) = \\sqrt{${a}x ${bStr}}$ به‌صورت $[m, +\\infty)$ است. عدد $m$ چقدر است؟`,
        numericAnswer: r,
        tolerance: 0.01,
        hint: 'برای تعریف شدن رادیکال با فرجه زوج، عبارت زیر رادیکال باید نامنفی ($\\ge 0$) باشد.',
        solutionSteps: [
          {
            text: 'نوشتن شرط دامنه رادیکال با فرجه زوج:',
            tex: `${a}x ${bStr} \\ge 0 \\Rightarrow ${a}x \\ge ${-b} \\Rightarrow x \\ge ${r}`,
          },
          {
            text: 'نتیجه:',
            tex: `D_f = [${r}, +\\infty) \\Rightarrow m = ${r}`,
          },
        ],
      };
    }

    /* 5-3: Piecewise Function Evaluation */
    case '5-3': {
      const k = randInt(1, 3);
      const x1 = k + randInt(1, 3); // >= k -> 2x + 1
      const x2 = k - randInt(1, 3); // < k -> x^2 - 1
      const v1 = 2 * x1 + 1;
      const v2 = x2 * x2 - 1;
      const ans = v1 + v2;
      return {
        id: uid('5-3'),
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'مولّد تصادفی ریاضی ۱۰',
        prompt: `برای تابع چندضابطه‌ای زیر، مقدار $f(${x1}) + f(${x2})$ را محاسبه کنید:`,
        promptTex: `f(x) = \\begin{cases} 2x + 1 & x \\ge ${k} \\\\ x^2 - 1 & x < ${k} \\end{cases}`,
        numericAnswer: ans,
        tolerance: 0.01,
        hint: `بررسی کنید هر ورودی در کدام شرط ($x \\ge ${k}$ یا $x < ${k}$) صدق می‌کند.`,
        solutionSteps: [
          {
            text: `چون $${x1} \\ge ${k}$ است از ضابطه اول و چون $${x2} < ${k}$ است از ضابطه دوم استفاده می‌کنیم:`,
            tex: `f(${x1}) = 2(${x1}) + 1 = ${v1}, \\quad f(${x2}) = (${x2})^2 - 1 = ${v2}`,
          },
          {
            text: 'جمع دو مقدار:',
            tex: `f(${x1}) + f(${x2}) = ${v1} + ${v2} = ${ans}`,
          },
        ],
      };
    }

    /* 6-1: Counting Principle (Digits without repetition) */
    case '6-1': {
      const k = pick([5, 6, 7]);
      const digits = Array.from({ length: k }, (_, i) => i + 1).join(', ');
      const ans = k * (k - 1) * (k - 2);
      return {
        id: uid('6-1'),
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'مولّد تصادفی ریاضی ۱۰',
        prompt: `با ارقام مجموعه $\\{${digits}\\}$ چند عدد سه‌رقمی **بدون تکرار ارقام** می‌توان ساخت؟`,
        numericAnswer: ans,
        tolerance: 0.01,
        hint: 'از اصل ضرب استفاده کنید: برای جایگاه صدگان، دهگان و یکان به‌ترتیب چند انتخاب دارید؟',
        solutionSteps: [
          {
            text: 'اعمال اصل ضرب برای سه جایگاه بدون تکرار رقم:',
            tex: `${k} \\times ${k - 1} \\times ${k - 2} = ${ans}`,
          },
        ],
      };
    }

    /* 6-2: Permutations P(n, r) */
    case '6-2': {
      const n = randInt(5, 8);
      const r = randInt(2, 3);
      const ans = perm(n, r);
      return {
        id: uid('6-2'),
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'مولّد تصادفی ریاضی ۱۰',
        prompt: `از میان $${n}$ دونده، به چند طریق ممکن است مقام‌های اول تا $${r}$ام (با اهمیت ترتیب) تعیین شوند؟`,
        numericAnswer: ans,
        tolerance: 0.01,
        hint: 'چون ترتیب مقام‌ها مهم است، از تبدیل (جایگشت $r$تایی از $n$ شیء) یعنی $P(n,r) = \\frac{n!}{(n-r)!}$ استفاده کنید.',
        solutionSteps: [
          {
            text: 'محاسبه تبدیل:',
            tex: `P(${n}, ${r}) = \\frac{${n}!}{(${n - r})!} = ${ans}`,
          },
        ],
      };
    }

    /* 6-3: Combinations C(n, r) */
    case '6-3': {
      const n = randInt(6, 10);
      const r = randInt(2, 4);
      const ans = comb(n, r);
      return {
        id: uid('6-3'),
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'مولّد تصادفی ریاضی ۱۰',
        prompt: `از میان $${n}$ دانش‌آموز، به چند طریق می‌توان یک کمیته $${r}$ نفره (بدون اهمیت ترتیب) انتخاب کرد؟`,
        numericAnswer: ans,
        tolerance: 0.01,
        hint: 'چون ترتیب انتخاب مهم نیست، از فرمول ترکیب $\\binom{n}{r} = \\frac{n!}{r!(n-r)!}$ استفاده کنید.',
        solutionSteps: [
          {
            text: 'محاسبه ترکیب:',
            tex: `\\binom{${n}}{${r}} = \\frac{${n}!}{${r}!\\,(${n - r})!} = ${ans}`,
          },
        ],
      };
    }

    /* 7-1: Probability of Union / Marble Urn */
    case '7-1': {
      const red = randInt(3, 6);
      const blue = randInt(2, 6);
      const total = red + blue;
      const pRed = round2(red / total);
      return {
        id: uid('7-1'),
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'مولّد تصادفی ریاضی ۱۰',
        prompt: `در کیسه‌ای $${red}$ مهره قرمز و $${blue}$ مهره آبی وجود دارد. اگر یک مهره به‌تصادف برداریم، احتمال قرمز بودن آن چقدر است؟ (به‌صورت کسر یا اعشار وارد کنید)`,
        numericAnswer: pRed,
        tolerance: 0.02,
        hint: 'احتمال برابر نسبت تعداد حالات مطلوب به کل فضای نمونه است: $P(A) = \\frac{n(A)}{n(S)}$.',
        solutionSteps: [
          {
            text: 'محاسبه کل فضای نمونه و احتمال پیشامد:',
            tex: `n(S) = ${red} + ${blue} = ${total} \\Rightarrow P(A) = \\frac{${red}}{${total}} \\approx ${pRed}`,
          },
        ],
      };
    }

    default:
      return null;
  }
}
