import * as THREE from 'three';
import {
  createBarricade,
  createBatteryItem,
  createBreakerBox,
  createElevatorExit,
  createFuseItem,
  createKeyItem,
  createLockerUnit,
  createOfficeSecurityDoor,
  createPillarAssembly,
  createSafetyRailing,
  createSecurityDesk,
  createShutterGate,
  createStationBench,
  createSubwayCar,
  createTapeItem,
  createTicketGate,
  createTunnelArchRib,
  createVendingMachine,
} from './entities';
import {
  createRouteMapTexture,
  createSignageTexture,
  ProceduralTextureSet,
} from './textures';
import { ColliderBox, InteractableObject, TruthLog } from './types';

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
  log_bunker: {
    id: 'log_bunker',
    sector: 4,
    title: '記録05：指令室・緊急脱出手順書',
    timestamp: '1994/11/12 03:30',
    body: '「機密テープを持ち出すと全区画の封鎖警報が作動し、脱出通路の隔離シャッターが降下する。壁面の赤灯スイッチで迂回解除するか、左手の保守ダクトへ回り込め。通路右手の高圧蒸気バルブで追跡を足止めできる。」',
  },
  final_tape: {
    id: 'final_tape',
    sector: 4,
    title: '記録06：旧地下鉄駅 事故隠蔽極秘テープ（真相）',
    timestamp: '1994/11/14 04:00',
    body: '「旧駅区画封鎖完了。生存者なし（公式記録上）。地下空洞の異常に同化した元主任・佐伯および関係者は指令室奥に隔離。……テープ末尾に美咲の声：『兄さん、逃げて！非常リフトを呼んで！』」',
  },
};

export interface FlickerLight {
  light: THREE.PointLight;
  bulbMat: THREE.MeshStandardMaterial;
  baseIntensity: number;
  seed: number;
  broken?: boolean;
  emergencyRed?: boolean;
}

export interface WorldHandles {
  colliders: ColliderBox[];
  interactables: InteractableObject[];
  flickerLights: FlickerLight[];
  shutter1: { group: THREE.Group; doorPanel: THREE.Mesh; collider: ColliderBox; open: boolean };
  door2: { group: THREE.Group; doorPanel: THREE.Mesh; collider: ColliderBox; open: boolean };
  door3: { group: THREE.Group; doorPanel: THREE.Mesh; collider: ColliderBox; open: boolean };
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

  // Shared PBR Materials with paired Bump & Roughness Maps
  const wallMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.concreteWall,
      bumpMap: textures.concreteBump,
      bumpScale: 0.028,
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
      bumpMap: textures.floodedFloorBump,
      bumpScale: 0.018,
      roughnessMap: textures.floodedFloorRough,
      roughness: 0.88,
      metalness: 0.1,
    }),
  );
  const wetFloorMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.floodedFloor,
      bumpMap: textures.floodedFloorBump,
      bumpScale: 0.012,
      roughnessMap: textures.floodedFloorRough,
      color: 0x5d6d73,
      roughness: 0.42,
      metalness: 0.25,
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
    new THREE.MeshPhysicalMaterial({
      color: 0x8ea49c,
      roughness: 0.16,
      metalness: 0.05,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    }),
  );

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
    const housing = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.32, 0.09, 1.24)),
      rustMat,
    );
    housing.position.set(x, y, z);
    scene.add(housing);

    // Wire guard frame around industrial tube
    const guard = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.24, 0.08, 1.12)),
      rustMat,
    );
    guard.position.set(x, y - 0.04, z);
    scene.add(guard);

    const bulbMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 1.25,
      }),
    );
    const bulb = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.16, 0.045, 1.04)),
      bulbMat,
    );
    bulb.position.set(x, y - 0.06, z);
    scene.add(bulb);

    const effectiveIntensity = intensity * 0.72;
    const light = new THREE.PointLight(
      colorHex,
      effectiveIntensity,
      distance + 1,
      1.65,
    );
    light.position.set(x, y - 0.25, z);
    scene.add(light);

    flickerLights.push({
      light,
      bulbMat,
      baseIntensity: effectiveIntensity,
      seed,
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
    const mesh = new THREE.Mesh(track(new THREE.PlaneGeometry(2.4, 0.9)), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY;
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
    const mesh = new THREE.Mesh(track(new THREE.PlaneGeometry(scale, scale)), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.x = rotX;
    mesh.rotation.y = rotY;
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
  addCeilingLamp(-4.9, -91.0, 0xfbbf24, 1.25, 10, 21.3);
  addCeilingLamp(-4.9, -106.0, 0xfbbf24, 1.25, 10, 24.7);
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
    scene.add(pipe);
  }

  // Red bulkhead lights down the flooded tunnel
  for (const lz of [-82, -94, -106, -115]) {
    addCeilingLamp(0, lz, 0xef4444, 1.45, 11, Math.abs(lz) * 0.7);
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
    prompt: '[E] 指令室隔壁を開放する',
    position: new THREE.Vector3(0, 1.35, -117.5),
    radius: 2.5,
    mesh: door3Built.doorPanel,
    enabled: true,
    onInteract: () => {
      callbacks.onOpenDoor3();
    },
  });

  // =========================================================================
  // SECTOR 4: 最深部・旧指令室（左右ウィング付）＆ 分岐脱出通路 (z: -118 to -167)
  // =========================================================================
  addBox(0, -0.1, -130, 13.4, 0.2, 24.4, floorMat);
  addBox(0, 3.7, -130, 13.4, 0.2, 24.4, ceilingMat);
  // Left wall with West Archive Wing doorway (z: -127.5..-130.8)
  addBox(-6.7, 1.8, -122.75, 0.4, 3.8, 9.5, wallMat, 's4_left_n');
  addBox(-6.7, 1.8, -136.5, 0.4, 3.8, 11.4, wallMat, 's4_left_s');
  addBox(-6.7, 3.25, -129.15, 0.4, 0.9, 3.3, wallMat);
  // Right wall with East Generator Wing doorway (z: -127.5..-130.8)
  addBox(6.7, 1.8, -122.75, 0.4, 3.8, 9.5, wallMat, 's4_right_n');
  addBox(6.7, 1.8, -136.5, 0.4, 3.8, 11.4, wallMat, 's4_right_s');
  addBox(6.7, 3.25, -129.15, 0.4, 0.9, 3.3, wallMat);

  addBox(-4.1, 1.8, -118, 5.2, 3.8, 0.4, wallMat, 's4_front_l');
  addBox(4.1, 1.8, -118, 5.2, 3.8, 0.4, wallMat, 's4_front_r');

  // West Archive Wing (x: -10.8 to -6.7, z: -124 to -135)
  addBox(-8.75, -0.1, -129.5, 4.3, 0.2, 11.4, floorMat);
  addBox(-8.75, 3.7, -129.5, 4.3, 0.2, 11.4, ceilingMat);
  addBox(-10.8, 1.8, -129.5, 0.4, 3.8, 11.4, wallMat, 'arch_w');
  addBox(-8.75, 1.8, -124.0, 4.3, 3.8, 0.4, wallMat, 'arch_n');
  addBox(-8.75, 1.8, -135.0, 4.3, 3.8, 0.4, wallMat, 'arch_s');
  addCeilingLamp(-8.75, -129.5, 0x99f6e4, 1.3, 8, 28.1);

  // East Generator Wing (x: +6.7 to +10.8, z: -124 to -135)
  addBox(8.75, -0.1, -129.5, 4.3, 0.2, 11.4, floorMat);
  addBox(8.75, 3.7, -129.5, 4.3, 0.2, 11.4, ceilingMat);
  addBox(10.8, 1.8, -129.5, 0.4, 3.8, 11.4, wallMat, 'gen_e');
  addBox(8.75, 1.8, -124.0, 4.3, 3.8, 0.4, wallMat, 'gen_n');
  addBox(8.75, 1.8, -135.0, 4.3, 3.8, 0.4, wallMat, 'gen_s');
  addCeilingLamp(8.75, -129.5, 0xfbbf24, 1.3, 8, 29.4);
  addBox(9.3, 0.7, -129.5, 1.4, 1.4, 3.0, rustMat, 'gen_turbine');
  addBox(8.0, 0.35, -132.5, 0.85, 0.7, 0.85, rustMat, 'gen_crate');
  addBatteryPickup('battery_s4', 8.0, 0.71, -132.5);

  // Support pillars & telemetry racks + ceiling trusses
  for (const bz of [-122, -130, -138]) {
    addCeilingBeam(0, bz, 13.4);
  }
  for (const px of [-3.5, 3.5]) {
    for (const pz of [-124.5, -134.5]) {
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
    addBox(px * 1.55, 1.2, -125.0, 0.9, 2.4, 2.2, rustMat, `s4_rack_${px}`);
  }

  addSign(0, 2.75, -118.3, Math.PI, '旧地下鉄 指令室', 'RESTRICTED COMMAND ROOM', '#991b1b');
  addSign(0, 2.85, -141.6, 0, '緊急脱出リフト', 'EMERGENCY LIFT', '#15803d');
  addSign(-6.45, 2.35, -129.15, Math.PI / 2, '資料保管室', 'ARCHIVE ROOM', '#475569');
  addSign(6.45, 2.35, -129.15, -Math.PI / 2, '予備発電室', 'GENERATOR ROOM', '#9a5b25');
  addBloodDecal(0, 0.014, -127.5, -Math.PI / 2, 0.2, 2.4);

  // Archive Wing Crate + Log Bunker (hints escape gimmicks + West Duct bypass!)
  addBox(-9.5, 0.35, -129.5, 0.9, 0.7, 0.9, rustMat, 'crate_log_bunker');
  const logBunkerMesh = createTapeItem();
  logBunkerMesh.position.set(-9.5, 0.71, -129.5);
  logBunkerMesh.rotation.y = 0.55;
  scene.add(logBunkerMesh);
  interactables.push({
    id: 'log_bunker',
    prompt: '[E] 指令室・脱出手順書(05)を確認',
    position: new THREE.Vector3(-9.5, 0.85, -129.5),
    radius: 2.3,
    mesh: logBunkerMesh,
    enabled: true,
    onInteract: () => {
      logBunkerMesh.visible = false;
      callbacks.onPickupLog('log_bunker');
    },
  });

  // Central Command Console + Final Secret Tape
  addBox(0, 0.48, -130, 2.2, 0.96, 1.1, rustMat, 'cmd_console');
  const finalTapeMesh = createTapeItem();
  finalTapeMesh.scale.setScalar(1.35);
  finalTapeMesh.position.set(0, 0.98, -130);
  scene.add(finalTapeMesh);
  interactables.push({
    id: 'final_tape',
    prompt: '[E] 機密記録テープ（真相記録）を回収する',
    position: new THREE.Vector3(0, 1.0, -130),
    radius: 2.5,
    mesh: finalTapeMesh,
    enabled: true,
    onInteract: () => {
      finalTapeMesh.visible = false;
      callbacks.onPickupFinalTape();
    },
  });

  // Command room lamps + emergency sirens (turn red on climax!)
  addCeilingLamp(0, -130, 0x99f6e4, 2.0, 15, 22.5);
  addCeilingLamp(0, -148.5, 0xf87171, 1.2, 10, 26.4);
  addCeilingLamp(0, -159.5, 0xf87171, 1.2, 10, 31.1);
  for (const sz of [-123, -137, -148, -158]) {
    const sl = new THREE.PointLight(0xef4444, 0, 14, 1.6);
    sl.position.set(0, 3.3, sz);
    scene.add(sl);
    sirenLights.push(sl);
  }

  // Exit wall z = -142 with Shutter 4 (opens on final tape pickup!)
  addBox(-4.1, 1.8, -142, 5.2, 3.8, 0.5, wallMat, 's4_exit_l');
  addBox(4.1, 1.8, -142, 5.2, 3.8, 0.5, wallMat, 's4_exit_r');
  const shutter4Built = createShutterGate(textures.rustMetal, textures.rustMetalBump);
  shutter4Built.group.position.set(0, 0, -142);
  scene.add(shutter4Built.group);
  const shutter4Collider: ColliderBox = {
    id: 'shutter4',
    minX: -1.6,
    maxX: 1.6,
    minZ: -142.3,
    maxZ: -141.7,
    active: true,
  };
  colliders.push(shutter4Collider);
  const shutter4 = { ...shutter4Built, collider: shutter4Collider, open: false };

  // Extended Escape Corridor (z: -142 to -167) + West Maintenance Duct Bypass!
  addBox(0, -0.1, -154.5, 4.4, 0.2, 26.0, floorMat);
  addBox(0, 3.7, -154.5, 4.4, 0.2, 26.0, ceilingMat);
  addBox(2.2, 1.8, -154.5, 0.4, 3.8, 26.0, wallMat, 'esc_r');

  // Left escape wall with two Duct openings: z -145..-147.8 & z -155..-157.8
  addBox(-2.2, 1.8, -143.5, 0.4, 3.8, 3.0, wallMat, 'esc_l_1');
  addBox(-2.2, 1.8, -151.4, 0.4, 3.8, 7.2, wallMat, 'esc_l_2');
  addBox(-2.2, 1.8, -162.65, 0.4, 3.8, 9.7, wallMat, 'esc_l_3');
  addBox(-2.2, 3.25, -146.4, 0.4, 0.9, 2.8, wallMat);
  addBox(-2.2, 3.25, -156.4, 0.4, 0.9, 2.8, wallMat);

  // West Maintenance Duct Bypass (x: -5.8 to -2.2, z: -144.2 to -158.6)
  addBox(-4.0, -0.1, -151.4, 3.8, 0.2, 14.6, floorMat);
  addBox(-4.0, 3.7, -151.4, 3.8, 0.2, 14.6, ceilingMat);
  addBox(-5.8, 1.8, -151.4, 0.4, 3.8, 14.6, wallMat, 'duct_w');
  addBox(-4.0, 1.8, -144.2, 3.8, 3.8, 0.4, wallMat, 'duct_n');
  addBox(-4.0, 1.8, -158.6, 3.8, 3.8, 0.4, wallMat, 'duct_s');
  addCeilingLamp(-4.0, -151.4, 0xfbbf24, 1.2, 9, 34.5);
  addSign(-1.95, 2.35, -146.4, Math.PI / 2, '保守ダクト迂回路', 'BYPASS DUCT', '#15803d');

  // Escape Corridor Tunnel Arch Ribs
  for (let az = -144; az >= -164; az -= 4.0) {
    const rib = createTunnelArchRib(4.0, 3.62, textures.rustMetal, textures.concreteWall);
    rib.position.set(0, 0, az);
    scene.add(rib);
  }

  // Escape Gimmick 1: High-Pressure Steam Pipe & Wheel Valve (x: +1.88, z: -146.5)
  const valvePipe = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.11, 0.11, 3.6, 10)),
    rustMat,
  );
  valvePipe.position.set(1.92, 1.8, -146.5);
  scene.add(valvePipe);

  const steamNozzle = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.08, 0.12, 0.32, 10)),
    rustMat,
  );
  steamNozzle.rotation.z = Math.PI / 2;
  steamNozzle.position.set(1.75, 1.6, -146.5);
  scene.add(steamNozzle);

  const wheelPivot = new THREE.Group();
  wheelPivot.position.set(1.74, 1.32, -146.5);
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
  steamCloud.position.set(0.1, 1.35, -146.5);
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
    position: new THREE.Vector3(1.65, 1.35, -146.5),
    radius: 2.5,
    mesh: wheelPivot,
    enabled: false,
    onInteract: () => {
      if (steamValve.used) return;
      steamValve.used = true;
      callbacks.onPullSteamValve();
    },
  });

  // Escape Gimmick 2: Secondary Isolation Shutter (z = -153.5) + Bypass Switch (x = -1.85, z = -151.6)
  addBox(-1.82, 1.8, -153.5, 0.45, 3.8, 0.5, wallMat, 'esc_gate_l');
  addBox(1.82, 1.8, -153.5, 0.45, 3.8, 0.5, wallMat, 'esc_gate_r');
  const escapeGateBuilt = createShutterGate(textures.rustMetal, textures.rustMetalBump);
  escapeGateBuilt.group.position.set(0, 0, -153.5);
  escapeGateBuilt.doorPanel.position.y = 4.5;
  scene.add(escapeGateBuilt.group);
  const escapeGateCollider: ColliderBox = {
    id: 'escape_gate',
    minX: -1.65,
    maxX: 1.65,
    minZ: -153.8,
    maxZ: -153.2,
    active: false,
  };
  colliders.push(escapeGateCollider);
  const escapeGate = {
    ...escapeGateBuilt,
    collider: escapeGateCollider,
    open: true,
  };

  const escapeSwitchBuilt = createBreakerBox(textures.rustMetal);
  escapeSwitchBuilt.group.position.set(-1.9, 0, -151.6);
  escapeSwitchBuilt.group.rotation.y = Math.PI / 2;
  scene.add(escapeSwitchBuilt.group);
  const escapeSwitch = {
    leverPivot: escapeSwitchBuilt.leverPivot,
    ledMat: escapeSwitchBuilt.ledMat,
    pulled: false,
  };
  addSign(0, 2.95, -153.2, 0, '緊急隔離シャッター', 'BYPASS SWITCH OR DUCT', '#9a5b25');

  interactables.push({
    id: 'escape_switch',
    prompt: '[E] 隔離シャッター迂回レバーを引く',
    position: new THREE.Vector3(-1.65, 1.35, -151.6),
    radius: 2.5,
    mesh: escapeSwitchBuilt.group,
    enabled: false,
    onInteract: () => {
      if (escapeSwitch.pulled) return;
      escapeSwitch.pulled = true;
      callbacks.onPullEscapeSwitch();
    },
  });

  // Escape Gimmick 3: Elevator Exit at z = -165.5 (doors start CLOSED; call delay 1.8s)
  const elevatorBuilt = createElevatorExit(textures.rustMetal);
  elevatorBuilt.group.position.set(0, 0, -165.5);
  elevatorBuilt.leftDoor.position.x = -0.56;
  elevatorBuilt.rightDoor.position.x = 0.56;
  elevatorBuilt.statusLight.color.setHex(0xef4444);
  elevatorBuilt.statusLight.emissive.setHex(0xef4444);
  scene.add(elevatorBuilt.group);
  const elevatorLight = new THREE.PointLight(0x4ade80, 2.0, 8, 1.5);
  elevatorLight.position.set(0, 2.6, -166.2);
  scene.add(elevatorLight);
  colliders.push({ minX: -2.0, maxX: 2.0, minZ: -168.1, maxZ: -167.4, active: true });
  const elevatorDoorCollider: ColliderBox = {
    id: 'elevator_door_lock',
    minX: -1.45,
    maxX: 1.45,
    minZ: -165.7,
    maxZ: -165.2,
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
    position: new THREE.Vector3(0, 1.25, -165.0),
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
    shutter1,
    door2,
    door3,
    shutter4,
    escapeGate,
    steamValve,
    escapeSwitch,
    breaker: breakerState,
    officeDoor,
    officeLamp,
    subwayCar,
    elevator,
    sirenLights,
    dispose,
  };
}
