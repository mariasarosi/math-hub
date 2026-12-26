"use client";

import { useEffect, useRef } from "react";
import { drawGlowSphere } from "@/lib/glow";
import { usePaused } from "./figures";

/** The glowing sphere. It is drawn in lib/glow.ts; this part only keeps it moving. */
export function GlowSphere({ className }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const time = useRef(8);
  const isPaused = usePaused();

  useEffect(() => {
    const element = canvas.current!;
    const context = element.getContext("2d")!;
    const still = isPaused || matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last = 0;

    const draw = () => drawGlowSphere(context, element.clientWidth, element.clientHeight, time.current);
    const tick = (now: number) => {
      // After a long gap, such as a hidden tab, continue from where it was.
      time.current += last === 0 ? 0 : Math.min(now - last, 50) / 1000;
      last = now;
      draw();
      frame = requestAnimationFrame(tick);
    };

    const resize = new ResizeObserver(() => {
      const sharpness = Math.min(devicePixelRatio, 2);
      element.width = element.clientWidth * sharpness;
      element.height = element.clientHeight * sharpness;
      context.setTransform(sharpness, 0, 0, sharpness, 0, 0);
      draw();
    });
    resize.observe(element);

    // Moves only while it is on the screen.
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting && !still) frame = requestAnimationFrame(tick);
    });
    visible.observe(element);

    return () => {
      resize.disconnect();
      visible.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [isPaused]);

  return <canvas ref={canvas} className={className} aria-hidden="true" />;
}
