import * as THREE from 'three';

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

export function createTunnelArchRib(
  spanWidth: number,
  height: number,
  rustTex: THREE.Texture,
  concreteTex: THREE.Texture,
): THREE.Group {
  const g = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0x3a4042,
    map: concreteTex,
    roughness: 0.92,
    metalness: 0.05,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x2f3335,
    map: rustTex,
    roughness: 0.6,
    metalness: 0.65,
  });

  const half = spanWidth / 2;
  // Side pilasters
  for (const s of [-1, 1]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, height - 0.8, 0.34), concreteMat);
    col.position.set(s * (half - 0.14), (height - 0.8) / 2, 0);
    col.receiveShadow = true;
    g.add(col);
  }

  // Curved steel/concrete arch top via TubeGeometry
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-(half - 0.14), height - 0.9, 0),
    new THREE.Vector3(-(half * 0.68), height - 0.25, 0),
    new THREE.Vector3(0, height - 0.06, 0),
    new THREE.Vector3(half * 0.68, height - 0.25, 0),
    new THREE.Vector3(half - 0.14, height - 0.9, 0),
  ]);
  const arch = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.14, 6, false), steelMat);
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
  const windowGlassMat = new THREE.MeshPhysicalMaterial({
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
  const glassMat = new THREE.MeshPhysicalMaterial({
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
