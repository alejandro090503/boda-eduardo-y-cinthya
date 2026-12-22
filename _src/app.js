/* Al llegar las piezas de Flow: subir oleo/sobre.mp4 y oleo/portada.mp4 y poner true */
var VIDEO_SOBRE=false, VIDEO_PORTADA=false;
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches, $=function(i){return document.getElementById(i)};
document.body.classList.add('cerrado');
if('scrollRestoration' in history)history.scrollRestoration='manual';
/* aparición */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('ve');io.unobserve(e.target)}})},{rootMargin:'0px 0px -12% 0px'});
function activar(){document.querySelectorAll('.r').forEach(function(n){io.observe(n)})}
/* música */
var au=$('music'),mb=$('music-btn');
mb.addEventListener('click',function(){if(au.paused){var p=au.play();if(p&&p.catch)p.catch(function(){})}else au.pause()});
['play','pause'].forEach(function(ev){au.addEventListener(ev,function(){mb.classList.toggle('is-playing',!au.paused);mb.setAttribute('aria-label',au.paused?'Reproducir música':'Pausar música')})});
/* sobre */
(function(){
  var s=$('sobre'),ya=false,fin=false,v=null;
  if(VIDEO_SOBRE&&!RM){v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src='oleo/sobre.mp4';s.insertBefore(v,s.lastElementChild)}
  function entrar(){if(fin)return;fin=true;s.classList.add('ido');document.body.classList.remove('cerrado');window.scrollTo(0,0);document.documentElement.classList.add('listo');activar();setTimeout(recorrido,2500)}
  s.addEventListener('click',function(){if(ya)return;ya=true;s.classList.add('corre');var p=au.play();if(p&&p.catch)p.catch(function(){});
    if(v){v.onended=entrar;v.onerror=entrar;v.play().catch(entrar);setTimeout(entrar,9500)}else setTimeout(entrar,250)});
})();
if(VIDEO_PORTADA&&!RM){var pv=document.createElement('video');pv.muted=pv.loop=pv.autoplay=pv.playsInline=true;pv.poster='oleo/portada.webp';pv.src='oleo/portada.mp4';$('porImg').replaceWith(pv)}
/* recorrido automático: se detiene para siempre al primer toque */
function recorrido(){
  if(RM||document.hidden||location.hash||/noauto/.test(location.search)||window.__toco)return;
  var y=scrollY,t0=null,ini=null,vivo=true,ev=['wheel','touchstart','pointerdown','keydown'];
  function alto(){vivo=false;ev.forEach(function(e){removeEventListener(e,alto,true)})}
  ev.forEach(function(e){addEventListener(e,alto,{passive:true,capture:true})});
  requestAnimationFrame(function f(t){if(!vivo)return;if(t0===null)t0=ini=t;var d=Math.min(60,t-t0)/1000;t0=t;
    if(Math.abs(scrollY-y)>40)return alto();
    y+=d*37*Math.min(1,(t-ini)/1000);scrollTo(0,y);if(y+innerHeight>=document.documentElement.scrollHeight-2)return alto();requestAnimationFrame(f)});
}
['touchstart','wheel','keydown'].forEach(function(e){addEventListener(e,function(){if(document.documentElement.classList.contains('listo'))window.__toco=true},{passive:true})});
/* contador: un pétalo cae con cada segundo */
(function(){
  var T=new Date('2027-10-16T17:00:00-06:00').getTime(),rosa=$('rosa'),vis=false,k=0; // PENDIENTE: hora real
  new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(rosa);
  function dd(n){return(n<10?'0':'')+n}
  function tic(){var s=Math.max(0,Math.floor((T-Date.now())/1000));$('cdD').textContent=Math.floor(s/86400);$('cdH').textContent=dd(Math.floor(s/3600)%24);$('cdM').textContent=dd(Math.floor(s/60)%60);$('cdS').textContent=dd(s%60);
    if(vis&&!RM&&rosa.animate){k++;var i=new Image();i.className='pet';i.alt='';i.src='oleo/petalo'+(k%3+1)+'.webp';rosa.appendChild(i);var l=(k%2?1:-1)*(30+Math.random()*95),g=Math.random()*200-100;
      i.animate([{opacity:0,transform:'translate(-50%,0) rotate(0) scale(.7)'},{opacity:1,offset:.12},{transform:'translate(calc(-50% + '+l*.9+'px),130px) rotate('+g+'deg) rotateY(70deg)',opacity:1,offset:.55},{opacity:0,transform:'translate(calc(-50% + '+l*.55+'px),330px) rotate('+g*2+'deg) rotateY(10deg)'}],{duration:5200,easing:'cubic-bezier(.35,.1,.65,1)'}).onfinish=function(){i.remove()}}}
  tic();setInterval(tic,1000);
  $('cal').addEventListener('click',function(){var f='BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Elysium//ES\r\nBEGIN:VEVENT\r\nUID:eduardo-cinthya-2027@elysium\r\nDTSTAMP:20261222T000000Z\r\nDTSTART;VALUE=DATE:20271016\r\nDTEND;VALUE=DATE:20271017\r\nSUMMARY:Boda de Eduardo y Cinthya\r\nURL:https://boda-eduardo-y-cinthya.vercel.app\r\nEND:VEVENT\r\nEND:VCALENDAR',a=document.createElement('a');a.href=URL.createObjectURL(new Blob([f],{type:'text/calendar'}));a.download='boda-eduardo-y-cinthya.ics';a.click()});
})();
/* profundidad dentro de los arcos */
(function(){var A=[].slice.call(document.querySelectorAll('[data-py]')),q=false;if(RM)return;
  addEventListener('scroll',function(){if(q)return;q=true;requestAnimationFrame(function(){q=false;A.forEach(function(a){var b=a.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight)return;var p=(b.top+b.height/2)/innerHeight;a.firstElementChild.style.setProperty('--py',(-10*Math.min(1,Math.max(0,p))).toFixed(2)+'%')})})},{passive:true})})();
/* galería */
(function(){
  var st=$('gx'),ring=$('gxr'),n=8,ang=0,vel=0,drag=false,lx=0,mov=0,vis=false,at=0,lb=$('gxl'),li=lb.querySelector('img');
  for(var i=0;i<n;i++){var b=document.createElement('button');b.type='button';b.className='gx-item';b.style.setProperty('--i',i);b.setAttribute('aria-label','Ver pintura '+(i+1));b.innerHTML='<img alt="" draggable="false" src="oleo/g'+(i+1)+'.webp">';ring.appendChild(b)}
  var it=[].slice.call(ring.children);
  function pinta(){ring.style.transform='translateZ(-'+it[0].offsetWidth*1.36+'px) rotateY('+ang+'deg)';it.forEach(function(e,k){var c=Math.cos((ang+k*45)*Math.PI/180);e.style.filter='brightness('+(.34+.66*Math.pow((c+1)/2,1.6)).toFixed(3)+')'})}
  function f(){if(!vis)return;if(!drag){vel*=.95;ang+=(RM?0:-.11)+vel}pinta();requestAnimationFrame(f)}
  new IntersectionObserver(function(e){var v=e[0].isIntersecting;if(v&&!vis){vis=true;requestAnimationFrame(f)}vis=v}).observe(st);
  st.addEventListener('pointerdown',function(e){drag=true;mov=0;vel=0;lx=e.clientX});
  addEventListener('pointermove',function(e){if(!drag)return;var d=e.clientX-lx;lx=e.clientX;mov+=Math.abs(d);vel=d*.3;ang+=vel});
  ['pointerup','pointercancel'].forEach(function(x){addEventListener(x,function(){drag=false})});
  it.forEach(function(b){b.addEventListener('click',function(){if(mov>6)return;li.src=b.firstChild.src;lb.hidden=false;at=Date.now()})});
  lb.addEventListener('click',function(){if(Date.now()-at>400)lb.hidden=true});addEventListener('keydown',function(e){if(e.key==='Escape'){lb.hidden=true;cierraM()}});
  pinta();
})();
/* sobre de regalos */
(function(){var e=$('sbE'),h=$('sbH'),m=$('sbM');function t(){var o=e.classList.toggle('is-open');m.classList.toggle('is-open',o);e.setAttribute('aria-expanded',o);h.textContent=o?'Toca para cerrar':'Toca para abrir'}e.onclick=t;h.onclick=t})();
/* álbum */
if(new Date()>=new Date(2027,9,16)){$('alb').hidden=false;$('albA').hidden=true}
/* menú */
function cierraM(){$('mnP').classList.remove('ab');$('mnB').setAttribute('aria-expanded','false')}
document.querySelectorAll('[data-nav]').forEach(function(s){var a=document.createElement('a');a.href='#'+s.id;a.textContent=s.dataset.nav;a.onclick=function(e){e.preventDefault();cierraM();s.scrollIntoView({behavior:RM?'auto':'smooth'})};$('mnN').appendChild(a)});
$('mnB').onclick=function(){$('mnP').classList.add('ab');this.setAttribute('aria-expanded','true')};$('mnX').onclick=cierraM;
