import type { TranslationBundle } from '../types';

export const EN_BUNDLE: TranslationBundle = {
  ui: {
    kicker: 'ABANDONED SUBWAY STATION // VHS RECORDING',
    gameTitle: 'DERAILED TAPE: OLD SUBWAY STATION',
    titleTagline:
      'Follow your missing sister into a sealed, abandoned subway station. With only a flashlight to guide you, bring back the truth hidden in the dark.',
    startRecTouch: 'START RECORDING',
    startRecDesktop: 'START RECORDING (Enter / Space)',
    contentWarning: 'Warning: Intense jump scares & loud horror audio',
    controlsTouch:
      'Left Stick Move · Drag Look · Right Buttons Light / Sprint / Interact (Landscape & Fullscreen)',
    controlsDesktop:
      'WASD Move · Shift Sprint · F Flashlight · E Interact · Mouse Look · Esc Pause',
    fullscreenEnter: 'Fullscreen',
    fullscreenExit: 'Windowed',
    fullscreenEnterAria: 'Enter fullscreen',
    fullscreenExitAria: 'Exit fullscreen',
    fullscreenHint:
      'Rotate to landscape or use your browser "Add to Home Screen" for fullscreen.',
    soundOn: 'Sound ON',
    soundOff: 'Sound OFF',
    soundOnAria: 'Sound on',
    soundOffAria: 'Mute',
    muteToggleAria: 'Toggle mute',
    pauseAria: 'Pause',
    languageLabel: 'LANGUAGE',
    languageAria: 'Select language',
    sensitivityLabel: 'MOUSE SENSITIVITY',
    sensitivityAria: 'Adjust mouse sensitivity',
    brightnessLabel: 'SCREEN BRIGHTNESS',
    brightnessAria: 'Adjust screen brightness',
    resetDefault: 'Reset',
    introFinalLabel: 'ENTER THE STATION',
    endingFinalLabel: 'VIEW ARCHIVE',
    skip: 'Skip',
    back: 'Back',
    next: 'Next',
    objectivePrefix: 'OBJ: ',
    lightLabel: 'LIGHT',
    lightOn: 'ON',
    lightOff: 'OFF',
    lightOut: 'OUT',
    danger: 'DANGER',
    batteryDangerAria: 'Flashlight battery critical {pct}%',
    holdingMainFuse: 'HOLDING: Main Power Fuse',
    holdingMasterKey: 'HOLDING: Station Office Master Key',
    batteryZeroAlert: 'BATTERY 0%: Approaching from behind ({sec}s)',
    clickToLock: 'Click screen to lock view (Drag or Arrow keys also work)',
    stamina: 'STAMINA',
    hudHints: 'F Light · Shift Sprint · E Interact · Esc Pause',
    tapePaused: 'TAPE PAUSED',
    pausedTitle: 'PAUSED',
    collectedLogsTitle: 'RECOVERED LOGS ({count}/{total})',
    noLogsCollected: 'No tape logs recovered yet.',
    resumeRec: 'Resume Recording',
    restartSector: 'Restart Sector',
    backToTitle: 'Title',
    backToTitleFull: 'Return to Title',
    signalLost: 'SIGNAL LOST // TAPE CORRUPTED',
    gameOverTitle: 'CAMERAPERSON LOST',
    defaultDeathReason:
      'Captured by the entity in the dark; the tape recording cut out.',
    retryCheckpointTouch: 'Retry Last Sector',
    retryCheckpointDesktop: 'Retry Last Sector (Enter / R)',
    nextBranchHint:
      '{rem} more log(s) for "{truthLabel} (7+)" · Collect all {total} for "{completeLabel}"',
    trueEndingHint:
      '{rem} more log(s) for True Ending "{completeLabel} ({total}/{total})"',
    statTime: 'REC TIME',
    statLogs: 'LOGS FOUND',
    statScares: 'ENCOUNTERS',
    scaresUnit: '{count}',
    uncollectedLog: 'UNRECOVERED TAPE LOG',
    sectorBadge: 'SECTOR 0{sector}',
    playAgain: 'Descend Again',
    webglTitle: 'VIDEO SIGNAL LOST',
    webglBody:
      'The WebGL context stopped. Please reload the page to resume the recording.',
    mobileStickAria: 'Movement stick',
    mobileLightAria: 'Toggle flashlight',
    mobileLight: 'Light',
    mobileBatteryOut: 'Dead',
    mobileSprintAria: 'Toggle sprint',
    mobileSprint: 'Sprint',
    mobileSprintOn: 'Sprint ON',
    mobileInteractAria: 'Interact',
    mobileInteract: 'Interact',
  },
  sectors: {
    1: 'SECTOR 01 // Old Platform & Ticket Gate',
    2: 'SECTOR 02 // Abandoned Train & Station Office',
    3: 'SECTOR 03 // Flooded Underground Tunnel',
    4: 'SECTOR 04 // Old Substation & Test Borehole',
    5: 'SECTOR 05 // Deepest Level · Old Command Room',
  },
  objectives: {
    s1FindFuse: 'Search the left worker locker room for the Main Power Fuse',
    s1GoShutter: 'Proceed through the opened connecting shutter',
    s1PullBreaker: 'Use the fuse in the south breaker room to restore power',
    s2CloseOfficeDoor:
      'URGENT: Press the button ([E]) beside the door to slam the Station Office shut!',
    s2WaitOffice: 'Wait inside the Station Office until it walks away',
    s2GoTunnel: 'Pass through the unlocked gate into the flooded tunnel',
    s2UnlockGate: 'Leave the Station Office and unlock the sealed gate ahead',
    s2FindKey:
      'Cross the abandoned train or maintenance catwalk to find the Station Office key',
    s3CrossTunnel: 'Cross the flooded tunnel toward the Old Underground Substation',
    s4PullBreaker:
      'Throw the breaker in the east auxiliary control room (west borehole optional)',
    s4OpenDoor4: 'Open the south excavation connecting bulkhead',
    s4GoBunker: 'Pass through the connecting drift to the Old Command Room',
    s5CollectTape: 'Recover the classified tape in the center of the Command Room',
    s5EscapeIsolation:
      'Clear the lockdown via the bypass lever or maintenance duct (use steam to stun)',
    s5WaitElevator: 'Waiting for emergency lift... Watch your back!',
    s5BoardElevator: 'The emergency lift is open! Dive inside!',
    s5CallElevator: 'Call the emergency lift at the far end and escape to the surface!',
  },
  prompts: {
    battery: '[E] Pick up spare battery',
    log_east: '[E] Play East Signal Box Memo (01B)',
    main_fuse: '[E] Take Main Power Fuse',
    log1: "[E] Play Saeki's Journal Tape (01)",
    breaker_need: '[E] Engage Main Breaker (Needs Fuse)',
    breaker_ready: '[E] Engage Main Breaker',
    log0: "[E] Play Misaki's Voice Memo (00)",
    log_train: '[E] Read Crew Member Note (02)',
    office_door_btn: '[E] SLAM STATION OFFICE DOOR SHUT!!',
    master_key: '[E] Take Station Office Master Key',
    log2: '[E] Play Emergency Radio Log (03)',
    door2_lock: '[E] Unlock Sealed Gate (Needs Master Key)',
    log3: "[E] Read Misaki's Hastily Written Note (04)",
    door3_lock: '[E] Open Substation Bulkhead',
    log_substation: '[E] Read Substation Inspection Log (04B)',
    log_misaki_bag: "[E] Read Misaki's Camera Bag Note (04C)",
    substation_breaker: '[E] Engage Auxiliary Substation Breaker',
    door4_lock: '[E] Open Excavation Connecting Bulkhead',
    log_excavation: "[E] Read Foreman's Borehole Note (04D)",
    log_escape_cam: '[E] Read Backup Generator CCTV Log (05B)',
    log_bunker: '[E] Read Command Room Escape Protocol (05)',
    final_tape: '[E] Recover Classified Tape (Truth Record)',
    steam_valve: '[E] Release High-Pressure Steam Valve (Stun Pursuer)',
    escape_switch: '[E] Pull Lockdown Bypass Lever',
    elevator_call: '[E] Call Emergency Lift',
    elevator_board: '[E] Dive into Emergency Lift!',
  },
  subtitles: {
    introDone:
      '"The sealed subway station where Misaki vanished. Find a fuse in the left locker room and restore breaker power."',
    batteryEmptyClick: 'The battery is completely dead...! Find a spare battery!',
    fusePicked:
      'Picked up the "Main Power Fuse." Restore power at the breaker room deeper inside.',
    breakerNeedFuse:
      'The fuse is missing. Search the worker locker room to the north.',
    breakerRestored:
      'Main power restored... The connecting shutter opened. Something moved behind you.',
    keyPickedAmbush:
      'Picked up the "Master Key" — Saeki is charging from the entrance!! Slam the door button ([E]) right now!!',
    officeDoorClosed:
      'Just in time...! Something is right outside the sealed steel door!!',
    door2NeedKey: 'Locked. You need the Station Office Master Key.',
    door2Opened:
      'The bulkhead to the flooded tunnel opened. Watch your step in the water.',
    door3Opened:
      'Reached the Old Substation. Check the west borehole and east control room to restore power.',
    substationBreakerPulled:
      'Auxiliary breaker engaged! The south excavation bulkhead can now be opened.',
    door4NeedBreaker:
      'Power is cut. Engage the breaker in the east auxiliary control room.',
    door4Opened:
      'The excavation bulkhead opened. The Old Command Room lies at the end of this passage.',
    batteryPickedCritical:
      'Loaded a spare battery just in time! The presence in the dark retreats...',
    batteryPickedNormal: 'Loaded a spare battery (charge restored).',
    finalTapePicked:
      'Lockdown alarm triggered! Saeki appeared at the entrance — south shutter open! Use steam & the bypass duct to reach the lift!',
    steamUsed: 'High-pressure steam erupted! Run while the figure recoils!',
    escapeSwitchPulled:
      'Emergency lockdown shutter opened! Call the lift ahead!',
    elevatorCalled:
      'Emergency lift called! 1.8 seconds to arrival — watch your back!',
    elevatorBoarded: 'Dove into the emergency lift!',
    storyTrain:
      "Misaki's footprints lead into the stalled train carriage... Something lies on the seat inside.",
    storyTunnel:
      'Cold, murky water soaks your boots... A raspy voice echoes from afar, calling someone’s name.',
    storySubstation:
      'Reached the Old Substation. Inspect the west borehole and east control room to open the bulkhead.',
    storyExcavation:
      'Entered the damp excavation passage... A scraping sound like dragged iron approaches from ahead.',
    storyBunker:
      'Reached the deepest level, the Old Command Room. Recover the protocol and the central classified tape.',
    scareWindowPeek:
      'Someone is pressed right against the train window glass...!',
    scareDoorBang:
      'It is slamming violently against the door!! A second later and you would not have made it...',
    scareStalkGlass:
      'It is circling along the outside observation glass... Hold your breath!',
    scareWalkingAway:
      '...It stepped away from the glass and walked toward the flooded tunnel.',
    scareOfficeOpen:
      'The footsteps faded into the dark... The Station Office door unlocked. Move forward.',
    scareGalleryPeek:
      "Saeki's silhouette is waiting down the maintenance pipe gallery!",
    scareTunnelBreath:
      '...Heavy breathing clings right behind your neck in the freezing water.',
    scareBoreholePeek: 'Saeki is standing at the borehole entrance!!',
    scarePassageLight:
      'Down the drift, Saeki writhes away from the beam of your flashlight...!',
    scarePassageDark:
      'Under cover of darkness, Saeki crept right up in front of you!!',
    elevatorArrived: 'The emergency lift has arrived! Get inside fast!',
    elevatorDoorClosing:
      'The doors are closing — Saeki is sprinting down the corridor right behind you!!',
    elevatorDoorSlammed:
      'The steel doors shut just in time...! Saeki is still pounding from outside.',
    elevatorAscending: 'The emergency lift began ascending toward the surface...',
    lowBattery20:
      'Flashlight battery low (under 20%). Turn it off when safe and find a spare battery!',
    criticalBattery10:
      'Battery critical (under 10%)! At 0%, it will strike from the pitch dark...!',
    batteryZero:
      'Battery at 0% — Heavy footsteps rush toward you through total darkness!!',
  },
  deaths: {
    officeAmbush:
      'Failed to shut the Station Office door in time and was caught by Saeki.',
    chaseCaught:
      'Caught by the mutated figure (Saeki) during the escape from the depths.',
    darkTouch:
      'Touched Saeki in the darkness and was struck down immediately.',
    batteryOut:
      'Flashlight battery hit 0%; Saeki attacked from the pitch-black dark.',
  },
  introCards: [
    {
      kicker: 'CASE FILE // 2024.11.14 · 01 / 03',
      title: 'Voicemail Before Disappearance',
      body: 'Your sister Misaki descended into the underground late at night vowing to uncover the truth behind an old subway station sealed in 1994. All she left behind was a broken recording: "If I do not come back, search the abandoned station."',
      motif: 'voicemail',
      accent: 'amber',
    },
    {
      kicker: 'SEALED RECORD // 1994.11.14 · 02 / 03',
      title: 'A Station Buried in Concrete',
      body: 'Officially closed due to ground subsidence, witnesses claimed track chief Saeki and his crew were sealed underground alive. Cold, damp air still rises from behind the rusted service gate.',
      motif: 'gate',
      accent: 'red',
    },
    {
      kicker: 'CAMERA READY // EXPLORATION NOTE · 03 / 03',
      title: 'A Lifeline Against the Dark',
      body: 'Your flashlight drains rapidly and will not recharge on its own. Kill the beam when safe, gather spare batteries alongside Misaki and crew records, and reach the surface before total darkness swallows you.',
      motif: 'flashlight',
      accent: 'amber',
    },
  ],
  endingArchives: {
    normal: {
      code: 'ENDING A',
      label: 'Standard Escape',
      title: 'Survival & Cemented Silence',
      summary:
        'You barely escaped via the emergency lift, yet the recovered tapes alone could not prove the 1994 cover-up. The shaft was sealed in concrete once more, and Misaki remained an "unsolved disappearance."',
      accentClass: 'text-zinc-300',
      borderClass: 'border-zinc-500/40',
      cards: [
        {
          kicker: 'ENDING A // STANDARD ESCAPE · 01 / 03',
          title: 'The Underground Door Closes',
          body: 'The heavy lift doors slammed shut as metallic pounding faded below. Crawling out into the night air, you held only a handful of logs and the classified tape.',
          motif: 'surface_seal',
          accent: 'zinc',
        },
        {
          kicker: 'ENDING A // INSUFFICIENT EVIDENCE · 02 / 03',
          title: 'A Buried Investigation',
          body: 'Authorities dismissed the tape for lacking corroborating site records. The next day, fresh concrete walls sealed the service entrance once again.',
          motif: 'gate',
          accent: 'red',
        },
        {
          kicker: 'ENDING A // UNSOLVED · 03 / 03',
          title: 'Afterimage at Tape End',
          body: "Every rewind reveals Saeki's eyes staring through the closing gap and Misaki's voice crying out. Too many records still remain buried below.",
          motif: 'shadow_cam',
          accent: 'red',
        },
      ],
    },
    truth: {
      code: 'ENDING B',
      label: 'Truth Exposed',
      title: 'The 1994 Cover-Up Revealed',
      summary:
        'The logs, substation records, and Misaki’s notes matched the classified tape, exposing the 30-year burial cover-up to the public. Yet until every last fragment is recovered, an uneasy shadow lingers.',
      accentClass: 'text-amber-300',
      borderClass: 'border-amber-400/45',
      cards: [
        {
          kicker: 'ENDING B // TRUTH EXPOSED · 01 / 03',
          title: 'Mud-Stained Testimony',
          body: 'By the time you reached the surface, multiple recovered memos corroborated the 1994 forced sealing. Before dawn, the files reached police and press alike.',
          motif: 'truth_file',
          accent: 'amber',
        },
        {
          kicker: 'ENDING B // REOPENED CASE · 02 / 03',
          title: 'A Thirty-Year Lie Crumbles',
          body: 'The substation trip log and foreman’s journal forced an official investigation. Restricted bulkheads were opened for formal search operations.',
          motif: 'truth_file',
          accent: 'emerald',
        },
        {
          kicker: 'ENDING B // MISSING FRAGMENTS · 03 / 03',
          title: 'Left in the Depths',
          body: 'Though the scandal broke, a few logs remained unclaimed below. Late that night, a tall silhouette in work clothes crossed the monitor edge before static filled the screen.',
          motif: 'shadow_cam',
          accent: 'amber',
        },
      ],
    },
    complete: {
      code: 'ENDING C',
      label: 'Complete Escape',
      title: 'All 12 Logs Recovered: Case Closed',
      summary:
        'Returning every single record proved the full truth of the 1994 sealing and the subterranean anomaly. Rescue teams traced Misaki’s emergency beacon and brought her home alive before permanently sealing the deep shaft.',
      accentClass: 'text-emerald-300',
      borderClass: 'border-emerald-400/50',
      cards: [
        {
          kicker: 'ENDING C // COMPLETE ESCAPE · 01 / 03',
          title: 'Unblemished Truth',
          body: 'All twelve records from the concourse to the Command Room were recovered intact. Saeki’s journal, Misaki’s trail, and the secret tape connected into undeniable proof.',
          motif: 'truth_file',
          accent: 'emerald',
        },
        {
          kicker: 'ENDING C // RESCUE & SEALING · 02 / 03',
          title: 'The Deepest Vault Opened',
          body: 'Armed with complete maps and records, rescue crews breached the isolation ward beyond the Command Room and rescued Misaki alive. The borehole leading to the void was permanently entombed.',
          motif: 'beacon_dawn',
          accent: 'emerald',
        },
        {
          kicker: 'ENDING C // TRUE ENDING · 03 / 03',
          title: 'Tape Stop at Dawn',
          body: 'The final VHS frame captured clear morning sunlight instead of subterranean dark. "Thank you for coming for me" — with Misaki’s voice, the long recording gently ended.',
          motif: 'beacon_dawn',
          accent: 'emerald',
        },
      ],
    },
  },
  truthLogs: {
    log0: {
      title: "Log 00: Misaki's Voice Memo (Eve of Disappearance)",
      body: '"Brother, if I don’t return, look for the old abandoned subway station. Saeki’s family told me the whole crew was buried alive during the 1994 sealing. I am heading past the ticket gates now."',
    },
    log1: {
      title: "Log 01: Chief Saeki's Journal (1994.11.03)",
      body: '"Ever since the test borehole broke into that underground cavern, an impossibly tall man stands in the platform dark... Wait—the name tag on his coveralls reads Saeki. He circles behind anyone who shines a light."',
    },
    log_east: {
      title: 'Log 01B: East Signal Box Field Note',
      body: '"Across the plank over the tracks sits the signal box. A forced sealing timetable dated Nov 14, 1994 hangs on the wall. Management never meant to rescue the workers... Someone is watching from across the rails."',
    },
    log_train: {
      title: 'Log 02: Abandoned Train Crew Note',
      body: '"The moment power died and the train stopped, wet claws scraped past the gangway door alongside a camera shutter like Misaki’s. Someone shouted to run through the cars to the station office, yet nobody came back."',
    },
    log2: {
      title: 'Log 03: Station Office Emergency Radio Log',
      body: '"We sealed the flooded passage toward Command. I thought the lit office was safe... No. Outside the observation glass, Saeki’s neck is snapped 180 degrees, staring straight at me. A bulb just shattered."',
    },
    log3: {
      title: "Log 04: Flooded Tunnel — Misaki's Scribbled Note",
      body: '"Murky water reaches my ankles. A voice calls my name from the dark, not from human vocal cords. My battery is nearly gone. Command is just ahead... Someone please carry this record to the surface."',
    },
    log_substation: {
      title: 'Log 04B: Substation Inspection Log (1994.11.09)',
      body: '"Since rumbling began in the west borehole, substation breakers keep tripping. Until the auxiliary control breaker to the east is reset, the excavation bulkhead will not open... Someone crouched watching from the borehole dark."',
    },
    log_misaki_bag: {
      title: "Log 04C: Note in Misaki's Camera Bag",
      body: '"Running low on power so I left a spare battery here. At the borehole dead end, rusted 1994 tools lie untouched... Wet breathing is right behind me. Almost at the Command Room—I will escape."',
    },
    log_excavation: {
      title: "Log 04D: Borehole Crew Foreman's Diary",
      body: '"Management plans to bury us in concrete right alongside whatever we met in the drift. Chief Saeki went to Command to stop them—when he came back, neither his height nor his face was human anymore."',
    },
    log_bunker: {
      title: 'Log 05: Command Room Emergency Escape Protocol',
      body: '"Removing the classified tape triggers full lockdown and drops the isolation shutter. Pull the red wall bypass switch or detour via the left maintenance duct. Release the right-hand high-pressure steam valve to slow pursuit."',
    },
    log_escape_cam: {
      title: 'Log 05B: Backup Generator CCTV Inspection Log',
      body: '"Extracting the classified tape sounds sirens across all sectors. While awaiting the emergency lift, Saeki closes distance fast, but the steam valve and bypass duct along the extended tunnel give enough time to escape."',
    },
    final_tape: {
      title: 'Log 06: Classified Station Cover-Up Tape (Truth)',
      body: '"Old station sector sealed. Zero survivors (official record). Former chief Saeki and affected staff assimilated by the cavern anomaly are isolated past Command... Final voice on tape—Misaki: \'Brother, run! Call the emergency lift!\'"',
    },
  },
};

export const DE_BUNDLE: TranslationBundle = {
  ui: {
    kicker: 'STILLGELEGTE U-BAHN-STATION // VHS-AUFNAHME',
    gameTitle: 'VERSCHOLLENES BAND: ALTER U-BAHNHOF',
    titleTagline:
      'Folge deiner vermissten Schwester in einen versiegelten U-Bahnhof. Nur mit einer Taschenlampe bewaffnet, bringe die Wahrheit ans Licht.',
    startRecTouch: 'AUFNAHME STARTEN',
    startRecDesktop: 'AUFNAHME STARTEN (Enter / Leertaste)',
    contentWarning: 'Warnung: Heftige Schreckmomente & lauter Horror-Ton',
    controlsTouch:
      'Linker Stick Bewegen · Ziehen Blick · Rechte Tasten Licht / Sprint / Interaktion',
    controlsDesktop:
      'WASD Gehen · Shift Sprinten · F Lampe · E Benutzen · Maus Blick · Esc Pause',
    fullscreenEnter: 'Vollbild',
    fullscreenExit: 'Fenster',
    fullscreenEnterAria: 'Vollbild aktivieren',
    fullscreenExitAria: 'Vollbild beenden',
    fullscreenHint:
      'Im Querformat nutzen oder über den Browser zum Startbildschirm hinzufügen.',
    soundOn: 'Ton EIN',
    soundOff: 'Ton AUS',
    soundOnAria: 'Ton ein',
    soundOffAria: 'Stummschalten',
    muteToggleAria: 'Ton umschalten',
    pauseAria: 'Pause',
    languageLabel: 'SPRACHE',
    languageAria: 'Sprache wählen',
    sensitivityLabel: 'MAUSEMPFINDLICHKEIT',
    sensitivityAria: 'Mausempfindlichkeit einstellen',
    brightnessLabel: 'BILDSCHIRMHELLIGKEIT',
    brightnessAria: 'Bildschirmhelligkeit einstellen',
    resetDefault: 'Standard',
    introFinalLabel: 'STATION BETRETEN',
    endingFinalLabel: 'AKTEN PRÜFEN',
    skip: 'Überspringen',
    back: 'Zurück',
    next: 'Weiter',
    objectivePrefix: 'ZIEL: ',
    lightLabel: 'LICHT',
    lightOn: 'AN',
    lightOff: 'AUS',
    lightOut: 'LEER',
    danger: 'GEFAHR',
    batteryDangerAria: 'Batterie kritisch {pct}%',
    holdingMainFuse: 'IM BESITZ: Hauptsicherung',
    holdingMasterKey: 'IM BESITZ: Hauptschlüssel Dienstraum',
    batteryZeroAlert: 'AKKU LEER: Nähert sich von hinten ({sec}s)',
    clickToLock: 'Klicken zum Sperren der Sicht (Ziehen / Pfeiltasten möglich)',
    stamina: 'AUSDAUER',
    hudHints: 'F Lampe · Shift Sprint · E Interaktion · Esc Pause',
    tapePaused: 'BAND PAUSIERT',
    pausedTitle: 'PAUSE',
    collectedLogsTitle: 'GESICHERTE BÄNDER ({count}/{total})',
    noLogsCollected: 'Noch keine Aufzeichnungen gefunden.',
    resumeRec: 'Aufnahme fortsetzen',
    restartSector: 'Sektor neu starten',
    backToTitle: 'Titel',
    backToTitleFull: 'Zum Titelbildschirm',
    signalLost: 'SIGNAL VERLOREN // BAND BESCHÄDIGT',
    gameOverTitle: 'KAMERAMANN VERLOREN',
    defaultDeathReason:
      'Von der Gestalt in der Dunkelheit erfasst; die Aufnahme brach ab.',
    retryCheckpointTouch: 'Ab letztem Sektor neu versuchen',
    retryCheckpointDesktop: 'Ab letztem Sektor neu versuchen (Enter / R)',
    nextBranchHint:
      'Noch {rem} Akte(n) für „{truthLabel} (ab 7)“ · Alle {total} für „{completeLabel}“',
    trueEndingHint:
      'Noch {rem} Akte(n) bis zum wahren Ende „{completeLabel} ({total}/{total})“',
    statTime: 'AUFNAHMEZEIT',
    statLogs: 'AKTEN',
    statScares: 'BEGEGNUNGEN',
    scaresUnit: '{count}x',
    uncollectedLog: 'UNENTDECKTES BAND',
    sectorBadge: 'SEKTOR 0{sector}',
    playAgain: 'Erneut hinabsteigen',
    webglTitle: 'VIDEOSIGNAL UNTERBROCHEN',
    webglBody:
      'Der WebGL-Kontext wurde gestoppt. Lade die Seite neu, um fortzufahren.',
    mobileStickAria: 'Bewegungsstick',
    mobileLightAria: 'Taschenlampe umschalten',
    mobileLight: 'Licht',
    mobileBatteryOut: 'Leer',
    mobileSprintAria: 'Sprint umschalten',
    mobileSprint: 'Sprint',
    mobileSprintOn: 'Sprint AN',
    mobileInteractAria: 'Interagieren',
    mobileInteract: 'Prüfen',
  },
  sectors: {
    1: 'SEKTOR 01 // Alter Bahnsteig & Sperre',
    2: 'SEKTOR 02 // Verlassener Zug & Dienstraum',
    3: 'SEKTOR 03 // Überfluteter Tunnel',
    4: 'SEKTOR 04 // Altes Umspannwerk & Bohrstollen',
    5: 'SEKTOR 05 // Tiefste Ebene · Alte Leitstelle',
  },
  objectives: {
    s1FindFuse: 'Im linken Umkleideraum nach der Hauptsicherung suchen',
    s1GoShutter: 'Durch den geöffneten Verbindungsverschluss weitergehen',
    s1PullBreaker: 'Sicherung im südlichen Schaltraum einsetzen',
    s2CloseOfficeDoor:
      'DRINGEND: Taste ([E]) neben der Tür drücken und Dienstraum schließen!',
    s2WaitOffice: 'Im Dienstraum warten, bis die Gestalt weggeht',
    s2GoTunnel: 'Durch das offene Tor in den überfluteten Tunnel gehen',
    s2UnlockGate: 'Dienstraum verlassen und das versiegelte Tor aufschließen',
    s2FindKey:
      'Durch den Zug oder Wartungssteg zum Dienstraum vordringen und Schlüssel suchen',
    s3CrossTunnel: 'Den überfluteten Tunnel zum alten Umspannwerk durchqueren',
    s4PullBreaker:
      'Schalter im östlichen Hilfskontrollraum umlegen (Weststollen optional)',
    s4OpenDoor4: 'Das südliche Verbindungsschott öffnen',
    s4GoBunker: 'Durch den Stollen zur alten Leitstelle vordringen',
    s5CollectTape: 'Das geheime Tonband in der Mitte der Leitstelle bergen',
    s5EscapeIsolation:
      'Umgehungshebel ziehen oder Wartungsschacht nutzen (Dampf bremst Verfolger)',
    s5WaitElevator: 'Warten auf den Notlift... Achte auf deinen Rücken!',
    s5BoardElevator: 'Der Notlift ist offen! Schnell hinein!',
    s5CallElevator: 'Den Notlift am Ende rufen und an die Oberfläche fliehen!',
  },
  prompts: {
    battery: '[E] Ersatzbatterie aufheben',
    log_east: '[E] Notiz Ost-Stellwerk abspielen (01B)',
    main_fuse: '[E] Hauptsicherung nehmen',
    log1: '[E] Saekis Tagebuchband abspielen (01)',
    breaker_need: '[E] Hauptschalter umlegen (Sicherung nötig)',
    breaker_ready: '[E] Hauptschalter umlegen',
    log0: '[E] Misakis Sprachmemo abspielen (00)',
    log_train: '[E] Notiz des Zugpersonals lesen (02)',
    office_door_btn: '[E] DIENSTRAUMTÜR SOFORT SCHLIESSEN!!',
    master_key: '[E] Hauptschlüssel des Dienstraums nehmen',
    log2: '[E] Notfunk-Protokoll abspielen (03)',
    door2_lock: '[E] Sperrtor aufschließen (Hauptschlüssel nötig)',
    log3: '[E] Misakis Hastige Notiz lesen (04)',
    door3_lock: '[E] Schott zum Umspannwerk öffnen',
    log_substation: '[E] Prüfbericht Umspannwerk lesen (04B)',
    log_misaki_bag: '[E] Notiz an Misakis Kameratasche lesen (04C)',
    substation_breaker: '[E] Hilfsschalter Umspannwerk einschalten',
    door4_lock: '[E] Schott zum Bohrstollen öffnen',
    log_excavation: '[E] Notiz des Vorarbeiters lesen (04D)',
    log_escape_cam: '[E] Überwachungsbericht Notstromraum lesen (05B)',
    log_bunker: '[E] Fluchtprotokoll der Leitstelle lesen (05)',
    final_tape: '[E] Geheimes Tonband (Wahrheit) bergen',
    steam_valve: '[E] Hochdruck-Dampfventil öffnen (Verfolger betäuben)',
    escape_switch: '[E] Umgehungshebel für Isolierschott ziehen',
    elevator_call: '[E] Notlift rufen',
    elevator_board: '[E] In den Notlift springen!',
  },
  subtitles: {
    introDone:
      '„Der versiegelte Bahnhof, in dem Misaki verschwand. Finde die Sicherung im linken Umkleideraum.“',
    batteryEmptyClick: 'Batterie komplett leer...! Finde eine Ersatzbatterie!',
    fusePicked:
      '„Hauptsicherung“ erhalten. Schalte den Strom im Schaltraum ein.',
    breakerNeedFuse: 'Die Sicherung fehlt. Suche im nördlichen Umkleideraum.',
    breakerRestored:
      'Hauptstrom wiederhergestellt... Der Verschluss hat sich geöffnet. Hinter dir raschelt etwas.',
    keyPickedAmbush:
      '„Hauptschlüssel“ erhalten — Saeki stürmt vom Eingang herein!! Schließ die Tür sofort mit ([E])!!',
    officeDoorClosed:
      'Gerade noch rechtzeitig...! Es steht direkt vor der geschlossenen Tür!!',
    door2NeedKey: 'Verschlossen. Du brauchst den Hauptschlüssel des Dienstraums.',
    door2Opened: 'Das Schott zum überfluteten Tunnel ist offen. Achte auf das Wasser.',
    door3Opened:
      'Altes Umspannwerk erreicht. Prüfe Weststollen und Ost-Kontrollraum für Strom.',
    substationBreakerPulled:
      'Hilfsschalter aktiv! Das südliche Verbindungsschott lässt sich nun öffnen.',
    door4NeedBreaker:
      'Strom unterbrochen. Lege den Schalter im östlichen Kontrollraum um.',
    door4Opened:
      'Schott geöffnet. Am Ende dieses Gangs liegt die alte Leitstelle.',
    batteryPickedCritical:
      'Ersatzbatterie in letzter Sekunde eingesetzt! Die Präsenz weicht zurück...',
    batteryPickedNormal: 'Ersatzbatterie eingelegt (Ladung aufgefüllt).',
    finalTapePicked:
      'Abriegelungsalarm! Saeki steht am Eingang — Südschott offen! Nutze Dampf & Schacht zum Notlift!',
    steamUsed: 'Heißer Dampf schießt heraus! Lauf weiter, solange es zurückzuckt!',
    escapeSwitchPulled: 'Notverschluss geöffnet! Rufe jetzt den Notlift!',
    elevatorCalled: 'Notlift gerufen! Ankunft in 1,8 Sekunden — sichere deinen Rücken!',
    elevatorBoarded: 'In den Notlift gesprungen!',
    storyTrain:
      'Misakis Spuren führen in den abgestellten Zug... Auf dem Sitz liegt etwas.',
    storyTunnel:
      'Kaltes Wasser durchnässt deine Schuhe... Eine heisere Stimme ruft aus der Ferne.',
    storySubstation:
      'Altes Umspannwerk erreicht. Prüfe Weststollen und Ost-Kontrollraum.',
    storyExcavation:
      'Feuchter Bohrstollen betreten... Schleifendes Metall nähert sich aus dem Dunkeln.',
    storyBunker:
      'Tiefste Ebene „Alte Leitstelle“ erreicht. Sichere das geheime Band in der Mitte.',
    scareWindowPeek: 'Jemand klebt von außen an der Zugscheibe...!',
    scareDoorBang:
      'Es hämmert gewaltig gegen die Tür!! Eine Sekunde später und es wäre vorbei gewesen...',
    scareStalkGlass:
      'Es schleicht außen am Beobachtungsfenster entlang... Halt den Atem an!',
    scareWalkingAway:
      '...Es wendet sich vom Glas ab und geht Richtung überflutetem Tunnel.',
    scareOfficeOpen:
      'Die Schritte verhallen... Die Dienstraumtür öffnet sich. Weiter.',
    scareGalleryPeek:
      'Am Ende der Wartungsrohre lauert ebenfalls Saekis Schatten!',
    scareTunnelBreath:
      '...Dicht hinter deinem Nacken hängt schwerer Atem über dem Eiswasser.',
    scareBoreholePeek: 'Am Eingang des Bohrstollens steht Saeki!!',
    scarePassageLight:
      'Im Stollen windet sich Saeki, als würde er dein Licht hassen...!',
    scarePassageDark:
      'Aus der Dunkelheit heraus stand Saeki plötzlich direkt vor dir!!',
    elevatorArrived: 'Der Notlift ist da! Schnell hinein!',
    elevatorDoorClosing:
      'Die Tür schließt — Saeki sprintet den Gang entlang direkt auf dich zu!!',
    elevatorDoorSlammed:
      'Die Stahltür schloss in letzter Sekunde...! Draußen hämmert es weiter.',
    elevatorAscending: 'Der Notlift fährt zur Oberfläche hinauf...',
    lowBattery20:
      'Taschenlampe schwach (unter 20%). Schalte sie aus, wenn sicher, und suche Batterien!',
    criticalBattery10:
      'Akku kritisch (unter 10%)! Bei 0% greift es aus der Schwärze an...!',
    batteryZero:
      'Akku 0% — Schwere Schritte rasen durch völlige Finsternis auf dich zu!!',
  },
  deaths: {
    officeAmbush:
      'Du konntest die Dienstraumtür nicht rechtzeitig schließen und wurdest von Saeki gefasst.',
    chaseCaught:
      'Auf der Flucht aus der Tiefe von der Gestalt (Saeki) eingeholt.',
    darkTouch:
      'Du hast Saeki in der Dunkelheit berührt und wurdest sofort überwältigt.',
    batteryOut:
      'Akku bei 0% — in völliger Finsternis von Saeki angegriffen.',
  },
  introCards: [
    {
      kicker: 'FALLAKTE // 2024.11.14 · 01 / 03',
      title: 'Sprachnachricht vor dem Verschwinden',
      body: 'Deine Schwester Misaki stieg spät nachts hinab, um das Geheimnis einer 1994 versiegelten U-Bahn-Station zu lüften. Zurück blieb nur eine abgerissene Nachricht: „Falls ich nicht zurückkomme, suche den alten Bahnhof.“',
      motif: 'voicemail',
      accent: 'amber',
    },
    {
      kicker: 'VERSIEGELTE AKTE // 1994.11.14 · 02 / 03',
      title: 'In Beton begraben',
      body: 'Offiziell wegen Bodensenkung geschlossen, hieß es jedoch, Streckenleiter Saeki und Arbeiter seien lebendig eingemauert worden. Aus dem verrosteten Wartungstor weht noch immer kalte, feuchte Luft.',
      motif: 'gate',
      accent: 'red',
    },
    {
      kicker: 'KAMERA BEREIT // HINWEIS · 03 / 03',
      title: 'Lebenslinie im Dunkel',
      body: 'Die Taschenlampe entlädt sich schnell und lädt nicht von selbst. Schalte sie bei Ruhe aus, sammle Ersatzbatterien sowie Aufzeichnungen und entkomme ans Tageslicht.',
      motif: 'flashlight',
      accent: 'amber',
    },
  ],
  endingArchives: {
    normal: {
      code: 'ENDE A',
      label: 'Normale Flucht',
      title: 'Überleben & zementiertes Schweigen',
      summary:
        'Du entkamst mit dem Notlift, doch die wenigen Bänder reichten nicht als Beweis. Der Schacht wurde erneut versiegelt und Misaki blieb offiziell vermisst.',
      accentClass: 'text-zinc-300',
      borderClass: 'border-zinc-500/40',
      cards: [
        {
          kicker: 'ENDE A // NORMALE FLUCHT · 01 / 03',
          title: 'Die Tür zur Tiefe schließt',
          body: 'Die schwere Lifttür fiel zu und das Schlagen auf Metall verstummte. Oben angekommen blieben dir nur wenige Notizen und das geheime Band.',
          motif: 'surface_seal',
          accent: 'zinc',
        },
        {
          kicker: 'ENDE A // UNZUREICHENDE BEWEISE · 02 / 03',
          title: 'Unterdrückter Bericht',
          body: 'Das Band wurde mangels Belegen abgewiesen. Am nächsten Tag schlossen dicke Betonwände erneut den Zugang zum alten Bahnhof.',
          motif: 'gate',
          accent: 'red',
        },
        {
          kicker: 'ENDE A // UNGEKLÄRT · 03 / 03',
          title: 'Nachbild am Bandende',
          body: 'Bei jedem Zurückspulen erscheinen Saekis Augen im Türspalt und Misakis Ruf. Noch liegen zu viele Akten in der Tiefe.',
          motif: 'shadow_cam',
          accent: 'red',
        },
      ],
    },
    truth: {
      code: 'ENDE B',
      label: 'Wahrheit enthüllt',
      title: 'Die Vertuschung von 1994 aufgedeckt',
      summary:
        'Tagebücher, Schaltprotokolle und Misakis Notizen deckten sich exakt mit dem Geheimband. Eine Untersuchung begann, doch ein Schatten bleibt bis zum letzten Beweisstück.',
      accentClass: 'text-amber-300',
      borderClass: 'border-amber-400/45',
      cards: [
        {
          kicker: 'ENDE B // WAHRHEIT ENTHÜLLT · 01 / 03',
          title: 'Zeugnisse aus dem Schlamm',
          body: 'An der Oberfläche bestätigten mehrere Akten die Zwangsabriegelung von 1994. Noch vor Morgengrauen gingen die Beweise an Polizei und Presse.',
          motif: 'truth_file',
          accent: 'amber',
        },
        {
          kicker: 'ENDE B // NEUAUFNAHME · 02 / 03',
          title: 'Dreißig Jahre Lüge brechen',
          body: 'Schaltlogs und das Handbuch des Vorarbeiters zwangen zur Öffnung der Sperrzone für offizielle Suchtrupps.',
          motif: 'truth_file',
          accent: 'emerald',
        },
        {
          kicker: 'ENDE B // VERBLEIBENDE LÜCKE · 03 / 03',
          title: 'Fehlende Fragmente',
          body: 'Nachts huschte ein hochgewachsener Schatten im Arbeitsanzug über den Rand deines Monitors, bevor das Bild im Rauschen versank.',
          motif: 'shadow_cam',
          accent: 'amber',
        },
      ],
    },
    complete: {
      code: 'ENDE C',
      label: 'Vollständige Rettung',
      title: 'Alle 12 Akten geborgen: Fall abgeschlossen',
      summary:
        'Alle zwölf Dokumente bewiesen lückenlos das Verbrechen von 1994. Rettungsteams orteten Misakis Notsender, brachten sie lebend zurück und versiegelten den tiefsten Stollen endgültig.',
      accentClass: 'text-emerald-300',
      borderClass: 'border-emerald-400/50',
      cards: [
        {
          kicker: 'ENDE C // VOLLSTÄNDIGE RETTUNG · 01 / 03',
          title: 'Lückenlose Wahrheit',
          body: 'Alle 12 Akten wurden geborgen. Saekis Tagebuch, Misakis Spur und das Geheimband fügten sich zu einem einzigen Beweis.',
          motif: 'truth_file',
          accent: 'emerald',
        },
        {
          kicker: 'ENDE C // RETTUNG & VERSIEGELUNG · 02 / 03',
          title: 'Geöffnete Isoliertür',
          body: 'Mit vollständigen Plänen retteten Einsatzkräfte die verletzte Misaki hinter der Leitstelle. Der Zugang zur Höhle wurde für immer verschlossen.',
          motif: 'beacon_dawn',
          accent: 'emerald',
        },
        {
          kicker: 'ENDE C // WAHRES ENDE · 03 / 03',
          title: 'Bandstopp im Morgenlicht',
          body: 'Das letzte VHS-Bild zeigte klares Morgenlicht. „Danke, dass du mich geholt hast“ — mit Misakis Stimme endete die lange Aufnahme.',
          motif: 'beacon_dawn',
          accent: 'emerald',
        },
      ],
    },
  },
  truthLogs: {
    log0: {
      title: 'Akte 00: Misakis Sprachmemo (Vorabend)',
      body: '„Bruder, falls ich nicht zurückkehre, suche den alten U-Bahnhof. Saekis Familie sagte, man habe 1994 alle lebendig begraben. Ich steige jetzt hinter den Sperren hinab.“',
    },
    log1: {
      title: 'Akte 01: Tagebuch Leiter Saeki (1994.11.03)',
      body: '„Seit der Bohrstollen eine Höhle traf, steht im Bahnsteigdunkel ein unnatürlich großer Mann... Moment, auf seinem Namensschild steht Saeki. Er schleicht hinter jedem her, der Licht nutzt.“',
    },
    log_east: {
      title: 'Akte 01B: Notiz Ost-Stellwerk',
      body: '„Jenseits der Bohlen über den Gleisen hängt ein Zwangsversiegelungsplan vom 14.11.1994. Die Leitung wollte niemanden retten... Jemand starrt über die Schienen.“',
    },
    log_train: {
      title: 'Akte 02: Notiz im abgestellten Zug',
      body: '„Beim Stromausfall hörte man nasse Krallen an der Übergangstür und ein Kameraklicken wie Misakis. Alle rannten zum Dienstraum, doch niemand kam zurück.“',
    },
    log2: {
      title: 'Akte 03: Dienstraum Notfunk-Protokoll',
      body: '„Flutbereich zur Leitstelle abgeriegelt. Im hellen Dienstraum fühlte ich mich sicher... Falsch. Hinter der Scheibe starrt Saeki mit um 180 Grad verdrehtem Hals herein.“',
    },
    log3: {
      title: 'Akte 04: Überfluteter Tunnel — Misakis Notiz',
      body: '„Trübes Wasser bis zu den Knöcheln. Eine unmenschliche Stimme ruft meinen Namen. Der Akku stirbt. Bitte bringt diese Aufzeichnung nach oben.“',
    },
    log_substation: {
      title: 'Akte 04B: Prüfbericht Umspannwerk (1994.11.09)',
      body: '„Seit dem Beben im Weststollen fallen die Schutzschalter ab. Ohne den Hilfsschalter im Osten öffnet das Schott nicht... Jemand hockte dort im Dunkel.“',
    },
    log_misaki_bag: {
      title: 'Akte 04C: Notiz an Misakis Kameratasche',
      body: '„Batterie fast leer, Ersatzakku hier gelassen. Rostiges Werkzeug von 1994 liegt am Ende... Feuchter Atem direkt hinter mir. Ich muss zur Leitstelle.“',
    },
    log_excavation: {
      title: 'Akte 04D: Handbuch des Vorarbeiters',
      body: '„Man will uns samt dem Wesen im Stollen einbetonieren. Saeki ging zur Leitstelle, um es aufzuhalten — als er zurückkam, war er kein Mensch mehr.“',
    },
    log_bunker: {
      title: 'Akte 05: Leitstelle Fluchtprotokoll',
      body: '„Entnahme des Geheimbandes löst Abriegelung aus. Nutze den roten Umgehungsschalter oder den linken Wartungsschacht. Rechts stoppt das Dampfventil den Verfolger.“',
    },
    log_escape_cam: {
      title: 'Akte 05B: Notstromraum CCTV-Protokoll',
      body: '„Beim Entfernen des Bandes heulen alle Sirenen. Während der Notlift kommt, holt Saeki auf, doch Dampfventil und Schacht ermöglichen die Flucht.“',
    },
    final_tape: {
      title: 'Akte 06: Geheimes Vertuschungsband (Wahrheit)',
      body: '„Alter Bahnhof versiegelt. Keine Überlebenden (offiziell). Saeki und Infizierte hinter Leitstelle isoliert... Am Bandende Misaki: ‚Bruder, lauf! Ruf den Notlift!‘“',
    },
  },
};

export const RU_BUNDLE: TranslationBundle = {
  ui: {
    kicker: 'ЗАБРОШЕННАЯ СТАНЦИЯ МЕТРО // ЗАПИСЬ VHS',
    gameTitle: 'ПЛЁНКА СХОДА: СТАРАЯ СТАНЦИЯ МЕТРО',
    titleTagline:
      'Отправляйтесь за пропавшей сестрой на замурованную станцию метро. С одним лишь фонариком раскройте правду, скрытую во тьме.',
    startRecTouch: 'НАЧАТЬ ЗАПИСЬ',
    startRecDesktop: 'НАЧАТЬ ЗАПИСЬ (Enter / Пробел)',
    contentWarning: 'Внимание: резкие скримеры и громкий хоррор-звук',
    controlsTouch:
      'Левый стик — шаг · Экран — обзор · Справа — свет / бег / действие',
    controlsDesktop:
      'WASD — шаг · Shift — бег · F — фонарь · E — действие · Мышь — обзор · Esc — пауза',
    fullscreenEnter: 'Во весь экран',
    fullscreenExit: 'Окно',
    fullscreenEnterAria: 'Полноэкранный режим',
    fullscreenExitAria: 'Выйти из полноэкранного режима',
    fullscreenHint:
      'Поверните экран горизонтально или добавьте сайт на главный экран.',
    soundOn: 'Звук ВКЛ',
    soundOff: 'Звук ВЫКЛ',
    soundOnAria: 'Звук включён',
    soundOffAria: 'Без звука',
    muteToggleAria: 'Переключить звук',
    pauseAria: 'Пауза',
    languageLabel: 'ЯЗЫК',
    languageAria: 'Выбрать язык',
    sensitivityLabel: 'ЧУВСТВИТЕЛЬНОСТЬ МЫШИ',
    sensitivityAria: 'Настройка чувствительности мыши',
    brightnessLabel: 'ЯРКОСТЬ ЭКРАНА',
    brightnessAria: 'Настройка яркости экрана',
    resetDefault: 'Сброс',
    introFinalLabel: 'НАЧАТЬ ПОИСКИ',
    endingFinalLabel: 'ПРОВЕРИТЬ ЗАПИСИ',
    skip: 'Пропустить',
    back: 'Назад',
    next: 'Далее',
    objectivePrefix: 'ЦЕЛЬ: ',
    lightLabel: 'СВЕТ',
    lightOn: 'ВКЛ',
    lightOff: 'ВЫКЛ',
    lightOut: 'СЕЛ',
    danger: 'ОПАСНО',
    batteryDangerAria: 'Критический заряд фонарика {pct}%',
    holdingMainFuse: 'В НАЛИЧИИ: Главный предохранитель',
    holdingMasterKey: 'В НАЛИЧИИ: Мастер-ключ поста',
    batteryZeroAlert: 'ЗАРЯД 0%: Приближается сзади ({sec} с)',
    clickToLock: 'Нажмите на экран для захвата обзора (доступны перетаскивание и стрелки)',
    stamina: 'ВЫНОСЛИВОСТЬ',
    hudHints: 'F Фонарь · Shift Бег · E Действие · Esc Пауза',
    tapePaused: 'ПАУЗА ЗАПИСИ',
    pausedTitle: 'ПАУЗА',
    collectedLogsTitle: 'СОБРАННЫЕ ЗАПИСИ ({count}/{total})',
    noLogsCollected: 'Записи ещё не найдены.',
    resumeRec: 'Продолжить запись',
    restartSector: 'Сначала сектора',
    backToTitle: 'В меню',
    backToTitleFull: 'На главный экран',
    signalLost: 'СИГНАЛ ПОТЕРЯН // ПЛЁНКА ПОВРЕЖДЕНА',
    gameOverTitle: 'ОПЕРАТОР ПОТЕРЯН',
    defaultDeathReason: 'Существо во тьме настигло вас, и запись оборвалась.',
    retryCheckpointTouch: 'Начать с последнего сектора',
    retryCheckpointDesktop: 'С последнего сектора (Enter / R)',
    nextBranchHint:
      'До ветки «{truthLabel} (от 7)» осталось {rem} · Все {total} для «{completeLabel}»',
    trueEndingHint:
      'До истинной концовки «{completeLabel} ({total}/{total})» осталось {rem}',
    statTime: 'ВРЕМЯ ЗАПИСИ',
    statLogs: 'ЗАПИСИ',
    statScares: 'СТОЛКНОВЕНИЯ',
    scaresUnit: '{count}',
    uncollectedLog: 'НЕНАЙДЕННАЯ КАССЕТА',
    sectorBadge: 'СЕКТОР 0{sector}',
    playAgain: 'Спуститься снова',
    webglTitle: 'ВИДЕОСИГНАЛ ПРЕРВАН',
    webglBody:
      'Контекст WebGL остановлен. Перезагрузите страницу для продолжения.',
    mobileStickAria: 'Стик движения',
    mobileLightAria: 'Переключить фонарь',
    mobileLight: 'Свет',
    mobileBatteryOut: 'Сел',
    mobileSprintAria: 'Переключить бег',
    mobileSprint: 'Бег',
    mobileSprintOn: 'Бег ВКЛ',
    mobileInteractAria: 'Взаимодействовать',
    mobileInteract: 'Осмотр',
  },
  sectors: {
    1: 'СЕКТОР 01 // Старая платформа и турникеты',
    2: 'СЕКТОР 02 // Брошенный вагон и дежурная',
    3: 'СЕКТОР 03 // Затопленный тоннель',
    4: 'СЕКТОР 04 // Подстанция и разведочный штрек',
    5: 'СЕКТОР 05 // Глубинный командный пункт',
  },
  objectives: {
    s1FindFuse: 'Найдите главный предохранитель в раздевалке слева',
    s1GoShutter: 'Пройдите через открывшийся проходной затвор',
    s1PullBreaker: 'Вставьте предохранитель в щитовой на юге и подайте ток',
    s2CloseOfficeDoor:
      'СРОЧНО: Нажмите кнопку ([E]) у двери и закройте дежурную!',
    s2WaitOffice: 'Переждите в дежурной, пока оно не уйдёт',
    s2GoTunnel: 'Пройдите через открытые ворота в затопленный тоннель',
    s2UnlockGate: 'Выйдите из дежурной и откройте запертые ворота впереди',
    s2FindKey: 'Пройдите через вагон или мостик к дежурной и найдите ключ',
    s3CrossTunnel: 'Пересеките затопленный тоннель к старой подстанции',
    s4PullBreaker:
      'Включите рубильник в восточной щитовой (западный штрек по желанию)',
    s4OpenDoor4: 'Откройте южную переборку соединительного штрека',
    s4GoBunker: 'Пройдите по штреку к старому командному пункту',
    s5CollectTape: 'Заберите секретную кассету в центре командного пункта',
    s5EscapeIsolation:
      'Откройте изолятор обходным рычагом или ползите в вентиляцию (пар задержит врага)',
    s5WaitElevator: 'Ожидание аварийного лифта... Берегите спину!',
    s5BoardElevator: 'Двери лифта открылись! Прыгайте внутрь!',
    s5CallElevator: 'Вызовите аварийный лифт в конце коридора и спаситесь!',
  },
  prompts: {
    battery: '[E] Взять запасную батарейку',
    log_east: '[E] Прослушать заметку с восточного поста (01B)',
    main_fuse: '[E] Взять главный предохранитель',
    log1: '[E] Прослушать дневник Саэки (01)',
    breaker_need: '[E] Включить главный рубильник (нужен предохранитель)',
    breaker_ready: '[E] Включить главный рубильник',
    log0: '[E] Прослушать голосовую запись Мисаки (00)',
    log_train: '[E] Прочитать записку машиниста (02)',
    office_door_btn: '[E] СРОЧНО ЗАКРЫТЬ ДВЕРЬ ДЕЖУРНОЙ!!',
    master_key: '[E] Взять мастер-ключ дежурной',
    log2: '[E] Прослушать радиожурнал (03)',
    door2_lock: '[E] Отпереть ворота (нужен мастер-ключ)',
    log3: '[E] Прочитать наспех написанную записку Мисаки (04)',
    door3_lock: '[E] Открыть переборку подстанции',
    log_substation: '[E] Прочитать журнал осмотра подстанции (04B)',
    log_misaki_bag: '[E] Прочитать записку из сумки Мисаки (04C)',
    substation_breaker: '[E] Включить вспомогательный рубильник',
    door4_lock: '[E] Открыть переборку разведочного штрека',
    log_excavation: '[E] Прочитать дневник бригадира (04D)',
    log_escape_cam: '[E] Прочитать отчёт камер генераторной (05B)',
    log_bunker: '[E] Прочитать инструкцию по эвакуации (05)',
    final_tape: '[E] Забрать секретную кассету (Истина)',
    steam_valve: '[E] Открыть паровой клапан (оглушить преследователя)',
    escape_switch: '[E] Дёрнуть обходной рычаг заслонки',
    elevator_call: '[E] Вызвать аварийный лифт',
    elevator_board: '[E] Прыгнуть в аварийный лифт!',
  },
  subtitles: {
    introDone:
      '«Заброшенная станция, где пропала Мисаки. Найдите предохранитель в раздевалке слева и включите свет.»',
    batteryEmptyClick: 'Батарея полностью разряжена...! Ищите запасную!',
    fusePicked:
      'Найден «Главный предохранитель». Включите рубильник в щитовой.',
    breakerNeedFuse: 'Предохранитель вынут. Осмотрите раздевалку на севере.',
    breakerRestored:
      'Питание подано... Затвор прохода открылся. За спиной послышался шорох.',
    keyPickedAmbush:
      'Мастер-ключ взят — Саэки мчится от входа!! Немедленно закройте дверь кнопкой ([E])!!',
    officeDoorClosed:
      'Успели...! Оно замерло прямо за закрытой стальной дверью!!',
    door2NeedKey: 'Заперто. Нужен мастер-ключ из дежурной.',
    door2Opened: 'Переборка в затопленный тоннель открылась. Смотрите под ноги.',
    door3Opened:
      'Старая подстанция. Осмотрите западный штрек и восточную щитовую.',
    substationBreakerPulled:
      'Питание восстановлено! Южная переборка штрека теперь открывается.',
    door4NeedBreaker:
      'Питание отключено. Включите рубильник в восточной щитовой.',
    door4Opened:
      'Переборка открылась. В конце прохода находится старый командный пункт.',
    batteryPickedCritical:
      'Батарейка вставлена в последний миг! Присутствие во тьме отступает...',
    batteryPickedNormal: 'Запасная батарейка установлена (заряд пополнен).',
    finalTapePicked:
      'Тревога блокировки! У входа появился Саэки — южный затвор открыт! Бегите к лифту!',
    steamUsed: 'Вырвался горячий пар! Бегите дальше, пока существо корчится!',
    escapeSwitchPulled: 'Аварийная заслонка открыта! Вызывайте лифт впереди!',
    elevatorCalled: 'Лифт вызван! Прибудет через 1,8 сек — берегите спину!',
    elevatorBoarded: 'Вы прыгнули в аварийный лифт!',
    storyTrain:
      'Следы Мисаки ведут внутрь брошенного вагона... На сиденье что-то лежит.',
    storyTunnel:
      'Ледяная мутная вода по щиколотку... Издалека доносится хриплый зов.',
    storySubstation:
      'Вы у старой подстанции. Проверьте западный штрек и восточную щитовую.',
    storyExcavation:
      'В сыром штреке спереди приближается скрежет железа...',
    storyBunker:
      'Глубинный командный пункт. Заберите инструкцию и секретную кассету в центре.',
    scareWindowPeek: 'Кто-то прижался прямо к стеклу вагона...!',
    scareDoorBang:
      'В дверь яростно колотят!! Ещё бы секунда — и всё было бы кончено...',
    scareStalkGlass:
      'Оно обходит снаружи за смотровым стеклом... Затаите дыхание!',
    scareWalkingAway:
      '...Тень отошла от стекла и направилась к затопленному тоннелю.',
    scareOfficeOpen:
      'Шаги стихли во тьме... Дверь дежурной открылась. Идите дальше.',
    scareGalleryPeek: 'В глубине за трубами тоже поджидает силуэт Саэки!',
    scareTunnelBreath:
      '...Прямо за вашей спиной над ледяной водой слышно тяжёлое дыхание.',
    scareBoreholePeek: 'У входа в разведочный штрек стоит Саэки!!',
    scarePassageLight:
      'В глубине штрека Саэки корчится, будто ненавидя луч фонаря...!',
    scarePassageDark:
      'Скрываясь во тьме, Саэки подкрался прямо перед вами!!',
    elevatorArrived: 'Аварийный лифт прибыл! Скорее внутрь!',
    elevatorDoorClosing:
      'Двери закрываются — сзади по коридору на полной скорости несётся Саэки!!',
    elevatorDoorSlammed:
      'Стальные створки захлопнулись в последний миг...! Снаружи бьют по двери.',
    elevatorAscending: 'Аварийный лифт начал подъём на поверхность...',
    lowBattery20:
      'Мало заряда (ниже 20%). Выключайте свет, когда безопасно, и ищите батарейки!',
    criticalBattery10:
      'Критически низкий заряд (ниже 10%)! На 0% оно нападёт из темноты...!',
    batteryZero:
      'Заряд 0% — В кромешной тьме сзади стремительно приближаются тяжёлые шаги!!',
  },
  deaths: {
    officeAmbush:
      'Вы не успели закрыть дверь дежурной и были схвачены Саэки.',
    chaseCaught: 'Во время побега из глубин вас настигла тварь (Саэки).',
    darkTouch: 'Вы задели появившегося во тьме Саэки и погибли на месте.',
    batteryOut: 'Заряд фонаря упал до 0%, и Саэки атаковал из полной тьмы.',
  },
  introCards: [
    {
      kicker: 'ДЕЛО // 2024.11.14 · 01 / 03',
      title: 'Голосовое сообщение перед пропажей',
      body: 'Сестра Мисаки спустилась под землю поздней ночью, чтобы раскрыть тайну станции метро, замурованной в 1994 году. Осталась лишь обрывочная запись: «Если не вернусь — ищи заброшенную станцию».',
      motif: 'voicemail',
      accent: 'amber',
    },
    {
      kicker: 'СЕКРЕТНЫЙ АРХИВ // 1994.11.14 · 02 / 03',
      title: 'Замурованная в бетон станция',
      body: 'Официально станцию закрыли из-за проседания грунта, но родные утверждали, что мастера пути Саэки и рабочих замуровали заживо. Из-за ржавых ворот до сих пор тянет сырым холодом.',
      motif: 'gate',
      accent: 'red',
    },
    {
      kicker: 'КАМЕРА ГОТОВА // ПАМЯТКА · 03 / 03',
      title: 'Нить жизни во тьме',
      body: 'Фонарик быстро садится и не заряжается сам. Гасите его при безопасности, собирайте батарейки и записи Мисаки и выберитесь наверх до наступления полной темноты.',
      motif: 'flashlight',
      accent: 'amber',
    },
  ],
  endingArchives: {
    normal: {
      code: 'КОНЦОВКА A',
      label: 'Обычный побег',
      title: 'Спасение и забетонированная тишина',
      summary:
        'Вы вырвались на поверхность, но собранных плёнок не хватило для доказательства сокрытия 1994 года. Шахту вновь залили бетоном, а Мисаки осталась «пропавшей без вести».',
      accentClass: 'text-zinc-300',
      borderClass: 'border-zinc-500/40',
      cards: [
        {
          kicker: 'КОНЦОВКА A // ОБЫЧНЫЙ ПОБЕГ · 01 / 03',
          title: 'Дверь в подземелье закрыта',
          body: 'Тяжёлые двери лифта захлопнулись, и глухие удары по металлу стихли внизу. С собой у вас осталась лишь пара записей и секретная кассета.',
          motif: 'surface_seal',
          accent: 'zinc',
        },
        {
          kicker: 'КОНЦОВКА A // МАЛО УЛИК · 02 / 03',
          title: 'Замятое расследование',
          body: 'Запись отклонили из-за нехватки вещественных доказательств. На следующий день вход вновь замуровали толстой стеной бетона.',
          motif: 'gate',
          accent: 'red',
        },
        {
          kicker: 'КОНЦОВКА A // ТАЙНА ОСТАЛАСЬ · 03 / 03',
          title: 'Силуэт в конце плёнки',
          body: 'При перемотке в щели закрывающегося лифта видны глаза Саэки и слышен голос Мисаки. Слишком много улик осталось под землёй.',
          motif: 'shadow_cam',
          accent: 'red',
        },
      ],
    },
    truth: {
      code: 'КОНЦОВКА B',
      label: 'Правда раскрыта',
      title: 'Разоблачение трагедии 1994 года',
      summary:
        'Дневники, журналы подстанции и заметки Мисаки полностью подтвердили секретную кассету. Началось официальное расследование, но пока найдены не все улики, тревожная тень не исчезает.',
      accentClass: 'text-amber-300',
      borderClass: 'border-amber-400/45',
      cards: [
        {
          kicker: 'КОНЦОВКА B // ПРАВДА РАСКРЫТА · 01 / 03',
          title: 'Свидетельства в грязи',
          body: 'К моменту выхода наверх собранные документы подтвердили принудительную блокировку 1994 года. К утру материалы передали полиции и прессе.',
          motif: 'truth_file',
          accent: 'amber',
        },
        {
          kicker: 'КОНЦОВКА B // ПЕРЕСМОТР ДЕЛА · 02 / 03',
          title: 'Крушение 30-летней лжи',
          body: 'Журнал подстанции и записки бригадира заставили власти открыть запретную зону для поисков.',
          motif: 'truth_file',
          accent: 'emerald',
        },
        {
          kicker: 'КОНЦОВКА B // ПРОБЕЛ · 03 / 03',
          title: 'Недостающие фрагменты',
          body: 'Ночью по краю монитора скользнула высокая тень в спецовке, и экран тихо утонул в помехах.',
          motif: 'shadow_cam',
          accent: 'amber',
        },
      ],
    },
    complete: {
      code: 'КОНЦОВКА C',
      label: 'Полное спасение',
      title: 'Собраны все 12 записей: дело закрыто',
      summary:
        'Все двенадцать улик полностью доказали правду о 1994 году. Спасатели вышли на аварийный маячок Мисаки и спасли её, после чего глубинный штрек запечатали навсегда.',
      accentClass: 'text-emerald-300',
      borderClass: 'border-emerald-400/50',
      cards: [
        {
          kicker: 'КОНЦОВКА C // ПОЛНОЕ СПАСЕНИЕ · 01 / 03',
          title: 'Неоспоримая истина',
          body: 'Все 12 записей от турникетов до командного пункта вынесены наверх. Дневник Саэки, след Мисаки и секретная плёнка сложились в единую картину.',
          motif: 'truth_file',
          accent: 'emerald',
        },
        {
          kicker: 'КОНЦОВКА C // СПАСЕНИЕ И ИЗОЛЯЦИЯ · 02 / 03',
          title: 'Вскрытый изолятор глубины',
          body: 'По точным схемам спасатели проникли за командный пункт и вывели живую Мисаки. Проход к подземной полости навечно забетонирован.',
          motif: 'beacon_dawn',
          accent: 'emerald',
        },
        {
          kicker: 'КОНЦОВКА C // ИСТИННАЯ КОНЦОВКА · 03 / 03',
          title: 'Стоп-кадр в утреннем свете',
          body: 'Последний кадр VHS запечатлел чистый рассвет. «Братик, спасибо, что пришёл за мной» — и под голос Мисаки длинная запись завершилась.',
          motif: 'beacon_dawn',
          accent: 'emerald',
        },
      ],
    },
  },
  truthLogs: {
    log0: {
      title: 'Запись 00: Голосовая заметка Мисаки (накануне)',
      body: '«Брат, если я не вернусь, ищи старую станцию метро. Семья Саэки рассказала, что в 1994 году их всех замуровали вместе со станцией. Спускаюсь за турникеты.»',
    },
    log1: {
      title: 'Запись 01: Дневник мастера Саэки (1994.11.03)',
      body: '«После того как штрек вышел к подземной пустоте, во тьме платформы стал стоять неестественно высокий человек... Стоп, на его бирке моё имя. На свет он заходит за спину.»',
    },
    log_east: {
      title: 'Запись 01B: Заметка с восточного поста',
      body: '«На стене за рельсами висит график принудительного замуровывания от 14.11.1994. Начальство и не собиралось нас спасать... Кто-то смотрит через пути.»',
    },
    log_train: {
      title: 'Запись 02: Записка из брошенного вагона',
      body: '«В момент блэкаута за дверью послышались скрежет когтей и щелчок затвора, как у камеры Мисаки. Люди побежали в дежурную, но никто не вернулся.»',
    },
    log2: {
      title: 'Запись 03: Экстренный радиожурнал дежурной',
      body: '«Затопляемый ход перекрыт. Думал, в светлой дежурной безопасно... Нет. За стеклом Саэки вывернул шею на 180 градусов и смотрит на меня. Лопнула лампа.»',
    },
    log3: {
      title: 'Запись 04: Записка Мисаки в затопленном тоннеле',
      body: '«Вода по щиколотку. Из темноты зовут меня нечеловеческим голосом. Заряд на исходе. Пожалуйста, вынесите эту запись наверх.»',
    },
    log_substation: {
      title: 'Запись 04B: Журнал осмотра подстанции (1994.11.09)',
      body: '«После гула в западном штреке выбивает автоматы. Без включения резервного рубильника на востоке переборка не откроется... В глубине штрека кто-то сидел на корточках.»',
    },
    log_misaki_bag: {
      title: 'Запись 04C: Записка в сумке для камеры Мисаки',
      body: '«Заряд почти на нуле, оставила запасную батарейку здесь. В тупике лежат ржавые инструменты 1994 года... Сзади влажное дыхание. Я добегу до командного пункта.»',
    },
    log_excavation: {
      title: 'Запись 04D: Записи бригадира проходчиков',
      body: '«Начальство хочет залить нас бетоном вместе с тем, что мы встретили в штреке. Саэки пошёл остановить их — а вернулся уже не человеком.»',
    },
    log_bunker: {
      title: 'Запись 05: Инструкция экстренной эвакуации',
      body: '«Изъятие секретной кассеты опустит заслонку. Дёрните красный рычаг или обойдите вентиляцией слева. Паровой клапан справа задержит погоню.»',
    },
    log_escape_cam: {
      title: 'Запись 05B: Журнал камер резервной генераторной',
      body: '«При извлечении кассеты воют сирены. Пока едет лифт, Саэки догоняет, но пар и вентиляционный обход дают шанс вырваться наружу.»',
    },
    final_tape: {
      title: 'Запись 06: Секретная плёнка о сокрытии (Истина)',
      body: '«Старая станция запечатана. Выживших нет (официально). Поглощённый аномалией Саэки и персонал изолированы за командным пунктом... В конце голос Мисаки: „Брат, беги! Вызывай лифт!“»',
    },
  },
};
