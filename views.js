const Views=(()=>{
  const {math:m,genColor,colors,teal,ink,blue,svg,text,graph,table,lattice}=Draw;
  const {subset,unique,quotient,validMaps}=Algebra;
  const mag='<button class="icon-only mag" data-do="zoom" title="Enlarge diagram" aria-label="Enlarge diagram"><svg width="17" height="17" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M10 7v6M7 10h6"/></svg></button>';
  const set=xs=>'{'+xs.join(', ')+'}';
  const pane=(title,body,after='')=>'<section class="pane"><h3>'+m(title)+'</h3>'+mag+body+after+'</section>';
  const note=body=>'<div class="note">'+body+'</div>';
  const read=body=>'<div class="read">'+body+'</div>';
  const grid=(cls,body)=>'<div class="grid '+cls+'">'+body+'</div>';
  const titled=(k,v)=>'<div><span class="caption">'+k+'</span>'+v+'</div>';
  const chip=(type,i,label,on=false,cls='')=>`<button data-hit="${type}:${i}" class="${cls} ${on?'hot':''}">${label}</button>`;
  const subType=(G,S)=>quotient(G,G.one,'1',S).name;
  const tall=G=>G.size>24?'tall':'';
  const overlays=s=>({classes:s.subClasses,normal:s.normal});
  const quotientName=(G,S,N,den='N')=>(S===N?den:S===G.whole?'G':S.name)+'/'+den;
  function imageChoices(G,H,choices=validMaps(G,H,8).map(c=>c.images)){
    return '<div class="alts">'+choices.map(images=>
      '<button class="outline" data-do="images:'+images.join(',')+'">'+m(G.gens.map((g,i)=>G.label(g)+' ↦ '+H.label(images[i])).join(',  '))+'</button>').join('')+'</div>';
  }
  function maps({G,H,s,F}){
    const {N,I,Q,map,embed,error}=F;
    if(error){
      const word=xs=>xs.map(G.label).join(G.add?' + ':' · ')||G.label(0);
      const {a,b,u,v}=error;
      return {body:`<div class="error"><h2>These images don’t define a homomorphism</h2>
        <p>In ${m(G.name)}, the two words agree.</p><p class="equation">${m(word(b)+' = '+word(a))}</p>
        <p>The chosen images give different results in ${m(H.name)}.</p>
        <p class="equation">${m('φ('+word(b)+') = '+H.label(v)+' ≠ '+H.label(u)+' = φ('+word(a)+')')}</p>
        <p>Try a valid assignment</p>${imageChoices(G,H)}</div>`,
        result:read('Every relation in '+m(G.name)+' must still hold after applying '+m('φ')+'.'),hint:'Change a generator image above, or choose a valid assignment.'};
    }
    const isLat=s.view==='lattices',isTable=s.view==='tables', y=s.y;
    const target=H.label(y), c=embed.indexOf(y), on=x=>x===y;
    const result=parts=>'<div class="result">'+parts.join('')+'</div>';
    const kernel='N = Ker φ = '+(N===G.whole?'G':N.size<=2&&!G.add?set(N.members.map(G.label)):N.name);
    const image='Im φ = '+(I===H.whole?H.name:H.key==='A4'&&I.ref.type==='V_4'?'V₄':I.name);
    let a,b,q,info,hint;
    if(isLat){
      const S=G.subs[s.sub],T=H.subs[s.tsub];
      const side=s.direction==='back', U=side?F.pre(T):S,V=side?T:F.push(S);
      const middle=side?U:F.pre(V);
      a=lattice(G,{...overlays(s),kind:'gs',role:X=>X===U?'hot':X===N?'h':subset(N,X)?'on':'dim'});
      b=lattice(H,{...overlays(s),kind:'ts',role:X=>X===V?'hot':X===I?'n':subset(X,I)?'on':'dim'});
      q=lattice(G,{...overlays(s),kind:'qs',quotient:Q,aligned:Q.type==='D_3',subs:Q.interval,label:Q.subname,role:X=>X===middle?'hot':'on'});
      info=result([
        titled(side?'Preimage':'Image of subgroup',m(side?'φ⁻¹('+V.name+') = '+U.name:'φ('+U.name+') = '+V.name))]);
      if(side&&!subset(V,I))info+=read(m('Im φ ∩ '+V.name+' = '+F.push(U).name));
      if(!side&&!subset(N,U))info+=read('The full preimage is '+m(middle.name)+'.');
      hint='Select a subgroup to trace its image or preimage. The interval above the kernel corresponds to the interval below the image.';
    }else{
      const chapter=Draw.chapterMap(G,H,F)?F:null;
      const draw=isTable?table:(A,options)=>graph(A,{...options,chapter,
        coset:s.colorCosets?x=>{
          const i=A===G?Q.of[x]:A===Q?x:embed.indexOf(x);
          return i<0?null:Draw.cosetColor(i);
        }:null});
      const order=[...embed,...H.el.filter(x=>!I.members.includes(x))];
      a=draw(G,{kind:'g',active:x=>on(map[x]),order:Q.sets.flat(),block:N.size,shade:x=>Q.of[x]});
      // At 29% vs 40% panel height, a radius of 34 makes the cosets
      // slightly larger than the radius-23 image nodes on the same grid.
      q=draw(Q,{kind:'q',active:x=>x===c,radius:chapter?35:H.key==='V4'&&Q.type==='V_4'?34:undefined});
      b=draw(H,{kind:'t',active:on,inImage:x=>I.members.includes(x),order,shade:x=>order.indexOf(x)});
      const coset=c<0?'∅':(N.size>7?'':Q.label(c)+' = ')+set(Q.sets[c].map(G.label));
      const tint=!isTable&&s.colorCosets&&c>=0?Draw.cosetColor(c):null;
      const swatch=c<0?'':'<span class="swatch"'+(tint?' style="background:'+tint+';border-color:#18333866"':'')+'></span>';
      info=result([
        '<div>'+swatch+m('φ⁻¹('+target+') = '+coset).replace('class="math"','class="math long"')+(c<0?' (outside the image)':'')+'</div>']);
      hint=isTable?'Select a header or product to highlight its entire fiber. Each entry is the row element times the column element.':
        'Select an element in any graph to trace its coset and image.'+(I!==H.whole?' Faded elements lie outside the image.':'');
    }
    const compact=!isLat&&!isTable&&Q.size<=2;
    // Fit the outside margins, splitting long kernel descriptions at the last equality.
    const fitLabel=(str,max,space=12.75)=>Math.min(max,100*space/Draw.width(str,100));
    function annotation(str){
      if(!str)return '';
      const cut=str.lastIndexOf(' = ');
      const lines=cut>0&&fitLabel(str,1.76)<1.48?[str.slice(0,cut),str.slice(cut+1)]:[str];
      const size=Math.min(...lines.map(line=>fitLabel(line,2.04)));
      return `<div class="map-fact" style="--fact-size:${size}cqw">${lines.map(m).join(' ')}</div>`;
    }
    function fig(cls,title,drawing,fact){
      const size=cls==='via'?fitLabel(title,2.06,isTable?16:20):fitLabel(title,2.27);
      return `<section class="figure ${cls}"><h3 style="--name-size:${size}cqw">${m(title)}</h3>${annotation(fact)}${isTable||isLat||G.size>=12||H.size>=12?mag:''}${drawing}</section>`;
    }
    const label=(x,y,name)=>`<text x="${x}" y="${y}" text-anchor="middle" class="arrow-name">${name}</text>`;
    const kleinPair=!isLat&&H.key==='V4'&&Q.name==='V₄';
    const smallVia=!isLat&&Q.type==='V_4';
    const link=(x,y,u,v,kind)=>Draw.mapArrow(x,y,u-x,v-y,kind,1.45);
    const dihedralVia=!isLat&&!isTable&&Q.type==='D_3';
    const secondMap=I===H.whole?'relabeling map':'embedding';
    const arrows=svg(1060,552,kleinPair?
      link(451,154,657,154)+text(554,131,'φ',29)+
      link(281,310,398,413,'onto')+link(662,413,787,278,'hook')+
      text(320,384,'π',27)+label(277,416,'quotient map')+
      text(734,375,'ι',27)+label(791,407,secondMap):

      link(463,154,597,154)+text(530,131,'φ',29)+
      (dihedralVia?
      link(274,318,385,430,'onto')+link(675,430,786,318,'hook')+
      text(321,400,'π',27)+label(260,433,'quotient map')+
      text(739,400,'ι',27)+label(800,433,secondMap):
      compact?
      link(309,294,397,446,'onto')+link(663,446,751,294,'hook')+
      text(330,389,'π',26)+label(282,420,'quotient map')+
      text(730,389,'ι',26)+label(778,420,secondMap):
      link(294,312,smallVia?404:369,442,'onto')+link(smallVia?656:691,442,766,312,'hook')+
      text(smallVia?333:313,402,'π',27)+label(260,433,'quotient map')+
      text(smallVia?727:747,402,'ι',27)+label(800,433,secondMap)),'Homomorphism, quotient and embedding','arrows');
    return {body:'<div class="triangle '+s.view+(dihedralVia?' dihedral-via':'')+(I===H.whole?' onto':'')+(Draw.chapterMap(G,H,F)&&!isTable&&!isLat?' chapter-map':'')+(smallVia?' klein-via':'')+(compact?' compact':kleinPair?' klein-pair':'')+'">'+arrows+fig('source','G = '+G.name,a,kernel)+fig('target','H = '+H.name,b,image)+fig('via','G/N ≅ '+Q.name,q)+'</div>',result:info,hint};
  }

  // Keep each coset at the same location with the shoes out, lids off and lids on.
  function shoes(G,Q,H,mode,selected){
    const dic=G.key==='Dic6'&&Q.size===6;
    const order=dic?[2,5,1,4,0,3]:Q.el;
    const cols=dic?2:Math.min(Q.size,Math.max(1,Math.min(Math.ceil(Math.sqrt(Q.size)),Math.floor(6/Math.min(4,Q.sets[0].length)))));
    const each=Math.min(Q.sets[0].length,Math.floor(6/cols));
    const cards=order.map(x=>{
      const marked=H.members.includes(Q.rep[x]);
      const style='grid-template-columns:repeat('+(mode===2?1:each)+',1fr)';
      return `<button data-hit="shoe:${x}" class="${marked?'marked':''} ${x===selected?'picked':''} ${mode===2?'lid':''}" style="${style}" title="${Q.label(x)}">${mode===2?m(Q.label(x)):Q.sets[x].map(y=>m(G.label(y))).join('')}</button>`;
    }).join('');
    return '<div class="shoes '+(mode?'lined':'')+'" style="grid-template-columns:repeat('+cols+',1fr)">'+cards+'</div>';
  }
  // Keep Small Groups' tiling, including the ordering within each class.
  // A quotient uses coset labels in the same cells as its catalogue model.
  function classBox(X,kind,selection){
    const ref=Algebra.plan(X),host=document.createElement('div');
    let tiles,cols,rows;
    if(ref){
      host.innerHTML=ref.d.classPartition(ref.settings);
      const grid=host.querySelector('.boxes');
      cols=+grid.style.getPropertyValue('--cols');
      rows=+grid.style.getPropertyValue('--rows');
      tiles=Array.from(grid.children,box=>({
        style:box.getAttribute('style'),
        members:Array.from(box.querySelectorAll('[data-member]'),el=>ref.back[+el.dataset.member])
      }));
    }else{
      // V₄ ⋊ C₉ has three copies of the class sizes 1, 3, 4, 4.
      cols=4;rows=9;
      tiles=X.classes.map(members=>({members,style:'grid-column-end:span '+members.length+';grid-template-columns:repeat('+members.length+',1fr)'}));
    }
    const cells=tiles.map(({members,style})=>{
      const i=X.classes.findIndex(c=>c.includes(members[0])),active=selection.includes(i);
      const colors=members.length===1?'central':'noncentral';
      return '<button class="'+colors+(active?' hot':'')+'" data-hit="'+kind+':'+i+'" aria-pressed="'+active+'" style="'+style+'">'+
        members.map(x=>m(X.label(x))).join('')+'</button>';
    }).join('');
    const uneven=cols*rows!==X.size;
    return '<div class="classes"><div class="class-grid'+(uneven?' uneven':'')+'" style="--cols:'+cols+';--rows:'+rows+'">'+cells+'</div></div>';
  }
  function correspondence({G,N,H,Q,s}){
    const role=S=>S===H?'hot':!subset(N,S)?'dim':S===N?'h':'on';
    const index=G.size/H.size;
    // The projection takes the normalizer of H onto the normalizer of H/N.
    const P=H.normal?null:Algebra.normalizer(G,H);
    const equation=(sub,formula)=>'<span class="normalizer"><span class="math"><i>N</i><sub>'+sub+'</sub></span>'+m(formula)+'</span>';
    const status=H.normal?[m('H ⊴ G'),m('H/N ⊴ G/N')]:[
      equation('<i>G</i>','(H) = '+P.name),
      equation('<i>G</i>/<i>N</i>','(H/N) = '+Q.subname(P))];
    const summary=read([m(H.name+'/N ≅ '+quotient(G,N,'N',H).name),m('[G : H] = [G/N : H/N] = '+index),
      status.join(' and ')].join('<span>·</span>'));
    let comparison='';
    if(s.elements){
      const c=s.classId, im=Q.classes[c];
      const source=G.classes.map((C,i)=>im.includes(Q.of[C[0]])?i:-1).filter(i=>i>=0);
      const alternatives=G.normals.filter(S=>S.size===N.size);
      const picks=alternatives.length>1?'<div class="legend">Compare quotients '+alternatives.map(S=>
        '<button class="outline" data-do="normal:'+S.id+'" aria-pressed="'+(N===S)+'">'+m(S.name+' → '+quotient(G,S).name)+'</button>').join('')+'</div>':'';
      comparison=picks+'<div class="legend class-key"><span><i class="swatch central"></i>Central</span><span><i class="swatch noncentral"></i>Noncentral</span></div>'+grid('two','<section class="pane"><h3>Element conjugacy classes in '+m('G')+'</h3>'+classBox(G,'cg',source)+'</section><section class="pane"><h3>Element conjugacy classes in '+m('G/N')+'</h3>'+classBox(Q,'cq',[c])+'</section>')+
        note(source.length+' element conjugacy class'+(source.length===1?' maps':'es map')+' onto '+m(set(im.map(Q.label)))+'.');
    }
    const titles=['Shoes out of the box','Shoeboxes, lids off','Shoeboxes, lids on'];
    const labels=[H.name+' ≤ G',H.name+'/N ≤ G/N',Q.subname(H)+' ≤ G/N'];
    const titlesG=['N ≤ H ≤ G','N/N ≤ H/N ≤ G/N','G/N ≅ '+Q.name];
    const names=[S=>S.name,S=>quotientName(G,S,N),Q.subname];
    const aligned=G.key==='Dic6'&&N.size===2;
    const body=grid('boxes '+(aligned?'aligned ':'')+tall(G),titlesG.map((title,i)=>{
      const sub=i?Q.interval:G.subs;
      const label=names[i];
      const box='<h4>'+titles[i]+'</h4>'+shoes(G,Q,H,i,s.shoe);
      return pane(title,lattice(G,{role,subs:sub,label,relabel:aligned||i>0,aligned,normalizer:P,...overlays(s)}),box+'<p class="subcaption">'+m(labels[i])+'</p>');
    }).join(''));
    const trace=s.shoe==null?'':note(m(Q.label(s.shoe)+' = '+set(Q.sets[s.shoe].map(G.label))));
    return {body:body+trace+comparison,result:summary,hint:'Choose '+m('N ⊴ G')+', then select a subgroup '+m('H')+' containing '+m('N')+'. Faded subgroups lie outside the correspondence. Select a box to follow its contents across all three diagrams.'};
  }

  const generatorKey=G=>G.gens.map((g,i)=>'<span class="key"><i class="gen" style="background:'+colors[genColor(G,i)]+'"></i>'+m(G.label(g))+'</span>').join('');
  function fraction({G,N,H,s}){
    const F=Algebra.fraction(G,N,H);
    const {Q,R,blocks,double,toR}=F, K=quotient(G,N,'N',H);
    if(s.view==='chop'){
      const mark=S=>S===N?(N===H?'both':'n'):S===H?'h':null;
      const role=(S,i)=>{
        if(S.id===s.trace)return 'hot';
        if(i===0&&!subset(N,S)||i===1&&!subset(H,S))return 'dim';
        return mark(S)||'on';
      };
      const first=S=>S===H?'H/N':quotientName(G,S,N);
      const labels=[S=>S.name,first,first,S=>quotientName(G,S,H,'H')];
      const groups=[G.subs,Q.interval,R.interval,R.interval];
      const headings=['G = '+G.name,'G/N ≅ '+Q.name,'(G/N)/(H/N)','G/H ≅ '+R.name];
      const stages=[
        'Quotient by '+m('N'),
        'Quotient by '+m('H/N'),
        'Two quotients: by '+m('N')+' and by '+m('H/N'),
        'One quotient: by '+m('H')
      ];
      const body=grid('four chop '+tall(G),headings.map((title,i)=>{
        const label=s.types?S=>i===0?subType(G,S):quotient(G,i===1?N:H,'',S).name:labels[i];
        const fraction=i===2&&!s.types?{den:'H/N'}:{};
        return pane(title,lattice(G,{...overlays(s),kind:'cut',types:s.types,relabel:i>0,mark,role:S=>role(S,i),label,subs:groups[i],...fraction}),'<h4>'+stages[i]+'</h4>');
      }).join(''));
      const S=G.subs[s.trace];
      const trace=S?note(m(S.name)+(subset(N,S)?' survives the first chop'+(subset(H,S)?' and the second.':', then disappears in the second.'):' disappears in the first chop.')):'';
      const key=N===H?'<span class="swatch both"></span>'+m('N = H = '+N.name):
        '<span class="swatch red"></span>'+m('N = '+N.name)+'<span class="swatch blue"></span>'+m('H = '+H.name);
      return {body:body+trace,result:read(key+m('H/N ≅ '+K.name)+m('(G/N)/(H/N) ≅ G/H ≅ '+R.name)),
        hint:'Follow a subgroup through both chops by selecting it. Faded nodes disappear at the next step.'};
    }
    // The fibers of G/N → G/H are precisely the cosets of H/N.
    const selected=s.block,inside=blocks[selected];
    const twice=double.label(toR.indexOf(selected));
    const caption=read(m(twice+' = '+set(inside.map(Q.label))+' ↦ '+R.label(selected)).replace('class="math"','class="math long"'));
    if(s.view==='compare'){
      const compare=(title,twice)=>pane(title,Draw.boxedGraph(G,F,twice,selected,title));
      const body=grid('two compare'+(Draw.centerTitle(G,R)?' centered':''),
        compare('(G/N)/(H/N)',true)+compare('G/H ≅ '+R.name,false));
      const keys=generatorKey(G);
      return {body:body+'<div class="legend">'+keys+'</div>',result:caption,
        hint:'Choose a vertex on either side. Removing the red dividers relabels each coset of H/N as a single coset of H.'};
    }
    const last=x=>R.of[Q.rep[x]];
    const coordinateExample=G.key==='Z6x4'&&N===G.gen([3,12])&&H===G.gen([3,6]);
    const outerCols=coordinateExample?1:R.size===3?3:Math.min(4,Math.ceil(Math.sqrt(R.size)));
    const innerCols=coordinateExample?2:Math.min(3,Math.max(1,Math.ceil(Math.sqrt(blocks[0].length/2))));
    const outerOrder=coordinateExample?[2,1,0]:G.key==='SA8'&&R.size===4&&H===G.gen([2])?[1,3,0,2]:R.el;
    function boxes(i){
      const box=z=>{
        const inner=coordinateExample?blocks[z].slice().reverse():blocks[z],className='outer '+(selected===z?'on':'');
        const items=i===2?chip('last',z,m(R.label(z)),false,'final'):inner.slice().reverse().map(x=>{
          const elements=coordinateExample?[1,3,0,2].map(j=>Q.sets[x][j]):Q.sets[x];
          const cells=i===1?m(Q.label(x)):elements.map(y=>m(G.label(y))).join('');
          const columns=i===1?1:coordinateExample?2:Math.max(1,Math.min(N.size,Math.floor(7/(innerCols*outerCols))));
          return `<button data-hit="mid:${x}" style="grid-template-columns:repeat(${columns},1fr)" class="${i===1?'intermediate':''} ${s.inner===x?'hot':''}">${cells}</button>`;
        }).join('');
        return `<div class="${className}" style="grid-template-columns:repeat(${i===2?1:innerCols},minmax(0,1fr))">${items}</div>`;
      };
      return '<div class="nested" style="grid-template-columns:repeat('+outerCols+',minmax(0,1fr))">'+outerOrder.map(box).join('')+'</div>';
    }
    const diagrams=[
      graph(G,{kind:'raw',active:x=>R.of[x]===selected}),
      graph(Q,{kind:'mid',active:x=>last(x)===selected}),
      graph(R,{kind:'last',active:x=>x===selected})
    ];
    const body=grid('nested-grid',['G = '+G.name,'G/N ≅ '+Q.name,'G/H ≅ '+R.name].map((t,i)=>pane(t,diagrams[i],boxes(i))).join(''));
    return {body:body+note(m('G')+' '+generatorKey(G)+'<span class="swatch red"></span>Cosets of '+m('N')+'<span class="swatch blue"></span>Cosets of '+m('H')),
      result:caption,
      hint:'Select a vertex or a box. Each blue box contains '+K.size+' red box'+(K.size===1?'':'es')+', each with '+N.size+' element'+(N.size===1?'':'s')+'.'};
  }

  function diamonds({G,A,B,D,s}){
    const {meet,join,left,right,pairs,error}=D;
    const role=S=>{
      if(!error&&pairs[s.match]?.includes(S))return 'hot';
      const al=error?S===A:left.interval.includes(S);
      const bl=error?S===B:right.interval.includes(S);
      return al&&bl?'both':al?'a':bl?'b':'dim';
    };
    const badge=S=>[A===S?'A':'',B===S?'B':'',S===meet?'A∩B':'',S===join?'AB':''].filter(Boolean).join(' = ');
    const edge=(S,T)=>error?null:left.interval.includes(S)&&left.interval.includes(T)?Draw.diamondColors.a.edge:
      right.interval.includes(S)&&right.interval.includes(T)?Draw.diamondColors.b.edge:null;
    const diagram=lattice(G,{...overlays(s),kind:'pick',role,badge,edge,axes:true,mark:role,types:s.types,
      label:S=>s.types?subType(G,S):S===G.whole?G.name:S.name}).replace('drawing lattice','drawing lattice main-graph');
    let details,result;
    if(error){
      const {a,b,result:z}=error;
      details='<h2>A does not normalize B</h2><p>'+m('a = '+G.label(a)+' ∈ A')+', '+m('b = '+G.label(b)+' ∈ B')+'</p><p class="equation">'+m('aba⁻¹ = '+G.label(z)+' ∉ B')+'</p><p>Choose another subgroup'+
        (Algebra.normalizes(G,B,A)?' or swap A and B.':' so that conjugation by each element of A preserves B.')+'</p>';
      result=read(m('A ∩ B = '+meet.name)+'<span>·</span>The hypothesis of the diamond theorem fails.');
    }else{
      const name=S=>S===G.whole?G.name:S.name;
      const list=pairs.map(([S,T],i)=>chip('match',i,m(name(S))+' ↔ '+m(name(T)),i===s.match)).join('');
      details='<h2>Matching subquotients</h2><div class="equation">'+m('A/(A∩B) ≅ AB/B ≅ '+left.name)+'</div>'+
        '<p>'+m('a(A∩B) ↦ aB')+'</p><div class="bicolored">'+m('[A∩B, A]')+m('[B, AB]')+'</div>'+
        '<div class="partition">'+list+'</div><p>Select a pair to trace '+m('K ↦ KB')+'.</p>';
      result=read(m('A ∩ B = '+name(meet))+'<span>·</span>'+m('AB = '+name(join))+'<span>·</span>'+m('[A : A∩B] = [AB : B] = '+right.size));
    }
    return {body:'<div class="diamond '+(G.size===72?'big':'')+'"><section class="pane"><h3 hidden>'+G.name+'</h3>'+mag+diagram+'</section><aside class="details">'+details+'</aside></div>',result,
      hint:'Select A and B in the lattice. Each click switches to the next choice. Green and blue mark the two intervals.'};
  }
  return {maps,correspondence,fraction,diamonds,imageChoices};
})();
