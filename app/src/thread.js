// The running stitch above the microphone. While someone speaks, each stitch is the real loudness of their voice.
export function thread(canvas) {
  const g = canvas.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)'), STEP = 13;
  let mode = 'rest', levels = [], frame = 0, t = 0;
  const resize = () => { const r = devicePixelRatio || 1; canvas.width = canvas.clientWidth * r; canvas.height = canvas.clientHeight * r; g.setTransform(r, 0, 0, r, 0, 0); paint(); };
  function paint() {
    const w = canvas.clientWidth, h = canvas.clientHeight, n = Math.ceil(w / STEP) + 1, mid = h / 2;
    const y = (i) => { const amp = mode === 'listen' ? (levels[levels.length - n + i] || 0) * (h * .44) : mode === 'speak' && !still.matches ? h * .16 * Math.sin(i * .55 - t * .09) * Math.sin(i / n * Math.PI) : 0; return mid + (mode === 'listen' ? (i % 2 ? amp : -amp) : amp); };
    g.clearRect(0, 0, w, h); g.lineCap = 'round'; g.lineWidth = 3; g.strokeStyle = mode === 'listen' ? '#fff' : '#f6dfa6'; g.beginPath();
    for (let i = 0; i < n; i++) { const a = y(i), b = y(i + 1); g.moveTo(i * STEP, a); g.lineTo((i + .55) * STEP, a + (b - a) * .55); }
    g.stroke();
    if (mode === 'think' && !still.matches) { const x = (t * 3.2) % (w + 40) - 20; g.strokeStyle = '#f3b62f'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 20, mid); g.lineTo(x + 8, mid); g.stroke(); }
  }
  const loop = () => { t++; paint(); frame = mode === 'speak' || mode === 'think' ? requestAnimationFrame(loop) : 0; };
  new ResizeObserver(resize).observe(canvas); resize();
  return {
    mode(m) { mode = m; if (m === 'listen') levels = []; cancelAnimationFrame(frame); frame = 0; loop(); },
    level(x) { levels.push(Math.min(1, Math.sqrt(x) * 2.2)); if (levels.length > 400) levels = levels.slice(-200); paint(); return levels.at(-1); },
  };
}
