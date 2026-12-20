// Independent authority is supplied by the trusted host, never by a course file.
// Signature validation is evidence only and cannot change Manager state.
import {createPublicKey,verify,createHash,randomBytes} from 'node:crypto';
const bind=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const roles=['producer','examiner','auditor','manager'];
const hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const fields=(o,keys)=>o&&Object.getPrototypeOf(o)===Object.prototype&&
  Object.keys(o).sort().join(',')===[...keys].sort().join(',');
export function independentControls(trust){
 const keys=new Map(),fingerprints=new Set(),people=new Set();
 if(trust!==null){
  for(const role of roles){
   const {actor,pem}=trust[role];
   const key=createPublicKey(pem);
   const fp=key.export({format:'der',type:'spki'}).toString('hex');
   if(key.asymmetricKeyType!=='ed25519'||fingerprints.has(fp)||typeof actor!=='string'||
      !/^[a-z0-9_-]{1,96}$/.test(actor)||people.has(actor))throw Error('Autoridades sin separación.');
   keys.set(role,{actor,key});fingerprints.add(fp);people.add(actor);
  }
 }
 const pending=new Map();
 function prune(){
  const now=Date.now();
  for(const [token,entry] of pending)if(now>=entry.expires)pending.delete(token);
 }
 function issue(scope){
  prune();
  if(!keys.size)throw Error('No hay autoridades registradas.');
  const token=randomBytes(32).toString('hex');
  pending.set(token,{scope:bind(scope),expires:Date.now()+900000});
  return token;
 }
 function check(scope,receipts,challenge){
  const fail=reason=>({verified:false,reason});
  if(keys.size!==roles.length)return fail('trust');
  if(!fields(scope,['book','revision','standard','lpf','artifact','inventory','selection','isolation'])||
     !/^[a-z0-9]+$/.test(scope.book)||!/^([a-f0-9]{40})$/.test(scope.revision)||
     !['standard','lpf','artifact','inventory','selection','isolation'].every(k=>hash(scope[k])))return fail('scope');
  if(!Array.isArray(receipts)||receipts.length!==roles.length)return fail('coverage');
  prune();
  const issued=pending.get(challenge);
  if(!issued||issued.scope!==bind(scope)||Date.now()>=issued.expires)return fail('challenge');
  let previous=bind([challenge,scope]);
  for(const [i,role] of roles.entries()){
   const {actor,key}=keys.get(role),item=receipts[i];
   if(!fields(item,['role','actor','previous','decision','report','signature'])||
      item.role!==role||item.actor!==actor||item.previous!==previous||!hash(item.report)||
      item.decision!==['submitted','verified','verified','authorized'][i]||
      typeof item.signature!=='string'||!/^[a-f0-9]{128}$/.test(item.signature))return fail(role);
   const message=JSON.stringify(['CGV:review:1',role,actor,previous,item.decision,item.report]);
   if(!verify(null,Buffer.from(message),key,Buffer.from(item.signature,'hex')))return fail(role);
   previous=bind([message,item.signature]);
  }
  pending.delete(challenge);
  return {verified:true,receipt:previous};
 }
 return Object.assign(check,{issue});
}
// No independently enrolled Manager identities in this installation.
// Changing this requires deployment review. There is no enrollment API.
export const verifyAuthority=independentControls(null);
