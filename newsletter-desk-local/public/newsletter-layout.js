function newest(items) {
  return [...items].sort((a, b) => (b.publishedAt || b.collectedAt || '').localeCompare(a.publishedAt || a.collectedAt || ''))[0];
}

function newestProfiles(items) {
  const profiles = new Map();
  for (const item of items) {
    const key = item.link || item.title;
    const current = profiles.get(key);
    if (!current || (item.publishedAt || item.collectedAt || '') > (current.publishedAt || current.collectedAt || '')) profiles.set(key, item);
  }
  return [...profiles.values()].sort((a, b) => String(a.title).localeCompare(String(b.title), 'es'));
}

export function buildNewsletterSections(articles, definitions, now = new Date()) {
  const startToday = new Date(now);
  startToday.setHours(0, 0, 0, 0);

  return definitions.map(definition => {
    let entries = [];
    if (definition.type === 'events') {
      const urls = new Set(definition.sourceUrls || []);
      entries = articles
        .filter(item => item.itemType === 'event' && urls.has(item.sourceUrl))
        .filter(item => !item.publishedAt || new Date(item.publishedAt) >= startToday)
        .sort((a, b) => (a.publishedAt || '').localeCompare(b.publishedAt || ''))
        .slice(0, 8);
    } else if (definition.type === 'monthly-feature-list' && definition.sourceUrl) {
      const profiles = newestProfiles(articles.filter(article => article.sourceUrl === definition.sourceUrl));
      if (profiles.length) {
        const featureIndex = (now.getFullYear() * 12 + now.getMonth()) % profiles.length;
        entries = profiles.map((profile, index) => ({
          ...profile,
          imageUrl: definition.imageOverrides?.[profile.link] || profile.imageUrl,
          imagePosition: definition.imagePositions?.[profile.link] || 'center center',
          imageZoom: definition.imageZooms?.[profile.link] || 1,
          featured: index === featureIndex,
          compact: index !== featureIndex
        }))
          .sort((a, b) => Number(b.featured) - Number(a.featured) || String(a.title).localeCompare(String(b.title), 'es'));
      }
    } else if (definition.type === 'latest' && definition.sourceUrl) {
      const item = newest(articles.filter(article => article.sourceUrl === definition.sourceUrl)
        .filter(article => !definition.linkEquals || article.link === definition.linkEquals)
        .filter(article => !definition.linkPrefix || article.link?.startsWith(definition.linkPrefix)));
      if (item) entries = [item];
    } else if (definition.type === 'catalog-sample' && definition.sourceUrl) {
      const catalog = newestProfiles(articles.filter(article => article.sourceUrl === definition.sourceUrl));
      const limit = Math.max(1, Math.min(Number(definition.limit) || 5, catalog.length));
      if (limit === 1) entries = catalog.slice(0, 1);
      else if (limit) entries = Array.from({ length: limit }, (_, index) => catalog[Math.round(index * (catalog.length - 1) / (limit - 1))]);
    } else if (definition.type === 'links') {
      entries = (definition.links || []).map((link, index) => ({
        id: `${definition.id}-link-${index}`,
        itemType: 'link',
        title: link.label,
        link: link.url,
        summary: ''
      }));
    }
    return { ...definition, entries };
  });
}
