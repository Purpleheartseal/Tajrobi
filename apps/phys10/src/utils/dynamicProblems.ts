import { PracticeQuestion } from '../types/physics';

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

function makeMcqOptions(correct: number, unit: string, multipliers: number[] = [0.5, 2, 4]) {
  const vals = [correct];
  for (const m of multipliers) {
    const v = Number((correct * m).toPrecision(3));
    if (!vals.some((x) => Math.abs(x - v) < 1e-9)) vals.push(v);
  }
  while (vals.length < 4) {
    vals.push(Number((correct * (vals.length + 1.5)).toPrecision(3)));
  }
  const shuffled = vals
    .map((v, i) => ({ v, isCorrect: i === 0, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort);
  const correctIndex = shuffled.findIndex((x) => x.isCorrect);
  return {
    options: shuffled.map((x) => ({
      label: '',
      tex: `${x.v}\\;\\text{${unit}}`,
    })),
    correctIndex,
  };
}

export const DYNAMIC_SUBSECTION_IDS = [
  '1-4',
  '1-5',
  '1-6',
  '2-3',
  '2-4',
  '2-5',
  '3-1',
  '3-2',
  '3-3',
  '3-4',
  '3-5',
  '3-6',
  '3-7',
  '4-1',
  '4-2',
  '4-3',
  '4-4',
  '4-5',
] as const;

export function generateDynamicProblem(subsectionId: string): PracticeQuestion | null {
  const stamp = Date.now() + Math.floor(Math.random() * 10000);

  switch (subsectionId) {
    case '1-4': {
      const kmh = pick([36, 54, 72, 90, 108, 126, 144, 180]);
      const ms = Number((kmh / 3.6).toPrecision(3));
      return {
        id: `dyn-1-4-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی تبدیل زنجیره‌ای سرعت',
        prompt: `تندی خودرویی برابر $${kmh}\\;\\text{km/h}$ است. این تندی در دستگاه بین‌المللی یکاها (برحسب $\\text{m/s}$) چقدر است؟`,
        numericAnswer: ms,
        tolerance: 0.02,
        unit: 'm/s',
        hint: 'در تبدیل زنجیره‌ای، $1\\;\\text{km} = 1000\\;\\text{m}$ و $1\\;\\text{h} = 3600\\;\\text{s}$ است (تقسیم بر $3.6$).',
        solutionSteps: [
          {
            text: 'کاربرد تبدیل زنجیره‌ای:',
            tex: `${kmh}\\;\\frac{\\text{km}}{\\text{h}} \\times \\frac{1000\\;\\text{m}}{1\\;\\text{km}} \\times \\frac{1\\;\\text{h}}{3600\\;\\text{s}} = \\frac{${kmh}}{3.6} = ${ms}\\;\\text{m/s}`,
          },
        ],
      };
    }

    case '1-5': {
      const base = pick([12.4, 15.2, 18.6, 22.0, 25.5]);
      const t1 = Number((base - 0.1).toFixed(1));
      const t2 = Number((base + 0.1).toFixed(1));
      const t3 = base;
      const t4 = base;
      const outlier = Number((base + pick([4.7, 5.4, 6.2])).toFixed(1));
      return {
        id: `dyn-1-5-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی میانگین‌گیری و حذف داده پرت',
        prompt: `طول جسمی با خط‌کش میلی‌متری ۵ بار اندازه‌گیری شده و اعداد $${t1}\\;\\text{cm}$، $${t2}\\;\\text{cm}$، $${outlier}\\;\\text{cm}$، $${t3}\\;\\text{cm}$ و $${t4}\\;\\text{cm}$ به دست آمده است. نتیجه صحیح گزارش طول جسم چند سانتی‌متر است؟`,
        numericAnswer: base,
        tolerance: 0.01,
        unit: 'cm',
        hint: 'ابتدا داده پرت را حذف کنید و سپس از ۴ داده سازگار میانگین بگیرید.',
        solutionSteps: [
          { text: `عدد $${outlier}\\;\\text{cm}$ داده پرت است و از میانگین‌گیری حذف می‌شود.` },
          {
            text: 'میانگین ۴ داده معتبر:',
            tex: `\\bar{L} = \\frac{${t1} + ${t2} + ${t3} + ${t4}}{4} = ${base}\\;\\text{cm}`,
          },
        ],
      };
    }

    case '1-6': {
      const variant = pick(['cavity', 'alloy']);
      if (variant === 'cavity') {
        const rho = pick([5, 8, 9, 10]);
        const vReal = pick([40, 50, 60, 80]);
        const vCav = pick([10, 15, 20, 25, 30]);
        const vApp = vReal + vCav;
        const mass = rho * vReal;
        return {
          id: `dyn-1-6-${stamp}`,
          type: 'numeric',
          difficulty: 'کنکوری',
          source: 'تمرین تصادفی تشخیص حفره در فلز',
          prompt: `جرم قطعه فلزی به حجم ظاهری $${vApp}\\;\\text{cm}^3$ برابر $${mass}\\;\\text{g}$ است. اگر چگالی فلز خالص سازنده آن $${rho}\\;\\text{g/cm}^3$ باشد، حجم حفره خالی درون قطعه چند $\\text{cm}^3$ است؟`,
          numericAnswer: vCav,
          tolerance: 0.02,
          unit: 'cm³',
          hint: 'حجم واقعی فلز برابر $m/\\rho$ است و تفاوت آن با حجم ظاهری برابر حجم حفره است.',
          solutionSteps: [
            { text: 'حجم واقعی فلز:', tex: `V_{\\text{فلز}} = \\frac{${mass}}{${rho}} = ${vReal}\\;\\text{cm}^3` },
            { text: 'حجم حفره:', tex: `V_{\\text{حفره}} = ${vApp} - ${vReal} = ${vCav}\\;\\text{cm}^3` },
          ],
        };
      } else {
        const pairs = [
          [4, 12, 6],
          [6, 12, 8],
          [3, 6, 4],
          [10, 15, 12],
        ];
        const [r1, r2, ans] = pick(pairs);
        return {
          id: `dyn-1-6-${stamp}`,
          type: 'numeric',
          difficulty: 'کنکوری',
          source: 'تمرین تصادفی چگالی آلیاژ (جرم برابر)',
          prompt: `آلیاژی از **جرم‌های برابر** دو فلز با چگالی‌های $\\rho_1 = ${r1}\\;\\text{g/cm}^3$ و $\\rho_2 = ${r2}\\;\\text{g/cm}^3$ (بدون تغییر حجم) ساخته شده است. چگالی این آلیاژ چند $\\text{g/cm}^3$ است؟`,
          numericAnswer: ans,
          tolerance: 0.02,
          unit: 'g/cm³',
          hint: 'برای جرم‌های برابر از میانگین همساز $\\rho = \\frac{2\\rho_1\\rho_2}{\\rho_1+\\rho_2}$ استفاده کنید.',
          solutionSteps: [
            {
              text: 'چگالی مخلوط هم‌جرم:',
              tex: `\\rho = \\frac{2\\rho_1\\rho_2}{\\rho_1 + \\rho_2} = \\frac{2(${r1})(${r2})}{${r1} + ${r2}} = ${ans}\\;\\text{g/cm}^3`,
            },
          ],
        };
      }
    }

    case '2-3': {
      const variant = pick(['utube', 'pascal', 'depth']);
      if (variant === 'utube') {
        const rho1 = pick([800, 1000, 1200]);
        const h1 = pick([15, 20, 25, 30]);
        const rho2 = pick([600, 1000, 1500]);
        const h2 = Number(((rho1 * h1) / rho2).toPrecision(3));
        return {
          id: `dyn-2-3-${stamp}`,
          type: 'numeric',
          difficulty: 'کنکوری',
          source: 'تمرین تصادفی لوله U شکل',
          prompt: `در دو شاخه یک لوله U شکل باز، دو مایع مخلوط‌نشدنی به چگالی‌های $\\rho_1 = ${rho1}\\;\\text{kg/m}^3$ و $\\rho_2 = ${rho2}\\;\\text{kg/m}^3$ در تعادل هستند. اگر ارتفاع مایع اول بالای تراز مشترک $${h1}\\;\\text{cm}$ باشد، ارتفاع مایع دوم بالای همان تراز چند سانتی‌متر است؟`,
          numericAnswer: h2,
          tolerance: 0.02,
          unit: 'cm',
          hint: 'در تراز مشترک، فشار دو شاخه برابر است: $\\rho_1 h_1 = \\rho_2 h_2$.',
          solutionSteps: [
            { text: 'برابری فشار در خط هم‌تراز:', tex: `${rho1} \\times ${h1} = ${rho2} \\times h_2 \\Rightarrow h_2 = ${h2}\\;\\text{cm}` },
          ],
        };
      } else if (variant === 'pascal') {
        const k = pick([3, 4, 5, 6]);
        const r1 = pick([2, 3, 4]);
        const r2 = r1 * k;
        const f1 = pick([200, 300, 500]);
        const f2 = f1 * k * k;
        return {
          id: `dyn-2-3-${stamp}`,
          type: 'numeric',
          difficulty: 'کنکوری',
          source: 'تمرین تصادفی بالابر هیدرولیکی (اصل پاسکال)',
          prompt: `در یک بالابر هیدرولیکی، شعاع پیستون کوچک $${r1}\\;\\text{cm}$ و شعاع پیستون بزرگ $${r2}\\;\\text{cm}$ است. اگر بر پیستون کوچک نیروی $${f1}\\;\\text{N}$ وارد کنیم، حداکثر چه وزنی (برحسب نیوتون) روی پیستون بزرگ هم‌تراز نگه داشته می‌شود؟`,
          numericAnswer: f2,
          tolerance: 0.02,
          unit: 'N',
          hint: 'نیرو با مربع شعاع پیستون نسبت مستقیم دارد: $F_2 = F_1 (r_2/r_1)^2$.',
          solutionSteps: [
            { text: 'اصل پاسکال در بالابر هیدرولیکی:', tex: `F_2 = F_1 \\left(\\frac{r_2}{r_1}\\right)^2 = ${f1} \\times (${k})^2 = ${f2}\\;\\text{N}` },
          ],
        };
      } else {
        const rho = pick([1000, 1020, 1200]);
        const h = pick([5, 8, 10, 15, 20]);
        const pKpa = Number((100 + (rho * 10 * h) / 1000).toPrecision(4));
        return {
          id: `dyn-2-3-${stamp}`,
          type: 'numeric',
          difficulty: 'تمرین کتاب',
          source: 'تمرین تصادفی فشار کل در عمق مایع',
          prompt: `فشار کل (مطلق) در عمق $${h}\\;\\text{m}$ از سطح آزاد مایعی با چگالی $${rho}\\;\\text{kg/m}^3$ چند کیلوپاسکال ($\\text{kPa}$) است؟ ($P_0 = 100\\;\\text{kPa}$ و $g = 10\\;\\text{N/kg}$)`,
          numericAnswer: pKpa,
          tolerance: 0.02,
          unit: 'kPa',
          hint: 'از رابطه $P = P_0 + \\rho g h$ استفاده کرده و نتیجه را برحسب کیلوپاسکال بنویسید.',
          solutionSteps: [
            { text: 'محاسبه فشار کل:', tex: `P = 100\\;\\text{kPa} + \\frac{${rho} \\times 10 \\times ${h}}{1000}\\;\\text{kPa} = ${pKpa}\\;\\text{kPa}` },
          ],
        };
      }
    }

    case '2-4': {
      const wAir = pick([15, 20, 25, 30]);
      const fb = pick([4, 5, 6, 8]);
      const wApp = wAir - fb;
      const volCm3 = fb * 100; // since Fb = 1000 * V * 10 => V(m3) = Fb * 1e-4 = Fb * 100 cm3
      return {
        id: `dyn-2-4-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی اصل ارشمیدس و وزن ظاهری',
        prompt: `وزن جسمی در هوا $${wAir}\\;\\text{N}$ و هنگام غوطه‌وری کامل در آب ($\\rho = 1000\\;\\text{kg/m}^3$) برابر $${wApp}\\;\\text{N}$ است ($g = 10\\;\\text{N/kg}$). حجم این جسم چند سانتی‌متر مکعب ($\\text{cm}^3$) است؟`,
        numericAnswer: volCm3,
        tolerance: 0.02,
        unit: 'cm³',
        hint: 'نیروی شناوری برابر $F_b = W - W_{\\text{ظاهری}}$ است و از $F_b = \\rho_{\\text{آب}} V g$ حجم به دست می‌آید.',
        solutionSteps: [
          { text: 'نیروی شناوری:', tex: `F_b = ${wAir} - ${wApp} = ${fb}\\;\\text{N}` },
          { text: 'محاسبه حجم جسم:', tex: `V = \\frac{${fb}}{1000 \\times 10} = ${fb} \\times 10^{-4}\\;\\text{m}^3 = ${volCm3}\\;\\text{cm}^3` },
        ],
      };
    }

    case '2-5': {
      const k = pick([2, 3, 4, 5]);
      const v1 = pick([0.5, 1.0, 1.5, 2.0]);
      const v2 = Number((v1 * k * k).toPrecision(3));
      const { options, correctIndex } = makeMcqOptions(v2, 'm/s', [1 / k, 0.5, 2]);
      return {
        id: `dyn-2-5-${stamp}`,
        type: 'mcq',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی معادله پیوستگی',
        prompt: `آب به صورت لایه‌ای و پایا با تندی $${v1}\\;\\text{m/s}$ در لوله‌ای افقی جریان دارد. اگر در بخشی از مسیر، قطر لوله به $\\frac{1}{${k}}$ کاهش یابد، تندی آب در بخش باریک چند متر بر ثانیه می‌شود؟`,
        options,
        correctIndex,
        hint: `با $\\frac{1}{${k}}$ شدن قطر، مساحت مقطع $\\frac{1}{${k * k}}$ می‌شود؛ پس طبق $A_1 v_1 = A_2 v_2$ تندی ${k * k} برابر می‌شود.`,
        solutionSteps: [
          { text: 'معادله پیوستگی برای لوله دایره‌ای:', tex: `v_2 = v_1 \\left(\\frac{d_1}{d_2}\\right)^2 = ${v1} \\times (${k})^2 = ${v2}\\;\\text{m/s}` },
        ],
      };
    }

    case '3-1': {
      const m = pick([400, 600, 800, 1000, 1200]);
      const vMs = pick([10, 15, 20, 25]);
      const vKmh = Math.round(vMs * 3.6);
      const kKj = Number(((0.5 * m * vMs * vMs) / 1000).toPrecision(4));
      return {
        id: `dyn-3-1-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی انرژی جنبشی خودرو',
        prompt: `خودرویی به جرم $${m}\\;\\text{kg}$ با تندی $${vKmh}\\;\\text{km/h}$ در حال حرکت است. انرژی جنبشی آن چند کیلوژول ($\\text{kJ}$) است؟`,
        numericAnswer: kKj,
        tolerance: 0.02,
        unit: 'kJ',
        hint: 'تندی را با تقسیم بر $3.6$ به $\\text{m/s}$ تبدیل کرده و در $K = \\frac{1}{2}mv^2$ قرار دهید.',
        solutionSteps: [
          { text: 'تبدیل تندی:', tex: `v = \\frac{${vKmh}}{3.6} = ${vMs}\\;\\text{m/s}` },
          { text: 'محاسبه انرژی جنبشی:', tex: `K = \\frac{1}{2}(${m})(${vMs})^2 = ${kKj}\\;\\text{kJ}` },
        ],
      };
    }

    case '3-2': {
      const F = pick([80, 100, 120, 160, 200]);
      const d = pick([5, 8, 10, 12]);
      const fk = pick([10, 15, 20, 25]);
      const wF = F * 0.5 * d; // cos 60° = 0.5
      const wFk = -fk * d;
      const wTot = wF + wFk;
      return {
        id: `dyn-3-2-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی کار نیروی ثابت مایل و کار کل',
        prompt: `جعبه‌ای روی سطح افقی با نیروی ثابت $F = ${F}\\;\\text{N}$ در زاویه $60^\\circ$ نسبت به افق به اندازه $${d}\\;\\text{m}$ کشیده می‌شود. اگر نیروی اصطکاک جنبشی $${fk}\\;\\text{N}$ باشد، کار کل انجام‌شده روی جعبه چند ژول است؟`,
        numericAnswer: wTot,
        tolerance: 0.02,
        unit: 'J',
        hint: '$W_t = F d\\cos 60^\\circ - f_k d$ با $\\cos 60^\\circ = 0.5$.',
        solutionSteps: [
          { text: 'کار نیروی کشنده:', tex: `W_F = (${F})(0.5)(${d}) = +${wF}\\;\\text{J}` },
          { text: 'کار اصطکاک و کار کل:', tex: `W_f = -(${fk})(${d}) = ${wFk}\\;\\text{J} \\Rightarrow W_t = ${wF} + (${wFk}) = ${wTot}\\;\\text{J}` },
        ],
      };
    }

    case '3-3': {
      const m = pick([800, 1000, 1200, 1500]);
      const v1 = pick([10, 16, 20, 24]);
      const d = pick([20, 25, 40, 50]);
      const f = Number(((0.5 * m * v1 * v1) / d).toPrecision(4));
      return {
        id: `dyn-3-3-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی قضیه کار–انرژی (ترمز خودرو)',
        prompt: `خودرویی به جرم $${m}\\;\\text{kg}$ با تندی $${v1}\\;\\text{m/s}$ در جاده افقی حرکت می‌کند و پس از ترمز گرفتن در مسافت $${d}\\;\\text{m}$ متوقف می‌شود. اندازه نیروی متوسط اصطکاک وارد بر خودرو چند نیوتون است؟`,
        numericAnswer: f,
        tolerance: 0.02,
        unit: 'N',
        hint: 'از رابطه $-f d = 0 - \\frac{1}{2} m v_1^2$ استفاده کنید.',
        solutionSteps: [
          { text: 'کاربرد قضیه کار و انرژی جنبشی:', tex: `f = \\frac{m v_1^2}{2d} = \\frac{${m} \\times ${v1}^2}{2 \\times ${d}} = ${f}\\;\\text{N}` },
        ],
      };
    }

    case '3-4': {
      const m = pick([4, 6, 8, 10, 12]);
      const h1 = pick([15, 20, 25, 30]);
      const h2 = pick([5, 8, 10, 12]);
      const wWeight = m * 10 * (h1 - h2);
      return {
        id: `dyn-3-4-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی کار نیروی وزن',
        prompt: `جسمی به جرم $${m}\\;\\text{kg}$ از ارتفاع $${h1}\\;\\text{m}$ به ارتفاع $${h2}\\;\\text{m}$ منتقل می‌شود ($g = 10\\;\\text{m/s}^2$). کار انجام‌شده توسط نیروی وزن روی جسم در این جابه‌جایی چند ژول است؟`,
        numericAnswer: wWeight,
        tolerance: 0.02,
        unit: 'J',
        hint: 'کار نیروی وزن مستقل از مسیر بوده و برابر $W_{\\text{وزن}} = -mg(h_2 - h_1) = mg(h_1 - h_2)$ است.',
        solutionSteps: [
          { text: 'محاسبه کار نیروی وزن:', tex: `W_{\\text{وزن}} = -(${m})(10)(${h2} - ${h1}) = +${wWeight}\\;\\text{J}` },
        ],
      };
    }

    case '3-5': {
      const pairs = [
        [6, 8, 14], // 36 + 20*8 = 196 -> 14
        [0, 20, 20], // 0 + 400 -> 20
        [0, 5, 10], // 100 -> 10
        [8, 1.8, 10], // 64 + 36 = 100 -> 10
        [10, 7.2, 15.62],
        [0, 12.8, 16], // 256 -> 16
      ];
      const [v1, dh, v2] = pick(pairs.slice(0, 4).concat([pairs[5]]));
      const h2 = pick([4, 6, 10]);
      const h1 = Number((h2 + dh).toFixed(1));
      return {
        id: `dyn-3-5-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی پایستگی انرژی مکانیکی',
        prompt: `جسمی بدون اصطکاک از ارتفاع $h_1 = ${h1}\\;\\text{m}$ با تندی اولیه $v_1 = ${v1}\\;\\text{m/s}$ حرکت کرده و به ارتفاع $h_2 = ${h2}\\;\\text{m}$ می‌رسد ($g = 10\\;\\text{m/s}^2$). تندی جسم در ارتفاع $h_2$ چند متر بر ثانیه ($\\text{m/s}$) است؟`,
        numericAnswer: v2,
        tolerance: 0.02,
        unit: 'm/s',
        hint: 'از رابطه $v_2 = \\sqrt{v_1^2 + 2g(h_1 - h_2)}$ استفاده کنید.',
        solutionSteps: [
          {
            text: 'پایستگی انرژی مکانیکی (حذف جرم $m$):',
            tex: `v_2 = \\sqrt{${v1}^2 + 2(10)(${h1} - ${h2})} = \\sqrt{${Math.round(v2 * v2)}} = ${v2}\\;\\text{m/s}`,
          },
        ],
      };
    }

    case '3-6': {
      const m = pick([10, 20, 25, 30]);
      const h1 = pick([20, 30, 40, 50]);
      const v2 = pick([10, 16, 20]);
      const e1 = m * 10 * h1;
      const e2 = 0.5 * m * v2 * v2;
      const lossKj = Number(((e1 - e2) / 1000).toPrecision(4));
      return {
        id: `dyn-3-6-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی کار نیروی مقاومت هوا',
        prompt: `بسته‌ای به جرم $${m}\\;\\text{kg}$ از ارتفاع $${h1}\\;\\text{m}$ از حال سکون رها شده و با تندی $${v2}\\;\\text{m/s}$ به زمین می‌رسد ($g = 10\\;\\text{m/s}^2$). چه مقدار از انرژی مکانیکی بسته (برحسب کیلوژول، $\\text{kJ}$) به انرژی درونی تبدیل شده است؟`,
        numericAnswer: lossKj,
        tolerance: 0.02,
        unit: 'kJ',
        hint: 'افزایش انرژی درونی برابر $E_1 - E_2 = mgh_1 - \\frac{1}{2}mv_2^2$ است.',
        solutionSteps: [
          { text: 'انرژی مکانیکی آغاز و پایان:', tex: `E_1 = (${m})(10)(${h1}) = ${e1}\\;\\text{J}, \\qquad E_2 = \\frac{1}{2}(${m})(${v2})^2 = ${e2}\\;\\text{J}` },
          { text: 'انرژی تلف‌شده:', tex: `\\Delta E_{\\text{int}} = ${e1} - ${e2} = ${e1 - e2}\\;\\text{J} = ${lossKj}\\;\\text{kJ}` },
        ],
      };
    }

    case '3-7': {
      const pInKw = pick([10, 15, 20, 25]);
      const eta = pick([60, 75, 80, 90]);
      const h = pick([10, 15, 20]);
      const pOut = pInKw * 1000 * (eta / 100);
      const liters = Number((pOut / (10 * h)).toPrecision(3));
      return {
        id: `dyn-3-7-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی توان و بازده پمپ آب',
        prompt: `تلمبه‌ای با توان ورودی $${pInKw}\\;\\text{kW}$ و بازده $${eta}\\%$ آب ($\\rho = 1000\\;\\text{kg/m}^3$) را تا ارتفاع $${h}\\;\\text{m}$ بالا می‌فرستد ($g = 10\\;\\text{m/s}^2$). این تلمبه در هر ثانیه چند لیتر آب پمپاژ می‌کند؟`,
        numericAnswer: liters,
        tolerance: 0.02,
        unit: 'L/s',
        hint: 'توان مفید $\\eta P_{\\text{ورودی}}$ برابر $\\frac{m}{t} g h$ است (هر کیلوگرم آب برابر ۱ لیتر است).',
        solutionSteps: [
          { text: 'توان مفید خروجی:', tex: `P_{\\text{مفید}} = ${eta / 100} \\times ${pInKw * 1000} = ${pOut}\\;\\text{W}` },
          { text: 'جرم (و لیتر) آب در هر ثانیه:', tex: `\\frac{m}{t} = \\frac{${pOut}}{10 \\times ${h}} = ${liters}\\;\\text{kg/s} = ${liters}\\;\\text{L/s}` },
        ],
      };
    }

    case '4-1': {
      const c = pick([-20, -10, 15, 20, 35, 45, 60, 85]);
      const f = Number((1.8 * c + 32).toFixed(1));
      return {
        id: `dyn-4-1-${stamp}`,
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'تمرین تصادفی تبدیل سلسیوس به فارنهایت',
        prompt: `دمای جسمی برابر $${c}^\\circ\\text{C}$ است. این دما در مقیاس فارنهایت چند درجه فارنهایت ($^\\circ\\text{F}$) است؟`,
        numericAnswer: f,
        tolerance: 0.02,
        unit: '°F',
        hint: 'از رابطه $F = 1.8\\theta + 32$ استفاده کنید.',
        solutionSteps: [
          { text: 'جایگذاری در رابطه فارنهایت:', tex: `F = 1.8(${c}) + 32 = ${f}^\\circ\\text{F}` },
        ],
      };
    }

    case '4-2': {
      const v1 = pick([100, 200, 250, 400]);
      const dT = pick([25, 40, 50, 80]);
      const alphaGlass = 1e-5; // 3*alpha = 0.3e-4
      const betaLiqNum = pick([4.3, 5.3, 6.3, 8.3]); // × 10^-4
      const overflow = Number((((betaLiqNum - 0.3) * 1e-4) * v1 * dT).toPrecision(3));
      return {
        id: `dyn-4-2-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی سرریز مایع از ظرف شیشه‌ای',
        prompt: `ظرف شیشه‌ای با گنجایش $${v1}\\;\\text{cm}^3$ و ضریب انبساط طولی $\\alpha = 10^{-5}\\;\\text{K}^{-1}$ کاملاً از مایعی با ضریب انبساط حجمی $\\beta = ${betaLiqNum} \\times 10^{-4}\\;\\text{K}^{-1}$ پر شده است. اگر دمای مجموعه را $${dT}^\\circ\\text{C}$ افزایش دهیم، چند $\\text{cm}^3$ مایع سرریز می‌شود؟`,
        numericAnswer: overflow,
        tolerance: 0.02,
        unit: 'cm³',
        hint: 'از رابطه $\\Delta V_{\\text{سرریز}} = (\\beta_{\\text{مایع}} - 3\\alpha_{\\text{ظرف}}) V_1 \\Delta T$ استفاده کنید.',
        solutionSteps: [
          { text: 'ضریب انبساط حجمی ظرف: $3\\alpha = 0.3 \\times 10^{-4}\\;\\text{K}^{-1}$.' },
          {
            text: 'محاسبه حجم سرریز:',
            tex: `\\Delta V_{\\text{سرریز}} = (${betaLiqNum} - 0.3) \\times 10^{-4} \\times ${v1} \\times ${dT} = ${overflow}\\;\\text{cm}^3`,
          },
        ],
      };
    }

    case '4-3': {
      const ratio = pick([2, 3, 4, 5]); // C_water / C_metal
      const t2 = pick([15, 20, 25]);
      const step = pick([5, 10, 15]);
      const tEq = t2 + step;
      const t1 = tEq + ratio * step;
      const m2 = 1; // kg water (C2 = 4200)
      const c1 = Math.round(4200 / ratio);
      return {
        id: `dyn-4-3-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی دمای تعادل گرمایی',
        prompt: `قطعه فلزی به جرم $1\\;\\text{kg}$ و گرمای ویژه $${c1}\\;\\text{J/(kg}\\cdot\\text{K)}$ با دمای $${t1}^\\circ\\text{C}$ را درون $${m2}\\;\\text{kg}$ آب ($c = 4200\\;\\text{J/(kg}\\cdot\\text{K)}$) با دمای $${t2}^\\circ\\text{C}$ می‌اندازیم (عایق). دمای تعادل چند درجه سلسیوس ($^\\circ\\text{C}$) است؟`,
        numericAnswer: tEq,
        tolerance: 0.02,
        unit: '°C',
        hint: `نسبت ظرفیت گرمایی آب به فلز برابر ${ratio} است؛ از $\\theta_e = \\frac{C_1\\theta_1 + C_2\\theta_2}{C_1 + C_2}$ استفاده کنید.`,
        solutionSteps: [
          {
            text: 'جایگذاری در معادله تعادل:',
            tex: `\\theta_e = \\frac{(${c1})(${t1}) + (4200)(${t2})}{${c1} + 4200} = ${tEq}^\\circ\\text{C}`,
          },
        ],
      };
    }

    case '4-4': {
      const mWater = pick([0.4, 0.5, 0.8, 1.0]); // kg
      const tWater = pick([20, 40, 60]); // °C
      const qAvail = mWater * 4.2 * tWater; // kJ
      const mMeltedG = Math.round((qAvail / 336) * 1000);
      const mIceInitG = mMeltedG + pick([50, 100, 150, 200]);
      const mRemainG = mIceInitG - mMeltedG;
      return {
        id: `dyn-4-4-${stamp}`,
        type: 'numeric',
        difficulty: 'چالشی',
        source: 'تمرین تصادفی تعادل آب و یخ (ذوب ناقص)',
        prompt: `مقدار $${mIceInitG}\\;\\text{g}$ یخ $0^\\circ\\text{C}$ را درون $${Math.round(mWater * 1000)}\\;\\text{g}$ آب با دمای $${tWater}^\\circ\\text{C}$ می‌اندازیم (بدون اتلاف، $c_{\\text{آب}} = 4200\\;\\text{J/(kg}\\cdot\\text{K)}$ و $L_F = 336\\;\\text{kJ/kg}$). در حالت تعادل، چند گرم یخ **ذوب‌نشده** باقی می‌ماند؟`,
        numericAnswer: mRemainG,
        tolerance: 0.02,
        unit: 'g',
        hint: 'ابتدا گرمای آزادشده توسط آب تا $0^\\circ\\text{C}$ را حساب کرده و بر $L_F$ تقسیم کنید تا جرم یخ ذوب‌شده بیابید.',
        solutionSteps: [
          { text: 'گرمای آزادشده از سرد شدن آب تا $0^\\circ\\text{C}$:', tex: `Q_{\\text{آب}} = (${mWater})(4.2)(${tWater}) = ${qAvail.toFixed(1)}\\;\\text{kJ}` },
          { text: 'جرم یخ ذوب‌شده و باقی‌مانده:', tex: `m_{\\text{ذوب}} = \\frac{${qAvail.toFixed(1)}}{336}\\;\\text{kg} = ${mMeltedG}\\;\\text{g} \\implies m_{\\text{باقی}} = ${mIceInitG} - ${mMeltedG} = ${mRemainG}\\;\\text{g}` },
        ],
      };
    }

    case '4-5': {
      const k = pick([80, 200, 400]); // W/(m.K)
      const areaCm2 = pick([10, 20, 25]);
      const dT = pick([40, 50, 80, 100]);
      const lenCm = pick([10, 20, 25]);
      const H = Number(((k * (areaCm2 * 1e-4) * dT) / (lenCm * 1e-2)).toPrecision(3));
      return {
        id: `dyn-4-5-${stamp}`,
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تمرین تصادفی آهنگ رسانش گرمایی در میله فلزی',
        prompt: `دو سر میله فلزی به طول $${lenCm}\\;\\text{cm}$، سطح مقطع $${areaCm2}\\;\\text{cm}^2$ و رسانندگی گرمایی $k = ${k}\\;\\text{W/(m}\\cdot\\text{K)}$ دارای اختلاف دمای $${dT}^\\circ\\text{C}$ هستند. آهنگ رسانش گرما ($H = Q/t$) در این میله چند وات ($\\text{W}$) است؟`,
        numericAnswer: H,
        tolerance: 0.02,
        unit: 'W',
        hint: 'از رابطه $H = k A \\frac{\\Delta T}{L}$ با تبدیل مساحت به $\\text{m}^2$ ($\\times 10^{-4}$) و طول به متر استفاده کنید.',
        solutionSteps: [
          {
            text: 'جایگذاری در SI:',
            tex: `H = (${k})(${areaCm2} \\times 10^{-4})\\frac{${dT}}{${lenCm / 100}} = ${H}\\;\\text{W}`,
          },
        ],
      };
    }

    default:
      return null;
  }
}
