import React, { useEffect, useState } from 'react';
import {
  FlaskConical,
  Droplets,
  Flame,
  Zap,
  Atom,
  Moon,
  Sun,
  Sparkles,
} from 'lucide-react';
import { SolutionsTitrationBench } from './components/SolutionsTitrationBench';
import { ReactionsKineticsBench } from './components/ReactionsKineticsBench';
import { ElectrochemBench } from './components/ElectrochemBench';
import { EquilibriumAtomBench } from './components/EquilibriumAtomBench';

export type StationId = 'titration' | 'kinetics' | 'electrochem' | 'equilibrium';

const STORAGE_THEME = 'lab_chemistry_dark_v1';
const STORAGE_HUB_THEME = 'tajrobi_hub_dark_v1';

interface StationMeta {
  id: StationId;
  titleFa: string;
  subtitleFa: string;
  gradesFa: string;
  icon: React.FC<{ className?: string }>;
  activeClass: string;
}

const STATIONS: StationMeta[] = [
  {
    id: 'titration',
    titleFa: 'تیتراسیون، pH و انحلال‌پذیری',
    subtitleFa: 'بورت، شناساگر، رسانایی و چراغ بونزن',
    gradesFa: 'شیمی ۱۰ و ۱۲',
    icon: Droplets,
    activeClass: 'from-emerald-600 to-teal-600 shadow-emerald-500/25',
  },
  {
    id: 'kinetics',
    titleFa: 'واکنش‌ها، سینتیک و گرماسنجی',
    subtitleFa: 'محدودکننده، سرنگ گاز، سرعت و Ea',
    gradesFa: 'شیمی ۱۰ و ۱۱',
    icon: Flame,
    activeClass: 'from-orange-500 to-rose-600 shadow-orange-500/25',
  },
  {
    id: 'electrochem',
    titleFa: 'الکتروشیمی (گالوانی و برقکافت)',
    subtitleFa: 'سری E°، پل نمکی، برقکافت آب و آبکاری',
    gradesFa: 'شیمی ۱۲ فصل ۲',
    icon: Zap,
    activeClass: 'from-cyan-600 to-blue-600 shadow-cyan-500/25',
  },
  {
    id: 'equilibrium',
    titleFa: 'تعادل لوشاتلیه، اتم و VSEPR',
    subtitleFa: 'هابر، NO₂، آرایش آفبا و هندسه سه‌بعدی',
    gradesFa: 'شیمی ۱۰ و ۱۲',
    icon: Atom,
    activeClass: 'from-indigo-600 to-violet-600 shadow-indigo-500/25',
  },
];

function isValidStation(val: string | null): val is StationId {
  return val === 'titration' || val === 'kinetics' || val === 'electrochem' || val === 'equilibrium';
}

function getInitialStation(propStation?: StationId): StationId {
  if (propStation && isValidStation(propStation)) return propStation;
  if (typeof window === 'undefined') return 'titration';
  try {
    const q = new URLSearchParams(window.location.search).get('station');
    return isValidStation(q) ? q : 'titration';
  } catch {
    return 'titration';
  }
}

export interface AppProps {
  initialStation?: StationId;
}

export default function App({ initialStation }: AppProps) {
  const [station, setStation] = useState<StationId>(() => getInitialStation(initialStation));

  const [dark, setDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const own = localStorage.getItem(STORAGE_THEME);
      if (own !== null) return own === '1';
      return localStorage.getItem(STORAGE_HUB_THEME) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem(STORAGE_THEME, dark ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }, [dark]);

  const handleSelectStation = (next: StationId) => {
    setStation(next);
    if (typeof window !== 'undefined') {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('station', next);
        window.history.replaceState({}, '', url.toString());
      } catch {
        // ignore URL update errors
      }
    }
  };

  return (
    <div className="chem-workbench-bg min-h-screen text-slate-900 transition-colors dark:text-slate-100">
      {/* Workbench Header */}
      <header className="sticky top-0 z-40 border-b border-amber-200/80 bg-[#fbf8f1]/90 backdrop-blur-md dark:border-slate-800 dark:bg-[#0b1220]/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25">
              <FlaskConical className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base font-black tracking-tight text-slate-900 dark:text-white sm:text-lg">
                  میز آزمایشگاه آزاد شیمی — دهم، یازدهم و دوازدهم
                </h1>
                <span className="hidden items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 sm:inline-flex">
                  <Sparkles className="h-3 w-3" />
                  <span>شبیه‌ساز کمی و آزاد</span>
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                آزمایش آزاد با بورت تیتراسیون، چراغ بونزن، گرماسنج، سلول گالوانی و راکتور لوشاتلیه
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            aria-label="تغییر تم روشن و تاریک"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300/80 bg-white/90 px-3 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {dark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-600" />}
            <span className="hidden sm:inline">{dark ? 'میز روشن' : 'بلوپرینت شب'}</span>
          </button>
        </div>

        {/* 4-Station Switcher Bar */}
        <div className="mx-auto max-w-7xl px-4 pb-3">
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            {STATIONS.map((st) => {
              const Icon = st.icon;
              const isActive = station === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleSelectStation(st.id)}
                  className={`flex items-center gap-2.5 rounded-2xl border p-2.5 text-right transition ${
                    isActive
                      ? `border-transparent bg-gradient-to-l ${st.activeClass} text-white shadow-md`
                      : 'border-amber-200/70 bg-white/80 text-slate-700 hover:border-emerald-300 hover:bg-white dark:border-slate-800 dark:bg-slate-900/75 dark:text-slate-200 dark:hover:border-slate-700'
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-extrabold sm:text-[13px]">{st.titleFa}</div>
                    <div
                      className={`truncate text-[10px] ${
                        isActive ? 'text-white/85' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {st.subtitleFa}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Active Station Workbench */}
      <main className="mx-auto max-w-7xl px-4 py-5">
        {station === 'titration' && <SolutionsTitrationBench />}
        {station === 'kinetics' && <ReactionsKineticsBench />}
        {station === 'electrochem' && <ElectrochemBench />}
        {station === 'equilibrium' && <EquilibriumAtomBench />}
      </main>

      <footer className="mx-auto mt-6 max-w-7xl border-t border-amber-200/70 px-4 py-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        میز آزمایشگاه آزاد شیمی — پوشش کامل آزمایش‌های کمی شیمی دهم، یازدهم و دوازدهم رشته علوم تجربی
      </footer>
    </div>
  );
}
