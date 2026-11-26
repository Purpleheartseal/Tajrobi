import { PracticeQuestion } from '../types/chemistry';

const randInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const uid = (sub: string) =>
  `dyn-${sub}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

const round2 = (x: number) => Math.round(x * 100) / 100;
const round3 = (x: number) => Math.round(x * 1000) / 1000;

export function generateDynamicProblem(subsectionId: string): PracticeQuestion | null {
  switch (subsectionId) {
    /* =========================================================================
       1-1: Soaps, molar mass & hard-water Ca2+ precipitation stoichiometry
       ========================================================================= */
    case '1-1': {
      const nC = pick([13, 15, 17]);
      const formula = `\\text{C}_{${nC}}\\text{H}_{${2 * nC + 1}}\\text{COONa}`;
      const Msoap = nC * 12 + (2 * nC + 1) * 1 + 12 + 32 + 23;
      const molCa = pick([0.05, 0.1, 0.15, 0.2, 0.25]);
      const molSoap = round2(2 * molCa);
      const massSoap = round2(molSoap * Msoap);
      return {
        id: uid('1-1'),
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'مولّد تصادفی شیمی ۱۲',
        prompt: `برای رسوب دادن کامل $${molCa}\\text{ mol}$ یون کلسیم ($\\text{Ca}^{2+}$) در آب سخت، حداقل چند گرم صابون جامد با فرمول $${formula}$ (جرم مولی $${Msoap}\\text{ g/mol}$) مصرف می‌شود؟`,
        numericAnswer: massSoap,
        tolerance: 0.02,
        unit: 'g',
        hint: 'هر مول یون $\\text{Ca}^{2+}$ با ۲ مول صابون (آنیون $\\text{RCOO}^-$) رسوب صابون کلسیم تشکیل می‌دهد.',
        solutionSteps: [
          {
            text: 'معادله رسوب صابون در آب سخت دارای یون کلسیم:',
            tex: `2\\text{RCOO}^- + \\text{Ca}^{2+} \\rightarrow (\\text{RCOO})_2\\text{Ca}(s)`,
          },
          {
            text: 'محاسبه مول صابون مصرفی (نسبت ۲ به ۱):',
            tex: `n(\\text{صابون}) = 2 \\times ${molCa} = ${molSoap}\\text{ mol}`,
          },
          {
            text: 'تبدیل مول صابون به جرم بر حسب گرم:',
            tex: `m = n \\times M = ${molSoap} \\times ${Msoap} = ${massSoap}\\text{ g}`,
          },
        ],
      };
    }

    /* =========================================================================
       1-2: Arrhenius Acids/Bases & Neutralization Stoichiometry
       ========================================================================= */
    case '1-2': {
      const mAcid = pick([0.1, 0.2, 0.25, 0.4, 0.5]);
      const vAcid = pick([100, 150, 200, 250, 300]); // mL
      const mBase = pick([0.2, 0.4, 0.5]);
      const diprotic = Math.random() < 0.5;
      const acidTex = diprotic ? '\\text{H}_2\\text{SO}_4' : '\\text{HCl}';
      const factor = diprotic ? 2 : 1;
      const vBase = round2((factor * mAcid * vAcid) / mBase);
      return {
        id: uid('1-2'),
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'مولّد تصادفی شیمی ۱۲',
        prompt: `برای خنثی کردن کامل $${vAcid}\\text{ mL}$ محلول $${mAcid}\\text{ M}$ از اسید $${acidTex}$، به چند میلی‌لیتر محلول $${mBase}\\text{ M}$ سدیم هیدروکسید ($\\text{NaOH}$) نیاز است؟`,
        numericAnswer: vBase,
        tolerance: 0.02,
        unit: 'mL',
        hint: 'در نقطه خنثی‌شدن کامل، تعداد مول $\\text{H}^+$ آزادشده از اسید برابر تعداد مول $\\text{OH}^-$ آزادشده از باز است.',
        solutionSteps: [
          {
            text: `هر مول $${acidTex}$ برابر $${factor}$ مول $\\text{H}^+$ و هر مول $\\text{NaOH}$ یک مول $\\text{OH}^-$ تولید می‌کند.`,
            tex: `${factor} \\cdot M_a V_a = 1 \\cdot M_b V_b`,
          },
          {
            text: 'جایگذاری اعداد و محاسبه حجم محلول باز:',
            tex: `V_b = \\frac{${factor} \\times ${mAcid} \\times ${vAcid}}{${mBase}} = ${vBase}\\text{ mL}`,
          },
        ],
      };
    }

    /* =========================================================================
       1-3: Degree of Ionization (alpha)
       ========================================================================= */
    case '1-3': {
      const M = pick([0.05, 0.1, 0.2, 0.25, 0.5]);
      const alphaPct = pick([2, 4, 5, 8, 10]);
      const alpha = alphaPct / 100;
      const hConc = round3(M * alpha);
      const totalMolecules = pick([200, 400, 500, 1000]);
      const ionized = Math.round(totalMolecules * alpha);
      if (Math.random() < 0.5) {
        return {
          id: uid('1-3'),
          type: 'numeric',
          difficulty: 'تمرین کتاب',
          source: 'مولّد تصادفی شیمی ۱۲',
          prompt: `در محلول $${M}\\text{ M}$ یک اسید ضعیف تک‌پروتون‌دار ($\\text{HA}$) با درجه یونش $${alphaPct}\\%$، غلظت یون هیدرونیوم ($[\\text{H}_3\\text{O}^+]$) چند مول بر لیتر است؟`,
          numericAnswer: hConc,
          tolerance: 0.03,
          unit: 'mol/L',
          hint: 'برای اسید تک‌پروتون‌دار ضعیف داریم $[\\text{H}_3\\text{O}^+] = M \\cdot \\alpha$.',
          solutionSteps: [
            {
              text: 'تبدیل درصد یونش به عدد اعشاری $\\alpha$:',
              tex: `\\alpha = \\frac{${alphaPct}}{100} = ${alpha}`,
            },
            {
              text: 'محاسبه غلظت یون هیدرونیوم:',
              tex: `[\\text{H}_3\\text{O}^+] = M \\times \\alpha = ${M} \\times ${alpha} = ${hConc}\\text{ mol/L}`,
            },
          ],
        };
      }
      return {
        id: uid('1-3'),
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'مولّد تصادفی شیمی ۱۲',
        prompt: `اگر از میان $${totalMolecules}$ مولکول اسید $\\text{HA}$ حل‌شده در آب، $${ionized}$ مولکول به یون تبدیل شوند، درجه یونش ($\\alpha$) این اسید بر حسب درصد چقدر است؟`,
        numericAnswer: alphaPct,
        tolerance: 0.02,
        unit: '%',
        hint: 'درصد یونش برابر نسبت مولکول‌های یونیده‌شده به کل مولکول‌های اولیه ضربدر ۱۰۰ است.',
        solutionSteps: [
          {
            text: 'محاسبه درجه یونش:',
            tex: `\\alpha = \\frac{${ionized}}{${totalMolecules}} = ${alpha}`,
          },
          {
            text: 'تبدیل به درصد:',
            tex: `\\alpha(\\%) = ${alpha} \\times 100 = ${alphaPct}\\%`,
          },
        ],
      };
    }

    /* =========================================================================
       1-4: Acid Ionization Constant Ka
       ========================================================================= */
    case '1-4': {
      const M = pick([0.1, 0.2, 0.25, 0.4, 0.5]);
      const alpha = pick([0.01, 0.02, 0.04, 0.05]);
      const kaVal = round3((M * alpha * alpha) / (1 - alpha) * 1e4); // expressed in 10^-4
      const approxKa = round3(M * alpha * alpha * 1e4);
      const exactAns = round3(kaVal);
      return {
        id: uid('1-4'),
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'مولّد تصادفی شیمی ۱۲',
        prompt: `درجه یونش محلول $${M}\\text{ M}$ یک اسید ضعیف $\\text{HA}$ برابر $${alpha}$ است. مقدار ثابت یونش این اسید ($K_a$) برابر $x \\times 10^{-4}$ است. عدد $x$ را بیابید.`,
        numericAnswer: exactAns,
        tolerance: 0.08,
        unit: '×10⁻⁴',
        hint: 'از رابطه $K_a = \\frac{M\\alpha^2}{1 - \\alpha}$ (یا تقریب $M\\alpha^2$ برای $\\alpha \\le 0.05$) استفاده کنید.',
        solutionSteps: [
          {
            text: 'فرمول ثابت یونش اسید تک‌پروتون‌دار ضعیف:',
            tex: `K_a = \\frac{[\\text{H}_3\\text{O}^+][\\text{A}^-]}{[\\text{HA}]} = \\frac{M\\alpha^2}{1 - \\alpha}`,
          },
          {
            text: 'جایگذاری مقادیر عددی:',
            tex: `K_a = \\frac{${M} \\times (${alpha})^2}{1 - ${alpha}} \\approx ${exactAns} \\times 10^{-4}\\;\\;(\\text{با تقریب } M\\alpha^2: ${approxKa}\\times 10^{-4})`,
          },
        ],
      };
    }

    /* =========================================================================
       1-5: pH, pOH, Strong Acid/Base & Dilution
       ========================================================================= */
    case '1-5': {
      const mode = pick(['acid', 'base', 'dilute']);
      if (mode === 'acid') {
        const exp = pick([1, 2, 3, 4]);
        const coeff = pick([1, 2, 4, 5]);
        const logMap: Record<number, number> = { 1: 0, 2: 0.3, 4: 0.6, 5: 0.7 };
        const ph = round2(exp - logMap[coeff]);
        return {
          id: uid('1-5'),
          type: 'numeric',
          difficulty: 'کنکوری',
          source: 'مولّد تصادفی شیمی ۱۲',
          prompt: `مقدار $\\text{pH}$ محلولی از اسید قوی $\\text{HCl}$ با غلظت $${coeff}\\times 10^{-${exp}}\\text{ mol/L}$ در دمای $25^\\circ\\text{C}$ چقدر است؟ ($\\log 2 = 0.3$)`,
          numericAnswer: ph,
          tolerance: 0.03,
          unit: '',
          hint: 'چون $\\text{HCl}$ اسید قوی است، $[\\text{H}_3\\text{O}^+] = M$ و $\\text{pH} = -\\log[\\text{H}_3\\text{O}^+]$.',
          solutionSteps: [
            {
              text: 'غلظت یون هیدرونیوم برابر غلظت اسید قوی است:',
              tex: `[\\text{H}_3\\text{O}^+] = ${coeff} \\times 10^{-${exp}}\\text{ mol/L}`,
            },
            {
              text: 'محاسبه $\\text{pH}$:',
              tex: `\\text{pH} = -\\log(${coeff}\\times 10^{-${exp}}) = ${exp} - \\log ${coeff} = ${exp} - ${logMap[coeff]} = ${ph}`,
            },
          ],
        };
      } else if (mode === 'base') {
        const exp = pick([1, 2, 3]);
        const coeff = pick([1, 2, 5]);
        const logMap: Record<number, number> = { 1: 0, 2: 0.3, 5: 0.7 };
        const poh = round2(exp - logMap[coeff]);
        const ph = round2(14 - poh);
        return {
          id: uid('1-5'),
          type: 'numeric',
          difficulty: 'کنکوری',
          source: 'مولّد تصادفی شیمی ۱۲',
          prompt: `مقدار $\\text{pH}$ محلول $${coeff}\\times 10^{-${exp}}\\text{ M}$ سدیم هیدروکسید ($\\text{NaOH}$) در دمای $25^\\circ\\text{C}$ چقدر است؟ ($\\log 2 = 0.3$)`,
          numericAnswer: ph,
          tolerance: 0.02,
          unit: '',
          hint: 'ابتدا $\\text{pOH} = -\\log[\\text{OH}^-]$ را حساب کنید و سپس از $\\text{pH} = 14 - \\text{pOH}$ استفاده نمایید.',
          solutionSteps: [
            {
              text: 'محاسبه $\\text{pOH}$ برای باز قوی $\\text{NaOH}$:',
              tex: `\\text{pOH} = -\\log(${coeff}\\times 10^{-${exp}}) = ${exp} - ${logMap[coeff]} = ${poh}`,
            },
            {
              text: 'تبدیل $\\text{pOH}$ به $\\text{pH}$ در دمای $25^\\circ\\text{C}$:',
              tex: `\\text{pH} = 14 - ${poh} = ${ph}`,
            },
          ],
        };
      } else {
        const ph1 = pick([1, 2, 3]);
        const factor = pick([10, 100]);
        const delta = factor === 10 ? 1 : 2;
        const ph2 = ph1 + delta;
        return {
          id: uid('1-5'),
          type: 'numeric',
          difficulty: 'کنکوری',
          source: 'مولّد تصادفی شیمی ۱۲',
          prompt: `اگر حجم محلولی از اسید قوی $\\text{HNO}_3$ با $\\text{pH} = ${ph1}$ را با افزودن آب مقطر $${factor}$ برابر کنیم، $\\text{pH}$ محلول جدید چقدر می‌شود؟`,
          numericAnswer: ph2,
          tolerance: 0.02,
          unit: '',
          hint: 'با رقیق کردن اسید قوی به نسبت $10^k$، مقدار $\\text{pH}$ دقیقاً $k$ واحد افزایش می‌یابد.',
          solutionSteps: [
            {
              text: 'کاهش غلظت یون هیدرونیوم بر اثر رقیق‌سازی:',
              tex: `[\\text{H}_3\\text{O}^+]_2 = \\frac{10^{-${ph1}}}{${factor}} = 10^{-${ph2}}\\text{ mol/L}`,
            },
            {
              text: 'محاسبه $\\text{pH}$ نهایی:',
              tex: `\\text{pH}_2 = -\\log(10^{-${ph2}}) = ${ph2}`,
            },
          ],
        };
      }
    }

    /* =========================================================================
       2-1: Oxidation Numbers & Electron Transfer
       ========================================================================= */
    case '2-1': {
      const species = pick([
        { tex: '\\text{KMnO}_4', elem: '\\text{Mn}', ox: 7, eq: '(+1) + x + 4(-2) = 0 \\Rightarrow x = +7' },
        { tex: '\\text{K}_2\\text{Cr}_2\\text{O}_7', elem: '\\text{Cr}', ox: 6, eq: '2(+1) + 2x + 7(-2) = 0 \\Rightarrow 2x = 12 \\Rightarrow x = +6' },
        { tex: '\\text{HNO}_3', elem: '\\text{N}', ox: 5, eq: '(+1) + x + 3(-2) = 0 \\Rightarrow x = +5' },
        { tex: '\\text{H}_2\\text{SO}_4', elem: '\\text{S}', ox: 6, eq: '2(+1) + x + 4(-2) = 0 \\Rightarrow x = +6' },
        { tex: '\\text{NH}_4^+', elem: '\\text{N}', ox: -3, eq: 'x + 4(+1) = +1 \\Rightarrow x = -3' },
        { tex: '\\text{ClO}_3^-', elem: '\\text{Cl}', ox: 5, eq: 'x + 3(-2) = -1 \\Rightarrow x = +5' },
        { tex: '\\text{H}_3\\text{PO}_4', elem: '\\text{P}', ox: 5, eq: '3(+1) + x + 4(-2) = 0 \\Rightarrow x = +5' },
        { tex: '\\text{SO}_3^{2-}', elem: '\\text{S}', ox: 4, eq: 'x + 3(-2) = -2 \\Rightarrow x = +4' },
      ]);
      return {
        id: uid('2-1'),
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'مولّد تصادفی شیمی ۱۲',
        prompt: `عدد اکسایش اتم $${species.elem}$ در گونه $${species.tex}$ چقدر است؟ (عدد علامت‌دار وارد کنید)`,
        numericAnswer: species.ox,
        tolerance: 0.01,
        unit: '',
        hint: 'مجموع اعداد اکسایش تمام اتم‌ها برابر بار کل گونه است (اکسیژن معمول $-2$، هیدروژن $+1$، فلز قلیایی $+1$).',
        solutionSteps: [
          {
            text: 'نوشتن معادله مجموع اعداد اکسایش:',
            tex: species.eq,
          },
        ],
      };
    }

    /* =========================================================================
       2-2: Galvanic Cell Electrode Mass Change
       ========================================================================= */
    case '2-2': {
      // Zn(s) + Cu2+(aq) -> Zn2+(aq) + Cu(s); M(Zn)=65, M(Cu)=64
      const molE = pick([0.2, 0.4, 0.5, 0.6, 0.8, 1.0]);
      const molMetal = round2(molE / 2);
      const askCathode = Math.random() < 0.5;
      if (askCathode) {
        const massCu = round2(molMetal * 64);
        return {
          id: uid('2-2'),
          type: 'numeric',
          difficulty: 'کنکوری',
          source: 'مولّد تصادفی شیمی ۱۲',
          prompt: `در سلول گالوانی روی ـ مس ($\\text{Zn} - \\text{Cu}$)، با عبور $${molE}\\text{ mol}$ الکترون از مدار بیرونی، جرم تیغه کاتد ($\\text{Cu}$ با جرم مولی $64\\text{ g/mol}$) چند گرم افزایش می‌یابد؟`,
          numericAnswer: massCu,
          tolerance: 0.02,
          unit: 'g',
          hint: 'در کاتد داریم $\\text{Cu}^{2+} + 2e^- \\rightarrow \\text{Cu}(s)$؛ پس به ازای هر ۲ مول الکترون، ۱ مول مس رسوب می‌کند.',
          solutionSteps: [
            {
              text: 'نیم‌واکنش کاهش در کاتد:',
              tex: `\\text{Cu}^{2+}(aq) + 2e^- \\rightarrow \\text{Cu}(s)`,
            },
            {
              text: 'محاسبه مول و جرم مس رسوب‌یافته:',
              tex: `n(\\text{Cu}) = \\frac{${molE}}{2} = ${molMetal}\\text{ mol} \\Rightarrow \\Delta m = ${molMetal} \\times 64 = ${massCu}\\text{ g}`,
            },
          ],
        };
      }
      const massZn = round2(molMetal * 65);
      return {
        id: uid('2-2'),
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'مولّد تصادفی شیمی ۱۲',
        prompt: `در سلول گالوانی روی ـ مس ($\\text{Zn} - \\text{Cu}$)، اگر $${molE}\\text{ mol}$ الکترون از مدار بیرونی عبور کند، جرم تیغه آند ($\\text{Zn}$ با جرم مولی $65\\text{ g/mol}$) چند گرم کاهش می‌یابد؟`,
        numericAnswer: massZn,
        tolerance: 0.02,
        unit: 'g',
        hint: 'در آند داریم $\\text{Zn}(s) \\rightarrow \\text{Zn}^{2+} + 2e^-$؛ پس به ازای هر ۲ مول الکترون، ۱ مول روی اکسایش می‌یابد.',
        solutionSteps: [
          {
            text: 'نیم‌واکنش اکسایش در آند:',
            tex: `\\text{Zn}(s) \\rightarrow \\text{Zn}^{2+}(aq) + 2e^-`,
          },
          {
            text: 'محاسبه جرم روی مصرف‌شده:',
            tex: `n(\\text{Zn}) = \\frac{${molE}}{2} = ${molMetal}\\text{ mol} \\Rightarrow \\Delta m = ${molMetal} \\times 65 = ${massZn}\\text{ g}`,
          },
        ],
      };
    }

    /* =========================================================================
       2-3: Cell EMF from Standard Reduction Potentials
       ========================================================================= */
    case '2-3': {
      const electrodes = [
        { sym: '\\text{Mg}', e0: -2.37 },
        { sym: '\\text{Al}', e0: -1.66 },
        { sym: '\\text{Zn}', e0: -0.76 },
        { sym: '\\text{Fe}', e0: -0.44 },
        { sym: '\\text{Ni}', e0: -0.25 },
        { sym: '\\text{Cu}', e0: 0.34 },
        { sym: '\\text{Ag}', e0: 0.80 },
      ];
      const i1 = randInt(0, 4);
      const i2 = randInt(i1 + 1, electrodes.length - 1);
      const anode = electrodes[i1];
      const cathode = electrodes[i2];
      const emf = round2(cathode.e0 - anode.e0);
      return {
        id: uid('2-3'),
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'مولّد تصادفی شیمی ۱۲',
        prompt: `یک سلول گالوانی با دو نیم‌سلول استاندارد $${anode.sym}$ ($E^\\circ = ${anode.e0}\\text{ V}$) و $${cathode.sym}$ ($E^\\circ = ${cathode.e0 > 0 ? '+' : ''}${cathode.e0}\\text{ V}$) ساخته‌ایم. نیروی الکتروموتوری استاندارد این سلول ($\\text{emf}$) چند ولت است؟`,
        numericAnswer: emf,
        tolerance: 0.02,
        unit: 'V',
        hint: 'نیم‌سلول با $E^\\circ$ بزرگ‌تر کاتد و نیم‌سلول با $E^\\circ$ کوچک‌تر آند است و $\\text{emf} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}}$.',
        solutionSteps: [
          {
            text: `چون $${cathode.e0} > ${anode.e0}$، الکترود $${cathode.sym}$ کاتد و الکترود $${anode.sym}$ آند است.`,
          },
          {
            text: 'محاسبه نیروی الکتروموتوری سلول:',
            tex: `\\text{emf} = E^\\circ_{\\text{cathode}} - E^\\circ_{\\text{anode}} = (${cathode.e0}) - (${anode.e0}) = ${emf}\\text{ V}`,
          },
        ],
      };
    }

    /* =========================================================================
       2-4: Hydrogen-Oxygen Fuel Cell Stoichiometry
       ========================================================================= */
    case '2-4': {
      const molH2 = pick([0.5, 1, 1.5, 2, 2.5, 3]);
      const askWater = Math.random() < 0.5;
      if (askWater) {
        const massH2O = round2(molH2 * 18);
        return {
          id: uid('2-4'),
          type: 'numeric',
          difficulty: 'کنکوری',
          source: 'مولّد تصادفی شیمی ۱۲',
          prompt: `در یک سلول سوختی هیدروژن ـ اکسیژن، به ازای مصرف کامل $${molH2}\\text{ mol}$ گاز هیدروژن ($\\text{H}_2$)، چند گرم آب ($\\text{H}_2\\text{O}$ با جرم مولی $18\\text{ g/mol}$) تولید می‌شود؟`,
          numericAnswer: massH2O,
          tolerance: 0.02,
          unit: 'g',
          hint: 'واکنش کلی سلول سوختی $2\\text{H}_2 + \\text{O}_2 \\rightarrow 2\\text{H}_2\\text{O}$ است؛ یعنی مول آب تولیدی برابر مول $\\text{H}_2$ مصرفی است.',
          solutionSteps: [
            {
              text: 'معادله کلی سلول سوختی هیدروژن ـ اکسیژن:',
              tex: `2\\text{H}_2(g) + \\text{O}_2(g) \\rightarrow 2\\text{H}_2\\text{O}(l)`,
            },
            {
              text: 'محاسبه جرم آب تولیدی:',
              tex: `n(\\text{H}_2\\text{O}) = n(\\text{H}_2) = ${molH2}\\text{ mol} \\Rightarrow m = ${molH2} \\times 18 = ${massH2O}\\text{ g}`,
            },
          ],
        };
      }
      const molE = round2(2 * molH2);
      return {
        id: uid('2-4'),
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'مولّد تصادفی شیمی ۱۲',
        prompt: `در سلول سوختی هیدروژن ـ اکسیژن، به ازای مصرف $${molH2}\\text{ mol}$ گاز هیدروژن ($\\text{H}_2$) در آند، چند مول الکترون در مدار بیرونی مبادله می‌شود؟`,
        numericAnswer: molE,
        tolerance: 0.02,
        unit: 'mol',
        hint: 'در آند داریم $\\text{H}_2 \\rightarrow 2\\text{H}^+ + 2e^-$؛ هر مول $\\text{H}_2$ معادل ۲ مول الکترون آزاد می‌کند.',
        solutionSteps: [
          {
            text: 'نیم‌واکنش آند در سلول سوختی:',
            tex: `\\text{H}_2(g) \\rightarrow 2\\text{H}^+(aq) + 2e^-`,
          },
          {
            text: 'محاسبه مول الکترون مبادله‌شده:',
            tex: `n(e^-) = 2 \\times ${molH2} = ${molE}\\text{ mol}`,
          },
        ],
      };
    }

    /* =========================================================================
       2-5: Electrolysis (Water / Molten NaCl / Hall Process)
       ========================================================================= */
    case '2-5': {
      const mode = pick(['water', 'nacl', 'hall']);
      if (mode === 'water') {
        const volO2 = pick([1.12, 2.24, 3.36, 4.48, 5.6]);
        const volH2 = round2(2 * volO2);
        return {
          id: uid('2-5'),
          type: 'numeric',
          difficulty: 'تمرین کتاب',
          source: 'مولّد تصادفی شیمی ۱۲',
          prompt: `در برقکافت آب، اگر در آند $${volO2}\\text{ L}$ گاز اکسیژن در شرایط $\\text{STP}$ تولید شود، در کاتد چند لیتر گاز هیدروژن در همین شرایط آزاد می‌شود؟`,
          numericAnswer: volH2,
          tolerance: 0.02,
          unit: 'L',
          hint: 'در برقکافت آب ($2\\text{H}_2\\text{O} \\rightarrow 2\\text{H}_2 + \\text{O}_2$)، حجم گاز هیدروژن تولیدی دقیقاً ۲ برابر حجم گاز اکسیژن است.',
          solutionSteps: [
            {
              text: 'معادله برقکافت آب:',
              tex: `2\\text{H}_2\\text{O}(l) \\rightarrow 2\\text{H}_2(g) + \\text{O}_2(g)`,
            },
            {
              text: 'نسبت حجمی گازها برابر نسبت مولی است:',
              tex: `V(\\text{H}_2) = 2 \\times V(\\text{O}_2) = 2 \\times ${volO2} = ${volH2}\\text{ L}`,
            },
          ],
        };
      } else if (mode === 'nacl') {
        const molE = pick([0.5, 1, 2, 3, 4]);
        const massNa = round2(molE * 23);
        return {
          id: uid('2-5'),
          type: 'numeric',
          difficulty: 'کنکوری',
          source: 'مولّد تصادفی شیمی ۱۲',
          prompt: `در برقکافت سدیم کلرید مذاب ($\\text{NaCl}(l)$)، با عبور $${molE}\\text{ mol}$ الکترون از سلول الکترولیتی، چند گرم فلز سدیم ($M = 23\\text{ g/mol}$) در کاتد تهیه می‌شود؟`,
          numericAnswer: massNa,
          tolerance: 0.02,
          unit: 'g',
          hint: 'در کاتد داریم $\\text{Na}^+ + e^- \\rightarrow \\text{Na}(l)$؛ هر ۱ مول الکترون، ۱ مول سدیم تولید می‌کند.',
          solutionSteps: [
            {
              text: 'نیم‌واکنش کاهش در کاتد:',
              tex: `\\text{Na}^+(l) + e^- \\rightarrow \\text{Na}(l)`,
            },
            {
              text: 'محاسبه جرم سدیم تولیدی:',
              tex: `m(\\text{Na}) = ${molE} \\times 23 = ${massNa}\\text{ g}`,
            },
          ],
        };
      } else {
        const molE = pick([3, 6, 9, 12]);
        const massAl = round2((molE / 3) * 27);
        return {
          id: uid('2-5'),
          type: 'numeric',
          difficulty: 'کنکوری',
          source: 'مولّد تصادفی شیمی ۱۲',
          prompt: `در فرایند هال برای تولید آلومینیم ($\\text{Al}^{3+} + 3e^- \\rightarrow \\text{Al}$)، با عبور $${molE}\\text{ mol}$ الکترون، چند گرم فلز آلومینیم ($M = 27\\text{ g/mol}$) در کاتد تولید می‌شود؟`,
          numericAnswer: massAl,
          tolerance: 0.02,
          unit: 'g',
          hint: 'به ازای هر ۳ مول الکترون، ۱ مول فلز آلومینیم تولید می‌شود.',
          solutionSteps: [
            {
              text: 'محاسبه مول آلومینیم:',
              tex: `n(\\text{Al}) = \\frac{${molE}}{3} = ${molE / 3}\\text{ mol}`,
            },
            {
              text: 'تبدیل به جرم:',
              tex: `m(\\text{Al}) = ${molE / 3} \\times 27 = ${massAl}\\text{ g}`,
            },
          ],
        };
      }
    }

    /* =========================================================================
       3-2: Molecular Geometry & Electron Domains (VSEPR)
       ========================================================================= */
    case '3-2': {
      const mols = [
        { tex: '\\text{CO}_2', domains: 2, angle: 180, shape: 'خطی', polar: 'ناقطبی' },
        { tex: '\\text{SO}_3', domains: 3, angle: 120, shape: 'مثلث مسطح', polar: 'ناقطبی' },
        { tex: '\\text{CH}_4', domains: 4, angle: 109.5, shape: 'چهاروجهی', polar: 'ناقطبی' },
        { tex: '\\text{HCN}', domains: 2, angle: 180, shape: 'خطی', polar: 'قطبی' },
        { tex: '\\text{CH}_2\\text{O}', domains: 3, angle: 120, shape: 'مثلث مسطح', polar: 'قطبی' },
        { tex: '\\text{H}_2\\text{O}', domains: 4, angle: 104.5, shape: 'خمیده', polar: 'قطبی' },
        { tex: '\\text{NH}_3', domains: 4, angle: 107, shape: 'هرم مثلث‌القاعده', polar: 'قطبی' },
      ];
      const item = pick(mols);
      return {
        id: uid('3-2'),
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'مولّد تصادفی شیمی ۱۲',
        prompt: `شمار کل قلمروهای الکترونی (پیوندی + ناپیوندی) اطراف اتم مرکزی در مولکول $${item.tex}$ چند است؟`,
        numericAnswer: item.domains,
        tolerance: 0.01,
        unit: '',
        hint: 'هر پیوند (یگانه، دوگانه یا سه‌گانه) یک قلمرو الکترونی و هر جفت الکترون ناپیوندی روی اتم مرکزی نیز یک قلمرو الکترونی محسوب می‌شود.',
        solutionSteps: [
          {
            text: `مولکول $${item.tex}$ دارای شکل هندسی **${item.shape}** (زاویه حدود $${item.angle}^\\circ$ و ماهیت **${item.polar}**) بوده و اطراف اتم مرکزی آن دقیقاً $${item.domains}$ قلمرو الکترونی وجود دارد.`,
          },
        ],
      };
    }

    /* =========================================================================
       3-3: Ionic Lattice Energy Comparison (Charge Density)
       ========================================================================= */
    case '3-3': {
      const pairs = [
        {
          a: '\\text{MgO}',
          b: '\\text{NaCl}',
          c: '\\text{KBr}',
          d: '\\text{CsI}',
          ans: 0,
          reason: '$\\text{MgO}$ دارای یون‌های دوظرفیتی ($\\text{Mg}^{2+}, \\text{O}^{2-}$) با شعاع کوچک‌تر است؛ بنابراین بیشترین آنتالپی فروپاشی شبکه و بالاترین نقطه ذوب را دارد.',
        },
        {
          a: '\\text{KF}',
          b: '\\text{NaF}',
          c: '\\text{LiF}',
          d: '\\text{RbF}',
          ans: 2,
          reason: 'در تمام گزینه‌ها بار یون‌ها $+1$ و $-1$ است؛ چون کاتیون $\\text{Li}^+$ کوچک‌ترین شعاع یونی را دارد، چگالی بار آن بیشترین بوده و $\\text{LiF}$ بیشترین انرژی شبکه را دارد.',
        },
        {
          a: '\\text{CaO}',
          b: '\\text{MgO}',
          c: '\\text{BaO}',
          d: '\\text{SrO}',
          ans: 1,
          reason: 'همه اکسیدهای گروه ۲ دارای یون‌های $+2$ و $-2$ هستند؛ هرچه شعاع کاتیون کوچک‌تر باشد انرژی شبکه بیشتر است ($r_{\\text{Mg}^{2+}} < r_{\\text{Ca}^{2+}} < r_{\\text{Sr}^{2+}} < r_{\\text{Ba}^{2+}}$).',
        },
      ];
      const p = pick(pairs);
      return {
        id: uid('3-3'),
        type: 'mcq',
        difficulty: 'کنکوری',
        source: 'مولّد تصادفی شیمی ۱۲',
        prompt: 'در کدام‌یک از جامدهای یونی زیر، آنتالپی فروپاشی شبکه بلور (و در نتیجه نقطه ذوب) **بیشتر** است؟',
        options: [
          { label: '', tex: p.a },
          { label: '', tex: p.b },
          { label: '', tex: p.c },
          { label: '', tex: p.d },
        ],
        correctIndex: p.ans,
        hint: 'آنتالپی فروپاشی شبکه با حاصل‌ضرب بار یون‌ها رابطه مستقیم و با مجموع شعاع یون‌ها رابطه عکس دارد.',
        solutionSteps: [
          {
            text: p.reason,
          },
        ],
      };
    }

    /* =========================================================================
       4-1: Activation Energy & Delta H Relationship
       ========================================================================= */
    case '4-1': {
      const eaFwd = randInt(50, 140);
      const eaRev = randInt(60, 180);
      const dH = eaFwd - eaRev;
      const askDH = Math.random() < 0.5;
      if (askDH) {
        return {
          id: uid('4-1'),
          type: 'numeric',
          difficulty: 'کنکوری',
          source: 'مولّد تصادفی شیمی ۱۲',
          prompt: `اگر انرژی فعال‌سازی واکنش رفت برابر $${eaFwd}\\text{ kJ}$ و انرژی فعال‌سازی واکنش برگشت برابر $${eaRev}\\text{ kJ}$ باشد، آنتالپی واکنش رفت ($\\Delta H$) چند کیلوژول است؟ (با علامت بنویسید)`,
          numericAnswer: dH,
          tolerance: 0.01,
          unit: 'kJ',
          hint: 'همواره رابطه $\\Delta H = E_{a,\\text{رفت}} - E_{a,\\text{برگشت}}$ برقرار است.',
          solutionSteps: [
            {
              text: 'رابطه آنتالپی با انرژی‌های فعال‌سازی رفت و برگشت:',
              tex: `\\Delta H = E_{a,\\text{رفت}} - E_{a,\\text{برگشت}} = ${eaFwd} - ${eaRev} = ${dH}\\text{ kJ}`,
            },
          ],
        };
      }
      const drop = pick([15, 20, 25, 30]);
      const eaFwdCat = eaFwd - drop;
      const eaRevCat = eaRev - drop;
      return {
        id: uid('4-1'),
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'مولّد تصادفی شیمی ۱۲',
        prompt: `در یک واکنش برگشت‌پذیر، $E_{a,\\text{رفت}} = ${eaFwd}\\text{ kJ}$ و $E_{a,\\text{برگشت}} = ${eaRev}\\text{ kJ}$ است. اگر افزودن کاتالیزگر، انرژی فعال‌سازی رفت را به $${eaFwdCat}\\text{ kJ}$ کاهش دهد، انرژی فعال‌سازی برگشت در حضور کاتالیزگر چند کیلوژول می‌شود؟`,
        numericAnswer: eaRevCat,
        tolerance: 0.01,
        unit: 'kJ',
        hint: 'کاتالیزگر انرژی فعال‌سازی رفت و برگشت را دقیقاً به یک اندازه کاهش می‌دهد و $\\Delta H$ را تغییر نمی‌دهد.',
        solutionSteps: [
          {
            text: 'میزان کاهش انرژی فعال‌سازی توسط کاتالیزگر:',
            tex: `\\Delta E_a = ${eaFwd} - ${eaFwdCat} = ${drop}\\text{ kJ}`,
          },
          {
            text: 'کاهش همان مقدار از انرژی فعال‌سازی برگشت:',
            tex: `E'_{a,\\text{برگشت}} = ${eaRev} - ${drop} = ${eaRevCat}\\text{ kJ}`,
          },
        ],
      };
    }

    /* =========================================================================
       4-2: Equilibrium Constant K Calculation
       ========================================================================= */
    case '4-2': {
      // A(g) + B(g) <=> 2C(g)  OR  N2 + 3H2 <=> 2NH3
      const mode = Math.random() < 0.5 ? 'simple' : 'haber';
      if (mode === 'simple') {
        const V = pick([1, 2]);
        const nA = pick([0.4, 0.5, 0.8, 1.0]);
        const nB = pick([0.5, 1.0]);
        const nC = pick([1.0, 2.0]);
        const cA = nA / V;
        const cB = nB / V;
        const cC = nC / V;
        const K = round2((cC * cC) / (cA * cB));
        return {
          id: uid('4-2'),
          type: 'numeric',
          difficulty: 'کنکوری',
          source: 'مولّد تصادفی شیمی ۱۲',
          prompt: `در ظرفی به حجم $${V}\\text{ L}$ در حالت تعادل واکنش $\\text{A}(g) + \\text{B}(g) \\rightleftharpoons 2\\text{C}(g)$، مقدار $${nA}\\text{ mol}$ از $\\text{A}$، $${nB}\\text{ mol}$ از $\\text{B}$ و $${nC}\\text{ mol}$ از $\\text{C}$ وجود دارد. مقدار ثابت تعادل ($K$) را حساب کنید.`,
          numericAnswer: K,
          tolerance: 0.02,
          unit: '',
          hint: 'غلظت مولی هر گاز ($n/V$) را در رابطه $K = \\frac{[\\text{C}]^2}{[\\text{A}][\\text{B}]}$ قرار دهید.',
          solutionSteps: [
            {
              text: 'نوشتن عبارت ثابت تعادل و محاسبه غلظت‌ها:',
              tex: `[\\text{A}]=${cA},\\quad [\\text{B}]=${cB},\\quad [\\text{C}]=${cC}\\text{ mol/L}`,
            },
            {
              text: 'محاسبه مقدار $K$:',
              tex: `K = \\frac{(${cC})^2}{${cA} \\times ${cB}} = ${K}`,
            },
          ],
        };
      }
      const cN2 = pick([0.5, 1, 2]);
      const cH2 = pick([0.5, 1, 2]);
      const cNH3 = pick([1, 2, 4]);
      const K = round2((cNH3 * cNH3) / (cN2 * Math.pow(cH2, 3)));
      return {
        id: uid('4-2'),
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'مولّد تصادفی شیمی ۱۲',
        prompt: `در تعادل فرایند هابر $\\text{N}_2(g) + 3\\text{H}_2(g) \\rightleftharpoons 2\\text{NH}_3(g)$، غلظت‌های تعادلی $[\\text{N}_2]=${cN2}\\text{ M}$، $[\\text{H}_2]=${cH2}\\text{ M}$ و $[\\text{NH}_3]=${cNH3}\\text{ M}$ است. مقدار ثابت تعادل $K$ چقدر است؟`,
        numericAnswer: K,
        tolerance: 0.02,
        unit: '',
        hint: 'در عبارت $K = \\frac{[\\text{NH}_3]^2}{[\\text{N}_2][\\text{H}_2]^3}$ ضرایب استوکیومتری به توان می‌رسند.',
        solutionSteps: [
          {
            text: 'جایگذاری غلظت‌های تعادلی در رابطه $K$:',
            tex: `K = \\frac{(${cNH3})^2}{(${cN2})(${cH2})^3} = \\frac{${cNH3 * cNH3}}{${cN2 * Math.pow(cH2, 3)}} = ${K}`,
          },
        ],
      };
    }

    /* =========================================================================
       4-3: Le Chatelier's Principle & K Behavior
       ========================================================================= */
    case '4-3': {
      const scenarios = [
        {
          prompt:
            'در تعادل گرماده $\\text{N}_2(g) + 3\\text{H}_2(g) \\rightleftharpoons 2\\text{NH}_3(g) + 92\\text{ kJ}$، اگر **حجم ظرف را در دمای ثابت کاهش دهیم**، تعادل به کدام سمت جابه‌جا می‌شود و مقدار $K$ چه تغییری می‌کند؟',
          options: [
            { label: 'به سمت رفت (فراورده‌ها) و $K$ ثابت می‌ماند' },
            { label: 'به سمت برگشت (واکنش‌دهنده‌ها) و $K$ کاهش می‌یابد' },
            { label: 'به سمت رفت و $K$ افزایش می‌یابد' },
            { label: 'تعادل جابه‌جا نمی‌شود و $K$ ثابت می‌ماند' },
          ],
          correctIndex: 0,
          hint: 'کاهش حجم فشار را زیاد می‌کند (به سمت مول گازی کمتر) و $K$ فقط به دما وابسته است.',
          step: 'مجموع ضرایب گازی سمت چپ $1+3=4$ و سمت راست $2$ است. با کاهش حجم (افزایش فشار)، سامانه به سمت مول گازی کمتر (رفت) جابه‌جا می‌شود. چون دما ثابت است، مقدار $K$ تغییر نمی‌کند.',
        },
        {
          prompt:
            'در تعادل گرماده $2\\text{SO}_2(g) + \\text{O}_2(g) \\rightleftharpoons 2\\text{SO}_3(g)\\;(\\Delta H < 0)$، اگر **دمای سامانه را افزایش دهیم**، چه رخ می‌دهد؟',
          options: [
            { label: 'تعادل به سمت برگشت جابه‌جا شده و مقدار $K$ کاهش می‌یابد' },
            { label: 'تعادل به سمت رفت جابه‌جا شده و مقدار $K$ افزایش می‌یابد' },
            { label: 'تعادل به سمت برگشت جابه‌جا شده و مقدار $K$ ثابت می‌ماند' },
            { label: 'تعادل به سمت رفت جابه‌جا شده و مقدار $K$ کاهش می‌یابد' },
          ],
          correctIndex: 0,
          hint: 'در واکنش گرماده، گرما در سمت فراورده‌هاست؛ افزایش دما تعادل را به سمت برگشت (گرماگیر) می‌راند.',
          step: 'افزایش دما در واکنش گرماده باعث جابه‌جایی تعادل به سمت برگشت (مصرف گرما)، کاهش غلظت فراورده و افزایش واکنش‌دهنده‌ها می‌شود؛ در نتیجه ثابت تعادل $K$ کاهش می‌یابد.',
        },
        {
          prompt:
            'در تعادل گرماگیر $\\text{N}_2\\text{O}_4(g) + 58\\text{ kJ} \\rightleftharpoons 2\\text{NO}_2(g)$، اگر **دمای سامانه را افزایش دهیم**، کدام نتیجه درست است؟',
          options: [
            { label: 'تعادل به سمت رفت جابه‌جا می‌شود و مقدار $K$ افزایش می‌یابد' },
            { label: 'تعادل به سمت برگشت جابه‌جا می‌شود و مقدار $K$ کاهش می‌یابد' },
            { label: 'تعادل به سمت رفت جابه‌جا می‌شود ولی $K$ ثابت می‌ماند' },
            { label: 'هیچ تغییری در غلظت $\\text{NO}_2$ ایجاد نمی‌شود' },
          ],
          correctIndex: 0,
          hint: 'در واکنش گرماگیر، افزایش دما سامانه را در جهت مصرف گرما (رفت) پیش می‌برد.',
          step: 'با افزایش دما در واکنش گرماگیر، تعادل به سمت رفت (تولید $\\text{NO}_2$ بیشتر) جابه‌جا شده و نسبت فراورده به واکنش‌دهنده و در نتیجه مقدار $K$ افزایش می‌یابد.',
        },
      ];
      const sc = pick(scenarios);
      return {
        id: uid('4-3'),
        type: 'mcq',
        difficulty: 'کنکوری',
        source: 'مولّد تصادفی شیمی ۱۲',
        prompt: sc.prompt,
        options: sc.options,
        correctIndex: sc.correctIndex,
        hint: sc.hint,
        solutionSteps: [{ text: sc.step }],
      };
    }

    default:
      return null;
  }
}
