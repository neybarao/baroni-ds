// Finds the brand colors in a logo or photo. Runs in the browser; the image never leaves it.
import { converter, formatHex } from 'culori';

const toOklch = converter('oklch');
const MIN_CHROMA = 0.04; // below this a pixel is black, white or gray

/**
 * The most present colors in RGBA pixels, strongest first.
 * @param {Uint8ClampedArray | number[]} data
 * @returns {string[]} hex colors, at most `max`, each clearly different in hue or lightness
 */
export function dominantColors(data, max = 5) {
  const buckets = new Map();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue;
    const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
    const b = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
    b.n++;
    b.r += data[i];
    b.g += data[i + 1];
    b.b += data[i + 2];
    buckets.set(key, b);
  }
  const colors = [...buckets.values()]
    .map(({ n, r, g, b }) => {
      const hex = formatHex({ mode: 'rgb', r: r / n / 255, g: g / n / 255, b: b / n / 255 });
      const { l, c, h = 0 } = toOklch(hex);
      return { hex, l, c, h, score: n * (0.05 + c) };
    })
    .filter((x) => x.c >= MIN_CHROMA)
    .sort((x, y) => y.score - x.score);

  const strongest = colors[0]?.score ?? 0;
  const picked = [];
  for (const x of colors) {
    if (picked.length === max || x.score < strongest * 0.02) break;
    const similar = picked.some((p) => {
      const hue = Math.abs(((x.h - p.h + 540) % 360) - 180);
      return hue < 25 && Math.abs(x.l - p.l) < 0.2;
    });
    if (!similar) picked.push(x);
  }
  return picked.map((x) => x.hex);
}

/** @param {File} file an image the browser can show */
export async function colorsIn(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    // SVGs without a size report 0.
    const w = image.naturalWidth || 128;
    const h = image.naturalHeight || 128;
    const ratio = Math.min(1, 128 / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * ratio));
    canvas.height = Math.max(1, Math.round(h * ratio));
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return dominantColors(context.getImageData(0, 0, canvas.width, canvas.height).data);
  } finally {
    URL.revokeObjectURL(url);
  }
}
