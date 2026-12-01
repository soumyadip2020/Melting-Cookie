import * as THREE from 'three';
import type { ProductTextureLibrary } from '../proceduralTextures';

export interface MarshmallowModelResult {
  group: THREE.Group;
  applyCompression: (amount: number) => void;
  dispose: () => void;
}

/**
 * Hand-cut artisanal toasted marshmallow pillow cylinder with soft velvety sheen,
 * organic contour irregularities, and real-time physical compression morphing.
 */
export function createMarshmallowModel(
  textures: ProductTextureLibrary
): MarshmallowModelResult {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  // Build plump pillow-cylinder profile via LatheGeometry (bottom radius -> softly bowed waist -> rounded top)
  const profile: THREE.Vector2[] = [];
  const halfHeight = 0.54;
  const baseRadius = 0.92;
  const steps = 32;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0 = bottom center, 1 = top center
    if (i === 0) {
      profile.push(new THREE.Vector2(0.0, -halfHeight));
    } else if (i === steps) {
      profile.push(new THREE.Vector2(0.0, halfHeight));
    } else {
      // Smooth rounded superellipse profile for soft marshmallow pillow shape
      const phi = (t - 0.5) * Math.PI; // -PI/2 .. PI/2
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);
      const signY = sinP >= 0 ? 1 : -1;
      const y = signY * Math.pow(Math.abs(sinP), 0.42) * halfHeight;
      const r = Math.pow(Math.max(0.0001, cosP), 0.34) * baseRadius;
      // Subtle pillowed waist pinch/bulge
      const pillowBulge = 1.0 + 0.045 * Math.cos(phi * 2.0);
      profile.push(new THREE.Vector2(r * pillowBulge, y));
    }
  }

  const bodyGeo = new THREE.LatheGeometry(profile, 64);

  // Subtle organic hand-cut wobble so it feels real, never sterile CAD geometry
  const pos = bodyGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const a = Math.atan2(z, x);
    const wobble =
      1.0 +
      0.022 * Math.sin(a * 3 + y * 2.1) +
      0.014 * Math.cos(a * 5 - y * 3.4);
    pos.setXYZ(i, x * wobble, y, z * wobble);
  }
  bodyGeo.computeVertexNormals();
  geometries.push(bodyGeo);

  const mallowMat = new THREE.MeshPhysicalMaterial({
    map: textures.marshmallow.map,
    normalMap: textures.marshmallow.normalMap,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: textures.marshmallow.roughnessMap,
    roughness: 0.82,
    metalness: 0.0,
    color: new THREE.Color('#FFFBF4'),
    sheen: 0.88,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color('#FFE8C8'),
    clearcoat: 0.08,
    clearcoatRoughness: 0.55,
  });
  materials.push(mallowMat);

  const bodyMesh = new THREE.Mesh(bodyGeo, mallowMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);

  // Soft molten waist cushion ring that expands subtly when the top cookie presses down
  const meltGeo = new THREE.TorusGeometry(0.86, 0.16, 18, 48);
  meltGeo.rotateX(Math.PI / 2);
  geometries.push(meltGeo);

  const meltMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#FDF3E3'),
    roughness: 0.42,
    metalness: 0.0,
    sheen: 0.65,
    sheenColor: new THREE.Color('#FFE2B8'),
    clearcoat: 0.35,
    clearcoatRoughness: 0.32,
  });
  materials.push(meltMat);

  const meltRing = new THREE.Mesh(meltGeo, meltMat);
  meltRing.position.y = -0.04;
  meltRing.scale.set(0.82, 0.45, 0.82);
  meltRing.castShadow = true;
  meltRing.receiveShadow = true;
  group.add(meltRing);

  const applyCompression = (amount: number) => {
    const c = THREE.MathUtils.clamp(amount, 0, 1);
    // Physically conserve approximate volume: squash Y, bulge X & Z
    const scaleY = 1.0 - c * 0.44;
    const scaleXZ = 1.0 + c * 0.24;
    bodyMesh.scale.set(scaleXZ, scaleY, scaleXZ);

    // Molten marshmallow cushion expands softly outward as it warms and compresses
    const ringXZ = 0.82 + c * 0.38;
    const ringY = 0.35 + c * 0.62;
    meltRing.scale.set(ringXZ, ringY, ringXZ);
    meltRing.visible = c > 0.02;
  };

  applyCompression(0);

  return {
    group,
    applyCompression,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
