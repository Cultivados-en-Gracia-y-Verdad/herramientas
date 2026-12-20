import {directed,roles,roleLabel} from './relations.js';
import {featureName} from './features.js';
const names={
 finite:'Verbo personal',participle:'Participio',infinitive:'Infinitivo',elided:'Elipsis verbal',verbless:'Construcción sin verbo',
 active:'voz activa',middle:'voz media',passive:'voz pasiva',present:'presente',future:'futuro',aorist:'aoristo',imperfect:'imperfecto',perfect:'perfecto',
 indicative:'indicativo',imperative:'imperativo',subjunctive:'subjuntivo',optative:'optativo',first:'1.ª persona',second:'2.ª persona',third:'3.ª persona',
 masculine:'masculino',feminine:'femenino',neuter:'neutro',singular:'singular',plural:'plural',genitive:'genitivo',dative:'dativo',accusative:'acusativo',nominative:'nominativo',vocative:'vocativo',
 noun:'sustantivo',pron:'pronombre',verb:'verbo',det:'determinante',conj:'conjunción',adj:'adjetivo',adv:'adverbio',prep:'preposición',ptcl:'partícula',
 ...featureName,person:'persona',
 condition:'Condición',relative:'Relativa',purposeOrContent:'Subordinada de posible finalidad o contenido',reason:'Posible razón',content:'Contenido',
 embedded:'Construcción incluida en otra',mainCandidate:'Posible oración principal',unresolved:'Relación por determinar',subordinate:'Subordinada',apposition:'Aposición'
};
export function grammarView(a,vs,esc,inline=false){
 const ref=a.verses.find(v=>v.ref==='1:'+vs)?.ref??'1:1';
 const n=Number(ref.split(':')[1]),s=a.summary;
 const index=data=>new Map(data.map(x=>[x.id,x]));
 const w=index(a.tokens),u=index(a.units),obs=index(a.observations),groups=index(a.groups);
 const url=r=>(inline?'#filemon/observaciones/':'#filemon/gramatica/')+r.replace(':','/');
 const link=(r,label)=>'<a href="'+esc(url(r))+'">'+esc(label??r)+'</a>';
 const label=k=>esc(names[k]??k);
 const greek=ids=>'<span lang="grc">'+ids.map(id=>esc(w.get(id).form)).join(' ')+'</span>';
 const spanish=ids=>ids.map(id=>'<i>«'+esc(u.get(id).text)+'»</i>').join(' · ');
 const morph=t=>['class','tense','voice','mood','person','number','gender','case'].map(k=>t.attrs[k]).filter(Boolean).map(label).join(' · ');
 const refs=items=>items.map(x=>x.id?link(w.get(x.id).ref,w.get(x.id).form+' '+w.get(x.id).ref):'Referencia sin resolver').join(', ');
 const checks=items=>items.map(c=>label(c.feature)+(c.match?' coincide':' difiere')).join(', ');
 const origin=o=>(o.head?greek([o.head]):label(o.kind))+' '+(o.ref===ref?esc(ref):link(o.ref));
 const here=a.observations.filter(o=>o.ref===ref);
 const across=a.observations.filter(o=>o.ref!==ref&&o.nativeRefs.includes(ref));
 const words=a.tokens.filter(t=>t.ref===ref);
 const pairs=a.agreement.filter(p=>[p.left,p.right].some(id=>w.get(id).ref===ref));
 const gaps=a.units.filter(x=>x.ref===ref&&x.coverage!=='full');
 function card(o){
   const t=w.get(o.head),parent=obs.get(o.parent);
   const parts=o.parts.filter(p=>p.id!==o.head);
   const anchors=t?.units??[];
   const role=roles[o.relation];
   return `<article class="panel gram-card" id="obs-${esc(o.id)}">
    <div class="eyebrow">${label(o.kind)} · SBLGNT ${esc(o.ref)}</div>
    <h3>${t?(anchors.length?spanish(anchors)+' · ':'')+greek([t.id]):greek(groups.get(o.id).terminals)}</h3>
    ${t?`<p>${morph(t)}</p>${t.excluded.length?'<b class="warn">Dato excluido · '+t.excluded.map(label).join(', ')+'</b>':''}
     ${!anchors.length?'<p class="warn">Sin vínculo LPF completo para este verbo.</p>':''}`:'<p>El grupo griego no tiene verbo escrito. No se suple ninguno.</p>'}
    <div class="gram-rel"><b>${label(o.relationType)}</b>${o.markers.length?' · '+o.markers.map(id=>[spanish(w.get(id).units),greek([id])].filter(Boolean).join(' ')).join(' · '):''}
    ${parent?'<p>'+directed(origin(o)+(role?' · '+esc(role.toLowerCase()):''),origin(parent))+'</p>':''}
    ${o.peers.length?'<p>En coordinación con '+o.peers.map(id=>origin(obs.get(id))).join(', ')+'</p>':''}
    ${o.children.length?'<p>Incluye '+o.children.map(id=>origin(obs.get(id))).join(', ')+'</p>':''}</div>
    ${o.subject==='expressed'?'<p><b>Sujeto expreso</b> · '+greek(o.parts.find(p=>p.role==='s').terminals)+'</p>':o.subjectRefs.length?'<p><b>Posible sujeto según MACULA</b> · '+refs(o.subjectRefs)+'</p>':'<p>Sin sujeto identificado en este grupo.</p>'}
    ${t?.attrs.voice==='passive'?'<p>La voz pasiva por sí sola no identifica a quien realiza la acción.</p>':''}
    ${o.unresolvedSlots.length?'<p class="warn">MACULA no identifica un participante ('+esc(o.unresolvedSlots.join(', '))+'). Su identidad queda abierta.</p>':''}
    ${o.relationWithheld?'<p class="warn">Solo evidencia griega. Hay límites en este grupo o en su conexión.</p>':''}
    <details><summary>Componentes y evidencia · ${esc(o.id)}</summary>
    <p class="muted">Funciones del grupo griego. Cada enlace español corresponde a una unidad léxica y puede incluir otras palabras.</p>
    ${parts.map(p=>'<p><b>'+esc(roleLabel(p,w,groups)??({v:'Verbo',vc:'Verbo copulativo'})[p.role]??'Componente')+'</b> · '+greek(p.terminals)+'</p>').join('')}
    ${o.agreement.length?'<p>Sujeto y verbo · '+checks(o.agreement)+'</p>':''}
    <p class="muted">Grupo ${esc(o.id)}${o.parent?' · Dependencia '+directed(esc(o.id),esc(o.parent)):''}${o.bridge.length?' · Grupos intermedios '+esc(o.bridge.join(', ')):''}</p></details>
   </article>`;
 }
 const evidence=`   ${here.map(card).join('')}
   ${across.length?'<p>Grupos que abarcan este versículo y tienen su inicio o verbo en otro · '+across.map(origin).join(', ')+'</p>':''}
   <details class="panel gram-card"><summary>Palabras y concordancia · ${words.length} formas griegas</summary>
   ${pairs.map(p=>'<p>'+greek([p.left,p.right])+' · '+checks(p.checks)+(p.withheld?' · con límites':'')+'</p>').join('')}
   ${words.map(t=>{
    const repeat=a.repetitions.find(([l])=>l===t.lemma)?.[1];
    return '<div class="gram-word"><b>'+greek([t.id])+'</b> · '+esc(t.lemma)+' · '+esc(t.id)+' '+spanish(t.units)+'<p>'+morph(t)+'</p>'+
    (t.excluded.length?'<b class="warn">Dato excluido · '+t.excluded.map(label).join(', ')+'</b>':'')+
    (inline&&t.frame.length?'<p>Participantes señalados por MACULA · '+t.frame.map(f=>esc(f.slot)+' '+refs(f.refs)+(f.status==='unresolved'?' (sin identificar)':'')).join(' · ')+'</p>':'')+
    (inline&&t.withheld?'<p class="warn">Evidencia restringida</p>':'')+
    (t.referents.length?'<p>Posible referente · '+refs(t.referents)+'</p>':'')+
    (repeat?'<p>Lema en la carta · '+repeat.length+' usos · '+[...new Set(repeat.map(id=>w.get(id).ref))].map(r=>link(r)).join(', ')+'</p>':'')+'</div>';
   }).join('')}</details>
`;
 if(inline)return `<div class="grammar">${evidence}</div>`;
 return `<section class="grammar">
   <div class="toolbar"><h2>Observaciones gramaticales</h2>
   <div class="gram-nav">${n>1?link('1:'+(n-1),'← Anterior'):''}
   <select id="verseNav" aria-label="Versículo">${a.verses.map((v,i)=>'<option value="'+(i+1)+'" '+(v.ref===ref?'selected':'')+'>Filemón '+esc(v.ref)+'</option>').join('')}</select>
   ${n<s.verses?link('1:'+(n+1),'Siguiente →'):''}</div></div>
   <p class="gram-verse"><b>Filemón ${esc(ref)} · LPF</b><br><i>«${esc(a.verses[n-1].text).replace(/\*([^*]+)\*/g,'<span>$1</span>')}»</i></p>
   <p class="muted">Lectura provisional del griego SBLGNT. La alineación léxica no confirma la sintaxis de la LPF ni del TR1894.</p>
   ${gaps.length?'<p class="warn"><a href="#filemon/conexiones">Vínculos LPF incompletos</a> · '+spanish(gaps.map(g=>g.id))+'</p>':''}
   ${evidence}
   <details class="panel gram-card"><summary>Alcance del piloto · ${s.verses} versículos</summary>
   <p>${s.forms} formas griegas · ${s.finite} verbos personales · ${s.participle} participios · ${s.infinitive} infinitivos · ${s.elided} elipsis · ${s.verbless} construcciones sin verbo.</p>
   <p>${s.incomplete} de ${s.units} unidades LPF con conexión incompleta. ${s.excluded} rasgos excluidos. ${s.withheld} de ${a.observations.length} grupos observados tienen restricciones propias.</p>
   <p>El tiempo verbal describe la forma griega. La cronología, los agentes y el desarrollo del argumento requieren lectura contextual. Las relaciones propuestas siguen la agrupación de MACULA y quedan pendientes de revisión.</p>
   <p>${esc(a.attribution)} · ${esc(a.license)}</p></details></section>`;
}
