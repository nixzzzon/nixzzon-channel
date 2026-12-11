import React, { useCallback, useEffect, useRef, useState } from 'react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+-/<>=[]';

interface ScrambleTextProps {
  text: string;
  className?: string;
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'p' | 'div';
  triggerOnView?: boolean;
  triggerOnHover?: boolean;
  durationMs?: number;
}

export const ScrambleText: React.FC<ScrambleTextProps> = ({
  text,
  className = '',
  as: Tag = 'span',
  triggerOnView = true,
  triggerOnHover = false,
  durationMs = 520,
}) => {
  const [display, setDisplay] = useState(text);
  const elRef = useRef<HTMLElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const hasRunOnView = useRef(false);

  const runScramble = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }
    const start = performance.now();
    const length = text.length;

    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / durationMs);
      const revealedCount = Math.floor(progress * length);

      let out = '';
      for (let i = 0; i < length; i++) {
        const char = text[i];
        if (char === ' ' || char === '\n') {
          out += char;
        } else if (i < revealedCount) {
          out += char;
        } else {
          out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
      }
      setDisplay(out);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setDisplay(text);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [text, durationMs]);

  useEffect(() => {
    setDisplay(text);
    if (!triggerOnView) return;

    const node = elRef.current;
    if (!node) {
      runScramble();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasRunOnView.current) {
            hasRunOnView.current = true;
            runScramble();
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [text, triggerOnView, runScramble]);

  // Re-run scramble smoothly when text changes (e.g., EN <-> RU switch)
  const prevTextRef = useRef(text);
  useEffect(() => {
    if (prevTextRef.current !== text) {
      prevTextRef.current = text;
      runScramble();
    }
  }, [text, runScramble]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleMouseEnter = () => {
    if (triggerOnHover) {
      runScramble();
    }
  };

  return (
    <Tag
      ref={elRef as React.RefObject<never>}
      className={className}
      onMouseEnter={handleMouseEnter}
    >
      {display}
    </Tag>
  );
};
