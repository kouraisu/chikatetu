import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { HorrorAudioEngine } from './audio';
import {
  animateEntity,
  createSubwayEntity,
  EntityAnimMode,
  EntityRig,
} from './entities';
import { createProceduralTextures, ProceduralTextureSet } from './textures';
import {
  GamePhase,
  HudSnapshot,
  SectorId,
  TruthLog,
} from './types';
import { VHSShader } from './vhsShader';
import { buildSubwayWorld, TRUTH_LOGS, WorldHandles } from './world';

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

export class HorrorEngine {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: HudSnapshot) => void;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private composer: EffectComposer | null = null;
  private vhsPass: ShaderPass | null = null;
  private envMap: THREE.Texture;
  private textures: ProceduralTextureSet;
  private world: WorldHandles;
  private entity: EntityRig;
  private audio = new HorrorAudioEngine();

  private flashlight: THREE.SpotLight;
  private flashlightTarget: THREE.Object3D;
  private cameraFillLight: THREE.PointLight;
  private hemiLight: THREE.HemisphereLight;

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
  private entityStunTimer = 0;
  private steamCloudTimer = 0;
  private elevatorWaitTimer = 0;
  private elevatorCutsceneTimer = 0;
  private elevatorScareFired = false;

  // Visual FX state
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
  private boundTouchStart: () => void;

  constructor(
    container: HTMLElement,
    onHudUpdate: (snapshot: HudSnapshot) => void,
  ) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x030405);
    this.scene.fog = new THREE.FogExp2(0x030405, 0.068);

    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envMap = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envMap;
    this.scene.environmentIntensity = 0.14;
    pmremGenerator.dispose();

    // Oppressive underground darkness (flashlight genuinely required)
    this.hemiLight = new THREE.HemisphereLight(0x202926, 0x050607, 0.18);
    this.scene.add(this.hemiLight);

    this.camera = new THREE.PerspectiveCamera(72, width / height, 0.1, 85);
    this.camera.position.copy(this.playerPos);

    // Minimal close-range bounce so pitch black stays dark beyond arm's reach
    this.cameraFillLight = new THREE.PointLight(0xdbeafe, 0.28, 4.5, 1.5);
    this.scene.add(this.cameraFillLight);

    // Player Flashlight (primary high-contrast beam in deep darkness)
    this.flashlight = new THREE.SpotLight(
      0xfff8eb,
      24.5,
      36,
      Math.PI / 4.3,
      0.7,
      1.08,
    );
    this.flashlight.castShadow = !this.isSoftwareGl;
    this.flashlight.shadow.mapSize.width = 1024;
    this.flashlight.shadow.mapSize.height = 1024;
    this.flashlight.shadow.bias = -0.0005;
    this.flashlight.shadow.normalBias = 0.02;
    this.flashlightTarget = new THREE.Object3D();
    this.scene.add(this.flashlight);
    this.scene.add(this.flashlightTarget);
    this.flashlight.target = this.flashlightTarget;

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);
    this.flashlight.map = this.textures.flashlightCookie;

    this.world = buildSubwayWorld(this.scene, this.textures, {
      onPickupFuse: () => this.handlePickupFuse(),
      onPullBreaker: () => this.handlePullBreaker(),
      onPickupKey: () => this.handlePickupKey(),
      onToggleOfficeDoor: () => this.handleToggleOfficeDoor(),
      onOpenDoor2: () => this.handleOpenDoor2(),
      onOpenDoor3: () => this.handleOpenDoor3(),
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

    const dustCount = 360;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 20;
      dustPositions[i * 3 + 1] = 0.25 + Math.random() * 3.1;
      dustPositions[i * 3 + 2] = 9 - Math.random() * 175;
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
      this.composer.addPass(this.vhsPass);

      this.renderer.compile(this.scene, this.camera);
    }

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
      this.pushHud(true);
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
    this.phase = 'playing';
    this.showSubtitle(
      '「妹・美咲が消えた旧地下鉄の廃駅。左手のロッカー室でヒューズを探し、配電室の電源を入れろ。」',
      5.5,
    );
    this.requestLockSafe();
    this.pushHud(true);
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
    const sector = this.getCurrentSector();
    if (sector === 1) {
      this.playerPos.set(0, PLAYER_EYE_HEIGHT, 7.8);
      this.yaw = 0;
    } else if (sector === 2) {
      this.playerPos.set(0, PLAYER_EYE_HEIGHT, -34.5);
      this.yaw = 0;
      if (this.safeRoomPhase !== 'done') {
        this.safeRoomPhase = 'idle';
        this.safeRoomTimer = 0;
        this.safeRoomDoorImpactFired = false;
        this.hasMasterKey = false;
        this.world.officeDoor.closed = false;
        this.world.officeDoor.doorPanel.position.x = -4.22;
        this.world.officeDoor.collider.active = false;
        this.world.officeDoor.ledMat.color.setHex(0x52525b);
        this.world.officeDoor.ledMat.emissive.setHex(0x27272a);
        this.world.officeLamp.shattered = false;
        this.world.officeLamp.light.color.setHex(0xffb454);
        this.world.officeLamp.light.intensity = 3.4;
        this.world.officeLamp.bulbMat.color.setHex(0xfef08a);
        this.world.officeLamp.bulbMat.emissive.setHex(0xf59e0b);
        this.world.officeLamp.bulbMat.emissiveIntensity = 2.5;
        this.world.officeLamp.crtMat.emissive.setHex(0x4ade80);
        this.world.officeLamp.crtMat.emissiveIntensity = 0.55;
        this.world.interactables.forEach((item) => {
          if (item.id === 'master_key') {
            item.enabled = true;
            item.mesh.visible = true;
          } else if (item.id === 'office_door_btn') {
            item.enabled = false;
          }
        });
      }
    } else if (sector === 3) {
      this.playerPos.set(0, PLAYER_EYE_HEIGHT, -78.5);
      this.yaw = 0;
    } else {
      this.playerPos.set(0, PLAYER_EYE_HEIGHT, this.finalTapeCollected ? -133.5 : -120.5);
      this.yaw = 0;
    }
    this.pitch = 0;
    this.stamina = 100;
    this.battery = Math.max(this.battery, 55);
    this.flashlightOn = true;
    this.entityVisible = false;
    this.entity.group.visible = false;
    this.entityStunTimer = 0;
    this.steamCloudTimer = 0;
    this.elevatorWaitTimer = 0;
    this.elevatorCutsceneTimer = 0;
    this.elevatorScareFired = false;
    this.deathReason = '';
    this.entityChaseActive = this.finalTapeCollected;
    this.cameraFillLight.color.setHex(0xdbeafe);
    this.cameraFillLight.intensity = 0.28;
    this.cameraFillLight.distance = 4.5;

    if (this.finalTapeCollected) {
      // Reset escape gimmicks cleanly so player can replay the Sector 4 escape run fairly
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

      this.world.interactables.forEach((item) => {
        if (item.id === 'steam_valve' || item.id === 'escape_switch' || item.id === 'elevator_btn') {
          item.enabled = true;
        }
      });

      this.entity.group.position.set(3.8, 0, -120.5);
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

  public unlockAudio(): void {
    this.audio.unlock();
  }

  public setVirtualMove(x: number, y: number): void {
    this.virtualMoveX = THREE.MathUtils.clamp(x, -1, 1);
    this.virtualMoveY = THREE.MathUtils.clamp(y, -1, 1);
  }

  public applyTouchLook(dx: number, dy: number): void {
    if (this.phase !== 'playing') return;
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
    this.flashlightOn = !this.flashlightOn;
    this.audio.playFlashlightClick();
    this.pushHud(true);
  }

  public triggerInteract(): void {
    if (this.phase !== 'playing') return;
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
    this.flashlightOn = true;
    this.virtualMoveX = 0;
    this.virtualMoveY = 0;
    this.mobileSprint = false;
    this.timecodeSeconds = 0;
    this.hasMainFuse = false;
    this.hasMasterKey = false;
    this.breakerPulled = false;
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
    this.entityTimer = 0;
    this.pendingBreakerScare = false;
    this.safeRoomPhase = 'idle';
    this.safeRoomTimer = 0;
    this.safeRoomDoorImpactFired = false;
    this.tunnelAmbushActive = false;
    this.entityStunTimer = 0;
    this.steamCloudTimer = 0;
    this.elevatorWaitTimer = 0;
    this.elevatorCutsceneTimer = 0;
    this.elevatorScareFired = false;
    this.vhsGlitch = 0;
    this.cameraShake = 0;
    this.flashStrength = 0;
    this.cameraFillLight.color.setHex(0xdbeafe);
    this.cameraFillLight.intensity = 0.28;
    this.cameraFillLight.distance = 4.5;

    // Reset world objects
    this.world.breaker.pulled = false;
    this.world.breaker.leverPivot.rotation.x = -0.6;
    this.world.breaker.ledMat.color.setHex(0xef4444);
    this.world.breaker.ledMat.emissive.setHex(0xef4444);

    this.world.shutter1.open = false;
    this.world.shutter1.doorPanel.position.y = 1.525;
    this.world.shutter1.collider.active = true;

    this.world.door2.open = false;
    this.world.door2.doorPanel.position.y = 1.525;
    this.world.door2.collider.active = true;

    this.world.door3.open = false;
    this.world.door3.doorPanel.position.y = 1.525;
    this.world.door3.collider.active = true;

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
      }
    });
  }

  // =========================================================================
  // Event Handlers
  // =========================================================================
  private onResize(): void {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    if (this.composer && this.vhsPass) {
      this.composer.setSize(w, h);
      this.vhsPass.uniforms.uResolution.value.set(w, h);
    }
  }

  private onKeyDown(e: KeyboardEvent): void {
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
          this.flashlightOn = !this.flashlightOn;
          this.audio.playFlashlightClick();
          this.pushHud(true);
        } else if (e.code === 'KeyE') {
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
    } else if (this.phase === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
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
    } else if (e.button === 0) {
      this.tryInteract();
    }
  }

  private onMouseMove(e: MouseEvent): void {
    if (this.phase !== 'playing') return;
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

    this.entity.group.position.set(3.8, 0, -47.8);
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
    this.showSubtitle('最深部「旧指令室」へ到達。中央の機密テープを回収しろ。', 4.5);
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
    this.battery = Math.min(100, this.battery + 55);
    const item = this.world.interactables.find((i) => i.id === id);
    if (item) item.enabled = false;
    this.showSubtitle('予備バッテリーを装填した（電池残量回復）。', 3.0);
  }

  private handlePickupFinalTape(): void {
    this.finalTapeCollected = true;
    this.handlePickupLog('final_tape');
    const item = this.world.interactables.find((i) => i.id === 'final_tape');
    if (item) item.enabled = false;

    // Climax Escape Sequence + Isolation Lockdown Gimmicks!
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

    // Spawn Active Hunting Entity (Saeki) behind player!
    this.entity.group.position.set(
      this.playerPos.x > 0 ? -4.2 : 4.2,
      0,
      -121,
    );
    this.entityVisible = true;
    this.entity.group.visible = true;
    this.entityMode = 'rush';
    this.entityChaseActive = true;
    this.scareCount += 1;
    this.sirenTimer = 0.2;

    this.showSubtitle(
      '封鎖警報発令！背後に迫る佐伯を蒸気バルブで足止めし、迂回レバーを引いて非常リフトを呼べ！',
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
      this.elevatorCutsceneTimer = 0;
      this.elevatorScareFired = false;
      const elev = this.world.interactables.find((i) => i.id === 'elevator_btn');
      if (elev) elev.enabled = false;
      this.audio.playGateGrind();
    }
  }

  // =========================================================================
  // Scare Director & Collision Helpers
  // =========================================================================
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
    if (!this.triggeredScares.has('story_bunker') && this.playerPos.z < -119.5) {
      this.triggeredScares.add('story_bunker');
      this.showSubtitle(
        '旧指令室へ到達。手順書と中央の機密テープを回収し、美咲が最後に見た真相を暴け。',
        4.8,
      );
    }

    // Scare 1: Distant figure under flickering lamp on Sector 1 platform
    if (!this.triggeredScares.has('s1_shadow') && this.playerPos.z < 0) {
      this.triggeredScares.add('s1_shadow');
      this.entity.group.position.set(-0.2, 0, -23.5);
      this.entity.group.rotation.y = 0;
      this.entityVisible = true;
      this.entity.group.visible = true;
      this.entityMode = 'idle';
      this.entityTimer = 99;
    }

    if (
      this.triggeredScares.has('s1_shadow') &&
      !this.triggeredScares.has('s1_shadow_vanish') &&
      this.entityVisible &&
      !this.entityChaseActive
    ) {
      const dist = this.playerPos.distanceTo(this.entity.group.position);
      _vec3A.subVectors(this.entity.group.position, this.playerPos).normalize();
      if (dist < 13.5 || (dist < 22 && _forward.dot(_vec3A) > 0.88)) {
        this.triggeredScares.add('s1_shadow_vanish');
        this.vhsGlitch = 0.72;
        this.audio.playGlitchBurst(0.28, 0.38);
        this.scareCount += 1;
        this.entityTimer = 0.14;
      }
    }

    // Scare 2: Look-Behind lunge after pulling breaker inside West Wing
    if (this.pendingBreakerScare && !this.triggeredScares.has('s2_breaker_turn')) {
      _vec3A.set(-6.0, PLAYER_EYE_HEIGHT, -19.0).sub(this.playerPos).normalize();
      if (
        _forward.dot(_vec3A) > 0.62 ||
        this.playerPos.x > -7.2 ||
        this.playerPos.z > -16.8
      ) {
        this.pendingBreakerScare = false;
        this.triggeredScares.add('s2_breaker_turn');
        if (this.playerPos.z > -17.2) {
          this.entity.group.position.set(-9.4, 0, -14.8);
        } else {
          this.entity.group.position.set(-5.8, 0, -19.0);
        }
        this.entity.group.lookAt(this.playerPos.x, 0, this.playerPos.z);
        this.entityVisible = true;
        this.entity.group.visible = true;
        this.entityMode = 'rush';
        this.entityTimer = 0.58;
        this.vhsGlitch = 1.0;
        this.cameraShake = 0.45;
        this.flashColor = 'white';
        this.flashStrength = 0.7;
        this.audio.playJumpScare('medium');
        this.scareCount += 1;
      }
    }

    // Branch Scare A: East Service Catwalk train window peek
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
      this.entityTimer = 1.05;
      this.vhsGlitch = 0.78;
      this.audio.playGlitchBurst(0.32, 0.36);
      this.scareCount += 1;
      this.showSubtitle('廃車両の窓ガラス越しに誰かが貼り付いている……！', 3.2);
    }

    // Scare 3: Station Office High-Speed Ambush -> Door Slam -> Stalk Glass -> Walk Away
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

      _vec3A.set(tx - ex, 0, tz - ez);
      const stepDist = _vec3A.length();
      const playerDist = Math.hypot(this.playerPos.x - ex, this.playerPos.z - ez);

      if (stepDist > 0.01) {
        _vec3A.normalize();
        const rushSpeed = 5.6;
        this.entity.group.position.x += _vec3A.x * rushSpeed * dt;
        this.entity.group.position.z += _vec3A.z * rushSpeed * dt;
        this.entity.group.lookAt(tx, 0, tz);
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
          this.safeRoomTimer = 2.0;
          this.showSubtitle('監視ガラスの外側へ回り込んでいる……息を潜めろ！', 2.8);
        }
      }
    } else if (this.safeRoomPhase === 'stalking_glass') {
      const ex = this.entity.group.position.x;
      const ez = this.entity.group.position.z;
      const gx = 0.45;
      const gz = ez > -57.45 && ex < 0.1 ? -57.25 : -63.5;

      _vec3A.set(gx - ex, 0, gz - ez);
      const distG = _vec3A.length();
      if (distG > 0.18) {
        _vec3A.normalize();
        const stalkSpeed = 4.4;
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

    // Branch Scare B: West Maintenance Pipe Gallery shadow
    if (
      !this.triggeredScares.has('s3_gallery_peek') &&
      this.playerPos.x < -3.0 &&
      this.playerPos.z < -97.0 &&
      this.playerPos.z > -109.0
    ) {
      this.triggeredScares.add('s3_gallery_peek');
      this.entity.group.position.set(-4.9, 0, -108.5);
      this.entity.group.lookAt(this.playerPos.x, 0, this.playerPos.z);
      this.entityVisible = true;
      this.entity.group.visible = true;
      this.entityMode = 'idle';
      this.entityTimer = 0.85;
      this.vhsGlitch = 0.85;
      this.cameraShake = 0.3;
      this.audio.playJumpScare('medium');
      this.scareCount += 1;
      this.showSubtitle('保守配管の奥にも佐伯の影が待ち構えている！', 3.0);
    }

    // Scare 4: Flooded Tunnel Rear Ambush (main flooded corridor only)
    if (
      !this.triggeredScares.has('s4_tunnel_ambush') &&
      this.playerPos.x > -2.5 &&
      this.playerPos.z < -91.5
    ) {
      this.triggeredScares.add('s4_tunnel_ambush');
      this.tunnelAmbushActive = true;
      this.tunnelAmbushZ = this.playerPos.z + 9.5;
      this.entity.group.position.set(this.playerPos.x * 0.5, 0, this.tunnelAmbushZ);
      this.entityVisible = true;
      this.entity.group.visible = true;
      this.entityMode = 'rush';
      this.entityTimer = 6.0;
    }

    if (this.tunnelAmbushActive) {
      this.tunnelAmbushZ -= dt * 5.8;
      this.entity.group.position.set(
        THREE.MathUtils.lerp(this.entity.group.position.x, this.playerPos.x, dt * 4),
        0,
        this.tunnelAmbushZ,
      );
      this.entity.group.lookAt(this.playerPos.x, 0, this.playerPos.z);

      this.entityFootstepAccum += dt * 5.8;
      if (this.entityFootstepAccum > 0.72) {
        this.entityFootstepAccum = 0;
        this.audio.playFootstep(true, true, true);
      }

      const dist = this.playerPos.distanceTo(this.entity.group.position);
      _vec3A.subVectors(this.entity.group.position, this.playerPos).normalize();
      if ((_forward.dot(_vec3A) > 0.62 && dist < 6.5) || dist < 1.95) {
        this.tunnelAmbushActive = false;
        this.vhsGlitch = 1.1;
        this.cameraShake = 0.6;
        this.flashColor = 'white';
        this.flashStrength = 0.8;
        this.audio.playJumpScare('extreme');
        this.scareCount += 1;
        this.entityTimer = 0.35;
      }
    }

    // Active Chase in Sector 4 (wall-sliding + duct routing + steam valve stun!)
    if (this.entityChaseActive) {
      if (this.entityStunTimer > 0) {
        this.entityStunTimer -= dt;
        this.entityMode = 'window_bang';
        if (this.entityStunTimer <= 0) {
          this.entityMode = 'rush';
        }
      } else {
        let targetX = this.playerPos.x;
        let targetZ = this.playerPos.z;
        const ex = this.entity.group.position.x;
        const ez = this.entity.group.position.z;

        // Steer through shutter4 doorway if player entered the escape corridor
        if (ez > -141.7 && this.playerPos.z < -142.0) {
          targetX = 0;
          targetZ = -142.8;
        } else if (
          this.world.escapeGate.collider.active &&
          this.playerPos.z < -153.5 &&
          ez > -154.0
        ) {
          // If isolation gate is closed, pursue player through the West Bypass Duct!
          if (ex > -2.2) {
            targetX = -3.1;
            targetZ = -146.4;
          } else {
            targetX = -3.1;
            targetZ = -156.4;
          }
        }

        _vec3A.set(targetX - ex, 0, targetZ - ez);
        const stepDist = _vec3A.length();
        const playerDist = Math.hypot(this.playerPos.x - ex, this.playerPos.z - ez);

        if (stepDist > 0.01) {
          _vec3A.normalize();
          const chaseSpeed = 3.95;
          this.moveEntityWithCollision(
            _vec3A.x * chaseSpeed * dt,
            _vec3A.z * chaseSpeed * dt,
          );
          this.entity.group.lookAt(targetX, 0, targetZ);

          this.entityFootstepAccum += dt * chaseSpeed;
          if (this.entityFootstepAccum > 0.85) {
            this.entityFootstepAccum = 0;
            this.audio.playFootstep(false, true, true);
          }
        }

        // Caught by entity -> Fatal Jump Scare!
        if (playerDist < 1.2) {
          this.triggerFatalJumpscare('最深部からの逃走中に異形（佐伯）に捕獲された');
        }
      }
    } else if (this.entityVisible && this.entityTimer > 0) {
      this.entityTimer -= dt;
      if (this.entityTimer <= 0) {
        this.entityVisible = false;
        this.entity.group.visible = false;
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
        this.world.elevator.leftDoor.position.x - dt * 2.8,
      );
      this.world.elevator.rightDoor.position.x = Math.min(
        1.55,
        this.world.elevator.rightDoor.position.x + dt * 2.8,
      );
    }

    // Elevator Cutscene & Final Slit Scare
    if (this.world.elevator.closing) {
      this.elevatorCutsceneTimer += dt;
      const t = Math.min(1, this.elevatorCutsceneTimer / 1.15);
      // Slide doors from ±1.55 inward to ±0.56
      this.world.elevator.leftDoor.position.x = THREE.MathUtils.lerp(-1.55, -0.56, t);
      this.world.elevator.rightDoor.position.x = THREE.MathUtils.lerp(1.55, 0.56, t);

      if (t > 0.42 && !this.elevatorScareFired) {
        this.elevatorScareFired = true;
        // Entity slams right outside closing doors!
        this.entity.group.position.set(0, 0, -164.1);
        this.entity.group.rotation.y = Math.PI;
        this.entityVisible = true;
        this.entity.group.visible = true;
        this.entityMode = 'jumpscare';
        this.entityTimer = 0.7;
        this.vhsGlitch = 1.25;
        this.cameraShake = 0.75;
        this.flashColor = 'red';
        this.flashStrength = 0.9;
        this.audio.playJumpScare('extreme');
        this.scareCount += 1;
      }

      if (this.elevatorCutsceneTimer >= 1.55) {
        this.world.elevator.closing = false;
        this.phase = 'ending';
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
    // Resolve X axis then Z axis for crisp wall sliding
    let nextX = this.playerPos.x + dx;
    for (const box of this.world.colliders) {
      if (!box.active) continue;
      if (
        this.playerPos.z + PLAYER_RADIUS > box.minZ &&
        this.playerPos.z - PLAYER_RADIUS < box.maxZ &&
        nextX + PLAYER_RADIUS > box.minX &&
        nextX - PLAYER_RADIUS < box.maxX
      ) {
        if (dx > 0) nextX = box.minX - PLAYER_RADIUS - 0.001;
        else if (dx < 0) nextX = box.maxX + PLAYER_RADIUS + 0.001;
      }
    }
    this.playerPos.x = nextX;

    let nextZ = this.playerPos.z + dz;
    for (const box of this.world.colliders) {
      if (!box.active) continue;
      if (
        this.playerPos.x + PLAYER_RADIUS > box.minX &&
        this.playerPos.x - PLAYER_RADIUS < box.maxX &&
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
    let nextX = this.entity.group.position.x + dx;
    const ez = this.entity.group.position.z;
    for (const box of this.world.colliders) {
      if (!box.active) continue;
      if (
        ez + r > box.minZ &&
        ez - r < box.maxZ &&
        nextX + r > box.minX &&
        nextX - r < box.maxX
      ) {
        if (dx > 0) nextX = box.minX - r - 0.001;
        else if (dx < 0) nextX = box.maxX + r + 0.001;
      }
    }
    this.entity.group.position.x = nextX;

    let nextZ = ez + dz;
    for (const box of this.world.colliders) {
      if (!box.active) continue;
      if (
        nextX + r > box.minX &&
        nextX - r < box.maxX &&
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
    return 4;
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
      return this.hasMasterKey
        ? '駅務室を出て奥の封鎖ゲートを解錠する'
        : '車両または保守通路を抜けて旧駅務室で鍵を探す';
    }
    if (s === 3) {
      return '浸水トンネルを抜け最深部「旧指令室」へ進む';
    }
    if (!this.finalTapeCollected) {
      return '指令室中央の機密記録テープを回収する';
    }
    if (!this.world.escapeSwitch.pulled && this.playerPos.z > -153.5) {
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
        return 'SECTOR 04 // 最深部・旧指令室';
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
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.disposed) return;

    const rawDt = this.clock.getDelta();
    const dt = Math.min(rawDt, 0.05);
    this.elapsed += dt;

    this.updateScene(dt);

    if (!this.contextLost) {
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

    // Sway subway car tsurikawa straps subtly
    for (let i = 0; i < this.world.subwayCar.straps.length; i++) {
      this.world.subwayCar.straps[i].rotation.z =
        Math.sin(this.elapsed * 1.6 + i * 0.7) * 0.06;
    }

    // Gently drift floating dust motes in the underground air
    this.dustPoints.position.y = Math.sin(this.elapsed * 0.45) * 0.14;
    this.dustPoints.position.x = Math.cos(this.elapsed * 0.3) * 0.1;

    // Flickering overhead lights & emergency siren pulse
    for (const fl of this.world.flickerLights) {
      if (this.finalTapeCollected) {
        fl.light.color.setHex(0xef4444);
        fl.bulbMat.color.setHex(0xef4444);
        fl.bulbMat.emissive.setHex(0xef4444);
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
    const carFlicker = Math.sin(this.elapsed * 19) > 0.88 ? 0.32 : 1.0;
    this.world.subwayCar.interiorLight.intensity = 2.0 * carFlicker;
    this.world.subwayCar.tubeMat.emissiveIntensity = carFlicker > 0.5 ? 1.3 : 0.18;

    if (this.finalTapeCollected && this.phase === 'playing') {
      const sWave = 0.5 + 0.5 * Math.sin(this.elapsed * 6.5);
      this.world.sirenLights.forEach((l, idx) => {
        l.intensity = (idx % 2 === 0 ? sWave : 1 - sWave) * 6.5;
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

    // Title screen atmospheric live pan
    if (this.phase === 'title') {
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
      this.flashlight.intensity = 22.0;
      this.audio.setTension(0.05, false);
      this.updateVhsUniforms(0.03);
      return;
    }

    if (this.phase === 'paused' || this.phase === 'ending') {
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
    const moving = moveMag > 0.08;
    const analogScale = Math.min(1, moveMag);
    if (moveMag > 1) {
      moveF /= moveMag;
      moveR /= moveMag;
    }

    const wantsSprint =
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
      _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
      _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)).normalize();
      _vec3B
        .set(0, 0, 0)
        .addScaledVector(_forward, moveF)
        .addScaledVector(_right, moveR)
        .normalize()
        .multiplyScalar(speed * dt);

      this.moveWithCollision(_vec3B.x, _vec3B.z);

      // Head bob + Footsteps
      this.headBobPhase += dt * (wantsSprint ? 13.5 : 8.5);
      this.footstepAccum += dt * speed;
      if (this.footstepAccum > (wantsSprint ? 1.45 : 1.15)) {
        this.footstepAccum = 0;
        const flooded = this.getCurrentSector() === 3;
        this.audio.playFootstep(flooded, wantsSprint, false);
      }
    } else {
      this.headBobPhase = THREE.MathUtils.damp(this.headBobPhase, 0, 6, dt);
    }

    // Check auto-enter elevator cabin trigger once arrived
    if (
      this.finalTapeCollected &&
      this.world.elevator.arrived &&
      this.playerPos.z < -165.7 &&
      !this.world.elevator.closing
    ) {
      this.handleTriggerElevator();
    }

    // Update Scare Director & Entity animation
    this.updateScareDirector(dt);
    if (this.entityVisible) {
      animateEntity(this.entity, this.elapsed, this.entityMode);
    }

    // Flashlight battery & proximity flicker
    let proximityTension = this.finalTapeCollected ? 0.55 : 0.08;
    if (this.entityVisible) {
      const d = this.playerPos.distanceTo(this.entity.group.position);
      proximityTension = Math.max(
        proximityTension,
        THREE.MathUtils.clamp(1 - d / 14, 0, 1),
      );
    }
    this.audio.setTension(proximityTension, true);

    if (this.flashlightOn) {
      this.battery = Math.max(0, this.battery - dt * 0.35);
      if (this.battery <= 0) {
        // Emergency dim beam so player is never permanently soft-locked
        this.flashlight.intensity = 4.5;
      } else {
        const scareFlicker =
          proximityTension > 0.45 && Math.sin(this.elapsed * 37) > 0.76
            ? 0.28
            : 1.0;
        this.flashlight.intensity = 24.5 * scareFlicker;
      }
    } else {
      this.flashlight.intensity = 0;
      this.battery = Math.min(100, this.battery + dt * 1.1);
    }

    // Camera transform with head-bob + scare shake
    const bobY = moving ? Math.sin(this.headBobPhase) * (wantsSprint ? 0.065 : 0.036) : Math.sin(this.elapsed * 1.4) * 0.008;
    const shakeX = (Math.random() - 0.5) * this.cameraShake * 0.07;
    const shakeY = (Math.random() - 0.5) * this.cameraShake * 0.07;

    this.camera.position.set(
      this.playerPos.x + shakeX,
      this.playerPos.y + bobY + shakeY,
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
    const nearest = this.findNearestInteractable();
    this.currentInteractPrompt = nearest ? nearest.prompt : null;

    // Update VHS Post-Processing Uniforms
    const glitchTotal = Math.max(this.vhsGlitch, proximityTension * 0.35);
    this.updateVhsUniforms(glitchTotal);

    // Throttled HUD sync (~10fps for React text counters, immediate on state changes)
    if (this.elapsed - this.lastHudPush > 0.1) {
      this.pushHud(false);
    }
  }

  private updateVhsUniforms(glitchLevel: number): void {
    if (!this.vhsPass) return;
    this.vhsPass.uniforms.uTime.value = this.elapsed;
    this.vhsPass.uniforms.uGlitchIntensity.value = glitchLevel;
    this.vhsPass.uniforms.uScareFlash.value = this.flashStrength;
    this.vhsPass.uniforms.uRedTint.value = this.finalTapeCollected ? 0.35 : 0.0;
  }

  private pushHud(force: boolean): void {
    if (!force && this.elapsed - this.lastHudPush < 0.09) return;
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
      finalTapeCollected: this.finalTapeCollected,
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
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    window.removeEventListener('blur', this.boundBlur);
    window.removeEventListener('mousemove', this.boundMouseMove);
    window.removeEventListener('mouseup', this.boundMouseUp);
    window.removeEventListener('touchstart', this.boundTouchStart);
    this.renderer.domElement.removeEventListener('mousedown', this.boundMouseDown);
    document.removeEventListener('pointerlockchange', this.boundPointerLockChange);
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
    this.envMap.dispose();
    this.composer?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
