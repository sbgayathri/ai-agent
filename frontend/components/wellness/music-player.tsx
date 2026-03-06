"use client";

import { useEffect, useRef, useState } from "react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Music, Pause, Play, SkipBack, SkipForward } from "lucide-react";

type Track = {
  id: string;
  name: string;
  frequency: number;
  type: "binaural" | "ambient" | "nature";
};

const TRACKS: Track[] = [
  { id: "calm-waves", name: "Ocean Meditation", frequency: 432, type: "nature" },
  { id: "forest-peace", name: "Forest Serenity", frequency: 528, type: "nature" },
  { id: "deep-focus", name: "Deep Focus", frequency: 40, type: "binaural" },
  { id: "sleep-delta", name: "Sleep Delta Waves", frequency: 3, type: "binaural" },
  { id: "zen-space", name: "Zen Space", frequency: 639, type: "ambient" },
];

export default function MusicPlayer() {
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const lfoRef = useRef<OscillatorNode | null>(null);
  const lfoGainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    return () => stopAudio();
  }, []);

  const playAudio = async () => {
    const track = TRACKS[currentTrack];
    const ctx = audioCtxRef.current || new (window.AudioContext || (window as any).webkitAudioContext)();
    audioCtxRef.current = ctx;
    await ctx.resume();

    // Main oscillator
    const osc = ctx.createOscillator();
    osc.type = track.type === "binaural" ? "sine" : "triangle";
    osc.frequency.value = track.frequency;

    // Gain control
    const gain = ctx.createGain();
    gain.gain.value = volume;

    // LFO for subtle modulation
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.2;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = track.type === "ambient" ? 5 : 2;

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    // Filter for warmth
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = track.type === "binaural" ? 800 : 2000;
    filter.Q.value = 1;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    lfo.start();

    oscillatorRef.current = osc;
    gainRef.current = gain;
    lfoRef.current = lfo;
    lfoGainRef.current = lfoGain;
    setIsPlaying(true);
  };

  const stopAudio = () => {
    try {
      oscillatorRef.current?.stop();
      lfoRef.current?.stop();
    } catch {}
    oscillatorRef.current = null;
    lfoRef.current = null;
    gainRef.current = null;
    lfoGainRef.current = null;
    setIsPlaying(false);
  };

  const togglePlay = () => {
    if (isPlaying) {
      stopAudio();
    } else {
      playAudio();
    }
  };

  const nextTrack = () => {
    stopAudio();
    setCurrentTrack((prev) => (prev + 1) % TRACKS.length);
  };

  const prevTrack = () => {
    stopAudio();
    setCurrentTrack((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  };

  useEffect(() => {
    if (gainRef.current) {
      gainRef.current.gain.value = volume;
    }
  }, [volume]);

  const track = TRACKS[currentTrack];

  return (
    <Card className="p-6 bg-gradient-to-br from-purple-900/20 to-blue-900/20 border-purple-500/20">
      <div className="flex items-center gap-3 mb-4">
        <Music className="w-5 h-5 text-purple-400" />
        <h3 className="text-lg font-medium">Healing Frequencies</h3>
      </div>

      <div className="space-y-4">
        <div className="text-center space-y-2">
          <div className="text-xl font-semibold">{track.name}</div>
          <div className="text-sm text-muted-foreground">
            {track.frequency} Hz • {track.type}
          </div>
        </div>

        <div className="flex items-center justify-center gap-4">
          <Button
            size="icon"
            variant="outline"
            onClick={prevTrack}
            className="rounded-full"
          >
            <SkipBack className="w-4 h-4" />
          </Button>

          <Button
            size="icon"
            className="h-14 w-14 rounded-full"
            onClick={togglePlay}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6" />
            ) : (
              <Play className="w-6 h-6 ml-0.5" />
            )}
          </Button>

          <Button
            size="icon"
            variant="outline"
            onClick={nextTrack}
            className="rounded-full"
          >
            <SkipForward className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex items-center gap-3 px-2">
          <span className="text-xs text-muted-foreground">Volume</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="flex-1"
          />
          <span className="text-xs font-medium w-12">{Math.round(volume * 100)}%</span>
        </div>

        <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto">
          {TRACKS.map((t, idx) => (
            <button
              key={t.id}
              onClick={() => {
                stopAudio();
                setCurrentTrack(idx);
              }}
              className={`p-2 text-left rounded-lg transition-colors ${
                idx === currentTrack
                  ? "bg-primary/20 border border-primary/50"
                  : "hover:bg-muted/50"
              }`}
            >
              <div className="text-sm font-medium">{t.name}</div>
              <div className="text-xs text-muted-foreground">
                {t.frequency} Hz • {t.type}
              </div>
            </button>
          ))}
        </div>
      </div>
    </Card>
  );
}
