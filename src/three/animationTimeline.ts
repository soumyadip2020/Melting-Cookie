import * as THREE from 'three';

export interface ShardPose {
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
  visible: boolean;
}

export interface ProductStagePose {
  // Master assembly container (bottom cookie is its origin)
  assemblyX: number;
  assemblyY: number;
  assemblyZ: number;
  assemblyRotX: number;
  assemblyRotY: number;
  assemblyRotZ: number;
  assemblyScale: number;

  // Individual ingredient local offsets inside assembly
  chocolateY: number;
  chocolateX: number;
  chocolateRotX: number;
  chocolateRotY: number;
  chocolateRotZ: number;
  chocolateScale: number;
  chocolateVisible: boolean;

  marshmallowY: number;
  marshmallowX: number;
  marshmallowRotX: number;
  marshmallowRotY: number;
  marshmallowRotZ: number;
  marshmallowScale: number;
  marshmallowCompression: number;
  marshmallowVisible: boolean;

  topCookieY: number;
  topCookieX: number;
  topCookieRotX: number;
  topCookieRotY: number;
  topCookieRotZ: number;
  topCookieScale: number;
  topCookieVisible: boolean;

  // Ceramic plate (world space so it glides cleanly beneath the sandwich at the finale)
  plateX: number;
  plateY: number;
  plateZ: number;
  plateRotX: number;
  plateRotY: number;
  plateScale: number;
  plateVisible: boolean;

  // Crumbs visibility & scale on the plate
  crumbsScale: number;
  crumbsVisible: boolean;

  // Dynamic shadow plane under/behind hero product
  heroShadowOpacity: number;
  heroShadowX: number;
  heroShadowY: number;
  heroShadowZ: number;
  heroShadowScale: number;
  heroShadowRotX: number;

  // Camera micro-choreography
  cameraY: number;
  cameraZ: number;

  // Floating decorative chocolate shards (Section 02 & Section 05)
  shards: [ShardPose, ShardPose, ShardPose];
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

interface Keyframe {
  p: number;
  val: number;
}

function sampleTrack(track: Keyframe[], p: number): number {
  if (p <= track[0].p) return track[0].val;
  const last = track[track.length - 1];
  if (p >= last.p) return last.val;

  for (let i = 0; i < track.length - 1; i++) {
    const a = track[i];
    const b = track[i + 1];
    if (p >= a.p && p <= b.p) {
      const localT = (p - a.p) / (b.p - a.p);
      return THREE.MathUtils.lerp(a.val, b.val, easeInOutCubic(localT));
    }
  }
  return last.val;
}

// Milestones aligned cleanly to the 6 sections (centers at 0.0, 0.2, 0.4, 0.6, 0.8, 1.0)
const TRACK_ASSEMBLY_X: Keyframe[] = [
  { p: 0.0, val: 1.58 },
  { p: 0.2, val: 1.54 },
  { p: 0.4, val: 1.52 },
  { p: 0.6, val: 1.48 },
  { p: 0.8, val: 1.44 },
  { p: 1.0, val: 0.96 },
];

const TRACK_ASSEMBLY_Y: Keyframe[] = [
  { p: 0.0, val: 0.06 },
  { p: 0.2, val: -0.62 },
  { p: 0.4, val: -0.58 },
  { p: 0.6, val: -0.84 },
  { p: 0.8, val: -0.34 },
  { p: 0.92, val: -0.52 },
  { p: 1.0, val: -0.92 },
];

const TRACK_ASSEMBLY_Z: Keyframe[] = [
  { p: 0.0, val: 0.25 },
  { p: 0.2, val: 0.1 },
  { p: 0.4, val: 0.14 },
  { p: 0.6, val: 0.12 },
  { p: 0.8, val: 0.2 },
  { p: 1.0, val: 0.0 },
];

const TRACK_ASSEMBLY_ROT_X: Keyframe[] = [
  { p: 0.0, val: 1.44 }, // Nearly upright facing camera (Frame 00:00)
  { p: 0.14, val: 0.54 },
  { p: 0.2, val: 0.34 }, // 3/4 horizontal view (Frame 00:01)
  { p: 0.4, val: 0.28 }, // Seated horizontal (Frame 00:02)
  { p: 0.6, val: 0.24 }, // Stack perspective (Frame 00:03)
  { p: 0.8, val: 0.22 }, // Hero sandwich 3/4 angle (Frame 00:04)
  { p: 1.0, val: 0.22 }, // Plated hero reveal (Frame 00:05)
];

const TRACK_ASSEMBLY_ROT_Y: Keyframe[] = [
  { p: 0.0, val: 0.12 },
  { p: 0.2, val: 0.72 },
  { p: 0.4, val: 1.18 },
  { p: 0.6, val: 1.56 },
  { p: 0.8, val: 2.08 },
  { p: 1.0, val: 2.48 },
];

const TRACK_ASSEMBLY_ROT_Z: Keyframe[] = [
  { p: 0.0, val: -0.08 },
  { p: 0.2, val: 0.03 },
  { p: 0.4, val: -0.02 },
  { p: 0.6, val: 0.0 },
  { p: 0.8, val: -0.03 },
  { p: 1.0, val: 0.0 },
];

const TRACK_ASSEMBLY_SCALE: Keyframe[] = [
  { p: 0.0, val: 1.18 },
  { p: 0.2, val: 1.08 },
  { p: 0.4, val: 1.08 },
  { p: 0.6, val: 1.04 },
  { p: 0.8, val: 1.04 },
  { p: 1.0, val: 0.98 },
];

/**
 * Computes the complete, deterministic, 100%-reversible 3D pose for scroll progress p ∈ [0, 1]
 * without allocating any objects if a target pose is passed in.
 */
export function evaluateProductPose(
  rawProgress: number,
  viewportWidth: number,
  target: ProductStagePose
): ProductStagePose {
  const p = clamp01(rawProgress);
  const isCompact = viewportWidth < 900;
  const isTablet = viewportWidth >= 900 && viewportWidth < 1180;

  // Responsive horizontal placement & scale
  const xFactor = isCompact ? 0.0 : isTablet ? 0.76 : 1.0;
  const mobileYOffset = isCompact ? -0.76 : 0.0;
  const scaleFactor = isCompact ? 0.66 : isTablet ? 0.88 : 1.0;

  // 1. Master assembly (anchored to the bottom cookie)
  target.assemblyX = sampleTrack(TRACK_ASSEMBLY_X, p) * xFactor;
  target.assemblyY = sampleTrack(TRACK_ASSEMBLY_Y, p) + mobileYOffset;
  target.assemblyZ = sampleTrack(TRACK_ASSEMBLY_Z, p);
  target.assemblyRotX = sampleTrack(TRACK_ASSEMBLY_ROT_X, p);
  target.assemblyRotY = sampleTrack(TRACK_ASSEMBLY_ROT_Y, p);
  target.assemblyRotZ = sampleTrack(TRACK_ASSEMBLY_ROT_Z, p);
  target.assemblyScale = sampleTrack(TRACK_ASSEMBLY_SCALE, p) * scaleFactor;

  // 2. Dark chocolate square entry (0.10 -> 0.40) and seated state (0.40 -> 1.0)
  const chocDropT = easeOutCubic((p - 0.11) / 0.27); // 0 at 0.11, 1 at 0.38
  target.chocolateVisible = p > 0.095;
  target.chocolateY = THREE.MathUtils.lerp(5.8, 0.33, chocDropT);
  target.chocolateX = THREE.MathUtils.lerp(0.65, 0.0, chocDropT);
  target.chocolateRotX = THREE.MathUtils.lerp(0.75, 0.0, chocDropT);
  target.chocolateRotY = THREE.MathUtils.lerp(-0.9, 0.48, chocDropT);
  target.chocolateRotZ = THREE.MathUtils.lerp(-0.55, 0.0, chocDropT);
  target.chocolateScale = THREE.MathUtils.lerp(0.84, 1.0, smoothstep(0.11, 0.25, p));

  // 3. Toasted marshmallow entry (0.41 -> 0.59) and physical compression (0.71 -> 0.82)
  const mallowDropT = easeOutCubic((p - 0.41) / 0.18); // 0 at 0.41, 1 at 0.59
  const compressT = smoothstep(0.7, 0.81, p);
  target.marshmallowVisible = p > 0.395;
  const seatedMallowY = THREE.MathUtils.lerp(0.95, 0.72, compressT);
  target.marshmallowY = THREE.MathUtils.lerp(5.9, seatedMallowY, mallowDropT);
  target.marshmallowX = THREE.MathUtils.lerp(-0.22, 0.0, mallowDropT);
  target.marshmallowRotX = THREE.MathUtils.lerp(-0.42, 0.0, mallowDropT);
  target.marshmallowRotY = THREE.MathUtils.lerp(-0.8, 0.22, mallowDropT);
  target.marshmallowRotZ = THREE.MathUtils.lerp(0.28, 0.0, mallowDropT);
  target.marshmallowScale = THREE.MathUtils.lerp(0.82, 1.0, smoothstep(0.41, 0.52, p));
  target.marshmallowCompression = compressT * 0.62;

  // 4. Top chocolate-chip cookie entry (0.58 -> 0.70 exploded hover -> 0.80 full press)
  const topEnterT = easeOutCubic((p - 0.58) / 0.14); // hovers above marshmallow at p=0.72
  const topPressT = smoothstep(0.69, 0.81, p); // presses down onto marshmallow
  target.topCookieVisible = p > 0.565;
  const hoverY = THREE.MathUtils.lerp(6.4, 2.02, topEnterT);
  target.topCookieY = THREE.MathUtils.lerp(hoverY, 1.15, topPressT);
  target.topCookieX = THREE.MathUtils.lerp(0.42, 0.0, topEnterT);
  target.topCookieRotX = THREE.MathUtils.lerp(0.88, 0.04, topEnterT) * (1 - topPressT);
  target.topCookieRotY = THREE.MathUtils.lerp(-1.2, 0.35, topEnterT);
  target.topCookieRotZ = THREE.MathUtils.lerp(-0.42, 0.02, topEnterT) * (1 - topPressT);
  target.topCookieScale = THREE.MathUtils.lerp(0.88, 0.99, smoothstep(0.58, 0.68, p));

  // 5. Ceramic stoneware plate glides in from below in Section 06 (0.83 -> 1.0)
  const plateT = easeOutCubic((p - 0.83) / 0.16);
  target.plateVisible = p > 0.815;
  target.plateX = target.assemblyX;
  target.plateY = THREE.MathUtils.lerp(-5.6, target.assemblyY - 0.33 * target.assemblyScale, plateT);
  target.plateZ = target.assemblyZ - 0.05;
  target.plateRotX = target.assemblyRotX;
  target.plateRotY = THREE.MathUtils.lerp(-0.45, 0.12, plateT);
  target.plateScale = 1.08 * scaleFactor;

  // 6. Crumbs appear delicately on the plate as the sandwich settles
  const crumbsT = smoothstep(0.89, 0.99, p);
  target.crumbsVisible = crumbsT > 0.01;
  target.crumbsScale = crumbsT;

  // 7. Dynamic hero soft shadow (shifts from wall drop-shadow behind upright cookie -> tabletop shadow beneath stack)
  const uprightShadowBlend = 1 - smoothstep(0.02, 0.18, p);
  const plateHideShadow = 1 - smoothstep(0.86, 0.96, p);
  target.heroShadowOpacity =
    (0.48 * uprightShadowBlend + 0.36 * (1 - uprightShadowBlend)) * plateHideShadow;
  target.heroShadowX = target.assemblyX + uprightShadowBlend * 0.26;
  target.heroShadowY =
    target.assemblyY -
    THREE.MathUtils.lerp(0.48 * target.assemblyScale, 0.24 * target.assemblyScale, uprightShadowBlend);
  target.heroShadowZ = target.assemblyZ - uprightShadowBlend * 0.65;
  target.heroShadowScale = THREE.MathUtils.lerp(3.4, 3.85, uprightShadowBlend) * scaleFactor;
  target.heroShadowRotX = THREE.MathUtils.lerp(-Math.PI / 2 + 0.24, 0.0, uprightShadowBlend);

  // 8. Subtle studio camera breathing/elevation shift
  target.cameraY = THREE.MathUtils.lerp(0.15, 0.42, smoothstep(0.05, 0.95, p));
  target.cameraZ = THREE.MathUtils.lerp(6.8, 7.25, smoothstep(0.75, 1.0, p));

  // 9. Decorative floating dark chocolate shards
  // Window A: Section 02 ("DARK AT HEART.", p ≈ 0.12..0.34)
  // Window B: Section 05 ("FEEL THE MELT.", p ≈ 0.72..0.90)
  const sec2Fade = smoothstep(0.08, 0.17, p) * (1 - smoothstep(0.28, 0.37, p));
  const sec5Fade = smoothstep(0.7, 0.78, p) * (1 - smoothstep(0.86, 0.93, p));
  const showShards = sec2Fade > 0.01 || sec5Fade > 0.01;

  // Shard 0: large upper-right angled chocolate bar peeking down in Sec 2 / far right in Sec 5
  const s0 = target.shards[0];
  s0.visible = showShards && !isCompact;
  if (sec2Fade >= sec5Fade) {
    s0.x = THREE.MathUtils.lerp(2.4, 1.65, sec2Fade);
    s0.y = THREE.MathUtils.lerp(4.4, 1.95, sec2Fade) - (p - 0.2) * 5.2;
    s0.z = -1.2;
    s0.rotX = 0.65 + p * 1.4;
    s0.rotY = -0.5 + p * 1.8;
    s0.rotZ = -0.35;
    s0.scale = 1.15 * sec2Fade;
  } else {
    s0.x = 3.55;
    s0.y = 0.65 + (0.8 - p) * 2.2;
    s0.z = -1.1;
    s0.rotX = 0.55;
    s0.rotY = -0.75 + p * 0.9;
    s0.rotZ = -0.45;
    s0.scale = 1.05 * sec5Fade;
  }

  // Shard 1: mid-right tilted square
  const s1 = target.shards[1];
  s1.visible = showShards && !isCompact;
  if (sec2Fade >= sec5Fade) {
    s1.x = 2.95;
    s1.y = 1.25 - (p - 0.2) * 7.0;
    s1.z = -0.6;
    s1.rotX = 0.9 - p * 2.2;
    s1.rotY = 0.8 + p * 1.4;
    s1.rotZ = 0.42;
    s1.scale = 0.85 * sec2Fade;
  } else {
    s1.x = 3.25;
    s1.y = -0.82 + (0.8 - p) * 1.8;
    s1.z = -0.9;
    s1.rotX = 0.32;
    s1.rotY = 0.45 + p * 0.6;
    s1.rotZ = 0.25;
    s1.scale = 0.9 * sec5Fade;
  }

  // Shard 2: smaller accent chocolate chunk
  const s2 = target.shards[2];
  s2.visible = sec2Fade > 0.01 && !isCompact;
  s2.x = 0.55;
  s2.y = 2.15 - (p - 0.2) * 8.5;
  s2.z = -0.8;
  s2.rotX = 1.1 + p * 2.6;
  s2.rotY = -0.9 - p * 1.5;
  s2.rotZ = 0.65;
  s2.scale = 0.72 * sec2Fade;

  return target;
}

export function createEmptyPose(): ProductStagePose {
  return {
    assemblyX: 1.58,
    assemblyY: 0.06,
    assemblyZ: 0.25,
    assemblyRotX: 1.44,
    assemblyRotY: 0.12,
    assemblyRotZ: -0.08,
    assemblyScale: 1.18,
    chocolateY: 5.8,
    chocolateX: 0.65,
    chocolateRotX: 0.75,
    chocolateRotY: -0.9,
    chocolateRotZ: -0.55,
    chocolateScale: 0.84,
    chocolateVisible: false,
    marshmallowY: 5.9,
    marshmallowX: -0.22,
    marshmallowRotX: -0.42,
    marshmallowRotY: -0.8,
    marshmallowRotZ: 0.28,
    marshmallowScale: 0.82,
    marshmallowCompression: 0,
    marshmallowVisible: false,
    topCookieY: 6.4,
    topCookieX: 0.42,
    topCookieRotX: 0.88,
    topCookieRotY: -1.2,
    topCookieRotZ: -0.42,
    topCookieScale: 0.88,
    topCookieVisible: false,
    plateX: 0.96,
    plateY: -5.6,
    plateZ: -0.05,
    plateRotX: 0.22,
    plateRotY: -0.45,
    plateScale: 1.08,
    plateVisible: false,
    crumbsScale: 0,
    crumbsVisible: false,
    heroShadowOpacity: 0.48,
    heroShadowX: 1.84,
    heroShadowY: -0.2,
    heroShadowZ: -0.4,
    heroShadowScale: 3.85,
    heroShadowRotX: 0,
    cameraY: 0.15,
    cameraZ: 6.8,
    shards: [
      { x: 2.4, y: 4.4, z: -1.2, rotX: 0, rotY: 0, rotZ: 0, scale: 0, visible: false },
      { x: 2.95, y: 1.25, z: -0.6, rotX: 0, rotY: 0, rotZ: 0, scale: 0, visible: false },
      { x: 0.55, y: 2.15, z: -0.8, rotX: 0, rotY: 0, rotZ: 0, scale: 0, visible: false },
    ],
  };
}
