import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { User } from '@supabase/supabase-js';
import {
  Achievement,
  ActivityLogEntry,
  AuthProvider,
  BeaconId,
  BuffCardId,
  OperativeProfile,
  OperativeRole,
  QuestId,
  RewardBonusId,
  RpgClassId,
} from '../types';
import { useTacticalAudio } from '../hooks/useTacticalAudio';
import { TOTAL_OPERATIVE_AVATARS } from '../components/OperativeAvatars';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const STORAGE_KEY = 'nixzzon_operative_profile_v3';
const MAX_ACTIVITY_LOG = 30;
const AUTO_SAVE_DEBOUNCE_MS = 800;

export const PROMO_CODE = 'NIX-DROP-10';
export const LEVEL_THRESHOLDS = [0, 80, 180, 320, 500];

const VALID_QUESTS: QuestId[] = [
  'explore_sections',
  'toggle_comms',
  'hero_recon',
  'class_calibration',
  'watch_transmission',
  'watch_client_edit',
  'arsenal_inspect',
  'card_drop',
];

const VALID_BUFF_CARDS: BuffCardId[] = [
  'overclocked_timeline',
  'endurance_core',
  'night_ops',
  'alpha_creator',
];

const VALID_BONUSES: RewardBonusId[] = [
  'NIX_DROP_10',
  'SECRET_SFX_DROP',
  'BRO_BAZA_PASS',
  'NIXZZON_WALLPAPERS',
];

const VALID_CLASSES: RpgClassId[] = [
  'CYBER_ATHLETE',
  'CONTENT_ARCHITECT',
  'SOLO_SURVIVOR',
];

const VALID_ROLES: OperativeRole[] = ['CLIENT', 'CREATOR', 'OPERATIVE'];
const VALID_BEACONS: BeaconId[] = ['profile', 'hero_video', 'codex', 'card_drop'];

export const ACHIEVEMENTS_CATALOG: Achievement[] = [
  {
    id: 'FIRST_SIGNAL',
    titleEn: 'SIGNAL LOCK',
    titleRu: 'ЗАХВАТ СИГНАЛА',
    descEn: 'Initialized local operative telemetry.',
    descRu: 'Инициализирована локальная телеметрия.',
    xp: 0,
  },
  {
    id: 'SECTOR_SCOUT',
    titleEn: 'SECTOR SCOUT',
    titleRu: 'РАЗВЕДКА СЕКТОРОВ',
    descEn: 'Explored 3+ tactical sectors across the HUD.',
    descRu: 'Изучены 3+ тактических сектора HUD.',
    xp: 60,
    questId: 'explore_sections',
  },
  {
    id: 'COMMS_CALIBRATOR',
    titleEn: 'COMMS CALIBRATOR',
    titleRu: 'КАЛИБРОВКА СВЯЗИ',
    descEn: 'Toggled EN/RU language or SFX audio.',
    descRu: 'Переключен язык EN/RU или звук SFX.',
    xp: 35,
    questId: 'toggle_comms',
  },
  {
    id: 'VIEWFINDER_ACE',
    titleEn: 'HERO MONITOR',
    titleRu: 'ОПЕРАТОР ЭКРАНА',
    descEn: 'Interacted with Hero monitor or metrics.',
    descRu: 'Проверены видеоплеер или метрики Hero.',
    xp: 45,
    questId: 'hero_recon',
  },
  {
    id: 'CLASS_CALIBRATED',
    titleEn: 'BUILD LOCKED',
    titleRu: 'БИЛД ВЫБРАН',
    descEn: 'Selected your RPG build in Sector 02.',
    descRu: 'Выбран персональный RPG-билд в Секторе 02.',
    xp: 150,
    questId: 'class_calibration',
  },
  {
    id: 'SIGNAL_WATCHER',
    titleEn: 'FEED WATCHER',
    titleRu: 'АНАЛИТИК ЭФИРА',
    descEn: 'Launched a transmission in Sector 03.',
    descRu: 'Открыта трансляция в Секторе 03.',
    xp: 50,
    questId: 'watch_transmission',
  },
  {
    id: 'CUT_INSPECTOR',
    titleEn: 'CUT INSPECTOR',
    titleRu: 'АНАЛИТИК КЕЙСОВ',
    descEn: 'Inspected a client production edit in Sector 04.',
    descRu: 'Изучен клиентский кейс в Секторе 04.',
    xp: 50,
    questId: 'watch_client_edit',
  },
  {
    id: 'LOADOUT_SCOUT',
    titleEn: 'ARSENAL SCOUT',
    titleRu: 'РАЗВЕДКА АРСЕНАЛА',
    descEn: 'Inspected checkout in Sector 05 Arsenal.',
    descRu: 'Открыто оформление товара в Арсенале.',
    xp: 75,
    questId: 'arsenal_inspect',
  },
  {
    id: 'CARD_PROTOCOL',
    titleEn: 'TACTICAL DROP',
    titleRu: 'ТАКТИЧЕСКИЙ ДРОП',
    descEn: 'Drew a Tactical Card in Sector 07.',
    descRu: 'Открыта карта-награда в Секторе 07.',
    xp: 100,
    questId: 'card_drop',
  },
];

export type CloudSyncStatus = 'idle' | 'syncing' | 'synced' | 'error';

export interface CloudUserInfo {
  id: string;
  provider: AuthProvider;
  email?: string | null;
}

interface CloudOperativeRow {
  id: string;
  callsign: string | null;
  avatar_url: string | null;
  provider: string | null;
  xp: number | null;
  level: number | null;
  selected_build: string | null;
  contract_steps: unknown;
  inventory: unknown;
  activity_log: unknown;
  updated_at?: string | null;
}

function sanitizeCallsign(raw: string | undefined | null): string {
  if (!raw) return '';
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 14);
}

function isAutoCallsign(callsign: string): boolean {
  return /^OP-\d{4}$/.test(callsign.trim().toUpperCase());
}

function isSafeAvatarUrl(url: unknown): url is string {
  return typeof url === 'string' && /^https:\/\//i.test(url.trim());
}

function extractAuthProvider(user: User): AuthProvider {
  const appProvider = String(user.app_metadata?.provider || '').toLowerCase();
  if (appProvider === 'discord' || appProvider === 'google') {
    return appProvider;
  }
  const identityProvider = String(
    user.identities?.[0]?.provider || ''
  ).toLowerCase();
  if (identityProvider === 'discord') return 'discord';
  return 'google';
}

function extractOAuthMetadata(user: User): {
  callsign: string;
  avatarUrl: string | null;
} {
  const meta = (user.user_metadata || {}) as Record<string, unknown>;
  const customClaims = (meta.custom_claims || {}) as Record<string, unknown>;

  const nameCandidates = [
    customClaims.global_name,
    meta.preferred_username,
    meta.user_name,
    meta.full_name,
    meta.name,
    user.email ? user.email.split('@')[0] : '',
  ];

  let callsign = '';
  for (const candidate of nameCandidates) {
    if (typeof candidate === 'string') {
      const cleaned = sanitizeCallsign(candidate);
      if (cleaned) {
        callsign = cleaned;
        break;
      }
    }
  }

  const avatarCandidate = meta.avatar_url ?? meta.picture;
  const avatarUrl = isSafeAvatarUrl(avatarCandidate)
    ? avatarCandidate.trim()
    : null;

  return { callsign, avatarUrl };
}

function uniqueStrings<T extends string>(
  lists: (readonly unknown[] | undefined)[],
  allowed?: readonly T[]
): T[] {
  const set = new Set<T>();
  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (typeof item !== 'string') continue;
      if (!allowed || allowed.includes(item as T)) {
        set.add(item as T);
      }
    }
  }
  return Array.from(set);
}

function parseLogEntryTimestamp(entry: ActivityLogEntry): number {
  const match = entry.id.match(/^(\d{10,})-/);
  return match ? Number(match[1]) : 0;
}

function parseCloudActivityLog(raw: unknown): ActivityLogEntry[] {
  if (!Array.isArray(raw)) return [];
  const entries: ActivityLogEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<ActivityLogEntry>;
    if (
      typeof obj.actionEn === 'string' &&
      typeof obj.actionRu === 'string' &&
      typeof obj.timestamp === 'string'
    ) {
      entries.push({
        id:
          typeof obj.id === 'string' && obj.id
            ? obj.id
            : `cloud-${obj.timestamp}-${obj.actionEn.slice(0, 12)}`,
        timestamp: obj.timestamp,
        actionEn: obj.actionEn,
        actionRu: obj.actionRu,
        xpDelta: typeof obj.xpDelta === 'number' ? obj.xpDelta : undefined,
      });
    }
  }
  return entries;
}

function mergeActivityLogs(
  localLog: ActivityLogEntry[],
  cloudLog: ActivityLogEntry[]
): ActivityLogEntry[] {
  const seenIds = new Set<string>();
  const seenKeys = new Set<string>();
  const combined: ActivityLogEntry[] = [];

  for (const entry of [...localLog, ...cloudLog]) {
    const key = `${entry.timestamp}|${entry.actionEn}|${entry.xpDelta ?? ''}`;
    if (seenIds.has(entry.id) || seenKeys.has(key)) continue;
    seenIds.add(entry.id);
    seenKeys.add(key);
    combined.push(entry);
  }

  combined.sort((a, b) => parseLogEntryTimestamp(b) - parseLogEntryTimestamp(a));
  return combined.slice(0, MAX_ACTIVITY_LOG);
}

interface ParsedCloudInventory {
  cards: BuffCardId[];
  bonuses: RewardBonusId[];
  promoUnlocked: boolean;
  drawnCard: BuffCardId | null;
  drawnSlot: number | null;
  watchedProjects: string[];
  visitedSections: string[];
  unlockedAchievements: string[];
  role: OperativeRole | null;
  avatarId: number | null;
  callingCardIndex: number | null;
  testedBeacons: BeaconId[];
  hasCustomCallsign: boolean;
}

function parseCloudInventory(raw: unknown): ParsedCloudInventory {
  const empty: ParsedCloudInventory = {
    cards: [],
    bonuses: [],
    promoUnlocked: false,
    drawnCard: null,
    drawnSlot: null,
    watchedProjects: [],
    visitedSections: [],
    unlockedAchievements: [],
    role: null,
    avatarId: null,
    callingCardIndex: null,
    testedBeacons: [],
    hasCustomCallsign: false,
  };

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    if (Array.isArray(raw)) {
      return {
        ...empty,
        cards: uniqueStrings<BuffCardId>([raw], VALID_BUFF_CARDS),
        bonuses: uniqueStrings<RewardBonusId>([raw], VALID_BONUSES),
      };
    }
    return empty;
  }

  const obj = raw as Record<string, unknown>;
  const drawnCard =
    typeof obj.drawnCard === 'string' &&
    VALID_BUFF_CARDS.includes(obj.drawnCard as BuffCardId)
      ? (obj.drawnCard as BuffCardId)
      : null;

  return {
    cards: uniqueStrings<BuffCardId>([obj.cards as unknown[]], VALID_BUFF_CARDS),
    bonuses: uniqueStrings<RewardBonusId>(
      [obj.bonuses as unknown[]],
      VALID_BONUSES
    ),
    promoUnlocked: Boolean(obj.promoUnlocked),
    drawnCard,
    drawnSlot:
      typeof obj.drawnSlot === 'number' && obj.drawnSlot >= 0 && obj.drawnSlot <= 2
        ? obj.drawnSlot
        : null,
    watchedProjects: uniqueStrings<string>([obj.watchedProjects as unknown[]]),
    visitedSections: uniqueStrings<string>([obj.visitedSections as unknown[]]),
    unlockedAchievements: uniqueStrings<string>([
      obj.unlockedAchievements as unknown[],
    ]),
    role:
      typeof obj.role === 'string' &&
      VALID_ROLES.includes(obj.role as OperativeRole)
        ? (obj.role as OperativeRole)
        : null,
    avatarId: typeof obj.avatarId === 'number' ? obj.avatarId : null,
    callingCardIndex:
      typeof obj.callingCardIndex === 'number' ? obj.callingCardIndex : null,
    testedBeacons: uniqueStrings<BeaconId>(
      [obj.testedBeacons as unknown[]],
      VALID_BEACONS
    ),
    hasCustomCallsign: Boolean(obj.hasCustomCallsign),
  };
}

function mergeLocalAndCloudProfile(
  local: OperativeProfile,
  cloud: CloudOperativeRow | null,
  user: User
): OperativeProfile {
  const provider = extractAuthProvider(user);
  const meta = extractOAuthMetadata(user);
  const validAchievementIds = ACHIEVEMENTS_CATALOG.map((a) => a.id);

  if (!cloud) {
    const nextCallsign =
      !local.hasCustomCallsign && isAutoCallsign(local.callsign) && meta.callsign
        ? meta.callsign
        : local.callsign;
    return {
      ...local,
      callsign: nextCallsign,
      avatarUrl: meta.avatarUrl ?? local.avatarUrl ?? null,
      provider,
      level: computeLevel(local.xp),
      activityLog: local.activityLog.slice(0, MAX_ACTIVITY_LOG),
      promoCode: PROMO_CODE,
    };
  }

  const cloudInv = parseCloudInventory(cloud.inventory);
  const cloudQuests = uniqueStrings<QuestId>(
    [cloud.contract_steps as unknown[]],
    VALID_QUESTS
  );
  const cloudBuild =
    typeof cloud.selected_build === 'string' &&
    VALID_CLASSES.includes(cloud.selected_build as RpgClassId)
      ? (cloud.selected_build as RpgClassId)
      : null;

  const mergedXp = Math.max(
    local.xp,
    typeof cloud.xp === 'number' && Number.isFinite(cloud.xp) ? cloud.xp : 0
  );
  const mergedLevel = computeLevel(mergedXp);
  const mergedQuests = uniqueStrings<QuestId>(
    [local.completedQuests, cloudQuests],
    VALID_QUESTS
  );
  const mergedCards = uniqueStrings<BuffCardId>(
    [local.inventory.cards, cloudInv.cards],
    VALID_BUFF_CARDS
  );
  const mergedBonuses = uniqueStrings<RewardBonusId>(
    [local.inventory.bonuses, cloudInv.bonuses],
    VALID_BONUSES
  );
  const mergedWatched = uniqueStrings<string>([
    local.watchedProjects,
    cloudInv.watchedProjects,
  ]);
  const mergedVisited = uniqueStrings<string>([
    local.visitedSections,
    cloudInv.visitedSections,
  ]);
  const mergedAchievements = uniqueStrings<string>(
    [local.unlockedAchievements, cloudInv.unlockedAchievements],
    validAchievementIds
  );
  const mergedBeacons = uniqueStrings<BeaconId>(
    [local.testedBeacons, cloudInv.testedBeacons],
    VALID_BEACONS
  );
  const mergedLogs = mergeActivityLogs(
    local.activityLog,
    parseCloudActivityLog(cloud.activity_log)
  );

  const cloudCallsign = sanitizeCallsign(cloud.callsign);
  const hasCustomCallsign = Boolean(
    local.hasCustomCallsign || cloudInv.hasCustomCallsign
  );
  let resolvedCallsign = local.callsign;
  if (local.hasCustomCallsign) {
    resolvedCallsign = local.callsign;
  } else if (cloudCallsign && !isAutoCallsign(cloudCallsign)) {
    resolvedCallsign = cloudCallsign;
  } else if (meta.callsign) {
    resolvedCallsign = meta.callsign;
  }

  const drawnCard = local.drawnCard ?? cloudInv.drawnCard ?? null;
  const drawnSlot =
    local.drawnSlot ?? cloudInv.drawnSlot ?? (drawnCard ? 1 : null);

  return {
    ...local,
    callsign: resolvedCallsign,
    hasCustomCallsign,
    avatarUrl:
      meta.avatarUrl ??
      (isSafeAvatarUrl(cloud.avatar_url) ? cloud.avatar_url : null) ??
      local.avatarUrl ??
      null,
    provider,
    role: local.role !== 'OPERATIVE' ? local.role : (cloudInv.role ?? local.role),
    avatarId: cloudInv.avatarId ?? local.avatarId,
    callingCardIndex: Math.max(
      local.callingCardIndex,
      cloudInv.callingCardIndex ?? 0
    ),
    rpgClass: local.rpgClass ?? cloudBuild,
    drawnCard,
    drawnSlot,
    xp: mergedXp,
    level: mergedLevel,
    completedQuests: mergedQuests,
    unlockedAchievements: mergedAchievements,
    watchedProjects: mergedWatched,
    visitedSections: mergedVisited,
    testedBeacons: mergedBeacons,
    inventory: {
      cards: mergedCards,
      bonuses: mergedBonuses,
    },
    activityLog: mergedLogs,
    promoUnlocked:
      local.promoUnlocked ||
      cloudInv.promoUnlocked ||
      mergedBonuses.includes('NIX_DROP_10'),
    promoCode: PROMO_CODE,
  };
}

function buildCloudSyncPayload(
  userId: string,
  profile: OperativeProfile,
  provider: AuthProvider
) {
  return {
    id: userId,
    callsign: profile.callsign,
    avatar_url: profile.avatarUrl ?? null,
    provider,
    xp: profile.xp,
    level: profile.level,
    selected_build: profile.rpgClass,
    contract_steps: profile.completedQuests,
    inventory: {
      cards: profile.inventory.cards,
      bonuses: profile.inventory.bonuses,
      promoUnlocked: profile.promoUnlocked,
      promoCode: PROMO_CODE,
      drawnCard: profile.drawnCard,
      drawnSlot: profile.drawnSlot,
      watchedProjects: profile.watchedProjects,
      visitedSections: profile.visitedSections,
      unlockedAchievements: profile.unlockedAchievements,
      role: profile.role,
      avatarId: profile.avatarId,
      callingCardIndex: profile.callingCardIndex,
      testedBeacons: profile.testedBeacons,
      hasCustomCallsign: Boolean(profile.hasCustomCallsign),
    },
    activity_log: profile.activityLog.slice(0, MAX_ACTIVITY_LOG),
  };
}

// Local storage fallback adapter (always active; cloud layers on top when signed in)
export interface ProfileStorageAdapter {
  mode: 'local' | 'cloud';
  cloudSyncReady: boolean;
  load: () => OperativeProfile;
  save: (profile: OperativeProfile) => void;
}

const QUEST_LOG_LABELS: Record<QuestId, { en: string; ru: string }> = {
  explore_sections: {
    en: 'Explored 3+ Site Sectors',
    ru: 'Изучены 3+ сектора сайта',
  },
  toggle_comms: {
    en: 'Calibrated System Settings',
    ru: 'Настроены параметры системы',
  },
  hero_recon: {
    en: 'Inspected Hero Monitor',
    ru: 'Проверен экран Hero',
  },
  class_calibration: {
    en: 'Selected RPG Build',
    ru: 'Выбран RPG-билд',
  },
  watch_transmission: {
    en: 'Watched Media Transmission',
    ru: 'Просмотрен выпуск в Media Hub',
  },
  watch_client_edit: {
    en: 'Inspected Client Production',
    ru: 'Изучен клиентский кейс',
  },
  arsenal_inspect: {
    en: 'Inspected Arsenal Loadout',
    ru: 'Открыт товар в Арсенале',
  },
  card_drop: {
    en: 'Revealed Tactical Card Drop',
    ru: 'Открыта карта награды',
  },
};

const BONUS_LOG_LABELS: Record<RewardBonusId, { en: string; ru: string }> = {
  NIX_DROP_10: {
    en: 'Unlocked -10% Promo Code',
    ru: 'Открыт промокод -10%',
  },
  SECRET_SFX_DROP: {
    en: 'Unlocked Secret SFX Pack',
    ru: 'Открыт бонусный SFX-пак',
  },
  BRO_BAZA_PASS: {
    en: 'Unlocked Bro Baza Pass',
    ru: 'Открыт пропуск Bro Baza',
  },
  NIXZZON_WALLPAPERS: {
    en: 'Unlocked 4K Wallpapers',
    ru: 'Открыт пак 4K-обоев',
  },
};

const CLASS_LOG_LABELS: Record<RpgClassId, { en: string; ru: string }> = {
  CYBER_ATHLETE: {
    en: 'Cyber Athlete',
    ru: 'Cyber Athlete',
  },
  CONTENT_ARCHITECT: {
    en: 'Content Architect',
    ru: 'Content Architect',
  },
  SOLO_SURVIVOR: {
    en: 'Solo Survivor',
    ru: 'Solo Survivor',
  },
};

function formatTransmissionLog(projectId: string): { en: string; ru: string } {
  const lower = projectId.toLowerCase();
  if (lower.includes('stream_vod')) {
    return { en: 'Watched Stream VOD', ru: 'Просмотрена запись стрима' };
  }
  if (lower.includes('edit_lab')) {
    return { en: 'Watched Edit Lab Breakdown', ru: 'Просмотрен выпуск Edit Lab' };
  }
  if (lower.includes('main_video')) {
    return { en: 'Watched Main Channel Video', ru: 'Просмотрено видео с канала' };
  }
  return { en: 'Watched Media Transmission', ru: 'Просмотрен выпуск в Media Hub' };
}

function nowTimeStr(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function makeLog(actionEn: string, actionRu: string, xpDelta?: number): ActivityLogEntry {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: nowTimeStr(),
    actionEn,
    actionRu,
    xpDelta,
  };
}

function computeLevel(xp: number): number {
  let lvl = 1;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]) {
      lvl = i + 1;
    }
  }
  return Math.min(5, lvl);
}

function createDefaultProfile(): OperativeProfile {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  const randomAvatar = Math.floor(Math.random() * TOTAL_OPERATIVE_AVATARS);
  return {
    callsign: `OP-${randomDigits}`,
    role: 'OPERATIVE',
    avatarId: randomAvatar,
    rpgClass: null,
    drawnCard: null,
    drawnSlot: null,
    callingCardIndex: 0,
    testedBeacons: [],
    xp: 20,
    level: 1,
    unlockedAchievements: ['FIRST_SIGNAL'],
    completedQuests: [],
    visitedSections: ['hero'],
    watchedProjects: [],
    inventory: {
      cards: [],
      bonuses: [],
    },
    activityLog: [
      makeLog('Operative session initialized', 'Сессия оперативника инициализирована', 20),
    ],
    promoUnlocked: false,
    promoCode: PROMO_CODE,
  };
}

const localProfileStorage: ProfileStorageAdapter = {
  mode: 'local',
  cloudSyncReady: isSupabaseConfigured,
  load: (): OperativeProfile => {
    if (typeof window === 'undefined') return createDefaultProfile();
    try {
      const raw =
        localStorage.getItem(STORAGE_KEY) ??
        localStorage.getItem('nixzzon_operative_profile_v2');
      if (!raw) return createDefaultProfile();
      const parsed = JSON.parse(raw) as Partial<OperativeProfile>;
      const base = createDefaultProfile();
      const xp = typeof parsed.xp === 'number' ? parsed.xp : base.xp;
      const validAchievementIds = ACHIEVEMENTS_CATALOG.map((a) => a.id);
      return {
        ...base,
        ...parsed,
        xp,
        level: computeLevel(xp),
        avatarId:
          typeof parsed.avatarId === 'number' ? parsed.avatarId : base.avatarId,
        avatarUrl: isSafeAvatarUrl(parsed.avatarUrl) ? parsed.avatarUrl : null,
        provider:
          parsed.provider === 'discord' || parsed.provider === 'google'
            ? parsed.provider
            : null,
        hasCustomCallsign:
          typeof parsed.hasCustomCallsign === 'boolean'
            ? parsed.hasCustomCallsign
            : typeof parsed.callsign === 'string' && !isAutoCallsign(parsed.callsign),
        rpgClass: parsed.rpgClass ?? null,
        drawnCard: parsed.drawnCard ?? null,
        drawnSlot:
          typeof parsed.drawnSlot === 'number' && parsed.drawnSlot >= 0 && parsed.drawnSlot <= 2
            ? parsed.drawnSlot
            : parsed.drawnCard
              ? 1
              : null,
        callingCardIndex:
          typeof parsed.callingCardIndex === 'number' ? parsed.callingCardIndex : 0,
        testedBeacons: Array.isArray(parsed.testedBeacons) ? parsed.testedBeacons : [],
        unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
          ? Array.from(
              new Set(
                parsed.unlockedAchievements.filter((id) =>
                  validAchievementIds.includes(id)
                )
              )
            )
          : base.unlockedAchievements,
        completedQuests: Array.isArray(parsed.completedQuests)
          ? parsed.completedQuests.filter((q): q is QuestId => VALID_QUESTS.includes(q))
          : base.completedQuests,
        visitedSections: Array.isArray(parsed.visitedSections)
          ? parsed.visitedSections
          : base.visitedSections,
        watchedProjects: Array.isArray(parsed.watchedProjects)
          ? parsed.watchedProjects
          : base.watchedProjects,
        inventory: parsed.inventory
          ? {
              cards: Array.isArray(parsed.inventory.cards)
                ? parsed.inventory.cards
                : [],
              bonuses: Array.isArray(parsed.inventory.bonuses)
                ? parsed.inventory.bonuses
                : [],
            }
          : base.inventory,
        activityLog: Array.isArray(parsed.activityLog)
          ? parsed.activityLog.slice(0, MAX_ACTIVITY_LOG)
          : base.activityLog,
        promoCode: PROMO_CODE,
      };
    } catch {
      return createDefaultProfile();
    }
  },
  save: (profile: OperativeProfile) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore storage errors
    }
  },
};

interface OperativeNotification {
  id: number;
  text: string;
}

interface OperativeContractStatus {
  stepBuild: boolean;
  stepInspect: boolean;
  stepDrop: boolean;
  completedCount: number;
  allComplete: boolean;
}

interface OperativeProfileContextValue {
  profile: OperativeProfile;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  notification: OperativeNotification | null;
  levelProgressPct: number;
  xpToNextLevel: number;
  maxCallingCardTier: number;
  cloudSyncReady: boolean;
  cloudUser: CloudUserInfo | null;
  syncStatus: CloudSyncStatus;
  authLoadingProvider: AuthProvider | null;
  authError: string | null;
  maxExplorationBonus: boolean;
  contract: OperativeContractStatus;
  signInWithProvider: (provider: AuthProvider) => Promise<void>;
  signOut: () => Promise<void>;
  setMaxExplorationBonus: (unlocked: boolean) => void;
  updateCallsign: (next: string) => void;
  updateRole: (role: OperativeRole) => void;
  cycleAvatar: () => void;
  saveRpgClass: (classId: RpgClassId) => void;
  recordTransmissionWatch: (projectId: string) => void;
  recordClientEditWatch: (videoId: string) => void;
  claimCardDrop: (cardId: BuffCardId, bonusId: RewardBonusId, slotIdx?: number) => void;
  cycleCallingCard: () => void;
  markBeaconTested: (beacon: BeaconId) => void;
  completeQuest: (questId: QuestId, xpReward: number, achievementId?: string) => boolean;
  registerSectionVisit: (sectionId: string) => void;
  reportSectorCheckpoint: (
    sectorId: string,
    sectorCode: string,
    levelPct: number,
    notify?: boolean
  ) => boolean;
}

const OperativeProfileContext =
  createContext<OperativeProfileContextValue | null>(null);

export const OperativeProfileProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [profile, setProfile] = useState<OperativeProfile>(() =>
    localProfileStorage.load()
  );
  const [drawerOpen, setDrawerOpenState] = useState(false);
  const [notification, setNotification] = useState<OperativeNotification | null>(
    null
  );
  const [maxExplorationBonus, setMaxExplorationBonus] = useState(false);
  const [cloudUser, setCloudUser] = useState<CloudUserInfo | null>(null);
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>('idle');
  const [authLoadingProvider, setAuthLoadingProvider] =
    useState<AuthProvider | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const profileRef = useRef(profile);
  const cloudHydratedRef = useRef(false);
  const hydratedUserIdRef = useRef<string | null>(null);
  const syncingUserIdRef = useRef<string | null>(null);
  const lastSavedSigRef = useRef<string>('');
  const upsertTimerRef = useRef<number | null>(null);

  const { playLevelUpChord, playVictoryChord, playClickLatch } = useTacticalAudio();

  useEffect(() => {
    profileRef.current = profile;
    localProfileStorage.save(profile);
  }, [profile]);

  const pushNotice = useCallback((text: string) => {
    setNotification({ id: Date.now(), text });
  }, []);

  const hydrateCloudProfile = useCallback(
    async (user: User) => {
      if (!supabase) return;
      if (
        hydratedUserIdRef.current === user.id ||
        syncingUserIdRef.current === user.id
      ) {
        return;
      }

      syncingUserIdRef.current = user.id;
      const provider = extractAuthProvider(user);
      setCloudUser({ id: user.id, provider, email: user.email });
      setSyncStatus('syncing');
      setAuthError(null);

      try {
        const { data, error } = await supabase
          .from('operative_profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();

        if (error) {
          throw error;
        }

        const cloudRow = (data as CloudOperativeRow | null) ?? null;
        const merged = mergeLocalAndCloudProfile(profileRef.current, cloudRow, user);

        // Immediately sync merged (or newly initialized) profile to cloud
        const payload = buildCloudSyncPayload(user.id, merged, provider);
        const sig = JSON.stringify(payload);

        const { error: upsertErr } = await supabase
          .from('operative_profiles')
          .upsert(
            { ...payload, updated_at: new Date().toISOString() },
            { onConflict: 'id' }
          );

        if (upsertErr) {
          throw upsertErr;
        }

        lastSavedSigRef.current = sig;
        cloudHydratedRef.current = true;
        hydratedUserIdRef.current = user.id;
        setProfile(merged);
        setSyncStatus('synced');
        pushNotice(`CLOUD SYNCED // ${provider.toUpperCase()}`);
      } catch {
        // Stay usable with local profile even if cloud fetch/upsert fails
        cloudHydratedRef.current = false;
        setSyncStatus('error');
        setAuthError('SYNC_ERROR');
      } finally {
        syncingUserIdRef.current = null;
        setAuthLoadingProvider(null);
      }
    },
    [pushNotice]
  );

  // Listen to Supabase OAuth callback & auth session lifecycle
  useEffect(() => {
    if (!supabase) return;
    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;

      if (event === 'SIGNED_OUT' || !session?.user) {
        if (upsertTimerRef.current !== null) {
          window.clearTimeout(upsertTimerRef.current);
          upsertTimerRef.current = null;
        }
        cloudHydratedRef.current = false;
        hydratedUserIdRef.current = null;
        lastSavedSigRef.current = '';
        setCloudUser(null);
        setSyncStatus('idle');
        setAuthLoadingProvider(null);
        setProfile((prev) =>
          prev.provider || prev.avatarUrl
            ? { ...prev, provider: null, avatarUrl: null }
            : prev
        );
        return;
      }

      if (
        event === 'INITIAL_SESSION' ||
        event === 'SIGNED_IN' ||
        event === 'TOKEN_REFRESHED'
      ) {
        void hydrateCloudProfile(session.user);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
      if (upsertTimerRef.current !== null) {
        window.clearTimeout(upsertTimerRef.current);
      }
    };
  }, [hydrateCloudProfile]);

  // Debounced autosave (800ms) whenever profile changes while authenticated
  useEffect(() => {
    if (!supabase || !cloudUser || !cloudHydratedRef.current) return;

    const payload = buildCloudSyncPayload(
      cloudUser.id,
      profile,
      cloudUser.provider
    );
    const sig = JSON.stringify(payload);
    if (sig === lastSavedSigRef.current) return;

    if (upsertTimerRef.current !== null) {
      window.clearTimeout(upsertTimerRef.current);
    }

    setSyncStatus('syncing');
    upsertTimerRef.current = window.setTimeout(async () => {
      if (!supabase || !cloudHydratedRef.current) return;
      try {
        const { error } = await supabase
          .from('operative_profiles')
          .upsert(
            { ...payload, updated_at: new Date().toISOString() },
            { onConflict: 'id' }
          );
        if (error) throw error;
        lastSavedSigRef.current = sig;
        setSyncStatus('synced');
        setAuthError(null);
      } catch {
        setSyncStatus('error');
      }
    }, AUTO_SAVE_DEBOUNCE_MS);
  }, [profile, cloudUser]);

  const signInWithProvider = useCallback(
    async (provider: AuthProvider) => {
      if (!supabase) {
        pushNotice('CLOUD OFFLINE // LOCAL GUEST MODE');
        return;
      }
      playClickLatch();
      setAuthError(null);
      setAuthLoadingProvider(provider);
      try {
        const { error } = await supabase.auth.signInWithOAuth({
          provider,
          options: {
            redirectTo: window.location.origin,
          },
        });
        if (error) throw error;
      } catch {
        setAuthLoadingProvider(null);
        setAuthError('AUTH_ERROR');
        pushNotice('AUTH FAILED // LOCAL MODE ACTIVE');
      }
    },
    [playClickLatch, pushNotice]
  );

  const signOut = useCallback(async () => {
    playClickLatch();
    if (upsertTimerRef.current !== null) {
      window.clearTimeout(upsertTimerRef.current);
      upsertTimerRef.current = null;
    }
    cloudHydratedRef.current = false;
    hydratedUserIdRef.current = null;
    lastSavedSigRef.current = '';

    try {
      if (supabase) {
        await supabase.auth.signOut();
      }
    } catch {
      // ignore sign-out errors and still restore guest mode cleanly
    }

    setCloudUser(null);
    setSyncStatus('idle');
    setAuthError(null);
    setAuthLoadingProvider(null);
    setProfile((prev) => ({
      ...prev,
      provider: null,
      avatarUrl: null,
      activityLog: [
        makeLog(
          'Signed out — switched to local guest mode',
          'Выход выполнен — локальный гостевой режим'
        ),
        ...prev.activityLog,
      ].slice(0, MAX_ACTIVITY_LOG),
    }));
    pushNotice('SIGNED OUT // LOCAL GUEST MODE');
  }, [playClickLatch, pushNotice]);

  useEffect(() => {
    if (!notification) return;
    const timer = window.setTimeout(() => setNotification(null), 3400);
    return () => window.clearTimeout(timer);
  }, [notification]);

  const markBeaconTested = useCallback((beacon: BeaconId) => {
    setProfile((prev) => {
      if (prev.testedBeacons.includes(beacon)) return prev;
      return {
        ...prev,
        testedBeacons: [...prev.testedBeacons, beacon],
      };
    });
  }, []);

  const setDrawerOpen = useCallback(
    (open: boolean) => {
      setDrawerOpenState(open);
      if (open) {
        markBeaconTested('profile');
      }
    },
    [markBeaconTested]
  );

  const updateCallsign = useCallback((next: string) => {
    const sanitized = sanitizeCallsign(next);
    if (!sanitized) return;
    setProfile((prev) => ({
      ...prev,
      callsign: sanitized,
      hasCustomCallsign: true,
      activityLog: [
        makeLog(`Callsign set to ${sanitized}`, `Позывной изменён на ${sanitized}`),
        ...prev.activityLog,
      ].slice(0, MAX_ACTIVITY_LOG),
    }));
  }, []);

  const updateRole = useCallback((role: OperativeRole) => {
    setProfile((prev) => ({ ...prev, role }));
  }, []);

  const cycleAvatar = useCallback(() => {
    playClickLatch();
    setProfile((prev) => ({
      ...prev,
      avatarId: (prev.avatarId + 1) % TOTAL_OPERATIVE_AVATARS,
    }));
  }, [playClickLatch]);

  const maxCallingCardTier = useMemo(() => {
    const done = profile.completedQuests.length;
    if (done >= 4) return 3;
    if (done >= 2) return 2;
    return 1;
  }, [profile.completedQuests.length]);

  const cycleCallingCard = useCallback(() => {
    playClickLatch();
    setProfile((prev) => ({
      ...prev,
      callingCardIndex: (prev.callingCardIndex + 1) % maxCallingCardTier,
    }));
  }, [maxCallingCardTier, playClickLatch]);

  const saveRpgClass = useCallback(
    (classId: RpgClassId) => {
      setProfile((prev) => {
        const alreadyCalibrated = prev.completedQuests.includes('class_calibration');
        const reward = alreadyCalibrated ? 0 : 150;
        const nextXp = prev.xp + reward;
        const nextLevel = computeLevel(nextXp);
        const nextQuests = alreadyCalibrated
          ? prev.completedQuests
          : [...prev.completedQuests, 'class_calibration' as QuestId];
        const nextAchievements = prev.unlockedAchievements.includes('CLASS_CALIBRATED')
          ? prev.unlockedAchievements
          : [...prev.unlockedAchievements, 'CLASS_CALIBRATED'];

        if (!alreadyCalibrated) {
          playLevelUpChord();
          pushNotice(
            nextLevel > prev.level
              ? `BUILD LOCKED // LVL ${nextLevel} (+150 XP)`
              : `BUILD CALIBRATED // +150 XP`
          );
        } else {
          pushNotice(`BUILD UPDATED // ${classId.replace('_', ' ')}`);
        }

        return {
          ...prev,
          rpgClass: classId,
          xp: nextXp,
          level: nextLevel,
          completedQuests: nextQuests,
          unlockedAchievements: nextAchievements,
          activityLog: [
            makeLog(
              `Build selected: ${CLASS_LOG_LABELS[classId].en}`,
              `Выбран билд: ${CLASS_LOG_LABELS[classId].ru}`,
              reward || undefined
            ),
            ...prev.activityLog,
          ].slice(0, MAX_ACTIVITY_LOG),
        };
      });
    },
    [playLevelUpChord, pushNotice]
  );

  const recordTransmissionWatch = useCallback(
    (projectId: string) => {
      setProfile((prev) => {
        const alreadyWatchedThis = prev.watchedProjects.includes(projectId);
        const reward = alreadyWatchedThis ? 0 : 50;
        const nextWatched = alreadyWatchedThis
          ? prev.watchedProjects
          : [...prev.watchedProjects, projectId];
        const nextXp = prev.xp + reward;
        const nextLevel = computeLevel(nextXp);
        const nextQuests = prev.completedQuests.includes('watch_transmission')
          ? prev.completedQuests
          : [...prev.completedQuests, 'watch_transmission' as QuestId];
        const nextAchievements = prev.unlockedAchievements.includes('SIGNAL_WATCHER')
          ? prev.unlockedAchievements
          : [...prev.unlockedAchievements, 'SIGNAL_WATCHER'];

        if (reward > 0) {
          if (nextLevel > prev.level) {
            playLevelUpChord();
            pushNotice(`FEED LOGGED // LVL ${nextLevel} (+50 XP)`);
          } else {
            pushNotice(`FEED LOGGED // +50 XP`);
          }
        }

        return {
          ...prev,
          xp: nextXp,
          level: nextLevel,
          watchedProjects: nextWatched,
          completedQuests: nextQuests,
          unlockedAchievements: nextAchievements,
          activityLog:
            reward > 0
              ? [
                  makeLog(
                    formatTransmissionLog(projectId).en,
                    formatTransmissionLog(projectId).ru,
                    reward
                  ),
                  ...prev.activityLog,
                ].slice(0, MAX_ACTIVITY_LOG)
              : prev.activityLog,
        };
      });
    },
    [playLevelUpChord, pushNotice]
  );

  const recordClientEditWatch = useCallback(
    (videoId: string) => {
      const watchKey = `client:${videoId}`;
      setProfile((prev) => {
        const alreadyWatched = prev.watchedProjects.includes(watchKey);
        const reward = alreadyWatched ? 0 : 50;
        const nextWatched = alreadyWatched
          ? prev.watchedProjects
          : [...prev.watchedProjects, watchKey];
        const nextXp = prev.xp + reward;
        const nextLevel = computeLevel(nextXp);
        const nextQuests = prev.completedQuests.includes('watch_client_edit')
          ? prev.completedQuests
          : [...prev.completedQuests, 'watch_client_edit' as QuestId];
        const nextAchievements = prev.unlockedAchievements.includes('CUT_INSPECTOR')
          ? prev.unlockedAchievements
          : [...prev.unlockedAchievements, 'CUT_INSPECTOR'];

        if (reward > 0) {
          if (nextLevel > prev.level) {
            playLevelUpChord();
            pushNotice(`CLIENT CUT LOGGED // LVL ${nextLevel} (+50 XP)`);
          } else {
            pushNotice(`CLIENT CUT LOGGED // +50 XP`);
          }
        }

        return {
          ...prev,
          xp: nextXp,
          level: nextLevel,
          watchedProjects: nextWatched,
          completedQuests: nextQuests,
          unlockedAchievements: nextAchievements,
          activityLog:
            reward > 0
              ? [
                  makeLog(
                    'Inspected Client Production Edit',
                    'Изучен клиентский кейс монтажа',
                    reward
                  ),
                  ...prev.activityLog,
                ].slice(0, MAX_ACTIVITY_LOG)
              : prev.activityLog,
        };
      });
    },
    [playLevelUpChord, pushNotice]
  );

  const reportSectorCheckpoint = useCallback(
    (sectorId: string, sectorCode: string, levelPct: number, notify = true): boolean => {
      let unlockedNow = false;
      setProfile((prev) => {
        if (prev.visitedSections.includes(sectorId)) {
          return prev;
        }
        unlockedNow = true;
        const nextVisited = [...prev.visitedSections, sectorId];
        const sectorReward = 15;
        const shouldCompleteExplore =
          nextVisited.length >= 3 && !prev.completedQuests.includes('explore_sections');
        const exploreBonus = shouldCompleteExplore ? 60 : 0;
        const totalReward = sectorReward + exploreBonus;
        const nextXp = prev.xp + totalReward;
        const nextLevel = computeLevel(nextXp);
        const nextAchievements =
          shouldCompleteExplore && !prev.unlockedAchievements.includes('SECTOR_SCOUT')
            ? [...prev.unlockedAchievements, 'SECTOR_SCOUT']
            : prev.unlockedAchievements;
        const nextQuests = shouldCompleteExplore
          ? [...prev.completedQuests, 'explore_sections' as QuestId]
          : prev.completedQuests;

        if (notify) {
          if (nextLevel > prev.level) {
            playLevelUpChord();
          }
          pushNotice(`SECTOR ${sectorCode} CLEARED // ${levelPct}% LEVEL (+${totalReward} XP)`);
        }

        return {
          ...prev,
          xp: nextXp,
          level: nextLevel,
          visitedSections: nextVisited,
          completedQuests: nextQuests,
          unlockedAchievements: nextAchievements,
          activityLog: [
            makeLog(
              `Checkpoint Sector ${sectorCode} cleared`,
              `Чекпоинт Сектор ${sectorCode} пройден`,
              totalReward
            ),
            ...prev.activityLog,
          ].slice(0, MAX_ACTIVITY_LOG),
        };
      });
      return unlockedNow;
    },
    [playLevelUpChord, pushNotice]
  );

  const claimCardDrop = useCallback(
    (cardId: BuffCardId, bonusId: RewardBonusId, slotIdx = 1) => {
      playVictoryChord();

      setProfile((prev) => {
        const alreadyDropped = prev.completedQuests.includes('card_drop');
        const reward = alreadyDropped ? 0 : 100;
        const nextXp = prev.xp + reward;
        const nextLevel = computeLevel(nextXp);
        const nextQuests = alreadyDropped
          ? prev.completedQuests
          : [...prev.completedQuests, 'card_drop' as QuestId];
        const nextAchievements = prev.unlockedAchievements.includes('CARD_PROTOCOL')
          ? prev.unlockedAchievements
          : [...prev.unlockedAchievements, 'CARD_PROTOCOL'];
        const nextBeacons = prev.testedBeacons.includes('card_drop')
          ? prev.testedBeacons
          : [...prev.testedBeacons, 'card_drop' as BeaconId];

        const nextCards = prev.inventory.cards.includes(cardId)
          ? prev.inventory.cards
          : [...prev.inventory.cards, cardId];
        const nextBonuses = prev.inventory.bonuses.includes(bonusId)
          ? prev.inventory.bonuses
          : [...prev.inventory.bonuses, bonusId];

        const unlockedPromo = prev.promoUnlocked || bonusId === 'NIX_DROP_10';

        pushNotice(
          alreadyDropped
            ? `ARTIFACT EQUIPPED // SAVED TO INVENTORY`
            : `VICTORY DROP // +100 XP // ADDED TO INVENTORY`
        );

        return {
          ...prev,
          drawnCard: cardId,
          drawnSlot: slotIdx,
          xp: nextXp,
          level: nextLevel,
          promoUnlocked: unlockedPromo,
          completedQuests: nextQuests,
          unlockedAchievements: nextAchievements,
          testedBeacons: nextBeacons,
          inventory: {
            cards: nextCards,
            bonuses: nextBonuses,
          },
          activityLog: [
            makeLog(
              BONUS_LOG_LABELS[bonusId].en,
              BONUS_LOG_LABELS[bonusId].ru,
              reward || undefined
            ),
            ...prev.activityLog,
          ].slice(0, MAX_ACTIVITY_LOG),
        };
      });
    },
    [playVictoryChord, pushNotice]
  );

  const completeQuest = useCallback(
    (questId: QuestId, xpReward: number, achievementId?: string): boolean => {
      let newlyCompleted = false;
      setProfile((prev) => {
        if (prev.completedQuests.includes(questId)) {
          return prev;
        }
        newlyCompleted = true;
        const nextXp = prev.xp + xpReward;
        const nextLevel = computeLevel(nextXp);
        const nextAchievements =
          achievementId && !prev.unlockedAchievements.includes(achievementId)
            ? [...prev.unlockedAchievements, achievementId]
            : prev.unlockedAchievements;

        if (nextLevel > prev.level) {
          playLevelUpChord();
          pushNotice(`RANK UP // LVL ${nextLevel} (+${xpReward} XP)`);
        } else {
          pushNotice(`MISSION COMPLETE // +${xpReward} XP`);
        }

        return {
          ...prev,
          xp: nextXp,
          level: nextLevel,
          completedQuests: [...prev.completedQuests, questId],
          unlockedAchievements: nextAchievements,
          activityLog: [
            makeLog(
              QUEST_LOG_LABELS[questId].en,
              QUEST_LOG_LABELS[questId].ru,
              xpReward
            ),
            ...prev.activityLog,
          ].slice(0, MAX_ACTIVITY_LOG),
        };
      });
      return newlyCompleted;
    },
    [playLevelUpChord, pushNotice]
  );

  const registerSectionVisit = useCallback(
    (sectionId: string) => {
      setProfile((prev) => {
        if (prev.visitedSections.includes(sectionId)) return prev;
        const nextVisited = [...prev.visitedSections, sectionId];
        const shouldCompleteExplore =
          nextVisited.length >= 3 && !prev.completedQuests.includes('explore_sections');

        if (!shouldCompleteExplore) {
          return {
            ...prev,
            visitedSections: nextVisited,
          };
        }

        const reward = 60;
        const nextXp = prev.xp + reward;
        const nextLevel = computeLevel(nextXp);
        const nextAchievements = prev.unlockedAchievements.includes('SECTOR_SCOUT')
          ? prev.unlockedAchievements
          : [...prev.unlockedAchievements, 'SECTOR_SCOUT'];

        if (nextLevel > prev.level) {
          playLevelUpChord();
        }
        pushNotice(`SECTOR SCOUT // +${reward} XP`);

        return {
          ...prev,
          xp: nextXp,
          level: nextLevel,
          visitedSections: nextVisited,
          completedQuests: [...prev.completedQuests, 'explore_sections'],
          unlockedAchievements: nextAchievements,
          activityLog: [
            makeLog('Scanned 3+ site sectors', 'Изучены 3+ сектора сайта', reward),
            ...prev.activityLog,
          ].slice(0, MAX_ACTIVITY_LOG),
        };
      });
    },
    [playLevelUpChord, pushNotice]
  );

  const { levelProgressPct, xpToNextLevel } = useMemo(() => {
    const currentFloor = LEVEL_THRESHOLDS[profile.level - 1] ?? 0;
    const nextTarget = LEVEL_THRESHOLDS[profile.level];
    if (nextTarget === undefined) {
      return { levelProgressPct: 100, xpToNextLevel: 0 };
    }
    const span = Math.max(1, nextTarget - currentFloor);
    const pct = Math.min(100, Math.max(0, ((profile.xp - currentFloor) / span) * 100));
    return {
      levelProgressPct: Math.round(pct),
      xpToNextLevel: Math.max(0, nextTarget - profile.xp),
    };
  }, [profile.level, profile.xp]);

  const contract = useMemo<OperativeContractStatus>(() => {
    const stepBuild = Boolean(profile.rpgClass);
    const stepInspect =
      profile.completedQuests.includes('watch_transmission') ||
      profile.completedQuests.includes('watch_client_edit') ||
      profile.completedQuests.includes('arsenal_inspect');
    const stepDrop =
      Boolean(profile.drawnCard) || profile.completedQuests.includes('card_drop');
    const completedCount = [stepBuild, stepInspect, stepDrop].filter(Boolean).length;
    return {
      stepBuild,
      stepInspect,
      stepDrop,
      completedCount,
      allComplete: completedCount === 3,
    };
  }, [profile.rpgClass, profile.completedQuests, profile.drawnCard]);

  return (
    <OperativeProfileContext.Provider
      value={{
        profile,
        drawerOpen,
        setDrawerOpen,
        notification,
        levelProgressPct,
        xpToNextLevel,
        maxCallingCardTier,
        cloudSyncReady: isSupabaseConfigured,
        cloudUser,
        syncStatus,
        authLoadingProvider,
        authError,
        maxExplorationBonus,
        contract,
        signInWithProvider,
        signOut,
        setMaxExplorationBonus,
        updateCallsign,
        updateRole,
        cycleAvatar,
        saveRpgClass,
        recordTransmissionWatch,
        recordClientEditWatch,
        claimCardDrop,
        cycleCallingCard,
        markBeaconTested,
        completeQuest,
        registerSectionVisit,
        reportSectorCheckpoint,
      }}
    >
      {children}
    </OperativeProfileContext.Provider>
  );
};

export function useOperativeProfile(): OperativeProfileContextValue {
  const ctx = useContext(OperativeProfileContext);
  if (!ctx) {
    throw new Error('useOperativeProfile must be used within OperativeProfileProvider');
  }
  return ctx;
}
