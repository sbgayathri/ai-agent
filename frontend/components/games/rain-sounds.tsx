"use client";

import { useEffect, useRef, useState } from "react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Cloud, Volume2, VolumeX } from "lucide-react";

type Raindrop = {
  id: number;
  x: number;
  y: number;
  speed: number;
  length: number;
  opacity: number;
};

export default function RainSounds() {
  const [drops, setDrops] = useState<Raindrop[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [intensity, setIntensity] = useState(50);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const noiseRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    initRain();
    rafRef.current = requestAnimationFrame(animateRain);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      stopSound();
    };
  }, []);

  useEffect(() => {
    if (gainRef.current) {
      gainRef.current.gain.value = (intensity / 100) * 0.3;
    }
  }, [intensity]);

  const initRain = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  };

  const animateRain = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    ctx.fillStyle = "rgba(15, 23, 42, 0.1)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    setDrops((prev) => {
      let updated = prev
        .map((drop) => ({
          ...drop,
          y: drop.y + drop.speed,
          opacity: drop.opacity * 0.98,
        }))
        .filter((drop) => drop.y < canvas.height && drop.opacity > 0.1);

      // Add new drops based on intensity
      const newDropCount = Math.floor(intensity / 10);
      for (let i = 0; i < newDropCount; i++) {
        if (Math.random() > 0.7) {
          updated.push({
            id: Date.now() + Math.random(),
            x: Math.random() * canvas.width,
            y: -10,
            speed: 4 + Math.random() * 6,
            length: 15 + Math.random() * 15,
            opacity: 0.3 + Math.random() * 0.7,
          });
        }
      }

      return updated;
    });

    drops.forEach((drop) => {
      ctx.beginPath();
      ctx.strokeStyle = `rgba(147, 197, 253, ${drop.opacity})`;
      ctx.lineWidth = 1.5;
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x, drop.y + drop.length);
      ctx.stroke();
    });

    rafRef.current = requestAnimationFrame(animateRain);
  };

  const startSound = async () => {
    const ctx = audioCtxRef.current || new (window.AudioContext || (window as any).webkitAudioContext)();
    audioCtxRef.current = ctx;
    await ctx.resume();

    const bufferSize = 2 * ctx.sampleRate;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1200;

    const gain = ctx.createGain();
    gain.gain.value = (intensity / 100) * 0.3;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start();
    noiseRef.current = noise;
    gainRef.current = gain;
    setIsPlaying(true);
  };

  const stopSound = () => {
    try {
      noiseRef.current?.stop();
    } catch {}
    noiseRef.current = null;
    gainRef.current = null;
    setIsPlaying(false);
  };

  return (
    <Card className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Cloud className="w-5 h-5 text-blue-400" />
          <span className="text-sm text-muted-foreground">Calming Rain</span>
        </div>
        <Button
          size="sm"
          variant={isPlaying ? "default" : "outline"}
          onClick={isPlaying ? stopSound : startSound}
        >
          {isPlaying ? (
            <>
              <VolumeX className="w-4 h-4 mr-2" />
              Stop
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 mr-2" />
              Play
            </>
          )}
        </Button>
      </div>

      <canvas
        ref={canvasRef}
        className="w-full h-80 rounded-lg bg-gradient-to-b from-slate-900 to-slate-800"
      />

      <div className="flex items-center gap-3">
        <span className="text-xs text-muted-foreground">Intensity</span>
        <input
          type="range"
          min="10"
          max="100"
          value={intensity}
          onChange={(e) => setIntensity(Number(e.target.value))}
          className="flex-1"
        />
        <span className="text-xs font-medium w-12">{intensity}%</span>
      </div>
    </Card>
  );
}
