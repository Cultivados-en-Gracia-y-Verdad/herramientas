import {examineHierarchy} from './hierarchy.mjs';
// Filemón-specific literary readings. Match evidence before proposing a boundary.
// The prose is editorial. Neither a verb nor a verse number decides a division.
const patterns=[
 ['saludo',/^Pablo,/,/a Filemón/, 'Pablo y Timoteo saludan a Filemón, a otros destinatarios y a la congregación en su casa.',
 'Los nombres de quienes escriben dan paso a los de quienes reciben la carta. El saludo se dirige a todos.',
 'El saludo y lo que Pablo ha oído de Filemón'],
 ['gratitud',/^Doy gracias/,/mis oraciones/, 'Pablo da gracias por Filemón y cuenta cómo su amor ha dado descanso a los santos.',
 'Después de dirigirse a varios, Pablo habla en primera persona y se dirige a uno. Lo que ha oído explica por qué lo recuerda.'],
 ['ruego',/^Por eso/,/aunque.*ordenarte/, 'Pablo prefiere rogar por amor, nombra a Onésimo y pide a Filemón que lo reciba.',
 'El enlace con lo anterior se conserva. La posibilidad de ordenar queda en suspenso hasta que Pablo dice qué prefiere hacer.',
 'El ruego de Pablo a Filemón por Onésimo'],
 ['consentimiento',/yo deseaba/,/retener/, 'Pablo explica por qué no quiso actuar sin consentimiento y plantea cómo podría Filemón tener de nuevo a Onésimo.',
 'Después de pedir que lo reciba, Pablo vuelve a lo que él mismo deseaba. Explica qué lo detuvo y distingue su deseo de la decisión de Filemón.'],
 ['recibir',/^Por tanto/,/si .*recíbelo/, 'Pablo pide que Filemón reciba a Onésimo como a él y se ofrece a pagar si hay deuda.',
 'La descripción de Onésimo como hermano desemboca en una petición. El primer caso trata de la relación con Pablo. El segundo contempla un posible perjuicio.'],
 ['descanso',/^Sí, hermano/,/da descanso/, 'Pablo pide descanso para sí y expresa confianza en lo que hará Filemón.',
 'Del compromiso de pagar pasa a lo que espera recibir de su hermano. Vuelve al descanso mencionado al principio.'],
 ['hospedaje',/^Y al mismo tiempo/,/prepara.*hospedaje/, 'Pablo pide alojamiento y explica su esperanza de volver a estar con ellos.',
 'Se añade otra petición. El objeto ya es el hospedaje de Pablo y la esperanza que expresa incluye las oraciones de varios.',
 'El hospedaje de Pablo, los saludos y la despedida'],
 ['despedida',/^Te saludan/,/Epafras/, 'Pablo transmite los saludos de sus compañeros y termina deseando gracia a todos.',
 'Ahora otros envían saludos. Tras nombrarlos, Pablo vuelve a dirigirse al conjunto de los destinatarios.']
];
// Each note traces a change in the argument. The matching expression anchors it to live LPF text.
const readings=[
 [/a Filemón/,'Filemón aparece por nombre entre los destinatarios. El saludo continúa.'],
 [/congregación/,'La lista se amplía hasta incluir a la congregación en casa de Filemón.'],
 [/para ustedes/,'El plural reúne a los destinatarios en un mismo saludo.'],
 [/mención de ti/,'Del saludo a todos pasa al recuerdo de una persona en sus oraciones.'],
 [/al oír/,'Pablo cuenta qué ha oído de Filemón. El amor y la fe dan contenido a su agradecimiento.'],
 [/para que/,'Expresa lo que espera respecto de la comunión de su fe. La frase sigue ligada a la oración y al agradecimiento.'],
 [/han recibido descanso/,'Explica la alegría y el consuelo por el amor de Filemón. Los santos han recibido descanso por medio de él.'],
 [/aunque.*ordenarte/,'La posibilidad de ordenar abre un contraste. Falta saber cómo va a dirigirse a Filemón.'],
 [/más bien te exhorto/,'Pablo opta por exhortar por amor. Todavía no ha nombrado a la persona por quien ruega.'],
 [/Te ruego por/,'La exhortación se concreta en un ruego por Onésimo, a quien Pablo llama hijo suyo.'],
 [/antes.*ahora/,'El contraste entre antes y ahora incluye a dos personas en la utilidad presente de Onésimo. Pablo cuenta que lo envió de vuelta.'],
 [/recíbelo/,'Pablo se dirige a Filemón y le pide que lo reciba. Al llamarlo sus entrañas expresa su cercanía a Onésimo.'],
 [/para que por ti/,'Pablo cuenta lo que deseaba hacer antes de enviarlo. Retenerlo habría permitido que le sirviera en sus cadenas.'],
 [/sin tu consentimiento/,'El deseo de retenerlo cede ante la decisión de no actuar sin Filemón. Pablo dice cómo quería que se hiciera el favor.'],
 [/quizá/,'Pablo plantea una posibilidad. A la separación por un tiempo contrapone tenerlo para siempre.'],
 [/más que esclavo/,'Ahora precisa en qué calidad lo tendría. Al llamarlo hermano amado incluye tanto su propia relación con él como la de Filemón.'],
 [/recíbelo como a mí/,'La condición se refiere a cómo Filemón considera a Pablo. La petición se refiere a cómo ha de recibir a Onésimo.'],
 [/si te perjudicó/,'Pablo contempla dos posibilidades bajo una misma condición y pide que el cargo recaiga sobre él. No afirma que exista una deuda.'],
 [/yo pagaré/,'Pablo respalda el ofrecimiento con su propia escritura. Al decir que no va a recordarle lo que le debe, lo menciona.'],
 [/da descanso/,'Los santos habían recibido descanso por medio de Filemón. Ahora Pablo se incluye entre quienes desean recibirlo.'],
 [/incluso más/,'La petición da paso a la confianza en la respuesta de Filemón. Queda abierto en qué consistirá ese más.'],
 [/pues espero/,'Pablo explica por qué pide alojamiento. Habla a uno de prepararlo y a varios de sus oraciones. La visita sigue siendo una esperanza.'],
 [/Te saludan/,'El saludo comienza con Epafras. La LPF usa el plural al iniciar la lista. En el griego, el verbo está en singular.'],
 [/mis colaboradores/,'Los nombres completan el saludo que comenzó en el versículo anterior.'],
 [/espíritu de ustedes/,'Como al comienzo, la gracia se dirige a varios. La carta termina sin narrar la respuesta de Filemón.']
];
const aims=[
 ['explicit',[10,12,17],'Pablo ruega por Onésimo. Al pedir que lo reciba, precisa la medida de esa acogida con una comparación consigo mismo.'],
 ['explicit',[13,14],'Pablo deseaba retener a Onésimo para que le sirviera. Explica por qué no actuó sin consentimiento. Quería que el favor naciera de la buena voluntad.'],
 ['explicit',[18,19,20],'Si hubo perjuicio o deuda, Pablo pide que se lo carguen a él. Se compromete a pagar y pide descanso para sí.'],
 ['explicit',[22],'Pablo también pide hospedaje y expresa la esperanza de estar con ellos.'],
 ['inferred',[7,9,10,14,17,20,21],'El ruego por Onésimo parece dar unidad al centro de la carta. Pablo pasa de reconocer el amor de Filemón a pedirle que reciba a Onésimo como lo recibiría a él.'],
 ['open',[14,17],'Pablo quiere que el favor sea voluntario y pide que Filemón reciba a Onésimo. No identifica expresamente el favor con el acto de recibirlo.'],
 ['open',[15,16],'Pablo conserva la posibilidad de que la separación breve dé paso a una relación duradera. No asegura que esa fuera la razón de la separación.'],
 ['open',[21,22,25],'No especifica qué más hará Filemón. Tampoco cuenta cómo respondió ni si se realizó la visita.']
];
const guard=(ok)=>{if(!ok)throw Error('La evidencia de Filemón cambió. Hace falta revisar la propuesta literaria.');};
export function development(a){
 guard(a?.book==='filemon'&&a.revision==='63f56eb7914486efbf7c9c4e7e41b43d7682c216'&&a.grammarTransfer===false&&a.release==='NOT_RELEASED'&&a.verses.length===readings.length);
 const words=new Map(a.tokens.map(t=>[t.id,t]));
 const span=(v,re)=>{const m=re.exec(v.text);guard(m);return {ref:v.ref,start:m.index,end:m.index+m[0].length};};
 const rows=a.verses.map((v,i)=>{
   guard(v.ref==='1:'+(i+1));
   const groups=a.observations.filter(o=>o.ref===v.ref);
   const spanning=a.observations.filter(o=>o.ref!==v.ref&&o.nativeRefs.includes(v.ref));
   guard(groups.length+spanning.length>0);
   return {ref:v.ref,anchor:span(v,readings[i][0]),note:readings[i][1],groups:groups.map(o=>o.id),spanning:spanning.map(o=>o.id),
    limits:groups.filter(o=>o.relationWithheld).map(o=>o.id),
    gaps:a.units.filter(u=>u.ref===v.ref&&u.coverage!=='full').map(u=>u.id),
    moves:groups.map(o=>({id:o.id,parent:o.parent,relation:o.relationType,markers:o.markers,head:o.head,mood:words.get(o.head)?.attrs.mood??null}))};
 });
 guard(rows[22].moves.some(m=>words.get(m.head)?.attrs.number==='singular'&&words.get(m.head)?.lemma==='ἀσπάζομαι'));
 const links=[];
 for(const o of a.observations){
   const p=a.observations.find(x=>x.id===o.parent);
   if(p&&p.ref!==o.ref)links.push({from:o.ref,to:p.ref,child:o.id,parent:p.id,limited:o.relationWithheld});
 }
 const echoes=[
  ['χάρις',3,25,'La gracia en el saludo vuelve en la despedida. En ambos lugares se dirige a varios.'],
  ['ἀναπαύω',7,20,'Del descanso recibido por los santos a la petición de Pablo para sí.'],
  ['παρακαλέω',9,10,'El mismo verbo griego enlaza la exhortación con el ruego que nombra a Onésimo.']
 ].map(([lemma,x,y,note])=>{
   const pair=[x,y].map(n=>a.tokens.find(t=>t.ref==='1:'+n&&t.lemma===lemma));guard(pair.every(Boolean));
   return {lemma,note,forms:pair.map(t=>({ref:t.ref,id:t.id,units:t.units}))};
 });
 // Scan all verses, including ones that do not begin proposed sections.
 const signals=[];
 for(const [i,v] of a.verses.entries()){
   for(const [kind,re] of [
    ['finalidad o contenido',/\bpara (?:que|no)\b/giu],['condición',/\bsi\b/giu],
    ['contraste',/\b(?:pero|aunque|sino|más bien)\b/giu],
    ['explicación',/\b(?:porque|pues)\b/giu],['enlace con lo anterior',/\bpor (?:eso|tanto)\b/giu],
    ['posibilidad',/quizá/giu],['petición adicional',/al mismo tiempo/giu]
   ])for(const match of v.text.matchAll(re)){
     signals.push({kind,ref:v.ref,start:match.index,end:match.index+match[0].length});
   }
   for(const move of rows[i].moves){
     if(['imperative','optative'].includes(move.mood))signals.push({ref:v.ref,kind:move.mood==='imperative'?'imperativo griego':'optativo griego',group:move.id,head:move.head,limited:rows[i].limits.includes(move.id)});
   }
 }
 const sections=[];
 for(const [key,left,right,title,why,major] of patterns){
   const matches=a.verses.filter(v=>left.test(v.text)&&right.test(v.text));guard(matches.length===1);
   const v=matches[0],start=a.verses.indexOf(v);
   guard(!sections.length?start===0:start>sections.at(-1).start);
   sections.push({key,start,title,why,major,evidence:[span(v,left),span(v,right)]});
 }
 const movements=[];
 for(const [i,section] of sections.entries()){
   const {major,start,...h2}=section;
   const slice=rows.slice(start,sections[i+1]?.start??rows.length);
   h2.refs=slice.map(r=>r.ref);
   h2.crossing=links.filter(l=>h2.refs.includes(l.from)!==h2.refs.includes(l.to));
   if(major)movements.push({title:major,refs:[],sections:[]});
   const h1=movements.at(-1);
   h1.refs.push(...h2.refs);h1.sections.push(h2);
 }
 guard(rows.flatMap(r=>r.groups).length===a.observations.length);
 const hierarchy=examineHierarchy(movements,a.verses,rows,links,echoes);
 return {schema:'cgv.development',schemaVersion:2,book:a.book,revision:a.revision,hashes:a.hashes,standardSha256:a.standardSha256,
   verificationSha256:a.verificationSha256,engine:a.engine,sourceFingerprint:a.sourceFingerprint,grammarTransfer:false,release:'NOT_RELEASED',
   status:'editorial-proposal',review:'independent-reading-required',method:'Filemón · lectura editorial vinculada a indicios LPF y observaciones griegas',
   rows,links,echoes,...hierarchy,signals,aims:aims.map(([level,ns,note])=>({level,refs:ns.map(n=>'1:'+n),note})),
   alternatives:[{ref:'1:8',note:'El enlace con lo anterior permite leer el ruego como continuación del agradecimiento. Se propone un movimiento nuevo porque Pablo pasa de hablar de Filemón a explicarle cómo va a pedirle algo.'},
    {ref:'1:13',note:'La descripción de Onésimo en 1:10–16 continúa más allá del subtítulo. La conexión griega con 1:10 tiene límites de alineación.'},
    {ref:'1:20',note:'También se puede leer 1:17–21 sin subtítulos. La petición de descanso retoma el descanso que recibieron los santos en 1:7.'},
    {ref:'1:22',note:'También podría iniciarse la despedida en 1:23. La petición de hospedaje sigue unida a la anterior, pero cambia lo que pide Pablo y reaparecen los destinatarios en plural.'}]};
}
