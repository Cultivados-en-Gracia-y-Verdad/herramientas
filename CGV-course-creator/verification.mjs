import {featureName} from './public/features.js';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const digest = s => typeof s==='string' && /^[a-f0-9]{64}$/.test(s);
const revision = s => typeof s==='string' && /^[a-f0-9]{40}$/.test(s);
const failure = status => ({status, exclusions:[]});

// This is a lexical verification attestation only. Never promote a source witness or a release.
export function validateVerification(record, {book,advisorySha,manifestSha,lexical,terminals}) {
  if (!record || record.schema!=='macula-verification-manifest' || record.schemaVersion!==1 ||
      record.version!=='1.0.0' || record.scope!=='LPF lexical advisory' ||
      record.book!==book || record.approval!==null || record.grammarTransfer!==false ||
      !revision(record.checkedRevision) || !digest(record.advisorySha256) ||
      !digest(record.manifestSha256) || !digest(record.evidenceSha256) ||
      !digest(record.binding) || !Array.isArray(record.exclusions) ||
      !Number.isSafeInteger(record.cases) || record.cases<0) return failure('invalid');
  if (record.advisorySha256!==advisorySha || record.manifestSha256!==manifestSha)
    return failure('stale');
  if (!lexical || !Array.isArray(lexical.units)) return failure('incompatible');
  if (record.status==='open' && record.finished===false) return failure('pending');
  if (record.finished!==true || record.blockingCases!==0 ||
      record.status!==(record.exclusions.length?'verified-with-limits':'verified')) return failure('invalid');
  const gaps=lexical.units.filter(u=>u.supplement);
  if (record.lexicalCases!==gaps.length || record.cases!==gaps.length+record.exclusions.length) return failure('invalid');
  const candidates=new Set(gaps.map(u=>u.supplement.correspondence?.terminal));
  const seen=new Set(),exclusions=[];
  for (const x of record.exclusions) {
    const key=x?.terminal,feature=x?.unavailable,attrs=lexical.sourceWordAttributes?.[key];
    if (!attrs || !terminals.has(key) || candidates.has(key) ||
        typeof feature!=='string' || !Object.hasOwn(featureName,feature) || seen.has(key+'/'+feature) ||
        ![x.sourceCode,x.publishedCode,x.structuredValue].every(s=>typeof s==='string' && s.length>0) ||
        attrs.morph!==x.sourceCode || attrs[feature]!==x.structuredValue ||
        terminals.get(key)!==x.publishedCode) return failure('invalid');
    seen.add(key+'/'+feature);
    exclusions.push({terminal:key,unavailable:feature,sourceCode:x.sourceCode,publishedCode:x.publishedCode});
  }
  return {status:record.status,scope:record.scope,checkedRevision:record.checkedRevision,
    cases:record.cases,lexicalCases:record.lexicalCases,blockingCases:0,evidenceSha256:record.evidenceSha256,
    exclusions,grammarTransfer:false,approval:null};
}

// Read only tracked metadata at the same immutable revision as the shared LPF loader.
export function publishedVerification(data,commit,book,pub) {
  if (!book.macula) return failure('absent');
  if (!/^[a-z0-9]+$/.test(book.id) || !revision(commit)) return failure('invalid');
  const stem='advisories/macula/'+book.id+'.macula-';
  const path=stem+'verification.manifest.json';
  const git=(...args)=>execFileSync('git',['--no-optional-locks','-C',data,...args],{stdio:['ignore','pipe','pipe']});
  try {
    if (!git('ls-tree','--name-only',commit,'--',path).length) return failure('unpublished');
    if (!pub?.manifest || !pub?.publication?.lpfEvidence) return failure('incompatible');
    const raw=git('show',commit+':'+path);
    const attachment=git('show',commit+':'+stem+'advisory.manifest.json');
    const result=validateVerification(JSON.parse(raw),{book:book.id,
      advisorySha:pub.manifest.sha256,manifestSha:sha(attachment),
      lexical:pub.publication.lpfEvidence,terminals:new Map(pub.tokens.map(t=>[t.id,t.morphology]))});
    return {...result,path,sha256:sha(raw)};
  } catch { return failure('invalid'); }
}
