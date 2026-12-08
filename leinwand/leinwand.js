/* ===== Samstagsrunde: Leinwand (Beamer-Laptop, steuert den Abend) =====
   Ablauf: Abend wählen -> Raum mit Code -> Warteraum mit QR-Code -> Folien nacheinander.
   Jede Folie hat Teile (z. B. Frage offen -> Auflösung). Weiter = Leertaste oder Pfeil rechts. */
const BASIS="../";
const MITMACH_URL=new URL(BASIS,location.href).href;           // …/Samstagsrunde/
const L={abend:null,folien:[],fi:-1,ti:0,code:null,key:null,board:null,gewertet:{},poll:null,ende:0,notizen:false,gross:null,autoT:null,sendeNr:0};
const app=$h("#app");
document.body.classList.toggle("hell",localStorage.getItem("runde-hell")==="1");

/* ---------- Folien aus den Bausteinen ---------- */
function folienText(x){const b=x.b;return [b.titel,b.text,b.f,...(b.a||[]),...(b.hinweise||[]),...(b.szene||[]),...(b.gespraech||[]),b.aufloesung?.text,b.wer?.satz,
  ...(b.karten||[]).flatMap(k=>[k.kopf,k.text,k.zitat,k.frage,k.quelle]),x.q?.f,...(x.q?.a||[]),x.q?.info,b.satz,b.aufgabe].filter(Boolean).join(" ")}
function wortKartenVerteilen(ab,folien){const w=ab.woerter||{},schon=new Set();
  folien.forEach(x=>{const t=folienText(x).toLowerCase();x.woerter=Object.keys(w).filter(k=>!schon.has(k)&&t.includes(k.toLowerCase()));x.woerter.forEach(k=>schon.add(k))})}
function folienBauen(ab){const f=[];let wbN=ab.bloecke.filter(b=>b.art==="werbinich").length,wb=0;
  ab.bloecke.forEach(b=>{
    if(b.art==="quiz"){b.fragen.forEach((q,i)=>f.push({art:"quiz",b,q,nr:i,von:b.fragen.length}));f.push({art:"rangliste",b:{titel:"Endstand nach dem Quiz"}})}
    else if(b.art==="werbinich")f.push({art:"werbinich",b,nr:wb++,von:wbN});
    else f.push({art:b.art,b})});
  wortKartenVerteilen(ab,f);return f}
const TEILE={
  titel:()=>["zeigen"],umfrage:()=>["offen","ergebnis"],wort:()=>["offen","zu"],
  impuls:f=>f.b.karten.map((_,i)=>"karte"+i),werbinich:()=>["offen","loesung"],
  geschichte:f=>["szene","offen","ergebnis",...(f.b.gespraech?.length?["gespraech"]:[]),...(f.b.aufloesung?["aufloesung"]:[])],
  quiz:()=>["offen","loesung"],rangliste:()=>["zeigen"],fragen:()=>["offen"],abschluss:()=>["satz","sieger"],
  gespraech:f=>f.b.karten.map((_,i)=>"karte"+i),hilfe:()=>["zeigen"]};
const teile=f=>TEILE[f.art]?TEILE[f.art](f):["zeigen"];
const folie=()=>L.folien[L.fi];
const teil=()=>L.fi<0?"warten":L.fi>=L.folien.length?"ende":teile(folie())[L.ti];
const istOffen=()=>teil()==="offen";
const gewertet=f=>f.art==="quiz"||f.art==="werbinich";

/* ---------- Start: Abend wählen ---------- */
async function start(){
  await hqAbendeLaden(BASIS);
  const g=gespeichert();
  if(g){const ab=HQ_ABENDE.find(a=>a.id===g.abend);
    if(ab){try{const b=await hqRpc("runde_board",{p_code:g.code,p_key:g.key});
      if(!b.fehlt){L.abend=ab;L.folien=folienBauen(ab);L.code=g.code;L.key=g.key;L.fi=g.fi;L.ti=g.ti;L.gewertet=g.gewertet||{};L.board=b;return weiterlaufen(true)}}catch(e){}}
    localStorage.removeItem("runde-raum")}
  auswahl()}
function gespeichert(){try{return JSON.parse(localStorage.getItem("runde-raum")||"null")}catch(e){return null}}
function merken(){localStorage.setItem("runde-raum",JSON.stringify({abend:L.abend.id,code:L.code,key:L.key,fi:L.fi,ti:L.ti,gewertet:L.gewertet}))}
function auswahl(meldung){clearInterval(L.poll);
  document.body.className=document.body.classList.contains("hell")?"hell":"";
  app.innerHTML=`<div class="lw-auswahl">
    <header class="lw-a-kopf"><span class="h-marke lw-marke">${HQ_LOGO}Samstagsrunde</span>
      <div class="lw-a-rechts">${schalter()}</div></header>
    <div class="lw-a-mitte">
      <p class="h-eyebrow">Ein Abend zum Mitmachen</p>
      <h1>Welches Thema nehmt ihr heute?</h1>
      <p class="lw-a-text">Die Leinwand führt durch den Abend. Alle machen mit dem Handy mit, ohne Anmeldung.</p>
      <p class="lw-handy-hinweis">Diese Seite ist für den Laptop am Beamer gedacht. Zum Mitmachen mit dem Handy einfach den QR-Code auf der Leinwand scannen oder <a href="../">hier den Code eingeben</a>.</p>
      ${meldung?`<p class="lw-meldung">${hEsc(meldung)}</p>`:""}
      <div class="lw-abende">${HQ_ABENDE.map(a=>`<article class="lw-abend">
        ${a.geprueft?"":`<span class="lw-pruef" title="Inhalte vor dem Abend prüfen lassen">noch nicht geprüft</span>`}
        <h2>${hEsc(a.titel)}</h2><p>${hEsc(a.untertitel||"")}</p>
        <div class="lw-abend-fuss"><span class="h-pille">${HQ_IC.uhr}${hEsc(a.dauer||"")}</span>
          <a class="h-knopf leise" href="../heft/?a=${encodeURIComponent(a.id)}" target="_blank" rel="noopener">${HQ_IC.druck}Heft</a>
          <button class="h-knopf" data-id="${hEsc(a.id)}">Starten ${HQ_IC.weiter}</button></div>
      </article>`).join("")}</div>
    </div></div>`;
  app.querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>abendStarten(b.dataset.id,b));
  schalterVerbinden()}
async function abendStarten(id,knopf){const ab=HQ_ABENDE.find(a=>a.id===id);knopf.disabled=true;knopf.textContent="Raum wird erstellt …";
  try{const r=await hqRpc("runde_neu",{p_titel:ab.titel,p_n:0});
    L.abend=ab;L.folien=folienBauen(ab);L.code=r.code;L.key=r.schluessel;L.fi=-1;L.ti=0;L.gewertet={};merken();
    await senden();weiterlaufen()}
  catch(e){auswahl("Keine Verbindung zur Datenbank. Ist das Internet an?")}}

/* ---------- Laufender Abend ---------- */
function weiterlaufen(){clearInterval(L.poll);L.poll=setInterval(abfragen,1200);zeichnen();abfragen();requestAnimationFrame(uhr)}
let unterwegs=false;
async function abfragen(){if(unterwegs)return;unterwegs=true;
  const nr=L.sendeNr;
  try{const b=await hqRpc("runde_board",{p_code:L.code,p_key:L.key});
    if(nr!==L.sendeNr||L.senden)return;   // inzwischen weitergeschaltet: alten Stand verwerfen
    if(b.fehlt){localStorage.removeItem("runde-raum");return auswahl("Der Raum ist abgelaufen. Startet den Abend neu.")}
    L.board=b;document.body.classList.remove("lw-offline");
    if(b.rest_ms!=null){const neu=performance.now()+b.rest_ms;if(!L.ende||Math.abs(neu-L.ende)>700)L.ende=neu}
    live();automatik()}
  catch(e){document.body.classList.add("lw-offline")}
  finally{unterwegs=false}}

/* Was die Handys sehen sollen */
function inhaltFuer(){const f=folie(),t=teil();if(!f)return null;const b=f.b,o={teil:t,art:f.art};
  if(f.woerter?.length)o.woerter=f.woerter.map(k=>[k,L.abend.woerter[k]]);
  if(L.bereit)return Object.assign(o,{teil:"bereit",nr:f.nr,von:f.von,titel:f.art==="quiz"?(b.titel||"Quiz"):"Wer bin ich?"});
  switch(f.art){
    case"titel":Object.assign(o,{titel:b.titel,text:b.text});break;
    case"umfrage":Object.assign(o,{f:b.f,a:b.a},t==="ergebnis"?{danach:b.danach}:{});break;
    case"wort":Object.assign(o,{f:b.f});break;
    case"impuls":{const k=b.karten[L.ti];Object.assign(o,{titel:b.titel,kopf:k.kopf,zitat:k.zitat,arabisch:k.arabisch,quelle:k.quelle,nr:L.ti,von:b.karten.length});break}
    case"werbinich":Object.assign(o,{hinweise:b.hinweise,a:b.a,dauer:b.dauer||60,nr:f.nr,von:f.von},t==="loesung"?{wer:b.wer}:{});break;
    case"geschichte":Object.assign(o,{titel:b.titel,szene:b.szene,f:b.f,a:b.a},t==="gespraech"?{gespraech:b.gespraech}:{},t==="aufloesung"?{aufloesung:{kopf:b.aufloesung.kopf,text:b.aufloesung.text,quelle:b.aufloesung.quelle}}:{});break;
    case"quiz":Object.assign(o,{f:f.q.f,a:f.q.a,nr:f.nr,von:f.von},t==="loesung"?{info:f.q.info}:{});break;
    case"rangliste":Object.assign(o,{titel:b.titel});break;
    case"fragen":Object.assign(o,{f:b.f,text:b.text});break;
    case"abschluss":Object.assign(o,{kopf:b.kopf,satz:b.satz,arabisch:b.arabisch,quelle:b.quelle,aufgabe:b.aufgabe});break;
    case"gespraech":{const k=b.karten[L.ti];Object.assign(o,{titel:b.titel,frage:k.frage,text:k.text,hilfe:b.hilfe!==false});break}
    case"hilfe":Object.assign(o,{});break}
  if(o.woerter){const t=JSON.stringify({...o,woerter:0}).toLowerCase();o.woerter=o.woerter.filter(([k])=>t.includes(k.toLowerCase()));if(!o.woerter.length)delete o.woerter}
  return o}
async function senden(){const nr=++L.sendeNr;L.senden=true;
  const f=folie(),t=teil();
  const phase=L.fi<0?"warten":L.fi>=L.folien.length?"ende":(t==="offen"?"offen":"zu");
  const dauer=t==="offen"&&f?(f.art==="quiz"?(f.b.dauer||20):f.art==="werbinich"?(f.b.dauer||60):0):0;
  try{const b=await hqRpc("runde_steuer",{p_code:L.code,p_key:L.key,p_phase:phase,p_schritt:Math.max(L.fi,-1),p_art:f?f.art:"",p_inhalt:inhaltFuer()||{},p_dauer:dauer});
    if(nr===L.sendeNr){L.senden=false;L.board=b;if(b.rest_ms!=null)L.ende=performance.now()+b.rest_ms;live()}}
  catch(e){document.body.classList.add("lw-offline");setTimeout(()=>{if(nr===L.sendeNr)senden()},1500)}}

/* ---------- Weiter / Zurück ---------- */
async function weiter(){if(L.bereit)return;clearTimeout(L.autoT);L.autoT=null;L.gross=null;L.ende=0;
  if(L.fi>=L.folien.length)return;
  const f=folie();
  if(f&&istOffen()&&gewertet(f)&&!L.gewertet[L.fi]){L.gewertet[L.fi]=1;
    try{L.board=await hqRpc("runde_aufloesen",{p_code:L.code,p_key:L.key,p_richtig:(f.q||f.b).r})}catch(e){}
    Ton.richtig()}
  if(L.fi>=0&&L.ti<teile(f).length-1)L.ti++;
  else{L.fi++;L.ti=0;if(L.fi<L.folien.length&&gewertet(folie())&&L.gewertet[L.fi])L.ti=1}
  if(L.fi<L.folien.length&&teil()==="offen"&&gewertet(folie())){merken();return countdown()}
  if(L.fi<L.folien.length&&teil()==="offen")Ton.gong();else Ton.plopp();
  merken();zeichnen();await senden()}
/* 3-2-1-LOS vor jeder Runde mit Punkten (wie die Kämpfe in den Info-Apps): Leinwand und Handys machen sich bereit */
function countdown(){L.bereit=true;zeichnen();senden();
  const z=$h("#cdZahl"),ring=$h("#cdRing"),box=$h("#countdown");
  const zeig=(t,los)=>{if(!L.bereit||!z)return;z.textContent=t;z.className="lw-cd-zahl"+(los?" los":"");void z.offsetWidth;z.classList.add("pop");
    ring.classList.remove("pop");void ring.offsetWidth;ring.classList.add("pop");box.style.setProperty("--zf",los?"#3fb27f":["#e2b04a","#e08a2e","#c8553d"][t-1]);los?Ton.gong():Ton.tick()};
  L.cdT=[1200,2200,3200].map((ms,i)=>setTimeout(()=>zeig(3-i),ms));
  L.cdT.push(setTimeout(()=>zeig("LOS",true),4200));
  L.cdT.push(setTimeout(()=>{if(!L.bereit)return;L.bereit=false;zeichnen();senden()},4800))}
async function zurueck(){if(L.bereit){L.bereit=false;(L.cdT||[]).forEach(clearTimeout)}clearTimeout(L.autoT);L.autoT=null;L.gross=null;L.ende=0;if(L.fi<0)return;
  const f=folie();
  if(L.fi>=L.folien.length){L.fi=L.folien.length-1;L.ti=teile(folie()).length-1}
  else if(L.ti>0&&!(gewertet(f)&&L.gewertet[L.fi]&&L.ti===1))L.ti--;
  else{L.fi--;if(L.fi>=0){const t=teile(folie());L.ti=t.length-1}else L.ti=0}
  merken();zeichnen();await senden()}
/* Frage endet von selbst: Zeit um oder alle haben geantwortet */
function automatik(){const f=folie(),b=L.board;if(!f||!b||!istOffen()||!gewertet(f)||L.autoT)return;
  const alle=b.spieler.length>0&&b.antworten>=b.spieler.length,zeit=L.ende&&performance.now()>L.ende;
  if(alle||zeit)L.autoT=setTimeout(()=>{L.autoT=null;if(istOffen()&&folie()===f)weiter()},alle?900:300)}

/* ---------- Zeichnen ---------- */
function schalter(){const hell=document.body.classList.contains("hell");
  return `<button class="lw-ic" id="tonKnopf" title="Töne an/aus">${Ton.an?HQ_IC.ton:HQ_IC.stumm}</button>
    <button class="lw-ic" id="hellKnopf" title="Hell/Dunkel (hell ist im hellen Raum besser lesbar)">${hell?HQ_IC.mond:HQ_IC.sonne}</button>
    <button class="lw-ic" id="vollKnopf" title="Vollbild (Taste F)">${HQ_IC.voll}</button>`}
function schalterVerbinden(){
  const t=$h("#tonKnopf");if(t)t.onclick=()=>{Ton.setzen(!Ton.an);t.innerHTML=Ton.an?HQ_IC.ton:HQ_IC.stumm;Ton.plopp()};
  const h=$h("#hellKnopf");if(h)h.onclick=()=>{const an=!document.body.classList.contains("hell");document.body.classList.toggle("hell",an);localStorage.setItem("runde-hell",an?"1":"0");h.innerHTML=an?HQ_IC.mond:HQ_IC.sonne};
  const v=$h("#vollKnopf");if(v)v.onclick=vollbild}
function vollbild(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})}
function knopfText(){if(L.fi<0)return"Abend beginnen";if(L.fi>=L.folien.length)return"";
  const f=folie(),t=teil(),letzt=L.ti>=teile(f).length-1;
  if(t==="offen"&&gewertet(f))return"Auflösen";
  if(t==="offen"&&(f.art==="umfrage"||f.art==="geschichte"))return"Ergebnis zeigen";
  if(t==="offen"&&f.art==="wort")return"Abschließen";
  if(f.art==="geschichte"&&t==="szene")return"Abstimmen";
  if(f.art==="impuls"&&!letzt)return"Nächste Karte";
  if(L.fi===L.folien.length-1&&letzt)return"Abend beenden";
  return"Weiter"}

function zeichnen(){
  document.body.className=(document.body.classList.contains("hell")?"hell ":"")+"lw-lauf lw-art-"+(L.fi<0?"warten":L.fi>=L.folien.length?"ende":folie().art);
  const f=folie(),fertig=L.fi>=L.folien.length;
  const punkte=L.folien.map((x,i)=>`<i class="${i<L.fi?"vorbei":i===L.fi?"jetzt":""}"></i>`).join("");
  app.innerHTML=`<header class="lw-kopf">
      <span class="h-marke lw-marke">${HQ_LOGO}<span>Samstagsrunde</span></span>
      <div class="lw-kopf-mitte">${kopfMitte(f)}</div>
      <div class="lw-mitmach ${L.fi<0?"versteckt":""}"><div class="lw-mini-qr">${hqQr(MITMACH_URL+"?c="+L.code)}</div><div><small>Mitmachen</small><b>${L.code.slice(0,2)} ${L.code.slice(2)}</b></div><span class="lw-anzahl" id="anzahl">${HQ_IC.person}<b>0</b></span></div>
    </header>
    <main class="lw-buehne" id="buehne">${fertig?endeHtml():L.fi<0?wartenHtml():folieHtml(f)}</main>
    <footer class="lw-fuss">
      <button class="lw-ic" id="zurKnopf" title="Zurück (Pfeil links)" ${L.fi<0?"disabled":""}>${HQ_IC.zurueck}</button>
      <div class="lw-punkte">${punkte}</div>
      <button class="lw-ic lw-notiz-k ${L.notizen?"an":""}" id="notizKnopf" title="Notizen für die Moderation (Taste N)">${HQ_IC.buch}</button>
      ${schalter()}
      <button class="lw-ic" id="beendenKnopf" title="Abend verlassen">${HQ_IC.kreuz}</button>
      ${fertig?"":`<button class="h-knopf lw-weiter" id="weiterKnopf">${knopfText()} ${HQ_IC.weiter}</button>`}
    </footer>
    ${L.notizen&&f&&!fertig&&(f.b.heft||f.b.pruefen)?`<aside class="lw-notiz"><b>Für die Moderation</b>${f.b.heft?`<p>${hEsc(f.b.heft)}</p>`:""}${notizTeil(f)}</aside>`:""}
    <div class="lw-offline-hinweis">Verbindung weg, versuche es weiter …</div>
    ${L.bereit?`<div class="lw-countdown" id="countdown"><p class="h-eyebrow">${f.art==="quiz"?hEsc(f.b.titel||"Quiz")+" · Frage "+(f.nr+1)+" von "+f.von:"Wer bin ich? · Runde "+(f.nr+1)+" von "+f.von}</p>
      <h1>Handys bereit?</h1><div class="lw-cd-buehne"><div class="lw-cd-ring" id="cdRing"></div><b class="lw-cd-zahl" id="cdZahl"></b></div>
      <p class="lw-cd-tipp">${f.art==="werbinich"?"Hinweise kommen nach und nach. Wer früh richtig tippt, bekommt mehr Punkte.":"Schnell und richtig bringt die meisten Punkte."}</p></div>`:""}`;
  $h("#zurKnopf").onclick=zurueck;$h("#weiterKnopf")&&($h("#weiterKnopf").onclick=weiter);
  $h("#notizKnopf").onclick=()=>{L.notizen=!L.notizen;zeichnen()};
  $h("#beendenKnopf").onclick=()=>{if(confirmLeise())return};
  /* Wort-Karten nur für Wörter, die gerade wirklich zu sehen sind */
  const bt=($h("#buehne")?.innerText||"").toLowerCase();
  app.querySelectorAll(".lw-wkarte").forEach(k=>{if(!bt.includes(k.querySelector("b").textContent.toLowerCase()))k.remove()});
  const wkb=app.querySelector(".lw-wk");if(wkb&&!wkb.children.length){if(app.querySelector(".lw-jetzt"))wkb.remove();else wkb.outerHTML=`<span class="lw-kopf-titel">${hEsc(L.abend.titel)}</span>`}
  schalterVerbinden();verbinden();live()}
const HANDY_IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>';
function kopfMitte(f){const wk=f&&L.fi<L.folien.length&&f.woerter?.length&&!(f.art==="werbinich"&&istOffen())&&!L.bereit?`<div class="lw-wk">${f.woerter.map(k=>`<span class="lw-wkarte"><b>${hEsc(k)}</b>${hEsc(L.abend.woerter[k])}</span>`).join("")}</div>`:"";
  if(f&&L.fi<L.folien.length&&istOffen()&&!L.bereit)return `<span class="lw-jetzt">${HANDY_IC}Jetzt am Handy antworten</span>${wk}`;
  return wk||`<span class="lw-kopf-titel">${hEsc(L.abend.titel)}</span>`}
function notizTeil(f){const t=teil();
  if(f.art==="quiz")return `<p>Richtig: <b>${hEsc(f.q.a[f.q.r])}</b></p>`;
  if(f.art==="werbinich")return `<p>Richtig: <b>${hEsc(f.b.a[f.b.r])}</b></p>`;
  if(f.art==="impuls"&&f.b.karten[L.ti]?.pruefen)return `<p class="lw-notiz-p">Prüfen: ${hEsc(f.b.karten[L.ti].pruefen)}</p>`;
  return f.b.pruefen?`<p class="lw-notiz-p">Prüfen: ${hEsc(f.b.pruefen)}</p>`:""}
/* Abend verlassen: zweimal tippen statt Browser-Dialog */
let verlassenT=0;function confirmLeise(){const k=$h("#beendenKnopf");
  if(Date.now()-verlassenT<2500){clearInterval(L.poll);localStorage.removeItem("runde-raum");auswahl();return true}
  verlassenT=Date.now();k.classList.add("lw-sicher");k.title="Nochmal tippen zum Verlassen";k.setAttribute("data-tip","Nochmal tippen zum Verlassen");setTimeout(()=>k.classList.remove("lw-sicher"),2500);return false}

/* ----- einzelne Folien ----- */
function felder(a,{richtig=null,vert=null,klein=false}={}){const sum=vert?Object.values(vert).reduce((x,y)=>x+y,0):0;
  return `<div class="lw-felder n${a.length} ${klein?"klein":""}">${a.map((t,k)=>`<div class="h-feld ${richtig!=null&&k!==richtig?"weg":""}" style="background:${HQ_FELD[k].c};color:${HQ_FELD[k].t};animation:h-rein .4s ${k*.07}s both">
    <span class="bu">${HQ_FELD[k].b}</span><span class="tx">${hEsc(t)}</span>${vert?`<span class="lw-feld-n">${vert[k]||0}</span>`:""}${richtig===k?`<span class="ok">${HQ_IC.haken}</span>`:""}</div>`).join("")}</div>`}
function balken(a){return `<div class="lw-balken" id="balken">${a.map((t,k)=>`<div class="lw-b-zeile"><span class="lw-b-name"><span class="bu" style="background:${HQ_FELD[k].c};color:${HQ_FELD[k].t}">${HQ_FELD[k].b}</span>${hEsc(t)}</span>
  <span class="lw-b-spur"><i style="background:${HQ_FELD[k].c}" data-k="${k}"></i></span><b class="lw-b-wert" data-w="${k}">0</b></div>`).join("")}</div>`}
const zaehler=(txt="haben geantwortet")=>`<div class="lw-zaehler"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" class="spur"/><circle cx="20" cy="20" r="16" class="voll" id="antwRing"/></svg><span><b id="antw">0</b> von <b id="antwVon">0</b> ${txt}</span></div>`;
function wartenHtml(){return `<div class="lw-warten">
  <div class="lw-w-links"><p class="h-eyebrow">Heute in der Samstagsrunde</p><h1>${hEsc(L.abend.titel)}</h1>
    <ol class="lw-schritte"><li>Handy-Kamera auf den Code halten</li><li>Spitzname und Zeichen wählen</li><li>Fertig, du bist dabei</li></ol>
    <p class="lw-adresse">Oder öffne <b>${hEsc(MITMACH_URL.replace(/^https?:\/\//,"").replace(/\/$/,""))}</b> und gib den Code ein.</p>
    <div class="lw-namen" id="namen"></div></div>
  <div class="lw-w-rechts"><div class="lw-qr-gross">${hqQr(MITMACH_URL+"?c="+L.code)}</div><div class="lw-code"><small>Code</small>${L.code.slice(0,2)}&thinsp;${L.code.slice(2)}</div></div></div>`}
function endeHtml(){return `<div class="lw-mitte-box"><p class="h-eyebrow">Danke fürs Mitmachen</p><h1 class="lw-riesig">Bis nächsten Samstag!</h1><div id="podest" class="lw-podest"></div></div>`}
function folieHtml(f){const b=f.b,t=teil();
  switch(f.art){
  case"titel":return `<div class="lw-mitte-box lw-titelfolie"><p class="h-eyebrow">Heute</p><h1 class="lw-riesig">${hEsc(b.titel)}</h1>${b.text?`<p class="lw-unter">${hEsc(b.text)}</p>`:""}</div>`;
  case"umfrage":return `<div class="lw-frage-box"><p class="h-eyebrow">Umfrage</p><h1 class="lw-frage">${hEsc(b.f)}</h1>
      ${t==="offen"?`${felder(b.a)}${zaehler()}`:`${balken(b.a)}${b.danach?`<p class="lw-danach">${hEsc(b.danach)}</p>`:""}`}</div>`;
  case"wort":return `<div class="lw-frage-box"><p class="h-eyebrow">${t==="offen"?"Tippt ein Wort ins Handy":"Eure Wörter"}</p><h1 class="lw-frage">${hEsc(b.f)}</h1>
      <div class="lw-wolke" id="wolke"><p class="lw-leer">Die ersten Wörter erscheinen gleich …</p></div>${t==="offen"?zaehler("haben ein Wort geschickt"):""}<p class="lw-tipp">Wort antippen, um es auszublenden.</p></div>`;
  case"impuls":{const k=b.karten[L.ti];return `<div class="lw-impuls"><div class="lw-i-kopf"><p class="h-eyebrow">${hEsc(b.titel)}</p><span class="lw-i-nr">${L.ti+1} / ${b.karten.length}</span></div>
      <article class="lw-karte" style="animation:h-rein .5s both"><h1>${hEsc(k.kopf)}</h1><p class="lw-i-text">${hEsc(k.text)}</p>
      ${k.arabisch?`<p class="h-arab lw-i-arab">${hEsc(k.arabisch)}</p>`:""}${k.zitat?`<blockquote class="lw-zitat">„${hEsc(k.zitat)}“</blockquote>`:""}${k.quelle?`<p class="h-quelle">${hEsc(k.quelle)}</p>`:""}</article></div>`}
  case"werbinich":{const of=t==="offen";return `<div class="lw-wbi"><div class="lw-wbi-kopf"><p class="h-eyebrow">Wer bin ich? · ${f.nr+1} von ${f.von}</p>${of?`<span class="lw-uhr" id="uhr"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" class="spur"/><circle cx="20" cy="20" r="17" class="rest" id="uhrRing"/></svg><b id="uhrZahl"></b></span>`:""}</div>
      <div class="lw-wbi-mitte"><div class="lw-wbi-person ${of?"":"enthuellt"}">${of?`<svg viewBox="0 0 100 120" class="lw-silhouette"><circle cx="50" cy="40" r="24"/><path d="M8 118c0-26 19-44 42-44s42 18 42 44z"/><text x="50" y="50" text-anchor="middle">?</text></svg><p>Früh tippen bringt mehr Punkte</p>`
        :`<span class="lw-stempel">Gelöst</span><p class="h-eyebrow">Das war</p><h1>${hEsc(b.wer.name)}</h1><p class="lw-jahre">${hEsc(b.wer.jahre)}</p><p>${hEsc(b.wer.satz)}</p>`}</div>
      <ol class="lw-hinweise" id="hinweise">${b.hinweise.map((h,i)=>`<li data-i="${i}" class="${of?"zu":"auf"}"><span class="nr">${i+1}</span><span class="tx">${hEsc(h)}</span><span class="schloss">Hinweis ${i+1} kommt gleich</span></li>`).join("")}</ol></div>
      ${felder(b.a,of?{klein:true}:{richtig:b.r,vert:(L.board||{}).verteilung,klein:true})}${of?zaehler():""}</div>`}
  case"geschichte":{let inh="";
    if(t==="szene")inh=`<article class="lw-karte lw-szene">${b.szene.map((p,i)=>`<p style="animation:h-rein .6s ${i*.5}s both">${hEsc(p)}</p>`).join("")}</article>`;
    else if(t==="offen")inh=`<h1 class="lw-frage">${hEsc(b.f)}</h1>${felder(b.a)}${zaehler("haben abgestimmt")}`;
    else if(t==="ergebnis")inh=`<h1 class="lw-frage">${hEsc(b.f)}</h1>${balken(b.a)}`;
    else if(t==="gespraech")inh=`<h1 class="lw-frage">Lasst uns reden</h1><ul class="lw-gespraech">${b.gespraech.map((g,i)=>`<li style="animation:h-rein .5s ${i*.15}s both">${HQ_IC.sprech}<span>${hEsc(g)}</span></li>`).join("")}</ul>`;
    else inh=`<article class="lw-karte lw-aufl"><h1>${hEsc(b.aufloesung.kopf)}</h1><p class="lw-i-text">${hEsc(b.aufloesung.text)}</p>${b.aufloesung.quelle?`<p class="h-quelle">${hEsc(b.aufloesung.quelle)}</p>`:""}</article>`;
    return `<div class="lw-frage-box lw-gesch"><p class="h-eyebrow">Entscheidung · ${hEsc(b.titel)}</p>${inh}</div>`}
  case"quiz":{const of=t==="offen",q=f.q;return `<div class="lw-frage-box lw-quiz"><div class="lw-q-kopf"><p class="h-eyebrow">${hEsc(b.titel||"Quiz")} · Frage ${f.nr+1} von ${f.von}</p>${of?zaehler():""}</div>
      <h1 class="lw-frage">${hEsc(q.f)}</h1>${of?`<div class="lw-zeit"><i id="zeitbalken"></i></div>`:""}
      ${felder(q.a,of?{}:{richtig:q.r,vert:(L.board||{}).verteilung})}${!of&&q.info?`<p class="lw-danach">${hEsc(q.info)}</p>`:""}</div>`}
  case"rangliste":return `<div class="lw-mitte-box"><p class="h-eyebrow">Rangliste</p><h1>${hEsc(b.titel||"Zwischenstand")}</h1><ol class="lw-rang" id="rang"></ol></div>`;
  case"fragen":return `<div class="lw-frage-box lw-fragenbox"><div class="lw-q-kopf"><p class="h-eyebrow">Fragenbox · anonym</p>
      <div class="lw-fb-knoepfe"><button class="h-knopf leise" id="kopieren">${HQ_IC.kopie}Fragen kopieren</button></div></div>
      <h1 class="lw-frage">${hEsc(b.f)}</h1>${b.text?`<p class="lw-unter klein">${hEsc(b.text)}</p>`:""}<div class="lw-fragen" id="fragen"><p class="lw-leer">Noch keine Fragen. Schreibt eure Frage ins Handy.</p></div>
      <div class="lw-gross-frage" id="grossFrage" hidden></div></div>`;
  case"abschluss":return t==="satz"?`<div class="lw-mitte-box lw-abschluss"><p class="h-eyebrow">${hEsc(b.kopf||"Zum Mitnehmen")}</p>
      ${b.arabisch?`<p class="h-arab lw-a-arab">${hEsc(b.arabisch)}</p>`:""}<h1 class="lw-satz">„${hEsc(b.satz)}“</h1>${b.quelle?`<p class="h-quelle">${hEsc(b.quelle)}</p>`:""}
      ${b.aufgabe?`<p class="lw-aufgabe">${hEsc(b.aufgabe)}</p>`:""}</div>`
      :`<div class="lw-mitte-box"><p class="h-eyebrow">Die Gewinner des Abends</p><div id="podest" class="lw-podest"></div></div>`;
  case"gespraech":{const k=b.karten[L.ti];return `<div class="lw-mitte-box lw-ruhig"><p class="h-eyebrow">${hEsc(b.titel||"Gespräch")} · ${L.ti+1} / ${b.karten.length}</p><h1 class="lw-satz">${hEsc(k.frage)}</h1>${k.text?`<p class="lw-unter">${hEsc(k.text)}</p>`:""}${b.hilfe!==false?hilfeHtml(true):""}</div>`}
  case"hilfe":return `<div class="lw-mitte-box lw-ruhig"><p class="h-eyebrow">Du bist nicht allein</p><h1>Hier bekommst du Hilfe, anonym und kostenlos</h1>${hilfeHtml(false)}</div>`;
  }
  return ""}
const HILFE=[["Telefonseelsorge","0800 111 0 111","rund um die Uhr, auch Chat: online.telefonseelsorge.de"],["Muslimisches Seelsorgetelefon (MuTeS)","030 443 509 821","rund um die Uhr"],["Nummer gegen Kummer (bis 21)","116 111","Mo–Sa 14–20 Uhr"],["Notruf","112","bei akuter Gefahr"]];
function hilfeHtml(klein){return `<div class="lw-hilfe ${klein?"klein":""}">${HILFE.map(h=>`<div>${HQ_IC.telefon}<span><b>${h[1]}</b>${hEsc(h[0])}<small>${hEsc(h[2])}</small></span></div>`).join("")}</div>`}

/* Klicks auf der Bühne (Wörter ausblenden, Fragen groß zeigen/ausblenden, kopieren) */
function verbinden(){
  const w=$h("#wolke");if(w)w.onclick=async e=>{const s=e.target.closest("[data-t]");if(!s)return;s.classList.add("weg");
    try{L.board=await hqRpc("runde_text_aus",{p_code:L.code,p_key:L.key,p_text:s.dataset.t});live()}catch(err){}};
  const fr=$h("#fragen");if(fr)fr.onclick=async e=>{const x=e.target.closest("[data-aus]");
    if(x){e.stopPropagation();x.closest(".lw-fk").classList.add("weg");try{L.board=await hqRpc("runde_frage_aus",{p_code:L.code,p_key:L.key,p_id:x.dataset.aus});live()}catch(err){}return}
    const k=e.target.closest("[data-id]");if(k){L.gross=k.dataset.id;live()}};
  const g=$h("#grossFrage");if(g)g.onclick=()=>{L.gross=null;live()};
  const k=$h("#kopieren");if(k)k.onclick=async()=>{const t=(L.board?.fragen||[]).map((f,i)=>`${i+1}. ${f.t}`).join("\n");
    try{await navigator.clipboard.writeText(`Fragen aus der Samstagsrunde (${new Date().toLocaleDateString("de-DE")}):\n`+t);k.innerHTML=HQ_IC.haken+"Kopiert"}catch(e){k.textContent="Kopieren ging nicht"}}}

/* ---------- Live-Teile (jede Sekunde) ---------- */
function live(){const b=L.board;if(!b||!app.querySelector(".lw-kopf"))return;
  const an=$h("#anzahl b");if(an)an.textContent=b.spieler.length;
  const antw=$h("#antw");if(antw){antw.textContent=b.antworten;$h("#antwVon").textContent=b.spieler.length;
    $h("#antwRing").style.strokeDashoffset=(100.5*(1-(b.spieler.length?Math.min(1,b.antworten/b.spieler.length):0))).toFixed(1)}
  const namen=$h("#namen");if(namen){const da=new Set([...namen.children].map(c=>c.dataset.id));
    b.spieler.forEach(s=>{if(da.has(s.id))return;const c=document.createElement("button");c.className="lw-name";c.dataset.id=s.id;c.title="Antippen zum Entfernen";
      c.innerHTML=hZeichen(s.figur,34)+`<span>${hEsc(s.name)}</span>`;c.onclick=async()=>{c.remove();try{L.board=await hqRpc("runde_raus",{p_code:L.code,p_key:L.key,p_id:s.id})}catch(e){}};namen.appendChild(c);Ton.plopp()});
    [...namen.children].forEach(c=>{if(!b.spieler.some(s=>s.id===c.dataset.id))c.remove()});
    if(!b.spieler.length&&!namen.querySelector(".lw-leer"))namen.innerHTML=`<p class="lw-leer">Noch niemand da. Die Namen erscheinen hier.</p>`;
    else if(b.spieler.length)namen.querySelector(".lw-leer")?.remove()}
  const bal=$h("#balken");if(bal){const v=b.verteilung||{},sum=Object.values(v).reduce((x,y)=>x+y,0);
    bal.querySelectorAll("i[data-k]").forEach(i=>{const n=v[i.dataset.k]||0;i.style.width=(sum?100*n/sum:0)+"%"});
    bal.querySelectorAll("[data-w]").forEach(e=>{const n=v[e.dataset.w]||0;e.textContent=sum?Math.round(100*n/sum)+" %":"0 %"})}
  const wolke=$h("#wolke");if(wolke){const w=b.woerter||[];if(w.length){const max=Math.max(...w.map(x=>x.n));
    const alt=new Set([...wolke.querySelectorAll("[data-t]")].map(e=>e.dataset.t.toLowerCase()));
    wolke.innerHTML=w.slice(0,40).map((x,i)=>`<button data-t="${hEsc(x.t)}" class="${alt.has(x.t.toLowerCase())?"":"neu"}" style="font-size:${(1.1+1.9*(x.n/max)).toFixed(2)}em;color:${["var(--gold)","var(--text)","#5fc4b6","#e58a6f","#9aa6ff"][i%5]}">${hEsc(x.t)}${x.n>1?`<sup>${x.n}</sup>`:""}</button>`).join("")}}
  const fr=$h("#fragen");if(fr){const q=b.fragen||[];if(q.length){fr.innerHTML=q.map(x=>`<div class="lw-fk" data-id="${x.id}"><p>${hEsc(x.t)}</p><button class="lw-ic klein" data-aus="${x.id}" title="Ausblenden">${HQ_IC.aus}</button></div>`).join("")}
    const g=$h("#grossFrage"),gq=q.find(x=>x.id===L.gross);if(g){g.hidden=!gq;if(gq)g.innerHTML=`<p class="h-eyebrow">Frage aus der Runde</p><h1>${hEsc(gq.t)}</h1><small>Tippen zum Schließen</small>`}}
  const rang=$h("#rang");if(rang&&!rang.children.length){rang.innerHTML=b.spieler.slice(0,6).map((s,i)=>`<li style="animation:h-rein .5s ${(5-Math.min(i,5))*.25}s both"><span class="pl">${i+1}</span>${hZeichen(s.figur,46)}<span class="nm">${hEsc(s.name)}</span>${s.letzte?`<span class="lw-plus">+${s.letzte}</span>`:""}<b>${s.punkte}</b></li>`).join("")||`<p class="lw-leer">Noch keine Punkte.</p>`}
  const pod=$h("#podest");if(pod&&!pod.children.length&&b.spieler.length){const t=b.spieler.slice(0,3),ord=[1,0,2].filter(i=>t[i]);
    pod.innerHTML=ord.map(i=>`<div class="lw-pod p${i+1}" style="animation:h-pop .6s ${[.8,1.6,0][i]}s both">${i===0?`<span class="lw-krone">${HQ_IC.krone}</span>`:""}<span class="lebt">${hZeichen(t[i].figur,i===0?110:84)}</span><b>${hEsc(t[i].name)}</b><span>${t[i].punkte} Punkte</span><div class="lw-sockel">${i+1}</div></div>`).join("")}
  const wb=$h("#hinweise");if(wb&&istOffen())hinweiseZeigen();
  const wk=$h("#weiterKnopf");if(wk){const txt=knopfText()+" "+HQ_IC.weiter;if(wk.innerHTML!==txt)wk.innerHTML=txt}}
function hinweiseZeigen(){if(!L.ende)return;const f=folie(),b=f.b,d=(b.dauer||60)*1000,rest=Math.max(0,L.ende-performance.now());
  const offen=Math.min(b.hinweise.length,1+Math.floor((d-rest)/(d/b.hinweise.length)));
  $h("#hinweise").querySelectorAll("li").forEach(li=>{const auf=+li.dataset.i<offen;if(auf&&li.classList.contains("zu")){li.classList.replace("zu","auf");Ton.tick()}})}
function uhr(){if(!L.code)return;const f=folie();
  if(f&&istOffen()&&L.ende){const d=((f.art==="quiz"?f.b.dauer||20:f.b.dauer||60))*1000,rest=Math.max(0,L.ende-performance.now());
    const zb=$h("#zeitbalken");if(zb){zb.style.width=(100*rest/d)+"%";zb.classList.toggle("knapp",rest<5000)}
    const ur=$h("#uhrRing");if(ur){ur.style.strokeDashoffset=(106.8*(1-rest/d)).toFixed(1);$h("#uhrZahl").textContent=Math.ceil(rest/1000)}
    if(f.art==="werbinich"&&$h("#hinweise"))hinweiseZeigen();
    if(rest<=0)automatik()}
  requestAnimationFrame(uhr)}

/* ---------- Tasten ---------- */
document.addEventListener("keydown",e=>{if(!L.code||e.target.closest("input,textarea"))return;
  if(e.key===" "||e.key==="ArrowRight"||e.key==="PageDown"||e.key==="Enter"){e.preventDefault();if($h("#weiterKnopf"))weiter()}
  else if(e.key==="ArrowLeft"||e.key==="PageUp"){e.preventDefault();zurueck()}
  else if(e.key==="f"||e.key==="F")vollbild();
  else if(e.key==="n"||e.key==="N"){L.notizen=!L.notizen;zeichnen()}});

start();
