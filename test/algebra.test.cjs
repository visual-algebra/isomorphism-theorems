const {test}=require('node:test');
const assert=require('node:assert/strict');
const {names,large,group,subset,unique,normalizes,normalizer,hom,quotient,diamond,fraction}=require('../algebra.js');
const groups=Object.keys(names).map(group);
const chapter='C2 C3 C4 V4 D3 D4 Q8 Dic6 A4 Z2x6 C4rtC4 SA8 Z6x4 Q8rtC9'.split(' ').map(group);
const small=chapter.slice(0,-1);
const sort=a=>a.slice().sort((x,y)=>x-y);
const count=[2,2,3,5,6,10,6,8,10,10,15,11,16,21];

test('products, generators, inverses, subgroup lattice, conjugacy classes',()=>{
  for(const G of groups){
    assert.deepEqual(G.closure(G.gens),G.el);
    assert.equal(unique(G.el.map(G.label)).length,G.size);
    assert.equal(G.subs.length,G.native.A.subgroups.length);
    if(chapter.includes(G))assert.equal(G.subs.length,count[chapter.indexOf(G)]);
    assert.deepEqual(sort(G.classes.flat()),G.el);
    for(const x of G.el){
      assert.equal(G.mul(x,0),x);
      assert.equal(G.mul(0,x),x);
      assert.equal(G.mul(x,G.inverse[x]),0);
      for(const y of G.el)for(const z of G.el)assert.equal(G.mul(G.mul(x,y),z),G.mul(x,G.mul(y,z)));
    }
    for(const S of G.subs){
      assert.equal(G.gen(S.gens),S);
      assert.equal(S.normal,normalizes(G,G.whole,S));
      assert.ok(S.cls.every(T=>T.cls.includes(S)));
      for(const T of S.up){
        assert.ok(subset(S,T));
        assert.ok(!G.subs.some(K=>K!==T&&K!==S&&subset(S,K)&&subset(K,T)));
      }
    }
  }
});
test('all assignments either witness a conflict or factor through the quotient',t=>{
  let good=0,bad=0;
  for(const G of small)for(const H of small){
    const choices=G.gens.reduce(xs=>xs.flatMap(c=>H.el.map(x=>[...c,x])),[[]]);
    for(const images of choices){
      const {error,map,N,I,Q,embed,pre,push}=hom(G,H,images);
      if(error){
        const {a,b,u,v}=error;
        const product=word=>word.reduce((x,y)=>H.mul(x,images[G.gens.indexOf(y)]),0);
        assert.equal(a.reduce(G.mul,0),b.reduce(G.mul,0));
        assert.equal(product(a),u);assert.equal(product(b),v);assert.notEqual(u,v);
        bad++;continue;
      }
      good++;
      assert.deepEqual(G.gens.map(g=>map[g]),images);
      assert.equal(N.size*I.size,G.size);
      assert.ok(N.normal);
      assert.equal(new Set(embed).size,Q.size);
      for(const x of G.el){
        assert.equal(embed[Q.of[x]],map[x]);
        for(const y of G.el)assert.equal(map[G.mul(x,y)],H.mul(map[x],map[y]));
      }
      for(const S of G.subs){
        assert.ok(subset(S,pre(push(S))));
        assert.equal(pre(push(S))===S,subset(N,S));
      }
      for(const T of H.subs)assert.equal(push(pre(T)),H.find(T.members.filter(x=>I.members.includes(x))));
    }
  }
  t.diagnostic(good+' valid maps and '+bad+' rejected choices');
});
test('correspondence, normality, conjugacy, and both quotient paths',t=>{
  let chains=0;
  for(const G of groups)for(const N of G.normals){
    const Q=quotient(G,N);
    assert.deepEqual(sort(Q.sets.flat()),G.el);
    assert.ok(Q.sets.every(c=>c.length===N.size));
    for(const C of G.classes){
      const im=sort(unique(C.map(x=>Q.of[x])));
      assert.deepEqual(im,Q.classes.find(c=>c.includes(im[0])));
    }
    for(const S of Q.interval){
      const P=sort(Q.project(S));
      assert.equal(P.length*G.size,S.size*Q.size);
      assert.deepEqual(P,Q.closure(S.gens.map(x=>Q.of[x])));
      const conjugates=unique(Q.el.map(g=>sort(P.map(x=>Q.conj(g,x))).join()));
      assert.deepEqual(conjugates.sort(),S.cls.map(T=>sort(Q.project(T)).join()).sort());
      assert.equal(conjugates.length===1,S.normal);
      const U=normalizer(G,S);
      assert.equal(U.size*S.cls.length,G.size);
      assert.deepEqual(sort(Q.project(U)),Q.el.filter(g=>P.every(x=>P.includes(Q.conj(g,x)))));
      if(!S.normal)continue;
      chains++;
      const {double:D,R,blocks,toR}=fraction(G,N,S);
      assert.equal(D.size,R.size);assert.equal(new Set(toR).size,R.size);
      for(const z of R.el)assert.deepEqual(sort(blocks[z].flatMap(c=>Q.sets[c])),sort(R.sets[z]));
      for(const x of D.el)for(const y of D.el)assert.equal(toR[D.mul(x,y)],R.mul(toR[x],toR[y]));
    }
  }
  t.diagnostic(chains+' normal chains');
});
test('all ordered subgroup pairs including failed normalization',t=>{
  let valid=0,invalid=0;
  for(const G of groups)for(const A of G.subs)for(const B of G.subs){
    const d=diamond(G,A,B);
    assert.equal(!d.error,normalizes(G,A,B));
    if(d.error){
      invalid++;
      const {a,b,result}=d.error;
      assert.ok(A.members.includes(a)&&B.members.includes(b)&&!B.members.includes(result));
      assert.equal(G.conj(a,b),result);
      continue;
    }
    valid++;
    const {left:L,right:R,pairs,join,meet}=d;
    assert.equal(A.size*B.size,join.size*meet.size);
    assert.equal(L.size,R.size);assert.equal(L.name,R.name);
    assert.equal(new Set(pairs.map(p=>p[1])).size,R.interval.length);
    for(const [S,T] of pairs)assert.equal(G.find(A.members.filter(x=>T.members.includes(x))),S);
    const f=L.rep.map(x=>R.of[x]);
    assert.equal(unique(f).length,L.size);
    for(const x of L.el)for(const y of L.el)assert.equal(f[L.mul(x,y)],R.mul(f[x],f[y]));
  }
  t.diagnostic(valid+' valid pairs and '+invalid+' failed normalization checks');
});
test('Chapter 4 examples',()=>{
  const Q=group('Q8'),V=group('V4');
  const map=hom(Q,V,[1,2]);
  assert.equal(map.N.name,'⟨−1⟩');
  assert.deepEqual(map.map,[0,1,0,1,2,3,2,3]);
  assert.equal(hom(Q,group('A4'),[1,2]).I.name,'⟨(12)(34), (13)(24)⟩');
  assert.ok(hom(Q,group('D3'),[1,3]).error);
  const Dic=group('Dic6'),C=group('C4rtC4');
  assert.equal(quotient(Dic,Dic.gen([3])).name,'D₃');
  assert.deepEqual([12,13,11].map(i=>quotient(C,C.subs[i]).name),['D₄','Q₈','C₄ × C₂']);
  for(const [key,n,h,mid,last] of [['SA8',7,4,'C₄ × C₂','V₄'],['Z6x4',10,4,'ℤ₆','ℤ₃']]){
    const G=group(key),F=fraction(G,G.subs[n],G.subs[h]);
    assert.equal(F.Q.name,mid);assert.equal(F.R.name,last);
  }
  for(const [key,a,b] of [['Z2x6',4,5],[large,13,14]]){
    const G=group(key),D=diamond(G,G.subs[a],G.subs[b]);
    assert.equal(D.left.name,G.add?'ℤ₂²':'V₄');assert.equal(D.pairs.length,5);
  }
});

test('each normal quotient uses a product-preserving identification',()=>{
  const {plan,validMaps,projection}=require('../algebra');
  for(const G of groups){
    const choice=validMaps(G,G,1)[0];
    assert.equal(choice.result.I.size,G.size,G.key);
    for(const N of G.normals){
      const Q=quotient(G,N),ref=plan(Q);
      const {to,images}=projection(G,N),H=group(to),F=hom(G,H,images);
      assert.equal(F.N?.id,N.id,G.key);
      assert.equal(F.I?.size,H.size,G.key);
      assert.ok(ref,G.key+' / '+N.name);
      const {map,A}=ref;
      assert.equal(new Set(map).size,Q.size);
      for(const x of Q.el)for(const y of Q.el)assert.equal(A.mul(map[x],map[y]),map[Q.mul(x,y)],G.key);
    }
  }
});

test('paired lattices preserve every cover, but the centers differ',()=>{
  for(const [count,keys,centers] of [
    [11,['C8xC2','SA8'],[16,4]], [10,['C9xC3','C9rtC3'],[27,3]],
    [22,['C8xC4','C8rt5C4'],[32,8]],
    [29,['C16xC4','C16rt5C4','C16rt9C4'],[64,4,16]],
    [23,['C9xC9','C9rt4C9'],[81,9]]
  ]){
    const covers=G=>G.subs.map(S=>[S.size,...S.up.map(T=>T.id)]);
    keys.forEach((key,i)=>{
      const G=group(key);
      assert.equal(G.subs.length,count,key);
      assert.deepEqual(covers(G),covers(group(keys[0])),key);
      const Z=G.find(G.el.filter(x=>G.gens.every(y=>G.mul(x,y)===G.mul(y,x))));
      assert.equal(Z.size,centers[i],key);
      assert.deepEqual(Z.members,G.native.A.center.members,key);
    });
  }
});

test('both matrix maps act on the same four lines and fix 5',()=>{
  const lines=[[0,1],[1,1],[1,-1],[1,0]];
  for(const [key,to,images] of [['SL23','A5',[32,59]],['GL23','S5',[51,44]]]){
    const G=group(key),H=group(to),F=hom(G,H,images);
    assert.equal(F.N.size,2);
    for(const x of G.el){
      const [a,b,c,d]=G.native.A.matrix(x).map(Number);
      const cycles=H.label(F.map[x]).match(/\((\d+)\)/g)||[];
      assert.ok(!cycles.join('').includes(5));
      lines.forEach(([u,v],i)=>{
        const cycle=cycles.find(c=>c.includes(i+1))?.slice(1,-1);
        const j=cycle?cycle[(cycle.indexOf(i+1)+1)%cycle.length]-1:i;
        const [r,s]=lines[j];
        assert.ok(((u*a+v*c)*s-(u*b+v*d)*r)%3===0);
      });
    }
  }
});

test('the red Chapter 4 boxes are the blue boxes in the second chain',()=>{
  const G=group('Z6x4');
  const book=fraction(G,G.gen([3,12]),G.gen([3,6]));
  const prism=fraction(G,G.gen([3]),G.gen([3,12]));
  assert.deepEqual(book.Q.sets,prism.R.sets);
  assert.equal(prism.Q.name,'ℤ₁₂');
  for(const [key,n,h,via,target,step] of [
    ['C12xC2',12,8,'C₆ × C₂','C₆',1],['D12',20,12,'D₆','D₃',-1],
    ['Q32',18,9,'D₈','D₄',-1]
  ]){
    const D=group(key),{Q,R}=fraction(D,D.subs[n],D.subs[h]);
    assert.deepEqual([Q.name,R.name],[via,target]);
    const [a,b]=D.gens.map(g=>R.of[g]);
    assert.equal(R.mul(b,a),R.mul(step===1?a:R.inverse[a],b));
  }
});

test('notation changes preserve the coordinate basis and both quotient steps',()=>{
  const {withNotation}=require('../algebra');
  for(const key of ['Z6x4','Z2x6','C8xC4','V4','C3x3','C16xC4','C2x4']){
    const add=withNotation(key,true),mul=withNotation(key,false);
    assert.equal(new Set(add.el.map(add.label)).size,add.size);
    assert.deepEqual(add.subs.map(s=>s.members),mul.subs.map(s=>s.members));
    assert.ok(add.el.every(x=>/^\d+$/.test(add.label(x))));
  }
  for(const add of [true,false]){
    const G=withNotation('Z6x4',add);
    assert.equal(G.label(7),add?'11':'ab');
    const F=fraction(G,G.subs[12],G.subs[10]);
    assert.equal(F.Q.name,add?'ℤ₁₂':'C₁₂');
    assert.equal(F.R.name,add?'ℤ₆':'C₆');
  }
});

test('C3rtDQ8 projects onto DQ8 with the quaternion lift',()=>{
  const G=group('C3rtDQ8'),H=group('DQ8');
  const {map,N,I}=hom(G,H,[11,8,12]);
  assert.deepEqual(map,G.el.map(x=>x%16));
  assert.deepEqual(N.members,[0,16,32]);
  assert.equal(N.id,59);
  assert.equal(I.size,16);
  assert.deepEqual(G.subs[1].members,G.el.filter(x=>map[x]<8));
});
