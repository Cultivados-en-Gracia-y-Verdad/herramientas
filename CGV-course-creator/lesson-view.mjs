const escape=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=s=>escape(s).replace(/\*([^*]+)\*/g,'<span class="sup">$1</span>').replace(/_?«([^»]+)»_?/g,'<i>«$1»</i>');
const note=n=>typeof n==='string'?'<div class="note">'+fmt(n)+'</div>':'<div class="note">'+fmt(n.text)+n.children.map(note).join('')+'</div>';
const anchor=ref=>'v'+ref.replace(':','-');
function range(refs){
 const a=refs[0],b=refs.at(-1);
 return a===b?a:a+'–'+(a.split(':')[0]===b.split(':')[0]?b.split(':')[1]:b);
}
export function renderLesson(b,css,print=false){
 const e=escape;
 const title=e(b.title);
 const paragraphs=units=>units.map(({uid,s})=>'<p data-unit="'+e(uid)+'">'+fmt(s)+'</p>').join('');
 const toc=b.body.flatMap(v=>v.headings.filter(h=>h.level<3).map(h=>'<a class="'+(h.level===2?'indent':'')+'" href="#'+anchor(v.ref)+'-'+h.level+'"><b>'+range(h.refs)+'</b>'+e(h.title)+'</a>')).join('');
 let html='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+' · CGV · Revisión '+(b.edition||2)+'</title>'+(css?'<style>'+css+'</style>':'<link rel="stylesheet" href="/lesson.css">')+'</head><body>';
 html+='<nav><a href="#indice">Índice</a><a href="#lectura">Lectura</a><a href="#fin">Cierre</a><label><input id="reading" type="checkbox"> Solo versículos</label></nav><header><div class="eyebrow">CGV · Manual del maestro · Borrador '+(b.edition||2)+'</div><div class="book">'+title+'</div><small>La Palabra Fiel · '+range(b.body.map(v=>v.ref))+' · Para revisión</small><section class="intro"><h2>Antes de leer</h2>'+paragraphs(b.entry)+'</section><div class="intro"><h3>Cómo usar este manual</h3><p>Lea primero el versículo completo. Siga las sangrías para ver qué expresión desarrolla a cuál. En los recuadros, lea juntas las palabras señaladas y observe qué cambia. Vuelva al pasaje antes de responder a las preguntas.</p><p>Las referencias al final de las frases permiten volver al pasaje relacionado. En cada estudio de palabras, observe cómo se usa la expresión en la carta.</p></div></header>';
 html+='<main><section class="toc" id="indice"><div class="large">Recorrido de la carta</div>'+toc+'<a href="#fin">Lectura de conjunto</a></section><div id="lectura"></div>';
 for(const v of b.body){
  for(const h of v.headings){
    html+='<h'+h.level+' id="'+anchor(v.ref)+'-'+h.level+'"><span class="ref">'+title+' '+range(h.refs)+' -</span> '+e(h.title)+'</h'+h.level+'>';
  }
  html+='<h4 id="'+anchor(v.ref)+'">'+title+' '+v.ref+'</h4><p class="verse">'+fmt('«'+v.text+'»')+'</p>';
  for(const p of v.phrases){
    const q=fmt('«'+p.q+'»');
    const links=p.parallel?'<span class="cross"> ('+p.parallel.map(e).join(' · ')+')</span>':p.refs?.length?'<span class="cross"> ('+p.refs.map(x=>'<a href="#'+anchor(x)+'">'+e(x)+'</a>').join(', ')+')</span>':'';

    html+='<div class="phrase" data-phrase="'+p.id+'" style="--d:'+p.depth+'"><p>'+(p.strong&&!/^Por (eso|tanto),$/.test(p.q)?'<strong>'+q+'</strong>':q)+links+'</p>'+(p.comments||p.notes).map(note).join('')+'</div>';
  }
  if(v.terms.length){
    html+='<aside class="lex"><div class="eyebrow">'+v.ref+' · Palabras del pasaje</div>';
    for(const t of v.terms){
      const label=fmt('«'+t.es+'»');
      html+='<article><div class="term">'+label+'</div>'+(t.usage||[]).map(line=>'<p>'+fmt(line)+'</p>').join('')+'</article>';
    }

    html+='</aside>';
  }
  if(v.compare.length)html+='<aside class="study"><div class="eyebrow">Lea estas expresiones juntas</div>'+(v.guide?'<p class="ask">'+fmt(v.guide[0])+'</p>':'')+v.compare.map(x=>'<div class="pair"><a href="#'+anchor(x.ref)+'">'+x.ref+'</a><span>'+fmt('«'+x.phrase+'»')+'</span></div>').join('')+(v.guide?v.guide.slice(1).map(line=>'<p class="why">'+fmt(line)+'</p>').join(''):'')+'</aside>';
  if(v.after?.length){
   const h=v.headings.concat(b.body.flatMap(x=>x.headings)).filter(x=>x.refs.at(-1)===v.ref).sort((a,z)=>z.level-a.level)[0];
   html+='<section class="recap"><div class="eyebrow">'+title+' '+range(h.refs)+' · En síntesis</div>'+paragraphs(v.after)+'</section>';
  }
 }
 if(!css)html=html.replace(/style="--d:(\d+)"/g,'data-depth="$1"');
 const page=html+'<section class="closing" id="fin"><div class="large">'+title+' '+range(b.body.map(v=>v.ref))+' - Lectura de conjunto</div>'+paragraphs(b.end)+'</section><footer>Edición en revisión · Sin autorización de publicación<br>LPF · cgv-data '+e(b.review.source.slice(0,12))+'</footer></main></body></html>';
 if(/[\p{Script=Greek}]|SBLGNT|MorphGNT/iu.test(page))throw Error('No hay morfología TR1894 autorizada para esta edición.');
 return page;
}
