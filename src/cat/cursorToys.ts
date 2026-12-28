import type { CursorToyId } from '../types';

export interface CursorToyOption {
  id: CursorToyId;
  name: string;
  emoji: string;
  tagline: string;
}

export const CURSOR_TOYS: CursorToyOption[] = [
  { id: 'default', name: 'Pointer', emoji: '🖱️', tagline: 'Standard mouse cursor' },
  { id: 'laser', name: 'Laser', emoji: '🔴', tagline: 'Glowing red dot cats obsess over' },
  { id: 'feather', name: 'Feather', emoji: '🪶', tagline: 'Swaying colorful feather wand' },
  { id: 'mouse', name: 'Toy Mouse', emoji: '🐭', tagline: 'Plush wind-up mouse lure' },
  { id: 'butterfly', name: 'Butterfly', emoji: '🦋', tagline: 'Fluttering golden-blue butterfly' },
  { id: 'fish', name: 'Fish Lure', emoji: '🐟', tagline: 'Dangling orange fish toy' },
];

export interface CursorToyRenderState {
  toy: CursorToyId;
  x: number;
  y: number;
  vx: number;
  vy: number;
  time: number;
  trail: Array<{ x: number; y: number }>;
  isDark?: boolean;
}

export function drawCursorToy(
  ctx: CanvasRenderingContext2D,
  state: CursorToyRenderState
): void {
  const { toy, x, y, vx, vy, time, trail, isDark } = state;
  if (toy === 'default') return;

  const speed = Math.hypot(vx, vy);
  const lagAngle = Math.max(-0.85, Math.min(0.85, -vx * 0.0014));

  if (toy === 'laser') {
    // Laser shimmer trail when flicked fast
    if (trail.length > 1) {
      ctx.save();
      for (let i = 1; i < trail.length; i++) {
        const p0 = trail[i - 1];
        const p1 = trail[i];
        const t = i / trail.length;
        ctx.strokeStyle = `rgba(255, 40, 70, ${t * 0.35})`;
        ctx.lineWidth = 1.5 + t * 3.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Pulsing realistic laser dot
    const pulse = 1 + Math.sin(time * 18) * 0.12;
    ctx.save();
    ctx.translate(x, y);

    const halo = ctx.createRadialGradient(0, 0, 1, 0, 0, 20 * pulse);
    halo.addColorStop(0, 'rgba(255, 35, 65, 0.95)');
    halo.addColorStop(0.28, 'rgba(255, 24, 58, 0.55)');
    halo.addColorStop(0.6, 'rgba(239, 68, 68, 0.18)');
    halo.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 20 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Intense laser core
    ctx.fillStyle = '#fff1f2';
    ctx.beginPath();
    ctx.arc(0, 0, 3.4 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ff1f4b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 4.8 * pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
    return;
  }

  if (toy === 'feather') {
    ctx.save();
    ctx.translate(x, y);

    // Subtle wand tip dot
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.75)' : 'rgba(15,23,42,0.45)';
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // String & swinging feathers dangling down-right from pointer
    const sway = Math.sin(time * 5.2) * 0.14 + lagAngle;
    ctx.rotate(sway);

    ctx.strokeStyle = isDark ? 'rgba(226,232,240,0.55)' : 'rgba(71,85,105,0.5)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(4, 9, 6, 17);
    ctx.stroke();

    // Three layered colorful feathers
    const feathers = [
      { ang: -0.35, color: '#38bdf8', len: 18 },
      { ang: 0.28, color: '#f43f5e', len: 19 },
      { ang: -0.02, color: '#fbbf24', len: 22 },
    ];
    for (const f of feathers) {
      ctx.save();
      ctx.translate(6, 17);
      ctx.rotate(f.ang);
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.ellipse(0, f.len * 0.5, 4.2, f.len * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 1);
      ctx.lineTo(0, f.len * 0.85);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
    return;
  }

  if (toy === 'mouse') {
    ctx.save();
    ctx.translate(x, y);

    const moveAngle =
      speed > 15 ? Math.atan2(vy, vx) : Math.sin(time * 2.5) * 0.08;
    ctx.rotate(moveAngle);

    // Shadow
    ctx.fillStyle = isDark ? 'rgba(0,0,0,0.4)' : 'rgba(15,23,42,0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 5, 13, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wiggly pink tail
    const tailWag = Math.sin(time * 10) * 5;
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-11, 0);
    ctx.bezierCurveTo(-19, tailWag * 0.6, -24, -tailWag, -29, tailWag * 0.5);
    ctx.stroke();

    // Plush grey body
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12.5, 7.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ears
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.arc(5, -6, 4, 0, Math.PI * 2);
    ctx.arc(5, 6, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fda4af';
    ctx.beginPath();
    ctx.arc(5.3, -6, 2.2, 0, Math.PI * 2);
    ctx.arc(5.3, 6, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Eyes & pink nose
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(8.5, -2.5, 1.3, 0, Math.PI * 2);
    ctx.arc(8.5, 2.5, 1.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(12.5, 0, 2, 0, Math.PI * 2);
    ctx.fill();

    // Wind-up red key on top
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-3, 0, 2.8, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
    return;
  }

  if (toy === 'butterfly') {
    const hoverX = Math.sin(time * 4.2) * 3;
    const hoverY = Math.cos(time * 6.1) * 4;
    const flap = Math.abs(Math.sin(time * 16));
    const wingScale = 0.25 + flap * 0.75;

    ctx.save();
    ctx.translate(x + hoverX, y + hoverY);
    ctx.rotate(lagAngle * 0.6 + Math.sin(time * 3) * 0.12);

    // Shadow
    ctx.fillStyle = isDark ? 'rgba(0,0,0,0.35)' : 'rgba(15,23,42,0.12)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 10 * wingScale, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Left & Right Wings (upper + lower)
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.scale(side * wingScale, 1);

      // Upper wing
      const grad = ctx.createLinearGradient(0, -12, 16, 4);
      grad.addColorStop(0, '#38bdf8');
      grad.addColorStop(0.6, '#818cf8');
      grad.addColorStop(1, '#fbbf24');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(1, -2);
      ctx.bezierCurveTo(10, -18, 22, -10, 15, 2);
      ctx.closePath();
      ctx.fill();

      // Lower wing
      ctx.fillStyle = '#60a5fa';
      ctx.beginPath();
      ctx.moveTo(1, 1);
      ctx.bezierCurveTo(14, 2, 13, 14, 2, 9);
      ctx.closePath();
      ctx.fill();

      // Wing dot accent
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.arc(10, -5, 1.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });

    // Body & antennae
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.ellipse(0, 1, 1.8, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-0.5, -6);
    ctx.quadraticCurveTo(-4, -12, -6, -11);
    ctx.moveTo(0.5, -6);
    ctx.quadraticCurveTo(4, -12, 6, -11);
    ctx.stroke();

    ctx.restore();
    return;
  }

  if (toy === 'fish') {
    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.7)' : 'rgba(15,23,42,0.45)';
    ctx.beginPath();
    ctx.arc(0, 0, 2.3, 0, Math.PI * 2);
    ctx.fill();

    const swing = Math.sin(time * 5.8) * 0.18 + lagAngle;
    ctx.rotate(swing);

    ctx.strokeStyle = isDark ? 'rgba(226,232,240,0.55)' : 'rgba(71,85,105,0.5)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 15);
    ctx.stroke();

    ctx.translate(0, 22);
    ctx.rotate(Math.PI / 2);

    // Tail fin
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.lineTo(-15, -6);
    ctx.lineTo(-13, 0);
    ctx.lineTo(-15, 6);
    ctx.closePath();
    ctx.fill();

    // Fish body
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,247,237,0.7)';
    ctx.beginPath();
    ctx.ellipse(1, 2, 5.5, 2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(5.5, -1.2, 1.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
