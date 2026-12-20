"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type AC = typeof AudioContext;
const SCALE = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2];
const ROOT = 196; // G3

const sat = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** Per-scene loudness: beach, mountain wind, city traffic. */
const LEVEL = [0.34, 0.3, 0.3];

function noiseBuffer(ctx: AudioContext, brown: boolean) {
  const len = ctx.sampleRate * 4;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (brown) {
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.5;
    } else d[i] = w;
  }
  return buf;
}

/** Optional generative ambience: a soft drone, plus a beach, mountain wind and city traffic bed that crossfade with the camera. Muted until the user opts in. */
export function useAmbient() {
  const [on, setOn] = useState(false);
  const onRef = useRef(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const stopTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const sceneRef = useRef<{ gains: GainNode[]; master: GainNode } | null>(null);
  const wRef = useRef([1, 0, 0]);
  const camRef = useRef({ cam: 0, land: 0 });
  const carTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const build = useCallback(() => {
    const Ctor: AC | undefined =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: AC }).webkitAudioContext;
    if (!Ctor) return null;
    const ctx = new Ctor();
    const master = ctx.createGain();
    master.gain.value = 0;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420;
    filter.connect(master);
    master.connect(ctx.destination);

    [55, 82.41, 110, 164.81].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = freq;
      osc.detune.value = (i - 1.5) * 5;
      const g = ctx.createGain();
      g.gain.value = [0.5, 0.35, 0.22, 0.12][i];
      osc.connect(g).connect(filter);
      osc.start();
    });
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain).connect(filter.frequency);
    lfo.start();

    // ---- scene beds: 0 beach, 1 mountain wind, 2 city traffic ----
    const white = noiseBuffer(ctx, false);
    const brown = noiseBuffer(ctx, true);
    const sceneMaster = ctx.createGain();
    sceneMaster.gain.value = 0;
    sceneMaster.connect(ctx.destination);
    const gains = [0, 1, 2].map(() => {
      const g = ctx.createGain();
      g.gain.value = 0;
      g.connect(sceneMaster);
      return g;
    });
    const src = (buf: AudioBuffer) => {
      const n = ctx.createBufferSource();
      n.buffer = buf;
      n.loop = true;
      n.loopStart = 0;
      n.start(0, Math.random() * 3);
      return n;
    };
    const mod = (hz: number, depth: number, target: AudioParam) => {
      const o = ctx.createOscillator();
      o.frequency.value = hz;
      const g = ctx.createGain();
      g.gain.value = depth;
      o.connect(g).connect(target);
      o.start();
    };
    // beach: waves swell and recede, with a hiss of foam
    {
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 650;
      mod(0.11, 380, lp.frequency);
      const swell = ctx.createGain();
      swell.gain.value = 0.55;
      mod(0.11, 0.42, swell.gain);
      src(brown).connect(lp).connect(swell).connect(gains[0]);
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 2600;
      const foam = ctx.createGain();
      foam.gain.value = 0.035;
      mod(0.11, 0.03, foam.gain);
      src(white).connect(hp).connect(foam).connect(gains[0]);
    }
    // mountain: slow gusts through a moving band, with a faint whistle
    {
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 480;
      bp.Q.value = 0.7;
      mod(0.06, 220, bp.frequency);
      mod(0.17, 90, bp.frequency);
      const gust = ctx.createGain();
      gust.gain.value = 0.7;
      mod(0.05, 0.35, gust.gain);
      src(white).connect(bp).connect(gust).connect(gains[1]);
      const wh = ctx.createBiquadFilter();
      wh.type = "bandpass";
      wh.frequency.value = 1250;
      wh.Q.value = 9;
      mod(0.08, 260, wh.frequency);
      const whg = ctx.createGain();
      whg.gain.value = 0.05;
      mod(0.05, 0.04, whg.gain);
      src(white).connect(wh).connect(whg).connect(gains[1]);
    }
    // city: low rumble of distant traffic, plus passing cars
    {
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 220;
      const rg = ctx.createGain();
      rg.gain.value = 1;
      src(brown).connect(lp).connect(rg).connect(gains[2]);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 800;
      bp.Q.value = 0.5;
      const mg = ctx.createGain();
      mg.gain.value = 0.05;
      src(white).connect(bp).connect(mg).connect(gains[2]);
    }
    sceneRef.current = { gains, master: sceneMaster };
    const car = () => {
      if (wRef.current[2] < 0.15 || !onRef.current) return;
      const t = ctx.currentTime;
      const dur = 3 + Math.random() * 3;
      const dir = Math.random() < 0.5 ? -1 : 1;
      const n = ctx.createBufferSource();
      n.buffer = white;
      n.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = "bandpass";
      f.Q.value = 1.4;
      const base = 260 + Math.random() * 120;
      f.frequency.setValueAtTime(base, t);
      f.frequency.linearRampToValueAtTime(base * 3.2, t + dur * 0.48);
      f.frequency.linearRampToValueAtTime(base * 1.4, t + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.5, t + dur * 0.48);
      g.gain.linearRampToValueAtTime(0.0001, t + dur);
      let out: AudioNode = g;
      if (ctx.createStereoPanner) {
        const pan = ctx.createStereoPanner();
        pan.pan.setValueAtTime(-0.8 * dir, t);
        pan.pan.linearRampToValueAtTime(0.8 * dir, t + dur);
        g.connect(pan);
        out = pan;
      }
      n.connect(f).connect(g);
      out.connect(gains[2]);
      n.start(t, Math.random() * 3);
      n.stop(t + dur + 0.1);
      if (Math.random() < 0.18) {
        const ht = t + dur * (0.2 + Math.random() * 0.5);
        const hg = ctx.createGain();
        hg.gain.setValueAtTime(0.0001, ht);
        hg.gain.linearRampToValueAtTime(0.05, ht + 0.03);
        hg.gain.setValueAtTime(0.05, ht + 0.3);
        hg.gain.linearRampToValueAtTime(0.0001, ht + 0.38);
        const hl = ctx.createBiquadFilter();
        hl.type = "lowpass";
        hl.frequency.value = 900;
        hl.connect(hg).connect(gains[2]);
        for (const fq of [392, 494]) {
          const o = ctx.createOscillator();
          o.type = "triangle";
          o.frequency.value = fq;
          o.connect(hl);
          o.start(ht);
          o.stop(ht + 0.4);
        }
      }
    };
    const schedule = () => {
      car();
      carTimer.current = setTimeout(schedule, 1800 + Math.random() * 4200);
    };
    carTimer.current = setTimeout(schedule, 2500);

    ctxRef.current = ctx;
    masterRef.current = master;
    return ctx;
  }, []);

  const apply = useCallback(() => {
    const ctx = ctxRef.current;
    const sc = sceneRef.current;
    if (!ctx || !sc) return;
    const { cam, land } = camRef.current;
    const quiet = 1 - sat(land * 1.4) * 0.75;
    const t = ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      // equal-power crossfade between neighbouring scenes
      const w = Math.sqrt(sat(1 - Math.abs(cam - i)));
      wRef.current[i] = w;
      sc.gains[i].gain.setTargetAtTime(w * LEVEL[i] * quiet, t, 0.18);
    }
  }, []);

  /** Drive the scene beds from the eased camera (0..2) and how far the landing page has covered the stage (0..1). */
  const follow = useCallback(
    (cam: number, land?: number) => {
      camRef.current.cam = cam;
      if (land !== undefined) camRef.current.land = land;
      apply();
    },
    [apply],
  );

  const toggle = useCallback(() => {
    const next = !onRef.current;
    onRef.current = next;
    setOn(next);
    clearTimeout(stopTimer.current);
    if (next) {
      const ctx = ctxRef.current ?? build();
      if (!ctx || !masterRef.current) return;
      void ctx.resume();
      const g = masterRef.current.gain;
      g.cancelScheduledValues(ctx.currentTime);
      g.linearRampToValueAtTime(0.04, ctx.currentTime + 2.4);
      const sm = sceneRef.current?.master.gain;
      if (sm) {
        sm.cancelScheduledValues(ctx.currentTime);
        sm.linearRampToValueAtTime(1, ctx.currentTime + 2.4);
      }
      apply();
    } else {
      const ctx = ctxRef.current;
      if (!ctx || !masterRef.current) return;
      const g = masterRef.current.gain;
      g.cancelScheduledValues(ctx.currentTime);
      g.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
      const sm = sceneRef.current?.master.gain;
      if (sm) {
        sm.cancelScheduledValues(ctx.currentTime);
        sm.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
      }
      stopTimer.current = setTimeout(() => void ctx.suspend(), 1000);
    }
  }, [build, apply]);

  const chime = useCallback((stop: number) => {
    const ctx = ctxRef.current;
    if (!onRef.current || !ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.value = ROOT * SCALE[stop % SCALE.length] * 2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.045, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 2.3);
  }, []);

  useEffect(() => {
    return () => {
      clearTimeout(stopTimer.current);
      clearTimeout(carTimer.current);
      void ctxRef.current?.close();
    };
  }, []);

  return { on, toggle, chime, follow };
}
