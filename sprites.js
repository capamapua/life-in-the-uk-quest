/* Todo el arte se dibuja con cuadritos en canvas: personajes, paisajes y mapa. */
const INK='#241536';
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function outline(c){
  const x=c.getContext('2d'),w=c.width,h=c.height,a=x.getImageData(0,0,w,h).data,on=(i,j)=>i>=0&&j>=0&&i<w&&j<h&&a[(j*w+i)*4+3]>0;
  x.fillStyle=INK;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(!on(i,j)&&(on(i-1,j)||on(i+1,j)||on(i,j-1)||on(i,j+1)))x.fillRect(i,j,1,1);
  return c}
function person(o){
  const c=cv(24,28),x=c.getContext('2d'),R=(a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a+4,b+4,w,h)};
  const sk=o.skin||'#f2c199',sh=o.skin2||'#d99a72',hr=o.hair||'#5b3420',tp=o.top||'#d8322f',t2=o.top2||'#a81f2b',bt=o.bot||'#3a3f6b';
  if(o.cape){R(1,10,14,10,o.cape)}
  if(o.long){R(3,3,10,o.long,hr)}
  if(o.dress){R(4,14,8,2,tp);R(3,16,10,3,tp);R(2,19,12,3,tp);R(2,21,12,1,t2);R(11,14,1,7,t2)}
  else{R(5,17,2,4,bt);R(9,17,2,4,bt);R(4,21,3,1,INK);R(9,21,3,1,INK);R(5,16,6,2,bt)}
  R(4,10,8,6,tp);R(10,10,2,6,t2);R(2,10,2,5,tp);R(12,10,2,5,t2);R(2,15,2,1,sk);R(12,15,2,1,sh);
  if(o.belt)R(4,15,8,1,o.belt);
  if(o.sash){for(let i=0;i<5;i++)R(5+i,10+i,2,1,o.sash)}
  if(o.collar)R(5,10,6,1,o.collar);
  if(o.ruff){R(3,9,10,2,'#fff');R(4,10,1,1,'#cfd6e6');R(7,10,1,1,'#cfd6e6');R(10,10,1,1,'#cfd6e6')}
  if(o.buttons){R(7,11,1,1,o.buttons);R(7,13,1,1,o.buttons);R(7,15,1,1,o.buttons)}
  R(4,2,8,8,sk);R(11,3,1,7,sh);R(5,9,6,1,sh);
  R(6,6,1,2,INK);R(9,6,1,2,INK);R(7,8,2,1,'#b5564f');
  if(o.hair!==0){R(4,1,8,2,hr);R(3,2,1,4,hr);R(12,2,1,4,hr);R(4,3,2,1,hr)}
  if(o.long){R(3,3,1,o.long,hr);R(12,3,1,o.long,hr)}
  if(o.beard){R(4,8,8,3,o.beard);R(7,8,2,1,'#b5564f');R(3,6,1,4,o.beard);R(12,6,1,4,o.beard);if(o.beard2)R(5,11,6,2,o.beard)}
  if(o.stache)R(6,8,4,1,o.stache);
  const G='#ffc93c',G2='#d98f1c';
  ({crown(){R(4,0,8,2,G);R(4,-1,1,1,G);R(7,-2,2,2,G);R(11,-1,1,1,G);R(7,0,1,1,'#d8322f');R(10,0,2,2,G2)},
    peaked(){R(3,1,10,2,o.hatc);R(4,-1,8,2,o.hatc);R(3,3,10,1,INK);R(7,0,2,1,G)},
    helm(){R(3,0,10,4,'#aeb9c9');R(11,0,2,4,'#7d8aa0');R(7,3,2,4,'#7d8aa0');R(5,-1,6,1,'#cfd8e4');R(4,-2,8,1,G)},
    puritan(){R(1,1,14,2,'#2c2733');R(4,-3,8,4,'#2c2733');R(4,0,8,1,'#8a7a55')},
    bicorne(){R(1,0,14,2,'#1e2a55');R(3,-2,10,2,'#1e2a55');R(1,0,14,1,G);R(7,-1,2,1,'#fff')},
    flat(){R(2,0,12,2,o.hatc);R(3,-1,10,1,o.hatc);R(12,-3,1,3,'#fff');R(11,-3,1,2,'#fff')},
    aviator(){R(3,0,10,4,'#7a4a2a');R(3,4,2,4,'#7a4a2a');R(11,4,2,4,'#7a4a2a');R(4,3,8,2,'#bfe6f2');R(7,3,2,2,'#4a2c1a')},
    wig(){R(3,0,10,3,'#f1f1ee');R(2,2,2,8,'#f1f1ee');R(12,2,2,8,'#d5d5d0');R(3,4,1,1,'#c4c4c0');R(3,7,1,1,'#c4c4c0');R(12,5,1,1,'#b5b5b0')},
    veil(){R(3,0,10,3,'#fff');R(2,2,2,10,'#fff');R(12,2,2,10,'#d9dfec');R(5,-2,6,2,G);R(6,-3,1,1,G);R(9,-3,1,1,G)},
    mop(){R(3,0,10,4,hr);R(2,2,2,6,hr);R(12,2,2,6,hr);R(4,4,8,1,hr)},
    band(){R(3,3,10,1,o.hatc)},
    beret(){R(3,0,10,2,o.hatc);R(5,-1,8,1,o.hatc);R(9,-2,1,1,o.hatc)}
  })[o.hat]?.();
  ({sword(){R(15,2,1,12,'#e6edf5');R(14,13,3,1,G);R(15,14,1,2,'#7a4a2a')},
    spear(){R(15,0,1,20,'#8a5a30');R(14,-2,3,2,'#e6edf5');R(15,-3,1,1,'#e6edf5')},
    book(){R(12,13,5,5,'#7b2f8f');R(13,14,3,3,'#fff4d6')},
    guitar(){R(3,14,9,3,'#e8862e');R(4,13,3,5,'#e8862e');R(12,13,4,1,'#5b3420');R(5,15,1,1,INK)},
    medal(){R(7,12,2,2,G);R(6,10,1,2,'#2f63c9');R(9,10,1,2,'#d8322f')},
    gavel(){R(14,11,1,6,'#8a5a30');R(12,9,5,3,'#a8703c')},
    flower(){R(15,11,1,6,'#3f8f3a');R(14,9,3,3,'#ffd84a');R(15,10,1,1,'#e8862e')},
    passport(){R(13,12,4,5,'#1f3f8f');R(14,13,2,2,G)},
    club(){R(14,3,3,8,'#8a5a30');R(15,11,1,5,'#6d4422')},
    pack(){R(0,10,3,6,'#e8a72e');R(0,12,3,1,'#b5761a')}
  })[o.item]?.();
  return outline(c)}
function dragon(){const c=cv(24,28),x=c.getContext('2d'),R=(a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a,b,w,h)},r='#e0302b',d='#a81f2b';
  R(6,14,11,8,r);R(8,16,7,6,'#ffb36b');R(14,14,3,8,d);R(6,22,3,3,r);R(13,22,3,3,d);R(16,20,5,2,r);R(20,17,2,4,r);R(20,16,3,1,'#ffc93c');
  R(3,5,11,8,r);R(1,8,4,5,r);R(1,11,8,2,d);R(5,7,2,2,'#fff');R(5,7,1,2,INK);R(1,9,1,1,INK);R(9,2,2,3,'#ffc93c');R(13,3,2,3,'#ffc93c');R(8,12,6,4,r);
  R(16,6,6,3,d);R(17,9,5,3,d);R(16,12,3,3,d);R(21,4,1,4,d);return outline(c)}
const LOOK={
 hero:{hair:'#4a2618',long:9,top:'#e0302b',top2:'#a81f2b',collar:'#ffc93c',bot:'#2f4a8f',item:'pack'},
 officer:{hat:'peaked',hatc:'#1f3f8f',top:'#1f3f8f',top2:'#162c66',buttons:'#ffc93c',hair:'#c9722b',long:5,item:'passport',bot:'#162c66'},
 giant:{hair:'#d9621f',beard:'#d9621f',beard2:1,top:'#2f8f4a',top2:'#1f6a35',belt:'#ffc93c',item:'club',bot:'#8a5a30'},
 boudicca:{hair:'#d9521f',long:12,top:'#7b2f8f',top2:'#56206a',dress:1,cape:'#2f8f4a',item:'spear',hat:'band',hatc:'#ffc93c'},
 bruce:{hat:'helm',top:'#ffc93c',top2:'#d98f1c',beard:'#7a3b1d',item:'sword',cape:'#b5202a',sash:'#e0302b',bot:'#7d8aa0'},
 henry:{hat:'flat',hatc:'#2c2733',beard:'#c4622a',top:'#a8202e',top2:'#7a1522',sash:'#ffc93c',cape:'#fff4d6',belt:'#ffc93c',bot:'#fff4d6'},
 cromwell:{hat:'puritan',hair:'#6b4a32',long:6,top:'#4a4654',top2:'#34303d',collar:'#fff',item:'sword',bot:'#34303d'},
 nelson:{hat:'bicorne',hair:'#e6e2d6',top:'#1e2a55',top2:'#131c3c',buttons:'#ffc93c',collar:'#fff',sash:'#e0302b',bot:'#fff'},
 victoria:{hat:'veil',hair:'#8a7a70',top:'#2c2733',top2:'#17141c',dress:1,sash:'#4f8fe0'},
 pilot:{hat:'aviator',top:'#6d7f5a',top2:'#4f5e40',collar:'#fff4d6',belt:'#5b3420',stache:'#7a3b1d',bot:'#4f5e40'},
 mod:{hat:'mop',hair:'#2b1a14',top:'#2f63c9',top2:'#1f4696',collar:'#fff',item:'guitar',bot:'#1c1c2b'},
 athlete:{hair:'#1c120e',skin:'#a8693f',skin2:'#864f2c',long:4,top:'#fff',top2:'#d9dfec',sash:'#e0302b',item:'medal',bot:'#1f3f8f'},
 poet:{hair:'#a39a90',top:'#5a4a8f',top2:'#40336b',ruff:0,collar:'#fff',item:'flower',bot:'#8a7a55'},
 speaker:{hair:'#d9d4c8',skin:'#8a5a3a',skin2:'#6d432a',top:'#1c1826',top2:'#0f0c16',collar:'#fff',cape:'#1c1826',sash:'#ffc93c',item:'book',bot:'#0f0c16'},
 judge:{hat:'wig',top:'#c4202e',top2:'#8f1520',collar:'#fff',dress:1,item:'gavel',skin:'#e0ab80',skin2:'#c08a5e'},
 king:{hat:'crown',hair:'#d9d4c8',top:'#a8202e',top2:'#7a1522',cape:'#fff4d6',sash:'#4f8fe0',bot:'#2c2733'}
};
const SPR={};
function sprite(k){return SPR[k]||(SPR[k]=(k==='dragon'?dragon():person(LOOK[k])).toDataURL())}
const img=(k,cls='')=>`<img class="px ${cls}" src="${sprite(k)}" alt="">`;

/* Iconos 9x9 */
const ICON={
 heart:['.rr...rr.','rrwr.rrrr','rrrrrrrrr','rrrrrrrrr','rrrrrrrrr','.rrrrrrr.','..rrrrr..','...rrr...','....r....'],
 star:['....y....','....y....','...yyy...','yyyyyyyyy','.yyyyyyy.','..yyyyy..','..yyyyy..','.yyy.yyy.','.y.....y.'],
 lock:['..www....','.w...w...','.w...w...','yyyyyyy..','yyyyyyy..','yyykyyy..','yyykyyy..','yyyyyyy..','.........'],
 crown:['.........','y...y...y','y...y...y','yy.yyy.yy','yyyyyyyyy','yyryyyryy','yyyyyyyyy','.........','yyyyyyyyy'],
 sound:['....w....','...ww..w.','.wwww...w','wwwww.w.w','wwwww.w.w','wwwww.w.w','.wwww...w','...ww..w.','....w....'],
 mute:['....w....','...ww....','.wwww.r.r','wwwww.r.r','wwwww..r.','wwwww.r.r','.wwww.r.r','...ww....','....w....'],
 gear:['...www...','.w.www.w.','..wwwww..','wwww.wwww','www...www','wwww.wwww','..wwwww..','.w.www.w.','...www...'],
 sword:['.......ww','......www','.....www.','y...www..','yy.www...','.yyww....','..yy.....','.b.yy....','b........']
};
const ICOL={r:'#e0302b',w:'#fff',y:'#ffc93c',k:INK,b:'#8a5a30'};
const ICACHE={};
function icon(n,cls=''){if(!ICACHE[n]){const c=cv(9,9),x=c.getContext('2d');ICON[n].forEach((r,j)=>[...r].forEach((p,i)=>{if(ICOL[p]){x.fillStyle=ICOL[p];x.fillRect(i,j,1,1)}}));ICACHE[n]=c.toDataURL()}
  return `<img class="px ico ${cls}" src="${ICACHE[n]}" alt="">`}

/* Paisajes 240x100 */
function scene(kind){
  const c=cv(240,100),x=c.getContext('2d'),R=(a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a|0,b|0,w|0,h|0)};
  const T=(a,b,w,h,f,f2)=>{for(let i=0;i<h;i++){const k=w*(i+1)/h;R(a-k/2,b+i,k,1,f);if(f2)R(a,b+i,k/2,1,f2)}};
  const skies={sky:['#3f9fe6','#6fbdf0','#a5d8f5','#dff2f7'],train:['#f28c4e','#f7ab62','#fbcb84','#fde6b0'],castle:['#6a7fd0','#8fa2e2','#b9c4ee','#e4e4f4'],party:['#33408f','#5a4fa8','#9460b5','#e08aa8'],court:['#4a6fc0','#7398d8','#a8c4ea','#dfe9f4'],bigben:['#ef7f5a','#f5a06a','#fac58c','#fde8bd'],globe:['#58b6d8','#87cde2','#b8e2ea','#f0f3dc'],city:['#4f74c8','#7e9bdc','#c1b8e2','#f7cfc4']};
  const s=skies[kind]||['#4aa8e0','#78c1ea','#acdcf2','#e4f4ee'];
  s.forEach((f,i)=>{R(0,i*18,240,18,f);for(let a=0;a<240;a+=4)if(i)R(a+(i%2)*2,i*18-1,2,1,f)});R(0,72,240,28,s[3]);
  const cloud=(a,b)=>{R(a,b,26,5,'#fff');R(a+5,b-4,13,4,'#fff');R(a+2,b+4,22,1,'#d5e4f0')};cloud(24,14);cloud(182,22);cloud(112,8);
  const hill=(b,amp,f,l,ph)=>{for(let a=0;a<240;a+=2){const h=amp*(.6+.4*Math.sin(a/31+ph)+.25*Math.sin(a/13+ph*2));R(a,b-h,2,100,f);R(a,b-h,2,2,l)}};
  const water=(b,f,l)=>{R(0,b,240,100-b,f);for(let i=0;i<34;i++)R((i*53)%236,b+2+(i*7)%(98-b),7,1,l)};
  const G=['#5fb84a','#86d164'],ground=(b=74)=>{R(0,b,240,100,G[0]);R(0,b,240,2,G[1]);for(let i=0;i<46;i++)R((i*47)%238,b+5+(i*11)%(94-b),3,1,i%2?G[1]:'#469a3a')};
  const L={
   cliffs(){water(56,'#2a86b8','#6fc0de');for(let a=78;a<240;a+=2){const h=26+7*Math.sin(a/17);R(a,66-h,2,h+12,'#f6f3e6');R(a,66-h,2,3,'#6cc04a');if(a%8<2)R(a,72-h,2,h-6,'#d3d2c6')}R(0,82,240,18,'#ecd9a0');R(0,82,240,2,'#fff');for(let i=0;i<24;i++)R((i*41)%236,87+(i*5)%11,3,1,'#c9b274')},
   causeway(){hill(64,20,'#4a8f7a','#6bb096',1);water(66,'#2a86b8','#6fc0de');for(let i=0;i<20;i++){const h=8+((i*37)%26)+(i>10?8:0);const a=62+i*7;R(a,80-h,6,h+4,i%2?'#5b5a6b':'#6f6e80');R(a,80-h,6,2,'#a3a2b3')}for(let i=0;i<24;i++){R(i*10,84+(i%3),10,16,i%2?'#5b5a6b':'#6f6e80');R(i*10,84+(i%3),10,2,'#a3a2b3')}},
   stones(){hill(70,14,'#8fc36a','#b2da84',2);ground();const st='#a8a6b0',s2='#7b7988';[84,106,128,150].forEach((a,i)=>{R(a,42+(i%2),8,34,st);R(a+5,42+(i%2),3,34,s2)});R(82,36,34,7,st);R(82,41,34,2,s2);R(126,37,34,7,st);R(126,42,34,2,s2);R(62,54,8,22,s2);R(172,52,8,24,s2)},
   castle(){hill(60,30,'#7c86bb','#a4acd6',0);hill(72,16,'#5f9a56','#82ba6c',3);const st='#9a93a8',s2='#6f687f';R(84,36,72,42,st);R(136,36,20,42,s2);[78,112,146].forEach(a=>{R(a,24,18,54,st);R(a+12,24,6,54,s2);for(let i=0;i<3;i++)R(a+i*7,20,4,5,st);R(a+7,36,3,7,INK)});R(114,60,14,18,'#4a2c1a');R(120,8,1,12,INK);R(121,8,11,6,'#2f63c9')},
   globe(){hill(66,14,'#7cc06a','#a0d884',1);ground();R(74,40,92,36,'#fff4d6');for(let i=0;i<9;i++)R(74+i*11,40,3,36,'#6b4226');R(74,56,92,3,'#6b4226');T(120,20,108,20,'#b98a4a','#96682f');R(110,62,16,14,'#3b2417');R(120,8,1,13,INK);R(121,8,12,6,'#e0302b')},
   field(){hill(62,18,'#8fb0a0','#b4cdb8',1);ground(70);for(let i=0;i<13;i++){const a=66+i*9;R(a,30+(i%3)*2,1,44,'#6b4226');R(a-1,28+(i%3)*2,3,4,'#d9dfec')}[72,150].forEach((a,i)=>{R(a,20,1,54,INK);R(a+1,20,20,13,i?'#e0302b':'#ffc93c');R(a+1,25,20,3,'#fff')})},
   ship(){hill(60,16,'#5b7f9f','#7f9fba',2);water(62,'#1f6f9f','#5fb0d2');R(70,58,104,12,'#6b3f22');R(76,70,90,6,'#52301a');R(70,60,104,2,'#ffc93c');for(let i=0;i<9;i++)R(80+i*10,65,4,3,INK);[92,122,152].forEach((a,i)=>{R(a,10+(i%2?-6:0),2,50,'#4a2c1a');R(a-13,16,28,14,'#fff8e4');R(a+5,16,10,14,'#e4d8b8');R(a-11,34,24,16,'#fff8e4');R(a+4,34,9,16,'#e4d8b8')});R(124,0,12,6,'#e0302b');R(0,85,240,15,'#a8703c');R(0,85,240,2,'#d39a5e');for(let i=0;i<13;i++)R(i*19,87,1,13,'#7a4a2a');},
   train(){hill(66,18,'#b56a5a','#d08a6e',0);R(0,70,240,30,'#7a5a4a');R(0,70,240,2,'#a07a5e');for(let i=0;i<5;i++){R(20+i*46,56,6,30,'#8f4a3a')}R(0,52,240,6,'#a85a44');R(0,51,240,1,'#e0302b');R(94,32,48,14,'#2f7a4a');R(94,32,48,3,'#57a86c');R(128,20,8,14,INK);R(80,22,20,26,'#2f7a4a');R(84,26,9,9,'#fde6b0');[84,100,116,132].forEach(a=>{R(a,44,9,8,INK);R(a+3,46,3,3,'#ffc93c')});[[138,10,9],[148,4,12],[162,0,15]].forEach(p=>R(p[0],p[1],p[2],7,'#fff'))},
   sky(){hill(84,12,'#5fae5a','#88cc70',1);ground(84);const pl=(a,b,k)=>{R(a,b,34*k,5*k,'#6d7f4a');R(a,b+3*k,34*k,2*k,'#9fb8c4');R(a+11*k,b+1*k,9*k,9*k,'#5a6a3c');R(a+28*k,b-6*k,5*k,7*k,'#6d7f4a');R(a+15*k,b-2*k,6*k,3*k,'#d5f0fa');R(a+13*k,b+4*k,4*k,4*k,'#e0302b');R(a+14*k,b+5*k,2*k,2*k,'#fff');R(a-2*k,b-4*k,1*k,13*k,'#dfe6ea')};pl(92,34,2);pl(56,18,1);pl(170,14,1)},
   city(){for(let i=0;i<14;i++){const h=18+(i*29)%30;R(i*18-4,76-h,16,h,i%2?'#5a5590':'#6d66a5');for(let j=0;j<3;j++)R(i*18,80-h+j*8,3,3,'#ffd884')}water(74,'#3a5a9f','#7f9fd6');R(92,28,18,48,'#e8dcc4');R(130,28,18,48,'#e8dcc4');R(104,28,6,48,'#c4b498');R(142,28,6,48,'#c4b498');R(96,20,10,8,'#c4b498');R(134,20,10,8,'#c4b498');R(100,13,3,7,'#3f8f7a');R(138,13,3,7,'#3f8f7a');R(108,46,24,30,'#d3c4a6');R(0,86,240,14,'#b8b0c4');R(0,86,240,2,'#e4deee');for(let i=0;i<12;i++)R(i*21,88,1,12,'#8f87a0');},
   party(){hill(76,12,'#3b2f6e','#54448f',2);R(0,78,240,22,'#4a3a7f');R(0,78,240,2,'#6d5aa8');[[60,24,'#ffc93c'],[118,14,'#ff7a8a'],[172,26,'#7fe0d0'],[206,12,'#ffc93c']].forEach(([a,b,f])=>{for(let k=0;k<12;k++){const q=k*Math.PI/6;for(let r=4;r<15;r+=4)R(a+Math.cos(q)*r,b+Math.sin(q)*r*.9,2,2,r>10?'#fff':f)}});for(let i=0;i<16;i++){R(20+i*13,60+(i%2)*3,1,4,INK);R(18+i*13,64+(i%2)*3,5,6,['#ffc93c','#e0302b','#7fe0d0'][i%3])}},
   stadium(){for(let r=0;r<5;r++)for(let i=0;i<60;i++)R(i*4,36+r*7,3,5,['#e0302b','#fff','#2f63c9','#ffc93c','#f2c199','#a8693f'][(i*7+r*3)%6]);R(0,30,240,5,'#3f4a7a');R(0,71,240,3,'#fff');ground(74);R(0,82,240,1,'#fff');R(110,60,24,14,'#d9dfec');R(86,66,24,8,'#c4cad8');R(134,68,24,6,'#c4cad8');R(120,64,3,7,'#d98f1c')},
   lake(){T(60,20,130,50,'#6a86b0','#4f6b98');T(140,8,170,62,'#7f98bf','#5f7aa8');T(210,26,110,44,'#6a86b0','#4f6b98');T(140,8,34,13,'#fff','#dfe6f2');water(68,'#3a94c4','#8fd0e8');R(0,84,240,16,G[0]);R(0,84,240,2,G[1]);for(let i=0;i<30;i++){const a=(i*37)%236;R(a+1,88+(i%3)*3,1,5,'#3f8f3a');R(a,86+(i%3)*3,3,3,'#ffd84a')}},
   bigben(){for(let i=0;i<9;i++){R(86+i*17,46-(i%2)*4,9,32,'#c9975a');R(86+i*17,46-(i%2)*4,2,32,'#e6b878');T(90+i*17,38-(i%2)*4,8,8,'#7a5a3a')}R(82,54,150,24,'#c9975a');for(let i=0;i<18;i++)R(86+i*8,60,3,9,'#6b4a2a');R(60,22,20,56,'#d9a767');R(74,22,6,56,'#a87a44');R(57,24,26,17,'#e6b878');R(63,26,14,13,'#fff8e4');R(69,28,1,6,INK);R(69,33,4,1,INK);T(70,4,26,18,'#5b6a5a','#455245');R(69,0,2,5,'#ffc93c');water(78,'#4a6f9f','#fac58c');R(0,86,240,14,'#b8b0c4');R(0,86,240,2,'#e4deee');for(let i=0;i<12;i++)R(i*21,88,1,12,'#8f87a0');},
   court(){R(0,76,240,24,'#b8b0a4');R(0,76,240,2,'#d9d2c6');R(66,38,108,36,'#f0eadc');T(120,16,124,20,'#f6f1e6','#ddd4c2');R(58,35,124,4,'#d3c9b4');for(let i=0;i<7;i++){R(68+i*16,40,8,34,'#fff');R(74+i*16,40,2,34,'#c9bfa9')}R(56,73,128,4,'#d3c9b4');R(112,52,15,22,'#6b4226');R(119,22,2,9,'#d98f1c');R(112,23,16,1,'#d98f1c');R(111,27,5,1,'#d98f1c');R(124,27,5,1,'#d98f1c')}
  };
  L[kind]?.();return c.toDataURL()}

/* Mapa general */
const GEO={lo0:-10.9,lo1:2.6,la1:59.4,la0:49.7};
const pos=(lat,lon)=>[(lon-GEO.lo0)/(GEO.lo1-GEO.lo0)*100,(GEO.la1-lat)/(GEO.la1-GEO.la0)*100];
function drawMap(c,nodes){
  const S=8,W=64,H=88;c.width=W*S;c.height=H*S;const x=c.getContext('2d'),R=(a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a,b,w,h)};
  const at=(i,j)=>MAP[j]?.[i]&&MAP[j][i]!=='.'?MAP[j][i]:0,rnd=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5;return v-Math.floor(v)};
  const near=(i,j,r)=>{for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++)if(a*a+b*b<=r*r+1&&at(i+a,j+b))return 1;return 0};
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const X=i*S,Y=j*S;
    if(at(i,j))continue;
    R(X,Y,S,S,near(i,j,1)?'#5cc3d6':near(i,j,3)?'#38a5cc':'#2688ba');
    if(rnd(i,j)>.93&&!near(i,j,1)){R(X,Y+3,5,1,'#8fdcec');R(X+4,Y+2,3,1,'#8fdcec')}}
  const C={E:['#79c94f','#93dc63','#4f9c3a'],S:['#4fae72','#6cc98a','#34804f'],W:['#b2cf45','#cbe35f','#809c2c'],N:['#8bd06a','#a9e585','#5a9c44'],I:['#c9c7a4','#dad8b8','#9d9b7a'],M:['#d9b65a','#ecce78','#a88632']};
  const busy=(i,j)=>nodes.some(([a,b])=>Math.hypot(a*W/100-i,b*H/100-j)<3.4);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=at(i,j);if(!k)continue;const X=i*S,Y=j*S,q=C[k];
    R(X,Y,S,S,q[0]);if(!at(i,j-1))R(X,Y,S,2,q[1]);if(!at(i-1,j))R(X,Y,2,S,q[1]);
    if(!at(i,j+1)){R(X,Y+S-1,S,4,'#e9dcae');R(X,Y+S+3,S,2,'#1d6f9c')}
    const r=rnd(i,j);if(r>.75)R(X+2,Y+4,2,1,q[2]);if(r<.12)R(X+4,Y+2,2,2,q[1]);
    const e=at(i+1,j);if(e&&e!==k)for(let d=0;d<S;d+=4)R(X+S-1,Y+d,2,2,q[2]);
    const b=at(i,j+1);if(b&&b!==k)for(let d=0;d<S;d+=4)R(X+d,Y+S-1,2,2,q[2])}
  for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){const k=at(i,j);if(!k||k==='I'||busy(i,j)||!at(i+1,j)||!at(i-1,j)||!at(i,j-1))continue;const X=i*S,Y=j*S,r=rnd(i+9,j+3);
    const mt=(k==='S'&&j<34)||k==='W'||(k==='E'&&j<48&&i<42&&i>36);
    if(mt&&r>.86){for(let d=0;d<11;d++){R(X+4-d,Y-4+d,d*2,1,k==='S'?'#8d86ad':'#9a8f86');R(X+4,Y-4+d,d,1,k==='S'?'#6a638c':'#766c64')}R(X+2,Y-3,4,2,'#fff')}
    else if(r<.075){R(X+3,Y+4,2,4,'#6b4226');R(X,Y-2,8,6,'#2f8040');R(X+1,Y-4,6,3,'#2f8040');R(X+1,Y-3,3,2,'#4ba657')}}
  /* Isla del castillo */
  {const X=404,Y=168;R(X-46,Y+22,92,14,'#5cc3d6');R(X-38,Y+16,76,14,'#79c94f');R(X-38,Y+28,76,5,'#e9dcae');const st='#d9d2e4',s2='#a198b8';
   R(X-26,Y-14,52,34,st);R(X+10,Y-14,16,34,s2);for(const d of[-32,-8,18]){const u=d===-8?-34:-24;R(X+d,Y+u,16,44-(u+24),st);R(X+d+10,Y+u,6,44-(u+24),s2);R(X+d,Y+u-4,4,4,st);R(X+d+6,Y+u-4,4,4,st);R(X+d+12,Y+u-4,4,4,s2);R(X+d+6,Y+u+8,4,8,INK)}
   R(X-7,Y+4,14,16,'#6b3f22');R(X-1,Y-54,2,18,INK);R(X+1,Y-54,16,10,'#7b2f8f');R(X+6,Y-51,5,4,'#ffc93c')}
  const N='#2f7a5a';R(444,300,6,18,N);R(440,298,12,7,N);R(448,300,2,2,'#fff');R(458,310,14,9,N);R(478,313,10,6,N);R(436,318,58,3,'#8fdcec');
  R(24,560,34,8,'#6b3f22');R(28,568,26,3,'#4a2c1a');R(40,528,2,32,'#4a2c1a');R(28,532,12,22,'#fff8e4');R(43,536,12,18,'#fff8e4');R(42,524,9,5,'#e0302b');R(18,572,46,2,'#8fdcec')}
