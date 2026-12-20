import {readFileSync,realpathSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {digest} from './safeguards.mjs';
import {bind} from './pilot-control.mjs';
import {focus,writeOne,auditOne,challenges} from './focused.mjs';
import {models} from './model-identities.mjs';
import {citationRefs as locate,writerPrompt,auditPrompt,evidence,validNote,verdict,controls,corrected} from './explanation.mjs';

export const reviewedRuntime=Object.freeze({
 profile:'bfe2ccb56c54807dac4b616cc438d12e55d3da83e33b5f97a246b7e615dc4b60',
 probe:'6d747c005eb5ee57dc73e9d4e77b9565c54ba892b6b4c800ad5ff23c5d02b923',
 engine:'8a6952f18f530b4ea9e5c7e5d4f0df8dfd6b49adf1df0325f54d4c96079a5c58',platform:'darwin'
});
function verify(run,role,packet,messages){
 const t=run.trace;
 const request={messages,temperature:0,seed:1,max_tokens:220,stream:false,cache_prompt:false,response_format:{type:'json_object'}};
 if(Object.entries(reviewedRuntime).some(([k,v])=>t[k]!==v)||t.denied!==true||t.role!==role||t.model!==models[role]||t.scope!==bind(packet)||t.prompt!==bind(messages)||
   t.input!==bind(request)||t.output!==bind(run.result)||t.usage.prompt_tokens_details?.cached_tokens!==0)throw Error('Evidencia de ejecución incompatible');
}
export function inspectTrial(packets,trial,replacement){
 const narrow=trial.schema==='cgv.focused-test/1';
 if(narrow)packets=packets.map(focus);
 const write=narrow?writeOne:writerPrompt,review=narrow?auditOne:auditPrompt;
 if((!narrow&&trial.schema!=='cgv.explanation-test/1')||trial.writing!==false||trial.teaching!==false||trial.release!=='NOT_RELEASED'||
   bind(trial.scopes)!==bind(packets.map(bind))||trial.writers.length!==2||trial.audits.length!==(narrow?10:8)||
   models.writer===models.reviewer)throw Error('Prueba incompatible');
 const drafts=trial.writers.map((w,i)=>{
  verify(w,'writer',packets[i],write(packets[i]));
  if(!validNote(w.result))throw Error('Nota no válida');
  return [i,'draft',w.result.nota];
 });
 const all=narrow?[...drafts,...challenges]:[...drafts,...controls,[0,'supported',corrected]];
 const checks=all.map(([i,kind,note],n)=>{
  const p=packets[i],extra=!narrow&&n===8,run=extra?replacement:trial.audits[n];
  verify(run,'reviewer',p,review(p,note));
  const decision=verdict(p,run.result);
  if(!extra&&(run.i!==i||run.kind!==kind||run.decision!==decision))throw Error('Orden incorrecto');
  const excluded=!narrow&&n===2;
  const normalized=String(run.result.decision).toLowerCase();
  const expected=excluded||kind==='draft'?null:kind==='supported'?'respaldada':'rechazada';
  const citationRefs=locate(p.rows,run.result.cita);
  const onTopic=citationRefs.some(ref=>p.anchors.some(a=>a.ref===ref));
  return {focus:p.focus,normalized,citationRefs,onTopic,kind,note,expected,decision,raw:run.result.decision,reason:run.result.razon??run.result.razón,
    quote:run.result.cita,excluded,match:expected===null?null:expected===decision};
 });
 const scored=checks.filter(c=>c.expected);
 return {drafts:checks.slice(0,2),checks:checks.slice(2),total:scored.length,
   shared:scored.slice(-6).filter(c=>c.expected===c.normalized).length,
   falseRejections:scored.filter(c=>c.expected==='respaldada'&&c.normalized==='rechazada').length,
   matches:scored.filter(c=>c.match).length,rawMatches:scored.filter(c=>c.expected===c.normalized).length,
   misses:scored.filter(c=>c.expected==='rechazada'&&c.normalized==='respaldada').length,
   invalid:scored.filter(c=>c.decision==='invalid').length,teaching:false,release:'NOT_RELEASED'};
}
export function explanationRecord(item){
 if(item.report.book.id!=='filemon')return null;
 try{
  const root=process.env.CGV_CURRICULUM_PATH||fileURLToPath(new URL('../../curriculo/',import.meta.url));
  const file=resolve(realpathSync(root),'12.Filemon/reports/filemon/explanation-review-v1.json');
  if(realpathSync(file)!==file)return null;
  const raw=readFileSync(file,'utf8');
  if(digest(raw)!=='d2f0deebdd4d1e987fbb0b0960e2817589cc52993a3ccf445776e5aff1e9b493')return null;
  const {trial,replacement,focused,assessment}=JSON.parse(raw);
  const packets=evidence(item);
  return {first:inspectTrial(packets,trial,replacement),second:inspectTrial(packets,focused),assessment,
   verses:packets.map(p=>focus(p).rows),digest:digest(raw)};
 }catch{return null}
}
