import { ALBEDO_B64, ALBEDO_W, ALBEDO_H } from "./albedo.data.mjs";

function decodeALbedo(b64, w, h) {
  // Qt.atob only returns raw bytes when given an ArrayBuffer of the base64 text
  const ascii = new Uint8Array(b64.length);
  for (let i = 0; i < b64.length; i++) {
    ascii[i] = b64.charCodeAt(i);
  }
  const data = new Uint8Array(Qt.atob(ascii.buffer));
  if (data.length !== w * h) {
    throw new Error(`albedo: expected ${w * h} bytes, got ${data.length}`);
  }
  return { w: w, h: h, data: data };
}

export const ALBEDO = decodeALbedo(ALBEDO_B64, ALBEDO_W, ALBEDO_H);

const TAU = Math.PI * 2;

export function sampleAlbedo(map, lat, lon) {
  const { w, h, data } = map;
  const u = (0.5 + lon / TAU) * w - 0.5;
  const v = (0.5 - lat / Math.PI) * h - 0.5;

  const fx = Math.floor(u);
  const fy = Math.floor(v);
  const tx = u - fx;
  const ty = v - fy;

  const x0 = ((fx % w) + w) % w; // wrap horizontally
  const x1 = (x0 + 1) % w;
  const y0 = Math.min(Math.max(fy, 0), h - 1); // clamp vertically
  const y1 = Math.min(fy + 1, h - 1);

  const r0 = y0 * w;
  const r1 = y1 * w;
  const a = data[r0 + x0];
  const b = data[r0 + x1];
  const c = data[r1 + x0];
  const d = data[r1 + x1];

  const top = a + (b - a) * tx;
  const bot = c + (d - c) * tx;
  return (top + (bot - top) * ty) / 255;
}

// Separable box blur, repeated 'passes' times
// Wraps horizontally (longitude), clamps vertically (poles)
export function blurAlbedo(map, radius, passes = 3) {
  const { w, h } = map;
  if (radius <= 0) return map;
  const win = 2 * radius + 1;
  const a = Float32Array.from(map.data);
  const b = new Float32Array(w * h);

  for (let p = 0; p < passes; p++) {
    // horizontal, wrapping
    for (let y = 0; y < h; y++) {
      const row = y * w;
      let sum = 0;
      for (let k = -radius; k <= radius; k++) sum += a[row + ((k + w) % w)];
      for (let x = 0; x < w; x++) {
        b[row + x] = sum / win;
        sum += a[row + ((x + radius + 1) % w)] - a[row + ((x - radius + w) % w)];
      }
    }
    // vertical, clamped
    for (let x = 0; x < w; x++) {
      let sum = 0;
      for (let k = -radius; k <= radius; k++) sum += b[Math.min(Math.max(k, 0), h - 1) * w + x];
      for (let y = 0; y < h; y++) {
        a[y * w + x] = sum / win;
        sum += b[Math.min(y + radius + 1, h - 1) * w + x] - b[Math.max(y - radius, 0) * w + x];
      }
    }
  }

  return { w, h, data: Uint8Array.from(a, (v) => Math.round(v)) };
}
