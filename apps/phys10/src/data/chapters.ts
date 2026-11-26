import { ChapterMeta, SubsectionData } from '../types/physics';
import { chapter1Subsections } from './chapter1';
import { chapter2Subsections } from './chapter2';
import { chapter3Subsections } from './chapter3';
import { chapter4Subsections } from './chapter4';

export const chaptersMeta: ChapterMeta[] = [
  {
    id: 1,
    numberFa: '۱',
    title: 'فیزیک و اندازه‌گیری',
    subtitle: 'مدل‌سازی، کمیت‌های نرده‌ای و برداری، دستگاه SI، پیشوندها، دقت ابزار و چگالی',
    bookPages: 'صفحه ۱ تا ۲۲',
    konkoorShare: 'حدود ۱ تا ۲ تست کنکور',
    accent: 'cyan',
    description:
      'سنگ‌بنای کل فیزیک دبیرستان: تبدیل زنجیره‌ای یکاها و پیشوندهای SI، دقت ابزارهای مدرج و رقمی، رقم‌های بامعنا و مسائل پرتکرار چگالی ($\\rho = m/V$) شامل مخلوط، آلیاژ و حفره.',
  },
  {
    id: 2,
    numberFa: '۲',
    title: 'ویژگی‌های فیزیکی مواد',
    subtitle: 'حالت‌های ماده، نیروهای بین‌مولکولی، فشار در شاره‌ها، لوله U، شناوری و برنولی',
    bookPages: 'صفحه ۲۳ تا ۵۲',
    konkoorShare: 'حدود ۳ تا ۴ تست کنکور',
    accent: 'emerald',
    description:
      'فصل پرتست فشار و شاره‌ها: کشش سطحی و مویینگی، فشار در عمق مایع ($P = P_0 + \\rho g h$)، لوله‌های U شکل و مانومتر، اصل پاسکال و بالابر هیدرولیکی، شناوری ارشمیدس و معادله پیوستگی و برنولی.',
  },
  {
    id: 3,
    numberFa: '۳',
    title: 'کار، انرژی و توان',
    subtitle: 'انرژی جنبشی، کار نیروی ثابت، قضیه کار–انرژی، پتانسیل گرانشی، پایستگی، اتلاف و توان',
    bookPages: 'صفحه ۵۳ تا ۸۲',
    konkoorShare: 'حدود ۳ تست کنکور',
    accent: 'violet',
    description:
      'محور مکانیک پایه دهم: انرژی جنبشی ($K = \\frac{1}{2}mv^2$)، کار نیروی ثابت ($W = Fd\\cos\\theta$)، قضیه کار و انرژی جنبشی ($W_t = \\Delta K$)، پایستگی انرژی مکانیکی، کار نیروهای اتلافی، توان و بازده.',
  },
  {
    id: 4,
    numberFa: '۴',
    title: 'دما و گرما',
    subtitle: 'مقیاس‌های دما، انبساط طولی/سطحی/حجمی، گرمای ویژه، دمای تعادل، تغییر حالت و انتقال گرما',
    bookPages: 'صفحه ۸۳ تا ۱۲۲',
    konkoorShare: 'حدود ۳ تا ۴ تست کنکور',
    accent: 'amber',
    description:
      'مباحث شیرین و محاسباتی گرما: تبدیل سلسیوس–کلوین–فارنهایت، انبساط جامدات و سرریز مایعات، انبساط غیرعادی آب، دمای تعادل ($\\sum Q = 0$)، گرمای نهان ذوب و تبخیر و سه روش انتقال گرما.',
  },
];

export const allSubsections: SubsectionData[] = [
  ...chapter1Subsections,
  ...chapter2Subsections,
  ...chapter3Subsections,
  ...chapter4Subsections,
];
