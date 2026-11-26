import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
  formatSci,
  formatSciPlain,
} from '../components/LabUI';

/* =========================================================
   LAB 1-4: SI Prefixes & Chain-Link Unit Conversion
   ========================================================= */
const prefixes = [
  { sym: 'p', name: 'پیکو', exp: -12 },
  { sym: 'n', name: 'نانو', exp: -9 },
  { sym: 'µ', name: 'میکرو', exp: -6 },
  { sym: 'm', name: 'میلی', exp: -3 },
  { sym: 'c', name: 'سانتی', exp: -2 },
  { sym: '', name: 'یکای پایه', exp: 0 },
  { sym: 'k', name: 'کیلو', exp: 3 },
  { sym: 'M', name: 'مگا', exp: 6 },
  { sym: 'G', name: 'گیگا', exp: 9 },
  { sym: 'T', name: 'ترا', exp: 12 },
];

export const Lab1_4: React.FC = () => {
  const [mode, setMode] = useState<'prefix' | 'speed' | 'volume'>('prefix');
  const [val, setVal] = useState(4.5);
  const [fromIdx, setFromIdx] = useState(6); // kilo
  const [toIdx, setToIdx] = useState(3); // milli
  const [kmh, setKmh] = useState(72);
  const [cm3, setCm3] = useState(500);

  const pFrom = prefixes[fromIdx];
  const pTo = prefixes[toIdx];
  const diffExp = pFrom.exp - pTo.exp;
  const converted = val * Math.pow(10, diffExp);

  const ms = kmh / 3.6;
  const m3 = cm3 * 1e-6;
  const liters = cm3 / 1000;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'prefix', label: 'نردبان پیشوندهای SI' },
                { value: 'speed', label: 'تبدیل زنجیره‌ای سرعت' },
                { value: 'volume', label: 'تبدیل حجم و لیتر' },
              ]}
            />
          </div>

          {mode === 'prefix' && (
            <svg viewBox="0 0 460 215" className="w-full h-auto max-h-[235px]">
              {/* Prefix Ladder */}
              <line x1="25" y1="125" x2="435" y2="125" stroke="#94a3b8" strokeWidth="2.5" />
              {prefixes.map((p, i) => {
                const x = 38 + i * 42.5;
                const isFrom = i === fromIdx;
                const isTo = i === toIdx;
                return (
                  <g key={p.sym || 'base'}>
                    <line x1={x} y1="118" x2={x} y2="132" stroke="#64748b" strokeWidth="2" />
                    <circle
                      cx={x}
                      cy={125}
                      r={isFrom || isTo ? 8 : 4.5}
                      fill={isFrom ? '#0284c7' : isTo ? '#10b981' : '#cbd5e1'}
                      stroke="#fff"
                      strokeWidth="2"
                    />
                    <text
                      x={x}
                      y="150"
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="900"
                      fill={isFrom ? '#0284c7' : isTo ? '#059669' : '#64748b'}
                    >
                      {p.sym || '1'}
                    </text>
                    <text x={x} y="166" textAnchor="middle" fontSize="8.5" className="fill-slate-400">
                      10^{p.exp}
                    </text>
                  </g>
                );
              })}

              {/* Jump Arc */}
              {fromIdx !== toIdx && (
                <path
                  d={`M ${38 + fromIdx * 42.5} 112 Q ${38 + ((fromIdx + toIdx) / 2) * 42.5} 40 ${38 + toIdx * 42.5} 112`}
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth="3"
                  strokeDasharray="6 3"
                />
              )}

              <rect x="95" y="18" width="270" height="44" rx="12" className="fill-white/95 dark:fill-slate-800/95 stroke-indigo-200 dark:stroke-indigo-800" />
              <text x="230" y="38" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#4f46e5">
                ضریب تبدیل: 10^({pFrom.exp} - ({pTo.exp})) = 10^{diffExp}
              </text>
              <text x="230" y="54" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">
                از {pFrom.name} ({pFrom.sym || 'm'}) به {pTo.name} ({pTo.sym || 'm'})
              </text>

              <text x="230" y="198" textAnchor="middle" fontSize="12" fontWeight="900" className="fill-emerald-600 dark:fill-emerald-400">
                {val} {pFrom.sym}m = {formatSciPlain(converted, 2)} {pTo.sym}m
              </text>
            </svg>
          )}

          {mode === 'speed' && (
            <svg viewBox="0 0 460 215" className="w-full h-auto max-h-[235px]">
              <text x="230" y="28" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0284c7">
                روش تبدیل زنجیره‌ای سرعت (km/h → m/s)
              </text>

              {/* Chain conversion boxes */}
              <rect x="20" y="55" width="90" height="58" rx="12" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
              <text x="65" y="80" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0369a1">{kmh} km</text>
              <line x1="35" y1="88" x2="95" y2="88" stroke="#0284c7" strokeWidth="1.5" />
              <text x="65" y="104" textAnchor="middle" fontSize="12" fontWeight="800" fill="#0369a1">1 h</text>

              <text x="122" y="90" textAnchor="middle" fontSize="16" fontWeight="900" className="fill-slate-500">×</text>

              <rect x="135" y="55" width="95" height="58" rx="12" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
              <text x="182" y="80" textAnchor="middle" fontSize="12" fontWeight="900" fill="#047857">1000 m</text>
              <line x1="150" y1="88" x2="215" y2="88" stroke="#10b981" strokeWidth="1.5" />
              <text x="182" y="104" textAnchor="middle" fontSize="12" fontWeight="800" fill="#047857">1 km</text>

              <text x="242" y="90" textAnchor="middle" fontSize="16" fontWeight="900" className="fill-slate-500">×</text>

              <rect x="255" y="55" width="95" height="58" rx="12" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
              <text x="302" y="80" textAnchor="middle" fontSize="12" fontWeight="900" fill="#b45309">1 h</text>
              <line x1="270" y1="88" x2="335" y2="88" stroke="#f59e0b" strokeWidth="1.5" />
              <text x="302" y="104" textAnchor="middle" fontSize="12" fontWeight="800" fill="#b45309">3600 s</text>

              <text x="362" y="90" textAnchor="middle" fontSize="16" fontWeight="900" className="fill-slate-500">=</text>

              <rect x="373" y="55" width="72" height="58" rx="12" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2.5" />
              <text x="409" y="82" textAnchor="middle" fontSize="14" fontWeight="900" fill="#5b21b6">{ms.toFixed(1)}</text>
              <text x="409" y="102" textAnchor="middle" fontSize="11" fontWeight="800" fill="#5b21b6">m/s</text>

              {/* Speedometer bar */}
              <rect x="45" y="145" width="370" height="20" rx="10" fill="#e2e8f0" />
              <rect x="45" y="145" width={Math.min(370, (kmh / 180) * 370)} height="20" rx="10" fill="#0284c7" />
              <text x="230" y="190" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                قاعده میان‌بر کنکور: {kmh} ÷ 3.6 = {ms.toFixed(2)} m/s
              </text>
            </svg>
          )}

          {mode === 'volume' && (
            <svg viewBox="0 0 460 215" className="w-full h-auto max-h-[235px]">
              <text x="230" y="28" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0284c7">
                تبدیل یکاهای حجم (cm³ ↔ L ↔ m³)
              </text>
              {/* 3 Visual Containers */}
              <rect x="35" y="65" width="110" height="90" rx="14" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
              <text x="90" y="102" textAnchor="middle" fontSize="16" fontWeight="900" fill="#0369a1">{cm3}</text>
              <text x="90" y="124" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0369a1">cm³ (mL)</text>

              <text x="162" y="114" textAnchor="middle" fontSize="16" fontWeight="900" className="fill-slate-400">=</text>

              <rect x="178" y="65" width="105" height="90" rx="14" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
              <text x="230" y="102" textAnchor="middle" fontSize="16" fontWeight="900" fill="#047857">{liters.toFixed(2)}</text>
              <text x="230" y="124" textAnchor="middle" fontSize="11" fontWeight="800" fill="#047857">L (dm³)</text>

              <text x="300" y="114" textAnchor="middle" fontSize="16" fontWeight="900" className="fill-slate-400">=</text>

              <rect x="315" y="65" width="115" height="90" rx="14" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2" />
              <text x="372" y="102" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#5b21b6">{formatSciPlain(m3, 2)}</text>
              <text x="372" y="124" textAnchor="middle" fontSize="11" fontWeight="800" fill="#5b21b6">m³ (SI)</text>

              <text x="230" y="186" textAnchor="middle" fontSize="10.5" fontWeight="800" className="fill-amber-600 dark:fill-amber-400">
                نکته حیاتی: 1 cm³ = (10⁻² m)³ = 10⁻⁶ m³ (پیشوند هم به توان ۳ می‌رسد!)
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        <div className="space-y-4">
          {mode === 'prefix' && (
            <>
              <SliderControl
                label="مقدار عددی"
                value={val}
                min={1}
                max={9.5}
                step={0.5}
                accentClass="text-cyan-600 dark:text-cyan-400"
                onChange={setVal}
              />
              <SliderControl
                label="پیشوند مبدا"
                value={fromIdx}
                min={0}
                max={prefixes.length - 1}
                step={1}
                displayValue={`${pFrom.name} (10^${pFrom.exp})`}
                accentClass="text-indigo-600 dark:text-indigo-400"
                onChange={setFromIdx}
              />
              <SliderControl
                label="پیشوند مقصد"
                value={toIdx}
                min={0}
                max={prefixes.length - 1}
                step={1}
                displayValue={`${pTo.name} (10^${pTo.exp})`}
                accentClass="text-emerald-600 dark:text-emerald-400"
                onChange={setToIdx}
              />
            </>
          )}
          {mode === 'speed' && (
            <SliderControl
              label="تندی خودرو"
              symbol="v"
              value={kmh}
              min={18}
              max={180}
              step={18}
              unit="km/h"
              accentClass="text-cyan-600 dark:text-cyan-400"
              onChange={setKmh}
            />
          )}
          {mode === 'volume' && (
            <SliderControl
              label="حجم مایع"
              symbol="V"
              value={cm3}
              min={100}
              max={5000}
              step={100}
              unit="cm³"
              accentClass="text-violet-600 dark:text-violet-400"
              onChange={setCm3}
            />
          )}
        </div>
      }
      formula={
        <LiveFormulaCard
          title="رابطه تبدیل زنجیره‌ای و نمادگذاری علمی"
          formulaTex={
            mode === 'prefix'
              ? 'X\\;\\text{پیشوند}_1 = X \\times 10^{a - b}\\;\\text{پیشوند}_2'
              : mode === 'speed'
              ? 'v\\;(\\text{m/s}) = \\frac{v\\;(\\text{km/h})}{3.6}'
              : '1\\;\\text{m}^3 = 10^3\\;\\text{L} = 10^6\\;\\text{cm}^3'
          }
          substitutedTex={
            mode === 'prefix'
              ? `${val}\\;\\text{${pFrom.sym}m} = ${val} \\times 10^{${diffExp}}\\;\\text{${pTo.sym}m} = ${formatSci(converted, 2)}\\;\\text{${pTo.sym}m}`
              : mode === 'speed'
              ? `${kmh}\\;\\text{km/h} \\times \\frac{1000\\;\\text{m}}{3600\\;\\text{s}} = ${ms.toFixed(2)}\\;\\text{m/s}`
              : `${cm3}\\;\\text{cm}^3 = ${liters.toFixed(2)}\\;\\text{L} = ${formatSci(m3, 2)}\\;\\text{m}^3`
          }
          symbols={[
            { symbol: 'a, b', meaning: 'توان ۱۰ پیشوند مبدا و پیشوند مقصد', unit: '—' },
            { symbol: '3.6', meaning: 'ضریب تبدیل $\\text{km/h}$ به $\\text{m/s}$', unit: '—' },
            { symbol: '\\text{L}', meaning: 'لیتر (برابر $1000\\;\\text{cm}^3 = 10^{-3}\\;\\text{m}^3$)', unit: 'dm³' },
          ]}
          insight="در تبدیل یکاهای مساحت و حجم، ضریب تبدیل حتماً به توان ۲ یا ۳ می‌رسد؛ مثلاً $1\;\text{cm}^2 = 10^{-4}\;\text{m}^2$ و $1\;\text{cm}^3 = 10^{-6}\;\text{m}^3$."
        />
      }
      metrics={
        mode === 'prefix' ? (
          <>
            <MetricCard label="اختلاف توان‌ها" value={`10^${diffExp}`} sublabel={`${pFrom.name} به ${pTo.name}`} color="indigo" />
            <MetricCard label="مقدار نهایی" value={formatSciPlain(converted, 2)} unit={`${pTo.sym}m`} color="emerald" />
          </>
        ) : mode === 'speed' ? (
          <>
            <MetricCard label="تندی در SI" value={ms.toFixed(2)} unit="m/s" color="cyan" />
            <MetricCard label="تندی خودرو" value={`${kmh}`} unit="km/h" color="indigo" />
          </>
        ) : (
          <>
            <MetricCard label="حجم برحسب لیتر" value={liters.toFixed(2)} unit="L" color="emerald" />
            <MetricCard label="حجم در SI" value={formatSciPlain(m3, 2)} unit="m³" color="violet" />
          </>
        )
      }
    />
  );
};

/* =========================================================
   LAB 1-5: Measurement Precision, Parallax & Outliers
   ========================================================= */
export const Lab1_5: React.FC = () => {
  const [mode, setMode] = useState<'ruler' | 'outlier'>('ruler');
  const [trueLen, setTrueLen] = useState(5.4); // cm
  const [rulerPrec, setRulerPrec] = useState<number>(0.1); // 1, 0.5, 0.1 cm
  const [eyeOffset, setEyeOffset] = useState(0); // -30 to +30 deg parallax

  const [outlierVal, setOutlierVal] = useState(19.6);
  const [removeOutlier, setRemoveOutlier] = useState(true);

  const parallaxError = Number((Math.tan((eyeOffset * Math.PI) / 180) * 0.45).toFixed(2));
  const apparentLen = trueLen + parallaxError;
  const reportedLen = Math.round(apparentLen / rulerPrec) * rulerPrec;

  const baseTrials = [14.2, 14.4, 14.3, 14.3];
  const allTrials = [...baseTrials, outlierVal];
  const activeTrials = removeOutlier ? baseTrials : allTrials;
  const meanVal = activeTrials.reduce((a, b) => a + b, 0) / activeTrials.length;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'ruler', label: 'دقت خط‌کش و خطای اختلاف منظر' },
                { value: 'outlier', label: 'میانگین‌گیری و حذف داده پرت' },
              ]}
            />
          </div>

          {mode === 'ruler' ? (
            <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
              {/* Ruler body */}
              <rect x="40" y="130" width="380" height="54" rx="6" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              {/* Ruler ticks from 0 to 8 cm */}
              {Array.from({ length: Math.round(8 / rulerPrec) + 1 }, (_, i) => {
                const cm = i * rulerPrec;
                const x = 50 + (cm / 8) * 360;
                const isMajor = Math.abs(cm - Math.round(cm)) < 1e-4;
                const isHalf = Math.abs((cm % 1) - 0.5) < 1e-4;
                const h = isMajor ? 22 : isHalf ? 15 : 9;
                return (
                  <g key={i}>
                    <line x1={x} y1="130" x2={x} y2={130 + h} stroke="#92400e" strokeWidth={isMajor ? 1.8 : 1} />
                    {isMajor && (
                      <text x={x} y="168" textAnchor="middle" fontSize="10" fontWeight="800" fill="#92400e">
                        {Math.round(cm)}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Object bar above ruler */}
              <rect
                x="50"
                y="95"
                width={(trueLen / 8) * 360}
                height="26"
                rx="4"
                fill="#0284c7"
                stroke="#0369a1"
                strokeWidth="2"
              />
              <text x={50 + ((trueLen / 8) * 360) / 2} y="112" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">
                میله (طول واقعی {trueLen.toFixed(1)} cm)
              </text>

              {/* Eye icon & line of sight */}
              {(() => {
                const tipX = 50 + (trueLen / 8) * 360;
                const readX = 50 + (apparentLen / 8) * 360;
                const eyeX = tipX - (readX - tipX) * 2.2;
                return (
                  <g>
                    <line x1={eyeX} y1="36" x2={readX} y2="132" stroke={eyeOffset === 0 ? '#10b981' : '#ef4444'} strokeWidth="2" strokeDasharray="5 3" />
                    <circle cx={eyeX} cy="32" r="10" fill={eyeOffset === 0 ? '#10b981' : '#ef4444'} />
                    <circle cx={eyeX} cy="32" r="4" fill="#fff" />
                    <circle cx={readX} cy="130" r="4.5" fill={eyeOffset === 0 ? '#10b981' : '#ef4444'} />
                    <text x="230" y="206" textAnchor="middle" fontSize="11" fontWeight="900" fill={eyeOffset === 0 ? '#059669' : '#dc2626'}>
                      {eyeOffset === 0
                        ? `نگاه عمود (بدون اختلاف منظر) ← قرائت خط‌کش: ${reportedLen.toFixed(rulerPrec < 1 ? 1 : 0)} cm`
                        : `خطای اختلاف منظر (${eyeOffset}°): قرائت اشتباه ${reportedLen.toFixed(rulerPrec < 1 ? 1 : 0)} cm`}
                    </text>
                  </g>
                );
              })()}
            </svg>
          ) : (
            <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
              <text x="230" y="28" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0284c7">
                توزیع داده‌های اندازه‌گیری روی محور (مشابه شکل ۱-۹ کتاب)
              </text>
              <line x1="35" y1="120" x2="425" y2="120" stroke="#64748b" strokeWidth="2.5" />
              {[13, 14, 15, 16, 17, 18, 19, 20, 21].map((t) => {
                const tx = 45 + ((t - 13) / 8) * 370;
                return (
                  <g key={t}>
                    <line x1={tx} y1="114" x2={tx} y2="126" stroke="#94a3b8" strokeWidth="1.5" />
                    <text x={tx} y="142" textAnchor="middle" fontSize="10" className="fill-slate-500">{t}</text>
                  </g>
                );
              })}

              {/* Base trials */}
              {baseTrials.map((v, idx) => {
                const tx = 45 + ((v - 13) / 8) * 370;
                return (
                  <circle
                    key={idx}
                    cx={tx}
                    cy={102 - idx * 8}
                    r="6"
                    fill="#0284c7"
                    stroke="#fff"
                    strokeWidth="1.8"
                  />
                );
              })}

              {/* Outlier trial */}
              {(() => {
                const ox = 45 + ((outlierVal - 13) / 8) * 370;
                return (
                  <g>
                    <circle
                      cx={ox}
                      cy="102"
                      r="7"
                      fill={removeOutlier ? '#94a3b8' : '#ef4444'}
                      stroke="#fff"
                      strokeWidth="2"
                      opacity={removeOutlier ? 0.5 : 1}
                    />
                    {removeOutlier && (
                      <>
                        <line x1={ox - 9} y1="93" x2={ox + 9} y2="111" stroke="#ef4444" strokeWidth="2.5" />
                        <line x1={ox + 9} y1="93" x2={ox - 9} y2="111" stroke="#ef4444" strokeWidth="2.5" />
                      </>
                    )}
                    <text x={ox} y="82" textAnchor="middle" fontSize="10" fontWeight="900" fill="#ef4444">
                      داده پرت ({outlierVal})
                    </text>
                  </g>
                );
              })()}

              {/* Mean marker */}
              {(() => {
                const mx = 45 + ((meanVal - 13) / 8) * 370;
                return (
                  <g>
                    <polygon points={`${mx},126 ${mx - 7},138 ${mx + 7},138`} fill="#10b981" />
                    <text x={mx} y="168" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#059669">
                      میانگین گزارش‌شده: {meanVal.toFixed(1)} cm
                    </text>
                  </g>
                );
              })()}
            </svg>
          )}
        </div>
      }
      controls={
        <div className="space-y-4">
          {mode === 'ruler' ? (
            <>
              <div className="space-y-1.5">
                <div className="text-xs font-bold text-slate-600 dark:text-slate-300">کمینه درجه‌بندی (دقت خط‌کش):</div>
                <SegmentedButtons
                  value={String(rulerPrec)}
                  onChange={(v) => setRulerPrec(parseFloat(v))}
                  options={[
                    { value: '1', label: '1 cm' },
                    { value: '0.5', label: '0.5 cm' },
                    { value: '0.1', label: '1 mm (0.1 cm)' },
                  ]}
                />
              </div>
              <SliderControl
                label="طول واقعی میله"
                symbol="L"
                value={trueLen}
                min={2.0}
                max={7.2}
                step={0.1}
                unit="cm"
                accentClass="text-cyan-600 dark:text-cyan-400"
                onChange={setTrueLen}
              />
              <SliderControl
                label="زاویه نگاه (خطای اختلاف منظر)"
                value={eyeOffset}
                min={-30}
                max={30}
                step={5}
                unit="°"
                accentClass="text-rose-600 dark:text-rose-400"
                onChange={setEyeOffset}
              />
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setRemoveOutlier((v) => !v)}
                className={`w-full px-3 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  removeOutlier
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-50 dark:bg-rose-950/50 border-rose-400 text-rose-700 dark:text-rose-300'
                }`}
              >
                حذف داده پرت قبل از میانگین‌گیری: {removeOutlier ? 'فعال (روش صحیح کتاب) ✓' : 'غیرفعال (موجب خطای بزرگ) ✕'}
              </button>
              <SliderControl
                label="مقدار داده پرت پنجم"
                value={outlierVal}
                min={16.0}
                max={20.8}
                step={0.2}
                unit="cm"
                accentClass="text-rose-600 dark:text-rose-400"
                onChange={setOutlierVal}
              />
            </>
          )}
        </div>
      }
      formula={
        <LiveFormulaCard
          title="گزارش صحیح نتیجه اندازه‌گیری و میانگین‌گیری"
          formulaTex={
            mode === 'ruler'
              ? '\\text{دقت ابزار مدرج} = \\text{کمینه درجه‌بندی}, \\qquad \\text{خطا} = |L_{\\text{قرائت}} - L_{\\text{واقعی}}|'
              : '\\bar{x} = \\frac{\\sum x_i}{n}'
          }
          substitutedTex={
            mode === 'ruler'
              ? `\\text{دقت} = ${rulerPrec}\\;\\text{cm}, \\qquad L_{\\text{گزارش}} = ${reportedLen.toFixed(rulerPrec < 1 ? 1 : 0)}\\;\\text{cm}`
              : removeOutlier
              ? `\\bar{x} = \\frac{14.2 + 14.4 + 14.3 + 14.3}{4} = ${meanVal.toFixed(1)}\\;\\text{cm}`
              : `\\bar{x} = \\frac{14.2 + 14.4 + 14.3 + 14.3 + ${outlierVal}}{5} = ${meanVal.toFixed(1)}\\;\\text{cm}`
          }
          symbols={[
            { symbol: '\\bar{x}', meaning: 'میانگین داده‌های معتبر پس از حذف پرت‌ها', unit: 'cm' },
            { symbol: 'n', meaning: 'تعداد داده‌های معتبر شرکت‌داده در میانگین', unit: '—' },
            { symbol: 'L_{\\text{گزارش}}', meaning: 'مقدار خوانده‌شده سازگار با دقت خط‌کش', unit: 'cm' },
          ]}
          insight="در ابزار رقمی (دیجیتال) دقت برابر یک واحد از آخرین رقم نمایشگر، و در ابزار مدرج برابر کمینه درجه‌بندی است."
        />
      }
      metrics={
        mode === 'ruler' ? (
          <>
            <MetricCard label="دقت خط‌کش" value={`${rulerPrec}`} unit="cm" color="cyan" />
            <MetricCard
              label="عدد خوانده‌شده"
              value={reportedLen.toFixed(rulerPrec < 1 ? 1 : 0)}
              unit="cm"
              sublabel={eyeOffset === 0 ? 'نگاه عمود و صحیح' : `خطای منظر: ${parallaxError} cm`}
              color={eyeOffset === 0 ? 'emerald' : 'rose'}
            />
          </>
        ) : (
          <>
            <MetricCard label="تعداد داده‌های معتبر" value={`${activeTrials.length}`} sublabel="از ۵ اندازه‌گیری" color="cyan" />
            <MetricCard label="نتیجه نهایی" value={meanVal.toFixed(1)} unit="cm" color={removeOutlier ? 'emerald' : 'rose'} />
          </>
        )
      }
    />
  );
};

/* =========================================================
   LAB 1-6: Density, Alloy/Mixture & Metal Cavity Lab
   ========================================================= */
const materials1_6 = [
  { name: 'یخ', rho: 0.917, color: '#bae6fd' },
  { name: 'آب', rho: 1.0, color: '#38bdf8' },
  { name: 'آلومینیم', rho: 2.7, color: '#94a3b8' },
  { name: 'آهن', rho: 7.86, color: '#64748b' },
  { name: 'مس', rho: 8.92, color: '#ea580c' },
  { name: 'نقره', rho: 10.5, color: '#cbd5e1' },
  { name: 'طلا', rho: 19.3, color: '#eab308' },
];

export const Lab1_6: React.FC = () => {
  const [mode, setMode] = useState<'pure' | 'mix' | 'cavity'>('pure');

  // Mode 1: Pure substance cylinder displacement
  const [matIdx, setMatIdx] = useState(4); // Copper
  const [volObj, setVolObj] = useState(25); // cm3
  const v1Cyl = 40; // initial water level cm3

  // Mode 2: Mixture / Alloy
  const [rho1, setRho1] = useState(6);
  const [m1, setM1] = useState(120);
  const [rho2, setRho2] = useState(12);
  const [m2, setM2] = useState(120);

  // Mode 3: Cavity
  const [vApp, setVApp] = useState(100);
  const [mCav, setMCav] = useState(630);
  const [rhoMetal, setRhoMetal] = useState(9.0);

  const mat = materials1_6[matIdx];
  const massPure = mat.rho * volObj;
  const v2Cyl = v1Cyl + volObj;

  const v1Mix = m1 / rho1;
  const v2Mix = m2 / rho2;
  const rhoMix = (m1 + m2) / (v1Mix + v2Mix);
  const naiveAvg = (rho1 + rho2) / 2;

  const vReal = mCav / rhoMetal;
  const vCavity = Math.max(0, vApp - vReal);
  const cavPct = (vCavity / vApp) * 100;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'pure', label: 'استوانه مدرج (ρ = m/V)' },
                { value: 'mix', label: 'چگالی مخلوط و آلیاژ' },
                { value: 'cavity', label: 'تشخیص حفره در فلز' },
              ]}
            />
          </div>

          {mode === 'pure' && (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              {/* Before Cylinder */}
              <g transform="translate(80, 28)">
                <text x="38" y="-6" textAnchor="middle" fontSize="10.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                  قبل (V₁ = {v1Cyl} cm³)
                </text>
                <rect x="8" y="8" width="60" height="162" rx="6" fill="none" stroke="#64748b" strokeWidth="2.5" />
                <rect x="10" y={170 - (v1Cyl / 100) * 155} width="56" height={(v1Cyl / 100) * 155} fill="#38bdf8" fillOpacity="0.55" />
                {[20, 40, 60, 80, 100].map((v) => (
                  <g key={v}>
                    <line x1="8" y1={170 - (v / 100) * 155} x2="20" y2={170 - (v / 100) * 155} stroke="#334155" strokeWidth="1.3" />
                    <text x="2" y={173 - (v / 100) * 155} textAnchor="end" fontSize="8.5" className="fill-slate-500">{v}</text>
                  </g>
                ))}
              </g>

              {/* Arrow */}
              <text x="200" y="118" textAnchor="middle" fontSize="22" fontWeight="900" fill="#0284c7">→</text>

              {/* After Cylinder */}
              <g transform="translate(245, 28)">
                <text x="38" y="-6" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#0284c7">
                  بعد (V₂ = {v2Cyl} cm³)
                </text>
                <rect x="8" y="8" width="60" height="162" rx="6" fill="none" stroke="#64748b" strokeWidth="2.5" />
                <rect x="10" y={170 - (v2Cyl / 100) * 155} width="56" height={(v2Cyl / 100) * 155} fill="#38bdf8" fillOpacity="0.6" />
                {/* Submerged block */}
                <rect
                  x="20"
                  y={mat.rho < 1 ? 170 - (v2Cyl / 100) * 155 - 8 : 138}
                  width="36"
                  height="28"
                  rx="5"
                  fill={mat.color}
                  stroke="#334155"
                  strokeWidth="2"
                />
                <text x="38" y={mat.rho < 1 ? 170 - (v2Cyl / 100) * 155 + 10 : 156} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0f172a">
                  {mat.name}
                </text>
              </g>

              {/* Digital Scale Readout */}
              <rect x="342" y="62" width="108" height="105" rx="14" className="fill-white/95 dark:fill-slate-800/95 stroke-slate-200 dark:stroke-slate-700" />
              <text x="396" y="85" textAnchor="middle" fontSize="10.5" fontWeight="800" className="fill-slate-500">جرم قطعه</text>
              <text x="396" y="108" textAnchor="middle" fontSize="14" fontWeight="900" fill="#0284c7">{massPure.toFixed(1)} g</text>
              <text x="396" y="132" textAnchor="middle" fontSize="10" fontWeight="800" className="fill-slate-500">چگالی در SI</text>
              <text x="396" y="152" textAnchor="middle" fontSize="12" fontWeight="900" fill="#059669">{Math.round(mat.rho * 1000)} kg/m³</text>
            </svg>
          )}

          {mode === 'mix' && (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              {/* Component 1 */}
              <rect x="30" y="65" width="95" height="90" rx="12" fill="#0284c7" fillOpacity="0.2" stroke="#0284c7" strokeWidth="2.5" />
              <text x="77" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0369a1">ماده ۱</text>
              <text x="77" y="114" textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-slate-700 dark:fill-slate-200">m₁ = {m1} g</text>
              <text x="77" y="132" textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-slate-700 dark:fill-slate-200">ρ₁ = {rho1} g/cm³</text>
              <text x="77" y="148" textAnchor="middle" fontSize="9.5" className="fill-slate-500">V₁ = {v1Mix.toFixed(1)} cm³</text>

              <text x="140" y="116" textAnchor="middle" fontSize="20" fontWeight="900" className="fill-slate-400">+</text>

              {/* Component 2 */}
              <rect x="155" y="65" width="95" height="90" rx="12" fill="#f59e0b" fillOpacity="0.2" stroke="#d97706" strokeWidth="2.5" />
              <text x="202" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#b45309">ماده ۲</text>
              <text x="202" y="114" textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-slate-700 dark:fill-slate-200">m₂ = {m2} g</text>
              <text x="202" y="132" textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-slate-700 dark:fill-slate-200">ρ₂ = {rho2} g/cm³</text>
              <text x="202" y="148" textAnchor="middle" fontSize="9.5" className="fill-slate-500">V₂ = {v2Mix.toFixed(1)} cm³</text>

              <text x="268" y="116" textAnchor="middle" fontSize="20" fontWeight="900" className="fill-slate-400">→</text>

              {/* Result Alloy */}
              <rect x="285" y="50" width="150" height="120" rx="16" fill="#10b981" fillOpacity="0.18" stroke="#10b981" strokeWidth="3" />
              <text x="360" y="76" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#047857">آلیاژ / مخلوط</text>
              <text x="360" y="106" textAnchor="middle" fontSize="18" fontWeight="900" fill="#047857">{rhoMix.toFixed(2)} g/cm³</text>
              <text x="360" y="130" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">
                M = {m1 + m2} g , V = {(v1Mix + v2Mix).toFixed(1)} cm³
              </text>
              <text x="360" y="152" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#e11d48">
                میانگین ساده (تله!): {naiveAvg.toFixed(2)}
              </text>
            </svg>
          )}

          {mode === 'cavity' && (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              {/* Metal Block Cross-Section (X-Ray) */}
              <rect x="90" y="42" width="150" height="140" rx="14" fill="#64748b" stroke="#334155" strokeWidth="3" />
              {/* Internal Cavity Circle scaled by cavPct */}
              {vCavity > 0.2 && (
                <circle
                  cx="165"
                  cy="112"
                  r={Math.max(8, Math.sqrt(cavPct / 100) * 58)}
                  fill="#f8fafc"
                  stroke="#ef4444"
                  strokeWidth="2.5"
                  strokeDasharray="5 3"
                />
              )}
              <text x="165" y="116" textAnchor="middle" fontSize="11" fontWeight="900" fill={vCavity > 0.2 ? '#dc2626' : '#fff'}>
                {vCavity > 0.2 ? `حفره: ${vCavity.toFixed(1)} cm³` : 'کاملاً توپُر!'}
              </text>

              {/* Right Breakdown */}
              <rect x="265" y="42" width="170" height="140" rx="14" className="fill-white/95 dark:fill-slate-800/95 stroke-slate-200 dark:stroke-slate-700" />
              <text x="350" y="68" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#0284c7">تحلیل اسکن حفره</text>
              <text x="350" y="94" textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-slate-700 dark:fill-slate-200">
                حجم ظاهری: {vApp} cm³
              </text>
              <text x="350" y="116" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#059669">
                حجم واقعی فلز: {vReal.toFixed(1)} cm³
              </text>
              <text x="350" y="138" textAnchor="middle" fontSize="11" fontWeight="900" fill="#dc2626">
                حجم حفره: {vCavity.toFixed(1)} cm³
              </text>
              <text x="350" y="160" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-slate-500">
                ({cavPct.toFixed(1)}٪ حجم قطعه خالی است)
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        <div className="space-y-3.5">
          {mode === 'pure' && (
            <>
              <SliderControl
                label="انتخاب جنس ماده (جدول ۱-۸ کتاب)"
                value={matIdx}
                min={0}
                max={materials1_6.length - 1}
                step={1}
                displayValue={`${mat.name} (${mat.rho} g/cm³)`}
                accentClass="text-cyan-600 dark:text-cyan-400"
                onChange={setMatIdx}
              />
              <SliderControl
                label="حجم قطعه"
                symbol="V"
                value={volObj}
                min={5}
                max={55}
                step={5}
                unit="cm³"
                accentClass="text-indigo-600 dark:text-indigo-400"
                onChange={setVolObj}
              />
            </>
          )}
          {mode === 'mix' && (
            <>
              <SliderControl label="چگالی ماده ۱" symbol="\rho_1" value={rho1} min={2} max={14} step={1} unit="g/cm³" onChange={setRho1} />
              <SliderControl label="جرم ماده ۱" symbol="m_1" value={m1} min={40} max={240} step={20} unit="g" onChange={setM1} />
              <SliderControl label="چگالی ماده ۲" symbol="\rho_2" value={rho2} min={2} max={20} step={1} unit="g/cm³" accentClass="text-amber-600" onChange={setRho2} />
              <SliderControl label="جرم ماده ۲" symbol="m_2" value={m2} min={40} max={240} step={20} unit="g" accentClass="text-amber-600" onChange={setM2} />
            </>
          )}
          {mode === 'cavity' && (
            <>
              <SliderControl label="حجم ظاهری قطعه" symbol="V_{\text{ظاهری}}" value={vApp} min={60} max={160} step={10} unit="cm³" onChange={setVApp} />
              <SliderControl label="جرم اندازه‌گیری‌شده" symbol="m" value={mCav} min={180} max={Math.round(vApp * rhoMetal)} step={30} unit="g" accentClass="text-emerald-600" onChange={setMCav} />
              <SliderControl label="چگالی فلز خالص" symbol="\rho" value={rhoMetal} min={5} max={19} step={1} unit="g/cm³" accentClass="text-amber-600" onChange={setRhoMetal} />
            </>
          )}
        </div>
      }
      formula={
        <LiveFormulaCard
          title="فرمول زنده چگالی"
          formulaTex={
            mode === 'pure'
              ? '\\rho = \\frac{m}{V} \\implies m = \\rho V'
              : mode === 'mix'
              ? '\\rho_{\\text{مخلوط}} = \\frac{m_1 + m_2}{V_1 + V_2} = \\frac{m_1 + m_2}{\\frac{m_1}{\\rho_1} + \\frac{m_2}{\\rho_2}}'
              : 'V_{\\text{حفره}} = V_{\\text{ظاهری}} - \\frac{m}{\\rho_{\\text{خالص}}}'
          }
          substitutedTex={
            mode === 'pure'
              ? `m = (${mat.rho})(${volObj}) = ${massPure.toFixed(1)}\\;\\text{g} \\quad (\\rho = ${Math.round(mat.rho * 1000)}\\;\\text{kg/m}^3)`
              : mode === 'mix'
              ? `\\rho_{\\text{مخلوط}} = \\frac{${m1} + ${m2}}{${v1Mix.toFixed(1)} + ${v2Mix.toFixed(1)}} = ${rhoMix.toFixed(2)}\\;\\text{g/cm}^3`
              : `V_{\\text{حفره}} = ${vApp} - \\frac{${mCav}}{${rhoMetal}} = ${vApp} - ${vReal.toFixed(1)} = ${vCavity.toFixed(1)}\\;\\text{cm}^3`
          }
          symbols={[
            { symbol: '\\rho', meaning: 'چگالی ماده همگن', unit: 'g/cm³' },
            { symbol: 'm', meaning: 'جرم جسم یا اجزای مخلوط', unit: 'g' },
            { symbol: 'V', meaning: 'حجم ماده ($V_2 - V_1$ در استوانه مدرج)', unit: 'cm³' },
            { symbol: 'V_{\\text{حفره}}', meaning: 'حجم فضای خالی درون قطعه', unit: 'cm³' },
          ]}
          insight="در اختلاط جرم‌های برابر، چگالی مخلوط همواره کمتر از میانگین حسابی و برابر میانگین همساز ($\frac{2\rho_1\rho_2}{\rho_1+\rho_2}$) است!"
        />
      }
      metrics={
        mode === 'pure' ? (
          <>
            <MetricCard label="چگالی در SI" value={`${Math.round(mat.rho * 1000)}`} unit="kg/m³" color="cyan" />
            <MetricCard label="جرم جسم" value={massPure.toFixed(1)} unit="g" sublabel={`ΔV = ${volObj} cm³`} color="emerald" />
          </>
        ) : mode === 'mix' ? (
          <>
            <MetricCard label="چگالی مخلوط" value={rhoMix.toFixed(2)} unit="g/cm³" color="emerald" />
            <MetricCard label="چگالی در SI" value={`${Math.round(rhoMix * 1000)}`} unit="kg/m³" color="indigo" />
          </>
        ) : (
          <>
            <MetricCard label="حجم حفره" value={vCavity.toFixed(1)} unit="cm³" sublabel={`${cavPct.toFixed(1)}% خالی`} color="rose" />
            <MetricCard label="حجم واقعی فلز" value={vReal.toFixed(1)} unit="cm³" color="emerald" />
          </>
        )
      }
    />
  );
};
