import type { CatBreed, CatMood, FishTreat, Particle } from '../types';

export interface CatRenderState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: number; // -1 (left) to +1 (right), smoothly interpolated
  scale: number;
  breed: CatBreed;
  mood: CatMood;
  time: number;
  lookX: number;
  lookY: number;
  blinkAmount: number;
  leftPawLift: number;
  rightPawLift: number;
  scratchPhase: number;
  scratchIntensity: number;
  dizzyIntensity: number;
  napProgress: number;
  purrIntensity: number;
  trottingPhase: number;
  meowPulse: number;
  squashX: number;
  squashY: number;
}

export interface YarnState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rotation: number;
  trail: Array<{ x: number; y: number }>;
}

function drawRoundedEllipse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rot = 0
): void {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), rot, 0, Math.PI * 2);
}

/**
 * Shades a hex color slightly darker for far-side legs & depth.
 */
function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const r = Math.max(0, Math.min(255, Math.round(((num >> 16) & 0xff) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((num >> 8) & 0xff) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((num & 0xff) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}

export function drawYarnBall(
  ctx: CanvasRenderingContext2D,
  yarn: YarnState,
  isDark: boolean
): void {
  const { x, y, radius, rotation, trail } = yarn;

  if (trail.length > 1) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(trail[0].x, trail[0].y);
    for (let i = 1; i < trail.length - 1; i++) {
      const xc = (trail[i].x + trail[i + 1].x) / 2;
      const yc = (trail[i].y + trail[i + 1].y) / 2;
      ctx.quadraticCurveTo(trail[i].x, trail[i].y, xc, yc);
    }
    ctx.lineTo(x, y);
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = isDark ? 'rgba(0, 0, 0, 0.45)' : 'rgba(15, 23, 42, 0.16)';
  drawRoundedEllipse(ctx, 0, radius * 0.88, radius * 0.9, radius * 0.3);
  ctx.fill();

  ctx.rotate(rotation);

  const grad = ctx.createRadialGradient(
    -radius * 0.32,
    -radius * 0.35,
    radius * 0.15,
    0,
    0,
    radius
  );
  grad.addColorStop(0, '#fda4af');
  grad.addColorStop(0.55, '#f43f5e');
  grad.addColorStop(1, '#be123c');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius - 1, 0, Math.PI * 2);
  ctx.clip();

  ctx.strokeStyle = 'rgba(255, 241, 242, 0.52)';
  ctx.lineWidth = 2.2;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.ellipse(i * 4, 0, radius * 0.85, radius * 0.36, 0.45, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(136, 19, 55, 0.42)';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(0, i * 4.5, radius * 0.9, radius * 0.32, -0.55, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  drawRoundedEllipse(ctx, -radius * 0.32, -radius * 0.35, radius * 0.24, radius * 0.13, -0.5);
  ctx.fill();

  ctx.restore();
}

export function drawFishTreat(
  ctx: CanvasRenderingContext2D,
  treat: FishTreat,
  isDark: boolean
): void {
  ctx.save();
  ctx.translate(treat.x, treat.y);
  ctx.rotate(treat.rotation);

  ctx.fillStyle = isDark ? 'rgba(0,0,0,0.4)' : 'rgba(15,23,42,0.14)';
  drawRoundedEllipse(ctx, 0, 9, 13, 4);
  ctx.fill();

  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.moveTo(-9, 0);
  ctx.lineTo(-17, -7);
  ctx.lineTo(-15, 0);
  ctx.lineTo(-17, 7);
  ctx.closePath();
  ctx.fill();

  const bodyGrad = ctx.createLinearGradient(0, -8, 0, 8);
  bodyGrad.addColorStop(0, '#fdba74');
  bodyGrad.addColorStop(0.5, '#f97316');
  bodyGrad.addColorStop(1, '#ea580c');
  ctx.fillStyle = bodyGrad;
  drawRoundedEllipse(ctx, 0, 0, 11, 6.5);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 247, 237, 0.65)';
  drawRoundedEllipse(ctx, 1, 2.2, 6.5, 2.2);
  ctx.fill();

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(6.2, -1.3, 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(6.6, -1.8, 0.55, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawParticles(
  ctx: CanvasRenderingContext2D,
  particles: Particle[]
): void {
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);

    if (p.kind === 'heart') {
      const s = p.size;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(s * 0.5, -s * 0.35, s * 1.15, s * 0.25, 0, s * 1.05);
      ctx.bezierCurveTo(-s * 1.15, s * 0.25, -s * 0.5, -s * 0.35, 0, s * 0.35);
      ctx.fill();
    } else if (p.kind === 'zzz') {
      ctx.fillStyle = p.color;
      ctx.font = `700 ${Math.round(p.size)}px "Fredoka", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Z', 0, 0);
    } else if (p.kind === 'star') {
      ctx.fillStyle = p.color;
      const spikes = 4;
      const outer = p.size;
      const inner = p.size * 0.42;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const a = (i * Math.PI) / spikes;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
    } else if (p.kind === 'paw') {
      ctx.fillStyle = p.color;
      const s = p.size;
      drawRoundedEllipse(ctx, 0, s * 0.25, s * 0.46, s * 0.36);
      ctx.fill();
      const toes = [
        [-s * 0.42, -s * 0.22],
        [-s * 0.14, -s * 0.42],
        [s * 0.14, -s * 0.42],
        [s * 0.42, -s * 0.22],
      ];
      for (const [tx, ty] of toes) {
        ctx.beginPath();
        ctx.arc(tx, ty, s * 0.16, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.kind === 'ripple') {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.kind === 'crumb') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

interface LegParams {
  hipX: number;
  hipY: number;
  phase: number;
  walkMix: number;
  gallopMix: number;
  isFront: boolean;
  isFar: boolean;
  pawWaveLift: number;
  scratchPhase: number;
  scratchIntensity: number;
  napProgress: number;
  upperColor: string;
  pawColor: string;
  pawPadColor: string;
  isDark: boolean;
}

/**
 * Draws a single 2-segment articulated cat leg (thigh/shoulder -> knee/elbow -> paw)
 * using smooth elliptical paw paths so walking & galloping look supple and organic.
 */
function drawArticulatedLeg(ctx: CanvasRenderingContext2D, p: LegParams): void {
  const groundY = 29;
  const sinP = Math.sin(p.phase);
  const cosP = Math.cos(p.phase);

  // Horizontal stride & vertical lift
  const strideLen = (10.5 * p.walkMix + 5.5 * p.gallopMix) * (1 - p.napProgress);
  const liftHeight = (7.5 * p.walkMix + 4 * p.gallopMix) * (1 - p.napProgress);

  let footX = p.hipX - cosP * strideLen;
  let footY = groundY - Math.max(0, sinP) * liftHeight;

  // Tuck legs neatly under body when napping into a cat loaf
  if (p.napProgress > 0.01) {
    const tuckedX = p.isFront ? p.hipX + 5 : p.hipX + 4;
    const tuckedY = groundY - 4 * p.napProgress;
    footX = footX * (1 - p.napProgress) + tuckedX * p.napProgress;
    footY = footY * (1 - p.napProgress) + tuckedY * p.napProgress;
  }

  // Front paw wave/bat reaction on left or right click
  if (p.isFront && p.pawWaveLift > 0.05) {
    footX += p.pawWaveLift * 13;
    footY -= p.pawWaveLift * 15;
  }

  // Upward scratching motion on scroll wheel (front paws alternate high up)
  if (p.isFront && p.scratchIntensity > 0.02) {
    const sPhase = p.scratchPhase + (p.isFar ? Math.PI : 0);
    const scratchX = p.hipX + 19 + Math.cos(sPhase) * 5.5;
    const scratchY = p.hipY - 17 + Math.sin(sPhase) * 12;
    footX = footX * (1 - p.scratchIntensity) + scratchX * p.scratchIntensity;
    footY = footY * (1 - p.scratchIntensity) + scratchY * p.scratchIntensity;
  } else if (!p.isFront && p.scratchIntensity > 0.02) {
    // Hind legs brace slightly forward on the ground while rearing up
    const braceX = p.hipX + (p.isFar ? 4.5 : 1.5);
    footX = footX * (1 - p.scratchIntensity) + braceX * p.scratchIntensity;
    footY = footY * (1 - p.scratchIntensity) + groundY * p.scratchIntensity;
  }

  // Natural feline joint bend (front elbow slightly back/down while scratching, hind knee forward)
  const midX =
    (p.hipX + footX) * 0.5 +
    (p.isFront ? -2.2 - p.scratchIntensity * 1.5 : 2.6) +
    Math.max(0, sinP) * 2.0 * (1 - p.scratchIntensity);
  const midY =
    (p.hipY + footY) * 0.5 +
    (p.isFront ? 0.5 + p.scratchIntensity * 3.5 : -1.2);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Upper limb
  ctx.strokeStyle = p.upperColor;
  ctx.lineWidth = p.isFront ? 8.2 : 9.2;
  ctx.beginPath();
  ctx.moveTo(p.hipX, p.hipY);
  ctx.quadraticCurveTo(midX, midY, footX, footY - 1.5);
  ctx.stroke();

  // Lower limb / sock transition
  ctx.strokeStyle = p.pawColor;
  ctx.lineWidth = 6.6;
  ctx.beginPath();
  ctx.moveTo(midX, midY);
  ctx.lineTo(footX, footY - 1);
  ctx.stroke();

  // Soft oval paw
  const pawTilt = p.isFront
    ? p.scratchIntensity > 0.15
      ? (-0.75 + Math.sin(p.scratchPhase + (p.isFar ? Math.PI : 0)) * 0.25) * p.scratchIntensity
      : p.pawWaveLift > 0.1
        ? -0.55 * p.pawWaveLift
        : Math.max(-0.32, Math.min(0.32, cosP * 0.22 * p.walkMix))
    : Math.max(-0.32, Math.min(0.32, cosP * 0.22 * p.walkMix));

  ctx.translate(footX + 1.8, footY);
  ctx.rotate(pawTilt);

  ctx.fillStyle = p.pawColor;
  drawRoundedEllipse(ctx, 0, 0, 5.4, 3.6);
  ctx.fill();

  ctx.strokeStyle = p.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.1)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Cute pink toe beans revealed when batting or scratching upwards!
  if (p.isFront && (p.pawWaveLift > 0.22 || p.scratchIntensity > 0.25)) {
    ctx.globalAlpha = Math.min(
      1,
      Math.max((p.pawWaveLift - 0.15) * 1.4, (p.scratchIntensity - 0.2) * 1.2)
    );
    ctx.fillStyle = p.pawPadColor;
    ctx.beginPath();
    ctx.arc(0.5, 0.8, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(3.2, -0.5, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawCat(
  ctx: CanvasRenderingContext2D,
  cat: CatRenderState,
  isDark: boolean
): void {
  const {
    x,
    y,
    vx,
    vy,
    facing,
    scale,
    breed,
    time,
    lookX,
    lookY,
    blinkAmount,
    leftPawLift,
    rightPawLift,
    scratchPhase,
    scratchIntensity,
    dizzyIntensity,
    napProgress,
    purrIntensity,
    trottingPhase,
    meowPulse,
    squashX,
    squashY,
  } = cat;

  const speed = Math.hypot(vx, vy);
  const walkMix = Math.min(1, speed / 90);
  const gallopMix = Math.max(0, Math.min(1, (speed - 280) / 360));
  const breathe =
    Math.sin(time * (napProgress > 0.5 ? 2.1 : 3.2)) *
    (napProgress > 0.5 ? 0.04 : 0.018);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Ground shadow scaled to quadruped body length
  const shadowRx = 33 + walkMix * 5 - scratchIntensity * 8 + napProgress * 4;
  const shadowY = 30.5 + napProgress * 1.5;
  ctx.fillStyle = isDark ? 'rgba(0, 0, 0, 0.45)' : 'rgba(15, 23, 42, 0.15)';
  drawRoundedEllipse(ctx, 0, shadowY, shadowRx, 8.5);
  ctx.fill();

  // Smooth horizontal turn-around scaling (`facing` in [-1, 1])
  const facingSign = facing >= 0 ? 1 : -1;
  const turnSquash = Math.max(0.32, Math.abs(facing));
  const bodyBob =
    walkMix * Math.abs(Math.sin(trottingPhase)) * -3.2 * (1 - scratchIntensity) +
    napProgress * 8.5 * (1 - scratchIntensity) +
    (purrIntensity > 0.2 ? Math.sin(time * 16) * 0.6 : 0);
  const bodyPitch =
    (Math.sin(trottingPhase) * 0.06 * walkMix +
      Math.max(-0.18, Math.min(0.18, vy * 0.00035)) * facingSign) *
    (1 - napProgress) *
    (1 - scratchIntensity);

  ctx.scale(facingSign * turnSquash * squashX, squashY);
  ctx.translate(0, bodyBob);
  ctx.rotate(bodyPitch);

  // Determine diagonal trot phases vs bounding gallop phases
  const phaseFrontNear = trottingPhase;
  const phaseBackFar = trottingPhase + 0.35 * (1 - gallopMix); // diagonal pair
  const phaseFrontFar = trottingPhase + Math.PI * (1 - gallopMix * 0.72);
  const phaseBackNear = trottingPhase + Math.PI * (1 - gallopMix * 0.72) + 0.35;

  const farLegCoat = shadeHex(breed.pointsColor ?? breed.secondaryCoat, 0.88);
  const nearLegCoat = breed.pointsColor ?? breed.coat;
  const basePaw =
    breed.pointsColor ?? (breed.id === 'tuxedo' ? '#ffffff' : breed.belly);
  const farPaw = shadeHex(basePaw, 0.9);

  // --- 1. FAR HIND LEG (stays planted on ground while rearing up to scratch) ---
  drawArticulatedLeg(ctx, {
    hipX: -16,
    hipY: 11,
    phase: phaseBackFar,
    walkMix: walkMix * (1 - scratchIntensity),
    gallopMix: gallopMix * (1 - scratchIntensity),
    isFront: false,
    isFar: true,
    pawWaveLift: 0,
    scratchPhase,
    scratchIntensity,
    napProgress: napProgress * (1 - scratchIntensity),
    upperColor: farLegCoat,
    pawColor: farPaw,
    pawPadColor: breed.pawPad,
    isDark,
  });

  // --- REAR-HIP PIVOT FOR REARING UP WHEN SCRATCHING ---
  const rearPivotX = -14;
  const rearPivotY = 12;
  const scratchRearPitch = -0.64 * scratchIntensity;

  ctx.save();
  ctx.translate(rearPivotX, rearPivotY);
  ctx.rotate(scratchRearPitch);
  ctx.translate(-rearPivotX, -rearPivotY);

  // --- 2. ARTICULATED S-WAVE TAIL (anchored at rear hip) ---
  const tailSpeed =
    scratchIntensity > 0.2 ? 9.5 : purrIntensity > 0.2 ? 6.5 : walkMix > 0.2 ? 7.5 : 2.4;
  const tailAmp = napProgress > 0.5 ? 2 : purrIntensity > 0.2 || scratchIntensity > 0.2 ? 10 : 7;
  const tailWaveA = Math.sin(time * tailSpeed) * tailAmp;
  const tailWaveB = Math.cos(time * tailSpeed - 0.8) * tailAmp * 1.2;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = breed.pointsColor ?? breed.coat;
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  if (napProgress > 0.5 && scratchIntensity < 0.2) {
    // Cozy wrapped tail around front when napping
    ctx.moveTo(-21, 14);
    ctx.bezierCurveTo(-34, 24, -10, 32, 16, 26);
  } else {
    const tailTipX = -38 - walkMix * 6 + tailWaveB * 0.35;
    const tailTipY = -16 + walkMix * 10 + scratchIntensity * 14 + tailWaveA;
    ctx.moveTo(-21, 4);
    ctx.bezierCurveTo(
      -34,
      3 + tailWaveA * 0.35,
      -40 + tailWaveB * 0.4,
      -9 + tailWaveA * 0.6 + scratchIntensity * 8,
      tailTipX,
      tailTipY
    );
  }
  ctx.stroke();

  // Tail tip accent (Tuxedo / Snowball)
  if ((breed.id === 'tuxedo' || breed.id === 'snowball') && (napProgress <= 0.5 || scratchIntensity >= 0.2)) {
    ctx.fillStyle = '#ffffff';
    const tailTipX = -38 - walkMix * 6 + tailWaveB * 0.35;
    const tailTipY = -16 + walkMix * 10 + scratchIntensity * 14 + tailWaveA;
    ctx.beginPath();
    ctx.arc(tailTipX, tailTipY, 4.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // --- 3. FAR FRONT LEG (reaches up to scratch!) ---
  drawArticulatedLeg(ctx, {
    hipX: 14,
    hipY: 10,
    phase: phaseFrontFar,
    walkMix,
    gallopMix,
    isFront: true,
    isFar: true,
    pawWaveLift: rightPawLift,
    scratchPhase,
    scratchIntensity,
    napProgress: napProgress * (1 - scratchIntensity),
    upperColor: farLegCoat,
    pawColor: farPaw,
    pawPadColor: breed.pawPad,
    isDark,
  });

  // --- 3. SUPPLE QUADRUPED TORSO & NECK ---
  const spineFlex = Math.sin(trottingPhase) * 2.2 * walkMix;
  const torsoStretch = 1 + breathe + gallopMix * 0.1 + napProgress * 0.08;
  const torsoHeight = 1 - breathe * 0.6 - napProgress * 0.14;

  ctx.save();
  ctx.scale(torsoStretch, torsoHeight);

  // Supple curved back & chest body path
  ctx.fillStyle = breed.coat;
  ctx.beginPath();
  ctx.moveTo(-21, 5);
  // Arched spine curve from rump to shoulder
  ctx.bezierCurveTo(-16, -9 - spineFlex, 8, -10 - spineFlex, 19, -2);
  // Chest curve down to front belly
  ctx.bezierCurveTo(27, 4, 25, 17, 13, 18);
  // Tucked waist & belly back to hindquarter
  ctx.bezierCurveTo(2, 19 - spineFlex * 0.5, -14, 19, -22, 13);
  ctx.bezierCurveTo(-27, 9, -26, 2, -21, 5);
  ctx.closePath();
  ctx.fill();

  // Coat markings clipped inside torso
  ctx.save();
  ctx.clip();

  // Belly / chest bib
  ctx.fillStyle = breed.belly;
  drawRoundedEllipse(ctx, 13, 14, 13, 9, -0.35);
  ctx.fill();
  drawRoundedEllipse(ctx, -2, 17, 16, 6);
  ctx.fill();

  if (breed.patchColorA && breed.patchColorB) {
    ctx.fillStyle = breed.patchColorA;
    drawRoundedEllipse(ctx, -10, -2, 12, 9, 0.25);
    ctx.fill();
    ctx.fillStyle = breed.patchColorB;
    drawRoundedEllipse(ctx, 6, 1, 10, 8, -0.3);
    ctx.fill();
  }

  if (breed.stripeColor) {
    ctx.strokeStyle = breed.stripeColor;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    [-12, -4, 4, 11].forEach((sx) => {
      ctx.moveTo(sx, -9);
      ctx.quadraticCurveTo(sx - 1.5, -2, sx + 0.5, 3);
    });
    ctx.stroke();
  }
  ctx.restore();

  // Soft outline on light coats
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.08)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.restore();

  // --- 4. NEAR FRONT LEG (in front of torso, reaches up to scratch) ---
  drawArticulatedLeg(ctx, {
    hipX: 15,
    hipY: 10,
    phase: phaseFrontNear,
    walkMix,
    gallopMix,
    isFront: true,
    isFar: false,
    pawWaveLift: leftPawLift,
    scratchPhase,
    scratchIntensity,
    napProgress: napProgress * (1 - scratchIntensity),
    upperColor: nearLegCoat,
    pawColor: basePaw,
    pawPadColor: breed.pawPad,
    isDark,
  });

  // --- 5. COLLAR & GOLDEN BELL (around neck) ---
  if (napProgress < 0.85 || scratchIntensity > 0.2) {
    ctx.save();
    ctx.translate(18, -1);
    ctx.rotate(-0.42);
    ctx.strokeStyle = breed.collar;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.quadraticCurveTo(0, 4, 9, 0);
    ctx.stroke();

    const bellSwing =
      Math.sin(time * 9) * Math.min(2.4, speed * 0.008 + meowPulse * 2.5 + scratchIntensity * 1.5);
    ctx.fillStyle = breed.bell;
    ctx.beginPath();
    ctx.arc(4 + bellSwing, 5.5, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.arc(2.9 + bellSwing, 4.4, 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // --- 6. EXPRESSIVE 3/4 HEAD ---
  const headBob =
    napProgress > 0.5 && scratchIntensity < 0.2
      ? napProgress * 9
      : Math.sin(trottingPhase) * 1.4 * walkMix * (1 - scratchIntensity) + Math.sin(time * 3.1) * 0.7;
  const headTilt =
    dizzyIntensity > 0.1
      ? Math.sin(time * 11) * 0.2 * dizzyIntensity
      : Math.max(-0.18, Math.min(0.18, lookY * 0.14)) * (1 - napProgress) +
        0.24 * scratchIntensity;

  ctx.save();
  ctx.translate(22 - napProgress * 3, -12 + headBob);
  ctx.rotate(headTilt);

  // Ears
  const earTwitchL = Math.sin(time * 11.7) > 0.97 ? -0.15 : 0;
  const earTwitchR = Math.cos(time * 9.3) > 0.97 ? 0.15 : 0;

  const drawEar = (ex: number, ey: number, side: -1 | 1, twitch: number) => {
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(side * 0.2 + twitch);

    let earColor = breed.pointsColor ?? breed.coat;
    if (breed.id === 'calico') {
      earColor = side === -1 ? breed.patchColorA! : breed.patchColorB!;
    }
    ctx.fillStyle = earColor;
    ctx.beginPath();
    ctx.moveTo(-7.5, 5);
    ctx.quadraticCurveTo(-1, -14, 2, -15);
    ctx.quadraticCurveTo(7.5, -5, 7.5, 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = breed.earInner;
    ctx.beginPath();
    ctx.moveTo(-3.8, 3.5);
    ctx.quadraticCurveTo(0, -8.5, 1.4, -9.5);
    ctx.quadraticCurveTo(4.2, -2.5, 4.2, 4);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  };

  drawEar(-7, -12, -1, earTwitchL);
  drawEar(9, -11, 1, earTwitchR);

  // Head silhouette (slightly angled 3/4 forward)
  ctx.fillStyle = breed.coat;
  drawRoundedEllipse(ctx, 2, 0, 19, 16.5);
  ctx.fill();

  ctx.save();
  drawRoundedEllipse(ctx, 2, 0, 19, 16.5);
  ctx.clip();

  if (breed.id === 'tuxedo') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(4, -2);
    ctx.lineTo(-14, 17);
    ctx.lineTo(22, 17);
    ctx.closePath();
    ctx.fill();
  } else if (breed.id === 'calico') {
    ctx.fillStyle = breed.patchColorA!;
    drawRoundedEllipse(ctx, -11, -8, 11, 9, -0.3);
    ctx.fill();
    ctx.fillStyle = breed.patchColorB!;
    drawRoundedEllipse(ctx, 14, -7, 10, 8, 0.3);
    ctx.fill();
  } else if (breed.id === 'siamese') {
    ctx.fillStyle = breed.pointsColor!;
    drawRoundedEllipse(ctx, 5, 2, 11.5, 9.5);
    ctx.fill();
  } else if (breed.stripeColor) {
    ctx.strokeStyle = breed.stripeColor;
    ctx.lineWidth = 2.3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, -14);
    ctx.lineTo(-0.5, -8.5);
    ctx.moveTo(3, -14.5);
    ctx.lineTo(3, -8);
    ctx.moveTo(8, -14);
    ctx.lineTo(6.5, -8.5);
    ctx.stroke();
  }
  ctx.restore();

  // Muzzle puffs
  if (breed.id !== 'midnight' && breed.id !== 'siamese') {
    ctx.fillStyle = breed.belly;
    drawRoundedEllipse(ctx, 0.5, 5.5, 5.5, 4.2);
    ctx.fill();
    drawRoundedEllipse(ctx, 8.5, 5.5, 5.5, 4.2);
    ctx.fill();
  }

  // Rosy cheeks
  if (purrIntensity > 0.1 || breed.id === 'snowball') {
    ctx.fillStyle = `rgba(244, 114, 182, ${0.2 + purrIntensity * 0.35})`;
    drawRoundedEllipse(ctx, -6, 4.5, 3.6, 2.2);
    ctx.fill();
    drawRoundedEllipse(ctx, 13.5, 4.5, 3.6, 2.2);
    ctx.fill();
  }

  // Eyes (adjusted into 3/4 view, pupils track global cursor)
  const localLookX = lookX * facingSign;
  const drawEye = (ex: number, ey: number, eyeCol: string) => {
    ctx.save();
    ctx.translate(ex, ey);

    if (napProgress > 0.45) {
      ctx.strokeStyle =
        breed.id === 'midnight' || breed.id === 'tuxedo' ? '#cbd5e1' : '#334155';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, -1, 3.8, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (dizzyIntensity > 0.25) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      const spin = time * 14;
      for (let t = 0; t < 15; t++) {
        const a = t * 0.55 + spin;
        const r = t * 0.27;
        const sx = Math.cos(a) * r;
        const sy = Math.sin(a) * r;
        if (t === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (purrIntensity > 0.35) {
      ctx.strokeStyle = breed.id === 'midnight' ? '#fde68a' : '#1e293b';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 2.2, 4, 1.15 * Math.PI, 1.85 * Math.PI);
      ctx.stroke();
      ctx.restore();
      return;
    }

    const openScale = Math.max(0.08, 1 - blinkAmount);
    ctx.scale(1, openScale);

    ctx.fillStyle = eyeCol;
    ctx.beginPath();
    ctx.arc(0, 0, 4.6, 0, Math.PI * 2);
    ctx.fill();

    const px = Math.max(-1.6, Math.min(1.6, localLookX * 1.8));
    const py = Math.max(-1.4, Math.min(1.4, lookY * 1.6));
    ctx.fillStyle = '#0f172a';
    drawRoundedEllipse(ctx, px, py, 2.3, 3.2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px - 1, py - 1.2, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px + 1, py + 1, 0.65, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  drawEye(-2.2, -1.2, breed.eyeColor);
  drawEye(11.2, -1.2, breed.eyeSecondaryColor ?? breed.eyeColor);

  // Nose & Mouth
  ctx.fillStyle = breed.nose;
  ctx.beginPath();
  ctx.moveTo(2.4, 3);
  ctx.lineTo(7.2, 3);
  ctx.lineTo(4.8, 5.6);
  ctx.closePath();
  ctx.fill();

  const mouthStroke =
    breed.id === 'midnight' || breed.id === 'siamese' ? '#94a3b8' : '#334155';
  ctx.strokeStyle = mouthStroke;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';

  if (meowPulse > 0.15) {
    ctx.fillStyle = '#fb7185';
    drawRoundedEllipse(ctx, 4.8, 7.8, 2.9, 2.5 * Math.min(1.3, meowPulse + 0.3));
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(2.4, 6.5, 2.3, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(7.2, 6.5, 2.3, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  }

  // Whiskers
  ctx.strokeStyle =
    breed.id === 'midnight' ? 'rgba(226, 232, 240, 0.52)' : 'rgba(51, 65, 85, 0.42)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-6, 3.5);
  ctx.lineTo(-17, 1.8);
  ctx.moveTo(-6, 6);
  ctx.lineTo(-18, 6.4);
  ctx.moveTo(14, 3.5);
  ctx.lineTo(25, 1.8);
  ctx.moveTo(14, 6);
  ctx.lineTo(26, 6.4);
  ctx.stroke();

  // Dizzy stars
  if (dizzyIntensity > 0.2) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, dizzyIntensity);
    for (let s = 0; s < 3; s++) {
      const ang = time * 5.2 + (s * Math.PI * 2) / 3;
      const sx = 2 + Math.cos(ang) * 18;
      const sy = -22 + Math.sin(ang) * 4.5;
      ctx.fillStyle = s % 2 === 0 ? '#fbbf24' : '#fde047';
      ctx.beginPath();
      ctx.arc(sx, sy, 3.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore(); // end head

  // --- 7. PLAYFUL UPWARD CLAW-SWIPE LINES WHEN SCRATCHING ---
  if (scratchIntensity > 0.18) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.9, scratchIntensity * 0.9);
    ctx.strokeStyle = isDark ? 'rgba(253, 186, 116, 0.9)' : 'rgba(249, 115, 22, 0.78)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    const swipeOffset = Math.sin(scratchPhase) * 5;
    for (let i = 0; i < 3; i++) {
      const sy = -18 + i * 5.5 + swipeOffset * (i % 2 === 0 ? 1 : -0.8);
      ctx.beginPath();
      ctx.moveTo(41 + i * 2.5, sy - 6);
      ctx.quadraticCurveTo(47 + i * 2.5, sy, 43 + i * 2.5, sy + 7);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore(); // end rear-hip pivot

  // --- 8. NEAR HIND LEG (planted on ground in front of hip) ---
  drawArticulatedLeg(ctx, {
    hipX: -15,
    hipY: 11,
    phase: phaseBackNear,
    walkMix: walkMix * (1 - scratchIntensity),
    gallopMix: gallopMix * (1 - scratchIntensity),
    isFront: false,
    isFar: false,
    pawWaveLift: 0,
    scratchPhase,
    scratchIntensity,
    napProgress: napProgress * (1 - scratchIntensity),
    upperColor: nearLegCoat,
    pawColor: basePaw,
    pawPadColor: breed.pawPad,
    isDark,
  });

  ctx.restore(); // end cat
}
