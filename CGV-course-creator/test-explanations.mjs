import {testExplanations,auditReplacement} from './local-model.mjs';
if(process.argv.length!==3||!['--filemon','--replacement','--focused'].includes(process.argv[2]))throw Error('Solo prueba local de Filemón');
const trial=process.argv[2]==='--replacement'?auditReplacement:testExplanations;
console.log(JSON.stringify(await trial(process.argv[2]==='--focused'),null,2));
