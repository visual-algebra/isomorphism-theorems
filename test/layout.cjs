const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const p=await b.newPage();
  await p.goto(pathToFileURL(require('node:path').resolve('index.html')).href);
  const result=await p.evaluate(async()=>{
    await document.fonts.ready;
    const host=document.createElement('div');
    const issues=new Set(),existing=new Set();
    function crossings(svg,source){
      const hits=new Set();
      const nodes=[...svg.querySelectorAll('[data-sub]')].map(el=>{
        if(source){
          const p=el.transform.baseVal[0].matrix,outline=el.querySelector('.outline');
          return {id:el.dataset.sub,x:p.e,y:p.f,rx:outline.rx.baseVal.value,ry:outline.ry.baseVal.value};
        }
        const face=el.querySelector('.face'),rx=face.width.baseVal.value/2,ry=face.height.baseVal.value/2;
        return {id:el.dataset.sub,x:face.x.baseVal.value+rx,y:face.y.baseVal.value+ry,rx,ry};
      });
      for(const line of svg.querySelectorAll('.cover')){
        const [x1,y1,x2,y2]=['x1','y1','x2','y2'].map(k=>line[k].baseVal.value);
        for(const {id,x,y,rx,ry} of nodes){
          if(y-ry<=Math.min(y1,y2)||y+ry>=Math.max(y1,y2))continue;
          const at=x1+(x2-x1)*(y-y1)/(y2-y1);
          if(Math.abs(at-x)<rx-.001)hits.add(line.dataset.bottom+'-'+line.dataset.top+' '+id);
        }
      }
      return hits;
    }
    // Relabeling can widen a hit region to fit a coset. Measure its
    // midpoint directly, allowing for floating-point roundoff.
    function center(el){
      const f=el.querySelector('.face');
      return [f.x.baseVal.value+f.width.baseVal.value/2,f.y.baseVal.value+f.height.baseVal.value/2];
    }
    // A dense reference drawing may already run through a label's hit
    // region. Reject new crossings without moving the author's original sites.
    for(const k of Object.keys(Algebra.names)){
      const G=Algebra.group(k),{d,settings}=G.native;
      host.innerHTML=d.lattice(settings);
      const original=crossings(host.firstChild,true);
      if(original.size)existing.add(k);
      host.innerHTML=Draw.lattice(G);
      for(const hit of crossings(host.firstChild,false))if(!original.has(hit))issues.add(k+' '+hit);
      // Every chopped interval must use the parent's exact node centers.
      const centers=new Map([...host.querySelectorAll('[data-sub]')].map(el=>[el.dataset.sub,center(el)]));
      for(const N of G.normals){
        const Q=Algebra.quotient(G,N);
        host.innerHTML=Draw.lattice(G,{subs:Q.interval,label:Q.subname,relabel:true});
        if(host.querySelectorAll('.node').length!==Q.interval.length)issues.add(k+' incomplete interval');
        for(const el of host.querySelectorAll('[data-sub]')){
          const expected=centers.get(el.dataset.sub);
          if(!expected||!center(el).every((v,i)=>Math.abs(v-expected[i])<.001))issues.add(k+' moved '+el.dataset.sub);
        }
      }
    }
    return {issues:[...issues],existing:[...existing]};
  });
  assert.deepEqual(result.issues,[]);
  console.log('No added centerline crossings. Existing hit-region crossings in:',result.existing);
 }finally{await b.close()}
})();
