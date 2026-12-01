/**
 * Procedurally ray-shades a photorealistic 3D Hershey's Kiss-style dark chocolate chip
 * into a 256x256 transparent high-DPI sprite canvas.
 *
 * Uses analytic 3D surface revolution with a gently curved pointed tip, cocoa-butter
 * micro-bump grain, dual studio softbox specular reflections, warm subsurface rim lighting
 * (so it reads cleanly over cream, caramel, and dark chocolate sections), and a soft shadow.
 */

function hash2(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number): number {
  let v = 0;
  let a = 0.5;
  let f = 1;
  for (let i = 0; i < 4; i++) {
    v += a * smoothNoise(x * f, y * f);
    f *= 2.08;
    a *= 0.5;
  }
  return v;
}

/**
 * Signed distance field of a realistic Hershey's Kiss / artisan chocolate chip
 * in local 3D space (y in [-0.72, 0.88], wide pillowed base, concave conical waist,
 * softly curved pointed teardrop tip).
 */
function chipSDF(px: number, py: number, pz: number): number {
  // Subtle organic curve of the pointed tip toward -X (classic dropped chocolate-chip swirl)
  const tipFactor = Math.max(0, (py + 0.15) / 1.05);
  const bendX = -0.14 * tipFactor * tipFactor * tipFactor;
  const bendZ = 0.05 * tipFactor * tipFactor;

  const x = px - bendX;
  const z = pz - bendZ;
  const r = Math.sqrt(x * x + z * z);

  // Normalized vertical height t in [0, 1] from base (-0.64) to tip (+0.82)
  const yBottom = -0.64;
  const yTop = 0.82;
  const t = Math.max(0, Math.min(1, (py - yBottom) / (yTop - yBottom)));

  // Hershey's Kiss radial profile:
  // - Rounded bulbous cushion at bottom (t: 0..0.28)
  // - Smooth concave conical sweep up to a soft pointed tip (t: 0.28..1.0)
  const baseBulge = Math.sin(Math.min(1, t / 0.24) * Math.PI * 0.5);
  const coneSweep = Math.pow(Math.max(0, 1 - t), 1.32);
  const kissWaist = 0.74 * baseBulge * (0.28 + 0.72 * coneSweep) + 0.14 * Math.pow(1 - t, 0.55) * baseBulge;

  // Gentle organic asymmetry around azimuth so it looks artisanally molded, never sterile CAD
  const angle = Math.atan2(z, x);
  const organic = 1.0 + 0.025 * Math.sin(angle * 3.0 + 0.7) + 0.015 * Math.cos(angle * 5.0 - 1.1);
  const targetRadius = kissWaist * organic;

  // Distance to revolved body with smooth rounded caps
  const dr = r - targetRadius;
  let dy = 0;
  if (py < yBottom) dy = yBottom - py;
  else if (py > yTop) dy = py - yTop;

  let d: number;
  if (dy > 0) {
    d = Math.sqrt(Math.max(0, dr) * Math.max(0, dr) + dy * dy);
  } else {
    // Approximate signed distance with slight Lipschitz safety factor
    const capDist = Math.min(py - yBottom, yTop - py);
    d = Math.max(dr * 0.76, -capDist);
  }

  // Smooth tip & base rounding
  return d - 0.055;
}

function estimateNormal(x: number, y: number, z: number): [number, number, number] {
  const e = 0.0045;
  const nx = chipSDF(x + e, y, z) - chipSDF(x - e, y, z);
  const ny = chipSDF(x, y + e, z) - chipSDF(x, y - e, z);
  const nz = chipSDF(x, y, z + e) - chipSDF(x, y, z - e);
  const len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
  return [nx / len, ny / len, nz / len];
}

function dot3(ax: number, ay: number, az: number, bx: number, by: number, bz: number): number {
  return ax * bx + ay * by + az * bz;
}

function normalize3(x: number, y: number, z: number): [number, number, number] {
  const l = Math.sqrt(x * x + y * y + z * z) || 1;
  return [x / l, y / l, z / l];
}

export function createChocolateChipSpriteDataUrl(size = 192): string {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D context for chocolate chip sprite');
  }

  const img = ctx.createImageData(size, size);
  const data = img.data;

  // Camera slightly elevated looking at the chocolate chip at a flattering 3/4 food-photo tilt
  const tiltX = -0.34; // slight downward look onto chip
  const tiltZ = 0.24; // slight pointer lean toward top-left
  const cosX = Math.cos(tiltX);
  const sinX = Math.sin(tiltX);
  const cosZ = Math.cos(tiltZ);
  const sinZ = Math.sin(tiltZ);

  // Studio 3-point food lighting directions
  const keyDir = normalize3(-0.58, 0.72, 0.78);
  const fillDir = normalize3(0.75, 0.25, 0.55);
  const rimDir = normalize3(-0.35, 0.65, -0.68);
  const viewDir: [number, number, number] = [0, 0, 1];

  // Half-vectors for crisp Blinn-Phong studio softbox highlights
  const halfKey = normalize3(keyDir[0] + viewDir[0], keyDir[1] + viewDir[1], keyDir[2] + viewDir[2]);
  const halfFill = normalize3(fillDir[0] + viewDir[0], fillDir[1] + viewDir[1], fillDir[2] + viewDir[2]);

  const toLocal = (wx: number, wy: number, wz: number): [number, number, number] => {
    // Rotate Z then X
    const rx = wx * cosZ - wy * sinZ;
    const ry = wx * sinZ + wy * cosZ;
    const ry2 = ry * cosX - wz * sinX;
    const rz2 = ry * sinX + wz * cosX;
    return [rx, ry2, rz2];
  };

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      // Normalized screen coordinates in [-1.18, 1.18], Y-up
      const u = ((px + 0.5) / size) * 2.36 - 1.18;
      const v = 1.12 - ((py + 0.5) / size) * 2.36;

      // Raymarch orthographic-perspective hybrid ray along -Z
      let t = 0.0;
      const rayStartZ = 2.1;
      let hit = false;
      let minDist = 999;

      for (let step = 0; step < 36; step++) {
        const wz = rayStartZ - t;
        const [lx, ly, lz] = toLocal(u, v, wz);
        const d = chipSDF(lx, ly, lz);
        if (d < minDist) minDist = d;
        if (d < 0.0028) {
          hit = true;
          break;
        }
        t += Math.max(0.015, d * 0.85);
        if (t > 4.2) break;
      }

      const idx = (py * size + px) * 4;

      if (hit) {
        const wz = rayStartZ - t;
        const [lx, ly, lz] = toLocal(u, v, wz);
        let [nx, ny, nz] = estimateNormal(lx, ly, lz);

        // Rotate normal back into world/view space
        const ny1 = ny * cosX + nz * sinX;
        const nz1 = -ny * sinX + nz * cosX;
        const wxN = nx * cosZ + ny1 * sinZ;
        const wyN = -nx * sinZ + ny1 * cosZ;
        const wzN = nz1;

        // Subtle artisan cocoa-butter micro-bump texture (visible in reference close-up)
        const grain1 = fbm(lx * 13.5 + 4.2, ly * 13.5 + lz * 8.1);
        const grain2 = smoothNoise(lx * 38.0 - lz * 19.0, ly * 38.0 + 9.3);
        const bump = (grain1 - 0.5) * 0.12 + (grain2 - 0.5) * 0.05;

        const [fnx, fny, fnz] = normalize3(
          wxN + bump * 0.75,
          wyN + (grain2 - 0.5) * 0.08,
          wzN
        );

        const ndlKey = Math.max(0, dot3(fnx, fny, fnz, keyDir[0], keyDir[1], keyDir[2]));
        const ndlFill = Math.max(0, dot3(fnx, fny, fnz, fillDir[0], fillDir[1], fillDir[2]));
        const ndlRim = Math.max(0, dot3(fnx, fny, fnz, rimDir[0], rimDir[1], rimDir[2]));
        const ndv = Math.max(0, fnz);
        const fresnel = Math.pow(1 - ndv, 2.6);

        // Dual specular: broad tempered-chocolate satin sheen + crisp glossy highlight
        const ndhKey = Math.max(0, dot3(fnx, fny, fnz, halfKey[0], halfKey[1], halfKey[2]));
        const ndhFill = Math.max(0, dot3(fnx, fny, fnz, halfFill[0], halfFill[1], halfFill[2]));
        const specBroad = Math.pow(ndhKey, 18) * 0.42;
        const specSharp = Math.pow(ndhKey, 74) * 0.88;
        const specFill = Math.pow(ndhFill, 26) * 0.16;

        // Rich tempered dark chocolate base color with slight warm milk-cocoa mottling
        const mottle = 0.92 + grain1 * 0.16;
        const baseR = 0.245 * mottle;
        const baseG = 0.105 * mottle;
        const baseB = 0.048 * mottle;

        // Ambient occlusion near bottom underside
        const ao = 0.58 + 0.42 * Math.max(0, Math.min(1, (ly + 0.7) / 1.1));

        // Diffuse + warm bounce + subtle cocoa Fresnel rim (ensures legibility on dark chocolate sections)
        let r =
          baseR * (0.28 + ndlKey * 1.12 + ndlFill * 0.34) * ao +
          0.11 * fresnel * (0.4 + 0.6 * ndlRim) +
          (specBroad + specFill) * 0.86 +
          specSharp * 1.02;
        let g =
          baseG * (0.25 + ndlKey * 1.06 + ndlFill * 0.32) * ao +
          0.068 * fresnel * (0.4 + 0.6 * ndlRim) +
          (specBroad + specFill) * 0.68 +
          specSharp * 0.92;
        let b =
          baseB * (0.24 + ndlKey * 0.98 + ndlFill * 0.3) * ao +
          0.042 * fresnel * (0.4 + 0.6 * ndlRim) +
          (specBroad + specFill) * 0.54 +
          specSharp * 0.82;

        // Filmic soft tone curve
        r = r / (1 + r * 0.42);
        g = g / (1 + g * 0.42);
        b = b / (1 + b * 0.42);

        // Soft edge anti-aliasing
        const edgeAlpha = Math.max(0, Math.min(1, ndv * 4.5));

        data[idx] = Math.round(Math.pow(Math.min(1, r), 1 / 2.15) * 255);
        data[idx + 1] = Math.round(Math.pow(Math.min(1, g), 1 / 2.15) * 255);
        data[idx + 2] = Math.round(Math.pow(Math.min(1, b), 1 / 2.15) * 255);
        data[idx + 3] = Math.round(edgeAlpha * 255);
      } else {
        // Soft natural contact drop shadow tucked just under-right of the chocolate chip
        const sx = (u - 0.14) / 0.74;
        const sy = (v + 0.56) / 0.36;
        const sDist = Math.sqrt(sx * sx + sy * sy);
        const shadowAlpha = sDist < 1.15 ? Math.pow(Math.max(0, 1 - sDist / 1.15), 2.2) * 0.36 : 0;

        // Subtle outer anti-aliased fringe if ray grazed silhouette
        const fringe = minDist < 0.022 ? Math.max(0, 1 - minDist / 0.022) * 0.55 : 0;
        const alpha = Math.max(shadowAlpha, fringe);

        if (alpha > 0.004) {
          data[idx] = 28;
          data[idx + 1] = 12;
          data[idx + 2] = 6;
          data[idx + 3] = Math.round(alpha * 255);
        }
      }
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}
