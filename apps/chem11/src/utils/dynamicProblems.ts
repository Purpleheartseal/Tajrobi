import { PracticeQuestion } from '../types/chemistry';

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

function makeMcqOptions(correct: number, unit: string, multipliers: number[] = [0.5, 2, 1.5]) {
  const vals = [correct];
  for (const m of multipliers) {
    const v = Number((correct * m).toPrecision(3));
    if (!vals.some((x) => Math.abs(x - v) < 1e-9)) vals.push(v);
  }
  while (vals.length < 4) {
    vals.push(Number((correct * (vals.length + 1.25)).toPrecision(3)));
  }
  const shuffled = vals
    .map((v, i) => ({ v, isCorrect: i === 0, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort);
  const correctIndex = shuffled.findIndex((x) => x.isCorrect);
  return {
    options: shuffled.map((x) => ({
      label: '',
      tex: unit ? `${x.v}\\;\\text{${unit}}` : `${x.v}`,
    })),
    correctIndex,
  };
}

export function generateDynamicProblem(subsectionId: string): PracticeQuestion | null {
  const stamp = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;

  switch (subsectionId) {
    case '1-1': {
      const items = [
        { sym: 'Li', name: 'لیتیم', r: 152 },
        { sym: 'Na', name: 'سدیم', r: 186 },
        { sym: 'K', name: 'پتاسیم', r: 231 },
        { sym: 'Mg', name: 'منیزیم', r: 160 },
        { sym: 'Ca', name: 'کلسیم', r: 197 },
        { sym: 'Cl', name: 'کلر', r: 99 },
        { sym: 'Br', name: 'برم', r: 114 },
        { sym: 'F', name: 'فلوئور', r: 71 },
      ];
      const el = pick(items);
      const d = el.r * 2;
      return {
        id: `dyn-1-1-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی شعاع اتمی و طول پیوند',
        prompt: `اگر فاصله میان هسته‌های دو اتم مجاور عنصر ${el.name} ($\\text{${el.sym}}$) برابر $${d}\\;\\text{pm}$ باشد، شعاع اتمی این عنصر چند پیکومتر است؟`,
        numericAnswer: el.r,
        tolerance: 0.01,
        unit: 'pm',
        hint: 'شعاع اتمی برابر نصف فاصله میان هسته‌های دو اتم یکسان مجاور است.',
        solutionSteps: [
          { text: 'محاسبه شعاع اتمی:', tex: `r(\\text{${el.sym}}) = \\frac{${d}}{2} = ${el.r}\\;\\text{pm}` },
        ],
      };
    }

    case '1-2': {
      const ions = [
        { sym: 'V', z: 23, q: 2, d: 3, n3: 11 },
        { sym: 'V', z: 23, q: 3, d: 2, n3: 10 },
        { sym: 'Cr', z: 24, q: 2, d: 4, n3: 12 },
        { sym: 'Cr', z: 24, q: 3, d: 3, n3: 11 },
        { sym: 'Mn', z: 25, q: 2, d: 5, n3: 13 },
        { sym: 'Fe', z: 26, q: 2, d: 6, n3: 14 },
        { sym: 'Fe', z: 26, q: 3, d: 5, n3: 13 },
        { sym: 'Co', z: 27, q: 2, d: 7, n3: 15 },
        { sym: 'Ni', z: 28, q: 2, d: 8, n3: 16 },
        { sym: 'Cu', z: 29, q: 2, d: 9, n3: 17 },
        { sym: 'Zn', z: 30, q: 2, d: 10, n3: 18 },
      ];
      const ion = pick(ions);
      const askN3 = Math.random() > 0.5;
      return {
        id: `dyn-1-2-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی آرایش الکترونی کاتیون‌های دسته d',
        prompt: askN3
          ? `در آرایش الکترونی کاتیون $_{${ion.z}}\\text{${ion.sym}}^{${ion.q}+}$، مجموع شمار الکترون‌های لایه سوم ($n = 3$) چند عدد است؟`
          : `در آرایش الکترونی کاتیون $_{${ion.z}}\\text{${ion.sym}}^{${ion.q}+}$، شمار الکترون‌های زیرلایه $3d$ ($l = 2$) چند عدد است؟`,
        numericAnswer: askN3 ? ion.n3 : ion.d,
        tolerance: 0.01,
        unit: 'الکترون',
        hint: 'ابتدا الکترون‌های $4s$ جدا می‌شوند و سپس در صورت نیاز از $3d$. لایه سوم برابر $3s^2 + 3p^6 + 3d^x = 8 + x$ است.',
        solutionSteps: [
          { text: 'آرایش الکترونی فشرده کاتیون:', tex: `_{${ion.z}}\\text{${ion.sym}}^{${ion.q}+}: [_{18}\\text{Ar}]\\,3d^{${ion.d}}` },
          { text: askN3 ? 'جمع الکترون‌های لایه $n=3$:' : 'شمار الکترون‌های زیرلایه $3d$:', tex: askN3 ? `2 + 6 + ${ion.d} = ${ion.n3}` : `N(3d) = ${ion.d}` },
        ],
      };
    }

    case '1-3': {
      const mOre = pick([40, 80, 120, 160, 200, 320, 400]);
      const mFe = Number(((mOre / 160) * 2 * 56).toPrecision(4));
      return {
        id: `dyn-1-3-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی استخراج آهن در کوره بلند',
        prompt: `مطابق واکنش $2\\text{Fe}_2\\text{O}_3(s) + 3\\text{C}(s) \\rightarrow 4\\text{Fe}(s) + 3\\text{CO}_2(g)$، از واکنش کامل $${mOre}\\;\\text{g}$ هماتیت خالص ($\\text{Fe}_2\\text{O}_3$) با مقدار کافی کربن، چند گرم آهن خالص تولید می‌شود؟ ($\\text{Fe}=56,\\; \\text{O}=16\\;\\text{g/mol}$)`,
        numericAnswer: mFe,
        tolerance: 0.02,
        unit: 'g',
        hint: 'جرم مولی $\\text{Fe}_2\\text{O}_3$ برابر $160\\;\\text{g/mol}$ و نسبت مولی $\\text{Fe}$ به هماتیت ۲ به ۱ است ($70\\%$ جرم هماتیت).',
        solutionSteps: [
          { text: 'محاسبه مول هماتیت و آهن:', tex: `n(\\text{Fe}_2\\text{O}_3) = \\frac{${mOre}}{160} = ${(mOre / 160).toFixed(2)}\\;\\text{mol} \\Rightarrow n(\\text{Fe}) = ${(mOre / 80).toFixed(2)}\\;\\text{mol}` },
          { text: 'جرم آهن تولیدی:', tex: `m(\\text{Fe}) = ${(mOre / 80).toFixed(2)} \\times 56 = ${mFe}\\;\\text{g}` },
        ],
      };
    }

    case '1-4': {
      const mSample = pick([100, 160, 200, 250, 400, 500]);
      const purity = pick([50, 60, 75, 80, 90]);
      const yieldPct = pick([50, 60, 75, 80, 90]);
      const mActual = Number((((mSample * (purity / 100)) / 160) * 2 * 56 * (yieldPct / 100)).toPrecision(4));
      return {
        id: `dyn-1-4-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی ترکیبی درصد خلوص و بازده درصدی',
        prompt: `در واکنش $\\text{Fe}_2\\text{O}_3(s) + 3\\text{CO}(g) \\rightarrow 2\\text{Fe}(s) + 3\\text{CO}_2(g)$، از مصرف $${mSample}\\;\\text{g}$ سنگ معدن هماتیت با خلوص $${purity}\\%$ و با بازده درصدی $${yieldPct}\\%$، چند گرم فلز آهن در عمل به دست می‌آید؟ ($\\text{Fe}=56,\\; \\text{O}=16\\;\\text{g/mol}$)`,
        numericAnswer: mActual,
        tolerance: 0.02,
        unit: 'g',
        hint: 'ابتدا جرم خالص هماتیت را حساب کنید، مقدار نظری آهن ($\\times 0.7$) را بیابید و سپس در کسر بازده ضرب کنید.',
        solutionSteps: [
          { text: 'جرم خالص هماتیت:', tex: `m_{\\text{pure}} = ${mSample} \\times ${(purity / 100).toFixed(2)} = ${(mSample * purity / 100).toFixed(1)}\\;\\text{g}` },
          { text: 'جرم عملی آهن با اعمال بازده:', tex: `m_{\\text{actual}}(\\text{Fe}) = \\frac{${(mSample * purity / 100).toFixed(1)}}{160} \\times 112 \\times ${(yieldPct / 100).toFixed(2)} = ${mActual}\\;\\text{g}` },
        ],
      };
    }

    case '1-5': {
      const n = pick([4, 5, 6, 7, 8, 9, 10]);
      const names = ['', '', '', '', 'بوتان', 'پنتان', 'هگزان', 'هپتان', 'اوکتان', 'نونان', 'دکان'];
      const askMass = Math.random() > 0.5;
      const ans = askMass ? 14 * n + 2 : 3 * n + 1;
      return {
        id: `dyn-1-5-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی آلکان‌ها ($\\text{C}_n\\text{H}_{2n+2}$)',
        prompt: askMass
          ? `جرم مولی آلکان راست‌زنجیر **${names[n]}** ($\\text{C}_{${n}}\\text{H}_{${2 * n + 2}}$) چند گرم بر مول است؟ ($\\text{C}=12,\\; \\text{H}=1$)`
          : `در یک مولکول از آلکان **${names[n]}** ($\\text{C}_{${n}}\\text{H}_{${2 * n + 2}}$)، مجموع شمار پیوندهای اشتراکی یگانه ($\\text{C}-\\text{C}$ و $\\text{C}-\\text{H}$) چند عدد است؟`,
        numericAnswer: ans,
        tolerance: 0.01,
        unit: askMass ? 'g/mol' : 'پیوند',
        hint: askMass ? 'از رابطه $M = 14n + 2$ استفاده کنید.' : 'از رابطه $N_{\\text{پیوند}} = 3n + 1$ استفاده کنید.',
        solutionSteps: [
          {
            text: askMass ? 'محاسبه جرم مولی آلکان:' : 'محاسبه مجموع پیوندهای اشتراکی:',
            tex: askMass ? `M = 14(${n}) + 2 = ${ans}\\;\\text{g/mol}` : `N = 3(${n}) + 1 = ${ans}`,
          },
        ],
      };
    }

    case '1-6': {
      const isAlkyne = Math.random() > 0.5;
      const n = pick([2, 3, 4, 5]);
      const M = isAlkyne ? 14 * n - 2 : 14 * n;
      const molesHc = pick([0.25, 0.5, 1, 1.5, 2]);
      const mHc = molesHc * M;
      const coefBr = isAlkyne ? 2 : 1;
      const mBr2 = Number((molesHc * coefBr * 160).toPrecision(4));
      const formTex = isAlkyne ? `\\text{C}_{${n}}\\text{H}_{${2 * n - 2}}` : `\\text{C}_{${n}}\\text{H}_{${2 * n}}`;
      return {
        id: `dyn-1-6-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: `تمرین تصادفی واکنش افزایشی ${isAlkyne ? 'آلکین' : 'آلکن'} با برم`,
        prompt: `برای سیرشدن کامل $${mHc}\\;\\text{g}$ از یک ${isAlkyne ? 'آلکین' : 'آلکن'} با فرمول $${formTex}$ در واکنش افزایشی با محلول برم ($\\text{Br}_2$)، چند گرم برم مصرف می‌شود؟ ($\\text{C}=12,\\; \\text{H}=1,\\; \\text{Br}=80\\;\\text{g/mol}$)`,
        numericAnswer: mBr2,
        tolerance: 0.02,
        unit: 'g',
        hint: `هر مول ${isAlkyne ? 'آلکین با ۲ مول' : 'آلکن با ۱ مول'} $\\text{Br}_2$ ($160\\;\\text{g/mol}$) واکنش می‌دهد.`,
        solutionSteps: [
          { text: 'محاسبه جرم مولی و مول هیدروکربن:', tex: `M = ${M}\\;\\text{g/mol} \\Rightarrow n = \\frac{${mHc}}{${M}} = ${molesHc}\\;\\text{mol}` },
          { text: 'محاسبه جرم برم مصرفی:', tex: `m(\\text{Br}_2) = ${molesHc} \\times ${coefBr} \\times 160 = ${mBr2}\\;\\text{g}` },
        ],
      };
    }

    case '1-7': {
      const m = pick([
        { name: 'سیکلوپنتان', c: 5, h: 10 },
        { name: 'سیکلوهگزان', c: 6, h: 12 },
        { name: 'بنزن', c: 6, h: 6 },
        { name: 'نفتالن', c: 10, h: 8 },
      ]);
      const pairs = (4 * m.c + m.h) / 2;
      const { options, correctIndex } = makeMcqOptions(pairs, 'جفت', [0.75, 1.25, 1.5]);
      return {
        id: `dyn-1-7-${stamp}`,
        type: 'mcq',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی شمار جفت‌الکترون پیوندی در هیدروکربن‌های حلقوی',
        prompt: `در یک مولکول **${m.name}** ($\\text{C}_{${m.c}}\\text{H}_{${m.h}}$)، شمار کل جفت‌الکترون‌های پیوندی برابر کدام گزینه است؟`,
        options,
        correctIndex,
        hint: 'برای هر هیدروکربن $\\text{C}_x\\text{H}_y$، تعداد جفت‌الکترون‌های پیوندی برابر $\\frac{4x+y}{2}$ است.',
        solutionSteps: [
          { text: 'محاسبه با فرمول کلی:', tex: `N = \\frac{4(${m.c}) + ${m.h}}{2} = ${pairs}` },
        ],
      };
    }

    case '2-1': {
      const subs = [
        { name: 'آب خالص', c: 4.18 },
        { name: 'اتانول', c: 2.43 },
        { name: 'روغن زیتون', c: 1.97 },
        { name: 'آلومینیم', c: 0.9 },
      ];
      const s = pick(subs);
      const m = pick([100, 200, 250, 500]);
      const t1 = pick([15, 20, 25]);
      const dt = pick([20, 30, 40, 50]);
      const t2 = t1 + dt;
      const QkJ = Number(((m * s.c * dt) / 1000).toPrecision(4));
      return {
        id: `dyn-2-1-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی گرماسنجی ($Q = mc\\Delta\\theta$)',
        prompt: `برای افزایش دمای $${m}\\;\\text{g}$ ${s.name} با گرمای ویژه $${s.c}\\;\\text{J}\\cdot\\text{g}^{-1}\\cdot^{\\circ}\\text{C}^{-1}$ از دمای $${t1}^{\\circ}\\text{C}$ به $${t2}^{\\circ}\\text{C}$، چند **کیلوژول** گرما لازم است؟`,
        numericAnswer: QkJ,
        tolerance: 0.03,
        unit: 'kJ',
        hint: 'از رابطه $Q = mc\\Delta\\theta$ بر حسب ژول حساب کرده و برای تبدیل به کیلوژول بر $1000$ تقسیم کنید.',
        solutionSteps: [
          { text: 'محاسبه گرما بر حسب ژول و کیلوژول:', tex: `Q = ${m} \\times ${s.c} \\times (${t2} - ${t1}) = ${(m * s.c * dt).toFixed(0)}\\;\\text{J} = ${QkJ}\\;\\text{kJ}` },
        ],
      };
    }

    case '2-2': {
      const mGraphite = pick([3, 6, 7.2, 9, 12, 18, 24]);
      const Q = Number(((mGraphite / 12) * 393.5).toPrecision(4));
      return {
        id: `dyn-2-2-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی استوکیومتری گرمایی (سوختن گرافیت)',
        prompt: `با توجه به معادله $\\text{C}(s,\\text{گرافیت}) + \\text{O}_2(g) \\rightarrow \\text{CO}_2(g) + 393.5\\;\\text{kJ}$، از سوختن کامل $${mGraphite}\\;\\text{g}$ گرافیت خالص چند کیلوژول گرما آزاد می‌شود؟ ($\\text{C}=12\\;\\text{g/mol}$)`,
        numericAnswer: Q,
        tolerance: 0.02,
        unit: 'kJ',
        hint: 'جرم گرافیت را بر $12$ تقسیم کنید تا مول به دست آید، سپس در $393.5$ ضرب کنید.',
        solutionSteps: [
          { text: 'محاسبه مول و گرمای آزادشده:', tex: `n = \\frac{${mGraphite}}{12} = ${(mGraphite / 12).toFixed(2)}\\;\\text{mol} \\Rightarrow Q = ${(mGraphite / 12).toFixed(2)} \\times 393.5 = ${Q}\\;\\text{kJ}` },
        ],
      };
    }

    case '2-3': {
      const cases = [
        {
          eq: '\\text{H}_2(g) + \\text{Br}_2(g) \\rightarrow 2\\text{HBr}(g)',
          info: '$\\text{H}-\\text{H}=436$، $\\text{Br}-\\text{Br}=193$ و $\\text{H}-\\text{Br}=366\\;\\text{kJ/mol}$',
          broken: 436 + 193,
          formed: 2 * 366,
          step1: '436 + 193 = 629',
          step2: '2(366) = 732',
        },
        {
          eq: '\\text{H}_2(g) + \\text{F}_2(g) \\rightarrow 2\\text{HF}(g)',
          info: '$\\text{H}-\\text{H}=436$، $\\text{F}-\\text{F}=158$ و $\\text{H}-\\text{F}=567\\;\\text{kJ/mol}$',
          broken: 436 + 158,
          formed: 2 * 567,
          step1: '436 + 158 = 594',
          step2: '2(567) = 1134',
        },
        {
          eq: '\\text{N}_2(g) + 3\\text{H}_2(g) \\rightarrow 2\\text{NH}_3(g)',
          info: '$\\text{N}\\equiv\\text{N}=945$، $\\text{H}-\\text{H}=436$ و $\\text{N}-\\text{H}=391\\;\\text{kJ/mol}$',
          broken: 945 + 3 * 436,
          formed: 6 * 391,
          step1: '945 + 3(436) = 2253',
          step2: '6(391) = 2346',
        },
      ];
      const c = pick(cases);
      const ans = c.broken - c.formed;
      return {
        id: `dyn-2-3-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی محاسبه آنتالپی از آنتالپی پیوند',
        prompt: `با استفاده از آنتالپی پیوندهای ${c.info}، تغییر آنتالپی واکنش گازی $${c.eq}$ را بر حسب $\\text{kJ}$ حساب کنید (علامت منفی را وارد کنید).`,
        numericAnswer: ans,
        tolerance: 0.02,
        unit: 'kJ',
        hint: 'از رابطه $\\Delta H = \\sum E_{\\text{شکسته}} - \\sum E_{\\text{تشکیل‌شده}}$ استفاده کنید.',
        solutionSteps: [
          { text: 'مجموع انرژی پیوندهای شکسته و تشکیل‌شده:', tex: `\\sum E_{\\text{شکسته}} = ${c.step1}\\;\\text{kJ}, \\qquad \\sum E_{\\text{تشکیل}} = ${c.step2}\\;\\text{kJ}` },
          { text: 'تغییر آنتالپی واکنش:', tex: `\\Delta H = ${c.broken} - ${c.formed} = ${ans}\\;\\text{kJ}` },
        ],
      };
    }

    case '2-4': {
      const dh1 = -pick([280, 300, 390, 420]);
      const dh2 = -pick([180, 220, 260, 286]);
      const k1 = pick([1, 2]);
      const k2 = pick([1, 2]);
      const ans = k1 * dh1 - k2 * dh2;
      return {
        id: `dyn-2-4-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی قانون هس (ترکیب دو معادله)',
        prompt: `با توجه به دو واکنش گرماشیمیایی زیر:\n۱) $A + B \\rightarrow C \\qquad \\Delta H_1 = ${dh1}\\;\\text{kJ}$\n۲) $D + B \\rightarrow C \\qquad \\Delta H_2 = ${dh2}\\;\\text{kJ}$\nآنتالپی واکنش $${k1 === 1 ? '' : k1}A ${k2 === 1 ? '' : `+ ${k2 - 1}C`} \\rightarrow ${k2 === 1 ? '' : k2}D ${k1 === k2 ? '' : `+ ${k1 - k2}C`}$ (حاصل از $${k1} \\times$ معادله ۱ منهای $${k2} \\times$ معادله ۲) چند کیلوژول است؟`,
        numericAnswer: ans,
        tolerance: 0.02,
        unit: 'kJ',
        hint: 'معادله ۱ را در ضریب خود ضرب کرده و معادله ۲ را معکوس و در ضریب خود ضرب کنید و جمع بزنید.',
        solutionSteps: [
          { text: 'اعمال قانون هس:', tex: `\\Delta H = (${k1})(${dh1}) - (${k2})(${dh2}) = ${k1 * dh1} + ${-k2 * dh2} = ${ans}\\;\\text{kJ}` },
        ],
      };
    }

    case '2-6': {
      const coefA = pick([1, 2, 3]);
      const coefB = pick([2, 3, 4]);
      const dnA = pick([0.12, 0.24, 0.36, 0.48]);
      const dt = pick([20, 30, 40, 60]);
      const rA = dnA / dt;
      const rB = Number(((rA / coefA) * coefB * 60).toPrecision(3));
      return {
        id: `dyn-2-6-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی سرعت متوسط و تبدیل یکا',
        prompt: `در واکنش موازنه‌شده $${coefA}A(g) \\rightarrow ${coefB}B(g)$، طی مدت $${dt}\\;\\text{s}$ مقدار $${dnA}\\;\\text{mol}$ از واکنش‌دهنده $A$ مصرف می‌شود. سرعت متوسط تولید فراورده $B$ بر حسب **مول بر دقیقه ($\\text{mol}\\cdot\\text{min}^{-1}$)** چقدر است؟`,
        numericAnswer: rB,
        tolerance: 0.03,
        unit: 'mol/min',
        hint: 'ابتدا سرعت مصرف $A$ را بر حسب $\\text{mol/s}$ بیابید، با نسبت ضرایب $\\frac{b}{a}$ به $B$ تبدیل کنید و برای تبدیل ثانیه به دقیقه در $60$ ضرب نمایید!',
        solutionSteps: [
          { text: 'سرعت متوسط مصرف $A$:', tex: `\\bar{R}(A) = \\frac{${dnA}}{${dt}} = ${rA.toFixed(4)}\\;\\text{mol}\\cdot\\text{s}^{-1}` },
          { text: 'سرعت تولید $B$ بر حسب $\\text{mol/min}$:', tex: `\\bar{R}(B) = \\frac{${coefB}}{${coefA}} \\times ${rA.toFixed(4)} \\times 60 = ${rB}\\;\\text{mol}\\cdot\\text{min}^{-1}` },
        ],
      };
    }

    case '3-1': {
      const monos = [
        { name: 'اتن (پلی‌اتن)', M: 28 },
        { name: 'پروپن (پلی‌پروپن)', M: 42 },
        { name: 'سیانواتن (پلی‌سیانواتن)', M: 53 },
        { name: 'تترافلوئورواتن (تفلون)', M: 100 },
        { name: 'استیرن (پلی‌استیرن)', M: 104 },
      ];
      const mono = pick(monos);
      const n = pick([500, 1000, 1500, 2000, 2500, 3000]);
      const Mpoly = n * mono.M;
      return {
        id: `dyn-3-1-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی جرم مولی پلیمرهای افزایشی',
        prompt: `اگر جرم مولی میانگین یک نمونه پلیمر حاصل از مونومر **${mono.name}** ($M_{\\text{مونومر}} = ${mono.M}\\;\\text{g/mol}$) برابر $${Mpoly.toLocaleString()}\\;\\text{g/mol}$ باشد، هر مولکول پلیمر به طور میانگین از اتصال چند واحد مونومر ($n$) ساخته شده است؟`,
        numericAnswer: n,
        tolerance: 0.01,
        unit: 'مونومر',
        hint: 'در بسپارش افزایشی هیچ مولکول کوچکی حذف نمی‌شود؛ پس $n = \\frac{M_{\\text{پلیمر}}}{M_{\\text{مونومر}}}$.',
        solutionSteps: [
          { text: 'محاسبه تعداد واحدهای تکرارشونده:', tex: `n = \\frac{${Mpoly}}{${mono.M}} = ${n}` },
        ],
      };
    }

    case '3-3': {
      const nAcid = pick([0.2, 0.5, 1.0, 1.5, 2.0]);
      const yieldPct = pick([50, 60, 75, 80, 100]);
      const mAcid = nAcid * 60;
      const mEster = Number((nAcid * 88 * (yieldPct / 100)).toPrecision(4));
      return {
        id: `dyn-3-3-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی سنتز استر (اتیل اتانوات)',
        prompt: `از واکنش $${mAcid}\\;\\text{g}$ اتانوئیک اسید ($\\text{CH}_3\\text{COOH},\\; M=60$) با مقدار کافی اتانول ($\\text{C}_2\\text{H}_5\\text{OH},\\; M=46$) با بازده درصدی $${yieldPct}\\%$، چند گرم اتیل اتانوات تولید می‌شود؟ ($\\text{H}_2\\text{O}=18$)`,
        numericAnswer: mEster,
        tolerance: 0.02,
        unit: 'g',
        hint: 'جرم مولی اتیل اتانوات برابر $60 + 46 - 18 = 88\\;\\text{g/mol}$ است.',
        solutionSteps: [
          { text: 'شمار مول اسید و جرم مولی استر:', tex: `n = \\frac{${mAcid}}{60} = ${nAcid}\\;\\text{mol}, \\qquad M_{\\text{استر}} = 60 + 46 - 18 = 88\\;\\text{g/mol}` },
          { text: 'جرم عملی استر:', tex: `m_{\\text{عملی}} = ${nAcid} \\times 88 \\times ${(yieldPct / 100).toFixed(2)} = ${mEster}\\;\\text{g}` },
        ],
      };
    }

    case '3-4': {
      const nUnits = pick([100, 150, 200, 250, 400, 500]);
      const mDiacid = pick([146, 166]); // adipic 146 or terephthalic 166
      const mDiamine = pick([108, 116]); // p-phenylenediamine 108 or hexamethylenediamine 116
      const unitM = mDiacid + mDiamine - 36;
      const totalM = nUnits * unitM;
      return {
        id: `dyn-3-4-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی جرم مولی پلی‌آمیدها',
        prompt: `پلی‌آمیدی از بسپارش یک دی‌اسید با جرم مولی $${mDiacid}\\;\\text{g/mol}$ و یک دی‌آمین با جرم مولی $${mDiamine}\\;\\text{g/mol}$ ساخته شده است. اگر جرم مولی میانگین این پلی‌آمید برابر $${totalM.toLocaleString()}\\;\\text{g/mol}$ باشد، هر زنجیر تقریباً چند واحد تکرارشونده ($n$) دارد؟ ($\\text{H}_2\\text{O}=18$)`,
        numericAnswer: nUnits,
        tolerance: 0.02,
        unit: 'واحد',
        hint: 'در هر واحد تکرارشونده پلی‌آمید دو مولکول آب ($36\\;\\text{g/mol}$) حذف می‌شود: $M_{\\text{واحد}} = M_{\\text{دی‌اسید}} + M_{\\text{دی‌آمین}} - 36$.',
        solutionSteps: [
          { text: 'جرم مولی هر واحد تکرارشونده:', tex: `M_{\\text{واحد}} = ${mDiacid} + ${mDiamine} - 36 = ${unitM}\\;\\text{g/mol}` },
          { text: 'تعداد واحدهای تکرارشونده ($n$):', tex: `n = \\frac{${totalM}}{${unitM}} = ${nUnits}` },
        ],
      };
    }

    default:
      return null;
  }
}
