import { useEffect, useState } from 'react';

const ATTACHED_CHARACTER_SRC =
  '/assets/aistudio/Meta_AI_939720142_2453089068560669_4002105937247169953_n_20261218_035410_f196013c.webp';

interface StickerPlacement {
  id: number;
  xPct: number;
  yPct: number;
  size: number;
  rotate: number;
}

// Staggered sticker sheet placements distributed cleanly across viewport
const STICKER_PLACEMENTS: StickerPlacement[] = [
  { id: 1, xPct: 4, yPct: 9, size: 96, rotate: -14 },
  { id: 2, xPct: 24, yPct: 16, size: 84, rotate: 11 },
  { id: 3, xPct: 48, yPct: 8, size: 92, rotate: -7 },
  { id: 4, xPct: 72, yPct: 14, size: 98, rotate: 15 },
  { id: 5, xPct: 91, yPct: 10, size: 88, rotate: -11 },
  { id: 6, xPct: 13, yPct: 37, size: 90, rotate: 9 },
  { id: 7, xPct: 36, yPct: 39, size: 82, rotate: -16 },
  { id: 8, xPct: 60, yPct: 35, size: 94, rotate: 8 },
  { id: 9, xPct: 83, yPct: 38, size: 88, rotate: -12 },
  { id: 10, xPct: 5, yPct: 64, size: 92, rotate: 13 },
  { id: 11, xPct: 28, yPct: 68, size: 86, rotate: -9 },
  { id: 12, xPct: 51, yPct: 63, size: 96, rotate: 12 },
  { id: 13, xPct: 75, yPct: 67, size: 84, rotate: -15 },
  { id: 14, xPct: 93, yPct: 62, size: 90, rotate: 7 },
  { id: 15, xPct: 16, yPct: 88, size: 88, rotate: -10 },
  { id: 16, xPct: 41, yPct: 89, size: 92, rotate: 14 },
  { id: 17, xPct: 66, yPct: 87, size: 86, rotate: -8 },
  { id: 18, xPct: 88, yPct: 89, size: 94, rotate: 11 },
];

function isBackgroundPixel(r: number, g: number, b: number): boolean {
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const warmth = r - b;
  // Bright pastel halo (pink/lavender/cyan/white)
  if (lum > 162 && warmth < 24) return true;
  // Green Matrix rain streaks
  if (g - r > 18 && lum > 105) return true;
  // Cool blue/violet glow
  if (b - r > 18 && lum > 115) return true;
  return false;
}

function buildDieCutStickerDataUrl(img: HTMLImageElement): string {
  const w = img.naturalWidth || 1024;
  const h = img.naturalHeight || 1024;

  // Crop strictly to character bounds (excludes "scaner AI / Muse" bottom text)
  const cropX = Math.floor(w * 0.2);
  const cropY = Math.floor(h * 0.145);
  const cropW = Math.floor(w * 0.6);
  const cropH = Math.floor(h * 0.665);

  // Downscale to crisp sticker resolution for fast flood-fill
  const targetW = 300;
  const targetH = Math.round((cropH / cropW) * targetW);

  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = targetW;
  srcCanvas.height = targetH;
  const srcCtx = srcCanvas.getContext('2d');
  if (!srcCtx) return ATTACHED_CHARACTER_SRC;

  srcCtx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, targetW, targetH);
  const imageData = srcCtx.getImageData(0, 0, targetW, targetH);
  const data = imageData.data;

  const total = targetW * targetH;
  const visited = new Uint8Array(total);
  const isBg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const enqueueIfBg = (x: number, y: number) => {
    const idx = y * targetW + x;
    if (visited[idx]) return;
    const p = idx * 4;
    if (isBackgroundPixel(data[p], data[p + 1], data[p + 2])) {
      visited[idx] = 1;
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  // Seed flood-fill from all four edges of the cropped region
  for (let x = 0; x < targetW; x++) {
    enqueueIfBg(x, 0);
    enqueueIfBg(x, targetH - 1);
  }
  for (let y = 0; y < targetH; y++) {
    enqueueIfBg(0, y);
    enqueueIfBg(targetW - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % targetW;
    const y = (idx - x) / targetW;

    if (x > 0) enqueueIfBg(x - 1, y);
    if (x < targetW - 1) enqueueIfBg(x + 1, y);
    if (y > 0) enqueueIfBg(x, y - 1);
    if (y < targetH - 1) enqueueIfBg(x, y + 1);
  }

  // Soften 1px fringe around character boundary
  for (let y = 1; y < targetH - 1; y++) {
    for (let x = 1; x < targetW - 1; x++) {
      const idx = y * targetW + x;
      const p = idx * 4;
      if (isBg[idx]) {
        data[p + 3] = 0;
      } else {
        let bgNeighbors = 0;
        if (isBg[idx - 1]) bgNeighbors++;
        if (isBg[idx + 1]) bgNeighbors++;
        if (isBg[idx - targetW]) bgNeighbors++;
        if (isBg[idx + targetW]) bgNeighbors++;
        if (bgNeighbors >= 2) {
          data[p + 3] = 128;
        }
      }
    }
  }
  // Clear outer border pixels
  for (let x = 0; x < targetW; x++) {
    data[x * 4 + 3] = 0;
    data[((targetH - 1) * targetW + x) * 4 + 3] = 0;
  }
  for (let y = 0; y < targetH; y++) {
    data[(y * targetW) * 4 + 3] = 0;
    data[(y * targetW + targetW - 1) * 4 + 3] = 0;
  }

  srcCtx.putImageData(imageData, 0, 0);

  // Compose die-cut sticker with crisp white border onto padded canvas
  const pad = 16;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = targetW + pad * 2;
  outCanvas.height = targetH + pad * 2;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return srcCanvas.toDataURL('image/png');

  // Create solid white silhouette for the die-cut sticker outline
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = targetW;
  maskCanvas.height = targetH;
  const maskCtx = maskCanvas.getContext('2d');
  if (maskCtx) {
    maskCtx.drawImage(srcCanvas, 0, 0);
    maskCtx.globalCompositeOperation = 'source-in';
    maskCtx.fillStyle = '#ffffff';
    maskCtx.fillRect(0, 0, targetW, targetH);

    // Draw radial offsets to produce an even die-cut white sticker rim
    const borderPx = 7;
    const steps = 16;
    for (let i = 0; i < steps; i++) {
      const angle = (i / steps) * Math.PI * 2;
      const dx = Math.cos(angle) * borderPx;
      const dy = Math.sin(angle) * borderPx;
      outCtx.drawImage(maskCanvas, pad + dx, pad + dy);
    }
    outCtx.drawImage(maskCanvas, pad, pad);
  }

  outCtx.drawImage(srcCanvas, pad, pad);
  return outCanvas.toDataURL('image/png');
}

export function StickerBackground() {
  const [stickerSrc, setStickerSrc] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.onload = () => {
      if (!active) return;
      try {
        const dataUrl = buildDieCutStickerDataUrl(img);
        setStickerSrc(dataUrl);
      } catch {
        setStickerSrc(null);
      }
    };
    img.src = ATTACHED_CHARACTER_SRC;
    return () => {
      active = false;
    };
  }, []);

  if (!stickerSrc) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none print:hidden"
    >
      {STICKER_PLACEMENTS.map((item) => (
        <img
          key={item.id}
          src={stickerSrc}
          alt=""
          draggable={false}
          style={{
            left: `${item.xPct}%`,
            top: `${item.yPct}%`,
            width: `${item.size}px`,
            transform: `translate(-50%, -50%) rotate(${item.rotate}deg)`,
          }}
          className="absolute h-auto opacity-[0.26] drop-shadow-[0_2px_6px_rgba(24,24,27,0.16)] dark:opacity-[0.22] dark:drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]"
        />
      ))}
    </div>
  );
}
