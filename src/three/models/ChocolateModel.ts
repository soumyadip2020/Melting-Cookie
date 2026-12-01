import * as THREE from 'three';
import type { ProductTextureLibrary } from '../proceduralTextures';

function createRoundedSquareShape(size: number, radius: number): THREE.Shape {
  const half = size * 0.5;
  const r = Math.min(radius, half * 0.45);
  const shape = new THREE.Shape();
  shape.moveTo(-half + r, -half);
  shape.lineTo(half - r, -half);
  shape.quadraticCurveTo(half, -half, half, -half + r);
  shape.lineTo(half, half - r);
  shape.quadraticCurveTo(half, half, half - r, half);
  shape.lineTo(-half + r, half);
  shape.quadraticCurveTo(-half, half, -half, half - r);
  shape.lineTo(-half, -half + r);
  shape.quadraticCurveTo(-half, -half, -half + r, -half);
  return shape;
}

export interface ChocolateModelResult {
  group: THREE.Group;
  dispose: () => void;
}

/**
 * Artisanal beveled 70% dark chocolate square with stepped top tablet bezel
 * matching the reference video (Frames 00:02 & 00:03).
 */
export function createHeroChocolateModel(textures: ProductTextureLibrary): ChocolateModelResult {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];

  const darkChocMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#2E160B'),
    roughness: 0.3,
    roughnessMap: textures.chocolate.roughnessMap,
    normalMap: textures.chocolate.normalMap,
    normalScale: new THREE.Vector2(0.28, 0.28),
    metalness: 0.03,
    clearcoat: 0.62,
    clearcoatRoughness: 0.19,
  });

  const accentChocMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#241007'),
    roughness: 0.26,
    roughnessMap: textures.chocolate.roughnessMap,
    normalMap: textures.chocolate.normalMap,
    normalScale: new THREE.Vector2(0.22, 0.22),
    metalness: 0.03,
    clearcoat: 0.68,
    clearcoatRoughness: 0.17,
  });

  // 1. Primary beveled base slab (1.88 x 1.88 x 0.24)
  const baseShape = createRoundedSquareShape(1.86, 0.12);
  const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
    depth: 0.15,
    bevelEnabled: true,
    bevelThickness: 0.065,
    bevelSize: 0.085,
    bevelSegments: 4,
    curveSegments: 16,
  });
  baseGeo.rotateX(Math.PI / 2);
  baseGeo.center();
  geometries.push(baseGeo);

  const baseMesh = new THREE.Mesh(baseGeo, darkChocMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  // 2. Secondary stepped bevel crown on top face (classic artisan chocolate square profile)
  const topFrameShape = createRoundedSquareShape(1.44, 0.08);
  const topFrameHole = createRoundedSquareShape(1.16, 0.05);
  topFrameShape.holes.push(topFrameHole);

  const topFrameGeo = new THREE.ExtrudeGeometry(topFrameShape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.035,
    bevelSegments: 3,
    curveSegments: 12,
  });
  topFrameGeo.rotateX(Math.PI / 2);
  topFrameGeo.center();
  geometries.push(topFrameGeo);

  const topFrameMesh = new THREE.Mesh(topFrameGeo, darkChocMat);
  topFrameMesh.position.y = 0.135;
  topFrameMesh.castShadow = true;
  topFrameMesh.receiveShadow = true;
  group.add(topFrameMesh);

  // 3. Inner satin embossed tablet pillow
  const innerShape = createRoundedSquareShape(1.06, 0.05);
  const innerGeo = new THREE.ExtrudeGeometry(innerShape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 10,
  });
  innerGeo.rotateX(Math.PI / 2);
  innerGeo.center();
  geometries.push(innerGeo);

  const innerMesh = new THREE.Mesh(innerGeo, accentChocMat);
  innerMesh.position.y = 0.125;
  innerMesh.castShadow = true;
  innerMesh.receiveShadow = true;
  group.add(innerMesh);

  // 4. Subtle warm melted chocolate sheen border underneath (visible once seated on warm cookie)
  const meltCollarGeo = new THREE.CylinderGeometry(1.12, 1.18, 0.045, 36);
  geometries.push(meltCollarGeo);
  const meltCollarMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#271208'),
    roughness: 0.14,
    clearcoat: 0.92,
    clearcoatRoughness: 0.12,
  });
  const meltCollar = new THREE.Mesh(meltCollarGeo, meltCollarMat);
  meltCollar.position.y = -0.115;
  meltCollar.scale.set(1.0, 1.0, 0.96);
  group.add(meltCollar);

  return {
    group,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      darkChocMat.dispose();
      accentChocMat.dispose();
      meltCollarMat.dispose();
    },
  };
}

/**
 * Secondary floating beveled chocolate bar pieces visible entering in Section 02
 * ("DARK AT HEART.") and framing the right edge in Section 05 ("FEEL THE MELT.").
 */
export interface FloatingShardsResult {
  group: THREE.Group;
  shards: THREE.Object3D[];
  dispose: () => void;
}

export function createFloatingChocolateShards(
  textures: ProductTextureLibrary
): FloatingShardsResult {
  const group = new THREE.Group();
  const shards: THREE.Object3D[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const shardMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#30170C'),
    roughness: 0.28,
    roughnessMap: textures.chocolate.roughnessMap,
    normalMap: textures.chocolate.normalMap,
    normalScale: new THREE.Vector2(0.25, 0.25),
    clearcoat: 0.58,
    clearcoatRoughness: 0.2,
  });

  const configs = [
    { w: 1.25, h: 1.05, depth: 0.14 },
    { w: 0.88, h: 0.88, depth: 0.13 },
    { w: 0.72, h: 0.64, depth: 0.11 },
  ];

  configs.forEach((cfg) => {
    const shape = createRoundedSquareShape(cfg.w, 0.08);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: cfg.depth,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.06,
      bevelSegments: 3,
      curveSegments: 10,
    });
    geo.rotateX(Math.PI / 2);
    geo.center();
    geometries.push(geo);

    const mesh = new THREE.Mesh(geo, shardMat);
    mesh.scale.z = cfg.h / cfg.w;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    shards.push(mesh);
  });

  return {
    group,
    shards,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      shardMat.dispose();
    },
  };
}
