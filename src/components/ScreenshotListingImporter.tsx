import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Images,
  Loader2,
  ScanSearch,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { compressScreenshotFile } from '../lib/verifications';
import {
  type CroppedListingPhoto,
  type ExtractedScreenshotPayload,
  cropPhotoRegionsFromDataUrl,
} from '../lib/screenshotPhotoCrop';

interface ScreenshotListingImporterProps {
  title?: string;
  description?: string;
  variant?: 'blue' | 'gold';
  enableGlobalPaste?: boolean;
  onApplyExtracted: (payload: {
    data: ExtractedScreenshotPayload;
    photos: CroppedListingPhoto[];
  }) => void;
}

export function ScreenshotListingImporter({
  title = 'Pegar captura completa del anuncio (relleno automático con IA)',
  description = 'Sube, arrastra o pega (Ctrl+V) una captura completa de la web del anuncio. Extraemos los datos y recortamos cada foto por separado para meterla en la ficha.',
  variant = 'gold',
  enableGlobalPaste = true,
  onApplyExtracted,
}: ScreenshotListingImporterProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const manualPhotosRef = useRef<HTMLInputElement | null>(null);

  const [screenshotDataUrl, setScreenshotDataUrl] = useState('');
  const [screenshotName, setScreenshotName] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [summary, setSummary] = useState('');
  const [error, setError] = useState('');
  const [agencyWarning, setAgencyWarning] = useState(false);
  const [extractedData, setExtractedData] = useState<ExtractedScreenshotPayload | null>(null);
  const [extractedPhotos, setExtractedPhotos] = useState<CroppedListingPhoto[]>([]);
  const [appliedCount, setAppliedCount] = useState<number | null>(null);

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Sube o pega una imagen válida (PNG, JPG o WEBP).');
      return;
    }
    setError('');
    setSummary('');
    setAgencyWarning(false);
    setAppliedCount(null);
    setExtractedPhotos([]);
    setExtractedData(null);
    try {
      const compressed = await compressScreenshotFile(file);
      setScreenshotDataUrl(compressed.dataUrl);
      setScreenshotName(file.name || 'captura-anuncio.png');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No se pudo preparar la captura.'
      );
    }
  }, []);

  useEffect(() => {
    if (!enableGlobalPaste) return;
    const onPaste = (event: ClipboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTextField =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      const items = event.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            if (!isTextField) event.preventDefault();
            void handleFile(file);
          }
          return;
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [enableGlobalPaste, handleFile]);

  const handleAnalyze = async () => {
    if (!screenshotDataUrl || analyzing) return;
    setAnalyzing(true);
    setError('');
    setSummary('');
    setAgencyWarning(false);
    setAppliedCount(null);
    try {
      const res = await fetch('/api/extract-property-from-screenshot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageDataUrl: screenshotDataUrl }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        data?: ExtractedScreenshotPayload;
        error?: string;
      };
      if (!res.ok || !json.ok || !json.data) {
        setError(
          json.error ||
            'No se pudo analizar la captura. Puedes completar los campos manualmente.'
        );
        return;
      }

      const data = json.data;
      let cropped: CroppedListingPhoto[] = [];
      try {
        cropped = await cropPhotoRegionsFromDataUrl(
          screenshotDataUrl,
          data.photoRegions,
          { maxWidth: 960, quality: 0.8, maxCount: 12 }
        );
      } catch {
        cropped = [];
      }

      setExtractedData(data);
      setExtractedPhotos(cropped);
      setAgencyWarning(data.isParticular === false);

      // Apply right away so data and separated photos fill the form in 1 click
      onApplyExtracted({ data, photos: cropped });
      setAppliedCount(cropped.length);

      const parts: string[] = [];
      if (data.summary) parts.push(data.summary);
      parts.push(
        cropped.length > 0
          ? `${cropped.length} foto${cropped.length === 1 ? '' : 's'} separada${cropped.length === 1 ? '' : 's'} extraída${cropped.length === 1 ? '' : 's'} y añadida${cropped.length === 1 ? '' : 's'} a la ficha.`
          : 'Datos rellenados. No se detectaron fotos recortables en esta captura; puedes subirlas aparte.'
      );
      setSummary(parts.join(' '));
    } catch {
      setError('Error de conexión al analizar la captura.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleRemovePhoto = (id: string) => {
    const next = extractedPhotos.filter((p) => p.id !== id);
    setExtractedPhotos(next);
    setAppliedCount(next.length);
    if (extractedData) {
      onApplyExtracted({ data: extractedData, photos: next });
    }
  };

  const handleAddManualPhotos = async (files: File[]) => {
    if (files.length === 0) return;
    const added: CroppedListingPhoto[] = [];
    for (const file of files.slice(0, 12)) {
      if (!file.type.startsWith('image/')) continue;
      try {
        const compressed = await compressScreenshotFile(file);
        added.push({
          id: `man-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          name: (file.name || 'Foto').slice(0, 80),
          dataUrl: compressed.dataUrl,
          width: compressed.width,
          height: compressed.height,
          sizeBytes: compressed.sizeBytes,
        });
      } catch {
        // ignore invalid file
      }
    }
    if (added.length > 0) {
      const next = [...extractedPhotos, ...added].slice(0, 16);
      setExtractedPhotos(next);
      setAppliedCount(next.length);
      onApplyExtracted({ data: extractedData || {}, photos: next });
    }
  };

  const isGold = variant === 'gold';
  const boxCls = isGold
    ? 'border-[#D4AD51]/55 bg-[#FAF7EE]'
    : 'border-[#bfdbfe] bg-[#eff6ff]/70';
  const iconCls = isGold ? 'text-[#A68329]' : 'text-[#0073b7]';
  const uploadBtnCls = isGold
    ? 'border-[#D4AD51]/60 bg-white text-[#6B5416] hover:bg-[#f4ecd5]'
    : 'border-[#0073b7]/30 bg-white text-[#0073b7] hover:bg-[#e0f2fe]';
  const analyzeBtnCls = isGold
    ? 'bg-[#111317] text-[#D4AD51] hover:bg-[#23262e]'
    : 'bg-[#06143d] text-white hover:bg-[#0f2342]';

  return (
    <div
      data-testid="screenshot-listing-importer"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const dropped = e.dataTransfer.files?.[0];
        if (dropped) void handleFile(dropped);
      }}
      className={`rounded-2xl border p-4 sm:p-5 ${boxCls}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-xs font-extrabold text-[#111317]">
            <ScanSearch className={`h-4 w-4 shrink-0 ${iconCls}`} aria-hidden="true" />
            <span>{title}</span>
          </p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-[#475569]">
            {description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) void handleFile(f);
            }}
          />
          <button
            type="button"
            data-testid="screenshot-importer-upload-btn"
            onClick={() => inputRef.current?.click()}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-extrabold transition-colors ${uploadBtnCls}`}
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{screenshotDataUrl ? 'Cambiar captura' : 'Añadir captura'}</span>
          </button>
          <button
            type="button"
            data-testid="screenshot-importer-analyze-btn"
            disabled={!screenshotDataUrl || analyzing}
            onClick={() => void handleAnalyze()}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs font-extrabold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${analyzeBtnCls}`}
          >
            {analyzing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{analyzing ? 'Extrayendo datos y fotos…' : 'Extraer datos y fotos'}</span>
          </button>
        </div>
      </div>

      {screenshotDataUrl && (
        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-black/10 bg-white p-2.5">
          <img
            src={screenshotDataUrl}
            alt="Vista previa de la captura completa del anuncio"
            className="h-20 w-28 shrink-0 rounded-lg border border-black/10 object-cover object-top"
          />
          <div className="min-w-0 flex-1 text-xs">
            <p className="truncate font-bold text-[#111317]">
              {screenshotName || 'Captura cargada'}
            </p>
            <p className="mt-0.5 text-[11px] text-[#64748b]">
              Pulsa «Extraer datos y fotos» para rellenar la ficha y separar las imágenes automáticamente.
            </p>
          </div>
          <button
            type="button"
            aria-label="Quitar captura"
            onClick={() => {
              setScreenshotDataUrl('');
              setScreenshotName('');
              setSummary('');
              setError('');
              setAgencyWarning(false);
              setAppliedCount(null);
            }}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#64748b] hover:bg-slate-100 hover:text-[#111317]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {summary && (
        <p
          role="status"
          data-testid="screenshot-importer-summary"
          className="mt-3 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>{summary}</span>
        </p>
      )}

      {agencyWarning && (
        <p
          role="alert"
          className="mt-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900"
        >
          Aviso: esta captura parece de una inmobiliaria o profesional. Revisa los datos antes de guardar.
        </p>
      )}

      {error && (
        <p
          role="alert"
          className="mt-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800"
        >
          {error}
        </p>
      )}

      {/* Extracted separated photos strip */}
      {(extractedPhotos.length > 0 || appliedCount !== null) && (
        <div
          data-testid="screenshot-importer-photos"
          className="mt-3 rounded-xl border border-black/10 bg-white p-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#111317]">
              <Images className={`h-3.5 w-3.5 ${iconCls}`} aria-hidden="true" />
              <span>
                Fotos separadas en la ficha ({extractedPhotos.length})
              </span>
            </p>
            <input
              ref={manualPhotosRef}
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                const files = Array.from(e.target.files || []);
                e.target.value = '';
                if (files.length > 0) void handleAddManualPhotos(files);
              }}
            />
            <button
              type="button"
              onClick={() => manualPhotosRef.current?.click()}
              className="inline-flex h-7 items-center gap-1 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-[11px] font-bold text-[#334155] hover:bg-slate-50"
            >
              <Upload className="h-3 w-3" aria-hidden="true" />
              <span>Añadir más fotos</span>
            </button>
          </div>

          {extractedPhotos.length === 0 ? (
            <p className="mt-2 text-[11px] text-[#64748b]">
              No se detectaron fotografías independientes dentro de la captura. Puedes subirlas manualmente aquí.
            </p>
          ) : (
            <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-5">
              {extractedPhotos.map((photo, idx) => (
                <div
                  key={photo.id}
                  className="group relative overflow-hidden rounded-lg border border-black/10 bg-slate-50"
                >
                  <img
                    src={photo.dataUrl}
                    alt={photo.name}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  {idx === 0 && (
                    <span className="absolute top-1 left-1 rounded bg-[#111317]/85 px-1.5 py-0.5 text-[9.5px] font-bold text-[#D4AD51]">
                      Portada
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemovePhoto(photo.id)}
                    aria-label={`Quitar ${photo.name}`}
                    className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/65 text-white opacity-90 hover:bg-rose-600"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <p className="truncate px-1.5 py-1 text-[10px] font-semibold text-[#334155]">
                    {photo.name}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
