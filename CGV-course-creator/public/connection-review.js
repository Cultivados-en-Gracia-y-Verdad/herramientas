// Review routes only. A lexical candidate never creates a source link or a syntax decision.
export const routes={
 alignment:'Revisar alineación',boundary:'Diferencia de versificación',difference:'Posible diferencia textual',
 construction:'Construcción de la traducción',tr:'Consultar gramática del TR1894',open:'Sin resolver'
};
const notes={
 alignment:'Comparar las formas y su contexto antes de proponer un cambio al alineador.',
 boundary:'Conservar ambas referencias y comprobar dónde continúa la expresión.',
 difference:'La evidencia griega publicada difiere de la expresión LPF. Comprobar las lecturas antes de atribuir la diferencia a una edición.',
 construction:'Revisar la expresión completa. Una forma griega puede corresponder a varias unidades españolas.',
 tr:'Examinar el TR1894 directamente antes de establecer la función gramatical. La forma de SBLGNT no basta.',
 open:'La evidencia disponible no permite confirmar la correspondencia.'
};
export function classify(g,r){
 const ref=g.reference.match(/\d+:\d+$/)?.[0];
 const pilot=r.book.id==='filemon'&&r.revision==='63f56eb7914486efbf7c9c4e7e41b43d7682c216';
 let ids=['open'];
 if(g.kind==='boundary'&&ref&&g.sourceVerse&&g.sourceVerse!==ref)ids=['boundary'];
 if(g.kind==='form'&&g.candidate)ids=['alignment'];
 if(g.kind==='shared')ids=['construction'];
 if(g.kind==='difference')ids=['difference'];
 if(g.kind==='lemma')ids=['open','tr'];
 if(pilot&&g.kind==='difference'&&['11:1','11:2'].includes(g.unitId))ids.push('tr');
 return ids;
}
export function reviewNote(ids){
 return ids.map(id=>'<b>'+routes[id]+'</b> · '+notes[id]).join('<br>');
}
export function matchReview(coverage,candidate,ids,status,route){
 return (!status||(status==='candidate'?candidate:coverage===status))&&(!route||ids.includes(route));
}
