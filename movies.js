// Each scene is a function of progress so that scrubbing works in both directions.
const Movies=(()=>{
  const {math,text,line,rect,ink,teal,blue,amber}=Draw;
  const mix=(a,b,t)=>a+(b-a)*t;
  function ramp(t,a,b){
    const z=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return z*z*(3-2*z);
  }
  const layer=(opacity,body)=>opacity<=0?'':'<g opacity="'+opacity+'">'+body+'</g>';
  function create(stage,ctx){
    const cuts=ctx.s.view==='chop',table=ctx.s.view==='tables';
    const {G,H,F}=ctx;
    const steps=cuts?[[0,'G'],[.42,'G/N'],[.84,'(G/N)/(H/N)'],[1,'G/H']]:
      [[0,G.name],[.32,table?'Coset blocks':'Cosets'],[.56,'G/N'],[1,H.name]];
    const scene=cuts?cutScene(stage,ctx):table?tableScene(stage,ctx):graphScene(stage,ctx);
    const div=document.createElement('div');
    div.className='movie';
    div.innerHTML='<h3></h3><svg class="drawing" viewBox="0 0 '+scene.w+' '+scene.h+'" aria-hidden="true"></svg>'+
      '<div class="steps">'+steps.map(([t,label])=>'<button data-do="seek:'+t+'">'+(t===.32?label:math(label))+'</button>').join('')+'</div>';
    stage.append(div);
    const title=div.querySelector('h3'),canvas=div.querySelector('svg'),phase=stage.querySelector('#phase');
    const buttons=div.querySelectorAll('button');
    let last=-1;
    function draw(t){
      const frame=scene.frame(t);
      canvas.innerHTML=frame.body;
      const index=steps.findLastIndex(([time])=>time<=t+.0001);
      if(last!==index){
        buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
        last=index;
      }
      if(title.textContent!==frame.title)title.textContent=frame.title;
      phase.textContent=frame.phase;
      stage.querySelector('#progress').value=t*1000;
    }
    return {duration:cuts?10500:7600,draw};
  }

  // Use the four actual layouts. A subgroup has the same ID in each interval,
  // even after its label changes from generators to a stacked fraction.
  function cutScene(stage,{G,N,H}){
    const w=720,h=448;
    const layouts=[...stage.querySelectorAll('.chop .lattice')].map(svg=>{
      const box=svg.viewBox.baseVal,k=Math.min(1.48,(w-16)/box.width,(h-10)/box.height);
      const sites=new Map();
      for(const node of svg.querySelectorAll('.node')){
        const S=G.subs[+node.dataset.hit.split(':')[1]];
        const r=node.querySelector('.face').getBBox(),x=r.x+r.width/2,y=r.y+r.height/2;
        const copy=node.cloneNode(true);
        copy.querySelector('title').remove();
        const fill=node.querySelector('.face').getAttribute('fill');
        if(S!==N&&S!==H&&(node.classList.contains('dim')||node.classList.contains('hot')))copy.querySelectorAll('text').forEach(el=>el.setAttribute('fill',ink));
        copy.querySelector('.face').remove();
        sites.set(S,{x:w/2+(x-box.x-box.width/2)*k,y:h/2+(y-box.y-box.height/2)*k,
          fill,width:r.width*k,height:r.height*k,
          label:'<g transform="scale('+k+') translate('+(-x)+' '+(-y)+')">'+copy.innerHTML+'</g>'});
      }
      return sites;
    });
    function frame(t){
      const i=t<.42?0:t<.84?1:2;
      const u=(t-i*.42)/(i===2?.16:.42),from=layouts[i],to=layouts[i+1];
      const cut=i===0?N:H,color=i===0?'#c84240':blue;
      const equal=from.size===to.size;
      const mark=equal?0:ramp(u,.06,.22),split=ramp(u,.28,.43);
      const fall=ramp(u,.39,.7),move=ramp(u,equal?.13:.64,.94);
      const sites=new Map();
      let edges='',marks='',nodes='';
      for(const [S,a] of from){
        const b=to.get(S)||a,drop=!to.has(S);
        const x=mix(a.x,b.x,move),y=mix(a.y,b.y,move)+(drop?fall*fall*(h+50):0);
        sites.set(S,{x,y,drop});
        const active=S===cut;
        const W=mix(a.width,b.width,move),D=mix(a.height,b.height,move);
        const face=rect(-W/2,-D/2,W,D,D/2,S===N||S===H?a.fill:'white')+
          (active?line(-W/2+7,D/2-1,W/2-7,D/2-1,color,3):'');
        const labels=layer(1-ramp(move,.17,.5),a.label)+layer(ramp(move,.5,.82),b.label);
        nodes+=layer(drop?1-.4*mark-.6*fall:1,'<g data-sub="'+S.id+'" transform="translate('+x+' '+y+')">'+face+labels+'</g>');
      }
      for(const [S,a] of sites)for(const T of S.up){
        const b=sites.get(T);
        if(!b)continue;
        if(a.drop===b.drop){
          edges+=layer(a.drop?1-.4*mark-.6*fall:1,line(a.x,a.y,b.x,b.y,'#698693',2.2));
          continue;
        }
        // Count a cut exactly where the cover crosses the interval boundary.
        const dx=b.x-a.x,dy=b.y-a.y;
        const part=(p,q)=>line(a.x+p*dx,a.y+p*dy,a.x+q*dx,a.y+q*dy,mark?color:'#698693',2.3,'stroke-dasharray="6 4"');
        edges+=layer(1-split,part(0,.5-split/2)+part(.5+split/2,1));
        const x=a.x+dx/2,y=a.y+dy/2,angle=Math.atan2(dy,dx)*180/Math.PI;
        marks+=layer(mark*(1-split),'<g transform="translate('+x+' '+y+') rotate('+angle+')">'+
          line(-4,-10,4,10,'white',8)+line(-4,-10,4,10,color,3.6)+'</g>');
      }
      const name=i===0?'N':'H/N',phase=i===2?'Relabel':equal?'Trivial kernel':'Chop '+(i+1)+' of 2';
      let title=i===2?'The same lattice as G/H':equal?'Taking the quotient by '+name+' keeps every subgroup':
        'Quotient by '+name+' · Keep the '+to.size+' subgroup'+(to.size===1?'':'s')+' containing '+name;
      if(i<2&&move>.9)title=i===0?'First quotient   G/N':'Second quotient   (G/N)/(H/N)';
      return {body:edges+marks+nodes,phase,title};
    }
    return {w,h,frame};
  }

  // Tables use coset order on both axes. Each kernel-sized block has exactly
  // one product in the quotient, including when the image is proper.
  function tableScene(stage,{G,H,F,s}){
    const {Q,N,embed}=F;
    const w=520,h=520;
    const tables=[...stage.querySelectorAll('.cayley-table')].map(svg=>{
      const k=500/svg.viewBox.baseVal.width;
      return [...svg.querySelectorAll('.node')].map(node=>{
        const face=node.querySelector('.face'),r=face.getBBox();
        return {x:10+k*(r.x+r.width/2),y:10+k*(r.y+r.height/2),d:r.width*k,
          color:face.getAttribute('fill'),z:+node.dataset.hit.split(':')[1]};
      });
    });
    const [source,via,target]=tables;
    function square(p,label,on){
      const font=Math.min(30,p.d*.58,p.d*.87/Draw.width(label,1));
      return rect(p.x-p.d/2,p.y-p.d/2,p.d,p.d,Math.min(5,p.d*.1),p.color,on?amber:'white',on?2.5:1)+text(p.x,p.y,label,font);
    }
    const original=source.map(p=>square(p,G.label(p.z),F.map[p.z]===s.y)).join('');
    const index=(n,i,j)=>(i+1)*(n+1)+j;
    const blocks=via.map((p,k)=>{
      const i=Math.floor((k+1)/(Q.size+1))-1,j=(k+1)%(Q.size+1)-1;
      const first=source[index(G.size,i<0?-1:i*N.size,j<0?-1:j*N.size)];
      const end=source[index(G.size,(i+1)*N.size-1,(j+1)*N.size-1)];
      return {p,dest:target[index(H.size,i,j)],x:(first.x+end.x)/2,y:(first.y+end.y)/2,
        W:end.x-first.x+first.d,D:end.y-first.y+first.d};
    });
    const rest=target.filter(cell=>!blocks.some(b=>b.dest===cell)).map(p=>square(p,H.label(p.z),false)).join('');
    function frame(t){
      const cover=ramp(t,.07,.29),merge=ramp(t,.33,.53),embedTime=ramp(t,.64,.89);
      let body=layer(1-merge,original)+layer(embedTime,rest);
      for(const b of blocks){
        const {p,dest}=b;
        const evolve=(a,v,z)=>mix(mix(a,v,merge),z,embedTime);
        const x=evolve(b.x,p.x,dest.x),y=evolve(b.y,p.y,dest.y);
        const W=evolve(b.W,p.d,dest.d),D=evolve(b.D,p.d,dest.d);
        const sel=embed[p.z]===s.y;
        const label=embedTime<.55?Q.label(p.z):H.label(dest.z);
        const font=Math.min(30,D*.61,W*.88/Draw.width(label,1));
        body+=layer(cover*(.68+.32*merge),rect(x-W/2,y-D/2,W,D,3,p.color,sel?amber:ink,sel?3:1.3))+
          layer(cover,text(x,y,label,font,ink,'class="tag"'));
      }
      return {body,title:t<.33?'One quotient product per block':t<.64?'The Cayley table of G/N':'Relabel the quotient inside '+H.name,
        phase:t<.33?'Overlay cosets':t<.64?'Merge blocks':'Embed table'};
    }
    return {w,h,frame};
  }

  function graphScene(stage,{G,H,F}){
    const {Q,embed}=F,w=550,h=470;
    // Carry the exact labels, fills and strokes from the three diagrams.
    const chapter=Draw.chapterMap(G,H,F);
    const sourceEdges=Draw.movingGraph(G,'g',F,chapter),viaEdges=Draw.movingGraph(Q,'q',F,chapter);
    function graph(selector){
      const svg=stage.querySelector(selector+' .cayley'),box=svg.viewBox.baseVal;
      const k=Math.min((w-16)/box.width,(h-16)/box.height);
      const tx=(w-box.width*k)/2,ty=(h-box.height*k)/2,points=[];
      const copy=svg.cloneNode(true);
      for(const node of copy.querySelectorAll('.node')){
        const face=node.querySelector('circle.face'),i=+node.dataset.hit.split(':')[1];
        const x=face.cx.baseVal.value,y=face.cy.baseVal.value;
        node.querySelector('.halo').remove();
        points[i]={x:tx+k*x,y:ty+k*y,r:k*face.r.baseVal.value,
          body:`<g transform="translate(${-x} ${-y})">${node.innerHTML}</g>`,k,
          opacity:node.classList.contains('dim') ? .32 : 1};
        node.remove();
      }
      return {points,edges:`<g transform="translate(${tx} ${ty}) scale(${k})">${copy.innerHTML}</g>`};
    }
    const source=graph('.source'),via=graph('.via'),target=graph('.target');
    const at=(v,p)=>`<g transform="translate(${p.x} ${p.y}) scale(${v.k*p.r/v.r})" opacity="${v.opacity}">${v.body}</g>`;
    const between=(p,q,t)=>({x:mix(p.x,q.x,t),y:mix(p.y,q.y,t),r:mix(p.r,q.r,t)});
    // Group the original elements near their actual destinations. Sorting by
    // approach angle keeps the two members of a pair from trading places.
    const clusters=[];
    Q.sets.forEach((set,i)=>{
      const q=via.points[i],n=set.length;
      if(n===1){clusters[set[0]]=q;return}
      const angle=x=>Math.atan2(source.points[x].y-q.y,source.points[x].x-q.x);
      const order=set.slice().sort((a,b)=>angle(a)-angle(b));
      const gap=Math.min(q.x,w-q.x,q.y,h-q.y,...via.points.filter(v=>v!==q).map(v=>Math.hypot(q.x-v.x,q.y-v.y)/2));
      if(n<=6){
        const ratio=.92*Math.sin(Math.PI/n);
        const orbit=Math.min((gap-3)/(1+ratio),source.points[0].r/ratio);
        const first=source.points[order[0]],last=source.points[order[n-1]];
        const start=n===2?Math.atan2(first.y-last.y,first.x-last.x):angle(order[0]);
        order.forEach((x,j)=>{
          const theta=start+j*2*Math.PI/n;
          clusters[x]={x:q.x+orbit*Math.cos(theta),y:q.y+orbit*Math.sin(theta),r:orbit*ratio};
        });
      }else{
        const cols=Math.ceil(Math.sqrt(n)),rows=Math.ceil(n/cols);
        const step=Math.min((gap-3)*Math.SQRT2/cols,source.points[0].r*2.2);
        order.forEach((x,j)=>clusters[x]={x:q.x+(j%cols-(cols-1)/2)*step,
          y:q.y+(Math.floor(j/cols)-(rows-1)/2)*step,r:step*.46});
      }
    });
    function frame(t){
      const gather=ramp(t,.08,.31),merge=ramp(t,.36,.53),out=ramp(t,.65,.91);
      const reveal=ramp(t,.46,.54),finish=ramp(t,.85,.94);
      let edges='',nodes='';
      if(reveal<1){
        const points=G.el.map(x=>between(between(source.points[x],clusters[x],gather),via.points[Q.of[x]],merge));
        edges+=layer(1-reveal,gather===0?source.edges:sourceEdges(points));
        for(const x of G.el)nodes+=layer(1-reveal,at(source.points[x],points[x]));
      }
      if(reveal>0&&finish<1){
        const points=Q.el.map(i=>between(via.points[i],target.points[embed[i]],out));
        edges+=layer(reveal*(1-finish),out===0?via.edges:viaEdges(points));
        for(const i of Q.el)nodes+=layer(reveal*(1-finish),at(via.points[i],points[i]));
      }
      edges+=layer(finish,target.edges);
      if(finish>0)nodes+=layer(finish,target.points.map(p=>at(p,p)).join(''));
      return {body:edges+nodes,
        title:t<.36?'Cosets of the kernel in '+G.name:t<.65?'One vertex per coset':'Embed the quotient in '+H.name,
        phase:t<.36?'Group cosets':t<.65?'Form quotient':'Embed image'};
    }
    return {w,h,frame};
  }
  return {create};
})();
