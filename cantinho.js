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
  <div class="cena-vovo"><div class="balao"></div><svg viewBox="0 0 360 440" role="img" aria-label="O vovô João no quintal">${quintal()}${sofa(24,226,168)}<g transform="translate(40 135) scale(.25)">${VOVO.sentado()}</g><g id="visita"></g></svg></div>
  ${NASVISITAS()}
  <div class="grade"><button id="abraco"><span class="g">🤗</span><span class="p">Abraço do Vovô</span></button><button id="montanha"><span class="g">⛰️</span><span class="p">Montanha do Vovô</span></button></div>`);
 const poeVisita=()=>{$('#visita').innerHTML=`<g transform="translate(232 ${visitante===6?428:424})"><g>${crianca_em(visitante,visitante===6?160:190,'')}</g></g>`};
 poeVisita();falaDoVovo(FALAS_VOVO.chegada);
 tela.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{visitante=+b.dataset.v;tela.querySelectorAll('[data-v]').forEach(x=>x.classList.toggle('marcado',x===b));poeVisita();tom([659,784]);falaDoVovo(visitante===6?FALAS_VOVO.paraLiz:FALAS_VOVO.chegada)});
 $('#abraco').onclick=abraco;
 $('#montanha').onclick=montanha;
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
// lugares para subir: x e y dos pés, altura, atrás ou na frente do vovô
const LUGARES=[{n:'ombro',x:104,y:296,h:150,atras:1},{n:'ombro',x:256,y:296,h:150,atras:1},{n:'costas',x:140,y:150,h:135,atras:1},
 {n:'colo',x:134,y:398,h:125},{n:'colo',x:226,y:398,h:125},{n:'ao lado',x:50,y:448,h:165},{n:'ao lado',x:310,y:448,h:165}];
const COLO_DA_LIZ={x:180,y:378,h:140};
const ALMOFADAS=[[62,470,-24],[300,468,22],[130,488,14],[234,490,-16],[42,420,-70],[322,422,68],[180,492,-4]];
function montanha(){
 pedido=null;const primeira=visitante??EU;
 mostrar('Toque em uma criança para subir no vovô. Depois toque em cócegas!',`<h1>⛰️ Montanha do Vovô</h1>
  <div class="cena-vovo"><div class="balao"></div><svg viewBox="0 -40 360 540" role="img" aria-label="As crianças subindo no vovô João">
   <rect y="-40" width="360" height="540" fill="#fdebd3"/><path d="M0 420H360V500H0Z" fill="#d59a68"/><rect x="246" y="66" width="82" height="66" rx="8" fill="#bfe6fb" stroke="#fff" stroke-width="7"/><circle cx="304" cy="86" r="11" fill="#ffd94a"/>
   ${sofa(34,222,292).replace('translate(34 222)','translate(34 258) scale(1 1.5)')}
   <g id="atras"></g><g id="vovo"><g transform="translate(64.7 56) scale(.44)">${VOVO.sentado()}</g></g><g id="frente"></g>
   ${[[60,470,'#ff9ab8'],[150,482,'#ffd166'],[240,484,'#8fd3a8'],[312,468,'#b9a2f0']].map(([x,y,c])=>`<rect x="${x-42}" y="${y-18}" width="84" height="38" rx="18" fill="${c}"/>`).join('')}
   <g id="chao"></g>
  </svg></div>
  <div class="visitas" id="quem">${NOMES.map((n,i)=>`<button data-s="${i}">${carinhaDe(i)}<span class="p">${n}</span></button>`).join('')}</div>
  <button class="principal" id="cocegas" disabled>🤭 Cócegas!</button>
  <div class="grade" style="margin-top:10px"><button id="todos"><span class="g">👧👦</span><span class="p">Todos juntos</span></button><button id="voltar"><span class="g">🏡</span><span class="p">Voltar</span></button></div>`);
 const v=vez,NS='http://www.w3.org/2000/svg',subidos=new Map();let caiu=false,brincando=false;
 const depois=(ms,f)=>setTimeout(()=>{if(v===vez)f()},ms);
 const poe=(g,x,y,r=0)=>g.style.transform=`translate(${x}px,${y}px) rotate(${r}deg)`;
 const botao=i=>tela.querySelector(`[data-s="${i}"]`);
 function sobe(i){
  if(brincando)return;if(caiu)recomeca();
  if(subidos.has(i)){tom([784,988]);falaDoVovo(carinho(i));return}
  const usados=new Set([...subidos.values()].map(s=>s.lugar));
  const lugar=i===6?COLO_DA_LIZ:LUGARES.find(l=>!usados.has(l)),g=document.createElementNS(NS,'g');
  g.setAttribute('class','escalador');g.innerHTML=`<g>${crianca_em(i,lugar.h,'feliz')}</g>`;
  $(lugar.atras?'#atras':'#frente').appendChild(g);poe(g,lugar.x,560);g.getBoundingClientRect();poe(g,lugar.x,lugar.y);
  subidos.set(i,{g,lugar});botao(i).classList.add('subiu');$('#cocegas').disabled=false;
  tom([523+i*60,784+i*60]);falaDoVovo(carinho(i));
 }
 function recomeca(){
  $('#vovo .vovo').classList.remove('vv-rindo');
  subidos.forEach(({g})=>g.remove());subidos.clear();caiu=false;
  tela.querySelectorAll('[data-s]').forEach(b=>b.classList.remove('subiu'));$('#cocegas').disabled=true;$('#cocegas').textContent='🤭 Cócegas!';
 }
 tela.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>sobe(+b.dataset.s));
 $('#todos').onclick=()=>{if(brincando)return;recomeca();NOMES.forEach((_,i)=>depois(i*350,()=>sobe(i)))};
 $('#cocegas').onclick=()=>{
  if(caiu){recomeca();falaDoVovo(FALAS_VOVO.chegada);return}
  if(brincando||!subidos.size)return;brincando=true;falaDoVovo('');$('#cocegas').disabled=true;
  const vv=$('#vovo .vovo');vv.classList.add('vv-rindo');$('#vovo').classList.add('sacode');
  subidos.forEach(({g})=>g.firstChild.classList.add('sacode'));
  [0,180,360,540,720,900].forEach((t,k)=>depois(t,()=>tom([700+(k%2)*220])));
  depois(1500,()=>{
   let k=0;subidos.forEach(({g})=>{g.firstChild.classList.remove('sacode');$('#chao').appendChild(g);g.getBoundingClientRect();const[x,y,r]=ALMOFADAS[k++];poe(g,x,y,r)});
   $('#vovo').classList.remove('sacode');tom([392,330,523,784]);
   depois(900,()=>{caiu=true;brincando=false;falaDoVovo(FALAS_VOVO.outraVez);const c=$('#cocegas');c.disabled=false;c.textContent='🔁 Mais uma vez!'});
  });
 };
 $('#voltar').onclick=cantinho;
 falaDoVovo(FALAS_VOVO.chegada);
 depois(500,()=>sobe(primeira));
}
