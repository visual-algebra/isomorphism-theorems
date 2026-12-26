// SVG primitives shared by all four theorem views.
const Draw=(()=>{
  const {range,unique,quotient}=Algebra;
  // Same generator inks and coset fills as Small Groups. Blue is index 0 here.
  const colors=['#0000ff','#ff0000','#3cac13','#D287FF'];
  const genColor=(G,i)=>bookPlans[G.key].inks[i];
  const gold='#ffdf92', amber='#a8640d', blue='#216bb5', teal='#096c61', ink='#1d3645';
  const palette=['#bde8d8','#ffd3b1','#c6dbff','#e2cef8','#fff1ab','#ffcada','#b8e5ef','#e0e2be',
    '#e5c9df','#c9dcde','#fadece','#e1e4e8','#c2ddeb','#eed7c2','#d8e8d8','#e5d0d0'];
  const ctx=document.createElement('canvas').getContext('2d');
  const scripts='₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹⁻';
  function parts(str){
    return String(str).split(/([₀-₉]+|[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+|Dic|SA|SL|Ker|Im|[A-Za-zφιπ])/).filter(Boolean).map(s=>{
      const i=scripts.indexOf(s[0]);
      if(i>=0)return [Array.from(s,c=>c==='⁻'?'−':scripts.indexOf(c)%10).join(''),i<10?'sub':'sup'];
      return [s,/^[a-zA-Zφιπ]$/.test(s)?'mi':''];
    });
  }
  function math(str){
    return '<span class="math">'+parts(str).map(([s,t])=>t==='mi'?'<i>'+s+'</i>':t?'<'+t+'>'+s+'</'+t+'>':s).join('')+'</span>';
  }
  function width(str,size){
    return parts(str).reduce((total,[s,t])=>{
      ctx.font=(t&&t!=='mi'?size*.72:size)+'px '+(t==='mi'?'Letter':'Book')+', Georgia, serif';
      return total+ctx.measureText(s).width;
    },0);
  }
  function text(x,y,str,size=20,fill=ink,extra=''){
    const spans=parts(str).map(([s,t])=>t==='mi'?'<tspan class="mi">'+s+'</tspan>':t?
      '<tspan dy="'+(t==='sub'?.23:-.4)*size+'" font-size="'+size*.71+'">'+s+'</tspan><tspan dy="'+(t==='sub'?-.23:.4)*size+'">​</tspan>':s).join('');
    return `<text x="${x}" y="${y+size*.31}" text-anchor="middle" font-size="${size}" fill="${fill}" ${extra}>${spans}</text>`;
  }
  const line=(x,y,u,v,stroke='#b6c6cd',w=1.6,extra='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${stroke}" stroke-width="${w}" ${extra}/>`;
  const rect=(x,y,w,h,r,fill,stroke='none',sw=1,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`;
  const svg=(w,h,body,label,cls='')=>`<svg viewBox="0 0 ${w} ${h}" class="drawing ${cls}" role="group" aria-label="${label}">${body}</svg>`;
  const hit=(data,title,body,cls='',tab=0)=>`<g class="node ${cls}" role="button" tabindex="${tab}" aria-label="${title}" data-hit="${data}"><title>${title}</title>${body}</g>`;
  function arrow(x,y,u,v,c,w,bend=0,directed=true,pad=0){
    const d=Math.hypot(u-x,v-y), nx=(v-y)/d,ny=(x-u)/d;
    const mx=(x+u)/2+bend*nx,my=(y+v)/2+bend*ny;
    const theta=Math.atan2(v-my,u-mx);
    const tx=u-pad*Math.cos(theta),ty=v-pad*Math.sin(theta);
    const len=Math.min(w*3.25,d*.2);
    return `<path d="M${x} ${y} Q${mx} ${my} ${tx} ${ty}" fill="none" stroke="${c}" stroke-width="${w}"/>`+
      (directed?`<path transform="translate(${tx} ${ty}) rotate(${theta*180/Math.PI})" d="M1 0 L${-len} ${-len*.48} L${-len} ${len*.48}Z" fill="${c}"/>`:'');
  }

  // Order 72 lies outside the Small Groups catalogue.
  // Chapter 4 TikZ sites in subgroup ID order. Keep matching C18/C9
  // and C12/C4 pairs on parallel diagonals. Convert to SVG axes.
  const largeSites=[
    [-1.75,8.8],[-3.5,6.5],
    [.7,5.8],[1.4,5.8],[2.1,5.8],[2.8,5.8],
    [-2.45,5],[-1.75,5],[-1.05,5],
    [3.15,4.3],[2.45,4.3],[3.85,4.3],[4.55,4.3],
    [-5.25,4],[0,3.5],[-4.2,2.5],[-3.5,2.5],[-2.8,2.5],
    [1.75,2],[-1.75,1],[0,-.5]
  ].map(([x,y])=>[110*x,-100*y]);
  // Projected lattices use the quotient's own sites. Chopping keeps the
  // parent sites so the surviving subgroups can be followed across frames.
  function lattice(G,opt={}){
    const {subs=G.subs,label=S=>S.name,role=()=>'',kind='s',size=19,axes=false,classes=false}=opt;
    const plan=bookPlans[opt.quotient?.layoutId||G.key];
    const coords=G.key===Algebra.large&&!plan?largeSites:plan.coords;
    const frame=opt.aligned?G.subs:subs;
    const levels=unique(frame.map(S=>coords[S.id][1])).sort((a,b)=>a-b);
    const rowsUsed=levels.map(y=>frame.filter(S=>coords[S.id][1]===y)
      .map(S=>({S,x:coords[S.id][0],y})).sort((a,b)=>a.x-b.x));
    // Grow the first two chopping labels without scaling up their entire viewBox.
    const largeDiamond=coords===largeSites&&kind==='pick';
    const enlarge=kind==='cut'&&size>19;
    const ht=largeDiamond?size+3:opt.aligned||enlarge?size+7:opt.den?size*2+24:size+13;
    let scale=largeDiamond?.78:opt.aligned?.55:enlarge?19/28:size/28,min=Infinity,max=-Infinity;
    for(const row of rowsUsed)row.forEach((p,j)=>{
      p.label=subs.includes(p.S)?label(p.S):p.S.name;
      const measure=str=>Math.max(42,width(str,size)+(largeDiamond?7:opt.aligned||enlarge?8:17),opt.den?width(opt.den,size)+17:0);
      p.w=measure(p.label);
      p.span=opt.aligned?Math.max(...opt.aligned(p.S).map(measure)):p.w;
      if(j)scale=Math.max(scale,((enlarge?7:9)+(p.span+row[j-1].span)/2)/(p.x-row[j-1].x));
    });
    // Keep all relative positions, including when longer quotient names
    // need more clearance from a cover passing through their level.
    for(const S of frame)for(const T of S.up)if(frame.includes(T)){
      const [a,b]=coords[S.id],[c,d]=coords[T.id];
      for(const row of rowsUsed)if(d<row[0].y&&row[0].y<b){
        const x=a+(c-a)*(row[0].y-b)/(d-b);
        for(const p of row)scale=Math.max(scale,(p.span/2+4)/Math.abs(p.x-x));
      }
    }
    // Hold the entire parent frame steady, including the omitted bottom row.
    const vertical=enlarge?Math.max(scale,size===34?1:size/31):scale;
    const pts=new Map();
    rowsUsed.forEach(row=>row.forEach(p=>{
      p.x*=scale;p.y=(axes?62:ht/2+13)+(p.y-levels[0])*vertical;
      min=Math.min(min,p.x-p.span/2);max=Math.max(max,p.x+p.span/2);
      if(subs.includes(p.S))pts.set(p.S,p);
    }));
    const margin=opt.aligned?3:axes?92:15,W=max-min+2*margin,H=(levels.at(-1)-levels[0])*vertical+(axes?92:ht+26);
    for(const p of pts.values())p.x+=margin-min;
    let base='',edges='',nodes='';
    if(axes){
      base+=axis(32,18,'Index')+axis(W-32,18,'Order');
      for(const row of rowsUsed){
        const {y,S}=row[0];
        base+=axis(32,y,G.size/S.size)+axis(W-32,y,S.size)+line(64,y,W-64,y,'#e2e9eb',1,'stroke-dasharray="3 5"');
      }
    }
    const inks={on:ink,dim:'#9baab1',hot:'#a35705',n:'#bd3533',h:blue,a:blue,b:teal,both:'#693998'};
    for(const [S,p] of pts){
      const {x,y,w}=p, state=role(S)||'on';
      const mark=opt.mark?.(S);
      const tint={a:'#c1dcff',b:'#b5f5cc',hot:'#ffdf92',n:'#fbdedc',h:'#d1e6fb',both:'#e7d9fa'}[mark];
      const txt=({a:'#003ec9',b:'#006f30'})[mark]||inks[mark||state];
      if(classes&&S.cls.length>1&&S.cls.every(U=>pts.has(U))&&S.id===Math.min(...S.cls.map(t=>t.id))){
        const members=S.cls.map(T=>pts.get(T));
        const l=Math.min(...members.map(p=>p.x-p.w/2)),r=Math.max(...members.map(p=>p.x+p.w/2));
        base+=rect(l-5,y-ht/2-5,r-l+10,ht+10,15,'none',state==='dim'?'#c6d2d4':'#76828a',1.45,'class="class-ring" stroke-dasharray="4.5 3.4" pointer-events="none"');
      }
      for(const T of S.up)if(pts.has(T)){
        const q=pts.get(T),edge=opt.edge?.(S,T);
        const faded=state==='dim'||role(T)==='dim';
        edges+=line(x,y,q.x,q.y,edge||(faded?'#d7dee1':'#51636b'),edge?5.2:(faded?1.3:1.85)*(enlarge?size/19:1));
      }
      const normal=S.normal&&opt.normal,singleton=S.normal&&classes&&!normal;
      const badge=opt.badge?.(S);
      const tag=!badge?'':opt.inlineBadges?text(x-w/2-5,y,badge+' =',23,txt,'class="tag" style="text-anchor:end"'):
        text(x,y-ht/2-14,badge,largeDiamond?23:19,txt,'class="tag"');
      const content=opt.den?text(x,y-ht*.22,p.label,size,txt)+line(x-w/2+6,y,x+w/2-6,y,txt,1.2)+
        text(x,y+ht*.22,opt.den,size,txt):text(x,y,p.label,size,txt);
      nodes+=hit(kind+':'+S.id,(badge?badge+' = ':'')+(opt.den?'('+p.label+')/('+opt.den+')':p.label)+' · '+S.name+' · order '+S.size,
        rect(x-w/2,y-ht/2,w,ht,ht/2,tint||(normal?(state==='dim'?'#f2faf7':'#dff5eb'):'white'),
          normal?(state==='dim'?'#96bcb5':teal):singleton?'#76828a':'none',normal?1.7:1.45,
          normal?'class="face normal" stroke-dasharray="4 3.4"':singleton?'class="face singleton" stroke-dasharray="4.5 3.4"':'class="face"')+
        (state==='hot'?line(x-w/2+6,y+ht/2-1,x+w/2-6,y+ht/2-1,'#e6a532',2.7):'')+
        content+tag,
        state);
    }
    function axis(x,y,value){
      return `<text x="${x}" y="${y+5}" text-anchor="middle" class="axis${largeDiamond?' large-axis':''}">${value}</text>`;
    }
    return svg(W,H,base+edges+nodes,opt.title||'Subgroup lattice of '+G.name,'lattice');
  }

  function reference(A){
    const {map,key}=bookPlans[A.layoutId||A.key],{box,pts,paths}=bookGraphs[key];
    const [l,t,w,h]=box;
    return {map,paths,l,t,w,h,pts:map.map(i=>[pts[i][0]-l,pts[i][1]-t])};
  }
  function clearance(pts,x,y,u,v,r,start=0){
    const d=Math.hypot(u-x,v-y),dx=(u-x)/d,dy=(v-y)/d;
    let score=Infinity,best=0;
    for(const bend of [start,0,2*r,-2*r,3*r,-3*r,5*r,-5*r,7*r,-7*r]){
      let cost=Math.abs(start-bend)*.1;
      for(const [a,b] of pts){
        const t=((a-x)*dx+(b-y)*dy)/d;
        if(t<.01||t>.99)continue;
        const dist=Math.abs((a-x)*dy-(b-y)*dx-2*bend*t*(1-t));
        cost+=Math.max(0,r+4-dist)**2;
      }
      if(cost<score){best=bend;score=cost}
      if(!cost)break;
    }
    return best;
  }
  const path = (d,color,width=3.1) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  // Quadratic curves, trimmed at the target circle. Draw the tip in the tangent direction.
  function edge(a,b,color,bend=0,arrow=false,radius=24,scale=1) {
    const dx=b[0]-a[0], dy=b[1]-a[1], len=Math.hypot(dx,dy);
    if(!len)return '';
    const c=[(a[0]+b[0])/2-dy*bend/len,(a[1]+b[1])/2+dx*bend/len];
    if (!arrow) return path(`M${a} Q${c} ${b}`,color,3.1*scale);
    const at = t => a.map((v,i) => (1-t)**2*v+2*t*(1-t)*c[i]+t*t*b[i]);
    let lo = 0, hi = 1;
    for (let i=0;i<15;i++) {
      const t=(lo+hi)/2, p=at(t);
      if (Math.hypot(b[0]-p[0],b[1]-p[1]) > radius+1.5*scale) lo=t;
      else hi=t;
    }
    const tip=at(lo), q=a.map((v,i) => v+lo*(c[i]-v));
    const angle=Math.atan2(tip[1]-q[1],tip[0]-q[0])*180/Math.PI;
    const head=Math.min(scale,Math.max(.68*scale,(len-2*radius)/45));
    return path(`M${a} Q${q} ${tip}`,color,3.1*scale)+
      `<path transform="translate(${tip}) rotate(${angle}) scale(${head})" fill="${color}" d="M1 0 -15 -5.7 -11 0 -15 5.7Z"/>`;
  }
  // Carry the original path when a diagram moves as one piece. While
  // endpoints move independently, use a quadratic with the same initial bend.
  function movingEdge(A,g,i,p,q,color){
    const {map,key}=bookPlans[A.layoutId||A.key],{pts,paths}=bookGraphs[key];
    const [x,y]=pts[map[i]],[u,v]=pts[map[A.mul(g,i)]];
    const route=paths[map[g]+','+map[i]],k=p.r/23;
    if(Math.hypot(q.x-p.x-k*(u-x),q.y-p.y-k*(v-y))<.05){
      return `<g transform="translate(${p.x-k*x} ${p.y-k*y}) scale(${k})">${route.replaceAll('currentColor',color)}</g>`;
    }
    const d=Math.hypot(u-x,v-y),length=Math.hypot(q.x-p.x,q.y-p.y);
    const arc=route.match(/ A([\d.]+) [\d.]+ 0 0 ([01])/);
    const control=route.match(/ Q([-\d.]+),([-\d.]+)/);
    let bend=0;
    if(arc){
      const R=Number(arc[1]);
      bend=(arc[2]==='1'?-2:2)*(R-Math.sqrt(Math.max(0,R*R-d*d/4)));
    }else if(control){
      const offset=((control[2]-y)*(u-x)-(control[1]-x)*(v-y))/d;
      bend=offset*(A.order[g]===2?1:d/Math.max(1,2*Math.hypot(control[1]-x,control[2]-y)));
    }
    return edge([p.x,p.y],[q.x,q.y],color,bend*Math.min(k,length/d),A.order[g]>2,q.r,q.r/23);
  }
  function vertex(x,y,r,label,selected,fill='#dfe1e3',interactive=false){
    const font=Math.min(r,1.7*r/width(label,1));
    const halo=interactive?`<ellipse class="halo" cx="${x}" cy="${y}" rx="${r+5}" ry="${r+5}" fill="transparent" stroke="transparent" stroke-width="2"/>`:'';
    return halo+`<circle class="face" cx="${x}" cy="${y}" r="${r}" fill="${selected?gold:fill}" stroke="#152028" stroke-width="1.55"/>`+
      text(x,y,label,font,'#101921');
  }
  function graph(A,opt={}){
    const {kind,gens=A.gens.map((g,i)=>[g,genColor(A,i)]),active=()=>false,inImage=()=>true,fibers}=opt;
    const {pts,map,paths,l,t,w,h}=reference(A);
    const r=23,shade=fibers&&fibers.size>1&&fibers.size<A.size;
    let edges='',nodes='';
    const used=new Set();
    for(const [g,index,extra] of gens){
      if(!g||used.has(g))continue;
      used.add(g);used.add(A.inverse[g]);
      const directed=A.order[g]>2;
      for(const i of A.el){
        const j=A.mul(g,i);
        if(!directed&&i>j)continue;
        const fade=extra||!inImage(i)||!inImage(j);
        const curve=paths[map[g]+','+map[i]];
        const route=`<g transform="translate(${-l} ${-t})">${curve.replaceAll('currentColor',colors[index])}</g>`;
        edges+='<g opacity="'+(fade?.24:1)+'">'+route+'</g>';
      }
    }
    for(const i of A.el){
      const [x,y]=pts[i],str=A.label(i),sel=active(i),dim=!inImage(i);
      const fill=shade?palette[fibers.of[i]%palette.length]:undefined;
      nodes+=hit(kind+':'+i,str+(dim?' · outside the image':''),
        vertex(x,y,r,str,sel,fill,true),sel?'hot':dim?'dim':'');
    }
    return svg(w,h,edges+nodes,'Cayley graph of '+A.name,A.name==='V₄'?'cayley klein':'cayley');
  }
  function table(A,opt){
    const {kind,order=A.el,active,inImage=()=>true,shade=x=>x,block=0}=opt;
    const s=Math.max(36,...A.el.map(x=>width(A.label(x),18)+10)),gap=4,len=(A.size+1)*s+gap;
    let body=text(s/2,s/2,A.add?'+':'·',24);
    for(let i=-1;i<A.size;i++)for(let j=-1;j<A.size;j++){
      if(i===-1&&j===-1)continue;
      const header=i===-1||j===-1, a=order[i],b=order[j];
      const z=header?order[Math.max(i,j)]:A.mul(a,b);
      const x=(j+1)*s+(j<0?0:gap),y=(i+1)*s+(i<0?0:gap);
      const sel=active(z), dim=!inImage(z);
      const title=header?A.label(z):A.label(a)+(A.add?' + ':' · ')+A.label(b)+' = '+A.label(z);
      body+=hit(kind+':'+z,title,rect(x+1,y+1,s-2,s-2,3,dim?'#edf1f3':palette[shade(z)%palette.length],sel?amber:'none',sel?2.6:0,'class="face"')+
        text(x+s/2,y+s/2,A.label(z),18,dim?'#98a7af':ink),sel?'hot':'',header?0:-1);
    }
    if(block>1)for(let k=block;k<A.size;k+=block){
      const d=gap+s*(k+1);
      body+=line(0,d,len,d,ink,1.7)+line(d,0,d,len,ink,1.7);
    }
    return svg(len,len,body,'Cayley table of '+A.name,'cayley-table');
  }
  // In both pictures the underlying elements occupy the same sites. Only the
  // labels and the red dividers (cosets of N) change.
  function boxedGraph(G,F,twice,selected){
    const {Q,R,double,toR,blocks}=F;
    const gs=G.gens.map((g,i)=>[R.of[g],genColor(G,i)]);
    const raw=reference(R).pts;
    const count=blocks[0].length,per=Q.sets[0].length;
    const innerCols=Math.min(per,4),innerRows=Math.ceil(per/innerCols);
    const cols=Math.min(count,Math.ceil(Math.sqrt(count/innerCols)));
    const rows=Math.ceil(count/cols);
    const cell=Math.max(30,...G.el.map(x=>width(G.label(x),18)+9));
    const bw=Math.max(cols*(innerCols*cell+10)+10,124,...double.el.map(x=>width(double.label(x),21)+24));
    const bh=rows*(innerRows*23+10)+47;
    const xs=raw.map(p=>p[0]),ys=raw.map(p=>p[1]);
    const distance=Math.min(...raw.flatMap(([x,y],i)=>raw.slice(i+1).map(([u,v])=>Math.hypot(x-u,y-v))));
    const unit=(Math.hypot(bw,bh)+55)/distance;
    const W=(Math.max(...xs)-Math.min(...xs))*unit+bw+50,H=(Math.max(...ys)-Math.min(...ys))*unit+bh+50;
    const pts=raw.map(([x,y])=>[(x-Math.min(...xs))*unit+bw/2+25,(y-Math.min(...ys))*unit+bh/2+25]);
    let edges='',nodes='';
    const seen=new Set();
    for(const [g,k] of gs){
      if(!g||seen.has(g))continue;
      seen.add(g);seen.add(R.inverse[g]);
      const directed=R.order[g]>2;
      for(const z of R.el){
        const j=R.mul(g,z);
        if(!directed&&j<z)continue;
        const [x,y]=pts[z],[u,v]=pts[j];
        const bend=clearance(pts,x,y,u,v,Math.min(bw,bh)/2);
        const angle=Math.atan2(v-y,u-x);
        const pad=Math.min(bw/Math.abs(Math.cos(angle)),bh/Math.abs(Math.sin(angle)))/2;
        edges+=arrow(x,y,u,v,colors[k],4,bend,directed,pad+3);
      }
    }
    for(const z of R.el){
      const [x,y]=pts[z],l=x-bw/2,t=y-bh/2;
      const label=twice?double.label(toR.indexOf(z)):R.label(z);
      let body=rect(l,t,bw,bh,10,selected===z?'#fff0cb':'#e0f0ff',selected===z?amber:blue,selected===z?3:2,'class="face"');
      const w=(bw-10)/cols,h=(bh-47)/rows;
      blocks[z].slice().reverse().forEach((c,i)=>{
        const a=l+5+(i%cols)*w,b=t+5+Math.floor(i/cols)*h;
        if(twice)body+=rect(a+2,b+2,w-4,h-4,5,'#ffe6e4','#d57470',1.35,'pointer-events="none"');
        Q.sets[c].forEach((v,j)=>{
          body+=text(a+(j%innerCols+.5)*w/innerCols,b+h*(Math.floor(j/innerCols)+.5)/innerRows,G.label(v),18,'#546572');
        });
      });
      body+=text(x,t+bh-21,label,21,twice?'#9e3131':'#155da0');
      nodes+=hit('last:'+z,label,body,selected===z?'hot':'');
    }
    return svg(W,H,edges+nodes,twice?'Quotient of the quotient':'Direct quotient','box-graph');
  }
  // Keep the small diagrams decorative. Only the surrounding link is interactive.
  const dicScale=[.25,.334];
  const correspondenceOrange='#d88b11', royal='#095aff', green='#00a347';
  const diamondColor=(D,S)=>D.left.interval.includes(S)?royal:D.right.interval.includes(S)?green:null;
  function preview(G,s,side=62,gens=null){
    const frame=(box,body)=>`<svg aria-hidden="true" class="preview" viewBox="${box}">${body}</svg>`;
    if(s.view==='chop'&&G.key==='SA8'){
      // The four V4 vertices each contain two N-cosets of two elements.
      const {R,Q,blocks}=Algebra.fraction(G,G.subs[s.n],G.subs[s.h]);
      const {pts,w,h}=reference(R);
      const sites=pts.map(([x,y])=>[x<w/2?13:49,y<h/2?13:49]);
      let edges='',boxes='';
      for(const z of R.el){
        const [x,y]=sites[z];
        G.gens.forEach((g,i)=>{
          const j=R.mul(R.of[g],z);
          if(z<j)edges+=line(x,y,...sites[j],colors[genColor(G,i)],1.8);
        });
        boxes+=rect(x-11,y-11,22,22,3,'#d1e6fb','#216bb5',1.4);
        blocks[z].forEach((c,i)=>{
          const cy=y+(i?4.5:-4.5);
          boxes+=rect(x-8,cy-3.5,16,7,1.6,'#ffd5d2','#cc4741',.9);
          Q.sets[c].forEach((_,j)=>{
            boxes+=`<circle cx="${x+(j?3.5:-3.5)}" cy="${cy}" r="1.5" fill="#803832"/>`;
          });
        });
      }
      return frame('0 0 62 62',edges+boxes);
    }
    if(s.tab==='maps'||s.view==='nested'){
      const {pts,map,paths,l,t,w,h}=reference(G);
      const k=Math.max(w,h)/side,head=G.key==='D3'?.41:.29;
      let edges='';
      (gens||G.gens).forEach((g,i)=>{
        for(const x of G.el){
          if(G.order[g]===2&&G.mul(g,x)<x)continue;
          edges+=paths[map[g]+','+map[x]].replaceAll('currentColor',colors[genColor(gens?Algebra.group(s.key):G,i)])
            .replace(/stroke-width="[^"]+"/g,`stroke-width="${1.4*k}"`)
            .replace(/rotate\(([^)]+)\)( scale\([^)]+\))?/g,`rotate($1) scale(${k*head})`);
        }
      });
      return frame([0,0,w,h].join(' '),`<g transform="translate(${-l} ${-t})">${edges}</g>`+
        pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${Math.max(23,2*k)}" fill="white" stroke="#183338" stroke-width="${k*.85}"/>`).join(''));
    }
    const sites=G.key===Algebra.large?largeSites:bookPlans[G.key].coords;
    const position=S=>{
      const [x,y]=sites[S.id];
      return G.key==='Dic6'?[x*dicScale[0],y*dicScale[1]]:[x,y];
    };
    const xs=G.subs.map(S=>position(S)[0]),ys=G.subs.map(S=>position(S)[1]);
    const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys),k=Math.max(w,h)/53;
    const diamond=s.tab==='diamonds'?Algebra.diamond(G,G.subs[s.a],G.subs[s.b]):null;
    // Distinguish the three possible order-two kernels, left to right.
    const kernels=G.key==='C4rtC4'?new Map([[G.gen([8]),blue],[G.gen([10]),'#df3030'],[G.gen([2]),'#009746']]):null;
    const color=S=>kernels?kernels.get(S):diamond?diamondColor(diamond,S):
      S.id===s.h?(s.tab==='fraction'?blue:correspondenceOrange):S.id===s.n?(s.tab==='fraction'?'#cf3737':blue):null;
    let edges='',nodes='';
    for(const S of G.subs){
      const [x,y]=position(S),c=color(S);
      for(const T of S.up){
        const active=c&&c===color(T);
        edges+=line(x,y,...position(T),active?c:'#91a4ac',k*(active?1.8:1));
      }
      nodes+=`<circle cx="${x}" cy="${y}" r="${k*(G.size>24?1.65:c?3.4:2.35)}" fill="${c||'white'}" stroke="${c||'#183338'}" stroke-width="${k}"/>`;
    }
    return frame([Math.min(...xs)-4*k,Math.min(...ys)-4*k,w+8*k,h+8*k].join(' '),edges+nodes);
  }
  // Illustrate the opening example of each theorem without duplicating its controls.
  function overview(s){
    const G=Algebra.group(s.key);
    const sites=G.key===Algebra.large?largeSites:bookPlans[G.key].coords;
    const N=G.subs[s.n],H=G.subs[s.h];
    const frame=body=>`<svg class="drawing overview" aria-hidden="true" viewBox="0 0 520 204">${body}</svg>`;
    const link=(x,y,u,v)=>arrow(x,y,u,v,ink,1.65);
    if(s.tab==='maps'){
      const target=Algebra.group(s.to),F=Algebra.hom(G,target,s.images);
      const diagram=(A,x,y,d,gs)=>preview(A,s,d,gs).replace('<svg ',`<svg x="${x-d/2}" y="${y-d/2}" width="${d}" height="${d}" `);
      return frame(diagram(G,110,60,110,G.gens)+diagram(target,410,60,72,s.images)+
        diagram(F.Q,260,160,72,G.gens.map(g=>F.Q.of[g]))+
        link(175,56,354,56)+link(150,103,215,158)+link(305,158,370,103)+
        text(260,39,'φ',21)+text(166,144,'π',18)+text(354,144,'ι',18)+
        text(29,60,'G',18)+text(410,60,'H',16)+text(260,160,'G/N',15));
    }
    const red='#c53736';
    function mini(subs,cx,cy,sx,sy,paint,fade=()=>false,bounds=subs,layout=sites,oval=false){
      const coords=bounds.map(S=>layout[S.id]);
      const mid=i=>(Math.max(...coords.map(p=>p[i]))+Math.min(...coords.map(p=>p[i])))/2;
      const mx=mid(0),my=mid(1);
      const point=S=>[cx+(layout[S.id][0]-mx)*sx,cy+(layout[S.id][1]-my)*sy];
      let edges='',nodes='';
      if(oval){
        const group=G.subs.find(S=>S.cls.length===3).cls;
        const xs=group.map(S=>point(S)[0]),y=point(group[0])[1];
        edges+=rect(Math.min(...xs)-11,y-11,Math.max(...xs)-Math.min(...xs)+22,22,11,'none','#718291',1.15,'stroke-dasharray="3 2.5"');
      }
      for(const S of subs){
        const [x,y]=point(S),c=paint(S),dim=fade(S);
        for(const T of S.up)if(subs.includes(T)){
          const strong=c&&c===paint(T);
          edges+=line(x,y,...point(T),dim||fade(T)?'#cdd8dd':strong?c:'#526976',strong?2.6:1.25);
        }
        const r=subs.length>15?3.6:c?5.4:4;
        nodes+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${c||'white'}" stroke="${c||(dim?'#bacbd1':ink)}" stroke-width="1.5"/>`;
      }
      return edges+nodes;
    }
    const projection=(x,y,length)=>`<path d="M${x} ${y}h${length}m-6 -6 6 6-6 6m-6 -12 6 6-6 6" fill="none" stroke="${ink}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>`;
    if(s.tab==='correspondence'){
      const Q=Algebra.quotient(G,N),color=S=>S===N?royal:S===H?correspondenceOrange:null;
      return frame([137,383].map((x,i)=>
        mini(i?Q.interval:G.subs,x,102,...dicScale,color,S=>!Q.interval.includes(S),G.subs,sites,true)
      ).join('')+projection(235,90,62));
    }
    if(s.tab==='fraction'){
      const {Q,R}=Algebra.fraction(G,N,H);
      const centers=[79,269,447];
      return frame([G.subs,Q.interval,R.interval].map((subs,i)=>
        mini(subs,centers[i],102,[.218,.28,.316][i],[.273,.346,.432][i],S=>S===N?red:S===H?royal:null,
          S=>i===0?!Q.interval.includes(S):i===1&&!R.interval.includes(S))
      ).join('')+projection(154,102,38)+projection(340,102,38));
    }
    const A=G.subs[s.a],B=G.subs[s.b],D=Algebra.diamond(G,A,B);
    const paint=S=>diamondColor(D,S);
    // Place corresponding subgroups at identical sites in the two copies of V4.
    const aligned={};
    let column=-1;
    for(const [S,T] of D.pairs){
      const pos=S===D.meet?[0,1]:S===A?[0,-1]:[column++,0];
      aligned[S.id]=aligned[T.id]=pos;
    }
    const interval=(subs,x)=>mini(subs,x,102,37,48,paint,()=>false,subs,aligned);
    return frame(mini(G.subs,140,102,.18,.18,paint,S=>!paint(S))+
      interval(D.left.interval,329)+interval(D.right.interval,462)+text(396,102,'≅',23));
  }
  return {overview,preview,width,vertex,movingEdge,genColor,colors,ink,teal,blue,amber,text,line,rect,arrow,svg,math,lattice,graph,table,hit,boxedGraph};
})();
