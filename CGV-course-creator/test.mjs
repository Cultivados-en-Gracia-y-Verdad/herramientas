import assert from 'node:assert/strict';
import test from 'node:test';
import {assertRevision,openSources} from './sources.mjs';

test('rejects dirty, malformed and mismatched revisions',()=>{
  const id='a'.repeat(40);
  assert.throws(()=>assertRevision(id,id,'M'));
  assert.throws(()=>assertRevision('latest','latest',''));
  assert.throws(()=>assertRevision(id,'b'.repeat(40),''));
});

test('published sources only, diagnostic reports exclude Scripture and lexical excerpts',async t=>{
  const sources=await openSources();
  t.after(()=>sources.close());
  sources.check();
  assert.equal(await sources.get('../invalid'),null);
  const books=sources.catalog.books;
  assert.ok(books.length && books.every(b=>b.lpf));
  for(const b of books) {
    const item=await sources.get(b.id);
    const {report:r,gaps}=item;
    const reading=literary(item);
    assert.equal(reading.rows.length,r.verses);
    assert.equal(controls(reading).writing,false);
    assert.equal(controls(reading).eligible.length,0);
    assert.ok(reading.trace.input);
    assert.ok(safeguardsView(controls(reading),String).includes('Redacción automática bloqueada'));
    assert.equal(reading.release,'NOT_RELEASED');
    assert.ok(literaryView(reading,String).includes('LPF'));
    if(reading.status==='provisional'&&b.id==='filemon'){
      assert.ok(reading.reading.tensions.every(t=>['open','paired'].includes(t.status)));
      assert.ok(reading.reading.purposes.some(p=>p.kind==='request'));
      assert.ok(!reading.reading.purposes.some(p=>p.kind==='explicit'));
    }
    const pass=await readDiscourse(item);
    assert.equal(pass.rows.length,r.verses);
    assert.equal(!!pass.witness,!!r.grammarPilot);
    assert.equal(pass.lpf,r.hashes.LPF);
    assert.equal(pass.telos,null);
    for(const row of pass.rows){
      for(const c of row.cues)assert.equal(row.text.slice(c.start,c.end),c.text);
      for(const g of row.native)if(g.limited)assert.equal(g.lemma,undefined);
    }
    if(b.id==='filemon'){
      assert.ok(!pass.aims.includes('1:19'));
      assert.ok(pass.moves.some(m=>m.note.includes('«como a mí»')));
      assert.deepEqual(pass.returns,['1:8','1:17']);
      assert.ok(pass.rows[14].cues.some(c=>c.kind==='uncertainty'));
      assert.ok(pass.moves.some(m=>m.kind==='return'&&m.left.ref==='1:12'&&m.right.ref==='1:17'));
      assert.ok(pass.moves.some(m=>m.kind==='concession'&&m.left.ref==='1:8'&&m.right.ref==='1:9'));
      assert.ok(pass.moves.some(m=>m.kind==='condition'&&m.left.ref==='1:18'));
      assert.ok(pass.rows[6].later.some(e=>e.ref==='1:20'&&e.now.word==='descanso'));
    }
    assert.equal(r.release,'NOT_RELEASED');
    assert.equal(r.diagnostic.datasetVersion,sources.catalog.revision);
    assert.ok(r.verses>0 && r.hashes.LPF.length===64);
    if(!b.macula||!b.alignment)assert.equal(r.diagnostic.canDraftBook,false);
    if(r.native)assert.equal(r.diagnostic.status,'ready-for-review');
    if(r.lexical)assert.equal(gaps.length,r.lexical.partial+r.lexical.absent);
    assert.ok(!/"(text|surface|reason|candidate|words)":/.test(JSON.stringify(r)));
    if(r.verification.status==='verified-with-limits'){
      const hidden=r.chapters.flatMap(ch=>item.chapter(ch)).flatMap(v=>v.words).filter(w=>w[4]);
      assert.equal(hidden.flatMap(w=>w[4]).length,r.verification.exclusions.length);
      assert.ok(hidden.every(w=>w[2]===null&&w[3]===null));
    }
    if(r.revision==='63f56eb7914486efbf7c9c4e7e41b43d7682c216'&&['filemon','3juan'].includes(b.id)){
      assert.equal(r.verification.status,'verified-with-limits');
      assert.equal(r.verification.exclusions.length,b.id==='filemon'?4:2);
    }
    if(b.id==='3juan'&&r.lexical){
      assert.equal(r.verses,14);
      assert.equal(r.native.verses,15);
      assert.equal(r.diagnostic.coveredVerses,14);
    }
    if(b.id==='filemon'&&r.lexical){
      assert.equal(item.chapter(1).length,25);
      assert.equal(r.morphology,334);
      assert.equal(gaps.length,19);
      assert.equal(r.lexical.candidates,10);
    }
  }
});

import {validateVerification,publishedVerification} from './verification.mjs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtempSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const digest=s=>createHash('sha256').update(s).digest('hex');
const record={schema:'macula-verification-manifest',schemaVersion:1,version:'1.0.0',book:'fixture',
  checkedRevision:'e'.repeat(40),advisorySha256:digest('fixture'),manifestSha256:digest('metadata'),
  scope:'LPF lexical advisory',binding:digest('binding'),evidenceSha256:digest('review'),
  finished:true,approval:null,grammarTransfer:false,blockingCases:0,cases:1,lexicalCases:1,status:'verified',exclusions:[]};
const ctx={book:'fixture',advisorySha:record.advisorySha256,manifestSha:record.manifestSha256,
  lexical:{units:[{supplement:{correspondence:null}}],sourceWordAttributes:{'2:4!8':{morph:'code',gender:'sample'}}},
  terminals:new Map([['2:4!8','other']])};
const limit={terminal:'2:4!8',unavailable:'gender',sourceCode:'code',publishedCode:'other',structuredValue:'sample'};
test('result covers lexical decisions only and cannot silently grant grammar or approval',()=>{
  const check=(patch)=>validateVerification({...record,...patch},ctx).status;
  assert.equal(check({}),'verified');
  assert.equal(check({status:'open',finished:false}),'pending');
  assert.equal(check({status:'verified-with-limits',cases:2,exclusions:[limit]}),'verified-with-limits');
  for(const patch of [{book:'wrong'},{approval:true},{finished:false},{blockingCases:1},{grammarTransfer:true},
    {schemaVersion:2},{scope:'grammar'},{lexicalCases:0},{status:'verified-with-limits'},{exclusions:[limit]},
    {status:'verified-with-limits',exclusions:[{...limit,terminal:'9:1!1'}]}])
    assert.equal(check(patch),'invalid');
  for(const key of ['manifestSha256','advisorySha256'])assert.equal(check({[key]:digest('different')}),'stale');
});
test('metadata comes only from the selected Git revision, never local project files',t=>{
  const dir=mkdtempSync(join(tmpdir(),'cgv-verification-test-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const git=(...args)=>execFileSync('git',['-C',dir,...args],{encoding:'utf8'}).trim();
  const stem=join(dir,'advisories/macula/fixture.macula-');
  const commit=()=>{git('add','.');git('-c','user.name=Test','-c','user.email=test@example.invalid','commit','-qm','fixture');return git('rev-parse','HEAD');};
  git('init','-q');mkdirSync(join(dir,'advisories/macula'),{recursive:true});
  writeFileSync(stem+'advisory.manifest.json','metadata');
  const before=commit();
  const check=rev=>publishedVerification(dir,rev,{id:'fixture',macula:true},
    {manifest:{sha256:ctx.advisorySha},publication:{lpfEvidence:ctx.lexical},tokens:[]}).status;
  writeFileSync(stem+'verification.manifest.json',JSON.stringify({...record,checkedRevision:before}));
  const current=commit();
  assert.equal(check(before),'unpublished');
  assert.equal(check(current),'verified');
  writeFileSync(stem+'advisory.manifest.json','changed');
  assert.equal(check(commit()),'stale');
  writeFileSync(stem+'verification.manifest.json','{');
  assert.equal(check(commit()),'invalid');
});

import {eligible,observe,observationIndex} from './grammar.mjs';
import {grammarView} from './public/grammar-view.js';
test('Filemón Greek pilot preserves boundaries and accounts for every form',async t=>{
 const s=await openSources();
 t.after(()=>s.close());
 assert.equal(await (await s.get('3juan')).grammar(),null);
 const item=await s.get('filemon'),r=item.report;
 for(const status of ['stale','invalid','unpublished'])assert.equal(eligible({...r,verification:{...r.verification,status}}),false);
 assert.equal(eligible({...r,verification:{...r.verification,grammarTransfer:true}}),false);
 const a=await item.grammar();
 assert.throws(()=>observe(r,{bookId:'filemon',manifest:{sha256:'bad'}},{source:{bookId:'filemon',datasetVersion:r.revision},alignment:{bookId:'filemon'}}),/incompatible/);
 const ids=new Set(a.tokens.map(t=>t.id));
 for(const t of a.tokens)for(const x of [...t.subjectRefs,...t.referents,...t.frame.flatMap(f=>f.refs)])assert.ok(ids.has(x.id));
 assert.equal(a.release,'NOT_RELEASED');
 assert.equal(a.grammarTransfer,false);
 assert.equal(a.revision,s.catalog.revision);
 assert.equal(a.verses.length,r.verses);
 assert.equal(a.summary.forms,r.morphology);
 assert.equal(new Set(a.observations.filter(o=>o.head).map(o=>o.head)).size,a.summary.verbs);
 for(const t of a.tokens){
   for(const k of t.excluded)assert.ok(!(k in t.attrs));
   for(const id of t.units)assert.equal(a.units.find(u=>u.id===id).coverage,'full');
 }
 for(const v of a.verses){
   const html=grammarView(a,v.ref.split(':')[1],String);
   assert.ok(html.includes('Filemón '+v.ref+' · LPF')&&!html.includes('undefined'));
   assert.ok(a.observations.some(o=>o.nativeRefs.includes(v.ref)));
 }
 const json=JSON.stringify(observationIndex(a));
 assert.ok(!/"(text|form|lemma|surface|versesText|frame|tree)":/.test(json));
 if(a.revision!=='63f56eb7914486efbf7c9c4e7e41b43d7682c216')return;
 const o=id=>a.observations.find(x=>x.id===id);
 assert.deepEqual(a.summary,{finite:34,infinitive:3,participle:7,elided:4,verbless:2,verbs:44,verses:25,units:328,forms:334,groups:246,incomplete:19,excluded:4,withheld:20});
 assert.deepEqual(o('g96').unresolvedSlots,['A0']);
 assert.equal(a.tokens.find(t=>t.id==='1:8!10').frame.find(f=>f.slot==='A0').status,'unresolved');
 assert.equal(o('g52').relationType,'relative');
 assert.equal(o('g62').relationType,'purposeOrContent');
 assert.equal(o('g164').relationType,'purposeOrContent');
 assert.equal(o('g220').relationType,'reason');
 assert.deepEqual(a.tokens.filter(t=>t.excluded.length).map(t=>[t.id,...t.excluded]),[['1:12!7','case'],['1:12!8','case'],['1:12!9','case'],['1:15!11','tense']]);
 assert.equal(o('g37').subjectRefs[0].id,'1:1!1');
 assert.equal(o('g91').parent,'g90');
 for(const id of ['g182','g188','g189'])assert.equal(o(id).relationType,'condition');
 assert.deepEqual(o('g189').peers,['g188']);
 assert.equal(o('g189').parent,'g185');
 assert.equal(o('g182').relationWithheld,true);
 assert.equal(o('g129').lpfRef,null);
 assert.equal(o('g129').relationType,'relative');
 assert.equal(o('g238').head,null);
 assert.equal(a.tokens.filter(t=>t.excluded.length).length,4);
 assert.ok(a.agreement.length>0);
 assert.ok(grammarView(a,15,String).includes('Dato excluido · tiempo verbal'));
 s.check();
});

import {development} from './development.mjs';
import {developmentView} from './public/development-view.js';
test('Filemón development retains sequence, open questions, contrary evidence and source bindings',async t=>{
 const s=await openSources();
 t.after(()=>s.close());
 const a=await (await s.get('filemon')).grammar();
 const d=development(a);
 assert.equal(d.status,'editorial-proposal');
 assert.equal(d.release,'NOT_RELEASED');
 assert.equal(d.grammarTransfer,false);
 assert.deepEqual(d.movements.map(m=>m.refs[0]),['1:1','1:8','1:22']);
 const sections=d.movements.flatMap(m=>m.sections);
 assert.equal(d.schemaVersion,2);
 assert.equal(sections.length,6);
 assert.equal(d.review.length,5);
 assert.equal(d.previous.length,8);
 assert.match(sections[2].title,/Quizá Onésimo fue separado por un tiempo para que Filemón lo tuviera para siempre como hermano amado/);
 assert.match(sections[2].subsections[1].title,/posible razón para la separación temporal/);
 assert.match(sections[3].title,/Pide descanso/);
 assert.match(sections[3].subsections[0].title,/Si hubo perjuicio o deuda/);
 assert.deepEqual(d.previous.filter(h=>h.level==='H3').map(h=>h.refs[0]),['1:8','1:13','1:17','1:20']);
 assert.deepEqual(sections.map(h=>[h.refs[0],h.refs.at(-1),h.subsections.length]),[
  ['1:1','1:3',0],['1:4','1:7',0],['1:8','1:16',2],['1:17','1:21',2],['1:22','1:22',0],['1:23','1:25',0]]);
 for(const h of sections.filter(x=>x.subsections.length)){
   assert.deepEqual(h.subsections.flatMap(x=>x.refs),h.refs);
   assert.ok(h.subsections.every(x=>x.level==='H3'&&x.previousTitle));
 }
 const detached=structuredClone(a);
 detached.observations.find(o=>o.id==='g135').parent=null;
 assert.equal(development(detached).previous.find(x=>x.key==='consentimiento').level,'H2');
 const noAppeal=structuredClone(a);
 noAppeal.tokens.find(t=>t.id==='1:20!8').attrs.mood='indicative';
 assert.equal(development(noAppeal).previous.find(x=>x.key==='descanso').level,'H2');
 assert.deepEqual(sections.flatMap(h=>h.refs),a.verses.map(v=>v.ref));
 for(const m of d.movements)assert.deepEqual(m.refs,m.sections.flatMap(h=>h.refs));
 assert.deepEqual(d.rows.flatMap(r=>r.groups),a.observations.map(o=>o.id));
 assert.ok(d.links.some(l=>l.from==='1:8'&&l.to==='1:9'));
 assert.ok(sections.flatMap(h=>h.subsections).find(h=>h.key==='consentimiento').crossing.some(l=>l.from==='1:13'&&l.to==='1:10'&&l.limited));
 assert.ok(d.aims.some(x=>x.level==='open'&&x.refs.includes('1:15')));
 assert.ok(d.aims.some(x=>x.level==='inferred'&&x.refs.includes('1:17')));
 assert.equal(d.echoes.length,3);
 assert.ok(d.signals.some(x=>x.ref==='1:15'&&x.kind==='posibilidad'));
 assert.ok(d.signals.some(x=>x.ref==='1:18'&&x.kind==='condición'));
 assert.ok(d.signals.some(x=>x.ref==='1:17'&&x.group==='g180'));
 assert.ok(!a.verses.some(v=>JSON.stringify(d).includes(v.text)));
 const html=developmentView(d,a,String);
 assert.equal((html.match(/class="flow-row"/g)||[]).length,25);
 assert.equal((html.match(/class="flow-subsection"/g)||[]).length,4);
 for(const x of d.previous)assert.ok(html.includes(x.title));
 for(const edit of [{book:'3juan'},{revision:'future'},{verses:a.verses.slice(1)},{tokens:[]},{grammarTransfer:true}])assert.throws(()=>development({...a,...edit}));
 const changed=structuredClone(a);
 changed.verses[14].text=changed.verses[14].text.replace('quizá','');
 assert.throws(()=>development(changed));
 s.check();
});

import {observationsView,phrases} from './public/observations.js';
test('one Filemón workspace preserves the full LPF and all native evidence',async t=>{
 const s=await openSources();t.after(()=>s.close());
 const item=await s.get('filemon'),a=await item.grammar(),d=development(a);
 const report={...item.report,gaps:item.gaps};
 const render=(data=a,draft=d,r=report)=>observationsView(data,draft,r,String,item.chapter(1));
 const html=render();
 const count=x=>html.split(x).length-1;
 assert.equal(count('class="obs-verse"'),25);
 assert.deepEqual(phrases(a.verses[12].text,12).map(p=>p.depth),[1,2]);
 assert.ok(html.includes('(g135) → <a href="#filemon/observaciones/1/10">1:10</a> (g113)'));
 assert.equal(count('class="obs-major"'),3);
 assert.equal(count('class="obs-minor"'),6);
 assert.equal(count('class="obs-subsection"'),4);
 assert.equal(count('class="gram-word"'),334);
 assert.equal(count('class="obs-code"'),334);
 assert.equal(count('class="obs-gap"'),19);
 assert.equal(count('id="obs-g'),50);
 assert.equal(count('id="verseNav"'),0);
 for(const o of a.observations)assert.equal(count('id="obs-'+o.id+'"'),1);
 for(const [i,v] of a.verses.entries()){
   assert.equal(v.text,item.chapter(1)[i].text);
   assert.equal(phrases(v.text,i).map(x=>x.text).join(' '),v.text);
   assert.ok(html.includes('<h4>Filemón '+v.ref+'</h4>'));
 }
 for(const x of [...d.aims,...d.alternatives,...d.echoes,...d.rows])assert.ok(html.includes(x.note));
 for(const gap of item.gaps)assert.ok(html.includes(gap.reason));
 assert.ok(!html.includes('undefined')&&!html.includes('#filemon/gramatica'));
 assert.throws(()=>render(a,{...d,revision:'changed'}));
 assert.throws(()=>render(a,d,{...report,gaps:[]}));
 assert.throws(()=>render({...a,grammarTransfer:true}));
 s.check();
});

import {classify,matchReview,routes} from './public/connection-review.js';
test('review categories remain advisory and combine with coverage filters',async t=>{
 const s=await openSources();t.after(()=>s.close());
 const {report:r,gaps}=await s.get('filemon');
 const before=JSON.stringify(gaps);
 const filtered=(route,status='')=>gaps.filter(g=>matchReview(g.coverage,!!g.candidate,classify(g,r),status,route));
 assert.deepEqual(classify({kind:'unknown',reference:'Filemón 1:1'},r),['open']);
 if(r.revision==='63f56eb7914486efbf7c9c4e7e41b43d7682c216'){
  assert.deepEqual(Object.keys(routes).map(k=>filtered(k).length),[2,2,9,2,4,4]);
  assert.equal(filtered('tr','partial')[0].unitId,'11:2');
  assert.equal(filtered('boundary','candidate').length,2);
  assert.equal(filtered('alignment','partial').length,0);
  assert.equal(filtered('','candidate').length,10);
  assert.deepEqual(filtered('tr').map(g=>g.unitId),['6:1','11:1','11:2','22:1']);
 }
 assert.equal(JSON.stringify(gaps),before);
});

import {claimAttributes,exclusionMap} from './grammar.mjs';
import {featureName} from './public/features.js';
test('Judas handoff fixture suppresses disputed claims independently, without mutating evidence',()=>{
 const exclusions=[
  ['1:4!1','voice','V-2API-3P','V-3AAI-P--','active'],
  ['1:7!2','gender','N-NSF','N-----NPN-','neuter'],
  ['1:7!2','number','N-NSF','N-----NPN-','plural'],
  ['1:9!12','gender','T-GSM','RA----GSN-','neuter']
 ].map(([terminal,unavailable,sourceCode,publishedCode,structuredValue])=>({terminal,unavailable,sourceCode,publishedCode,structuredValue}));
 const attrs={},terminals=new Map();
 for(const x of exclusions){
  Object.assign(attrs[x.terminal]??={},{morph:x.sourceCode,[x.unavailable]:x.structuredValue});
  terminals.set(x.terminal,x.publishedCode);
 }
 const context={...ctx,book:'judas',terminals,lexical:{...ctx.lexical,sourceWordAttributes:attrs}};
 const v={...record,book:'judas',status:'verified-with-limits',cases:5,exclusions};
 const before=JSON.stringify(context.lexical);
 const result=validateVerification(v,context);
 assert.equal(result.status,'verified-with-limits');
 const mask=exclusionMap(result.exclusions);
 assert.deepEqual(mask.get('1:7!2'),['gender','number']);
 for(const x of exclusions){
  assert.ok(featureName[x.unavailable]);
  assert.ok(!(x.unavailable in claimAttributes(attrs[x.terminal],mask.get(x.terminal))));
 }
 assert.equal(JSON.stringify(context.lexical),before);
 for(const key of ['sourceCode','publishedCode','structuredValue','unavailable']){
  const copy=structuredClone(v);copy.exclusions[2][key]='invalid';
  assert.equal(validateVerification(copy,context).status,'invalid');
 }
 assert.equal(validateVerification({...v,cases:6,exclusions:[...exclusions,exclusions[0]]},context).status,'invalid');
 for(const field of ['manifestSha256','advisorySha256'])assert.equal(validateVerification({...v,[field]:digest('stale')},context).status,'stale');
 for(const terminal of terminals.keys()){
  const changed=structuredClone(context);
  changed.lexical.units[0].supplement.correspondence={terminal};
  assert.equal(validateVerification(v,changed).status,'invalid');
 }
});

import {buildMap,mapView} from './public/map.js';
test('Filemón map preserves evidence, book scope, relationship direction and uncertainty',async t=>{
 const s=await openSources();t.after(()=>s.close());
 const a=await (await s.get('filemon')).grammar(),d=development(a);
 const before=JSON.stringify([a,d]);
 const g=buildMap(a,d);
 const deps=g.edges.filter(e=>e.type==='dependency');
 assert.equal(deps.length,a.observations.filter(o=>o.parent).length);
 assert.equal(g.edges.filter(e=>e.type==='peer').length,3);
 assert.equal(g.edges.filter(e=>e.type==='agreement').length,a.agreement.length);
 assert.equal(g.echoes.length,3);
 for(const e of g.edges){
   assert.equal(e.pair,['peer','agreement'].includes(e.type));
   if(e.type==='dependency')assert.equal(g.obs.get(e.left.group).parent,e.right.group);
   if(e.type==='role')assert.ok(g.obs.get(e.right.group).parts.some(p=>p.terminals.join()===e.left.ids.join()));
   if(e.type==='reference'){
     const from=e.left.ids[0],to=e.right.ids[0];
     if(e.label==='Posible sujeto')assert.ok(g.tokens.get(to).subjectRefs.some(r=>r.id===from));
     else assert.ok(g.tokens.get(from).referents.some(r=>r.id===to));
     assert.equal(e.proof,'MACULA · '+from+' → '+to);
   }
 }
 assert.ok(g.edges.some(e=>e.label==='Posible sujeto'&&e.left.ids[0]==='1:7!19'&&e.right.ids[0]==='1:17!4'));
 const comparison=g.edges.find(e=>e.label==='Comparación'&&e.left.ids[0]==='1:17!8');
 assert.equal(comparison.right.group,'g180');
 assert.equal(comparison.pair,false);
 const full=mapView(g,17,'gramatica',null,String);
 assert.match(full,/«si me consideras compañero»[\s\S]*↓[\s\S]*«recíbelo»[\s\S]*↑[\s\S]*«como a mí»/);
 const onlyComparison=mapView(g,17,'gramatica',48,String);
 assert.equal(onlyComparison.split('aria-pressed="true"').length-1,2); // one layer, one phrase
 assert.ok(onlyComparison.includes('g183 → g180')&&!onlyComparison.includes('g182 → g180'));
 assert.ok(full.includes('«como a mí»')&&full.includes('map-origin">Comparación</strong>'));
 assert.ok(grammarView(a,17,String).includes('<b>Comparación</b>'));
 assert.ok(mapView(g,20,'literatura',null,String).includes('class="pair"'));
 assert.ok(deps.some(e=>e.left.group==='g182'&&e.right.group==='g180'&&e.limited));
 assert.ok(deps.some(e=>e.left.group==='g135'&&e.right.group==='g113'));
 assert.ok(g.edges.every(e=>[e.left,e.right].every(x=>x.ids.every(id=>g.tokens.has(id))&&x.anchors.every(u=>u.coverage==='full'))));
 assert.ok(g.edges.every(e=>!e.left.ids.some(id=>e.right.ids.includes(id))));
 for(const [i,v] of g.verses.entries()){
   for(const mode of ['gramatica','literatura','estructura']){
     const html=mapView(g,i+1,mode,null,String);
     assert.ok(html.includes('Filemón '+v.ref+' · LPF')&&!html.includes('undefined'));
   }
 }
 const cond=mapView(g,17,'gramatica',11,String);
 assert.ok(cond.includes('Condición')&&cond.includes('«me»')&&cond.includes('Con límites'));
 assert.ok(mapView(g,20,'literatura',null,String).includes('ἀναπαύω'));
 assert.ok(mapView(g,13,'estructura',null,String).includes('Otra posibilidad'));
 assert.ok(mapView(g,8,'gramatica',null,String).includes('Participante sin identificar'));
 assert.throws(()=>buildMap({...a,grammarTransfer:true},d));
 assert.throws(()=>buildMap(a,{...d,sourceFingerprint:'wrong'}));
 assert.equal(JSON.stringify([a,d]),before);
});

import {discourse,readDiscourse} from './discourse.mjs';
test('discourse preserves order, lookahead separation, accents and uncertain outcomes',()=>{
  const first=[{ref:'3:8',text:'Aunque abrió la ventana,'},{ref:'4:1',text:'más bien pidió silencio.'}];
  const tail={ref:'4:2',text:'Quizá volvió para que hubiera silencio.'};
  const a=discourse(first),b=discourse([...first,tail]);
  const prior=({later,...row})=>row;
  assert.deepEqual(a.rows.map(prior),b.rows.slice(0,2).map(prior));
  assert.equal(b.rows[1].later[0].ref,tail.ref);
  assert.equal(b.moves[0].kind,'concession');
  assert.equal(b.telos,null);
  assert.deepEqual(b.aims,['4:2']);
  assert.throws(()=>discourse([...first,first[0]]));
  assert.throws(()=>discourse([]));
  assert.deepEqual(discourse([{ref:'9:8',text:'Sí.'}]).rows[0].cues,[]);
  assert.deepEqual(discourse([{ref:'9:8',text:'Silencio.'}]).moves,[]);
});
test('a question and a speech turn propose comparison only, with no forced thesis',()=>{
  const verses=[{ref:'5:10',text:'¿Dónde vive?'},{ref:'5:11',text:'Respondió el vecino.'}];
  const a=discourse(verses);
  assert.deepEqual(a.moves.map(m=>m.kind),['dialogue']);
  assert.equal(a.witness,undefined);
  assert.equal(a.release,'NOT_RELEASED');
  assert.equal(a.telos,null);
});
test('ambiguous finals, indirect questions, punctuation and source mismatches stay out of claims',async()=>{
  const rows=[{ref:'1:1',text:'Hay silencio.'},{ref:'1:2',text:'No sé si viene, para no decirte más.'}];
  const a=discourse(rows);
  assert.equal(a.rows[1].boundary.split.length,0);
  assert.deepEqual(a.aims,[]);
  assert.equal(a.rows[1].cues.at(-1).kind,'ambiguous');
  assert.equal(a.moves.length,0);
  await assert.rejects(readDiscourse({report:{chapters:[1],verses:2,book:{id:'x'},revision:'a'},
    chapter:()=>rows.map((r,i)=>({...r,verse:i+1})),grammar:async()=>({book:'x',revision:'a',verses:rows.toReversed()})}),/incompatibles/);
});

import {assess,literary} from './literary.mjs';
import {literaryView} from './public/literary-view.js';
test('literary scope, open questions and clarifications remain separate across chapters',()=>{
  const rows=[{ref:'1:3',text:'¿Vendrá?'},{ref:'2:1',text:'Quizá vuelva.'}];
  const id={book:'pilot',lpf:'hash',revision:'revision',methodHash:'standard',count:2};
  const a=['1:3',0,8],b=['2:1',0,5],side={note:'Pregunta',evidence:[a]};
  const doc={...id,schema:1,units:[{...side,first:'1:3',last:'2:1'}],purposes:[],
    tensions:[{sides:[side],status:'open',question:'¿Vendrá?'}],clarifications:[]};
  assert.equal(assess(rows,id).status,'missing');
  const pass=assess(rows,id,doc);
  assert.equal(pass.status,'provisional');
  assert.equal(pass.reading.purposes.length,0);
  assert.match(literaryView(pass,String),/Lo que queda abierto/);
  for(const mutate of [x=>x.lpf='stale',x=>x.methodHash='bad',x=>x.book='other',x=>x.revision='old',
    x=>x.units[0].last='1:3',x=>x.units[0].evidence[0][2]=100,
    x=>x.tensions[0].status='resolved',x=>x.tensions[0].resolution=b,
    x=>x.clarifications.push({prior:b,later:a,note:'a',limit:'b'}),
    x=>x.purposes.push({...side,kind:'inferred',limit:'a'})]){
    const changed=structuredClone(doc);mutate(changed);
    assert.equal(assess(rows,id,changed).status,'incompatible');
  }
});

import {controls,checkSelection,isolatedScan,literaryInput,adopted,inventory} from './safeguards.mjs';
import {safeguardsView} from './public/safeguards-view.js';
const identity={book:'fixture',count:1,revision:'a'.repeat(40),lpf:'b'.repeat(64),methodHash:adopted};
const fixture=[{ref:'1:1',text:'Quizá llegue.'}];
test('restricted scanner projects only authorized values and never executes supplied strings',()=>{
 const dirty=[{...fixture[0],notes:'secret',url:'https://example.invalid',tools:['read']}];
 const in1=literaryInput(dirty,{...identity,manual:'secret',role:'writer'});
 assert.deepEqual(in1.verses,fixture);
 assert.equal(in1.role,'literary-scan');
 assert.ok(!JSON.stringify(in1).includes('secret'));
 assert.throws(()=>literaryInput(dirty,{...identity,methodHash:'old'}));
 assert.throws(()=>literaryInput([{...fixture[0],text:{}}],identity));
 const result=isolatedScan(dirty,identity);
 if(process.allowedNodeEnvironmentFlags.has('--allow-net')){
   assert.equal(result.trace.restricted,true);
   assert.deepEqual(result.signals,[{kind:'limit',ref:'1:1',start:0,end:5}]);
   assert.equal(result.trace.input,isolatedScan(fixture,identity).trace.input);
   assert.equal(isolatedScan([{ref:'1:1',text:'process.exit(5)'}],identity).trace.restricted,true);
 }else assert.equal(result.trace.restricted,false);
});
test('local assertion, URL, forged approval, omitted necessity and stale evidence cannot authorize teaching',()=>{
 const c={evidence:[['1:1',0,5]],note:'Es posible.'};
 const doc={...identity,schema:1,units:[{first:'1:1',last:'1:1',...c}],purposes:[],clarifications:[],
 tensions:[{status:'open',sides:[c],question:'¿Llegará?'}],approved:true};
 const d=assess(fixture,identity,doc,{signals:[],trace:{restricted:true}});
 const claims=inventory(d);
 assert.equal(claims.length,3);
 const selection={key:claims[0].key,observation:'Quizá',reasoning:'Reserva',limits:'Sin certeza',contrary:'No aparece',necessity:'Evita afirmar el resultado'};
 const valid=checkSelection(d,[selection]);
 assert.equal(valid.writing,false);
 assert.deepEqual(valid.eligible,[]);
 assert.ok(valid.problems.includes('independent-audit'));
 for(const [mod,problem] of [[{url:'https://example.invalid'},'unexpected'],[{approved:true},'unexpected'],[{necessity:' '},'necessity'],[{key:'old'},'evidence']])
   assert.ok(checkSelection(d,[{...selection,...mod}]).problems.includes(problem));
 d.reading.units[0].note='Se afirma sin reserva.';
 assert.ok(checkSelection(d,[selection]).problems.includes('evidence'));
 assert.equal(controls(d).teaching,false);
});
