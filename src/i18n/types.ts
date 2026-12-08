export type LanguageCode =
  | 'ja'
  | 'sl'
  | 'ka'
  | 'ain'
  | 'en'
  | 'de'
  | 'ru'
  | 'eo'
  | 'is'
  | 'kl'
  | 'iu';

export type SectorId = 1 | 2 | 3 | 4 | 5;
export type EndingTier = 'normal' | 'truth' | 'complete';

export type StoryMotif =
  | 'voicemail'
  | 'gate'
  | 'flashlight'
  | 'surface_seal'
  | 'shadow_cam'
  | 'truth_file'
  | 'beacon_dawn';

export interface LocalizedStoryCard {
  kicker: string;
  title: string;
  body: string;
  motif: StoryMotif;
  accent: 'red' | 'amber' | 'emerald' | 'zinc';
}

export interface LocalizedEndingArchive {
  code: string;
  label: string;
  title: string;
  summary: string;
  accentClass: string;
  borderClass: string;
  cards: LocalizedStoryCard[];
}

export interface LocalizedTruthLog {
  id: string;
  sector: SectorId;
  title: string;
  timestamp: string;
  body: string;
}

export type ObjectiveKey =
  | 's1FindFuse'
  | 's1GoShutter'
  | 's1PullBreaker'
  | 's2CloseOfficeDoor'
  | 's2WaitOffice'
  | 's2GoTunnel'
  | 's2UnlockGate'
  | 's2FindKey'
  | 's3CrossTunnel'
  | 's4PullBreaker'
  | 's4OpenDoor4'
  | 's4GoBunker'
  | 's5CollectTape'
  | 's5EscapeIsolation'
  | 's5WaitElevator'
  | 's5BoardElevator'
  | 's5CallElevator';

export type PromptKey =
  | 'battery'
  | 'log_east'
  | 'main_fuse'
  | 'log1'
  | 'breaker_need'
  | 'breaker_ready'
  | 'log0'
  | 'log_train'
  | 'office_door_btn'
  | 'master_key'
  | 'log2'
  | 'door2_lock'
  | 'log3'
  | 'door3_lock'
  | 'log_substation'
  | 'log_misaki_bag'
  | 'substation_breaker'
  | 'door4_lock'
  | 'log_excavation'
  | 'log_escape_cam'
  | 'log_bunker'
  | 'final_tape'
  | 'steam_valve'
  | 'escape_switch'
  | 'elevator_call'
  | 'elevator_board';

export type SubtitleKey =
  | 'introDone'
  | 'batteryEmptyClick'
  | 'fusePicked'
  | 'breakerNeedFuse'
  | 'breakerRestored'
  | 'keyPickedAmbush'
  | 'officeDoorClosed'
  | 'door2NeedKey'
  | 'door2Opened'
  | 'door3Opened'
  | 'substationBreakerPulled'
  | 'door4NeedBreaker'
  | 'door4Opened'
  | 'batteryPickedCritical'
  | 'batteryPickedNormal'
  | 'finalTapePicked'
  | 'steamUsed'
  | 'escapeSwitchPulled'
  | 'elevatorCalled'
  | 'elevatorBoarded'
  | 'storyTrain'
  | 'storyTunnel'
  | 'storySubstation'
  | 'storyExcavation'
  | 'storyBunker'
  | 'scareWindowPeek'
  | 'scareDoorBang'
  | 'scareStalkGlass'
  | 'scareWalkingAway'
  | 'scareOfficeOpen'
  | 'scareGalleryPeek'
  | 'scareTunnelBreath'
  | 'scareBoreholePeek'
  | 'scarePassageLight'
  | 'scarePassageDark'
  | 'elevatorArrived'
  | 'elevatorDoorClosing'
  | 'elevatorDoorSlammed'
  | 'elevatorAscending'
  | 'lowBattery20'
  | 'criticalBattery10'
  | 'batteryZero';

export type DeathReasonKey =
  | 'officeAmbush'
  | 'chaseCaught'
  | 'darkTouch'
  | 'batteryOut';

export type TruthLogId =
  | 'log0'
  | 'log1'
  | 'log_east'
  | 'log_train'
  | 'log2'
  | 'log3'
  | 'log_substation'
  | 'log_misaki_bag'
  | 'log_excavation'
  | 'log_bunker'
  | 'log_escape_cam'
  | 'final_tape';

export interface TranslationUi {
  kicker: string;
  gameTitle: string;
  titleTagline: string;
  startRecTouch: string;
  startRecDesktop: string;
  contentWarning: string;
  controlsTouch: string;
  controlsDesktop: string;
  fullscreenEnter: string;
  fullscreenExit: string;
  fullscreenEnterAria: string;
  fullscreenExitAria: string;
  fullscreenHint: string;
  soundOn: string;
  soundOff: string;
  soundOnAria: string;
  soundOffAria: string;
  muteToggleAria: string;
  pauseAria: string;
  languageLabel: string;
  languageAria: string;
  sensitivityLabel: string;
  sensitivityAria: string;
  brightnessLabel: string;
  brightnessAria: string;
  resetDefault: string;
  introFinalLabel: string;
  endingFinalLabel: string;
  skip: string;
  back: string;
  next: string;
  objectivePrefix: string;
  lightLabel: string;
  lightOn: string;
  lightOff: string;
  lightOut: string;
  danger: string;
  batteryDangerAria: string;
  holdingMainFuse: string;
  holdingMasterKey: string;
  batteryZeroAlert: string;
  clickToLock: string;
  stamina: string;
  hudHints: string;
  tapePaused: string;
  pausedTitle: string;
  collectedLogsTitle: string;
  noLogsCollected: string;
  resumeRec: string;
  restartSector: string;
  backToTitle: string;
  backToTitleFull: string;
  signalLost: string;
  gameOverTitle: string;
  defaultDeathReason: string;
  retryCheckpointTouch: string;
  retryCheckpointDesktop: string;
  nextBranchHint: string;
  trueEndingHint: string;
  statTime: string;
  statLogs: string;
  statScares: string;
  scaresUnit: string;
  uncollectedLog: string;
  sectorBadge: string;
  playAgain: string;
  webglTitle: string;
  webglBody: string;
  mobileStickAria: string;
  mobileLightAria: string;
  mobileLight: string;
  mobileBatteryOut: string;
  mobileSprintAria: string;
  mobileSprint: string;
  mobileSprintOn: string;
  mobileInteractAria: string;
  mobileInteract: string;
}

export interface TranslationBundle {
  ui: TranslationUi;
  sectors: Record<SectorId, string>;
  objectives: Record<ObjectiveKey, string>;
  prompts: Record<PromptKey, string>;
  subtitles: Record<SubtitleKey, string>;
  deaths: Record<DeathReasonKey, string>;
  introCards: LocalizedStoryCard[];
  endingArchives: Record<EndingTier, LocalizedEndingArchive>;
  truthLogs: Record<TruthLogId, { title: string; body: string }>;
}

export interface LanguageOption {
  code: LanguageCode;
  label: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'ja', label: '日本語' },
  { code: 'sl', label: 'Slovenščina (スロヴェニア語)' },
  { code: 'ka', label: 'ქართული (ジョージア語)' },
  { code: 'ain', label: 'アイヌ イタㇰ (アイヌ語)' },
  { code: 'en', label: 'English (英語)' },
  { code: 'de', label: 'Deutsch (ドイツ語)' },
  { code: 'ru', label: 'Русский (ロシア語)' },
  { code: 'eo', label: 'Esperanto (エスペラント語)' },
  { code: 'is', label: 'Íslenska (アイスランド語)' },
  { code: 'kl', label: 'Kalaallisut (グリーンランド語)' },
  { code: 'iu', label: 'ᐃᓄᒃᑎᑐᑦ (イヌクティトゥット語)' },
];
