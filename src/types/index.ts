export type Locale = 'en' | 'ru';

export type OperativeRole = 'CLIENT' | 'CREATOR' | 'OPERATIVE';

export type RpgClassId = 'CYBER_ATHLETE' | 'CONTENT_ARCHITECT' | 'SOLO_SURVIVOR';

export type BuffCardId =
  | 'overclocked_timeline'
  | 'endurance_core'
  | 'night_ops'
  | 'alpha_creator';

export type RewardBonusId =
  | 'NIX_DROP_10'
  | 'SECRET_SFX_DROP'
  | 'BRO_BAZA_PASS'
  | 'NIXZZON_WALLPAPERS';

export type BeaconId = 'profile' | 'hero_video' | 'codex' | 'card_drop';

export type QuestId =
  | 'explore_sections'
  | 'toggle_comms'
  | 'hero_recon'
  | 'class_calibration'
  | 'watch_transmission'
  | 'watch_client_edit'
  | 'arsenal_inspect'
  | 'card_drop';

export interface Achievement {
  id: string;
  titleEn: string;
  titleRu: string;
  descEn: string;
  descRu: string;
  xp: number;
  questId?: QuestId;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  actionEn: string;
  actionRu: string;
  xpDelta?: number;
}

export interface OperativeInventory {
  cards: BuffCardId[];
  bonuses: RewardBonusId[];
}

export type AuthProvider = 'discord' | 'google';

export interface OperativeProfile {
  callsign: string;
  role: OperativeRole;
  avatarId: number;
  avatarUrl?: string | null;
  provider?: AuthProvider | null;
  hasCustomCallsign?: boolean;
  rpgClass: RpgClassId | null;
  drawnCard: BuffCardId | null;
  drawnSlot: number | null;
  callingCardIndex: number;
  testedBeacons: BeaconId[];
  xp: number;
  level: number;
  unlockedAchievements: string[];
  completedQuests: QuestId[];
  visitedSections: string[];
  watchedProjects: string[];
  inventory: OperativeInventory;
  activityLog: ActivityLogEntry[];
  promoUnlocked: boolean;
  promoCode: string;
}

export interface TelemetryMetric {
  id: 'active_quest' | 'reach_30d' | 'bro_baza' | 'live_ops';
  code: string;
  labelEn: string;
  labelRu: string;
  value: string;
  subEn: string;
  subRu: string;
  detailEn: string;
  detailRu: string;
}

export interface TelemetryData {
  progression: {
    mode: 'challenge34' | 'media_milestone';
    challengeDeadline: string;
    challenge34: {
      day: number;
      total: number;
      pct: number;
    };
    mediaMilestone: {
      ytSubsCurrent: number;
      ytSubsTarget: number;
      reachCurrent: number;
      reachTarget: number;
    };
  };
  heroStats: TelemetryMetric[];
  dossier: {
    challengeDay: number;
    challengeTotal: number;
    challengePct: number;
    broBazaOperatives: number;
    broBazaVoiceHours: number;
    monthlyStreamHours: string;
    streamFocus: string;
  };
}

export type ProjectCategory = 'IRL QUEST' | 'CINEMATIC EDIT' | 'SURVIVAL';

export interface ProjectItem {
  id: string;
  code: string;
  youtubeId: string;
  title: string;
  titleRu: string;
  channel: string;
  category: ProjectCategory;
  codec: string;
  resolution: string;
  duration: string;
  summaryEn: string;
  summaryRu: string;
  youtubeUrl: string;
  tags: string[];
}

export interface ProductItem {
  id: string;
  sku: string;
  name: string;
  nameRu: string;
  badge: string;
  tier: 'LEGENDARY' | 'TACTICAL' | 'SUPPLY_DROP';
  priceUsd: number;
  priceLabel: string;
  priceLabelRu: string;
  specs: string;
  specsRu: string;
  descriptionEn: string;
  descriptionRu: string;
  bulletsEn?: string[];
  bulletsRu?: string[];
  highlights: string[];
  instantDownloadUrl?: string;
}

export interface ProductsPayload {
  paymentConfig: {
    telegramDirect: string;
    telegramBaza: string;
    usdtTrc20: string;
    tonAddress: string;
  };
  items: ProductItem[];
}

export interface SocialNode {
  id: string;
  platform: string;
  handle: string;
  metric: string;
  url: string;
  tier: 1 | 2;
  accent: string;
  scale?: 'flagship' | 'medium';
  radarX: number;
  radarY: number;
}

export interface SocialsPayload {
  commandHq: {
    status: string;
    discordUrl: string;
    telegramUrl: string;
  };
  tier1: SocialNode[];
  tier2: SocialNode[];
}

export interface LiveChannelStats {
  handle: string;
  subscribers: number;
  views: number;
  videoCount: number;
}

export interface LiveTransmissionVideo {
  id: string;
  code: string;
  type: 'MAIN_VIDEO' | 'EDIT_LAB' | 'STREAM_VOD';
  channel: string;
  title: string;
  titleRu?: string;
  duration: string;
  durationSec: number;
  views: number;
  publishedAt?: string;
  thumbnail: string;
  youtubeUrl: string;
}

export interface ClientEditVideo {
  id: string;
  format: '16:9' | '9:16';
  title: string;
  duration: string;
  durationSec: number;
  views: number;
  thumbnail: string;
  youtubeUrl: string;
}

export interface LiveMetricsData {
  updatedAt: string;
  youtube: {
    main: LiveChannelStats;
    edit: LiveChannelStats;
    transmissions: {
      mainVideo: LiveTransmissionVideo;
      editLab: LiveTransmissionVideo;
      streamVod: LiveTransmissionVideo;
    };
    clientEdits: Record<string, ClientEditVideo>;
  };
  discord: {
    inviteCode: string;
    members: number;
    online: number;
  };
  twitch: {
    login: string;
    isLive: boolean;
    viewerCount: number;
    title: string;
    followers: number;
    vodHours30d: number;
    vodHoursLabel: string;
    usedFallbackHours: boolean;
  };
  telegram: {
    channel: string;
    members: number;
  };
}
