/* THE DESIGNER — engine */
(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const el = {
    body: document.body, line: $("#line"), card: $("#card"), choices: $("#choices"),
    cont: $("#continue"), day: $("#daycard"), fig: $("#figure"), log: $("#log"),
    session: $("#session"), title: $("#title"), end: $("#end"), flash: $("#flash")
  };

  /* ───────── state ───────── */
  let S;
  const fresh = () => ({
    stats: { money: 0, trust: 0, rep: 0, integ: 0, harm: 0, ai: 0 },
    flags: {}, choices: {}, labels: {}, times: []
  });

  /* ───────── sound (generated, no files) ───────── */
  const Snd = {
    ctx: null, master: null, amb: null, nodes: {}, on: true, voice: true, base: 0.9,
    init() {
      if (this.ctx) return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const c = this.ctx = new AC();
      this.master = c.createGain(); this.master.gain.value = this.on ? 1 : 0; this.master.connect(c.destination);
      this.amb = c.createGain(); this.amb.gain.value = 0; this.amb.connect(this.master);

      // room tone: brown noise
      const len = c.sampleRate * 4, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
      this.noiseBuf = buf;
      const room = c.createBufferSource(); room.buffer = buf; room.loop = true;
      const roomLp = c.createBiquadFilter(); roomLp.type = "lowpass"; roomLp.frequency.value = 380;
      const roomG = c.createGain(); roomG.gain.value = 0.11;
      room.connect(roomLp).connect(roomG).connect(this.amb); room.start();

      // drone
      const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 260; lp.Q.value = 3;
      const lfo = c.createOscillator(); lfo.frequency.value = 0.05;
      const lfoG = c.createGain(); lfoG.gain.value = 120; lfo.connect(lfoG).connect(lp.frequency); lfo.start();
      const dG = c.createGain(); dG.gain.value = 0.16; lp.connect(dG).connect(this.amb);
      const mk = (type, f, g) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f;
        const og = c.createGain(); og.gain.value = g; o.connect(og).connect(lp); o.start(); return o; };
      const o1 = mk("sawtooth", 55, 0.32), o2 = mk("sawtooth", 55.35, 0.28), o3 = mk("sine", 82.4, 0.4);

      // shimmer (reveal) and hum (lights) — start silent
      const sh = c.createOscillator(); sh.frequency.value = 1318.5;
      const shG = c.createGain(); shG.gain.value = 0; sh.connect(shG).connect(this.amb); sh.start();
      const trem = c.createOscillator(); trem.frequency.value = 0.3; const tremG = c.createGain(); tremG.gain.value = 0;
      trem.connect(tremG).connect(shG.gain); trem.start();
      const hum = c.createOscillator(); hum.type = "sawtooth"; hum.frequency.value = 100;
      const humLp = c.createBiquadFilter(); humLp.type = "lowpass"; humLp.frequency.value = 700;
      const humG = c.createGain(); humG.gain.value = 0; hum.connect(humLp).connect(humG).connect(this.amb); hum.start();

      this.nodes = { o1, o2, o3, dG, roomG, shG, tremG, humG, lp };
      this.amb.gain.setTargetAtTime(this.base, c.currentTime, 3);
    },
    ramp(param, v, t = 2) { if (this.ctx) param.setTargetAtTime(v, this.ctx.currentTime, t / 3); },
    mode(m) {
      if (!this.ctx) return;
      const n = this.nodes;
      if (m === "normal") {
        this.ramp(n.o1.frequency, 55); this.ramp(n.o2.frequency, 55.35); this.ramp(n.o3.frequency, 82.4);
        this.ramp(n.dG.gain, 0.16); this.ramp(n.roomG.gain, 0.11); this.ramp(n.shG.gain, 0); this.ramp(n.tremG.gain, 0); this.ramp(n.humG.gain, 0);
      } else if (m === "reveal") {
        this.ramp(n.o1.frequency, 46.25, 5); this.ramp(n.o2.frequency, 46.6, 5); this.ramp(n.o3.frequency, 69.3, 5);
        this.ramp(n.dG.gain, 0.22, 4); this.ramp(n.roomG.gain, 0.03, 4); this.ramp(n.shG.gain, 0.006, 6); this.ramp(n.tremG.gain, 0.005, 6);
      } else if (m === "lights") {
        this.ramp(n.dG.gain, 0.02, 0.4); this.ramp(n.roomG.gain, 0.0, 0.4); this.ramp(n.shG.gain, 0, 0.4); this.ramp(n.tremG.gain, 0, 0.4);
        this.ramp(n.humG.gain, 0.02, 0.3);
      } else if (m === "dark") {
        this.ramp(n.humG.gain, 0, 1.5); this.ramp(n.dG.gain, 0.2, 4); this.ramp(n.shG.gain, 0.004, 6); this.ramp(n.tremG.gain, 0.003, 6);
      }
    },
    duck(on) { if (this.amb) this.ramp(this.amb.gain, on ? this.base * 0.45 : this.base, 0.6); },
    noise(dur, freq, gain, type = "bandpass") {
      if (!this.ctx) return;
      const c = this.ctx, t = c.currentTime;
      const s = c.createBufferSource(); s.buffer = this.noiseBuf;
      const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq;
      const g = c.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f).connect(g).connect(this.master); s.start(t, Math.random() * 2); s.stop(t + dur + 0.05);
    },
    tone(f, dur, gain, type = "sine", f2) {
      if (!this.ctx) return;
      const c = this.ctx, t = c.currentTime;
      const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(this.master); o.start(t); o.stop(t + dur + 0.05);
    },
    click() { this.noise(0.09, 2200, 0.5); this.tone(90, 0.35, 0.35, "sine", 45); },
    growl() { this.tone(62, 1.4, 0.45, "sawtooth", 38); this.tone(65, 1.2, 0.25, "square", 41); this.glitch(); },
    boom() { this.tone(48, 2.6, 0.5, "sine", 30); this.noise(1.6, 120, 0.25, "lowpass"); },
    glitch() {
      if (!this.ctx) return;
      for (let i = 0; i < 6; i++) setTimeout(() => this.noise(0.05 + Math.random() * 0.06, 800 + Math.random() * 4000, 0.6), i * 70 + Math.random() * 40);
    },
    setOn(v) { this.on = v; if (this.master) this.ramp(this.master.gain, v ? 1 : 0, 0.3); }
  };

  /* ───────── voice ───────── */
  const voiceEl = new Audio();
  voiceEl.preload = "auto";
  let voiceDone = null;
  function playVoice(id) {
    return new Promise(resolve => {
      if (!Snd.voice) return resolve(false);
      let settled = false;
      const done = ok => { if (settled) return; settled = true; el.fig.classList.remove("speaking"); Snd.duck(false); voiceDone = null; resolve(ok); };
      voiceDone = done;
      voiceEl.onended = () => done(true);
      voiceEl.onerror = () => done(false);
      voiceEl.src = `audio/${id}.mp3`;
      const p = voiceEl.play();
      el.fig.classList.add("speaking"); Snd.duck(true);
      if (p && p.catch) p.catch(() => done(false));
    });
  }
  function stopVoice() { try { voiceEl.pause(); } catch (e) {} if (voiceDone) voiceDone(false); }
  function preload(id) { const a = new Audio(); a.preload = "auto"; a.src = `audio/${id}.mp3`; }

  /* ───────── input ───────── */
  let advanceHook = null;
  function waitAdvance(armDelay = 350) {
    return new Promise(resolve => {
      const armed = Date.now() + armDelay;
      advanceHook = () => { if (Date.now() < armed) return; advanceHook = null; resolve(); };
    });
  }
  $("#stage").addEventListener("click", e => {
    if (e.target.closest("button")) return;
    if (advanceHook) advanceHook();
  });
  let choiceHook = null;
  document.addEventListener("keydown", e => {
    if (e.key === " " || e.key === "Enter") {
      if (document.activeElement && document.activeElement.tagName === "BUTTON") return;
      e.preventDefault(); if (advanceHook) advanceHook();
    }
    if (choiceHook) {
      const k = e.key.toLowerCase(), map = { a: 0, b: 1, c: 2, 1: 0, 2: 1, 3: 2 };
      if (k in map) choiceHook(map[k]);
    }
  });

  /* ───────── visuals ───────── */
  function setFig(f) {
    if (f.o != null) el.fig.style.setProperty("--fig-o", f.o);
    if (f.s != null) el.fig.style.setProperty("--fig-s", f.s);
  }
  function flickerFig() { el.fig.classList.remove("flicker"); void el.fig.offsetWidth; el.fig.classList.add("flicker"); }
  function tiltFig() {
    const c = Math.random() < 0.5 ? "tilt" : "tilt-r";
    el.fig.classList.add(c); setTimeout(() => el.fig.classList.remove(c), 2600);
  }
  function showCard(c) {
    if (!c) return;
    const esc = t => String(t).replace(/[&<>]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[m]));
    let h = `<div class="from">${esc(c.from)}</div>`;
    if (c.subject) h += `<div class="subj">${esc(c.subject)}</div>`;
    h += `<div class="body">${esc(c.body)}</div>`;
    if (c.table) h += "<table>" + c.table.map((r, i) =>
      `<tr${i === c.table.length - 1 ? ' class="self"' : ""}>${r.map(x => `<td>${esc(x)}</td>`).join("")}</tr>`).join("") + "</table>";
    el.card.innerHTML = h; el.card.style.display = "block";
    el.card.classList.remove("show"); void el.card.offsetWidth; el.card.classList.add("show");
  }
  async function clearCard() {
    if (el.card.style.display === "none" || !el.card.innerHTML) return;
    el.card.classList.remove("show"); await sleep(450); el.card.style.display = "none"; el.card.innerHTML = "";
  }
  async function showLine(text, reveal) {
    el.line.classList.remove("show");
    await sleep(280);
    el.line.textContent = text;
    el.line.classList.toggle("reveal", !!reveal);
    void el.line.offsetWidth;
    el.line.classList.add("show");
  }
  async function hideLine() { el.line.classList.remove("show"); await sleep(450); el.line.textContent = ""; }
  function logLine(t) { const d = document.createElement("div"); d.textContent = t; el.log.appendChild(d); }

  async function doFx(fx) {
    if (fx === "glitch") {
      Snd.glitch(); flickerFig();
      el.line.classList.add("glitch"); setTimeout(() => el.line.classList.remove("glitch"), 1900);
      logLine("› simulation 0417 · week complete");
    } else if (fx === "shift") {
      el.body.classList.add("shift"); Snd.mode("reveal");
      el.fig.classList.add("center"); setFig({ o: 0.9, s: 1.04 });
      el.session.textContent = "S-0417 · observer present";
    } else if (fx === "lights") {
      Snd.glitch(); el.flash.style.transition = "none"; el.flash.style.opacity = 0.9;
      await sleep(60); el.flash.style.transition = "opacity 1.8s ease"; el.flash.style.opacity = 0;
      el.body.classList.add("lights"); Snd.mode("lights"); setFig({ o: 1, s: 1.08 });
      logLine("› lights on");
    } else if (fx === "dark") {
      el.body.classList.remove("lights"); Snd.mode("dark"); setFig({ o: 0.4, s: 1.05 });
    }
  }

  /* ───────── impatience: skipping too fast annoys the narrator ───────── */
  const FAST_MS = 1600, BURST = 3, WINDOW_MS = 9000, COOLDOWN_MS = 15000;
  let fastSkips = [], lastAnnoy = -1e9, annoyCount = 0;
  function noteAdvance(shownAt, stillTalking) {
    const now = Date.now();
    if (stillTalking || now - shownAt < FAST_MS) fastSkips.push(now);
    fastSkips = fastSkips.filter(t => now - t < WINDOW_MS);
    return fastSkips.length >= BURST && now - lastAnnoy > COOLDOWN_MS;
  }
  async function annoyed() {
    const lines = STORY.annoyed;
    const b = lines[Math.min(annoyCount, lines.length - 1)];
    annoyCount++; lastAnnoy = Date.now(); fastSkips = [];
    el.body.classList.add("annoyed"); Snd.growl(); flickerFig(); tiltFig();
    const prevO = el.fig.style.getPropertyValue("--fig-o");
    setFig({ o: Math.min(1, (parseFloat(prevO) || 0.3) + 0.35) });
    await showLine(b.text);
    el.line.classList.add("angry");
    const adv = waitAdvance(2000); // forced pause: clicks ignored for 2 s
    playVoice(b.id).then(async ok => {
      if (!ok) await sleep(1800);
      if (advanceHook) el.cont.classList.add("show");
    });
    await adv;
    stopVoice(); el.cont.classList.remove("show");
    el.body.classList.remove("annoyed"); el.line.classList.remove("angry");
    if (prevO) setFig({ o: prevO });
  }

  /* ───────── beats ───────── */
  const visible = b => !b.when || b.when(S);
  async function playBeat(b) {
    if (!visible(b)) return;
    if (b.fig) setFig(b.fig);
    if (b.fx) await doFx(b.fx);
    if (b.card) showCard(b.card);
    await showLine(b.text, b.vs === "reveal");
    // waits for the player: click / tap / space / enter. Never advances by itself.
    const adv = waitAdvance(400);
    const shownAt = Date.now();
    let talking = true;
    playVoice(b.id).then(async ok => {
      talking = false;
      if (!ok) await sleep(Math.min(3000, 800 + b.text.length * 20));
      if (advanceHook) el.cont.classList.add("show");
    });
    await adv;
    const tooFast = noteAdvance(shownAt, talking && Snd.voice);
    stopVoice(); el.cont.classList.remove("show");
    if (tooFast) await annoyed();
  }
  async function playBeats(list) {
    const vis = list.filter(visible);
    for (let i = 0; i < vis.length; i++) {
      if (vis[i + 1]) preload(vis[i + 1].id);
      await playBeat(vis[i]);
    }
  }

  async function choose(prompt, options, { final = false } = {}) {
    await playBeatNoWait(prompt);
    el.choices.innerHTML = ""; el.choices.classList.toggle("final", final);
    const btns = options.map((o, i) => {
      const b = document.createElement("button");
      b.className = "choice";
      b.innerHTML = final ? "" : `<span class="k">${o.key}</span>`;
      const span = document.createElement("span"); span.textContent = o.label; b.appendChild(span);
      el.choices.appendChild(b);
      return b;
    });
    for (const b of btns) { await sleep(180); b.classList.add("show"); }
    const t0 = performance.now();
    const idx = await new Promise(resolve => {
      btns.forEach((b, i) => b.addEventListener("click", () => resolve(i), { once: true }));
      choiceHook = i => resolve(i);
    });
    choiceHook = null;
    const secs = (performance.now() - t0) / 1000;
    stopVoice(); Snd.click(); tiltFig();
    btns.forEach((b, i) => { b.disabled = true; b.classList.add(i === idx ? "picked" : "gone"); });
    await sleep(750);
    btns[idx].classList.add("gone");
    await sleep(450);
    el.choices.innerHTML = "";
    return { opt: options[idx], secs };
  }
  // the prompt line plays while buttons appear (no click needed)
  async function playBeatNoWait(b) {
    await showLine(b.text, b.vs === "reveal");
    playVoice(b.id);
  }

  /* ───────── day ───────── */
  async function dayTitle(d) {
    await hideLine(); await clearCard();
    el.day.classList.remove("show");
    el.day.className = "big";
    el.day.innerHTML = `<div>${d.title}<small>${d.time}</small></div>`;
    Snd.boom();
    void el.day.offsetWidth; el.day.classList.add("show", "flick");
    if (d.fig) setFig(d.fig);
    flickerFig();
    await sleep(1900);
    el.day.classList.remove("show"); await sleep(800);
    el.day.className = ""; el.day.textContent = `${d.title} · ${d.time}`;
    void el.day.offsetWidth; el.day.classList.add("show");
  }

  async function playDay(d) {
    await dayTitle(d);
    if (d.key === "tue") { el.session.textContent = "S-0417 · observing"; el.session.classList.add("show"); }
    if (d.key === "wed") logLine("› response latency · logging");
    await playBeats(d.beats);
    const { opt, secs } = await choose(d.prompt, d.options);
    S.choices[d.key] = opt.key; S.labels[d.key] = opt.label; S.times.push(secs);
    for (const k in opt.fx || {}) S.stats[k] += opt.fx[k];
    if (opt.flag) S.flags[opt.flag] = true;
    if (d.latency) logLine(`› ${d.key} · decision ${secs.toFixed(2)} s`);
    await clearCard();
    await playBeats(opt.reaction);
  }

  function pickEnding() {
    const c = S.choices, s = S.stats;
    if (c.fri === "C") return "complicated";
    if (s.harm >= 3) return "burned";
    if (c.fri === "B") return "human";
    if (s.ai >= 3) return "adopter";
    return "safe";
  }

  /* ───────── main ───────── */
  async function run() {
    S = fresh();
    await playBeats(STORY.intro);
    for (const d of STORY.days) await playDay(d);

    const endKey = pickEnding(), ending = STORY.endings[endKey];
    S.ending = ending.title;
    await hideLine(); await clearCard();
    el.day.classList.remove("show");
    await sleep(900);
    await playBeats(ending.epilogue);

    // the reveal
    el.day.textContent = "";
    await playBeats(STORY.reveal);
    await playBeats(ending.verdict);
    await playBeats(STORY.revealOutro);

    const F = STORY.final;
    const { opt, secs } = await choose(F.prompt, F.options, { final: true });
    S.finalAnswer = opt.label;
    const longest = secs > Math.max(...S.times);
    logLine(`› final · response ${secs.toFixed(2)} s`);
    if (longest) setTimeout(() => logLine("› longest decision of the session"), 900);
    await playBeats(opt.reaction);
    await playBeats([F.last]);

    await hideLine();
    setFig({ o: 0, s: 1.3 });
    await sleep(2600);
    showEnd();
    running = false;
  }

  function showEnd() {
    const names = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday" };
    $("#end-title").textContent = S.ending;
    const ol = $("#end-list"); ol.innerHTML = "";
    const add = (k, v) => { const li = document.createElement("li"); const b = document.createElement("b"); b.textContent = k;
      const s = document.createElement("span"); s.textContent = v; li.append(b, s); ol.appendChild(li); };
    for (const k in names) add(names[k], S.labels[k]);
    add("Your answer", S.finalAnswer);
    el.end.classList.add("show");
  }

  function reset() {
    el.body.className = ""; el.log.innerHTML = ""; el.session.classList.remove("show"); el.session.textContent = "";
    el.fig.className = ""; el.fig.removeAttribute("style"); setFig({ o: 0.15, s: 0.8 });
    el.day.className = ""; el.day.textContent = ""; el.line.textContent = ""; el.card.style.display = "none";
    Snd.mode("normal");
    fastSkips = []; lastAnnoy = -1e9; annoyCount = 0;
  }

  /* ───────── controls ───────── */
  let running = false;   // guard: the story must only ever run once at a time
  $("#begin").addEventListener("click", async e => {
    if (running) return; running = true;
    e.currentTarget.disabled = true; e.currentTarget.blur();
    Snd.init(); if (Snd.ctx && Snd.ctx.state === "suspended") Snd.ctx.resume();
    // unlock audio element on iOS
    voiceEl.src = "audio/i01.mp3"; voiceEl.muted = true; voiceEl.play().then(() => { voiceEl.pause(); voiceEl.muted = false; }).catch(() => { voiceEl.muted = false; });
    el.title.classList.remove("show");
    Snd.boom();
    // the figure steps back into the dark and the week begins
    setFig({ o: 0.85, s: 1 }); el.fig.classList.add("center");
    el.body.classList.remove("opening");
    await sleep(50);
    el.fig.classList.remove("center"); setFig({ o: 0.15, s: 0.8 });
    await sleep(2200);
    run();
  });
  $("#restart").addEventListener("click", async e => {
    if (running) return; running = true; e.currentTarget.blur();
    el.end.classList.remove("show"); reset(); await sleep(1800); run();
  });
  const tgS = $("#tg-sound"), tgV = $("#tg-voice");
  tgS.addEventListener("click", () => { const v = tgS.getAttribute("aria-pressed") !== "true"; tgS.setAttribute("aria-pressed", v); Snd.setOn(v); });
  tgV.addEventListener("click", () => { const v = tgV.getAttribute("aria-pressed") !== "true"; tgV.setAttribute("aria-pressed", v); Snd.voice = v; if (!v) stopVoice(); });

  setFig({ o: 0.15, s: 0.8 });
})();
