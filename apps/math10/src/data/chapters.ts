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
    title: 'مجموعه، الگو و دنباله',
    subtitle: 'بازه‌های عددی، متناهی و نامتناهی، متمم و دمورگان، الگوها و دنباله‌های حسابی و هندسی',
    bookPages: 'صفحه ۱ تا ۲۷',
    konkoorShare: '۲ تا ۳ تست کنکور',
    accent: 'cyan',
    description:
      'ساختمان اعداد حقیقی و بازه‌ها روی محور، عملیات روی متمم و قوانین دمورگان، الگوهای خطی و درجه دوم، و قلب آزمون‌ها: دنباله‌های حسابی و هندسی همراه با واسطه و مجموع $S_n$.',
  },
  {
    id: 2,
    numberFa: '۲',
    title: 'مثلثات',
    subtitle: 'نسبت‌های مثلثاتی در مثلث قائم‌الزاویه، دایره مثلثاتی، شیب خط و اتحادهای مثلثاتی',
    bookPages: 'صفحه ۲۸ تا ۴۶',
    konkoorShare: '۱ تا ۲ تست کنکور (پایه یازدهم و دوازدهم)',
    accent: 'emerald',
    description:
      'نسبت‌های $\\sin, \\cos, \\tan, \\cot$ و زاویه‌های خاص، تحلیل کامل دایره مثلثاتی و علامت‌ها در چهار ربع، رابطه $m = \\tan\\alpha$ و اثبات اتحادهای کلیدی مثلثات.',
  },
  {
    id: 3,
    numberFa: '۳',
    title: 'توان‌های گویا و عبارت‌های جبری',
    subtitle: 'توان‌های صحیح و گویا، ریشه $n$ام، اتحادهای مکعب و چاق و لاغر، تجزیه و گویا کردن',
    bookPages: 'صفحه ۴۷ تا ۶۸',
    konkoorShare: '۱ تا ۲ تست مستقیم + پایه کل جبر',
    accent: 'violet',
    description:
      'قوانین توان و نماد علمی، ریشه‌های با فرجه زوج و فرد ($\\sqrt[2k]{a^{2k}}=|a|$)، تبدیل رادیکال به توان گویا، اتحادهای درجه سوم و گویا کردن مخرج کسرهای فرجه ۲ و ۳.',
  },
  {
    id: 4,
    numberFa: '۴',
    title: 'معادله‌ها و نامعادله‌ها',
    subtitle: 'معادله درجه دوم و دلتا، نمودار سهمی و رأس، جدول تعیین علامت و نامعادلات کسری و قدرمطلقی',
    bookPages: 'صفحه ۶۹ تا ۹۳',
    konkoorShare: '۲ تا ۳ تست کنکور',
    accent: 'amber',
    description:
      'حل جامع معادله درجه دوم ($\\Delta, S, P$)، رسم و تحلیل سهمی $y=ax^2+bx+c$ و مختصات رأس، جدول تعیین علامت چندجمله‌ای و کسری، و حل نامعادلات درجه دوم و قدرمطلقی.',
  },
  {
    id: 5,
    numberFa: '۵',
    title: 'تابع',
    subtitle: 'مفهوم تابع و آزمون خط قائم، دامنه و برد توابع، انواع توابع پایه و انتقال نمودارها',
    bookPages: 'صفحه ۹۴ تا ۱۱۷',
    konkoorShare: '۲ تا ۳ تست کنکور (ستون فقرات ریاضی)',
    accent: 'rose',
    description:
      'درک عمیق تابع و بازنمایی‌های آن، تعیین دقیق دامنه و برد از روی نمودار و ضابطه، شناخت توابع ثابت، همانی، خطی، قدرمطلق، پلکانی و چندضابطه‌ای همراه با انتقال نمودار.',
  },
  {
    id: 6,
    numberFa: '۶',
    title: 'شمارش، بدون شمردن',
    subtitle: 'اصل جمع و اصل ضرب، نمودار درختی، فاکتوریل و جایگشت، تبدیل و ترکیب (مثلث پاسکال)',
    bookPages: 'صفحه ۱۱۸ تا ۱۴۰',
    konkoorShare: '۱ تا ۲ تست کنکور',
    accent: 'sky',
    description:
      'مهارت‌های ترکیبیات کنکور: اصل جمع و اصل ضرب در ساخت اعداد، جایگشت‌های ساده و شرط‌دار ($n!$ و $P(n,r)$)، انتخاب بدون ترتیب ($\\binom{n}{r}$) و مسائل کمیته و هندسه.',
  },
  {
    id: 7,
    numberFa: '۷',
    title: 'آمار و احتمال',
    subtitle: 'فضای نمونه و احتمال پیشامدها، جامعه و نمونه‌گیری طبقه‌ای، و دسته‌بندی متغیرهای آماری',
    bookPages: 'صفحه ۱۴۱ تا ۱۷۰',
    konkoorShare: '۱ تا ۲ تست کنکور',
    accent: 'indigo',
    description:
      'محاسبه دقیق احتمال در فضاهای هم‌شانس، پیشامدهای ناسازگار و متمم، اصول علم آمار و نمونه‌گیری بدون سوگیری، و تشخیص کامل متغیرهای کمّی (گسسته/پیوسته) و کیفی (اسمی/ترتیبی).',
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
