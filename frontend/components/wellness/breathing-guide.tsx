"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { Progress } from "../../components/ui/progress";

export type BreathingPreset = {
  id: string;
  name: string;
  inhale: number;
  hold: number;
  exhale: number;
  cycles: number;
};

const defaultPresets: BreathingPreset[] = [
  { id: "box", name: "Box Breathing", inhale: 4, hold: 4, exhale: 4, cycles: 6 },
  { id: "478", name: "4-7-8", inhale: 4, hold: 7, exhale: 8, cycles: 6 },
  { id: "calm", name: "Calm Inhale", inhale: 5, hold: 2, exhale: 7, cycles: 6 },
];

type Phase = "inhale" | "hold" | "exhale" | "done";

export default function BreathingGuide({ presets = defaultPresets }: { presets?: BreathingPreset[] }) {
  const [selected, setSelected] = useState<BreathingPreset>(presets[0]);
  const [phase, setPhase] = useState<Phase>("inhale");
  const [running, setRunning] = useState(false);
  const [cycle, setCycle] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const phaseDuration = useMemo(() => {
    switch (phase) {
      case "inhale":
        return selected.inhale;
      case "hold":
        return selected.hold;
      case "exhale":
        return selected.exhale;
      default:
        return 0;
    }
  }, [phase, selected]);

  useEffect(() => {
    if (!running) return;
    setElapsed(0);
    timerRef.current && clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setElapsed((e) => {
        const next = e + 1;
        if (next >= phaseDuration) {
          // advance phase
          if (phase === "inhale") setPhase("hold");
          else if (phase === "hold") setPhase("exhale");
          else if (phase === "exhale") {
            const nextCycle = cycle + 1;
            if (nextCycle >= selected.cycles) {
              setPhase("done");
              setRunning(false);
            } else {
              setCycle(nextCycle);
              setPhase("inhale");
            }
          }
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => timerRef.current && clearInterval(timerRef.current);
  }, [running, phase, phaseDuration, cycle, selected]);

  function start() {
    setCycle(0);
    setPhase("inhale");
    setRunning(true);
  }
  function stop() {
    setRunning(false);
    setPhase("inhale");
    setElapsed(0);
    setCycle(0);
  }

  const progressPercent = phaseDuration ? Math.min(100, Math.round((elapsed / phaseDuration) * 100)) : 0;

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-3 gap-3">
        {presets.map((p) => (
          <Card key={p.id} className={`p-4 cursor-pointer ${selected.id === p.id ? "ring-2 ring-primary" : ""}`} onClick={() => setSelected(p)}>
            <h3 className="text-lg font-medium">{p.name}</h3>
            <p className="text-sm text-muted-foreground">Inhale {p.inhale}s • Hold {p.hold}s • Exhale {p.exhale}s • {p.cycles} cycles</p>
          </Card>
        ))}
      </div>

      <Card className="p-6 flex flex-col items-center">
        <div className="text-center mb-4">
          <p className="text-sm uppercase tracking-wide text-muted-foreground">Cycle {cycle + 1} / {selected.cycles}</p>
          <h2 className="text-2xl font-semibold capitalize">{phase === "done" ? "Completed" : phase}</h2>
        </div>

        {/* Breathing circle animation */}
        <div className="relative h-48 w-48">
          <div className={`rounded-full bg-primary/20 h-48 w-48 transition-transform duration-1000 ease-in-out ${phase === "inhale" ? "scale-110" : phase === "exhale" ? "scale-90" : "scale-100"}`}></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xl font-medium">{elapsed}s / {phaseDuration}s</span>
          </div>
        </div>

        <div className="w-full mt-4">
          <Progress value={progressPercent} />
        </div>

        <div className="mt-4 flex gap-2">
          {!running ? (
            <Button onClick={start} disabled={phase === "done"}>Start</Button>
          ) : (
            <Button variant="destructive" onClick={stop}>Stop</Button>
          )}
          {phase === "done" && <Button variant="secondary" onClick={() => { setPhase("inhale"); setCycle(0); }}>Reset</Button>}
        </div>
      </Card>
    </div>
  );
}
