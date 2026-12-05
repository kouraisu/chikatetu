import * as THREE from 'three';

export type GamePhase =
  | 'title'
  | 'playing'
  | 'paused'
  | 'jumpscare_dead'
  | 'ending';

export type SectorId = 1 | 2 | 3 | 4;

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
  finalTapeCollected: boolean;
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
