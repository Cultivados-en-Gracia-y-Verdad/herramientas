function newest(items) {
  return [...items].sort((a, b) => (b.collectedAt || b.publishedAt || '').localeCompare(a.collectedAt || a.publishedAt || ''))[0];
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
    } else if (definition.type === 'latest' && definition.sourceUrl) {
      const item = newest(articles.filter(article => article.sourceUrl === definition.sourceUrl)
        .filter(article => !definition.linkEquals || article.link === definition.linkEquals)
        .filter(article => !definition.linkPrefix || article.link?.startsWith(definition.linkPrefix)));
      if (item) entries = [item];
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
