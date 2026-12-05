import * as THREE from 'three';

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
  flGrad.addColorStop(0.28, 'rgba(255, 244, 218, 0.88)');
  flGrad.addColorStop(0.58, 'rgba(225, 215, 195, 0.42)');
  flGrad.addColorStop(0.76, 'rgba(245, 236, 215, 0.52)'); // Subtle outer lens bezel ring!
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
