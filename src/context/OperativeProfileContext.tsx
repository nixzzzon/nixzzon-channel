import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  Achievement,
  ActivityLogEntry,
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

const STORAGE_KEY = 'nixzzon_operative_profile_v3';

export const PROMO_CODE = 'NIX-DROP-10';
export const LEVEL_THRESHOLDS = [0, 80, 180, 320, 500];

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

// Prepared storage adapter for Sprint 6 Cloud Sync (Discord / Google)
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
  cloudSyncReady: false,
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
      const validQuests: QuestId[] = [
        'explore_sections',
        'toggle_comms',
        'hero_recon',
        'class_calibration',
        'watch_transmission',
        'watch_client_edit',
        'arsenal_inspect',
        'card_drop',
      ];
      const validAchievementIds = ACHIEVEMENTS_CATALOG.map((a) => a.id);
      return {
        ...base,
        ...parsed,
        xp,
        level: computeLevel(xp),
        avatarId:
          typeof parsed.avatarId === 'number' ? parsed.avatarId : base.avatarId,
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
          ? parsed.completedQuests.filter((q): q is QuestId => validQuests.includes(q))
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
          ? parsed.activityLog.slice(0, 25)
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
  maxExplorationBonus: boolean;
  contract: OperativeContractStatus;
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
  const { playLevelUpChord, playVictoryChord, playClickLatch } = useTacticalAudio();

  useEffect(() => {
    localProfileStorage.save(profile);
  }, [profile]);

  const pushNotice = useCallback((text: string) => {
    setNotification({ id: Date.now(), text });
  }, []);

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
    const sanitized = next
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '')
      .slice(0, 14);
    if (!sanitized) return;
    setProfile((prev) => ({
      ...prev,
      callsign: sanitized,
      activityLog: [
        makeLog(`Callsign set to ${sanitized}`, `Позывной изменён на ${sanitized}`),
        ...prev.activityLog,
      ].slice(0, 25),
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
          ].slice(0, 25),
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
                ].slice(0, 25)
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
                ].slice(0, 25)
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
          ].slice(0, 25),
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
          ].slice(0, 25),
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
          ].slice(0, 25),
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
          ].slice(0, 25),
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
        cloudSyncReady: localProfileStorage.cloudSyncReady,
        maxExplorationBonus,
        contract,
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
