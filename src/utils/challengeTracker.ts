const CHALLENGE_START = '2026-11-28';
const CHALLENGE_END = '2026-12-31';
const CHALLENGE_TOTAL_DAYS = 34;

export interface ChallengeStatus {
  isMediaMilestone: boolean;
  day: number;
  total: number;
  pct: number;
  moscowDate: string;
  ytSubsCurrent: number;
  ytSubsTarget: number;
  milestonePct: number;
}

function getMoscowDateParts(now = new Date()): { year: number; month: number; day: number; iso: string } {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Moscow',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const iso = formatter.format(now); // YYYY-MM-DD in Europe/Moscow (UTC+3)
  const [year, month, day] = iso.split('-').map(Number);
  return { year, month, day, iso };
}

function toUtcDayMs(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function getNextSubscriberMilestone(currentSubs: number): number {
  const milestones = [
    2000, 2500, 3000, 4000, 5000, 7500, 10000, 15000, 20000, 25000, 50000, 100000,
  ];
  for (const m of milestones) {
    if (currentSubs < m) return m;
  }
  return Math.ceil((currentSubs + 1) / 50000) * 50000;
}

export function getChallengeStatus(
  ytSubsCurrent = 1880,
  now = new Date()
): ChallengeStatus {
  const moscow = getMoscowDateParts(now);
  const currentMs = Date.UTC(moscow.year, moscow.month - 1, moscow.day);
  const startMs = toUtcDayMs(CHALLENGE_START);
  const endMs = toUtcDayMs(CHALLENGE_END);

  const isMediaMilestone = currentMs > endMs;
  const rawDay = Math.floor((currentMs - startMs) / 86_400_000) + 1;
  const day = Math.max(1, Math.min(CHALLENGE_TOTAL_DAYS, rawDay));
  const pct = Math.round((day / CHALLENGE_TOTAL_DAYS) * 100);

  const ytSubsTarget = getNextSubscriberMilestone(ytSubsCurrent);
  const milestonePct = Math.min(
    100,
    Math.max(0, Math.round((ytSubsCurrent / Math.max(1, ytSubsTarget)) * 100))
  );

  return {
    isMediaMilestone,
    day,
    total: CHALLENGE_TOTAL_DAYS,
    pct,
    moscowDate: moscow.iso,
    ytSubsCurrent,
    ytSubsTarget,
    milestonePct,
  };
}
