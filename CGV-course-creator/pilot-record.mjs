import {readFileSync,realpathSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {bind,sourcePacket,messagesFor} from './pilot-control.mjs';
import {digest} from './safeguards.mjs';
// Pin only a reviewed historical technical record. It is never an authorization.
const receipt='d905dac24a04d501d7cf4112cd25d09a39955ea0bc7b9544ece63b1dcd2998b1';
export function pilotRecord(item){
 if(item.report.book.id!=='filemon')return null;
 try{
  const root=process.env.CGV_CURRICULUM_PATH||fileURLToPath(new URL('../../curriculo/',import.meta.url));
  const file=resolve(realpathSync(root),'12.Filemon/reports/filemon/offline-proof-v1.json');
  if(realpathSync(file)!==file)return null;
  const raw=readFileSync(file,'utf8');
  if(digest(raw)!==receipt)return null;
  const proof=JSON.parse(raw),packet=sourcePacket(item);
  const writer={texto:packet.text,reserva:'quizá'};
  if(proof.scope.sourceHash!==bind(packet)||!proof.technicalPass||!proof.omissionBlocked||
    proof.writer.prompt!==bind(messagesFor('writer',packet))||
    proof.reviewer.prompt!==bind(messagesFor('reviewer',packet))||
    ![bind(writer),bind({reserva:'quizá',texto:packet.text})].includes(proof.writer.output)||
    proof.reviewer.output!==bind({reserva:'quizá'}))return null;
  return {receipt,ref:packet.ref,profile:proof.writer.profile,writer:proof.writer.model,
    reviewer:proof.reviewer.model,scope:proof.scope.sourceHash};
 }catch{return null}
}
