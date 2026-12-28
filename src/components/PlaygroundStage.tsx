import React, { useEffect, useRef, useState } from 'react';
import { FileArchive, FileImage, FileText, Volume2 } from 'lucide-react';
import { catAudio } from '../audio/catAudio';
import { CAT_BREEDS } from '../cat/breeds';
import { drawCursorToy } from '../cat/cursorToys';
import {
  drawCat,
  drawFishTreat,
  drawParticles,
  drawYarnBall,
  type CatRenderState,
  type YarnState,
} from '../cat/renderer';
import type {
  CatBreedId,
  CatMood,
  CursorMode,
  CursorToyId,
  DraggableCardData,
  FishTreat,
  Particle,
  StageTheme,
} from '../types';

interface PlaygroundStageProps {
  breedId: CatBreedId;
  mode: CursorMode;
  cursorToy: CursorToyId;
  scale: number;
  theme: StageTheme;
  soundEnabled: boolean;
  volume: number;
  onVolumeChange: (v: number) => void;
  onMoodChange: (mood: CatMood) => void;
  treatTrigger: number;
  meowTrigger: number;
  napTrigger: number;
}

const INITIAL_CARDS: DraggableCardData[] = [
  {
    id: 'zip',
    title: 'cat_photos.zip',
    subtitle: '42.8 MB',
    kind: 'zip',
    x: 56,
    y: 120,
    tilt: -2.5,
  },
  {
    id: 'img',
    title: 'fish_treats.png',
    subtitle: '1280 × 720',
    kind: 'image',
    x: 56,
    y: 224,
    tilt: 2,
  },
  {
    id: 'note',
    title: 'nap_schedule.txt',
    subtitle: '14:00 — Sleep',
    kind: 'note',
    x: 56,
    y: 328,
    tilt: -1.5,
  },
];

export const PlaygroundStage: React.FC<PlaygroundStageProps> = ({
  breedId,
  mode,
  cursorToy,
  scale,
  theme,
  soundEnabled,
  volume,
  onVolumeChange,
  onMoodChange,
  treatTrigger,
  meowTrigger,
  napTrigger,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [cards, setCards] = useState<DraggableCardData[]>(INITIAL_CARDS);
  const [draggingCardId, setDraggingCardId] = useState<string | null>(null);
  const dragOffsetRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });

  // Latest props synced to animation loop via refs
  const propsRef = useRef({ breedId, mode, cursorToy, scale, theme, soundEnabled });
  propsRef.current = { breedId, mode, cursorToy, scale, theme, soundEnabled };

  const onMoodChangeRef = useRef(onMoodChange);
  onMoodChangeRef.current = onMoodChange;

  const simRef = useRef({
    width: 960,
    height: 600,
    pointerX: 480,
    pointerY: 300,
    pointerVx: 0,
    pointerVy: 0,
    pointerTrail: [] as Array<{ x: number; y: number }>,
    prevPointerX: 480,
    prevPointerY: 300,
    pointerInside: false,
    lastActivityAt: performance.now(),
    lastMood: 'idle' as CatMood,
    nextId: 1,
    blinkTimer: 2.5,
    blinkAmount: 0,
    zzzCooldown: 0,
    pawTrailCooldown: 0,
    shakeScore: 0,
    prevDxSign: 0,
    draggingYarn: false,
    draggingAnything: false,
    cat: {
      x: 480,
      y: 300,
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
    yarn: {
      x: 680,
      y: 260,
      vx: 40,
      vy: -20,
      radius: 24,
      rotation: 0,
      trail: [] as Array<{ x: number; y: number }>,
    } satisfies YarnState,
    particles: [] as Particle[],
    treats: [] as FishTreat[],
  });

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
        size: 15 + Math.random() * 5,
        alpha: 0.9,
        life: 0,
        maxLife: 1.6,
        rotation: -0.15 + Math.random() * 0.3,
        color: propsRef.current.theme === 'midnight' ? '#93c5fd' : '#64748b',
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
        alpha: 0.28,
        life: 0,
        maxLife: 1.1,
        rotation: (Math.random() - 0.5) * 0.5,
        color: propsRef.current.theme === 'midnight' ? '#94a3b8' : '#64748b',
      },
      ripple: {
        vx: 0,
        vy: 0,
        size: 6,
        alpha: 0.65,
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

    const d = defaults[kind];
    sim.particles.push({
      id: sim.nextId++,
      kind,
      x,
      y,
      ...d,
      ...overrides,
    });
    if (sim.particles.length > 140) {
      sim.particles.shift();
    }
  };

  // Handle external triggers from ControlDock
  useEffect(() => {
    if (treatTrigger === 0) return;
    const sim = simRef.current;
    const margin = 110;
    const tx = margin + Math.random() * Math.max(120, sim.width - margin * 2);
    const ty = margin + Math.random() * Math.max(120, sim.height - margin * 2);
    sim.treats.push({
      id: sim.nextId++,
      x: tx,
      y: ty,
      vx: (Math.random() - 0.5) * 20,
      vy: -120,
      rotation: (Math.random() - 0.5) * 0.5,
      eaten: false,
    });
    sim.lastActivityAt = performance.now();
  }, [treatTrigger]);

  useEffect(() => {
    if (meowTrigger === 0) return;
    const sim = simRef.current;
    sim.cat.meowPulse = 1;
    sim.cat.squashX = 0.92;
    sim.cat.squashY = 1.1;
    sim.lastActivityAt = performance.now();
    catAudio.playMeow(volume, true);
    spawnParticle('heart', sim.cat.x + (Math.random() - 0.5) * 24, sim.cat.y - 36);
  }, [meowTrigger, volume]);

  useEffect(() => {
    if (napTrigger === 0) return;
    const sim = simRef.current;
    sim.lastActivityAt = performance.now() - 5000;
    sim.cat.napProgress = 0.95;
  }, [napTrigger]);

  // ResizeObserver for crisp HiDPI canvas
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const updateSize = () => {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      simRef.current.width = rect.width;
      simRef.current.height = rect.height;

      // Keep yarn inside stage
      const yarn = simRef.current.yarn;
      yarn.x = Math.min(Math.max(yarn.radius + 16, yarn.x), Math.max(120, rect.width - yarn.radius - 16));
      yarn.y = Math.min(Math.max(yarn.radius + 16, yarn.y), Math.max(120, rect.height - yarn.radius - 16));
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  // Main 60fps simulation & render loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const sim = simRef.current;
      const { cat, yarn } = sim;
      const {
        breedId: curBreedId,
        mode: curMode,
        cursorToy: curToy,
        scale: curScale,
        theme: curTheme,
      } = propsRef.current;
      const breed = CAT_BREEDS[curBreedId];
      const isDark = curTheme === 'midnight';
      const timeSec = now / 1000;

      // --- 1. Target & Movement Physics ---
      const activeTreats = sim.treats.filter((t) => !t.eaten);
      let targetX = sim.pointerX;
      let targetY = sim.pointerY;

      if (curMode === 'companion' && activeTreats.length > 0 && cat.dizzyIntensity < 0.2) {
        // Chase nearest treat!
        let nearest = activeTreats[0];
        let bestDist = Infinity;
        for (const t of activeTreats) {
          const d = Math.hypot(t.x - cat.x, t.y - cat.y);
          if (d < bestDist) {
            bestDist = d;
            nearest = t;
          }
        }
        targetX = nearest.x;
        targetY = nearest.y;
      }

      if (curMode === 'replace') {
        const dx = targetX - cat.x;
        const dy = targetY - cat.y;
        cat.vx = dx / Math.max(dt, 0.008);
        cat.vy = dy / Math.max(dt, 0.008);
        cat.x += dx * Math.min(1, dt * 32);
        cat.y += dy * Math.min(1, dt * 32);
      } else {
        // Companion spring-chase physics
        const dx = targetX - cat.x;
        const dy = targetY - cat.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 14) {
          const laserBoost = curToy === 'laser' ? 1.35 : 1.0;
          const accel = Math.min(3400, dist * 16 * laserBoost);
          cat.vx += (dx / dist) * accel * dt;
          cat.vy += (dy / dist) * accel * dt;
          sim.lastActivityAt = Math.max(sim.lastActivityAt, now - 500);
        }
        const damping = Math.exp(-7.5 * dt);
        cat.vx *= damping;
        cat.vy *= damping;
        cat.x += cat.vx * dt;
        cat.y += cat.vy * dt;
      }

      const speed = Math.hypot(cat.vx, cat.vy);
      if (speed > 20) {
        cat.trottingPhase += dt * Math.min(26, 8 + speed * 0.032);
      }
      if (Math.abs(cat.vx) > 22) {
        cat.targetFacing = cat.vx > 0 ? 1 : -1;
      }
      cat.facing += (cat.targetFacing - cat.facing) * Math.min(1, dt * 14);

      // Paw print trail when trotting fast in companion mode
      sim.pawTrailCooldown -= dt;
      if (curMode === 'companion' && speed > 140 && sim.pawTrailCooldown <= 0 && cat.scratchIntensity < 0.2) {
        sim.pawTrailCooldown = 0.14;
        spawnParticle('paw', cat.x, cat.y + 26 * curScale, {
          rotation: Math.atan2(cat.vy, cat.vx) + Math.PI / 2,
        });
      }

      // Eye look tracking
      const lookTargetX = Math.max(-1, Math.min(1, (sim.pointerX - cat.x) / 90 + cat.vx / 500));
      const lookTargetY = Math.max(-1, Math.min(1, (sim.pointerY - cat.y) / 90 + cat.vy / 500));
      cat.lookX += (lookTargetX - cat.lookX) * Math.min(1, dt * 14);
      cat.lookY += (lookTargetY - cat.lookY) * Math.min(1, dt * 14);

      // --- 2. Yarn Ball Physics & Cat Batting ---
      if (!sim.draggingYarn) {
        yarn.x += yarn.vx * dt;
        yarn.y += yarn.vy * dt;
        yarn.vx *= Math.exp(-1.9 * dt);
        yarn.vy *= Math.exp(-1.9 * dt);
        yarn.rotation += (yarn.vx * dt) / yarn.radius;

        const minX = yarn.radius + 16;
        const maxX = Math.max(minX + 10, sim.width - yarn.radius - 16);
        const minY = yarn.radius + 16;
        const maxY = Math.max(minY + 10, sim.height - yarn.radius - 16);

        if (yarn.x < minX) {
          yarn.x = minX;
          yarn.vx = Math.abs(yarn.vx) * 0.78;
        } else if (yarn.x > maxX) {
          yarn.x = maxX;
          yarn.vx = -Math.abs(yarn.vx) * 0.78;
        }
        if (yarn.y < minY) {
          yarn.y = minY;
          yarn.vy = Math.abs(yarn.vy) * 0.78;
        } else if (yarn.y > maxY) {
          yarn.y = maxY;
          yarn.vy = -Math.abs(yarn.vy) * 0.78;
        }

        // Cat nudges yarn ball when touching
        const bdx = yarn.x - cat.x;
        const bdy = yarn.y - cat.y;
        const bdist = Math.hypot(bdx, bdy);
        const hitDist = yarn.radius + 26 * curScale;
        if (bdist < hitDist && bdist > 0.01) {
          const nx = bdx / bdist;
          const ny = bdy / bdist;
          yarn.x = cat.x + nx * hitDist;
          yarn.y = cat.y + ny * hitDist;
          const push = Math.max(190, Math.min(540, speed * 0.85));
          yarn.vx = nx * push;
          yarn.vy = ny * push;
          cat.rightPawLift = Math.max(cat.rightPawLift, 0.7);
          cat.squashX = 1.1;
          cat.squashY = 0.92;
          catAudio.playYarnBoing();
          sim.lastActivityAt = now;
        }
      }

      // Yarn trailing thread
      yarn.trail.push({ x: yarn.x, y: yarn.y });
      if (yarn.trail.length > 18) yarn.trail.shift();

      // --- 3. Fish Treats ---
      for (const t of sim.treats) {
        if (t.eaten) continue;
        t.vy += 420 * dt;
        t.x += t.vx * dt;
        t.y += t.vy * dt;
        if (t.vy > 0 && t.y > sim.height - 130) {
          t.vy *= -0.35;
          if (Math.abs(t.vy) < 20) t.vy = 0;
        }
        t.vx *= Math.exp(-3 * dt);

        if (Math.hypot(t.x - cat.x, t.y - cat.y) < 36 * curScale) {
          t.eaten = true;
          cat.purrIntensity = 1;
          cat.squashX = 1.18;
          cat.squashY = 0.85;
          catAudio.playTreatCrunch();
          for (let i = 0; i < 6; i++) {
            spawnParticle('crumb', t.x, t.y);
          }
          spawnParticle('heart', cat.x, cat.y - 32 * curScale);
        }
      }
      if (sim.treats.length > 12) {
        sim.treats = sim.treats.filter((t) => !t.eaten);
      }

      // --- 4. Decay Reaction Timers ---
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

      // Blinking
      sim.blinkTimer -= dt;
      if (sim.blinkTimer <= 0) {
        sim.blinkTimer = 2.4 + Math.random() * 3.2;
        sim.blinkAmount = 1;
      }
      sim.blinkAmount = Math.max(0, sim.blinkAmount - dt * 8.5);

      // Idle Nap after 4.0 seconds of inactivity
      const idleSeconds = (now - sim.lastActivityAt) / 1000;
      if (idleSeconds > 4.0 && !sim.draggingAnything && !sim.draggingYarn) {
        cat.napProgress = Math.min(1, cat.napProgress + dt * 1.4);
        sim.zzzCooldown -= dt;
        if (cat.napProgress > 0.7 && sim.zzzCooldown <= 0) {
          sim.zzzCooldown = 0.95;
          spawnParticle('zzz', cat.x + 16 * curScale, cat.y - 26 * curScale);
        }
      } else {
        cat.napProgress = Math.max(0, cat.napProgress - dt * 4.2);
      }

      // --- 5. Update Mood State ---
      let mood: CatMood = 'idle';
      if (cat.dizzyIntensity > 0.25) mood = 'dizzy';
      else if (cat.scratchIntensity > 0.2) mood = 'rolling';
      else if (sim.draggingAnything || sim.draggingYarn) mood = 'dragging';
      else if (cat.leftPawLift > 0.25) mood = 'left_click';
      else if (cat.rightPawLift > 0.25) mood = 'right_click';
      else if (cat.purrIntensity > 0.25) mood = 'purring';
      else if (cat.napProgress > 0.55) mood = 'napping';
      else if (speed > 45) mood = 'moving';

      if (mood !== sim.lastMood) {
        sim.lastMood = mood;
        onMoodChangeRef.current(mood);
      }

      // --- 6. Update Particles ---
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
          p.alpha = 0.65 * (1 - progress);
        } else {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.kind === 'crumb' || p.kind === 'star') p.vy += 240 * dt;
          p.alpha = (p.kind === 'paw' ? 0.28 : 1) * (1 - progress);
        }
      }

      // --- 7. Draw Everything on HiDPI Canvas ---
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const dpr = canvas.width / Math.max(1, sim.width);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, sim.width, sim.height);

          // Draw faint target crosshair in replace mode when using default cursor
          if (curMode === 'replace' && curToy === 'default' && sim.pointerInside) {
            ctx.save();
            ctx.fillStyle = isDark ? 'rgba(255,255,255,0.45)' : 'rgba(15,23,42,0.35)';
            ctx.beginPath();
            ctx.arc(sim.pointerX, sim.pointerY, 2.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          drawParticles(ctx, sim.particles);

          for (const treat of sim.treats) {
            if (!treat.eaten) drawFishTreat(ctx, treat, isDark);
          }

          drawYarnBall(ctx, yarn, isDark);

          const renderCat: CatRenderState = {
            x: cat.x,
            y: cat.y,
            vx: cat.vx,
            vy: cat.vy,
            facing: cat.facing,
            scale: curScale,
            breed,
            mood,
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

          drawCat(ctx, renderCat, isDark);

          sim.pointerVx *= Math.exp(-10 * dt);
          sim.pointerVy *= Math.exp(-10 * dt);
          if (curToy !== 'default' && sim.pointerInside) {
            drawCursorToy(ctx, {
              toy: curToy,
              x: sim.pointerX,
              y: sim.pointerY,
              vx: sim.pointerVx,
              vy: sim.pointerVy,
              time: timeSec,
              trail: sim.pointerTrail,
              isDark,
            });
          }
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Pointer & Stage Event Handlers
  const toStageCoords = (clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return { x: clientX, y: clientY };
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const { x, y } = toStageCoords(e.clientX, e.clientY);
    const sim = simRef.current;

    const dx = x - sim.prevPointerX;
    const dy = y - sim.prevPointerY;
    sim.prevPointerX = x;
    sim.prevPointerY = y;
    sim.pointerX = x;
    sim.pointerY = y;
    sim.pointerVx = dx * 24;
    sim.pointerVy = dy * 24;
    sim.pointerTrail.push({ x, y });
    if (sim.pointerTrail.length > 10) sim.pointerTrail.shift();
    sim.pointerInside = true;
    sim.lastActivityAt = performance.now();

    // Detect vigorous back-and-forth shaking for Dizzy reaction
    const sign = Math.abs(dx) > 12 ? Math.sign(dx) : 0;
    if (sign !== 0 && sim.prevDxSign !== 0 && sign !== sim.prevDxSign && Math.hypot(dx, dy) > 18) {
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

    // Dragging yarn ball
    if (sim.draggingYarn) {
      sim.yarn.vx = dx * 28;
      sim.yarn.vy = dy * 28;
      sim.yarn.x = x;
      sim.yarn.y = y;
      sim.yarn.rotation += dx * 0.05;
    }

    // Dragging desktop card
    if (draggingCardId) {
      const nextX = Math.max(12, Math.min(sim.width - 170, x - dragOffsetRef.current.dx));
      const nextY = Math.max(56, Math.min(sim.height - 96, y - dragOffsetRef.current.dy));
      setCards((prev) =>
        prev.map((c) =>
          c.id === draggingCardId
            ? { ...c, x: nextX, y: nextY, tilt: Math.max(-8, Math.min(8, dx * 0.4)) }
            : c
        )
      );
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const { x, y } = toStageCoords(e.clientX, e.clientY);
    const sim = simRef.current;
    sim.lastActivityAt = performance.now();
    sim.pointerX = x;
    sim.pointerY = y;

    // Check yarn hit
    if (Math.hypot(x - sim.yarn.x, y - sim.yarn.y) <= sim.yarn.radius + 10) {
      sim.draggingYarn = true;
      sim.yarn.vx = 0;
      sim.yarn.vy = 0;
      catAudio.playYarnBoing();
      return;
    }

    // Check if clicking the cat itself in companion mode -> Petting/Purr!
    if (
      propsRef.current.mode === 'companion' &&
      Math.hypot(x - sim.cat.x, y - sim.cat.y) <= 44 * propsRef.current.scale
    ) {
      sim.cat.purrIntensity = 1;
      sim.cat.squashX = 1.14;
      sim.cat.squashY = 0.88;
      catAudio.playPurrChirp();
      for (let i = 0; i < 4; i++) {
        spawnParticle('heart', sim.cat.x + (Math.random() - 0.5) * 30, sim.cat.y - 25);
      }
      return;
    }

    const isRight = e.button === 2;
    if (isRight) {
      sim.cat.rightPawLift = 1;
    } else {
      sim.cat.leftPawLift = 1;
    }
    sim.cat.squashX = 1.12;
    sim.cat.squashY = 0.9;
    catAudio.playPawTap(isRight);
    spawnParticle('ripple', x, y, {
      color: isRight ? '#a855f7' : '#f97316',
    });
    spawnParticle('paw', x, y, {
      rotation: isRight ? 0.25 : -0.25,
    });
  };

  const handlePointerUp = () => {
    simRef.current.draggingYarn = false;
    if (draggingCardId) {
      setDraggingCardId(null);
      simRef.current.draggingAnything = false;
      setCards((prev) =>
        prev.map((c) => ({ ...c, tilt: c.id === 'zip' ? -2.5 : c.id === 'img' ? 2 : -1.5 }))
      );
    }
  };

  const handleDoubleClick = () => {
    const sim = simRef.current;
    sim.cat.purrIntensity = 1;
    sim.cat.meowPulse = 0.85;
    sim.lastActivityAt = performance.now();
    catAudio.playPurrChirp();
    for (let i = 0; i < 5; i++) {
      spawnParticle('heart', sim.cat.x + (Math.random() - 0.5) * 34, sim.cat.y - 30);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const sim = simRef.current;
    sim.lastActivityAt = performance.now();
    sim.cat.scratchIntensity = 1;
    sim.cat.scratchPhase += Math.max(0.8, Math.min(2.6, Math.abs(e.deltaY || e.deltaX) * 0.025));
  };

  const handleCardPointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    card: DraggableCardData
  ) => {
    e.stopPropagation();
    const { x, y } = toStageCoords(e.clientX, e.clientY);
    dragOffsetRef.current = { dx: x - card.x, dy: y - card.y };
    setDraggingCardId(card.id);
    simRef.current.draggingAnything = true;
    simRef.current.lastActivityAt = performance.now();
  };

  const handleSliderInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVol = parseFloat(e.target.value);
    onVolumeChange(nextVol);
    simRef.current.cat.meowPulse = 1;
    simRef.current.cat.squashX = 0.94;
    simRef.current.cat.squashY = 1.08;
    simRef.current.lastActivityAt = performance.now();
    catAudio.playMeow(nextVol);
  };

  const cardIcon = (kind: DraggableCardData['kind']) => {
    if (kind === 'zip') return <FileArchive className="w-5 h-5 text-amber-500" />;
    if (kind === 'image') return <FileImage className="w-5 h-5 text-sky-500" />;
    return <FileText className="w-5 h-5 text-emerald-500" />;
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        simRef.current.pointerInside = false;
        handlePointerUp();
      }}
      onDoubleClick={handleDoubleClick}
      onWheel={handleWheel}
      onContextMenu={(e) => e.preventDefault()}
      className={`playground-stage theme-${theme} ${
        mode === 'replace' || cursorToy !== 'default' ? 'hide-native-cursor' : ''
      }`}
    >
      {/* Subtle Top Instruction Chips */}
      <div className="stage-hints">
        <span className="hint-chip">Left / Right Click: Paw Tap</span>
        <span className="hint-chip">Scroll: Scratch Up</span>
        <span className="hint-chip">Shake Mouse: Dizzy</span>
        <span className="hint-chip">Double-Click: Purr</span>
        <span className="hint-chip">Wait 4s: Nap</span>
      </div>

      {/* Draggable Desktop File Cards */}
      {cards.map((card) => (
        <div
          key={card.id}
          onPointerDown={(e) => handleCardPointerDown(e, card)}
          style={{
            transform: `translate3d(${card.x}px, ${card.y}px, 0) rotate(${card.tilt}deg)`,
          }}
          className={`desk-card ${draggingCardId === card.id ? 'is-dragging' : ''}`}
        >
          <div className="desk-card-icon">{cardIcon(card.kind)}</div>
          <div className="desk-card-meta">
            <div className="desk-card-title">{card.title}</div>
            <div className="desk-card-sub">{card.subtitle}</div>
          </div>
        </div>
      ))}

      {/* Interactive Meow Volume Slider Widget (Top-Right of Stage) */}
      <div
        className="meow-widget"
        onPointerDown={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
      >
        <div className="meow-widget-header">
          <Volume2 className="w-4 h-4 text-orange-500" />
          <span>Meow Volume</span>
          <span className="meow-widget-pct">{Math.round(volume * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={handleSliderInput}
          aria-label="Meow Volume"
          className="meow-slider"
        />
        <p className="meow-widget-tip">Drag slider to hear pitch-reactive meows!</p>
      </div>

      {/* Main HiDPI Canvas for Cat, Yarn, Treats & Particles */}
      <canvas ref={canvasRef} className="playground-canvas" />
    </div>
  );
};
