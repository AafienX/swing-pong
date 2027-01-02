/* One landscape per date, drawn pixel by pixel. The big numeral sits between sky and land. */
const PAL=[ // sky top, sky middle, horizon, sun, far land, near land
['#1b1a2e','#7b2d2b','#ee6a30','#ffe0a8','#8a3a32','#120c14'],
['#34506f','#8ba6bb','#efd3bf','#fff3e2','#7f97a8','#16222e'],
['#0c2530','#3c6a72','#b7cfc8','#f4fbf3','#4f7a7f','#07151b'],
['#35213c','#a4526a','#f3b195','#ffeeda','#8d4f66','#1a0f20'],
['#0a174f','#2c50c8','#bccdf2','#ffffff','#3a5bbd','#050b28'],
['#4a4a4c','#9a9a9b','#dededd','#ffffff','#8b8b8d','#111112'],
['#14302a','#5f8a6a','#dfe0b4','#fffbe0','#58806a','#0a1a17'],
['#5a1220','#d23b2c','#f9a06a','#fff0cf','#b13a33','#22070f'],
['#0b0d1a','#1f2848','#5b6795','#eef0ff','#2e3960','#04050c'],
['#2b6a9c','#84b7d3','#f6e5c8','#fffdf0','#6e9fb9','#123246']].map(p=>p.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))));
/* light by mood: tense, bright, low, calm; mild then strong */
const MOODPAL=[PAL[0],PAL[7],
['#4f7ca6','#e6bd78','#ffe9b4','#fffdf0','#b8975f','#2a2416'],['#8f4b10','#eaa02b','#ffe08c','#fffbe6','#c98230','#2b1608'],
['#1a2a44','#46627f','#a9b9c6','#eef4f8','#4f6a82','#0a121d'],PAL[8],
PAL[6],['#1d4a44','#6fae9b','#e3efcf','#fffde8','#6fa38f','#0d2420']].map(p=>p.map(h=>typeof h==='string'?[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)):h));
const cl=v=>v<0?0:v>1?1:v, sm=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}h^=h>>>15;h=Math.imul(h,2246822519);return(h^h>>>13)>>>0}
function rand(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function makeNoise(r){const P=new Float32Array(65536);for(let i=0;i<65536;i++)P[i]=r();
  const n=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y);let a=x-X,b=y-Y;a=a*a*(3-2*a);b=b*b*(3-2*b);const i=X&255,j=(Y&255)<<8,I=X+1&255,J=(Y+1&255)<<8;return(P[i+j]*(1-a)+P[I+j]*a)*(1-b)+(P[i+J]*(1-a)+P[I+J]*a)*b};
  n.f=(x,y,o)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*n(x,y);t+=a;a*=.5;x=x*2.03+7.1;y=y*2.03+3.7}return s/t};return n}
const OP=2,OK=1;/* today's picture follows the clock: low warm sun, high clear noon, moon and stars after dark */
function hourLight(p,hr){if(hr===undefined)return p;const mx=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  if(hr>=19||hr<6)return[mx(p[0],[6,8,22],.86),mx(p[1],[18,24,54],.8),mx(p[2],[62,72,118],.68),[240,238,226],mx(p[4],[30,37,70],.78),mx(p[5],[3,4,10],.8)];
  const e=Math.sin(Math.PI*(hr-5.5)/13.5),l=cl(1-e*1.7);return[mx(p[0],[52,40,74],l*.5),mx(p[1],[196,92,84],l*.5),mx(p[2],[255,176,112],l*.6),mx(p[3],[255,226,170],l*.7),mx(p[4],[120,66,74],l*.3),p[5]]}
let grainTile;
function grain(){if(grainTile)return grainTile;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),d=g.createImageData(256,256),r=rand(9);for(let i=0;i<d.data.length;i+=4){const v=128+(r()+r()+r()-1.5)*92;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0);return grainTile=c}
/* neighbouring days never share colours; a new seed moves to another picture */
function plan(date,seed){seed=seed||0;const[y,m,d]=date.split('-').map(Number),n=Date.UTC(y,m-1,d)/864e5,r=rand(hash(date+'/'+seed));r();
  return{r,p:PAL[(n*7+Math.floor(n/10)+seed*3+OP)%10],kind:['ridge','sea','hill','ridge','cloud'][(n*2+Math.floor(n/5)+seed+OK)%5]}}
function paintPrint(cv,w,h,date,seed,num,photo,mood,hr){
  cv.width=w;cv.height=h;const g=cv.getContext('2d');
  const type=(base,size)=>{if(!num)return;size=Math.min(size,(base-h*.105)/.7);g.font=`600 ${size}px "Instrument Sans",Helvetica,Arial,sans-serif`;try{g.letterSpacing=(-size*.07)+'px'}catch{}g.textAlign='left';const m=g.measureText(num),x=(w-(m.actualBoundingBoxRight-m.actualBoundingBoxLeft*-1))/2+m.actualBoundingBoxLeft;g.fillStyle='#fff';g.fillText(num,x,base)};
  const size=num?(num.length>1?w*.86:w*1.02):0;
  const wash=()=>{const s=Math.max(1,w/900);g.save();g.globalCompositeOperation='overlay';g.globalAlpha=w<200?.25:.42;g.scale(s,s);g.fillStyle=g.createPattern(grain(),'repeat');g.fillRect(0,0,w/s,h/s);g.restore()};
  if(photo){const k=Math.max(w/photo.naturalWidth,h/photo.naturalHeight),a=photo.naturalWidth*k,b=photo.naturalHeight*k;g.drawImage(photo,(w-a)/2,(h-b)/2,a,b);g.fillStyle='#0003';g.fillRect(0,0,w,h);type(h*.74,size);return}
  const pl=plan(date,seed),{r,kind}=pl,p=hourLight(MOODPAL[mood]||pl.p,hr),N=makeNoise(r),[T,M,H,S,F,K]=p,asp=h/w,day=hr>=6&&hr<19,night=hr!==undefined&&!day;
  const hor=kind==='sea'?.6+r()*.06:kind==='cloud'?.9:.56+r()*.06, sx0=.22+r()*.56, sy0=kind==='sea'?hor-.06-r()*.14:hor-.14-r()*.2, sr0=.035+r()*.05,
    up=hr===undefined?0:Math.sin(Math.PI*(day?(hr-5.5)/13.5:((hr+5)%24)/11)), sx=hr===undefined?sx0:day?.1+.8*(hr-5.5)/13.5:.14+.72*((hr+5)%24)/11, sy=hr===undefined?sy0:(kind==='cloud'?.6:hor)+.02-up*((kind==='cloud'?.6:hor)-.15), sr=hr===undefined?sr0:night?.036:.05, dark=K[0]+K[1]+K[2]<40&&T[0]<40;
  const sky=g.createImageData(w,h),D=sky.data,fg=new ImageData(w,h),E=fg.data;
  const skyAt=(u,v,o)=>{const t=cl(v/hor),a=sm(0,.62,t),b=sm(.45,1.02,t);let q=[0,0,0];const dx=u-sx,dy=(v-sy)*asp,d=Math.sqrt(dx*dx+dy*dy),gl=Math.exp(-d*4.2)*.62,ds=1-sm(sr-.003,sr+.004,d),c=(N.f(u*2.2+9,v*11,4)-.45)*.5*b;
    for(let i=0;i<3;i++){let z=T[i]+(M[i]-T[i])*a;z+=(H[i]-z)*b;z+=(S[i]-z)*cl(c);z+=(S[i]-z)*gl;z+=(S[i]-z)*ds*.96;o[i]=z}return o};
  const o=[0,0,0];for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){skyAt(x/w,y/h,o);D[i]=o[0];D[i+1]=o[1];D[i+2]=o[2];D[i+3]=255}
  if(night){const q=rand(hash(date)+7),n=w*h/5200;for(let i=0;i<n;i++){const x=q()*w|0,y=Math.pow(q(),1.5)*h*hor|0,b=q(),k=(y*w+x)*4,a=(.35+b*.65)*(1-y/(h*hor)*.8)*255;if(Math.hypot(x/w-sx,(y/h-sy)*asp)>.07)for(const o of w>300&&b>.86?[0,4,w*4,w*4+4]:[0])for(let j=0;j<3;j++)D[k+o+j]=Math.max(D[k+o+j]||0,a)}}
  g.putImageData(sky,0,0);
  let base=h*(hor+.02);
  if(kind==='ridge'||kind==='hill'){
    const n=kind==='hill'?4:5,R=[],off=r()*90;
    for(let l=0;l<n;l++){const A=new Float32Array(w),q=l/(n-1),b=hor+(kind==='hill'?.02+.1*l:.015+.095*l+q*q*.05);
      for(let x=0;x<w;x++){const u=x/w;let e;if(kind==='hill')e=(N.f(u*(2.7-l*.3)+off+l*13,l*3,3)-.22)*.3;
        else{const m=N.f(u*(3.4-l*.45)+off+l*17,l*5,6);e=(1-Math.abs(m*2-1)*1.25)*(.17-.012*l)+N(u*48+l*7,l)*.006*(1+q)}
        A[x]=(b-e+.05)*h}R.push(A)}
    for(let y=Math.floor(h*(hor-.25)),i=y*w*4;y<h;y++)for(let x=0;x<w;x++,i+=4){let a=0,c0=0,c1=0,c2=0;
      for(let l=0;l<n;l++){const t=cl(y-R[l][x]+.5);if(!t)continue;const q=l/(n-1),dp=(y-R[l][x])/h,near=Math.exp(-Math.pow((x/w-sx)*2.1,2));
        const mist=cl(dp*(kind==='hill'?6:5.5)*(1-q*.75))*(kind==='hill'?.86:.72);
        const tx=(N.f(x/w*(16+l*5)+(y/h)*9,y/h*(22+l*4),3)-.5)*(kind==='hill'?.1:.26)*Math.exp(-dp*7);
        const L=near*Math.exp(-dp*26)*(1-q*.6)*.42;
        const f=Math.pow(q,.8),z=i=>{let v=F[i]+(H[i]-F[i])*.28*(1-q)+0;v+=(K[i]-v)*f;v+=(H[i]-v)*mist*(1-f*.8);v+=(S[i]-v)*L;return v*(1+tx)};
        c0+=(z(0)-c0)*t;c1+=(z(1)-c1)*t;c2+=(z(2)-c2)*t;a=Math.max(a,t)}
      E[i]=c0;E[i+1]=c1;E[i+2]=c2;E[i+3]=a*255}
    let s=0;for(let x=w*.2|0;x<w*.8;x++)s+=R[0][x];base=s/(w*.6)+h*.065}
  else if(kind==='sea'){const Y=Math.round(hor*h);base=Y+h*.012;
    for(let y=Y,i=y*w*4;y<h;y++){const t=(y-Y)/(h-Y),row=1/(t+.045);for(let x=0;x<w;x++,i+=4){const u=x/w,wv=N(u*row*2.6+40+y*.11,y*.55)*.6+N(u*row*6+9,y*.9)*.4,dx=Math.abs(u-sx)/(.035+t*.26),sp=Math.exp(-dx*dx)*sm(.5-.12*(1-t),.74,wv)*(1-t*.35);
      const sh=.72+.5*(wv-.5);for(let j=0;j<3;j++){let z=H[j]+(M[j]*.8-H[j])*sm(0,.3,t);z+=(K[j]-z)*sm(.12,1,t)*.92;z*=sh+.25*(1-t);z+=(S[j]-z)*sp;E[i+j]=z}E[i+3]=255*cl((y-Y+1)/1.5)}}}
  else{base=h*.7;for(let y=0,i=0;y<h;y++){const v=y/h;for(let x=0;x<w;x++,i+=4){const u=x/w,q=N.f(u*2.1,v*2.6*asp,3),f=N.f(u*2.2+q*.45+3,v*3.9*asp+q*.4,7),f2=N.f(u*2.2+q*.45+3+(sx-.5)*.22,v*3.9*asp+q*.4-.13,6),lt=cl(.5+(f-f2)*3.2),cov=sm(.5,.6,f+sm(.38,.85,v)*.34-.06);
      for(let j=0;j<3;j++){const lo=M[j]*.55+F[j]*.3+T[j]*.15;let z=lo+(S[j]-lo)*cl(lt*.9+.1-sm(.6,1,v)*.35);E[i+j]=z+(H[j]-z)*.12}E[i+3]=cov*250}}}
  if(num){const vg=g.createLinearGradient(0,0,0,h*.2);vg.addColorStop(0,'#0005');vg.addColorStop(1,'#0000');g.fillStyle=vg;g.fillRect(0,0,w,h*.2)}
  type(base,size);
  const t=document.createElement('canvas');t.width=w;t.height=h;t.getContext('2d').putImageData(fg,0,0);
  if(num&&kind==='sea'){g.save();g.beginPath();g.rect(0,0,w,h);g.clip();g.drawImage(t,0,0);g.globalAlpha=.2;g.globalCompositeOperation='soft-light';g.translate(0,base*2);g.scale(1,-1);type(base,size);g.restore()}else g.drawImage(t,0,0);
  wash();}
