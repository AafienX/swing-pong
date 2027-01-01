{
/* ---------- data ---------- */
const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const isTe=s=>/[\u0c00-\u0c7f]/.test(s);
const W={};
for(const c of COURSE){c.ids=c.w.split('\n').map((l,i)=>{const [te,en,ty,ex,exen]=l.split('|'),id=c.n+'_'+(i+1);W[id]={id,ch:c.n,te,en,ty,ex,exen};return id});const h=Math.ceil(c.ids.length/2);c.half=[c.ids.slice(0,h),c.ids.slice(h)]}
const TYPES={n:'noun',v:'verb',a:'describing word',p:'pronoun',q:'question word',x:'phrase',c:'little word','#':'number'};
const GAP=[0,1,3,7,14,30,60],LEVEL=['New','New','Learning','Learning','Strong','Strong','Solid'];
const pad=n=>String(n).padStart(2,'0'),dkey=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const dayNo=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- saving: kept in this browser and in the person's own private area of the page's database.
   Every entry carries t (when it changed); the newer one wins when two devices disagree. ---------- */
const S={w:{},c:{},k:{},y:{},g:{}},KEY='maata-v1';
try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');for(const p in S)Object.assign(S[p],o[p]||{})}catch{}
let coll=null,ready=false,saveState='Saved in this browser',pushT=0,pushing=false;const dirty=new Set();
const docOf=(p,id)=>p==='w'?'w'+(W[id]?W[id].ch:'own'):p==='c'?'own':p==='k'?'steps':p==='y'?'days'+id.slice(0,4):'prefs';
const partOf=d=>d==='own'?'c':d==='steps'?'k':d==='prefs'?'g':d.startsWith('days')?'y':'w';
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
function put(p,id,v){S[p][id]={...S[p][id],...v,t:Date.now()};keep();dirty.add(docOf(p,id));clearTimeout(pushT);pushT=setTimeout(push,1200)}
async function push(){
  if(!coll||!ready||pushing||!dirty.size)return;pushing=true;
  for(const d of [...dirty]){dirty.delete(d);const p=partOf(d),v={};for(const id in S[p])if(docOf(p,id)===d)v[id]=S[p][id];
    const body=JSON.parse(JSON.stringify({v}));
    try{await coll.doc(d).update(body);saveState='Saved to your account'}
    catch(e){try{if(e?.code!=='invalid_argument')throw e;await coll.doc(d).set(body);saveState='Saved to your account'}
      catch(f){saveState='Saved in this browser only';if(f?.code==='unavailable'||f?.code==='resource_exhausted'){dirty.add(d);setTimeout(push,15000);break}}}}
  pushing=false;if(dirty.size){clearTimeout(pushT);pushT=setTimeout(push,1500)}
}
function pull(snap){
  let ch=false;const seen={w:{},c:{},k:{},y:{},g:{}};
  for(const d of snap.docs){const p=partOf(d.id),v=d.data()?.v||{};for(const id in v){const r=v[id],l=S[p][id];seen[p][id]=r;
    if(p==='y'&&l){const m={};for(const f of ['s','q','n','c'])m[f]=Math.max(l[f]||0,r[f]||0);if(['s','q','n','c'].some(f=>(l[f]||0)<m[f])){S.y[id]={...l,...m};ch=true}}
    else if(!l||(r.t||0)>(l.t||0)){S[p][id]=JSON.parse(JSON.stringify(r));ch=true}}}
  if(!snap.metadata.fromCache){ready=true;saveState='Saved to your account';
    for(const p in S)for(const id in S[p]){const r=seen[p][id],l=S[p][id];if(!r||(p==='y'?(l.s||0)>(r.s||0)||(l.q||0)>(r.q||0):(l.t||0)>(r.t||0)))dirty.add(docOf(p,id))}
    push()}
  if(ch){keep();prefs();const h=route()[0];if(['today','chapters','words','progress','ch','quiz'].includes(h)&&!/INPUT|SELECT/.test(document.activeElement?.tagName))draw(false)}
}
const use=n=>window.claude?.use?window.claude.use(n).catch(()=>null):Promise.resolve(null);
Promise.all([use('db'),use('user')]).then(async([db,user])=>{const id=db&&user&&await user.id();if(!id)return;coll=db.collection('data/users/'+id);coll.onSnapshot(pull,()=>{coll=null;saveState='Saved in this browser only'})});

/* ---------- words, strength, days ---------- */
const word=id=>W[id]||(S.c[id]&&!S.c[id].z?{id,ch:0,te:S.c[id].te,en:S.c[id].en,ty:'n',ex:S.c[id].ex||'',exen:''}:null);
const bank=()=>Object.keys(S.w).filter(id=>!S.w[id].z&&word(id));
const due=()=>bank().filter(id=>S.w[id].d<=dayNo());
const bump=(f,n=1)=>{const k=dkey();put('y',k,{[f]:((S.y[k]||{})[f]||0)+n})};
function learn(id,l=1){const o=S.w[id];if(o&&!o.z)return;put('w',id,{l,d:dayNo()+GAP[l],r:o?.r||0,x:o?.x||0,s:o?.s||0,a:Date.now(),z:0});bump('n')}
function grade(id,ok){
  const e=S.w[id];bump('q');if(ok)bump('c');if(!e||e.z)return;const T=dayNo();
  if(ok){const up=e.d<=T;put('w',id,{r:(e.r||0)+1,...(up?{l:Math.min(6,e.l+1),d:T+GAP[Math.min(6,e.l+1)]}:{})})}
  else{const l=Math.max(1,e.l-2);put('w',id,{x:(e.x||0)+1,l,d:T+1})}
}
const weak=id=>{const e=S.w[id];return e.l<=1||(e.x||0)>(e.r||0)};
const goal=()=>S.g.goal?.v||20,mins=k=>Math.floor((S.y[k]?.s||0)/60);
function streak(){let n=0,i=0;const on=k=>S.y[k]&&((S.y[k].s||0)>=60||S.y[k].q);if(!on(dkey()))i=-1;while(on(dkey(i))){n++;i--}return n}
let act=Date.now(),sec=0;for(const e of ['pointerdown','keydown','scroll'])addEventListener(e,()=>act=Date.now(),{passive:true});
setInterval(()=>{if(document.visibilityState==='visible'&&Date.now()-act<6e4){sec+=5;if(sec>=30){bump('s',sec);sec=0}}},5000);

/* ---------- the installable site (outside Claude): home-screen install, offline copy ---------- */
const site=!window.claude?.use,inApp=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;let ask2=null;
if(site){if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.storage?.persist?.().catch(()=>{});
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask2=e;if(['today','more'].includes(route()[0]))draw(false)});
  addEventListener('appinstalled',()=>{ask2=null;toast('Maata is on your home screen');if(route()[0]!=='play')draw(false)})}
const installBox=()=>!site||inApp?'':`<section class="det"><h3>Put Maata on your home screen</h3><p>It opens full screen and works without internet.</p>${ask2?`<div>${btn('install','Install app')}</div>`:/iPhone|iPad/.test(navigator.userAgent)?'<p>In Safari, tap Share, then Add to Home Screen.</p>':'<p>In Chrome, open the menu and tap Add to Home screen.</p>'}</section>`;

/* ---------- moving progress between the Claude page, the app and other devices ---------- */
const b64=u=>btoa(Array.from(u,c=>String.fromCharCode(c)).join('')).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const pipe=(u,T)=>new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer().then(b=>new Uint8Array(b));
const packUp=async()=>'M1.'+b64(await pipe(new TextEncoder().encode(JSON.stringify(S)),new CompressionStream('deflate-raw')));
async function unpack(code){const m=code.match(/M1\.([\w-]+)/);if(!m)throw 0;
  const u=Uint8Array.from(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),o=JSON.parse(new TextDecoder().decode(await pipe(u,new DecompressionStream('deflate-raw')))),out={};
  const num=['l','d','r','x','s','a','t','z','q','n','c'],str=['te','en','ex'];
  for(const p in S){out[p]={};for(const [id,e] of Object.entries(o[p]||{})){if(!e||typeof e!=='object'||id.length>40||id==='__proto__')continue;const v={};
    for(const f of num)if(Number.isFinite(e[f]))v[f]=e[f];for(const f of str)if(typeof e[f]==='string')v[f]=e[f].slice(0,300);if(['number','string'].includes(typeof e.v))v.v=e.v;
    if(p==='w')v.l=Math.min(6,Math.max(0,v.l||0)),v.d=v.d||0;if(p==='c'&&!(v.te&&v.en))continue;out[p][id]=v}}
  return out}
let inbox=null;
function merge(o){for(const p in o)for(const id in o[p]){const n=o[p][id],l=S[p][id];
  if(p==='y'){const m={...l,t:Math.max(l?.t||0,n.t||0)};for(const f of ['s','q','n','c'])m[f]=Math.max(l?.[f]||0,n[f]||0);S.y[id]=m}
  else if(!l||(n.t||0)>(l.t||0))S[p][id]=n;else continue;dirty.add(docOf(p,id))}keep();push()}
async function fromLink(){const m=location.hash.match(/^#load=(.+)/);if(!m)return;const c=m[1];history.replaceState(null,'','#today');try{inbox=await unpack(c)}catch{toast('That progress link is incomplete')}draw(true)}
const inboxBox=()=>inbox?`<section class="tip" style="display:grid;gap:10px"><h3>Progress to add</h3><p>${Object.keys(inbox.w).filter(i=>!inbox.w[i].z).length} words are ready to go into this app. Anything newer already here is kept.</p><div class="row">${btn('take','Add them')}${btn('leave','Not now','s')}</div></section>`:'';

/* ---------- steps ---------- */
const STEPS=[['w1','Words, first half'],['w2','Words, second half'],['p','How sentences work'],['d','Conversation'],['c','Chapter check']];
const has=k=>!!(S.k[k]&&S.k[k].v),doneN=n=>STEPS.filter(s=>has(`c${n}-${s[0]}`)).length,finish=k=>{if(k&&!has(k))put('k',k,{v:1})};
const nextCh=()=>COURSE.find(c=>doneN(c.n)<5)||COURSE[15];
const stepHref=(n,s)=>s==='p'?`#ch-${n}-pattern`:s==='d'?`#ch-${n}-talk`:null;

/* ---------- small pieces ---------- */
const ro=te=>isTe(te)?roman(te):te;
const tx=(te,c='')=>`<span class="tx ${c}"><span class="ro">${esc(ro(te))}</span>${isTe(te)?`<i class="te" lang="te">${esc(te)}</i>`:''}</span>`;
const sp=te=>isTe(te)?`<button class="sp" data-a="say" data-v="${esc(te)}" aria-label="Listen"><svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 010 6M18.500 6.500a8 8 0 010 11"/></svg></button>`:'';
const btn=(a,t,c='',v='')=>`<button class="b ${c}" data-a="${a}" data-v="${esc(v)}">${t}</button>`;
function dia(n,light){const u=4,col=['#ffb92e','#fff','#00897b','#ffb92e','#5c0a33'],off=light?'#ffffff42':'var(--line)';let o='';
  for(let r=5;r>0;r--){let d='';for(let y=-r+1;y<r;y++){const w=r-Math.abs(y);d+=`M${22-(w-.5)*u} ${22+(y-.5)*u}h${(2*w-1)*u}v${u+.3}h-${(2*w-1)*u}z`}
    const i=5-r,on=n>i;o+=`<path d="${d}" fill="${on?(!light&&i===1?'#f06a9c':col[i]):r%2?off:light?'var(--field)':'var(--bg)'}"/>`}
  return `<svg class="dia" viewBox="4 4 36 36" aria-hidden="true">${o}</svg>`}
const bars=l=>`<span class="bars" role="img" aria-label="${LEVEL[l]}">${[1,2,3,4,5,6].map(i=>`<i class="${i<=l?'y':''}"></i>`).join('')}</span>`;
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,3200)};
function prefs(){const b=document.body.classList;b.toggle('m-script',S.g.mode?.v==='script');b.toggle('m-roman',S.g.mode?.v==='roman')}

/* ---------- voice: a Telugu voice on the device first, then Claude's voice ---------- */
let teVoice=null,tts=null;const synth=window.speechSynthesis;
const voiceOn=()=>!!(teVoice||tts),setV=()=>document.body.classList.toggle('novoice',!voiceOn());
const findV=()=>{try{teVoice=synth?.getVoices().find(v=>/^te([-_]|$)/i.test(v.lang))||null}catch{}setV()};findV();try{synth?.addEventListener('voiceschanged',findV)}catch{}
use('tts').then(t=>{tts=t;setV()});
function say(te,slow){te=te.replace(/→|·/g,',');const r=(S.g.rate?.v||.85)*(slow?.8:1);
  if(teVoice){synth.cancel();const u=new SpeechSynthesisUtterance(te);u.voice=teVoice;u.lang=teVoice.lang.replace('_','-');u.rate=r;synth.speak(u);return}
  if(tts)tts.speak(te,{language:'te',rate:Math.max(.7,r)}).catch(e=>{if(e?.code==='not_granted'){tts=null;setV()}if(!/stop|replac|abort/.test((e?.code||'')+(e?.message||'')))toast('Telugu audio is not available right now')})}

/* ---------- quiz engine. A session is plain data so a reload can restore it. ---------- */
let Q=null,ans=null;
const clash=(a,b)=>a.en===b.en||ro(a.te)===ro(b.te)||a.en.split(/[,(;]/)[0].trim()===b.en.split(/[,(;]/)[0].trim();
function others(id,n){const w=word(id),all=[...Object.values(W)].filter(o=>o.id!==id&&!clash(o,w)),near=all.filter(o=>o.ty===w.ty&&Math.abs(o.ch-(w.ch||o.ch))<=4);
  const out=[];for(const o of [...shuf(near),...shuf(all)]){if(out.length===n)break;if(!out.some(p=>p.id===o.id||clash(p,o)))out.push(o)}return out.map(o=>o.id)}
const toks=s=>s.trim().split(/\s+/);
function ask(id,k){const w=word(id);
  if(k==='build'&&!(w.exen&&toks(w.ex).length>=3&&toks(w.ex).length<=7))k='en';
  if(k==='hear'&&!voiceOn())k='te';
  if(k==='te'||k==='en'||k==='hear')return{k,id,o:shuf([id,...others(id,3)])};
  if(k==='build')return{k,id,o:shuf(toks(w.ex).map((t,i)=>i)),a:[]};
  return{k,id}}
function pick(id,style){const l=S.w[id]?.l||0,P={choose:['te','en','te','en','hear'],type:['type'],speak:['say'],build:['build'],listen:['hear']};
  const s=P[style]||(l<=2?['te','te','en','hear','build']:['en','type','build','say','hear','te']);return ask(id,s[Math.random()*s.length|0])}
function start(o){Q={i:0,ok:0,miss:[],n:0,back:location.hash||'#today',...o};ans=null;Q.len=Q.items.length;if(!Q.len){toast('Nothing to practise there yet');return}location.hash==='#play'?draw():location.hash='#play'}
function startWords(n,h){const c=COURSE[n-1],ids=c.half[h-1],it=[];
  for(let i=0;i<ids.length;i+=5){const g=ids.slice(i,i+5);g.forEach(id=>{const e=S.w[id];if(!e||e.z||e.l<3)it.push({k:'learn',id})});shuf(g).forEach((id,j)=>it.push(ask(id,j%2?'en':'te')))}
  shuf(ids).slice(0,4).forEach(id=>it.push(ask(id,'build')));
  start({title:c.t,items:it,done:`c${n}-w${h}`,back:'#ch-'+n})}
function startCheck(n){const c=COURSE[n-1];start({title:c.t+' check',items:shuf(c.ids).slice(0,14).map((id,i)=>ask(id,['te','en','type','en','build','te','hear'][i%7])),check:n,back:'#ch-'+n})}
function source(s){const b=bank();return s==='due'?due():s==='weak'?b.filter(weak):s==='star'?b.filter(i=>S.w[i].s):s==='own'?b.filter(i=>!W[i]):/^\d+$/.test(s)?b.filter(i=>word(i).ch==s):b}
function quiz(src,n,style){const ids=Array.isArray(src)?src:source(src);start({title:src==='due'?'Review':'Quiz',items:shuf(ids).slice(0,n||999).map(id=>pick(id,style)),again:{src,n,style}})}
function sprint(){const b=bank();if(b.length<4)return toast('Learn a few words first');start({title:'60-second round',items:Array.from({length:12},()=>shuf(b)).flat().slice(0,90).map(id=>ask(id,'te')),until:Date.now()+6e4})}
function letters(set){const L=SCRIPT[set].split('\n').map(l=>l.split('|'));start({title:set,items:shuf(L).slice(0,12).map(l=>({k:'letter',l:l[0],s:l[1],o:shuf([l[1],...shuf(L.filter(x=>x[1]!==l[1])).slice(0,3).map(x=>x[1])])})),back:'#script'})}
function reading(){const b=bank().filter(id=>isTe(word(id).te));const p=b.length>=8?b:COURSE[0].ids;start({title:'Read the script',items:shuf(p).slice(0,10).map(id=>({k:'read',id,o:shuf([id,...others(id,3)])})),back:'#script'})}
function verbDrill(){const it=[];for(let i=0;i<10;i++){const v=Math.random()*VERBS.length|0,t=Math.random()*6|0,p=Math.random()*6|0,ok=verbForm(VERBS[v],TENSES[t][0],p),s=new Set([ok]);
  let g=0;while(s.size<4&&g++<60)s.add(verbForm(VERBS[v],TENSES[Math.random()<.5?t:Math.random()*6|0][0],Math.random()*6|0));it.push({k:'verb',q:verbEn(VERBS[v],TENSES[t][0],p),a:ok,o:shuf([...s])})}
  start({title:'Verb drill',items:it,back:'#verbs'})}
let clock=0;
function play(){
  if(!Q)return location.hash='#today','';
  clearInterval(clock);
  if(Q.i>=Q.items.length||(Q.until&&Date.now()>Q.until))return ending();
  if(Q.until)clock=setInterval(()=>{const l=Math.ceil((Q.until-Date.now())/1e3),e=$('#left');if(l<=0){clearInterval(clock);if(route()[0]==='play')draw()}else if(e)e.textContent=l+' s'},250);
  const q=Q.items[Q.i],w=q.id&&word(q.id);let body='',foot='';
  const opt=(list,right,show)=>`<div class="opts">${list.map((o,i)=>`<button data-a="opt" data-v="${i}" class="${ans?(o===right?'y':ans.v===i?'n':''):''}" ${ans?'disabled':''}>${show(o)}</button>`).join('')}</div>`;
  if(q.k==='learn'){body=`${sp(w.te)}${tx(w.te,'big')}<p class="disp" style="font-size:24px">${esc(w.en)}</p><div class="ex">${tx(w.ex)}<div class="dim">${esc(w.exen)}</div></div>`;
    foot=`<div class="row" style="display:grid;grid-template-columns:1fr 1fr">${btn('known','I know this','s')}${btn('got','New to me','')}</div>`}
  if(q.k==='te')body=`<p class="dim">What does this mean?</p>${sp(w.te)}${tx(w.te,'big')}${opt(q.o,q.id,o=>esc(word(o).en))}`;
  if(q.k==='hear')body=`<p class="dim">Listen. What does it mean?</p><button class="b g" data-a="say" data-v="${esc(w.te)}">Play the word</button>${ans?tx(w.te,'big'):''}${opt(q.o,q.id,o=>esc(word(o).en))}`;
  if(q.k==='en')body=`<p class="dim">How do you say</p><h2>${esc(w.en)}</h2>${opt(q.o,q.id,o=>tx(word(o).te))}`;
  if(q.k==='read')body=`<p class="dim">Read this word</p><div class="te" lang="te" style="font-size:52px;color:var(--ink)">${esc(w.te)}</div>${opt(q.o,q.id,o=>esc(roman(word(o).te)))}`;
  if(q.k==='letter')body=`<p class="dim">Which sound is this?</p><div class="te" lang="te" style="font-size:72px;color:var(--ink);line-height:1.5">${esc(q.l)}</div>${opt(q.o,q.s,o=>esc(o))}`;
  if(q.k==='verb')body=`<p class="dim">How do you say</p><h2>${esc(q.q)}</h2>${opt(q.o,q.a,o=>tx(o))}`;
  if(q.k==='type'){body=`<p class="dim">Type it in English letters. Loose spelling is fine.</p><h2>${esc(w.en)}</h2><form data-f="type" style="width:100%"><input type="text" id="typed" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer" value="${esc(ans?ans.v:'')}" ${ans?'disabled':''}></form>`;if(!ans)foot=`<div class="row" style="display:grid;grid-template-columns:1fr 2fr">${btn('skip','No idea','s')}${btn('typed','Check')}</div>`}
  if(q.k==='say'){body=`<p class="dim">Say it out loud, then check yourself</p><h2>${esc(w.en)}</h2>${q.show?sp(w.te)+tx(w.te,'big')+(w.ex?`<div class="ex">${tx(w.ex)}<div class="dim">${esc(w.exen)}</div></div>`:''):''}`;
    if(!ans)foot=q.show?`<div class="row" style="display:grid;grid-template-columns:1fr 1fr">${btn('self','Missed it','s','0')}${btn('self','I said it','','1')}</div>`:btn('show','Show the answer')}
  if(q.k==='build'){const T=toks(w.ex);body=`<p class="dim">Put the sentence together</p><h2>${esc(w.exen)}</h2><div class="tray up">${q.a.map((t,i)=>`<button data-a="unplace" data-v="${i}" ${ans?'disabled':''}>${tx(T[t])}</button>`).join('')}</div><div class="tray">${q.o.filter(t=>!q.a.includes(t)).map(t=>`<button data-a="place" data-v="${t}" ${ans?'disabled':''}>${tx(T[t])}</button>`).join('')}</div>`;if(!ans)foot=`<button class="b" data-a="built" ${q.a.length<T.length?'disabled':''}>Check</button>`}
  if(ans){const right=q.k==='build'?w.ex:q.k==='verb'?q.a:q.k==='letter'?'':w.te;
    foot=`<div class="fb ${ans.ok?'y':'n'}"><div class="row" style="flex-wrap:nowrap">${right?sp(right):''}<div><b>${ans.ok?(ans.near?'Close enough. Spelled:':'Right'):'Not quite. It is'}</b> ${q.k==='letter'?esc(q.s):!ans.ok||ans.near||q.k==='read'||q.k==='hear'?tx(right):''}<div class="dim">${esc(q.k==='verb'?q.q:q.k==='build'?w.exen:w?w.en:'')}</div></div></div>${btn('next','Next')}</div>`}
  return `<div class="play"><header><button class="x" data-a="quit" aria-label="Leave this session">×</button><div class="meter"><i style="width:${Q.i/Q.items.length*100}%"></i></div><span class="dim" id="left">${Q.until?Math.max(0,Math.ceil((Q.until-Date.now())/1e3))+' s':`${Q.i+1} / ${Q.items.length}`}</span></header><div class="card">${body}</div><div>${foot}</div></div>`}
function settle(ok,extra){if(ans||!Q)return;const q=Q.items[Q.i];ans={ok,...extra};Q.n++;if(ok)Q.ok++;
  if(q.id&&q.k!=='read')grade(q.id,ok);else{bump('q');if(ok)bump('c')}
  if(!ok&&q.id&&!Q.miss.includes(q.id))Q.miss.push(q.id);
  if(!ok&&Q.done&&!q.redo)Q.items.push({...ask(q.id,'te'),redo:1});
  if(q.k==='letter'&&ok)finish('L-'+q.l);
  if(Q.until){draw();setTimeout(()=>{if(Q?.until){ans=null;Q.i++;draw()}},ok?220:900)}else{draw();$('[data-a=next]')?.focus({preventScroll:true})}}
function ending(){
  const pc=Q.n?Math.round(Q.ok/Q.n*100):100;let note='';
  if(!Q.closed){Q.closed=1;if(Q.done)finish(Q.done);
    if(Q.check){const c=COURSE[Q.check-1];Q.pass=pc>=75;if(Q.pass){const skip=doneN(c.n)<4;if(skip)c.ids.forEach(id=>learn(id,Q.miss.includes(id)?1:3));STEPS.forEach(s=>finish(`c${c.n}-${s[0]}`));Q.skip=skip}}
    if(Q.until&&Q.ok>(S.g.best?.v||0)){put('g','best',{v:Q.ok});Q.rec=1}}
  if(Q.check)note=Q.pass?(Q.skip?'You already know this chapter. All its words are now in My words.':'Chapter complete.'):'You need 75% to finish the chapter. Look over the misses and try again.';
  else if(Q.done)note='Step complete. These words are in My words now.';
  else if(Q.until)note=Q.rec?'That is your best round so far.':`Your best is ${S.g.best?.v||0}.`;
  const nx=Q.check&&Q.pass&&COURSE[Q.check];
  return `<div class="play"><header><button class="x" data-a="quit" aria-label="Close">×</button></header><div class="card"><h1>${Q.until?Q.ok+' right':Q.n?Q.ok+' of '+Q.n:'Done'}</h1><p>${note}</p>${Q.miss.length?`<div class="list" style="width:100%;text-align:left">${Q.miss.map(word).filter(Boolean).map(w=>`<div class="row" style="padding:8px 0;flex-wrap:nowrap">${sp(w.te)}<div style="flex:1">${tx(w.te)}</div><div style="flex:1">${esc(w.en)}</div></div>`).join('')}</div>`:''}</div>
  <div style="display:grid;gap:10px">${Q.miss.length?btn('retry','Practise the misses',''):''}${Q.again?btn('again','Another random quiz',Q.miss.length?'s':''):''}${Q.until?btn('sprint','Go again','s'):''}${nx?`<a class="b" href="#ch-${nx.n}">Next: ${nx.t}</a>`:''}${btn('quit','Done','s')}</div></div>`}

/* ---------- pages ---------- */
function today(){
  const b=bank(),d=due(),c=nextCh(),n=doneN(c.n),st=STEPS.find(s=>!has(`c${c.n}-${s[0]}`))||STEPS[4],m=mins(dkey()),g=goal(),h=stepHref(c.n,st[0]),all=COURSE.every(x=>doneN(x.n)===5);
  const go=all?btn('rq','Random quiz','g','all'):h?`<a class="b g" href="${h}">${n?'Continue':'Start'}: ${st[1].toLowerCase()}</a>`:btn('step',`${n?'Continue':'Start'}: ${st[1].toLowerCase()}`,'g',c.n+'-'+st[0]);
  return `<section class="hero"><div class="wrap"><div style="display:grid;gap:16px"><div><p>${all?'All 16 chapters finished':'Chapter '+c.n}</p><h1>${all?'Keep it alive':c.t}</h1><p>${all?'Quiz yourself often and talk to people.':c.g}</p></div><div>${go}</div>
  <div><div class="meter" role="img" aria-label="${m} of ${g} minutes today"><i style="width:${Math.min(100,m/g*100)}%"></i></div><p style="margin-top:6px;font-size:15px">${m} of ${g} minutes today</p></div>
  <div class="num"><div><b>${b.length}</b><span>words learned</span></div><div><b>${d.length}</b><span>to review</span></div><div><b>${streak()}</b><span>day streak</span></div></div></div>
  <div class="cloth" aria-label="Chapters, each diamond fills as you finish its five steps">${COURSE.map(x=>`<a href="#ch-${x.n}" class="${x===c?'on':''}" aria-label="Chapter ${x.n}, ${x.t}, ${doneN(x.n)} of 5 steps">${dia(doneN(x.n),1)}${x.n}</a>`).join('')}</div></div></section>
  <div class="wrap">${inboxBox()}${installBox()}${d.length?`<div class="tip row" style="justify-content:space-between"><div><b>${d.length} word${d.length>1?'s are':' is'} ready for review</b><div style="font-size:15px">Reviewing just before you forget is what makes words stick.</div></div>${btn('rq','Review now','','due')}</div>`:''}
  <h2>Practise</h2><div class="tiles">
  <button data-a="rq" data-v="all"><b>Random quiz</b><span>${b.length?`10 words from the ${b.length} you know`:'Opens up after your first words'}</span></button>
  <button data-a="sprint"><b>60-second round</b><span>${S.g.best?`Best so far: ${S.g.best.v}`:'How many can you get?'}</span></button>
  <a href="#talk"><b>Talk with Claude</b><span>Roleplay a cab ride, a chai shop, an office chat</span></a>
  <a href="#script"><b>Telugu script</b><span>Read and trace the letters</span></a>
  <a href="#verbs"><b>Verbs</b><span>18 everyday verbs in six tenses</span></a>
  <a href="#patterns"><b>Patterns</b><span>All 32 sentence rules in one place</span></a></div></div>`}
function chapters(){return `<div class="wrap"><div><h1>Chapters</h1><p class="dim">Each chapter has five short steps. At 20 minutes a day, one chapter takes two to three days.</p></div>${STAGES.map((s,i)=>`<section><h2 style="margin-bottom:8px">${s}</h2><div class="list">${COURSE.filter(c=>c.s===i).map(c=>`<a class="chap" href="#ch-${c.n}">${dia(doneN(c.n))}<span><b class="disp" style="font-size:19px">${c.n}. ${c.t}</b><small>${c.g}</small></span><span class="pc">${doneN(c.n)===5?'Done':doneN(c.n)?doneN(c.n)+' / 5':''}</span></a>`).join('')}</div></section>`).join('')}</div>`}
const patHtml=p=>`<section style="display:grid;gap:10px"><h2>${esc(p.h)}</h2><p>${esc(p.b)}</p><table>${p.t.map(([a,b])=>`<tr><td style="width:50%"><div class="row" style="flex-wrap:nowrap">${sp(a)}${tx(a)}</div></td><td>${esc(b)}</td></tr>`).join('')}</table><p class="tip">${esc(p.k)}</p></section>`;
function chapter(n,part){const c=COURSE[n-1];if(!c)return chapters();
  const top=(t,s)=>`<div><a href="#ch-${n}">Chapter ${n}: ${c.t}</a><h1>${t}</h1>${s?`<p class="dim">${s}</p>`:''}</div>`;
  if(part==='pattern')return `<div class="wrap">${top('How sentences work')}${c.p.map(patHtml).join('')}<div class="row">${btn('patdrill','Practise these sentences','',n)}</div></div>`;
  if(part==='talk')return dialogue(c,top);
  const k=c.ids.filter(id=>S.w[id]&&!S.w[id].z).length;
  return `<div class="wrap"><div class="row" style="flex-wrap:nowrap;align-items:flex-start;gap:16px"><div style="width:72px;flex:none">${dia(doneN(n))}</div><div><a href="#chapters">${STAGES[c.s]}</a><h1>${c.t}</h1><p class="dim">${c.g}</p></div></div>
  <div class="list">${STEPS.map(([s,t])=>{const d=has(`c${n}-${s}`),h=stepHref(n,s),sub={w1:c.half[0].length+' words',w2:c.half[1].length+' words',p:c.p.map(p=>p.h).join(' · '),d:c.d.t,c:'14 questions, 75% to pass'}[s],i=`<span class="tick ${d?'y':''}">${d?'✓':''}</span><span><b>${t}</b><span class="dim" style="display:block;font-size:15px">${esc(sub)}</span></span><span style="color:var(--pink);font-weight:600">${d?'Again':'Start'}</span>`;return h?`<a class="step" href="${h}">${i}</a>`:`<button class="step" data-a="step" data-v="${n}-${s}">${i}</button>`}).join('')}</div>
  ${doneN(n)<4?`<div class="row"><p style="flex:1 1 240px">Already know this chapter? Pass the check and all ${c.ids.length} words go straight into My words.</p>${btn('step','Test out','s',n+'-c')}</div>`:''}
  <section class="tip" style="display:grid;gap:8px"><h3>Use it in real life</h3><p>${esc(c.m)}</p><div>${has(`c${n}-real`)?'<b>Done. Well played.</b>':`<button class="lk" style="color:#8a0a3e" data-a="real" data-v="${n}">I did it</button>`}</div></section>
  <section><div class="row" style="justify-content:space-between"><h2>Words</h2><span class="dim">${k} of ${c.ids.length} learned</span></div><div class="list" style="margin-top:8px">${c.ids.map(id=>wrow(id,1)).join('')}</div></section></div>`}

/* conversation */
let D={n:0,play:false,show:{},gl:null,en:{}};
function dialogue(c,top){if(D.n!==c.n)D={n:c.n,play:false,show:{},gl:null,en:{}};
  const me=c.d.l.some(l=>l[0]==='Arjun')?'Arjun':c.d.l.at(-1)[0];
  return `<div class="wrap" style="max-width:700px">${top(c.d.t,'Work out each line yourself first. Tap a word for its meaning.')}
  <div class="chips"><button data-a="dmode" data-v="" aria-pressed="${!D.play}">Read it</button><button data-a="dmode" data-v="1" aria-pressed="${D.play}">I play ${me}</button><button class="vo" data-a="dall">Play it all</button><button data-a="den">Show all meanings</button></div>
  <div class="talk">${c.d.l.map((l,i)=>{const mine=l[0]===me,hid=D.play&&mine&&!D.show[i],g=l[3].split('|'),T=toks(l[1]);
    return `<div class="line ${mine?'me':''}"><span class="who">${l[0]}</span><div class="bub">${hid?`<p>Say: <b>${esc(l[2])}</b></p><button class="lk" data-a="dshow" data-v="${i}">Check my line</button>`:`<div class="row" style="flex-wrap:nowrap;align-items:flex-start"><div class="ws">${T.map((t,j)=>`<button data-a="gl" data-v="${i}-${j}">${tx(t)}</button>`).join('')}</div>${sp(l[1])}</div>${D.gl&&D.gl[0]===i?gloss(T[D.gl[1]],g[D.gl[1]]):''}${D.en[i]?`<p class="dim">${esc(l[2])}</p>`:`<button class="lk" data-a="de" data-v="${i}">Show meaning</button>`}`}</div></div>`}).join('')}</div>
  ${btn('ddone','I can follow this','',c.n)}</div>`}
const bare=t=>t.replace(/[?!.,]/g,'');
function gloss(t,g){t=bare(t);const f=Object.values(W).find(w=>w.te===t),own=Object.keys(S.c).find(k=>S.c[k].te===t&&!S.c[k].z),id=f?f.id:own,inb=id&&S.w[id]&&!S.w[id].z;
  return `<div class="row" style="justify-content:space-between;border-top:1px solid currentColor;padding-top:6px"><span><b>${esc(ro(t))}</b>: ${esc(g)}</span>${inb?'<span class="dim">In My words</span>':`<button class="lk" data-a="addg" data-v="${esc(JSON.stringify([id||'',t,g]))}">Add to My words</button>`}</div>`}

/* my words */
let F={q:'',f:'all',s:'new',lim:60,open:null,form:false,imp:null};
function wrow(id,course){const w=word(id),e=S.w[id],on=e&&!e.z,o=F.open===id;
  return `<div class="word"><button data-a="open" data-v="${id}" aria-expanded="${o}">${tx(w.te)}<span>${esc(w.en)}</span></button><span>${on?bars(e.l):''}</span>${o?`<div class="det"><div class="row" style="flex-wrap:nowrap">${sp(w.ex||w.te)}<div>${w.ex?`${tx(w.ex)}<div class="dim">${esc(w.exen)}</div>`:'No example yet'}</div></div>
  <div class="dim" style="font-size:15px">${isTe(w.te)?`Exact sounds: ${esc(roman(w.te,true))} (capital T, D, N, L = tongue curled back). `:''}${w.ch?TYPES[w.ty][0].toUpperCase()+TYPES[w.ty].slice(1)+`, chapter ${w.ch}.`:'Added by you.'} ${on?`${e.r||0} right, ${e.x||0} wrong. Next review ${e.d<=dayNo()?'today':e.d-dayNo()===1?'tomorrow':'in '+(e.d-dayNo())+' days'}.`:''}</div>
  <div class="row">${on?`<button class="lk" data-a="star" data-v="${id}">${e.s?'Remove star':'Star it'}</button><button class="lk" data-a="drop" data-v="${id}">Remove from My words</button>`:`<button class="lk" data-a="addw" data-v="${id}">Add to My words</button>`}</div></div>`:''}</div>`}
function filt(){const q=F.q.toLowerCase().trim(),nq=norm(q);let ids=F.f==='star'||F.f==='weak'||F.f==='due'||F.f==='own'?source(F.f):F.f==='strong'?bank().filter(i=>S.w[i].l>=4):source(F.f);
  if(q)ids=ids.filter(i=>{const w=word(i);return w.en.toLowerCase().includes(q)||w.te.includes(q)||(nq&&norm(ro(w.te)).includes(nq))});
  const s={new:(a,b)=>(S.w[b].a||0)-(S.w[a].a||0),weak:(a,b)=>S.w[a].l-S.w[b].l||(S.w[b].x||0)-(S.w[a].x||0),az:(a,b)=>ro(word(a).te).localeCompare(ro(word(b).te)),en:(a,b)=>word(a).en.localeCompare(word(b).en)};return ids.sort(s[F.s])}
const wlist=()=>{const ids=filt();return `<div class="row" style="justify-content:space-between"><span class="dim">${ids.length} word${ids.length===1?'':'s'}</span>${ids.length?btn('qthese',`Quiz ${ids.length>10?'10 of ':''}these`,''):''}</div><div class="list" style="margin-top:10px">${ids.slice(0,F.lim).map(i=>wrow(i)).join('')||'<p style="padding:18px 0">No words match that.</p>'}</div>${ids.length>F.lim?btn('morew','Show more','s'):''}`};
function strengths(){const b=bank(),g=[0,0,0,0];b.forEach(i=>g[S.w[i].l<=1?0:S.w[i].l<=3?1:S.w[i].l<=5?2:3]++);const col=['#f06a9c','var(--gold)','#2a9d8f','var(--teal)'],nm=['New','Learning','Strong','Solid'];
  return `<div><div class="seg">${g.map((n,i)=>n?`<i style="flex:${n};background:${col[i]}"></i>`:'').join('')}</div><div class="row" style="margin-top:8px;gap:6px 18px">${g.map((n,i)=>`<span><i style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${col[i]}"></i> ${nm[i]} <b>${n}</b></span>`).join('')}</div></div>`}
function words(){const n=bank().length;
  const form=F.form?`<form data-f="own" class="det"><h3>Add your own word</h3><input type="text" id="o-te" placeholder="Telugu, in script or English letters" aria-label="Telugu word" autocapitalize="off"><input type="text" id="o-en" placeholder="Meaning" aria-label="Meaning"><input type="text" id="o-ex" placeholder="Example sentence (optional)" aria-label="Example sentence"><div class="row"><button class="b">Save word</button>${btn('form','Cancel','s')}</div></form>`:'';
  if(!n)return `<div class="wrap"><div><h1>My words</h1><p class="dim">Every word you learn is stacked here, ready for a quiz at any time.</p></div><div class="det" style="justify-items:start;padding:24px"><div style="width:90px">${dia(0)}</div><h2>No words yet</h2><p>Learn your first 12, or test out of a chapter you already know.</p><div class="row">${btn('step','Learn 12 words','','1-w1')}${btn('step','Test out of chapter 1','s','1-c')}${btn('form','Add my own word','s')}</div></div>${form}</div>`;
  return `<div class="wrap"><div class="row" style="justify-content:space-between"><h1>${n} word${n>1?'s':''} learned</h1><div class="row">${btn('rq','Random quiz','','all')}${btn('form','Add a word','s')}</div></div>${strengths()}${form}
  <div class="find"><input type="search" id="w-q" placeholder="Search Telugu or English" aria-label="Search words" value="${esc(F.q)}"><select id="w-f" aria-label="Show">${[['all','All words'],['due','To review'],['weak','Weak words'],['strong','Strong words'],['star','Starred'],['own','Added by me'],...COURSE.map(c=>[String(c.n),`${c.n}. ${c.t}`])].map(([v,t])=>`<option value="${v}" ${F.f===v?'selected':''}>${t}</option>`).join('')}</select><select id="w-s" aria-label="Sort">${[['new','Newest first'],['weak','Weakest first'],['az','Telugu A to Z'],['en','English A to Z']].map(([v,t])=>`<option value="${v}" ${F.s===v?'selected':''}>${t}</option>`).join('')}</select></div><div id="wl">${wlist()}</div></div>`}

/* quiz setup */
let C={src:'all',n:10,style:'mix'};
function quizPage(){const b=bank(),chip=(k,l)=>`<div class="chips">${l.map(([v,t,o])=>`<button data-a="cfg" data-v="${k}|${v}" aria-pressed="${String(C[k])===String(v)}" ${o===0?'disabled style="opacity:.45"':''}>${t}${o!=null?' '+o:''}</button>`).join('')}</div>`;
  const chs=COURSE.filter(c=>source(String(c.n)).length);
  return `<div class="wrap"><div><h1>Random quiz</h1><p class="dim">${b.length?`Pulls at random from your ${b.length} words. Misses come back sooner in reviews.`:'Learn a few words first, then quiz yourself here any time.'}</p></div>
  <section style="display:grid;gap:10px"><h3>Which words</h3>${chip('src',[['all','All',b.length],['due','To review',due().length],['weak','Weak',source('weak').length],['star','Starred',source('star').length],['own','Added by me',source('own').length]])}${chs.length?chip('src',chs.map(c=>[c.n,'Ch '+c.n])):''}</section>
  <section style="display:grid;gap:10px"><h3>How many</h3>${chip('n',[[5,'5'],[10,'10'],[20,'20'],[40,'40'],[999,'Everything']])}</section>
  <section style="display:grid;gap:10px"><h3>What kind</h3>${chip('style',[['mix','Mixed'],['choose','Pick the answer'],['type','Type it'],['speak','Say it aloud'],['build','Build sentences'],...(voiceOn()?[['listen','Listening']]:[])])}</section>
  <div class="row"><button class="b" data-a="go" ${source(String(C.src)).length?'':'disabled'}>Start quiz</button>${btn('sprint','60-second round','s')}</div>${b.length?'':'<a href="#chapters">Go to chapters</a>'}</div>`}

/* roleplay with Claude */
const SCENES=[['Cab driver','You booked a cab and the driver calls to find you.','a friendly Hyderabad cab driver phoning the learner to find the pickup spot'],['Chai shop','Order chai and snacks, and chat with the owner.','the owner of a small chai shop'],['Office colleague','Chat with Priya at the coffee machine.','Priya, a warm office colleague at the coffee machine'],['Neighbour','Meet the aunty next door for the first time.','a curious, kind neighbour aunty meeting the learner for the first time'],['Vegetable market','Ask prices and bargain.','a vegetable seller who enjoys bargaining'],['Friend on the phone','Make weekend plans.','a close friend calling to make weekend plans, speaking casually with nuvvu'],['Doctor','Explain what hurts.','a gentle doctor asking what is wrong'],['Meeting the parents',"Visit a friend's family for lunch.","a friend's mother hosting the learner for lunch"],['Lost in the city','Ask a stranger for the way.','a helpful stranger on the street'],['Your own scene','Describe any situation.','']];
let sample=null,sampleKnown=false,R=null;try{R=JSON.parse(localStorage.getItem(KEY+'-talk')||'null')}catch{}
use('sample').then(s=>{sample=s;sampleKnown=true;if(route()[0]==='talk'&&!/INPUT/.test(document.activeElement?.tagName))draw(false)});
const keepR=()=>{try{localStorage.setItem(KEY+'-talk',JSON.stringify(R&&{...R,busy:false}))}catch{}};
function talk(){
  const head=`<div><h1>Talk with Claude</h1><p class="dim">Claude plays the other person in Telugu, explains each new word straight away, and keeps the English hidden until you ask. Uses your Claude plan.</p></div>`;
  if(site)return `<div class="wrap"><div><h1>Talk with Claude</h1><p class="dim">Pick a scene. Maata copies a ready-made roleplay that knows your words. Paste it into Claude and start talking.</p></div>${F.copied?`<div class="tip row" style="justify-content:space-between"><b>Copied. Paste it into a new chat.</b><a class="b" href="https://claude.ai/new" target="_blank" rel="noopener">Open Claude</a></div>`:''}<div class="tiles">${SCENES.slice(0,-1).map((s,i)=>`<button data-a="scopy" data-v="${i}"><b>${s[0]}</b><span>${s[1]}</span></button>`).join('')}</div><h2>Or play a written conversation</h2><div class="chips">${COURSE.map(c=>`<a class="b s" href="#ch-${c.n}-talk">${c.d.t}</a>`).join('')}</div></div>`;
  if(sampleKnown&&!sample)return `<div class="wrap">${head}<div class="det"><h3>Roleplay isn't available in this view</h3><p>Open this page on claude.ai while signed in. Meanwhile, play a part in one of the written conversations.</p><div class="chips">${COURSE.map(c=>`<a class="b s" href="#ch-${c.n}-talk">${c.d.t}</a>`).join('')}</div></div></div>`;
  if(!R)return `<div class="wrap">${head}<div class="tiles">${SCENES.map((s,i)=>`<button data-a="scene" data-v="${i}"><b>${s[0]}</b><span>${s[1]}</span></button>`).join('')}</div>${F.scene?`<form data-f="scene" class="det"><h3>Describe the scene</h3><input type="text" id="sc" placeholder="Example: returning a shirt at a shop" aria-label="Scene"><button class="b">Start</button></form>`:''}</div>`;
  return `<div class="wrap" style="max-width:700px"><div class="row" style="justify-content:space-between"><h2>${esc(R.name)}</h2>${btn('endtalk','Change scene','s')}</div><div class="talk">${R.m.map((m,i)=>m.me?`<div class="line me"><div class="bub">${esc(m.te)}</div>${m.fix?`<p style="font-size:15px"><b>Better:</b> ${esc(ro(m.fix))} ${m.why?`<span class="dim">${esc(m.why)}</span>`:''}</p>`:''}</div>`:
    `<div class="line"><div class="bub"><div class="row" style="flex-wrap:nowrap;align-items:flex-start">${tx(m.te)}${sp(m.te)}</div>${(m.nw||[]).map((w,j)=>`<div class="row" style="justify-content:space-between;border-top:1px solid var(--line);padding-top:4px;font-size:16px"><span><b>${esc(ro(w.te))}</b>: ${esc(w.en)}${w.note?`. <span class="dim">${esc(w.note)}</span>`:''}</span><button class="lk" data-a="addr" data-v="${i}-${j}">${w.in?'Added':'Add'}</button></div>`).join('')}
    ${m.ck?`<p style="font-size:16px"><b>${m.ck.ok?'Yes.':'Not quite.'}</b> ${esc(m.ck.note)}</p>`:''}${m.sh?`<p class="dim">${esc(m.en)}</p>`:`<div class="row"><button class="lk" data-a="guess" data-v="${i}">Check my guess</button><button class="lk" data-a="mean" data-v="${i}">Show meaning</button></div>`}${m.gs&&!m.sh?`<form data-f="guess" data-i="${i}" class="row" style="flex-wrap:nowrap"><input type="text" id="gs" placeholder="I think it means..." aria-label="Your translation"><button class="b s">Check</button></form>`:''}</div></div>`).join('')}${R.busy?'<p class="dim">Typing...</p>':''}${R.err?`<p>${esc(R.err)} <button class="lk" data-a="again-r">Try again</button></p>`:''}</div>
  <form data-f="reply" class="row" style="flex-wrap:nowrap;position:sticky;bottom:calc(76px + env(safe-area-inset-bottom,0px));background:var(--bg);padding:10px 0"><input type="text" id="rp" placeholder="Reply in Telugu, any spelling" aria-label="Your reply" autocapitalize="off" autocomplete="off" value="${esc(R.draft||'')}"><button class="b" ${R.busy?'disabled':''}>Send</button></form></div>`}
const val=r=>{let v=r&&r.value!==undefined&&!r.te&&!('ok'in r)?r.value:r;if(typeof v==='string')v=JSON.parse(v.replace(/^[^{]*/,'').replace(/[^}]*$/,''));return v};
const oops=e=>e?.code==='not_granted'?'Claude was not allowed to answer.':e?.code==='rate_limited'?'Claude needs a short break. Wait a minute.':'That did not go through.';
async function turn(){
  R.busy=true;R.err='';draw(false);bottom();const me=R;
  const known=bank().map(i=>ro(word(i).te)).slice(-260).join(', '),lv=COURSE.filter(c=>doneN(c.n)>=3).length;
  const p=`You are roleplaying to help a beginner practise everyday spoken Telugu as heard in Hyderabad. You play: ${R.role}. Stay in character.
Rules: speak natural colloquial Telugu with common English loanwords, one or two SHORT sentences, and end with something the learner can answer. Difficulty: the learner has finished ${lv} of 16 beginner chapters. Words they know: ${known||'only namaste, nenu, meeru, peru'}. Use mostly those and add at most 2 new words or verb forms per turn.
The learner writes Telugu in English letters with loose spelling; never correct spelling, only wrong words or grammar.
Conversation so far:
${R.m.map(m=>(m.me?'Learner: ':'You: ')+m.te).join('\n')||'(Nothing yet. You speak first.)'}
Reply with JSON only: {"te":"your line in Telugu script (loanwords in Telugu script too)","en":"its English meaning","new":[{"te":"each word or verb form in your line that is not in the known list, in Telugu script","en":"meaning","note":"very short help with the form, or empty"}],"fix":"a more natural version of the learner's last line in Telugu script, or empty if it was fine","why":"under 12 words, or empty"}`;
  try{const v=val(await sample.json(p,{cache:false}));if(!v?.te)throw{};const last=me.m.at(-1);if(last?.me&&v.fix){last.fix=String(v.fix);last.why=String(v.why||'')}
    me.m.push({te:String(v.te),en:String(v.en||''),nw:(Array.isArray(v.new)?v.new:[]).slice(0,4).map(w=>({te:String(w.te||''),en:String(w.en||''),note:String(w.note||'')}))})}
  catch(e){me.err=oops(e)}
  me.busy=false;if(R===me){keepR();if(route()[0]==='talk'){draw(false);bottom()}}}
const bottom=()=>scrollTo(0,document.body.scrollHeight);

/* script */
let L={set:'Vowels',i:0};
function script(){const sets=Object.keys(SCRIPT),rows=SCRIPT[L.set].split('\n').map(l=>l.split('|')),r=rows[L.i]||rows[0];
  return `<div class="wrap"><div><h1>Telugu script</h1><p class="dim">Every letter is a full syllable: క is "ka", not "k". Small signs around it change the vowel. Learn one set at a time.</p></div><div class="chips">${sets.map(s=>`<button data-a="set" data-v="${esc(s)}" aria-pressed="${s===L.set}">${esc(s)}</button>`).join('')}</div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:24px"><div style="display:grid;gap:14px;align-content:start"><div class="letters">${rows.map((x,i)=>`<button data-a="let" data-v="${i}" aria-pressed="${i===L.i}" class="${has('L-'+x[0])?'k':''}"><span class="te" lang="te">${x[0]}</span><small>${esc(x[1].split(/[ ,]/)[0]==='short'||x[1].split(/[ ,]/)[0]==='long'?x[1].split(' ')[1].replace(',',''):x[1].split(/[ ,]/)[0])}</small></button>`).join('')}</div><div class="row">${btn('lquiz','Quiz this set')}${btn('rquiz','Read whole words','s')}</div></div>
  <div style="display:grid;gap:12px;align-content:start;justify-items:start"><div class="row"><span class="te" lang="te" style="font-size:60px;color:var(--ink);line-height:1.3">${r[0]}</span>${sp(r[0])}</div><p><b>${esc(r[1])}</b></p><div class="row">${sp(r[2])}<p><span class="te" lang="te" style="font-size:22px;color:var(--ink)">${r[2]}</span> ${esc(roman(r[2]))}: ${esc(r[3])}</p></div><canvas id="pad" width="640" height="640" aria-label="Trace the letter with your finger"></canvas><button class="lk" data-a="clear">Clear and trace again</button></div></div></div>`}
function padInit(){const c=$('#pad');if(!c)return;const g=c.getContext('2d'),r=SCRIPT[L.set].split('\n')[L.i].split('|')[0],css=getComputedStyle(c);
  const base=()=>{g.clearRect(0,0,640,640);g.globalAlpha=.16;g.fillStyle=css.color;g.textAlign='center';g.textBaseline='middle';g.font=`${r.length>2?240:320}px 'Anek Telugu','Noto Sans Telugu',sans-serif`;g.fillText(r,320,340);g.globalAlpha=1;g.strokeStyle='#d6246e';g.lineWidth=20;g.lineCap=g.lineJoin='round'};base();c._clear=base;document.fonts?.ready.then(()=>{if(!c._used)base()});
  let on=false;const at=e=>{const b=c.getBoundingClientRect();return[(e.clientX-b.left)/b.width*640,(e.clientY-b.top)/b.height*640]};
  c.onpointerdown=e=>{on=c._used=true;c.setPointerCapture(e.pointerId);g.beginPath();g.moveTo(...at(e));g.lineTo(...at(e));g.stroke()};c.onpointermove=e=>{if(on){g.lineTo(...at(e));g.stroke()}};c.onpointerup=c.onpointercancel=()=>on=false}

/* verbs, patterns, progress, more */
let V={v:0,t:'past'};
function verbs(){const v=VERBS[V.v];return `<div class="wrap"><div><h1>Verbs</h1><p class="dim">The middle of a verb shows when. The end shows who. Pick a verb and a tense.</p></div><select id="v-v" aria-label="Verb">${VERBS.map((x,i)=>`<option value="${i}" ${i===V.v?'selected':''}>${esc(x[6].split('|')[0])}: ${esc(roman(x[4]))} ${x[4]}</option>`).join('')}</select><div class="chips">${TENSES.map(t=>`<button data-a="tense" data-v="${t[0]}" aria-pressed="${t[0]===V.t}">${t[1]}</button>`).join('')}</div>
  <table>${WHO.map((w,i)=>{const f=verbForm(v,V.t,i);return `<tr><td class="dim">${esc(roman(w[0]))}<br>${w[1]}</td><td>${tx(f)}</td><td>${esc(verbEn(v,V.t,i))}</td><td class="vo">${sp(f)}</td></tr>`}).join('')}</table>
  <div class="tip">${esc(roman(v[4]))} = ${esc(v[6].split('|')[0])}! (casual). ${esc(roman(v[5]))} = please ${esc(v[6].split('|')[0])}. ${V.t==='didnt'||V.t==='must'?'This form is the same for everyone.':''}</div><div>${btn('vdrill','Drill 10 random forms')}</div></div>`}
const patterns=()=>`<div class="wrap"><div><h1>Patterns</h1><p class="dim">Every sentence rule in the course, for a quick look-up.</p></div><div>${COURSE.map(c=>c.p.map((p,i)=>`<details><summary>${c.n}. ${esc(p.h)}</summary><div style="padding:6px 0 24px">${patHtml(p).replace(/<h2>.*?<\/h2>/,'')}</div></details>`).join('')).join('')}</div></div>`;
function progress(){const ks=[6,5,4,3,2,1,0].map(i=>dkey(-i)),mx=Math.max(goal(),...ks.map(mins)),y=Object.values(S.y),q=y.reduce((a,d)=>a+(d.q||0),0),c=y.reduce((a,d)=>a+(d.c||0),0),tm=Math.floor(y.reduce((a,d)=>a+(d.s||0),0)/60);
  return `<div class="wrap"><h1>Progress</h1><div class="row" style="gap:28px">${[[bank().length,'words learned'],[COURSE.filter(x=>doneN(x.n)===5).length+' / 16','chapters done'],[streak(),'day streak'],[tm,'minutes in all'],[q?Math.round(c/q*100)+'%':'0%','answers right']].map(([a,b])=>`<div><b class="disp" style="font-size:34px;color:var(--pink)">${a}</b><div class="dim">${b}</div></div>`).join('')}</div>
  <section style="display:grid;gap:10px"><h2>Minutes this week</h2><div class="week">${ks.map(k=>{const m=mins(k),[a,b,d]=k.split('-');return `<div><span style="height:${m/mx*100}%;${m>=goal()?'background:var(--teal)':''}"></span><small>${m}<br>${new Date(a,b-1,d).toLocaleDateString('en',{weekday:'short'})}</small></div>`}).join('')}</div><p class="dim">Bars turn green when you reach ${goal()} minutes.</p></section><section style="display:grid;gap:10px"><h2>How strong your words are</h2>${strengths()}</section></div>`}
function more(){const ch=(a,l,cur)=>`<div class="chips">${l.map(([v,t])=>`<button data-a="${a}" data-v="${v}" aria-pressed="${cur==v}">${t}</button>`).join('')}</div>`;
  return `<div class="wrap"><h1>More</h1><div class="tiles">${[['talk','Talk with Claude','Roleplay real situations'],['script','Telugu script','Read and trace the letters'],['verbs','Verbs','18 verbs, six tenses'],['patterns','Patterns','Every sentence rule'],['progress','Progress','Minutes, streak and strength']].map(([h,t,s])=>`<a href="#${h}"><b>${t}</b><span>${s}</span></a>`).join('')}</div>
  <section style="display:grid;gap:10px"><h2>Your setup</h2><h3>Show Telugu as</h3>${ch('mode',[['both','English letters and script'],['roman','English letters only'],['script','Script only']],S.g.mode?.v||'both')}<h3>Daily goal</h3>${ch('goal',[10,15,20,30,45].map(n=>[n,n+' min']),goal())}<div class="vo" style="display:grid;gap:10px"><h3>Voice speed</h3>${ch('rate',[[.7,'Slow'],[.85,'Easy'],[1,'Normal']],S.g.rate?.v||.85)}</div></section>
  <section style="display:grid;gap:10px;justify-items:start"><h2>Your data</h2><p class="dim">${saveState}. Your progress is private to you.</p><div class="row">${btn('copy','Copy my word list','s')}${btn('pack','Copy my progress','s')}</div><p class="dim">To carry on in another browser or in the home screen app, copy your progress here and paste it there.</p><form data-f="load" class="row" style="width:100%;flex-wrap:nowrap"><input type="text" id="code" placeholder="Paste progress here" aria-label="Progress code" autocomplete="off"><button class="b s">Load</button></form>${inboxBox()}<claude-share></claude-share></section>${installBox()}
  <section style="display:grid;gap:8px"><h2>How this course was planned</h2><p>The order follows <a href="https://openbooks.lib.msu.edu/basictelugu/">Basic Telugu</a>, an open university textbook by Afsar Mohammad and Rajiv Ranjan, rearranged for conversation: liking, wanting and knowing come early because everyday talk runs on them, and present tense comes before past. Sentences and conversations here are original. Hyderabad words are checked against a <a href="https://en.wikipedia.org/wiki/Telangana_dialect">list of Telangana dialect words</a>.</p><p>Reviews are spaced out over days because a <a href="https://eld.bl.uk/catalog/100152978253_0x000001">review of 48 experiments</a> found spacing clearly helps language learning. Quizzes move from picking to typing and speaking as a word gets stronger.</p></section></div>`}

/* ---------- routing and drawing ---------- */
const I={today:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',chapters:'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11',words:'M4 7l8-4 8 4-8 4zM4 12l8 4 8-4M4 17l8 4 8-4',quiz:'M9 9a3 3 0 116 0c0 2-3 2.500-3 5M12 18v.01M3 12a9 9 0 1018 0 9 9 0 10-18 0',more:'M5 12h.01M12 12h.01M19 12h.01',talk:'M4 5h16v11H10l-5 4v-4H4z',script:'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3',verbs:'M4 12a8 8 0 0114-5l2 2M20 4v5h-5M20 12a8 8 0 01-14 5l-2-2M4 20v-5h5',patterns:'M4 5h7v6H4zM13 13h7v6h-7zM13 5h7v4h-7zM4 15h7v4H4z',progress:'M5 20v-7M12 20V5M19 20v-11'};
const NAV=[['today','Today'],['chapters','Chapters'],['words','My words'],['quiz','Quiz'],['talk','Talk','w'],['script','Script','w'],['verbs','Verbs','w'],['patterns','Patterns','w'],['progress','Progress','w'],['more','More']];
const route=()=>{const h=(location.hash||'#today').slice(1),m=h.match(/^ch-(\d+)(?:-(\w+))?$/);return m?['ch',+m[1],m[2]]:[h]};
const PAGES={today,chapters,words,quiz:quizPage,talk,script,verbs,patterns,progress,more,play,ch:chapter};
function draw(top){const [r,a,b]=route();prefs();app.innerHTML=(PAGES[r]||today)(a,b);const cur=r==='ch'?'chapters':r;
  $('#nav').innerHTML='<span class="logo disp">Maata</span>'+NAV.map(([h,t,c])=>`<a href="#${h}" class="${c||''} ${cur===h||(h==='more'&&!c&&NAV.some(n=>n[2]&&n[0]===cur)&&innerWidth<960)?'on':''}" ${cur===h?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[h]}"/></svg>${t}</a>`).join('');
  if(r==='script')padInit();if(r==='play'&&!ans)$('#typed')?.focus();if(top)scrollTo(0,0)}
addEventListener('hashchange',()=>{if(location.hash.startsWith('#load='))return void fromLink();if(route()[0]!=='play')clearInterval(clock);draw(true)});

const A={
  say:v=>say(v),step(v){const [n,s]=v.split('-');s==='c'?startCheck(+n):startWords(+n,+s[1])},
  got(){learn(Q.items[Q.i].id,1);Q.i++;draw()},known(){learn(Q.items[Q.i].id,3);Q.i++;draw()},
  opt(v){const q=Q.items[Q.i],o=q.o[v];settle(q.k==='letter'?o===q.s:q.k==='verb'?o===q.a:o===q.id,{v:+v})},
  next(){if(!ans)return;ans=null;Q.i++;draw()},skip(){settle(false,{v:''})},
  typed(){const t=$('#typed').value;if(!t.trim())return;const w=word(Q.items[Q.i].id);let r=typedRight(t,w.te);if(r===1){const a=[norm(t),norm(t,true)];if(Object.values(W).some(o=>o.id!==w.id&&o.te!==w.te&&a.includes(norm(roman(o.te)))))r=0}settle(r>0,{v:t,near:r===1})},
  show(){Q.items[Q.i].show=1;draw()},self(v){settle(v==='1',{})},
  place(v){Q.items[Q.i].a.push(+v);draw()},unplace(v){Q.items[Q.i].a.splice(v,1);draw()},
  built(){const q=Q.items[Q.i],T=toks(word(q.id).ex);settle(q.a.map(i=>T[i]).join(' ')===T.join(' '),{})},
  quit(){const b=Q?.back;Q=null;ans=null;clearInterval(clock);location.hash=b&&b!=='#play'?b:'#today'},
  retry(){const m=Q.miss,b=Q.back;start({title:'Misses',items:shuf(m).flatMap(id=>[ask(id,'te'),ask(id,'en')]),back:b})},
  again(){const a=Q.again,b=Q.back;quiz(a.src,a.n,a.style);if(Q)Q.back=b},
  rq(v){if(!bank().length)return toast('Learn a few words first, then quiz any time');quiz(v,v==='due'?30:10,'mix')},sprint,
  cfg(v){const [k,x]=v.split('|');C[k]=k==='n'?+x:x;draw()},go(){quiz(String(C.src),C.n,C.style)},
  patdrill(n){const c=COURSE[n-1];start({title:'Sentences',items:shuf(c.ids.filter(id=>{const l=toks(W[id].ex).length;return l>=3&&l<=7})).slice(0,6).map(id=>ask(id,'build')),done:`c${n}-p`,back:'#ch-'+n})},
  real(n){finish(`c${n}-real`);draw()},
  dmode(v){D.play=!!v;D.show={};draw()},dshow(i){D.show[i]=1;D.en[i]=1;draw()},de(i){D.en[i]=1;draw()},den(){COURSE[D.n-1].d.l.forEach((_,i)=>{D.en[i]=1});draw()},gl(v){const g=v.split('-').map(Number);D.gl=D.gl&&D.gl.join()===g.join()?null:g;draw()},
  dall(){const l=COURSE[D.n-1].d.l;if(teVoice){synth.cancel();l.forEach(x=>{const u=new SpeechSynthesisUtterance(x[1]);u.voice=teVoice;u.lang=teVoice.lang.replace('_','-');u.rate=S.g.rate?.v||.85;synth.speak(u)})}else tts?.speak(l.map((x,i)=>({text:x[1],language:'te',voice:x[0]===l[0][0]?'airy':'rounded'}))).catch(()=>{})},
  ddone(n){finish(`c${n}-d`);location.hash='#ch-'+n},
  addg(v){const [id,t,g]=JSON.parse(v);id?learn(id,1):own(t,g.replace(/\s*\(.*\)/,'')||g,'');toast('Added to My words');draw()},
  open(v){F.open=F.open===v?null:v;route()[0]==='words'?wl():draw()},star(v){put('w',v,{s:S.w[v].s?0:1});route()[0]==='words'?wl():draw()},drop(v){put('w',v,{z:1});if(S.c[v])put('c',v,{z:1});F.open=null;toast('Removed');draw()},addw(v){learn(v,1);draw()},
  morew(){F.lim+=60;wl()},qthese(){quiz(filt(),10,'mix')},form(){F.form=!F.form;if(!bank().length&&F.form)F.q='';draw();$('#o-te')?.focus()},
  scene(v){const s=SCENES[v];if(!s[2]){F.scene=1;draw();return $('#sc').focus()}R={name:s[0],role:s[2],m:[]};if(sample)turn();else toast('Still connecting, try again in a moment'),R=null},
  endtalk(){R=null;F.scene=0;keepR();draw(true)},mean(i){R.m[i].sh=1;keepR();draw()},guess(i){R.m[i].gs=1;draw();$('#gs')?.focus()},'again-r'(){turn()},
  addr(v){const [i,j]=v.split('-'),w=R.m[i].nw[j];if(w.in)return;const f=Object.values(W).find(x=>x.te===bare(w.te));f?learn(f.id,1):own(bare(w.te),w.en,R.m[i].te);w.in=1;keepR();toast('Added to My words');draw()},
  set(v){L={set:v,i:0};draw()},let(v){L.i=+v;draw()},clear(){$('#pad')._clear()},lquiz(){letters(L.set)},rquiz:reading,
  tense(v){V.t=v;draw()},vdrill:verbDrill,mode(v){put('g','mode',{v});draw()},goal(v){put('g','goal',{v:+v});draw()},rate(v){put('g','rate',{v:+v});draw()},
  async install(){if(!ask2)return;ask2.prompt();await ask2.userChoice;ask2=null;draw()},
  take(){merge(inbox);inbox=null;prefs();toast('Progress added');draw()},leave(){inbox=null;draw()},
  async pack(){try{await navigator.clipboard.writeText(await packUp());toast('Progress copied')}catch{toast('Copying is blocked here')}},
  scopy(v){const known=bank().map(i=>ro(word(i).te)).slice(-260).join(', ');navigator.clipboard.writeText(`Roleplay with me so I can practise everyday spoken Telugu as heard in Hyderabad. You play ${SCENES[v][2]}.
Rules: one or two short sentences per turn, in Telugu written with English letters, with common English loanwords. End with something I can answer. Use mostly the words I know and at most two new words or verb forms per turn, and explain each new one right there in the same message. Don't translate your line unless I ask; I'll guess the meaning first and you tell me if I'm right. Ignore my spelling, but gently fix wrong words or grammar.
Words I know: ${known||'only namaste, nenu, meeru, peru'}.
You speak first.`).then(()=>{F.copied=1;draw(true)},()=>toast('Copying is blocked here'))},
  copy(){navigator.clipboard.writeText(bank().map(i=>{const w=word(i);return `${ro(w.te)}\t${w.te}\t${w.en}`}).join('\n')).then(()=>toast('Copied. Paste it into any sheet or note.'),()=>toast('Copying is blocked here'))}
};
function own(te,en,ex){const id='o'+Date.now().toString(36)+(Math.random()*1e4|0);put('c',id,{te,en,ex:ex||'',a:Date.now()});learn(id,1)}
const wl=()=>{$('#wl').innerHTML=wlist()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a]?.(b.dataset.v)});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target.dataset.f;
  if(f==='type')A.typed();
  if(f==='own'){const te=$('#o-te').value.trim(),en=$('#o-en').value.trim();if(!te||!en)return toast('Add both the Telugu and the meaning');own(te,en,$('#o-ex').value.trim());F.form=false;toast('Added to My words');draw()}
  if(f==='load'){unpack($('#code').value).then(o=>{inbox=o;draw()},()=>toast('That does not look like a Maata progress code'))}
  if(f==='scene'){const t=$('#sc').value.trim();if(t&&sample){R={name:t,role:'the other person in this situation the learner described: '+t,m:[]};F.scene=0;turn()}}
  if(f==='reply'){const t=$('#rp').value.trim();if(t&&!R.busy){R.m.push({me:1,te:t});R.draft='';bump('q');bump('c');keepR();turn()}}
  if(f==='guess'){const i=+e.target.dataset.i,m=R.m[i],g=$('#gs').value.trim();if(!g)return;m.gs=0;m.ck={ok:false,note:'Checking...'};draw(false);
    sample.json(`A learner is translating a Telugu sentence. Telugu: ${m.te}\nMeaning: ${m.en}\nLearner's guess: ${g}\nAccept any wording with the right sense. JSON only: {"ok":true or false,"note":"one short sentence: if right, confirm; if wrong, point to the word they misread without giving the full translation"}`,{cache:false}).then(r=>{const v=val(r);m.ck={ok:!!v.ok,note:String(v.note||'')}},x=>{m.ck={ok:false,note:oops(x)}}).then(()=>{keepR();if(route()[0]==='talk')draw(false)})}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='w-q'){F.q=t.value;F.lim=60;wl()}if(t.id==='rp'&&R)R.draft=t.value});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='w-f'){F.f=t.value;wl()}if(t.id==='w-s'){F.s=t.value;wl()}if(t.id==='v-v'){V.v=+t.value;draw()}});
document.addEventListener('keydown',e=>{if(route()[0]!=='play'||!Q||/INPUT/.test(e.target.tagName))return;if(/^[1-4]$/.test(e.key)&&!ans)document.querySelectorAll('.opts button')[e.key-1]?.click();if(e.key==='Enter'&&ans&&e.target.tagName!=='BUTTON')A.next()});

/* keep the session through a page update */
const hot=window.claude?.hot;hot?.snapshot?.(()=>({Q,ans,C,F:{...F,open:null},V,L,D,R}));
const boot=d=>{if(d&&d.C){Q=d.Q;ans=d.ans;C=d.C;Object.assign(F,d.F);V=d.V;L=d.L;D=d.D;if(d.R)R=d.R}draw()};
hot?.ready?hot.ready(boot):boot(hot?.data);fromLink();
}
