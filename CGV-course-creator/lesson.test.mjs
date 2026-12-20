import test from 'node:test';
import assert from 'node:assert/strict';
import {literal,manuscript,checkReview} from './lesson.mjs';
import {teachingSpans,prepareExpansion} from './lesson-tasks.mjs';
const refs=['1:1','1:2','1:3','1:4'],plan={major:[{refs}],sections:[{refs}],minor:[{refs:refs.slice(1,3)}]};
test('Optional H3 must preserve material on both sides',()=>{
 assert.deepEqual(teachingSpans(plan,{refs}).map(s=>s.refs),[['1:1'],['1:2','1:3'],['1:4']]);
 assert.throws(()=>teachingSpans({...plan,minor:[{refs:['1:2','1:4']}]},{refs}));
});
test('Expansion isolates reader and writer from notes, audits every teaching unit',async()=>{
 const calls=[];
 const x=await prepareExpansion({plan,all:refs.map(ref=>({ref,LPF:'texto',noise:'forbidden'})),notes:refs.map(r=>[r,['private note']])},async(scope,role,input)=>{
   const s=JSON.stringify(input);assert(!s.includes('forbidden'));assert.equal(s.includes('private note'),role==='audit');
   if(role==='inventory')return {result:{lectura:[{refs,relacion:'private reading'}]}};
   if(role==='audit')return {result:{revisadas:calls,hallazgos:[],omisiones:[]}};
   assert(!s.includes('private reading'));
   for(const k of scope.keys)calls.push(k+'#1',k+'#2');
   return {result:Object.fromEntries(scope.keys.map(k=>[k,['línea larga '.repeat(45),'segundo paso']]))};
 });
 assert.equal(x.release,'NOT_RELEASED');
 assert.equal(checkReview(x,['1:1','1:3','1:4']).ids.length,10);
 calls.pop();assert.equal(checkReview(x,['1:1','1:3','1:4']).missing.length,1);
 x.pieces.final=[];assert.throws(()=>checkReview(x,['1:1','1:3','1:4']));
});
test('Multiple comments keep exact phrase boundaries and verse order',()=>{
 const m='#### Libro 1:1\n_«texto»_\n- _«texto»_\n  > primero\n  > segundo';
 const go=t=>manuscript(t,[{ref:'1:1',text:'texto'}],[{ref:'1:1',parts:[{start:0,end:5,depth:0}]}]);
 assert.equal(go(m)[0].phrases[0].notes.length,2);
 assert.throws(()=>go(m.replace('texto','otro')));
 assert.throws(()=>go(m.replace('- _','  - _')));
 assert(!literal('«añadido»',['texto']));assert(!literal('«texto',['texto']));
});
import {commentTree} from './lesson.mjs';
import {renderLesson} from './lesson-view.mjs';
test('Supporting comments can be nested or return to the same phrase',()=>{
 const nodes=commentTree(['point','support','detail','second support','second point'],[0,1,2,1,0]);
 assert.equal(nodes.length,2);
 assert.equal(nodes[0].children[0].children[0].text,'detail');
 assert.equal(nodes[0].children[1].text,'second support');
 assert.throws(()=>commentTree(['a','b'],[0,2]));
});
test('Usage and comparison accompany the phrase, with trailing references and no unverified Greek',()=>{
 const v={ref:'1:1',text:'texto',headings:[],phrases:[{q:'texto',depth:0,id:'1:1:1',comments:commentTree(['a','b'],[0,1]),refs:['1:2']}],terms:[{es:'texto',code:'N-NSF',lemma:'κοινωνία',usage:['sentido','evidencia'],description:'Sustantivo largo'}],compare:[{ref:'1:1',phrase:'texto'}],guide:['¿Qué cambia?','Explicación']};
 const html=renderLesson({body:[v],title:'Libro',entry:[],end:[],review:{source:'hash'}});
 assert.match(html,/«texto»<\/i><span class="cross">.*?href="#v1-2"/);
 assert(!html.includes('N-NSF')&&!html.includes('κοινωνία'));
 assert(!html.includes('Sustantivo largo'));
 for(const part of ['sentido','evidencia','¿Qué cambia?','Explicación','class="note">a<div class="note">b'])assert(html.includes(part));
});
