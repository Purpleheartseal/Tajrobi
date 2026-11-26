import React, { useState, useEffect } from 'react';
import { Sigma, TrendingUp, Compass, Sliders, BarChart3, Moon, Sun } from 'lucide-react';
import { GraphCalculusBench } from './components/GraphCalculusBench';
import { GeometryTrigBench } from './components/GeometryTrigBench';
import { SequenceOptimizeBench } from './components/SequenceOptimizeBench';
import { StatsProbBench } from './components/StatsProbBench';

type StationId = 'graph' | 'geometry' | 'optimize' | 'stats';

const STORAGE_THEME = 'lab_math_dark_v1';

const STATIONS: { id: StationId; title: string; subtitle: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'graph', title: '۱. نمودار، حد و مشتق', subtitle: 'تایپ آزاد توابع، مماس، وارون', icon: TrendingUp },
  { id: 'geometry', title: '۲. هندسه، دایره و مثلثات', subtitle: 'خط و دایره، بیضی، معادله مثلثاتی', icon: Compass },
  { id: 'optimize', title: '۳. دنباله و بهینه‌سازی', subtitle: 'بهینه‌سازی هندسی، حسابی و هندسی', icon: Sliders },
  { id: 'stats', title: '۴. آمار و مونت‌کارلو احتمال', subtitle: 'احتمال کل، بیز، نمودار جعبه‌ای', icon: BarChart3 },
];

export default function App() {
  const [station, setStation] = useState<StationId>(() => {
    try {
      const q = new URLSearchParams(window.location.search).get('station');
      if (q === 'graph' || q === 'geometry' || q === 'optimize' || q === 'stats') return q;
    } catch {}
    return 'graph';
  });

  const [dark, setDark] = useState<boolean>(() => {
    try {
      const own = localStorage.getItem(STORAGE_THEME);
      if (own !== null) return own === '1';
      return localStorage.getItem('tajrobi_hub_dark_v1') === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem(STORAGE_THEME, dark ? '1' : '0');
    } catch {}
  }, [dark]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white flex items-center justify-center shadow-sm">
              <Sigma className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-black">میز آزمایشگاه آزاد ریاضی</h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                تجمیعی پایه‌های دهم، یازدهم و دوازدهم تجربی
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            aria-label="تغییر تم روشن و تاریک"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-bold cursor-pointer"
          >
            {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-violet-600" />}
            <span className="hidden sm:inline">{dark ? 'تم روشن' : 'تم تاریک'}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 space-y-5">
        {/* 4 Station Switcher */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {STATIONS.map((s) => {
            const Icon = s.icon;
            const active = station === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStation(s.id)}
                className={`text-right p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
                  active
                    ? 'bg-gradient-to-l from-violet-600 to-indigo-600 text-white border-violet-600 shadow-md'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-violet-400'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    active ? 'bg-white/20 text-white' : 'bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-black truncate">{s.title}</div>
                  <div className={`text-[10.5px] truncate mt-0.5 ${active ? 'text-violet-100' : 'text-slate-500 dark:text-slate-400'}`}>
                    {s.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {station === 'graph' && <GraphCalculusBench />}
        {station === 'geometry' && <GeometryTrigBench />}
        {station === 'optimize' && <SequenceOptimizeBench />}
        {station === 'stats' && <StatsProbBench />}
      </main>
    </div>
  );
}
