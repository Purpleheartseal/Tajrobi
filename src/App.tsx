import React, { useEffect, useMemo, useState } from 'react';
import {
  Atom,
  FlaskConical,
  Sigma,
  Search,
  Moon,
  Sun,
  BookOpen,
  Sparkles,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  CheckCircle2,
  GraduationCap,
  Layers,
  Calculator,
  X,
  Compass,
} from 'lucide-react';
import catalogRaw from './data/catalog.json';
import { CatalogBook, CatalogData, GradeNum, SubjectKey } from './types/catalog';

const catalog = catalogRaw as CatalogData;

const STORAGE_HUB_THEME = 'tajrobi_hub_dark_v1';

interface BookProgress {
  visited: number;
  solved: number;
}

function readBookProgress(prefix: string): BookProgress {
  try {
    const vRaw = localStorage.getItem(`${prefix}_visited_v1`);
    const sRaw = localStorage.getItem(`${prefix}_solved_v1`);
    const visited = vRaw ? JSON.parse(vRaw).length : 0;
    const solved = sRaw ? JSON.parse(sRaw).length : 0;
    return { visited, solved };
  } catch {
    return { visited: 0, solved: 0 };
  }
}

const subjectConfig: Record<
  SubjectKey,
  {
    label: string;
    icon: React.FC<{ className?: string }>;
    gradient: string;
    badge: string;
    border: string;
    ring: string;
    bar: string;
    btn: string;
  }
> = {
  physics: {
    label: 'فیزیک',
    icon: Atom,
    gradient: 'from-cyan-500 to-blue-600',
    badge: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/70 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800',
    border: 'hover:border-cyan-400 dark:hover:border-cyan-500',
    ring: 'focus:ring-cyan-500',
    bar: 'bg-gradient-to-l from-cyan-500 to-blue-600',
    btn: 'bg-gradient-to-l from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700',
  },
  chemistry: {
    label: 'شیمی',
    icon: FlaskConical,
    gradient: 'from-emerald-500 to-teal-600',
    badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    border: 'hover:border-emerald-400 dark:hover:border-emerald-500',
    ring: 'focus:ring-emerald-500',
    bar: 'bg-gradient-to-l from-emerald-500 to-teal-600',
    btn: 'bg-gradient-to-l from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700',
  },
  math: {
    label: 'ریاضی',
    icon: Sigma,
    gradient: 'from-violet-500 to-indigo-600',
    badge: 'bg-violet-100 text-violet-800 dark:bg-violet-950/70 dark:text-violet-300 border-violet-200 dark:border-violet-800',
    border: 'hover:border-violet-400 dark:hover:border-violet-500',
    ring: 'focus:ring-violet-500',
    bar: 'bg-gradient-to-l from-violet-500 to-indigo-600',
    btn: 'bg-gradient-to-l from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700',
  },
};

export default function App() {
  const [subjectFilter, setSubjectFilter] = useState<'all' | SubjectKey>('all');
  const [gradeFilter, setGradeFilter] = useState<'all' | GradeNum>('all');
  const [search, setSearch] = useState('');
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, BookProgress>>({});

  const [dark, setDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_HUB_THEME) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem(STORAGE_HUB_THEME, dark ? '1' : '0');
    } catch {}
  }, [dark]);

  // Read live progress across all 9 books on load and on tab focus
  useEffect(() => {
    const refresh = () => {
      const next: Record<string, BookProgress> = {};
      for (const b of catalog.books) {
        next[b.slug] = readBookProgress(b.storagePrefix);
      }
      setProgressMap(next);
    };
    refresh();
    window.addEventListener('focus', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const syncThemeToAllBooks = (nextDark: boolean) => {
    setDark(nextDark);
    try {
      for (const b of catalog.books) {
        localStorage.setItem(`${b.storagePrefix}_dark_v1`, nextDark ? '1' : '0');
      }
      localStorage.setItem('lab_physics_dark_v1', nextDark ? '1' : '0');
      localStorage.setItem('lab_chemistry_dark_v1', nextDark ? '1' : '0');
      localStorage.setItem('lab_math_dark_v1', nextDark ? '1' : '0');
    } catch {}
  };

  const totals = useMemo(() => {
    const books = catalog.books.length;
    const chapters = catalog.books.reduce((s, b) => s + b.chapterCount, 0);
    const lessons = catalog.books.reduce((s, b) => s + b.lessonCount, 0);
    const formulas = catalog.books.reduce((s, b) => s + b.formulaCount, 0);
    const questions = catalog.books.reduce((s, b) => s + b.questionCount, 0);
    const dynamics = catalog.books.reduce((s, b) => s + b.dynamicCount, 0);
    const visited = catalog.books.reduce((s, b) => s + Math.min(b.lessonCount, progressMap[b.slug]?.visited ?? 0), 0);
    const solved = catalog.books.reduce((s, b) => s + (progressMap[b.slug]?.solved ?? 0), 0);
    return { books, chapters, lessons, formulas, questions, dynamics, visited, solved };
  }, [progressMap]);

  const subjectStats = useMemo(() => {
    const keys: SubjectKey[] = ['physics', 'chemistry', 'math'];
    return keys.map((key) => {
      const list = catalog.books.filter((b) => b.subject === key);
      const totalLessons = list.reduce((s, b) => s + b.lessonCount, 0);
      const visited = list.reduce((s, b) => s + Math.min(b.lessonCount, progressMap[b.slug]?.visited ?? 0), 0);
      const totalQuestions = list.reduce((s, b) => s + b.questionCount, 0);
      const solved = list.reduce((s, b) => s + (progressMap[b.slug]?.solved ?? 0), 0);
      const pct = totalLessons > 0 ? Math.round((visited / totalLessons) * 100) : 0;
      return { key, list, totalLessons, visited, totalQuestions, solved, pct };
    });
  }, [progressMap]);

  const filteredBooks = useMemo(() => {
    return catalog.books.filter((b) => {
      if (subjectFilter !== 'all' && b.subject !== subjectFilter) return false;
      if (gradeFilter !== 'all' && b.grade !== gradeFilter) return false;
      return true;
    });
  }, [subjectFilter, gradeFilter]);

  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    const matches: {
      book: CatalogBook;
      lessonId: string;
      numberFa: string;
      title: string;
      subtitle: string;
      chapterTitle: string;
      bookPages: string;
      konkoorWeight: string;
    }[] = [];

    for (const book of catalog.books) {
      if (subjectFilter !== 'all' && book.subject !== subjectFilter) continue;
      if (gradeFilter !== 'all' && book.grade !== gradeFilter) continue;
      for (const l of book.lessons) {
        const hay = `${book.title} ${book.subjectFa} ${book.gradeFa} ${l.chapterTitle} ${l.title} ${l.subtitle} ${l.id} ${l.numberFa}`.toLowerCase();
        if (hay.includes(q)) {
          matches.push({
            book,
            lessonId: l.id,
            numberFa: l.numberFa,
            title: l.title,
            subtitle: l.subtitle,
            chapterTitle: l.chapterTitle,
            bookPages: l.bookPages,
            konkoorWeight: l.konkoorWeight,
          });
        }
      }
    }
    return matches.slice(0, 36);
  }, [search, subjectFilter, gradeFilter]);

  const overallPct = totals.lessons > 0 ? Math.round((totals.visited / totals.lessons) * 100) : 0;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/85 dark:bg-slate-900/85 border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 via-cyan-600 to-emerald-500 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-black tracking-tight text-slate-900 dark:text-white">
                آزمایشگاه جامع کنکور تجربی
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
                فیزیک، شیمی و ریاضی — پایه‌های دهم، یازدهم و دوازدهم
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              <span>پیشرفت کل: {overallPct}٪</span>
              <span className="text-slate-400">({totals.visited}/{totals.lessons} درس)</span>
            </div>

            <button
              type="button"
              onClick={() => syncThemeToAllBooks(!dark)}
              title="تغییر تم روشن / تاریک برای سایت اصلی و همه کتاب‌ها"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
            >
              {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
              <span className="hidden sm:inline">{dark ? 'تم روشن' : 'تم تاریک'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        {/* Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-bl from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-9 shadow-xl border border-indigo-500/20">
          <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-cyan-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-emerald-500/20 blur-3xl" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-cyan-200">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>۹ کتاب رسمی آموزش و پرورش — یکپارچه و تعاملی</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black leading-snug">
                تمام آزمایشگاه‌های <span className="text-cyan-300">فیزیک</span>،{' '}
                <span className="text-emerald-300">شیمی</span> و{' '}
                <span className="text-violet-300">ریاضی</span> کنکور تجربی در یک جا
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-8 max-w-2xl">
                برای تک‌تک فصل‌ها و درس‌های هر ۹ کتاب دهم تا دوازدهم: آزمایشگاه بصری و شبیه‌ساز زنده، فرمول‌های
                تعاملی همراه با راهنمای نمادها، درسنامه و تله‌های کنکوری، فرمول‌نامه جامع و مولّد بی‌نهایت تمرین تصادفی.
              </p>

              {/* Global Search Bar */}
              <div className="relative max-w-xl pt-1">
                <Search className="w-5 h-5 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none mt-0.5" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="جست‌وجوی آنی در تمام ۱۸۵ درس (مثلاً: مشتق، استوکیومتری، قانون اسنل، تالس، pH، چگالی)..."
                  className="w-full pr-12 pl-10 py-3.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-white placeholder:text-slate-400 text-sm font-medium shadow-lg outline-none ring-2 ring-transparent focus:ring-cyan-400 transition-all"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="پاک کردن جست‌وجو"
                    className="absolute left-3 top-1/2 -translate-y-1/2 mt-0.5 p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* KPI Stats Grid */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 p-4 space-y-1">
                <div className="flex items-center gap-2 text-cyan-300 text-xs font-bold">
                  <BookOpen className="w-4 h-4" />
                  <span>پوشش کامل کتاب‌ها</span>
                </div>
                <div className="text-2xl sm:text-3xl font-black">{totals.books} کتاب</div>
                <div className="text-xs text-slate-300">{totals.chapters} فصل رسمی کتاب درسی</div>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 p-4 space-y-1">
                <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold">
                  <Compass className="w-4 h-4" />
                  <span>آزمایشگاه تعاملی</span>
                </div>
                <div className="text-2xl sm:text-3xl font-black">{totals.lessons} آزمایشگاه</div>
                <div className="text-xs text-slate-300">شبیه‌ساز اختصاصی برای هر درس</div>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 p-4 space-y-1">
                <div className="flex items-center gap-2 text-amber-300 text-xs font-bold">
                  <Layers className="w-4 h-4" />
                  <span>فرمول‌نامه زنده</span>
                </div>
                <div className="text-2xl sm:text-3xl font-black">{totals.formulas}+ فرمول</div>
                <div className="text-xs text-slate-300">با راهنمای کامل تک‌تک نمادها</div>
              </div>

              <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 p-4 space-y-1">
                <div className="flex items-center gap-2 text-violet-300 text-xs font-bold">
                  <Calculator className="w-4 h-4" />
                  <span>بانک تمرین + مولّد</span>
                </div>
                <div className="text-2xl sm:text-3xl font-black">{totals.questions}+ تست</div>
                <div className="text-xs text-slate-300">+ {totals.dynamics} مولّد تمرین تصادفی</div>
              </div>
            </div>
          </div>
        </section>

        {/* Global Search Results Drawer */}
        {search.trim().length > 0 && (
          <section className="rounded-2xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 p-5 shadow-md space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-black text-indigo-700 dark:text-indigo-300 flex items-center gap-2">
                <Search className="w-4 h-4" />
                <span>
                  نتایج جست‌وجو برای «{search.trim()}» ({searchResults.length} درس یافت شد)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSearch('')}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
              >
                بستن نتایج
              </button>
            </div>

            {searchResults.length === 0 ? (
              <div className="text-sm text-slate-500 dark:text-slate-400 py-4 text-center">
                درسی با این عبارت پیدا نشد. کلیدواژه ساده‌تری مثل «مشتق»، «اسید»، «موج» یا «دنباله» امتحان کنید.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[420px] overflow-y-auto pl-1">
                {searchResults.map((res) => {
                  const cfg = subjectConfig[res.book.subject];
                  return (
                    <a
                      key={`${res.book.slug}-${res.lessonId}`}
                      href={`./books/${res.book.slug}/?sub=${encodeURIComponent(res.lessonId)}`}
                      className="group flex flex-col justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/50 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-white dark:hover:bg-slate-800 transition-all"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${cfg.badge}`}>
                            {res.book.title}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">{res.numberFa}</span>
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {res.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                          {res.chapterTitle} • {res.bookPages}
                        </div>
                      </div>
                      <div className="mt-2.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                        <span>ورود مستقیم به آزمایشگاه</span>
                        <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
                      </div>
                    </a>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Free Lab Benches Showcase Section (Cross-Grade 10th-12th Sandboxes) */}
        <section className="rounded-3xl border border-amber-200/80 dark:border-amber-800/50 bg-gradient-to-l from-amber-50/80 via-white to-indigo-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/50 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/70 px-2.5 py-0.5 rounded-full border border-amber-200 dark:border-amber-800">
                <Sparkles className="w-3.5 h-3.5" />
                <span>تجمیعی هر سه پایه (دهم + یازدهم + دوازدهم)</span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mt-1.5">
                میز آزمایشگاه آزاد (ساخت و آزمایش بدون محدودیت)
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                مستقل از فصل و پایه، آزادانه مدار ببندید، مواد شیمیایی را تیتر و ترکیب کنید یا توابع و هندسه را زنده آزمایش کنید.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="./labs/physics/"
              className="group rounded-2xl border border-cyan-200/90 dark:border-cyan-800/70 bg-white dark:bg-slate-900/90 p-4 sm:p-5 shadow-sm hover:shadow-md hover:border-cyan-400 dark:hover:border-cyan-500 transition-all flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white flex items-center justify-center shadow-sm">
                    <Atom className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-cyan-100 dark:bg-cyan-950/70 text-cyan-800 dark:text-cyan-300">
                    ۴ ایستگاه آزاد
                  </span>
                </div>
                <h3 className="text-base font-black text-slate-900 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                  میز آزمایشگاه فیزیک
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-6">
                  مدارساز واقعی MNA (مقاومت، خازن، دیود، AC/DC)، مکانیک و انرژی، اپتیک و فوتوالکتریک، شاره‌ها و گرماسنجی مخلوط‌ها.
                </p>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-extrabold text-cyan-700 dark:text-cyan-400">
                <span>ورود به میز فیزیک (۱۰ تا ۱۲)</span>
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              </div>
            </a>

            <a
              href="./labs/chemistry/"
              className="group rounded-2xl border border-emerald-200/90 dark:border-emerald-800/70 bg-white dark:bg-slate-900/90 p-4 sm:p-5 shadow-sm hover:shadow-md hover:border-emerald-400 dark:hover:border-emerald-500 transition-all flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-sm">
                    <FlaskConical className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300">
                    ۴ ایستگاه آزاد
                  </span>
                </div>
                <h3 className="text-base font-black text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  میز آزمایشگاه شیمی
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-6">
                  تیتراسیون بورتی و pH، انحلال‌پذیری با چراغ بونزن، استوکیومتری و گرماشیمی، سلول گالوانی/برقکافت، تعادل لوشاتلیه و اتم‌ساز.
                </p>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                <span>ورود به میز شیمی (۱۰ تا ۱۲)</span>
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              </div>
            </a>

            <a
              href="./labs/math/"
              className="group rounded-2xl border border-violet-200/90 dark:border-violet-800/70 bg-white dark:bg-slate-900/90 p-4 sm:p-5 shadow-sm hover:shadow-md hover:border-violet-400 dark:hover:border-violet-500 transition-all flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white flex items-center justify-center shadow-sm">
                    <Sigma className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-violet-100 dark:bg-violet-950/70 text-violet-800 dark:text-violet-300">
                    ۴ ایستگاه آزاد
                  </span>
                </div>
                <h3 className="text-base font-black text-slate-900 dark:text-white group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                  میز آزمایشگاه ریاضی
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-6">
                  نمودارساز آزاد توابع با مشتق و حد زنده، هندسه تحلیلی و دایره مثلثاتی، دنباله و بهینه‌سازی هندسی، شبیه‌ساز مونت‌کارلو احتمال و آمار.
                </p>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-extrabold text-violet-700 dark:text-violet-400">
                <span>ورود به میز ریاضی (۱۰ تا ۱۲)</span>
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              </div>
            </a>
          </div>
        </section>

        {/* Subject Progress Summary Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {subjectStats.map((st) => {
            const cfg = subjectConfig[st.key];
            const Icon = cfg.icon;
            const active = subjectFilter === st.key;
            return (
              <button
                key={st.key}
                type="button"
                onClick={() => setSubjectFilter(active ? 'all' : st.key)}
                className={`text-right rounded-2xl border p-4 sm:p-5 transition-all cursor-pointer bg-white dark:bg-slate-900 shadow-sm ${
                  active
                    ? 'border-indigo-500 ring-2 ring-indigo-500/20'
                    : `border-slate-200 dark:border-slate-800 ${cfg.border}`
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${cfg.gradient} text-white flex items-center justify-center shadow-sm`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-base font-black text-slate-900 dark:text-white">
                        دروس {cfg.label} (دهم تا دوازدهم)
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        ۳ کتاب • {st.totalLessons} آزمایشگاه • {st.totalQuestions} تست
                      </div>
                    </div>
                  </div>
                  <span className="text-sm font-black text-slate-700 dark:text-slate-200">{st.pct}٪</span>
                </div>
                <div className="mt-3.5 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className={`h-full rounded-full ${cfg.bar} transition-all duration-500`} style={{ width: `${st.pct}%` }} />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{st.visited} از {st.totalLessons} درس مطالعه‌شده</span>
                  <span>{st.solved} تمرین حل‌شده</span>
                </div>
              </button>
            );
          })}
        </section>

        {/* Filter Bar */}
        <section className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3.5 shadow-sm">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">فیلتر درس:</span>
            {(
              [
                { k: 'all', label: 'همه دروس (۹ کتاب)' },
                { k: 'physics', label: 'فیزیک' },
                { k: 'chemistry', label: 'شیمی' },
                { k: 'math', label: 'ریاضی' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.k}
                type="button"
                onClick={() => setSubjectFilter(opt.k)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  subjectFilter === opt.k
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">فیلتر پایه:</span>
            {(
              [
                { k: 'all', label: 'همه پایه‌ها' },
                { k: 10, label: 'دهم' },
                { k: 11, label: 'یازدهم' },
                { k: 12, label: 'دوازدهم' },
              ] as const
            ).map((opt) => (
              <button
                key={String(opt.k)}
                type="button"
                onClick={() => setGradeFilter(opt.k)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  gradeFilter === opt.k
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>

        {/* Books Grid (3x3 Matrix) */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredBooks.map((book) => {
            const cfg = subjectConfig[book.subject];
            const Icon = cfg.icon;
            const prog = progressMap[book.slug] ?? { visited: 0, solved: 0 };
            const visitedClamped = Math.min(book.lessonCount, prog.visited);
            const pct = book.lessonCount > 0 ? Math.round((visitedClamped / book.lessonCount) * 100) : 0;
            const isExpanded = expandedSlug === book.slug;

            return (
              <article
                key={book.slug}
                className={`flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden transition-all hover:shadow-md ${cfg.border}`}
              >
                {/* Top Colored Header Strip */}
                <div className={`h-2 bg-gradient-to-l ${cfg.gradient}`} />

                <div className="p-5 flex-1 flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${cfg.gradient} text-white flex items-center justify-center shadow-sm shrink-0`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${cfg.badge}`}>
                            {book.subjectFa}
                          </span>
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            پایه {book.gradeFa}
                          </span>
                        </div>
                        <h3 className="text-lg font-black text-slate-900 dark:text-white mt-1">{book.title}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{book.officialName}</p>
                      </div>
                    </div>
                  </div>

                  {/* Stats Chips */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 py-2 px-1">
                      <div className="text-sm font-black text-slate-800 dark:text-white">{book.chapterCount}</div>
                      <div className="text-[10.5px] text-slate-500 dark:text-slate-400">فصل کتاب</div>
                    </div>
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 py-2 px-1">
                      <div className="text-sm font-black text-slate-800 dark:text-white">{book.lessonCount}</div>
                      <div className="text-[10.5px] text-slate-500 dark:text-slate-400">آزمایشگاه</div>
                    </div>
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 py-2 px-1">
                      <div className="text-sm font-black text-slate-800 dark:text-white">{book.questionCount}</div>
                      <div className="text-[10.5px] text-slate-500 dark:text-slate-400">تست و تمرین</div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-slate-500 dark:text-slate-400">
                        پیشرفت مطالعه ({visitedClamped}/{book.lessonCount} درس)
                      </span>
                      <span className="text-slate-700 dark:text-slate-200">{pct}٪</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className={`h-full rounded-full ${cfg.bar} transition-all`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>

                  {/* Expandable Chapters List */}
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-2">
                    <button
                      type="button"
                      onClick={() => setExpandedSlug(isExpanded ? null : book.slug)}
                      className="w-full flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 py-1 cursor-pointer"
                    >
                      <span>فهرست فصل‌ها و ورود سریع ({book.chapterCount} فصل)</span>
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    {isExpanded && (
                      <div className="mt-2 space-y-1.5 max-h-56 overflow-y-auto pl-1">
                        {book.chapters.map((ch) => (
                          <a
                            key={ch.id}
                            href={`./books/${book.slug}/?sub=${encodeURIComponent(ch.firstLessonId)}`}
                            className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 border border-slate-200/70 dark:border-slate-700/60 text-xs transition-colors"
                          >
                            <span className="font-bold text-slate-700 dark:text-slate-200 truncate">
                              فصل {ch.numberFa}: {ch.title}
                            </span>
                            <span className="shrink-0 text-[10.5px] font-semibold text-indigo-600 dark:text-indigo-400">
                              {ch.lessonCount} درس ←
                            </span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Launch CTA */}
                  <div className="mt-auto pt-1 space-y-2">
                    {book.slug === 'phys11' && (
                      <a
                        href="./books/phys11/?sub=circuit-builder"
                        className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-gradient-to-l from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 text-xs font-black shadow-sm transition-all"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>آزمایشگاه آزاد مدارساز (ساخت مدار تعاملی)</span>
                      </a>
                    )}
                    <a
                      href={`./books/${book.slug}/`}
                      className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-white text-sm font-extrabold shadow-sm transition-all ${cfg.btn}`}
                    >
                      <span>ورود به آزمایشگاه {book.title}</span>
                      <ArrowLeft className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-8 border-t border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div>
            سایت جامع و تعاملی کتاب‌های رشته علوم تجربی — منطبق با آخرین چاپ کتاب‌های درسی آموزش و پرورش
          </div>
          <div>
            پیشرفت شما در تمام ۹ کتاب به‌صورت خودکار در حافظه مرورگر ذخیره و همگام‌سازی می‌شود.
          </div>
        </div>
      </footer>
    </div>
  );
}
