"use client";

import { useEffect, useRef } from "react";
import { Card } from "../ui/card";

type Blob = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  hue: number;
};

export default function FlowSplash() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const blobsRef = useRef<Blob[]>([]);
  const rafRef = useRef<number | null>(null);

  const resize = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
  };

  const addBlobs = (x: number, y: number) => {
    const count = 12;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.3 + Math.random() * 1.2;
      blobsRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 18 + Math.random() * 22,
        life: 1,
        hue: 180 + Math.random() * 120,
      });
    }
  };

  const tick = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "rgba(5, 10, 18, 0.08)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    blobsRef.current = blobsRef.current
      .map((b) => {
        const friction = 0.98;
        const gravity = 0.0025;
        const nx = b.x + b.vx;
        const ny = b.y + b.vy;
        return {
          ...b,
          x: nx,
          y: ny,
          vx: b.vx * friction,
          vy: b.vy * friction + gravity,
          radius: b.radius * 0.992,
          life: b.life - 0.006,
        };
      })
      .filter((b) => b.life > 0 && b.radius > 1);

    blobsRef.current.forEach((b) => {
      const gradient = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.radius);
      gradient.addColorStop(0, `hsla(${b.hue}, 80%, 70%, ${b.life * 0.8})`);
      gradient.addColorStop(1, `hsla(${b.hue}, 80%, 60%, 0)`);
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
    });

    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    resize();
    rafRef.current = requestAnimationFrame(tick);
    const handleResize = () => resize();
    window.addEventListener("resize", handleResize);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handlePointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left);
      const y = (e.clientY - rect.top);
      addBlobs(x, y);
    };

    canvas.addEventListener("pointermove", handlePointer);
    canvas.addEventListener("pointerdown", handlePointer);

    return () => {
      canvas.removeEventListener("pointermove", handlePointer);
      canvas.removeEventListener("pointerdown", handlePointer);
    };
  }, []);

  return (
    <Card className="p-0 overflow-hidden rounded-xl">
      <canvas ref={canvasRef} className="w-full h-[620px] bg-[#070a0f]" aria-label="Relaxing flow canvas" />
    </Card>
  );
}
