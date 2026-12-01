import { useEffect, useRef, useState } from 'react';
import { createChocolateChipSpriteDataUrl } from '../cursor/chocolateChipSprite';
import {
  createChocolateFluidEngine,
  type ChocolateFluidRenderer,
} from '../cursor/chocolateFluidEngine';

const INTERACTIVE_SELECTOR =
  'a, button, input, select, textarea, label, [role="button"], [role="tab"], [data-clickable]';

function shouldEnableCustomCursor(): boolean {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  // Disable on touch-primary / coarse-pointer devices
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const hoverCapable = window.matchMedia('(hover: hover)').matches;
  return finePointer && hoverCapable;
}

export function ChocolateCursor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chipWrapRef = useRef<HTMLDivElement | null>(null);
  const chipImgRef = useRef<HTMLImageElement | null>(null);

  const [enabled, setEnabled] = useState(false);
  const [spriteUrl, setSpriteUrl] = useState<string | null>(null);

  // Detect fine pointer + reduced-motion preference dynamically
  useEffect(() => {
    const updateCapability = () => {
      setEnabled(shouldEnableCustomCursor());
    };

    updateCapability();

    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointerMq = window.matchMedia('(pointer: fine)');
    const onTouchStart = () => setEnabled(false);

    reducedMq.addEventListener('change', updateCapability);
    pointerMq.addEventListener('change', updateCapability);
    window.addEventListener('touchstart', onTouchStart, { passive: true, once: true });

    return () => {
      reducedMq.removeEventListener('change', updateCapability);
      pointerMq.removeEventListener('change', updateCapability);
      window.removeEventListener('touchstart', onTouchStart);
    };
  }, []);

  // Generate photorealistic 3D studio-lit chocolate chip sprite once when enabled
  useEffect(() => {
    if (!enabled) {
      setSpriteUrl(null);
      return;
    }

    try {
      const url = createChocolateChipSpriteDataUrl(192);
      setSpriteUrl(url);
    } catch {
      // Restore default cursor gracefully if sprite rendering fails
      setEnabled(false);
    }
  }, [enabled]);

  // Mount fluid canvas engine, pointer tracking, hover bounce, and click splash
  useEffect(() => {
    if (!enabled || !spriteUrl) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    let engine: ChocolateFluidRenderer;
    try {
      engine = createChocolateFluidEngine(canvas);
    } catch {
      setEnabled(false);
      return;
    }

    // Only hide native cursor once both sprite and fluid renderer are live
    document.documentElement.classList.add('melt-custom-cursor');

    let rafId = 0;
    let isRunning = false;
    let lastFrameTime = performance.now();

    // Precision pointer state (zero React state updates during movement)
    let visible = false;
    let pointerX = -100;
    let pointerY = -100;
    let lastMoveX = -100;
    let lastMoveY = -100;
    let lastMoveTime = performance.now();

    // Spring-damped subtle tilt, hover enlargement, and press bounce
    let currentRot = -12;
    let targetRot = -12;
    let currentScale = 1.0;
    let scaleVel = 0;
    let isHoveringInteractive = false;
    let isPressed = false;
    let hoverBounceImpulse = 0;

    const updateChipTransform = (dt: number) => {
      const wrap = chipWrapRef.current;
      const img = chipImgRef.current;
      if (!wrap || !img) return;

      wrap.style.opacity = visible ? '1' : '0';
      // Anchor hotspot near the curved upper-left tip of the 28px chocolate chip
      wrap.style.transform = `translate3d(${pointerX - 8}px, ${pointerY - 5}px, 0)`;

      // Target scale: slightly enlarged on clickable hover, subtle squish on click
      const targetScale = isPressed ? 0.88 : isHoveringInteractive ? 1.2 : 1.0;

      // Second-order spring for crisp, organic hover bounce
      const stiffness = 360;
      const damping = 22;
      const force = (targetScale - currentScale) * stiffness;
      scaleVel = (scaleVel + (force + hoverBounceImpulse) * dt) * Math.exp(-damping * dt);
      hoverBounceImpulse = 0;
      currentScale += scaleVel * dt;

      // Smoothly return velocity-induced tilt toward natural resting / hover angle
      const restRot = isHoveringInteractive ? -4 : -12;
      targetRot += (restRot - targetRot) * Math.min(1, dt * 10);
      currentRot += (targetRot - currentRot) * Math.min(1, dt * 16);

      img.style.transform = `rotate(${currentRot.toFixed(2)}deg) scale(${currentScale.toFixed(3)})`;
    };

    const isChipSettled = () => {
      const targetScale = isPressed ? 0.88 : isHoveringInteractive ? 1.2 : 1.0;
      const restRot = isHoveringInteractive ? -4 : -12;
      return (
        Math.abs(currentScale - targetScale) < 0.002 &&
        Math.abs(scaleVel) < 0.01 &&
        Math.abs(currentRot - restRot) < 0.15
      );
    };

    const loop = (now: number) => {
      const dt = Math.min(0.033, Math.max(0.001, (now - lastFrameTime) / 1000));
      lastFrameTime = now;

      const fluidActive = engine.stepAndRender(dt);
      updateChipTransform(dt);

      if (fluidActive || !isChipSettled()) {
        rafId = requestAnimationFrame(loop);
      } else {
        isRunning = false;
      }
    };

    const wakeLoop = () => {
      if (!isRunning) {
        isRunning = true;
        lastFrameTime = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    };

    const checkInteractiveTarget = (target: EventTarget | null) => {
      const el = target instanceof Element ? target : null;
      const hovering = Boolean(el && el.closest(INTERACTIVE_SELECTOR));
      if (hovering !== isHoveringInteractive) {
        isHoveringInteractive = hovering;
        if (hovering) {
          // Subtle joyful bounce & playful tilt on interactive hover
          hoverBounceImpulse = 3.2;
          targetRot = 6;
        }
        wakeLoop();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        setEnabled(false);
        return;
      }

      const now = performance.now();
      const dt = Math.max(0.004, (now - lastMoveTime) / 1000);
      const x = e.clientX;
      const y = e.clientY;

      if (!visible) {
        visible = true;
        lastMoveX = x;
        lastMoveY = y;
      }

      const vx = (x - lastMoveX) / dt;
      const vy = (y - lastMoveY) / dt;
      const speed = Math.hypot(vx, vy);

      pointerX = x;
      pointerY = y;
      lastMoveX = x;
      lastMoveY = y;
      lastMoveTime = now;

      // Subtle dynamic tilt leaning into horizontal cursor motion
      const tiltDelta = Math.max(-22, Math.min(22, vx * 0.014));
      targetRot = (isHoveringInteractive ? -4 : -12) + tiltDelta;

      // Emit melted chocolate from the rounded lower base of the chocolate chip
      engine.onPointerMove(x + 4, y + 12, vx, vy, speed);
      checkInteractiveTarget(e.target);

      // Update chip position immediately on pointermove for ultra-snappy tracking
      if (chipWrapRef.current) {
        chipWrapRef.current.style.opacity = '1';
        chipWrapRef.current.style.transform = `translate3d(${pointerX - 8}px, ${pointerY - 5}px, 0)`;
      }

      wakeLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      isPressed = true;
      pointerX = e.clientX;
      pointerY = e.clientY;
      // Trigger small melted chocolate splash (6-8 droplets)
      engine.onClickSplash(pointerX + 2, pointerY + 10);
      wakeLoop();
    };

    const onPointerUp = () => {
      if (!isPressed) return;
      isPressed = false;
      hoverBounceImpulse = 2.4;
      wakeLoop();
    };

    const onMouseLeave = () => {
      visible = false;
      if (chipWrapRef.current) {
        chipWrapRef.current.style.opacity = '0';
      }
    };

    const onResize = () => {
      engine.resize(window.innerWidth, window.innerHeight);
      wakeLoop();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      engine.clear();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('resize', onResize, { passive: true });
    canvas.addEventListener('webglcontextlost', onContextLost);

    return () => {
      document.documentElement.classList.remove('melt-custom-cursor');
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      engine.dispose();
    };
  }, [enabled, spriteUrl]);

  if (!enabled || !spriteUrl) {
    return null;
  }

  return (
    <>
      {/* Fixed fullscreen melted chocolate metaball fluid canvas overlay */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 w-full h-full pointer-events-none z-[90]"
      />

      {/* Photorealistic 28px 3D chocolate-chip cursor */}
      <div
        ref={chipWrapRef}
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[91] will-change-transform opacity-0 transition-opacity duration-150"
      >
        <img
          ref={chipImgRef}
          src={spriteUrl}
          alt=""
          draggable={false}
          className="w-[28px] h-[28px] select-none will-change-transform block"
        />
      </div>
    </>
  );
}
