// Os 5 irmãos quando eram crianças (desenhados no mesmo traço dos primos, a partir da foto antiga).
const IRMAOS=(()=>{
 const PRETO='#17110e';
 const roda=(el,l,r)=>l.map(([x,y])=>el(x,y,r)).join('');
 // cabelo curto e cheio dos meninos
 const curto=({L,R,g,el,p,linha,luz,fio})=>['',g(fio,p(`M${L-1} 102C${L-9} 54 ${L+6} 34 ${L+24} 34C${L+36} 22 ${R-36} 22 ${R-22} 34C${R-4} 34 ${R+9} 56 ${R+1} 102L${R-4} 84C${R-8} 68 ${R-18} 66 ${R-28} 68C112 62 100 70 88 66C${L+22} 64 ${L+8} 70 ${L+5} 84Z`))
   +luz([[L+20,50],[L+36,41],[L+52,40],[108,42],[124,50],[R-14,62],[L+12,64]].map(([x,y])=>linha(`M${x} ${y}q6-6 13-2`,'#5a463a',2.6,.8)).join(''))];
 const cacheadinho=({L,R,g,el,p,linha,luz,fio})=>{const topo=[[100,56],[80,54],[120,54],[100,46],[L+6,66],[L+14,50],[L+28,40],[L+44,34],[100,33],[116,35],[R-26,42],[R-13,52],[R-6,68],[L+2,82],[R-2,82],[L+30,56],[100,50],[R-30,56]];
  return['',g(fio,roda(el,topo,11)+p(`M${L} 96C${L-2} 50 ${R+2} 50 ${R} 96C${R-6} 70 ${L+6} 70 ${L} 96Z`))+luz(topo.map(([x,y])=>linha(`M${x-4} ${y+1}a4.5 4.5 0 1 1 6 4`,'#6a5142',2,.85)).join(''))]};
 // franja de lado, comum às meninas
 const franja=({L,R,g,p,fio})=>g(fio,p(`M${L-2} 108C${L-10} 24 ${R+10} 24 ${R+2} 108C${R-2} 84 ${R-8} 70 ${R-18} 62C${100-6} 66 ${L+26} 70 ${L+12} 84C${L+5} 92 ${L+2} 98 ${L} 108Z`));
 const brilho=({L,R,linha,luz},cor='#5a463a')=>luz([`M104 46Q${L+14} 48 ${L+6} 82`,`M108 46Q${R-12} 48 ${R-3} 82`,`M100 54Q${L+26} 56 ${L+14} 72`].map(d=>linha(d,cor,2.6,.75)).join(''));
 // comprido e ondulado (Jô): abaixo dos ombros
 const ondulado=h=>{const{L,R,g,p,linha,luz,fio}=h;const lado=(x,s)=>p(`M${x} 80C${x+18*s} 104 ${x-2*s} 128 ${x+14*s} 150C${x+30*s} 174 ${x+4*s} 190 ${x+18*s} 214C${x+2*s} 224 ${x-12*s} 220 ${x-16*s} 208C${x-6*s} 190 ${x-24*s} 176 ${x-14*s} 150Z`);
  return[g(fio,lado(L+2,-1)+lado(R-2,1)+p(`M${L-2} 100C${L-8} 30 ${R+8} 30 ${R+2} 100L${R-2} 168L${R-20} 132L${L+20} 132L${L+2} 168Z`)),franja(h)+brilho(h)]};
 // volumoso com ondas (Sulinha)
 const volumoso=h=>{const{L,R,g,el,linha,luz,fio}=h;const m=[[L,70],[L-10,94],[L-14,120],[L-8,144],[L-12,166],[L+4,178],[R,70],[R+10,94],[R+14,120],[R+8,144],[R+12,166],[R-4,178],[L+16,52],[R-16,52],[100,44]];
  return[g(fio,m.map(([x,y],n)=>el(x,y,n>11?22:18)).join('')+el(100,96,h.R-96,46)),franja(h)+brilho(h)+luz(m.slice(0,12).map(([x,y])=>linha(`M${x-8} ${y-6}q12 6 4 16`,'#5a463a',2.4,.7)).join(''))]};
 // liso até os ombros (Josilene)
 const liso=h=>{const{L,R,g,p,linha,luz,fio}=h;
  return[g(fio,p(`M${L-4} 96C${L-10} 26 ${R+10} 26 ${R+4} 96C${R+6} 130 ${R+12} 156 ${R+8} 176Q${R-4} 184 ${R-16} 176L${R-24} 136L${L+24} 136L${L+16} 176Q${L+4} 184 ${L-8} 176C${L-12} 156 ${L-6} 130 ${L-4} 96Z`)),franja(h)+brilho(h)+luz([L-2,L+6,R-6,R+2].map(x=>linha(`M${x} 112v56`,'#4a3a30',1.8,.7)).join(''))]};

 const calcado=(g,p,luz,linha,cor)=>[[82,-1],[118,1]].map(([x,d])=>g(cor,p(`M${x-11} 372h22q4 4 ${5+d*6} 10q0 8-10 8h-16q-10 0-9-8q1-7 8-10Z`))+luz(linha(`M${x-16} 388h32`,'#fff',2.5,.7))).join('');
 const braco=(membro,pele,el,g,d,manga,cor,mx,my)=>membro(d,pele,15)+membro(manga,cor,21)+g(pele,el(mx,my,9.5));
 // meninos: polo listrada e calça
 const polo=(base,listras,gola,calca)=>({g,el,p,linha,luz,sombra,membro,pele})=>{
  const t='M72 168Q100 156 128 168L134 258Q100 268 66 258Z';
  let s=luz(el(100,388,58,8,'fill="#000" opacity=".15" stroke="none"'))+g(calca,p('M68 246h64l5 130h-26L100 288L89 376H63Z'))+sombra('M114 252h18l5 122h-11Z')+calcado(g,p,luz,linha,'#2b2f45')
   +g(pele,p('M89 146h22v22q-11 8-22 0Z'))+g(base,p(t))
   +luz('<clipPath id="tronco-'+base.slice(1)+'"><path d="'+t+'"/></clipPath><g clip-path="url(#tronco-'+base.slice(1)+')">'+listras.map(([y,a,c])=>`<rect x="60" y="${y}" width="80" height="${a}" fill="${c}" stroke="none"/>`).join('')+'</g>')+sombra('M120 170l8-1 6 88q-8 3-17 5q8-46 3-92Z',.16);
  s+=g(gola,p('M86 162L100 176L88 188L76 168Z')+p('M114 162L100 176L112 188L124 168Z'))+luz(linha('M100 178v26','#7a1f1f',2,.6)+el(100,188,2.2,2.2,'fill="#fff" stroke="none"')+el(100,199,2.2,2.2,'fill="#fff" stroke="none"'));
  s+=braco(membro,pele,el,g,'M74 178L58 218L56 256','M74 178L64 204',base,56,259)+braco(membro,pele,el,g,'M126 178L142 218L144 256','M126 178L136 204',base,144,259);
  return s};
 const babado=(p,linha,luz,d)=>luz(linha(d,'#000',2,.18));
 // meninas
 const vestidoJo=({g,el,p,linha,luz,sombra,membro,pele})=>{const cor='#f7dd7a';
  let s=luz(el(100,388,52,8,'fill="#000" opacity=".15" stroke="none"'))+membro('M88 300L85 376',pele,18)+membro('M112 300L115 376',pele,18)+calcado(g,p,luz,linha,'#e9b84a')
   +g(pele,p('M89 146h22v22q-11 8-22 0Z'))+g(cor,p('M78 168Q100 176 122 168L128 228L138 318Q100 330 62 318L72 228Z'))+sombra('M120 172l8 56 10 88q-8 4-16 5q6-76-2-149Z',.14)
   +g('#fbe9a0',p('M76 168q6 10 12 2q6 10 12 2q6 10 12 2q6 8 12-4v-6q-24 10-48 0Z'))+luz(linha('M86 196v112M100 200v116M114 196v112','#caa640',1.4,.45));
  // uma mão na cintura
  s+=braco(membro,pele,el,g,'M78 176L62 216L60 258','M78 176L68 198',cor,60,262)+braco(membro,pele,el,g,'M122 176L154 210L128 234','M122 176L138 192',cor,126,235);
  return s};
 const saiaBlusa=(cor,saia,flores,emCintura)=>({g,el,p,linha,luz,sombra,membro,pele})=>{
  let s=luz(el(100,388,52,8,'fill="#000" opacity=".15" stroke="none"'))+membro('M88 296L85 376',pele,19)+membro('M112 296L115 376',pele,19)+calcado(g,p,luz,linha,flores?'#3a2a32':'#2b2f45')
   +g(saia,p('M72 240h56l14 70q-42 14-84 0Z'))+g(pele,p('M89 146h22v22q-11 8-22 0Z'))+g(cor,p('M76 168Q100 176 124 168L132 248q-8 10-16 2q-8 10-16 2q-8 10-16 2q-8 8-16-6Z'))
   +sombra('M120 172l6 2 6 74q-7 4-14 4q6-38 2-80Z',.16)+luz(linha('M76 171q6 8 12 1q6 8 12 1q6 8 12 1q6 8 12-3','#000',2,.22)+linha('M74 244q26 10 52 0','#000',2,.25));
  if(flores)s+=luz([[104,190],[117,198],[104,205],[116,213]].map(([x,y])=>[0,72,144,216,288].map(a=>el(x+3.4*Math.cos(a*Math.PI/180),y+3.4*Math.sin(a*Math.PI/180),2.7,2.7,'fill="#141018" stroke="none"')).join('')+el(x,y,1.8,1.8,'fill="#5a4a55" stroke="none"')).join(''));
  s+=emCintura?braco(membro,pele,el,g,'M78 176L50 210L72 240','M78 176L63 192',cor,73,241):braco(membro,pele,el,g,'M78 176L64 216L70 254','M78 176L70 198',cor,70,258);
  s+=braco(membro,pele,el,g,'M122 176L136 216L130 254','M122 176L130 198',cor,130,258);
  return s};

 const fechada=(d,cor='#a8434f',l=4.2)=>({linha})=>linha(d,cor,l);
 const base={iris:'#2c190d',fio:PRETO,tilt:0,blush:.28};
 return{
  jociel:{nome:'Jociel',alt:1.05,...base,pele:'#c99067',w:55,q:153,boca:'leve',tilt:2,cabelo:curto,bocaSvg:fechada('M86 136Q100 142 115 134'),
   corpo:polo('#d8343c',[[182,9,'#3fb8a8'],[194,8,'#f2c63c'],[208,14,'#3fb8a8'],[228,8,'#f2c63c'],[242,10,'#3fb8a8']],'#17566b','#26324a')},
  zezim:{nome:'Zezim',alt:1.08,...base,pele:'#c38a62',w:47,q:160,boca:'leve',cabelo:cacheadinho,sobr:[87,86,88],bocaSvg:fechada('M88 138Q100 136 112 138'),
   corpo:polo('#ee7a2a',[[186,12,'#17566b'],[199,6,'#f6cf3a'],[214,14,'#17566b'],[232,6,'#f6cf3a'],[244,8,'#17566b']],'#c7342f','#3a3f4d')},
  jo:{nome:'Jô',alt:.98,...base,pele:'#cf9a72',w:48,q:154,boca:'meigo',tilt:-3,cilios:1,blush:.36,cabelo:h=>{const[a,f]=ondulado(h);const x=h.R-2,y=104;
    return[a,f+h.luz([0,60,120,180,240,300].map(g=>h.el(x+7*Math.cos(g*Math.PI/180),y+7*Math.sin(g*Math.PI/180),5.5,5.5,'fill="#fff" stroke="#ddd6c8" stroke-width="1"')).join('')+h.el(x,y,3.6,3.6,'fill="#ffd54a" stroke="none"'))]},
   bocaSvg:fechada('M86 134Q100 144 114 134'),corpo:vestidoJo},
  sulinha:{nome:'Sulinha',alt:.88,...base,pele:'#eac0a0',w:55,q:150,boca:'sapeca',tilt:6,cilios:1,blush:.6,cabelo:volumoso,
   bocaSvg:({linha,p})=>linha('M84 133Q102 147 119 129','#a8434f',4.2)+linha('M117 126q4 2 4 7','#a8434f',2.4),corpo:saiaBlusa('#b3275c','#9c1f4e',true,true)},
  josilene:{nome:'Josilene',alt:.74,...base,pele:'#efc9ac',w:50,q:148,boca:'nene',olho:1.14,cilios:1,blush:.45,cabelo:liso,sobr:[84,86,91],
   bocaSvg:({p,linha})=>p('M90 141Q100 131 110 141Q100 137 90 141Z','fill="#c4646c" stroke="#a8434f" stroke-width="2.6" stroke-linejoin="round"'),corpo:saiaBlusa('#1fa8b4','#2f4a7a',false,false)}
 };
})();
const irmaoFig=(id,o={})=>FIG.figura(-1,{perfil:IRMAOS[id],colorida:true,...o});
// em pé, com os pés em (x,y); h é a altura de uma criança de estatura média
const irmaoEm=(id,x,y,h,o={})=>`<g transform="translate(${x} ${y}) scale(${h/390*IRMAOS[id].alt}) translate(-100 -390)">${irmaoFig(id,o)}</g>`;
