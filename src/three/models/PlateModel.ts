import * as THREE from 'three';
import type { ProductTextureLibrary } from '../proceduralTextures';

export interface PlateModelResult {
  group: THREE.Group;
  dispose: () => void;
}

/**
 * Artisanal cream stoneware ceramic coupe plate matching the final reveal (Frame 00:05).
 */
export function createPlateModel(textures: ProductTextureLibrary): PlateModelResult {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  // Coupe ceramic plate cross-section profile (foot ring -> shallow concave well -> gentle upturned rim)
  const points: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.02),
    new THREE.Vector2(1.45, 0.02),
    new THREE.Vector2(1.58, 0.0), // subtle foot ring
    new THREE.Vector2(1.72, 0.0),
    new THREE.Vector2(1.88, 0.08),
    new THREE.Vector2(2.38, 0.24),
    new THREE.Vector2(2.68, 0.39),
    new THREE.Vector2(2.74, 0.45), // rounded outer lip
    new THREE.Vector2(2.69, 0.49),
    new THREE.Vector2(2.61, 0.47), // inner rim crest
    new THREE.Vector2(2.32, 0.31),
    new THREE.Vector2(1.82, 0.15),
    new THREE.Vector2(1.25, 0.1),
    new THREE.Vector2(0.0, 0.095), // inner center well
  ];

  const plateGeo = new THREE.LatheGeometry(points, 80);
  plateGeo.computeVertexNormals();
  geometries.push(plateGeo);

  const ceramicMat = new THREE.MeshPhysicalMaterial({
    map: textures.plate.map,
    roughnessMap: textures.plate.roughnessMap,
    color: new THREE.Color('#F5EDE0'),
    roughness: 0.24,
    metalness: 0.0,
    clearcoat: 0.72,
    clearcoatRoughness: 0.16,
  });
  materials.push(ceramicMat);

  const plateMesh = new THREE.Mesh(plateGeo, ceramicMat);
  plateMesh.castShadow = true;
  plateMesh.receiveShadow = true;
  group.add(plateMesh);

  // Soft contact shadow decal seated inside the plate well directly beneath the cookie sandwich
  const wellShadowGeo = new THREE.PlaneGeometry(3.5, 3.5);
  wellShadowGeo.rotateX(-Math.PI / 2);
  geometries.push(wellShadowGeo);

  const wellShadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  materials.push(wellShadowMat);

  const wellShadow = new THREE.Mesh(wellShadowGeo, wellShadowMat);
  wellShadow.position.y = 0.115;
  group.add(wellShadow);

  return {
    group,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
