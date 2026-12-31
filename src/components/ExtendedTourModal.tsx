import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  ExternalLink,
  X,
} from 'lucide-react';
import type { ExtendedTourDefinition } from '../lib/extendedTours';

interface ExtendedTourModalProps {
  tour: ExtendedTourDefinition | null;
  /** Optional list of tours the user can switch between inside the same context (e.g. 14 microsite sections). */
  availableTours?: readonly ExtendedTourDefinition[];
  onSelectTour?: (tour: ExtendedTourDefinition) => void;
  /** Optional label/handler to jump directly into the section described by the tour. */
  actionLabel?: string;
  onAction?: (tour: ExtendedTourDefinition) => void;
  onClose: () => void;
}

export function ExtendedTourModal({
  tour,
  availableTours,
  onSelectTour,
  actionLabel,
  onAction,
  onClose,
}: ExtendedTourModalProps) {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    setStepIdx(0);
  }, [tour?.id]);

  useEffect(() => {
    if (!tour) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [tour, onClose]);

  if (!tour) return null;

  const totalSteps = tour.steps.length;
  const safeIdx = Math.min(Math.max(stepIdx, 0), totalSteps - 1);
  const step = tour.steps[safeIdx];
  const isFirst = safeIdx === 0;
  const isLast = safeIdx === totalSteps - 1;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label={`Recorrido: ${tour.label}`}
      data-testid="extended-tour-modal"
      className="fixed inset-x-3 bottom-3 z-[1200] mx-auto w-auto max-w-lg rounded-2xl border border-[#0f2342]/15 bg-white text-[#0f2342] shadow-[0_20px_50px_rgba(6,20,61,0.28)] sm:right-5 sm:bottom-5 sm:left-auto sm:w-full"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 rounded-t-2xl bg-[#06143d] px-4 py-3 text-white">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-[#ff9400] uppercase">
            <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{step.badge}</span>
          </div>
          <h3 className="mt-0.5 truncate font-display text-sm font-extrabold sm:text-base">
            {tour.label}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar recorrido"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/75 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Optional section switcher (e.g. 14 public sections inside agency microsite) */}
      {availableTours && availableTours.length > 1 && onSelectTour && (
        <div className="border-b border-[#e2e8f0] bg-[#f8fafc] px-4 py-2">
          <label className="flex items-center gap-2 text-[11px] font-bold text-[#4f6278]">
            <span className="shrink-0">Sección:</span>
            <select
              value={tour.id}
              onChange={(e) => {
                const next = availableTours.find((t) => t.id === e.target.value);
                if (next) onSelectTour(next);
              }}
              aria-label="Cambiar sección del recorrido"
              className="h-7 min-w-0 flex-1 rounded-lg border border-[#cbd5e1] bg-white px-2 text-xs font-semibold text-[#06143d] outline-none focus:border-[#0f2342]"
            >
              {availableTours.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {/* Progress bar */}
      <div className="h-1 w-full bg-[#e2e8f0]">
        <div
          className="h-full bg-[#ff4d36] transition-all duration-200"
          style={{ width: `${((safeIdx + 1) / totalSteps) * 100}%` }}
        />
      </div>

      {/* Step body */}
      <div className="max-h-[46vh] space-y-2.5 overflow-y-auto px-4 py-3.5 text-sm">
        <h4 className="font-display text-base font-extrabold text-[#06143d]">
          {step.title}
        </h4>
        <p className="text-xs leading-relaxed text-[#334155] sm:text-[13px]">
          {step.summary}
        </p>
        <div className="rounded-xl border border-[#bae6fd] bg-[#f0f9ff] px-3 py-2 text-xs leading-relaxed text-[#0c4a6e]">
          <span className="font-extrabold">Cómo hacerlo: </span>
          {step.howTo}
        </div>
        {step.bullets.length > 0 && (
          <ul className="space-y-1 text-xs leading-snug text-[#475569]">
            {step.bullets.map((b) => (
              <li key={b} className="flex items-start gap-2">
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0b7a4b]"
                  aria-hidden="true"
                />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Footer actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-b-2xl border-t border-[#e2e8f0] bg-[#f8fafc] px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={() => onAction(tour)}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-[11px] font-bold text-[#0f2342] hover:bg-[#eef2f6]"
            >
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
              <span>{actionLabel}</span>
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#cbd5e1] bg-white px-2.5 text-xs font-bold text-[#0f2342] hover:bg-[#eef2f6] disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Anterior</span>
          </button>
          {isLast ? (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#0b7a4b] px-3.5 text-xs font-extrabold text-white hover:bg-[#09623d]"
            >
              <span>Entendido</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStepIdx((i) => Math.min(totalSteps - 1, i + 1))}
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#ff4d36] px-3.5 text-xs font-extrabold text-white hover:bg-[#e63e28]"
            >
              <span>Siguiente</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
