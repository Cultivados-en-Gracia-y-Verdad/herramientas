import test from 'node:test';
import assert from 'node:assert/strict';
import { getEditionMetadata, isLegacyGeneratedDraft } from '../public/newsletter-draft.js';

test('legacy generated email copy is recognized without matching a genuine editor note', () => {
  const legacy = [
    'Opening note',
    '[Add a short introduction for this edition.]',
    '',
    'Latest updates',
    'Radio CGV',
    'Source: https://example.com/radio/',
    '',
    'Closing thought',
    '[Add one useful idea or question for readers.]'
  ].join('\n');
  assert.equal(isLegacyGeneratedDraft(legacy), true);
  assert.equal(isLegacyGeneratedDraft('Una nota escrita por el editor para este mes.'), false);
});

test('edition metadata counts only entries already selected by mapped sections', () => {
  const metadata = getEditionMetadata([
    { type: 'latest', entries: [{ id: 'radio' }] },
    { type: 'latest', entries: [] },
    { type: 'links', entries: [{ id: 'contact' }, { id: 'telegram' }] }
  ], new Date('2026-12-03T12:00:00Z'));
  assert.equal(metadata.itemCount, 3);
  assert.equal(metadata.filledSections, 1);
  assert.equal(metadata.contentSectionCount, 2);
  assert.match(metadata.subject, /diciembre de 2026/);
});
