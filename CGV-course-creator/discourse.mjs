// Read only the ordered LPF and, independently, eligible native observations.
const rules = {
  inference:'por lo tanto|por tanto|por eso|así que|por consiguiente',
  contrast:'sin embargo|pero|sino|más bien|en cambio',
  concession:'aunque|a pesar de que', condition:'a menos que|si',
  reason:'porque|pues|ya que|puesto que',
  aim:'para que|a fin de que|con el fin de que',
  ambiguous:'para no(?= \\p{L}+r(?:me|te|le|les|nos|lo|la|los|las|se)?(?!\\p{L}))',
  appeal:'(?:te |les |os )?(?:ruego|exhorto|suplico|pido|rogamos|pedimos|exhortamos)',
  uncertainty:'quizá|quizás|tal vez|acaso', wish:'ojalá|espero que|deseaba|deseo que',
  time:'al mismo tiempo|antes|ahora|después|entonces|mientras|luego',
  speech:'respondió|respondieron|dijo|dijeron|preguntó|contestó',
  qualification:'es decir|esto es|no solamente|no solo|ya no|incluso más',
};
const pattern=new RegExp('(?<![\\p{L}\\p{M}])(?:'+Object.entries(rules).map(([k,v])=>'(?<'+k+'>'+v+')').join('|')+')(?![\\p{L}\\p{M}])','giu');
const skip=new Set('para pero como pues también nosotros vosotros ustedes ellos ellas nuestro nuestra nuestros nuestras vuestra vuestro tiene tienen este estos esta estas esto aquel aquella sobre entre hacia antes después mismo misma ahora todo todos toda todas siempre cuando quien quienes donde porque nada algo otro otra otros otras cada mucho mucha tanto medio parte solo sido fuera será sino cual hasta entonces aunque mientras desde aquí'.split(' '));
function scan(text){
  const hits=[...text.matchAll(pattern)].map(m=>({
    kind:Object.keys(m.groups).find(k=>m.groups[k]!==undefined),start:m.index,end:m.index+m[0].length,text:m[0]
  }));
  for(const m of text.matchAll(/¿[^?]*\??/gu))hits.push({kind:'question',start:m.index,end:m.index+m[0].length,text:m[0]});
  return hits.sort((a,b)=>a.start-b.start);
}
function boundary(prev,row){
  const split=[],join=[];
  if(!prev)return {split,join};
  if(/[,;:]$/u.test(prev.text.trim()))join.push('La puntuación LPF deja abierta la línea anterior.');
  if(/^\s*\p{Ll}/u.test(row.text))join.push('El versículo comienza con minúscula.');
  const lead=row.cues.find(c=>c.start<5);
  if(lead && ['inference','contrast','reason','concession','aim','qualification'].includes(lead.kind))
    join.push('«'+lead.text+'» invita a buscar su apoyo en lo anterior.');
  if(lead && ['inference','contrast','speech','appeal','question','time'].includes(lead.kind))
    split.push('«'+lead.text+'» puede abrir un nuevo movimiento.');
  return {split,join};
}
function nativeIndex(a){
  const index=new Map();
  if(!a)return index;
  const tokens=new Map(a.tokens.map(t=>[t.id,t]));
  for(const o of a.observations){
    if(!o.lpfRef)continue;
    if(!index.has(o.lpfRef))index.set(o.lpfRef,[]);
    const t=tokens.get(o.head);
    const limited=!!(o.withheld||o.relationWithheld||!t||t.attrs.class!=='verb'||t.withheld||t.excluded.length);
    index.get(o.lpfRef).push({id:o.id,ref:o.ref,limited,unresolved:o.unresolvedSlots,
      ...(!limited?{form:t.form,lemma:t.lemma,mood:t.attrs.mood,person:t.attrs.person,number:t.attrs.number,
        relation:o.relationType,parent:o.parent}: {})});
  }
  return index;
}
export function discourse(verses,a=null){
  if(!verses.length)throw Error('Falta el texto LPF.');
  const native=nativeIndex(a),rows=[],last=new Map(),positions=new Map(),chains=new Map();
  let prior=[0,0];
  for(const {ref,text} of verses){
    const [ch,v]=ref.split(':').map(Number);
    if(!/^\d+:\d+$/.test(ref)||ch<1||v<1||ch<prior[0]||ch===prior[0]&&v<=prior[1]||!text.trim())throw Error('Orden o texto LPF inválido.');
    prior=[ch,v];
    const row={ref,text,cues:scan(text),native:native.get(ref)??[],back:[],later:[]};
    row.boundary=boundary(rows.at(-1),row);
    positions.set(ref,rows.length);
    const terms=new Map();
    for(const m of text.matchAll(/[\p{L}\p{M}]+/gu)){
      const key=m[0].normalize('NFC').toLowerCase();
      if(key.length>=4&&!skip.has(key)&&!terms.has(key))terms.set(key,{word:m[0],start:m.index});
    }
    for(const g of row.native)if(g.lemma&&!terms.has('gr:'+g.lemma))terms.set('gr:'+g.lemma,{word:g.form,id:g.id,lemma:g.lemma});
    for(const [key,term] of terms){
      const earlier=last.get(key);
      if(earlier){
        row.back.push({ref:earlier.ref,then:earlier.term,now:term});
        if(!chains.has(key))chains.set(key,[earlier.ref]);
        chains.get(key).push(ref);
      }
      last.set(key,{term,ref});
    }
    rows.push(row);
  }
  // Only this second pass may see later material.
  for(const r of rows)for(const edge of r.back)rows[positions.get(edge.ref)].later.push({...edge,ref:r.ref});
  const aims=[],requests=[],returns=[],moves=[];
  // Keep both sides of a turn. These are proposals, never headings.
  const add=(kind,left,right,note)=>moves.push({kind,left,right,note});
  for(const [i,r] of rows.entries()){
    const prev=rows[i-1],has=k=>r.cues.some(c=>c.kind===k);
    const here={ref:r.ref,start:0,end:r.text.length};
    const before=prev&&{ref:prev.ref,start:0,end:prev.text.length};
    const turn=r.cues.find(c=>c.kind==='contrast'&&c.start>0&&r.text.slice(0,c.start).trim());
    if(prev&&r.cues.some(c=>c.text.toLowerCase()==='si')&&prev.cues.some(c=>c.text.toLowerCase()==='si'))
      add('parallel',before,here,'Se vuelve a plantear un caso con «si». Compara lo que se supone en cada uno y lo que sigue.');
    if(turn)add('contrast',{...here,end:turn.start},{...here,start:turn.start},
      has('time')?'Compara los momentos que se distinguen aquí.':'La segunda expresión invita a precisar en qué cambia la primera.');
    const cond=r.cues.find(c=>c.kind==='condition'&&c.text.toLowerCase()==='si');
    const comma=cond?r.text.indexOf(',',cond.end):-1;
    if(cond&&/^(?:(?:pero|y|pues|porque|por tanto|por eso|ahora bien)[, ]*)?$/iu.test(r.text.slice(0,cond.start).trim())&&comma>0&&r.text.slice(comma+1).trim()&&!/[.?!]/.test(r.text.slice(cond.start,comma)))
      add('condition',{...here,start:cond.start,end:comma},{...here,start:comma+1},
        'Si aquí se plantea una condición, ¿qué se pide o afirma en ese caso?');
    if(prev&&prev.cues.some(c=>c.kind==='concession')&&/[,;:]$/.test(prev.text.trim())&&(has('contrast')||has('appeal')))
      add('concession',before,here,'Lo que se concede en la primera línea prepara el giro de la segunda. Lee las dos juntas.');
    if(prev&&prev.cues.some(c=>c.kind==='appeal')&&has('appeal'))
      add('appeal',before,here,'La petición vuelve a formularse. ¿Qué se nombra ahora que antes quedaba por precisar?');
    if(prev&&prev.cues.some(c=>c.kind==='question')&&has('speech'))
      add('dialogue',before,here,'Después de la pregunta aparece una intervención. Comprueba quién habla y si responde a la pregunta.');
    if(prev&&has('aim')&&prev.cues.some(c=>c.kind==='aim'))
      add('aim',before,here,has('uncertainty')?'La posibilidad que se plantea aquí debe conservar su grado de duda.':'Compara qué acción precede a cada finalidad posible y qué se espera en cada caso.');
    for(const edge of r.back){
      if(edge.now.id||!has('inference')&&!has('wish')&&!has('appeal'))continue;
      const first=rows[positions.get(edge.ref)];
      const suffix=r.text.slice(edge.now.start+edge.now.word.length).match(/^\s+como\s+[^,;.!?]+/iu)?.[0].trim();
      const prior=first.text.slice(edge.then.start+edge.then.word.length);
      const note=suffix&&!/^\s+como\s/iu.test(prior)
        ?'Al repetir «'+edge.now.word+'» se añade una comparación, «'+suffix+'».'
        :'Vuelve «'+edge.now.word+'». ¿Qué aporta su nuevo contexto?';
      add('return',{ref:first.ref,start:0,end:first.text.length},here,note);
    }
  }
  for(const r of rows){
    if(r.cues.some(c=>c.kind==='aim'))aims.push(r.ref);
    if(r.cues.some(c=>c.kind==='appeal')||r.native.some(g=>g.mood==='imperative'))requests.push(r.ref);
    if(r.cues.some(c=>c.kind==='inference'))returns.push(r.ref);
  }
  const opening=rows[0].ref,closing=rows.at(-1).ref;
  const sharedEndpoints=[...chains].filter(([,refs])=>refs[0]===opening&&refs.at(-1)===closing).map(([key])=>key);
  return {method:'discourse/1',release:'NOT_RELEASED',grammarTransfer:false,rows,aims,requests,returns,sharedEndpoints,
    moves,chains:[...chains],telos:null,review:'independent-reading-required'};
}
export async function readDiscourse(item){
  const {report:r}=item;
  const verses=r.chapters.flatMap(ch=>item.chapter(ch).map(v=>({ref:ch+':'+v.verse,text:v.text})));
  const a=await item.grammar();
  if(verses.length!==r.verses||a&&(a.book!==r.book.id||a.revision!==r.revision||a.verses.length!==verses.length||
    a.verses.some((v,i)=>v.ref!==verses[i].ref||v.text!==verses[i].text)))throw Error('Fuentes incompatibles.');
  return {...discourse(verses,a),book:r.book.id,revision:r.revision,lpf:r.hashes.LPF,
    witness:a?{basis:a.basis,verification:a.verificationSha256,summary:a.summary,attribution:a.attribution,license:a.license}:null};
}
