// Hands-on build ("Build it yourself"): which parts need tightening, the hold-to-tighten clock, and the best time.
// build.js uses these to pause its timeline for the student; nothing here knows about three.js.

/** bolts, nuts and screws: placed, then tightened by holding the Tighten button */
export const isFastener = (id) => /^(bolt|nut|screw|stnut|bscrew)_/.test(id);

/** st: { done, total, acc? }. Holding advances one fastener every `per` seconds; letting go pauses (progress is kept). */
export function tighten(st, held, dt, per = 0.4) {
  if (!held) return st;
  st.acc = (st.acc || 0) + dt;
  while (st.acc >= per - 1e-9 && st.done < st.total) { st.acc -= per; st.done++; }
  return st;
}

/** saves `seconds` as the project's best build time when it beats the stored one; returns the best */
export function bestTime(store, project, seconds) {
  const key = `buildBest:${project}`, best = store.get(key, 0);
  if (best && best <= seconds) return best;
  store.set(key, seconds);
  return seconds;
}
