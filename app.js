(()=>{
  // Use the same fixed content as the example chooser.
  const exampleNote=document.getElementById('va-example');
  function showExample(title,description){
    exampleNote.hidden=!title;
    exampleNote.firstElementChild.innerHTML=title?'<strong>'+title+'</strong> '+description:'';
  }
  exampleNote.querySelector('button').addEventListener('click',event=>{
    event.stopPropagation();
    showExample();
  });
  try{if(localStorage.getItem('iso-side')==='left')Algebra.setSide('left')}catch{}
  const {group,names,sizes,hom,validMaps,subset,quotient}=Algebra;
  const {math:m,colors}=Draw;
  const $=id=>document.getElementById(id);
  const shapes={
    home:'M3 10 12 2l9 8v11h-6v-8H9v8H3z',
    next:'M4 12h16m-6-6 6 6-6 6',
    explore:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 7l-3 7-7 3 3-7z',
    book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
    help:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 0 1 19 0M9 9a3 3 0 1 1 4 2.82c-1 .5-1 1-1 2M12 17h.01',
    fraction:'M3 3h18v18H3zM7 7h10v10H7zM10 10h4v4h-4z',
    graphs:'M6 5h12v14H6ZM6 3a2 2 0 1 1-.01 0M18 3a2 2 0 1 1-.01 0M6 17a2 2 0 1 1-.01 0M18 17a2 2 0 1 1-.01 0',
    lattices:'M12 3 3 12l9 9 9-9-9-9v18M12 1a2 2 0 1 1-.01 0M3 10a2 2 0 1 1-.01 0M21 10a2 2 0 1 1-.01 0M12 19a2 2 0 1 1-.01 0M12 10a2 2 0 1 1-.01 0',
    tables:'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18',
    reset:'M3 11a9 9 0 1 1 2 7M3 5v6h6',
    play:'M6 3v18l14-9z',pause:'M7 4v16M17 4v16',
    expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
    down:'m6 9 6 6 6-6',check:'m5 12 5 5L20 6',
    info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6m0-10h.01',
    x:'M6 6l12 12M18 6 6 18',swap:'M3 8h18l-5-5M21 16H3l5 5',
    classes:'M13 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0M23 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0',
    reverse:'M5 5v14M20 5 9 12l11 7z'
  };
  function icon(name,size=18){
    return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" width="${size}" height="${size}" fill="${name==='play'?'currentColor':'none'}" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8"><path d="${shapes[name]}"/></svg>`;
  }
  const button=(doit,body,cls='',title='',active)=>`<button data-do="${doit}" class="${cls}" ${title?'title="'+title+'" aria-label="'+title+'"':''} ${active==null?'':'aria-pressed="'+active+'"'}>${body}</button>`;
  const tool=(act,name,title)=>button(act,icon(name),'icon-only',title);
  const tabs={maps:'Homomorphism',correspondence:'Correspondence',fraction:'Fraction',diamonds:'Diamond'};
  const views={
    maps:[['graphs','Cayley graphs'],['lattices','Subgroup lattices'],['tables','Cayley tables']],
    fraction:[['chop','Subgroup lattices','lattices'],['nested','Nested shoeboxes','fraction'],['compare','Cayley graphs','graphs']]
  };
  // Append presets to keep published #example links stable.
  const correspondenceExample=(key,n,h,target,description)=>
    ['correspondence',key,'shoes',names[key]+' ↠ '+names[target],'',description,{n,h,fit:key==='2I'||key==='C3rtDQ8'}];
  const fractionExample=(key,n,h,via,target,description,view='chop')=>
    ['fraction',key,view,[key,via,target].map(k=>names[k].replaceAll('ℤ','C')).join(' ↠ '),'',description,{n,h}];
  const examples=[
    ['maps','Q8','graphs','Q₈ ↠ V₄','V₄','Collapse pairs of opposite quaternions.',{to:'V4',images:[1,2]}],
    ['maps','Q8','lattices','Q₈ → A₄','V₄','Embed the quotient by the kernel into the image.',{to:'A4',images:[1,2]}],
    , // Retired example 2. Keep existing links to later examples stable.
    correspondenceExample('Dic6',6,1,'D3','Quotient by the order-2 subgroup '+m('⟨r³⟩ = ⟨−1⟩')+' to get '+m('D₃')+'.'),
    ['correspondence','C4rtC4','shoes','C₄ ⋊ C₄ ↠ D₄, Q₈, C₄ × C₂','','Compare the three quotients by order-2 subgroups.',{n:12,h:5,subClasses:true,elements:true}],
    fractionExample('SA8',7,4,'C4xC2','V4','Quotient by '+m('N = ⟨r⁴⟩')+', then by '+m('H/N = ⟨r²⟩/N')+'.'),
    ['fraction','Z6x4','nested','ℤ₆ × ℤ₄ ↠ ℤ₆ ↠ ℤ₃','','Chapter 4. Group 24 elements into three blue boxes. Both subgroups are ideals, so this example works for rings too.',{n:10,h:4}],
    ['diamonds','C6xC2','diamond','C₆ × C₂','','Identify two copies of the Klein four-group lattice.',{a:4,b:5}],
    ['diamonds','Q8rtC9','diamond','Q₈ ⋊ C₉','','Explore this order-72 group with A = Q₈ and B ≅ C₆.',{a:13,b:14,types:true}],
    ['diamonds','Dic12','diamond','Dic₁₂','','Find two copies of '+m('Q₈')+', then swap '+m('A')+' and '+m('B')+' to see why normalization matters.',{a:4,b:15}],
    ['diamonds','C6xC3','diamond','C₆ × C₃','','See how two copies of the '+m('C₃ × C₃')+' lattice account for all 12 subgroups.',{a:1,b:10}],
    ['diamonds','Q8xC3','diamond','Q₈ × C₃','','Recover '+m('Q₈')+' by taking the quotient by the '+m('C₃')+' factor.',{a:4,b:9}],
    ['diamonds','C12xC2','diamond','C₁₂ × C₂','','Find the two copies of the '+m('C₄ × C₂')+' lattice.',{a:4,b:11}],
    ['diamonds','D14','diamond','D₁₄','','Quotient by the half-turn subgroup to get '+m('D₇')+'.',{a:2,b:12}],
    ['diamonds','C14xC2','diamond','C₁₄ × C₂','','Find the Klein four-group inside '+m('C₁₄ × C₂')+' and again in the quotient by '+m('⟨r²⟩')+'.',{a:5,b:4}],
    ['diamonds','D5xC3','diamond','D₅ × C₃','','See how a reflection and a generator of '+m('C₃')+' combine to generate '+m('C₆')+'.',{a:5,b:8}],
    ['diamonds','C7rtC6','diamond','C₇ ⋊ C₆','','Try each of the seven complements of '+m('C₇')+' to see how they map onto '+m('C₆')+'.',{a:4,b:3}],
    ['diamonds','Dic6xC2','diamond','Dic₆ × C₂','','Match each subgroup of '+m('⟨s, c⟩')+' with its partner above '+m('⟨r²⟩')+'.',{a:4,b:17}],
    ['diamonds','D10','diamond','D₁₀','','Find '+m('D₅')+' inside '+m('D₁₀')+' and again in the quotient by the half-turn subgroup '+m('⟨r⁵⟩')+'.',{a:2,b:10}],
    correspondenceExample('D4',4,1,'V4','Where do the three index-2 subgroups go modulo the center?'),
    correspondenceExample('D6',8,1,'D3','Quotient by '+m('⟨r³⟩')+' to identify opposite vertices of the hexagon.'),
    correspondenceExample('D6',7,2,'V4','Compare the two triangle subgroups with the rotations modulo '+m('⟨r²⟩')+'.'),
    correspondenceExample('Q16',9,2,'D4','Follow a copy of '+m('Q₈')+' to a Klein four-subgroup of '+m('D₄')+'.'),
    correspondenceExample('Q8xC2',15,1,'C2x3','Find the seven subgroups of order two after quotienting by '+m('⟨−1⟩')+'.'),
    correspondenceExample('DQ8',15,1,'C2x3','Quotient by '+m('⟨−I⟩')+'. Which subgroups map onto the seven planes?'),
    correspondenceExample('D9',5,2,'D3','See how the three triangle subgroups become the three reflection subgroups.'),
    correspondenceExample('Dic10',8,1,'D5','Quotient by '+m('⟨r⁵⟩')+'. Where do the five cyclic subgroups of order four go?'),
    correspondenceExample('2I',74,1,'A5','Follow the five binary tetrahedral subgroups to five copies of '+m('A₄')+'.'),
    fractionExample('C3rtC8',8,6,'Dic6','D3','Quotient by '+m('⟨b⁴⟩')+', then by the center of '+m('Dic₆')+'.'),
    fractionExample('Dic12',16,7,'D6','V4','Quotient by the center, then by the subgroup of order three.'),
    fractionExample('SL23',13,1,'A4','C3','Watch '+m('Q₈')+' become the Klein four-group before the second chop.'),
    fractionExample('C8dotC4',14,13,'C4rtC4','Q8','Which of the three order-2 subgroups gives the quaternion group?'),
    fractionExample('Q32',18,9,'D8','D4','Quotient by the center twice, or by '+m('⟨r⁴⟩')+' in one step. Follow the two oppositely oriented squares of the cube.','compare'),
    fractionExample('2O',33,13,'S4','D3','Pass from the binary octahedral group to cube rotations, then to permutations of the three axes.'),
    fractionExample('Q8rtC9',18,14,'SL23','A4','Start with '+m('⟨s³⟩')+', then quotient by the remaining central involution.'),
    correspondenceExample('Q8rtC9',19,14,'V4rtC9','Follow the center of order six to the center of order three. Quotienting by this image gives '+m('A₄')+'.'),
    ['maps','D8','lattices','D₈ → S₄','D₄',m('r ↦ (1234), f ↦ (24)')+'. Opposite vertices of the octagon become the four corners of a square. The image is a nonnormal subgroup of order eight.',{to:'S4',images:[23,20],y:23,sub:9}]
  ];
  examples[37]=['maps','A4xC2','lattices','A₄ × C₂ → D₁₂','C₆',m('a ↦ r⁴, b ↦ r⁶')+'. The two images have orders three and two. Together they generate the even rotations.',{to:'D12',images:[4,6],sub:7,y:4}];
  examples[38]=['maps','V4rtC4','lattices','C₂² ⋊ C₄ → C₄ × C₂²','C₄ × C₂',m('c ↦ a, a ↦ b')+'. The commutator subgroup disappears. The image has index two in the abelian target.',{to:'C4xV4',images:[1,4],sub:17,y:1}];
  examples[39]=['maps','D15','lattices','D₁₅ → A₅','D₅',m('r ↦ (12345), f ↦ (25)(34)')+'. Find the ten symmetries of a pentagon among the sixty even permutations. The kernel consists of three rotations.',{to:'A5',images:[1,50],sub:11,y:1}];
  examples[40]=correspondenceExample('C9rtC3',5,1,'C3xC3','Collapse '+m('⟨r³⟩')+' and follow the four index-three subgroups to the four lines in '+m('C₃²')+'.');
  examples[41]=fractionExample('Heis3',11,1,'C3xC3','C3','Quotient by the center '+m('⟨c⟩')+', then by the line generated by the image of '+m('a')+'.');
  examples[42]=correspondenceExample('D3xC5',7,1,'C10','Collapse the rotations of the triangle. Where does the subgroup of order fifteen go?');
  examples[43]=fractionExample('D4xC3',14,10,'C6xC2','C6','First collapse the half-turn, then the remaining rotations of the square.');
  // Select the image of the first generator, and start the lattice at
  // the kernel. Matrix examples use the stabilizer of 5 in both targets.
  function mapExample(key,to,images,image,description,quotientPreview=false){
    return ['maps',key,'graphs',names[key]+(image===to?' ↠ ':' → ')+names[to],names[image],description,
      {to,images,y:images[0],sub:'kernel',quotientPreview,colorCosets:quotientPreview}];
  }
  examples[44]=mapExample('SL23','A5',[32,59],'A4','Act on the four lines in '+m('ℤ₃²')+' and fix 5. Opposite matrices give the same even permutation.',true);
  examples[45]=mapExample('GL23','S5',[51,44],'S4','Allow both determinants. All permutations of the four lines now occur, and 5 stays fixed.',true);
  examples[46]=mapExample('S4','D6',[2,6],'D3','Permute the three partitions into two pairs. Find the symmetries of the inscribed triangle that preserve the two sets of alternating vertices.');
  examples[47]=mapExample('C8dotC4','SL23',[1,4],'Q8','Collapse '+m('⟨b⁴, b²a²⟩')+' to obtain the eight quaternion units. Is the image normal in the binary tetrahedral group?');
  examples[48]=mapExample('Heis3','C9xC3',[3,9],'C3xC3',m('a ↦ a³, b ↦ b')+'. The center disappears. Which elements of the target have cube equal to the identity?');
  examples[49]=mapExample('D4','A4',[1,2],'V4','Compare with '+m('Q₈ → A₄')+'. Both kernels have order two. Which involutions in the image lift to reflections?');
  examples[50]=fractionExample('C12xC2',12,8,'C6xC2','C6','Collapse '+m('⟨r⁶⟩')+', then the image of '+m('⟨r³⟩')+'. Both rows of the prism run in the same direction.','compare');
  examples[51]=fractionExample('D12',20,12,'D6','D3','Use the same powers of '+m('r')+' as in the direct product. Why does the bottom row of the prism reverse direction?','compare');
  examples[52]=fractionExample('Z6x4',12,10,'C12','C6','Start with '+m('⟨a³⟩')+' and then collapse the image of '+m('⟨a³,b²⟩')+'. How do the same 24 elements fill six blue boxes?','compare');
  examples[53]=correspondenceExample('C4xC4',12,5,'C4xC2','Compare the three order-two kernels. Does changing the kernel change the isomorphism type of the quotient?');
  examples[54]=correspondenceExample('C8xC2',7,4,'C4xC2','Follow the two complements of '+m('⟨r⟩')+'. Are they both normal?');
  examples[55]=correspondenceExample('SA8',7,4,'C4xC2','The action sends '+m('r')+' to '+m('r⁵')+'. What happens to the two conjugate complements after projection?');
  examples[56]=correspondenceExample('C9xC3',5,1,'C3xC3','Compare the four lines in the quotient with those for the nonabelian group '+m('C₉ ⋊ C₃')+'.');
  examples[57]=correspondenceExample('Heis3',11,1,'C3xC3','Lift each line in the quotient. Why is none of the four preimages cyclic?');
  examples[58]=correspondenceExample('Q8',4,1,'V4','Lift the three subgroups of order two. How many of the preimages are cyclic?');
  examples[59]=correspondenceExample('A4xC2',21,2,'A4','The Klein four-group lifts to '+m('C₂³')+'. Find a complement to the central factor.');
  examples[60]=correspondenceExample('SL23',13,1,'A4','Lift the normal Klein four-group to '+m('Q₈')+'. Can the central involution have a complement?');
  for(const [i,key] of ['C8xC4','C8rt5C4','C16xC4','C16rt5C4','C16rt9C4','C9xC9','C9rt4C9'].entries()){
    if(key==='C8xC4'){
      examples[61+i]=fractionExample(key,18,17,'C4xC4','C4xC2','First collapse '+m('⟨a⁴⟩')+', then the image of '+m('⟨b²⟩')+' to obtain '+m('C₄ × C₂')+'.');
      continue;
    }
    if(key==='C8rt5C4'){
      examples[61+i]=fractionExample(key,18,8,'C4xC4','V4','First collapse '+m('⟨a⁴⟩')+', then the images of '+m('a²')+' and '+m('b²')+' to obtain '+m('V₄ ≅ C₂²')+'.');
      continue;
    }
    if(key==='C16rt9C4'){
      examples[61+i]=fractionExample(key,25,15,'C8xC4','C4xC2','First collapse '+m('⟨a⁸⟩')+', then the images of '+m('a⁴')+' and '+m('b²')+' to obtain '+m('C₄ × C₂')+'.');
      continue;
    }
    if(key==='C9rt4C9'){
      examples[61+i]=fractionExample(key,18,17,'C9xC3','C3xC3','First collapse '+m('⟨a³⟩')+', then the image of '+m('⟨b³⟩')+' to obtain '+m('C₃ × C₃')+'.');
      continue;
    }
    const [n,h,target]=i<2?[18,8,'C4xC4']:i<5?[25,18,i===3?'C8rt5C4':'C8xC4']:[18,17,'C9xC3'];
    const k=[1,5,1,5,9,1,4][i];
    const action=k===1?'The two factors commute.':m('bab⁻¹ = a'+(k===5?'⁵':k===9?'⁹':'⁴'))+'.';
    examples[61+i]=correspondenceExample(key,n,h,target,action+' Collapse '+m(i<2?'⟨a⁴⟩':i<5?'⟨a⁸⟩':'⟨a³⟩')+'. Which part of the action survives?');
  }
  examples[47][6].imagePreview='lattice';
  examples[49][6].imagePreview='lattice';
  examples[48][6].imagePreview='graph';
  // Keep example numbers stable for bookmarks and comparison links.
  const diamondExample=(key,a,b,description,types=true)=>
    ['diamonds',key,'diamond',names[key],'',description,{a,b,types,fit:true}];
  examples[68]=diamondExample('S4',5,12,'Take a point stabilizer and the normal Klein four-group. Where do the three transpositions go in the quotient?');
  examples[69]=diamondExample('C8dotC4',5,4,'Both generators have order eight. Why does the image of '+m('a')+' have order four modulo '+m('⟨b⟩')+'? Try swapping the subgroups.',false);
  examples[70]=diamondExample('DQ16',1,28,'Find two copies of the subgroup lattice of '+m('D₄')+'. Which involution in '+m('Q₁₆')+' disappears?');
  examples[71]=diamondExample('2O',5,13,'Intersect '+m('Dic₆')+' with the normal '+m('Q₈')+'. How does collapsing their shared involution recover the diamond in '+m('S₄')+'?');
  examples[72]=diamondExample('GL23',5,13,'Replace '+m('Dic₆')+' in the binary octahedral example by '+m('D₆')+'. Why do both quotients still give '+m('D₃')+'?');
  examples[73]=diamondExample('AGL18',13,17,'A plane and a line span the translations. Why does '+m('A')+' normalize '+m('B')+' even though '+m('B')+' is not normal in '+m('G')+'?',false);
  examples[74]=diamondExample('C9rt4C9',2,5,'Both subgroups have elements of order nine. Find their common subgroup of order three, then swap the two sides.',false);
  examples[75]=diamondExample('Q8rtC27',7,21,'Inside the subgroup of order 72, a cyclic group of order 36 meets one of order four in '+m('⟨−1⟩')+'. Where is the matching interval for '+m('C₁₈')+'?');
  // Homomorphism examples. Images follow the domain's displayed generator order.
  examples[76]=mapExample('C6','C6',[2],'C3','Square every element. Which two inputs land on each vertex of the triangle?');
  examples[77]=mapExample('C8','C4',[1],'C4','Opposite vertices of the octagon share a color. Each two-by-two block gives one entry of the quotient table.');
  examples[79]=mapExample('D4','C2',[0,1],'C2','The sign homomorphism. Rotations go to '+m('+1')+' and reflections to '+m('−1')+'.');
  Object.assign(examples[79][6],{sign:true,y:1,colorCosets:true});
  examples[80]=mapExample('D4','V4',[1,2],'V4','Collapse the half-turn. Which involution in the quotient lifts to a pair of quarter-turns?');
  for(const i of [77,79,80])examples[i][2]='tables';
  examples[81]=mapExample('D6','D3',[1,3],'D3','A hexagon has three pairs of opposite vertices. Watch its symmetries permute the pairs.');
  examples[82]=mapExample('A4','C3',[1,0],'C3','Collapse the Klein four-group. The eight 3-cycles split into the other two cosets.');
  examples[83]=mapExample('S4','D3',[1,3],'D3','Permute the three ways to partition four points into pairs. Which permutations fix all three partitions?');
  examples[84]=mapExample('Q16','D4',[1,4],'D4','Collapse the unique involution. All four reflections of the square lift to elements of order four.');
  examples[85]=mapExample('SL23','A4',[4,1],'A4','The binary tetrahedral double cover. Pair opposite matrices to recover the rotations of a tetrahedron.',true);
  examples[86]=mapExample('2O','S4',[14,4],'S4','The binary octahedral double cover. Lift a half-turn of the cube and square it.',true);
  examples[87]=mapExample('GL23','S4',[14,4],'S4','Act on the four lines through the origin in '+m('ℤ₃²')+'. Exactly two matrices induce each permutation.',true);
  examples[88]=mapExample('2I','A5',[1,15],'A5','The binary icosahedral double cover. Which lift of a fifth-turn has order ten?',true);
  examples[89]=mapExample('Heis3','C3xC3',[1,3],'C3xC3','Forget the central coordinate. The two generators now commute.');
  examples[90]=mapExample('AGL18','C7',[0,1],'C7','Keep the multiplier in '+m('x ↦ ax + b')+'. All eight translations lie in the kernel.');
  examples[91]=mapExample('C8','D4',[1],'C4','Send a generator to a quarter-turn. Every rotation has two preimages. No reflection has one.');
  examples[92]=mapExample('D6','S4',[6,13],'D3','Permute the three pairs of opposite vertices and fix a fourth point. Is the image normal?');
  examples[93]=mapExample('S4','S4',[6,13],'D3','Retract onto the stabilizer of 4. Apply the map twice and see why nothing changes.');
  examples[94]=mapExample('C12','C18',[3],'C6','Send a generator to the third power of a generator. Why does the image hit every third vertex twice?');
  examples[95]=mapExample('Dic6','D3',[1,3],'D3','Identify each element with its negative. Both lifts of a triangle reflection have order four.');
  examples[96]=mapExample('C9rtC3','C3xC3',[1,3],'C3xC3','Kill the central subgroup '+m('⟨r³⟩')+'. Which elements of order three lift to elements of order nine?');
  for(const i of [91,92,93,94])examples[i][6].imagePreview='graph';
  const starters={maps:[0,1],correspondence:[3,4],fraction:[5,28],diamonds:[8,9]};
  examples[97]=mapExample('C4xC2','V4',[1,2],'V4','Identify '+m('r²')+' with the identity. Which two involutions in the quotient lift to elements of order four?');
  examples[98]=mapExample('D8','D4',[1,4],'D4','Pair opposite vertices of the octagon. Each reflection of the square lifts to two reflections.');
  examples[99]=mapExample('SD8','D4',[1,4],'D4','Lift two adjacent reflections of the square. Why does one pair of lifts have order two and the other order four?');
  examples[100]=mapExample('C8xC2','C4xC2',[1,4],'C4xC2','Fold each octagon into a square. The two layers stay distinct.');
  examples[101]=mapExample('SA8','C4xC2',[1,4],'C4xC2','Once '+m('r⁴')+' disappears, '+m('r⁵')+' becomes '+m('r')+' and the generators commute.');
  examples[102]=mapExample('C4xC4','C4xC2',[1,4],'C4xC2','Halve the order of '+m('b')+' and keep all four powers of '+m('a')+'. Which involution of the quotient lifts to involutions?');
  examples[103]=mapExample('DQ8','C2x3',[1,2,4],'C2x3','Identify each Pauli matrix with its negative. The images of '+m('X, Y, Z')+' commute and generate the eight vertices of a cube.');
  examples[104]=fractionExample('DQ8',15,11,'C2x3','V4','First identify matrices that differ by a sign. Then identify those that differ by any scalar.');
  examples[105]=fractionExample('GL23',43,13,'S4','D3','Opposite matrices act alike on the four lines. Watch '+m('Q₈')+' become the Klein four-group in '+m('S₄')+'.');
  examples[106]=fractionExample('DQ16',34,23,'D4xC2','C2x3','Collapse '+m('⟨r⁴⟩')+', then the image of '+m('r²')+'. Why does every nonidentity element now have order two?');
  examples[107]=fractionExample('C5rtC16',16,15,'C5rtC8','AGL15','The generator '+m('b')+' has order 16, but its action has order four. Halve its order twice to make the action faithful.');
  examples[108]=fractionExample('C7rtC9',10,1,'C7rtC3','C3','Remove the kernel of the action on '+m('C₇')+'. What remains after collapsing the seven translations?');
  examples[109]=fractionExample('S4xC2',87,27,'S4','D3','Drop the extra factor of order two. Then let the four letters permute the three ways to split them into pairs.');
  examples[110]=fractionExample('S4xC2',49,27,'D6','D3','Collapse the Klein four-group first. Which symmetry of the hexagon represents the extra factor of order two?');
  examples[111]=fractionExample('Q8rtC9',19,14,'V4rtC9','A4','Identify opposite quaternions, then collapse the central subgroup of order three. What if you reverse these steps?');
  examples[112]=fractionExample('V4rtC27',15,10,'V4rtC9','A4','The action cycles the three involutions. Reduce the order of '+m('s')+' from 27 to nine to three without changing that cycle.');
  examples[113]=fractionExample('Q8rtC27',24,18,'Q8rtC9','SL23','Collapse '+m('⟨s⁹⟩')+', then the image of '+m('s³')+'. All eight quaternions survive both steps.');
  examples[114]=mapExample('Eplus','C2x4',[1,2,4,8],'C2x4','Identify each signed product with its negative. Which of the 15 nonzero vectors lift to involutions?');
  examples[115]=mapExample('Eminus','C2x4',[1,2,4,8],'C2x4','Replace the second dihedral factor by quaternions. Which lifts now have order four?');
  examples[116]=mapExample('W4','D4',[1,4],'D4','Kill the diagonal '+m('⟨ac⟩')+'. Why does swapping the two coordinates now invert the rotation?');
  examples[117]=mapExample('WV','C2x3',[1,2,4],'C2x3','Identify corresponding flips in the two copies of '+m('V₄')+'. The swap now commutes with both flips.');
  examples[118]=diamondExample('Eplus',16,31,'Two commuting copies of '+m('D₄')+' meet in their common center. Collapse it to see the three involutions of '+m('V₄')+'.');
  examples[119]=diamondExample('Eminus',16,35,'The two factors are '+m('D₄')+' and '+m('Q₈')+'. Swap them and compare their quotients by the common center.');
  examples[120]=correspondenceExample('W4',17,1,'D4','Follow the base subgroup of order 16. Its image is the rotation subgroup of the square.');
  examples[121]=correspondenceExample('WV',70,7,'C2x3','The base subgroup is a four-dimensional vector space. Quotient by the diagonal to obtain a plane in the cube.');
  examples[122]=fractionExample('Eplus',99,31,'C2x4','V4','The two dihedral factors share a central involution. First collapse it, then collapse the plane coming from the second factor.');
  examples[123]=fractionExample('Eminus',71,35,'C2x4','V4','The quaternion factor becomes a plane after the common center disappears. Which four cosets remain after the second step?');
  examples[124]=mapExample('C3rtDQ8','DQ8',[11,8,12],'DQ8','Trace eight alternating edges around the outer ring. Which three vertices become the identity when you collapse the normal subgroup of order three?',true);
  examples[125]=correspondenceExample('C3rtDQ8',59,1,'DQ8','Lift the quaternion subgroup of DQ₈. Why does the subgroup of order three commute with every element of this lift?');
  const defaults={maps:0,correspondence:3,fraction:5,diamonds:8};
  const states={};
  let s,ctx,notice='',animation=null;
  const dialog=$('dialog');
  function preset(index){
    const [tab,key,view,,,,data]=examples[index];
    const sub=data.sub==='kernel'?hom(group(key),group(data.to),data.images).N.id:data.sub??1;
    return {start:index,additive:index===6,tab,key,view,types:false,pick:'a',y:1,tsub:0,classId:0,block:0,...data,sub,images:data.images?.slice()};
  }
  function initMap(){
    const G=group(s.key),H=group(s.to);
    const choice=validMaps(G,H,1)[0];
    s.images=choice.images;
    s.y=choice.result.embed[1]??0;
    s.sub=choice.result.N.id;
    s.direction='forward';
  }
  function initChain(changeN=false){
    const G=group(s.key),fraction=s.tab==='fraction';
    const eligible=fraction?G.normals:G.subs;
    if(!changeN){
      const chosen=examples.find(ex=>ex?.[0]===s.tab&&ex[1]===s.key);
      if(chosen){s.n=chosen[6].n;s.h=chosen[6].h}
      else{
        const normal=G.normals.filter(N=>N.size>1&&N!==G.whole).at(-1)||G.one;
        s.n=normal.id;
      }
    }
    const N=G.subs[s.n],allowed=eligible.filter(T=>subset(N,T));
    if(changeN||!examples.some(ex=>ex?.[0]===s.tab&&ex[1]===s.key)){
      // The smallest proper normal overgroup gives the largest final quotient.
      const choices=allowed.filter(T=>T!==N&&T!==G.whole);
      if(fraction)choices.sort((a,b)=>a.size-b.size);
      s.h=(choices[0]||G.whole).id;
    }
    s.block=0;s.inner=null;s.trace=null;s.shoe=null;s.classId=0;
  }
  function initGroup(){
    if(s.tab==='maps')initMap();
    else if(s.tab==='diamonds'){
      const example=examples.find(ex=>ex?.[0]===s.tab&&ex[1]===s.key);
      if(example)Object.assign(s,preset(examples.indexOf(example)));
      else{
        const G=group(s.key);
        let A=G.whole,B=G.one;
        outer:for(const X of G.subs)for(const Y of G.subs){
          if(!subset(X,Y)&&!subset(Y,X)&&Algebra.normalizes(G,X,Y)){A=X;B=Y;break outer}
        }
        s.a=A.id;s.b=B.id;s.types=G.native.settings.types;
      }
      s.match=null;s.pick='a';
    }else{initChain();s.types=group(s.key).native.settings.types}
  }
  function context(){
    const G=Algebra.withNotation(s.key,!!s.additive);
    if(s.tab==='maps'){
      const target=Algebra.withNotation(s.to,!!s.additive);
      const H=s.sign&&s.to==='C2'&&!s.additive?
        {...target,customLabels:true,label:x=>x?'−1':'+1'}:target;
      const F=hom(G,H,s.images);
      return {G,H,F,s};
    }
    if(s.tab==='diamonds'){
      const A=G.subs[s.a],B=G.subs[s.b];
      return {G,A,B,D:Algebra.diamond(G,A,B),s};
    }
    const N=G.subs[s.n],H=G.subs[s.h];
    return {G,N,H,Q:quotient(G,N),s};
  }
  function select(id,title,options,value,small=false){
    const selected=options.find(([k])=>k===value);
    return `<label class="field ${small?'small':''}">${m(selected[1])}${icon('down',16)}
      <select id="${id}" aria-label="${title}">${options.map(([k,text,more])=>'<option value="'+k+'" '+(value===k?'selected':'')+'>'+text+(more?'  ·  '+more:'')+'</option>').join('')}</select></label>`;
  }
  const badge=(good,str)=>'<div class="badge '+(good?'':'warn')+'">'+icon(good?'check':'info',16)+str+'</div>';
  const exploreName=k=>k.startsWith('Z')?names[k].replaceAll('ℤ','C'):names[k];
  function groups(id,title,val){
    const options=Object.keys(names).filter(k=>k!=='Z2x6'||val===k).map(k=>[k,exploreName(k),'order '+sizes[k]]);
    if(!Object.hasOwn(names,val))options.push([val,group(val).name,'order '+group(val).size]);
    const G=id==='to'?ctx.H:ctx.G;
    options.find(([k])=>k===val)[1]=G.name;
    const db=G.size+'.'+G.native.A.gap;
    return select(id,title,options,val)+
      `<a class="group-db" href="https://www.lmfdb.org/Groups/Abstract/${db}" target="_blank" rel="noopener noreferrer" title="Open ${G.name} in LMFDB (${db})" aria-label="Open ${title}, ${G.name}, in LMFDB in a new tab">LMFDB ↗</a>`;

  }
  const subgroup=(id,opts)=>'<div class="pair">'+m(id.toUpperCase()+' = ')+select(id,'Subgroup '+id.toUpperCase(),opts.map(S=>[S.id,S.name,'order '+S.size+(S.normal?', normal':'')]),s[id])+'</div>';
  function controls({G,H,F,D,N}){
    const left=groups('group',s.tab==='maps'?'Domain G':'Group G',s.key);
    if(s.tab==='maps'){
      const status=F.error?'Invalid map':F.I===H.whole?(F.N.size===1?'Isomorphism':'Surjective'):F.N.size===1?'Injective':F.I.size===1?'Trivial map':'Homomorphism';
      const gens=G.gens.map((g,i)=>'<div class="pair"><span class="gen" style="background:'+colors[Draw.chapterMap(G,H,F)&&s.view==='graphs'?i:Draw.genColor(G,i)]+'"></span>'+m(G.label(g)+' ↦')+
        select('image'+i,'Image of '+G.label(g),H.el.map(x=>[x,H.label(x),'order '+H.order[x]]),s.images[i],true)+'</div>').join('');
      return '<div class="fields"><div class="pair"><span class="caption">Domain</span>'+m('G')+left+'</div><div class="pair"><span class="caption">Codomain</span>'+m('H')+groups('to','Codomain H',s.to)+'</div></div>'+
        '<div class="maps"><span class="caption controls-label">Generator images</span>'+gens+'</div>'+badge(!F.error,status);
    }
    const g='<div class="pair">'+m('G =')+left+'</div>';
    if(s.tab==='diamonds')return '<div class="fields">'+g+subgroup('a',G.subs)+tool('swap','swap','Swap A and B')+subgroup('b',G.subs)+'</div>'+
      badge(!D.error,D.error?'A does not normalize B':'A normalizes B');
    const frac=s.tab==='fraction';
    return '<div class="fields">'+g+subgroup('n',G.normals)+subgroup('h',(frac?G.normals:G.subs).filter(S=>subset(N,S)))+'</div>'+
      '<div class="formula">'+m(frac?'(G/N)/(H/N) ≅ G/H':'N ≤ H ≤ G')+'</div>';
  }
  function bar(){
    const list=views[s.tab];
    const toggle=(key,title)=>`<button role="switch" aria-checked="${!!s[key]}" data-do="overlay:${key}"><span class="track"></span>${title}</button>`;
    const correspondence=s.tab==='correspondence';
    const showOverlays=correspondence||s.tab==='diamonds'||s.view==='chop'||(s.view==='lattices'&&!ctx.F.error);
    const graphMap=s.tab==='maps'&&s.view==='graphs'&&!ctx.F.error;
    const overlays=graphMap?'<div class="overlays">'+toggle('colorCosets','Color cosets')+'</div>':showOverlays?'<div class="overlays">'+toggle('subClasses','Subgroup conjugacy classes')+toggle('normal','Normal subgroups')+
      (correspondence?toggle('elements','Element conjugacy classes'):'')+'</div>':'';
    const selector=correspondence?'':list?'<div class="switch">'+list.map(([v,title,name])=>
      button('view:'+v,icon(name||v)+title,'','',s.view===v)).join('')+'</div>':
      '<div class="options"><span class="caption">Click to choose</span>'+['a','b'].map(k=>button('pick:'+k,m(k.toUpperCase()),'','Choose '+k.toUpperCase(),s.pick===k)).join('')+'</div>';
    let actions='';
    if(graphMap)actions=button('movie','Overlay graphs','outline')+button('animate',icon('play',15)+'Animate map','primary');
    if(s.view==='tables'&&!ctx.F.error)actions=button('movie',icon('play',15)+'Overlay tables','primary');
    if(s.tab==='diamonds'||s.view==='chop')actions=button('types',s.types?'Show generators':'Show group types','outline');
    if(s.view==='chop')actions+=button('movie',icon('play',15)+'Animate chopping','primary');
    if(ctx.D&&!ctx.D.error)actions+=button('movie',icon('play',15)+'Animate diamond','primary');
    if(ctx.G.canSwitch||ctx.F&&ctx.H.canSwitch){
      actions=button('notation','Use <span class="math">'+(s.additive?'<i>C</i>':'ℤ')+'<sub><i>n</i></sub></span>','outline','Switch between additive and multiplicative notation')+actions;
    }
    return selector+overlays+'<div class="actions">'+actions+'<span class="view-tools">'+tool('reset','reset','Reset example')+tool('expand','expand','Full screen')+'</span></div>';
  }
  function render(keepFocus=true){
    stop();
    const active=document.activeElement;
    const focus=keepFocus&&active.matches(':focus-visible')?active:null;
    ctx=context();
    $('theorems').innerHTML=Object.entries(tabs).map(([k,title],i)=>button('tab:'+k,(i+1)+'. '+title,'',title+' theorem',s.tab===k)).join('');
    $('controls').innerHTML=controls(ctx);$('bar').innerHTML=bar();
    redraw();
    if(focus){
      const {id,dataset:d}=focus;
      const el=id?$(id):d.hit?document.querySelector('[data-hit="'+d.hit+'"]'):d.do?document.querySelector('[data-do="'+d.do+'"]'):null;
      el?.focus({preventScroll:true});
    }
  }
  // Use Small Groups' scrollable detail view for its widest lattices. Keep
  // the entire diagram available and preserve scroll positions on selection.
  function latticeDetail(previous){
    const wide=$('stage').querySelectorAll('.lattice[data-detail]');
    if(!wide.length)return;
    $('bar').querySelector('.actions').insertAdjacentHTML('afterbegin',
      button('fit',s.fit?'Zoom in':'Fit '+(wide.length===1?'lattice':'lattices'),'outline'));
    if(s.fit)return;
    for(const [i,svg] of wide.entries()){
      const pane=document.createElement('div'),box=svg.viewBox.baseVal;
      pane.className='lattice-scroll';
      pane.tabIndex=0;
      pane.setAttribute('aria-label','Scroll to explore '+svg.getAttribute('aria-label'));
      svg.before(pane);pane.append(svg);
      const scale=detailScale(svg);
      svg.style.minWidth=box.width*scale+'px';
      svg.style.minHeight=box.height*scale+'px';
      const old=previous[i];
      if(old?.layout===svg.getAttribute('aria-label'))pane.scrollTo(old.left,old.top);
      else{
        // An interval's top may be far from the middle of the parent frame.
        const top=svg.querySelector('.node .face').getBoundingClientRect();
        pane.scrollLeft=top.left+top.width/2-pane.getBoundingClientRect().left-pane.clientWidth/2;
      }
      pane.dataset.layout=svg.getAttribute('aria-label');
    }
  }
  function detailScale(svg){
    const fonts=[...svg.querySelectorAll('.node text')].map(t=>+t.getAttribute('font-size')).filter(Boolean).sort((a,b)=>a-b);
    return 18/(fonts[Math.floor(fonts.length/2)]||20);
  }
  // Keep the positions fixed while tracing the covers of a subgroup.
  function traceCovers(event){
    const svg=event.target.closest('.lattice');
    if(!svg)return;
    const id=event.target.closest('.node')?.dataset.sub;
    const show=id&&['pointerover','focusin'].includes(event.type);
    if(show){
      for(const line of svg.querySelectorAll('.cover')){
        line.classList.toggle('incident',line.dataset.bottom===id||line.dataset.top===id);
      }
    }else{
      for(const line of svg.querySelectorAll('.incident'))line.classList.remove('incident');
    }
  }
  for(const name of ['pointerover','pointerout','focusin','focusout'])$('stage').addEventListener(name,traceCovers);
  for(const name of ['pointerover','pointerout','focusin','focusout'])$('landing').addEventListener(name,traceCovers);
  // Align the centers of the top subgroups, even when the surviving
  // intervals have different aspect ratios or headings wrap differently.
  const originalFrames=new WeakMap();
  function alignLattices(){
    const rows=new Map();
    for(const svg of $('stage').querySelectorAll('.boxes .lattice,.chop .lattice,.triangle :is(.source,.target) .lattice')){
      const pane=svg.closest('section'),row=Math.round(pane.getBoundingClientRect().top);
      const rect=svg.getBoundingClientRect();
      if(!rect.width||!rect.height)continue;
      if(!originalFrames.has(svg))originalFrames.set(svg,svg.getAttribute('viewBox'));
      const frame=originalFrames.get(svg);
      const [x,y,w,h]=frame.split(' ').map(Number);
      const css=getComputedStyle(svg);
      const width=rect.width-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight);
      const height=rect.height-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom);
      const top=rect.top+parseFloat(css.paddingTop)+(svg.closest('.lattice-scroll')?.scrollTop||0);
      const offset=Math.min(...Array.from(svg.querySelectorAll('.node .face'),face=>
        face.y.baseVal.value+face.height.baseVal.value/2))-y;
      if(!rows.has(row))rows.set(row,[]);
      rows.get(row).push({svg,frame,x,y,w,h,width,height,top,offset});
    }
    for(const row of rows.values()){
      const target=Math.max(...row.map(p=>p.top+p.offset*Math.min(p.width/p.w,p.height/p.h)));
      for(const {svg,frame,x,y,w,h,width,height,top,offset} of row){
        const gap=target-top;
        if(row.length===1||gap>=height){
          svg.setAttribute('viewBox',frame);
          svg.removeAttribute('preserveAspectRatio');
          continue;
        }
        // Add headroom in SVG units, respecting both width and height limits.
        const scale=Math.min(width/w,(height-gap)/(h-offset));
        const extra=Math.max(0,gap/scale-offset);
        svg.setAttribute('preserveAspectRatio','xMidYMin meet');
        svg.setAttribute('viewBox',[x,y-extra,w,h+extra].join(' '));
      }
    }
  }
  const latticeResize=new ResizeObserver(alignLattices);
  function redraw(){
    latticeResize.disconnect();
    const previous=Array.from($('stage').querySelectorAll('.lattice-scroll'),pane=>
      ({layout:pane.dataset.layout,left:pane.scrollLeft,top:pane.scrollTop}));

    const {body,result,hint}=Views[s.tab](ctx);
    $('stage').innerHTML=body;
    latticeDetail(previous);
    if($('stage').querySelectorAll('.lattice').length>1){
      alignLattices();
      latticeResize.observe($('stage'));
    }
    $('readout').innerHTML=result;
    $('hint').innerHTML=icon('info',17)+'<span>'+(notice||hint)+'</span>';
    notice='';
  }
  function go(next){
    states[s.tab]=s;
    s=next;
    render(false);
  }
  function change(id,value){
    if(id==='group'||id==='to'){
      s[id==='group'?'key':'to']=value;
      s.additive=false;s.sign=false;
      initGroup();
    }else if(id.startsWith('image')){
      s.images[+id.at(-1)]=+value;s.direction='forward';
      const F=hom(ctx.G,ctx.H,s.images);
      if(!F.error){s.y=F.embed[1]??0;s.sub=F.N.id}
    }else{
      s[id]=+value;s.match=null;s.shoe=null;s.block=0;s.inner=null;s.trace=null;
      if(id==='n')initChain(true);
    }
    render();
  }
  function pick(hit){
    const [kind,value]=hit.split(':'),i=+value;
    const {G,H,F,N,Q}=ctx;
    switch(kind){
      case 'g':s.y=F.map[i];break;
      case 't':s.y=i;break;
      case 'q':s.y=F.embed[i];break;
      case 'gs':case 'qs':s.sub=i;s.direction='forward';break;
      case 'ts':s.tsub=i;s.direction='back';break;
      case 's':
        if(!subset(N,G.subs[i]))notice=m(G.subs[i].name)+' does not contain '+m('N = '+N.name)+'. Choose a subgroup containing '+m('N')+'.';
        else {s.h=i;s.shoe=null}
        break;
      case 'shoe':s.shoe=s.shoe===i?null:i;break;
      case 'cg':s.classId=Q.classes.findIndex(C=>C.includes(Q.of[G.classes[i][0]]));break;
      case 'cq':s.classId=i;break;
      case 'cut':s.trace=s.trace===i?null:i;break;
      case 'raw':case 'mid':case 'last':{
        const R=quotient(G,H,'H');
        s.inner=kind==='last'?null:kind==='raw'?Q.of[i]:i;
        s.block=kind==='last'?i:R.of[Q.rep[s.inner]];
        break;
      }
      case 'pick':s[s.pick]=i;s.pick=s.pick==='a'?'b':'a';s.match=null;break;
      case 'match':s.match=s.match===i?null:i;break;
    }
    render();
  }

  const homeButton=(cls='back-home')=>button('home',icon('home',16)+'Home','outline '+cls);
  function show(title,body,zoom=false){
    // A fullscreen paper is on the top layer, so its dialogs live inside it.
    (document.fullscreenElement||document.body).append(dialog);
    dialog.className=zoom?'zoom':'';
    dialog.innerHTML='<div class="heading"><h2 id="dialog-title">'+title+'</h2>'+(zoom?tikzButton:homeButton('dialog-home'))+tool('close','x','Close')+'</div><div class="'+(zoom?'zoomview':'dialog-content')+'">'+body+'</div>';
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    highlightSection();
  }
  function exampleIds(tab){
    const ids=examples.flatMap(([key],i)=>key===tab?[i]:[]);
    // Within each size, keep related examples together and introduce
    // smaller targets and simpler lattices first.
    const sequence={
      maps:[76,77,91,79,49,80,97,81,95,82,94,92,98,99,84,100,101,102,103,38,36,83,46,93,37,85,44,89,96,48,39,47,116,117,114,115,86,87,124,45,90,88],
      correspondence:[58,19,21,20,54,55,53,22,23,24,25,26,60,59,56,40,57,42,120,121,125,63,64,35,66,27],
      fraction:[104,6,52,50,51,43,29,30,41,61,62,31,32,106,122,123,109,110,105,33,108,65,34,111,107,67,112,113],
      diamonds:[7,10,18,12,11,17,68,14,13,15,69,70,118,119,16,71,72,73,74,75]
    };
    const order=[...starters[tab],...sequence[tab]];
    return order.concat(ids.filter(i=>!order.includes(i)));
  }
  function exampleContent(i){
    const [tab,key,,name,badgeText,description]=examples[i];
    const state=preset(i),G=Algebra.withNotation(key,state.additive);
    const diamond=tab==='diamonds'&&Algebra.diamond(G,G.subs[state.a],G.subs[state.b]);
    const result=diamond?'Subquotient ≅ '+m(diamond.left.name):badgeText?'Image ≅ '+m(badgeText):'';
    const heading=result?'<span class="map-heading">'+m(name)+'<strong class="image-type">'+result+'</strong></span>':m(name);
    return Draw.preview(G,state)+'<span>'+heading+'<small>'+description+'</small></span>'+
      icon('next',16);
  }
  function showExamples(){
    const body=Object.entries(tabs).map(([tab,title],index)=>{
      const ids=exampleIds(tab);
      const items=ids.map(i=>button('example:'+i,exampleContent(i),'example')).join('');
      return '<details class="gallery"'+(tab===(s?.tab||'maps')?' open':'')+'><summary>'+
        (index+1)+'. '+title+' theorem <small>('+ids.length+')</small></summary><div class="example-list">'+items+'</div></details>';
    }).join('');
    show('Examples','<a class="pair-link" href="#compare">Compare examples side by side →</a>'+body);
  }
  let assignments;
  function moreAssignments(){
    const {G,H}=ctx;
    const choices=[];
    for(let i=0;i<48&&!assignments.next.done;i++){
      choices.push(assignments.next.value);
      assignments.next=assignments.iterator.next();
    }
    const more=dialog.querySelector('[data-do="moreAssignments"]');
    more.insertAdjacentHTML('beforebegin',Views.imageChoices(G,H,choices));
    more.hidden=assignments.next.done;
  }
  const direction=()=>Algebra.side==='right'?'Left-to-right':'Right-to-left';
  function convention(){
    const choice=(side,label,description,step,cosets,first,result)=>{
      const hand=side==='right'?'Right':'Left';
      return button('side:'+side,
        '<span><strong>'+label+'</strong><br>'+description+
        '<br>'+hand+' Cayley graph '+m(step)+
        '<br>'+hand+' action on cosets '+m(cosets)+
        '<br>Apply '+m(first)+' first, so '+m('(123)(23) = '+result)+'.</span>',
        'outline','',Algebra.side===side);
    };
    show('How to read products','<div class="reading">'+
      choice('right','Left-to-right (default)',
        'This is the convention in <em>Visual Algebra</em>. Apply the leftmost factor first.',
        'x ↦ xg','Hx ↦ Hxg','(123)','(13)')+
      choice('left','Right-to-left',
        'This follows the usual convention for function composition. Apply the rightmost factor first.',
        'x ↦ gx','xH ↦ gxH','(23)','(12)')+'</div>');
  }
  function guide(){
    if(!s)return show('How to use',`<h3>Start with a theorem</h3>
      <p>Choose a diagram to open a starter example, or open <strong>Examples</strong> to browse all four theorems. To start with a particular group, choose a theorem under <strong>Explore on your own</strong> and select the group.</p>
      <p>Click an element or subgroup to follow it across the diagrams. Open <strong>How to use</strong> inside a theorem for its controls and animations.</p>
      <p>Use <strong>${direction()}</strong> to choose how to read products and follow Cayley arrows.</p>`);
    const {G,H}=ctx;
    const pages={
      maps:()=>`<h3>Every homomorphic image is isomorphic to a quotient, ${m('G/N')}.</h3>
        <p>For a homomorphism ${m('φ')} from ${m('G')} to ${m('H')}, the Homomorphism theorem gives ${m('G/Ker φ ≅ Im φ')}.</p><p>Choose the domain and codomain, then assign an image to each generator. The app checks whether the images respect every relation in the domain.</p>
        <p>The quotient map ${m('π')} sends each element to its coset of the kernel. The embedding ${m('ι')} identifies that coset with a single element of the image inside ${m('H')}.</p>
        <p>Each graph uses its own generators. Follow an arrow to multiply on the ${Algebra.side} by a generator. An undirected edge exchanges its endpoints. Faded vertices lie outside the image.</p>
        <p>Turn on <strong>Color cosets</strong> to follow each coset through the quotient and into the image. In <strong>Overlay graphs</strong>, pause at Cosets to see which elements merge. In <strong>Overlay tables</strong>, each block becomes one entry of the quotient table. In the lattice, select a subgroup on either side to see its image or preimage.</p>
        <h3>Valid assignments for ${m(G.name+' → '+H.name)}</h3>${button('moreAssignments','Show more assignments','outline')}`,
      correspondence:()=>`<p>Choose a normal subgroup ${m('N')} of ${m('G')}. Subgroups containing ${m('N')} correspond exactly to subgroups of ${m('G/N')}.</p>
        <p>Choose ${m('H')} in any lattice. The shaded region contains its elements. Each shoebox is a coset of ${m('N')}. Put on the lids to read the generators of ${m('H/N')}.</p>
        <p>When ${m('H')} is nonnormal, a violet line marks its normalizer and the corresponding normalizer in the quotient. A line under the orange subgroup means it is its own normalizer.</p>
        <p>Turn on Subgroup conjugacy classes for dashed outlines or Normal subgroups for green outlines. Turn on Element conjugacy classes to compare the two groups below the shoeboxes. Each subdivision is a conjugacy class. Purple marks central elements and orange marks the other classes. Distinct conjugacy classes of elements can have the same image.</p>`,
      fraction:()=>`<p>Choose ${m('N ≤ H ≤ G')} with both subgroups normal in ${m('G')}. The first chop keeps the interval above ${m('N')}. The second keeps the interval above ${m('H/N')}. Choose <strong>Animate chopping</strong> to watch both chops. Select a stage below the lattice to pause there.</p>
        <p>Each element of ${m('G/H')} is a blue shoebox. Its red boxes are cosets of ${m('N')}. The map ${m('gN ↦ gH')} has kernel ${m('H/N')}, so ${m('(G/N)/(H/N) ≅ G/H')}.</p>`,
      diamonds:()=>`<p>Choose ${m('A')} and ${m('B')} using the menus or click two lattice nodes. Every ${m('a ∈ A')} must satisfy ${m('aBa⁻¹ = B')}. A failed test shows a counterexample.</p>
        <p>The map ${m('a ↦ aB')} from ${m('A')} onto ${m('AB/B')} has kernel ${m('A ∩ B')}. Select a pair in the list to see the corresponding intermediate subgroups.</p>
        <p>Choose <strong>Animate diamond</strong> to slide a copy of the blue interval onto the green interval. Each subgroup ${m('H')} meets its partner ${m('HB')}. Use the slider to retrace the correspondence.</p>
        <p>The order-72 example uses an action of ${m('C₉')} that cycles ${m('i, j, k')}. Use the group type switch to distinguish subgroups by their generators.</p>`
    };
    show(tabs[s.tab]+' theorem',pages[s.tab]());
    if(s.tab==='maps'){
      const iterator=Algebra.assignments(G,H);
      assignments={iterator,next:iterator.next()};
      moreAssignments();
    }
  }
  function enlarge(el){
    const section=el.closest('section');
    const svg=section.querySelector('.drawing');
    show(section.querySelector('h3').innerHTML,svg.outerHTML,true);
    const clone=dialog.querySelector('.drawing');
    if(originalFrames.has(svg)){
      clone.setAttribute('viewBox',originalFrames.get(svg));
      clone.removeAttribute('preserveAspectRatio');
    }
    const box=clone.viewBox.baseVal;
    const scale=detailScale(clone);
    clone.style.minWidth=box.width*scale+'px';
    clone.style.minHeight=box.height*scale+'px';
    for(const name of ['pointerover','pointerout','focusin','focusout'])clone.addEventListener(name,traceCovers);
    const pane=clone.closest('.zoomview');
    pane.scrollLeft=(pane.scrollWidth-pane.clientWidth)/2;
  }
  function stop(){
    if(!animation)return;
    cancelAnimationFrame(animation.frame);
    if(animation.hint)$('hint').innerHTML=animation.hint;
    animation=null;
    $('stage').classList.remove('movie-mode');
    $('stage').querySelector('.movie')?.remove();
    $('stage').classList.remove('animating','done');
    $('stage').querySelector('.flight')?.remove();
    $('stage').querySelector('.playback')?.remove();
  }
  function playback(){
    stop();
    const stage=$('stage');
    stage.classList.add('animating');
    stage.insertAdjacentHTML('afterbegin','<div class="playback">'+tool('begin','reverse','Return to start')+tool('pause','pause','Pause')+
      '<input type="range" id="progress" min="0" max="1000" value="0" aria-label="Animation progress"><span id="phase"></span>'+tool('finish','x','End animation')+'</div>');
    const controls=stage.querySelector('.playback');
    AnimationExport.bind(controls,()=>{
      const saved=animation,progress=saved.t,resume=!!saved.frame;
      pause();
      const movie=stage.classList.contains('movie-mode');
      const name=ctx.D?'Diamond theorem':s.view==='chop'?'Fraction theorem':!movie?'Animate map':s.view==='tables'?'Overlay tables':'Overlay graphs';
      return {name:name+' · '+ctx.G.name+(ctx.F?(ctx.F.I===ctx.H.whole?' ↠ ':' → ')+ctx.H.name:''),duration:saved.duration||5000,
        frame(t){
          saved.draw(t);
          return movie?AnimationExport.snapshot(stage.querySelectorAll('.movie > svg'),stage.querySelectorAll('.movie h3')):
            AnimationExport.snapshot(stage.querySelectorAll('.triangle > svg,.figure > svg.drawing'),stage.querySelectorAll('.figure h3,.map-fact'));
        },
        restore(){if(saved===animation){saved.draw(progress);if(resume&&!saved.frame)play()}}
      };
    });
    controls.append(controls.querySelector('[data-do="finish"]'));
  }
  function movie(){
    playback();
    const stage=$('stage');
    const {draw,duration}=Movies.create(stage,ctx);
    stage.classList.add('movie-mode');
    animation={draw,duration,t:0,hint:$('hint').innerHTML};
    $('hint').innerHTML=icon('info',17)+'Choose a stage to pause there, or drag the slider. Press Esc to return to the diagrams.';
    if(ctx.D)stage.scrollIntoView({block:'nearest'});
    play();
  }
  function animate(){
    playback();
    const stage=$('stage'),tri=stage.querySelector('.triangle');
    const box=tri.getBoundingClientRect();
    function location(id){
      const node=tri.querySelector('[data-hit="'+id+'"]');
      const r=node.querySelector('circle.face').getBoundingClientRect();
      return {x:r.x-box.x+r.width/2,y:r.y-box.y+r.height/2,r:r.width/2,node};
    }
    const {G,H,F}=ctx;
    const paths=G.el.map(x=>[location('g:'+x),location('q:'+F.Q.of[x]),location('t:'+F.map[x])]);
    const pathFill=paths.map(([p])=>p.node.querySelector('.face').getAttribute('fill'));
    const overlay=document.createElementNS('http://www.w3.org/2000/svg','svg');
    overlay.setAttribute('viewBox','0 0 '+box.width+' '+box.height);
    overlay.setAttribute('class','flight drawing');
    tri.append(overlay);
    const ease=t=>t*t*(3-2*t);
    const clamp=t=>Math.max(0,Math.min(1,t));
    // First merge each fiber in the domain, then carry one copy of the
    // quotient graph down to G/N and finally into the codomain.
    const center=id=>{
      const r=tri.querySelector(id+' .cayley').getBoundingClientRect();
      return [r.x+r.width/2-box.x,r.y+r.height/2-box.y];
    };
    const [gx,gy]=center('.source'),[qx,qy]=center('.via');
    const middle=F.Q.el.map(c=>{
      const dest=paths[F.Q.rep[c]][1];
      return {x:gx+dest.x-qx,y:gy+dest.y-qy,r:dest.r};
    });
    const chapter=Draw.chapterMap(G,H,F);
    const sourceEdges=Draw.movingGraph(G,'g',F,chapter),viaEdges=Draw.movingGraph(F.Q,'q',F,chapter);
    function draw(progress){
      stage.classList.toggle('done',progress===1);
      const phase=progress<.27?0:progress<.61?1:2;
      const t=ease(clamp((progress-[.02,.29,.63][phase])/[.235,.29,.34][phase]));
      const mix=(a,b)=>a*(1-t)+b*t;
      const vertices=paths.map((path,x)=>{
        const c=F.Q.of[x],via=middle[c];
        const p=[path[0],via,path[1]][phase],q=[via,path[1],path[2]][phase];
        const label=phase===0&&t<1?G.label(x):phase===2&&t>.7?H.label(F.map[x]):F.Q.label(c);
        return {x:mix(p.x,q.x),y:mix(p.y,q.y),r:mix(p.r,q.r),label};
      });
      const merged=phase>0||t===1;
      const edges=merged?viaEdges(F.Q.rep.map(x=>vertices[x])):sourceEdges(vertices);
      let nodes='';
      vertices.forEach(({x,y,r,label},i)=>{
        if(merged&&i!==F.Q.rep[F.Q.of[i]])return;
        const active=F.map[i]===s.y;
        const fill=s.colorCosets?Draw.cosetColor(F.Q.of[i]):merged?undefined:pathFill[i];
        nodes+=Draw.vertex(x,y,r,label,active&&!s.colorCosets,fill);
      });
      overlay.innerHTML=edges+nodes;
      $('phase').innerHTML=[m('π')+'  Collapse cosets',m('π')+'  Form quotient',m('ι')+'  Embed image'][phase];
      $('progress').value=progress*1000;
    }
    animation={draw,t:0};
    play();
  }
  function pause(){
    if(!animation)return;
    cancelAnimationFrame(animation.frame);
    animation.frame=null;
    const btn=document.querySelector('[data-do="pause"]');
    btn.innerHTML=icon('play');btn.title='Play';btn.setAttribute('aria-label','Play');
  }
  function play(){
    const a=animation;
    if(a.t===1)a.t=0;
    const duration=a.duration||5000,start=performance.now()-duration*a.t,btn=document.querySelector('[data-do="pause"]');
    btn.innerHTML=icon('pause');btn.title='Pause';btn.setAttribute('aria-label','Pause');
    function tick(){
      if(animation!==a)return;
      a.t=Math.min(1,(performance.now()-start)/duration);
      a.draw(a.t);
      if(a.t<1)a.frame=requestAnimationFrame(tick);else pause();
    }
    tick();
  }
  function action(el){
    const [key,value]=el.dataset.do.split(':');
    switch(key){
      case 'explore':
        stop();
        browse=s?.tab||browse;
        show('Explore on your own','<div id="explore-list"></div>');
        directory($('explore-list'));
        return;
      case 'browse':{
        browse=value;
        const host=el.closest('#directory,#explore-list');
        directory(host);
        if(host.id==='explore-list'&&$('directory'))directory();
        host.querySelector('[aria-pressed=true]').focus({preventScroll:true});
        return;
      }
      case 'convention':stop();convention();return;
      case 'side':
        dialog.close();
        Algebra.setSide(value);
        try{localStorage.setItem('iso-side',value)}catch{}
        $('tools').querySelector('[data-do="convention"]').innerHTML=direction()+icon('down',15);
        if(s)render(false);
        else if(location.hash.startsWith('#compare'))route();
        else home();
        return;
      case 'home':
        if(location.hash==='#home')route();
        else location.hash='home';
        return;
      case 'examples':stop();showExamples();return;
      case 'moreAssignments':moreAssignments();return;
      case 'guide':stop();guide();return;
      case 'close':dialog.close();return;
      case 'zoom':stop();enlarge(el);return;
      case 'example':dialog.close();navigate('example/'+value);return;
      case 'tab':{
        if(value===s.tab)return;
        const kernel=s.tab==='correspondence'&&value==='maps'?s.n:
          s.tab==='maps'&&value==='correspondence'?ctx.F.N?.id:undefined;
        navigate('group/'+value+'/'+s.key+(kernel==null?'':'/'+kernel),{resume:true});
        return;
      }
      case 'overlay':{
        s[value]=!s[value];
        if(value==='colorCosets'&&animation){
          const {t,frame}=animation,expanded=$('stage').classList.contains('movie-mode');
          render();
          if(expanded)movie();else animate();
          pause();animation.t=t;animation.draw(t);
          if(frame)play();
          return;
        }
        break;
      }
      case 'view':s.view=value;break;
      case 'normal':change('n',value);return;
      case 'images':{
        dialog.close();s.images=value.split(',').map(Number);
        const F=hom(ctx.G,ctx.H,s.images);
        s.y=F.embed[1]??0;s.sub=F.N.id;s.direction='forward';break;
      }
      case 'pick':s.pick=value;break;
      case 'fit':s.fit=!s.fit;break;
      case 'notation':s.additive=!s.additive;break;
      case 'types':s.types=!s.types;break;
      case 'swap':[s.a,s.b]=[s.b,s.a];s.match=null;break;
      case 'reset':if(location.hash.startsWith('#group/'))route();else go(preset(s.start));return;
      case 'expand':stop();if(document.fullscreenElement)document.exitFullscreen();else $('paper').requestFullscreen();return;
      case 'movie':movie();return;
      case 'seek':pause();animation.t=+value;animation.draw(animation.t);return;
      case 'animate':animate();return;
      case 'pause':if(animation.frame)pause();else play();return;
      case 'begin':pause();animation.t=0;animation.draw(0);return;
      case 'finish':stop();return;
    }
    render();
  }
  document.addEventListener('change',e=>{if(e.target.matches('#controls select'))change(e.target.id,e.target.value)});
  document.addEventListener('input',e=>{
    if(e.target.id==='progress'&&animation){pause();animation.t=+e.target.value/1000;animation.draw(animation.t)}
  });
  document.addEventListener('click',e=>{
    const el=e.target.closest('[data-do],[data-hit]');
    if(!el){if(e.target===dialog)dialog.close();return}
    if(el.dataset.do)action(el);
    else{
      const zoom=el.closest('.zoomview');
      const key=el.dataset.hit;
      if(zoom){
        const panes=[...$('stage').querySelectorAll('.mag')];
        const idx=panes.findIndex(btn=>btn.closest('section').querySelector('[data-hit="'+key+'"]')&&btn.closest('section').querySelector('h3').innerHTML===$('dialog-title').innerHTML);
        const pos=[zoom.scrollLeft,zoom.scrollTop];
        pick(key);
        const newBtn=$('stage').querySelectorAll('.mag')[idx];
        if(newBtn){enlarge(newBtn);dialog.querySelector('.zoomview').scrollTo(...pos)}
        else dialog.close();
      }else pick(key);
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!dialog.open){stop();return}
    if((e.key==='Enter'||e.key===' ')&&e.target.matches('g[data-hit]')){
      e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));
    }
  });
  window.addEventListener('resize',()=>{if(animation&&!$('stage').classList.contains('movie-mode'))stop()});
  let browse='diamonds';
  const statements=[
    'Every <strong>homomorphic image</strong> is isomorphic to a quotient, '+m('G/N')+'.',
    'Characterizes <strong>subgroups</strong> of the quotient group '+m('G/N')+'.',
    'Characterizes <strong>quotients</strong> of the quotient group '+m('G/N')+'.',
    'When a subgroup normalizes another, two intervals give <strong>isomorphic subquotients</strong>.'
  ];
  const formulas=['G/Ker φ ≅ Im φ','N ≤ H ≤ G ↔ H/N ≤ G/N','(G/N)/(H/N) ≅ G/H','A/(A ∩ B) ≅ AB/B'];
  dialog.addEventListener('close',()=>{
    if(!dialog.open)$('explore-list')?.remove();
    highlightSection();
  });
  dialog.addEventListener('click',e=>{
    const link=e.target.closest('#explore-list a');
    if(link&&link.hash===location.hash)dialog.close();
  });
  function directory(host=$('directory')){
    const orders=[...new Set(Object.values(sizes))];
    const filters=Object.entries(tabs).map(([key,name])=>button('browse:'+key,name,'','',browse===key)).join('');
    const rows=orders.map(n=>{
      const links=Object.keys(names).filter(k=>sizes[k]===n&&k!=='Z2x6').map(k=>
        '<a href="#group/'+browse+'/'+k+'">'+m(exploreName(k))+'</a>').join('');
      return links?'<div><small>Order '+n+'</small>'+links+'</div>':'';
    }).join('');
    const heading=host.id==='directory'?'<h2>Explore on your own</h2>':'';
    host.innerHTML='<div class="directory-head">'+heading+'<div class="switch">'+filters+'</div></div>'+
      '<p>Choose a theorem, then select a group '+m('G')+'.</p><div class="group-list">'+rows+'</div>';
  }
  const remainingExamples=key=>exampleIds(key).filter(j=>!starters[key].includes(j));
  const expanded=new Set();
  const exampleLink=j=>`<a class="starter" href="#example/${j}">${exampleContent(j)}</a>`;
  function home(){
    const cards=Object.entries(tabs).map(([key,title],i)=>{
      const featured=key==='maps'?1:defaults[key];
      const links=starters[key].map(exampleLink).join('');
      const remaining=remainingExamples(key);
      const more=`<details class="more-examples" data-tab="${key}" ${expanded.has(key)?'open':''}>
        <summary>More <small>(${remaining.length})</small></summary></details>`;
      return `<section><a class="theorem-link" href="#example/${featured}"><h2>${i+1}. ${title} theorem</h2>${m(formulas[i])}</a>
        <p><em>${statements[i]}</em></p>
        <a class="main-preview" href="#example/${featured}" aria-label="Explore ${examples[featured][3]}">${Draw.overview(preset(featured))}</a>
        <h3>Starter examples</h3>${links}${more}</section>`;
    }).join('');
    $('landing').innerHTML='<div class="starters">'+cards+'</div><section id="directory"></section>';
    for(const list of $('landing').querySelectorAll('.more-examples')){
      const key=list.dataset.tab;
      const update=()=>{
        if(!list.isConnected)return;
        if(!list.open){expanded.delete(key);return}
        expanded.add(key);
        if(list.childElementCount===1)list.insertAdjacentHTML('beforeend',
          remainingExamples(key).map(exampleLink).join(''));
      };
      list.addEventListener('toggle',update);
      if(list.open)update();
    }
    directory();
  }
  function highlightSection(){
    const kind=location.hash.slice(1).split('/')[0];
    const section=dialog.open&&$('explore-list')?'explore':
      dialog.open&&dialog.querySelector('.gallery')?'examples':
      kind==='compare'?'compare':!s?'home':
      kind==='example'||kind==='examples'?'examples':'explore';
    for(const item of $('tools').querySelectorAll(':scope > button, :scope > a')){
      if((item.dataset.do||'compare')===section)item.setAttribute('aria-current','page');
      else item.removeAttribute('aria-current');
    }
  }
  function navigate(path,options){
    if(location.hash!=='#'+path)history.pushState(null,'','#'+path);
    route(options);
  }
  function route({resume=false}={}){
    stop();
    dialog.close();
    if(document.fullscreenElement)document.exitFullscreen();
    if(s)states[s.tab]=s;
    const [kind,id,key,kernel]=location.hash.slice(1).split('/');
    document.title=kind==='compare'?'Compare Examples · Isomorphism theorems':'Isomorphism theorems · Visual Algebra';
    const valid=Object.hasOwn(tabs,id);
    let next;
    if(kind==='example'&&/^\d+$/.test(id)&&examples[+id])next=preset(+id);
    if(kind==='theorem'&&valid)next=states[id]||preset(defaults[id]);
    if(kind==='examples'&&valid)next=preset(defaults[id]);
    const N=kind==='group'&&Object.hasOwn(names,key)&&/^\d+$/.test(kernel)?group(key).subs[+kernel]:null;
    if(id==='maps'&&N?.normal){
      next={...preset(defaults.maps),key,...Algebra.projection(group(key),N),sub:N.id,direction:'forward'};
      next.y=group(next.to).size>1?1:0;
    }
    if(!next&&kind==='group'&&valid&&resume&&states[id]?.key===key)next=states[id];
    if(!next&&kind==='group'&&valid&&Object.hasOwn(names,key)){
      next=preset(defaults[id]);
      next.key=key;
      // If the directory's default target would give only the trivial
      // homomorphism, open a nontrivial quotient when one is available.
      // Explicit changes in the two pickers always keep the other group.
      if(id==='maps'){
        const G=group(key);
        if(!G.normals.some(N=>[2,4].includes(G.size/N.size)&&['C_2','V_4'].includes(quotient(G,N).type))){
          const n=G.normals.find(N=>N!==G.whole&&N!==G.one);
          next.to=n?Algebra.keyForType(quotient(G,n).type)||key:key;
        }
      }
      s=next;
      initGroup();
    }
    if(id==='correspondence'&&N?.normal&&next.n!==N.id){
      s=next;
      s.n=N.id;
      initChain(true);
    }
    const ex=next&&kind==='example'&&examples[+id];
    showExample(ex&&m(ex[3]),ex&&ex[5]+Comparisons.related(+id));
    if(next)$('landing').innerHTML='';
    else $('stage').innerHTML='';
    $('landing').hidden=!!next;
    $('explorer').hidden=!next;
    $('theorems').hidden=!next;
    $('tools').innerHTML=homeButton()+
      button('explore',icon('explore')+'Explore','outline')+
      button('examples',icon('book')+'Examples','outline')+
      '<a class="compare-home outline" href="#compare">'+icon('swap')+'Compare</a>'+
      '<div class="guide-tools">'+button('convention',direction()+icon('down',15),'outline')+
      button('guide',icon('help')+'How to use','quiet')+'</div>';
    s=next;
    if(s){render(false);if(kind==='examples')showExamples()}
    else if(kind==='compare'){
      Comparisons.render($('landing'),id,examples,preset);
    }else{
      home();
    }
    highlightSection();
    window.scrollTo(0,0);
  }
  window.addEventListener('hashchange',route);
  route();
  document.fonts.ready.then(()=>{if(s&&!animation)render(false)});
})();
