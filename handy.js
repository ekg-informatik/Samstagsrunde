/* ===== Samstagsrunde: Handy-Seite fürs Publikum =====
   QR-Code öffnet …/?c=CODE. Spitzname + Zeichen wählen, dann zeigt die Seite immer, was gerade an der Leinwand passiert. */
const H={code:null,id:null,name:"",zeichen:HQ_ZEICHEN[Math.floor(Math.random()*HQ_ZEICHEN.length)].n,s:null,schl:"",ende:0,poll:null,fehlerZ:0,lokal:null,start:0,fragebox:false};
const box=$h("#handy");
const url=new URL(location.href);
const ADJ=["Stiller","Schneller","Kluger","Mutiger","Wacher","Ruhiger","Starker","Heller","Treuer","Fleißiger"];
function gespeichert(){try{return JSON.parse(localStorage.getItem("runde-ich")||"null")}catch(e){return null}}

/* ---------- Beitreten ---------- */
function beitreten(meldung){clearInterval(H.poll);H.s=null;H.schl="";document.body.classList.remove("hd-dabei");
  const codeFest=/^\d{4}$/.test(H.code||"");
  box.className="hd-start";
  box.innerHTML=`<section class="hd-karte">
    <div class="hd-kopf"><span class="h-marke">${HQ_LOGO}Samstagsrunde</span><h1>Mach mit!</h1></div>
    ${meldung?`<p class="hd-meldung">${hEsc(meldung)}</p>`:""}
    <label class="hd-feld"><span>Code von der Leinwand</span>
      ${codeFest?`<div class="hd-code-fest"><b>${H.code.slice(0,2)} ${H.code.slice(2)}</b><button class="h-pille" id="codeAendern" type="button">ändern</button></div>`
        :`<input id="code" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="12 34" value="${hEsc(H.code||"")}">`}</label>
    <label class="hd-feld"><span>Dein Spitzname</span>
      <div class="hd-name"><input id="name" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="z. B. Sternengucker" value="${hEsc(H.name)}"><button class="h-pille" id="wuerfeln" type="button">Vorschlag</button></div>
      <small>Dein echter Name ist nicht nötig.</small></label>
    <div class="hd-feld"><span>Dein Zeichen</span><div class="hd-zeichen" id="zeichen">${HQ_ZEICHEN.map(z=>`<button type="button" data-z="${z.n}" class="${z.n===H.zeichen?"an":""}" aria-label="${z.n}">${hZeichen(z.n,48)}</button>`).join("")}</div></div>
    <button class="h-knopf hd-los" id="los">Mitmachen</button>
  </section>`;
  const n=$h("#name");
  $h("#zeichen").onclick=e=>{const b=e.target.closest("button");if(!b)return;H.zeichen=b.dataset.z;$h("#zeichen").querySelectorAll("button").forEach(x=>x.classList.toggle("an",x===b))};
  $h("#wuerfeln").onclick=()=>{n.value=ADJ[Math.floor(Math.random()*ADJ.length)]+" "+H.zeichen;n.focus()};
  if(codeFest)$h("#codeAendern").onclick=()=>{H.code="";H.name=n.value;beitreten()};
  $h("#los").onclick=los;
  n.addEventListener("keydown",e=>{if(e.key==="Enter")los()});
}
function fehl(t){let m=box.querySelector(".hd-meldung");if(!m){m=document.createElement("p");m.className="hd-meldung";box.querySelector(".hd-kopf").after(m)}
  m.textContent=t;m.style.animation="none";void m.offsetWidth;m.style.animation="h-wackel .4s"}
async function los(){const c=(H.code&&/^\d{4}$/.test(H.code))?H.code:($h("#code")?.value||"").replace(/\D/g,"");
  const name=$h("#name").value.trim().replace(/\s+/g," ");H.name=name;
  if(!/^\d{4}$/.test(c))return fehl("Der Code hat vier Ziffern. Er steht oben auf der Leinwand.");
  if(name.length<2)return fehl("Dein Spitzname braucht mindestens zwei Zeichen.");
  if(!hqTextOk(name))return fehl("Bitte nimm einen anderen Spitznamen.");
  const b=$h("#los");b.disabled=true;b.textContent="Einen Moment …";
  try{const r=await hqRpc("runde_beitreten",{p_code:c,p_name:name,p_figur:H.zeichen});
    if(r.fehler){b.disabled=false;b.textContent="Mitmachen";
      return fehl({kein_raum:"Diesen Code gibt es nicht. Schau noch mal auf die Leinwand.",vorbei:"Diese Runde ist schon vorbei.",laenge:"Der Spitzname muss 2 bis 16 Zeichen haben.",vergeben:"Diesen Spitznamen hat schon jemand. Nimm einen anderen.",voll:"Die Runde ist voll."}[r.fehler]||"Das hat nicht geklappt.")}
    H.code=c;H.id=r.id;H.name=r.name;localStorage.setItem("runde-ich",JSON.stringify({code:c,id:r.id,name:r.name,zeichen:H.zeichen}));
    history.replaceState(null,"",location.pathname+"?c="+c);dabei()}
  catch(e){b.disabled=false;b.textContent="Mitmachen";fehl("Keine Verbindung. Ist das Internet an?")}}

/* ---------- Dabei: Stand abfragen ---------- */
function dabei(){clearInterval(H.poll);document.body.classList.add("hd-dabei");H.poll=setInterval(abfragen,1000);abfragen();requestAnimationFrame(uhr)}
let unterwegs=false;
async function abfragen(){if(unterwegs)return;unterwegs=true;
  try{const s=await hqRpc("runde_status",{p_code:H.code,p_id:H.id});H.fehlerZ=0;document.body.classList.remove("hd-offline");
    if(s.fehlt){localStorage.removeItem("runde-ich");H.id=null;beitreten("Diese Runde gibt es nicht mehr. Gib den neuen Code ein.");return}
    if(s.raus){localStorage.removeItem("runde-ich");H.id=null;H.name="";beitreten("Die Moderation hat deinen Spitznamen entfernt. Bitte wähle einen anderen.");return}
    H.s=s;
    if(s.rest_ms!=null){const neu=performance.now()+s.rest_ms;if(!H.ende||Math.abs(neu-H.ende)>700||s.schritt!==H.endeNr){H.ende=neu;H.endeNr=s.schritt}}
    if(s.seit_ms!=null){const st=performance.now()-s.seit_ms;if(!H.start||Math.abs(st-H.start)>700||s.schritt!==H.startNr){H.start=st;H.startNr=s.schritt}}
    zeichnen()}
  catch(e){if(++H.fehlerZ>2)document.body.classList.add("hd-offline")}
  finally{unterwegs=false}}

function leiste(s){return `<header class="hd-leiste"><span class="hd-ich">${hZeichen(s.figur||H.zeichen,36)}<b>${hEsc(s.name)}</b></span><span class="h-pille"><b>${s.punkte}</b> Punkte</span></header>`}
function antwortKnoepfe(a){return `<div class="hd-felder n${a.length}">${a.map((t,k)=>`<button class="h-feld" data-k="${k}" style="background:${HQ_FELD[k].c};color:${HQ_FELD[k].t};animation:h-rein .35s ${k*.05}s both"><span class="bu">${HQ_FELD[k].b}</span><span class="tx">${hEsc(t)}</span></button>`).join("")}</div>`}
function gewaehlt(a,k){return `<div class="h-feld hd-gewaehlt" style="background:${HQ_FELD[k].c};color:${HQ_FELD[k].t}"><span class="bu">${HQ_FELD[k].b}</span><span class="tx">${hEsc(a[k])}</span></div>`}
function balken(a,v){const sum=Object.values(v||{}).reduce((x,y)=>x+y,0);
  return `<div class="hd-balken">${a.map((t,k)=>{const p=sum?Math.round(100*(v[k]||0)/sum):0;return `<div><span>${HQ_FELD[k].b} · ${hEsc(t)}</span><i style="--p:${p}%;background:${HQ_FELD[k].c}"></i><b>${p} %</b></div>`}).join("")}</div>`}
const hoeren=(kopf,text)=>`<div class="hd-mitte"><div class="hd-ohr">${HQ_IC.sprech}</div><p class="h-eyebrow">${hEsc(kopf)}</p>${text?`<h1>${hEsc(text)}</h1>`:""}<p class="hd-leise">Schau nach vorne und hör zu.</p></div>`;
const HILFE=[["Telefonseelsorge","0800 111 0 111","0800 111 0 111"],["Muslimisches Seelsorgetelefon","030 443 509 821","030443509821"],["Nummer gegen Kummer","116 111","116111"]];
const hilfe=()=>`<div class="hd-hilfe"><p><b>Wenn es dir nicht gut geht:</b> Hier kannst du anonym und kostenlos reden.</p>${HILFE.map(h=>`<a href="tel:${h[2].replace(/\s/g,"")}">${HQ_IC.telefon}<span>${hEsc(h[0])}<b>${h[1]}</b></span></a>`).join("")}</div>`;

const wk=i=>i&&i.woerter?.length?`<div class="hd-wk">${i.woerter.map(([k,v])=>`<p><b>${hEsc(k)}</b> ${hEsc(v)}</p>`).join("")}</div>`:"";
function zeichnen(){const s=H.s;if(!s)return;
  if(H.lokal&&H.lokal.nr!==s.schritt)H.lokal=null;
  const i=s.inhalt||{},wahl=s.wahl!=null?s.wahl:(H.lokal?.k??null),text=s.text??H.lokal?.t??null;
  const schl=[s.phase,s.schritt,i.teil,i.nr,wahl,text,s.punkte,s.platz,s.anzahl,s.fragen,H.fragebox,JSON.stringify(s.verteilung||{})].join("|");if(schl===H.schl)return;
  /* Nicht neu zeichnen, während jemand tippt (außer es geht zum nächsten Schritt) */
  const gross=[s.phase,s.schritt,i.teil,i.nr,wahl,text,H.fragebox].join("|"),feld=box.querySelector("#fbText,#wort");
  if(gross===H.gross&&feld&&feld.value.trim())return;H.gross=gross;H.schl=schl;
  const art=s.art,of=s.phase==="offen";let inhalt="",fb=true;
  if(H.fragebox)inhalt=frageboxHtml(s);
  else if(s.phase==="warten")inhalt=`<div class="hd-mitte"><div class="hd-gross-z lebt">${hZeichen(s.figur||H.zeichen,140)}</div><h1>Du bist dabei!</h1><p>Gleich geht es los. Schau nach vorne.</p><p class="hd-leise">${s.anzahl} ${s.anzahl===1?"Person ist":"Leute sind"} schon da.</p></div>`;
  else if(s.phase==="ende")inhalt=`<div class="hd-mitte"><p class="h-eyebrow">Danke fürs Mitmachen</p><div class="hd-gross-z lebt">${s.platz===1?`<span class="hd-krone">${HQ_IC.krone}</span>`:""}${hZeichen(s.figur||H.zeichen,130)}</div><h1>Platz ${s.platz} von ${s.anzahl}</h1><p class="hd-plus">${s.punkte} Punkte</p><p>Bis nächsten Samstag, ${hEsc(s.name)}!</p></div>`;
  else switch(art){
    case"titel":inhalt=hoeren("Heute",i.titel);break;
    case"umfrage":case"geschichte":
      if(art==="geschichte"&&i.teil==="szene"){inhalt=`<div class="hd-text"><p class="h-eyebrow">${hEsc(i.titel)}</p>${(i.szene||[]).map(p=>`<p>${hEsc(p)}</p>`).join("")}${wk(i)}<p class="hd-leise">Gleich stimmt ihr ab.</p></div>`;break}
      if(art==="geschichte"&&i.teil==="gespraech"){inhalt=`<div class="hd-text"><p class="h-eyebrow">Lasst uns reden</p>${(i.gespraech||[]).map(g=>`<p class="hd-gfrage">${hEsc(g)}</p>`).join("")}</div>`;break}
      if(art==="geschichte"&&i.teil==="aufloesung"){inhalt=`<div class="hd-text"><p class="h-eyebrow">${hEsc(i.aufloesung.kopf)}</p><p>${hEsc(i.aufloesung.text)}</p>${i.aufloesung.quelle?`<p class="h-quelle">${hEsc(i.aufloesung.quelle)}</p>`:""}${wk(i)}</div>`;break}
      if(of&&wahl==null)inhalt=`<div class="hd-frage"><p class="h-eyebrow">${art==="umfrage"?"Umfrage":"Du entscheidest"}</p><p class="hd-frage-text">${hEsc(i.f)}</p>${antwortKnoepfe(i.a)}</div>`;
      else if(of)inhalt=`<div class="hd-mitte"><p class="h-eyebrow">Deine Stimme ist drin</p>${gewaehlt(i.a,wahl)}<p class="hd-leise">Das Ergebnis kommt gleich auf die Leinwand.</p></div>`;
      else inhalt=`<div class="hd-frage"><p class="h-eyebrow">Ergebnis</p><p class="hd-frage-text">${hEsc(i.f)}</p>${balken(i.a,s.verteilung)}${i.danach?`<p class="hd-danach">${hEsc(i.danach)}</p>`:""}</div>`;
      break;
    case"wort":
      if(of&&text==null)inhalt=`<div class="hd-frage"><p class="h-eyebrow">Ein Wort</p><p class="hd-frage-text">${hEsc(i.f)}</p>
        <div class="hd-eingabe"><input id="wort" maxlength="24" autocomplete="off" placeholder="Dein Wort" enterkeyhint="send"><button class="h-knopf" id="wortLos">Senden</button></div><p class="hd-meldung" id="wortFehl" hidden></p></div>`;
      else inhalt=`<div class="hd-mitte"><div class="hd-ok">${HQ_IC.haken}</div><h1>${text?`„${hEsc(text)}“`:"Fertig"}</h1><p class="hd-leise">${text?"Dein Wort steht jetzt an der Leinwand.":"Schau auf die Leinwand."}</p></div>`;
      break;
    case"impuls":inhalt=`<div class="hd-text"><p class="h-eyebrow">${hEsc(i.titel)} · ${i.nr+1}/${i.von}</p><h2>${hEsc(i.kopf)}</h2>${i.arabisch?`<p class="h-arab hd-arab">${hEsc(i.arabisch)}</p>`:""}${i.zitat?`<blockquote>„${hEsc(i.zitat)}“</blockquote>`:""}${i.quelle?`<p class="h-quelle">${hEsc(i.quelle)}</p>`:""}${wk(i)}<p class="hd-leise">Hör zu, was vorne gesagt wird.</p></div>`;break;
    case"werbinich":case"quiz":{const wbi=art==="werbinich";
      if(i.teil==="bereit"){inhalt=`<div class="hd-mitte hd-bereit"><p class="h-eyebrow">${hEsc(i.titel)} · ${wbi?"Runde":"Frage"} ${i.nr+1} von ${i.von}</p><div class="hd-cd"><i></i><i></i><i></i></div><h1>Mach dich bereit!</h1><p class="hd-leise">${wbi?"Die Hinweise kommen nach und nach. Früh richtig tippen bringt mehr Punkte.":"Schnell und richtig bringt die meisten Punkte."}</p></div>`;fb=false;break}
      if(of&&wahl==null){inhalt=`<div class="hd-frage"><p class="h-eyebrow">${wbi?"Wer bin ich?":"Frage"} ${i.nr+1} von ${i.von}</p>${wbi?`<ol class="hd-hinweise" id="hinweise">${i.hinweise.map((h,n)=>`<li data-n="${n}" hidden>${hEsc(h)}</li>`).join("")}</ol>`:`<p class="hd-frage-text">${hEsc(i.f)}</p>`}
          <div class="hd-zeit"><i id="zeitbalken"></i></div>${antwortKnoepfe(i.a)}</div>`;fb=false}
      else if(of){inhalt=`<div class="hd-mitte">${gewaehlt(i.a,wahl)}<h1>Antwort ist drin!</h1><p class="hd-leise">Warte auf die anderen …</p><div class="hd-zeit klein"><i id="zeitbalken"></i></div></div>`;fb=false}
      else{const ok=s.ok,ohne=wahl==null,r=s.richtig;
        inhalt=`<div class="hd-mitte hd-erg ${ok?"gut":"schlecht"}"><div class="hd-stempel"><span>${ok?"Richtig":ohne?"Zu spät":"Daneben"}</span>${ok?`<b>+${s.letzte}</b><small>Punkte</small>`:`<i>${HQ_IC.kreuz}</i>`}</div>
          ${ok?`${s.serie>=2?`<p class="hd-serie">${s.serie} richtig hintereinander</p>`:""}`:`<p>Richtig war:</p>${r!=null?gewaehlt(i.a,r):""}`}
          ${wbi&&i.wer?`<p class="hd-wer"><b>${hEsc(i.wer.name)}</b> (${hEsc(i.wer.jahre)}): ${hEsc(i.wer.satz)}</p>`:""}${!wbi&&i.info?`<p class="hd-danach">${hEsc(i.info)}</p>`:""}
          <p class="hd-platz">Platz <b>${s.platz}</b> von ${s.anzahl}</p>${wk(i)}</div>`}
      break}
    case"rangliste":inhalt=`<div class="hd-mitte"><p class="h-eyebrow">${hEsc(i.titel||"Zwischenstand")}</p><div class="hd-gross-z lebt">${hZeichen(s.figur||H.zeichen,110)}</div><h1>Platz ${s.platz} von ${s.anzahl}</h1><p class="hd-plus">${s.punkte} Punkte</p></div>`;break;
    case"fragen":inhalt=frageboxHtml(s,i);break;
    case"abschluss":inhalt=`<div class="hd-text hd-mitnehmen"><p class="h-eyebrow">${hEsc(i.kopf||"Zum Mitnehmen")}</p>${i.arabisch?`<p class="h-arab hd-arab">${hEsc(i.arabisch)}</p>`:""}<h2>„${hEsc(i.satz)}“</h2>${i.quelle?`<p class="h-quelle">${hEsc(i.quelle)}</p>`:""}${i.aufgabe?`<p class="hd-aufgabe">${hEsc(i.aufgabe)}</p>`:""}<p class="hd-leise">Mach ein Bildschirmfoto, dann hast du es dabei.</p></div>`;break;
    case"gespraech":inhalt=`<div class="hd-text"><p class="h-eyebrow">${hEsc(i.titel||"Gespräch")}</p><h2>${hEsc(i.frage)}</h2>${i.text?`<p>${hEsc(i.text)}</p>`:""}${i.hilfe?hilfe():""}</div>`;break;
    case"hilfe":inhalt=`<div class="hd-text"><p class="h-eyebrow">Du bist nicht allein</p><h2>Hier bekommst du Hilfe</h2>${hilfe()}</div>`;break;
    default:inhalt=hoeren("Gleich geht es weiter","")}
  const fbKnopf=fb&&!H.fragebox&&art!=="fragen"&&s.phase!=="ende"?`<button class="hd-fb-knopf" id="fbAuf">${HQ_IC.sprech}Anonyme Frage stellen</button>`:"";
  box.className="hd-dabei hd-art-"+(H.fragebox?"fragen":art||s.phase);box.innerHTML=leiste(s)+`<div class="hd-inhalt">${inhalt}</div>`+fbKnopf;
  box.querySelectorAll(".hd-felder .h-feld").forEach(b=>b.onclick=()=>antworten(+b.dataset.k,null));
  const w=$h("#wort");if(w){const send=()=>{const t=w.value.trim();const f=$h("#wortFehl");
      if(t.length<2){f.hidden=false;f.textContent="Schreib mindestens zwei Buchstaben.";return}
      if(!hqTextOk(t)){f.hidden=false;f.textContent="Bitte ein anderes Wort.";return}antworten(null,t)};
    $h("#wortLos").onclick=send;w.addEventListener("keydown",e=>{if(e.key==="Enter")send()})}
  const fa=$h("#fbAuf");if(fa)fa.onclick=()=>{H.fragebox=true;H.schl="";zeichnen()};
  frageboxVerbinden();
  if(!of&&(art==="quiz"||art==="werbinich")&&navigator.vibrate)try{navigator.vibrate(s.ok?[60,40,60]:120)}catch(e){}
  if(art==="werbinich"&&of)hinweise()}

/* Fragenbox: eigene Seite (Baustein "fragen") oder kleines Fenster über allem */
function frageboxHtml(s,i){const eigen=s.art==="fragen"&&!H.fragebox;const genug=s.fragen>=5;
  return `<div class="hd-frage hd-fb"><p class="h-eyebrow">Fragenbox · anonym</p><p class="hd-frage-text">${hEsc(eigen&&i?i.f:"Was möchtest du fragen?")}</p>
    ${genug?`<p class="hd-leise">Du hast schon 5 Fragen gestellt. Danke!</p>`:`<textarea id="fbText" maxlength="240" rows="4" placeholder="Deine Frage. Niemand sieht, von wem sie kommt."></textarea>
    <button class="h-knopf" id="fbLos">Frage abschicken</button>`}
    <p class="hd-meldung" id="fbFehl" hidden></p>${s.fragen?`<p class="hd-leise">${s.fragen} ${s.fragen===1?"Frage":"Fragen"} von dir sind angekommen.</p>`:""}
    ${H.fragebox?`<button class="h-knopf leise" id="fbZu">${HQ_IC.zurueck}Zurück</button>`:""}</div>`}
function frageboxVerbinden(){const z=$h("#fbZu");if(z)z.onclick=()=>{H.fragebox=false;H.schl="";zeichnen()};
  const l=$h("#fbLos");if(!l)return;l.onclick=async()=>{const t=$h("#fbText").value.trim(),f=$h("#fbFehl");
    if(t.length<3){f.hidden=false;f.textContent="Schreib bitte eine ganze Frage.";return}
    if(!hqTextOk(t)){f.hidden=false;f.textContent="Bitte formuliere die Frage anders.";return}
    l.disabled=true;l.textContent="Wird geschickt …";
    try{const r=await hqRpc("runde_frage_stellen",{p_code:H.code,p_id:H.id,p_text:t});
      if(!r.ok){l.disabled=false;l.textContent="Frage abschicken";f.hidden=false;f.textContent=r.grund==="genug"?"Du hast schon 5 Fragen gestellt.":"Das hat nicht geklappt.";return}
      H.s.fragen=(H.s.fragen||0)+1;H.fragebox=false;H.schl="";zeichnen();danke()}
    catch(e){l.disabled=false;l.textContent="Frage abschicken";f.hidden=false;f.textContent="Keine Verbindung."}}}
function danke(){const d=document.createElement("div");d.className="hd-toast";d.innerHTML=HQ_IC.haken+"Frage ist angekommen";document.body.appendChild(d);setTimeout(()=>d.remove(),2600)}

async function antworten(k,t){const s=H.s;if(!s||s.phase!=="offen")return;H.lokal={nr:s.schritt,k,t};H.schl="";zeichnen();
  try{const r=await hqRpc("runde_antworten",{p_code:H.code,p_id:H.id,p_schritt:s.schritt,p_wahl:k,p_text:t});
    if(!r.ok){H.lokal=null;H.schl="";abfragen()}}
  catch(e){setTimeout(()=>antworten(k,t),900)}}
function hinweise(){const s=H.s,i=s&&s.inhalt;const l=$h("#hinweise");if(!l||!i)return;
  const d=(i.dauer||60)*1000,seit=performance.now()-H.start,n=Math.min(i.hinweise.length,1+Math.floor(seit/(d/i.hinweise.length)));
  l.querySelectorAll("li").forEach(li=>{if(+li.dataset.n<n&&li.hidden){li.hidden=false;li.style.animation="h-rein .4s both"}})}
function uhr(){const b=$h("#zeitbalken");if(b&&H.s&&H.s.phase==="offen"){const rest=Math.max(0,H.ende-performance.now());b.style.width=(100*rest/(H.s.dauer*1000||1))+"%";b.classList.toggle("knapp",rest<5000)}
  if(H.s&&H.s.art==="werbinich")hinweise();
  requestAnimationFrame(uhr)}

/* ---------- Start ---------- */
(function(){const c=(url.searchParams.get("c")||"").replace(/\D/g,"");const g=gespeichert();
  if(c)H.code=c;
  if(g&&(!c||g.code===c)){H.code=g.code;H.id=g.id;H.name=g.name;H.zeichen=g.zeichen||H.zeichen;dabei()}
  else{if(g)H.name=g.name||"";if(g&&g.zeichen)H.zeichen=g.zeichen;beitreten()}})();
