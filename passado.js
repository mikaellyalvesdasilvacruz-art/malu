// "Quando a mamãe e o papai eram crianças": o vovô abre o álbum antigo e a criança entra na foto.
const ORDEM_IRMAOS=['jociel','zezim','jo','sulinha','josilene'];
// de quem cada primo é filho (índice em NOMES)
const PAI_DE={0:'sulinha',1:'jo',2:'jociel',3:'josilene',4:'josilene',5:'zezim',6:'josilene'};
const MENINO=id=>id==='jociel'||id==='zezim';
let jogador=0,companhia=new Set(),abracou=false;
function nomeNoPassado(id,quem=jogador){
 const n=IRMAOS[id].nome;
 if(PAI_DE[quem]===id)return quem===0?'Mamãe Sulinha criança':`${MENINO(id)?'Papai':'Mamãe'} criança`;
 return `${MENINO(id)?'Tio':'Tia'} ${n} criança`;
}
(()=>{const s=document.createElement('style');s.textContent=`
.antiga{border:12px solid #f6ecd2;outline:3px solid #b98a52;border-radius:8px;background:#f6ecd2}
.antiga>svg{filter:sepia(.22) saturate(1.08)}
.anda-g{transition:transform 1.1s ease-in-out}
.salto-g{transition:transform .45s cubic-bezier(.3,1.6,.5,1)}
.abraco-passado{position:absolute;inset:0;background:rgba(255,240,214,.97);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;z-index:3}
.abraco-passado svg{width:78%;height:auto}
.abraco-passado b{font-size:1.35rem;color:#5a3418}
`;document.head.appendChild(s)})();

// parede florida da foto
function paredeFlorida(w,h,chao){
 let s=`<rect width="${w}" height="${h}" fill="#ecdfc0"/>`;
 for(let k=0;k<46;k++){const x=(k*97+13)%w,y=(k*151+29)%chao;
  s+=`<path d="M${x} ${y+30}q-4-24 9-42M${x} ${y+30}q10-15 21-19" stroke="#7f9873" stroke-width="3" fill="none" opacity=".65"/>`;
  if(k%2===0)s+=`<g fill="${k%4?'#93607a':'#b47d8c'}" opacity=".85">${[[0,0],[6,4],[-5,5],[2,-7],[-7,-3],[8,-4]].map(([a,b])=>`<circle cx="${x+8+a}" cy="${y-12+b}" r="4.6"/>`).join('')}</g>`}
 return s+`<rect y="${chao}" width="${w}" height="${h-chao}" fill="#a87447"/><path d="M0 ${chao}h${w}" stroke="#7d5230" stroke-width="5"/>`;
}
const placaNome=(id,x,y)=>{const t=nomeNoPassado(id).replace(' criança','');return `<g transform="translate(${x} ${y})" style="pointer-events:none"><rect x="-44" y="-15" width="88" height="29" rx="9" fill="#fff" stroke="#f2b33a" stroke-width="2"/><text text-anchor="middle" y="-3" font-size="10.5" font-weight="900" fill="#5a3418">${t}</text><text text-anchor="middle" y="9" font-size="9" font-weight="700" fill="#8a6a48">criança</text></g>`};
const cenaAntiga=(rotulo,conteudo,h=460,chao=250)=>`<div class="cena-vovo antiga"><div class="balao" hidden></div><svg viewBox="0 0 360 ${h}" role="img" aria-label="${rotulo}">${paredeFlorida(360,h,chao)}${conteudo}<g id="efeitos"></g></svg></div>`;
const primosJunto=y=>[...companhia].map((i,k)=>`<g transform="translate(${k?336:24} ${y})">${crianca_em(i,i===6?80:100,'feliz')}</g>`).join('');

// ---------- a cena do abraço em quem é a mãe ou o pai ----------
function encontrou(id,depois){
 if(PAI_DE[jogador]!==id||abracou){depois?.();return false}
 abracou=true;const cena=tela.querySelector('.cena-vovo'),d=document.createElement('div');d.className='abraco-passado';
 d.innerHTML=`<svg viewBox="0 0 240 240">${Array.from({length:10},(_,k)=>`<text class="coracao" x="${15+(k*83)%210}" y="${90+(k*47)%140}" style="animation-delay:${(k%5)*.25}s">${['❤️','💛','🧡','💖'][k%4]}</text>`).join('')}<g class="aperta"><g transform="translate(100 232) rotate(5)">${irmaoEm(id,0,0,190,{humor:'feliz'})}</g><g transform="translate(148 232) rotate(-7)">${crianca_em(jogador,jogador===6?120:165,'feliz')}</g></g></svg><b>${nomeNoPassado(id)}!</b><button class="principal">Continuar ▶️</button>`;
 cena.appendChild(d);tom([523,659,784,1047]);
 d.querySelector('button').onclick=()=>{d.remove();depois?.()};
 d.scrollIntoView?.({block:'nearest'});
 return true;
}
function terminou(k){
 (dados.passado||(dados.passado={}))[k]=1;salvar();
 const b=$('#fim');if(b){b.hidden=false;tom([523,659,784,1047])}
}
const tudoBrincado=()=>['pega','esconde','amarelinha','gude'].every(k=>dados.passado?.[k]);
const botoesPassado=`<button class="principal" id="fim" hidden>🎉 Brincar de outra coisa</button><div class="grade" style="margin-top:10px"><button id="voltar"><span class="g">📔</span><span class="p">Voltar para a foto</span></button></div>`;
const ligaPassado=()=>{$('#voltar').onclick=menuPassado;$('#fim').onclick=menuPassado};

// ---------- o álbum antigo ----------
function albumAntigo(){
 pedido=null;jogador=visitante??EU;companhia.delete(jogador);abracou=false;
 mostrar('O vovô abriu um álbum antigo. Toque na foto para entrar.',`<h1>📔 Quando a mamãe e o papai eram crianças</h1>
  <div class="cena-vovo"><div class="balao"></div><svg viewBox="0 0 360 400" role="img" aria-label="O vovô João mostrando o álbum antigo"><rect width="360" height="400" fill="#ffe8d2"/><rect y="350" width="360" height="50" fill="#d59a68"/>${vovoPe(66,390,.21)}
   <g data-toque id="foto" transform="translate(132 96)"><rect width="216" height="190" rx="8" fill="#7d4f2a"/><rect x="10" y="10" width="196" height="170" fill="#f6ecd2"/><svg x="18" y="18" width="180" height="154" viewBox="0 0 360 308">${cincoIrmaos()}</svg><text x="108" y="212" text-anchor="middle" font-size="17" font-weight="900" fill="#5a3418">👆 Entrar na foto</text></g></svg></div>
  <p class="p">Quem vai entrar na foto?</p><div class="visitas">${NOMES.map((n,i)=>`<button data-j="${i}" class="${i===jogador?'marcado':''}">${carinhaDe(i)}<span class="p">${n}</span></button>`).join('')}</div>
  ${botoesFim()}`);
 falaDoVovo(FALAS_VOVO.surpresa??FALAS_VOVO.cesta);
 tela.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{visitante=+b.dataset.j;albumAntigo()});
 $('#foto').onclick=()=>{tom([523,784,1047]);menuPassado()};$('#voltar').onclick=cantinho;
}
// os 5 na posição da foto (quadro de 360 x 308)
const cincoIrmaos=(placas=false)=>paredeFlorida(360,308,284)
 +irmaoEm('jociel',104,262,205)+irmaoEm('zezim',208,262,205)+irmaoEm('jo',304,296,205)+irmaoEm('sulinha',56,304,205)+irmaoEm('josilene',170,304,205)
 +(placas?placaNome('jociel',84,30)+placaNome('zezim',214,22)+placaNome('jo',312,82)+placaNome('sulinha',54,293)+placaNome('josilene',172,293):'');
function menuPassado(){
 pedido=null;const feita=k=>dados.passado?.[k]?' ✅':'';
 mostrar('Você entrou na foto! Escolha uma brincadeira.',`<h1>🌼 Dentro da foto</h1>
  ${cenaAntiga('Os cinco irmãos quando crianças',`${cincoIrmaos(true).replace(/^<rect[\s\S]*?<path d="M0 284h360"[^>]*\/>/,'')}<g transform="translate(180 452)">${crianca_em(jogador,jogador===6?105:140,'feliz')}</g>${primosJunto(448)}`,460,284)}
  <div class="grade" style="margin-top:10px">${[['pega','🏃','Pega-pega'],['esconde','🙈','Esconde-esconde'],['amarelinha','🔢','Amarelinha'],['gude','🔵','Bolinha de gude']].map(([k,e,n])=>`<button id="${k}"><span class="g">${e}</span><span class="p">${n}${feita(k)}</span></button>`).join('')}</div>
  ${tudoBrincado()?'<button class="principal" id="retrato5">📸 Retrato dos 5 irmãos</button>':''}
  <p class="p">Levar primos junto? (até 2)</p><div class="visitas">${NOMES.map((n,i)=>i===jogador?'':`<button data-c="${i}" class="${companhia.has(i)?'marcado':''}">${carinhaDe(i)}<span class="p">${n}</span></button>`).join('')}</div>
  <div class="grade"><button id="voltar"><span class="g">🏡</span><span class="p">Sair da foto</span></button></div>`);
 $('#pega').onclick=pegaPega;$('#esconde').onclick=escondeEsconde;$('#amarelinha').onclick=amarelinha;$('#gude').onclick=gude;
 if($('#retrato5'))$('#retrato5').onclick=retratoIrmaos;
 tela.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const i=+b.dataset.c;if(companhia.has(i))companhia.delete(i);else{if(companhia.size>=2)companhia.delete([...companhia][0]);companhia.add(i)}menuPassado()});
 $('#voltar').onclick=cantinho;
}

// ---------- pega-pega ----------
function pegaPega(){
 pedido=null;const LUGAR=[[50,300],[135,285],[225,290],[312,302],[62,440],[160,425],[262,445]],pegos=new Set();
 mostrar('Pega-pega! Toque em quem está correndo.',`<h1>🏃 Pega-pega</h1>${cenaAntiga('Pega-pega',`<g id="turma">${ORDEM_IRMAOS.map(id=>`<g class="anda-g" data-i="${id}" data-toque><ellipse cx="0" cy="-60" rx="34" ry="75" fill="transparent"/>${irmaoEm(id,0,0,128)}<g class="nome"></g></g>`).join('')}</g><g id="eu" class="anda-g">${crianca_em(jogador,jogador===6?90:118,'feliz')}</g>${primosJunto(452)}`)}
  <p class="conta" id="pontos">0 de 5</p>${botoesPassado}`);
 const v=vez,peca=id=>tela.querySelector(`[data-i="${id}"]`),poe=(el,x,y)=>el.style.transform=`translate(${x}px,${y}px)`;
 const corre=()=>{if(tela.querySelector('.abraco-passado'))return;const livres=[...LUGAR].sort(()=>Math.random()-.5);ORDEM_IRMAOS.forEach((id,k)=>{if(!pegos.has(id))poe(peca(id),...livres[k])})};
 ORDEM_IRMAOS.forEach((id,k)=>poe(peca(id),...LUGAR[k]));poe($('#eu'),320,452);
 const relogio=setInterval(()=>{if(v!==vez)return clearInterval(relogio);if(pegos.size<5)corre();else clearInterval(relogio)},1800);
 ORDEM_IRMAOS.forEach(id=>peca(id).onclick=()=>{
  if(pegos.has(id))return;pegos.add(id);const el=peca(id),m=el.style.transform.match(/translate\((\d+)px,\s*(\d+)px/),x=+m[1],y=+m[2];
  poe($('#eu'),Math.min(336,x+34),y+6);el.querySelector('.nome').innerHTML=placaNome(id,0,8);tom([660,990]);estrelinhas(x,y-80,5);
  $('#pontos').textContent=`${pegos.size} de 5`;encontrou(id,()=>{if(pegos.size===5)terminou('pega')});
 });
 ligaPassado();
}

// ---------- esconde-esconde ----------
function escondeEsconde(){
 pedido=null;const achados=new Set();
 // cada esconderijo: onde a criança está (x, y dos pés) e o desenho que a esconde
 const E=[[62,318,'<path d="M-52 0q-10-60 30-62q6-34 40-18q40-6 34 40q16 22 0 40Z" fill="#5f8f4a"/>'],
  [180,300,'<rect x="-46" y="-76" width="92" height="76" rx="6" fill="#8a5a33"/><path d="M0-72v68M-46-38h92" stroke="#6e4527" stroke-width="4"/>'],
  [298,320,'<path d="M-40-66h80q14 33 0 66h-80q-14-33 0-66Z" fill="#b97a45"/><path d="M-46-46h92M-46-20h92" stroke="#6e4527" stroke-width="6"/>'],
  [100,448,'<path d="M-48-74h96v56h-96Z" fill="#a8434f"/><rect x="-56" y="-40" width="24" height="40" rx="10" fill="#8f3344"/><rect x="32" y="-40" width="24" height="40" rx="10" fill="#8f3344"/><rect x="-36" y="-30" width="72" height="30" rx="8" fill="#c25a68"/>'],
  [262,450,'<path d="M-42-64h84v64h-84Z" fill="#d6a35c"/><path d="M-42-64l84 64M42-64l-84 64M-42-64h84v64h-84Z" stroke="#9a7038" stroke-width="5" fill="none"/>']];
 const quem=[...ORDEM_IRMAOS].sort(()=>Math.random()-.5);
 mostrar('Esconde-esconde! Toque nos esconderijos para achar todo mundo.',`<h1>🙈 Esconde-esconde</h1>${cenaAntiga('Esconde-esconde',E.map(([x,y,o],k)=>`<g data-e="${k}" data-toque transform="translate(${x} ${y})"><g class="salto-g" style="transform:translate(0px,26px)">${irmaoEm(quem[k],0,0,122,{humor:'feliz'})}</g>${o}<g class="nome"></g></g>`).join('')+`<g transform="translate(332 456)">${crianca_em(jogador,jogador===6?78:100,'feliz')}</g>`+primosJunto(456).replace('translate(336','translate(190'))}
  <p class="conta" id="pontos">0 de 5</p>${botoesPassado}`);
 tela.querySelectorAll('[data-e]').forEach(g=>g.onclick=()=>{
  const k=+g.dataset.e,id=quem[k];if(achados.has(k))return;achados.add(k);
  g.querySelector('.salto-g').style.transform='translate(0px,-46px)';g.querySelector('.nome').innerHTML=placaNome(id,0,-14);
  tom([523,784,1047]);estrelinhas(E[k][0],E[k][1]-120,5);$('#pontos').textContent=`${achados.size} de 5`;
  encontrou(id,()=>{if(achados.size===5)terminou('esconde')});
 });
 ligaPassado();
}

// ---------- amarelinha ----------
function amarelinha(){
 pedido=null;const C=[[180,432],[152,388],[208,388],[180,344],[152,300],[208,300],[180,256],[180,208]];let n=0;
 const fila=[...ORDEM_IRMAOS].sort(()=>Math.random()-.5);
 const AO_LADO={0:[48,300],1:[312,300],2:[48,448],3:[312,448],4:[312,180]};
 mostrar('Amarelinha! Toque no número que está brilhando.',`<h1>🔢 Amarelinha</h1>${cenaAntiga('Amarelinha',`${C.map(([x,y],k)=>`<g data-q="${k}" data-toque><rect x="${x-27}" y="${y-21}" width="54" height="42" rx="${k===7?20:4}" fill="#f3e3bd" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y+7}" text-anchor="middle" font-size="${k===7?15:20}" font-weight="900" fill="#7d4f2a">${k===7?'CÉU':k+1}</text></g>`).join('')}
  ${ORDEM_IRMAOS.map((id,k)=>`<g data-i="${id}" transform="translate(${AO_LADO[k]})"><g class="salto-g">${irmaoEm(id,0,0,112,{humor:'feliz'})}</g><g class="nome">${placaNome(id,0,0)}</g></g>`).join('')}<g id="eu" class="salto-g" style="transform:translate(104px,448px)">${crianca_em(jogador,jogador===6?80:104,'feliz')}</g>${primosJunto(180).replace('translate(336','translate(110')}`,460,170)}
  <p class="conta" id="pontos">Toque no 1</p>${botoesPassado}`);
 const brilha=()=>tela.querySelectorAll('[data-q] rect').forEach((r,k)=>r.setAttribute('fill',k===n?'#ffd94a':k<n?'#b9dc9a':'#f3e3bd'));
 brilha();
 tela.querySelectorAll('[data-q]').forEach(g=>g.onclick=()=>{
  const k=+g.dataset.q;if(k!==n){tom([240,200]);return}
  const[x,y]=C[k];$('#eu').style.transform=`translate(${x}px,${y+8}px)`;n++;tom([400+k*70,700+k*80]);estrelinhas(x,y-40,3);brilha();
  const id=fila[k%5],am=tela.querySelector(`[data-i="${id}"]`),p=am.querySelector('.salto-g');p.style.transform='translateY(-22px)';setTimeout(()=>p.style.transform='',420);
  $('#pontos').textContent=n<8?`${nomeNoPassado(id)} torce por você! Agora o ${n===7?'céu':n+1}`:'Você chegou no céu! 🌟';
  encontrou(id,()=>{if(n===8)terminou('amarelinha')});
 });
 ligaPassado();
}

// ---------- bolinha de gude ----------
function gude(){
 pedido=null;let k=0,rolando=false;const fila=[...ORDEM_IRMAOS];
 const B=[[140,338],[222,340],[182,310],[158,384],[214,386]],COR=['#3f7fe0','#35a865','#e5484d','#8e55c9','#ff8c2f'];
 mostrar('Bolinha de gude! Toque em uma bolinha para tirar do círculo.',`<h1>🔵 Bolinha de gude</h1>${cenaAntiga('Bolinha de gude',`${ORDEM_IRMAOS.map((id,i)=>`<g data-i="${id}" transform="translate(${40+i*70} ${236+(i%2)*6})"><g class="salto-g">${irmaoEm(id,0,0,108)}</g></g>`).join('')}<g id="vezde"></g>
  <ellipse cx="180" cy="348" rx="104" ry="70" fill="none" stroke="#fff3d0" stroke-width="5" stroke-dasharray="12 8"/>
  ${B.map(([x,y],i)=>`<g data-b="${i}" data-toque class="anda-g" style="transform:translate(${x}px,${y}px)"><circle r="21" fill="transparent"/><circle r="12" fill="${COR[i]}"/><circle cx="-4" cy="-4" r="4" fill="#fff" opacity=".8"/></g>`).join('')}
  <g id="tiro" class="anda-g" style="transform:translate(180px,440px)"><circle r="13" fill="#f6f0e0" stroke="#7d4f2a" stroke-width="3"/></g>
  <g transform="translate(104 456)">${crianca_em(jogador,jogador===6?78:100,'feliz')}</g>${primosJunto(456)}`,460,240)}
  <p class="conta" id="pontos"></p>${botoesPassado}`);
 const v=vez,depois=(ms,f)=>setTimeout(()=>{if(v===vez)f()},ms);
 const vezDe=()=>{if(k>=5){$('#vezde').innerHTML='';return}const i=ORDEM_IRMAOS.indexOf(fila[k]);$('#vezde').innerHTML=placaNome(fila[k],Math.max(46,Math.min(314,40+i*70)),254);$('#pontos').textContent=`Você e ${nomeNoPassado(fila[k])} jogam juntos`};
 vezDe();
 tela.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{
  const i=+b.dataset.b;if(rolando||b.dataset.fora)return;rolando=true;b.dataset.fora=1;const[x,y]=B[i],id=fila[k],tiro=$('#tiro');
  tiro.style.transform=`translate(${x}px,${y+14}px)`;tom([300,500]);
  depois(900,()=>{b.style.transform=`translate(${x<180?30+i*8:330-i*8}px,${y+26}px)`;tom([900,1200]);estrelinhas(x,y,4);
   const p=tela.querySelector(`[data-i="${id}"] .salto-g`);p.style.transform='translateY(-18px)';
   depois(900,()=>{p.style.transform='';tiro.style.transform='translate(180px,440px)';k++;rolando=false;vezDe();
    if(k===5)$('#pontos').textContent='Círculo vazio! Todos jogaram. 🌟';encontrou(id,()=>{if(k===5)terminou('gude')})});});
 });
 ligaPassado();
}

// ---------- o retrato dos 5 irmãos ----------
function retratoIrmaos(){
 pedido=null;
 mostrar('Os cinco irmãos juntos!',`<h1>📸 Os 5 irmãos</h1><div class="cena-vovo antiga"><svg viewBox="0 0 360 308" role="img" aria-label="Retrato dos cinco irmãos quando crianças">${cincoIrmaos(true)}</svg></div>
  <div class="grade" style="margin-top:10px"><button id="voltar"><span class="g">📔</span><span class="p">Voltar</span></button></div>`);
 tom([784,1047,1319]);$('#voltar').onclick=menuPassado;
}
