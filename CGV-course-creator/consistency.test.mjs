import {test} from 'node:test';
import assert from 'node:assert/strict';
import {wholePrompt,reconcile,inventory,rewrite,disputed} from './consistency.mjs';
const items=['1:1','1:2'].map(ref=>({ref,LPF:'Texto '+ref,nota:'Comentario '+ref}));
const rows=items.map(v=>({focus:v.ref,decision:'respaldada',writer:{result:{nota:v.nota}}}));
const hit={notas:[{ref:'1:1',texto:'Comentario 1:1'}],evidencia:[{ref:'1:2',texto:'Texto 1:2'}],razon:'Contradicción'};
const audit={revisadas:['1:1','1:2'],hallazgos:[hit]};
test('independent book pass receives no verdicts, author identity, or edit history',()=>{
 assert.deepEqual(JSON.parse(wholePrompt(items.map(i=>({...i,history:'secret'})))[1].content),items);
 assert.equal(disputed.length,6);assert.throws(()=>rewrite({focus:'1:3'},'x'));
 const packets=items.map(v=>({focus:v.ref,rows:[{ref:v.ref,text:v.LPF}]}));
 assert.deepEqual(inventory(packets,rows),items);
 assert.throws(()=>inventory(packets,rows.slice().reverse()));
});
test('hold across notes overrides individual approval, never clears independent rejection',()=>{
 assert.deepEqual(reconcile(items,rows,audit),['1:1']);
 assert.deepEqual(reconcile(items,[rows[0],{...rows[1],decision:'invalid'}],audit),['1:1','1:2']);
 for(const change of [{revisadas:['1:1']},{revisadas:['1:2','1:1']},{hallazgos:[{...hit,notas:[]}]},{hallazgos:[{...hit,evidencia:[{ref:'1:1',texto:'Texto 1:2'}]}]}])
  assert.throws(()=>reconcile(items,rows,{...audit,...change}));
});
