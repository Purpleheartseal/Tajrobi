import { ChapterMeta, SubsectionData } from '../types/math';
import { chapter1Subsections } from './chapter1';
import { chapter2Subsections } from './chapter2';
import { chapter3Subsections } from './chapter3';
import { chapter4Subsections } from './chapter4';
import { chapter5Subsections } from './chapter5';
import { chapter6Subsections } from './chapter6';
import { chapter7Subsections } from './chapter7';

export const chaptersMeta: ChapterMeta[] = [
  {
    id: 1,
    numberFa: '۱',
    title: 'هندسه تحلیلی و جبر',
    subtitle: 'معادله خط و فاصله نقطه از خط، معادله و تابع درجه ۲، معادلات گویا و رادیکالی',
    bookPages: 'صفحه ۱ تا ۲۴',
    konkoorShare: 'حدود ۲ تا ۳ تست کنکور',
    accent: 'cyan',
    description:
      'پایه هندسه مختصاتی و معادلات: شیب، شرط موازی و عمود بودن، فاصله نقطه از خط ($d = \\frac{|ax_0+by_0+c|}{\\sqrt{a^2+b^2}}$)، رأس و ماکزیمم سهمی، تغییر متغیر و حذف ریشه اضافی در معادلات گویا و رادیکالی.',
  },
  {
    id: 2,
    numberFa: '۲',
    title: 'هندسه',
    subtitle: 'ترسیم‌های هندسی با خط‌کش و پرگار، استدلال و قضیه تالس، تشابه مثلث‌ها',
    bookPages: 'صفحه ۲۵ تا ۴۶',
    konkoorShare: 'حدود ۱ تا ۲ تست کنکور',
    accent: 'emerald',
    description:
      'هندسه اقلیدسی پایه یازدهم: عمودمنصف و نیمساز، قضیه تالس و تعمیم و عکس آن، برهان خلف و مثال نقض، حالت‌های تشابه ($AA, SAS, SSS$)، نسبت محیط ($k$) و مساحت ($k^2$) و روابط مثلث قائم‌الزاویه.',
  },
  {
    id: 3,
    numberFa: '۳',
    title: 'تابع',
    subtitle: 'توابع گویا، رادیکالی، قدر مطلق و جزء صحیح، تابع یک‌به‌یک و وارون، اعمال جبری توابع',
    bookPages: 'صفحه ۴۷ تا ۷۰',
    konkoorShare: 'حدود ۳ تا ۴ تست کنکور',
    accent: 'violet',
    description:
      'قلب مباحث تابع کنکور تجربی: دامنه و تساوی توابع، نمودار $|x|$ و تابع پله‌ای $[x]$، آزمون خط افقی و تقارن $f$ و $f^{-1}$ نسبت به $y=x$، و اعمال جبری روی توابع با اشتراک دامنه $D_f \\cap D_g$.',
  },
  {
    id: 4,
    numberFa: '۴',
    title: 'مثلثات',
    subtitle: 'درجه و رادیان، طول کمان و مساحت قطاع، روابط تکمیلی ربع‌ها و نمودار توابع مثلثاتی',
    bookPages: 'صفحه ۷۱ تا ۹۴',
    konkoorShare: 'حدود ۲ تا ۳ تست کنکور',
    accent: 'amber',
    description:
      'مثلثات کاربردی یازدهم: تبدیل درجه و رادیان ($l = R\\alpha$, $S = \\frac{1}{2}R^2\\alpha$)، دایره مثلثاتی و کاهش کمان‌های $\\frac{\\pi}{2}\\pm\\alpha$ و $\\pi\\pm\\alpha$، و تحلیل موج‌های $y = a\\sin(bx)+c$ و $\\cos$.',
  },
  {
    id: 5,
    numberFa: '۵',
    title: 'توابع نمایی و لگاریتمی',
    subtitle: 'تابع نمایی $a^x$، تابع لگاریتمی $\\log_a x$، معادلات، انتقال نمودارها و کاربردهای علمی',
    bookPages: 'صفحه ۹۵ تا ۱۱۸',
    konkoorShare: 'حدود ۲ تست کنکور',
    accent: 'rose',
    description:
      'از پایه‌ترین و شیرین‌ترین تست‌های کنکور: رشد و زوال نمایی، قوانین و معادلات لگاریتمی با شرط دامنه، تقارن $a^x$ و $\\log_a x$ و کاربردهای ریشتر، دسی‌بل، $\\text{pH}$ و نیمه‌عمر.',
  },
  {
    id: 6,
    numberFa: '۶',
    title: 'حد و پیوستگی',
    subtitle: 'فرایندهای حدی، حد چپ و راست، رفع ابهام $\\frac{0}{0}$، حد قدرمطلق و براکت و پیوستگی',
    bookPages: 'صفحه ۱۱۹ تا ۱۴۲',
    konkoorShare: 'حدود ۳ تست کنکور',
    accent: 'sky',
    description:
      'دروازه ورود به حساب دیفرانسیل: مفهوم شهودی حد، شرط برابری حد راست و چپ، رفع ابهام $\\frac{0}{0}$ با تجزیه و گویا کردن، حدهای یک‌طرفه $[x]$ و $|x|$ و بررسی پیوستگی در نقطه و بازه.',
  },
  {
    id: 7,
    numberFa: '۷',
    title: 'آمار و احتمال',
    subtitle: 'احتمال شرطی و پیشامدهای مستقل، چارک‌ها و نمودار جعبه‌ای، واریانس، انحراف معیار و $CV$',
    bookPages: 'صفحه ۱۴۳ تا ۱۶۶',
    konkoorShare: 'حدود ۲ تا ۳ تست کنکور',
    accent: 'indigo',
    description:
      'مباحث نمره‌آور و قطعی کنکور: احتمال شرطی ($P(A|B)$)، قانون ضرب و استقلال دو پیشامد، شاخص‌های گرایش به مرکز و پراکندگی ($IQR, \\sigma^2, \\sigma, CV$) و اثر تبدیل خطی بر داده‌ها.',
  },
];

export const allSubsections: SubsectionData[] = [
  ...chapter1Subsections,
  ...chapter2Subsections,
  ...chapter3Subsections,
  ...chapter4Subsections,
  ...chapter5Subsections,
  ...chapter6Subsections,
  ...chapter7Subsections,
];
