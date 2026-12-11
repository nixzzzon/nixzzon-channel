import React, { useEffect, useState } from 'react';
import { useRive } from '@rive-app/react-canvas';
import { ChamferBox } from './ChamferBox';

interface RiveHudSlotProps {
  src?: string;
  stateMachines?: string;
  className?: string;
  label?: string;
}

const RiveCanvasInner: React.FC<{
  src: string;
  stateMachines?: string;
  className?: string;
}> = ({ src, stateMachines, className }) => {
  const { RiveComponent } = useRive({
    src,
    stateMachines,
    autoplay: true,
  });

  return <RiveComponent className={className} />;
};

export const RiveHudSlot: React.FC<RiveHudSlotProps> = ({
  src,
  stateMachines = 'State Machine 1',
  className = '',
  label = 'RIVE_HUD // READY',
}) => {
  const [rivReady, setRivReady] = useState(false);

  useEffect(() => {
    if (!src) {
      setRivReady(false);
      return;
    }
    let cancelled = false;
    fetch(src, { method: 'GET' })
      .then(async (res) => {
        if (cancelled || !res.ok) return;
        const contentType = res.headers.get('content-type') ?? '';
        if (contentType.includes('text/html')) return;
        const buf = await res.arrayBuffer();
        const header = new TextDecoder().decode(buf.slice(0, 4));
        if (!cancelled && header === 'RIVE') {
          setRivReady(true);
        }
      })
      .catch(() => {
        if (!cancelled) setRivReady(false);
      });
    return () => {
      cancelled = true;
    };
  }, [src]);

  if (src && rivReady) {
    return (
      <div className={`relative ${className}`}>
        <RiveCanvasInner
          src={src}
          stateMachines={stateMachines}
          className="h-full w-full"
        />
      </div>
    );
  }

  return (
    <ChamferBox
      cut={7}
      borderColor="bg-[#2B2D38]"
      className={className}
      innerClassName="flex items-center justify-center p-1"
    >
      <svg
        viewBox="0 0 80 80"
        className="h-full w-full text-[#FF2A2A]"
        fill="none"
        aria-label={label}
      >
        <polygon
          points="40,4 72,22 72,58 40,76 8,58 8,22"
          stroke="#2B2D38"
          strokeWidth="1.5"
        />
        <polygon
          points="40,14 64,28 64,52 40,66 16,52 16,28"
          stroke="#FF2A2A"
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />
        <line x1="40" y1="2" x2="40" y2="18" stroke="#FF2A2A" strokeWidth="1.5" />
        <line x1="40" y1="62" x2="40" y2="78" stroke="#FF2A2A" strokeWidth="1.5" />
        <line x1="2" y1="40" x2="18" y2="40" stroke="#FF2A2A" strokeWidth="1.5" />
        <line x1="62" y1="40" x2="78" y2="40" stroke="#FF2A2A" strokeWidth="1.5" />
        <rect x="36" y="36" width="8" height="8" fill="#FF2A2A" />
      </svg>
    </ChamferBox>
  );
};
