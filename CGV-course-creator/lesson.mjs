import {teachingSpans} from './lesson-tasks.mjs';
// Read-only assembly of a comparison edition. No inference or workflow mutation.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,existsSync, readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
export const sha=x=>createHash('sha256').update(x).digest('hex');
const root=fileURLToPath(new URL('../../curriculo/',import.meta.url));
const read=path=>readFileSync(path,'utf8');
export function courseFor(id){
 if(!/^[a-z0-9]+$/.test(id)||!existsSync(root))return;
 const matches=readdirSync(root).filter(name=>/^\d+\.[\p{L}\p{N}.-]+$/u.test(name)&&name.split('.').slice(1).join('.').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()===id);
 if(matches.length!==1)return;
 const dir=resolve(root,matches[0]);
 const file=resolve(dir,'reports',id,'manual-v2','preview.json');
 if(!existsSync(file))return;
 const config=JSON.parse(read(file));
 assert.equal(config.course,matches[0]);
 return {dir,config,edition:existsSync(resolve(dir,'reports',id,'manual-v3','review.json'))?3:2};
}
export function checkReview(result,refs){
 const keys=['entrada',...refs.map(x=>'cierre-'+x),'final'];
 assert.deepEqual(Object.keys(result.pieces).sort(),[...keys].sort());
 const ids=keys.flatMap(k=>{
   const rows=result.pieces[k];
   assert(Array.isArray(rows)&&rows.length&&rows.every(s=>typeof s==='string'&&s.trim()),k);
   return rows.map((_,i)=>k+'#'+(i+1));
 });
 const {review,first}=result;
 assert(first.lectura.length&&first.lectura.every(r=>r.refs.length&&r.relacion.trim()));
 const missing=ids.filter(id=>!review.revisadas.includes(id));
 const extra=review.revisadas.filter(id=>!ids.includes(id));
 return {ids,missing,extra,findings:review.hallazgos,omissions:review.omisiones,
   duplicate:review.revisadas.length!==new Set(review.revisadas).size};
}
export function manuscript(raw,verses,rows){
 const source=raw.split(/^#### /m);
 assert.equal(source.length,rows.length+1);
 const out=[];
 for(const [i,{ref,parts}] of rows.entries()){
   const verse=verses[i], lines=source[i+1].split('\n').filter(Boolean);
   assert.equal(ref,verse.ref);
   assert(lines.shift().endsWith(' '+ref));
   assert.equal(lines.shift(),'_«'+verse.text+'»_');
   const phrases=parts.map(({start,end,depth},j)=>{
     const q=verse.text.slice(start,end), l=lines.shift();
     assert.equal(l?.replaceAll('**',''),'  '.repeat(depth)+'- _«'+q+'»_');
     const notes=[];
     while(lines[0]?.startsWith('  '.repeat(depth+1)+'> '))notes.push(lines.shift().trim().slice(2));
     return {id:ref+':'+(j+1),q,depth,notes,strong:l.includes('**')};
   });
   assert(lines.every(l=>/^#{1,3} /.test(l)));
   assert.equal(phrases.map(p=>p.q).join(' '),verse.text);
   out.push({...verse,phrases});
 }
 return out;
}
export function literal(s,corpus){
 return !/[«»]/.test(s.replace(/«([^«»]+)»/g,(q,t)=>corpus.some(v=>v.includes(t))?'':q));
}
export async function build(item,{dir,config}){
 const {report}=item;
 assert(report.grammarPilot&&['verified','verified-with-limits'].includes(report.verification.status));
 const id=report.book.id;
 const load=f=>read(resolve(dir,f));
 const raw=load('manual/manual.md'),plan=load('architecture/plan.json'),obsRaw=load('observation/observations.json');
 const {obs,rows}=JSON.parse(obsRaw);
 assert.equal(config.observations,sha(obsRaw));
 assert.deepEqual(obs.hashes,report.hashes);
 assert.equal(obs.revision,report.revision);
 const base='reports/'+id+'/manual-v2/';
 const {digest,...r}=JSON.parse(load(base+'result.json'));
 assert.equal(digest,sha(JSON.stringify(r)));
 assert.equal(config.result,digest);
 assert.equal(r.book,id);
 assert.equal(r.revision,report.revision);
 assert.equal(r.standard,report.standardSha256);
 assert.equal(r.manual,sha(raw));assert.equal(r.plan,sha(plan));
 const structure=JSON.parse(plan);
 const verses=report.chapters.flatMap(c=>item.chapter(c).map(v=>({...v,ref:c+':'+v.verse})));
 const grammar=await item.grammar();
 assert(grammar&&grammar.revision===report.revision);
 const body=manuscript(raw,verses,rows);
 const refs=body.map(v=>v.ref);
 for(const layer of [structure.major,structure.sections])assert.deepEqual(layer.flatMap(x=>x.refs),refs);
 const ends=structure.major.flatMap(h=>teachingSpans(structure,h)).map(x=>x.refs.at(-1));
 const review=checkReview(r,ends);
 const corpus=body.map(v=>v.text.replaceAll('*',''));
 const cuts=new Set(config.withhold);
 for(const key of cuts)assert(review.ids.includes(key));
 assert(review.findings.every(h=>cuts.has(h.id)||config.edits[h.id]));
 assert(Object.keys(config.edits).every(id=>review.ids.includes(id)&&!cuts.has(id)));
 const units={};
 for(const [key,lines] of Object.entries(r.pieces)){
   units[key]=lines.concat(config.extra[key]||[]).flatMap((s,i)=>{
     const uid=key+'#'+(i+1);
     if(cuts.has(uid))return [];
     s=config.edits[uid]??s;
     assert(literal(s,corpus),uid+' '+s);
     return [{uid,s}];
   });
 }
 for(const v of body){
   const key=v.ref;
   v.headings=['major','sections','minor'].flatMap((k,j)=>structure[k].filter(h=>h.refs[0]===key).map(h=>({...h,title:j===1?config.heading[key]??h.title:h.title,level:j+1})));
   v.after=units['cierre-'+key];
   v.compare=(config.compare[key]||[]).map(([ref,phrase])=>{
     assert(body.find(x=>x.ref===ref)?.text.replaceAll('*','').includes(phrase),ref+' '+phrase);
     return {ref,phrase};
   });
   v.vocabulary=config.vocabulary[key];
   if(v.vocabulary)assert(literal(v.vocabulary,corpus));
   v.terms=(config.terms[key]||[]).map(([es,lemma])=>{
     assert(v.text.includes(es));
     const found=v.words.filter(w=>w[1]===lemma);
     assert(found.length===1&&found[0][2]&&found[0][3],key+' '+lemma);
     const [form,,code,description]=found[0];
     const token=grammar.tokens.find(t=>t.ref===key&&t.form===form&&t.lemma===lemma);
     assert(token&&!token.withheld&&!token.excluded.length&&token.units.some(id=>grammar.units.some(u=>u.id===id&&u.coverage==='full'&&u.text===es)),key+' '+es);
     return {es,lemma,form,code,description,id:token.id};
   });
   delete v.words;
 }
 return {attribution:grammar.attribution,license:grammar.license,title:report.book.name,structure,body,entry:units.entrada,end:units.final,
   status:'NOT_RELEASED',review:{...review,inventory:r.first.lectura,withheld:[...cuts],source:r.revision,base:r.manual,digest,spent:r.spent}};
}

// An audit binds to the pre-disposition model. Never transfer clearance to an edit.
export async function preview(item,course){
 const b=await build(item,course);
 const path=resolve(course.dir,'reports',item.report.book.id,'manual-v2');
 const auditText=read(resolve(path,'final.json'));
 const {disposition}=course.config;
 assert.equal(sha(auditText),disposition.audit);
 const audit=JSON.parse(auditText);
 assert.equal(audit.scope.revision,sha(JSON.stringify(b)));
 const actual=[...b.entry,...b.body.flatMap(v=>v.after??[]),...b.end].map(x=>x.uid);
 for(const v of b.body)if(v.vocabulary||v.terms.length)actual.push('v-'+v.ref);
 actual.push('H2');
 assert.deepEqual([...audit.ids].sort(),actual.sort());
 assert.deepEqual([...audit.review.revisadas].sort(),actual);
 assert(!b.review.missing.length&&!b.review.extra.length&&!b.review.duplicate);
 assert.deepEqual(audit.review.hallazgos.map(x=>x.id).sort(),[...disposition.remove].sort());
 assert(disposition.omissions.length===audit.review.omisiones.length);
 const keep=u=>!disposition.remove.includes(u.uid);
 b.entry=b.entry.filter(keep);b.end=b.end.filter(keep);
 for(const v of b.body){
   if(v.after)v.after=v.after.filter(keep);
   if(disposition.remove.includes('v-'+v.ref)){v.terms=[];delete v.vocabulary}
 }
 assert(!disposition.remove.includes('H2'));
 for(const [index,o] of disposition.omissions.entries()){
   assert.equal(sha(audit.review.omisiones[index]),o.finding);
   const verse=b.body.find(v=>v.ref===o.ref);
   const part=verse.phrases.find(p=>p.id===o.id);
   assert(part&&o.text.trim()&&literal(o.text,[verse.text]));
   part.notes.push(o.text);
 }
 for(const section of b.structure.sections){
   const start=b.body.find(v=>v.ref===section.refs[0]);
   section.title=start.headings.find(h=>h.level===2).title;
 }
 b.review.final=audit.review;
 b.review.spent=audit.spent;b.review.disposition=disposition;
 b.review.phase='REVIEW_REQUIRED';
 const v3=resolve(path,'../manual-v3');
 if(existsSync(resolve(v3,'review.json'))){
   const load=name=>JSON.parse(read(resolve(v3,name+'.json')));
   return teachingView(reviewedPreview(b,load('result'),load('decision'),load('check'),load('review')));
 }
 return teachingView(b);
}

// Prior edition is immutable. Render only source-bound, dispositioned review material.
export function attachUsage(b,result,decision){
 const {digest,...r}=result;
 assert.equal(sha(JSON.stringify(r)),digest);
 assert.equal(decision.digest,digest);
 assert.equal(sha(JSON.stringify(b)),r.base);
 assert.equal(b.review.source,r.revision);
 const keys=Object.keys(r.proposals);
 assert.deepEqual([...r.audit.revisadas].sort(),keys.slice().sort());
 const issues=r.audit.hallazgos.map(x=>x.id);
 assert(issues.every(id=>keys.includes(id)));
 assert(issues.every(id=>Object.hasOwn(decision.edits,id)||decision.skip.includes(id)));
 assert([...Object.keys(decision.edits),...decision.skip].every(id=>keys.includes(id)));
 const corpus=b.body.map(v=>v.text.replaceAll('*',''));
 const used=new Set();
 const phraseIds=new Map(b.body.flatMap(v=>v.phrases.map(p=>[p.id,{p,v}])));
 for(const [id,targets] of Object.entries(decision.refs??{})){
   const {p,v}=phraseIds.get(id)??{};
   assert(p&&Array.isArray(targets)&&targets.length&&new Set(targets).size===targets.length);
   assert(targets.every(ref=>ref!==v.ref&&b.body.some(row=>row.ref===ref)));
   p.refs=targets;
 }
 function rows(id){
   const lines=decision.edits[id]??r.proposals[id];
   assert(!used.has(id)&&Array.isArray(lines),id);used.add(id);
   if(decision.skip.includes(id))return null;
   assert(lines.length>=2&&lines.every(x=>typeof x==='string'&&x.trim()&&literal(x,corpus)),id);
   return lines;
 }
 for(const v of b.body){
   for(const t of v.terms)t.usage=rows('u'+t.id);
   v.terms=v.terms.filter(t=>t.usage);
   if(v.compare.length){
     v.guide=rows('c'+v.ref);
     if(!v.guide)v.compare=[];
   }
   for(const p of v.phrases){
     const id='p'+p.id;
     if(!Object.hasOwn(r.proposals,id))continue;
     const lines=rows(id);
     if(!lines)continue;
     p.comments=commentTree(lines,decision.levels[id]??lines.map((_,i)=>i?1:0));
   }
 }
 assert.equal(keys.length,used.size);
 b.edition=3;
 b.review.usage={digest,audit:r.audit,spent:r.spent,decision};
 b.review.phase='REVIEW_REQUIRED';b.status='NOT_RELEASED';
 return b;
}
export function commentTree(lines,levels){
 assert.equal(lines.length,levels.length);
 const tree=[],stack=[tree];
 lines.forEach((text,i)=>{
   const level=levels[i];
   assert(Number.isInteger(level)&&level>=0&&level<stack.length);
   const node={text,children:[]};
   stack[level].push(node);stack.length=level+1;stack.push(node.children);
 });
 return tree;
}

export function reviewedPreview(b,result,decision,check,record){
 const hash=x=>sha(JSON.stringify(x));
 assert.equal(hash(decision),check.decision);
 assert.equal(hash(check),record.check);
 const draft=attachUsage(b,result,decision);
 const selected={};
 for(const v of draft.body){
   for(const t of v.terms)selected['u'+t.id]=[t.es,t.usage];
   if(v.guide)selected['c'+v.ref]=[v.compare.map(x=>x.ref),v.guide];
   for(const p of v.phrases){
     if(p.comments)selected['p'+p.id]=[p.q,p.comments];
     if(p.refs)selected['r'+p.id]=[p.q,p.refs];
   }
 }
 if(decision.parallel){
   const source=draft.body.flatMap(v=>v.phrases).find(p=>p.id===record.parallel.id);
   assert(source.q.includes(record.parallel.text));
   assert.equal(draft.review.source,record.parallel.revision);
   assert.deepEqual(decision.parallel,record.parallel.approved);
   source.parallel=decision.parallel;
   selected['x'+source.id]=[record.parallel.text,source.parallel];
 }
 assert.equal(hash(selected),check.evidence);
 const keys=Object.keys(selected).sort();
 assert.deepEqual([...check.ids].sort(),keys);
 assert.deepEqual([...check.audit.revisadas].sort(),keys);
 const issues=check.audit.hallazgos.map(x=>x.id);
 assert(issues.every(id=>keys.includes(id)&&Object.hasOwn(record.changes,id)));
 for(const [id,lines] of Object.entries(record.changes)){
   assert(keys.includes(id));
   const corpus=b.body.map(v=>v.text.replaceAll('*',''));
   assert(Array.isArray(lines)&&lines.every(s=>s.trim()&&literal(s,corpus)));
   const key=id.slice(1);
   if(id[0]==='c')draft.body.find(v=>v.ref===key).guide=lines;
   else if(id[0]==='u')draft.body.flatMap(v=>v.terms).find(t=>t.id===key).usage=lines;
   else if(id[0]==='p')draft.body.flatMap(v=>v.phrases).find(p=>p.id===key).comments=commentTree(lines,record.levels[id]);
   else if(id[0]==='r'&&!lines.length)delete draft.body.flatMap(v=>v.phrases).find(p=>p.id===key).refs;
   else throw Error('Revisión requerida');
 }
 for(const [id,text] of Object.entries(record.closing??{})){
   assert(literal(text,draft.body.map(v=>v.text)));
   draft.end.find(n=>n.uid===id).s=text;
 }
 for(const [ref,ids] of Object.entries(record.trim??{})){
   const v=draft.body.find(v=>v.ref===ref);
   assert(ids.every(id=>v.after.some(n=>n.uid===id)));
   v.after=v.after.filter(n=>!ids.includes(n.uid));
   assert(v.after.length);
 }
 draft.review.usage.recheck=check;
 draft.review.usage.disposition=record;
 return draft;
}

// This route has only the native MACULA witness, never a TR morphology source.
// Reproduce its historical audit internally, but expose only LPF content to teaching.
export function teachingView(draft){
 const b=structuredClone(draft);
 for(const v of b.body){
   delete v.vocabulary;
   v.terms=v.terms.filter(t=>t.usage?.length).map(({es,usage})=>({es,usage}));
   for(const p of v.phrases)if(p.comments)delete p.notes;
 }
 delete b.attribution;
 delete b.license;
 b.review.morphology='BLOCKED_MISSING_PUBLISHED_TR1894_ROBINSON';
 b.review.phase='REVIEW_REQUIRED';
 b.status='NOT_RELEASED';
 return b;
}
