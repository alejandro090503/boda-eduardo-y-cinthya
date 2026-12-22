(function(){
  if(!document.getElementById('hgrSend'))return;
  var API='https://panel-invitados-qr.vercel.app/api/confirmar';
  var URL_BODA='https://boda-eduardo-y-cinthya.vercel.app';
  /* La fecha límite real la manda el panel; este respaldo (el día de la boda; PENDIENTE la fecha límite de los novios) solo si no responde */
  var RESPALDO=new Date('2027-10-16T23:59:59-06:00').getTime();
  var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ERR='err';
  function $(id){return document.getElementById(id);}
  var hi=$('hgrHi'),boxes=$('hgrBoxes'),pasesEl=$('hgrPases'),menBox=$('hgrMenBox'),menEl=$('hgrMen'),noteEl=$('hgrNote');
  var tray=$('hgrTray'),yes=$('hgrYes'),no=$('hgrNo'),count=$('hgrCount'),countNote=$('hgrCountNote'),menos=$('hgrMenos'),mas=$('hgrMas'),countV=$('hgrCountV');
  var fields=$('hgrFields'),send=$('hgrSend'),sendT=$('hgrSendT'),thanks=$('hgrThanks'),tT=$('hgrThanksT'),tS=$('hgrThanksS'),edit=$('hgrEdit'),fb=$('hgrFb');

  function decode(tok){
    try{
      var b=tok.replace(/-/g,'+').replace(/_/g,'/');while(b.length%4)b+='=';
      var bin=atob(b),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
      var p=new TextDecoder().decode(u).split('|');
      return {para:(p[0]||'').trim(),pases:parseInt(p[1],10)||1,menores:parseInt(p[2],10)||0};
    }catch(e){return null;}
  }
  var qs=new URLSearchParams(location.search),para='',rawP=1,menores=0,tok=qs.get('i');
  if(tok){var d0=decode(tok);if(d0&&d0.para){para=d0.para;rawP=d0.pases;menores=d0.menores;}}
  if(!para){para=(qs.get('para')||'').trim();rawP=parseInt(qs.get('pases'),10);}
  var asignados=(isNaN(rawP)||rawP<1||rawP>20)?1:rawP,usar=1;
  var estado=null,saved=[],frozen=false,fechaLista=false,anulada=false,respondido=false;

  function cerrado(){return frozen||!fechaLista||anulada;}
  function setFb(t,c){fb.textContent=t||'';fb.className='hgr-fb'+(c?' '+c:'');}
  function fijarFecha(iso,delPanel){
    var lim=delPanel?(iso?new Date(iso).getTime():null):RESPALDO;
    if(lim!==null&&isNaN(lim))lim=RESPALDO;
    fechaLista=true;frozen=lim!==null&&Date.now()>lim;
  }
  function pintaHeader(){
    if(para){hi.textContent=para;hi.style.display='';}
    pasesEl.textContent=asignados;boxes.style.display=para?'flex':'none';
    menBox.style.display=menores>0?'':'none';menEl.textContent=menores;
    noteEl.textContent=!para?'':asignados===1?'Hemos reservado un lugar para ti.':'Hemos reservado '+asignados+' lugares en tu honor.';
  }
  function renderFields(){
    Array.prototype.forEach.call(fields.querySelectorAll('input'),function(inp,i){saved[i]=inp.value;});
    fields.innerHTML='';
    for(var i=0;i<usar;i++){
      var inp=document.createElement('input');inp.type='text';inp.className='rsvp-input hgr-input';
      inp.placeholder=usar===1?'Tu nombre completo':'Nombre completo del invitado '+(i+1);
      inp.setAttribute('aria-label',inp.placeholder);inp.autocomplete='off';inp.maxLength=60;inp.disabled=cerrado();
      inp.value=saved[i]||'';
      (function(k){inp.addEventListener('input',function(){saved[k]=this.value;this.classList.remove('falta');});})(i);
      fields.appendChild(inp);
    }
  }
  function pintaContador(){
    var c=cerrado();countV.textContent=usar;
    menos.disabled=c||usar<=1;mas.disabled=c||usar>=asignados;
    countNote.textContent=asignados===1?'Tienes 1 pase reservado para ti.':'Tienes '+asignados+' pases reservados. Confirma el nombre y número de pases que vayas a ocupar.';
    count.querySelector('.hgr-count-row').style.display=asignados>1?'flex':'none';
  }
  function setPases(n){n=Math.max(1,Math.min(asignados,n));if(n===usar)return;usar=n;pintaContador();renderFields();setFb('');}
  menos.addEventListener('click',function(){if(!cerrado())setPases(usar-1);});
  mas.addEventListener('click',function(){if(!cerrado())setPases(usar+1);});

  function select(e){
    estado=e;yes.classList.toggle('on',e==='confirmado');no.classList.toggle('on',e==='declino');
    if(e==='confirmado'){count.style.display='block';pintaContador();renderFields();fields.style.display='grid';}
    else{count.style.display='none';fields.style.display='none';fields.innerHTML='';}
  }
  yes.addEventListener('click',function(){if(!cerrado()){select('confirmado');setFb('');}});
  no.addEventListener('click',function(){if(!cerrado()){select('declino');setFb('');}});

  function gracias(e,nombres){
    if(e==='confirmado'){
      tT.textContent='¡Gracias por confirmar!';
      tS.textContent=nombres.length===1?'Te esperamos, '+nombres[0]+'.':'Confirmamos '+nombres.length+' lugares: '+nombres.join(', ')+'.';
    }else{
      tT.textContent='Gracias por avisarnos';
      tS.textContent='Lamentamos que no puedas acompañarnos. Te vamos a extrañar.';
    }
    tray.style.display='none';thanks.style.display='';edit.disabled=cerrado();edit.style.display=anulada?'none':'';setFb('');
  }
  edit.addEventListener('click',function(){if(cerrado())return;thanks.style.display='none';tray.style.display='';setFb('');});

  function confetti(){
    if(RM||!Element.prototype.animate)return;
    for(var i=0;i<46;i++){
      var c=new Image();c.className='hgr-pet';c.alt='';c.src='oleo/petalo'+(i%3+1)+'.webp';c.style.left=Math.random()*100+'vw';document.body.appendChild(c);
      c.animate([{transform:'translate3d(0,0,0) rotate(0)'},{transform:'translate3d('+(Math.random()*160-80)+'px,'+(innerHeight+80)+'px,0) rotate('+(Math.random()*620-310)+'deg)'}],{duration:3200+Math.random()*2200,delay:Math.random()*700,fill:'backwards',easing:'cubic-bezier(.3,.4,.6,1)'}).onfinish=(function(el){return function(){el.remove();};})(c);
    }
  }

  function cierra(msg){
    send.disabled=yes.disabled=no.disabled=menos.disabled=mas.disabled=true;
    Array.prototype.forEach.call(fields.querySelectorAll('input'),function(i){i.disabled=true;});
    if(msg)setFb(msg,ERR);
  }
  function applyFreeze(){
    if(anulada)return;
    if(frozen){edit.disabled=true;sendT.textContent='Fecha límite alcanzada';cierra('');setFb('El periodo de confirmación ya cerró.',ERR);return;}
    if(para&&fechaLista){send.disabled=yes.disabled=no.disabled=false;edit.disabled=false;sendT.textContent=respondido?'Actualizar respuesta':'Confirmar asistencia';if(estado==='confirmado'){pintaContador();renderFields();}}
  }

  pintaHeader();
  send.disabled=yes.disabled=no.disabled=true;
  if(para){
    fetch(API+'?nombre='+encodeURIComponent(para)+'&url_boda='+encodeURIComponent(URL_BODA))
      .then(function(r){return r.json();})
      .then(function(resp){
        var boda=resp&&resp.boda;
        fijarFecha(boda?boda.fecha_limite_rsvp:null,!!boda);
        var d=resp&&resp.invitado;
        if(!d){anulada=true;edit.style.display='none';boxes.style.display='none';cierra('Esta invitación ya no está disponible. Contacta a los novios.');return;}
        if(typeof d.pases==='number'&&d.pases>0&&d.pases<=20)asignados=d.pases;
        if(usar>asignados)usar=asignados;
        pintaHeader();
        respondido=d.estado==='confirmado'||d.estado==='declino';
        if(respondido){
          if(d.nombres_confirmados&&d.nombres_confirmados.length)saved=d.nombres_confirmados.slice();
          usar=Math.min(asignados,Math.max(1,saved.length));
          select(d.estado);gracias(d.estado,d.nombres_confirmados||[]);
        }
        applyFreeze();
      })
      .catch(function(){fijarFecha(null,false);setFb('No pudimos cargar tu invitación. Recarga la página.',ERR);applyFreeze();});
  }else{
    cierra('Abre el enlace personalizado que te enviaron para confirmar tu asistencia.');
  }

  send.addEventListener('click',function(){
    if(cerrado()||!para||send.disabled)return;
    if(!estado){setFb('Por favor elige si podrás acompañarnos.',ERR);return;}
    var nombres=[];
    if(estado==='confirmado'){
      var ins=fields.querySelectorAll('input');
      for(var i=0;i<ins.length;i++){var v=ins[i].value.trim();if(v)nombres.push(v);}
      if(!nombres.length){setFb('Escribe al menos un nombre.',ERR);return;}
      for(var k=0;k<ins.length;k++){
        if(/[&\/+,]|\sand\s/i.test(ins[k].value.trim())){ins[k].classList.add('falta');setFb('Escribe un solo nombre por campo. Si asisten más personas, sube el contador y escribe cada nombre en su campo.',ERR);ins[k].focus({preventScroll:true});return;}
      }
      if(nombres.length<usar){
        var faltan=usar-nombres.length,primero=null;
        for(var j=0;j<ins.length;j++){var vacio=!ins[j].value.trim();ins[j].classList.toggle('falta',vacio);if(vacio&&!primero)primero=ins[j];}
        setFb('Elegiste '+usar+' pases pero escribiste '+nombres.length+' nombre'+(nombres.length===1?'':'s')+'. Escribe '+(faltan===1?'el nombre que falta':'los '+faltan+' nombres que faltan')+' o baja el contador a los pases que vas a utilizar.',ERR);
        if(primero)primero.focus({preventScroll:true});return;
      }
    }
    send.disabled=true;sendT.textContent='Enviando...';setFb('');
    fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nombre:para,url_boda:URL_BODA,estado:estado,pases_confirmados:estado==='confirmado'?nombres.length:0,nombres_confirmados:estado==='confirmado'?nombres:[]})})
      .then(function(r){return r.json().catch(function(){return null;}).then(function(d){return {ok:r.ok,d:d};});})
      .then(function(res){
        send.disabled=false;
        if(res.ok&&res.d&&res.d.ok){
          respondido=true;saved=nombres.slice();sendT.textContent='Actualizar respuesta';
          gracias(estado,nombres);if(estado==='confirmado')confetti();return;
        }
        sendT.textContent=respondido?'Actualizar respuesta':'Confirmar asistencia';
        var err=res.d&&res.d.error;
        if(err==='rsvp_cerrado'){frozen=true;applyFreeze();return;}
        if(err==='invitacion_no_disponible'||err==='invitacion_borrada'){anulada=true;edit.style.display='none';cierra('Esta invitación ya no está disponible. Contacta a los novios para un enlace nuevo.');return;}
        setFb(err==='no_match'?'No pudimos identificar tu invitación. Abre el enlace personalizado que te enviaron.':'Hubo un problema al enviar. Inténtalo de nuevo.',ERR);
      })
      .catch(function(){send.disabled=false;sendT.textContent=respondido?'Actualizar respuesta':'Confirmar asistencia';setFb('Sin conexión. Verifica tu internet e inténtalo de nuevo.',ERR);});
  });
})();

