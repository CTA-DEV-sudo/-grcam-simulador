/* Efeitos sonoros do simulador, sintetizados com Web Audio (sem arquivos de áudio).
   window.SFX.ok() acerto · mod() erro · crit() erro que pode matar · info() aviso
   lock() cadeado · press() botão/comando · valve() válvula · alert() mudança de cenário
   tick() cronômetro · motor() partida de motor · finish() debriefing · ambient() ruído da planta */
(function () {
  const KEY = 'rc2_som';
  let ctx = null, master = null, amb = null;
  let on = (() => { try { return localStorage.getItem(KEY) !== '0'; } catch (e) { return true; } })();

  function ac() {
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      ctx = new C(); master = ctx.createGain(); master.gain.value = 1.5;
      const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(o) {
    const c = ac(); if (!c || !on) return;
    const t0 = c.currentTime + (o.at || 0), d = o.dur || 0.2;
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(o.f, t0);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t0 + (o.glide || d));
    const v = o.vol ?? 0.25, a = o.att ?? 0.008;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + a);
    g.gain.setValueAtTime(v, t0 + Math.max(a, d - (o.rel ?? 0.08)));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    let node = osc;
    if (o.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; osc.connect(f); node = f; }
    node.connect(g); g.connect(master); osc.start(t0); osc.stop(t0 + d + 0.05);
  }
  function noise(o) {
    const c = ac(); if (!c || !on) return;
    const t0 = c.currentTime + (o.at || 0), d = o.dur || 0.05;
    const len = Math.ceil(c.sampleRate * d), buf = c.createBuffer(1, len, c.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, o.decay ?? 3);
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = o.ft || 'bandpass'; f.frequency.value = o.f || 2500; f.Q.value = o.q ?? 1.5;
    const g = c.createGain(); g.gain.value = o.vol ?? 0.3;
    src.connect(f); f.connect(g); g.connect(master); src.start(t0);
  }


  function tone2(bus, o) { const keep = master; master = bus; try { tone(o); } finally { master = keep; } }
  function noise2(bus, o) { const keep = master; master = bus; try { noise(o); } finally { master = keep; } }

  const SFX = {
    get enabled() { return on; },
    profile: null,
    set(v) {
      on = !!v; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) { }
      if (!on && amb) { amb.stop(); amb = null; } else if (on) SFX.ambient();
    },
    unlock() { ac(); },
    // acerto: dois toques ascendentes, curtos e limpos
    ok() { tone({ f: 784, dur: 0.12, vol: 0.18 }); tone({ f: 1175, dur: 0.22, vol: 0.18, at: 0.1 }); },
    // abertura: subida com brilho, ao entrar na planta
    start() { noise({ dur: 0.9, f: 900, ft: 'bandpass', q: 0.6, vol: 0.18, decay: 1.2 }); tone({ f: 110, f2: 440, glide: 0.8, dur: 0.9, vol: 0.16, type: 'sawtooth', lp: 1500, att: 0.05 }); [523, 784, 1047].forEach((f, i) => tone({ f, dur: 0.5, vol: 0.13, at: 0.75 + i * 0.1, type: 'triangle' })); },
    // clique de interface (botões do jogo)
    ui() { tone({ f: 880, f2: 1320, glide: 0.06, dur: 0.08, vol: 0.12, type: 'triangle' }); },
    // aviso neutro
    info() { tone({ f: 660, dur: 0.1, vol: 0.12, type: 'triangle' }); },
    // erro: buzzer grave duplo
    mod() { tone({ f: 196, dur: 0.16, vol: 0.2, type: 'square', lp: 1200 }); tone({ f: 165, dur: 0.24, vol: 0.2, type: 'square', lp: 1200, at: 0.19 }); },
    // erro que pode matar: impacto grave + sirene industrial subindo e descendo
    crit() {
      noise({ dur: 0.35, f: 120, ft: 'lowpass', q: 0.7, vol: 0.9, decay: 2 });
      tone({ f: 70, f2: 38, dur: 0.5, vol: 0.5, type: 'sine' });
      for (let i = 0; i < 3; i++) {
        tone({ f: 520, f2: 1050, glide: 0.42, dur: 0.45, vol: 0.2, type: 'sawtooth', lp: 2600, at: 0.35 + i * 0.5, att: 0.02, rel: 0.05 });
      }
    },
    // cadeado: estalo metálico do fecho
    lock() { noise({ dur: 0.04, f: 3800, q: 3, vol: 0.45 }); noise({ dur: 0.05, f: 2200, q: 4, vol: 0.35, at: 0.07 }); tone({ f: 2900, dur: 0.12, vol: 0.05, type: 'triangle', at: 0.07 }); },
    // botão ou comando: clique seco
    press() { noise({ dur: 0.025, f: 1800, q: 2, vol: 0.35 }); tone({ f: 140, dur: 0.05, vol: 0.12, type: 'square', lp: 800 }); },
    // válvula: rangido do volante
    valve() { tone({ f: 95, f2: 130, dur: 0.6, vol: 0.12, type: 'sawtooth', lp: 500, att: 0.05 }); noise({ dur: 0.6, f: 900, q: 6, vol: 0.08, decay: 0.5 }); },
    // fala/rádio: chiado curto do rádio
    talk() { noise({ dur: 0.14, f: 1500, q: 0.8, vol: 0.12, decay: 0.3 }); tone({ f: 1250, dur: 0.06, vol: 0.06, type: 'square', at: 0.14 }); },
    // mudança de cenário: alerta de atenção em dois tons
    alert() { [0, 0.32, 0.64].forEach(t => { tone({ f: 988, dur: 0.14, vol: 0.2, type: 'square', lp: 3000, at: t }); tone({ f: 740, dur: 0.14, vol: 0.2, type: 'square', lp: 3000, at: t + 0.15 }); }); },
    // cronômetro nos últimos segundos
    tick(urgent) { tone({ f: urgent ? 1400 : 1000, dur: 0.05, vol: urgent ? 0.14 : 0.08, type: 'triangle' }); },
    // motor partindo
    motor() {
      tone({ f: 30, f2: 118, glide: 1.4, dur: 2.2, vol: 0.22, type: 'sawtooth', lp: 700, att: 0.15, rel: 0.6 });
      tone({ f: 60, f2: 236, glide: 1.4, dur: 2.2, vol: 0.08, type: 'square', lp: 900, att: 0.15, rel: 0.6 });
      noise({ dur: 0.08, f: 500, q: 1, vol: 0.4 });
    },
    // debriefing: fechamento
    finish() { [523, 659, 784, 1047].forEach((f, i) => tone({ f, dur: 0.32, vol: 0.14, at: i * 0.12, type: 'triangle' })); },
    // ambiente industrial: ronco de fundo, motores, ventilação e eventos aleatórios (batidas metálicas,
    // ar comprimido, vapor, bip de ré de empilhadeira); o perfil muda com a área da situação
    ambient() {
      const c = ac(); if (!c || !on || amb) return;
      const prof = SFX.profile || 'refinaria', nodes = [], timers = [];
      const bus = c.createGain(); bus.gain.value = 0; bus.connect(master);
      bus.gain.linearRampToValueAtTime(1.8, c.currentTime + 2.5);
      const loopNoise = (sec, color) => {
        const len = c.sampleRate * sec, buf = c.createBuffer(1, len, c.sampleRate), ch = buf.getChannelData(0);
        let l = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; l = color === 'brown' ? (l + 0.02 * w) / 1.02 : w; ch[i] = color === 'brown' ? l * 3.5 : w; }
        const src = c.createBufferSource(); src.buffer = buf; src.loop = true; return src;
      };
      const chain = (src, type, freq, q, vol) => {
        const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
        const g = c.createGain(); g.gain.value = vol; src.connect(f); f.connect(g); g.connect(bus); src.start(); nodes.push(src); return g;
      };
      // ronco grave do galpão
      chain(loopNoise(5, 'brown'), 'lowpass', 220, 0.7, 0.09);
      // ventilação / exaustores
      chain(loopNoise(3, 'white'), 'bandpass', 700, 0.6, 0.012);
      // motores elétricos (60 Hz e harmônicos) com variação lenta
      [[60, 0.018], [120, 0.012], [180, 0.005]].forEach(([f, v]) => {
        const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f + Math.random() * 0.6;
        const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 320;
        const g = c.createGain(); g.gain.value = v; const lfo = c.createOscillator(), lg = c.createGain();
        lfo.frequency.value = 0.07 + Math.random() * 0.1; lg.gain.value = v * 0.4; lfo.connect(lg); lg.connect(g.gain);
        o.connect(lp); lp.connect(g); g.connect(bus); o.start(); lfo.start(); nodes.push(o, lfo);
      });
      if (prof === 'correia') {
        // correia em movimento: chiado da lona e batida ritmada dos roletes
        chain(loopNoise(3, 'white'), 'bandpass', 2400, 1.2, 0.01);
        let k = 0; timers.push(setInterval(() => { if (!on) return; noise2(bus, { dur: 0.03, f: 900 + (k++ % 3) * 140, q: 5, vol: 0.05 }); }, 340));
      }
      if (prof === 'reducao') {
        // zumbido forte das cubas e do barramento
        const o = c.createOscillator(); o.type = 'square'; o.frequency.value = 120; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260;
        const g = c.createGain(); g.gain.value = 0.02; o.connect(lp); lp.connect(g); g.connect(bus); o.start(); nodes.push(o);
      }
      const ev = {
        clank() { const f = [420, 610, 880][Math.floor(Math.random() * 3)]; noise2(bus, { dur: 0.08, f: 1600, q: 2, vol: 0.12 }); [f, f * 2.76, f * 5.4].forEach((h, i) => tone2(bus, { f: h, dur: 0.9 - i * 0.2, vol: 0.035 / (i + 1), type: 'sine', att: 0.002 })); },
        air() { noise2(bus, { dur: 0.6 + Math.random() * 0.9, f: 5200, ft: 'highpass', q: 0.5, vol: 0.05, decay: 0.6 }); },
        steam() { noise2(bus, { dur: 1.6 + Math.random(), f: 3000, ft: 'bandpass', q: 0.4, vol: 0.06, decay: 0.4 }); },
        beeper() { for (let i = 0; i < 5; i++) tone2(bus, { f: 1180, dur: 0.22, vol: 0.022, type: 'square', at: i * 0.5, lp: 2500 }); },
        hammer() { for (let i = 0; i < 3; i++) { noise2(bus, { dur: 0.05, f: 2200, q: 3, vol: 0.07, at: i * 0.45 }); tone2(bus, { f: 1350, dur: 0.35, vol: 0.015, at: i * 0.45, att: 0.002 }); } },
        crane() { tone2(bus, { f: 85, f2: 110, glide: 2.5, dur: 3, vol: 0.03, type: 'sawtooth', lp: 400, att: 0.4, rel: 0.8 }); },
      };
      const pool = { refinaria: ['clank', 'air', 'steam', 'steam', 'beeper', 'hammer'], reducao: ['clank', 'air', 'crane', 'crane', 'beeper', 'hammer'], correia: ['clank', 'air', 'beeper', 'hammer', 'clank'] }[prof] || ['clank', 'air', 'beeper'];
      const next = () => { timers.push(setTimeout(() => { if (on && document.visibilityState !== 'hidden') ev[pool[Math.floor(Math.random() * pool.length)]](); next(); }, 3500 + Math.random() * 6500)); };
      next();
      amb = { stop() { timers.forEach(t => { clearTimeout(t); clearInterval(t); }); bus.gain.cancelScheduledValues(c.currentTime); bus.gain.setTargetAtTime(0, c.currentTime, 0.3); setTimeout(() => nodes.forEach(n => { try { n.stop(); } catch (e) { } }), 1500); } };
    },
  };
  // o navegador só libera áudio depois de um clique ou tecla
  const first = () => { SFX.unlock(); SFX.ambient(); window.removeEventListener('pointerdown', first); window.removeEventListener('keydown', first); };
  window.addEventListener('pointerdown', first); window.addEventListener('keydown', first);
  window.SFX = SFX;
})();
