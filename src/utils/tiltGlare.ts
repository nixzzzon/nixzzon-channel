import { useCallback, useRef, useState } from 'react';

interface TiltState {
  rotateX: number;
  rotateY: number;
  glareX: number;
  glareY: number;
  active: boolean;
}

const INITIAL_TILT: TiltState = {
  rotateX: 0,
  rotateY: 0,
  glareX: 50,
  glareY: 50,
  active: false,
};

export function useTiltGlare(maxDeg = 5) {
  const [tilt, setTilt] = useState<TiltState>(INITIAL_TILT);
  const rafRef = useRef<number | null>(null);

  const onMouseMove = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      if (window.matchMedia('(pointer: coarse)').matches) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const px = (e.clientX - rect.left) / Math.max(1, rect.width);
      const py = (e.clientY - rect.top) / Math.max(1, rect.height);
      const rotateY = (px - 0.5) * 2 * maxDeg;
      const rotateX = -(py - 0.5) * 2 * maxDeg;

      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        setTilt({
          rotateX,
          rotateY,
          glareX: Math.round(px * 100),
          glareY: Math.round(py * 100),
          active: true,
        });
      });
    },
    [maxDeg]
  );

  const onMouseLeave = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    setTilt(INITIAL_TILT);
  }, []);

  const style: React.CSSProperties = {
    transform: tilt.active
      ? `perspective(900px) rotateX(${tilt.rotateX.toFixed(2)}deg) rotateY(${tilt.rotateY.toFixed(2)}deg) translateZ(0)`
      : 'perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0)',
    transition: tilt.active
      ? 'transform 90ms cubic-bezier(0.16, 1, 0.3, 1)'
      : 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1)',
    willChange: 'transform',
  };

  const glareStyle: React.CSSProperties = {
    opacity: tilt.active ? 1 : 0,
    background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255, 255, 255, 0.13) 0%, rgba(255, 42, 42, 0.08) 32%, transparent 68%)`,
    transition: 'opacity 180ms ease-out',
  };

  return { onMouseMove, onMouseLeave, style, glareStyle };
}
