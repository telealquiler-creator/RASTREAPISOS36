export interface ExtractedPhotoRegion {
  box_2d: [number, number, number, number]; // [ymin, xmin, ymax, xmax] normalized 0..1000
  label?: string;
}

export interface CroppedListingPhoto {
  id: string;
  name: string;
  dataUrl: string;
  width: number;
  height: number;
  sizeBytes: number;
}

export interface ExtractedScreenshotPayload {
  title?: string;
  operation?: string;
  type?: string;
  price?: string;
  city?: string;
  province?: string;
  neighborhood?: string;
  street?: string;
  streetNumber?: string;
  floor?: string;
  areaSqm?: string;
  rooms?: string;
  bathrooms?: string;
  condition?: string;
  energyRating?: string;
  hasElevator?: boolean | null;
  isFurnished?: boolean | null;
  hasTerrace?: boolean | null;
  hasAirConditioning?: boolean | null;
  advertiserName?: string;
  phoneFull?: string;
  ownerEmail?: string;
  description?: string;
  isParticular?: boolean | null;
  summary?: string;
  photoRegions?: ExtractedPhotoRegion[];
}

function clamp01k(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1000, value));
}

function computeIoU(
  a: [number, number, number, number],
  b: [number, number, number, number]
): number {
  const y1 = Math.max(a[0], b[0]);
  const x1 = Math.max(a[1], b[1]);
  const y2 = Math.min(a[2], b[2]);
  const x2 = Math.min(a[3], b[3]);
  const inter = Math.max(0, y2 - y1) * Math.max(0, x2 - x1);
  if (inter <= 0) return 0;
  const areaA = Math.max(0, a[2] - a[0]) * Math.max(0, a[3] - a[1]);
  const areaB = Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]);
  const union = areaA + areaB - inter;
  return union > 0 ? inter / union : 0;
}

/**
 * Sanitizes, filters noise, deduplicates overlapping boxes, and orders
 * normalized photo bounding boxes top-to-bottom, left-to-right.
 */
export function normalizePhotoRegions(
  rawRegions: unknown,
  maxCount = 12
): ExtractedPhotoRegion[] {
  if (!Array.isArray(rawRegions)) return [];

  const candidates: Array<{ box_2d: [number, number, number, number]; label: string; area: number }> = [];

  for (const item of rawRegions) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as { box_2d?: unknown; label?: unknown };
    if (!Array.isArray(obj.box_2d) || obj.box_2d.length !== 4) continue;
    const [rawY1, rawX1, rawY2, rawX2] = obj.box_2d.map((n) => Number(n));
    if ([rawY1, rawX1, rawY2, rawX2].some((n) => !Number.isFinite(n))) continue;

    const y1 = clamp01k(Math.min(rawY1, rawY2));
    const y2 = clamp01k(Math.max(rawY1, rawY2));
    const x1 = clamp01k(Math.min(rawX1, rawX2));
    const x2 = clamp01k(Math.max(rawX1, rawX2));

    const height = y2 - y1;
    const width = x2 - x1;

    // Skip icons, badges, thin dividers, or full-page boxes
    if (width < 55 || height < 35) continue;
    if (width > 970 && height > 920) continue;
    const ratio = width / height;
    if (ratio > 5.5 || ratio < 0.2) continue;

    const label = typeof obj.label === 'string' ? obj.label.trim().slice(0, 40) : '';
    candidates.push({ box_2d: [y1, x1, y2, x2], label, area: width * height });
  }

  // Keep larger boxes first when deduplicating heavily overlapping detections
  candidates.sort((a, b) => b.area - a.area);
  const kept: ExtractedPhotoRegion[] = [];

  for (const cand of candidates) {
    if (kept.some((existing) => computeIoU(existing.box_2d, cand.box_2d) > 0.65)) {
      continue;
    }
    kept.push({ box_2d: cand.box_2d, label: cand.label });
    if (kept.length >= maxCount) break;
  }

  // Natural reading order: top row to bottom row, left to right
  kept.sort((a, b) => {
    const rowDiff = a.box_2d[0] - b.box_2d[0];
    if (Math.abs(rowDiff) > 40) return rowDiff;
    return a.box_2d[1] - b.box_2d[1];
  });

  return kept;
}

/**
 * Computes pixel crop rectangles from natural image dimensions and normalized regions,
 * applying a tiny inward trim so portal borders rarely leak into the cropped photos.
 */
export function toPixelCropRect(
  region: ExtractedPhotoRegion,
  naturalWidth: number,
  naturalHeight: number
): { sx: number; sy: number; sw: number; sh: number } | null {
  if (naturalWidth < 100 || naturalHeight < 100) return null;
  const [y1, x1, y2, x2] = region.box_2d;
  const rawX = Math.round((x1 / 1000) * naturalWidth);
  const rawY = Math.round((y1 / 1000) * naturalHeight);
  const rawW = Math.round(((x2 - x1) / 1000) * naturalWidth);
  const rawH = Math.round(((y2 - y1) / 1000) * naturalHeight);

  const trimX = rawW > 120 ? Math.min(3, Math.round(rawW * 0.006)) : 0;
  const trimY = rawH > 120 ? Math.min(3, Math.round(rawH * 0.006)) : 0;

  const sx = Math.max(0, rawX + trimX);
  const sy = Math.max(0, rawY + trimY);
  const sw = Math.min(naturalWidth - sx, Math.max(0, rawW - trimX * 2));
  const sh = Math.min(naturalHeight - sy, Math.max(0, rawH - trimY * 2));

  if (sw < 60 || sh < 45) return null;
  return { sx, sy, sw, sh };
}

function estimateDataUrlBytes(dataUrl: string): number {
  const base64 = dataUrl.split(',')[1] || '';
  return Math.round((base64.length * 3) / 4);
}

/**
 * Browser-only helper: crops each detected photo region from a full-page listing screenshot
 * into an individual compressed JPEG data URL.
 */
export async function cropPhotoRegionsFromDataUrl(
  screenshotDataUrl: string,
  rawRegions: unknown,
  options?: { maxWidth?: number; quality?: number; maxCount?: number }
): Promise<CroppedListingPhoto[]> {
  const regions = normalizePhotoRegions(rawRegions, options?.maxCount ?? 12);
  if (regions.length === 0 || typeof document === 'undefined') return [];

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('No se pudo leer la captura para recortar fotos.'));
    el.src = screenshotDataUrl;
  });

  const maxWidth = options?.maxWidth ?? 960;
  const quality = options?.quality ?? 0.8;
  const results: CroppedListingPhoto[] = [];

  regions.forEach((region, idx) => {
    const rect = toPixelCropRect(region, img.naturalWidth, img.naturalHeight);
    if (!rect) return;

    const scale = rect.sw > maxWidth ? maxWidth / rect.sw : 1;
    const width = Math.max(1, Math.round(rect.sw * scale));
    const height = Math.max(1, Math.round(rect.sh * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, width, height);

    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    results.push({
      id: `crop-${Date.now().toString(36)}-${idx}`,
      name: region.label ? `${region.label} (${idx + 1})` : `Foto ${idx + 1}`,
      dataUrl,
      width,
      height,
      sizeBytes: estimateDataUrlBytes(dataUrl),
    });
  });

  return results;
}
