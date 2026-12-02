/* Neve che cade, disegnata sul canvas sopra l'immagine (quindi finisce anche in foto e video). */
(() => {
'use strict';

// tre piani di profondità: i fiocchi vicini sono più grandi, veloci e sfocati
// r e sway in frazioni del lato corto, speed in altezze dello schermo al secondo
const LAYERS = [
  { n: 170, r: [0.0060, 0.0100], speed: [0.045, 0.070], sway: 0.010, alpha: 0.90, soft: 0.55 },
  { n: 90,  r: [0.0120, 0.0190], speed: [0.080, 0.115], sway: 0.020, alpha: 1.00, soft: 0.55 },
  { n: 24,  r: [0.0260, 0.0420], speed: [0.140, 0.200], sway: 0.032, alpha: 0.80, soft: 0.25 }
];

const between = ([a, b]) => a + (b - a) * Math.random();

const flakes = LAYERS.flatMap(l => Array.from({ length: l.n }, () => ({
  x: Math.random(), y: Math.random(),
  r: between(l.r), speed: between(l.speed),
  sway: l.sway, freq: 0.5 + Math.random(), phase: Math.random() * Math.PI * 2,
  alpha: l.alpha, soft: l.soft
})));

// un fiocco sfumato per piano, preparato una volta sola (più veloce di un gradiente per fiocco)
const sprites = new Map();
function sprite(soft) {
  let c = sprites.get(soft);
  if (c) return c;
  c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(soft, 'rgba(255,255,255,.95)');
  // alone grigio-azzurro: stacca il fiocco anche su muri chiari e cielo
  grad.addColorStop(soft + (1 - soft) * 0.6, 'rgba(120,140,175,.35)');
  grad.addColorStop(1, 'rgba(120,140,175,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  sprites.set(soft, c);
  return c;
}

const Snow = { enabled: true };

// la posizione dipende solo dal tempo: stessa velocità a qualsiasi frame rate
Snow.draw = (ctx, W, H, now = performance.now()) => {
  const t = now / 1000, S = Math.min(W, H);
  ctx.save();
  for (const f of flakes) {
    const r = f.r * S, span = H + r * 2;
    const y = ((f.y + t * f.speed) % 1) * span - r;       // esce in basso, rientra dall'alto
    const x = f.x * W + Math.sin(t * f.freq + f.phase) * f.sway * S;
    ctx.globalAlpha = f.alpha;
    ctx.drawImage(sprite(f.soft), x - r, y - r, r * 2, r * 2);
  }
  ctx.restore();
};

window.Snow = Snow;
})();
