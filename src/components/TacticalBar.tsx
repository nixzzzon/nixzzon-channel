import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface TacticalBarProps {
  value: number;
  max?: number;
  segments?: number;
  tone?: 'red' | 'emerald' | 'slate' | 'cyan';
  heightClass?: string;
  gapClass?: string;
  animateOnScroll?: boolean;
  className?: string;
  ariaLabel?: string;
}

export const TacticalBar: React.FC<TacticalBarProps> = ({
  value,
  max = 100,
  segments = 16,
  tone = 'red',
  heightClass = 'h-2.5',
  gapClass = 'gap-[3px]',
  animateOnScroll = true,
  className = '',
  ariaLabel,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const clamped = Math.max(0, Math.min(max, value));
  const litCount = Math.round((clamped / Math.max(1, max)) * segments);

  useEffect(() => {
    if (!animateOnScroll) return;
    const container = containerRef.current;
    if (!container) return;

    const litNodes = container.querySelectorAll<HTMLElement>('[data-lit="true"]');
    if (litNodes.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        litNodes,
        { opacity: 0.15, scaleY: 0.45 },
        {
          opacity: 1,
          scaleY: 1,
          duration: 0.32,
          stagger: 0.025,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: container,
            start: 'top 90%',
            once: true,
          },
        }
      );
    }, container);

    return () => ctx.revert();
  }, [animateOnScroll, litCount, segments]);

  const activeColor =
    tone === 'emerald'
      ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.65)]'
      : tone === 'cyan'
        ? 'bg-[#00F0FF] shadow-[0_0_8px_rgba(0,240,255,0.6)]'
        : tone === 'slate'
          ? 'bg-[#8E92A4]'
          : 'bg-[#FF2A2A] anamorphic-bar';

  return (
    <div
      ref={containerRef}
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={max}
      className={`grid w-full px-1 ${gapClass} ${className}`}
      style={{ gridTemplateColumns: `repeat(${segments}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: segments }).map((_, idx) => {
        const isLit = idx < litCount;
        return (
          <span
            key={idx}
            data-lit={isLit ? 'true' : 'false'}
            className={`${heightClass} -skew-x-[24deg] transition-colors duration-200 ${
              isLit ? activeColor : 'bg-[#1C1D24]'
            }`}
          />
        );
      })}
    </div>
  );
};
