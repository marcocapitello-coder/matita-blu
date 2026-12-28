"use strict";
/* Matita blu: tutto resta sul telefono (localStorage), nessun server. */

const CHIAVE = "matitablu.v1";
const INTERVALLI = [1, 3, 7, 16, 35];          // giorni prima del prossimo ripasso
const QUOTE = { cong: 4, video: 3, frasi: 1, less: 1, dubbi: 1 };
const LUNGA = 10;
const MATERIE = { cong: "Congiuntivi", frasi: "Costruire le frasi", less: "Parole", dubbi: "Dubbi e false certezze", video: "Lezioni di Cortelazzo" };

/* ---------- i video di Cortelazzo ---------- */
const TEMI = {
  cong: "Congiuntivo", gram: "Grammatica e dubbi", etim: "Da dove vengono le parole", parole: "Parole rare, nuove, discusse", plast: "Parole di plastica",
  chiaro: "Scrivere chiaro", femm: "Nomi femminili", soc: "Lingua e società", polit: "Lingua e politica", canale: "Il canale"
};
const VIDEO = new Map(LEZIONI.map(([v, m, t, x]) => [v, { v, m, t, x: x.split("|"), p: (PAROLE_PROF[v] || "").split("|").filter(Boolean) }]));
// domande dei video, alternando i temi perché una giornata non sia tutta di etimologie
const DOMANDE_VIDEO = (() => {
  const perTema = Object.keys(TEMI).map(k => LEZIONI.filter(l => l[1] === k).flatMap(([v]) => (QUIZ_VIDEO[v] || []).map(([q, o, w], i) => ({ id: `v-${v}-${i}`, m: "video", t: "mc", q, o, w, v }))));
  const oltre = Object.entries(OLTRE).flatMap(([v, x]) => x.q.map(([q, o, w], i) => ({ id: `o-${v}-${i}`, m: LEZIONI.find(l => l[0] === v)[1] === "cong" ? "cong" : "video", t: "mc", q, o, w, v, oltre: true })));
  return perTema.flatMap(l => l.map((c, i) => [(i + .5) / l.length, c])).sort((a, b) => a[0] - b[0]).map(x => x[1]).concat(oltre);
})();
const videoDi = c => c.v || RETROSCENA[c.id]?.v || COLLEGATE[c.id];
const DA_VIDEO = 7; // almeno sette domande su dieci vengono dalle lezioni di Cortelazzo
const conVideo = l => [...l.filter(videoDi), ...l.filter(c => !videoDi(c))];

const CARTE = [
  ...DAI_VIDEO,
  ...DOMANDE_VIDEO,
  ...conVideo(DIFFICILI),
  ...conVideo(DOMANDE.filter(c => !DI_BASE.has(c.id))),
  ...conVideo(DOMANDE.filter(c => DI_BASE.has(c.id))),
  ...PAROLE.map(p => ({ id: p.id, m: "less", t: "parola", p }))
];
const PER_ID = new Map(CARTE.map(c => [c.id, c]));

/* ---------- date (sempre locali) ---------- */
const giorno = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const data = s => { const [a, m, g] = s.split("-").map(Number); return new Date(a, m - 1, g, 12); };
const piu = (s, n) => { const d = data(s); d.setDate(d.getDate() + n); return giorno(d); };
const distanza = (a, b) => Math.round((data(b) - data(a)) / 864e5);
const lunedi = s => piu(s, -((data(s).getDay() + 6) % 7));

/* ---------- stato ---------- */
const VUOTO = () => ({ v: 1, inizio: giorno(), carte: {}, giorni: {}, segnate: {}, quiz: null });
function valido(s) {
  const D = /^\d{4}-\d\d-\d\d$/;
  if (!s || s.v !== 1 || !D.test(s.inizio) || typeof s.carte !== "object" || !s.carte || typeof s.giorni !== "object" || !s.giorni) return null;
  const p = { v: 1, inizio: s.inizio, carte: {}, giorni: {}, segnate: {}, quiz: null };
  for (const [id, g] of Object.entries(s.segnate || {})) if (PER_ID.has(id) && D.test(g)) p.segnate[id] = g;
  for (const [id, c] of Object.entries(s.carte))
    if (PER_ID.has(id) && c && Number.isInteger(c.l) && c.l >= 0 && c.l <= 5 && D.test(c.d)) p.carte[id] = { l: c.l, d: c.d, ok: c.ok | 0, no: c.no | 0 };
  for (const [g, x] of Object.entries(s.giorni))
    if (D.test(g) && x) p.giorni[g] = { ok: x.ok | 0, tot: x.tot | 0, fatto: !!x.fatto };
  const q = s.quiz;
  if (q && D.test(q.g) && Array.isArray(q.coda) && q.coda.every(id => PER_ID.has(id)) && Number.isInteger(q.i) && q.i >= 0 && q.i < q.coda.length)
    p.quiz = { g: q.g, tipo: q.tipo === "libero" ? "libero" : "giorno", coda: q.coda, i: q.i, base: q.base | 0, ok: q.ok | 0, errori: (Array.isArray(q.errori) ? q.errori : []).filter(id => PER_ID.has(id)) };
  return p;
}
let S = VUOTO(), memoriaOk = true;
try { S = valido(JSON.parse(localStorage.getItem(CHIAVE))) || S; } catch { /* primo avvio */ }
function salva() { try { localStorage.setItem(CHIAVE, JSON.stringify(S)); memoriaOk = true; } catch { memoriaOk = false; } }

/* ---------- scelta delle domande ---------- */
const nuove = m => CARTE.filter(c => c.m === m && !S.carte[c.id]);
const scadute = m => CARTE.filter(c => S.carte[c.id] && S.carte[c.id].d <= giorno() && !(DI_BASE.has(c.id) && !S.carte[c.id].no) && (!m || c.m === m)).sort((a, b) => S.carte[a.id].d < S.carte[b.id].d ? -1 : 1);
// domande che chi usa l'app vuole rivedere spesso, anche se le sa: prima quelle ferme da più tempo
const OGNI = 3; // giorni tra una volta e l'altra
const segnate = () => Object.keys(S.segnate).map(id => PER_ID.get(id)).sort((a, b) => S.segnate[a.id] < S.segnate[b.id] ? -1 : 1);
const segna = id => { if (S.segnate[id]) delete S.segnate[id]; else S.segnate[id] = giorno(); salva(); };
const mescola = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };

function componi() {
  const presi = [], ha = new Set();
  const metti = c => { if (c && !ha.has(c.id) && presi.length < LUNGA) { ha.add(c.id); presi.push(c); } };
  const quanti = f => presi.filter(f).length, altre = c => !videoDi(c);
  const viste = CARTE.filter(c => S.carte[c.id]).sort((a, b) => S.carte[a.id].d < S.carte[b.id].d ? -1 : 1);
  // ogni giorno due video mai incontrati, così prima o poi passano tutti
  const noti = new Set(viste.map(videoDi).filter(Boolean)), posto = c => videoDi(c) || quanti(altre) < LUNGA - DA_VIDEO;
  for (const c of [...nuove("video"), ...CARTE.filter(c => c.m !== "video" && !S.carte[c.id])]) {
    if (presi.length >= 2) break;
    const v = videoDi(c); if (v && !noti.has(v)) { noti.add(v); metti(c); }
  }
  metti(PER_ID.get(parolaDelGiorno().id));
  // le domande segnate: due al giorno, tre se sono molte
  const mie = segnate(), diOggi = mie.length > 2 * OGNI ? 3 : 2; let messe = 0;
  for (const c of mie) if (messe < diOggi && distanza(S.segnate[c.id], giorno()) >= OGNI && !ha.has(c.id) && posto(c)) { metti(c); messe++; }
  // i congiuntivi hanno sempre i loro posti: prima un paio da ripassare, poi quelli nuovi, poi i più vecchi
  for (const l of [scadute("cong").slice(0, 2), nuove("cong"), scadute("cong"), viste.filter(c => c.m === "cong" && videoDi(c))])
    for (const c of l) { if (quanti(x => x.m === "cong") >= QUOTE.cong) break; if (posto(c)) metti(c); }
  // una domanda al giorno per arricchire il lessico, meglio se di un video già incontrato
  const ricche = nuove("video").filter(c => c.oltre), ricca = ricche.find(c => noti.has(c.v)) || ricche[0];
  metti(ricca);
  // altri ripassi, soprattutto dai video
  scadute().filter(c => videoDi(c) && c.m !== "cong").slice(0, ricca ? 1 : 2).forEach(metti);
  scadute().filter(c => altre(c) && c.m !== "cong").slice(0, 1).forEach(c => { if (posto(c)) metti(c); });
  for (const [m, n] of Object.entries(QUOTE))
    for (const c of nuove(m)) { if (quanti(x => x.m === m) >= n) break; if (posto(c)) metti(c); }
  [scadute(), CARTE.filter(c => !S.carte[c.id]), viste].forEach(l => l.forEach(c => { if (posto(c)) metti(c); }));
  [scadute(), viste].forEach(l => l.forEach(metti));
  return mescola(presi).map(c => c.id);
}
function parolaDelGiorno() {
  const n = Math.max(0, distanza(S.inizio, giorno()));
  return PAROLE[n % PAROLE.length];
}
function registra(c, giusta) {
  const g = giorno(), x = S.carte[c.id] || { l: 0, d: g, ok: 0, no: 0 };
  if (giusta) { x.d = piu(g, INTERVALLI[Math.min(x.l, 4)]); x.l = Math.min(5, x.l + 1); x.ok++; }
  else { x.l = 0; x.d = piu(g, 1); x.no++; }
  S.carte[c.id] = x;
  if (S.segnate[c.id]) S.segnate[c.id] = g;
  const d = S.giorni[g] || (S.giorni[g] = { ok: 0, tot: 0, fatto: false });
  d.tot++; if (giusta) d.ok++;
}
function serie() {
  let n = 0, g = giorno();
  if (!S.giorni[g]?.fatto) g = piu(g, -1);
  while (S.giorni[g]?.fatto) { n++; g = piu(g, -1); }
  return n;
}

/* ---------- confronto delle risposte ---------- */
const pulisci = s => s.toLowerCase().replace(/[’‘`´]/g, "'").replace(/[.,;:!?«»"]/g, " ").replace(/\s+/g, " ").trim();
const senzaAccenti = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function confronta(testo, ammesse) {
  const t = pulisci(testo);
  if (ammesse.some(a => pulisci(a) === t)) return "si";
  if (ammesse.some(a => senzaAccenti(pulisci(a)) === senzaAccenti(t))) return "accento";
  return "no";
}

/* ---------- interfaccia ---------- */
const V = document.getElementById("vista");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const $ = q => V.querySelector(q);
const plur = (n, uno, molti) => `${n} ${n === 1 ? uno : molti}`;
const CANALE = "https://www.instagram.com/lalinguisticapertutti/";
const post = v => v ? `<p><a href="https://www.instagram.com/lalinguisticapertutti/reel/${v}/" target="_blank" rel="noopener">Ascolta Cortelazzo su questo tema</a></p>` : "";
let attuale = "oggi";

function mostra(html, focus = true) { V.innerHTML = html; window.scrollTo(0, 0); if (focus) V.focus({ preventScroll: true }); }
function vai(dove) {
  attuale = dove;
  document.body.classList.remove("in-quiz");
  document.querySelectorAll("#barra button").forEach(b => b.dataset.vai === dove ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  ({ oggi: vOggi, esercizi: vEsercizi, settimana: vSettimana, opera: vOpera, video: vVideo, regole: vRegole, progressi: vProgressi })[dove]();
}

function vOggi() {
  const g = giorno(), fatto = S.giorni[g]?.fatto, p = parolaDelGiorno(), n = serie(), q = S.quiz;
  const inCorso = q && q.g === g;
  const dataLunga = new Date().toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" });
  const st = settimanaCorrente(), rip = scadute().length, op = operaCorrente();
  mostra(`
    <p class="tenue">${esc(dataLunga)}</p>
    <h1>${fatto ? "Per oggi hai finito" : inCorso ? "Riprendi da dove eri" : "Il quiz di oggi"}</h1>
    <p>${fatto ? `La prossima serie arriva domani. ${n > 1 ? `Sei a ${n} giorni di fila.` : ""}` : `${LUNGA} domande, circa cinque minuti.${rip ? ` ${plur(rip, "domanda", "domande")} da ripassare.` : ""}${n ? ` Sei a ${plur(n, "giorno", "giorni")} di fila.` : ""}`}</p>
    ${inCorso ? `<button class="primo" id="via">Continua</button>` : fatto ? `<button class="secondo" id="extra">Allenati ancora</button>` : `<button class="primo" id="via">Comincia</button>`}
    ${memoriaOk ? "" : `<p class="esito no">Il telefono non permette di salvare i progressi. Se usi la navigazione privata, disattivala.</p>`}
    <h2>Parola del giorno</h2>
    <div class="foglio"><p class="parola">${esc(p.p)}</p><p>${esc(maiusc(p.d))}.</p>${scheda(p)}</div>
    <h2>Questa settimana</h2>
    <button class="voce" id="sett"><span>${esc(st.t)}<small>${esc(st.tipo)}${st.au ? " · " + esc(st.au) : ""}</small></span><em>Leggi</em></button>
    <h2>Verdi, un brano al giorno</h2>
    <div class="foglio">${versoOpera(op, fraseOggi())}</div>
    <button class="voce" id="opera"><span>${esc(op.t)}<small>L'opera della settimana</small></span><em>Approfondisci</em></button>`);
  $("#opera").onclick = () => vai("opera");
  if ($("#via")) $("#via").onclick = () => { if (!inCorso) nuovoQuiz("giorno", componi()); domanda(); };
  if ($("#extra")) $("#extra").onclick = () => vai("esercizi");
  $("#sett").onclick = () => vai("settimana");
}
const maiusc = s => s[0].toUpperCase() + s.slice(1);

function vEsercizi() {
  const mie = segnate(), libero = coda => {
    if (S.quiz && S.quiz.tipo === "giorno" && S.quiz.g === giorno()) sospeso = S.quiz;
    nuovoQuiz("libero", mescola(coda.slice(0, LUNGA)).map(c => c.id)); domanda();
  };
  const incontrate = PAROLE.filter(p => S.carte[p.id]).sort((a, b) => a.p.localeCompare(b.p, "it"));
  const info = {
    cong: "Quando serve, quale tempo scegliere, quando è di troppo",
    frasi: "Ordine, legami, punteggiatura, chiarezza",
    less: "Parole rare ma utili, per capire e per scegliere quella giusta",
    dubbi: "Grafie incerte e regole di scuola che non sono vere regole",
    video: "Etimologie vere e false, parole di plastica, lingua e politica"
  };
  mostra(`<h1>Esercizi</h1><p class="tenue">Dieci domande su un solo argomento, quando vuoi. Contano per il ripasso, ma non sostituiscono il quiz del giorno.</p>
    ${mie.length ? `<h2>Da ripassare spesso</h2><p class="tenue">Le hai segnate tu: tornano nel quiz anche se rispondi sempre bene.</p>
    <button class="primo" id="mie">Ripassa ${mie.length > LUNGA ? `${LUNGA} di ${mie.length} domande` : plur(mie.length, "domanda", "domande")}</button>
    <details><summary>Vedi l'elenco</summary><div>${mie.map(c => `<div class="segnata"><p><b>${esc(titolo(c))}</b></p><p>${esc(soluzione(c))}</p><button class="secondo" data-togli="${c.id}" aria-label="Togli il segno: ${esc(titolo(c))}">Togli il segno</button></div>`).join("")}</div></details><h2>Per argomento</h2>` : `<p class="tenue">Dopo ogni risposta puoi toccare «Voglio ripassarla spesso»: la domanda tornerà nel quiz e la troverai qui.</p>`}
    ${Object.entries(MATERIE).map(([k, t]) => { const tot = CARTE.filter(c => c.m === k); return `<button class="voce" data-m="${k}"><span>${t}<small>${info[k]}</small></span><em>${tot.filter(c => S.carte[c.id]).length}/${tot.length}</em></button>`; }).join("")}
    ${incontrate.length ? `<h2>Il tuo dizionario</h2><p class="tenue">Le parole che hai già incontrato.</p>${incontrate.map(p => `<details><summary>${esc(p.p)}</summary><div><p>${esc(maiusc(p.d))}.</p>${scheda(p)}</div></details>`).join("")}` : ""}`);
  V.querySelectorAll("[data-m]").forEach(b => b.onclick = () => {
    const m = b.dataset.m, viste = CARTE.filter(c => c.m === m && S.carte[c.id] && S.carte[c.id].d > giorno()).sort((a, z) => S.carte[a.id].l - S.carte[z.id].l);
    libero([...scadute(m), ...nuove(m), ...viste]);
  });
  if ($("#mie")) $("#mie").onclick = () => libero(segnate());
  V.querySelectorAll("[data-togli]").forEach(b => b.onclick = () => { segna(b.dataset.togli); const r = b.closest(".segnata"); r.remove(); if (!segnate().length) vEsercizi(); else $("#mie").textContent = `Ripassa ${plur(Math.min(LUNGA, segnate().length), "domanda", "domande")}`; });
}
let sospeso = null; // quiz del giorno messo da parte durante un esercizio libero

function settimane() { return Math.max(0, Math.floor(distanza(lunedi(S.inizio), giorno()) / 7)); }
function settimanaCorrente() { return SETTIMANE[settimane() % SETTIMANE.length]; }
const schedaSett = s => {
  const k = ANALISI[s.t];
  return `<p class="tenue">${esc(s.tipo)}${s.au ? " · " + esc(s.au) : ""}</p>
  <p class="versi">${esc(k.x || s.x)}</p>${k.n ? `<p class="tenue">${esc(k.n)}</p>` : ""}
  ${(k.link || []).map(([t, u]) => `<p><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></p>`).join("")}
  <h2>In breve</h2><p>${esc(s.s)}</p>
  ${k.sez.map(([t, x]) => `<h2>${esc(t)}</h2><p>${esc(x)}</p>`).join("")}
  <h2>Uno sguardo alla lingua</h2><p>${esc(s.l)}</p>${post(s.v)}`;
};
function vSettimana() {
  const n = settimane(), s = settimanaCorrente(), prima = SETTIMANE.slice(0, Math.min(n, SETTIMANE.length)).filter(x => x !== s).reverse();
  mostra(`<h1>${esc(s.t)}</h1>${schedaSett(s)}
    <p class="tenue">Ogni lunedì trovi un nuovo testo.</p>
    ${prima.length ? `<h2>Settimane passate</h2>${prima.map(x => `<details><summary>${esc(x.t)}</summary><div>${schedaSett(x)}</div></details>`).join("")}` : ""}`);
}

/* ---------- Verdi: un'opera a settimana, una frase al giorno ---------- */
const operaCorrente = () => OPERE[settimane() % OPERE.length];
const fraseOggi = () => (new Date().getDay() + 6) % 7;
/* Arie, cori e insiemi brevi: testo intero con il verso del giorno evidenziato. Recitativi e dialoghi: solo la frase. */
const soloLettere = t => t.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "");
const branoDi = (o, i) => (BRANI[o.t] || []).find(b => b[0].includes(i));
const testoBrano = (b, verso) => {
  const scelti = verso.split(" / ").map(soloLettere);
  return b[2].split("\n").map(r => {
    const nome = r.match(/^\[(.+)\]$/);
    if (nome) return `<span class="chi-canta">${esc(nome[1])}</span>`;
    const v = soloLettere(r), t = esc(r.replace(/ ~ /g, " "));
    return `<span class="verso-brano">${v && scelti.some(x => v.includes(x) || v.length > 6 && x.includes(v)) ? `<mark>${t}</mark>` : t}</span>`;
  }).join("");
};
const versoOpera = (o, i, giaScritto) => {
  const [verso, chi, spiega] = o.fr[i], b = branoDi(o, i);
  const frase = `<p class="versi">${esc(verso.replace(/ \/ /g, "\n").replace(/ ~ /g, " "))}</p>`;
  const firma = `<p class="tenue">${esc(chi)} · ${esc(o.t)}</p>`;
  if (!b) return `<p class="forma">${esc(SOLO_FRASE[o.t + "|" + i] || "Recitativo o dialogo")}</p>${frase}${firma}<p>${esc(spiega)}</p>`;
  if (giaScritto) return `<p class="forma">${esc(b[1])}, testo intero qui sopra</p>${frase}${firma}<p>${esc(spiega)}</p>`;
  return `<p class="forma">${esc(b[1])}</p><div class="brano">${testoBrano(b, verso)}</div>${firma}
    <h3>Il verso scelto</h3><p>${esc(spiega)}</p><h3>In italiano di oggi</h3><p>${esc(b[3])}</p><h3>Da notare</h3><p>${esc(b[4])}</p>`;
};
const paragrafi = l => l.map(([t, x]) => `<h3>${esc(t)}</h3><p>${esc(x)}</p>`).join("");
const fondoOpera = o => {
  const f = FONDO[o.t], p = x => `<p>${esc(x)}</p>`;
  return [["Come nasce", p(f.gen)], ["Il mondo dell'opera", p(f.sto)], ["La trama, atto per atto", paragrafi(f.atti)], ["I personaggi", paragrafi(f.pers)],
    ["Che cosa ascoltare", p(f.asc)], ["Il nodo dell'opera", p(f.tem)], ["Parole, versi e collegamenti", paragrafi(o.sez.slice(1).filter(([t]) => t !== "Il momento di Verdi"))], ["La fortuna", p(f.fort)]]
    .map(([t, h], i) => `<details class="capo"${i ? "" : " open"}><summary>${t}</summary><div>${h}</div></details>`).join("");
};
const schedaOpera = (o, fino) => `<p class="tenue">Libretto di ${esc(o.lib)}. ${esc(o.pr)}.</p>
  <p>${esc(o.sez[0][1])}</p>
  ${fondoOpera(o)}
  <h2>Arie e frasi</h2>${o.fr.slice(0, fino + 1).map((_, i) => `<div class="foglio">${versoOpera(o, i, o.fr.slice(0, i).some((_, k) => branoDi(o, k) && branoDi(o, k) === branoDi(o, i)))}</div>`).join("")}
  <p><a href="${esc(VERDI_CERCA(o))}" target="_blank" rel="noopener">Ascolta «${esc(o.t)}» su YouTube</a></p>`;
function vOpera() {
  const n = settimane(), o = operaCorrente(), prima = OPERE.slice(0, Math.min(n, OPERE.length)).filter(x => x !== o).reverse();
  mostra(`<h1>${esc(o.t)}</h1>${schedaOpera(o, fraseOggi())}
    <p class="tenue">Ogni giorno si aggiunge un brano: arie, cori e insiemi per intero, recitativi con la sola frase. Ogni lunedì arriva un'altra delle 28 opere di Verdi.</p>
    ${prima.length ? `<h2>Opere passate</h2>${prima.map(x => `<details><summary>${esc(x.t)}</summary><div>${schedaOpera(x, 6)}</div></details>`).join("")}` : ""}`);
}

/* ---------- archivio dei video ---------- */
const riassunto = l => l.x.map(p => `<p>${esc(p)}</p>`).join("");
const voceProf = (l, aperto) => l.p.length ? `<details class="prof"${aperto ? " open" : ""}><summary>Con le parole di Cortelazzo</summary><div>${l.p.map(p => `<p>${esc(p)}</p>`).join("")}<p class="tenue">Trascrizione del parlato, ripulita dagli errori automatici.</p></div></details>` : "";
const capoversi = t => t.split("|").map(p => `<p>${esc(p)}</p>`).join("");
const oltre = v => { const x = OLTRE[v]; return !x ? "" : `<div class="oltre">
  ${x.f ? `<h4>Com'è andata a finire</h4>${capoversi(x.f)}${(x.fonti || []).map(([n, u]) => `<a class="fonte" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join("")}` : ""}
  <h4>${x.f ? "Per capire meglio" : "Per approfondire"}</h4>${capoversi(x.a)}
  <h4>${esc(x.tp || "Parole per dirlo meglio")}</h4><dl>${x.p.map(([p, d, e]) => `<dt>${esc(p)}</dt><dd>${esc(d)}<span class="esempio">${esc(e)}</span></dd>`).join("")}</dl>
  <h4>Che cosa farne</h4>${capoversi(x.s)}</div>`; };
const TITOLO_COPPIE = { etim: "La leggenda e i fatti", polit: "L'equivoco e la precisazione", soc: "L'equivoco e la precisazione", canale: "L'equivoco e la precisazione", plast: "Al posto di…, meglio", chiaro: "Al posto di…, meglio" };
const coppie = v => { const l = COPPIE[v], k = CONIUGA[v]; return !l ? "" : `<div class="coppie"><h4>${TITOLO_COPPIE[VIDEO.get(v).m] || "Non così, ma così"}</h4><ul>${l.map(([no, si, w]) => `<li>${no === "—" ? "" : `<span class="no"><b class="nascosto">Da evitare: </b>${esc(no)}</span>`}<span class="si"><b class="nascosto">Corretto: </b>${esc(si)}</span><span class="perche">${esc(w)}</span></li>`).join("")}</ul>${k ? `<h4>I verbi per intero</h4><dl>${k.map(([t, f]) => `<dt>${esc(t)}</dt><dd>${esc(f)}</dd>`).join("")}</dl>` : ""}</div>`; };
const lezione = v => { const l = VIDEO.get(v); return l ? `<section class="lezione"><h3>${esc(l.t)}</h3>${riassunto(l)}${coppie(v)}${oltre(v)}${voceProf(l)}${post(v)}</section>` : ""; };
function vVideo() {
  mostra(`<h1>I video di Cortelazzo</h1><p class="tenue">${VIDEO.size} lezioni, da consultare quando vuoi. Nel quiz di ogni giorno le ritrovi come domande.</p>
    <input type="search" id="cerca" placeholder="Cerca una parola" aria-label="Cerca nei video" autocomplete="off" autocapitalize="none"><p id="trovati" class="tenue" role="status"></p><div id="elenco"></div>`);
  const tutti = [...VIDEO.values()].map(l => ({ l, s: senzaAccenti([l.t, ...l.x, ...l.p, ...(COPPIE[l.v] || []).flat(), ...(OLTRE[l.v] ? [OLTRE[l.v].f || "", OLTRE[l.v].a, OLTRE[l.v].s, ...OLTRE[l.v].p.flat()] : [])].join(" ").toLowerCase()) }));
  const voci = ls => ls.map(l => `<details class="video" data-v="${l.v}"><summary>${esc(l.t)}</summary><div></div></details>`).join("");
  const dis = () => {
    const t = senzaAccenti($("#cerca").value.trim().toLowerCase());
    const ok = t ? tutti.filter(x => x.s.includes(t)).map(x => x.l) : null;
    $("#trovati").textContent = ok ? (ok.length ? plur(ok.length, "video trovato", "video trovati") : "Nessun video contiene questa parola.") : "";
    $("#elenco").innerHTML = ok ? voci(ok) : Object.entries(TEMI).map(([k, n]) => { const ls = [...VIDEO.values()].filter(l => l.m === k); return ls.length ? `<h2>${n}</h2>${voci(ls)}` : ""; }).join("");
    // il testo si inserisce solo all'apertura: l'elenco resta leggero
    V.querySelectorAll(".video").forEach(d => d.ontoggle = () => { const x = d.querySelector(":scope > div"), l = VIDEO.get(d.dataset.v); if (d.open && !x.innerHTML) x.innerHTML = `<p class="tenue">In breve</p>${riassunto(l)}${coppie(l.v)}${oltre(l.v)}${voceProf(l, true)}${post(l.v)}`; });
  };
  $("#cerca").oninput = dis; dis();
}

function vRegole() {
  mostra(`<h1>Regole</h1><p class="tenue">Il congiuntivo in breve, da consultare quando serve.</p>
    ${Object.values(REGOLE).map(r => `<details><summary>${r.t}</summary><div>${r.c}</div></details>`).join("")}
    <h2>Tabelle dei verbi</h2>
    <p class="tenue">${Object.keys(TAVOLE).length} verbi, nei tempi principali, con gli errori più comuni. Puoi cercare anche la forma sbagliata: prova «vadi».</p>
    <details><summary>Le desinenze del congiuntivo</summary><div>${DESINENZE}</div></details>
    <details><summary>Quale tempo usare</summary><div>${QUALE_TEMPO}</div></details>
    <details><summary>Essere o avere?</summary><div>${AUSILIARI}</div></details>
    <input type="search" id="cercaV" placeholder="Cerca un verbo o una forma" aria-label="Cerca nelle tabelle dei verbi" autocomplete="off" autocapitalize="none"><p id="trovatiV" class="tenue" role="status"></p><div id="elencoV"></div>
    <h2>Per approfondire</h2>
    <p>I temi di questa app prendono spunto dal lavoro divulgativo di Michele Cortelazzo, Accademico della Crusca. Le trascrizioni dei suoi video sono indicate come tali; domande, riassunti ed esempi sono scritti apposta per l'app, ed eventuali errori non sono suoi.</p>
    <p><a href="${CANALE}" target="_blank" rel="noopener">Vai a La linguistica per tutti su Instagram</a></p>`);
  const pulisci = s => senzaAccenti(s.toLowerCase()).replace(/[^a-z ]/g, " ");
  const indice = Object.keys(TAVOLE).map(k => ({ k, s: " " + pulisci([k, TAVOLE[k].pp, TAVOLE[k].ge, TAVOLE[k].n || "", ...Object.values(tempi(k)).flat().filter(Boolean), ...TAVOLE[k].e.flatMap(x => x.slice(0, 2))].join(" ")) }));
  const voci = ks => ks.map(k => `<details class="tavola" data-k="${k}"><summary>${k}</summary><div></div></details>`).join("");
  const dis = () => {
    const t = pulisci($("#cercaV").value).trim(), ok = t ? indice.filter(x => x.s.includes(" " + t)).map(x => x.k) : null;
    $("#trovatiV").textContent = ok ? (ok.length ? plur(ok.length, "verbo trovato", "verbi trovati") : "Questa forma non è nelle tabelle.") : "";
    $("#elencoV").innerHTML = ok ? voci(ok) : Object.entries(GRUPPI_V).map(([g, n]) => `<h3>${n}</h3>${voci(Object.keys(TAVOLE).filter(k => TAVOLE[k].g === g))}`).join("");
    apriTavole();
  };
  $("#cercaV").oninput = dis; dis();
}
const apriTavole = () => V.querySelectorAll(".tavola").forEach(d => d.ontoggle = () => { const x = d.querySelector(":scope > div"); if (d.open && !x.innerHTML) x.innerHTML = tavola(d.dataset.k); });
// il verbo di una domanda scritta, se ha una tabella
const verboDi = c => { const h = c.t === "ty" && c.h ? c.h.split(",")[0].trim() : ""; return TAVOLE[h] ? h : ""; };

function vProgressi() {
  const viste = Object.values(S.carte), ok = viste.reduce((a, c) => a + c.ok, 0), tot = ok + viste.reduce((a, c) => a + c.no, 0);
  const difficili = CARTE.filter(c => S.carte[c.id]?.no).sort((a, b) => S.carte[b.id].no - S.carte[a.id].no).slice(0, 5);
  mostra(`<h1>Progressi</h1>
    <div class="numeri"><div><b>${serie()}</b><span>giorni di fila</span></div><div><b>${tot ? Math.round(ok / tot * 100) + "%" : "–"}</b><span>risposte giuste</span></div><div><b>${viste.filter(c => c.l >= 4).length}</b><span>domande consolidate</span></div></div>
    ${Object.entries(MATERIE).map(([k, t]) => { const cs = CARTE.filter(c => c.m === k), n = cs.filter(c => S.carte[c.id]).length; return `<div class="livello"><div><span>${t}</span><span class="conta">${n} di ${cs.length} viste</span></div><div class="avanza l"><i style="width:${n / cs.length * 100}%"></i></div></div>`; }).join("")}
    ${difficili.length ? `<h2>Da rivedere</h2>${difficili.map(c => `<details><summary>${esc(titolo(c))}</summary><div><p><b>${esc(soluzione(c))}</b></p><p>${esc(spiega(c))}</p></div></details>`).join("")}` : ""}
    <h2>Promemoria</h2>
    <p>Apri l'app Promemoria dell'iPhone, crea «Quiz di italiano», imposta l'ora e scegli Ripeti: Ogni giorno.</p>
    <h2>Copia di sicurezza</h2>
    <p>I progressi restano solo su questo telefono. Se cambi telefono o cancelli l'app, conserva prima una copia.</p>
    <button class="secondo" id="copia">Copia i progressi</button><p id="msg" role="status" class="tenue"></p>
    <details><summary>Ripristina da una copia</summary><div><textarea id="incolla" aria-label="Incolla qui la copia"></textarea><button class="secondo" id="rip">Ripristina</button></div></details>`);
  $("#copia").onclick = async () => {
    const t = JSON.stringify(S);
    try { await navigator.clipboard.writeText(t); $("#msg").textContent = "Copiati. Incollali in una nota per conservarli."; }
    catch { $("#incolla").value = t; $("#incolla").closest("details").open = true; $("#incolla").select(); $("#msg").textContent = "Copia il testo qui sotto e conservalo in una nota."; }
  };
  $("#rip").onclick = () => {
    let n = null; try { n = valido(JSON.parse($("#incolla").value)); } catch { /* testo non valido */ }
    if (!n) { $("#msg").textContent = "Questo testo non è una copia valida: i tuoi progressi non sono cambiati."; $("#msg").scrollIntoView({ block: "center" }); return; }
    S = n; salva(); vProgressi(); $("#msg").textContent = "Progressi ripristinati.";
  };
}

/* ---------- quiz ---------- */
function nuovoQuiz(tipo, coda) { S.quiz = { g: giorno(), tipo, coda, i: 0, base: coda.length, ok: 0, errori: [] }; salva(); }

const conVuoto = (q, dentro = "&nbsp;", cl = "") => esc(q).replace("___", `<span class="vuoto ${cl}">${dentro}</span>`);
const titolo = c => c.t === "parola" ? c.p.p : c.t === "or" ? c.s.join(" ") : c.q.replace("___", "…");
const soluzione = c => c.t === "parola" ? `${c.p.p}: ${c.p.d}` : c.t === "or" ? c.s.join(" ") + "." : c.t === "ty" ? maiusc(c.q.replace("___", c.a[0])) : c.o[0];
const spiega = c => c.t === "parola" ? SCHEDE[c.p.id].s : c.w;

function domanda() {
  const q = S.quiz, c = PER_ID.get(q.coda[q.i]), ripresa = q.i >= q.base;
  document.body.classList.add("in-quiz");
  const testa = `<div class="testata"><button id="esci">Esci</button><div class="avanza" role="progressbar" aria-label="Avanzamento" aria-valuemin="0" aria-valuemax="${q.coda.length}" aria-valuenow="${q.i}"><i style="width:${q.i / q.coda.length * 100}%"></i></div><span class="conta">${q.i + 1}/${q.coda.length}</span></div>
    <p class="consegna">${MATERIE[c.m]}${ripresa ? " · riprova" : ""}</p>`;
  ({ mc: dScelta, ty: dScritta, or: dOrdine, parola: dParola })[c.t](c, testa);
  $("#esci").onclick = () => { ripristina(); vai("oggi"); };
}
function ripristina() { if (S.quiz?.tipo === "libero") { S.quiz = sospeso && sospeso.g === giorno() ? sospeso : null; sospeso = null; salva(); } }

function scelta(testa, corpo, opzioni, giusta, fine) {
  const ord = mescola(opzioni);
  mostra(`${testa}${corpo}<div id="op">${ord.map((o, i) => `<button class="opzione" data-i="${i}">${esc(o)}</button>`).join("")}</div><div id="es"></div>`);
  V.querySelectorAll(".opzione").forEach(b => b.onclick = () => {
    const ok = ord[b.dataset.i] === giusta;
    V.querySelectorAll(".opzione").forEach(x => {
      x.disabled = true;
      if (ord[x.dataset.i] === giusta) { x.classList.add("si"); x.insertAdjacentHTML("beforeend", "<small>Risposta giusta</small>"); }
      else if (x === b) { x.classList.add("no"); x.insertAdjacentHTML("beforeend", "<small>La tua risposta</small>"); }
    });
    fine(ok, `<p class="risposta">La risposta giusta: <b>${esc(giusta)}</b></p>`);
  });
}
function dScelta(c, testa) { scelta(testa, `${c.i ? `<p class="consegna">${esc(c.i)}</p>` : ""}<p class="quaderno">${conVuoto(c.q)}</p>`, c.o, c.o[0], (ok, r) => esito(c, ok, r + perche(c))); }

/* Le parole si incontrano da tre lati, a ogni ripasso riuscito il successivo:
   uso in contesto tra termini vicini, idea d'origine, parola da ricordare e scrivere. */
function dParola(c, testa) {
  const p = c.p, k = SCHEDE[p.id], modo = (S.carte[c.id]?.ok || 0) % 3;
  const nota = `<p><b>${esc(maiusc(p.p))}</b>: ${esc(p.d)}.</p>`;
  const vicine = mescola(PAROLE.filter(x => x.c === p.c && x.id !== p.id && !(modo === 1 && /^un'origine/.test(SCHEDE[x.id].r) && /^un'origine/.test(k.r)))).slice(0, 3);
  if (modo === 0) scelta(testa, `<p class="consegna">Quale parola è la più precisa?</p><p class="quaderno">${conVuoto(k.f[0])}</p>`, k.f[1], k.f[1][0], (ok, r) => esito(c, ok, `${r}<p>${esc(k.f[2])}</p>${nota}`));
  else if (modo === 2) dRicorda(c, testa, nota);
  else scelta(testa, `<p class="consegna">${modo === 1 ? "Quale parola nasce da questa idea?" : "Quale parola corrisponde?"}</p><p class="quaderno">${esc(maiusc(modo === 1 ? k.r : p.d))}</p>`, [p, ...vicine].map(x => x.p), p.p, ok => esito(c, ok, nota));
}
function dRicorda(c, testa, nota) {
  const p = c.p;
  mostra(`${testa}<p class="consegna" id="aiuto">Quale parola corrisponde? Comincia per «${esc(p.p[0])}».</p><p class="quaderno">${esc(maiusc(p.d))}</p>
    <form id="f"><input type="text" id="r" aria-labelledby="aiuto" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done">
    <button class="primo" id="ok">Controlla</button><button type="button" class="secondo" id="boh">Non lo so</button></form><div id="es"></div>`, false);
  const fine = salta => {
    const t = $("#r").value;
    if (!salta && !t.trim()) { $("#r").focus(); return; }
    const e = salta ? "no" : confronta(t, [p.p]);
    $("#f").remove();
    esito(c, e !== "no", `${e === "no" && !salta ? `<p>Hai scritto: ${esc(t.trim())}.</p>` : ""}${e === "accento" ? "<p>Attenzione all'accento.</p>" : ""}${nota}`);
  };
  $("#f").onsubmit = ev => { ev.preventDefault(); fine(false); };
  $("#boh").onclick = () => fine(true);
}
const scheda = p => { const k = SCHEDE[p.id]; return `<p><b>Etimologia.</b> ${esc(k.et)}</p><p><b>Significato profondo.</b> ${esc(k.s)}</p><p><b>Parole vicine.</b> ${esc(k.d)}</p><p class="es">${esc(p.e)}</p>`; };

function dScritta(c, testa) {
  mostra(`${testa}${c.i ? `<p class="consegna">${esc(c.i)}</p>` : ""}<p class="quaderno" id="fr">${conVuoto(c.q)}</p>
    <form id="f"><p class="consegna" id="aiuto">${c.i && c.m === "frasi" ? "Indizio" : "Scrivi la forma giusta di"}: <b>${esc(c.h)}</b></p>
    <input type="text" id="r" aria-labelledby="aiuto" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done">
    <button class="primo" id="ok">Controlla</button><button type="button" class="secondo" id="boh">Non lo so</button></form><div id="es"></div>`, false);
  const fine = salta => {
    const t = $("#r").value;
    if (!salta && !t.trim()) { $("#r").focus(); return; }
    const e = salta ? "no" : confronta(t, c.a), ok = e !== "no";
    $("#r").blur();
    $("#fr").innerHTML = ok ? conVuoto(c.q, esc(c.a.find(a => senzaAccenti(pulisci(a)) === senzaAccenti(pulisci(t))))) : conVuoto(c.q, esc(salta ? c.a[0] : t.trim()), salta ? "" : "no");
    $("#f").remove();
    esito(c, ok, `${ok ? "" : `<p>La forma giusta è <b>${esc(c.a[0])}</b>.</p>`}${e === "accento" ? "<p>Attenzione all'accento.</p>" : ""}${perche(c)}`);
  };
  $("#f").onsubmit = ev => { ev.preventDefault(); fine(false); };
  $("#boh").onclick = () => fine(true);
}

function dOrdine(c, testa) {
  const resto = c.s.slice(1); let ord = mescola(resto);
  if (ord.join() === resto.join()) ord = [...resto].reverse();
  let messi = [];
  mostra(`${testa}<p class="consegna">Tocca i pezzi per completare la frase. Il primo è già al suo posto.</p>
    <p class="quaderno" id="fr" aria-live="polite"></p><div class="pezzi" id="pz"></div>
    <button class="primo" id="ok">Controlla</button><button class="secondo" id="canc">Togli l'ultimo</button><div id="es"></div>`);
  const dis = () => {
    $("#fr").textContent = [c.s[0], ...messi.map(i => ord[i])].join(" ") + (messi.length === ord.length ? "." : " …");
    $("#pz").innerHTML = ord.map((x, i) => messi.includes(i) ? "" : `<button class="pezzo" data-i="${i}">${esc(x)}</button>`).join("");
    $("#pz").querySelectorAll("button").forEach(b => b.onclick = () => { messi.push(+b.dataset.i); dis(); });
    $("#ok").disabled = messi.length < ord.length; $("#canc").disabled = !messi.length;
  };
  $("#canc").onclick = () => { messi.pop(); dis(); };
  $("#ok").onclick = () => {
    const f = [c.s[0], ...messi.map(i => ord[i])].join(" "), ok = [c.s.join(" "), ...(c.alt || [])].includes(f);
    ["#ok", "#canc", "#pz"].forEach(x => $(x).remove());
    esito(c, ok, `${ok ? "" : `<p>Una soluzione: <b>${esc(c.s.join(" "))}.</b></p>`}${perche(c)}`);
  };
  dis();
}

function esito(c, ok, corpo) {
  const q = S.quiz, prima = q.i < q.base;
  if (prima) { registra(c, ok); if (ok) q.ok++; else { q.errori.push(c.id); q.coda.push(c.id); } }
  const ultima = q.i === q.coda.length - 1, r = REGOLE[c.r], k = RETROSCENA[c.id], vd = VIDEO.get(videoDi(c));
  // la risposta è già registrata: se l'app si chiude ora, si riparte dalla prossima
  if (ultima) chiudi(q); else { q.i++; salva(); }
  $("#es").innerHTML = `<div class="esito ${ok ? "si" : "no"}" role="status"><b class="t">${ok ? "Hai risposto bene" : c.t === "ty" || c.t === "or" ? "Non è la forma attesa" : "Risposta sbagliata"}</b>${corpo}</div>
    <button class="secondo segno" id="segno"></button>
    ${k ? `<div class="retro"><b>Il retroscena</b><p>${esc(k.t)}</p>${vd ? "" : post(k.v)}</div>` : ""}
    ${!vd ? "" : c.m === "video" ? `<div class="foglio">${lezione(vd.v)}</div>` : `<details><summary>La lezione: ${esc(vd.t)}</summary><div>${riassunto(vd)}${coppie(vd.v)}${oltre(vd.v)}${voceProf(vd)}${post(vd.v)}</div></details>`}
    ${c.t === "parola" ? `<div class="foglio">${scheda(c.p)}</div>` : ""}
    ${verboDi(c) ? `<details class="tavola" data-k="${verboDi(c)}"><summary>Tutti i tempi di «${verboDi(c)}»</summary><div></div></details>` : ""}
    ${r ? `<details><summary>${r.t}</summary><div>${r.c}</div></details>` : ""}
    <button class="primo" id="av">${ultima ? "Vedi il risultato" : "Avanti"}</button>`;
  const dis = () => { const s = !!S.segnate[c.id]; $("#segno").setAttribute("aria-pressed", s); $("#segno").textContent = s ? "★ Segnata: la ripassi spesso" : "☆ Voglio ripassarla spesso"; };
  $("#segno").onclick = () => { segna(c.id); dis(); }; dis(); apriTavole();
  $("#av").onclick = () => ultima ? risultato(q) : domanda();
  $("#esci").onclick = () => { ripristina(); vai("oggi"); };
  $("#av").focus({ preventScroll: true });
  $(".esito").scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
function chiudi(q) {
  if (q.tipo === "giorno") { S.giorni[q.g].fatto = true; S.quiz = null; }
  else { S.quiz = sospeso && sospeso.g === giorno() ? sospeso : null; sospeso = null; }
  salva();
}
function risultato(q) {
  const err = q.errori.map(id => PER_ID.get(id));
  mostra(`<h1>${q.ok} su ${q.base}</h1>
    <p>${err.length ? `${err.length === 1 ? "La domanda sbagliata torna" : `Le ${err.length} domande sbagliate tornano`} domani, per fissarle meglio.` : "Nessun errore. Rivedrai queste domande tra qualche giorno."}</p>
    ${err.length ? `<h2>Da ricordare</h2>${err.map(c => `<div class="foglio"><p><b>${esc(soluzione(c))}</b></p><p class="tenue">${esc(spiega(c))}</p></div>`).join("")}` : ""}
    <button class="primo" id="fine">Fine</button>`);
  $("#fine").onclick = () => vai("oggi");
}

document.querySelectorAll("#barra button").forEach(b => b.onclick = () => vai(b.dataset.vai));
// se l'app resta aperta fino al giorno dopo, aggiorna la schermata
let ultimo = giorno();
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && giorno() !== ultimo) { ultimo = giorno(); if (!document.body.classList.contains("in-quiz")) vai(attuale); }
});
if (S.quiz && (S.quiz.g !== giorno() || S.quiz.tipo === "libero")) S.quiz = null;
salva();
vai("oggi");
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
navigator.storage?.persist?.().catch(() => {});
