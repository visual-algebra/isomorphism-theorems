const {group}=require('../algebra.js');
console.table(group(process.argv[2]).subs.map(S=>({id:S.id,name:S.name,order:S.size,normal:S.normal})));
