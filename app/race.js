// Gets the first good reply. If the first model fails, or is slower than `wait`, a second one starts and the faster wins.
export function fastest(call, models, { wait = 2500, pause = 1500 } = {}) {
  return new Promise((ok, no) => {
    let next = 0, open = 0, done = false, timer, last = 'no answer';
    const start = () => {
      clearTimeout(timer); if (done || next >= models.length) return;
      const model = models[next++]; open++; timer = setTimeout(start, wait);
      call(model).then((res) => {
        if (res.ok) return res;
        last = res.status; const e = new Error(String(res.status)); e.final = res.status !== 429 && res.status < 500; throw e;
      }).then((res) => { open--; if (done) return; done = true; clearTimeout(timer); ok({ model, res }); }, (e) => {
        open--; if (done) return; console.log(`${model} busy (${e.message}), trying another`);
        if (e.final || (next >= models.length && !open)) { done = true; clearTimeout(timer); return no(new Error(`AI answered ${last}`)); }
        if (next < models.length) { clearTimeout(timer); timer = setTimeout(start, next < 2 ? 0 : pause); }
      });
    };
    start();
  });
}
