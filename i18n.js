/* Both languages are always in the page; the class on <html> shows one. That is why the switch is instant and keeps your place. */
const B=(en,es)=>en===es?en:`<l-en>${en}</l-en><l-es lang="es">${es}</l-es>`;
const isES=()=>document.documentElement.classList.contains('es');
const X=(en,es)=>isES()?es:en;
const strip=s=>s.replace(/<[^>]+>/g,' ');
for(const m of MISSIONS){const e=EN[m.id];
  m.nameX=()=>X(e.n,m.nm);m.placeX=()=>X(e.p,m.pl);m.nm=m.name;m.pl=m.place;
  m.name=B(e.n,m.nm);m.place=B(e.p,m.pl);m.g.n=B(e.g,m.g.n);m.intro=m.intro.map((t,i)=>[e.i[i],t]);m.win=B(e.w,m.win);
  m.zones.forEach((z,i)=>{const [n,tip,f]=e.z[i];z.t=B(n,z.t);z.tip=B(tip,z.tip);z.f=z.f.map((t,k)=>B(f[k],t))});
  [...m.zones.flatMap(z=>z.q),...m.boss].forEach((q,i)=>q.x=B(e.x[i],q.x))}
ERAS.forEach((r,i)=>r[2]=B(EN_ERAS[i],r[2]));
TIME.forEach((r,i)=>{const e=EN_TIME[i];if(Array.isArray(e)){r[1]=B(e[1],r[1]);r[4]=B(e[0],r[4])}else r[4]=B(e,r[4])});
for(const k in GROUPS)GROUPS[k]=B(EN_GROUPS[k],GROUPS[k]);
PEOPLE.forEach((r,i)=>r[1]=B(EN_PEOPLE[i],r[1]));
INFO.facts.forEach((r,i)=>r[1]=B(EN_INFO.facts[i],r[1]));
for(const k of['book','news'])INFO[k]=INFO[k].map((t,i)=>B(EN_INFO[k][i],t));
INFO.diff=INFO.diff.map((r,i)=>r.map((c,k)=>B(EN_INFO.diff[i][k],c)));
for(const k of['src','vid'])INFO[k].forEach((r,i)=>r[0]=B(EN_INFO[k][i],r[0]));
