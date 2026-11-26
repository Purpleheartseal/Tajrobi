import React, { useState } from 'react';
import {
  LabShell,
  SliderControl,
  MetricCard,
  LiveFormulaCard,
  SegmentedButtons,
} from '../components/LabUI';

/* =========================================================
   LAB 2-4: Greenhouse Effect, Carbon Footprint & Ozone Layer
   ========================================================= */
export const Lab2_4: React.FC = () => {
  const [mode, setMode] = useState<'greenhouse' | 'ozone'>('greenhouse');
  const [co2Ppm, setCo2Ppm] = useState(410); // 0 = no atmosphere (-18C), 280 = preindustrial (+14C), 410 = now (+15.2C), 600 = warming (+18C)
  const [ozoneLayer, setOzoneLayer] = useState<'strat' | 'trop'>('strat');
  const [ozoneThickness, setOzoneThickness] = useState(85); // % of healthy ozone shield

  // Earth average temperature model calibrated to book (-18°C at 0 ppm, ~14°C at 280 ppm, ~15.5°C at 420 ppm, ~18°C at 600 ppm)
  const earthTempC =
    co2Ppm === 0 ? -18.0 : Number((-18 + 32 * Math.pow(co2Ppm / 280, 0.14)).toFixed(1));
  const irTrappedPct = co2Ppm === 0 ? 0 : Math.min(96, Math.round(62 + (co2Ppm / 600) * 30));

  const uvBlockedPct = ozoneLayer === 'strat' ? Math.round(ozoneThickness * 0.98) : 0;

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex justify-center">
            <SegmentedButtons
              value={mode}
              onChange={setMode}
              options={[
                { value: 'greenhouse', label: 'اثر گلخانه‌ای و تابش فروسرخ' },
                { value: 'ozone', label: 'لایه اوزون (استراتوسفر vs تروپوسفر)' },
              ]}
            />
          </div>

          {mode === 'greenhouse' ? (
            <svg viewBox="0 0 460 230" className="w-full h-auto max-h-[250px]">
              {/* Space background */}
              <rect x="10" y="10" width="440" height="210" rx="16" fill="#0f172a" />

              {/* Sun */}
              <circle cx="56" cy="52" r="24" fill="#fde047" />
              <text x="56" y="56" textAnchor="middle" fontSize="11" fontWeight="900" fill="#713f12">
                خورشید
              </text>

              {/* Atmosphere greenhouse blanket */}
              <path
                d="M 10 135 Q 230 92 450 135 L 450 185 Q 230 142 10 185 Z"
                fill="#38bdf8"
                opacity={co2Ppm === 0 ? 0.04 : 0.12 + (co2Ppm / 600) * 0.34}
              />
              {co2Ppm > 0 && (
                <text x="368" y="128" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#7dd3fc">
                  گازهای گلخانه‌ای ({co2Ppm} ppm)
                </text>
              )}

              {/* Earth surface */}
              <path
                d="M 10 185 Q 230 148 450 185 L 450 220 L 10 220 Z"
                fill={earthTempC < 0 ? '#bae6fd' : earthTempC > 16.5 ? '#d97706' : '#16a34a'}
              />
              <text x="230" y="205" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0f172a">
                میانگین دمای سطح زمین: {earthTempC > 0 ? `+${earthTempC}` : earthTempC} °C
              </text>

              {/* Incoming Solar Rays (short wavelength, high energy) */}
              <line x1="82" y1="64" x2="175" y2="165" stroke="#fde047" strokeWidth="3" />
              <polygon points="180,170 168,165 176,158" fill="#fde047" />
              <text x="150" y="96" fontSize="10" fontWeight="800" fill="#fde047">
                تابش خورشیدی (پرانرژی)
              </text>

              {/* Outgoing IR rays (long wavelength, low energy) */}
              <path
                d="M 215 166 Q 222 152 229 160 T 245 144 T 262 128"
                fill="none"
                stroke="#f97316"
                strokeWidth="3"
              />
              {/* Escaped IR */}
              <line
                x1="262"
                y1="128"
                x2="305"
                y2="52"
                stroke="#f97316"
                strokeWidth="2.5"
                strokeDasharray="4 3"
                opacity={1 - irTrappedPct / 120}
              />
              <text x="320" y="48" fontSize="10" fontWeight="700" fill="#fdba74">
                خروج بخشی از فروسرخ
              </text>

              {/* Reflected IR back to Earth when CO2 > 0 */}
              {co2Ppm > 0 && (
                <g>
                  <line
                    x1="262"
                    y1="128"
                    x2="312"
                    y2="168"
                    stroke="#ef4444"
                    strokeWidth={1.5 + (irTrappedPct / 100) * 3}
                  />
                  <polygon points="317,172 305,169 312,161" fill="#ef4444" />
                  <text x="336" y="156" fontSize="10" fontWeight="800" fill="#fca5a5">
                    بازتاب فروسرخ ({irTrappedPct}%)
                  </text>
                </g>
              )}
            </svg>
          ) : (
            <svg viewBox="0 0 460 230" className="w-full h-auto max-h-[250px]">
              <rect x="10" y="10" width="440" height="210" rx="16" fill={ozoneLayer === 'strat' ? '#0f172a' : '#451a03'} />

              {ozoneLayer === 'strat' ? (
                <>
                  {/* Stratosphere ozone shield */}
                  <rect
                    x="10"
                    y="88"
                    width="440"
                    height="56"
                    fill="#06b6d4"
                    opacity={0.12 + (ozoneThickness / 100) * 0.38}
                  />
                  <text x="230" y="112" textAnchor="middle" fontSize="12" fontWeight="900" fill="#67e8f9">
                    لایه اوزون استراتوسفری (سپر محافظ: 3O₂ ⇌ 2O₃)
                  </text>
                  <text x="230" y="130" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#bae6fd">
                    جذب {uvBlockedPct}% پرتوهای پرانرژی فرابنفش (UV) ← گسیل فروسرخ (IR)
                  </text>

                  {/* Incoming UV */}
                  {[110, 230, 350].map((x) => (
                    <g key={x}>
                      <line x1={x} y1="22" x2={x} y2="85" stroke="#c084fc" strokeWidth="3.5" />
                      <polygon points={`${x},90 ${x - 5},80 ${x + 5},80`} fill="#c084fc" />
                      <text x={x + 8} y="55" fontSize="10" fontWeight="900" fill="#e9d5ff">
                        UV
                      </text>
                      {/* Transmitted safe IR or leaked UV */}
                      <line
                        x1={x}
                        y1="145"
                        x2={x}
                        y2="195"
                        stroke={ozoneThickness > 40 ? '#fb923c' : '#c084fc'}
                        strokeWidth={ozoneThickness > 40 ? 2.5 : 3.5}
                        strokeDasharray="4 3"
                      />
                      <text x={x + 8} y="176" fontSize="10" fontWeight="800" fill={ozoneThickness > 40 ? '#fdba74' : '#f0abfc'}>
                        {ozoneThickness > 40 ? 'IR ایمن' : 'نشت UV!'}
                      </text>
                    </g>
                  ))}
                  <rect x="10" y="198" width="440" height="22" rx="4" fill="#15803d" />
                  <text x="230" y="213" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#fff">
                    سطح زمین (حفاظت‌شده در برابر تابش فرابنفش)
                  </text>
                </>
              ) : (
                <>
                  {/* Polluted city smog */}
                  <rect x="10" y="10" width="440" height="210" rx="16" fill="#78350f" opacity="0.55" />
                  <circle cx="395" cy="48" r="22" fill="#fde047" />
                  <text x="225" y="42" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fef08a">
                    هوای آلوده کلان‌شهرها (لایه تروپوسفر)
                  </text>
                  <text x="225" y="68" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#fed7aa">
                    NO₂ (گاز قهوه‌ای) + O₂ + نور خورشید → NO + O₃ (اوزون سمّی!)
                  </text>
                  {/* City silhouette */}
                  <rect x="45" y="135" width="45" height="75" fill="#1e293b" />
                  <rect x="105" y="112" width="55" height="98" fill="#0f172a" />
                  <rect x="175" y="145" width="42" height="65" fill="#1e293b" />
                  <rect x="235" y="122" width="60" height="88" fill="#0f172a" />
                  <rect x="315" y="140" width="50" height="70" fill="#1e293b" />
                  <text x="230" y="100" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#fca5a5">
                    آلاینده زیان‌بار: سوزش چشم و آسیب به ریه‌ها!
                  </text>
                </>
              )}
            </svg>
          )}
        </div>
      }
      controls={
        mode === 'greenhouse' ? (
          <div className="space-y-4">
            <SliderControl
              label="غلظت کربن دی‌اکسید هواکره"
              symbol="\text{CO}_2"
              value={co2Ppm}
              min={0}
              max={600}
              step={10}
              unit="ppm"
              accentClass="text-emerald-600"
              onChange={setCo2Ppm}
            />
            <div className="flex flex-wrap gap-1.5">
              {[
                { v: 0, label: 'بدون هواکره (-18°C)' },
                { v: 280, label: 'طبیعی (280 ppm)' },
                { v: 420, label: 'امروزی (420 ppm)' },
                { v: 600, label: 'گرمایش شدید (600)' },
              ].map((p) => (
                <button
                  key={p.v}
                  type="button"
                  onClick={() => setCo2Ppm(p.v)}
                  className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 hover:bg-emerald-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <SegmentedButtons
              value={ozoneLayer}
              onChange={setOzoneLayer}
              options={[
                { value: 'strat', label: 'استراتوسفر (مفید و محافظ)' },
                { value: 'trop', label: 'تروپوسفر (آلاینده سمّی)' },
              ]}
            />
            {ozoneLayer === 'strat' && (
              <SliderControl
                label="تراکم لایه اوزون استراتوسفری"
                symbol="\text{O}_3"
                value={ozoneThickness}
                min={10}
                max={100}
                step={5}
                unit="%"
                accentClass="text-cyan-600"
                onChange={setOzoneThickness}
              />
            )}
          </div>
        )
      }
      formula={
        mode === 'greenhouse' ? (
          <LiveFormulaCard
            title="واکنش‌های کلیدی کاهش ردپای کربن در شیمی سبز"
            formulaTex="\text{CO}_2(g) + \text{CaO}(s) \longrightarrow \text{CaCO}_3(s), \qquad \text{CO}_2(g) + \text{MgO}(s) \longrightarrow \text{MgCO}_3(s)"
            substitutedTex={`\\text{غلظت فعلی } \\text{CO}_2 = ${co2Ppm}\\;\\text{ppm} \\;\\Longrightarrow\\; \\bar{\\theta}_{\\text{زمین}} \\approx ${earthTempC}^\\circ\\text{C}`}
            symbols={[
              { symbol: '\\text{CO}_2, \\text{H}_2\\text{O}, \\text{CH}_4', meaning: 'گازهای گلخانه‌ای بازتاب‌کننده پرتو فروسرخ', unit: 'گاز' },
              { symbol: '\\text{IR}', meaning: 'پرتوهای فروسرخ (طول موج بلندتر، انرژی کمتر)', unit: 'تابش' },
            ]}
            insight="وجود اثر گلخانه‌ای در حد طبیعی برای حیات ضروری است (بدون هواکره میانگین دمای زمین $-18^\circ\text{C}$ بود)، اما افزایش بیش‌ازحد $\text{CO}_2$ موجب گرمایش جهانی می‌شود."
          />
        ) : (
          <LiveFormulaCard
            title={ozoneLayer === 'strat' ? 'واکنش برگشت‌پذیر لایه اوزون (استراتوسفر)' : 'تولید اوزون تروپوسفری (آلاینده)'}
            formulaTex={
              ozoneLayer === 'strat'
                ? '3\\text{O}_2(g) \\rightleftharpoons 2\\text{O}_3(g) \\qquad (\\text{جذب UV} \\longrightarrow \\text{گسیل IR})'
                : '\\text{NO}_2(g) + \\text{O}_2(g) \\xrightarrow{\\text{نور خورشید}} \\text{NO}(g) + \\text{O}_3(g)'
            }
            symbols={[
              { symbol: '\\text{O}_2', meaning: 'دگرشکل اکسیژن ($T_b = -183^\\circ\\text{C}$, $M=32$)', unit: 'گاز' },
              { symbol: '\\text{O}_3', meaning: 'دگرشکل اوزون ($T_b = -112^\\circ\\text{C}$, $M=48$، واکنش‌پذیرتر)', unit: 'گاز' },
              { symbol: '\\text{NO}_2', meaning: 'گاز قهوه‌ای‌رنگ حاصل از موتور خودروها در دمای بالا', unit: 'آلاینده' },
            ]}
            insight="اوزون در استراتوسفر سپر محافظ زمین در برابر تابش فرابنفش است، ولی همان مولکول در تروپوسفر به دلیل واکنش‌پذیری زیاد یک آلاینده سمّی و خطرناک محسوب می‌شود!"
          />
        )
      }
      metrics={
        mode === 'greenhouse' ? (
          <>
            <MetricCard label="دمای میانگین زمین" value={`${earthTempC > 0 ? `+${earthTempC}` : earthTempC}`} unit="°C" color={earthTempC > 16.5 ? 'rose' : earthTempC < 0 ? 'cyan' : 'emerald'} />
            <MetricCard label="فروسرخ به دام افتاده" value={`${irTrappedPct}`} unit="%" color="amber" />
            <MetricCard label="بدون هواکره" value="-18" unit="°C" sublabel="مقدار رسمی کتاب" color="indigo" />
            <MetricCard label="جذب هر درخت تنومند" value="50" unit="kg/yr" sublabel="مصرف سالانه $\text{CO}_2$" color="emerald" />
          </>
        ) : (
          <>
            <MetricCard label="نقش اوزون در این لایه" value={ozoneLayer === 'strat' ? 'محافظتی' : 'آلاینده سمّی'} color={ozoneLayer === 'strat' ? 'emerald' : 'rose'} />
            <MetricCard label="جرم مولی $\text{O}_3$ / $\text{O}_2$" value="48 / 32" unit="g/mol" color="indigo" />
            <MetricCard label="نقطه جوش $\text{O}_3$ / $\text{O}_2$" value="-112 / -183" unit="°C" color="cyan" />
            <MetricCard label="جذب UV در استراتوسفر" value={ozoneLayer === 'strat' ? `${uvBlockedPct}%` : 'نامربوط'} color="violet" />
          </>
        )
      }
    />
  );
};

/* =========================================================
   LAB 2-5: Gas Cylinder Lab (Boyle, Charles, Avogadro & STP)
   ========================================================= */
const GAS_LIST = [
  { id: 'He', name: 'هلیم', tex: '\\text{He}', M: 4, color: '#f43f5e' },
  { id: 'CH4', name: 'متان', tex: '\\text{CH}_4', M: 16, color: '#10b981' },
  { id: 'N2', name: 'نیتروژن', tex: '\\text{N}_2', M: 28, color: '#3b82f6' },
  { id: 'O2', name: 'اکسیژن', tex: '\\text{O}_2', M: 32, color: '#06b6d4' },
  { id: 'CO2', name: 'کربن دی‌اکسید', tex: '\\text{CO}_2', M: 44, color: '#8b5cf6' },
  { id: 'SO2', name: 'گوگرد دی‌اکسید', tex: '\\text{SO}_2', M: 64, color: '#f59e0b' },
];

export const Lab2_5: React.FC = () => {
  const [gasId, setGasId] = useState('O2');
  const [moles, setMoles] = useState(1.0);
  const [tempC, setTempC] = useState(0);
  const [pressure, setPressure] = useState(1.0);

  const gas = GAS_LIST.find((g) => g.id === gasId) || GAS_LIST[3];
  const tempK = tempC + 273;
  const volL = (moles * 22.4 * (tempK / 273)) / pressure;
  const massG = moles * gas.M;
  const density = massG / volL;
  const isSTP = tempC === 0 && Math.abs(pressure - 1.0) < 0.01;

  // Piston height mapped to volume (max visual ~80L)
  const fillFrac = Math.max(0.12, Math.min(0.92, volL / 60));
  const pistonY = 190 - fillFrac * 140;
  const dotCount = Math.min(24, Math.max(4, Math.round(moles * 10)));

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex flex-wrap gap-1">
              {GAS_LIST.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGasId(g.id)}
                  className={`px-2 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                    gasId === g.id
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {g.id}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setTempC(0);
                setPressure(1.0);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer border ${
                isSTP
                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-400'
                  : 'bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-200 border-amber-300'
              }`}
            >
              {isSTP ? 'شرایط STP فعال ✓' : 'تنظیم روی شرایط STP'}
            </button>
          </div>

          <svg viewBox="0 0 450 225" className="w-full h-auto max-h-[245px]">
            {/* Cylinder walls */}
            <rect x="145" y="34" width="160" height="160" fill="none" stroke="#475569" strokeWidth="3.5" rx="6" />
            {/* Gas region */}
            <rect
              x="148"
              y={pistonY}
              width="154"
              height={192 - pistonY}
              fill={gas.color}
              opacity="0.18"
            />
            {/* Gas molecules inside */}
            {Array.from({ length: dotCount }, (_, i) => {
              const px = 160 + ((i * 37) % 130);
              const py = pistonY + 12 + ((i * 29) % Math.max(14, 174 - pistonY));
              return <circle key={i} cx={px} cy={py} r="4.5" fill={gas.color} />;
            })}

            {/* Movable piston */}
            <rect x="147" y={pistonY - 12} width="156" height="12" rx="3" fill="#64748b" />
            <rect x="218" y="14" width="14" height={Math.max(10, pistonY - 24)} fill="#94a3b8" />

            {/* Pressure arrows pushing down */}
            <text x="72" y="88" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0284c7">
              P = {pressure.toFixed(1)} atm
            </text>
            <text x="72" y="116" textAnchor="middle" fontSize="12" fontWeight="900" fill="#ef4444">
              T = {tempK} K
            </text>
            <text x="72" y="136" textAnchor="middle" fontSize="10.5" fontWeight="700" className="fill-slate-500 dark:fill-slate-400">
              ({tempC}°C)
            </text>

            {/* Right readout */}
            <rect x="322" y="72" width="114" height="74" rx="12" className="fill-white dark:fill-slate-800" stroke="#10b981" strokeWidth="1.8" />
            <text x="379" y="96" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-500 dark:fill-slate-400">
              حجم گاز (V)
            </text>
            <text x="379" y="125" textAnchor="middle" fontSize="20" fontWeight="900" fill="#059669">
              {volL.toFixed(1)} L
            </text>

            <text x="225" y="214" textAnchor="middle" fontSize="11" fontWeight="800" className="fill-slate-600 dark:fill-slate-300">
              گاز {gas.name} ({gas.id}) — جرم: {massG.toFixed(1)} g | چگالی: {density.toFixed(2)} g/L
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <SliderControl
            label="مقدار گاز (قانون آووگادرو)"
            symbol="n"
            value={moles}
            min={0.25}
            max={2.5}
            step={0.25}
            unit="mol"
            accentClass="text-emerald-600"
            onChange={setMoles}
          />
          <SliderControl
            label="دما (قانون شارل)"
            symbol="\theta"
            value={tempC}
            min={-100}
            max={273}
            step={1}
            unit="°C"
            accentClass="text-rose-500"
            onChange={setTempC}
          />
          <SliderControl
            label="فشار (قانون بویل)"
            symbol="P"
            value={pressure}
            min={0.5}
            max={4.0}
            step={0.5}
            unit="atm"
            accentClass="text-cyan-600"
            onChange={setPressure}
          />
        </div>
      }
      formula={
        <LiveFormulaCard
          title="حجم مولی در STP و اثر دما، فشار و شمار مول بر حجم گاز"
          formulaTex="V = n \times 22.4 \times \frac{T}{273} \times \frac{1}{P}, \qquad d = \frac{m}{V}"
          substitutedTex={`V = ${moles} \\times 22.4 \\times \\frac{${tempK}}{273} \\times \\frac{1}{${pressure.toFixed(1)}} = ${volL.toFixed(2)}\\;\\text{L}`}
          symbols={[
            { symbol: 'V', meaning: 'حجم نمونه گاز ($22.4\\;\\text{L/mol}$ در $\\text{STP}$)', unit: 'L' },
            { symbol: 'n', meaning: 'شمار مول گاز (رابطه مستقیم با حجم)', unit: 'mol' },
            { symbol: 'T', meaning: 'دمای مطلق ($\\theta + 273$، رابطه مستقیم با حجم)', unit: 'K' },
            { symbol: 'P', meaning: 'فشار گاز (رابطه عکس با حجم)', unit: 'atm' },
          ]}
          insight="دقت کنید در $n$، $T$ و $P$ یکسان، تغییر نوع گاز از $\text{He}$ ($M=4$) به $\text{SO}_2$ ($M=64$) هیچ تغییری در **حجم ($V$)** ایجاد نمی‌کند، اما جرم و چگالی گاز ۱۶ برابر می‌شود!"
        />
      }
      metrics={
        <>
          <MetricCard label="حجم گاز ($V$)" value={volL.toFixed(2)} unit="L" color="emerald" />
          <MetricCard label="جرم گاز ($m$)" value={massG.toFixed(1)} unit="g" sublabel={`$M = ${gas.M}\\;\\text{g/mol}$`} color="indigo" />
          <MetricCard label="چگالی گاز ($d$)" value={density.toFixed(2)} unit="g/L" color="amber" />
          <MetricCard label="دمای کلوین ($T$)" value={`${tempK}`} unit="K" sublabel={isSTP ? 'دقیقاً STP' : 'غیر STP'} color="cyan" />
        </>
      }
    />
  );
};

/* =========================================================
   LAB 2-6: Gas Stoichiometry Simulator (Haber, Airbag, Glucose)
   ========================================================= */
const STOICH_RXNS = [
  {
    id: 'haber',
    label: 'فرایند هابر (تولید آمونیاک)',
    eqTex: '\\text{N}_2(g) + 3\\text{H}_2(g) \\rightleftharpoons 2\\text{NH}_3(g)',
    inName: 'نیتروژن (N₂)',
    inTex: '\\text{N}_2',
    inM: 28,
    inCoeff: 1,
    outName: 'آمونیاک (NH₃)',
    outTex: '\\text{NH}_3',
    outM: 17,
    outCoeff: 2,
    extraName: 'هیدروژن مصرفی (H₂)',
    extraCoeff: 3,
  },
  {
    id: 'airbag',
    label: 'کیسه هوا (تجزیه سدیم آزید)',
    eqTex: '2\\text{NaN}_3(s) \\longrightarrow 2\\text{Na}(s) + 3\\text{N}_2(g)',
    inName: 'سدیم آزید (NaN₃)',
    inTex: '\\text{NaN}_3',
    inM: 65,
    inCoeff: 2,
    outName: 'گاز نیتروژن (N₂)',
    outTex: '\\text{N}_2',
    outM: 28,
    outCoeff: 3,
    extraName: 'سدیم جامد (Na)',
    extraCoeff: 2,
  },
  {
    id: 'glucose',
    label: 'اکسایش گلوکز در بدن',
    eqTex: '\\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2 \\longrightarrow 6\\text{CO}_2 + 6\\text{H}_2\\text{O}',
    inName: 'گلوکز (C₆H₁₂O₆)',
    inTex: '\\text{C}_6\\text{H}_{12}\\text{O}_6',
    inM: 180,
    inCoeff: 1,
    outName: 'کربن دی‌اکسید (CO₂)',
    outTex: '\\text{CO}_2',
    outM: 44,
    outCoeff: 6,
    extraName: 'اکسیژن مصرفی (O₂)',
    extraCoeff: 6,
  },
  {
    id: 'so3',
    label: 'تولید گوگرد تری‌اکسید',
    eqTex: '2\\text{SO}_2(g) + \\text{O}_2(g) \\longrightarrow 2\\text{SO}_3(g)',
    inName: 'گوگرد دی‌اکسید (SO₂)',
    inTex: '\\text{SO}_2',
    inM: 64,
    inCoeff: 2,
    outName: 'گوگرد تری‌اکسید (SO₃)',
    outTex: '\\text{SO}_3',
    outM: 80,
    outCoeff: 2,
    extraName: 'اکسیژن مصرفی (O₂)',
    extraCoeff: 1,
  },
];

export const Lab2_6: React.FC = () => {
  const [rxnId, setRxnId] = useState('haber');
  const [inMoles, setInMoles] = useState(2.0);

  const rxn = STOICH_RXNS.find((r) => r.id === rxnId) || STOICH_RXNS[0];
  const inMass = inMoles * rxn.inM;
  const outMoles = (inMoles * rxn.outCoeff) / rxn.inCoeff;
  const outMass = outMoles * rxn.outM;
  const outVolSTP = outMoles * 22.4;
  const extraMoles = (inMoles * rxn.extraCoeff) / rxn.inCoeff;

  const tankFill = Math.min(1, outVolSTP / 250);

  return (
    <LabShell
      visual={
        <div className="p-4 bg-gradient-to-b from-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 space-y-3">
          <div className="flex flex-wrap justify-center gap-1.5">
            {STOICH_RXNS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRxnId(r.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                  rxnId === r.id
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <svg viewBox="0 0 460 220" className="w-full h-auto max-h-[240px]">
            {/* Input container (left) */}
            <rect x="24" y="48" width="132" height="122" rx="14" className="fill-white dark:fill-slate-800" stroke="#0284c7" strokeWidth="2" />
            <text x="90" y="72" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0284c7">
              {rxn.inName}
            </text>
            <text x="90" y="106" textAnchor="middle" fontSize="18" fontWeight="900" className="fill-slate-900 dark:fill-white">
              {inMoles.toFixed(1)} mol
            </text>
            <text x="90" y="132" textAnchor="middle" fontSize="12" fontWeight="800" className="fill-slate-500 dark:fill-slate-400">
              {inMass.toFixed(1)} g
            </text>
            <text x="90" y="156" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0284c7">
              ضریب معادله: {rxn.inCoeff}
            </text>

            {/* Stoichiometric ratio arrow */}
            <line x1="164" y1="108" x2="262" y2="108" stroke="#10b981" strokeWidth="3.5" />
            <polygon points="270,108 258,101 258,115" fill="#10b981" />
            <rect x="172" y="74" width="84" height="24" rx="8" fill="#10b981" />
            <text x="214" y="90" textAnchor="middle" fontSize="11" fontWeight="900" fill="#fff">
              نسبت {rxn.outCoeff} / {rxn.inCoeff}
            </text>
            <text x="214" y="132" textAnchor="middle" fontSize="10" fontWeight="800" className="fill-slate-500 dark:fill-slate-400">
              × 22.4 L/mol (STP)
            </text>

            {/* Output STP Gas Tank / Airbag (right) */}
            <rect x="278" y="34" width="158" height="150" rx="18" className="fill-white dark:fill-slate-800" stroke="#10b981" strokeWidth="2.2" />
            <rect
              x="282"
              y={180 - Math.max(18, tankFill * 136)}
              width="150"
              height={Math.max(18, tankFill * 136)}
              rx="14"
              fill="#10b981"
              opacity="0.22"
            />
            <text x="357" y="64" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#059669">
              {rxn.outName}
            </text>
            <text x="357" y="102" textAnchor="middle" fontSize="20" fontWeight="900" fill="#059669">
              {outVolSTP.toFixed(1)} L
            </text>
            <text x="357" y="128" textAnchor="middle" fontSize="12" fontWeight="800" className="fill-slate-700 dark:fill-slate-200">
              {outMoles.toFixed(2)} mol ({outMass.toFixed(1)} g)
            </text>
            <text x="357" y="156" textAnchor="middle" fontSize="10" fontWeight="700" className="fill-slate-500 dark:fill-slate-400">
              در شرایط استاندارد (STP)
            </text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <SliderControl
            label={`شمار مول ورودی ${rxn.inName}`}
            symbol="n_1"
            value={inMoles}
            min={0.5}
            max={5.0}
            step={0.5}
            unit="mol"
            accentClass="text-emerald-600"
            onChange={setInMoles}
          />
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            ماده همراه در این واکنش (<strong>{rxn.extraName}</strong>): مقدار معادل{' '}
            <strong dir="ltr" className="text-indigo-600 dark:text-indigo-400">
              {extraMoles.toFixed(2)} mol
            </strong>{' '}
            در واکنش مشارکت دارد.
          </div>
        </div>
      }
      formula={
        <LiveFormulaCard
          title="تناسب استوکیومتری معادله موازنه‌شده"
          formulaTex={`${rxn.eqTex}`}
          substitutedTex={`\\frac{n(${rxn.inTex})}{${rxn.inCoeff}} = \\frac{n(${rxn.outTex})}{${rxn.outCoeff}} \\;\\Longrightarrow\\; V_{\\text{STP}} = ${outMoles.toFixed(2)} \\times 22.4 = ${outVolSTP.toFixed(1)}\\;\\text{L}`}
          symbols={[
            { symbol: 'n_1, n_2', meaning: 'شمار مول واکنش‌دهنده و فراورده گازی', unit: 'mol' },
            { symbol: 'V_{\\text{STP}}', meaning: 'حجم گاز تولیدی در شرایط استاندارد ($0^\\circ\\text{C}, 1\\;\\text{atm}$)', unit: 'L' },
            { symbol: '22.4', meaning: 'حجم مولی همه گازها در شرایط $\\text{STP}$', unit: 'L/mol' },
          ]}
          insight="در مسائل استوکیومتری همیشه ابتدا از موازنه بودن معادله مطمئن شوید و سپس با کمک نسبت ضرایب، مول ماده معلوم را به مول، جرم یا حجم $\text{STP}$ ماده مجهول تبدیل کنید."
        />
      }
      metrics={
        <>
          <MetricCard label="حجم گاز تولیدی (STP)" value={outVolSTP.toFixed(1)} unit="L" color="emerald" />
          <MetricCard label="جرم فراورده تولیدی" value={outMass.toFixed(1)} unit="g" color="indigo" />
          <MetricCard label="مول فراورده تولیدی" value={outMoles.toFixed(2)} unit="mol" color="cyan" />
          <MetricCard label="جرم ماده ورودی" value={inMass.toFixed(1)} unit="g" color="amber" />
        </>
      }
    />
  );
};
