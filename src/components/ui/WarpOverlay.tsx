import { useEffect, useRef } from "react";
import { useExplorer } from "../../store/useExplorer";

/** Hyperspace star-streak effect drawn on a 2D canvas over the scene during warps. */
export function WarpOverlay() {
  const warping = useExplorer((s) => s.warping);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!warping || !canvas.current) return;
    const c = canvas.current;
    const ctx = c.getContext("2d")!;
    const dpr = Math.min(2, window.devicePixelRatio);
    c.width = innerWidth * dpr;
    c.height = innerHeight * dpr;
    const cx = c.width / 2;
    const cy = c.height / 2;
    const stars = Array.from({ length: 700 }, () => ({
      a: Math.random() * Math.PI * 2,
      r: Math.random() * 40 * dpr,
      v: 0.5 + Math.random() * 1.5,
      hue: 190 + Math.random() * 60,
    }));
    const start = performance.now();
    let raf = 0;
    const draw = (now: number) => {
      const t = (now - start) / 2200;
      const accel = Math.pow(Math.min(t, 1), 2.2) * 90 + 2;
      ctx.fillStyle = `rgba(2,3,10,${0.25})`;
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.globalCompositeOperation = "lighter";
      for (const s of stars) {
        const r0 = s.r;
        s.r += s.v * accel * dpr;
        const x0 = cx + Math.cos(s.a) * r0;
        const y0 = cy + Math.sin(s.a) * r0;
        const x1 = cx + Math.cos(s.a) * s.r;
        const y1 = cy + Math.sin(s.a) * s.r;
        ctx.strokeStyle = `hsla(${s.hue},90%,${70 + Math.min(t, 1) * 25}%,${0.35 + t * 0.6})`;
        ctx.lineWidth = (1 + t * 2) * dpr;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
        if (s.r > Math.max(c.width, c.height)) s.r = Math.random() * 30 * dpr;
      }
      ctx.globalCompositeOperation = "source-over";
      if (t > 0.82) {
        ctx.fillStyle = `rgba(220,240,255,${Math.min(1, (t - 0.82) / 0.18)})`;
        ctx.fillRect(0, 0, c.width, c.height);
      }
      if (t < 1.05) raf = requestAnimationFrame(draw);
    };
    ctx.clearRect(0, 0, c.width, c.height);
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [warping]);

  return <canvas ref={canvas} className={`warp ${warping ? "on" : ""}`} />;
}
