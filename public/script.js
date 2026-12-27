// Startanimation: Antippen überspringt den „Druck“, danach fällt einmalig Konfetti.
// Die Druckanimation selbst steht in style.css. Läuft sie nicht (z. B. bei
// reduzierter Bewegung), passiert hier nichts.

const COLORS = ['#e5246e', '#ff7a1a', '#00a394', '#2f5bea', '#ffffff'];
const PIECES = 80;
const DURATION = 2800; // ms

const [printing] = document.querySelector('.voucher').getAnimations?.() ?? [];

if (printing) {
  const skip = () => document.getAnimations().forEach((animation) => animation.finish());
  addEventListener('pointerdown', skip);
  addEventListener('keydown', skip);

  printing.finished.then(() => {
    removeEventListener('pointerdown', skip);
    removeEventListener('keydown', skip);
    throwConfetti();
  });
}

function throwConfetti() {
  const canvas = document.createElement('canvas');
  canvas.className = 'confetti';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);

  const width = innerWidth;
  const height = innerHeight;
  const scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');

  const random = (min, max) => min + Math.random() * (max - min);
  // Start am oberen Rand, leicht versetzt; Geschwindigkeiten in px/s.
  const pieces = Array.from({ length: PIECES }, () => ({
    x: random(0, width),
    y: random(-0.35 * height, -10),
    vx: random(-40, 40),
    vy: random(0.35, 0.6) * height,
    size: random(5, 10),
    angle: random(0, Math.PI),
    spin: random(-5, 5),
    color: COLORS[Math.floor(random(0, COLORS.length))],
  }));

  let start;
  requestAnimationFrame(function draw(now) {
    start ??= now;
    const elapsed = now - start;
    if (elapsed >= DURATION) {
      canvas.remove();
      return;
    }

    const t = elapsed / 1000;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = Math.min(1, (DURATION - elapsed) / 700); // am Ende ausblenden

    for (const p of pieces) {
      ctx.save();
      ctx.translate(p.x + p.vx * t, p.y + p.vy * t);
      ctx.rotate(p.angle + p.spin * t);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    }
    requestAnimationFrame(draw);
  });
}
