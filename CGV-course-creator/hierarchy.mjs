// Filemón pilot. Examine the original units in source order, within each H1.
// Textual cues and independent Greek observations test an editorial hypothesis.
// Each proposal preserves the original division as a reviewable alternative.
export function examineHierarchy(original,verses,rows,links,echoes){
 const text=new Map(verses.map(v=>[v.ref,v.text]));
 const lookup=new Map(rows.map(r=>[r.ref,r]));
 const anchor=(section,expression)=>{
   for(const ref of section.refs){
     const match=expression.exec(text.get(ref));
     if(match)return {ref,start:match.index,end:match.index+match[0].length};
   }
 };
 const imperative=s=>s.refs.some(ref=>lookup.get(ref).moves.some(m=>m.mood==='imperative'));
 const review=[];
 function compare(left,right){
   const evidence=[];
   const cue=(s,re)=>{
     const a=anchor(s,re);
     if(a)evidence.push(a);
     return !!a;
   };
   const first=right.refs[0];
   // A renewed request with an explicit condition and a new standard of
   // comparison has priority over repetition of the earlier request.
   if(cue(right,/^Por tanto, si/) && cue(right,/recíbelo como a mí/) && imperative(right))
     return {evidence,why:'La petición de recibir a Onésimo vuelve. Ahora Pablo añade una condición y dice cómo recibirlo. Después contempla un posible perjuicio. Aquí comienza otro desarrollo del ruego.'};
   const continuation=links.find(l=>l.from===first&&left.refs.includes(l.to));
   if(continuation&&cue(left,/Te ruego por mi hijo Onésimo/)&&cue(right,/^A quien/)&&
      cue(right,/sin tu consentimiento/)&&cue(right,/quizá por esto fue separado por un tiempo, para que lo tuvieras para siempre/)&&cue(right,/un hermano amado/)){
     return {evidence,continuation,
       title:'Pablo ruega por Onésimo y explica por qué no quiso actuar sin el consentimiento de Filemón. Quizá Onésimo fue separado por un tiempo para que Filemón lo tuviera para siempre como hermano amado.',
       children:['Pablo prefiere rogar por amor y pide a Filemón que reciba a Onésimo.',
         'Pablo explica por qué no retuvo a Onésimo y propone una posible razón para la separación temporal.'],
       why:'Pablo sigue hablando de Onésimo. Después de pedir que lo reciba, vuelve a su deseo de retenerlo y explica qué lo detuvo. El cambio merece un subtítulo dentro del mismo ruego.',
       alternative:'El deseo de retener a Onésimo podría abrir una sección propia. La expresión que inicia 1:13 todavía remite a la persona presentada en 1:10.'};
   }
   const echo=echoes.find(e=>e.forms.some(f=>f.ref===first)&&e.forms.some(f=>!right.refs.includes(f.ref)&&!left.refs.includes(f.ref)));
   if(echo&&imperative(left)&&imperative(right)&&cue(left,/recíbelo como a mí/)&&cue(left,/yo pagaré/)&&
      cue(right,/^Sí, hermano/)&&cue(right,/da descanso/)&&cue(right,/Confiado en tu obediencia/)){
     return {evidence,echo:echo.forms.map(f=>f.ref),
       title:'Pablo pide que Filemón reciba a Onésimo como a él y ofrece pagar si hay deuda. Pide descanso y confía en la respuesta de Filemón.',
       children:['Pablo pide que Filemón reciba a Onésimo como a él. Si hubo perjuicio o deuda, Pablo se compromete a pagar.',
         'Pablo pide descanso para sí y confía en que Filemón hará aún más.'],
       why:'Pablo pasa de lo que él pagará a lo que espera de Filemón. Al pedir descanso retoma lo que antes dijo de los santos. La confianza en la respuesta cierra el ruego.',
       alternative:'El nuevo llamado a Filemón como hermano y la petición de descanso permiten una división más fuerte en 1:20. La confianza expresada en 1:21 favorece leerlos como cierre de la petición anterior.'};
   }
   if(cue(left,/para ustedes/)&&cue(right,/^Doy gracias/)&&cue(right,/mención de ti/))
     return {evidence,why:'El saludo se dirige a varios. Pablo pasa a dar gracias a Dios y a hablar de una persona en sus oraciones. Cada parte cumple una función propia.'};
   if(cue(left,/prepara también hospedaje/)&&cue(right,/^Te saludan/))
     return {evidence,why:'Pablo pide alojamiento y explica su esperanza de visitarlos. Cuando transmite los saludos, cambian las personas que intervienen y la función de sus palabras.'};
   return {evidence,why:'No se reunieron indicios suficientes para subordinar esta unidad. Se conserva la división anterior para revisión.'};
 }
 const movements=original.map(m=>{
   const decisions=m.sections.slice(1).map((right,i)=>{
     const left=m.sections[i],result=compare(left,right);
     const item={left:left.key,right:right.key,ref:right.refs[0],...result};
     review.push(item);
     return item;
   });
   const sections=[];
   for(let i=0;i<m.sections.length;i++){
     const left=m.sections[i],choice=decisions[i];
     if(!choice?.children){
       sections.push({...left,level:'H2',subsections:[]});
       continue;
     }
     const right=m.sections[++i],refs=[...left.refs,...right.refs];
     if(decisions[i]?.children)throw Error('Se superponen dos propuestas de agrupación.');
     sections.push({key:left.key+'-'+right.key,level:'H2',refs,title:choice.title,why:choice.why,
       evidence:choice.evidence,alternative:choice.alternative,
       crossing:links.filter(l=>refs.includes(l.from)!==refs.includes(l.to)),
       subsections:[left,right].map((h,j)=>({...h,level:'H3',title:choice.children[j],previousTitle:h.title}))});
   }
   return {...m,sections};
 });
 const previous=original.flatMap(m=>m.sections.map(s=>{
   const parent=movements.flatMap(x=>x.sections).find(h=>h.refs.includes(s.refs[0]));
   return {key:s.key,title:s.title,refs:s.refs,level:parent.subsections.length?'H3':'H2',parent:parent.key};
 }));
 return {movements,review,previous};
}
