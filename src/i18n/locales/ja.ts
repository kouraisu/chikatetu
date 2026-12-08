import type { TranslationBundle } from '../types';

export const JA_BUNDLE: TranslationBundle = {
  ui: {
    kicker: 'ABANDONED SUBWAY STATION // VHS RECORDING',
    gameTitle: '廃線記録：旧地下鉄廃駅',
    titleTagline:
      '消えた妹を追い、封鎖された旧地下鉄駅へ。懐中電灯だけを頼りに、暗闇の奥の真相を持ち帰れ。',
    startRecTouch: '録画を開始する',
    startRecDesktop: '録画を開始する（Enter / Space）',
    contentWarning: '※強いびっくり演出・大音量ホラー音響を含みます',
    controlsTouch:
      '左スティック 移動 · 画面ドラッグ 視点 · 右ボタン ライト / 走る / 調べる（横画面・全画面対応）',
    controlsDesktop:
      'WASD 移動 · Shift 走る · F 懐中電灯 · E 調べる · マウス 視点 · Esc ポーズ',
    fullscreenEnter: '全画面',
    fullscreenExit: '通常表示',
    fullscreenEnterAria: '全画面表示',
    fullscreenExitAria: '全画面解除',
    fullscreenHint:
      '横画面に回転するか、ブラウザの「ホーム画面に追加」から全画面表示できます',
    soundOn: '音声オン',
    soundOff: '音声オフ',
    soundOnAria: '音声オン',
    soundOffAria: 'ミュート',
    muteToggleAria: 'ミュート切替',
    pauseAria: 'ポーズ',
    languageLabel: '言語',
    languageAria: '言語を選択',
    sensitivityLabel: 'マウス感度',
    sensitivityAria: 'マウス感度調整',
    brightnessLabel: '画面の明るさ',
    brightnessAria: '画面の明るさ調整',
    resetDefault: '標準',
    introFinalLabel: '探索を開始する',
    endingFinalLabel: '記録を確認する',
    skip: 'スキップ',
    back: '戻る',
    next: '次へ',
    objectivePrefix: '目的：',
    lightLabel: 'LIGHT',
    lightOn: 'ON',
    lightOff: 'OFF',
    lightOut: 'OUT',
    danger: '危険',
    batteryDangerAria: '懐中電灯バッテリー残量危険 {pct}%',
    holdingMainFuse: '所持：主電源ヒューズ',
    holdingMasterKey: '所持：駅務室マスターキー',
    batteryZeroAlert: '電池切れ警告：背後から接近中（あと {sec} 秒）',
    clickToLock: '画面をクリックで視点ロック（ドラッグ・矢印キーでも操作可）',
    stamina: 'STAMINA',
    hudHints: 'F 懐中電灯 · Shift 走る · E 調べる · Esc ポーズ',
    tapePaused: 'TAPE PAUSED',
    pausedTitle: '一時停止',
    collectedLogsTitle: '回収済み記録（{count}/{total}）',
    noLogsCollected: 'まだ記録テープを回収していません。',
    resumeRec: '録画を再開する',
    restartSector: 'セクター開始地点から',
    backToTitle: 'タイトルへ',
    backToTitleFull: 'タイトル画面へ',
    signalLost: 'SIGNAL LOST // TAPE CORRUPTED',
    gameOverTitle: '撮影者ロスト',
    defaultDeathReason: '暗闇の異形に捕獲され、録画映像は途絶えた。',
    retryCheckpointTouch: '直前のセクターから再開',
    retryCheckpointDesktop: '直前のセクターから再開（Enter / R）',
    nextBranchHint:
      '次の分岐「{truthLabel}（7件以上）」まであと {rem} 件 · 全 {total} 件で「{completeLabel}」',
    trueEndingHint:
      '真エンディング「{completeLabel}（全 {total} 件回収）」まであと {rem} 件',
    statTime: '録画時間',
    statLogs: '回収記録',
    statScares: '怪異遭遇回数',
    scaresUnit: '{count} 回',
    uncollectedLog: '未回収の記録テープ',
    sectorBadge: 'SECTOR 0{sector}',
    playAgain: 'もう一度潜入する',
    webglTitle: '映像信号が途絶えました',
    webglBody:
      'WebGLコンテキストが停止しました。ページを再読み込みして録画を再開してください。',
    mobileStickAria: '移動スティック',
    mobileLightAria: '懐中電灯の切り替え',
    mobileLight: 'ライト',
    mobileBatteryOut: '電池切れ',
    mobileSprintAria: 'ダッシュ切り替え',
    mobileSprint: '走る',
    mobileSprintOn: '走る ON',
    mobileInteractAria: '調べる・実行',
    mobileInteract: '調べる',
  },
  sectors: {
    1: 'SECTOR 01 // 旧ホーム・改札区画',
    2: 'SECTOR 02 // 放置車両・旧駅務室',
    3: 'SECTOR 03 // 浸水地下トンネル',
    4: 'SECTOR 04 // 旧地下変電所・試掘坑道',
    5: 'SECTOR 05 // 最深部・旧指令室',
  },
  objectives: {
    s1FindFuse: '左手の作業員ロッカー室で主電源ヒューズを探す',
    s1GoShutter: '開いた連絡通路シャッターから先へ進む',
    s1PullBreaker: '南側の配電室でヒューズを使いブレーカーを入れる',
    s2CloseOfficeDoor: '【緊急】扉横のボタン([E])で駅務室の扉を今すぐ閉めろ！',
    s2WaitOffice: '駅務室の中で奴が歩き去るまで待機しろ',
    s2GoTunnel: '開いた封鎖ゲートから浸水地下トンネルへ進む',
    s2UnlockGate: '駅務室を出て奥の封鎖ゲートを解錠する',
    s2FindKey: '車両または保守通路を抜けて旧駅務室で鍵を探す',
    s3CrossTunnel: '浸水トンネルを抜け「旧地下変電所」へ進む',
    s4PullBreaker:
      '東の補助変電制御室でブレーカーを投入する（西の試掘坑道も探索可）',
    s4OpenDoor4: '南側の試掘連絡坑道隔壁を開放する',
    s4GoBunker: '試掘連絡坑道を抜け最深部「旧指令室」へ進む',
    s5CollectTape: '指令室中央の機密記録テープを回収する',
    s5EscapeIsolation:
      '迂回レバーか保守ダクトで隔離区画を抜けろ（蒸気で足止め可）',
    s5WaitElevator: '非常リフト到着待機中…… 背後を警戒しろ！',
    s5BoardElevator: '非常リフトの扉が開いた！奥へ飛び込め！',
    s5CallElevator: '最奥の非常リフトを呼び出して地上へ脱出しろ！',
  },
  prompts: {
    battery: '[E] 予備バッテリーを拾う',
    log_east: '[E] 東側信号所の取材メモ(01B)を再生',
    main_fuse: '[E] 主電源用ヒューズを取る',
    log1: '[E] 佐伯の日誌テープ(01)を再生',
    breaker_need: '[E] 主電源ブレーカーを入れる（要：ヒューズ）',
    breaker_ready: '[E] 主電源ブレーカーを入れる',
    log0: '[E] 美咲のボイスメモ(00)を再生',
    log_train: '[E] 乗務員の遺留メモ(02)を再生',
    office_door_btn: '[E] 駅務室の扉を緊急閉鎖する！！',
    master_key: '[E] 駅務室マスターキーを取る',
    log2: '[E] 無線記録テープ(03)を再生',
    door2_lock: '[E] 封鎖ゲートを解錠する（要：マスターキー）',
    log3: '[E] 美咲の走り書きメモ(04)を再生',
    door3_lock: '[E] 地下変電所の隔壁を開放する',
    log_substation: '[E] 変電所点検日誌(04B)を確認',
    log_misaki_bag: '[E] 美咲のカメラバッグ遺留メモ(04C)を確認',
    substation_breaker: '[E] 補助変電ブレーカーを投入する',
    door4_lock: '[E] 試掘連絡坑道の隔壁を開放する',
    log_excavation: '[E] 試掘坑道 作業班長の手記(04D)を確認',
    log_escape_cam: '[E] 予備発電室・監視カメラ点検記録(05B)を確認',
    log_bunker: '[E] 指令室・脱出手順書(05)を確認',
    final_tape: '[E] 機密記録テープ（真相記録）を回収する',
    steam_valve: '[E] 高圧蒸気バルブを開放する（怪異を足止め）',
    escape_switch: '[E] 隔離シャッター迂回レバーを引く',
    elevator_call: '[E] 非常リフトを呼び出す',
    elevator_board: '[E] 非常リフトに飛び込む！',
  },
  subtitles: {
    introDone:
      '「妹・美咲が消えた旧地下鉄の廃駅。左手のロッカー室でヒューズを探し、配電室の電源を入れろ。」',
    batteryEmptyClick:
      'バッテリーが完全に切れている……！予備電池を探せ！',
    fusePicked:
      '「主電源用ヒューズ」を入手した。奥の配電室でブレーカーを入れろ。',
    breakerNeedFuse:
      'ヒューズが抜かれている。北側の作業員ロッカー室を探せ。',
    breakerRestored:
      '主電源復旧。……連絡通路のシャッターが開いた。背後から物音がする。',
    keyPickedAmbush:
      '「マスターキー」入手——入口から佐伯が猛スピードで突っ込んでくる！！ 扉横のボタン([E])で急いで閉めろ！！',
    officeDoorClosed:
      '間に合った……！閉ざされた扉のすぐ外まで迫っている！！',
    door2NeedKey: '施錠されている。駅務室のマスターキーが必要だ。',
    door2Opened: '浸水区画への隔壁が開いた。足元の水音に気をつけろ。',
    door3Opened:
      '旧地下変電所へ到達。西の試掘坑道と東の補助変電制御室を調べ、電力を復旧させろ。',
    substationBreakerPulled:
      '補助変電ブレーカーを投入した！南側の試掘連絡坑道の隔壁が開くようになった。',
    door4NeedBreaker:
      '電力が遮断されている。東側の補助変電制御室でブレーカーを投入しろ。',
    door4Opened:
      '試掘連絡坑道の隔壁が開いた。この通路を抜けた最深部に旧指令室がある。',
    batteryPickedCritical:
      '間一髪で予備バッテリーを装填した！暗闇の気配が遠ざかる……',
    batteryPickedNormal: '予備バッテリーを装填した（電池残量回復）。',
    finalTapePicked:
      '封鎖警報発令！入口側に佐伯が出現——南のシャッターが開いた！蒸気バルブと迂回ダクトを使い非常リフトへ逃げろ！',
    steamUsed: '高圧蒸気が噴き出した！異形が怯んでいるうちに先へ走れ！',
    escapeSwitchPulled:
      '緊急隔離シャッター開放！奥の非常リフトを呼び出せ！',
    elevatorCalled:
      '非常リフトを呼び出した！到着まで1.8秒——背後を警戒しろ！',
    elevatorBoarded: '非常リフトへ飛び込んだ！',
    storyTrain:
      '美咲の足跡は停止した廃車両の中へ続いている……車内の座席に何か落ちている。',
    storyTunnel:
      '冷たい濁水が足元を濡らす。……遠くから誰かの名前を呼ぶような掠れた声が響く。',
    storySubstation:
      '旧地下変電所に到達。西の試掘坑道と東の補助変電制御室を調べ、連絡坑道の隔壁を開けろ。',
    storyExcavation:
      '湿った試掘連絡坑道に入った……暗がりの奥から鉄を引きずるような音が近づいてくる。',
    storyBunker:
      '最深部「旧指令室」へ到達。手順書と中央の機密テープを回収し、美咲が最後に見た真相を暴け。',
    scareWindowPeek: '廃車両の窓ガラス越しに誰かが貼り付いている……！',
    scareDoorBang:
      '扉を激しく叩きつけている！！ 閉めなければ危なかった……',
    scareStalkGlass:
      '監視ガラスの外側へ回り込んでいる……息を潜めろ！',
    scareWalkingAway:
      '……奴は監視ガラスから離れ、先の浸水トンネルの方へ歩き出した。',
    scareOfficeOpen:
      '足音が先の暗闇へ消えた……駅務室の扉が開いた。先へ進もう。',
    scareGalleryPeek: '保守配管の奥にも佐伯の影が待ち構えている！',
    scareTunnelBreath:
      '……真後ろの氷水に、誰かの荒い息遣いが張り付いている。',
    scareBoreholePeek: '試掘坑道の入口に佐伯が立っている！！',
    scarePassageLight:
      '連絡坑道の奥で佐伯が光を嫌うように身悶えしている……！',
    scarePassageDark: '暗闇に紛れて佐伯が目の前まで迫っていた！！',
    elevatorArrived: '非常リフトが到着した！急いで中へ飛び込め！',
    elevatorDoorClosing:
      '扉が閉まり始めた——後ろから佐伯が全速力で突っ込んでくる！！',
    elevatorDoorSlammed:
      '間一髪で鉄扉が閉じた……！外で佐伯が扉を叩き続けている。',
    elevatorAscending: '非常リフトが地上へ向けて上昇を開始した……',
    lowBattery20:
      '懐中電灯の電池が少ない（20%以下）。不要時はライトを消し、予備電池を探せ！',
    criticalBattery10:
      '電池残量危険（10%以下）！0%になると暗闇の奥から奴に襲われる……！',
    batteryZero:
      'バッテリー残量0%——完全な暗闇の中、背後から佐伯の重い足音が急速に迫ってくる！！',
  },
  deaths: {
    officeAmbush: '旧駅務室の扉を閉め切れず、襲来した佐伯に捕獲された',
    chaseCaught: '最深部からの逃走中に異形（佐伯）に捕獲された',
    darkTouch: '暗闇の中で出現した佐伯に触れてしまい、即座に襲われた。',
    batteryOut:
      '懐中電灯のバッテリーが0%になり、完全な暗闇の中で佐伯に襲撃された。',
  },
  introCards: [
    {
      kicker: 'CASE FILE // 2024.11.14 · 01 / 03',
      title: '失踪前夜のボイスメモ',
      body: '妹・美咲は「1994年に封鎖された旧地下鉄駅の真実を追う」と言い残し、深夜の地下へ降りたまま帰らなかった。手元に残されたのは「もし戻らなければ廃駅を探して」という途切れ途切れの録音だけだった。',
      motif: 'voicemail',
      accent: 'amber',
    },
    {
      kicker: 'SEALED RECORD // 1994.11.14 · 02 / 03',
      title: 'コンクリートで塞がれた廃駅',
      body: '公式には地盤沈下による閉鎖とされたが、当時の保線主任・佐伯と作業員たちは生きたまま地下へ封じ込められたという。錆びた保守扉の奥からは、今も冷たく湿った地下風が吹き上がってくる。',
      motif: 'gate',
      accent: 'red',
    },
    {
      kicker: 'CAMERA READY // EXPLORATION NOTE · 03 / 03',
      title: '暗闇を照らす命綱',
      body: '懐中電灯の電池消耗は激しく、消灯しても自然には回復しない。不要な場面では明かりを落とし、各区画の予備バッテリーと美咲や作業員の記録を拾い集めながら、電池切れの闇に呑まれる前に地上へ生還せよ。',
      motif: 'flashlight',
      accent: 'amber',
    },
  ],
  endingArchives: {
    normal: {
      code: 'ENDING A',
      label: '通常生還',
      title: '生還と塗り固められた沈黙',
      summary:
        '非常リフトで辛うじて地上へ生還したものの、回収できた記録だけでは1994年の隠蔽工作を証明するには至らなかった。廃駅の立坑は再びコンクリートで封鎖され、美咲の行方も公的には「未解決の失踪」として処理された。',
      accentClass: 'text-zinc-300',
      borderClass: 'border-zinc-500/40',
      cards: [
        {
          kicker: 'ENDING A // 通常生還 · 01 / 03',
          title: '閉じられた地下への扉',
          body: '非常リフトの重い扉が閉まり、金属を叩きつける衝撃音が遠ざかっていく。地上の夜間搬出口へ這い出したとき、手の中に残っていたのはわずかな記録と極秘テープだけだった。',
          motif: 'surface_seal',
          accent: 'zinc',
        },
        {
          kicker: 'ENDING A // 証拠不十分 · 02 / 03',
          title: '揉み消された調査報告',
          body: '提出されたテープは「裏付けとなる現場資料が不足し、改変の疑いがある」として却下された。翌日、旧地下鉄駅へ続く保守口には再び厚いコンクリート壁が打設された。',
          motif: 'gate',
          accent: 'red',
        },
        {
          kicker: 'ENDING A // 未解明 · 03 / 03',
          title: 'テープ末尾の残像',
          body: '再生機を巻き戻すたび、閉まりかけたエレベーターの隙間からこちらを見据える佐伯の瞳と美咲の声だけが浮かび上がる。真相を暴くには、地下に眠る記録がまだ足りなかった。',
          motif: 'shadow_cam',
          accent: 'red',
        },
      ],
    },
    truth: {
      code: 'ENDING B',
      label: '真相解明',
      title: '暴かれた1994年封鎖隠蔽事件',
      summary:
        '地下各区画から持ち帰った日誌・変電記録・美咲の取材メモが極秘テープと完全に一致し、30年前の生き埋め隠蔽事件が公に暴かれた。正式な再調査が始まった一方で、すべての謎を回収しきるまでは不穏な影が消えることはなかった。',
      accentClass: 'text-amber-300',
      borderClass: 'border-amber-400/45',
      cards: [
        {
          kicker: 'ENDING B // 真相解明 · 01 / 03',
          title: '泥に塗れた証言の束',
          body: '非常リフトから地上へ抜け出した時点で、持ち帰った複数の記録が1994年の強制封鎖と作業員たちの最期を克明に裏付けていた。夜明け前、警察と報道機関へ資料が提出される。',
          motif: 'truth_file',
          accent: 'amber',
        },
        {
          kicker: 'ENDING B // 再調査決定 · 02 / 03',
          title: '崩された30年間の嘘',
          body: '変電所の遮断ログと作業班長の手記が決め手となり、旧駅封鎖の隠蔽工作が報道された。立入禁止区画の封鎖解除と公式の再捜索がようやく動き始める。',
          motif: 'truth_file',
          accent: 'emerald',
        },
        {
          kicker: 'ENDING B // 残る空白 · 03 / 03',
          title: '最後の断片を残して',
          body: '真相は明るみに出たが、地下にはまだ拾いきれなかった記録がいくつか残されている。深夜、整理した映像の端に背の高い作業服の影が横切り、モニターは静かに砂嵐へ変わった。',
          motif: 'shadow_cam',
          accent: 'amber',
        },
      ],
    },
    complete: {
      code: 'ENDING C',
      label: '完全生還',
      title: '全記録回収：旧地下鉄駅事件 終結',
      summary:
        '全12件の記録をひとつも欠かさず地上へ持ち帰ったことで、1994年の封鎖事件と地下空洞の異常の全貌が完全に立証された。突入した特別救助隊によって美咲の生存発信機と遺留品が保護され、最深部の坑道は永久封鎖された。',
      accentClass: 'text-emerald-300',
      borderClass: 'border-emerald-400/50',
      cards: [
        {
          kicker: 'ENDING C // 完全生還 · 01 / 03',
          title: '一点の曇りもない真実',
          body: '改札から旧指令室に至る全12件の記録をすべて回収し、地上への生還を果たした。保線主任の日誌も、美咲の足取りも、隠蔽を命じた極秘テープもすべてが一本の線で繋がった。',
          motif: 'truth_file',
          accent: 'emerald',
        },
        {
          kicker: 'ENDING C // 救助と封滅 · 02 / 03',
          title: '開かれた最深部の隔離扉',
          body: '完璧な図面と記録を手にした捜索隊が旧指令室奥の隔離区画へ突入し、微弱な緊急ビーコンを発し続けていた美咲の保護と生還に成功する。地下空洞へ通じる試掘坑は厳重に封滅された。',
          motif: 'beacon_dawn',
          accent: 'emerald',
        },
        {
          kicker: 'ENDING C // 真エンディング · 03 / 03',
          title: '朝光の中のテープ停止音',
          body: 'VHSの最終フレームに焼き付いたのは、地下の闇ではなく地上出口に差し込む澄んだ朝の光だった。「兄さん、迎えに来てくれてありがとう」——美咲の声とともに、長い記録は静かに幕を閉じた。',
          motif: 'beacon_dawn',
          accent: 'emerald',
        },
      ],
    },
  },
  truthLogs: {
    log0: {
      title: '記録00：美咲のボイスメモ（失踪前夜）',
      body: '「兄さんへ。もし私が戻らなかったら旧地下鉄の廃駅を探して。1994年の封鎖事件で消えた保線主任・佐伯さんの家族から『あの日、駅ごと埋められた』と証言を得た。改札の先に降りる。」',
    },
    log1: {
      title: '記録01：保線主任・佐伯の日誌（1994.11.03）',
      body: '「地下区画の試掘坑が地下空洞に抜けてから、ホームの暗がりに“異常に背の高い男”が立つようになった。……待て、あの作業服の胸札、俺の名前が刻まれている。光に反応して背後に回り込む。」',
    },
    log_east: {
      title: '記録01B：東側信号所の取材メモ',
      body: '「線路上を仮設板で渡った先の信号所。壁に1994年11月14日の強制封鎖時刻表が貼られている。上層部は最初から作業員を助ける気がなかったんだ……誰かが線路越しにこちらを見ている。」',
    },
    log_train: {
      title: '記録02：放置車両・乗務員の遺留メモ',
      body: '「停電で緊急停車した瞬間、連結扉の向こうから湿った爪音と美咲のカメラと同じ型のシャッター音が聞こえた。車内を抜けて駅務室へ逃げ込めば安全だと誰かが叫んでいたが、誰も戻らなかった。」',
    },
    log2: {
      title: '記録03：駅務室 緊急無線ログ',
      body: '「指令室へ通じる浸水区画を封鎖した。駅務室は明るくて安全だと思っていた。……違う。監視ガラスの向こうで、佐伯が首を180度折ってこちらを見ている。電球が割れる音がした。」',
    },
    log3: {
      title: '記録04：浸水区画・美咲の走り書きメモ',
      body: '「足首まで濁った水が溜まっている。暗闇の奥から私の名前を呼ぶ声がするけれど、あれは人間の声帯じゃない。電池が切れそうだ。指令室まであと少し……誰かこの記録を地上へ持って帰って。」',
    },
    log_substation: {
      title: '記録04B：変電所点検日誌（1994.11.09）',
      body: '「西側の試掘坑道で地鳴りが続いてから、変電機器の遮断器が勝手に落ちる。東の補助変電制御室にあるブレーカーを入れ直さない限り、先の試掘連絡坑道の隔壁は開かない……暗がりの試掘坑の奥で、誰かがしゃがんでこちらを見ていた。」',
    },
    log_misaki_bag: {
      title: '記録04C：美咲のカメラバッグ遺留メモ',
      body: '「バッテリーが切れそうで予備の電池をここに残した。試掘坑の突き当たりには、1994年の工事道具がそのまま錆び付いて残っている。……後ろから湿った呼吸音がする。指令室まであと少し、絶対に逃げる。」',
    },
    log_excavation: {
      title: '記録04D：試掘坑道 作業班長の手記',
      body: '「上層部は試掘坑の先で“あれ”に遭遇した俺たちごと、コンクリートで生き埋めにして隠蔽する気だ。佐伯主任が止めに指令室へ向かったが、戻ってきた時にはもう背丈も顔も人ではなかった。」',
    },
    log_bunker: {
      title: '記録05：指令室・緊急脱出手順書',
      body: '「機密テープを持ち出すと全区画の封鎖警報が作動し、脱出通路の隔離シャッターが降下する。壁面の赤灯スイッチで迂回解除するか、左手の保守ダクトへ回り込め。通路右手の高圧蒸気バルブで追跡を足止めできる。」',
    },
    log_escape_cam: {
      title: '記録05B：予備発電室・監視カメラ点検記録',
      body: '「機密テープを抜き取れば必ず全区画の封鎖サイレンが鳴り響く。非常リフトの到着を待つ間に佐伯が距離を詰めてくるが、延長された脱出通路の蒸気バルブと迂回ダクトを使い切れば地上へ逃げ切れるはずだ。」',
    },
    final_tape: {
      title: '記録06：旧地下鉄駅 事故隠蔽極秘テープ（真相）',
      body: '「旧駅区画封鎖完了。生存者なし（公式記録上）。地下空洞の異常に同化した元主任・佐伯および関係者は指令室奥に隔離。……テープ末尾に美咲の声：『兄さん、逃げて！非常リフトを呼んで！』」',
    },
  },
};
