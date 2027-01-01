// Casinha na árvore, Álbum do Vovô, piquenique e a estrela da noite.
// As lembranças do álbum: para mudar ou acrescentar, é só editar esta lista.
const LEMBRANCAS=[['montanha','⛰️','Montanha do Vovô'],['colchao','🛏️','Pula no colchão'],['rolima','🛒','Carrinho de rolimã'],['lavacarro','🧽','Lava-carro'],['obra','👷','Ajudante de obra']];
const PARTES=5; // visitas à obra para a casinha ficar pronta
let brincadeiraAtual='';
const partesFeitas=()=>Math.min(PARTES,dados.obra||0);
function liberaLembranca(){if(!brincadeiraAtual)return;(dados.lembrancas||(dados.lembrancas={}))[brincadeiraAtual]=1;salvar()}
const temLembranca=id=>!!dados.lembrancas?.[id]||(id==='obra'&&(dados.obra||0)>0);
// mimos que cada criança já provou
const saboresDe=i=>i===6?FRUTAS:Object.keys(MIMOS);
const faltamSabores=i=>saboresDe(i).filter(k=>!dados.provados?.[i]?.[k]).length;
function provou(i,k){const p=dados.provados||(dados.provados={});(p[i]||(p[i]={}))[k]=1;salvar()}
(()=>{const s=document.createElement('style');s.textContent=`
.lembranca{background:#fff;border:3px solid #f2b33a;border-radius:18px;padding:10px;margin:10px 0}
.lembranca textarea{width:100%;box-sizing:border-box;font:inherit;border:2px solid #e8d3a8;border-radius:12px;padding:8px;min-height:84px;background:#fffdf6}
.moldura{display:block;width:100%;max-width:320px;margin:8px auto;border:10px solid #b97a45;border-radius:10px;background:#f7ead2;padding:0;overflow:hidden;aspect-ratio:1}
.moldura img{display:block;width:100%;height:100%;object-fit:cover}
.moldura span{display:flex;align-items:center;justify-content:center;height:100%;font-weight:800;color:#8a5a33}
.retratos{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.estrela-vovo{display:block;margin:6px auto;background:none;border:0;box-shadow:none;font-size:3.4rem}
.estrela-vovo span{display:block;filter:drop-shadow(0 0 12px #ffe680);animation:brilhar 2s ease-in-out infinite}
.cena-vovo .balao{z-index:2}
@keyframes brilhar{50%{transform:scale(1.25);filter:drop-shadow(0 0 22px #fff3a0)}}
`;document.head.appendChild(s)})();

// ---------- fotos da família: ficam só neste aparelho ----------
function guarda(modo,acao){return new Promise((ok,erro)=>{const p=indexedDB.open('vovo-'+CHAVE,1);p.onupgradeneeded=()=>p.result.createObjectStore('fotos');p.onerror=()=>erro(p.error);
 p.onsuccess=()=>{const db=p.result,t=db.transaction('fotos',modo),r=acao(t.objectStore('fotos'));t.oncomplete=()=>{db.close();ok(r.result)};t.onabort=t.onerror=()=>{db.close();erro(t.error)}}})}
const lerFoto=id=>guarda('readonly',s=>s.get(id)).catch(()=>null);
async function poeMoldura(el,id){const f=await lerFoto(id);el.innerHTML=f?`<img src="${f}" alt="Foto do álbum">`:'<span>📷 Colocar foto</span>'}
function escolheFoto(id,depois){const inp=document.createElement('input');inp.type='file';inp.accept='image/*';
 inp.onchange=async()=>{const a=inp.files[0];if(!a)return;try{const d=await prepararFoto(a);await guarda('readwrite',s=>s.put(d,id));depois()}catch(e){alert('Não deu para guardar essa foto. Tente outra.')}};inp.click()}
function ligaMolduras(){tela.querySelectorAll('[data-foto]').forEach(b=>{poeMoldura(b,b.dataset.foto);b.onclick=()=>escolheFoto(b.dataset.foto,()=>{poeMoldura(b,b.dataset.foto);tom([659,988])})})}

// ---------- casinha na árvore (quadro de 100 x 120) ----------
function desenhoCasinha(n){
 let s='';
 if(n>=1)s+='<rect x="4" y="84" width="92" height="9" rx="3" fill="#8a5a33"/><path d="M18 93l14 16M82 93l-14 16" stroke="#8a5a33" stroke-width="5"/>';
 if(n>=2)s+='<rect x="14" y="40" width="72" height="44" fill="#e9b97a"/><path d="M14 55h72M14 70h72" stroke="#c99256" stroke-width="2"/>';
 if(n>=3)s+='<path d="M4 44L50 8L96 44Z" fill="#c8584a"/><path d="M4 44h92" stroke="#a8433a" stroke-width="4"/>';
 if(n>=4)s+='<rect x="22" y="50" width="20" height="18" rx="3" fill="#bfe6fb" stroke="#fff" stroke-width="3"/><path d="M32 50v18M22 59h20" stroke="#fff" stroke-width="2"/><path d="M54 84V62q0-10 11-10t11 10v22Z" fill="#8a5a33"/><circle cx="71" cy="70" r="2" fill="#ffd94a"/>';
 if(n>=5)s+='<path d="M60 92v28M74 92v28M60 100h14M60 108h14M60 116h14" stroke="#a9824f" stroke-width="3"/><g><rect x="16" y="26" width="68" height="13" rx="3" fill="#fff6dc" stroke="#8a5a33" stroke-width="1.5"/><text x="50" y="35" text-anchor="middle" font-size="6.2" font-weight="900" fill="#5a3418">Feita com o vovô João</text></g>';
 return s;
}
// o que aparece no quintal: a casinha na árvore e o porta-retrato na parede
function enfeitaQuintal(){
 const svg=$('#visita').parentNode,vis=$('#visita'),n=partesFeitas();
 const poe=(html,f)=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=html;g.setAttribute('data-toque','');g.onclick=f;svg.insertBefore(g,vis);return g};
 poe(`<g transform="translate(270 104) scale(.85)">${desenhoCasinha(n)}</g>${n?'':'<text x="312" y="160" text-anchor="middle" font-size="26">🔨</text>'}`,casaNaArvore);
 poe('<rect x="142" y="148" width="44" height="52" rx="4" fill="#f7ead2" stroke="#b97a45" stroke-width="6"/><text x="164" y="181" text-anchor="middle" font-size="18">📷</text>',()=>escolheFoto('sala',cantinho));
 lerFoto('sala').then(f=>{if(!f||!svg.isConnected)return;poe(`<image href="${f}" x="145" y="151" width="38" height="46" preserveAspectRatio="xMidYMid slice"/>`,()=>escolheFoto('sala',cantinho))});
}
function casaNaArvore(){
 pedido=null;const n=partesFeitas(),pronta=n>=PARTES;
 mostrar(pronta?'A casinha está pronta! Abra o álbum do vovô.':'Cada visita à obra constrói uma parte da casinha.',`<h1>🌳 Casinha na árvore</h1>
  <div class="cena-vovo"><div class="balao"></div><svg viewBox="0 0 200 200" role="img" aria-label="Casinha na árvore"><rect width="200" height="200" fill="#bfe6fb"/><path d="M86 200q8-40 0-70h30q-8 40 0 70Z" fill="#8a5a33"/><g fill="#4fa64a"><circle cx="38" cy="74" r="36"/><circle cx="166" cy="78" r="36"/><circle cx="100" cy="46" r="42"/></g><g transform="translate(30 22) scale(1.4)">${desenhoCasinha(n)}</g></svg></div>
  <p class="p" style="font-weight:800;text-align:center">${pronta?'Feita com o vovô João':`${n} de ${PARTES} partes prontas`}</p>
  <button class="principal" id="segue">${pronta?'📖 Álbum do Vovô':'👷 Ir para a obra'}</button>${botoesFim()}`);
 falaDoVovo(pronta?carinho(visitante??EU):FALAS_VOVO.chegada);
 $('#segue').onclick=pronta?albumDoVovo:obra;$('#voltar').onclick=cantinho;
}
function albumDoVovo(){
 pedido=null;
 mostrar('Álbum do Vovô. A família coloca a foto e escreve a lembrança.',`<h1>📖 Álbum do Vovô</h1>
  <p class="p" style="text-align:center">As fotos e os textos ficam guardados só neste aparelho.</p>
  <div class="lembranca"><h2>🖼️ Porta-retratos</h2><div class="retratos">${['sala','retrato2','retrato3'].map(id=>`<button class="moldura" data-foto="${id}"></button>`).join('')}</div></div>
  ${LEMBRANCAS.map(([id,e,n])=>`<div class="lembranca"><h2>${e} ${n}</h2>${temLembranca(id)?`<button class="moldura" data-foto="l-${id}"></button><textarea data-texto="${id}" placeholder="Escrevam aqui a lembrança com o vovô…" aria-label="Lembrança: ${n}"></textarea>`:`<p class="p">🔒 Brinque de ${n} para liberar</p>`}</div>`).join('')}
  ${botoesFim()}`);
 tela.querySelectorAll('[data-texto]').forEach(t=>{t.value=dados.textos?.[t.dataset.texto]||'';t.oninput=()=>{(dados.textos||(dados.textos={}))[t.dataset.texto]=t.value;salvar()}});
 ligaMolduras();$('#voltar').onclick=casaNaArvore;
}

// ---------- piquenique ----------
const vovoJoana=(x,y,h)=>`<g transform="translate(${x} ${y}) scale(${h/256}) translate(-50 -254)">${gente(ADULTOS.joana[3])}</g>`;
function cenaPiquenique(){
 const xadrez='<pattern id="xadrez" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="#fff"/><rect width="14" height="28" fill="#e5484d" opacity=".55"/><rect width="28" height="14" fill="#e5484d" opacity=".55"/></pattern>';
 const em=(i,x,y,h)=>`<g transform="translate(${x} ${y})">${crianca_em(i,i===6?h*.75:h,'feliz')}</g>`;
 return `<defs>${xadrez}</defs><rect width="360" height="440" fill="#bfe6fb"/><circle cx="318" cy="44" r="26" fill="#ffd94a"/><path d="M0 210Q120 180 360 210V440H0Z" fill="#8fd069"/>
  <path d="M52 296h256l40 128H12Z" fill="url(#xadrez)"/>
  ${vovoJoana(236,316,190)}${vovoPe(158,318,.2)}
  ${em(3,40,322,118)}${em(4,94,312,124)}${em(1,290,316,120)}${em(5,336,330,130)}
  <g transform="translate(180 384)"><path d="M-48 -8h96l-14 40h-68Z" fill="#b97a45"/><path d="M-34 -6q34-50 68 0" fill="none" stroke="#8a5a33" stroke-width="7"/>${Object.values(MIMOS).map((m,n)=>`<text x="${-48+(n%4)*25}" y="${-8-(n>3?20:0)}" font-size="22">${m[0]}</text>`).join('')}</g>
  ${em(0,74,422,132)}${em(2,286,424,136)}${em(6,124,428,120)}`;
}
function piquenique(){
 pedido=null;const v=vez+1;
 mostrar('Piquenique no quintal, com o vovô, a vovó Joana e os primos!',`<h1>🧺 Piquenique</h1>
  <div class="cena-vovo"><div class="balao"></div><svg viewBox="0 0 360 440" role="img" aria-label="Piquenique com o vovô João, a vovó Joana e os primos">${cenaPiquenique()}</svg></div>
  <button class="principal" id="retrato">📸 Retrato de todos juntos</button>${botoesFim()}`);
 falaDoVovo(carinho(visitante??EU));tom([523,659,784,1047]);
 $('#retrato').onclick=retratoDeTodos;$('#voltar').onclick=cantinho;
 setTimeout(()=>{if(v===vez)retratoDeTodos()},9000);
}
function retratoDeTodos(){
 pedido=null;
 mostrar('Todos juntos!',`<h1>📸 Todos juntos</h1>
  <div class="cena-vovo" style="border:14px solid #b97a45;outline:4px solid #ffd94a;border-radius:12px"><svg viewBox="0 96 360 344" role="img" aria-label="Retrato de todos juntos">${cenaPiquenique()}</svg></div>
  <p class="p" style="text-align:center;font-weight:800">Vovô João, vovó Joana e os primos</p>${botoesFim()}`);
 tom([784,1047,1319]);$('#voltar').onclick=cantinho;
}

// ---------- nas telas da noite, uma estrela brilha mais ----------
function estrelaDoVovo(){
 tela.insertAdjacentHTML('beforeend','<button class="estrela-vovo" aria-label="Uma estrela que brilha mais"><span>⭐</span></button><p class="p" id="frase-estrela" style="text-align:center;font-weight:800;color:#ffe680" role="status"></p>');
 tela.querySelector('.estrela-vovo').onclick=()=>{$('#frase-estrela').textContent='Vovô João, sempre com a gente';tom([523,784,1047])};
}
