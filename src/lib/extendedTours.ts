import type { AppView } from '../types';

export type ExtendedTourVisibility = 'public' | 'agency_or_admin' | 'admin_only';

export type ExtendedTourCategory = 'platform' | 'agency_microsite';

export interface ExtendedTourStep {
  id: string;
  badge: string;
  title: string;
  summary: string;
  howTo: string;
  bullets: string[];
}

export interface ExtendedTourDefinition {
  id: string;
  category: ExtendedTourCategory;
  visibility: ExtendedTourVisibility;
  label: string;
  shortLabel: string;
  description: string;
  /** Target AppView in RastreaPisos (for platform tours). */
  appView?: AppView;
  /** When true, launching this platform tour opens Buscar in map + draw mode. */
  openMapDraw?: boolean;
  /** Target page slug inside the agency microsite (for agency_microsite tours). */
  micrositePageSlug?: string;
  steps: ExtendedTourStep[];
}

export interface TourVisibilityContext {
  isAuthenticated?: boolean;
  isAdmin?: boolean;
  isAgency?: boolean;
  isFreemium?: boolean;
}

export const MAP_DRAW_TOUR_ID = 'dibujar-zona';

export const PLATFORM_EXTENDED_TOURS: readonly ExtendedTourDefinition[] = [
  {
    id: MAP_DRAW_TOUR_ID,
    category: 'platform',
    visibility: 'public',
    label: 'Dibujar zona en el mapa',
    shortLabel: 'Dibujar zona',
    description:
      'Aprende paso a paso a marcar tu polígono sobre el mapa para filtrar exactamente los anuncios dentro de las calles que te interesan.',
    appView: 'buscar',
    openMapDraw: true,
    steps: [
      {
        id: 'draw-1',
        badge: 'Paso 1 de 5 · Activar',
        title: 'Pulsa «Dibujar zona» en la barra del mapa',
        summary:
          'Al pulsar el botón «Dibujar zona», cambia a verde y muestra «Dibujando…». A partir de ese momento cada clic en el mapa añade un vértice.',
        howTo:
          'Antes de empezar, acerca el mapa (con «+» o la rueda del ratón) al barrio o calle que quieras rodear.',
        bullets: [
          'También puedes pulsar los accesos rápidos superiores («València», «Gandía», «Torrent»...) para saltar a la ciudad.',
          'Mientras «Dibujando…» está activo aparece el recuadro verde con las instrucciones y los botones de control.',
        ],
      },
      {
        id: 'draw-2',
        badge: 'Paso 2 de 5 · Marcar vértices y vista previa',
        title: 'Haz clic en 3 o más puntos rodeando tu zona',
        summary:
          'Cada clic coloca un punto verde en el mapa y va uniendo las líneas automáticamente. A partir de 3 puntos verás un sombreado verde provisional y el recuento en directo de cuántos anuncios caen dentro.',
        howTo:
          'Imagina que dibujas un contorno alrededor de tus calles favoritas: esquina norte, este, sur y oeste.',
        bullets: [
          'Necesitas al menos 3 puntos para poder aplicar la zona.',
          'Si un punto cae donde no querías, pulsa «Deshacer» (o «Deshacer punto») para borrar solo el último sin empezar de cero.',
        ],
      },
      {
        id: 'draw-3',
        badge: 'Paso 3 de 5 · Aplicar y ver resultados',
        title: 'Pulsa el botón verde «Aplicar y ver X» dentro del mapa',
        summary:
          'Aunque hayas bajado con el scroll y no veas la barra superior, siempre tienes visible la barra flotante en la parte inferior del mapa con el botón «Aplicar y ver X».',
        howTo:
          'También puedes cerrar el área haciendo clic directamente sobre el primer punto verde del contorno.',
        bullets: [
          'El mapa se acerca automáticamente a tu polígono y muestra solo los anuncios de esa área.',
          'Luego pulsa «Ver resultados (X)» para bajar al listado filtrado y abrir «Ver ficha» en cualquier inmueble.',
        ],
      },
      {
        id: 'draw-4',
        badge: 'Paso 4 de 5 · Editar o quitar',
        title: 'Cómo ajustar o quitar la zona dibujada',
        summary:
          'Con la zona ya aplicada verás los botones «Ver resultados», «Editar» y «Quitar» en la barra flotante del mapa (y «Quitar zona» arriba).',
        howTo:
          'Pulsa «Editar» para añadir o deshacer puntos, o «Quitar» / «Quitar zona» para volver a ver todos los anuncios.',
        bullets: [
          '«Centrar» recoloca el mapa en la zona principal sin perder tus filtros.',
          '«Ver todo» aleja el mapa para comprobar anuncios en otras localidades.',
        ],
      },
      {
        id: 'draw-5',
        badge: 'Paso 5 de 5 · Alternativa rápida',
        title: 'Filtrar por radio redondo («Filtrar por mapa»)',
        summary:
          'Si prefieres no dibujar esquinas, pulsa «Filtrar por mapa» junto a «Dibujar zona» para elegir un punto y un radio en kilómetros.',
        howTo:
          'Selecciona una distancia (0,5 km, 1 km, 2 km…) o un punto de referencia de València para filtrar en círculo.',
        bullets: [
          'Ideal cuando buscas cerca de tu trabajo, universidad o una parada de metro.',
          'Puedes combinarlo con el resto de filtros de precio, habitaciones y operación.',
        ],
      },
    ],
  },
  {
    id: 'inicio',
    category: 'platform',
    visibility: 'public',
    label: 'Portada de Inicio',
    shortLabel: 'Inicio',
    description:
      'Cómo aprovechar el buscador inteligente por texto o voz, los 4 accesos rápidos y el selector entre particulares y profesionales.',
    appView: 'inicio',
    steps: [
      {
        id: 'inicio-1',
        badge: 'Paso 1 de 3 · Buscador inteligente',
        title: 'Busca escribiendo o dictando con el micrófono',
        summary:
          'Elige Venta o Alquiler y haz clic dentro de la barra para abrir las 4 formas de búsqueda: Cerca de ti, Búsqueda inteligente, Referencia/Teléfono o Por mapa.',
        howTo:
          'Si usas el micrófono, la frase reconocida se quedará escrita dentro de la celda para que puedas revisarla antes de pulsar Buscar.',
        bullets: [
          'Haz clic de nuevo en la caja en cualquier momento para reabrir el desplegable de opciones.',
          'Puedes pulsar Esc para cerrarlo rápidamente.',
        ],
      },
      {
        id: 'inicio-2',
        badge: 'Paso 2 de 3 · Accesos rápidos',
        title: 'Cuatro herramientas clave bajo el buscador',
        summary:
          'Accede en un clic a «¿Cómo llegar a tu inmueble ideal?», «Valora tu inmueble», «Calcula hipoteca rápido» y «Compradores e Inquilinos que buscan».',
        howTo:
          'Todas funcionan tanto para compradores e inquilinos como para propietarios e inmobiliarias.',
        bullets: [
          'Debajo puedes activar o desactivar «Solo particulares» para incluir también anuncios de profesionales.',
          'Desde aquí también puedes saltar directo a «Dibujar zona en el mapa».',
        ],
      },
      {
        id: 'inicio-3',
        badge: 'Paso 3 de 3 · Publicar y actualidad',
        title: 'Publicación gratuita, guías y boletín',
        summary:
          'Baja para descubrir cómo publicar en 3 pasos, leer novedades del sector y apuntarte a los avisos por correo.',
        howTo:
          'Usa el botón «Publicar ahora gratis» para abrir el alta con lista de anclas a la izquierda.',
        bullets: [
          'Los titulares superiores rotan automáticamente y puedes cambiarlos pulsando los puntos indicadores.',
        ],
      },
    ],
  },
  {
    id: 'buscar-filtros',
    category: 'platform',
    visibility: 'public',
    label: 'Filtros, tarjetas y botones de cada anuncio',
    shortLabel: 'Filtros y tarjetas',
    description:
      'Búsqueda sin tildes por provincia/zona, filtro Recientes (30 días), «Anuncios con foto SI o NO» y los nuevos botones de cada vivienda.',
    appView: 'buscar',
    steps: [
      {
        id: 'bf-1',
        badge: 'Paso 1 de 3 · Filtros rápidos',
        title: 'Encuentra provincias sin preocuparte por tildes o mayúsculas',
        summary:
          'Al escribir «vale» o «Vale» en el buscador de Provincia o Zona aparecen automáticamente «Valencia» y «València».',
        howTo:
          'En la ventana inicial de filtros puedes elegir «Recientes (últimos 30 días)» o «Todos», y usar el filtro «Anuncios con foto SI o NO».',
        bullets: [
          'El filtro «Anuncios con foto SI o NO» mantiene el mismo nombre en toda la web.',
          'La ventana previa al empezar oculta opciones que no aplican antes de buscar (como favoritos o referencia directa).',
        ],
      },
      {
        id: 'bf-2',
        badge: 'Paso 2 de 3 · Botones de cada anuncio',
        title: 'Consulta la zona y qué hay cerca en un clic',
        summary:
          'En Lista 1, Lista 2 y Lista 3 verás primero los dos botones suaves en azul claro: «¿Cómo es la zona?» y «Ver qué hay cerca».',
        howTo:
          'Pulsa «Ver qué hay cerca» para abrir directamente el mapa interactivo con servicios alrededor de la vivienda.',
        bullets: [
          'Debajo quedan «Ver nuestra ficha» (con tono suave para no distraer), «Ver anuncio original» y «Agendar visita».',
        ],
      },
      {
        id: 'bf-3',
        badge: 'Paso 3 de 3 · Anuncios de agencias',
        title: 'Publicidad intercalada con diseños variados',
        summary:
          'Cada cierto número de anuncios (configurable en el panel Admin) aparecen banners de agencias con creatividades distintas.',
        howTo:
          'Al alternar colores y titulares se evita el «efecto invisible» aunque solo haya una agencia destacada.',
        bullets: [
          'Desde el panel Admin puedes activar/desactivar estos bloques y elegir cada cuántos anuncios se muestran.',
        ],
      },
    ],
  },
  {
    id: 'herramientas',
    category: 'platform',
    visibility: 'public',
    label: 'Herramientas y atajos personales',
    shortLabel: 'Herramientas',
    description:
      'Tu chuleta visual de accesos rápidos organizada por grupos dorados con buscador, iconos y modo edición.',
    appView: 'herramientas',
    steps: [
      {
        id: 'herr-1',
        badge: 'Paso 1 de 2 · Buscar y abrir atajos',
        title: 'Localiza cualquier acceso y salta directo al ancla',
        summary:
          'Escribe en el buscador superior de Herramientas para encontrar cualquier grupo o botón; la página se desplaza automáticamente hasta el resultado.',
        howTo:
          'Pulsa cualquier tarjeta para abrir la web correspondiente en una nueva pestaña.',
        bullets: [
          'El botón «¿Qué hace?» explica en lenguaje sencillo para qué sirve esta sección.',
        ],
      },
      {
        id: 'herr-2',
        badge: 'Paso 2 de 2 · Personalizar y ordenar',
        title: 'Añade grupos, iconos o mueve botones en modo edición',
        summary:
          'Pulsa «Editar» para crear nuevos grupos, añadir atajos con su icono o imagen, reordenarlos arrastrando o con flechas y guardar cambios.',
        howTo:
          'Cuando termines, pulsa «Finalizar y guardar» para conservar tu organización.',
        bullets: [
          'Todos tus cambios quedan guardados automáticamente en tu navegador.',
        ],
      },
    ],
  },
  {
    id: 'valora-tu-casa',
    category: 'platform',
    visibility: 'public',
    label: 'Valora tu inmueble',
    shortLabel: 'Valoración',
    description:
      'Estimación orientativa de precio mínimo, medio y máximo para venta o alquiler basada en inmuebles comparables.',
    appView: 'valora-tu-casa',
    steps: [
      {
        id: 'valora-1',
        badge: 'Paso 1 de 2 · Datos básicos',
        title: 'Indica ubicación, metros y características',
        summary:
          'Introduce ciudad, barrio, tipo de inmueble, superficie y extras como ascensor, terraza o garaje.',
        howTo:
          'Cuantos más datos precisos añadas, más ajustada será la horquilla de valoración.',
        bullets: [
          'Sirve tanto para propietarios que quieren vender/alquilar como para compradores que quieren comprobar si el precio es justo.',
        ],
      },
      {
        id: 'valora-2',
        badge: 'Paso 2 de 2 · Resultado y siguientes pasos',
        title: 'Consulta la horquilla y decide cómo continuar',
        summary:
          'Verás un precio estimado mínimo, medio y máximo, además de comparables reales y accesos directos a hipoteca, trámites o publicación gratuita.',
        howTo:
          'Desde el propio resultado puedes publicar el anuncio pre-rellenado o solicitar apoyo de una agencia verificada.',
        bullets: [
          'También puedes guardar o comparar varias valoraciones si gestionas más de un inmueble.',
        ],
      },
    ],
  },
  {
    id: 'compradores',
    category: 'platform',
    visibility: 'public',
    label: 'Compradores e Inquilinos que buscan',
    shortLabel: 'Demandas',
    description:
      'Tablón donde propietarios y agencias consultan demandas reales de compra o alquiler con presupuesto definido.',
    appView: 'compradores',
    steps: [
      {
        id: 'comp-1',
        badge: 'Paso 1 de 2 · Filtrar demandas',
        title: 'Filtra por operación, zona y presupuesto',
        summary:
          'Encuentra personas que buscan activamente vivienda o habitación indicando qué necesitan y cuánto pueden pagar.',
        howTo:
          'Combina el filtro de compra/alquiler con la localidad o el tipo de inmueble.',
        bullets: [
          'Útil para propietarios e inmobiliarias que prefieren ofrecer su inmueble directamente a interesados reales.',
        ],
      },
      {
        id: 'comp-2',
        badge: 'Paso 2 de 2 · Publicar demanda o inmueble',
        title: 'Conecta con la oferta o publica gratis',
        summary:
          'Puedes volver al buscador, valorar una vivienda o publicar un anuncio gratuito para responder a las demandas.',
        howTo:
          'Usa los botones superiores para saltar a cada flujo sin perder el contexto.',
        bullets: [
          'Cada demanda muestra claramente zona, rango de precio y perfil aproximado.',
        ],
      },
    ],
  },
  {
    id: 'publicar-gratis',
    category: 'platform',
    visibility: 'public',
    label: 'Publicar anuncio gratis (3 pasos)',
    shortLabel: 'Publicar gratis',
    description:
      'Alta rápida de inmueble con menú de anclas a la izquierda para moverte entre fotos, datos, ubicación, extras y revisión.',
    appView: 'publicar-gratis',
    steps: [
      {
        id: 'pub-1',
        badge: 'Paso 1 de 3 · Índice lateral con anclas',
        title: 'Muévete entre secciones desde la izquierda',
        summary:
          'Al publicar un inmueble tienes un panel fijo a la izquierda con enlaces directos a cada bloque: Fotos, Datos básicos, Ubicación, Características, Contacto, Descripción y Revisar.',
        howTo:
          'Pulsa cualquier sección del índice izquierdo para saltar directamente y comprobar el icono verde de los bloques completados.',
        bullets: [
          'Así no pierdes el hilo aunque rellenes el anuncio desde un formulario largo.',
        ],
      },
      {
        id: 'pub-2',
        badge: 'Paso 2 de 3 · Fotos y detalles',
        title: 'Sube imágenes claras y completa ubicación y precio',
        summary:
          'Añade fotografías luminosas, define operación (venta o alquiler), metros, habitaciones, baños y contacto.',
        howTo:
          'Cuanto más completa sea la ficha, más fácil será recibir contactos cualificados.',
        bullets: [
          'Puedes guardar y volver atrás antes de publicar sin perder los campos rellenos.',
        ],
      },
      {
        id: 'pub-3',
        badge: 'Paso 3 de 3 · Revisar y publicar',
        title: 'Confirma el resumen antes de activar el anuncio',
        summary:
          'El último paso muestra la vista previa completa para que revises precio, dirección y teléfono.',
        howTo:
          'Pulsa publicar y podrás gestionar tu anuncio en cualquier momento desde «Mis anuncios».',
        bullets: [
          'También puedes optar por delegar la gestión en una agencia verificada si lo prefieres.',
        ],
      },
    ],
  },
  {
    id: 'barrios',
    category: 'platform',
    visibility: 'public',
    label: 'Comparador de barrios',
    shortLabel: 'Barrios',
    description:
      'Explora zonas, servicios, ambiente y precios orientativos por barrio para decidir dónde vivir o invertir.',
    appView: 'barrios',
    steps: [
      {
        id: 'barrios-1',
        badge: 'Paso 1 de 2 · Elegir ciudad y zona',
        title: 'Compara barrios lado a lado',
        summary:
          'Consulta precios medios, características y tipo de vivienda más habitual en cada zona.',
        howTo:
          'Usa el buscador o los filtros de perfil para centrarte en zonas familiares, céntricas o de inversión.',
        bullets: [
          'Te ayuda a ajustar tu presupuesto antes de salir a visitar pisos.',
        ],
      },
      {
        id: 'barrios-2',
        badge: 'Paso 2 de 2 · Ver anuncios del barrio',
        title: 'Salta directamente a los inmuebles de esa zona',
        summary:
          'Desde la comparativa puedes pasar al buscador o al mapa filtrado por el barrio que más te encaje.',
        howTo:
          'Combínalo con «Dibujar zona» para afinar exactamente hasta las calles que te gustan.',
        bullets: [
          'Ideal tanto para compradores como para inquilinos recién llegados.',
        ],
      },
    ],
  },
  {
    id: 'agencia',
    category: 'platform',
    visibility: 'public',
    label: 'Vender o alquilar con agencia',
    shortLabel: 'Con agencia',
    description:
      'Delegación en agencia local verificada (como INVERSIMEDIA) con acceso directo a su microsite público.',
    appView: 'agencia',
    steps: [
      {
        id: 'agencia-1',
        badge: 'Paso 1 de 2 · Conoce la agencia recomendada',
        title: 'Consulta la agencia local y su microsite',
        summary:
          'Desde esta pantalla puedes abrir directamente el microsite público de la agencia recomendada (por ejemplo INVERSIMEDIA) para ver su cartera y reseñas.',
        howTo:
          'Si prefieres delegar visitas, negociación y contratos, revisa cómo trabaja su equipo.',
        bullets: [
          'Esta pantalla y el microsite público son accesibles para cualquier visitante.',
        ],
      },
      {
        id: 'agencia-2',
        badge: 'Paso 2 de 2 · Solicitar contacto',
        title: 'Envía los datos básicos de tu inmueble',
        summary:
          'Indica operación, tipo de vivienda, zona, plazo y teléfono para que el equipo te prepare una propuesta.',
        howTo:
          'El formulario valida los datos y genera un número de referencia de tu solicitud.',
        bullets: [
          'Puedes combinar este paso con la valoración gratuita previa.',
        ],
      },
    ],
  },
  {
    id: 'planes',
    category: 'platform',
    visibility: 'public',
    label: 'Planes por perfil',
    shortLabel: 'Planes',
    description:
      'Comparativa clara entre opciones para comprador/inquilino, propietario y profesional inmobiliario.',
    appView: 'planes',
    steps: [
      {
        id: 'planes-1',
        badge: 'Paso 1 de 2 · Elige tu perfil',
        title: 'Revisa qué incluye cada modalidad',
        summary:
          'Encuentra de un vistazo qué herramientas corresponden a usuarios gratuitos, Premium, propietarios e inmobiliarias.',
        howTo:
          'Cambia entre las pestañas o tarjetas de perfil para comparar prestaciones sin renovaciones ocultas.',
        bullets: [
          'Las agencias cuentan con su propio microsite público editable desde su cuenta.',
        ],
      },
      {
        id: 'planes-2',
        badge: 'Paso 2 de 2 · Activar o consultar',
        title: 'Accede al plan o solicita más información',
        summary:
          'Puedes avanzar hacia la tienda o contactar con soporte si necesitas ayuda para elegir modalidad.',
        howTo:
          'Consulta el detalle de cada pase antes de añadirlo al carrito.',
        bullets: [
          'Transparencia total en precios y duración.',
        ],
      },
    ],
  },
  {
    id: 'microsite-panel',
    category: 'platform',
    visibility: 'agency_or_admin',
    label: 'Panel y plantilla de microsite (Inmobiliaria / Admin)',
    shortLabel: 'Panel microsite',
    description:
      'Configuración interna del microsite público de la agencia: marca, colores, oficina, cartera propia y páginas editables.',
    appView: 'microsite-panel',
    steps: [
      {
        id: 'mp-1',
        badge: 'Paso 1 de 3 · Acceso exclusivo',
        title: 'Solo visible para roles Inmobiliaria y Admin',
        summary:
          'Este panel interno permite personalizar la web propia de la agencia. Los usuarios invitados, Freemium o clientes particulares nunca ven este recorrido ni este panel.',
        howTo:
          'Entra desde «Mi cuenta → Microsite y plantilla de agencia».',
        bullets: [
          'Admin puede gestionar y crear múltiples agencias; cada inmobiliaria personaliza su propia plantilla.',
        ],
      },
      {
        id: 'mp-2',
        badge: 'Paso 2 de 3 · Identidad, textos y cartera',
        title: 'Edita marca, colores, contacto e inmuebles',
        summary:
          'Actualiza logo, monograma, paleta, teléfono, WhatsApp, dirección, horario, inmuebles propios, artículos y servicios.',
        howTo:
          'Los cambios se guardan y se reflejan inmediatamente en el microsite público (por ejemplo `/inversimedia`).',
        bullets: [
          'Puedes previsualizar cualquier sección en 1 clic con el botón para abrir el microsite.',
        ],
      },
      {
        id: 'mp-3',
        badge: 'Paso 3 de 4 · CRM inmobiliario y cruces',
        title: 'Gestiona propietarios, compradores, expedientes y documentos',
        summary:
          'En la pestaña «CRM inmobiliario» guardas teléfonos y correos privados de propietarios y copropietarios, das de alta compradores e inquilinos, ves cruces bidireccionales con su motivo exacto, abres expedientes vinculados a cada inmueble y adjuntas documentación de la agencia.',
        howTo:
          'Las altas que llegan desde «Alta de inmueble (Propietarios)» entran en modo borrador privado hasta que pulsas «Publicar».',
        bullets: [
          'En cada cruce puedes ver el porcentaje de compatibilidad y crear un expediente en un solo clic.',
        ],
      },
      {
        id: 'mp-4',
        badge: 'Paso 4 de 4 · Plantilla reutilizable',
        title: 'Asigna o duplica la estructura para otras agencias',
        summary:
          'Toda la estructura de 18 secciones (incluyendo Alta de inmueble, Ayuda con recorridos, Opiniones, Canal de reclamaciones, hipoteca, herencias, reseñas y canal de denuncias) funciona como plantilla reutilizable.',
        howTo:
          'Configura el slug público de cada agencia y revisa que todos sus datos de contacto estén correctos.',
        bullets: [
          'El banner de agencia recomendada en Buscar enlaza al microsite configurado como destacado.',
        ],
      },
    ],
  },
];

export const AGENCY_MICROSITE_TOURS: readonly ExtendedTourDefinition[] = [
  {
    id: 'microsite-inicio',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Portada de la agencia',
    shortLabel: 'Inicio',
    description: 'Presentación principal, buscador rápido y navegación por la web de la agencia.',
    micrositePageSlug: 'inicio',
    steps: [
      {
        id: 'ms-inicio-1',
        badge: 'Paso 1 de 3 · Cabecera, contacto y traductor',
        title: 'Navega por la agencia y vuelve al portal cuando quieras',
        summary:
          'En la barra superior puedes volver a RastreaPisos en cualquier momento pulsando el logo, «Inicio» o «Buscar». Debajo tienes el menú propio de la agencia con su logo, secciones, WhatsApp, teléfono y traductor.',
        howTo:
          'Pulsa el selector de bandera para traducir toda la web o los iconos circulares para escribir por WhatsApp o llamar.',
        bullets: [
          'No hace falta ningún botón extra de «Volver»: el logo, Inicio y Buscar te devuelven al portal al instante.',
          'En la opción «Más» tienes Alta de inmueble (Propietarios), Calculadora hipoteca, Herencias, Reseñas, Opiniones, Canal de reclamaciones, Canal de denuncias y Ayuda (Ver Recorridos).',
        ],
      },
      {
        id: 'ms-inicio-2',
        badge: 'Paso 2 de 3 · Buscador de portada',
        title: 'Encuentra pisos de la agencia desde el inicio',
        summary:
          'Elige Todos, Venta o Alquiler, escribe zona/referencia, tipo de inmueble y precio máximo.',
        howTo:
          'Pulsa «Buscar» para abrir el catálogo filtrado de la agencia.',
        bullets: [
          'También puedes ver las estadísticas clave de cartera y clientes asesorados.',
        ],
      },
      {
        id: 'ms-inicio-3',
        badge: 'Paso 3 de 3 · Ayuda y recorridos guiados',
        title: 'Aprende a usar cada apartado en «Más → Ayuda (Ver Recorridos)»',
        summary:
          'Cada sección de la web de la agencia tiene su propio recorrido paso a paso accesible desde el botón «Recorrido» o desde la página «Ayuda (Ver Recorridos)».',
        howTo:
          'Abre «Más → Ayuda (Ver Recorridos)» para ver el índice completo de guías de la agencia.',
        bullets: [
          'Este recorrido público solo muestra la web de la agencia, nunca ajustes internos.',
        ],
      },
    ],
  },
  {
    id: 'microsite-inmuebles',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Inmuebles de la agencia',
    shortLabel: 'Inmuebles',
    description: 'Catálogo completo con filtros por operación, zona, precio, extras y mapa.',
    micrositePageSlug: 'inmuebles',
    steps: [
      {
        id: 'ms-inm-1',
        badge: 'Paso 1 de 2 · Filtros avanzados',
        title: 'Afina tu búsqueda con filtros de precisión',
        summary:
          'Filtra por Todos/Venta/Alquiler, texto, ciudad, barrio, tipo, precio, habitaciones, baños, superficie y extras.',
        howTo:
          'Pulsa «Filtros» para desplegar las opciones avanzadas y ordena por precio o más recientes.',
        bullets: [
          'Los mismos filtros potentes de RastreaPisos integrados dentro de la web de la agencia.',
        ],
      },
      {
        id: 'ms-inm-2',
        badge: 'Paso 2 de 2 · Ficha y mapa',
        title: 'Abre cada inmueble o localízalo en el mapa',
        summary:
          'Pulsa cualquier tarjeta para consultar fotos, características completas, contacto directo y consulta por WhatsApp.',
        howTo:
          'También puedes alternar al mapa interactivo para ubicar la cartera en su zona.',
        bullets: [
          'Cada ficha incluye referencia propia para agilizar la consulta con la oficina.',
        ],
      },
    ],
  },
  {
    id: 'microsite-compradores',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Compradores e inquilinos',
    shortLabel: 'Compradores',
    description: 'Demandas activas gestionadas por la agencia y formulario para registrar tu búsqueda.',
    micrositePageSlug: 'compradores',
    steps: [
      {
        id: 'ms-comp-1',
        badge: 'Paso 1 de 2 · Consultar demandas',
        title: 'Descubre qué están buscando los clientes',
        summary:
          'Consulta perfiles de compra o alquiler con zona preferente, tipo de vivienda y presupuesto.',
        howTo:
          'Usa el buscador y los filtros para ver demandas similares a tu vivienda.',
        bullets: [
          'Ayuda a propietarios a comprobar si ya hay compradores interesados antes de publicar.',
        ],
      },
      {
        id: 'ms-comp-2',
        badge: 'Paso 2 de 2 · Encargar tu búsqueda',
        title: 'Cuéntale a la agencia qué inmueble necesitas',
        summary:
          'Si eres comprador o inquilino, envía tus requisitos para que te avisen cuando entre una opción encajada.',
        howTo:
          'Completa zona, presupuesto y datos de contacto.',
        bullets: [
          'Las solicitudes llegan directamente al equipo comercial de la agencia.',
        ],
      },
    ],
  },
  {
    id: 'microsite-venta',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Venta',
    shortLabel: 'Venta',
    description: 'Cartera de viviendas en venta y servicios para propietarios vendedores.',
    micrositePageSlug: 'venta',
    steps: [
      {
        id: 'ms-venta-1',
        badge: 'Paso 1 de 2 · Cartera en venta',
        title: 'Explora los inmuebles en venta',
        summary:
          'Filtra directamente las propiedades disponibles para compra y abre cualquier ficha para ver detalles y precio.',
        howTo:
          'Pulsa en una propiedad para solicitar visita o más información.',
        bullets: ['Incluye pisos, áticos, chalets y otras tipologías en cartera.'],
      },
      {
        id: 'ms-venta-2',
        badge: 'Paso 2 de 2 · Vender con la agencia',
        title: 'Empieza con una valoración sin compromiso',
        summary:
          'Si quieres vender tu vivienda, accede a la valoración gratuita o contacta con el equipo para revisar estrategia y comercialización.',
        howTo:
          'Usa el botón «Valora tu vivienda · Gratis» o el formulario de contacto.',
        bullets: ['Acompañamiento desde el precio de salida hasta notaría.'],
      },
    ],
  },
  {
    id: 'microsite-alquiler',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Alquiler',
    shortLabel: 'Alquiler',
    description: 'Viviendas en alquiler disponibles y gestión para propietarios arrendadores.',
    micrositePageSlug: 'alquiler',
    steps: [
      {
        id: 'ms-alq-1',
        badge: 'Paso 1 de 2 · Cartera en alquiler',
        title: 'Revisa los inmuebles en alquiler',
        summary:
          'Consulta pisos y viviendas disponibles para entrar a vivir con sus condiciones, metros y zona.',
        howTo:
          'Abre la ficha para consultar extras y agendar una visita rápida.',
        bullets: ['Contacto inmediato por WhatsApp o teléfono con la oficina.'],
      },
      {
        id: 'ms-alq-2',
        badge: 'Paso 2 de 2 · Alquilar tu vivienda',
        title: 'Delega selección de inquilinos y contrato',
        summary:
          'Los propietarios pueden solicitar asesoramiento sobre precio mensual, solvencia y documentación del arrendamiento.',
        howTo:
          'Contacta con la agencia o utiliza la valoración gratuita para orientar la renta.',
        bullets: ['Gestión pensada para alquilar con tranquilidad y claridad.'],
      },
    ],
  },
  {
    id: 'microsite-servicios',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Servicios',
    shortLabel: 'Servicios',
    description: 'Listado de servicios de compraventa, alquiler, inversión, reformas y asesoramiento.',
    micrositePageSlug: 'servicios',
    steps: [
      {
        id: 'ms-serv-1',
        badge: 'Paso 1 de 1 · Qué ofrece la agencia',
        title: 'Elige el servicio que necesitas',
        summary:
          'Consulta los servicios detallados para propietarios, compradores, inquilinos e inversores.',
        howTo:
          'Pulsa en la acción de cada servicio para ir directamente al formulario de contacto con el asunto pre-rellenado.',
        bullets: [
          'Cubre valoración, comercialización, visitas, negociación, hipotecas y gestión integral.',
        ],
      },
    ],
  },
  {
    id: 'microsite-contacto',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Contacto y oficina',
    shortLabel: 'Contacto',
    description: 'Teléfono, WhatsApp, dirección, horario y formulario de contacto directo con la agencia.',
    micrositePageSlug: 'contacto',
    steps: [
      {
        id: 'ms-cont-1',
        badge: 'Paso 1 de 2 · Canales directos',
        title: 'Llama, escribe por WhatsApp o visita la oficina',
        summary:
          'Aquí tienes dirección exacta, horario de atención, teléfono y correo electrónico de la agencia.',
        howTo:
          'Pulsa los botones directos para iniciar llamada o conversación por WhatsApp.',
        bullets: ['Los datos siempre corresponden a la oficina configurada en el microsite.'],
      },
      {
        id: 'ms-cont-2',
        badge: 'Paso 2 de 2 · Formulario de consulta',
        title: 'Envía tu mensaje en menos de un minuto',
        summary:
          'Indica nombre, correo, teléfono, asunto y mensaje; recibirás confirmación de envío en pantalla.',
        howTo:
          'Si llegaste desde un piso, servicio o hipoteca, el asunto aparece pre-rellenado automáticamente.',
        bullets: ['También ofrece respaldo por correo si prefieres enviarlo desde tu gestor.'],
      },
    ],
  },
  {
    id: 'microsite-blog',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Blog de la agencia',
    shortLabel: 'Blog',
    description: 'Artículos, guías prácticas y actualidad inmobiliaria local.',
    micrositePageSlug: 'blog',
    steps: [
      {
        id: 'ms-blog-1',
        badge: 'Paso 1 de 1 · Buscar y leer guías',
        title: 'Explora consejos para comprar, vender o alquilar',
        summary:
          'Usa el buscador o las categorías para encontrar artículos útiles publicados por la agencia.',
        howTo:
          'Pulsa cualquier artículo para abrirlo en detalle y vuelve al listado cuando termines.',
        bullets: ['Contenido orientado a resolver dudas frecuentes antes de firmar.'],
      },
    ],
  },
  {
    id: 'microsite-nosotros',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Quiénes somos',
    shortLabel: 'Nosotros',
    description: 'Historia, valores, metodología y equipo profesional de la agencia.',
    micrositePageSlug: 'nosotros',
    steps: [
      {
        id: 'ms-nos-1',
        badge: 'Paso 1 de 1 · Conoce al equipo',
        title: 'Descubre cómo trabaja la agencia',
        summary:
          'Repasa su trayectoria, forma de trabajar, zona principal de actuación y equipo local.',
        howTo:
          'Desde aquí también puedes saltar a Contacto o Valoración si quieres hablar con un asesor.',
        bullets: ['Transparencia sobre quién gestiona tu vivienda o tu búsqueda.'],
      },
    ],
  },
  {
    id: 'microsite-valoracion',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Valoración gratuita',
    shortLabel: 'Valoración',
    description: 'Cálculo rápido paso a paso del valor de tu vivienda en venta o alquiler.',
    micrositePageSlug: 'valoracion',
    steps: [
      {
        id: 'ms-val-1',
        badge: 'Paso 1 de 2 · Completa los pasos',
        title: 'Rellena los datos mínimos del inmueble',
        summary:
          'Indica operación, zona, superficie y estado para obtener una estimación clara en pocos clics.',
        howTo:
          'Avanza con el botón «Siguiente» hasta ver la estimación orientativa.',
        bullets: ['Gratis y sin compromiso.'],
      },
      {
        id: 'ms-val-2',
        badge: 'Paso 2 de 2 · Solicitar estudio detallado',
        title: 'Pide revisión personalizada con el equipo',
        summary:
          'Si quieres afinar el precio según reformas, vistas o calle exacta, envía tus datos para un informe local.',
        howTo:
          'También puedes contactar directamente por WhatsApp.',
        bullets: ['Útil tanto para ventas como para herencias o cambios de vivienda.'],
      },
    ],
  },
  {
    id: 'microsite-hipoteca',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Calculadora de hipoteca',
    shortLabel: 'Hipoteca',
    description: 'Simulador interactivo de cuota mensual, entrada, gastos e intereses.',
    micrositePageSlug: 'hipoteca',
    steps: [
      {
        id: 'ms-hip-1',
        badge: 'Paso 1 de 2 · Ajustar parámetros',
        title: 'Introduce precio, ahorro aportado, plazo e interés',
        summary:
          'La cuota mensual estimada y el desglose de financiación se recalculan en tiempo real.',
        howTo:
          'Prueba distintos plazos o tipos de interés para ver cómo varía tu pago mensual.',
        bullets: ['Te ayuda a saber qué viviendas encajan cómodamente en tu presupuesto.'],
      },
      {
        id: 'ms-hip-2',
        badge: 'Paso 2 de 2 · Resolver dudas',
        title: 'Solicita orientación financiera con la agencia',
        summary:
          'Cuando tengas tu simulación, puedes enviarla al formulario de contacto para que revisen tu caso.',
        howTo:
          'Usa el botón de contacto o WhatsApp si prefieres comentar el resultado.',
        bullets: ['Incluye estimación orientativa de gastos asociados a la compra.'],
      },
    ],
  },
  {
    id: 'microsite-resenas',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Reseñas de clientes',
    shortLabel: 'Reseñas',
    description: 'Valora tu experiencia con estrellas y accede directamente a escribir reseña pública.',
    micrositePageSlug: 'resenas',
    steps: [
      {
        id: 'ms-res-1',
        badge: 'Paso 1 de 1 · Deja tu puntuación',
        title: 'Toca las estrellas para valorar a la agencia',
        summary:
          'El sistema guía al usuario según su puntuación: para valoraciones altas facilita publicar en Google, y para incidencias ofrece un canal directo de mejora.',
        howTo:
          'Pulsa sobre el número de estrellas o el enlace directo para escribir tu opinión.',
        bullets: ['Pensado para recoger feedback rápido en menos de un minuto.'],
      },
    ],
  },
  {
    id: 'microsite-herencias',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Gestión de herencias',
    shortLabel: 'Herencias',
    description: 'Asesoramiento para valorar, vender o alquilar una vivienda heredada sin complicaciones.',
    micrositePageSlug: 'herencias',
    steps: [
      {
        id: 'ms-her-1',
        badge: 'Paso 1 de 2 · Entender el proceso',
        title: 'Apoyo claro paso a paso en viviendas heredadas',
        summary:
          'Explica cómo valorar el inmueble para todos los herederos, tramitar pasos habituales y gestionar visitas incluso si vives fuera.',
        howTo:
          'Pulsa el botón de WhatsApp para resolver dudas iniciales sin compromiso.',
        bullets: ['Ideal cuando varios herederos necesitan un precio objetivo y transparente.'],
      },
      {
        id: 'ms-her-2',
        badge: 'Paso 2 de 2 · Valorar en 1 minuto',
        title: 'Calcula el valor orientativo desde la misma página',
        summary:
          'El formulario inferior permite indicar si deseas vender o alquilar, el barrio y la calle opcional.',
        howTo:
          'Completa los pasos pulsando «Siguiente» para recibir tu orientación.',
        bullets: ['Gratuito y enfocado a datos reales de la zona.'],
      },
    ],
  },
  {
    id: 'microsite-canal-de-denuncias',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Canal de denuncias confidencial',
    shortLabel: 'Canal denuncias',
    description: 'Comunicación confidencial y opcionalmente anónima con código de seguimiento.',
    micrositePageSlug: 'canal-de-denuncias',
    steps: [
      {
        id: 'ms-cd-1',
        badge: 'Paso 1 de 2 · Hacer una comunicación',
        title: 'Envía un aviso confidencial o anónimo',
        summary:
          'Selecciona tipo de hecho, relación, describe lo ocurrido y decide si prefieres mantener el anonimato.',
        howTo:
          'Acepta la información sobre el tratamiento de datos y pulsa «Enviar comunicación».',
        bullets: [
          'El sistema genera un código único de seguimiento para consultar el estado sin revelar tu identidad.',
        ],
      },
      {
        id: 'ms-cd-2',
        badge: 'Paso 2 de 2 · Consultar con tu código',
        title: 'Revisa el estado en cualquier momento',
        summary:
          'Cambia a la pestaña «Consultar con mi código» e introduce el identificador guardado al enviar la comunicación.',
        howTo:
          'Guarda tu código en un lugar seguro si enviaste el aviso de forma anónima.',
        bullets: [
          'Incluye resumen legal sobre confidencialidad, ausencia de represalias y plazos.',
        ],
      },
    ],
  },
  {
    id: 'microsite-opiniones',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Opiniones y sugerencias',
    shortLabel: 'Opiniones',
    description: 'Espacio abierto para compartir tu experiencia, sugerencias de mejora y leer opiniones por categoría.',
    micrositePageSlug: 'opiniones',
    steps: [
      {
        id: 'ms-op-1',
        badge: 'Paso 1 de 2 · Publicar tu opinión',
        title: 'Comparte cómo ha sido tu experiencia o qué mejorarías',
        summary:
          'Elige un tema (Atención recibida, Proceso de visita, Web y herramientas, Sugerencia…), puntúa con estrellas y escribe tu comentario.',
        howTo:
          'Pulsa «Publicar opinión» para que aparezca al instante en el tablón de opiniones.',
        bullets: ['El nombre es opcional y puedes publicar en pocos segundos.'],
      },
      {
        id: 'ms-op-2',
        badge: 'Paso 2 de 2 · Filtrar por tema',
        title: 'Consulta lo que opinan otros clientes',
        summary:
          'Usa las pestañas superiores («Todas», «Atención recibida», «Web y herramientas», «Sugerencia»...) para filtrar las aportaciones.',
        howTo:
          'Las opiniones quedan guardadas en este navegador para que puedas revisarlas cuando vuelvas.',
        bullets: ['Complementa las reseñas con puntuación en estrellas y enlace directo a Google.'],
      },
    ],
  },
  {
    id: 'microsite-canal-de-reclamaciones',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Canal de reclamaciones',
    shortLabel: 'Reclamaciones',
    description: 'Registra una reclamación comercial o de servicio con código de seguimiento y consulta su estado.',
    micrositePageSlug: 'canal-de-reclamaciones',
    steps: [
      {
        id: 'ms-rec-1',
        badge: 'Paso 1 de 2 · Presentar reclamación',
        title: 'Describe tu incidencia y recibe un código único',
        summary:
          'Selecciona el motivo, añade opcionalmente la referencia del inmueble, tus datos de contacto y explica qué ha ocurrido.',
        howTo:
          'Al pulsar «Registrar reclamación» se genera automáticamente un código con formato REC-XXXX-XXXX.',
        bullets: ['También puedes indicar qué solución o respuesta esperas recibir.'],
      },
      {
        id: 'ms-rec-2',
        badge: 'Paso 2 de 2 · Consultar mi código',
        title: 'Revisa el estado de tu reclamación en cualquier momento',
        summary:
          'Cambia a la pestaña «Consultar mi código» e introduce el identificador REC guardado.',
        howTo:
          'Verás la categoría, el resumen registrado y el estado actual de tramitación.',
        bullets: ['Para denuncias confidenciales o anónimas de cumplimiento normativo usa el «Canal de denuncias».'],
      },
    ],
  },
  {
    id: 'microsite-ayuda',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Ayuda (Ver Recorridos)',
    shortLabel: 'Ayuda',
    description: 'Índice completo con los recorridos paso a paso de cada sección de la web de la agencia.',
    micrositePageSlug: 'ayuda',
    steps: [
      {
        id: 'ms-ayuda-1',
        badge: 'Paso 1 de 2 · Buscar cualquier guía',
        title: 'Encuentra al instante la sección que necesites',
        summary:
          'Usa el buscador superior para filtrar entre todos los recorridos disponibles: inmuebles, valoración, hipoteca, reseñas, opiniones o reclamaciones.',
        howTo:
          'Cada tarjeta indica el número de pasos y un resumen de lo que aprenderás.',
        bullets: ['Puedes buscar sin preocuparte por tildes ni mayúsculas.'],
      },
      {
        id: 'ms-ayuda-2',
        badge: 'Paso 2 de 2 · Iniciar o ir directo',
        title: 'Pulsa «Ver recorrido» o salta a la sección con «Ir»',
        summary:
          'El botón dorado abre la guía interactiva paso a paso; el botón «Ir» te lleva directamente a esa página dentro de la web de la agencia.',
        howTo:
          'Desde la propia ventana del recorrido también puedes cambiar de sección con el selector superior.',
        bullets: ['Accesible siempre desde «Más → Ayuda (Ver Recorridos)».'],
      },
    ],
  },
  {
    id: 'microsite-alta-inmueble',
    category: 'agency_microsite',
    visibility: 'public',
    label: 'Alta de inmueble (Propietarios)',
    shortLabel: 'Alta inmueble',
    description: 'Formulario privado para que propietarios y copropietarios envíen su vivienda a la agencia.',
    micrositePageSlug: 'alta-inmueble',
    steps: [
      {
        id: 'ms-alta-1',
        badge: 'Paso 1 de 3 · Datos de la vivienda',
        title: 'Completa la ficha básica de tu inmueble',
        summary:
          'Indica si deseas vender o alquilar, tipo de vivienda, precio orientativo, barrio, superficie, habitaciones, baños, estado y extras.',
        howTo:
          'Cuantos más datos indiques, antes podrá la agencia preparar una valoración y cruzar tu vivienda con compradores reales.',
        bullets: ['Puedes añadir también la referencia catastral de forma opcional.'],
      },
      {
        id: 'ms-alta-2',
        badge: 'Paso 2 de 3 · Propietario y copropietario privados',
        title: 'Tus datos de contacto nunca se publican en la web',
        summary:
          'El teléfono, el correo electrónico y el DNI/NIE del propietario y, si existe, del copropietario (con su porcentaje de propiedad) quedan guardados únicamente en el CRM privado de la agencia.',
        howTo:
          'Despliega el bloque «Añadir copropietario» solo si la propiedad tiene más de un titular.',
        bullets: [
          'La ficha entra como borrador privado y la agencia la revisará contigo antes de publicarla.',
        ],
      },
      {
        id: 'ms-alta-3',
        badge: 'Paso 3 de 3 · Confirmación y referencia',
        title: 'Recibe al instante tu referencia interna',
        summary:
          'Al enviar el formulario verás en pantalla el código de seguimiento asignado y el resumen de privacidad.',
        howTo:
          'La agencia podrá abrir tu expediente vinculado y adjuntar la nota simple o el certificado energético desde su panel.',
        bullets: ['Transparencia total en cada paso del proceso.'],
      },
    ],
  },
];

export function isTourVisibleToContext(
  tour: ExtendedTourDefinition,
  ctx: TourVisibilityContext
): boolean {
  if (tour.visibility === 'public') return true;
  if (tour.visibility === 'admin_only') return Boolean(ctx.isAdmin);
  if (tour.visibility === 'agency_or_admin') {
    return Boolean(ctx.isAdmin || ctx.isAgency);
  }
  return false;
}

/**
 * Returns only the platform extended tours allowed for the user's current role/plan.
 * Guest / Freemium / non-agency clients NEVER receive internal panel or admin tours.
 */
export function getVisiblePlatformExtendedTours(
  ctx: TourVisibilityContext
): ExtendedTourDefinition[] {
  return PLATFORM_EXTENDED_TOURS.filter((tour) => isTourVisibleToContext(tour, ctx));
}

/**
 * Public tours for the agency microsite (INVERSIMEDIA and any agency using the template).
 * Always visible to visitors of the agency microsite, with ZERO internal/admin tours included.
 */
export function getVisibleAgencyMicrositeTours(): ExtendedTourDefinition[] {
  return AGENCY_MICROSITE_TOURS.filter((tour) => tour.visibility === 'public');
}

export function findAgencyMicrositeTourByPage(
  pageSlug?: string | null
): ExtendedTourDefinition {
  const normalized = (pageSlug || 'inicio').toLowerCase().trim();
  return (
    AGENCY_MICROSITE_TOURS.find((t) => t.micrositePageSlug === normalized) ??
    AGENCY_MICROSITE_TOURS[0]
  );
}

export function findExtendedTourById(
  id?: string | null
): ExtendedTourDefinition | null {
  if (!id) return null;
  return (
    PLATFORM_EXTENDED_TOURS.find((t) => t.id === id) ??
    AGENCY_MICROSITE_TOURS.find((t) => t.id === id) ??
    null
  );
}
