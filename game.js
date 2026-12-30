{
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)],app=$('#app');
const KEY='lituk-quest-v1';
const CH={1:B('Values','Valores'),2:B('What is the UK?','¿Qué es el Reino Unido?'),3:B('History','Historia'),4:B('Society','Sociedad'),5:B('Government and law','Gobierno y ley')};
const RANKS=[[0,B('Tourist','Turista')],[250,B('Visitor','Visitante')],[700,B('Student','Estudiante')],[1300,B('Resident','Residente')],[2100,B('Settled','Residente permanente')],[3000,B('Citizen','Ciudadanía')],[4200,B('Knight of the Realm','Orden del Reino')]];
const MEDALS=[['first',B('First mission','Primera misión'),()=>Object.keys(st.done).length>0],['hist',B('Historian','Historiadora'),()=>MISSIONS.filter(m=>m.ch===3).every(m=>st.done[m.id])],['all',B('Map complete','Mapa completo'),()=>MISSIONS.every(m=>st.done[m.id])],['three',B('Flawless duel','Guardián perfecto'),()=>Object.values(st.done).includes(3)],['streak',B('Streak of 15','Racha de 15'),()=>st.best.streak>=15],['order',B('Time master','Maestra del tiempo'),()=>st.best.order>=5],['exam',B('Test passed','Examen aprobado'),()=>st.best.exam>=18],['full',B('24 out of 24','24 de 24'),()=>st.best.exam===24]];

/* Preguntas con identificador fijo */
const BANK={};
MISSIONS.forEach((m,mi)=>{m.i=mi;const add=(q,id)=>{q.id=id;q.m=m;BANK[id]=q};m.zones.forEach((z,zi)=>z.q.forEach((q,i)=>add(q,`${m.id}-${zi}-${i}`)));m.boss.forEach((q,i)=>add(q,`${m.id}-b-${i}`));m.all=[...m.zones.flatMap(z=>z.q),...m.boss]});

/* Partida guardada */
const num=(v,a=0,b=1e6)=>Math.max(a,Math.min(b,Math.floor(+v)||0));
function clean(o){o=o&&typeof o==='object'?o:{};const r={xp:num(o.xp),done:{},zone:{},miss:{},best:{exam:num(o.best?.exam,0,24),order:num(o.best?.order),year:num(o.best?.year),who:num(o.best?.who),streak:num(o.best?.streak)},med:{},snd:o.snd!==false,free:!!o.free,lang:o.lang==='es'?'es':'en',exam:null};
  for(const m of MISSIONS){if(o.done?.[m.id])r.done[m.id]=num(o.done[m.id],1,3);if(o.zone?.[m.id])r.zone[m.id]=num(o.zone[m.id],0,m.zones.length)}
  for(const k in o.miss||{})if(BANK[k])r.miss[k]=num(o.miss[k],1,2);
  for(const [k] of MEDALS)if(o.med?.[k])r.med[k]=1;
  const e=o.exam;if(e&&Array.isArray(e.q)&&e.q.length===24&&e.q.every(i=>BANK[i])&&Array.isArray(e.a)&&Array.isArray(e.p))r.exam={q:e.q,cur:num(e.cur,0,23),end:+e.end||0,
    a:e.q.map((_,i)=>(Array.isArray(e.a[i])?e.a[i]:[]).map(v=>num(v,0,3))),p:e.q.map((id,i)=>{const n=BANK[id].o.length,p=e.p[i];return Array.isArray(p)&&p.length===n&&new Set(p).size===n&&p.every(v=>v>=0&&v<n)?p.map(Number):[...Array(n).keys()]})};
  return r}
let st;try{st=clean(JSON.parse(localStorage.getItem(KEY)))}catch{st=clean()}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch{}};
const applyLang=()=>{const e=document.documentElement,b=$('#lang');e.classList.toggle('es',st.lang==='es');e.lang=st.lang;b.textContent=st.lang==='es'?'EN':'ES';b.setAttribute('aria-label',st.lang==='es'?'Switch to English':'Cambiar a español');b.title=st.lang==='es'?'English':'Español';$('#cfg').setAttribute('aria-label',X('Options','Opciones'));$('#nav').setAttribute('aria-label',X('Sections','Secciones'))};applyLang();
let run=0,timer=0,sel=null,talk=0;

/* Sonido */
let ac;const tone=(f,t=0,l=.09,ty='square',v=.05)=>{if(!st.snd)return;try{ac=ac||new AudioContext();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+t;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0008,n+l);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+l)}catch{}};
const sfx={ok(){tone(660);tone(990,.08,.14)},no(){tone(180,0,.16,'sawtooth');tone(120,.12,.2,'sawtooth')},click(){tone(440,0,.04)},step(){[0,.15,.3,.45].forEach(t=>tone(220,t,.05,'triangle'))},win(){[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,i*.11,.16))},lose(){[392,330,262,196].forEach((f,i)=>tone(f,i*.16,.2,'triangle',.08))}};

const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const perm=q=>q.tf===undefined?shuffle(q.o.map((_,i)=>i)):[0,1];
const right=(q,i)=>q.tf===undefined?i<q.n:i===q.tf;
const isOk=(q,a)=>a.length===q.n&&a.every(i=>right(q,i));
const answer=q=>q.ox.filter((_,i)=>right(q,i)).join(' + ');
/* What every option is. The right ones first, then the others in the order they were shown */
const explain=(q,p)=>{if(q.full)return `<div class="why ok"><h4>${B('Correct answer: ','Respuesta correcta: ')}${answer(q)}</h4><p>${q.full}</p></div>`;
  const item=i=>`<li><b>${q.ox[i]}</b> ${q.why[i]}</li>`,G=p.filter(i=>right(q,i)),W=p.filter(i=>!right(q,i));
  return `<div class="why ok"><h4>${G.length>1?B('Correct answers','Respuestas correctas'):B('Correct answer','Respuesta correcta')}</h4><ul>${G.map(item).join('')}</ul>${q.x?`<p>${q.x}</p>`:''}</div><div class="why"><h4>${B('The other options','Las otras opciones')}</h4><ul>${W.map(item).join('')}</ul></div>`};
const go=()=>{scrollTo(0,0);app.focus({preventScroll:true})};
const open=m=>st.free||m.i===0||st.done[m.id]||st.done[MISSIONS[m.i-1].id];
const rankOf=()=>RANKS.filter(r=>st.xp>=r[0]).length-1;

let tt;function toast(s){const t=$('#toast');t.innerHTML=s;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)}
function hud(){const i=rankOf(),a=RANKS[i],b=RANKS[i+1];$('#rank').innerHTML=a[1];$('#xpn').textContent=st.xp+' XP';$('#xpbar').style.width=b?(st.xp-a[0])/(b[0]-a[0])*100+'%':'100%'}
function gain(n){const r=rankOf();st.xp+=n;save();hud();if(rankOf()>r){toast(B('Rank up: ','Subes de rango: ')+RANKS[rankOf()][1]);sfx.win()}medals()}
function medals(){for(const [k,n,f] of MEDALS)if(!st.med[k]&&f()){st.med[k]=1;save();toast(B('New medal: ','Medalla nueva: ')+n)}}
function track(q,ok){if(ok){run++;st.best.streak=Math.max(st.best.streak,run);if(st.miss[q.id]&&--st.miss[q.id]<1)delete st.miss[q.id]}else{run=0;st.miss[q.id]=2}save()}

/* Teclado */
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA/.test(e.target.tagName))return;
  if(/^[1-5]$/.test(e.key)){const b=$$('[data-k]')[e.key-1];if(b&&!b.disabled){b.click();e.preventDefault()}}
  if(e.key==='Enter'&&!/BUTTON|A/.test(e.target.tagName)){const b=$('[data-enter]:not([disabled])');if(b){b.click();e.preventDefault()}}});

/* Una pregunta con respuesta inmediata. cb(ok) se llama al responder, next() al continuar */
function ask(host,q,cb,next,label=B('Next','Siguiente')){
  const p=perm(q),picked=[];let shut=false;
  host.innerHTML=`<p class="qt">${q.qx}</p><p class="hint">${q.n===2?B('Choose two answers','Elige dos respuestas'):q.tf!==undefined?B('True or false','Verdadero o falso'):B('Choose one answer','Elige una respuesta')}</p>
   <div class="opts">${p.map((o,i)=>`<button class="opt" data-k data-o="${o}"><i>${i+1}</i><span>${q.ox[o]}</span></button>`).join('')}</div><div class="fb" hidden></div>`;
  const bs=$$('.opt',host),fb=$('.fb',host);
  const close=()=>{shut=true;const ok=isOk(q,picked);bs.forEach(b=>{const o=+b.dataset.o;b.disabled=true;b.classList.remove('sel');if(right(q,o))b.classList.add('good');else if(picked.includes(o))b.classList.add('bad')});
    track(q,ok);ok?sfx.ok():sfx.no();const extra=cb(ok)||'';
    fb.hidden=false;fb.innerHTML=`<p role="status"><strong>${ok?(run>2?B(`Correct! Streak of ${run}`,`¡Correcto! Racha de ${run}`):B('Correct!','¡Correcto!')):B('Not quite.','Casi.')}</strong> ${extra}</p>${explain(q,p)}<div class="next"><button class="btn" data-enter>${label}</button></div>`;
    const b=$('button',fb);b.onclick=()=>{sfx.click();next(ok)};b.focus({preventScroll:true});if(fb.getBoundingClientRect().bottom>innerHeight)fb.scrollIntoView({block:fb.offsetHeight>innerHeight-90?'start':'end'})};
  bs.forEach(b=>b.onclick=()=>{if(shut)return;const o=+b.dataset.o,i=picked.indexOf(o);if(i>=0){picked.splice(i,1);b.classList.remove('sel');return}picked.push(o);b.classList.add('sel');if(picked.length===q.n)close();else sfx.click()})}

/* ---------- Mapa ---------- */
const EX=[79,24];
function vMap(){
  const next=MISSIONS.find(m=>!st.done[m.id]);if(!sel)sel=next||'exam';
  const P=MISSIONS.map(m=>pos(m.lat,m.lon));
  app.innerHTML=`<div class="world"><section class="map" aria-label="${X('Mission map','Mapa de misiones')}"><canvas></canvas>
   <svg viewBox="0 0 100 100" preserveAspectRatio="none">${next&&next.i?`<path d="M${P[next.i-1]}L${P[next.i]}" vector-effect="non-scaling-stroke" fill="none" stroke="#fff4d6" stroke-width="5" stroke-dasharray="6 8"/>`:''}</svg>
   <h1>Life in the UK Quest</h1>
   ${MISSIONS.map((m,i)=>`<button class="node ${st.done[m.id]?'done':open(m)?(m===next?'next':''):'locked'}" data-m="${i}" style="left:${P[i][0]}%;top:${P[i][1]}%" aria-pressed="${sel===m}" aria-label="${X('Mission','Misión')} ${i+1}: ${m.nameX()}, ${m.placeX()}${open(m)?'':X(' (locked)',' (bloqueada)')}">${i+1}</button>`).join('')}
   <button class="node exam" data-m="exam" style="left:${EX[0]}%;top:${EX[1]}%" aria-pressed="${sel==='exam'}" aria-label="${X('Test castle','Castillo del examen')}"></button>
   <img id="walker" class="px" src="${sprite('hero')}" alt=""></section><div class="panel"><section class="box mis" id="mis" aria-live="polite"></section><section class="box" id="me"></section></div></div>`;
  drawMap($('canvas',app),[...P,EX]);
  const w=$('#walker'),place=()=>{const p=sel==='exam'?EX:P[sel.i];w.style.left=p[0]+'%';w.style.top=p[1]-1.6+'%'};place();
  const info=()=>{const b=$('#mis');
    if(sel==='exam'){b.innerHTML=`<div class="top"><div>${img('king')}</div><div><span class="tag">${B(`Test castle`,`Castillo del examen`)}</span><h2>${B(`The final test`,`La prueba final`)}</h2></div></div><p>${B(`24 questions in 45 minutes, no hints. You pass with 18 correct answers. It is the same format as the real test.`,`24 preguntas en 45 minutos, sin pistas. Con 18 aciertos apruebas. Es el mismo formato del examen real.`)}</p><p style="margin:12px 0">${st.best.exam?B(`Your best score: ${st.best.exam} out of 24.`,`Tu mejor resultado: ${st.best.exam} de 24.`):B('Enter whenever you like, even just to see where you are starting from.','Puedes entrar cuando quieras, también para medir desde dónde partes.')}</p><button class="btn gold" data-enter>${st.exam?B('Continue the test','Continuar el examen'):B('Enter the castle','Entrar al castillo')}</button>`;$('.btn',b).onclick=()=>vExam();return}
    const m=sel,z=st.zone[m.id]||0,ok=open(m);
    b.innerHTML=`<div class="top"><div>${img(m.g.k)}</div><div><span class="tag">${B('Mission','Misión')} ${m.i+1} · ${m.place}</span><h2>${m.name}</h2>${st.done[m.id]?`<div>${stars(st.done[m.id])}</div>`:''}</div></div>
     <p>${B('Guardian: ','Guardián: ')}${m.g.n}. ${B(`Handbook chapter ${m.ch}.`,`Capítulo ${m.ch} del manual.`)}</p><ul class="zl">${m.zones.map((q,i)=>`<li class="${st.done[m.id]||i<z?'ok':''}">${q.t}</li>`).join('')}<li class="${st.done[m.id]?'ok':''}">${B(`Duel with the guardian`,`Duelo con el guardián`)}</li></ul>
     ${ok?`<div class="row"><button class="btn" data-enter id="play">${st.done[m.id]?B('Replay mission','Repasar misión'):z?B('Continue','Continuar'):B('Start mission','Empezar misión')}</button>${st.done[m.id]||z>=m.zones.length?'<button class="btn alt" id="duel">'+B('Go to the duel','Ir al duelo')+'</button>':''}</div>`:`<p>${icon('lock')} ${B(`Finish mission ${m.i} to unlock it, or turn on free mode in Options.`,`Termina la misión ${m.i} para abrirla, o activa el modo libre en Opciones.`)}</p>`}`;
    $('#play')&&($('#play').onclick=()=>play(m));$('#duel')&&($('#duel').onclick=()=>boss(m))};
  $$('.node',app).forEach(n=>n.onclick=()=>{sel=n.dataset.m==='exam'?'exam':MISSIONS[n.dataset.m];$$('.node',app).forEach(k=>k.setAttribute('aria-pressed',k===n));place();sfx.step();info();if(innerWidth<=860)$('#mis').scrollIntoView({block:'nearest',behavior:'smooth'})});
  info();
  const nm=Object.keys(st.miss).length;
  $('#me').innerHTML=`<h3>${B(`Your progress`,`Tu progreso`)}</h3><div class="stats"><div><b>${Object.keys(st.done).length}/15</b>${B(`missions`,`misiones`)}</div><div><b>${Object.values(st.done).reduce((a,b)=>a+b,0)}/45</b>${B(`stars`,`estrellas`)}</div><div><b>${st.best.streak}</b>${B(`best streak`,`mejor racha`)}</div></div>
   ${nm?`<p style="margin-bottom:12px"><button class="btn alt" id="rep">${B(`Review ${nm} ${nm===1?'mistake':'mistakes'}`,`Repasar ${nm} ${nm===1?'fallo':'fallos'}`)}</button></p>`:''}<div class="meds">${MEDALS.map(([k,n])=>`<span class="${st.med[k]?'':'no'}">${n}</span>`).join('')}</div>`;
  $('#rep')&&($('#rep').onclick=vReview)}
const stars=n=>`<span class="stars" role="img" aria-label="${n} ${X('of 3 stars','de 3 estrellas')}">${[1,2,3].map(i=>icon('star',i<=n?'':'off')).join('')}</span>`;

/* ---------- Misión ---------- */
function shell(m,label,hero=true){clearInterval(timer);
  app.innerHTML=`<div class="play"><div class="prog"><button class="quit">${B(`Back to the map`,`Salir al mapa`)}</button><span>${label}</span></div><div class="stage" style="background-image:url(${scene(m.scene)})">${hero?img('hero','a'):''}${img(m.g.k,'b')}</div><section class="box dlg"><div class="who">${m.g.n}</div><div id="d"></div></section></div>`;
  $('.quit').onclick=()=>{location.hash==='#mapa'?route():location.hash='mapa'};go();return $('#d')}
let relang=()=>{};
function speak(host,lines,done,btn=B('Continue','Seguir')){let i=0;
  const show=()=>{let s=X(...lines[i]);const my=++talk;host.innerHTML=`<p class="say"></p><button class="btn" data-enter>${i<lines.length-1?B('Continue','Seguir'):btn}</button>`;const p=$('.say',host),b=$('button',host);let n=0;
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)n=s.length;p.textContent=s.slice(0,n);p.setAttribute('aria-label',s);
    relang=()=>{if(my!==talk||!p.isConnected)return;s=X(...lines[i]);n=s.length;p.textContent=s;p.setAttribute('aria-label',s)};
    const iv=setInterval(()=>{if(my!==talk||!p.isConnected||n>=s.length){clearInterval(iv);return}n+=2;p.textContent=s.slice(0,n);if(n%6===0)tone(300+Math.random()*60,0,.02,'square',.015)},28);
    b.onclick=()=>{if(n<s.length){n=s.length;p.textContent=s;return}i++;i<lines.length?show():done()};b.focus({preventScroll:true})};show()}
function play(m){sel=m;let z=st.zone[m.id]||0;if(z>=m.zones.length)z=0;const d=shell(m,`${B('Mission','Misión')} ${m.i+1}: ${m.name}`);
  speak(d,z?[[`Here you are again. We carry on at zone ${z+1}.`,`Aquí estás de nuevo. Seguimos en la zona ${z+1}.`]]:m.intro,()=>zone(m,z),B('Accept mission','Aceptar misión'))}
function zone(m,zi){const z=m.zones[zi],d=shell(m,B(`Zone ${zi+1} of ${m.zones.length}`,`Zona ${zi+1} de ${m.zones.length}`));
  d.innerHTML=`<h2 style="padding-top:8px">${z.t}</h2><ul class="facts">${z.f.map(f=>`<li>${f}</li>`).join('')}</ul><h3 class="mh">${B('Dates, places and details','Fechas, lugares y detalles')}</h3><ul class="facts more">${z.more.map(f=>`<li>${f}</li>`).join('')}</ul><p class="tip"><b>${B('Tip:','Truco:')}</b> ${z.tip}</p><button class="btn" data-enter>${B(`Go to the checkpoint (${z.q.length} questions)`,`Ir al control (${z.q.length} preguntas)`)}</button>`;
  $('.btn',d).onclick=()=>{sfx.click();check(m,zi)}}
function check(m,zi){const z=m.zones[zi];let left=[...z.q],first=new Set(z.q),n=0;
  const step=()=>{if(!left.length){st.zone[m.id]=Math.max(st.zone[m.id]||0,zi+1);gain(20);sfx.win();const last=zi===m.zones.length-1,d=shell(m,B('Checkpoint cleared','Control superado'));
      d.innerHTML=`<div class="end" style="padding-top:10px"><h2>${B(`Checkpoint cleared`,`Control superado`)}</h2><p>${n===z.q.length?B('All right first time.','Todas a la primera.'):B(`${n} of ${z.q.length} right first time. The others are in your review list.`,`${n} de ${z.q.length} a la primera. Las otras quedaron en tu lista de repaso.`)} +20 XP. ${B('Game saved.','Partida guardada.')}</p><button class="btn" data-enter>${last?B('Challenge the guardian','Retar al guardián'):B('Next zone','Siguiente zona')}</button></div>`;
      $('.btn',d).onclick=()=>last?boss(m):zone(m,zi+1);$('.btn',d).focus({preventScroll:true});return}
    const q=left.shift(),d=shell(m,`${B('Checkpoint','Control')} · ${B(`${left.length+1} left`,`quedan ${left.length+1}`)}`);
    ask(d,q,ok=>{if(!first.has(q)){if(!ok)left.push(q);return ok?B('Got it this time.','Ahora sí.'):B('It will come back.','Volverá a salir.')}first.delete(q);if(ok){n++;gain(10);$('.stage .b').classList.add('hit');return '+10 XP'}left.push(q);$('.stage .a').classList.add('hit');return B('I’ll ask it again at the end of the checkpoint.','Te la repito al final del control.')},step)};
  step()}
function boss(m){sel=m;const d=shell(m,B('Final duel','Duelo final'));speak(d,[['Time for the duel: 8 questions from the whole mission.','Llegó la hora del duelo: 8 preguntas de toda la misión.'],['You have 3 hearts. Lose all three and you fall. It is the same standard as the test: 75%.','Tienes 3 corazones. Si pierdes los tres, caes. Es la misma exigencia del examen: 75%.']],()=>{
  const qs=shuffle(m.all).slice(0,8);let i=0,life=3,hp=8;
  const step=()=>{if(life<=0||i>=qs.length)return finish();
    const q=qs[i++],h=shell(m,B(`Question ${i} of 8`,`Pregunta ${i} de 8`));const stg=$('.stage');$('.b',stg).classList.add('big');
    const bars=()=>{$$('.bar',stg).forEach(b=>b.remove());stg.insertAdjacentHTML('beforeend',`<div class="bar l" role="img" aria-label="${X(`${life} hearts left`,`Te quedan ${life} corazones`)}">${B('You','Tú')}<br>${[1,2,3].map(k=>icon('heart',k<=life?'':'off')).join('')}</div><div class="bar r">${m.g.n}<i><b style="width:${hp/8*100}%"></b></i></div>`)};bars();
    ask(h,q,ok=>{if(ok){hp--;$('.b',stg).classList.add('hit');const x=10+Math.min(run,5)*2;gain(x);bars();return `+${x} XP`}life--;$('.a',stg).classList.add('hit');bars();return life?B(`${life} ${life===1?'heart':'hearts'} left.`,`Te quedan ${life} ${life===1?'corazón':'corazones'}.`):B('No hearts left.','Sin corazones.')},step,i===8?B('See result','Ver resultado'):B('Next','Siguiente'))};
  const finish=()=>{const won=life>0,h=shell(m,won?B('Victory','Victoria'):B('Defeat','Derrota'));
    if(won){const s=life,old=st.done[m.id]||0;st.done[m.id]=Math.max(old,s);st.zone[m.id]=m.zones.length;save();sfx.win();if(!old)gain(100);medals();const nx=MISSIONS[m.i+1];
      h.innerHTML=`<div class="end" style="padding-top:10px"><h2>${B(`Guardian defeated!`,`¡Guardián vencido!`)}</h2>${stars(s)}<p>“${m.win}”${old?'':' +100 XP.'}</p><div class="row"><button class="btn" data-enter id="n">${nx?B(`Travel to ${nx.placeX&&EN[nx.id].p}`,`Viajar a ${nx.pl}`):B('Go to the test castle','Ir al castillo del examen')}</button>${s<3?'<button class="btn alt" id="r">'+B('Try for 3 stars','Buscar 3 estrellas')+'</button>':''}</div></div>`;
      $('#n').onclick=()=>{sel=m;vMap();go();requestAnimationFrame(()=>requestAnimationFrame(()=>$(`.node[data-m="${nx?nx.i:'exam'}"]`).click()))};$('#r')&&($('#r').onclick=()=>boss(m))}
    else{sfx.lose();h.innerHTML=`<div class="end" style="padding-top:10px"><h2>${B(`You fell, but your progress is safe`,`Has caído, pero no pierdes tu progreso`)}</h2><p>${B(`Your mistakes are in your review list. Read the zones again and come back.`,`Los fallos ya están en tu lista de repaso. Dale otra lectura a las zonas y vuelve.`)}</p><div class="row"><button class="btn" data-enter id="a">${B(`Try again`,`Reintentar`)}</button><button class="btn alt" id="b">${B(`Review the mission`,`Repasar la misión`)}</button></div></div>`;$('#a').onclick=()=>boss(m);$('#b').onclick=()=>zone(m,0)}
    $('.btn',h).focus({preventScroll:true})};
  step()},B('Let’s go!','¡A por ello!'))}

/* ---------- Línea del tiempo ---------- */
let tf={era:'',key:false,q:''};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function vTime(){app.innerHTML=`<div class="wrap"><div class="head"><h1>${B(`Timeline`,`Línea del tiempo`)}</h1><p>${B(`From the Stone Age to King Charles III. A gold square marks the essentials. The handbook says you don’t need to memorise dates of birth or death.`,`De la Edad de Piedra a King Charles III. El cuadrado dorado marca lo imprescindible. El manual aclara que no hay que memorizar fechas de nacimiento ni de muerte.`)}</p></div>
  <div class="tools"><input type="search" id="tq" aria-label="${X('Search the timeline','Buscar en la línea del tiempo')}" placeholder="${X('Search a date or name','Buscar fecha o nombre')}"><button class="chip" id="tk" aria-pressed="${tf.key}">${B(`Essentials only`,`Solo imprescindibles`)}</button><button class="btn gold" id="tg">${B(`Play: put history in order`,`Jugar: ordena la historia`)}</button></div>
  <div class="tools" id="te"><button class="chip" data-e="">${B(`All`,`Todas`)}</button>${ERAS.map(e=>`<button class="chip" data-e="${e[0]}">${e[1]}</button>`).join('')}</div><div id="tl"></div></div>`;
  const draw=()=>{$$('#te .chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.e===tf.era));$('#tk').setAttribute('aria-pressed',tf.key);const w=norm(tf.q);
    const h=ERAS.filter(e=>!tf.era||e[0]===tf.era).map(e=>{const L=TIME.filter(t=>t[5]===e[0]&&(!tf.key||t[6])&&(!w||norm(strip(t.slice(1,5).join(' '))).includes(w)));
      return L.length?`<div class="era"><h2>${e[1]}</h2><span>${e[2]}</span></div><ol class="tl">${L.map(t=>`<li class="${t[6]?'k':''}"><time class="${t[1].length>7?'s':''}">${t[1]}</time><span class="dot"></span><div class="c"><h3>${t[2]}</h3><p>${t[3]?`<em>${t[3]}.</em> `:''}${t[4]}</p></div></li>`).join('')}</ol>`:''}).join('');
    $('#tl').innerHTML=h||`<p class="box">${B('Nothing matches. Try a year, such as 1066, or clear the filters.','No hay nada con esa búsqueda. Prueba con un año, por ejemplo 1066, o quita los filtros.')}</p>`};
  $('#tq').value=tf.q;$('#tq').oninput=e=>{tf.q=e.target.value;draw()};$('#tk').onclick=()=>{tf.key=!tf.key;draw()};$('#tg').onclick=gOrder;$$('#te .chip').forEach(b=>b.onclick=()=>{tf.era=b.dataset.e;draw()});draw()}

/* ---------- Personajes ---------- */
let pf='';
function vPeople(){app.innerHTML=`<div class="wrap"><div class="head"><h1>${B(`People`,`Personajes`)}</h1><p>${B(`${PEOPLE.length} names and what they did. The test often asks you to match a person to an achievement.`,`${PEOPLE.length} nombres con su hazaña. El examen suele pedirte unir persona y logro.`)}</p></div>
  <div class="tools"><input type="search" id="pq" aria-label="${X('Search people','Buscar personaje')}" placeholder="${X('Search a name or achievement','Buscar nombre o logro')}"><button class="btn gold" id="pg">${B(`Play: who was it?`,`Jugar: ¿quién fue?`)}</button></div><div class="tools" id="pt"><button class="chip" data-g="">${B(`All`,`Todos`)}</button>${Object.entries(GROUPS).map(g=>`<button class="chip" data-g="${g[0]}">${g[1]}</button>`).join('')}</div><div class="ppl" id="pl"></div></div>`;
  const draw=()=>{const w=norm($('#pq').value);$$('#pt .chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===pf));$('#pl').innerHTML=PEOPLE.filter(p=>(!pf||p[3]===pf)&&(!w||norm(strip(nameX(p[0])+' '+p[1])).includes(w))).map(p=>`<div><h3>${nameX(p[0])}</h3><p>${p[1]}</p><small>${GROUPS[p[3]]}</small></div>`).join('')||`<div>${B('Nobody matches. Try just the surname.','Nadie con ese nombre. Prueba solo el apellido.')}</div>`};
  $('#pq').oninput=draw;$('#pg').onclick=gWho;$$('#pt .chip').forEach(b=>b.onclick=()=>{pf=b.dataset.g;draw()});draw()}

/* ---------- Arcade ---------- */
function vArcade(){const nm=Object.keys(st.miss).length,A=[['order',B('Put history in order','Ordena la historia'),B('Five events, all mixed up. Tap them from oldest to most recent.','Cinco sucesos revueltos. Tócalos del más antiguo al más reciente.'),st.best.order?B(`Best: ${st.best.order} rounds`,`Récord: ${st.best.order} rondas`):'','field','bruce',gOrder],['year',B('Which year?','¿Qué año fue?'),B('Ten events, four similar dates each.','Diez sucesos, cuatro fechas parecidas.'),st.best.year?B(`Best: ${st.best.year} out of 10`,`Récord: ${st.best.year} de 10`):'','train','victoria',gYear],['who',B('Who was it?','¿Quién fue?'),B('Ten achievements. Find the person.','Diez hazañas. Encuentra al personaje.'),st.best.who?B(`Best: ${st.best.who} out of 10`,`Récord: ${st.best.who} de 10`):'','city','mod',gWho],['rev',B('Rematch','Revancha'),nm?B(`You have ${nm} missed ${nm===1?'question':'questions'}. Each one leaves the list once you get it right twice.`,`Tienes ${nm} ${nm===1?'pregunta fallada':'preguntas falladas'}. Cada una sale de la lista al acertarla dos veces.`):B('Your mistakes are kept here. You have none for now.','Aquí se guardan tus fallos. Por ahora no tienes ninguno.'),'','castle','cromwell',vReview]];
  app.innerHTML=`<div class="wrap"><div class="head"><h1>Arcade</h1></div><div class="arc">${A.map(a=>`<article class="box"><div class="stage" style="background-image:url(${scene(a[4])})">${img('hero','a')}${img(a[5],'b')}</div><div><h2>${a[1]}</h2><p>${a[2]}</p>${a[3]?`<p class="tag">${a[3]}</p>`:''}</div><button class="btn" data-a="${a[0]}" ${a[0]==='rev'&&!nm?'disabled':''}>${B(`Play`,`Jugar`)}</button></article>`).join('')}
  <article class="box wide"><div class="stage" style="background-image:url(${scene('bigben')})">${img('hero','a')}${img('king','b')}</div><div><h2>${B(`Mock test`,`Simulador del examen`)}</h2><p>${B('24 questions, 45 minutes and 18 correct answers to pass.','24 preguntas, 45 minutos y 18 aciertos para aprobar.')} ${st.best.exam?B(`Your best score: ${st.best.exam}.`,`Tu mejor resultado: ${st.best.exam}.`):''}</p></div><button class="btn gold" data-a="exam">${st.exam?B('Continue the test','Continuar el examen'):B('Start the test','Empezar examen')}</button></article></div></div>`;
  $$('[data-a]',app).forEach(b=>b.onclick=()=>b.dataset.a==='exam'?vExam():A.find(a=>a[0]===b.dataset.a)[6]())}
const HOST={who:{scene:'city',g:{n:'Rocker Pixel',k:'mod'}},year:{scene:'train',g:{n:'Queen Victoria',k:'victoria'}},order:{scene:'field',g:{n:'Robert the Bruce',k:'bruce'}},rev:{scene:'castle',g:{n:'Oliver Cromwell',k:'cromwell'}}};
function series(key,qs,again){let i=0,n=0;const step=()=>{if(i>=qs.length){const rec=key!=='rev'&&n>st.best[key];if(rec)st.best[key]=n;save();n>=qs.length*.75?sfx.win():sfx.click();const d=shell(HOST[key],B('Result','Resultado'));d.innerHTML=`<div class="end" style="padding-top:10px"><h2>${n} ${B('out of','de')} ${qs.length}</h2><p>${rec?B('New record!','¡Nuevo récord!'):n>=qs.length*.75?B('Good level: that is a passing score.','Buen nivel: eso es nota de aprobado.'):B('One more round and you’ll improve.','Otra ronda y subes.')}</p><div class="row"><button class="btn" data-enter id="a">${B(`Another round`,`Otra ronda`)}</button><button class="btn alt" id="b">${B(`Back to the arcade`,`Volver al arcade`)}</button></div></div>`;$('#a').onclick=again;$('#b').onclick=()=>{location.hash==='#arcade'?route():location.hash='arcade'};return}
    const q=qs[i++];ask(shell(HOST[key],`${i} ${B('of','de')} ${qs.length}`),q,ok=>{if(ok){n++;gain(5);$('.stage .b').classList.add('hit');return '+5 XP'}$('.stage .a').classList.add('hit');if(!q.m)delete st.miss[q.id];return ''},step)};step()}
const life=p=>{const L=TIME.filter(t=>t[7].split(' · ').some(n=>n===p[0]||n==='Sir '+p[0]||n==='King '+p[0]));return p[1]+(L.length?' '+L.map(t=>`${t[1]}: ${t[2]}.`).join(' '):'')};
function gWho(){series('who',shuffle(PEOPLE).slice(0,10).map(p=>{const L=[p,...shuffle(PEOPLE.filter(o=>o[3]===p[3]&&o!==p)).slice(0,3)];return{id:'who',qx:B(`${p[2]}: who is it?`,`¿Quién fue? ${p[4]}`),o:L.map(o=>o[0]),ox:L.map(o=>nameX(o[0])),why:L.map(life),n:1,x:''}}),gWho)}
function gYear(){const L=TIME.filter(t=>/^\d{4}$/.test(t[1])),say=t=>`${t[2]}. ${t[3]?t[3]+'. ':''}${t[4]}`;series('year',shuffle(L.filter(t=>t[6])).slice(0,10).map(t=>{const near=L.filter(o=>o[0]!==t[0]).sort((a,b)=>Math.abs(a[0]-t[0])-Math.abs(b[0]-t[0])).slice(0,7),O=[t,...shuffle(near).slice(0,3)];return{id:'year',qx:B(`${EN_T(t[2])}: which year?`,`${ES_T(t[2])}: ¿en qué año?`),o:O.map(o=>o[1]),ox:O.map(o=>o[1]),why:O.map(say),n:1,x:''}}),gYear)}
function gOrder(){let round=0,life=3;const next=()=>{const K=TIME.filter(t=>t[6]);let S;do{S=shuffle(K).slice(0,5)}while(new Set(S.map(t=>t[0])).size<5);const R=[...S].sort((a,b)=>a[0]-b[0]);let i=0;
    const d=shell(HOST.order,B(`Round ${round+1} · lives: ${life}`,`Ronda ${round+1} · vidas: ${life}`));
    d.innerHTML=`<p class="qt" style="padding-top:8px">${B(`Tap the oldest first`,`Toca primero lo más antiguo`)}</p><div class="slots">${R.map((_,k)=>`<div class="slot">${k+1}</div>`).join('')}</div><div class="opts">${S.map((t,k)=>`<button class="opt" data-k data-t="${TIME.indexOf(t)}"><i>${k+1}</i><span>${t[2]}</span></button>`).join('')}</div><div id="of"></div>`;
    $$('.opt',d).forEach(b=>b.onclick=()=>{const t=TIME[b.dataset.t];if(t===R[i]){const s=$$('.slot',d)[i++];s.classList.add('on');s.innerHTML=`<b>${t[1]}</b><span>${t[2]}</span>`;b.disabled=true;b.classList.add('good');sfx.ok();if(i===5){round++;if(round>st.best.order)st.best.order=round;gain(25);$('#of').innerHTML='<button class="btn" data-enter>'+B('Next round','Siguiente ronda')+'</button>';$('#of button').onclick=next;$('#of button').focus()}}
      else{life--;sfx.no();b.classList.add('bad');setTimeout(()=>b.classList.remove('bad'),500);$('.prog span').innerHTML=B(`Round ${round+1} · lives: ${life}`,`Ronda ${round+1} · vidas: ${life}`);if(life<1){sfx.lose();$$('.opt',d).forEach(o=>o.disabled=true);$$('.slot',d).forEach((s,k)=>{s.innerHTML=`<b>${R[k][1]}</b><span>${R[k][2]}</span>`});$('#of').innerHTML=`<p style="margin-bottom:12px">${B(`Game over: ${round} ${round===1?'round':'rounds'} completed. The correct order is shown above.`,`Fin de la partida: ${round} ${round===1?'ronda completa':'rondas completas'}. Arriba tienes el orden correcto.`)}</p><button class="btn" data-enter>${B(`Play again`,`Jugar otra vez`)}</button>`;$('#of button').onclick=gOrder;$('#of button').focus();save()}}})};next()}
function vReview(){const qs=shuffle(Object.keys(st.miss)).slice(0,10).map(k=>BANK[k]).filter(Boolean);if(!qs.length){location.hash==='#arcade'?vArcade():location.hash='arcade';return}series('rev',qs,vReview)}

/* ---------- Examen ---------- */
const MIX={1:1,2:2,3:9,4:5,5:7};
function newExam(){const q=shuffle(Object.entries(MIX).flatMap(([c,n])=>shuffle(Object.values(BANK).filter(b=>b.m.ch==c)).slice(0,n))).map(b=>b.id);return{q,a:q.map(()=>[]),p:q.map(i=>perm(BANK[i])),cur:0,end:Date.now()+45*6e4}}
function vExam(){clearInterval(timer);if(!st.exam){st.exam=newExam();save()}const e=st.exam;let arm=false;
  app.innerHTML=`<div class="play"><div class="prog"><button class="quit">${B(`Save and leave`,`Pausar y salir`)}</button><span id="ck" class="clock" role="timer"></span></div><section class="box"><div class="nums"></div><div id="d"></div></section><p style="color:#fff;margin-top:12px">${B(`You can leave and come back, but the clock keeps running, just like at the test centre.`,`Al salir puedes volver, pero el reloj sigue corriendo, como en el centro de examen.`)}</p></div>`;
  $('.quit').onclick=()=>{location.hash==='#mapa'?route():location.hash='mapa'};
  const tick=()=>{const c=$('#ck');if(!c){clearInterval(timer);return}const s=Math.max(0,Math.ceil((e.end-Date.now())/1000));c.textContent=`${String(s/60|0).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;c.classList.toggle('low',s<300);if(!s)grade()};
  const draw=()=>{const q=BANK[e.q[e.cur]],a=e.a[e.cur],left=e.a.filter((x,i)=>x.length<BANK[e.q[i]].n).length;
    $('.nums').innerHTML=e.q.map((_,i)=>`<button class="${i===e.cur?'cur':e.a[i].length===BANK[e.q[i]].n?'has':''}" aria-label="${X('Question','Pregunta')} ${i+1}${e.a[i].length?X(' answered',' respondida'):''}">${i+1}</button>`).join('');$$('.nums button').forEach((b,i)=>b.onclick=()=>{e.cur=i;arm=false;save();draw()});
    $('#d').innerHTML=`<p class="qt">${q.qx}</p><p class="hint">${q.n===2?B('Choose two answers','Elige dos respuestas'):B('Choose one answer','Elige una respuesta')}</p><div class="opts">${e.p[e.cur].map((o,i)=>`<button class="opt ${a.includes(o)?'sel':''}" aria-pressed="${a.includes(o)}" data-k data-o="${o}"><i>${i+1}</i><span>${q.ox[o]}</span></button>`).join('')}</div>
     <div class="row"><button class="btn alt" id="pv" ${e.cur?'':'disabled'}>${B(`Previous`,`Anterior`)}</button><button class="btn" id="nx" data-enter ${e.cur<23?'':'disabled'}>${B(`Next`,`Siguiente`)}</button><button class="btn gold" id="fin">${arm?B(`Yes, submit${left?` with ${left} unanswered`:''}`,`Sí, entregar${left?` con ${left} sin responder`:''}`):B('Submit test','Entregar examen')}</button></div>`;
    $$('.opt',$('#d')).forEach(b=>b.onclick=()=>{const o=+b.dataset.o,i=a.indexOf(o);sfx.click();if(i>=0)a.splice(i,1);else{if(a.length===q.n)a.shift();a.push(o)}save();draw()});
    $('#pv').onclick=()=>{e.cur--;arm=false;save();draw()};$('#nx').onclick=()=>{e.cur++;arm=false;save();draw()};$('#fin').onclick=()=>{if(!arm){arm=true;draw();return}grade()}};
  const grade=()=>{clearInterval(timer);const R=e.q.map((id,i)=>({q:BANK[id],a:e.a[i],p:e.p[i],ok:isOk(BANK[id],e.a[i])})),n=R.filter(r=>r.ok).length,pass=n>=18;R.forEach(r=>{if(r.ok){if(st.miss[r.q.id]&&--st.miss[r.q.id]<1)delete st.miss[r.q.id]}else st.miss[r.q.id]=2});st.exam=null;st.best.exam=Math.max(st.best.exam,n);gain(n*5+(pass?150:0));pass?sfx.win():sfx.lose();
    const bad=R.filter(r=>!r.ok);
    app.innerHTML=`<div class="play"><div class="stage" style="background-image:url(${scene(pass?'party':'bigben')})">${img('hero','a')}${img('king','b')}</div><section class="box dlg"><div class="who">${pass?B('Passed!','¡Aprobado!'):B('Not yet','Todavía no')}</div><div class="end" style="padding-top:12px"><h1>${n} ${B('out of','de')} 24</h1><p>${pass?B('This score would pass the real test. Repeat it until you get 20 or more several times in a row.','Con esta nota pasarías el examen real. Repítelo hasta sacar 20 o más varias veces seguidas.'):B(`You were ${18-n} short of a pass. Your mistakes are below and in Rematch.`,`Te faltaron ${18-n} para aprobar. Lo que fallaste está abajo y en Revancha.`)}</p>
     <div style="width:100%">${Object.keys(MIX).map(c=>{const T=R.filter(r=>r.q.m.ch==c),k=T.filter(r=>r.ok).length;return `<div class="chb"><span>${CH[c]}</span><i><b style="width:${k/T.length*100}%"></b></i><span>${k}/${T.length}</span></div>`}).join('')}</div>
     <div class="row"><button class="btn" id="a">${B(`Another test`,`Otro examen`)}</button><button class="btn alt" id="b">${B(`Back to the map`,`Volver al mapa`)}</button></div>
     ${bad.length?`<div class="rev"><h2>${B(`To review`,`Para repasar`)}</h2>${bad.map(r=>`<div><p><b>${r.q.qx}</b></p><p class="x">${B('You: ','Tú: ')}${r.a.length?r.a.map(i=>r.q.ox[i]).join(' + '):B('no answer','sin responder')}</p>${explain(r.q,r.p)}</div>`).join('')}</div>`:''}</div></section></div>`;
    $('#a').onclick=()=>vExam();$('#b').onclick=()=>{sel='exam';location.hash==='#mapa'?route():location.hash='mapa'};go()};
  timer=setInterval(tick,500);draw();tick();if(st.exam)go()}

/* ---------- Examen 2026 ---------- */
function vInfo(){const li=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
  app.innerHTML=`<div class="wrap"><div class="head"><h1>${B(`The test in 2026`,`El examen en 2026`)}</h1><p>${B(`The format did not change this year. Checked on 29 December 2026; confirm on GOV.UK before you book.`,`El formato no cambió este año. Revisado el 29 de diciembre de 2026; confirma en GOV.UK antes de reservar.`)}</p></div><div class="cols"><div class="wide big">${INFO.facts.map(f=>`<div><b>${f[0]}</b>${f[1]}</div>`).join('')}</div>
  <section class="box"><h2>${B(`Booking and test day`,`Reserva y día del examen`)}</h2>${li(INFO.book)}</section><section class="box"><h2>${B(`What may change`,`Qué está en el aire`)}</h2>${li(INFO.news)}</section>
  <section class="box wide"><h2>${B(`Watch out for old material`,`Cuidado con el material viejo`)}</h2><p>${B(`The test comes from the handbook, not the news. Where they differ, answer with the handbook.`,`El examen sale del manual, no de las noticias. Donde difieren, manda el manual.`)}</p><table><thead><tr><th>${B(`Topic`,`Tema`)}</th><th>${B(`What to answer`,`Qué responder`)}</th><th>${B(`In real life`,`En la realidad`)}</th></tr></thead><tbody>${INFO.diff.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></section>
  <section class="box"><h2>${B(`Sources`,`Fuentes`)}</h2><ul>${INFO.src.map(s=>`<li><a href="${s[1]}">${s[0]}</a></li>`).join('')}</ul></section><section class="box"><h2>${B(`YouTube videos used`,`Videos de YouTube usados`)}</h2><ul>${INFO.vid.map(s=>`<li><a href="https://www.youtube.com/watch?v=${s[1]}">${s[0]}</a></li>`).join('')}</ul></section>
  <section class="box wide"><p>${B(`This game is an independent study aid. It is not official and does not replace the handbook, Life in the United Kingdom: A Guide for New Residents, which is the only source of the real questions. The questions here are original, inspired by the topics test takers report most.`,`Este juego es una ayuda de estudio independiente. No es oficial ni reemplaza el manual Life in the United Kingdom: A Guide for New Residents, que es la única fuente de las preguntas reales. Las preguntas de aquí son propias, inspiradas en los temas que más se reportan.`)}</p></section></div></div>`}

/* ---------- Opciones ---------- */
function vCfg(){let arm=false;app.innerHTML=`<div class="wrap"><div class="head"><h1>${B(`Options`,`Opciones`)}</h1></div><div class="cols"><section class="box"><h2>${B(`Game`,`Partida`)}</h2><div class="row" style="margin-top:14px"><button class="btn alt" id="s1" aria-pressed="${st.snd}">${B(`Sound: ${st.snd?'on':'off'}`,`Sonido: ${st.snd?'sí':'no'}`)}</button><button class="btn alt" id="s2" aria-pressed="${st.free}">${B(`Free mode: ${st.free?'on':'off'}`,`Modo libre: ${st.free?'sí':'no'}`)}</button></div><p style="margin:14px 0">${B(`Free mode opens all 15 missions in any order.`,`El modo libre abre las 15 misiones sin seguir el orden.`)}</p><p>${B(`Keyboard: 1 to 5 to answer, Enter to continue.`,`Teclado: 1 a 5 para responder, Enter para seguir.`)}</p><p style="margin-top:18px"><button class="btn" id="s3">${B(`Delete my progress`,`Borrar mi progreso`)}</button></p></section>
  <section class="box"><h2>${B(`Move your game to another device`,`Llevar la partida a otro dispositivo`)}</h2><p style="margin:10px 0">${B(`Progress is saved only in this browser. Copy the code and paste it into the other one.`,`El progreso se guarda solo en este navegador. Copia el código y pégalo en el otro.`)}</p><label for="code">${B(`Game code`,`Código de partida`)}</label><textarea id="code" spellcheck="false"></textarea><div class="row" style="margin-top:12px"><button class="btn alt" id="s4">${B(`Copy my code`,`Copiar mi código`)}</button><button class="btn alt" id="s5">${B(`Load code`,`Cargar código`)}</button></div></section></div></div>`;
  $('#s1').onclick=()=>{st.snd=!st.snd;save();sfx.ok();vCfg()};$('#s2').onclick=()=>{st.free=!st.free;save();vCfg()};
  $('#s3').onclick=()=>{if(!arm){arm=true;$('#s3').innerHTML=B('Yes, delete everything','Sí, borrar todo');return}{const l=st.lang;st=clean();st.lang=l}run=0;sel=null;save();hud();toast(B('New game','Partida nueva'));vCfg()};
  $('#s4').onclick=async()=>{const c=btoa(JSON.stringify({...st,exam:null}));$('#code').value=c;try{await navigator.clipboard.writeText(c);toast(B('Code copied','Código copiado'))}catch{$('#code').select();toast(B('Select and copy the code','Selecciona y copia el código'))}};
  $('#s5').onclick=()=>{try{const o=JSON.parse(atob($('#code').value.trim()));if(!o||typeof o!=='object'||!('xp'in o))throw 0;{const l=st.lang;st=clean(o);st.lang=l}sel=null;save();hud();toast(B('Game loaded','Partida cargada'))}catch{toast(B('That code is not valid. Copy all of it.','Ese código no es válido. Cópialo completo.'))}}}

/* ---------- Navegación ---------- */
const V={mapa:vMap,tiempo:vTime,nombres:vPeople,arcade:vArcade,info:vInfo,opciones:vCfg};
function route(){clearInterval(timer);talk++;const h=location.hash.slice(1),k=V[h]?h:'mapa';$$('#nav a').forEach(a=>a.hash==='#'+k?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));V[k]();scrollTo(0,0)}
$('#face').innerHTML=img('hero');$('#cfg').innerHTML=icon('gear');$('#cfg').onclick=()=>{location.hash='opciones'};
$$('#nav a').forEach(a=>a.onclick=e=>{if(a.hash===location.hash){e.preventDefault();route()}});
$('#lang').onclick=()=>{st.lang=st.lang==='es'?'en':'es';save();applyLang();sfx.click();relang();if(!$('.play')){const y=scrollY;route();scrollTo(0,y)}};
addEventListener('hashchange',route);hud();route();
}
