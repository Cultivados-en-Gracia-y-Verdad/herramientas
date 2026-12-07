const MAX_ITEMS = 160;
const MAX_TEXT_LENGTH = 6000;
const MAX_TOTAL_LENGTH = 60000;

export function translationItems(value) {
  if (!value || !Array.isArray(value.items) || !value.items.length || value.items.length > MAX_ITEMS) {
    throw new Error(`Choose between 1 and ${MAX_ITEMS} newsletter passages to translate.`);
  }
  const seen = new Set();
  let totalLength = 0;
  const items = value.items.map(item => {
    if (!item || typeof item.key !== 'string' || !/^[a-zA-Z0-9._-]{1,160}$/.test(item.key)) {
      throw new Error('Every translation passage needs a valid key.');
    }
    if (seen.has(item.key)) throw new Error('Translation passage keys must be unique.');
    seen.add(item.key);
    if (typeof item.text !== 'string' || !item.text.trim() || item.text.length > MAX_TEXT_LENGTH) {
      throw new Error(`Every translation passage must contain between 1 and ${MAX_TEXT_LENGTH} characters.`);
    }
    totalLength += item.text.length;
    return { key: item.key, text: item.text.trim() };
  });
  if (totalLength > MAX_TOTAL_LENGTH) throw new Error('The newsletter text is too long to translate in one request.');
  return items;
}

function outputText(response) {
  if (typeof response?.output_text === 'string') return response.output_text;
  for (const output of response?.output || []) {
    for (const content of output?.content || []) {
      if (content?.type === 'output_text' && typeof content.text === 'string') return content.text;
    }
  }
  return '';
}

export async function translateNewsletter(items, {
  apiKey = process.env.OPENAI_API_KEY,
  model = process.env.OPENAI_TRANSLATION_MODEL || 'gpt-6.2-astra',
  fetchImpl = fetch
} = {}) {
  if (!apiKey) throw new Error('OpenAI translation is not configured. Set OPENAI_API_KEY and restart Newsletter Desk.');
  const schema = {
    type: 'object',
    properties: {
      translations: {
        type: 'array',
        items: {
          type: 'object',
          properties: { key: { type: 'string' }, text: { type: 'string' } },
          required: ['key', 'text'],
          additionalProperties: false
        }
      }
    },
    required: ['translations'],
    additionalProperties: false
  };
  const response = await fetchImpl('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      store: false,
      input: [
        {
          role: 'system',
          content: 'Translate Spanish newsletter copy into natural, polished English for a Christian church and ministry audience. Keep every key exactly unchanged and return every item exactly once. Preserve proper names, URLs, Scripture references, numbers, and dates. Do not add facts, commentary, or formatting. Keep titles concise and preserve the meaning and warmth of the original.'
        },
        { role: 'user', content: JSON.stringify({ items }) }
      ],
      text: { format: { type: 'json_schema', name: 'newsletter_translation', strict: true, schema } }
    })
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result?.error?.message || `OpenAI translation failed with status ${response.status}.`);
  const text = outputText(result);
  if (!text) throw new Error('OpenAI returned no translation text.');
  let parsed;
  try { parsed = JSON.parse(text); }
  catch { throw new Error('OpenAI returned an unreadable translation response.'); }
  if (!Array.isArray(parsed.translations)) throw new Error('OpenAI returned an incomplete translation response.');
  const expected = new Set(items.map(item => item.key));
  const translations = {};
  for (const item of parsed.translations) {
    if (!item || !expected.has(item.key) || typeof item.text !== 'string' || !item.text.trim()) continue;
    translations[item.key] = item.text.trim();
  }
  const missing = [...expected].filter(key => !translations[key]);
  if (missing.length) throw new Error(`OpenAI omitted ${missing.length} newsletter passage${missing.length === 1 ? '' : 's'}.`);
  return { model, translations };
}
