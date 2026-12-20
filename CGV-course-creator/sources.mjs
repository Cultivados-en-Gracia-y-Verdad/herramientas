import {eligible,observe,exclusionMap} from './grammar.mjs';
import {publishedVerification} from './verification.mjs';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';

const here = fileURLToPath(new URL('.', import.meta.url));
const root = resolve(here, '../..');
const reader = resolve(process.env.CGV_READER_PATH || resolve(root, 'cgv-reader'));
export const standard = resolve(process.env.CGV_METHOD_PATH || resolve(here, '../CGV-curriculo'), 'COURSE_CREATOR_STANDARD.md');
const hash = text => createHash('sha256').update(text).digest('hex');
const read = file => readFileSync(file, 'utf8');
const git = (dir,...args) => execFileSync('git',['--no-optional-locks','-C',dir,...args], {encoding:'utf8'}).trim();

export function assertRevision(expected, actual, dirty) {
  if (!/^[a-f0-9]{40}$/.test(expected) || actual !== expected || dirty)
    throw new Error('La revisión de cgv-data no coincide o tiene cambios locales. Revisa el catálogo y la versión seleccionada.');
}

export async function openSources() {
  const {resolveCgvDataPath} = await import(pathToFileURL(resolve(reader,'scripts/cgv-data-path.mjs')));
  const data = resolveCgvDataPath(reader);
  const pinPath = resolve(reader,'config/cgv-data-version.json');
  const pin = JSON.parse(read(pinPath));
  const method = read(standard);
  const version = method.match(/Version ([\d.]+) · Adopted/)?.[1];
  if (!version) throw new Error('No se encontró una norma de producción adoptada.');
  function check() {
    assertRevision(pin.commit,git(data,'rev-parse','HEAD'),git(data,'status','--porcelain','--untracked-files=all'));
    assertRevision(pin.commit,JSON.parse(read(pinPath)).commit,read(standard)!==method);
  }
  check();
  const require = createRequire(resolve(reader,'package.json'));
  const {createServer} = await import(pathToFileURL(require.resolve('vite')));
  const vite = await createServer({root:resolve(reader,'apps/reader'), configFile:resolve(reader,'apps/reader/vite.config.ts'),
    appType:'custom', cacheDir:resolve(tmpdir(),'cgv-course-creator-'+process.pid), logLevel:'error',
    server:{middlewareMode:true,watch:null,hmr:false,ws:false},optimizeDeps:{noDiscovery:true,include:[]}});
  try {
    const core = await vite.ssrLoadModule(resolve(reader,'packages/core/src/index.ts'));
    assertRevision(pin.commit, core.CGV_DATASET_PROVENANCE.gitCommit,false);
    const assets = await vite.ssrLoadModule('/src/observer/book-assets.ts');
    const text = await vite.ssrLoadModule('/src/reader/reader-data.ts');
    const course = await vite.ssrLoadModule('/src/compiler/course-sources.ts');
    const books = core.READER_BOOKS.map(({id,displayName:name,testament}) =>
      ({id,name,testament,...assets.publishedCourseAssets(id)})).filter(b=>b.lpf);
    const catalog = {books,revision:pin.commit,repository:pin.repository,standardVersion:version,standardSha256:hash(method)};
    const cache = new Map();
    async function inspect(book) {
      const {id}=book;
      const lpf = await text.loadReaderBook(id,'LBF');
      if (lpf.version !== 'LBF' || !lpf.verses.length) throw new Error('No hay texto LPF para este libro.');
      const r = await course.loadCourseReadiness(id);
      // Intake compares the published canonical IDs, never Reader bridge IDs.
      function handoff(){
        check();
        const raw=assets.loadLbfRaw(id);
        const alignment=JSON.parse(assets.loadLbfAlignmentRaw(id));
        const projection=alignment.links.flatMap(l=>l.units.map(u=>[l.reference,u.unitId,u.charStart,u.charEnd,u.surface,u.canonicalSourceTokenIds??u.sourceTokenIds]));
        const verses=lpf.verses.map(v=>[v.chapter,v.verse,v.text]);
        return {sourceCommit:raw.match(/sourceCommit: ([a-f0-9]{40})/)?.[1],alignmentCommit:alignment.sourceCommit,
          producer:alignment.sourceBookId??id,alignmentSource:alignment.sourceSha256,
          unitDigest:hash(JSON.stringify(projection)),verseDigest:hash(JSON.stringify(verses)),
          paths:[resolve(data,'bibles/LBF',id+'.lbf.md'),resolve(data,'bibles/LBF/alignments',id+'.alignment.json')]};
      }
      const hashes = {LPF:hash(assets.loadLbfRaw(id))};
      if (book.alignment) hashes['Alineación']=hash(assets.loadLbfAlignmentRaw(id));
      let morphology = new Map(), morphologyError;
      try {
        morphology=await text.loadReaderMorphologyIndex(id);
        const raw = await assets.loadTokensRaw(id);
        hashes['Morfología']=hash(raw);
        if (!morphology.size || morphology.size !== raw.trim().split(/\r?\n/).length) morphologyError='Inventario morfológico incompleto.';
      } catch { morphologyError='No se pudo leer la morfología publicada.'; }
      let native,pub;
      if (book.alignment && book.macula && !r.status.startsWith('invalid') && !r.status.startsWith('unsupported')) {
        pub=await assets.loadMaculaPublication(id);
        if (pub?.kind==='native-sblgnt') {
          hashes.MACULA=pub.manifest.sha256;
          native={verses:pub.references.length,groups:pub.groups.length, upstream:pub.publication.version, dataset:pub.publication.dataset,
            attribution:pub.publication.upstream.attribution, license:pub.publication.upstream.license};
        }
      }
      const verification=publishedVerification(data,pin.commit,book,pub);
      const withheld=exclusionMap(verification.exclusions);
      const chapters = [...new Set(lpf.verses.map(v=>v.chapter))];
      const {lexicalReview,...diagnostic}=r;
      const report={book,revision:pin.commit,standardVersion:version,standardSha256:catalog.standardSha256,
        release:'NOT_RELEASED',inspectionOnly:true,chapters,verses:lpf.verses.length,morphology:morphology.size,
        morphologyError,hashes,native,diagnostic,verification,
        lexical:lexicalReview && {...lexicalReview,gaps:lexicalReview.gaps.map(({unitId,reference,coverage,kind})=>({unitId,reference,coverage,kind}))}};
      report.grammarPilot=eligible(report);
      let observations;
      return {report,handoff,async grammar(){
        if (!report.grammarPilot) return null;
        if (!observations) observations=observe(report,pub,await course.loadCourseInputs(id));
        return observations;
      },gaps:lexicalReview?.gaps??[],chapter(n) {
        const verses=lpf.verses.filter(v=>v.chapter===n).map(({verse,text})=>({verse,text,words:[]}));
        const byVerse = new Map(verses.map(v=>[v.verse,v]));
        for(const w of morphology.values()) if(w.chapter===n) {
          const excluded=withheld.get(w.chapter+':'+w.verse+'!'+w.token);
          byVerse.get(w.verse)?.words.push(excluded ? [w.surface,w.lemma,null,null,excluded] : [w.surface,w.lemma,w.morph,w.description]);
        }
        return verses;
      }};
    }
    return {catalog,method,check,close:()=>vite.close(), async get(id) {
      const book=books.find(b=>b.id===id);
      if (!book) return null;
      if (!cache.has(id)) cache.set(id,inspect(book).catch(e=>{cache.delete(id);throw e;}));
      return cache.get(id);
    }};
  } catch (e) {await vite.close(); throw e;}
}
