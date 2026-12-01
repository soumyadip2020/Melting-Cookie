/**
 * Viscous Melted Chocolate Fluid Engine
 *
 * Combines an object-pooled viscous liquid particle simulation (ribbon anchors,
 * surface-tension dripping necks, gravity-accelerated teardrops, micro-satellites,
 * and radial click splashes) with a hardware-accelerated WebGL2 GLSL metaball
 * surface-normal shader (plus a crisp Canvas 2D glossy chocolate fallback).
 */

const MAX_BLOBS = 96;

const enum BlobKind {
  Ribbon = 0,
  DripBulb = 1,
  DripNeck = 2,
  Satellite = 3,
  Splash = 4,
}

interface ChocolateBlob {
  active: boolean;
  kind: BlobKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseRadius: number;
  radius: number;
  stretchY: number;
  age: number;
  maxAge: number;
  gravity: number;
  drag: number;
  // For DripBulb / DripNeck surface-tension coupling
  anchorX: number;
  anchorY: number;
  hangTime: number;
  detached: boolean;
  parentIndex: number;
}

function createBlob(): ChocolateBlob {
  return {
    active: false,
    kind: BlobKind.Ribbon,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    baseRadius: 6,
    radius: 0,
    stretchY: 1,
    age: 0,
    maxAge: 0.6,
    gravity: 0,
    drag: 0.94,
    anchorX: 0,
    anchorY: 0,
    hangTime: 0,
    detached: true,
    parentIndex: -1,
  };
}

const VERT_SRC = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](
  vec2(-1.0, -1.0),
  vec2( 3.0, -1.0),
  vec2(-1.0,  3.0)
);
void main() {
  gl_Position = vec4(POS[gl_VertexID], 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

#define MAX_BLOBS ${MAX_BLOBS}

uniform vec2 uResolution;
uniform int uCount;
// xy = CSS pixel position, z = radius (px), w = vertical stretch (>= 1.0)
uniform vec4 uBlobs[MAX_BLOBS];

out vec4 fragColor;

// Evaluates scalar metaball field + analytic 2D gradient at screen CSS position p
vec3 sampleField(vec2 p) {
  float f = 0.0;
  vec2 grad = vec2(0.0);

  for (int i = 0; i < MAX_BLOBS; i++) {
    if (i >= uCount) break;
    vec4 b = uBlobs[i];
    float r = b.z;
    if (r <= 0.15) continue;

    vec2 d = p - b.xy;
    float invStretch = 1.0 / max(1.0, b.w);
    // Elongate vertically into a teardrop bulb (wider at bottom, tapered at top)
    float taper = 1.0 + clamp(-d.y / (r * 3.0), -0.22, 0.34) * (b.w - 1.0);
    vec2 sd = vec2(d.x * taper, d.y * invStretch);

    float distSq = dot(sd, sd) + 1.25;
    float rSq = r * r;
    float contrib = rSq / distSq;
    f += contrib;

    // Analytic gradient for smooth 3D liquid surface normals
    float k = -2.0 * contrib / distSq;
    grad += vec2(k * sd.x * taper, k * sd.y * invStretch);
  }
  return vec3(f, grad);
}

void main() {
  // Convert gl_FragCoord (bottom-left) to CSS top-left pixel coordinates
  vec2 p = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);

  vec3 field = sampleField(p);
  float f = field.x;

  // Quick reject outside shadow + liquid envelope
  if (f < 0.34) {
    // Check offset shadow sample before discarding
    vec3 sh = sampleField(p - vec2(3.5, 5.5));
    if (sh.x < 0.62) discard;
    float shAlpha = smoothstep(0.62, 1.18, sh.x) * 0.24;
    fragColor = vec4(0.09, 0.035, 0.015, shAlpha);
    return;
  }

  // Soft directional drop shadow underneath the molten chocolate
  vec3 sh = sampleField(p - vec2(3.5, 5.5));
  float shadowAlpha = smoothstep(0.62, 1.16, sh.x) * 0.24;
  vec4 shadowCol = vec4(0.09, 0.035, 0.015, shadowAlpha);

  // Antialiased viscous liquid edge threshold
  float liquidMask = smoothstep(0.95, 1.06, f);
  if (liquidMask <= 0.001) {
    if (shadowAlpha <= 0.002) discard;
    fragColor = shadowCol;
    return;
  }

  // Reconstruct bulbous 3D liquid normal from analytic metaball gradient
  vec2 g = field.yz;
  float gLen = length(g);
  vec2 gDir = gLen > 0.0001 ? (-g / gLen) : vec2(0.0);

  // Smooth domed height profile across the ribbon / droplet cross-section
  float domeEdge = clamp(1.0 / max(1.0, f), 0.0, 1.0);
  float slope = pow(domeEdge, 0.72) * 0.94;
  float nz = sqrt(max(0.04, 1.0 - slope * slope));
  vec3 N = normalize(vec3(gDir.x * slope, -gDir.y * slope, nz));

  // Studio food photography lighting (upper-left key softbox + warm right bounce + rim)
  vec3 L1 = normalize(vec3(-0.56, 0.72, 0.78));
  vec3 L2 = normalize(vec3(0.62, -0.35, 0.70));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 H1 = normalize(L1 + V);
  vec3 H2 = normalize(L2 + V);

  float diff1 = max(0.0, dot(N, L1));
  float diff2 = max(0.0, dot(N, L2));
  float ndv = max(0.0, N.z);
  float fresnel = pow(1.0 - ndv, 2.5);

  // Rich melted 70% dark chocolate palette:
  // Deep velvety espresso interior + warm caramel-cocoa subsurface edge
  vec3 coreDark = vec3(0.11, 0.036, 0.012);
  vec3 midCocoa = vec3(0.32, 0.125, 0.045);
  vec3 warmEdge = vec3(0.56, 0.255, 0.105);

  vec3 albedo = mix(coreDark, midCocoa, smoothstep(0.08, 0.85, diff1));
  // Subtle warm subsurface translucency along thin necks & curved edges
  albedo = mix(albedo, warmEdge, fresnel * 0.58 + diff2 * 0.18);

  // Crisp glossy liquid specular ribbon (the signature melted-chocolate reflection stripe)
  float specBroad = pow(max(0.0, dot(N, H1)), 22.0) * 0.42;
  float specGloss = pow(max(0.0, dot(N, H1)), 96.0) * 1.15;
  float specSecondary = pow(max(0.0, dot(N, H2)), 40.0) * 0.22;

  vec3 highlightTint = vec3(1.0, 0.94, 0.86);
  vec3 warmSheen = vec3(0.92, 0.68, 0.46);

  // Subtle warm rim glow so molten chocolate remains unmistakable on dark chocolate sections
  vec3 rimGlow = vec3(0.68, 0.37, 0.18) * fresnel * 0.36;

  vec3 col = albedo + warmSheen * (specBroad + specSecondary) + highlightTint * specGloss + rimGlow;

  // Soft filmic tone map to keep highlights rich and creamy
  col = col / (1.0 + col * 0.28);

  // Composite liquid cleanly over its soft drop shadow
  float outA = liquidMask + shadowCol.a * (1.0 - liquidMask);
  vec3 outRGB = (col * liquidMask + shadowCol.rgb * shadowCol.a * (1.0 - liquidMask)) / max(0.0001, outA);

  fragColor = vec4(outRGB, outA);
}
`;

export interface ChocolateFluidRenderer {
  onPointerMove: (x: number, y: number, vx: number, vy: number, speed: number) => void;
  onClickSplash: (x: number, y: number) => void;
  resize: (width: number, height: number) => void;
  stepAndRender: (dt: number) => boolean;
  clear: () => void;
  dispose: () => void;
}

export function createChocolateFluidEngine(canvas: HTMLCanvasElement): ChocolateFluidRenderer {
  const pool: ChocolateBlob[] = Array.from({ length: MAX_BLOBS }, () => createBlob());
  const packedData = new Float32Array(MAX_BLOBS * 4);

  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  // Attempt WebGL2 metaball shader; fall back seamlessly to Canvas 2D glossy chocolate
  let gl: WebGL2RenderingContext | null = null;
  let program: WebGLProgram | null = null;
  let vao: WebGLVertexArrayObject | null = null;
  let uResolutionLoc: WebGLUniformLocation | null = null;
  let uCountLoc: WebGLUniformLocation | null = null;
  let uBlobsLoc: WebGLUniformLocation | null = null;
  let ctx2d: CanvasRenderingContext2D | null = null;
  let isSoftwareGl = false;

  try {
    const context = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      powerPreference: 'high-performance',
    });

    if (context) {
      const ext = context.getExtension('WEBGL_debug_renderer_info');
      const gpu = String(
        context.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : context.RENDERER) || ''
      );
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);

      const vs = context.createShader(context.VERTEX_SHADER);
      const fs = context.createShader(context.FRAGMENT_SHADER);
      const prog = context.createProgram();

      if (vs && fs && prog) {
        context.shaderSource(vs, VERT_SRC);
        context.compileShader(vs);
        context.shaderSource(fs, FRAG_SRC);
        context.compileShader(fs);

        if (
          context.getShaderParameter(vs, context.COMPILE_STATUS) &&
          context.getShaderParameter(fs, context.COMPILE_STATUS)
        ) {
          context.attachShader(prog, vs);
          context.attachShader(prog, fs);
          context.linkProgram(prog);

          if (context.getProgramParameter(prog, context.LINK_STATUS)) {
            gl = context;
            program = prog;
            vao = gl.createVertexArray();
            uResolutionLoc = gl.getUniformLocation(prog, 'uResolution');
            uCountLoc = gl.getUniformLocation(prog, 'uCount');
            uBlobsLoc = gl.getUniformLocation(prog, 'uBlobs');
          }
        }
        context.deleteShader(vs);
        context.deleteShader(fs);
      }
    }
  } catch {
    gl = null;
  }

  if (!gl) {
    ctx2d = canvas.getContext('2d');
  }

  // Cursor path emission state
  let hasLastPos = false;
  let lastEmitX = 0;
  let lastEmitY = 0;
  let distSinceDrip = 0;
  let nextDripThreshold = 34;
  let poolCursor = 0;

  const acquireBlob = (): { blob: ChocolateBlob; index: number } | null => {
    // 1. Prefer inactive slot
    for (let i = 0; i < MAX_BLOBS; i++) {
      const idx = (poolCursor + i) % MAX_BLOBS;
      if (!pool[idx].active) {
        poolCursor = (idx + 1) % MAX_BLOBS;
        return { blob: pool[idx], index: idx };
      }
    }
    // 2. Otherwise recycle oldest ribbon node so new strokes stay velvety smooth
    let oldestIdx = -1;
    let oldestRatio = -1;
    for (let i = 0; i < MAX_BLOBS; i++) {
      const b = pool[i];
      const ratio = b.age / Math.max(0.05, b.maxAge);
      if (ratio > oldestRatio) {
        oldestRatio = ratio;
        oldestIdx = i;
      }
    }
    if (oldestIdx >= 0) {
      return { blob: pool[oldestIdx], index: oldestIdx };
    }
    return null;
  };

  const spawnRibbonNode = (x: number, y: number, speed: number) => {
    const slot = acquireBlob();
    if (!slot) return;
    const b = slot.blob;
    const speedNorm = Math.min(1, speed / 1800);
    // Thicker luxurious ribbon at normal speeds, sleeker viscous stretch at high speeds
    const r = 7.4 - speedNorm * 2.2 + (Math.random() - 0.5) * 1.4;
    b.active = true;
    b.kind = BlobKind.Ribbon;
    b.x = x;
    b.y = y;
    b.vx = (Math.random() - 0.5) * 6;
    b.vy = 14 + Math.random() * 14; // gentle viscous sag
    b.baseRadius = Math.max(4.4, r);
    b.radius = b.baseRadius;
    b.stretchY = 1.0 + speedNorm * 0.15;
    b.age = 0;
    b.maxAge = 0.44 + Math.random() * 0.16;
    b.gravity = 42 + Math.random() * 24;
    b.drag = 0.92;
    b.anchorX = x;
    b.anchorY = y;
    b.hangTime = 0;
    b.detached = true;
    b.parentIndex = -1;
  };

  const spawnViscousDrip = (x: number, y: number, vx: number, speed: number) => {
    const bulbSlot = acquireBlob();
    if (!bulbSlot) return;

    const speedNorm = Math.min(1, speed / 1600);
    const bulb = bulbSlot.blob;
    const r = 4.6 + Math.random() * 3.4 + speedNorm * 0.8;

    bulb.active = true;
    bulb.kind = BlobKind.DripBulb;
    bulb.x = x + (Math.random() - 0.5) * 5;
    bulb.y = y + 3;
    // Retain only tiny fraction of horizontal cursor momentum so drips fall cleanly vertically
    bulb.vx = vx * 0.045 + (Math.random() - 0.5) * 12;
    bulb.vy = 22 + Math.random() * 28 + speedNorm * 26;
    bulb.baseRadius = r;
    bulb.radius = r * 0.72;
    bulb.stretchY = 1.15;
    bulb.age = 0;
    bulb.maxAge = 0.88 + Math.random() * 0.42;
    bulb.gravity = 540 + Math.random() * 220;
    bulb.drag = 0.985;
    bulb.anchorX = x;
    bulb.anchorY = y;
    bulb.hangTime = 0.16 + Math.random() * 0.15 + speedNorm * 0.08;
    bulb.detached = false;
    bulb.parentIndex = -1;

    // Companion viscous neck bridge blob that stretches between ribbon anchor and bulb
    // Creates the authentic hourglass dripping tendril via the metaball field before pinching off!
    const neckSlot = acquireBlob();
    if (neckSlot) {
      const neck = neckSlot.blob;
      neck.active = true;
      neck.kind = BlobKind.DripNeck;
      neck.x = x;
      neck.y = y + 2;
      neck.vx = 0;
      neck.vy = 0;
      neck.baseRadius = r * 0.62;
      neck.radius = neck.baseRadius;
      neck.stretchY = 1.55;
      neck.age = 0;
      neck.maxAge = bulb.hangTime + 0.16;
      neck.gravity = 0;
      neck.drag = 1;
      neck.anchorX = x;
      neck.anchorY = y;
      neck.hangTime = bulb.hangTime;
      neck.detached = false;
      neck.parentIndex = bulbSlot.index;
    }

    // Occasional tiny micro-satellite droplet flanking the drip (seen in reference panel 2 & 3)
    if (Math.random() < 0.42) {
      const satSlot = acquireBlob();
      if (satSlot) {
        const sat = satSlot.blob;
        sat.active = true;
        sat.kind = BlobKind.Satellite;
        sat.x = x + (Math.random() > 0.5 ? 1 : -1) * (8 + Math.random() * 11);
        sat.y = y + 6 + Math.random() * 10;
        sat.vx = (Math.random() - 0.5) * 18;
        sat.vy = 45 + Math.random() * 55;
        sat.baseRadius = 2.0 + Math.random() * 1.45;
        sat.radius = sat.baseRadius;
        sat.stretchY = 1.15;
        sat.age = 0;
        sat.maxAge = 0.52 + Math.random() * 0.28;
        sat.gravity = 480 + Math.random() * 140;
        sat.drag = 0.99;
        sat.anchorX = sat.x;
        sat.anchorY = sat.y;
        sat.hangTime = 0;
        sat.detached = true;
        sat.parentIndex = -1;
      }
    }
  };

  const onPointerMove = (x: number, y: number, vx: number, _vy: number, speed: number) => {
    if (!hasLastPos) {
      hasLastPos = true;
      lastEmitX = x;
      lastEmitY = y;
      return;
    }

    const dx = x - lastEmitX;
    const dy = y - lastEmitY;
    const dist = Math.hypot(dx, dy);
    if (dist < 2.2) return;

    // Interpolate ribbon nodes tightly enough so metaballs merge into a seamless glossy stream
    const stepSize = 8.5;
    const steps = Math.min(10, Math.max(1, Math.floor(dist / stepSize)));

    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const px = lastEmitX + dx * t;
      const py = lastEmitY + dy * t;
      spawnRibbonNode(px, py, speed);
    }

    distSinceDrip += dist;
    // Faster cursor motion spawns slightly more droplets & longer stretches
    const speedBoost = Math.min(18, speed * 0.011);
    if (distSinceDrip >= Math.max(18, nextDripThreshold - speedBoost)) {
      distSinceDrip = 0;
      nextDripThreshold = 30 + Math.random() * 28;
      spawnViscousDrip(x, y, vx, speed);
    }

    lastEmitX = x;
    lastEmitY = y;
  };

  const onClickSplash = (x: number, y: number) => {
    // Emit 6-8 small glossy melted chocolate droplets radially outward before gravity pulls them down
    const count = 6 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      const slot = acquireBlob();
      if (!slot) break;
      const b = slot.blob;
      const baseAngle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const impulse = 105 + Math.random() * 145;

      b.active = true;
      b.kind = BlobKind.Splash;
      b.x = x + Math.cos(baseAngle) * 4;
      b.y = y + Math.sin(baseAngle) * 4;
      b.vx = Math.cos(baseAngle) * impulse;
      b.vy = Math.sin(baseAngle) * impulse - 55; // lively upward pop before gravity curves it down
      b.baseRadius = 3.0 + Math.random() * 3.1;
      b.radius = b.baseRadius;
      b.stretchY = 1.0;
      b.age = 0;
      b.maxAge = 0.42 + Math.random() * 0.28;
      b.gravity = 760 + Math.random() * 180;
      b.drag = 0.94;
      b.anchorX = x;
      b.anchorY = y;
      b.hangTime = 0;
      b.detached = true;
      b.parentIndex = -1;
    }
  };

  const resize = (w: number, h: number) => {
    width = Math.max(1, w);
    height = Math.max(1, h);
    // Keep software WebGL crisp & fast at 1x, hardware GPU up to 1.5x (metaball shader is super smooth)
    dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    if (gl) {
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
  };

  const clear = () => {
    if (gl) {
      gl.disable(gl.SCISSOR_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    } else if (ctx2d) {
      ctx2d.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const renderCanvas2DFallback = (activeCount: number) => {
    if (!ctx2d) return;
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx2d.clearRect(0, 0, width, height);

    for (let i = 0; i < activeCount; i++) {
      const idx = i * 4;
      const bx = packedData[idx];
      const by = packedData[idx + 1];
      const br = packedData[idx + 2];
      const stretch = packedData[idx + 3];
      if (br < 0.5) continue;

      ctx2d.save();
      ctx2d.translate(bx, by);
      ctx2d.scale(1, stretch);

      // Soft drop shadow
      ctx2d.beginPath();
      ctx2d.arc(2.2, 3.2 / stretch, br * 1.04, 0, Math.PI * 2);
      ctx2d.fillStyle = 'rgba(22, 9, 4, 0.22)';
      ctx2d.fill();

      // Glossy melted chocolate radial gradient
      const grad = ctx2d.createRadialGradient(-br * 0.3, -br * 0.32, br * 0.1, 0, 0, br);
      grad.addColorStop(0.0, '#6E3416');
      grad.addColorStop(0.55, '#351407');
      grad.addColorStop(1.0, '#1D0903');

      ctx2d.beginPath();
      ctx2d.arc(0, 0, br, 0, Math.PI * 2);
      ctx2d.fillStyle = grad;
      ctx2d.fill();

      // Specular droplet glint
      ctx2d.beginPath();
      ctx2d.ellipse(-br * 0.28, -br * 0.3, br * 0.28, br * 0.16, -0.5, 0, Math.PI * 2);
      ctx2d.fillStyle = 'rgba(255, 243, 228, 0.65)';
      ctx2d.fill();

      ctx2d.restore();
    }
  };

  let hadPixelsLastFrame = false;

  const stepAndRender = (dt: number): boolean => {
    const clampedDt = Math.min(0.033, Math.max(0.001, dt));
    let activeCount = 0;

    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;

    // 1. Advance viscous fluid physics for all active pooled blobs
    for (let i = 0; i < MAX_BLOBS; i++) {
      const b = pool[i];
      if (!b.active) continue;

      b.age += clampedDt;
      if (b.age >= b.maxAge || b.y > height + 90) {
        b.active = false;
        continue;
      }

      const life = b.age / b.maxAge;

      if (b.kind === BlobKind.Ribbon) {
        b.vy += b.gravity * clampedDt;
        b.vx *= Math.pow(b.drag, clampedDt * 60);
        b.vy *= Math.pow(b.drag, clampedDt * 60);
        b.x += b.vx * clampedDt;
        b.y += b.vy * clampedDt;
        // Smooth organic taper as melted ribbon absorbs/dissolves
        const fadeOut = life < 0.25 ? 1.0 : 1.0 - (life - 0.25) / 0.75;
        b.radius = b.baseRadius * Math.pow(Math.max(0, fadeOut), 0.78);
      } else if (b.kind === BlobKind.DripBulb) {
        if (!b.detached && b.age < b.hangTime) {
          // Phase A: Surface-tension hanging phase — thick chocolate swells & sags slowly
          const hangProgress = b.age / b.hangTime;
          b.vy += b.gravity * (0.14 + 0.55 * hangProgress * hangProgress) * clampedDt;
          b.vx *= Math.pow(0.86, clampedDt * 60);
          b.x += b.vx * clampedDt;
          b.y += b.vy * clampedDt;
          b.radius = b.baseRadius * (0.76 + 0.34 * hangProgress);
          b.stretchY = 1.15 + 0.58 * hangProgress;
        } else {
          // Phase B: Pinched off — free gravity fall with natural vertical elongation
          b.detached = true;
          b.vy += b.gravity * clampedDt;
          b.vx *= Math.pow(b.drag, clampedDt * 60);
          b.x += b.vx * clampedDt;
          b.y += b.vy * clampedDt;

          const speedStretch = Math.min(0.85, Math.abs(b.vy) / 520);
          b.stretchY = 1.18 + speedStretch;
          const fadeOut = life < 0.58 ? 1.0 : 1.0 - (life - 0.58) / 0.42;
          b.radius = b.baseRadius * Math.max(0, fadeOut);
        }
      } else if (b.kind === BlobKind.DripNeck) {
        const parent = b.parentIndex >= 0 ? pool[b.parentIndex] : null;
        if (!parent || !parent.active) {
          b.active = false;
          continue;
        }
        // Stay midway between ribbon anchor and hanging bulb, thinning smoothly until pinch-off
        const stretchDist = Math.max(0, parent.y - b.anchorY);
        b.x = b.anchorX * 0.45 + parent.x * 0.55;
        b.y = b.anchorY + stretchDist * 0.46;
        const neckRatio = Math.min(1, b.age / Math.max(0.08, b.hangTime));
        // Thin out dramatically right as bulb pinches free
        const thin = Math.max(0, 1.0 - Math.pow(neckRatio, 1.35));
        b.radius = b.baseRadius * thin;
        b.stretchY = Math.min(2.6, 1.35 + stretchDist * 0.045);
        if (b.radius < 0.7) {
          b.active = false;
          continue;
        }
      } else if (b.kind === BlobKind.Satellite || b.kind === BlobKind.Splash) {
        b.vy += b.gravity * clampedDt;
        b.vx *= Math.pow(b.drag, clampedDt * 60);
        b.x += b.vx * clampedDt;
        b.y += b.vy * clampedDt;
        b.stretchY = 1.0 + Math.min(0.65, Math.max(0, b.vy) / 480);
        const fadeOut = life < 0.42 ? 1.0 : 1.0 - (life - 0.42) / 0.58;
        b.radius = b.baseRadius * Math.max(0, fadeOut);
      }

      if (b.radius < 0.35) {
        b.active = false;
        continue;
      }

      // Pack into uniform buffer (in physical pixel coordinates for WebGL2, CSS px for 2D)
      const scaleCoord = gl ? dpr : 1;
      const outIdx = activeCount * 4;
      packedData[outIdx] = b.x * scaleCoord;
      packedData[outIdx + 1] = b.y * scaleCoord;
      packedData[outIdx + 2] = b.radius * scaleCoord;
      packedData[outIdx + 3] = b.stretchY;
      activeCount++;

      // Expand dirty bounding box in CSS pixels for fast GPU scissoring
      const padX = b.radius * 3.8 + 14;
      const padY = b.radius * b.stretchY * 3.8 + 18;
      if (b.x - padX < minX) minX = b.x - padX;
      if (b.y - padY < minY) minY = b.y - padY;
      if (b.x + padX > maxX) maxX = b.x + padX;
      if (b.y + padY > maxY) maxY = b.y + padY;
    }

    // 2. Render frame (skip completely when nothing is active and canvas is already clean)
    if (activeCount === 0) {
      if (hadPixelsLastFrame) {
        clear();
        hadPixelsLastFrame = false;
      }
      return false;
    }

    hadPixelsLastFrame = true;

    if (gl && program && vao) {
      gl.disable(gl.SCISSOR_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      // Restrict fragment shader evaluation strictly to the tight active liquid envelope
      const sx = Math.max(0, Math.floor(minX * dpr));
      const syTop = Math.max(0, Math.floor(minY * dpr));
      const ex = Math.min(canvas.width, Math.ceil(maxX * dpr));
      const eyTop = Math.min(canvas.height, Math.ceil(maxY * dpr));
      const sw = ex - sx;
      const sh = eyTop - syTop;

      if (sw > 0 && sh > 0) {
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(sx, canvas.height - eyTop, sw, sh);

        gl.useProgram(program);
        gl.bindVertexArray(vao);
        gl.uniform2f(uResolutionLoc, canvas.width, canvas.height);
        gl.uniform1i(uCountLoc, activeCount);
        gl.uniform4fv(uBlobsLoc, packedData);

        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.disable(gl.SCISSOR_TEST);
      }
    } else {
      renderCanvas2DFallback(activeCount);
    }

    return true;
  };

  resize(width, height);

  return {
    onPointerMove,
    onClickSplash,
    resize,
    stepAndRender,
    clear,
    dispose: () => {
      if (gl) {
        if (program) gl.deleteProgram(program);
        if (vao) gl.deleteVertexArray(vao);
      }
    },
  };
}
