import type { TranslationBundle } from '../types';

export const SL_BUNDLE: TranslationBundle = {
  ui: {
    kicker: 'ZAPUŠČENA POSTAJA PODZEMNE // POSNETEK VHS',
    gameTitle: 'IZTIRJENI POSNETEK: STARA POSTAJA',
    titleTagline:
      'Sledi pogrešani sestri v zapečateno podzemno postajo. Le s svetilko v roki prinesi resnico iz teme.',
    startRecTouch: 'ZAČNI SNEMANJE',
    startRecDesktop: 'ZAČNI SNEMANJE (Enter / Preslednica)',
    contentWarning: 'Opozorilo: močni nenadni šoki in glasen zvok',
    controlsTouch:
      'Leva palica Premik · Drsenje Pogled · Desni gumbi Luč / Tek / Pregled',
    controlsDesktop:
      'WASD Premik · Shift Tek · F Svetilka · E Pregled · Miška Pogled · Esc Premor',
    fullscreenEnter: 'Cel zaslon',
    fullscreenExit: 'Okno',
    fullscreenEnterAria: 'Vklopi cel zaslon',
    fullscreenExitAria: 'Izhod iz celega zaslona',
    fullscreenHint:
      'Obrni zaslon ležeče ali dodaj stran na začetni zaslon brskalnika.',
    soundOn: 'Zvok VKL',
    soundOff: 'Zvok IZK',
    soundOnAria: 'Zvok vklopljen',
    soundOffAria: 'Utišaj',
    muteToggleAria: 'Preklopi zvok',
    pauseAria: 'Premor',
    languageLabel: 'JEZIK',
    languageAria: 'Izberi jezik',
    sensitivityLabel: 'OBČUTLJIVOST MIŠKE',
    sensitivityAria: 'Nastavi občutljivost miške',
    brightnessLabel: 'SVETLOST ZASLONA',
    brightnessAria: 'Nastavi svetlost zaslona',
    resetDefault: 'Privzeto',
    introFinalLabel: 'VSTOP V POSTAJO',
    endingFinalLabel: 'PREGLEJ ZAPISE',
    skip: 'Preskoči',
    back: 'Nazaj',
    next: 'Naprej',
    objectivePrefix: 'CILJ: ',
    lightLabel: 'LUČ',
    lightOn: 'VKL',
    lightOff: 'IZK',
    lightOut: 'PRAZNA',
    danger: 'NEVARNO',
    batteryDangerAria: 'Kritično stanje baterije {pct}%',
    holdingMainFuse: 'V ROKI: Glavna varovalka',
    holdingMasterKey: 'V ROKI: Glavni ključ pisarne',
    batteryZeroAlert: 'BATERIJA 0%: Približuje se od zadaj ({sec} s)',
    clickToLock: 'Klikni za zaklep pogleda (možno tudi vlečenje ali puščice)',
    stamina: 'VZDRŽLJIVOST',
    hudHints: 'F Svetilka · Shift Tek · E Pregled · Esc Premor',
    tapePaused: 'TRAK ZAUSTAVLJEN',
    pausedTitle: 'PREMOR',
    collectedLogsTitle: 'ZBRANI ZAPISI ({count}/{total})',
    noLogsCollected: 'Še nobenega posnetka ni najdenega.',
    resumeRec: 'Nadaljuj snemanje',
    restartSector: 'Začni sektor znova',
    backToTitle: 'Naslov',
    backToTitleFull: 'Na začetni zaslon',
    signalLost: 'SIGNAL IZGUBLJEN // TRAK POŠKODOVAN',
    gameOverTitle: 'SNEMALEC IZGUBLJEN',
    defaultDeathReason: 'Pošast v temi te je ujela in posnetek se je prekinil.',
    retryCheckpointTouch: 'Ponovno od zadnjega sektorja',
    retryCheckpointDesktop: 'Od zadnjega sektorja (Enter / R)',
    nextBranchHint:
      'Še {rem} zapis(ov) do veje »{truthLabel} (7+)« · Vseh {total} za »{completeLabel}«',
    trueEndingHint:
      'Še {rem} zapis(ov) do pravega konca »{completeLabel} ({total}/{total})«',
    statTime: 'ČAS SNEMANJA',
    statLogs: 'ZAPISI',
    statScares: 'SREČANJA',
    scaresUnit: '{count}x',
    uncollectedLog: 'NENAJDEN TRAK',
    sectorBadge: 'SEKTOR 0{sector}',
    playAgain: 'Ponovno v podzemlje',
    webglTitle: 'VIDEO SIGNAL PREKINJEN',
    webglBody:
      'Kontekst WebGL se je ustavil. Osveži stran za nadaljevanje snemanja.',
    mobileStickAria: 'Krmilna palica',
    mobileLightAria: 'Preklopi svetilko',
    mobileLight: 'Luč',
    mobileBatteryOut: 'Prazna',
    mobileSprintAria: 'Preklopi tek',
    mobileSprint: 'Tek',
    mobileSprintOn: 'Tek VKL',
    mobileInteractAria: 'Interakcija',
    mobileInteract: 'Pregled',
  },
  sectors: {
    1: 'SEKTOR 01 // Stari peron in zapornice',
    2: 'SEKTOR 02 // Zapuščen vlak in pisarna',
    3: 'SEKTOR 03 // Poplavljeni predor',
    4: 'SEKTOR 04 // Transformatorska postaja in rov',
    5: 'SEKTOR 05 // Najgloblja raven · Stara komanda',
  },
  objectives: {
    s1FindFuse: 'Poišči glavno varovalko v garderobi na levi',
    s1GoShutter: 'Pojdi naprej skozi odprto prehodno loputo',
    s1PullBreaker: 'Vstavi varovalko v južni razdelilnici in vklopi tok',
    s2CloseOfficeDoor:
      'NUJNO: Pritisni gumb ([E]) ob vratih in takoj zapri pisarno!',
    s2WaitOffice: 'Počakaj v pisarni, dokler ne odide',
    s2GoTunnel: 'Pojdi skozi odklenjena vrata v poplavljeni predor',
    s2UnlockGate: 'Zapusti pisarno in odkleni zapečatena vrata naprej',
    s2FindKey: 'Prečkaji vlak ali vzdrževalni prehod ter poišči ključ pisarne',
    s3CrossTunnel: 'Prečkaj poplavljeni predor proti stari transformatorski postaji',
    s4PullBreaker:
      'Vklopi odklopnik v vzhodni kontrolni sobi (zahodni rov po želji)',
    s4OpenDoor4: 'Odpri južno pregrado povezovalnega rova',
    s4GoBunker: 'Pojdi skozi rov do stare komandne sobe',
    s5CollectTape: 'Vzemi zaupni trak na sredini komandne sobe',
    s5EscapeIsolation:
      'Premakni obvodni vzvod ali uporabi jašek levo (para upočasni zasledovalca)',
    s5WaitElevator: 'Čakanje na zasilno dvigalo... Pazi na hrbet!',
    s5BoardElevator: 'Vrata dvigala so odprta! Skoči noter!',
    s5CallElevator: 'Pokliči zasilno dvigalo na koncu in pobegni na površje!',
  },
  prompts: {
    battery: '[E] Poberi rezervno baterijo',
    log_east: '[E] Predvajaj zapis vzhodne signalnice (01B)',
    main_fuse: '[E] Vzemi glavno varovalko',
    log1: '[E] Predvajaj Saekijev dnevnik (01)',
    breaker_need: '[E] Vklopi glavno stikalo (potrebna varovalka)',
    breaker_ready: '[E] Vklopi glavno stikalo',
    log0: '[E] Predvajaj Misakijino glasovno sporočilo (00)',
    log_train: '[E] Preberi zapisek sprevodnika (02)',
    office_door_btn: '[E] NUJNO ZAPRI VRATA PISARNE!!',
    master_key: '[E] Vzemi glavni ključ pisarne',
    log2: '[E] Predvajaj nujni radijski zapis (03)',
    door2_lock: '[E] Odkleni vrata (potreben glavni ključ)',
    log3: '[E] Preberi Misakijin na hitro napisan listek (04)',
    door3_lock: '[E] Odpri pregrado transformatorske postaje',
    log_substation: '[E] Preberi dnevnik pregleda postaje (04B)',
    log_misaki_bag: '[E] Preberi listek iz Misakijine torbe (04C)',
    substation_breaker: '[E] Vklopi pomožni odklopnik',
    door4_lock: '[E] Odpri pregrado raziskovalnega rova',
    log_excavation: '[E] Preberi zapis vodje izkopavanj (04D)',
    log_escape_cam: '[E] Preberi zapis kamer generatorja (05B)',
    log_bunker: '[E] Preberi navodila za pobeg iz komande (05)',
    final_tape: '[E] Poberi zaupni trak (Resnica)',
    steam_valve: '[E] Odpri parni ventil (omami zasledovalca)',
    escape_switch: '[E] Povleci obvodni vzvod zapornice',
    elevator_call: '[E] Pokliči zasilno dvigalo',
    elevator_board: '[E] Skoči v zasilno dvigalo!',
  },
  subtitles: {
    introDone:
      '»Stara postaja, kjer je izginila Misaki. Poišči varovalko v levi garderobi in vklopi elektriko.«',
    batteryEmptyClick: 'Baterija je popolnoma prazna...! Poišči rezervno!',
    fusePicked: 'Dobil si »Glavno varovalko«. Vklopi stikalo v razdelilnici.',
    breakerNeedFuse: 'Varovalka manjka. Preišči severno garderobo.',
    breakerRestored:
      'Glavni tok obnovljen... Prehod se je odprl. Za tabo se je nekaj premaknilo.',
    keyPickedAmbush:
      'Glavni ključ najden — Saeki drvi od vhoda!! Hitro zapri vrata z gumbom ([E])!!',
    officeDoorClosed:
      'Pravočasno...! Tik pred zaprtimi jeklenimi vrati stoji nekaj!!',
    door2NeedKey: 'Zaklenjeno. Potrebuješ glavni ključ pisarne.',
    door2Opened: 'Pregrada v poplavljeni predor je odprta. Pazi pod noge.',
    door3Opened:
      'Stara transformatorska postaja. Preišči zahodni rov in vzhodno kontrolno sobo.',
    substationBreakerPulled:
      'Pomožni tok vklopljen! Južna pregrada rova se zdaj lahko odpre.',
    door4NeedBreaker:
      'Elektrika je izklopljena. Vklopi odklopnik v vzhodni sobi.',
    door4Opened:
      'Pregrada je odprta. Na koncu tega rova je stara komandna soba.',
    batteryPickedCritical:
      'Rezervna baterija vstavljena v zadnjem hipu! Prisotnost v temi se umakne...',
    batteryPickedNormal: 'Vstavljena rezervna baterija (napolnjeno).',
    finalTapePicked:
      'Alarm zapore! Pri vhodu je Saeki — južna loputa odprta! Uporabi paro in jašek do dvigala!',
    steamUsed: 'Vroča para je švignila ven! Teci, dokler se postava zvija!',
    escapeSwitchPulled: 'Zasilna zapornica odprta! Pokliči dvigalo naprej!',
    elevatorCalled: 'Dvigalo poklicano! Prihod čez 1,8 s — pazi na hrbet!',
    elevatorBoarded: 'Skočil si v zasilno dvigalo!',
    storyTrain:
      'Misakijine stopinje vodijo v ustavljeni vagon... Na sedežu nekaj leži.',
    storyTunnel:
      'Ledena kalna voda zaliva čevlje... Iz daljave kliče hripav glas.',
    storySubstation:
      'V transformatorski postaji. Preglej zahodni rov in vzhodno kontrolno sobo.',
    storyExcavation:
      'V vlažnem rovu se iz teme bliža praskanje vlečenega železa...',
    storyBunker:
      'Dosežena najgloblja komandna soba. Poberi navodila in skrivni trak na sredini.',
    scareWindowPeek: 'Nekdo je pritisnjen ob steklo vagona...!',
    scareDoorBang:
      'Silovito tolče po vratih!! Sekundo kasneje in bilo bi prepozno...',
    scareStalkGlass: 'Plazi se zunaj ob opazovalnem steklu... Zadrži dih!',
    scareWalkingAway:
      '...Odmaknilo se je od stekla in odšlo proti poplavljenemu predoru.',
    scareOfficeOpen:
      'Koraki so potihnili v temi... Vrata pisarne so se odklenila.',
    scareGalleryPeek: 'Tudi za vzdrževalnimi cevmi čaka Saekijeva senca!',
    scareTunnelBreath:
      '...Tik za tvojim vratom nad ledeno vodo se čuti težko dihanje.',
    scareBoreholePeek: 'Na vhodu v raziskovalni rov stoji Saeki!!',
    scarePassageLight:
      'V globini rova se Saeki zvija, kot da sovraži svetlobo svetilke...!',
    scarePassageDark:
      'Skrit v temi je Saeki prilezel tik pred tebe!!',
    elevatorArrived: 'Zasilno dvigalo je prispelo! Hitro noter!',
    elevatorDoorClosing:
      'Vrata se zapirajo — za tabo po hodniku na vso moč teče Saeki!!',
    elevatorDoorSlammed:
      'Jeklena vrata so se zaprla v zadnjem hipu...! Zunaj še naprej tolče.',
    elevatorAscending: 'Dvigalo se je začelo dvigati proti površju...',
    lowBattery20:
      'Baterija je šibka (pod 20%). Ugasni luč, ko je varno, in poišči rezervno!',
    criticalBattery10:
      'Baterija kritična (pod 10%)! Pri 0% bo napadel iz popolne teme...!',
    batteryZero:
      'Baterija 0% — V popolni temi se od zadaj hitro bližajo težki koraki!!',
  },
  deaths: {
    officeAmbush:
      'Vrat pisarne nisi uspel zapreti pravočasno in Saeki te je ujel.',
    chaseCaught: 'Med begom iz globin te je ujela pošast (Saeki).',
    darkTouch: 'V temi si se dotaknil Saekija in bil takoj napaden.',
    batteryOut:
      'Baterija je padla na 0% in Saeki je napadel iz popolne teme.',
  },
  introCards: [
    {
      kicker: 'SPIS // 2024.11.14 · 01 / 03',
      title: 'Glasovno sporočilo pred izginotjem',
      body: 'Sestra Misaki se je ponoči spustila pod zemljo, da bi odkrila resnico o postaji, zapečateni leta 1994. Ostal je le prekinjen posnetek: »Če se ne vrnem, poišči zapuščeno postajo.«',
      motif: 'voicemail',
      accent: 'amber',
    },
    {
      kicker: 'ZAPEČATEN ZAPIS // 1994.11.14 · 02 / 03',
      title: 'Postaja pod betonom',
      body: 'Uradno zaprta zaradi posedanja tal, a priče trdijo, da so nadzornika Saekija in delavce žive zabetonirali. Za zarjavelimi vrati še vedno piha hladen podzemni veter.',
      motif: 'gate',
      accent: 'red',
    },
    {
      kicker: 'KAMERA PRIPRAVLJENA // OPOMBA · 03 / 03',
      title: 'Rešilna nit v temi',
      body: 'Baterija svetilke se hitro prazni in se sama ne polni. Ugašaj jo, kadar je varno, zbiraj rezervne baterije in zapise ter se vrni na površje.',
      motif: 'flashlight',
      accent: 'amber',
    },
  ],
  endingArchives: {
    normal: {
      code: 'KONEC A',
      label: 'Navaden pobeg',
      title: 'Preživetje in zabetonirani molk',
      summary:
        'Komaj si pobegnil z dvigalom, vendar zbrani dokazi niso zadostovali za razkritje prikrivanja iz leta 1994. Jašek so znova zalili z betonom, Misaki pa je ostala pogrešana.',
      accentClass: 'text-zinc-300',
      borderClass: 'border-zinc-500/40',
      cards: [
        {
          kicker: 'KONEC A // NAVADEN POBEG · 01 / 03',
          title: 'Vrata podzemlja se zaprejo',
          body: 'Težka vrata dvigala so se zaprla in udarci po kovini so potihnili. Na površju si imel le peščico zapiskov in zaupni trak.',
          motif: 'surface_seal',
          accent: 'zinc',
        },
        {
          kicker: 'KONEC A // PREMALO DOKAZOV · 02 / 03',
          title: 'Zatajena preiskava',
          body: 'Posnetek so zavrnili zaradi pomanjkanja terenskih dokazov. Naslednji dan je nov beton spet zaprl vhod.',
          motif: 'gate',
          accent: 'red',
        },
        {
          kicker: 'KONEC A // NERAZJASNENO · 03 / 03',
          title: 'Senca na koncu traku',
          body: 'Ob vsakem previjanju se v špranji vrat pokažejo Saekijeve oči in Misakijin klic. Preveč zapisov je še ostalo spodaj.',
          motif: 'shadow_cam',
          accent: 'red',
        },
      ],
    },
    truth: {
      code: 'KONEC B',
      label: 'Resnica razkrita',
      title: 'Razkritje prikrivanja iz leta 1994',
      summary:
        'Dnevniki, zapisi postaje in Misakijine beležke so se ujemali s skrivnim trakom. Začela se je uradna preiskava, a dokler niso najdeni vsi deli, senca ne izgine.',
      accentClass: 'text-amber-300',
      borderClass: 'border-amber-400/45',
      cards: [
        {
          kicker: 'KONEC B // RESNICA RAZKRITA · 01 / 03',
          title: 'Pričevanja iz blata',
          body: 'Več prinesenih zapisov je natančno potrdilo prisilno zaprtje leta 1994. Pred zoro so dokumenti prispeli do policije in medijev.',
          motif: 'truth_file',
          accent: 'amber',
        },
        {
          kicker: 'KONEC B // PONOVNA PREISKAVA · 02 / 03',
          title: 'Zlom tridesetletne laži',
          body: 'Dnevnik odklopnikov in zapiski delovodje so sprožili uradno iskanje v prepovedanih delih postaje.',
          motif: 'truth_file',
          accent: 'emerald',
        },
        {
          kicker: 'KONEC B // MANJKAJOČI DELI · 03 / 03',
          title: 'Zadnji manjkajoči drobci',
          body: 'Ponoči je čez rob zaslona švignila visoka postava v delovni obleki, nato pa je slika utonila v šumu.',
          motif: 'shadow_cam',
          accent: 'amber',
        },
      ],
    },
    complete: {
      code: 'KONEC C',
      label: 'Popolna rešitev',
      title: 'Vseh 12 zapisov zbranih: primer zaključen',
      summary:
        'Vseh dvanajst zapisov je popolnoma dokazalo zločin iz leta 1994. Reševalci so izsledili Misakijin oddajnik, jo živo rešili in za vedno zapečatili najgloblji rov.',
      accentClass: 'text-emerald-300',
      borderClass: 'border-emerald-400/50',
      cards: [
        {
          kicker: 'KONEC C // POPOLNA REŠITEV · 01 / 03',
          title: 'Brezmadežna resnica',
          body: 'Vseh 12 zapisov je bilo varno prinesenih na površje in povezanih v neizpodbiten dokaz.',
          motif: 'truth_file',
          accent: 'emerald',
        },
        {
          kicker: 'KONEC C // REŠITEV IN PEČAT · 02 / 03',
          title: 'Odprta najgloblja vrata',
          body: 'Reševalna ekipa je po popolnih načrtih rešila živo Misaki za komandno sobo ter za vedno zalila prehod v votlino.',
          motif: 'beacon_dawn',
          accent: 'emerald',
        },
        {
          kicker: 'KONEC C // PRAVI KONEC · 03 / 03',
          title: 'Konec traku v jutranji svetlobi',
          body: 'Zadnji kader VHS je ujel čisto jutranjo svetlobo. »Hvala, da si prišel pome« — z Misakijinim glasom se je posnetek tiho zaključil.',
          motif: 'beacon_dawn',
          accent: 'emerald',
        },
      ],
    },
  },
  truthLogs: {
    log0: {
      title: 'Zapis 00: Misakijino glasovno sporočilo',
      body: '»Brat, če se ne vrnem, poišči staro podzemno postajo. Saekijeva družina pravi, da so jih leta 1994 žive zasuli skupaj s postajo. Spuščam se mimo zapornic.«',
    },
    log1: {
      title: 'Zapis 01: Dnevnik nadzornika Saekija (1994.11.03)',
      body: '»Odkar je rov prebil v podzemno votlino, v temi perona stoji nenormalno visok mož... Čakaj, na njegovi ploščici piše moje ime. Ob svetlobi se prikrade za hrbet.«',
    },
    log_east: {
      title: 'Zapis 01B: Beležka vzhodne signalnice',
      body: '»Na steni visi urnik prisilnega zaprtja z dne 14. 11. 1994. Vodstvo nas nikoli ni hotelo rešiti... Nekdo opazuje čez tire.«',
    },
    log_train: {
      title: 'Zapis 02: Listek posadke zapuščenega vlaka',
      body: '»Ob izpadu elektrike so za vrati zaškrtali mokri kremplji in zaklop fotoaparata kot Misakijin. Vsi so bežali proti pisarni, a nihče se ni vrnil.«',
    },
    log2: {
      title: 'Zapis 03: Nujni radijski dnevnik pisarne',
      body: '»Poplavljeni odsek proti komandi je zaprt. Mislil sem, da je v svetli pisarni varno... Ne. Za steklom Saeki z zlomljenim vratom strmi naravnost vame.«',
    },
    log3: {
      title: 'Zapis 04: Misakijina beležka v poplavljenem predoru',
      body: '»Kalna voda do gležnjev. Iz teme kliče nečloveški glas. Baterija umira. Prosim, odnesite ta zapis na površje.«',
    },
    log_substation: {
      title: 'Zapis 04B: Dnevnik transformatorske postaje (1994.11.09)',
      body: '»Od bobnenja v zahodnem rovu varovalke same izklapljajo. Brez pomožnega stikala na vzhodu se pregrada ne odpre... Nekdo je čepel v temi rova.«',
    },
    log_misaki_bag: {
      title: 'Zapis 04C: Listek iz Misakijine torbe',
      body: '»Zmanjkuje baterije, rezervno sem pustila tukaj. Na koncu leži zarjavelo orodje iz 1994... Za menoj se sliši vlažno dihanje. Zbežala bom do komande.«',
    },
    log_excavation: {
      title: 'Zapis 04D: Zapiski vodje izkopavanj',
      body: '»Uprava nas hoče skupaj s tistim bitjem zabetonirati. Saeki jih je šel ustavit v komando — ko se je vrnil, ni bil več človek.«',
    },
    log_bunker: {
      title: 'Заpis 05: Postopek nujnega pobega iz komande'.replace('Заpis', 'Zapis'),
      body: '»Če vzameš zaupni trak, se sproži zapora. Povleci rdeče obvodno stikalo ali pojdi po levem jašku. Desni parni ventil zaustavi zasledovalca.«',
    },
    log_escape_cam: {
      title: 'Zapis 05B: Nadzorne kamere rezervnega generatorja',
      body: '»Ob izvleku traku zatulijo sirene. Med čakanjem na dvigalo se Saeki hitro približuje, a para in obvodni jašek omogočita pobeg.«',
    },
    final_tape: {
      title: 'Zapis 06: Zaupni trak o prikrivanju (Resnica)',
      body: '»Stara postaja zapečatena. Preživelih ni (uradno). Saeki in okuženi izolirani za komando... Na koncu glas Misaki: ‚Brat, teci! Pokliči dvigalo!‘«',
    },
  },
};

export const EO_BUNDLE: TranslationBundle = {
  ui: {
    kicker: 'FORLASITA METROSTACIO // VHS-REGISTRAĴO',
    gameTitle: 'ELRELIĜINTA BENDO: MALNOVA STACIO',
    titleTagline:
      'Sekvu vian malaperintan fratinon en sigelitan metrostacion. Kun nur poŝlampo, alportu la veron el la mallumo.',
    startRecTouch: 'KOMENCI REGISTRADON',
    startRecDesktop: 'KOMENCI REGISTRADON (Enter / Spaco)',
    contentWarning: 'Averto: fortaj surprizoj kaj laŭtaj hororaj sonoj',
    controlsTouch:
      'Maldekstra stango Movi · Treni Rigardo · Dekstraj butonoj Lumo / Kuri / Esplori',
    controlsDesktop:
      'WASD Movi · Shift Kuri · F Poŝlampo · E Uzi · Muso Rigardo · Esc Paŭzo',
    fullscreenEnter: 'Plenekrane',
    fullscreenExit: 'Fenestre',
    fullscreenEnterAria: 'Plenekrana reĝimo',
    fullscreenExitAria: 'Eliri el plenekrana reĝimo',
    fullscreenHint:
      'Turnu horizontale aŭ aldonu la paĝon al via hejmekrano.',
    soundOn: 'Sono ŜALT.',
    soundOff: 'Sono MALŜ.',
    soundOnAria: 'Sono ŝaltita',
    soundOffAria: 'Silentigi',
    muteToggleAria: 'Ŝalti/malŝalti sonon',
    pauseAria: 'Paŭzo',
    languageLabel: 'LINGVO',
    languageAria: 'Elekti lingvon',
    sensitivityLabel: 'MUS-SENTEMO',
    sensitivityAria: 'Alĝustigi mus-sentemon',
    brightnessLabel: 'EKRANA HELO',
    brightnessAria: 'Alĝustigi ekranan helon',
    resetDefault: 'Norma',
    introFinalLabel: 'ENIRI LA STACION',
    endingFinalLabel: 'VIDI ARKIVON',
    skip: 'Preterpasi',
    back: 'Reen',
    next: 'Sekva',
    objectivePrefix: 'CELO: ',
    lightLabel: 'LUMO',
    lightOn: 'ŜALT',
    lightOff: 'MALŜ',
    lightOut: 'MALPL',
    danger: 'DANĜERO',
    batteryDangerAria: 'Baterio kritika {pct}%',
    holdingMainFuse: 'TENATA: Ĉefa fuzeo',
    holdingMasterKey: 'TENATA: Ĉefŝlosilo de oficejo',
    batteryZeroAlert: 'BATERIO 0%: Alproksimiĝas de malantaŭe ({sec} s)',
    clickToLock: 'Alklaku por ŝlosi rigardon (treno kaj sagoj ankaŭ funkcias)',
    stamina: 'ELTENIVO',
    hudHints: 'F Lumo · Shift Kuri · E Uzi · Esc Paŭzo',
    tapePaused: 'BENDO PAŬZITA',
    pausedTitle: 'PAŬZO',
    collectedLogsTitle: 'KOLEKTITAJ NOTOJ ({count}/{total})',
    noLogsCollected: 'Ankoraŭ neniuj registradoj trovitaj.',
    resumeRec: 'Daŭrigi registradon',
    restartSector: 'Rekomenci sektoron',
    backToTitle: 'Titolo',
    backToTitleFull: 'Al la titola ekrano',
    signalLost: 'SIGNALO PERDITA // BENDO DIFIKTITA',
    gameOverTitle: 'FILMISTO PERDITA',
    defaultDeathReason:
      'Kaptita de la estaĵo en la mallumo; la registrado ĉesis.',
    retryCheckpointTouch: 'Reprovu de la lasta sektoro',
    retryCheckpointDesktop: 'De la lasta sektoro (Enter / R)',
    nextBranchHint:
      'Ankoraŭ {rem} por «{truthLabel} (7+)» · Ĉiuj {total} por «{completeLabel}»',
    trueEndingHint:
      'Ankoraŭ {rem} por la vera fino «{completeLabel} ({total}/{total})»',
    statTime: 'DAŬRO',
    statLogs: 'NOTOJ',
    statScares: 'RENKONTOJ',
    scaresUnit: '{count}',
    uncollectedLog: 'NEKOLEKTITA BENDO',
    sectorBadge: 'SEKTORO 0{sector}',
    playAgain: 'Malsupreniri denove',
    webglTitle: 'VIDSIGNALO PERDITA',
    webglBody:
      'La kunteksto WebGL haltis. Bonvolu reŝargi la paĝon por daŭrigi.',
    mobileStickAria: 'Movstango',
    mobileLightAria: 'Ŝalti/malŝalti poŝlampon',
    mobileLight: 'Lumo',
    mobileBatteryOut: 'Malplena',
    mobileSprintAria: 'Ŝalti/malŝalti kuradon',
    mobileSprint: 'Kuri',
    mobileSprintOn: 'Kuri ŜALT',
    mobileInteractAria: 'Interagi',
    mobileInteract: 'Uzi',
  },
  sectors: {
    1: 'SEKTORO 01 // Malnova kajo kaj giĉetoj',
    2: 'SEKTORO 02 // Forlasita trajno kaj oficejo',
    3: 'SEKTORO 03 // Inundita subtera tunelo',
    4: 'SEKTORO 04 // Subsubstacio kaj testgalerio',
    5: 'SEKTORO 05 // Profundego · Malnova komandejo',
  },
  objectives: {
    s1FindFuse: 'Serĉu la ĉefan fuzeon en la maldekstra vestoŝrankejo',
    s1GoShutter: 'Iru tra la malfermita interliga ŝutro',
    s1PullBreaker: 'Enmetu la fuzeon en la suda ŝaltejo por restarigi kurenton',
    s2CloseOfficeDoor:
      'URĜE: Premu la butonon ([E]) apud la pordo por fermi la oficejon!',
    s2WaitOffice: 'Atendu en la oficejo ĝis ĝi foriros',
    s2GoTunnel: 'Trapasi la malŝlositan pordegon en la inunditan tunelon',
    s2UnlockGate: 'Eliru la oficejon kaj malŝlosu la pordegon antaŭe',
    s2FindKey:
      'Trapasu la trajnon aŭ pasejon al la oficejo kaj trovu la ŝlosilon',
    s3CrossTunnel: 'Transiru la inunditan tunelon al la malnova substacio',
    s4PullBreaker:
      'Ŝaltu la ŝaltilon en la orienta regĉambro (okcidenta galerio nedeviga)',
    s4OpenDoor4: 'Malfermu la sudan vando-pordon al la testgalerio',
    s4GoBunker: 'Iru tra la galerio al la malnova komandejo',
    s5CollectTape: 'Prenu la sekretan bendon en la centro de la komandejo',
    s5EscapeIsolation:
      'Tiru la preterpasan levilon aŭ uzu la dukton maldekstre (vaporo haltigas)',
    s5WaitElevator: 'Atendante krizan lifton... Gardu vian dorson!',
    s5BoardElevator: 'La kriza lifto malfermiĝis! Saltu enen!',
    s5CallElevator: 'Alvoku la krizan lifton ĉe la fino kaj eskapu supren!',
  },
  prompts: {
    battery: '[E] Preni rezervan baterion',
    log_east: '[E] Aŭskulti noton de orienta signalujo (01B)',
    main_fuse: '[E] Preni ĉefan fuzeon',
    log1: '[E] Aŭskulti taglibron de Saeki (01)',
    breaker_need: '[E] Ŝalti ĉefan ŝaltilon (bezonas fuzeon)',
    breaker_ready: '[E] Ŝalti ĉefan ŝaltilon',
    log0: '[E] Aŭskulti voĉnoton de Misaki (00)',
    log_train: '[E] Legi noton de trajnisto (02)',
    office_door_btn: '[E] URĜE FERMI LA OFICEJAN PORDON!!',
    master_key: '[E] Preni ĉefŝlosilon de la oficejo',
    log2: '[E] Aŭskulti krizan radiprotokolon (03)',
    door2_lock: '[E] Malŝlosi pordegon (bezonas ĉefŝlosilon)',
    log3: '[E] Legi hastitan noton de Misaki (04)',
    door3_lock: '[E] Malfermi vandon al la substacio',
    log_substation: '[E] Legi inspektoran protokolon (04B)',
    log_misaki_bag: '[E] Legi noton en sako de Misaki (04C)',
    substation_breaker: '[E] Ŝalti helpan ŝaltilon',
    door4_lock: '[E] Malfermi vandon al la testgalerio',
    log_excavation: '[E] Legi noton de la ĉeflaboristo (04D)',
    log_escape_cam: '[E] Legi protokolon de fotiloj (05B)',
    log_bunker: '[E] Legi eskapan protokolon (05)',
    final_tape: '[E] Preni sekretan bendon (Vero)',
    steam_valve: '[E] Malfermi vaporvalvon (haltigi ĉasiston)',
    escape_switch: '[E] Tiri preterpasan levilon',
    elevator_call: '[E] Alvoki krizan lifton',
    elevator_board: '[E] Salti en la krizan lifton!',
  },
  subtitles: {
    introDone:
      '«La forlasita stacio kie Misaki malaperis. Trovu fuzeon en la maldekstra ŝrankejo kaj ŝaltu la kurenton.»',
    batteryEmptyClick: 'Baterio tute malplena...! Trovu rezervan baterion!',
    fusePicked:
      'Prenis «Ĉefan Fuzeon». Ŝaltu la kurenton en la ŝaltejo.',
    breakerNeedFuse: 'La fuzeo mankas. Serĉu en la norda vestoŝrankejo.',
    breakerRestored:
      'Ĉefa kurento restarigita... La ŝutro malfermiĝis. Io moviĝis malantaŭ vi.',
    keyPickedAmbush:
      'Ĉefŝlosilo prenita — Saeki kuras de la enirejo!! Rapide fermu la pordon per ([E])!!',
    officeDoorClosed:
      'Ĝustatempe...! Io staras tuj ekster la fermita pordo!!',
    door2NeedKey: 'Ŝlosita. Necesas la ĉefŝlosilo de la oficejo.',
    door2Opened: 'Vando al inundita tunelo malfermita. Atentu la akvon.',
    door3Opened:
      'Malnova substacio atingita. Kontrolu okcidentan galerion kaj orientan regĉambron.',
    substationBreakerPulled:
      'Helpa ŝaltilo ŝaltita! La suda vando nun povas malfermiĝi.',
    door4NeedBreaker:
      'Kurento mankas. Ŝaltu la ŝaltilon en la orienta regĉambro.',
    door4Opened:
      'Vando malfermita. Ĉe la fino de tiu pasejo estas la malnova komandejo.',
    batteryPickedCritical:
      'Rezerva baterio enmetita lastmomente! La ĉeesto en la mallumo retiriĝas...',
    batteryPickedNormal: 'Rezerva baterio enmetita (ŝargo restarigita).',
    finalTapePicked:
      'Blokada alarmo! Saeki aperis ĉe la enirejo — suda ŝutro malfermita! Uzu vaporon kaj dukton al la lifto!',
    steamUsed: 'Alteprema vaporo ŝprucis! Kuru dum ĝi hezitas!',
    escapeSwitchPulled: 'Kriza ŝutro malfermita! Alvoku la lifton antaŭe!',
    elevatorCalled: 'Lifto alvokita! Alveno post 1,8 s — gardu vian dorson!',
    elevatorBoarded: 'Saltis en la krizan lifton!',
    storyTrain:
      'Spuroj de Misaki kondukas en la haltintan vagonon... Io kuŝas sur sidloko.',
    storyTunnel:
      'Malvarma malklara akvo malsekigas botojn... Raŭka voĉo vokas de malproksime.',
    storySubstation:
      'Ĉe la malnova substacio. Esploru okcidentan galerion kaj orientan ĉambron.',
    storyExcavation:
      'Eniris malsekan galerion... Skrapado de trenata fero proksimiĝas el antaŭe.',
    storyBunker:
      'Profundega komandejo atingita. Prenu la protokolon kaj sekretan bendon meze.',
    scareWindowPeek: 'Iu premas sin kontraŭ la fenestra vitro de la trajno...!',
    scareDoorBang:
      'Ĝi fortege batas kontraŭ la pordo!! Sekundon poste estus tro malfrue...',
    scareStalkGlass: 'Ĝi ŝteliras ekster la observa vitro... Retenu spiron!',
    scareWalkingAway:
      '...Ĝi foriris de la vitro direkte al la inundita tunelo.',
    scareOfficeOpen:
      'Paŝoj silentiĝis en la mallumo... La oficeja pordo malŝlosiĝis.',
    scareGalleryPeek: 'Ankaŭ malantaŭ la tuboj kaŝiĝas la ombro de Saeki!',
    scareTunnelBreath:
      '...Tuj malantaŭ via kolo super glacia akvo aŭdiĝas peza spirado.',
    scareBoreholePeek: 'Ĉe la enirejo de la testgalerio staras Saeki!!',
    scarePassageLight:
      'En la galerio Saeki tordiĝas kvazaŭ malamante vian lamplumon...!',
    scarePassageDark:
      'Kaŝite en la mallumo, Saeki rampis tuj antaŭ vin!!',
    elevatorArrived: 'La kriza lifto alvenis! Rapide enen!',
    elevatorDoorClosing:
      'La pordoj fermiĝas — malantaŭe Saeki kuras plensprinte al vi!!',
    elevatorDoorSlammed:
      'La ŝtalaj pordoj fermiĝis lastmomente...! Ekstere ĝi ankoraŭ batas.',
    elevatorAscending: 'La kriza lifto ekiris supren al la surfaco...',
    lowBattery20:
      'Baterio malalta (sub 20%). Malŝaltu la lumon kiam sekure kaj serĉu bateriojn!',
    criticalBattery10:
      'Baterio kritika (sub 10%)! Ĉe 0% ĝi atakos el absoluta mallumo...!',
    batteryZero:
      'Baterio 0% — En kompleta mallumo pezaj paŝoj rapide proksimiĝas de malantaŭe!!',
  },
  deaths: {
    officeAmbush:
      'Ne sukcesis fermi la oficejan pordon ĝustatempe kaj estis kaptita de Saeki.',
    chaseCaught: 'Kaptita de la mutaciinta figuro (Saeki) dum la eskapo.',
    darkTouch: 'Tuŝis Saekion en la mallumo kaj estis tuj atakita.',
    batteryOut:
      'Baterio atingis 0%; Saeki atakis el la absoluta mallumo.',
  },
  introCards: [
    {
      kicker: 'DOSIERO // 2024.11.14 · 01 / 03',
      title: 'Voĉnoto antaŭ malapero',
      body: 'Via fratino Misaki malsupreniris nokte por malkovri la veron pri metrostacio sigelita en 1994. Restis nur rompita registro: «Se mi ne revenos, serĉu la forlasitan stacion.»',
      motif: 'voicemail',
      accent: 'amber',
    },
    {
      kicker: 'SIGELITA REKORDO // 1994.11.14 · 02 / 03',
      title: 'Stacio enterigita sub betono',
      body: 'Oficiale fermita pro grundmalleviĝo, atestantoj diris ke ĉefo Saeki kaj laboristoj estis vive enmurigitaj. Malvarma humida vento ankoraŭ blovas de post la rusta pordego.',
      motif: 'gate',
      accent: 'red',
    },
    {
      kicker: 'KAMERO PRETA // NOTO · 03 / 03',
      title: 'Vivfadeno en mallumo',
      body: 'La poŝlampo rapide malŝarĝiĝas kaj ne reŝargas sin mem. Malŝaltu ĝin en sekuraj lokoj, kolektu bateriojn kaj notojn, kaj eskapu al la surfaco.',
      motif: 'flashlight',
      accent: 'amber',
    },
  ],
  endingArchives: {
    normal: {
      code: 'FINO A',
      label: 'Norma Eskapo',
      title: 'Postvivo kaj cementita silento',
      summary:
        'Vi apenaŭ eskapis per la lifto, sed la malmultaj bendoj ne pruvis la kaŝadon de 1994. La ŝakto denove estis betonita kaj Misaki restis malaperinta.',
      accentClass: 'text-zinc-300',
      borderClass: 'border-zinc-500/40',
      cards: [
        {
          kicker: 'FINO A // NORMA ESKAPO · 01 / 03',
          title: 'Subtera pordo fermita',
          body: 'La pezaj liftpordoj fermiĝis kaj la batado silentis malsupre. Restis nur kelkaj notoj kaj la sekreta bendo.',
          motif: 'surface_seal',
          accent: 'zinc',
        },
        {
          kicker: 'FINO A // NESUFIĈAJ PRUVOJ · 02 / 03',
          title: 'Subpremita raporto',
          body: 'La bendo estis rifuzita pro manko de pruvoj. Sekvatage nova betono denove sigelis la enirejon.',
          motif: 'gate',
          accent: 'red',
        },
        {
          kicker: 'FINO A // NESOLVITA · 03 / 03',
          title: 'Postbildo ĉe bendofino',
          body: 'Ĉiu retrovolvo montras okulojn de Saeki kaj la voĉon de Misaki. Tro da rekordoj restas subtere.',
          motif: 'shadow_cam',
          accent: 'red',
        },
      ],
    },
    truth: {
      code: 'FINO B',
      label: 'Vero Malkaŝita',
      title: 'La kaŝado de 1994 malkovrita',
      summary:
        'Taglibroj, substaciaj protokoloj kaj notoj de Misaki kongruis kun la sekreta bendo. Oficiala enketo komenciĝis, sed ombro restas ĝis ĉiu peco estos trovita.',
      accentClass: 'text-amber-300',
      borderClass: 'border-amber-400/45',
      cards: [
        {
          kicker: 'FINO B // VERO MALKAŜITA · 01 / 03',
          title: 'Atestoj el koto',
          body: 'Pluraj notoj konfirmis la devigan sigeladon de 1994. Antaŭ tagiĝo la dokumentoj atingis policon kaj gazetaron.',
          motif: 'truth_file',
          accent: 'amber',
        },
        {
          kicker: 'FINO B // REENKETO · 02 / 03',
          title: 'Tridekjara mensogo disfalas',
          body: 'Ŝaltilaj rekordoj kaj notoj de la ĉeflaboristo malfermis la malpermesitan zonon por oficiala serĉo.',
          motif: 'truth_file',
          accent: 'emerald',
        },
        {
          kicker: 'FINO B // MANKANTAJ FRAGMENTOJ · 03 / 03',
          title: 'Restintaj en profundeco',
          body: 'Nokte alta silueto en laborvesto transiris la ekranrandon antaŭ ol neĝo kovris la monitoron.',
          motif: 'shadow_cam',
          accent: 'amber',
        },
      ],
    },
    complete: {
      code: 'FINO C',
      label: 'Plena Savo',
      title: 'Ĉiuj 12 rekordoj trovitaj: kazo fermita',
      summary:
        'Ĉiuj dek du dokumentoj plene pruvis la eventon de 1994. Savteamoj trovis la krizsignalon de Misaki, savis ŝin viva kaj por ĉiam sigelis la profundan galerion.',
      accentClass: 'text-emerald-300',
      borderClass: 'border-emerald-400/50',
      cards: [
        {
          kicker: 'FINO C // PLENA SAVO · 01 / 03',
          title: 'Senmakula vero',
          body: 'Ĉiuj 12 rekordoj estis savitaj kaj ligitaj en nerefuteblan pruvon.',
          motif: 'truth_file',
          accent: 'emerald',
        },
        {
          kicker: 'FINO C // SAVO KAJ SIGELO · 02 / 03',
          title: 'Plej profunda izolĉambro malfermita',
          body: 'Per kompletaj planoj savistoj atingis Misakin preter la komandejo kaj sigelis la pasejon al la kavo.',
          motif: 'beacon_dawn',
          accent: 'emerald',
        },
        {
          kicker: 'FINO C // VERA FINO · 03 / 03',
          title: 'Bendohalto en matena lumo',
          body: 'La fina bildo kaptis puran matenan sunon. «Dankon ke vi venis por mi» — kun la voĉo de Misaki la registrado trankvile finiĝis.',
          motif: 'beacon_dawn',
          accent: 'emerald',
        },
      ],
    },
  },
  truthLogs: {
    log0: {
      title: 'Rekordo 00: Voĉnoto de Misaki',
      body: '«Frato, se mi ne revenos, serĉu la malnovan stacion. La familio de Saeki diris ke oni enterigis ilin vive en 1994. Mi malsupreniras preter la giĉetoj.»',
    },
    log1: {
      title: 'Rekordo 01: Taglibro de ĉefo Saeki (1994.11.03)',
      body: '«De kiam la galerio atingis subteran kavon, nenature alta viro staras en la mallumo... Atendu—sur lia nomŝildo estas mia nomo. Ĉe lumo li iras malantaŭen.»',
    },
    log_east: {
      title: 'Rekordo 01B: Noto de orienta signalujo',
      body: '«Sur la muro pendas horaro de deviga sigelo je 1994.11.14. La estroj neniam celis savi nin... Iu rigardas trans la reloj.»',
    },
    log_train: {
      title: 'Rekordo 02: Noto de trajnpersonaro',
      body: '«Kiam kurento falis, malsekaj ungoj gratis la pordon kun klako kiel fotilo de Misaki. Ĉiuj kuris al la oficejo, sed neniu revenis.»',
    },
    log2: {
      title: 'Rekordo 03: Kriza radiprotokolo de oficejo',
      body: '«Ni sigelis la inunditan pasejon. Mi kredis ke la luma oficejo estas sekura... Ne. Ekster la vitro Saeki rigardas kun kolo rompita je 180 gradoj.»',
    },
    log3: {
      title: 'Rekordo 04: Skribaĵo de Misaki en tunelo',
      body: '«Malklara akvo ĝis maleoloj. Nehoma voĉo vokas min. Mia baterio preskaŭ mortas. Bonvolu porti ĉi tiun rekordon supren.»',
    },
    log_substation: {
      title: 'Rekordo 04B: Inspekto de substacio (1994.11.09)',
      body: '«Post bruoj en okcidenta galerio ŝaltiloj saltas. Sen orienta helpa ŝaltilo la vando ne malfermiĝas... Iu kaŭris en la mallumo.»',
    },
    log_misaki_bag: {
      title: 'Rekordo 04C: Noto en fotilsako de Misaki',
      body: '«Baterio preskaŭ malplena, lasis rezervan ĉi tie. Rustaj iloj de 1994 kuŝas ĉe la fino... Malseka spirado tuj malantaŭ mi. Mi eskapos.»',
    },
    log_excavation: {
      title: 'Rekordo 04D: Taglibro de ĉeflaboristo',
      body: '«La estroj volas enbetonigi nin kun tio, kion ni renkontis. Saeki iris al komandejo por haltigi ilin — kaj revenis ne plu homo.»',
    },
    log_bunker: {
      title: 'Rekordo 05: Eskapa protokolo de komandejo',
      body: '«Preni sekretan bendon aktivigas blokadon. Tiru ruĝan preterpasan ŝaltilon aŭ iru tra maldekstra dukto. Dekstra vaporvalvo haltigas ĉasadon.»',
    },
    log_escape_cam: {
      title: 'Rekordo 05B: Fotiloj de rezerva generatoro',
      body: '«Kiam bendo estas elprenita, sirenoj krias. Dum lifto alvenas, Saeki proksimiĝas, sed vaporo kaj dukto donas ŝancon eskapi.»',
    },
    final_tape: {
      title: 'Rekordo 06: Sekreta kaŝada bendo (Vero)',
      body: '«Malnova stacio sigelita. Neniuj postvivantoj (oficiale). Saeki asimilita de la kavo estas izolita preter komandejo... Fina voĉo—Misaki: „Frato, kuru! Alvoku la lifton!“»',
    },
  },
};

export const IS_BUNDLE: TranslationBundle = {
  ui: {
    kicker: 'YFIRGEFIN NEÐANJARÐARSTÖÐ // VHS-UPPTAKA',
    gameTitle: 'ÚTAF SPORINU: GÖMUL NEÐANJARÐARSTÖÐ',
    titleTagline:
      'Fylgdu týndu systur þinni niður í innsiglaða lestarstöð. Með aðeins vasaljós að vopni skaltu sækja sannleikann í myrkrinu.',
    startRecTouch: 'HEFJA UPPTÖKU',
    startRecDesktop: 'HEFJA UPPTÖKU (Enter / Bilslá)',
    contentWarning: 'Viðvörun: snögg bregðuatriði og hávær hryllingshljóð',
    controlsTouch:
      'Vinstri stýripinni Hreyfa · Draga Horfa · Hægri hnappar Ljós / Sprettur / Skoða',
    controlsDesktop:
      'WASD Hreyfa · Shift Sprettur · F Vasaljós · E Nota · Mús Horfa · Esc Hlé',
    fullscreenEnter: 'Heilskjár',
    fullscreenExit: 'Gluggi',
    fullscreenEnterAria: 'Fara í heilskjá',
    fullscreenExitAria: 'Hætta í heilskjá',
    fullscreenHint:
      'Snúðu skjánum lárétt eða bættu síðunni á heimaskjá.',
    soundOn: 'Hljóð Á',
    soundOff: 'Hljóð AF',
    soundOnAria: 'Hljóð á',
    soundOffAria: 'Þagga',
    muteToggleAria: 'Víxla hljóði',
    pauseAria: 'Hlé',
    languageLabel: 'TUNGUMÁL',
    languageAria: 'Velja tungumál',
    sensitivityLabel: 'MÚSARNÆMNI',
    sensitivityAria: 'Stilla músarnæmni',
    brightnessLabel: 'BIRTA SKJÁS',
    brightnessAria: 'Stilla birtu skjás',
    resetDefault: 'Sjálfgefið',
    introFinalLabel: 'FARA INN Á STÖÐINA',
    endingFinalLabel: 'SKOÐA SKJÖL',
    skip: 'Sleppa',
    back: 'Til baka',
    next: 'Áfram',
    objectivePrefix: 'MARKMIÐ: ',
    lightLabel: 'LJÓS',
    lightOn: 'Á',
    lightOff: 'AF',
    lightOut: 'TÓMT',
    danger: 'HÆTTA',
    batteryDangerAria: 'Rafhlaða í hættu {pct}%',
    holdingMainFuse: 'MEÐFERÐIS: Aðalöryggi',
    holdingMasterKey: 'MEÐFERÐIS: Aðallykill skrifstofu',
    batteryZeroAlert: 'RAFHLÖÐU LOKIÐ: Nálgast að aftan ({sec} s)',
    clickToLock: 'Smelltu til að læsa sjónarhorni (draga / örvalyklar virka líka)',
    stamina: 'ÞREK',
    hudHints: 'F Ljós · Shift Sprettur · E Nota · Esc Hlé',
    tapePaused: 'UPPTAKA Á HLÉI',
    pausedTitle: 'HLÉ',
    collectedLogsTitle: 'SAFNAÐAR SKRÁR ({count}/{total})',
    noLogsCollected: 'Engar spólur fundnar ennþá.',
    resumeRec: 'Halda upptöku áfram',
    restartSector: 'Byrja svæði aftur',
    backToTitle: 'Titill',
    backToTitleFull: 'Á titilskjá',
    signalLost: 'MERKI TAPAÐ // SPÓLA SKEMMD',
    gameOverTitle: 'TÖKUMAÐUR TÝNDUR',
    defaultDeathReason: 'Vera í myrkrinu greip þig og upptakan slitnaði.',
    retryCheckpointTouch: 'Reyna aftur frá síðasta svæði',
    retryCheckpointDesktop: 'Frá síðasta svæði (Enter / R)',
    nextBranchHint:
      '{rem} skrá(r) vantar í „{truthLabel} (7+)“ · Allar {total} fyrir „{completeLabel}“',
    trueEndingHint:
      '{rem} skrá(r) vantar í sanna endinn „{completeLabel} ({total}/{total})“',
    statTime: 'UPPTÖKUTÍMI',
    statLogs: 'SKRÁR',
    statScares: 'ATBURÐIR',
    scaresUnit: '{count}',
    uncollectedLog: 'ÓFUNDIN SPÓLA',
    sectorBadge: 'SVÆÐI 0{sector}',
    playAgain: 'Fara aftur niður',
    webglTitle: 'MYNDMERKI TAPAÐIST',
    webglBody: 'WebGL-samhengi stöðvaðist. Endurhladdu síðuna til að halda áfram.',
    mobileStickAria: 'Hreyfipinni',
    mobileLightAria: 'Víxla vasaljósi',
    mobileLight: 'Ljós',
    mobileBatteryOut: 'Tómt',
    mobileSprintAria: 'Víxla spretti',
    mobileSprint: 'Sprettur',
    mobileSprintOn: 'Sprettur Á',
    mobileInteractAria: 'Nota',
    mobileInteract: 'Skoða',
  },
  sectors: {
    1: 'SVÆÐI 01 // Gamli pallurinn og hlið',
    2: 'SVÆÐI 02 // Yfirgefin lest og skrifstofa',
    3: 'SVÆÐI 03 // Flædd neðanjarðargöng',
    4: 'SVÆÐI 04 // Spennistöð og tilraunagöng',
    5: 'SVÆÐI 05 // Dýpsta stig · Stjórnstöð',
  },
  objectives: {
    s1FindFuse: 'Finndu aðalöryggið í búningsklefanum til vinstri',
    s1GoShutter: 'Farðu áfram í gegnum opna tengilokuna',
    s1PullBreaker: 'Notaðu öryggið í suðurtöflunni til að koma á rafmagni',
    s2CloseOfficeDoor:
      'ÁRÍÐANDI: Ýttu á hnappinn ([E]) við hurðina og lokaðu skrifstofunni!',
    s2WaitOffice: 'Bíddu inni á skrifstofunni þar til hún gengur burt',
    s2GoTunnel: 'Farðu gegnum opna hliðið inn í flæddu göngin',
    s2UnlockGate: 'Farðu út af skrifstofunni og opnaðu læsta hliðið',
    s2FindKey:
      'Farðu um lestina eða gangstíginn til skrifstofunnar og finndu lykilinn',
    s3CrossTunnel: 'Farðu yfir flæddu göngin að gömlu spennistöðinni',
    s4PullBreaker:
      'Taktu rofann upp í austur-stjórnherbergi (vesturgöng valfrjáls)',
    s4OpenDoor4: 'Opnaðu suðurþilið að tengigöngunum',
    s4GoBunker: 'Farðu gegnum göngin að gömlu stjórnstöðinni',
    s5CollectTape: 'Náðu í leynispóluna í miðri stjórnstöðinni',
    s5EscapeIsolation:
      'Notaðu hjáveitustöngina eða loftræstigöngin vinstra megin (gufa stöðvar)',
    s5WaitElevator: 'Bíður eftir neyðarlyftunni... Fylgstu með bakinu!',
    s5BoardElevator: 'Neyðarlyftan er opin! Stökktu inn!',
    s5CallElevator: 'Kallaðu á neyðarlyftuna við endann og flýðu upp!',
  },
  prompts: {
    battery: '[E] Taka vararafhlöðu',
    log_east: '[E] Spila minnispunkt austurmerkjahúss (01B)',
    main_fuse: '[E] Taka aðalöryggi',
    log1: '[E] Spila dagbók Saeki (01)',
    breaker_need: '[E] Setja aðalrofa á (þarf öryggi)',
    breaker_ready: '[E] Setja aðalrofa á',
    log0: '[E] Spila raddskilaboð Misaki (00)',
    log_train: '[E] Lesa miða lestarstarfsmanns (02)',
    office_door_btn: '[E] LOKA SKRIFSTOFUHURÐ STRAX!!',
    master_key: '[E] Taka aðallykil skrifstofu',
    log2: '[E] Spila neyðarfjarskipti (03)',
    door2_lock: '[E] Opna hlið (þarf aðallykil)',
    log3: '[E] Lesa hraðskrifaðan miða Misaki (04)',
    door3_lock: '[E] Opna þil spennistöðvar',
    log_substation: '[E] Lesa skoðunarskýrslu (04B)',
    log_misaki_bag: '[E] Lesa miða úr tösku Misaki (04C)',
    substation_breaker: '[E] Kveikja á vararofa spennistöðvar',
    door4_lock: '[E] Opna þil tilraunaganga',
    log_excavation: '[E] Lesa minnisbók verkstjóra (04D)',
    log_escape_cam: '[E] Lesa eftirlitsmyndavélaskrá (05B)',
    log_bunker: '[E] Lesa flóttaáætlun stjórnstöðvar (05)',
    final_tape: '[E] Ná í leynispóluna (Sannleikur)',
    steam_valve: '[E] Opna háþrýstigufu (tefja eltingaleik)',
    escape_switch: '[E] Toga í hjáveitustöng lokunar',
    elevator_call: '[E] Kalla á neyðarlyftu',
    elevator_board: '[E] Stökkva í neyðarlyftuna!',
  },
  subtitles: {
    introDone:
      '„Innsiglaða stöðin þar sem Misaki hvarf. Finndu öryggi í búningsklefanum vinstra megin.“',
    batteryEmptyClick: 'Rafhlaðan er alveg tóm...! Finndu vararafhlöðu!',
    fusePicked: 'Tók „Aðalöryggi“. Settu rafmagn á í suðurtöflunni.',
    breakerNeedFuse: 'Öryggið vantar. Leitaðu í norðurbúningsklefanum.',
    breakerRestored:
      'Aðalrafmagn komið á... Tengilokan opnaðist. Eitthvað hreyfðist fyrir aftan þig.',
    keyPickedAmbush:
      'Aðallykill fenginn — Saeki æðir inn frá innganginum!! Lokaðu hurðinni strax með ([E])!!',
    officeDoorClosed:
      'Rétt í tæka tíð...! Eitthvað stendur rétt fyrir utan lokaða hurðina!!',
    door2NeedKey: 'Læst. Þig vantar aðallykil skrifstofunnar.',
    door2Opened: 'Þilið að flæddu göngunum opnaðist. Gættu fóta þinna.',
    door3Opened:
      'Kominn í gömlu spennistöðina. Skoðaðu vesturgöngin og austurherbergið.',
    substationBreakerPulled:
      'Vararofi virkur! Nú má opna suðurþil tengiganganna.',
    door4NeedBreaker:
      'Rafmagn tekið af. Kveiktu á rofanum í austur-stjórnherberginu.',
    door4Opened:
      'Þilið opnaðist. Við enda ganganna er gamla stjórnstöðin.',
    batteryPickedCritical:
      'Vararafhlaða sett í á síðustu stundu! Nærveran í myrkrinu hörfar...',
    batteryPickedNormal: 'Vararafhlaða sett í (hleðsla endurheimt).',
    finalTapePicked:
      'Læsingarviðvörun! Saeki birtist við innganginn — suðurloka opin! Flýðu að lyftunni!',
    steamUsed: 'Heit gufa gaus upp! Hlauptu áfram meðan veran hikar!',
    escapeSwitchPulled: 'Neyðarloka opin! Kallaðu á lyftuna framundan!',
    elevatorCalled: 'Lyfta kölluð! 1,8 sekúnda í komu — passaðu bakið!',
    elevatorBoarded: 'Stökkst inn í neyðarlyftuna!',
    storyTrain:
      'Spor Misaki liggja inn í kyrrstæðan lestarvagn... Eitthvað liggur á sætinu.',
    storyTunnel:
      'Kalt gruggugt vatn vætir skóna... Hás rödd kallar úr fjarska.',
    storySubstation:
      'Í gömlu spennistöðinni. Kannaðu vesturgöng og austurherbergi.',
    storyExcavation:
      'Kominn í rök tilraunagöng... Járnglamur nálgast úr myrkrinu.',
    storyBunker:
      'Dýpsta stjórnstöðin náð. Sæktu áætlunina og leynispóluna í miðjunni.',
    scareWindowPeek: 'Einhver þrýstir sér upp að lestarglugganum...!',
    scareDoorBang:
      'Það lemur ofsafengið á hurðina!! Sekúndu síðar hefði verið of seint...',
    scareStalkGlass: 'Það læðist fyrir utan útsýnisglerið... Haltu niðri í þér andanum!',
    scareWalkingAway:
      '...Það fór frá glerinu og gekk í átt að flæddu göngunum.',
    scareOfficeOpen:
      'Fótatakið hvarf í myrkrið... Skrifstofuhurðin opnaðist.',
    scareGalleryPeek: 'Skuggi Saeki leynist líka við viðhaldsrörin!',
    scareTunnelBreath:
      '...Rétt aftan við hálsinn yfir ísvatninu heyrist þungur andardráttur.',
    scareBoreholePeek: 'Við inngang tilraunaganganna stendur Saeki!!',
    scarePassageLight:
      'Innar í göngunum engist Saeki eins og hann hati ljósið þitt...!',
    scarePassageDark: 'Í skjóli myrkurs hafði Saeki læðst beint fyrir framan þig!!',
    elevatorArrived: 'Neyðarlyftan er komin! Fljótur inn!',
    elevatorDoorClosing:
      'Hurðin lokast — Saeki sprettur á eftir þér á fullum hraða!!',
    elevatorDoorSlammed:
      'Stálhurðin skall aftur á síðustu stundu...! Úti heldur barningurinn áfram.',
    elevatorAscending: 'Neyðarlyftan hóf ferð upp á yfirborðið...',
    lowBattery20:
      'Lítil hleðsla (undir 20%). Slökktu ljósið þegar óhætt er og leitaðu að rafhlöðum!',
    criticalBattery10:
      'Hættuleg hleðsla (undir 10%)! Við 0% ræðst það til atlögu úr myrkrinu...!',
    batteryZero:
      'Rafhlaða 0% — Í niðamyrkri nálgast þung fótatök á fullri ferð að aftan!!',
  },
  deaths: {
    officeAmbush:
      'Náðir ekki að loka skrifstofuhurðinni í tæka tíð og Saeki náði þér.',
    chaseCaught: 'Handtekinn af afmyndaðri veru (Saeki) á flótta úr djúpinu.',
    darkTouch: 'Snertir Saeki í myrkrinu og varðst strax fyrir árás.',
    batteryOut:
      'Rafhlaðan fór í 0% og Saeki réðst á þig úr algeru myrkri.',
  },
  introCards: [
    {
      kicker: 'MÁLSSKJAL // 2024.11.14 · 01 / 03',
      title: 'Raddskilaboð fyrir hvarfið',
      body: 'Systir þín Misaki fór niður um miðja nótt til að afhjúpa sannleikann um stöð sem var innsigluð 1994. Eftir stóðu aðeins slitrótt skilaboð: „Ef ég kem ekki aftur, leitaðu í gömlu stöðinni.“',
      motif: 'voicemail',
      accent: 'amber',
    },
    {
      kicker: 'INNSIGLAÐ SKJAL // 1994.11.14 · 02 / 03',
      title: 'Stöð grafin í steinsteypu',
      body: 'Opinberlega lokað vegna jarðsigs, en vitni sögðu verkstjórann Saeki og verkamenn múraða inni lifandi. Enn blæs kaldur raki undan ryðguðu hliðinu.',
      motif: 'gate',
      accent: 'red',
    },
    {
      kicker: 'MYNDAVÉL TILBÚIN // ATHUGASEMD · 03 / 03',
      title: 'Líflína í myrkrinu',
      body: 'Vasaljósið tæmist hratt og hleðst ekki sjálft. Slökktu þegar óhætt er, safnaðu vararafhlöðum og skrám og komstu lifandi upp.',
      motif: 'flashlight',
      accent: 'amber',
    },
  ],
  endingArchives: {
    normal: {
      code: 'ENDIR A',
      label: 'Venjulegur flótti',
      title: 'Líf og steypt þögn',
      summary:
        'Þú komst upp með lyftunni en spólurnar dugðu ekki einar til að sanna yfirhylminguna frá 1994. Göngin voru innsigluð á ný og Misaki talin horfin.',
      accentClass: 'text-zinc-300',
      borderClass: 'border-zinc-500/40',
      cards: [
        {
          kicker: 'ENDIR A // VENJULEGUR FLÓTTI · 01 / 03',
          title: 'Dyrnar að djúpinu lokast',
          body: 'Þungar lyftudyrnar lokuðust og höggin á málminn fjöruðu út. Eftir stóðu aðeins fáein skjöl og leynispólan.',
          motif: 'surface_seal',
          accent: 'zinc',
        },
        {
          kicker: 'ENDIR A // ÓFULLNÆGJANDI GÖGN · 02 / 03',
          title: 'Bæld rannsókn',
          body: 'Spólunni var vísað frá vegna skorts á vettvangsgögnum. Daginn eftir lokaði ný steinsteypa innganginum.',
          motif: 'gate',
          accent: 'red',
        },
        {
          kicker: 'ENDIR A // ÓLEYST · 03 / 03',
          title: 'Eftirmynd við spólulok',
          body: 'Í hvert sinn sem spólað er til baka birtast augu Saeki í dyrasprungunni og rödd Misaki. Of mörg skjöl liggja enn niðri.',
          motif: 'shadow_cam',
          accent: 'red',
        },
      ],
    },
    truth: {
      code: 'ENDIR B',
      label: 'Sannleikur afhjúpaður',
      title: 'Yfirhylmingin frá 1994 afhjúpuð',
      summary:
        'Dagbækur, rafmagnsskrár og minnispunktar Misaki stemmdu við leynispóluna. Opinber rannsókn hófst, þó skuggi sitji eftir þar til allt er fundið.',
      accentClass: 'text-amber-300',
      borderClass: 'border-amber-400/45',
      cards: [
        {
          kicker: 'ENDIR B // SANNLEIKUR AFHJÚPAÐUR · 01 / 03',
          title: 'Vitnisburður úr leðjunni',
          body: 'Fjöldi skjala staðfesti nauðungarinnsiglunina 1994. Fyrir dögun bárust gögnin lögreglu og fjölmiðlum.',
          motif: 'truth_file',
          accent: 'amber',
        },
        {
          kicker: 'ENDIR B // MÁLIÐ OPNAÐ · 02 / 03',
          title: 'Þrjátíu ára lygi hrynur',
          body: 'Rofaskrár og minnisbók verkstjóra knúðu fram opinbera leit á lokaða svæðinu.',
          motif: 'truth_file',
          accent: 'emerald',
        },
        {
          kicker: 'ENDIR B // EYÐUR EFTIR · 03 / 03',
          title: 'Ófundin brot',
          body: 'Um nóttina strauk hávaxin vera í vinnufötum framhjá skjábrúninni áður en truflanir tóku yfir.',
          motif: 'shadow_cam',
          accent: 'amber',
        },
      ],
    },
    complete: {
      code: 'ENDIR C',
      label: 'Fullur sigur',
      title: 'Allar 12 skrár fundnar: Málinu lokið',
      summary:
        'Öll tólf skjölin sönnuðu atburðina frá 1994 að fullu. Björgunarsveitir fundu neyðarsendi Misaki, björguðu henni á lífi og lokuðu dýpsta ganginum varanlega.',
      accentClass: 'text-emerald-300',
      borderClass: 'border-emerald-400/50',
      cards: [
        {
          kicker: 'ENDIR C // FULLUR SIGUR · 01 / 03',
          title: 'Óhrekjanlegur sannleikur',
          body: 'Allar 12 skrár voru bornar upp og mynduðu óyggjandi sönnun.',
          motif: 'truth_file',
          accent: 'emerald',
        },
        {
          kicker: 'ENDIR C // BJÖRGUN OG LOKUN · 02 / 03',
          title: 'Dýpsta einangrunin opnuð',
          body: 'Með nákvæmum kortum björguðu sveitir Misaki handan stjórnstöðvar og innsigluðu hellagöngin að eilífu.',
          motif: 'beacon_dawn',
          accent: 'emerald',
        },
        {
          kicker: 'ENDIR C // SANNUR ENDIR · 03 / 03',
          title: 'Upptöku lokið í morgunsól',
          body: 'Síðasti ramminn sýndi tært morgunljós. „Takk fyrir að sækja mig“ — með rödd Misaki lauk löngu upptökunni.',
          motif: 'beacon_dawn',
          accent: 'emerald',
        },
      ],
    },
  },
  truthLogs: {
    log0: {
      title: 'Skrá 00: Raddskilaboð Misaki',
      body: '„Bróðir, ef ég kem ekki aftur skaltu leita í gömlu stöðinni. Fjölskylda Saeki sagði þau grafin lifandi 1994. Ég fer niður fyrir hliðin.“',
    },
    log1: {
      title: 'Skrá 01: Dagbók Saeki (1994.11.03)',
      body: '„Síðan göngin náðu hellinum stendur óeðlilega hávaxinn maður í myrkrinu... Bíddu—á nafnspjaldinu stendur nafnið mitt. Við ljós læðist hann aftan að manni.“',
    },
    log_east: {
      title: 'Skrá 01B: Minnispunktur austurmerkjahúss',
      body: '„Á veggnum hangir áætlun um þvingaða lokun 14.11.1994. Stjórnin ætlaði aldrei að bjarga okkur... Einhver horfir yfir teinana.“',
    },
    log_train: {
      title: 'Skrá 02: Miði lestarstarfsmanns',
      body: '„Þegar rafmagnið fór heyrðust blautar klær og myndavélarsmellur eins og hjá Misaki. Allir hlupu á skrifstofuna en enginn kom til baka.“',
    },
    log2: {
      title: 'Skrá 03: Neyðarfjarskipti skrifstofunnar',
      body: '„Flædda ganginum lokað. Taldi skrifstofuna örugga... Nei. Fyrir utan glerið horfir Saeki með hálsinn brotinn um 180 gráður.“',
    },
    log3: {
      title: 'Skrá 04: Miði Misaki í flæddum göngum',
      body: '„Vatn nær upp að ökklum. Ómennsk rödd kallar nafn mitt. Rafhlaðan að klárast. Berið þetta skjal upp á yfirborðið.“',
    },
    log_substation: {
      title: 'Skrá 04B: Skoðun spennistöðvar (1994.11.09)',
      body: '„Frá drunum í vesturgöngum slær út. Án austurrofans opnast þilið ekki... Einhver hnipraði sig í myrkrinu.“',
    },
    log_misaki_bag: {
      title: 'Skrá 04C: Miði í tösku Misaki',
      body: '„Hleðslan næstum búin, skildi vararafhlöðu eftir hér. Ryðguð verkfæri frá 1994 liggja við endann... Rök öndun beint fyrir aftan mig.“',
    },
    log_excavation: {
      title: 'Skrá 04D: Dagbók verkstjóra',
      body: '„Stjórnin ætlar að steypa okkur inni með verunni í göngunum. Saeki fór að stöðva þau — og sneri aftur ekki lengur mennskur.“',
    },
    log_bunker: {
      title: 'Skrá 05: Flóttaáætlun stjórnstöðvar',
      body: '„Að taka leynispóluna setur lokun í gang. Togaðu rauða hjáveiturofann eða farðu um vinstri stokkinn. Gufuventill hægra megin tefur eltingaleik.“',
    },
    log_escape_cam: {
      title: 'Skrá 05B: Eftirlitsmyndavélar varaafls',
      body: '„Þegar spólan er tekin væla sírenur. Á meðan lyftan kemur nálgast Saeki, en gufa og stokkur gefa tíma til að komast undan.“',
    },
    final_tape: {
      title: 'Skrá 06: Leynispóla um yfirhylmingu (Sannleikur)',
      body: '„Gamla stöðin innsigluð. Engir eftirlifendur (opinberlega). Saeki einangraður handan stjórnstöðvar... Í lokin rödd Misaki: ‚Bróðir, hlauptu! Kallaðu á lyftuna!‘“',
    },
  },
};
