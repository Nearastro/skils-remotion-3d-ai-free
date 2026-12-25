// Helper fisika deterministik (fungsi murni dari frame). Pakai di Character/World/Scene3D bila perlu.
// Semua waktu dalam detik: t = frame / 30. Satuan: meter.
export const G = 9.8;
export const FPS = 30;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Jatuh bebas dari y0 ke lantai/permukaan `floor` mulai frame `f0`, dengan memantul teredam.
 *  Mengembalikan y(f). `bounce` = fraksi kecepatan yang tersisa (0.3–0.45 wajar). */
export function dropBounce(f: number, f0: number, y0: number, floor: number, bounce = 0.38, maxBounces = 3): number {
  let t = Math.max(0, (f - f0) / FPS);
  let h = y0 - floor;
  if (h <= 0) return floor;
  let tFall = Math.sqrt((2 * h) / G);
  if (t < tFall) return y0 - 0.5 * G * t * t;
  t -= tFall;
  let v = G * tFall * bounce;
  for (let i = 0; i < maxBounces; i++) {
    const air = (2 * v) / G;
    if (t < air) return floor + v * t - 0.5 * G * t * t;
    t -= air;
    v *= bounce;
  }
  return floor;
}

/** Gerak berpegas redam (follow-through kain/rambut/tudung): target berubah, nilai menyusul sambil berayun. */
export function springFollow(f: number, f0: number, from: number, to: number, freq = 5, damping = 0.45): number {
  const t = Math.max(0, (f - f0) / FPS);
  const w = 2 * Math.PI * freq;
  const d = Math.exp(-damping * w * t * 0.35);
  return to + (from - to) * d * Math.cos(w * Math.sqrt(Math.max(0.0001, 1 - damping * damping)) * t);
}

/** Meletakkan benda: turun dari y0 ke permukaan lalu mengendap (overshoot kecil, tanpa berhenti mendadak). */
export function settle(f: number, f0: number, y0: number, surface: number, dur = 10): number {
  const k = clamp((f - f0) / dur, 0, 1);
  const e = 1 - Math.pow(1 - k, 3);
  const over = Math.sin(k * Math.PI) * 0.006 * (1 - k);
  return y0 + (surface - y0) * e - over;
}

/** Roda tanpa slip: sudut putar (rad) setelah menempuh `dist` meter, jari-jari `r`. */
export const wheelAngle = (dist: number, r: number) => dist / r;

/** Kecepatan konstan dengan akselerasi dan deselerasi halus (kendaraan berhenti/berangkat). Mengembalikan jarak tempuh. */
export function accelDecel(f: number, f0: number, f1: number, total: number): number {
  const k = clamp((f - f0) / Math.max(1, f1 - f0), 0, 1);
  return total * (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
}

/** Tetes hujan: y(t) jatuh dipercepat ringan dari atas; mengembalikan {y, hit} (hit=true tepat saat menyentuh → munculkan riak). */
export function raindrop(f: number, seed: number, top: number, ground: number, period = 38) {
  const t = ((f + seed * 17) % period) / FPS;
  const fall = Math.min(0.55, (top - ground) / 9);
  const k = clamp(t / fall, 0, 1);
  const y = top - (top - ground) * (k * (0.35 + 0.65 * k));
  return {y, hit: k >= 1 && t < fall + 0.2, since: Math.max(0, t - fall)};
}

/** Ayunan redam (payung/kantong/ekor poncho) setelah dorongan di frame f0. */
export const swing = (f: number, f0: number, amp = 0.2, freq = 2.2, damp = 2.2) => {
  const t = Math.max(0, (f - f0) / FPS);
  return amp * Math.exp(-damp * t) * Math.sin(2 * Math.PI * freq * t);
};
