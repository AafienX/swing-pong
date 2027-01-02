/* core: storage in memory, shared helpers, Today, Month, Season, Mood, Letter */

const $=i=>document.getElementById(i), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const clamp=(n,a,b)=>Math.min(b,Math.max(a,+n||0)), rid=()=>Array.from(crypto.getRandomValues(new Uint32Array(3)),n=>n.toString(36)).join('');
const ls={get(k){try{return JSON.parse(localStorage.getItem('fx-'+k))}catch{return null}},set(k,v){try{localStorage.setItem('fx-'+k,JSON.stringify(v))}catch{}}};
const p2=n=>String(n).padStart(2,'0'), iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());
const day=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)}, plus=(s,n)=>{const d=day(s);d.setDate(d.getDate()+n);return iso(d)};
const diff=(a,b)=>{const u=s=>{const[x,y,z]=s.split('-').map(Number);return Date.UTC(x,y-1,z)};return Math.round((u(b)-u(a))/864e5)};
const today=()=>iso(new Date()), fmt=(s,o)=>day(s).toLocaleDateString('en-GB',o), long=s=>fmt(s,{day:'numeric',month:'long',year:'numeric'});


const word=n=>['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'][n]||String(n);

/* state: one document per item */
let S=new Map(), ready=false, db=null, assets=null, pen=null, dirty=false, just='', lastSig='';
const GR=[['today','Today',['today']],['plan','Plan',['week','month','season']],['money','Money',['money','history','budget','savings','trends']],['journal','Journal',['diary','mood','letter']]];
const LB={week:'Week',month:'Month',season:'Season',money:'Overview',history:'History',budget:'Budget',savings:'Savings',trends:'Trends',diary:'Diary',mood:'Mood',letter:'Letter'};
const grp=v=>GR.find(g=>g[2].includes(v)), isV=v=>!!grp(v)||v==='settings';
const U={v:isV(location.hash.slice(1))?location.hash.slice(1):'today',d:today(),m:today().slice(0,7),wk:'',open:'',hour:-1,draw:false,c:'#ff3b2b',timer:ls.get('timer')}, draft={};
const all=(k,f=()=>true)=>[...S].filter(([,o])=>o.k===k&&f(o)).map(([id,o])=>({id,...o})).sort((a,b)=>(a.o||0)-(b.o||0));
const set=()=>({k:'set',start:'',free:20,...(S.get('settings')||{})});
const pend=new Map(), busy=new Set();
function put(id,o,quiet){if(!ready)return;if(o)S.set(id,o);else S.delete(id);pend.set(id,o);flush(id);if(!quiet)render()}
const edit=(id,f,q)=>{const o=S.get(id);if(o)put(id,{...o,...f},q)};
async function flush(id){
  if(!db){ls.set('items',[...S]);pend.delete(id);return}
  if(busy.has(id))return;busy.add(id);
  while(pend.has(id)){const o=pend.get(id);pend.delete(id);
    try{const r=db.doc('planner/'+id);o?await r.set(o):await r.delete()}
    catch(e){if(!pend.has(id))pend.set(id,o);busy.delete(id);toast('Not saved. Check your connection.','Try again',()=>[...pend.keys()].forEach(flush));return}}
  busy.delete(id)}
const conf=f=>put('settings',{...set(),...f});
function toast(t,b,f){const e=$('toast');e.innerHTML=`<span>${esc(t)}</span>`+(b?`<button>${b}</button>`:'<i style="width:12px;height:44px"></i>');e.className='on';if(b)e.lastChild.onclick=()=>{e.className='';f()};clearTimeout(toast.t);toast.t=setTimeout(()=>e.className='',b==='Try again'?3e4:5e3)}
const kill=(id,w)=>{const o=S.get(id);if(!o)return;if(o.rp){const q=S.get(o.rp);if(q)put(o.rp,{...q,skip:[...(q.skip||[]),o.rd||o.d].slice(-60)},1)}put(id,null);toast(w+' deleted','Undo',()=>put(id,o))};


/* season */
const start=()=>/^\d{4}-\d\d-\d\d$/.test(set().start)?set().start:today(), last=()=>plus(start(),83);
const where=d=>{const n=diff(start(),d);return n===-1?'The season starts tomorrow.':n<0?(n>-7?`The season starts on ${fmt(start(),{weekday:'long'})}.`:`The season starts on ${fmt(start(),{day:'numeric',month:'long'})}.`):n>83?'The season is over.':`Day ${n+1} of 84.`};
const coverOf=on=>all('cover',c=>c.on===on)[0];
/* a day develops into colour once something on it is done */
let lit=new Set();const light=()=>{lit=new Set();for(const o of S.values()){if(o.k==='task'&&o.done||o.k==='mood'||o.k==='tx'&&o.h)lit.add(o.d);if(o.k==='it'){const g=S.get(o.pg);if(g)lit.add(g.d)}if(o.k==='habit')for(const d in o.done||{})if(o.done[d])lit.add(d)}};

/* mood: x is pleasantness, y is energy, both 0 to 100 */
const WORDS=[[['Furious','Anger that wants to act now'],['Panicked','Alarm, hard to think straight'],['Stressed','More being asked than you have'],['Surprised','Caught off guard'],['Thrilled','A rush of good news'],['Ecstatic','Joy at full volume']],
[['Angry','Something feels unfair'],['Anxious','Braced for something that may not come'],['Restless','Can\u2019t settle on anything'],['Energised','Charged up and ready'],['Excited','Looking forward, loudly'],['Inspired','An idea is pulling you along']],
[['Frustrated','Blocked from where you want to be'],['Worried','A thought that keeps returning'],['Uneasy','Something is off, hard to name'],['Curious','Wanting to know more'],['Hopeful','Good outcomes feel possible'],['Proud','Pleased with what you did']],
[['Disappointed','It fell short of what you hoped'],['Flat','Nothing much moves you'],['Bored','Attention with nowhere to go'],['Easygoing','Nothing to push against'],['Content','This is enough'],['Grateful','Aware of something given to you']],
[['Sad','Feeling a loss, big or small'],['Lonely','Wanting company you don\u2019t have'],['Tired','Running low'],['Calm','Steady and unhurried'],['Relaxed','Tension has let go'],['Loved','Held in someone\u2019s care']],
[['Low','Heavy and slow'],['Drained','Nothing left to give'],['Numb','Feelings turned right down'],['Mellow','Soft and slow'],['Peaceful','Quiet inside'],['Serene','Still, and glad of it']]];
const ARO=['Work','Study','Family','Friends','Alone','Health','Sleep','Food','Exercise','Money','Travel','Phone'];
const cell=v=>Math.min(5,Math.floor(clamp(v,0,100)/100*6)), near=(x,y)=>WORDS[5-cell(y)][cell(x)];
const quad=m=>(m.y>=50?0:2)+(m.x>=50?1:0), tone=m=>quad(m)*2+(Math.hypot(m.x-50,m.y-50)>32?1:0);
const CN=[[214,48,38],[255,190,58],[34,58,140],[92,166,130]];
const mcol=(x,y)=>{x=clamp(x,0,100)/100;y=clamp(y,0,100)/100;const f=t=>t*t*(3-2*t),a=f(x),b=f(y),d=Math.exp(-((x-.5)**2+(y-.5)**2)*16)*.3;return[0,1,2].map(i=>{const v=(CN[0][i]*(1-a)+CN[1][i]*a)*b+(CN[2][i]*(1-a)+CN[3][i]*a)*(1-b);return Math.round(v+(238-v)*d)})};
const css=m=>`rgb(${mcol(m.x,m.y)})`, moods=f=>all('mood',f), moodOf=d=>{const l=moods(m=>m.d===d).at(-1);return l?tone(l):-1};
let fieldCv;function paintField(c){if(!fieldCv){fieldCv=document.createElement('canvas');fieldCv.width=fieldCv.height=360;const g=fieldCv.getContext('2d'),I=g.createImageData(360,360);for(let y=0,i=0;y<360;y++)for(let x=0;x<360;x++,i+=4){const q=mcol(x/3.59,100-y/3.59);I.data[i]=q[0];I.data[i+1]=q[1];I.data[i+2]=q[2];I.data[i+3]=255}g.putImageData(I,0,0);g.globalCompositeOperation='overlay';g.globalAlpha=.34;g.fillStyle=g.createPattern(grain(),'repeat');g.fillRect(0,0,360,360)}copy(c,fieldCv)}
function feel(past,cancel){const m=U.mood,w=m&&near(m.x,m.y);
  return`<div class="feel"><div class="field" id="field" role="application" tabindex="0" aria-label="Mood field. Arrow keys move the point. Left is unpleasant, right is pleasant, up is more energy.${w?' Now: '+w[0]:''}"><canvas data-field="1"></canvas><span class="t">High energy</span><span class="b">Low energy</span><span class="l">Bad</span><span class="rr">Good</span>${past.map(p=>`<i style="left:${clamp(p.x,0,100)}%;top:${100-clamp(p.y,0,100)}%"></i>`).join('')}<i class="pin" id="pin" style="left:${m?m.x:50}%;top:${m?100-m.y:50}%;${m?'':'display:none'}"></i></div>
  <div><p class="wd" id="mw">${w?w[0]:'Touch the field'}</p><p class="dim" id="mg">${w?w[1]+'.':'Put a point where you are right now.'}</p><div id="mrest" ${m?'':'hidden'}><select id="msel" aria-label="Pick a word instead">${WORDS.map((q,i)=>q.map((z,j)=>`<option value="${i},${j}" ${w===z?'selected':''}>${z[0]}</option>`).join('')).join('')}</select><p style="margin-top:22px">What\u2019s around it?</p><div class="tags">${ARO.map(t=>`<button data-a="tag" data-n="${t}" aria-pressed="${!!m?.tags.includes(t)}">${t}</button>`).join('')}</div><input id="mn" data-d maxlength="300" placeholder="A few words, if you like" aria-label="Note" autocomplete="off"><div style="margin-top:18px"><button class="solid" data-a="msave">Save</button>${cancel?'<button data-a="mcancel">Cancel</button>':''}</div></div>${!m&&cancel?'<button data-a="mcancel" id="mc0">Cancel</button>':''}</div></div>`}

/* prints */
const cache=new Map(), photos=new Map();
const ph=c=>c?.ph&&/^[\w-]{1,120}$/.test(c.ph)?c.ph:'';
function photo(id){if(!photos.has(id))photos.set(id,new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=blobURL(id)}));return photos.get(id)}
async function print(d,w,num,hr){const c=coverOf('d'+d),s=clamp(c?.seed,0,9999),p=ph(c),mo=moodOf(d),k=[d,w,num,s,p,mo,hr??''].join();if(cache.has(k))return cache.get(k);
  const im=p?await photo(p):null,cv=document.createElement('canvas');paintPrint(cv,w,Math.round(w*1.25),d,s,num?String(+d.slice(8)):'',im,mo,hr);if(cache.size>260)cache.delete(cache.keys().next().value);cache.set(k,cv);return cv}
const copy=(to,from)=>{to.width=from.width;to.height=from.height;to.getContext('2d').drawImage(from,0,0)};
let run=0;async function develop(){const me=++run;const fc=document.querySelector('canvas[data-field]');if(fc)paintField(fc);let t=performance.now();
  for(const c of[...document.querySelectorAll('canvas[data-p]')]){if(me!==run)return;const d=c.dataset.p,big=c.dataset.big,hr=c.dataset.hr?+c.dataset.hr:undefined;
    if(big){await document.fonts.load('600 80px "Instrument Sans"').catch(()=>{});const w=Math.min(760,Math.round(c.clientWidth*Math.min(devicePixelRatio||1,1.6)))||600;copy(c,await print(d,120,1,hr));await new Promise(r=>setTimeout(r,16));if(me!==run)return;const f=await print(d,w,1,hr);if(me===run)copy(c,f)}
    else{copy(c,await print(d,Math.min(150,Math.round(c.clientWidth*1.3))||70,0));if(performance.now()-t>24){await new Promise(r=>setTimeout(r));t=performance.now()}}}}

/* wax pencil */
const trail=p=>{let s=`M${p[0]} ${p[1]}`;if(p.length<5)return s+`l.1 .1`;for(let i=2;i<p.length-2;i+=2)s+=`Q${p[i]} ${p[i+1]} ${(p[i]+p[i+2])/2} ${(p[i+1]+p[i+3])/2}`;return s};
const COL=['#ff3b2b','#ffffff','#ffd60a'], stroke=o=>`<path d="${trail((o.p||[]).slice(0,900).map(n=>Math.round(clamp(n,-20,520)*10)/10))}" stroke="${COL.includes(o.c)?o.c:COL[0]}" stroke-width="6"/>`;
const inks=()=>all('ink',o=>o.on==='d'+U.d&&o.p?.length>1);
const RING='<svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><path d="M62 5C30 0 4 18 5 52c1 30 26 45 52 42 28-3 41-24 38-50C92 17 66 2 38 9"/></svg>';

const tick=(a,id,on,l)=>`<button class="tick" data-a="${a}" data-id="${id}" role="checkbox" aria-checked="${!!on}" aria-label="${esc(l)}"><i></i></button>`;
const frame=(d,num,ring)=>{const t=all('task',t=>t.d===d).length,on=lit.has(d);return`<button class="fr${on?' on':''}" data-a="go" data-n="${d}" aria-label="${esc(long(d))}${on?', something done':''}${t?`, ${t} task${t>1?'s':''}`:''}"><canvas data-p="${d}"></canvas>${num?`<b class="n">${+d.slice(8)}</b>${t?`<em>${t} task${t>1?'s':''}</em>`:''}`:''}${ring?RING:''}</button>`};
const step=(a,id,v,l)=>`<span class="step"><button data-a="${a}" data-id="${id}" data-n="-1" aria-label="Fewer hours, ${esc(l)}">−</button><span class="n">${+v.toFixed(1)} h</span><button data-a="${a}" data-id="${id}" data-n="1" aria-label="More hours, ${esc(l)}">+</button></span>`;

const mline=m=>`${m.at?esc(m.at)+' ':''}${esc(m.w)}${m.tags?.length?', '+esc(m.tags.join(', ').toLowerCase()):''}`;
const V={
today(){const d=U.d,is=d===today(),ts=all('task',t=>t.d===d).sort((a,b)=>(b.big?1:0)-(a.big?1:0)),left=ts.filter(t=>!t.done),at=left.map(t=>t.at).filter(Boolean).sort()[0],late=is?all('task',t=>t.d<d&&!t.done&&!t.rp):[],c=coverOf('d'+d)||{},ik=inks();
  const say=(!ts.length?'Nothing planned.':!left.length?'All done.':`${word(left.length)} thing${left.length>1?'s':''} ${left.length<ts.length?'left':'to do'}${at?`, ${left.length>1?'the first ':''}at ${at}`:''}.`)+' '+where(d);
  const T=t=>`<div class="task ${t.big?'key':''} ${t.done?'done':''} ${just===t.id?'just':''}">${tick('tick',t.id,t.done,t.t)}<button class="nm" data-a="open" data-id="${t.id}" aria-expanded="${U.open===t.id}"><span>${esc(t.t)}</span></button><time class="n">${esc(t.at||'')}</time>${U.open===t.id?`<div class="more row"><input id="e-${t.id}" data-c="name" data-id="${t.id}" value="${esc(t.t)}" aria-label="Task"><input type="time" id="at-${t.id}" data-c="at" data-id="${t.id}" value="${esc(t.at||'')}" aria-label="Time"><button class="txt" data-a="big" data-id="${t.id}">${t.big?'Make smaller':'Make bigger'}</button><button class="txt" data-a="tmrw" data-id="${t.id}">Next day</button>${t.rp?`<button class="txt" data-a="unrep" data-id="${t.id}">Stop repeating</button>`:`<button class="txt" data-a="rep" data-n="7" data-id="${t.id}">Repeat daily</button><button class="txt" data-a="rep" data-n="1" data-id="${t.id}">Repeat weekly</button>`}<button class="txt" data-a="del" data-id="${t.id}">Delete</button></div>`:''}</div>`;
  const hr=t=>clamp(t.at.slice(0,2),6,23),now=new Date(),nh=now.getHours()+now.getMinutes()/60;
  const H=Array.from({length:18},(_,i)=>{const h=i+6,x=ts.filter(t=>t.at&&hr(t)===h);return`<button data-a="hour" data-n="${h}" data-id="${x[0]?.id||''}" class="${x.length?'has':''} ${x.length&&x.every(t=>t.done)?'ok':''} ${U.hour===h?'sel':''}" aria-label="${h}:00${x.length?', '+esc(x.map(t=>t.t).join(', ')):', free'}">${i%3?'':`<small class="n">${h}</small>`}</button>`}).join('');
  return`<div class="day"><div class="left"><div class="print${U.draw?' draw':''}" id="print"><canvas data-p="${d}" data-big="1" ${is?`data-hr="${Math.floor(new Date().getHours()+new Date().getMinutes()/60)}"`:''} role="img" aria-label="Landscape print for ${esc(long(d))}"></canvas><svg class="ink" id="ink" viewBox="0 0 400 500" aria-hidden="true">${ik.map(stroke).join('')}</svg><div class="cap"><input id="w-d${d}" data-c="word" maxlength="40" value="${esc(c.word||'')}" placeholder="${fmt(d,{weekday:'long'})}" aria-label="Title for this day" autocomplete="off"><span>${fmt(d,{month:'long',year:'numeric'})}</span></div></div>
  <div class="tools">${U.draw?COL.map(x=>`<button class="dot" data-a="col" data-n="${x}" aria-pressed="${U.c===x}" aria-label="${{'#ff3b2b':'Red','#ffffff':'White','#ffd60a':'Yellow'}[x]} pencil"><i style="background:${x}"></i></button>`).join('')+`<button data-a="undo" ${ik.length?'':'disabled class="dim"'}>Undo</button><button data-a="draw">Done</button>`:`<button data-a="nav" data-n="-1">Back</button>${is?'':'<button data-a="nav" data-n="0">Today</button>'}<button data-a="nav" data-n="1">Next</button><span style="flex:1"></span><button data-a="draw">Draw</button><button data-a="seed">${ph(c)?'Remove photo':'New picture'}</button>${assets?'<button data-a="pick">Photo</button>':''}`}</div></div>
  <div class="right"><p class="lede">${say}</p>${late.length?`<p class="row" style="margin-bottom:14px"><span class="dim">${word(late.length)} unfinished from earlier.</span><button class="txt" data-a="late">Move to today</button></p>`:''}
  ${ts.map(T).join('')}<form class="add" data-f="task"><input id="nt" data-d placeholder="Add a task, or chai 40" aria-label="Add a task or something you spent" autocomplete="off"><button>Add</button></form>
  <section class="sec"><h2>Hours</h2><div class="line">${H}${is&&nh>=6?`<i class="now" style="left:${((nh-6)/18*100).toFixed(2)}%"></i>`:''}</div>${U.hour>-1?`<form class="add" data-f="hour"><input id="hr" placeholder="At ${U.hour}:00" aria-label="Plan for ${U.hour}:00" autocomplete="off"><button>Add</button></form>`:''}</section>
  <section class="sec"><h2>Every day</h2>${all('habit').map(h=>{const on=h.done?.[d],run=U.timer?.id===h.id,got=Object.keys(h.done||{}).filter(x=>x>=start()&&x<=last()&&h.done[x]).length;return`<div class="habit">${tick('habit',h.id,on,h.t)}<button class="nm" data-a="open" data-id="${h.id}" aria-expanded="${U.open===h.id}">${esc(h.t)}</button>${h.m&&is?`<button class="n ${run?'':'dim'}" data-a="time" data-id="${h.id}" ${run?'id="clock"':''} aria-label="${run?'Stop':'Start'} timer, ${esc(h.t)}">${run?'':clamp(h.m,1,600)+' min'}</button>`:'<i></i>'}${U.open===h.id?`<div class="more row"><input id="e-${h.id}" data-c="name" data-id="${h.id}" value="${esc(h.t)}" aria-label="Habit"><label>Minutes <input type="number" min="0" max="600" id="m-${h.id}" data-c="min" data-id="${h.id}" value="${clamp(h.m,0,600)}"></label><button class="txt" data-a="del" data-id="${h.id}">Delete</button></div>`:''}<div class="bars" role="img" aria-label="${got} of 84 days done">${Array.from({length:84},(_,i)=>{const x=plus(start(),i);return`<i class="${h.done?.[x]?'y':''} ${x===today()?'t':''}"></i>`}).join('')}</div></div>`}).join('')}<form class="add" data-f="habit"><input id="nh" data-d placeholder="Add a daily habit" aria-label="Add a daily habit" autocomplete="off"><button>Add</button></form></section>${todayMoney(d)}
  ${d<=today()?`<section class="sec"><h2>Mood</h2>${U.feel?feel([],1):`<div class="row">${moods(m=>m.d===d).map(m=>`<span class="row" style="gap:9px"><i style="width:14px;height:14px;border-radius:50%;background:${css(m)}"></i>${mline(m)}</span>`).join('')}<button class="txt" data-a="feel">${moods(m=>m.d===d).length?'Check in again':is?'How are you feeling?':'How did it feel?'}</button></div>`}</section>`:''}
  ${d<=today()?`<section class="sec"><h2>Diary</h2>${all('page',p=>p.d===d).length?`<div class="minis">${all('page',p=>p.d===d).slice(0,4).map(p=>`<button data-a="dday" aria-label="Open this day\u2019s diary page">${pgH(p,'one still','')}</button>`).join('')}</div>`:''}<button class="txt" data-a="dday">${all('page',p=>p.d===d).length?'Open':'Start this day\u2019s page'}</button></section>`:''}
</div></div>`},
month(){const[y,m]=U.m.split('-').map(Number),n=new Date(y,m,0).getDate(),off=(new Date(y,m-1,1).getDay()+6)%7,c=coverOf('m'+U.m)||{},nm=fmt(U.m+'-01',{month:'long'}),w=c.word||nm;let h=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>`<span>${x}</span>`).join('')+'<i></i>'.repeat(off),k=0;
  for(let i=1;i<=n;i++){const d=U.m+'-'+p2(i);if(lit.has(d))k++;h+=frame(d,1,d===today())}
  return`<div class="page"><div class="head" style="--n:${Math.max(6,w.length)}"><input id="w-m${U.m}" data-c="word" maxlength="18" value="${esc(w)}" aria-label="Month title" autocomplete="off"></div><div class="row sb"><span class="dim">${k?`${word(k)} day${k>1?'s':''} in colour.`:'A day turns to colour once you finish something on it.'}</span><span class="row"><button data-a="nav" data-n="-1">Back</button>${U.m===today().slice(0,7)?'':'<button data-a="nav" data-n="0">This month</button>'}<button data-a="nav" data-n="1">Next</button></span></div><div class="cal">${h}</div></div>`},
season(){const g=all('goal'),need=g.reduce((a,x)=>a+clamp(x.h,0,80),0),free=clamp(set().free,1,100),wk=Math.floor(diff(start(),today())/7),N=n=>+n.toFixed(1),max=Math.max(need,free);
  let w='';for(let i=0;i<12;i++){w+=`<span class="n">${i+1}</span>`;for(let j=0;j<7;j++){const d=plus(start(),i*7+j);w+=frame(d,0,d===today())}}
  const inC=Array.from({length:84},(_,i)=>plus(start(),i)).filter(d=>lit.has(d)).length;
  return`<div class="page"><div class="head" style="--n:12"><h1>Twelve weeks</h1></div><div class="row sb"><span class="dim">${long(start())} to ${long(last())}. ${where(today())}</span><label class="row">Starts <input type="date" id="start" data-c="start" value="${start()}" style="width:auto"></label></div></div>
  <div class="sheet"><div class="wall">${w}</div></div><div class="page"><p class="dim" style="padding-top:12px">${inC} of 84 days in colour.</p>
  <section class="load"><p class="big">${!g.length?'No goals yet.':`${N(need)} hours of goals in a ${N(free)}-hour week.`}</p>${g.length?`<div class="stack">${g.filter(x=>x.h>0).map(x=>`<div class="${x.h/max<.16?'sm':''}" style="width:${clamp(x.h,0,80)/max*100}%" title="${esc(x.t)}">${esc(x.t)}</div>`).join('')}<div class="lim${free/max>.6?' r':''}" style="left:${free/max*100}%"><span>${need>free?`${N(need-free)} h over`:need<free?`${N(free-need)} h spare`:'Exactly full'}</span></div></div>`:''}<p class="row"><span>Hours you really have each week</span>${step('free','',free,'free time')}</p></section>
  <section class="sec">${g.map(x=>{const v=x.w||[];return`<article class="goal"><div><button class="nm" data-a="open" data-id="${x.id}" aria-expanded="${U.open===x.id}">${esc(x.t)}</button>${U.open===x.id?`<div class="more"><input id="e-${x.id}" data-c="name" data-id="${x.id}" value="${esc(x.t)}" aria-label="Goal"><input id="y-${x.id}" data-c="why" data-id="${x.id}" value="${esc(x.why||'')}" placeholder="What counts as done?" aria-label="What counts as done"><button class="txt" data-a="del" data-id="${x.id}">Delete</button></div>`:`<p class="dim">${esc(x.why||'')}</p>`}</div><div><div class="wks">${Array.from({length:12},(_,i)=>`<button class="n ${v[i]===1?'hit':v[i]===2?'miss':''} ${i===wk?'cur':''}" data-a="wk" data-id="${x.id}" data-n="${i}" aria-label="Week ${i+1}, ${v[i]===1?'hit':v[i]===2?'missed':'open'}">${i+1}</button>`).join('')}</div><div class="row sb"><span class="dim">${v.filter(z=>z===1).length} of 12 weeks hit</span>${step('hrs',x.id,clamp(x.h,0,80),x.t)}</div></div></article>`}).join('')}<form class="add" data-f="goal" style="border-top:1px solid var(--line)"><input id="ng" data-d placeholder="Add a goal" aria-label="Add a goal" autocomplete="off"><button>Add</button></form><p class="dim">Tap a week once for hit, twice for missed.</p></section></div>`},
mood(){const t=today(),ms=moods(),wk=ms.filter(m=>m.d>plus(t,-7)),q=[0,0,0,0];wk.forEach(m=>q[quad(m)]++);const top=q.indexOf(Math.max(...q)),share=wk.length?q[top]/wk.length:0,nm=['tense','bright','low','calm'][top];
  const say=wk.length<3?'Check in a few times and the week will show its shape.':share>=.5?`${share>=.8?'Nearly all':'Mostly'} ${nm} this week.`:'A mixed week.';
  const B=Array.from({length:28},(_,i)=>plus(t,i-27)).map(d=>{const x=ms.filter(m=>m.d===d);return`<button data-a="go" data-n="${d}" aria-label="${esc(long(d))}: ${x.length?esc(x.map(m=>m.w).join(', ')):'no check-in'}">${x.map(m=>`<i style="background:${css(m)}"></i>`).join('')}</button>`}).join('');
  const T={};ms.forEach(m=>(m.tags||[]).forEach(g=>{(T[g]??=[]).push(m)}));const A=Object.entries(T).filter(([,x])=>x.length>1).map(([g,x])=>({g,n:x.length,v:x.reduce((a,m)=>a+m.x,0)/x.length,e:x.reduce((a,m)=>a+m.y,0)/x.length})).sort((a,b)=>b.v-a.v);
  const r6=ms.slice(-6),heavy=r6.length>3&&r6.filter(m=>m.x<34).length>=4;
  return`<div class="page"><div class="head" style="--n:8"><h1>Mood</h1></div><p class="lede" style="margin:10px 0 30px">${say}</p>${feel(ms.filter(m=>m.d>plus(t,-30)),0)}
  ${heavy?'<p class="help">The last few have been hard ones. If it isn\u2019t lifting, tell someone you trust, or call Tele-MANAS on <a href="tel:14416" style="color:inherit"><b>14416</b></a>. It\u2019s free, confidential and open day and night across India.</p>':''}
  ${ms.length?`<section class="sec"><h2>Last four weeks</h2><div class="bands">${B}</div><div class="row sb dim" style="margin-top:8px"><span>${fmt(plus(t,-27),{day:'numeric',month:'long'})}</span><span>Today</span></div></section>`:''}
  ${A.length?`<section class="sec"><h2>What was around</h2><div class="around">${A.map(a=>{const w=Math.abs(a.v-50);return`<span>${esc(a.g)}</span><div><i style="background:${css({x:a.v,y:a.e})};width:${Math.max(.6,w)}%;${a.v<50?'right':'left'}:50%"></i></div><span class="dim n">${a.n} times</span>`}).join('')}</div><p class="row sb dim" style="margin-top:12px"><span>Felt worse</span><span>Felt better</span></p></section>`:''}
  ${ms.length?`<section class="sec"><h2>Check-ins</h2><div style="margin-top:12px">${ms.slice().sort((a,b)=>(b.d+b.at).localeCompare(a.d+a.at)).slice(0,40).map(m=>`<div class="ent"><i style="background:${css(m)}"></i><div><p>${esc(m.w)}</p><span class="dim">${fmt(m.d,{weekday:'short',day:'numeric',month:'short'})}${m.at?', '+esc(m.at):''}${m.tags?.length?'. '+esc(m.tags.join(', ')):''}</span>${m.note?`<p style="font-size:17px;margin:4px 0 8px">${esc(m.note)}</p>`:''}</div><button class="dim" data-a="del" data-id="${m.id}" aria-label="Delete check-in, ${esc(m.w)}">Delete</button></div>`).join('')}</div></section>`:''}</div>`},
letter(){const l=S.get('letter')||{},til=/^\d{4}-\d\d-\d\d$/.test(l.until)?l.until:last(),open=today()>=til,pd=l.sealed?til:last();
  return`<div class="day letter"><div class="left"><div class="print"><canvas data-p="${pd}" data-big="1" role="img" aria-label="Landscape print for ${esc(long(pd))}"></canvas><div class="cap"><span>${fmt(pd,{weekday:'long'})}</span><span>${fmt(pd,{month:'long',year:'numeric'})}</span></div></div></div><div class="right">${l.sealed?`<p class="lede">${open?'Your letter is ready.':`Sealed until ${fmt(til,{day:'numeric',month:'long'})}. ${diff(today(),til)} days to go.`}</p><button class="txt" data-a="unseal">${open?'Open it':U.open==='seal'?'Tap again to break the seal':'Open early'}</button>`:`<p class="lede">${l.on&&l.t&&open?`You wrote this on ${fmt(l.on,{day:'numeric',month:'long'})}.`:'Write to yourself at the end of the season.'}</p><textarea id="lt" data-c="letter" placeholder="Dear Fienx," aria-label="Letter to yourself">${esc(l.t||'')}</textarea><button class="txt" data-a="seal">Seal until ${fmt(last()>today()?last():plus(today(),84),{day:'numeric',month:'long'})}</button>`}</div></div>`}};

const mode=()=>{const m=ls.get('mode')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');document.documentElement.dataset.mode=m;document.documentElement.classList.toggle('hush',!!ls.get('hush'))};
function chrome(){const g=grp(U.v);for(const b of $('nav').querySelectorAll('[data-g]'))b.dataset.g===g?.[0]?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');
  const t=g&&g[2].length>1?g[2].map(v=>`<button data-a="view" data-n="${v}" ${v===U.v?'aria-current="page"':''}>${LB[v]}</button>`).join(''):U.v==='settings'?'<button data-a="view" data-n="today">Back</button>':'';
  if($('tabs')._h!==t){$('tabs')._h=t;$('tabs').innerHTML=t}$('tabs').className=U.v==='letter'?'over':'';
  const n=ls.get('saved'),old=n?Math.floor((Date.now()-n)/864e5):-1,f=U.v==='settings'?'':`<button class="dim" data-a="view" data-n="settings">Settings</button>${U.v==='today'&&S.size>25&&(old<0||old>13)?`<button class="dim" data-a="bsave">${old<0?'You haven\u2019t saved a backup yet':`Last backup ${old} days ago`}</button>`:''}`;if($('foot')._h!==f){$('foot')._h=f;$('foot').innerHTML=f}}
function render(){
  if(pen||hold!==null||DY.g){dirty=true;return}
  chrome();
  if(!ready)return;light();
  const h=V[U.v](),dy=()=>{if($('main').querySelector('.pg')){syncDiary();tools()}};if(h===lastSig)return dy();if(DY.ed&&U.v==='diary')stopEd();lastSig=h;
  const a=document.activeElement,id=$('main').contains(a)?a.id:'',v=a?.value,ss=id&&/text|area/.test(a.type)?[a.selectionStart,a.selectionEnd]:0,old=$('main').querySelector('canvas[data-big]');
  $('main').innerHTML=h;
  const nw=$('main').querySelector('canvas[data-big]');if(old&&nw&&old.dataset.p===nw.dataset.p&&old.width>1)copy(nw,old);
  for(const e of $('main').querySelectorAll('[data-d]'))if(draft[e.id])e.value=draft[e.id];
  if(id&&$(id)){const e=$(id);if(e.dataset.c&&v!==undefined)e.value=v;e.focus({preventScroll:true});if(ss)try{e.setSelectionRange(...ss)}catch{}}
  clock();develop();dy()}
function clock(){const t=U.timer;if(!t)return;const s=Math.ceil((t.end-Date.now())/1000);
  if(s<=0){U.timer=null;ls.set('timer',null);const h=S.get(t.id);if(h){put(t.id,{...h,done:{...h.done,[t.d]:1}});toast(h.t+' done')}return}
  const e=$('clock');if(e)e.textContent=`${Math.floor(s/60)}:${p2(s%60)}`}
setInterval(clock,500);
let td=today();setInterval(()=>{if(td!==today()){if(U.d===td)U.d=today();td=today();spawn()}render()},60000);
function go(v){const g0=grp(v);if(g0)ls.set('g-'+g0[0],v);if(U.v==='diary'){stopEd();DY.sel='';DY.tool='';DY.menu=''}if(v!=='diary'){DY.shelf=false;DY.d='';DY.i=-1}U.v=v;U.mood=null;U.feel=false;delete draft.mn;U.open='';U.hour=-1;U.draw=false;if(location.hash.slice(1)!==v)history.replaceState(null,'','#'+v);render();scrollTo(0,0)}
addEventListener('hashchange',()=>{const v=location.hash.slice(1);if(isV(v)&&v!==U.v)go(v)});
const cov=(on,f)=>{const c=coverOf(on);c?edit(c.id,f):put(rid(),{k:'cover',on,...f})};

const place=(x,y)=>{U.mood={tags:[],...U.mood,x:Math.round(clamp(x,0,100)*10)/10,y:Math.round(clamp(y,0,100)*10)/10};const w=near(U.mood.x,U.mood.y),p=$('pin');p.style.cssText=`left:${U.mood.x}%;top:${100-U.mood.y}%`;$('mw').textContent=w[0];$('mg').textContent=w[1]+'.';$('mrest').hidden=false;$('mc0')?.remove();$('msel').value=(5-cell(U.mood.y))+','+cell(U.mood.x);$('field').setAttribute('aria-label','Mood field. Now: '+w[0]);lastSig=''};
const A={
feel(){U.feel=true;U.mood=null;render();$('field')?.focus({preventScroll:true})},mcancel(){U.feel=false;U.mood=null;delete draft.mn;render()},
tag(n,id,b){const t=U.mood.tags;U.mood.tags=t.includes(n)?t.filter(x=>x!==n):[...t,n];b.setAttribute('aria-pressed',U.mood.tags.includes(n));lastSig=''},
msave(){const m=U.mood;if(!m)return;const d=U.v==='today'?U.d:today(),n=new Date(),note=$('mn').value.trim();U.mood=null;U.feel=false;delete draft.mn;put(rid(),{k:'mood',d,at:d===today()?p2(n.getHours())+':'+p2(n.getMinutes()):'',x:m.x,y:m.y,w:near(m.x,m.y)[0],tags:m.tags,note,o:Date.now()});toast('Saved')},
view(n){if(n==='diary'){DY.d='';DY.i=-1;DY.shelf=false}go(n)},mode(n){ls.set('mode',n||null);mode();lastSig='';render()},
nav(n){n=+n;U.open='';U.mood=null;U.feel=false;U.hour=-1;if(U.v==='today')U.d=n?plus(U.d,n):today();else if(U.v==='week')U.wk=n?plus(U.wk||mon(today()),n*7):'';else{const d=day(U.m+'-01');d.setMonth(d.getMonth()+n);U.m=n?iso(d).slice(0,7):today().slice(0,7)}render()},
go(n){U.d=n;go('today')},open(n,id){U.open=U.open===id?'':id;render()},
draw(){U.draw=!U.draw;render()},col(n){U.c=n;render()},undo(){const l=inks().at(-1);if(l)put(l.id,null)},
seed(){const on='d'+U.d,c=coverOf(on)||{};ph(c)?cov(on,{ph:''}):cov(on,{seed:clamp(c.seed,0,9998)+1})},pick(){$('photo').click()},
hour(n,id){if(id){U.hour=-1;U.open=U.open===id?'':id}else U.hour=U.hour===+n?-1:+n;render();$('hr')?.focus()},
tick(n,id){const t=S.get(id);just=t.done?'':id;edit(id,{done:t.done?0:1});just=''},
habit(n,id){const d={...S.get(id).done};d[U.d]?delete d[U.d]:d[U.d]=1;edit(id,{done:d})},
time(n,id){U.timer=U.timer?.id===id?null:{id,d:today(),end:Date.now()+clamp(S.get(id).m,1,600)*6e4};ls.set('timer',U.timer);render()},
big(n,id){U.open='';edit(id,{big:S.get(id).big?0:1})},
tmrw(n,id){U.open='';edit(id,{d:plus(S.get(id).d,1)})},late(){for(const t of all('task',t=>t.d<U.d&&!t.done&&!t.rp))edit(t.id,{d:U.d},1);render()},
del(n,id){kill(id,{tx:'Entry',fix:'Payment',sav:'Goal',owe:'Entry',cat:'Category',task:'Task',habit:'Habit',goal:'Goal',note:'Note',mood:'Check-in'}[S.get(id)?.k]||'Item')},
wk(n,id){const w=Array.from({length:12},(_,i)=>S.get(id).w?.[i]||0);w[n]=(w[n]+1)%3;edit(id,{w})},
hrs(n,id){edit(id,{h:clamp(Math.round(clamp(S.get(id).h,0,80)*2+ +n*2)/2,0,80)})},free:n=>conf({free:clamp(set().free+ +n,1,100)}),
do(n,id){const o=S.get(id);put(id,null,1);put(rid(),{k:'task',t:o.t,d:today(),at:'',big:0,done:0,o:Date.now()});toast('Added to today')},
seal(){const t=$('lt').value.trim();if(!t)return $('lt').focus();clearTimeout(A.lt);put('letter',{k:'letter',t,sealed:1,on:today(),until:last()>today()?last():plus(today(),84)})},
unseal(){const l=S.get('letter');if(today()>=l.until||U.open==='seal'){U.open='';put('letter',{...l,sealed:0})}else{U.open='seal';render()}}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||!ready&&!/view|mode/.test(b.dataset.a))return;A[b.dataset.a](b.dataset.n,b.dataset.id,b)});
document.addEventListener('input',e=>{const t=e.target;if('d' in t.dataset)draft[t.id]=t.value;if(t.dataset.c==='word'&&t.id[2]==='m')t.parentNode.style.setProperty('--n',Math.max(6,t.value.length));
  if(t.dataset.c==='letter'){clearTimeout(A.lt);A.lt=setTimeout(()=>S.get('letter')?.sealed||put('letter',{k:'letter',t:t.value,on:today(),sealed:0},1),900)}});
document.addEventListener('change',async e=>{if(e.target.id==='msel'){const[i,j]=e.target.value.split(',');place((+j+.5)*100/6,(5.5-i)*100/6);return}
  const t=e.target,c=t.dataset.c,id=t.dataset.id,v=(t.value||'').trim();
  if(c==='word')cov(t.id.slice(2),{word:v});
  if(c==='name'&&v)edit(id,{t:v});if(c==='at')edit(id,{at:v});if(c==='why')edit(id,{why:v});if(c==='min')edit(id,{m:clamp(v,0,600)});if(c==='start'&&v)conf({start:v});
  if(t.id==='photo'&&t.files[0]&&assets){const on='d'+U.d;toast('Adding your photo');try{const im=await createImageBitmap(t.files[0]),k=Math.min(1,1400/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=im.width*k;cv.height=im.height*k;cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);const bl=await new Promise(r=>cv.toBlob(r,'image/jpeg',.86)),r=await assets.upload(bl);cov(on,{ph:r.id});toast('Photo added')}catch{toast('That photo didn\u2019t upload. Try a JPG or PNG.')}t.value=''}});
document.addEventListener('submit',e=>{e.preventDefault();if(!ready)return;const f=e.target.dataset.f;if(!f)return;const i=e.target.querySelector('input,textarea'),t=i.value.trim();if(!t)return i.focus();const o=Date.now();delete draft[i.id];i.value='';
  if(f==='task')capture(t,U.d);
  if(f==='hour'){const h=U.hour;U.hour=-1;put(rid(),{k:'task',t,d:U.d,at:p2(h)+':00',big:0,done:0,o})}
  if(f==='habit')put(rid(),{k:'habit',t,m:20,done:{},o});if(f==='goal')put(rid(),{k:'goal',t,why:'',h:3,w:[],o});
  if(f==='dump'){t.split('\n').map(x=>x.trim()).filter(Boolean).forEach((x,n)=>put(rid(),{k:'note',t:x,o:o+n},1));render()}});
document.addEventListener('keydown',e=>{if(e.target.id==='field'){const k={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,5],ArrowDown:[0,-5]}[e.key];if(k){e.preventDefault();place((U.mood?.x??50)+k[0],(U.mood?.y??50)+k[1])}}
if(e.key==='Escape'&&(U.draw||U.open||U.hour>-1)){U.draw=false;U.open='';U.hour=-1;render()}});

/* mood field */
let hold=null;const aim=e=>{const r=$('field').getBoundingClientRect();place((e.clientX-r.left)/r.width*100,100-(e.clientY-r.top)/r.height*100)};
document.addEventListener('pointerdown',e=>{const f=e.target.closest?.('#field');if(!f||!ready)return;e.preventDefault();f.focus({preventScroll:true});hold=e.pointerId;aim(e)});
document.addEventListener('pointermove',e=>{if(hold===e.pointerId&&$('field'))aim(e)});
for(const x of['pointerup','pointercancel'])addEventListener(x,e=>{if(hold===e.pointerId)hold=null});
/* drawing on the print */
const pt=e=>{const r=$('ink').getBoundingClientRect();return[Math.round((e.clientX-r.left)/r.width*4000)/10,Math.round((e.clientY-r.top)/r.height*5000)/10]};
document.addEventListener('pointerdown',e=>{if(!U.draw||pen||!e.target.closest?.('#print'))return;e.preventDefault();const el=document.createElementNS('http://www.w3.org/2000/svg','path');el.setAttribute('stroke',U.c);el.setAttribute('stroke-width',6);$('ink').append(el);pen={el,id:e.pointerId,p:pt(e)};el.setAttribute('d',trail(pen.p))});
document.addEventListener('pointermove',e=>{if(!pen||e.pointerId!==pen.id)return;for(const q of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const[x,y]=pt(q),n=pen.p.length;if(n<900&&Math.hypot(x-pen.p[n-2],y-pen.p[n-1])>2.5)pen.p.push(x,y)}pen.el.setAttribute('d',trail(pen.p))});
const lift=e=>{if(!pen||e.pointerId!==pen.id)return;const p=pen.p;pen=null;put(rid(),{k:'ink',on:'d'+U.d,c:U.c,p,o:Date.now()});dirty=false};
addEventListener('pointerup',lift);addEventListener('pointercancel',lift);
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(develop,250)});

