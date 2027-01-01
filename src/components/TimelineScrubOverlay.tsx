import React, { useCallback, useRef } from 'react';

interface TimelineScrubProps {
  durationSec?: number;
  fps?: number;
  label?: string;
}

function formatSmpteTimecode(seconds: number, fps: number): string {
  const safe = Math.max(0, seconds);
  const hh = Math.floor(safe / 3600);
  const mm = Math.floor((safe % 3600) / 60);
  const ss = Math.floor(safe % 60);
  const ff = Math.floor((safe % 1) * fps);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}:${String(ff).padStart(2, '0')}`;
}

export const TimelineScrubOverlay: React.FC<TimelineScrubProps> = ({
  durationSec = 420,
  fps = 24,
  label = 'TC',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playheadRef = useRef<HTMLDivElement | null>(null);
  const tcTextRef = useRef<HTMLSpanElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const pendingXRef = useRef<number>(0);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      pendingXRef.current = Math.max(0, Math.min(rect.width, e.clientX - rect.left));

      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        const c = containerRef.current;
        if (!c) return;
        const width = Math.max(1, c.clientWidth);
        const x = pendingXRef.current;
        const ratio = Math.max(0, Math.min(1, x / width));

        if (playheadRef.current) {
          playheadRef.current.style.opacity = '1';
          playheadRef.current.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
        }
        if (tcTextRef.current) {
          tcTextRef.current.textContent = `${label} ${formatSmpteTimecode(ratio * durationSec, fps)}`;
          // Keep badge inside card bounds when near right edge
          const badge = tcTextRef.current;
          badge.style.transform = ratio > 0.62 ? 'translateX(-105%)' : 'translateX(6px)';
        }
      });
    },
    [durationSec, fps, label]
  );

  const handleMouseLeave = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (playheadRef.current) {
      playheadRef.current.style.opacity = '0';
    }
  }, []);

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-hidden="true"
      className="absolute inset-0 z-15 overflow-hidden"
    >
      {/* Subtle Bottom Scrub Ruler (appears on hover) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-[#060708]/70 opacity-0 transition-opacity duration-150 group-hover:opacity-100" />

      {/* GPU-accelerated Vertical Red Playhead + Live SMPTE Timecode */}
      <div
        ref={playheadRef}
        className="pointer-events-none absolute inset-y-0 left-0 opacity-0 transition-opacity duration-120 will-change-transform"
      >
        <div className="h-full w-[1.5px] bg-[#FF2A2A] shadow-[0_0_8px_rgba(255,42,42,0.95)]" />
        <div className="absolute top-0 -left-[4px] h-0 w-0 border-t-[6px] border-r-[4.5px] border-l-[4.5px] border-t-[#FF2A2A] border-r-transparent border-l-transparent" />
        <span
          ref={tcTextRef}
          className="absolute top-2 left-0 border border-[#FF2A2A]/70 bg-[#060708]/95 px-1.5 py-0.5 font-mono-tech text-[9px] font-bold tracking-[0.08em] whitespace-nowrap text-[#F5F5F7] tabular-nums"
        >
          {label} 00:00:00:00
        </span>
      </div>
    </div>
  );
};
