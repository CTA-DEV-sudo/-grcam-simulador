
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const st={get(k,d){try{return localStorage.getItem(k)??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const g=document.getElementById('g'); g.value=st.get('rc2_grupo','Grupo 1'); g.oninput=()=>{st.set('rc2_grupo',g.value.trim()||'Grupo 1');draw()};
const pos={1:[505,238],2:[830,470],3:[600,300],4:[170,560]};
function results(){try{return JSON.parse(st.get('rc2_results','[]'))}catch(e){return[]}}
function draw(){
  const R=results(), grp=g.value.trim()||'Grupo 1';
  const LAB={'Elétrica':'Lab de Comandos Elétricos','Mecânica':'Lab de Alinhamento'};
  const PUB={'Elétrica':'Eletricistas','Mecânica':'Mecânicos'};
  const card=s=>{const last=R.filter(r=>r.sa===s.id&&r.grupo===grp).pop();
    return `<a class="sa" href="/sa?sa=${s.id}" data-sa="${s.id}"><div class="th"><img src="/planta/thumb-sa${s.id}.jpg" alt="Cena 3D da SA${s.id}" loading="eager"><span class="badge">SA${s.id}</span></div><div class="bd"><div class="meta"><span>${esc(s.area)}</span><span>${s.hora}</span></div><h3>${esc(s.titulo)}</h3><p class="fo">${esc(s.foco)}</p><div class="ft"><span class="st ${last?'ok':''}">${last?`✓ ${last.score} pts · ${last.crit} críticos`:'Não iniciada · até 2 tentativas'}</span><span class="go">${last?'Refazer':'Iniciar'} →</span></div></div></a>`};
  const track=t=>`<div class="trh"><div><div class="eyebrow">Dia 2 · ${PUB[t]}</div><h2>Trilha ${t.toLowerCase()}</h2></div><span class="lab">Bancada: ${LAB[t]}</span></div><div class="cards">${SAS.filter(s=>s.trilha===t).map(card).join('')}</div>`;
  document.getElementById('d1').innerHTML=`<a class="day1" href="/planta/energias.html"><img src="/planta/area-bp201.jpg" alt="Imagem interativa da casa de bombas"><div class="bd"><div class="eyebrow">Dia 1 · Comum às duas trilhas</div><h2>Imagem interativa: que energia está aqui?</h2><p class="fo">Clique nos pontos da área e diga qual energia, qual perigo e qual controle. Atividade em grupo, cerca de 20 min.</p><span class="go">Abrir a imagem →</span></div></a>`;
  document.getElementById('trE').innerHTML=track('Elétrica');
  document.getElementById('trM').innerHTML=track('Mecânica');
  document.getElementById('mk').innerHTML=SAS.map(s=>{const [x,y]=pos[s.id];const lx=s.id===2?x+18:s.id===4?x+18:x+18;return `<g class="mk" data-sa="${s.id}" transform="translate(${x} ${y})"><circle class="r" r="11"/><circle class="c" r="11" fill="#e0a43a"/><text text-anchor="middle" y="4" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="600" fill="#15120c">${s.id}</text><text x="18" y="-6" font-family="IBM Plex Mono, monospace" font-size="11" fill="#e9ebee">SA${s.id} · ${s.trilha.toUpperCase()}</text><text x="18" y="9" font-family="IBM Plex Sans, sans-serif" font-size="11" fill="#9aa3ad">${esc(s.os.equip.split(' · ')[0])}</text></g>`}).join('');
  document.querySelectorAll('.mk').forEach(m=>{m.onclick=()=>location.href='sa?sa='+m.dataset.sa;m.onmouseenter=()=>hl(m.dataset.sa,1);m.onmouseleave=()=>hl(m.dataset.sa,0)});
  document.querySelectorAll('.sa:not(.act)').forEach(c=>{c.onclick=e=>{e.preventDefault();location.assign('/sa?sa='+c.dataset.sa)};c.onmouseenter=()=>hl(c.dataset.sa,1);c.onmouseleave=()=>hl(c.dataset.sa,0)});
  const rows=R.slice().reverse();
  document.getElementById('tbl').innerHTML=rows.length?`<table><tr><th>Grupo</th><th>Trilha</th><th>Situação</th><th>Tentativa</th><th>Pontos</th><th>Críticos</th><th>Falhas</th><th>Data</th></tr>${rows.map(r=>`<tr><td>${esc(r.grupo)}</td><td>${esc(SAS[r.sa-1].trilha)}</td><td>SA${r.sa} · ${esc(SAS[r.sa-1].area)}</td><td class="n">${r.tentativa||'—'}</td><td class="n">${r.score}</td><td class="n">${esc(r.crit)}</td><td class="n">${esc((r.fails||[]).join(' ')||'—')}</td><td class="n">${new Date(r.data).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}</td></tr>`).join('')}</table>`:'<p class="empty">Nenhuma situação concluída ainda.</p>';
}
function hl(id,on){document.querySelectorAll(`[data-sa="${id}"]`).forEach(e=>e.classList.toggle('hl',!!on))}
document.getElementById('clr-g1').onclick=()=>{st.set('rc2_results',JSON.stringify(results().filter(r=>r.grupo!=='Grupo 1')));draw()};
document.getElementById('clr').onclick=()=>{st.set('rc2_results','[]');st.set('rc2_tent','{}');draw()};
const _c1=document.getElementById('clr-g1').onclick;document.getElementById('clr-g1').onclick=()=>{try{const m=JSON.parse(st.get('rc2_tent','{}'));Object.keys(m).forEach(k=>{if(k.startsWith('Grupo 1|'))delete m[k]});st.set('rc2_tent',JSON.stringify(m))}catch(e){};_c1()};
draw();
