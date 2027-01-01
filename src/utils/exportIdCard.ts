import { BuffCardId, OperativeProfile, RpgClassId } from '../types';

export interface IdCardExportOptions {
  profile: OperativeProfile;
  buildLabel: string;
  contractCompleted: number;
  isElite: boolean;
  artifactTitle: string;
  rewardCode: string;
  lang: 'en' | 'ru';
}

const WIDTH = 1200;
const HEIGHT = 675;

function loadImageWithCors(src: string, timeoutMs = 6000): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (img: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve(img);
    };
    const timer = window.setTimeout(() => finish(null), timeoutMs);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => finish(img);
    img.onerror = () => finish(null);
    img.src = src;
  });
}

function drawChamferRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  cut: number
) {
  ctx.beginPath();
  ctx.moveTo(x + cut, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h - cut);
  ctx.lineTo(x + w - cut, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + cut);
  ctx.closePath();
}

function drawVectorOperativeAvatar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  avatarId: number
) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 64;
  ctx.scale(s, s);

  ctx.fillStyle = '#060708';
  ctx.fillRect(0, 0, 64, 64);

  const variant = avatarId % 4;
  ctx.lineWidth = 2;

  if (variant === 0) {
    // Recon Helmet
    ctx.strokeStyle = '#F5F5F7';
    ctx.beginPath();
    ctx.moveTo(18, 16);
    ctx.lineTo(46, 16);
    ctx.lineTo(52, 32);
    ctx.lineTo(46, 50);
    ctx.lineTo(18, 50);
    ctx.lineTo(12, 32);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = '#FF2A2A';
    ctx.beginPath();
    ctx.moveTo(18, 26);
    ctx.lineTo(46, 26);
    ctx.lineTo(42, 35);
    ctx.lineTo(22, 35);
    ctx.closePath();
    ctx.fill();
  } else if (variant === 1) {
    // Tactical Visor
    ctx.strokeStyle = '#F5F5F7';
    ctx.beginPath();
    ctx.moveTo(16, 20);
    ctx.lineTo(32, 12);
    ctx.lineTo(48, 20);
    ctx.lineTo(48, 42);
    ctx.lineTo(32, 52);
    ctx.lineTo(16, 42);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = '#FF2A2A';
    ctx.fillRect(19, 27, 11, 5);
    ctx.fillRect(34, 27, 11, 5);
  } else if (variant === 2) {
    // Apex Hex Crest
    ctx.strokeStyle = '#FF2A2A';
    ctx.beginPath();
    ctx.moveTo(32, 8);
    ctx.lineTo(54, 20);
    ctx.lineTo(54, 44);
    ctx.lineTo(32, 56);
    ctx.lineTo(10, 44);
    ctx.lineTo(10, 20);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = '#F5F5F7';
    ctx.beginPath();
    ctx.moveTo(32, 18);
    ctx.lineTo(44, 25);
    ctx.lineTo(44, 39);
    ctx.lineTo(32, 46);
    ctx.lineTo(20, 39);
    ctx.lineTo(20, 25);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = '#FF2A2A';
    ctx.beginPath();
    ctx.moveTo(32, 24);
    ctx.lineTo(38, 32);
    ctx.lineTo(32, 40);
    ctx.lineTo(26, 32);
    ctx.closePath();
    ctx.fill();
  } else {
    // Targeting Core
    ctx.strokeStyle = '#F5F5F7';
    ctx.beginPath();
    ctx.moveTo(32, 10);
    ctx.lineTo(54, 32);
    ctx.lineTo(32, 54);
    ctx.lineTo(10, 32);
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = '#FF2A2A';
    ctx.strokeRect(24, 24, 16, 16);
    ctx.fillStyle = '#F5F5F7';
    ctx.beginPath();
    ctx.arc(32, 32, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function renderIdCardToCanvas(
  options: IdCardExportOptions,
  avatarImg: HTMLImageElement | null,
  logoImg: HTMLImageElement | null
): HTMLCanvasElement | null {
  const {
    profile,
    buildLabel,
    contractCompleted,
    isElite,
    artifactTitle,
    rewardCode,
    lang,
  } = options;

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // 1. Deep Void Canvas
  ctx.fillStyle = '#060708';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // 2. Subtle engineering grid + dither dots
  ctx.strokeStyle = 'rgba(245, 245, 247, 0.035)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < WIDTH; gx += 48) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, HEIGHT);
    ctx.stroke();
  }
  for (let gy = 0; gy < HEIGHT; gy += 48) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(WIDTH, gy);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(245, 245, 247, 0.06)';
  for (let dx = 40; dx < WIDTH - 40; dx += 20) {
    for (let dy = 40; dy < HEIGHT - 40; dy += 20) {
      ctx.fillRect(dx, dy, 1.5, 1.5);
    }
  }

  // 3. Outer chamfered tactical card frame
  drawChamferRect(ctx, 44, 44, WIDTH - 88, HEIGHT - 88, 28);
  ctx.fillStyle = '#111215';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = isElite ? '#FF2A2A' : '#26282E';
  ctx.stroke();

  // Diagonal subtle red slash accent in top-right
  ctx.save();
  drawChamferRect(ctx, 44, 44, WIDTH - 88, HEIGHT - 88, 28);
  ctx.clip();
  ctx.fillStyle = 'rgba(255, 42, 42, 0.1)';
  ctx.beginPath();
  ctx.moveTo(WIDTH - 340, 0);
  ctx.lineTo(WIDTH, 0);
  ctx.lineTo(WIDTH, 320);
  ctx.closePath();
  ctx.fill();

  // Left vertical red accent bar
  ctx.fillStyle = '#FF2A2A';
  ctx.fillRect(44, 44, 6, HEIGHT - 88);
  ctx.restore();

  // 4. Corner crosshair brackets
  const corners = [
    [64, 64, 1, 1],
    [WIDTH - 64, 64, -1, 1],
    [64, HEIGHT - 64, 1, -1],
    [WIDTH - 64, HEIGHT - 64, -1, -1],
  ];
  ctx.strokeStyle = '#FF2A2A';
  ctx.lineWidth = 2;
  corners.forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * 18);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * 18, cy);
    ctx.stroke();
  });

  // 5. Top HUD header strip
  ctx.fillStyle = '#FF2A2A';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText(
    isElite ? 'ELITE OPERATIVE // CLEARANCE S' : 'OPERATIVE ID CARD // LOCAL PASS',
    86,
    98
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = '#9499A4';
  ctx.font = '600 16px "JetBrains Mono", monospace';
  ctx.fillText(`LVL ${profile.level}  //  ${profile.xp} XP`, WIDTH - 86, 98);
  ctx.textAlign = 'left';

  // Horizontal divider
  ctx.strokeStyle = '#26282E';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(86, 122);
  ctx.lineTo(WIDTH - 86, 122);
  ctx.stroke();

  // 6. Avatar (local /assets/operator-avatar.webp for NIXZZON, OAuth avatar with CORS fallback, or vector avatar)
  const avatarX = 86;
  const avatarY = 160;
  const avatarSize = 216;
  ctx.fillStyle = '#060708';
  ctx.fillRect(avatarX - 2, avatarY - 2, avatarSize + 4, avatarSize + 4);
  ctx.strokeStyle = '#FF2A2A';
  ctx.lineWidth = 2;
  ctx.strokeRect(avatarX - 2, avatarY - 2, avatarSize + 4, avatarSize + 4);

  if (avatarImg) {
    try {
      ctx.save();
      ctx.beginPath();
      ctx.rect(avatarX, avatarY, avatarSize, avatarSize);
      ctx.clip();
      const natW = avatarImg.naturalWidth || avatarImg.width || avatarSize;
      const natH = avatarImg.naturalHeight || avatarImg.height || avatarSize;
      const scale = Math.max(avatarSize / natW, avatarSize / natH);
      const drawW = natW * scale;
      const drawH = natH * scale;
      const drawX = avatarX + (avatarSize - drawW) / 2;
      const drawY =
        profile.callsign.trim().toUpperCase() === 'NIXZZON'
          ? avatarY
          : avatarY + (avatarSize - drawH) / 2;
      ctx.drawImage(avatarImg, drawX, drawY, drawW, drawH);
      ctx.restore();
    } catch {
      drawVectorOperativeAvatar(ctx, avatarX, avatarY, avatarSize, profile.avatarId);
    }
  } else {
    drawVectorOperativeAvatar(ctx, avatarX, avatarY, avatarSize, profile.avatarId);
  }

  // Subtle status badge under avatar
  ctx.fillStyle = '#060708';
  ctx.fillRect(avatarX, avatarY + avatarSize + 18, avatarSize, 40);
  ctx.strokeStyle = isElite ? '#FF2A2A' : '#26282E';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(avatarX, avatarY + avatarSize + 18, avatarSize, 40);
  ctx.fillStyle = isElite ? '#FF2A2A' : '#F5F5F7';
  ctx.font = '700 15px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(
    isElite ? 'ELITE OPERATIVE' : profile.role,
    avatarX + avatarSize / 2,
    avatarY + avatarSize + 44
  );
  ctx.textAlign = 'left';

  // 7. Right Main Identity Block
  const infoX = 348;

  ctx.fillStyle = '#9499A4';
  ctx.font = '600 15px "JetBrains Mono", monospace';
  ctx.fillText(lang === 'ru' ? 'ПОЗЫВНОЙ ОПЕРАТИВНИКА' : 'OPERATIVE CALLSIGN', infoX, 182);

  ctx.fillStyle = '#F5F5F7';
  ctx.font = '800 72px "Tektur", "Space Grotesk", sans-serif';
  ctx.fillText(profile.callsign.toUpperCase(), infoX, 256);

  ctx.fillStyle = '#FF2A2A';
  ctx.font = '700 22px "Tektur", "Space Grotesk", sans-serif';
  ctx.fillText(`// ${buildLabel.toUpperCase()}`, infoX, 298);

  // 8. 3-Step Contract Progress Blocks
  ctx.fillStyle = '#9499A4';
  ctx.font = '600 14px "JetBrains Mono", monospace';
  ctx.fillText(
    `${lang === 'ru' ? 'ОПЕРАТИВНЫЙ КОНТРАКТ' : 'OPERATIONAL CONTRACT'}  [${contractCompleted}/3]`,
    infoX,
    348
  );

  for (let i = 0; i < 3; i++) {
    const bw = 228;
    const bx = infoX + i * (bw + 16);
    const by = 366;
    const done = i < contractCompleted;
    ctx.fillStyle = done ? '#FF2A2A' : '#17191E';
    ctx.fillRect(bx, by, bw, 14);
    ctx.strokeStyle = done ? '#FF2A2A' : '#26282E';
    ctx.strokeRect(bx, by, bw, 14);
  }

  // 9. Artifact / Promo Box
  const boxY = 420;
  const boxW = WIDTH - 86 - infoX;
  drawChamferRect(ctx, infoX, boxY, boxW, 112, 16);
  ctx.fillStyle = '#060708';
  ctx.fill();
  ctx.strokeStyle = '#26282E';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#9499A4';
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillText(
    lang === 'ru' ? 'ВЫБИТЫЙ АРТЕФАКТ И КОД РОЛИ / ПРОМО' : 'UNLOCKED ARTIFACT & DISCORD / PROMO CODE',
    infoX + 26,
    boxY + 36
  );

  ctx.fillStyle = '#F5F5F7';
  ctx.font = '700 22px "Tektur", "Space Grotesk", sans-serif';
  ctx.fillText(artifactTitle.slice(0, 38), infoX + 26, boxY + 72);

  // Code chip on right side of artifact box
  ctx.textAlign = 'right';
  ctx.fillStyle = '#FF2A2A';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText(rewardCode, infoX + boxW - 26, boxY + 72);
  ctx.textAlign = 'left';

  // 10. Footer Branding & Local Logo
  if (logoImg) {
    ctx.drawImage(logoImg, 86, HEIGHT - 102, 34, 34);
  }

  ctx.fillStyle = '#F5F5F7';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText('NIXZZON.CHANNEL // BRO BAZA', logoImg ? 132 : 86, HEIGHT - 79);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#9499A4';
  ctx.font = '500 14px "JetBrains Mono", monospace';
  const dateStr = new Date().toISOString().slice(0, 10);
  const badgeText = profile.provider
    ? `CLOUD VERIFIED (${profile.provider.toUpperCase()})`
    : 'VERIFIED LOCAL ID';
  ctx.fillText(`${badgeText}  ·  ${dateStr}`, WIDTH - 86, HEIGHT - 79);

  return canvas;
}

export async function exportOperativeIdCardPng(
  options: IdCardExportOptions
): Promise<void> {
  const { profile } = options;
  const isNixzzon = profile.callsign.trim().toUpperCase() === 'NIXZZON';
  const avatarSrc = isNixzzon
    ? '/assets/operator-avatar.webp'
    : profile.avatarUrl || null;

  const [avatarImg, logoImg] = await Promise.all([
    avatarSrc ? loadImageWithCors(avatarSrc) : Promise.resolve(null),
    loadImageWithCors('/assets/logo.png'),
  ]);

  let canvas = renderIdCardToCanvas(options, avatarImg, logoImg);
  if (!canvas) return;

  let dataUrl: string;
  try {
    dataUrl = canvas.toDataURL('image/png');
  } catch {
    // Fallback if external avatar tainted the canvas via CORS
    canvas = renderIdCardToCanvas(options, null, logoImg);
    if (!canvas) return;
    dataUrl = canvas.toDataURL('image/png');
  }

  const link = document.createElement('a');
  const safeCallsign =
    profile.callsign.replace(/[^A-Z0-9_-]/gi, '').toUpperCase() || 'OPERATIVE';
  link.download = `nixzzon-id-${safeCallsign}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function getBuildDisplayLabel(
  rpgClass: RpgClassId | null,
  lang: 'en' | 'ru'
): string {
  if (!rpgClass) return lang === 'ru' ? 'БИЛД НЕ ВЫБРАН' : 'UNASSIGNED BUILD';
  if (rpgClass === 'CYBER_ATHLETE') return 'CYBER ATHLETE';
  if (rpgClass === 'CONTENT_ARCHITECT') return 'CONTENT ARCHITECT';
  return 'SOLO SURVIVOR';
}

export function getArtifactFallbackCode(cardId: BuffCardId | null): string {
  if (!cardId) return 'NIX-GUEST';
  if (cardId === 'overclocked_timeline') return 'NIX-DROP-10';
  if (cardId === 'endurance_core') return 'SFX-VAULT-BONUS';
  if (cardId === 'night_ops') return 'SHADOW-OP';
  return 'NIX-4K-PACK';
}
