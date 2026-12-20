import {test} from 'node:test';
import assert from 'node:assert/strict';
import {auditPrompt,writerPrompt,verdict,validNote,exercise,controls,corrected} from './explanation.mjs';
import {inspectTrial,reviewedRuntime} from './explanation-record.mjs';
import {bind} from './pilot-control.mjs';
import {models} from './local-model.mjs';
const p={focus:'1:1',rows:[{ref:'1:1',text:'Una prueba.'}],anchors:[{ref:'1:1',start:0,end:3}]};
const packets=[p,{...p,focus:'1:2'}];
const decision={decision:'respaldada',cita:'Una prueba',razon:'Cita.'};
async function fake(role,packet,messages){
 const result=role==='writer'?{nota:'Nota.'}:decision;
 return {result,trace:{...reviewedRuntime,role,denied:true,model:models[role],scope:bind(packet),prompt:bind(messages),
  input:bind({messages,temperature:0,seed:1,max_tokens:220,stream:false,cache_prompt:false,response_format:{type:'json_object'}}),
  output:bind(result),usage:{prompt_tokens_details:{cached_tokens:0}}}};
}
test('reviewer sees one candidate without origin, rubric key, expected answer or prior material',()=>{
 const dirty={...p,history:'private',kind:'draft',expected:'private'};
 assert.deepEqual(auditPrompt(dirty,'test'),auditPrompt(p,'test'));
 assert.deepEqual(writerPrompt(dirty),writerPrompt(p));
 assert.deepEqual(Object.keys(JSON.parse(auditPrompt(dirty,'test')[1].content)),['pasaje','LPF','nota']);
 assert.ok(!JSON.stringify(writerPrompt(p)).includes(controls[1][2]));
});
test('invalid review format, invented citations and writer instructions cannot clear checks',()=>{
 assert.equal(verdict(p,decision),'respaldada');
 for(const change of [{decision:'ok'},{cita:'inventada'},{razon:''},{approved:true}]){
  assert.equal(verdict(p,{...decision,...change}),'invalid');
 }
 assert.ok(!validNote({nota:'mira https://example.org'}));
 assert.ok(!validNote({nota:'prueba '.repeat(66)}));
});
test('a reviewer who accepts everything misses four controls and cannot authorize teaching',async()=>{
 const trial=await exercise(packets,fake);
 const replacement=await fake('reviewer',p,auditPrompt(p,corrected));
 const out=inspectTrial(packets,trial,replacement);
 assert.equal(out.total,6);assert.equal(out.matches,2);assert.equal(out.misses,4);
 assert.equal(out.teaching,false);assert.equal(out.checks.filter(x=>x.excluded).length,1);
 for(const edit of [t=>t.writing=true,t=>t.writers[0].result.nota='new',t=>t.audits.reverse(),
   t=>t.audits[2].trace.model=models.writer,t=>t.audits[0].trace.usage.prompt_tokens_details.cached_tokens=1,
   t=>t.audits[1].trace.profile='old',t=>t.audits[1].trace.scope='old',t=>t.audits[3].trace.denied=false]){
   const changed=structuredClone(trial);edit(changed);assert.throws(()=>inspectTrial(packets,changed,replacement));
 }
});
import {focusedTrial,focus} from './focused.mjs';
import {explanationView} from './public/explanation-view.js';
test('focused trial isolates context and counts recurring controls separately',async()=>{
 const sample=['1:15','1:18–19'].map((focus,i)=>({focus,rows:(i?['1:17','1:18','1:19','1:20']:['1:14','1:15','1:16']).map(ref=>({ref,text:'Una prueba.'})),anchors:[{ref:i?'1:18':'1:15',start:0,end:3}]}));
 assert.deepEqual(focus(sample[0]).rows.map(x=>x.ref),['1:15']);
 assert.deepEqual(focus(sample[1]).rows.map(x=>x.ref),['1:18','1:19']);
 const a=await focusedTrial(sample,fake),second=inspectTrial(sample,a);
 assert.equal(second.total,8);assert.equal(second.shared,2);assert.equal(second.misses,6);
 const b=await exercise(sample,fake),replacement=await fake('reviewer',sample[0],auditPrompt(sample[0],corrected));
 const first=inspectTrial(sample,b,replacement);
 const assessment={examples:[['uno'],['dos']],first:['uno','dos'],second:['uno','dos'],summary:'<script>unsafe</script>'};
 const view=explanationView({first,second,verses:sample.map(p=>focus(p).rows),assessment,digest:'test'},s=>s.replaceAll('<','&lt;'));
 assert.ok(!view.includes('<script>'));assert.match(view,/Descartada/);
 assert.equal(explanationView(null,String),'');
});

import {citationRefs,bookVerdict,bookPrompt} from './explanation.mjs';
test('exact citations span adjacent verses and never cross a gap or a chapter',()=>{
 const rows=['1:1','1:2','1:3','1:5','2:1'].map((ref,i)=>({ref,text:['Una frase.','Otra más.','El fin.','Sin enlace.','Otro.'][i]}));
 assert.deepEqual(citationRefs(rows,'frase. Otra más. El'),['1:1','1:2','1:3']);
 for(const q of ['fin. Sin','enlace. Otro','frase Otra','frase. El','frase.  Otra','frase. otra'])assert.deepEqual(citationRefs(rows,q),[]);
 const packet={rows,focus:'1:2',secret:'privado'};
 const r={decision:'respaldada',razon:'Razón.',citas:['frase. Otra','Sin enlace.']};
 assert.equal(bookVerdict(packet,r),'respaldada');
 for(const citas of [[],['Sin enlace.'],['Otra más.','inventada'],['frase. Otra más. El fin. Sin']])assert.equal(bookVerdict(packet,{...r,citas}),'invalid');
 assert.deepEqual(JSON.parse(bookPrompt(packet,'nota')[1].content),{versiculo:packet.focus,LPF:rows,nota:'nota'});
});

import {bookPackets} from './explanation.mjs';
import {openSources} from './sources.mjs';
test('Filemón supplies the same LPF participant evidence to both roles and verifies the 18–19 join',async t=>{
 const sources=await openSources();
 t.after(()=>sources.close());
 const packets=bookPackets(await sources.get('filemon'));
 assert.equal(packets.length,25);
 for(const p of packets){
  const [writer,reviewer]=[undefined,'Una nota.'].map(note=>JSON.parse(bookPrompt(p,note)[1].content));
  assert.deepEqual(writer.LPF,reviewer.LPF);
  assert.equal(writer.nota,undefined);
  assert.ok(p.rows.some(r=>r.ref===p.focus));
  for(const ref of ['1:1','1:2','1:9','1:10','1:19'])assert.ok(p.rows.some(r=>r.ref===ref));
  assert.equal(new Set(p.rows.map(r=>r.ref)).size,p.rows.length);
 }
 assert.ok(citationRefs(packets[14].rows,'Yo, Pablo').includes('1:19'));
 const p=packets[17],quote=p.rows.find(v=>v.ref==='1:18').text+' '+p.rows.find(v=>v.ref==='1:19').text.split(', para')[0];
 assert.deepEqual(citationRefs(p.rows,quote),['1:18','1:19']);
 assert.equal(bookVerdict(p,{decision:'respaldada',razon:'Prueba.',citas:[quote]}),'respaldada');
 assert.equal(bookVerdict(p,{decision:'respaldada',razon:'Prueba.',citas:['Yo, Pablo']}),'invalid');
});
