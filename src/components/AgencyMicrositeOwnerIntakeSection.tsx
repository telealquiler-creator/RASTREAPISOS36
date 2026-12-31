import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Home,
  Lock,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import type {
  AgencyMicrositeConfig,
  AgencyOperation,
  AgencyProperty,
  AgencyPropertyType,
} from '../lib/agencyMicrosite';
import { ScreenshotListingImporter } from './ScreenshotListingImporter';
import type {
  CroppedListingPhoto,
  ExtractedScreenshotPayload,
} from '../lib/screenshotPhotoCrop';

interface AgencyMicrositeOwnerIntakeSectionProps {
  agency: AgencyMicrositeConfig;
  onSubmitProperty: (payload: {
    property: AgencyProperty;
    summaryMessage: string;
    ownerName: string;
    ownerPhone: string;
    ownerEmail: string;
  }) => Promise<void>;
}

const PROPERTY_TYPES: AgencyPropertyType[] = [
  'Piso',
  'Ático',
  'Chalet',
  'Estudio',
  'Habitación',
  'Local',
];

const ENERGY_RATINGS: Array<NonNullable<AgencyProperty['energyRating']>> = [
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  'G',
];

const CONDITIONS: Array<NonNullable<AgencyProperty['condition']>> = [
  'Obra nueva',
  'Reformado',
  'Buen estado',
  'A reformar',
];

export function AgencyMicrositeOwnerIntakeSection({
  agency,
  onSubmitProperty,
}: AgencyMicrositeOwnerIntakeSectionProps) {
  const [operation, setOperation] = useState<AgencyOperation>('Venta');
  const [propertyType, setPropertyType] = useState<AgencyPropertyType>('Piso');
  const [title, setTitle] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState(agency.city || 'València');
  const [neighborhood, setNeighborhood] = useState('');
  const [price, setPrice] = useState('');
  const [areaSqm, setAreaSqm] = useState('');
  const [rooms, setRooms] = useState('3');
  const [bathrooms, setBathrooms] = useState('2');
  const [floor, setFloor] = useState('');
  const [hasElevator, setHasElevator] = useState(true);
  const [isFurnished, setIsFurnished] = useState(false);
  const [condition, setCondition] =
    useState<NonNullable<AgencyProperty['condition']>>('Buen estado');
  const [energyRating, setEnergyRating] =
    useState<NonNullable<AgencyProperty['energyRating']>>('D');
  const [cadastralRef, setCadastralRef] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [galleryPhotos, setGalleryPhotos] = useState<string[]>([]);
  const [description, setDescription] = useState('');

  // Private owner fields (stored exclusively in the agency CRM)
  const [ownerName, setOwnerName] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerIdDoc, setOwnerIdDoc] = useState('');
  const [ownerNotes, setOwnerNotes] = useState('');

  // Optional co-owner section
  const [showCoOwner, setShowCoOwner] = useState(false);
  const [coOwnerName, setCoOwnerName] = useState('');
  const [coOwnerPhone, setCoOwnerPhone] = useState('');
  const [coOwnerEmail, setCoOwnerEmail] = useState('');
  const [coOwnerSharePct, setCoOwnerSharePct] = useState('');

  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdRef, setCreatedRef] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!address.trim() && !neighborhood.trim()) {
      setError('Indica la calle o el barrio del inmueble.');
      return;
    }
    const numericPrice = Number(price.replace(/[^\d.]/g, ''));
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError('Introduce un precio orientativo válido.');
      return;
    }
    if (ownerName.trim().length < 2) {
      setError('Indica el nombre del propietario.');
      return;
    }
    if (!ownerPhone.trim() && !ownerEmail.trim()) {
      setError('Añade el teléfono o el correo del propietario para poder contactar.');
      return;
    }
    if (!acceptedPrivacy) {
      setError('Confirma la autorización de privacidad para enviar la ficha a la agencia.');
      return;
    }

    setSubmitting(true);
    try {
      const refCode = `PROP-${String(agency.properties.length + 1).padStart(3, '0')}`;
      const generatedTitle =
        title.trim() ||
        `${propertyType} en ${neighborhood.trim() || city.trim()}`;

      const newProperty: AgencyProperty = {
        id: `prop-own-${Date.now().toString(36)}`,
        reference: refCode,
        title: generatedTitle,
        operation,
        propertyType,
        price: numericPrice,
        city: city.trim() || agency.city || 'València',
        neighborhood: neighborhood.trim() || city.trim() || 'Centro',
        address: address.trim() || neighborhood.trim() || city.trim(),
        areaSqm: Math.max(0, Number(areaSqm) || 0),
        rooms: Math.max(0, Number(rooms) || 0),
        bathrooms: Math.max(0, Number(bathrooms) || 0),
        floor: floor.trim() || 'Consultar',
        description:
          description.trim() ||
          `${propertyType} en ${operation.toLowerCase()} remitido directamente por la propiedad.`,
        imageUrl:
          imageUrl.trim() ||
          galleryPhotos[0] ||
          '/src/assets/images/sketch_rp14_dining_lounge_1798378916891.jpg',
        gallery:
          galleryPhotos.length > 0
            ? galleryPhotos
            : imageUrl.trim()
            ? [imageUrl.trim()]
            : undefined,
        features: [
          ...(hasElevator ? ['Ascensor'] : []),
          ...(isFurnished ? ['Amueblado'] : []),
        ],
        lat: agency.officeLat || 39.4699,
        lng: agency.officeLng || -0.3763,
        status: 'disponible',
        featured: false,
        hasElevator,
        isFurnished,
        condition,
        energyRating,
        published: false, // Pending agent review before showing publicly
        ownerName: ownerName.trim(),
        ownerPhone: ownerPhone.trim(),
        ownerEmail: ownerEmail.trim(),
        ownerIdDoc: ownerIdDoc.trim() || undefined,
        coOwnerName: showCoOwner ? coOwnerName.trim() || undefined : undefined,
        coOwnerPhone: showCoOwner ? coOwnerPhone.trim() || undefined : undefined,
        coOwnerEmail: showCoOwner ? coOwnerEmail.trim() || undefined : undefined,
        coOwnerSharePct: showCoOwner ? coOwnerSharePct.trim() || undefined : undefined,
        cadastralRef: cadastralRef.trim() || undefined,
        ownerNotes: ownerNotes.trim() || undefined,
        createdAt: new Date().toISOString(),
      };

      const summaryMessage = [
        `Alta de inmueble (${refCode}) · ${operation} · ${propertyType}`,
        `Ubicación: ${newProperty.address}, ${newProperty.neighborhood} (${newProperty.city})`,
        `Precio orientativo: ${numericPrice.toLocaleString('es-ES')} €${operation === 'Alquiler' ? '/mes' : ''}`,
        `Propietario: ${newProperty.ownerName} · Tel: ${newProperty.ownerPhone || '—'} · Email: ${newProperty.ownerEmail || '—'}`,
        showCoOwner && coOwnerName.trim()
          ? `Copropietario: ${coOwnerName.trim()} (${coOwnerSharePct || '—'}%) · Tel: ${coOwnerPhone || '—'} · Email: ${coOwnerEmail || '—'}`
          : '',
        cadastralRef.trim() ? `Ref. catastral: ${cadastralRef.trim()}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      await onSubmitProperty({
        property: newProperty,
        summaryMessage,
        ownerName: newProperty.ownerName!,
        ownerPhone: newProperty.ownerPhone || '',
        ownerEmail: newProperty.ownerEmail || '',
      });

      setCreatedRef(refCode);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTitle('');
      setAddress('');
      setNeighborhood('');
      setPrice('');
      setAreaSqm('');
      setFloor('');
      setCadastralRef('');
      setImageUrl('');
      setGalleryPhotos([]);
      setDescription('');
      setOwnerName('');
      setOwnerPhone('');
      setOwnerEmail('');
      setOwnerIdDoc('');
      setOwnerNotes('');
      setCoOwnerName('');
      setCoOwnerPhone('');
      setCoOwnerEmail('');
      setCoOwnerSharePct('');
      setShowCoOwner(false);
      setAcceptedPrivacy(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleApplyExtracted = ({
    data,
    photos,
  }: {
    data: ExtractedScreenshotPayload;
    photos: CroppedListingPhoto[];
  }) => {
    if (data.operation === 'Venta' || data.operation === 'Alquiler') {
      setOperation(data.operation);
    }
    if (
      data.type &&
      (PROPERTY_TYPES as string[]).includes(data.type)
    ) {
      setPropertyType(data.type as AgencyPropertyType);
    }
    if (data.title) setTitle(data.title);
    const fullStreet = [data.street, data.streetNumber].filter(Boolean).join(', ');
    if (fullStreet) setAddress(fullStreet);
    if (data.city) setCity(data.city);
    if (data.neighborhood) setNeighborhood(data.neighborhood);
    if (data.price) setPrice(data.price.replace(/[^\d]/g, ''));
    if (data.areaSqm) setAreaSqm(data.areaSqm.replace(/[^\d]/g, ''));
    if (data.rooms) setRooms(data.rooms.replace(/[^\d]/g, ''));
    if (data.bathrooms) setBathrooms(data.bathrooms.replace(/[^\d]/g, ''));
    if (data.floor) setFloor(data.floor);
    if (typeof data.hasElevator === 'boolean') setHasElevator(data.hasElevator);
    if (typeof data.isFurnished === 'boolean') setIsFurnished(data.isFurnished);
    if (
      data.condition &&
      (CONDITIONS as string[]).includes(data.condition)
    ) {
      setCondition(data.condition as NonNullable<AgencyProperty['condition']>);
    }
    if (
      data.energyRating &&
      (ENERGY_RATINGS as string[]).includes(data.energyRating.toUpperCase())
    ) {
      setEnergyRating(
        data.energyRating.toUpperCase() as NonNullable<AgencyProperty['energyRating']>
      );
    }
    if (data.description) setDescription(data.description);
    if (data.advertiserName) setOwnerName(data.advertiserName);
    if (data.phoneFull) setOwnerPhone(data.phoneFull);
    if (data.ownerEmail) setOwnerEmail(data.ownerEmail);
    setGalleryPhotos(photos.map((p) => p.dataUrl));
  };

  return (
    <section
      data-testid="microsite-owner-intake-page"
      className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-16"
    >
      <p
        className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.2em] uppercase"
        style={{ color: '#A68329' }}
      >
        <Home className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Propietarios · Alta directa</span>
      </p>
      <h1
        className="mt-2 font-editorial-serif text-4xl font-semibold tracking-tight sm:text-5xl"
        style={{ color: agency.colors.textDark }}
      >
        Da de alta tu inmueble
      </h1>
      <p
        className="mt-2.5 max-w-2xl text-sm leading-relaxed sm:text-base"
        style={{ color: agency.colors.textMuted }}
      >
        Envía los datos básicos de tu vivienda a {agency.name} en menos de 2 minutos. Tu ficha entra directamente al <strong>CRM inmobiliario</strong> privado del agente para prepararte valoración, documentación y posibles compradores o inquilinos.
      </p>

      {/* Transparency / privacy guarantee */}
      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#D4AD51]/45 bg-[#FAF7EE] px-5 py-3.5 text-xs leading-relaxed text-[#4B4331]">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#A68329]" aria-hidden="true" />
        <p>
          <strong>Privacidad total:</strong> el teléfono, correo, DNI y datos del copropietario <strong>nunca se publican</strong> en la web. Solo el equipo autorizado de {agency.name} los verá dentro de su ficha privada, y el anuncio no se publica hasta que lo reviséis juntos.
        </p>
      </div>

      {createdRef && (
        <div
          data-testid="microsite-owner-intake-confirmation"
          className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-emerald-950">
                ¡Ficha enviada correctamente a {agency.name}!
              </p>
              <p className="mt-1 text-xs text-emerald-900/85">
                Tu inmueble quedó guardado de forma privada en el CRM de la agencia con la referencia{' '}
                <strong className="font-mono">{createdRef}</strong>. Un agente revisará los datos y contactará contigo antes de publicarlo.
              </p>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <ScreenshotListingImporter
          variant="gold"
          title="¿Tienes el anuncio publicado en otra web? Pega una captura"
          description="Sube, arrastra o pega (Ctrl+V) la captura completa del anuncio y extraeremos los datos y las fotos por separado automáticamente."
          onApplyExtracted={handleApplyExtracted}
        />

        {/* Step 1: Property info */}
        <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-xs">
          <h2 className="font-editorial-serif text-2xl font-semibold text-[#14171D]">
            1. Datos del inmueble
          </h2>
          <p className="mt-1 text-xs text-[#6B7280]">
            Cuanto más claros sean los datos, antes podremos cruzar tu vivienda con compradores o inquilinos reales.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Operación *</span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {(['Venta', 'Alquiler'] as const).map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => setOperation(op)}
                    className={`h-10 rounded-xl border text-xs font-extrabold transition-colors ${
                      operation === op
                        ? 'border-[#14171D] bg-[#14171D] text-white'
                        : 'border-black/15 bg-white text-[#4B5563] hover:bg-slate-50'
                    }`}
                  >
                    {op}
                  </button>
                ))}
              </div>
            </label>

            <label className="block text-xs font-bold text-[#14171D]">
              <span>Tipo de inmueble *</span>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value as AgencyPropertyType)}
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              >
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <label className="block text-xs font-bold text-[#14171D] sm:col-span-2">
              <span>Calle y número *</span>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ej.: Calle Cádiz, 14, pta. 6"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Barrio / zona</span>
              <input
                type="text"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                placeholder="Ej.: Ruzafa"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-4">
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Ciudad</span>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Precio {operation === 'Alquiler' ? '(€/mes)' : '(€)'} *</span>
              <input
                type="number"
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder={operation === 'Alquiler' ? '1100' : '240000'}
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Superficie (m²)</span>
              <input
                type="number"
                min={0}
                value={areaSqm}
                onChange={(e) => setAreaSqm(e.target.value)}
                placeholder="90"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Planta</span>
              <input
                type="text"
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                placeholder="Ej.: 3.ª"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-4">
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Habitaciones</span>
              <input
                type="number"
                min={0}
                value={rooms}
                onChange={(e) => setRooms(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Baños</span>
              <input
                type="number"
                min={0}
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Estado</span>
              <select
                value={condition}
                onChange={(e) =>
                  setCondition(e.target.value as NonNullable<AgencyProperty['condition']>)
                }
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              >
                {CONDITIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Cert. energético</span>
              <select
                value={energyRating}
                onChange={(e) =>
                  setEnergyRating(
                    e.target.value as NonNullable<AgencyProperty['energyRating']>
                  )
                }
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              >
                {ENERGY_RATINGS.map((r) => (
                  <option key={r} value={r}>
                    Letra {r}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-4 flex flex-wrap gap-5">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#14171D]">
              <input
                type="checkbox"
                checked={hasElevator}
                onChange={(e) => setHasElevator(e.target.checked)}
                className="h-4 w-4 rounded accent-[#14171D]"
              />
              <span>Ascensor</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#14171D]">
              <input
                type="checkbox"
                checked={isFurnished}
                onChange={(e) => setIsFurnished(e.target.checked)}
                className="h-4 w-4 rounded accent-[#14171D]"
              />
              <span>Amueblado</span>
            </label>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Titular breve (opcional)</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej.: Piso exterior reformado con balcón"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Referencia catastral (privada, opcional)</span>
              <input
                type="text"
                value={cadastralRef}
                onChange={(e) => setCadastralRef(e.target.value)}
                placeholder="Ej.: 1234567YJ2713S0001AB"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 font-mono text-sm outline-none focus:border-[#A68329]"
              />
            </label>
          </div>

          <label className="mt-4 block text-xs font-bold text-[#14171D]">
            <span>Enlace a foto principal o carpeta (opcional)</span>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
            />
          </label>

          <label className="mt-4 block text-xs font-bold text-[#14171D]">
            <span>Descripción y extras para el agente</span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Reformas hechas, luz, terraza, garaje, gastos de comunidad, IBI o disponibilidad…"
              className="mt-1.5 w-full rounded-xl border border-black/15 bg-white px-3 py-2.5 text-sm font-medium outline-none focus:border-[#A68329]"
            />
          </label>
        </div>

        {/* Step 2: Private owner data */}
        <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-editorial-serif text-2xl font-semibold text-[#14171D]">
                2. Datos del propietario
              </h2>
              <p className="mt-1 text-xs text-[#6B7280]">
                Uso exclusivamente interno para el agente inmobiliario.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10.5px] font-bold text-amber-900">
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>Confidencial · No público</span>
            </span>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Nombre completo del propietario *</span>
              <input
                type="text"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Nombre y apellidos"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>DNI / NIE (opcional)</span>
              <input
                type="text"
                value={ownerIdDoc}
                onChange={(e) => setOwnerIdDoc(e.target.value)}
                placeholder="Ej.: 12345678Z"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 font-mono text-sm outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Teléfono del propietario *</span>
              <input
                type="tel"
                value={ownerPhone}
                onChange={(e) => setOwnerPhone(e.target.value)}
                placeholder="+34 600 000 000"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
            <label className="block text-xs font-bold text-[#14171D]">
              <span>Email del propietario *</span>
              <input
                type="email"
                value={ownerEmail}
                onChange={(e) => setOwnerEmail(e.target.value)}
                placeholder="propietario@correo.com"
                className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
              />
            </label>
          </div>

          <label className="mt-4 block text-xs font-bold text-[#14171D]">
            <span>Horario de contacto o notas privadas (opcional)</span>
            <input
              type="text"
              value={ownerNotes}
              onChange={(e) => setOwnerNotes(e.target.value)}
              placeholder="Ej.: Mejor por WhatsApp a partir de las 17h"
              className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
            />
          </label>

          {/* Optional Co-owner accordion */}
          <div className="mt-5 rounded-xl border border-dashed border-black/15 bg-[#FAF9F6] p-4">
            <button
              type="button"
              onClick={() => setShowCoOwner((v) => !v)}
              aria-expanded={showCoOwner}
              className="flex w-full items-center justify-between gap-2 text-left text-xs font-extrabold text-[#14171D]"
            >
              <span className="inline-flex items-center gap-2">
                <UserPlus className="h-4 w-4 text-[#A68329]" aria-hidden="true" />
                <span>¿Hay un copropietario? (opcional)</span>
              </span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${showCoOwner ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {showCoOwner && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-bold text-[#14171D]">
                  <span>Nombre del copropietario</span>
                  <input
                    type="text"
                    value={coOwnerName}
                    onChange={(e) => setCoOwnerName(e.target.value)}
                    placeholder="Nombre y apellidos"
                    className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
                  />
                </label>
                <label className="block text-xs font-bold text-[#14171D]">
                  <span>% participación (opcional)</span>
                  <input
                    type="text"
                    value={coOwnerSharePct}
                    onChange={(e) => setCoOwnerSharePct(e.target.value)}
                    placeholder="Ej.: 50"
                    className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
                  />
                </label>
                <label className="block text-xs font-bold text-[#14171D]">
                  <span>Teléfono del copropietario</span>
                  <input
                    type="tel"
                    value={coOwnerPhone}
                    onChange={(e) => setCoOwnerPhone(e.target.value)}
                    placeholder="+34 600 000 000"
                    className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
                  />
                </label>
                <label className="block text-xs font-bold text-[#14171D]">
                  <span>Email del copropietario</span>
                  <input
                    type="email"
                    value={coOwnerEmail}
                    onChange={(e) => setCoOwnerEmail(e.target.value)}
                    placeholder="copropietario@correo.com"
                    className="mt-1.5 h-10 w-full rounded-xl border border-black/15 bg-white px-3 text-sm font-medium outline-none focus:border-[#A68329]"
                  />
                </label>
              </div>
            )}
          </div>
        </div>

        {/* Consent & submit */}
        <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-xs">
          <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#374151]">
            <input
              type="checkbox"
              checked={acceptedPrivacy}
              onChange={(e) => setAcceptedPrivacy(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded accent-[#14171D]"
            />
            <span>
              Autorizo a {agency.name} a registrar estos datos de forma privada en su CRM inmobiliario para contactar conmigo, preparar una valoración y gestionar el posible encargo de {operation.toLowerCase()}.
            </span>
          </label>

          {error && (
            <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {error}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5F6570]">
              <ShieldCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span>Sin compromiso ni publicación automática</span>
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 items-center justify-center rounded-xl px-6 text-xs font-extrabold tracking-wide uppercase transition-opacity hover:opacity-90 disabled:opacity-60"
              style={{
                backgroundColor: agency.colors.accent,
                color: agency.colors.accentText,
              }}
            >
              {submitting ? 'Enviando ficha…' : 'Enviar ficha a la agencia'}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
