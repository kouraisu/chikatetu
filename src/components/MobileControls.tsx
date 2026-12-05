import { useEffect, useRef, useState } from 'react';
import type { MutableRefObject, TouchEvent as ReactTouchEvent } from 'react';
import { Flashlight, Hand, Zap } from 'lucide-react';
import { HorrorEngine } from '../game/HorrorEngine';
import { HudSnapshot } from '../game/types';

interface MobileControlsProps {
  engineRef: MutableRefObject<HorrorEngine | null>;
  hud: HudSnapshot;
}

const STICK_MAX_RADIUS = 42;
const STICK_DEADZONE = 0.14;

export function MobileControls({ engineRef, hud }: MobileControlsProps) {
  const stickBaseRef = useRef<HTMLDivElement | null>(null);
  const stickTouchIdRef = useRef<number | null>(null);
  const stickCenterRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const lookTouchIdRef = useRef<number | null>(null);
  const lookLastPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const lastBtnTouchRef = useRef<number>(0);
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });

  useEffect(() => {
    return () => {
      engineRef.current?.setVirtualMove(0, 0);
    };
  }, [engineRef]);

  const updateStickFromClient = (clientX: number, clientY: number) => {
    const dx = clientX - stickCenterRef.current.x;
    const dy = clientY - stickCenterRef.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, STICK_MAX_RADIUS);
    const angle = Math.atan2(dy, dx);

    const visualX = Math.cos(angle) * clamped;
    const visualY = Math.sin(angle) * clamped;
    setKnobOffset({ x: visualX, y: visualY });

    const norm = clamped / STICK_MAX_RADIUS;
    if (norm < STICK_DEADZONE) {
      engineRef.current?.setVirtualMove(0, 0);
      return;
    }

    const scaled = (norm - STICK_DEADZONE) / (1 - STICK_DEADZONE);
    const moveX = Math.cos(angle) * scaled;
    const moveY = -Math.sin(angle) * scaled;
    engineRef.current?.setVirtualMove(moveX, moveY);
  };

  const handleStickTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
    engineRef.current?.unlockAudio();
    if (stickTouchIdRef.current !== null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;

    const rect = stickBaseRef.current?.getBoundingClientRect();
    if (rect) {
      stickCenterRef.current = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    }
    stickTouchIdRef.current = touch.identifier;
    updateStickFromClient(touch.clientX, touch.clientY);
  };

  const handleStickTouchMove = (e: ReactTouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (stickTouchIdRef.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === stickTouchIdRef.current) {
        updateStickFromClient(t.clientX, t.clientY);
        break;
      }
    }
  };

  const handleStickTouchEnd = (e: ReactTouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (stickTouchIdRef.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === stickTouchIdRef.current) {
        stickTouchIdRef.current = null;
        setKnobOffset({ x: 0, y: 0 });
        engineRef.current?.setVirtualMove(0, 0);
        break;
      }
    }
  };

  const handleLookTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    engineRef.current?.unlockAudio();
    if (lookTouchIdRef.current !== null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    lookTouchIdRef.current = touch.identifier;
    lookLastPosRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleLookTouchMove = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (lookTouchIdRef.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === lookTouchIdRef.current) {
        const dx = t.clientX - lookLastPosRef.current.x;
        const dy = t.clientY - lookLastPosRef.current.y;
        lookLastPosRef.current = { x: t.clientX, y: t.clientY };
        engineRef.current?.applyTouchLook(dx, dy);
        break;
      }
    }
  };

  const handleLookTouchEnd = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (lookTouchIdRef.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === lookTouchIdRef.current) {
        lookTouchIdRef.current = null;
        break;
      }
    }
  };

  const runActionTouch = (
    e: ReactTouchEvent<HTMLButtonElement>,
    fn: () => void,
  ) => {
    e.preventDefault();
    e.stopPropagation();
    lastBtnTouchRef.current = performance.now();
    fn();
  };

  const runActionClick = (fn: () => void) => {
    if (performance.now() - lastBtnTouchRef.current < 450) return;
    fn();
  };

  const hasInteract = Boolean(hud.interactPrompt);

  return (
    <>
      {/* Full-viewport touch look pad (multi-touch independent from left stick) */}
      <div
        className="pointer-events-auto absolute inset-0 z-10 touch-none"
        onTouchStart={handleLookTouchStart}
        onTouchMove={handleLookTouchMove}
        onTouchEnd={handleLookTouchEnd}
        onTouchCancel={handleLookTouchEnd}
      />

      {/* Bottom Thumb Zones: Left Analog Stick & Right Action Cluster */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between px-4 pb-6 sm:px-8 sm:pb-8">
        {/* Left Thumb: Virtual Movement Joystick */}
        <div
          ref={stickBaseRef}
          onTouchStart={handleStickTouchStart}
          onTouchMove={handleStickTouchMove}
          onTouchEnd={handleStickTouchEnd}
          onTouchCancel={handleStickTouchEnd}
          className="pointer-events-auto relative flex h-28 w-28 touch-none items-center justify-center rounded-full border border-white/25 bg-[#08090b]/60"
          aria-label="移動スティック"
        >
          <div className="pointer-events-none absolute inset-x-5 top-1/2 h-px -translate-y-1/2 bg-white/15" />
          <div className="pointer-events-none absolute inset-y-5 left-1/2 w-px -translate-x-1/2 bg-white/15" />
          <div
            className="pointer-events-none h-12 w-12 rounded-full border border-white/60 bg-zinc-200/20 shadow-inner transition-transform duration-75"
            style={{
              transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
            }}
          />
        </div>

        {/* Right Thumb: Flashlight, Sprint Toggle, and Contextual Interact */}
        <div className="pointer-events-auto flex items-end gap-2.5 touch-none">
          <button
            type="button"
            onTouchStart={(e) =>
              runActionTouch(e, () => engineRef.current?.toggleFlashlight())
            }
            onClick={() =>
              runActionClick(() => engineRef.current?.toggleFlashlight())
            }
            className={`flex min-h-[54px] min-w-[54px] flex-col items-center justify-center gap-0.5 rounded-xl border px-2.5 py-2 text-[11px] font-medium transition-colors active:scale-95 ${
              hud.flashlightOn
                ? 'border-amber-300/60 bg-amber-500/20 text-amber-200'
                : 'border-white/20 bg-[#08090b]/75 text-zinc-400'
            }`}
            aria-label="懐中電灯の切り替え"
          >
            <Flashlight size={18} />
            <span className="whitespace-nowrap">ライト</span>
          </button>

          <button
            type="button"
            onTouchStart={(e) =>
              runActionTouch(e, () => engineRef.current?.toggleMobileSprint())
            }
            onClick={() =>
              runActionClick(() => engineRef.current?.toggleMobileSprint())
            }
            className={`flex min-h-[54px] min-w-[54px] flex-col items-center justify-center gap-0.5 rounded-xl border px-2.5 py-2 text-[11px] font-medium transition-colors active:scale-95 ${
              hud.mobileSprint
                ? 'border-red-400/80 bg-red-600/35 text-red-100'
                : 'border-white/20 bg-[#08090b]/75 text-zinc-300'
            }`}
            aria-label="ダッシュ切り替え"
          >
            <Zap size={18} />
            <span className="whitespace-nowrap">
              {hud.mobileSprint ? '走る ON' : '走る'}
            </span>
          </button>

          <button
            type="button"
            onTouchStart={(e) =>
              runActionTouch(e, () => engineRef.current?.triggerInteract())
            }
            onClick={() =>
              runActionClick(() => engineRef.current?.triggerInteract())
            }
            className={`flex min-h-[68px] min-w-[68px] flex-col items-center justify-center gap-1 rounded-2xl border px-3 py-2 text-xs font-bold transition-all active:scale-95 ${
              hasInteract
                ? 'border-amber-400 bg-amber-500/35 text-amber-100 shadow-lg shadow-amber-900/40'
                : 'border-white/20 bg-[#08090b]/75 text-zinc-400'
            }`}
            aria-label="調べる・実行"
          >
            <Hand size={22} />
            <span className="whitespace-nowrap">調べる</span>
          </button>
        </div>
      </div>
    </>
  );
}
