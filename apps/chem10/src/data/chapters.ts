import { ChapterMeta, SubsectionData } from '../types/chemistry';
import { chapter1Subsections } from './chapter1';
import { chapter2Subsections } from './chapter2';
import { chapter3Subsections } from './chapter3';

export const chaptersMeta: ChapterMeta[] = [
  {
    id: 1,
    numberFa: '۱',
    title: 'کیهان زادگاه عنصرها',
    subtitle: 'ایزوتوپ‌ها و همجوشی، جرم اتمی میانگین، مول و آووگادرو، طیف خطی و بور، آرایش الکترونی آفبا، پیوند یونی و کووالانسی',
    bookPages: 'صفحه ۱ تا ۴۶',
    konkoorShare: 'حدود ۴ تا ۵ تست کنکور',
    accent: 'cyan',
    description:
      'ساختار اتم و بنیان محاسبات شیمی کنکور: عدد اتمی و جرمی، ایزوتوپ‌ها و پایداری هسته، جرم اتمی میانگین، مفهوم مول ($N_A$)، طیف نشری خطی هیدروژن، آرایش الکترونی آفبا تا $Z=36$، قاعده هشت‌تایی و ساختار لوویس.',
  },
  {
    id: 2,
    numberFa: '۲',
    title: 'ردّ پای گازها در زندگی',
    subtitle: 'هواکره و تقطیر هوای مایع، اکسیدهای بازی و اسیدی، موازنه واکنش‌ها، اثر گلخانه‌ای و اوزون، رفتار گازها و استوکیومتری',
    bookPages: 'صفحه ۴۷ تا ۸۴',
    konkoorShare: 'حدود ۴ تا ۵ تست کنکور',
    accent: 'emerald',
    description:
      'شیمی هواکره و استوکیومتری واکنش‌های گازی: تقطیر جزءبه‌جزء هوای مایع، نام‌گذاری اکسیدها و ترکیب‌های یونی/مولکولی، موازنه به روش وارسی، اثر گلخانه‌ای و شیمی سبز، چرخه اوزون، حجم مولی گازها در $\\text{STP}$ و استوکیومتری.',
  },
  {
    id: 3,
    numberFa: '۳',
    title: 'آب، آهنگ زندگی',
    subtitle: 'غلظت ppm و درصد جرمی، مولاریته و رقیق‌سازی، منحنی انحلال‌پذیری، قطبیت مولکول‌ها، پیوند هیدروژنی، انحلال و تصفیه آب',
    bookPages: 'صفحه ۸۵ تا ۱۲۲',
    konkoorShare: 'حدود ۴ تا ۵ تست کنکور',
    accent: 'violet',
    description:
      'شیمی محلول‌ها و نیروهای بین‌مولکولی: محاسبات $\\text{ppm}$، درصد جرمی و غلظت مولی، تحلیل منحنی انحلال‌پذیری و تبلور، قطبیت و گشتاور دوقطبی در میدان الکتریکی، پیوند هیدروژنی و ساختار یخ، قانون هنری و اسمز معکوس.',
  },
];

export const allSubsections: SubsectionData[] = [
  ...chapter1Subsections,
  ...chapter2Subsections,
  ...chapter3Subsections,
];
