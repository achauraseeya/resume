export interface CutoutOptions {
  /** 15..85 sensitivity threshold for flood-fill background separation (default 38) */
  sensitivity?: number;
  /** Soft edge feather passes 0..4 (default 2) */
  featherPasses?: number;
  /** Apply Marrakesh editorial monochrome luminance grading (default true) */
  monochrome?: boolean;
  /** Soft bottom gradient fade so waist/torso blends smoothly (default true) */
  bottomFade?: boolean;
}

export interface CutoutResult {
  dataUrl: string;
  width: number;
  height: number;
}

function colorDist(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  return Math.sqrt(0.3 * dr * dr + 0.59 * dg * dg + 0.11 * db * db);
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image for portrait processing.'));
    img.src = src;
  });
}

/**
 * Converts an uploaded portrait photo into a transparent PNG cutout
 * using edge-aware border region growing + Sobel silhouette guard + alpha feathering.
 */
export async function convertPortraitToTransparent(
  source: File | string,
  options: CutoutOptions = {}
): Promise<CutoutResult> {
  const {
    sensitivity = 38,
    featherPasses = 2,
    monochrome = true,
    bottomFade = true,
  } = options;

  let objectUrl: string | null = null;
  const srcUrl =
    typeof source === 'string'
      ? source
      : (() => {
          objectUrl = URL.createObjectURL(source);
          return objectUrl;
        })();

  try {
    const img = await loadImageElement(srcUrl);
    const maxDim = 900;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const width = Math.max(1, Math.round((img.naturalWidth || 720) * scale));
    const height = Math.max(1, Math.round((img.naturalHeight || 720) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', {willReadFrequently: true});
    if (!ctx) throw new Error('Canvas 2D context unavailable.');

    ctx.drawImage(img, 0, 0, width, height);
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const total = width * height;

    // 1. Compute luminance + Sobel edge magnitude
    const lum = new Float32Array(total);
    for (let i = 0; i < total; i++) {
      const o = i * 4;
      lum[i] = 0.299 * data[o] + 0.587 * data[o + 1] + 0.114 * data[o + 2];
    }

    const edge = new Float32Array(total);
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const i = y * width + x;
        const gx =
          -lum[i - width - 1] +
          lum[i - width + 1] -
          2 * lum[i - 1] +
          2 * lum[i + 1] -
          lum[i + width - 1] +
          lum[i + width + 1];
        const gy =
          -lum[i - width - 1] -
          2 * lum[i - width] -
          lum[i - width + 1] +
          lum[i + width - 1] +
          2 * lum[i + width] +
          lum[i + width + 1];
        edge[i] = Math.hypot(gx, gy);
      }
    }

    // 2. Sample representative border background colors (top row + upper 72% sides)
    const borderSamples: Array<[number, number, number]> = [];
    for (let x = 0; x < width; x += Math.max(1, Math.floor(width / 32))) {
      const o = x * 4;
      borderSamples.push([data[o], data[o + 1], data[o + 2]]);
    }
    const sideLimit = Math.floor(height * 0.72);
    for (let y = 0; y < sideLimit; y += Math.max(1, Math.floor(height / 24))) {
      for (const bx of [0, width - 1]) {
        const o = (y * width + bx) * 4;
        borderSamples.push([data[o], data[o + 1], data[o + 2]]);
      }
    }

    const minDistToBorderPalette = (r: number, g: number, b: number): number => {
      let best = Infinity;
      for (let k = 0; k < borderSamples.length; k++) {
        const s = borderSamples[k];
        const d = colorDist(r, g, b, s[0], s[1], s[2]);
        if (d < best) best = d;
      }
      return best;
    };

    // 3. BFS flood-fill from top/side border pixels
    const visited = new Uint8Array(total);
    const isBg = new Uint8Array(total);
    const queue = new Int32Array(total);
    let qHead = 0;
    let qTail = 0;

    const pushSeed = (x: number, y: number) => {
      const idx = y * width + x;
      if (!visited[idx]) {
        visited[idx] = 1;
        isBg[idx] = 1;
        queue[qTail++] = idx;
      }
    };

    for (let x = 0; x < width; x++) pushSeed(x, 0);
    for (let y = 0; y < Math.floor(height * 0.78); y++) {
      pushSeed(0, y);
      pushSeed(width - 1, y);
    }

    const localStepLimit = 14 + sensitivity * 0.6;
    const paletteLimit = 18 + sensitivity * 1.1;
    const edgeStopLimit = 24 + sensitivity * 0.85;

    while (qHead < qTail) {
      const idx = queue[qHead++];
      const x = idx % width;
      const y = (idx - x) / width;
      const co = idx * 4;
      const cr = data[co];
      const cg = data[co + 1];
      const cb = data[co + 2];

      const neighbors = [
        x + 1 < width ? idx + 1 : -1,
        x - 1 >= 0 ? idx - 1 : -1,
        y + 1 < height ? idx + width : -1,
        y - 1 >= 0 ? idx - width : -1,
      ];

      for (let n = 0; n < 4; n++) {
        const nidx = neighbors[n];
        if (nidx < 0 || visited[nidx]) continue;

        const no = nidx * 4;
        const nr = data[no];
        const ng = data[no + 1];
        const nb = data[no + 2];

        const dLocal = colorDist(cr, cg, cb, nr, ng, nb);
        const dPalette = minDistToBorderPalette(nr, ng, nb);
        const eVal = edge[nidx];

        if (dLocal < localStepLimit && dPalette < paletteLimit && eVal < edgeStopLimit) {
          visited[nidx] = 1;
          isBg[nidx] = 1;
          queue[qTail++] = nidx;
        }
      }
    }

    // 4. Build alpha buffer + morphological smoothing passes
    let alpha = new Float32Array(total);
    for (let i = 0; i < total; i++) {
      alpha[i] = isBg[i] ? 0 : 255;
    }

    for (let pass = 0; pass < featherPasses; pass++) {
      const next = new Float32Array(alpha);
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const i = y * width + x;
          next[i] =
            (alpha[i - width - 1] +
              alpha[i - width] +
              alpha[i - width + 1] +
              alpha[i - 1] +
              alpha[i] +
              alpha[i + 1] +
              alpha[i + width - 1] +
              alpha[i + width] +
              alpha[i + width + 1]) /
            9;
        }
      }
      alpha = next;
    }

    // 5. Apply alpha + Marrakesh monochrome high-contrast finish + soft bottom fade
    const fadeStartY = Math.floor(height * 0.84);
    for (let y = 0; y < height; y++) {
      const rowFade =
        bottomFade && y > fadeStartY
          ? Math.max(0, Math.min(1, (height - y) / Math.max(1, height - fadeStartY)))
          : 1;

      for (let x = 0; x < width; x++) {
        const i = y * width + x;
        const o = i * 4;
        const origA = data[o + 3] / 255;
        const finalAlpha = Math.round(alpha[i] * origA * rowFade);

        if (monochrome) {
          const l = lum[i];
          // Subtle studio contrast S-curve centered around mid-tone 128
          const contrasted = Math.max(0, Math.min(255, (l - 128) * 1.12 + 128));
          data[o] = contrasted;
          data[o + 1] = contrasted;
          data[o + 2] = contrasted;
        }
        data[o + 3] = finalAlpha;
      }
    }

    ctx.putImageData(imageData, 0, 0);
    return {
      dataUrl: canvas.toDataURL('image/png'),
      width,
      height,
    };
  } finally {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }
}
