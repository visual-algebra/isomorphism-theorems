// The identity is always 0. Elements are indices, including in quotients.
const Algebra = (() => {
  const range = n => Array.from({length:n},(_,i)=>i);
  const unique = xs => [...new Set(xs)];
  const sorted = xs => unique(xs).sort((a,b)=>a-b);
  const subset = (A,B) => A.members.every(x=>B.members.includes(x));
  const {Algebra:source,Catalogue,Diagrams,groupGeometry,smallType}=
    typeof module==='undefined'?SmallGroups:require('./layouts');
  let side='right';
  function setSide(value){
    if(value===side)return;
    side=value;
    cache.clear();
    plans.clear();
  }
  const large='Q8rtC9';
  // Additional split extensions used by the lattice comparisons. The
  // action is part of the key and type, since the factors alone do not
  // distinguish the two nontrivial actions of C₄ on C₁₆.
  const products=[
    ['C8rt5C4',8,4,5],['C16xC4',16,4,1],['C16rt5C4',16,4,5],
    ['C16rt9C4',16,4,9],['C9xC9',9,9,1],['C9rt4C9',9,9,4]
  ].map(([key,n,m,k])=>({key,n,m,k,size:n*m,
    type:k!==1?'C_'+n+' ⋊_'+k+' C_'+m:n===m?'C_'+n+'^2':'C_'+n+' × C_'+m}));
  const entries=[
    ...products,
    ...Catalogue.entries,
    ...[3,4,5,6].map(n=>({key:'D'+n,type:'D_'+n,size:2*n})),
    {key:'Q8',type:'Q_8',size:8},{key:'Dic6',type:'Dic_6',size:12},
    // Additive presentations used by the Chapter 4 examples.
    {key:'Z2x6',type:'ℤ_2 × ℤ_6',size:12},{key:'Z6x4',type:'ℤ_6 × ℤ_4',size:24}
  ].sort((a,b)=>a.size-b.size);
  // Keep catalogue type IDs intact while matching the chapter's SL₂ notation.
  const displayType=t=>Diagrams.plain(t).replace('GL₂(𝔽₃)','GL₂(ℤ₃)');
  const names=Object.fromEntries(entries.map(e=>[e.key,displayType(e.type)]));
  const sizes=Object.fromEntries(entries.map(e=>[e.key,e.size]));
  const byType=new Map(entries.map(e=>[e.type,e.key]));
  // These are the initial graph and lattice settings of Small Groups.
  function definition(key){
    const base=({Z2x6:'C6xC2',Z6x4:'C12xC2'})[key]||key;
    const product=products.find(e=>e.key===base);
    const A=(product?splitProduct(product):base==='Q8'?source.dicyclic(4):base==='Dic6'?source.dicyclic(6):
      /^D[3-6]$/.test(base)?source.dihedral(+base[1]):Catalogue.create(base)).withAction(side);
    const d=Diagrams.forGroup(A);
    const settings={zoom:A.size>=32&&A.subgroups.length>=36||['C2x4','D3xV4'].includes(base),layout:'auto',mode:'elements',notation:A.defaultNotation,atTip:true,headSize:'Medium',
      latticeLayout:groupGeometry.latticeLayouts(base)[0],index:true,order:true,
      types:['S5','A5xC2','2I','A5','GL23','C7rtC6'].includes(base),
      gens:base==='DQ16'?A.alternate:A.graphGens||A.gens};
    if(product)settings.layout=product.k===1?'layers':'alignB';
    let map=A.elements,label=i=>d.plain(d.word(map[i],settings.notation));
    // Preserve the chapter's element indices in the hand-picked examples.
    if(key==='V4')map=[0,2,1,3];
    if(key==='Z2x6'||key==='Z6x4'){
      const n=key==='Z2x6'?2:6;
      const [a,b]=key==='Z2x6'?[6,1]:Catalogue.bases(A).find(b=>b.orders.join()==='6,4').gens;
      const power=(g,k)=>k?A.mul(g,power(g,k-1)):0;
      map=A.elements.map(x=>A.mul(power(a,x%n),power(b,Math.floor(x/n))));
      settings.gens=[a,b];
      settings.layout='factor';
      label=x=>n===2?'('+x%2+','+Math.floor(x/2)+')':String(x%6)+Math.floor(x/6);
    }
    // Keep preset indices in path order. In a left graph each successive
    // generator is prepended, so the native site is the reversed word.
    map=map.map(x=>A.sites[x]);
    settings.gens=settings.gens.map(x=>A.sites[x]);
    const back=A.elements.map(x=>map.indexOf(x));
    if(back.includes(-1))throw Error('Invalid element correspondence for '+key);
    const mul=(x,y)=>back[A.step(map[x],map[y])];
    const gens=settings.gens.map(g=>back[g]);
    return {size:A.size,gens,mul,label,add:key.startsWith('Z'),type:A.type,
      native:{A,d,settings,map,back}};
  }
  function structure({size,gens,mul,label,...props}){
    const el=range(size), table=el.map(x=>el.map(y=>mul(x,y)));
    const product=(x,y)=>table[x][y];
    function closure(gs){
      const set=new Set([0]);
      for(const x of set)for(const g of gs)set.add(product(x,g));
      return sorted(set);
    }
    const inverse=table.map(row=>row.indexOf(0));
    const order=el.map(x=>closure([x]).length);
    const conj=(x,y)=>side==='left'?product(product(inverse[x],y),x):product(product(x,y),inverse[x]);
    const classes=[];
    for(const x of el)if(!classes.some(c=>c.includes(x)))classes.push(sorted(el.map(g=>conj(g,x))));
    return {...props,size,gens,label,el,mul:product,closure,inverse,order,conj,classes};
  }
  function subgroupSets(G){
    const index=new Map([['0',{members:[0],gens:[]}]]);
    for(const S of index.values())for(const x of G.el){
      if(S.members.includes(x))continue;
      const gens=[...S.gens,x],members=G.closure(gens);
      if(!index.has(members.join()))index.set(members.join(),{members,gens});
    }
    const subs=[...index.values()].sort((A,B)=>B.members.length-A.members.length);
    return {subs,find:xs=>index.get(sorted(xs).join())};
  }
  function enumerate(G){
    const {subs,find}=subgroupSets(G);
    const gen=gs=>find(G.closure(gs));
    const whole=subs[0],one=subs.at(-1);
    whole.gens=G.gens;
    // Match the generators used in the chapter.
    if(G.key==='Z2x6') gen([1,6]).gens=[1,6];
    if(G.key==='Z6x4')for(const gs of [[3,12],[3,6]])gen(gs).gens=gs;
    const {A,d,settings,map,back}=G.native;
    for(const [id,S] of subs.entries()){
      S.id=id;
      S.size=S.members.length;
      S.name='⟨'+(S.gens.length?S.gens:[0]).map(G.label).join(',')+'⟩';
      const ref=A.find(S.members.map(x=>map[x]));
      S.ref=ref;
      if(!G.add){
        S.gens=S===whole?G.gens:ref.gens.map(x=>back[x]);
        S.name=d.plain(d.name(ref,settings));
      }
      S.cls=unique(G.el.map(g=>find(S.members.map(x=>G.conj(g,x)))));
      S.normal=S.cls.length===1;
      const above=subs.filter(T=>T!==S&&subset(S,T));
      S.up=above.filter(T=>!above.some(U=>U!==T&&subset(U,T)));
    }
    return Object.assign(G,{subs,find,gen,whole,one,normals:subs.filter(S=>S.normal)});
  }
  const cache=new Map();
  function group(key){
    if(!cache.has(key))cache.set(key,enumerate(structure({...definition(key),key,name:names[key]})));
    return cache.get(key);
  }
  function cosets(G,N,U=G.whole){
    const sets=[],of=[];
    for(const x of U.members)if(of[x]===undefined){
      const set=N.members.map(n=>G.mul(x,n));
      for(const y of set)of[y]=sets.length;
      sets.push(set);
    }
    return {sets,of};
  }
  function normalizes(G,A,B){
    return A.gens.every(a=>B.gens.every(b=>B.members.includes(G.conj(a,b))));
  }
  function normalizer(G,H){
    return G.find(G.el.filter(g=>H.gens.every(h=>H.members.includes(G.conj(g,h)))));
  }
  // The only new proper sections beyond smallType are of order 27
  // or 32. In these products they have rank at most two. The exponent
  // distinguishes the two possible factor sizes at order 32.
  function classify(Q,xs=Q.el){
    const order=i=>Q.order[i],commute=(i,j)=>Q.mul(i,j)===Q.mul(j,i);
    if(xs.length===27||xs.length===32){
      const exponent=Math.max(...xs.map(order));
      const abelian=xs.every(i=>xs.every(j=>commute(i,j)));
      if(exponent===xs.length)return 'C_'+exponent;
      if(xs.length===27)return abelian?'C_9 × C_3':'C_9 ⋊ C_3';
      if(exponent===16)return abelian?'C_16 × C_2':'SA_16';
      return abelian?'C_8 × C_4':'C_8 ⋊_5 C_4';
    }
    return smallType(xs,order,commute,i=>Q.mul(i,i));
  }
  function splitProduct({key,n,m,k,size,type}){
    // Encode aⁱbʲ by i + nj. Multiplication uses b a b⁻¹ = aᵏ.
    const gens=[1,n],powers=range(m).map(j=>k**j%n);
    const mul=(x,y)=>(x%n+powers[Math.floor(x/n)]*(y%n))%n+
      n*((Math.floor(x/n)+Math.floor(y/n))%m);
    const power=(c,i)=>!i?'':i===1?c:c+'^'+i;
    const word=x=>power('a',x%n)+power('b',Math.floor(x/n))||'1';
    const G=structure({size,mul,gens,word});
    // Keep siblings and their conjugates together, in the same order
    // for every action. The IDs are the breadth-first subgroup indices.
    const rows={
      32:[0,1,3,2, 4,7,5,6,8,9,10, 11,16,17,12,14,13,15, 18,19,20,21],
      64:[0,1,3,2, 4,7,5,6,8,10,9, 11,14,15,12,13,16,17,
        18,23,24,19,21,20,22, 25,26,27,28],
      81:[0,1,2,3,4, 5,15,16,6,9,12,17,7,10,13,8,11,14, 18,19,20,21,22]
    };
    const {subs}=subgroupSets(G);
    const levels=rows[size].map(i=>{
      const {members,gens:gs}=subs[i];
      if(members.length===size)return ['G',gens,type];
      const id=!gs.length?'e':'h'+i;
      return [id,gs,classify(G,members)];
    });
    return source.finiteGroup({key,size,n:size/2,type,gens,mul,word,levels,
      custom:true,geometry:'grid',notation:{ab:'Products'}});
  }
  const type=Q=>displayType(Q.type||classify(Q));
  function quotient(G,N,symbol='N',U=G.whole){
    if(!subset(N,U)||!normalizes(G,U,N))throw Error('The denominator must be normal in the numerator');
    const {sets,of}=cosets(G,N,U);
    const rep=sets.map(c=>c[0]);
    const gens=unique(U.gens.map(x=>of[x])).filter(Boolean);
    const Q=structure({size:sets.length,gens,add:G.add,mul:(x,y)=>of[G.mul(rep[x],rep[y])],
      label:x=>x?G.label(rep[x])+(G.add?'+':'')+symbol:symbol,sets,of,rep});
    Q.type=N===G.one?U.ref.type:classify(Q);
    Q.name=type(Q);
    Q.parent=G;Q.kernel=N;
    if(U===G.whole)Q.layoutId=G.key+'/'+N.id;
    Q.interval=G.subs.filter(S=>subset(N,S)&&subset(S,U));
    Q.project=S=>unique(S.members.map(x=>of[x]));
    Q.subname=S=>{
      const gs=[];
      for(const x of S.gens.map(x=>of[x]))if(!Q.closure(gs).includes(x))gs.push(x);
      return '⟨'+(gs.length?gs:[0]).map(Q.label).join(',')+'⟩';
    };
    return Q;
  }
  // Use the same identification as the quotient drawing, including any
  // reindexing of the target (for example, the two generators of V₄).
  function projection(G,N){
    const Q=quotient(G,N),ref=plan(Q);
    const H=N===G.one?G:group(byType.get(Q.type));
    return {to:H.key,images:G.gens.map(g=>H.native.back[ref.map[Q.of[g]]])};
  }
  // Walking generator edges both builds the map and tests every relation.
  // A conflict gives two words representing the same source element.
  function hom(G,H,images){
    const map=[0],queue=[0],words=[[]];
    for(const x of queue)for(const [i,g] of G.gens.entries()){
      const y=G.mul(x,g), z=H.mul(map[x],images[i]);
      if(map[y]===undefined){
        map[y]=z; words[y]=[...words[x],g]; queue.push(y);
      }else if(map[y]!==z){
        return {error:{x:y,a:words[y],b:[...words[x],g],u:map[y],v:z}};
      }
    }
    const N=G.find(G.el.filter(x=>map[x]===0)), I=H.find(map);
    const Q=quotient(G,N), embed=Q.rep.map(x=>map[x]);
    const pre=T=>G.find(G.el.filter(x=>T.members.includes(map[x])));
    const push=S=>H.find(S.members.map(x=>map[x]));
    return {map,N,I,Q,embed,pre,push};
  }
  // Extend a partial isomorphism one independent generator at a time.
  // Respect every product in the generated subgroup before branching again.
  function* embeddings(Q,H,members){
    const gs=[];
    for(const g of Q.gens)if(!Q.closure(gs).includes(g))gs.push(g);
    function* extend(map,i){
      if(i===gs.length){yield map;return}
      const g=gs[i];
      for(const h of members){
        if(H.order[h]!==Q.order[g]||map.includes(h))continue;
        const next=map.slice(),queue=[0],used=new Set([0]);
        next[g]=h;
        let ok=true;
        outer:for(const x of queue)for(let j=0;j<=i;j++){
          const y=Q.mul(x,gs[j]),z=H.mul(next[x],next[gs[j]]);
          if(next[y]!==undefined&&next[y]!==z){ok=false;break outer}
          if(next[y]===undefined)next[y]=z;
          if(!used.has(y)){used.add(y);queue.push(y)}
        }
        if(ok&&new Set(queue.map(x=>next[x])).size===queue.length)yield* extend(next,i+1);
      }
    }
    yield* extend([0],0);
  }
  // Every map factors through an isomorphism onto an actual subgroup.
  // Searching largest images first avoids |H|^5 assignments for C₂⁵.
  function* assignments(G,H){
    for(const N of G.normals.slice().reverse()){
      const size=G.size/N.size;
      if(H.size%size)continue;
      const Q=quotient(G,N);
      for(const I of H.subs){
        if(I.size!==size||I.ref.type!==Q.type)continue;
        for(const f of embeddings(Q,H,I.members)){
          yield G.gens.map(g=>f[Q.of[g]]);
        }
      }
    }
  }
  function validMaps(G,H,limit=48){
    const out=[];
    for(const images of assignments(G,H)){
      out.push({images,result:hom(G,H,images)});
      if(out.length>=limit)break;
    }
    return out;
  }
  const plans=new Map();
  function plan(X){
    if(X.native)return X.native;
    if(plans.has(X.layoutId))return plans.get(X.layoutId);
    const key=byType.get(X.type);
    if(!key)throw Error('Missing diagram for '+X.type);
    const H=X.kernel===X.parent.one?X.parent:group(key);
    const f=X.kernel===X.parent.one?X.rep:embeddings(X,H,H.el).next().value;
    if(!f||f.length!==X.size)throw Error('No identification for '+X.name);
    const {A,d,settings}=H.native,map=f.map(i=>H.native.map[i]);
    const ref={A,d,settings,map,back:A.elements.map(x=>map.indexOf(x))};
    plans.set(X.layoutId,ref);
    return ref;
  }
  function fraction(G,N,H){
    const Q=quotient(G,N), R=quotient(G,H,'H');
    if(!Q.interval.includes(H))throw Error('N must be contained in H');
    const K={members:Q.project(H)};
    const {sets,of}=cosets(Q,K,{members:Q.el});
    const toR=sets.map(c=>R.of[Q.rep[c[0]]]);
    const blocks=R.el.map(z=>sets[toR.indexOf(z)]);
    const double=structure({size:sets.length,gens:Q.gens.map(g=>of[g]),
      mul:(x,y)=>of[Q.mul(sets[x][0],sets[y][0])],
      label:x=>x?Q.label(sets[x][0])+(G.add?' + ':'')+'(H/N)':'H/N'});
    return {Q,R,blocks,toR,double};
  }
  function diamond(G,A,B){
    const meet=G.find(A.members.filter(x=>B.members.includes(x)));
    const witness=A.members.find(a=>!B.members.every(b=>B.members.includes(G.conj(a,b))));
    if(witness!==undefined){
      const b=B.members.find(x=>!B.members.includes(G.conj(witness,x)));
      return {meet,error:{a:witness,b,result:G.conj(witness,b)}};
    }
    const join=G.gen([...A.gens,...B.gens]);
    const left=quotient(G,meet,'(A∩B)',A),right=quotient(G,B,'B',join);
    const pairs=left.interval.map(S=>[S,G.gen([...S.gens,...B.gens])]);
    return {meet,join,left,right,pairs};
  }
  return {setSide,get side(){return side},names,sizes,plan,projection,keyForType:t=>byType.get(t),large,group,subset,range,unique,normalizes,normalizer,cosets,quotient,hom,assignments,validMaps,diamond,fraction,type};
})();
if(typeof module!=='undefined')module.exports=Algebra;
