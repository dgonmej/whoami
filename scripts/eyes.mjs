/*
 * Prepara el avatar para que los ojos sigan al ratón y parpadeen (src/components/Hero.astro). Cada versión
 * (clara y oscura) tiene los ojos unos píxeles desplazados, así que se trata por separado:
 * - src/assets/avatar-{light,dark}-no-pupils.png: el avatar con el blanco de los ojos sin las pupilas;
 * - src/assets/eyes-mask-{light,dark}.png: la forma de cada ojo (opaco = dentro, con el borde suave
 *   del propio dibujo), para recortar pupilas y párpados;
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

  // Sin pupilas: el blanco tiene dos tonos (lavanda arriba, blanco abajo) separados en diagonal; se ajusta
  // esa línea con el blanco que se ve y el hueco de la pupila se pinta del tono de su lado
  const noPupils = Buffer.from(img.data);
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
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        if (!mask[y * W + x]) continue;
        const l = lum(x, y);
        // La pupila y, lejos del contorno, la raya que la separaba del blanco
        if (!(l <= 60 || (l < 185 && !nearEdge(x, y)))) continue;
        if (l < DARK && nearEdge(x, y)) continue;
        const c = y < m * x + b ? lav : wht;
        const i = (y * W + x) * 4;
        (noPupils[i] = c[0]), (noPupils[i + 1] = c[1]), (noPupils[i + 2] = c[2]);
      }
  }

  // Máscara con borde suave: dentro, opaca; cerca del contorno, tan transparente como oscuro sea el dibujo.
  // Se amplía 2 px hacia el contorno para cubrir también los píxeles de transición del blanco a la línea
  // negra (claros): la línea, oscura, queda transparente y se sigue viendo
  const soft = (l) => Math.max(0, Math.min(1, (l - 40) / (190 - 40)));
  const widened = (x, y) => {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (mask[(y + dy) * W + x + dx]) return true;
    return false;
  };
  const maskPx = Buffer.alloc(W * H * 4);
  for (let y = 2; y < H - 2; y++)
    for (let x = 2; x < W - 2; x++) {
      const k = y * W + x;
      maskPx[k * 4] = maskPx[k * 4 + 1] = maskPx[k * 4 + 2] = 255;
      if (mask[k] && !nearEdge(x, y)) maskPx[k * 4 + 3] = 255;
      // Con el tono de la versión sin pupilas: lo que era pupila junto al contorno ya es blanco
      else if (widened(x, y)) maskPx[k * 4 + 3] = Math.round(soft((noPupils[k * 4] + noPupils[k * 4 + 1] + noPupils[k * 4 + 2]) / 3) * 255);
    }
  return { noPupils, maskPx, eyes };
}

const out = { width: W, height: H };
for (const theme of ['light', 'dark']) {
  const img = theme === 'light' ? light : await read('avatar-dark.png');
  const { noPupils, maskPx, eyes } = processImage(img);
  const raw = { raw: { width: W, height: H, channels: 4 } };
  await sharp(noPupils, raw).png().toFile(`${ASSETS}avatar-${theme}-no-pupils.png`);
  await sharp(maskPx, raw).png({ compressionLevel: 9 }).toFile(`${ASSETS}eyes-mask-${theme}.png`);
  out[theme] = eyes;
}
writeFileSync(new URL('../src/lib/eyes.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
console.log(JSON.stringify({ light: out.light, dark: out.dark }));
