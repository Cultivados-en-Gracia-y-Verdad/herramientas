import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { access, mkdtemp, readFile, rm } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { collectFeeds, createStore } from './collection.mjs';
import { publishEdition } from './publishing.mjs';
import { translateNewsletter, translationItems } from './translation.mjs';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/newsletter-draft.js', ['newsletter-draft.js', 'text/javascript; charset=utf-8']],
  ['/newsletter-layout.js', ['newsletter-layout.js', 'text/javascript; charset=utf-8']],
  ['/plan-data.js', ['plan-data.js', 'text/javascript; charset=utf-8']],
  ['/assets/newsletter-youth-banner.png', ['assets/newsletter-youth-banner.png', 'image/png']],
  ['/assets/newsletter-youth-banner-v2.png', ['assets/newsletter-youth-banner-v2.png', 'image/png']],
  ['/assets/newsletter-whatsapp-preview.jpg', ['assets/newsletter-whatsapp-preview.jpg', 'image/jpeg']],
  ['/assets/newsletter-whatsapp-preview-compact.jpg', ['assets/newsletter-whatsapp-preview-compact.jpg', 'image/jpeg']],
  ['/assets/radio-cgv-logo.png', ['assets/radio-cgv-logo.png', 'image/png']]
]);

const defaultDataFile = fileURLToPath(new URL('../data/newsletter-desk.json', import.meta.url));
const defaultSourceConfigFile = fileURLToPath(new URL('../data/source-config.json', import.meta.url));
const defaultSiteRepo = fileURLToPath(new URL('../../../cgv-web/', import.meta.url));

function sendJson(res, status, value) {
  const body = Buffer.from(JSON.stringify(value));
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': body.byteLength });
  res.end(body);
}

async function readJson(req) {
  const chunks = [];
  let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    if (length > 1024 * 1024) throw new Error('Request is larger than 1 MB.');
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new Error('Request body must be valid JSON.'); }
}

function pdfRenderPage(content, origin) {
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <base href="${origin}/">
  <link rel="stylesheet" href="/styles.css">
  <style>
    html,body{margin:0;background:#fff}
    body{width:186mm}
    body.printing-pdf #pdfDocument{position:relative;left:auto;top:auto;width:100%;min-height:0;margin:0;padding:8mm 10mm;box-shadow:none}
  </style>
</head>
<body class="printing-pdf">
${content}
<script>
  function cropCoordinates(position='50% 50%') {
    const keywords={left:0,top:0,center:50,right:100,bottom:100};
    const parts=String(position).trim().split(/\\s+/);
    if(parts.length!==2)return[50,50];
    const values=parts.map(part=>part.endsWith('%')?Number(part.slice(0,-1)):keywords[part]);
    return values.every(Number.isFinite)?values.map(value=>Math.max(0,Math.min(100,value))):[50,50];
  }
  function layoutCrop(image) {
    const frame=image.parentElement;
    if(!frame||!image.naturalWidth||!image.naturalHeight)return;
    const frameWidth=frame.clientWidth,frameHeight=frame.clientHeight;
    if(!frameWidth||!frameHeight)return;
    const zoom=Math.max(1,Math.min(4,Number(image.dataset.cropZoom)||1));
    const scaleX=frameWidth/image.naturalWidth,scaleY=frameHeight/image.naturalHeight;
    const baseScale=image.dataset.cropFit==='contain'?Math.min(scaleX,scaleY):Math.max(scaleX,scaleY);
    const width=image.naturalWidth*baseScale*zoom,height=image.naturalHeight*baseScale*zoom;
    const [x,y]=cropCoordinates(image.dataset.cropPosition);
    image.style.setProperty('width',width+'px','important');
    image.style.setProperty('height',height+'px','important');
    image.style.left=(-(width-frameWidth)*x/100)+'px';
    image.style.top=(-(height-frameHeight)*y/100)+'px';
  }
  (async()=>{
    const images=[...document.images];
    images.forEach(image=>image.loading='eager');
    await Promise.all(images.map(image=>image.complete?Promise.resolve():new Promise(resolve=>{image.addEventListener('load',resolve,{once:true});image.addEventListener('error',resolve,{once:true})})));
    if(document.fonts)await document.fonts.ready;
    document.querySelectorAll('[data-crop-position]').forEach(layoutCrop);
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    document.documentElement.dataset.pdfReady='true';
  })();
</script>
</body>
</html>`;
}

async function chromeExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
  ].filter(Boolean);
  for (const candidate of candidates) {
    try { await access(candidate); return candidate; }
    catch {}
  }
  throw new Error('No compatible Chrome or Brave browser was found for PDF export.');
}

async function exportNewsletterPdf({ renderUrl }) {
  const directory = await mkdtemp(join(tmpdir(), 'newsletter-desk-pdf-'));
  const output = join(directory, 'newsletter.pdf');
  try {
    const browser = await chromeExecutable();
    const args = [
      '--headless=new',
      '--disable-gpu',
      `--user-data-dir=${join(directory, 'profile')}`,
      `--print-to-pdf=${output}`,
      '--print-to-pdf-no-header',
      '--no-pdf-header-footer',
      '--run-all-compositor-stages-before-draw',
      '--virtual-time-budget=10000',
      renderUrl
    ];
    await new Promise((resolvePromise, rejectPromise) => {
      const child = spawn(browser, args, { stdio: ['ignore', 'ignore', 'pipe'] });
      let errorOutput = '';
      let finished = false;
      const finish = (callback, value) => {
        if (finished) return;
        finished = true;
        clearTimeout(timeout);
        clearInterval(checkOutput);
        child.kill('SIGKILL');
        callback(value);
      };
      const timeout = setTimeout(() => finish(rejectPromise, new Error('PDF export timed out.')), 45000);
      const checkOutput = setInterval(async () => {
        try {
          const value = await readFile(output);
          if (value.byteLength > 100 && value.subarray(-2048).includes(Buffer.from('%%EOF'))) finish(resolvePromise);
        } catch {}
      }, 250);
      child.stderr.on('data', chunk => { errorOutput += chunk.toString(); });
      child.on('error', error => finish(rejectPromise, error));
      child.on('close', code => {
        if (finished) return;
        if (code === 0) finish(resolvePromise);
        else finish(rejectPromise, new Error(errorOutput.trim() || `PDF browser exited with code ${code}.`));
      });
    });
    return await readFile(output);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

function collectionSources(value) {
  if (!value || !Array.isArray(value.sources) || !value.sources.length || value.sources.length > 100) {
    throw new Error('Choose between 1 and 100 RSS or Atom feeds.');
  }
  return value.sources.map(source => {
    if (!source || typeof source.name !== 'string' || !source.name.trim() || typeof source.url !== 'string') {
      throw new Error('Every feed needs a name and URL.');
    }
    const type = ['RSS feed', 'Calendar feed', 'Website'].includes(source.type) ? source.type : null;
    if (!type) throw new Error('Sources must be RSS feeds, calendar feeds, or websites.');
    const url = new URL(source.url);
    const protocols = type === 'Calendar feed' ? ['http:', 'https:', 'webcal:'] : ['http:', 'https:'];
    if (!protocols.includes(url.protocol)) throw new Error(type === 'Calendar feed' ? 'Calendar URLs must use webcal, http, or https.' : 'Feed URLs must use http or https.');
    return { name: source.name.trim().slice(0, 150), url: url.href, type, followItemImages: source.followItemImages === true };
  });
}

async function readSourceConfig(file) {
  try {
    const value = JSON.parse(await readFile(file, 'utf8'));
    if (!value || !Array.isArray(value.sources) || !Array.isArray(value.openItems)) throw new Error('Invalid source configuration.');
    return value;
  } catch (error) {
    if (error.code === 'ENOENT') return { sources: [], openItems: [] };
    throw error;
  }
}

export function makeServer({ dataFile = defaultDataFile, sourceConfigFile = defaultSourceConfigFile, fetchImpl = fetch, pdfExporter = exportNewsletterPdf, siteRepoPath = defaultSiteRepo, sitePublisher = publishEdition, translator = translateNewsletter, translationApiKey = process.env.OPENAI_API_KEY, translationModel = process.env.OPENAI_TRANSLATION_MODEL || 'gpt-6.2-astra' } = {}) {
  const store = createStore(dataFile);
  const renderPages = new Map();
  const server = createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    let pathname;
    try { pathname = new URL(req.url, 'http://localhost').pathname; }
    catch { res.writeHead(400); res.end('Bad request'); return; }
    if (pathname === '/api/collection' && req.method === 'GET') {
      try { sendJson(res, 200, await store.read()); }
      catch (error) { sendJson(res, 500, { error: error.message }); }
      return;
    }
    if (pathname === '/api/source-config' && req.method === 'GET') {
      try { sendJson(res, 200, await readSourceConfig(sourceConfigFile)); }
      catch (error) { sendJson(res, 500, { error: error.message }); }
      return;
    }
    if (pathname === '/api/translation-status' && req.method === 'GET') {
      sendJson(res, 200, { configured: Boolean(translationApiKey), model: translationModel });
      return;
    }
    if (pathname === '/api/translate-edition' && req.method === 'POST') {
      let items;
      try { items = translationItems(await readJson(req)); }
      catch (error) { sendJson(res, 400, { error: error.message }); return; }
      if (!translationApiKey) {
        sendJson(res, 503, { error: 'OpenAI translation is not configured. Set OPENAI_API_KEY and restart Newsletter Desk.' });
        return;
      }
      try {
        sendJson(res, 200, await translator(items, { apiKey: translationApiKey, model: translationModel, fetchImpl }));
      } catch (error) {
        sendJson(res, 502, { error: error.message });
      }
      return;
    }
    if (pathname === '/api/collect' && req.method === 'POST') {
      let sources;
      try {
        sources = collectionSources(await readJson(req));
      } catch (error) {
        sendJson(res, 400, { error: error.message });
        return;
      }
      try {
        sendJson(res, 200, await collectFeeds(sources, { store, fetchImpl }));
      } catch (error) {
        sendJson(res, 500, { error: error.message });
      }
      return;
    }
    if (pathname === '/api/export-pdf' && req.method === 'POST') {
      let value;
      try {
        value = await readJson(req);
        if (!value || typeof value.html !== 'string' || !value.html.includes('id="pdfDocument"')) throw new Error('A rendered newsletter is required.');
      } catch (error) {
        sendJson(res, 400, { error: error.message });
        return;
      }
      const token = randomUUID();
      const address = server.address();
      const origin = `http://127.0.0.1:${address.port}`;
      renderPages.set(token, pdfRenderPage(value.html, origin));
      try {
        const body = await pdfExporter({ renderUrl: `${origin}/api/pdf-render/${token}` });
        const filename = typeof value.filename === 'string' && /^[a-zA-Z0-9._-]+\.pdf$/.test(value.filename) ? value.filename : 'boletin-CGV.pdf';
        res.writeHead(200, {
          'Content-Type': 'application/pdf',
          'Content-Length': body.byteLength,
          'Content-Disposition': `attachment; filename="${filename}"`
        });
        res.end(body);
      } catch (error) {
        sendJson(res, 500, { error: error.message });
      } finally {
        renderPages.delete(token);
      }
      return;
    }
    if (pathname === '/api/publish-edition' && req.method === 'POST') {
      let value;
      try {
        value = await readJson(req);
        if (!value || typeof value.html !== 'string' || !value.html.includes('id="pdfDocument"')) throw new Error('A rendered newsletter is required.');
        if (typeof value.edition !== 'string' || !/^\d{4}-\d{2}$/.test(value.edition)) throw new Error('The edition must use YYYY-MM format.');
      } catch (error) {
        sendJson(res, 400, { error: error.message });
        return;
      }
      const token = randomUUID();
      const address = server.address();
      const origin = `http://127.0.0.1:${address.port}`;
      renderPages.set(token, pdfRenderPage(value.html, origin));
      try {
        const pdf = await pdfExporter({ renderUrl: `${origin}/api/pdf-render/${token}` });
        const result = await sitePublisher({
          repoPath: siteRepoPath,
          edition: value.edition,
          title: typeof value.title === 'string' ? value.title.slice(0, 200) : '',
          newsletterHtml: value.html,
          pdf,
          appStylesPath: join(root, 'styles.css'),
          bannerPath: join(root, 'assets', 'newsletter-youth-banner-v2.png'),
          socialPreviewPath: join(root, 'assets', 'newsletter-whatsapp-preview-compact.jpg'),
          radioLogoPath: join(root, 'assets', 'radio-cgv-logo.png')
        });
        sendJson(res, 200, result);
      } catch (error) {
        sendJson(res, 500, { error: error.message });
      } finally {
        renderPages.delete(token);
      }
      return;
    }
    const renderMatch = pathname.match(/^\/api\/pdf-render\/([0-9a-f-]+)$/);
    if (renderMatch && req.method === 'GET') {
      const body = renderPages.get(renderMatch[1]);
      if (!body) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': Buffer.byteLength(body) });
      res.end(body);
      return;
    }
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(405, { Allow: 'GET, HEAD' });
      res.end('Method not allowed');
      return;
    }
    const asset = assets.get(pathname);
    if (!asset) { res.writeHead(404); res.end('Not found'); return; }
    try {
      const body = await readFile(resolve(root, asset[0]));
      res.writeHead(200, { 'Content-Type': asset[1], 'Content-Length': body.byteLength });
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch (error) {
      console.error('Unable to read app asset:', error.message);
      res.writeHead(500);
      res.end('Unable to load app asset');
    }
  });
  return server;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 4173);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    console.error('PORT must be an integer between 0 and 65535.');
    process.exit(1);
  }
  const server = makeServer();
  server.on('error', error => {
    console.error(error.code === 'EADDRINUSE'
      ? `Port ${port} is already in use. Stop the other process or set PORT to another number.`
      : error.message);
    process.exitCode = 1;
  });
  server.listen(port, '127.0.0.1', () => {
    console.log(`Newsletter Desk: http://127.0.0.1:${server.address().port}`);
    console.log('Local only. Press Ctrl+C to stop. Refresh the browser after editing files.');
  });
}
