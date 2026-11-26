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
    title: 'تابع',
    subtitle: 'توابع چندجمله‌ای و یکنوایی، ترکیب توابع و تبدیل نمودارها، تابع وارون',
    bookPages: 'صفحه ۱ تا ۳۰',
    konkoorShare: 'حدود ۲ تا ۳ تست کنکور',
    accent: 'cyan',
    description:
      'گسترش مفاهیم تابع برای کنکور تجربی: تابع درجه ۳ ($y = x^3$) و تعریف دقیق یکنوایی، دامنه و ضابطه ترکیب توابع ($(f \\circ g)(x)$)، تبدیل‌های $kf(x)$ و $f(kx)$، و وارون توابع کسری هموگرافیک، رادیکالی و درجه ۲ محدودشده.',
  },
  {
    id: 2,
    numberFa: '۲',
    title: 'مثلثات',
    subtitle: 'تناوب و تابع تانژانت، نسبت‌های دو برابر کمان و معادلات مثلثاتی',
    bookPages: 'صفحه ۳۱ تا ۴۸',
    konkoorShare: 'حدود ۲ تا ۳ تست کنکور',
    accent: 'emerald',
    description:
      'تحلیل کامل دوره‌تناوب ($T = \\frac{2\\pi}{|b|}$ و $T = \\frac{\\pi}{|b|}$)، نمودار و مجانب‌های $y = \\tan x$، اتحادهای $\\sin 2\\alpha$ و $\\cos 2\\alpha$، و حل و شمارش ریشه‌های معادلات مثلثاتی روی دایره مثلثاتی.',
  },
  {
    id: 3,
    numberFa: '۳',
    title: 'حد بی‌نهایت و حد در بی‌نهایت',
    subtitle: 'همسایگی، حد بی‌نهایت و مجانب قائم، حد در بی‌نهایت، مجانب افقی و حدهای رادیکالی',
    bookPages: 'صفحه ۴۹ تا ۶۴',
    konkoorShare: 'حدود ۲ تست کنکور',
    accent: 'violet',
    description:
      'تکمیل مبحث حد: تعیین علامت مخرج صفر از چپ و راست ($0^+, 0^-$) و تشخیص مجانب قائم $x = a$ از حفره، مقایسه بزرگ‌ترین توان صورت و مخرج برای مجانب افقی $y = L$ و قانون طلایی $\\sqrt{x^2} = |x|$.',
  },
  {
    id: 4,
    numberFa: '۴',
    title: 'مشتق',
    subtitle: 'مفهوم مشتق و خط مماس، مشتق‌پذیری و پیوستگی، قواعد مشتق‌گیری و آهنگ تغییر',
    bookPages: 'صفحه ۶۵ تا ۱۰۰',
    konkoorShare: 'حدود ۳ تا ۴ تست کنکور',
    accent: 'amber',
    description:
      'مهم‌ترین فصل ریاضی دوازدهم: شیب خط وتر و مماس، تعریف حدی $f\'(a)$، نقاط گوشه‌دار و مماس قائم، قواعد ضرب، تقسیم، زنجیره‌ای و مشتق مثلثاتی، و آهنگ تغییر متوسط و لحظه‌ای (سرعت و شتاب).',
  },
  {
    id: 5,
    numberFa: '۵',
    title: 'کاربرد مشتق',
    subtitle: 'نقاط بحرانی، جدول تغییرات، اکسترمم‌های نسبی و مطلق و مسائل بهینه‌سازی',
    bookPages: 'صفحه ۱۰۱ تا ۱۲۰',
    konkoorShare: 'حدود ۳ تست کنکور',
    accent: 'rose',
    description:
      'بهره‌برداری از مشتق در تحلیل نمودار و مسائل واقعی: یافتن نقاط بحرانی، آزمون مشتق اول، اکسترمم مطلق روی $[a, b]$، و بهینه‌سازی مساحت مستطیل، حجم جعبه مقوایی و کمترین هزینه دیوارکشی.',
  },
  {
    id: 6,
    numberFa: '۶',
    title: 'هندسه',
    subtitle: 'تفکر تجسمی، اجسام دورانی و مقاطع مخروطی (بیضی و سهمی)، معادله و وضعیت‌های دایره',
    bookPages: 'صفحه ۱۲۱ تا ۱۴۲',
    konkoorShare: 'حدود ۲ تست کنکور',
    accent: 'sky',
    description:
      'هندسه فضایی و تحلیلی پایه دوازدهم: دوران شکل‌ها و برش مخروط، مکان هندسی بیضی ($PF + PF\' = 2a$ و $a^2 = b^2 + c^2$) و سهمی، معادله استاندارد و گسترده دایره، و وضعیت نسبی خط و دایره ($d$ در برابر $R$).',
  },
  {
    id: 7,
    numberFa: '۷',
    title: 'احتمال',
    subtitle: 'افراز فضای نمونه، قانون احتمال کل و نمودار درختی دو مرحله‌ای',
    bookPages: 'صفحه ۱۴۳ تا ۱۴۸',
    konkoorShare: 'حدود ۱ تا ۲ تست کنکور',
    accent: 'indigo',
    description:
      'مبحث نمره‌آور و قطعی کنکور تجربی: افراز فضای نمونه $B_1, \\dots, B_k$، قانون احتمال کل ($P(A) = \\sum P(B_i)P(A|B_i)$) و مدل‌سازی مسائل تشخیص پزشکی، تولید کارخانه و انتقال مهره با درخت احتمال.',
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
