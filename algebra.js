// The identity is always 0. Elements are indices, including in quotients.
const Algebra = (() => {
  const range = n => Array.from({length:n},(_,i)=>i);
  const unique = xs => [...new Set(xs)];
  const sorted = xs => unique(xs).sort((a,b)=>a-b);
  const subset = (A,B) => A.members.every(x=>B.members.includes(x));
  const superscript = n => String(n).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  const subscript = n => String(n).replace(/\d/g,d=>'₀₁₂₃₄₅₆₇₈₉'[d]);
  const power = (a,n) => n===0?'':n===1?a:a+superscript(n);
  const names = {
    C2:'C₂', C3:'C₃', C4:'C₄', V4:'V₄', D3:'D₃', D4:'D₄', Q8:'Q₈',
    Dic6:'Dic₆', A4:'A₄', Z2x6:'ℤ₂ × ℤ₆', C4rtC4:'C₄ ⋊ C₄', SA8:'SA₈',
    Z6x4:'ℤ₆ × ℤ₄', Q8rtC9:'Q₈ ⋊ C₉'
  };
  const large = 'Q8rtC9';
  // Normal forms a^i b^j, with b a b^-1 = a^action and b^m = a^twist.
  function extension(n,m,action=1,twist=0,letters='rs'){
    return {
      size:n*m, gens:m===1?[1]:[1,n],
      mul:(x,y)=>(x%n+(Math.floor(x/n)%2?action:1)*(y%n)+
        (Math.floor(x/n)+Math.floor(y/n)>=m?twist:0))%n+
        n*((Math.floor(x/n)+Math.floor(y/n))%m),
      label:x=>power(letters[0],x%n)+power(letters[1],Math.floor(x/n))||'1'
    };
  }
  function split(base,m,action,gens,label){
    const n=base.size;
    return {size:n*m,gens,label,mul(x,y){
      let z=y%n;
      for(let k=Math.floor(x/n);k>0;k--)z=action[z];
      return base.mul(x%n,z)+n*((Math.floor(x/n)+Math.floor(y/n))%m);
    }};
  }
  function definition(key){
    switch(key){
      case 'C2': case 'C3': case 'C4': return extension(+key[1],1,1,0,'a');
      case 'V4': return {...extension(2,2),label:x=>['e','v','h','r'][x]};
      case 'D3': case 'D4': return extension(+key[1],2,+key[1]-1,0,'rf');
      case 'Q8': return {...extension(4,2,3,2),label:x=>['1','i','−1','−i','j','k','−j','−k'][x]};
      case 'Dic6': return extension(6,2,5,3);
      case 'SA8': return extension(8,2,5);
      case 'C4rtC4': return extension(4,4,3,0,'ab');
      case 'Z2x6': return {...extension(2,6),add:true,label:x=>'('+x%2+','+Math.floor(x/2)+')'};
      case 'Z6x4': return {...extension(6,4),add:true,label:x=>String(x%6)+Math.floor(x/6)};
      case 'A4': {
        // V4 ⋊ C3, with a cycling x,y,z. Name the inverse of b by b², etc.
        const A=split(definition('V4'),3,[0,3,1,2],[1,4]);
        const labels=['e','x','z','y','a','b','d','c'];
        for(let i=4;i<8;i++)labels[A.mul(i,i)]=labels[i]+'²';
        return {...A,label:x=>labels[x]};
      }
      case large: {
        // The C9 generator t acts by i → j → k → i.
        const Q=definition('Q8');
        return split(Q,9,[0,4,2,6,5,1,7,3],[1,8],x=>
          (x>8&&x%8===2?'−':x%8?Q.label(x%8):'')+power('t',Math.floor(x/8))||'1');
      }
      default: throw Error('Unknown group '+key);
    }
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
    const conj=(x,y)=>product(product(x,y),inverse[x]);
    const classes=[];
    for(const x of el)if(!classes.some(c=>c.includes(x)))classes.push(sorted(el.map(g=>conj(g,x))));
    return {...props,size,gens,label,el,mul:product,closure,inverse,order,conj,classes};
  }
  function enumerate(G){
    const index=new Map([['0',{members:[0],gens:[]}]]);
    for(const S of index.values())for(const x of G.el){
      if(S.members.includes(x))continue;
      const gens=[...S.gens,x],members=G.closure(gens);
      if(!index.has(members.join()))index.set(members.join(),{members,gens});
    }
    const subs=[...index.values()].sort((A,B)=>B.members.length-A.members.length);
    const find=xs=>index.get(sorted(xs).join());
    const gen=gs=>find(G.closure(gs));
    const whole=subs[0],one=subs.at(-1);
    whole.gens=G.gens;
    // Match the generators used in the chapter.
    if(G.key==='Z2x6') gen([1,6]).gens=[1,6];
    if(G.key==='Z6x4')for(const gs of [[3,12],[3,6]])gen(gs).gens=gs;
    if(G.key==='Q8rtC9')gen([1,4]).gens=[1,4];
    for(const [id,S] of subs.entries()){
      S.id=id;
      S.size=S.members.length;
      S.name='⟨'+(S.gens.length?S.gens:[0]).map(G.label).join(',')+'⟩';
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
  // Only the types occurring as sections of the groups in this chapter.
  function type(Q){
    const n=Q.size, k=Q.order.filter(o=>o===2).length;
    if(Q.order.includes(n))return 'C'+subscript(n);
    switch(n){
      case 4:return 'V₄';
      case 6:return 'D₃';
      case 8:return ({1:'Q₈',3:'C₄ × C₂',5:'D₄'})[k];
      case 12:return Q.order.includes(4)?'Dic₆':Q.order.includes(6)?'C₆ × C₂':'A₄';
      case 16:return Q.order.includes(8)?'SA₈':'C₄ ⋊ C₄';
      case 24:return k===1?(Q.order.includes(12)?'Q₈ × C₃':'SL₂(3)'):'C₁₂ × C₂';
      case 36:return 'V₄ ⋊ C₉';
      case 72:return names.Q8rtC9;
      default:throw Error('Unknown section of order '+n);
    }
  }
  function quotient(G,N,symbol='N',U=G.whole){
    if(!subset(N,U)||!normalizes(G,U,N))throw Error('The denominator must be normal in the numerator');
    const {sets,of}=cosets(G,N,U);
    const rep=sets.map(c=>c[0]);
    const gens=unique(U.gens.map(x=>of[x])).filter(Boolean);
    const Q=structure({size:sets.length,gens,add:G.add,mul:(x,y)=>of[G.mul(rep[x],rep[y])],
      label:x=>x?G.label(rep[x])+(G.add?'+':'')+symbol:symbol,sets,of,rep});
    Q.name=type(Q);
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
  function validMaps(G,H){
    const choices=G.gens.reduce(rows=>rows.flatMap(row=>H.el.map(x=>[...row,x])),[[]]);
    return choices.map(images=>({images,result:hom(G,H,images)})).filter(c=>!c.result.error)
      .sort((a,b)=>b.result.I.size-a.result.I.size);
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
  return {names,large,group,subset,range,unique,normalizes,cosets,quotient,hom,validMaps,diamond,fraction,type};
})();
if(typeof module!=='undefined')module.exports=Algebra;
