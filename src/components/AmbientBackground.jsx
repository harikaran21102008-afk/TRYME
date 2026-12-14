import { useEffect, useRef } from 'react';

/**
 * Lightweight 60fps HTML5 Canvas ambient background effect:
 * - Soft drifting indigo/sky/emerald aurora glows
 * - Subtle connected constellation particles with gentle mouse parallax
 * - Automatically pauses animations when prefers-reduced-motion is enabled
 */
export function AmbientBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const mouse = { x: width / 2, y: height / 3, active: false };

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };

    const handleMouseLeave = () => {
      mouse.active = false;
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    const PARTICLE_COUNT = Math.min(48, Math.max(22, Math.floor(width / 32)));
    const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: 1.5 + Math.random() * 1.8,
      hue: Math.random() > 0.25 ? '99, 102, 241' : '16, 185, 129', // indigo-500 / emerald-500
    }));

    const orbs = [
      {
        x: width * 0.28,
        y: height * 0.22,
        r: 280,
        dx: 0.22,
        dy: 0.14,
        color: 'rgba(165, 180, 252, 0.26)', // indigo-300
      },
      {
        x: width * 0.72,
        y: height * 0.3,
        r: 250,
        dx: -0.18,
        dy: 0.16,
        color: 'rgba(167, 243, 208, 0.22)', // emerald-200
      },
      {
        x: width * 0.5,
        y: height * 0.65,
        r: 300,
        dx: 0.14,
        dy: -0.15,
        color: 'rgba(186, 230, 253, 0.22)', // sky-200
      },
    ];

    let rafId = null;

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw soft drifting aurora orbs
      for (const orb of orbs) {
        if (!reducedMotion) {
          orb.x += orb.dx;
          orb.y += orb.dy;
          if (orb.x < -100 || orb.x > width + 100) orb.dx *= -1;
          if (orb.y < -100 || orb.y > height + 100) orb.dy *= -1;
        }

        const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
        grad.addColorStop(0, orb.color);
        grad.addColorStop(1, 'rgba(246, 248, 252, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw constellation particles & connecting lines
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!reducedMotion) {
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;

          // Subtle mouse repulsion/attraction
          if (mouse.active) {
            const dx = mouse.x - p.x;
            const dy = mouse.y - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 10 && dist < 140) {
              p.x += (dx / dist) * 0.18;
              p.y += (dy / dist) * 0.18;
            }
          }
        }

        ctx.fillStyle = `rgba(${p.hue}, 0.35)`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 135) {
            const alpha = (1 - dist / 135) * 0.14;
            ctx.strokeStyle = `rgba(99, 102, 241, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
