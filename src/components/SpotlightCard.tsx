"use client";
import { useRef } from "react";

type Props = React.HTMLAttributes<HTMLDivElement> & {
  dark?: boolean;
<<<<<<< HEAD
  as?: keyof React.JSX.IntrinsicElements;
=======
  as?: keyof JSX.IntrinsicElements;
>>>>>>> origin/main
};

export default function SpotlightCard({ children, className = "", dark, as, ...rest }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  function onMove(e: React.MouseEvent) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--x", `${e.clientX - r.left}px`);
    el.style.setProperty("--y", `${e.clientY - r.top}px`);
  }
  const Tag = (as || "div") as any;
  return (
    <Tag
      ref={ref as any}
      onMouseMove={onMove}
      className={`spotlight ${dark ? "spotlight-dark" : ""} ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}
