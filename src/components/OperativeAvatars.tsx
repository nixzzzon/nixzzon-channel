import React, { useEffect, useState } from 'react';

interface OperativeAvatarProps {
  avatarId: number;
  callsign: string;
  avatarUrl?: string | null;
  className?: string;
}

export const TOTAL_OPERATIVE_AVATARS = 15;

export const OperativeAvatar: React.FC<OperativeAvatarProps> = ({
  avatarId,
  callsign,
  avatarUrl,
  className = 'h-14 w-14',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [avatarUrl]);

  if (callsign.trim().toUpperCase() === 'NIXZZON') {
    return (
      <img
        src="/assets/operator-avatar.webp"
        alt="NIXZZON Operator Avatar"
        className={`${className} object-cover object-top`}
      />
    );
  }

  if (avatarUrl && !imgFailed) {
    return (
      <img
        src={avatarUrl}
        alt={`${callsign} Avatar`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${className} object-cover object-center bg-[#08080A]`}
      />
    );
  }

  const idx = ((avatarId % TOTAL_OPERATIVE_AVATARS) + TOTAL_OPERATIVE_AVATARS) % TOTAL_OPERATIVE_AVATARS;

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      fill="none"
      aria-label={`Tactical Avatar #${idx + 1}`}
    >
      <rect x="2" y="2" width="60" height="60" fill="#08080A" stroke="#2B2D38" strokeWidth="1.2" />

      {idx === 0 && (
        /* 1. Recon Cyber Helmet */
        <>
          <polygon points="18,16 46,16 52,32 46,50 18,50 12,32" stroke="#FFFFFF" strokeWidth="1.8" />
          <polygon points="18,26 46,26 42,35 22,35" fill="#FF2A2A" />
          <line x1="32" y1="10" x2="32" y2="22" stroke="#FF2A2A" strokeWidth="1.8" />
        </>
      )}

      {idx === 1 && (
        /* 2. Tactical Visor Split */
        <>
          <path d="M16 20 L32 12 L48 20 V42 L32 52 L16 42 Z" stroke="#FFFFFF" strokeWidth="1.7" />
          <rect x="19" y="27" width="11" height="5" fill="#FF2A2A" />
          <rect x="34" y="27" width="11" height="5" fill="#FF2A2A" />
          <line x1="24" y1="42" x2="40" y2="42" stroke="#8E92A4" strokeWidth="1.5" />
        </>
      )}

      {idx === 2 && (
        /* 3. Stealth Drone Unit */
        <>
          <polygon points="32,12 52,28 42,48 22,48 12,28" stroke="#F5F5F7" strokeWidth="1.6" />
          <circle cx="32" cy="31" r="7" stroke="#FF2A2A" strokeWidth="1.8" />
          <circle cx="32" cy="31" r="2.5" fill="#FFFFFF" />
          <line x1="10" y1="18" x2="20" y2="24" stroke="#8E92A4" strokeWidth="1.5" />
          <line x1="54" y1="18" x2="44" y2="24" stroke="#8E92A4" strokeWidth="1.5" />
        </>
      )}

      {idx === 3 && (
        /* 4. Crimson Cyclops Spec */
        <>
          <polygon points="20,14 44,14 50,34 40,52 24,52 14,34" fill="#14161D" stroke="#FFFFFF" strokeWidth="1.6" />
          <rect x="18" y="26" width="28" height="8" fill="#FF2A2A" />
          <rect x="28" y="28" width="8" height="4" fill="#FFFFFF" />
        </>
      )}

      {idx === 4 && (
        /* 5. Apex Hex Crest */
        <>
          <polygon points="32,8 54,20 54,44 32,56 10,44 10,20" stroke="#FF2A2A" strokeWidth="1.8" />
          <polygon points="32,18 44,25 44,39 32,46 20,39 20,25" stroke="#FFFFFF" strokeWidth="1.4" />
          <polygon points="32,24 38,32 32,40 26,32" fill="#FF2A2A" />
        </>
      )}

      {idx === 5 && (
        /* 6. Orbital Eye Sensor */
        <>
          <circle cx="32" cy="32" r="20" stroke="#2B2D38" strokeWidth="1.5" />
          <circle cx="32" cy="32" r="12" stroke="#FF2A2A" strokeWidth="1.8" />
          <line x1="8" y1="32" x2="56" y2="32" stroke="#FFFFFF" strokeWidth="1.2" />
          <circle cx="32" cy="32" r="4" fill="#FFFFFF" />
        </>
      )}

      {idx === 6 && (
        /* 7. Assault Mask MK-II */
        <>
          <polygon points="16,18 48,18 46,48 32,54 18,48" stroke="#FFFFFF" strokeWidth="1.7" />
          <polygon points="20,24 30,29 20,33" fill="#FF2A2A" />
          <polygon points="44,24 34,29 44,33" fill="#FF2A2A" />
          <path d="M24 41 L32 37 L40 41 L37 47 H27 Z" stroke="#8E92A4" strokeWidth="1.4" />
        </>
      )}

      {idx === 7 && (
        /* 8. Quad-Optic Night Vision */
        <>
          <rect x="16" y="16" width="32" height="32" stroke="#8E92A4" strokeWidth="1.4" />
          <circle cx="24" cy="28" r="5" stroke="#F5F5F7" strokeWidth="1.8" />
          <circle cx="40" cy="28" r="5" stroke="#F5F5F7" strokeWidth="1.8" />
          <circle cx="24" cy="40" r="3.5" stroke="#FF2A2A" strokeWidth="1.5" />
          <circle cx="40" cy="40" r="3.5" stroke="#FF2A2A" strokeWidth="1.5" />
        </>
      )}

      {idx === 8 && (
        /* 9. Vanguard Horned Helm */
        <>
          <polygon points="14,14 22,22 42,22 50,14 48,44 32,54 16,44" stroke="#FFFFFF" strokeWidth="1.6" />
          <line x1="20" y1="31" x2="44" y2="31" stroke="#FF2A2A" strokeWidth="3" />
          <line x1="32" y1="22" x2="32" y2="50" stroke="#2B2D38" strokeWidth="1.5" />
        </>
      )}

      {idx === 9 && (
        /* 10. Signal Phantom */
        <>
          <polygon points="32,10 50,24 44,50 20,50 14,24" fill="#14161D" stroke="#FF2A2A" strokeWidth="1.6" />
          <path d="M20 29 H44" stroke="#FFFFFF" strokeWidth="2.2" />
          <path d="M24 38 H40" stroke="#9499A4" strokeWidth="1.6" />
          <path d="M28 44 H36" stroke="#FF2A2A" strokeWidth="1.6" />
        </>
      )}

      {idx === 10 && (
        /* 11. Recon Delta Wing */
        <>
          <polygon points="32,10 54,48 32,40 10,48" stroke="#FFFFFF" strokeWidth="1.8" />
          <polygon points="32,20 42,40 32,36 22,40" fill="#FF2A2A" />
        </>
      )}

      {idx === 11 && (
        /* 12. Cyber Samurai Kabuto */
        <>
          <polygon points="12,30 32,12 52,30 46,48 18,48" stroke="#FFFFFF" strokeWidth="1.7" />
          <polygon points="32,12 37,22 27,22" fill="#FF2A2A" />
          <rect x="21" y="31" width="22" height="5" fill="#FF2A2A" />
          <line x1="22" y1="42" x2="42" y2="42" stroke="#8E92A4" strokeWidth="1.6" />
        </>
      )}

      {idx === 12 && (
        /* 13. Heavy Juggernaut */
        <>
          <rect x="14" y="14" width="36" height="36" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="20" y="24" width="24" height="6" fill="#FF2A2A" />
          <rect x="22" y="36" width="20" height="8" stroke="#8E92A4" strokeWidth="1.5" />
        </>
      )}

      {idx === 13 && (
        /* 14. Targeting Core */
        <>
          <polygon points="32,10 54,32 32,54 10,32" stroke="#F5F5F7" strokeWidth="1.6" />
          <rect x="24" y="24" width="16" height="16" stroke="#FF2A2A" strokeWidth="1.8" />
          <circle cx="32" cy="32" r="3" fill="#FFFFFF" />
        </>
      )}

      {idx === 14 && (
        /* 15. Sentinel Skull Mask */
        <>
          <polygon points="20,14 44,14 48,30 42,48 22,48 16,30" stroke="#FFFFFF" strokeWidth="1.7" />
          <polygon points="21,28 29,28 27,34 21,32" fill="#FF2A2A" />
          <polygon points="43,28 35,28 37,34 43,32" fill="#FF2A2A" />
          <line x1="26" y1="42" x2="26" y2="48" stroke="#8E92A4" strokeWidth="1.5" />
          <line x1="32" y1="42" x2="32" y2="48" stroke="#8E92A4" strokeWidth="1.5" />
          <line x1="38" y1="42" x2="38" y2="48" stroke="#8E92A4" strokeWidth="1.5" />
        </>
      )}
    </svg>
  );
};
