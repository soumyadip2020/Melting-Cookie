import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createProductTextureLibrary } from '../three/proceduralTextures';
import { createCookieCrumbs, createCookieModel } from '../three/models/CookieModel';
import {
  createFloatingChocolateShards,
  createHeroChocolateModel,
} from '../three/models/ChocolateModel';
import { createMarshmallowModel } from '../three/models/MarshmallowModel';
import { createPlateModel } from '../three/models/PlateModel';
import { createEmptyPose, evaluateProductPose } from '../three/animationTimeline';
import { useSmoothScroll } from './SmoothScrollProvider';

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function ProductScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const { scrollProgressRef, reducedMotion } = useSmoothScroll();
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Verify WebGL support cleanly before initializing
    const probe = document.createElement('canvas');
    const hasWebGL = Boolean(probe.getContext('webgl2') || probe.getContext('webgl'));
    if (!hasWebGL) {
      setWebglUnavailable(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Studio environment reflection map via RoomEnvironment (same across GPU & software GL)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.62;
    pmremGenerator.dispose();

    // Camera configured for luxury tabletop food-photography perspective (34mm-equivalent)
    const camera = new THREE.PerspectiveCamera(
      34,
      window.innerWidth / window.innerHeight,
      0.1,
      40
    );
    camera.position.set(0, 0.15, 6.8);

    // Warm/cool 3-point editorial food photography lighting rig
    const hemiLight = new THREE.HemisphereLight(0xfff7ec, 0x5c341d, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.55);
    keyLight.position.set(-4.2, 6.8, 5.4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -5.5;
    keyLight.shadow.camera.right = 5.5;
    keyLight.shadow.camera.top = 5.5;
    keyLight.shadow.camera.bottom = -5.5;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.radius = 3.5;
    scene.add(keyLight);

    // Subtle cool-cream fill light from lower right to reveal chocolate & cookie crumb textures
    const fillLight = new THREE.DirectionalLight(0xf3e4d0, 0.85);
    fillLight.position.set(5.2, 1.8, 4.0);
    scene.add(fillLight);

    // Warm rim backlight to carve glowing silhouette on dark chocolate sections
    const rimLight = new THREE.DirectionalLight(0xffdfb8, 1.35);
    rimLight.position.set(1.8, 4.5, -5.2);
    scene.add(rimLight);

    // Build procedural PBR textures & composite 3D hero models
    const textures = createProductTextureLibrary(renderer.capabilities.getMaxAnisotropy());
    const bottomCookie = createCookieModel(textures, 'bottom');
    const topCookie = createCookieModel(textures, 'top');
    const heroChocolate = createHeroChocolateModel(textures);
    const floatingShards = createFloatingChocolateShards(textures);
    const marshmallow = createMarshmallowModel(textures);
    const plate = createPlateModel(textures);
    const crumbs = createCookieCrumbs(textures);

    // Master continuous assembly group (bottom cookie is the continuous physical anchor)
    const assemblyGroup = new THREE.Group();
    assemblyGroup.add(bottomCookie.group);
    assemblyGroup.add(heroChocolate.group);
    assemblyGroup.add(marshmallow.group);
    assemblyGroup.add(topCookie.group);
    scene.add(assemblyGroup);

    // Ceramic plate + crumbs group
    const plateRoot = new THREE.Group();
    plateRoot.add(plate.group);
    crumbs.group.position.y = 0.12;
    plateRoot.add(crumbs.group);
    scene.add(plateRoot);

    // Floating background chocolate shards (Sections 02 & 05)
    scene.add(floatingShards.group);

    // Soft directional contact shadow plane that tracks the hero product
    const shadowGeo = new THREE.PlaneGeometry(1, 1);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    const heroShadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    scene.add(heroShadowMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Mutable animation state (zero allocations per frame)
    const pose = createEmptyPose();
    let smoothedProgress = scrollProgressRef.current;
    let pointerX = 0;
    let pointerY = 0;
    let dampedPointerX = 0;
    let dampedPointerY = 0;
    let viewportWidth = window.innerWidth;
    let viewportHeight = window.innerHeight;
    let contextLost = false;
    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let idleClock = 0;

    // On-demand render scheduler with software-WebGL afterDraw pacing
    let renderBusy = false;
    let renderDirty = false;
    let animating = false;

    const applyPoseToScene = (
      progress: number,
      timeSec: number,
      px: number,
      py: number
    ) => {
      evaluateProductPose(progress, viewportWidth, pose);

      const floatAmp = reducedMotionRef.current ? 0 : 1;
      const idleBob = Math.sin(timeSec * 1.45) * 0.032 * floatAmp * (1 - Math.max(0, (progress - 0.88) / 0.12));
      const idleSway = Math.cos(timeSec * 1.1) * 0.022 * floatAmp;

      // Apply master assembly transforms
      assemblyGroup.position.set(pose.assemblyX, pose.assemblyY + idleBob, pose.assemblyZ);
      assemblyGroup.rotation.set(
        pose.assemblyRotX + py * 0.065 * floatAmp,
        pose.assemblyRotY + idleSway + px * 0.11 * floatAmp,
        pose.assemblyRotZ
      );
      assemblyGroup.scale.setScalar(pose.assemblyScale);

      // Chocolate square
      heroChocolate.group.visible = pose.chocolateVisible;
      heroChocolate.group.position.set(pose.chocolateX, pose.chocolateY, 0);
      heroChocolate.group.rotation.set(
        pose.chocolateRotX,
        pose.chocolateRotY,
        pose.chocolateRotZ
      );
      heroChocolate.group.scale.setScalar(pose.chocolateScale);

      // Marshmallow + physical compression morph
      marshmallow.group.visible = pose.marshmallowVisible;
      marshmallow.group.position.set(pose.marshmallowX, pose.marshmallowY, 0);
      marshmallow.group.rotation.set(
        pose.marshmallowRotX,
        pose.marshmallowRotY,
        pose.marshmallowRotZ
      );
      marshmallow.group.scale.setScalar(pose.marshmallowScale);
      marshmallow.applyCompression(pose.marshmallowCompression);

      // Top cookie
      topCookie.group.visible = pose.topCookieVisible;
      topCookie.group.position.set(pose.topCookieX, pose.topCookieY, 0);
      topCookie.group.rotation.set(
        pose.topCookieRotX,
        pose.topCookieRotY,
        pose.topCookieRotZ
      );
      topCookie.group.scale.setScalar(pose.topCookieScale);

      // Ceramic plate & crumbs
      plateRoot.visible = pose.plateVisible;
      plateRoot.position.set(pose.plateX, pose.plateY, pose.plateZ);
      plateRoot.rotation.set(pose.plateRotX, pose.plateRotY, 0);
      plateRoot.scale.setScalar(pose.plateScale);

      crumbs.group.visible = pose.crumbsVisible;
      crumbs.group.scale.setScalar(pose.crumbsScale);

      // Floating chocolate shards
      for (let i = 0; i < floatingShards.shards.length; i++) {
        const shardMesh = floatingShards.shards[i];
        const sp = pose.shards[i];
        shardMesh.visible = sp.visible;
        if (sp.visible) {
          shardMesh.position.set(sp.x, sp.y + idleBob * (1.2 + i * 0.3), sp.z);
          shardMesh.rotation.set(sp.rotX, sp.rotY + idleSway * 1.6, sp.rotZ);
          shardMesh.scale.setScalar(sp.scale);
        }
      }

      // Dynamic shadow plane
      heroShadowMesh.visible = pose.heroShadowOpacity > 0.01;
      heroShadowMesh.position.set(pose.heroShadowX, pose.heroShadowY, pose.heroShadowZ);
      heroShadowMesh.rotation.set(pose.heroShadowRotX, 0, 0);
      heroShadowMesh.scale.setScalar(pose.heroShadowScale);
      shadowMat.opacity = pose.heroShadowOpacity;

      // Camera subtle parallax & elevation
      camera.position.set(
        px * 0.14 * floatAmp,
        pose.cameraY - py * 0.08 * floatAmp,
        pose.cameraZ
      );
      camera.lookAt(0, -0.08, 0);
    };

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const renderFrame = () => {
      if (disposed || contextLost) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      idleClock += dt;

      const targetProgress = scrollProgressRef.current;
      if (reducedMotionRef.current || isSoftwareGl) {
        smoothedProgress = targetProgress;
        dampedPointerX = 0;
        dampedPointerY = 0;
      } else {
        // Silky-smooth exponential damping that stops promptly once scroll settles
        smoothedProgress = THREE.MathUtils.damp(smoothedProgress, targetProgress, 11, dt);
        dampedPointerX = THREE.MathUtils.damp(dampedPointerX, pointerX, 5, dt);
        dampedPointerY = THREE.MathUtils.damp(dampedPointerY, pointerY, 5, dt);
      }

      applyPoseToScene(smoothedProgress, idleClock, dampedPointerX, dampedPointerY);
      renderer.render(scene, camera);

      const progressSettled = Math.abs(smoothedProgress - targetProgress) < 0.00035;
      const pointerSettled =
        Math.abs(dampedPointerX - pointerX) < 0.002 &&
        Math.abs(dampedPointerY - pointerY) < 0.002;

      if (isSoftwareGl) {
        // Software WebGL: render on demand cleanly with afterDraw pacing
        afterDraw(() => {
          renderBusy = false;
          if (renderDirty || !progressSettled) {
            renderDirty = false;
            scheduleRender();
          }
        });
      } else {
        // Hardware GPU: stay active during smooth scroll or gentle idle float (60fps)
        if (!reducedMotionRef.current || !progressSettled || !pointerSettled) {
          frameId = requestAnimationFrame(renderFrame);
        } else {
          animating = false;
        }
      }
    };

    function scheduleRender() {
      if (disposed || contextLost) return;
      if (isSoftwareGl) {
        if (renderBusy) {
          renderDirty = true;
          return;
        }
        renderBusy = true;
        frameId = requestAnimationFrame(renderFrame);
      } else {
        if (!animating) {
          animating = true;
          lastTime = performance.now();
          frameId = requestAnimationFrame(renderFrame);
        }
      }
    }

    // Listen to scroll & pointer & resize events
    const onScroll = () => scheduleRender();
    const onPointerMove = (e: PointerEvent) => {
      if (isSoftwareGl || reducedMotionRef.current) return;
      pointerX = (e.clientX / Math.max(1, viewportWidth) - 0.5) * 2;
      pointerY = (e.clientY / Math.max(1, viewportHeight) - 0.5) * 2;
      scheduleRender();
    };
    const onResize = () => {
      viewportWidth = window.innerWidth;
      viewportHeight = window.innerHeight;
      camera.aspect = viewportWidth / Math.max(1, viewportHeight);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(viewportWidth, viewportHeight);
      scheduleRender();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
      scheduleRender();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Trigger initial render immediately so hero cookie appears with zero delay
    scheduleRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      bottomCookie.dispose();
      topCookie.dispose();
      heroChocolate.dispose();
      floatingShards.dispose();
      marshmallow.dispose();
      plate.dispose();
      crumbs.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      textures.dispose();
      envRT.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  if (webglUnavailable) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-20 flex items-center justify-end pr-[10vw]"
      >
        <div className="w-72 h-72 rounded-full bg-gradient-to-br from-[#D69852] via-[#B87333] to-[#6E3B16] shadow-2xl border-4 border-[#8A4F20]/40" />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-20 overflow-hidden"
    />
  );
}
