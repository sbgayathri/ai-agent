"use client";

import { useEffect, useRef, useState } from "react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Play, Pause, Volume2, VolumeX } from "lucide-react";

type Sound = {
  id: string;
  name: string;
  icon: string;
  color: string;
  frequency?: number;
  type: "sine" | "square" | "sawtooth" | "triangle" | "noise";
};

const SOUNDS: Sound[] = [
  { id: "rain", name: "Rain", icon: "🌧️", color: "from-blue-500 to-cyan-500", type: "noise" },
  { id: "forest", name: "Forest", icon: "🌲", color: "from-green-600 to-emerald-500", type: "noise" },
  { id: "ocean", name: "Ocean", icon: "🌊", color: "from-blue-600 to-blue-400", type: "noise" },
  { id: "wind", name: "Wind", icon: "💨", color: "from-slate-500 to-slate-400", type: "noise" },
  { id: "fireplace", name: "Fireplace", icon: "🔥", color: "from-orange-600 to-red-500", type: "noise" },
  { id: "thunder", name: "Thunder", icon: "⚡", color: "from-purple-600 to-violet-500", type: "noise" },
  { id: "stream", name: "Stream", icon: "💧", color: "from-cyan-500 to-blue-500", type: "noise" },
  { id: "bells", name: "Meditation", icon: "🔔", color: "from-amber-500 to-yellow-500", type: "sine" },
];

export default function ORelaxSounds() {
  const [activeSounds, setActiveSounds] = useState<Set<string>>(new Set());
  const [volume, setVolume] = useState(0.3);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainsRef = useRef<Map<string, GainNode>>(new Map());
  const sourcesRef = useRef<Map<string, AudioBufferSourceNode | OscillatorNode>>(new Map());
  const filtersRef = useRef<Map<string, BiquadFilterNode>>(new Map());

  useEffect(() => {
    return () => stopAllSounds();
  }, []);

  useEffect(() => {
    if (gainsRef.current.size > 0) {
      gainsRef.current.forEach((gain) => {
        gain.gain.value = volume;
      });
    }
  }, [volume]);

  const createNoiseBuffer = (ctx: AudioContext): AudioBuffer => {
    const bufferSize = 2 * ctx.sampleRate;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  };

  const playSound = async (soundId: string) => {
    const ctx = audioCtxRef.current || new (window.AudioContext || (window as any).webkitAudioContext)();
    audioCtxRef.current = ctx;
    await ctx.resume();

    if (sourcesRef.current.has(soundId)) return;

    const gain = ctx.createGain();
    gain.gain.value = volume;
    gain.connect(ctx.destination);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 2000;
    filter.connect(gain);

    const sound = SOUNDS.find((s) => s.id === soundId);
    if (!sound) return;

    let source: AudioBufferSourceNode | OscillatorNode;

    if (sound.type === "noise") {
      const buffer = createNoiseBuffer(ctx);
      source = ctx.createBufferSource();
      (source as AudioBufferSourceNode).buffer = buffer;
      (source as AudioBufferSourceNode).loop = true;

      // Customize noise characteristics per sound
      if (soundId === "rain") {
        filter.frequency.value = 4000;
      } else if (soundId === "forest") {
        filter.frequency.value = 1500;
      } else if (soundId === "ocean") {
        filter.frequency.value = 800;
      } else if (soundId === "wind") {
        filter.frequency.value = 3000;
      } else if (soundId === "fireplace") {
        filter.frequency.value = 1200;
      } else if (soundId === "thunder") {
        filter.frequency.value = 2500;
      } else if (soundId === "stream") {
        filter.frequency.value = 2500;
      }

      source.connect(filter);
      source.start();
    } else if (sound.type === "sine") {
      source = ctx.createOscillator();
      (source as OscillatorNode).type = "sine";
      (source as OscillatorNode).frequency.value = 432; // Healing frequency

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.5;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 50;
      lfo.connect(lfoGain);
      lfoGain.connect((source as OscillatorNode).frequency);

      source.connect(filter);
      source.start();
      lfo.start();
    }

    gainsRef.current.set(soundId, gain);
    sourcesRef.current.set(soundId, source);
    filtersRef.current.set(soundId, filter);

    setActiveSounds((prev) => new Set([...prev, soundId]));
  };

  const stopSound = (soundId: string) => {
    const source = sourcesRef.current.get(soundId);
    if (source) {
      try {
        source.stop();
      } catch {}
      sourcesRef.current.delete(soundId);
    }
    gainsRef.current.delete(soundId);
    filtersRef.current.delete(soundId);
    setActiveSounds((prev) => {
      const next = new Set(prev);
      next.delete(soundId);
      return next;
    });
  };

  const toggleSound = async (soundId: string) => {
    if (activeSounds.has(soundId)) {
      stopSound(soundId);
    } else {
      await playSound(soundId);
    }
  };

  const stopAllSounds = () => {
    sourcesRef.current.forEach((source) => {
      try {
        source.stop();
      } catch {}
    });
    sourcesRef.current.clear();
    gainsRef.current.clear();
    filtersRef.current.clear();
    setActiveSounds(new Set());
    setIsPlaying(false);
  };

  const toggleMasterPlay = async () => {
    if (isPlaying) {
      stopAllSounds();
    } else {
      await playSound("rain");
      setIsPlaying(true);
    }
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-slate-900 via-slate-950 to-black text-white border-slate-800">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold">O Relax</h3>
            <p className="text-sm text-slate-400">Ambient soundscapes for relaxation</p>
          </div>
          <Button
            size="lg"
            className="rounded-full h-16 w-16"
            onClick={toggleMasterPlay}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6" />
            ) : (
              <Play className="w-6 h-6 ml-1" />
            )}
          </Button>
        </div>

        {/* Volume Control */}
        <div className="flex items-center gap-3 px-2">
          <VolumeX className="w-4 h-4 text-slate-500" />
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="flex-1"
          />
          <Volume2 className="w-4 h-4 text-slate-500" />
          <span className="text-sm font-medium w-12 text-right">{Math.round(volume * 100)}%</span>
        </div>

        {/* Sound Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {SOUNDS.map((sound) => (
            <button
              key={sound.id}
              onClick={() => toggleSound(sound.id)}
              className={`p-4 rounded-lg transition-all duration-200 flex flex-col items-center gap-2 text-center ${
                activeSounds.has(sound.id)
                  ? `bg-gradient-to-br ${sound.color} scale-105 shadow-lg shadow-${sound.color.split(" ")[1]}/50`
                  : "bg-slate-800 hover:bg-slate-700"
              }`}
            >
              <span className="text-3xl">{sound.icon}</span>
              <span className="text-xs font-medium">{sound.name}</span>
            </button>
          ))}
        </div>

        {/* Active Sounds Info */}
        <div className="flex flex-wrap gap-2 mt-4 text-sm">
          {activeSounds.size > 0 && (
            <>
              <span className="text-slate-400">Playing:</span>
              {Array.from(activeSounds).map((id) => {
                const sound = SOUNDS.find((s) => s.id === id);
                return (
                  <span key={id} className="bg-slate-700 px-2 py-1 rounded text-slate-100">
                    {sound?.name}
                  </span>
                );
              })}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="text-xs text-slate-500 border-t border-slate-800 pt-4">
          Mix multiple sounds for your perfect ambience. Sounds fade naturally for a calming experience.
        </div>
      </div>
    </Card>
  );
}
