/* Telugu script to English letters, in the style of everyday Telugu texting. */
const CON={'క':'k','ఖ':'kh','గ':'g','ఘ':'gh','చ':'ch','ఛ':'chh','జ':'j','ఝ':'jh','ఞ':'ny','ట':'t','ఠ':'th','డ':'d','ఢ':'dh','ణ':'n','త':'t','థ':'th','ద':'d','ధ':'dh','న':'n','ప':'p','ఫ':'ph','బ':'b','భ':'bh','మ':'m','య':'y','ర':'r','ఱ':'r','ల':'l','ళ':'l','వ':'v','శ':'sh','ష':'sh','స':'s','హ':'h'};
const CURL={'ట':'T','ఠ':'Th','డ':'D','ఢ':'Dh','ణ':'N','ళ':'L','శ':'sh'};
const VOW={'అ':'a','ఆ':'aa','ఇ':'i','ఈ':'ee','ఉ':'u','ఊ':'oo','ఋ':'ru','ఎ':'e','ఏ':'e','ఐ':'ai','ఒ':'o','ఓ':'o','ఔ':'au'};
const SIGN={'ా':'aa','ి':'i','ీ':'ee','ు':'u','ూ':'oo','ృ':'ru','ె':'e','ే':'e','ై':'ai','ొ':'o','ో':'o','ౌ':'au'};
const LOANKEYS=Object.keys(LOANS).sort((a,b)=>b.length-a.length);
function roman(te,exact){
  let s=te;
  if(!exact)for(const k of LOANKEYS)if(s.includes(k))s=s.split(k+'\u200c').join('\u0001'+LOANS[k]+' \u0002').split(k).join('\u0001'+LOANS[k]+'\u0002');
  return s.split(/(\u0001[^\u0002]*\u0002|\s+)/).map(part=>{
    if(!part)return'';
    if(part[0]==='\u0001')return part.slice(1,-1);
    part=part.replace(/తో(?=$|[?.!,])/,'థో').replace(/(చే|చూ|రా|తీ|లి)శ(?=[ాి])/g,'$1స');
    let o='';const c=[...part];
    for(let i=0;i<c.length;i++){
      const ch=c[i],nx=c[i+1];
      if(CON[ch]){
        o+=exact&&CURL[ch]||CON[ch];
        if(nx==='్')i++;
        else if(SIGN[nx]){o+=exact&&nx==='ే'?'ē':exact&&nx==='ో'?'ō':SIGN[nx];i++}
        else o+='a';
      }else if(VOW[ch])o+=exact&&ch==='ఏ'?'ē':exact&&ch==='ఓ'?'ō':VOW[ch];
      else if(ch==='ం'){const n=CON[nx]||'';o+=(!n||/^[pbmv]/.test(n))?'m':'n'}
      else if(ch==='\u200c'||ch==='\u200d'||ch==='్'||ch==='ః')continue;
      else o+=ch;
    }
    o=o.replace(/chch/g,'cch').replace(/jny/g,'gn').replace(/shsh/g,'ssh');
    if(!exact)o=o.replace(/([aeiou][^aeiou\s]*[^aeiou\s])aa(?=$|[?.!,])/g,'$1a').replace(/([aeiou][^aeiou\s]*[^aeiou\s])ee(?=$|[?.!,])/g,'$1i');
    return o;
  }).join('');
}
/* Loose spelling match: unnanu = unnaanu, thinnanu = tinnaanu, leedu = ledu */
function norm(s,alt){
  return s.toLowerCase().replace(/[^a-z]/g,'').replace(/ee+/g,alt?'e':'i').replace(/oo+/g,alt?'o':'u').replace(/aa+/g,'a').replace(/ee+|ii+|y(?=$)/g,'i').replace(/oo+|uu+/g,'u')
  .replace(/chh|cch|ch/g,'c').replace(/([tdbkgpsj])h/g,'$1').replace(/w/g,'v').replace(/ayi|ay/g,'ai').replace(/^y(?=[aeiou])/,'').replace(/m(?=[^aeioumpb])/g,'n').replace(/([^n])\1+/g,'$1').replace(/nn+/g,'nn');
}
function dist(a,b){const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]}
function typedRight(input,te){
  const clean=te.replace(/[^\u0c00-\u0c7fa-z]/gi,''),raw=input.replace(/[^\u0c00-\u0c7fa-z]/gi,'');
  if(raw&&raw===clean)return 2;
  const b=norm(roman(te));let best=0;
  for(const a of [norm(input),norm(input,true)]){if(!a)continue;if(a===b)return 2;if(b.length>=5&&dist(a,b)<=1)best=1}
  return best;
}
/* Verb forms */
const WHO=[['నేను','I'],['నువ్వు','you (casual)'],['మీరు','you (polite) / they'],['వాడు','he'],['ఆమె','she / it'],['మనం','we']];
const TENSES=[['past','Past'],['now','Right now'],['fut','Habit / future'],['wont',"Won't / don't"],['didnt',"Didn't"],['must','Must']];
function verbForm(v,tense,p){
  const [P,PF,H,I]=v,E=['ాను','ావు','ారు','ాడు','','ాం'];
  const Hu=H+'ు';
  if(tense==='past')return p===4?PF:P+E[p];
  if(tense==='now')return p===4?H+'ోంది':Hu.replace(/త్త/g,'త్త')+'న్న'+E[p];
  if(tense==='fut')return p===4?H+'ుంది':H+E[p];
  if(tense==='wont')return I+['ను','వు','రు','డు','దు','ం'][p];
  if(tense==='didnt')return I+'లేదు';
  return /[ోా]$/.test(I)?I+'వాలి':I+'ాలి';
}
function verbEn(v,tense,p){
  const [b,pa,ing]=v[6].split('|'),w=WHO[p][1],s=w==='you (polite) / they'?'They':w==='she / it'?'She':w[0].toUpperCase()+w.slice(1);
  const be=p===0?'am':p===3||p===4?'is':'are',s3=p===3||p===4;
  const th=x=>x==='go'?'goes':x==='do'?'does':x==='get up'?'gets up':x+'s';
  return tense==='past'?`${s} ${pa}`:tense==='now'?`${s} ${be} ${ing}`:tense==='fut'?`${s} will ${b}`:tense==='wont'?`${s} won't ${b}`:tense==='didnt'?`${s} didn't ${b}`:`${s} must ${b}`;
}
if(typeof module!=='undefined')module.exports={roman,norm,dist,typedRight,verbForm,verbEn,WHO,TENSES};
