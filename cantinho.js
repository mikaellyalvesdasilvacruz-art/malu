// O Cantinho do Vovô João: sempre aberto, sem derrota, sem tempo e sem pontos.
let visitante=null; // quem está visitando (índice em NOMES); começa pela criança do jogo
(()=>{const s=document.createElement('style');s.textContent=`
.cantinho-botao{display:flex;align-items:center;gap:10px;justify-content:center;width:100%;margin:10px 0;padding:10px;background:#ffefc2;border:4px solid #f2b33a}
.cantinho-botao svg{width:62px;height:66px;flex:0 0 auto}
.cena-vovo{position:relative;border-radius:22px;overflow:hidden;box-shadow:0 6px 16px rgba(0,0,0,.14)}
.cena-vovo>svg{display:block;width:100%;height:auto}
.balao{position:absolute;left:50%;top:10px;transform:translateX(-50%);background:#fff;border:3px solid #f2b33a;border-radius:18px;padding:8px 14px;font-weight:800;font-size:1.15rem;color:#5a3418;white-space:nowrap;animation:balao .35s ease-out}
.balao::after{content:'';position:absolute;left:50%;bottom:-11px;margin-left:-8px;border:8px solid transparent;border-top-color:#f2b33a;border-bottom:0}
.balao[hidden]{display:none}
@keyframes balao{from{transform:translateX(-50%) scale(.6);opacity:0}}
.visitas{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:10px 0}
.visitas button{padding:4px;width:78px}
.visitas svg{display:block;width:100%;height:58px}
.visitas button.marcado{outline:4px solid #f2a100;background:#fff3cf}
.visitas button.subiu{opacity:.45}
.escalador{transition:transform .7s cubic-bezier(.3,1.5,.5,1)}
.sacode{animation:cocegas .22s linear infinite}
@keyframes cocegas{25%{transform:translate(-3px,2px)}75%{transform:translate(3px,-2px)}}
.vv-riso,.vv-fechado{opacity:0;transition:opacity .25s}
.vv-rindo .vv-riso{opacity:1}
.vv-pisca .vv-fechado{opacity:1;transition:none}
.vv-cabeca{transform-origin:262px 235px;animation:vvinclina 11s ease-in-out infinite}
.vv-tronco{transform-origin:262px 640px;animation:vvrespira 4.6s ease-in-out infinite}
@keyframes vvinclina{0%,20%,100%{transform:rotate(0)}35%,55%{transform:rotate(3deg)}70%,85%{transform:rotate(-2deg)}}
@keyframes vvrespira{50%{transform:scale(1.012,1.006) translateY(-3px)}}
.coracao{animation:subir 2.2s ease-out forwards;font-size:26px}
@keyframes subir{from{opacity:0;transform:translateY(30px)}20%{opacity:1}to{opacity:0;transform:translateY(-150px)}}
.aperta{animation:aperta 1.1s ease-in-out 3;transform-origin:50% 100%}
@keyframes aperta{50%{transform:scale(1.035) rotate(-1.5deg)}}
`;document.head.appendChild(s)})();

const falaDoVovo=(texto)=>{const b=$('.balao');if(!b)return;b.hidden=!texto;b.textContent=texto||'';b.style.animation='none';void b.offsetWidth;b.style.animation=''};
const carinho=i=>i===6?FALAS_VOVO.paraLiz:FALAS_VOVO.paraTodos;
// uma criança com os pés em (x,y) e altura h
const crianca_em=(i,h,humor)=>`<g transform="scale(${h/390}) translate(-100 -390)">${FIG.figura(i,{colorida:true,humor})}</g>`;
const carinhaDe=i=>`<svg viewBox="15 15 170 175">${FIG.figura(i,{soCabeca:true})}</svg>`;
const carinhaVovo=()=>VOVO.rosto();
const botaoCantinho=()=>`<button class="cantinho-botao" onclick="tom([523,659,784]);cantinho()">${carinhaVovo()}<span class="p">Cantinho do Vovô João</span></button>`;

// ---------- o quintal ----------
const sofa=(x,y,l)=>`<g transform="translate(${x} ${y})"><rect x="0" y="0" width="${l}" height="74" rx="22" fill="#4f8fa8"/><rect x="-14" y="44" width="40" height="62" rx="18" fill="#3f7890"/><rect x="${l-26}" y="44" width="40" height="62" rx="18" fill="#3f7890"/><rect x="14" y="60" width="${l-28}" height="34" rx="12" fill="#62a5bd"/><rect x="6" y="88" width="${l-12}" height="20" rx="8" fill="#3f7890"/></g>`;
function quintal(){
 let s=`<rect width="360" height="440" fill="#bfe6fb"/><circle cx="312" cy="46" r="30" fill="#ffd94a"/><circle cx="312" cy="46" r="42" fill="#ffd94a" opacity=".3"/>
  <path d="M0 262Q120 236 360 262V440H0Z" fill="#8fd069"/><path d="M0 330Q180 306 360 334V440H0Z" fill="#7cc257"/>`;
 // casa com varanda
 s+=`<rect x="0" y="130" width="190" height="190" fill="#ffd9a0"/><path d="M-20 138L86 70L206 138Z" fill="#c8584a"/><rect x="18" y="168" width="52" height="54" rx="6" fill="#8fd0ee" stroke="#fff" stroke-width="6"/><path d="M44 168v54M18 195h52" stroke="#fff" stroke-width="4"/><rect x="0" y="318" width="190" height="14" fill="#b98255"/>`;
 // árvore com balanço
 s+=`<path d="M292 330q6-90-2-150h28q-8 70 2 150Z" fill="#8a5a33"/><path d="M296 196q-40-4-70 6" stroke="#8a5a33" stroke-width="12" fill="none" stroke-linecap="round"/><g fill="#4fa64a"><circle cx="300" cy="140" r="52"/><circle cx="254" cy="166" r="34"/><circle cx="346" cy="170" r="38"/><circle cx="330" cy="112" r="34"/></g><g fill="#e8508f"><circle cx="276" cy="130" r="5"/><circle cx="330" cy="152" r="5"/><circle cx="310" cy="106" r="5"/></g>
  <g class="balanco"><path d="M226 202v90M258 200v92" stroke="#a9824f" stroke-width="4"/><rect x="218" y="288" width="48" height="12" rx="4" fill="#c8584a"/><animateTransform attributeName="transform" type="rotate" values="-5 242 200;5 242 200;-5 242 200" dur="3s" repeatCount="indefinite"/></g>`;
 // banco e flores
 s+=`<g transform="translate(262 344)"><rect x="0" y="0" width="86" height="12" rx="4" fill="#b97a45"/><rect x="0" y="20" width="86" height="12" rx="4" fill="#b97a45"/><path d="M10 30v28M76 30v28M10 0v20M76 0v20" stroke="#7d4f2a" stroke-width="7"/></g>`;
 s+=[[22,398],[56,420],[300,425],[338,410],[210,420]].map(([x,y])=>`<g transform="translate(${x} ${y})"><circle r="6" fill="#fff"/><circle r="2.6" fill="#ffc400"/></g>`).join('');
 return s;
}
const NASVISITAS=()=>`<p class="p">Quem veio visitar o vovô?</p><div class="visitas">${NOMES.map((n,i)=>`<button data-v="${i}" class="${i===visitante?'marcado':''}">${carinhaDe(i)}<span class="p">${n}</span></button>`).join('')}</div>`;

function cantinho(){
 pedido=null;if(visitante===null)visitante=EU;
 mostrar('Cantinho do Vovô João. Escolha uma brincadeira!',`<h1>🏡 Cantinho do Vovô João</h1>
  <div class="cena-vovo"><div class="balao"></div><svg viewBox="0 0 360 440" role="img" aria-label="O vovô João no quintal">${quintal()}${vovoPe(112,418,.25)}<g id="visita"></g></svg></div>
  ${NASVISITAS()}
  <div class="grade">${[['abraco','🤗','Abraço do Vovô'],['montanha','⛰️','Montanha do Vovô'],['colchao','🛏️','Pula no colchão'],['rolima','🛒','Carrinho de rolimã'],['lavacarro','🧽','Lava-carro'],['obra','👷','Ajudante de obra'],['passado','📔','Quando a mamãe e o papai eram crianças'],['casa-arvore','🌳','Casinha na árvore'],['piq','🧺',faltamSabores(visitante)?`Piquenique: faltam ${faltamSabores(visitante)} mimos`:'Piquenique no quintal']].map(([id,e,n])=>`<button id="${id}"><span class="g">${e}</span><span class="p">${n}</span></button>`).join('')}</div>
  <div class="grade"><button id="foto-arthur"><span class="g">📷</span><span class="p">${localStorage.getItem('foto-arthur')?'Tirar a foto do Arthur':'Foto do Arthur (fica só neste celular)'}</span></button></div>
  <input type="file" id="foto-arthur-arq" accept="image/png,image/webp" hidden><p class="aviso"></p>`);
 $('#foto-arthur').onclick=()=>{if(localStorage.getItem('foto-arthur')){localStorage.removeItem('foto-arthur');cantinho()}else $('#foto-arthur-arq').click()};
 $('#foto-arthur-arq').onchange=e=>guardaFotoArthur(e.target.files[0]);
 const poeVisita=()=>{$('#visita').innerHTML=`<g transform="translate(232 ${visitante===6?428:424})"><g>${crianca_em(visitante,visitante===6?160:190,'')}</g></g>`};
 poeVisita();falaDoVovo(FALAS_VOVO.chegada);
 tela.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{visitante=+b.dataset.v;tela.querySelectorAll('[data-v]').forEach(x=>x.classList.toggle('marcado',x===b));poeVisita();tom([659,784]);falaDoVovo(visitante===6?FALAS_VOVO.paraLiz:FALAS_VOVO.chegada);const f=faltamSabores(visitante);$('#piq .p').textContent=f?`Piquenique: faltam ${f} mimos`:'Piquenique no quintal'});
 $('#abraco').onclick=abraco;
 $('#montanha').onclick=montanha;$('#colchao').onclick=colchao;$('#rolima').onclick=rolima;$('#lavacarro').onclick=lavacarro; $('#obra').onclick=obra;$('#passado').onclick=albumAntigo;$('#casa-arvore').onclick=casaNaArvore;$('#piq').onclick=()=>faltamSabores(visitante)?cesta():piquenique();
 enfeitaQuintal();
}

// A foto recortada do Arthur: nunca vai para a internet, fica guardada neste celular (vale para os quatro jogos)
function guardaFotoArthur(arq){
 if(!arq)return;const url=URL.createObjectURL(arq),img=new Image();
 img.onload=()=>{URL.revokeObjectURL(url);const k=Math.min(1,720/img.height),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
  const g=c.getContext('2d');g.drawImage(img,0,0,c.width,c.height);
  if(g.getImageData(0,0,1,1).data[3]>20){aviso('Escolha o arquivo recortado, sem o fundo');return}
  try{localStorage.setItem('foto-arthur',c.toDataURL('image/webp',.9))}catch(e){aviso('Não deu para guardar a foto');return}
  visitante=5;cantinho()};
 img.onerror=()=>{URL.revokeObjectURL(url);aviso('Não consegui abrir essa imagem')};img.src=url;
}

// ---------- abraço ----------
function abraco(){
 pedido=null;const i=visitante??EU,bebe=i===6;
 mostrar('Abraço do vovô!',`<h1>🤗 Abraço do Vovô</h1>
  <div class="cena-vovo"><div class="balao"></div><svg viewBox="0 -150 520 1130" role="img" aria-label="O vovô João abraçando ${NOMES[i]}">
   <rect x="0" y="-150" width="520" height="1130" fill="#ffe8d2"/><rect x="0" y="800" width="520" height="180" fill="#e8bd92"/>
   <g class="aperta">${VOVO.abracando(`<g transform="translate(262 ${bebe?700:790})">${crianca_em(i,bebe?500:440,'feliz')}</g>`)}</g>
   ${Array.from({length:14},(_,k)=>`<text class="coracao" x="${40+(k*131)%440}" y="${330+(k*97)%480}" style="animation-delay:${(k%7)*.22}s;font-size:44px">${['❤️','💛','🧡','💖'][k%4]}</text>`).join('')}
  </svg></div>
  <div class="grade"><button id="denovo"><span class="g">🤗</span><span class="p">Outro abraço</span></button><button id="voltar"><span class="g">🏡</span><span class="p">Voltar</span></button></div>`);
 falaDoVovo(carinho(i));tom([523,659,784,1047]);
 $('#denovo').onclick=abraco;$('#voltar').onclick=cantinho;
}

// ---------- Montanha do Vovô ----------
// criança montada: o tronco é o mesmo desenho dela; as pernas são dobradas para o jeito de sentar. Origem no quadril.
let nMonta=0;
function monta(i,h,jeito){
 const k=h/390,id='mt'+(++nMonta),pele=FIG.D[i].pele,calca={1:'#4a78ac',2:'#1d2f66',4:'#4f7fb4',5:'#b7a27e',6:'#e886c8'}[i],longa=[1,2,4].includes(i),saia=[0,3].includes(i);
 const pe=i===5?'#e8e8ee':[0,2,3].includes(i)?pele:'#2b2f45';
 // pernas numa curva suave (sem joelho marcado): quadril, meio e pé
 const J={pescoco:[[108,168],[122,262],[82,338]],braco:[[15,4],[34,52],[24,108]],perna:[[15,4],[54,34],[30,86]],tronco:[[15,4],[36,48],[30,104]],rolima:[[15,4],[46,4],[40,58]]}[jeito];
 const perna=s=>{const[a,b,d]=J.map(([x,y])=>[100+s*x,262+y]),meio=[(a[0]+2*b[0]+d[0])/4,(a[1]+2*b[1]+d[1])/4],traco=(caminho,cor,l)=>`<path d="${caminho}" stroke="${cor}" stroke-width="${l}" stroke-linecap="round" fill="none"/>`;
  return traco(`M${a}Q${b} ${d}`,longa?calca:pele,25)+(calca&&!longa?traco(`M${a}Q${[(a[0]+b[0])/2,(a[1]+b[1])/2]} ${meio}`,calca,25):'')+`<ellipse cx="${d[0]+s*2}" cy="${d[1]+6}" rx="13" ry="10" fill="${pe}"/>`};
 const g=s=>`<g transform="scale(${k}) translate(-100 -262)">${s}</g>`;
 const corte=saia?280:266;
 return{tronco:g(`<clipPath id="${id}"><rect x="-80" y="-120" width="360" height="${corte+120}"/></clipPath><g clip-path="url(#${id})">${FIG.figura(i,{colorida:true,humor:'feliz',semFoto:1})}</g>`),pernas:g(perna(-1)+perna(1))};
}
// cada criança tem o seu lugar no vovô em pé (índice em NOMES): x e y do quadril (ou dos pés), altura e jeito de se segurar
const LUGARES={0:{n:'braço',x:280,y:214,h:120,j:'braco'},2:{n:'ombro',x:126,y:142,h:104,j:'braco'},5:{n:'ombro',x:234,y:142,h:104,j:'braco'},
 1:{n:'braço',x:80,y:214,h:120,j:'braco'},3:{n:'perna',x:138,y:458,h:150,j:'agarra',lado:1},4:{n:'perna',x:222,y:458,h:150,j:'agarra',lado:-1}};
// de pé no chão, abraçando a perna do vovô (lado: para onde está a perna)
function agarra(i,h,lado){
 const manga={3:'#f0a3d6',4:'#6fa393'}[i]||FIG.D[i].pele,pele=FIG.D[i].pele,k=h/390;
 const braco=(de,meio,ate)=>{const X=x=>100+lado*x,c=`M${X(de[0])} ${de[1]}Q${X(meio[0])} ${meio[1]} ${X(ate[0])} ${ate[1]}`,ombro=`M${X(de[0])} ${de[1]}Q${X((de[0]+meio[0])/2)} ${(de[1]+meio[1])/2} ${X((de[0]+2*meio[0]+ate[0])/4)} ${(de[1]+2*meio[1]+ate[1])/4}`;
  return `<path d="${c}" stroke="${pele}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="${ombro}" stroke="${manga}" stroke-width="19" fill="none" stroke-linecap="round"/><circle cx="${X(ate[0])}" cy="${ate[1]}" r="10" fill="${pele}"/>`};
 return `<g transform="scale(${k}) translate(-100 -390)">${FIG.figura(i,{colorida:true,humor:'feliz',semBracos:1})}${braco([-20,176],[10,262],[78,238])}${braco([22,174],[50,196],[86,196])}</g>`;
}
const COLO_DA_LIZ={n:'tronco',x:180,y:296,h:132,j:'chao'};
// o canguru que segura a Liz no tronco do vovô
const CANGURU='<path d="M-32 -151Q-20 -70 -30 -20M32 -151Q20 -70 30 -20" stroke="#4f8fa8" stroke-width="9" fill="none" stroke-linecap="round"/>',BOLSA='<path d="M-34 -28Q0 -16 34 -28Q32 8 0 10Q-32 8 -34 -28Z" fill="#4f8fa8"/><path d="M-34 -28Q0 -16 34 -28" stroke="#3f7890" stroke-width="5" fill="none"/>';
const ALMOFADAS=[[62,470,-24],[300,468,22],[130,488,14],[234,490,-16],[42,420,-70],[322,422,68],[180,492,-4]];
function montanha(){
 pedido=null;brincadeiraAtual='montanha';const primeira=visitante??EU;
 mostrar('Toque em uma criança para subir no vovô. Depois toque em cócegas!',`<h1>⛰️ Montanha do Vovô</h1>
  <div class="cena-vovo"><div class="balao"></div><svg viewBox="0 -80 360 580" role="img" aria-label="As crianças subindo no vovô João">
   <rect y="-80" width="360" height="580" fill="#fdebd3"/><path d="M0 420H360V500H0Z" fill="#d59a68"/><rect x="246" y="66" width="82" height="66" rx="8" fill="#bfe6fb" stroke="#fff" stroke-width="7"/><circle cx="304" cy="86" r="11" fill="#ffd94a"/>
   <ellipse cx="180" cy="470" rx="110" ry="14" fill="#000" opacity=".18"/><g id="atras"></g><g id="vovo"><g transform="translate(85.7 47) scale(.36)">${VOVO.aberto()}</g></g><g id="frente"></g>
   ${[[60,470,'#ff9ab8'],[150,482,'#ffd166'],[240,484,'#8fd3a8'],[312,468,'#b9a2f0']].map(([x,y,c])=>`<rect x="${x-42}" y="${y-18}" width="84" height="38" rx="18" fill="${c}"/>`).join('')}
   <g id="chao"></g>
  </svg></div>
  <div class="visitas" id="quem">${NOMES.map((n,i)=>`<button data-s="${i}">${carinhaDe(i)}<span class="p">${n}</span></button>`).join('')}</div>
  <button class="principal" id="cocegas" disabled>🤭 Cócegas!</button>${botaoCesta}
  <div class="grade" style="margin-top:10px"><button id="todos"><span class="g">👧👦</span><span class="p">Todos juntos</span></button><button id="voltar"><span class="g">🏡</span><span class="p">Voltar</span></button></div>`);
 const v=vez,NS='http://www.w3.org/2000/svg',subidos=new Map();let caiu=false,brincando=false;
 const depois=(ms,f)=>setTimeout(()=>{if(v===vez)f()},ms);
 const poe=(g,x,y,r=0)=>g.style.transform=`translate(${x}px,${y}px) rotate(${r}deg)`;
 const botao=i=>tela.querySelector(`[data-s="${i}"]`);
 function sobe(i){
  if(brincando)return;if(caiu)recomeca();
  if(subidos.has(i)){tom([784,988]);falaDoVovo(carinho(i));return}
  const lugar=i===6?COLO_DA_LIZ:LUGARES[i],m=lugar.j==='agarra'?{tronco:agarra(i,lugar.h,lugar.lado),pernas:''}:lugar.j==='chao'?{tronco:i===6?CANGURU+crianca_em(i,lugar.h,'feliz')+BOLSA:crianca_em(i,lugar.h,'feliz'),pernas:''}:monta(i,lugar.h,lugar.j);
  // no pescoço, o tronco fica atrás da cabeça do vovô e as pernas descem pela frente
  const peca=(pai,html)=>{const g=document.createElementNS(NS,'g');g.setAttribute('class','escalador');g.innerHTML=`<g>${html}</g>`;$(pai).appendChild(g);poe(g,lugar.x,lugar.y+300);g.getBoundingClientRect();poe(g,lugar.x,lugar.y);return g};
  const noPescoco=lugar.j==='pescoco',g=peca(noPescoco?'#atras':'#frente',noPescoco?m.tronco:m.tronco+m.pernas),extra=noPescoco?peca('#frente',m.pernas):null;
  subidos.set(i,{g,lugar,extra});botao(i).classList.add('subiu');$('#cocegas').disabled=false;
  tom([523+i*60,784+i*60]);falaDoVovo(carinho(i));
 }
 function recomeca(){
  $('#vovo .vovo').classList.remove('vv-rindo');
  subidos.forEach(({g,extra})=>{g.remove();extra?.remove()});subidos.clear();caiu=false;
  tela.querySelectorAll('[data-s]').forEach(b=>b.classList.remove('subiu'));$('#cocegas').disabled=true;$('#cocegas').textContent='🤭 Cócegas!';
 }
 tela.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>sobe(+b.dataset.s));
 $('#todos').onclick=()=>{if(brincando)return;recomeca();NOMES.forEach((_,i)=>depois(i*350,()=>sobe(i)))};
 $('#cocegas').onclick=()=>{
  if(caiu){recomeca();falaDoVovo(FALAS_VOVO.chegada);return}
  if(brincando||!subidos.size)return;brincando=true;falaDoVovo('');$('#cocegas').disabled=true;
  const vv=$('#vovo .vovo');vv.classList.add('vv-rindo');$('#vovo').classList.add('sacode');
  subidos.forEach(({g,extra})=>{g.firstChild.classList.add('sacode');extra?.firstChild.classList.add('sacode')});
  [0,180,360,540,720,900].forEach((t,k)=>depois(t,()=>tom([700+(k%2)*220])));
  depois(1500,()=>{
   let k=0;subidos.forEach(({g,lugar,extra},i)=>{extra?.remove();g.firstChild.classList.remove('sacode');g.firstChild.innerHTML=crianca_em(i,lugar.h,'feliz');$('#chao').appendChild(g);g.getBoundingClientRect();const[x,y,r]=ALMOFADAS[k++];poe(g,x,y,r)});
   $('#vovo').classList.remove('sacode');tom([392,330,523,784]);
   depois(900,()=>{caiu=true;brincando=false;falaDoVovo(FALAS_VOVO.outraVez);const c=$('#cocegas');c.disabled=false;c.textContent='🔁 Mais uma vez!';liberaCesta()});
  });
 };
 $('#voltar').onclick=cantinho;$('#cesta').onclick=cesta;
 falaDoVovo(FALAS_VOVO.chegada);
 depois(500,()=>sobe(primeira));
}
