#!/usr/bin/env node
/**
 * NIXZZON.CHANNEL — Live Telemetry Sync Engine (Sprint 6)
 * Fetches YouTube Data API v3, Discord Invite Stats, Twitch Helix/DecAPI,
 * and Telegram channel counts into public/data/live-metrics.json.
 * Always preserves fallback values and exits 0 on errors or missing secrets.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(ROOT_DIR, 'public', 'data', 'live-metrics.json');

const CLIENT_VIDEO_IDS = ['BgwZinUuc_s', 'zHQElUhIGG0', 'oA_e_s_wuwc', 'cMCV8-9qpwM'];
const DISCORD_INVITE = 'rA4r4srRSS';
const TWITCH_LOGIN = 'nixzzzon';
const TELEGRAM_CHANNEL = 'nixzzonbaza';
const REQUEST_TIMEOUT_MS = 9000;

const DEFAULT_METRICS = {
  updatedAt: new Date().toISOString(),
  youtube: {
    main: { handle: '@nixzzzon', subscribers: 1880, views: 15400, videoCount: 0 },
    edit: { handle: '@nixzzonedit', subscribers: 340, views: 4200, videoCount: 0 },
    transmissions: {
      mainVideo: {
        id: '499dpgIw0G4',
        code: 'TRN-01',
        type: 'MAIN_VIDEO',
        channel: '@NIXZZZON',
        title: 'DELIVERING 40 LBS OF REAL LOOT BEFORE TIME RUNS OUT (GTA 6-STAR CHALLENGE)',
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
  discord: { inviteCode: DISCORD_INVITE, members: 237, online: 24 },
  twitch: {
    login: TWITCH_LOGIN,
    isLive: false,
    viewerCount: 0,
    title: '',
    followers: 420,
    vodHours30d: 84.8,
    vodHoursLabel: '84.8H',
    usedFallbackHours: true,
  },
  telegram: { channel: `@${TELEGRAM_CHANNEL}`, members: 185 },
};

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

async function loadEnvFile(filePath) {
  const vars = {};
  try {
    const content = await fs.readFile(filePath, 'utf8');
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIndex = line.indexOf('=');
      if (eqIndex <= 0) continue;
      const key = line.slice(0, eqIndex).trim();
      let val = line.slice(eqIndex + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (key && !(key in vars)) {
        vars[key] = val;
      }
    }
  } catch {
    // Missing env file is fine
  }
  return vars;
}

async function pingSupabaseKeepAlive() {
  const [prodEnv, localEnv] = await Promise.all([
    loadEnvFile(path.join(ROOT_DIR, '.env.production')),
    loadEnvFile(path.join(ROOT_DIR, '.env.local')),
  ]);

  const supabaseUrl = (
    process.env.VITE_SUPABASE_URL ||
    localEnv.VITE_SUPABASE_URL ||
    prodEnv.VITE_SUPABASE_URL ||
    ''
  )
    .trim()
    .replace(/\/+$/, '');
  const supabaseAnonKey = (
    process.env.VITE_SUPABASE_ANON_KEY ||
    localEnv.VITE_SUPABASE_ANON_KEY ||
    prodEnv.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();

  if (!supabaseUrl || !supabaseAnonKey) {
    console.log('[sync] Supabase env vars not set — skipping keep-alive ping.');
    return;
  }

  try {
    const res = await fetchWithTimeout(
      `${supabaseUrl}/rest/v1/operative_profiles?select=id&limit=1`,
      {
        method: 'GET',
        headers: {
          apikey: supabaseAnonKey,
        },
      }
    );
    if (res.ok) {
      console.log(`[sync] Supabase keep-alive OK (HTTP ${res.status}).`);
    } else {
      console.warn(`[sync] Supabase keep-alive HTTP ${res.status} (non-fatal).`);
    }
  } catch (err) {
    console.warn('[sync] Supabase keep-alive failed (non-fatal):', err.message);
  }
}

async function fetchJson(url, options = {}) {
  const res = await fetchWithTimeout(url, options);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.json();
}

function parseIsoDurationSec(iso) {
  if (!iso || typeof iso !== 'string') return 0;
  const m = iso.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!m) return 0;
  const h = Number(m[1] || 0);
  const min = Number(m[2] || 0);
  const s = Number(m[3] || 0);
  return h * 3600 + min * 60 + s;
}

function parseTwitchDurationSec(str) {
  if (!str || typeof str !== 'string') return 0;
  let total = 0;
  const h = str.match(/(\d+)h/);
  const m = str.match(/(\d+)m/);
  const s = str.match(/(\d+)s/);
  if (h) total += Number(h[1]) * 3600;
  if (m) total += Number(m[1]) * 60;
  if (s) total += Number(s[1]);
  return total;
}

function formatDurationClock(totalSec) {
  const sec = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function pickBestThumbnail(thumbnails, videoId) {
  return (
    thumbnails?.maxres?.url ||
    thumbnails?.standard?.url ||
    thumbnails?.high?.url ||
    thumbnails?.medium?.url ||
    `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
  );
}

async function isYouTubeShort(videoId) {
  try {
    const res = await fetchWithTimeout(`https://www.youtube.com/shorts/${videoId}`, {
      method: 'HEAD',
      redirect: 'manual',
    });
    // 200 => valid Shorts endpoint; 302/303 => redirects to /watch?v= (horizontal video)
    return res.status === 200;
  } catch {
    return false;
  }
}

function mapVideoRecord(video, extra = {}) {
  const durationSec = parseIsoDurationSec(video?.contentDetails?.duration);
  const id = video.id;
  const isShort = extra.format === '9:16';
  return {
    id,
    ...extra,
    title: video?.snippet?.title || extra.title || id,
    duration: formatDurationClock(durationSec),
    durationSec,
    views: Number(video?.statistics?.viewCount ?? extra.views ?? 0),
    publishedAt: video?.snippet?.publishedAt || extra.publishedAt,
    thumbnail: pickBestThumbnail(video?.snippet?.thumbnails, id),
    youtubeUrl: isShort
      ? `https://www.youtube.com/shorts/${id}`
      : `https://www.youtube.com/watch?v=${id}`,
  };
}

async function syncYouTube(currentYoutube) {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    console.log('[sync] YOUTUBE_API_KEY not set — preserving YouTube fallback.');
    return currentYoutube;
  }

  const next = structuredClone(currentYoutube);
  const base = 'https://www.googleapis.com/youtube/v3';

  async function fetchChannelAndVideos(handle, maxResults) {
    const chUrl = `${base}/channels?part=statistics,contentDetails&forHandle=${encodeURIComponent(handle)}&key=${encodeURIComponent(apiKey)}`;
    const chData = await fetchJson(chUrl);
    const channel = chData?.items?.[0];
    if (!channel) return { stats: null, videos: [] };

    const stats = {
      handle: `@${handle}`,
      subscribers: Number(channel.statistics?.subscriberCount ?? 0),
      views: Number(channel.statistics?.viewCount ?? 0),
      videoCount: Number(channel.statistics?.videoCount ?? 0),
    };

    const uploadsId = channel.contentDetails?.relatedPlaylists?.uploads;
    if (!uploadsId) return { stats, videos: [] };

    const plUrl = `${base}/playlistItems?part=contentDetails&playlistId=${encodeURIComponent(uploadsId)}&maxResults=${maxResults}&key=${encodeURIComponent(apiKey)}`;
    const plData = await fetchJson(plUrl);
    const ids = (plData?.items || [])
      .map((it) => it?.contentDetails?.videoId)
      .filter(Boolean);

    if (ids.length === 0) return { stats, videos: [] };

    const vidUrl = `${base}/videos?part=snippet,contentDetails,statistics,liveStreamingDetails&id=${encodeURIComponent(ids.join(','))}&key=${encodeURIComponent(apiKey)}`;
    const vidData = await fetchJson(vidUrl);
    const videos = (vidData?.items || []).sort(
      (a, b) =>
        new Date(b?.snippet?.publishedAt || 0).getTime() -
        new Date(a?.snippet?.publishedAt || 0).getTime()
    );

    return { stats, videos };
  }

  try {
    const [mainRes, editRes] = await Promise.all([
      fetchChannelAndVideos('nixzzzon', 25),
      fetchChannelAndVideos('nixzzonedit', 10),
    ]);

    if (mainRes.stats && mainRes.stats.subscribers > 0) {
      next.main = mainRes.stats;
    }
    if (editRes.stats && editRes.stats.subscribers > 0) {
      next.edit = editRes.stats;
    }

    // 1) Latest Main Video (@nixzzzon): no liveStreamingDetails, duration > 180s, and NOT a Short
    let mainCandidate = null;
    for (const v of mainRes.videos) {
      if (v.liveStreamingDetails) continue;
      if (parseIsoDurationSec(v.contentDetails?.duration) <= 180) continue;
      if (await isYouTubeShort(v.id)) continue;
      mainCandidate = v;
      break;
    }
    if (mainCandidate) {
      next.transmissions.mainVideo = mapVideoRecord(mainCandidate, {
        code: 'TRN-01',
        type: 'MAIN_VIDEO',
        channel: '@NIXZZZON',
      });
    }

    // 2) Latest Edit Lab (@nixzzonedit): non-Short horizontal video (priority duration > 60s)
    const editNonStreams = editRes.videos.filter((v) => !v.liveStreamingDetails);
    let editCandidate = null;
    let editFallbackHorizontal = null;
    for (const v of editNonStreams) {
      if (await isYouTubeShort(v.id)) continue;
      if (!editFallbackHorizontal) editFallbackHorizontal = v;
      if (parseIsoDurationSec(v.contentDetails?.duration) > 60) {
        editCandidate = v;
        break;
      }
    }
    editCandidate = editCandidate || editFallbackHorizontal;
    if (editCandidate) {
      next.transmissions.editLab = mapVideoRecord(editCandidate, {
        code: 'TRN-02',
        type: 'EDIT_LAB',
        channel: '@NIXZZONEDIT',
      });
    }

    // 3) Latest Stream VOD (@nixzzzon): has liveStreamingDetails & duration > 300s
    const vodCandidate = mainRes.videos.find(
      (v) => Boolean(v.liveStreamingDetails) && parseIsoDurationSec(v.contentDetails?.duration) > 300
    );
    if (vodCandidate) {
      next.transmissions.streamVod = mapVideoRecord(vodCandidate, {
        code: 'TRN-03',
        type: 'STREAM_VOD',
        channel: '@NIXZZZON',
      });
    }

    // Separate call for 4 pinned client production videos
    const clientUrl = `${base}/videos?part=snippet,contentDetails,statistics&id=${encodeURIComponent(CLIENT_VIDEO_IDS.join(','))}&key=${encodeURIComponent(apiKey)}`;
    const clientData = await fetchJson(clientUrl);
    for (const video of clientData?.items || []) {
      const existing = next.clientEdits[video.id] || {};
      next.clientEdits[video.id] = mapVideoRecord(video, {
        format: existing.format || '16:9',
      });
    }

    console.log(
      `[sync] YouTube updated: @nixzzzon=${next.main.subscribers} subs, @nixzzonedit=${next.edit.subscribers} subs`
    );
  } catch (err) {
    console.warn('[sync] YouTube sync failed, keeping fallback:', err.message);
  }

  return next;
}

async function syncDiscord(currentDiscord) {
  try {
    const data = await fetchJson(
      `https://discord.com/api/v9/invites/${DISCORD_INVITE}?with_counts=true`,
      { headers: { 'User-Agent': 'nixzzon-metrics-sync/1.0' } }
    );
    const members = Number(data?.approximate_member_count);
    const online = Number(data?.approximate_presence_count);
    if (Number.isFinite(members) && members > 0) {
      console.log(`[sync] Discord updated: members=${members}, online=${online}`);
      return {
        inviteCode: DISCORD_INVITE,
        members,
        online: Number.isFinite(online) ? online : currentDiscord.online,
      };
    }
  } catch (err) {
    console.warn('[sync] Discord sync failed, keeping fallback:', err.message);
  }
  return currentDiscord;
}

async function syncTwitch(currentTwitch) {
  const next = structuredClone(currentTwitch);
  const clientId = process.env.TWITCH_CLIENT_ID;
  const clientSecret = process.env.TWITCH_CLIENT_SECRET;

  // 1) DecAPI public endpoints (live uptime + follower count)
  try {
    const [uptimeRes, followRes] = await Promise.all([
      fetchWithTimeout(`https://decapi.me/twitch/uptime/${TWITCH_LOGIN}`),
      fetchWithTimeout(`https://decapi.me/twitch/followcount/${TWITCH_LOGIN}`),
    ]);
    if (uptimeRes.ok) {
      const txt = (await uptimeRes.text()).trim();
      const offline = /offline|not found|error/i.test(txt);
      next.isLive = !offline && txt.length > 0;
    }
    if (followRes.ok) {
      const fTxt = (await followRes.text()).trim();
      const parsed = Number(fTxt.replace(/[^\d]/g, ''));
      if (Number.isFinite(parsed) && parsed > 0) {
        next.followers = parsed;
      }
    }
  } catch (err) {
    console.warn('[sync] Twitch DecAPI check failed:', err.message);
  }

  // 2) Twitch Helix OAuth for stream details & 30-day archived VOD hours
  if (clientId && clientSecret) {
    try {
      const tokenParams = new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'client_credentials',
      });
      const tokenRes = await fetchJson(
        `https://id.twitch.tv/oauth2/token?${tokenParams.toString()}`,
        { method: 'POST' }
      );
      const accessToken = tokenRes?.access_token;
      if (accessToken) {
        const headers = {
          'Client-Id': clientId,
          Authorization: `Bearer ${accessToken}`,
        };

        const usersData = await fetchJson(
          `https://api.twitch.tv/helix/users?login=${TWITCH_LOGIN}`,
          { headers }
        );
        const userId = usersData?.data?.[0]?.id;

        if (userId) {
          const [streamsData, followersData, videosData] = await Promise.all([
            fetchJson(`https://api.twitch.tv/helix/streams?user_id=${userId}`, { headers }),
            fetchJson(
              `https://api.twitch.tv/helix/channels/followers?broadcaster_id=${userId}`,
              { headers }
            ).catch(() => null),
            fetchJson(
              `https://api.twitch.tv/helix/videos?user_id=${userId}&type=archive&first=100`,
              { headers }
            ).catch(() => null),
          ]);

          const liveStream = streamsData?.data?.[0];
          if (liveStream) {
            next.isLive = true;
            next.viewerCount = Number(liveStream.viewer_count ?? 0);
            next.title = liveStream.title || '';
          } else {
            next.isLive = false;
            next.viewerCount = 0;
            next.title = '';
          }

          if (followersData && typeof followersData.total === 'number') {
            next.followers = followersData.total;
          }

          const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
          const archives = (videosData?.data || []).filter(
            (v) => new Date(v.created_at).getTime() >= thirtyDaysAgo
          );
          const totalSec = archives.reduce(
            (acc, v) => acc + parseTwitchDurationSec(v.duration),
            0
          );
          const hours = Math.round((totalSec / 3600) * 10) / 10;
          if (hours > 0) {
            next.vodHours30d = hours;
            next.vodHoursLabel = `${hours.toFixed(1)}H`;
            next.usedFallbackHours = false;
          } else {
            // Fallback when Twitch purged VODs older than 14 days
            next.vodHours30d = 84.8;
            next.vodHoursLabel = '84.8H';
            next.usedFallbackHours = true;
          }
        }
      }
      console.log(
        `[sync] Twitch updated: live=${next.isLive}, followers=${next.followers}, hours=${next.vodHoursLabel}`
      );
    } catch (err) {
      console.warn('[sync] Twitch Helix failed, keeping fallback:', err.message);
    }
  } else {
    console.log('[sync] TWITCH_CLIENT_ID/SECRET not set — using DecAPI + 84.8H fallback.');
  }

  return next;
}

async function syncTelegram(currentTelegram) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (token) {
    try {
      const data = await fetchJson(
        `https://api.telegram.org/bot${token}/getChatMemberCount?chat_id=@${TELEGRAM_CHANNEL}`
      );
      if (data?.ok && typeof data.result === 'number' && data.result > 0) {
        console.log(`[sync] Telegram Bot API updated: members=${data.result}`);
        return { channel: `@${TELEGRAM_CHANNEL}`, members: data.result };
      }
    } catch (err) {
      console.warn('[sync] Telegram Bot API failed, trying public page:', err.message);
    }
  }

  try {
    const res = await fetchWithTimeout(`https://t.me/${TELEGRAM_CHANNEL}`, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; nixzzon-metrics-sync/1.0; +https://nixzzon.channel)',
      },
    });
    if (res.ok) {
      const html = await res.text();
      const match = html.match(
        /class="tgme_page_extra"[^>]*>([\d\s.,]+)\s*(subscribers|members|подписчик)/i
      );
      if (match) {
        const count = Number(match[1].replace(/[^\d]/g, ''));
        if (Number.isFinite(count) && count > 0) {
          console.log(`[sync] Telegram public page updated: members=${count}`);
          return { channel: `@${TELEGRAM_CHANNEL}`, members: count };
        }
      }
    }
  } catch (err) {
    console.warn('[sync] Telegram public parse failed, keeping fallback:', err.message);
  }

  return currentTelegram;
}

async function readCurrentMetrics() {
  try {
    const raw = await fs.readFile(OUTPUT_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_METRICS,
      ...parsed,
      youtube: {
        ...DEFAULT_METRICS.youtube,
        ...(parsed.youtube || {}),
        transmissions: {
          ...DEFAULT_METRICS.youtube.transmissions,
          ...(parsed.youtube?.transmissions || {}),
        },
        clientEdits: {
          ...DEFAULT_METRICS.youtube.clientEdits,
          ...(parsed.youtube?.clientEdits || {}),
        },
      },
      discord: { ...DEFAULT_METRICS.discord, ...(parsed.discord || {}) },
      twitch: { ...DEFAULT_METRICS.twitch, ...(parsed.twitch || {}) },
      telegram: { ...DEFAULT_METRICS.telegram, ...(parsed.telegram || {}) },
    };
  } catch {
    return structuredClone(DEFAULT_METRICS);
  }
}

async function main() {
  const current = await readCurrentMetrics();

  const [youtube, discord, twitch, telegram] = await Promise.all([
    syncYouTube(current.youtube),
    syncDiscord(current.discord),
    syncTwitch(current.twitch),
    syncTelegram(current.telegram),
    pingSupabaseKeepAlive(),
  ]);

  const output = {
    updatedAt: new Date().toISOString(),
    youtube,
    discord,
    twitch,
    telegram,
  };

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
  console.log(`[sync] Wrote ${path.relative(ROOT_DIR, OUTPUT_PATH)}`);
}

main().catch((err) => {
  console.warn('[sync] Unexpected error (exiting 0 safely):', err?.message || err);
  process.exit(0);
});
