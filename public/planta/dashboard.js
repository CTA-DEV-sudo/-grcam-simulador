const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const st={get(k,d){try{return localStorage.getItem(k)??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const g=document.getElementById('g'); g.value=st.get('rc2_grupo','Grupo 1'); g.oninput=()=>{st.set('rc2_grupo',g.value.trim()||'Grupo 1');draw()};
const pos={0:[655,112],1:[628,168],2:[150,112],3:[700,205],4:[600,440]};
const TC={'Elétrica':'#f2b233','Mecânica':'#5fb3d9','Dia 1':'#53b07f'};
const LAB={'Elétrica':'Lab de Comandos Elétricos','Mecânica':'Lab de Alinhamento'};
const D1={id:0,trilha:'Dia 1',area:'Refinaria',hora:'~20 min',titulo:'Imagem interativa: que energia está aqui?',foco:'Clique nos pontos da casa de bombas e diga qual energia, qual perigo e qual controle. Atividade em grupo, comum às duas trilhas.',href:'/planta/energias.html',img:'/planta/area-bp201.jpg'};
function results(){try{return JSON.parse(st.get('rc2_results','[]'))}catch(e){return[]}}
const SFXok=()=>window.SFX;
function items(){return [D1].concat(SAS.map(s=>Object.assign({},s,{href:'/sa?sa='+s.id,img:'/planta/thumb-sa'+s.id+'.jpg'})))}
function pin(s){const [x,y]=pos[s.id];const c=TC[s.trilha];const left=s.id===1||s.id===0;const lw=158,lx=left?-22-lw:22;const lab=s.id===0?'DIA 1':'SA'+s.id;const sub=s.id===0?'Imagem interativa':esc(s.os.equip.split(' · ')[0]);
  return `<g class="mk" data-sa="${s.id}" transform="translate(${x} ${y})" tabindex="0" role="button" aria-label="${lab}: ${esc(s.titulo)}"><ellipse class="sd" cx="0" cy="2" rx="9" ry="3.5"/><circle class="r" r="12" style="stroke:${c}"/><g class="pin"><path d="M0 2 C-3 -6 -15 -12 -15 -24 A15 15 0 1 1 15 -24 C15 -12 3 -6 0 2Z" fill="${c}" stroke="#fff" stroke-width="2"/><circle cx="0" cy="-24" r="9.5" fill="#101418"/><text text-anchor="middle" y="-19.5" class="n" fill="${c}">${s.id===0?'1':s.id}</text></g><g class="tg" transform="translate(${lx} -40)"><rect width="${lw}" height="34" rx="8"/><text x="10" y="14" class="t1">${s.id===0?'DIA 1 · COMUM':lab+' · '+s.trilha.toUpperCase()}</text><text x="10" y="28" class="t2">${sub}</text></g></g>`}
function openPop(id){
  const s=items().find(i=>i.id===+id); if(!s) return; const R=results(), grp=g.value.trim()||'Grupo 1';
  const last=s.id?R.filter(r=>r.sa===s.id&&r.grupo===grp).pop():null; const c=TC[s.trilha];
  const p=document.getElementById('pop'); p.style.setProperty('--c',c);
  p.innerHTML=`<button class="x" id="px" aria-label="Fechar">×</button><img src="${s.img}" alt=""><div class="pb2"><div class="eyebrow" style="color:${c}">${s.id===0?'Dia 1 · comum às duas trilhas':'Dia 2 · Trilha '+s.trilha.toLowerCase()+' · SA'+s.id}</div><h2>${esc(s.titulo)}</h2><div class="meta"><span>${esc(s.area)}</span><span>${esc(s.hora)}</span>${s.id?`<span>Bancada: ${LAB[s.trilha]}</span>`:''}</div><p>${esc(s.foco)}</p>${s.id?`<div class="stt ${last?'ok':''}">${last?`✓ Último resultado de ${esc(grp)}: ${last.score} pts · ${last.crit} críticos`:'Não iniciada · até 2 tentativas por grupo'}</div>`:''}<a class="gbtn" id="go" href="${s.href}">▶&nbsp; ${s.id===0?'Abrir a imagem':last?'Refazer':'Entrar na área'}</a></div>`;
  p.hidden=false; requestAnimationFrame(()=>p.classList.add('on'));
  document.querySelectorAll('.mk').forEach(m=>m.classList.toggle('sel',m.dataset.sa==String(id)));
  if(SFXok()) SFX.ui();
  document.getElementById('px').onclick=closePop;
  document.getElementById('go').onclick=e=>{e.preventDefault(); if(SFXok()) SFX.press(); setTimeout(()=>location.assign(s.href),180)};
}
function closePop(){const p=document.getElementById('pop'); p.classList.remove('on'); setTimeout(()=>{p.hidden=true},200); document.querySelectorAll('.mk').forEach(m=>m.classList.remove('sel'))}
function draw(){
  const R=results();
  document.getElementById('mk').innerHTML=items().map(pin).join('');
  document.querySelectorAll('.mk').forEach(m=>{m.onclick=e=>{e.stopPropagation();openPop(m.dataset.sa)};m.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openPop(m.dataset.sa)}};m.onmouseenter=()=>{m.classList.add('hl');if(SFXok())SFX.tick(false)};m.onmouseleave=()=>m.classList.remove('hl')});
  const rows=R.slice().reverse();
  document.getElementById('tbl').innerHTML=rows.length?`<table><tr><th>Grupo</th><th>Trilha</th><th>Situação</th><th>Tentativa</th><th>Pontos</th><th>Críticos</th><th>Falhas</th><th>Data</th></tr>${rows.map(r=>`<tr><td>${esc(r.grupo)}</td><td>${esc(SAS[r.sa-1].trilha)}</td><td>SA${r.sa} · ${esc(SAS[r.sa-1].area)}</td><td class="n">${r.tentativa||'—'}</td><td class="n">${r.score}</td><td class="n">${esc(r.crit)}</td><td class="n">${esc((r.fails||[]).join(' ')||'—')}</td><td class="n">${new Date(r.data).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}</td></tr>`).join('')}</table>`:'<p class="empty">Nenhuma situação concluída ainda.</p>';
}
document.querySelector('.mapbox svg').addEventListener('click',()=>closePop());
document.addEventListener('keydown',e=>{if(e.key==='Escape')closePop()});
document.getElementById('clr-g1').onclick=()=>{try{const m=JSON.parse(st.get('rc2_tent','{}'));Object.keys(m).forEach(k=>{if(k.startsWith('Grupo 1|'))delete m[k]});st.set('rc2_tent',JSON.stringify(m))}catch(e){};st.set('rc2_results',JSON.stringify(results().filter(r=>r.grupo!=='Grupo 1')));draw()};
document.getElementById('clr').onclick=()=>{st.set('rc2_results','[]');st.set('rc2_tent','{}');draw()};
/* som e abertura */
const snd=document.getElementById('snd');
function sndLbl(){const on=!SFXok()||SFX.enabled;snd.textContent=on?'Som: ligado':'Som: desligado';snd.setAttribute('aria-pressed',String(on))}
snd.onclick=()=>{if(SFXok()){SFX.set(!SFX.enabled);if(SFX.enabled)SFX.ui()}sndLbl()};
if(SFXok()) SFX.profile='mapa';
const sp=document.getElementById('splash');
// a abertura aparece ao abrir o simulador; quem volta de uma situação cai direto no mapa
let back=false; try{back=sessionStorage.getItem('rc2_in')==='1'||/\/sa(\?|$)/.test(new URL(document.referrer||'x:','http://x').pathname)}catch(e){}
try{sessionStorage.setItem('rc2_in','1')}catch(e){}
if(back){sp.hidden=true; document.addEventListener('pointerdown',function u(){if(SFXok()){SFX.unlock();SFX.ambient()} document.removeEventListener('pointerdown',u)},{once:true})}
else {sp.hidden=false; setTimeout(()=>{const b=document.getElementById('enter'); if(b) b.focus()},50);}
document.getElementById('enter').onclick=()=>{if(SFXok()){SFX.unlock();SFX.start();SFX.ambient()} sp.classList.add('off'); setTimeout(()=>sp.hidden=true,600)};
sndLbl(); draw();

/* mapa ocupa a tela toda: o recorte (viewBox) acompanha o formato da janela, mostrando mais terreno e mar nas bordas */
(function(){const svg=document.querySelector('.mapbox svg'), tb=document.querySelector('.topbar'); if(!svg) return;
  function fit(){ if(tb) document.documentElement.style.setProperty('--tbh',tb.offsetHeight+'px');
    const r=svg.getBoundingClientRect(); if(!r.width||!r.height) return; const A=r.width/r.height; let x=0,y=0,w=1000,h=680;
    if(A>1000/680){w=Math.min(1800,680*A); x=Math.max(-400,(1000-w)/2);} else {h=Math.min(1280,1000/A); y=Math.max(-300,(680-h)/2);}
    svg.setAttribute('viewBox',x.toFixed(1)+' '+y.toFixed(1)+' '+w.toFixed(1)+' '+h.toFixed(1)); }
  fit(); addEventListener('resize',fit); setTimeout(fit,200);})();
