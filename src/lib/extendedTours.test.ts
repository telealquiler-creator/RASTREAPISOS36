import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AGENCY_MICROSITE_TOURS,
  MAP_DRAW_TOUR_ID,
  findAgencyMicrositeTourByPage,
  findExtendedTourById,
  getVisibleAgencyMicrositeTours,
  getVisiblePlatformExtendedTours,
} from './extendedTours';

test('map draw zone tour covers full drawing workflow', () => {
  const drawTour = findExtendedTourById(MAP_DRAW_TOUR_ID);
  assert.ok(drawTour);
  assert.equal(drawTour.visibility, 'public');
  assert.ok(drawTour.steps.length >= 4);
  const fullText = drawTour.steps
    .map((s) => `${s.title} ${s.summary} ${s.howTo} ${s.bullets.join(' ')}`)
    .join(' ');
  assert.match(fullText, /Dibujar zona/i);
  assert.match(fullText, /Deshacer punto/i);
  assert.match(fullText, /Cerrar zona y filtrar/i);
  assert.match(fullText, /Quitar zona/i);
  assert.match(fullText, /Filtrar por mapa/i);
});

test('non-premium, guest, and freemium users NEVER see internal microsite-panel tour', () => {
  for (const ctx of [
    { isAuthenticated: false, isFreemium: true, isAdmin: false, isAgency: false },
    { isAuthenticated: true, isFreemium: true, isAdmin: false, isAgency: false },
    { isAuthenticated: true, isFreemium: false, isAdmin: false, isAgency: false },
  ]) {
    const visible = getVisiblePlatformExtendedTours(ctx);
    assert.ok(visible.some((t) => t.id === MAP_DRAW_TOUR_ID));
    assert.ok(visible.some((t) => t.id === 'inicio'));
    assert.equal(
      visible.some((t) => t.id === 'microsite-panel'),
      false,
      'internal microsite-panel tour must be hidden from non-agency/non-admin users'
    );
  }
});

test('agency and admin users DO see internal microsite-panel tour', () => {
  assert.ok(
    getVisiblePlatformExtendedTours({
      isAuthenticated: true,
      isAgency: true,
      isAdmin: false,
    }).some((t) => t.id === 'microsite-panel')
  );
  assert.ok(
    getVisiblePlatformExtendedTours({
      isAuthenticated: true,
      isAgency: false,
      isAdmin: true,
    }).some((t) => t.id === 'microsite-panel')
  );
});

test('all 14 public agency microsite sections have dedicated public tours and no internal leaks', () => {
  const expectedSlugs = [
    'inicio',
    'inmuebles',
    'compradores',
    'venta',
    'alquiler',
    'servicios',
    'contacto',
    'blog',
    'nosotros',
    'valoracion',
    'hipoteca',
    'resenas',
    'herencias',
    'canal-de-denuncias',
  ];
  const publicMicrositeTours = getVisibleAgencyMicrositeTours();
  assert.equal(publicMicrositeTours.length, AGENCY_MICROSITE_TOURS.length);
  for (const slug of expectedSlugs) {
    const match = findAgencyMicrositeTourByPage(slug);
    assert.equal(match.micrositePageSlug, slug);
    assert.equal(match.visibility, 'public');
    assert.ok(match.steps.length >= 1);
  }
  assert.equal(
    publicMicrositeTours.some((t) => t.id === 'microsite-panel'),
    false
  );
});

test('findAgencyMicrositeTourByPage falls back cleanly to inicio for unknown slugs', () => {
  assert.equal(findAgencyMicrositeTourByPage('desconocida').micrositePageSlug, 'inicio');
  assert.equal(findAgencyMicrositeTourByPage(null).micrositePageSlug, 'inicio');
});
