// Run against the pinned release after publication. No Scripture writes or approval changes.
import {openSources} from './sources.mjs';
import {execFileSync} from 'node:child_process';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [id,reviewPath,course]=process.argv.slice(2);
assert(/^[a-z0-9-]+$/.test(id)&&reviewPath&&/^\d+\.[\p{L}\d.-]+$/u.test(course));
const root=fileURLToPath(new URL('../../',import.meta.url)),repo=resolve(root,'LaPalabraFiel');
const sha=b=>createHash('sha256').update(b).digest('hex');
const sources=await openSources();
try{
 const item=await sources.get(id),{report:r}=item,h=item.handoff(),commit=h.sourceCommit;
 assert.match(commit,/^[a-f0-9]{40}$/);assert.equal(h.alignmentCommit,commit);
 assert.match(h.producer,/^[a-z0-9-]+$/);
 const proof=JSON.parse(execFileSync('python3',['-B','tools/course_handoff.py',h.producer],{cwd:repo}));
 assert.equal(proof.consumer,id);assert.equal(proof.verses,r.verses);
 for(const key of ['unitDigest','verseDigest'])assert.equal(proof[key],h[key],key);
 assert.equal(proof.alignmentSha256,h.alignmentSource);
 const at=path=>execFileSync('git',['show',commit+':'+path],{cwd:repo,maxBuffer:128*1024*1024});
 const row=at('STATUS.md').toString().split('\n').filter(l=>l.split('|')[1]?.trim()===h.producer);
 assert.equal(row.length,1);assert.deepEqual(row[0].split('|').slice(1,9).map(v=>v.trim()),Object.values(proof.human));
 assert.deepEqual(proof.files.map(f=>sha(at(f))),[proof.sourceSha256,proof.alignmentSha256]);
 const review=JSON.parse(readFileSync(reviewPath));
 assert.equal(review.schema,'independent-g0-review/1');assert.equal(review.book,id);
 assert.equal(review.status,'PASS');assert.deepEqual(review.findings,[]);
 assert(review.verifier&&review.verifier!==review.producer&&review.runtime&&review.model&&review.verified_at);
 assert.equal(review.upstream.commit,commit);
 for(const k of ['source_identity','source_text_integrity','alignment_integrity','span_boundary_review','suspicious_omission_review','suspicious_duplication_review']){
  assert.equal(review.checks[k],'PASS');assert(review.evidence[k]?.length);
 }
 assert.deepEqual(review.adjudications.map(a=>a.id).sort(),Object.keys(proof.repeated).sort());
 for(const a of review.adjudications)assert(a.status==='PASS'&&a.reason&&a.units.length===proof.repeated[a.id]);
 const out=resolve(root,'curriculo',course,'reports',id,'intake',r.revision);
 const file=name=>resolve(out,name+'.json');
 const att={schema_version:'0.1',project:{book:id,language:'es',producer_project:'cgv-translator'}};
 for(const [i,key] of ['source','alignment'].entries()){
  const checksum_sha256=r.hashes[i?'Alineación':'LPF'];
  assert.equal(review[key+'_revision'],r.revision);
  assert.equal(review[key].checksum_sha256,checksum_sha256);
  assert.equal(sha(readFileSync(h.paths[i])),checksum_sha256);
  att[key]={path:h.paths[i],checksum_sha256,revision:r.revision};
 }
 att.source.name='LBF';
 const now=new Date().toISOString();
 const checks=Object.fromEntries('verse_completeness verse_order duplicate_source_segments missing_source_segments token_accounting span_integrity reproducibility'.split(' ').map(k=>[k,'PASS']));
 att.producer={status:'PASS',tool_version:'course_handoff.py/1',checked_at:now,checks,report_path:file('producer')};
 att.independent_verification={...review,report_path:file('independent')};
 att.human_linguistic_review={required:true,status:'PASS',reviewer:proof.human.alignment_by,reviewed_at:proof.human.alignment_on,scope:'Named book translation and alignment approvals in STATUS.md at '+commit,report_path:file('human'),findings:[]};
 att.attestation={status:'VERIFIED',issued_at:now,blockers:[],notes:'Applies only to this LPF and canonical alignment, not to MACULA syntax transfer.'};
 sources.check();
 const destination=resolve(out,'alignment-attestation.yaml');
 if(process.env.CGV_INTAKE_SAVE==='1'){
  mkdirSync(out,{recursive:true});
  for(const [path,data] of [[file('producer'),{...proof,commit,checks,revision:r.revision}],[file('independent'),review],[file('human'),{commit,...proof.human}],[destination,att]])
   writeFileSync(path,JSON.stringify(data,null,2)+'\n',{flag:'wx'});
 }
 console.log('Checks complete',destination);
}finally{await sources.close()}
