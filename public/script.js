// Startanimation: Der Gutschein wird Schicht für Schicht „gedruckt“, danach fällt
// einmalig Konfetti. Antippen oder ein Tastendruck überspringt den Druck.

const PRINT_TIME = 5000; // ms
const LAYERS = 30;
const FILAMENTS = ['--blue', '--teal', '--orange', '--pink']; // von unten nach oben

const COLORS = ['#e5246e', '#ff7a1a', '#00a394', '#2f5bea', '#ffffff']; // Konfetti
const PIECES = 80;
const DURATION = 2800; // ms

const voucher = document.querySelector('.voucher');

// style.css hält die Karte mit einer Warteanimation verborgen, aber nur wenn
// Bewegung erwünscht ist. Läuft sie nicht (mehr), bleibt die Karte einfach stehen.
if (voucher.getAnimations?.().length) printVoucher();

function printVoucher() {
  const add = (className, parent) => {
    const element = document.createElement('div');
    element.className = className;
    parent.append(element);
    return element;
  };
  const stage = voucher.parentElement;
  const layerBox = add('layers', stage);
  const gantry = add('gantry', stage);
  const nozzle = add('nozzle', add('track', gantry));
  const status = add('status', stage);
  for (const element of [layerBox, gantry, status]) element.setAttribute('aria-hidden', 'true');

  // Je ein farbiger Streifen pro Schicht; ungerade Schichten laufen von rechts nach links.
  const layers = Array.from({ length: LAYERS }, (_, i) => {
    const layer = add('layer', layerBox);
    layer.style.bottom = `${(i / LAYERS) * 100}%`;
    layer.style.height = `calc(${100 / LAYERS}% + 1px)`;
    layer.style.background = filament(i);
    layer.style.transformOrigin = i % 2 ? 'right' : 'left';
    return layer;
  });

  let start;
  let frame;
  let current = -1;

  const draw = (now) => {
    start ??= now;
    // Der erste Frame kann knapp vor dem Startwert liegen, daher nie unter 0.
    const progress = (Math.max(0, now - start) / PRINT_TIME) * LAYERS;
    if (progress >= LAYERS) {
      finish();
      return;
    }

    const index = Math.floor(progress);
    const done = progress - index; // Anteil der laufenden Schicht
    const leftward = index % 2 === 1;
    const x = `${(leftward ? 1 - done : done) * 100}%`;
    const top = `${(1 - (index + 1) / LAYERS) * 100}%`; // Oberkante der laufenden Schicht
    const base = `${(1 - index / LAYERS) * 100}%`; // Oberkante der fertigen Schichten

    if (index !== current) {
      for (let i = Math.max(current, 0); i < index; i++) coolDown(layers[i]);
      current = index;
      gantry.style.top = top;
      nozzle.style.color = filament(index);
      status.textContent =
        `Schicht ${index + 1}/${LAYERS} · ${Math.round(((index + 1) / LAYERS) * 100)} %`;
    }

    // Sichtbar sind alle fertigen Schichten und die laufende bis zur Düse.
    const [left, right] = leftward ? [base, top] : [top, base];
    voucher.style.clipPath =
      `polygon(0 ${left}, ${x} ${left}, ${x} ${right}, 100% ${right}, 100% 100%, 0 100%)`;
    layers[index].style.transform = `scaleX(${done})`;
    nozzle.style.left = x;
    frame = requestAnimationFrame(draw);
  };

  const finish = () => {
    cancelAnimationFrame(frame);
    removeEventListener('pointerdown', finish);
    removeEventListener('keydown', finish);
    voucher.style.clipPath = '';
    layers.slice(Math.max(current, 0)).forEach(coolDown);
    gantry.classList.add('parked');
    status.remove();
    setTimeout(() => {
      layerBox.remove();
      gantry.remove();
    }, 800); // nach dem Auskühlen, siehe style.css
    throwConfetti();
  };

  addEventListener('pointerdown', finish);
  addEventListener('keydown', finish);
  draw(performance.now()); // Startzustand setzen, bevor die Warteanimation endet
  voucher.classList.add('started');
}

function filament(layer) {
  return `var(${FILAMENTS[Math.floor((layer / LAYERS) * FILAMENTS.length)]})`;
}

function coolDown(layer) {
  layer.style.transform = 'none';
  layer.classList.add('cooling');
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
