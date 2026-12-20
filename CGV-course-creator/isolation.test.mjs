import test from 'node:test';
import assert from 'node:assert/strict';
import {generateKeyPairSync,sign} from 'node:crypto';
import {independentControls,verifyAuthority} from './verification-controls.mjs';
import {compare,reconcile,messagesFor,sourcePacket,bind} from './pilot-control.mjs';
import {models} from './local-model.mjs';
import {adopted,checkSelection} from './safeguards.mjs';

const packet={ref:'1:15',text:'Quizá, quizá siga.',notes:'SECRET',manual:'SECRET'};
const writer={texto:packet.text,reserva:'quizá'},reviewer={reserva:'quizá'};
function trace(role,result){
 return {result,trace:{role,model:models[role],scope:bind(packet),prompt:bind(messagesFor(role,packet)),
    input:bind(role),output:bind(result),denied:true,profile:'profile',engine:'engine'}};
}
test('fixed blind inputs exclude prior material, tools and candidate',()=>{
 const a=messagesFor('reviewer',packet);
 assert.deepEqual(a,messagesFor('reviewer',{...packet,candidate:writer,notes:'other'}));
 assert.ok(!JSON.stringify(a).includes('SECRET'));
 assert.deepEqual(Object.keys(JSON.parse(a[1].content)),['ref','LPF']);
 assert.throws(()=>messagesFor('other',packet));
 assert.throws(()=>sourcePacket({report:{book:{id:'filemon'},revision:'unknown'}}));
});
test('a missing qualification, changed punctuation, extra output or disagreement blocks the comparison',()=>{
 assert.deepEqual(compare(packet,writer,reviewer),[]);
 for(const change of [{reserva:'seguro'},{texto:'Quizá siga.'},{texto:packet.text+'?'},{notes:'extra'}])
   assert.ok(compare(packet,{...writer,...change},reviewer).length);
 assert.ok(compare(packet,writer,{reserva:'siga'}).length);
 assert.ok(compare(packet,writer,{...reviewer,approved:true}).length);
});
test('same-model, altered scope, missing controls and identical role inputs fail closed',()=>{
 const a=trace('writer',writer),b=trace('reviewer',reviewer);
 const pass=reconcile(packet,a,b,models);
 assert.ok(pass.technicalPass);assert.equal(pass.writing,false);assert.equal(pass.teaching,false);
 assert.throws(()=>reconcile(packet,a,a,models));
 for(const change of [{denied:false},{model:a.trace.model},{scope:'old'},{input:a.trace.input},{output:'old'},{prompt:'old'},{engine:'other'}])
    assert.throws(()=>reconcile(packet,a,{...b,trace:{...b.trace,...change}},models));
});
test('detached roles require distinct keys and identities, exact revision, decisions, order and reports',()=>{
 const roles=['producer','examiner','auditor','manager'],keys={},trust={};
 for(const actor of roles){
   const {publicKey,privateKey}=generateKeyPairSync('ed25519');
   trust[actor]={actor,pem:publicKey.export({type:'spki',format:'pem'})};keys[actor]=privateKey;
 }
 const verify=independentControls(trust);
 const scope={book:'fixture',revision:'1'.repeat(40),standard:adopted,lpf:bind('lpf'),artifact:bind('artifact'),
  inventory:bind('claims'),selection:bind('selection'),isolation:bind('runtime')};
 let challenge=verify.issue(scope);
 const chain=(reject=false)=>{
  let previous=bind([challenge,scope]);
  return roles.map((role,i)=>{
    const decision=['submitted','verified',reject?'blocked':'verified','authorized'][i],report=bind(role);
    const message=JSON.stringify(['CGV:review:1',role,role,previous,decision,report]);
    const signature=sign(null,Buffer.from(message),keys[role]).toString('hex');
    const row={role,actor:role,previous,decision,report,signature};
    previous=bind([message,signature]);return row;
  });
 };
 const approvals=chain();
 assert.equal(verify(scope,approvals).verified,false);
 assert.equal(verifyAuthority(scope,approvals).verified,false);
 assert.equal(verify(scope,chain(true),challenge).verified,false);
 assert.equal(verify(scope,approvals.slice(1),challenge).verified,false);
 assert.equal(verify(scope,approvals.toReversed(),challenge).verified,false);
 for(const key of Object.keys(scope))assert.equal(verify({...scope,[key]:bind('changed')},approvals,challenge).verified,false);
 for(const mod of [{actor:'producer'},{report:bind('new')},{signature:approvals[0].signature},{override:true}]){
   const t=structuredClone(approvals);Object.assign(t[2],mod);assert.equal(verify(scope,t,challenge).verified,false);
 }
 for(const field of ['actor','pem'])assert.throws(()=>independentControls({...trust,auditor:{...trust.auditor,[field]:trust.producer[field]}}));
 assert.ok(verify(scope,approvals,challenge).verified);
 assert.equal(verify(scope,approvals,challenge).verified,false);
 assert.equal(verify(scope,approvals,verify.issue(scope)).verified,false);
 const originalNow=Date.now;
 try{
   let now=originalNow();
   Date.now=()=>now;
   challenge=verify.issue(scope);
   const last=chain();
   now+=899999;
   assert.equal(verify(scope,last,challenge).verified,true);
   challenge=verify.issue(scope);
   const expired=chain();
   now+=900000;
   assert.equal(verify(scope,expired,challenge).verified,false);
   now-=1;
   assert.equal(verify(scope,expired,challenge).verified,false);
 }finally{Date.now=originalNow}
 assert.equal(checkSelection({reading:null},[],approvals).writing,false);
});
