import test from 'node:test';
import assert from 'node:assert/strict';
import { buildNewsletterSections } from '../public/newsletter-layout.js';

test('newsletter sections map sources, exclude past events, and keep the newest snapshot', () => {
  const definitions = [
    { id: 'cover', title: 'Cover', type: 'latest', sourceUrl: '' },
    { id: 'events', title: 'Events', type: 'events', sourceUrls: ['calendar'] },
    { id: 'news', title: 'News', type: 'latest', sourceUrl: 'page' },
    { id: 'radio', title: 'Radio', type: 'latest', sourceUrl: 'root-feed', linkEquals: 'https://example.com/radio/' },
    { id: 'links', title: 'Links', type: 'links', links: [{ label: 'Contact', url: 'https://example.com/contact' }] }
  ];
  const articles = [
    { id: 'past', itemType: 'event', sourceUrl: 'calendar', publishedAt: '2026-11-01T12:00:00Z' },
    { id: 'future', itemType: 'event', sourceUrl: 'calendar', publishedAt: '2027-01-01T12:00:00Z' },
    { id: 'old', itemType: 'webpage', sourceUrl: 'page', collectedAt: '2026-11-01T12:00:00Z' },
    { id: 'new', itemType: 'webpage', sourceUrl: 'page', collectedAt: '2026-12-01T12:00:00Z' },
    { id: 'other', itemType: 'article', sourceUrl: 'root-feed', link: 'https://example.com/contact/', publishedAt: '2026-12-02T12:00:00Z' },
    { id: 'radio', itemType: 'article', sourceUrl: 'root-feed', link: 'https://example.com/radio/', publishedAt: '2026-11-30T12:00:00Z' }
  ];
  const sections = buildNewsletterSections(articles, definitions, new Date('2026-12-03T12:00:00Z'));
  assert.deepEqual(sections[0].entries, []);
  assert.deepEqual(sections[1].entries.map(item => item.id), ['future']);
  assert.deepEqual(sections[2].entries.map(item => item.id), ['new']);
  assert.deepEqual(sections[3].entries.map(item => item.id), ['radio']);
  assert.equal(sections[4].entries[0].link, 'https://example.com/contact');
});

test('monthly profile section lists each person once and features one deterministically', () => {
  const definitions = [{
    id: 'messengers',
    title: 'Mensajeros',
    type: 'monthly-feature-list',
    sourceUrl: 'profiles',
    imageOverrides: { 'https://example.com/ana': 'https://example.com/ana-feature.jpg' },
    imagePositions: { 'https://example.com/ana': '80% 30%' },
    imageZooms: { 'https://example.com/ana': 1.25 }
  }];
  const articles = [
    { id: 'ana-old', sourceUrl: 'profiles', title: 'Ana', link: 'https://example.com/ana', collectedAt: '2026-10-01T00:00:00Z' },
    { id: 'ana-new', sourceUrl: 'profiles', title: 'Ana', link: 'https://example.com/ana', collectedAt: '2026-12-01T00:00:00Z', imageUrl: 'https://example.com/ana.jpg' },
    { id: 'beto', sourceUrl: 'profiles', title: 'Beto', link: 'https://example.com/beto', collectedAt: '2026-11-01T00:00:00Z' }
  ];
  const [section] = buildNewsletterSections(articles, definitions, new Date('2026-12-04T12:00:00Z'));
  assert.equal(section.entries.length, 2);
  assert.equal(section.entries.filter(item => item.featured).length, 1);
  assert.equal(section.entries[0].featured, true);
  const ana = section.entries.find(item => item.title === 'Ana');
  assert.equal(ana.id, 'ana-new');
  assert.equal(ana.imageUrl, 'https://example.com/ana-feature.jpg');
  assert.equal(ana.imagePosition, '80% 30%');
  assert.equal(ana.imageZoom, 1.25);
});

test('latest feed section selects newest publication rather than last-collected older article', () => {
  const definitions = [{ id: 'article', title: 'Artículo del mes', type: 'latest', sourceUrl: 'articles' }];
  const articles = [
    { id: 'new', sourceUrl: 'articles', title: 'December', publishedAt: '2026-12-01T12:00:00Z', collectedAt: '2026-12-05T12:00:00Z' },
    { id: 'old', sourceUrl: 'articles', title: 'November', publishedAt: '2026-11-01T12:00:00Z', collectedAt: '2026-12-05T12:00:01Z' }
  ];
  const [section] = buildNewsletterSections(articles, definitions, new Date('2026-12-05T12:00:00Z'));
  assert.equal(section.entries[0].id, 'new');
});

test('course catalog selects six representative entries across the full list', () => {
  const definitions = [{ id: 'courses', type: 'catalog-sample', sourceUrl: 'courses', limit: 6 }];
  const articles = Array.from({ length: 20 }, (_, index) => ({
    id: `course-${index + 1}`,
    sourceUrl: 'courses',
    title: `Course ${String(index + 1).padStart(2, '0')}`,
    link: `https://example.com/course-${index + 1}`
  }));
  const [section] = buildNewsletterSections(articles, definitions, new Date('2026-12-05T12:00:00Z'));
  assert.equal(section.entries.length, 6);
  assert.deepEqual(section.entries.map(item => item.title), ['Course 01', 'Course 05', 'Course 09', 'Course 12', 'Course 16', 'Course 20']);
});
