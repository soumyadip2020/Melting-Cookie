import * as THREE from 'three';
import type { ProductTextureLibrary } from '../proceduralTextures';

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Generates an organic baked chocolate-chip cookie geometry with irregular scalloped edges,
 * puffy domed crown, flattened crisp base, and natural baked hills & fissures.
 */
function createOrganicCookieGeometry(seedOffset: number): THREE.BufferGeometry {
  const radius = 1.56;
  const height = 0.42;
  const geo = new THREE.CylinderGeometry(radius, radius * 0.96, height, 72, 10, false);

  const pos = geo.attributes.position;
  const uvs = geo.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const r = Math.sqrt(x * x + z * z);
    const nr = Math.min(1, r / radius);
    const angle = Math.atan2(z, x);

    // Organic irregular baked edge silhouette (scalloped multi-harmonic wave)
    const edgeWave =
      1.0 +
      0.036 * Math.sin(angle * 5 + seedOffset * 1.7) +
      0.024 * Math.cos(angle * 8 - seedOffset * 2.3) +
      0.018 * Math.sin(angle * 13 + seedOffset * 0.9) +
      0.011 * Math.cos(angle * 19 + seedOffset * 3.1);

    // Rounded pillowed vertical profile along the perimeter
    const ny = y / (height * 0.5); // -1..1
    const edgeRound = Math.sqrt(Math.max(0.15, 1 - ny * ny * 0.34));
    const radialScale = edgeWave * (nr > 0.72 ? THREE.MathUtils.lerp(1, edgeRound, (nr - 0.72) / 0.28) : 1);

    const nx = x * radialScale;
    const nz = z * radialScale;

    // Domed baked top crown + organic dough bumps + flatter crisp bottom
    let newY = y;
    const dome = Math.cos(nr * Math.PI * 0.5);
    const doughUndulation =
      0.042 * Math.sin(nx * 3.4 + seedOffset) * Math.cos(nz * 3.2 - seedOffset) +
      0.026 * Math.sin(nx * 6.8 - nz * 5.9 + seedOffset * 2.1) +
      0.014 * Math.cos(nx * 11.5 + nz * 10.2);

    if (y > 0) {
      newY = y * (0.48 + 0.68 * Math.pow(dome, 0.72)) + dome * 0.14 + doughUndulation * (0.4 + 0.6 * dome);
    } else {
      newY = y * (0.65 + 0.35 * dome) + doughUndulation * 0.22;
    }

    pos.setXYZ(i, nx, newY, nz);

    // Planar top-down UV projection so the radial toasted golden crust texture aligns perfectly
    const u = THREE.MathUtils.clamp(0.5 + (nx / (radius * 2.12)), 0.01, 0.99);
    const v = THREE.MathUtils.clamp(0.5 + (nz / (radius * 2.12)), 0.01, 0.99);
    uvs.setXY(i, u, v);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates an irregular faceted semi-sweet dark chocolate chunk.
 */
function createChocolateChunkGeometry(seed: number): THREE.BufferGeometry {
  const rand = seededRand(seed);
  const geo = new THREE.DodecahedronGeometry(0.18, 1);
  const pos = geo.attributes.position;

  const sx = 0.88 + rand() * 0.45;
  const sy = 0.52 + rand() * 0.34;
  const sz = 0.84 + rand() * 0.48;

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const jitter = 0.88 + 0.24 * Math.sin(vx * 14 + vy * 19 + vz * 11 + seed);
    pos.setXYZ(i, vx * sx * jitter, vy * sy * jitter, vz * sz * jitter);
  }
  geo.computeVertexNormals();
  return geo;
}

export interface CookieModelResult {
  group: THREE.Group;
  dispose: () => void;
}

export function createCookieModel(
  textures: ProductTextureLibrary,
  variant: 'bottom' | 'top'
): CookieModelResult {
  const group = new THREE.Group();
  const seedBase = variant === 'bottom' ? 101 : 407;
  const rand = seededRand(seedBase);
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  // 1. Primary silhouette: Organic baked cookie body
  const doughGeo = createOrganicCookieGeometry(variant === 'bottom' ? 0.4 : 2.9);
  geometries.push(doughGeo);

  const doughMat = new THREE.MeshStandardMaterial({
    map: textures.cookie.map,
    normalMap: textures.cookie.normalMap,
    normalScale: new THREE.Vector2(1.45, 1.45),
    roughnessMap: textures.cookie.roughnessMap,
    roughness: 0.92,
    metalness: 0.0,
    color: new THREE.Color(variant === 'bottom' ? '#F5E7D6' : '#F8ECDC'),
  });
  materials.push(doughMat);

  const doughMesh = new THREE.Mesh(doughGeo, doughMat);
  doughMesh.castShadow = true;
  doughMesh.receiveShadow = true;
  group.add(doughMesh);

  // 2. Secondary read: 22 sculpted dark & semi-sweet chocolate chunks embedded in the dough
  const darkChunkMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#2A140B'),
    roughness: 0.28,
    metalness: 0.02,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
    normalMap: textures.chocolate.normalMap,
    normalScale: new THREE.Vector2(0.35, 0.35),
  });
  const milkChunkMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#422112'),
    roughness: 0.34,
    metalness: 0.02,
    clearcoat: 0.42,
    clearcoatRoughness: 0.26,
    normalMap: textures.chocolate.normalMap,
    normalScale: new THREE.Vector2(0.35, 0.35),
  });
  materials.push(darkChunkMat, milkChunkMat);

  // Hand-curated golden-angle distribution for natural appetizing chocolate-chip clusters
  const chunkCount = 24;
  for (let i = 0; i < chunkCount; i++) {
    const chunkGeo = createChocolateChunkGeometry(seedBase + i * 17);
    geometries.push(chunkGeo);

    const isOuter = i >= 16;
    const angle = i * 2.39996 + (rand() - 0.5) * 0.42;
    const radiusDist = isOuter
      ? 1.12 + rand() * 0.34
      : Math.sqrt((i + 0.6) / 16) * 1.18;

    const cx = Math.cos(angle) * radiusDist;
    const cz = Math.sin(angle) * radiusDist;
    const domeHeight = Math.cos(Math.min(1, radiusDist / 1.56) * Math.PI * 0.5);
    const cy = isOuter
      ? 0.04 + domeHeight * 0.14 + (rand() - 0.5) * 0.05
      : 0.14 + domeHeight * 0.16 + (rand() - 0.5) * 0.03;

    const chunk = new THREE.Mesh(chunkGeo, i % 3 === 0 ? milkChunkMat : darkChunkMat);
    const scale = isOuter ? 0.72 + rand() * 0.45 : 0.82 + rand() * 0.58;
    chunk.scale.set(scale, scale * (0.72 + rand() * 0.3), scale);
    chunk.position.set(cx, cy, cz);
    chunk.rotation.set(rand() * 0.9, rand() * Math.PI * 2, rand() * 0.9);
    chunk.castShadow = true;
    chunk.receiveShadow = true;
    group.add(chunk);
  }

  // 3. Accent detail: Flaky Maldon sea salt crystals catching studio specular highlights
  const saltGeo = new THREE.OctahedronGeometry(0.032, 0);
  geometries.push(saltGeo);
  const saltMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FFFBF2'),
    roughness: 0.15,
    metalness: 0.0,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
  });
  materials.push(saltMat);

  for (let i = 0; i < 10; i++) {
    const a = i * 2.15 + rand() * 0.6;
    const r = 0.25 + rand() * 0.95;
    const dome = Math.cos(Math.min(1, r / 1.56) * Math.PI * 0.5);
    const flake = new THREE.Mesh(saltGeo, saltMat);
    flake.position.set(Math.cos(a) * r, 0.18 + dome * 0.17, Math.sin(a) * r);
    flake.scale.set(1.2, 0.38, 0.95);
    flake.rotation.set(rand() * 0.4, rand() * Math.PI, rand() * 0.4);
    group.add(flake);
  }

  return {
    group,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}

/**
 * Small organic cookie crumbs that scatter naturally on the plate in the final reveal.
 */
export function createCookieCrumbs(textures: ProductTextureLibrary): CookieModelResult {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#BA7735'),
    roughness: 0.92,
    normalMap: textures.cookie.normalMap,
    normalScale: new THREE.Vector2(1.0, 1.0),
  });

  const offsets = [
    { x: -1.65, y: 0.04, z: 0.78, s: 0.11 },
    { x: -1.42, y: 0.03, z: 1.02, s: 0.075 },
    { x: 1.55, y: 0.035, z: 0.85, s: 0.095 },
    { x: 1.78, y: 0.025, z: 0.52, s: 0.065 },
    { x: 0.42, y: 0.03, z: 1.62, s: 0.085 },
    { x: -0.68, y: 0.025, z: 1.54, s: 0.06 },
  ];

  offsets.forEach((o, idx) => {
    const geo = new THREE.DodecahedronGeometry(o.s, 0);
    geometries.push(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(o.x, o.y, o.z);
    mesh.scale.set(1.2, 0.6, 0.9);
    mesh.rotation.set(idx * 0.8, idx * 1.4, idx * 0.5);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  });

  return {
    group,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      mat.dispose();
    },
  };
}
