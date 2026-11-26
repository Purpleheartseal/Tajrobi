import { ChapterMeta, SubsectionData } from '../types/chemistry';
import { chapter1Subsections } from './chapter1';
import { chapter2Subsections } from './chapter2';
import { chapter3Subsections } from './chapter3';

export const chaptersMeta: ChapterMeta[] = [
  {
    id: 1,
    numberFa: '۱',
    title: 'قدر هدایای زمینی را بدانیم',
    subtitle: 'روندهای جدول دوره‌ای، فلزهای واسطه، استخراج فلزها، خلوص و بازده، نفت و هیدروکربن‌ها',
    bookPages: 'صفحه ۱ تا ۵۰',
    konkoorShare: 'حدود ۵ تا ۶ تست کنکور',
    accent: 'cyan',
    description:
      'سنگ‌بنای شیمی معدنی و آلی یازدهم: روند شعاع اتمی و خصلت فلزی/نافلزی، آرایش الکترونی و کاتیون‌های فلزهای دسته $d$، استخراج آهن و مس و محاسبات درصد خلوص و بازده درصدی، پالایش نفت خام، نام‌گذاری آیوپاک آلکان‌ها، آلکن‌ها، آلکین‌ها و هیدروکربن‌های حلقوی و آروماتیک.',
  },
  {
    id: 2,
    numberFa: '۲',
    title: 'در پی غذای سالم',
    subtitle: 'دما و گرما، ظرفیت گرمایی، آنتالپی و پیوند، قانون هس، سینتیک شیمیایی و سرعت متوسط',
    bookPages: 'صفحه ۵۱ تا ۹۸',
    konkoorShare: 'حدود ۵ تا ۶ تست کنکور',
    accent: 'emerald',
    description:
      'پرمسئله‌ترین فصل شیمی یازدهم در کنکور: تفاوت دما و گرما ($Q = mc\\Delta\\theta$)، ارزش سوختی مواد غذایی، گرماشیمی و نمودار آنتالپی، محاسبه $\\Delta H$ با آنتالپی پیوند و قانون هس، عوامل مؤثر بر سرعت واکنش و تحلیل کمی نمودارهای مول–زمان و غلظت–زمان.',
  },
  {
    id: 3,
    numberFa: '۳',
    title: 'پوشاک، نیازی پایان‌ناپذیر',
    subtitle: 'درشت‌مولکول‌ها، بسپارش افزایشی، گروه‌های عاملی، استرها، پلی‌استرها، پلی‌آمیدها و پلیمر سبز',
    bookPages: 'صفحه ۹۹ تا ۱۲۳',
    konkoorShare: 'حدود ۳ تا ۴ تست کنکور',
    accent: 'violet',
    description:
      'شیمی آلی و پلیمرهای کاربردی: ساختار و جرم مولی پلیمرهای افزایشی (پلی‌اتن سبک و سنگین، تفلون، PVC)، قطبیت و انحلال‌پذیری الکل‌ها و اسیدها، واکنش استری و آمیدی شدن، ساخت و آبکافت پلی‌استر و پلی‌آمید (کولار) و پلیمرهای زیست‌تخریب‌پذیر (PLA).',
  },
];

export const allSubsections: SubsectionData[] = [
  ...chapter1Subsections,
  ...chapter2Subsections,
  ...chapter3Subsections,
];
