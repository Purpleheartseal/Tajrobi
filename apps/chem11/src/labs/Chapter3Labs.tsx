import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
} from '../components/LabUI';

/* =========================================================
   LAB 3-1: Addition Polymerization & LDPE/HDPE Builder
   ========================================================= */
const MONOMERS = [
  { id: 'pe', name: 'اتن → پلی‌اتن (PE)', xLabel: 'H', x2Label: 'H', monoTex: '\\text{CH}_2=\\text{CH}_2', M: 28, use: 'کیسه پلاستیکی (LDPE) و بطری شیر/لوله آب (HDPE)', color: '#0284c7' },
  { id: 'pp', name: 'پروپن → پلی‌پروپن (PP)', xLabel: 'CH₃', x2Label: 'H', monoTex: '\\text{CH}_2=\\text{CH}(\\text{CH}_3)', M: 42, use: 'سرنگ، الیاف، ظروف مقاوم در برابر گرما', color: '#10b981' },
  { id: 'pvc', name: 'وینیل کلرید → PVC', xLabel: 'Cl', x2Label: 'H', monoTex: '\\text{CH}_2=\\text{CHCl}', M: 62.5, use: 'کیسه خون، لوله و عایق کابل', color: '#8b5cf6' },
  { id: 'ptfe', name: 'تترافلوئورواتن → تفلون', xLabel: 'F', x2Label: 'F', monoTex: '\\text{CF}_2=\\text{CF}_2', M: 100, use: 'ظروف نچسب و نخ دندان (بی‌اثر شیمیایی، نقطه ذوب بالا)', color: '#f59e0b' },
  { id: 'ps', name: 'استیرن → پلی‌استیرن (PS)', xLabel: 'C₆H₅', x2Label: 'H', monoTex: '\\text{CH}_2=\\text{CH}(\\text{C}_6\\text{H}_5)', M: 104, use: 'ظروف یکبارمصرف و عایق حرارتی', color: '#ec4899' },
  { id: 'pan', name: 'سیانواتن → پلی‌سیانواتن', xLabel: 'CN', x2Label: 'H', monoTex: '\\text{CH}_2=\\text{CH}(\\text{CN})', M: 53, use: 'پتو و الیاف اکریلیک گرم', color: '#06b6d4' },
] as const;

export const Lab3_1: React.FC = () => {
  const [mIdx, setMIdx] = useState(0);
  const [nDeg, setNDeg] = useState(1500);
  const [peGrade, setPeGrade] = useState<'ldpe' | 'hdpe'>('hdpe');

  const mono = MONOMERS[mIdx];
  const polyM = nDeg * mono.M;
  const isTeflon = mono.id === 'ptfe';

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex flex-wrap justify-center gap-1.5">
            {MONOMERS.map((m, i) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMIdx(i)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer transition-all ${
                  mIdx === i
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                {m.name.split(' → ')[1]}
              </button>
            ))}
          </div>

          <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
            {/* Monomer on Left */}
            <rect x="16" y="24" width="128" height="122" rx="12" className="fill-white dark:fill-slate-900" stroke="#e11d48" strokeWidth="1.8" />
            <text x="80" y="42" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#e11d48">
              Monomer (C=C)
            </text>
            <circle cx="52" cy="92" r="13" fill="#0f172a" className="dark:fill-indigo-600" />
            <text x="52" y="96" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">C</text>
            <circle cx="108" cy="92" r="13" fill="#0f172a" className="dark:fill-indigo-600" />
            <text x="108" y="96" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">C</text>
            <line x1="65" y1="88" x2="95" y2="88" stroke="#e11d48" strokeWidth="3" />
            <line x1="65" y1="96" x2="95" y2="96" stroke="#e11d48" strokeWidth="3" />
            {/* Substituents */}
            <text x="52" y="68" textAnchor="middle" fontSize="9.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">{isTeflon ? 'F' : 'H'}</text>
            <text x="52" y="122" textAnchor="middle" fontSize="9.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">{isTeflon ? 'F' : 'H'}</text>
            <text x="108" y="68" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={mono.color}>{mono.xLabel}</text>
            <text x="108" y="122" textAnchor="middle" fontSize="9.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">{mono.x2Label}</text>
            <text x="80" y="138" textAnchor="middle" fontSize="9.5" fontWeight="800" className="fill-slate-500">M = {mono.M} g/mol</text>

            {/* Polymerization arrow */}
            <line x1="150" y1="88" x2="196" y2="88" stroke="#7c3aed" strokeWidth="3.5" />
            <polygon points="204,88 192,81 192,95" fill="#7c3aed" />
            <text x="174" y="76" textAnchor="middle" fontSize="10" fontWeight="900" fill="#7c3aed">× n</text>

            {/* Repeating Polymer Chain (3 units shown) */}
            <rect x="210" y="24" width="234" height="122" rx="12" className="fill-violet-50/70 dark:fill-violet-950/30" stroke={mono.color} strokeWidth="2" />
            <text x="327" y="42" textAnchor="middle" fontSize="10.5" fontWeight="900" fill={mono.color}>
              Polymer Chain (Only Single C–C Backbone!)
            </text>
            {[0, 1, 2].map((u) => {
              const x1 = 232 + u * 66;
              const x2 = x1 + 32;
              return (
                <g key={u}>
                  <line x1={x1 - 14} y1="92" x2={x2 + 18} y2="92" stroke="#334155" className="dark:stroke-slate-300" strokeWidth="3" />
                  <circle cx={x1} cy="92" r="10.5" fill="#334155" className="dark:fill-indigo-500" />
                  <text x={x1} y="95.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fff">C</text>
                  <circle cx={x2} cy="92" r="10.5" fill="#334155" className="dark:fill-indigo-500" />
                  <text x={x2} y="95.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#fff">C</text>
                  <text x={x2} y="73" textAnchor="middle" fontSize="9" fontWeight="900" fill={mono.color}>{mono.xLabel}</text>
                  <text x={x1} y="73" textAnchor="middle" fontSize="8.5" className="fill-slate-500">{isTeflon ? 'F' : 'H'}</text>
                  <text x={x1} y="116" textAnchor="middle" fontSize="8.5" className="fill-slate-500">{isTeflon ? 'F' : 'H'}</text>
                  <text x={x2} y="116" textAnchor="middle" fontSize="8.5" className="fill-slate-500">{mono.x2Label}</text>
                </g>
              );
            })}
            {/* Brackets around unit 2 */}
            <path d="M 290 62 L 284 62 L 284 124 L 290 124" fill="none" stroke="#7c3aed" strokeWidth="2.5" />
            <path d="M 340 62 L 346 62 L 346 124 L 340 124" fill="none" stroke="#7c3aed" strokeWidth="2.5" />
            <text x="353" y="130" fontSize="11" fontWeight="900" fill="#7c3aed">n</text>

            {/* Bottom bar: LDPE vs HDPE or Polymer info */}
            <rect x="16" y="162" width="428" height="48" rx="10" className="fill-white/90 dark:fill-slate-900" stroke="#cbd5e1" strokeWidth="1" />
            <text x="230" y="182" textAnchor="middle" fontSize="11" fontWeight="900" className="fill-slate-800 dark:fill-slate-100">
              {mono.id === 'pe'
                ? peGrade === 'hdpe'
                  ? 'HDPE (Unbranched chains) → Tightly packed, d = 0.97 g/cm³, Rigid & Opaque'
                  : 'LDPE (Branched chains) → Loosely packed, d = 0.92 g/cm³, Flexible & Transparent'
                : `M(polymer) = ${nDeg} × ${mono.M} = ${polyM.toLocaleString()} g/mol (No H₂O lost!)`}
            </text>
            <text x="230" y="200" textAnchor="middle" fontSize="10" fontWeight="700" fill={mono.color}>
              Double bonds opened: {nDeg}  |  2 backbone carbons per repeating unit
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{mono.name}</div>
          <SliderControl
            label="درجه بسپارش (تعداد مونومر)"
            symbol="n"
            value={nDeg}
            min={200}
            max={5000}
            step={100}
            unit="واحد"
            accentClass="text-violet-600"
            onChange={setNDeg}
          />
          {mono.id === 'pe' && (
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300">نوع ساختار پلی‌اتن:</div>
              <SegmentedButtons
                value={peGrade}
                onChange={(v) => setPeGrade(v as 'ldpe' | 'hdpe')}
                options={[
                  { value: 'ldpe', label: 'سبک شاخه‌دار (0.92)' },
                  { value: 'hdpe', label: 'سنگین خطی (0.97)' },
                ]}
              />
            </div>
          )}
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
            <span className="font-extrabold text-violet-700 dark:text-violet-300">کاربرد کتاب درسی: </span>
            {mono.use}
          </div>
        </div>
      }
      metrics={
        <>
          <MetricCard label="جرم مولی مونومر" value={`${mono.M}`} unit="g/mol" sublabel="برابر واحد تکرارشونده" color="indigo" />
          <MetricCard label="جرم مولی پلیمر" value={`${(polyM / 1000).toFixed(1)}×10³`} unit="g/mol" sublabel={`${polyM.toLocaleString()} g/mol`} color="violet" />
          <MetricCard label="تعداد کربن زنجیر اصلی" value={`${2 * nDeg}`} sublabel="همیشه 2n کربن در اسکلت" color="cyan" />
          <MetricCard label="مولکول کوچک آزادشده" value="صفر" sublabel="بسپارش افزایشی است" color="emerald" />
        </>
      }
      formula={
        <LiveFormulaCard
          title="فرمول جرم مولی پلیمر افزایشی"
          formulaTex="M_{\text{پلیمر}} = n \cdot M_{\text{مونومر}}, \qquad n\,(\text{مونومر}) \longrightarrow (\text{واحد تکرارشونده})_n"
          substitutedTex={`M_{\\text{پلیمر}} = ${nDeg} \\times ${mono.M} = ${polyM.toLocaleString()}\\;\\text{g/mol}`}
          symbols={[
            { symbol: 'n', meaning: 'تعداد مونومرهای متصل‌شده در هر زنجیر پلیمر', unit: 'عدد' },
            { symbol: 'M_{\\text{مونومر}}', meaning: 'جرم مولی تک‌پار دارای پیوند $\\text{C}=\\text{C}$', unit: 'g/mol' },
            { symbol: 'M_{\\text{پلیمر}}', meaning: 'جرم مولی میانگین پلیمر ساختگی', unit: 'g/mol' },
          ]}
          insight="در بسپارش افزایشی تنها ۲ کربنِ دو سر پیوند دوگانه وارد زنجیر اصلی می‌شوند و گروه جانشین ($\text{CH}_3$, $\text{Cl}$, $\text{CN}$, $\text{C}_6\text{H}_5$) به صورت شاخه روی زنجیر باقی می‌ماند."
        />
      }
    />
  );
};

/* =========================================================
   LAB 3-2: Functional Group Inspector & Alcohol Solubility
   ========================================================= */
const FGROUPS = [
  { id: 'oh', name: 'هیدروکسیل (الکل)', group: '-OH', ex: 'اتانول (CH₃CH₂OH)', hBond: true, note: 'بخش قطبی الکل‌ها؛ تا ۵ کربن در آب محلول است.' },
  { id: 'cooh', name: 'کربوکسیل (اسید آلی)', group: '-COOH', ex: 'اتانوئیک اسید (سرکه) / بنزوئیک اسید', hBond: true, note: 'عامل مزه ترش میوه‌ها؛ قوی‌ترین پیوند هیدروژنی را دارد.' },
  { id: 'cho', name: 'کربونیل آلدهیدی', group: '-CHO', ex: 'بنزآلدهید (بادام) / دارچین', hBond: false, note: 'گروه C=O در انتهای زنجیر متصل به H؛ پیوند هیدروژنی با خودش ندارد.' },
  { id: 'co', name: 'کربونیل کتونی', group: '-CO-', ex: '۲-هپتانون / زردچوبه', hBond: false, note: 'گروه C=O بین دو اتم کربن؛ ایزومر آلدهید هم‌کربن است.' },
  { id: 'ether', name: 'اتری', group: '-O-', ex: 'رازیانه / میخک', hBond: false, note: 'اتم اکسیژن با دو پیوند یگانه به دو کربن متصل است.' },
  { id: 'ester', name: 'استری', group: '-COO-', ex: 'متیل بوتانوات (آناناس)', hBond: false, note: 'عامل بوی خوش میوه‌ها و گل‌ها؛ ایزومر کربوکسیلیک اسید هم‌کربن.' },
  { id: 'amine', name: 'آمینی', group: '-NH₂', ex: 'متیل‌آمین (بوی ماهی)', hBond: true, note: 'اگر پیوند N–H داشته باشد، پیوند هیدروژنی و آمید می‌سازد.' },
  { id: 'amide', name: 'آمیدی', group: '-CONH-', ex: 'پروتئین، پشم، ابریشم، کولار', hBond: true, note: 'پیوند هیدروژنی بسیار قوی بین زنجیرهای پلی‌آمید ایجاد می‌کند.' },
] as const;

const ALC_SOL = [0, 100, 100, 100, 7.9, 2.3, 0.6, 0.18, 0.046, 0.014, 0.004]; // g/100g H2O (100 = miscible)

export const Lab3_2: React.FC = () => {
  const [mode, setMode] = useState<'groups' | 'sol'>('groups');
  const [gIdx, setGIdx] = useState(0);
  const [alcN, setAlcN] = useState(2);

  const g = FGROUPS[gIdx];
  const solVal = ALC_SOL[alcN];
  const polarShare = Math.round((17 / (14 * alcN + 18)) * 100);
  const nonpolarShare = 100 - polarShare;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'groups', label: 'شناسایی گروه‌های عاملی' },
                { value: 'sol', label: 'قطبیت و انحلال‌پذیری الکل‌ها' },
              ]}
            />
          </div>

          {mode === 'groups' ? (
            <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
              <rect x="44" y="28" width="372" height="106" rx="18" className="fill-white dark:fill-slate-900" stroke="#7c3aed" strokeWidth="2.2" />
              <text x="230" y="64" textAnchor="middle" fontSize="26" fontWeight="900" fill="#7c3aed">
                {g.group}
              </text>
              <text x="230" y="96" textAnchor="middle" fontSize="14" fontWeight="900" className="fill-slate-900 dark:fill-white">
                {g.name}
              </text>
              <text x="230" y="120" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#0284c7">
                Example: {g.ex}
              </text>

              {/* H-Bond badge */}
              <rect
                x="78"
                y="152"
                width="304"
                height="48"
                rx="12"
                fill={g.hBond ? '#10b981' : '#f59e0b'}
                fillOpacity="0.16"
                stroke={g.hBond ? '#10b981' : '#f59e0b'}
                strokeWidth="1.8"
              />
              <text x="230" y="174" textAnchor="middle" fontSize="12" fontWeight="900" fill={g.hBond ? '#047857' : '#b45309'}>
                {g.hBond ? '✓ Forms Intermolecular H-Bonds (O–H or N–H present)' : '✗ No Self H-Bonds (Dipole–Dipole / van der Waals)'}
              </text>
              <text x="230" y="192" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">
                {g.hBond ? 'Higher boiling point than similar-mass isomers' : 'Lower boiling point than H-bonding isomers'}
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              <text x="230" y="22" textAnchor="middle" fontSize="11.5" fontWeight="900" className="fill-slate-800 dark:fill-slate-100">
                Alcohol C{alcN}H{2 * alcN + 1}OH — Hydrophobic Tail vs Hydrophilic Head
              </text>

              {/* Growing nonpolar tail + fixed polar head */}
              <rect x="34" y="42" width={Math.min(285, alcN * 28)} height="36" rx="8" fill="#f59e0b" fillOpacity="0.82" />
              <text x={34 + Math.min(285, alcN * 28) / 2} y="64" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#ffffff">
                Nonpolar C{alcN}H{2 * alcN + 1} ({nonpolarShare}%)
              </text>
              <rect x={38 + Math.min(285, alcN * 28)} y="42" width="66" height="36" rx="8" fill="#0284c7" />
              <text x={71 + Math.min(285, alcN * 28)} y="64" textAnchor="middle" fontSize="11" fontWeight="900" fill="#ffffff">
                –OH ({polarShare}%)
              </text>

              {/* Solubility curve C1..C10 */}
              <line x1="48" y1="194" x2="430" y2="194" stroke="#64748b" strokeWidth="1.8" />
              <line x1="48" y1="194" x2="48" y2="96" stroke="#64748b" strokeWidth="1.8" />
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((c) => {
                const bx = 58 + (c - 1) * 37;
                const h = c <= 3 ? 88 : Math.max(4, Math.log10(ALC_SOL[c] * 300 + 1) * 26);
                const active = c === alcN;
                return (
                  <g key={c} onClick={() => setAlcN(c)} className="cursor-pointer">
                    <rect
                      x={bx}
                      y={194 - h}
                      width="24"
                      height={h}
                      rx="4"
                      fill={c <= 5 ? '#0284c7' : '#f59e0b'}
                      fillOpacity={active ? 1 : 0.45}
                      stroke={active ? '#0f172a' : 'none'}
                      strokeWidth="2"
                    />
                    <text x={bx + 12} y="209" textAnchor="middle" fontSize="9.5" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                      C{c}
                    </text>
                  </g>
                );
              })}
              <text x="424" y="114" textAnchor="end" fontSize="10" fontWeight="800" fill={alcN <= 5 ? '#0284c7' : '#d97706'}>
                {alcN <= 3 ? 'Miscible in Water (∞)' : alcN <= 5 ? `Soluble (${solVal} g/100g)` : `Fat-Soluble (${solVal} g/100g H₂O)`}
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        mode === 'groups' ? (
          <div className="space-y-3">
            <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              انتخاب گروه عاملی کتاب درسی:
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {FGROUPS.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setGIdx(i)}
                  className={`px-2.5 py-2 rounded-xl text-xs font-bold border cursor-pointer text-right transition-all ${
                    gIdx === i
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {item.name}
                </button>
              ))}
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
              {g.note}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              بررسی طول زنجیر کربنی الکل (صفحه ۱۱۲-۱۱۳)
            </div>
            <SliderControl
              label="شمار اتم‌های کربن الکل"
              symbol="n"
              value={alcN}
              min={1}
              max={10}
              step={1}
              displayValue={`${alcN} کربن (C${alcN}H${2 * alcN + 1}OH)`}
              accentClass="text-cyan-600"
              onChange={setAlcN}
            />
            <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
              الکل‌های تا ۵ کربن (مانند اتانول) به دلیل غلبه پیوند هیدروژنی در آب حل می‌شوند؛ از ۶ کربن به بالا (مانند ۱-اوکتانول: 0.046 g/100g آب) بخش ناقطبی غلبه کرده و در چربی حل می‌شوند (مانند ویتامین‌های A، D و K).
            </div>
          </div>
        )
      }
      metrics={
        mode === 'groups' ? (
          <>
            <MetricCard label="نماد گروه عاملی" value={g.group} sublabel={g.name} color="violet" />
            <MetricCard label="پیوند هیدروژنی با خود" value={g.hBond ? 'دارد ✓' : 'ندارد ✗'} sublabel="وجود O–H یا N–H" color={g.hBond ? 'emerald' : 'amber'} />
            <MetricCard label="ویتامین آب‌دوست" value="ویتامین C" sublabel="۴ گروه OH در ۶ کربن" color="cyan" />
            <MetricCard label="ویتامین‌های چربی‌دوست" value="A, D, K" sublabel="زنجیر ناقطبی بلند" color="rose" />
          </>
        ) : (
          <>
            <MetricCard label="انحلال در 100g آب" value={alcN <= 3 ? 'نامحدود' : `${solVal}`} unit={alcN <= 3 ? '' : 'g'} sublabel={alcN <= 5 ? 'آب‌دوست' : 'آب‌گریز (چربی‌دوست)'} color={alcN <= 5 ? 'cyan' : 'amber'} />
            <MetricCard label="نیروی غالب" value={alcN <= 5 ? 'هیدروژنی' : 'واندروالسی'} sublabel={`سهم قطبی: ${polarShare}%`} color="indigo" />
            <MetricCard label="جرم مولی الکل" value={`${14 * alcN + 18}`} unit="g/mol" sublabel="14n + 18" color="emerald" />
            <MetricCard label="بخش ناقطبی" value={`${nonpolarShare}%`} sublabel="افزایش با n" color="rose" />
          </>
        )
      }
      formula={
        <LiveFormulaCard
          title="فرمول عمومی الکل یک‌عاملی و تعادل قطبیت"
          formulaTex="\text{C}_n\text{H}_{2n+1}\text{OH}, \qquad M = 14n + 18, \qquad \text{قطبیت} \propto \frac{1}{n}"
          substitutedTex={`\\text{C}_{${alcN}}\\text{H}_{${2 * alcN + 1}}\\text{OH}: \\quad M = ${14 * alcN + 18}\\;\\text{g/mol} \\quad (\\text{سهم }-\\text{OH} = ${polarShare}\\%)`}
          symbols={[
            { symbol: 'n', meaning: 'شمار اتم‌های کربن زنجیر هیدروکربنی ناقطبی', unit: 'عدد' },
            { symbol: '-\\text{OH}', meaning: 'گروه عاملی هیدروکسیل قطبی و آب‌دوست', unit: '17 g/mol' },
            { symbol: 'M', meaning: 'جرم مولی الکل یک‌عاملی سیرشده', unit: 'g/mol' },
          ]}
          insight="هرچه طول زنجیر هیدروکربنی در الکل یا کربوکسیلیک اسید بیشتر شود، نیروی واندروالسی بر پیوند هیدروژنی غلبه کرده، انحلال‌پذیری در آب کاهش و چربی‌دوستی افزایش می‌یابد."
        />
      }
    />
  );
};

/* =========================================================
   LAB 3-3: Interactive Esterification & Polyester (PET) Lab
   ========================================================= */
const ACIDS = [
  { c: 1, name: 'متانوئیک اسید', stem: 'متانوات', formula: 'HCOOH', M: 46 },
  { c: 2, name: 'اتانوئیک اسید', stem: 'اتانوات', formula: 'CH₃COOH', M: 60 },
  { c: 3, name: 'پروپانوئیک اسید', stem: 'پروپانوات', formula: 'C₂H₅COOH', M: 74 },
  { c: 4, name: 'بوتانوئیک اسید', stem: 'بوتانوات', formula: 'C₃H₇COOH', M: 88 },
];

const ALCS = [
  { c: 1, name: 'متانول', alkyl: 'متیل', formula: 'CH₃OH', M: 32 },
  { c: 2, name: 'اتانول', alkyl: 'اتیل', formula: 'C₂H₅OH', M: 46 },
  { c: 3, name: 'پروپانول', alkyl: 'پروپیل', formula: 'C₃H₇OH', M: 60 },
  { c: 5, name: 'پنتانول', alkyl: 'پنتیل', formula: 'C₅H₁₁OH', M: 88 },
];

export const Lab3_3: React.FC = () => {
  const [mode, setMode] = useState<'ester' | 'pet'>('ester');
  const [acidIdx, setAcidIdx] = useState(3);
  const [alcIdx, setAlcIdx] = useState(0);
  const [nUnits, setNUnits] = useState(200);

  const acid = ACIDS[acidIdx];
  const alc = ALCS[alcIdx];
  const esterName = `${alc.alkyl} ${acid.stem}`;
  const esterC = acid.c + alc.c;
  const esterM = acid.M + alc.M - 18;
  const flavorNote =
    acid.c === 4 && alc.c === 1
      ? 'طعم و بوی خوش آناناس (شکل ۱۰ صفحه ۱۱۰ کتاب!)'
      : acid.c === 2 && alc.c === 2
      ? 'حلال پرکاربرد اتیل استات (صفحه ۱۱۴ کتاب!)'
      : acid.c === 2 && alc.c === 5
      ? 'مشابه طعم‌دهنده موز!'
      : acid.c === 4 && alc.c === 2
      ? 'مثال آبکافت صفحه ۱۱۹ کتاب (اتیل بوتانوات)!'
      : 'استر خوش‌بو و فرّار (فاقد پیوند هیدروژنی)';

  // PET: Terephthalic acid (166) + Ethylene glycol (62) -> unit 192 + 2 H2O
  const petUnitM = 166 + 62 - 36;
  const petChainM = nUnits * petUnitM + 18;
  const waterLostCount = 2 * nUnits - 1;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-amber-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'ester', label: 'واکنش استری شدن (طعم‌دهنده‌ها)' },
                { value: 'pet', label: 'سنتز پلی‌استر (PET)' },
              ]}
            />
          </div>

          {mode === 'ester' ? (
            <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
              {/* Acid Box */}
              <rect x="14" y="34" width="130" height="72" rx="12" className="fill-rose-50 dark:fill-rose-950/40" stroke="#e11d48" strokeWidth="1.8" />
              <text x="79" y="56" textAnchor="middle" fontSize="10" fontWeight="800" fill="#e11d48">Carboxylic Acid</text>
              <text x="79" y="76" textAnchor="middle" fontSize="13" fontWeight="900" className="fill-slate-900 dark:fill-white">{acid.formula}</text>
              <text x="79" y="96" textAnchor="middle" fontSize="9.5" fill="#be123c">loses –OH</text>

              <text x="158" y="76" textAnchor="middle" fontSize="18" fontWeight="900" className="fill-slate-400">+</text>

              {/* Alcohol Box */}
              <rect x="172" y="34" width="114" height="72" rx="12" className="fill-cyan-50 dark:fill-cyan-950/40" stroke="#0284c7" strokeWidth="1.8" />
              <text x="229" y="56" textAnchor="middle" fontSize="10" fontWeight="800" fill="#0284c7">Alcohol</text>
              <text x="229" y="76" textAnchor="middle" fontSize="13" fontWeight="900" className="fill-slate-900 dark:fill-white">{alc.formula}</text>
              <text x="229" y="96" textAnchor="middle" fontSize="9.5" fill="#0369a1">loses –H</text>

              {/* Arrow */}
              <line x1="292" y1="70" x2="324" y2="70" stroke="#7c3aed" strokeWidth="3" />
              <polygon points="330,70 320,64 320,76" fill="#7c3aed" />

              {/* Ester Product */}
              <rect x="334" y="24" width="114" height="92" rx="12" className="fill-amber-50 dark:fill-amber-950/40" stroke="#d97706" strokeWidth="2.2" />
              <text x="391" y="44" textAnchor="middle" fontSize="10" fontWeight="900" fill="#b45309">Ester + H₂O</text>
              <text x="391" y="68" textAnchor="middle" fontSize="13" fontWeight="900" className="fill-slate-900 dark:fill-white">
                C{esterC}H{2 * esterC}O₂
              </text>
              <text x="391" y="88" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#d97706">
                M = {esterM} g/mol
              </text>
              <text x="391" y="106" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#0284c7">
                + H₂O (18 g/mol)
              </text>

              {/* Condensation callout */}
              <rect x="24" y="136" width="412" height="66" rx="12" className="fill-white/90 dark:fill-slate-900" stroke="#cbd5e1" strokeWidth="1.2" />
              <text x="230" y="160" textAnchor="middle" fontSize="13" fontWeight="900" fill="#7c3aed">
                {esterName}  (Acid: {acid.c} C + Alcohol: {alc.c} C)
              </text>
              <text x="230" y="184" textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">
                R–C(=O)–[OH + H]–O–R&apos;  →  R–COO–R&apos; + H₂O
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
              <text x="230" y="22" textAnchor="middle" fontSize="11.5" fontWeight="900" className="fill-slate-800 dark:fill-slate-100">
                Polyester (PET) Condensation: Diacid + Diol → (–Ester–)ₙ + (2n−1) H₂O
              </text>
              {/* Repeating unit schematic */}
              <rect x="26" y="48" width="110" height="58" rx="10" fill="#ffe4e6" stroke="#e11d48" strokeWidth="2" />
              <text x="81" y="74" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#be123c">Diacid (166)</text>
              <text x="81" y="92" textAnchor="middle" fontSize="9.5" fill="#9f1239">–CO–C₆H₄–CO–</text>

              <line x1="136" y1="77" x2="174" y2="77" stroke="#d97706" strokeWidth="3.5" />
              <text x="155" y="67" textAnchor="middle" fontSize="9" fontWeight="900" fill="#b45309">Ester</text>

              <rect x="174" y="48" width="100" height="58" rx="10" fill="#e0f2fe" stroke="#0284c7" strokeWidth="2" />
              <text x="224" y="74" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#0369a1">Diol (62)</text>
              <text x="224" y="92" textAnchor="middle" fontSize="9.5" fill="#075985">–O–CH₂CH₂–O–</text>

              <line x1="274" y1="77" x2="312" y2="77" stroke="#d97706" strokeWidth="3.5" />
              <text x="293" y="67" textAnchor="middle" fontSize="9" fontWeight="900" fill="#b45309">Ester</text>

              <rect x="312" y="48" width="122" height="58" rx="10" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
              <text x="373" y="72" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#b45309">Unit = 192 g/mol</text>
              <text x="373" y="92" textAnchor="middle" fontSize="9.5" fill="#92400e">× {nUnits} units</text>

              <rect x="26" y="132" width="408" height="68" rx="12" className="fill-white/90 dark:fill-slate-900" stroke="#cbd5e1" strokeWidth="1.2" />
              <text x="230" y="158" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0284c7">
                Water Released: {waterLostCount} H₂O molecules ({(waterLostCount * 18).toLocaleString()} g/mol)
              </text>
              <text x="230" y="182" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-700 dark:fill-slate-200">
                PET Chain Molar Mass ≈ {petChainM.toLocaleString()} g/mol  |  2 Ester groups per unit
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        mode === 'ester' ? (
          <div className="space-y-4">
            <SliderControl
              label="کربوکسیلیک اسید"
              symbol="R\text{COOH}"
              value={acidIdx}
              min={0}
              max={ACIDS.length - 1}
              step={1}
              displayValue={acid.name}
              accentClass="text-rose-600"
              onChange={setAcidIdx}
            />
            <SliderControl
              label="الکل"
              symbol="R'\text{OH}"
              value={alcIdx}
              min={0}
              max={ALCS.length - 1}
              step={1}
              displayValue={alc.name}
              accentClass="text-cyan-600"
              onChange={setAlcIdx}
            />
            <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
              <span className="font-extrabold text-amber-800 dark:text-amber-300">ویژگی {esterName}: </span>
              {flavorNote}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              تعداد واحدهای تکرارشونده پلی‌استر (PET)
            </div>
            <SliderControl
              label="تعداد جفت (دی‌اسید + دی‌الکل)"
              symbol="n"
              value={nUnits}
              min={50}
              max={1000}
              step={50}
              unit="واحد"
              accentClass="text-violet-600"
              onChange={setNUnits}
            />
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
              چون هر دو مونومر دوعاملی‌اند، دو سر مولکول همچنان واکنش‌پذیر می‌ماند و زنجیر بلند پلی‌استر با آزاد شدن (2n-1) مولکول آب تشکیل می‌شود.
            </div>
          </div>
        )
      }
      metrics={
        mode === 'ester' ? (
          <>
            <MetricCard label="نام استر تولیدشده" value={esterName} sublabel={`C${esterC}H${2 * esterC}O₂`} color="amber" />
            <MetricCard label="جرم مولی استر" value={`${esterM}`} unit="g/mol" sublabel={`${acid.M} + ${alc.M} - 18`} color="indigo" />
            <MetricCard label="مولکول آزادشده" value="1 H₂O" sublabel="OH از اسید + H از الکل" color="cyan" />
            <MetricCard label="نوع واکنش" value="تراکمی" sublabel="برگشت آن: آبکافت استر" color="emerald" />
          </>
        ) : (
          <>
            <MetricCard label="جرم واحد تکرارشونده" value={`${petUnitM}`} unit="g/mol" sublabel="166 + 62 - 36" color="violet" />
            <MetricCard label="جرم مولی زنجیر PET" value={`${(petChainM / 1000).toFixed(1)}×10³`} unit="g/mol" sublabel={`برای ${nUnits} واحد`} color="indigo" />
            <MetricCard label="مولکول‌های آب آزادشده" value={`${waterLostCount}`} sublabel="2n - 1 مولکول H₂O" color="cyan" />
            <MetricCard label="گروه‌های عاملی استری" value={`${waterLostCount}`} sublabel="در یک زنجیر باز" color="amber" />
          </>
        )
      }
      formula={
        <LiveFormulaCard
          title={mode === 'ester' ? 'واکنش استری شدن زنده' : 'فرمول جرم مولی پلی‌استر (بسپارش تراکمی)'}
          formulaTex={
            mode === 'ester'
              ? '\\text{RCOOH} + \\text{R\'OH} \\rightleftharpoons \\text{RCOOR\'} + \\text{H}_2\\text{O}'
              : 'M_{\\text{واحد}} = M_{\\text{دی‌اسید}} + M_{\\text{دی‌الکل}} - 2(18)'
          }
          substitutedTex={
            mode === 'ester'
              ? `M(\\text{استر}) = ${acid.M} + ${alc.M} - 18 = ${esterM}\\;\\text{g/mol}`
              : `M_{\\text{واحد}} = 166 + 62 - 36 = 192\\;\\text{g/mol} \\implies M_{\\text{زنجیر}} \\approx ${petChainM.toLocaleString()}\\;\\text{g/mol}`
          }
          symbols={
            mode === 'ester'
              ? [
                  { symbol: '\\text{RCOOH}', meaning: 'کربوکسیلیک اسید (تأمین‌کننده گروه $-\\text{OH}$ در آب)', unit: 'g/mol' },
                  { symbol: '\\text{R\'OH}', meaning: 'الکل (تأمین‌کننده اتم $-\\text{H}$ در آب)', unit: 'g/mol' },
                  { symbol: '18', meaning: 'جرم مولی یک مولکول آب حذف‌شده', unit: 'g/mol' },
                ]
              : [
                  { symbol: 'M_{\\text{دی‌اسید}}', meaning: 'جرم مولی دی‌کربوکسیلیک اسید ($166$ برای ترفتالیک اسید)', unit: 'g/mol' },
                  { symbol: 'M_{\\text{دی‌الکل}}', meaning: 'جرم مولی دی‌الکل ($62$ برای اتیلن گلیکول)', unit: 'g/mol' },
                  { symbol: '36', meaning: 'جرم مولی ۲ مولکول آب حذف‌شده در هر واحد', unit: 'g/mol' },
                ]
          }
          insight="در هر استر، بخشی که به کربن $\text{C}=\text{O}$ متصل است از **اسید** و بخشی که به اکسیژن یگانه $-\text{O}-$ متصل است از **الکل** آمده است."
        />
      }
    />
  );
};

/* =========================================================
   LAB 3-4: Amine, Amidation & Polyamide (Kevlar) Lab
   ========================================================= */
const AMINES = [
  { id: 'prim', name: 'متیل‌آمین (نوع ۱)', formula: 'CH₃NH₂', M: 31, nhCount: 2, canHBond: true, canAmide: true, note: 'ساده‌ترین آمین (عامل بوی ماهی)؛ هم پیوند هیدروژنی دارد و هم آمید می‌سازد.' },
  { id: 'sec', name: 'دی‌متیل‌آمین (نوع ۲)', formula: '(CH₃)₂NH', M: 45, nhCount: 1, canHBond: true, canAmide: true, note: 'دارای یک پیوند N–H است؛ پس هم پیوند هیدروژنی دارد و هم با اسید آمید می‌سازد.' },
  { id: 'tert', name: 'تری‌متیل‌آمین (نوع ۳)', formula: '(CH₃)₃N', M: 59, nhCount: 0, canHBond: false, canAmide: false, note: 'فاقد پیوند N–H است! نه بین مولکول‌های خودش پیوند هیدروژنی دارد و نه آمید می‌سازد (تمرین ۳ صفحه ۱۲۲).' },
] as const;

export const Lab3_4: React.FC = () => {
  const [mode, setMode] = useState<'amine' | 'kevlar'>('kevlar');
  const [aIdx, setAIdx] = useState(0);
  const [nKev, setNKev] = useState(300);

  const am = AMINES[aIdx];
  const amideM = am.canAmide ? 60 + am.M - 18 : 0;

  // Kevlar: Terephthalic acid (166) + p-phenylenediamine (108) -> unit = 238 g/mol
  const kevUnitM = 166 + 108 - 36;
  const kevTotalM = nKev * kevUnitM;
  const hBondSites = 2 * nKev;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-violet-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'kevlar', label: 'پلی‌آمید کولار و پیوند هیدروژنی' },
                { value: 'amine', label: 'آزمون آمین‌ها و آمیدی شدن' },
              ]}
            />
          </div>

          {mode === 'kevlar' ? (
            <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
              <text x="230" y="20" textAnchor="middle" fontSize="11" fontWeight="900" fill="#7c3aed">
                Kevlar Polyamide Chains — Inter-chain H-Bonds (5× Stronger than Steel!)
              </text>

              {/* Top chain */}
              <g transform="translate(22, 46)">
                <line x1="0" y1="20" x2="416" y2="20" stroke="#4f46e5" strokeWidth="3.5" />
                {[0, 1].map((u) => (
                  <g key={u} transform={`translate(${u * 204}, 0)`}>
                    <rect x="16" y="4" width="64" height="32" rx="8" fill="#ffe4e6" stroke="#e11d48" strokeWidth="1.8" />
                    <text x="48" y="24" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#be123c">–CO–Ar–</text>
                    <rect x="96" y="4" width="44" height="32" rx="8" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2" />
                    <text x="118" y="24" textAnchor="middle" fontSize="10" fontWeight="900" fill="#6d28d9">N–H</text>
                    <rect x="152" y="4" width="44" height="32" rx="8" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.8" />
                    <text x="174" y="24" textAnchor="middle" fontSize="10" fontWeight="900" fill="#1d4ed8">C=O</text>
                  </g>
                ))}
              </g>

              {/* Hydrogen bonds between Chain 1 and Chain 2 */}
              {[140, 196, 344, 400].map((hx) => (
                <g key={hx}>
                  <line x1={hx} y1="84" x2={hx} y2="124" stroke="#06b6d4" strokeWidth="3" strokeDasharray="4 4" />
                  <circle cx={hx} cy="104" r="4" fill="#06b6d4" />
                </g>
              ))}
              <text x="230" y="108" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0891b2">
                Strong Hydrogen Bonds (N–H ··· O=C)
              </text>

              {/* Bottom chain */}
              <g transform="translate(22, 126)">
                <line x1="0" y1="20" x2="416" y2="20" stroke="#4f46e5" strokeWidth="3.5" />
                {[0, 1].map((u) => (
                  <g key={u} transform={`translate(${u * 204}, 0)`}>
                    <rect x="16" y="4" width="64" height="32" rx="8" fill="#ffe4e6" stroke="#e11d48" strokeWidth="1.8" />
                    <text x="48" y="24" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#be123c">–CO–Ar–</text>
                    <rect x="96" y="4" width="44" height="32" rx="8" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.8" />
                    <text x="118" y="24" textAnchor="middle" fontSize="10" fontWeight="900" fill="#1d4ed8">O=C</text>
                    <rect x="152" y="4" width="44" height="32" rx="8" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2" />
                    <text x="174" y="24" textAnchor="middle" fontSize="10" fontWeight="900" fill="#6d28d9">H–N</text>
                  </g>
                ))}
              </g>

              <rect x="22" y="178" width="416" height="34" rx="10" className="fill-white/90 dark:fill-slate-900" stroke="#cbd5e1" strokeWidth="1" />
              <text x="230" y="199" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-800 dark:fill-slate-100">
                Elements: C, H, O, N  |  Unit M = 238 g/mol  |  H-bond sites/chain: {hBondSites}
              </text>
            </svg>
          ) : (
            <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
              <rect x="30" y="34" width="160" height="84" rx="14" className="fill-violet-50 dark:fill-violet-950/40" stroke="#7c3aed" strokeWidth="2" />
              <text x="110" y="58" textAnchor="middle" fontSize="11" fontWeight="900" fill="#7c3aed">{am.name}</text>
              <text x="110" y="84" textAnchor="middle" fontSize="18" fontWeight="900" className="fill-slate-900 dark:fill-white">{am.formula}</text>
              <text x="110" y="106" textAnchor="middle" fontSize="10" fontWeight="700" fill={am.nhCount > 0 ? '#059669' : '#e11d48'}>
                N–H bonds: {am.nhCount}
              </text>

              <line x1="196" y1="76" x2="254" y2="76" stroke={am.canAmide ? '#10b981' : '#e11d48'} strokeWidth="3.5" />
              <polygon points="262,76 250,69 250,83" fill={am.canAmide ? '#10b981' : '#e11d48'} />
              <text x="226" y="64" textAnchor="middle" fontSize="10" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">+ CH₃COOH</text>

              <rect
                x="268"
                y="34"
                width="162"
                height="84"
                rx="14"
                fill={am.canAmide ? '#ecfdf5' : '#fff1f2'}
                stroke={am.canAmide ? '#10b981' : '#e11d48'}
                strokeWidth="2"
              />
              <text x="349" y="64" textAnchor="middle" fontSize="12.5" fontWeight="900" fill={am.canAmide ? '#047857' : '#be123c'}>
                {am.canAmide ? 'Amide + H₂O ✓' : 'No Amide Formed ✗'}
              </text>
              <text x="349" y="88" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-700">
                {am.canAmide ? `M(amide) = ${amideM} g/mol` : 'Missing N–H bond!'}
              </text>
              <text x="349" y="106" textAnchor="middle" fontSize="9.5" className="fill-slate-500">
                Self H-Bond: {am.canHBond ? 'Yes' : 'No'}
              </text>

              <rect x="30" y="142" width="400" height="54" rx="12" className="fill-white/90 dark:fill-slate-900" stroke="#cbd5e1" strokeWidth="1" />
              <text x="230" y="174" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-700 dark:fill-slate-200">
                {am.canAmide
                  ? 'R–COOH + H–NR₁R₂ → R–CO–NR₁R₂ (Amide) + H₂O'
                  : '(CH₃)₃N has no H on N → cannot condense with –OH to release H₂O!'}
              </text>
            </svg>
          )}
        </div>
      }
      controls={
        mode === 'kevlar' ? (
          <div className="space-y-4">
            <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              پلی‌آمید کولار (دی‌اسید آروماتیک + دی‌آمین آروماتیک)
            </div>
            <SliderControl
              label="تعداد واحدهای تکرارشونده کولار"
              symbol="n"
              value={nKev}
              min={50}
              max={1000}
              step={50}
              unit="واحد"
              accentClass="text-violet-600"
              onChange={setNKev}
            />
            <div className="rounded-xl bg-violet-50/70 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-800 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
              کولار ۵ برابر مقاوم‌تر از فولاد هم‌جرم است و در جلیقه ضدگلوله، تایر و لباس موتورسواری استفاده می‌شود. پشم، ابریشم، مو و ناخن نیز پلی‌آمید طبیعی هستند.
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              انتخاب نوع آمین (مقایسه تمرین ۳ صفحه ۱۲۲)
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {AMINES.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAIdx(i)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer text-right transition-all ${
                    aIdx === i
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {item.name} — {item.formula}
                </button>
              ))}
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
              {am.note}
            </div>
          </div>
        )
      }
      metrics={
        mode === 'kevlar' ? (
          <>
            <MetricCard label="جرم واحد کولار" value={`${kevUnitM}`} unit="g/mol" sublabel="166 + 108 - 36" color="violet" />
            <MetricCard label="جرم مولی زنجیر" value={`${(kevTotalM / 1000).toFixed(1)}×10³`} unit="g/mol" sublabel={`برای ${nKev} واحد`} color="indigo" />
            <MetricCard label="نیروی بین‌مولکولی" value="هیدروژنی" sublabel="بین N–H و C=O زنجیرها" color="cyan" />
            <MetricCard label="استحکام نسبی" value="5× فولاد" sublabel="در جرم یکسان" color="emerald" />
          </>
        ) : (
          <>
            <MetricCard label="تعداد پیوند N–H" value={`${am.nhCount}`} sublabel={am.formula} color={am.nhCount > 0 ? 'emerald' : 'rose'} />
            <MetricCard label="پیوند هیدروژنی" value={am.canHBond ? 'دارد ✓' : 'ندارد ✗'} sublabel="بین مولکول‌های خود آمین" color="cyan" />
            <MetricCard label="تشکیل آمید" value={am.canAmide ? 'مناسب ✓' : 'نامناسب ✗'} sublabel="با اتانوئیک اسید" color={am.canAmide ? 'emerald' : 'rose'} />
            <MetricCard label="جرم مولی آمید" value={am.canAmide ? `${amideM}` : '—'} unit={am.canAmide ? 'g/mol' : ''} sublabel="M(اسید)+M(آمین)-18" color="indigo" />
          </>
        )
      }
      formula={
        <LiveFormulaCard
          title="فرمول واکنش آمیدی شدن و پلی‌آمیدها"
          formulaTex="\text{RCOOH} + \text{H}_2\text{N}-\text{R}' \longrightarrow \text{R}-\text{CONH}-\text{R}' + \text{H}_2\text{O}"
          substitutedTex={
            mode === 'kevlar'
              ? `M_{\\text{واحد کولار}} = 166 + 108 - 2(18) = 238\\;\\text{g/mol} \\implies M = ${kevTotalM.toLocaleString()}\\;\\text{g/mol}`
              : am.canAmide
              ? `M(\\text{آمید}) = 60 + ${am.M} - 18 = ${amideM}\\;\\text{g/mol}`
              : `(\\text{CH}_3)_3\\text{N} + \\text{CH}_3\\text{COOH} \\not\\rightarrow \\text{آمید (فاقد }\\text{N}-\\text{H}\\text{)}`
          }
          symbols={[
            { symbol: '-\\text{CONH}-', meaning: 'گروه عاملی آمیدی (عامل ایجاد پیوند هیدروژنی)', unit: 'گروه' },
            { symbol: 'M_{\\text{دی‌اسید}}', meaning: 'جرم مولی دی‌اسید ($166\\;\\text{g/mol}$ در کولار)', unit: 'g/mol' },
            { symbol: 'M_{\\text{دی‌آمین}}', meaning: 'جرم مولی دی‌آمین ($108\\;\\text{g/mol}$ در کولار)', unit: 'g/mol' },
          ]}
          insight="تفاوت کلیدی پلی‌آمید و پلی‌استر: پلی‌آمید علاوه بر $\text{C}, \text{H}, \text{O}$ عنصر **نیتروژن ($\text{N}$)** نیز دارد و به دلیل وجود پیوند $\text{N}-\text{H}$، بین زنجیرهایش **پیوند هیدروژنی** قوی تشکیل می‌شود."
        />
      }
    />
  );
};

/* =========================================================
   LAB 3-5: Persistent vs Biodegradable & Green Polymer (PLA)
   ========================================================= */
const POLYMERS_LIFE = [
  {
    id: 'pla',
    name: 'پلی‌لاکتیک اسید (PLA — پلیمر سبز)',
    type: 'زیست‌تخریب‌پذیر (پلی‌استر سبز)',
    code: 'سبز / کودپذیر',
    source: 'نشاسته ذرت، سیب‌زمینی و نیشکر',
    decayRate: 0.32, // fast months
    timeUnit: 'ماه',
    maxTime: 12,
    note: 'در طبیعت توسط میکروارگانیسم‌ها ظرف چند ماه به آب و کربن دی‌اکسید (و کود) تبدیل می‌شود.',
    color: '#10b981',
  },
  {
    id: 'natural',
    name: 'الیاف طبیعی (پنبه / پشم / نشاسته)',
    type: 'زیست‌تخریب‌پذیر طبیعی',
    code: 'طبیعی',
    source: 'سلولز گیاهی یا پروتئین جانوری',
    decayRate: 0.22,
    timeUnit: 'ماه',
    maxTime: 18,
    note: 'همه پلیمرهای طبیعی زیست‌تخریب‌پذیرند؛ در محیط گرم و مرطوب بسیار زودتر تجزیه و پوسیده می‌شوند.',
    color: '#0284c7',
  },
  {
    id: 'pet',
    name: 'پلی‌استر و پلی‌آمید (PET / نایلون)',
    type: 'آبکافت بسیار کُند',
    code: 'کد بازیافت 1 (PET)',
    source: 'نفت خام (دی‌اسید + دی‌الکل/دی‌آمین)',
    decayRate: 0.04,
    timeUnit: 'سال',
    maxTime: 50,
    note: 'پیوندهای استری و آمیدی به کندی با آب واکنش می‌دهند (پوسیدگی لباس طی سال‌ها، سریع‌تر در گرما و شوینده).',
    color: '#f59e0b',
  },
  {
    id: 'pe',
    name: 'پلی‌اتن و پلی‌پروپن (PE / PP / PVC)',
    type: 'پلیمر ماندگار (ساختار آلکانی)',
    code: 'کدهای 2، 3، 4، 5، 6',
    source: 'نفت خام (بسپارش افزایشی)',
    decayRate: 0.0012,
    timeUnit: 'سال',
    maxTime: 100,
    note: 'ساختار سیرشده شبیه آلکان‌ها دارند؛ واکنش‌پذیری ناچیز بوده و صدها سال در طبیعت باقی می‌مانند — بازیافت ضروری است!',
    color: '#e11d48',
  },
] as const;

export const Lab3_5: React.FC = () => {
  const [pIdx, setPIdx] = useState(0);
  const [temp, setTemp] = useState(30);
  const [humidity, setHumidity] = useState(75);
  const [elapsed, setElapsed] = useState(6);

  const p = POLYMERS_LIFE[pIdx];
  const envFactor = (temp / 25) * (humidity / 50);
  const effectiveK = p.decayRate * envFactor;
  const remainingPct = Math.max(0, 100 * Math.exp(-effectiveK * elapsed));
  const degradedPct = 100 - remainingPct;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex flex-wrap justify-center gap-1.5">
            {POLYMERS_LIFE.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setPIdx(i);
                  setElapsed(Math.min(6, item.maxTime));
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer transition-all ${
                  pIdx === i
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                {item.id === 'pla' ? 'PLA (سبز)' : item.id === 'natural' ? 'طبیعی' : item.id === 'pet' ? 'پلی‌استر (PET)' : 'ماندگار (PE/PVC)'}
              </button>
            ))}
          </div>

          <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
            {/* Polymer chain integrity visualization (10 links) */}
            <text x="230" y="22" textAnchor="middle" fontSize="11.5" fontWeight="900" className="fill-slate-800 dark:fill-slate-100">
              Chain Integrity after {elapsed} {p.timeUnit} ({temp}°C, {humidity}% RH)
            </text>

            {Array.from({ length: 10 }, (_, i) => {
              const cx = 42 + i * 42;
              const intact = (i + 0.5) * 10 <= remainingPct;
              return (
                <g key={i}>
                  {i < 9 && intact && (i + 1.5) * 10 <= remainingPct && (
                    <line x1={cx + 12} y1="62" x2={cx + 30} y2="62" stroke={p.color} strokeWidth="4" />
                  )}
                  <circle
                    cx={cx}
                    cy={intact ? 62 : 76 + (i % 2) * 10}
                    r="11"
                    fill={intact ? p.color : '#94a3b8'}
                    fillOpacity={intact ? 0.9 : 0.35}
                    stroke={intact ? p.color : '#64748b'}
                    strokeDasharray={intact ? undefined : '3 2'}
                    strokeWidth="1.5"
                  />
                  <text x={cx} y={(intact ? 62 : 76 + (i % 2) * 10) + 3.5} textAnchor="middle" fontSize="8.5" fontWeight="900" fill={intact ? '#fff' : '#475569'}>
                    {intact ? 'M' : 'CO₂'}
                  </text>
                </g>
              );
            })}

            {/* Progress Bar */}
            <text x="34" y="122" fontSize="10.5" fontWeight="800" className="fill-slate-700 dark:fill-slate-200">
              Remaining Polymer: {remainingPct.toFixed(1)}%
            </text>
            <text x="426" y="122" textAnchor="end" fontSize="10.5" fontWeight="800" fill="#059669">
              Biodegraded / Hydrolyzed: {degradedPct.toFixed(1)}%
            </text>
            <rect x="34" y="130" width="392" height="20" rx="10" fill="#10b981" fillOpacity="0.25" />
            <rect x="34" y="130" width={Math.max(4, (remainingPct / 100) * 392)} height="20" rx="10" fill={p.color} />

            {/* PLA Green Cycle / Recycling Info Box */}
            <rect x="34" y="164" width="392" height="48" rx="12" className="fill-white/90 dark:fill-slate-900" stroke={p.color} strokeWidth="1.6" />
            <text x="230" y="184" textAnchor="middle" fontSize="11" fontWeight="900" fill={p.color}>
              {p.id === 'pla'
                ? 'Corn/Starch → Lactic Acid → PLA → Microorganisms → CO₂ + H₂O (Months)'
                : p.id === 'pe'
                ? 'Saturated Alkane-like C–C bonds resist hydrolysis → Must Recycle (#2-#6)!'
                : p.id === 'pet'
                ? 'Ester/Amide bonds undergo slow hydrolysis in warm/humid conditions'
                : 'Natural polymers (Cellulose/Starch/Wool) fully biodegrade in soil'}
            </text>
            <text x="230" y="202" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-slate-500">
              Recycling / Category: {p.code}
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{p.name}</div>
          <SliderControl label={`زمان سپری‌شده (${p.timeUnit})`} symbol="t" value={elapsed} min={0} max={p.maxTime} step={1} unit={p.timeUnit} accentClass="text-emerald-600" onChange={setElapsed} />
          <SliderControl label="دمای محیط" symbol="\theta" value={temp} min={5} max={45} step={5} unit="°C" accentClass="text-rose-600" onChange={setTemp} />
          <SliderControl label="رطوبت محیط" symbol="\text{RH}" value={humidity} min={10} max={100} step={10} unit="%" accentClass="text-cyan-600" onChange={setHumidity} />
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-3 text-xs leading-6 text-slate-700 dark:text-slate-200">
            {p.note}
          </div>
        </div>
      }
      metrics={
        <>
          <MetricCard label="درصد تخریب / تجزیه" value={`${degradedPct.toFixed(1)}%`} sublabel={`طی ${elapsed} ${p.timeUnit}`} color="emerald" />
          <MetricCard label="پلیمر باقی‌مانده" value={`${remainingPct.toFixed(1)}%`} sublabel={p.type} color={p.id === 'pe' ? 'rose' : 'indigo'} />
          <MetricCard label="منبع اولیه" value={p.id === 'pla' || p.id === 'natural' ? 'تجدیدپذیر' : 'نفت خام'} sublabel={p.source} color="cyan" />
          <MetricCard label="شناسه بازیافت" value={p.code} sublabel="مرتب‌سازی پسماند" color="amber" />
        </>
      }
      formula={
        <LiveFormulaCard
          title="واکنش آبکافت و چرخه زیست‌تخریب پلیمر سبز"
          formulaTex="\text{RCOOR}' + \text{H}_2\text{O} \xrightarrow{\text{گرما و رطوبت}} \text{RCOOH} + \text{R}'\text{OH}"
          substitutedTex={`\\text{باقی‌مانده } (${p.id.toUpperCase()}) = ${remainingPct.toFixed(1)}\\% \\quad \\text{پس از } ${elapsed}\\;\\text{${p.timeUnit}}`}
          symbols={[
            { symbol: '\\text{RCOOR}\'', meaning: 'پیوند استری در پلی‌استرها و پلیمر سبز PLA', unit: 'پلیمر' },
            { symbol: '\\text{H}_2\\text{O}', meaning: 'رطوبت محیط (عامل آبکافت پیوندهای استری و آمیدی)', unit: 'آب' },
            { symbol: '\\text{PLA}', meaning: 'پلی‌لاکتیک اسید (ساخته‌شده از نشاسته ذرت و نیشکر)', unit: 'پلیمر سبز' },
          ]}
          insight="پلیمرهای افزایشی (پلی‌اتن، پلی‌پروپن، PVC) چون پیوند استری یا آمیدی ندارند و شبیه آلکان‌ها سیرشده‌اند، آبکافت نمی‌شوند و ماندگارند؛ در مقابل PLA به دلیل داشتن پیوندهای استری و منشأ زیستی در چند ماه تجزیه می‌شود."
        />
      }
    />
  );
};
