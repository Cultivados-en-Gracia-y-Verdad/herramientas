// Read-only observation of a validated native tree. Ledger state and personal progress are never inputs.
const features = ['class','type','case','gender','number','person','tense','voice','mood','role','junction'];
const unique = values => [...new Set(values)];
const finite = new Set(['indicative','subjunctive','imperative','optative']);
const check = (ok,message) => { if(!ok) throw Error(message); };
export function exclusionMap(exclusions){
  const excluded=new Map();
  for(const x of exclusions){
    if(!excluded.has(x.terminal)) excluded.set(x.terminal,[]);
    excluded.get(x.terminal).push(x.unavailable);
  }
  return excluded;
}
export function claimAttributes(raw,omit){
  return Object.fromEntries(features.filter(k=>raw[k]&&!omit.includes(k)).map(k=>[k,raw[k]]));
}
export function eligible(r) {
  return r.book.id==='filemon' && r.native?.dataset==='macula-greek/SBLGNT/lowfat'
    && !r.morphologyError && r.diagnostic.status==='ready-for-review' && !!r.lexical
    && ['verified','verified-with-limits'].includes(r.verification.status)
    && r.verification.grammarTransfer===false && r.verification.approval===null;
}

export function observe(r,pub,{source,alignment}) {
  check(eligible(r) && pub.bookId===r.book.id && source.bookId===r.book.id && alignment.bookId===r.book.id
    && source.datasetVersion===r.revision && pub.manifest.sha256===r.hashes.MACULA,'Fuente incompatible con el piloto.');
  const e=pub.publication.lpfEvidence;
  const excluded=exclusionMap(r.verification.exclusions);
  const witnesses=new Map(source.witnesses.map(w=>[w.id,w]));
  const byNative=new Map(pub.tokens.map(t=>[t.readerTokenId,t.id]));
  const byUnit=new Map(e.units.map(u=>[u.unitId,u]));
  const units=[],linked=new Map();
  for(const link of alignment.links) for(const u of link.units){
    const entry=byUnit.get(u.unitId),w=witnesses.get('alignment:'+u.unitId);
    check(entry && w?.anchors.length && entry.reference===link.reference,'Unidad LPF sin anclaje.');
    const ids=u.sourceTokenIds.map(id=>byNative.get(id));
    check(ids.every(Boolean),'Identificador fuera del texto griego.');
    const unit={id:u.unitId,ref:w.references[0],start:u.charStart,end:u.charEnd,text:u.surface,
      coverage:entry.publishedCoverage,terminals:ids,canonicalIds:u.canonicalSourceTokenIds};
    units.push(unit);
    // No new connections from supplements, partial joins, token position or matching words.
    if(entry.publishedCoverage==='full' && w.usable) for(const id of ids) {
      if(!linked.has(id))linked.set(id,[]);
      linked.get(id).push(unit.id);
    }
  }
  check(units.length===byUnit.size && new Set(units.map(u=>u.id)).size===units.length,'Inventario LPF incompleto.');
  const references=s=>s?s.trim().split(/[;\s]+/).map(nativeId=>({nativeId,id:byNative.get(nativeId)??null})):[];
  const tokens=pub.tokens.map(t=>{
    const raw=e.sourceWordAttributes[t.id],omit=excluded.get(t.id)??[];
    const attrs=claimAttributes(raw,omit);
    return {id:t.id,ref:t.reference,nativeId:t.readerTokenId,form:t.surface,lemma:t.lemma,attrs,excluded:omit,
      units:linked.get(t.id)??[],withheld:omit.length>0||witnesses.get('word:'+t.readerTokenId)?.usable!==true,
      subjectRefs:references(raw.subjref),referents:references(raw.referent),
      frame:raw.frame?.split(/\s+/).map(pair=>{const [slot,value]=pair.split(':');const targets=references(value);
        return {slot,refs:targets.filter(x=>x.id),unresolved:targets.filter(x=>!x.id).map(x=>x.nativeId),
          status:targets.length&&targets.every(x=>x.id)?'resolved':'unresolved'};})??[]};
  });
  const words=new Map(tokens.map(t=>[t.id,t]));
  const parents=new Map(),groups=new Map(pub.groups.map(g=>[g.id,g]));
  for(const g of pub.groups)for(const child of g.children) parents.set(child,g.id);
  const path=id=>{
    const result=[];
    while(parents.has(id)){id=parents.get(id);result.push(id);}
    return result;
  };
  const leaves=id=>groups.get(id)?.terminalIds??[id];
  const role=id=>groups.get(id)?.labels.role??words.get(id)?.attrs.role;
  const order=new Map(tokens.map((t,i)=>[t.id,i]));
  const ordered=ids=>[...ids].sort((a,b)=>order.get(a)-order.get(b));
  const unitIndex=new Map(units.map((u,i)=>[u.id,i]));
  const unitIds=ids=>unique(ids.flatMap(id=>words.get(id).units)).sort((a,b)=>unitIndex.get(a)-unitIndex.get(b));
  const tree=pub.groups.map(g=>({
    id:g.id,parent:parents.get(g.id)??null,children:g.children,terminals:ordered(g.terminalIds),
    ...g.labels,...e.sourceGroupAttributes[g.id],withheld:witnesses.get('macula:'+g.id)?.usable!==true
  })).sort((a,b)=>order.get(a.terminals[0])-order.get(b.terminals[0]));
  const nodes=new Map(tree.map(g=>[g.id,g]));
  const verbs=tokens.filter(t=>t.attrs.class==='verb');
  const predicateGroups=new Set([...verbs.map(t=>parents.get(t.id)),...tree.filter(g=>['elided','verbless'].includes(g.predication)).map(g=>g.id)]);
  const hosts=new Map();
  for(const t of verbs){
    const id=parents.get(t.id);
    check(id&&!hosts.has(id),'Agrupación verbal no admitida. Se requiere revisión.');
    hosts.set(id,t);
  }
  const compare=(a,b,keys)=>keys.filter(k=>a.attrs[k]&&b.attrs[k]).map(k=>({feature:k,match:a.attrs[k]===b.attrs[k]}));
  const observations=[];
  for(const g of tree.filter(n=>predicateGroups.has(n.id))){
    const verb=hosts.get(g.id);
    const kind=!verb?g.predication:finite.has(verb.attrs.mood)?'finite':verb.attrs.mood;
    check(['finite','infinitive','participle','verbless','elided'].includes(kind),'Forma verbal sin clasificar.');
    const chain=path(g.id),parent=chain.find(id=>predicateGroups.has(id))??null;
    const bridge=chain.slice(0,parent?chain.indexOf(parent):chain.length).map(id=>nodes.get(id));
    const relation=[g,...bridge].find(n=>n.role)?.role??null;
    const markers=bridge.flatMap(n=>n.children.filter(id=>words.has(id)&&!role(id)&&['conj','ptcl','adv'].includes(words.get(id).attrs.class)));
    const relative=g.terminals.find(id=>words.get(id)?.attrs.type==='relative' && path(id).find(k=>predicateGroups.has(k))===g.id);
    if(relative)markers.push(relative);
    const coordinated=bridge.some(n=>n.rule==='CLaCL');
    const sub=bridge.find(n=>['sub-CL','that-VP'].includes(n.rule));
    const connector=sub?.children.map(id=>words.get(id)?.lemma).find(Boolean);
    // These labels are candidates in Greek, never automatic LPF clause decisions.
    let relationType='unresolved';
    if(sub) relationType=connector==='εἰ'?'condition':connector==='ἵνα'||connector==='ὅπως'?'purposeOrContent':
      connector==='ὅτι'&&relation==='o'?'content':connector==='γάρ'||connector==='ὅτι'&&relation==='adv'?'reason':'subordinate';
    else if(relative)relationType='relative';
    else if(g.junction==='apposition')relationType='apposition';
    else if(parent&&relation)relationType='embedded';
    else if(!parent&&kind==='finite'&&!g.role)relationType='mainCandidate';
    const parts=g.children.map(id=>({id,role:role(id)??null,terminals:ordered(leaves(id)),units:unitIds(leaves(id))}));
    const subject=parts.find(x=>x.role==='s');
    const agreement=subject?.terminals.length===1&&verb?compare(verb,words.get(subject.terminals[0]),['person','number']):[];
    const id=verb?.id??g.terminals[0];
    const anchorUnits=verb?verb.units:unitIds(g.terminals);
    const anchor=anchorUnits.length?units[unitIndex.get(anchorUnits[0])].ref:null;
    observations.push({id:g.id,kind,head:verb?.id??null,ref:words.get(id).ref,lpfRef:anchor,
      withheld:g.withheld,parts,agreement,parent,bridge:bridge.map(n=>n.id),markers:ordered(unique(markers)),relation,relationType,
      coordinated,subject:subject?'expressed':verb?.subjectRefs.length?'reference':'undetermined',
      unresolvedSlots:verb?.frame.filter(f=>f.status==='unresolved').map(f=>f.slot)??[],
      subjectRefs:verb?.subjectRefs??[],units:unitIds(g.terminals),nativeRefs:unique(g.terminals.map(k=>words.get(k).ref)),
      relationWithheld:g.withheld||bridge.some(n=>n.withheld)||!!nodes.get(parent)?.withheld});
  }
  observations.sort((a,b)=>order.get(a.head??nodes.get(a.id).terminals[0])-order.get(b.head??nodes.get(b.id).terminals[0]));
  // Compare only a directly grouped pair, never pick a head from an ambiguous phrase.
  const agreement=[];
  for(const g of tree){
    if(!['np','adjp'].includes(g.class)||g.children.length!==2)continue;
    const [a,b]=g.children.map(k=>words.get(k));
    if(!a||!b||![a,b].some(t=>['det','adj'].includes(t.attrs.class)))continue;
    const checks=compare(a,b,['case','number','gender']);
    if(checks.length)agreement.push({group:g.id,left:a.id,right:b.id,checks,withheld:g.withheld});
  }
  const repeated=new Map();
  for(const t of tokens)if(t.lemma){if(!repeated.has(t.lemma))repeated.set(t.lemma,[]);repeated.get(t.lemma).push(t.id);}
  const counts=Object.fromEntries(['finite','infinitive','participle','elided','verbless'].map(k=>[k,observations.filter(o=>o.kind===k).length]));
  for(const o of observations){
    o.children=observations.filter(c=>c.parent===o.id).map(c=>c.id);
    o.peers=o.bridge.flatMap(id=>nodes.get(id).rule==='CLaCL'?observations.filter(p=>p.id!==o.id&&p.bridge.includes(id)).map(p=>p.id):[]);
  }
  const verses=source.verses.map(v=>({ref:v.chapter+':'+v.verse,text:v.sourceText??v.text}));
  check(verbs.length===counts.finite+counts.infinitive+counts.participle && tokens.length===r.morphology &&
    observations.length===predicateGroups.size && verses.length===r.verses && verses.every(v=>units.some(u=>u.ref===v.ref)),
    'La cobertura no coincide con las fuentes.');
  return {schema:'cgv.grammar-observations',schemaVersion:1,engine:'0.1.0',book:r.book.id,revision:r.revision,
    sourceFingerprint:source.fingerprint,standardSha256:r.standardSha256,hashes:r.hashes,
    verificationSha256:r.verification.sha256,attribution:r.native.attribution,license:r.native.license,
    basis:r.native.dataset,review:'independent-reading-required',release:'NOT_RELEASED',grammarTransfer:false,
    summary:{...counts,verbs:verbs.length,verses:verses.length,units:units.length,forms:tokens.length,groups:tree.length,
      incomplete:units.filter(u=>u.coverage!=='full').length,excluded:r.verification.exclusions.length,
      withheld:observations.filter(o=>o.withheld).length},
    verses,units,tokens,groups:tree,observations,agreement,repetitions:[...repeated].filter(([,ids])=>ids.length>1),
    limits:source.dataLimitations};
}

// Derived index only. Reopen the pinned source to resolve text or inspect syntax.
export function observationIndex(a){
  const {verses,units,tokens,groups,repetitions,limits,...metadata}=a;
  return {...metadata,forms:tokens.map(({id,attrs,excluded,units,withheld,subjectRefs,referents})=>
    ({id,attrs,excluded,units,withheld,subjectRefs,referents})),
    repeatedForms:repetitions.map(([,ids])=>ids),incompleteUnits:units.filter(u=>u.coverage!=='full').map(u=>u.id)};
}
