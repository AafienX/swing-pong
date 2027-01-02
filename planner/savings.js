/* Savings: what FDs, monthly deposits and investments grow to, and how the plan feeds Budget.
   One 'inv' item per FD or investment, one 'plan' item for pay and assumptions. Nothing personal belongs in this file. */
(()=>{
const KN={cash:'Savings account',fd:'FD',rd:'Monthly deposit (RD)',sip:'Monthly investment (SIP)',lump:'One-time investment'}, EN={renew:'Keeps growing',save:'Goes to savings',spend:'I spend it'};
const mIx=s=>+s.slice(0,4)*12+ +s.slice(5,7)-1, ixM=i=>Math.floor(i/12)+'-'+p2(i%12+1), mN=i=>fmt(ixM(Math.ceil(i))+'-01',{month:'short',year:'numeric'}), nowM=()=>mIx(today());
const monthly=k=>k==='rd'||k==='sip', market=k=>k==='sip'||k==='lump', quart=(r,m)=>(1+r/400)**(m/3), yearly=(r,m)=>(1+r/100)**(m/12);
const plan=()=>({k:'plan',pay:0,sp:0,bank:0,sv:2.5,mk:'steady',pd:31,...(S.get('plan')||{})}), setPlan=f=>put('plan',{...plan(),...f});
const invs=()=>all('inv'), endOf=i=>i.l&&(i.kind==='fd'||monthly(i.kind))?mIx(i.s)+i.l-(monthly(i.kind)?1:0):0;
/* worth of one item at the end of month T */
function worth(i,T,P){const mk=market(i.kind),r=mk&&P.mk==='flat'?0:i.r,g=m=>mk?yearly(r,m):quart(r,m),s=mIx(i.s),e=endOf(i);let put=0,v=0,sp=0,over=0;
  if(monthly(i.kind)){const z=e?Math.min(T,e):T;for(let k=s;k<=z;k++){put+=i.a;v+=i.a*g(z-k+1)}over=e&&T>e?T-e:0}
  else if(T>=s){put=i.a;const done=e&&T>=e;v=i.a*g(done?i.l:T-s);over=done?T-e+1e-9:0}
  if(over){if(i.e==='spend'){sp=v;v=0}else v*=i.e==='save'?quart(P.sv,over):g(over)}
  if(mk&&P.mk==='bad')v*=.7;return{put,v,sp,over:over>0}}
const buckets=()=>[...new Set(invs().map(i=>i.b||'Savings'))];
function tot(T,P,L=invs()){const o={put:0,v:0,sp:0,b:{}};for(const i of L){const w=worth(i,T,P),b=o.b[i.b||'Savings']??={v:0,put:0};o.put+=w.put;o.v+=w.v;o.sp+=w.sp;b.v+=w.v;b.put+=w.put}return o}
const svM=()=>nowM()+(U.sm??ls.get('sm')??18), SH=['var(--ink)','color-mix(in srgb,var(--ink) 48%,var(--bg))','var(--wax)','color-mix(in srgb,var(--ink) 24%,var(--bg))','color-mix(in srgb,var(--wax) 50%,var(--bg))'];

/* what Budget would need to match the plan */
const slug=b=>'plg-'+b.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,40), same=(a,b)=>a.trim().toLowerCase()===b.trim().toLowerCase();
const fixOf=i=>S.get('pl-'+i.id)?'pl-'+i.id:all('fix').find(f=>f.io==='s'&&!f.id.startsWith('pl-')&&same(f.t,i.t))?.id||'', goalOf=b=>S.get(slug(b))?slug(b):all('sav',g=>same(g.t,b))[0]?.id||'';
const incOf=()=>{const l=all('fix',f=>f.io==='i'&&(f.ev||1)===1);return l.find(f=>/salary|\bpay\b/i.test(f.t))||(l.length===1?l[0]:null)};
const goalSum=b=>{const l=invs().filter(i=>(i.b||'Savings')===b&&!market(i.kind));return{n:l.length,a:sum(l,i=>i.a*(monthly(i.kind)?i.l||12:1)),s0:sum(l.filter(i=>!monthly(i.kind)&&i.done),i=>i.a)}};
function syncs(){const P=plan(),L=invs(),out=[],t=today(),o=Date.now();if(!L.length&&!P.pay)return out;
  if(P.pay>0){const c=incOf();if(!c){let m=nowM(),d='';const at=x=>{const[y,q]=ixM(x).split('-').map(Number);return ixM(x)+'-'+p2(Math.min(P.pd,new Date(y,q,0).getDate()))};d=at(m);if(d<t)d=at(m+1);out.push({say:`Add Salary, ${M0(P.pay)} a month, next on ${dm(d)}`,id:'pl-pay',o:{k:'fix',t:'Salary',a:P.pay,io:'i',c:'',day:P.pd,from:d,ev:1,o}})}
    else if(c.a!==P.pay){const{id,...r}=c;out.push({say:`Change ${esc(c.t)} from ${M0(c.a)} to ${M0(P.pay)}`,id,o:{...r,a:P.pay}})}}
  for(const b of buckets()){const g=goalSum(b),id=goalOf(b);if(!g.n)continue;const old=S.get(id);
    if(!id)out.push({say:`Add the goal ${esc(b)}, ${M0(g.a)}`,id:slug(b),o:{k:'sav',t:b,a:g.a,s0:g.s0,by:'',o}});else if(id===slug(b)&&(old.a!==g.a||old.s0!==g.s0))out.push({say:`Set the goal ${esc(b)} to ${M0(g.a)}, with ${M0(g.s0)} already in`,id,o:{...old,a:g.a,s0:g.s0}})}
  for(const i of L){if(!monthly(i.kind))continue;const e=endOf(i);if(e&&e<nowM())continue;const id=fixOf(i),old=S.get(id),d=P.pd>=28?2:P.pd+1,end=e?plus(ixM(e+1)+'-01',-1):'',sv=market(i.kind)?'':goalOf(i.b||'Savings')||slug(i.b||'Savings');let from=i.s+'-'+p2(d);if(from<t&&i.s<ixM(nowM()))from=ixM(nowM())+'-'+p2(d);
    if(!id)out.push({say:`Add ${esc(i.t)}, ${M0(i.a)} a month from ${dm(from)}`,id:'pl-'+i.id,o:{k:'fix',t:i.t,a:i.a,io:'s',c:'',sv,day:d,from,end,ps:i.s,ev:1,o}});
    else if(old.a!==i.a)out.push({say:`Change ${esc(i.t)} from ${M0(old.a)} to ${M0(i.a)}`,id,o:{...old,a:i.a,...(id==='pl-'+i.id?{t:i.t,end,...(old.ps!==i.s?{from,ps:i.s}:{})}:{})}});
    else if(id==='pl-'+i.id&&(old.t!==i.t||(old.end||'')!==end||old.ps!==i.s))out.push({say:`Update the name or dates of ${esc(i.t)}`,id,o:{...old,t:i.t,end,...(old.ps!==i.s?{from,ps:i.s}:{})}})}
  for(const f of all('fix').filter(f=>f.id.startsWith('pl-')&&f.id!=='pl-pay'&&!monthly(S.get(f.id.slice(3))?.kind)))out.push({say:`Remove ${esc(f.t)}`,id:f.id,o:null});
  return out}

/* pieces that follow the date slider */
function svTop(){const P=plan(),T=svM(),L=invs(),o=tot(T,P,L),d=o.v+o.sp-o.put,B=buckets(),a=Math.min(nowM(),...L.map(i=>mIx(i.s))),z=Math.max(a+24,T),N=60,pts=Array.from({length:N+1},(_,i)=>tot(Math.round(a+(z-a)*i/N),P,L)),mx=Math.max(1,...pts.map(p=>p.v))*1.08,X=i=>(i/N*600).toFixed(1),Y=v=>(200-v/mx*190).toFixed(1);let low=pts.map(()=>0);
  const ar=B.map((b,n)=>{const up=pts.map((p,i)=>low[i]+(p.b[b]?.v||0)),s=`<path style="fill:${SH[n%5]}" d="M${up.map((v,i)=>X(i)+' '+Y(v)).join('L')}L${low.map((v,i)=>X(i)+' '+Y(v)).reverse().join('L')}Z"/>`;low=up;return s}).join(''),x=((T-a)/(z-a)*600).toFixed(1);
  return`<div class="safe sv"><p class="bigm">${M0(o.v)}</p><p class="lede">by the end of ${mN(T)}.</p></div><figure class="sg"><svg viewBox="0 0 600 200" preserveAspectRatio="none" role="img" aria-label="Savings by bucket, ${mN(a)} to ${mN(z)}">${ar}<path class="at" d="M${x} 0V200"/></svg><figcaption class="row sb dim"><span>${mN(a)}</span><span>${mN(z)}</span></figcaption></figure>
  <dl class="sumr"><div><dt>You put in</dt><dd>${M0(o.put)}</dd></div><div><dt>${d<0?'Loss':'Growth'}</dt><dd>${M0(Math.abs(d))}</dd></div>${o.sp?`<div><dt>Already spent</dt><dd>${M0(o.sp)}</dd></div>`:''}</dl>`}
const svBk=()=>{const o=tot(svM(),plan());return buckets().map((b,n)=>`<div class="bd"><span><i class="ky" style="background:${SH[n%5]}"></i>${esc(b)}</span><span>${M0(o.b[b].v)} <span class="dim">from ${M0(o.b[b].put)}</span></span><div class="bar"><i style="width:${o.v?(o.b[b].v/o.v*100).toFixed(1):0}%;background:${SH[n%5]}"></i></div></div>`).join('')};
const ends=i=>{const e=endOf(i);return e?i.e==='renew'&&i.kind==='fd'?`renews ${mN(e)}`:`ends ${mN(e)}`:''};
const svRow=i=>{const P=plan(),op=U.open===i.id,w=worth(i,svM(),P),m=monthly(i.kind),f=(k,l,h)=>`<label>${l}${h(`id="i${k}-${i.id}" data-s="${k}" data-id="${i.id}"`)}</label>`,inp=(v,x='inputmode="decimal"')=>a=>`<input ${a} ${x} value="${esc(v)}">`,se=(l,v)=>a=>`<select ${a}>${opt(l,v)}</select>`;
  return`<div class="tr${op?' op':''}"><button class="nm" data-a="open" data-id="${i.id}" aria-expanded="${op}"><span>${esc(i.t)}</span><small class="dim">${[KN[i.kind].replace(/ \(.*/,''),i.r+'%',(mIx(i.s)>nowM()?'from '+mN(mIx(i.s)):''),ends(i)].filter(Boolean).join(', ')}</small></button><b class="vr">${M0(i.a)}${m?' a month':''}<small class="dim">${w.sp?'spent by then':w.put?`${M0(w.v)} then`:'not started'}</small></b>${m?'':`<div class="acts">${i.done?`<span class="dim">Done ${dm(i.done)}</span>${op?`<button class="txt dim" data-a="svun" data-id="${i.id}">Not done after all</button>`:''}`:`<button class="txt" data-a="svdone" data-id="${i.id}">${i.kind==='fd'?'I\u2019ve booked it':'I\u2019ve set it aside'}</button>`}</div>`}${op?`<div class="ed2">${f('t','Name',inp(i.t,'maxlength="60"'))}${f('a',m?'Each month':'Amount',inp(i.a))}${f('r','Yearly rate, %',inp(i.r))}${f('s',monthly(i.kind)?'First month':'Month',inp(i.s,'type="month"'))}${i.kind==='fd'||m?f('l',m?'Months, 0 for no end':'Months',inp(i.l))+(i.l?f('e','When it ends',se(Object.entries(EN),i.e)):''):''}${f('b','Bucket',a=>`<input ${a} list="bks" maxlength="30" value="${esc(i.b)}">`)}${f('kind','Type',se(Object.entries(KN),i.kind))}<button class="txt" data-a="svdel" data-id="${i.id}">Delete</button></div>`:''}</div>`};
const svLst=()=>invs().map(svRow).join('');
function svYrs(){const P=plan(),y0=+today().slice(0,4),l=Array.from({length:10},(_,i)=>({y:y0+i,o:tot((y0+i)*12+11,P)}));return`<div class="yr dim"><span>End of</span><span>Put in</span><span>Worth</span></div>${l.slice(0,U.yrs?10:5).map(x=>`<div class="yr"><span>${x.y}</span><span>${M0(x.o.put)}</span><b>${M0(x.o.v)}</b></div>`).join('')}${U.yrs?'':'<button class="txt" data-a="svyrs">Show 10 years</button>'}`}

/* try numbers without saving them */
const CK=[['fd','FD'],['rd','Every month'],['goal','Reach a target']], calc=()=>({k:'fd',a:50000,h:0,r:6.5,n:12,...(ls.get('calc')||{})});
function calcOut(){const c=calc();if(!(c.a>0&&c.n>0))return'<p class="dim">Enter an amount and some months.</p>';
  const ser=sum(Array.from({length:Math.round(c.n)},(_,i)=>i+1),m=>quart(c.r,m));
  if(c.k==='goal'){const x=(c.a-c.h*quart(c.r,c.n))/(ser||1);return x<=0?'<p class="lede">What you have already gets you there.</p>':`<p class="lede">${M0(Math.ceil(x))} a month.</p><p class="dim">For ${Math.round(c.n)} months, to reach ${M0(c.a)}.</p>`}
  const v=c.k==='fd'?c.a*quart(c.r,c.n):c.a*ser,p=c.k==='fd'?c.a:c.a*Math.round(c.n);return`<p class="lede">${M0(v)}</p><p class="dim">${M0(p)} in, ${M0(v-p)} of interest before tax.</p>`}
const calcBox=()=>{const c=calc(),n=(k,l)=>`<label>${l}<input id="c-${k}" data-calc="${k}" inputmode="decimal" value="${c[k]}"></label>`;return`<div class="chips">${CK.map(([k,l])=>`<button data-a="svck" data-n="${k}" aria-pressed="${k===c.k}">${l}</button>`).join('')}</div><div class="fm">${n('a',c.k==='goal'?'Target':c.k==='rd'?'Each month':'Amount')}${c.k==='goal'?n('h','Have already'):''}${n('r','Yearly rate, %')}${n('n','Months')}</div><div id="cv">${calcOut()}</div>${c.k==='goal'?'':'<button class="txt" data-a="svcadd">Add this to my plan</button>'}`};

const MKT=[['bad','Falls 30%'],['flat','Goes nowhere'],['steady','Grows steadily']], MKN={bad:'Market money drops 30% just before this date. FDs don\u2019t move.',flat:'Market money is worth what you put in.',steady:'Market money grows at the rate on each item. That rate is a guess, not a promise.'};
const JMP=[['12','1 year'],['18','18 months'],['36','3 years'],['60','5 years'],['120','10 years']];
const svNew=()=>`<div class="row"><button class="txt" data-a="svadd" data-n="fd">Add an FD</button><button class="txt" data-a="svadd" data-n="rd">Add a monthly deposit</button><button class="txt" data-a="svadd" data-n="sip">Add an investment</button></div>`;
const pasteBox=()=>U.form==='paste'?`<form data-sf="paste" class="sec"><label class="dim" for="ptx">Paste the plan text here</label><textarea id="ptx" rows="4" autocomplete="off"></textarea><p class="row" style="margin-top:10px"><button class="solid" style="margin:0">Use this plan</button><button type="button" data-a="form" data-n="">Cancel</button></p></form>`:`<p style="margin-top:14px"><button class="txt dim" data-a="form" data-n="paste">Paste a plan</button></p>`;
const set1=(k,l,v)=>`<div class="set"><label for="p-${k}">${l}</label><input id="p-${k}" data-p="${k}" inputmode="decimal" value="${v}" style="width:120px"></div>`;
V.savings=()=>{const P=plan(),L=invs();
  const mo=sum(L.filter(i=>monthly(i.kind)&&(!endOf(i)||endOf(i)>=nowM())),i=>i.a),left=P.pay-mo,once=L.filter(i=>!monthly(i.kind)),pl=sum(once,i=>i.a),dn=sum(once.filter(i=>i.done),i=>i.a);
  const month=Sec('Your month',set1('pay','Salary in hand',P.pay)+set1('sp','Usual spending',P.sp)+set1('pd','Payday, day of the month',P.pd)+set1('bank','Savings to place',P.bank)+set1('sv','Savings account rate, %',P.sv)+(P.pay?`<p style="margin-top:14px">${M0(mo)} a month goes to this plan, so ${M0(Math.max(0,left))} is yours to live on.${P.sp?left>=P.sp?` That\u2019s ${M0(left-P.sp)} more than you usually spend.`:` That\u2019s ${M0(P.sp-left)} less than you usually spend.`:''}</p>`:'')+(P.bank?`<p class="dim">${pl===P.bank?'All your savings have a place.':pl<P.bank?`${M0(P.bank-pl)} of your savings has no place yet.`:`The plan uses ${M0(pl-P.bank)} more than you have saved.`}</p>`:''));
  const dl=`<datalist id="bks">${[...new Set([...buckets(),'Emergency','Long term','Play money'])].map(b=>`<option value="${esc(b)}">`).join('')}</datalist>`;
  if(!L.length)return PAGE(Hd('Savings','Add what you have, or plan to have, and see what it grows to.')+svNew()+pasteBox()+month+Sec('Try some numbers',calcBox()));
  const sy=syncs(),act=sum(L.filter(i=>monthly(i.kind)),i=>{const f=fixOf(i);return f?sum(all('tx',t=>t.fx===f)):0}),due=sum(L.filter(i=>monthly(i.kind)),i=>worth(i,nowM(),P).put),sm=svM()-nowM();
  return PAGE(`<div id="svo">${svTop()}</div><input type="range" id="svt" min="1" max="120" value="${sm}" aria-label="Date to look at" aria-valuetext="${mN(svM())}"><div class="chips c">${JMP.map(([n,l])=>`<button data-a="svj" data-n="${n}" aria-pressed="${+n===sm}">${l}</button>`).join('')}</div>`
  +(sy.length?Sec('Budget doesn\u2019t match yet',`<ul class="sy">${sy.map(x=>`<li>${x.say}</li>`).join('')}</ul><button class="solid" data-a="svsync">Update Budget</button>`):'')
  +Sec('Where it sits',`<div id="svb">${svBk()}</div>`)
  +(L.some(i=>market(i.kind))?Sec('If the market',`<div class="chips">${MKT.map(([k,l])=>`<button data-a="svmk" data-n="${k}" aria-pressed="${k===P.mk}">${l}</button>`).join('')}</div><p class="dim">${MKN[P.mk]}</p>`):'')
  +Sec('FDs and investments',`<div id="svl">${svLst()}</div>${svNew()}`)
  +Sec('Done so far',(pl?`<div class="bd"><span>FDs and savings set up</span><span>${M0(dn)} <span class="dim">of ${M0(pl)}</span></span>${bar(dn,pl)}</div>`:'')+(due||act?`<div class="bd"><span>Monthly saving, to ${mN(nowM())}</span><span>${M0(act)} <span class="dim">of ${M0(due)}</span></span>${bar(Math.min(act,due),due||1)}</div>`:'')+'<p class="dim">Monthly saving counts when you tap Saved on it in Overview.</p>')
  +month+Sec('Year by year',`<div id="svy">${svYrs()}</div>`)+Sec('Try some numbers',calcBox())+`<p class="dim sec">FD and deposit interest is added every three months, before tax. Use the rate your bank shows you when you book.</p>`+pasteBox()+dl)};

const svUp=()=>{for(const[i,f]of[['svo',svTop],['svb',svBk],['svl',svLst]])if($(i))$(i).innerHTML=f();$('main').querySelectorAll('[data-a=svj]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===svM()-nowM()));$('svt')?.setAttribute('aria-valuetext',mN(svM()));lastSig=V.savings()};
const goalSync=b=>{const id=slug(b),g=S.get(id);if(g)put(id,{...g,s0:goalSum(b).s0},1)};
const newInv=o=>({k:'inv',t:'FD',b:'Savings',kind:'fd',a:50000,r:6.5,s:ixM(nowM()),l:12,e:'renew',done:'',o:Date.now(),...o});
const addInv=o=>{const id=rid();put(id,newInv(o),1);U.open=id;render();$('ia-'+id)?.focus();$('ia-'+id)?.select()};
function readPlan(s){const j=JSON.parse(s.slice(s.indexOf('{'),s.lastIndexOf('}')+1)),n=(v,a,b)=>clamp(v,a,b);if(!Array.isArray(j.items)||!j.items.length||j.items.length>60)throw 0;
  return{p:{pay:n(j.pay,0,1e9),sp:n(j.sp,0,1e9),bank:n(j.bank,0,1e11),sv:n(j.sv??2.5,0,50),pd:Math.round(n(j.pd||31,1,31))},l:j.items.map(x=>{if(!KN[x.kind]||!(x.a>0)||!/^\d{4}-(0[1-9]|1[0-2])$/.test(x.s))throw 0;return newInv({t:String(x.t||KN[x.kind]).slice(0,60),b:String(x.b||'Savings').slice(0,30),kind:x.kind,a:n(x.a,0,1e10),r:n(x.r,0,100),s:x.s,l:n(x.l,0,600),e:EN[x.e]?x.e:'renew'})})}}
const form0=A.form;
Object.assign(A,{
form(n){if(n!=='paste')return form0(n);U.form=n;render();$('ptx')?.focus()},
svj(n){U.sm=+n;ls.set('sm',+n);render()},svmk(n){setPlan({mk:n})},svyrs(){U.yrs=1;render()},svck(n){ls.set('calc',{...calc(),k:n,...(n==='rd'&&calc().k==='fd'?{a:5000}:{})});render()},
svcadd(){const c=calc();if(!(c.a>0&&c.n>0))return toast('Enter an amount and some months');addInv({t:c.k==='fd'?'New FD':'New monthly deposit',kind:c.k,a:c.a,r:c.r,l:c.k==='fd'?c.n:Math.round(c.n),e:c.k==='fd'?'renew':'save'})},
svadd(n){addInv(n==='fd'?{t:'New FD'}:n==='rd'?{t:'New monthly deposit',kind:'rd',a:5000,e:'save'}:{t:'New investment',kind:'sip',a:2000,r:10,l:0,b:'Long term'})},
svdel(n,id){const o=S.get(id);U.open='';put(id,null,1);goalSync(o.b);render();toast(o.t+' deleted','Undo',()=>{put(id,o,1);goalSync(o.b);render()})},
svdone(n,id){const o=S.get(id);put(id,{...o,done:today(),s:ixM(nowM())},1);goalSync(o.b);render();toast(`${o.t} done`,'Undo',()=>{put(id,o,1);goalSync(o.b);render()})},
svun(n,id){const o=S.get(id);put(id,{...o,done:''},1);goalSync(o.b);render()},
svsync(){const l=syncs(),old=l.map(x=>[x.id,S.get(x.id)||null]);l.forEach(x=>put(x.id,x.o,1));render();toast('Budget updated','Undo',()=>{old.forEach(([id,o])=>put(id,o,1));render()})}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='svt'){U.sm=+t.value;t.setAttribute('value',t.value);svUp()}
  if(t.dataset.calc){ls.set('calc',{...calc(),[t.dataset.calc]:clamp(amt0(t.value),0,t.dataset.calc==='r'?100:t.dataset.calc==='n'?600:1e10)});$('cv').innerHTML=calcOut();lastSig=V.savings()}});
document.addEventListener('change',e=>{const t=e.target,v=t.value.trim();if(t.id==='svt')ls.set('sm',+t.value);
  if(t.dataset.p){const k=t.dataset.p;setPlan({[k]:k==='pd'?Math.round(clamp(amt0(v),1,31)):clamp(amt0(v),0,k==='sv'?50:1e11)});lastSig='';render()}
  const k=t.dataset.s,o=S.get(t.dataset.id);if(!k||!o)return;let n=v;
  if(k==='a'){n=amt0(v);if(!(n>0)){t.value=o.a;return toast('Enter an amount above zero')}}else if(k==='r')n=clamp(amt0(v),0,100);else if(k==='l'){n=clamp(amt0(v),0,600);if(monthly(o.kind))n=Math.round(n);else if(!n)n=o.l||12}
  else if(k==='s'){if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(v)){t.value=o.s;return toast('Write it like 2027-02')}}else if(!v){t.value=o[k];return}
  const x={...o,[k]:n};if(k==='kind'){x.l=monthly(n)?Math.round(o.l):n==='fd'?o.l||12:0;if(monthly(n))x.done=''}put(t.dataset.id,x,1);goalSync(o.b);goalSync(x.b);lastSig='';render()});
document.addEventListener('submit',e=>{if(e.target.dataset.sf!=='paste'||!ready)return;let r;try{r=readPlan($('ptx').value)}catch{return toast('That text isn\u2019t a plan. Copy all of it and try again.')}
  const old=[['plan',S.get('plan')||null],...invs().map(({id,...o})=>[id,o])],ids=[];invs().forEach(i=>put(i.id,null,1));put('plan',{...plan(),...r.p},1);r.l.forEach((o,n)=>{const id=rid();ids.push(id);put(id,{...o,o:o.o+n},1)});U.form='';render();scrollTo(0,0);toast('Your plan is in','Undo',()=>{ids.forEach(i=>put(i,null,1));old.forEach(([i,o])=>put(i,o,1));render()})});
window.savings={syncs,invs};
})();
