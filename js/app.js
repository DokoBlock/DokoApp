/* Doppelkopf Block – App (Stand: aus dem Prototyp übernommen, ohne Datenbank) */
const APP_VERSION='1.32',APP_DATE='25.12.2026';   // bei jeder neuen Version anpassen (und VERSION in sw.js)
/* Farbschema (pro Gerät): Schlüssel, Name, Verlauf links, Verlauf rechts */
const FARBEN=[['br','Blau','#1f4fa0','#c0c0c0'],['ho','Violett','#9966cc','#c0c0c0'],['oh','Orange','#e5791e','#c0c0c0'],['rb','Rot','#c8102e','#c0c0c0'],['gruen','Grün','#228b22','#c0c0c0'],['gelb','Gelb','#f2c200','#c0c0c0']];
function farbe(){let k='br';try{k=localStorage.getItem('doko-farbe')||'br'}catch(e){}return FARBEN.some(f=>f[0]===k)?k:'br'}
function setzeFarbe(k){document.documentElement.dataset.farbe=k;try{localStorage.setItem('doko-farbe',k)}catch(e){}
  const f=FARBEN.find(x=>x[0]===k),m=document.querySelector('meta[name=theme-color]');if(f&&m)m.content=f[2]}
function rand(){try{return localStorage.getItem('doko-rand')!=='aus'}catch(e){return true}}
function kopf(){let k='farbe';try{k=localStorage.getItem('doko-kopf')||'farbe'}catch(e){}return k==='grau'?'grau':'farbe'}
const TOENE=[['kraeftig','Kräftig'],['mittel','Mittel'],['blass','Blass']];
function ton(){let t='kraeftig';try{t=localStorage.getItem('doko-ton')||'kraeftig'}catch(e){}return TOENE.some(x=>x[0]===t)?t:'kraeftig'}
function setzeTon(t){document.documentElement.dataset.ton=t;try{localStorage.setItem('doko-ton',t)}catch(e){}}
function setzeKopf(k){document.documentElement.dataset.kopf=k;try{localStorage.setItem('doko-kopf',k)}catch(e){}}
function setzeRand(an){document.documentElement.dataset.rand=an?'an':'aus';try{localStorage.setItem('doko-rand',an?'an':'aus')}catch(e){}}
const GROESSEN=[['klein','Klein'],['mittel','Mittel'],['gross','Groß']];
function groesse(){let g='mittel';try{g=localStorage.getItem('doko-schrift')||'mittel'}catch(e){}return GROESSEN.some(x=>x[0]===g)?g:'mittel'}
function setzeGroesse(g){document.documentElement.dataset.schrift=g;try{localStorage.setItem('doko-schrift',g)}catch(e){}}
setzeFarbe(farbe());setzeRand(rand());setzeKopf(kopf());setzeTon(ton());
/* Kleine Bildschirme (Handys bis 600 px Breite): kompakte Spiel-Eingabe */
{const mq=matchMedia('(max-width:600px)');const k=()=>{document.documentElement.dataset.klein=mq.matches?'1':'0'};k();mq.addEventListener('change',k)}
setzeGroesse(groesse());
function sbw(){document.documentElement.style.setProperty('--sbw',Math.max(0,innerWidth-document.documentElement.clientWidth)+'px')}
addEventListener('resize',sbw);new ResizeObserver(sbw).observe(document.body);
{
const KEY='doko-app-v1',KDIR='doko-dir',KSES='doko-session';
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const store=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let SES=load(KSES,null);                 // angemeldeter Nutzer {uid,name,groups,admin}
let D=load(KDIR,{users:[],groups:{}});   // Nutzer und Gruppen (zwischengespeichert, damit es offline geht)
let CLOUD=null;                          // Datenbank-Baustein (js/cloud.js), sobald geladen
/* Darstellung im Nutzerprofil: gilt auf allen Geräten. Ohne Internet bleibt sie hier gespeichert und wird beim nächsten Mal übertragen. */
const KDOFFEN='doko-darst-offen';let darstT=null;
function darst(){return {farbe:farbe(),rand:rand()?'an':'aus',kopf:kopf(),schrift:groesse(),ton:ton()}}
function wendeDarstAn(d){if(!d||typeof d!=='object')return;
  if(FARBEN.some(f=>f[0]===d.farbe))setzeFarbe(d.farbe);if(d.rand==='an'||d.rand==='aus')setzeRand(d.rand==='an');
  if(d.kopf==='farbe'||d.kopf==='grau')setzeKopf(d.kopf);if(GROESSEN.some(g=>g[0]===d.schrift))setzeGroesse(d.schrift);if(TOENE.some(x=>x[0]===d.ton))setzeTon(d.ton)}
function darstSenden(){try{localStorage.setItem(KDOFFEN,'1')}catch(e){}clearTimeout(darstT);
  darstT=setTimeout(()=>{if(!CLOUD||!SES||!CLOUD.saveDarstellung)return;CLOUD.saveDarstellung(darst()).then(()=>{try{localStorage.removeItem(KDOFFEN)}catch(e){}}).catch(()=>{})},700)}
function aktivMelden(){try{const t=+localStorage.getItem('doko-aktiv')||0;if(Date.now()-t<30*60*1000)return}catch(e){}
  if(CLOUD&&SES&&CLOUD.meldeAktiv)CLOUD.meldeAktiv().then(()=>{try{localStorage.setItem('doko-aktiv',String(Date.now()))}catch(e){}}).catch(()=>{})}
function profilAnmelden(me){if(me)setTimeout(aktivMelden,0);const d=me&&me.darstellung;const ses=me&&{uid:me.uid,name:me.name,groups:me.groups,admin:me.admin};let offen=false;try{offen=localStorage.getItem(KDOFFEN)==='1'}catch(e){}
  if(d&&!offen)wendeDarstAn(d);else if(me)setTimeout(darstSenden,0);return ses}
const F={win:'Gewinner',lose:'Verlierer',ansRe:'Ansage Re',ansKo:'Ansage Kontra',hochzeit:'Hochzeit',braut:'Bräute',reicher:'Reicher',armut:'Armut',karl:'Karlchen',karlX:'Karlchen verhindert',fuchs:'Fuchs',fuchsX:'Fuchs verloren',dk:'Doppelkopf',schwein:'Schweine'};
const FX={vergeben:'vergeben',armutNA:'Armut nicht angenommen',geschmissen:'geschmissen',verworfen:'verworfen'};
const FILTERS={'':'– kein Filter –',ansage:'Ansage',armut:'Armut',bock:'Bockspiele',braut:'Braut',dk:'Doppelkopf',fuchs:'Fuchs gefangen',fuchsX:'Fuchs verloren',hochzeit:'Hochzeit',karl:'Karlchen',karlX:'Karlchen verhindert',kontra:'Kontrasiege',reicher:'Reicher',schwein:'Schweine',solo:'Solospiele',zwei:'Zweistellig'};
const ic={groups:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 3 6"/></svg>',user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',imp:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M7 9l5-5 5 5M5 19h14"/></svg>',pulse:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg>',hist:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 7v5l3 2"/></svg>',key:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/></svg>',logout:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/></svg>',dl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 19h14"/></svg>',cloudup:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.5A4 4 0 0 1 17 18M12 12v7M9 15l3-3 3 3"/></svg>',palette:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 0 0 0 18c1.1 0 1.5-.8 1.5-1.5 0-.9-.6-1.3-.6-2.2 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.7-4-8.5-9-8.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/></svg>',bubble:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-8 8H7l-4 3v-6.5A8 8 0 1 1 21 12z"/></svg>',chair:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3v9M17 3v9M7 6h10M5 12h14v3H5zM6 15v6M18 15v6"/></svg>',lockc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',locko:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/></svg>',door:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h8M14 3l5 2v14l-5 2zM11 12h.01"/></svg>',trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',menu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>'};
const cards='<svg viewBox="0 0 196 196" role="img" aria-label="Zwei Kreuz-Damen"><defs><g id="kc"><circle cx="0" cy="-4.4" r="4.2"/><circle cx="-4.5" cy="1.7" r="4.2"/><circle cx="4.5" cy="1.7" r="4.2"/><path d="M-1.5 1L-3.8 9H3.8L1.5 1Z"/></g><clipPath id="qf"><rect x="17" y="9" width="66" height="122" rx="3"/></clipPath><g id="qn"><rect x="17" y="9" width="66" height="122" fill="#fbf5e9"/><path d="M33 52C27 64 27 88 22 100L30 100C33 84 35 66 41 56Z" fill="#fff" opacity=".9"/><path d="M67 52C73 64 73 88 78 100L70 100C67 84 65 66 59 56Z" fill="#fff" opacity=".9"/><path d="M12 131C14 106 29 93 50 93C71 93 86 106 88 131Z" fill="#c8102e"/><path d="M12 131C14 106 29 93 50 93C71 93 86 106 88 131" fill="none" stroke="#8e0c21" stroke-width="1"/><path d="M41 97H59L54 131H46Z" fill="#e2b33c" stroke="#9c7a17" stroke-width=".7"/><g transform="translate(50 112) scale(.55)" fill="#14201a"><use href="#kc"/></g><circle cx="50" cy="123" r="1.4" fill="#c8102e"/><circle cx="50" cy="102" r="1.4" fill="#c8102e"/><path d="M24 98Q30 105 36 99Q43 106 50 100Q57 106 64 99Q70 105 76 98L71 92Q50 86 29 92Z" fill="#fff" stroke="#d8cdb8" stroke-width=".7"/><path d="M45 76H55V92Q50 95 45 92Z" fill="#f2d2b6"/><path d="M43 87Q50 94 57 87" fill="none" stroke="#d4a72c" stroke-width="1.6"/><circle cx="50" cy="91.5" r="1.9" fill="#c8102e" stroke="#d4a72c" stroke-width=".8"/><circle cx="37.5" cy="69" r="6.2" fill="#4a2a1a"/><circle cx="62.5" cy="69" r="6.2" fill="#4a2a1a"/><path d="M34 67Q37.5 64 41 68M59 68Q62.5 64 66 67" fill="none" stroke="#7a4a2c" stroke-width="1"/><ellipse cx="50" cy="66" rx="10.5" ry="12.5" fill="#f2d2b6"/><path d="M39 64C38 50 62 50 61 64C60 58 56 54 50 54C44 54 40 58 39 64Z" fill="#4a2a1a"/><path d="M43.6 62.2Q45.5 61 47.4 62.2M52.6 62.2Q54.5 61 56.4 62.2" fill="none" stroke="#4a2a1a" stroke-width=".8"/><ellipse cx="45.5" cy="65.3" rx="1.7" ry="1.1" fill="#24406e"/><ellipse cx="54.5" cy="65.3" rx="1.7" ry="1.1" fill="#24406e"/><path d="M50 66.5Q48.8 70.5 51 71" fill="none" stroke="#c4937a" stroke-width=".8"/><circle cx="44" cy="70.5" r="2.2" fill="#e8a29a" opacity=".55"/><circle cx="56" cy="70.5" r="2.2" fill="#e8a29a" opacity=".55"/><path d="M47 74Q50 76.2 53 74Q50 72.8 47 74Z" fill="#c8102e"/><path d="M38 53L39.5 40L45 47L50 36L55 47L60.5 40L62 53Z" fill="#e2b33c" stroke="#9c7a17" stroke-width=".8"/><rect x="38" y="49.5" width="24" height="4" rx="1" fill="#d4a72c" stroke="#9c7a17" stroke-width=".6"/><circle cx="39.5" cy="40" r="1.5" fill="#f3d36b"/><circle cx="50" cy="36" r="1.7" fill="#f3d36b"/><circle cx="60.5" cy="40" r="1.5" fill="#f3d36b"/><circle cx="50" cy="45" r="1.7" fill="#c8102e"/><circle cx="44" cy="51.5" r="1.1" fill="#1f4fa0"/><circle cx="50" cy="51.5" r="1.1" fill="#c8102e"/><circle cx="56" cy="51.5" r="1.1" fill="#1f4fa0"/><path d="M33 110L38 82" stroke="#2e7d32" stroke-width="1.4"/><path d="M35.5 96Q30 92 29 96Q32 99 35.5 96Z" fill="#3c9a43"/><path d="M36.6 90Q42 87 43 90Q40 93 36.6 90Z" fill="#3c9a43"/><circle cx="38.4" cy="79.2" r="4.6" fill="#c8102e"/><path d="M38.4 77.4a1.8 1.8 0 1 1-1.8 1.8a3.2 3.2 0 1 0 3.2-3.2" fill="none" stroke="#8e0c21" stroke-width=".8"/><ellipse cx="32" cy="110" rx="5" ry="3.6" fill="#f2d2b6" transform="rotate(-25 32 110)"/><path d="M22 118Q26 108 32 110" fill="none" stroke="#f6e6c8" stroke-width="4"/></g><g id="cd"><rect x="0" y="0" width="100" height="140" rx="8" fill="#fff" stroke="#0a3628" stroke-width="1.2"/><g clip-path="url(#qf)"><rect x="17" y="9" width="66" height="122" fill="#fbf5e9"/><use href="#qn" transform="translate(50 131) scale(1.14) translate(-50 -131)"/></g><rect x="17" y="9" width="66" height="122" rx="3" fill="none" stroke="#14201a" stroke-width=".7"/><text x="3.6" y="22" font-size="16" font-weight="700" fill="#14201a" font-family="Georgia,serif">D</text><g transform="translate(9 32) scale(.62)" fill="#14201a"><use href="#kc"/></g><g transform="rotate(180 50 70)"><text x="3.6" y="22" font-size="16" font-weight="700" fill="#14201a" font-family="Georgia,serif">D</text><g transform="translate(9 32) scale(.62)" fill="#14201a"><use href="#kc"/></g></g></g></defs><g transform="translate(26 34) rotate(-13 50 70)"><rect x="4" y="5" width="100" height="140" rx="8" fill="#000" opacity=".22"/><use href="#cd"/></g><g transform="translate(76 24) rotate(9 50 70)"><rect x="4" y="5" width="100" height="140" rx="8" fill="#000" opacity=".25"/><use href="#cd"/></g></svg>';

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const uid=()=>Math.random().toString(36).slice(2,10);
const emptyF=()=>{const o={};for(const k in F)o[k]=[];for(const k in FX)o[k]=[];return o};
const G=(v,bock,reWon,f,extra={})=>Object.assign({id:uid(),value:v,bock,reWon,failed:false,fields:Object.assign(emptyF(),f)},extra);


let S=load(KEY,null);
if(!S||!Array.isArray(S.blocks))S={blocks:[]};
const members=g=>D.users.filter(u=>u.groups.includes(g)).map(u=>u.name);
const myGroups=()=>SES?(SES.admin?Object.keys(D.groups):SES.groups.filter(g=>g in D.groups||!Object.keys(D.groups).length)):[];
const UF0=()=>({name:'',groups:[],edit:null,admin:false,pw:'',pw2:''});
S.blocks.forEach(b=>b.games.forEach(g=>{const a=(g.fields&&g.fields.armutAbg)||[];g.fields=Object.assign(emptyF(),g.fields);a.forEach(n=>{if(!g.fields.armutNA.includes(n))g.fields.armutNA.push(n)});delete g.fields.armutAbg}));
const showEuro=b=>!!(D.groups[b.group]&&D.groups[b.group].euro);
const val=id=>{const e=document.getElementById(id);return e?e.value.trim():''};
const msgs=()=>`${V.err?`<p class="err">${esc(V.err)}</p>`:''}${V.ok?`<p class="ok">${esc(V.ok)}</p>`:''}`;
let V={view:SES?'home':'login'};
/* Gerätespeicher für die Blöcke: IndexedDB (viel Platz). Fällt sie aus, dient localStorage als Notlösung. */
const IDB={db:null,
  open(){return new Promise((res,rej)=>{const r=indexedDB.open('doko-block',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(this.db=r.result);r.onerror=()=>rej(r.error)})},
  get(k){return new Promise((res,rej)=>{const q=this.db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})},
  put(k,v){return new Promise((res,rej)=>{const t=this.db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})}};
let useIDB=false;
function normalize(st){st.blocks.forEach(b=>b.games.forEach(g=>{const a=(g.fields&&g.fields.armutAbg)||[];g.fields=Object.assign(emptyF(),g.fields);a.forEach(n=>{if(!g.fields.armutNA.includes(n))g.fields.armutNA.push(n)});delete g.fields.armutAbg}));return st}
const save=()=>{if(!useIDB){store(KEY,S);return}
  IDB.put('state',S).catch(e=>{V.err='Speichern auf dem Gerät hat nicht geklappt: '+((e&&e.message)||e);render()})};
async function bootStorage(){
  try{await IDB.open();let st=await IDB.get('state');
    if(!st){const ls=load(KEY,null);if(ls&&Array.isArray(ls.blocks)){st=ls;await IDB.put('state',st)}}
    useIDB=true;if(st&&Array.isArray(st.blocks)){S=normalize(st);try{localStorage.removeItem(KEY)}catch(e){}}
    render()}
  catch(e){useIDB=false}}
const blk=()=>S.blocks.find(b=>b.id===V.bid);
const title=b=>b.group+' '+b.date+(b.suffix?' '+b.suffix:'');
/* ---------- Altes Format (Cloudant-Export) <-> App ---------- */
const str=v=>v==null?'':String(v);
const arr=v=>(Array.isArray(v)?v.flat(Infinity):(v?[v]:[])).filter(Boolean).map(String);
const one=a=>a&&a.length?a[0]:'';
/* Neueste Blöcke zuerst: nach dem Datum des Blocks (dann T1/T2, dann Uhrzeit) absteigend */
const neuZuerst=(list,dt,sf,iso)=>[...list].sort((a,b)=>(dt(b)+'|'+(sf(b)||'')+'|'+(iso(b)||'')).localeCompare(dt(a)+'|'+(sf(a)||'')+'|'+(iso(a)||'')));
function localDate(iso){const d=new Date(iso);return isNaN(d)?today():d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
/* Zusätzliche Spende je Spieler: nur ganze Euro ≥ 0 (höchstens 999), nur für Spieler des Blocks */
function spendeAus(x,spieler){const r={};if(!x||typeof x!=='object'||Array.isArray(x))return r;const P=(Array.isArray(spieler)?spieler:[]).map(String);
  for(const k of Object.keys(x)){const v=Math.floor(+x[k]);if(P.includes(k)&&v>0&&v<1000)r[k]=v}return r}
/* Kurze Prüfsumme des Blockinhalts: b.hoch = Prüfsumme beim letzten Hoch- bzw. Herunterladen */
let abgeglichen=false;
async function abgleich(){if(abgeglichen||!CLOUD||!SES)return;const offen=S.blocks.filter(b=>b.closed&&b.oldId&&!b.hoch);if(!offen.length)return;abgeglichen=true;
  try{const L=await CLOUD.listBlocks(SES),m=new Map(L.map(x=>[x.id,x.fp]));let n=0;
    for(const b of offen){const fp=m.get(b.oldId);if(fp&&fp===await fingerprint(toOld(b))){b.hoch=sig(b);n++}}
    if(n){save();if(V.view==='local')render()}}catch(e){abgeglichen=false}}
function sig(b){const o=toOld(b);delete o._id;const t=canon(o);let h=5381;for(let i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))|0;return (h>>>0).toString(36)+'.'+t.length}
const zustand=b=>!b.closed?'offen':b.hoch&&b.hoch===sig(b)?'oben':'lokal';
const STAT={offen:['✎','nicht abgeschlossen'],lokal:['🔒','abgeschlossen, nicht hochgeladen'],oben:['☁','abgeschlossen und hochgeladen']};
const extra=(b,n)=>(b.spende&&b.spende[n])||0;
function fromOld(o){
  return {id:uid(),oldId:o._id||'',datum:o.datum||'',group:str(o.team),date:localDate(o.datum),suffix:str(o.suffix),players:(Array.isArray(o.spieler)?o.spieler:[]).map(String),comment:str(o.comment),closed:!!o.locked,geber:o.geber||undefined,spende:spendeAus(o.spende,o.spieler),
    games:(o.spiele||[]).map(x=>({id:uid(),value:+x.punkte||0,bock:!!x.bock,reWon:x.partei!=='kontra',failed:!!x.nogame,cause:str(x.nogame_user),
      fields:Object.assign(emptyF(),{win:arr(x.gewinner),lose:arr(x.verlierer),ansRe:arr(x.re),ansKo:arr(x.kontra),hochzeit:arr(x.hochzeit),braut:arr(x.braut),
        reicher:arr(x.reicher),armut:arr(x.armut),karl:arr(x.karlchen),karlX:arr(x.nokarlchen),fuchs:arr(x.fuchs),fuchsX:arr(x.nofuchs),dk:arr(x.doppelkopf),schwein:arr(x.schweine),
        vergeben:arr(x.vergeben),armutNA:arr(x.abgelehnt),geschmissen:arr(x.geschmissen),verworfen:arr(x.verworfen)})}))};
}
function toOld(b){const F_=k=>k;
  const o={datum:b.datum||new Date(b.date+'T18:00:00').toISOString(),locked:!!b.closed,spiele:b.games.map((g,i)=>{const f=g.fields;
    const cause=g.failed?(g.cause||Object.keys(FX).flatMap(k=>f[k])[0]||''):'';
    const x={abgelehnt:one(f.armutNA),bock:!!g.bock,braut:f.braut.slice(),doppelkopf:f.dk.slice(),fuchs:f.fuchs.slice(),geschmissen:one(f.geschmissen),
      gewinner:f.win.slice(),no:i,nofuchs:f.fuchsX.slice(),nogame:!!g.failed,nogame_user:cause,partei:g.reWon?'re':'kontra',punkte:g.value,
      vergeben:one(f.vergeben),verlierer:f.lose.slice(),verworfen:one(f.verworfen)};
    const opt={hochzeit:f.hochzeit,re:f.ansRe,kontra:f.ansKo,karlchen:f.karl,nokarlchen:f.karlX,armut:f.armut,reicher:f.reicher,schweine:f.schwein};
    for(const k in opt)if(opt[k].length)x[k]=one(opt[k]);return x}),
    spieler:b.players.slice(),suffix:b.suffix||'',team:b.group};
  if(b.oldId)o._id=b.oldId;if(b.comment)o.comment=b.comment;if(b.geber&&Object.keys(b.geber).length)o.geber=b.geber;const sp=spendeAus(b.spende,b.players);if(Object.keys(sp).length)o.spende=sp;return o}

/* ---------- Rechenlogik ---------- */
function pts(g){
  const o={};const W=g.fields.win,L=g.fields.lose;
  if(g.failed||!W.length||!L.length)return o;
  const maj=Math.max(W.length,L.length);
  W.forEach(n=>o[n]=g.value*maj/W.length);
  L.forEach(n=>o[n]=-(g.value*maj/L.length));
  return o;
}
const inGame=(g,n)=>g.fields.win.includes(n)||g.fields.lose.includes(n);
const isSolo=g=>!g.failed&&(g.fields.win.length===1||g.fields.lose.length===1)&&g.fields.win.length+g.fields.lose.length>=4;
const isRe=(g,n)=>g.reWon?g.fields.win.includes(n):g.fields.lose.includes(n);
const euro=t=>t<0?Math.ceil(-t/10):0;
function totals(b){const t={};b.players.forEach(n=>t[n]=0);b.games.forEach(g=>{const p=pts(g);for(const n in p)t[n]=(t[n]||0)+p[n]});return t}
function match(g,f){const x=g.fields;switch(f){
  case 'kontra':return !g.failed&&!g.reWon&&x.win.length>0;
  case 'hochzeit':return x.hochzeit.length>0;case 'armut':return x.armut.length>0;
  case 'schwein':return x.schwein.length>0;case 'karl':return x.karl.length>0;case 'karlX':return x.karlX.length>0;
  case 'braut':return x.braut.length>0;case 'reicher':return x.reicher.length>0;case 'fuchsX':return x.fuchsX.length>0;
  case 'solo':return isSolo(g);case 'dk':return x.dk.length>0;case 'fuchs':return x.fuchs.length>0;
  case 'zwei':return g.value>=10;case 'bock':return g.bock;case 'ansage':return x.ansRe.length+x.ansKo.length>0;}return false}

function wer(g,f){const x=g.fields;if(!match(g,f))return [];switch(f){
  case 'ansage':return [...x.ansRe,...x.ansKo];case 'armut':return x.armut;case 'hochzeit':return x.hochzeit;
  case 'dk':return x.dk;case 'fuchs':return x.fuchs;case 'karl':return x.karl;case 'schwein':return x.schwein;
  case 'braut':return x.braut;case 'reicher':return x.reicher;case 'fuchsX':return x.fuchsX;case 'karlX':return x.karlX;
  case 'solo':return x.win.length===1?x.win:x.lose;
  case 'kontra':case 'bock':case 'zwei':return x.win;}return []}

/* ---------- Kopfzeile ---------- */
function head(t,left,right){document.getElementById('hd').innerHTML=(left||'')+'<h1>'+esc(t)+'</h1>'+(right||'')}
const bBack=a=>`<button class="ib" data-a="${a}" aria-label="Zurück">${ic.back}</button>`;

/* ---------- Hauptmenü ---------- */
function home(){
  head('Doppelkopf Block','',`<button class="ib" data-a="menuHome" aria-label="Menü">${ic.menu}</button>`);
  return `<div class="login"><h1>Mobiler Doppelkopf-Block</h1><div class="lrow"><div><p>Angemeldet als: <b>${esc(SES.name)}</b>${SES.admin?' (Admin)':''}</p><p>Gruppen: ${myGroups().map(esc).join(', ')||'–'}</p></div></div></div>
  <div class="tiles"><button class="btn pri" data-a="newBlock">Neuen Spielblock anlegen</button><button class="btn pri" data-a="toLocal">Spielblock öffnen</button><button class="btn" data-a="import">Spielblock aus Datei laden</button><button class="btn" data-a="dbLoad">Spielblock aus DB laden</button></div>
  ${msgs()}<p class="proto" style="text-align:center">${S.blocks.length} ${S.blocks.length===1?'Spielblock':'Spielblöcke'} auf diesem Gerät. Ein Zugriff ist auch offline möglich.</p>
  <p class="proto ver">Version ${typeof APP_VERSION!=='undefined'?APP_VERSION+' vom '+APP_DATE:''}</p>`;
}

/* ---------- Spielblöcke auf diesem Gerät ---------- */
function multiV(){const bs=S.blocks.filter(b=>V.ids.includes(b.id)),nm={mstats:'Statistik',mbilanz:'Bilanz',mchart:'Chart'}[V.view];
  head(nm+' · '+bs.length+(bs.length===1?' Block':' Blöcke'),bBack('backLocal'));
  if(!bs.length)return '<div class="empty">Keine Blöcke ausgewählt.</div>';
  return V.view==='mstats'?statsOf(bs,'Auswahl'):V.view==='mbilanz'?bilanzOf(bs):mchart(bs)}
function localV(){head('Spielblock öffnen',bBack('home'));
  const bl=neuZuerst(S.blocks,b=>b.date||localDate(b.datum),b=>b.suffix,b=>b.datum);
  return `${bl.length?`<input id="dq" class="inp" placeholder="Suchen, z. B. Backstubb 2025" autocomplete="off" value="${esc(V.q||'')}" style="margin-bottom:8px">
  <div class="tiles3"><button class="btn" data-a="multi" data-v="mstats">Statistik</button><button class="btn" data-a="multi" data-v="mbilanz">Bilanz</button><button class="btn" data-a="multi" data-v="mchart">Chart</button></div>${SES&&SES.admin?'<button class="btn" data-a="exportSel" style="width:100%;margin-top:8px">Export der angezeigten Blöcke (JSON)</button>':''}
  <p class="proto" id="dqn"></p><p class="proto">Einen Block antippen öffnet ihn. Statistik, Bilanz und Chart werten alle Blöcke aus, die gerade angezeigt werden.</p><p class="proto zleg"><span class="zst z-offen">✎</span> nicht abgeschlossen <span class="zst z-lokal">🔒</span> abgeschlossen, nicht hochgeladen <span class="zst z-oben">☁</span> abgeschlossen und hochgeladen</p>`:''}${msgs()}
  <div class="list">${bl.length?bl.map(b=>{const t=totals(b);const lead=Object.entries(t).sort((a,c)=>c[1]-a[1])[0];return `<div class="item dbi" data-id="${esc(b.id)}" data-t="${esc((title(b)+' '+b.players.join(' ')+' '+(b.comment||'')).toLowerCase())}"><span class="zst z-${zustand(b)}" title="${STAT[zustand(b)][1]}" aria-label="${STAT[zustand(b)][1]}">${STAT[zustand(b)][0]}</span><button class="grow" data-a="open" data-id="${b.id}"><b>${esc(title(b))}</b><small>${b.players.length} Spieler · ${b.games.length} Spiele${lead&&b.games.length?' · vorn: '+esc(lead[0])+' ('+lead[1]+')':''}</small></button><button class="btn del" data-a="delBlock" data-id="${b.id}" aria-label="Block löschen" title="Block löschen">${ic.trash}</button></div>`}).join(''):'<div class="empty">Noch keine Spielblöcke auf diesem Gerät. Legen Sie einen neuen an oder laden Sie einen aus der Datenbank.</div>'}</div>`;
}

/* ---------- Spielerwahl (neuer Block / Spieler hinzufügen) ---------- */
function pick(){
  const P=V.pick;const pool=[...members(P.group),...P.guests].filter(n=>!P.fixed.includes(n));
  head(P.add?'Spieler & Sitzplätze':'Neuer Spielblock',bBack(P.add?'toBlock':'home'));
  const order=P.add?P.order:P.order;
  return `${P.add?'':`<label class="proto" for="grp">Gruppe</label><select id="grp" class="sel" data-ch="grp" style="width:100%">${myGroups().map(g=>`<option ${g===P.group?'selected':''}>${esc(g)}</option>`).join('')}</select>`}
  <h2>${P.add?'Wer kommt dazu?':'Wer spielt mit?'}</h2>
  <div class="seat">${pool.filter(n=>!order.includes(n)).map(n=>`<button class="item" data-a="seatOn" data-n="${esc(n)}"><span class="chk"></span><b>${esc(n)}</b></button>`).join('')||'<div class="proto">Alle sitzen am Tisch.</div>'}</div>
  <div class="row" style="margin-top:8px"><input id="guest" class="inp" style="flex:1" placeholder="Gast hinzufügen" autocomplete="off"><button class="btn" data-a="guest">+ Gast</button></div>
  <h2>Sitzreihenfolge</h2>
  <div class="seat">${order.map((n,i)=>{const fx=P.fixed.includes(n);return `<div class="item on"><span class="chk">✓</span><b style="flex:1">${i+1}. ${esc(n)}${fx?' <small>(sitzt schon)</small>':''}</b><div class="pos">${i>0?`<button data-a="mv" data-n="${esc(n)}" data-d="-1" aria-label="nach vorn">↑</button>`:'<span class="pos-x"></span>'}${i<order.length-1?`<button data-a="mv" data-n="${esc(n)}" data-d="1" aria-label="nach hinten">↓</button>`:'<span class="pos-x"></span>'}${fx?'':`<button data-a="seatOff" data-n="${esc(n)}" aria-label="entfernen">✕</button>`}</div></div>`}).join('')||'<div class="empty">Spieler oben antippen.</div>'}</div>
  <div class="foot"><button class="btn" data-a="${P.add?'toBlock':'home'}">Abbrechen</button><button class="btn pri" data-a="pickOk" ${!P.add&&order.length<4?'disabled':''}>OK</button></div>`;
}

/* ---------- Block ---------- */
function block(){
  const b=blk();const da=Object.keys(FILTERS).filter(k=>k&&b.games.some(g=>match(g,k)));
  if(V.filter&&!da.includes(V.filter))V.filter='';const f=V.filter||'';const cnt={};b.players.forEach(n=>cnt[n]=0);let cntG=0;
  head(title(b),`<button class="ib" data-a="menuBlock" aria-label="Menü">${ic.menu}</button>`,b.closed?`<button class="ib add" data-a="toggleClose" aria-label="Block ist abgeschlossen">${ic.lock}</button>`:`<button class="ib add" data-a="newGame" aria-label="Neues Spiel">${ic.plus}</button>`);
  const run={};b.players.forEach(n=>run[n]=0);
  const rows=b.games.map((g,i)=>{const p=pts(g);for(const n in p)run[n]+=p[n];
    const cause=g.failed?(g.cause||Object.keys(FX).flatMap(k=>g.fields[k])[0]):null;
    const hit=f&&match(g,f),w=hit?wer(g,f):[];if(hit){cntG++;w.forEach(n=>{if(n in cnt)cnt[n]++})}
    return `<tr class="${g.failed?'x':''}" data-a="editGame" data-i="${i}">${b.players.map(n=>{let c=g.failed?(n===cause?'c':'o'):g.fields.win.includes(n)?'w':g.fields.lose.includes(n)?'l':'o';return `<td class="${c}${w.includes(n)?' fh':''}">${run[n]}</td>`}).join('')}<td class="n"><span class="nb${hit?' fh':''}">${i+1}</span></td></tr>`}).join('');
  return `${b.comment?`<div class="cmt">${esc(b.comment)}</div>`:''}
  <div class="tw stick"><table class="blk"><thead><tr>${b.players.map((n,i)=>`<th class="${!b.closed&&geberOn(b)&&i===dealerAt(b,b.games.length)?'dl':''}" ${!b.closed&&geberOn(b)?`data-a="setDealer" data-n="${esc(n)}" role="button" tabindex="0" style="cursor:pointer"`:''}><span class="nm">${esc(n)}</span></th>`).join('')}<th>#</th></tr></thead><tbody>${rows}</tbody>
  ${b.games.length?`<tfoot><tr>${b.players.map(n=>`<td ${showEuro(b)&&b.closed?`data-a="spende" data-n="${esc(n)}" style="cursor:pointer"`:''}>${run[n]}${showEuro(b)?`<small>${extra(b,n)?`${euro(run[n])}+${extra(b,n)} €`:`${euro(run[n])} €`}</small>`:''}</td>`).join('')}<td class="n">${showEuro(b)?`<small title="Spenden gesamt">${b.players.reduce((a,n)=>a+euro(run[n])+extra(b,n),0)} €</small>`:''}</td></tr>${f?`<tr class="fz">${b.players.map(n=>`<td>${cnt[n]}</td>`).join('')}<td class="n">${cntG}</td></tr>`:''}</tfoot>`:''}</table>
  ${b.games.length?'':'<div class="empty">Noch kein Spiel. Mit + geht es los.</div>'}</div>
  <div class="bar fb${f?' aktiv':''}">${da.length?`<select id="flt" class="sel" data-ch="flt" aria-label="Filter">${[['',f?'– kein Filter –':'Filter …'],...da.map(k=>[k,FILTERS[k]])].map(([k,v])=>`<option value="${k}" ${k===f?'selected':''}>${v}</option>`).join('')}</select>`:'<span></span>'}<button class="ib info" data-a="blockInfo" aria-label="Hinweise zum Spielzettel">i</button></div>`;
}

/* ---------- Spiel-Eingabe ---------- */
function editor(){
  const b=blk();const g=V.g;const n=V.gi==null?b.games.length+1:V.gi+1;
  const ro=!!b.closed;head('Spiel '+n+(ro?' (nur Ansicht)':''),bBack('toBlock'));
  const dealer=b.players[dealerAt(b,n-1)];
  const active=geberOn(b)&&(b.players.length===5||b.players.length===7)?b.players.filter(x=>x!==dealer):b.players;
  const six=tsz(b)===6;
  const keys=Object.keys(g.failed?FX:F).filter(k=>!(six&&(k==='armut'||k==='reicher'||k==='armutAbg'||k==='armutNA')));
  const lab=k=>k==='braut'?(six?'Bräute (max. 2)':'Braut'):(g.failed?FX:F)[k];
  const fld=k=>`<div class="field ${k==='win'||k==='lose'?'big '+k:''} ${why(k,g.fields)==='automatisch'?'auto':locked(k,g.fields)?'lock':''}" data-f="${k}" role="button" tabindex="0"><span class="lb">${lab(k)}${lim(k)===1&&k!=='braut'?' · 1':(k==='fuchs'||k==='fuchsX')?' · max. '+lim(k):''}${locked(k,g.fields)&&why(k,g.fields)!=='erst Gewinner/Verlierer'?` <i>(${why(k,g.fields)})</i>`:''}</span><span class="tags">${g.fields[k].map(x=>`<button class="tag${g.failed?'':g.fields.win.includes(x)?' tw':g.fields.lose.includes(x)?' tl':''}" data-a="untag" data-f="${k}" data-n="${esc(x)}" aria-label="${esc(x)} entfernen">${esc(x)}</button>`).join('')}</span></div>`;
  const p=pts(g);
  return `${ro?'<p class="ro-hint">Der Block ist abgeschlossen. Sie können das Spiel ansehen, aber nicht ändern.</p>':''}<div class="${ro?'ro':''}"><div class="top">
   <div class="val"><button data-a="val" data-d="-1" aria-label="weniger">−</button><span class="num" aria-live="polite">${g.value}</span><button data-a="val" data-d="1" aria-label="mehr">+</button></div>
   <div class="seg"><button class="${g.reWon?'on':''}" data-a="re" data-v="1">Re</button><button class="${g.reWon?'':'on'}" data-a="re" data-v="0">Kontra</button></div>
   <div class="tg"><button class="${g.bock?'on':''}" data-a="bock">Bockspiel</button><button class="${g.failed?'on':''}" data-a="failed">Spiel kam nicht zustande</button></div>
  </div>
  ${V.err?`<p class="err ed">${esc(V.err)}</p>`:''}<div class="dealer"><span>${geberOn(b)?`Geber: <b>${esc(dealer)}</b>${active.length<b.players.length?' (setzt aus)':''} · `:''}${!g.failed&&Object.keys(p).length&&g.value?b.players.filter(x=>x in p).map(x=>`<span class="pk ${p[x]>0?'p':p[x]<0?'m':''}">${esc(x)} ${p[x]>0?'+':''}${p[x]}</span>`).join(' '):`Spielwert ${g.value}${g.bock?' (Bock, schon verdoppelt)':''} · ${g.reWon?'Re':'Kontra'} gewinnt`}</span><button class="ib-i" data-a="editInfo" aria-label="Hinweise zur Eingabe">i</button></div>
  <div class="chips" style="--cc:${b.players.length<=5?b.players.length:b.players.length===6?3:4}">${b.players.map(x=>`<span class="chip ${V.sel===x?'sel':''} ${active.includes(x)?'':'out'}" data-p="${esc(x)}" tabindex="0" role="button">${esc(x)}</span>`).join('')}</div>
  <div class="fields">${keys.map(k=>(k==='karl'?'<div class="sep" aria-hidden="true"></div>':'')+fld(k)).join('')}</div>
  </div>
  <div class="foot">${ro?'<button class="btn pri" data-a="toBlock">Zurück zum Block</button>':V.gi>0?`<button class="btn" data-a="moveUp" aria-label="Eine Position nach vorn, wird Spiel ${V.gi}">↑ Nach vorn</button>`:''}${ro?'':'<button class="btn" data-a="toBlock">Abbrechen</button><button class="btn pri" data-a="saveGame">Speichern</button>'}</div>`;
}

/* ---------- Statistik ---------- */
function stats(){const b=blk();head('Statistik '+title(b),bBack('toBlock'));return statsOf([b],'')}
/* Blöcke für die Auswertung: chronologisch */
const chrono=bs=>[...bs].sort((a,b)=>String(a.datum||a.date).localeCompare(String(b.datum||b.date))||String(a.suffix).localeCompare(String(b.suffix)));
/* Spieler mehrerer Blöcke: alphabetisch, Gäste (G) danach, ebenfalls alphabetisch */
function playersOf(bs){if(bs.length===1)return bs[0].players.slice();const c={};
  bs.forEach(b=>b.games.forEach(g=>{if(!g.failed)[...g.fields.win,...g.fields.lose].forEach(n=>c[n]=(c[n]||0)+1)}));
  bs.forEach(b=>b.players.forEach(n=>{if(!(n in c))c[n]=0}));
  const guest=n=>/\(G\)\s*$/.test(n);
  return Object.keys(c).sort((a,b)=>(guest(a)-guest(b))||a.localeCompare(b,'de',{sensitivity:'base'}))}
const dshort=d=>{const m=/^(\d{4})-(\d{2})-(\d{2})/.exec(d||'');return m?m[3]+'.'+m[2]+'.'+m[1]:d};
function statsOf(bs,label){bs=chrono(bs);const multi=bs.length>1;
  const P=playersOf(bs);const z=()=>({sp:0,w:0,l:0,rw:0,rl:0,kw:0,kl:0,sw:0,sl:0,bk:0,ser:0,serL:0,pp:0,pm:0,aR:0,aK:0,hz:0,ar:0,re:0,sc:0,ka:0,kaX:0,fu:0,fuX:0,dk:0,cur:0,ge:0,aa:0,an:0,vg:0,vw:0});
  const s={};P.forEach(n=>s[n]=z());const tot=z();
  const t={},eur={},nb={},days={};P.forEach(n=>{t[n]=0;eur[n]=0;nb[n]=0;days[n]=new Set()});let anyEuro=false,totEuro=0;
  bs.forEach(b=>{const bt=totals(b),played=new Set();
    b.games.forEach(g=>{if(!g.failed)[...g.fields.win,...g.fields.lose].forEach(n=>played.add(n))});
    played.forEach(n=>{if(n in t){nb[n]++;days[n].add(b.date)}});
    for(const n in bt)if(n in t)t[n]+=bt[n];
    if(showEuro(b)){anyEuro=true;for(const n in bt)if(n in eur){const e=euro(bt[n])+extra(b,n);eur[n]+=e;totEuro+=e}}
  b.games.forEach(g=>{if(g.failed){const c2=(k,f)=>g.fields[f].forEach(n=>{if(s[n])s[n][k]++});c2('ge','geschmissen');c2('an','armutNA');c2('vg','vergeben');c2('vw','verworfen');return}const p=pts(g);P.forEach(n=>{if(!inGame(g,n))return;const o=s[n];o.sp++;const won=g.fields.win.includes(n);
    won?o.w++:o.l++;const re=isRe(g,n);if(re)won?o.rw++:o.rl++;else won?o.kw++:o.kl++;
    if(isSolo(g)&&(g.fields.win.length===1&&g.fields.win[0]===n||g.fields.lose.length===1&&g.fields.lose[0]===n))won?o.sw++:o.sl++;
    if(g.bock)o.bk++;
    o.cur=won?(o.cur>0?o.cur+1:1):(o.cur<0?o.cur-1:-1);o.ser=Math.max(o.ser,o.cur);o.serL=Math.max(o.serL,-o.cur);
    if(p[n]>0)o.pp+=p[n];else if(p[n]<0)o.pm-=p[n];});
    const c=(k,f)=>g.fields[f].forEach(n=>{if(s[n]){const w=g.fields.win.includes(n);s[n][k]=(s[n][k]||0)+1;s[n][k+(w?'W':'L')]=(s[n][k+(w?'W':'L')]||0)+1}});
    c('aR','ansRe');c('aK','ansKo');c('hz','hochzeit');c('br','braut');c('ar','armut');c('re','reicher');c('sc','schwein');c('ka','karl');c('kaX','karlX');c('fu','fuchs');c('fuX','fuchsX');c('dk','dk');
    P.forEach(n=>{if(g.bock&&inGame(g,n))g.fields.win.includes(n)?s[n].bkW=(s[n].bkW||0)+1:s[n].bkL=(s[n].bkL||0)+1});
    tot.sp++;if(g.reWon)tot.rw++;else tot.kw++;if(isSolo(g))tot.sw++;if(g.bock)tot.bk++;})});
  const one=(lab,fn,tv)=>`<tr><td>${lab}</td><td>${tv??''}</td>${P.map(n=>`<td>${fn(s[n],n)}</td>`).join('')}</tr>`;
  const two=(lab,a,c,tv)=>`<tr><td>${lab}</td><td>${tv??''}</td>${P.map(n=>`<td><span class="pr"><i class="g">${s[n][a]||0}</i><i class="r">${s[n][c]||0}</i></span></td>`).join('')}</tr>`;
  const wl=(lab,k)=>two(lab,k+'W',k+'L',sum(k));
  const sec=x=>`<tr class="sec"><td colspan="${P.length+2}">${x}</td></tr>`;
  const sum=k=>P.reduce((a,n)=>a+(s[n][k]||0),0);
  return `${multi?`<p class="proto">${bs.length} Blöcke vom ${esc(dshort(bs[0].date))} bis ${esc(dshort(bs[bs.length-1].date))}</p>`:''}<div class="tw"><table class="st"><thead><tr><th>${esc(label)}</th><th>Total</th>${P.map(n=>`<th>${esc(n)}</th>`).join('')}</tr></thead><tbody>
  ${multi?sec('Spieltage')+one('Spieltage',(o,n)=>days[n].size,new Set(bs.map(b=>b.date)).size)+one('Blöcke',(o,n)=>nb[n],bs.length):''}
  ${sec('Spiele')}
  ${one('Gespielt',o=>o.sp,tot.sp)}
  ${two('Siege / Niederlagen','w','l')}
  ${two('… als Re','rw','rl',tot.rw)}
  ${two('… als Kontra','kw','kl',tot.kw)}
  ${two('Solo','sw','sl',tot.sw)}
  ${two('Längste Serie','ser','serL')}
  ${two('Bockspiele','bkW','bkL',tot.bk)}
  ${sec(anyEuro?'Punkte und Kasse':'Punkte')}
  ${two('Plus / Minus','pp','pm')}
  ${one(multi?'Summe':'Endstand',(o,n)=>t[n])}
  ${one('Ø pro Spiel',(o,n)=>o.sp?(t[n]/o.sp).toFixed(1):'–')}
  ${multi?one('Ø pro Block',(o,n)=>nb[n]?(t[n]/nb[n]).toFixed(1):'–'):''}
  ${anyEuro?one('Spende',(o,n)=>eur[n]+' €',totEuro+' €'):''}
  ${sec('Ansagen & Sonderpunkte')}
  ${wl('Ansage Re','aR')}${wl('Ansage Kontra','aK')}
  ${wl('Hochzeit','hz')}${wl('Braut','br')}${wl('Armut','ar')}${wl('Reicher','re')}${wl('Schweine','sc')}
  ${wl('Karlchen','ka')}${wl('Karlchen verhindert','kaX')}${wl('Fuchs gefangen','fu')}${wl('Fuchs verloren','fuX')}${wl('Doppelkopf','dk')}
  ${sec('Spiel kam nicht zustande')}
  ${one('Geschmissen',o=>o.ge,sum('ge'))}${one('Armut abgelehnt',o=>o.an,sum('an'))}${one('Vergeben',o=>o.vg,sum('vg'))}${one('Verworfen',o=>o.vw,sum('vw'))}
  </tbody></table></div><p class="proto">Zwei Zahlen: grün = Spiel gewonnen, rot = Spiel verloren (bei Ansagen & Sonderpunkten: das Spiel, in dem es vorkam). Total = Anzahl insgesamt.${multi?' Die Spende wird je Block berechnet und dann addiert, nur für Gruppen mit eingeschalteter Spende. Die längste Serie läuft über die Blöcke hinweg.':''}</p>`;
}

/* ---------- Bilanz ---------- */
function bilanz(){const b=blk();head('Bilanz',bBack('toBlock'));return bilanzOf([b])}
function bilanzOf(bs){bs=chrono(bs);const P=playersOf(bs);
  const m={};P.forEach(a=>{m[a]={};P.forEach(c=>m[a][c]=[0,0])});const T={};P.forEach(n=>T[n]=[0,0]);
  bs.forEach(b=>b.games.forEach(g=>{if(g.failed)return;const p=pts(g);
    [g.fields.win,g.fields.lose].forEach(side=>{const won=side===g.fields.win;side.forEach(a=>{if(!m[a])return;T[a][won?0:1]++;
      if(side.length===1)m[a][a][won?0:1]++;side.forEach(c=>{if(c!==a&&m[a][c])m[a][c][won?0:1]++})})})}));
  const cell=x=>`<span class="pr"><i class="g">${x[0]}</i><i class="r">${x[1]}</i></span>`;
  return `${bs.length>1?`<p class="proto">${bs.length} Blöcke vom ${esc(dshort(bs[0].date))} bis ${esc(dshort(bs[bs.length-1].date))}</p>`:''}<div class="tw"><table class="st"><thead><tr><th>mit …</th>${P.map(n=>`<th>${esc(n)}</th>`).join('')}</tr></thead><tbody>
  ${P.map(a=>`<tr><td>${esc(a)}</td>${P.map(c=>`<td class="${a===c?'d':''}">${cell(m[a][c])}</td>`).join('')}</tr>`).join('')}
  <tr class="sec"><td>Total</td>${P.map(n=>`<td>${cell(T[n])}</td>`).join('')}</tr></tbody></table></div>
  <p class="proto">Jede Zelle: wie oft die beiden zusammen in einer Partei gewonnen (grün) bzw. verloren (rot) haben. Diagonale = Soli.</p>`;
}

/* ---------- Chart ---------- */
/* Kräftige Linienfarben: Spieler 1–4 grün, rot, blau, gelb; 5–7 orange, violett, pink; danach weitere */
const COLS=['#00a83a','#e0101e','#1450e0','#f2c200','#ff7a00','#7a2be2','#ff2d9a','#00a6b8','#7a4a1e','#111111','#8cc800','#b00058'];
function mchart(bs){
  return `<p class="proto">${bs.length} Blöcke vom ${esc(dshort(chrono(bs)[0].date))} bis ${esc(dshort(chrono(bs)[bs.length-1].date))}</p><div class="tw chart" style="padding:10px 6px"><svg id="ch" role="img" aria-label="Punkteverlauf über die Blöcke" style="display:block;width:100%"></svg></div>
  <p class="proto">Summe der Punkte jeweils am Ende eines Blocks, Block für Block aufaddiert. Wer bei einem Block nicht dabei war, dessen Linie läuft waagerecht weiter.</p>`}
function chart(){const b=blk();head('Chart',bBack('toBlock'));
  return `<div class="tw chart" style="padding:10px 6px"><svg id="ch" role="img" aria-label="Punkteverlauf" style="display:block;width:100%"></svg></div>
  <p class="proto">Laufender Punktestand nach jedem Spiel. Spiele, die nicht zustande kamen, und Spiele ohne den Spieler lassen seine Linie waagerecht weiterlaufen.</p>`}
/* Linienfarbe je Spieler: feste Reihenfolge der Namen im Chart (alphabetisch, Gäste zuletzt) – unabhängig von der Platzierung */
function farbenFuer(P){const g=n=>/\(G\)$/.test(n)?1:0;const m={};[...P].sort((a,b)=>g(a)-g(b)||a.localeCompare(b,'de')).forEach((n,i)=>m[n]=COLS[i%COLS.length]);return m}
function drawChart(){const svg=document.getElementById('ch');if(!svg)return;
  let P,ser,xl;
  if(V.view==='mchart'){const bs=chrono(S.blocks.filter(b=>V.ids.includes(b.id)));P=playersOf(bs);ser=P.map(()=>[0]);const run={};P.forEach(x=>run[x]=0);
    bs.forEach(b=>{const t=totals(b);for(const k in t)if(k in run)run[k]+=t[k];P.forEach((x,i)=>ser[i].push(run[x]))});
    xl=i=>i?dshort(bs[i-1].date).slice(0,6)+dshort(bs[i-1].date).slice(8):'';}
  else{const b=blk();P=b.players;ser=P.map(()=>[0]);const run={};P.forEach(x=>run[x]=0);
    b.games.forEach(g=>{const p=pts(g);for(const k in p)run[k]+=p[k];P.forEach((x,i)=>ser[i].push(run[x]))});xl=i=>i}
  const n=ser.length?ser[0].length-1:0;
  const W=svg.clientWidth||600,H=Math.round(Math.max(260,Math.min(440,W*.62)));svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.style.height=H+'px';
  const lw=Math.max(0,...P.map((x,i)=>(x+' '+ser[i][n]).length)),ml=38,mr=Math.min(Math.round(W*.42),Math.max(70,Math.round(lw*8.6)+14)),mt=12,mb=30,iw=W-ml-mr,ih=H-mt-mb;
  let lo=Math.min(0,...ser.flat()),hi=Math.max(0,...ser.flat());if(hi-lo<6){hi+=3;lo-=3}
  const raw=(hi-lo)/5,mag=10**Math.floor(Math.log10(raw)),st=[1,2,5,10].map(m=>m*mag).find(v=>v>=raw);
  lo=Math.floor(lo/st)*st;hi=Math.ceil(hi/st)*st;
  const X=i=>ml+(n?i/n:0)*iw,Y=v=>mt+(hi-v)/(hi-lo)*ih;
  let o='';for(let v=lo;v<=hi+1e-9;v+=st){const y=Y(v);o+=`<line x1="${ml}" x2="${ml+iw}" y1="${y}" y2="${y}" stroke="currentColor" stroke-opacity="${v===0?.55:.12}" stroke-width="${v===0?1.5:1}"/><text x="${ml-6}" y="${y+4}" text-anchor="end" font-size="13" fill="currentColor" fill-opacity=".65">${v}</text>`}
  const xs=Math.max(1,Math.ceil(n/Math.max(1,Math.floor(iw/(V.view==='mchart'?64:34)))));
  for(let i=V.view==='mchart'?1:0;i<=n;i+=xs)o+=`<text x="${X(i)}" y="${H-8}" text-anchor="middle" font-size="13" fill="currentColor" fill-opacity=".65">${esc(xl(i))}</text>`;
  const FC=farbenFuer(P);
  ser.forEach((s,i)=>{const c=FC[P[i]];o+=`<polyline fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" points="${s.map((v,j)=>X(j)+','+Y(v)).join(' ')}"/>`;
    if(n<=40)o+=s.map((v,j)=>j?`<circle cx="${X(j)}" cy="${Y(v)}" r="3" fill="${c}"/>`:'').join('')});
  const lab=ser.map((s,i)=>({i,v:s[n],y:Y(s[n])})).sort((a,c)=>a.y-c.y);
  for(let k=1;k<lab.length;k++)if(lab[k].y-lab[k-1].y<17)lab[k].y=lab[k-1].y+17;
  const over=lab.length?lab[lab.length-1].y-(mt+ih):0;if(over>0)lab.forEach(l=>l.y-=over);
  lab.forEach(l=>{const c=FC[P[l.i]];o+=`<text x="${ml+iw+8}" y="${l.y+5}" font-size="15" font-weight="700" fill="${c}">${esc(P[l.i])} ${l.v}</text>`});
  svg.innerHTML=o}
let chRO=null;try{chRO=new ResizeObserver(()=>{if(V.view==='chart'||V.view==='mchart')drawChart()});chRO.observe(document.getElementById('app'))}catch(e){}

/* ---------- Gruppen und Nutzer (Admin) ---------- */
function groupsV(){head('Gruppen',bBack('home'));
  const gs=Object.keys(D.groups).sort((a,b)=>a.localeCompare(b,'de'));
  return `<div class="list">${gs.map(g=>{const m=members(g),on=D.groups[g].euro;return `<div class="item" style="flex-wrap:wrap"><div style="flex:1"><b>${esc(g)}</b><small>${m.length} Mitglieder: ${m.map(esc).join(', ')||'noch keine'}</small></div><button class="btn ${on?'pri':''}" data-a="tgEuro" data-g="${esc(g)}" aria-pressed="${on}" ${V.busy?'disabled':''}>Spende ${on?'an':'aus'}</button></div>`}).join('')||'<div class="empty">Noch keine Gruppen.</div>'}</div>
  <h2>Neue Gruppe</h2><div class="row"><input id="ng" class="inp" style="flex:1" placeholder="Name der Gruppe" autocomplete="off"><button class="btn pri" data-a="addGroup" ${V.busy?'disabled':''}>Anlegen</button></div>
  ${msgs()}
  <p class="proto">Mitglieder ordnen Sie unter „Nutzer“ zu. „Spende an“ zeigt die Euro-Beträge im Spielzettel und in der Statistik.</p>`}
function wann(ms){if(!ms)return 'noch nie (seit Einführung)';const d=new Date(ms),h=new Date(),t=x=>x.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
  const tage=Math.floor((new Date(h.getFullYear(),h.getMonth(),h.getDate())-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);
  return tage===0?'heute, '+t(d):tage===1?'gestern, '+t(d):`vor ${tage} Tagen (${d.toLocaleDateString('de-DE')})`}
function aktivV(){head('Nutzeraktionen',bBack('home'));if(!V.akt)return `${msgs()}<div class="empty">Lade …</div>`;
  const L=[...D.users].sort((a,b)=>(V.akt[b.uid]||0)-(V.akt[a.uid]||0)||a.name.localeCompare(b.name,'de'));
  return `${msgs()}<p class="proto">Zuletzt aktiv = letzter Start der App mit Internet (höchstens alle 30 Minuten gemeldet). Nur Admins sehen diese Liste.</p>
  <div class="list">${L.map(u=>`<div class="item"><span style="flex:1"><b>${esc(u.name)}${u.admin?' · Admin':''}</b><small>${esc(wann(V.akt[u.uid]))}</small></span></div>`).join('')}</div>`}
function usersV(){const u=V.uf;head('Nutzer',bBack('home'));
  return `<div class="list">${D.users.map(x=>`<button class="item ${u.edit===x.uid?'on':''}" data-a="editUser" data-u="${esc(x.uid)}" style="text-align:left"><span style="flex:1"><b>${esc(x.name)}${x.admin?' · Admin':''}</b><small>${x.groups.map(esc).join(', ')||'keine Gruppe'}</small></span><small>Bearbeiten</small></button>`).join('')||'<div class="empty">Noch keine Nutzer.</div>'}</div>
  <h2 id="uform">${u.edit?'Bearbeiten: '+esc(u.name):'Neuer Nutzer'}</h2>
  <div class="list">
   ${u.edit?'':`<input id="un" class="inp" placeholder="Name (damit meldet sich der Spieler an)" autocomplete="off" value="${esc(u.name)}">
   <input id="up" class="inp" type="password" placeholder="Kennwort (mind. 8 Zeichen)" autocomplete="new-password" value="${esc(u.pw)}">
   <input id="up2" class="inp" type="password" placeholder="Kennwort wiederholen" autocomplete="new-password" value="${esc(u.pw2)}">`}
   <div class="proto" style="margin:6px 4px 0">Gruppen (eine oder mehrere)</div>
   <div class="seat">${Object.keys(D.groups).map(g=>{const on=u.groups.includes(g);return `<button class="item ${on?'on':''}" data-a="ufG" data-g="${esc(g)}"><span class="chk">${on?'✓':''}</span><b>${esc(g)}</b></button>`}).join('')||'<div class="proto">Erst unter „Gruppen“ eine Gruppe anlegen.</div>'}</div>
   <button class="item ${u.admin?'on':''}" data-a="ufAdm" style="text-align:left"><span class="chk">${u.admin?'✓':''}</span><span><b>Admin</b><small>darf Nutzer, Gruppen und Blöcke in der Datenbank verwalten</small></span></button>
  </div>
  ${msgs()}
  <div class="row" style="margin-top:12px">${u.edit?'<button class="btn" data-a="ufNew">Abbrechen</button><button class="btn" data-a="resetPw">Kennwort zurücksetzen</button><button class="btn red" data-a="delUser">Löschen</button>':''}<button class="btn pri" data-a="saveUser" ${V.busy?'disabled':''}>${V.busy?'Bitte warten …':u.edit?'Speichern':'Nutzer anlegen'}</button></div>`}
function loginV(){head('Doppelkopf Block');
  return `<div class="login"><h1>Mobiler Doppelkopf-Block</h1><div class="lrow"><div><p>Bitte mit Ihrem Namen anmelden.</p></div></div></div>
  <div class="list" style="max-width:440px"><input id="ln" class="inp" placeholder="Name" autocomplete="username" autocapitalize="words" value="${esc(V.ln||'')}"><input id="lp" class="inp" type="password" placeholder="Kennwort" autocomplete="current-password"><button class="btn pri" data-a="login" ${V.busy?'disabled':''}>${V.busy?'Anmelden …':'Anmelden'}</button></div>
  ${msgs()}
  ${CLOUD?'':'<p class="proto">Verbindung wird aufgebaut … Für die erste Anmeldung braucht das Gerät Internet.</p>'}
  <p class="proto">Kennwort vergessen? Bitte beim Admin melden.</p>`}
function pwV(){head('Kennwort ändern',bBack('home'));
  return `<div class="list" style="max-width:440px"><input id="po" class="inp" type="password" placeholder="Bisheriges Kennwort" autocomplete="current-password"><input id="pn" class="inp" type="password" placeholder="Neues Kennwort (mind. 8 Zeichen)" autocomplete="new-password"><input id="pn2" class="inp" type="password" placeholder="Neues Kennwort wiederholen" autocomplete="new-password"><button class="btn pri" data-a="pwOk" ${V.busy?'disabled':''}>Kennwort ändern</button></div>${msgs()}`}
function dbloadV(){head('Aus Datenbank laden',bBack('home'));const L=V.list&&neuZuerst(V.list,x=>localDate(x.datum),x=>x.suffix,x=>x.datum);
  return `${L&&L.length?`<div class="row"><input id="dq" class="inp" style="flex:1" placeholder="Suchen, z. B. Backstubb 2025" autocomplete="off" value="${esc(V.q||'')}" ${V.busy?'disabled':''}><button class="btn pri" id="dqall" data-a="loadAll" ${V.busy?'disabled':''}>Alle laden</button></div>
  <p class="proto" id="dqn"></p>
  <p class="proto">Einen Block antippen lädt ihn aufs Gerät und öffnet ihn. „Alle laden“ lädt alle Blöcke, die gerade angezeigt werden, nacheinander aufs Gerät. Blöcke, die schon auf dem Gerät sind, werden dabei übersprungen.</p>`:''}${V.busy&&V.prog?`<p class="proto">${esc(V.prog)}</p>`:''}${msgs()}
  <div class="list">${L==null?'<div class="empty">Lade Liste …</div>':L.length?L.map(x=>{const t=x.team+' '+localDate(x.datum)+(x.suffix?' '+x.suffix:'');const here=S.blocks.some(b=>b.oldId===x.id);return `<div class="item dbi" data-id="${esc(x.id)}" data-t="${esc((t+' '+(x.spieler||[]).join(' ')+' '+(x.comment||'')).toLowerCase())}"><button class="grow" data-a="dl" data-id="${esc(x.id)}"><b>${esc(t)}</b><small>${(x.spieler||[]).length} Spieler · ${Number(x.spiele)||0} Spiele${x.locked?' · abgeschlossen':''}${here?' · schon auf diesem Gerät':''}${x.comment?' · '+esc(x.comment.split('\n')[0]):''}</small></button>${SES.admin?`<button class="btn" data-a="dbDel" data-id="${esc(x.id)}" data-t="${esc(t)}">Löschen</button>`:''}</div>`}).join(''):'<div class="empty">In der Datenbank liegen noch keine Blöcke Ihrer Gruppen.</div>'}</div>`}
function backupV(){head('Gesamtexport',bBack('home'));
  return `<p>Lädt <b>alle Spielblöcke aller Gruppen</b> aus der Datenbank und speichert sie als eine Datei auf diesem Gerät. Die Datei hat dasselbe Format wie die bisherigen Exporte und lässt sich über „Alte Blöcke importieren“ jederzeit wieder einspielen.</p>
  <p class="proto">Empfehlung: etwa einmal im Monat sichern und die Datei an einem zweiten Ort aufbewahren (z. B. Cloud-Speicher oder USB-Stick).</p>
  <button class="btn pri" data-a="backupGo" ${V.busy?'disabled':''}>Gesamtexport starten</button>
  ${V.busy&&V.prog?`<p class="proto">${esc(V.prog)} Bitte die Seite offen lassen.</p>`:''}${msgs()}`}
function bulkV(){head('Alte Blöcke importieren',bBack('home'));
  return `<p>Wählen Sie eine oder mehrere JSON-Dateien aus: einzelne Block-Exporte, eine Liste aller Blöcke einer Gruppe oder einen Gesamt-Export der Cloudant-Datenbank. Die Blöcke werden direkt in die Datenbank hochgeladen. Blöcke, die unverändert schon in der Datenbank liegen, werden übersprungen. Geänderte Blöcke (gleiche Block-ID, anderer Inhalt) werden aktualisiert. Doppelte Blöcke (gleicher Inhalt am gleichen Tag, nur andere Block-ID) werden erkannt und nicht noch einmal angelegt.</p>
  <input type="file" id="bulkf" class="inp" accept=".json,application/json" multiple ${V.busy?'disabled':''}>
  ${V.busy?`<p class="proto">${esc(V.prog||'Bitte warten …')} Bitte die Seite offen lassen.</p>`:''}${msgs()}
  <div class="list" style="margin-top:12px">${(V.log||[]).map(l=>`<div class="item"><span>${esc(l)}</span></div>`).join('')}</div>`}
function keepUF(){const g=id=>{const e=document.getElementById(id);return e?e.value:null};const n=g('un');if(n!=null)V.uf.name=n;V.uf.pw=g('up')??'';V.uf.pw2=g('up2')??''}


/* ---------- Versionshistorie (neueste zuerst) ---------- */
/* Versionshistorie: je Eintrag Kategorie F = Funktion, L = Layout, S = Sicherheit (Sicherheit bewusst ohne Details) */
const HISTORY=[
 ["1.32", "25.12.2026", "Menüs übersichtlicher, Gelb, Nutzeraktionen", [["F", "Admin: neuer Menüpunkt „Nutzeraktionen“ – wann jeder Spieler die App zuletzt gestartet hat."], ["L", "Symbole auch im Hauptmenü; „Abmelden“ abgesetzt."], ["L", "Neues Farbschema Gelb (Sonnengelb); Farbschemata im Menü „Darstellung“ in zwei Spalten."], ["L", "Block-Menü: Spielzettel, Statistik, Chart und Bilanz in zwei Reihen; Symbole für alle weiteren Einträge."], ["L", "„Hauptmenü“ deutlich abgesetzt, damit man es nicht versehentlich trifft."]]],
 ["1.31", "18.12.2026", "Mehr Platz in der Blockliste", [["L", "„Spielblock öffnen“: Mülleimer-Symbol statt „Löschen“, damit der Blockname auf dem Handy in eine Zeile passt."]]],
 ["1.30", "18.12.2026", "Status der Blöcke", [["F", "„Spielblock öffnen“: Symbol je Block – nicht abgeschlossen, abgeschlossen und nicht hochgeladen, abgeschlossen und hochgeladen."], ["F", "Nur abgeschlossene Blöcke können hochgeladen werden."]]],
 ["1.29", "18.12.2026", "Spenden und Statistik", [["F", "Zusätzliche Spende je Spieler: im abgeschlossenen Block Zelle der Gesamtzeile antippen, Betrag mit + und − wählen."], ["F", "Spendensumme des Blocks in der #-Spalte der Gesamtzeile; Statistik rechnet Zusatzspenden mit ein."], ["L", "Statistik: kürzere Bezeichnungen, Blockname in der Überschrift."]]],
 ["1.28", "17.12.2026", "Sicherheit", [["S", "Sicherheit verbessert."]]],
 ["1.27", "17.12.2026", "Export für Admins", [["F", "Unter „Spielblock öffnen“: Admins exportieren alle angezeigten (gefilterten) Blöcke als eine JSON-Datei; Dateiname = Suchfilter."]]],
 ["1.26", "17.12.2026", "Hochzeit/Braut, Armut/Reicher, Geber", [["F", "Bei 4 oder 5 Spielern ergeben sich Braut und Armut automatisch aus Hochzeit bzw. Reicher und den Parteien."], ["F", "Bei 6 oder 7 Spielern: Bräute nur aus der Partei der Hochzeit."], ["F", "Gewinner bzw. Verlierer nie mit allen Spielern einer Seite."], ["L", "Geber in der Spielerzeile in einem weißen, gelb umrandeten Oval."]]],
 ["1.25", "17.12.2026", "Violett, Statistik, Chart, Eingabe", [["L", "Farbschema Violett statt Hellblau."], ["F", "Statistik: bei allen Einträgen gewonnen/verloren; Karlchen, Karlchen verhindert, Fuchs gefangen und Fuchs verloren als eigene Zeilen; Braut neu."], ["L", "Grün/Rot in Statistik und Bilanz wie im Spielblock eingestellt."], ["L", "Chart: kräftige Linienfarben fest am Spieler, hellere Achsen."], ["L", "Gesamtzeile abgesetzt; bei aktivem Filter Zählzeile und Filterauswahl abgesetzt."], ["F", "Spiel-Eingabe: übrige Felder erst nach vollständigen Gewinnern/Verlierern; Re- und Kontra-Ansage nur aus unterschiedlichen Parteien; Prüfung beim Speichern."], ["L", "Hinweise im grauen Kasten."], ["L", "Grund „geschmissen“ ohne Zusatz."]]],
 ["1.24", "16.12.2026", "Gesamtzeile in Gold", [["L", "Gesamtzeile im Spielblock goldfarben."], ["F", "Einzelne Spiele lassen sich nicht mehr löschen (weiterhin bearbeiten und verschieben)."]]],
 ["1.23", "15.12.2026", "Spiel-Eingabe besser lesbar", [["L", "Zielfelder hellgrau, auch in der dunklen Darstellung gut abgesetzt."], ["L", "Eingetragene Spieler in allen Feldern in der Farbe ihrer Partei."], ["F", "Hinweise zur Eingabe über den i-Knopf auf allen Bildschirmen."], ["L", "Sitzreihenfolge: Pfeile nur, wo sie etwas bewirken."]]],
 ["1.22", "15.12.2026", "Spiel-Eingabe für Handys, Sortierung", [["L", "Auf Handys kompakte Spiel-Eingabe, alle Felder ohne Scrollen."], ["F", "Infozeile zeigt die Punkte jedes Spielers."], ["F", "„Spiel kam nicht zustande“ setzt alle Eingaben zurück."], ["L", "Gesamtzeile erst ab dem ersten Spiel."], ["F", "Blocklisten: neueste Blöcke oben."]]],
 ["1.21", "15.12.2026", "Gewinner/Verlierer-Farben wählbar", [["L", "Menü „Darstellung“: Grün und Rot im Spielblock kräftig, mittel oder blass."]]],
 ["1.20", "15.12.2026", "Neues Erscheinungsbild", [["L", "Farbschemata mit Verlauf nach Silbergrau; Grün als Forest Green."], ["L", "Spielerzeile wahlweise in der Themenfarbe oder grau."], ["F", "Darstellung wird mit dem Namen gespeichert und gilt auf jedem Gerät."], ["F", "Weitere Filter: Braut, Reicher, Karlchen verhindert, Fuchs verloren."]]],
 ["v21", "15.12.2026", "Spielzettel überarbeitet", [["L", "Filter unter dem Block, nur Filter, die im Block vorkommen."], ["F", "Zählzeile pro Spieler und gesamt bei aktivem Filter."], ["L", "Info-Knopf (i) statt Text unter dem Block."], ["L", "Neue Farben für Gesamtzeile, Gewinner/Verlierer und Grautöne."], ["F", "Im abgeschlossenen Block lassen sich Spiele ansehen."]]],
 ["v20", "15.12.2026", "Neues Logo und Farbschemata", [["L", "Neues Logo als Medaillon."], ["L", "Menü „Darstellung“: Farbschema, Schriftrand, Schriftgröße im Spielblock."]]],
 ["v19", "14.12.2026", "Versionshistorie", [["F", "Neuer Menüpunkt „Versionshistorie“."]]],
 ["v18", "14.12.2026", "Sortierung bei mehreren Blöcken", [["L", "Auswertungen über mehrere Blöcke: Spieler alphabetisch, Gäste danach."]]],
 ["v17", "14.12.2026", "Auswertung über mehrere Blöcke", [["F", "Statistik, Bilanz und Chart für alle angezeigten Blöcke."], ["F", "Statistik mit Spieltagen, Blöcken, Summe und Ø pro Block."], ["F", "Chart mit einem Punkt pro Block."]]],
 ["v15", "14.12.2026", "Mehrere Blöcke am Tag", [["F", "Ab dem zweiten Block einer Gruppe am selben Tag automatisch T1, T2, T3 …"]]],
 ["v14", "14.12.2026", "Gesamtexport", [["F", "Admin: „Gesamtexport / Sicherung“ aller Blöcke in einer Datei."], ["S", "Sicherheit verbessert."]]],
 ["v13", "14.12.2026", "Sicherheit", [["S", "Sicherheit verbessert."]]],
 ["v12", "14.12.2026", "Sicherheit", [["S", "Sicherheit verbessert."]]],
 ["v11", "14.12.2026", "Altdaten-Korrektur", [["F", "Import korrigiert Besonderheiten in alten Blöcken."]]],
 ["v10", "14.12.2026", "Bedienung im Spielblock", [["L", "Spielernamen und Titelleiste bleiben beim Scrollen sichtbar."], ["F", "„Spieler & Sitzplätze“: auch vorhandene Spieler umsetzen."], ["L", "Versionsangabe auf der Startseite."]]],
 ["v9", "14.12.2026", "Neues Hauptmenü", [["L", "Vier gleich große Knöpfe."], ["F", "„Spielblock öffnen“ mit Suche."]]],
 ["v8", "14.12.2026", "Zuverlässige Updates", [["F", "Neue Versionen werden frisch geladen; Menü „neueste Version laden“."]]],
 ["v7", "14.12.2026", "Suche repariert", [["F", "Suche in „Aus Datenbank laden“ funktioniert wieder."]]],
 ["v6", "14.12.2026", "Alle laden, mehr Speicher", [["F", "„Alle laden“ holt alle angezeigten Blöcke aufs Gerät."], ["F", "Mehr Speicherplatz auf dem Gerät."]]],
 ["v5", "14.12.2026", "Update-Hinweis", [["F", "Die App meldet neue Versionen selbst."]]],
 ["v4", "14.12.2026", "Datenbank-Liste und Import", [["F", "Suche und Löschen (Admin) in „Aus Datenbank laden“."], ["F", "Import überspringt unveränderte und aktualisiert geänderte Blöcke."]]],
 ["v3", "14.12.2026", "Import ganzer Gruppen", [["F", "Import einer Datei mit allen Blöcken einer Gruppe; doppelte Blöcke werden erkannt."]]],
 ["v2", "14.12.2026", "Anmeldung und Datenbank", [["F", "Anmeldung mit Name und Kennwort, Admin- und Spieler-Rechte."], ["F", "Gruppen und Nutzer verwalten, Blöcke laden und hochladen."], ["F", "Import und Export im Format der bisherigen App."], ["F", "Offline nutzbar, als App auf dem Startbildschirm."]]],
 ["v1", "14.12.2026", "Erste Version", [["F", "Spielzettel, Spiel-Eingabe mit allen Ausfüllregeln, Statistik, Bilanz, Chart, Geber-Markierung."]]]
];
function farbeV(){head('Darstellung',bBack(V.zurueck||'home'));const cur=farbe(),gr=groesse();
  return `<p class="proto">Jeder kann die Darstellung für sich selbst wählen. Sie wird mit Ihrem Namen gespeichert und gilt auf jedem Gerät, auf dem Sie angemeldet sind.</p>
  <h2>Farbschema</h2>
  <div class="list farbl">${FARBEN.map(([k,t,c1,c2])=>`<button class="item farb ${cur===k?'on':''}" data-a="setFarbe" data-k="${k}"><span class="sw" style="background:linear-gradient(90deg,${c1} 50%,${c2})"></span><b style="flex:1;text-align:left">${esc(t)}</b><span class="chk">${cur===k?'✓':''}</span></button>`).join('')}</div>
  <h2>Schrift in der Kopfzeile</h2>
  <button class="item ${rand()?'on':''}" data-a="toggleRand" style="width:100%;text-align:left"><span class="chk">${rand()?'✓':''}</span><span style="flex:1"><b>Schwarzer Schriftrand</b><small>macht die weiße Schrift auf hellen Farben besser lesbar</small></span></button>
  <h2>Spielerzeile im Spielblock</h2>
  <div class="tiles3" style="grid-template-columns:1fr 1fr">${[['farbe','In Themenfarbe'],['grau','Grau']].map(([k,t])=>`<button class="btn ${kopf()===k?'pri':''}" data-a="setKopf" data-k="${k}">${t}</button>`).join('')}</div>
  <h2>Gewinner/Verlierer im Spielblock</h2>
  <div class="tiles3">${TOENE.map(([k,t])=>`<button class="btn ${ton()===k?'pri':''}" data-a="setTon" data-t="${k}">${t}</button>`).join('')}</div>
  <h2>Schriftgröße im Spielblock</h2>
  <div class="tiles3">${GROESSEN.map(([k,t])=>`<button class="btn ${gr===k?'pri':''}" data-a="setGroesse" data-g="${k}">${t}</button>`).join('')}</div>
  <p class="proto">Bei vielen Spielern passt mit „Klein“ mehr in eine Zeile.</p>
  <div class="tw stick"><table class="blk"><thead><tr><th>Christian</th><th>Dirk</th><th>Gregor</th><th>Lars</th><th>#</th></tr></thead><tbody><tr><td class="w">3</td><td class="w">3</td><td class="l">-3</td><td class="l">-3</td><td class="n"><span class="nb">1</span></td></tr></tbody></table></div><p class="proto">Beispiel</p>`}
function historyV(){head('Versionshistorie',bBack('home'));
  return `<div class="list">${HISTORY.map(([v,d,t,items],i)=>`<div class="item hist${i===0?' on':''}"><div style="flex:1"><b>${esc(v)} · ${esc(t)}</b><small>${esc(d)}${i===0?' · aktuelle Version':''}</small>${[['F','Funktion'],['L','Layout'],['S','Sicherheit']].map(([k,lab])=>{const L=items.filter(x=>x[0]===k);return L.length?`<div class="hk">${lab}</div><ul>${L.map(x=>`<li>${esc(x[1])}</li>`).join('')}</ul>`:''}).join('')}</div></div>`).join('')}</div>`}

/* ---------- Dialoge ---------- */
function sheet(html){document.getElementById('dlg').innerHTML=`<div class="ov" data-a="closeDlg"><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>`}
const close=()=>document.getElementById('dlg').innerHTML='';
function spSheet(){const b=blk(),n=V.sp.n,t=b.games.reduce((a,g)=>a+(pts(g)[n]||0),0),e=euro(t),ro=false;
  sheet(`<h2>Spende – ${esc(n)}</h2><p>Punktestand ${t} → <b>${e} €</b></p>
  <p style="margin-bottom:6px">Zusätzliche Spende:</p>
  <div class="val" style="justify-content:center;margin:0 auto 12px;width:max-content">${ro?'':'<button data-a="spMinus" aria-label="weniger">−</button>'}<span class="num">${V.sp.v} €</span>${ro?'':'<button data-a="spPlus" aria-label="mehr">+</button>'}</div>
  <p>Gesamt: <b>${e+V.sp.v} €</b>${V.sp.v?` (${e} € + ${V.sp.v} €)`:''}</p>
  ${ro?'':'<div class="row"><button class="btn" data-a="closeDlg">Abbrechen</button><button class="btn pri" data-a="spOk">Übernehmen</button></div>'}`)}

/* ---------- Render ---------- */
function render(){
  if(!SES&&V.view!=='login')V={view:'login'};
  const app=document.getElementById('app');
  app.innerHTML=V.view==='home'?home():V.view==='pick'?pick():V.view==='block'?block():V.view==='game'?editor():V.view==='stats'?stats():V.view==='bilanz'?bilanz():V.view==='groups'?groupsV():V.view==='users'?usersV():V.view==='aktiv'?aktivV():V.view==='login'?loginV():V.view==='pw'?pwV():V.view==='dbload'?dbloadV():V.view==='bulk'?bulkV():V.view==='local'?localV():V.view==='mstats'||V.view==='mbilanz'||V.view==='mchart'?multiV():V.view==='backup'?backupV():V.view==='history'?historyV():V.view==='farbe'?farbeV():chart();
  const hd=document.getElementById('hd');if(hd)document.documentElement.style.setProperty('--hdh',hd.offsetHeight+'px');
  if(V.view==='chart'||V.view==='mchart')drawChart();
  if(V.view==='dbload'||V.view==='local')applyFilter();
}

/* ---------- Aktionen ---------- */
/* Tischgröße: 4 (bei 4/5 Spielern) oder 6 (bei 6/7 Spielern) */
const tsz=b=>b.players.length>=6?6:4;
/* Geber: startet links, rückt nach jedem Spiel weiter – außer nach Solo oder Spiel, das nicht zustande kam */
function dealerAt(b,i){let d=0;const ov=b.geber||{};
  for(let j=0;j<=i;j++){if(ov[j]!=null){const k=b.players.indexOf(ov[j]);if(k>=0)d=k}
    if(j===i||j>=b.games.length)break;const g=b.games[j];if(!(g.failed||isSolo(g)))d=(d+1)%b.players.length}
  return d}
const geberOn=b=>true;
const EXCL={win:'lose',lose:'win',ansRe:'ansKo',ansKo:'ansRe',hochzeit:'braut',braut:'hochzeit',armut:'reicher',reicher:'armut'};
const lim=k=>({ansRe:1,ansKo:1,hochzeit:1,armut:1,reicher:1,karl:1,karlX:1,schwein:1,braut:tsz(blk())===6?2:1,fuchs:tsz(blk())===6?3:2,fuchsX:tsz(blk())===6?3:2})[k];
const NEED={braut:'hochzeit',armut:'reicher'};
/* 4er-Tisch (4 oder 5 Spieler): Hochzeit↔Braut und Reicher↔Armut sind Partner derselben Partei – der Partner wird automatisch eingetragen */
const PAAR={hochzeit:'braut',braut:'hochzeit',reicher:'armut',armut:'reicher'};
const paarOk=f=>!!(V.g&&!V.g.failed&&tsz(blk())===4&&f.win.length===2&&f.lose.length===2);
const partnerVon=(f,n)=>{const s=f.win.includes(n)?f.win:f.lose.includes(n)?f.lose:null;return s&&s.length===2?s.find(x=>x!==n):null};
function paarErgaenzen(k,n){const f=V.g.fields;if((k!=='hochzeit'&&k!=='reicher')||!paarOk(f))return;const p=partnerVon(f,n);if(p)f[PAAR[k]]=[p]}
/* Nach Änderung von Gewinnern/Verlierern: Partnerfelder passend nachziehen (Hochzeit bzw. Reicher geben den Ausschlag) */
function paareNachziehen(){const f=V.g.fields;if(!V.g||V.g.failed||tsz(blk())!==4)return;
  [['hochzeit','braut'],['reicher','armut']].forEach(([a,b])=>{if(!f[a].length)return;const p=paarOk(f)?partnerVon(f,f[a][0]):null;f[b]=p?[p]:[]})}
function why(k,f){
  if(k!=='win'&&k!=='lose'&&V.g&&!V.g.failed&&f===V.g.fields&&f.win.length+f.lose.length<tsz(blk())&&!Object.keys(F).some(j=>j!=='win'&&j!=='lose'&&f[j].length))return 'erst Gewinner/Verlierer';
  if((k==='hochzeit'||k==='braut')&&(f.armut.length||f.reicher.length))return 'nicht mit Armut';
  if((k==='armut'||k==='reicher')&&(f.hochzeit.length||f.braut.length))return 'nicht mit Hochzeit';
  if((k==='fuchs'||k==='fuchsX')&&f.schwein.length)return 'nicht mit Schweinen';
  if(k==='schwein'&&(f.fuchs.length||f.fuchsX.length))return 'nicht mit Fuchs';
  if((k==='braut'||k==='armut')&&V.g&&f===V.g.fields&&!V.g.failed&&tsz(blk())===4)return 'automatisch';
  if(NEED[k]&&!f[NEED[k]].length)return 'erst '+(k==='braut'?'Hochzeit':'Reicher');
  return ''}
const locked=(k,f)=>!!why(k,f);
function assign(k,n){const g=V.g,f=g.fields;if(f[k].includes(n))return;
  const side=x=>f.win.includes(x)?'w':f.lose.includes(x)?'l':'';
  if((k==='ansRe'&&f.ansKo.some(x=>x!==n&&side(x)===side(n)))||(k==='ansKo'&&f.ansRe.some(x=>x!==n&&side(x)===side(n)))){V.err='Ansage Re und Ansage Kontra kommen immer aus unterschiedlichen Parteien.';return}
  /* Bräute (bzw. Armut) nur aus der Partei der Hochzeit (bzw. des Reichen) */
  if(!g.failed&&(k==='braut'||k==='armut')){const h=f[k==='braut'?'hochzeit':'reicher'][0];
    if(h&&(n===h||!side(n)||side(n)!==side(h))){V.err=k==='braut'?`Als Braut kommt nur ein Partner von ${h} in Frage (dieselbe Partei).`:`Als Armut kommt nur ein Partner von ${h} in Frage (dieselbe Partei).`;return}}
  if((k==='win'||k==='lose')&&f[k].filter(x=>x!==n).length>=tsz(blk())-1){V.err=k==='win'?'Nicht alle können gewinnen – mindestens ein Spieler muss bei den Verlierern stehen.':'Nicht alle können verlieren – mindestens ein Spieler muss bei den Gewinnern stehen.';return}
  const w=why(k,f);if(w==='automatisch'){V.err=(k==='braut'?'Die Braut ergibt sich automatisch: Partner der Hochzeit.':'Die Armut ergibt sich automatisch: Partner des Reichen.');return}
  if(w==='erst Gewinner/Verlierer'){V.err=`Erst Gewinner und Verlierer vollständig eintragen (${tsz(blk())} Spieler), dann die übrigen Felder.`;return}
  if(w){V.err=/Schwein|Fuchs/.test(w)?'Schweine und Fuchs gibt es nicht im selben Spiel.':w.startsWith('nicht')?'Armut/Reicher und Hochzeit/Braut gibt es nicht im selben Spiel.':k==='braut'?'Erst die Hochzeit eintragen, dann die Braut.':'Erst den Reichen eintragen, dann die Armut.';return}
  const x=EXCL[k];if(x)f[x]=f[x].filter(y=>y!==n);if(k==='karl')f.karlX=[];if(k==='karlX')f.karl=[];
  f[k].push(n);const m=lim(k);if(m)while(f[k].length>m)f[k].shift();
  if(k==='win'||k==='lose')paareNachziehen();else paarErgaenzen(k,n);
  V.err=''}
function openGame(i){const b=blk();V.gi=i;V.g=i==null?G(0,false,true,{}):JSON.parse(JSON.stringify(b.games[i]));V.sel=null;V.err='';V.view='game'}
/* Fingerabdruck eines Blocks: gleicher Inhalt am gleichen Tag = Duplikat (Block-ID und Uhrzeit zählen nicht) */
function canon(v){return Array.isArray(v)?'['+v.map(canon).join(',')+']':v&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v)}
async function fingerprint(o){const c={};for(const k in o)if(!['_id','_rev','datum','hochgeladen'].includes(k))c[k]=o[k];c.tag=String(o.datum||'').slice(0,10);
  const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(canon(c)));return [...new Uint8Array(h)].slice(0,16).map(x=>x.toString(16).padStart(2,'0')).join('')}
/* Altdaten säubern: Firestore erlaubt keine Listen in Listen (z. B. braut: [["Frank"]] → ["Frank"]) */
function flatArrays(v,cnt){if(Array.isArray(v)){if(v.some(Array.isArray)){cnt.n++;v=v.flat(Infinity)}return v.map(x=>flatArrays(x,cnt))}
  if(v&&typeof v==='object'){const o={};for(const k in v)o[k]=flatArrays(v[k],cnt);return o}return v}
/* Mehrere Blöcke einer Gruppe am selben Tag: T1, T2, … – erst ab dem zweiten Block.
   Der bisher einzige Block des Tages bekommt dann nachträglich T1, der neue T2 usw. */
function dayNumber(group,date){
  const same=S.blocks.filter(x=>x.group===group&&x.date===date).sort((a,b)=>String(a.datum).localeCompare(String(b.datum)));
  if(!same.length)return '';
  const used=new Set(same.map(x=>(/^T(\d+)$/.exec(x.suffix||'')||[])[1]).filter(Boolean).map(Number));
  same.filter(x=>!x.suffix).forEach(x=>{let k=1;while(used.has(k))k++;x.suffix='T'+k;used.add(k)});
  return 'T'+(Math.max(0,...used)+1)}
/* Hilfen für Aktionen, die auf die Datenbank warten */
async function refresh(){D=await CLOUD.directory();store(KDIR,D);const me=D.users.find(u=>u.uid===SES.uid);if(me){SES={uid:me.uid,name:me.name,groups:me.groups,admin:me.admin};store(KSES,SES)}}
function run(fn,ok){V.err='';V.ok='';V.done='';V.busy=true;render();
  Promise.resolve().then(fn).then(()=>{V.busy=false;if(ok)V.ok=ok;else if(V.done)V.ok=V.done;render()})
    .catch(e=>{V.busy=false;V.err=(e&&e.message)||String(e);render()});return 'keep'}
/* Import: einzelne Blöcke, Listen von Blöcken (Gruppen-Export) oder Cloudant-Gesamtexport; Duplikate werden übersprungen */
async function bulk(files){V.log=[];V.busy=true;V.err='';V.ok='';V.prog='Lese Dateien …';render();
  let all=[];
  for(const f of files){
    try{const o=JSON.parse(await f.text());
      const list=Array.isArray(o)?o:Array.isArray(o.rows)?o.rows.map(r=>r.doc):Array.isArray(o.docs)?o.docs:[o];
      const ok=list.filter(d=>d&&Array.isArray(d.spiele)&&Array.isArray(d.spieler));
      if(list.length>ok.length)V.log.push('Hinweis: '+(list.length-ok.length)+' Einträge in '+f.name+' sind keine Spielblöcke und werden ignoriert.');
      all.push(...ok)}
    catch(e){V.log.push('✗ '+f.name+': keine gültige JSON-Datei')}}
  let neu=0,upd=0,same=0,dup=0,err=0;
  try{
    V.prog='Prüfe, was schon in der Datenbank liegt …';render();
    const byFp=new Map(),byId=new Map();
    (await CLOUD.listBlocks(SES)).forEach(x=>{byId.set(x.id,x);if(x.fp)byFp.set(x.fp,x.id)});
    // Ältere Einträge ohne Fingerabdruck einmalig nachrüsten, damit der Vergleich vollständig ist
    const miss=[...byId.values()].filter(x=>!x.fp);
    for(let k=0;k<miss.length;k++){V.prog=`Vergleichsdaten ergänzen: ${k+1} von ${miss.length} …`;if(k%5===0)render();
      try{const fp=await fingerprint(await CLOUD.getBlock(miss[k].id));await CLOUD.setFingerprint(miss[k].id,fp);miss[k].fp=fp;if(!byFp.has(fp))byFp.set(fp,miss[k].id)}catch(e){}}
    for(let i=0;i<all.length;i++){const t0=all[i],t=(t0.team||'?')+' '+localDate(t0.datum)+(t0.suffix?' '+t0.suffix:'');
      V.prog=`Block ${i+1} von ${all.length} …`;if(i%5===0)render();
      try{const cnt={n:0},o=flatArrays(t0,cnt),fp=await fingerprint(o),id=o._id||('fp-'+fp);
        if(cnt.n)V.log.push('ℹ '+t+': '+cnt.n+' verschachtelte '+(cnt.n===1?'Liste':'Listen')+' aus der alten App geglättet');
        // 1. Inhalt liegt schon in der Datenbank: unter derselben ID = unverändert, unter anderer ID = Duplikat
        if(byFp.has(fp)){if(byFp.get(fp)===id)same++;else{dup++;V.log.push('↷ '+t+': Duplikat eines vorhandenen Blocks, übersprungen')}continue}
        // 2. Neu oder geändert (gleiche ID, anderer Inhalt): hochladen
        const ex=byId.get(id);
        await CLOUD.uploadBlock(id,o,SES.name,fp);
        if(ex){upd++;V.log.push('⟳ '+t+': geändert, in der Datenbank aktualisiert')}else neu++;
        byFp.set(fp,id);byId.set(id,{id,fp})}
      catch(e){err++;V.log.push('✗ '+t+': '+e.message)}}
  }catch(e){V.err=e.message}
  V.busy=false;V.prog='';V.ok=`${neu} neu, ${upd} aktualisiert, ${same} unverändert übersprungen, ${dup} Duplikate übersprungen${err?', '+err+' Fehler':''}.`;render()}
const A={
  home(){V={view:'home'};close()},
  toBlock(){V.view='block';delete V.zurueck;close()},
  open(e){V={view:'block',bid:e.dataset.id,filter:''}},
  newBlock(){const g=myGroups();if(!g.length){sheet('<h2>Keine Gruppe</h2><p>Sie sind noch keiner Gruppe zugeordnet. Bitte beim Admin melden.</p><button class="btn" data-a="closeDlg">OK</button>');return 'keep'}V={view:'pick',pick:{group:g[0],order:[],guests:[],fixed:[]}}},
  seatOn(e){V.pick.order.push(e.dataset.n)},
  seatOff(e){V.pick.order=V.pick.order.filter(x=>x!==e.dataset.n)},
  mv(e){const o=V.pick.order,i=o.indexOf(e.dataset.n),j=i+ +e.dataset.d;if(j<0||j>=o.length)return;[o[i],o[j]]=[o[j],o[i]]},
  guest(){let v=document.getElementById('guest').value.trim();if(v&&!/\(G\)$/.test(v))v+='(G)';if(v&&!V.pick.order.includes(v)){V.pick.guests.push(v);V.pick.order.push(v)}},
  pickOk(){const P=V.pick;if(P.add){const b=blk(),cur=b.players[dealerAt(b,b.games.length)];b.players=P.order.slice();if(cur&&b.players[dealerAt(b,b.games.length)]!==cur){b.geber=b.geber||{};b.geber[b.games.length]=cur}save();V.view='block'}else{const b={id:uid()+uid(),datum:new Date().toISOString(),group:P.group,date:today(),suffix:dayNumber(P.group,today()),players:P.order.slice(),comment:'',closed:false,games:[]};S.blocks.push(b);save();V={view:'block',bid:b.id,filter:''}}},
  delBlock(e){const b=S.blocks.find(x=>x.id===e.dataset.id);sheet(`<h2>Block löschen?</h2><p>${esc(title(b))} mit ${b.games.length} Spielen wird von diesem Gerät entfernt.</p><div class="row"><button class="btn" data-a="closeDlg">Abbrechen</button><button class="btn red" data-a="delBlockOk" data-id="${b.id}">Löschen</button></div>`);return 'keep'},
  delBlockOk(e){S.blocks=S.blocks.filter(x=>x.id!==e.dataset.id);save();close()},
  newGame(){openGame(null)},
  editGame(e){openGame(+e.dataset.i)},
  val(e){V.g.value+= +e.dataset.d},
  re(e){V.g.reWon=e.dataset.v==='1'},
  bock(){V.g.bock=!V.g.bock},
  failed(){const an=!V.g.failed,id=V.g.id;V.g=G(0,false,true,{},{id,failed:an});V.sel=null;V.err=''},
  untag(e){const k=e.dataset.f,f=V.g.fields;if(why(k,f)==='automatisch')return;f[k]=f[k].filter(x=>x!==e.dataset.n);if(k==='win'||k==='lose')paareNachziehen();if(tsz(blk())===4&&!V.g.failed){if(k==='hochzeit')f.braut=[];if(k==='reicher')f.armut=[]}for(const d in NEED)if(locked(d,f))f[d]=[]},
  saveGame(){const g=V.g,b=blk();if(b.closed)return;
    if(g.failed){if(!Object.keys(FX).some(k=>g.fields[k].length)){V.err='Bitte den Verursacher in ein Feld legen.';return}g.value=0}
    else{if(!g.fields.win.length||!g.fields.lose.length){V.err='Gewinner und Verlierer fehlen noch.';return}
      if(g.bock&&Math.abs(g.value)%2){V.err='Ein Bockspiel braucht einen geraden Spielwert.';return}
      const n=g.fields.win.length+g.fields.lose.length;if(n<4){V.err='Es müssen mindestens 4 Spieler beteiligt sein.';return}
      if(g.fields.win.length>=tsz(b)||g.fields.lose.length>=tsz(b)){V.err='Gewinner und Verlierer: auf beiden Seiten muss mindestens ein Spieler stehen.';return}
      const fx=g.fields;if(fx.fuchs.length&&!fx.fuchsX.length){V.err='Fuchs gefangen: bitte auch eintragen, wer den Fuchs verloren hat.';return}
      if(fx.fuchsX.length&&!fx.fuchs.length){V.err='Fuchs verloren: bitte auch eintragen, wer den Fuchs gefangen hat.';return}
      const side=x=>fx.win.includes(x)?'w':fx.lose.includes(x)?'l':'';
      const fremd=[...new Set(Object.keys(F).filter(k=>k!=='win'&&k!=='lose').flatMap(k=>fx[k]).filter(x=>!side(x)))];
      if(fremd.length){V.err=`${fremd.join(', ')} ${fremd.length>1?'haben':'hat'} nicht mitgespielt. In den Feldern dürfen nur Gewinner oder Verlierer stehen.`;return}
      if(fx.ansRe.length&&fx.ansKo.length&&fx.ansRe.some(r=>fx.ansKo.some(k=>side(r)===side(k)))){V.err='Ansage Re und Ansage Kontra müssen aus unterschiedlichen Parteien kommen.';return}
      if(fx.braut.some(x=>fx.hochzeit.some(h=>side(h)!==side(x)))){V.err='Hochzeit und Braut müssen in derselben Partei sein.';return}
      if(fx.reicher.some(x=>fx.armut.some(a=>side(a)!==side(x)))){V.err='Armut und Reicher müssen in derselben Partei sein.';return}
      if(!fx.fuchs.every(a=>fx.fuchsX.some(c=>side(c)!==side(a)))||!fx.fuchsX.every(c=>fx.fuchs.some(a=>side(a)!==side(c)))){V.err='Fuchs: Zu jedem Fänger gehört ein Verlierer aus der anderen Partei (und umgekehrt).';return}}
    if(V.gi==null)b.games.push(g);else b.games[V.gi]=g;save();V.view='block'},
  setDealer(e){const b=blk(),n=e.dataset.n,nr=b.games.length+1;
    sheet(`<h2>Geber festlegen</h2><p>Soll <b>${esc(n)}</b> jetzt als Geber markiert werden? Er gibt Spiel ${nr}, danach wandert die Markierung wie gewohnt weiter.</p><div class="row"><button class="btn" data-a="closeDlg">Abbrechen</button><button class="btn pri" data-a="setDealerOk" data-n="${esc(n)}">Ja, als Geber markieren</button></div>`);return 'keep'},
  spende(e){const b=blk();if(!showEuro(b)||!b.closed)return 'keep';V.sp={n:e.dataset.n,v:extra(b,e.dataset.n)};spSheet();return 'keep'},
  spPlus(){V.sp.v=Math.min(999,V.sp.v+1);spSheet();return 'keep'},
  spMinus(){V.sp.v=Math.max(0,V.sp.v-1);spSheet();return 'keep'},
  spOk(){const b=blk(),n=V.sp.n;if(!b.closed)return;b.spende=b.spende||{};if(V.sp.v>0)b.spende[n]=V.sp.v;else delete b.spende[n];delete V.sp;save();close()},
  setDealerOk(e){const b=blk();b.geber=b.geber||{};b.geber[b.games.length]=e.dataset.n;save();close()},
  moveUp(){const b=blk(),i=V.gi;if(!(i>0)||b.closed)return;[b.games[i-1],b.games[i]]=[b.games[i],b.games[i-1]];save();V.gi=i-1;V.err=''},
  toGroups(){V={view:'groups'};close();if(CLOUD)return run(refresh)},
  toAktiv(){if(!(SES&&SES.admin))return;V={view:'aktiv',akt:null};close();if(CLOUD)return run(async()=>{await refresh();V.akt=await CLOUD.listAktiv()})},
  toUsers(){V={view:'users',uf:UF0()};close();if(CLOUD)return run(refresh)},
  toLocal(){V={view:'local',q:''};abgleich()},
  backLocal(){V={view:'local',q:V.q}},
  multi(e){const ids=[...document.querySelectorAll('.dbi:not([hidden])')].map(x=>x.dataset.id);
    if(!ids.length){V.err='Keine Blöcke angezeigt.';return}V={view:e.dataset.v,ids,q:V.q}},
  exportSel(){if(!(SES&&SES.admin))return;const ids=[...document.querySelectorAll('.dbi:not([hidden])')].map(x=>x.dataset.id);
    const bs=S.blocks.filter(b=>ids.includes(b.id));if(!bs.length){V.err='Keine Blöcke angezeigt.';return}
    const out=bs.map(toOld).sort((a,b)=>String(a.datum).localeCompare(String(b.datum)));
    const q=((document.getElementById('dq')||{}).value||'').trim();
    const fn=(q?q.replace(/\s+/g,'_').replace(/[^\w.\-äöüÄÖÜß]/g,''):'Alle_Spielbloecke')+'.json';
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(out,null,1)],{type:'application/json'}));a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},5000);
    V.err='';V.ok=`${out.length} ${out.length===1?'Block':'Blöcke'} exportiert: ${fn}`},
  toBackup(){V={view:'backup'};close()},
  backupGo(){if(!CLOUD){V.err='Dafür braucht das Gerät Internet.';return}
    return run(async()=>{V.prog='Lade die Liste aller Blöcke …';render();
      const list=await CLOUD.listBlocks(SES);const out=[];let bad=0;
      for(let i=0;i<list.length;i++){V.prog=`Lade Block ${i+1} von ${list.length} …`;if(i%5===0)render();
        try{const o=await CLOUD.getBlock(list[i].id);delete o.hochgeladen;out.push(o)}catch(e){bad++}}
      out.sort((a,b)=>String(a.datum).localeCompare(String(b.datum)));
      const fn='DoppelKopf_Gesamtexport_'+today()+'.json',txt=JSON.stringify(out,null,1);
      const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},5000);
      const groups=[...new Set(out.map(o=>o.team))].sort();
      V.prog='';V.done=`${out.length} Blöcke (${groups.join(', ')}) als „${fn}“ gespeichert, ${(txt.length/1048576).toFixed(1)} MB${bad?'. '+bad+' Blöcke konnten nicht gelesen werden':''}.`})},
  toBulk(){V={view:'bulk',log:[]};close()},
  toPw(){V={view:'pw'};close()},
  toHistory(){V={view:'history'};close()},
  toFarbe(){V={view:'farbe'};close()},
  toFarbeBlock(){V.view='farbe';V.zurueck='toBlock';close()},
  setFarbe(e){setzeFarbe(e.dataset.k);darstSenden()},
  toggleRand(){setzeRand(!rand());darstSenden()},
  setKopf(e){setzeKopf(e.dataset.k);darstSenden()},
  setTon(e){setzeTon(e.dataset.t);darstSenden()},
  setGroesse(e){setzeGroesse(e.dataset.g);darstSenden()},
  toLogin(){V={view:'login'}},
  login(){const n=val('ln'),p=document.getElementById('lp').value;V.ln=n;V.ok='';
    if(!CLOUD){V.err='Keine Verbindung zur Datenbank. Bitte Internet prüfen.';return}
    if(!n||!p){V.err='Bitte Name und Kennwort eingeben.';return}
    return run(async()=>{const me=profilAnmelden(await CLOUD.login(n,p));SES=me;store(KSES,me);try{D=await CLOUD.directory();store(KDIR,D)}catch(e){}V={view:'home'}})},
  logout(){close();return run(async()=>{if(CLOUD)await CLOUD.logout();SES=null;store(KSES,null);V={view:'login'}})},
  pwOk(){const o=document.getElementById('po').value,n=document.getElementById('pn').value,n2=document.getElementById('pn2').value;
    if(n.length<8){V.err='Das neue Kennwort braucht mindestens 8 Zeichen.';return}if(n!==n2){V.err='Die beiden neuen Kennwörter stimmen nicht überein.';return}if(!CLOUD){V.err='Dafür braucht das Gerät Internet.';return}
    return run(()=>CLOUD.changePassword(o,n),'Kennwort geändert.')},
  refreshDir(){close();if(!CLOUD){V.err='Dafür braucht das Gerät Internet.';return}return run(refresh,'Nutzer und Gruppen aktualisiert.')},
  tgEuro(e){const g=e.dataset.g,on=!D.groups[g].euro;return run(async()=>{await CLOUD.saveGroup(g,{euro:on});await refresh()})},
  addGroup(){const v=val('ng');V.ok='';
    if(!v){V.err='Bitte einen Namen eingeben.';return}
    if(v.includes('/')){V.err='Der Name darf keinen Schrägstrich enthalten.';return}
    if(Object.keys(D.groups).some(g=>g.toLowerCase()===v.toLowerCase())){V.err='Diese Gruppe gibt es schon.';return}
    return run(async()=>{await CLOUD.saveGroup(v,{euro:false});await refresh()},'Gruppe „'+v+'“ angelegt.')},
  ufG(e){keepUF();const g=e.dataset.g,a=V.uf.groups;V.uf.groups=a.includes(g)?a.filter(x=>x!==g):[...a,g];V.ok=''},
  ufAdm(){keepUF();V.uf.admin=!V.uf.admin;V.ok=''},
  editUser(e){const x=D.users.find(u=>u.uid===e.dataset.u);V.uf={name:x.name,groups:x.groups.slice(),edit:x.uid,admin:x.admin,pw:'',pw2:''};V.err='';V.ok='';setTimeout(()=>document.getElementById('uform')?.scrollIntoView({block:'start'}),0)},
  ufNew(){V.uf=UF0();V.err='';V.ok=''},
  saveUser(){keepUF();const u=V.uf,name=u.name.trim();V.ok='';
    if(!name){V.err='Bitte einen Namen eingeben.';return}
    if(!u.edit){
      if(D.users.some(x=>CLOUD.slug(x.name)===CLOUD.slug(name))){V.err='Diesen Namen gibt es schon.';return}
      if(u.pw.length<8){V.err='Das Kennwort braucht mindestens 8 Zeichen.';return}
      if(u.pw!==u.pw2){V.err='Die beiden Kennwörter stimmen nicht überein.';return}}
    if(!u.groups.length&&!u.admin){V.err='Bitte mindestens eine Gruppe auswählen.';return}
    if(u.edit===SES.uid&&!u.admin){V.err='Sie können sich nicht selbst die Admin-Rechte nehmen.';return}
    return run(async()=>{
      if(u.edit)await CLOUD.saveUser(u.edit,{groups:u.groups,admin:u.admin});else await CLOUD.createUser(name,u.pw,u.groups,u.admin);
      await refresh();V.uf=UF0()},u.edit?'Änderungen für '+name+' gespeichert.':'Nutzer '+name+' angelegt. Er meldet sich mit „'+name+'“ und dem Kennwort an.')},
  delUser(){const u=V.uf;if(u.edit===SES.uid){V.err='Sie können sich nicht selbst löschen.';return}
    sheet(`<h2>${esc(u.name)} löschen?</h2><p>Das Profil wird entfernt, ${esc(u.name)} kann die App dann nicht mehr nutzen. Seine Spiele in den Blöcken bleiben erhalten.</p><p class="proto">Den Anmelde-Zugang bitte zusätzlich in der Firebase-Konsole löschen (Sicherheit → Authentication → Nutzer).</p><div class="row"><button class="btn" data-a="closeDlg">Abbrechen</button><button class="btn red" data-a="delUserOk">Löschen</button></div>`);return 'keep'},
  delUserOk(){const u=V.uf;close();return run(async()=>{await CLOUD.deleteUser(u.edit);await refresh();V.uf=UF0()},u.name+' gelöscht.')},
  resetPw(){const u=V.uf;
    sheet(`<h2>Kennwort von ${esc(u.name)} zurücksetzen</h2>
    <p><b>1.</b> In der Firebase-Konsole: <b>Sicherheit → Authentication → Nutzer</b>. Die Zeile mit der Kennung <code>${esc(CLOUD.slug(u.name))}@…</code> suchen, rechts auf ⋮ und <b>„Konto löschen“</b>.</p>
    <p><b>2.</b> Danach hier auf „Weiter“ tippen. ${esc(u.name)} wird mit denselben Gruppen neu angelegt, Sie vergeben nur ein neues Kennwort. Seine Spiele bleiben erhalten.</p>
    <div class="row"><button class="btn" data-a="closeDlg">Abbrechen</button><button class="btn pri" data-a="resetPwOk">Weiter</button></div>`);return 'keep'},
  resetPwOk(){const u=V.uf;close();return run(async()=>{await CLOUD.deleteUser(u.edit);await refresh();V.uf={name:u.name,groups:u.groups,edit:null,admin:u.admin,pw:'',pw2:''}},'Jetzt ein neues Kennwort für '+u.name+' eingeben und „Nutzer anlegen“ tippen.')},
  editInfo(){const six=tsz(blk())===6;sheet(`<h2>Hinweise zur Eingabe</h2><ul class="tips">
    <li><b>Eintragen:</b> Spieler auf ein Feld ziehen oder erst Spieler, dann Feld antippen</li>
    <li><b>Entfernen:</b> Name im Feld antippen</li>
    <li><b>Begrenzte Felder</b> („· 1“ oder „max.“): eingetragener Spieler wird durch neuen Spieler ersetzt</li>
    ${six?'<li>Bei 6 Spielern gibt es keine Armut.</li>':''}
  </ul><button class="btn pri" data-a="closeDlg" style="width:100%">OK</button>`);return 'keep'},
  blockInfo(){const b=blk();sheet(`<h2>Hinweise zum Spielzettel</h2><ul class="tips">
    <li><b>Neues Spiel eintragen:</b> + oben rechts</li>
    <li><b>Spiel bearbeiten:</b> Zeile antippen. Bei abgeschlossenem Block nur ansehen.</li>
    ${geberOn(b)?'<li><b>Geber neu setzen:</b> Namen in der Kopfzeile antippen. Gelber Name = gibt als Nächstes.</li>':''}
    <li><b>Filter:</b> unter dem Block. Gelb umrandet sind die passenden Spiele (Nummer) und die Spieler, die es betrifft. Die Zeile ganz unten zählt zusammen.</li>
    <li><b>Spiel kam nicht zustande:</b> Zeile durchgestrichen, dunkelgrau = Verursacher, hellgrau = die anderen. Hellgrau heißt auch: hat nicht mitgespielt.</li>
  </ul><button class="btn pri" data-a="closeDlg" style="width:100%">OK</button>`);return 'keep'},
  menuBlock(){const b=blk();sheet(`<h2>${esc(title(b))}</h2><div class="menu">
    <div class="g2"><button data-a="toBlock">Spielzettel</button><button data-a="toStats">Statistik</button><button data-a="toChart">Chart</button><button data-a="toBilanz">Bilanz</button></div><hr>
    <button class="mi" data-a="comment">Kommentar${ic.bubble}</button><button class="mi" data-a="addPlayer" ${b.closed?'disabled':''}>Spieler & Sitzplätze${ic.chair}</button><button class="mi" data-a="toggleClose">${b.closed?'Block aufschließen'+ic.locko:'Block abschließen'+ic.lockc}</button><hr>
    <button class="mi" data-a="export">Block exportieren${ic.dl}</button>${SES&&SES.admin?`<button class="mi" data-a="upload" ${b.closed?'':'disabled'}>In Datenbank hochladen${b.closed?'':' (erst abschließen)'}${ic.cloudup}</button>`:''}<hr><button class="mi" data-a="toFarbeBlock">Darstellung${ic.palette}</button><button class="mi weg" data-a="home">Hauptmenü${ic.door}</button></div>`);return 'keep'},
  menuHome(){const a=SES&&SES.admin;sheet(`<h2>Menü</h2><div class="menu">
    ${a?`<div class="adm"><div class="admk">Admin</div><div class="g2"><button class="mi" data-a="toGroups">Gruppen${ic.groups}</button><button class="mi" data-a="toUsers">Nutzer${ic.user}</button><button class="mi" data-a="toBulk">Alte Blöcke importieren${ic.imp}</button><button class="mi" data-a="toBackup">Gesamtexport / Sicherung${ic.dl}</button></div><button class="mi" data-a="toAktiv">Nutzeraktionen${ic.pulse}</button></div><hr>`:''}
    <button class="mi" data-a="toFarbe">Darstellung${ic.palette}</button><button class="mi" data-a="toHistory">Versionshistorie${ic.hist}</button><button class="mi" data-a="toPw">Kennwort ändern${ic.key}</button><button class="mi weg" data-a="logout">Abmelden${ic.logout}</button></div><p class="proto" style="text-align:center">Version ${typeof APP_VERSION!=='undefined'?APP_VERSION+' vom '+APP_DATE:''} · <a href="#" data-a="reloadApp">neueste Version laden</a></p>`);return 'keep'},
  reloadApp(){close();sheet('<h2>Lade die neueste Version …</h2><p>Ihre Blöcke und Ihre Anmeldung bleiben erhalten.</p>');
    (async()=>{try{
      await Promise.all(['./','index.html','js/app.js','js/cloud.js','js/firebase-config.js','css/app.css','sw.js','manifest.webmanifest'].map(f=>fetch(f,{cache:'reload'}).catch(()=>{})));
      const ks=await caches.keys();await Promise.all(ks.filter(k=>k.startsWith('doko-')).map(k=>caches.delete(k)));
      const rs=navigator.serviceWorker&&navigator.serviceWorker.getRegistrations?await navigator.serviceWorker.getRegistrations():[];await Promise.all(rs.map(r=>r.unregister()));
    }catch(e){}location.reload()})();return 'keep'},
  dbLoad(){close();if(!CLOUD){sheet('<h2>Keine Verbindung</h2><p>Zum Laden aus der Datenbank braucht das Gerät Internet.</p><button class="btn" data-a="closeDlg">OK</button>');return 'keep'}
    V={view:'dbload',list:null};return run(async()=>{V.list=await CLOUD.listBlocks(SES)})},
  dl(e){const id=e.dataset.id,here=S.blocks.find(b=>b.oldId===id);
    if(here&&!e.dataset.force){sheet(`<h2>Block überschreiben?</h2><p>${esc(title(here))} liegt schon auf diesem Gerät. Mit der Fassung aus der Datenbank ersetzen? Änderungen, die nur auf diesem Gerät gemacht wurden, gehen dabei verloren.</p><div class="row"><button class="btn" data-a="closeDlg">Abbrechen</button><button class="btn red" data-a="dl" data-id="${esc(id)}" data-force="1">Ersetzen</button></div>`);return 'keep'}
    close();return run(async()=>{let o;
      try{o=await CLOUD.getBlock(id)}catch(err){if(err.code!=='not-found')throw err;
        if(SES.admin){await CLOUD.deleteBlock(id);V.list=V.list.filter(x=>x.id!==id);V.ok='Dieser Block existiert nicht mehr in der Datenbank. Der übrig gebliebene Listeneintrag wurde entfernt.';return}
        throw new Error('Dieser Block existiert nicht mehr in der Datenbank.')}
      const b=fromOld(o);b.oldId=id;b.hoch=sig(b);const i=S.blocks.findIndex(x=>x.oldId===id);if(i>=0){b.id=S.blocks[i].id;S.blocks[i]=b}else S.blocks.push(b);save();V={view:'block',bid:b.id,filter:''}})},
  loadAll(){const ids=[...document.querySelectorAll('.dbi:not([hidden])')].map(x=>x.dataset.id);
    const todo=ids.filter(id=>!S.blocks.some(b=>b.oldId===id)),skip=ids.length-todo.length;
    if(!todo.length){V.ok='Alle angezeigten Blöcke sind schon auf diesem Gerät.';V.err='';return}
    return run(async()=>{let n=0,bad=0;
      for(let i=0;i<todo.length;i++){V.prog=`Lade Block ${i+1} von ${todo.length} …`;render();
        try{const b=fromOld(await CLOUD.getBlock(todo[i]));b.oldId=todo[i];b.hoch=sig(b);S.blocks.push(b);n++;if(n%10===0)save()}catch(e){bad++}}
      save();V.prog='';V.done=`${n} ${n===1?'Block':'Blöcke'} aufs Gerät geladen${skip?', '+skip+' waren schon da':''}${bad?', '+bad+' konnten nicht geladen werden':''}.`},'')},
  dbDel(e){const id=e.dataset.id;
    sheet(`<h2>Aus der Datenbank löschen?</h2><p><b>${esc(e.dataset.t)}</b> wird endgültig aus der Datenbank gelöscht. Eine Kopie auf diesem Gerät bleibt erhalten.</p><div class="row"><button class="btn" data-a="closeDlg">Abbrechen</button><button class="btn red" data-a="dbDelOk" data-id="${esc(id)}">Löschen</button></div>`);return 'keep'},
  dbDelOk(e){const id=e.dataset.id;close();return run(async()=>{await CLOUD.deleteBlock(id);V.list=V.list.filter(x=>x.id!==id);S.blocks.forEach(b=>{if(b.oldId===id){delete b.oldId;delete b.hoch}});save()},'Block aus der Datenbank gelöscht.')},
  upload(){if(!SES.admin)return;const b=blk();if(!b.closed){sheet('<h2>Noch nicht abgeschlossen</h2><p>Nur abgeschlossene Blöcke können hochgeladen werden.</p><button class="btn" data-a="closeDlg">OK</button>');return 'keep'}
    sheet(`<h2>In Datenbank hochladen?</h2><p>${esc(title(b))} mit ${b.games.length} Spielen wird in die Datenbank geladen. Eine dort vorhandene Fassung wird ersetzt.</p><div class="row"><button class="btn" data-a="closeDlg">Abbrechen</button><button class="btn pri" data-a="uploadOk">Hochladen</button></div>`);return 'keep'},
  uploadOk(){const b=blk(),id=b.oldId||b.id;if(!b.closed)return 'keep';
    if(!CLOUD){sheet('<h2>Keine Verbindung</h2><p>Zum Hochladen braucht das Gerät Internet.</p><button class="btn" data-a="closeDlg">OK</button>');return 'keep'}
    sheet('<h2>Lade hoch …</h2><p>Bitte warten.</p>');
    fingerprint(toOld(b)).then(fp=>CLOUD.uploadBlock(id,toOld(b),SES.name,fp)).then(()=>{b.oldId=id;b.hoch=sig(b);save();sheet(`<h2>Hochgeladen</h2><p>${esc(title(b))} ist jetzt in der Datenbank.</p><button class="btn pri" data-a="closeDlg">OK</button>`)})
      .catch(e=>sheet(`<h2>Hat nicht geklappt</h2><p>${esc(e.message)}</p><button class="btn" data-a="closeDlg">OK</button>`));return 'keep'},
  toStats(){V.view='stats';close()},toBilanz(){V.view='bilanz';close()},toChart(){V.view='chart';close()},
  toggleClose(){const b=blk();b.closed=!b.closed;save();close();V.view='block'},
  addPlayer(){const b=blk();close();V.view='pick';V.pick={add:true,group:b.group,order:b.players.slice(),guests:[],fixed:b.players.slice()}},
  comment(){const b=blk();sheet(`<h2>Kommentar</h2><textarea id="cmt" class="inp" style="font:16px Barlow,sans-serif;min-height:110px">${esc(b.comment)}</textarea><div class="row" style="margin-top:10px"><button class="btn" data-a="closeDlg">Abbrechen</button><button class="btn pri" data-a="commentOk">Speichern</button></div>`);return 'keep'},
  commentOk(){blk().comment=document.getElementById('cmt').value.trim();save();close()},
  export(){const b=blk(),txt=JSON.stringify(toOld(b),null,4),fn=('DoppelKopf_'+b.group+'_'+b.date+(b.suffix?'_'+b.suffix:'')+'.json').replace(/[^\w.\-äöüÄÖÜß]/g,'_');
    try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'application/json'}));a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000)}catch(e){}
    sheet(`<h2>Export</h2><p>Die Datei <b>${esc(fn)}</b> wird heruntergeladen (Format der bisherigen App). Falls nicht, hier kopieren:</p><textarea id="exp" class="inp" readonly>${esc(txt)}</textarea><div class="row" style="margin-top:10px"><button class="btn pri" data-a="copy">Kopieren</button><button class="btn" data-a="closeDlg">Schließen</button><span id="cpd" class="proto"></span></div>`);return 'keep'},
  copy(){const t=document.getElementById('exp').value;navigator.clipboard?.writeText(t).then(()=>{document.getElementById('cpd').textContent='Kopiert.'}).catch(()=>{document.getElementById('exp').select();document.getElementById('cpd').textContent='Bitte manuell kopieren.'});return 'keep'},
  import(){sheet(`<h2>Spielblock aus Datei laden</h2><input type="file" id="file" accept=".json,application/json" class="inp"><p class="proto">oder JSON einfügen:</p><textarea id="imp" class="inp"></textarea><p id="ie" class="err"></p><div class="row"><button class="btn" data-a="closeDlg">Abbrechen</button><button class="btn pri" data-a="importOk">Laden</button></div>`);
    document.getElementById('file').addEventListener('change',ev=>{const f=ev.target.files[0];if(f)f.text().then(t=>document.getElementById('imp').value=t)});return 'keep'},
  importOk(){try{const o=JSON.parse(document.getElementById('imp').value);let b;
      if(Array.isArray(o.spiele)&&Array.isArray(o.spieler))b=fromOld(o);
      else if(Array.isArray(o.players)&&Array.isArray(o.games)){o.games.forEach(g=>{g.fields=Object.assign(emptyF(),g&&g.fields||{});for(const k in g.fields)g.fields[k]=arr(g.fields[k])});b=fromOld(toOld(Object.assign({},o,{oldId:'',group:str(o.group),suffix:str(o.suffix),date:str(o.date),comment:str(o.comment)})))}
      else throw 0;
      S.blocks.push(b);save();close();V={view:'block',bid:b.id,filter:''}}
    catch(e){document.getElementById('ie').textContent='Das ist kein Spielblock in diesem Format.';return 'keep'}},
  closeDlg(){close();return 'keep'}
};

document.addEventListener('click',e=>{
  const ov=e.target.classList?.contains('ov');if(ov){close();return}
  const el=e.target.closest('[data-a]');
  if(el&&!el.classList.contains('ov')){const f=A[el.dataset.a];if(f){const r=f(el);if(r!=='keep')render();else if(el.dataset.a==='closeDlg'||el.dataset.a==='delBlockOk'||el.dataset.a==='commentOk')render();return}}
  if(V.view==='game'){const fd=e.target.closest('.field');if(fd&&V.sel){assign(fd.dataset.f,V.sel);render()}}
});
document.addEventListener('change',e=>{if(e.target.id==='bulkf'&&e.target.files.length&&CLOUD){bulk([...e.target.files]);return}const k=e.target.dataset.ch;if(k==='flt'){V.filter=e.target.value;render()}if(k==='grp'){V.pick.group=e.target.value;V.pick.order=[];render()}});
function applyFilter(){const q=(V.q||'').toLowerCase().split(/\s+/).filter(Boolean);let n=0;
  document.querySelectorAll('.dbi').forEach(x=>{const h=!q.every(w=>x.dataset.t.includes(w));x.hidden=h;if(!h)n++});
  const c=document.getElementById('dqn');if(c)c.textContent=n+(q.length?(n===1?' passender':' passende'):'')+(n===1?' Block':' Blöcke');
  const b=document.getElementById('dqall');if(b)b.textContent='Alle laden ('+n+')'}
document.addEventListener('input',e=>{if(e.target.id==='dq'){V.q=e.target.value;applyFilter()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches?.('input')){const go={ln:'login',lp:'login',po:'pwOk',pn:'pwOk',pn2:'pwOk',ng:'addGroup'}[e.target.id];if(go){e.preventDefault();const r=A[go]({dataset:{}});if(r!=='keep')render();return}}if((e.key==='Enter'||e.key===' ')&&V.view==='game'){const c=e.target.closest?.('.chip');if(c){V.sel=V.sel===c.dataset.p?null:c.dataset.p;render();e.preventDefault()}const fd=e.target.closest?.('.field');if(fd&&V.sel&&e.target===fd){assign(fd.dataset.f,V.sel);render();e.preventDefault()}}});

/* Drag & Drop per Finger/Maus */
let drag=null;
document.addEventListener('pointerdown',e=>{const c=e.target.closest('.chip');if(!c||V.view!=='game')return;drag={n:c.dataset.p,x:e.clientX,y:e.clientY,on:false,el:c};c.setPointerCapture?.(e.pointerId)});
document.addEventListener('pointermove',e=>{if(!drag)return;if(!drag.on&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8){drag.on=true;drag.gh=drag.el.cloneNode(true);drag.gh.classList.add('ghost');document.body.appendChild(drag.gh)}
  if(drag.on){drag.gh.style.left=e.clientX+'px';drag.gh.style.top=e.clientY+'px';document.querySelectorAll('.field.drop').forEach(x=>x.classList.remove('drop'));const f=document.elementFromPoint(e.clientX,e.clientY)?.closest('.field');if(f)f.classList.add('drop');
    if(e.clientY>innerHeight-90)scrollBy(0,12);else if(e.clientY<140)scrollBy(0,-12)}});
const endDrag=e=>{if(!drag)return;const d=drag;drag=null;if(d.on){d.gh.remove();const f=document.elementFromPoint(e.clientX,e.clientY)?.closest('.field');if(f)assign(f.dataset.f,d.n);render()}else{V.sel=V.sel===d.n?null:d.n;render()}};
document.addEventListener('pointerup',endDrag);
document.addEventListener('pointercancel',()=>{if(drag?.gh)drag.gh.remove();drag=null;document.querySelectorAll('.field.drop').forEach(x=>x.classList.remove('drop'))});

/* Datenbank-Baustein anbinden (lädt im Hintergrund; ohne Internet arbeitet die App mit den gespeicherten Daten weiter) */
function cloudReady(){CLOUD=window.Cloud;
  CLOUD.onAuth(async u=>{
    if(!u){if(SES){SES=null;store(KSES,null)}V={view:'login'};render();return}
    try{const me=profilAnmelden(await CLOUD.me());SES=me;store(KSES,me);D=await CLOUD.directory();store(KDIR,D)}
    catch(e){if(e.code==='no-profile'){await CLOUD.logout();return}}
    if(V.view==='login')V={view:'home'};render()});
  render()}
if(window.Cloud)cloudReady();else window.addEventListener('doko-cloud',cloudReady,{once:true});

render();
bootStorage();
}

/* Offline-Unterstützung: Service Worker registrieren */
/* Neue Versionen: Der Service Worker lädt sie im Hintergrund, die App zeigt dann einen Hinweis zum Neuladen */
function showUpdate(){if(document.getElementById('upd'))return;const b=document.createElement('button');b.id='upd';b.className='upd';
  b.textContent='Neue Version verfügbar – hier tippen zum Laden';b.addEventListener('click',()=>location.reload());document.body.appendChild(b)}
if('serviceWorker' in navigator&&location.protocol==='https:'){
  const hadController=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{
    const check=()=>reg.update().catch(()=>{});
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')check()});
    setInterval(check,30*60*1000)}).catch(()=>{});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadController)showUpdate()});
}
