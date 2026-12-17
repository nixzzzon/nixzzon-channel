import React from 'react';

export type TacticalAccent = 'red' | 'cyan' | 'amber' | 'emerald' | 'neutral';

interface TacticalPanelProps {
  children: React.ReactNode;
  accent?: TacticalAccent;
  active?: boolean;
  interactive?: boolean;
  lightSweep?: boolean;
  scanBeam?: boolean;
  className?: string;
  innerClassName?: string;
  style?: React.CSSProperties;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  onMouseEnter?: React.MouseEventHandler<HTMLDivElement>;
  onMouseLeave?: React.MouseEventHandler<HTMLDivElement>;
  onMouseMove?: React.MouseEventHandler<HTMLDivElement>;
}

const ACCENT_MAP: Record<
  TacticalAccent,
  {
    bracket: string;
    border: string;
    hoverBorder: string;
    hoverGlow: string;
  }
> = {
  red: {
    bracket: '#FF2A2A',
    border: 'border-[#FF2A2A]/55',
    hoverBorder: 'hover:border-[#FF2A2A]',
    hoverGlow: 'hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.9),0_0_26px_-8px_rgba(255,42,42,0.42)]',
  },
  cyan: {
    bracket: '#38BDF8',
    border: 'border-[#38BDF8]/45',
    hoverBorder: 'hover:border-[#38BDF8]',
    hoverGlow: 'hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.9),0_0_26px_-8px_rgba(56,189,248,0.42)]',
  },
  amber: {
    bracket: '#F59E0B',
    border: 'border-[#F59E0B]/45',
    hoverBorder: 'hover:border-[#F59E0B]',
    hoverGlow: 'hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.9),0_0_26px_-8px_rgba(245,158,11,0.42)]',
  },
  emerald: {
    bracket: '#10B981',
    border: 'border-[#10B981]/45',
    hoverBorder: 'hover:border-[#10B981]',
    hoverGlow: 'hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.9),0_0_26px_-8px_rgba(16,185,129,0.42)]',
  },
  neutral: {
    bracket: '#8E92A4',
    border: 'border-white/10',
    hoverBorder: 'hover:border-[#FF2A2A]/80',
    hoverGlow: 'hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.9),0_0_24px_-8px_rgba(255,42,42,0.35)]',
  },
};

export const TacticalPanel: React.FC<TacticalPanelProps> = ({
  children,
  accent = 'neutral',
  active = false,
  interactive = true,
  lightSweep = false,
  scanBeam = false,
  className = '',
  innerClassName = '',
  style,
  onClick,
  onMouseEnter,
  onMouseLeave,
  onMouseMove,
}) => {
  const palette = ACCENT_MAP[accent];
  const bracketColor = active && accent === 'neutral' ? '#FF2A2A' : palette.bracket;

  return (
    <div
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onMouseMove={onMouseMove}
      style={style}
      className={`tactical-depth-panel relative rounded-none border transition-all duration-200 ${
        active ? 'border-[#FF2A2A] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.9),0_0_28px_-8px_rgba(255,42,42,0.4)]' : palette.border
      } ${
        interactive ? `${palette.hoverBorder} ${palette.hoverGlow} hover:-translate-y-0.5` : ''
      } ${className}`}
    >
      {/* 6px Corner Architectural L-Ticks */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[1px] -left-[1px] z-20 h-[6px] w-[6px] border-t border-l"
        style={{ borderColor: bracketColor }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[1px] -right-[1px] z-20 h-[6px] w-[6px] border-t border-r"
        style={{ borderColor: bracketColor }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[1px] -left-[1px] z-20 h-[6px] w-[6px] border-b border-l"
        style={{ borderColor: bracketColor }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-[1px] -bottom-[1px] z-20 h-[6px] w-[6px] border-r border-b"
        style={{ borderColor: bracketColor }}
      />

      <div
        className={`relative h-full w-full ${lightSweep ? 'light-sweep' : ''} ${
          scanBeam ? 'crt-scan-beam overflow-hidden' : ''
        } ${innerClassName}`}
      >
        {children}
      </div>
    </div>
  );
};
