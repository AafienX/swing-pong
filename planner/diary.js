/* ---------- diary: pages of 1000 by 1400 units, each with photos, text, tape and ink ---------- */
const FNT={pen:['Pen',"'Nothing You Could Do'",.9],scrib:['Scribble',"'Reenie Beanie'",1.25],letter:['Letter',"'Homemade Apple'",.8],neat:['Neat',"'Caveat'",1.15],marker:['Marker',"'Covered By Your Grace'",1.1],type:['Typewriter',"'Special Elite'",.88],book:['Book',"'Newsreader'",1],plain:['Plain',"'Instrument Sans'",.95]};
const fam=f=>(FNT[f]||FNT.pen)[1]+",'Kalam','Noto Sans Telugu',cursive,sans-serif";
const PC=['#16161a','#f4f4f2','#1f3fb0','#d4261c','#2f7d4f','#8a8a90','#b5651d'],TPC=['#e9dfbf','#1c1c20','#d4261c','#a9c6de','#f2b8c0','#8fae8b'],HI=['#ffe45c','#9be7b4','#ffb3c7'];
const PAPER=[['plain','Plain'],['dots','Dots'],['lines','Lines'],['grid','Grid'],['kraft','Kraft'],['black','Black']],FRAME=[['bare','No frame'],['border','White border'],['polaroid','Polaroid'],['taped','Taped'],['corners','Corners']],TONE=[['','Colour'],['mono','Mono'],['faded','Faded']];
const DY={i:-1,sel:'',ed:'',tool:'',shelf:false,menu:'',d:'',vid:rid(),pen:{c:0,w:4,h:-1},tx:ls.get('tx')||{f:'pen',s:46,c:-1},hist:[],blob:{},keep:null};
const its=p=>all('it',o=>o.pg===p).sort((a,b)=>(a.z||0)-(b.z||0));
const wide=matchMedia('(min-width:900px)');
function pagesL(){const l=all('page').sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.o||0)-(b.o||0)),d=DY.d||today();if(!l.some(p=>p.d===d)){const v={id:DY.vid,k:'page',d,o:0,paper:ls.get('paper')||'plain',v:1};const i=l.findIndex(p=>p.d>d);i<0?l.push(v):l.splice(i,0,v)}return l}
const spread=()=>{const l=pagesL();if(DY.i<0||DY.i>=l.length)DY.i=Math.max(0,l.findLastIndex(p=>p.d===(DY.d||today())));if(!wide.matches)return[l[DY.i]];const k=DY.i-DY.i%2;return[l[k],l[k+1]||null]};
const pageOf=id=>pagesL().find(p=>p.id===id);
const topZ=p=>Math.max(0,...its(p).map(o=>o.z||0))+1;
function ensure(p){if(!S.has(p.id)){const{id,v,...o}=p;put(id,{...o,o:Date.now()},1);if(id===DY.vid)DY.vid=rid()}}
function dput(id,o){DY.hist.push([id,S.get(id)||null]);if(DY.hist.length>80)DY.hist.shift();put(id,o,1);syncDiary();tools()}
function addIt(o,pid){const p=pageOf(pid)||cur();ensure(p);const id=rid();DY.sel=o.ty==='ink'?'':id;dput(id,{k:'it',pg:p.id,r:0,z:topZ(p.id),o:Date.now(),...o});const e=document.querySelector(`.pg[data-pg="${p.id}"] .hint`);e&&e.remove();return id}
const cur=()=>{const s=spread().filter(Boolean);return s.find(p=>p.id===DY.act)||s.find(p=>p.d===(DY.d||today())&&!its(p.id).length)||s.at(-1)};

const pcls=p=>`pg ${PAPER.some(x=>x[0]===p.paper)?p.paper:'plain'}`;
const num=(v,a,b,d)=>{v=+v;return Number.isFinite(v)?clamp(v,a,b):d};
function media(o){if(o.ty==='pr')return/^\d{4}-\d\d-\d\d$/.test(o.d)?`<canvas data-pr="${o.d}" aria-label="Picture for ${esc(long(o.d))}"></canvas>`:'';const id=ph(o);return id?`<img src="${DY.blob[id]||blobURL(id)}" alt="${esc(o.alt||'Photo')}" draggable="false">`:''}
const crp=o=>{const c=Array.isArray(o.c)?o.c:[0,0,1,1],w=num(c[2],.03,1,1),h=num(c[3],.03,1,1);return[num(c[0],0,1-w,0),num(c[1],0,1-h,0),w,h]};
function inner(o){
  if(o.ty==='ph'||o.ty==='pr'){const[x,y,w,h]=crp(o),ar=num(o.ar,.1,10,1);return`<div class="${FRAME.some(f=>f[0]===o.fr)?o.fr:'bare'} ${TONE.some(t=>t[0]===o.tn)?o.tn:''}"><div class="cut" style="aspect-ratio:${(w*ar/h).toFixed(4)}">${media(o).replace(/^<(\w+)/,`<$1 style="width:${100/w}%;height:${100/h}%;left:${-x/w*100}%;top:${-y/h*100}%"`)}</div></div>`}
  if(o.ty==='tp')return`<div class="tp" style="background:${TPC[o.c]||TPC[0]}"></div>`;
  const f=FNT[o.f]||FNT.pen;return`<div class="tx ${o.st?'stampd':''} ${o.hl?'hl':''}" spellcheck="false" style="font-family:${esc(fam(o.f))};font-size:${(num(o.s,10,400,46)*f[2]/10).toFixed(2)}cqw;text-align:${{c:'center',r:'right'}[o.al]||'left'};${PC[o.c]?`color:${PC[o.c]};`:''}"></div>`}
const box=o=>`left:${num(o.x,-200,1200,500)/10}%;top:${num(o.y,-200,1600,700)/14}%;${o.st?'':`width:${num(o.w,30,1600,400)/10}cqw;`}transform:translate(-50%,-50%) rotate(${num(o.r,-3600,3600,0)}deg);z-index:${num(o.z,0,8000,0)}`;
const inkP=o=>`<path data-k="${o.id||''}" class="${HI[o.h]?'hi':''}" d="${trail((o.p||[]).slice(0,1600).map(n=>Math.round(num(n,-300,1700,0)*10)/10))}" stroke="${HI[o.h]||PC[o.c]||'currentColor'}" stroke-width="${num(o.w,1,80,4)}"/>`;
/* patch one page in place, so a caret or a drag is never lost */
function fill(el,pid){const list=its(pid),live=new Set();
  for(const o of list){if(o.ty==='ink')continue;live.add(o.id);let e=el.querySelector(`.it[data-i="${o.id}"]`);const{x,y,w,r,z,t,...look}=o,sig=JSON.stringify(look);
    if(!e){e=document.createElement('div');e.className='it';e.dataset.i=o.id;el.append(e)}
    if(e._s!==sig&&DY.ed!==o.id||!e._s){e._s=sig;e.innerHTML=inner(o)+(o.ty==='tx'&&!o.st?'<i class="hd hw" data-h="w"></i>':'')+'<i class="hd" data-h="s"></i>';if(o.ty==='tx')e.firstChild.textContent=o.t||'';const c=e.querySelector('canvas[data-pr]');if(c)print(o.d,el.closest('.book')?420:130,1).then(s=>copy(c,s))}
    else if(o.ty==='tx'){const f=e.firstChild;if(DY.ed===o.id){const g=FNT[o.f]||FNT.pen;f.style.fontFamily=fam(o.f);f.style.fontSize=num(o.s,10,400,46)*g[2]/10+'cqw';f.style.textAlign={c:'center',r:'right'}[o.al]||'left';f.style.color=PC[o.c]||'';f.classList.toggle('hl',!!o.hl)}else if(f.textContent!==(o.t||''))f.textContent=o.t||''}
    if(DY.g?.id!==o.id)e.style.cssText=box(o);const s=DY.sel===o.id&&!!el.closest('.book');e.classList.toggle('sel',s);e.classList.toggle('ed',DY.ed===o.id);if(el.closest('.book')){e.tabIndex=0;e.setAttribute('role','group');e.setAttribute('aria-label',{ph:'Photo',pr:'Picture',tp:'Tape',tx:'Text: '+(o.t||'').slice(0,60)}[o.ty]||'Item')}}
  for(const e of el.querySelectorAll('.it'))if(!live.has(e.dataset.i))e.remove();
  const sv=el.querySelector(':scope>svg'),h=list.filter(o=>o.ty==='ink').map(inkP).join('');if(sv&&sv._h!==h&&!(DY.g?.ink)){sv._h=h;sv.innerHTML=h}}
const pgH=(p,c,hint)=>`<div class="${pcls(p)} ${c}" data-pg="${p.id}"><svg viewBox="0 0 1000 1400" aria-hidden="true"></svg>${hint?'<div class="hint"><p>A blank page. Add a photo, or double-tap anywhere to write.</p></div>':''}<div class="sh"></div></div>`;
function syncDiary(){for(const e of document.querySelectorAll('#main .pg[data-pg]'))fill(e,e.dataset.pg);for(const e of document.querySelectorAll('.book .pg[data-pg]')){e.classList.toggle('edit',!!DY.sel||!!DY.ed);e.classList.toggle('pen',DY.tool==='pen');e.classList.toggle('rub',DY.tool==='rub')}}
V.diary=()=>{const s=spread(),l=pagesL(),a=s.filter(Boolean),c=cur(),nm=p=>fmt(p.d,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  if(DY.shelf)return`<div class="page"><div class="head" style="--n:8"><h1>Diary</h1></div><div class="row"><button class="txt" data-a="dshelf">Back to the page</button></div><div class="shelf">${l.filter(p=>!p.v).reverse().map(p=>`<button data-a="dopen" data-id="${p.id}" aria-label="Open ${esc(nm(p))}">${pgH(p,'one still','')}<span>${fmt(p.d,{weekday:'short',day:'numeric',month:'short'})}</span></button>`).join('')||'<p class="dim">No pages yet.</p>'}</div></div>`;
  const i=l.findIndex(p=>p.id===a[0].id),n=i+a.length;
  return`<div class="dy"><div class="dh"><h1>${a[1]&&a[1].d!==a[0].d?`${fmt(a[0].d,{day:'numeric',month:'long'})} <span class="dim">and ${fmt(a[1].d,{day:'numeric',month:'long',year:'numeric'})}</span>`:nm(a[0])}</h1><span class="row"><button data-a="dgo" data-n="-1" ${i>0?'':'disabled class="dim"'}>Back</button><button data-a="dgo" data-n="1" ${n<l.length?'':'disabled class="dim"'}>Next</button><button data-a="dadd">New page</button><button data-a="dshelf">All pages</button></span></div>
  <div class="book" id="book">${s.length>1?pgH(s[0],'L',!its(s[0].id).length)+(s[1]?pgH(s[1],'R',!its(s[1].id).length):'<button class="pg add R" data-a="dadd">Add a page</button>'):pgH(s[0],'one',!its(s[0].id).length)}</div><div id="dt" role="toolbar" aria-label="Diary tools"></div></div>`};
const B=(a,l,n='',on)=>`<button data-a="${a}" data-n="${n}" ${on===undefined?'':`aria-pressed="${!!on}"`}>${l}</button>`;
const Dt=(a,c,i,on,l)=>`<button class="dot" data-a="${a}" data-n="${i}" aria-pressed="${!!on}" aria-label="${l}"><i style="background:${c}"></i></button>`;
function tools(){const e=$('dt');if(!e)return;const o=S.get(DY.sel),sl=e.scrollLeft,key=(o?.ty||'')+DY.tool+DY.menu;let h;const p=cur();
  if(o&&(o.ty==='ph'||o.ty==='pr'))h=B('icrop','Crop')+B('iturn','Turn')+`<span class="grp">${FRAME.map(f=>B('ifr',f[1],f[0],(o.fr||'bare')===f[0])).join('')}</span><span class="grp">${TONE.map(t=>B('itn',t[1],t[0],(o.tn||'')===t[0])).join('')}</span>`+B('ifront','Front')+B('iback','Back')+B('icopy','Copy')+B('idel','Delete')+B('idone','Done');
  else if(o&&o.ty==='tx')h=`<span class="grp"><button data-a="isz" data-n="-1" aria-label="Smaller text">A−</button><input type="range" id="isz" min="14" max="260" value="${Math.round(num(o.s,10,400,46))}" aria-label="Text size"><button data-a="isz" data-n="1" aria-label="Bigger text">A+</button></span><span class="grp">${Object.entries(FNT).map(([k,f])=>`<button class="fnt" data-a="ifn" data-n="${k}" aria-pressed="${o.f===k}" style="font-family:${esc(fam(k))}">${f[0]}</button>`).join('')}</span><span class="grp">${PC.map((c,i)=>Dt('icl',c,i,o.c===i,['Black','White','Blue','Red','Green','Grey','Brown'][i])).join('')}</span>`+B('ihl','Highlight','',o.hl)+B('ial',{c:'Centred',r:'Right'}[o.al]||'Left')+(DY.ed?'':B('iedit','Edit'))+B('ifront','Front')+B('iback','Back')+B('icopy','Copy')+B('idel','Delete')+B('idone','Done');
  else if(o&&o.ty==='tp')h=`<span class="grp">${TPC.map((c,i)=>Dt('icl',c,i,(o.c||0)===i,['Cream','Black','Red','Blue','Pink','Green'][i]+' tape')).join('')}</span>`+B('ifront','Front')+B('iback','Back')+B('icopy','Copy')+B('idel','Delete')+B('idone','Done');
  else if(DY.tool)h=`<span class="grp">${PC.slice(0,5).map((c,i)=>Dt('pcol',c,i,DY.tool==='pen'&&DY.pen.h<0&&DY.pen.c===i,['Black','White','Blue','Red','Green'][i]+' pen')).join('')}</span><span class="grp">${[3,6,13].map((w,i)=>B('pwid',['Fine','Medium','Thick'][i],w,DY.pen.h<0&&DY.pen.w===w)).join('')}</span><span class="grp">${HI.map((c,i)=>Dt('phi',c,i,DY.pen.h===i&&DY.tool==='pen',['Yellow','Green','Pink'][i]+' highlighter')).join('')}</span>`+B('prub','Erase','',DY.tool==='rub')+B('dundo','Undo')+B('dpen','Done').replace('<button','<button class="fin"');
  else if(DY.menu==='paper')h=PAPER.map(x=>B('dpap',x[1],x[0],(p.paper||'plain')===x[0])).join('')+`<label class="grp">Date <input type="date" id="pdate" value="${esc(p.d)}"></label>`+B('dpgdel',DY.menu2?'Tap again to delete the page':'Delete page')+B('dmenu','Done','');
  else h=(db&&!assets?'':B('dphoto','Photo'))+B('dtext','Text')+B('dpen','Draw')+B('dtape','Tape')+B('dstamp','Date stamp')+B('dprint','Day\u2019s picture')+'<span class="gap"></span>'+B('dmenu','Page','paper')+B('dundo','Undo');
  if(e._h!==h){const same=e._k===key;e._h=h;e._k=key;e.innerHTML=h;e.scrollLeft=same?sl:0}}
function edit1(id){DY.sel=id;DY.ed=id;syncDiary();tools();const f=document.querySelector(`.book .it[data-i="${id}"] .tx`);if(!f)return;f.contentEditable='true';f.focus({preventScroll:true});const r=document.createRange();r.selectNodeContents(f);r.collapse(false);const s=getSelection();s.removeAllRanges();s.addRange(r)}
function stopEd(){const id=DY.ed;if(!id)return;const f=document.querySelector(`.book .it[data-i="${id}"] .tx`);DY.ed='';clearTimeout(DY.tm);const o=S.get(id);if(f&&o){const t=f.innerText.replace(/\n$/,'');f.contentEditable='false';f.blur();if(!t.trim()){put(id,null,1);if(DY.sel===id)DY.sel=''}else if(t!==o.t)dput(id,{...o,t})}syncDiary()}
const newText=(x,y,pid)=>{stopEd();const p=pageOf(pid)||cur(),c=DY.tx.c>=0?DY.tx.c:(p.paper==='black'?1:0);edit1(addIt({ty:'tx',t:'',x,y,w:Math.max(260,Math.min(620,2*Math.min(x,1000-x)-60)),f:DY.tx.f,s:DY.tx.s,c:p.paper==='black'&&c===0?1:c,r:0},p.id))};
const im=f=>{const o=S.get(DY.sel);if(o)dput(DY.sel,{...o,...(typeof f==='function'?f(o):f)})};
const keepTx=()=>{const o=S.get(DY.sel);if(o?.ty==='tx'&&!o.st){DY.tx={f:o.f,s:o.s,c:o.c};ls.set('tx',DY.tx)}};
/* turning a page */
function turn(fn,dir){const bk=$('book');stopEd();DY.sel='';DY.tool='';DY.menu='';DY.act='';const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;if(!bk||calm){fn();render();syncDiary();tools();return}
  const old=[...bk.querySelectorAll('.pg')].map(e=>{const c=e.cloneNode(true);const a=e.querySelectorAll('canvas'),b=c.querySelectorAll('canvas');a.forEach((x,i)=>copy(b[i],x));c.removeAttribute('data-pg');c.classList.add('still');return c});fn();render();const nb=$('book');if(!nb)return;
  const two=old.length>1,w=nb.querySelector('.pg').offsetWidth,lf=document.createElement('div');lf.className='leaf';lf.style.cssText=`width:${w}px;height:100%;`;
  const now=[...nb.querySelectorAll('.pg')],snap=e=>{const c=e.cloneNode(true);const a=e.querySelectorAll('canvas'),b=c.querySelectorAll('canvas');a.forEach((x,i)=>copy(b[i],x));c.removeAttribute('data-pg');c.classList.add('still');return c};
  const o={duration:two?620:440,easing:'cubic-bezier(.45,.05,.3,1)'};let an;
  if(two){const hold=dir>0?old[0]:old[1];hold.style.cssText=`position:absolute;top:0;z-index:10;${dir>0?'left:0':`left:${w}px`}`;nb.append(hold);lf.style.left=dir>0?w+'px':'0';lf.style.transformOrigin=dir>0?'0 50%':'100% 50%';lf.append(dir>0?old[1]:old[0],snap(dir>0?now[0]:now[1]));nb.append(lf);an=lf.animate([{transform:'rotateY(0)'},{transform:`rotateY(${dir>0?-180:180}deg)`}],o);an.onfinish=()=>{lf.remove();hold.remove()}}
  else{lf.style.left='0';lf.style.transformOrigin='0 50%';lf.append(dir>0?old[0]:snap(now[0]));nb.append(lf);const k=[{transform:'rotateY(0)',opacity:1},{transform:'rotateY(-100deg)',opacity:.6}];an=lf.animate(dir>0?k:k.reverse(),o);an.onfinish=()=>lf.remove()}}

Object.assign(A,{
dgo(n){n=+n;turn(()=>{const l=pagesL(),s=spread().filter(Boolean),i=l.findIndex(p=>p.id===s[0].id);DY.i=clamp(n>0?i+s.length:i-(wide.matches?2:1),0,l.length-1)},n)},
dadd(){const l=pagesL(),p=spread().filter(Boolean).at(-1);ensure(p);turn(()=>{const sm=all('page',q=>q.d===p.d),i=sm.findIndex(q=>q.id===p.id),nx=sm[i+1],id=rid();put(id,{k:'page',d:p.d,o:nx?((p.o||0)+(nx.o||0))/2:Date.now(),paper:p.paper||'plain'},1);DY.i=pagesL().findIndex(q=>q.id===id);DY.act=''},1)},
dshelf(){stopEd();DY.sel='';DY.tool='';DY.shelf=!DY.shelf;render();scrollTo(0,0)},dopen(n,id){DY.shelf=false;DY.i=pagesL().findIndex(p=>p.id===id);render();scrollTo(0,0)},
dday(){DY.d=U.d;DY.i=-1;DY.shelf=false;go('diary')},
dphoto(){$('dphotos').click()},dtext(){newText(500,its(cur().id).length?980:300)},
dpen(){stopEd();DY.sel='';DY.tool=DY.tool?'':'pen';syncDiary();tools()},pcol(n){DY.tool='pen';DY.pen.c=+n;DY.pen.h=-1;if(DY.pen.w>20)DY.pen.w=6;syncDiary();tools()},pwid(n){DY.tool='pen';DY.pen.w=+n;DY.pen.h=-1;syncDiary();tools()},phi(n){DY.tool='pen';DY.pen.h=+n;syncDiary();tools()},prub(){DY.tool=DY.tool==='rub'?'pen':'rub';syncDiary();tools()},
dtape(){addIt({ty:'tp',x:500,y:500,w:260,c:0,r:-4})},dstamp(){const p=cur();addIt({ty:'tx',st:1,t:fmt(p.d,{day:'2-digit',month:'short',year:'numeric'}).toUpperCase(),x:780,y:130,f:'type',s:46,c:3,r:-5,w:300})},
dprint(){const p=cur();addIt({ty:'pr',d:p.d,ar:.8,x:500,y:520,w:520,fr:'taped',r:-2})},
dmenu(n){DY.menu=n;DY.menu2=0;tools()},dpap(n){const p=cur();ensure(p);ls.set('paper',n);DY.act=p.id;put(p.id,{...S.get(p.id),paper:n},1);render();syncDiary();tools()},
dpgdel(){if(!DY.menu2){DY.menu2=1;return tools()}const p=cur(),l=its(p.id),o=S.get(p.id);DY.menu='';DY.menu2=0;if(!o)return tools();l.forEach(x=>put(x.id,null,1));put(p.id,null,1);DY.i=Math.max(0,DY.i-1);render();toast('Page deleted','Undo',()=>{put(p.id,o,1);l.forEach(({id,...x})=>put(id,x,1));DY.i=pagesL().findIndex(q=>q.id===p.id);render()})},
dundo(){stopEd();const h=DY.hist.pop();if(!h)return toast('Nothing to undo');DY.sel='';put(h[0],h[1],1);syncDiary();tools()},
idone(){stopEd();DY.sel='';syncDiary();tools()},idel(){const id=DY.sel;DY.ed='';DY.sel='';dput(id,null)},icopy(){stopEd();const{id,k,pg,z,...o}={...S.get(DY.sel)};addIt({...o,x:o.x+50,y:o.y+50,o:Date.now()},pg)},
ifront(){im(o=>({z:topZ(o.pg)}))},iback(){const o=S.get(DY.sel),l=its(o.pg).filter(x=>x.ty!=='ink'&&x.id!==DY.sel);l.forEach((x,i)=>{const{id,...y}=x;if(y.z!==i+2)put(id,{...y,z:i+2},1)});im({z:1})},
iturn(){im(o=>({r:(Math.round((o.r||0)/90)*90+90)%360}))},ifr:n=>im({fr:n}),itn:n=>im({tn:n}),icrop(){openCrop(DY.sel)},
isz(n){im(o=>({s:clamp(Math.round(o.s*(+n>0?1.12:.89)),10,400)}));keepTx()},ifn(n){im({f:n});keepTx()},icl(n){im({c:+n});keepTx()},ihl(){im(o=>({hl:o.hl?0:1}))},ial(){im(o=>({al:{c:'r',r:''}[o.al]??'c'}))},iedit(){edit1(DY.sel)}});

/* photos */
$('dphotos').onchange=async e=>{const fs=[...e.target.files].slice(0,12);e.target.value='';if(!fs.length||!assets)return;const p=cur();ensure(p);DY.act=p.id;toast(fs.length>1?`Adding ${fs.length} photos`:'Adding your photo');let n=0,bad=0;
  for(const f of fs){try{const b=await createImageBitmap(f),k=Math.min(1,1600/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(b,0,0,c.width,c.height);const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',.86)),r=await assets.upload(bl);DY.blob[r.id]=URL.createObjectURL(bl);
      const ar=c.width/c.height,w=ar>1?620:430;addIt({ty:'ph',ph:r.id,ar,c:[0,0,1,1],x:400+(n%2)*220,y:360+(n%4)*240,w:fs.length>1?w*.72:w,fr:'border',r:[-2,3,2,-3][n%4]},p.id);n++}catch{bad++}}
  if(bad)toast(bad===1?'One photo didn\u2019t upload. Try a JPG or PNG.':`${bad} photos didn\u2019t upload. Try JPG or PNG.`);else toast(n>1?'Photos added':'Photo added')};

/* crop: keeps the whole photo, so it can be reframed later */
let CR=null;function openCrop(id){const o=S.get(id);if(!o)return;CR={id,c:crp(o),ar:num(o.ar,.1,10,1),k:0};const e=$('crop');e.className='on';
  const st=innerWidth-68,sh=innerHeight-170,w=Math.min(st,sh*CR.ar);e.innerHTML=`<div class="stage"><div class="im" style="width:${w}px;height:${w/CR.ar}px">${media(o)}<div class="bx">${['nw','ne','sw','se'].map(k=>`<b data-e="${k}" style="${k[0]==='n'?'top':'bottom'}:-22px;${k[1]==='w'?'left':'right'}:-22px"></b>`).join('')}</div></div></div><div class="cb">${[['0','Free'],['1','Square'],['0.8','4:5'],['1.5','3:2'],['1.7778','16:9']].map(([v,l])=>`<button data-a="cratio" data-n="${v}" aria-pressed="${v==='0'}">${l}</button>`).join('')}<button data-a="creset">Whole photo</button><button data-a="ccancel">Cancel</button><button class="solid" data-a="cok">Crop</button></div>`;
  const c=e.querySelector('canvas');if(c)print(o.d,600,1).then(s=>copy(c,s));cbox()}
const cbox=()=>{const[x,y,w,h]=CR.c;document.querySelector('#crop .bx').style.cssText=`left:${x*100}%;top:${y*100}%;width:${w*100}%;height:${h*100}%`};
const shut=()=>{$('crop').className='';$('crop').innerHTML='';CR=null};
Object.assign(A,{cratio(n,i,b){CR.k=+n;b.parentNode.querySelectorAll('[aria-pressed]').forEach(x=>x.setAttribute('aria-pressed',x===b));if(CR.k){const r=CR.k/CR.ar;let w=1,h=1/r;if(h>1){h=1;w=r}CR.c=[(1-w)/2,(1-h)/2,w,h]}cbox()},creset(){CR.c=[0,0,1,1];cbox()},ccancel:shut,
cok(){const{id,c}=CR,o=S.get(id),p=crp(o);shut();DY.sel=id;dput(id,{...o,c:c.map(v=>Math.round(v*1e4)/1e4),w:clamp(o.w*Math.sqrt(c[2]/p[2]*c[3]/p[3])*Math.sqrt((c[2]/c[3])/(p[2]/p[3])),60,1400)})}});
document.addEventListener('pointerdown',e=>{if(!CR)return;const b=e.target.closest('#crop .bx');if(!b)return;e.preventDefault();const r=b.parentNode.getBoundingClientRect(),h=e.target.closest('b')?.dataset.e||'',s=[...CR.c];CR.mv=q=>{const dx=(q.clientX-e.clientX)/r.width,dy=(q.clientY-e.clientY)/r.height;let[x,y,w,g]=s,x2=x+w,y2=y+g;
  if(!h){x=clamp(x+dx,0,1-w);y=clamp(y+dy,0,1-g);CR.c=[x,y,w,g]}else{if(h[1]==='w')x=clamp(x+dx,0,x2-.06);else x2=clamp(x2+dx,x+.06,1);if(h[0]==='n')y=clamp(y+dy,0,y2-.06);else y2=clamp(y2+dy,y+.06,1);
    if(CR.k){const rr=CR.k/CR.ar;let W=x2-x,H=W/rr,mx=h[0]==='n'?y2:1-y;if(H>mx){H=mx;W=H*rr}if(h[1]==='w')x=x2-W;else x2=x+W;if(h[0]==='n')y=y2-H;else y2=y+H}CR.c=[x,y,x2-x,y2-y]}cbox()}});
document.addEventListener('pointermove',e=>CR?.mv?.(e));for(const x of['pointerup','pointercancel'])addEventListener(x,()=>{if(CR)CR.mv=null});

/* hands on the page: move, pinch, stretch, write, draw */
const at=(el,e)=>{const r=el.getBoundingClientRect();return[(e.clientX-r.left)/r.width*1000,(e.clientY-r.top)/r.height*1400,r.width/1000]};
let tap={t:0};
document.addEventListener('pointerdown',e=>{if(U.v!=='diary'||CR)return;const pg=e.target.closest?.('.book .pg[data-pg]');
  if(DY.g?.id&&!DY.g.two&&pg&&e.pointerType==='touch'){const g=DY.g,[x,y]=at(g.el,{clientX:g.cx,clientY:g.cy}),[X,Y]=at(g.el,e);g.two={id:e.pointerId,a:[x,y],b:[X,Y],d:Math.hypot(X-x,Y-y)||1,r:Math.atan2(Y-y,X-x),m:[(x+X)/2,(y+Y)/2]};g.o={...g.n};e.preventDefault();return}
  if(!pg){if((DY.sel||DY.ed)&&!e.target.closest('#dt,#toast,#nav')){stopEd();DY.sel='';syncDiary();tools()}return}
  if(DY.act!==pg.dataset.pg){DY.act=pg.dataset.pg;if(DY.menu)tools()}
  const[x,y,u]=at(pg,e);
  if(DY.tool==='rub'){const k=e.target.dataset?.k;if(k)dput(k,null);else DY.g={rub:1,el:pg,ptr:e.pointerId};return}
  if(DY.tool==='pen'){e.preventDefault();const s=pg.querySelector(':scope>svg'),P=DY.pen,t=document.createElementNS('http://www.w3.org/2000/svg','g');s.append(t);DY.g={ink:1,el:pg,ptr:e.pointerId,t,o:{ty:'ink',c:P.c,w:P.h<0?P.w:34,h:P.h,p:[x,y].map(n=>Math.round(n*10)/10)}};t.innerHTML=inkP(DY.g.o);return}
  const it=e.target.closest('.it');
  if(!it){const now=Date.now(),dbl=now-tap.t<380&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<26;tap={t:dbl?0:now,x:e.clientX,y:e.clientY};const was=DY.sel||DY.ed;if(was){stopEd();DY.sel='';syncDiary();tools()}if(dbl)DY.want=[x,y,pg.dataset.pg];return}
  const id=it.dataset.i;if(DY.ed===id&&!e.target.dataset.h)return;e.preventDefault();stopEd();const o=S.get(id);if(!o)return;const again=DY.sel===id;DY.sel=id;syncDiary();tools();
  DY.g={id,el:pg,it,ptr:e.pointerId,h:e.target.dataset.h||'',cx:e.clientX,cy:e.clientY,sx:x,sy:y,o:{...o},n:{...o},again,d:Math.hypot(x-o.x,y-o.y)||1,a:Math.atan2(y-o.y,x-o.x)};try{it.setPointerCapture(e.pointerId)}catch{}});
document.addEventListener('pointermove',e=>{const g=DY.g;if(!g||U.v!=='diary')return;const[x,y]=at(g.el,e);
  if(g.rub){const k=document.elementFromPoint(e.clientX,e.clientY)?.dataset?.k;if(k&&S.has(k))dput(k,null);return}
  if(g.ink){if(e.pointerId!==g.ptr)return;for(const q of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const[a,b]=at(g.el,q),p=g.o.p,n=p.length;if(n<1600&&Math.hypot(a-p[n-2],b-p[n-1])>3)p.push(Math.round(a*10)/10,Math.round(b*10)/10)}g.t.innerHTML=inkP(g.o);return}
  const n=g.n,o=g.o,snap=r=>{r=((r+180)%360+360)%360-180;const q=Math.round(r/90)*90;return Math.abs(r-q)<2.5?q:r};
  if(g.two){if(e.pointerId===g.ptr)g.two.A=[x,y];else if(e.pointerId===g.two.id)g.two.B=[x,y];else return;const a=g.two.A||g.two.a,b=g.two.B||g.two.b,k=Math.hypot(b[0]-a[0],b[1]-a[1])/g.two.d;n.w=clamp(o.w*k,40,1500);if(o.ty==='tx')n.s=clamp(o.s*k,10,400);n.r=snap((o.r||0)+(Math.atan2(b[1]-a[1],b[0]-a[0])-g.two.r)*180/Math.PI);n.x=clamp(o.x+(a[0]+b[0])/2-g.two.m[0],-60,1060);n.y=clamp(o.y+(a[1]+b[1])/2-g.two.m[1],-60,1460)}
  else{if(e.pointerId!==g.ptr)return;if(!g.mv&&Math.hypot(e.clientX-g.cx,e.clientY-g.cy)<4)return;
    if(g.h==='s'){const k=Math.hypot(x-o.x,y-o.y)/g.d;n.w=clamp(o.w*k,40,1500);if(o.ty==='tx')n.s=clamp(o.s*k,10,400);n.r=snap((o.r||0)+(Math.atan2(y-o.y,x-o.x)-g.a)*180/Math.PI)}
    else if(g.h==='w'){const t=(o.r||0)*Math.PI/180,d=(x-g.sx)*Math.cos(t)+(y-g.sy)*Math.sin(t);n.w=clamp(o.w+d,80,1500);const m=(n.w-o.w)/2;n.x=o.x+m*Math.cos(t);n.y=o.y+m*Math.sin(t)}
    else{n.x=clamp(o.x+x-g.sx,-60,1060);n.y=clamp(o.y+y-g.sy,-60,1460)}}
  g.mv=1;g.it.style.cssText=box(n);if(o.ty==='tx'){g.it.firstChild.style.fontSize=num(n.s,10,400,46)*(FNT[o.f]||FNT.pen)[2]/10+'cqw'}});
function letgo(e){if(DY.want&&U.v==='diary'){const w=DY.want;DY.want=null;if(e.type==='pointerup')newText(w[0],w[1],w[2]);return}
  const g=DY.g;if(!g)return;if(g.two&&e.pointerId!==g.ptr&&e.pointerId!==g.two.id||!g.two&&e.pointerId!==g.ptr)return;DY.g=null;
  if(g.ink){g.t.remove();addIt(g.o,g.el.dataset.pg);return}if(g.rub)return;
  if(g.mv){const q=g.n;for(const k of['x','y','w','r','s'])if(k in q)q[k]=Math.round(q[k]*10)/10;dput(g.id,q);keepTx()}
  else if(g.again&&g.o.ty==='tx'&&!g.h&&e.type==='pointerup')edit1(g.id);else syncDiary()}
addEventListener('pointerup',letgo);addEventListener('pointercancel',letgo);
document.addEventListener('dblclick',e=>{if(U.v!=='diary')return;const i=e.target.closest('.book .it');if(!i)return;const o=S.get(i.dataset.i);if(o?.ty==='tx')edit1(i.dataset.i);else if(o?.ty==='ph'||o?.ty==='pr')openCrop(i.dataset.i)});
document.addEventListener('input',e=>{if(e.target.id==='isz'){const o=S.get(DY.sel);if(o){put(DY.sel,{...o,s:+e.target.value},1);syncDiary();keepTx()}return}
  if(DY.ed&&e.target.classList.contains('tx')){clearTimeout(DY.tm);const id=DY.ed,f=e.target;DY.tm=setTimeout(()=>{const o=S.get(id);if(o&&DY.ed===id)put(id,{...o,t:f.innerText.replace(/\n$/,'')},1)},700)}});
document.addEventListener('change',e=>{if(e.target.id==='pdate'&&e.target.value){const p=cur();ensure(p);put(p.id,{...S.get(p.id),d:e.target.value},1);DY.i=pagesL().findIndex(q=>q.id===p.id);DY.act=p.id;render();syncDiary();tools()}});
document.addEventListener('paste',e=>{if(!e.target.closest?.('.tx'))return;e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))});
document.addEventListener('keydown',e=>{if(CR){if(e.key==='Escape')shut();return}if(U.v!=='diary')return;const typing=DY.ed||/INPUT|TEXTAREA/.test(e.target.tagName);
  if(e.key==='Escape'){stopEd();DY.sel='';DY.tool='';DY.menu='';syncDiary();tools();return}if((e.metaKey||e.ctrlKey)&&e.key==='z'&&!typing){e.preventDefault();return A.dundo()}if(typing)return;
  const f=e.target.closest?.('.it');if(f&&e.key==='Enter'){e.preventDefault();const o=S.get(f.dataset.i);return o?.ty==='tx'?edit1(f.dataset.i):(DY.sel=f.dataset.i,syncDiary(),tools())}
  const o=S.get(DY.sel);if(o){const k={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]}[e.key];if(k){e.preventDefault();im({x:o.x+k[0],y:o.y+k[1]})}else if(/^(Delete|Backspace)$/.test(e.key)){e.preventDefault();A.idel()}}
  else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const b=document.querySelector(`[data-a=dgo][data-n="${e.key==='ArrowRight'?1:-1}"]`);if(b&&!b.disabled)b.click()}});
wide.addEventListener('change',()=>{if(U.v==='diary'){stopEd();render()}});

/* keep the tools above a phone keyboard */
if(window.visualViewport){const lift=()=>{const e=$('dt');if(!e)return;const k=innerHeight-visualViewport.height-visualViewport.offsetTop;e.style.bottom=k>120&&innerWidth<=640?k+'px':''};visualViewport.addEventListener('resize',lift);visualViewport.addEventListener('scroll',lift)}

