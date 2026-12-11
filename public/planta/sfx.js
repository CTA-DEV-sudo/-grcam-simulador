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
      ctx = new C(); master = ctx.createGain(); master.gain.value = 0.8;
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

  const SFX = {
    get enabled() { return on; },
    set(v) {
      on = !!v; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) { }
      if (!on && amb) { amb.stop(); amb = null; } else if (on) SFX.ambient();
    },
    unlock() { ac(); },
    // acerto: dois toques ascendentes, curtos e limpos
    ok() { tone({ f: 784, dur: 0.12, vol: 0.18 }); tone({ f: 1175, dur: 0.22, vol: 0.18, at: 0.1 }); },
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
    // ruído de fundo da planta (zumbido elétrico + ventilação), bem baixo
    ambient() {
      const c = ac(); if (!c || !on || amb) return;
      const len = c.sampleRate * 4, buf = c.createBuffer(1, len, c.sampleRate), ch = buf.getChannelData(0);
      let last = 0; for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; ch[i] = last * 3.2 + 0.05 * Math.sin(i / c.sampleRate * 2 * Math.PI * 60); }
      const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
      const g = c.createGain(); g.gain.value = 0.05;
      src.connect(f); f.connect(g); g.connect(master); src.start(); amb = src;
    },
  };
  // o navegador só libera áudio depois de um clique ou tecla
  const first = () => { SFX.unlock(); SFX.ambient(); window.removeEventListener('pointerdown', first); window.removeEventListener('keydown', first); };
  window.addEventListener('pointerdown', first); window.addEventListener('keydown', first);
  window.SFX = SFX;
})();
