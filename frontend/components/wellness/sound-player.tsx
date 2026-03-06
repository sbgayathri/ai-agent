"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";

type Mode = "melody" | "ocean";

export default function SoundPlayer({ mode, src }: { mode: Mode; src?: string }) {
  const [playing, setPlaying] = useState(false);
  const playingRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<{ oscillator?: OscillatorNode; gain?: GainNode; noise?: AudioBufferSourceNode; filter?: BiquadFilterNode } | null>(null);
  const [volume, setVolume] = useState(0.25);

  useEffect(() => {
    return () => stop();
  }, []);

  async function start() {
    // If an audio file src is provided, prefer it
    if (src) {
      if (!audioRef.current) {
        audioRef.current = new Audio(src);
        audioRef.current.loop = true;
      }
      audioRef.current.currentTime = 0;
      try { await audioRef.current.play(); } catch {}
      setPlaying(true);
      playingRef.current = true;
      return;
    }

    // Otherwise generate sound via WebAudio
    const ctx = ctxRef.current || new (window.AudioContext || (window as any).webkitAudioContext)();
    ctxRef.current = ctx;

    await ctx.resume().catch(() => {});
    const gain = ctx.createGain();
    gain.gain.value = volume; // bind to volume state
    gain.connect(ctx.destination);

    if (mode === "melody") {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.connect(gain);
      osc.start();

      // Simple melody pattern (C major): frequencies in Hz
      const notes = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25];
      let i = 0;
      const step = () => {
        if (!osc) return;
        const f = notes[i % notes.length];
        osc.frequency.exponentialRampToValueAtTime(f, ctx.currentTime + 0.05);
        i++;
        if (playingRef.current) setTimeout(step, 600);
      };
      nodesRef.current = { oscillator: osc, gain };
      setPlaying(true);
      playingRef.current = true;
      step();
    } else if (mode === "ocean") {
      // White noise through lowpass filter to simulate ocean
      const bufferSize = 2 * ctx.sampleRate;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 800;
      // Add gentle LFO on gain for wave swell
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.2; // slow swell
      lfoGain.gain.value = 0.08; // modulation depth
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      noise.connect(filter);
      filter.connect(gain);
      noise.loop = true;
      noise.start();
      lfo.start();
      nodesRef.current = { noise, filter, gain };
      setPlaying(true);
      playingRef.current = true;
    }
  }

  function stop() {
    setPlaying(false);
    playingRef.current = false;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    const nodes = nodesRef.current;
    if (!nodes) return;
    try { nodes.oscillator?.stop(); } catch {}
    try { nodes.noise?.stop(); } catch {}
    nodes.gain?.disconnect();
    nodes.filter?.disconnect();
    nodesRef.current = null;
    if (ctxRef.current) {
      // Don't close the context (reuse), but stop sounds
    }
  }

  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">{mode === "melody" ? "Calm Melody" : "Ocean Waves"}</div>
        {!playing ? (
          <Button size="sm" onClick={start}>Play</Button>
        ) : (
          <Button size="sm" variant="secondary" onClick={stop}>Stop</Button>
        )}
      </div>
      <div className="flex items-center gap-3">
        <span className="text-xs text-muted-foreground">Volume</span>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(e) => {
            const v = parseFloat(e.target.value);
            setVolume(v);
            if (nodesRef.current?.gain) nodesRef.current.gain.gain.value = v;
          }}
          className="w-40"
        />
        <Button size="sm" variant="outline" onClick={async () => {
          const ctx = ctxRef.current || new (window.AudioContext || (window as any).webkitAudioContext)();
          ctxRef.current = ctx;
          await ctx.resume().catch(() => {});
        }}>Fix Audio (Resume)</Button>
      </div>
    </Card>
  );
}
