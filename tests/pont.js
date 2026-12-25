// Un faux pont vers l’ordinateur (voir pc/preload.cjs) : la version PC, essayée dans un simple navigateur.
{
  const box = JSON.parse(sessionStorage.bridge ?? '{}'), put = () => { sessionStorage.bridge = JSON.stringify(box); };
  const on = { update: [], photo: [], full: [] }, state = { step: 'repos', current: '2.1.0', next: null, done: 0 };
  globalThis.bridge = { box, tell(change) { Object.assign(state, change); on.update.forEach((f) => f({ ...state })); }, installed: 0, asked: [] };
  globalThis.netherionPC = {
    read: (k) => box[k] ?? null, write: (k, t) => { box[k] = t; put(); return true; }, remove: (k) => { delete box[k]; put(); return true; },
    keep: () => { (box.copies ??= []).unshift({ at: Date.now(), save: box.save }); put(); return true; },
    copies: (k) => (box.copies ?? []).filter((c) => c[k]).map((c) => ({ at: c.at, text: c[k] })),
    isFull: () => false, full() {}, onFull: (f) => on.full.push(f), quit() {},
    updates: { state: () => ({ ...state }), check: () => bridge.asked.push('check'), fetch: () => bridge.asked.push('fetch'), install: () => { bridge.installed++; }, onChange: (f) => on.update.push(f) },
    shoot: () => on.photo.forEach((f) => f('x.png')), photos() {}, onPhoto: (f) => on.photo.push(f),
  };
}
