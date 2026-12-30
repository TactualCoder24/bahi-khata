// A fixed blur check, so an AI's mood does not decide whether a paper is readable.
// It looks at the strongest edges in the photo, compared with the photo's own contrast.
// Measured on the sample papers: readable ones score above 0.12, unreadable ones below 0.06. Recheck with real phone photos.
export const SHARP_ENOUGH = 0.08;

export function sharpness(gray, w, h) {
  const edges = []; let min = 255, max = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, v = gray[i];
    if (v < min) min = v; if (v > max) max = v;
    edges.push(Math.abs(4 * v - gray[i - 1] - gray[i + 1] - gray[i - w] - gray[i + w]));
  }
  if (max - min < 10) return 0;
  edges.sort((a, b) => a - b);
  return edges[Math.floor(edges.length * 0.98)] / Math.max(max - min, 80);
}
