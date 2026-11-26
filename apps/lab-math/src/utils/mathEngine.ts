// ============================================================================
// Safe Recursive-Descent Math Expression Parser + Calculus, Geometry, Stats Engine
// Zero eval() / Function() — supports implicit multiplication, a/b/c params,
// trig/log/exp/sqrt/abs/floor, automatic roots/extrema/intersections/limits.
// ============================================================================

export interface MathParams {
  a: number;
  b: number;
  c: number;
}

export type CompiledFn = (x: number, params: MathParams) => number;

export interface ParseResult {
  fn: CompiledFn | null;
  error: string | null;
}

type TokType = 'num' | 'id' | 'op' | 'lparen' | 'rparen' | 'lbrack' | 'rbrack' | 'eof';
interface Token {
  type: TokType;
  val: string;
}

const FUNCTIONS: Record<string, (v: number) => number> = {
  sin: (v) => Math.sin(v),
  cos: (v) => Math.cos(v),
  tan: (v) => {
    const c = Math.cos(v);
    return Math.abs(c) < 1e-7 ? NaN : Math.sin(v) / c;
  },
  cot: (v) => {
    const s = Math.sin(v);
    return Math.abs(s) < 1e-7 ? NaN : Math.cos(v) / s;
  },
  asin: (v) => Math.asin(v),
  acos: (v) => Math.acos(v),
  atan: (v) => Math.atan(v),
  sqrt: (v) => (v < 0 ? NaN : Math.sqrt(v)),
  cbrt: (v) => Math.cbrt(v),
  abs: (v) => Math.abs(v),
  floor: (v) => Math.floor(v),
  ceil: (v) => Math.ceil(v),
  ln: (v) => (v <= 0 ? NaN : Math.log(v)),
  log: (v) => (v <= 0 ? NaN : Math.log10(v)),
  log2: (v) => (v <= 0 ? NaN : Math.log2(v)),
  exp: (v) => Math.exp(v),
};

function tokenize(raw: string): Token[] {
  const s = raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi')
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));

  const out: Token[] = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let num = '';
      while (i < s.length && /[0-9.]/.test(s[i])) {
        num += s[i++];
      }
      out.push({ type: 'num', val: num });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let id = '';
      while (i < s.length && /[a-zA-Z0-9]/.test(s[i])) {
        id += s[i++];
      }
      const lower = id.toLowerCase();
      // Split implicit products like "ax", "bx", "cx", "x2" if not a known func/constant
      if (FUNCTIONS[lower] || lower === 'pi' || lower === 'e' || lower.length === 1) {
        out.push({ type: 'id', val: lower });
      } else {
        // Check if starts with single variable prefix before function e.g. "asin" already handled,
        // e.g. "ax" -> "a", "x"
        for (const ch2 of lower) {
          if (/[0-9]/.test(ch2)) out.push({ type: 'num', val: ch2 });
          else out.push({ type: 'id', val: ch2 });
        }
      }
      continue;
    }
    if ('+-*/^'.includes(ch)) {
      out.push({ type: 'op', val: ch });
      i++;
      continue;
    }
    if (ch === '(') {
      out.push({ type: 'lparen', val: '(' });
      i++;
      continue;
    }
    if (ch === ')') {
      out.push({ type: 'rparen', val: ')' });
      i++;
      continue;
    }
    if (ch === '[') {
      out.push({ type: 'lbrack', val: '[' });
      i++;
      continue;
    }
    if (ch === ']') {
      out.push({ type: 'rbrack', val: ']' });
      i++;
      continue;
    }
    if (ch === '|') {
      // Normalize simple |expr| handled below or disallow nested ambiguity cleanly
      throw new Error('برای قدر مطلق از abs(x) استفاده کنید');
    }
    throw new Error(`کاراکتر نامعتبر: ${ch}`);
  }

  // Insert implicit '*' tokens where appropriate:
  // (num | id-not-func | rparen | rbrack) followed by (num | id | lparen | lbrack)
  const expanded: Token[] = [];
  for (let k = 0; k < out.length; k++) {
    const cur = out[k];
    expanded.push(cur);
    if (k + 1 < out.length) {
      const nxt = out[k + 1];
      const curIsValue =
        cur.type === 'num' ||
        cur.type === 'rparen' ||
        cur.type === 'rbrack' ||
        (cur.type === 'id' && !FUNCTIONS[cur.val]);
      const nxtStartsFactor =
        nxt.type === 'id' || nxt.type === 'lparen' || nxt.type === 'lbrack' || nxt.type === 'num';
      if (curIsValue && nxtStartsFactor) {
        expanded.push({ type: 'op', val: '*' });
      }
    }
  }
  expanded.push({ type: 'eof', val: '' });
  return expanded;
}

export function parseMathExpression(expr: string): ParseResult {
  const trimmed = expr.trim();
  if (!trimmed) return { fn: null, error: 'ضابطه خالی است' };

  try {
    const tokens = tokenize(trimmed);
    let pos = 0;
    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    const parseAddSub = (): CompiledFn => {
      let left = parseMulDiv();
      while (peek().type === 'op' && (peek().val === '+' || peek().val === '-')) {
        const op = consume().val;
        const right = parseMulDiv();
        const prev = left;
        left = op === '+' ? (x, p) => prev(x, p) + right(x, p) : (x, p) => prev(x, p) - right(x, p);
      }
      return left;
    };

    const parseMulDiv = (): CompiledFn => {
      let left = parseUnary();
      while (peek().type === 'op' && (peek().val === '*' || peek().val === '/')) {
        const op = consume().val;
        const right = parseUnary();
        const prev = left;
        left =
          op === '*'
            ? (x, p) => prev(x, p) * right(x, p)
            : (x, p) => {
                const d = right(x, p);
                return Math.abs(d) < 1e-12 ? NaN : prev(x, p) / d;
              };
      }
      return left;
    };

    const parseUnary = (): CompiledFn => {
      if (peek().type === 'op' && (peek().val === '+' || peek().val === '-')) {
        const op = consume().val;
        const inner = parseUnary();
        return op === '-' ? (x, p) => -inner(x, p) : inner;
      }
      return parsePower();
    };

    const parsePower = (): CompiledFn => {
      const base = parsePrimary();
      if (peek().type === 'op' && peek().val === '^') {
        consume();
        const exp = parseUnary();
        return (x, p) => {
          const b = base(x, p);
          const e = exp(x, p);
          if (b < 0 && !Number.isInteger(e)) {
            // Handle odd rational roots like x^(1/3) cleanly
            if (Math.abs(e * 3 - Math.round(e * 3)) < 1e-6) {
              return -Math.pow(-b, e);
            }
            return NaN;
          }
          return Math.pow(b, e);
        };
      }
      return base;
    };

    const parsePrimary = (): CompiledFn => {
      const tok = peek();
      if (tok.type === 'num') {
        consume();
        const n = parseFloat(tok.val);
        if (isNaN(n)) throw new Error('عدد نامعتبر');
        return () => n;
      }
      if (tok.type === 'id') {
        consume();
        if (tok.val === 'x') return (x) => x;
        if (tok.val === 'a') return (_x, p) => p.a;
        if (tok.val === 'b') return (_x, p) => p.b;
        if (tok.val === 'c') return (_x, p) => p.c;
        if (tok.val === 'pi') return () => Math.PI;
        if (tok.val === 'e') return () => Math.E;
        const fnImpl = FUNCTIONS[tok.val];
        if (fnImpl) {
          if (peek().type === 'lparen') {
            consume();
            const arg = parseAddSub();
            if (peek().type !== 'rparen') throw new Error('پرانتز بسته نشده است');
            consume();
            return (x, p) => fnImpl(arg(x, p));
          }
          const arg = parseUnary();
          return (x, p) => fnImpl(arg(x, p));
        }
        throw new Error(`نماد ناشناخته: ${tok.val}`);
      }
      if (tok.type === 'lparen') {
        consume();
        const inner = parseAddSub();
        if (peek().type !== 'rparen') throw new Error('پرانتز بسته نشده است');
        consume();
        return inner;
      }
      if (tok.type === 'lbrack') {
        consume();
        const inner = parseAddSub();
        if (peek().type !== 'rbrack') throw new Error('براکت [ ] بسته نشده است');
        consume();
        return (x, p) => Math.floor(inner(x, p));
      }
      throw new Error('ساختار عبارت ریاضی ناقص است');
    };

    const compiled = parseAddSub();
    if (peek().type !== 'eof') {
      return { fn: null, error: 'کاراکتر اضافی در انتهای ضابطه' };
    }
    return { fn: compiled, error: null };
  } catch (err) {
    return { fn: null, error: err instanceof Error ? err.message : 'خطای نحوی' };
  }
}

export function numericDerivative(fn: CompiledFn, x: number, params: MathParams): number {
  const h = 1e-4;
  const f1 = fn(x + h, params);
  const f2 = fn(x - h, params);
  if (!isFinite(f1) || !isFinite(f2)) return NaN;
  const d = (f1 - f2) / (2 * h);
  // Guard against jump discontinuities (like floor or 1/x)
  const f0 = fn(x, params);
  if (isFinite(f0) && (Math.abs(f1 - f0) > 0.5 || Math.abs(f0 - f2) > 0.5)) {
    return NaN;
  }
  return Math.abs(d) > 1e5 ? NaN : d;
}

export interface SpecialPoint {
  x: number;
  y: number;
  kind: 'root' | 'max' | 'min' | 'intersect';
}

export function findSpecialPoints(
  fn: CompiledFn,
  params: MathParams,
  xMin: number,
  xMax: number,
  otherFn?: CompiledFn | null
): SpecialPoint[] {
  const pts: SpecialPoint[] = [];
  const N = 260;
  const dx = (xMax - xMin) / N;

  const pushUnique = (pt: SpecialPoint) => {
    if (!isFinite(pt.x) || !isFinite(pt.y)) return;
    if (pts.some((p) => p.kind === pt.kind && Math.abs(p.x - pt.x) < dx * 1.6)) return;
    pts.push(pt);
  };

  for (let i = 0; i < N; i++) {
    const x1 = xMin + i * dx;
    const x2 = x1 + dx;
    const y1 = fn(x1, params);
    const y2 = fn(x2, params);

    // Roots: sign change without jump
    if (isFinite(y1) && isFinite(y2) && Math.abs(y2 - y1) < 12) {
      if (Math.abs(y1) < 1e-4) {
        pushUnique({ x: x1, y: 0, kind: 'root' });
      } else if (y1 * y2 < 0) {
        let lo = x1;
        let hi = x2;
        let vlo = y1;
        for (let k = 0; k < 18; k++) {
          const mid = (lo + hi) / 2;
          const vm = fn(mid, params);
          if (!isFinite(vm)) break;
          if (vlo * vm <= 0) hi = mid;
          else {
            lo = mid;
            vlo = vm;
          }
        }
        const xr = (lo + hi) / 2;
        const yr = fn(xr, params);
        if (isFinite(yr) && Math.abs(yr) < 0.05) {
          pushUnique({ x: xr, y: 0, kind: 'root' });
        }
      }
    }

    // Local Extrema: sign change of f'(x)
    const d1 = numericDerivative(fn, x1, params);
    const d2 = numericDerivative(fn, x2, params);
    if (isFinite(d1) && isFinite(d2) && d1 * d2 < 0) {
      let lo = x1;
      let hi = x2;
      let dlo = d1;
      for (let k = 0; k < 16; k++) {
        const mid = (lo + hi) / 2;
        const dm = numericDerivative(fn, mid, params);
        if (!isFinite(dm)) break;
        if (dlo * dm <= 0) hi = mid;
        else {
          lo = mid;
          dlo = dm;
        }
      }
      const xc = (lo + hi) / 2;
      const yc = fn(xc, params);
      if (isFinite(yc)) {
        pushUnique({ x: xc, y: yc, kind: d1 > 0 && d2 < 0 ? 'max' : 'min' });
      }
    }

    // Intersections with g(x)
    if (otherFn) {
      const g1 = otherFn(x1, params);
      const g2 = otherFn(x2, params);
      if (isFinite(y1) && isFinite(y2) && isFinite(g1) && isFinite(g2)) {
        const diff1 = y1 - g1;
        const diff2 = y2 - g2;
        if (Math.abs(diff2 - diff1) < 12 && diff1 * diff2 <= 0) {
          let lo = x1;
          let hi = x2;
          let dlo = diff1;
          for (let k = 0; k < 16; k++) {
            const mid = (lo + hi) / 2;
            const dm = fn(mid, params) - otherFn(mid, params);
            if (!isFinite(dm)) break;
            if (dlo * dm <= 0) hi = mid;
            else {
              lo = mid;
              dlo = dm;
            }
          }
          const xi = (lo + hi) / 2;
          const yi = fn(xi, params);
          if (isFinite(yi)) {
            pushUnique({ x: xi, y: yi, kind: 'intersect' });
          }
        }
      }
    }
  }
  return pts.slice(0, 18);
}

// ============================================================================
// Analytic Geometry, Circle & Trig Equations Helpers
// ============================================================================
export interface LineCircleResult {
  distance: number;
  relation: 'secant' | 'tangent' | 'external';
  chordLength: number;
  intersections: { x: number; y: number }[];
}

export function analyzeLineCircle(
  cx: number,
  cy: number,
  R: number,
  A: number,
  B: number,
  C: number
): LineCircleResult {
  const norm = Math.hypot(A, B);
  if (norm < 1e-9) {
    return { distance: Infinity, relation: 'external', chordLength: 0, intersections: [] };
  }
  const signedDist = (A * cx + B * cy + C) / norm;
  const d = Math.abs(signedDist);
  const footX = cx - (A * (A * cx + B * cy + C)) / (norm * norm);
  const footY = cy - (B * (A * cx + B * cy + C)) / (norm * norm);

  if (Math.abs(d - R) < 0.04) {
    return { distance: d, relation: 'tangent', chordLength: 0, intersections: [{ x: footX, y: footY }] };
  }
  if (d > R) {
    return { distance: d, relation: 'external', chordLength: 0, intersections: [] };
  }
  const halfChord = Math.sqrt(Math.max(0, R * R - d * d));
  const ux = -B / norm;
  const uy = A / norm;
  return {
    distance: d,
    relation: 'secant',
    chordLength: 2 * halfChord,
    intersections: [
      { x: footX + ux * halfChord, y: footY + uy * halfChord },
      { x: footX - ux * halfChord, y: footY - uy * halfChord },
    ],
  };
}

export function solveTrigInRange(
  kind: 'sin' | 'cos' | 'tan',
  b: number,
  k: number,
  maxRad = 2 * Math.PI
): number[] {
  const roots: number[] = [];
  if (kind !== 'tan' && Math.abs(k) > 1) return roots;
  const N = 720;
  const step = maxRad / N;
  const evalDiff = (x: number) => {
    const arg = b * x;
    if (kind === 'sin') return Math.sin(arg) - k;
    if (kind === 'cos') return Math.cos(arg) - k;
    const c = Math.cos(arg);
    if (Math.abs(c) < 0.02) return NaN;
    return Math.tan(arg) - k;
  };
  for (let i = 0; i < N; i++) {
    const x1 = i * step;
    const x2 = (i + 1) * step;
    const v1 = evalDiff(x1);
    const v2 = evalDiff(x2);
    if (!isFinite(v1) || !isFinite(v2)) continue;
    if (Math.abs(v1) < 1e-4) {
      if (!roots.some((r) => Math.abs(r - x1) < 0.03)) roots.push(x1);
    } else if (v1 * v2 < 0 && Math.abs(v2 - v1) < 5) {
      let lo = x1;
      let hi = x2;
      let vlo = v1;
      for (let j = 0; j < 18; j++) {
        const mid = (lo + hi) / 2;
        const vm = evalDiff(mid);
        if (!isFinite(vm)) break;
        if (vlo * vm <= 0) hi = mid;
        else {
          lo = mid;
          vlo = vm;
        }
      }
      const xr = (lo + hi) / 2;
      if (!roots.some((r) => Math.abs(r - xr) < 0.03)) roots.push(xr);
    }
  }
  return roots;
}

// ============================================================================
// Descriptive Statistics & Total Probability Helpers
// ============================================================================
export interface StatsSummary {
  sorted: number[];
  n: number;
  mean: number;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  iqr: number;
  variance: number;
  sd: number;
  cv: number;
}

function medianOf(arr: number[]): number {
  const m = arr.length;
  if (m === 0) return 0;
  return m % 2 === 1 ? arr[(m - 1) / 2] : (arr[m / 2 - 1] + arr[m / 2]) / 2;
}

export function computeStats(values: number[]): StatsSummary {
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  if (n === 0) {
    return { sorted: [], n: 0, mean: 0, min: 0, q1: 0, median: 0, q3: 0, max: 0, iqr: 0, variance: 0, sd: 0, cv: 0 };
  }
  const mean = sorted.reduce((s, v) => s + v, 0) / n;
  const variance = sorted.reduce((s, v) => s + (v - mean) * (v - mean), 0) / n;
  const sd = Math.sqrt(variance);
  const median = medianOf(sorted);
  const half = Math.floor(n / 2);
  const lower = sorted.slice(0, half);
  const upper = sorted.slice(n % 2 === 0 ? half : half + 1);
  const q1 = lower.length > 0 ? medianOf(lower) : sorted[0];
  const q3 = upper.length > 0 ? medianOf(upper) : sorted[n - 1];
  const iqr = q3 - q1;
  const cv = Math.abs(mean) > 1e-9 ? sd / Math.abs(mean) : 0;
  return { sorted, n, mean, min: sorted[0], q1, median, q3, max: sorted[n - 1], iqr, variance, sd, cv };
}
