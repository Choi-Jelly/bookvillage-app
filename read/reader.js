// 사진 속 글자를 이 기기 안에서 읽는 일꾼(Web Worker)입니다. 사진은 어디로도 보내지 않습니다
// 받는 것: {id, w, h, data(RGBA)}  돌려주는 것: {id, lines:[{text, score, x, y, w, h, up, tilt, ink}]}  (up: 세로로 선 글줄, tilt: 기운 정도, ink: 바탕과의 밝기 차이 0~255)
importScripts('ort.wasm.min.js');
ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = new URL('./', self.location.href).href;

// 모델은 크기가 커서 한 번 받으면 브라우저에 넣어 두고 다시 씁니다. 파일을 바꾸면 이름의 숫자를 올립니다
const STORE = 'read-1';
let got = 0;
const SIZE = { 'det.ort': 4896928, 'rec.onnx': 13488748, 'keys.json': 59000 };
const TOTAL = Object.values(SIZE).reduce((a, b) => a + b, 0);
async function load(name) {
  const url = new URL(name, self.location.href).href, c = await self.caches?.open(STORE).catch(() => null);
  let r = await c?.match(url).catch(() => null);
  if (!r) {
    r = await fetch(url);
    if (!r.ok) throw new Error('받기 ' + r.status);
    c?.put(url, r.clone()).catch(() => {});
  }
  const rd = r.body.getReader(), parts = [];
  let n = 0;
  for (;;) {
    const { done, value } = await rd.read();
    if (done) break;
    parts.push(value); n += value.length; got += value.length;
    postMessage({ load: Math.min(1, got / TOTAL) });
  }
  const a = new Uint8Array(n);
  n = 0;
  for (const p of parts) { a.set(p, n); n += p.length }
  return a;
}
let ready = null;
const prepare = () => ready ||= (async () => {
  got = 0;
  const [d, r, k] = await Promise.all(['det.ort', 'rec.onnx', 'keys.json'].map(load)), o = { executionProviders: ['wasm'] };
  return { det: await ort.InferenceSession.create(d, o), rec: await ort.InferenceSession.create(r, o), keys: JSON.parse(new TextDecoder().decode(k)) };
})().catch(e => { ready = null; throw e });

const cut = v => v < 0 ? 0 : v > 255 ? 255 : v;
// 그림을 줄이거나 키워 글자 찾기 모델에 넣습니다. 줄일 때는 덮이는 점을 평균 냅니다
function detInput(im, W, H) {
  const out = new Float32Array(3 * W * H), { data: D, w, h } = im, sx = w / W, sy = h / H, M = [.485, .456, .406], S = [.229, .224, .225];
  for (let y = 0; y < H; y++) {
    const y0 = Math.floor(y * sy), y1 = Math.max(y0 + 1, Math.min(h, Math.floor((y + 1) * sy)));
    for (let x = 0; x < W; x++) {
      const x0 = Math.floor(x * sx), x1 = Math.max(x0 + 1, Math.min(w, Math.floor((x + 1) * sx)));
      let r = 0, g = 0, b = 0, n = 0;
      for (let v = y0; v < y1; v++) for (let u = x0; u < x1; u++) { const i = (v * w + u) * 4; r += D[i]; g += D[i + 1]; b += D[i + 2]; n++ }
      const p = y * W + x;
      out[p] = (b / n / 255 - M[0]) / S[0]; out[p + W * H] = (g / n / 255 - M[1]) / S[1]; out[p + 2 * W * H] = (r / n / 255 - M[2]) / S[2];
    }
  }
  return out;
}
// 점들을 감싸는 가장 작은 기운 네모
function minRect(pts) {
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = P => { const s = []; for (const p of P) { while (s.length > 1 && cr(s[s.length - 2], s[s.length - 1], p) <= 0) s.pop(); s.push(p) } s.pop(); return s };
  const H = [...half(pts), ...half(pts.slice().reverse())];
  let best = null;
  for (let i = 0; i < H.length; i++) {
    const a = H[i], b = H[(i + 1) % H.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (!L) continue;
    const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (const [x, y] of H) { const u = x * ux + y * uy, v = -x * uy + y * ux; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v) }
    const A = (u1 - u0) * (v1 - v0);
    if (!best || A < best.A) { const u = (u0 + u1) / 2, v = (v0 + v1) / 2; best = { A, cx: u * ux - v * uy, cy: u * uy + v * ux, ux, uy, w: u1 - u0, h: v1 - v0 } }
  }
  if (!best) return null;
  // 글줄 방향이 오른쪽(누운 글)이나 아래(선 글)를 보도록 맞춥니다
  let { ux, uy, w, h } = best;
  if (w < h) { [ux, uy] = [-uy, ux]; [w, h] = [h, w] }
  if (Math.abs(ux) >= Math.abs(uy) ? ux < 0 : uy < 0) { ux = -ux; uy = -uy }
  return { cx: best.cx, cy: best.cy, ux, uy, w, h };
}
// 확률 지도에서 글줄 네모를 찾습니다
function boxes(P, W, H) {
  const seen = new Uint8Array(W * H), out = [], st = new Int32Array(W * H);
  for (let s = 0; s < W * H; s++) {
    if (seen[s] || P[s] <= .3) continue;
    let n = 0, sum = 0, cnt = 0;
    const rows = new Map();
    st[n++] = s; seen[s] = 1;
    while (n) {
      const p = st[--n], x = p % W, y = (p - x) / W, r = rows.get(y);
      sum += P[p]; cnt++;
      if (r) { if (x < r[0]) r[0] = x; if (x > r[1]) r[1] = x } else rows.set(y, [x, x]);
      for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) {
        const u = x + dx, v = y + dy, q = v * W + u;
        if (u >= 0 && v >= 0 && u < W && v < H && !seen[q] && P[q] > .3) { seen[q] = 1; st[n++] = q }
      }
    }
    if (cnt < 12 || sum / cnt < .5) continue;
    const pts = [];
    for (const [y, [a, b]] of rows) pts.push([a, y], [b + 1, y], [a, y + 1], [b + 1, y + 1]);
    const r = minRect(pts);
    if (!r || r.h < 3) continue;
    // 모델은 글줄보다 좁게 칠하므로 넓이에 맞춰 부풀립니다
    const d = r.w * r.h * 1.6 / (2 * (r.w + r.h));
    out.push({ ...r, w: r.w + 2 * d, h: r.h + 2 * d });
  }
  return out;
}
// 기운 네모를 높이 48의 바른 글줄로 폅니다
function strip(im, r) {
  const H = 48, W = Math.max(16, Math.min(1600, Math.round(r.w / r.h * H))), out = new Float32Array(3 * W * H), { data: D, w, h } = im, k = r.h / H, kx = r.w / W, vx = -r.uy, vy = r.ux, n = Math.max(1, Math.min(4, Math.round(k))), hist = new Uint32Array(256);
  const put = (X, Y, a, i) => {
    X = X < 0 ? 0 : X > w - 1.001 ? w - 1.001 : X; Y = Y < 0 ? 0 : Y > h - 1.001 ? h - 1.001 : Y;
    const x = X | 0, y = Y | 0, fx = X - x, fy = Y - y, p = (y * w + x) * 4, q = p + w * 4;
    for (let c = 0; c < 3; c++) a[c] += (D[p + c] * (1 - fx) + D[p + 4 + c] * fx) * (1 - fy) + (D[q + c] * (1 - fx) + D[q + 4 + c] * fx) * fy;
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const a = [0, 0, 0];
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const u = (x + (i + .5) / n) * kx - r.w / 2, v = (y + (j + .5) / n) * k - r.h / 2;
      put(r.cx + u * r.ux + v * vx - .5, r.cy + u * r.uy + v * vy - .5, a);
    }
    const p = y * W + x, m = n * n;
    hist[(a[0] * .3 + a[1] * .59 + a[2] * .11) / m | 0]++;
    out[p] = cut(a[2] / m) / 127.5 - 1; out[p + W * H] = cut(a[1] / m) / 127.5 - 1; out[p + 2 * W * H] = cut(a[0] / m) / 127.5 - 1;
  }
  // 가장 어두운 3%와 가장 밝은 3%의 차이가 글자의 진하기입니다
  const at = q => { let c = 0, i = 0; for (; i < 255; i++) if ((c += hist[i]) > q * W * H) break; return i };
  const ink = at(.97) - at(.03), runs = [];
  // 글자가 있는 칸들을 이어 덩어리로 묶습니다. 글자 높이의 절반 넘게 비면 옆 칸의 다른 글입니다
  if (ink > 60) for (let x = 0; x < W; x++) {
    let lo = 9, hi = -9;
    for (let y = 6; y < H - 6; y++) { const v = out[y * W + x + W * H]; if (v < lo) lo = v; if (v > hi) hi = v }
    if ((hi - lo) * 127.5 < ink * .22) continue;
    const z = runs[runs.length - 1];
    if (z && x - z[1] < H * .5) z[1] = x; else runs.push([x, x]);
  }
  return { out, W, H, ink, runs };
}
// 나란한 칸의 글이 한 줄로 잡혔으면 빈 곳에서 나눕니다
function columns(r, s) {
  const k = r.w / s.W, R = s.runs.filter(([a, b]) => b - a > 5);
  if (R.length < 2 || r.w < r.h * 6 || R.some(([a, b]) => b - a < s.H * .8)) return null;
  return R.map(([a, b]) => { const c = ((a + b + 1) / 2) * k - r.w / 2; return { ...r, cx: r.cx + c * r.ux, cy: r.cy + c * r.uy, w: (b - a + 1) * k + r.h * .3 } });
}
async function readStrip(m, im, r, s = strip(im, r)) {
  const t = new ort.Tensor('float32', s.out, [1, 3, s.H, s.W]), o = (await m.rec.run({ [m.rec.inputNames[0]]: t }))[m.rec.outputNames[0]], [, T, C] = o.dims, D = o.data;
  let text = '', sum = 0, n = 0, last = 0;
  for (let i = 0; i < T; i++) {
    let b = 0, v = -1;
    for (let c = i * C, e = c + C, j = 0; c < e; c++, j++) if (D[c] > v) { v = D[c]; b = j }
    if (b && b !== last) { text += m.keys[b - 1] || ''; sum += v; n++ }
    last = b;
  }
  return { text: text.normalize('NFC').trim(), score: n ? sum / n : 0, ink: s.ink };
}
async function read(im, id) {
  const m = await prepare(), k = Math.min(2, Math.max(1280 / Math.max(im.w, im.h), 736 / Math.min(im.w, im.h)), Math.sqrt(1700000 / (im.w * im.h))), W = Math.max(32, Math.round(im.w * k / 32) * 32), H = Math.max(32, Math.round(im.h * k / 32) * 32);
  const o = (await m.det.run({ [m.det.inputNames[0]]: new ort.Tensor('float32', detInput(im, W, H), [1, 3, H, W]) }))[m.det.outputNames[0]];
  const B = boxes(o.data, W, H).map(b => {
    // 지도 좌표를 원래 사진 좌표로 되돌립니다
    const fx = im.w / W, fy = im.h / H, ux = b.ux * fx, uy = b.uy * fy, L = Math.hypot(ux, uy);
    return { cx: b.cx * fx, cy: b.cy * fy, ux: ux / L, uy: uy / L, w: b.w * L, h: b.h * (Math.abs(b.ux) > Math.abs(b.uy) ? fy : fx) };
  }), lines = [];
  // 세로로 긴 글줄이 많으면 책장 사진입니다
  const shelf = B.filter(b => Math.abs(b.uy) > Math.abs(b.ux) && b.w > b.h * 2).length > B.length * .3;
  for (let i = 0; i < B.length; i++) {
    postMessage({ id, at: i / B.length });
    let b = B[i], up = Math.abs(b.uy) > Math.abs(b.ux);
    const s = strip(im, b), q = up || b.part ? null : columns(b, s);
    if (q) { B.splice(i--, 1, ...q.map(c => ({ ...c, part: 1 }))); continue }
    let r = await readStrip(m, im, b, s);
    // 글자 하나만 있는 줄은 방향을 알 수 없어 누운 글로도 읽어 봅니다
    if (up && !shelf && b.w < b.h * 1.6) { const f = { ...b, ux: b.uy, uy: -b.ux, w: b.h, h: b.w }, z = await readStrip(m, im, f); if (z.text && z.score > r.score - .15) { r = z; b = f; up = false } }
    if (r.text) lines.push({ ...r, up, tilt: up ? b.ux / b.uy : b.uy / b.ux, x: b.cx - (up ? b.h : b.w) / 2, y: b.cy - (up ? b.w : b.h) / 2, w: up ? b.h : b.w, h: up ? b.w : b.h });
  }
  return lines;
}
let line = Promise.resolve();
onmessage = e => {
  const { id, ...im } = e.data;
  line = line.then(async () => {
    try { postMessage({ id, lines: await read(im, id) }) } catch (x) { postMessage({ id, err: String(x?.message || x) }) }
  });
};
