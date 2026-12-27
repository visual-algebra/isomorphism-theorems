// Compare the actual default views in both apps. This is optional in standalone checkouts.
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const source=await browser.newPage(),app=await browser.newPage();
    const url=file=>pathToFileURL(resolve(file)).href;
    await source.route(/^https?:/,route=>route.abort());
    await source.goto(url('../small-groups/index.html')+'#Q8');
    await app.goto(url('index.html'));
    const keys=await source.evaluate(()=>['D3','D4','D5','D6','Q8','Dic6',...Catalogue.entries.map(e=>e.key)]);
    const groups=await app.evaluate(()=>Object.keys(Algebra.names));
    assert.ok(keys.every(k=>groups.includes(k)));
    let n=0,sites=0;
    for(const key of keys){
      await source.goto(url('../small-groups/index.html')+'#'+key);
      await source.waitForFunction(k=>document.body.dataset.group===k,key,{timeout:4500});
      const original=await source.evaluate(()=>{
        const graph=document.querySelector('#left .viewport svg');
        const lattice=document.querySelector('#right svg.lattice');
        return {graph:graph.outerHTML,lattice:lattice.outerHTML};
      });
      const result=await app.evaluate(({key,original})=>{
        const G=Algebra.group(key),ref=document.createElement('div'),out=document.createElement('div');
        const labels=node=>[...node.querySelectorAll('text')].map(t=>t.outerHTML).join('');
        const paths=node=>[...node.querySelectorAll('path')].map(t=>t.outerHTML).join('');
        ref.innerHTML=original.graph;
        out.innerHTML=Draw.graph(G);
        if(paths(ref)!==paths(out))return 'edge geometry or colors';
        const box=ref.firstChild.viewBox.baseVal;
        for(const [i,node] of out.querySelectorAll('.node').entries()){
          const v=ref.querySelector('[data-v="'+G.native.map[i]+'"]'),m=v.transform.baseVal[0].matrix;
          const c=node.querySelector('.face');
          if(Math.abs(c.cx.baseVal.value+box.x-m.e)>.001||Math.abs(c.cy.baseVal.value+box.y-m.f)>.001||
             c.getAttribute('fill')!==v.querySelector('.disc').getAttribute('fill')||labels(node)!==labels(v))return 'vertex '+i;
        }
        ref.innerHTML=original.lattice;
        out.innerHTML=Draw.lattice(G,{axes:true});
        const lines=node=>[...node.querySelectorAll('.cover')].map(l=>['x1','y1','x2','y2'].map(k=>l.getAttribute(k)).join()).join(';');
        if(lines(ref)!==lines(out))return 'cover geometry';
        for(const S of G.subs){
          const u=out.querySelector('[data-hit="s:'+S.id+'"]'),v=ref.querySelector('[data-sub="'+S.ref.id+'"]');
          const m=v.transform.baseVal[0].matrix,face=u.querySelector('.face');
          if(Math.abs(face.x.baseVal.value+face.width.baseVal.value/2-m.e)>.002||
             Math.abs(face.y.baseVal.value+face.height.baseVal.value/2-m.f)>.002||labels(u)!==labels(v))return 'subgroup '+S.id;
        }
        return [G.size,G.subs.length];
      },{key,original});
      assert.ok(Array.isArray(result),key+' mismatch: '+result);
      n+=result[0];sites+=result[1];
    }
    console.log(keys.length+' groups, '+n+' Cayley vertices and '+sites+' lattice sites match Small Groups.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
