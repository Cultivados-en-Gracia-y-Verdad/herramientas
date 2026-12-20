// Read-only diagram convention. Only the first endpoint bears a directional role.
// Pair labels describe both endpoints, and containment paths are not dependencies.
export const directed=(origin,target)=>origin+' → '+target;
export const roles={s:'Sujeto',o:'Objeto o contenido',io:'Objeto indirecto',o2:'Segundo complemento',adv:'Modificador',p:'Predicado',aux:'Auxiliar'};
export function roleLabel(part,words,groups){
 const [marker,object]=part.terminals.map(id=>words.get(id));
 if(part.role==='adv'&&part.terminals.length===2&&groups.get(part.id)?.rule==='sub-CL'&&
    marker?.lemma==='ὡς'&&object?.attrs.class==='pron'&&object.attrs.type==='personal')return 'Comparación';
 return roles[part.role];
}
export function referenceLinks(token){
 const links=[];
 for(const ref of token.subjectRefs){
   if(ref.id&&ref.id!==token.id)links.push({from:ref.id,to:token.id,label:'Posible sujeto',kind:'subject'});
 }
 for(const ref of token.referents){
   if(ref.id&&ref.id!==token.id)links.push({from:token.id,to:ref.id,label:'Expresión con posible referente',kind:'referent'});
 }
 return links;
}
