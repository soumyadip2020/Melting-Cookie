import * as THREE from 'three';

export interface MaterialTextureSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

export interface ProductTextureLibrary {
  cookie: MaterialTextureSet;
  chocolate: {
    normalMap: THREE.CanvasTexture;
    roughnessMap: THREE.CanvasTexture;
  };
  marshmallow: MaterialTextureSet;
  plate: {
    map: THREE.CanvasTexture;
    roughnessMap: THREE.CanvasTexture;
  };
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

// Deterministic hash & 2D smooth value noise for crisp procedural food textures
function hash2(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, octaves: number, seed: number): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    value += amp * smoothNoise(x * freq, y * freq, seed + i * 19.3);
    norm += amp;
    freq *= 2.04;
    amp *= 0.5;
  }
  return value / norm;
}

function ridgedFbm(x: number, y: number, octaves: number, seed: number): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    const n = smoothNoise(x * freq, y * freq, seed + i * 31.7);
    const ridge = 1 - Math.abs(n * 2 - 1);
    value += amp * ridge * ridge;
    norm += amp;
    freq *= 2.1;
    amp *= 0.5;
  }
  return value / norm;
}

function heightToNormalCanvas(
  heightField: Float32Array,
  size: number,
  strength: number
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  const sample = (x: number, y: number) => {
    const cx = (x + size) % size;
    const cy = (y + size) % size;
    return heightField[cy * size + cx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * size + x) * 4;
      data[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas;
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  repeat = false
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createCookieTextureSet(anisotropy: number): MaterialTextureSet {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;
  const aImg = aCtx.createImageData(size, size);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);

  const height = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const dx = (u - 0.5) * 2;
      const dy = (v - 0.5) * 2;
      const radial = Math.min(1.15, Math.sqrt(dx * dx + dy * dy));

      // Multi-scale baked dough topography: soft mounds, fine pores, crisp fissure cracks
      const broad = fbm(u * 6.5, v * 6.5, 4, 11);
      const crumb = fbm(u * 26.0, v * 26.0, 3, 29);
      const pores = smoothNoise(u * 78.0, v * 78.0, 71);
      const crackRidge = ridgedFbm(u * 9.5 + broad * 0.4, v * 9.5 + broad * 0.4, 3, 53);
      const crackDepth = crackRidge > 0.72 ? (crackRidge - 0.72) / 0.28 : 0;

      // Heightfield for Sobel normal map
      const h =
        broad * 0.52 +
        crumb * 0.28 +
        (pores < 0.22 ? -0.18 : pores * 0.12) -
        crackDepth * 0.58;
      height[y * size + x] = h;

      // Golden-brown baked gradient: lighter buttery center -> deeper toasted caramel edge
      const edgeToast = Math.pow(Math.max(0, radial - 0.32), 1.65);
      const brownSugarFleck = smoothNoise(u * 52, v * 52, 97) > 0.79 ? 1 : 0;
      const highlightPatch = broad > 0.62 ? (broad - 0.62) * 1.4 : 0;

      // Base warm golden dough RGB (#D89B56 center -> #8E4F1D toasted perimeter)
      let r = 220 - edgeToast * 74 + (crumb - 0.5) * 28 + highlightPatch * 22;
      let g = 160 - edgeToast * 76 + (crumb - 0.5) * 24 + highlightPatch * 18;
      let b = 93 - edgeToast * 56 + (crumb - 0.5) * 18 + highlightPatch * 12;

      // Deepen baked cracks and porous pockets
      const cavityDarken = crackDepth * 0.46 + (pores < 0.2 ? 0.14 : 0);
      r *= 1 - cavityDarken;
      g *= 1 - cavityDarken * 1.08;
      b *= 1 - cavityDarken * 1.18;

      // Caramelized brown-sugar crystals
      if (brownSugarFleck) {
        r -= 26;
        g -= 24;
        b -= 18;
      }

      const idx = (y * size + x) * 4;
      aImg.data[idx] = Math.max(0, Math.min(255, Math.round(r)));
      aImg.data[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
      aImg.data[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
      aImg.data[idx + 3] = 255;

      // Roughness: matte dry baked crumb (0.78-0.96), slightly satin on buttered peaks
      const roughVal = Math.max(
        0.64,
        Math.min(0.98, 0.86 - highlightPatch * 0.16 + crackDepth * 0.14 + (1 - crumb) * 0.08)
      );
      const rv = Math.round(roughVal * 255);
      rImg.data[idx] = rv;
      rImg.data[idx + 1] = rv;
      rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  const normalCanvas = heightToNormalCanvas(height, size, 3.8);

  return {
    map: configureTexture(albedoCanvas, true, anisotropy),
    normalMap: configureTexture(normalCanvas, false, anisotropy),
    roughnessMap: configureTexture(roughCanvas, false, anisotropy),
  };
}

function createChocolateTextureSet(anisotropy: number) {
  const size = 256;
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);
  const height = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const swirl = fbm(u * 8.0, v * 8.0, 3, 141);
      const grain = smoothNoise(u * 46.0, v * 46.0, 173);
      height[y * size + x] = swirl * 0.65 + grain * 0.35;

      // Tempered chocolate satin finish (0.24 - 0.39 roughness)
      const rv = Math.round((0.25 + swirl * 0.12 + grain * 0.04) * 255);
      const idx = (y * size + x) * 4;
      rImg.data[idx] = rv;
      rImg.data[idx + 1] = rv;
      rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
    }
  }

  rCtx.putImageData(rImg, 0, 0);
  const normalCanvas = heightToNormalCanvas(height, size, 0.85);

  return {
    normalMap: configureTexture(normalCanvas, false, anisotropy, true),
    roughnessMap: configureTexture(roughCanvas, false, anisotropy, true),
  };
}

function createMarshmallowTextureSet(anisotropy: number): MaterialTextureSet {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;
  const aImg = aCtx.createImageData(size, size);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);

  const height = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size; // v=0 bottom, v=1 top along LatheGeometry profile

      const pillow = fbm(u * 7.0, v * 7.0, 3, 211);
      const dust = smoothNoise(u * 64.0, v * 64.0, 239);
      const vanillaSpeck = smoothNoise(u * 92.0, v * 92.0, 277) > 0.962 ? 1 : 0;

      // Subtle flame-kissed caramelized golden toast near upper shoulder (v: 0.62 -> 0.94)
      const toastBand = Math.exp(-Math.pow((v - 0.78) / 0.18, 2));
      const toastNoise = fbm(u * 10.0 + 1.3, v * 5.0, 3, 307);
      const toast = Math.max(0, toastBand * (toastNoise * 0.82 - 0.14));

      height[y * size + x] = pillow * 0.55 + dust * 0.25 - toast * 0.12;

      // Soft warm vanilla ivory (#FDF6EC) toasted gently to amber-caramel (#D89652)
      let r = 252 - toast * 48 + (pillow - 0.5) * 6;
      let g = 244 - toast * 94 + (pillow - 0.5) * 6;
      let b = 232 - toast * 142 + (pillow - 0.5) * 6;

      if (vanillaSpeck) {
        r -= 42;
        g -= 48;
        b -= 52;
      }

      const idx = (y * size + x) * 4;
      aImg.data[idx] = Math.max(0, Math.min(255, Math.round(r)));
      aImg.data[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
      aImg.data[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
      aImg.data[idx + 3] = 255;

      // Powdery matte body (0.86), slightly glossier caramelized sugar where toasted (0.58)
      const rv = Math.round(Math.max(0.54, 0.87 - toast * 0.28 + dust * 0.06) * 255);
      rImg.data[idx] = rv;
      rImg.data[idx + 1] = rv;
      rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  const normalCanvas = heightToNormalCanvas(height, size, 0.75);

  return {
    map: configureTexture(albedoCanvas, true, anisotropy),
    normalMap: configureTexture(normalCanvas, false, anisotropy),
    roughnessMap: configureTexture(roughCanvas, false, anisotropy),
  };
}

function createCeramicPlateTextureSet(anisotropy: number) {
  const size = 512;
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;
  const aImg = aCtx.createImageData(size, size);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const ring = Math.sin(v * Math.PI * 38) * 0.5 + 0.5;
      const glaze = fbm(u * 10, v * 10, 3, 401);
      const mineralSpeck = smoothNoise(u * 110, v * 110, 433) > 0.968 ? 1 : 0;

      // Warm cream bone ceramic (#EFE5D4)
      let r = 240 + (glaze - 0.5) * 8 + (ring - 0.5) * 3;
      let g = 231 + (glaze - 0.5) * 8 + (ring - 0.5) * 3;
      let b = 215 + (glaze - 0.5) * 9 + (ring - 0.5) * 3;

      if (mineralSpeck) {
        r -= 32;
        g -= 34;
        b -= 35;
      }

      const idx = (y * size + x) * 4;
      aImg.data[idx] = Math.max(0, Math.min(255, Math.round(r)));
      aImg.data[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
      aImg.data[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
      aImg.data[idx + 3] = 255;

      const rv = Math.round((0.18 + glaze * 0.09 + (mineralSpeck ? 0.14 : 0)) * 255);
      rImg.data[idx] = rv;
      rImg.data[idx + 1] = rv;
      rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  return {
    map: configureTexture(albedoCanvas, true, anisotropy),
    roughnessMap: configureTexture(roughCanvas, false, anisotropy),
  };
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.04,
    size * 0.5,
    size * 0.5,
    size * 0.5
  );
  grad.addColorStop(0.0, 'rgba(26, 13, 6, 0.72)');
  grad.addColorStop(0.38, 'rgba(26, 13, 6, 0.42)');
  grad.addColorStop(0.72, 'rgba(34, 17, 8, 0.14)');
  grad.addColorStop(1.0, 'rgba(34, 17, 8, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createProductTextureLibrary(maxAnisotropy: number): ProductTextureLibrary {
  const anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  const cookie = createCookieTextureSet(anisotropy);
  const chocolate = createChocolateTextureSet(anisotropy);
  const marshmallow = createMarshmallowTextureSet(anisotropy);
  const plate = createCeramicPlateTextureSet(anisotropy);
  const contactShadow = createContactShadowTexture();

  return {
    cookie,
    chocolate,
    marshmallow,
    plate,
    contactShadow,
    dispose: () => {
      cookie.map.dispose();
      cookie.normalMap.dispose();
      cookie.roughnessMap.dispose();
      chocolate.normalMap.dispose();
      chocolate.roughnessMap.dispose();
      marshmallow.map.dispose();
      marshmallow.normalMap.dispose();
      marshmallow.roughnessMap.dispose();
      plate.map.dispose();
      plate.roughnessMap.dispose();
      contactShadow.dispose();
    },
  };
}
