const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const p=await b.newPage();
  await p.goto(pathToFileURL(require('node:path').resolve('index.html')).href);
  const result=await p.evaluate(async()=>{
    await document.fonts.ready;
    const host=document.createElement('div');
    document.body.append(host);
    const issues=new Set();
    function check(G,markup){
      host.innerHTML=markup;
      for(const svg of host.querySelectorAll('.lattice')){
        const nodes=[...svg.querySelectorAll('.node')].map(el=>({r:el.querySelector('.face').getBBox(),id:el.dataset.hit}));
        for(const line of svg.querySelectorAll(':scope > line')){
          if(line.getAttribute('stroke-dasharray'))continue;
          const {x1,y1,x2,y2}=Object.fromEntries(['x1','y1','x2','y2'].map(k=>[k,+line.getAttribute(k)]));
          for(const {r,id} of nodes){
            if(r.y<=Math.min(y1,y2)||r.y+r.height>=Math.max(y1,y2))continue;
            const x=x1+(x2-x1)*(r.y+r.height/2-y1)/(y2-y1);
            if(x>r.x&&x<r.x+r.width)issues.add(G.key+' '+id+' '+[x1,y1,x2,y2,r.x,r.width,x].map(Math.round));
          }
        }
      }
    }
    for(const k of Object.keys(Algebra.names)){
      const G=Algebra.group(k);
      check(G,Draw.lattice(G));
      for(const N of G.normals){
        const Q=Algebra.quotient(G,N);
        check(G,Views.correspondence({G,N,Q,H:N,s:{view:'shoes'}}).body);
      }
    }
    return [...issues];
  });
  require("node:assert/strict").deepEqual(result,[]);console.log("Lattice centerline checks passed");
 }finally{await b.close()}
})();
