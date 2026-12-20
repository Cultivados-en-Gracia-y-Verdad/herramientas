// Course Creator v0.2. Exact LPF in verse-first manuscripts.
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {openSources} from './sources.mjs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [id,file,source,title]=process.argv.slice(2);
const root=dirname(dirname(resolve(file)));
const load=p=>readFileSync(resolve(root,p),'utf8');
const hash=t=>createHash('sha256').update(t).digest('hex');
const s=await openSources();
try {
 const book=await s.get(id), {report}=book;
 const verses=report.chapters.flatMap(c=>book.chapter(c).map(v=>({...v,ref:c+':'+v.verse})));
 const raw=load('observation/observations.json'), {obs,rows}=JSON.parse(raw);
 const skeleton=load('skeleton/'+id+'-manual-skeleton.md');
 assert(skeleton.includes('Observaciones '+hash(raw)));
 assert.equal(obs.book,id);
 assert.equal(report.revision,obs.revision);
 assert.equal(report.standardSha256,obs.standardSha256);
 assert.deepEqual(report.hashes,obs.hashes);
 assert.equal(hash(readFileSync(source)),report.hashes.LPF);
 assert.equal(verses.length,report.verses);
 assert.deepEqual(rows.map(r=>r.ref),verses.map(v=>v.ref));
 const plan=JSON.parse(load('architecture/plan.json'));
 const refs=rows.map(r=>r.ref);
 const heads=new Map();
 for(const [level,key] of ['major','sections','minor'].entries()){
   const coverage=plan[key].flatMap(x=>x.refs);
   if(level<2)assert.deepEqual(coverage,refs,key);
   else assert.deepEqual(coverage,refs.filter(r=>coverage.includes(r)));
   for(const x of plan[key]){
     const [a]=x.refs,b=x.refs.at(-1), i=refs.indexOf(a);
     assert(i>=0 && x.title.trim());
     assert.deepEqual(x.refs,refs.slice(i,i+x.refs.length));
     if(level)assert(plan[level===1?'major':'sections'].some(p=>p.refs.includes(a)&&p.refs.includes(b)));
     const end=a===b?'':'–'+(a.split(':')[0]===b.split(':')[0]?b.split(':')[1]:b);
     heads.set(a,[...(heads.get(a)||[]),'#'.repeat(level+1)+' '+title+' '+a+end+' - '+x.title]);
   }
 }
 const lines=readFileSync(file,'utf8').split(/\r?\n/).filter(x=>x.trim());
 let i=0, phrases=0, comments=0;
 const next=expected=>assert.equal(lines[i++],expected,'Mismatch at '+expected);
 const corpus=verses.map(v=>v.text.replaceAll('*',''));
 for(const [k,{ref,text}] of verses.entries()){
   for(const h of heads.get(ref)||[])next(h);
   next('#### '+title+' '+ref);
   next('_«'+text+'»_');
   const {parts}=rows[k];
   assert.equal(parts.map(p=>text.slice(p.start,p.end)).join(' '),text);
   for(const [j,p] of parts.entries()){
     const pad='  '.repeat(p.depth), b=p.depth?'':'**', q='_«'+text.slice(p.start,p.end)+'»_';
     assert(skeleton.split('\n').includes(pad+'- '+ref+':'+(j+1)+' · '+q));
     next(pad+'- '+b+q+b); phrases++;
     while(lines[i]?.startsWith(pad+'  > ')){
       const c=lines[i++].trim().slice(2);
       assert(c.trim()&&!/[«»]/.test(c.replace(/_«[^«»]+»_/g,'')),ref);
       for(const [,span] of c.matchAll(/_«([^«»]+)»_/g))assert(corpus.some(t=>t.includes(span)),ref+' '+span);
       comments++;
     }
   }
 }
 assert.equal(i,lines.length);
 assert(comments>0);
 s.check();
 console.log(JSON.stringify({revision:report.revision,manual:hash(readFileSync(file)),verses:verses.length,phrases,comments}));
}finally{await s.close()}
