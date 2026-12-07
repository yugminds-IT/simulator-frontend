// Sounds for the Scratch lessons, made with Web Audio (no audio files): a small library of original synth sounds, the
// sprite's volume (0–100) and pitch effect (10 = one semitone, which also changes the speed, as in the Studio),
// edits (louder, softer, faster, slower, reverse) and recordings from the microphone (played from a local blob URL).

/** a sound: notes [[from Hz, to Hz, start s, length s, wave]]. Original sounds, named like the kinds of sounds in the library */
export const LIB = {
  Pop: [[700, 180, 0, 0.14, 'sine']],
  Chime: [[1047, 1047, 0, 0.35, 'triangle'], [1319, 1319, 0.12, 0.35, 'triangle'], [1568, 1568, 0.24, 0.5, 'triangle']],
  Drum: [[150, 50, 0, 0.25, 'sine'], [90, 40, 0.3, 0.25, 'sine']],
  Boing: [[200, 600, 0, 0.18, 'square'], [600, 250, 0.18, 0.3, 'square']],
  Zoom: [[200, 1600, 0, 0.6, 'sawtooth']],
  Laser: [[1800, 200, 0, 0.3, 'square']],
  Tada: [[523, 523, 0, 0.15, 'triangle'], [659, 659, 0.15, 0.15, 'triangle'], [784, 784, 0.3, 0.5, 'triangle']],
  Bell: [[880, 880, 0, 0.9, 'sine'], [1760, 1760, 0, 0.5, 'sine']],
  Croak: [[160, 110, 0, 0.16, 'sawtooth'], [150, 100, 0.2, 0.22, 'sawtooth']],
  'Magic Spell': [[660, 1320, 0, 0.5, 'sine'], [990, 1980, 0.1, 0.5, 'triangle'], [1320, 2640, 0.2, 0.6, 'sine']],
  Birthday: [[523, 523, 0, 0.18, 'triangle'], [659, 659, 0.2, 0.18, 'triangle'], [784, 784, 0.4, 0.18, 'triangle'], [1047, 1047, 0.6, 0.35, 'triangle'], [784, 784, 1, 0.15, 'triangle'], [1047, 1047, 1.2, 0.6, 'triangle']], // a party fanfare
};
let ac = null;
const live = new Set();
const ctx = () => (ac ||= new AudioContext());

/** play a sound. snd: { notes } | { url, dur } (a recording), plus edits { gain, rate, reverse }. sp: { volume, pitch }. → how long it lasts, in ms */
export function playSound(snd, sp = {}) {
  const rate = 2 ** ((sp.pitch || 0) / 120) * (snd.rate || 1), vol = ((sp.volume ?? 100) / 100) * (snd.gain || 1);
  try {
    if (snd.url) {
      const a = new Audio(snd.url);
      a.volume = Math.min(1, vol); a.playbackRate = rate; a.preservesPitch = false; a.play().catch(() => {});
      const it = { stop: () => a.pause() }; live.add(it); a.onended = () => live.delete(it);
      return ((snd.dur || 1) / rate) * 1000;
    }
    const c = ctx(), t0 = c.currentTime + 0.01, notes = snd.reverse ? reversed(snd.notes) : snd.notes;
    let end = 0;
    for (const [f0, f1, at, len, type] of notes) {
      const o = c.createOscillator(), g = c.createGain(), s = t0 + at / rate, e = s + len / rate;
      o.type = type; o.frequency.setValueAtTime(f0 * rate, s); o.frequency.exponentialRampToValueAtTime(f1 * rate, e);
      g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, 0.18 * vol), s + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, e);
      o.connect(g).connect(c.destination); o.start(s); o.stop(e + 0.02);
      const it = { stop: () => { try { o.stop(); } catch { /* already stopped */ } } }; live.add(it); o.onended = () => live.delete(it);
      end = Math.max(end, (at + len) / rate);
    }
    return end * 1000;
  } catch { return 0; } // no audio here: stay quiet
}
const reversed = (notes) => { const T = Math.max(...notes.map(([, , at, len]) => at + len)); return notes.map(([f0, f1, at, len, w]) => [f1, f0, T - at - len, len, w]); };
export const stopAll = () => { live.forEach((x) => x.stop()); live.clear(); };
export const length = (snd) => (snd.url ? snd.dur || 1 : Math.max(...snd.notes.map(([, , at, len]) => at + len))) / (snd.rate || 1);

/** a little waveform picture for the Sounds tab: one bump per note, as wide as it lasts */
export function wave(snd) {
  if (snd.url) return '<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30h200" stroke="#cf63cf" stroke-width="2"/>' + Array.from({ length: 40 }, (_, i) => `<rect x="${i * 5}" y="${30 - (8 + ((i * 37) % 22))}" width="3" height="${2 * (8 + ((i * 37) % 22))}" fill="#cf63cf"/>`).join('') + '</svg>';
  const notes = snd.reverse ? reversed(snd.notes) : snd.notes, T = length({ ...snd, rate: 1 }), h = 26 * Math.min(1.3, snd.gain || 1);
  return `<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30h200" stroke="#e9c3e9" stroke-width="1.5"/>${notes.map(([, , at, len]) => {
    const x = (at / T) * 200, w = (len / T) * 200;
    return `<path d="M${x} 30C${x + w * 0.15} ${30 - h} ${x + w * 0.4} ${30 - h} ${x + w} 30C${x + w * 0.4} ${30 + h} ${x + w * 0.15} ${30 + h} ${x} 30z" fill="#cf63cf" opacity=".8"/>`;
  }).join('')}</svg>`;
}

/** record from the microphone. → { stop() → Promise<{ url, dur }> }; throws when there is no microphone or it is not allowed */
export async function record() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), rec = new MediaRecorder(stream), parts = [], t0 = performance.now();
  rec.ondataavailable = (e) => parts.push(e.data); rec.start();
  return { stop: () => new Promise((ok) => { rec.onstop = () => { stream.getTracks().forEach((t) => t.stop()); ok({ url: URL.createObjectURL(new Blob(parts, { type: rec.mimeType })), dur: (performance.now() - t0) / 1000 }); }; rec.stop(); }) };
}
