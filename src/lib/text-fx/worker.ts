// Turns the silhouette of one letter (or one SVG path) into the data the shaders need.
// bubble: distance to the outline, inflated height squared, and the air bubbles that fit inside.
// ink:    distance to the outline, and how far ink has to travel through the strokes to arrive.

export interface FieldJob {
  id: number;
  kind: "bubble" | "ink";
  W: number;
  H: number;
  alpha: Uint8Array;
  /** units per texel */
  u: number;
  gain: number;
}
export interface FieldResult {
  id: number;
  out: Float32Array;
  /** x, y, r in units, measured from the centre of the box */
  discs: number[];
  /** the widest stroke radius, in units */
  radius: number;
  /** the longest distance ink travels, in units */
  reach: number;
}

const INF = 1e20;

function edt1d(
  g: Float64Array,
  o: number,
  s: number,
  n: number,
  f: Float64Array,
  v: Uint16Array,
  z: Float64Array,
) {
  v[0] = 0;
  z[0] = -INF;
  z[1] = INF;
  f[0] = g[o];
  for (let q = 1, k = 0, x = 0; q < n; q++) {
    f[q] = g[o + q * s];
    do {
      const r = v[k];
      x = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
    } while (x <= z[k] && --k > -1);
    k++;
    v[k] = q;
    z[k] = x;
    z[k + 1] = INF;
  }
  for (let q = 0, k = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    const r = v[k];
    g[o + q * s] = f[r] + (q - r) * (q - r);
  }
}

function sdf(alpha: Uint8Array, w: number, h: number) {
  const n = w * h;
  const outer = new Float64Array(n);
  const inner = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const a = alpha[i] / 255;
    const d = 0.5 - a;
    outer[i] = a >= 1 ? 0 : a <= 0 ? INF : Math.max(0, d) ** 2;
    inner[i] = a >= 1 ? INF : a <= 0 ? 0 : Math.min(0, d) ** 2;
  }
  const m = Math.max(w, h);
  const f = new Float64Array(m);
  const v = new Uint16Array(m);
  const z = new Float64Array(m + 1);
  for (const g of [outer, inner]) {
    for (let x = 0; x < w; x++) edt1d(g, x, w, h, f, v, z);
    for (let y = 0; y < h; y++) edt1d(g, y * w, 1, w, f, v, z);
  }
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++)
    out[i] = Math.sqrt(inner[i]) - Math.sqrt(outer[i]);
  return out;
}

// A membrane pinned at the outline with even pressure underneath: laplacian(u) = -1.
// Its cross-section is a parabola; the square root of it is round, like a balloon. The shader takes
// that root after sampling, because the squared height is the one that interpolates cleanly.
//
// Solved at half size. The outline rarely lands on a grid point, so a neighbour outside it stands in
// for the value that would put zero exactly on the line. Without that, curves come out as steps.
function inflate(d: Float32Array, w: number, h: number) {
  const step = 2;
  const bw = Math.ceil(w / step) + 2;
  const bh = Math.ceil(h / step) + 2;
  const at = new Float32Array(bw * bh);
  const seen = new Uint8Array(bw * bh);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = ((y / step) | 0) * bw + bw + ((x / step) | 0) + 1;
      at[i] += d[y * w + x];
      seen[i]++;
    }
  for (let i = 0; i < at.length; i++) at[i] = seen[i] ? at[i] / seen[i] : -step;
  const near = [-1, 1, -bw, bw];
  const inside: number[] = [];
  const share = new Float32Array(bw * bh);
  for (let i = 0; i < at.length; i++) {
    if (at[i] <= 0) continue;
    let k = 4;
    for (const n of near)
      if (at[i + n] <= 0) k -= at[i + n] / Math.max(at[i], 0.05);
    share[i] = 1 / k;
    inside.push(i);
  }
  const u = new Float32Array(bw * bh);
  const N = Math.min(bw, bh);
  const omega = 2 / (1 + Math.sin(Math.PI / N));
  const iters = Math.min(420, Math.round(N * 2.2) + 40);
  for (let it = 0; it < iters; it++)
    for (const i of inside) {
      const t =
        (u[i - 1] + u[i + 1] + u[i - bw] + u[i + bw] + step * step) * share[i];
      u[i] = Math.max(0, u[i] + omega * (t - u[i]));
    }
  // Run the slope on past the outline, so smoothing and sampling do not flatten the edge.
  const past = new Float32Array(bw * bh);
  const from = new Uint8Array(bw * bh);
  for (const i of inside)
    for (const n of near)
      if (at[i + n] <= 0) {
        past[i + n] += (u[i] * at[i + n]) / Math.max(at[i], step / 2);
        from[i + n]++;
      }
  for (let i = 0; i < u.length; i++) if (from[i]) u[i] = past[i] / from[i];
  const b = new Float32Array(u.length);
  for (let y = 1; y < bh - 1; y++)
    for (let x = 1; x < bw - 1; x++) {
      const i = y * bw + x;
      b[i] =
        (u[i] * 4 +
          (u[i - 1] + u[i + 1] + u[i - bw] + u[i + bw]) * 2 +
          u[i - bw - 1] +
          u[i - bw + 1] +
          u[i + bw - 1] +
          u[i + bw + 1]) /
        16;
    }
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const fx = (x + 0.5) / step + 0.5;
      const fy = (y + 0.5) / step + 0.5;
      const ix = fx | 0;
      const iy = fy | 0;
      const tx = fx - ix;
      const ty = fy - iy;
      const i = iy * bw + ix;
      const v =
        (b[i] * (1 - tx) + b[i + 1] * tx) * (1 - ty) +
        (b[i + bw] * (1 - tx) + b[i + bw + 1] * tx) * ty;
      out[y * w + x] = 2 * v;
    }
  return out;
}

// The biggest circle that fits, then the next biggest beside it, and so on.
function pack(d: Float32Array, w: number, h: number, most: number) {
  const s = Float32Array.from(d);
  const found: number[] = [];
  let first = 0;
  while (found.length < most * 3) {
    let best = 0;
    let at = -1;
    for (let i = 0; i < s.length; i++)
      if (s[i] > best) {
        best = s[i];
        at = i;
      }
    if (at < 0 || best < first * 0.3 || best < 1.2) break;
    first ||= best;
    const cx = at % w;
    const cy = (at / w) | 0;
    found.push(cx, cy, best);
    const R = best * 1.45;
    for (let y = Math.max(0, cy - R) | 0; y < Math.min(h, cy + R); y++)
      for (let x = Math.max(0, cx - R) | 0; x < Math.min(w, cx + R); x++)
        if ((x - cx) ** 2 + (y - cy) ** 2 < R * R) s[y * w + x] = 0;
  }
  return found;
}

// Distance through the strokes from the top of the letter, the way poured ink would run.
function flow(alpha: Uint8Array, w: number, h: number) {
  const n = w * h;
  const dist = new Float32Array(n).fill(INF);
  const far: number[] = [];
  let base = 0;
  let max = 0;
  const buckets: number[][] = [];
  const push = (i: number, v: number) => (buckets[(v * 2) | 0] ??= []).push(i);
  for (let seed = 0; seed < n; seed++) {
    if (alpha[seed] < 128 || dist[seed] < INF) continue;
    // Later pieces (the dot on an i) start once the first is nearly full.
    dist[seed] = base;
    push(seed, base);
    for (let b = (base * 2) | 0; b < buckets.length; b++) {
      const q = buckets[b];
      if (!q) continue;
      for (let k = 0; k < q.length; k++) {
        const i = q[k];
        const v = dist[i];
        if (((v * 2) | 0) < b) continue;
        if (v > max) max = v;
        const x = i % w;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            if ((!dx && !dy) || x + dx < 0 || x + dx >= w) continue;
            const j = i + dy * w + dx;
            if (j < 0 || j >= n || alpha[j] < 128) continue;
            const t = v + (dx && dy ? 1.4142 : 1);
            if (t < dist[j] - 1e-3) {
              dist[j] = t;
              push(j, t);
            }
          }
      }
      buckets[b] = [];
    }
    base = max * 0.75;
  }
  // Carry the values a little past the outline so the edge samples cleanly.
  let edge: number[] = far;
  for (let i = 0; i < n; i++) if (dist[i] < INF) edge.push(i);
  for (let pass = 0; pass < 12; pass++) {
    const next: number[] = [];
    for (const i of edge) {
      const x = i % w;
      for (const [dx, j] of [
        [-1, i - 1],
        [1, i + 1],
        [0, i - w],
        [0, i + w],
      ]) {
        if (j < 0 || j >= n || x + dx < 0 || x + dx >= w || dist[j] < INF)
          continue;
        dist[j] = dist[i];
        next.push(j);
      }
    }
    edge = next;
  }
  for (let i = 0; i < n; i++) if (dist[i] >= INF) dist[i] = max;
  return { dist, max };
}

export function solve({
  id,
  kind,
  W,
  H,
  alpha,
  u,
  gain,
}: FieldJob): FieldResult {
  const d = sdf(alpha, W, H);
  const out = new Float32Array(W * H * 2);
  let radius = 0;
  for (let i = 0; i < d.length; i++) {
    out[i * 2] = d[i] * u;
    if (d[i] > radius) radius = d[i];
  }
  const discs: number[] = [];
  let reach = 0;
  if (kind === "bubble") {
    const h = inflate(d, W, H);
    for (let i = 0; i < h.length; i++) out[i * 2 + 1] = h[i] * (u * gain) ** 2;
    const p = pack(d, W, H, 20);
    for (let i = 0; i < p.length; i += 3)
      discs.push(
        (p[i] + 0.5 - W / 2) * u,
        (p[i + 1] + 0.5 - H / 2) * u,
        p[i + 2] * u,
      );
  } else {
    const f = flow(alpha, W, H);
    for (let i = 0; i < f.dist.length; i++) out[i * 2 + 1] = f.dist[i] * u;
    reach = f.max * u;
  }
  return { id, out, discs, radius: radius * u, reach };
}

self.onmessage = ({ data }: MessageEvent<FieldJob>) => {
  const r = solve(data);
  (self as unknown as Worker).postMessage(r, [r.out.buffer]);
};
