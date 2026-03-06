"use client";

import { useEffect, useRef, useState } from "react";
import { Card } from "../../components/ui/card";
import { Button } from "../../components/ui/button";

type Bubble = {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  popped?: boolean;
};

type Particle = {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  radius: number;
};

export default function BubblePop({ onBurst }: { onBurst?: () => void }) {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [burstCount, setBurstCount] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const particleIdRef = useRef<number>(0);
  const palette = [
    "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.6), rgba(120,210,255,0.5), rgba(0,180,120,0.35))",
    "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.6), rgba(255,160,200,0.5), rgba(255,90,90,0.35))",
    "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.6), rgba(180,160,255,0.5), rgba(90,90,255,0.35))",
    "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.6), rgba(255,210,160,0.55), rgba(255,140,60,0.35))",
  ];

  function tick() {
    setParticles((prev) =>
      prev
        .map((p) => ({
          ...p,
          x: p.x + p.vx,
          y: p.y + p.vy,
          vy: p.vy + 0.05,
          life: p.life - 1,
          radius: p.radius * 0.985,
        }))
        .filter((p) => p.life > 0 && p.radius > 0.6)
    );

    rafRef.current = requestAnimationFrame(tick);
  }

  function initBubbles() {
    const width = containerRef.current?.clientWidth || 600;
    const height = containerRef.current?.clientHeight || 400;
    const list: Bubble[] = [];
    for (let i = 0; i < 14; i++) {
      list.push({
        id: i,
        x: Math.random() * (width - 40) + 20,
        y: height - Math.random() * height,
        size: Math.random() * 38 + 26,
        color: palette[Math.floor(Math.random() * palette.length)],
      });
    }
    setBubbles(list);
  }

  useEffect(() => {
    initBubbles();
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, []);

  function burst(id: number) {
    let centerX = 0;
    let centerY = 0;
    setBubbles((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          centerX = b.x + b.size / 2;
          centerY = b.y + b.size / 2;
          return { ...b, popped: true };
        }
        return b;
      })
    );
    const newParticles: Particle[] = [];
    const count = 18;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 2.5 + Math.random() * 2.2;
      newParticles.push({
        id: particleIdRef.current++,
        x: centerX,
        y: centerY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.8,
        life: 60,
        radius: 4 + Math.random() * 3,
      });
    }
    setParticles((p) => p.concat(newParticles));
    setBurstCount(prev => prev + 1);
    onBurst?.();
  }

  useEffect(() => {
    if (bubbles.length === 0) return;
    if (bubbles.every((b) => b.popped)) {
      const timer = setTimeout(() => {
        initBubbles();
        setBurstCount(0);
      }, 750);
      return () => clearTimeout(timer);
    }
  }, [bubbles]);

  // Continuous flow; no controls

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm text-muted-foreground">Tap a bubble to release your emotions.</div>
        <div className="text-sm font-medium text-primary">
          {burstCount > 0 && `${burstCount} bubble${burstCount > 1 ? 's' : ''} popped`}
        </div>
      </div>
      <div
        ref={containerRef}
        className="relative h-96 w-full overflow-hidden rounded-md"
        style={{
          background: "radial-gradient(circle at 20% 20%, rgba(40,60,80,0.35), transparent 35%), radial-gradient(circle at 80% 60%, rgba(60,40,80,0.35), transparent 35%), #0b0b0f",
        }}
      >
        {bubbles.map((b) => (
          <button
            key={b.id}
            onClick={() => burst(b.id)}
            className={`absolute rounded-full transition-all duration-200 cursor-pointer ${b.popped ? "opacity-0 scale-150" : "opacity-90 hover:opacity-100 hover:scale-110"}`}
            style={{
              left: b.x,
              top: b.y,
              width: b.size,
              height: b.size,
              background: b.color,
              border: "1px solid rgba(255,255,255,0.4)",
              boxShadow: "inset 0 0 15px rgba(255,255,255,0.6), 0 4px 15px rgba(0,0,0,0.2), 0 0 20px rgba(135,206,250,0.3)",
            }}
            aria-label="bubble"
          />
        ))}
        {particles.map((p) => (
          <div
            key={p.id}
            className="absolute rounded-full"
            style={{
              left: p.x,
              top: p.y,
              width: p.radius * 2,
              height: p.radius * 2,
              background: "rgba(135,206,250,0.7)",
              boxShadow: "0 0 6px rgba(135,206,250,0.6)",
              opacity: Math.max(0, Math.min(1, p.life / 45)),
            }}
            aria-hidden
          />
        ))}
      </div>
    </Card>
  );
}
