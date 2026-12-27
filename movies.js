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

  function graphScene(stage,{G,H,F,s}){
    const {Q,embed}=F,w=550,h=470;
    const graphs=[...stage.querySelectorAll('.figure .cayley')].map(svg=>{
      const box=svg.viewBox.baseVal,k=Math.min(w/box.width,h/box.height);
      const tx=(w-box.width*k)/2,ty=(h-box.height*k)/2,points=[];
      for(const node of svg.querySelectorAll('.node')){
        const circle=node.querySelector('circle.face');
        points[+node.dataset.hit.split(':')[1]]={x:tx+k*circle.cx.baseVal.value,y:ty+k*circle.cy.baseVal.value,r:k*circle.r.baseVal.value};
      }
      const copy=svg.cloneNode(true);
      copy.querySelectorAll('.node').forEach(n=>{n.removeAttribute('tabindex');n.removeAttribute('data-hit')});
      return {points,body:'<g transform="translate('+tx+' '+ty+') scale('+k+')">'+copy.innerHTML+'</g>'};
    });
    const [source,target,via]=graphs;
    const centers=Q.sets.map(c=>{
      const avg=key=>c.reduce((sum,x)=>sum+source.points[x][key],0)/c.length;
      return {x:avg('x'),y:avg('y')};
    });
    // Some cosets (e.g. opposite vertices of a polygon) share a centroid.
    // In that case carry the source vertices to distinct quotient positions.
    const spread=centers.some((p,i)=>centers.slice(i+1).some(q=>Math.hypot(p.x-q.x,p.y-q.y)<80));
    const start=spread?via.points:centers;
    function frame(t){
      const appear=ramp(t,.05,.31),move=ramp(t,.34,.54),out=ramp(t,.62,.9);
      const pts=Q.el.map(i=>{
        const a=start[i],b=via.points[i],c=target.points[embed[i]];
        const coord=k=>mix(mix(a[k],b[k],move),c[k],out);
        return {x:coord('x'),y:coord('y'),r:mix(Math.min(32,b.r),c.r,out)};
      });
      let edges='',nodes='',links='';
      const seen=new Set();
      for(const [index,g] of G.gens.entries()){
        const gen=Q.of[g];
        if(!gen||seen.has(gen))continue;
        seen.add(gen);seen.add(Q.inverse[gen]);
        for(const i of Q.el){
          const j=Q.mul(i,gen),a=pts[i],b=pts[j];
          if(Q.order[gen]===2&&i>j||Math.hypot(a.x-b.x,a.y-b.y)<a.r+b.r)continue;
          edges+=Draw.movingEdge(Q,gen,i,a,b,Draw.colors[Draw.genColor(G,index)]);
        }
      }
      for(const i of Q.el){
        const {x,y,r}=pts[i],sel=embed[i]===s.y;
        for(const v of Q.sets[i]){
          const p=source.points[v];
          const f=Math.min(1,p.r/Math.max(.01,Math.hypot(x-p.x,y-p.y)));
          links+=line(mix(p.x,x,f),mix(p.y,y,f),x,y,sel?amber:teal,2,'stroke-dasharray="4 4"');
        }
        const label=out>.86?H.label(embed[i]):Q.label(i);
        nodes+=Draw.vertex(x,y,r,label,sel);
      }
      return {body:layer((1-.59*appear)*(1-move),source.body)+layer(out,target.body)+
        layer(appear*(1-move),links)+layer(appear*(1-ramp(t,.91,.99)),edges+nodes),
        title:t<.34?'Overlay G/N on '+G.name:t<.62?'One vertex per coset':'Overlay G/N on its image in '+H.name,
        phase:t<.34?'Overlay cosets':t<.62?'Form quotient':'Embed graph'};
    }
    return {w,h,frame};
  }
  return {create};
})();
