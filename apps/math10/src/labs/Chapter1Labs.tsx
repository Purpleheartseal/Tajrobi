import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
  formatNum,
} from '../components/LabUI';

/* =========================================================
   LAB 1-1: Number-Line Interval Plotter & Set Operations
   ========================================================= */
export const Lab1_1: React.FC = () => {
  const [a1, setA1] = useState(-4);
  const [a2, setA2] = useState(3);
  const [a1Closed, setA1Closed] = useState(false);
  const [a2Closed, setA2Closed] = useState(true);

  const [b1, setB1] = useState(-1);
  const [b2, setB2] = useState(6);
  const [b1Closed, setB1Closed] = useState(true);
  const [b2Closed, setB2Closed] = useState(false);

  const [op, setOp] = useState<'inter' | 'union' | 'aminusb' | 'bminusa'>('inter');

  const aLow = Math.min(a1, a2);
  const aHigh = Math.max(a1, a2);
  const bLow = Math.min(b1, b2);
  const bHigh = Math.max(b1, b2);

  const mapX = (v: number) => 45 + ((v + 10) / 20) * 370;

  type Seg = { l: number; r: number; lc: boolean; rc: boolean };
  const fmtSeg = (s: Seg) => `${s.lc ? '[' : '('}${s.l}, ${s.r}${s.rc ? ']' : ')'}`;
  const fmtList = (segs: Seg[]) =>
    segs.length === 0 ? '\\emptyset' : segs.map(fmtSeg).join(' \\cup ');

  // Compute resulting interval(s)
  const computeResult = (): { segs: Seg[]; length: number; texOp: string } => {
    const aEmpty = aLow === aHigh && !(a1Closed && a2Closed);
    const bEmpty = bLow === bHigh && !(b1Closed && b2Closed);

    if (op === 'inter') {
      if (aEmpty || bEmpty) return { segs: [], length: 0, texOp: 'A \\cap B' };
      const l = Math.max(aLow, bLow);
      const r = Math.min(aHigh, bHigh);
      const lc =
        aLow > bLow ? a1Closed : bLow > aLow ? b1Closed : a1Closed && b1Closed;
      const rc =
        aHigh < bHigh ? a2Closed : bHigh < aHigh ? b2Closed : a2Closed && b2Closed;
      if (l > r || (l === r && !(lc && rc))) return { segs: [], length: 0, texOp: 'A \\cap B' };
      return { segs: [{ l, r, lc, rc }], length: r - l, texOp: 'A \\cap B' };
    }

    if (op === 'union') {
      const segs: Seg[] = [];
      if (!aEmpty) segs.push({ l: aLow, r: aHigh, lc: a1Closed, rc: a2Closed });
      if (!bEmpty) segs.push({ l: bLow, r: bHigh, lc: b1Closed, rc: b2Closed });
      if (segs.length <= 1) {
        return {
          segs,
          length: segs.reduce((acc, s) => acc + (s.r - s.l), 0),
          texOp: 'A \\cup B',
        };
      }
      segs.sort((p, q) => p.l - q.l);
      const [s1, s2] = segs;
      const touches = s1.r > s2.l || (s1.r === s2.l && (s1.rc || s2.lc));
      if (touches) {
        const l = s1.l;
        const lc = s1.l === s2.l ? s1.lc || s2.lc : s1.lc;
        const r = Math.max(s1.r, s2.r);
        const rc = s1.r > s2.r ? s1.rc : s2.r > s1.r ? s2.rc : s1.rc || s2.rc;
        return { segs: [{ l, r, lc, rc }], length: r - l, texOp: 'A \\cup B' };
      }
      return {
        segs: [s1, s2],
        length: s1.r - s1.l + (s2.r - s2.l),
        texOp: 'A \\cup B',
      };
    }

    // Difference X - Y
    const X = op === 'aminusb'
      ? { l: aLow, r: aHigh, lc: a1Closed, rc: a2Closed, empty: aEmpty }
      : { l: bLow, r: bHigh, lc: b1Closed, rc: b2Closed, empty: bEmpty };
    const Y = op === 'aminusb'
      ? { l: bLow, r: bHigh, lc: b1Closed, rc: b2Closed, empty: bEmpty }
      : { l: aLow, r: aHigh, lc: a1Closed, rc: a2Closed, empty: aEmpty };
    const texOp = op === 'aminusb' ? 'A - B' : 'B - A';

    if (X.empty) return { segs: [], length: 0, texOp };
    if (Y.empty || Y.r < X.l || Y.l > X.r) {
      return { segs: [{ l: X.l, r: X.r, lc: X.lc, rc: X.rc }], length: X.r - X.l, texOp };
    }
    const out: Seg[] = [];
    // Left part
    if (Y.l > X.l || (Y.l === X.l && X.lc && !Y.lc)) {
      out.push({ l: X.l, r: Math.min(X.r, Y.l), lc: X.lc, rc: !Y.lc });
    }
    // Right part
    if (Y.r < X.r || (Y.r === X.r && X.rc && !Y.rc)) {
      out.push({ l: Math.max(X.l, Y.r), r: X.r, lc: !Y.rc, rc: X.rc });
    }
    const valid = out.filter((s) => s.l < s.r || (s.l === s.r && s.lc && s.rc));
    return {
      segs: valid,
      length: valid.reduce((acc, s) => acc + (s.r - s.l), 0),
      texOp,
    };
  };

  const res = computeResult();
  const intCount = (() => {
    let cnt = 0;
    for (let k = -10; k <= 10; k++) {
      const inside = res.segs.some(
        (s) => (k > s.l || (k === s.l && s.lc)) && (k < s.r || (k === s.r && s.rc))
      );
      if (inside) cnt++;
    }
    return cnt;
  })();

  const aTex = `${a1Closed ? '[' : '('}${aLow}, ${aHigh}${a2Closed ? ']' : ')'}`;
  const bTex = `${b1Closed ? '[' : '('}${bLow}, ${bHigh}${b2Closed ? ']' : ')'}`;
  const resTex = fmtList(res.segs);

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={op}
              onChange={setOp}
              options={[
                { value: 'inter', label: 'اشتراک (A ∩ B)' },
                { value: 'union', label: 'اجتماع (A ∪ B)' },
                { value: 'aminusb', label: 'تفاضل (A − B)' },
                { value: 'bminusa', label: 'تفاضل (B − A)' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[245px]">
            {/* Grid lines */}
            {[-10, -8, -6, -4, -2, 0, 2, 4, 6, 8, 10].map((v) => (
              <line
                key={v}
                x1={mapX(v)}
                y1="25"
                x2={mapX(v)}
                y2="188"
                stroke="#cbd5e1"
                strokeDasharray={v === 0 ? undefined : '3 3'}
                strokeWidth={v === 0 ? 1.5 : 0.8}
                opacity="0.5"
              />
            ))}

            {/* Interval A */}
            <text x="20" y="54" fontSize="12" fontWeight="900" fill="#0284c7">A</text>
            <line x1={mapX(aLow)} y1="50" x2={mapX(aHigh)} y2="50" stroke="#0284c7" strokeWidth="6" strokeLinecap="round" />
            <circle cx={mapX(aLow)} cy="50" r="6" fill={a1Closed ? '#0284c7' : '#ffffff'} stroke="#0284c7" strokeWidth="2.5" />
            <circle cx={mapX(aHigh)} cy="50" r="6" fill={a2Closed ? '#0284c7' : '#ffffff'} stroke="#0284c7" strokeWidth="2.5" />

            {/* Interval B */}
            <text x="20" y="99" fontSize="12" fontWeight="900" fill="#7c3aed">B</text>
            <line x1={mapX(bLow)} y1="95" x2={mapX(bHigh)} y2="95" stroke="#7c3aed" strokeWidth="6" strokeLinecap="round" />
            <circle cx={mapX(bLow)} cy="95" r="6" fill={b1Closed ? '#7c3aed' : '#ffffff'} stroke="#7c3aed" strokeWidth="2.5" />
            <circle cx={mapX(bHigh)} cy="95" r="6" fill={b2Closed ? '#7c3aed' : '#ffffff'} stroke="#7c3aed" strokeWidth="2.5" />

            {/* Result Row */}
            <text x="12" y="144" fontSize="11" fontWeight="900" fill="#059669">نتیجه</text>
            {res.segs.length === 0 ? (
              <text x="230" y="145" textAnchor="middle" fontSize="13" fontWeight="900" fill="#ef4444">
                مجموعه تهی (∅) — هیچ عضو مشترکی وجود ندارد
              </text>
            ) : (
              res.segs.map((s, idx) => (
                <g key={idx}>
                  <line x1={mapX(s.l)} y1="140" x2={mapX(s.r)} y2="140" stroke="#10b981" strokeWidth="7" strokeLinecap="round" />
                  <circle cx={mapX(s.l)} cy="140" r="6.5" fill={s.lc ? '#10b981' : '#ffffff'} stroke="#059669" strokeWidth="2.5" />
                  <circle cx={mapX(s.r)} cy="140" r="6.5" fill={s.rc ? '#10b981' : '#ffffff'} stroke="#059669" strokeWidth="2.5" />
                </g>
              ))
            )}

            {/* Main Real Axis */}
            <line x1="35" y1="184" x2="432" y2="184" stroke="#475569" strokeWidth="2.5" />
            <polygon points="438,184 428,179 428,189" fill="#475569" />
            <polygon points="29,184 39,179 39,189" fill="#475569" />
            {[-10, -8, -6, -4, -2, 0, 2, 4, 6, 8, 10].map((v) => (
              <g key={v}>
                <line x1={mapX(v)} y1="179" x2={mapX(v)} y2="189" stroke="#64748b" strokeWidth="1.5" />
                <text x={mapX(v)} y="205" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-slate-600 dark:fill-slate-300">
                  {v}
                </text>
              </g>
            ))}
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-cyan-700 dark:text-cyan-300 border-b border-slate-100 dark:border-slate-800 pb-2">
            تنظیم بازه A (آبی)
          </div>
          <SliderControl label="کران چپ A" symbol="a_1" value={a1} min={-9} max={8} step={1} accentClass="text-cyan-600" onChange={setA1} />
          <SliderControl label="کران راست A" symbol="a_2" value={a2} min={-8} max={9} step={1} accentClass="text-cyan-600" onChange={setA2} />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setA1Closed((v) => !v)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold border border-cyan-300 dark:border-cyan-700 bg-cyan-50 dark:bg-cyan-950/50 text-cyan-800 dark:text-cyan-200 cursor-pointer"
            >
              ابتدای A: {a1Closed ? 'بسته [ (توپر)' : 'باز ( (توخالی)'}
            </button>
            <button
              type="button"
              onClick={() => setA2Closed((v) => !v)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold border border-cyan-300 dark:border-cyan-700 bg-cyan-50 dark:bg-cyan-950/50 text-cyan-800 dark:text-cyan-200 cursor-pointer"
            >
              انتهای A: {a2Closed ? 'بسته ] (توپر)' : 'باز ) (توخالی)'}
            </button>
          </div>

          <div className="text-sm font-extrabold text-violet-700 dark:text-violet-300 border-b border-slate-100 dark:border-slate-800 pb-2 pt-1">
            تنظیم بازه B (بنفش)
          </div>
          <SliderControl label="کران چپ B" symbol="b_1" value={b1} min={-9} max={8} step={1} accentClass="text-violet-600" onChange={setB1} />
          <SliderControl label="کران راست B" symbol="b_2" value={b2} min={-8} max={9} step={1} accentClass="text-violet-600" onChange={setB2} />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setB1Closed((v) => !v)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold border border-violet-300 dark:border-violet-700 bg-violet-50 dark:bg-violet-950/50 text-violet-800 dark:text-violet-200 cursor-pointer"
            >
              ابتدای B: {b1Closed ? 'بسته [ (توپر)' : 'باز ( (توخالی)'}
            </button>
            <button
              type="button"
              onClick={() => setB2Closed((v) => !v)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold border border-violet-300 dark:border-violet-700 bg-violet-50 dark:bg-violet-950/50 text-violet-800 dark:text-violet-200 cursor-pointer"
            >
              انتهای B: {b2Closed ? 'بسته ] (توپر)' : 'باز ) (توخالی)'}
            </button>
          </div>
        </div>
      }
      metrics={
        <>
          <MetricCard label="طول کل بازه نتیجه" value={String(res.length)} color="emerald" sublabel="مجموع طول قطعات کران‌دار" />
          <MetricCard
            label="نوع مجموعه نتیجه"
            value={res.length > 0 ? 'نامتناهی' : res.segs.length > 0 ? 'متناهی' : 'تهی (متناهی)'}
            color={res.length > 0 ? 'cyan' : 'amber'}
            sublabel={`تعداد اعداد صحیح عضو: ${intCount}`}
          />
        </>
      }
      formula={
        <LiveFormulaCard
          formulaTex={`A = ${aTex}, \\qquad B = ${bTex}`}
          substitutedTex={`${res.texOp} = ${resTex}`}
          symbols={[
            { symbol: '[a, b]', meaning: 'بازه بسته (شامل هر دو نقطه انتهایی)' },
            { symbol: '(a, b)', meaning: 'بازه باز (بدون نقاط انتهایی)' },
            { symbol: 'L = b - a', meaning: 'طول بازه روی محور اعداد حقیقی' },
            { symbol: '\\emptyset', meaning: 'مجموعه تهی (دارای صفر عضو و متناهی)' },
          ]}
          insight="هر بازه غیرتک‌عضوی مانند $(a, b)$ حتی اگر طولش خیلی کوچک باشد، **نامتناهی** است؛ اما تعداد اعداد صحیح درون آن همیشه **متناهی** است!"
        />
      }
    />
  );
};

/* =========================================================
   LAB 1-2: Interactive Venn Diagram & De Morgan Live Highlighter
   ========================================================= */
export const Lab1_2: React.FC = () => {
  const [onlyA, setOnlyA] = useState(25);
  const [both, setBoth] = useState(15);
  const [onlyB, setOnlyB] = useState(20);
  const [outside, setOutside] = useState(40);
  const [expr, setExpr] = useState<'union' | 'inter' | 'compA' | 'demorgan1' | 'demorgan2' | 'diff'>('demorgan1');

  const nU = onlyA + both + onlyB + outside;
  const nA = onlyA + both;
  const nB = onlyB + both;
  const nUnion = onlyA + both + onlyB;

  const activeRegions: Record<typeof expr, { oA: boolean; b: boolean; oB: boolean; out: boolean; label: string; tex: string; count: number }> = {
    union: { oA: true, b: true, oB: true, out: false, label: 'اجتماع A ∪ B', tex: 'n(A \\cup B) = n(A) + n(B) - n(A \\cap B)', count: nUnion },
    inter: { oA: false, b: true, oB: false, out: false, label: 'اشتراک A ∩ B', tex: 'n(A \\cap B)', count: both },
    compA: { oA: false, b: false, oB: true, out: true, label: "متمم A'", tex: "n(A') = n(U) - n(A)", count: onlyB + outside },
    diff: { oA: true, b: false, oB: false, out: false, label: "تفاضل A − B = A ∩ B'", tex: "n(A - B) = n(A \\cap B') = n(A) - n(A \\cap B)", count: onlyA },
    demorgan1: { oA: false, b: false, oB: false, out: true, label: "دمورگان ۱: (A ∪ B)' = A' ∩ B'", tex: "n((A \\cup B)') = n(A' \\cap B') = n(U) - n(A \\cup B)", count: outside },
    demorgan2: { oA: true, b: false, oB: true, out: true, label: "دمورگان ۲: (A ∩ B)' = A' ∪ B'", tex: "n((A \\cap B)') = n(A' \\cup B') = n(U) - n(A \\cap B)", count: nU - both },
  };

  const cur = activeRegions[expr];

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={expr}
              onChange={setExpr}
              options={[
                { value: 'demorgan1', label: "(A∪B)' = A'∩B'" },
                { value: 'demorgan2', label: "(A∩B)' = A'∪B'" },
                { value: 'union', label: 'A ∪ B' },
                { value: 'inter', label: 'A ∩ B' },
                { value: 'diff', label: 'A − B' },
                { value: 'compA', label: "A'" },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 245" className="w-full h-auto max-h-[260px]">
            <defs>
              <clipPath id="clipCircleA">
                <circle cx="180" cy="128" r="76" />
              </clipPath>
              <clipPath id="clipCircleB">
                <circle cx="280" cy="128" r="76" />
              </clipPath>
            </defs>

            {/* Universal set U */}
            <rect
              x="25"
              y="22"
              width="410"
              height="205"
              rx="18"
              fill={cur.out ? 'rgba(16, 185, 129, 0.25)' : 'rgba(148, 163, 184, 0.08)'}
              stroke="#475569"
              strokeWidth="2.5"
            />
            <text x="415" y="44" textAnchor="end" fontSize="14" fontWeight="900" className="fill-slate-700 dark:fill-slate-200">
              U (مرجع: {nU})
            </text>

            {/* Paint circles cleanly by exact region */}
            {/* Circle A base */}
            <circle cx="180" cy="128" r="76" fill={cur.oA ? 'rgba(16, 185, 129, 0.38)' : '#ffffff'} className={!cur.oA ? 'dark:fill-slate-900' : ''} />
            {/* Circle B base */}
            <circle cx="280" cy="128" r="76" fill={cur.oB ? 'rgba(16, 185, 129, 0.38)' : '#ffffff'} className={!cur.oB ? 'dark:fill-slate-900' : ''} />
            {/* Intersection lens */}
            <circle
              cx="280"
              cy="128"
              r="76"
              clipPath="url(#clipCircleA)"
              fill={cur.b ? 'rgba(16, 185, 129, 0.55)' : '#ffffff'}
              className={!cur.b ? 'dark:fill-slate-900' : ''}
            />

            {/* Outlines */}
            <circle cx="180" cy="128" r="76" fill="none" stroke="#0284c7" strokeWidth="3" />
            <circle cx="280" cy="128" r="76" fill="none" stroke="#7c3aed" strokeWidth="3" />

            {/* Region labels & counts */}
            <text x="135" y="72" textAnchor="middle" fontSize="13" fontWeight="900" fill="#0284c7">A ({nA})</text>
            <text x="325" y="72" textAnchor="middle" fontSize="13" fontWeight="900" fill="#7c3aed">B ({nB})</text>

            <text x="145" y="133" textAnchor="middle" fontSize="18" fontWeight="900" className="fill-slate-800 dark:fill-white">{onlyA}</text>
            <text x="145" y="150" textAnchor="middle" fontSize="10" className="fill-slate-500 dark:fill-slate-400">فقط A</text>

            <text x="230" y="133" textAnchor="middle" fontSize="18" fontWeight="900" className="fill-slate-800 dark:fill-white">{both}</text>
            <text x="230" y="150" textAnchor="middle" fontSize="10" className="fill-slate-500 dark:fill-slate-400">A ∩ B</text>

            <text x="315" y="133" textAnchor="middle" fontSize="18" fontWeight="900" className="fill-slate-800 dark:fill-white">{onlyB}</text>
            <text x="315" y="150" textAnchor="middle" fontSize="10" className="fill-slate-500 dark:fill-slate-400">فقط B</text>

            <text x="65" y="205" textAnchor="middle" fontSize="16" fontWeight="900" className="fill-slate-800 dark:fill-white">{outside}</text>
            <text x="65" y="219" textAnchor="middle" fontSize="9.5" className="fill-slate-500 dark:fill-slate-400">هیچ‌کدام</text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
            تعداد اعضای چهار ناحیه مجزای نمودار ون
          </div>
          <SliderControl label="فقط در A" symbol="n(A - B)" value={onlyA} min={0} max={60} step={1} accentClass="text-cyan-600" onChange={setOnlyA} />
          <SliderControl label="اشتراک هر دو" symbol="n(A \cap B)" value={both} min={0} max={50} step={1} accentClass="text-emerald-600" onChange={setBoth} />
          <SliderControl label="فقط در B" symbol="n(B - A)" value={onlyB} min={0} max={60} step={1} accentClass="text-violet-600" onChange={setOnlyB} />
          <SliderControl label="خارج از هر دو" symbol="n((A\cup B)')" value={outside} min={0} max={80} step={1} accentClass="text-amber-600" onChange={setOutside} />
        </div>
      }
      metrics={
        <>
          <MetricCard label="تعداد اعضای ناحیه رنگی" value={String(cur.count)} color="emerald" sublabel={cur.label} />
          <MetricCard label="تعداد کل مرجع n(U)" value={String(nU)} color="cyan" sublabel={`n(A∪B) = ${nUnion}`} />
        </>
      }
      formula={
        <LiveFormulaCard
          formulaTex={cur.tex}
          substitutedTex={
            expr === 'union'
              ? `n(A \\cup B) = ${nA} + ${nB} - ${both} = ${nUnion}`
              : expr === 'demorgan1'
              ? `n(A' \\cap B') = ${nU} - ${nUnion} = ${outside}`
              : expr === 'demorgan2'
              ? `n(A' \\cup B') = ${nU} - ${both} = ${nU - both}`
              : `\\text{نتیجه} = ${cur.count}`
          }
          symbols={[
            { symbol: 'U', meaning: 'مجموعه مرجع شامل هر ۴ ناحیه مجزا' },
            { symbol: "A'", meaning: 'متمم $A$ (اعضای $U$ که در $A$ نیستند)' },
            { symbol: 'n(A \\cup B)', meaning: 'تعداد اعضای اجتماع ($n(A)+n(B)-n(A\\cap B)$)' },
            { symbol: "A' \\cap B'", meaning: 'برابر $(A \\cup B)\'$ طبق قانون اول دمورگان' },
          ]}
          insight="ناحیه سبزرنگ در نمودار ون نشان می‌دهد که در قانون دمورگان، «نبودن در اجتماع» دقیقاً معادل «نبودن در $A$ و نبودن در $B$» است."
        />
      }
    />
  );
};

/* =========================================================
   LAB 1-3: Sequence Dot-Pattern & General-Term Plotter
   ========================================================= */
export const Lab1_3: React.FC = () => {
  const [kind, setKind] = useState<'linear' | 'triangular' | 'square' | 'quad'>('triangular');
  const [aCoef, setACoef] = useState(3);
  const [bCoef, setBCoef] = useState(2);
  const [nVal, setNVal] = useState(5);

  const term = (n: number): number => {
    if (kind === 'linear') return aCoef * n + bCoef;
    if (kind === 'triangular') return (n * (n + 1)) / 2;
    if (kind === 'square') return n * n;
    return n * n + aCoef * n + bCoef;
  };

  const terms = [1, 2, 3, 4, 5, 6].map((i) => ({ n: i, val: term(i) }));
  const diffs1 = terms.slice(1).map((t, i) => t.val - terms[i].val);
  const diffs2 = diffs1.slice(1).map((d, i) => d - diffs1[i]);
  const maxVal = Math.max(...terms.map((t) => Math.abs(t.val)), 10);

  const formulaTex =
    kind === 'linear'
      ? 'a_n = a n + b'
      : kind === 'triangular'
      ? 't_n = \\frac{n(n+1)}{2}'
      : kind === 'square'
      ? 'a_n = n^2'
      : 'a_n = n^2 + a n + b';

  const curVal = term(nVal);
  const subTex =
    kind === 'linear'
      ? `a_{${nVal}} = (${aCoef})(${nVal}) + (${bCoef}) = ${curVal}`
      : kind === 'triangular'
      ? `t_{${nVal}} = \\frac{${nVal}(${nVal}+1)}{2} = ${curVal}`
      : kind === 'square'
      ? `a_{${nVal}} = ${nVal}^2 = ${curVal}`
      : `a_{${nVal}} = ${nVal}^2 + (${aCoef})(${nVal}) + (${bCoef}) = ${curVal}`;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={kind}
              onChange={setKind}
              options={[
                { value: 'triangular', label: 'اعداد مثلثی' },
                { value: 'square', label: 'اعداد مربعی' },
                { value: 'linear', label: 'الگوی خطی' },
                { value: 'quad', label: 'درجه دوم' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
            {/* Left panel: Geometric Dot Pattern (for triangular/square) or Bars */}
            {kind === 'triangular' || kind === 'square' ? (
              <g>
                <text x="105" y="22" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                  شکل هندسی مرحله n = {nVal} ({curVal} نقطه)
                </text>
                {Array.from({ length: Math.min(nVal, 7) }, (_, row) => {
                  const countInRow = kind === 'triangular' ? row + 1 : Math.min(nVal, 7);
                  const spacing = Math.min(22, 145 / Math.max(nVal, 1));
                  const startX = 105 - ((countInRow - 1) * spacing) / 2;
                  const y = 44 + row * spacing;
                  return Array.from({ length: countInRow }, (__, col) => (
                    <circle
                      key={`${row}-${col}`}
                      cx={startX + col * spacing}
                      cy={y}
                      r={Math.min(7, spacing * 0.34)}
                      fill={row === Math.min(nVal, 7) - 1 ? '#f59e0b' : '#0284c7'}
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                  ));
                })}
              </g>
            ) : (
              <g>
                <text x="105" y="22" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
                  جدول تفاضل‌های متوالی
                </text>
                <rect x="18" y="36" width="175" height="162" rx="12" fill="rgba(148,163,184,0.1)" stroke="#cbd5e1" />
                <text x="34" y="64" fontSize="11" fontWeight="800" fill="#0284c7">a_n:</text>
                <text x="64" y="64" fontSize="11" fontWeight="700" className="fill-slate-700 dark:fill-slate-200">
                  {terms.slice(0, 5).map((t) => t.val).join(', ')}
                </text>
                <text x="34" y="106" fontSize="11" fontWeight="800" fill="#7c3aed">Δ¹:</text>
                <text x="64" y="106" fontSize="11" fontWeight="700" className="fill-slate-700 dark:fill-slate-200">
                  {diffs1.slice(0, 4).join(', ')}
                </text>
                <text x="34" y="148" fontSize="11" fontWeight="800" fill="#059669">Δ²:</text>
                <text x="64" y="148" fontSize="11" fontWeight="700" className="fill-slate-700 dark:fill-slate-200">
                  {diffs2.slice(0, 3).join(', ')}
                </text>
                <text x="105" y="182" textAnchor="middle" fontSize="10" fontWeight="800" fill="#059669">
                  {kind === 'linear' ? 'تفاضل اول ثابت است (خطی)' : 'تفاضل دوم ثابت = 2 (درجه دوم)'}
                </text>
              </g>
            )}

            {/* Right panel: Discrete scatter/stem plot of (n, a_n) */}
            <line x1="225" y1="190" x2="442" y2="190" stroke="#64748b" strokeWidth="2" />
            <line x1="225" y1="196" x2="225" y2="28" stroke="#64748b" strokeWidth="2" />
            <text x="444" y="194" fontSize="11" fontWeight="900" className="fill-slate-600 dark:fill-slate-300">n</text>
            <text x="225" y="20" textAnchor="middle" fontSize="11" fontWeight="900" className="fill-slate-600 dark:fill-slate-300">a_n</text>

            {terms.map((pt) => {
              const px = 248 + (pt.n - 1) * 35;
              const py = 186 - (Math.max(0, pt.val) / maxVal) * 140;
              const isSelected = pt.n === nVal;
              return (
                <g key={pt.n}>
                  <line x1={px} y1="190" x2={px} y2={py} stroke={isSelected ? '#f59e0b' : '#0284c7'} strokeWidth={isSelected ? 3.5 : 2} strokeDasharray="3 2" />
                  <circle cx={px} cy={py} r={isSelected ? 7 : 5} fill={isSelected ? '#f59e0b' : '#0284c7'} stroke="#fff" strokeWidth="1.5" />
                  <text x={px} y={py - 9} textAnchor="middle" fontSize="10" fontWeight="800" fill={isSelected ? '#d97706' : '#0369a1'}>
                    {pt.val}
                  </text>
                  <text x={px} y="207" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-slate-500">
                    {pt.n}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
            پارامترهای الگو و شماره جمله
          </div>
          <SliderControl label="شماره جمله مورد بررسی" symbol="n" value={nVal} min={1} max={6} step={1} accentClass="text-amber-600" onChange={setNVal} />
          {(kind === 'linear' || kind === 'quad') && (
            <>
              <SliderControl label="ضریب n" symbol="a" value={aCoef} min={1} max={6} step={1} accentClass="text-cyan-600" onChange={setACoef} />
              <SliderControl label="عدد ثابت" symbol="b" value={bCoef} min={-4} max={8} step={1} accentClass="text-violet-600" onChange={setBCoef} />
            </>
          )}
        </div>
      }
      metrics={
        <>
          <MetricCard label={`مقدار جمله ${nVal}ام`} value={String(curVal)} color="amber" sublabel={`نقطه گسسته (${nVal}, ${curVal})`} />
          <MetricCard
            label="تفاضل مرتبه دوم Δ²"
            value={String(diffs2[0])}
            color="emerald"
            sublabel={diffs2[0] === 0 ? 'الگوی خطی (شیب ثابت)' : 'الگوی درجه دوم (Δ² ثابت)'}
          />
        </>
      }
      formula={
        <LiveFormulaCard
          formulaTex={formulaTex}
          substitutedTex={subTex}
          symbols={[
            { symbol: 'n', meaning: 'شماره جمله (حتماً عدد طبیعی $1, 2, 3, \\dots$)' },
            { symbol: 'a_n', meaning: 'جمله عمومی الگو در مرحله $n$' },
            { symbol: '\\Delta^1', meaning: 'اختلاف هر دو جمله متوالی ($a_{n+1} - a_n$)' },
            { symbol: '\\Delta^2', meaning: 'تفاضل مرتبه دوم (در الگوی درجه دوم همواره ثابت است)' },
          ]}
          insight="به نقاط جداجدا در نمودار سمت راست دقت کنید: دامنه هر دنباله مجموعه اعداد طبیعی $\mathbb{N}$ است، پس نمودار دنباله هرگز خط پیوسته نیست!"
        />
      }
    />
  );
};

/* =========================================================
   LAB 1-4: Arithmetic & Geometric Sequence Stem Graph & Sum Explorer
   ========================================================= */
export const Lab1_4: React.FC = () => {
  const [seqType, setSeqType] = useState<'arith' | 'geom'>('arith');
  const [a1, setA1] = useState(3);
  const [d, setD] = useState(4);
  const [r, setR] = useState(2);
  const [n, setN] = useState(6);

  const items = Array.from({ length: n }, (_, i) => {
    const k = i + 1;
    const val = seqType === 'arith' ? a1 + (k - 1) * d : a1 * Math.pow(r, k - 1);
    return { k, val };
  });

  const an = items[items.length - 1].val;
  const sn =
    seqType === 'arith'
      ? (n / 2) * (a1 + an)
      : Math.abs(r - 1) < 1e-9
      ? a1 * n
      : (a1 * (Math.pow(r, n) - 1)) / (r - 1);

  const minV = Math.min(0, ...items.map((x) => x.val));
  const maxV = Math.max(10, ...items.map((x) => x.val));
  const span = Math.max(maxV - minV, 1);
  const zeroY = 185 - ((0 - minV) / span) * 145;
  const mapY = (v: number) => 185 - ((v - minV) / span) * 145;

  const midMean =
    items.length >= 3
      ? seqType === 'arith'
        ? (items[0].val + items[2].val) / 2
        : Math.sqrt(Math.abs(items[0].val * items[2].val)) * Math.sign(items[1].val || 1)
      : items[0].val;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-cyan-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={seqType}
              onChange={setSeqType}
              options={[
                { value: 'arith', label: 'دنباله حسابی (a₁ + (n−1)d)' },
                { value: 'geom', label: 'دنباله هندسی (a₁ · rⁿ⁻¹)' },
              ]}
            />
          </div>

          <svg viewBox="0 0 460 225" className="w-full h-auto max-h-[245px]">
            {/* Zero baseline */}
            <line x1="40" y1={zeroY} x2="438" y2={zeroY} stroke="#64748b" strokeWidth="2" />
            <line x1="45" y1="205" x2="45" y2="20" stroke="#64748b" strokeWidth="2" />
            <text x="442" y={zeroY + 4} fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">n</text>
            <text x="45" y="14" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">a_n</text>

            {/* Connecting guide curve */}
            <polyline
              fill="none"
              stroke={seqType === 'arith' ? '#0284c7' : '#7c3aed'}
              strokeWidth="1.5"
              strokeDasharray="4 4"
              opacity="0.55"
              points={items
                .map((it, idx) => {
                  const px = 75 + (idx / Math.max(n - 1, 1)) * 335;
                  return `${px.toFixed(1)},${mapY(it.val).toFixed(1)}`;
                })
                .join(' ')}
            />

            {items.map((it, idx) => {
              const px = 75 + (idx / Math.max(n - 1, 1)) * 335;
              const py = mapY(it.val);
              const isLast = idx === items.length - 1;
              const col = isLast ? '#f59e0b' : seqType === 'arith' ? '#0284c7' : '#7c3aed';
              return (
                <g key={it.k}>
                  <line x1={px} y1={zeroY} x2={px} y2={py} stroke={col} strokeWidth={isLast ? 4 : 3} />
                  <circle cx={px} cy={py} r={isLast ? 7 : 5.5} fill={col} stroke="#fff" strokeWidth="1.5" />
                  <text
                    x={px}
                    y={it.val >= 0 ? py - 10 : py + 16}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="800"
                    fill={col}
                  >
                    {formatNum(it.val, 1)}
                  </text>
                  <text x={px} y="213" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-slate-500">
                    {it.k}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
            {seqType === 'arith' ? 'پارامترهای دنباله حسابی' : 'پارامترهای دنباله هندسی'}
          </div>
          <SliderControl label="جمله اول" symbol="a_1" value={a1} min={-6} max={10} step={1} accentClass="text-cyan-600" onChange={setA1} />
          {seqType === 'arith' ? (
            <SliderControl label="قدر نسبت حسابی" symbol="d" value={d} min={-6} max={8} step={1} accentClass="text-indigo-600" onChange={setD} />
          ) : (
            <SliderControl label="قدر نسبت هندسی" symbol="r" value={r} min={-2} max={3} step={0.5} accentClass="text-violet-600" onChange={setR} />
          )}
          <SliderControl label="تعداد جملات" symbol="n" value={n} min={3} max={8} step={1} accentClass="text-amber-600" onChange={setN} />
        </div>
      }
      metrics={
        <>
          <MetricCard label={`جمله ${n}ام (a_${n})`} value={formatNum(an, 2)} color="amber" sublabel={`جمله اول: ${a1}`} />
          <MetricCard label={`مجموع ${n} جمله (S_${n})`} value={formatNum(sn, 2)} color="emerald" sublabel="حاصل جمع تمام میله‌ها" />
          <MetricCard
            label={seqType === 'arith' ? 'واسطه حسابی a₁ و a₃' : 'واسطه هندسی a₁ و a₃'}
            value={formatNum(midMean, 2)}
            color="cyan"
            sublabel={`دقیقاً برابر a₂ = ${formatNum(items[1].val, 2)}`}
          />
          <MetricCard
            label="رفتار دنباله"
            value={
              seqType === 'arith'
                ? d > 0 ? 'صعودی' : d < 0 ? 'نزولی' : 'ثابت'
                : r < 0 ? 'متناوب (±)' : r === 1 ? 'ثابت' : Math.abs(r) > 1 ? 'نمایی رشدی' : 'کاهشی'
            }
            color="violet"
            sublabel={seqType === 'arith' ? `d = ${d}` : `r = ${r}`}
          />
        </>
      }
      formula={
        <LiveFormulaCard
          formulaTex={
            seqType === 'arith'
              ? 'a_n = a_1 + (n-1)d, \\qquad S_n = \\frac{n}{2}(a_1 + a_n)'
              : 'a_n = a_1 r^{n-1}, \\qquad S_n = a_1 \\frac{r^n - 1}{r - 1} \\; (r \\neq 1)'
          }
          substitutedTex={
            seqType === 'arith'
              ? `a_{${n}} = ${a1} + (${n - 1})(${d}) = ${formatNum(an, 2)}, \\quad S_{${n}} = \\frac{${n}}{2}(${a1} + ${formatNum(an, 2)}) = ${formatNum(sn, 2)}`
              : `a_{${n}} = ${a1} \\cdot (${r})^{${n - 1}} = ${formatNum(an, 2)}, \\quad S_{${n}} = ${formatNum(sn, 2)}`
          }
          symbols={
            seqType === 'arith'
              ? [
                  { symbol: 'a_1', meaning: 'جمله اول دنباله' },
                  { symbol: 'd', meaning: 'قدر نسبت حسابی (تفاضل ثابت متوالی)' },
                  { symbol: 'a_n', meaning: 'جمله $n$ام دنباله' },
                  { symbol: 'S_n', meaning: 'مجموع $n$ جمله اول دنباله' },
                ]
              : [
                  { symbol: 'a_1', meaning: 'جمله اول دنباله هندسی' },
                  { symbol: 'r', meaning: 'قدر نسبت هندسی (نسبت ثابت متوالی)' },
                  { symbol: 'a_n', meaning: 'جمله $n$ام دنباله هندسی' },
                  { symbol: 'S_n', meaning: 'مجموع $n$ جمله اول دنباله هندسی' },
                ]
          }
          insight={
            seqType === 'arith'
              ? 'نقاط یک دنباله حسابی روی یک خط راست با شیب $d$ قرار می‌گیرند. اگر $d = 0$ شود، دنباله ثابت (هم حسابی و هم هندسی) است!'
              : 'در دنباله هندسی با قدر نسبت منفی ($r < 0$) علامت جملات یکی در میان مثبت و منفی می‌شود؛ و برای $r > 1$ رشد نمایی سریع رخ می‌دهد!'
          }
        />
      }
    />
  );
};
