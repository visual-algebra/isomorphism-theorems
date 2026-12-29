// SVG primitives shared by all four theorem views.
const Draw=(()=>{
  const {range,unique,quotient}=Algebra;
  // Same generator inks and coset fills as Small Groups. Blue is index 0 here.
  const colors=['#0000ff','#ff0000','#3cac13','#D287FF','#ff8000'];
  function genColor(G,i){
    const {d,settings}=G.native;
    const color=d.palette(settings.gens)[settings.gens[i]];
    if(!colors.includes(color))colors.push(color);
    return colors.indexOf(color);
  }
  const gold='#ffdf92', amber='#a8640d', blue='#216bb5', teal='#096c61', ink='#1d3645';
  const diamondColors={
    a:{ink:'#003ec9',fill:'#c1dcff',edge:'#095aff'},
    b:{ink:'#006f30',fill:'#b5f5cc',edge:'#00a347'}
  };
  const palette=['#bde8d8','#ffd3b1','#c6dbff','#e2cef8','#fff1ab','#ffcada','#b8e5ef','#e0e2be',
    '#e5c9df','#c9dcde','#fadece','#e1e4e8','#c2ddeb','#eed7c2','#d8e8d8','#e5d0d0'];
  const ctx=document.createElement('canvas').getContext('2d');
  const scripts='₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹⁻';
  function parts(str){
    return String(str).split(/([₀-₉]+|[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+|Heis|Dic|SD|SA|SL|AGL|GL|DQ|2[OI]|Ker|Im|[A-Za-zφιπ])/).filter(Boolean).map(s=>{
      const i=scripts.indexOf(s[0]);
      if(i>=0)return [Array.from(s,c=>c==='⁻'?'−':scripts.indexOf(c)%10).join(''),i<10?'sub':'sup'];
      return [s,/^[a-zA-Zφιπ]$/.test(s)?'mi':''];
    });
  }
  function math(str){
    return '<span class="math">'+parts(str).map(([s,t])=>t==='mi'?'<i>'+s+'</i>':t?'<'+t+'>'+s+'</'+t+'>':s).join('').replace(/(<sub>\d+<\/sub>)(<sup>[−\d]+<\/sup>)/g,'<span class="scripts">$1$2</span>').replaceAll('↠','<span class="onto-sign">↠</span>')+'</span>';
  }
  function width(str,size){
    return parts(str).reduce((total,[s,t],i,tokens)=>{
      ctx.font=(t&&t!=='mi'?size*.72:size)+'px '+(t==='mi'?'Letter':'Book')+', Georgia, serif';
      const overlap=t==='sup'&&tokens[i-1]?.[1]==='sub'?ctx.measureText(tokens[i-1][0]).width:0;
      return total+Math.max(0,ctx.measureText(s).width-overlap);
    },0);
  }
  function text(x,y,str,size=20,fill=ink,extra=''){
    const spans=parts(str).map(([s,t],i,tokens)=>{
      if(t==='sup'&&tokens[i-1]?.[1]==='sub'){
        const sub=tokens[i-1][0],extra=Math.max(0,sub.length-s.length)*.5;
        return `<tspan dx="-${sub.length*.5}em" dy="${-.4*size}" font-size="${size*.71}">${s}</tspan><tspan dx="${extra*.71}em" dy="${.4*size}">​</tspan>`;
      }
      return t==='mi'?'<tspan class="mi">'+s+'</tspan>':t?
      '<tspan '+(t==='sub'&&tokens[i+1]?.[1]==='sup'?'textLength="'+(s.length*size*.355)+'" lengthAdjust="spacingAndGlyphs" ':'')+'dy="'+(t==='sub'?.23:-.4)*size+'" font-size="'+size*.71+'">'+s+'</tspan><tspan dy="'+(t==='sub'?-.23:.4)*size+'">​</tspan>':s;
    }).join('');
    return `<text x="${x}" y="${y+size*.31}" text-anchor="middle" font-size="${size}" fill="${fill}" ${extra}>${spans}</text>`;
  }
  const line=(x,y,u,v,stroke='#b6c6cd',w=1.6,extra='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${stroke}" stroke-width="${w}" ${extra}/>`;
  const rect=(x,y,w,h,r,fill,stroke='none',sw=1,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`;
  const svg=(w,h,body,label,cls='')=>`<svg viewBox="0 0 ${w} ${h}" class="drawing ${cls}" role="group" aria-label="${label}">${body}</svg>`;
  const hit=(data,title,body,cls='',tab=0)=>`<g class="node ${cls}" role="button" tabindex="${tab}" aria-label="${title}" data-hit="${data}"><title>${title}</title>${body}</g>`;
  const mapArrow=(x,y,dx,dy,kind,scale=1)=>{
    const length=Math.hypot(dx,dy)/scale,angle=Math.atan2(dy,dx)*180/Math.PI;
    const tail=kind==='hook'?'M5 -9a4.5 4.5 0 0 0 0 9':'M0 0';
    const heads='m-7 -5 7 5-7 5'+(kind==='onto'?'m-4.5 -10 7 5-7 5':'');
    return `<path transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})" d="${tail}H${length}${heads}" fill="none" stroke="${ink}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>`;
  };
  function arrow(x,y,u,v,c,w,bend=0,directed=true,pad=0){
    const d=Math.hypot(u-x,v-y), nx=(v-y)/d,ny=(x-u)/d;
    const mx=(x+u)/2+bend*nx,my=(y+v)/2+bend*ny;
    const theta=Math.atan2(v-my,u-mx);
    const tx=u-pad*Math.cos(theta),ty=v-pad*Math.sin(theta);
    const len=Math.min(w*3.25,d*.2);
    return `<path d="M${x} ${y} Q${mx} ${my} ${tx} ${ty}" fill="none" stroke="${c}" stroke-width="${w}"/>`+
      (directed?`<path transform="translate(${tx} ${ty}) rotate(${theta*180/Math.PI})" d="M1 0 L${-len} ${-len*.48} L${-len} ${len*.48}Z" fill="${c}"/>`:'');
  }

  // Keep the source renderer in charge of layout, typography, axes and cover
  // trimming. Only the theorem-specific labels and highlights are added here.
  const latticeCache=new WeakMap();
  function latticePlan(ref,types,classes=false,normal=false){
    const {A,d,settings}=ref;
    const variants=latticeCache.get(A)||new Map();
    latticeCache.set(A,variants);
    const key=[types,classes,normal].join();
    if(variants.has(key))return variants.get(key);
    const source=d.lattice({...settings,types,subClasses:classes,normal});
    const box=source.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
    const nodes=new Map();
    for(const [,id,p,body] of source.matchAll(/data-sub="([^"]+)" class="subnode [^"]*"[^>]*transform="translate\((.*?)\)"[^>]*>(.*?)<\/g>/gs)){
      const [x,y]=p.split(',').map(Number);
      const [,rx,ry]=body.match(/<ellipse rx="([^"]+)" ry="([^"]+)"/);
      const label=body.slice(body.indexOf('<text')).trim();
      nodes.set(id,{x,y,rx:+rx,ry:+ry,label,font:+label.match(/font-size="([^"]+)"/)[1]});
    }
    if(nodes.size!==A.subgroups.length)throw Error('Incomplete lattice for '+A.key);
    const covers=[...source.matchAll(/(<line [^>]*data-bottom="([^"]+)" data-top="([^"]+)"\/>)/g)];
    const rings=[...source.matchAll(/(<rect data-members="([^"]+)" class="class-ring [^>]*\/>)/g)];
    const axis=Array.from(source.matchAll(/<g class="axis[^>]*>.*?<\/g>/gs),m=>m[0]).join('');
    const plan={nodes,box,covers,rings,axis};
    variants.set(key,plan);
    return plan;
  }
  function previewSites(G){
    const plan=latticePlan(G.native,G.native.settings.types);
    return G.subs.map(S=>{const p=plan.nodes.get(S.ref.id);return [p.x,p.y]});
  }
  // Give corresponding subgroups the same coordinates in the paired
  // view. Leave the cached chapter layouts intact for the explorer.
  function matchedPlan(G,plan,sites){
    const nodes=new Map(G.subs.map(S=>{
      const id=S.ref.id,[x,y]=sites[S.id];
      return [id,{...plan.nodes.get(id),x,y}];
    }));
    const covers=plan.covers.map(([,,low,high])=>{
      const a=nodes.get(low),b=nodes.get(high);
      const endpoint=(p,q)=>{
        const dx=q.x-p.x,dy=q.y-p.y;
        const t=1/Math.hypot(dx/(p.rx+3),dy/(p.ry+3));
        return [p.x+dx*t,p.y+dy*t];
      };
      const [x,y]=endpoint(a,b),[u,v]=endpoint(b,a);
      const link=`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" class="cover" data-bottom="${low}" data-top="${high}"/>`;
      return [null,link,low,high];
    });
    return {...plan,nodes,covers};
  }
  function lattice(G,opt={}){
    const {subs=G.subs,kind='s',role=()=>'',classes=false,normal=false,axes=false}=opt;
    const Q=opt.quotient,projection=Q&&Algebra.plan(Q);
    const ref=projection||G.native||G.parent.native;
    const types=opt.types??ref.settings.types;
    const plan=latticePlan(ref,types,classes,normal);
    const {nodes,box,covers,rings,axis}=opt.sites?matchedPlan(G,plan,opt.sites):plan;
    const visible=new Map();
    for(const S of subs){
      const h=projection?ref.A.find(Q.project(S).map(x=>ref.map[x])):S.ref;
      visible.set(h.id,S);
    }
    // A quotient label can be much wider than the original generator.
    // Share each row between neighbors, stopping at unrelated covers.
    const relabeled=Q||opt.relabel||G.customLabels;
    const radii=new Map();
    function labelRoom(id,{x,y,rx,ry},wanted){
      let room=Math.min(wanted,x-box[0]-5,box[0]+box[2]-x-5);
      for(const other of visible.keys()){
        const p=nodes.get(other);
        if(other!==id&&Math.abs(p.y-y)<p.ry+ry)
          room=Math.min(room,(Math.abs(p.x-x)-6)/2);
      }
      for(const [,,low,high] of covers){
        if(low===id||high===id||!visible.has(low)||!visible.has(high))continue;
        const a=nodes.get(low),b=nodes.get(high);
        if(y+ry<Math.min(a.y,b.y)||y-ry>Math.max(a.y,b.y)||a.y===b.y)continue;
        const slope=(b.x-a.x)/(b.y-a.y);
        room=Math.min(room,Math.abs(a.x+(y-a.y)*slope-x)-ry*Math.abs(slope)-4);
      }
      return Math.max(rx,room);
    }
    const inks={on:'#101921',dim:'#9baab1',hot:'#a35705',n:'#bd3533',h:blue,a:diamondColors.a.ink,b:diamondColors.b.ink,both:'#693998'};
    const fills={a:diamondColors.a.fill,b:diamondColors.b.fill,hot:gold,n:'#fbdedc',h:'#d1e6fb',both:'#e7d9fa'};
    let body='';
    for(const [,link,low,high] of covers){
      const S=visible.get(low),T=visible.get(high);
      if(!S||!T)continue;
      const edge=opt.edge?.(S,T),faded=role(S)==='dim'||role(T)==='dim';
      const dense=ref.A.subgroups.length>=26;
      const stroke=edge||(faded?'#d7dee1':ref.A.key==='S4'?'#526373':dense?'#526471':'#242f34');
      const opacity=edge?1:ref.A.subgroups.length>=98 ? .09 : ref.A.key==='S4' ? .62 : dense ? .55 : 1;
      const w=edge?Math.max(4,nodes.get(low).font*.13):ref.A.key==='S4'?2:1.55;
      body+=link.replace('<line ',`<line opacity="${opacity}" stroke="${stroke}" stroke-width="${w}" `);
    }
    for(const [,ring,ids] of rings)if(ids.split(' ').every(id=>visible.has(id))){
      if(opt.aligned){
        const row=ids.split(' ').map(id=>nodes.get(id)),xs=row.map(p=>p.x);
        body+=rect(Math.min(...xs)-76,row[0].y-40,Math.max(...xs)-Math.min(...xs)+152,80,40,'none','none',0,'class="class-ring"');
      }else body+=ring;
    }
    let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
    for(const [id,S] of visible){
      const {x,y,label}=nodes.get(id),state=role(S)||'on',mark=opt.mark?.(S);
      let {rx,ry,font}=nodes.get(id);
      const name=types&&G.customLabels&&!Q&&!opt.relabel?Algebra.quotient(G,G.one,'',S).name:opt.label?opt.label(S):S.name;
      // Keep the three Dic₆ lattices on identical sites. The three conjugates
      // are 140 units apart, while the singletons have a full row to themselves.
      if(opt.aligned){
        font=52;
        rx=Math.min(S.normal?108:60,width(name,font)/2+6);
        ry=34;
      }
      const expanded=relabeled&&!opt.aligned;
      if(expanded){
        const size=opt.den?ry*.78:font;
        const wanted=Math.max(width(name,size),opt.den?width(opt.den,size):0)/2+5;
        if(wanted>rx)rx=labelRoom(id,nodes.get(id),wanted);
        radii.set(id,rx);
      }
      const txt=inks[mark||state]||inks.on;
      const outline=S.normal&&(normal||classes),outlineClass=outline?(normal?' normal':' singleton'):'';
      const tint=fills[mark]||(normal&&S.normal?(state==='dim'?'#f2faf7':'#dff5eb'):opt.aligned||expanded&&rx>nodes.get(id).rx?'white':'transparent');
      const badge=opt.badge?.(S);
      const tag=badge?text(x,y-ry-font*.42,badge,font*.68,txt,'class="tag"'):'';
      // Use the original (sometimes stacked) text, including its exact font
      // sizes. Fit only new labels that have no equivalent in Small Groups.
      let content;
      if(G.native&&!opt.relabel&&!G.customLabels&&!Q){
        content=`<g transform="translate(${x} ${y})" fill="${txt}">${label}</g>`;
      }else{
        const fit=Math.min(font,(2*rx-3)/width(name,1));
        content=opt.den?text(x,y-ry*.47,name,Math.min(fit,ry*.78),txt)+
          line(x-rx+3,y,x+rx-3,y,txt,1.2)+text(x,y+ry*.47,opt.den,Math.min(ry*.78,(2*rx-4)/width(opt.den,1)),txt):
          text(x,y,name,fit,txt);
      }
      const face=rect(x-rx,y-ry,2*rx,2*ry,Math.min(rx,ry),tint,
        outline?(normal?teal:'#76828a'):'none',1.7,`class="face${outlineClass}"`+(outline?' stroke-dasharray="4.5 3.4"':''));
      if(opt.renderNode){
        body+=opt.renderNode(S,{x,y,rx,ry,font,face,content});
        continue;
      }
      const underline=S===opt.normalizer?
        line(x-rx*.8,y+ry+3,x+rx*.8,y+ry+3,'currentColor',Math.max(3,font*.095),'class="normalizer" stroke-linecap="round"'):
        state==='hot'?line(x-rx*.8,y+ry,x+rx*.8,y+ry,'#e6a532',2.7):'';
      body+=hit(kind+':'+S.id,(badge?badge+' = ':'')+name+' · order '+(Q?S.size/Q.kernel.size:S.size)+(S===opt.normalizer?' · normalizer':''),
        face+underline+content+tag+(opt.dots?`<circle class="overview-dot" cx="${x}" cy="${y}" r="34"/>`:''),state).replace('<g ',`<g data-sub="${id}" `);
    }
    const bounds=opt.aligned?nodes.keys():visible.keys();
    for(const id of bounds){
      const {x,y,rx,ry}=nodes.get(id);
      const pad=opt.aligned?80:(radii.get(id)??rx)+10;
      l=Math.min(l,x-pad);r=Math.max(r,x+pad);
      t=Math.min(t,y-ry-10);b=Math.max(b,y+ry+10);
    }
    // A single subgroup should not expand to fill the whole diagram.
    const view=axes?box.slice():[l,t,r-l,b-t];
    // Leave room for both scales beside the long row of involutions.
    if(axes&&G.key==='DQ16'&&(kind==='pick'||opt.renderNode)){
      view[0]-=100;view[2]+=200;
    }
    if(!axes&&visible.size===1){
      const pad=Math.max(0,(box[2]-view[2])/2);
      view[0]-=pad;view[2]+=2*pad;
    }
    const detail=ref.settings.zoom&&visible.size>4;
    let scales=axes?axis:'';
    if(axes&&view[0]!==box[0]){
      let shift=view[0]-box[0];
      scales=axis.replace(/<g class="axis/g,()=>{const dx=shift;shift=-shift;return '<g transform="translate('+dx+' 0)" class="axis'});
    }
    return svg(view[2],view[3],body+scales,'Subgroup lattice of '+(Q||G).name,'lattice')
      .replace('<svg ',detail?'<svg data-detail="true" ':'<svg ')
      .replace('viewBox="0 0 ',`viewBox="${view[0]} ${view[1]} `);
  }

  // Reuse complete edge paths (including arrowheads), vertex labels and
  // dimensions. Numbering is translated back to this diagram's elements.
  const graphCache=new WeakMap();
  function reference(X){
    const ref=Algebra.plan(X);
    if(graphCache.has(ref))return graphCache.get(ref);
    const {d,settings,map,back,A}=ref;
    const source=d.cayley(settings);
    const [l,t,w,h]=source.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
    const pts=[],paths={},labels=[],radii=[],edges=[];
    for(const [,pos,v,body] of source.matchAll(/<g transform="translate\((.*?)\)" data-v="(\d+)"[^>]*>(.*?)<\/g>/gs)){
      const [x,y]=pos.split(',').map(Number),i=back[v];
      pts[i]=[x-l,y-t];
      labels[i]=body.slice(body.indexOf('<text')).trim();
      radii[i]=+body.match(/<circle r="([^"]+)" class="disc"/)[1];
    }
    for(const [,a,b,g,route] of source.matchAll(/<g data-from="(\d+)" data-to="(\d+)" data-gen="(\d+)"[^>]*>(.*?)<\/g>/gs)){
      if(A.step(+a,+g)!==+b)throw Error('Unexpected generator edge in '+A.key);
      edges.push({i:back[a],j:back[b],route});
      paths[g+','+a]=route;
      if(A.order(+g)===2)paths[g+','+b]=route;
    }
    if(pts.filter(Boolean).length!==X.size)throw Error('Incomplete graph for '+X.name);
    const result={pts,map,paths,l,t,w,h,edges,labels,radii};
    graphCache.set(ref,result);
    return result;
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
  function edge(a,b,color,bend=0,arrow=false,radius=24,scale=1,along=.5) {
    const dx=b[0]-a[0], dy=b[1]-a[1], len=Math.hypot(dx,dy);
    if(!len)return '';
    const c=[a[0]+dx*along-dy*bend/len,a[1]+dy*along+dx*bend/len];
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
    const {map,pts,paths,l,t}=reference(A);
    const [x,y]=pts[i],[u,v]=pts[A.mul(i,g)];
    const route=paths[map[g]+','+map[i]],k=p.r/23;
    if(!route)return edge([p.x,p.y],[q.x,q.y],color,0,A.order[g]>2,q.r,k);
    if(Math.hypot(q.x-p.x-k*(u-x),q.y-p.y-k*(v-y))<.05){
      return `<g transform="translate(${p.x-k*(x+l)} ${p.y-k*(y+t)}) scale(${k})">${route.replaceAll(/#[a-f0-9]{6}/gi,color)}</g>`;
    }
    const d=Math.hypot(u-x,v-y),length=Math.hypot(q.x-p.x,q.y-p.y);
    const arc=route.match(/ A([\d.]+) [\d.]+ 0 0 ([01])/);
    const control=route.match(/ Q([-\d.]+),([-\d.]+)/);
    let bend=0;
    if(arc){
      const R=Number(arc[1]);
      bend=(arc[2]==='1'?-2:2)*(R-Math.sqrt(Math.max(0,R*R-d*d/4)));
    }else if(control){
      const offset=((control[2]-y-t)*(u-x)-(control[1]-x-l)*(v-y))/d;
      bend=offset*(A.order[g]===2?1:d/Math.max(1,2*Math.hypot(control[1]-x-l,control[2]-y-t)));
    }
    return edge([p.x,p.y],[q.x,q.y],color,bend*Math.min(k,length/d),A.order[g]>2,q.r,q.r/23);
  }
  // Follow the displayed generator edges, even when the quotient uses a
  // different generating set. Both animations supply the current endpoints.
  function movingGraph(A,kind,F,chapter){
    const layout=chapter?chapterGraph(A,kind,F):reference(A);
    const links=layout.edges.map(({i,j,route})=>({
      i,j,g:A.mul(A.inverse[i],j),color:route.match(/#[a-f0-9]{6}/i)[0]
    }));
    return points=>{
      let paths='';
      for(const {i,j,g,color} of links){
        const p=points[i],q=points[j];
        if(Math.hypot(q.x-p.x,q.y-p.y)<=p.r+q.r)continue;
        paths+=chapter?edge([p.x,p.y],[q.x,q.y],color,0,A.order[g]>2,q.r,q.r/23):
          movingEdge(A,g,i,p,q,color);
      }
      return '<g class="moving-edges">'+paths+'</g>';
    };
  }
  const nodeGray='#dfe1e3';
  function vertex(x,y,r,label,selected,fill=nodeGray,interactive=false){
    const font=Math.min(r,1.7*r/width(label,1));
    const halo=interactive?`<ellipse class="halo" cx="${x}" cy="${y}" rx="${r+5}" ry="${r+5}" fill="transparent" stroke="transparent" stroke-width="2"/>`:'';
    return halo+`<circle class="face" cx="${x}" cy="${y}" r="${r}" fill="${selected?gold:fill}" stroke="#152028" stroke-width="1.55"/>`+
      text(x,y,label,font,'#101921');
  }
  // Chapter 4 pairs opposite quaternions at the same corner. The
  // corresponding coset and its image occupy that corner in each square.
  function chapterMap(G,H,F){
    return G.key==='Q8'&&H.key==='A4'&&F.I?.ref.type==='V_4';
  }
  function chapterGraph(A,kind,F,targetRadius=31){
    const pts=[],edges=[],labels=[],radii=[];
    const square=(group,x,y,r)=>group.forEach((v,i)=>pts[v]=[x+(i%2?1:-1)*r,y+(i<2?-1:1)*r]);
    const connect=(i,j,c,directed=false,bend=0,along=.5)=>edges.push({i,j,route:edge(pts[i],pts[j],colors[c],bend,directed,radii[j]||23,1,along)});
    const result=(w,h)=>({pts,edges,labels,radii,w,h,l:0,t:0});
    const corners=[0,1,4,5];
    if(kind==='g'){
      square(corners,168,168,135);
      square(corners.map(x=>A.mul(x,2)),168,168,67.5);
      for(const i of corners)connect(i,A.mul(i,2),2);
      for(const i of A.el)A.gens.forEach((g,k)=>connect(i,A.mul(i,g),k,true));
      return result(336,336);
    }
    if(kind==='q'){
      square(corners.map(x=>F.Q.of[x]),148,148,115);
      for(const i of A.el)F.Q.gens.forEach((g,k)=>{
        const j=A.mul(i,g);
        if(i<j)connect(i,j,k);
      });
      return result(296,296);
    }
    const image=corners.map(x=>F.map[x]),[,x,z]=image;
    // Pick the three-cycle whose conjugation sends x to z, even after
    // the generator images have been changed in the controls.
    const a=A.el.find(i=>A.order[i]===3&&A.conj(Algebra.side==='left'?A.inverse[i]:i,x)===z);
    const coset=g=>image.map(v=>A.mul(g,v));
    const rows=[image,coset(a),coset(A.mul(a,a))];
    square(rows[0],379,256,72);
    square(rows[1],121,108,72);
    square(rows[2],121,404,72);
    // Reuse Small Groups' permutation typesetting, including stacked cycles.
    const native=reference(A);
    for(const i of A.el){
      radii[i]=targetRadius;
      labels[i]=`<g transform="scale(${radii[i]/native.radii[i]})">${native.labels[i]}</g>`;
    }
    const bends=[[20,32,7,5],[29,24,10,8],[10,32,31,10]];
    rows.forEach((row,k)=>row.forEach((i,j)=>{
      const v=A.mul(i,a);
      const length=Math.hypot(pts[i][0]-pts[v][0],pts[i][1]-pts[v][1]);
      // Shift the long diagonal's control point toward its destination
      // so it clears the corners of both squares.
      connect(i,v,2,true,length*Math.tan(bends[k][j]*Math.PI/180)/2,k===2&&j===2 ? .75 : .5);
    }));
    for(const [e,h,v,b] of rows){
      connect(e,h,0);connect(v,b,0);connect(e,v,1);connect(h,b,1);
    }
    return result(490,512);
  }
  function cosetColor(i){
    return previewColors[i]||palette[i]||`hsl(${i*137%360} 74% 76%)`;
  }
  function graph(A,opt={}){
    const {kind='g',active=()=>false,inImage=()=>true}=opt;
    const {pts,l,t,w,h,edges,labels,radii}=opt.chapter?chapterGraph(A,kind,opt.chapter):reference(A);
    const paths=edges.map(({i,j,route})=>{
      const word=A.label(A.mul(A.inverse[i],j));
      if(/^[a-zA-Z]+$/.test(word))route=route.replaceAll('<path ', '<path data-tex-gen="'+word+'" ');
      return inImage(i)&&inImage(j)?route:'<g opacity=".24">'+route+'</g>';
    }).join('');
    let nodes='';
    for(const i of A.el){
      const [x,y]=pts[i],str=A.label(i),sel=active(i),dim=!inImage(i),r=opt.radius||radii[i]||23;
      const label=A.key&&!A.customLabels&&labels[i]?`<g transform="translate(${x} ${y})" fill="#101921">${labels[i]}</g>`:
        text(x,y,str,Math.min(r,1.7*r/width(str,1)),'#101921');
      const color=opt.coset?.(i);
      nodes+=hit(kind+':'+i,str+(dim?' · outside the image':''),
        `<ellipse class="halo" cx="${x}" cy="${y}" rx="${r+5}" ry="${r+5}" fill="transparent" stroke="transparent" stroke-width="2"/>
         <circle class="face" cx="${x}" cy="${y}" r="${r}" fill="${color||(sel?gold:nodeGray)}" stroke="${color&&sel?amber:'#152028'}" stroke-width="${color&&sel?4:1.55}"/>`+label,sel?'hot':dim?'dim':'');
    }
    return svg(w,h,`<g transform="translate(${-l} ${-t})">${paths}</g>`+nodes,'Cayley graph of '+A.name,A.name==='V₄'?'cayley klein':'cayley');
  }
  function table(A,opt){
    const {kind,order=A.el,active,inImage=()=>true,shade=x=>x,block=0}=opt;
    const s=Math.max(36,...A.el.map(x=>width(A.label(x),18)+10)),gap=4,len=(A.size+1)*s+gap;
    let body=text(s/2,s/2,A.add?'+':'·',24);
    for(let i=-1;i<A.size;i++)for(let j=-1;j<A.size;j++){
      if(i===-1&&j===-1)continue;
      const header=i===-1||j===-1, a=order[i],b=order[j];
      const z=header?order[Math.max(i,j)]:Algebra.side==='left'?A.mul(b,a):A.mul(a,b);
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
  function centerTitle(G,R){
    // A third nonidentity generator would put diagonals through the title.
    return R.type==='V_4'&&new Set(G.gens.map(g=>R.of[g]).filter(Boolean)).size===2;
  }
  function boxedGraph(G,F,twice,selected,title,track=null){
    const {Q,R,double,toR,blocks}=F;
    const gs=G.gens.map((g,i)=>[R.of[g],genColor(G,i)]);
    const sites=boxLayout(G,F);
    const raw=sites?.pts||reference(R).pts;
    const count=blocks[0].length,per=Q.sets[0].length;
    const innerCols=per===4?2:Math.min(per,4),innerRows=Math.ceil(per/innerCols);
    const cols=sites?.triangle?2:Math.min(count,Math.ceil(Math.sqrt(count/innerCols)));
    const rows=Math.ceil(count/cols);
    const cell=Math.max(32,...G.el.map(x=>width(G.label(x),20)+10));
    const bw=Math.max(cols*(innerCols*cell+10)+10,124);
    const bh=rows*(innerRows*30+12)+10;
    // Reserve the same space for corresponding vertices in both graphs.
    const labelWidth=Math.max(bw,...double.el.map(x=>width(double.label(x),21)+14),
      ...R.el.map(x=>width(R.label(x),21)+14));
    const xs=raw.map(p=>p[0]),ys=raw.map(p=>p[1]);
    const distance=Math.min(...raw.flatMap(([x,y],i)=>raw.slice(i+1).map(([u,v])=>Math.hypot(x-u,y-v))));
    const centered=centerTitle(G,R);
    const unit=(centered?Math.max(labelWidth+68,bh+86):Math.hypot(labelWidth,bh+72)+24)/distance;
    const margin=sites?.prism?104:44;
    const W=(Math.max(...xs)-Math.min(...xs))*unit+labelWidth+26,H=(Math.max(...ys)-Math.min(...ys))*unit+bh+2*margin;
    const pts=raw.map(([x,y])=>[(x-Math.min(...xs))*unit+labelWidth/2+13,(y-Math.min(...ys))*unit+bh/2+margin]);
    let edges='',nodes='';
    const links=[];
    const seen=new Set();
    for(const [g,k] of gs){
      if(!g||seen.has(g))continue;
      seen.add(g);seen.add(R.inverse[g]);
      const directed=R.order[g]>2;
      for(const z of R.el){
        const j=R.mul(z,g);
        if(!directed&&j<z)continue;
        const [x,y]=pts[z],[u,v]=pts[j];
        // Put return edges outside the prism, including when the lower
        // cycle runs backwards. Midpoint heads clear the rectangular boxes.
        if(sites){
          const dx=u-x,dy=v-y,len=Math.hypot(dx,dy);
          const bend=sites.triangle?len*.38:sites.prism&&Math.abs(dx)>unit*50?
            (y<H/2?-1:1)*Math.sign(dx)*(bh+margin+42):0;
          edges+=boxEdge(x,y,u,v,bend,colors[k],4,directed);
          continue;
        }
        const bend=clearance(pts,x,y,u,v,Math.min(bw,bh)/2);
        const angle=Math.atan2(v-y,u-x);
        const pad=Math.min(bw/Math.abs(Math.cos(angle)),bh/Math.abs(Math.sin(angle)))/2;
        links.push([x,y,u,v,bend]);
        edges+=arrow(x,y,u,v,colors[k],4,bend,directed,pad+3);
      }
    }
    for(const z of R.el){
      const [x,y]=pts[z],l=x-bw/2,t=y-bh/2;
      const label=twice?double.label(toR.indexOf(z)):R.label(z);
      let body=rect(l,t,bw,bh,10,selected===z?'#fff0cb':'#e0f0ff',selected===z?amber:blue,selected===z?3:2,'class="face"');
      const w=(bw-10)/cols,h=(bh-10)/rows;
      (sites?.triangle?blocks[z]:blocks[z].slice().reverse()).forEach((c,i)=>{
        const a=l+5+(i%cols)*w,b=t+5+Math.floor(i/cols)*h;
        if(twice){
          const match=track!=null&&Q.of[track]===c;
          const attr=track==null?'pointer-events="none"':'data-rep="'+Q.rep[c]+'"';
          body+=rect(a+2,b+2,w-4,h-4,5,match?'#fff0cb':'#ffe6e4',match?amber:'#d57470',match?3:1.35,attr);
        }
        (sites?.triangle&&G.key==='Z6x4'?[1,3,0,2].map(j=>Q.sets[c][j]):Q.sets[c]).forEach((v,j)=>{
          body+=text(a+(j%innerCols+.5)*w/innerCols,b+h*(Math.floor(j/innerCols)+.5)/innerRows,G.label(v),20,'#243c49');
        });
      });
      // Prefer the outside of each row. In other layouts, check both
      // sides against the actual quadratic edges before choosing a label site.
      const side=y>H/2?1:-1;
      const offset=bh/2+22;
      const collisions=cy=>{
        let hits=0;
        for(const [a,b,u,v,bend] of links){
          const len=Math.hypot(u-a,v-b);
          if(x<Math.min(a,u)-labelWidth/2-Math.abs(bend)||x>Math.max(a,u)+labelWidth/2+Math.abs(bend))continue;
          for(let i=1;i<len/8;i++){
            const f=i*8/len,k=2*f*(1-f)*bend/len;
            if(Math.abs(a+f*(u-a)+k*(v-b)-x)<labelWidth/2&&Math.abs(b+f*(v-b)-k*(u-a)-cy)<16){hits++;break}
          }
        }
        return hits;
      };
      const outside=y+side*offset,inside=y-side*offset;
      const cy=!centered&&collisions(outside)>collisions(inside)?inside:outside;
      const cx=sites?.prism&&Math.abs(x-W/2)>1?x+Math.sign(x-W/2)*18:x;
      body+=text(cx,cy,label,21,twice?'#9e3131':'#155da0','class="coset-label" style="pointer-events:auto;paint-order:stroke;stroke:white;stroke-width:5px;stroke-linejoin:round"');
      nodes+=hit('last:'+z,label,body,selected===z?'hot':'');
    }
    if(centered)nodes+=text(W/2,H/2,title,24,ink,'class="graph-title"');
    return svg(W,H,edges+nodes,twice?'Quotient of the quotient':'Direct quotient','box-graph');
  }
  // Keep the small diagrams decorative. Only the surrounding link is interactive.
  const dicScale=[.235,.235];
  const correspondenceOrange='#d88b11', royal='#095aff', green='#00a347';
  const diamondColor=(D,S)=>D.left.interval.includes(S)?royal:D.right.interval.includes(S)?green:null;
  // Keep both highlighted intervals in front of the rest of the lattice.
  // At crossings the upper (green) interval stays continuous.
  const edgeLayer=color=>color===green?2:color?1:0;
  const previewColors=['#a6df72','#ffb673','#66b8ff','#d99be9'];
  // A vertex of G/H contains two N-cosets. Use the quotient product
  // for every edge: the second row can run in either direction.
  function boxEdge(x,y,u,v,bend,color,w,directed){
    const dx=u-x,dy=v-y,len=Math.hypot(dx,dy);
    const cx=(x+u)/2-bend*dy/len,cy=(y+v)/2+bend*dx/len;
    const mx=(x+u+2*cx)/4,my=(y+v+2*cy)/4;
    const head=`<path transform="translate(${mx} ${my}) rotate(${Math.atan2(dy,dx)*180/Math.PI}) scale(${w===4?2.2:1})" fill="${color}" d="M5 0L-4 -4L-2.5 0L-4 4Z"/>`;
    return path('M'+x+' '+y+' Q'+cx+' '+cy+' '+u+' '+v,color,w)+(directed?head:'');
  }
  function boxLayout(G,{Q,R,blocks}){
    if(G.gens.length!==2||blocks[0].length!==2)return;
    const [a,b]=G.gens.map(g=>R.of[g]);
    const count=R.order[a],per=Q.sets[0].length;
    const triangle=R.size===3&&count===3&&!b&&per===4;
    const pair=R.size===2*count&&R.order[b]===2&&per===2;
    const sites=triangle?[[81,78],[50,17],[19,78]]:
      pair&&count===3?[[13,31],[50,31],[87,31],[13,69],[50,69],[87,69]]:
      pair&&count===4?[[90,90],[90,10],[10,10],[10,90],[65,65],[65,35],[35,35],[35,65]]:null;
    if(!sites)return;
    const pts=[];
    for(let z=0,i=0;i<count;i++,z=R.mul(z,a)){
      pts[z]=sites[i];
      if(pair)pts[R.mul(z,b)]=sites[i+count];
    }
    if(pts.filter(Boolean).length!==R.size)return;
    return {a,b,count,triangle,pts,prism:pair&&count===3};
  }
  function boxPreview(G,s){
    const F=Algebra.fraction(G,G.subs[s.n],G.subs[s.h]);
    const sites=boxLayout(G,F);
    if(!sites)return;
    const {Q,R,blocks}=F,{a,b,triangle,count,pts}=sites;
    const w=triangle?35:count===3?22:17,h=triangle?26:w;
    let edges='',nodes='';
    for(const z of R.el){
      const [x,y]=pts[z];
      if(b&&z<R.mul(z,b))edges+=line(x,y,...pts[R.mul(z,b)],colors[genColor(G,1)],2.4);
      const [u,v]=pts[R.mul(z,a)],color=colors[genColor(G,0)];
      const dx=u-x,dy=v-y,len=Math.hypot(dx,dy);
      const bend=triangle?len*.38:count===3&&Math.abs(dx)>50?(y<50?-48:48)*Math.sign(dx):0;
      edges+=boxEdge(x,y,u,v,bend,color,2.35,true);
      nodes+=rect(x-w/2,y-h/2,w,h,3,'#d1e6fb',blue,1.8);
      blocks[z].forEach((c,i)=>{
        const cx=x+(triangle?(i-.5)*16:0),cy=y+(triangle?0:(i-.5)*h*.425);
        nodes+=rect(cx-(triangle?7:w*.38),cy-(triangle?10:h*.17),triangle?14:w*.76,triangle?20:h*.34,1.4,'#ffdad6','#c0423d',1);
        Q.sets[c].forEach((_,j)=>{
          const px=cx+(j%2-.5)*(triangle?6:w*.31),py=cy+(triangle?((j>>1)-.5)*8:0);
          nodes+=`<circle cx="${px}" cy="${py}" r="${triangle?2.05:w*.077}" fill="#782e2c"/>`;
        });
      });
    }
    return `<svg aria-hidden="true" class="preview" viewBox="0 0 100 100">${edges+nodes}</svg>`;
  }
  function preview(G,s,side=62,nodeFill=null,layout=null){
    if(s.tab==='fraction'&&(s.view==='nested'||s.view==='compare')){
      const boxes=boxPreview(G,s);
      if(boxes)return boxes;
    }
    if(s.tab==='maps'&&!nodeFill){
      const H=Algebra.group(s.to),F=Algebra.hom(G,H,s.images);
      if(s.view==='tables'){
        // Group rows and columns by kernel coset, as in the full table.
        const order=F.Q.sets.flat(),block=F.N.size,n=G.size;
        let cells='';
        for(let i=0;i<n;i++)for(let j=0;j<n;j++){
          const [a,b]=[order[i],order[j]];
          const z=Algebra.side==='left'?G.mul(b,a):G.mul(a,b);
          cells+=rect(j*10+.45,i*10+.45,9.1,9.1,1,palette[F.Q.of[z]]);
        }
        const len=n*10;
        for(let d=block*10;d<len;d+=block*10)
          cells+=line(d,0,d,len,ink,1.3)+line(0,d,len,d,ink,1.3);
        return `<svg aria-hidden="true" class="preview table-preview" viewBox="-1 -1 ${len+2} ${len+2}">${cells}${rect(0,0,len,len,1,'none',ink,1.3)}</svg>`;
      }
      if(s.quotientPreview)return preview(F.Q,s,side,i=>cosetColor(i));
      if(s.imagePreview==='lattice')return preview(H,{tab:'image',image:F.I});
      if(s.imagePreview==='graph')return preview(H,s,side,i=>F.I.members.includes(i)?'#60c7aa':nodeGray,reference(H));
      if(chapterMap(G,H,F))return preview(H,s,side,i=>previewColors[F.embed.indexOf(i)]||nodeGray,chapterGraph(H,'t',F,23));
      return preview(G,s,side,i=>cosetColor(F.Q.of[i]));
    }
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
          const j=R.mul(z,R.of[g]);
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
      const {pts,edges:links,l,t,w,h}=layout||reference(G);
      const k=Math.max(w,h)/side;
      const edges=links.map(({route,i,j})=>{
        // Catalogue arrowheads have unit length. Chapter paths use a
        // 16-unit arrowhead, so keep their separate scale.
        const unitHead=route.includes('translate(-1,0)');
        const inner=G.key==='D8'&&Math.hypot(pts[i][0]-w/2,pts[i][1]-h/2)<w*.3;
        const head=unitHead?(inner?4:G.key==='Q8'?7:6):(G.key==='Q8'?.39:.29);
        const path=route.replace(/stroke-width="[^"]+"/g,`stroke-width="${1.4*k}"`)
          .replace(/rotate\(([^)]+)\)( scale\([^)]+\))?/g,`rotate($1) scale(${k*head})`);
        const faint=layout&&(nodeFill(i)===nodeGray||nodeFill(j)===nodeGray);
        return faint?`<g opacity="${s.imagePreview==='graph' ? .17 : .42}">${path}</g>`:path;
      }).join('');
      return frame([0,0,w,h].join(' '),`<g transform="translate(${-l} ${-t})">${edges}</g>`+
        pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" opacity="${s.imagePreview==='graph'&&nodeFill(i)===nodeGray ? .38 : 1}" r="${layout?.radii[i]||Math.max(23,2*k)}" fill="${nodeFill?.(i)||nodeGray}" stroke="#183338" stroke-width="${k*.85}"/>`).join(''));
    }
    const sites=s.sites||previewSites(G);
    const position=S=>{
      const [x,y]=sites[S.id];
      return G.key==='Dic6'?[x*dicScale[0],y*dicScale[1]]:[x,y];
    };
    const xs=G.subs.map(S=>position(S)[0]),ys=G.subs.map(S=>position(S)[1]);
    const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys),k=Math.max(w,h)/53;
    const diamond=s.tab==='diamonds'?Algebra.diamond(G,G.subs[s.a],G.subs[s.b]):null;
    // Show the entire lattice, with the interval above N in the foreground.
    // The three-kernel comparison highlights alternatives instead.
    const shade=!s.shared&&!diamond&&G.key!=='C4rtC4';
    const faded=S=>s.image?!Algebra.subset(S,s.image):shade&&!Algebra.subset(G.subs[s.n],S);
    // Distinguish the three possible order-two kernels, left to right.
    const kernels=G.key==='C4rtC4'?new Map([[G.gen([8]),blue],[G.gen([10]),'#df3030'],[G.gen([2]),'#009746']]):null;
    const color=S=>s.image?(S===s.image?teal:null):kernels?kernels.get(S):diamond?diamondColor(diamond,S):
      S.id===s.h?(s.tab==='fraction'?blue:correspondenceOrange):S.id===s.n?(s.tab==='fraction'?'#cf3737':blue):null;
    const edges=['','',''],dense=diamond&&G.subs.length>=20;
    // The seven reflection edges of D₇ would otherwise run together.
    const weight=diamond?.left.type==='D_7'?1:1.8;
    const crowded=shade&&G.subs.length>14;
    const edgeWidth=G.subs.length>40 ? .55 : 1;
    const dotSize=G.subs.length>40?1.05:G.subs.length>16?1.8:2.35;
    let nodes='',background='',muted='';
    for(const S of G.subs){
      const [x,y]=position(S),c=color(S);
      for(const T of S.up){
        const active=c&&c===color(T);
        if(faded(S)||s.image&&faded(T))muted+=line(x,y,...position(T),'#cdd8dd',k*.85);
        else edges[edgeLayer(active&&c)]+=line(x,y,...position(T),active?c:s.image?teal:crowded?'#647f8c':'#91a4ac',k*(active?weight:edgeWidth));
      }
      const radius=shade?(c?3.4:dotSize):
        G.size>24?1.65:diamond?(c?2.2:1.65):c?3.4:2.35;
      const dot=`<circle cx="${x}" cy="${y}" r="${k*radius}" fill="${c||'white'}" stroke="${faded(S)?'#bacbd1':c||'#183338'}" stroke-width="${k}"/>`;
      if((diamond||shade)&&!c)background+=dot;
      else nodes+=dot;
    }
    if(shade)edges[0]=`<g opacity="${crowded ? .55 : 1}">${muted}</g>`+edges[0]+background;
    if(diamond)edges[0]=`<g opacity="${dense ? .45 : .7}">${edges[0]}${background}</g>`;
    return frame([Math.min(...xs)-4*k,Math.min(...ys)-4*k,w+8*k,h+8*k].join(' '),edges.join('')+nodes);
  }
  // Illustrate the opening example of each theorem without duplicating its controls.
  function overview(s){
    const G=Algebra.group(s.key);
    const sites=previewSites(G);
    const N=G.subs[s.n],H=G.subs[s.h];
    const frame=body=>`<svg class="drawing overview" aria-hidden="true" viewBox="0 0 520 204">${body}</svg>`;
    if(s.tab==='maps'){
      const target=Algebra.group(s.to),F=Algebra.hom(G,target,s.images);
      const diagram=(A,kind,x,y,d)=>{
        const fill=i=>previewColors[A===G?F.Q.of[i]:A===target?F.embed.indexOf(i):i]||nodeGray;
        return preview(A,s,d,fill,chapterGraph(A,kind,F,25)).replace('<svg ',`<svg x="${x-d/2}" y="${y-d/2}" width="${d}" height="${d}" `);
      };
      return frame(diagram(G,'g',108,65,118)+diagram(target,'t',415,76,144)+
        diagram(F.Q,'q',260,158,78)+
        mapArrow(178,60,151,0,null)+mapArrow(149,118,62,40,'onto')+mapArrow(309,156,41,-33,'hook')+
        text(254,43,'φ',21)+text(164,157,'π',18)+text(346,157,'ι',18)+
        text(108,149,G.name,20)+text(415,170,target.name,20)+text(260,158,F.Q.name,17));
    }
    const red='#c53736';
    function mini(subs,cx,cy,sx,sy,paint,fade=()=>false,bounds=subs,layout=sites,oval=false){
      const coords=bounds.map(S=>layout[S.id]);
      const span=i=>Math.max(...coords.map(p=>p[i]))-Math.min(...coords.map(p=>p[i]));
      const factor=Math.min(1,178/(sy*span(1)),(s.tab==='fraction'?135:214)/(sx*span(0)));
      sx*=factor;sy*=factor;
      const mid=i=>(Math.max(...coords.map(p=>p[i]))+Math.min(...coords.map(p=>p[i])))/2;
      const mx=mid(0),my=mid(1);
      const point=S=>[cx+(layout[S.id][0]-mx)*sx,cy+(layout[S.id][1]-my)*sy];
      const edges=['','',''];
      let nodes='';
      if(oval){
        const group=G.subs.find(S=>S.cls.length===3).cls;
        const xs=group.map(S=>point(S)[0]),y=point(group[0])[1];
        edges[0]+=rect(Math.min(...xs)-11,y-11,Math.max(...xs)-Math.min(...xs)+22,22,11,'none','#718291',1.15,'stroke-dasharray="3 2.5"');
      }
      for(const S of subs){
        const [x,y]=point(S),c=paint(S),dim=fade(S);
        for(const T of S.up)if(subs.includes(T)){
          const strong=c&&c===paint(T);
          edges[edgeLayer(strong&&c)]+=line(x,y,...point(T),dim||fade(T)?'#cdd8dd':strong?c:'#526976',strong?2.6:1.25);
        }
        const r=subs.length>15?3.6:c?5.4:4;
        nodes+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${c||'white'}" stroke="${c||(dim?'#bacbd1':ink)}" stroke-width="1.5"/>`;
      }
      return edges.join('')+nodes;
    }
    const projection=(x,y,length)=>`<path d="M${x} ${y}h${length}m-6 -6 6 6-6 6m-4.5 -12 6 6-6 6" fill="none" stroke="${ink}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>`;
    if(s.tab==='correspondence'){
      const Q=Algebra.quotient(G,N),color=S=>S===N?royal:S===H?correspondenceOrange:null;
      return frame([137,383].map((x,i)=>
        mini(i?Q.interval:G.subs,x,102,...dicScale,color,S=>!Q.interval.includes(S),G.subs,sites,true)
      ).join('')+projection(231,90,70));
    }
    if(s.tab==='fraction'){
      const {Q,R}=Algebra.fraction(G,N,H);
      const centers=[79,269,447];
      return frame([G.subs,Q.interval,R.interval].map((subs,i)=>
        mini(subs,centers[i],102,[.218,.28,.316][i],[.273,.346,.432][i],S=>S===N?red:S===H?royal:null,
          S=>i===0?!Q.interval.includes(S):i===1&&!R.interval.includes(S))
      ).join('')+projection(151,102,44)+projection(337,102,44));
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
  return {cosetColor,chapterMap,mapArrow,overview,preview,width,vertex,movingGraph,genColor,colors,diamondColors,ink,teal,blue,amber,text,line,rect,arrow,svg,math,lattice,graph,table,hit,boxedGraph,centerTitle};
})();
