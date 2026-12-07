import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mobileEditionHtml, publishEdition } from './publishing.mjs';

test('mobile edition includes a phone-friendly PDF download and newsletter content', () => {
  const html = mobileEditionHtml({
    newsletterHtml: '<div id="pdfDocument">Contenido mensual</div>',
    edition: '2026-12',
    title: 'Edición de diciembre',
    pdfFilename: 'boletin-CGV-2026-12.pdf'
  });
  assert.match(html, /viewport/);
  assert.match(html, /Descargar PDF/);
  assert.match(html, /boletin-CGV-2026-12\.pdf/);
  assert.match(html, /Contenido mensual/);
  assert.match(html, /property="og:image" content="https:\/\/www\.discipuladocgv\.org\/boletin\/2026-12\/newsletter-whatsapp-preview-compact\.jpg"/);
  assert.match(html, /property="og:title" content="Edición de diciembre"/);
  assert.match(html, /twitter:card" content="summary"/);
});

test('publisher prepares the mobile edition and PDF, builds, commits, and pushes', async () => {
  const root = await mkdtemp(join(tmpdir(), 'newsletter-publisher-'));
  const repo = join(root, 'cgv-web');
  const app = join(root, 'app');
  await mkdir(repo, { recursive: true });
  await mkdir(app, { recursive: true });
  await writeFile(join(repo, 'hugo.toml'), "baseURL='https://discipuladocgv.org/'\n");
  await writeFile(join(app, 'styles.css'), '.newsletter-pdf{color:#123}');
  await writeFile(join(app, 'banner.png'), 'banner');
  await writeFile(join(app, 'social.jpg'), 'social');
  await writeFile(join(app, 'radio.png'), 'radio');
  const commands = [];
  const commandRunner = async (command, args, cwd) => {
    commands.push({ command, args, cwd });
    if (command === 'git' && args[0] === 'status') return { stdout: '', stderr: '' };
    if (command === 'git' && args[0] === 'diff') return { stdout: 'static/boletin/2026-12/index.html\n', stderr: '' };
    return { stdout: '', stderr: '' };
  };
  const result = await publishEdition({
    repoPath: repo,
    edition: '2026-12',
    title: 'Diciembre 2026',
    newsletterHtml: '<div id="pdfDocument"><img src="/assets/newsletter-youth-banner-v2.png"><a href="https://example.com">Abrir</a></div>',
    pdf: Buffer.from('%PDF-1.4\n%%EOF'),
    appStylesPath: join(app, 'styles.css'),
    bannerPath: join(app, 'banner.png'),
    socialPreviewPath: join(app, 'social.jpg'),
    radioLogoPath: join(app, 'radio.png'),
    commandRunner
  });
  const editionRoot = join(repo, 'static', 'boletin', '2026-12');
  const page = await readFile(join(editionRoot, 'index.html'), 'utf8');
  assert.match(page, /\.\/newsletter-youth-banner-v2\.png/);
  assert.match(page, /Descargar PDF/);
  assert.equal((await readFile(join(editionRoot, 'boletin-CGV-2026-12.pdf'))).subarray(0, 5).toString(), '%PDF-');
  assert.equal(await readFile(join(editionRoot, 'newsletter-whatsapp-preview-compact.jpg'), 'utf8'), 'social');
  assert.match(await readFile(join(editionRoot, 'newsletter.css'), 'utf8'), /Mobile web edition/);
  assert.match(await readFile(join(repo, 'static', 'boletin', 'index.html'), 'utf8'), /2026-12/);
  assert.ok(commands.some(value => value.command === 'hugo'));
  assert.ok(commands.some(value => value.command === 'git' && value.args[0] === 'commit'));
  assert.ok(commands.some(value => value.command === 'git' && value.args[0] === 'push'));
  assert.equal(result.url, 'https://www.discipuladocgv.org/boletin/2026-12/');
  assert.equal(result.changed, true);
});

test('publisher refuses to mix an edition with unrelated website changes', async () => {
  const root = await mkdtemp(join(tmpdir(), 'newsletter-publisher-dirty-'));
  await writeFile(join(root, 'hugo.toml'), "baseURL='https://discipuladocgv.org/'\n");
  await assert.rejects(() => publishEdition({
    repoPath: root,
    edition: '2026-12',
    title: 'Diciembre',
    newsletterHtml: '<div id="pdfDocument"></div>',
    pdf: Buffer.from('%PDF-1.4\n%%EOF'),
    appStylesPath: join(root, 'missing.css'),
    bannerPath: join(root, 'missing.png'),
    socialPreviewPath: join(root, 'missing-social.jpg'),
    radioLogoPath: join(root, 'missing-radio.png'),
    commandRunner: async () => ({ stdout: ' M content/contacto.md\n', stderr: '' })
  }), /uncommitted changes/);
});
