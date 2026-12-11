
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const st={get(k,d){try{return localStorage.getItem(k)??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const g=document.getElementById('g'); g.value=st.get('rc2_grupo','Grupo 1'); g.oninput=()=>{st.set('rc2_grupo',g.value.trim()||'Grupo 1');draw()};
const pos={1:[482,268],2:[880,425],3:[512,315],4:[210,462]};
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
  const TC={'Elétrica':'#f2b233','Mecânica':'#5fb3d9'};
  document.getElementById('mk').innerHTML=SAS.map(s=>{const [x,y]=pos[s.id];const c=TC[s.trilha]||'#e0a43a';const left=s.id===1||s.id===2;const tx=left?-22:22,anc=left?'end':'start';const lw=150,lx=left?-22-lw:22;return `<g class="mk" data-sa="${s.id}" transform="translate(${x} ${y})"><ellipse class="sd" cx="0" cy="2" rx="9" ry="3.5"/><circle class="r" r="12" style="stroke:${c}"/><g class="pin"><path d="M0 2 C-3 -6 -15 -12 -15 -24 A15 15 0 1 1 15 -24 C15 -12 3 -6 0 2Z" fill="${c}" stroke="#fff" stroke-width="2"/><circle cx="0" cy="-24" r="9.5" fill="#101418"/><text text-anchor="middle" y="-19.5" class="n" fill="${c}">${s.id}</text></g><g class="tg" transform="translate(${lx} -40)"><rect width="${lw}" height="34" rx="8"/><text x="10" y="14" class="t1">SA${s.id} · ${s.trilha.toUpperCase()}</text><text x="10" y="28" class="t2">${esc(s.os.equip.split(' · ')[0])}</text></g></g>`}).join('');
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
