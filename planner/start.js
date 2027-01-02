/* start: menu, theme, then load what is saved */
$('nav').innerHTML=GR.map(([g,l])=>`<button data-a="tab" data-n="${g}" data-g="${g}">${l}</button>`).join('');
mode();matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{if(!ls.get('mode'))mode()});
render();
/* an update may only swap in when nothing is being typed, drawn or dragged */
let touched=Date.now();for(const e of['pointerdown','keydown','input'])addEventListener(e,()=>touched=Date.now(),true);
window.plannerIdle=q=>!pen&&hold===null&&!DY.g&&!DY.ed&&!CR&&!U.draw&&!U.mood&&!pend.size&&!busy.size&&!U.form&&!Object.values(draft).some(v=>v)&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)&&Date.now()-touched>q;
/* storage */
function begin(){ready=true;$('state').textContent='';render();spawn();window.planner?.daily?.()}
(async()=>{
  if(!window.claude?.use){S=new Map(ls.get('items')||[]);return begin()}
  $('state').textContent='Opening your planner…';
  const tm=setTimeout(()=>{if(!ready)$('state').textContent='Your planner hasn\u2019t loaded. Check your connection and that you\u2019re signed in, then reopen this page.'},10000);
  claude.use('assets').then(a=>{assets=a;render()}).catch(()=>{});
  const d=await claude.use('db').catch(()=>null);
  if(!d){clearTimeout(tm);$('state').textContent='This planner is private. Sign in to Claude as its owner to open it.';return}
  db=d;
  db.collection('planner').onSnapshot(s=>{
    if(!ready&&s.metadata?.fromCache)return;clearTimeout(tm);
    const n=new Map();for(const x of s.docs){const v=x.data();if(v&&typeof v==='object')n.set(x.id,v)}
    for(const id of[...pend.keys(),...busy])S.has(id)?n.set(id,S.get(id)):n.delete(id);
    S=n;ready?render():begin()},
  ()=>{clearTimeout(tm);$('state').textContent=ready?'Lost the connection to your saved planner. Reopen this page before you add more.':'Your planner couldn\u2019t be opened. Only its owner can read it.'});
})();
