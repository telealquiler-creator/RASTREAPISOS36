import { useState } from 'react';
import { CheckCircle2, FileText, Search } from 'lucide-react';
import type {
  AgencyMicrositeConfig,
  AgencyWhistleblowerReport,
} from '../lib/agencyMicrosite';

interface AgencyMicrositeWhistleblowerSectionProps {
  agency: AgencyMicrositeConfig;
  onAddReport: (report: AgencyWhistleblowerReport) => void;
}

const FACT_TYPES = [
  'Blanqueo de capitales / Ley 10/2010',
  'Fraude o irregularidad contable',
  'Corrupción o conflicto de interés',
  'Acoso laboral o discriminación',
  'Protección de datos (RGPD)',
  'Incumplimiento de normativa interna',
  'Otro hecho grave',
];

const RELATIONS = [
  'Prefiero no decirlo',
  'Cliente / Comprador / Inquilino',
  'Propietario / Vendedor',
  'Empleado o ex empleado',
  'Agente o colaborador',
  'Proveedor',
];

function generateTrackingCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const block = () =>
    Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  return `DEN-${block()}-${block()}`;
}

export function AgencyMicrositeWhistleblowerSection({
  agency,
  onAddReport,
}: AgencyMicrositeWhistleblowerSectionProps) {
  const [mode, setMode] = useState<'new' | 'lookup'>('new');
  const [factType, setFactType] = useState('');
  const [relation, setRelation] = useState('Prefiero no decirlo');
  const [description, setDescription] = useState('');
  const [occurredAt, setOccurredAt] = useState('');
  const [involvedPersons, setInvolvedPersons] = useState('');
  const [anonymous, setAnonymous] = useState(true);
  const [reporterName, setReporterName] = useState('');
  const [reporterContact, setReporterContact] = useState('');
  const [acceptedInfo, setAcceptedInfo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdCode, setCreatedCode] = useState<string | null>(null);

  const [lookupCode, setLookupCode] = useState('');
  const [lookupAttempted, setLookupAttempted] = useState(false);

  const foundReport = lookupCode.trim()
    ? (agency.whistleblowerReports || []).find(
        (r) => r.code.toUpperCase() === lookupCode.trim().toUpperCase()
      ) || null
    : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!factType) {
      setError('Selecciona el tipo de hecho.');
      return;
    }
    if (description.trim().length < 15) {
      setError('Describe con algo más de detalle qué ha pasado (mínimo 15 caracteres).');
      return;
    }
    if (!acceptedInfo) {
      setError('Confirma que has leído la información del canal y tratamiento de datos.');
      return;
    }

    const code = generateTrackingCode();
    const report: AgencyWhistleblowerReport = {
      id: `wb-${Date.now().toString(36)}`,
      code,
      factType,
      relation,
      description: description.trim(),
      occurredAt: occurredAt.trim(),
      involvedPersons: involvedPersons.trim(),
      anonymous,
      reporterName: anonymous ? undefined : reporterName.trim() || undefined,
      reporterContact: anonymous ? undefined : reporterContact.trim() || undefined,
      status: 'Recibida',
      createdAt: new Date().toISOString(),
    };
    onAddReport(report);
    setCreatedCode(code);
    setFactType('');
    setDescription('');
    setOccurredAt('');
    setInvolvedPersons('');
    setReporterName('');
    setReporterContact('');
    setAcceptedInfo(false);
  };

  return (
    <section
      data-testid="microsite-whistleblower-page"
      className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-16"
    >
      <p
        className="text-[11px] font-bold tracking-[0.2em] uppercase"
        style={{ color: '#A68329' }}
      >
        Canal de denuncias · Confidencial
      </p>
      <h1
        className="mt-2 font-editorial-serif text-4xl font-semibold tracking-tight sm:text-5xl"
        style={{ color: agency.colors.textDark }}
      >
        Canal de denuncias
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed" style={{ color: agency.colors.textMuted }}>
        Si sabes de algún hecho que pueda ser ilegal o contrario a nuestras normas (blanqueo de capitales, fraude, corrupción, acoso, protección de datos...), puedes comunicarlo aquí con total confidencialidad y, si quieres, <strong className="text-[#14171D]">de forma anónima</strong>.
      </p>

      {/* Mode toggle */}
      <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setMode('new')}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border text-xs font-extrabold tracking-wide uppercase transition-colors"
          style={
            mode === 'new'
              ? {
                  backgroundColor: '#C5A044',
                  borderColor: '#C5A044',
                  color: '#111317',
                }
              : {
                  backgroundColor: '#FFFFFF',
                  borderColor: '#C5A044',
                  color: '#111317',
                }
          }
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          <span>Hacer una comunicación</span>
        </button>
        <button
          type="button"
          onClick={() => setMode('lookup')}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border text-xs font-extrabold tracking-wide uppercase transition-colors"
          style={
            mode === 'lookup'
              ? {
                  backgroundColor: '#C5A044',
                  borderColor: '#C5A044',
                  color: '#111317',
                }
              : {
                  backgroundColor: '#FFFFFF',
                  borderColor: '#C5A044',
                  color: '#111317',
                }
          }
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          <span>Consultar con mi código</span>
        </button>
      </div>

      {/* Main Card */}
      <div className="mt-6 rounded-2xl border border-black/10 bg-white p-6 shadow-xs sm:p-7">
        {mode === 'new' ? (
          createdCode ? (
            <div className="space-y-4 py-4 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700" />
              <h2 className="font-editorial-serif text-2xl font-semibold text-[#14171D]">
                Acuse de recibo emitido
              </h2>
              <p className="text-sm text-[#4B5563]">
                Guarda este código confidencial para consultar el estado y posibles respuestas sin revelar tu identidad:
              </p>
              <p className="mx-auto w-fit rounded-xl border border-[#C5A044] bg-[#FDF8EA] px-6 py-3 font-mono text-xl font-extrabold tracking-widest text-[#111317]">
                {createdCode}
              </p>
              <button
                type="button"
                onClick={() => setCreatedCode(null)}
                className="text-xs font-bold underline text-[#5F6570]"
              >
                Realizar otra comunicación
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <p className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
                  {error}
                </p>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block text-[11px] font-extrabold tracking-wide text-[#A68329] uppercase">
                  ¿Qué tipo de hecho es?
                  <select
                    required
                    value={factType}
                    onChange={(e) => setFactType(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-sm font-normal normal-case text-[#14171D]"
                  >
                    <option value="">Elige uno</option>
                    {FACT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-[11px] font-extrabold tracking-wide text-[#A68329] uppercase">
                  Tu relación con la empresa
                  <select
                    value={relation}
                    onChange={(e) => setRelation(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-sm font-normal normal-case text-[#14171D]"
                  >
                    {RELATIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block text-[11px] font-extrabold tracking-wide text-[#A68329] uppercase">
                Cuéntanos qué ha pasado
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Qué ha ocurrido, cómo lo sabes y cualquier dato que ayude a comprobarlo. No hace falta que tengas pruebas."
                  className="mt-1.5 w-full rounded-lg border border-black/15 bg-white p-3 text-sm font-normal normal-case text-[#14171D]"
                />
              </label>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block text-[11px] font-extrabold tracking-wide text-[#A68329] uppercase">
                  ¿Cuándo ocurrió?
                  <input
                    type="text"
                    value={occurredAt}
                    onChange={(e) => setOccurredAt(e.target.value)}
                    placeholder="Fecha aproximada"
                    className="mt-1.5 h-10 w-full rounded-lg border border-black/15 px-3 text-sm font-normal normal-case text-[#14171D]"
                  />
                </label>

                <label className="block text-[11px] font-extrabold tracking-wide text-[#A68329] uppercase">
                  Personas implicadas (si lo sabes)
                  <input
                    type="text"
                    value={involvedPersons}
                    onChange={(e) => setInvolvedPersons(e.target.value)}
                    placeholder="Nombre o cargo"
                    className="mt-1.5 h-10 w-full rounded-lg border border-black/15 px-3 text-sm font-normal normal-case text-[#14171D]"
                  />
                </label>
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#E7D49D] bg-[#FDF8EA] p-3.5 text-xs text-[#14171D]">
                <input
                  type="checkbox"
                  checked={anonymous}
                  onChange={(e) => setAnonymous(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#1D4ED8]"
                />
                <span>
                  <strong>Quiero hacerlo de forma anónima.</strong> No te pediremos ningún dato. Para seguir el caso usarás el código que te daremos.
                </span>
              </label>

              {!anonymous && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={reporterName}
                    onChange={(e) => setReporterName(e.target.value)}
                    placeholder="Tu nombre (opcional)"
                    className="h-10 rounded-lg border border-black/15 px-3 text-sm"
                  />
                  <input
                    type="text"
                    value={reporterContact}
                    onChange={(e) => setReporterContact(e.target.value)}
                    placeholder="Email o teléfono (confidencial)"
                    className="h-10 rounded-lg border border-black/15 px-3 text-sm"
                  />
                </div>
              )}

              <label className="flex cursor-pointer items-center gap-2 text-xs text-[#374151]">
                <input
                  type="checkbox"
                  checked={acceptedInfo}
                  onChange={(e) => setAcceptedInfo(e.target.checked)}
                  className="h-4 w-4 accent-[#C5A044]"
                />
                <span className="font-semibold">
                  He leído la información sobre el canal y el tratamiento de los datos que hay al final de esta página.
                </span>
              </label>

              <button
                type="submit"
                className="h-11 rounded-full px-7 text-xs font-extrabold tracking-wide uppercase transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: '#C5A044',
                  color: '#111317',
                }}
              >
                Enviar comunicación
              </button>
            </form>
          )
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-[#4B5563]">
              Introduce el código confidencial que recibiste al registrar tu comunicación (formato <span className="font-mono font-bold">DEN-XXXX-XXXX</span>).
            </p>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                type="text"
                value={lookupCode}
                onChange={(e) => {
                  setLookupCode(e.target.value.toUpperCase());
                  setLookupAttempted(false);
                }}
                placeholder="DEN-XXXX-XXXX"
                className="h-11 flex-1 rounded-lg border border-black/15 px-3.5 font-mono text-sm uppercase"
              />
              <button
                type="button"
                onClick={() => setLookupAttempted(true)}
                className="h-11 rounded-lg px-6 text-xs font-extrabold uppercase"
                style={{ backgroundColor: '#C5A044', color: '#111317' }}
              >
                Consultar estado
              </button>
            </div>

            {lookupAttempted && (
              foundReport ? (
                <div className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs">
                  <p className="font-bold text-emerald-950">
                    Código {foundReport.code} · Estado: {foundReport.status}
                  </p>
                  <p className="text-emerald-900/80">
                    Tipo: {foundReport.factType}
                  </p>
                  <p className="text-emerald-900/80">
                    Fecha de registro: {new Date(foundReport.createdAt).toLocaleDateString('es-ES')}
                  </p>
                  {foundReport.responseNote && (
                    <p className="mt-2 border-t border-emerald-200 pt-2 text-emerald-950">
                      Respuesta del responsable: {foundReport.responseNote}
                    </p>
                  )}
                </div>
              ) : (
                <p className="rounded-lg bg-slate-100 px-3.5 py-2.5 text-xs text-slate-700">
                  No se encontró ninguna comunicación con ese código. Revisa que esté escrito correctamente.
                </p>
              )
            )}
          </div>
        )}
      </div>

      {/* How it works */}
      <h2 className="mt-14 font-editorial-serif text-3xl font-semibold">Cómo funciona</h2>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            title: 'Confidencial',
            desc: 'Solo lo lee el Responsable del Sistema. Tu identidad, si la das, no se revela a nadie.',
          },
          {
            title: 'Anónimo si quieres',
            desc: 'Puedes comunicarlo sin dar ningún dato. No guardamos tu dirección IP.',
          },
          {
            title: 'Sin represalias',
            desc: 'La ley prohíbe cualquier represalia contra quien informa de buena fe (Ley 2/2023, art. 36).',
          },
          {
            title: 'Plazos',
            desc: 'Acuse de recibo al momento. Respuesta en un máximo de 3 meses. Puedes consultar el estado con tu código.',
          },
        ].map((card) => (
          <div
            key={card.title}
            className="rounded-2xl border border-black/5 bg-[#F6F5F1] p-5"
          >
            <h3 className="font-editorial-serif text-xl font-semibold text-[#14171D]">
              {card.title}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#4B5563]">{card.desc}</p>
          </div>
        ))}
      </div>

      {/* Legal details */}
      <div className="mt-10 space-y-2.5 border-t border-black/10 pt-6 text-xs leading-relaxed text-[#4B5563]">
        <p>
          <strong className="text-[#14171D]">Responsable del Sistema interno de información:</strong> persona designada por {agency.name}.
        </p>
        <p>
          <strong className="text-[#14171D]">Quién puede usarlo:</strong> empleados y antiguos empleados, directivos, agentes y colaboradores, clientes, proveedores y cualquier persona que conozca los hechos en un contexto profesional.
        </p>
        <p>
          <strong className="text-[#14171D]">Qué se puede comunicar:</strong> infracciones del Derecho de la Unión Europea, infracciones penales o administrativas graves o muy graves y posibles incumplimientos de la normativa de prevención del blanqueo de capitales y financiación del terrorismo (art. 26 bis de la Ley 10/2010).
        </p>
        <p>
          <strong className="text-[#14171D]">Canales externos:</strong> también puedes informar a la{' '}
          <span className="underline text-[#A68329]">Autoridad Independiente de Protección del Informante (A.A.I.)</span>{' '}
          o, sobre blanqueo de capitales, al <span className="underline text-[#A68329]">SEPBLAC</span>.
        </p>
        <p>
          <strong className="text-[#14171D]">Protección de datos:</strong> responsable del tratamiento, {agency.name}. Finalidad: gestionar la comunicación e investigar los hechos. Base legal: obligación legal (art. 6.1.c RGPD y arts. 30 y 31 de la Ley 2/2023).
        </p>
      </div>
    </section>
  );
}
