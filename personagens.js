// Personagens e falas compartilhados entre os jogos das crianças.

// ---------- Falas do vovô João: só estas. Para mudar, edite aqui. ----------
const FALAS_VOVO={
 paraTodos:'Denguinho do vovô!',   // frase real dele
 paraLiz:'Dona Evinha!',           // frase real dele, só para a Liz
 chegada:'Vem cá com o vovô!',
 outraVez:'Mais uma vez?',
 surpresa:'Olha o que o vovô trouxe!'
};

// ---------- Vovô João: pintura dele (imagens na pasta vovo/), respira, pisca e sorri com os olhos ----------
const VOVO=(()=>{
 const img=(n,x,y,w,h,c='')=>`<image class="${c}" href="vovo/${n}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
 const H=[262-282*.305,10,580*.305,780*.305];
 const cabeca=()=>`<g class="vv-cabeca">${img('cabeca',...H)}${img('riso',...H,'vv-riso')}${img('fechado',...H,'vv-fechado')}</g>`;
 const vovo=(o,s)=>`<g class="vovo${o.rindo?' vv-rindo':''}">${s}</g>`;
 // de pé (520 x 1230)
 const emPe=(o={})=>vovo(o,img('corpo',0,0,520,1230)+`<g class="vv-tronco">${cabeca()}${img('gola',0,0,520,1230)}</g>`);
 // de pé com os braços abertos, para as crianças subirem
 const aberto=(o={})=>vovo(o,img('semBracos',0,0,520,1230)+`<g class="vv-tronco">${img('bracos',-120,0,760,1100)}${cabeca()}${img('gola',0,0,520,1230)}</g>`);
 // abraço (520 x 1230): a criança fica entre o corpo e os braços
 const abracando=crianca=>vovo({rindo:true},img('semBracos',0,0,520,1230)+`${crianca}${img('braco_abraco',0,0,520,1230)}${cabeca()}${img('gola',0,0,520,1230)}`);
 const rosto=()=>`<svg viewBox="40 0 500 730">${img('cabeca',0,0,580,780)}</svg>`;
 return{emPe,aberto,abracando,rosto};
})();
// ele pisca de vez em quando
(function pisca(){setTimeout(()=>{const v=document.querySelectorAll('.vovo');v.forEach(x=>x.classList.add('vv-pisca'));setTimeout(()=>{v.forEach(x=>x.classList.remove('vv-pisca'));pisca()},140)},2400+Math.random()*3000)})();
