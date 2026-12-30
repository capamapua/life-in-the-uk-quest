/* Both languages are always in the page; the class on <html> shows one. That is why the switch is instant and keeps your place. */
const B=(en,es)=>en===es?en:`<l-en>${en}</l-en><l-es lang="es">${es}</l-es>`;
const isES=()=>document.documentElement.classList.contains('es');
const X=(en,es)=>isES()?es:en;
/* One language out of a bilingual text */
const EN_T=s=>(s.match(/<l-en>(.*?)<\/l-en>/)||[0,s])[1],ES_T=s=>(s.match(/<l-es[^>]*>(.*?)<\/l-es>/)||[0,s])[1];
const strip=s=>s.replace(/<[^>]+>/g,' ');
for(const m of MISSIONS){const e=EN[m.id];
  m.nameX=()=>X(e.n,m.nm);m.placeX=()=>X(e.p,m.pl);m.nm=m.name;m.pl=m.place;
  m.name=B(e.n,m.nm);m.place=B(e.p,m.pl);m.g.n=B(e.g,m.g.n);m.intro=m.intro.map((t,i)=>[e.i[i],t]);m.win=B(e.w,m.win);
  m.zones.forEach((z,i)=>{const [n,tip,f]=e.z[i];z.t=B(n,z.t);z.tip=B(tip,z.tip);z.f=z.f.map((t,k)=>B(f[k],t))});
  m.zones.forEach((z,i)=>z.more=EXTRA[m.id][i].trim().split('\n').map(l=>B(...l.split('|'))));
  [...m.zones.flatMap(z=>z.q),...m.boss].forEach((q,i)=>q.x=B(e.x[i],q.x))}
/* opts*.js: Spanish question, then what every option is. q.qx, q.ox = text shown; q.why = one explanation per option; q.full = true/false. */
{const every={},by={};
for(const m of MISSIONS){let c;by[m.id]=[];for(const l of MORE[m.id].trim().split('\n')){const h=l.match(/^#(\d+) (.+)/);if(h){c=by[m.id][h[1]]={q:h[2]};continue}const p=l.split('|');c[p[0]]=p;every[p[0]]??=p}}
for(const m of MISSIONS)[...m.zones.flatMap(z=>z.q),...m.boss].forEach((q,i)=>{const c=by[m.id][i];q.qx=B(q.q,c.q);
  if(q.tf!==undefined){q.ox=[B('True','Verdadero'),B('False','Falso')];q.full=B(c['*'][1],c['*'][2]);return}
  const L=q.o.map(o=>c[o]||every[o]);q.ox=L.map(p=>B(p[0],p[1]==='='?p[0]:p[1]));q.why=L.map(p=>B(p[2],p[3]));
  /* the short note goes when the full explanation already says it */
  const say=w=>w.toLowerCase().match(/[a-z0-9’]{4,}/g)||[],all=say(L.slice(0,q.n).map(p=>p[0]+' '+p[2]).join(' ')+' '+q.q),n=say(EN_T(q.x));if(n.filter(w=>all.includes(w)).length>=n.length*.6)q.x=''})}
ERAS.forEach((r,i)=>{r[1]=B(r[1],ES_ERAS[i]);r[2]=B(EN_ERAS[i],r[2])});
const nameX=n=>B(n,ES_NAME[n]||n);
TIME.forEach((r,i)=>{const e=EN_TIME[i];if(Array.isArray(e)){r[1]=B(e[1],r[1]);r[4]=B(e[0],r[4])}else{r[4]=B(e,r[4]);r[1]=B(r[1],r[1].replace(/^AD ([\d–]+)/,'$1 d. C.').replace(/ BC$/,' a. C.'))}
  r[2]=B(r[2],ES_TIME[i]);r[7]=r[3];r[3]=r[3]&&B(r[3],r[3].split(' · ').map(n=>ES_NAME[n]||n).join(' · '))});
for(const k in GROUPS)GROUPS[k]=B(EN_GROUPS[k],GROUPS[k]);
PEOPLE.forEach((r,i)=>{r[4]=ES_CLUE[r[0]]||r[1];r[1]=B(EN_PEOPLE[i],r[1])});
INFO.facts.forEach((r,i)=>r[1]=B(EN_INFO.facts[i],r[1]));
for(const k of['book','news'])INFO[k]=INFO[k].map((t,i)=>B(EN_INFO[k][i],t));
INFO.diff=INFO.diff.map((r,i)=>r.map((c,k)=>B(EN_INFO.diff[i][k],c)));
for(const k of['src','vid'])INFO[k].forEach((r,i)=>r[0]=B(EN_INFO[k][i],r[0]));
