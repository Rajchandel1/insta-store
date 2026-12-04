"use client";
import { useEffect, useState } from "react";

const COLORS = ["#A5B4FC", "#6366F1", "#FBCFE8", "#FDE68A", "#A7F3D0", "#FCA5A5", "#C7D2FE"];

export default function Confetti({ count = 80, duration = 4500 }: { count?: number; duration?: number }) {
  const [bits, setBits] = useState<Array<{ id: number; left: number; dx: number; dur: number; rot: number; color: string; shape: number; delay: number }>>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const arr = Array.from({ length: count }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      dx: (Math.random() - 0.5) * 240,
      dur: 3 + Math.random() * 3,
      rot: 360 + Math.random() * 720,
      color: COLORS[i % COLORS.length],
      shape: i % 3,
      delay: Math.random() * 600,
    }));
    setBits(arr);
    const t = setTimeout(() => setBits([]), duration + 1500);
    return () => clearTimeout(t);
  }, [count, duration]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {bits.map((b) => (
        <span
          key={b.id}
          className="confetti-bit"
          style={{
            left: `${b.left}%`,
            background: b.color,
            ["--dx" as any]: `${b.dx}px`,
            ["--rot" as any]: `${b.rot}deg`,
            ["--dur" as any]: `${b.dur}s`,
            animationDelay: `${b.delay}ms`,
            borderRadius: b.shape === 0 ? "2px" : b.shape === 1 ? "999px" : "4px 12px",
            width: b.shape === 1 ? 8 : 10,
            height: b.shape === 1 ? 8 : 14,
            opacity: 0.95,
          }}
        />
      ))}
    </div>
  );
}
