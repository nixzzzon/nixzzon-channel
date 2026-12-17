import { useEffect, useState } from 'react';
import { LiveMetricsData } from '../types';

export const FALLBACK_LIVE_METRICS: LiveMetricsData = {
  updatedAt: '2026-12-17T18:00:00.000Z',
  youtube: {
    main: {
      handle: '@nixzzzon',
      subscribers: 1880,
      views: 15400,
      videoCount: 0,
    },
    edit: {
      handle: '@nixzzonedit',
      subscribers: 340,
      views: 4200,
      videoCount: 0,
    },
    transmissions: {
      mainVideo: {
        id: '499dpgIw0G4',
        code: 'TRN-01',
        type: 'MAIN_VIDEO',
        channel: '@NIXZZZON',
        title: 'DELIVERING 40 LBS OF REAL LOOT BEFORE TIME RUNS OUT (GTA 6-STAR CHALLENGE)',
        titleRu: 'ДОСТАВКА 40 ФУНТОВ РЕАЛЬНОГО ЛУТА ДО КОНЦА ТАЙМЕРА (GTA 6-STAR CHALLENGE)',
        duration: '18:42',
        durationSec: 1122,
        views: 4200,
        publishedAt: '2026-11-15T12:00:00Z',
        thumbnail: 'https://i.ytimg.com/vi/499dpgIw0G4/maxresdefault.jpg',
        youtubeUrl: 'https://www.youtube.com/watch?v=499dpgIw0G4',
      },
      editLab: {
        id: 'S4kiyoro5sY',
        code: 'TRN-02',
        type: 'EDIT_LAB',
        channel: '@NIXZZONEDIT',
        title: 'THE MATRIX - ACTION TRAILER [4K] / NIXZZON EDIT',
        titleRu: 'МАТРИЦА — ЭКШН-ТРЕЙЛЕР [4K] / NIXZZON EDIT',
        duration: '02:34',
        durationSec: 154,
        views: 1950,
        publishedAt: '2026-10-20T12:00:00Z',
        thumbnail: 'https://i.ytimg.com/vi/S4kiyoro5sY/maxresdefault.jpg',
        youtubeUrl: 'https://www.youtube.com/watch?v=S4kiyoro5sY',
      },
      streamVod: {
        id: 'yPyU7mlA6wo',
        code: 'TRN-03',
        type: 'STREAM_VOD',
        channel: '@NIXZZZON',
        title: 'HOW LONG COULD YOU REALLY SURVIVE IN DAYZ?',
        titleRu: 'СКОЛЬКО БЫ ТЫ РЕАЛЬНО ПРОЖИЛ В DAYZ?',
        duration: '24:15',
        durationSec: 1455,
        views: 3100,
        publishedAt: '2026-11-01T12:00:00Z',
        thumbnail: 'https://i.ytimg.com/vi/yPyU7mlA6wo/maxresdefault.jpg',
        youtubeUrl: 'https://www.youtube.com/watch?v=yPyU7mlA6wo',
      },
    },
    clientEdits: {
      BgwZinUuc_s: {
        id: 'BgwZinUuc_s',
        format: '16:9',
        title: 'CLIENT PRODUCTION // LONG-FORM FEATURE 01',
        duration: '12:40',
        durationSec: 760,
        views: 18400,
        thumbnail: 'https://i.ytimg.com/vi/BgwZinUuc_s/maxresdefault.jpg',
        youtubeUrl: 'https://www.youtube.com/watch?v=BgwZinUuc_s',
      },
      zHQElUhIGG0: {
        id: 'zHQElUhIGG0',
        format: '16:9',
        title: 'CLIENT PRODUCTION // LONG-FORM FEATURE 02',
        duration: '09:18',
        durationSec: 558,
        views: 12700,
        thumbnail: 'https://i.ytimg.com/vi/zHQElUhIGG0/maxresdefault.jpg',
        youtubeUrl: 'https://www.youtube.com/watch?v=zHQElUhIGG0',
      },
      oA_e_s_wuwc: {
        id: 'oA_e_s_wuwc',
        format: '9:16',
        title: 'CLIENT PRODUCTION // VERTICAL SHORT 01',
        duration: '00:54',
        durationSec: 54,
        views: 34200,
        thumbnail: 'https://i.ytimg.com/vi/oA_e_s_wuwc/maxresdefault.jpg',
        youtubeUrl: 'https://www.youtube.com/shorts/oA_e_s_wuwc',
      },
      'cMCV8-9qpwM': {
        id: 'cMCV8-9qpwM',
        format: '9:16',
        title: 'CLIENT PRODUCTION // VERTICAL SHORT 02',
        duration: '00:48',
        durationSec: 48,
        views: 27900,
        thumbnail: 'https://i.ytimg.com/vi/cMCV8-9qpwM/maxresdefault.jpg',
        youtubeUrl: 'https://www.youtube.com/shorts/cMCV8-9qpwM',
      },
    },
  },
  discord: {
    inviteCode: 'rA4r4srRSS',
    members: 237,
    online: 24,
  },
  twitch: {
    login: 'nixzzzon',
    isLive: false,
    viewerCount: 0,
    title: '',
    followers: 420,
    vodHours30d: 84.8,
    vodHoursLabel: '84.8H',
    usedFallbackHours: true,
  },
  telegram: {
    channel: '@nixzzonbaza',
    members: 185,
  },
};

let cachedMetrics: LiveMetricsData | null = null;
let inflightPromise: Promise<LiveMetricsData> | null = null;

async function loadLiveMetrics(): Promise<LiveMetricsData> {
  if (cachedMetrics) return cachedMetrics;
  if (!inflightPromise) {
    inflightPromise = fetch('/data/live-metrics.json', { cache: 'no-cache' })
      .then((res) => (res.ok ? (res.json() as Promise<LiveMetricsData>) : FALLBACK_LIVE_METRICS))
      .then((data) => {
        cachedMetrics = data;
        return data;
      })
      .catch(() => FALLBACK_LIVE_METRICS);
  }
  return inflightPromise;
}

export function useLiveMetrics(): LiveMetricsData {
  const [metrics, setMetrics] = useState<LiveMetricsData>(
    cachedMetrics ?? FALLBACK_LIVE_METRICS
  );

  useEffect(() => {
    let active = true;
    loadLiveMetrics().then((data) => {
      if (active) setMetrics(data);
    });
    return () => {
      active = false;
    };
  }, []);

  return metrics;
}

export function formatCompactCount(num: number): string {
  if (!Number.isFinite(num) || num <= 0) return '0';
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(num >= 10_000 ? 1 : 2).replace(/\.0+$/, '')}K`;
  return String(num);
}
