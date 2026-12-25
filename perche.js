/* Dopo la risposta. ALTRE: perché le altre opzioni non vanno [opzione, motivo].
   VERBI: [congiuntivo presente io/tu/lui, noi, voi, loro, imperfetto io]. */
const ALTRE = {
c11:[["Se avrei tempo, verrei","dopo il «se» di un'ipotesi il condizionale non va mai"],["Se avessi tempo, venissi","la conseguenza vuole il condizionale: verrei"]],
c29:[["abbia","servirebbe dopo «penso che» o «non so se»: qui la cosa è affermata"],["avesse","servirebbe dopo «pensavo che»"]],
c61:[["Non so se sia vero","parlando si sente anche «non so se è vero»"],["È il film più bello che abbia visto","parlando si sente anche «che ho visto»"]],
c31:[["abbia","diventa giusto se cambi inizio: «penso che Luca abbia ragione»"],["avesse","è un congiuntivo imperfetto: «pensavo che Luca avesse ragione»"]],
c62:[["Sta per smettere","si direbbe con la virgola e l'indicativo: «aspetta, che smette»"],["Ha già smesso","si direbbe al passato prossimo: «ha smesso di piovere»"]],
c22:[["era","è un indicativo: con «benché» è sempre un errore. Con «anche se», invece, «era» va bene"],["sia","andrebbe con una principale al presente: «benché sia tardi, esco»"],["sarebbe","è un condizionale: «benché» non lo regge"]],
c63:[["So che stai bene","«so stai bene» non è italiano"],["Vedo che stai bene","anche qui c'è l'indicativo, e il «che» deve restare"]],
c48:[["dassi","sembra logico, su «cantassi», ma «dare» all'imperfetto ha la e: dessi, dessi, desse, dessimo, deste, dessero"],["dasse","stesso errore; in più -sse è la terza persona: che lui desse"]],
c27:[["sia","è il modo di «benché»: «benché sia stanco, vado»"],["sarei","è un condizionale, e qui non c'è alcuna ipotesi: la stanchezza è reale"]],
c65:[["sia","andrebbe con «non so»: «non so se Marta sia malata»"],["sarebbe","indicherebbe un futuro visto dal passato: «non sapevo che sarebbe partita»"]],
c45:[["Penso che io abbia ragione","il soggetto è lo stesso: ripeterlo è pesante, salvo per contrasto («penso che abbia ragione io, non tu»)"],["Penso che ho ragione","si sente parlando, ma in un testo curato va evitato"]],
c66:[["Perché non si sa se è piaciuto","si sa benissimo: è proprio questo che fa piacere"],["È un errore","al contrario, «mi fa piacere che ti è piaciuto» è la forma meno curata"]],
c47:[["avrei saputo","è il condizionale: sta nell'altra metà, «sarei venuto»"],["saprei","è un condizionale presente: sbagliato sia il modo sia il tempo"]],
c17:[["siate","è il presente: va con «voglio che»"],["sareste","è un condizionale: ce n'è già uno, «vorrei»"]],
c26:[["avessero","è un congiuntivo: andrebbe con «prima che» e il verbo semplice, «prima che mangiassero»"],["abbiano","è un congiuntivo, e in più è al presente mentre «uscirono» è passato"]],
c57:[["abbia","dopo «se» il congiuntivo presente non si usa mai: o «se hai», o «se avessi»"],["avresti","il condizionale non va dopo il «se» di un'ipotesi"]],
c39:[["Vadi","la forma giusta è «vada». La -i è dei verbi regolari in -are («parli»), «andare» è irregolare"],["Va'","è imperativo di seconda persona: si dice a chi dai del tu"]],
c68:[["Cerco una segretaria che parli russo","non ne hai in mente nessuna: è il requisito di un annuncio"],["Cerco qualunque segretaria parli russo","te ne va bene una qualsiasi"]],
c28:[["pioveva","è un indicativo: andrebbe con «anche se pioveva»"],["piova","è il presente: «nonostante piova, andiamo al mare»"]],
c40:[["sia","dopo «come se» il congiuntivo presente e passato non si usano"],["sarebbe","è un condizionale, che «come se» non regge"]],
c60:[["saresti","è un condizionale: qui non c'è alcuna condizione"],["fossi","è un imperfetto: andrebbe con «mi rendeva felice»"]],
c32:[["parlerebbe","sono due condizionali in fila: il secondo deve diventare congiuntivo"],["parlerà","è un futuro indicativo: un desiderio chiede il congiuntivo"]],
c33:[["avrei","è un condizionale: «il più bello che avrei letto» non ha senso senza una condizione"],["avessi","andrebbe al passato: «era il libro più bello che avessi mai letto»"]],
c51:[["staste","la forma giusta è «steste»: stessi, stessi, stesse, stessimo, steste, stessero"],["stavate","è un indicativo: si sente parlando, ma dopo «pensavo che» il congiuntivo è la scelta curata"]],
c15:[["dicessi","è un congiuntivo: basta quello dopo il «se»"],["dica","è un congiuntivo presente: va in frasi come «vuoi che te lo dica?»"]],
c44:[["avviseresti","è un condizionale: ce n'è già uno, «avrei voluto»"],["avvisi","è un presente: va con «voglio che»"]],
c59:[["fossi","andrebbe con «immaginavo che»"],["saresti","è un condizionale: qui si fa una supposizione, non un'ipotesi con «se»"]],
c143:[["potessi","sembra seguire la regola del «se», ma quella vale per le ipotesi: «se potessi, vivrei altrove»"],["avessi potuto","è un trapassato: parlerebbe di un'occasione ormai persa"]],
c117:[["si fosse arenata","giusto: lo chiede «temevano che»"],["venisse riaperta","giusto: lo chiede «chiesero che»"]],
c136:[["Nessuna differenza","una differenza c'è: «dice che vieni» = so che verrai; «dice che tu venga» = devi venire"],["La seconda esprime un dubbio","no, esprime la volontà di chi ha parlato"]],
c119:[["smettessi","giusto: congiuntivo imperfetto, come vuole «vorrei che»"],["avessimo costretto","giusto: «come se» con un fatto anteriore vuole il trapassato"]],
c137:[["La seconda è un errore","è corretta: vuol dire «è comprensibile che tu sia stanco»"],["Mette in dubbio la stanchezza","no: la dà per vera e la giustifica"]],
c118:[["sia il caso","giusto: domanda indiretta, «mi chiedo se»"],["telefoni io","giusto: dopo «è il caso che»"],["convenga","giusto: seconda domanda indiretta"]],
c139:[["ammesso che","«ammesso che sia vero»: è una supposizione"],["a condizione che","«a condizione che tu venga»"],["purché","«purché tu venga»"]],
c138:[["La prima è sbagliata","è corretta: «ammetto che ha ragione» vuol dire che gli do atto"],["Sono equivalenti","no: con «ammettiamo che abbia ragione» non mi sbilancio, provo a ragionare"]],
f16:[["che","«un uomo che ci si può fidare» si sente, ma manca la preposizione"],["a cui","andrebbe con «affidare»: «un uomo a cui ci si può affidare»"],["con cui","andrebbe con «parlare»: «un uomo con cui si può parlare»"]],
f34:[["la virgola","non basta a dire «e adesso spiego quale»"],["il punto interrogativo","non c'è nessuna domanda"]],
f35:[["tuttavia","introduce un contrasto, e qui non c'è: la seconda parte rincara la prima"],["benché","è una congiunzione e vuole un verbo al congiuntivo"],["quindi","introduce una conseguenza: non annoiare non basta per appassionare"]],
f25:[["a, per, da","si dice «rendersi conto di qualcosa», quindi «di aver sbagliato», o «che ho sbagliato»"]],
f24:[["a, per, da","«in grado» chiede sempre «di»: «in grado di capire», «di aiutarti»"]],
d16:[["daccordo","le due parole restano separate: d' + accordo, come «d'inverno»"],["d'accordio","«accordio» non esiste: il nome è «accordo»"]]
};
const VERBI = {
avere:["abbia","abbiamo","abbiate","abbiano","avessi"], essere:["sia","siamo","siate","siano","fossi"], esserci:["ci sia","","","ci siano","ci fosse"], dire:["dica","diciamo","diciate","dicano","dicessi"], stare:["stia","stiamo","stiate","stiano","stessi"], potere:["possa","possiamo","possiate","possano","potessi"], cominciare:["cominci","cominciamo","cominciate","comincino","cominciassi"], venire:["venga","veniamo","veniate","vengano","venissi"], andare:["vada","andiamo","andiate","vadano","andassi"], vivere:["viva","viviamo","viviate","vivano","vivessi"], sapere:["sappia","sappiamo","sappiate","sappiano","sapessi"], fare:["faccia","facciamo","facciate","facciano","facessi"], svegliare:["svegli","svegliamo","svegliate","sveglino","svegliassi"], dovere:["debba","dobbiamo","dobbiate","debbano","dovessi"], restituire:["restituisca","restituiamo","restituiate","restituiscano","restituissi"], dare:["dia","diamo","diate","diano","dessi"], parlare:["parli","parliamo","parliate","parlino","parlassi"], volere:["voglia","vogliamo","vogliate","vogliano","volessi"], accomodare:["accomodi","accomodiamo","accomodiate","accomodino","accomodassi"], passare:["passi","passiamo","passiate","passino","passassi"], arrivare:["arrivi","arriviamo","arriviate","arrivino","arrivassi"], accorgere:["accorga","accorgiamo","accorgiate","accorgano","accorgessi"], soddisfare:["soddisfi","soddisfiamo","soddisfiate","soddisfino","soddisfacessi"], chiedere:["chieda","chiediamo","chiediate","chiedano","chiedessi"], attenersi:["mi attenga, ti attenga, si attenga","ci atteniamo","vi atteniate","si attengano","mi attenessi"], chiamare:["chiami","chiamiamo","chiamiate","chiamino","chiamassi"], cadere:["cada","cadiamo","cadiate","cadano","cadessi"], condurre:["conduca","conduciamo","conduciate","conducano","conducessi"], prendere:["prenda","prendiamo","prendiate","prendano","prendessi"], cuocere:["cuocia","cuociamo","cuociate","cuociano","cuocessi"], telefonare:["telefoni","telefoniamo","telefoniate","telefonino","telefonassi"], mandare:["mandi","mandiamo","mandiate","mandino","mandassi"], succedere:["succeda","succediamo","succediate","succedano","succedessi"], assumere:["assuma","assumiamo","assumiate","assumano","assumessi"], arricchire:["arricchisca","arricchiamo","arricchiate","arricchiscano","arricchissi"], costare:["costi","costiamo","costiate","costino","costassi"], aspettare:["aspetti","aspettiamo","aspettiate","aspettino","aspettassi"], entrare:["entri","entriamo","entriate","entrino","entrassi"], insorgere:["insorga","insorgiamo","insorgiate","insorgano","insorgessi"]
};
const PIOVERE = "presente «piova», imperfetto «piovesse» (solo terza persona)";
function perIntero(c) {
  if (c.m !== "cong" || c.t !== "ty") return "";
  const h = c.h.split(",")[0].trim(), prima = c.a[0].replace(/^(si|tu) /, "").split(" ")[0];
  const riga = (n, d) => `<p class="intero"><b>«${n}» al congiuntivo.</b> ${d}</p>`;
  if (h === "piovere") return riga(h, PIOVERE);
  if (h === "esserci") return riga(h, "Presente: ci sia, ci siano. Imperfetto: ci fosse, ci fossero.");
  if (h === "attenersi") return riga(h, "Presente: mi attenga, ti attenga, si attenga, ci atteniamo, vi atteniate, si attengano. Imperfetto: mi attenessi, ti attenessi, si attenesse, ci attenessimo, vi atteneste, si attenessero.");
  const forme = v => { const [s, n, u, l, i] = VERBI[v], r = i.slice(0, -2); return { p: [s, s, s, n, u, l], i: [i, i, r + "se", r + "simo", r.slice(0, -1) + "ste", r + "sero"] }; };
  for (const v of [h, "avere", "essere"]) {
    if (!VERBI[v]) continue;
    const f = forme(v); if (![...f.p, ...f.i].includes(prima)) continue;
    return riga(v, `Presente: ${f.p.join(", ")}. Imperfetto: ${f.i.join(", ")}.${v !== h ? ` Con il participio formano il passato (${f.p[2]} + participio) e il trapassato (${f.i[2]} + participio) di «${h}».` : ""}`);
  }
  return "";
}
const perche = c => `<p>${esc(c.w)}</p>${ALTRE[c.id] ? `<ul class="altre"><li class="capo">Perché non le altre:</li>${ALTRE[c.id].map(([o, w]) => `<li><b>${esc(o)}</b>: ${esc(w)}.</li>`).join("")}</ul>` : ""}${perIntero(c)}`;
