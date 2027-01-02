import { useEffect, useRef } from 'react';

const CAMERA_DISTANCE = 3.2;
const SPHERE_TILT = 0.42;
const SPHERE_SPIN = 0.00016;
const SPHERE_RADIUS = 0.72;

const RINGS = [
  { tiltX: 0.9, tiltZ: 0.2, scale: 0.96, speed: 0.0006, dots: 3, color: '139, 92, 246' },
  { tiltX: 0.3, tiltZ: 1.1, scale: 0.8, speed: -0.00045, dots: 2, color: '6, 182, 212' },
  { tiltX: 1.4, tiltZ: -0.6, scale: 0.64, speed: 0.00033, dots: 4, color: '167, 139, 250' },
];

const rotateX = (a, [x, y, z]) => [x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
const rotateY = (a, [x, y, z]) => [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
const rotateZ = (a, [x, y, z]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z];

const spherePoint = (phi, theta) => [
  Math.cos(phi) * Math.cos(theta) * SPHERE_RADIUS,
  Math.sin(phi) * SPHERE_RADIUS,
  Math.cos(phi) * Math.sin(theta) * SPHERE_RADIUS,
];

export default function OrbitalCoreCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const size = Math.min(width, height) * 0.34;
      const t = reduce ? 0 : time;

      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 1.4);
      glow.addColorStop(0, 'rgba(124, 58, 237, 0.42)');
      glow.addColorStop(0.5, 'rgba(6, 182, 212, 0.08)');
      glow.addColorStop(1, 'rgba(6, 182, 212, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      const toScreen = (point) => {
        const [x0, y0, z0] = rotateY(t * SPHERE_SPIN, rotateX(SPHERE_TILT, point));
        const s = CAMERA_DISTANCE / (CAMERA_DISTANCE - z0);
        return { x: cx + x0 * s * size, y: cy + y0 * s * size, z: z0, s };
      };

      const trace = (points) => {
        ctx.beginPath();
        points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.stroke();
      };

      const SEG = 64;
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      for (let lat = -60; lat <= 60; lat += 30) {
        const phi = (lat * Math.PI) / 180;
        trace(Array.from({ length: SEG + 1 }, (_, i) => toScreen(spherePoint(phi, (i / SEG) * Math.PI * 2))));
      }
      for (let lon = 0; lon < 180; lon += 30) {
        const theta = (lon * Math.PI) / 180;
        trace(Array.from({ length: SEG + 1 }, (_, i) => toScreen(spherePoint(-Math.PI / 2 + (i / SEG) * Math.PI, theta))));
      }

      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.22);
      core.addColorStop(0, 'rgba(248, 250, 252, 0.9)');
      core.addColorStop(0.35, 'rgba(139, 92, 246, 0.7)');
      core.addColorStop(1, 'rgba(124, 58, 237, 0)');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.22, 0, Math.PI * 2);
      ctx.fill();

      RINGS.forEach((ring) => {
        const local = (angle) =>
          rotateZ(ring.tiltZ, rotateX(ring.tiltX, [Math.cos(angle) * ring.scale, Math.sin(angle) * ring.scale, 0]));

        ctx.strokeStyle = `rgba(${ring.color}, 0.32)`;
        ctx.lineWidth = 1.2;
        trace(Array.from({ length: 121 }, (_, i) => toScreen(local((i / 120) * Math.PI * 2))));

        for (let d = 0; d < ring.dots; d++) {
          const angle = (d * Math.PI * 2) / ring.dots + t * ring.speed;
          const p = toScreen(local(angle));
          const alpha = 0.35 + 0.65 * Math.min(1, Math.max(0, (p.z + 1) / 2));
          ctx.fillStyle = `rgba(${ring.color}, ${alpha})`;
          ctx.shadowColor = `rgba(${ring.color}, 0.9)`;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.6 * p.s, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      });
    };

    const loop = (time) => {
      draw(time);
      frame = requestAnimationFrame(loop);
    };

    resize();
    if (reduce) draw(0);
    else frame = requestAnimationFrame(loop);

    const observer = new ResizeObserver(() => {
      resize();
      if (reduce) draw(0);
    });
    observer.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="orbital-canvas" aria-hidden="true" />;
}