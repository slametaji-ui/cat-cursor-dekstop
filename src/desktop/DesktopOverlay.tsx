import React, { useEffect, useRef } from 'react';
import { catAudio } from '../audio/catAudio';
import { CAT_BREEDS } from '../cat/breeds';
import { drawCursorToy } from '../cat/cursorToys';
import {
  drawCat,
  drawFishTreat,
  drawParticles,
  type CatRenderState,
} from '../cat/renderer';
import type { DesktopPrefs, DisplayBounds, FishTreat, Particle } from '../types';

const DEFAULT_PREFS: DesktopPrefs = {
  breedId: 'tabby',
  mode: 'companion',
  cursorToy: 'laser',
  scale: 1.0,
  soundEnabled: true,
  volume: 0.65,
  fpsCap: 60,
  visible: true,
};

function parseOverlayParams(): { displayId: number; isPrimary: boolean } {
  const hash = window.location.hash || '';
  const qIndex = hash.indexOf('?');
  if (qIndex === -1) return { displayId: 0, isPrimary: true };
  const params = new URLSearchParams(hash.slice(qIndex + 1));
  return {
    displayId: Number(params.get('displayId') || 0),
    isPrimary: params.get('primary') !== '0',
  };
}

export const DesktopOverlay: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefsRef = useRef<DesktopPrefs>(DEFAULT_PREFS);
  const initialParams = parseOverlayParams();

  const boundsRef = useRef<DisplayBounds>({
    id: initialParams.displayId,
    x: 0,
    y: 0,
    width: window.innerWidth,
    height: window.innerHeight,
    isPrimary: initialParams.isPrimary,
  });

  const simRef = useRef({
    width: window.innerWidth,
    height: window.innerHeight,
    pointerX: window.innerWidth * 0.5,
    pointerY: window.innerHeight * 0.5,
    pointerVx: 0,
    pointerVy: 0,
    pointerTrail: [] as Array<{ x: number; y: number }>,
    prevPointerX: window.innerWidth * 0.5,
    prevPointerY: window.innerHeight * 0.5,
    lastActivityAt: performance.now(),
    nextId: 1,
    blinkTimer: 2.5,
    blinkAmount: 0,
    zzzCooldown: 0,
    pawTrailCooldown: 0,
    shakeScore: 0,
    prevDxSign: 0,
    cat: {
      x: window.innerWidth * 0.5,
      y: window.innerHeight * 0.5,
      vx: 0,
      vy: 0,
      facing: 1,
      targetFacing: 1,
      lookX: 0,
      lookY: 0,
      leftPawLift: 0,
      rightPawLift: 0,
      scratchPhase: 0,
      scratchIntensity: 0,
      dizzyIntensity: 0,
      napProgress: 0,
      purrIntensity: 0,
      trottingPhase: 0,
      meowPulse: 0,
      squashX: 1,
      squashY: 1,
    },
    particles: [] as Particle[],
    treats: [] as FishTreat[],
  });

  useEffect(() => {
    document.documentElement.classList.add('overlay-mode');
    document.body.classList.add('overlay-mode');
    return () => {
      document.documentElement.classList.remove('overlay-mode');
      document.body.classList.remove('overlay-mode');
    };
  }, []);

  useEffect(() => {
    const canPlaySound = () => boundsRef.current.isPrimary;

    const spawnParticle = (
      kind: Particle['kind'],
      x: number,
      y: number,
      overrides: Partial<Particle> = {}
    ) => {
      const sim = simRef.current;
      const defaults: Record<Particle['kind'], Omit<Particle, 'id' | 'kind' | 'x' | 'y'>> = {
        heart: {
          vx: (Math.random() - 0.5) * 40,
          vy: -55 - Math.random() * 35,
          size: 8 + Math.random() * 4,
          alpha: 1,
          life: 0,
          maxLife: 1.0,
          rotation: (Math.random() - 0.5) * 0.4,
          color: '#fb7185',
        },
        zzz: {
          vx: 14 + Math.random() * 12,
          vy: -32 - Math.random() * 14,
          size: 16 + Math.random() * 4,
          alpha: 0.95,
          life: 0,
          maxLife: 1.6,
          rotation: -0.15 + Math.random() * 0.3,
          color: '#60a5fa',
        },
        star: {
          vx: (Math.random() - 0.5) * 140,
          vy: -80 - Math.random() * 70,
          size: 6 + Math.random() * 4,
          alpha: 1,
          life: 0,
          maxLife: 0.85,
          rotation: Math.random() * Math.PI,
          color: '#fbbf24',
        },
        paw: {
          vx: 0,
          vy: 0,
          size: 7,
          alpha: 0.32,
          life: 0,
          maxLife: 1.0,
          rotation: (Math.random() - 0.5) * 0.5,
          color: '#94a3b8',
        },
        ripple: {
          vx: 0,
          vy: 0,
          size: 6,
          alpha: 0.7,
          life: 0,
          maxLife: 0.45,
          rotation: 0,
          color: '#f97316',
        },
        crumb: {
          vx: (Math.random() - 0.5) * 130,
          vy: -70 - Math.random() * 60,
          size: 2.5 + Math.random() * 2,
          alpha: 1,
          life: 0,
          maxLife: 0.55,
          rotation: 0,
          color: '#fb923c',
        },
      };
      sim.particles.push({
        id: sim.nextId++,
        kind,
        x,
        y,
        ...defaults[kind],
        ...overrides,
      });
      if (sim.particles.length > 140) sim.particles.shift();
    };

    const api = window.catDesktop;
    if (!api) return;

    const applyPrefs = (p: DesktopPrefs) => {
      prefsRef.current = p;
      catAudio.setEnabled(p.soundEnabled && canPlaySound());
      catAudio.setMasterVolume(p.volume);
    };

    void api.getPrefs().then(applyPrefs);
    if (initialParams.displayId) {
      void api.getDisplayBounds(initialParams.displayId).then((b) => {
        if (b) {
          boundsRef.current = b;
          catAudio.setEnabled(prefsRef.current.soundEnabled && b.isPrimary);
        }
      });
    }

    const unsubPrefs = api.onPrefsChanged(applyPrefs);
    const unsubBounds = api.onDisplayBoundsChanged((b) => {
      boundsRef.current = b;
      catAudio.setEnabled(prefsRef.current.soundEnabled && b.isPrimary);
    });

    const unsubInput = api.onGlobalInput((payload) => {
      const sim = simRef.current;
      const now = performance.now();

      if (payload.type === 'tick') {
        const dx = payload.pointerX - sim.prevPointerX;
        const dy = payload.pointerY - sim.prevPointerY;
        sim.prevPointerX = payload.pointerX;
        sim.prevPointerY = payload.pointerY;
        sim.pointerX = payload.pointerX;
        sim.pointerY = payload.pointerY;
        if (payload.moved) {
          sim.pointerVx = dx * 24;
          sim.pointerVy = dy * 24;
          sim.pointerTrail.push({ x: payload.pointerX, y: payload.pointerY });
          if (sim.pointerTrail.length > 10) sim.pointerTrail.shift();
        }

        sim.cat.x = payload.catX;
        sim.cat.y = payload.catY;
        sim.cat.vx = payload.catVx;
        sim.cat.vy = payload.catVy;

        if (payload.moved || Math.hypot(payload.catVx, payload.catVy) > 40) {
          sim.lastActivityAt = now;
        }

        const sign = Math.abs(dx) > 14 ? Math.sign(dx) : 0;
        if (sign !== 0 && sim.prevDxSign !== 0 && sign !== sim.prevDxSign && Math.hypot(dx, dy) > 20) {
          sim.shakeScore += 1.4;
          if (sim.shakeScore >= 5.5 && sim.cat.dizzyIntensity < 0.3) {
            sim.cat.dizzyIntensity = 1;
            sim.shakeScore = 0;
            sim.cat.squashX = 1.15;
            sim.cat.squashY = 0.88;
            for (let i = 0; i < 6; i++) {
              spawnParticle('star', sim.cat.x, sim.cat.y - 24);
            }
          }
        }
        if (sign !== 0) sim.prevDxSign = sign;
      } else if (payload.type === 'mousedown') {
        sim.lastActivityAt = now;
        const isRight = payload.button === 2;
        if (isRight) sim.cat.rightPawLift = 1;
        else sim.cat.leftPawLift = 1;
        sim.cat.squashX = 1.12;
        sim.cat.squashY = 0.9;
        if (canPlaySound()) catAudio.playPawTap(isRight);
        spawnParticle('ripple', payload.x, payload.y, {
          color: isRight ? '#a855f7' : '#f97316',
        });
      } else if (payload.type === 'wheel') {
        sim.lastActivityAt = now;
        sim.cat.scratchIntensity = 1;
        sim.cat.scratchPhase += Math.max(0.8, Math.min(2.6, Math.abs(payload.deltaY) * 0.025));
      } else if (payload.type === 'treat-spawn') {
        sim.lastActivityAt = now;
        sim.treats.push(payload.treat);
      } else if (payload.type === 'treat-eat') {
        sim.treats = sim.treats.filter((t) => t.id !== payload.id);
        sim.cat.purrIntensity = 1;
        sim.cat.squashX = 1.18;
        sim.cat.squashY = 0.85;
        if (canPlaySound()) catAudio.playTreatCrunch();
        for (let i = 0; i < 6; i++) spawnParticle('crumb', payload.x, payload.y);
        spawnParticle('heart', sim.cat.x, sim.cat.y - 32 * prefsRef.current.scale);
      }
    });

    const unsubAction = api.onOverlayAction((action) => {
      const sim = simRef.current;
      if (action === 'meow') {
        sim.cat.meowPulse = 1;
        sim.cat.squashX = 0.92;
        sim.cat.squashY = 1.1;
        sim.lastActivityAt = performance.now();
        if (canPlaySound()) catAudio.playMeow(prefsRef.current.volume, true);
        spawnParticle('heart', sim.cat.x, sim.cat.y - 36 * prefsRef.current.scale);
      } else if (action === 'nap') {
        sim.lastActivityAt = performance.now() - 5000;
        sim.cat.napProgress = 0.95;
      }
    });

    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      simRef.current.width = w;
      simRef.current.height = h;
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let lastTime = performance.now();
    let lastDraw = 0;

    const step = (now: number) => {
      rafId = requestAnimationFrame(step);

      const prefs = prefsRef.current;
      if (!prefs.visible) return;

      const minFrameMs = prefs.fpsCap <= 30 ? 31 : 14;
      if (now - lastDraw < minFrameMs) return;
      lastDraw = now;

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const sim = simRef.current;
      const { cat } = sim;
      const bounds = boundsRef.current;
      const breed = CAT_BREEDS[prefs.breedId] ?? CAT_BREEDS.tabby;
      const curScale = prefs.scale;
      const timeSec = now / 1000;

      const speed = Math.hypot(cat.vx, cat.vy);
      if (speed > 20) {
        cat.trottingPhase += dt * Math.min(26, 8 + speed * 0.032);
      }
      if (Math.abs(cat.vx) > 22) {
        cat.targetFacing = cat.vx > 0 ? 1 : -1;
      }
      cat.facing += (cat.targetFacing - cat.facing) * Math.min(1, dt * 14);

      sim.pawTrailCooldown -= dt;
      if (prefs.mode === 'companion' && speed > 160 && sim.pawTrailCooldown <= 0 && cat.scratchIntensity < 0.2) {
        sim.pawTrailCooldown = 0.16;
        spawnParticle('paw', cat.x, cat.y + 24 * curScale, {
          rotation: Math.atan2(cat.vy, cat.vx) + Math.PI / 2,
        });
      }

      const lookTargetX = Math.max(-1, Math.min(1, (sim.pointerX - cat.x) / 90 + cat.vx / 500));
      const lookTargetY = Math.max(-1, Math.min(1, (sim.pointerY - cat.y) / 90 + cat.vy / 500));
      cat.lookX += (lookTargetX - cat.lookX) * Math.min(1, dt * 14);
      cat.lookY += (lookTargetY - cat.lookY) * Math.min(1, dt * 14);

      // Visual gravity for local treat display
      for (const t of sim.treats) {
        t.vy += 420 * dt;
        t.x += t.vx * dt;
        t.y += t.vy * dt;
        const floorY = bounds.y + bounds.height - 64;
        if (t.vy > 0 && t.y > floorY) {
          t.y = floorY;
          t.vy *= -0.35;
          if (Math.abs(t.vy) < 20) t.vy = 0;
        }
        t.vx *= Math.exp(-3 * dt);
      }

      cat.leftPawLift = Math.max(0, cat.leftPawLift - dt * 4.5);
      cat.rightPawLift = Math.max(0, cat.rightPawLift - dt * 4.5);
      if (cat.scratchIntensity > 0.05) {
        cat.scratchPhase += dt * 15 * cat.scratchIntensity;
      }
      cat.scratchIntensity = Math.max(0, cat.scratchIntensity - dt * 1.45);
      cat.dizzyIntensity = Math.max(0, cat.dizzyIntensity - dt * 0.48);
      cat.purrIntensity = Math.max(0, cat.purrIntensity - dt * 0.55);
      cat.meowPulse = Math.max(0, cat.meowPulse - dt * 3.8);
      cat.squashX += (1 - cat.squashX) * Math.min(1, dt * 12);
      cat.squashY += (1 - cat.squashY) * Math.min(1, dt * 12);
      sim.shakeScore = Math.max(0, sim.shakeScore - dt * 4.2);

      sim.blinkTimer -= dt;
      if (sim.blinkTimer <= 0) {
        sim.blinkTimer = 2.4 + Math.random() * 3.2;
        sim.blinkAmount = 1;
      }
      sim.blinkAmount = Math.max(0, sim.blinkAmount - dt * 8.5);

      const idleSeconds = (now - sim.lastActivityAt) / 1000;
      if (idleSeconds > 4.0) {
        cat.napProgress = Math.min(1, cat.napProgress + dt * 1.4);
        sim.zzzCooldown -= dt;
        if (cat.napProgress > 0.7 && sim.zzzCooldown <= 0) {
          sim.zzzCooldown = 0.95;
          spawnParticle('zzz', cat.x + 16 * curScale, cat.y - 26 * curScale);
        }
      } else {
        cat.napProgress = Math.max(0, cat.napProgress - dt * 4.2);
      }

      for (let i = sim.particles.length - 1; i >= 0; i--) {
        const p = sim.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          sim.particles.splice(i, 1);
          continue;
        }
        const progress = p.life / p.maxLife;
        if (p.kind === 'ripple') {
          p.size += dt * 75;
          p.alpha = 0.7 * (1 - progress);
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.kind === 'crumb' || p.kind === 'star') p.vy += 240 * dt;
          p.alpha = (p.kind === 'paw' ? 0.32 : 1) * (1 - progress);
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const dpr = canvas.width / Math.max(1, sim.width);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, sim.width, sim.height);

          // Translate global DIP coordinates into this monitor's local canvas space
          ctx.save();
          ctx.translate(-bounds.x, -bounds.y);

          drawParticles(ctx, sim.particles);
          for (const treat of sim.treats) {
            if (!treat.eaten) drawFishTreat(ctx, treat, false);
          }

          const margin = 120 * curScale;
          const onThisDisplay =
            cat.x >= bounds.x - margin &&
            cat.x <= bounds.x + bounds.width + margin &&
            cat.y >= bounds.y - margin &&
            cat.y <= bounds.y + bounds.height + margin;

          if (onThisDisplay) {
            const renderCat: CatRenderState = {
              x: cat.x,
              y: cat.y,
              vx: cat.vx,
              vy: cat.vy,
              facing: cat.facing,
              scale: curScale,
              breed,
              mood: cat.napProgress > 0.55 ? 'napping' : 'idle',
              time: timeSec,
              lookX: cat.lookX,
              lookY: cat.lookY,
              blinkAmount: sim.blinkAmount,
              leftPawLift: cat.leftPawLift,
              rightPawLift: cat.rightPawLift,
              scratchPhase: cat.scratchPhase,
              scratchIntensity: cat.scratchIntensity,
              dizzyIntensity: cat.dizzyIntensity,
              napProgress: cat.napProgress,
              purrIntensity: cat.purrIntensity,
              trottingPhase: cat.trottingPhase,
              meowPulse: cat.meowPulse,
              squashX: cat.squashX,
              squashY: cat.squashY,
            };

            drawCat(ctx, renderCat, false);
          }

          sim.pointerVx *= Math.exp(-10 * dt);
          sim.pointerVy *= Math.exp(-10 * dt);
          const toyMargin = 48;
          const toyOnDisplay =
            sim.pointerX >= bounds.x - toyMargin &&
            sim.pointerX <= bounds.x + bounds.width + toyMargin &&
            sim.pointerY >= bounds.y - toyMargin &&
            sim.pointerY <= bounds.y + bounds.height + toyMargin;
          if (prefs.cursorToy && prefs.cursorToy !== 'default' && toyOnDisplay) {
            drawCursorToy(ctx, {
              toy: prefs.cursorToy,
              x: sim.pointerX,
              y: sim.pointerY,
              vx: sim.pointerVx,
              vy: sim.pointerVy,
              time: timeSec,
              trail: sim.pointerTrail,
              isDark: false,
            });
          }

          ctx.restore();
        }
      }
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      unsubPrefs();
      unsubBounds();
      unsubInput();
      unsubAction();
    };
  }, [initialParams.displayId]);

  return <canvas ref={canvasRef} className="desktop-overlay-canvas" />;
};
