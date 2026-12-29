// Each panel uses a real example. A link opens that exact state in the explorer.
const Comparisons=(()=>{
  const {group,hom,fraction,quotient}=Algebra;
  const {math:m}=Draw;
  const collection=[
    ['coordinates','Two ways to group 24 elements','boxes',[6,52],
      'In the Chapter 4 example, select a red box. The same four elements fill a blue box in the second example.'],
    ['prisms','Two triangular prisms','boxes',[50,51],
      'Both chains use '+m('⟨r⁶⟩ ≤ ⟨r³⟩')+'. Compare the directions of the two triangular cycles in each prism. Why does a reflection reverse the direction while a commuting involution preserves it?'],
    ['klein-quotients','Three '+m('V₄')+' quotients of groups of order 8','fibers',[80,0,97],
      'Try each of the three involutions in '+m('V₄')+'. In which groups do its lifts have order four? Count how often this happens in each column.'],
    ['square-quotients','Three '+m('D₄')+' quotients of groups of order 16','fibers',[98,99,84],
      'Select a reflection, then move one step along a rotation cycle. Which group alternates between lifts of order two and lifts of order four?'],
    ['abelian-quotients','Three '+m('C₄ × C₂')+' quotients of groups of order 16','fibers',[100,101,102],
      'Select a lift of '+m('r')+', then a lift of '+m('s')+'. Which generator doubles in order in each column? Why do the first two groups have the same quotient even though only one is abelian?'],
    ['extraspecial','Two extraspecial groups over '+m('C₂⁴'),'fibers',[114,115],
      'Select c in either graph. Its two lifts are involutions on the left and elements of order four on the right. Try other pairs of opposite elements.'],
    ['wreath','Two wreath products of order 32','lattice',[120,121],
      'Both centers have order four. Highlight them and compare the intervals above them. One quotient is dihedral and the other is elementary abelian.'],
    ['triangle','Two roads to the triangle','fibers',[81,95],
      'Select a reflection of the hexagon. How do the orders in its fiber compare with those in the matching fiber of '+m('Dic₆')+'.'],
    ['order27','Two nonabelian groups of order 27','fibers',[89,96],
      'Both centers have order three. Select a coset on the right with elements of order nine. What orders occur in the matching coset on the left?'],
    ['codomains','Same kernel, different codomains','codomains',[83,46,93],
      'The same four permutations in '+m('S₄')+' form the kernel each time. Select an image vertex to trace a common fiber. Faded vertices have no preimage.'],
    ['cube-covers','Two double covers of the cube','fibers',[86,87],
      'Both groups cover '+m('S₄')+'. Compare the lifts of a transposition. Can you find an involution whose lifts have order four in both groups?'],
    ['binary','The three binary polyhedral groups','binary',[85,86,88],
      'Select a rotation in each target to see both lifts. Why does every half-turn lift to two elements of order four?'],
    ['lines','Permuting four lines','lines',[44,45],
      'Act on the four lines through the origin in '+m('ℤ₃²')+' and fix 5. Select a permutation to find its two matrix lifts. What happens when you select an odd permutation?'],
    ['klein','The same Klein four-group in '+m('A₄'),'fibers',[1,49],
      'Both kernels have order two. Select a vertex to highlight both fibers over its image. Which involutions in the image lift to elements of order four?'],
    ['eight','Two images of order eight','images',[47,36],
      'Both quotients have order eight. Which image is normal in its target? Select a vertex to see where its coset lands.'],
    ['central-paths','The same 67 subgroups above the center','paths',[122,123],
      'The full lattices have 110 and 78 subgroups. Choose First quotient to see the same 67 subgroups in both columns. Which plane comes from the second factor?'],
    ['square-pairs','Two paths to '+m('D₃'),'paths',[109,110],
      'Start with '+m('S₄ × C₂')+'. Collapse the extra factor first or the Klein four-group first. Which subgroups survive both routes?'],
    ['cube-paths','Two double covers of the cube','paths',[105,33],
      'Quotient each group by its center. Where does the quaternion subgroup go in the rotation group of the cube?'],
    ['tetrahedral-paths','Two steps down the tetrahedral families','paths',[112,113],
      'At each step the order of '+m('s')+' drops by a factor of three. Follow the central involution on the right. Why is the right-hand group always twice as large?'],
    ['paths','Two paths to '+m('A₄'),'paths',[111,34],
      'Start with '+m('Q₈ ⋊ C₉')+' and collapse its center in two steps. The first kernels have orders two and three. Where does the remaining part of the center go?'],
    ['squares','Fifteen subgroups each','lattice',[53,4],
      'The proper subgroups have the same types and counts. Select an order-two subgroup and count the order-four groups directly above it. Can you distinguish the lattices?'],
    ['semiabelian','Two groups of order 16','same',[54,55],
      'The two lattices agree. Which two complements of the cyclic subgroup cease to be normal?'],
    ['nine','A conjugate triple','same',[56,40],
      'These groups have identical lattices. Which three order-three subgroups form a single conjugacy class on the right?'],
    ['order32','An action by the fifth power','same',[61,62],
      'The action on the right is '+m('bab⁻¹ = a⁵')+'. The lattice has 22 subgroups in both cases. Which four lose normality?'],
    ['order64','Three groups of order 64','same',[63,64,65],
      'The direct product is the abelian reference. In the two semidirect products, '+m('bab⁻¹ = aᵏ')+' with '+m('k = 5')+' or '+m('9')+'. All three lattices have 29 subgroups. Can you predict the centers?'],
    ['order81','Two groups of order 81','same',[66,67],
      'The action on the right is '+m('bab⁻¹ = a⁴')+'. The lattices are isomorphic and each has 23 subgroups. Which cyclic subgroups of order nine are normal?'],
    ['planes','The nonabelian groups of order 27','lift',[40,57],
      'Both central quotients are '+m('C₃²')+'. Compare the four subgroups of index three. Which ones contain an element of order nine?'],
    ['square','Lifting the three involutions','lift',[19,58],
      'Both central quotients are '+m('V₄')+'. Reveal subgroup types and compare the three index-two subgroups. How many are cyclic?'],
    ['tetrahedron','Two central extensions of '+m('A₄'),'lift',[59,60],
      'Locate the preimage of the normal Klein four-group in each lattice. Which extension has a complement to its center?'],
    ['hexagon','Lifting a reflection','lift',[20,3],
      'Both central quotients are '+m('D₃')+'. Lift a reflection subgroup. Does it give a cyclic group of order four or a Klein four-group?']
  ];
  // Breadth-first indices match across these lattice isomorphisms.
  // Each rank has equal vertical spacing. Keep the groups above and
  // below each family of cyclic subgroups aligned.
  function matchedSites(size,halfTurn){
    const rows={
      32:halfTurn?[[0],[1,3,2],[4,7,5,6,8,9,10],[11,16,17,12,14,13,15],[18,19,20],[21]]:
          [[0],[1,2,3],[4,7,9,8,10,5,6],[11,12,14,17,13,15,16],[19,18,20],[21]],
      64:[[0],[1,3,2],[4,7,5,6,8,10,9],[11,14,12,15,13,17,16],
          [18,23,24,20,22,19,21],[25,27,26],[28]],
      81:[[0],[1,2,3,4],[5,15,16,6,9,12,17,7,10,13,8,11,14],[18,19,20,21],[22]]
    }[size];
    if(!rows)return;
    // Match Small Groups. Reflect 32 and 81 left to right and rotate
    // 64 by half a turn, reversing the order of the ranks.
    const lines=[-4.5,-1.5,1.5,4.5];
    const columns={
      32:halfTurn?[[0],[-3.5,-1.5,0],[-4,-3,-2,-1,0,1.5,3.5],[-3.5,-1.5,0,1,2,3,4],[0,1.5,3.5],[0]]:
          [[0],[-3,0,3],[-3.5,-2.5,-1.5,0,1.5,2.5,3.5],[-3,-2,-1,0,1,2,3],[-1.5,0,1.5],[0]],
      64:[[-1.5],[-4.5,-2.5,0],[-5,-4,-3,-2,-1,0,1],[-4.5,-2.5,-1.15,0,1.15,2.5,4.5],
          [-1,0,1,2,3,4,5],[0,2.5,4.5],[1.5]],
      81:[[0],lines,[-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6],lines,[0]]
    }[size];
    const pts=[];
    rows.forEach((row,i)=>row.forEach((id,j)=>{
      pts[id]=[columns[i][j]*106,i*(size===81?232:124)];
    }));
    return pts;
  }
  function related(i){
    return collection.filter(c=>c[3].includes(i)).map(([id,title])=>
      '<a class="pair-link" href="#compare/'+id+'">Compare · '+title+'</a>').join('');
  }
  function matrixPair(G,xs){
    const matrices=xs.map(x=>'<span class="lift-matrix">'+G.native.A.matrix(G.native.map[x],true)
      .map(v=>'<span>'+v+'</span>').join('')+'</span>');
    return '<div class="matrix-pair">'+matrices.join('')+'</div>';
  }
  // Give the upper diamond of Q8 equal horizontal and vertical diagonals.
  const quaternionSites=[[0,0],[-99,99],[0,99],[99,99],[0,198],[0,297]];
  // In the central products each coset modulo the common sign is
  // represented by the same four bits. Order both intervals by those bits.
  const vectorCode=S=>S.members.reduce((mask,x)=>mask|(1<<(x&15)),0);
  function centralDots(G,subs,base,next,marked,selected,normal){
    const levels=[...new Set(subs.map(S=>S.size))].sort((a,b)=>b-a);
    const points=new Map();
    levels.forEach((n,i)=>{
      const row=subs.filter(S=>S.size===n).sort((a,b)=>vectorCode(a)-vectorCode(b));
      row.forEach((S,j)=>points.set(S,[320+(j-(row.length-1)/2)*Math.min(37,606/row.length),22+i*92]));
    });
    let edges='',nodes='';
    const dim=S=>next&&!Algebra.subset(next,S);
    for(const S of subs){
      const [x,y]=points.get(S),active=S===selected;
      for(const T of S.up)if(points.has(T)){
        const hit=active||T===selected;
        edges+=Draw.line(x,y,...points.get(T),hit?'#b97703':dim(S)?'#e5e9ed':'#95abb7',hit?2.7:1);
      }
      const color=({hot:'#ffcf69',h:'#65adff',n:'#ff9292'})[marked(S)]||
        (normal&&S.normal?'#71dfb1':dim(S)?'#edf2f4':'white');
      nodes+=Draw.hit('s:'+S.id,S.name+' · order '+S.size/base.size,
        `<circle class="face" data-sub="${S.id}" cx="${x}" cy="${y}" r="${active?8:6}" fill="${color}"/>`);
    }
    return Draw.svg(640,44+92*(levels.length-1),edges+nodes,'Subgroup lattice','lattice');
  }
  function render(host,id,examples,preset){
    const entry=collection.find(c=>c[0]===id);
    if(!entry){
      host.innerHTML='<section><h2>Compare Examples</h2><p>Choose a question to explore the diagrams side by side. Each diagram links to its full theorem example.</p><div class="pair-index">'+
        collection.map(([key,title,kind,ids])=>{
          const entries=ids.map(preset);
          const pictures=(kind==='same'?entries.slice(0,1):entries).map(s=>{
            const G=Algebra.withNotation(s.key,s.additive);
            if(kind==='binary')return Draw.preview(group(s.to),{tab:'maps'},62,()=> '#dfe1e3');
            if(kind==='codomains'){
              const H=group(s.to),F=hom(G,H,s.images);
              return Draw.preview(H,{tab:'maps'},62,x=>F.I.members.includes(x)?'#60c7aa':'#dfe1e3');
            }
            if(kind==='same')return Draw.preview(G,{shared:true,sites:matchedSites(G.size,false)});
            if(key==='square'&&G.key==='Q8')return Draw.preview(G,{...s,sites:quaternionSites});
            return Draw.preview(G,kind==='images'?{...s,quotientPreview:true}:s);
          }).join('');
          const labels=entries.map((s,j)=>m(['same','lattice'].includes(kind)?Algebra.withNotation(s.key,s.additive).name:examples[ids[j]][3])).join('');
          return '<a href="#compare/'+key+'"><span class="pair-icons">'+pictures+'</span><span><strong>'+title+'</strong>'+labels+'</span></a>';
        }).join('')+'</div></section>';
      return;
    }
    const [key,title,kind,ids,question]=entry;
    const panels=ids.map(i=>{
      const s=preset(i),G=Algebra.withNotation(s.key,s.additive),Z=G.find(G.native.A.center.members.map(x=>G.native.back[x]));
      const N=G.subs[s.n],H=G.subs[s.h];
      const target=s.to&&group(s.to);
      const F=target?hom(G,target,s.images):kind==='boxes'?fraction(G,N,H):null;
      const image=target&&group(Algebra.keyForType(F.Q.type));
      return {i,G,Z,N,H,target,F,image};
    });
    const lattice=['same','lattice','lift','paths'].includes(kind);
    const flags={centers:false,normal:false,types:kind==='lift',labels:key!=='central-paths',dividers:true};
    const picks=panels.map(()=>null);
    let representative=0,permutation='(243)',fiber=key==='extraspecial'?4:key==='cube-covers'?13:key==='triangle'?3:key==='square-quotients'?4:key==='klein-quotients'?2:1;
    // Match fibers by the source permutation, independently of the target labels.
    let source=13,outside=-1;
    const orderColors=['white','#a9d4fc','#acdfd4','#cfbced','#e4c0f4'];
    const legend=kind==='lines'||kind==='binary'?'<div class="order-legend"><span>Element order</span>'+(kind==='binary'?[1,2,3,4,5]:[1,2,3,4]).map((n,i)=>'<span><i style="background:'+orderColors[i]+'"></i>'+n+'</span>').join('')+'<span><i style="background:#ffdf92"></i>Selected</span></div>':'';
    const numbering=kind==='lines'?'<div class="line-key">Number the lines by their spanning row vectors '+m('1 ↔ (0,1)')+', '+m('2 ↔ (1,1)')+', '+m('3 ↔ (1,−1)')+', '+m('4 ↔ (1,0)')+'.</div>':'';
    const choices=lattice?[['labels','Labels'],['types','Group types'],['normal','Normal subgroups'],['centers','Centers']]:
      kind==='boxes'?[['dividers','Red boxes']]:[];
    if(key==='order32')choices.push(['halfTurn','Alternate layout (180°)']);
    const tools=choices.map(([key,name])=>'<label><input type="checkbox" data-flag="'+key+'" '+(flags[key]?'checked':'')+'> '+name+'</label>').join('');
    host.innerHTML='<section class="pair-view"><a href="#compare">← All comparisons</a><h2>'+title+'</h2><p>'+question+
      '</p>'+numbering+'<div class="pair-options">'+legend+tools+'</div><div class="pair-panels"></div></section>';
    const grid=host.querySelector('.pair-panels');
    if(kind==='lines')grid.classList.add('matrix-panels');
    function panel({i,G,Z,N,H,target,F,image},j){
      let drawing,caption='',detail='',heading=examples[i][3];
      if(kind==='boxes'){
        const z=F.R.of[representative];
        drawing=Draw.boxedGraph(G,F,flags.dividers,z,'',key==='coordinates'&&!j?representative:null);
        caption=m('N = '+N.name)+' &nbsp; '+m('H = '+H.name);
        detail=m(G.label(representative)+' ∈ '+F.R.label(z))+' · '+F.R.size+' blue boxes of size '+H.size;
      }else if(kind==='lines'){
        const y=target.el.find(y=>target.label(y)===permutation);
        const c=F.embed.indexOf(y);
        const active=x=>image.label(x)===permutation;
        drawing=Draw.graph(image,{active,coset:x=>active(x)?null:orderColors[image.order[x]-1]});
        caption=m('Im φ ≅ '+image.name)+' · '+(j?'Truncated cube':'Truncated tetrahedron');
        detail=c<0?'No preimage of '+m(permutation)+' in '+m(G.name):m('φ⁻¹('+permutation+') = {'+F.Q.sets[c].map(G.label).join(', ')+'}')+matrixPair(G,F.Q.sets[c]);
      }else if(kind==='codomains'){
        const y=outside===j?picks[j]:F.map[source];
        drawing=Draw.graph(target,{active:x=>(outside<0||outside===j)&&x===y,inImage:x=>F.I.members.includes(x),
          coset:x=>F.I.members.includes(x)?Draw.cosetColor(F.embed.indexOf(x)):null});
        caption=m('Im φ ≅ D₃')+' · '+(F.I===target.whole?'surjective':F.I.normal?'proper normal image':'nonnormal image');
        detail=outside===j?m('φ⁻¹('+target.label(y)+') = ∅'):outside>=0?'':m(G.label(source)+' ↦ '+target.label(y));
      }else if(kind==='binary'){
        const y=picks[j]??target.el.find(x=>target.order[x]===2);
        const xs=F.Q.sets[F.embed.indexOf(y)];
        drawing=Draw.graph(target,{active:x=>x===y,coset:x=>x===y?null:orderColors[target.order[x]-1]});
        caption=m(target.label(y))+' · order '+target.order[y];
        detail='Lifts in '+m(G.name)+'<br>'+xs.map(x=>m(G.label(x))+' (order '+G.order[x]+')').join('<br>');
      }else if(kind==='fibers'){
        drawing=Draw.graph(G,{active:x=>F.map[x]===fiber,coset:x=>Draw.cosetColor(F.map[x])});
        caption=m('Ker φ = '+F.N.name);
        const xs=F.Q.sets[F.embed.indexOf(fiber)];
        detail=m('φ⁻¹('+target.label(fiber)+') = {'+xs.map(G.label).join(', ')+'}')+' · orders '+xs.map(x=>G.order[x]).join(', ');
      }else if(kind==='paths'){
        const base=[G.one,N,H][stage],next=[N,H][stage];
        const Q=stage?quotient(G,base,stage===1?'N':'H'):null;
        const ref=Algebra.plan(Q||G);
        const center=Q?G.find(G.el.filter(x=>ref.A.center.members.includes(ref.map[Q.of[x]]))):Z;
        const selected=G.subs[picks[j]];
        const subs=Q?Q.interval:G.subs;
        heading=stage?Q.name:G.name;
        caption=m(examples[i][3]);
        const mark=S=>S===selected?'hot':flags.centers&&S===center?'h':S===next?'n':S===H&&!stage?'h':null;
        drawing=key==='central-paths'&&!flags.labels?centralDots(G,subs,base,next,mark,selected,flags.normal):
          Draw.lattice(G,{subs,quotient:Q,types:flags.types,normal:flags.normal,
          label:Q?(flags.types?S=>quotient(G,base,'',S).name:Q.subname):undefined,
          mark,
          role:S=>S===selected?'hot':next&&!Algebra.subset(next,S)?'dim':'on'});
        detail=next?'Next kernel '+m(stage?'H/N':'N = '+N.name)+' · order '+next.size/base.size:'Direct kernel '+m('H = '+H.name)+' · order '+H.size;
        if(flags.centers)detail+='<br>Center of order '+center.size/base.size;
        if(selected)detail+='<br>'+m(selected.name)+(subs.includes(selected)?' → order '+selected.size/base.size:' lies outside this interval');
      }else if(kind==='images'){
        const x=picks[j]??0;
        drawing=Draw.graph(F.Q,{active:v=>v===x});
        caption=m('Im φ ≅ '+image.name)+' · '+(F.I.normal?'normal':'nonnormal')+' in '+m(target.name);
        detail=m(F.Q.label(x)+' ↦ '+target.label(F.embed[x]));
      }else{
        heading=G.name;
        const chosen=G.subs[picks[j]];
        const mark=S=>flags.centers&&S===Z?'h':S===chosen?'hot':
          kind==='lift'&&S===N?'n':null;
        drawing=Draw.lattice(G,{normal:flags.normal,types:flags.types,mark,sites:key==='square'&&G.key==='Q8'?quaternionSites:kind==='same'&&matchedSites(G.size,flags.halfTurn),
          edge:(a,b)=>chosen===a||chosen===b?'#c3851d':null});
        if(kind==='lift')caption=m('G/Z(G) ≅ '+quotient(G,N).name);
        else caption=G.subs.length+' subgroups';
        if(flags.normal)caption+=' · '+G.normals.length+' normal';
        if(flags.centers)detail=m('Z(G) = '+(Z===G.whole?'G':Z.name))+' · order '+Z.size;
        if(chosen)detail+=(detail?'<br>':'')+m(chosen.name)+' · order '+chosen.size+' · '+chosen.up.length+' immediate overgroups';
      }
      return '<article data-panel="'+j+'"><h3>'+m(heading)+'</h3><div class="pair-caption">'+caption+'</div>'+drawing+tikzButton+
        '<div class="pair-detail" aria-live="polite">'+detail+'</div><a href="#example/'+i+'">Explore '+m(G.name)+' →</a></article>';
    }
    let stage=0;
    const picker=host.querySelector('.pair-options');
    if(kind==='paths'){
      picker.insertAdjacentHTML('afterbegin','<div class="switch">'+['Start','First quotient','Final quotient'].map((label,i)=>
        '<button data-stage="'+i+'">'+label+'</button>').join('')+'</div>');
      picker.onclick=e=>{
        const button=e.target.closest('[data-stage]');
        if(button){stage=Number(button.dataset.stage);update()}
      };
    }
    if(kind==='fibers'&&panels.length===3){
      const T=panels[0].target;
      picker.classList.add('legend');
      picker.innerHTML='<strong>Lift an element of '+m(T.name)+'</strong>'+T.el.map(x=>
        '<button class="outline" data-fiber="'+x+'">'+m(T.label(x))+'</button>').join('');
      picker.onclick=e=>{
        const button=e.target.closest('[data-fiber]');
        if(button){fiber=Number(button.dataset.fiber);update()}
      };
    }
    function update(){
      picker.querySelectorAll('[data-stage]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.stage)===stage));
      picker.querySelectorAll('[data-fiber]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.fiber)===fiber));
      grid.classList.toggle('hide-labels',!flags.labels);
      if(kind==='codomains'){
        const {G,F}=panels[0];
        const xs=F.Q.sets[F.Q.of[source]];
        host.querySelector('.pair-options').innerHTML=outside<0?
          'Common fiber in '+m('S₄')+' '+m('{'+xs.map(G.label).join(', ')+'}'):
          'Outside the image. Select a colored vertex to match the three maps.';
      }
      grid.innerHTML=panels.map(panel).join('');
    }
    host.querySelector('.pair-options').onchange=e=>{
      flags[e.target.dataset.flag]=e.target.checked;
      if(key==='central-paths'&&e.target.dataset.flag==='types'&&flags.types){
        flags.labels=true;
        picker.querySelector('[data-flag="labels"]').checked=true;
      }
      update();
    };
    grid.onclick=e=>{
      const node=e.target.closest('[data-hit]');
      if(!node)return;
      e.stopPropagation();
      const j=+node.closest('[data-panel]').dataset.panel;
      const x=+node.dataset.hit.split(':')[1],{F,image}=panels[j];
      const restore=node.matches(':focus-visible'),hit=node.dataset.hit;
      if(kind==='boxes')representative=Number(e.target.dataset.rep??F.R.rep[x]);
      else if(kind==='lines')permutation=image.label(x);
      else if(kind==='codomains'){
        const index=F.embed.indexOf(x);
        outside=index<0?j:-1;
        if(index>=0)source=F.Q.rep[index];
        picks[j]=x;
      }
      else if(kind==='binary')picks[j]=x;
      else if(kind==='fibers')fiber=F.map[x];
      else if(key==='central-paths'){
        const S=panels[j].G.subs[x],clear=picks[j]===x;
        panels.forEach(({G,N},i)=>{
          picks[i]=clear?null:i===j?x:G.subs.find(T=>T.size===S.size&&Algebra.subset(N,T)&&vectorCode(T)===vectorCode(S))?.id??null;
        });
      }
      else if(kind==='same'||kind==='paths'&&panels[0].G===panels[1].G)picks.fill(picks[j]===x?null:x);
      else picks[j]=picks[j]===x?null:x;
      update();
      if(restore)grid.children[j].querySelector('[data-hit="'+hit+'"]').focus({preventScroll:true});
    };
    update();
  }
  return {render,related};
})();
