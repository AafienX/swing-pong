(()=>{
const load=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let th=+load('sp_th')||0, seen=!!load('sp_seen'), calib=null;
const play=start;
const box=document.createElement('div');
box.style.cssText='position:fixed;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;background:#0b1020';
box.hidden=true;document.body.appendChild(box);
function screen(title,text,buttons){
  box.innerHTML='<h1 style="font-size:30px"></h1><p style="font-size:18px"></p>';
  box.children[0].textContent=title;box.children[1].textContent=text;
  buttons.forEach(([label,fn],i)=>{const b=document.createElement('button');b.textContent=label;if(i)b.className='alt';b.onclick=fn;box.appendChild(b)});
  box.hidden=false;
}
function close(){calib=null;removeEventListener('devicemotion',onMotion);box.hidden=true}
onMotion=e=>{
  const a=e.acceleration;if(!a||a.x==null)return;sensed=true;
  const m=Math.hypot(a.x,a.y,a.z);
  if(calib)calib(m);else if(mode==='swing'&&m>(th||13))hit();
};
const steps=[
  ['Watch the ball','It comes towards you from the far end of the table.'],
  ['Wait for the ring','When the ring turns green and the ball is almost on it, hit.'],
  ['Hit','Flick your wrist, or tap in Tap mode. Too early does not count. Too late ends the rally.']
];
function tour(i,done){
  const next=()=>{if(i<steps.length-1)tour(i+1,done);else{seen=true;save('sp_seen','1');done()}};
  screen((i+1)+'/3 · '+steps[i][0],steps[i][1],[[i<2?'Next':'Got it',next],['Skip',()=>{seen=true;save('sp_seen','1');done()}]]);
}
async function calibrate(done){
  let ok=!!window.DeviceMotionEvent;
  if(ok&&DeviceMotionEvent.requestPermission){try{ok=await DeviceMotionEvent.requestPermission()==='granted'}catch(e){ok=false}}
  const blocked=()=>{close();screen('No motion sensor','Your browser is not sharing motion data. Tap mode still works.',[['OK',close]])};
  if(!ok)return blocked();
  const peaks=[];let peak=0,began=0,rest=0,got=false;
  const ask=()=>screen('Swing '+(peaks.length+1)+' of 3','Hold the phone tight and flick it the way you plan to play.',[['Cancel',close]]);
  ask();
  calib=m=>{
    got=true;const now=performance.now();
    if(!began){if(m>6&&now>rest){began=now;peak=m}return}
    peak=Math.max(peak,m);
    if((m<3&&now-began>150)||now-began>600){
      began=0;rest=now+700;peaks.push(peak);if(navigator.vibrate)navigator.vibrate(40);
      if(peaks.length<3)return ask();
      th=Math.min(25,Math.max(7,peaks.sort((x,y)=>x-y)[1]*.6));save('sp_th',th);calib=null;
      removeEventListener('devicemotion',onMotion);
      screen('Calibrated','The game is now set to your swing.',[['Continue',()=>{box.hidden=true;done()}],['Redo',()=>calibrate(done)]]);
    }
  };
  addEventListener('devicemotion',onMotion);
  setTimeout(()=>{if(calib&&!got)blocked()},1500);
}
start=m=>{
  const go=()=>{box.hidden=true;play(m)};
  const ready=()=>{
    if(m==='swing'&&!th)screen('Set your swing','Three practice flicks, so the game knows how hard you swing.',[['Calibrate',()=>calibrate(go)],['Skip',go]]);
    else go();
  };
  if(seen)ready();else tour(0,ready);
};
const note=document.getElementById('note');
[['How to play',()=>tour(0,close)],['Calibrate swing',()=>calibrate(close)]].forEach(([label,fn])=>{
  const b=document.createElement('button');b.textContent=label;b.className='alt';b.onclick=fn;note.parentNode.insertBefore(b,note);
});
})();
