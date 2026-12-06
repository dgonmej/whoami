/*
 * Prepara el avatar para que los ojos sigan al ratón y parpadeen (src/components/Hero.astro). Cada versión
 * (clara y oscura) tiene los ojos unos píxeles desplazados, así que se trata por separado:
 * - src/assets/avatar-{light,dark}-eye-holes.png: el avatar con los ojos huecos. El contorno se queda
 *   con su borde suave (semitransparente hacia dentro), así que lo que se pinta detrás (blanco, pupilas
 *   y párpados) queda recortado con el mismo suavizado que el dibujo, sin máscaras aparte;
 * - src/assets/eyes-whites-{light,dark}.png: el blanco de los ojos (lavanda arriba y blanco abajo, como
 *   en el dibujo), algo más grande que el hueco, para ponerlo detrás;
 * - src/lib/eyes.json: centro, tamaño y posición de reposo de la pupila de cada ojo, por versión (en
 *   píxeles del avatar de 480 × 600).
 * Se vuelve a ejecutar solo si cambia el avatar: node scripts/eyes.mjs
 */
import sharp from 'sharp';
import { writeFileSync } from 'node:fs';

const ASSETS = new URL('../src/assets/', import.meta.url).pathname;
// Un punto dentro del blanco y otro dentro de la pupila de cada ojo, en la versión clara
const SEEDS = [
  { white: [220, 243], pupil: [196, 243] },
  { white: [312, 252], pupil: [283, 250] },
];
const DARK = 25; // por debajo, contorno negro

const read = async (f) => sharp(`${ASSETS}${f}`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const light = await read('avatar-light.png');
const { width: W, height: H } = light.info;

function processImage(img) {
  const lum = (x, y) => {
    const i = (y * W + x) * 4;
    return (img.data[i] + img.data[i + 1] + img.data[i + 2]) / 3;
  };
  /** Relleno desde un punto por los píxeles que no son contorno */
  function fill([sx, sy], inside) {
    const stack = [[sx, sy]];
    while (stack.length) {
      const [x, y] = stack.pop();
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const k = y * W + x;
      if (inside[k] || lum(x, y) < DARK) continue;
      inside[k] = 1;
      stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
  }
  /** Píxel de ojo: blanco o lavanda (claro y frío) o el gris de la pupila; no la piel ni el contorno */
  const isEye = (x, y) => {
    const i = (y * W + x) * 4, l = lum(x, y), rb = img.data[i] - img.data[i + 2];
    return (l >= 170 && rb < 12) || (l >= 30 && l <= 60 && Math.abs(rb) < 6);
  };
  /** La semilla, o el píxel de ojo más cercano a ella (en la versión oscura los ojos están algo movidos) */
  const nearest = ([sx, sy], grey) => {
    for (let r = 0; r < 12; r++)
      for (let dy = -r; dy <= r; dy++)
        for (let dx = -r; dx <= r; dx++) {
          const x = sx + dx, y = sy + dy, l = lum(x, y);
          if (isEye(x, y) && (grey ? l <= 60 : l >= 170)) return [x, y];
        }
    return [sx, sy];
  };

  const mask = new Uint8Array(W * H);
  const eyes = [];
  for (const seed of SEEDS) {
    // El ojo: relleno desde el blanco y desde la pupila, y cada fila rellena de extremo a extremo para
    // incluir la raya oscura que separa la pupila del blanco
    const inside = new Uint8Array(W * H);
    fill(nearest(seed.white, false), inside);
    fill(nearest(seed.pupil, true), inside);
    // La caja del relleno, con margen: dentro de ella cuenta todo píxel de ojo, también las islas de
    // blanco que quedan entre la pupila y el contorno (el relleno no llega a ellas)
    let cx0 = W, cx1 = 0, cy0 = H, cy1 = 0;
    for (let k = 0; k < W * H; k++)
      if (inside[k]) (cx0 = Math.min(cx0, k % W)), (cx1 = Math.max(cx1, k % W)), (cy0 = Math.min(cy0, (k / W) | 0)), (cy1 = Math.max(cy1, (k / W) | 0));
    let x0 = W, x1 = 0, y0 = H, y1 = 0, px = 0, py = 0, n = 0;
    for (let y = cy0 - 2; y <= cy1 + 2; y++) {
      let a = -1, b = -1;
      for (let x = cx0 - 3; x <= cx1 + 3; x++) if (isEye(x, y)) (a < 0 && (a = x), (b = x));
      if (a < 0) continue;
      for (let x = a; x <= b; x++) {
        mask[y * W + x] = 1;
        const l = lum(x, y);
        if (l >= 30 && l <= 60) (px += x), (py += y), n++;
      }
      x0 = Math.min(x0, a), x1 = Math.max(x1, b), y0 = Math.min(y0, y), y1 = Math.max(y1, y);
    }
    eyes.push({ center: [(x0 + x1) / 2, (y0 + y1) / 2], width: x1 - x0 + 1, height: y1 - y0 + 1, rest: [Math.round(px / n), Math.round(py / n)] });
  }

  /** Cerca del contorno (a 2 px del borde de la máscara): ahí se respeta el suavizado del dibujo */
  const nearEdge = (x, y) => {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (!mask[(y + dy) * W + x + dx]) return true;
    return false;
  };

  // El blanco tiene dos tonos (lavanda arriba, blanco abajo) separados en diagonal; se ajusta esa línea
  // con el blanco que se ve, para pintar el blanco de detrás con el tono de cada lado
  const toneAt = [];
  for (const eye of eyes) {
    const [cx, cy] = eye.center;
    const x0 = Math.floor(cx - eye.width / 2) - 1, x1 = Math.ceil(cx + eye.width / 2) + 1;
    const y0 = Math.floor(cy - eye.height / 2) - 1, y1 = Math.ceil(cy + eye.height / 2) + 1;
    const points = [];
    const tones = { lavender: [0, 0, 0, 0], white: [0, 0, 0, 0] };
    for (let x = x0; x <= x1; x++) {
      let prev = null;
      for (let y = y0; y <= y1; y++) {
        if (!mask[y * W + x] || nearEdge(x, y)) continue;
        const l = lum(x, y);
        if (l < 185) continue;
        const tone = l < 225 ? 'lavender' : 'white';
        const i = (y * W + x) * 4, t = tones[tone];
        (t[0] += img.data[i]), (t[1] += img.data[i + 1]), (t[2] += img.data[i + 2]), t[3]++;
        if (prev === 'lavender' && tone === 'white') points.push([x, y]);
        prev = tone;
      }
    }
    const n = points.length, sx = points.reduce((a, p) => a + p[0], 0), sy = points.reduce((a, p) => a + p[1], 0);
    const sxx = points.reduce((a, p) => a + p[0] * p[0], 0), sxy = points.reduce((a, p) => a + p[0] * p[1], 0);
    const m = (n * sxy - sx * sy) / (n * sxx - sx * sx || 1), b = (sy - m * sx) / n;
    const mean = (t) => t.slice(0, 3).map((v) => Math.round(v / t[3]));
    const [lav, wht] = [mean(tones.lavender), mean(tones.white)];
    // Con la línea suavizada (como en el dibujo): mezcla según la distancia vertical a ella
    const tone = (x, y) => {
      const t = Math.max(0, Math.min(1, y - (m * x + b) + 0.5));
      return lav.map((v, c) => Math.round(v * (1 - t) + wht[c] * t));
    };
    toneAt.push({ box: [x0 - 4, y0 - 4, x1 + 4, y1 + 4], tone });
  }
  const eyeOf = (x, y) => toneAt.find(({ box: [a, b, c, d] }) => x >= a && x <= c && y >= b && y <= d);
  const L = (c) => (c[0] + c[1] + c[2]) / 3;

  // Color del contorno: la media de los píxeles oscuros que rodean los ojos
  const k = [0, 0, 0, 0];
  for (let y = 2; y < H - 2; y++)
    for (let x = 2; x < W - 2; x++) {
      if (mask[y * W + x] || !eyeOf(x, y) || lum(x, y) >= DARK) continue;
      const i = (y * W + x) * 4;
      (k[0] += img.data[i]), (k[1] += img.data[i + 1]), (k[2] += img.data[i + 2]), k[3]++;
    }
  const K = k.slice(0, 3).map((v) => Math.round(v / k[3]));
  const LK = L(K);

  // Cuánto de cada píxel es hueco (0 = dibujo, 1 = ojo). Dentro, todo. En el borde, la mezcla del
  // contorno con lo que tenía al lado: el blanco o el gris de la pupila (si era pupila, como si fuera
  // blanco). Donde la raya oscura de la pupila tocaba el contorno no se puede saber: se cierra después.
  const interior = (x, y) => mask[y * W + x] && !nearEdge(x, y);
  const hole = new Float32Array(W * H);
  for (let y = 4; y < H - 4; y++)
    for (let x = 4; x < W - 4; x++) {
      const e = eyeOf(x, y);
      if (!e) continue;
      const kk = y * W + x;
      if (interior(x, y)) { hole[kk] = 1; continue; }
      // Solo el borde de dentro: a 2 px de la forma del ojo y sin la piel (cálida)
      let near = false;
      for (let dy = -2; dy <= 2 && !near; dy++) for (let dx = -2; dx <= 2; dx++) if (mask[(y + dy) * W + x + dx]) { near = true; break; }
      const i = kk * 4;
      if (!near || img.data[i] - img.data[i + 2] > 15) continue;
      // El píxel de dentro más cercano dice qué había junto al contorno
      let best = null, bd = 99;
      for (let dy = -4; dy <= 4; dy++)
        for (let dx = -4; dx <= 4; dx++) {
          const d = dx * dx + dy * dy;
          if (d < bd && interior(x + dx, y + dy)) (bd = d), (best = [x + dx, y + dy]);
        }
      if (!best) continue;
      const lq = lum(best[0], best[1]);
      const ref = lq >= 185 ? L(e.tone(x, y)) : lq >= DARK ? lq : null;
      if (ref === null) continue;
      hole[kk] = Math.max(0, Math.min(1, (lum(x, y) - LK) / (ref - LK)));
    }
  // La raya oscura de la pupila tapaba el borde donde tocaba el contorno. En esa zona (la raya dentro de
  // la forma del ojo y 1 px alrededor) el hueco se interpola entre los píxeles de los lados, en la fila y
  // en la columna, y luego se cierra (dilatar y erosionar 2 px) para que no quede ninguna muesca. Fuera
  // de esa zona no se toca: el borde es el del dibujo.
  const zone = new Uint8Array(W * H);
  for (let y = 4; y < H - 4; y++)
    for (let x = 4; x < W - 4; x++) {
      if (!eyeOf(x, y) || !mask[y * W + x] || lum(x, y) >= DARK || interior(x, y)) continue;
      // La raya separa el gris de la pupila (a la izquierda) del blanco (a la derecha)
      let grey = false, white = false;
      for (let d = 1; d <= 4; d++) {
        const l = lum(x - d, y), r = lum(x + d, y);
        if (l >= 26 && l <= 60) grey = true;
        if (r >= 150) white = true;
      }
      if (!grey || !white) continue;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!interior(x + dx, y + dy)) zone[(y + dy) * W + x + dx] = 1;
    }
  const filled = Float32Array.from(hole);
  const interp = (x, y, sx, sy) => {
    let a = 1, b = 1;
    while (a < 7 && zone[(y - a * sy) * W + x - a * sx]) a++;
    while (b < 7 && zone[(y + b * sy) * W + x + b * sx]) b++;
    if (a >= 7 || b >= 7) return 0;
    return (hole[(y - a * sy) * W + x - a * sx] * b + hole[(y + b * sy) * W + x + b * sx] * a) / (a + b);
  };
  for (let y = 8; y < H - 8; y++)
    for (let x = 8; x < W - 8; x++) {
      const kk = y * W + x;
      if (zone[kk]) filled[kk] = Math.max(hole[kk], interp(x, y, 1, 0), interp(x, y, 0, 1));
    }
  const R = 2;
  const filter = (src, pick) => {
    const dst = Float32Array.from(src);
    for (let y = R; y < H - R; y++)
      for (let x = R; x < W - R; x++) {
        let v = src[y * W + x];
        for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) if (dx * dx + dy * dy <= R * R + 1) v = pick(v, src[(y + dy) * W + x + dx]);
        dst[y * W + x] = v;
      }
    return dst;
  };
  const closed = filter(filter(filled, Math.max), Math.min);
  for (let kk = 0; kk < W * H; kk++) hole[kk] = zone[kk] ? Math.max(filled[kk], closed[kk]) : filled[kk];

  // Avatar con los ojos huecos: en el borde, el color del contorno con la opacidad que le corresponde
  const holes = Buffer.from(img.data);
  const whites = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const kk = y * W + x, i = kk * 4, e = eyeOf(x, y);
      if (hole[kk] > 0) {
        (holes[i] = K[0]), (holes[i + 1] = K[1]), (holes[i + 2] = K[2]);
        holes[i + 3] = Math.round((1 - hole[kk]) * img.data[i + 3]);
      }
      // El blanco de detrás, 2 px más grande que el hueco
      if (e) {
        let inEye = false;
        for (let dy = -2; dy <= 2 && !inEye; dy++) for (let dx = -2; dx <= 2; dx++) if (hole[(y + dy) * W + x + dx] > 0) { inEye = true; break; }
        if (inEye) {
          const c = e.tone(x, y);
          (whites[i] = c[0]), (whites[i + 1] = c[1]), (whites[i + 2] = c[2]), (whites[i + 3] = 255);
        }
      }
    }
  return { holes, whites, eyes };
}

const out = { width: W, height: H };
for (const theme of ['light', 'dark']) {
  const img = theme === 'light' ? light : await read('avatar-dark.png');
  const { holes, whites, eyes } = processImage(img);
  const raw = { raw: { width: W, height: H, channels: 4 } };
  await sharp(holes, raw).png().toFile(`${ASSETS}avatar-${theme}-eye-holes.png`);
  await sharp(whites, raw).png({ compressionLevel: 9 }).toFile(`${ASSETS}eyes-whites-${theme}.png`);
  out[theme] = eyes;
}
writeFileSync(new URL('../src/lib/eyes.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify({ light: out.light, dark: out.dark }));
