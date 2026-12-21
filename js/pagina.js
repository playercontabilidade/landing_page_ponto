const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// abas de módulos: marcador que desliza, entrada animada e troca automática enquanto a seção está na tela
(function(){
 const box=$('.mod .box'),tabs=$$('.tabs button'),pn=$$('.pnl'),marca=$('.tabs .marca');
 const reduz=matchMedia('(prefers-reduced-motion: reduce)').matches,TEMPO=7000;
 let atual=0,timer=0,auto=!reduz,visivel=false;
 const move=()=>{const b=tabs[atual];marca.style.height=b.offsetHeight+'px';marca.style.transform='translateY('+b.offsetTop+'px)'};
 function agenda(){clearTimeout(timer);tabs.forEach(b=>b.classList.remove('corre'));if(!auto||!visivel)return;const b=tabs[atual];void b.offsetWidth;b.style.setProperty('--tempo',TEMPO+'ms');b.classList.add('corre');timer=setTimeout(()=>mostra((atual+1)%tabs.length),TEMPO)}
 function mostra(i,foco){atual=i;tabs.forEach((b,j)=>{b.setAttribute('aria-selected',i===j);b.tabIndex=i===j?0:-1});
  pn.forEach((p,j)=>{p.hidden=i!==j;p.classList.remove('in')});void pn[i].offsetWidth;pn[i].classList.add('in');
  move();if(foco)tabs[i].focus();if(innerWidth<=960)tabs[i].scrollIntoView({block:'nearest',inline:'center',behavior:reduz?'auto':'smooth'});agenda()}
 const para=()=>{auto=false;agenda()};
 tabs.forEach((b,i)=>{b.onclick=()=>{para();mostra(i)};
  b.onkeydown=e=>{const k=e.key,n=tabs.length;if(k==='ArrowDown'||k==='ArrowRight'){e.preventDefault();para();mostra((i+1)%n,1)}if(k==='ArrowUp'||k==='ArrowLeft'){e.preventDefault();para();mostra((i+n-1)%n,1)}}});
 new IntersectionObserver(es=>{visivel=es[0].isIntersecting;if(visivel&&!pn[atual].classList.contains('in'))mostra(atual);else agenda()},{threshold:.4}).observe(box);
 addEventListener('resize',move);move();
})();
// simulador
const f=()=>{const a=+$('#a').value,b=+$('#b').value,c=+$('#c').value;$('#av').textContent=a;$('#bv').textContent='R$ '+b;$('#cv').textContent=c+' min';$('#t').textContent='R$ '+Math.round(a*b*c/60*22).toLocaleString('pt-BR')};
['a','b','c'].forEach(i=>$('#'+i).oninput=f);f();
/* contador: o total sobe de zero na primeira vez que aparece */
(()=>{const t=$('#t');if(!t||matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
 let feito=false,mexeu=false;['a','b','c'].forEach(i=>$('#'+i).addEventListener('input',()=>mexeu=true));
 new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting||feito)return;feito=true;o.disconnect();const alvo=+t.textContent.replace(/\D/g,''),t0=performance.now(),D=900;
  const passo=n=>{const k=Math.min(1,(n-t0)/D),e=1-Math.pow(1-k,3);if(mexeu)return f();t.textContent='R$ '+Math.round(alvo*e).toLocaleString('pt-BR');if(k<1)requestAnimationFrame(passo)};requestAnimationFrame(passo)},{threshold:.6}).observe(t)})();
/* calculadora: troca de escala */
(()=>{
 const P=[['Ana',3],['Bruno',1],['Carla',4],['Diego',2]],D=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
 const NOME={M:'Manhã',T:'Tarde',N:'Noite',D:'Dia 12h',F:'Folga'};
 const R={'5x2':{e:['MMMMMFF','TTTTTFF','FNNNNNF','FFMMMMM'],h:['44h','44h','44h','44h'],t:'5 dias de trabalho, 2 de folga'},
  '6x1':{e:['MMMMMMF','TTTTTFT','NNNFNNN','FMMMMMM'],h:['44h','44h','44h','44h'],t:'6 dias de trabalho, 1 de folga'},
  '12x36':{e:['DFDFDFD','FDFDFDF','NFNFNFN','FNFNFNF'],h:['48h','36h','48h','36h'],t:'12h de trabalho, 36h de descanso'}};
 const g=document.getElementById('grade'),lg=document.getElementById('leg'),res=document.getElementById('res');
 if(!g)return;
 const reduz=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function monta(r){
  const x=R[r];let h='<span></span>'+D.map(d=>`<span class="h">${d}</span>`).join('')+'<span class="h hh">Semana</span>';
  P.forEach(([n,f],i)=>{h+=`<span class="pe"><img src="images/equipe/pessoa-${f}.webp" alt=""><span>${n}</span></span>`+[...x.e[i]].map(c=>`<span class="c ${c}" title="${NOME[c]}">${c}</span>`).join('')+`<span class="hr">${x.h[i]}</span>`});
  h+='<span class="lin"></span><span class="cob cl">Cobertura</span><span class="cob cx"></span>'+D.map((_,d)=>{const q=x.e.filter(l=>l[d]!=='F').length;return `<span class="cob cv">${q}/4<i style="transform:scaleX(${q/4})"></i></span>`}).join('')+'<span class="cob hh"></span>';
  g.innerHTML=h;
  const usados=[...new Set(x.e.join(''))];
  lg.innerHTML=['M','T','N','D','F'].filter(c=>usados.includes(c)).map(c=>`<span><i class="${c}" style="background:var(--c${c})"></i>${NOME[c]}</span>`).join('');
  res.innerHTML=`<strong>${r}</strong> · ${x.t}`;
 }
 document.querySelectorAll('.seg button').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('.seg button').forEach(o=>o.setAttribute('aria-pressed',o===b));
  if(reduz){monta(b.dataset.r);return}
  g.classList.add('troca');setTimeout(()=>{monta(b.dataset.r);requestAnimationFrame(()=>g.classList.remove('troca'))},150);
 }));
 monta('5x2');
})();

/* movimento: ordem das peças e entrada ao rolar */
(()=>{
 const reduz=matchMedia('(prefers-reduced-motion: reduce)').matches;
 document.querySelectorAll('.pnl').forEach(pn=>{
  pn.querySelectorAll('.tx>*').forEach((e,i)=>e.style.setProperty('--i',i));
  pn.querySelectorAll('.ok li').forEach((e,i)=>e.style.setProperty('--i',i+2));
  pn.querySelectorAll('.ill>:not(defs)').forEach((e,i)=>e.style.setProperty('--i',Math.min(i,16)));
 });
 document.querySelectorAll('.hero .w>div:first-child>*').forEach((e,i)=>e.style.setProperty('--i',i));
 if(reduz||!('IntersectionObserver' in window))return;
 const grupos=['.s .top>p','.s .tag','.s .l','.sc .col','.jt .card','.lei .it','.pas li','.pas .btn','.sim','.vd','.calc .w>div','.calc .es','#faq details','.form','.cartao-form','.dif article','.foto-circulo','.foto-nr1','.resultados .pares article','.institucional p','.institucional .btn'];
 const vistos=new Set();
 grupos.forEach(sel=>document.querySelectorAll(sel).forEach(e=>{
  if(vistos.has(e)||e.closest('.hero .w>div:first-child'))return;vistos.add(e);e.classList.add('rv');
  const irmaos=[...e.parentElement.children].filter(x=>x.matches(sel));e.style.setProperty('--i',Math.max(0,irmaos.indexOf(e)));
 }));
 const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting||x.boundingClientRect.top<0){x.target.classList.add('vis');io.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px'});
 // subir da máscara: títulos de seção (menos o do antes e depois, que tem o riscar e trocar)
 document.querySelectorAll('.s h2,.calc h2').forEach(h=>{if(h.closest('.sc'))return;h.innerHTML='<span class="mr-i">'+h.innerHTML+'</span>';h.classList.add('mr','rv')});
 const rt=document.getElementById('rt');if(rt){rt.classList.add('rv')}
 document.querySelectorAll('.rv').forEach(e=>io.observe(e));
 // rolagem rápida: o que já passou do fim da tela aparece mesmo sem o aviso do observador
 let pend=0;addEventListener('scroll',()=>{if(pend)return;pend=requestAnimationFrame(()=>{pend=0;document.querySelectorAll('.rv:not(.vis)').forEach(e=>{if(e.getBoundingClientRect().top<innerHeight){e.classList.add('vis');io.unobserve(e)}})})},{passive:true});
})();

/* carrossel dos destaques: duplica a lista (cópia escondida do leitor de tela) e permite pausar */
(()=>{const f=document.querySelector('.fatos'),ul=f&&f.querySelector('ul.trilho');if(!ul)return;
 const vao=document.createElement('div');vao.className='vao';ul.parentNode.insertBefore(vao,ul);vao.appendChild(ul);
 [...ul.children].forEach(li=>{const c=li.cloneNode(true);c.setAttribute('aria-hidden','true');ul.appendChild(c)});
 vao.tabIndex=0;vao.setAttribute('role','button');vao.title='Clique para pausar ou continuar';
 const alterna=()=>f.classList.toggle('parado');
 vao.addEventListener('click',e=>{if(e.target.closest('a'))return;alterna()});vao.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();alterna()}});
})();
/* aviso da 6x1: o X fecha e o aviso fica fechado até o fim da visita */
(()=>{const a=document.querySelector('.aviso');if(!a)return;
 try{if(sessionStorage.getItem('pa-aviso-6x1')){a.remove();return}}catch(e){}
 a.querySelector('.fecha').addEventListener('click',()=>{try{sessionStorage.setItem('pa-aviso-6x1','1')}catch(e){}
  const tira=()=>a.remove();if(matchMedia('(prefers-reduced-motion: reduce)').matches)return tira();
  a.classList.add('sai');a.addEventListener('transitionend',tira,{once:true});setTimeout(tira,400)});
})();

/* jeitos de trabalhar: o clique vira o cartão; leitor de tela lê só a face visível */
document.querySelectorAll('.jt .card').forEach(b=>b.addEventListener('click',()=>{const v=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',v);b.querySelector('.fr').setAttribute('aria-hidden',v);b.querySelector('.vs').setAttribute('aria-hidden',!v)}));


/* anéis do hero: em cada círculo, um traço acende e dois ficam apagados; a onda vai de dentro para fora, com no máximo 2 círculos juntos */
(()=>{
 const svg=document.querySelector('.rings');
 if(!svg)return;
 const ns='http://www.w3.org/2000/svg';
 const aneis=[];
 [...svg.querySelectorAll('circle')].forEach(c=>{
  const r=+c.getAttribute('r'), partes=(c.getAttribute('stroke-dasharray')||'0 0').split(/[ ,]+/).map(Number);
  const traco=partes[0], vao=partes[1]||0, passo=traco+vao, volta=2*Math.PI*r, off=+(c.getAttribute('stroke-dashoffset')||0);
  const g=document.createElementNS(ns,'g');
  g.setAttribute('class','anel');
  const lista=[];
  const ponto=d=>{const a=d/r;return [300+r*Math.cos(a),300+r*Math.sin(a)]};
  for(let k=-2;k<Math.ceil(volta/passo)+2;k++){
   const ini=-off+k*passo, fim=ini+traco;
   if(ini>=volta||fim<=0)continue;
   const a=Math.max(0,ini), b=Math.min(volta,fim);
   if(b-a<2)continue;
   const p1=ponto(a), p2=ponto(b), path=document.createElementNS(ns,'path');
   path.setAttribute('class','traco');
   path.setAttribute('d','M'+p1[0]+' '+p1[1]+' A'+r+' '+r+' 0 '+(b-a>Math.PI*r?1:0)+' 1 '+p2[0]+' '+p2[1]);
   g.appendChild(path);
   lista.push(path);
  }
  svg.appendChild(g);
  aneis.push(lista);
  c.remove();
 });
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!aneis.length)return;
 let passo=0;
 const anda=()=>{
  const frente=Math.floor(passo/3)%aneis.length;
  const ativos=new Set([frente,(frente+1)%aneis.length]);
  aneis.forEach((lista,ri)=>{
   lista.forEach((p,i)=>{
    const ligado=ativos.has(ri)&&(((i-passo+ri)%3)+3)%3===0;
    p.classList.toggle('aceso',ligado);
   });
  });
  passo++;
 };
 anda();
 setInterval(anda,650);
})();

/* WhatsApp flutuante: aparece depois do topo e some perto do formulário */
(()=>{
 const zap=document.getElementById('whats');
 const inicio=document.querySelector('.hero');
 const fim=document.querySelector('#contato');
 const pedido=document.querySelector('#demonstracao');
 if(!zap||!inicio||!fim||!('IntersectionObserver' in window))return;
 document.documentElement.classList.add('js-whats');
 const vistos={inicio:true,fim:false,pedido:false};
 const atualiza=()=>zap.classList.toggle('whats--visivel',!vistos.inicio&&!vistos.fim&&!vistos.pedido);
 const obs=new IntersectionObserver(itens=>{
  itens.forEach(i=>{
   if(i.target===inicio)vistos.inicio=i.isIntersecting;
   else if(i.target===pedido)vistos.pedido=i.isIntersecting;
   else vistos.fim=i.isIntersecting;
  });
  atualiza();
 });
 obs.observe(inicio);
 obs.observe(fim);
 if(pedido)obs.observe(pedido);
})();
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href="#demonstracao"]');
 if(!a)return;
 const alvo=document.querySelector('#demonstracao input[name=nome]');
 setTimeout(()=>{if(alvo&&alvo.offsetParent)alvo.focus({preventScroll:true})},600);
});
