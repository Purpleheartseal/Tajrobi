import { SubsectionData } from '../types/math';

export const chapter2Subsections: SubsectionData[] = [
  {
    id: '2-1',
    chapterId: 2,
    numberFa: '۲-۱',
    title: 'نسبت‌های مثلثاتی',
    bookPages: 'صفحه ۲۹ تا ۳۵',
    subtitle: 'تعریف $\\sin, \\cos, \\tan, \\cot$ در مثلث قائم‌الزاویه، زاویه‌های خاص $30^\\circ, 45^\\circ, 60^\\circ$ و زاویه‌های متمم',
    konkoorWeight: 'خیلی مهم',
    hasDynamicGenerator: true,
    summary: [
      'به کمک تشابه مثلث‌های قائم‌الزاویه، برای هر زاویه حاده $A$ ($0^\\circ < A < 90^\\circ$) نسبت اضلاع تنها به اندازه زاویه $A$ بستگی دارد و به ابعاد مثلث وابسته نیست.',
      'چهار نسبت اصلی در مثلث قائم‌الزاویه: $\\sin A = \\frac{\\text{مقابل}}{\\text{وتر}}$، $\\cos A = \\frac{\\text{مجاور}}{\\text{وتر}}$، $\\tan A = \\frac{\\text{مقابل}}{\\text{مجاور}}$ و $\\cot A = \\frac{\\text{مجاور}}{\\text{مقابل}} = \\frac{1}{\\tan A}$.',
      'از مربع به ضلع $1$ (با قطر $\\sqrt{2}$) نسبت‌های زاویه $45^\\circ$ و از مثلث متساوی‌الاضلاع به ضلع $2$ (با ارتفاع $\\sqrt{3}$) نسبت‌های زاویه‌های $30^\\circ$ و $60^\\circ$ دقیق به دست می‌آیند.',
      'برای هر دو زاویه **متمم** ($A + B = 90^\\circ$): سینوس یکی برابر کسینوس دیگری و تانژانت یکی برابر کتانژانت دیگری است: $\\sin(90^\\circ - A) = \\cos A$ و $\\tan(90^\\circ - A) = \\cot A$.',
    ],
    keyConcepts: [
      {
        term: 'نسبت‌های زاویه $30^\\circ$',
        definition: '$\\sin 30^\\circ = \\frac{1}{2}$، $\\cos 30^\\circ = \\frac{\\sqrt{3}}{2}$، $\\tan 30^\\circ = \\frac{\\sqrt{3}}{3}$، $\\cot 30^\\circ = \\sqrt{3}$.',
      },
      {
        term: 'نسبت‌های زاویه $45^\\circ$',
        definition: '$\\sin 45^\\circ = \\cos 45^\\circ = \\frac{\\sqrt{2}}{2}$ و $\\tan 45^\\circ = \\cot 45^\\circ = 1$.',
      },
      {
        term: 'نسبت‌های زاویه $60^\\circ$',
        definition: '$\\sin 60^\\circ = \\frac{\\sqrt{3}}{2}$، $\\cos 60^\\circ = \\frac{1}{2}$، $\\tan 60^\\circ = \\sqrt{3}$، $\\cot 60^\\circ = \\frac{\\sqrt{3}}{3}$.',
      },
      {
        term: 'اعداد فیثاغورثی پرکاربرد',
        definition: 'سه‌تایی‌های $(3,4,5)$، $(5,12,13)$، $(8,15,17)$ و $(7,24,25)$ سرعت حل مسائل مثلثاتی را چندبرابر می‌کنند.',
      },
    ],
    formulas: [
      {
        id: 'f-2-1-ratios',
        label: 'تعریف چهار نسبت مثلثاتی در مثلث قائم‌الزاویه',
        tex: '\\sin A = \\frac{a}{c}, \\quad \\cos A = \\frac{b}{c}, \\quad \\tan A = \\frac{a}{b}, \\quad \\cot A = \\frac{b}{a} \\qquad (a^2 + b^2 = c^2)',
        bookRef: 'درس اول، صفحات ۳۰ و ۳۱',
        variables: [
          { symbol: 'a', meaning: 'طول ضلع مقابل به زاویه حاده $A$' },
          { symbol: 'b', meaning: 'طول ضلع مجاور به زاویه حاده $A$' },
          { symbol: 'c', meaning: 'طول وتر مثلث قائم‌الزاویه' },
        ],
        konkoorNote: 'چون وتر همواره بزرگ‌ترین ضلع است، برای هر زاویه حاده داریم $0 < \\sin A < 1$ و $0 < \\cos A < 1$، اما $\\tan A$ و $\\cot A$ می‌توانند هر عدد حقیقی مثبت باشند!',
      },
      {
        id: 'f-2-1-comp',
        label: 'نسبت‌های دو زاویه متمم',
        tex: '\\sin(90^\\circ - \\alpha) = \\cos \\alpha, \\qquad \\cos(90^\\circ - \\alpha) = \\sin \\alpha, \\qquad \\tan(90^\\circ - \\alpha) = \\cot \\alpha',
        bookRef: 'نتیجه درس اول، صفحه ۳۳',
        variables: [
          { symbol: '\\alpha', meaning: 'زاویه حاده ($0^\\circ < \\alpha < 90^\\circ$)' },
          { symbol: '90^\\circ - \\alpha', meaning: 'زاویه متمم $\\alpha$' },
        ],
        konkoorNote: 'نتیجه طلایی کنکوری: اگر $\\alpha + \\beta = 90^\\circ$ باشد، آنگاه $\\sin^2 \\alpha + \\sin^2 \\beta = 1$ و $\\tan \\alpha \\cdot \\tan \\beta = 1$.',
      },
    ],
    konkoorTips: [
      'برای حفظ آسان سینوس زاویه‌های $0^\\circ, 30^\\circ, 45^\\circ, 60^\\circ, 90^\\circ$ از الگوی $\\frac{\\sqrt{0}}{2}, \\frac{\\sqrt{1}}{2}, \\frac{\\sqrt{2}}{2}, \\frac{\\sqrt{3}}{2}, \\frac{\\sqrt{4}}{2}$ استفاده کنید و برای کسینوس همین الگو را برعکس بخوانید!',
      'در هر مثلث قائم‌الزاویه، اگر یک ضلع و یک زاویه معلوم باشد، ضلع مقابل برابر $\\text{وتر} \\times \\sin\\theta$ و ضلع مجاور برابر $\\text{وتر} \\times \\cos\\theta$ است.',
      'در مقایسه نسبت‌های یک زاویه حاده: برای $0^\\circ < \\alpha < 45^\\circ$ داریم $\\sin\\alpha < \\cos\\alpha$ و $\\tan\\alpha < 1 < \\cot\\alpha$؛ برای $45^\\circ < \\alpha < 90^\\circ$ جهت نامساوی‌ها برعکس می‌شود.',
    ],
    commonTraps: [
      'در یک مثلث قائم‌الزاویه با ضلع‌های $3$ و $4$، لزوماً وتر $5$ است؛ اما اگر وتر $4$ و یک ضلع $3$ باشد، ضلع سوم $\\sqrt{4^2 - 3^2} = \\sqrt{7}$ است نه $5$!',
      'همواره $\\sin(30^\\circ + 30^\\circ) \\neq \\sin 30^\\circ + \\sin 30^\\circ$! نسبت‌های مثلثاتی روی جمع توزیع **نمی‌شوند**.',
    ],
    questions: [
      {
        id: 'q-2-1-1',
        type: 'mcq',
        difficulty: 'تمرین کتاب',
        source: 'مشابه کار در کلاس صفحه ۳۲ کتاب',
        prompt: 'مقدار عددی عبارت $A = 2\\sin^2 60^\\circ + \\tan 45^\\circ - \\cos 60^\\circ \\cdot \\sin 30^\\circ$ کدام است؟',
        options: [
          { label: '$\\frac{9}{4}$' },
          { label: '$\\frac{7}{4}$' },
          { label: '$2$' },
          { label: '$\\frac{5}{4}$' },
        ],
        correctIndex: 0,
        hint: 'مقادیر دقیق $\\sin 60^\\circ = \\frac{\\sqrt{3}}{2}$، $\\tan 45^\\circ = 1$ و $\\cos 60^\\circ = \\sin 30^\\circ = \\frac{1}{2}$ را جایگذاری کنید.',
        solutionSteps: [
          { text: 'جایگذاری مقادیر زاویه‌های خاص:', tex: 'A = 2\\left(\\frac{\\sqrt{3}}{2}\\right)^2 + 1 - \\left(\\frac{1}{2}\\right)\\left(\\frac{1}{2}\\right)' },
          { text: 'ساده‌سازی کسرها:', tex: 'A = 2 \\times \\frac{3}{4} + 1 - \\frac{1}{4} = \\frac{6}{4} + \\frac{4}{4} - \\frac{1}{4} = \\frac{9}{4}' },
        ],
      },
      {
        id: 'q-2-1-2',
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'کاربرد نسبت‌های متمم',
        prompt: 'حاصل عبارت $\\sin^2 20^\\circ + \\sin^2 70^\\circ + \\tan 15^\\circ \\cdot \\tan 75^\\circ$ برابر چه عددی است؟',
        numericAnswer: 2,
        tolerance: 0.01,
        hint: 'توجه کنید $20^\\circ + 70^\\circ = 90^\\circ$ و $15^\\circ + 75^\\circ = 90^\\circ$ هر دو جفت متمم هستند!',
        solutionSteps: [
          { text: 'تبدیل با زاویه متمم:', tex: '\\sin 70^\\circ = \\cos 20^\\circ, \\qquad \\tan 75^\\circ = \\cot 15^\\circ' },
          { text: 'جمع و حاصل‌ضرب نهایی:', tex: '(\\sin^2 20^\\circ + \\cos^2 20^\\circ) + (\\tan 15^\\circ \\cdot \\cot 15^\\circ) = 1 + 1 = 2' },
        ],
      },
      {
        id: 'q-2-1-3',
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'محاسبه اضلاع مثلث قائم‌الزاویه',
        prompt: 'در مثلث قائم‌الزاویه $ABC$ ($\\hat{B} = 90^\\circ$)، اگر $\\tan A = \\frac{5}{12}$ و طول وتر $AC = 26$ باشد، محیط مثلث چقدر است؟',
        numericAnswer: 60,
        tolerance: 0.01,
        hint: 'اضلاع مقابل و مجاور را $5k$ و $12k$ بگیرید؛ آنگاه وتر برابر $13k$ می‌شود.',
        solutionSteps: [
          { text: 'طبق نسبت تانژانت و فیثاغورس:', tex: 'BC = 5k, \\; AB = 12k \\Rightarrow AC = \\sqrt{(5k)^2 + (12k)^2} = 13k' },
          { text: 'یافتن $k$ و محیط:', tex: '13k = 26 \\Rightarrow k = 2 \\Rightarrow P = (5 + 12 + 13)k = 30 \\times 2 = 60' },
        ],
      },
    ],
  },

  {
    id: '2-2',
    chapterId: 2,
    numberFa: '۲-۲',
    title: 'دایره مثلثاتی',
    bookPages: 'صفحه ۳۶ تا ۴۱',
    subtitle: 'دایره واحد، چهار ربع مثلثاتی، علامت نسبت‌ها، زاویه‌های محوری و رابطه شیب خط با تانژانت ($m = \\tan\\alpha$)',
    konkoorWeight: 'فوق‌العاده پرتکرار',
    hasDynamicGenerator: true,
    summary: [
      '**دایره مثلثاتی** دایره‌ای به مرکز مبدأ مختصات و شعاع $1$ است که جهت مثبت آن **پادساعتگرد** و نقطه شروع آن $(1, 0)$ است. اگر ضلع انتهایی زاویه $\\theta$ دایره را در نقطه $P(x, y)$ قطع کند، داریم $x = \\cos\\theta$ و $y = \\sin\\theta$.',
      'محور $x$ها را **محور کسینوس‌ها** و محور $y$ها را **محور سینوس‌ها** می‌نامیم؛ بنابراین همواره $-1 \\le \\sin\\theta \\le 1$ و $-1 \\le \\cos\\theta \\le 1$ است و $\\tan\\theta = \\frac{y}{x}$ ($x \\neq 0$) و $\\cot\\theta = \\frac{x}{y}$ ($y \\neq 0$).',
      'علامت نسبت‌ها در چهار ربع: در **ربع اول** همه مثبت؛ در **ربع دوم** فقط $\\sin$ مثبت؛ در **ربع سوم** فقط $\\tan$ و $\\cot$ مثبت؛ در **ربع چهارم** فقط $\\cos$ مثبت است (رمز: «همه – سینوس – تانژانت – کسینوس»).',
      '**رابطه شیب خط با تانژانت**: شیب هر خط غیرعمودی که با جهت مثبت محور $x$ها زاویه $\\alpha$ می‌سازد، دقیقاً برابر $m = \\tan\\alpha$ است (برای زاویه حاده شیب مثبت، برای زاویه منفرجه شیب منفی و برای خط عمودی شیب تعریف‌نشده است).',
    ],
    keyConcepts: [
      {
        term: 'زاویه‌های محوری ($0^\\circ, 90^\\circ, 180^\\circ, 270^\\circ$)',
        definition: 'در $0^\\circ$: $(1,0)$؛ در $90^\\circ$: $(0,1)$ و $\\tan$ تعریف‌نشده؛ در $180^\\circ$: $(-1,0)$ و $\\cot$ تعریف‌نشده؛ در $270^\\circ$: $(0,-1)$ و $\\tan$ تعریف‌نشده.',
      },
      {
        term: 'ربع‌های مثلثاتی',
        definition: 'ربع اول $(0^\\circ, 90^\\circ)$، ربع دوم $(90^\\circ, 180^\\circ)$، ربع سوم $(180^\\circ, 270^\\circ)$ و ربع چهارم $(270^\\circ, 360^\\circ)$.',
      },
      {
        term: 'شیب خط $y = mx + b$',
        definition: '$m = \\tan\\alpha$ که $\\alpha \\in [0^\\circ, 180^\\circ)$ زاویه خط با جهت مثبت محور $x$هاست.',
      },
    ],
    formulas: [
      {
        id: 'f-2-2-unitcircle',
        label: 'مختصات نقطه روی دایره مثلثاتی',
        tex: 'P(x, y) = (\\cos\\theta, \\sin\\theta), \\qquad \\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}, \\qquad \\cot\\theta = \\frac{\\cos\\theta}{\\sin\\theta}',
        bookRef: 'درس دوم، صفحات ۳۷ و ۳۸',
        variables: [
          { symbol: 'x = \\cos\\theta', meaning: 'طول نقطه $P$ روی محور افقی (کسینوس‌ها)' },
          { symbol: 'y = \\sin\\theta', meaning: 'عرض نقطه $P$ روی محور قائم (سینوس‌ها)' },
          { symbol: '\\theta', meaning: 'زاویه پادساعتگرد از محور $+x$', unit: 'deg' },
        ],
        konkoorNote: 'چون نقطه $P$ روی دایره به شعاع $1$ است، همواره $x^2 + y^2 = 1$ بوده و برای هر زاویه دلخواه $\\cos^2\\theta + \\sin^2\\theta = 1$.',
      },
      {
        id: 'f-2-2-slope',
        label: 'رابطه شیب خط و تانژانت زاویه',
        tex: 'm = \\tan\\alpha \\qquad (y = m x + b)',
        bookRef: 'درس دوم، صفحه ۴۰',
        variables: [
          { symbol: 'm', meaning: 'شیب خط در دستگاه مختصات' },
          { symbol: '\\alpha', meaning: 'زاویه خط با جهت مثبت محور $x$ها', unit: 'deg' },
        ],
        konkoorNote: 'اگر خطی با جهت مثبت محور $x$ها زاویه $135^\\circ$ بسازد، شیب آن $m = \\tan 135^\\circ = -1$ است؛ و برای $120^\\circ$ برابر $-\\sqrt{3}$.',
      },
    ],
    konkoorTips: [
      'برای تعیین ربع زاویه‌های بزرگ‌تر از $360^\\circ$ یا منفی، مضرب‌های $360^\\circ$ را از آن کم یا به آن اضافه کنید تا زاویه هم‌انتها در بازه $[0^\\circ, 360^\\circ)$ به دست آید.',
      'علامت $\\tan\\theta$ و $\\cot\\theta$ همواره یکسان است: در ربع ۱ و ۳ مثبت، در ربع ۲ و ۴ منفی.',
      'اگر بدانیم $\\sin\\theta$ و $\\tan\\theta$ هم‌علامت‌اند، چون $\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}$، فوراً نتیجه می‌گیریم $\\cos\\theta > 0$ (یعنی ربع ۱ یا ۴)!',
    ],
    commonTraps: [
      'زاویه‌های محوری $0^\\circ, 90^\\circ, 180^\\circ, 270^\\circ, 360^\\circ$ متعلق به **هیچ‌یک** از چهار ربع مثلثاتی نیستند!',
      'مقدار $\\tan 90^\\circ$ و $\\tan 270^\\circ$ برابر صفر **نیست**، بلکه **تعریف‌نشده** است (مخرج $\\cos\\theta = 0$). همچنین $\\cot 0^\\circ$ و $\\cot 180^\\circ$ تعریف‌نشده‌اند.',
    ],
    questions: [
      {
        id: 'q-2-2-1',
        type: 'mcq',
        difficulty: 'تمرین کتاب',
        source: 'تمرین ۳ صفحه ۴۱ کتاب درسی',
        prompt: 'اگر برای زاویه $\\theta$، نسبت‌های $\\sin\\theta$ و $\\tan\\theta$ هم‌علامت باشند اما $\\cos\\theta \\cdot \\sin\\theta < 0$ باشد، انتهای کمان $\\theta$ در کدام ربع مثلثاتی قرار دارد؟',
        options: [
          { label: 'ربع اول' },
          { label: 'ربع دوم' },
          { label: 'ربع سوم' },
          { label: 'ربع چهارم' },
        ],
        correctIndex: 3,
        hint: 'از هم‌علامت بودن $\\sin\\theta$ و $\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}$ ابتدا علامت $\\cos\\theta$ را بیابید.',
        solutionSteps: [
          { text: 'چون $\\sin\\theta$ و $\\tan\\theta$ هم‌علامت‌اند، پس نسبتشان مثبت است:', tex: '\\frac{\\sin\\theta}{\\tan\\theta} = \\cos\\theta > 0 \\Rightarrow \\text{ربع اول یا چهارم}' },
          { text: 'از شرط دوم $\\cos\\theta \\cdot \\sin\\theta < 0$ و مثبت بودن $\\cos\\theta$ نتیجه می‌شود $\\sin\\theta < 0$؛ پس زاویه در **ربع چهارم** است.' },
        ],
      },
      {
        id: 'q-2-2-2',
        type: 'mcq',
        difficulty: 'کنکوری',
        source: 'مختصات نقطه روی دایره مثلثاتی (صفحه ۳۹ کتاب)',
        prompt: 'اگر نقطه $P\\left(m, -\\frac{3}{5}\\right)$ روی دایره مثلثاتی و در ربع سوم قرار داشته باشد، مقدار $\\tan\\theta$ برابر کدام است؟',
        options: [
          { label: '$-\\frac{3}{4}$' },
          { label: '$\\frac{3}{4}$' },
          { label: '$\\frac{4}{3}$' },
          { label: '$-\\frac{4}{3}$' },
        ],
        correctIndex: 1,
        hint: 'روی دایره واحد $m^2 + (-\\frac{3}{5})^2 = 1$ و در ربع سوم طول $m = \\cos\\theta$ منفی است.',
        solutionSteps: [
          { text: 'یافتن طول نقطه $P$ از معادله دایره واحد:', tex: 'm^2 + \\frac{9}{25} = 1 \\Rightarrow m^2 = \\frac{16}{25} \\xrightarrow{\\text{ربع سوم}} m = -\\frac{4}{5}' },
          { text: 'محاسبه تانژانت زاویه:', tex: '\\tan\\theta = \\frac{y}{x} = \\frac{-3/5}{-4/5} = \\frac{3}{4}' },
        ],
      },
      {
        id: 'q-2-2-3',
        type: 'numeric',
        difficulty: 'تمرین کتاب',
        source: 'زاویه‌های محوری',
        prompt: 'مقدار عددی عبارت $2\\sin 90^\\circ - 3\\cos 180^\\circ + 4\\sin 270^\\circ + \\cos 0^\\circ$ چقدر است؟',
        numericAnswer: 2,
        tolerance: 0.01,
        hint: '$\\sin 90^\\circ = 1$، $\\cos 180^\\circ = -1$، $\\sin 270^\\circ = -1$ و $\\cos 0^\\circ = 1$.',
        solutionSteps: [
          { text: 'جایگذاری مقادیر زاویه‌های محوری:', tex: '2(1) - 3(-1) + 4(-1) + 1 = 2 + 3 - 4 + 1 = 2' },
        ],
      },
    ],
  },

  {
    id: '2-3',
    chapterId: 2,
    numberFa: '۲-۳',
    title: 'روابط بین نسبت‌های مثلثاتی',
    bookPages: 'صفحه ۴۲ تا ۴۶',
    subtitle: 'اتحاد فیثاغورثی $\\sin^2\\alpha+\\cos^2\\alpha=1$، روابط تانژانت و کتانژانت، اتحادهای مثلثاتی و زاویه‌های مکمل و قرینه',
    konkoorWeight: 'فوق‌العاده پرتکرار',
    hasDynamicGenerator: true,
    summary: [
      'مهم‌ترین اتحاد مثلثاتی **اتحاد فیثاغورثی** است: $\\sin^2\\alpha + \\cos^2\\alpha = 1$. با تقسیم طرفین آن بر $\\cos^2\\alpha$ و $\\sin^2\\alpha$ دو اتحاد حیاتی دیگر به دست می‌آیند: $1 + \\tan^2\\alpha = \\frac{1}{\\cos^2\\alpha}$ و $1 + \\cot^2\\alpha = \\frac{1}{\\sin^2\\alpha}$.',
      'هرگاه یکی از چهار نسبت مثلثاتی و **ربع زاویه** معلوم باشد، می‌توان سه نسبت دیگر را دقیقاً با کمک اتحادها (یا رسم مثلث کمکی و سپس اعمال علامت ربع) پیدا کرد.',
      'تبدیل‌های زاویه‌های مرتبط در دایره مثلثاتی: برای **مکمل** ($180^\\circ - \\alpha$): $\\sin(180^\\circ - \\alpha) = \\sin\\alpha$ و $\\cos(180^\\circ - \\alpha) = -\\cos\\alpha$ و $\\tan(180^\\circ - \\alpha) = -\\tan\\alpha$؛ برای **قرینه** ($-\\alpha$): $\\sin(-\\alpha) = -\\sin\\alpha$ و $\\cos(-\\alpha) = \\cos\\alpha$.',
      'در اثبات **اتحادهای مثلثاتی**، معمولاً طرف پیچیده‌تر را بر حسب $\\sin$ و $\\cos$ می‌نویسیم، مخرج مشترک می‌گیریم و از اتحادهای جبری (مربع، مزدوج و مکعب) استفاده می‌کنیم.',
    ],
    keyConcepts: [
      {
        term: 'اتحادهای سه‌گانه پایه',
        definition: '$\\sin^2\\alpha + \\cos^2\\alpha = 1$، $1 + \\tan^2\\alpha = \\frac{1}{\\cos^2\\alpha}$ و $1 + \\cot^2\\alpha = \\frac{1}{\\sin^2\\alpha}$.',
      },
      {
        term: 'اتحادهای پرکاربرد کنکور',
        definition: '$(\\sin\\alpha \\pm \\cos\\alpha)^2 = 1 \\pm 2\\sin\\alpha\\cos\\alpha$ و $\\sin^4\\alpha - \\cos^4\\alpha = \\sin^2\\alpha - \\cos^2\\alpha$.',
      },
      {
        term: 'زاویه‌های مکمل و قرینه',
        definition: 'کسینوس زوج است ($\\cos(-\\alpha)=\\cos\\alpha$) و سینوس و تانژانت فردند ($\\sin(-\\alpha)=-\\sin\\alpha$). دو زاویه مکمل سینوس برابر ولی کسینوس قرینه دارند.',
      },
    ],
    formulas: [
      {
        id: 'f-2-3-pyth',
        label: 'اتحاد اصلی مثلثات و دو نتیجه مستقیم آن',
        tex: '\\sin^2\\alpha + \\cos^2\\alpha = 1, \\qquad 1 + \\tan^2\\alpha = \\frac{1}{\\cos^2\\alpha}, \\qquad 1 + \\cot^2\\alpha = \\frac{1}{\\sin^2\\alpha}',
        bookRef: 'درس سوم، صفحات ۴۲ و ۴۳',
        variables: [
          { symbol: '\\sin^2\\alpha', meaning: 'مربع سینوس زاویه ($(\\sin\\alpha)^2$)' },
          { symbol: '\\cos^2\\alpha', meaning: 'مربع کسینوس زاویه ($(\\cos\\alpha)^2$)' },
          { symbol: '\\tan\\alpha, \\cot\\alpha', meaning: 'تانژانت و کتانژانت زاویه ($\\tan\\alpha \\cdot \\cot\\alpha = 1$)' },
        ],
        konkoorNote: 'اگر $\\tan\\alpha + \\cot\\alpha = k$ داده شود، یادتان باشد $\\tan\\alpha + \\cot\\alpha = \\frac{1}{\\sin\\alpha\\cos\\alpha}$ و $\\tan^2\\alpha + \\cot^2\\alpha = k^2 - 2$!',
      },
      {
        id: 'f-2-3-sumprod',
        label: 'اتحاد مربع مجموع/تفاضل سینوس و کسینوس',
        tex: '(\\sin\\alpha + \\cos\\alpha)^2 = 1 + 2\\sin\\alpha\\cos\\alpha, \\qquad (\\sin\\alpha - \\cos\\alpha)^2 = 1 - 2\\sin\\alpha\\cos\\alpha',
        bookRef: 'کاربرد اتحادها، صفحه ۴۴',
        variables: [
          { symbol: '\\sin\\alpha + \\cos\\alpha', meaning: 'مجموع سینوس و کسینوس یک زاویه' },
          { symbol: '\\sin\\alpha \\cos\\alpha', meaning: 'حاصل‌ضرب سینوس و کسینوس' },
        ],
        konkoorNote: 'تیپ بسیار محبوب کنکور: با داشتن $\\sin\\alpha + \\cos\\alpha$، دو طرف را به توان ۲ برسانید تا $\\sin\\alpha\\cos\\alpha$ فوراً پیدا شود!',
      },
    ],
    konkoorTips: [
      'اگر در عبارتی فقط توان‌های یکسان از $\\sin\\alpha$ و $\\cos\\alpha$ به صورت کسری بود (مثل $\\frac{2\\sin\\alpha + 3\\cos\\alpha}{\\sin\\alpha - \\cos\\alpha}$) و مقدار $\\tan\\alpha$ معلوم بود، صورت و مخرج را بر $\\cos\\alpha$ تقسیم کنید تا کل کسر بر حسب $\\tan\\alpha$ شود!',
      'به یاد بسپارید: $\\sin^4\\alpha + \\cos^4\\alpha = 1 - 2\\sin^2\\alpha\\cos^2\\alpha$ و $\\sin^6\\alpha + \\cos^6\\alpha = 1 - 3\\sin^2\\alpha\\cos^2\\alpha$.',
      'هنگام گرفتن جذر از $\\sin^2\\alpha$ یا $\\cos^2\\alpha$، علامت $\\pm$ را دقیقاً بر اساس **ربع داده‌شده در صورت سؤال** انتخاب کنید.',
    ],
    commonTraps: [
      'پس از رسیدن به $\\cos^2\\alpha = \\frac{9}{25}$، فراموش نکنید اگر زاویه در ربع دوم یا سوم باشد، پاسخ $\\cos\\alpha = -\\frac{3}{5}$ است نه $+\\frac{3}{5}$!',
      'اتحاد $1 + \\tan^2\\alpha = \\frac{1}{\\cos^2\\alpha}$ فقط زمانی معتبر است که $\\cos\\alpha \\neq 0$ باشد.',
    ],
    questions: [
      {
        id: 'q-2-3-1',
        type: 'mcq',
        difficulty: 'کنکوری',
        source: 'مشابه مثال صفحه ۴۳ کتاب درسی',
        prompt: 'اگر $\\tan\\alpha = -\\frac{4}{3}$ و انتهای زاویه $\\alpha$ در ربع دوم باشد، مقدار $\\sin\\alpha + \\cos\\alpha$ کدام است؟',
        options: [
          { label: '$\\frac{1}{5}$' },
          { label: '$-\\frac{1}{5}$' },
          { label: '$\\frac{7}{5}$' },
          { label: '$-\\frac{7}{5}$' },
        ],
        correctIndex: 0,
        hint: 'در مثلث کمکی $(3, 4, 5)$، در ربع دوم $\\sin\\alpha > 0$ و $\\cos\\alpha < 0$ است.',
        solutionSteps: [
          { text: 'از $1 + \\tan^2\\alpha = \\frac{1}{\\cos^2\\alpha}$:', tex: '1 + \\frac{16}{9} = \\frac{25}{9} = \\frac{1}{\\cos^2\\alpha} \\Rightarrow \\cos^2\\alpha = \\frac{9}{25}' },
          { text: 'در ربع دوم $\\cos\\alpha < 0$ و $\\sin\\alpha > 0$:', tex: '\\cos\\alpha = -\\frac{3}{5}, \\qquad \\sin\\alpha = \\tan\\alpha \\cdot \\cos\\alpha = \\frac{4}{5}' },
          { text: 'جمع دو نسبت:', tex: '\\sin\\alpha + \\cos\\alpha = \\frac{4}{5} - \\frac{3}{5} = \\frac{1}{5}' },
        ],
      },
      {
        id: 'q-2-3-2',
        type: 'mcq',
        difficulty: 'کنکوری',
        source: 'تیپ پرتکرار کنکور سراسری',
        prompt: 'اگر $\\sin\\theta - \\cos\\theta = \\frac{1}{2}$ باشد، مقدار $\\sin\\theta \\cdot \\cos\\theta$ کدام است؟',
        options: [
          { label: '$\\frac{3}{8}$' },
          { label: '$\\frac{3}{4}$' },
          { label: '$\\frac{1}{4}$' },
          { label: '$-\\frac{3}{8}$' },
        ],
        correctIndex: 0,
        hint: 'دو طرف تساوی را به توان ۲ برسانید و از $\\sin^2\\theta + \\cos^2\\theta = 1$ استفاده کنید.',
        solutionSteps: [
          { text: 'به توان ۲ رساندن دو طرف:', tex: '(\\sin\\theta - \\cos\\theta)^2 = \\frac{1}{4} \\Rightarrow 1 - 2\\sin\\theta\\cos\\theta = \\frac{1}{4}' },
          { text: 'یافتن حاصل‌ضرب:', tex: '2\\sin\\theta\\cos\\theta = \\frac{3}{4} \\Rightarrow \\sin\\theta\\cos\\theta = \\frac{3}{8}' },
        ],
      },
      {
        id: 'q-2-3-3',
        type: 'numeric',
        difficulty: 'کنکوری',
        source: 'تبدیل کسر همگن به تانژانت',
        prompt: 'اگر $\\tan\\alpha = 2$ باشد، مقدار عبارت $\\frac{3\\sin\\alpha + 2\\cos\\alpha}{\\sin\\alpha - \\cos\\alpha}$ چقدر است؟',
        numericAnswer: 8,
        tolerance: 0.01,
        hint: 'صورت و مخرج کسر را بر $\\cos\\alpha$ تقسیم کنید تا همه چیز بر حسب $\\tan\\alpha$ نوشته شود.',
        solutionSteps: [
          { text: 'تقسیم صورت و مخرج بر $\\cos\\alpha$:', tex: '\\frac{3\\tan\\alpha + 2}{\\tan\\alpha - 1} = \\frac{3(2) + 2}{2 - 1} = \\frac{8}{1} = 8' },
        ],
      },
    ],
  },
];
