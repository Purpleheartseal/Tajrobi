import { SubsectionData } from '../types/math';

export const chapter4Subsections: SubsectionData[] = [
  {
    id: '4-1',
    chapterId: 4,
    numberFa: '۴-۱',
    title: 'واحدهای اندازه‌گیری زاویه',
    bookPages: 'صفحه ۷۲ تا ۷۶',
    subtitle: 'درجه و رادیان، تبدیل $\\frac{\\theta}{180^\\circ}=\\frac{\\alpha}{\\pi}$، طول کمان $l = R\\alpha$ و مساحت قطاع $S = \\frac{1}{2}R^2\\alpha$',
    konkoorWeight: 'مهم',
    summary: [
      'در اندازه‌گیری زاویه علاوه بر **درجه** (یک سیصدوشصتم محیط دایره)، از یکای علمی **رادیان** استفاده می‌شود. **یک رادیان** اندازه زاویه مرکزی است که طول کمان روبه‌روی آن دقیقاً برابر شعاع دایره باشد ($l = R$).',
      'در هر دایره به شعاع $R$، رابطه بین طول کمان $l$ و زاویه مرکزی $\\alpha$ برحسب **رادیان** برابر $l = R\\alpha$ (یا $\\alpha = \\frac{l}{R}$) است. این نسبت مستقل از شعاع دایره است.',
      'چون کل محیط دایره $2\\pi R$ است، یک دور کامل برابر $2\\pi$ رادیان و مساوی $360^\\circ$ است؛ بنابراین $\\pi\\;\\text{rad} = 180^\\circ$ و فرمول تبدیل درجه به رادیان برابر $\\frac{\\theta}{180^\\circ} = \\frac{\\alpha}{\\pi}$ است.',
      'هر $1$ رادیان تقریباً برابر $\\frac{180^\\circ}{3.1416} \\approx 57.3^\\circ$ است (کمی کمتر از $60^\\circ$).',
      'مساحت قطاع دایره‌ای به شعاع $R$ و زاویه مرکزی $\\alpha$ رادیان از رابطه $S = \\frac{1}{2}R^2\\alpha = \\frac{1}{2}lR$ به دست می‌آید.',
    ],
    keyConcepts: [
      {
        title: 'زوایای طلایی برحسب رادیان',
        body: 'تسلط آنی بر زوایای معروف ضروری است: $30^\\circ = \\frac{\\pi}{6}$، $45^\\circ = \\frac{\\pi}{4}$، $60^\\circ = \\frac{\\pi}{3}$، $90^\\circ = \\frac{\\pi}{2}$، $120^\\circ = \\frac{2\\pi}{3}$، $135^\\circ = \\frac{3\\pi}{4}$، $150^\\circ = \\frac{5\\pi}{6}$، $180^\\circ = \\pi$، $270^\\circ = \\frac{3\\pi}{2}$، $360^\\circ = 2\\pi$.',
      },
      {
        title: 'زاویه جهت‌دار در دایره مثلثاتی',
        body: 'چرخش پادساعتگرد (خلاف عقربه ساعت) از محور مثبت $x$ها زاویه **مثبت** و چرخش ساعتگرد زاویه **منفی** تعریف می‌شود.',
      },
    ],
    formulas: [
      {
        id: 'f-4-1-conv',
        label: 'تبدیل درجه و رادیان',
        tex: '\\frac{\\theta}{180^\\circ} = \\frac{\\alpha}{\\pi}',
        bookRef: 'صفحه ۷۵',
        variables: [
          { symbol: '\\theta', meaning: 'اندازه زاویه برحسب درجه', unit: '°' },
          { symbol: '\\alpha', meaning: 'اندازه زاویه برحسب رادیان', unit: 'rad' },
        ],
        konkoorNote: 'برای تبدیل سریع رادیانِ شامل $\\pi$ به درجه، کافی است به جای $\\pi$ عدد $180^\\circ$ قرار دهید!',
      },
      {
        id: 'f-4-1-arc',
        label: 'طول کمان و مساحت قطاع دایره',
        tex: 'l = R\\alpha, \\qquad S = \\frac{1}{2}R^2\\alpha = \\frac{1}{2}lR',
        bookRef: 'صفحه ۷۳ تا ۷۴',
        variables: [
          { symbol: 'l', meaning: 'طول کمان روبه‌روی زاویه مرکزی' },
          { symbol: 'R', meaning: 'شعاع دایره' },
          { symbol: '\\alpha', meaning: 'زاویه مرکزی حتماً برحسب رادیان', unit: 'rad' },
          { symbol: 'S', meaning: 'مساحت قطاع دایره' },
        ],
        konkoorNote: 'محیط یک قطاع دایره برابر $P = 2R + l = R(2 + \\alpha)$ است (دو شعاع + کمان!).',
      },
    ],
    konkoorTips: [
      'در مسائل عقربه‌های ساعت: عقربه دقیقه‌شمار در هر دقیقه $6^\\circ$ ($\\frac{\\pi}{30}$ رادیان) و عقربه ساعت‌شمار در هر دقیقه $0.5^\\circ$ می‌چرخد.',
      'چون $1\\;\\text{rad} \\approx 57.3^\\circ$، زاویه $2$ رادیان در ربع دوم ($\\approx 114.6^\\circ$)، زاویه $3$ رادیان در ربع دوم ($\\approx 171.9^\\circ$) و زاویه $4$ رادیان در ربع سوم ($\\approx 229.2^\\circ$) است.',
    ],
    commonTraps: [
      'قرار دادن زاویه برحسب **درجه** در فرمول $l = R\\alpha$ یا $S = \\frac{1}{2}R^2\\alpha$! این فرمول‌ها فقط و فقط برای $\\alpha$ برحسب **رادیان** درست هستند.',
      'فراموش کردن دو شعاع در محاسبه محیط قطاع دایره: محیط قطاع $l + 2R$ است، نه فقط $l$!',
    ],
    hasDynamicGenerator: true,
    questions: [
      {
        id: 'q-4-1-1',
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'مشابه کار در کلاس صفحه ۷۴ کتاب درسی',
        prompt: 'در دایره‌ای به شعاع $R = 12\\;\\text{cm}$، زاویه مرکزی روبه‌روی یک کمان برابر $150^\\circ$ است. طول این کمان برحسب $\\pi$ برابر $k\\pi\\;\\text{cm}$ است؛ مقدار $k$ چقدر است؟',
        numericAnswer: 10,
        tolerance: 0.01,
        hint: 'ابتدا $150^\\circ$ را به رادیان تبدیل کنید ($\\frac{5\\pi}{6}$) و سپس در $l = R\\alpha$ بگذارید.',
        solutionSteps: [
          {
            text: 'تبدیل $150^\\circ$ به رادیان:',
            tex: '\\alpha = 150^\\circ \\times \\frac{\\pi}{180^\\circ} = \\frac{5\\pi}{6}\\;\\text{rad}',
          },
          {
            text: 'محاسبه طول کمان:',
            tex: 'l = R\\alpha = 12 \\times \\frac{5\\pi}{6} = 10\\pi\\;\\text{cm} \\Rightarrow k = 10',
          },
        ],
      },
      {
        id: 'q-4-1-2',
        type: 'mcq',
        difficulty: 'کنکوری',
        source: 'تیپ کنکور (محیط و مساحت قطاع)',
        prompt: 'محیط یک قطاع دایره برابر $16\\;\\text{cm}$ و شعاع دایره $4\\;\\text{cm}$ است. مساحت این قطاع چند سانتی‌مترمربع است؟',
        options: [
          { label: '', tex: '16' },
          { label: '', tex: '24' },
          { label: '', tex: '32' },
          { label: '', tex: '12' },
        ],
        correctIndex: 0,
        hint: 'از $P = 2R + l$ طول کمان $l$ را بیابید و سپس در $S = \\frac{1}{2}lR$ بگذارید.',
        solutionSteps: [
          {
            text: 'یافتن طول کمان $l$ از محیط قطاع:',
            tex: 'P = 2R + l \\Rightarrow 16 = 2(4) + l \\Rightarrow l = 8\\;\\text{cm}',
          },
          {
            text: 'محاسبه مساحت قطاع:',
            tex: 'S = \\frac{1}{2}lR = \\frac{1}{2}(8)(4) = 16\\;\\text{cm}^2',
          },
        ],
      },
      {
        id: 'q-4-1-3',
        type: 'mcq',
        difficulty: 'مفهومی',
        source: 'تمرین صفحه ۷۶ کتاب درسی',
        prompt: 'انتهای کمان زاویه $\\alpha = 4$ رادیان در کدام ربع دایره مثلثاتی قرار دارد؟',
        options: [
          { label: 'ربع اول' },
          { label: 'ربع دوم' },
          { label: 'ربع سوم' },
          { label: 'ربع چهارم' },
        ],
        correctIndex: 2,
        hint: 'مقایسه کنید: $\\pi \\approx 3.14$ و $\\frac{3\\pi}{2} \\approx 4.71$.',
        solutionSteps: [
          {
            text: 'چون $\\pi \\approx 3.14 < 4 < 4.71 \\approx \\frac{3\\pi}{2}$، زاویه $4$ رادیان (حدود $229^\\circ$) در ربع سوم قرار دارد.',
          },
        ],
      },
    ],
  },
  {
    id: '4-2',
    chapterId: 4,
    numberFa: '۴-۲',
    title: 'روابط تکمیلی بین نسبت‌های مثلثاتی',
    bookPages: 'صفحه ۷۷ تا ۸۷',
    subtitle: 'علامت نسبت‌ها در چهار ربع، اتحادهای پایه، زوایای قرینه، مکمل، متمم، هم‌انتها و کمان‌های $\\frac{\\pi}{2}\\pm\\alpha$ و $\\pi\\pm\\alpha$',
    konkoorWeight: 'فوق‌العاده پرتکرار',
    summary: [
      'روی دایره مثلثاتی (شعاع $1$ به مرکز مبدأ)، برای هر زاویه $\\alpha$ طول نقطه انتهای کمان برابر $\\cos\\alpha$ و عرض آن برابر $\\sin\\alpha$ است. در نتیجه همواره $\\sin^2\\alpha + \\cos^2\\alpha = 1$.',
      'علامت نسبت‌های مثلثاتی در چهار ربع: ربع اول (همه مثبت)، ربع دوم (فقط $\\sin$ مثبت)، ربع سوم (فقط $\\tan$ و $\\cot$ مثبت)، ربع چهارم (فقط $\\cos$ مثبت).',
      '**زوایای هم‌انتها**: افزودن یا کم کردن مضارب صحیح $2\\pi$ (یا $360^\\circ$) هیچ تغییری در نسبت‌های مثلثاتی ایجاد نمی‌کند: $\\sin(\\alpha + 2k\\pi) = \\sin\\alpha$ و $\\cos(\\alpha + 2k\\pi) = \\cos\\alpha$.',
      '**قاعده کاهش به ربع اول (حول محور افقی $\\pi \\pm \\alpha$ و $2\\pi - \\alpha$ و $-\\alpha$)**: نام نسبت مثلثاتی **تغییر نمی‌کند** و فقط علامت نسبتِ اولیه را در ربع مربوطه (با فرض حاده بودن $\\alpha$) می‌گذاریم.',
      '**قاعده کاهش حول محور قائم ($\\frac{\\pi}{2} \\pm \\alpha$ و $\\frac{3\\pi}{2} \\pm \\alpha$)**: نام نسبت به **متمم** تبدیل می‌شود ($\\sin \\leftrightarrow \\cos$ و $\\tan \\leftrightarrow \\cot$) و علامتِ **نسبت اولیه** را در آن ربع لحاظ می‌کنیم.',
    ],
    keyConcepts: [
      {
        title: 'نسبت‌های زوایای قرینه ($-\\alpha$)',
        body: 'تابع کسینوس زوج است ($\\cos(-\\alpha) = \\cos\\alpha$) ولی سینوس، تانژانت و کتانژانت فرد هستند: $\\sin(-\\alpha) = -\\sin\\alpha$، $\\tan(-\\alpha) = -\\tan\\alpha$ و $\\cot(-\\alpha) = -\\cot\\alpha$.',
      },
      {
        title: 'یادآوری زوایای متمم و مکمل',
        body: 'دو زاویه مکمل ($\\alpha + \\beta = \\pi$): سینوس‌های برابر ولی کسینوس، تانژانت و کتانژانت قرینه دارند. دو زاویه متمم ($\\alpha + \\beta = \\frac{\\pi}{2}$): $\\sin\\alpha = \\cos\\beta$ و $\\tan\\alpha = \\cot\\beta$.',
      },
      {
        title: 'نکته محدوده کتاب درسی',
        body: 'در ریاضی یازدهم تجربی، روابط کاهش زوایا، اتحادهای فیثاغورسی و زوایای هم‌انتها آموزش داده می‌شود (فرمول‌های دو برابر زاویه مانند $\\sin 2\\alpha$ در پایه دوازدهم نیست/مختص رشته ریاضی است).',
      },
    ],
    formulas: [
      {
        id: 'f-4-2-pyth',
        label: 'اتحادهای بنیادی مثلثات',
        tex: '\\sin^2\\alpha + \\cos^2\\alpha = 1, \\quad \\tan\\alpha = \\frac{\\sin\\alpha}{\\cos\\alpha}, \\quad 1 + \\tan^2\\alpha = \\frac{1}{\\cos^2\\alpha}, \\quad 1 + \\cot^2\\alpha = \\frac{1}{\\sin^2\\alpha}',
        bookRef: 'صفحه ۷۸',
        variables: [
          { symbol: '\\sin\\alpha, \\cos\\alpha', meaning: 'عرض و طول نقطه انتهای کمان روی دایره واحد' },
          { symbol: '\\tan\\alpha, \\cot\\alpha', meaning: 'تانژانت و کتانژانت زاویه ($\\tan\\alpha \\cdot \\cot\\alpha = 1$)' },
        ],
        konkoorNote: 'هرگاه یکی از نسبت‌های مثلثاتی و **ربع زاویه** را بدانیم، همه نسبت‌های دیگر یکتا به دست می‌آیند.',
      },
      {
        id: 'f-4-2-horiz',
        label: 'کاهش حول محور افقی ($\\pi \\pm \\alpha$ و $-\\alpha$)',
        tex: '\\sin(\\pi - \\alpha) = \\sin\\alpha, \\quad \\cos(\\pi - \\alpha) = -\\cos\\alpha, \\quad \\sin(\\pi + \\alpha) = -\\sin\\alpha, \\quad \\cos(-\\alpha) = \\cos\\alpha',
        bookRef: 'صفحه ۸۰ تا ۸۲',
        variables: [
          { symbol: '\\alpha', meaning: 'زاویه دلخواه (برای تعیین علامت، حاده فرض می‌شود)' },
        ],
      },
      {
        id: 'f-4-2-vert',
        label: 'کاهش حول محور قائم ($\\frac{\\pi}{2} \\pm \\alpha$ و $\\frac{3\\pi}{2} \\pm \\alpha$)',
        tex: '\\sin\\left(\\frac{\\pi}{2} - \\alpha\\right) = \\cos\\alpha, \\quad \\cos\\left(\\frac{\\pi}{2} + \\alpha\\right) = -\\sin\\alpha, \\quad \\tan\\left(\\frac{3\\pi}{2} - \\alpha\\right) = \\cot\\alpha',
        bookRef: 'صفحه ۸۳ تا ۸۵',
        variables: [
          { symbol: '\\frac{\\pi}{2}, \\frac{3\\pi}{2}', meaning: 'زوایای محور قائم که نام نسبت را تغییر می‌دهند' },
        ],
        konkoorNote: 'همیشه علامت را با توجه به **نسبت سمت چپ (نسبت اولیه)** در آن ربع تعیین کنید، نه نسبت تبدیل‌شده!',
      },
    ],
    konkoorTips: [
      'برای محاسبه نسبت‌های زوایای بزرگ (مثل $\\frac{17\\pi}{6}$ یا $630^\\circ$)، ابتدا نزدیک‌ترین مضرب زوج $\\pi$ (یا $360^\\circ$) را کم یا اضافه کنید تا به بازه $[0, 2\\pi)$ برسید.',
      'از اتحاد $(\\sin\\alpha \\pm \\cos\\alpha)^2 = 1 \\pm 2\\sin\\alpha\\cos\\alpha$ در بسیاری از تست‌های کنکوری برای یافتن $\\sin\\alpha\\cos\\alpha$ استفاده می‌شود.',
      'مجموع سینوس یا کسینوس زوایای متقارن (مثل $\\cos 10^\\circ + \\cos 170^\\circ = 0$ یا $\\sin^2 10^\\circ + \\sin^2 80^\\circ = 1$) کلید حل سریع تست‌های جمع سری مثلثاتی است.',
    ],
    commonTraps: [
      'اشتباه تعیین علامت در $\\cos(\\frac{\\pi}{2} + \\alpha)$: چون در ربع دوم $\\cos$ منفی است، حاصل $-\\sin\\alpha$ می‌شود (خیلی‌ها به اشتباه علامت $\\sin$ را در ربع دوم چک می‌کنند و $+$ می‌گذارند!).',
      'فراموش کردن علامت منفی جذر هنگام استفاده از $\\cos\\alpha = \\pm\\sqrt{1-\\sin^2\\alpha}$ در ربع دوم یا سوم.',
    ],
    hasDynamicGenerator: true,
    questions: [
      {
        id: 'q-4-2-1',
        type: 'mcq',
        difficulty: 'تمرین کتاب',
        source: 'کار در کلاس صفحه ۷۸ کتاب درسی',
        prompt: 'اگر $\\sin\\alpha = -\\frac{3}{5}$ و انتهای کمان $\\alpha$ در ربع سوم باشد، مقدار $\\tan\\alpha$ کدام است؟',
        options: [
          { label: '', tex: '\\frac{3}{4}' },
          { label: '', tex: '-\\frac{3}{4}' },
          { label: '', tex: '\\frac{4}{3}' },
          { label: '', tex: '-\\frac{4}{3}' },
        ],
        correctIndex: 0,
        hint: 'در ربع سوم $\\cos\\alpha < 0$ است، پس $\\cos\\alpha = -\\sqrt{1 - \\sin^2\\alpha}$.',
        solutionSteps: [
          {
            text: 'چون $\\alpha$ در ربع سوم است، $\\cos\\alpha < 0$:',
            tex: '\\cos\\alpha = -\\sqrt{1 - \\left(-\\frac{3}{5}\\right)^2} = -\\sqrt{\\frac{16}{25}} = -\\frac{4}{5}',
          },
          {
            text: 'محاسبه تانژانت:',
            tex: '\\tan\\alpha = \\frac{\\sin\\alpha}{\\cos\\alpha} = \\frac{-3/5}{-4/5} = \\frac{3}{4}',
          },
        ],
      },
      {
        id: 'q-4-2-2',
        type: 'mcq',
        difficulty: 'کنکوری',
        source: 'تمرین ۱ صفحه ۸۷ کتاب درسی',
        prompt: 'حاصل عبارت $A = \\sin\\left(\\frac{5\\pi}{6}\\right) + \\cos\\left(\\frac{4\\pi}{3}\\right) + \\tan\\left(\\frac{3\\pi}{4}\\right)$ کدام است؟',
        options: [
          { label: '', tex: '0' },
          { label: '', tex: '-1' },
          { label: '', tex: '1' },
          { label: '', tex: '-2' },
        ],
        correctIndex: 1,
        hint: 'هر زاویه را نسبت به $\\pi$ بازنویسی و به ربع اول منتقل کنید.',
        solutionSteps: [
          {
            text: 'محاسبه هر جمله با کاهش به ربع اول:',
            tex: '\\sin\\left(\\pi - \\frac{\\pi}{6}\\right) = \\frac{1}{2}, \\quad \\cos\\left(\\pi + \\frac{\\pi}{3}\\right) = -\\frac{1}{2}, \\quad \\tan\\left(\\pi - \\frac{\\pi}{4}\\right) = -1',
          },
          {
            text: 'جمع مقادیر:',
            tex: 'A = \\frac{1}{2} - \\frac{1}{2} - 1 = -1',
          },
        ],
      },
      {
        id: 'q-4-2-3',
        type: 'mcq',
        difficulty: 'کنکوری',
        source: 'کاهش زوایا حول محور قائم',
        prompt: 'حاصل ساده شده عبارت $E = \\frac{\\sin(\\pi + \\alpha) \\cdot \\cos\\left(\\frac{\\pi}{2} - \\alpha\\right)}{\\cos(\\pi - \\alpha) \\cdot \\sin\\left(\\frac{3\\pi}{2} + \\alpha\\right)}$ کدام است؟',
        options: [
          { label: '', tex: '\\tan^2\\alpha' },
          { label: '', tex: '-\\tan^2\\alpha' },
          { label: '', tex: '1' },
          { label: '', tex: '-1' },
        ],
        correctIndex: 1,
        hint: 'تک‌تک عامل‌ها را با دقت در علامت ربع ساده کنید.',
        solutionSteps: [
          {
            text: 'تبدیل هر یک از چهار عامل:',
            tex: '\\sin(\\pi+\\alpha) = -\\sin\\alpha, \\quad \\cos\\left(\\frac{\\pi}{2}-\\alpha\\right) = \\sin\\alpha',
          },
          {
            text: 'تبدیل مخرج و ساده‌سازی:',
            tex: '\\cos(\\pi-\\alpha) = -\\cos\\alpha, \\quad \\sin\\left(\\frac{3\\pi}{2}+\\alpha\\right) = -\\cos\\alpha \\Rightarrow E = \\frac{-\\sin^2\\alpha}{+\\cos^2\\alpha} = -\\tan^2\\alpha',
          },
        ],
      },
    ],
  },
  {
    id: '4-3',
    chapterId: 4,
    numberFa: '۴-۳',
    title: 'توابع مثلثاتی',
    bookPages: 'صفحه ۸۸ تا ۹۴',
    subtitle: 'نمودار $y = \\sin x$ و $y = \\cos x$، انتقال و کشیدگی $y = a\\sin(bx)+c$، دوره تناوب، دامنه و برد',
    konkoorWeight: 'خیلی مهم',
    summary: [
      'توابع $y = \\sin x$ و $y = \\cos x$ روی کل مجموعه اعداد حقیقی ($D = \\mathbb{R}$) تعریف شده‌اند، برد هر دو بازه بسته $[-1, 1]$ است و هر دو **متناوب با دوره تناوب $T = 2\\pi$** هستند.',
      'نمودار $y = \\sin x$ از مبدأ $(0, 0)$ می‌گذرد (تابع فرد: $\\sin(-x) = -\\sin x$) و در $x = \\frac{\\pi}{2}$ به ماکزیمم $1$ و در $x = \\frac{3\\pi}{2}$ به مینیمم $-1$ می‌رسد.',
      'نمودار $y = \\cos x$ محور عرض‌ها را در $(0, 1)$ قطع می‌کند (تابع زوج: $\\cos(-x) = \\cos x$) و با انتقال $\\frac{\\pi}{2}$ واحد به راست دقیقاً بر نمودار $y = \\sin x$ منطبق می‌شود: $\\cos\\left(x - \\frac{\\pi}{2}\\right) = \\sin x$.',
      'در توابع تعمیم‌یافته $y = a\\sin(bx) + c$ و $y = a\\cos(bx) + c$ (با $a, b \\neq 0$): **دامنه نوسان** برابر $|a|$، **خط تعادل** برابر $y = c$، **بیشینه** برابر $c + |a|$، **کمینه** برابر $c - |a|$ و **دوره تناوب** برابر $T = \\frac{2\\pi}{|b|}$ است.',
    ],
    keyConcepts: [
      {
        title: 'تأثیر پارامترهای $a, b, c$ روی موج مثلثاتی',
        body: 'ضریب $a$ نمودار را عمودی می‌کشد یا فشرده می‌کند (اگر $a < 0$ نسبت به محور افقی قرینه می‌شود)؛ ضریب $b$ نمودار را افقی فشرده یا باز می‌کند (بسامد را تغییر می‌دهد)؛ عدد $c$ کل موج را به بالا یا پایین منتقل می‌کند.',
      },
      {
        title: 'یافتن $a$ و $c$ از روی بیشینه و کمینه نمودار',
        body: 'اگر روی نمودار $M = y_{\\max}$ و $m = y_{\\min}$ را بخوانیم، بلافاصله $|a| = \\frac{M - m}{2}$ و $c = \\frac{M + m}{2}$ به دست می‌آید!',
      },
    ],
    formulas: [
      {
        id: 'f-4-3-wave',
        label: 'ویژگی‌های تابع $y = a\\sin(bx) + c$ و $y = a\\cos(bx) + c$',
        tex: 'y_{\\max} = c + |a|, \\qquad y_{\\min} = c - |a|, \\qquad T = \\frac{2\\pi}{|b|}',
        bookRef: 'صفحه ۸۸ تا ۹۳',
        variables: [
          { symbol: '|a|', meaning: 'دامنه نوسان (نصف اختلاف بیشینه و کمینه)' },
          { symbol: 'c', meaning: 'انتقال عمودی (خط میانی یا تعادل موج)' },
          { symbol: 'T', meaning: 'دوره تناوب اصلی تابع مثلثاتی' },
        ],
        konkoorNote: 'برد تابع دقیقاً بازه بسته $[c - |a|,\\; c + |a|]$ است. توجه کنید که به $|a|$ قدر مطلق می‌دهیم!',
      },
      {
        id: 'f-4-3-shift',
        label: 'انطباق نمودار سینوس و کسینوس',
        tex: '\\cos\\left(x - \\frac{\\pi}{2}\\right) = \\sin x, \\qquad \\sin\\left(x + \\frac{\\pi}{2}\\right) = \\cos x',
        bookRef: 'صفحه ۹۳',
        variables: [
          { symbol: '\\frac{\\pi}{2}', meaning: 'اختلاف فاز (انتقال افقی) بین سینوس و کسینوس' },
        ],
      },
    ],
    konkoorTips: [
      'در تابع $y = a\\sin(bx) + c$، فاصله افقی بین یک قله (ماکزیمم) و دره (مینیمم) متوالی برابر نصف دوره تناوب یعنی $\\frac{T}{2} = \\frac{\\pi}{|b|}$ است.',
      'برای یافتن تعداد ریشه‌های معادله مثلثاتی (مثلاً $\\sin(2x) = \\frac{1}{2}$ در $[0, 2\\pi]$)، رسم سریع نمودار و شمارش تقاطع با خط افقی $y = \\frac{1}{2}$ سریع‌ترین و بی‌خطاترین روش است.',
      'اختلاف بیشینه و کمینه تابع $y = a\\sin(bx) + c$ مستقل از $b$ و $c$ و همواره برابر $2|a|$ است.',
    ],
    commonTraps: [
      'فراموش کردن قدر مطلق برای $a$ وقتی $a < 0$ است: در $y = -3\\cos x + 2$، بیشینه برابر $2 + |-3| = 5$ است نه $2 + (-3) = -1$!',
      'اشتباه در اثر $b$: وقتی $b = 2$ است (مثل $\\sin 2x$)، دوره تناوب نصف می‌شود ($\\pi$) نه دو برابر!',
    ],
    hasDynamicGenerator: true,
    questions: [
      {
        id: 'q-4-3-1',
        type: 'mcq',
        difficulty: 'کنکوری',
        source: 'تیپ کنکور سراسری (بیشینه و کمینه)',
        prompt: 'برد و دوره تناوب تابع $f(x) = -3\\sin(2x) + 1$ به ترتیب کدام است؟',
        options: [
          { label: '', tex: '[-2, 4],\\; \\pi' },
          { label: '', tex: '[-3, 3],\\; \\pi' },
          { label: '', tex: '[-2, 4],\\; 4\\pi' },
          { label: '', tex: '[-4, 2],\\; 2\\pi' },
        ],
        correctIndex: 0,
        hint: 'دامنه نوسان $|a| = 3$، خط میانی $c = 1$ و دوره تناوب $T = \\frac{2\\pi}{|b|}$.',
        solutionSteps: [
          {
            text: 'محاسبه کمینه و بیشینه (برد):',
            tex: 'y_{\\min} = 1 - |-3| = -2, \\qquad y_{\\max} = 1 + |-3| = 4 \\Rightarrow R_f = [-2, 4]',
          },
          {
            text: 'محاسبه دوره تناوب:',
            tex: 'T = \\frac{2\\pi}{|2|} = \\pi',
          },
        ],
      },
      {
        id: 'q-4-3-2',
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'استخراج ضابطه از نمودار',
        prompt: 'بیشینه مقدار تابع $f(x) = a\\cos(x) + c$ ($a > 0$) برابر $7$ و کمینه آن برابر $-1$ است. حاصل $a + c$ چقدر است؟',
        numericAnswer: 7,
        tolerance: 0.01,
        hint: 'توجه کنید $y_{\\max} = c + a = 7$ است! همچنین می‌توان $a$ و $c$ را جداگانه یافت.',
        solutionSteps: [
          {
            text: 'یافتن $a$ و $c$ از بیشینه و کمینه:',
            tex: 'a = \\frac{7 - (-1)}{2} = 4, \\qquad c = \\frac{7 + (-1)}{2} = 3',
          },
          {
            text: 'مجموع $a + c = 4 + 3 = 7$ (که همان بیشینه تابع است!).',
          },
        ],
      },
      {
        id: 'q-4-3-3',
        type: 'mcq',
        difficulty: 'تمرین کتاب',
        source: 'مشابه کار در کلاس صفحه ۹۳ کتاب درسی',
        prompt: 'نمودار تابع $y = \\sin(2x)$ در بازه $[0, 2\\pi]$ خط افقی $y = \\frac{1}{2}$ را در چند نقطه قطع می‌کند؟',
        options: [
          { label: '۲ نقطه' },
          { label: '۳ نقطه' },
          { label: '۴ نقطه' },
          { label: '۶ نقطه' },
        ],
        correctIndex: 2,
        hint: 'دوره تناوب $\\sin(2x)$ برابر $\\pi$ است، پس در $[0, 2\\pi]$ دقیقاً دو دوره کامل داریم.',
        solutionSteps: [
          {
            text: 'در هر دوره کامل $[0, \\pi]$، موج $\\sin(2x)$ خط $y = \\frac{1}{2}$ را دقیقاً در $2$ نقطه قطع می‌کند.',
          },
          {
            text: 'چون بازه $[0, 2\\pi]$ شامل $2$ دوره کامل است، تعداد کل تقاطع‌ها برابر $2 \\times 2 = 4$ نقطه است.',
          },
        ],
      },
    ],
  },
];
