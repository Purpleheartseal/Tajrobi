import { ChapterMeta, SubsectionData } from '../types/chemistry';
import { chapter1Subsections } from './chapter1';
import { chapter2Subsections } from './chapter2';
import { chapter3Subsections } from './chapter3';
import { chapter4Subsections } from './chapter4';

export const chaptersMeta: ChapterMeta[] = [
  {
    id: 1,
    numberFa: '۱',
    title: 'مولکول‌ها در خدمت تندرستی',
    subtitle: 'صابون‌ها و پاک‌کننده‌های غیرصابونی، کلوئیدها، اسید و باز آرنیوس، درجه و ثابت یونش ($K_a$) و مقیاس $\\text{pH}$',
    bookPages: 'صفحه ۱ تا ۳۶',
    konkoorShare: 'حدود ۴ تا ۵ تست کنکور',
    accent: 'cyan',
    description:
      'پایه اسید و باز و محلول‌ها در کنکور: ساختار دوقطبی صابون و اثر آب سخت، کلوئیدها، اسیدها و بازهای آرنیوس، رسانایی الکتریکی، درجه یونش ($\\alpha$)، ثابت یونش ($K_a$)، مقیاس $\\text{pH}$ و خنثی‌شدن.',
  },
  {
    id: 2,
    numberFa: '۲',
    title: 'آسایش و رفاه در سایه شیمی',
    subtitle: 'واکنش‌های اکسایش–کاهش و عدد اکسایش، سلول‌های گالوانی، پتانسیل استاندارد ($E^\\circ$)، سلول سوختی، برقکافت و خوردگی',
    bookPages: 'صفحه ۳۷ تا ۶۶',
    konkoorShare: 'حدود ۴ تا ۵ تست کنکور',
    accent: 'emerald',
    description:
      'قلب الکتروشیمی دوازدهم: تشخیص اکسنده و کاهنده با عدد اکسایش، ساختار سلول گالوانی و $\\text{emf}$، جدول $E^\\circ$، باتری لیتیومی و سلول سوختی $\\text{H}_2\\text{–}\\text{O}_2$، برقکافت، آبکاری، فرایند هال و حفاظت کاتدی.',
  },
  {
    id: 3,
    numberFa: '۳',
    title: 'شیمی جلوه‌ای از هنر، زیبایی و ماندگاری',
    subtitle: 'جامدهای کووالانسی (الماس، گرافیت، گرافن، سیلیس)، جامدهای مولکولی و قطبیت، جامدهای یونی و انرژی شبکه، جامدهای فلزی و تیتانیم',
    bookPages: 'صفحه ۶۷ تا ۹۰',
    konkoorShare: 'حدود ۳ تا ۴ تست کنکور',
    accent: 'violet',
    description:
      'رابطه ساختار با خواص در ۴ دسته جامد بلوری: شبکه اشتراکی کووالانسی، قطبیت و نقشه پتانسیل الکتروستاتیکی مولکول‌ها، عدد هم‌آرایی و آنتالپی فروپاشی شبکه یونی، مدل دریای الکترونی، رنگ و فلز راهبردی تیتانیم.',
  },
  {
    id: 4,
    numberFa: '۴',
    title: 'شیمی، راهی به‌سوی آینده‌ای روشن‌تر',
    subtitle: 'انرژی فعال‌سازی ($E_a$) و مبدل کاتالیستی، تعادل شیمیایی و ثابت تعادل ($K$)، اصل لوشاتلیه، فناوری شیمیایی و سنتز و بازیافت $\\text{PET}$',
    bookPages: 'صفحه ۹۱ تا ۱۲۳',
    konkoorShare: 'حدود ۴ تا ۵ تست کنکور',
    accent: 'amber',
    description:
      'سینتیک، تعادل و شیمی سبز کنکور: نمودار انرژی فعال‌سازی و نقش کاتالیزگر، مبدل کاتالیستی خودرو، فرایند هابر و ثابت تعادل $K$، تحلیل جابه‌جایی تعادل با اصل لوشاتلیه و مسیر سنتز و بازیافت پلی‌اتیلن ترفتالات ($\\text{PET}$).',
  },
];

export const allSubsections: SubsectionData[] = [
  ...chapter1Subsections,
  ...chapter2Subsections,
  ...chapter3Subsections,
  ...chapter4Subsections,
];
