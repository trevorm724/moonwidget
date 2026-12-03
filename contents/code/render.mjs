import { ALBEDO, blurAlbedo, sampleAlbedo } from "./albedo.mjs";


const EARTHSHINE = 0.02;  // night-side brightness floor
const WHITE = 0.5;        // albedo that maps to full brightness
const FLOOR = 0.1;        // output brightness of the darkest maria
const GAMMA = 1;          // applied after the WHITE/FLOOR; >1 darkens the maria
const BLUR_RADIUS = 2;    // albedo map blur, in map pixels
const DITHER = 8;         // Bayer matrix size

const MAP = blurAlbedo(ALBEDO, BLUR_RADIUS);

// Bayer matrix of size 'size' (power of 2), as thresholds in (0, 1), row-major
function bayer(size) {
  let m = [0];
  let s = 1;
  while (s < size) {
    const next = new Array(4 * s * s);
    for (let y = 0; y < s; y++) {
      for (let x = 0; x < s; x++) {
        const v = 4 * m[y * s + x];
        next[y * 2 * s + x] = v;
        next[y * 2 * s + x + s] = v + 2;
        next[(y + s) * 2 * s + x] = v + 3;
        next[(y + s) * 2 * s + x + s] = v + 1;
      }
    }
    m = next;
    s *= 2;
  }
  const n2 = size * size;
  return Float32Array.from(m, (v) => (v + 0.5) / n2);
}

const THRESHOLDS = bayer(DITHER);

// Lommel-Seeliger shading: mu0 = cos(incidence), mu = cos(emission)
function shade(mu0, mu) {
  if (mu0 <= 0) return 0;
  return Math.min(1, (2 * mu0) / (mu0 + mu));
}

// Returns n*n values, row-major. -1 = outside disc
// dither > 0: 0/1 per pixel. dither = 0: linear brightness 0-1
export function renderMoon(n, angle) {
  const out = new Int8Array(n * n);

  const a = (angle * Math.PI) / 180;
  const lx = Math.sin(a);
  const lz = -Math.cos(a);

  for (let j = 0; j < n; j++) {
    const y = 1 - (2 * (j + 0.5)) / n;
    for (let i = 0; i < n; i++) {
      const x = (2 * (i + 0.5)) / n - 1;
      const r2 = x * x + y * y;
      const k = j * n + i;
      if (r2 > 1) {
        out[k] = -1;
        continue;
      }
      const z = Math.sqrt(1 - r2);

      const lat = Math.asin(Math.max(-1, Math.min(1, y)));
      const lon = Math.atan2(x, z);
      let albedo = sampleAlbedo(MAP, lat, lon);
      albedo = FLOOR + (1 - FLOOR) * Math.min(1, albedo / WHITE);
      albedo = Math.pow(albedo, GAMMA);

      const light = Math.max(shade(x * lx + z * lz, z), EARTHSHINE);
      out[k] = albedo * light > THRESHOLDS[(j % DITHER) * DITHER + (i % DITHER)] ? 1 : 0;
    }
  }
  return out;
}
