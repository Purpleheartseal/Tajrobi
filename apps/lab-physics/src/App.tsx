import React, { useState, useEffect } from 'react';
import {
  Zap,
  Gauge,
  Sparkles,
  Droplets,
  Moon,
  Sun,
  Atom,
} from 'lucide-react';
import { CircuitsBench } from './components/CircuitsBench';
import { MechanicsBench } from './components/MechanicsBench';
import { OpticsWavesBench } from './components/OpticsWavesBench';
import { FluidsThermoBench } from './components/FluidsThermoBench';

export type StationId = 'circuits' | 'mechanics' | 'optics' | 'fluids';

const STORAGE_THEME = 'lab_physics_dark_v1';
const FALLBACK_HUB_THEME = 'tajrobi_hub_dark_v1';

const STATIONS: {
  id: StationId;
  title: string;
  shortTitle: string;
  gradeBadge: string;
  icon: React.FC<{ className?: string }>;
  activeClass: string;
}[] = [
  {
    id: 'circuits',
    title: 'مدارساز الکتریکی (MNA)',
    shortTitle: 'مدار و الکتریسیته',
    gradeBadge: 'یازدهم',
    icon: Zap,
    activeClass: 'bg-gradient-to-l from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/25',
  },
  {
    id: 'mechanics',
    title: 'مکانیک، نیرو، نوسان و انرژی',
    shortTitle: 'مکانیک و نوسان',
    gradeBadge: 'دهم و دوازدهم',
    icon: Gauge,
    activeClass: 'bg-gradient-to-l from-sky-500 to-indigo-600 text-white shadow-md shadow-indigo-500/25',
  },
  {
    id: 'optics',
    title: 'اپتیک، موج و فوتوالکتریک',
    shortTitle: 'اپتیک و موج',
    gradeBadge: 'دوازدهم',
    icon: Sparkles,
    activeClass: 'bg-gradient-to-l from-violet-500 to-fuchsia-600 text-white shadow-md shadow-violet-500/25',
  },
  {
    id: 'fluids',
    title: 'شاره‌ها، شناوری و گرماسنجی',
    shortTitle: 'شاره و گرما',
    gradeBadge: 'دهم',
    icon: Droplets,
    activeClass: 'bg-gradient-to-l from-cyan-500 to-teal-600 text-white shadow-md shadow-teal-500/25',
  },
];

function parseInitialStation(): StationId {
  if (typeof window === 'undefined') return 'circuits';
  try {
    const param = new URLSearchParams(window.location.search).get('station')?.toLowerCase();
    if (param === 'circuits' || param === 'mechanics' || param === 'optics' || param === 'fluids') {
      return param;
    }
  } catch {
    // ignore
  }
  return 'circuits';
}

function readInitialDark(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const own = localStorage.getItem(STORAGE_THEME);
    if (own !== null) return own === '1';
    const hub = localStorage.getItem(FALLBACK_HUB_THEME);
    if (hub !== null) return hub === '1';
  } catch {
    // ignore
  }
  return false;
}

export default function App({ initialStation }: { initialStation?: StationId }) {
  const [station, setStation] = useState<StationId>(() => initialStation ?? parseInitialStation());
  const [dark, setDark] = useState<boolean>(() => readInitialDark());

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', dark);
    }
    try {
      localStorage.setItem(STORAGE_THEME, dark ? '1' : '0');
    } catch {
      // ignore
    }
  }, [dark]);

  const handleSwitchStation = (next: StationId) => {
    setStation(next);
    if (typeof window !== 'undefined') {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('station', next);
        window.history.replaceState({}, '', url.toString());
      } catch {
        // ignore
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fbf8f1] dark:bg-[#0b1220] text-slate-900 dark:text-slate-100">
      {/* Clean Studio Header with 4-Station Switcher */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-[#fbf8f1]/90 dark:bg-[#0b1220]/90 border-b border-amber-200/80 dark:border-slate-800">
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 via-cyan-500 to-indigo-600 text-white flex items-center justify-center shadow-md shrink-0">
              <Atom className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-black tracking-tight text-slate-900 dark:text-white">
                میز آزمایشگاه آزاد فیزیک — دهم، یازدهم و دوازدهم
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
                ۴ ایستگاه تعاملی آزاد بدون محدودیت فصل و پایه با حلگرهای عددی واقعی
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            title="تغییر تم روشن / تاریک"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-amber-200/80 dark:border-slate-700 hover:border-indigo-400 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
          >
            {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            <span className="hidden sm:inline">{dark ? 'تم کاغذ مهندسی' : 'تم نقشه تاریک'}</span>
          </button>
        </div>

        {/* 4-Station Switcher Strip */}
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 pb-2.5">
          <nav aria-label="ایستگاه‌های آزمایشگاه فیزیک" className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {STATIONS.map((st) => {
              const Icon = st.icon;
              const active = station === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleSwitchStation(st.id)}
                  className={`flex items-center justify-between gap-2 px-3 py-2 rounded-2xl border text-right transition-all cursor-pointer ${
                    active
                      ? `border-transparent ${st.activeClass}`
                      : 'border-amber-200/80 dark:border-slate-800 bg-white/85 dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 hover:border-indigo-400'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-indigo-600 dark:text-indigo-400'}`} />
                    <span className="text-xs font-black truncate">{st.title}</span>
                  </div>
                  <span
                    className={`hidden sm:inline-block shrink-0 text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {st.gradeBadge}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Responsive Full-Width Workbench Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 py-4 sm:py-5">
        {station === 'circuits' && <CircuitsBench />}
        {station === 'mechanics' && <MechanicsBench />}
        {station === 'optics' && <OpticsWavesBench />}
        {station === 'fluids' && <FluidsThermoBench />}
      </main>
    </div>
  );
}
