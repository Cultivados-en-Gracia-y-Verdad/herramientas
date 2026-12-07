import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parsePlan } from '../public/plan-data.js';
import { makeServer } from './dev.mjs';

test('an original hosted export preserves sources, drafts, and schedule settings', () => {
  const plan = {
    sources: [{ name: 'Example', url: 'https://example.com/feed', type: 'RSS feed', topic: 'Research' }],
    checks: [0, 2],
    fields: { subject: 'This week', body: 'Opening\n\nA story.', whatsapp: 'A short digest.', cadence: 'Weekly', zone: 'America/Toronto', groupSize: '12', messengerCropPositions: '{"https://example.com/profile":"35% 20%"}', messengerCropZooms: '{"https://example.com/profile":1.25}' }
  };
  assert.deepEqual(parsePlan(JSON.stringify({ title: 'Hosted export', ...plan })), plan);
  assert.deepEqual(parsePlan(JSON.stringify({ schemaVersion: 1, ...plan })), plan);
  const calendarPlan = { sources: [{ name: 'Events', url: 'webcal://example.com/public.ics', type: 'Calendar feed', topic: 'Events' }], checks: [], fields: {} };
  assert.deepEqual(parsePlan(JSON.stringify(calendarPlan)), calendarPlan);
});

test('invalid or unsafe imports are rejected before replacing a plan', () => {
  const empty = { sources: [], checks: [], fields: {} };
  assert.throws(() => parsePlan('{'), /valid/);
  assert.throws(() => parsePlan('{}'), /not a Newsletter/);
  assert.throws(() => parsePlan(JSON.stringify({ ...empty, schemaVersion: 2 })), /newer format/);
  assert.throws(() => parsePlan(JSON.stringify({ ...empty, sources: [{ name: 'Unsafe', url: 'javascript:alert(1)' }] })), /http/);
  assert.throws(() => parsePlan(JSON.stringify({ ...empty, fields: { body: 42 } })), /text/);
  assert.throws(() => parsePlan(JSON.stringify({ ...empty, checks: [8] })), /checklist/);
});

test('local server serves app assets and does not expose project files', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'newsletter-desk-server-'));
  let renderedPdfPage = '';
  let publishedEdition = null;
  let translatedItems = null;
  const server = makeServer({
    dataFile: join(directory, 'collection.json'),
    sourceConfigFile: join(directory, 'source-config.json'),
    fetchImpl: async () => new Response('<rss><channel><item><title>Collected story</title><link>https://example.com/story</link><guid>one</guid></item></channel></rss>', { status: 200 }),
    pdfExporter: async ({ renderUrl }) => {
      const response = await fetch(renderUrl);
      renderedPdfPage = await response.text();
      return Buffer.from('%PDF-1.4 test');
    },
    sitePublisher: async value => {
      publishedEdition = value;
      return { url: 'https://discipuladocgv.org/boletin/2026-12/', changed: true };
    },
    translationApiKey: 'test-key',
    translationModel: 'test-model',
    translator: async items => {
      translatedItems = items;
      return { model: 'test-model', translations: Object.fromEntries(items.map(item => [item.key, `English: ${item.text}`])) };
    }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    const origin = `http://127.0.0.1:${server.address().port}`;
    for (const route of ['/', '/styles.css', '/app.js', '/newsletter-draft.js', '/newsletter-layout.js', '/plan-data.js', '/assets/newsletter-youth-banner.png', '/assets/newsletter-youth-banner-v2.png', '/assets/newsletter-whatsapp-preview.jpg', '/assets/newsletter-whatsapp-preview-compact.jpg', '/assets/radio-cgv-logo.png']) {
      const response = await fetch(origin + route);
      assert.equal(response.status, 200, route);
      assert.ok((await response.arrayBuffer()).byteLength > 100, route);
    }
    assert.equal((await fetch(origin + '/package.json')).status, 404);
    assert.equal((await fetch(origin + '/.env')).status, 404);
    assert.equal((await fetch(origin, { method: 'POST' })).status, 405);
    const collection = await fetch(origin + '/api/collection');
    assert.equal(collection.status, 200);
    assert.deepEqual(await collection.json(), { schemaVersion: 1, articles: [], collectionRuns: [] });
    const sourceConfig = await fetch(origin + '/api/source-config');
    assert.equal(sourceConfig.status, 200);
    assert.deepEqual(await sourceConfig.json(), { sources: [], openItems: [] });
    const translationStatus = await fetch(origin + '/api/translation-status');
    assert.equal(translationStatus.status, 200);
    assert.deepEqual(await translationStatus.json(), { configured: true, model: 'test-model' });
    const translated = await fetch(origin + '/api/translate-edition', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [{ key: 'subject', text: 'Diciembre' }] })
    });
    assert.equal(translated.status, 200);
    assert.deepEqual(await translated.json(), { model: 'test-model', translations: { subject: 'English: Diciembre' } });
    assert.deepEqual(translatedItems, [{ key: 'subject', text: 'Diciembre' }]);
    const collected = await fetch(origin + '/api/collect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sources: [{ name: 'Example', url: 'https://example.com/feed', type: 'RSS feed' }] })
    });
    assert.equal(collected.status, 200);
    const result = await collected.json();
    assert.equal(result.run.added, 1);
    assert.equal(result.articles[0].title, 'Collected story');
    assert.equal(result.articles[0].sourceName, 'Example');
    const pdf = await fetch(origin + '/api/export-pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename: 'boletin-CGV-test.pdf', html: '<div id="pdfDocument" class="newsletter-pdf"><h1>Edición</h1></div>' })
    });
    assert.equal(pdf.status, 200);
    assert.equal(pdf.headers.get('content-type'), 'application/pdf');
    assert.match(pdf.headers.get('content-disposition'), /boletin-CGV-test\.pdf/);
    assert.equal(await pdf.text(), '%PDF-1.4 test');
    assert.match(renderedPdfPage, /@page|styles\.css/);
    assert.match(renderedPdfPage, /Edición/);
    const badPdf = await fetch(origin + '/api/export-pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ html: '<p>Not a newsletter</p>' })
    });
    assert.equal(badPdf.status, 400);
    const published = await fetch(origin + '/api/publish-edition', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ edition: '2026-12', title: 'Diciembre', html: '<div id="pdfDocument">Móvil</div>' })
    });
    assert.equal(published.status, 200);
    assert.deepEqual(await published.json(), { url: 'https://discipuladocgv.org/boletin/2026-12/', changed: true });
    assert.equal(publishedEdition.edition, '2026-12');
    assert.equal(publishedEdition.pdf.toString(), '%PDF-1.4 test');
    const head = await fetch(origin, { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.equal(await head.text(), '');
  } finally {
    await new Promise(resolve => { server.close(resolve); server.closeAllConnections(); });
  }
});
