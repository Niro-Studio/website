"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type AC = typeof AudioContext;
const SCALE = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2];
const ROOT = 196; // G3

/** Optional generative ambient drone with a soft chime per stop. Muted until the user opts in. */
export function useAmbient() {
  const [on, setOn] = useState(false);
  const onRef = useRef(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const stopTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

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

    ctxRef.current = ctx;
    masterRef.current = master;
    return ctx;
  }, []);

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
      g.linearRampToValueAtTime(0.06, ctx.currentTime + 2.4);
    } else {
      const ctx = ctxRef.current;
      if (!ctx || !masterRef.current) return;
      const g = masterRef.current.gain;
      g.cancelScheduledValues(ctx.currentTime);
      g.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
      stopTimer.current = setTimeout(() => void ctx.suspend(), 1000);
    }
  }, [build]);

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
      void ctxRef.current?.close();
    };
  }, []);

  return { on, toggle, chime };
}
