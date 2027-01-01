// Brincadeiras do Cantinho e a Cesta do Vovô. Sem derrota, sem tempo e sem pontuação mínima.
const MIMOS={uva:['🍇','Uva','Pula mais alto'],morango:['🍓','Morango','Começa com um ponto de presente'],laranja:['🍊','Laranja','Corre mais rápido'],
 balinha:['🍬','Balinha','Ímã que puxa as estrelas'],pirulito:['🍭','Pirulito','Escudo colorido'],cookie:['🍪','Cookie','Estrelas em dobro por um tempo'],sorvete:['🍨','Sorvete','Obstáculos mais lentos']};
const FRUTAS=['uva','morango','laranja'];
const mochila=()=>dados.mochila||(dados.mochila={});
const mimo=()=>dados.mimo&&mochila()[dados.mimo]?dados.mimo:'';
// a fileira "mochila" dentro dos jogos: toca para usar, toca de novo para guardar
function barraMochila(area,servem){
 const tenho=servem.filter(k=>mochila()[k]);if(!tenho.length)return;
 const d=document.createElement('div');d.className='mochila';area.prepend(d);
 const pinta=()=>{d.innerHTML='<span>🎒</span>'+tenho.map(k=>`<button data-m="${k}" class="${mimo()===k?'marcado':''}" aria-label="${MIMOS[k][1]}">${MIMOS[k][0]}</button>`).join('')+`<small>${mimo()&&servem.includes(mimo())?MIMOS[mimo()][2]:'Mimo do vovô'}</small>`;
  d.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{dados.mimo=mimo()===b.dataset.m?'':b.dataset.m;salvar();tom([659,988]);pinta()})};
 pinta();
}
(()=>{const s=document.createElement('style');s.textContent=`
.mochila{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px;margin:4px 0}
.mochila button{font-size:1.5rem;padding:2px 6px}
.mochila button.marcado{outline:4px solid #f2a100;background:#fff3cf}
.mochila small{width:100%;text-align:center}
.cesta-grade{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}
.cesta-grade .g{font-size:2.4rem}
.pulo-g{transition:transform .38s cubic-bezier(.3,.7,.5,1)}
.giro{animation:giro .75s linear}
@keyframes giro{to{transform:rotate(360deg)}}
.palma-e{animation:palma-e .5s ease-in-out infinite}.palma-d{animation:palma-d .5s ease-in-out infinite}
@keyframes palma-e{50%{transform:translate(-46px,0)}}
@keyframes palma-d{50%{transform:translate(46px,0)}}
.brilho{animation:brilho .9s ease-out forwards}
@keyframes brilho{to{opacity:0;transform:translateY(-34px)}}
.balanca{animation:cocegas .18s linear 3}
.cai{animation:cai .7s ease-in infinite}
@keyframes cai{from{transform:translateY(-30px)}to{transform:translateY(40px);opacity:0}}
[data-toque]{cursor:pointer}
`;document.head.appendChild(s)})();

const svgEl=(pai,html,cls)=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g');if(cls)g.setAttribute('class',cls);g.innerHTML=html;pai.appendChild(g);return g};
const estrelinhas=(x,y,n=5)=>{const alvo=$('#efeitos');if(!alvo)return;for(let k=0;k<n;k++){const g=svgEl(alvo,`<text x="${x+(Math.random()*90-45)}" y="${y+(Math.random()*50-25)}" font-size="${14+sorte(14)}">${['⭐','✨','💛'][sorte(3)]}</text>`,'brilho');setTimeout(()=>g.remove(),900)}};
// o vovô de pé, com os pés em (x,y); braços: 'normal' ou 'palmas'
function vovoPe(x,y,s,bracos='normal'){
 const meio=(lado)=>`<g class="palma-${lado}"><g clip-path="url(#meio-${lado})"><image href="vovo/braco_abraco.webp" width="520" height="1230"/></g></g>`;
 const corpo=bracos==='palmas'?VOVO.abracando('').replace(/<image class="" href="vovo\/braco_abraco\.webp"[^>]*\/>/,`<clipPath id="meio-e"><rect width="262" height="1230"/></clipPath><clipPath id="meio-d"><rect x="262" width="258" height="1230"/></clipPath>${meio('e')}${meio('d')}`):VOVO.emPe({rindo:true});
 return `<g transform="translate(${x-262*s} ${y-1180*s}) scale(${s})">${corpo}</g>`;
}
const cabecaDe=i=>FIG.figura(i,{soCabeca:true});
const primosBotoes=(marcados)=>`<div class="visitas">${NOMES.map((n,i)=>`<button data-p="${i}" class="${marcados.has(i)?'marcado':''}">${carinhaDe(i)}<span class="p">${n}</span></button>`).join('')}</div>`;
const botoesFim=(extra='')=>`<div class="grade" style="margin-top:10px">${extra}<button id="voltar"><span class="g">🏡</span><span class="p">Voltar</span></button></div>`;
const liberaCesta=()=>{liberaLembranca();const b=$('#cesta');if(b&&b.hidden){b.hidden=false;tom([523,659,784,1047])}};
const botaoCesta='<button class="principal" id="cesta" hidden>🧺 Escolher um mimo da Cesta</button>';

// ---------- a Cesta do Vovô ----------
function cesta(){
 pedido=null;const i=visitante??EU,lista=i===6?FRUTAS:Object.keys(MIMOS);
 mostrar('Olha o que o vovô trouxe! Escolha um mimo.',`<h1>🧺 Cesta do Vovô</h1>
  <div class="cena-vovo"><div class="balao"></div><svg viewBox="0 0 360 300" role="img" aria-label="O vovô com a cesta"><rect width="360" height="300" fill="#ffe8d2"/><rect y="250" width="360" height="50" fill="#d59a68"/>${vovoPe(105,282,.22)}
   <g transform="translate(240 225)"><path d="M-70 -10h140l-18 60h-104Z" fill="#b97a45"/><path d="M-50 -8q50-80 100 0" fill="none" stroke="#8a5a33" stroke-width="9"/><path d="M-66 8h132M-60 28h120" stroke="#8a5a33" stroke-width="3"/>${lista.map((k,n)=>`<text x="${-56+(n%4)*36}" y="${-14-(n>3?22:0)}" font-size="30">${MIMOS[k][0]}</text>`).join('')}</g></svg></div>
  <div class="cesta-grade">${lista.map(k=>`<button data-m="${k}"><span class="g">${MIMOS[k][0]}</span><span class="p">${MIMOS[k][1]}</span><small>${MIMOS[k][2]}</small></button>`).join('')}</div><p class="p" id="falta" style="text-align:center"></p>${botoesFim()}`);
 falaDoVovo(FALAS_VOVO.cesta);
 tela.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{
  const k=b.dataset.m,antes=faltamSabores(i);mochila()[k]=1;dados.mimo=k;salvar();provou(i,k);marca();tom([523,784,1047]);
  tela.querySelectorAll('[data-m]').forEach(x=>x.disabled=true);
  falaDoVovo(carinho(i));avisoCesta(`${MIMOS[k][0]} ${MIMOS[k][1]} foi para a mochila!`);
  if(antes&&!faltamSabores(i)){tom([523,659,784,1047,1319]);$('#voltar').insertAdjacentHTML('beforebegin','<button id="vai-piquenique"><span class="g">🧺</span><span class="p">Piquenique no quintal!</span></button>');$('#vai-piquenique').onclick=piquenique}
 });
 function marca(){const f=faltamSabores(i);tela.querySelectorAll('[data-m]').forEach(x=>{if(dados.provados?.[i]?.[x.dataset.m]&&!x.querySelector('.ja'))x.insertAdjacentHTML('beforeend','<small class="ja">✅</small>')});$('#falta').textContent=f?`Faltam ${f} para o piquenique`:'🧺 O piquenique está aberto!'}
 marca();
 $('#voltar').onclick=cantinho;
}
const avisoCesta=t=>{const p=document.createElement('p');p.className='p';p.style.cssText='text-align:center;font-weight:800';p.textContent=t;$('.cesta-grade').after(p)};

// ---------- 1. Pula no colchão ----------
function colchao(){
 pedido=null;brincadeiraAtual='colchao';const juntos=new Set([visitante??EU]);let nivel=0,pulos=0,ocupado=false;
 mostrar('Toque em pular! Cada toque faz pular mais alto.',`<h1>🛏️ Pula no colchão</h1>
  <div class="cena-vovo"><div class="balao"></div><svg viewBox="0 0 360 440" role="img" aria-label="Crianças pulando no colchão" data-toque>
   <rect width="360" height="440" fill="#d9ecff"/><rect y="372" width="360" height="68" fill="#d59a68"/><rect x="36" y="40" width="70" height="60" rx="8" fill="#fff"/><circle cx="84" cy="58" r="10" fill="#ffd94a"/>
   ${vovoPe(308,420,.22,'palmas')}
   <rect x="10" y="366" width="240" height="38" rx="16" fill="#7fa8e8"/><rect x="10" y="366" width="240" height="14" rx="7" fill="#a9c6f5"/><path d="M26 404v14M234 404v14" stroke="#8a5a33" stroke-width="10"/>
   <g id="pulantes"></g><g id="efeitos"></g></svg></div>
  <button class="principal" id="pular">⬆️ PULAR!</button>${botaoCesta}
  <p class="p">Quem pula junto? (até 3)</p>${primosBotoes(juntos)}${botoesFim()}`);
 const v=vez;
 const desenha=()=>{const l=[...juntos];$('#pulantes').innerHTML=l.map((i,k)=>`<g transform="translate(${l.length===1?130:l.length===2?80+k*100:52+k*78} 372)"><g class="pulo-g"><g class="roda" style="transform-origin:0px -60px">${crianca_em(i,i===6?110:150,'feliz')}</g></g></g>`).join('')};
 const pular=()=>{
  if(ocupado)return;ocupado=true;nivel=nivel>=6?1:nivel+1;pulos++;const alto=30+nivel*30;
  tom([300+nivel*80,600+nivel*90]);
  tela.querySelectorAll('.pulo-g').forEach((g,k)=>setTimeout(()=>{g.style.transform=`translateY(-${alto}px)`;if(nivel>=3){const r=g.firstElementChild;r.classList.remove('giro');void r.getBBox();r.classList.add('giro')}},k*70));
  estrelinhas(130,340-alto,3+nivel);
  setTimeout(()=>{if(v!==vez)return;tela.querySelectorAll('.pulo-g').forEach(g=>g.style.transform='');setTimeout(()=>{ocupado=false},380)},480);
  if(pulos%3===0)falaDoVovo(pulos%6===0?FALAS_VOVO.outraVez:carinho([...juntos][sorte(juntos.size)]));
  if(pulos>=5)liberaCesta();
 };
 $('#pular').onclick=pular;tela.querySelector('[data-toque]').onclick=pular;
 tela.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const i=+b.dataset.p;if(juntos.has(i)){if(juntos.size>1)juntos.delete(i)}else{if(juntos.size>=3)juntos.delete([...juntos][1]);juntos.add(i)}
  tela.querySelectorAll('[data-p]').forEach(x=>x.classList.toggle('marcado',juntos.has(+x.dataset.p)));desenha();tom([659,784])});
 $('#cesta').onclick=cesta;$('#voltar').onclick=cantinho;
 desenha();falaDoVovo(FALAS_VOVO.chegada);
}

// ---------- 2. Carrinho de rolimã ----------
function rolima(){
 pedido=null;brincadeiraAtual='rolima';const dono=visitante??EU;let carona=null,faixa=1,frutas=0,passo=0,coisas=[];const META=8,X=[84,180,276];
 mostrar('O vovô puxa o carrinho. Use as setas para desviar das poças e pegar as frutas.',`<h1>🛒 Carrinho de rolimã</h1>
  <div class="cena-vovo"><div class="balao"></div><svg viewBox="0 0 360 480" role="img" aria-label="O vovô puxando o carrinho de rolimã">
   <rect width="360" height="480" fill="#9ed47a"/><path d="M36 0h288v480H36Z" fill="#c9c9cf"/><g id="riscos" stroke="#fff" stroke-width="6" stroke-dasharray="26 30"><path d="M132 0v480M228 0v480"/></g>
   <g id="coisas"></g>
   <g id="vv" style="transition:transform .5s">${vovoPe(180,250,.17)}</g>
   <g id="carro" style="transition:transform .22s"></g><g id="efeitos"></g></svg></div>
  <p class="conta" id="pontos">🍎 0 de ${META}</p>
  <div class="lados"><button data-l="-1" aria-label="esquerda">⬅️</button><button data-l="1" aria-label="direita">➡️</button></div>${botaoCesta}
  <p class="p">Levar um primo junto?</p>${primosBotoes(new Set())}${botoesFim()}`);
 const v=vez,carro=$('#carro');
 const desenha=()=>{const quem=carona===null?[dono]:[dono,carona];
  carro.innerHTML=`<path d="M0 -244Q-14 -150 -30 -44M0 -244Q14 -150 30 -44" stroke="#8a5a33" stroke-width="4" fill="none"/>${quem.map((i,k)=>{const m=monta(i,i===6?105:130,'rolima');return `<g transform="translate(${quem.length===1?0:k?24:-24} -18)">${m.tronco}${m.pernas}</g>`}).join('')}
   <rect x="-52" y="-14" width="104" height="30" rx="6" fill="#c8584a"/><rect x="-52" y="-14" width="104" height="8" fill="#e0776a"/><g fill="#3b3f4a"><circle cx="-40" cy="22" r="13"/><circle cx="40" cy="22" r="13"/></g><g fill="#dfe3ea"><circle cx="-40" cy="22" r="5"/><circle cx="40" cy="22" r="5"/></g>`};
 const anda=()=>{carro.style.transform=`translate(${X[faixa]}px,418px)`;$('#vv').style.transform=`translateX(${(X[faixa]-180)*.6}px)`};
 desenha();anda();
 tela.querySelectorAll('[data-l]').forEach(b=>b.onpointerdown=()=>{faixa=Math.max(0,Math.min(2,faixa+ +b.dataset.l));anda();tom([520])});
 tela.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const i=+b.dataset.p;if(i===dono)return;carona=carona===i?null:i;tela.querySelectorAll('[data-p]').forEach(x=>x.classList.toggle('marcado',+x.dataset.p===carona));desenha();tom([659,784])});
 const relogio=setInterval(()=>{
  if(v!==vez)return clearInterval(relogio);
  $('#riscos').style.strokeDashoffset=-(passo*5);
  if(passo++%26===0){const fruta=sorte(5)<3,f=sorte(3);coisas.push({f,fruta,y:-30,el:svgEl($('#coisas'),fruta?`<text text-anchor="middle" font-size="40">${['🍎','🍌','🍇','🍓','🍊'][sorte(5)]}</text>`:'<ellipse rx="36" ry="15" fill="#5fb4e8"/><ellipse cx="-8" cy="-3" rx="14" ry="5" fill="#bfe6fb"/>')})}
  coisas=coisas.filter(c=>{c.y+=6;c.el.setAttribute('transform',`translate(${X[c.f]} ${c.y})`);
   if(c.f===faixa&&c.y>370&&c.y<445&&!c.foi){c.foi=true;
    if(c.fruta){c.el.remove();frutas++;tom([660,990]);estrelinhas(X[faixa],370,4);$('#pontos').textContent=`🍎 ${frutas} de ${META}`;if(frutas===4)falaDoVovo(carinho(dono));if(frutas===META){falaDoVovo(FALAS_VOVO.outraVez);liberaCesta()}return false}
    tom([200,160]);carro.firstElementChild&&$('#carro').classList.remove('balanca');void carro.getBBox();carro.classList.add('balanca');estrelinhas(X[faixa],420,2);
   }
   if(c.y>520){c.el.remove();return false}return true});
 },60);
 $('#cesta').onclick=cesta;$('#voltar').onclick=cantinho;falaDoVovo(FALAS_VOVO.chegada);
}

// ---------- 4. Lava-carro ----------
function lavacarro(){
 pedido=null;brincadeiraAtual='lavacarro';const i=visitante??EU;let fase='esfregar',espirrou=false;
 const SUJEIRA=[[74,282],[128,300],[184,286],[236,304],[108,242],[176,236],[268,286]];
 mostrar('Toque nas manchas para esfregar com a esponja.',`<h1>🧽 Lava-carro</h1>
  <div class="cena-vovo"><div class="balao"></div><svg viewBox="0 0 360 420" role="img" aria-label="Lavando o carro com o vovô" data-toque>
   <rect width="360" height="420" fill="#bfe6fb"/><rect y="340" width="360" height="80" fill="#b9bcc4"/>
   <g id="vv">${vovoPe(322,372,.2)}</g>
   <path d="M30 300q0-34 36-38l34-48q8-10 22-10h72q14 0 24 12l30 44q46 6 46 40v30q0 10-10 10H42q-12 0-12-10Z" fill="#e5484d"/><path d="M108 256l28-40h30v40ZM178 216h18q10 0 16 8l22 32h-56Z" fill="#dff3ff"/><g fill="#33363f"><circle cx="88" cy="340" r="28"/><circle cx="234" cy="340" r="28"/></g><g fill="#dfe3ea"><circle cx="88" cy="340" r="11"/><circle cx="234" cy="340" r="11"/></g><circle cx="282" cy="300" r="9" fill="#ffe680"/>
   <g transform="translate(36 408)">${crianca_em(i,i===6?110:140,'feliz')}</g>
   <g id="manchas"></g><g id="bolhas"></g><g id="agua"></g><g id="efeitos"></g></svg></div>
  <p class="p" id="passo" style="font-weight:800;text-align:center">🧽 Esfregar</p>
  <button class="principal" id="acao" hidden></button>${botaoCesta}${botoesFim()}`);
 const v=vez,acao=$('#acao'),depois=(ms,f)=>setTimeout(()=>{if(v===vez)f()},ms);
 const passo=t=>$('#passo').textContent=t;
 const jato=(x0,y0,x1,y1)=>{const g=svgEl($('#agua'),Array.from({length:26},(_,k)=>{const t=k/26;return `<circle class="cai" style="animation-delay:${(k%7)*.09}s" cx="${x0+(x1-x0)*t+sorte(20)-10}" cy="${y0+(y1-y0)*t-Math.sin(t*Math.PI)*50+sorte(16)}" r="${4+sorte(5)}" fill="#5fc4ff"/>`}).join(''));depois(1300,()=>g.remove())};
 SUJEIRA.forEach(([x,y])=>{const m=svgEl($('#manchas'),`<ellipse cx="${x}" cy="${y}" rx="20" ry="14" fill="#7d5a33" opacity=".85"/><circle cx="${x+15}" cy="${y-9}" r="6" fill="#7d5a33"/><circle cx="${x}" cy="${y}" r="24" fill="transparent"/>`);
  m.onclick=()=>{if(fase!=='esfregar')return;m.remove();tom([300,360]);const b=svgEl($('#bolhas'),[[0,0,17],[14,-10,11],[-15,6,12]].map(([a,c,r])=>`<circle cx="${x+a}" cy="${y+c}" r="${r}" fill="#fff" opacity=".92" stroke="#9fd4f5" stroke-width="2"/>`).join('')+'<circle cx="'+x+'" cy="'+y+'" r="26" fill="transparent"/>');
   b.onclick=()=>{if(fase!=='bolhas')return;b.remove();tom([900,1300]);estrelinhas(x,y,2);if(!$('#bolhas').children.length)enxaguar()};
   if(!$('#manchas').children.length){fase='bolhas';passo('🫧 Estoure as bolhas');surpresa()}};
 });
 function surpresa(){ // o vovô espirra água de brincadeira
  if(espirrou)return;espirrou=true;fase='espirro';
  depois(700,()=>{passo('💦 O vovô espirrou água em você!');jato(300,250,50,320);tom([800,600,900]);falaDoVovo(carinho(i));acao.hidden=false;acao.textContent='💦 Espirrar de volta!';
   acao.onclick=()=>{acao.hidden=true;jato(60,330,320,240);tom([900,1100,1300]);estrelinhas(320,230,6);falaDoVovo(FALAS_VOVO.outraVez);depois(900,()=>{fase='bolhas';passo('🫧 Estoure as bolhas');if(!$('#bolhas').children.length)enxaguar()})}});
 }
 function enxaguar(){fase='enxaguar';passo('🚿 Enxágue com a mangueira');acao.hidden=false;acao.textContent='🚿 Enxaguar';let n=0;
  acao.onclick=()=>{n++;jato(60,300,90+n*70,240);tom([500,700]);if(n>=3){acao.hidden=true;passo('✨ Carro limpinho!');estrelinhas(170,250,14);falaDoVovo(carinho(i));liberaCesta()}}}
 $('#cesta').onclick=cesta;$('#voltar').onclick=cantinho;falaDoVovo(FALAS_VOVO.chegada);
}

// ---------- 5. Ajudante de obra ----------
const FERRAMENTAS={martelo:['Martelo','<path d="M18 52L40 22" stroke="#b97a45" stroke-width="8" stroke-linecap="round"/><path d="M28 10l26 18-7 10-26-18Z" fill="#8d96a5"/>'],
 pa:['Pá','<path d="M30 6v34" stroke="#b97a45" stroke-width="7"/><path d="M22 6h16" stroke="#b97a45" stroke-width="6" stroke-linecap="round"/><path d="M18 38h24v10q-2 12-12 12t-12-12Z" fill="#8d96a5"/>'],
 colher:['Colher de pedreiro','<path d="M8 24L46 16 32 46Z" fill="#aab3c0"/><path d="M34 32q14 6 14 22" stroke="#b97a45" stroke-width="8" fill="none" stroke-linecap="round"/>'],
 serrote:['Serrote','<path d="M6 36L46 14v18l-4-3-3 6-5-3-3 6-5-3-3 6-6-3Z" fill="#aab3c0"/><path d="M42 8h14v30H42Z" fill="#b97a45"/>'],
 pincel:['Pincel','<path d="M30 6v28" stroke="#b97a45" stroke-width="8" stroke-linecap="round"/><path d="M20 32h20v10H20Z" fill="#8d96a5"/><path d="M20 42h20l-4 16H24Z" fill="#3f7fe0"/>']};
const desenhoF=k=>`<svg viewBox="0 0 60 66" width="58" height="62">${FERRAMENTAS[k][1]}</svg>`;
const capacete=(x,y,l)=>`<g transform="translate(${x} ${y}) scale(${l/100})"><path d="M-46 8q0-46 46-46t46 46Z" fill="#ffcf1f"/><rect x="-56" y="4" width="112" height="13" rx="6" fill="#f0b400"/><path d="M-8 -37h16v42H-8Z" fill="#ffe27a"/></g>`;
function obra(){
 pedido=null;brincadeiraAtual='obra';const i=visitante??EU;const pedidos=['colher','pa','martelo','serrote','pincel'].sort(()=>Math.random()-.5).slice(0,3);let k=0,mexidas=0,tijolos=0,pintados=0,fase='ferramenta';
 mostrar('Entregue para o vovô a ferramenta do desenho.',`<h1>👷 Ajudante de obra</h1>
  <div class="cena-vovo"><div class="balao"></div><svg viewBox="0 0 360 420" role="img" aria-label="Obra com o vovô">
   <rect width="360" height="420" fill="#cfeaff"/><rect y="352" width="360" height="68" fill="#d5a56f"/>
   ${vovoPe(76,390,.23)}${capacete(76,390-1180*.23+48*.23,60)}
   <g transform="translate(160 392)">${crianca_em(i,i===6?120:150,'feliz')}</g>${capacete(160,392-(i===6?120:150)*.86,i===6?44:52)}
   <g id="obra"></g><g id="balde" transform="translate(236 372)"><path d="M-30 -20h60l-8 44h-44Z" fill="#6d7686"/><ellipse cy="-20" rx="30" ry="8" fill="#b9b2a6"/></g>
   <g id="pensa"></g><g id="efeitos"></g></svg></div>
  <p class="p" id="passo" style="font-weight:800;text-align:center">O vovô precisa desta ferramenta</p>
  <div class="cesta-grade" id="opcoes"></div>${botaoCesta}${botoesFim()}`);
 const op=$('#opcoes'),passo=t=>$('#passo').textContent=t;
 const botao=(html,f)=>{const b=document.createElement('button');b.innerHTML=html;b.onclick=()=>f(b);op.appendChild(b);return b};
 const pensa=()=>{$('#pensa').innerHTML=`<circle cx="160" cy="110" r="46" fill="#fff" stroke="#f2b33a" stroke-width="4"/><circle cx="120" cy="150" r="8" fill="#fff" stroke="#f2b33a" stroke-width="3"/><g transform="translate(130 78)">${FERRAMENTAS[pedidos[k]][1]}</g>`};
 function ferramentas(){pensa();op.innerHTML='';[pedidos[k],...Object.keys(FERRAMENTAS).filter(f=>f!==pedidos[k]).sort(()=>Math.random()-.5).slice(0,2)].sort(()=>Math.random()-.5).forEach(f=>botao(`${desenhoF(f)}<span class="p">${FERRAMENTAS[f][0]}</span>`,b=>{
  if(f!==pedidos[k]){b.disabled=true;tom([240,200]);return}
  tom([659,988]);estrelinhas(76,220,5);falaDoVovo(carinho(i));if(++k<pedidos.length)ferramentas();else misturar()}))}
 function misturar(){fase='massa';$('#pensa').innerHTML='';passo('Mexa a massa');op.innerHTML='';
  botao('<span class="g">🥄</span><span class="p">Mexer</span>',()=>{mexidas++;tom([200+mexidas*30]);const b=$('#balde');b.classList.remove('balanca');void b.getBBox();b.classList.add('balanca');estrelinhas(236,340,2);if(mexidas===6)assentar()})}
 function assentar(){passo('Assente os tijolos');op.innerHTML='';
  botao('<span class="g">🧱</span><span class="p">Colocar tijolo</span>',()=>{const c=tijolos%3,l=Math.floor(tijolos/3);svgEl($('#obra'),`<rect x="${196+c*52+(l%2)*8}" y="${330-l*28}" width="48" height="24" rx="3" fill="#d9683f" stroke="#fff" stroke-width="3"/>`);tom([330,440]);if(++tijolos===9)pintar()});
  $('#balde').setAttribute('transform','translate(330 390) scale(.7)')}
 function pintar(){passo('Escolha a cor e pinte a parede');op.innerHTML='';
  [['#3f7fe0','Azul'],['#ffd633','Amarelo'],['#35a865','Verde']].forEach(([c,n])=>botao(`<span class="g" style="color:${c}">🖌️</span><span class="p">${n}</span>`,()=>{
   const r=[...$('#obra').querySelectorAll('rect')];r.slice(pintados,pintados+3).forEach(x=>x.setAttribute('fill',c));pintados+=3;tom([500,800]);estrelinhas(270,290,4);
   if(pintados>=9){op.innerHTML='';passo('🏠 Obra pronta!');dados.obra=(dados.obra||0)+1;salvar();falaDoVovo(FALAS_VOVO.outraVez);liberaCesta()}}))}
 ferramentas();$('#cesta').onclick=cesta;$('#voltar').onclick=cantinho;falaDoVovo(FALAS_VOVO.chegada);
}
