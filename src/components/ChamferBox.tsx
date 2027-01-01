import React from 'react';

export type ChamferVariant = 'tl-br' | 'tr-bl' | 'all' | 'diag';

interface ChamferBoxProps {
  children: React.ReactNode;
  cut?: number;
  variant?: ChamferVariant;
  className?: string;
  innerClassName?: string;
  borderColor?: string;
  hoverBorderColor?: string;
  surfaceClassName?: string;
  lightSweep?: boolean;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  onMouseEnter?: React.MouseEventHandler<HTMLDivElement>;
  onMouseLeave?: React.MouseEventHandler<HTMLDivElement>;
  onMouseMove?: React.MouseEventHandler<HTMLDivElement>;
  style?: React.CSSProperties;
}

export function buildChamferPolygon(cut: number, variant: ChamferVariant): string {
  const c = `${cut}px`;
  switch (variant) {
    case 'all':
      return `polygon(${c} 0, calc(100% - ${c}) 0, 100% ${c}, 100% calc(100% - ${c}), calc(100% - ${c}) 100%, ${c} 100%, 0 calc(100% - ${c}), 0 ${c})`;
    case 'tr-bl':
      return `polygon(0 0, calc(100% - ${c}) 0, 100% ${c}, 100% 100%, ${c} 100%, 0 calc(100% - ${c}))`;
    case 'tl-br':
    case 'diag':
    default:
      return `polygon(${c} 0, 100% 0, 100% calc(100% - ${c}), calc(100% - ${c}) 100%, 0 100%, 0 ${c})`;
  }
}

export const ChamferBox: React.FC<ChamferBoxProps> = ({
  children,
  cut = 12,
  variant = 'tl-br',
  className = '',
  innerClassName = '',
  borderColor = 'bg-[#26282E]',
  hoverBorderColor = '',
  surfaceClassName = 'bg-[#111215]',
  lightSweep = false,
  onClick,
  onMouseEnter,
  onMouseLeave,
  onMouseMove,
  style,
}) => {
  const outerClip = buildChamferPolygon(cut, variant);
  const innerClip = buildChamferPolygon(Math.max(2, cut - 1), variant);

  return (
    <div
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onMouseMove={onMouseMove}
      style={{ clipPath: outerClip, ...style }}
      className={`relative p-[1px] transition-colors duration-150 ${borderColor} ${hoverBorderColor} ${className}`}
    >
      <div
        style={{ clipPath: innerClip }}
        className={`relative h-full w-full ${surfaceClassName} ${
          lightSweep ? 'light-sweep' : ''
        } ${innerClassName}`}
      >
        {children}
      </div>
    </div>
  );
};

interface ChamferButtonProps {
  children: React.ReactNode;
  cut?: number;
  variant?: ChamferVariant;
  tone?: 'primary' | 'secondary' | 'ghost';
  active?: boolean;
  className?: string;
  innerClassName?: string;
  type?: 'button' | 'submit' | 'reset';
  href?: string;
  target?: string;
  rel?: string;
  title?: string;
  ariaLabel?: string;
  disabled?: boolean;
  onClick?: React.MouseEventHandler<HTMLElement>;
  onMouseEnter?: React.MouseEventHandler<HTMLElement>;
  onMouseLeave?: React.MouseEventHandler<HTMLElement>;
}

export const ChamferButton: React.FC<ChamferButtonProps> = ({
  children,
  cut = 9,
  variant = 'tl-br',
  tone = 'secondary',
  active = false,
  className = '',
  innerClassName = '',
  type = 'button',
  href,
  target,
  rel,
  title,
  ariaLabel,
  disabled = false,
  onClick,
  onMouseEnter,
  onMouseLeave,
}) => {
  const outerClip = buildChamferPolygon(cut, variant);
  const innerClip = buildChamferPolygon(Math.max(2, cut - 1), variant);

  const frameColors =
    tone === 'primary' || active
      ? 'bg-[#FF2A2A] hover:bg-[#FF4444]'
      : tone === 'ghost'
        ? 'bg-[#26282E] hover:bg-[#FF2A2A]'
        : 'bg-[#3A3D47] hover:bg-[#FF2A2A]';

  const fillColors =
    tone === 'primary' || active
      ? 'bg-[#FF2A2A] text-[#F5F5F7] hover:bg-[#D91E1E]'
      : tone === 'ghost'
        ? 'bg-[#060708] text-[#9499A4] hover:bg-[#111215] hover:text-[#F5F5F7]'
        : 'bg-[#111215] text-[#F5F5F7] hover:bg-[#17191E]';

  const innerContent = (
    <span
      style={{ clipPath: innerClip }}
      className={`light-sweep relative flex h-full w-full items-center justify-center gap-2 transition-colors duration-150 ${fillColors} ${innerClassName}`}
    >
      {children}
    </span>
  );

  const baseDisplay = /\b(hidden|flex|inline-flex|block|inline-block|grid)\b/.test(
    className
  )
    ? ''
    : 'inline-flex';

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        title={title}
        aria-label={ariaLabel}
        onClick={onClick}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        style={{ clipPath: outerClip }}
        className={`frost-btn group ${baseDisplay} cursor-pointer p-[1px] transition-all duration-150 ${frameColors} ${className}`}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button
      type={type}
      title={title}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{ clipPath: outerClip }}
      className={`frost-btn group ${baseDisplay} cursor-pointer p-[1px] transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${frameColors} ${className}`}
    >
      {innerContent}
    </button>
  );
};
