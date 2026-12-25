/** A single-cylinder engine, built from scratch: each firing is a short low thud with a crack on top, and the revs play them faster. */
export function startEngine() {
  const a = new AudioContext(), rate = a.sampleRate, out = a.createGain(), press = a.createDynamicsCompressor(); out.gain.value = 0; out.connect(press).connect(a.destination); void a.resume();
  const FIRES = 16, GAP = 1 / 11, len = Math.round(FIRES * GAP * rate);      // idle: about 1300 rpm, one bang every second turn
  const loop = (fill: (d: Float32Array) => void, n = len) => { const b = a.createBuffer(1, n, rate); fill(b.getChannelData(0)); const s = a.createBufferSource(); s.buffer = b; s.loop = true; return s; };
  const bang = loop((d) => {
    for (let k = 0; k < FIRES; k++) {
      const at = Math.round((k + (Math.random() - 0.5) * 0.05) * GAP * rate), hard = 0.82 + Math.random() * 0.3, low = 62 + Math.random() * 5; let soft = 0;
      for (let i = 0; i < rate * 0.16; i++) {
        const t = i / rate, body = Math.sin(6.283 * (low * t + 26 * (1 - Math.exp(-t * 42)) / 42)) * Math.exp(-t * 25), ring = Math.sin(6.283 * 148 * t + 0.6) * Math.exp(-t * 40) * 0.5; soft += (Math.random() * 2 - 1 - soft) * 0.22;
        d[(((at + i) % len) + len) % len] += hard * Math.min(1, t * 900) * (body + ring + soft * Math.exp(-t * 58) * 0.9);
      }
    }
    let top = 0; for (const v of d) top = Math.max(top, Math.abs(v)); for (let i = 0; i < d.length; i++) d[i] = Math.tanh((d[i] / top) * 1.7) * 0.8;
  });
  const hiss = (slow: number, gain: number) => loop((d) => { let v = 0; for (let i = 0; i < d.length; i++) { v += (Math.random() * 2 - 1 - v) * slow; d[i] = v * gain; } }, rate * 3);
  const muffler = a.createBiquadFilter(), engine = a.createGain(), wind = hiss(0.06, 3), wf = a.createBiquadFilter(), wg = a.createGain(), chain = hiss(0.7, 0.5), cf = a.createBiquadFilter(), cg = a.createGain();
  muffler.type = 'lowpass'; muffler.frequency.value = 420; muffler.Q.value = 0.8; engine.gain.value = 0; bang.connect(muffler).connect(engine).connect(out);
  wf.type = 'bandpass'; wf.frequency.value = 380; wg.gain.value = 0; wind.connect(wf).connect(wg).connect(out); cf.type = 'bandpass'; cf.frequency.value = 2300; cf.Q.value = 1.6; cg.gain.value = 0; chain.connect(cf).connect(cg).connect(out);
  bang.start(); wind.start(); chain.start(); const t0 = a.currentTime; out.gain.setValueAtTime(0, t0); out.gain.linearRampToValueAtTime(0.9, t0 + 0.1);
  // The starter motor turns it over, then it catches
  const crank = a.createOscillator(), gate = a.createGain(), wob = a.createOscillator(), wobble = a.createGain(), dull = a.createBiquadFilter(); crank.type = 'sawtooth'; crank.frequency.setValueAtTime(150, t0); crank.frequency.linearRampToValueAtTime(215, t0 + 0.6); dull.type = 'lowpass'; dull.frequency.value = 900; wob.frequency.value = 11; wobble.gain.value = 0.05; gate.gain.setValueAtTime(0.09, t0); gate.gain.setValueAtTime(0.09, t0 + 0.55); gate.gain.linearRampToValueAtTime(0, t0 + 0.68); wob.connect(wobble).connect(gate.gain); crank.connect(dull).connect(gate).connect(out); crank.start(t0); wob.start(t0); crank.stop(t0 + 0.7); wob.stop(t0 + 0.7);
  const born = t0 + 0.6; let revs = 1, blip = 1;
  return {
    /** speed 0..1 from the scroll, live 1 on the road and 0 once parked or out of view */
    drive(speed: number, live: number, dt: number) {
      const t = a.currentTime, on = t > born ? 1 : 0; if (!on) return;
      blip *= Math.exp(-dt * 1.7); const want = 1 + 2.1 * Math.min(1, speed) + 1.7 * blip; revs += (want - revs) * (1 - Math.exp(-dt * (want > revs ? 7 : 2.6))); const load = Math.min(1, (revs - 1) / 2.2);
      bang.playbackRate.setTargetAtTime(revs, t, 0.03); muffler.frequency.setTargetAtTime(380 + load * 1500, t, 0.05); engine.gain.setTargetAtTime((0.5 + load * 0.42) * live, t, 0.08);
      wf.frequency.setTargetAtTime(320 + speed * 700, t, 0.2); wg.gain.setTargetAtTime((0.04 + Math.min(1, speed) * 0.34) * live, t, 0.25); cg.gain.setTargetAtTime(load * 0.05 * live, t, 0.1);
    },
    rev() { blip = 1; },
    stop() { out.gain.cancelScheduledValues(a.currentTime); out.gain.setTargetAtTime(0, a.currentTime, 0.12); setTimeout(() => void a.close(), 700); },
  };
}
export type Engine = ReturnType<typeof startEngine>;
