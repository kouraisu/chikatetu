import { useEffect, useRef, useState } from 'react';
import type { MutableRefObject, TouchEvent as ReactTouchEvent } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Volume2,
  VolumeX,
  Pause,
  RotateCcw,
  Play,
  Flashlight,
  Hand,
  Zap,
  Maximize2,
  Minimize2,
  Sun,
  ChevronRight,
  ChevronLeft,
  SkipForward,
  AlertTriangle,
} from 'lucide-react';
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import './index.css';

// === src/game/types.ts ===
export type GamePhase =
  | 'title'
  | 'intro_story'
  | 'playing'
  | 'paused'
  | 'jumpscare_dead'
  | 'ending_story'
  | 'ending';

export type SectorId = 1 | 2 | 3 | 4 | 5;

export type EndingTier = 'normal' | 'truth' | 'complete';

export interface StoryCard {
  kicker: string;
  title: string;
  body: string;
  motif:
    | 'voicemail'
    | 'gate'
    | 'flashlight'
    | 'surface_seal'
    | 'shadow_cam'
    | 'truth_file'
    | 'beacon_dawn';
  accent: 'amber' | 'red' | 'emerald' | 'zinc';
}

export interface TruthLog {
  id: string;
  sector: SectorId;
  title: string;
  timestamp: string;
  body: string;
}

export interface HudSnapshot {
  phase: GamePhase;
  sector: SectorId;
  sectorName: string;
  objective: string;
  timecodeSeconds: number;
  battery: number;
  batteryCriticalWarning: boolean;
  batteryOutSecondsLeft: number;
  stamina: number;
  flashlightOn: boolean;
  muted: boolean;
  pointerLocked: boolean;
  interactPrompt: string | null;
  subtitle: string | null;
  collectedLogs: TruthLog[];
  scareCount: number;
  deathReason: string;
  flashStrength: number;
  flashColor: 'red' | 'white';
  hasMainFuse: boolean;
  hasMasterKey: boolean;
  breakerPulled: boolean;
  substationBreakerPulled: boolean;
  finalTapeCollected: boolean;
  brightness: number;
  contextLost: boolean;
  touchMode: boolean;
  mobileSprint: boolean;
}

export interface ColliderBox {
  id?: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  active: boolean;
}

export interface InteractableObject {
  id: string;
  prompt: string;
  position: THREE.Vector3;
  radius: number;
  mesh: THREE.Object3D;
  enabled: boolean;
  onInteract: () => void;
}

// === src/game/vhsShader.ts ===
export const VHSShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uTime: { value: 0 },
    uNoiseIntensity: { value: 0.078 },
    uGlitchIntensity: { value: 0.0 },
    uChromaticAberration: { value: 0.0018 },
    uScareFlash: { value: 0.0 },
    uRedTint: { value: 0.0 },
    uBrightness: { value: 0.0 },
    uResolution: { value: new THREE.Vector2(1280, 720) },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uNoiseIntensity;
    uniform float uGlitchIntensity;
    uniform float uChromaticAberration;
    uniform float uScareFlash;
    uniform float uRedTint;
    uniform float uBrightness;
    uniform vec2 uResolution;
    varying vec2 vUv;

    // Classic VHS grain hash with modulo phase wrapping so sin() never loses precision over time
    float rand(vec2 co) {
      float dt = dot(mod(co.xy, 256.0), vec2(12.9898, 78.233));
      float sn = mod(dt, 6.2831853);
      return fract(sin(sn) * 43758.5453);
    }

    vec2 barrelDistort(vec2 uv, float k) {
      vec2 centered = uv - 0.5;
      float r2 = dot(centered, centered);
      return 0.5 + centered * (1.0 + k * r2);
    }

    void main() {
      float t = mod(uTime, 120.0);
      float glitch = clamp(uGlitchIntensity, 0.0, 2.0);
      vec2 safeRes = max(uResolution, vec2(320.0, 240.0));

      vec2 uv = barrelDistort(vUv, 0.08 + glitch * 0.16);

      // Out of curved CRT border
      if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
        gl_FragColor = vec4(0.015, 0.015, 0.018, 1.0);
        return;
      }

      // VHS horizontal tracking jitter + random tear bands
      float lineNoise = rand(vec2(floor(uv.y * 220.0), floor(t * 28.0)));
      float tearBand = step(0.96 - glitch * 0.35, rand(vec2(floor(uv.y * 22.0), floor(t * 15.0))));
      float tearShift = (lineNoise - 0.5) * (0.001 + glitch * 0.085) * (0.25 + tearBand * 2.4);

      // Bottom tape head switching noise strip (kept subtle)
      float headSwitch = smoothstep(0.025, 0.0, uv.y);
      tearShift += headSwitch * (rand(vec2(uv.y * 100.0, t)) - 0.5) * 0.03;

      vec2 sampleUv = vec2(clamp(uv.x + tearShift, 0.001, 0.999), uv.y);

      // Chromatic aberration
      float ca = uChromaticAberration + glitch * 0.016;
      vec2 dir = sampleUv - 0.5;
      float r = texture2D(tDiffuse, clamp(sampleUv - dir * ca, 0.001, 0.999)).r;
      float g = texture2D(tDiffuse, sampleUv).g;
      float b = texture2D(tDiffuse, clamp(sampleUv + dir * ca, 0.001, 0.999)).b;
      vec3 col = vec3(r, g, b);

      // Underground horror shadows at 0%, clear midtone readability without black-floor washout
      float posB = clamp(uBrightness, 0.0, 0.45);
      float negB = clamp(-uBrightness, 0.0, 0.30);
      float gammaExp = 0.92 - posB * 0.22 + negB * 0.36;
      float gain = clamp(1.06 + uBrightness * 0.70, 0.75, 1.40);
      col = pow(max(col, vec3(0.00001)), vec3(gammaExp)) * gain;

      // Subtle scanlines
      float scan = sin(mod(uv.y * safeRes.y * 1.15, 6.2831853)) * 0.018;
      col -= scan;

      // Balanced VHS film grain & tracking snow
      float grain = (rand(uv * safeRes * 0.45 + t * 37.0) - 0.5) * (uNoiseIntensity + glitch * 0.34);
      col += grain;

      // White static snow streaks during strong glitches
      float snow = step(0.992 - glitch * 0.14, rand(vec2(floor(uv.x * 140.0), floor(uv.y * 240.0) + t * 90.0)));
      col += vec3(snow * (0.25 + glitch * 0.65));

      // Red emergency tint & scare flash
      col = mix(col, col * vec3(1.55, 0.34, 0.3), uRedTint);
      col += vec3(0.9, 0.12, 0.12) * uScareFlash * 0.65;

      // CRT/lens vignette (stays atmospheric even at maximum brightness)
      float dist = distance(vUv, vec2(0.5));
      float vig = smoothstep(0.44, 0.98, dist);
      float vigStrength = clamp(0.31 - posB * 0.11 + negB * 0.14, 0.22, 0.43);
      col *= (1.0 - vig * vigStrength);

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `,
};

// === src/game/audio.ts ===
export class HorrorAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private staticGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private droneOsc1: OscillatorNode | null = null;
  private droneOsc2: OscillatorNode | null = null;
  private staticSource: AudioBufferSourceNode | null = null;
  private muted = false;
  private initialized = false;
  private nextDripTime = 0;
  private nextHeartbeatTime = 0;

  public unlock(): void {
    if (this.initialized) {
      if (this.ctx && this.ctx.state !== 'running') {
        void this.ctx.resume();
      }
      return;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.85;
    this.masterGain.connect(this.ctx.destination);

    // Pre-generate 2 seconds of white/pink-tinted noise for VHS hiss & impacts
    const sampleRate = this.ctx.sampleRate;
    const len = sampleRate * 2;
    this.noiseBuffer = this.ctx.createBuffer(1, len, sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.18;
    }

    // Underground subway 50/60Hz electrical drone
    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = 0.16;
    const droneFilter = this.ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 140;
    this.ambientGain.connect(droneFilter);
    droneFilter.connect(this.masterGain);

    this.droneOsc1 = this.ctx.createOscillator();
    this.droneOsc1.type = 'sawtooth';
    this.droneOsc1.frequency.value = 46;
    this.droneOsc1.connect(this.ambientGain);
    this.droneOsc1.start();

    this.droneOsc2 = this.ctx.createOscillator();
    this.droneOsc2.type = 'triangle';
    this.droneOsc2.frequency.value = 58.2;
    this.droneOsc2.connect(this.ambientGain);
    this.droneOsc2.start();

    // Continuous VHS tape hiss bed
    this.staticGain = this.ctx.createGain();
    this.staticGain.gain.value = 0.02;
    const staticFilter = this.ctx.createBiquadFilter();
    staticFilter.type = 'bandpass';
    staticFilter.frequency.value = 1900;
    staticFilter.Q.value = 0.7;
    this.staticGain.connect(staticFilter);
    staticFilter.connect(this.masterGain);

    this.staticSource = this.ctx.createBufferSource();
    this.staticSource.buffer = this.noiseBuffer;
    this.staticSource.loop = true;
    this.staticSource.connect(this.staticGain);
    this.staticSource.start();

    this.initialized = true;
    this.nextDripTime = this.ctx.currentTime + 2.5;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : 0.85,
        this.ctx.currentTime,
        0.04,
      );
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setTension(tension: number, active: boolean): void {
    if (!this.ctx || !this.staticGain || !this.ambientGain) return;
    const now = this.ctx.currentTime;
    const safeTension = Number.isFinite(tension) ? tension : 0;
    const clamped = Math.max(0, Math.min(1, safeTension));
    this.staticGain.gain.setTargetAtTime(
      active ? 0.02 + clamped * 0.22 : 0.015,
      now,
      0.08,
    );
    this.ambientGain.gain.setTargetAtTime(
      active ? 0.14 + clamped * 0.14 : 0.08,
      now,
      0.1,
    );

    if (active && now >= this.nextDripTime) {
      this.playWaterDrip();
      this.nextDripTime = now + 2.2 + Math.random() * 5.0;
    }

    if (active && clamped > 0.22 && now >= this.nextHeartbeatTime) {
      this.playHeartbeat(clamped);
      const interval = 1.05 - clamped * 0.62;
      this.nextHeartbeatTime = now + Math.max(0.36, interval);
    }
  }

  private playWaterDrip(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const baseFreq = 900 + Math.random() * 700;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + 0.06);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.06, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playHeartbeat(intensity: number): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const vol = 0.14 + intensity * 0.28;
    const thump = (offset: number, startHz: number, gainPeak: number) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(startHz, now + offset);
      osc.frequency.exponentialRampToValueAtTime(28, now + offset + 0.16);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(gainPeak, now + offset + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.2);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.22);
    };
    thump(0, 62, vol);
    thump(0.18, 52, vol * 0.72);
  }

  public playFootstep(flooded: boolean, sprinting: boolean, isEntity = false): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = flooded ? 'bandpass' : 'lowpass';
    filter.frequency.value = flooded
      ? isEntity
        ? 1100
        : 850 + Math.random() * 350
      : isEntity
        ? 480
        : 320 + Math.random() * 140;
    filter.Q.value = flooded ? 1.4 : 0.8;

    const gain = this.ctx.createGain();
    const peak = (sprinting ? 0.16 : 0.095) * (isEntity ? 1.35 : 1);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + (flooded ? 0.19 : 0.1),
    );

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, Math.random() * 1.2, flooded ? 0.22 : 0.12);
  }

  public playJumpScare(intensity: 'medium' | 'extreme' = 'extreme'): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const delay = intensity === 'extreme' ? 0.045 : 0.01;
    const peak = intensity === 'extreme' ? 0.95 : 0.65;

    // 1. Massive sub-bass slam
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sawtooth';
    subOsc.frequency.setValueAtTime(115, now + delay);
    subOsc.frequency.exponentialRampToValueAtTime(26, now + delay + 0.75);
    subGain.gain.setValueAtTime(0.001, now + delay);
    subGain.gain.linearRampToValueAtTime(peak * 0.75, now + delay + 0.015);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.95);
    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    subOsc.start(now + delay);
    subOsc.stop(now + delay + 1.0);

    // 2. Dissonant metallic screech cluster
    const freqs =
      intensity === 'extreme' ? [680, 975, 1480, 2110] : [540, 815, 1210];
    for (const f of freqs) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f * (0.95 + Math.random() * 0.1), now + delay);
      osc.frequency.linearRampToValueAtTime(
        f * (0.72 + Math.random() * 0.15),
        now + delay + 0.65,
      );
      gain.gain.setValueAtTime(0.001, now + delay);
      gain.gain.linearRampToValueAtTime(peak * 0.18, now + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.75);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now + delay);
      osc.stop(now + delay + 0.8);
    }

    // 3. Harsh static burst
    const noiseSrc = this.ctx.createBufferSource();
    noiseSrc.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 600;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now + delay);
    nGain.gain.linearRampToValueAtTime(peak * 0.7, now + delay + 0.01);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.65);
    noiseSrc.connect(hp);
    hp.connect(nGain);
    nGain.connect(this.masterGain);
    noiseSrc.start(now + delay, 0, 0.7);
  }

  public playGlitchBurst(duration = 0.25, volume = 0.3): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2200;
    bp.Q.value = 1.5;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, Math.random(), duration + 0.02);
  }

  public playFlashlightClick(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1600, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.03);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  public playBreakerSwitch(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.14);
    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playGateGrind(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(220, now);
    bp.frequency.linearRampToValueAtTime(380, now + 1.1);
    bp.Q.value = 4.0;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, 0, 1.4);
  }

  public playBulbPop(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1800;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, 0, 0.3);
  }

  public playPickup(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.setValueAtTime(880, now + 0.06);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playSirenPulse(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.linearRampToValueAtTime(680, now + 0.45);
    osc.frequency.linearRampToValueAtTime(380, now + 0.9);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1100;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
    osc.connect(lp);
    lp.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 1.0);
  }

  public playSteamBlast(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    // Sharp metallic valve creak
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.14);
    oscGain.gain.setValueAtTime(0.22, now);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(oscGain);
    oscGain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.18);

    // Pressurized steam burst
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2800, now);
    bp.frequency.exponentialRampToValueAtTime(950, now + 1.45);
    bp.Q.value = 0.85;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.65, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);
    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.masterGain);
    src.start(now, 0, 1.7);
  }

  public playSwitchClick(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(85, now + 0.09);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public dispose(): void {
    try {
      this.droneOsc1?.stop();
      this.droneOsc2?.stop();
      this.staticSource?.stop();
      void this.ctx?.close();
    } catch {
      // ignore close errors
    }
    this.ctx = null;
    this.initialized = false;
  }
}

// === src/game/textures.ts ===
export interface ProceduralTextureSet {
  concreteWall: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  concreteRough: THREE.CanvasTexture;
  subwayTile: THREE.CanvasTexture;
  subwayTileBump: THREE.CanvasTexture;
  subwayTileRough: THREE.CanvasTexture;
  floodedFloor: THREE.CanvasTexture;
  floodedFloorBump: THREE.CanvasTexture;
  floodedFloorRough: THREE.CanvasTexture;
  rustMetal: THREE.CanvasTexture;
  rustMetalBump: THREE.CanvasTexture;
  rustMetalRough: THREE.CanvasTexture;
  tactileYellow: THREE.CanvasTexture;
  tactileYellowBump: THREE.CanvasTexture;
  flashlightCookie: THREE.CanvasTexture;
  bloodSmear: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  all: THREE.Texture[];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number,
  isColor: boolean,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(
  maxAnisotropy: number,
): ProceduralTextureSet {
  const all: THREE.Texture[] = [];

  // =========================================================================
  // 1. Grimy Water-Stained Poured Concrete (Albedo + Bump + Roughness)
  // =========================================================================
  const cCanvas = document.createElement('canvas');
  cCanvas.width = 512;
  cCanvas.height = 512;
  const cCtx = cCanvas.getContext('2d')!;

  const cBumpCanvas = document.createElement('canvas');
  cBumpCanvas.width = 512;
  cBumpCanvas.height = 512;
  const cbCtx = cBumpCanvas.getContext('2d')!;

  const cRoughCanvas = document.createElement('canvas');
  cRoughCanvas.width = 512;
  cRoughCanvas.height = 512;
  const crCtx = cRoughCanvas.getContext('2d')!;

  cCtx.fillStyle = '#474d4e';
  cCtx.fillRect(0, 0, 512, 512);
  cbCtx.fillStyle = '#808080';
  cbCtx.fillRect(0, 0, 512, 512);
  crCtx.fillStyle = '#dcdcdc'; // Mostly matte concrete
  crCtx.fillRect(0, 0, 512, 512);

  // Aggregate pitting & mottled plaster
  for (let i = 0; i < 8500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const s = 1 + Math.random() * 3.5;
    const v = 42 + Math.floor(Math.random() * 48);
    cCtx.fillStyle = `rgb(${v},${v + 2},${v + 1})`;
    cCtx.fillRect(x, y, s, s);

    const bv = 90 + Math.floor(Math.random() * 75);
    cbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    cbCtx.fillRect(x, y, s, s);
  }

  // Formwork panel seams & tie-rod holes (authentic civil tunnel concrete!)
  cCtx.strokeStyle = 'rgba(18, 22, 23, 0.55)';
  cCtx.lineWidth = 2;
  cbCtx.strokeStyle = '#383838';
  cbCtx.lineWidth = 3;
  for (let y = 0; y < 512; y += 128) {
    cCtx.beginPath();
    cCtx.moveTo(0, y);
    cCtx.lineTo(512, y);
    cCtx.stroke();
    cbCtx.beginPath();
    cbCtx.moveTo(0, y);
    cbCtx.lineTo(512, y);
    cbCtx.stroke();
  }
  for (let x = 0; x < 512; x += 256) {
    cCtx.beginPath();
    cCtx.moveTo(x, 0);
    cCtx.lineTo(x, 512);
    cCtx.stroke();
    cbCtx.beginPath();
    cbCtx.moveTo(x, 0);
    cbCtx.lineTo(x, 512);
    cbCtx.stroke();
  }
  for (let y = 64; y < 512; y += 128) {
    for (let x = 64; x < 512; x += 128) {
      cCtx.fillStyle = 'rgba(16, 18, 20, 0.72)';
      cCtx.beginPath();
      cCtx.arc(x, y, 4.5, 0, Math.PI * 2);
      cCtx.fill();
      cbCtx.fillStyle = '#202020';
      cbCtx.beginPath();
      cbCtx.arc(x, y, 5, 0, Math.PI * 2);
      cbCtx.fill();
    }
  }

  // Vertical water seepage streaks (glossy damp trails on roughness map!)
  for (let i = 0; i < 28; i++) {
    const x = Math.random() * 512;
    const w = 5 + Math.random() * 20;
    const grad = cCtx.createLinearGradient(x, 0, x, 512);
    grad.addColorStop(0, 'rgba(16, 22, 19, 0.62)');
    grad.addColorStop(0.55, 'rgba(26, 32, 29, 0.32)');
    grad.addColorStop(1, 'rgba(12, 16, 15, 0.72)');
    cCtx.fillStyle = grad;
    cCtx.fillRect(x, 0, w, 512);

    const rGrad = crCtx.createLinearGradient(x, 0, x, 512);
    rGrad.addColorStop(0, 'rgba(85, 85, 85, 0.65)');
    rGrad.addColorStop(0.6, 'rgba(145, 145, 145, 0.45)');
    rGrad.addColorStop(1, 'rgba(65, 65, 65, 0.75)');
    crCtx.fillStyle = rGrad;
    crCtx.fillRect(x, 0, w, 512);
  }

  // Hairline structural cracks
  cCtx.strokeStyle = 'rgba(8, 10, 11, 0.78)';
  cCtx.lineWidth = 1.6;
  cbCtx.strokeStyle = '#181818';
  cbCtx.lineWidth = 2.2;
  for (let c = 0; c < 8; c++) {
    let cx = Math.random() * 512;
    let cy = Math.random() * 512;
    cCtx.beginPath();
    cbCtx.beginPath();
    cCtx.moveTo(cx, cy);
    cbCtx.moveTo(cx, cy);
    for (let s = 0; s < 9; s++) {
      cx += (Math.random() - 0.5) * 38;
      cy += (Math.random() - 0.3) * 44;
      cCtx.lineTo(cx, cy);
      cbCtx.lineTo(cx, cy);
    }
    cCtx.stroke();
    cbCtx.stroke();
  }

  const concreteWall = configureTexture(cCanvas, 2, 1, maxAnisotropy, true);
  const concreteBump = configureTexture(cBumpCanvas, 2, 1, maxAnisotropy, false);
  const concreteRough = configureTexture(cRoughCanvas, 2, 1, maxAnisotropy, false);
  all.push(concreteWall, concreteBump, concreteRough);

  // =========================================================================
  // 2. Old Japanese Subway Ceramic Tiles (Running Bond + Grout Bump + Gloss)
  // =========================================================================
  const tCanvas = document.createElement('canvas');
  tCanvas.width = 512;
  tCanvas.height = 512;
  const tCtx = tCanvas.getContext('2d')!;

  const tbCanvas = document.createElement('canvas');
  tbCanvas.width = 512;
  tbCanvas.height = 512;
  const tbCtx = tbCanvas.getContext('2d')!;

  const trCanvas = document.createElement('canvas');
  trCanvas.width = 512;
  trCanvas.height = 512;
  const trCtx = trCanvas.getContext('2d')!;

  // Dark moldy mortar bed
  tCtx.fillStyle = '#202623';
  tCtx.fillRect(0, 0, 512, 512);
  tbCtx.fillStyle = '#252525';
  tbCtx.fillRect(0, 0, 512, 512);
  trCtx.fillStyle = '#ececec'; // Rough grout
  trCtx.fillRect(0, 0, 512, 512);

  const cols = 8;
  const rows = 16;
  const tw = 512 / cols;
  const th = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (tw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const tx = c * tw + offset;
      const ty = r * th;
      const missing = Math.random() < 0.09;
      if (missing) {
        tCtx.fillStyle = '#2b2e2c';
        tCtx.fillRect(tx + 2, ty + 2, tw - 4, th - 4);
        tbCtx.fillStyle = '#383838';
        tbCtx.fillRect(tx + 2, ty + 2, tw - 4, th - 4);
        trCtx.fillStyle = '#e5e5e5';
        trCtx.fillRect(tx + 2, ty + 2, tw - 4, th - 4);
        continue;
      }

      // Line-4 faded dark-green accent stripe along row 5..6
      const isAccentBand = r === 5 || r === 6;
      const base = 112 + Math.floor(Math.random() * 28);
      const grime = r > 11 ? 0.62 : r < 2 ? 0.78 : 0.94;
      if (isAccentBand) {
        tCtx.fillStyle = `rgb(${Math.floor(38 * grime)},${Math.floor(
          74 * grime,
        )},${Math.floor(58 * grime)})`;
      } else {
        tCtx.fillStyle = `rgb(${Math.floor(base * grime)},${Math.floor(
          (base + 10) * grime,
        )},${Math.floor((base + 5) * grime)})`;
      }
      tCtx.fillRect(tx + 2, ty + 2, tw - 4, th - 4);

      // Raised glazed tile in bump map + glossy surface in roughness map
      const tileHeight = 205 + Math.floor(Math.random() * 25);
      tbCtx.fillStyle = `rgb(${tileHeight},${tileHeight},${tileHeight})`;
      tbCtx.fillRect(tx + 3, ty + 3, tw - 6, th - 6);

      const gloss = r > 12 ? 155 : 75 + Math.floor(Math.random() * 35);
      trCtx.fillStyle = `rgb(${gloss},${gloss},${gloss})`;
      trCtx.fillRect(tx + 2, ty + 2, tw - 4, th - 4);

      if (Math.random() < 0.3) {
        tCtx.fillStyle = 'rgba(28, 36, 26, 0.34)';
        tCtx.fillRect(tx + 2, ty + 2, tw - 4, th * 0.48);
        trCtx.fillStyle = 'rgba(180, 180, 180, 0.4)';
        trCtx.fillRect(tx + 2, ty + 2, tw - 4, th * 0.48);
      }
    }
  }
  const subwayTile = configureTexture(tCanvas, 3, 1, maxAnisotropy, true);
  const subwayTileBump = configureTexture(tbCanvas, 3, 1, maxAnisotropy, false);
  const subwayTileRough = configureTexture(trCanvas, 3, 1, maxAnisotropy, false);
  all.push(subwayTile, subwayTileBump, subwayTileRough);

  // =========================================================================
  // 3. Wet Station Slab / Flooded Tunnel Floor (Puddle Roughness Contrast!)
  // =========================================================================
  const fCanvas = document.createElement('canvas');
  fCanvas.width = 512;
  fCanvas.height = 512;
  const fCtx = fCanvas.getContext('2d')!;

  const fbCanvas = document.createElement('canvas');
  fbCanvas.width = 512;
  fbCanvas.height = 512;
  const fbCtx = fbCanvas.getContext('2d')!;

  const frCanvas = document.createElement('canvas');
  frCanvas.width = 512;
  frCanvas.height = 512;
  const frCtx = frCanvas.getContext('2d')!;

  fCtx.fillStyle = '#30363a';
  fCtx.fillRect(0, 0, 512, 512);
  fbCtx.fillStyle = '#909090';
  fbCtx.fillRect(0, 0, 512, 512);
  frCtx.fillStyle = '#c8c8c8'; // Damp matte base
  frCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 34 + Math.floor(Math.random() * 32);
    fCtx.fillStyle = `rgb(${v},${v + 2},${v + 4})`;
    fCtx.fillRect(x, y, 2, 2);

    const bv = 100 + Math.floor(Math.random() * 65);
    fbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    fbCtx.fillRect(x, y, 2, 2);
  }

  // Expansion slab joints
  fCtx.strokeStyle = 'rgba(12, 15, 17, 0.72)';
  fCtx.lineWidth = 3;
  fbCtx.strokeStyle = '#303030';
  fbCtx.lineWidth = 4;
  for (let k = 0; k < 512; k += 128) {
    fCtx.beginPath();
    fCtx.moveTo(0, k);
    fCtx.lineTo(512, k);
    fCtx.moveTo(k, 0);
    fCtx.lineTo(k, 512);
    fCtx.stroke();

    fbCtx.beginPath();
    fbCtx.moveTo(0, k);
    fbCtx.lineTo(512, k);
    fbCtx.moveTo(k, 0);
    fbCtx.lineTo(k, 512);
    fbCtx.stroke();
  }

  // Dark reflective water puddles (mirror-smooth roughness = ~18 in puddle centers!)
  for (let p = 0; p < 16; p++) {
    const px = Math.random() * 512;
    const py = Math.random() * 512;
    const rad = 30 + Math.random() * 72;
    const g = fCtx.createRadialGradient(px, py, 4, px, py, rad);
    g.addColorStop(0, 'rgba(12, 18, 22, 0.78)');
    g.addColorStop(0.7, 'rgba(18, 24, 28, 0.45)');
    g.addColorStop(1, 'rgba(30, 36, 40, 0)');
    fCtx.fillStyle = g;
    fCtx.beginPath();
    fCtx.arc(px, py, rad, 0, Math.PI * 2);
    fCtx.fill();

    const rg = frCtx.createRadialGradient(px, py, 6, px, py, rad);
    rg.addColorStop(0, 'rgba(18, 18, 18, 0.95)');
    rg.addColorStop(0.65, 'rgba(55, 55, 55, 0.7)');
    rg.addColorStop(1, 'rgba(190, 190, 190, 0)');
    frCtx.fillStyle = rg;
    frCtx.beginPath();
    frCtx.arc(px, py, rad, 0, Math.PI * 2);
    frCtx.fill();

    // Smooth water surface flattens floor bump
    const bg = fbCtx.createRadialGradient(px, py, 6, px, py, rad);
    bg.addColorStop(0, 'rgba(140, 140, 140, 0.9)');
    bg.addColorStop(1, 'rgba(140, 140, 140, 0)');
    fbCtx.fillStyle = bg;
    fbCtx.beginPath();
    fbCtx.arc(px, py, rad, 0, Math.PI * 2);
    fbCtx.fill();
  }

  const floodedFloor = configureTexture(fCanvas, 2, 6, maxAnisotropy, true);
  const floodedFloorBump = configureTexture(fbCanvas, 2, 6, maxAnisotropy, false);
  const floodedFloorRough = configureTexture(frCanvas, 2, 6, maxAnisotropy, false);
  all.push(floodedFloor, floodedFloorBump, floodedFloorRough);

  // =========================================================================
  // 4. Corroded Riveted Industrial Steel (Albedo + Bump + Roughness)
  // =========================================================================
  const rCanvas = document.createElement('canvas');
  rCanvas.width = 512;
  rCanvas.height = 512;
  const rCtx = rCanvas.getContext('2d')!;

  const rbCanvas = document.createElement('canvas');
  rbCanvas.width = 512;
  rbCanvas.height = 512;
  const rbCtx = rbCanvas.getContext('2d')!;

  const rrCanvas = document.createElement('canvas');
  rrCanvas.width = 512;
  rrCanvas.height = 512;
  const rrCtx = rrCanvas.getContext('2d')!;

  rCtx.fillStyle = '#3f4244';
  rCtx.fillRect(0, 0, 512, 512);
  rbCtx.fillStyle = '#8a8a8a';
  rbCtx.fillRect(0, 0, 512, 512);
  rrCtx.fillStyle = '#787878'; // Brushed painted steel
  rrCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const w = 2 + Math.random() * 9;
    const h = 2 + Math.random() * 8;
    const rust = Math.random() < 0.36;
    rCtx.fillStyle = rust
      ? `rgba(${86 + Math.random() * 40}, ${38 + Math.random() * 20}, 20, 0.52)`
      : `rgba(52, 56, 58, 0.42)`;
    rCtx.fillRect(x, y, w, h);

    if (rust) {
      rbCtx.fillStyle = 'rgba(70, 70, 70, 0.45)';
      rbCtx.fillRect(x, y, w, h);
      rrCtx.fillStyle = 'rgba(225, 225, 225, 0.72)'; // Rust is very matte
      rrCtx.fillRect(x, y, w, h);
    }
  }

  // Horizontal steel shutter slats / weld seams + rivets
  rCtx.strokeStyle = 'rgba(12, 13, 15, 0.75)';
  rCtx.lineWidth = 3;
  rbCtx.strokeStyle = '#323232';
  rbCtx.lineWidth = 4;
  for (let y = 0; y < 512; y += 64) {
    rCtx.beginPath();
    rCtx.moveTo(0, y);
    rCtx.lineTo(512, y);
    rCtx.stroke();

    rbCtx.beginPath();
    rbCtx.moveTo(0, y);
    rbCtx.lineTo(512, y);
    rbCtx.stroke();

    for (let rx = 24; rx < 512; rx += 64) {
      rCtx.fillStyle = 'rgba(90, 94, 98, 0.8)';
      rCtx.beginPath();
      rCtx.arc(rx, y + 12, 3.5, 0, Math.PI * 2);
      rCtx.fill();

      rbCtx.fillStyle = '#e5e5e5';
      rbCtx.beginPath();
      rbCtx.arc(rx, y + 12, 4, 0, Math.PI * 2);
      rbCtx.fill();
    }
  }

  const rustMetal = configureTexture(rCanvas, 1, 1, maxAnisotropy, true);
  const rustMetalBump = configureTexture(rbCanvas, 1, 1, maxAnisotropy, false);
  const rustMetalRough = configureTexture(rrCanvas, 1, 1, maxAnisotropy, false);
  all.push(rustMetal, rustMetalBump, rustMetalRough);

  // =========================================================================
  // 5. Japanese Station Yellow Tactile Paving (点字ブロック)
  // =========================================================================
  const tyCanvas = document.createElement('canvas');
  tyCanvas.width = 256;
  tyCanvas.height = 256;
  const tyCtx = tyCanvas.getContext('2d')!;

  const tybCanvas = document.createElement('canvas');
  tybCanvas.width = 256;
  tybCanvas.height = 256;
  const tybCtx = tybCanvas.getContext('2d')!;

  tyCtx.fillStyle = '#9c7b1e';
  tyCtx.fillRect(0, 0, 256, 256);
  tybCtx.fillStyle = '#606060';
  tybCtx.fillRect(0, 0, 256, 256);

  // Dirt & scuff wear
  for (let i = 0; i < 1600; i++) {
    tyCtx.fillStyle =
      Math.random() < 0.6 ? 'rgba(25, 22, 16, 0.25)' : 'rgba(180, 150, 50, 0.16)';
    tyCtx.fillRect(Math.random() * 256, Math.random() * 256, 3, 3);
  }
  // Raised Braille warning domes (5x5 grid)
  for (let gx = 26; gx < 256; gx += 51) {
    for (let gy = 26; gy < 256; gy += 51) {
      tyCtx.fillStyle = '#b89427';
      tyCtx.beginPath();
      tyCtx.arc(gx, gy, 11, 0, Math.PI * 2);
      tyCtx.fill();

      tyCtx.strokeStyle = 'rgba(40, 32, 10, 0.55)';
      tyCtx.lineWidth = 2;
      tyCtx.stroke();

      tybCtx.fillStyle = '#ececec';
      tybCtx.beginPath();
      tybCtx.arc(gx, gy, 11, 0, Math.PI * 2);
      tybCtx.fill();
    }
  }

  const tactileYellow = configureTexture(tyCanvas, 1, 24, maxAnisotropy, true);
  const tactileYellowBump = configureTexture(tybCanvas, 1, 24, maxAnisotropy, false);
  all.push(tactileYellow, tactileYellowBump);

  // =========================================================================
  // 6. Flashlight Optical Gobo / Cookie (Realistic Lens Hotspot & Ring)
  // =========================================================================
  const flCanvas = document.createElement('canvas');
  flCanvas.width = 256;
  flCanvas.height = 256;
  const flCtx = flCanvas.getContext('2d')!;
  flCtx.fillStyle = '#000000';
  flCtx.fillRect(0, 0, 256, 256);
  const flGrad = flCtx.createRadialGradient(128, 128, 8, 128, 128, 124);
  flGrad.addColorStop(0, 'rgba(255, 250, 238, 1.0)');
  flGrad.addColorStop(0.28, 'rgba(255, 245, 224, 0.92)');
  flGrad.addColorStop(0.58, 'rgba(235, 226, 206, 0.56)');
  flGrad.addColorStop(0.76, 'rgba(248, 240, 222, 0.54)'); // Subtle outer lens bezel ring!
  flGrad.addColorStop(0.84, 'rgba(180, 172, 156, 0.16)');
  flGrad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
  flCtx.fillStyle = flGrad;
  flCtx.fillRect(0, 0, 256, 256);
  const flashlightCookie = new THREE.CanvasTexture(flCanvas);
  flashlightCookie.colorSpace = THREE.SRGBColorSpace;
  flashlightCookie.needsUpdate = true;
  all.push(flashlightCookie);

  // =========================================================================
  // 7. Blood Smear Decal
  // =========================================================================
  const bCanvas = document.createElement('canvas');
  bCanvas.width = 256;
  bCanvas.height = 256;
  const bCtx = bCanvas.getContext('2d')!;
  bCtx.clearRect(0, 0, 256, 256);
  for (let s = 0; s < 6; s++) {
    const sx = 54 + s * 24;
    const grad = bCtx.createLinearGradient(sx, 16, sx + 16, 242);
    grad.addColorStop(0, 'rgba(110, 10, 12, 0.9)');
    grad.addColorStop(0.6, 'rgba(65, 6, 8, 0.72)');
    grad.addColorStop(1, 'rgba(30, 3, 3, 0)');
    bCtx.fillStyle = grad;
    bCtx.beginPath();
    bCtx.ellipse(sx, 125, 9 + Math.random() * 8, 96, 0.08, 0, Math.PI * 2);
    bCtx.fill();
  }
  const bloodSmear = new THREE.CanvasTexture(bCanvas);
  bloodSmear.colorSpace = THREE.SRGBColorSpace;
  bloodSmear.anisotropy = maxAnisotropy;
  bloodSmear.needsUpdate = true;
  all.push(bloodSmear);

  // =========================================================================
  // 8. Soft Radial Contact Shadow
  // =========================================================================
  const sCanvas = document.createElement('canvas');
  sCanvas.width = 128;
  sCanvas.height = 128;
  const sCtx = sCanvas.getContext('2d')!;
  const sg = sCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
  sg.addColorStop(0, 'rgba(0,0,0,0.88)');
  sg.addColorStop(0.55, 'rgba(0,0,0,0.42)');
  sg.addColorStop(1, 'rgba(0,0,0,0)');
  sCtx.fillStyle = sg;
  sCtx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(sCanvas);
  contactShadow.needsUpdate = true;
  all.push(contactShadow);

  return {
    concreteWall,
    concreteBump,
    concreteRough,
    subwayTile,
    subwayTileBump,
    subwayTileRough,
    floodedFloor,
    floodedFloorBump,
    floodedFloorRough,
    rustMetal,
    rustMetalBump,
    rustMetalRough,
    tactileYellow,
    tactileYellowBump,
    flashlightCookie,
    bloodSmear,
    contactShadow,
    all,
  };
}

export function createSignageTexture(
  jpMain: string,
  subText: string,
  bgColor = '#1b241f',
  fgColor = '#d3d8cf',
  accentColor = '#991b1b',
  allCollector?: THREE.Texture[],
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 192);

  // Accent stripe
  ctx.fillStyle = accentColor;
  ctx.fillRect(0, 0, 512, 20);

  // Water stains & dirt
  for (let i = 0; i < 850; i++) {
    ctx.fillStyle =
      Math.random() < 0.5 ? 'rgba(0,0,0,0.32)' : 'rgba(65,58,40,0.2)';
    ctx.fillRect(
      Math.random() * 512,
      Math.random() * 192,
      2 + Math.random() * 7,
      2 + Math.random() * 5,
    );
  }
  for (let d = 0; d < 10; d++) {
    const dx = Math.random() * 512;
    const grad = ctx.createLinearGradient(dx, 0, dx, 192);
    grad.addColorStop(0, 'rgba(15, 18, 14, 0.55)');
    grad.addColorStop(1, 'rgba(15, 18, 14, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(dx, 0, 6 + Math.random() * 10, 120 + Math.random() * 70);
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 26, 496, 158);

  // Corner mounting rivets
  ctx.fillStyle = '#6b7280';
  for (const [rx, ry] of [
    [20, 38],
    [492, 38],
    [20, 172],
    [492, 172],
  ]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = fgColor;
  ctx.textAlign = 'center';
  ctx.font = 'bold 40px "Noto Sans JP", sans-serif';
  ctx.fillText(jpMain, 256, 102);

  ctx.fillStyle = 'rgba(210, 214, 206, 0.74)';
  ctx.font = '600 20px "IBM Plex Mono", monospace';
  ctx.fillText(subText, 256, 148);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  allCollector?.push(tex);
  return tex;
}

export function createRouteMapTexture(
  allCollector?: THREE.Texture[],
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#cfd3c9';
  ctx.fillRect(0, 0, 512, 256);

  // Vintage frame
  ctx.fillStyle = '#1f2924';
  ctx.fillRect(0, 0, 512, 34);
  ctx.fillStyle = '#e5e7eb';
  ctx.font = 'bold 18px "Noto Sans JP", sans-serif';
  ctx.fillText('旧地下鉄駅 構内案内図 // 1994', 18, 23);

  // Line diagram
  ctx.strokeStyle = '#14532d';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(46, 128);
  ctx.lineTo(466, 128);
  ctx.stroke();

  // Branch loops drawn cleanly
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(115, 128);
  ctx.lineTo(115, 82);
  ctx.lineTo(195, 82);
  ctx.lineTo(195, 128);
  ctx.moveTo(285, 128);
  ctx.lineTo(285, 174);
  ctx.lineTo(375, 174);
  ctx.lineTo(375, 128);
  ctx.stroke();

  const stops = [
    { x: 64, label: '旧改札' },
    { x: 155, label: '配電・ロッカー' },
    { x: 248, label: '駅務室' },
    { x: 340, label: '浸水坑' },
    { x: 438, label: '指令室' },
  ];
  for (const s of stops) {
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(s.x, 128, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#18181b';
    ctx.font = 'bold 13px "Noto Sans JP", sans-serif';
    ctx.fillText(s.label, s.x - 24, 152);
  }

  // Scuff & mold overlay
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = 'rgba(28, 30, 24, 0.16)';
    ctx.fillRect(Math.random() * 512, Math.random() * 256, 3 + Math.random() * 8, 2 + Math.random() * 6);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  allCollector?.push(tex);
  return tex;
}

// === src/game/entities.ts ===
export interface EntityRig {
  group: THREE.Group;
  torsoGroup: THREE.Group;
  neckGroup: THREE.Group;
  headGroup: THREE.Group;
  jawGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftForearm: THREE.Group;
  rightForearm: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  eyeLeft: THREE.Mesh;
  eyeRight: THREE.Mesh;
  eyeMat: THREE.MeshStandardMaterial;
}

export type EntityAnimMode =
  | 'idle'
  | 'stalk'
  | 'rush'
  | 'window_bang'
  | 'jumpscare';

export function createSubwayEntity(
  contactShadowTex: THREE.Texture,
  skinBump?: THREE.Texture,
): EntityRig {
  const group = new THREE.Group();

  const coatMat = new THREE.MeshStandardMaterial({
    color: 0x171a1c,
    bumpMap: skinBump,
    bumpScale: 0.02,
    roughness: 0.94,
    metalness: 0.04,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: 0x2c302e,
    roughness: 0.88,
    metalness: 0.05,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0x877f76,
    bumpMap: skinBump,
    bumpScale: 0.015,
    roughness: 0.48,
    metalness: 0.06,
  });
  const darkFleshMat = new THREE.MeshStandardMaterial({
    color: 0x2a0f12,
    roughness: 0.28,
    metalness: 0.14,
  });
  const metalTagMat = new THREE.MeshStandardMaterial({
    color: 0x6b6052,
    roughness: 0.28,
    metalness: 0.88,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x0b0202,
    emissive: 0xdc2626,
    emissiveIntensity: 1.5,
    roughness: 0.1,
    metalness: 0.2,
  });

  // Ground contact shadow
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 1.7),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    }),
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.02;
  group.add(shadowPlane);

  // Legs + work boots (grounded at y=0)
  const legGeo = new THREE.CylinderGeometry(0.09, 0.065, 0.96, 10);
  const bootGeo = new THREE.BoxGeometry(0.14, 0.12, 0.26);

  const leftLeg = new THREE.Mesh(legGeo, coatMat);
  leftLeg.position.set(-0.17, 0.56, 0);
  leftLeg.castShadow = true;
  group.add(leftLeg);

  const leftBoot = new THREE.Mesh(bootGeo, darkFleshMat);
  leftBoot.position.set(-0.17, 0.06, 0.05);
  group.add(leftBoot);

  const rightLeg = new THREE.Mesh(legGeo, coatMat);
  rightLeg.position.set(0.17, 0.56, 0);
  rightLeg.castShadow = true;
  group.add(rightLeg);

  const rightBoot = new THREE.Mesh(bootGeo, darkFleshMat);
  rightBoot.position.set(0.17, 0.06, 0.05);
  group.add(rightBoot);

  // Torso group with belt, jacket lapels & hunched shoulders
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 1.02, 0);
  group.add(torsoGroup);

  const torsoMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.17, 0.86, 12),
    coatMat,
  );
  torsoMesh.position.y = 0.43;
  torsoMesh.scale.set(1.22, 1, 0.74);
  torsoMesh.castShadow = true;
  torsoGroup.add(torsoMesh);

  // Tattered inner shirt + utility belt
  const innerShirt = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.65, 0.08),
    shirtMat,
  );
  innerShirt.position.set(0, 0.44, 0.14);
  torsoGroup.add(innerShirt);

  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.19, 0.06, 12),
    metalTagMat,
  );
  belt.position.y = 0.1;
  belt.scale.set(1.18, 1, 0.78);
  torsoGroup.add(belt);

  // Jacket lapels
  for (const s of [-1, 1]) {
    const lapel = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.36, 0.04),
      coatMat,
    );
    lapel.position.set(s * 0.11, 0.65, 0.16);
    lapel.rotation.z = s * -0.22;
    torsoGroup.add(lapel);
  }

  // Exposed spine/rib ridges + worker nameplate ("佐伯")
  for (let i = 0; i < 4; i++) {
    const rib = new THREE.Mesh(
      new THREE.TorusGeometry(0.19 - i * 0.014, 0.018, 6, 14, Math.PI * 1.1),
      darkFleshMat,
    );
    rib.position.set(0, 0.28 + i * 0.11, 0.09);
    rib.rotation.x = Math.PI / 2;
    rib.rotation.z = -Math.PI * 0.05;
    torsoGroup.add(rib);
  }

  const badge = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.055, 0.02),
    metalTagMat,
  );
  badge.position.set(-0.14, 0.64, 0.18);
  badge.rotation.z = -0.16;
  torsoGroup.add(badge);

  // Neck + Skull + Gaunt Cheekbones + Unhinged Jaw
  const neckGroup = new THREE.Group();
  neckGroup.position.set(0, 0.84, 0.03);
  torsoGroup.add(neckGroup);

  const neckMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.062, 0.082, 0.26, 10),
    skinMat,
  );
  neckMesh.position.y = 0.12;
  neckGroup.add(neckMesh);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.26, 0.03);
  neckGroup.add(headGroup);

  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(0.185, 16, 14),
    skinMat,
  );
  skull.scale.set(0.82, 1.22, 0.96);
  skull.position.y = 0.1;
  skull.castShadow = true;
  headGroup.add(skull);

  // Gaunt brow ridge & cheekbones
  const brow = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.04, 0.1),
    skinMat,
  );
  brow.position.set(0, 0.18, 0.12);
  headGroup.add(brow);

  // Sunken dark eye sockets + pinpoint glowing pupils
  const socketGeo = new THREE.SphereGeometry(0.05, 10, 10);
  const socketL = new THREE.Mesh(socketGeo, darkFleshMat);
  socketL.position.set(-0.065, 0.13, 0.138);
  socketL.scale.set(1.05, 1.2, 0.55);
  headGroup.add(socketL);

  const socketR = new THREE.Mesh(socketGeo, darkFleshMat);
  socketR.position.set(0.065, 0.13, 0.138);
  socketR.scale.set(1.05, 1.2, 0.55);
  headGroup.add(socketR);

  const pupilGeo = new THREE.SphereGeometry(0.016, 8, 8);
  const eyeLeft = new THREE.Mesh(pupilGeo, eyeMat);
  eyeLeft.position.set(-0.065, 0.13, 0.168);
  headGroup.add(eyeLeft);

  const eyeRight = new THREE.Mesh(pupilGeo, eyeMat);
  eyeRight.position.set(0.065, 0.13, 0.168);
  headGroup.add(eyeRight);

  // Hinged jaw + dark hollow maw
  const jawGroup = new THREE.Group();
  jawGroup.position.set(0, 0.01, 0.03);
  headGroup.add(jawGroup);

  const mouthCavity = new THREE.Mesh(
    new THREE.BoxGeometry(0.125, 0.15, 0.11),
    darkFleshMat,
  );
  mouthCavity.position.set(0, -0.025, 0.09);
  jawGroup.add(mouthCavity);

  const lowerJaw = new THREE.Mesh(
    new THREE.BoxGeometry(0.135, 0.075, 0.16),
    skinMat,
  );
  lowerJaw.position.set(0, -0.075, 0.07);
  jawGroup.add(lowerJaw);

  // Elongated Arms + Torn Sleeve Cuffs + Crooked Claws
  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.3, 0.74, 0);
    torsoGroup.add(shoulder);

    const shoulderCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 8, 8),
      coatMat,
    );
    shoulder.add(shoulderCap);

    const upperArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.058, 0.048, 0.62, 10),
      coatMat,
    );
    upperArm.position.y = -0.29;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const forearm = new THREE.Group();
    forearm.position.set(0, -0.58, 0);
    shoulder.add(forearm);

    const cuff = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.062, 0.1, 8),
      coatMat,
    );
    cuff.position.y = -0.04;
    forearm.add(cuff);

    const lowerMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.028, 0.64, 10),
      skinMat,
    );
    lowerMesh.position.y = -0.32;
    lowerMesh.castShadow = true;
    forearm.add(lowerMesh);

    for (let f = -1; f <= 1; f++) {
      const claw = new THREE.Mesh(
        new THREE.ConeGeometry(0.012, 0.2, 6),
        darkFleshMat,
      );
      claw.position.set(f * 0.026, -0.7, 0.025);
      claw.rotation.x = Math.PI + 0.28;
      forearm.add(claw);
    }

    return { shoulder, forearm };
  };

  const left = buildArm(-1);
  const right = buildArm(1);

  return {
    group,
    torsoGroup,
    neckGroup,
    headGroup,
    jawGroup,
    leftArm: left.shoulder,
    rightArm: right.shoulder,
    leftForearm: left.forearm,
    rightForearm: right.forearm,
    leftLeg,
    rightLeg,
    eyeLeft,
    eyeRight,
    eyeMat,
  };
}

export function animateEntity(
  rig: EntityRig,
  elapsed: number,
  mode: EntityAnimMode,
): void {
  if (mode === 'idle') {
    rig.torsoGroup.rotation.x = 0.08 + Math.sin(elapsed * 1.8) * 0.03;
    rig.neckGroup.rotation.z = Math.sin(elapsed * 0.9) * 0.12;
    rig.headGroup.rotation.z =
      Math.sin(elapsed * 19) > 0.96 ? (Math.random() - 0.5) * 0.7 : 0.15;
    rig.jawGroup.rotation.x = 0.15 + Math.sin(elapsed * 2.1) * 0.08;
    rig.leftArm.rotation.set(0.1, 0, 0.08);
    rig.rightArm.rotation.set(0.1, 0, -0.08);
    rig.leftForearm.rotation.x = -0.35;
    rig.rightForearm.rotation.x = -0.35;
    rig.leftLeg.rotation.x = 0;
    rig.rightLeg.rotation.x = 0;
    rig.eyeMat.emissiveIntensity = 1.2;
  } else if (mode === 'stalk') {
    rig.torsoGroup.rotation.x = 0.18 + Math.sin(elapsed * 5.2) * 0.05;
    const twitch = Math.sin(elapsed * 17.3) > 0.92 ? (Math.random() - 0.5) * 1.1 : 0;
    rig.neckGroup.rotation.z = 0.35 + twitch;
    rig.headGroup.rotation.y = Math.sin(elapsed * 3.1) * 0.25;
    rig.jawGroup.rotation.x = 0.42 + Math.sin(elapsed * 7) * 0.15;
    rig.leftArm.rotation.set(-0.65 + Math.sin(elapsed * 5) * 0.25, 0, 0.15);
    rig.rightArm.rotation.set(-0.75 - Math.sin(elapsed * 5) * 0.25, 0, -0.15);
    rig.leftForearm.rotation.x = -0.5;
    rig.rightForearm.rotation.x = -0.45;
    rig.leftLeg.rotation.x = Math.sin(elapsed * 5.2) * 0.35;
    rig.rightLeg.rotation.x = -Math.sin(elapsed * 5.2) * 0.35;
    rig.eyeMat.emissiveIntensity = 1.9;
  } else if (mode === 'rush') {
    rig.torsoGroup.rotation.x = 0.34 + Math.sin(elapsed * 24) * 0.08;
    rig.neckGroup.rotation.z = (Math.random() - 0.5) * 0.75;
    rig.headGroup.rotation.z = Math.sin(elapsed * 28) * 0.35;
    rig.jawGroup.rotation.x = 0.82 + Math.sin(elapsed * 32) * 0.18;
    rig.leftArm.rotation.set(-1.35 + Math.sin(elapsed * 14) * 0.45, 0, 0.22);
    rig.rightArm.rotation.set(-1.35 - Math.sin(elapsed * 14) * 0.45, 0, -0.22);
    rig.leftForearm.rotation.x = -0.25;
    rig.rightForearm.rotation.x = -0.25;
    rig.leftLeg.rotation.x = Math.sin(elapsed * 13) * 0.65;
    rig.rightLeg.rotation.x = -Math.sin(elapsed * 13) * 0.65;
    rig.eyeMat.emissiveIntensity = 3.2;
  } else if (mode === 'window_bang') {
    rig.torsoGroup.rotation.x = 0.25 + Math.sin(elapsed * 22) * 0.12;
    rig.neckGroup.rotation.z = Math.sin(elapsed * 26) * 0.55;
    rig.jawGroup.rotation.x = 0.95;
    rig.leftArm.rotation.set(-1.45 + Math.sin(elapsed * 20) * 0.5, 0, 0.2);
    rig.rightArm.rotation.set(-1.45 - Math.sin(elapsed * 20) * 0.5, 0, -0.2);
    rig.leftForearm.rotation.x = -0.35;
    rig.rightForearm.rotation.x = -0.35;
    rig.eyeMat.emissiveIntensity = 3.6;
  } else if (mode === 'jumpscare') {
    rig.torsoGroup.rotation.x = 0.12;
    rig.neckGroup.rotation.z = Math.sin(elapsed * 40) * 0.28;
    rig.headGroup.rotation.z = Math.cos(elapsed * 35) * 0.22;
    rig.jawGroup.rotation.x = 1.05;
    rig.leftArm.rotation.set(-1.45, -0.25, 0.35);
    rig.rightArm.rotation.set(-1.45, 0.25, -0.35);
    rig.leftForearm.rotation.x = -0.4;
    rig.rightForearm.rotation.x = -0.4;
    rig.eyeMat.emissiveIntensity = 4.8;
  }
}

export function createTicketGate(
  rustTex: THREE.Texture,
  rustBump?: THREE.Texture,
): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x3b413e,
    map: rustTex,
    bumpMap: rustBump,
    bumpScale: 0.015,
    roughness: 0.65,
    metalness: 0.55,
  });
  const railMat = new THREE.MeshStandardMaterial({
    color: 0x9aa2a6,
    roughness: 0.22,
    metalness: 0.92,
  });
  const lensMat = new THREE.MeshStandardMaterial({
    color: 0x5c0a0a,
    emissive: 0xaa1111,
    emissiveIntensity: 0.9,
    roughness: 0.15,
  });

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 1.62), bodyMat);
  plinth.position.y = 0.04;
  g.add(plinth);

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.86, 1.52), bodyMat);
  base.position.y = 0.51;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.055, 1.58), railMat);
  topRail.position.y = 0.96;
  g.add(topRail);

  const reader = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.22), lensMat);
  reader.position.set(0, 1.0, 0.5);
  g.add(reader);

  const slotBezel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.05), railMat);
  slotBezel.position.set(0, 0.84, 0.77);
  g.add(slotBezel);

  const flap = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.48, 0.035),
    new THREE.MeshStandardMaterial({
      color: 0x8b1e1e,
      roughness: 0.35,
      metalness: 0.2,
    }),
  );
  flap.position.set(0.32, 0.55, 0);
  g.add(flap);

  return g;
}

export function createStationBench(rustTex: THREE.Texture): THREE.Group {
  const g = new THREE.Group();
  const legMat = new THREE.MeshStandardMaterial({
    color: 0x2c3032,
    map: rustTex,
    roughness: 0.78,
    metalness: 0.55,
  });
  const plankMat = new THREE.MeshStandardMaterial({
    color: 0x4b5349,
    roughness: 0.42,
    metalness: 0.08,
  });

  for (const lx of [-0.75, 0.75]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.46), legMat);
    leg.position.set(lx, 0.21, 0);
    leg.castShadow = true;
    g.add(leg);
  }
  for (let i = 0; i < 3; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.05, 0.13), plankMat);
    slat.position.set(0, 0.44, -0.15 + i * 0.15);
    slat.castShadow = true;
    slat.receiveShadow = true;
    g.add(slat);
  }
  // Backrest slats + metal uprights
  for (const bx of [-0.75, 0.75]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.46, 0.05), legMat);
    post.position.set(bx, 0.65, -0.22);
    g.add(post);
  }
  const backSlat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.2, 0.045), plankMat);
  backSlat.position.set(0, 0.78, -0.2);
  g.add(backSlat);
  return g;
}

export function createVendingMachine(rustTex: THREE.Texture): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x3b444a,
    map: rustTex,
    roughness: 0.62,
    metalness: 0.45,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x7c8286,
    roughness: 0.26,
    metalness: 0.85,
  });
  const displayMat = new THREE.MeshStandardMaterial({
    color: 0x9ca3af,
    emissive: 0x67e8f9,
    emissiveIntensity: 0.35,
    roughness: 0.2,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.92, 0.74), bodyMat);
  body.position.y = 0.96;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const windowFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.72, 0.06), trimMat);
  windowFrame.position.set(0, 1.38, 0.36);
  g.add(windowFrame);

  const display = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.62), displayMat);
  display.position.set(0, 1.38, 0.395);
  g.add(display);

  // Sample drink cans behind glass
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      const can = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 0.12, 8),
        new THREE.MeshStandardMaterial({
          color: (c + r) % 2 === 0 ? 0x991b1b : 0x1e40af,
          roughness: 0.3,
          metalness: 0.7,
        }),
      );
      can.position.set(-0.27 + c * 0.18, 1.24 + r * 0.25, 0.37);
      g.add(can);
    }
  }

  // Dispense chute
  const chute = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 0.08), trimMat);
  chute.position.set(0, 0.36, 0.36);
  g.add(chute);

  return g;
}

export function createLockerUnit(rustTex: THREE.Texture, ajar = false): THREE.Group {
  const g = new THREE.Group();
  const lockerMat = new THREE.MeshStandardMaterial({
    color: 0x3b4441,
    map: rustTex,
    roughness: 0.68,
    metalness: 0.55,
  });
  const interiorMat = new THREE.MeshStandardMaterial({
    color: 0x181a1b,
    roughness: 0.9,
    metalness: 0.2,
  });

  // Back & side frame
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.95, 0.52), lockerMat);
  body.position.y = 0.975;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Left door (closed)
  const doorL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.84, 0.04), lockerMat);
  doorL.position.set(-0.22, 0.97, 0.27);
  g.add(doorL);

  if (ajar) {
    // Dark interior recess + ajar right door revealing shelf
    const cavity = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.8, 0.06), interiorMat);
    cavity.position.set(0.22, 0.97, 0.25);
    g.add(cavity);

    const doorR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.84, 0.04), lockerMat);
    doorR.position.set(0.56, 0.97, 0.44);
    doorR.rotation.y = -0.95;
    g.add(doorR);

    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.46), lockerMat);
    shelf.position.set(0.22, 1.05, 0.05);
    g.add(shelf);
  } else {
    const doorR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.84, 0.04), lockerMat);
    doorR.position.set(0.22, 0.97, 0.27);
    g.add(doorR);
  }

  return g;
}

export function createFuseItem(): THREE.Group {
  const g = new THREE.Group();
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xd97706,
    emissiveIntensity: 0.8,
    roughness: 0.2,
    metalness: 0.2,
  });
  const capMat = new THREE.MeshStandardMaterial({
    color: 0xd4a348,
    roughness: 0.22,
    metalness: 0.92,
  });

  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.14, 10), glassMat);
  core.rotation.z = Math.PI / 2;
  core.position.y = 0.035;
  g.add(core);

  for (const s of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.04, 10), capMat);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(s * 0.08, 0.035, 0);
    g.add(cap);
  }
  return g;
}

export function createBarricade(rustTex: THREE.Texture): THREE.Group {
  const g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x33373a,
    map: rustTex,
    roughness: 0.75,
    metalness: 0.6,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0xb45309,
    roughness: 0.55,
    metalness: 0.1,
  });

  for (const sx of [-0.55, 0.55]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.92, 8), frameMat);
    post.position.set(sx, 0.46, 0);
    post.castShadow = true;
    g.add(post);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.42), frameMat);
    foot.position.set(sx, 0.025, 0);
    g.add(foot);
  }
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.18, 0.05), stripeMat);
  topBar.position.set(0, 0.76, 0);
  topBar.castShadow = true;
  g.add(topBar);

  const midBar = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.12, 0.04), frameMat);
  midBar.position.set(0, 0.44, 0);
  g.add(midBar);

  return g;
}

const _archRibCache = new Map<
  number,
  {
    colGeo: THREE.BoxGeometry;
    archGeo: THREE.TubeGeometry;
    concreteMat?: THREE.MeshStandardMaterial;
    steelMat?: THREE.MeshStandardMaterial;
  }
>();

export function createTunnelArchRib(
  spanWidth: number,
  height: number,
  rustTex: THREE.Texture,
  concreteTex: THREE.Texture,
): THREE.Group {
  const g = new THREE.Group();
  let cached = _archRibCache.get(spanWidth);
  if (!cached) {
    const half = spanWidth / 2;
    const colGeo = new THREE.BoxGeometry(0.28, height - 0.8, 0.34);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-(half - 0.14), height - 0.9, 0),
      new THREE.Vector3(-(half * 0.68), height - 0.25, 0),
      new THREE.Vector3(0, height - 0.06, 0),
      new THREE.Vector3(half * 0.68, height - 0.25, 0),
      new THREE.Vector3(half - 0.14, height - 0.9, 0),
    ]);
    const archGeo = new THREE.TubeGeometry(curve, 12, 0.14, 5, false);
    cached = { colGeo, archGeo };
    _archRibCache.set(spanWidth, cached);
  }
  if (!cached.concreteMat) {
    cached.concreteMat = new THREE.MeshStandardMaterial({
      color: 0x3a4042,
      map: concreteTex,
      roughness: 0.92,
      metalness: 0.05,
    });
  }
  if (!cached.steelMat) {
    cached.steelMat = new THREE.MeshStandardMaterial({
      color: 0x2f3335,
      map: rustTex,
      roughness: 0.6,
      metalness: 0.65,
    });
  }

  const half = spanWidth / 2;
  for (const s of [-1, 1]) {
    const col = new THREE.Mesh(cached.colGeo, cached.concreteMat);
    col.position.set(s * (half - 0.14), (height - 0.8) / 2, 0);
    col.receiveShadow = true;
    col.matrixAutoUpdate = false;
    col.updateMatrix();
    g.add(col);
  }

  const arch = new THREE.Mesh(cached.archGeo, cached.steelMat);
  arch.matrixAutoUpdate = false;
  arch.updateMatrix();
  g.add(arch);

  return g;
}

export function createPillarAssembly(
  tileMat: THREE.Material,
  rustTex: THREE.Texture,
): THREE.Group {
  const g = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x262b29,
    map: rustTex,
    roughness: 0.72,
    metalness: 0.45,
  });
  const bandMat = new THREE.MeshStandardMaterial({
    color: 0x166534,
    roughness: 0.45,
    metalness: 0.1,
  });

  const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.35, 0.66), baseMat);
  skirt.position.y = 0.175;
  skirt.receiveShadow = true;
  g.add(skirt);

  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.56, 3.15, 0.56), tileMat);
  shaft.position.y = 1.92;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  g.add(shaft);

  const band = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.16, 0.58), bandMat);
  band.position.y = 2.05;
  g.add(band);

  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.24, 0.7), baseMat);
  cap.position.y = 3.56;
  g.add(cap);

  return g;
}

export function createBreakerBox(rustTex: THREE.Texture): {
  group: THREE.Group;
  leverPivot: THREE.Group;
  ledMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  const boxMat = new THREE.MeshStandardMaterial({
    color: 0x3b423c,
    map: rustTex,
    roughness: 0.65,
    metalness: 0.5,
  });
  const pipeMat = new THREE.MeshStandardMaterial({
    color: 0x5c6062,
    roughness: 0.32,
    metalness: 0.85,
  });
  const ledMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 1.8,
    roughness: 0.2,
  });

  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.95, 0.28), boxMat);
  cabinet.position.y = 1.35;
  cabinet.castShadow = true;
  group.add(cabinet);

  // Conduit pipes down to floor
  const pipeL = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 1.8, 8),
    pipeMat,
  );
  pipeL.position.set(-0.2, 0.9, -0.06);
  group.add(pipeL);

  const pipeR = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 2.4, 8),
    pipeMat,
  );
  pipeR.position.set(0.2, 1.8, -0.06);
  group.add(pipeR);

  const led = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), ledMat);
  led.position.set(-0.18, 1.65, 0.15);
  group.add(led);

  const leverPivot = new THREE.Group();
  leverPivot.position.set(0.22, 1.38, 0.12);
  leverPivot.rotation.x = -0.6;
  group.add(leverPivot);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 0.04), pipeMat);
  arm.position.y = 0.14;
  leverPivot.add(arm);

  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.14, 8),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.5 }),
  );
  handle.rotation.z = Math.PI / 2;
  handle.position.set(0.06, 0.27, 0);
  leverPivot.add(handle);

  return { group, leverPivot, ledMat };
}

export function createShutterGate(
  rustTex: THREE.Texture,
  rustBump?: THREE.Texture,
): {
  group: THREE.Group;
  doorPanel: THREE.Mesh;
} {
  const group = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x26292b,
    roughness: 0.45,
    metalness: 0.8,
  });
  const doorMat = new THREE.MeshStandardMaterial({
    color: 0x45494a,
    map: rustTex,
    bumpMap: rustBump,
    bumpScale: 0.025,
    roughness: 0.72,
    metalness: 0.55,
  });

  const postL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.3, 0.28), frameMat);
  postL.position.set(-1.55, 1.65, 0);
  group.add(postL);

  const postR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.3, 0.28), frameMat);
  postR.position.set(1.55, 1.65, 0);
  group.add(postR);

  const header = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.38, 0.34), frameMat);
  header.position.set(0, 3.25, 0);
  group.add(header);

  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(2.96, 3.05, 0.12), doorMat);
  doorPanel.position.set(0, 1.525, 0);
  doorPanel.castShadow = true;
  doorPanel.receiveShadow = true;
  group.add(doorPanel);

  return { group, doorPanel };
}

export function createSubwayCar(
  rustTex: THREE.Texture,
  contactShadowTex: THREE.Texture,
  rustBump?: THREE.Texture,
): {
  group: THREE.Group;
  interiorLight: THREE.PointLight;
  tubeMat: THREE.MeshStandardMaterial;
  straps: THREE.Group[];
} {
  const group = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({
    color: 0x3b443e,
    map: rustTex,
    bumpMap: rustBump,
    bumpScale: 0.02,
    roughness: 0.65,
    metalness: 0.55,
  });
  const interiorMat = new THREE.MeshStandardMaterial({
    color: 0x52554e,
    roughness: 0.8,
    metalness: 0.1,
  });
  const seatMat = new THREE.MeshStandardMaterial({
    color: 0x5c2320,
    roughness: 0.88,
    metalness: 0.05,
  });
  const poleMat = new THREE.MeshStandardMaterial({
    color: 0xadb4bc,
    roughness: 0.2,
    metalness: 0.92,
  });
  const windowGlassMat = new THREE.MeshStandardMaterial({
    color: 0x73857e,
    roughness: 0.25,
    metalness: 0.05,
    transparent: true,
    opacity: 0.32,
  });

  const length = 14;
  const width = 2.8;
  const height = 2.75;

  // Bogie / Wheel Undercarriage silhouettes + Floor & Roof
  for (const bz of [-4.6, 4.6]) {
    const bogie = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.28, 1.8),
      new THREE.MeshStandardMaterial({ color: 0x1a1c1e, roughness: 0.85, metalness: 0.6 }),
    );
    bogie.position.set(0, -0.14, bz);
    group.add(bogie);
  }

  const floor = new THREE.Mesh(new THREE.BoxGeometry(width, 0.16, length), hullMat);
  floor.position.set(0, 0.08, 0);
  floor.receiveShadow = true;
  group.add(floor);

  const aisleStrip = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.015, length - 0.6),
    new THREE.MeshStandardMaterial({ color: 0x2b302e, roughness: 0.72 }),
  );
  aisleStrip.position.set(0, 0.165, 0);
  group.add(aisleStrip);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(width + 0.12, 0.18, length), hullMat);
  roof.position.set(0, height + 0.09, 0);
  group.add(roof);

  // Side walls with window pillars, metallic window mullions & tinted glass
  for (const side of [-1, 1]) {
    const x = side * (width / 2 - 0.07);
    const lowerWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.05, length), hullMat);
    lowerWall.position.set(x, 0.58, 0);
    lowerWall.receiveShadow = true;
    group.add(lowerWall);

    const upperWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, length), hullMat);
    upperWall.position.set(x, height - 0.25, 0);
    group.add(upperWall);

    // Exterior corrugated rib trim
    const trimBand = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.14, length),
      new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.5, metalness: 0.25 }),
    );
    trimBand.position.set(x, 1.04, 0);
    group.add(trimBand);

    // Window glass strips
    const winGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 1.08, length - 0.6),
      windowGlassMat,
    );
    winGlass.position.set(x, 1.65, 0);
    group.add(winGlass);

    for (let z = -6.4; z <= 6.5; z += 3.2) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.15, 0.36), interiorMat);
      pillar.position.set(x, 1.65, z);
      group.add(pillar);
    }

    // Long bench seat inside + vertical stanchions
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.42, length - 2.2), seatMat);
    seat.position.set(side * (width / 2 - 0.4), 0.37, 0);
    group.add(seat);

    for (const pz of [-4.2, 0, 4.2]) {
      const stanchion = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 2.2, 8),
        poleMat,
      );
      stanchion.position.set(side * 0.72, 1.25, pz);
      group.add(stanchion);
    }
  }

  // Front & Back gangway frames (open 1.5m center doorway matching aisle collider!)
  for (const end of [-1, 1]) {
    const z = end * (length / 2 - 0.08);
    for (const s of [-1, 1]) {
      const sidePanel = new THREE.Mesh(new THREE.BoxGeometry(0.65, height, 0.16), hullMat);
      sidePanel.position.set(s * (width / 2 - 0.325), height / 2 + 0.08, z);
      group.add(sidePanel);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.55, 0.16), hullMat);
    lintel.position.set(0, height - 0.2, z);
    group.add(lintel);
  }

  // Overhead grab poles + hanging straps (tsurikawa)
  const straps: THREE.Group[] = [];
  for (const sx of [-0.58, 0.58]) {
    const rail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, length - 1.5, 8),
      poleMat,
    );
    rail.rotation.x = Math.PI / 2;
    rail.position.set(sx, 2.28, 0);
    group.add(rail);

    for (let sz = -4.5; sz <= 4.5; sz += 1.8) {
      const strapPivot = new THREE.Group();
      strapPivot.position.set(sx, 2.28, sz);
      const cord = new THREE.Mesh(
        new THREE.BoxGeometry(0.02, 0.24, 0.02),
        interiorMat,
      );
      cord.position.y = -0.12;
      strapPivot.add(cord);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.065, 0.014, 6, 12),
        new THREE.MeshStandardMaterial({ color: 0xc2c5ba, roughness: 0.55 }),
      );
      ring.position.y = -0.28;
      strapPivot.add(ring);
      group.add(strapPivot);
      straps.push(strapPivot);
    }
  }

  // Flickering ceiling tube lights
  const tubeMat = new THREE.MeshStandardMaterial({
    color: 0xd1fae5,
    emissive: 0x86efac,
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  for (const tz of [-3.5, 3.5]) {
    const tube = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 1.4), tubeMat);
    tube.position.set(0, height - 0.04, tz);
    group.add(tube);
  }

  const interiorLight = new THREE.PointLight(0x9be6b8, 2.2, 12, 1.7);
  interiorLight.position.set(0, height - 0.25, 0);
  group.add(interiorLight);

  // Subtle shadow under train
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(width + 1.2, length + 1.2),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  group.add(shadow);

  return { group, interiorLight, tubeMat, straps };
}

export function createSecurityDesk(rustTex: THREE.Texture): {
  group: THREE.Group;
  lampLight: THREE.PointLight;
  lampBulbMat: THREE.MeshStandardMaterial;
  crtMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x2f3335,
    map: rustTex,
    roughness: 0.72,
    metalness: 0.45,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x3b2c20,
    roughness: 0.85,
    metalness: 0.05,
  });

  const top = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.07, 0.82), woodMat);
  top.position.y = 0.76;
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  for (const lx of [-0.74, 0.74]) {
    for (const lz of [-0.32, 0.32]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.74, 0.07), metalMat);
      leg.position.set(lx, 0.37, lz);
      group.add(leg);
    }
  }

  // Retro CRT Monitor
  const crtCase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.4, 0.42), metalMat);
  crtCase.position.set(-0.4, 1.0, -0.05);
  group.add(crtCase);

  const crtMat = new THREE.MeshStandardMaterial({
    color: 0x2c4a3e,
    emissive: 0x4ade80,
    emissiveIntensity: 0.55,
    roughness: 0.15,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.28), crtMat);
  screen.position.set(-0.4, 1.01, 0.165);
  group.add(screen);

  // Warm emergency desk lamp ("False Safe Zone" beacon!)
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.04, 10), metalMat);
  lampBase.position.set(0.52, 0.81, -0.15);
  group.add(lampBase);

  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.4, 8), metalMat);
  lampStem.position.set(0.52, 1.01, -0.15);
  group.add(lampStem);

  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.14, 0.16, 12, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0x274032,
      roughness: 0.4,
      metalness: 0.6,
      side: THREE.DoubleSide,
    }),
  );
  lampShade.position.set(0.52, 1.2, -0.08);
  lampShade.rotation.x = 0.25;
  group.add(lampShade);

  const lampBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 2.5,
  });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), lampBulbMat);
  bulb.position.set(0.52, 1.15, -0.08);
  group.add(bulb);

  const lampLight = new THREE.PointLight(0xffb454, 3.4, 8.5, 1.5);
  lampLight.position.set(0.52, 1.12, 0.05);
  group.add(lampLight);

  return { group, lampLight, lampBulbMat, crtMat };
}

export function createSafetyRailing(
  length: number,
  rustTex: THREE.Texture,
  rustBump?: THREE.Texture,
): THREE.Group {
  const g = new THREE.Group();
  const pipeMat = new THREE.MeshStandardMaterial({
    color: 0x454a4d,
    map: rustTex,
    bumpMap: rustBump,
    bumpScale: 0.014,
    roughness: 0.62,
    metalness: 0.65,
  });
  const hazardMat = new THREE.MeshStandardMaterial({
    color: 0xa16207,
    roughness: 0.55,
    metalness: 0.2,
  });

  // Top & mid horizontal steel rails along Z axis
  for (const ry of [0.95, 0.52]) {
    const rail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, length, 8),
      pipeMat,
    );
    rail.rotation.x = Math.PI / 2;
    rail.position.y = ry;
    rail.castShadow = true;
    g.add(rail);
  }

  // Hazard kickplate along bottom edge
  const kick = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.12, length),
    hazardMat,
  );
  kick.position.y = 0.07;
  g.add(kick);

  // Vertical posts every ~1.6m
  const postCount = Math.max(2, Math.round(length / 1.6) + 1);
  for (let i = 0; i < postCount; i++) {
    const pz = -length / 2 + (length * i) / (postCount - 1);
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 1.0, 8),
      pipeMat,
    );
    post.position.set(0, 0.5, pz);
    post.castShadow = true;
    g.add(post);

    const flange = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.03, 0.11),
      pipeMat,
    );
    flange.position.set(0, 0.015, pz);
    g.add(flange);
  }

  return g;
}

export function createOfficeSecurityDoor(
  rustTex: THREE.Texture,
  rustBump?: THREE.Texture,
): {
  doorPanel: THREE.Group;
  buttonGroup: THREE.Group;
  ledMat: THREE.MeshStandardMaterial;
} {
  const doorPanel = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x3b4240,
    map: rustTex,
    bumpMap: rustBump,
    bumpScale: 0.02,
    roughness: 0.58,
    metalness: 0.68,
  });
  const hazardMat = new THREE.MeshStandardMaterial({
    color: 0x991b1b,
    roughness: 0.55,
    metalness: 0.25,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x7c938a,
    roughness: 0.22,
    metalness: 0.05,
    transparent: true,
    opacity: 0.36,
  });

  // Left & right steel leaf sections around narrow eye-level viewport window
  const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.42, 0.14), steelMat);
  leftLeaf.position.set(-0.54, 1.21, 0);
  leftLeaf.castShadow = true;
  doorPanel.add(leftLeaf);

  const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.42, 0.14), steelMat);
  rightLeaf.position.set(0.54, 1.21, 0);
  rightLeaf.castShadow = true;
  doorPanel.add(rightLeaf);

  const lowerMid = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.32, 0.14), steelMat);
  lowerMid.position.set(0, 0.66, 0);
  doorPanel.add(lowerMid);

  const upperMid = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.5, 0.14), steelMat);
  upperMid.position.set(0, 2.17, 0);
  doorPanel.add(upperMid);

  const viewport = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.6, 0.04), glassMat);
  viewport.position.set(0, 1.62, 0);
  doorPanel.add(viewport);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.14, 0.15), hazardMat);
  stripe.position.set(0, 0.25, 0);
  doorPanel.add(stripe);

  // Interior Emergency Lock Button Panel
  const buttonGroup = new THREE.Group();
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.38, 0.1), steelMat);
  buttonGroup.add(housing);

  const ledMat = new THREE.MeshStandardMaterial({
    color: 0x52525b,
    emissive: 0x27272a,
    emissiveIntensity: 0.4,
    roughness: 0.2,
  });
  const btnMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 12), ledMat);
  btnMesh.rotation.x = Math.PI / 2;
  btnMesh.position.set(0, -0.04, 0.06);
  buttonGroup.add(btnMesh);

  return { doorPanel, buttonGroup, ledMat };
}

export function createKeyItem(): THREE.Group {
  const g = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd9a441,
    emissive: 0x785312,
    emissiveIntensity: 0.4,
    roughness: 0.25,
    metalness: 0.92,
  });

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.008, 6, 14), brassMat);
  ring.rotation.x = Math.PI / 2;
  g.add(ring);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.14, 6), brassMat);
  shaft.rotation.z = Math.PI / 2;
  shaft.position.set(0.11, 0, 0);
  g.add(shaft);

  const teeth = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.006, 0.03), brassMat);
  teeth.position.set(0.16, 0, 0.015);
  g.add(teeth);

  const tag = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.01, 0.045),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.6 }),
  );
  tag.position.set(-0.07, 0.005, 0);
  g.add(tag);

  return g;
}

export function createTapeItem(): THREE.Group {
  const g = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.5,
    metalness: 0.2,
  });
  const labelMat = new THREE.MeshStandardMaterial({
    color: 0xd6d3d1,
    emissive: 0x521212,
    emissiveIntensity: 0.35,
    roughness: 0.7,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.032, 0.12), shellMat);
  body.position.y = 0.016;
  g.add(body);

  const label = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.004, 0.06), labelMat);
  label.position.set(0, 0.034, -0.01);
  g.add(label);

  const spoolL = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.036, 10),
    new THREE.MeshStandardMaterial({ color: 0x71717a, roughness: 0.4 }),
  );
  spoolL.position.set(-0.045, 0.018, 0.025);
  g.add(spoolL);

  const spoolR = spoolL.clone();
  spoolR.position.set(0.045, 0.018, 0.025);
  g.add(spoolR);

  return g;
}

export function createBatteryItem(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.14, 10),
    new THREE.MeshStandardMaterial({
      color: 0x14532d,
      emissive: 0x15803d,
      emissiveIntensity: 0.5,
      roughness: 0.35,
      metalness: 0.5,
    }),
  );
  body.position.y = 0.07;
  g.add(body);

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.03, 10),
    new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      roughness: 0.2,
      metalness: 0.9,
    }),
  );
  cap.position.y = 0.145;
  g.add(cap);

  const nub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.012, 8),
    cap.material,
  );
  nub.position.y = 0.165;
  g.add(nub);

  return g;
}

export function createElevatorExit(rustTex: THREE.Texture): {
  group: THREE.Group;
  leftDoor: THREE.Mesh;
  rightDoor: THREE.Mesh;
  statusLight: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x33373a,
    map: rustTex,
    roughness: 0.5,
    metalness: 0.7,
  });
  const doorMat = new THREE.MeshStandardMaterial({
    color: 0x52585c,
    map: rustTex,
    roughness: 0.38,
    metalness: 0.8,
  });

  const postL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.2, 0.5), frameMat);
  postL.position.set(-1.35, 1.6, 0);
  group.add(postL);

  const postR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.2, 0.5), frameMat);
  postR.position.set(1.35, 1.6, 0);
  group.add(postR);

  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.7, 0.5), frameMat);
  topBeam.position.set(0, 2.85, 0);
  group.add(topBeam);

  // Doors start CLOSED until player summons lift
  const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.5, 0.1), doorMat);
  leftDoor.position.set(-0.56, 1.25, 0.05);
  group.add(leftDoor);

  const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(1.12, 2.5, 0.1), doorMat);
  rightDoor.position.set(0.56, 1.25, 0.05);
  group.add(rightDoor);

  // Cabin interior behind doors
  const cabinBack = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.8, 0.2), frameMat);
  cabinBack.position.set(0, 1.4, -2.2);
  group.add(cabinBack);

  const cabinSideL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.8, 2.4), frameMat);
  cabinSideL.position.set(-1.25, 1.4, -1.1);
  group.add(cabinSideL);

  const cabinSideR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.8, 2.4), frameMat);
  cabinSideR.position.set(1.25, 1.4, -1.1);
  group.add(cabinSideR);

  const statusLight = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 2.0,
  });
  const buttonBox = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.32, 0.12), frameMat);
  buttonBox.position.set(1.35, 1.25, 0.28);
  group.add(buttonBox);

  const btn = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), statusLight);
  btn.position.set(1.35, 1.3, 0.35);
  group.add(btn);

  return { group, leftDoor, rightDoor, statusLight };
}

// === src/game/world.ts ===
export const TRUTH_LOGS: Record<string, TruthLog> = {
  log0: {
    id: 'log0',
    sector: 1,
    title: '記録00：美咲のボイスメモ（失踪前夜）',
    timestamp: '2024/11/14 23:18',
    body: '「兄さんへ。もし私が戻らなかったら旧地下鉄の廃駅を探して。1994年の封鎖事件で消えた保線主任・佐伯さんの家族から『あの日、駅ごと埋められた』と証言を得た。改札の先に降りる。」',
  },
  log1: {
    id: 'log1',
    sector: 1,
    title: '記録01：保線主任・佐伯の日誌（1994.11.03）',
    timestamp: '1994/11/03 01:42',
    body: '「地下区画の試掘坑が地下空洞に抜けてから、ホームの暗がりに“異常に背の高い男”が立つようになった。……待て、あの作業服の胸札、俺の名前が刻まれている。光に反応して背後に回り込む。」',
  },
  log_east: {
    id: 'log_east',
    sector: 1,
    title: '記録01B：東側信号所の取材メモ',
    timestamp: '2024/11/15 00:08',
    body: '「線路上を仮設板で渡った先の信号所。壁に1994年11月14日の強制封鎖時刻表が貼られている。上層部は最初から作業員を助ける気がなかったんだ……誰かが線路越しにこちらを見ている。」',
  },
  log_train: {
    id: 'log_train',
    sector: 2,
    title: '記録02：放置車両・乗務員の遺留メモ',
    timestamp: '1994/11/06 00:55',
    body: '「停電で緊急停車した瞬間、連結扉の向こうから湿った爪音と美咲のカメラと同じ型のシャッター音が聞こえた。車内を抜けて駅務室へ逃げ込めば安全だと誰かが叫んでいたが、誰も戻らなかった。」',
  },
  log2: {
    id: 'log2',
    sector: 2,
    title: '記録03：駅務室 緊急無線ログ',
    timestamp: '1994/11/08 02:19',
    body: '「指令室へ通じる浸水区画を封鎖した。駅務室は明るくて安全だと思っていた。……違う。監視ガラスの向こうで、佐伯が首を180度折ってこちらを見ている。電球が割れる音がした。」',
  },
  log3: {
    id: 'log3',
    sector: 3,
    title: '記録04：浸水区画・美咲の走り書きメモ',
    timestamp: '2024/11/15 00:41',
    body: '「足首まで濁った水が溜まっている。暗闇の奥から私の名前を呼ぶ声がするけれど、あれは人間の声帯じゃない。電池が切れそうだ。指令室まであと少し……誰かこの記録を地上へ持って帰って。」',
  },
  log_substation: {
    id: 'log_substation',
    sector: 4,
    title: '記録04B：変電所点検日誌（1994.11.09）',
    timestamp: '1994/11/09 02:48',
    body: '「西側の試掘坑道で地鳴りが続いてから、変電機器の遮断器が勝手に落ちる。東の補助変電制御室にあるブレーカーを入れ直さない限り、先の試掘連絡坑道の隔壁は開かない……暗がりの試掘坑の奥で、誰かがしゃがんでこちらを見ていた。」',
  },
  log_misaki_bag: {
    id: 'log_misaki_bag',
    sector: 4,
    title: '記録04C：美咲のカメラバッグ遺留メモ',
    timestamp: '2024/11/15 01:04',
    body: '「バッテリーが切れそうで予備の電池をここに残した。試掘坑の突き当たりには、1994年の工事道具がそのまま錆び付いて残っている。……後ろから湿った呼吸音がする。指令室まであと少し、絶対に逃げる。」',
  },
  log_excavation: {
    id: 'log_excavation',
    sector: 4,
    title: '記録04D：試掘坑道 作業班長の手記',
    timestamp: '1994/11/14 03:15',
    body: '「上層部は試掘坑の先で“あれ”に遭遇した俺たちごと、コンクリートで生き埋めにして隠蔽する気だ。佐伯主任が止めに指令室へ向かったが、戻ってきた時にはもう背丈も顔も人ではなかった。」',
  },
  log_bunker: {
    id: 'log_bunker',
    sector: 5,
    title: '記録05：指令室・緊急脱出手順書',
    timestamp: '1994/11/12 03:30',
    body: '「機密テープを持ち出すと全区画の封鎖警報が作動し、脱出通路の隔離シャッターが降下する。壁面の赤灯スイッチで迂回解除するか、左手の保守ダクトへ回り込め。通路右手の高圧蒸気バルブで追跡を足止めできる。」',
  },
  log_escape_cam: {
    id: 'log_escape_cam',
    sector: 5,
    title: '記録05B：予備発電室・監視カメラ点検記録',
    timestamp: '1994/11/14 03:52',
    body: '「機密テープを抜き取れば必ず全区画の封鎖サイレンが鳴り響く。非常リフトの到着を待つ間に佐伯が距離を詰めてくるが、延長された脱出通路の蒸気バルブと迂回ダクトを使い切れば地上へ逃げ切れるはずだ。」',
  },
  final_tape: {
    id: 'final_tape',
    sector: 5,
    title: '記録06：旧地下鉄駅 事故隠蔽極秘テープ（真相）',
    timestamp: '1994/11/14 04:00',
    body: '「旧駅区画封鎖完了。生存者なし（公式記録上）。地下空洞の異常に同化した元主任・佐伯および関係者は指令室奥に隔離。……テープ末尾に美咲の声：『兄さん、逃げて！非常リフトを呼んで！』」',
  },
};

export const TOTAL_LOGS_COUNT = Object.keys(TRUTH_LOGS).length;

export function getEndingTier(collectedCount: number): EndingTier {
  if (collectedCount >= TOTAL_LOGS_COUNT) return 'complete';
  if (collectedCount >= 7) return 'truth';
  return 'normal';
}

export const INTRO_STORY_CARDS: StoryCard[] = [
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
];

export const ENDING_ARCHIVES: Record<
  EndingTier,
  {
    code: string;
    label: string;
    title: string;
    summary: string;
    accentClass: string;
    borderClass: string;
    cards: StoryCard[];
  }
> = {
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
};

export interface FlickerLight {
  light: THREE.PointLight;
  bulbMat: THREE.MeshStandardMaterial;
  baseIntensity: number;
  seed: number;
  origColorHex: number;
  z: number;
  broken?: boolean;
  emergencyRed?: boolean;
}

export interface VirtualPointLight {
  source: THREE.PointLight;
  x: number;
  y: number;
  z: number;
}

export interface WorldHandles {
  colliders: ColliderBox[];
  interactables: InteractableObject[];
  flickerLights: FlickerLight[];
  virtualLights: VirtualPointLight[];
  shutter1: { group: THREE.Group; doorPanel: THREE.Mesh; collider: ColliderBox; open: boolean };
  door2: { group: THREE.Group; doorPanel: THREE.Mesh; collider: ColliderBox; open: boolean };
  door3: { group: THREE.Group; doorPanel: THREE.Mesh; collider: ColliderBox; open: boolean };
  door4: { group: THREE.Group; doorPanel: THREE.Mesh; collider: ColliderBox; open: boolean };
  s5EntryGate: { group: THREE.Group; doorPanel: THREE.Mesh; collider: ColliderBox; open: boolean };
  shutter4: { group: THREE.Group; doorPanel: THREE.Mesh; collider: ColliderBox; open: boolean };
  escapeGate: { group: THREE.Group; doorPanel: THREE.Mesh; collider: ColliderBox; open: boolean };
  steamValve: {
    wheelPivot: THREE.Group;
    steamCloud: THREE.Group;
    steamMat: THREE.MeshBasicMaterial;
    used: boolean;
  };
  escapeSwitch: {
    leverPivot: THREE.Group;
    ledMat: THREE.MeshStandardMaterial;
    pulled: boolean;
  };
  breaker: { leverPivot: THREE.Group; ledMat: THREE.MeshStandardMaterial; pulled: boolean };
  substationBreaker: { leverPivot: THREE.Group; ledMat: THREE.MeshStandardMaterial; pulled: boolean };
  officeDoor: {
    doorPanel: THREE.Group;
    collider: ColliderBox;
    ledMat: THREE.MeshStandardMaterial;
    closed: boolean;
  };
  officeLamp: { light: THREE.PointLight; bulbMat: THREE.MeshStandardMaterial; crtMat: THREE.MeshStandardMaterial; shattered: boolean };
  subwayCar: { interiorLight: THREE.PointLight; tubeMat: THREE.MeshStandardMaterial; straps: THREE.Group[] };
  elevator: {
    group: THREE.Group;
    leftDoor: THREE.Mesh;
    rightDoor: THREE.Mesh;
    statusLight: THREE.MeshStandardMaterial;
    doorCollider: ColliderBox;
    waiting: boolean;
    arrived: boolean;
    closing: boolean;
  };
  sirenLights: THREE.PointLight[];
  dispose: () => void;
}

export function buildSubwayWorld(
  scene: THREE.Scene,
  textures: ProceduralTextureSet,
  callbacks: {
    onPickupFuse: () => void;
    onPullBreaker: () => void;
    onPickupKey: () => void;
    onToggleOfficeDoor: () => void;
    onOpenDoor2: () => void;
    onOpenDoor3: () => void;
    onPullSubstationBreaker: () => void;
    onOpenDoor4: () => void;
    onPickupLog: (logId: string) => void;
    onPickupBattery: (id: string, obj: THREE.Object3D) => void;
    onPickupFinalTape: () => void;
    onPullSteamValve: () => void;
    onPullEscapeSwitch: () => void;
    onTriggerElevator: () => void;
  },
): WorldHandles {
  const colliders: ColliderBox[] = [];
  const interactables: InteractableObject[] = [];
  const flickerLights: FlickerLight[] = [];
  const virtualLights: VirtualPointLight[] = [];
  const sirenLights: THREE.PointLight[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const track = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // Shared PBR Materials with paired Roughness Maps
  const wallMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.concreteWall,
      roughnessMap: textures.concreteRough,
      roughness: 0.92,
      metalness: 0.04,
    }),
  );
  const tileMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.subwayTile,
      bumpMap: textures.subwayTileBump,
      bumpScale: 0.022,
      roughnessMap: textures.subwayTileRough,
      roughness: 0.85,
      metalness: 0.06,
    }),
  );
  const floorMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.floodedFloor,
      roughnessMap: textures.floodedFloorRough,
      roughness: 0.88,
      metalness: 0.1,
    }),
  );
  const wetFloorMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.floodedFloor,
      roughnessMap: textures.floodedFloorRough,
      color: 0xa6bac2,
      roughness: 0.42,
      metalness: 0.22,
    }),
  );
  const ceilingMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.concreteWall,
      color: 0x2a2e30,
      roughness: 0.96,
      metalness: 0.05,
    }),
  );
  const rustMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.rustMetal,
      bumpMap: textures.rustMetalBump,
      bumpScale: 0.024,
      roughnessMap: textures.rustMetalRough,
      roughness: 0.78,
      metalness: 0.62,
    }),
  );
  const tactileMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.tactileYellow,
      bumpMap: textures.tactileYellowBump,
      bumpScale: 0.025,
      roughness: 0.72,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const glassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x8ea49c,
      roughness: 0.16,
      metalness: 0.05,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    }),
  );

  // Shared static geometries for repeated fixtures/decals
  const lampHousingGeo = track(new THREE.BoxGeometry(0.32, 0.09, 1.24));
  const lampGuardGeo = track(new THREE.BoxGeometry(0.24, 0.08, 1.12));
  const lampBulbGeo = track(new THREE.BoxGeometry(0.16, 0.045, 1.04));
  const signPlaneGeo = track(new THREE.PlaneGeometry(2.4, 0.9));
  const decalPlaneGeo = track(new THREE.PlaneGeometry(1, 1));

  const addBox = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    solidId?: string,
    receiveShadow = true,
  ): { mesh: THREE.Mesh; collider?: ColliderBox } => {
    const geo = track(new THREE.BoxGeometry(w, h, d));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = receiveShadow;
    mesh.castShadow = h > 1.0 && w < 8 && d < 8;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    scene.add(mesh);

    let collider: ColliderBox | undefined;
    if (solidId !== undefined) {
      collider = {
        id: solidId || undefined,
        minX: x - w / 2,
        maxX: x + w / 2,
        minZ: z - d / 2,
        maxZ: z + d / 2,
        active: true,
      };
      colliders.push(collider);
    }
    return { mesh, collider };
  };

  const addCeilingBeam = (x: number, z: number, width: number, y = 3.46) => {
    addBox(x, y, z, width, 0.28, 0.32, wallMat);
  };

  const addCeilingLamp = (
    x: number,
    z: number,
    colorHex = 0xa7f3d0,
    intensity = 2.0,
    distance = 13,
    seed = Math.random() * 100,
    y = 3.52,
  ) => {
    const housing = new THREE.Mesh(lampHousingGeo, rustMat);
    housing.position.set(x, y, z);
    housing.matrixAutoUpdate = false;
    housing.updateMatrix();
    scene.add(housing);

    // Wire guard frame around industrial tube
    const guard = new THREE.Mesh(lampGuardGeo, rustMat);
    guard.position.set(x, y - 0.04, z);
    guard.matrixAutoUpdate = false;
    guard.updateMatrix();
    scene.add(guard);

    const bulbMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 1.25,
      }),
    );
    const bulb = new THREE.Mesh(lampBulbGeo, bulbMat);
    bulb.position.set(x, y - 0.06, z);
    bulb.matrixAutoUpdate = false;
    bulb.updateMatrix();
    scene.add(bulb);

    const effectiveIntensity = intensity * 1.15;
    const light = new THREE.PointLight(
      colorHex,
      effectiveIntensity,
      distance + 2.5,
      1.45,
    );
    light.position.set(x, y - 0.25, z);
    virtualLights.push({
      source: light,
      x,
      y: y - 0.25,
      z,
    });

    flickerLights.push({
      light,
      bulbMat,
      baseIntensity: effectiveIntensity,
      seed,
      origColorHex: colorHex,
      z,
    });
    return light;
  };

  const addSign = (
    x: number,
    y: number,
    z: number,
    rotY: number,
    jp: string,
    sub: string,
    accent = '#991b1b',
  ) => {
    const tex = createSignageTexture(jp, sub, '#18201b', '#d4d9d0', accent, textures.all);
    const mat = trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 }));
    const mesh = new THREE.Mesh(signPlaneGeo, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    scene.add(mesh);
  };

  const addBloodDecal = (x: number, y: number, z: number, rotX: number, rotY: number, scale = 1.6) => {
    const mat = trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.bloodSmear,
        transparent: true,
        depthWrite: false,
        roughness: 0.24,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    const mesh = new THREE.Mesh(decalPlaneGeo, mat);
    mesh.scale.set(scale, scale, 1);
    mesh.position.set(x, y, z);
    mesh.rotation.x = rotX;
    mesh.rotation.y = rotY;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    scene.add(mesh);
  };

  const addBatteryPickup = (id: string, x: number, y: number, z: number, label = '[E] 予備バッテリーを拾う') => {
    const bat = createBatteryItem();
    bat.position.set(x, y, z);
    scene.add(bat);
    interactables.push({
      id,
      prompt: label,
      position: new THREE.Vector3(x, y + 0.15, z),
      radius: 2.3,
      mesh: bat,
      enabled: true,
      onInteract: () => {
        callbacks.onPickupBattery(id, bat);
      },
    });
  };

  // =========================================================================
  // SECTOR 1: 旧ホーム・改札区画 + 西側ロッカー/配電棟 + 東側信号ホーム (z: +10 to -32)
  // =========================================================================
  // Ticket concourse floor (z: +2.2 to +11.0, full width) + Main Platform floor (x: -4.8 to +2.1, leaving sunken track pit open!)
  addBox(0.4, -0.1, 6.6, 10.6, 0.2, 8.8, floorMat);
  addBox(-1.35, -0.1, -15.4, 6.9, 0.2, 35.2, floorMat);
  addBox(0, 3.7, -11, 12, 0.2, 44, ceilingMat);

  // Tactile Yellow Platform Edge Strip (点字ブロック along x = +1.55)
  const tactileStrip = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.45, 34)),
    tactileMat,
  );
  tactileStrip.rotation.x = -Math.PI / 2;
  tactileStrip.position.set(1.55, 0.012, -15);
  tactileStrip.receiveShadow = true;
  scene.add(tactileStrip);

  // Structural Concrete Ceiling Cross-Beams & Overhead Cable Tray
  for (const bz of [6, 0, -6, -12, -18, -24, -30]) {
    addCeilingBeam(0, bz, 11);
  }
  addBox(-1.6, 3.35, -11, 0.42, 0.08, 40, rustMat); // Overhead cable tray

  // Entrance back wall (z = +10.2) + Station Route Map Board
  addBox(0, 1.8, 10.2, 11, 3.8, 0.4, tileMat, 's1_back');
  const routeTex = createRouteMapTexture(textures.all);
  const routeMap = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.6, 1.3)),
    trackMat(new THREE.MeshStandardMaterial({ map: routeTex, roughness: 0.48 })),
  );
  routeMap.position.set(2.8, 1.75, 9.96);
  routeMap.rotation.y = Math.PI;
  scene.add(routeMap);

  // Right outer wall (where East Signal Platform does not open: z +10..-10 & z -28..-32)
  addBox(5.6, 1.8, 0.1, 0.4, 3.8, 20.6, wallMat, 's1_right_n');
  addBox(5.6, 1.8, -30.1, 0.4, 3.8, 4.4, wallMat, 's1_right_s');

  // Sunken Track pit floor & rusted rails (x: +2.1 to +5.4, y = -0.85)
  addBox(3.75, -0.85, -15, 3.4, 0.2, 36, floorMat);
  for (const rx of [2.9, 4.3]) {
    addBox(rx, -0.68, -15, 0.1, 0.12, 34, rustMat);
  }
  for (let tz = 1.5; tz >= -30; tz -= 1.1) {
    addBox(3.6, -0.74, tz, 2.2, 0.08, 0.25, wallMat);
  }
  // Vertical platform concrete pit face walls so no floating gap exists
  addBox(2.05, -0.45, -15, 0.12, 0.72, 34.4, wallMat);
  addBox(3.8, -0.45, 2.2, 3.6, 0.72, 0.14, wallMat);

  // Visible Steel Safety Railings along all Platform Edges (NO invisible walls!)
  const railN = createSafetyRailing(15.4, textures.rustMetal, textures.rustMetalBump);
  railN.position.set(2.02, 0, -5.5);
  scene.add(railN);
  colliders.push({
    id: 'platform_edge_n',
    minX: 1.94,
    maxX: 2.14,
    minZ: -13.2,
    maxZ: 2.2,
    active: true,
  });

  const railS = createSafetyRailing(16.2, textures.rustMetal, textures.rustMetalBump);
  railS.position.set(2.02, 0, -23.9);
  scene.add(railS);
  colliders.push({
    id: 'platform_edge_s',
    minX: 1.94,
    maxX: 2.14,
    minZ: -32.0,
    maxZ: -15.8,
    active: true,
  });

  // Concourse railing over north end of track pit (x: +2.02 to +5.5, z = +2.2)
  const railConcourse = createSafetyRailing(3.45, textures.rustMetal, textures.rustMetalBump);
  railConcourse.rotation.y = Math.PI / 2;
  railConcourse.position.set(3.75, 0, 2.2);
  scene.add(railConcourse);
  colliders.push({
    id: 'concourse_pit_rail',
    minX: 2.02,
    maxX: 5.5,
    minZ: 2.1,
    maxZ: 2.3,
    active: true,
  });

  // Track Crossing Bridge (z: -13.2 to -15.8, x: 1.9 to 5.7)
  addBox(3.8, -0.04, -14.5, 4.0, 0.1, 2.5, rustMat);
  addBox(3.8, 0.48, -13.2, 3.6, 0.9, 0.12, rustMat, 'bridge_rail_n');
  addBox(3.8, 0.48, -15.8, 3.6, 0.9, 0.12, rustMat, 'bridge_rail_s');

  // East Signal Platform Branch (x: +5.5 to +9.3, z: -10.0 to -28.0)
  addBox(7.4, -0.1, -19.0, 4.0, 0.2, 18.4, floorMat);
  addBox(7.4, 3.7, -19.0, 4.0, 0.2, 18.4, ceilingMat);
  addBox(9.4, 1.8, -19.0, 0.4, 3.8, 18.4, wallMat, 'east_outer');
  addBox(7.45, 1.8, -10.0, 4.0, 3.8, 0.4, tileMat, 'east_n');
  addBox(7.45, 1.8, -28.0, 4.0, 3.8, 0.4, tileMat, 'east_s');
  addBox(5.42, -0.45, -19.0, 0.12, 0.72, 18.0, wallMat);

  const eastRailN = createSafetyRailing(3.2, textures.rustMetal, textures.rustMetalBump);
  eastRailN.position.set(5.45, 0, -11.6);
  scene.add(eastRailN);
  colliders.push({
    id: 'east_curb_n',
    minX: 5.36,
    maxX: 5.54,
    minZ: -13.2,
    maxZ: -10.0,
    active: true,
  });

  const eastRailS = createSafetyRailing(12.2, textures.rustMetal, textures.rustMetalBump);
  eastRailS.position.set(5.45, 0, -21.9);
  scene.add(eastRailS);
  colliders.push({
    id: 'east_curb_s',
    minX: 5.36,
    maxX: 5.54,
    minZ: -28.0,
    maxZ: -15.8,
    active: true,
  });
  addCeilingLamp(7.4, -19.0, 0xfbbf24, 1.5, 10, 4.2);
  addSign(5.85, 2.25, -14.5, -Math.PI / 2, '東側信号所・仮設連絡橋', 'EAST SIGNAL PLATFORM', '#9a5b25');

  const eastBench = createStationBench(textures.rustMetal);
  eastBench.position.set(8.65, 0, -17.5);
  eastBench.rotation.y = -Math.PI / 2;
  scene.add(eastBench);
  colliders.push({ minX: 8.2, maxX: 9.1, minZ: -18.5, maxZ: -16.5, active: true });

  addBox(8.3, 0.35, -24.5, 0.9, 0.7, 1.2, rustMat, 'east_crate');
  const logEastMesh = createTapeItem();
  logEastMesh.position.set(8.3, 0.71, -24.2);
  logEastMesh.rotation.y = -0.4;
  scene.add(logEastMesh);
  interactables.push({
    id: 'log_east',
    prompt: '[E] 東側信号所の取材メモ(01B)を再生',
    position: new THREE.Vector3(8.3, 0.85, -24.2),
    radius: 2.3,
    mesh: logEastMesh,
    enabled: true,
    onInteract: () => {
      logEastMesh.visible = false;
      callbacks.onPickupLog('log_east');
    },
  });
  addBatteryPickup('battery_s1', 8.3, 0.71, -24.85);

  // Left Wall of Main Platform (x = -4.6) with TWO West Wing Doorways!
  // Gap 1 (Locker room): z -9.5..-12.5 | Gap 2 (Breaker room): z -17.5..-20.5
  addBox(-4.6, 1.8, 0.35, 0.4, 3.8, 19.7, tileMat, 's1_left_1');
  addBox(-4.6, 1.8, -15.0, 0.4, 3.8, 5.0, tileMat, 's1_left_2');
  addBox(-4.6, 1.8, -26.35, 0.4, 3.8, 11.7, tileMat, 's1_left_3');
  addBox(-4.6, 3.25, -11.0, 0.4, 0.9, 3.0, tileMat); // Door lintel 1
  addBox(-4.6, 3.25, -19.0, 0.4, 0.9, 3.0, tileMat); // Door lintel 2

  // West Wing Loop: Locker Room (z: -8..-15.6) + Breaker Room (z: -15.6..-23.0)
  addBox(-8.0, -0.1, -15.5, 7.0, 0.2, 15.4, floorMat);
  addBox(-8.0, 3.7, -15.5, 7.0, 0.2, 15.4, ceilingMat);
  addBox(-11.4, 1.8, -15.5, 0.4, 3.8, 15.4, wallMat, 'west_outer');
  addBox(-8.0, 1.8, -8.0, 7.0, 3.8, 0.4, wallMat, 'west_n');
  addBox(-8.0, 1.8, -23.0, 7.0, 3.8, 0.4, wallMat, 'west_s');
  // Internal divider at z = -15.6 leaving western doorway x: -11.2..-7.8 open!
  addBox(-6.2, 1.8, -15.6, 3.2, 3.8, 0.35, wallMat, 'west_mid_div');

  addCeilingLamp(-8.0, -11.8, 0x99f6e4, 1.6, 9, 8.1);
  addCeilingLamp(-8.0, -19.2, 0xfbbf24, 1.6, 9, 9.2);

  // Lockers in Locker Room + Main Fuse inside ajar locker!
  const lockerClosed = createLockerUnit(textures.rustMetal, false);
  lockerClosed.position.set(-10.8, 0, -9.2);
  lockerClosed.rotation.y = Math.PI / 2;
  scene.add(lockerClosed);
  colliders.push({ minX: -11.2, maxX: -10.4, minZ: -9.8, maxZ: -8.6, active: true });

  const lockerAjar = createLockerUnit(textures.rustMetal, true);
  lockerAjar.position.set(-10.8, 0, -11.2);
  lockerAjar.rotation.y = Math.PI / 2;
  scene.add(lockerAjar);
  colliders.push({ minX: -11.2, maxX: -10.4, minZ: -11.8, maxZ: -10.6, active: true });

  const fuseMesh = createFuseItem();
  fuseMesh.position.set(-10.45, 1.07, -11.0);
  scene.add(fuseMesh);
  interactables.push({
    id: 'main_fuse',
    prompt: '[E] 主電源用ヒューズを取る',
    position: new THREE.Vector3(-10.45, 1.1, -11.0),
    radius: 2.3,
    mesh: fuseMesh,
    enabled: true,
    onInteract: () => {
      fuseMesh.visible = false;
      callbacks.onPickupFuse();
    },
  });

  // Crate + Log 1 in Locker Room
  addBox(-6.2, 0.35, -14.2, 0.9, 0.7, 0.9, rustMat, 'crate_log1');
  const log1Mesh = createTapeItem();
  log1Mesh.position.set(-6.2, 0.71, -14.2);
  log1Mesh.rotation.y = 0.4;
  scene.add(log1Mesh);
  interactables.push({
    id: 'log1',
    prompt: '[E] 佐伯の日誌テープ(01)を再生',
    position: new THREE.Vector3(-6.2, 0.85, -14.2),
    radius: 2.2,
    mesh: log1Mesh,
    enabled: true,
    onInteract: () => {
      log1Mesh.visible = false;
      callbacks.onPickupLog('log1');
    },
  });

  // Breaker Box inside South Breaker Room
  const breaker = createBreakerBox(textures.rustMetal);
  breaker.group.position.set(-11.0, 0, -19.2);
  breaker.group.rotation.y = Math.PI / 2;
  scene.add(breaker.group);

  const breakerState = {
    leverPivot: breaker.leverPivot,
    ledMat: breaker.ledMat,
    pulled: false,
  };

  interactables.push({
    id: 'breaker',
    prompt: '[E] 主電源ブレーカーを入れる（要：ヒューズ）',
    position: new THREE.Vector3(-10.65, 1.35, -19.2),
    radius: 2.4,
    mesh: breaker.group,
    enabled: true,
    onInteract: () => {
      if (breakerState.pulled) return;
      callbacks.onPullBreaker();
    },
  });

  // Ticket gates row at z = +3.2
  for (const gx of [-3.2, -1.35, 1.35, 3.2]) {
    const gate = createTicketGate(textures.rustMetal, textures.rustMetalBump);
    gate.position.set(gx, 0, 3.2);
    scene.add(gate);
    colliders.push({
      minX: gx - 0.14,
      maxX: gx + 0.14,
      minZ: 2.45,
      maxZ: 3.95,
      active: true,
    });
  }
  addBox(4.3, 1.8, 3.2, 2.5, 3.8, 0.4, tileMat, 'ticket_barrier_r');

  // Realistic Platform Props: Vending Machine, Benches, Barricades, Ribbed Pillars
  const vending = createVendingMachine(textures.rustMetal);
  vending.position.set(-3.95, 0, 6.2);
  vending.rotation.y = Math.PI / 2;
  scene.add(vending);
  colliders.push({ minX: -4.35, maxX: -3.55, minZ: 5.6, maxZ: 6.8, active: true });

  for (const bz of [-3.5, -24.5]) {
    const bench = createStationBench(textures.rustMetal);
    bench.position.set(-3.95, 0, bz);
    bench.rotation.y = Math.PI / 2;
    scene.add(bench);
    colliders.push({ minX: -4.3, maxX: -3.65, minZ: bz - 0.95, maxZ: bz + 0.95, active: true });
  }

  const s1Barricade = createBarricade(textures.rustMetal);
  s1Barricade.position.set(-0.3, 0, -26.5);
  s1Barricade.rotation.y = 0.22;
  scene.add(s1Barricade);

  for (const pz of [-4, -12, -20, -28]) {
    const pillar = createPillarAssembly(tileMat, textures.rustMetal);
    pillar.position.set(0.85, 0, pz);
    scene.add(pillar);
    colliders.push({
      id: `pillar_${pz}`,
      minX: 0.52,
      maxX: 1.18,
      minZ: pz - 0.33,
      maxZ: pz + 0.33,
      active: true,
    });
  }

  // Signs & decals in Sector 1
  addSign(0, 2.65, 9.95, 0, '旧地下鉄廃駅', 'SECTOR 01 // PLATFORM', '#991b1b');
  addSign(-4.35, 2.2, -8.5, Math.PI / 2, '作業員ロッカー・配電室', 'LOCKERS & BREAKER', '#9a5b25');
  addSign(0, 2.95, -31.7, 0, '連絡通路シャッター', 'SHUTTLE GATE 01', '#7f1d1d');
  addBloodDecal(-1.2, 0.014, -23.5, -Math.PI / 2, 0.3, 1.8);

  // Lights Sector 1
  addCeilingLamp(0, 6.2, 0xbef264, 2.0, 12, 1.1);
  addCeilingLamp(-1.2, -6.5, 0x99f6e4, 1.7, 13, 3.7);
  addCeilingLamp(-1.2, -19.0, 0x99f6e4, 1.5, 12, 6.4);
  addCeilingLamp(-0.5, -29.0, 0xf87171, 1.3, 10, 11.4);

  // Entry Crate + Log 0 (Misaki's Voice Memo) near ticket hall
  addBox(-3.7, 0.35, 8.2, 0.9, 0.7, 0.9, rustMat, 'crate_log0');
  const log0Mesh = createTapeItem();
  log0Mesh.position.set(-3.7, 0.71, 8.2);
  log0Mesh.rotation.y = -0.5;
  scene.add(log0Mesh);
  interactables.push({
    id: 'log0',
    prompt: '[E] 美咲のボイスメモ(00)を再生',
    position: new THREE.Vector3(-3.7, 0.85, 8.2),
    radius: 2.3,
    mesh: log0Mesh,
    enabled: true,
    onInteract: () => {
      log0Mesh.visible = false;
      callbacks.onPickupLog('log0');
    },
  });

  // Sector 1 Exit Wall & Shutter at z = -32
  addBox(-3.2, 1.8, -32, 3.2, 3.8, 0.5, wallMat, 's1_exit_l');
  addBox(3.5, 1.8, -32, 4.2, 3.8, 0.5, wallMat, 's1_exit_r');
  const shutter1Built = createShutterGate(textures.rustMetal, textures.rustMetalBump);
  shutter1Built.group.position.set(0, 0, -32);
  scene.add(shutter1Built.group);
  const shutter1Collider: ColliderBox = {
    id: 'shutter1',
    minX: -1.6,
    maxX: 1.6,
    minZ: -32.3,
    maxZ: -31.7,
    active: true,
  };
  colliders.push(shutter1Collider);
  const shutter1 = {
    ...shutter1Built,
    collider: shutter1Collider,
    open: false,
  };

  // =========================================================================
  // SECTOR 2: 放置車両 OR 保守通路 + 駅務室・荷物室 (z: -32 to -76)
  // =========================================================================
  // Entry corridor z: -32 to -35.5
  addBox(0, -0.1, -33.75, 3.6, 0.2, 3.8, floorMat);
  addBox(0, 3.7, -33.75, 3.6, 0.2, 3.8, ceilingMat);
  addBox(-1.7, 1.8, -33.75, 0.4, 3.8, 3.8, wallMat, 'corr1_l');
  addBox(1.7, 1.8, -33.75, 0.4, 3.8, 3.8, wallMat, 'corr1_r');

  // Wide Derailment Bay z: -35.5 to -52 (x: -3.6 to +5.0)
  addBox(0.7, -0.1, -43.75, 9.0, 0.2, 16.8, floorMat);
  addBox(0.7, 3.7, -43.75, 9.0, 0.2, 16.8, ceilingMat);
  addBox(-3.9, 1.8, -43.75, 0.4, 3.8, 16.8, wallMat, 'car_room_l');
  addBox(5.2, 1.8, -43.75, 0.4, 3.8, 16.8, wallMat, 'car_room_r');
  addBox(-2.8, 1.8, -35.5, 2.4, 3.8, 0.35, wallMat, 'bay_front_l');
  addBox(3.4, 1.8, -35.5, 3.6, 3.8, 0.35, wallMat, 'bay_front_r');

  // Train entrance/exit bulkheads leave BOTH train doorway (x: -0.85..+0.85) AND East Catwalk (x: +1.65..+5.0) OPEN!
  addBox(-2.35, 1.8, -38.05, 3.0, 3.8, 0.3, wallMat, 'car_entry_l');
  addBox(-2.35, 1.8, -51.95, 3.0, 3.8, 0.3, wallMat, 'car_exit_l');

  const subwayCar = createSubwayCar(
    textures.rustMetal,
    textures.contactShadow,
    textures.rustMetalBump,
  );
  subwayCar.group.position.set(0, 0, -45);
  scene.add(subwayCar.group);
  subwayCar.group.updateMatrixWorld(true);
  const carLightWorldPos = new THREE.Vector3();
  subwayCar.interiorLight.getWorldPosition(carLightWorldPos);
  subwayCar.group.remove(subwayCar.interiorLight);
  virtualLights.push({
    source: subwayCar.interiorLight,
    x: carLightWorldPos.x,
    y: carLightWorldPos.y,
    z: carLightWorldPos.z,
  });
  // Train side & bench colliders (aisle x: -0.74 to +0.74; outer hull ±1.42)
  colliders.push({ minX: -1.42, maxX: -0.75, minZ: -52.0, maxZ: -38.0, active: true });
  colliders.push({ minX: 0.75, maxX: 1.42, minZ: -52.0, maxZ: -38.0, active: true });

  // East Trackside Service Catwalk details & lights
  addCeilingLamp(3.3, -44.5, 0xfbbf24, 1.3, 10, 12.9);
  addSign(3.3, 2.6, -37.8, 0, '車両横・保守通路', 'SERVICE CATWALK', '#9a5b25');
  addBox(4.3, 0.35, -45.0, 0.85, 0.7, 0.9, rustMat, 'catwalk_crate');
  addBatteryPickup('battery_catwalk', 4.3, 0.71, -45.0);

  // Log Train on bench edge inside the subway car
  const logTrainMesh = createTapeItem();
  logTrainMesh.position.set(-0.78, 0.59, -45.5);
  logTrainMesh.rotation.y = 0.25;
  scene.add(logTrainMesh);
  interactables.push({
    id: 'log_train',
    prompt: '[E] 乗務員の遺留メモ(02)を再生',
    position: new THREE.Vector3(-0.78, 0.72, -45.5),
    radius: 2.3,
    mesh: logTrainMesh,
    enabled: true,
    onInteract: () => {
      logTrainMesh.visible = false;
      callbacks.onPickupLog('log_train');
    },
  });

  // Station Hall & False Safe Zone Office (z: -52 to -76, x: -5.5 to +4.6)
  addBox(-0.45, -0.1, -64, 10.6, 0.2, 24.4, floorMat);
  addBox(-0.45, 3.7, -64, 10.6, 0.2, 24.4, ceilingMat);
  addBox(-5.7, 1.8, -64, 0.4, 3.8, 24.4, tileMat, 's2_left');
  // Right wall with East Baggage/Restroom doorway (z: -59.2..-62.4)
  addBox(4.6, 1.8, -55.6, 0.4, 3.8, 7.2, tileMat, 's2_right_n');
  addBox(4.6, 1.8, -69.3, 0.4, 3.8, 13.8, tileMat, 's2_right_s');
  addBox(4.6, 3.25, -60.8, 0.4, 0.9, 3.2, tileMat);

  // Back wall at z = -52 leaving train aisle (-0.85..+0.85) & catwalk (+1.55..+4.5) open
  addBox(-3.3, 1.8, -52, 4.4, 3.8, 0.4, wallMat, 's2_back_l');
  addBox(1.2, 1.8, -52, 0.7, 3.8, 0.4, wallMat, 's2_back_mid');

  // East Baggage / Restroom Branch (x: +4.6 to +9.0, z: -56.0 to -68.0)
  addBox(6.8, -0.1, -62.0, 4.6, 0.2, 12.4, floorMat);
  addBox(6.8, 3.7, -62.0, 4.6, 0.2, 12.4, ceilingMat);
  addBox(9.0, 1.8, -62.0, 0.4, 3.8, 12.4, tileMat, 'bag_east');
  addBox(6.8, 1.8, -56.0, 4.6, 3.8, 0.4, tileMat, 'bag_n');
  addBox(6.8, 1.8, -68.0, 4.6, 3.8, 0.4, tileMat, 'bag_s');
  addCeilingLamp(6.8, -62.0, 0x99f6e4, 1.2, 8, 17.5);
  addSign(4.35, 2.4, -60.8, -Math.PI / 2, '手荷物保管・化粧室', 'BAGGAGE & RESTROOM', '#475569');
  addBox(7.8, 0.35, -65.2, 0.9, 0.7, 1.0, rustMat, 'bag_crate');
  addBatteryPickup('battery_s2', 7.8, 0.71, -65.2);
  addBloodDecal(8.76, 1.3, -61.5, 0, -Math.PI / 2, 1.5);

  // Station Office ("Safe Room") Box (x: -5.5 to -0.6, z: -58 to -69)
  addBox(-4.4, 1.8, -58, 2.2, 3.8, 0.3, tileMat, 'off_n1');
  addBox(-1.1, 1.8, -58, 1.1, 3.8, 0.3, tileMat, 'off_n2');
  addBox(-2.4, 3.05, -58, 1.7, 1.3, 0.3, tileMat);
  addBox(-3.1, 1.8, -69, 5.0, 3.8, 0.3, tileMat, 'off_s');
  addBox(-0.6, 0.55, -63.5, 0.28, 1.1, 11.0, tileMat, 'off_east_low');
  addBox(-0.6, 3.05, -63.5, 0.28, 1.3, 11.0, tileMat);
  addBox(-0.6, 1.8, -59.2, 0.28, 1.4, 2.4, tileMat);
  addBox(-0.6, 1.8, -67.8, 0.28, 1.4, 2.4, tileMat);
  const obsGlass = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.05, 1.35, 6.2)),
    glassMat,
  );
  obsGlass.position.set(-0.6, 1.78, -63.5);
  scene.add(obsGlass);

  addSign(-2.4, 2.65, -57.8, 0, '旧駅務室（安全監視室）', 'STATION OFFICE', '#15803d');
  addSign(0, 2.85, -75.6, 0, '浸水地下トンネル', 'SECTOR 03 // FLOODED', '#991b1b');

  // Station Office Sliding Security Door (z = -58, x = -2.475) + Interior Lock Button
  const officeDoorBuilt = createOfficeSecurityDoor(textures.rustMetal, textures.rustMetalBump);
  officeDoorBuilt.doorPanel.position.set(-4.22, 0, -58.0);
  scene.add(officeDoorBuilt.doorPanel);
  officeDoorBuilt.buttonGroup.position.set(-1.38, 1.35, -58.2);
  officeDoorBuilt.buttonGroup.rotation.y = Math.PI;
  scene.add(officeDoorBuilt.buttonGroup);

  const officeDoorCollider: ColliderBox = {
    id: 'office_door',
    minX: -3.35,
    maxX: -1.6,
    minZ: -58.22,
    maxZ: -57.78,
    active: false,
  };
  colliders.push(officeDoorCollider);
  const officeDoor = {
    doorPanel: officeDoorBuilt.doorPanel,
    collider: officeDoorCollider,
    ledMat: officeDoorBuilt.ledMat,
    closed: false,
  };

  interactables.push({
    id: 'office_door_btn',
    prompt: '[E] 駅務室の扉を緊急閉鎖する！！',
    position: new THREE.Vector3(-1.62, 1.35, -58.38),
    radius: 3.3,
    mesh: officeDoorBuilt.buttonGroup,
    enabled: false,
    onInteract: () => {
      callbacks.onToggleOfficeDoor();
    },
  });

  // Security Desk inside Office ("False Safe Zone")
  const desk = createSecurityDesk(textures.rustMetal);
  desk.group.position.set(-3.4, 0, -64.2);
  desk.group.rotation.y = Math.PI / 2;
  scene.add(desk.group);
  desk.group.updateMatrixWorld(true);
  const deskLightWorldPos = new THREE.Vector3();
  desk.lampLight.getWorldPosition(deskLightWorldPos);
  desk.group.remove(desk.lampLight);
  virtualLights.push({
    source: desk.lampLight,
    x: deskLightWorldPos.x,
    y: deskLightWorldPos.y,
    z: deskLightWorldPos.z,
  });
  colliders.push({ minX: -3.85, maxX: -2.95, minZ: -65.05, maxZ: -63.35, active: true });

  const officeLamp = {
    light: desk.lampLight,
    bulbMat: desk.lampBulbMat,
    crtMat: desk.crtMat,
    shattered: false,
  };

  // Master Key & Log 2 on desk
  const keyMesh = createKeyItem();
  keyMesh.position.set(-3.2, 0.81, -63.8);
  keyMesh.rotation.y = 0.8;
  scene.add(keyMesh);
  interactables.push({
    id: 'master_key',
    prompt: '[E] 駅務室マスターキーを取る',
    position: new THREE.Vector3(-3.2, 0.9, -63.8),
    radius: 2.3,
    mesh: keyMesh,
    enabled: true,
    onInteract: () => {
      keyMesh.visible = false;
      callbacks.onPickupKey();
    },
  });

  const log2Mesh = createTapeItem();
  log2Mesh.position.set(-3.25, 0.81, -64.75);
  log2Mesh.rotation.y = -0.35;
  scene.add(log2Mesh);
  interactables.push({
    id: 'log2',
    prompt: '[E] 無線記録テープ(03)を再生',
    position: new THREE.Vector3(-3.25, 0.9, -64.75),
    radius: 2.2,
    mesh: log2Mesh,
    enabled: true,
    onInteract: () => {
      log2Mesh.visible = false;
      callbacks.onPickupLog('log2');
    },
  });

  // Hall lights Sector 2 + ceiling beams
  for (const bz of [-56, -64, -72]) {
    addCeilingBeam(-0.45, bz, 10.4);
  }
  addCeilingLamp(1.5, -55.0, 0x99f6e4, 1.3, 10, 15.2);
  addCeilingLamp(1.5, -71.0, 0xf87171, 1.2, 10, 19.8);

  // Sector 2 Exit Door at z = -76
  addBox(-3.6, 1.8, -76, 4.2, 3.8, 0.5, wallMat, 's2_exit_l');
  addBox(3.1, 1.8, -76, 3.2, 3.8, 0.5, wallMat, 's2_exit_r');
  const door2Built = createShutterGate(textures.rustMetal, textures.rustMetalBump);
  door2Built.group.position.set(0, 0, -76);
  scene.add(door2Built.group);
  const door2Collider: ColliderBox = {
    id: 'door2',
    minX: -1.6,
    maxX: 1.6,
    minZ: -76.3,
    maxZ: -75.7,
    active: true,
  };
  colliders.push(door2Collider);
  const door2 = { ...door2Built, collider: door2Collider, open: false };

  interactables.push({
    id: 'door2_lock',
    prompt: '[E] 封鎖ゲートを解錠する（要：マスターキー）',
    position: new THREE.Vector3(0, 1.35, -75.5),
    radius: 2.5,
    mesh: door2Built.doorPanel,
    enabled: true,
    onInteract: () => {
      callbacks.onOpenDoor2();
    },
  });

  // =========================================================================
  // SECTOR 3: アーチ構造の浸水地下トンネル + 西側保守配管ギャラリー (z: -76 to -118)
  // =========================================================================
  addBox(0, -0.1, -97, 5.2, 0.2, 42.4, wetFloorMat);
  addBox(0, 3.7, -97, 5.2, 0.2, 42.4, ceilingMat);
  addBox(2.6, 1.8, -97, 0.4, 3.8, 42.4, wallMat, 's3_right');
  // Left wall with two cross-passage openings into West Maintenance Gallery!
  addBox(-2.6, 1.8, -81.5, 0.4, 3.8, 11.0, wallMat, 's3_left_1');
  addBox(-2.6, 1.8, -99.25, 0.4, 3.8, 18.5, wallMat, 's3_left_2');
  addBox(-2.6, 1.8, -114.85, 0.4, 3.8, 6.7, wallMat, 's3_left_3');
  addBox(-2.6, 3.25, -88.5, 0.4, 0.9, 3.0, wallMat);
  addBox(-2.6, 3.25, -110.0, 0.4, 0.9, 3.0, wallMat);

  // Curved Concrete & Steel Tunnel Arch Ribs every 4.5m!
  for (let az = -79; az >= -116; az -= 4.5) {
    const rib = createTunnelArchRib(4.8, 3.62, textures.rustMetal, textures.concreteWall);
    rib.position.set(0, 0, az);
    scene.add(rib);
  }

  // West Maintenance Pipe Gallery (x: -7.2 to -2.6, z: -85.5 to -113.0)
  addBox(-4.9, -0.1, -99.25, 4.8, 0.2, 27.8, floorMat);
  addBox(-4.9, 3.7, -99.25, 4.8, 0.2, 27.8, ceilingMat);
  addBox(-7.2, 1.8, -99.25, 0.4, 3.8, 27.8, wallMat, 's3_gal_outer');
  addBox(-4.9, 1.8, -85.5, 4.8, 3.8, 0.4, wallMat, 's3_gal_n');
  addBox(-4.9, 1.8, -113.0, 4.8, 3.8, 0.4, wallMat, 's3_gal_s');
  addCeilingLamp(-4.9, -91.0, 0xfbbf24, 1.65, 12, 21.3);
  addCeilingLamp(-4.9, -106.0, 0xfbbf24, 1.65, 12, 24.7);
  addSign(-2.35, 2.35, -88.5, Math.PI / 2, '保守配管迂回路', 'MAINTENANCE BYPASS', '#9a5b25');

  addBox(-6.3, 0.35, -99.0, 0.85, 0.7, 1.1, rustMat, 's3_gal_crate');
  addBatteryPickup('battery_gallery', -6.3, 0.71, -99.0);

  // Overhead rusty pipes along ceiling (main + gallery)
  for (const px of [-1.7, 1.7, -5.8]) {
    const pipe = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.11, 0.11, 40, 8)),
      rustMat,
    );
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(px, 3.25, -97);
    pipe.matrixAutoUpdate = false;
    pipe.updateMatrix();
    scene.add(pipe);
  }

  // Red-amber bulkhead lights down the flooded tunnel (moody yet clear visibility)
  for (const lz of [-82, -94, -106, -115]) {
    addCeilingLamp(0, lz, 0xf87171, 2.05, 14, Math.abs(lz) * 0.7);
  }
  addBloodDecal(0.35, 0.014, -95, -Math.PI / 2, 0.15, 2.2);
  addBloodDecal(-2.36, 1.25, -101, 0, Math.PI / 2, 1.5);

  // Maintenance crate with Log 3 & Battery in main tunnel
  addBox(1.85, 0.35, -99.5, 0.85, 0.7, 1.2, rustMat, 's3_crate');
  const log3Mesh = createTapeItem();
  log3Mesh.position.set(1.85, 0.71, -99.2);
  log3Mesh.rotation.y = -0.6;
  scene.add(log3Mesh);
  interactables.push({
    id: 'log3',
    prompt: '[E] 美咲の走り書きメモ(04)を再生',
    position: new THREE.Vector3(1.85, 0.85, -99.2),
    radius: 2.3,
    mesh: log3Mesh,
    enabled: true,
    onInteract: () => {
      log3Mesh.visible = false;
      callbacks.onPickupLog('log3');
    },
  });

  addBatteryPickup('battery1', 1.85, 0.71, -99.85);

  // Sector 3 Exit Door at z = -118
  addBox(-2.05, 1.8, -118, 1.1, 3.8, 0.5, wallMat, 's3_exit_l');
  addBox(2.05, 1.8, -118, 1.1, 3.8, 0.5, wallMat, 's3_exit_r');
  const door3Built = createShutterGate(textures.rustMetal, textures.rustMetalBump);
  door3Built.group.position.set(0, 0, -118);
  scene.add(door3Built.group);
  const door3Collider: ColliderBox = {
    id: 'door3',
    minX: -1.6,
    maxX: 1.6,
    minZ: -118.3,
    maxZ: -117.7,
    active: true,
  };
  colliders.push(door3Collider);
  const door3 = { ...door3Built, collider: door3Collider, open: false };

  interactables.push({
    id: 'door3_lock',
    prompt: '[E] 地下変電所の隔壁を開放する',
    position: new THREE.Vector3(0, 1.35, -117.5),
    radius: 2.5,
    mesh: door3Built.doorPanel,
    enabled: true,
    onInteract: () => {
      callbacks.onOpenDoor3();
    },
  });

  // =========================================================================
  // SECTOR 4: 旧地下変電所・試掘坑道 (z: -118 to -176)
  // =========================================================================
  addBox(0, -0.1, -132, 13.4, 0.2, 28.4, floorMat);
  addBox(0, 3.7, -132, 13.4, 0.2, 28.4, ceilingMat);
  addBox(-4.1, 1.8, -118, 5.2, 3.8, 0.4, wallMat, 's4_front_l');
  addBox(4.1, 1.8, -118, 5.2, 3.8, 0.4, wallMat, 's4_front_r');

  // Left wall with West Borehole Tunnel doorway (z: -128.5..-132.5)
  addBox(-6.7, 1.8, -123.25, 0.4, 3.8, 10.5, wallMat, 's4_left_n');
  addBox(-6.7, 1.8, -139.25, 0.4, 3.8, 13.5, wallMat, 's4_left_s');
  addBox(-6.7, 3.25, -130.5, 0.4, 0.9, 4.0, wallMat);

  // Right wall with East Aux Switchgear Room doorway (z: -131.0..-134.5)
  addBox(6.7, 1.8, -124.5, 0.4, 3.8, 13.0, wallMat, 's4_right_n');
  addBox(6.7, 1.8, -140.25, 0.4, 3.8, 11.5, wallMat, 's4_right_s');
  addBox(6.7, 3.25, -132.75, 0.4, 0.9, 3.5, wallMat);

  // Substation Industrial Transformers, Pillars & Inspection Desk
  for (const bz of [-123, -131, -139]) {
    addCeilingBeam(0, bz, 13.4);
  }
  addBox(-3.3, 1.05, -124.2, 1.8, 2.1, 2.4, rustMat, 's4_trans_nw');
  addBox(3.3, 1.05, -139.2, 1.8, 2.1, 2.4, rustMat, 's4_trans_se');
  for (const [px, pz] of [
    [-3.3, -139.2],
    [3.3, -124.2],
  ] as const) {
    const col = createPillarAssembly(wallMat, textures.rustMetal);
    col.position.set(px, 0, pz);
    scene.add(col);
    colliders.push({
      id: `s4_col_${px}_${pz}`,
      minX: px - 0.35,
      maxX: px + 0.35,
      minZ: pz - 0.35,
      maxZ: pz + 0.35,
      active: true,
    });
  }

  addBox(0, 0.42, -127.5, 1.8, 0.84, 0.9, rustMat, 's4_desk');
  const logSubMesh = createTapeItem();
  logSubMesh.position.set(0, 0.85, -127.5);
  logSubMesh.rotation.y = 0.35;
  scene.add(logSubMesh);
  interactables.push({
    id: 'log_substation',
    prompt: '[E] 変電所点検日誌(04B)を確認',
    position: new THREE.Vector3(0, 0.95, -127.5),
    radius: 2.4,
    mesh: logSubMesh,
    enabled: true,
    onInteract: () => {
      logSubMesh.visible = false;
      callbacks.onPickupLog('log_substation');
    },
  });

  addCeilingLamp(0, -125.0, 0xfbbf24, 2.05, 15, 18.2);
  addCeilingLamp(0, -140.0, 0x99f6e4, 1.95, 15, 19.7);
  addSign(0, 2.75, -118.3, Math.PI, '旧地下変電所', 'UNDERGROUND SUBSTATION', '#9a5b25');
  addSign(-6.45, 2.35, -130.5, Math.PI / 2, '西側試掘坑道', 'BOREHOLE TUNNEL', '#7c2d12');
  addSign(6.45, 2.35, -132.75, -Math.PI / 2, '補助変電制御室', 'AUX SWITCHGEAR', '#b91c1c');
  addSign(0, 2.75, -145.6, 0, '試掘連絡坑道（要・電力復旧）', 'LOCKED // RESTORE AUX POWER', '#991b1b');

  // West Borehole / Excavation Tunnel (x: -6.7 to -16.5, z: -127.5 to -133.5)
  addBox(-11.6, -0.1, -130.5, 10.0, 0.2, 6.2, floorMat);
  addBox(-11.6, 3.7, -130.5, 10.0, 0.2, 6.2, ceilingMat);
  addBox(-11.6, 1.8, -127.5, 10.0, 3.8, 0.4, wallMat, 'bore_n');
  addBox(-11.6, 1.8, -133.5, 10.0, 3.8, 0.4, wallMat, 'bore_s');
  addBox(-16.5, 1.8, -130.5, 0.5, 3.8, 6.2, wallMat, 'bore_w');
  for (const rx of [-9.0, -12.0, -15.0]) {
    const rib = createTunnelArchRib(5.6, 3.62, textures.rustMetal, textures.concreteWall);
    rib.rotation.y = Math.PI / 2;
    rib.position.set(rx, 0, -130.5);
    scene.add(rib);
  }
  addCeilingLamp(-13.5, -130.5, 0xfca5a5, 1.8, 11, 21.3);
  addBloodDecal(-15.6, 0.015, -130.8, -Math.PI / 2, 0.4, 2.1);

  addBox(-15.2, 0.35, -130.7, 0.9, 0.7, 0.9, rustMat, 'bore_crate_log');
  const logMisakiBagMesh = createTapeItem();
  logMisakiBagMesh.position.set(-15.2, 0.71, -130.7);
  logMisakiBagMesh.rotation.y = -0.45;
  scene.add(logMisakiBagMesh);
  interactables.push({
    id: 'log_misaki_bag',
    prompt: '[E] 美咲のカメラバッグ遺留メモ(04C)を確認',
    position: new THREE.Vector3(-15.2, 0.85, -130.7),
    radius: 2.3,
    mesh: logMisakiBagMesh,
    enabled: true,
    onInteract: () => {
      logMisakiBagMesh.visible = false;
      callbacks.onPickupLog('log_misaki_bag');
    },
  });
  addBox(-15.2, 0.35, -129.1, 0.8, 0.7, 0.8, rustMat, 'bore_crate_bat');
  addBatteryPickup('battery_s4_bore', -15.2, 0.71, -129.1);

  // East Auxiliary Switchgear Room (x: +6.7 to +12.5, z: -127.5 to -138.0)
  addBox(9.6, -0.1, -132.75, 6.0, 0.2, 10.8, floorMat);
  addBox(9.6, 3.7, -132.75, 6.0, 0.2, 10.8, ceilingMat);
  addBox(12.5, 1.8, -132.75, 0.4, 3.8, 10.8, wallMat, 'aux_e');
  addBox(9.6, 1.8, -127.5, 6.0, 3.8, 0.4, wallMat, 'aux_n');
  addBox(9.6, 1.8, -138.0, 6.0, 3.8, 0.4, wallMat, 'aux_s');
  addCeilingLamp(9.6, -132.75, 0xfbbf24, 1.85, 11, 24.6);
  addBox(9.6, 1.1, -129.0, 1.8, 2.2, 1.1, rustMat, 'aux_rack');

  const subBreakerBuilt = createBreakerBox(textures.rustMetal);
  subBreakerBuilt.group.position.set(12.22, 0, -132.75);
  subBreakerBuilt.group.rotation.y = -Math.PI / 2;
  scene.add(subBreakerBuilt.group);
  const substationBreaker = {
    leverPivot: subBreakerBuilt.leverPivot,
    ledMat: subBreakerBuilt.ledMat,
    pulled: false,
  };
  interactables.push({
    id: 'substation_breaker',
    prompt: '[E] 補助変電ブレーカーを投入する',
    position: new THREE.Vector3(11.75, 1.35, -132.75),
    radius: 2.5,
    mesh: subBreakerBuilt.group,
    enabled: true,
    onInteract: () => {
      callbacks.onPullSubstationBreaker();
    },
  });

  // Sector 4 Mid-Bulkhead Door4 at z = -146 (unlocked via substationBreaker)
  addBox(-4.1, 1.8, -146, 5.2, 3.8, 0.5, wallMat, 's4_mid_l');
  addBox(4.1, 1.8, -146, 5.2, 3.8, 0.5, wallMat, 's4_mid_r');
  const door4Built = createShutterGate(textures.rustMetal, textures.rustMetalBump);
  door4Built.group.position.set(0, 0, -146);
  scene.add(door4Built.group);
  const door4Collider: ColliderBox = {
    id: 'door4',
    minX: -1.6,
    maxX: 1.6,
    minZ: -146.3,
    maxZ: -145.7,
    active: true,
  };
  colliders.push(door4Collider);
  const door4 = { ...door4Built, collider: door4Collider, open: false };

  interactables.push({
    id: 'door4_lock',
    prompt: '[E] 試掘連絡坑道の隔壁を開放する',
    position: new THREE.Vector3(0, 1.35, -145.5),
    radius: 2.5,
    mesh: door4Built.doorPanel,
    enabled: true,
    onInteract: () => {
      callbacks.onOpenDoor4();
    },
  });

  // South Excavation Passage (z: -146 to -176) leading into Sector 5 Command Room
  addBox(0, -0.1, -161, 5.2, 0.2, 30.4, wetFloorMat);
  addBox(0, 3.7, -161, 5.2, 0.2, 30.4, ceilingMat);
  addBox(-2.6, 1.8, -161, 0.4, 3.8, 30.4, wallMat, 's4_pass_l');
  addBox(2.6, 1.8, -161, 0.4, 3.8, 30.4, wallMat, 's4_pass_r');
  for (let az = -148.5; az >= -172.0; az -= 4.5) {
    const rib = createTunnelArchRib(4.8, 3.62, textures.rustMetal, textures.concreteWall);
    rib.position.set(0, 0, az);
    scene.add(rib);
  }
  addCeilingLamp(0, -152.0, 0x99f6e4, 1.75, 13, 26.2);
  addCeilingLamp(0, -168.0, 0xfca5a5, 1.7, 12, 27.9);
  addBloodDecal(0.3, 0.014, -161.0, -Math.PI / 2, 0.6, 2.2);

  addBox(-1.9, 0.35, -154.0, 0.85, 0.7, 0.85, rustMat, 's4_pass_crate_log');
  const logExcavationMesh = createTapeItem();
  logExcavationMesh.position.set(-1.9, 0.71, -154.0);
  logExcavationMesh.rotation.y = 0.25;
  scene.add(logExcavationMesh);
  interactables.push({
    id: 'log_excavation',
    prompt: '[E] 試掘坑道 作業班長の手記(04D)を確認',
    position: new THREE.Vector3(-1.9, 0.85, -154.0),
    radius: 2.3,
    mesh: logExcavationMesh,
    enabled: true,
    onInteract: () => {
      logExcavationMesh.visible = false;
      callbacks.onPickupLog('log_excavation');
    },
  });

  addBox(1.9, 0.35, -165.5, 0.85, 0.7, 0.85, rustMat, 's4_pass_crate_bat');
  addBatteryPickup('battery_s4_pass', 1.9, 0.71, -165.5);

  // =========================================================================
  // SECTOR 5: 最深部・旧指令室（左右ウィング付）＆ 拡張脱出通路 (z: -176 to -238)
  // =========================================================================
  addBox(0, -0.1, -188, 13.4, 0.2, 24.4, floorMat);
  addBox(0, 3.7, -188, 13.4, 0.2, 24.4, ceilingMat);
  // Left wall with West Archive Wing doorway (z: -185.5..-188.8)
  addBox(-6.7, 1.8, -180.75, 0.4, 3.8, 9.5, wallMat, 's5_left_n');
  addBox(-6.7, 1.8, -194.5, 0.4, 3.8, 11.4, wallMat, 's5_left_s');
  addBox(-6.7, 3.25, -187.15, 0.4, 0.9, 3.3, wallMat);
  // Right wall with East Generator Wing doorway (z: -185.5..-188.8)
  addBox(6.7, 1.8, -180.75, 0.4, 3.8, 9.5, wallMat, 's5_right_n');
  addBox(6.7, 1.8, -194.5, 0.4, 3.8, 11.4, wallMat, 's5_right_s');
  addBox(6.7, 3.25, -187.15, 0.4, 0.9, 3.3, wallMat);

  addBox(-4.1, 1.8, -176, 5.2, 3.8, 0.4, wallMat, 's5_front_l');
  addBox(4.1, 1.8, -176, 5.2, 3.8, 0.4, wallMat, 's5_front_r');
  addBox(0, 3.25, -176, 3.2, 0.9, 0.4, wallMat);
  const s5EntryGateBuilt = createShutterGate(textures.rustMetal, textures.rustMetalBump);
  s5EntryGateBuilt.group.position.set(0, 0, -176);
  s5EntryGateBuilt.doorPanel.position.y = 4.5;
  scene.add(s5EntryGateBuilt.group);
  const s5EntryGateCollider: ColliderBox = {
    id: 's5_entry_gate',
    minX: -1.6,
    maxX: 1.6,
    minZ: -176.3,
    maxZ: -175.7,
    active: false,
  };
  colliders.push(s5EntryGateCollider);
  const s5EntryGate = { ...s5EntryGateBuilt, collider: s5EntryGateCollider, open: true };

  // West Archive Wing (x: -10.8 to -6.7, z: -182 to -193)
  addBox(-8.75, -0.1, -187.5, 4.3, 0.2, 11.4, floorMat);
  addBox(-8.75, 3.7, -187.5, 4.3, 0.2, 11.4, ceilingMat);
  addBox(-10.8, 1.8, -187.5, 0.4, 3.8, 11.4, wallMat, 'arch_w');
  addBox(-8.75, 1.8, -182.0, 4.3, 3.8, 0.4, wallMat, 'arch_n');
  addBox(-8.75, 1.8, -193.0, 4.3, 3.8, 0.4, wallMat, 'arch_s');
  addCeilingLamp(-8.75, -187.5, 0x99f6e4, 1.65, 10, 28.1);

  // East Generator Wing (x: +6.7 to +10.8, z: -182 to -193)
  addBox(8.75, -0.1, -187.5, 4.3, 0.2, 11.4, floorMat);
  addBox(8.75, 3.7, -187.5, 4.3, 0.2, 11.4, ceilingMat);
  addBox(10.8, 1.8, -187.5, 0.4, 3.8, 11.4, wallMat, 'gen_e');
  addBox(8.75, 1.8, -182.0, 4.3, 3.8, 0.4, wallMat, 'gen_n');
  addBox(8.75, 1.8, -193.0, 4.3, 3.8, 0.4, wallMat, 'gen_s');
  addCeilingLamp(8.75, -187.5, 0xfbbf24, 1.65, 10, 29.4);
  addBox(9.3, 0.7, -187.5, 1.4, 1.4, 3.0, rustMat, 'gen_turbine');
  addBox(8.0, 0.35, -190.5, 0.85, 0.7, 0.85, rustMat, 'gen_crate');
  addBatteryPickup('battery_s5', 8.0, 0.71, -190.5);

  addBox(8.0, 0.35, -184.5, 0.85, 0.7, 0.85, rustMat, 'gen_crate_log');
  const logEscapeCamMesh = createTapeItem();
  logEscapeCamMesh.position.set(8.0, 0.71, -184.5);
  logEscapeCamMesh.rotation.y = -0.35;
  scene.add(logEscapeCamMesh);
  interactables.push({
    id: 'log_escape_cam',
    prompt: '[E] 予備発電室・監視カメラ点検記録(05B)を確認',
    position: new THREE.Vector3(8.0, 0.85, -184.5),
    radius: 2.3,
    mesh: logEscapeCamMesh,
    enabled: true,
    onInteract: () => {
      logEscapeCamMesh.visible = false;
      callbacks.onPickupLog('log_escape_cam');
    },
  });

  // Support pillars & telemetry racks + ceiling trusses
  for (const bz of [-180, -188, -196]) {
    addCeilingBeam(0, bz, 13.4);
  }
  for (const px of [-3.5, 3.5]) {
    for (const pz of [-182.5, -192.5]) {
      const col = createPillarAssembly(wallMat, textures.rustMetal);
      col.position.set(px, 0, pz);
      scene.add(col);
      colliders.push({
        id: `s5_col_${px}_${pz}`,
        minX: px - 0.35,
        maxX: px + 0.35,
        minZ: pz - 0.35,
        maxZ: pz + 0.35,
        active: true,
      });
    }
    addBox(px * 1.55, 1.2, -183.0, 0.9, 2.4, 2.2, rustMat, `s5_rack_${px}`);
  }

  addSign(0, 2.75, -176.3, Math.PI, '旧地下鉄 指令室', 'RESTRICTED COMMAND ROOM', '#991b1b');
  addSign(0, 2.85, -199.6, 0, '緊急脱出リフト', 'EMERGENCY LIFT', '#15803d');
  addSign(-6.45, 2.35, -187.15, Math.PI / 2, '資料保管室', 'ARCHIVE ROOM', '#475569');
  addSign(6.45, 2.35, -187.15, -Math.PI / 2, '予備発電室', 'GENERATOR ROOM', '#9a5b25');
  addBloodDecal(0, 0.014, -185.5, -Math.PI / 2, 0.2, 2.4);

  // Archive Wing Crate + Log Bunker (hints escape gimmicks + West Duct bypass!)
  addBox(-9.5, 0.35, -187.5, 0.9, 0.7, 0.9, rustMat, 'crate_log_bunker');
  const logBunkerMesh = createTapeItem();
  logBunkerMesh.position.set(-9.5, 0.71, -187.5);
  logBunkerMesh.rotation.y = 0.55;
  scene.add(logBunkerMesh);
  interactables.push({
    id: 'log_bunker',
    prompt: '[E] 指令室・脱出手順書(05)を確認',
    position: new THREE.Vector3(-9.5, 0.85, -187.5),
    radius: 2.3,
    mesh: logBunkerMesh,
    enabled: true,
    onInteract: () => {
      logBunkerMesh.visible = false;
      callbacks.onPickupLog('log_bunker');
    },
  });

  // Central Command Console + Final Secret Tape
  addBox(0, 0.48, -188, 2.2, 0.96, 1.1, rustMat, 'cmd_console');
  const finalTapeMesh = createTapeItem();
  finalTapeMesh.scale.setScalar(1.35);
  finalTapeMesh.position.set(0, 0.98, -188);
  scene.add(finalTapeMesh);
  interactables.push({
    id: 'final_tape',
    prompt: '[E] 機密記録テープ（真相記録）を回収する',
    position: new THREE.Vector3(0, 1.0, -188),
    radius: 2.5,
    mesh: finalTapeMesh,
    enabled: true,
    onInteract: () => {
      finalTapeMesh.visible = false;
      callbacks.onPickupFinalTape();
    },
  });

  // Command room lamps + emergency sirens (turn red on climax!)
  addCeilingLamp(0, -188, 0x99f6e4, 2.45, 17, 22.5);
  addCeilingLamp(0, -207.5, 0xfca5a5, 1.75, 13, 26.4);
  addCeilingLamp(0, -220.5, 0xfca5a5, 1.75, 13, 31.1);
  addCeilingLamp(0, -230.5, 0xfca5a5, 1.75, 13, 35.8);
  for (const sz of [-181, -195, -206, -218, -230]) {
    const sl = new THREE.PointLight(0xef4444, 0, 14, 1.6);
    sl.position.set(0, 3.3, sz);
    virtualLights.push({ source: sl, x: 0, y: 3.3, z: sz });
    sirenLights.push(sl);
  }

  // Exit wall z = -200 with Shutter 4 (opens on final tape pickup!)
  addBox(-4.1, 1.8, -200, 5.2, 3.8, 0.5, wallMat, 's5_exit_l');
  addBox(4.1, 1.8, -200, 5.2, 3.8, 0.5, wallMat, 's5_exit_r');
  const shutter4Built = createShutterGate(textures.rustMetal, textures.rustMetalBump);
  shutter4Built.group.position.set(0, 0, -200);
  scene.add(shutter4Built.group);
  const shutter4Collider: ColliderBox = {
    id: 'shutter4',
    minX: -1.6,
    maxX: 1.6,
    minZ: -200.3,
    maxZ: -199.7,
    active: true,
  };
  colliders.push(shutter4Collider);
  const shutter4 = { ...shutter4Built, collider: shutter4Collider, open: false };

  // Extended Escape Corridor (z: -200 to -238, length 38m) + West Maintenance Duct Bypass!
  addBox(0, -0.1, -219.0, 4.4, 0.2, 38.4, floorMat);
  addBox(0, 3.7, -219.0, 4.4, 0.2, 38.4, ceilingMat);
  addBox(2.2, 1.8, -219.0, 0.4, 3.8, 38.4, wallMat, 'esc_r');

  // Left escape wall with two Duct openings: z -204..-206.8 & z -215..-217.8
  addBox(-2.2, 1.8, -202.0, 0.4, 3.8, 4.0, wallMat, 'esc_l_1');
  addBox(-2.2, 1.8, -210.9, 0.4, 3.8, 8.2, wallMat, 'esc_l_2');
  addBox(-2.2, 1.8, -228.0, 0.4, 3.8, 20.4, wallMat, 'esc_l_3');
  addBox(-2.2, 3.25, -205.4, 0.4, 0.9, 2.8, wallMat);
  addBox(-2.2, 3.25, -216.4, 0.4, 0.9, 2.8, wallMat);

  // West Maintenance Duct Bypass (x: -5.8 to -2.2, z: -203.2 to -218.6)
  addBox(-4.0, -0.1, -210.9, 3.8, 0.2, 15.6, floorMat);
  addBox(-4.0, 3.7, -210.9, 3.8, 0.2, 15.6, ceilingMat);
  addBox(-5.8, 1.8, -210.9, 0.4, 3.8, 15.6, wallMat, 'duct_w');
  addBox(-4.0, 1.8, -203.2, 3.8, 3.8, 0.4, wallMat, 'duct_n');
  addBox(-4.0, 1.8, -218.6, 3.8, 3.8, 0.4, wallMat, 'duct_s');
  addCeilingLamp(-4.0, -210.9, 0xfbbf24, 1.6, 11, 34.5);
  addSign(-1.95, 2.35, -205.4, Math.PI / 2, '保守ダクト迂回路', 'BYPASS DUCT', '#15803d');

  // Escape Corridor Tunnel Arch Ribs
  for (let az = -202; az >= -234; az -= 4.0) {
    const rib = createTunnelArchRib(4.0, 3.62, textures.rustMetal, textures.concreteWall);
    rib.position.set(0, 0, az);
    scene.add(rib);
  }

  // Emergency sprint battery in the extended final corridor
  addBox(1.75, 0.35, -224.5, 0.6, 0.7, 0.7, rustMat, 'esc_crate_bat');
  addBatteryPickup('battery_s5_esc', 1.75, 0.71, -224.5);

  // Escape Gimmick 1: High-Pressure Steam Pipe & Wheel Valve (x: +1.88, z: -205.5)
  const valvePipe = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.11, 0.11, 3.6, 10)),
    rustMat,
  );
  valvePipe.position.set(1.92, 1.8, -205.5);
  scene.add(valvePipe);

  const steamNozzle = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.08, 0.12, 0.32, 10)),
    rustMat,
  );
  steamNozzle.rotation.z = Math.PI / 2;
  steamNozzle.position.set(1.75, 1.6, -205.5);
  scene.add(steamNozzle);

  const wheelPivot = new THREE.Group();
  wheelPivot.position.set(1.74, 1.32, -205.5);
  wheelPivot.rotation.y = -Math.PI / 2;
  const wheelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      emissive: 0x450a0a,
      emissiveIntensity: 0.45,
      roughness: 0.45,
      metalness: 0.4,
    }),
  );
  const wheelRim = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.18, 0.03, 8, 16)),
    wheelMat,
  );
  wheelPivot.add(wheelRim);
  const spokeH = new THREE.Mesh(track(new THREE.BoxGeometry(0.34, 0.03, 0.03)), wheelMat);
  wheelPivot.add(spokeH);
  const spokeV = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.34, 0.03)), wheelMat);
  wheelPivot.add(spokeV);
  scene.add(wheelPivot);

  const steamMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xdbe4ea,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    }),
  );
  const steamCloud = new THREE.Group();
  steamCloud.position.set(0.1, 1.35, -205.5);
  steamCloud.visible = false;
  for (let i = 0; i < 5; i++) {
    const puff = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.55 + (i % 2) * 0.25, 10, 8)),
      steamMat,
    );
    puff.position.set(-1.3 + i * 0.65, ((i % 3) - 1) * 0.35, ((i % 2) - 0.5) * 0.45);
    steamCloud.add(puff);
  }
  scene.add(steamCloud);

  const steamValve = {
    wheelPivot,
    steamCloud,
    steamMat,
    used: false,
  };

  interactables.push({
    id: 'steam_valve',
    prompt: '[E] 高圧蒸気バルブを開放する（怪異を足止め）',
    position: new THREE.Vector3(1.65, 1.35, -205.5),
    radius: 2.5,
    mesh: wheelPivot,
    enabled: false,
    onInteract: () => {
      if (steamValve.used) return;
      steamValve.used = true;
      callbacks.onPullSteamValve();
    },
  });

  // Escape Gimmick 2: Secondary Isolation Shutter (z = -213.0) + Bypass Switch (x = -1.9, z = -211.0)
  addBox(-1.82, 1.8, -213.0, 0.45, 3.8, 0.5, wallMat, 'esc_gate_l');
  addBox(1.82, 1.8, -213.0, 0.45, 3.8, 0.5, wallMat, 'esc_gate_r');
  const escapeGateBuilt = createShutterGate(textures.rustMetal, textures.rustMetalBump);
  escapeGateBuilt.group.position.set(0, 0, -213.0);
  escapeGateBuilt.doorPanel.position.y = 4.5;
  scene.add(escapeGateBuilt.group);
  const escapeGateCollider: ColliderBox = {
    id: 'escape_gate',
    minX: -1.65,
    maxX: 1.65,
    minZ: -213.3,
    maxZ: -212.7,
    active: false,
  };
  colliders.push(escapeGateCollider);
  const escapeGate = {
    ...escapeGateBuilt,
    collider: escapeGateCollider,
    open: true,
  };

  const escapeSwitchBuilt = createBreakerBox(textures.rustMetal);
  escapeSwitchBuilt.group.position.set(-1.9, 0, -211.0);
  escapeSwitchBuilt.group.rotation.y = Math.PI / 2;
  scene.add(escapeSwitchBuilt.group);
  const escapeSwitch = {
    leverPivot: escapeSwitchBuilt.leverPivot,
    ledMat: escapeSwitchBuilt.ledMat,
    pulled: false,
  };
  addSign(0, 2.95, -212.7, 0, '緊急隔離シャッター', 'BYPASS SWITCH OR DUCT', '#9a5b25');

  interactables.push({
    id: 'escape_switch',
    prompt: '[E] 隔離シャッター迂回レバーを引く',
    position: new THREE.Vector3(-1.65, 1.35, -211.0),
    radius: 2.5,
    mesh: escapeSwitchBuilt.group,
    enabled: false,
    onInteract: () => {
      if (escapeSwitch.pulled) return;
      escapeSwitch.pulled = true;
      callbacks.onPullEscapeSwitch();
    },
  });

  // Escape Gimmick 3: Elevator Exit at z = -235.0 (doors start CLOSED; call delay 1.8s)
  const elevatorBuilt = createElevatorExit(textures.rustMetal);
  elevatorBuilt.group.position.set(0, 0, -235.0);
  elevatorBuilt.leftDoor.position.x = -0.56;
  elevatorBuilt.rightDoor.position.x = 0.56;
  elevatorBuilt.statusLight.color.setHex(0xef4444);
  elevatorBuilt.statusLight.emissive.setHex(0xef4444);
  scene.add(elevatorBuilt.group);
  const elevatorLight = new THREE.PointLight(0x4ade80, 2.0, 8, 1.5);
  elevatorLight.position.set(0, 2.6, -235.7);
  virtualLights.push({ source: elevatorLight, x: 0, y: 2.6, z: -235.7 });
  colliders.push({ minX: -2.0, maxX: 2.0, minZ: -237.6, maxZ: -236.9, active: true });
  const elevatorDoorCollider: ColliderBox = {
    id: 'elevator_door_lock',
    minX: -1.45,
    maxX: 1.45,
    minZ: -235.2,
    maxZ: -234.7,
    active: true,
  };
  colliders.push(elevatorDoorCollider);

  const elevator = {
    ...elevatorBuilt,
    doorCollider: elevatorDoorCollider,
    waiting: false,
    arrived: false,
    closing: false,
  };

  interactables.push({
    id: 'elevator_btn',
    prompt: '[E] 非常リフトを呼び出す',
    position: new THREE.Vector3(0, 1.25, -234.5),
    radius: 2.8,
    mesh: elevatorBuilt.group,
    enabled: false,
    onInteract: () => {
      callbacks.onTriggerElevator();
    },
  });

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
  };

  return {
    colliders,
    interactables,
    flickerLights,
    virtualLights,
    shutter1,
    door2,
    door3,
    door4,
    s5EntryGate,
    shutter4,
    escapeGate,
    steamValve,
    escapeSwitch,
    breaker: breakerState,
    substationBreaker,
    officeDoor,
    officeLamp,
    subwayCar,
    elevator,
    sirenLights,
    dispose,
  };
}

// === src/game/HorrorEngine.ts ===
// Module-scope reusable math helpers (zero GC in animation loop)
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _vec3C = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');

const PLAYER_EYE_HEIGHT = 1.65;
const PLAYER_RADIUS = 0.34;
const WALK_SPEED = 3.2;
const SPRINT_SPEED = 5.45;

function detectSoftwareWebGL(): boolean {
  const probeCanvas = document.createElement('canvas');
  const gl = probeCanvas.getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

const SECTOR5_NAV_NODES: readonly { x: number; z: number }[] = [
  { x: 0, z: -178.5 }, // 0: north entry
  { x: -2.2, z: -184.5 }, // 1: cmd NW
  { x: 2.2, z: -184.5 }, // 2: cmd NE
  { x: -2.3, z: -188.0 }, // 3: cmd W flank
  { x: 2.3, z: -188.0 }, // 4: cmd E flank
  { x: -2.2, z: -191.5 }, // 5: cmd SW
  { x: 2.2, z: -191.5 }, // 6: cmd SE
  { x: -6.2, z: -187.15 }, // 7: archive doorway
  { x: -8.2, z: -187.15 }, // 8: archive inside
  { x: 6.2, z: -187.15 }, // 9: generator doorway
  { x: 8.0, z: -187.15 }, // 10: generator inside
  { x: 0, z: -195.5 }, // 11: cmd south center before shutter4
  { x: 0, z: -201.5 }, // 12: escape north after shutter4
  { x: 0, z: -205.4 }, // 13: escape valve / north duct junction
  { x: 0, z: -210.5 }, // 14: escape mid before isolation gate
  { x: 0, z: -216.4 }, // 15: escape south after gate / south duct junction
  { x: -3.8, z: -205.4 }, // 16: duct north
  { x: -3.8, z: -210.9 }, // 17: duct mid
  { x: -3.8, z: -216.4 }, // 18: duct south
  { x: 0, z: -224.0 }, // 19: escape deep corridor
  { x: 0, z: -232.0 }, // 20: lift approach
  { x: 0, z: -183.5 }, // 21: cmd north center
];

const SECTOR5_NAV_EDGES: readonly (readonly number[])[] = [
  [1, 2, 21], // 0
  [0, 2, 3, 7, 21], // 1
  [0, 1, 4, 9, 21], // 2
  [1, 5, 7], // 3
  [2, 6, 9], // 4
  [3, 6, 7, 11], // 5
  [4, 5, 9, 11], // 6
  [1, 3, 5, 8], // 7
  [7], // 8
  [2, 4, 6, 10], // 9
  [9], // 10
  [5, 6, 12], // 11
  [11, 13], // 12
  [12, 14, 16], // 13
  [13, 15], // 14
  [14, 18, 19], // 15
  [13, 17], // 16
  [16, 18], // 17
  [15, 17], // 18
  [15, 20], // 19
  [19], // 20
  [0, 1, 2], // 21
];

export class HorrorEngine {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: HudSnapshot) => void;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private composer: EffectComposer | null = null;
  private vhsPass: ShaderPass | null = null;
  private textures: ProceduralTextureSet;
  private world: WorldHandles;
  private entity: EntityRig;
  private audio = new HorrorAudioEngine();

  private flashlight: THREE.SpotLight;
  private flashlightTarget: THREE.Object3D;
  private cameraFillLight: THREE.PointLight;
  private hemiLight: THREE.HemisphereLight;
  private lightPool: THREE.PointLight[] = [];
  private readonly lightPoolBestIdx = new Int32Array(6);
  private readonly lightPoolBestDist = new Float32Array(6);
  private lightsEmergencyRed = false;
  private pausedRenderAccum = 0;

  // Pre-allocated AI navgraph & whisker scratch buffers (zero GC per frame)
  private readonly navVisited = new Uint8Array(SECTOR5_NAV_NODES.length);
  private readonly navParent = new Int8Array(SECTOR5_NAV_NODES.length);
  private readonly navQueue = new Int8Array(SECTOR5_NAV_NODES.length);
  private readonly navPath: number[] = [];
  private readonly whiskerOffsets = new Float32Array(7);
  private navCacheTime = -1;
  private navCacheEx = 0;
  private navCacheEz = 0;
  private navCacheGx = 0;
  private navCacheGz = 0;
  private navCacheShutterActive = true;
  private navCacheGateActive = false;
  private navCacheResultX = 0;
  private navCacheResultZ = 0;

  private clock = new THREE.Clock();
  private elapsed = 0;
  private frameId = 0;
  private disposed = false;
  private contextLost = false;

  // Game & Player state
  private phase: GamePhase = 'title';
  private playerPos = new THREE.Vector3(0, PLAYER_EYE_HEIGHT, 7.8);
  private yaw = 0;
  private pitch = 0;
  private headBobPhase = 0;
  private footstepAccum = 0;
  private entityFootstepAccum = 0;
  private stamina = 100;
  private battery = 100;
  private batteryOutTimer = 0;
  private readonly batteryOutDuration = 3.6;
  private batteryOutFootstepAccum = 0;
  private lowBatteryWarned = false;
  private criticalBatteryWarned = false;
  private flashlightOn = true;
  private timecodeSeconds = 0;

  // Input state
  private heldKeys = new Set<string>();
  private pointerLocked = false;
  private isDraggingLook = false;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private virtualMoveX = 0;
  private virtualMoveY = 0;
  private mobileSprint = false;
  private touchMode =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(pointer: coarse)').matches);
  private lastTouchAt = 0;

  // Progression & Scare Director
  private hasMainFuse = false;
  private hasMasterKey = false;
  private breakerPulled = false;
  private substationBreakerPulled = false;
  private finalTapeCollected = false;
  private collectedLogs: TruthLog[] = [];
  private scareCount = 0;
  private deathReason = '';
  private subtitle: string | null = null;
  private subtitleTimer = 0;
  private currentInteractPrompt: string | null = null;
  private dustPoints: THREE.Points;
  private dustGeo: THREE.BufferGeometry;
  private dustMat: THREE.PointsMaterial;
  private dustTex: THREE.CanvasTexture;

  private triggeredScares = new Set<string>();
  private entityMode: EntityAnimMode = 'idle';
  private entityVisible = false;
  private entityTimer = 0;
  private entityChaseActive = false;
  private chaseIntroTimer = 0;
  private chaseIntroTargetX = 0;
  private chaseIntroTargetZ = -179.0;
  private pendingBreakerScare = false;
  private safeRoomPhase:
    | 'idle'
    | 'rushing_in'
    | 'banging_door'
    | 'stalking_glass'
    | 'walking_away'
    | 'done' = 'idle';
  private safeRoomTimer = 0;
  private safeRoomDoorImpactFired = false;
  private tunnelAmbushActive = false;
  private tunnelAmbushZ = -81;
  private tunnelAmbushLurking = false;
  private entityStalkerActive = false;
  private entityStunTimer = 0;
  private steamCloudTimer = 0;
  private elevatorWaitTimer = 0;

  // Sight-gated vanish scare & smart AI state
  private playerVelX = 0;
  private playerVelZ = 0;
  private playerMoving = false;
  private playerSprinting = false;
  private scareAwaitSight = false;
  private scareMinDot = 0.6;
  private scareMaxDist = 22;
  private scareRequireLOS = true;
  private scareOnSeen: (() => void) | null = null;
  private scareBoundsCheck: (() => boolean) | null = null;
  private entityLastKnownX = 0;
  private entityLastKnownZ = -188;
  private entityAlertState: 'hunting' | 'investigating' | 'intercepting' = 'hunting';
  private entityMemoryTimer = 0;
  private entityStuckTimer = 0;
  private entityLastPosX = 0;
  private entityLastPosZ = 0;
  private entityWhiskerSign = 1;
  private elevatorCutsceneTimer = 0;
  private elevatorScareFired = false;
  private elevatorDiveStartX = 0;
  private elevatorDiveStartZ = -234.0;
  private elevatorDiveStartYaw = 0;
  private elevatorDiveYOffset = 0;
  private elevatorDoorCloseStarted = false;
  private elevatorDoorSlammed = false;
  private elevatorAscendNotified = false;
  private elevatorDoorStartAbsX = 1.55;
  private elevatorChaseStartX = 0;
  private elevatorChaseStartZ = -221.5;

  // Visual FX & Brightness state
  private brightness = 0;
  private vhsGlitch = 0;
  private cameraShake = 0;
  private flashStrength = 0;
  private flashColor: 'red' | 'white' = 'red';
  private jumpscareHoldTimer = 0;
  private jumpscareDirX = 0;
  private jumpscareDirZ = -1;
  private sirenTimer = 0;
  private lastHudPush = 0;

  // Bound listeners for cleanup
  private boundResize: () => void;
  private boundKeyDown: (e: KeyboardEvent) => void;
  private boundKeyUp: (e: KeyboardEvent) => void;
  private boundBlur: () => void;
  private boundMouseMove: (e: MouseEvent) => void;
  private boundMouseDown: (e: MouseEvent) => void;
  private boundMouseUp: () => void;
  private boundPointerLockChange: () => void;
  private boundContextLost: (e: Event) => void;
  private boundContextRestored: () => void;
  private boundVisibilityChange: () => void;
  private boundTouchStart: () => void;

  constructor(
    container: HTMLElement,
    onHudUpdate: (snapshot: HudSnapshot) => void,
  ) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.isSoftwareGl = detectSoftwareWebGL();
    this.brightness = this.loadSavedBrightness();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.22;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x030405);
    this.scene.fog = new THREE.FogExp2(0x030405, 0.052);

    // Oppressive underground darkness (flashlight still strongly needed in unlit zones)
    this.hemiLight = new THREE.HemisphereLight(0x303e3a, 0x0d1013, 0.125);
    this.scene.add(this.hemiLight);

    const initialFov = width / height < 0.85 ? 86 : 72;
    this.camera = new THREE.PerspectiveCamera(initialFov, width / height, 0.1, 42);
    this.camera.position.copy(this.playerPos);

    // Subtle close-range bounce so obstacles at arm's reach read without erasing darkness
    this.cameraFillLight = new THREE.PointLight(0xdbeafe, 0.14, 3.0, 1.5);
    this.scene.add(this.cameraFillLight);

    // Fixed-size PointLight pool (evaluates only nearest 6 active lights with zero shader recompile)
    for (let i = 0; i < 6; i++) {
      const pl = new THREE.PointLight(0xffffff, 0, 16, 1.45);
      this.scene.add(pl);
      this.lightPool.push(pl);
    }

    // Player Flashlight (primary high-contrast beam in deep darkness)
    this.flashlight = new THREE.SpotLight(
      0xfff8eb,
      72.0,
      52,
      Math.PI / 3.45,
      0.68,
      0.88,
    );
    this.flashlight.castShadow = !this.isSoftwareGl;
    this.flashlight.shadow.mapSize.width = 512;
    this.flashlight.shadow.mapSize.height = 512;
    this.flashlight.shadow.bias = -0.0005;
    this.flashlight.shadow.normalBias = 0.02;
    this.flashlightTarget = new THREE.Object3D();
    this.scene.add(this.flashlight);
    this.scene.add(this.flashlightTarget);
    this.flashlight.target = this.flashlightTarget;

    const maxAniso = Math.min(this.renderer.capabilities.getMaxAnisotropy(), 2);
    this.textures = createProceduralTextures(maxAniso);
    this.flashlight.map = this.textures.flashlightCookie;

    this.world = buildSubwayWorld(this.scene, this.textures, {
      onPickupFuse: () => this.handlePickupFuse(),
      onPullBreaker: () => this.handlePullBreaker(),
      onPickupKey: () => this.handlePickupKey(),
      onToggleOfficeDoor: () => this.handleToggleOfficeDoor(),
      onOpenDoor2: () => this.handleOpenDoor2(),
      onOpenDoor3: () => this.handleOpenDoor3(),
      onPullSubstationBreaker: () => this.handlePullSubstationBreaker(),
      onOpenDoor4: () => this.handleOpenDoor4(),
      onPickupLog: (id) => this.handlePickupLog(id),
      onPickupBattery: (id, obj) => this.handlePickupBattery(id, obj),
      onPickupFinalTape: () => this.handlePickupFinalTape(),
      onPullSteamValve: () => this.handlePullSteamValve(),
      onPullEscapeSwitch: () => this.handlePullEscapeSwitch(),
      onTriggerElevator: () => this.handleTriggerElevator(),
    });

    this.entity = createSubwayEntity(
      this.textures.contactShadow,
      this.textures.concreteBump,
    );
    this.entity.group.visible = false;
    this.scene.add(this.entity.group);

    // Subtle volumetric underground dust motes catching flashlight & lamps
    const dustCanvas = document.createElement('canvas');
    dustCanvas.width = 32;
    dustCanvas.height = 32;
    const dCtx = dustCanvas.getContext('2d')!;
    const dGrad = dCtx.createRadialGradient(16, 16, 1, 16, 16, 15);
    dGrad.addColorStop(0, 'rgba(235, 240, 236, 0.9)');
    dGrad.addColorStop(1, 'rgba(235, 240, 236, 0)');
    dCtx.fillStyle = dGrad;
    dCtx.fillRect(0, 0, 32, 32);
    this.dustTex = new THREE.CanvasTexture(dustCanvas);

    const dustCount = 460;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 20;
      dustPositions[i * 3 + 1] = 0.25 + Math.random() * 3.1;
      dustPositions[i * 3 + 2] = 9 - Math.random() * 248;
    }
    this.dustGeo = new THREE.BufferGeometry();
    this.dustGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(dustPositions, 3),
    );
    this.dustMat = new THREE.PointsMaterial({
      size: 0.048,
      map: this.dustTex,
      color: 0xcbd5ce,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
    });
    this.dustPoints = new THREE.Points(this.dustGeo, this.dustMat);
    this.scene.add(this.dustPoints);

    // Setup Post-Processing (GPU only)
    if (!this.isSoftwareGl) {
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.vhsPass = new ShaderPass(VHSShader);
      this.vhsPass.uniforms.uResolution.value.set(width, height);
      this.vhsPass.uniforms.uBrightness.value = this.brightness / 100;
      this.composer.addPass(this.vhsPass);

      this.renderer.compile(this.scene, this.camera);
    }

    this.applyBrightness();

    // Bind events
    this.boundResize = () => this.onResize();
    this.boundKeyDown = (e) => this.onKeyDown(e);
    this.boundKeyUp = (e) => this.onKeyUp(e);
    this.boundBlur = () => this.heldKeys.clear();
    this.boundMouseMove = (e) => this.onMouseMove(e);
    this.boundMouseDown = (e) => this.onMouseDown(e);
    this.boundMouseUp = () => {
      this.isDraggingLook = false;
    };
    this.boundPointerLockChange = () => {
      this.pointerLocked =
        document.pointerLockElement === this.renderer.domElement;
      this.pushHud(true);
    };
    this.boundContextLost = (e) => {
      e.preventDefault();
      this.contextLost = true;
      this.pushHud(true);
    };
    this.boundContextRestored = () => {
      this.contextLost = false;
      this.onResize();
      this.applyBrightness();
      this.pushHud(true);
    };
    this.boundVisibilityChange = () => {
      if (!document.hidden) {
        this.audio.unlock();
        this.clock.getDelta();
        this.onResize();
      } else {
        this.heldKeys.clear();
      }
    };
    this.boundTouchStart = () => {
      this.lastTouchAt = performance.now();
      this.audio.unlock();
      if (!this.touchMode) {
        this.touchMode = true;
        this.pushHud(true);
      }
    };

    window.addEventListener('resize', this.boundResize);
    window.addEventListener('orientationchange', this.boundResize);
    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    window.addEventListener('blur', this.boundBlur);
    window.addEventListener('mousemove', this.boundMouseMove);
    window.addEventListener('mouseup', this.boundMouseUp);
    window.addEventListener('touchstart', this.boundTouchStart, {
      passive: true,
    });
    this.renderer.domElement.addEventListener('mousedown', this.boundMouseDown);
    document.addEventListener('pointerlockchange', this.boundPointerLockChange);
    document.addEventListener('visibilitychange', this.boundVisibilityChange);
    this.renderer.domElement.addEventListener(
      'webglcontextlost',
      this.boundContextLost,
    );
    this.renderer.domElement.addEventListener(
      'webglcontextrestored',
      this.boundContextRestored,
    );

    this.pushHud(true);
    this.tick();
  }

  // =========================================================================
  // Public Control API (Called by React Game Shell)
  // =========================================================================
  public startGame(): void {
    this.audio.unlock();
    this.resetWorldState();
    this.phase = 'intro_story';
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    this.pushHud(true);
  }

  public finishIntroStory(): void {
    if (this.phase !== 'intro_story') return;
    this.audio.unlock();
    this.audio.playFlashlightClick();
    this.phase = 'playing';
    this.showSubtitle(
      '「妹・美咲が消えた旧地下鉄の廃駅。左手のロッカー室でヒューズを探し、配電室の電源を入れろ。」',
      5.5,
    );
    this.requestLockSafe();
    this.pushHud(true);
  }

  public finishEndingStory(): void {
    if (this.phase !== 'ending_story') return;
    this.audio.unlock();
    this.audio.playFlashlightClick();
    this.phase = 'ending';
    this.pushHud(true);
  }

  public playStoryStepSound(): void {
    this.audio.unlock();
    this.audio.playFlashlightClick();
  }

  public resumeGame(): void {
    if (this.phase !== 'paused') return;
    this.audio.unlock();
    this.phase = 'playing';
    this.requestLockSafe();
    this.pushHud(true);
  }

  public pauseGame(): void {
    if (this.phase !== 'playing') return;
    this.phase = 'paused';
    this.heldKeys.clear();
    this.virtualMoveX = 0;
    this.virtualMoveY = 0;
    this.mobileSprint = false;
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    this.pushHud(true);
  }

  public restartCheckpoint(): void {
    this.audio.unlock();
    const sector: SectorId = this.finalTapeCollected
      ? 5
      : this.getCurrentSector();

    const resetInteractables = (ids: string[], enabled = true) => {
      const idSet = new Set(ids);
      this.world.interactables.forEach((item) => {
        if (idSet.has(item.id)) {
          item.enabled = enabled;
          item.mesh.visible = true;
        }
      });
    };

    const dropLogs = (ids: string[]) => {
      const idSet = new Set(ids);
      this.collectedLogs = this.collectedLogs.filter((l) => !idSet.has(l.id));
    };

    const dropScares = (ids: string[]) => {
      for (const id of ids) {
        this.triggeredScares.delete(id);
      }
    };

    if (sector === 1) {
      this.resetWorldState();
    } else if (sector === 2) {
      this.playerPos.set(0, PLAYER_EYE_HEIGHT, -34.5);
      this.yaw = 0;

      // Reset all Sector 2 progression, doors, scares, logs & pickups
      dropScares(['story_train', 's2_window_peek']);
      dropLogs(['log_train', 'log2']);
      this.safeRoomPhase = 'idle';
      this.safeRoomTimer = 0;
      this.safeRoomDoorImpactFired = false;
      this.hasMasterKey = false;

      this.world.officeDoor.closed = false;
      this.world.officeDoor.doorPanel.position.x = -4.22;
      this.world.officeDoor.collider.active = false;
      this.world.officeDoor.ledMat.color.setHex(0x52525b);
      this.world.officeDoor.ledMat.emissive.setHex(0x27272a);
      this.world.officeDoor.ledMat.emissiveIntensity = 0.8;
      this.world.officeLamp.shattered = false;
      this.world.officeLamp.light.color.setHex(0xffb454);
      this.world.officeLamp.light.intensity = 3.4;
      this.world.officeLamp.bulbMat.color.setHex(0xfef08a);
      this.world.officeLamp.bulbMat.emissive.setHex(0xf59e0b);
      this.world.officeLamp.bulbMat.emissiveIntensity = 2.5;
      this.world.officeLamp.crtMat.emissive.setHex(0x4ade80);
      this.world.officeLamp.crtMat.emissiveIntensity = 0.55;

      this.world.door2.open = false;
      this.world.door2.doorPanel.position.y = 1.525;
      this.world.door2.collider.active = true;

      resetInteractables(
        ['master_key', 'door2_lock', 'battery_catwalk', 'battery_s2', 'log_train', 'log2'],
        true,
      );
      resetInteractables(['office_door_btn'], false);
    } else if (sector === 3) {
      this.playerPos.set(0, PLAYER_EYE_HEIGHT, -78.5);
      this.yaw = 0;
      this.hasMasterKey = false;

      // Reset all Sector 3 scares, gate, logs & pickups
      dropScares(['story_tunnel', 's3_gallery_peek', 's4_tunnel_ambush']);
      dropLogs(['log3']);

      this.world.door3.open = false;
      this.world.door3.doorPanel.position.y = 1.525;
      this.world.door3.collider.active = true;

      resetInteractables(['door3_lock', 'battery_gallery', 'battery1', 'log3'], true);
    } else if (sector === 4) {
      this.playerPos.set(0, PLAYER_EYE_HEIGHT, -120.5);
      this.yaw = 0;
      this.hasMasterKey = false;

      // Reset all Sector 4 breaker, gate, scares, logs & pickups
      dropScares([
        'story_substation',
        'story_excavation',
        's4_borehole_peek',
        's4_borehole_flash',
        's4_passage_shadow',
      ]);
      dropLogs(['log_substation', 'log_misaki_bag', 'log_excavation']);

      this.substationBreakerPulled = false;
      this.world.substationBreaker.pulled = false;
      this.world.substationBreaker.leverPivot.rotation.x = -0.6;
      this.world.substationBreaker.ledMat.color.setHex(0xef4444);
      this.world.substationBreaker.ledMat.emissive.setHex(0xef4444);

      this.world.door4.open = false;
      this.world.door4.doorPanel.position.y = 1.525;
      this.world.door4.collider.active = true;

      resetInteractables(
        [
          'substation_breaker',
          'door4_lock',
          'battery_s4_bore',
          'battery_s4_pass',
          'log_substation',
          'log_misaki_bag',
          'log_excavation',
        ],
        true,
      );
    } else {
      this.playerPos.set(0, PLAYER_EYE_HEIGHT, this.finalTapeCollected ? -191.5 : -178.5);
      this.yaw = 0;
      this.hasMasterKey = false;
      if (!this.finalTapeCollected) {
        this.world.s5EntryGate.open = true;
        this.world.s5EntryGate.doorPanel.position.y = 4.5;
        this.world.s5EntryGate.collider.active = false;
        dropScares(['story_bunker']);
        dropLogs(['log_escape_cam', 'log_bunker']);
        resetInteractables(['battery_s5', 'log_escape_cam', 'log_bunker', 'final_tape'], true);
      } else {
        this.world.s5EntryGate.open = false;
        this.world.s5EntryGate.doorPanel.position.y = 1.525;
        this.world.s5EntryGate.collider.active = true;
      }
    }

    this.pitch = 0;
    this.stamina = 100;
    this.battery = Math.max(this.battery, 75);
    this.batteryOutTimer = 0;
    this.batteryOutFootstepAccum = 0;
    this.lowBatteryWarned = false;
    this.criticalBatteryWarned = false;
    this.flashlightOn = true;
    this.subtitle = null;
    this.subtitleTimer = 0;
    this.currentInteractPrompt = null;
    this.entityVisible = false;
    this.entity.group.visible = false;
    this.entityTimer = 0;
    this.jumpscareHoldTimer = 0;
    this.entityStunTimer = 0;
    this.tunnelAmbushActive = false;
    this.tunnelAmbushLurking = false;
    this.entityStalkerActive = false;
    this.clearActiveScareState();
    this.steamCloudTimer = 0;
    this.elevatorWaitTimer = 0;
    this.elevatorCutsceneTimer = 0;
    this.elevatorScareFired = false;
    this.elevatorDiveYOffset = 0;
    this.elevatorDoorCloseStarted = false;
    this.elevatorDoorSlammed = false;
    this.elevatorAscendNotified = false;
    this.chaseIntroTimer = 0;
    this.deathReason = '';
    this.entityChaseActive = this.finalTapeCollected;
    this.entityLastKnownX = this.playerPos.x;
    this.entityLastKnownZ = this.playerPos.z;
    this.entityAlertState = 'hunting';
    this.entityMemoryTimer = 0;
    this.entityStuckTimer = 0;
    this.navCacheTime = -1;
    if (!this.finalTapeCollected && this.lightsEmergencyRed) {
      this.lightsEmergencyRed = false;
      for (const fl of this.world.flickerLights) {
        fl.light.color.setHex(fl.origColorHex);
        fl.bulbMat.color.setHex(fl.origColorHex);
        fl.bulbMat.emissive.setHex(fl.origColorHex);
      }
    }
    this.applyBrightness();

    if (this.finalTapeCollected) {
      // Reset escape gimmicks & escape corridor battery cleanly so player can replay Sector 5 escape fairly
      this.world.shutter4.open = true;
      this.world.shutter4.doorPanel.position.y = 4.5;
      this.world.shutter4.collider.active = false;

      this.world.steamValve.used = false;
      this.world.steamValve.wheelPivot.rotation.z = 0;
      this.world.steamValve.steamCloud.visible = false;
      this.world.steamValve.steamMat.opacity = 0;

      this.world.escapeSwitch.pulled = false;
      this.world.escapeSwitch.leverPivot.rotation.x = -0.6;
      this.world.escapeSwitch.ledMat.color.setHex(0xef4444);
      this.world.escapeSwitch.ledMat.emissive.setHex(0xef4444);

      this.world.escapeGate.open = false;
      this.world.escapeGate.doorPanel.position.y = 1.525;
      this.world.escapeGate.collider.active = true;

      this.world.elevator.waiting = false;
      this.world.elevator.arrived = false;
      this.world.elevator.closing = false;
      this.world.elevator.leftDoor.position.x = -0.56;
      this.world.elevator.rightDoor.position.x = 0.56;
      this.world.elevator.doorCollider.active = true;
      this.world.elevator.statusLight.color.setHex(0xef4444);
      this.world.elevator.statusLight.emissive.setHex(0xef4444);

      resetInteractables(['steam_valve', 'escape_switch', 'battery_s5_esc'], true);
      resetInteractables(['elevator_btn'], true);
      const elev = this.world.interactables.find((i) => i.id === 'elevator_btn');
      if (elev) elev.prompt = '[E] 非常リフトを呼び出す';

      this.entity.group.position.set(2.8, 0, -178.5);
      this.entityLastPosX = 2.8;
      this.entityLastPosZ = -178.5;
      this.entityVisible = true;
      this.entity.group.visible = true;
      this.entityMode = 'rush';
    }
    this.phase = 'playing';
    this.requestLockSafe();
    this.pushHud(true);
  }

  public returnToTitle(): void {
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    this.resetWorldState();
    this.phase = 'title';
    this.pushHud(true);
  }

  public toggleMute(): void {
    this.audio.unlock();
    this.audio.setMuted(!this.audio.isMuted());
    this.pushHud(true);
  }

  public setBrightness(value: number): void {
    const clamped = THREE.MathUtils.clamp(Math.round(value / 5) * 5, -30, 45);
    this.brightness = clamped;
    try {
      window.localStorage.setItem('subway_vhs_brightness', String(clamped));
    } catch {
      // Ignore storage restrictions
    }
    this.applyBrightness();
    this.pushHud(true);
  }

  private loadSavedBrightness(): number {
    try {
      const raw = window.localStorage.getItem('subway_vhs_brightness');
      if (raw === null) return 0;
      const parsed = Number(raw);
      if (!Number.isFinite(parsed)) return 0;
      return THREE.MathUtils.clamp(Math.round(parsed / 5) * 5, -30, 45);
    } catch {
      return 0;
    }
  }

  private applyBrightness(): void {
    const b = this.brightness / 100;
    this.renderer.toneMappingExposure = THREE.MathUtils.clamp(
      1.22 + b * 0.75,
      0.85,
      1.56,
    );
    this.hemiLight.intensity = THREE.MathUtils.clamp(
      0.125 + b * 0.20,
      0.05,
      0.215,
    );
    if (this.vhsPass) {
      this.vhsPass.uniforms.uBrightness.value = b;
    }
    if (
      this.phase !== 'jumpscare_dead' &&
      this.chaseIntroTimer <= 0 &&
      !this.world?.elevator.closing
    ) {
      this.cameraFillLight.color.setHex(0xdbeafe);
      this.cameraFillLight.intensity = THREE.MathUtils.clamp(
        0.14 + b * 0.24,
        0.05,
        0.25,
      );
      this.cameraFillLight.distance = THREE.MathUtils.clamp(
        3.0 + b * 1.8,
        2.0,
        3.9,
      );
    }
  }

  public unlockAudio(): void {
    this.audio.unlock();
  }

  public setVirtualMove(x: number, y: number): void {
    this.virtualMoveX = THREE.MathUtils.clamp(x, -1, 1);
    this.virtualMoveY = THREE.MathUtils.clamp(y, -1, 1);
  }

  public applyTouchLook(dx: number, dy: number): void {
    if (
      this.phase !== 'playing' ||
      this.chaseIntroTimer > 0 ||
      this.world.elevator.closing
    ) {
      return;
    }
    this.yaw -= dx * 0.0068;
    this.pitch -= dy * 0.0052;
    this.pitch = THREE.MathUtils.clamp(this.pitch, -1.25, 1.25);
  }

  public toggleMobileSprint(): void {
    if (this.phase !== 'playing') return;
    this.audio.unlock();
    this.mobileSprint = !this.mobileSprint;
    this.pushHud(true);
  }

  public toggleFlashlight(): void {
    if (this.phase !== 'playing') return;
    this.audio.unlock();
    if (this.battery <= 0) {
      this.flashlightOn = false;
      this.audio.playFlashlightClick();
      this.showSubtitle('バッテリーが完全に切れている……！予備電池を探せ！', 2.4);
      this.pushHud(true);
      return;
    }
    this.flashlightOn = !this.flashlightOn;
    this.audio.playFlashlightClick();
    this.pushHud(true);
  }

  public triggerInteract(): void {
    if (
      this.phase !== 'playing' ||
      this.chaseIntroTimer > 0 ||
      this.world.elevator.closing
    ) {
      return;
    }
    this.audio.unlock();
    this.tryInteract();
  }

  private requestLockSafe(): void {
    if (this.touchMode || performance.now() - this.lastTouchAt < 800) {
      return;
    }
    try {
      const p = this.renderer.domElement.requestPointerLock?.() as
        | Promise<void>
        | undefined;
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // Pointer lock rejected by sandbox/iframe; drag-to-look fallback remains active
        });
      }
    } catch {
      // Safe fallback
    }
  }

  private resetWorldState(): void {
    this.playerPos.set(0, PLAYER_EYE_HEIGHT, 7.8);
    this.yaw = 0;
    this.pitch = 0;
    this.stamina = 100;
    this.battery = 100;
    this.batteryOutTimer = 0;
    this.batteryOutFootstepAccum = 0;
    this.lowBatteryWarned = false;
    this.criticalBatteryWarned = false;
    this.flashlightOn = true;
    this.virtualMoveX = 0;
    this.virtualMoveY = 0;
    this.mobileSprint = false;
    this.timecodeSeconds = 0;
    this.hasMainFuse = false;
    this.hasMasterKey = false;
    this.breakerPulled = false;
    this.substationBreakerPulled = false;
    this.finalTapeCollected = false;
    this.collectedLogs = [];
    this.scareCount = 0;
    this.deathReason = '';
    this.subtitle = null;
    this.subtitleTimer = 0;
    this.triggeredScares.clear();

    this.entityVisible = false;
    this.entity.group.visible = false;
    this.entityChaseActive = false;
    this.chaseIntroTimer = 0;
    this.entityTimer = 0;
    this.clearActiveScareState();
    this.pendingBreakerScare = false;
    this.safeRoomPhase = 'idle';
    this.safeRoomTimer = 0;
    this.safeRoomDoorImpactFired = false;
    this.tunnelAmbushActive = false;
    this.tunnelAmbushLurking = false;
    this.entityStalkerActive = false;
    this.entityStunTimer = 0;
    this.entityAlertState = 'hunting';
    this.entityMemoryTimer = 0;
    this.entityStuckTimer = 0;
    this.navCacheTime = -1;
    if (this.lightsEmergencyRed) {
      this.lightsEmergencyRed = false;
      for (const fl of this.world.flickerLights) {
        fl.light.color.setHex(fl.origColorHex);
        fl.bulbMat.color.setHex(fl.origColorHex);
        fl.bulbMat.emissive.setHex(fl.origColorHex);
      }
    }
    this.steamCloudTimer = 0;
    this.elevatorWaitTimer = 0;
    this.elevatorCutsceneTimer = 0;
    this.elevatorScareFired = false;
    this.elevatorDiveYOffset = 0;
    this.elevatorDoorCloseStarted = false;
    this.elevatorDoorSlammed = false;
    this.elevatorAscendNotified = false;
    this.jumpscareHoldTimer = 0;
    this.vhsGlitch = 0;
    this.cameraShake = 0;
    this.flashStrength = 0;
    this.applyBrightness();

    // Reset world objects
    this.world.breaker.pulled = false;
    this.world.breaker.leverPivot.rotation.x = -0.6;
    this.world.breaker.ledMat.color.setHex(0xef4444);
    this.world.breaker.ledMat.emissive.setHex(0xef4444);

    this.world.substationBreaker.pulled = false;
    this.world.substationBreaker.leverPivot.rotation.x = -0.6;
    this.world.substationBreaker.ledMat.color.setHex(0xef4444);
    this.world.substationBreaker.ledMat.emissive.setHex(0xef4444);

    this.world.shutter1.open = false;
    this.world.shutter1.doorPanel.position.y = 1.525;
    this.world.shutter1.collider.active = true;

    this.world.door2.open = false;
    this.world.door2.doorPanel.position.y = 1.525;
    this.world.door2.collider.active = true;

    this.world.door3.open = false;
    this.world.door3.doorPanel.position.y = 1.525;
    this.world.door3.collider.active = true;

    this.world.door4.open = false;
    this.world.door4.doorPanel.position.y = 1.525;
    this.world.door4.collider.active = true;

    this.world.s5EntryGate.open = true;
    this.world.s5EntryGate.doorPanel.position.y = 4.5;
    this.world.s5EntryGate.collider.active = false;

    this.world.shutter4.open = false;
    this.world.shutter4.doorPanel.position.y = 1.525;
    this.world.shutter4.collider.active = true;

    this.world.escapeGate.open = true;
    this.world.escapeGate.doorPanel.position.y = 4.5;
    this.world.escapeGate.collider.active = false;

    this.world.steamValve.used = false;
    this.world.steamValve.wheelPivot.rotation.z = 0;
    this.world.steamValve.steamCloud.visible = false;
    this.world.steamValve.steamMat.opacity = 0;

    this.world.escapeSwitch.pulled = false;
    this.world.escapeSwitch.leverPivot.rotation.x = -0.6;
    this.world.escapeSwitch.ledMat.color.setHex(0xef4444);
    this.world.escapeSwitch.ledMat.emissive.setHex(0xef4444);

    this.world.officeDoor.closed = false;
    this.world.officeDoor.doorPanel.position.x = -4.22;
    this.world.officeDoor.collider.active = false;
    this.world.officeDoor.ledMat.color.setHex(0x52525b);
    this.world.officeDoor.ledMat.emissive.setHex(0x27272a);
    this.world.officeDoor.ledMat.emissiveIntensity = 0.8;

    this.world.officeLamp.shattered = false;
    this.world.officeLamp.light.color.setHex(0xffb454);
    this.world.officeLamp.light.intensity = 3.4;
    this.world.officeLamp.bulbMat.color.setHex(0xfef08a);
    this.world.officeLamp.bulbMat.emissive.setHex(0xf59e0b);
    this.world.officeLamp.bulbMat.emissiveIntensity = 2.5;
    this.world.officeLamp.crtMat.emissive.setHex(0x4ade80);
    this.world.officeLamp.crtMat.emissiveIntensity = 0.55;

    this.world.elevator.waiting = false;
    this.world.elevator.arrived = false;
    this.world.elevator.closing = false;
    this.world.elevator.leftDoor.position.x = -0.56;
    this.world.elevator.rightDoor.position.x = 0.56;
    this.world.elevator.doorCollider.active = true;
    this.world.elevator.statusLight.color.setHex(0xef4444);
    this.world.elevator.statusLight.emissive.setHex(0xef4444);

    this.world.sirenLights.forEach((l) => {
      l.intensity = 0;
    });

    this.world.interactables.forEach((item) => {
      item.enabled =
        item.id !== 'elevator_btn' &&
        item.id !== 'steam_valve' &&
        item.id !== 'escape_switch' &&
        item.id !== 'office_door_btn';
      item.mesh.visible = true;
      if (item.id === 'breaker') {
        item.prompt = '[E] 主電源ブレーカーを入れる（要：ヒューズ）';
      } else if (item.id === 'elevator_btn') {
        item.prompt = '[E] 非常リフトを呼び出す';
      }
    });
  }

  // =========================================================================
  // Event Handlers
  // =========================================================================
  private onResize(): void {
    const w = Math.max(1, this.container.clientWidth || window.innerWidth);
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.fov = w / h < 0.85 ? 86 : 72;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (this.composer && this.vhsPass) {
      this.composer.setSize(w, h);
      this.vhsPass.uniforms.uResolution.value.set(w, h);
    }
  }

  private onKeyDown(e: KeyboardEvent): void {
    this.audio.unlock();
    if (
      this.touchMode &&
      (e.code === 'KeyW' ||
        e.code === 'KeyA' ||
        e.code === 'KeyS' ||
        e.code === 'KeyD' ||
        e.code === 'KeyF' ||
        e.code === 'KeyE' ||
        e.code === 'ShiftLeft')
    ) {
      this.touchMode = false;
      this.virtualMoveX = 0;
      this.virtualMoveY = 0;
      this.mobileSprint = false;
      this.pushHud(true);
    }
    if (this.phase === 'playing') {
      if (!this.heldKeys.has(e.code)) {
        if (e.code === 'KeyF') {
          this.toggleFlashlight();
        } else if (
          e.code === 'KeyE' &&
          this.chaseIntroTimer <= 0 &&
          !this.world.elevator.closing
        ) {
          this.tryInteract();
        } else if (e.code === 'KeyM') {
          this.toggleMute();
        } else if (e.code === 'Escape') {
          this.pauseGame();
        }
      }
      this.heldKeys.add(e.code);
    } else if (this.phase === 'paused' && e.code === 'Escape') {
      this.resumeGame();
    } else if (
      this.phase === 'title' &&
      !(e.target instanceof HTMLInputElement) &&
      (e.code === 'Enter' || e.code === 'Space')
    ) {
      e.preventDefault();
      this.startGame();
    } else if (this.phase === 'jumpscare_dead' && (e.code === 'Enter' || e.code === 'KeyR')) {
      this.restartCheckpoint();
    }
  }

  private onKeyUp(e: KeyboardEvent): void {
    this.heldKeys.delete(e.code);
  }

  private onMouseDown(e: MouseEvent): void {
    if (this.phase !== 'playing') return;
    if (performance.now() - this.lastTouchAt < 800) return;
    this.audio.unlock();
    if (!this.pointerLocked) {
      this.requestLockSafe();
      this.isDraggingLook = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    } else if (
      e.button === 0 &&
      this.chaseIntroTimer <= 0 &&
      !this.world.elevator.closing
    ) {
      this.tryInteract();
    }
  }

  private onMouseMove(e: MouseEvent): void {
    if (
      this.phase !== 'playing' ||
      this.chaseIntroTimer > 0 ||
      this.world.elevator.closing
    ) {
      return;
    }
    if (performance.now() - this.lastTouchAt < 800) return;
    const sensitivity = 0.0023;
    if (this.pointerLocked) {
      this.yaw -= e.movementX * sensitivity;
      this.pitch -= e.movementY * sensitivity;
      this.pitch = THREE.MathUtils.clamp(this.pitch, -1.25, 1.25);
    } else if (this.isDraggingLook) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.yaw -= dx * 0.0042;
      this.pitch -= dy * 0.0036;
      this.pitch = THREE.MathUtils.clamp(this.pitch, -1.25, 1.25);
    }
  }

  // =========================================================================
  // Interactions & Story Beats
  // =========================================================================
  private showSubtitle(text: string, duration = 4.5): void {
    this.subtitle = text;
    this.subtitleTimer = duration;
    this.pushHud(true);
  }

  private tryInteract(): void {
    const target = this.findNearestInteractable();
    if (target) {
      target.onInteract();
      this.pushHud(true);
    }
  }

  private findNearestInteractable() {
    this.camera.getWorldDirection(_forward);
    let best: (typeof this.world.interactables)[0] | null = null;
    let bestScore = -Infinity;

    for (const item of this.world.interactables) {
      if (!item.enabled) continue;
      const dist = this.playerPos.distanceTo(item.position);
      if (dist > item.radius) continue;
      _vec3A.subVectors(item.position, this.playerPos).normalize();
      const dot = _forward.dot(_vec3A);
      if (dot > 0.55) {
        const score = dot * 2 - dist * 0.35;
        if (score > bestScore) {
          bestScore = score;
          best = item;
        }
      }
    }
    return best;
  }

  private handlePickupFuse(): void {
    this.hasMainFuse = true;
    this.audio.playPickup();
    const fItem = this.world.interactables.find((i) => i.id === 'main_fuse');
    if (fItem) fItem.enabled = false;
    const bItem = this.world.interactables.find((i) => i.id === 'breaker');
    if (bItem) bItem.prompt = '[E] 主電源ブレーカーを入れる';

    this.showSubtitle(
      '「主電源用ヒューズ」を入手した。奥の配電室でブレーカーを入れろ。',
      4.2,
    );
  }

  private handlePullBreaker(): void {
    if (!this.hasMainFuse) {
      this.audio.playFlashlightClick();
      this.showSubtitle(
        'ヒューズが抜かれている。北側の作業員ロッカー室を探せ。',
        3.8,
      );
      return;
    }

    this.breakerPulled = true;
    this.world.breaker.pulled = true;
    this.world.breaker.leverPivot.rotation.x = 0.65;
    this.world.breaker.ledMat.color.setHex(0x22c55e);
    this.world.breaker.ledMat.emissive.setHex(0x22c55e);
    this.audio.playBreakerSwitch();
    this.audio.playGateGrind();

    this.world.shutter1.open = true;
    this.world.shutter1.collider.active = false;

    const bItem = this.world.interactables.find((i) => i.id === 'breaker');
    if (bItem) bItem.enabled = false;

    this.showSubtitle(
      '主電源復旧。……連絡通路のシャッターが開いた。背後から物音がする。',
      4.5,
    );
    // Arm look-behind scare inside the breaker wing!
    this.pendingBreakerScare = true;
  }

  private handlePickupKey(): void {
    this.hasMasterKey = true;
    this.audio.playPickup();
    const kItem = this.world.interactables.find((i) => i.id === 'master_key');
    if (kItem) kItem.enabled = false;

    // Trigger high-speed Station Office ambush: must slam security door shut in time!
    this.safeRoomPhase = 'rushing_in';
    this.safeRoomTimer = 0;
    this.safeRoomDoorImpactFired = false;

    const doorBtn = this.world.interactables.find((i) => i.id === 'office_door_btn');
    if (doorBtn) doorBtn.enabled = true;
    this.world.officeDoor.ledMat.color.setHex(0xef4444);
    this.world.officeDoor.ledMat.emissive.setHex(0xef4444);
    this.world.officeDoor.ledMat.emissiveIntensity = 2.4;

    this.world.officeLamp.shattered = true;
    this.world.officeLamp.light.color.setHex(0xef4444);
    this.world.officeLamp.light.intensity = 2.8;
    this.world.officeLamp.bulbMat.color.setHex(0xef4444);
    this.world.officeLamp.bulbMat.emissive.setHex(0xef4444);
    this.world.officeLamp.bulbMat.emissiveIntensity = 1.2;
    this.world.officeLamp.crtMat.emissive.setHex(0xef4444);
    this.world.officeLamp.crtMat.emissiveIntensity = 1.4;

    this.audio.playBulbPop();
    this.audio.playSirenPulse();
    this.vhsGlitch = 0.85;
    this.cameraShake = 0.35;

    this.clearActiveScareState();
    this.tunnelAmbushActive = false;
    this.tunnelAmbushLurking = false;
    this.entityStalkerActive = false;
    this.entity.group.position.set(3.8, 0, -47.8);
    this.entityLastPosX = 3.8;
    this.entityLastPosZ = -47.8;
    this.entityVisible = true;
    this.entity.group.visible = true;
    this.entityMode = 'rush';
    this.entityTimer = 99;

    this.showSubtitle(
      '「マスターキー」入手——入口から佐伯が猛スピードで突っ込んでくる！！ 扉横のボタン([E])で急いで閉めろ！！',
      4.8,
    );
  }

  private handleToggleOfficeDoor(): void {
    if (
      this.safeRoomPhase !== 'rushing_in' ||
      this.world.officeDoor.closed ||
      this.playerPos.z > -57.5
    ) {
      return;
    }

    this.world.officeDoor.closed = true;
    this.world.officeDoor.collider.active = true;
    // Ensure player standing on threshold is cleanly nudged inside the room
    if (
      this.playerPos.z > -58.45 &&
      this.playerPos.z < -57.5 &&
      this.playerPos.x > -3.45 &&
      this.playerPos.x < -1.5
    ) {
      this.playerPos.z = -58.48;
    }

    const doorBtn = this.world.interactables.find((i) => i.id === 'office_door_btn');
    if (doorBtn) doorBtn.enabled = false;
    this.world.officeDoor.ledMat.color.setHex(0xf59e0b);
    this.world.officeDoor.ledMat.emissive.setHex(0xf59e0b);

    this.audio.playBreakerSwitch();
    this.audio.playGateGrind();

    this.safeRoomPhase = 'banging_door';
    this.safeRoomTimer = 1.65;
    this.showSubtitle('間に合った……！閉ざされた扉のすぐ外まで迫っている！！', 3.0);
  }

  private handleOpenDoor2(): void {
    if (!this.hasMasterKey) {
      this.audio.playFlashlightClick();
      this.showSubtitle('施錠されている。駅務室のマスターキーが必要だ。', 3.0);
      return;
    }
    this.hasMasterKey = false;
    this.audio.playGateGrind();
    this.world.door2.open = true;
    this.world.door2.collider.active = false;
    const d2 = this.world.interactables.find((i) => i.id === 'door2_lock');
    if (d2) d2.enabled = false;
    this.showSubtitle('浸水区画への隔壁が開いた。足元の水音に気をつけろ。', 4.0);
  }

  private handleOpenDoor3(): void {
    this.audio.playGateGrind();
    this.world.door3.open = true;
    this.world.door3.collider.active = false;
    const d3 = this.world.interactables.find((i) => i.id === 'door3_lock');
    if (d3) d3.enabled = false;
    this.showSubtitle(
      '旧地下変電所へ到達。西の試掘坑道と東の補助変電制御室を調べ、電力を復旧させろ。',
      5.0,
    );
  }

  private handlePullSubstationBreaker(): void {
    if (this.substationBreakerPulled) return;
    this.substationBreakerPulled = true;
    this.world.substationBreaker.pulled = true;
    this.world.substationBreaker.leverPivot.rotation.x = 0.65;
    this.world.substationBreaker.ledMat.color.setHex(0x22c55e);
    this.world.substationBreaker.ledMat.emissive.setHex(0x22c55e);
    this.audio.playBreakerSwitch();
    const sb = this.world.interactables.find((i) => i.id === 'substation_breaker');
    if (sb) sb.enabled = false;
    this.showSubtitle(
      '補助変電ブレーカーを投入した！南側の試掘連絡坑道の隔壁が開くようになった。',
      4.5,
    );
  }

  private handleOpenDoor4(): void {
    if (!this.substationBreakerPulled) {
      this.audio.playFlashlightClick();
      this.showSubtitle(
        '電力が遮断されている。東側の補助変電制御室でブレーカーを投入しろ。',
        3.5,
      );
      return;
    }
    this.audio.playGateGrind();
    this.world.door4.open = true;
    this.world.door4.collider.active = false;
    const d4 = this.world.interactables.find((i) => i.id === 'door4_lock');
    if (d4) d4.enabled = false;
    this.showSubtitle(
      '試掘連絡坑道の隔壁が開いた。この通路を抜けた最深部に旧指令室がある。',
      4.5,
    );
  }

  private handlePickupLog(logId: string): void {
    const log = TRUTH_LOGS[logId];
    if (!log) return;
    this.audio.playPickup();
    const item = this.world.interactables.find((i) => i.id === logId);
    if (item) item.enabled = false;
    if (!this.collectedLogs.some((l) => l.id === log.id)) {
      this.collectedLogs.push(log);
    }
    this.showSubtitle(`${log.title} — ${log.body}`, 6.5);
  }

  private handlePickupBattery(id: string, obj: THREE.Object3D): void {
    obj.visible = false;
    this.audio.playPickup();
    const wasDepleted = this.battery <= 0 || this.batteryOutTimer > 0;
    this.battery = Math.min(100, this.battery + 55);
    this.batteryOutTimer = 0;
    this.batteryOutFootstepAccum = 0;
    this.lowBatteryWarned = this.battery <= 20;
    this.criticalBatteryWarned = this.battery <= 10;
    const item = this.world.interactables.find((i) => i.id === id);
    if (item) item.enabled = false;
    if (wasDepleted) {
      this.flashlightOn = true;
      this.audio.playFlashlightClick();
      this.showSubtitle('間一髪で予備バッテリーを装填した！暗闇の気配が遠ざかる……', 3.4);
    } else {
      this.showSubtitle('予備バッテリーを装填した（電池残量回復）。', 3.0);
    }
  }

  private handlePickupFinalTape(): void {
    this.finalTapeCollected = true;
    this.handlePickupLog('final_tape');
    const item = this.world.interactables.find((i) => i.id === 'final_tape');
    if (item) item.enabled = false;

    // Climax Escape Sequence + Seal North Entry + Isolation Lockdown Gimmicks!
    this.world.s5EntryGate.open = false;
    this.world.s5EntryGate.doorPanel.position.y = 1.525;
    this.world.s5EntryGate.collider.active = true;
    if (this.playerPos.z > -176.6) {
      this.playerPos.z = -176.6;
    }

    this.world.shutter4.open = true;
    this.world.shutter4.collider.active = false;

    // Secondary isolation gate drops shut until player pulls bypass lever!
    this.world.escapeGate.open = false;
    this.world.escapeGate.doorPanel.position.y = 1.525;
    this.world.escapeGate.collider.active = true;

    for (const id of ['steam_valve', 'escape_switch', 'elevator_btn']) {
      const inter = this.world.interactables.find((i) => i.id === id);
      if (inter) inter.enabled = true;
    }

    this.audio.playGateGrind();
    this.audio.playJumpScare('medium');
    this.vhsGlitch = 0.9;
    this.cameraShake = 0.45;
    this.flashColor = 'red';
    this.flashStrength = 0.65;

    // Spawn Active Hunting Entity (Saeki) clearly visible at the North entrance of Command Room
    const spawnX = this.playerPos.x >= 0 ? -2.2 : 2.2;
    const spawnZ = -179.0;
    this.clearActiveScareState();
    this.tunnelAmbushActive = false;
    this.tunnelAmbushLurking = false;
    this.entityStalkerActive = false;
    this.entity.group.position.set(spawnX, 0, spawnZ);
    this.entityLastPosX = spawnX;
    this.entityLastPosZ = spawnZ;
    this.entityLastKnownX = this.playerPos.x;
    this.entityLastKnownZ = this.playerPos.z;
    this.entityAlertState = 'hunting';
    this.entityMemoryTimer = 0;
    this.entityStuckTimer = 0;
    this.entity.group.lookAt(this.playerPos.x, 0, this.playerPos.z);
    this.entityVisible = true;
    this.entity.group.visible = true;
    this.entityMode = 'jumpscare';
    this.entityChaseActive = true;
    this.chaseIntroTimer = 1.05;
    this.chaseIntroTargetX = spawnX;
    this.chaseIntroTargetZ = spawnZ;
    this.cameraFillLight.color.setHex(0xffd6d6);
    this.cameraFillLight.intensity = 2.6;
    this.cameraFillLight.distance = 16;
    this.scareCount += 1;
    this.sirenTimer = 0.2;

    this.showSubtitle(
      '封鎖警報発令！入口側に佐伯が出現——南のシャッターが開いた！蒸気バルブと迂回ダクトを使い非常リフトへ逃げろ！',
      6.5,
    );
  }

  private handlePullSteamValve(): void {
    this.audio.playSteamBlast();
    this.world.steamValve.steamCloud.visible = true;
    this.world.steamValve.steamCloud.scale.setScalar(0.6);
    this.world.steamValve.steamMat.opacity = 0.72;
    this.steamCloudTimer = 2.6;
    const sv = this.world.interactables.find((i) => i.id === 'steam_valve');
    if (sv) sv.enabled = false;

    if (this.entityChaseActive) {
      this.entityStunTimer = 3.2;
      this.entityMode = 'window_bang';
      this.vhsGlitch = 0.55;
      this.cameraShake = 0.25;
      this.showSubtitle('高圧蒸気が噴き出した！異形が怯んでいるうちに先へ走れ！', 3.5);
    }
  }

  private handlePullEscapeSwitch(): void {
    this.audio.playSwitchClick();
    this.audio.playGateGrind();
    this.world.escapeSwitch.leverPivot.rotation.x = 0.65;
    this.world.escapeSwitch.ledMat.color.setHex(0x22c55e);
    this.world.escapeSwitch.ledMat.emissive.setHex(0x22c55e);

    this.world.escapeGate.open = true;
    this.world.escapeGate.collider.active = false;
    const sw = this.world.interactables.find((i) => i.id === 'escape_switch');
    if (sw) sw.enabled = false;

    this.showSubtitle('緊急隔離シャッター開放！奥の非常リフトを呼び出せ！', 3.5);
  }

  private handleTriggerElevator(): void {
    if (this.world.elevator.closing) return;

    if (!this.world.elevator.waiting && !this.world.elevator.arrived) {
      this.world.elevator.waiting = true;
      this.elevatorWaitTimer = 1.8;
      this.world.elevator.statusLight.color.setHex(0xf59e0b);
      this.world.elevator.statusLight.emissive.setHex(0xf59e0b);
      this.audio.playSwitchClick();
      const elev = this.world.interactables.find((i) => i.id === 'elevator_btn');
      if (elev) elev.enabled = false;
      this.showSubtitle('非常リフトを呼び出した！到着まで1.8秒——背後を警戒しろ！', 2.2);
      return;
    }

    if (this.world.elevator.arrived) {
      this.world.elevator.closing = true;
      this.entityChaseActive = false;
      this.heldKeys.clear();
      this.virtualMoveX = 0;
      this.virtualMoveY = 0;
      this.mobileSprint = false;
      this.currentInteractPrompt = null;

      this.elevatorCutsceneTimer = 0;
      this.elevatorScareFired = false;
      this.elevatorDoorCloseStarted = false;
      this.elevatorDoorSlammed = false;
      this.elevatorAscendNotified = false;
      this.elevatorDoorStartAbsX = Math.max(
        0.56,
        Math.abs(this.world.elevator.leftDoor.position.x),
      );
      this.elevatorDiveStartX = this.playerPos.x;
      this.elevatorDiveStartZ = this.playerPos.z;
      this.elevatorDiveStartYaw = this.yaw;
      this.elevatorDiveYOffset = 0;

      // Ensure Saeki is visibly charging down the red-lit corridor behind the player
      const currentInCorridor =
        this.entityVisible &&
        this.entity.group.position.z < -208.0 &&
        this.entity.group.position.z > -233.2 &&
        Math.abs(this.entity.group.position.x) < 2.1;
      this.elevatorChaseStartX = currentInCorridor
        ? THREE.MathUtils.clamp(this.entity.group.position.x, -0.85, 0.85)
        : 0;
      this.elevatorChaseStartZ = currentInCorridor
        ? THREE.MathUtils.clamp(this.entity.group.position.z, -223.8, -219.5)
        : -221.5;

      this.entity.group.position.set(
        this.elevatorChaseStartX,
        0,
        this.elevatorChaseStartZ,
      );
      this.entity.group.lookAt(0, 0, -236.25);
      this.entityVisible = true;
      this.entity.group.visible = true;
      this.entityMode = 'rush';
      this.entityFootstepAccum = 0;

      const elev = this.world.interactables.find((i) => i.id === 'elevator_btn');
      if (elev) elev.enabled = false;
      this.audio.playFootstep(false, true, false);
      this.showSubtitle('非常リフトへ飛び込んだ！', 1.8);
    }
  }

  // =========================================================================
  // Scare Director, Sight-Gated Vanish & Smart Pursuer AI
  // =========================================================================
  private clearActiveScareState(): void {
    this.scareAwaitSight = false;
    this.scareOnSeen = null;
    this.scareBoundsCheck = null;
  }

  private armSightVanishScare(opts: {
    vanishAfter: number;
    minDot?: number;
    maxDist?: number;
    requireLOS?: boolean;
    onSeen?: () => void;
    boundsCheck?: () => boolean;
  }): void {
    this.scareAwaitSight = true;
    this.entityTimer = opts.vanishAfter;
    this.scareMinDot = opts.minDot ?? 0.6;
    this.scareMaxDist = opts.maxDist ?? 22;
    this.scareRequireLOS = opts.requireLOS ?? true;
    this.scareOnSeen = opts.onSeen ?? null;
    this.scareBoundsCheck = opts.boundsCheck ?? null;
  }

  private segmentIntersectsAABB2D(
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    minX: number,
    maxX: number,
    minZ: number,
    maxZ: number,
  ): boolean {
    const dx = x2 - x1;
    const dz = z2 - z1;
    let tmin = 0;
    let tmax = 1;

    if (Math.abs(dx) < 1e-6) {
      if (x1 < minX || x1 > maxX) return false;
    } else {
      const invD = 1 / dx;
      let t1 = (minX - x1) * invD;
      let t2 = (maxX - x1) * invD;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return false;
    }

    if (Math.abs(dz) < 1e-6) {
      if (z1 < minZ || z1 > maxZ) return false;
    } else {
      const invD = 1 / dz;
      let t1 = (minZ - z1) * invD;
      let t2 = (maxZ - z1) * invD;
      if (t1 > t2) {
        const tmp = t1;
        t1 = t2;
        t2 = tmp;
      }
      tmin = Math.max(tmin, t1);
      tmax = Math.min(tmax, t2);
      if (tmin > tmax) return false;
    }
    return tmax >= tmin;
  }

  private hasPathClear(
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    radius = 0.28,
  ): boolean {
    const segMinZ = (z1 < z2 ? z1 : z2) - radius;
    const segMaxZ = (z1 > z2 ? z1 : z2) + radius;
    const colliders = this.world.colliders;
    for (let i = 0; i < colliders.length; i++) {
      const box = colliders[i];
      if (!box.active) continue;
      if (box.maxZ < segMinZ || box.minZ > segMaxZ) continue;
      if (
        this.segmentIntersectsAABB2D(
          x1,
          z1,
          x2,
          z2,
          box.minX - radius,
          box.maxX + radius,
          box.minZ - radius,
          box.maxZ + radius,
        )
      ) {
        return false;
      }
    }
    return true;
  }

  private hasVisualLineOfSight(x1: number, z1: number, x2: number, z2: number): boolean {
    const segMinZ = z1 < z2 ? z1 : z2;
    const segMaxZ = z1 > z2 ? z1 : z2;
    const colliders = this.world.colliders;
    for (let i = 0; i < colliders.length; i++) {
      const box = colliders[i];
      if (!box.active) continue;
      if (box.maxZ < segMinZ || box.minZ > segMaxZ) continue;
      const id = box.id;
      // Waist-high props (console, crates, benches, desks) do not block eye-level vision
      if (
        id &&
        (id.includes('console') ||
          id.includes('crate') ||
          id.includes('desk') ||
          id.includes('bench') ||
          id.includes('table') ||
          id.includes('turbine'))
      ) {
        continue;
      }
      if (
        this.segmentIntersectsAABB2D(
          x1,
          z1,
          x2,
          z2,
          box.minX,
          box.maxX,
          box.minZ,
          box.maxZ,
        )
      ) {
        return false;
      }
    }
    return true;
  }

  private isEntityInView(
    minDot = 0.6,
    maxDist = 22,
    requireLOS = true,
  ): boolean {
    if (!this.entityVisible) return false;
    const ex = this.entity.group.position.x;
    const ez = this.entity.group.position.z;
    const dx = ex - this.playerPos.x;
    const dy = 1.42 - this.playerPos.y;
    const dz = ez - this.playerPos.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist > maxDist || dist < 0.05) return false;

    const dot =
      (_forward.x * dx + _forward.y * dy + _forward.z * dz) / dist;
    if (dot < minDot) return false;

    if (
      requireLOS &&
      !this.hasVisualLineOfSight(this.playerPos.x, this.playerPos.z, ex, ez)
    ) {
      return false;
    }
    return true;
  }

  private findSector5NavTarget(
    ex: number,
    ez: number,
    gx: number,
    gz: number,
  ): { x: number; z: number } {
    const shutterActive = this.world.shutter4.collider.active;
    const gateActive = this.world.escapeGate.collider.active;
    const distToCached = Math.hypot(ex - this.navCacheResultX, ez - this.navCacheResultZ);
    if (
      this.navCacheTime >= 0 &&
      this.elapsed - this.navCacheTime < 0.08 &&
      distToCached > 1.35 &&
      this.navCacheShutterActive === shutterActive &&
      this.navCacheGateActive === gateActive &&
      Math.abs(ex - this.navCacheEx) < 0.35 &&
      Math.abs(ez - this.navCacheEz) < 0.35 &&
      Math.abs(gx - this.navCacheGx) < 0.75 &&
      Math.abs(gz - this.navCacheGz) < 0.75
    ) {
      return { x: this.navCacheResultX, z: this.navCacheResultZ };
    }

    const nCount = SECTOR5_NAV_NODES.length;
    let startIdx = 0;
    let bestStartScore = Infinity;
    let losStart = -1;
    let bestLosStart = Infinity;
    let fallbackStart = 0;
    let bestFallbackStart = Infinity;

    let goalIdx = 0;
    let bestGoalScore = Infinity;
    let losGoal = -1;
    let bestLosGoal = Infinity;
    let fallbackGoal = 0;
    let bestFallbackGoal = Infinity;

    for (let i = 0; i < nCount; i++) {
      const n = SECTOR5_NAV_NODES[i];
      const sd = Math.hypot(n.x - ex, n.z - ez);
      if (sd < bestFallbackStart) {
        bestFallbackStart = sd;
        fallbackStart = i;
      }
      if (sd < bestStartScore && this.hasPathClear(ex, ez, n.x, n.z, 0.16)) {
        bestStartScore = sd;
        startIdx = i;
      } else if (
        sd < bestLosStart &&
        this.hasVisualLineOfSight(ex, ez, n.x, n.z)
      ) {
        bestLosStart = sd;
        losStart = i;
      }

      const gd = Math.hypot(n.x - gx, n.z - gz);
      if (gd < bestFallbackGoal) {
        bestFallbackGoal = gd;
        fallbackGoal = i;
      }
      if (gd < bestGoalScore && this.hasPathClear(gx, gz, n.x, n.z, 0.16)) {
        bestGoalScore = gd;
        goalIdx = i;
      } else if (
        gd < bestLosGoal &&
        this.hasVisualLineOfSight(gx, gz, n.x, n.z)
      ) {
        bestLosGoal = gd;
        losGoal = i;
      }
    }

    if (bestStartScore === Infinity) {
      startIdx = losStart !== -1 ? losStart : fallbackStart;
    }
    if (bestGoalScore === Infinity) {
      goalIdx = losGoal !== -1 ? losGoal : fallbackGoal;
    }

    let resX = gx;
    let resZ = gz;
    if (startIdx !== goalIdx) {
      const visited = this.navVisited;
      const parent = this.navParent;
      const queue = this.navQueue;
      visited.fill(0);
      parent.fill(-1);
      let head = 0;
      let tail = 0;

      queue[tail++] = startIdx;
      visited[startIdx] = 1;

      let found = false;
      while (head < tail) {
        const cur = queue[head++];
        if (cur === goalIdx) {
          found = true;
          break;
        }
        const neighbors = SECTOR5_NAV_EDGES[cur];
        for (let k = 0; k < neighbors.length; k++) {
          const nxt = neighbors[k];
          if (visited[nxt]) continue;
          // Respect dynamic gates
          if (
            ((cur === 11 && nxt === 12) || (cur === 12 && nxt === 11)) &&
            shutterActive
          ) {
            continue;
          }
          if (
            ((cur === 14 && nxt === 15) || (cur === 15 && nxt === 14)) &&
            gateActive
          ) {
            continue;
          }
          visited[nxt] = 1;
          parent[nxt] = cur;
          queue[tail++] = nxt;
        }
      }

      if (found) {
        const path = this.navPath;
        path.length = 0;
        let crawl: number = goalIdx;
        while (crawl !== -1 && crawl !== startIdx) {
          path.push(crawl);
          crawl = parent[crawl];
        }
        if (path.length > 0) {
          path.reverse();
          const first = SECTOR5_NAV_NODES[path[0]];
          resX = first.x;
          resZ = first.z;
          // Corner-cutting only with wide clearance margin so doorway corners never snag
          if (path.length >= 2) {
            const second = SECTOR5_NAV_NODES[path[1]];
            if (this.hasPathClear(ex, ez, second.x, second.z, 0.36)) {
              resX = second.x;
              resZ = second.z;
            }
          }
        }
      }
    } else {
      const n = SECTOR5_NAV_NODES[startIdx];
      if (!this.hasPathClear(ex, ez, gx, gz, 0.24)) {
        resX = n.x;
        resZ = n.z;
      }
    }

    this.navCacheTime = this.elapsed;
    this.navCacheEx = ex;
    this.navCacheEz = ez;
    this.navCacheGx = gx;
    this.navCacheGz = gz;
    this.navCacheShutterActive = shutterActive;
    this.navCacheGateActive = gateActive;
    this.navCacheResultX = resX;
    this.navCacheResultZ = resZ;
    return { x: resX, z: resZ };
  }

  private steerEntityToward(tx: number, tz: number, speed: number, dt: number): void {
    const ex = this.entity.group.position.x;
    const ez = this.entity.group.position.z;
    const distToTarget = Math.hypot(tx - ex, tz - ez);
    if (distToTarget < 0.02) return;

    const baseAngle = Math.atan2(tz - ez, tx - ex);
    const s = this.entityWhiskerSign;
    const offsets = this.whiskerOffsets;
    offsets[0] = 0;
    offsets[1] = 0.45 * s;
    offsets[2] = -0.45 * s;
    offsets[3] = 0.92 * s;
    offsets[4] = -0.92 * s;
    offsets[5] = 1.42 * s;
    offsets[6] = -1.42 * s;
    const probeDist = Math.min(0.82, Math.max(0.32, distToTarget));

    let chosenAngle = baseAngle;
    let foundClear = false;
    for (let i = 0; i < 7; i++) {
      const a = baseAngle + offsets[i];
      const px = ex + Math.cos(a) * probeDist;
      const pz = ez + Math.sin(a) * probeDist;
      if (this.hasPathClear(ex, ez, px, pz, 0.28)) {
        chosenAngle = a;
        foundClear = true;
        break;
      }
    }
    if (!foundClear) {
      for (let i = 0; i < 7; i++) {
        const a = baseAngle + offsets[i];
        const px = ex + Math.cos(a) * 0.34;
        const pz = ez + Math.sin(a) * 0.34;
        if (this.hasPathClear(ex, ez, px, pz, 0.22)) {
          chosenAngle = a;
          break;
        }
      }
    }

    this.moveEntityWithCollision(
      Math.cos(chosenAngle) * speed * dt,
      Math.sin(chosenAngle) * speed * dt,
    );

    const nx = this.entity.group.position.x;
    const nz = this.entity.group.position.z;
    const moved = Math.hypot(nx - this.entityLastPosX, nz - this.entityLastPosZ);
    this.entityLastPosX = nx;
    this.entityLastPosZ = nz;

    if (moved < speed * dt * 0.24) {
      this.entityStuckTimer += dt;
      if (this.entityStuckTimer > 0.22) {
        this.entityWhiskerSign *= -1;
        this.entityStuckTimer = 0;
        this.navCacheTime = -1;
        // Centering nudge away from doorway jambs or crate corners
        const sideAngle = baseAngle + (Math.PI / 2) * this.entityWhiskerSign;
        this.moveEntityWithCollision(
          Math.cos(sideAngle) * 0.14,
          Math.sin(sideAngle) * 0.14,
        );
      }
    } else {
      this.entityStuckTimer = 0;
    }

    this.entity.group.lookAt(
      nx + Math.cos(chosenAngle) * 2.0,
      0,
      nz + Math.sin(chosenAngle) * 2.0,
    );
  }

  private updateScareDirector(dt: number): void {
    this.camera.getWorldDirection(_forward);

    // Story beat monologues on entering deeper sectors
    if (!this.triggeredScares.has('story_train') && this.playerPos.z < -34.5) {
      this.triggeredScares.add('story_train');
      this.showSubtitle(
        '美咲の足跡は停止した廃車両の中へ続いている……車内の座席に何か落ちている。',
        4.5,
      );
    }
    if (!this.triggeredScares.has('story_tunnel') && this.playerPos.z < -78.5) {
      this.triggeredScares.add('story_tunnel');
      this.showSubtitle(
        '冷たい濁水が足元を濡らす。……遠くから誰かの名前を呼ぶような掠れた声が響く。',
        4.5,
      );
    }
    if (!this.triggeredScares.has('story_substation') && this.playerPos.z < -119.5) {
      this.triggeredScares.add('story_substation');
      this.showSubtitle(
        '旧地下変電所に到達。西の試掘坑道と東の補助変電制御室を調べ、連絡坑道の隔壁を開けろ。',
        5.0,
      );
    }
    if (!this.triggeredScares.has('story_excavation') && this.playerPos.z < -147.5) {
      this.triggeredScares.add('story_excavation');
      this.showSubtitle(
        '湿った試掘連絡坑道に入った……暗がりの奥から鉄を引きずるような音が近づいてくる。',
        4.6,
      );
    }
    if (!this.triggeredScares.has('story_bunker') && this.playerPos.z < -177.5) {
      this.triggeredScares.add('story_bunker');
      this.showSubtitle(
        '最深部「旧指令室」へ到達。手順書と中央の機密テープを回収し、美咲が最後に見た真相を暴け。',
        4.8,
      );
    }

    // Scare 1: Distant figure under flickering lamp on Sector 1 platform (vanishes after 1.05s in view)
    if (!this.triggeredScares.has('s1_shadow') && this.playerPos.z < 0) {
      this.triggeredScares.add('s1_shadow');
      this.entity.group.position.set(-0.2, 0, -23.5);
      this.entity.group.rotation.y = 0;
      this.entityVisible = true;
      this.entity.group.visible = true;
      this.entityMode = 'idle';
      this.armSightVanishScare({
        vanishAfter: 1.05,
        minDot: 0.72,
        maxDist: 23,
        requireLOS: true,
        boundsCheck: () => this.playerPos.z > -30.5,
        onSeen: () => {
          this.triggeredScares.add('s1_shadow_vanish');
          this.vhsGlitch = 0.72;
          this.audio.playGlitchBurst(0.28, 0.38);
          this.scareCount += 1;
        },
      });
    }

    // Scare 2: Look-Behind lunge after pulling breaker inside West Wing (vanishes after 0.90s in view)
    if (this.pendingBreakerScare && !this.triggeredScares.has('s2_breaker_turn')) {
      _vec3A.set(-6.0, PLAYER_EYE_HEIGHT, -19.0).sub(this.playerPos).normalize();
      if (
        _forward.dot(_vec3A) > 0.50 ||
        this.playerPos.x > -7.2 ||
        this.playerPos.z > -16.8
      ) {
        this.pendingBreakerScare = false;
        this.triggeredScares.add('s2_breaker_turn');
        if (this.playerPos.z > -17.2) {
          this.entity.group.position.set(-7.8, 0, -12.0);
        } else if (this.playerPos.x > -4.6) {
          this.entity.group.position.set(-9.5, 0, -19.0);
        } else {
          this.entity.group.position.set(-2.8, 0, -19.0);
        }
        this.entity.group.lookAt(this.playerPos.x, 0, this.playerPos.z);
        this.entityVisible = true;
        this.entity.group.visible = true;
        this.entityMode = 'idle';
        this.armSightVanishScare({
          vanishAfter: 0.9,
          minDot: 0.56,
          maxDist: 14,
          requireLOS: true,
          boundsCheck: () => this.playerPos.z > -29 && this.playerPos.x < 1.5,
          onSeen: () => {
            this.entityMode = 'rush';
            this.vhsGlitch = 1.0;
            this.cameraShake = 0.45;
            this.flashColor = 'white';
            this.flashStrength = 0.7;
            this.audio.playJumpScare('medium');
            this.scareCount += 1;
          },
        });
      }
    }

    // Branch Scare A: East Service Catwalk train window peek (vanishes 1.25s after seen through glass!)
    if (
      !this.triggeredScares.has('s2_window_peek') &&
      this.playerPos.x > 1.75 &&
      this.playerPos.z < -42.0 &&
      this.playerPos.z > -50.5
    ) {
      this.triggeredScares.add('s2_window_peek');
      this.entity.group.position.set(-0.05, 0, -45.2);
      this.entity.group.lookAt(this.playerPos.x, 0, this.playerPos.z);
      this.entityVisible = true;
      this.entity.group.visible = true;
      this.entityMode = 'window_bang';
      this.audio.playFootstep(false, false, true);
      this.armSightVanishScare({
        vanishAfter: 1.25,
        minDot: 0.54,
        maxDist: 12,
        requireLOS: false, // Seen directly through the train carriage glass window
        boundsCheck: () => this.playerPos.z < -36 && this.playerPos.z > -54,
        onSeen: () => {
          this.vhsGlitch = 0.78;
          this.audio.playGlitchBurst(0.32, 0.36);
          this.scareCount += 1;
          this.showSubtitle('廃車両の窓ガラス越しに誰かが貼り付いている……！', 3.2);
        },
      });
    }

    // Scare 3: Station Office High-Speed Ambush -> Door Slam -> Smart Glass Stalker -> Walk Away
    if (this.safeRoomPhase === 'rushing_in') {
      this.safeRoomTimer += dt;
      const ex = this.entity.group.position.x;
      const ez = this.entity.group.position.z;

      let tx = this.playerPos.x;
      let tz = this.playerPos.z;
      if (ez > -54.5) {
        tx = 2.8;
        tz = -55.0;
      } else if (ez > -57.2 && this.playerPos.z < -57.8) {
        tx = -2.475;
        tz = -57.2;
      }

      const stepDist = Math.hypot(tx - ex, tz - ez);
      const playerDist = Math.hypot(this.playerPos.x - ex, this.playerPos.z - ez);

      if (stepDist > 0.01) {
        const rushSpeed = 5.6;
        this.steerEntityToward(tx, tz, rushSpeed, dt);
        this.entityMode = 'rush';

        this.entityFootstepAccum += dt * 7.2;
        if (this.entityFootstepAccum > 0.7) {
          this.entityFootstepAccum = 0;
          this.audio.playFootstep(false, true, true);
        }
      }

      if (playerDist < 1.32) {
        this.safeRoomPhase = 'done';
        this.triggerFatalJumpscare('旧駅務室の扉を閉め切れず、襲来した佐伯に捕獲された');
      }
    } else if (this.safeRoomPhase === 'banging_door') {
      const ex = this.entity.group.position.x;
      const ez = this.entity.group.position.z;
      const doorOutsideX = -2.475;
      const doorOutsideZ = -57.12;
      _vec3A.set(doorOutsideX - ex, 0, doorOutsideZ - ez);
      const distToDoor = _vec3A.length();

      if (distToDoor > 0.3) {
        _vec3A.normalize();
        const slamSpeed = 6.8;
        this.entity.group.position.x += _vec3A.x * slamSpeed * dt;
        this.entity.group.position.z += _vec3A.z * slamSpeed * dt;
        this.entity.group.lookAt(doorOutsideX, 0, -61.0);
        this.entityMode = 'rush';
      } else {
        this.entity.group.position.set(doorOutsideX, 0, doorOutsideZ);
        this.entity.group.lookAt(doorOutsideX, 0, -61.0);
        this.entityMode = 'window_bang';

        if (!this.safeRoomDoorImpactFired) {
          this.safeRoomDoorImpactFired = true;
          this.vhsGlitch = 1.1;
          this.cameraShake = 0.65;
          this.flashColor = 'red';
          this.flashStrength = 0.85;
          this.audio.playJumpScare('extreme');
          this.scareCount += 1;
          this.showSubtitle('扉を激しく叩きつけている！！ 閉めなければ危なかった……', 3.0);
        }

        this.safeRoomTimer -= dt;
        if (this.safeRoomTimer <= 0) {
          this.safeRoomPhase = 'stalking_glass';
          this.safeRoomTimer = 2.4;
          this.showSubtitle('監視ガラスの外側へ回り込んでいる……息を潜めろ！', 2.8);
        }
      }
    } else if (this.safeRoomPhase === 'stalking_glass') {
      const ex = this.entity.group.position.x;
      const ez = this.entity.group.position.z;
      // Intelligently mirror player's X along the outside observation glass!
      const gx = 0.45;
      const gz = ez > -57.45 && ex < 0.1
        ? -57.25
        : THREE.MathUtils.clamp(this.playerPos.z, -65.0, -59.5);

      _vec3A.set(gx - ex, 0, gz - ez);
      const distG = _vec3A.length();
      if (distG > 0.18) {
        _vec3A.normalize();
        const stalkSpeed = 4.2;
        this.entity.group.position.x += _vec3A.x * stalkSpeed * dt;
        this.entity.group.position.z += _vec3A.z * stalkSpeed * dt;
        this.entityMode = 'stalk';
      } else {
        this.entityMode = 'window_bang';
      }
      this.entity.group.lookAt(this.playerPos.x, 0, this.playerPos.z);

      this.safeRoomTimer -= dt;
      if (this.safeRoomTimer <= 0) {
        this.safeRoomPhase = 'walking_away';
        this.showSubtitle('……奴は監視ガラスから離れ、先の浸水トンネルの方へ歩き出した。', 3.5);
      }
    } else if (this.safeRoomPhase === 'walking_away') {
      const ex = this.entity.group.position.x;
      const ez = this.entity.group.position.z;
      const destX = 0.4;
      const destZ = -75.2;

      _vec3A.set(destX - ex, 0, destZ - ez);
      if (_vec3A.length() > 0.1) {
        _vec3A.normalize();
        const walkSpeed = 2.35;
        this.entity.group.position.x += _vec3A.x * walkSpeed * dt;
        this.entity.group.position.z += _vec3A.z * walkSpeed * dt;
        this.entity.group.lookAt(destX, 0, -76.5);
        this.entityMode = 'stalk';

        this.entityFootstepAccum += dt * walkSpeed;
        if (this.entityFootstepAccum > 0.78) {
          this.entityFootstepAccum = 0;
          this.audio.playFootstep(false, false, true);
        }
      }

      if (this.entity.group.position.z <= -73.8) {
        this.entityVisible = false;
        this.entity.group.visible = false;
        this.vhsGlitch = 0.48;
        this.audio.playGlitchBurst(0.18, 0.22);

        this.world.officeDoor.closed = false;
        this.world.officeDoor.collider.active = false;
        this.world.officeDoor.ledMat.color.setHex(0x22c55e);
        this.world.officeDoor.ledMat.emissive.setHex(0x22c55e);
        this.audio.playGateGrind();

        this.world.officeLamp.light.intensity = 0;
        this.world.officeLamp.bulbMat.emissiveIntensity = 0;

        this.safeRoomPhase = 'done';
        this.showSubtitle('足音が先の暗闇へ消えた……駅務室の扉が開いた。先へ進もう。', 4.0);
      }
    }

    // Branch Scare B: West Maintenance Pipe Gallery shadow (vanishes 1.15s after entering view)
    if (
      !this.triggeredScares.has('s3_gallery_peek') &&
      this.playerPos.x < -3.0 &&
      this.playerPos.z < -97.0 &&
      this.playerPos.z > -105.5
    ) {
      this.triggeredScares.add('s3_gallery_peek');
      this.entity.group.position.set(-4.9, 0, -108.5);
      this.entity.group.lookAt(this.playerPos.x, 0, this.playerPos.z);
      this.entityVisible = true;
      this.entity.group.visible = true;
      this.entityMode = 'idle';
      this.armSightVanishScare({
        vanishAfter: 1.15,
        minDot: 0.60,
        maxDist: 18,
        requireLOS: true,
        boundsCheck: () => this.playerPos.z > -118 && this.playerPos.z < -90,
        onSeen: () => {
          this.vhsGlitch = 0.85;
          this.cameraShake = 0.3;
          this.audio.playJumpScare('medium');
          this.scareCount += 1;
          this.showSubtitle('保守配管の奥にも佐伯の影が待ち構えている！', 3.0);
        },
      });
    }

    // Scare 4: Flooded Tunnel Rear Ambush — sprints up behind you, lurks right behind your neck until you turn to see it!
    if (
      !this.triggeredScares.has('s4_tunnel_ambush') &&
      this.playerPos.x > -2.5 &&
      this.playerPos.z < -91.5
    ) {
      this.triggeredScares.add('s4_tunnel_ambush');
      this.tunnelAmbushActive = true;
      this.tunnelAmbushLurking = false;
      this.tunnelAmbushZ = this.playerPos.z + 9.5;
      this.entity.group.position.set(this.playerPos.x * 0.5, 0, this.tunnelAmbushZ);
      this.entityVisible = true;
      this.entity.group.visible = true;
      this.entityMode = 'rush';
      this.clearActiveScareState();
      this.entityTimer = 14.0;
    }

    if (this.tunnelAmbushActive) {
      if (this.playerPos.z < -118) {
        // Player left tunnel entirely without looking back -> clean up silently
        this.tunnelAmbushActive = false;
        this.tunnelAmbushLurking = false;
        this.entityVisible = false;
        this.entity.group.visible = false;
      } else {
        const dist = this.playerPos.distanceTo(this.entity.group.position);
        const seenInView = this.isEntityInView(0.54, 7.8, true);

        if (!this.tunnelAmbushLurking) {
          // Sprint up behind player, holding ~1.85m behind if not yet looked at
          const targetZ = Math.max(this.playerPos.z + 1.85, this.tunnelAmbushZ - dt * 5.8);
          this.tunnelAmbushZ = targetZ;
          this.entity.group.position.set(
            THREE.MathUtils.lerp(this.entity.group.position.x, this.playerPos.x, dt * 4.5),
            0,
            this.tunnelAmbushZ,
          );
          this.entity.group.lookAt(this.playerPos.x, 0, this.playerPos.z);

          this.entityFootstepAccum += dt * 5.8;
          if (this.entityFootstepAccum > 0.72) {
            this.entityFootstepAccum = 0;
            this.audio.playFootstep(true, true, true);
          }

          if (dist <= 2.25 && !seenInView) {
            this.tunnelAmbushLurking = true;
            this.entityMode = 'stalk';
            this.audio.playGlitchBurst(0.22, 0.25);
            this.showSubtitle('……真後ろの氷水に、誰かの荒い息遣いが張り付いている。', 2.8);
          }
        } else {
          // Hold ground behind player (never backs away if player walks backward into it!)
          const followZ = this.playerPos.z + 1.85;
          if (followZ < this.tunnelAmbushZ) {
            this.tunnelAmbushZ = THREE.MathUtils.lerp(
              this.tunnelAmbushZ,
              followZ,
              dt * 4.5,
            );
          }
          this.entity.group.position.set(
            THREE.MathUtils.lerp(this.entity.group.position.x, this.playerPos.x, dt * 3.5),
            0,
            this.tunnelAmbushZ,
          );
          this.entity.group.lookAt(this.playerPos.x, 0, this.playerPos.z);
        }

        if (seenInView) {
          this.tunnelAmbushActive = false;
          this.tunnelAmbushLurking = false;
          this.entityMode = 'jumpscare';
          this.vhsGlitch = 1.1;
          this.cameraShake = 0.6;
          this.flashColor = 'white';
          this.flashStrength = 0.8;
          this.audio.playJumpScare('extreme');
          this.scareCount += 1;
          this.clearActiveScareState();
          this.entityTimer = 0.85; // Stays 0.85s visible after player sees it!
        }
      }
    }

    // Sector 4 Scare A: West Borehole dead-end look-back shadow (vanishes 1.0s after seen!)
    if (
      !this.triggeredScares.has('s4_borehole_peek') &&
      this.playerPos.x < -12.4 &&
      this.playerPos.z < -127.5 &&
      this.playerPos.z > -133.5
    ) {
      this.triggeredScares.add('s4_borehole_peek');
      this.entity.group.position.set(-7.4, 0, -130.5);
      this.entity.group.lookAt(this.playerPos.x, 0, this.playerPos.z);
      this.entityVisible = true;
      this.entity.group.visible = true;
      this.entityMode = 'idle';
      this.armSightVanishScare({
        vanishAfter: 1.0,
        minDot: 0.58,
        maxDist: 14,
        requireLOS: true,
        boundsCheck: () => this.playerPos.z > -138 && this.playerPos.z < -122,
        onSeen: () => {
          this.triggeredScares.add('s4_borehole_flash');
          this.entityMode = 'rush';
          this.vhsGlitch = 0.92;
          this.cameraShake = 0.42;
          this.flashColor = 'white';
          this.flashStrength = 0.65;
          this.audio.playJumpScare('medium');
          this.scareCount += 1;
          this.showSubtitle('試掘坑道の入口に佐伯が立っている！！', 3.0);
        },
      });
    }

    // Sector 4 Scare B: Smart Excavation Stalker (creeps when unseen, reacts to flashlight, vanishes 1.2s after seen!)
    if (
      !this.triggeredScares.has('s4_passage_shadow') &&
      this.playerPos.z < -156.0 &&
      this.playerPos.z > -168.0 &&
      !this.entityChaseActive
    ) {
      this.triggeredScares.add('s4_passage_shadow');
      const sx = this.playerPos.x > 0 ? -1.15 : 1.15;
      this.entity.group.position.set(sx, 0, -172.0);
      this.entityLastPosX = sx;
      this.entityLastPosZ = -172.0;
      this.entity.group.lookAt(this.playerPos.x, 0, this.playerPos.z);
      this.entityVisible = true;
      this.entity.group.visible = true;
      this.entityMode = 'stalk';
      this.entityStalkerActive = true;
      this.armSightVanishScare({
        vanishAfter: 1.2,
        minDot: 0.58,
        maxDist: 21,
        requireLOS: true,
        boundsCheck: () => this.playerPos.z > -176.5,
        onSeen: () => {
          this.entityStalkerActive = false;
          this.entityMode = this.flashlightOn ? 'window_bang' : 'rush';
          this.vhsGlitch = 0.85;
          this.cameraShake = 0.32;
          this.audio.playGlitchBurst(0.35, 0.4);
          this.scareCount += 1;
          this.showSubtitle(
            this.flashlightOn
              ? '連絡坑道の奥で佐伯が光を嫌うように身悶えしている……！'
              : '暗闇に紛れて佐伯が目の前まで迫っていた！！',
            3.0,
          );
        },
      });
    }

    if (this.entityStalkerActive && this.entityVisible && !this.entityChaseActive) {
      if (this.playerPos.z <= -176.5) {
        this.entityStalkerActive = false;
      } else {
        // Silently creep closer while unobserved (keeps ~5.5m standoff)
        const dist = this.playerPos.distanceTo(this.entity.group.position);
        if (dist > 5.5) {
          this.steerEntityToward(this.playerPos.x, this.playerPos.z, 2.2, dt);
          this.entityMode = 'stalk';
        }
      }
    }

    // Active Smart Hunter AI in Sector 5 (NavGraph + Sensory Vision/Audio/Flashlight + Cutoff Prediction + Whisker Steering)
    if (this.entityChaseActive) {
      if (this.chaseIntroTimer > 0) {
        this.entity.group.lookAt(this.playerPos.x, 0, this.playerPos.z);
        this.entityMode = 'jumpscare';
      } else if (this.entityStunTimer > 0) {
        this.entityStunTimer -= dt;
        this.entityMode = 'window_bang';
        if (this.entityStunTimer <= 0) {
          this.entityMode = 'rush';
        }
      } else {
        const ex = this.entity.group.position.x;
        const ez = this.entity.group.position.z;
        const px = this.playerPos.x;
        const pz = this.playerPos.z;
        const playerDist = Math.hypot(px - ex, pz - ez);

        // 1) Sensory Detection: Visual LOS + Flashlight Glow + Sprint/Walk Noise + Lift Alarm
        const hasLOS = this.hasVisualLineOfSight(ex, ez, px, pz);
        const sightRange = this.flashlightOn ? 32.0 : 15.0;
        const heardSprint = this.playerSprinting && playerDist < 24.0;
        const heardWalk = this.playerMoving && playerDist < 11.0;
        const liftAlarm = this.world.elevator.waiting || this.world.elevator.arrived;
        const detectedNow =
          (hasLOS && playerDist <= sightRange) ||
          heardSprint ||
          heardWalk ||
          liftAlarm ||
          playerDist < 5.5;

        // Check smart duct exit cutoff: player in West Duct while main isolation gate is open!
        const playerInDuct = px < -2.2 && pz < -203.5 && pz > -218.5;
        const canCutOffDuct =
          playerInDuct &&
          !this.world.escapeGate.collider.active &&
          ex > -2.0 &&
          ez > -213.5;

        let goalX = px;
        let goalZ = pz;
        let moveSpeed = 4.6;

        if (canCutOffDuct) {
          // Anticipate duct exit & sprint down main hall to ambush south opening!
          this.entityAlertState = 'intercepting';
          goalX = -1.1;
          goalZ = -216.6;
          moveSpeed = 4.88;
          this.entityMode = 'rush';
        } else if (detectedNow) {
          this.entityAlertState = 'hunting';
          this.entityMemoryTimer = 5.5;

          // Velocity-lead target when chasing in open space for smart corner cutting
          const leadScale = hasLOS && playerDist > 3.2 ? 0.45 : 0.15;
          const predX = px + this.playerVelX * leadScale;
          const predZ = pz + this.playerVelZ * leadScale;
          if (this.hasPathClear(px, pz, predX, predZ, 0.30)) {
            this.entityLastKnownX = predX;
            this.entityLastKnownZ = predZ;
          } else {
            this.entityLastKnownX = px;
            this.entityLastKnownZ = pz;
          }

          goalX = this.entityLastKnownX;
          goalZ = this.entityLastKnownZ;
          moveSpeed = liftAlarm
            ? 4.92
            : hasLOS
              ? playerDist < 7.0
                ? 4.78
                : 4.58
              : 4.46;
          this.entityMode = 'rush';
        } else if (this.entityMemoryTimer > 0) {
          // Active pursuit memory: keep tracking player's trail relentlessly around corners!
          this.entityAlertState = 'hunting';
          this.entityMemoryTimer = Math.max(0, this.entityMemoryTimer - dt);
          this.entityLastKnownX = px;
          this.entityLastKnownZ = pz;
          goalX = px;
          goalZ = pz;
          moveSpeed = 4.42;
          this.entityMode = 'rush';
        } else {
          // Sweep toward player's current sector along the escape route
          this.entityAlertState = 'investigating';
          if (pz > -200) {
            goalX = px;
            goalZ = pz;
          } else if (playerInDuct) {
            goalX = -3.8;
            goalZ = -210.9;
          } else {
            goalX = 0;
            goalZ = Math.min(pz, -224.0);
          }
          moveSpeed = 3.85;
          this.entityMode = 'stalk';
        }

        // 2) Pathfinding vs Direct Steering
        const directClear = this.hasPathClear(ex, ez, goalX, goalZ, 0.32);
        const navTarget = directClear
          ? { x: goalX, z: goalZ }
          : this.findSector5NavTarget(ex, ez, goalX, goalZ);

        this.steerEntityToward(navTarget.x, navTarget.z, moveSpeed, dt);

        const stepInterval = this.entityAlertState === 'investigating' ? 0.95 : 0.82;
        this.entityFootstepAccum += dt * moveSpeed;
        if (this.entityFootstepAccum > stepInterval) {
          this.entityFootstepAccum = 0;
          this.audio.playFootstep(false, this.entityMode === 'rush', true);
        }

        // Caught by entity -> Fatal Jump Scare!
        if (playerDist < 1.2) {
          this.triggerFatalJumpscare('最深部からの逃走中に異形（佐伯）に捕獲された');
        }
      }
    } else if (
      this.entityVisible &&
      !this.tunnelAmbushActive &&
      (this.safeRoomPhase === 'idle' || this.safeRoomPhase === 'done')
    ) {
      // Sight-Gated Vanish Logic: wait until apparition actually enters camera view before ticking down!
      if (this.scareAwaitSight) {
        if (this.scareBoundsCheck && !this.scareBoundsCheck()) {
          this.entityVisible = false;
          this.entity.group.visible = false;
          this.entityStalkerActive = false;
          this.clearActiveScareState();
        } else if (
          this.isEntityInView(this.scareMinDot, this.scareMaxDist, this.scareRequireLOS)
        ) {
          this.scareAwaitSight = false;
          const cb = this.scareOnSeen;
          this.scareOnSeen = null;
          cb?.();
        }
      } else if (this.entityTimer > 0) {
        this.entityTimer -= dt;
        if (this.entityTimer <= 0) {
          this.entityVisible = false;
          this.entity.group.visible = false;
          this.entityStalkerActive = false;
          this.clearActiveScareState();
        }
      }
    }

    // Lethal contact check: touching visible Saeki from ANY direction (including walking backwards!) causes instant death
    if (
      this.entityVisible &&
      this.phase === 'playing' &&
      !this.world.elevator.closing &&
      this.chaseIntroTimer <= 0 &&
      (this.safeRoomPhase === 'idle' || this.safeRoomPhase === 'done')
    ) {
      const ex = this.entity.group.position.x;
      const ez = this.entity.group.position.z;
      const touchDist = Math.hypot(this.playerPos.x - ex, this.playerPos.z - ez);
      if (
        touchDist < 1.18 &&
        this.hasPathClear(this.playerPos.x, this.playerPos.z, ex, ez, 0.04)
      ) {
        this.tunnelAmbushActive = false;
        this.tunnelAmbushLurking = false;
        this.entityStalkerActive = false;
        this.clearActiveScareState();
        this.triggerFatalJumpscare(
          this.entityChaseActive
            ? '最深部からの逃走中に異形（佐伯）に捕獲された'
            : '暗闇の中で出現した佐伯に触れてしまい、即座に襲われた。',
        );
        return;
      }
    }

    // Elevator Call Delay Countdown -> Doors Open
    if (this.world.elevator.waiting) {
      this.elevatorWaitTimer -= dt;
      if (this.elevatorWaitTimer <= 0) {
        this.world.elevator.waiting = false;
        this.world.elevator.arrived = true;
        this.world.elevator.doorCollider.active = false;
        this.world.elevator.statusLight.color.setHex(0x22c55e);
        this.world.elevator.statusLight.emissive.setHex(0x22c55e);
        const elev = this.world.interactables.find((i) => i.id === 'elevator_btn');
        if (elev) {
          elev.enabled = true;
          elev.prompt = '[E] 非常リフトに飛び込む！';
        }
        this.audio.playGateGrind();
        this.showSubtitle('非常リフトが到着した！急いで中へ飛び込め！', 3.0);
      }
    }

    if (
      this.world.elevator.arrived &&
      !this.world.elevator.closing &&
      this.world.elevator.leftDoor.position.x > -1.55
    ) {
      this.world.elevator.leftDoor.position.x = Math.max(
        -1.55,
        this.world.elevator.leftDoor.position.x - dt * 3.6,
      );
      this.world.elevator.rightDoor.position.x = Math.min(
        1.55,
        this.world.elevator.rightDoor.position.x + dt * 3.6,
      );
    }

    // Elevator Auto-Dive Cutscene: Dive in -> Turn Around -> Doors Close While Saeki Sprints Right Up To The Gap!
    if (this.world.elevator.closing) {
      this.elevatorCutsceneTimer += dt;
      const t = this.elevatorCutsceneTimer;

      // 1) Auto-dive player smoothly into elevator cabin (0.00s -> 0.58s)
      const diveT = Math.min(1, t / 0.58);
      const diveEase = 1 - Math.pow(1 - diveT, 3);
      this.playerPos.x = THREE.MathUtils.lerp(this.elevatorDiveStartX, 0, diveEase);
      this.playerPos.z = THREE.MathUtils.lerp(this.elevatorDiveStartZ, -236.25, diveEase);
      this.elevatorDiveYOffset =
        t < 0.60 ? -Math.sin(diveT * Math.PI) * 0.18 : 0;

      // 2) Turn camera inside cabin: align forward briefly while diving, then whip 180 deg back toward corridor (+Z)
      const targetYaw = t < 0.34 ? 0 : Math.PI;
      const targetPitch = t < 0.34 ? -0.04 : 0.04;
      let dYaw = targetYaw - this.yaw;
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;
      const turnRate = Math.min(1, dt * (t < 0.34 ? 9.5 : 11.5));
      this.yaw += dYaw * turnRate;
      this.pitch = THREE.MathUtils.lerp(this.pitch, targetPitch, turnRate);

      // 3) Smoothly finish opening doors if triggered slightly early, then grind shut (0.64s -> 2.18s)
      if (t < 0.64) {
        const openT = Math.min(1, t / 0.28);
        const curOpenAbs = THREE.MathUtils.lerp(this.elevatorDoorStartAbsX, 1.55, openT);
        this.world.elevator.leftDoor.position.x = -curOpenAbs;
        this.world.elevator.rightDoor.position.x = curOpenAbs;
      } else {
        if (!this.elevatorDoorCloseStarted) {
          this.elevatorDoorCloseStarted = true;
          this.audio.playGateGrind();
          this.showSubtitle('扉が閉まり始めた——後ろから佐伯が全速力で突っ込んでくる！！', 2.4);
        }
        const closeNorm = THREE.MathUtils.clamp((t - 0.64) / 1.54, 0, 1);
        const doorProgress =
          closeNorm < 0.78
            ? closeNorm * 0.85
            : 0.663 + ((closeNorm - 0.78) / 0.22) * 0.337;
        this.world.elevator.leftDoor.position.x = THREE.MathUtils.lerp(
          -1.55,
          -0.56,
          doorProgress,
        );
        this.world.elevator.rightDoor.position.x = THREE.MathUtils.lerp(
          1.55,
          0.56,
          doorProgress,
        );
      }

      // 4) Saeki sprints down the corridor straight toward the closing gap, reaching inches outside right before slam!
      if (t < 2.18) {
        const rushProgress = THREE.MathUtils.clamp((t - 0.20) / 1.92, 0, 1);
        const rushEase = Math.pow(rushProgress, 1.15);
        const curX = THREE.MathUtils.lerp(this.elevatorChaseStartX, 0, rushEase);
        const curZ = THREE.MathUtils.lerp(this.elevatorChaseStartZ, -234.18, rushEase);
        this.entity.group.position.set(curX, 0, curZ);
        this.entity.group.lookAt(0, 0, -236.25);

        this.entityFootstepAccum += dt * 7.8;
        if (this.entityFootstepAccum > 0.72) {
          this.entityFootstepAccum = 0;
          this.audio.playFootstep(false, true, true);
        }

        if (t >= 1.70 && !this.elevatorScareFired) {
          this.elevatorScareFired = true;
          this.entityMode = 'jumpscare';
          this.vhsGlitch = 1.15;
          this.cameraShake = 0.68;
          this.flashColor = 'red';
          this.flashStrength = 0.78;
          this.audio.playJumpScare('extreme');
          this.scareCount += 1;
        }
      } else if (!this.elevatorDoorSlammed) {
        // 5) Doors slam completely shut inches before Saeki grabs the player!
        this.elevatorDoorSlammed = true;
        this.world.elevator.leftDoor.position.x = -0.56;
        this.world.elevator.rightDoor.position.x = 0.56;
        this.entity.group.position.set(0, 0, -234.12);
        this.entity.group.lookAt(0, 0, -236.25);
        this.entityMode = 'window_bang';
        this.vhsGlitch = 0.75;
        this.cameraShake = 0.55;
        this.audio.playBreakerSwitch();
        this.audio.playFootstep(false, true, true);
        this.showSubtitle('間一髪で鉄扉が閉じた……！外で佐伯が扉を叩き続けている。', 2.0);
      } else if (t >= 2.75 && !this.elevatorAscendNotified) {
        this.elevatorAscendNotified = true;
        this.cameraShake = 0.22;
        this.audio.playGateGrind();
        this.showSubtitle('非常リフトが地上へ向けて上昇を開始した……', 1.8);
      } else if (t >= 2.75) {
        this.cameraShake = Math.max(this.cameraShake, 0.08);
      }

      if (this.elevatorCutsceneTimer >= 3.65) {
        this.world.elevator.closing = false;
        this.elevatorDiveYOffset = 0;
        this.applyBrightness();
        this.phase = 'ending_story';
        if (document.pointerLockElement) {
          document.exitPointerLock();
        }
        this.pushHud(true);
      }
    }
  }

  private triggerFatalJumpscare(reason: string): void {
    this.phase = 'jumpscare_dead';
    this.deathReason = reason;
    this.entityChaseActive = false;
    this.heldKeys.clear();
    this.virtualMoveX = 0;
    this.virtualMoveY = 0;
    this.mobileSprint = false;
    this.subtitle = null;
    this.currentInteractPrompt = null;
    this.jumpscareHoldTimer = 1.35;
    this.vhsGlitch = 1.25;
    this.cameraShake = 1.15;
    this.flashColor = 'white';
    this.flashStrength = 0.45;
    this.audio.playJumpScare('extreme');

    // Whip camera directly toward the attacking entity if visible; else in front of player
    if (this.entityVisible) {
      _vec3A.set(
        this.entity.group.position.x - this.playerPos.x,
        0,
        this.entity.group.position.z - this.playerPos.z,
      );
      if (_vec3A.lengthSq() > 0.002) {
        _vec3A.normalize();
        this.jumpscareDirX = _vec3A.x;
        this.jumpscareDirZ = _vec3A.z;
        this.yaw = Math.atan2(-_vec3A.x, -_vec3A.z);
      } else {
        this.camera.getWorldDirection(_forward);
        _forward.y = 0;
        _forward.normalize();
        this.jumpscareDirX = _forward.x;
        this.jumpscareDirZ = _forward.z;
      }
    } else {
      this.camera.getWorldDirection(_forward);
      _forward.y = 0;
      _forward.normalize();
      this.jumpscareDirX = _forward.x;
      this.jumpscareDirZ = _forward.z;
    }

    // Align entity skull & jaw (height ~2.23m on rig) dead-center at camera eye level (1.65m)
    this.entity.group.position.set(
      this.playerPos.x + this.jumpscareDirX * 0.95,
      -0.56,
      this.playerPos.z + this.jumpscareDirZ * 0.95,
    );
    this.entity.group.lookAt(this.playerPos.x, -0.56, this.playerPos.z);
    this.entityVisible = true;
    this.entity.group.visible = true;
    this.entityMode = 'jumpscare';
    this.pitch = 0.02;

    // Dramatic strobe-lit horror close-up light on the screaming face
    this.cameraFillLight.color.setHex(0xffd6d6);
    this.cameraFillLight.intensity = 4.8;
    this.cameraFillLight.distance = 6.0;

    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    this.pushHud(true);
  }

  private moveWithCollision(dx: number, dz: number): void {
    // Resolve X axis then Z axis for crisp wall sliding (with Z early-out)
    const colliders = this.world.colliders;
    const pz0 = this.playerPos.z;
    const minPZ = pz0 - PLAYER_RADIUS;
    const maxPZ = pz0 + PLAYER_RADIUS;
    let nextX = this.playerPos.x + dx;
    for (let i = 0; i < colliders.length; i++) {
      const box = colliders[i];
      if (!box.active || box.maxZ <= minPZ || box.minZ >= maxPZ) continue;
      if (
        nextX + PLAYER_RADIUS > box.minX &&
        nextX - PLAYER_RADIUS < box.maxX
      ) {
        if (dx > 0) nextX = box.minX - PLAYER_RADIUS - 0.001;
        else if (dx < 0) nextX = box.maxX + PLAYER_RADIUS + 0.001;
      }
    }
    this.playerPos.x = nextX;

    let nextZ = pz0 + dz;
    const minPX = nextX - PLAYER_RADIUS;
    const maxPX = nextX + PLAYER_RADIUS;
    for (let i = 0; i < colliders.length; i++) {
      const box = colliders[i];
      if (!box.active || box.maxX <= minPX || box.minX >= maxPX) continue;
      if (
        nextZ + PLAYER_RADIUS > box.minZ &&
        nextZ - PLAYER_RADIUS < box.maxZ
      ) {
        if (dz > 0) nextZ = box.minZ - PLAYER_RADIUS - 0.001;
        else if (dz < 0) nextZ = box.maxZ + PLAYER_RADIUS + 0.001;
      }
    }
    this.playerPos.z = nextZ;
  }

  private moveEntityWithCollision(dx: number, dz: number): void {
    const r = 0.3;
    const colliders = this.world.colliders;
    let nextX = this.entity.group.position.x + dx;
    const ez = this.entity.group.position.z;
    const minEZ = ez - r;
    const maxEZ = ez + r;
    for (let i = 0; i < colliders.length; i++) {
      const box = colliders[i];
      if (!box.active || box.maxZ <= minEZ || box.minZ >= maxEZ) continue;
      if (
        nextX + r > box.minX &&
        nextX - r < box.maxX
      ) {
        if (dx > 0) nextX = box.minX - r - 0.001;
        else if (dx < 0) nextX = box.maxX + r + 0.001;
      }
    }
    this.entity.group.position.x = nextX;

    let nextZ = ez + dz;
    const minEX = nextX - r;
    const maxEX = nextX + r;
    for (let i = 0; i < colliders.length; i++) {
      const box = colliders[i];
      if (!box.active || box.maxX <= minEX || box.minX >= maxEX) continue;
      if (
        nextZ + r > box.minZ &&
        nextZ - r < box.maxZ
      ) {
        if (dz > 0) nextZ = box.minZ - r - 0.001;
        else if (dz < 0) nextZ = box.maxZ + r + 0.001;
      }
    }
    this.entity.group.position.z = nextZ;
  }

  private getCurrentSector(): SectorId {
    if (this.playerPos.z > -32) return 1;
    if (this.playerPos.z > -76) return 2;
    if (this.playerPos.z > -118) return 3;
    if (this.playerPos.z > -176) return 4;
    return 5;
  }

  private getObjectiveText(): string {
    const s = this.getCurrentSector();
    if (s === 1) {
      if (!this.hasMainFuse) {
        return '左手の作業員ロッカー室で主電源ヒューズを探す';
      }
      return this.breakerPulled
        ? '開いた連絡通路シャッターから先へ進む'
        : '南側の配電室でヒューズを使いブレーカーを入れる';
    }
    if (s === 2) {
      if (this.safeRoomPhase === 'rushing_in') {
        return '【緊急】扉横のボタン([E])で駅務室の扉を今すぐ閉めろ！';
      }
      if (
        this.safeRoomPhase === 'banging_door' ||
        this.safeRoomPhase === 'stalking_glass' ||
        this.safeRoomPhase === 'walking_away'
      ) {
        return '駅務室の中で奴が歩き去るまで待機しろ';
      }
      if (this.world.door2.open) {
        return '開いた封鎖ゲートから浸水地下トンネルへ進む';
      }
      return this.hasMasterKey
        ? '駅務室を出て奥の封鎖ゲートを解錠する'
        : '車両または保守通路を抜けて旧駅務室で鍵を探す';
    }
    if (s === 3) {
      return '浸水トンネルを抜け「旧地下変電所」へ進む';
    }
    if (s === 4) {
      if (!this.substationBreakerPulled) {
        return '東の補助変電制御室でブレーカーを投入する（西の試掘坑道も探索可）';
      }
      return !this.world.door4.open
        ? '南側の試掘連絡坑道隔壁を開放する'
        : '試掘連絡坑道を抜け最深部「旧指令室」へ進む';
    }
    if (!this.finalTapeCollected) {
      return '指令室中央の機密記録テープを回収する';
    }
    if (!this.world.escapeSwitch.pulled && this.playerPos.z > -213.0) {
      return '迂回レバーか保守ダクトで隔離区画を抜けろ（蒸気で足止め可）';
    }
    if (this.world.elevator.waiting) {
      return '非常リフト到着待機中…… 背後を警戒しろ！';
    }
    if (this.world.elevator.arrived) {
      return '非常リフトの扉が開いた！奥へ飛び込め！';
    }
    return '最奥の非常リフトを呼び出して地上へ脱出しろ！';
  }

  private getSectorName(s: SectorId): string {
    switch (s) {
      case 1:
        return 'SECTOR 01 // 旧ホーム・改札区画';
      case 2:
        return 'SECTOR 02 // 放置車両・旧駅務室';
      case 3:
        return 'SECTOR 03 // 浸水地下トンネル';
      case 4:
        return 'SECTOR 04 // 旧地下変電所・試掘坑道';
      case 5:
        return 'SECTOR 05 // 最深部・旧指令室';
    }
  }

  // =========================================================================
  // Main 60fps Loop + Software WebGL afterDraw pacing
  // =========================================================================
  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 16);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private updateLightPool(): void {
    const cx = this.camera.position.x;
    const cy = this.camera.position.y;
    const cz = this.camera.position.z;
    const poolSize = this.lightPool.length;
    const bestIdx = this.lightPoolBestIdx;
    const bestDist = this.lightPoolBestDist;
    let count = 0;
    const maxRangeSq = 28 * 28;
    const vLights = this.world.virtualLights;

    for (let i = 0; i < vLights.length; i++) {
      const vl = vLights[i];
      if (vl.source.intensity <= 0.001) continue;
      const dx = vl.x - cx;
      const dy = vl.y - cy;
      const dz = vl.z - cz;
      const dSq = dx * dx + dy * dy + dz * dz;
      if (dSq > maxRangeSq) continue;

      if (count < poolSize) {
        let pos = count;
        while (pos > 0 && bestDist[pos - 1] > dSq) {
          bestDist[pos] = bestDist[pos - 1];
          bestIdx[pos] = bestIdx[pos - 1];
          pos--;
        }
        bestDist[pos] = dSq;
        bestIdx[pos] = i;
        count++;
      } else if (dSq < bestDist[poolSize - 1]) {
        let pos = poolSize - 1;
        while (pos > 0 && bestDist[pos - 1] > dSq) {
          bestDist[pos] = bestDist[pos - 1];
          bestIdx[pos] = bestIdx[pos - 1];
          pos--;
        }
        bestDist[pos] = dSq;
        bestIdx[pos] = i;
      }
    }

    for (let p = 0; p < poolSize; p++) {
      const target = this.lightPool[p];
      if (p < count) {
        const vl = vLights[bestIdx[p]];
        const src = vl.source;
        target.position.set(vl.x, vl.y, vl.z);
        target.color.copy(src.color);
        target.intensity = src.intensity;
        target.distance = src.distance;
        target.decay = src.decay;
      } else {
        target.intensity = 0;
      }
    }
  }

  private tick = (): void => {
    if (this.disposed) return;

    const rawDt = this.clock.getDelta();
    const dt = Math.min(rawDt, 0.05);
    this.elapsed += dt;

    this.updateScene(dt);

    const skipOpaqueOverlay =
      this.phase === 'ending_story' || this.phase === 'ending';
    let shouldRender = !this.contextLost && !skipOpaqueOverlay;
    if (shouldRender && this.phase === 'paused') {
      this.pausedRenderAccum += dt;
      if (this.pausedRenderAccum < 0.1) {
        shouldRender = false;
      } else {
        this.pausedRenderAccum = 0;
      }
    }

    if (shouldRender) {
      this.updateLightPool();
      this.renderer.shadowMap.autoUpdate =
        !this.isSoftwareGl && this.flashlight.intensity > 0.001;
      if (this.composer && !this.isSoftwareGl) {
        this.composer.render();
      } else {
        this.renderer.render(this.scene, this.camera);
      }
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private updateScene(dt: number): void {
    // Animate shutters opening smoothly
    if (this.world.shutter1.open && this.world.shutter1.doorPanel.position.y < 4.5) {
      this.world.shutter1.doorPanel.position.y += dt * 2.8;
    }
    if (this.world.door2.open && this.world.door2.doorPanel.position.y < 4.5) {
      this.world.door2.doorPanel.position.y += dt * 3.0;
    }
    if (this.world.door3.open && this.world.door3.doorPanel.position.y < 4.5) {
      this.world.door3.doorPanel.position.y += dt * 3.0;
    }
    if (this.world.door4.open && this.world.door4.doorPanel.position.y < 4.5) {
      this.world.door4.doorPanel.position.y += dt * 3.0;
    }
    if (this.world.shutter4.open && this.world.shutter4.doorPanel.position.y < 4.5) {
      this.world.shutter4.doorPanel.position.y += dt * 3.8;
    }
    if (this.world.escapeGate.open && this.world.escapeGate.doorPanel.position.y < 4.5) {
      this.world.escapeGate.doorPanel.position.y += dt * 4.2;
    }

    // Animate Station Office Security Door sliding smoothly
    const targetOfficeDoorX = this.world.officeDoor.closed ? -2.475 : -4.22;
    const doorSpeed = this.world.officeDoor.closed ? 12.0 : 3.6;
    const curDoorX = this.world.officeDoor.doorPanel.position.x;
    if (Math.abs(targetOfficeDoorX - curDoorX) > 0.005) {
      const dir = Math.sign(targetOfficeDoorX - curDoorX);
      const step = Math.min(Math.abs(targetOfficeDoorX - curDoorX), dt * doorSpeed);
      this.world.officeDoor.doorPanel.position.x = curDoorX + dir * step;
    }

    // Animate Steam Valve wheel & steam cloud dissipation
    if (this.world.steamValve.used && this.world.steamValve.wheelPivot.rotation.z < Math.PI * 2.5) {
      this.world.steamValve.wheelPivot.rotation.z += dt * 9.0;
    }
    if (this.steamCloudTimer > 0) {
      this.steamCloudTimer -= dt;
      const expand = 1.0 + (2.6 - this.steamCloudTimer) * 0.45;
      this.world.steamValve.steamCloud.scale.setScalar(expand);
      this.world.steamValve.steamMat.opacity = Math.max(0, Math.min(0.68, this.steamCloudTimer * 0.36));
      if (this.steamCloudTimer <= 0) {
        this.world.steamValve.steamCloud.visible = false;
      }
    }

    const camZ = this.camera.position.z;

    // Sway subway car tsurikawa straps subtly (only when near Sector 2 train)
    if (camZ < -20 && camZ > -70) {
      const straps = this.world.subwayCar.straps;
      for (let i = 0; i < straps.length; i++) {
        straps[i].rotation.z = Math.sin(this.elapsed * 1.6 + i * 0.7) * 0.06;
      }
    }

    // Gently drift floating dust motes in the underground air
    this.dustPoints.position.y = Math.sin(this.elapsed * 0.45) * 0.14;
    this.dustPoints.position.x = Math.cos(this.elapsed * 0.3) * 0.1;

    // Flickering overhead lights & emergency siren pulse (color swap once + distance-culled wave)
    if (this.finalTapeCollected && !this.lightsEmergencyRed) {
      this.lightsEmergencyRed = true;
      for (const fl of this.world.flickerLights) {
        fl.light.color.setHex(0xef4444);
        fl.bulbMat.color.setHex(0xef4444);
        fl.bulbMat.emissive.setHex(0xef4444);
      }
    } else if (!this.finalTapeCollected && this.lightsEmergencyRed) {
      this.lightsEmergencyRed = false;
      for (const fl of this.world.flickerLights) {
        fl.light.color.setHex(fl.origColorHex);
        fl.bulbMat.color.setHex(fl.origColorHex);
        fl.bulbMat.emissive.setHex(fl.origColorHex);
      }
    }

    for (const fl of this.world.flickerLights) {
      if (Math.abs(fl.z - camZ) > 42) continue;
      if (this.finalTapeCollected) {
        fl.light.intensity =
          fl.baseIntensity * (0.35 + Math.abs(Math.sin(this.elapsed * 4.5 + fl.seed)) * 0.8);
      } else {
        const wave = Math.sin(this.elapsed * 11 + fl.seed) * Math.sin(this.elapsed * 29 + fl.seed * 2);
        const drop = wave > 0.78 ? 0.08 : 1.0;
        fl.light.intensity = fl.baseIntensity * drop;
        fl.bulbMat.emissiveIntensity = drop > 0.5 ? 1.25 : 0.1;
      }
    }

    // Train interior tube flicker
    if (camZ < -20 && camZ > -70) {
      const carFlicker = Math.sin(this.elapsed * 19) > 0.88 ? 0.32 : 1.0;
      this.world.subwayCar.interiorLight.intensity = 2.8 * carFlicker;
      this.world.subwayCar.tubeMat.emissiveIntensity = carFlicker > 0.5 ? 1.45 : 0.22;
    }

    if (this.finalTapeCollected && this.phase === 'playing') {
      const sWave = 0.5 + 0.5 * Math.sin(this.elapsed * 6.5);
      this.world.sirenLights.forEach((l, idx) => {
        l.intensity = (idx % 2 === 0 ? sWave : 1 - sWave) * 7.5;
      });
      this.sirenTimer -= dt;
      if (this.sirenTimer <= 0) {
        this.sirenTimer = 1.45;
        this.audio.playSirenPulse();
      }
    }

    // Decay VFX
    this.vhsGlitch = THREE.MathUtils.damp(this.vhsGlitch, 0, 5.5, dt);
    this.cameraShake = THREE.MathUtils.damp(this.cameraShake, 0, 7.0, dt);
    this.flashStrength = THREE.MathUtils.damp(this.flashStrength, 0, 8.0, dt);

    // Title & intro story screen atmospheric live pan
    if (this.phase === 'title' || this.phase === 'intro_story') {
      this.camera.position.set(
        Math.sin(this.elapsed * 0.25) * 0.7,
        1.75 + Math.sin(this.elapsed * 0.4) * 0.08,
        5.5 - ((this.elapsed * 0.7) % 18),
      );
      this.camera.rotation.set(-0.04, Math.sin(this.elapsed * 0.2) * 0.12, 0, 'YXZ');
      this.flashlight.position.copy(this.camera.position);
      this.cameraFillLight.position.copy(this.camera.position);
      this.camera.getWorldDirection(_forward);
      this.flashlightTarget.position.copy(this.camera.position).add(_forward);
      this.flashlight.intensity = 36.0;
      this.audio.setTension(0.05, false);
      this.updateVhsUniforms(0.03);
      return;
    }

    if (
      this.phase === 'paused' ||
      this.phase === 'ending_story' ||
      this.phase === 'ending'
    ) {
      this.audio.setTension(0, false);
      this.updateVhsUniforms(0.03);
      return;
    }

    if (this.phase === 'jumpscare_dead') {
      this.jumpscareHoldTimer -= dt;
      const lungeProgress = THREE.MathUtils.clamp(
        (1.35 - this.jumpscareHoldTimer) / 0.16,
        0,
        1,
      );
      const lungeDist = THREE.MathUtils.lerp(0.95, 0.5, lungeProgress);
      const jitterY = -0.56 + Math.sin(this.elapsed * 44) * 0.035;
      this.entity.group.position.set(
        this.playerPos.x + this.jumpscareDirX * lungeDist,
        jitterY,
        this.playerPos.z + this.jumpscareDirZ * lungeDist,
      );
      this.entity.group.lookAt(this.playerPos.x, jitterY, this.playerPos.z);
      animateEntity(this.entity, this.elapsed, 'jumpscare');

      this.camera.position.set(
        this.playerPos.x + (Math.random() - 0.5) * 0.06,
        this.playerPos.y + (Math.random() - 0.5) * 0.06,
        this.playerPos.z + (Math.random() - 0.5) * 0.06,
      );
      _euler.set(
        this.pitch + (Math.random() - 0.5) * 0.11,
        this.yaw + (Math.random() - 0.5) * 0.11,
        (Math.random() - 0.5) * 0.1,
        'YXZ',
      );
      this.camera.quaternion.setFromEuler(_euler);
      this.flashlight.position.copy(this.camera.position);
      this.cameraFillLight.position.copy(this.camera.position);
      this.camera.getWorldDirection(_forward);
      this.flashlightTarget.position.copy(this.camera.position).add(_forward);
      this.flashlight.intensity = 28 + Math.sin(this.elapsed * 55) * 8;
      this.updateVhsUniforms(1.0);
      this.pushHud(this.jumpscareHoldTimer <= 0);
      return;
    }

    // Active Playing Loop
    this.timecodeSeconds += dt;
    if (this.subtitleTimer > 0) {
      this.subtitleTimer -= dt;
      if (this.subtitleTimer <= 0) {
        this.subtitle = null;
      }
    }

    // ~1 second automatic camera lock onto Saeki at chase start so player knows enemy position
    let moving = false;
    let wantsSprint = false;
    if (this.world.elevator.closing) {
      this.headBobPhase = THREE.MathUtils.damp(this.headBobPhase, 0, 8, dt);
    } else if (this.chaseIntroTimer > 0) {
      this.chaseIntroTimer = Math.max(0, this.chaseIntroTimer - dt);
      const dx = this.chaseIntroTargetX - this.playerPos.x;
      const dz = this.chaseIntroTargetZ - this.playerPos.z;
      const horizDist = Math.max(0.01, Math.hypot(dx, dz));
      const targetYaw = Math.atan2(-dx, -dz);
      const targetPitch = THREE.MathUtils.clamp(
        Math.atan2(1.55 - this.playerPos.y, horizDist),
        -0.45,
        0.45,
      );
      let dYaw = targetYaw - this.yaw;
      while (dYaw > Math.PI) dYaw -= Math.PI * 2;
      while (dYaw < -Math.PI) dYaw += Math.PI * 2;
      const turnRate = Math.min(1, dt * 14.0);
      this.yaw += dYaw * turnRate;
      this.pitch = THREE.MathUtils.lerp(this.pitch, targetPitch, turnRate);
      this.headBobPhase = THREE.MathUtils.damp(this.headBobPhase, 0, 8, dt);

      if (this.chaseIntroTimer <= 0) {
        this.entityMode = 'rush';
        this.applyBrightness();
      }
    } else {
      // Optional keyboard look fallback (ArrowLeft / ArrowRight)
      if (this.heldKeys.has('ArrowLeft')) this.yaw += 1.95 * dt;
      if (this.heldKeys.has('ArrowRight')) this.yaw -= 1.95 * dt;

      // Movement input (Keyboard + Virtual Analog Stick)
      let moveF = this.virtualMoveY;
      let moveR = this.virtualMoveX;
      if (this.heldKeys.has('KeyW') || this.heldKeys.has('ArrowUp')) moveF += 1;
      if (this.heldKeys.has('KeyS') || this.heldKeys.has('ArrowDown')) moveF -= 1;
      if (this.heldKeys.has('KeyD')) moveR += 1;
      if (this.heldKeys.has('KeyA')) moveR -= 1;

      const moveMag = Math.hypot(moveF, moveR);
      moving = moveMag > 0.08;
      const analogScale = Math.min(1, moveMag);
      if (moveMag > 1) {
        moveF /= moveMag;
        moveR /= moveMag;
      }

      wantsSprint =
        (this.heldKeys.has('ShiftLeft') ||
          this.heldKeys.has('ShiftRight') ||
          this.mobileSprint) &&
        moving &&
        this.stamina > 3;

      if (wantsSprint) {
        this.stamina = Math.max(0, this.stamina - dt * 24);
        if (this.stamina <= 0.5 && this.mobileSprint) {
          this.mobileSprint = false;
        }
      } else {
        this.stamina = Math.min(100, this.stamina + dt * 16);
      }

      const speed = (wantsSprint ? SPRINT_SPEED : WALK_SPEED) * analogScale;

      if (moving) {
        const prevX = this.playerPos.x;
        const prevZ = this.playerPos.z;
        _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
        _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)).normalize();
        _vec3B
          .set(0, 0, 0)
          .addScaledVector(_forward, moveF)
          .addScaledVector(_right, moveR)
          .normalize()
          .multiplyScalar(speed * dt);

        this.moveWithCollision(_vec3B.x, _vec3B.z);
        this.playerVelX = (this.playerPos.x - prevX) / Math.max(dt, 0.001);
        this.playerVelZ = (this.playerPos.z - prevZ) / Math.max(dt, 0.001);
        this.playerMoving = true;
        this.playerSprinting = wantsSprint;

        // Head bob + Footsteps
        this.headBobPhase += dt * (wantsSprint ? 13.5 : 8.5);
        this.footstepAccum += dt * speed;
        if (this.footstepAccum > (wantsSprint ? 1.45 : 1.15)) {
          this.footstepAccum = 0;
          const flooded = this.getCurrentSector() === 3;
          this.audio.playFootstep(flooded, wantsSprint, false);
        }
      } else {
        this.playerVelX = 0;
        this.playerVelZ = 0;
        this.playerMoving = false;
        this.playerSprinting = false;
        this.headBobPhase = THREE.MathUtils.damp(this.headBobPhase, 0, 6, dt);
      }
    }

    // Check auto-dive into elevator cabin once doors have visibly slid open
    if (
      this.finalTapeCollected &&
      this.world.elevator.arrived &&
      this.world.elevator.leftDoor.position.x <= -1.25 &&
      this.playerPos.z < -234.25 &&
      Math.abs(this.playerPos.x) < 1.35 &&
      !this.world.elevator.closing
    ) {
      this.handleTriggerElevator();
    }

    // Update Scare Director & Entity animation
    this.updateScareDirector(dt);
    if (this.entityVisible) {
      animateEntity(this.entity, this.elapsed, this.entityMode);
    }

    // Flashlight battery, depletion blackout & proximity flicker
    let proximityTension = this.finalTapeCollected ? 0.55 : 0.08;
    if (this.entityVisible) {
      const d = this.playerPos.distanceTo(this.entity.group.position);
      proximityTension = Math.max(
        proximityTension,
        THREE.MathUtils.clamp(1 - d / 14, 0, 1),
      );
    }

    const inProtectedScript =
      this.chaseIntroTimer > 0 ||
      this.world.elevator.closing ||
      this.safeRoomPhase === 'banging_door' ||
      this.safeRoomPhase === 'stalking_glass' ||
      this.safeRoomPhase === 'walking_away';

    if (this.world.elevator.closing) {
      this.flashlight.intensity = 78.0;
      this.cameraFillLight.color.setHex(0xffd6d6);
      this.cameraFillLight.intensity = 2.5;
      this.cameraFillLight.distance = 22.0;
    } else if (this.chaseIntroTimer > 0) {
      this.flashlight.intensity = 76.0;
    } else if (this.flashlightOn && this.battery > 0) {
      if (!inProtectedScript) {
        this.battery = Math.max(0, this.battery - dt * 1.85);
      }
      if (this.battery <= 20 && this.battery > 0 && !this.lowBatteryWarned) {
        this.lowBatteryWarned = true;
        this.audio.playGlitchBurst(0.18, 0.25);
        this.showSubtitle(
          '懐中電灯の電池が少ない（20%以下）。不要時はライトを消し、予備電池を探せ！',
          3.4,
        );
      }
      if (this.battery <= 10 && this.battery > 0 && !this.criticalBatteryWarned) {
        this.criticalBatteryWarned = true;
        this.audio.playBulbPop();
        this.showSubtitle(
          '電池残量危険（10%以下）！0%になると暗闇の奥から奴に襲われる……！',
          3.4,
        );
      }

      if (this.battery > 0) {
        const lowDip =
          this.battery < 18 &&
          Math.sin(this.elapsed * 23) * Math.sin(this.elapsed * 41) > 0.62
            ? 0.32
            : 1.0;
        const scareFlicker =
          proximityTension > 0.45 && Math.sin(this.elapsed * 37) > 0.76
            ? 0.28
            : 1.0;
        this.flashlight.intensity = 72.0 * scareFlicker * lowDip;
      } else {
        this.flashlightOn = false;
        this.flashlight.intensity = 0;
      }
    } else {
      // No passive recharge when flashlight is OFF: players must conserve & collect batteries
      this.flashlight.intensity = 0;
      if (this.battery <= 0 && this.flashlightOn) {
        this.flashlightOn = false;
      }
    }

    // When battery hits 0%, trigger dramatic blackout warning -> Saeki lethal ambush after a few seconds
    if (this.battery <= 0 && !inProtectedScript) {
      if (this.batteryOutTimer <= 0) {
        this.batteryOutTimer = this.batteryOutDuration;
        this.batteryOutFootstepAccum = 0;
        this.audio.playBulbPop();
        this.audio.playFlashlightClick();
        this.vhsGlitch = 0.95;
        this.cameraShake = 0.35;
        this.flashColor = 'red';
        this.flashStrength = 0.55;
        this.showSubtitle(
          'バッテリー残量0%——完全な暗闇の中、背後から佐伯の重い足音が急速に迫ってくる！！',
          3.6,
        );
        this.pushHud(true);
      } else {
        this.batteryOutTimer = Math.max(0, this.batteryOutTimer - dt);
        const urgency = THREE.MathUtils.clamp(
          1 - this.batteryOutTimer / this.batteryOutDuration,
          0,
          1,
        );
        proximityTension = Math.max(proximityTension, 0.65 + urgency * 0.35);
        this.vhsGlitch = Math.max(this.vhsGlitch, 0.35 + urgency * 0.6);
        this.cameraShake = Math.max(this.cameraShake, urgency * 0.28);
        this.batteryOutFootstepAccum += dt * (1.2 + urgency * 2.3);
        if (this.batteryOutFootstepAccum >= 0.72) {
          this.batteryOutFootstepAccum = 0;
          this.audio.playFootstep(this.getCurrentSector() === 3, true, true);
        }
        if (this.batteryOutTimer <= 0) {
          this.audio.setTension(1, true);
          this.triggerFatalJumpscare(
            '懐中電灯のバッテリーが0%になり、完全な暗闇の中で佐伯に襲撃された。',
          );
          return;
        }
      }
    }

    this.audio.setTension(proximityTension, true);

    // Camera transform with head-bob + scare shake
    const bobY = moving ? Math.sin(this.headBobPhase) * (wantsSprint ? 0.065 : 0.036) : Math.sin(this.elapsed * 1.4) * 0.008;
    const shakeX = (Math.random() - 0.5) * this.cameraShake * 0.07;
    const shakeY = (Math.random() - 0.5) * this.cameraShake * 0.07;

    this.camera.position.set(
      this.playerPos.x + shakeX,
      this.playerPos.y + bobY + shakeY + this.elevatorDiveYOffset,
      this.playerPos.z,
    );
    _euler.set(
      this.pitch + (Math.random() - 0.5) * this.cameraShake * 0.04,
      this.yaw + (Math.random() - 0.5) * this.cameraShake * 0.04,
      (Math.random() - 0.5) * this.cameraShake * 0.03,
      'YXZ',
    );
    this.camera.quaternion.setFromEuler(_euler);

    // Position spotlight & close fill light at camera
    this.camera.getWorldDirection(_vec3C);
    this.cameraFillLight.position.copy(this.camera.position);
    this.flashlight.position
      .copy(this.camera.position)
      .addScaledVector(_vec3C, 0.15);
    this.flashlightTarget.position
      .copy(this.camera.position)
      .addScaledVector(_vec3C, 6.0);

    // Update interact prompt
    const prevPrompt = this.currentInteractPrompt;
    const nearest = this.findNearestInteractable();
    this.currentInteractPrompt = nearest ? nearest.prompt : null;

    // Update VHS Post-Processing Uniforms
    const glitchTotal = Math.max(this.vhsGlitch, proximityTension * 0.35);
    this.updateVhsUniforms(glitchTotal);

    // Sync immediately on prompt change, otherwise throttle HUD polling (~5.5fps)
    if (prevPrompt !== this.currentInteractPrompt) {
      this.pushHud(true);
    } else if (this.elapsed - this.lastHudPush > 0.18) {
      this.pushHud(false);
    }
  }

  private updateVhsUniforms(glitchLevel: number): void {
    if (!this.vhsPass) return;
    const safeGlitch = Number.isFinite(glitchLevel) ? Math.max(0, glitchLevel) : 0;
    const safeFlash = Number.isFinite(this.flashStrength) ? Math.max(0, this.flashStrength) : 0;
    const wrappedTime = Number.isFinite(this.elapsed) ? this.elapsed % 120 : 0;
    this.vhsPass.uniforms.uTime.value = wrappedTime;
    this.vhsPass.uniforms.uGlitchIntensity.value = safeGlitch;
    this.vhsPass.uniforms.uScareFlash.value = safeFlash;
    this.vhsPass.uniforms.uRedTint.value = this.finalTapeCollected ? 0.35 : 0.0;
    this.vhsPass.uniforms.uBrightness.value = this.brightness / 100;
  }

  private pushHud(force: boolean): void {
    if (!force && this.elapsed - this.lastHudPush < 0.17) return;
    this.lastHudPush = this.elapsed;
    const sector = this.getCurrentSector();
    const showDeadModal =
      this.phase === 'jumpscare_dead' && this.jumpscareHoldTimer <= 0;

    this.onHudUpdate({
      phase: showDeadModal ? 'jumpscare_dead' : this.phase === 'jumpscare_dead' ? 'playing' : this.phase,
      sector,
      sectorName: this.getSectorName(sector),
      objective: this.getObjectiveText(),
      timecodeSeconds: this.timecodeSeconds,
      battery: Math.round(this.battery),
      batteryCriticalWarning: this.battery <= 0 && this.batteryOutTimer > 0,
      batteryOutSecondsLeft:
        this.battery <= 0 && this.batteryOutTimer > 0
          ? Number(this.batteryOutTimer.toFixed(1))
          : 0,
      stamina: Math.round(this.stamina),
      flashlightOn: this.flashlightOn,
      muted: this.audio.isMuted(),
      pointerLocked: this.pointerLocked,
      interactPrompt: this.currentInteractPrompt,
      subtitle: this.subtitle,
      collectedLogs: [...this.collectedLogs],
      scareCount: this.scareCount,
      deathReason: this.deathReason,
      flashStrength: this.flashStrength,
      flashColor: this.flashColor,
      hasMainFuse: this.hasMainFuse,
      hasMasterKey: this.hasMasterKey,
      breakerPulled: this.breakerPulled,
      substationBreakerPulled: this.substationBreakerPulled,
      finalTapeCollected: this.finalTapeCollected,
      brightness: this.brightness,
      contextLost: this.contextLost,
      touchMode: this.touchMode,
      mobileSprint: this.mobileSprint,
    });
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.boundResize);
    window.removeEventListener('orientationchange', this.boundResize);
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    window.removeEventListener('blur', this.boundBlur);
    window.removeEventListener('mousemove', this.boundMouseMove);
    window.removeEventListener('mouseup', this.boundMouseUp);
    window.removeEventListener('touchstart', this.boundTouchStart);
    this.renderer.domElement.removeEventListener('mousedown', this.boundMouseDown);
    document.removeEventListener('pointerlockchange', this.boundPointerLockChange);
    document.removeEventListener('visibilitychange', this.boundVisibilityChange);
    this.renderer.domElement.removeEventListener(
      'webglcontextlost',
      this.boundContextLost,
    );
    this.renderer.domElement.removeEventListener(
      'webglcontextrestored',
      this.boundContextRestored,
    );

    if (document.pointerLockElement === this.renderer.domElement) {
      document.exitPointerLock();
    }

    this.audio.dispose();
    this.world.dispose();
    this.dustGeo.dispose();
    this.dustMat.dispose();
    this.dustTex.dispose();
    this.textures.all.forEach((t) => t.dispose());
    this.composer?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

// === src/components/MobileControls.tsx ===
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
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-8 sm:pb-8 [@media(max-height:500px)]:pb-3">
        {/* Left Thumb: Virtual Movement Joystick */}
        <div
          ref={stickBaseRef}
          onTouchStart={handleStickTouchStart}
          onTouchMove={handleStickTouchMove}
          onTouchEnd={handleStickTouchEnd}
          onTouchCancel={handleStickTouchEnd}
          className="pointer-events-auto relative flex h-28 w-28 touch-none items-center justify-center rounded-full border border-white/25 bg-[#08090b]/60 [@media(max-height:500px)]:h-24 [@media(max-height:500px)]:w-24"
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
              hud.battery <= 0
                ? 'border-red-500/70 bg-red-950/60 text-red-300'
                : hud.flashlightOn
                  ? 'border-amber-300/60 bg-amber-500/20 text-amber-200'
                  : 'border-white/20 bg-[#08090b]/75 text-zinc-400'
            }`}
            aria-label="懐中電灯の切り替え"
          >
            <Flashlight size={18} />
            <span className="whitespace-nowrap">
              {hud.battery <= 0 ? '電池切れ' : 'ライト'}
            </span>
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

// === src/App.tsx ===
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
  batteryCriticalWarning: false,
  batteryOutSecondsLeft: 0,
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
  substationBreakerPulled: false,
  finalTapeCollected: false,
  brightness: 0,
  contextLost: false,
  touchMode:
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(pointer: coarse)').matches),
  mobileSprint: false,
};

function StoryMotifSvg({ motif, accent }: { motif: StoryCard['motif']; accent: StoryCard['accent'] }) {
  const stroke =
    accent === 'red'
      ? '#f87171'
      : accent === 'emerald'
        ? '#34d399'
        : accent === 'amber'
          ? '#fbbf24'
          : '#a1a1aa';

  return (
    <svg
      viewBox="0 0 480 150"
      className="h-32 w-full sm:h-40"
      aria-hidden="true"
    >
      <rect x="1" y="1" width="478" height="148" fill="#07080a" stroke="rgba(255,255,255,0.08)" />
      {motif === 'voicemail' && (
        <g stroke={stroke} fill="none" strokeWidth="1.5">
          <rect x="74" y="34" width="132" height="82" strokeOpacity="0.7" />
          <circle cx="114" cy="74" r="14" strokeOpacity="0.85" />
          <circle cx="166" cy="74" r="14" strokeOpacity="0.85" />
          <path d="M234 75 H254 L264 48 L274 102 L286 38 L298 112 L310 56 L322 92 L334 65 L346 86 L360 75 H408" />
        </g>
      )}
      {motif === 'gate' && (
        <g stroke={stroke} fill="none" strokeWidth="1.5">
          <path d="M120 132 V40 C120 20 360 20 360 40 V132" strokeOpacity="0.55" />
          <line x1="156" y1="30" x2="156" y2="132" strokeOpacity="0.8" />
          <line x1="198" y1="26" x2="198" y2="132" strokeOpacity="0.8" />
          <line x1="240" y1="25" x2="240" y2="132" strokeOpacity="0.8" />
          <line x1="282" y1="26" x2="282" y2="132" strokeOpacity="0.8" />
          <line x1="324" y1="30" x2="324" y2="132" strokeOpacity="0.8" />
          <line x1="120" y1="86" x2="360" y2="86" strokeOpacity="0.6" />
          <circle cx="240" cy="48" r="7" fill={stroke} fillOpacity="0.35" />
        </g>
      )}
      {motif === 'flashlight' && (
        <g stroke={stroke} fill="none" strokeWidth="1.5">
          <rect x="72" y="64" width="66" height="22" rx="2" strokeOpacity="0.85" />
          <polygon points="138,62 152,54 152,96 138,88" strokeOpacity="0.85" />
          <polygon points="154,54 418,18 418,132 154,96" fill={stroke} fillOpacity="0.1" strokeOpacity="0.35" />
          <rect x="82" y="70" width="14" height="10" fill={stroke} fillOpacity="0.65" />
          <rect x="100" y="70" width="14" height="10" fill={stroke} fillOpacity="0.35" />
          <rect x="118" y="70" width="12" height="10" strokeOpacity="0.4" />
        </g>
      )}
      {motif === 'surface_seal' && (
        <g stroke={stroke} fill="none" strokeWidth="1.5">
          <rect x="148" y="24" width="184" height="104" strokeOpacity="0.7" />
          <line x1="240" y1="24" x2="240" y2="128" strokeOpacity="0.85" />
          <line x1="148" y1="76" x2="332" y2="76" strokeOpacity="0.35" />
          <circle cx="222" cy="76" r="4" fill={stroke} />
          <circle cx="258" cy="76" r="4" fill={stroke} />
        </g>
      )}
      {motif === 'shadow_cam' && (
        <g stroke={stroke} fill="none" strokeWidth="1.5">
          <path d="M64 36 V22 H92 M416 36 V22 H388 M64 114 V128 H92 M416 114 V128 H388" strokeOpacity="0.7" />
          <ellipse cx="240" cy="48" rx="16" ry="20" strokeOpacity="0.85" />
          <path d="M208 134 L218 76 L262 76 L272 134" strokeOpacity="0.8" />
          <circle cx="234" cy="46" r="2.2" fill={stroke} />
          <circle cx="246" cy="46" r="2.2" fill={stroke} />
        </g>
      )}
      {motif === 'truth_file' && (
        <g stroke={stroke} fill="none" strokeWidth="1.5">
          <rect x="128" y="24" width="148" height="102" strokeOpacity="0.55" />
          <rect x="164" y="34" width="188" height="100" fill="#090b0e" strokeOpacity="0.85" />
          <line x1="184" y1="58" x2="328" y2="58" strokeOpacity="0.75" />
          <line x1="184" y1="76" x2="310" y2="76" strokeOpacity="0.55" />
          <line x1="184" y1="94" x2="292" y2="94" strokeOpacity="0.55" />
          <rect x="276" y="102" width="54" height="18" strokeOpacity="0.85" />
        </g>
      )}
      {motif === 'beacon_dawn' && (
        <g stroke={stroke} fill="none" strokeWidth="1.5">
          <line x1="56" y1="120" x2="424" y2="120" strokeOpacity="0.55" />
          <path d="M168 120 A72 72 0 0 1 312 120" fill={stroke} fillOpacity="0.14" strokeOpacity="0.8" />
          <line x1="240" y1="22" x2="240" y2="38" />
          <line x1="168" y1="48" x2="180" y2="60" />
          <line x1="312" y1="48" x2="300" y2="60" />
          <path d="M214 96 A34 34 0 0 1 266 96" strokeOpacity="0.75" />
        </g>
      )}
    </svg>
  );
}

interface StorySequenceOverlayProps {
  cards: StoryCard[];
  finalLabel: string;
  onStepSound: () => void;
  onComplete: () => void;
}

function StorySequenceOverlay({
  cards,
  finalLabel,
  onStepSound,
  onComplete,
}: StorySequenceOverlayProps) {
  const [index, setIndex] = useState(0);
  const mountedAtRef = useRef<number>(performance.now());
  const card = cards[index] ?? cards[0];
  const isLast = index >= cards.length - 1;

  const handleNext = () => {
    if (isLast) {
      onComplete();
    } else {
      onStepSound();
      setIndex((prev) => Math.min(cards.length - 1, prev + 1));
    }
  };

  const handleBack = () => {
    if (index <= 0) return;
    onStepSound();
    setIndex((prev) => Math.max(0, prev - 1));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (performance.now() - mountedAtRef.current < 260) return;
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'ArrowRight') {
        e.preventDefault();
        if (index >= cards.length - 1) {
          onComplete();
        } else {
          onStepSound();
          setIndex((prev) => Math.min(cards.length - 1, prev + 1));
        }
      } else if (e.code === 'ArrowLeft' && index > 0) {
        e.preventDefault();
        onStepSound();
        setIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, cards.length, onComplete, onStepSound]);

  const accentText =
    card.accent === 'red'
      ? 'text-red-400'
      : card.accent === 'emerald'
        ? 'text-emerald-400'
        : card.accent === 'amber'
          ? 'text-amber-300'
          : 'text-zinc-300';

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#040507]/94 p-4 sm:p-8">
      <div className="my-auto w-full max-w-2xl border border-white/15 bg-[#0b0d10] p-5 sm:p-8 space-y-5">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
          <span className={`font-vhs-mono text-xs tracking-wider ${accentText}`}>
            {card.kicker}
          </span>
          <button
            type="button"
            onClick={onComplete}
            className="flex min-h-[44px] items-center gap-1.5 border border-white/15 px-3 py-1.5 font-vhs-mono text-xs text-zinc-400 transition-colors hover:border-white/35 hover:text-white cursor-pointer sm:min-h-[36px]"
          >
            <SkipForward size={14} />
            <span className="whitespace-nowrap">スキップ</span>
          </button>
        </div>

        <StoryMotifSvg motif={card.motif} accent={card.accent} />

        <div className="space-y-2.5 min-h-[112px]">
          <h2 className="font-horror-display text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl [text-wrap:balance]">
            {card.title}
          </h2>
          <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
            {card.body}
          </p>
        </div>

        {/* Clean segmented card progress indicator */}
        <div className="grid grid-cols-3 gap-2 pt-1" aria-hidden="true">
          {cards.map((c, idx) => (
            <div
              key={c.kicker}
              className={`h-1 transition-colors duration-150 ${
                idx <= index
                  ? card.accent === 'red'
                    ? 'bg-red-500'
                    : card.accent === 'emerald'
                      ? 'bg-emerald-400'
                      : 'bg-amber-400'
                  : 'bg-white/10'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleBack}
            disabled={index === 0}
            className={`flex min-h-[44px] items-center gap-1.5 border px-4 py-2 text-sm transition-colors ${
              index === 0
                ? 'border-white/5 text-zinc-600 cursor-not-allowed'
                : 'border-white/15 text-zinc-300 hover:border-white/35 hover:text-white cursor-pointer'
            }`}
          >
            <ChevronLeft size={16} />
            <span className="whitespace-nowrap">戻る</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="flex min-h-[44px] items-center gap-2 border border-red-500/70 bg-red-700/90 px-6 py-2 text-sm font-bold text-white transition-colors hover:bg-red-600 cursor-pointer"
          >
            <span className="whitespace-nowrap">
              {isLast ? finalLabel : '次へ'}
            </span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<HorrorEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenHint, setFullscreenHint] = useState<string | null>(null);

  useEffect(() => {
    const syncFs = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element };
      setIsFullscreen(Boolean(document.fullscreenElement || doc.webkitFullscreenElement));
    };
    document.addEventListener('fullscreenchange', syncFs);
    document.addEventListener('webkitfullscreenchange', syncFs);
    return () => {
      document.removeEventListener('fullscreenchange', syncFs);
      document.removeEventListener('webkitfullscreenchange', syncFs);
    };
  }, []);

  const enterFullscreenSafe = async (notifyUnsupported: boolean) => {
    const rootEl = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    try {
      if (rootEl.requestFullscreen) {
        await rootEl.requestFullscreen({ navigationUI: 'hide' } as FullscreenOptions);
        const orient = screen.orientation as ScreenOrientation & {
          lock?: (orientation: string) => Promise<void>;
        };
        await orient?.lock?.('landscape').catch(() => {});
        return;
      }
      if (rootEl.webkitRequestFullscreen) {
        await rootEl.webkitRequestFullscreen();
        return;
      }
    } catch {
      // Fallback below when blocked
    }
    if (notifyUnsupported) {
      setFullscreenHint(
        '横画面に回転するか、ブラウザの「ホーム画面に追加」から全画面表示できます',
      );
      window.setTimeout(() => setFullscreenHint(null), 4500);
    }
  };

  const toggleFullscreen = async () => {
    const doc = document as Document & {
      webkitFullscreenElement?: Element;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    const active = Boolean(document.fullscreenElement || doc.webkitFullscreenElement);
    if (active) {
      try {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
        screen.orientation?.unlock?.();
      } catch {
        // Ignore
      }
      return;
    }
    await enterFullscreenSafe(true);
  };

  const handleStartGame = () => {
    if (hud.touchMode && window.self === window.top) {
      void enterFullscreenSafe(false);
    }
    engineRef.current?.startGame();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let engine: HorrorEngine | null = null;
    try {
      engine = new HorrorEngine(container, (snapshot) => {
        setHud(snapshot);
      });
      engineRef.current = engine;
    } catch (err) {
      console.error('Failed to initialize HorrorEngine:', err);
      setHud((prev) => ({ ...prev, contextLost: true }));
    }

    return () => {
      engine?.dispose();
      engineRef.current = null;
    };
  }, []);

  return (
    <div className="fixed inset-0 w-full h-[100dvh] overflow-hidden bg-[#050607] text-[#e5e7eb]">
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

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleFullscreen}
                className="flex items-center gap-1.5 border border-white/15 bg-[#0a0b0d]/90 px-3 py-2 text-xs text-zinc-300 transition-colors hover:border-white/35 hover:text-white cursor-pointer"
                aria-label={isFullscreen ? '全画面解除' : '全画面表示'}
              >
                {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                <span>{isFullscreen ? '通常表示' : '全画面'}</span>
              </button>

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
          </div>

          {fullscreenHint && (
            <div className="mx-auto border border-amber-400/40 bg-[#0b0d10]/95 px-4 py-2 text-center text-xs text-amber-200">
              {fullscreenHint}
            </div>
          )}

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
                onClick={handleStartGame}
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

            <div className="w-full max-w-sm border border-white/15 bg-[#0a0b0d]/85 px-3.5 py-2.5">
              <div className="flex items-center justify-between text-xs text-zinc-300">
                <span className="flex items-center gap-1.5 font-vhs-mono">
                  <Sun size={14} className="text-amber-300" />
                  <span>画面の明るさ</span>
                </span>
                <div className="flex items-center gap-2 font-vhs-mono text-[11px]">
                  <span className="text-amber-200 tabular-nums">
                    {hud.brightness > 0 ? `+${hud.brightness}%` : `${hud.brightness}%`}
                  </span>
                  {hud.brightness !== 0 && (
                    <button
                      type="button"
                      onClick={() => engineRef.current?.setBrightness(0)}
                      className="border border-white/15 px-1.5 py-0.5 text-[10px] text-zinc-400 hover:border-white/40 hover:text-white cursor-pointer"
                    >
                      標準
                    </button>
                  )}
                </div>
              </div>
              <input
                type="range"
                min={-30}
                max={45}
                step={5}
                value={hud.brightness}
                onChange={(e) => engineRef.current?.setBrightness(Number(e.target.value))}
                aria-label="画面の明るさ調整"
                className="mt-2 h-1.5 w-full cursor-pointer accent-amber-400"
              />
            </div>
          </div>

          {/* Single Flat Control-Hint Line */}
          <div className="border-t border-white/10 pt-4 font-vhs-mono text-xs text-zinc-400">
            {hud.touchMode
              ? '左スティック 移動 · 画面ドラッグ 視点 · 右ボタン ライト / 走る / 調べる（横画面・全画面対応）'
              : 'WASD 移動 · Shift 走る · F 懐中電灯 · E 調べる · マウス 視点 · Esc ポーズ'}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* INTRO STORY CARDS                                                   */}
      {/* =================================================================== */}
      {hud.phase === 'intro_story' && (
        <StorySequenceOverlay
          key="intro_story"
          cards={INTRO_STORY_CARDS}
          finalLabel="探索を開始する"
          onStepSound={() => engineRef.current?.playStoryStepSound()}
          onComplete={() => engineRef.current?.finishIntroStory()}
        />
      )}

      {/* =================================================================== */}
      {/* ACTIVE VHS CAMCORDER HUD (>= 85% Unobstructed Viewport)             */}
      {/* =================================================================== */}
      {hud.phase === 'playing' && (
        <>
          {hud.batteryCriticalWarning && (
            <div
              className="pointer-events-none absolute inset-0 z-10 border-[6px] border-red-600/75"
              style={{
                boxShadow: 'inset 0 0 90px rgba(153, 27, 27, 0.7)',
              }}
            />
          )}

          {hud.touchMode && !hud.deathReason && (
            <MobileControls engineRef={engineRef} hud={hud} />
          )}

          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-3 pt-[max(0.75rem,env(safe-area-inset-top))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] sm:p-6">
            {/* Top Bar Perimeter OSD */}
            <div className="flex items-start justify-between gap-2 sm:gap-4">
              {/* Top-Left: REC + Timecode + Sector/Objective */}
              <div className="min-w-0 max-w-[52vw] space-y-1 sm:max-w-none sm:space-y-1.5">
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
                  <div
                    className={`relative flex items-center gap-1.5 border px-2 py-1 font-vhs-mono text-[11px] text-zinc-200 sm:gap-2 sm:px-2.5 sm:py-1.5 sm:text-xs ${
                      hud.battery < 10
                        ? 'border-red-500 bg-[#1a0505]/95'
                        : 'border-white/15 bg-[#090a0c]/85'
                    }`}
                    role={hud.battery < 10 ? 'status' : undefined}
                    aria-label={
                      hud.battery < 10
                        ? `懐中電灯バッテリー残量危険 ${hud.battery}%`
                        : undefined
                    }
                  >
                    {hud.battery < 10 && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-[3px] border-2 border-red-500 battery-alert-blink"
                      />
                    )}
                    {hud.battery < 10 && (
                      <AlertTriangle
                        size={13}
                        className="shrink-0 text-red-400 battery-alert-blink"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={
                        hud.battery <= 0
                          ? 'text-red-400 font-bold'
                          : hud.flashlightOn
                            ? 'text-amber-300'
                            : 'text-zinc-500'
                      }
                    >
                      <span className="hidden sm:inline">LIGHT </span>
                      {hud.battery <= 0 ? 'OUT' : hud.flashlightOn ? 'ON' : 'OFF'}
                    </span>
                    <span className="text-zinc-600">|</span>
                    <span
                      className={`tabular-nums ${
                        hud.battery <= 20
                          ? 'text-red-400 font-bold'
                          : hud.battery <= 45
                            ? 'text-amber-300'
                            : 'text-emerald-300'
                      }`}
                    >
                      {hud.battery}%
                    </span>
                    {hud.battery < 10 && (
                      <span className="text-[10px] font-bold tracking-wider text-red-400">
                        危険
                      </span>
                    )}
                  </div>

                  <div className="border border-white/15 bg-[#090a0c]/85 px-2 py-1 font-vhs-mono text-[11px] text-zinc-300 sm:px-2.5 sm:py-1.5 sm:text-xs">
                    {hud.collectedLogs.length}/12
                  </div>

                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="flex min-h-[38px] min-w-[38px] items-center justify-center border border-white/15 bg-[#090a0c]/85 p-1.5 text-zinc-300 hover:border-white/40 hover:text-white cursor-pointer sm:min-h-0 sm:min-w-0"
                    aria-label={isFullscreen ? '全画面解除' : '全画面表示'}
                  >
                    {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                  </button>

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

                {fullscreenHint && (
                  <div className="max-w-[260px] border border-amber-400/40 bg-[#090a0c]/95 px-2.5 py-1 text-right text-[11px] text-amber-200">
                    {fullscreenHint}
                  </div>
                )}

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

            {/* Center Crosshair, Battery-0% Alert & Interact Prompt (hidden during death jumpscare) */}
            {!hud.deathReason ? (
              <div className="flex flex-col items-center justify-center gap-3">
                {hud.batteryCriticalWarning && (
                  <div className="flex items-center gap-2 border border-red-500/80 bg-[#1a0505]/95 px-4 py-2 font-vhs-mono text-xs font-bold text-red-200 tabular-nums sm:text-sm">
                    <AlertTriangle size={16} className="shrink-0 text-red-400" />
                    <span>
                      電池切れ警告：背後から接近中（あと {hud.batteryOutSecondsLeft.toFixed(1)} 秒）
                    </span>
                  </div>
                )}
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
                hud.touchMode
                  ? 'pb-32 sm:pb-36 [@media(max-height:500px)]:pb-3'
                  : ''
              }`}
            >
              {hud.subtitle && (
                <div className="max-w-2xl border border-white/15 bg-[#07080a]/92 px-4 py-2.5 text-center text-xs leading-relaxed text-zinc-100 sm:px-5 sm:py-3 sm:text-sm [@media(max-height:500px)]:max-w-md [@media(max-height:500px)]:py-1.5">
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
        <div className="absolute inset-0 z-30 flex items-center justify-center overflow-y-auto bg-black/72 p-4 sm:p-6">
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

            <div className="border border-white/10 bg-black/45 px-3.5 py-2.5">
              <div className="flex items-center justify-between text-xs text-zinc-300">
                <span className="flex items-center gap-1.5 font-vhs-mono">
                  <Sun size={14} className="text-amber-300" />
                  <span>画面の明るさ</span>
                </span>
                <div className="flex items-center gap-2 font-vhs-mono text-[11px]">
                  <span className="text-amber-200 tabular-nums">
                    {hud.brightness > 0 ? `+${hud.brightness}%` : `${hud.brightness}%`}
                  </span>
                  {hud.brightness !== 0 && (
                    <button
                      type="button"
                      onClick={() => engineRef.current?.setBrightness(0)}
                      className="border border-white/15 px-1.5 py-0.5 text-[10px] text-zinc-400 hover:border-white/40 hover:text-white cursor-pointer"
                    >
                      標準
                    </button>
                  )}
                </div>
              </div>
              <input
                type="range"
                min={-30}
                max={45}
                step={5}
                value={hud.brightness}
                onChange={(e) => engineRef.current?.setBrightness(Number(e.target.value))}
                aria-label="画面の明るさ調整"
                className="mt-2 h-1.5 w-full cursor-pointer accent-amber-400"
              />
            </div>

            <div className="space-y-2">
              <h3 className="font-vhs-mono text-xs text-zinc-400">
                回収済み記録（{hud.collectedLogs.length}/12）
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
      {/* ENDING EPILOGUE STORY CARDS                                         */}
      {/* =================================================================== */}
      {hud.phase === 'ending_story' && (
        <StorySequenceOverlay
          key={`ending_story_${getEndingTier(hud.collectedLogs.length)}`}
          cards={ENDING_ARCHIVES[getEndingTier(hud.collectedLogs.length)].cards}
          finalLabel="記録を確認する"
          onStepSound={() => engineRef.current?.playStoryStepSound()}
          onComplete={() => engineRef.current?.finishEndingStory()}
        />
      )}

      {/* =================================================================== */}
      {/* ENDING / 3-TIER TRUTH ARCHIVE SCREEN                                */}
      {/* =================================================================== */}
      {hud.phase === 'ending' && (() => {
        const tier = getEndingTier(hud.collectedLogs.length);
        const archive = ENDING_ARCHIVES[tier];
        const collectedIds = new Set(hud.collectedLogs.map((l) => l.id));
        const allLogs = Object.values(TRUTH_LOGS);
        const count = hud.collectedLogs.length;

        return (
          <div className="absolute inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#050607]/95 p-4 sm:p-6">
            <div
              className={`my-auto w-full max-w-2xl border ${archive.borderClass} bg-[#0b0d10] p-6 sm:p-9 space-y-5 sm:space-y-6`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4 font-vhs-mono text-xs">
                <span className={archive.accentClass}>
                  {archive.code} · {archive.label}
                </span>
                <span className="text-zinc-400 tabular-nums">
                  TIME {formatTimecode(hud.timecodeSeconds)}
                </span>
              </div>

              <div className="space-y-2.5">
                <h2 className="font-horror-display text-2xl font-extrabold text-white sm:text-3xl [text-wrap:balance]">
                  {archive.title}
                </h2>
                <p className="text-sm leading-relaxed text-zinc-300">
                  {archive.summary}
                </p>
                {count < TOTAL_LOGS_COUNT && (
                  <p className="font-vhs-mono text-xs text-amber-300/90">
                    {count < 7
                      ? `次の分岐「真相解明（7件以上）」まであと ${7 - count} 件 · 全 ${TOTAL_LOGS_COUNT} 件で「完全生還」`
                      : `真エンディング「完全生還（全 ${TOTAL_LOGS_COUNT} 件回収）」まであと ${TOTAL_LOGS_COUNT - count} 件`}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3 border-y border-white/10 py-4 font-vhs-mono text-xs">
                <div>
                  <div className="text-zinc-500">録画時間</div>
                  <div className="mt-1 text-base font-semibold text-white tabular-nums">
                    {formatTimecode(hud.timecodeSeconds)}
                  </div>
                </div>
                <div>
                  <div className="text-zinc-500">回収記録</div>
                  <div className="mt-1 text-base font-semibold text-amber-300 tabular-nums">
                    {count} / {TOTAL_LOGS_COUNT}
                  </div>
                </div>
                <div>
                  <div className="text-zinc-500">怪異遭遇回数</div>
                  <div className="mt-1 text-base font-semibold text-red-400 tabular-nums">
                    {hud.scareCount} 回
                  </div>
                </div>
              </div>

              <div className="max-h-48 space-y-2 overflow-y-auto touch-pan-y pr-1">
                {allLogs.map((log) => {
                  const found = collectedIds.has(log.id);
                  return (
                    <div
                      key={log.id}
                      className={`border p-3 space-y-1 ${
                        found
                          ? 'border-white/15 bg-black/45'
                          : 'border-white/5 bg-black/25'
                      }`}
                    >
                      {found ? (
                        <>
                          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-amber-200">
                            <span>{log.title}</span>
                            <span className="font-vhs-mono text-[11px] text-zinc-500 shrink-0">
                              SECTOR 0{log.sector}
                            </span>
                          </div>
                          <p className="text-xs leading-relaxed text-zinc-300">
                            {log.body}
                          </p>
                        </>
                      ) : (
                        <div className="flex items-center justify-between gap-2 font-vhs-mono text-xs text-zinc-500">
                          <span>未回収の記録テープ</span>
                          <span>SECTOR 0{log.sector}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => engineRef.current?.startGame()}
                  className="flex min-h-[44px] items-center gap-2 bg-red-700 px-6 py-3 text-sm font-bold text-white hover:bg-red-600 cursor-pointer"
                >
                  <RotateCcw size={15} />
                  <span>もう一度潜入する</span>
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.returnToTitle()}
                  className="min-h-[44px] border border-white/15 px-5 py-3 text-sm text-zinc-300 hover:bg-white/10 cursor-pointer"
                >
                  タイトル画面へ
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

(window as unknown as { __GAME_BOOTED__?: boolean }).__GAME_BOOTED__ = true;

const mountGame = () => {
  const rootEl = document.getElementById('root');
  if (rootEl) {
    createRoot(rootEl).render(<App />);
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountGame, { once: true });
} else {
  mountGame();
}
