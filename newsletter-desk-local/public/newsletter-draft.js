const legacyHeadings = [
  'Opening note',
  'Latest updates',
  'Closing thought'
];

export function isLegacyGeneratedDraft(value) {
  const text = String(value || '');
  return legacyHeadings.every(heading => text.includes(heading))
    && (text.includes('Source:') || text.includes('Upcoming events'));
}

export function getEditionMetadata(sections, now = new Date()) {
  const itemCount = sections.reduce((count, section) => count + section.entries.length, 0);
  const contentSections = sections.filter(section => section.type !== 'links');
  const filledSections = contentSections.filter(section => section.entries.length).length;
  const month = new Intl.DateTimeFormat('es', { month: 'long', year: 'numeric' }).format(now);
  return {
    subject: `Boletín CGV — ${month}`,
    itemCount,
    filledSections,
    contentSectionCount: contentSections.length
  };
}
