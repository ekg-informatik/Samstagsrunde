/* ===== Samstagsrunde: gemeinsame Teile für Leinwand, Handy und Heft (Dezember 2026) =====
   Datenbank: Supabase, eigene Tabellen runde_* (siehe supabase/samstagsrunde.sql).
   Gespeichert werden nur frei gewählte Spitznamen, Antworten und anonyme Fragen; Räume löschen sich nach einem Tag.
   Umzug: DB-Adresse und Schlüssel stehen nur hier. */
const HQ_DB={url:"https://dqopymysowroicfdwwhv.supabase.co",key:"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRxb3B5bXlzb3dyb2ljZmR3d2h2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQyNTk5NzMsImV4cCI6MjEwOTgzNTk3M30.-0X9oc6t_ezyPQLW-t6u6EWM02ETB8crrlHkb1RpJqs"};
async function hqRpc(fn,args){
  const r=await fetch(`${HQ_DB.url}/rest/v1/rpc/${fn}`,{method:"POST",cache:"no-store",
    headers:{"Content-Type":"application/json",apikey:HQ_DB.key,Authorization:"Bearer "+HQ_DB.key},body:JSON.stringify(args)});
  if(!r.ok)throw new Error(fn+" "+r.status);
  return r.json();
}
const $h=s=>document.querySelector(s);
const hEsc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- Abende: jede Datei in abende/ ruft abend({...}) auf ---------- */
const HQ_ABENDE=[];
function abend(a){HQ_ABENDE.push(a)}
function hqAbendeLaden(basis){
  return Promise.all((window.HQ_LISTE||[]).map(n=>new Promise(ok=>{const s=document.createElement("script");s.src=basis+"abende/"+n+".js";s.onload=s.onerror=ok;document.head.appendChild(s)})))
    .then(()=>HQ_ABENDE.sort((a,b)=>(window.HQ_LISTE.indexOf(a.id)-window.HQ_LISTE.indexOf(b.id))));
}

/* ---------- Antwortfelder: vier Farben mit Buchstaben ---------- */
const HQ_FELD=[
  {b:"A",c:"#e2b04a",t:"#1b1406"},
  {b:"B",c:"#2a9d8f",t:"#fff"},
  {b:"C",c:"#c8553d",t:"#fff"},
  {b:"D",c:"#5866c9",t:"#fff"},
  {b:"E",c:"#8a6bb8",t:"#fff"},
  {b:"F",c:"#6f8f4e",t:"#fff"}
];

/* ---------- Zeichen zum Aussuchen (statt Figuren), eigene Zeichnungen ---------- */
const HQ_ZEICHEN=[
  {n:"Stern",c:"#e2b04a",svg:'<path d="M20 5l4.4 6.2 7.6-1.4-1.4 7.6L36 22l-6.2 4.4 1.4 7.6-7.6-1.4L20 39l-4.4-6.2-7.6 1.4 1.4-7.6L4 22l6.2-4.4-1.4-7.6 7.6 1.4z" transform="translate(0 -2)"/>'},
  {n:"Mond",c:"#5866c9",svg:'<path d="M25 6a14 14 0 1 0 9 24.5A11.5 11.5 0 0 1 25 6z"/>'},
  {n:"Laterne",c:"#c8553d",svg:'<path d="M17 6h6v3h-6z"/><path d="M14 11h12l3 6v11l-3 5H14l-3-5V17z"/><path d="M15 35h10v3H15z"/><path d="M20 16c2.5 3 2.5 6.5 0 9-2.5-2.5-2.5-6 0-9z" fill="currentColor"/>'},
  {n:"Palme",c:"#2a9d8f",svg:'<path d="M19 18h3l1 19h-5z"/><path d="M20 18C15 10 8 10 5 14c5-1 10 0 15 4zM21 18c5-8 12-8 15-4-5-1-10 0-15 4zM20 17c-2-7-8-11-13-10 5 2 9 5 13 10zM21 17c2-7 8-11 13-10-5 2-9 5-13 10z"/>'},
  {n:"Kuppel",c:"#d98a3a",svg:'<path d="M20 4l1.5 4h-3z"/><path d="M8 24c0-8 5.4-13 12-15 6.6 2 12 7 12 15z"/><path d="M6 25h28v4H6zM9 30h22v7H9z"/><path d="M18 31h4v6h-4z" fill="currentColor"/>'},
  {n:"Bogen",c:"#8a6bb8",svg:'<path d="M7 37V18C7 10 13 5 20 3c7 2 13 7 13 15v19h-6V19c0-4-3-7-7-9-4 2-7 5-7 9v18z"/>'},
  {n:"Feder",c:"#6f8f4e",svg:'<path d="M33 5C19 7 11 16 9 30l4-3c1-6 5-11 10-14-4 4-7 9-8 14 9-2 16-10 18-22z"/><path d="M8 31l-2 5" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none"/>'},
  {n:"Buch",c:"#3d7cc9",svg:'<path d="M5 10c5-2 10-2 14 1v24c-4-3-9-3-14-1z"/><path d="M35 10c-5-2-10-2-14 1v24c4-3 9-3 14-1z"/>'},
  {n:"Berg",c:"#7a8a99",svg:'<path d="M3 34L15 12l6 10 4-6 12 18z"/><path d="M15 12l3.5 6.4-3.5-1.6-3.5 1.6z" fill="currentColor"/>'},
  {n:"Welle",c:"#2f8fb5",svg:'<path d="M4 17c4-4 8-4 12 0s8 4 12 0 6-3 8-1v5c-2-2-4-2-8 1s-8 4-12 0-8-4-12 0z"/><path d="M4 27c4-4 8-4 12 0s8 4 12 0 6-3 8-1v5c-2-2-4-2-8 1s-8 4-12 0-8-4-12 0z"/>'},
  {n:"Rose",c:"#c4547a",svg:'<circle cx="20" cy="15" r="9"/><path d="M19 23h2v15h-2z"/><path d="M20 31c-4-4-9-4-11-2 3 1 7 2 11 2zM20 28c4-4 9-4 11-2-3 1-7 2-11 2z"/><path d="M20 10c3 1 4 4 2 6-2 1-4 0-4-2" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>'},
  {n:"Sonne",c:"#e08a2e",svg:'<circle cx="20" cy="20" r="8"/><path d="M20 3v6M20 31v6M3 20h6M31 20h6M8 8l4 4M28 28l4 4M32 8l-4 4M12 28l-4 4" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>'}
];
function hZeichen(n,px=48){const z=HQ_ZEICHEN.find(x=>x.n===n)||HQ_ZEICHEN[0];
  return `<svg class="h-zeichen" viewBox="0 0 48 48" width="${px}" height="${px}" aria-label="${z.n}" role="img"><circle cx="24" cy="24" r="23" fill="${z.c}"/><g transform="translate(4 4)" fill="#fff" color="${z.c}">${z.svg}</g></svg>`}

/* ---------- Symbole (keine Emojis) ---------- */
const S='viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
const HQ_IC={
  haken:`<svg ${S} stroke-width="3.2"><path d="M4.5 12.5 10 18 20 6.5"/></svg>`,
  kreuz:`<svg ${S} stroke-width="3.2"><path d="M6 6l12 12M18 6 6 18"/></svg>`,
  uhr:`<svg ${S} stroke-width="2.2"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>`,
  person:'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"/></svg>',
  weiter:`<svg ${S} stroke-width="2.6"><path d="M5 12h13M13 6l6 6-6 6"/></svg>`,
  zurueck:`<svg ${S} stroke-width="2.6"><path d="M19 12H6M11 6l-6 6 6 6"/></svg>`,
  voll:`<svg ${S} stroke-width="2.4"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>`,
  ton:`<svg ${S} stroke-width="2.2"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>`,
  stumm:`<svg ${S} stroke-width="2.2"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>`,
  sprech:`<svg ${S} stroke-width="2.2"><path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M9 10.5h.01M12 10.5h.01M15 10.5h.01" stroke-width="3"/></svg>`,
  sonne:`<svg ${S} stroke-width="2.2"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/></svg>`,
  mond:`<svg ${S} stroke-width="2.2"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/></svg>`,
  druck:`<svg ${S} stroke-width="2.2"><path d="M7 9V3h10v6M7 17H4v-7h16v7h-3"/><path d="M7 14h10v7H7z"/></svg>`,
  kopie:`<svg ${S} stroke-width="2.2"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>`,
  aus:`<svg ${S} stroke-width="2.2"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c5 0 9 4.5 10 7-.4 1-1.3 2.4-2.6 3.7M6.6 6.6C4.4 8 2.8 10.2 2 12c1 2.5 5 7 10 7 1.8 0 3.4-.5 4.8-1.3"/></svg>`,
  herz:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-8-5.2-8-11.2A4.8 4.8 0 0 1 12 6.4a4.8 4.8 0 0 1 8 3.4C20 15.8 12 21 12 21z"/></svg>',
  telefon:`<svg ${S} stroke-width="2.2"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>`,
  buch:`<svg ${S} stroke-width="2.2"><path d="M3 5c3-1.5 6-1.5 9 .5v14c-3-2-6-2-9-.5zM21 5c-3-1.5-6-1.5-9 .5v14c3-2 6-2 9-.5z"/></svg>`,
  krone:'<svg viewBox="0 0 60 40"><path d="M4 36 8 10 20 22 30 4 40 22 52 10 56 36z" fill="#e2b04a" stroke="#1b1406" stroke-width="3" stroke-linejoin="round"/><circle cx="30" cy="27" r="4" fill="#c8553d" stroke="#1b1406" stroke-width="2"/></svg>'
};
/* Logo: achtzackiger Stern aus zwei Quadraten */
const HQ_LOGO='<svg class="h-logo" viewBox="0 0 40 40" aria-hidden="true"><rect x="9" y="9" width="22" height="22" rx="2" fill="none" stroke="currentColor" stroke-width="3"/><rect x="9" y="9" width="22" height="22" rx="2" fill="none" stroke="currentColor" stroke-width="3" transform="rotate(45 20 20)"/><circle cx="20" cy="20" r="4" fill="currentColor"/></svg>';

/* ---------- Spitznamen und freie Texte: kurze Sperrliste, den Rest blendet die Moderation aus ---------- */
const HQ_SPERRE=["arsch","fick","fuck","hure","hurensohn","nazi","hitler","wichser","spast","behindert","schlampe","penis","vagina","sex","nutte","bitch","schwuchtel","fotze","kacke","scheiß","scheiss","missgeburt","porno","orospu","siktir","amk","amina","kahpe","pic","yarrak","sharmuta","kuffar","kafir","terror"];
function hqTextOk(n){const s=String(n).toLowerCase().normalize("NFKD").replace(/[^a-zäöüß0-9 ]/g,"");
  const w=s.split(/\s+/);return !HQ_SPERRE.some(x=>x.length<4?w.includes(x)||s.replace(/ /g,"")===x:s.replace(/ /g,"").includes(x))}

/* ---------- Töne: nur kurze Klänge, keine Musik; standardmäßig aus ---------- */
const Ton={ac:null,an:localStorage.getItem("runde-ton")==="an",
  init(){if(this.ac)return;try{this.ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}},
  setzen(an){this.an=an;localStorage.setItem("runde-ton",an?"an":"aus");if(an){this.init();this.ac&&this.ac.resume()}},
  t(f,w,d=.2,typ="sine",v=.08){if(!this.an)return;this.init();if(!this.ac)return;const o=this.ac.createOscillator(),g=this.ac.createGain();
    o.type=typ;o.frequency.value=f;g.gain.setValueAtTime(.0001,w);g.gain.exponentialRampToValueAtTime(v,w+.015);g.gain.exponentialRampToValueAtTime(.0001,w+d);
    o.connect(g).connect(this.ac.destination);o.start(w);o.stop(w+d+.05)},
  jetzt(){this.init();return this.ac?this.ac.currentTime:0},
  plopp(){const w=this.jetzt();this.t(660,w,.1);this.t(990,w+.06,.12,"sine",.05)},
  tick(){this.t(1200,this.jetzt(),.05,"triangle",.04)},
  gong(){const w=this.jetzt();[220,277,330,440].forEach((f,i)=>this.t(f,w+i*.02,1.4,"sine",.07-i*.012))},
  richtig(){const w=this.jetzt();[523,659,784].forEach((f,i)=>this.t(f,w+i*.09,.4,"triangle",.08))}
};

/* ---------- QR-Code als SVG (qrcode.js, MIT, Kazuhiko Arase) ---------- */
function hqQr(text){const q=qrcode(0,"M");q.addData(text);q.make();const n=q.getModuleCount();let p="";
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))p+=`M${x} ${y}h1v1h-1z`;
  return `<svg viewBox="-2 -2 ${n+4} ${n+4}" shape-rendering="crispEdges" role="img" aria-label="QR-Code zum Mitmachen"><rect x="-2" y="-2" width="${n+4}" height="${n+4}" fill="#fff"/><path d="${p}" fill="#10202b"/></svg>`}
