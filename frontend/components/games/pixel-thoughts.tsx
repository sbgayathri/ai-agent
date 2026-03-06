"use client";

import { useEffect, useRef, useState } from "react";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Sparkles, Wind, Pause, Play, RotateCcw } from "lucide-react";

const affirmations = [
  "Let go of the tension.",
  "You are safe in this moment.",
  "Let the thought float away.",
  "Breathe in calm, breathe out worry.",
  "You are enough right now.",
];

export default function PixelThoughts() {
  const [thought, setThought] = useState("");
  const [activeThought, setActiveThought] = useState<string | null>(null);
  const [timer, setTimer] = useState(60);
  const [running, setRunning] = useState(false);
  const [hint, setHint] = useState(affirmations[0]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    synthRef.current = typeof window !== "undefined" ? window.speechSynthesis : null;
    return () => stopVoice();
  }, []);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          stopSequence();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  useEffect(() => {
    const id = setInterval(() => {
      setHint(affirmations[Math.floor(Math.random() * affirmations.length)]);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  const startSequence = () => {
    if (!thought.trim()) return;
    setActiveThought(thought.trim());
    setRunning(true);
    setTimer(60);
    speak("Your thought is floating away. Focus on your breath.");
  };

  const stopSequence = () => {
    setRunning(false);
    stopVoice();
  };

  const reset = () => {
    stopSequence();
    setActiveThought(null);
    setThought("");
    setTimer(60);
  };

  const speak = (text: string) => {
    if (!synthRef.current) return;
    synthRef.current.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 0.6;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    synthRef.current.speak(utterance);
  };

  const stopVoice = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }
  };

  return (
    <Card className="p-4 bg-gradient-to-b from-slate-900 via-slate-950 to-black text-slate-100 border-slate-800 shadow-inner">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-300" />
          <div>
            <p className="text-sm font-semibold">Pixel Thoughts</p>
            <p className="text-xs text-slate-400">Send a thought into the cosmos for 60 seconds</p>
          </div>
        </div>
        <Button size="sm" variant="ghost" onClick={reset}>
          <RotateCcw className="w-4 h-4 mr-2" /> Reset
        </Button>
      </div>

      <div className="space-y-3">
        <textarea
          value={thought}
          onChange={(e) => setThought(e.target.value)}
          placeholder="Type what's on your mind..."
          className="w-full h-16 rounded-md bg-slate-800/80 border border-slate-700 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300/50"
          disabled={running}
        />
        <div className="flex items-center gap-3">
          <Button onClick={startSequence} disabled={!thought.trim() || running} className="flex-1">
            Launch thought
          </Button>
          <Button variant="outline" onClick={stopSequence} disabled={!running}>
            <Pause className="w-4 h-4 mr-2" /> Pause
          </Button>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-lg mt-4 h-72 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.08),rgba(0,0,0,0)_45%),radial-gradient(circle_at_20%_20%,rgba(94,234,212,0.08),rgba(0,0,0,0)_35%),radial-gradient(circle_at_80%_30%,rgba(248,250,252,0.08),rgba(0,0,0,0)_35%),#05060a]">
        <div className="absolute inset-0 animate-pulse bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.05),rgba(0,0,0,0)_35%)]" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative w-28 h-28 rounded-full bg-gradient-to-br from-amber-200/70 via-white/80 to-amber-500/60 shadow-[0_0_40px_rgba(251,191,36,0.35)]">
            <div className="absolute inset-2 rounded-full bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.8),rgba(250,204,21,0.6))] blur-[1px]" />
            <div className="absolute inset-0 animate-[ping_2s_infinite] rounded-full border border-amber-200/40" />
          </div>
        </div>
        {activeThought && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center max-w-sm animate-fadeUp text-slate-100 drop-shadow">
              <p className="text-lg font-semibold mb-2">{activeThought}</p>
              <p className="text-sm text-amber-100/90">{hint}</p>
            </div>
          </div>
        )}
        <div className="absolute bottom-4 right-4 text-xs text-amber-100/80 bg-slate-800/50 px-3 py-1 rounded-full border border-slate-700/60">
          {running ? `${timer}s` : "Ready"}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
        <Wind className="w-4 h-4" />
        <span>Focus on the glow for 60 seconds while the thought drifts away.</span>
        <Button variant="ghost" size="sm" onClick={() => speak(hint)} disabled={isSpeaking}>
          {isSpeaking ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />} Hear guidance
        </Button>
      </div>
    </Card>
  );
}
