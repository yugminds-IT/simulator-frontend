// Lesson assembly: the kit builds itself step by step (like the Build tab), then runs.
// One step per module (fly in beside its port, cable grows into the port, plug seats), then the
// procedure steps: SW1 off → blocks → USB + upload → USB out, SW1 on → run. Steps match kit.steps().
import * as THREE from 'three';

const MM = 0.001;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const ease = (k) => k * k * (3 - 2 * k);
const PER_MODULE = 2.4;
const PROCEDURE = [['power-off', 1.4], ['blocks', 1.6], ['upload', 2.8], ['power-on', 1.6], ['observe', 0.4]];
export const JR_PROCEDURE = [['power-on', 1.6], ['observe', 0.4]]; // Jr. Explorer: no code, so wire → SW1 on → try it

/**
 * kit: stage.loadKit() result. act(key, on): side effects for the procedure steps (main.js owns power, USB, sim).
 * onStep(i): the step now playing changed (-1 when finished).
 * manual ("Wire it yourself"): each module flies in, then the timeline waits (onWait(i)) until place(i) grows its cable.
 */
export function createAssembly(kit, { act, onStep, highlight, procedure = PROCEDURE, manual = false, onWait = () => {} }) {
  const mods = kit.modules;
  const steps = mods.map((m, i) => ({ t0: i * PER_MODULE, t1: (i + 1) * PER_MODULE, mod: m }));
  let t = mods.length * PER_MODULE;
  for (const [key, d] of procedure) { steps.push({ t0: t, t1: t + d, key }); t += d; }
  const end = t;
  const gate = steps.find((x) => x.key === 'upload'); // "Wire it yourself": the upload waits for you to press Run (go())
  const st = { t: 0, playing: false, step: -2, fired: -1, manual, waiting: -1, placed: 0, go: false }; // placed: modules wired so far (in order)
  const holdAt = () => (!st.manual ? end : st.placed < mods.length ? st.placed * PER_MODULE + 1.0 : gate && !st.go ? gate.t0 - 0.01 : end); // landed, cable not started; or code ready, not uploaded
  const lift = new THREE.Vector3();

  function pose(instant = false) {
    mods.forEach((m, i) => {
      const t0 = i * PER_MODULE, k = ease(seg(st.t, t0, t0 + 1.0)), c = ease(seg(st.t, t0 + 1.0, t0 + 2.0));
      m.root.visible = st.t >= t0;
      lift.set(m.side * (1 - k) * 90 * MM, ((1 - k) * 70 + Math.sin(Math.PI * k) * 18) * MM, 0); // swoops in from outside and above
      m.root.position.copy(m.home).add(lift);
      for (const tb of m.tubes || []) {
        tb.visible = c > 0;
        tb.geometry.setDrawRange(0, Math.floor((tb.geometry.index.count / 6) * c) * 6);
      }
      for (const pl of m.plugs || []) pl.visible = pl.userData.end === 'mod' ? c > 0 : c >= 1; // module plug only once its cable starts: until then the XH pins stay visible
    });
    const i = st.t >= end ? -1 : steps.findIndex((s) => st.t >= s.t0 && st.t < s.t1);
    if (i !== st.step) {
      st.step = i;
      highlight(i >= 0 && steps[i].mod ? steps[i].mod.root : null);
      onStep(i);
    }
    for (let j = st.fired + 1; j < steps.length && st.t >= steps[j].t0; j++) { if (steps[j].key) act(steps[j].key, instant); st.fired = j; }
  }

  let last = 0;
  function tick(now) {
    if (!st.playing) return;
    const dt = Math.min(0.1, (now - (last || now)) / 1000);
    last = now;
    const stop = holdAt();
    st.t = Math.min(stop, st.t + dt);
    pose();
    if (st.t >= end) st.playing = false;
    else if (st.t >= stop) { st.playing = false; st.waiting = st.placed; onWait(st.placed); } // st.placed === mods.length: waiting for Run
    else requestAnimationFrame(tick);
  }
  const play = () => { if (st.playing) return; st.playing = true; st.waiting = -1; last = 0; requestAnimationFrame(tick); };

  return {
    steps, st,
    get waiting() { return st.waiting; },
    /** start step i (0-based) and play from there; earlier steps count as done (modules wired, procedure applied at once) */
    seek(i) {
      st.t = steps[i]?.t0 ?? 0;
      st.fired = -1;
      st.placed = Math.min(i, mods.length);
      st.go = !!gate && i > steps.indexOf(gate);
      act('reset');
      for (let j = 0; j < i; j++) { if (steps[j].key) act(steps[j].key, true); st.fired = j; }
      pose(); play();
    },
    /** the student plugged module i into the right port: grow its cable, or (instant: the plug was dragged in) show it whole. false when i isn't the one waiting */
    place(i, instant = false) {
      if (st.waiting !== i) return false;
      st.placed = i + 1;
      if (instant) { st.t = steps[i].t1 - 0.05; pose(); }
      play();
      return true;
    },
    /** Run pressed while the build waits at the upload: upload, switch on and run */
    go() { if (st.waiting !== mods.length || !gate) return false; st.go = true; play(); return true; },
    /** "Wire it for me": autoplay from here to the end */
    auto() { st.manual = false; play(); },
    /** jump to the finished, working kit */
    skip() { st.playing = false; st.waiting = -1; st.placed = mods.length; st.t = end; pose(true); },
    stop() { st.playing = false; },
    done: () => st.t >= end,
  };
}
