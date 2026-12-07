import test from 'node:test';
import assert from 'node:assert/strict';
import { translateNewsletter, translationItems } from './translation.mjs';

test('translation input is bounded and uses unique safe keys', () => {
  assert.deepEqual(translationItems({ items: [{ key: 'subject', text: ' Diciembre ' }] }), [{ key: 'subject', text: 'Diciembre' }]);
  assert.throws(() => translationItems({ items: [] }), /between 1/);
  assert.throws(() => translationItems({ items: [{ key: 'bad key', text: 'Hola' }] }), /valid key/);
  assert.throws(() => translationItems({ items: [{ key: 'same', text: 'Uno' }, { key: 'same', text: 'Dos' }] }), /unique/);
});

test('translation calls Responses API with structured output and maps all keys', async () => {
  let request;
  const result = await translateNewsletter([{ key: 'subject', text: 'Diciembre' }], {
    apiKey: 'test-key',
    model: 'test-model',
    fetchImpl: async (url, options) => {
      request = { url, options, body: JSON.parse(options.body) };
      return new Response(JSON.stringify({ output: [{ content: [{ type: 'output_text', text: JSON.stringify({ translations: [{ key: 'subject', text: 'December' }] }) }] }] }), { status: 200 });
    }
  });
  assert.equal(request.url, 'https://api.openai.com/v1/responses');
  assert.equal(request.options.headers.Authorization, 'Bearer test-key');
  assert.equal(request.body.store, false);
  assert.equal(request.body.text.format.type, 'json_schema');
  assert.deepEqual(result, { model: 'test-model', translations: { subject: 'December' } });
});

test('translation rejects missing configuration and incomplete model output', async () => {
  await assert.rejects(() => translateNewsletter([{ key: 'subject', text: 'Diciembre' }], { apiKey: '' }), /OPENAI_API_KEY/);
  await assert.rejects(() => translateNewsletter([{ key: 'subject', text: 'Diciembre' }], {
    apiKey: 'test-key',
    fetchImpl: async () => new Response(JSON.stringify({ output_text: JSON.stringify({ translations: [] }) }), { status: 200 })
  }), /omitted 1/);
});
