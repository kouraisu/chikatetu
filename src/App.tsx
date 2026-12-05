import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Pause, RotateCcw, Play } from 'lucide-react';
import { MobileControls } from './components/MobileControls';
import { HorrorEngine } from './game/HorrorEngine';
import { HudSnapshot } from './game/types';

function formatTimecode(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = Math.floor(totalSeconds % 60);
  const frames = Math.floor((totalSeconds % 1) * 30);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}:${pad(frames)}`;
}

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  sector: 1,
  sectorName: 'SECTOR 01 // 旧ホーム・改札区画',
  objective: '左手の作業員ロッカー室で主電源ヒューズを探す',
  timecodeSeconds: 0,
  battery: 100,
  stamina: 100,
  flashlightOn: true,
  muted: false,
  pointerLocked: false,
  interactPrompt: null,
  subtitle: null,
  collectedLogs: [],
  scareCount: 0,
  deathReason: '',
  flashStrength: 0,
  flashColor: 'red',
  hasMainFuse: false,
  hasMasterKey: false,
  breakerPulled: false,
  finalTapeCollected: false,
  contextLost: false,
  touchMode:
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(pointer: coarse)').matches),
  mobileSprint: false,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<HorrorEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new HorrorEngine(container, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#050607] text-[#e5e7eb]">
      {/* Isolated WebGL Viewport Container */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full touch-none" />

      {/* Subtle Scanline & CRT Vignette Texture (Zero backdrop-filter) */}
      <div className="pointer-events-none absolute inset-0 vhs-scanlines opacity-20" />
      <div className="pointer-events-none absolute inset-0 vhs-vignette opacity-35" />

      {/* Jump Scare Impact Flash */}
      {hud.flashStrength > 0.02 && (
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-75"
          style={{
            opacity: Math.min(0.45, hud.flashStrength * 0.45),
            backgroundColor:
              hud.flashColor === 'red' ? '#991b1b' : '#e5e7eb',
          }}
        />
      )}

      {/* WebGL Context Lost Fallback */}
      {hud.contextLost && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#050607] p-6 text-center">
          <div className="max-w-md border border-white/15 bg-[#0b0d0f] p-6">
            <h2 className="font-horror-display text-xl font-bold text-red-400">
              映像信号が途絶えました
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              WebGLコンテキストが停止しました。ページを再読み込みして録画を再開してください。
            </p>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* TITLE SCREEN                                                        */}
      {/* =================================================================== */}
      {hud.phase === 'title' && (
        <div className="absolute inset-0 z-20 flex flex-col justify-between overflow-y-auto bg-gradient-to-t from-black/90 via-black/45 to-black/75 p-5 sm:p-10">
          {/* Bespoke SVG Viewfinder Corners & Top Meta */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3 font-vhs-mono text-xs tracking-widest text-zinc-300">
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                aria-hidden="true"
              >
                <circle cx="7" cy="7" r="5" fill="#dc2626" />
              </svg>
              <span>TAPE 04</span>
              <span className="text-zinc-500">/</span>
              <span className="text-zinc-400">1994.11.14</span>
            </div>

            <button
              type="button"
              onClick={() => engineRef.current?.toggleMute()}
              className="flex items-center gap-2 border border-white/15 bg-[#0a0b0d]/90 px-3 py-2 text-xs text-zinc-300 transition-colors hover:border-white/35 hover:text-white cursor-pointer"
              aria-label={hud.muted ? '音声オン' : 'ミュート'}
            >
              {hud.muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              <span>{hud.muted ? '音声オフ' : '音声オン'}</span>
            </button>
          </div>

          {/* Center-Left Editorial Title Lockup */}
          <div className="mx-auto flex w-full max-w-4xl flex-col items-start gap-6">
            <svg
              viewBox="0 0 420 26"
              className="w-72 sm:w-96 text-red-600/80"
              aria-hidden="true"
            >
              <path
                d="M0 13 H120 L132 4 L144 22 L156 13 H420"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <rect x="0" y="9" width="8" height="8" fill="currentColor" />
            </svg>

            <div className="space-y-3">
              <p className="font-vhs-mono text-xs tracking-[0.22em] text-red-400/90">
                ABANDONED SUBWAY STATION // VHS RECORDING
              </p>
              <h1 className="font-horror-display text-4xl font-extrabold tracking-tight text-zinc-100 sm:text-6xl [text-wrap:balance]">
                廃線記録：旧地下鉄廃駅
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                消えた妹を追い、封鎖された旧地下鉄駅へ。懐中電灯だけを頼りに、暗闇の奥の真相を持ち帰れ。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => engineRef.current?.startGame()}
                className="flex items-center gap-3 border border-red-500/70 bg-red-700/90 px-7 py-3.5 text-sm font-bold tracking-wider text-white transition-colors hover:bg-red-600 cursor-pointer"
              >
                <Play size={16} fill="currentColor" />
                <span>
                  {hud.touchMode
                    ? '録画を開始する'
                    : '録画を開始する（Enter / Space）'}
                </span>
              </button>
              <span className="font-vhs-mono text-xs text-red-300/90">
                ※強いびっくり演出・大音量ホラー音響を含みます
              </span>
            </div>
          </div>

          {/* Single Flat Control-Hint Line */}
          <div className="border-t border-white/10 pt-4 font-vhs-mono text-xs text-zinc-400">
            {hud.touchMode
              ? '左スティック 移動 · 画面ドラッグ 視点 · 右ボタン ライト / 走る / 調べる'
              : 'WASD 移動 · Shift 走る · F 懐中電灯 · E 調べる · マウス 視点 · Esc ポーズ'}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* ACTIVE VHS CAMCORDER HUD (>= 85% Unobstructed Viewport)             */}
      {/* =================================================================== */}
      {hud.phase === 'playing' && (
        <>
          {hud.touchMode && !hud.deathReason && (
            <MobileControls engineRef={engineRef} hud={hud} />
          )}

          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-3 sm:p-6">
            {/* Top Bar Perimeter OSD */}
            <div className="flex items-start justify-between gap-2 sm:gap-4">
              {/* Top-Left: REC + Timecode + Sector/Objective */}
              <div className="min-w-0 max-w-[56vw] space-y-1 sm:max-w-none sm:space-y-1.5">
                <div className="flex items-center gap-2 font-vhs-mono text-xs tracking-wider text-zinc-100 sm:gap-3 sm:text-sm">
                  <span className="flex items-center gap-1.5 font-semibold text-red-500">
                    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                      <circle cx="5" cy="5" r="4.5" fill="currentColor" />
                    </svg>
                    REC
                  </span>
                  <span className="text-zinc-400">SP</span>
                  <span>{formatTimecode(hud.timecodeSeconds)}</span>
                </div>
                <div className="truncate font-vhs-mono text-[11px] text-zinc-400 sm:text-xs">
                  {hud.sectorName}
                </div>
                <div className="text-[11px] font-medium leading-snug text-amber-200/90 sm:text-xs">
                  目的：
                  {hud.touchMode
                    ? hud.objective.replace(/\(\[E\]\)/g, '')
                    : hud.objective}
                </div>
              </div>

              {/* Top-Right: Battery, Logs & Controls */}
              <div className="flex shrink-0 flex-col items-end gap-1.5 sm:gap-2">
                <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
                  <div className="flex items-center gap-1.5 border border-white/15 bg-[#090a0c]/85 px-2 py-1 font-vhs-mono text-[11px] text-zinc-200 sm:gap-2 sm:px-2.5 sm:py-1.5 sm:text-xs">
                    <span className={hud.flashlightOn ? 'text-amber-300' : 'text-zinc-500'}>
                      <span className="hidden sm:inline">LIGHT </span>
                      {hud.flashlightOn ? 'ON' : 'OFF'}
                    </span>
                    <span className="text-zinc-600">|</span>
                    <span className={hud.battery < 25 ? 'text-red-400' : 'text-emerald-300'}>
                      {hud.battery}%
                    </span>
                  </div>

                  <div className="border border-white/15 bg-[#090a0c]/85 px-2 py-1 font-vhs-mono text-[11px] text-zinc-300 sm:px-2.5 sm:py-1.5 sm:text-xs">
                    {hud.collectedLogs.length}/8
                  </div>

                  <button
                    type="button"
                    onClick={() => engineRef.current?.toggleMute()}
                    className="flex min-h-[38px] min-w-[38px] items-center justify-center border border-white/15 bg-[#090a0c]/85 p-1.5 text-zinc-300 hover:border-white/40 hover:text-white cursor-pointer sm:min-h-0 sm:min-w-0"
                    aria-label="ミュート切替"
                  >
                    {hud.muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                  </button>

                  <button
                    type="button"
                    onClick={() => engineRef.current?.pauseGame()}
                    className="flex min-h-[38px] min-w-[38px] items-center justify-center border border-white/15 bg-[#090a0c]/85 p-1.5 text-zinc-300 hover:border-white/40 hover:text-white cursor-pointer sm:min-h-0 sm:min-w-0"
                    aria-label="ポーズ"
                  >
                    <Pause size={15} />
                  </button>
                </div>

                {hud.hasMainFuse && !hud.breakerPulled && (
                  <div className="font-vhs-mono text-[11px] text-amber-300 sm:text-xs">
                    所持：主電源ヒューズ
                  </div>
                )}

                {hud.hasMasterKey && (
                  <div className="font-vhs-mono text-[11px] text-amber-300 sm:text-xs">
                    所持：駅務室マスターキー
                  </div>
                )}
              </div>
            </div>

            {/* Center Crosshair & Interact Prompt (hidden during death jumpscare) */}
            {!hud.deathReason ? (
              <div className="flex flex-col items-center justify-center gap-3">
                <div
                  className={`h-1.5 w-1.5 rounded-full transition-transform duration-150 ${
                    hud.interactPrompt
                      ? 'scale-150 bg-amber-300'
                      : 'bg-white/55'
                  }`}
                />
                {hud.interactPrompt && (
                  <button
                    type="button"
                    onClick={() => engineRef.current?.triggerInteract()}
                    className="pointer-events-auto border border-amber-400/50 bg-[#090a0c]/90 px-3.5 py-1.5 text-xs font-medium tracking-wide text-amber-200 active:scale-95 cursor-pointer"
                  >
                    {hud.touchMode
                      ? hud.interactPrompt.replace(/\[E\]\s*/g, '')
                      : hud.interactPrompt}
                  </button>
                )}
                {!hud.pointerLocked && !hud.touchMode && (
                  <div className="bg-[#090a0c]/80 px-3 py-1 font-vhs-mono text-[11px] text-zinc-400">
                    画面をクリックで視点ロック（ドラッグ・矢印キーでも操作可）
                  </div>
                )}
              </div>
            ) : (
              <div />
            )}

            {/* Bottom Bar: Stamina & Story Subtitle */}
            <div
              className={`flex flex-col items-center gap-2.5 ${
                hud.touchMode ? 'pb-32 sm:pb-36' : ''
              }`}
            >
              {hud.subtitle && (
                <div className="max-w-2xl border border-white/15 bg-[#07080a]/92 px-4 py-2.5 text-center text-xs leading-relaxed text-zinc-100 sm:px-5 sm:py-3 sm:text-sm">
                  {hud.subtitle}
                </div>
              )}

              <div
                className={`flex w-full items-end font-vhs-mono text-xs text-zinc-400 ${
                  hud.touchMode ? 'justify-center' : 'justify-between'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span>STAMINA</span>
                  <div className="h-1.5 w-28 bg-white/10">
                    <div
                      className={`h-full transition-all duration-100 ${
                        hud.stamina < 25 ? 'bg-red-500' : 'bg-zinc-200'
                      }`}
                      style={{ width: `${hud.stamina}%` }}
                    />
                  </div>
                </div>
                {!hud.touchMode && (
                  <span className="hidden sm:inline text-zinc-400">
                    F 懐中電灯 · Shift 走る · E 調べる · Esc ポーズ
                  </span>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* =================================================================== */}
      {/* PAUSE MODAL                                                         */}
      {/* =================================================================== */}
      {hud.phase === 'paused' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center overflow-y-auto bg-black/82 p-4 sm:p-6">
          <div className="my-auto w-full max-w-xl border border-white/15 bg-[#0b0d10] p-5 sm:p-8 space-y-5 sm:space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="font-vhs-mono text-xs text-zinc-400">
                  TAPE PAUSED // {formatTimecode(hud.timecodeSeconds)}
                </p>
                <h2 className="font-horror-display text-2xl font-bold text-white mt-1">
                  一時停止
                </h2>
              </div>
              <button
                type="button"
                onClick={() => engineRef.current?.toggleMute()}
                className="flex items-center gap-2 border border-white/15 px-3 py-1.5 text-xs text-zinc-300 hover:border-white/40 cursor-pointer"
              >
                {hud.muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                <span>{hud.muted ? '音声オフ' : '音声オン'}</span>
              </button>
            </div>

            <div className="space-y-2">
              <h3 className="font-vhs-mono text-xs text-zinc-400">
                回収済み記録（{hud.collectedLogs.length}/8）
              </h3>
              {hud.collectedLogs.length === 0 ? (
                <p className="border border-white/10 bg-black/40 p-3 text-xs text-zinc-500">
                  まだ記録テープを回収していません。
                </p>
              ) : (
                <div className="max-h-48 space-y-2 overflow-y-auto touch-pan-y pr-1">
                  {hud.collectedLogs.map((log) => (
                    <div
                      key={log.id}
                      className="border border-white/10 bg-black/50 p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold text-amber-200">
                        <span>{log.title}</span>
                        <span className="font-vhs-mono text-[11px] text-zinc-500">
                          {log.timestamp}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-zinc-300">
                        {log.body}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => engineRef.current?.resumeGame()}
                className="flex-1 bg-red-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-600 cursor-pointer"
              >
                録画を再開する
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.restartCheckpoint()}
                className="border border-white/20 px-4 py-2.5 text-sm text-zinc-200 hover:bg-white/10 cursor-pointer"
              >
                セクター開始地点から
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.returnToTitle()}
                className="border border-white/15 px-4 py-2.5 text-sm text-zinc-400 hover:text-white cursor-pointer"
              >
                タイトルへ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* GAME OVER / TAPE CORRUPTED MODAL                                    */}
      {/* =================================================================== */}
      {hud.phase === 'jumpscare_dead' && (
        <div className="absolute inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#090202]/92 p-4 sm:p-6">
          <div className="my-auto w-full max-w-lg border border-red-600/40 bg-[#0d0607] p-6 sm:p-7 space-y-5">
            <div className="font-vhs-mono text-xs tracking-widest text-red-500">
              SIGNAL LOST // TAPE CORRUPTED
            </div>
            <h2 className="font-horror-display text-3xl font-extrabold text-white">
              撮影者ロスト
            </h2>
            <p className="text-sm leading-relaxed text-zinc-300">
              {hud.deathReason || '暗闇の異形に捕獲され、録画映像は途絶えた。'}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => engineRef.current?.restartCheckpoint()}
                className="flex items-center gap-2 bg-red-700 px-6 py-3 text-sm font-bold text-white hover:bg-red-600 cursor-pointer"
              >
                <RotateCcw size={15} />
                <span>
                  {hud.touchMode
                    ? '直前のセクターから再開'
                    : '直前のセクターから再開（Enter / R）'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.returnToTitle()}
                className="border border-white/15 px-5 py-3 text-sm text-zinc-300 hover:bg-white/10 cursor-pointer"
              >
                タイトルへ戻る
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* ENDING / TRUTH REVEALED SCREEN                                      */}
      {/* =================================================================== */}
      {hud.phase === 'ending' && (
        <div className="absolute inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#050607]/95 p-4 sm:p-6">
          <div className="my-auto w-full max-w-2xl border border-white/15 bg-[#0b0d10] p-6 sm:p-9 space-y-5 sm:space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 font-vhs-mono text-xs text-emerald-400">
              <span>RECORDING COMPLETE // 地上へ生還</span>
              <span>TIME {formatTimecode(hud.timecodeSeconds)}</span>
            </div>

            <div className="space-y-2">
              <h2 className="font-horror-display text-3xl font-extrabold text-white">
                真相記録：旧地下鉄駅封鎖事件
              </h2>
              <p className="text-sm leading-relaxed text-zinc-300">
                1994年11月、この旧地下鉄駅は地盤沈下ではなく「地下空洞の異常に同化した保線主任・佐伯」ごと
                作業員を生き埋めにして隠蔽されていた。美咲が命懸けで辿り着いた記録テープを持ち帰り、
                高圧蒸気と封鎖隔壁をかいくぐって地上へ生還した——閉まりかけたリフトの隙間から、
                今もこちらを見つめる佐伯の姿と美咲の最後の声だけがVHSに焼き付いている。
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 border-y border-white/10 py-4 font-vhs-mono text-xs">
              <div>
                <div className="text-zinc-500">録画時間</div>
                <div className="mt-1 text-base font-semibold text-white">
                  {formatTimecode(hud.timecodeSeconds)}
                </div>
              </div>
              <div>
                <div className="text-zinc-500">回収記録</div>
                <div className="mt-1 text-base font-semibold text-amber-300">
                  {hud.collectedLogs.length} / 8
                </div>
              </div>
              <div>
                <div className="text-zinc-500">怪異遭遇回数</div>
                <div className="mt-1 text-base font-semibold text-red-400">
                  {hud.scareCount} 回
                </div>
              </div>
            </div>

            <div className="max-h-44 space-y-2 overflow-y-auto touch-pan-y pr-1">
              {hud.collectedLogs.map((log) => (
                <div
                  key={log.id}
                  className="border border-white/10 bg-black/45 p-3 space-y-1"
                >
                  <div className="text-xs font-semibold text-amber-200">
                    {log.title}
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-300">
                    {log.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => engineRef.current?.startGame()}
                className="flex items-center gap-2 bg-red-700 px-6 py-3 text-sm font-bold text-white hover:bg-red-600 cursor-pointer"
              >
                <RotateCcw size={15} />
                <span>もう一度潜入する</span>
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.returnToTitle()}
                className="border border-white/15 px-5 py-3 text-sm text-zinc-300 hover:bg-white/10 cursor-pointer"
              >
                タイトル画面へ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
