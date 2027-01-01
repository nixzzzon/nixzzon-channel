import React from 'react';

export type TacticalAccent = 'red' | 'white' | 'neutral' | 'cyan' | 'amber' | 'emerald';

interface TacticalPanelProps {
  children: React.ReactNode;
  accent?: TacticalAccent;
  active?: boolean;
  interactive?: boolean;
  lightSweep?: boolean;
  scanBeam?: boolean;
  targetLock?: boolean;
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
    hoverGlow:
      'hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.92),0_0_24px_-8px_rgba(255,42,42,0.42)]',
  },
  white: {
    bracket: '#F5F5F7',
    border: 'border-[#F5F5F7]/25',
    hoverBorder: 'hover:border-[#FF2A2A]',
    hoverGlow:
      'hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.92),0_0_24px_-8px_rgba(255,42,42,0.34)]',
  },
  neutral: {
    bracket: '#7C808A',
    border: 'border-[#26282E]',
    hoverBorder: 'hover:border-[#FF2A2A]/80',
    hoverGlow:
      'hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.92),0_0_22px_-8px_rgba(255,42,42,0.32)]',
  },
  // Legacy aliases strictly mapped to monochrome/red palette
  cyan: {
    bracket: '#7C808A',
    border: 'border-[#26282E]',
    hoverBorder: 'hover:border-[#F5F5F7]/65',
    hoverGlow:
      'hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.92),0_0_22px_-8px_rgba(245,245,247,0.22)]',
  },
  amber: {
    bracket: '#F5F5F7',
    border: 'border-[#F5F5F7]/20',
    hoverBorder: 'hover:border-[#FF2A2A]/85',
    hoverGlow:
      'hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.92),0_0_24px_-8px_rgba(255,42,42,0.35)]',
  },
  emerald: {
    bracket: '#7C808A',
    border: 'border-[#26282E]',
    hoverBorder: 'hover:border-[#FF2A2A]/80',
    hoverGlow:
      'hover:shadow-[0_20px_50px_-12px_rgba(0,0,0,0.92),0_0_22px_-8px_rgba(255,42,42,0.3)]',
  },
};

export const TacticalPanel: React.FC<TacticalPanelProps> = ({
  children,
  accent = 'neutral',
  active = false,
  interactive = true,
  lightSweep = false,
  scanBeam = false,
  targetLock = false,
  className = '',
  innerClassName = '',
  style,
  onClick,
  onMouseEnter,
  onMouseLeave,
  onMouseMove,
}) => {
  const palette = ACCENT_MAP[accent];
  const bracketColor = active ? '#FF2A2A' : palette.bracket;
  const cornerCls = targetLock || interactive ? 'target-corner' : '';

  return (
    <div
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onMouseMove={onMouseMove}
      style={style}
      className={`tactical-depth-panel relative rounded-none border transition-all duration-200 ${
        targetLock ? 'target-lock' : ''
      } ${
        active
          ? 'border-[#FF2A2A] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.92),0_0_28px_-8px_rgba(255,42,42,0.42)]'
          : palette.border
      } ${
        interactive ? `${palette.hoverBorder} ${palette.hoverGlow} hover:-translate-y-0.5` : ''
      } ${className}`}
    >
      {/* 6px Corner Architectural L-Ticks (contract inward 2px on Target Lock hover) */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-[1px] -left-[1px] z-20 h-[7px] w-[7px] border-t border-l ${cornerCls} ${
          targetLock || interactive ? 'target-corner-tl' : ''
        }`}
        style={{ borderColor: bracketColor }}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-[1px] -right-[1px] z-20 h-[7px] w-[7px] border-t border-r ${cornerCls} ${
          targetLock || interactive ? 'target-corner-tr' : ''
        }`}
        style={{ borderColor: bracketColor }}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-[1px] -left-[1px] z-20 h-[7px] w-[7px] border-b border-l ${cornerCls} ${
          targetLock || interactive ? 'target-corner-bl' : ''
        }`}
        style={{ borderColor: bracketColor }}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -right-[1px] -bottom-[1px] z-20 h-[7px] w-[7px] border-r border-b ${cornerCls} ${
          targetLock || interactive ? 'target-corner-br' : ''
        }`}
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
