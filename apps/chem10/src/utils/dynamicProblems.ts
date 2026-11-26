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
  const stamp = Date.now() + Math.floor(Math.random() * 10000);

  switch (subsectionId) {
    case '1-1': {
      const variant = pick(['einstein', 'subatomic']);
      if (variant === 'einstein') {
        const mg = pick([1, 2, 3, 4, 5, 8]); // milligrams
        // m = mg * 1e-6 kg; E = m * 9e16 = mg * 9e10 J = mg * 90 GJ
        const energyGJ = mg * 90;
        return {
          id: `dyn-1-1-${stamp}`,
          type: 'numeric',
          difficulty: 'کنکوری',
          source: 'تمرین تصادفی هم‌ارزی جرم و انرژی ($E = mc^2$)',
          prompt: `اگر در یک واکنش هسته‌ای، جرم $${mg}\\;\\text{mg}$ ماده به طور کامل به انرژی تبدیل شود، چند **گیگاژول** ($1\\;\\text{GJ} = 10^9\\;\\text{J}$) انرژی آزاد می‌شود؟ ($c = 3 \\times 10^8\\;\\text{m}\\cdot\\text{s}^{-1}$)`,
          numericAnswer: energyGJ,
          tolerance: 0.02,
          unit: 'GJ',
          hint: 'ابتدا میلی‌گرم را به کیلوگرم تبدیل کنید ($1\\;\\text{mg} = 10^{-6}\\;\\text{kg}$)، سپس در $c^2 = 9 \\times 10^{16}$ ضرب کرده و بر $10^9$ تقسیم کنید.',
          solutionSteps: [
            { text: 'تبدیل جرم به کیلوگرم:', tex: `m = ${mg}\\;\\text{mg} = ${mg} \\times 10^{-6}\\;\\text{kg}` },
            { text: 'محاسبه انرژی:', tex: `E = (${mg} \\times 10^{-6}) \\times (9 \\times 10^{16}) = ${mg * 9} \\times 10^{10}\\;\\text{J} = ${energyGJ}\\;\\text{GJ}` },
          ],
        };
      }
      const species = pick([
        { sym: '\\text{Mg}', Z: 12, A: 25, q: 2 },
        { sym: '\\text{Fe}', Z: 26, A: 56, q: 3 },
        { sym: '\\text{Al}', Z: 13, A: 27, q: 3 },
        { sym: '\\text{Cl}', Z: 17, A: 37, q: -1 },
        { sym: '\\text{S}', Z: 16, A: 34, q: -2 },
        { sym: '\\text{Ca}', Z: 20, A: 42, q: 2 },
      ]);
      const N = species.A - species.Z;
      const e = species.Z - species.q;
      const total = species.Z + N + e;
      const qStr = species.q > 0 ? `${species.q}+` : `${Math.abs(species.q)}-`;
      return {
        id: `dyn-1-1-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی شمارش ذره‌های زیراتمی در یون',
        prompt: `مجموع شمار پروتون‌ها، نوترون‌ها و الکترون‌ها ($p + n + e^-$) در یون $^{${species.A}}_{${species.Z}}${species.sym}^{${qStr}}$ چند عدد است؟`,
        numericAnswer: total,
        tolerance: 0.01,
        unit: 'ذره',
        hint: 'تعداد پروتون = $Z$، تعداد نوترون = $A - Z$ و تعداد الکترون = $Z - q$ (پس جمع کل = $A + e^-$).',
        solutionSteps: [
          { text: 'محاسبه ذره‌های زیراتمی:', tex: `p = ${species.Z}, \\quad n = ${species.A} - ${species.Z} = ${N}, \\quad e^- = ${species.Z} - (${species.q}) = ${e}` },
          { text: 'جمع کل:', tex: `p + n + e^- = ${species.Z} + ${N} + ${e} = ${total}` },
        ],
      };
    }

    case '1-2': {
      const m1 = pick([10, 20, 35, 63, 79]);
      const m2 = m1 + pick([1, 2]);
      const f1 = pick([20, 25, 30, 40, 60, 70, 75, 80]);
      const f2 = 100 - f1;
      const avg = Number(((m1 * f1 + m2 * f2) / 100).toFixed(2));
      const askAbundance = pick([true, false]);
      if (askAbundance) {
        return {
          id: `dyn-1-2-${stamp}`,
          type: 'numeric',
          difficulty: 'کنکوری',
          source: 'تمرین تصادفی درصد فراوانی ایزوتوپ‌ها',
          prompt: `عنصری فرضی دارای دو ایزوتوپ با جرم‌های اتمی $${m1}\\;\\text{amu}$ و $${m2}\\;\\text{amu}$ است. اگر جرم اتمی میانگین آن برابر $${avg}\\;\\text{amu}$ باشد، درصد فراوانی ایزوتوپ **سبک‌تر** ($${m1}\\;\\text{amu}$) چند درصد است؟`,
          numericAnswer: f1,
          tolerance: 0.02,
          unit: '%',
          hint: 'از رابطه $\\bar{M} = \\frac{M_1 x + M_2(100 - x)}{100}$ استفاده کنید.',
          solutionSteps: [
            { text: 'تشکیل معادله جرم اتمی میانگین:', tex: `${avg} = \\frac{${m1}x + ${m2}(100 - x)}{100} \\Rightarrow ${Math.round(avg * 100)} = ${m2 * 100} - ${m2 - m1}x` },
            { text: 'حل برای $x$:', tex: `x = \\frac{${m2 * 100 - Math.round(avg * 100)}}{${m2 - m1}} = ${f1}\\%` },
          ],
        };
      }
      return {
        id: `dyn-1-2-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی محاسبه جرم اتمی میانگین',
        prompt: `عنصری دارای دو ایزوتوپ $^{${m1}}\\text{X}$ با فراوانی $${f1}\\%$ و $^{${m2}}\\text{X}$ با فراوانی $${f2}\\%$ است. جرم اتمی میانگین این عنصر چند $\\text{amu}$ است؟`,
        numericAnswer: avg,
        tolerance: 0.01,
        unit: 'amu',
        hint: 'جرم هر ایزوتوپ را در درصد فراوانی‌اش ضرب کرده، جمع ببندید و بر $100$ تقسیم کنید.',
        solutionSteps: [
          { text: 'جایگذاری در فرمول:', tex: `\\bar{M} = \\frac{(${m1} \\times ${f1}) + (${m2} \\times ${f2})}{100} = ${avg}\\;\\text{amu}` },
        ],
      };
    }

    case '1-3': {
      const el = pick([
        { name: 'کربن', sym: '\\text{C}', M: 12 },
        { name: 'منیزیم', sym: '\\text{Mg}', M: 24 },
        { name: 'آلومینیم', sym: '\\text{Al}', M: 27 },
        { name: 'گوگرد', sym: '\\text{S}', M: 32 },
        { name: 'کلسیم', sym: '\\text{Ca}', M: 40 },
        { name: 'آهن', sym: '\\text{Fe}', M: 56 },
        { name: 'مس', sym: '\\text{Cu}', M: 64 },
      ]);
      const moles = pick([0.05, 0.1, 0.2, 0.25, 0.4, 0.5, 1.5, 2]);
      const mass = Number((moles * el.M).toFixed(2));
      const atomsCoeff = Number((moles * 6.02).toFixed(3));
      const { options, correctIndex } = makeMcqOptions(mass, 'g', [0.5, 2, 0.25]);
      return {
        id: `dyn-1-3-${stamp}`,
        type: 'mcq',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی مول، عدد آووگادرو و جرم',
        prompt: `جرم نمونه‌ای شامل $${atomsCoeff} \\times 10^{23}$ اتم **${el.name}** ($${el.sym} = ${el.M}\\;\\text{g}\\cdot\\text{mol}^{-1}$) چند گرم است؟ ($N_A = 6.02 \\times 10^{23}$)`,
        options,
        correctIndex,
        hint: 'ابتدا شمار مول را از $n = N / N_A$ بیابید و سپس در جرم مولی ضرب کنید.',
        solutionSteps: [
          { text: 'محاسبه شمار مول:', tex: `n = \\frac{${atomsCoeff} \\times 10^{23}}{6.02 \\times 10^{23}} = ${moles}\\;\\text{mol}` },
          { text: 'محاسبه جرم نمونه:', tex: `m = n \\cdot M = ${moles} \\times ${el.M} = ${mass}\\;\\text{g}` },
        ],
      };
    }

    case '1-4': {
      const lines = [
        { ni: 3, wl: 656, color: 'سرخ', rank: 'کمترین انرژی و بلندترین طول موج' },
        { ni: 4, wl: 486, color: 'آبی-سبز', rank: 'دومین خط کم‌انرژی' },
        { ni: 5, wl: 434, color: 'آبی-نیلی', rank: 'دومین خط پرانرژی' },
        { ni: 6, wl: 410, color: 'بنفش', rank: 'بیشترین انرژی و کوتاه‌ترین طول موج' },
      ];
      const chosen = pick(lines);
      const opts = lines.map((l) => ({
        label: `گذار $n=${l.ni} \\to n=2$ (رنگ ${l.color})`,
      }));
      const correctIndex = lines.findIndex((l) => l.wl === chosen.wl);
      return {
        id: `dyn-1-4-${stamp}`,
        type: 'mcq',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی طیف نشری خطی هیدروژن (شکل ۲۲)',
        prompt: `در گستره مرئی طیف نشری خطی اتم هیدروژن، خط رنگی با طول موج **$${chosen.wl}\\;\\text{nm}$** به کدام گذار الکترونی و چه رنگی مربوط است؟`,
        options: opts,
        correctIndex,
        hint: 'هرچه طول موج کوتاه‌تر باشد، اختلاف انرژی گذار بیشتر است ($656, 486, 434, 410\\;\\text{nm}$ به ترتیب از $n=3,4,5,6$ به $n=2$).',
        solutionSteps: [
          { text: `طول موج $${chosen.wl}\\;\\text{nm}$ مربوط به رنگ **${chosen.color}** (${chosen.rank}) و گذار الکترونی $n=${chosen.ni} \\to n=2$ است.` },
        ],
      };
    }

    case '1-5': {
      const elements = [
        { Z: 15, sym: 'P', name: 'فسفر', s: 6, p: 9, d: 0, period: 3, group: 15, cfg: '1s^2 2s^2 2p^6 3s^2 3p^3' },
        { Z: 17, sym: 'Cl', name: 'کلر', s: 6, p: 11, d: 0, period: 3, group: 17, cfg: '1s^2 2s^2 2p^6 3s^2 3p^5' },
        { Z: 22, sym: 'Ti', name: 'تیتانیم', s: 8, p: 12, d: 2, period: 4, group: 4, cfg: '1s^2 2s^2 2p^6 3s^2 3p^6 3d^2 4s^2' },
        { Z: 24, sym: 'Cr', name: 'کروم', s: 7, p: 12, d: 5, period: 4, group: 6, cfg: '1s^2 2s^2 2p^6 3s^2 3p^6 3d^5 4s^1' },
        { Z: 26, sym: 'Fe', name: 'آهن', s: 8, p: 12, d: 6, period: 4, group: 8, cfg: '1s^2 2s^2 2p^6 3s^2 3p^6 3d^6 4s^2' },
        { Z: 29, sym: 'Cu', name: 'مس', s: 7, p: 12, d: 10, period: 4, group: 11, cfg: '1s^2 2s^2 2p^6 3s^2 3p^6 3d^{10} 4s^1' },
        { Z: 33, sym: 'As', name: 'آرسنیک', s: 8, p: 15, d: 10, period: 4, group: 15, cfg: '1s^2 2s^2 2p^6 3s^2 3p^6 3d^{10} 4s^2 4p^3' },
        { Z: 35, sym: 'Br', name: 'برم', s: 8, p: 17, d: 10, period: 4, group: 17, cfg: '1s^2 2s^2 2p^6 3s^2 3p^6 3d^{10} 4s^2 4p^5' },
      ];
      const el = pick(elements);
      const askWhat = pick(['s', 'p', 'group']);
      if (askWhat === 'group') {
        return {
          id: `dyn-1-5-${stamp}`,
          type: 'numeric',
          difficulty: 'کنکوری',
          source: 'تمرین تصادفی تعیین شماره گروه از عدد اتمی',
          prompt: `اتم خنثای **${el.name}** ($_{${el.Z}}\\text{${el.sym}}$) در کدام **گروه** از جدول دوره‌ای ($1$ تا $18$) قرار دارد؟`,
          numericAnswer: el.group,
          tolerance: 0.01,
          unit: 'گروه',
          hint: 'آرایش الکترونی را بر اساس آفبا بنویسید و از روی دسته ($s, p, d$) شماره گروه را تعیین کنید.',
          solutionSteps: [
            { text: 'آرایش الکترونی:', tex: `_{${el.Z}}\\text{${el.sym}}: ${el.cfg}` },
            { text: `این عنصر در دوره **${el.period}** و گروه **${el.group}** جای دارد.` },
          ],
        };
      }
      const targetVal = askWhat === 's' ? el.s : el.p;
      const lVal = askWhat === 's' ? 0 : 1;
      return {
        id: `dyn-1-5-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی شمارش الکترون‌های زیرلایه‌ها',
        prompt: `در آرایش الکترونی اتم خنثای **${el.name}** ($_{${el.Z}}\\text{${el.sym}}$) در حالت پایه، چند الکترون با عدد کوانتومی فرعی **$l = ${lVal}$** وجود دارد؟`,
        numericAnswer: targetVal,
        tolerance: 0.01,
        unit: 'الکترون',
        hint: `مواظب استثناهای آفبا ($\\text{Cr}$ و $\\text{Cu}$) باشید و الکترون‌های همه زیرلایه‌های نوع $${askWhat}$ را با هم جمع کنید.`,
        solutionSteps: [
          { text: 'آرایش الکترونی:', tex: `_{${el.Z}}\\text{${el.sym}}: ${el.cfg}` },
          { text: `مجموع الکترون‌های زیرلایه‌های $${askWhat}$ ($l=${lVal}$) برابر **$${targetVal}$** است.` },
        ],
      };
    }

    case '1-6': {
      const pairs = [
        { cat: '\\text{Na}^+', ani: '\\text{S}^{2-}', formula: '\\text{Na}_2\\text{S}', eUnit: 2, ions: 3 },
        { cat: '\\text{Al}^{3+}', ani: '\\text{O}^{2-}', formula: '\\text{Al}_2\\text{O}_3', eUnit: 6, ions: 5 },
        { cat: '\\text{Ca}^{2+}', ani: '\\text{N}^{3-}', formula: '\\text{Ca}_3\\text{N}_2', eUnit: 6, ions: 5 },
        { cat: '\\text{Mg}^{2+}', ani: '\\text{Cl}^-', formula: '\\text{MgCl}_2', eUnit: 2, ions: 3 },
        { cat: '\\text{Al}^{3+}', ani: '\\text{F}^-', formula: '\\text{AlF}_3', eUnit: 3, ions: 4 },
        { cat: '\\text{K}^+', ani: '\\text{P}^{3-}', formula: '\\text{K}_3\\text{P}', eUnit: 3, ions: 4 },
      ];
      const item = pick(pairs);
      const mols = pick([0.5, 1, 1.5, 2, 2.5, 3]);
      const ans = Number((mols * item.eUnit).toFixed(2));
      return {
        id: `dyn-1-6-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی شمار مول الکترون مبادله‌شده در ترکیب یونی',
        prompt: `در تشکیل $${mols}\\;\\text{mol}$ از ترکیب یونی $${item.formula}$ (ساخته‌شده از یون‌های $${item.cat}$ و $${item.ani}$) از اتم‌های خنثی، چند **مول الکترون** دادوستد می‌شود؟`,
        numericAnswer: ans,
        tolerance: 0.02,
        unit: 'mol e⁻',
        hint: `در تشکیل هر یک مول $${item.formula}$ تعداد $${item.eUnit}$ مول الکترون از فلز به نافلز منتقل می‌شود.`,
        solutionSteps: [
          { text: `مجموع بار مثبت در یک واحد فرمولی $${item.formula}$ برابر $+${item.eUnit}$ است (یعنی $${item.eUnit}$ الکترون در هر واحد).` },
          { text: 'محاسبه کل مول الکترون:', tex: `n_{e^-} = ${mols} \\times ${item.eUnit} = ${ans}\\;\\text{mol}\\;e^-` },
        ],
      };
    }

    case '2-1': {
      const t0 = pick([14, 18, 22, 26, 30]);
      const h = pick([3, 4, 5, 6, 7, 8, 9, 10]);
      const tC = t0 - 6 * h;
      const tK = tC + 273;
      return {
        id: `dyn-2-1-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی تغییر دما با ارتفاع در تروپوسفر',
        prompt: `اگر دمای هوا در سطح زمین $${t0}^\\circ\\text{C}$ باشد و در لایه تروپوسفر به ازای هر کیلومتر افزایش ارتفاع دما $6^\\circ\\text{C}$ کاهش یابد، دمای هوا در ارتفاع **$${h}\\;\\text{km}$** چند **کلوین ($\\text{K}$)** است؟`,
        numericAnswer: tK,
        tolerance: 0.01,
        unit: 'K',
        hint: 'ابتدا $\\theta = \\theta_0 - 6h$ را حساب کنید و سپس با $273$ جمع کنید.',
        solutionSteps: [
          { text: 'دما برحسب سلسیوس:', tex: `\\theta = ${t0} - (6 \\times ${h}) = ${tC}^\\circ\\text{C}` },
          { text: 'تبدیل به کلوین:', tex: `T = ${tC} + 273 = ${tK}\\;\\text{K}` },
        ],
      };
    }

    case '2-3': {
      const rxns = [
        { eq: '\\text{C}_2\\text{H}_6 + \\text{O}_2 \\to \\text{CO}_2 + \\text{H}_2\\text{O}', bal: '2\\text{C}_2\\text{H}_6 + 7\\text{O}_2 \\to 4\\text{CO}_2 + 6\\text{H}_2\\text{O}', sum: 19 },
        { eq: '\\text{C}_3\\text{H}_8 + \\text{O}_2 \\to \\text{CO}_2 + \\text{H}_2\\text{O}', bal: '\\text{C}_3\\text{H}_8 + 5\\text{O}_2 \\to 3\\text{CO}_2 + 4\\text{H}_2\\text{O}', sum: 13 },
        { eq: '\\text{C}_4\\text{H}_{10} + \\text{O}_2 \\to \\text{CO}_2 + \\text{H}_2\\text{O}', bal: '2\\text{C}_4\\text{H}_{10} + 13\\text{O}_2 \\to 8\\text{CO}_2 + 10\\text{H}_2\\text{O}', sum: 33 },
        { eq: '\\text{Al} + \\text{HCl} \\to \\text{AlCl}_3 + \\text{H}_2', bal: '2\\text{Al} + 6\\text{HCl} \\to 2\\text{AlCl}_3 + 3\\text{H}_2', sum: 13 },
        { eq: '\\text{Fe}_2\\text{O}_3 + \\text{Ti} \\to \\text{Fe} + \\text{TiO}_2', bal: '2\\text{Fe}_2\\text{O}_3 + 3\\text{Ti} \\to 4\\text{Fe} + 3\\text{TiO}_2', sum: 12 },
        { eq: '\\text{H}_2\\text{S} + \\text{O}_2 \\to \\text{SO}_2 + \\text{H}_2\\text{O}', bal: '2\\text{H}_2\\text{S} + 3\\text{O}_2 \\to 2\\text{SO}_2 + 2\\text{H}_2\\text{O}', sum: 9 },
        { eq: '\\text{C}_2\\text{H}_5\\text{OH} + \\text{O}_2 \\to \\text{CO}_2 + \\text{H}_2\\text{O}', bal: '\\text{C}_2\\text{H}_5\\text{OH} + 3\\text{O}_2 \\to 2\\text{CO}_2 + 3\\text{H}_2\\text{O}', sum: 9 },
      ];
      const r = pick(rxns);
      return {
        id: `dyn-2-3-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی موازنه معادله واکنش‌ها',
        prompt: 'پس از موازنه معادله واکنش زیر با کوچک‌ترین اعداد طبیعی، **مجموع کل ضرایب استوکیومتری** همه مواد چقدر است؟',
        promptTex: r.eq,
        numericAnswer: r.sum,
        tolerance: 0.01,
        unit: 'مجموع ضرایب',
        hint: 'به پیچیده‌ترین ترکیب ضریب $1$ بدهید و اگر ضریب کسری ایجاد شد، همه ضرایب را در مخرج مشترک ضرب کنید.',
        solutionSteps: [
          { text: 'معادله موازنه‌شده:', tex: r.bal },
          { text: `مجموع ضرایب برابر **$${r.sum}$** است.` },
        ],
      };
    }

    case '2-5': {
      const mode = pick(['stp', 'charles']);
      if (mode === 'stp') {
        const gas = pick([
          { name: 'اکسیژن', sym: '\\text{O}_2', M: 32 },
          { name: 'نیتروژن', sym: '\\text{N}_2', M: 28 },
          { name: 'کربن دی‌اکسید', sym: '\\text{CO}_2', M: 44 },
          { name: 'متان', sym: '\\text{CH}_4', M: 16 },
          { name: 'گوگرد دی‌اکسید', sym: '\\text{SO}_2', M: 64 },
        ]);
        const mol = pick([0.25, 0.5, 0.75, 1.5, 2, 2.5]);
        const mass = Number((mol * gas.M).toFixed(2));
        const vol = Number((mol * 22.4).toFixed(2));
        return {
          id: `dyn-2-5-${stamp}`,
          type: 'numeric',
          difficulty: 'تمرین کتاب',
          source: 'تمرین تصادفی حجم مولی گازها در STP',
          prompt: `حجم $${mass}\\;\\text{g}$ گاز **${gas.name}** ($${gas.sym} = ${gas.M}\\;\\text{g}\\cdot\\text{mol}^{-1}$) در شرایط $\\text{STP}$ چند لیتر است؟`,
          numericAnswer: vol,
          tolerance: 0.02,
          unit: 'L',
          hint: 'ابتدا شمار مول را از $n = m / M$ به دست آورید و سپس در $22.4$ ضرب کنید.',
          solutionSteps: [
            { text: 'شمار مول گاز:', tex: `n = \\frac{${mass}}{${gas.M}} = ${mol}\\;\\text{mol}` },
            { text: 'حجم در شرایط استاندارد:', tex: `V = ${mol} \\times 22.4 = ${vol}\\;\\text{L}` },
          ],
        };
      }
      const v1 = pick([4, 6, 8, 10, 12]);
      const t1C = pick([27, 77, 127]);
      const t1K = t1C + 273;
      const mult = pick([1.5, 2, 0.5]);
      const t2K = Math.round(t1K * mult);
      const t2C = t2K - 273;
      const v2 = Number((v1 * mult).toFixed(2));
      return {
        id: `dyn-2-5-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی قانون شارل (فشار ثابت)',
        prompt: `نمونه گازی در فشار ثابت و دمای $${t1C}^\\circ\\text{C}$ دارای حجم $${v1}\\;\\text{L}$ است. اگر دمای گاز به $${t2C}^\\circ\\text{C}$ تغییر یابد، حجم جدید آن چند لیتر خواهد بود؟`,
        numericAnswer: v2,
        tolerance: 0.02,
        unit: 'L',
        hint: 'دماها را حتماً به کلوین تبدیل کنید ($T = \\theta + 273$) و از $\\frac{V_2}{V_1} = \\frac{T_2}{T_1}$ حل کنید.',
        solutionSteps: [
          { text: 'تبدیل دماها به کلوین:', tex: `T_1 = ${t1C} + 273 = ${t1K}\\;\\text{K}, \\qquad T_2 = ${t2C} + 273 = ${t2K}\\;\\text{K}` },
          { text: 'قانون شارل:', tex: `V_2 = ${v1} \\times \\frac{${t2K}}{${t1K}} = ${v2}\\;\\text{L}` },
        ],
      };
    }

    case '2-6': {
      const k = pick([1, 2, 3, 4, 5]);
      const rxn = pick(['haber', 'airbag']);
      if (rxn === 'haber') {
        const massN2 = 28 * k; // k mol N2 -> 2k mol NH3 -> 44.8*k L NH3
        const volNH3 = Number((2 * k * 22.4).toFixed(2));
        return {
          id: `dyn-2-6-${stamp}`,
          type: 'numeric',
          difficulty: 'کنکوری',
          source: 'تمرین تصادفی استوکیومتری فرایند هابر',
          prompt: `مطابق معادله $\\text{N}_2(g) + 3\\text{H}_2(g) \\rightleftharpoons 2\\text{NH}_3(g)$، از واکنش کامل $${massN2}\\;\\text{g}$ گاز نیتروژن ($\\text{N}_2 = 28\\;\\text{g}\\cdot\\text{mol}^{-1}$) با مقدار کافی هیدروژن، چند لیتر گاز آمونیاک در شرایط $\\text{STP}$ تولید می‌شود؟`,
          numericAnswer: volNH3,
          tolerance: 0.02,
          unit: 'L',
          hint: 'هر $1\\;\\text{mol}$ نیتروژن ($28\\;\\text{g}$) دقیقاً $2\\;\\text{mol}$ آمونیاک ($44.8\\;\\text{L}$ در $\\text{STP}$) تولید می‌کند.',
          solutionSteps: [
            { text: 'شمار مول نیتروژن و آمونیاک:', tex: `n(\\text{N}_2) = \\frac{${massN2}}{28} = ${k}\\;\\text{mol} \\Rightarrow n(\\text{NH}_3) = 2 \\times ${k} = ${2 * k}\\;\\text{mol}` },
            { text: 'حجم آمونیاک در $\\text{STP}$:', tex: `V(\\text{NH}_3) = ${2 * k} \\times 22.4 = ${volNH3}\\;\\text{L}` },
          ],
        };
      }
      const massNaN3 = 65 * 2 * k; // 2k mol NaN3 -> 3k mol N2 -> 67.2*k L
      const volN2 = Number((3 * k * 22.4).toFixed(2));
      return {
        id: `dyn-2-6-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی استوکیومتری کیسه هوا',
        prompt: `از تجزیه کامل $${massNaN3}\\;\\text{g}$ سدیم آزید ($\\text{NaN}_3 = 65\\;\\text{g}\\cdot\\text{mol}^{-1}$) مطابق واکنش $2\\text{NaN}_3(s) \\to 2\\text{Na}(s) + 3\\text{N}_2(g)$، چند لیتر گاز نیتروژن در شرایط $\\text{STP}$ تولید می‌شود؟`,
        numericAnswer: volN2,
        tolerance: 0.02,
        unit: 'L',
        hint: 'ابتدا مول سدیم آزید ($m/65$) را بیابید و در نسبت مولی $\\frac{3}{2}$ و سپس در $22.4$ ضرب کنید.',
        solutionSteps: [
          { text: 'مول سدیم آزید و گاز نیتروژن:', tex: `n(\\text{NaN}_3) = \\frac{${massNaN3}}{65} = ${2 * k}\\;\\text{mol} \\Rightarrow n(\\text{N}_2) = \\frac{3}{2}(${2 * k}) = ${3 * k}\\;\\text{mol}` },
          { text: 'حجم نیتروژن در $\\text{STP}$:', tex: `V(\\text{N}_2) = ${3 * k} \\times 22.4 = ${volN2}\\;\\text{L}` },
        ],
      };
    }

    case '3-1': {
      const massSolKg = pick([2, 4, 5, 8, 10]);
      const ppmVal = pick([1.5, 2.5, 4, 6, 8, 12.5, 15]);
      const soluteMg = Number((ppmVal * massSolKg).toFixed(2));
      return {
        id: `dyn-3-1-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی غلظت قسمت در میلیون (ppm)',
        prompt: `در $${massSolKg}\\;\\text{kg}$ نمونه آب آشامیدنی، مقدار $${soluteMg}\\;\\text{mg}$ یون نیترات وجود دارد. غلظت یون نیترات در این آب چند **$\\text{ppm}$** است؟`,
        numericAnswer: ppmVal,
        tolerance: 0.02,
        unit: 'ppm',
        hint: 'به یاد داشته باشید $\\text{ppm} = \\frac{m_{\\text{حل‌شونده}}(\\text{mg})}{m_{\\text{محلول}}(\\text{kg})}$.',
        solutionSteps: [
          { text: 'محاسبه غلظت $\\text{ppm}$:', tex: `\\text{ppm} = \\frac{${soluteMg}\\;\\text{mg}}{${massSolKg}\\;\\text{kg}} = ${ppmVal}\\;\\text{ppm}` },
        ],
      };
    }

    case '3-2': {
      const mode = pick(['dilution', 'molarity']);
      if (mode === 'dilution') {
        const m1 = pick([0.6, 0.8, 1.0, 1.2, 1.5, 2.0]);
        const v1 = pick([50, 100, 150, 200]);
        const k = pick([2, 3, 4, 5]);
        const vAdd = v1 * (k - 1);
        const m2 = Number((m1 / k).toFixed(3));
        return {
          id: `dyn-3-2-${stamp}`,
          type: 'numeric',
          difficulty: 'کنکوری',
          source: 'تمرین تصادفی رقیق‌سازی محلول',
          prompt: `به $${v1}\\;\\text{mL}$ محلول $${m1}\\;\\text{mol}\\cdot\\text{L}^{-1}$ پتاسیم نیترات، مقدار **$${vAdd}\\;\\text{mL}$ آب مقطر** اضافه می‌کنیم. غلظت مولی محلول نهایی چند $\\text{mol}\\cdot\\text{L}^{-1}$ می‌شود؟`,
          numericAnswer: m2,
          tolerance: 0.02,
          unit: 'mol/L',
          hint: 'حجم نهایی محلول برابر $V_2 = V_1 + V_{\\text{آب}}$ است؛ سپس $M_1 V_1 = M_2 V_2$ را حل کنید.',
          solutionSteps: [
            { text: 'حجم نهایی محلول:', tex: `V_2 = ${v1} + ${vAdd} = ${v1 + vAdd}\\;\\text{mL}` },
            { text: 'محاسبه غلظت جدید:', tex: `M_2 = \\frac{${m1} \\times ${v1}}{${v1 + vAdd}} = ${m2}\\;\\text{mol}\\cdot\\text{L}^{-1}` },
          ],
        };
      }
      const solute = pick([
        { name: 'سدیم هیدروکسید', sym: '\\text{NaOH}', M: 40 },
        { name: 'پتاسیم هیدروکسید', sym: '\\text{KOH}', M: 56 },
        { name: 'سدیم کلرید', sym: '\\text{NaCl}', M: 58.5 },
        { name: 'گلوکز', sym: '\\text{C}_6\\text{H}_{12}\\text{O}_6', M: 180 },
      ]);
      const vMl = pick([200, 250, 500]);
      const molar = pick([0.2, 0.4, 0.5, 0.8]);
      const n = (molar * vMl) / 1000;
      const mass = Number((n * solute.M).toFixed(2));
      return {
        id: `dyn-3-2-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی تهیه محلول با غلظت مولی معین',
        prompt: `برای تهیه $${vMl}\\;\\text{mL}$ محلول $${molar}\\;\\text{mol}\\cdot\\text{L}^{-1}$ از **${solute.name}** ($${solute.sym} = ${solute.M}\\;\\text{g}\\cdot\\text{mol}^{-1}$)، چند گرم حل‌شونده خالص نیاز است؟`,
        numericAnswer: mass,
        tolerance: 0.02,
        unit: 'g',
        hint: 'ابتدا حجم را به لیتر تبدیل کرده، مول را از $n = M \\cdot V$ حساب کنید و در جرم مولی ضرب کنید.',
        solutionSteps: [
          { text: 'محاسبه شمار مول:', tex: `n = ${molar} \\times ${vMl / 1000} = ${n}\\;\\text{mol}` },
          { text: 'جرم حل‌شونده:', tex: `m = ${n} \\times ${solute.M} = ${mass}\\;\\text{g}` },
        ],
      };
    }

    case '3-3': {
      // NaNO3: S = 0.8 * theta + 72
      const t1 = pick([60, 70, 80]);
      const t2 = pick([10, 20, 30]);
      const s1 = Number((0.8 * t1 + 72).toFixed(1));
      const s2 = Number((0.8 * t2 + 72).toFixed(1));
      const mult = pick([1, 2, 2.5, 3]);
      const solMass = Number((mult * (100 + s1)).toFixed(1));
      const precip = Number((mult * (s1 - s2)).toFixed(1));
      return {
        id: `dyn-3-3-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی تبلور روی منحنی انحلال‌پذیری $\\text{NaNO}_3$',
        prompt: `با توجه به معادله انحلال‌پذیری سدیم نیترات ($S = 0.8\\theta + 72$)، اگر $${solMass}\\;\\text{g}$ محلول سیرشده آن را از دمای $${t1}^\\circ\\text{C}$ تا $${t2}^\\circ\\text{C}$ سرد کنیم، چند گرم بلور $\\text{NaNO}_3$ ته‌نشین می‌شود؟`,
        numericAnswer: precip,
        tolerance: 0.02,
        unit: 'g',
        hint: 'ابتدا $S_1$ و $S_2$ را حساب کرده و از $m_{\\text{رسوب}} = m_{\\text{محلول}} \\times \\frac{S_1 - S_2}{100 + S_1}$ استفاده کنید.',
        solutionSteps: [
          { text: 'انحلال‌پذیری در دو دما:', tex: `S_1(${t1}^\\circ\\text{C}) = ${s1}, \\qquad S_2(${t2}^\\circ\\text{C}) = ${s2}` },
          { text: 'جرم رسوب:', tex: `m_{\\text{رسوب}} = ${solMass} \\times \\frac{${s1} - ${s2}}{100 + ${s1}} = ${precip}\\;\\text{g}` },
        ],
      };
    }

    case '3-5': {
      // Ice vs Water volume expansion calculation
      const massG = pick([92, 184, 276, 368, 460]);
      const vWater = massG; // d = 1.00 g/cm3
      const vIce = Math.round(massG / 0.92); // d = 0.92 g/cm3
      const deltaV = vIce - vWater;
      return {
        id: `dyn-3-5-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی افزایش حجم آب هنگام انجماد (پیوند هیدروژنی)',
        prompt: `چگالی آب مایع در $0^\\circ\\text{C}$ برابر $1.00\\;\\text{g}\\cdot\\text{cm}^{-3}$ و چگالی یخ در همین دما $0.92\\;\\text{g}\\cdot\\text{cm}^{-3}$ است. اگر $${massG}\\;\\text{g}$ آب مایع به طور کامل به یخ تبدیل شود، حجم آن چند **سانتی‌متر مکعب ($\\text{cm}^3$)** افزایش می‌یابد؟`,
        numericAnswer: deltaV,
        tolerance: 0.02,
        unit: 'cm³',
        hint: 'حجم یخ ($m / 0.92$) و حجم آب ($m / 1.00$) را حساب کرده و از هم کم کنید.',
        solutionSteps: [
          { text: 'حجم آب مایع و حجم یخ:', tex: `V_{\\text{آب}} = \\frac{${massG}}{1.00} = ${vWater}\\;\\text{cm}^3, \\qquad V_{\\text{یخ}} = \\frac{${massG}}{0.92} = ${vIce}\\;\\text{cm}^3` },
          { text: 'افزایش حجم در انجماد:', tex: `\\Delta V = ${vIce} - ${vWater} = ${deltaV}\\;\\text{cm}^3` },
        ],
      };
    }

    case '3-6': {
      // Henry's law dynamic problem
      const p1 = pick([1, 2, 3, 4]);
      const p2 = pick([5, 6, 8, 10]);
      const kH = pick([0.004, 0.005, 0.006, 0.002]); // g per 100g H2O per atm
      const s1 = Number((kH * p1).toFixed(4));
      const s2Mg = Number((kH * p2 * 1000).toFixed(1));
      return {
        id: `dyn-3-6-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی قانون هنری (اثر فشار بر انحلال‌پذیری گاز)',
        prompt: `در دمای $20^\\circ\\text{C}$، انحلال‌پذیری گازی در آب تحت فشار $${p1}\\;\\text{atm}$ برابر $${s1}\\;\\text{g}$ در $100\\;\\text{g}$ آب است. طبق قانون هنری، اگر فشار این گاز در همین دما به $${p2}\\;\\text{atm}$ برسد، چند **میلی‌گرم ($\\text{mg}$)** از این گاز در $100\\;\\text{g}$ آب حل می‌شود؟`,
        numericAnswer: s2Mg,
        tolerance: 0.02,
        unit: 'mg',
        hint: 'از $\\frac{S_2}{S_1} = \\frac{P_2}{P_1}$ مقدار $S_2$ را برحسب گرم یافته و در $1000$ ضرب کنید.',
        solutionSteps: [
          { text: 'اعمال قانون هنری:', tex: `S_2 = ${s1} \\times \\frac{${p2}}{${p1}} = ${(s2Mg / 1000).toFixed(4)}\\;\\text{g / 100g H}_2\\text{O}` },
          { text: 'تبدیل به میلی‌گرم:', tex: `S_2 = ${s2Mg}\\;\\text{mg / 100g H}_2\\text{O}` },
        ],
      };
    }

    default:
      return null;
  }
}
