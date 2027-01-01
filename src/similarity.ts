export type SimilarityImage = { id: string; url: string };
type Descriptor = Float32Array;

const GRID = 3;
const HUE_BINS = 8;
const SAT_BINS = 3;
const LUMA_BINS = 4;
const BINS_PER_CELL = HUE_BINS + SAT_BINS + LUMA_BINS;

async function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    // Set CORS mode before src so canvas pixel access is permitted when the
    // image host sends Access-Control-Allow-Origin.
    image.crossOrigin = 'anonymous';
    image.decoding = 'async';
    const timeout = window.setTimeout(() => {
      image.src = '';
      reject(new Error('Image loading timed out.'));
    }, 12000);
    image.onload = () => {
      window.clearTimeout(timeout);
      resolve(image);
    };
    image.onerror = () => {
      window.clearTimeout(timeout);
      reject(new Error('Could not load a cat photo for visual matching.'));
    };
    image.src = url;
  });
}

function describe(image: HTMLImageElement): Descriptor {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Your browser cannot analyse images.');
  context.drawImage(image, 0, 0, 96, 96);
  const pixels = context.getImageData(0, 0, 96, 96).data;
  const result = new Float32Array(GRID * GRID * BINS_PER_CELL);

  for (let y = 0; y < 96; y += 2) {
    for (let x = 0; x < 96; x += 2) {
      const offset = (y * 96 + x) * 4;
      const r = pixels[offset] / 255;
      const g = pixels[offset + 1] / 255;
      const b = pixels[offset + 2] / 255;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const delta = max - min;
      let hue = 0;
      if (delta) {
        if (max === r) hue = ((g - b) / delta) % 6;
        else if (max === g) hue = (b - r) / delta + 2;
        else hue = (r - g) / delta + 4;
        hue = (hue * 60 + 360) % 360;
      }
      const saturation = max === 0 ? 0 : delta / max;
      const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const cellX = Math.min(GRID - 1, Math.floor(x / 32));
      const cellY = Math.min(GRID - 1, Math.floor(y / 32));
      const base = (cellY * GRID + cellX) * BINS_PER_CELL;
      result[base + Math.min(HUE_BINS - 1, Math.floor(hue / 360 * HUE_BINS))] += saturation + 0.15;
      result[base + HUE_BINS + Math.min(SAT_BINS - 1, Math.floor(saturation * SAT_BINS))] += 1;
      result[base + HUE_BINS + SAT_BINS + Math.min(LUMA_BINS - 1, Math.floor(luma * LUMA_BINS))] += 1;
    }
  }

  for (let cell = 0; cell < GRID * GRID; cell++) {
    const start = cell * BINS_PER_CELL;
    let norm = 0;
    for (let i = 0; i < BINS_PER_CELL; i++) norm += result[start + i] ** 2;
    norm = Math.sqrt(norm) || 1;
    for (let i = 0; i < BINS_PER_CELL; i++) result[start + i] /= norm;
  }
  return result;
}

function distance(a: Descriptor, b: Descriptor): number {
  let total = 0;
  for (let i = 0; i < a.length; i++) total += (a[i] - b[i]) ** 2;
  return Math.sqrt(total / a.length);
}

async function descriptorFromUrl(url: string): Promise<Descriptor> {
  const image = await loadImage(url);
  return describe(image);
}

/**
 * Finds visually similar distractors using a lightweight, local colour/pattern
 * descriptor. It is a heuristic, not an individual-cat recognition model.
 */
export async function getSimilarCats(
  referenceUrl: string,
  count: number,
  round: number,
): Promise<SimilarityImage[]> {
  // Wikimedia Commons serves public image thumbnails with permissive CORS,
  // so the browser can safely read pixels from a canvas for local matching.
  const params = new URLSearchParams({
    action: 'query',
    generator: 'search',
    gsrsearch: 'filetype:bitmap domestic cat portrait',
    gsrnamespace: '6',
    gsrlimit: '60',
    prop: 'imageinfo',
    iiprop: 'url|mime',
    iiurlwidth: '320',
    format: 'json',
    origin: '*',
  });
  const response = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`);
  if (!response.ok) throw new Error('The cat gallery is taking a nap. Try again in a moment.');
  const payload = await response.json() as { query?: { pages?: Record<string, { pageid: number; imageinfo?: Array<{ thumburl?: string; url?: string; mime?: string }> }> } };
  const candidates: SimilarityImage[] = Object.values(payload.query?.pages ?? {})
    .map((page) => ({ id: String(page.pageid), url: page.imageinfo?.[0]?.thumburl ?? page.imageinfo?.[0]?.url ?? '' }))
    .filter((cat) => cat.url && /\\.(jpe?g|png|webp)(\\?|$)/i.test(cat.url));

  const reference = await descriptorFromUrl(referenceUrl);
  const analysed = await Promise.all(candidates.map(async (cat) => {
    try {
      return { cat, score: distance(reference, await descriptorFromUrl(cat.url)) };
    } catch {
      return null;
    }
  }));
  const ranked = analysed.filter((item): item is { cat: SimilarityImage; score: number } => item !== null)
    .sort((a, b) => a.score - b.score);

  if (ranked.length === 0) {
    throw new Error('Your browser or the photo host is blocking image analysis. Try another network or a different photo.');
  }

  // Later rounds use progressively closer visual matches.
  const bands = [
    [0.48, 0.82],
    [0.32, 0.68],
    [0.19, 0.53],
    [0.08, 0.42],
    [0, 0.34],
  ] as const;
  const [from, to] = bands[Math.min(round - 1, bands.length - 1)];
  const start = Math.floor((ranked.length - Math.min(count, ranked.length)) * from);
  const end = Math.max(start + count, Math.ceil(ranked.length * to));
  const pool = ranked.slice(start, end).map((item) => item.cat);
  const selected = [...pool].sort(() => Math.random() - 0.5).slice(0, count);
  if (selected.length < count) {
    const remaining = ranked.map((item) => item.cat)
      .filter((cat) => !selected.some((chosen) => chosen.id === cat.id));
    selected.push(...remaining.slice(0, count - selected.length));
  }
  return selected;
}
