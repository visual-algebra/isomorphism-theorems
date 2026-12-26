const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:840}});
    page.setDefaultTimeout(3500);
    const errors=[];
    page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
    page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}});
    const count=q=>page.locator(q).count();
    const action=a=>page.locator('[data-do="'+a+'"]:visible').first().click();
    const hit=(key,scope='#stage')=>page.locator(scope+' [data-hit="'+key+'"]').first().click();
    const example=async i=>{await action('examples');await action('example:'+i)};
    const select=(id,v)=>page.locator('#'+id).selectOption(String(v));
    const checkOverlays=async()=>{
      const n=await count('.lattice');
      await action('overlay:subClasses');
      assert.equal(await count('.lattice:has(.singleton,.class-ring)'),n);
      await action('overlay:normal');
      assert.equal(await count('.lattice:has(.normal)'),n);
      await action('overlay:subClasses');await action('overlay:normal');
      assert.equal(await count('.lattice :is(.singleton,.normal,.class-ring)'),0);
    };
    const width=async label=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&
      document.querySelector('#paper').scrollWidth<=document.querySelector('#paper').clientWidth+1),'overflow '+label);
    for(const file of ['index.html','dist/Isomorphism theorems.html']){
      await page.goto(pathToFileURL(resolve(file)).href);
      await page.evaluate(()=>document.fonts.ready);
      await page.locator('#va-open').click();
      assert.match(await page.innerText('#va-bib'),/macauleyIsomorphismTheorems/);
      for(const fmt of ['APA','MLA','Chicago']){
        await select('va-format',fmt);
        assert.match(await page.innerText('#va-cite p:visible'),/isomorphism-theorems/);
      }
      await page.locator('#va-close').click();
      assert.equal(await count('.starter'),9);
      assert.equal(await count('.main-preview[href="#example/3"] circle[fill="#d88b11"]'),2);
      assert.equal(await count('.starter[href="#example/3"] circle[fill="#d88b11"]'),1);
      assert.deepEqual(await page.locator('.starters em strong').allTextContents(),['subgroups','quotients']);
      assert.match(await page.locator('.starters em').first().innerText(),/is isomorphic to a quotient, G\/N\./);
      assert.match(await page.locator('.starters em').last().innerText(),/isomorphic subquotients\./);
      assert.equal(await count('.starter[href="#example/5"] .preview rect'),12);
      assert.equal(await count('.starter[href="#example/5"] .preview circle'),16);
      const kernels=await page.locator('.starter[href="#example/4"] circle:not([fill="white"])').evaluateAll(nodes=>
        nodes.sort((a,b)=>a.cx.baseVal.value-b.cx.baseVal.value).map(node=>node.getAttribute('fill')));
      assert.deepEqual(kernels,['#216bb5','#df3030','#009746']);
      assert.equal(await count('.starter svg.preview[aria-hidden="true"]'),9);
      assert.deepEqual(await page.locator('.main-preview').evaluateAll(links=>links.map(a=>a.hash)),['#example/0','#example/3','#example/5','#example/8']);
      assert.deepEqual(await page.locator('.overview').evaluateAll(pics=>pics.map(svg=>svg.querySelectorAll('circle').length)),[16,14,24,31]);
      assert.equal(await count('.overview [stroke-dasharray]'),2);
      assert.deepEqual(await page.locator('.overview').evaluateAll(pics=>pics.map(svg=>svg.querySelectorAll('text').length)),[6,0,0,1]);
      for(const w of [390,900,1280]){
        await page.setViewportSize({width:w,height:840});
        assert.ok(await page.locator('.starter').evaluateAll(rows=>rows.every(row=>row.scrollWidth<=row.clientWidth+1)));
      }
      assert.equal(await page.locator('.theorem-link h2').first().innerText(),'1. Homomorphism theorem');
      assert.equal(await page.locator('[data-do="browse:maps"]').innerText(),'Homomorphism');
      assert.equal(await count('.group-list a'),14);
      await width('home');
      await action('browse:maps');
      assert.equal(await count('.group-list a'),13);
      await page.locator('[href="#group/maps/D4"]').click();
      await page.waitForSelector('#group:visible');
      assert.equal(await page.inputValue('#group'),'D4');
      await select('group','Dic6');
      assert.equal(await count('.source .cayley path[d*=" A"]'),12);
      const sites=await page.locator('.source .face').evaluateAll(nodes=>nodes.map(n=>[n.cx.baseVal.value,n.cy.baseVal.value]));
      assert.ok(sites[0][0]>sites[1][0] && sites[1][1]<sites[0][1]);
      assert.equal(await count('.source .cayley path[stroke="#ff0000"]'),12);
      assert.equal(await count('.source .cayley path[stroke="#0000ff"]'),12);
      assert.equal(await count('.source circle.face[stroke="#152028"]'),12);
      for(const key of ['Dic6','Z6x4','C4rtC4']){
        if(key!=='Dic6')await select('group',key);
        await width(key+' homomorphism');
        const outside=await page.evaluate(()=>{
          const rect=q=>document.querySelector('.triangle '+q).getBoundingClientRect();
          return ['h3','.map-fact'].every(part=>
            rect('.source '+part).right<=rect('.source .drawing').left+1 &&
            rect('.target '+part).left>=rect('.target .drawing').right-1) &&
            rect('.via h3').bottom<=rect('.via .drawing').top+1;
        });
        assert.ok(outside,key+' homomorphism labels');
      }
      await page.locator('.back-home').click();
      await page.locator('.starter[href="#example/0"]').click();
      await page.waitForSelector('.source:visible');
      assert.equal(await count('header .va-topic-icon circle'),6);
      assert.equal(await count('.source .hot'),2);
      await action('guide');assert.match(await page.innerText('#dialog'),/Every homomorphic image is isomorphic to a quotient/);await action('close');
      assert.deepEqual(await page.locator('#theorems button').allTextContents(),['1. Homomorphism','2. Correspondence','3. Fraction','4. Diamond']);
      await action('movie');await action('seek:0.32');
      assert.equal(await count('.movie circle'),12);
      await action('seek:0.56');
      assert.equal(await count('.movie circle'),4);
      await action('finish');
      await hit('t:3');
      assert.equal(await count('.source [data-hit="g:5"].hot'),1);
      assert.equal(await count('.source [data-hit="g:7"].hot'),1);
      await action('view:tables');
      assert.equal(await count('.source .hot'),20);
      await hit('t:2');
      assert.equal(await count('.via [data-hit="q:2"].hot'),6);
      await action('movie');await action('seek:0.32');
      assert.equal(await count('.movie .tag'),24);
      await action('seek:1');
      assert.equal(await count('.movie rect'),24);
      await action('finish');
      await action('zoom');
      await hit('g:0','dialog');
      assert.equal(await count('dialog .hot'),20);
      await action('close');
      await action('view:graphs');
      await action('animate');await action('pause');
      await page.locator('#progress').fill('100');
      assert.equal(await count('.flight circle'),8);
      await page.locator('#progress').fill('480');
      assert.equal(await count('.flight circle'),4);
      assert.equal(await count('.flight path'),4);
      await page.locator('#progress').fill('700');
      assert.equal(await count('.flight circle'),4);
      await page.locator('#progress').fill('1000');
      assert.equal(await count('#stage.done'),1);
      await action('begin');await action('finish');
      await example(1);await action('view:graphs');await action('reset');
      assert.equal(await page.inputValue('#to'),'A4');
      await hit('ts:1');
      await checkOverlays();
      assert.equal(await count('.source [data-hit="gs:0"].hot'),1);
      await action('view:graphs');await hit('t:4');
      assert.equal(await count('.source .hot'),0);
      assert.match(await page.innerText('#readout'),/∅/);
      await select('image0',4);assert.equal(await count('.error'),1);
      await page.locator('.alts button').first().click();
      assert.equal(await count('.error'),0);
      await example(2);assert.equal(await count('.error'),1);
      await action('guide');await page.locator('dialog .alts button').last().click();
      assert.equal(await count('.error'),0);
      await select('group','C3');assert.equal(await count('#image1'),0);
      await select('to','Q8');assert.equal(await count('.via .node'),1);
      await example(3);assert.equal(await count('.lattice'),3);
      assert.equal(await count('.shoes .marked'),9);
      assert.ok(await page.evaluate(()=>[...document.querySelectorAll('.shoes .marked')].every(b=>
        getComputedStyle(b).color===getComputedStyle(document.querySelector('.lattice .hot text')).fill)));
      await hit('shoe:3');
      assert.equal(await count('.shoes .picked:not(.marked)'),3);
      await hit('s:2');assert.equal(await count('.shoes .marked'),6);
      await hit('shoe:3');assert.equal(await count('.shoes .picked'),3);
      await action('overlay:subClasses');
      assert.equal(await count('.class-ring'),3);
      await action('overlay:normal');
      assert.equal(await count('.lattice .normal'),11);
      await action('overlay:subClasses');
      assert.equal(await count('.class-ring'),0);
      assert.equal(await count('.lattice .normal'),11);
      assert.equal(await count('.shoes .picked'),3);
      await action('overlay:normal');
      await hit('s:7');assert.match(await page.innerText('#hint'),/does not contain/);
      await example(4);await hit('cq:0');assert.equal(await count('[data-hit^="cg:"].hot'),2);
      assert.equal(await count('[data-hit^="cg:"].central'),4);
      assert.equal(await count('[data-hit^="cq:"].central'),2);
      assert.ok(await count('.classes .noncentral')>0);
      await action('normal:13');assert.equal(await page.inputValue('#n'),'13');
      await example(5);assert.equal(await count('.lattice'),4);
      await checkOverlays();
      await action('movie');
      for(const [t,n] of [[0,11],[.42,8],[.84,5],[1,5]]){
        await action('seek:'+t);
        assert.equal(await count('.movie [data-sub]'),n);
      }
      await page.locator('#progress').fill('100');
      assert.equal(await count('.movie [stroke-dasharray]'),6);
      await page.keyboard.press('Escape');
      await hit('cut:1');assert.equal(await count('.lattice .hot'),4);
      await action('types');await action('view:nested');
      await hit('last:2');
      assert.equal(await count('.nested .outer.on'),3);assert.equal(await count('.cayley .hot'),7);
      await action('view:compare');await hit('last:3');
      assert.equal(await count('.box-graph [data-hit="last:3"].hot'),2);
      await select('group','Q8rtC9');assert.equal(await count('.lattice'),4);
      await action('movie');await action('seek:0.42');
      assert.ok(await count('.movie [data-sub]')>0);
      await action('finish');
      await example(6);assert.equal(await count('.outer'),9);
      await action('tab:diamonds');
      assert.equal(await page.inputValue('#group'),'Q8rtC9');
      assert.equal(await count('.main-graph .node'),21);
      assert.equal(await count('.main-graph .a .face[fill="#c1dcff"]'),5);
      assert.equal(await count('.main-graph .b .face[fill="#b5f5cc"]'),5);
      await example(7);assert.equal(await count('.partition button'),5);
      await checkOverlays();
      await hit('match:2');assert.equal(await count('.lattice .hot'),2);
      await hit('pick:1');await hit('pick:6');
      assert.equal(await page.inputValue('#a'),'1');assert.equal(await page.inputValue('#b'),'6');
      await select('group','D3');await hit('pick:1');await hit('pick:2');
      assert.equal(await count('.badge.warn'),1);
      await action('swap');assert.equal(await count('.badge.warn'),0);
      await example(8);assert.equal(await count('.lattice .node'),21);
      await action('types');await action('zoom');await hit('pick:14','dialog');
      await action('close');assert.equal(await page.inputValue('#a'),'14');
      for(const W of [390,810,1360]){
        await page.setViewportSize({width:W,height:840});
        for(let i=0;i<9;i++){await example(i);await width(W+' example '+i)}
      }
      assert.deepEqual(errors,[]);
      console.log(file+' passed interactive checks');
    }
    // Render every normal chain and the full set of graph pairs, including
    // nonstandard generator choices, looking for invalid SVG coordinates.
    const checks=await page.evaluate(()=>{
      const bad=[],keys=Object.keys(Algebra.names),tmp=document.createElement('div');
      let graphs=0,chains=0;
      function check(markup,id){
        if(/NaN|undefined|Infinity/.test(markup))bad.push(id);
      }
      // Compare every rendered diagram with the verified Small Groups sites.
      for(const [id,plan] of Object.entries(bookPlans)){
        const [key,n]=id.split('/'),G=Algebra.group(key);
        const Q=n===undefined?null:Algebra.quotient(G,G.subs[+n]);
        const subs=Q?Q.interval:G.subs;
        tmp.innerHTML=Draw.lattice(G,{subs,quotient:Q,label:Q?Q.subname:S=>S.name});
        const center=S=>{
          const r=tmp.querySelector('[data-hit="s:'+S.id+'"] .face');
          return [+r.getAttribute('x')+r.width.baseVal.value/2,+r.getAttribute('y')+r.height.baseVal.value/2];
        };
        const top=subs[0],bottom=subs.at(-1),origin=center(top);
        const k=subs.length===1?1:(center(bottom)[1]-origin[1])/(plan.coords[bottom.id][1]-plan.coords[top.id][1]);
        for(const S of subs)if(!center(S).every((x,j)=>Math.abs(x-origin[j]-k*(plan.coords[S.id][j]-plan.coords[top.id][j]))<.01))bad.push(id+' lattice '+S.id);
        if(key===Algebra.large)continue;
        const A=Q||G,ref=bookGraphs[plan.key];
        tmp.innerHTML=Draw.graph(A,{kind:'g',gens:A.gens.map((g,i)=>[g,i])});
        for(const x of A.el){
          const node=tmp.querySelector('[data-hit="g:'+x+'"] .face');
          if(!['cx','cy'].every((attr,j)=>Math.abs(+node.getAttribute(attr)+ref.box[j]-ref.pts[plan.map[x]][j])<.01))bad.push(id+' vertex '+x);
        }
      }
      for(const k of keys){
        const G=Algebra.group(k);
        tmp.innerHTML=Draw.lattice(G);
        if(tmp.querySelectorAll('.node').length!==G.subs.length)bad.push(k+' incomplete');
        if(k===Algebra.large)continue;
        for(const n of G.normals)for(const h of G.normals)if(Algebra.subset(n,h)){
          chains++;
          for(const view of ['nested','compare','chop']){
            const result=Views.fraction({G,N:n,H:h,s:{view,block:0}});
            check(result.body,[k,n.id,h.id,view]);
          }
        }
        for(const name of keys.filter(name=>name!==Algebra.large)){
          const H=Algebra.group(name);
          for(const {images,result:F} of Algebra.validMaps(G,H)){
            const result=Views.maps({G,H,s:{view:'graphs',images,y:0},F});
            check(result.body,[k,name,images]);graphs++;
          }
        }
      }
      return {graphs,chains,bad:bad.slice(0,10)};
    });
    console.log(checks);assert.deepEqual(checks.bad,[]);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
