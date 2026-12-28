const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:840}});
    page.setDefaultTimeout(12000);
    const errors=[];
    page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
    page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}});
    const count=q=>page.locator(q).count();
    const action=a=>page.locator('[data-do="'+a+'"]:visible').first().click();
    const hit=(key,scope='#stage')=>page.locator(scope+' [data-hit="'+key+'"]').first().click();
    const example=async i=>{
      const active=await page.locator('#theorems [aria-pressed=true]').innerText();
      await action('examples');
      assert.equal(await count('details.gallery[open]'),1);
      assert.ok((await page.locator('details.gallery[open] summary').innerText()).startsWith(active));
      assert.equal(await count('.gallery .example .preview'),122);
      const section=page.locator('details.gallery:has([data-do="example:'+i+'"])');
      if(!await section.evaluate(d=>d.open))await section.locator('summary').click();
      await action('example:'+i);
    };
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
      assert.equal(await count('.starter'),8);
      for(const [id,n] of [[0,8],[1,4]]){
        const fills=await page.locator(`.starter[href="#example/${id}"] circle:not([fill="#dfe1e3"])`).evaluateAll(ns=>ns.map(c=>c.getAttribute('fill')));
        assert.equal(fills.length,n);
        assert.equal(new Set(fills).size,4);
      }
      // A₄ has three square cosets, with the four image vertices on the right.
      assert.deepEqual(await page.locator('.starters section:first-child .image-type').allTextContents(),['Image ≅ V4','Image ≅ V4']);
      const a4=await page.locator('.starter[href="#example/1"] circle').evaluateAll(nodes=>
        nodes.map(c=>[c.cx.baseVal.value,c.cy.baseVal.value,c.getAttribute('fill')]));
      assert.equal(a4.length,12);
      assert.equal(await count('.starter[href="#example/1"] circle[r="23"]'),12);
      assert.deepEqual(await page.locator('.starters section > .starter').evaluateAll(rows=>rows.map(row=>row.hash)),[0,1,3,4,5,28,8,9].map(i=>'#example/'+i));
      for(const i of [0,3,4])assert.equal(await count('.starter[href="#example/'+i+'"] .onto-sign'),1);
      assert.equal(await count('.starter[href="#example/5"] .onto-sign'),2);
      const split=(Math.min(...a4.map(p=>p[0]))+Math.max(...a4.map(p=>p[0])))/2;
      assert.ok(a4.every(([x,,fill])=>(x>split)===(fill!=='#dfe1e3')));
      assert.equal(new Set(a4.map(p=>p[1])).size,6);
      assert.equal(await count('.main-preview[href="#example/3"] circle[fill="#d88b11"]'),2);
      assert.equal(await count('.starter[href="#example/3"] circle[fill="#d88b11"]'),1);
      assert.deepEqual(await page.locator('.starters em strong').allTextContents(),['homomorphic image','subgroups','quotients','isomorphic subquotients']);
      assert.match(await page.locator('.starters em').first().innerText(),/is isomorphic to a quotient, G\/N\./);
      assert.match(await page.locator('.starters em').last().innerText(),/isomorphic subquotients\./);
      assert.equal(await count('.starter[href="#example/5"] .preview rect'),12);
      assert.equal(await count('.starter[href="#example/5"] .preview circle'),16);
      assert.equal(await count('.starter[href="#example/3"] circle[stroke="#bacbd1"]'),2);
      assert.equal(await count('.starter[href="#example/3"] line[stroke="#cdd8dd"]'),3);
      const kernels=await page.locator('.starter[href="#example/4"] circle:not([fill="white"])').evaluateAll(nodes=>
        nodes.sort((a,b)=>a.cx.baseVal.value-b.cx.baseVal.value).map(node=>node.getAttribute('fill')));
      assert.deepEqual(kernels,['#216bb5','#df3030','#009746']);
      assert.equal(await count('.starter svg.preview[aria-hidden="true"]'),8);
      assert.deepEqual(await page.locator('.main-preview').evaluateAll(links=>links.map(a=>a.hash)),['#example/1','#example/3','#example/5','#example/8']);
      assert.deepEqual(await page.locator('.overview').evaluateAll(pics=>pics.map(svg=>svg.querySelectorAll('circle').length)),[24,14,24,31]);
      assert.equal(await count('.overview [stroke-dasharray]'),2);
      assert.deepEqual(await page.locator('.overview').evaluateAll(pics=>pics.map(svg=>svg.querySelectorAll('text').length)),[6,0,0,1]);
      await action('examples');
      const results=await page.locator('details.gallery:last-child .image-type').allTextContents();
      assert.equal(results.length,22);
      assert.ok(results.every(text=>text.startsWith('Subquotient ≅ ')));
      assert.deepEqual(results.slice(0,2),['Subquotient ≅ V4','Subquotient ≅ Q8']);
      const menus=await page.locator('details.gallery').evaluateAll(rows=>rows.map(row=>
        [...row.querySelectorAll('.example')].map(btn=>'#example/'+btn.dataset.do.split(':')[1])));
      await action('close');
      for(const [i,summary] of (await page.locator('.more-examples summary').all()).entries()){
        await summary.click();
        const card=page.locator('.starters section').nth(i);
        await card.locator('details .starter').first().waitFor();
        const links=await card.locator('.starter').evaluateAll(rows=>rows.map(row=>row.hash));
        assert.deepEqual(links,menus[i]);
      }
      assert.equal(await count('.starter[href="#example/48"] circle[fill="#60c7aa"]'),9);
      assert.equal(await count('.starter[href="#example/47"] circle'),15);
      assert.equal(await count('.starters section:first-child .starter .onto-sign'),27);
      assert.equal(await count('.starters .table-preview'),3);
      assert.equal(await count('.starters [href="#example/78"]'),0);
      assert.match(await page.innerText('.starter[href="#example/45"]'),/GL2\(ℤ3\)/);
      assert.equal(await count('.starter[href="#example/6"] .preview rect'),9);
      assert.equal(await count('.starter[href="#example/6"] .preview circle'),24);
      for(const w of [390,900,1280]){
        await page.setViewportSize({width:w,height:840});
        assert.ok(await page.locator('.starter').evaluateAll(rows=>rows.every(row=>row.scrollWidth<=row.clientWidth+1)));
      }
      assert.equal(await page.locator('.theorem-link h2').first().innerText(),'1. Homomorphism theorem');
      assert.equal(await page.locator('[data-do="browse:maps"]').innerText(),'Homomorphism');
      assert.equal(await count('.group-list a'),Object.keys(require('../algebra').names).filter(k=>k!=='Z2x6').length);
      await width('home');
      await action('guide');
      assert.match(await page.innerText('#dialog'),/Start with a theorem/);
      await action('close');
      await action('convention');
      await action('side:left');
      await action('examples');
      for(const i of [36,37,38,39])assert.equal(await count('[data-do="example:'+i+'"]:visible'),1);
      await action('example:39');
      await page.waitForSelector('#group:visible');
      assert.equal(await page.inputValue('#group'),'D15');
      assert.equal(await page.inputValue('#to'),'A5');
      await action('view:graphs');
      assert.equal(await count('.target circle.face'),60);
      await action('convention');
      await action('side:right');
      await page.locator('.back-home').click();
      await page.waitForSelector('#directory:visible');
      await action('browse:maps');
      assert.equal(await count('.group-list a'),Object.keys(require('../algebra').names).filter(k=>k!=='Z2x6').length);
      await page.locator('[href="#group/maps/D4"]').click();
      await page.waitForSelector('#group:visible');
      assert.equal(await page.inputValue('#group'),'D4');
      await select('group','Q8rtC9');
      assert.equal(await count('.source circle.face'),72);
      await select('to','Q8rtC9');
      assert.equal(await count('.target circle.face'),72);
      await select('to','V4');
      await select('group','C2x5');
      assert.equal(await count('.maps .gen'),5);
      await action('guide');await action('moreAssignments');
      assert.equal(await count('dialog .alts button'),96);
      await action('close');
      await action('view:lattices');
      assert.equal(await count('.lattice-scroll .node'),374);
      await action('fit');assert.equal(await count('.lattice-scroll'),0);
      await action('fit');assert.equal(await count('.lattice-scroll'),1);
      await action('view:graphs');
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
      const diameter=part=>page.locator(part+' circle.face').first().evaluate(c=>c.getBoundingClientRect().width);
      const ratio=await diameter('.via')/await diameter('.target');
      assert.ok(ratio>1&&ratio<1.2,'slightly larger cosets');
      await action('guide');assert.match(await page.innerText('#dialog'),/Every homomorphic image is isomorphic to a quotient/);await action('close');
      assert.deepEqual(await page.locator('#theorems button').allTextContents(),['1. Homomorphism','2. Correspondence','3. Fraction','4. Diamond']);
      await action('movie');await action('seek:0.32');
      assert.equal(await count('.movie circle'),8);
      assert.ok(await count('.movie .moving-edges path')>=16);
      for(const tick of [210,410,750,830,320]){
        await page.locator('#progress').fill(String(tick));
        assert.ok(await count('.movie .moving-edges path')>=4,'connected overlay at '+tick);
      }
      await action('overlay:colorCosets');
      assert.equal(await page.inputValue('#progress'),'320');
      const fills=()=>page.locator('.movie circle').evaluateAll(ns=>ns.map(n=>n.getAttribute('fill')).sort());
      const pairs=await fills();
      assert.equal(new Set(pairs).size,4);
      assert.ok(await page.locator('.movie circle').evaluateAll(ns=>ns.every(n=>{
        const a=n.getBoundingClientRect(),b=n.closest('svg').getBoundingClientRect();
        return a.top>=b.top&&a.bottom<=b.bottom&&a.left>=b.left&&a.right<=b.right;
      })));
      await action('seek:0.56');
      assert.equal(await count('.movie circle'),4);
      const quotientColors=await fills();
      assert.deepEqual(pairs,quotientColors.flatMap(c=>[c,c]));
      await action('seek:1');assert.deepEqual(await fills(),quotientColors);
      await action('overlay:colorCosets');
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
      assert.ok(await count('.flight .moving-edges path')>=16);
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
      await action('view:graphs');
      assert.equal(await count('.chapter-map .target .node.dim'),8);
      const permutations=await page.locator('.chapter-map .target .node').evaluateAll(nodes=>
        nodes.map(n=>Array.from(n.querySelectorAll('text'),t=>t.textContent).join('')));
      assert.equal(new Set(permutations).size,12);
      assert.ok(permutations.includes('(12)(34)')&&permutations.includes('(123)'));
      assert.equal(await count('.chapter-map .target .node:not(.dim)'),4);
      assert.equal(await count('.chapter-map .source text'),8);
      const green=page.locator('.chapter-map .target path[stroke="#3cac13"]');
      assert.equal(await green.count(),12);
      assert.ok(await green.evaluateAll(paths=>paths.every(path=>{
        const svg=path.ownerSVGElement,end=path.getTotalLength();
        const circles=[...svg.querySelectorAll('circle.face')];
        const distance=(p,c)=>Math.hypot(p.x-c.cx.baseVal.value,p.y-c.cy.baseVal.value);
        const others=circles.filter(c=>distance(path.getPointAtLength(0),c)>1&&distance(path.getPointAtLength(end),c)>34);
        for(let t=0;t<=end;t+=2){
          const p=path.getPointAtLength(t);
          if(p.x<2||others.some(c=>distance(p,c)<c.r.baseVal.value+5))return false;
        }
        return true;
      })));
      assert.equal(await count('.klein-via .via circle.face'),4);
      assert.equal(await count('.chapter-map .arrows path'),3);
      const chapterRatio=await diameter('.via')/await diameter('.target');
      assert.ok(chapterRatio>1&&chapterRatio<1.2);
      await action('movie');
      await page.locator('#progress').fill('800');
      assert.equal(await count('.movie circle'),4);
      assert.equal(await count('.movie .moving-edges path'),4);
      await page.locator('#progress').fill('900');
      assert.equal(await count('.movie path[stroke="#3cac13"]'),12);
      await action('finish');
      await hit('t:4');
      assert.equal(await count('.source .hot'),0);
      assert.match(await page.innerText('#readout'),/∅/);
      await select('image0',4);assert.equal(await count('.error'),1);
      await page.locator('.alts button').first().click();
      assert.equal(await count('.error'),0);
      await select('to','D3');await select('image0',1);await select('image1',3);assert.equal(await count('.error'),1);
      await action('guide');await page.locator('dialog .alts button').last().click();
      assert.equal(await count('.error'),0);
      await select('group','C3');assert.equal(await count('#image1'),0);
      await select('to','Q8');assert.equal(await count('.via .node'),1);
      await example(3);assert.equal(await count('.lattice'),3);
      assert.ok(await page.locator('.shoes').evaluateAll(boxes=>boxes.every(b=>b.clientWidth<=250)));
      assert.ok(await page.locator('.lattice').evaluateAll(graphs=>graphs.every(g=>
        +g.querySelector('[data-sub="G"] text').getAttribute('font-size')>42)));
      for(const tab of ['maps','fraction','diamonds','correspondence']){
        await action('tab:'+tab);
        assert.equal(await page.inputValue('#group'),'Dic6');
        if(tab==='maps'){
          assert.equal(await count('.source circle.face'),12);
          assert.equal(await page.inputValue('#to'),'D3');
          assert.equal(await count('.via circle.face'),6);
          assert.deepEqual(await page.locator('.dihedral-via .arrows text').allTextContents(),['φ','π','ι']);
          assert.equal(await count('.source .hot'),2);
          const swatch=()=>page.locator('#readout .swatch').evaluate(el=>getComputedStyle(el).backgroundColor);
          const standard=await swatch();
          await action('overlay:colorCosets');
          for(const key of ['q:2','g:4','t:3']){
            await hit(key);
            const color=await swatch();
            assert.notEqual(color,standard);
            assert.ok(await page.locator('.cayley .hot circle.face').evaluateAll((nodes,c)=>
              nodes.length===4&&nodes.every(node=>getComputedStyle(node).fill===c),color));
          }
          await action('overlay:colorCosets');
          assert.equal(await swatch(),standard);
          await action('view:lattices');
          // Compare the six sites up to translation and uniform scaling.
          const shapes=await page.locator('.triangle .lattice').evaluateAll(graphs=>graphs.map(svg=>{
            const points=[...svg.querySelectorAll('.node:not(.dim) .face')].map(face=>{
              const {x,y,width,height}=face.getBBox();
              return [x+width/2,y+height/2];
            }).sort(([x,y],[u,v])=>Math.abs(y-v)<.01?x-u:y-v);
            const [x,y]=points[0],span=points.at(-1)[1]-y;
            return points.map(([a,b])=>[Math.round(1000*(a-x)/span)||0,Math.round(1000*(b-y)/span)||0]);
          }));
          assert.equal(shapes.length,3);
          assert.equal(shapes[0].length,6);
          assert.deepEqual(shapes[1],shapes[0]);
          assert.deepEqual(shapes[2],shapes[0]);
          assert.ok(+await page.locator('.via [data-sub="G"] text').getAttribute('font-size')>=42);
          await action('reset');
          assert.equal(await page.inputValue('#to'),'D3');
        }
      }
      assert.equal(await page.inputValue('#n'),'6');
      assert.equal(await page.inputValue('#h'),'1');
      assert.match(await page.innerText('#readout'),/H ⊴ G\s+and\s+H\/N ⊴ G\/N/);
      assert.equal(await count('.boxes .normalizer'),0);
      assert.ok(await page.locator('.boxes h4').evaluateAll(labels=>labels.length===3&&
        labels.every(el=>getComputedStyle(el).fontStyle==='italic')));
      assert.equal(await count('.shoes .marked'),9);
      assert.ok(await page.evaluate(()=>[...document.querySelectorAll('.shoes .marked')].every(b=>
        getComputedStyle(b).color===getComputedStyle(document.querySelector('.lattice .hot text')).fill)));
      await hit('shoe:3');
      assert.equal(await count('.shoes .picked:not(.marked)'),3);
      await hit('s:2');assert.equal(await count('.shoes .marked'),6);
      assert.equal(await count('.boxes .hot .normalizer'),3); // self-normalizing
      assert.deepEqual(await page.locator('#readout .normalizer sub').allTextContents(),['G','G/N']);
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
      await action('tab:maps');await select('image0',0); // r ↦ 1, s ↦ f
      await action('tab:correspondence');
      assert.equal(await page.inputValue('#n'),'1'); // kernel is ⟨r⟩
      await action('reset');assert.equal(await page.inputValue('#n'),'1');
      await action('tab:maps');assert.equal(await page.inputValue('#to'),'C2');
      await select('image1',0);
      await action('tab:correspondence');assert.equal(await page.inputValue('#n'),'0');
      // Visit each directed pair of theorem tabs.
      for(const tab of ['maps','fraction','diamonds','maps','correspondence','fraction',
        'maps','diamonds','correspondence','diamonds','fraction','correspondence']){
        await action('tab:'+tab);
        assert.equal(await page.inputValue('#group'),'Dic6');
      }
      await example(4);await hit('cq:0');assert.equal(await count('[data-hit^="cg:"].hot'),2);
      assert.equal(await count('.boxes [data-hit="s:2"] .normalizer'),3); // strictly larger than H
      assert.equal(await count('.boxes .hot .normalizer'),0);
      assert.equal(await count('[data-hit^="cg:"].central'),4);
      assert.equal(await count('[data-hit^="cq:"].central'),2);
      assert.ok(await count('.classes .noncentral')>0);
      assert.equal(await count('.classes .class-grid'),2);
      for(const [i,size] of [16,8].entries()){
        const grid=page.locator('.class-grid').nth(i);
        assert.equal(await grid.locator('.math').count(),size);
        assert.ok(await grid.evaluate(el=>{
          const boxes=[...el.children];
          const frame=el.getBoundingClientRect(),border=2*parseFloat(getComputedStyle(el).borderWidth);
          const area=boxes.map(b=>b.getBoundingClientRect()).reduce((sum,b)=>sum+b.width*b.height,0);
          return Math.abs(area-(frame.width-border)*(frame.height-border))<.01&&boxes.every(b=>getComputedStyle(b).backgroundColor===
            (b.classList.contains('central')?'rgb(228, 183, 255)':'rgb(255, 212, 183)'));
        }));
      }
      await action('normal:13');assert.equal(await page.inputValue('#n'),'13');
      await action('tab:maps');assert.equal(await page.inputValue('#to'),'Q8');
      await action('tab:correspondence');await select('n',12);
      await action('tab:maps');assert.equal(await page.inputValue('#to'),'D4');
      await action('tab:correspondence');await select('group','Q8rtC9');await select('n',19);
      await action('tab:maps');assert.equal(await page.inputValue('#to'),'V4rtC9');
      assert.equal(await count('.target circle.face'),36);
      await action('view:lattices');assert.equal(await count('.lattice'),3);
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
      await action('view:compare');
      assert.equal(await count('.box-graph .graph-title'),2);
      assert.equal(await count('.box-graph .coset-label'),8);
      assert.ok(await page.locator('.box-graph .node').evaluateAll(nodes=>nodes.every(node=>{
        const box=node.querySelector('.face').getBBox(),label=node.querySelector('.coset-label').getBBox();
        const sites=new Set([...node.querySelectorAll('text:not(.coset-label)')].map(t=>{
          const r=t.getBBox();
          return [r.x+r.width/2>box.x+box.width/2,r.y+r.height/2>box.y+box.height/2].join();
        }));
        return sites.size===4&&(label.y+label.height<box.y||label.y>box.y+box.height);
      })));
      await page.locator('.box-graph [data-hit="last:3"] .coset-label').first().click();
      assert.equal(await count('.box-graph [data-hit="last:3"].hot'),2);
      await select('group','Q8rtC9');assert.equal(await count('.box-graph'),2);
      await action('view:nested');assert.equal(await count('.cayley'),3);
      assert.equal(await count('[data-hit^="raw:"]'),72);
      assert.equal(await count('[data-hit^="mid:"] circle.face'),24);
      await select('n',19);
      assert.equal(await count('[data-hit^="mid:"] circle.face'),36);
      await action('view:chop');assert.equal(await count('.lattice'),4);
      await action('movie');await action('seek:0.42');
      assert.ok(await count('.movie [data-sub]')>0);
      await action('finish');
      await example(6);assert.equal(await count('.outer'),9);
      await action('tab:diamonds');
      assert.equal(await page.inputValue('#group'),'Z6x4');
      await action('examples');
      assert.ok(await page.locator('.gallery[open] .preview').evaluateAll(previews=>previews.length>0&&previews.every(svg=>{
        const layers=[...svg.querySelectorAll('line')].map(edge=>
          ['#91a4ac','#095aff','#00a347'].indexOf(edge.getAttribute('stroke')));
        return layers.includes(1)&&layers.includes(2)&&layers.every((x,i)=>!i||x>=layers[i-1]);
      })));
      await action('close');
      await example(8);
      assert.equal(await page.inputValue('#group'),'Q8rtC9');
      assert.equal(await count('.main-graph .node'),21);
      assert.equal(await count('.main-graph .a .face[fill="#c1dcff"]'),5);
      assert.equal(await count('.main-graph .b .face[fill="#b5f5cc"]'),5);
      for(const [id,key,a,b,n,intervalSize,type] of [
        [9,'Dic12',4,15,18,6,'Q8'],[10,'C6xC3',1,10,12,6,'C32'],[11,'Q8xC3',4,9,12,6,'Q8'],
        [12,'C12xC2',4,11,16,8,'C4 × C2'],[13,'D14',2,12,28,10,'D7'],
        [14,'C14xC2',5,4,10,5,'V4'],[15,'D5xC3',5,8,16,4,'C6'],[16,'C7rtC6',4,3,26,4,'C6'],
        [17,'Dic6xC2',4,17,22,8,'C4 × C2'],[18,'D10',2,10,22,8,'D5'],
        [68,'S4',5,12,30,6,'D3'],[69,'C8dotC4',5,4,18,3,'C4'],
        [70,'DQ16',1,28,46,10,'D4'],[71,'2O',5,13,35,6,'D3'],
        [72,'GL23',5,13,55,6,'D3'],[73,'AGL18',13,17,25,5,'V4'],
        [74,'C9rt4C9',2,5,23,3,'C9'],[75,'Q8rtC27',7,21,27,6,'C18']
      ]){
        await example(id);
        assert.equal(await page.inputValue('#group'),key);
        assert.equal(await page.inputValue('#a'),String(a));
        assert.equal(await page.inputValue('#b'),String(b));
        assert.equal(await count('.main-graph .node'),n);
        assert.equal(await count('.main-graph .a'),intervalSize);
        assert.equal(await count('.main-graph .b'),intervalSize);
        assert.ok((await page.textContent('.details .equation')).endsWith(type),key);
        if(key==='Dic6xC2'){
          // All eight partners differ by the same translation.
          const pairs=await page.locator('.main-graph').evaluate(svg=>{
            const G=Algebra.group('Dic6xC2');
            const point=S=>{
              const b=svg.querySelector('[data-hit="pick:'+S.id+'"] .face').getBBox();
              return [b.x+b.width/2,b.y+b.height/2];
            };
            return Algebra.diamond(G,G.subs[4],G.subs[17]).pairs.map(([S,T])=>
              ({id:S.id,from:point(S),to:point(T)}));
          });
          const offsets=pairs.map(({from,to})=>from.map((x,i)=>Math.round(x-to[i])));
          for(const offset of offsets)assert.deepEqual(offset,offsets[0]);
          await hit('match:1');
          assert.equal(await count('.main-graph .hot'),2);
          await action('movie');await action('seek:0');
          assert.equal(await count('.motion [data-sub]'),0);
          assert.equal(await page.getAttribute('.movie .lattice','opacity'),'1');
          await action('seek:0.18');
          assert.deepEqual(await page.locator('.motion [data-sub]').evaluateAll(ns=>
            ns.map(n=>Number(n.dataset.sub)).sort((a,b)=>a-b)),[4,17]);
          await action('seek:0.34');
          assert.ok(Number(await page.getAttribute('.movie .lattice','opacity'))>.4);
          assert.match(await page.innerText('.movie h3'),/A ∩ B ≤ H ≤ A.*⟷.*B ≤ HB ≤ AB/);
          assert.equal(await count('.motion [data-sub]'),16);
          await action('seek:0.52');
          const before=await count('.motion line');
          assert.ok(before>0);
          for(const [tick,fraction] of [[520,0],[710,.5],[840,1],[1000,1],[520,0]]){
            await page.locator('#progress').evaluate((el,t)=>{
              el.value=t;el.dispatchEvent(new Event('input',{bubbles:true}));
            },tick);
            assert.equal(await count('.motion line'),before);
            const aligned=await page.evaluate(({pairs,fraction})=>pairs.every(({id,from,to})=>{
              const v=document.querySelector('.motion [data-sub="'+id+'"]').transform.baseVal.getItem(0).matrix;
              return from.every((x,i)=>Math.abs([v.e,v.f][i]-x-fraction*(to[i]-x))<.01);
            }),{pairs,fraction});
            assert.ok(aligned,'blue subgroups slide together at '+tick);
          }
          const overlay=await page.locator('.motion').innerHTML();
          await action('seek:0.84');
          const alignedNodes=await page.locator('.motion').innerHTML();
          assert.notEqual(overlay,alignedNodes);
          await action('seek:1');assert.equal(await count('.motion [data-sub]'),16);
          assert.equal(await page.locator('.motion').innerHTML(),alignedNodes);
          assert.ok(Number(await page.getAttribute('.movie .lattice','opacity'))>.4);
          await page.keyboard.press('Escape');
          assert.equal(await count('.movie'),0);
          assert.equal(await count('.main-graph .hot'),2);
        }
        if(key==='D5xC3'){
          const site=id=>page.locator('.main-graph [data-sub="'+id+'"] .face').evaluate(el=>{
            const b=el.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y};
          });
          const rc=await site('rot'),c=await site('center');
          assert.ok(rc.y<c.y&&Math.abs(rc.x-c.x)<.01);
        }
        if(id===9){
          await action('movie');await action('seek:1');
          assert.equal(await count('.motion [data-sub]'),2*intervalSize);
          await action('finish');await action('swap');
          assert.equal(await count('.badge.warn'),1);
          assert.equal(await count('[data-do="movie"]'),0);
        }
      }
      await example(7);assert.equal(await count('.partition button'),5);
      assert.equal(await page.inputValue('#group'),'C6xC2');
      assert.equal(await page.inputValue('#a'),'4');
      assert.equal(await page.inputValue('#b'),'5');
      assert.match(await page.innerText('.details'),/V4/);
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
      // Check the actual kernels behind the new example titles. For the
      // second chop H must also be normal in the original group.
      const chains=[
        ['D4','V4'],['D6','D3'],['D6','V4'],['Q16','D4'],['Q8xC2','C2x3'],
        ['DQ8','C2x3'],['D9','D3'],['Dic10','D5'],['2I','A5'],
        ['C3rtC8','Dic6','D3'],['Dic12','D6','V4'],['SL23','A4','C3'],
        ['C8dotC4','C4rtC4','Q8'],['Q32','D8','D4'],['2O','S4','D3'],
        ['Q8rtC9','SL23','A4'],['Q8rtC9','V4rtC9']
      ];
      const ids=Array.from({length:19+chains.length},(_,i)=>i).filter(i=>i!==2);
      for(const W of [390,810,1360]){
        await page.setViewportSize({width:W,height:840});
        for(const i of ids){
          await example(i);await width(W+' example '+i);
          if(W!==1360||i<19)continue;
          if(i===32){
            assert.equal(await count('.box-graph .node'),16);
            await action('view:chop');
          }
          assert.ok(await page.evaluate(([key,first,last])=>{
            const G=Algebra.group(document.querySelector('#group').value);
            const selected=id=>G.subs[document.querySelector('#'+id).value];
            const n=selected('n'),h=selected('h'),Q=Algebra.quotient(G,n);
            const panels=[...document.querySelectorAll('#stage .lattice')];
            if(G.key!==key||Q.type!==Algebra.group(first).type||!Q.interval.includes(h))return false;
            if(!last)return panels.length===3&&panels[1].querySelectorAll('.node').length===Q.interval.length;
            return panels.length===4&&h.normal&&Algebra.fraction(G,n,h).R.type===Algebra.group(last).type;
          },chains[i-19]),'quotients for example '+i);
          if(i===27){
            assert.equal(await count('.boxes .overview-dot:visible'),76+59+59);
            await action('fit');assert.equal(await count('.lattice-scroll'),3);
            await action('fit');await action('zoom');assert.ok(await count('dialog .lattice text:visible')>0);
            await action('close');
          }
        }
      }
      // The comparison gallery works as a deep link and in the offline file.
      const route=async hash=>{
        await page.evaluate(h=>{location.hash=h},hash);
        await page.waitForFunction(h=>location.hash===h,hash);
      };
      await route('#examples/fraction');
      await page.waitForSelector('dialog[open] .gallery[open] [data-do="example:50"]');
      for(const [i,n] of [[6,24],[32,32],[50,24],[51,24],[52,24]]){
        assert.equal(await count('[data-do="example:'+i+'"] .preview circle'),n);
      }
      await page.locator('dialog .pair-link').click();
      await page.waitForSelector('.pair-index');
      const pairRoutes=await page.locator('.pair-index a').evaluateAll(as=>as.map(a=>a.hash));
      assert.equal(pairRoutes.length,30);
      for(const id of ['semiabelian','nine','order32','order64','order81']){
        assert.equal(await count('.pair-index a[href="#compare/'+id+'"] .preview'),1);
      }
      assert.equal(await count('.pair-index a[href="#compare/squares"] .preview'),2);
      for(const hash of pairRoutes){
        await page.locator('a[href="'+hash+'"]').first().click();
        await page.waitForSelector('.pair-panels');
        await width(hash);
        if(await count('[data-stage="1"]')){
          for(const i of [1,2,0]){
            await page.locator('[data-stage="'+i+'"]').click();
            assert.equal(await count('.pair-panels .lattice'),2);
            await width(hash);
          }
        }else if(hash.endsWith('-quotients')){
          await page.locator('[data-fiber="0"]').click();
          assert.equal(await count('.pair-panels .hot[data-hit]'),6);
          await page.locator('[data-panel="2"] [data-hit$=":1"]').first().click();
          assert.equal(await count('[data-fiber="1"][aria-pressed=true]'),1);
        }else if(hash==='#compare/coordinates'){
          await page.locator('[data-panel="0"] [data-rep="6"]').click();
          assert.equal(await count('[data-panel="1"] .hot[data-hit="last:3"]'),1);
        }else if(hash==='#compare/prisms'){
          assert.equal(await count('[data-flag="heads"]'),0);
          const arrows=await count('.box-graph path[transform]:visible');
          assert.ok(arrows>0);
          await page.locator('[data-flag="dividers"]').click();
          assert.equal(await count('.box-graph rect'),12);
          assert.equal(await count('.box-graph path[transform]:visible'),arrows);
        }else if(hash==='#compare/lines'){
          assert.equal(await count('.pair-panels .lift-matrix'),4);
          await hit('g:13','[data-panel="1"]');
          assert.equal(await count('.pair-panels .lift-matrix'),2);
          assert.match(await page.innerText('[data-panel="0"] .pair-detail'),/No preimage/);
        }else if(hash==='#compare/order32'){
          const toggle=page.locator('[data-flag="halfTurn"]');
          const sites=()=>page.locator('.pair-panels [data-hit="s:1"] .face').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('x')));
          const mirror=await sites();
          assert.equal(mirror.length,2);
          await toggle.check();
          (await sites()).forEach((x,i)=>assert.notEqual(x,mirror[i]));
          await toggle.uncheck();
          assert.deepEqual(await sites(),mirror);
        }else if(hash==='#compare/order64'){
          await page.locator('[data-flag="centers"]').click();
          const details=await page.locator('.pair-detail').allTextContents();
          assert.deepEqual(details.map(t=>+t.split('order ')[1]),[64,4,16]);
          await hit('s:1','[data-panel="0"]');
          assert.equal(await count('.pair-panels [stroke="#c3851d"]'),12);
        }
        await page.locator('.pair-view>a').click();
        await page.waitForSelector('.pair-index');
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
      const chapter='C2 C3 C4 V4 D3 D4 Q8 Dic6 A4 Z2x6 C4rtC4 SA8 Z6x4'.split(' ');
      const source=document.createElement('div');
      // Compare every imported curve, arrowhead and text run against the
      // source SVG, including the position and radius of every vertex.
      for(const k of keys){
        const G=Algebra.group(k),{A,d,settings,map}=G.native;
        source.innerHTML=d.cayley(settings);
        tmp.innerHTML=Draw.graph(G);
        const paths=parent=>[...parent.querySelectorAll('path')].map(n=>n.outerHTML).join('');
        const labels=node=>[...node.querySelectorAll('text')].map(n=>n.outerHTML).join('');
        if(paths(source)!==paths(tmp))bad.push(k+' paths');
        const box=source.querySelector('svg').viewBox.baseVal;
        for(const x of G.el){
          const v=source.querySelector('[data-v="'+map[x]+'"]'),u=tmp.querySelectorAll('.node')[x];
          const p=v.transform.baseVal[0].matrix,c=u.querySelector('circle.face');
          if(Math.abs(c.cx.baseVal.value+box.x-p.e)>.001||Math.abs(c.cy.baseVal.value+box.y-p.f)>.001||
             c.r.baseVal.value!==v.querySelector('.disc').r.baseVal.value||
             c.getAttribute('fill')!==v.querySelector('.disc').getAttribute('fill')||
             !G.add&&labels(u)!==labels(v))bad.push(k+' vertex '+x);
        }
        source.innerHTML=d.lattice(settings);
        tmp.innerHTML=Draw.lattice(G,{axes:true});
        if(tmp.querySelectorAll('.cover').length!==source.querySelectorAll('.cover').length)bad.push(k+' covers');
        for(const S of G.subs){
          const v=source.querySelector('[data-sub="'+S.ref.id+'"]'),u=tmp.querySelector('[data-hit="s:'+S.id+'"]');
          const p=v.transform.baseVal[0].matrix,c=u.querySelector('.face');
          if(Math.abs(c.x.baseVal.value+c.width.baseVal.value/2-p.e)>.002||Math.abs(c.y.baseVal.value+c.height.baseVal.value/2-p.f)>.002||
             !G.add&&labels(u)!==labels(v))bad.push(k+' lattice '+S.id);
        }
        for(const N of G.normals){
          const Q=Algebra.quotient(G,N);
          check(Draw.lattice(G,{subs:Q.interval,quotient:Q,label:Q.subname}),[k,N.id,'quotient']);
          check(Draw.graph(Q),[k,N.id,'graph']);
          const points=Q.el.map(i=>({x:40*i,y:0,r:10}));
          const paths=Draw.movingGraph(Q,'q',null,false)(points);
          if(Q.size>1&&!paths.includes('<path')||/NaN|undefined/.test(paths))bad.push([k,N.id,'moving edges']);
        }
      }
      // Keep the original exhaustive chapter regression, then exercise
      // every additional group with representative chains and maps.
      for(const k of keys){
        const G=Algebra.group(k);
        tmp.innerHTML=Draw.lattice(G);
        if(tmp.querySelectorAll('.node').length!==G.subs.length)bad.push(k+' incomplete');

        for(const n of G.normals)for(const h of chapter.includes(k)?G.normals:[G.whole])if(Algebra.subset(n,h)){
          chains++;
          for(const view of ['nested','compare','chop']){
            const result=Views.fraction({G,N:n,H:h,s:{view,block:0}});
            check(result.body,[k,n.id,h.id,view]);
          }
        }
        for(const name of chapter.includes(k)?chapter:[k]){
          const H=Algebra.group(name);
          for(const {images,result:F} of Algebra.validMaps(G,H,chapter.includes(k)?Infinity:1)){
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
