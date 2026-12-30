{
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ic=(p,x='')=>`<svg viewBox="0 0 24 24" aria-hidden="true" ${x}>${p}</svg>`;
const I={
 today:'<circle cx="12" cy="12" r="3.6"/><path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M5.6 18.4l1.7-1.7M16.7 7.3l1.7-1.7"/>',
 week:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8.5 3v3.5M15.5 3v3.5"/>',
 goals:'<path d="M3 20l6-9 3.4 4.6L15 12l6 8zM12 9V3.5l4.5 1.8L12 7"/>',
 habits:'<circle cx="12" cy="12" r="8.5"/><path d="M8.4 12.3l2.5 2.4 4.8-5"/>',
 focus:'<circle cx="12" cy="13.5" r="7.3"/><path d="M12 9.8v3.9l2.2 1.4M9.5 3h5M12 3v3"/>',
 journal:'<rect x="5" y="3.5" width="14" height="17" rx="2.6"/><path d="M9 3.5v17M12.4 8h3.4M12.4 11.4h3.4"/>',
 settings:'<path d="M4 8h9M17.5 8H20M4 16h2.5M11 16h9"/><circle cx="15.2" cy="8" r="2.2"/><circle cx="8.8" cy="16" r="2.2"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3"/>',
 rep:'<path d="M5 11a7 7 0 0112-4.5l2 2M19 4.5v4h-4M19 13a7 7 0 01-12 4.5l-2-2M5 19.5v-4h4"/>',
 undo:'<path d="M8.5 5L4.5 9l4 4M5 9h8.5a5 5 0 010 10H10"/>',pen:'<path d="M4.5 19.5l1-4L16.8 4.2a1.8 1.8 0 012.6 0l.4.4a1.8 1.8 0 010 2.6L8.5 18.5z"/>',
 play:'<path d="M7 4.5v15l12-7.5z"/>',ck:'<path d="M7.6 12.4l3 2.9 5.8-6.2"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',plus:'<path d="M12 5v14M5 12h14"/>',
 l:'<path d="M14.5 5.5L8 12l6.5 6.5"/>',r:'<path d="M9.5 5.5L16 12l-6.5 6.5"/>',del:'<path d="M5 7h14M9.5 7V4.5h5V7M7 7l.8 12.5h8.4L17 7M10.5 11v5M13.5 11v5"/>',pause:'<path d="M8.5 5.5v13M15.5 5.5v13"/>'};

/* dates */
const p2=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
const dt=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const add=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)};
const DN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const today=()=>iso(new Date()),nowM=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const sd=s=>DN[dt(s).getDay()].slice(0,3),md=s=>{const d=dt(s);return MN[d.getMonth()].slice(0,3)+' '+d.getDate()};
const tm=(m)=>{if(m==null)return'';const h=Math.floor(m/60)%24,i=p2(m%60);return set().c24?`${p2(h)}:${i}`:`${h%12||12}:${i} ${h<12?'AM':'PM'}`};
const ln=m=>m>=60?`${Math.floor(m/60)} hr${m%60?` ${m%60} min`:''}`:`${m} min`;
const dayName=d=>{const t=today();return d===t?'Today':d===add(t,1)?'Tomorrow':d===add(t,-1)?'Yesterday':d>t&&d<add(t,7)?DN[dt(d).getDay()]:sd(d)+', '+md(d)};

/* store: one record per item, saved in the browser and, when published, in the viewer's private database */
const KEY='planner2027';let S={};
try{S=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const all=k=>Object.entries(S).filter(([,o])=>o.k===k&&!o.del).map(([id,o])=>({id,...o}));
const get=id=>S[id]&&!S[id].del?S[id]:occ(id);
const local=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const DEF={k:'set',name:'',wu:'L',goal:2000,c24:0,sun:0,snow:1,snd:1};
const OZ=29.5735;
/* water is stored in millilitres; `unit`/`target` and days without `ml` come from the first version, which stored ounces or ml */
const old=()=>get('set')?.unit==='ml'?1:OZ;
const set=()=>{const o=get('set'),s={...DEF,...o};if(o?.target&&!o.goal)s.goal=Math.round(o.target*old()/50)*50;return s};
const U={L:{n:'L',f:1000,d:2,b:[.25,.5,1],st:'0.05'},ml:{n:'ml',f:1,d:0,b:[100,250,500],st:'10'},oz:{n:'oz',f:OZ,d:0,b:[4,16,24],st:'1'}};
const un=()=>U[set().wu]||U.L,wf=ml=>{const u=un();return String(+(ml/u.f).toFixed(u.d))};
const put=(id,o)=>{const n={...o,u:Date.now()};delete n.s;delete n.id;S[id]=n;local();push(id)};
const upd=(id,o)=>put(id,{...get(id),...o});
const del=id=>{if(S[id]?.s)delete S[id];else S[id]={del:1,u:Date.now()};local();push(id)};
let col=null,ready=false,busy=false;const Q=new Set();
const push=id=>{Q.add(id);clearTimeout(push.t);push.t=setTimeout(flush,400)};
async function flush(){if(!col||!ready||busy)return;busy=true;
 while(Q.size){const id=Q.values().next().value;Q.delete(id);const o=S[id];if(!o||o.s)continue;
  try{await col.doc(id).set(o)}catch(e){if(e?.code==='unavailable'||e?.code==='resource_exhausted'){Q.add(id);setTimeout(flush,4000)}else{col=null;toast('Saved in this browser only')}break}}
 busy=false}
async function cloud(){const c=window.claude;if(!c?.use)return;
 const[db,user]=await Promise.all([c.use('db'),c.use('user')]);const id=await user?.id();if(!db||!id)return;
 col=db.collection('data/users/'+id);
 col.onSnapshot(q=>{let ch=false;const seen={};
  for(const d of q.docs){const r=d.data();seen[d.id]=r.u||0;const m=S[d.id];if(!m||m.s||(r.u||0)>(m.u||0)){S[d.id]={...r};ch=true}}
  if(!q.metadata.fromCache){
   if(q.docs.some(d=>d.data().k&&d.data().k!=='set')&&!Object.values(S).some(o=>o.u&&!o.s&&!Object.hasOwn(seen,Object.keys(S).find(k=>S[k]===o))))ch=dropSample()||ch;
   if(!ready){ready=true;for(const k in S)if(!S[k].s&&(S[k].u||0)>(seen[k]||0))Q.add(k)}
   flush()}
  if(ch){local();refresh()}
 },()=>{col=null})}
const dropSample=()=>{let n=0;for(const k in S)if(S[k].s){delete S[k];n++}if(n)local();return n>0};
const isSample=()=>Object.values(S).some(o=>o.s);

/* repeating tasks: a rule (k:'r') draws its days when they are shown. A single day is stored, as o_<rule>_<date>, only once it is ticked, edited or skipped (k:'x') */
const dow=d=>dt(d).getDay(),gap=(a,b)=>Math.round((dt(b)-dt(a))/864e5),mon=d=>add(d,-((dow(d)+6)%7)),mEnd=x=>new Date(x.getFullYear(),x.getMonth()+1,0).getDate();
function on(o,d){if(d<o.d||(o.end&&d>o.end))return false;const{e,n=1,w,q,mo}=o.rep,x=dt(d),s=dt(o.d);
 if(e==='d')return gap(o.d,d)%n===0;if(e==='w')return w.includes(x.getDay())&&gap(mon(o.d),mon(d))/7%n===0;
 if(x.getDate()!==Math.min(q,mEnd(x)))return false;return e==='m'?((x.getFullYear()-s.getFullYear())*12+x.getMonth()-s.getMonth())%n===0:x.getMonth()===mo}
const first=(rep,from)=>{const o={d:from,rep:{...rep,n:1}};for(let i=0;i<800;i++){const d=add(from,i);if(on(o,d))return d}return from};
const oid=(r,d)=>`o_${r}_${d}`,virt=(r,o,d)=>({k:'t',ti:o.ti,d,m:o.m,len:o.len,done:0,r,c:o.c});
function occ(id){const x=/^o_(.+)_(\d{4}-\d\d-\d\d)$/.exec(id),o=x&&S[x[1]];return o&&!o.del&&on(o,x[2])?virt(x[1],o,x[2]):null}
const own=(r,d='')=>Object.keys(S).filter(k=>k.startsWith(`o_${r}_`)&&!S[k].del&&!S[k].done&&k.slice(-10)>=d);
const stopRule=(r,d)=>{own(r,d).forEach(del);get(r).d>=d?del(r):upd(r,{end:add(d,-1)})};
const nth=n=>n+(n%10===1&&n!==11?'st':n%10===2&&n!==12?'nd':n%10===3&&n!==13?'rd':'th');
function repL({e,n=1,w,q,mo},end){const ev=n===1?'Every':n===2?'Every other':`Every ${n}`,sh=()=>[...w].sort((a,b)=>(a+6)%7-(b+6)%7).map(i=>DN[i].slice(0,3)).join(', ').replace(/, (\w+)$/,' and $1');
 const l=e==='d'?(n>2?`Every ${n} days`:ev+' day'):e==='m'?(n===1?'Every month':n===2?'Every other month':`Every ${n} months`)+(q===31?' on the last day':' on the '+nth(q)):e==='y'?`Every year on ${MN[mo].slice(0,3)} ${q}`
 :n>2?`Every ${n} weeks on ${sh()}`:w.length===7?ev+(n===1?' day':' week'):w.length===5&&!w.includes(0)&&!w.includes(6)?ev+' weekday':w.length===2&&w.includes(0)&&w.includes(6)?ev+' weekend':w.length===1?`${ev} ${DN[w[0]]}`:`${ev} ${sh()}`;return l+(end?' until '+md(end):'')}
const repOf=(k,d)=>{const q=dt(d).getDate();return{d:{e:'d',n:1},wd:{e:'w',n:1,w:[1,2,3,4,5]},w:{e:'w',n:1,w:[dow(d)]},w2:{e:'w',n:2,w:[dow(d)]},m:{e:'m',n:1,q},y:{e:'y',n:1,q,mo:dt(d).getMonth()}}[k]};
const repOpts=(rep,d)=>{const L=['d','wd','w','w2','m','y'].map(k=>[k,repL(repOf(k,d))]),c=rep&&repL(rep),hit=rep&&L.find(o=>o[1]===c);return[['','Doesn’t repeat'],...(rep&&!hit?[['cur',c]]:[]),...L].map(([k,l])=>`<option value="${k}"${(hit?hit[0]:rep?'cur':'')===k?' selected':''}>${l}</option>`).join('')};
const anchor=(rep,d)=>rep.e==='w'&&rep.w.length===1?{...rep,w:[dow(d)]}:rep.e==='m'?{...rep,q:dt(d).getDate()}:rep.e==='y'?{...rep,q:dt(d).getDate(),mo:dt(d).getMonth()}:rep;

/* sample content, never uploaded; replaced by "Start fresh" */
function sample(){const t=today(),T=[
 [1,'Coffee with Ana',540],[1,'Dentist',660],[1,'Lunch walk',750],[1,'Write report',840,120],[1,'Groceries',1020],[1,'Yoga',1140],
 [2,'Swim',480],[2,'Renew passport',540],[2,'Lunch with Dad',720],[2,'Haircut',870],[2,'Dinner with Mom',1050],[2,'Movie night',1170],
 [3,'Gym',510],[3,'Bake cookies',600],[3,'Call the bank',720],[3,'Ice skating',840,120],[3,'Pack snacks',990],[3,'Party at Sam’s',1080],
 [4,'Sleep in',540,90],[4,'Snow hike',660,180],[4,'Hot chocolate',855],[4,'Soup night',1080,90],
 [5,'Plan January',570],[5,'Gym',690],[5,'Clean desk',840,90],[5,'Library',960],[5,'Board games',1080],
 [6,'Long walk',540,90],[6,'Brunch',660,90],[6,'Meal prep',840,120],[6,'Call Grandma',990],[6,'Read',1080],[8,'Vet visit',600],[10,'Pay rent',null]];
 T.forEach(([d,ti,m,len],i)=>S['t_s'+i]={k:'t',ti,d:add(t,d),m,len:len||null,done:0,s:1});
 [['Read 20 pages',8],['Walk outside',3],['Stretch',5]].forEach(([ti,n],i)=>{const log={};for(let j=1;j<=n;j++)log[add(t,-j)]=1;S['h_s'+i]={k:'h',ti,o:i,log,s:1}});
 S['d_'+t]={k:'d',ml:1,w:[500,500],s:1};
 S.g_s0={k:'g',ti:'Run a half marathon',why:'Feel strong again',by:10,o:0,s:1,st:[{t:'Buy running shoes',d:1},{t:'Run 5 km without stopping',d:0},{t:'Pick a race',d:0},{t:'Join a running group',d:0}]};
 S.g_s1={k:'g',ti:'Read 24 books',why:'',by:12,o:1,num:24,unit:'books',cur:0,st:[],s:1};
 [['Read',25,0],['Write',50,-1],['Read',25,-1],['Study Spanish',25,-2],['Write',90,-3]].forEach(([ti,min,d],i)=>S['f_s'+i]={k:'f',ti,min,d:add(t,d),c:-i,s:1});
 local()}
if(!Object.keys(S).length)sample();
for(const o of Object.values(S))if(o.s&&o.k==='d'&&!o.ml){o.w=[500,500];o.ml=1}

/* sentence -> plan */
const WD='sunday|monday|tuesday|wednesday|thursday|friday|saturday',MO='jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?';
const WS=`(?:${WD}|sun|mon|tues?|wed|thu(?:rs?)?|fri|sat)`,SEP='\\s*(?:,\\s*and\\b|,|&|\\band\\b)\\s*',EV='(?:every|each)\\s+(?:(?:other|second|\\d{1,2})\\s+)?(?:weeks?\\s+on\\s+)?',LST=`${WS}s?(?:${SEP}${WS}s?)+\\b`;
const LEAD=new RegExp(`(^\\s*|[,;\\n]\\s*|\\bthen\\s+)(${EV}${LST})`,'gi'),TAIL=new RegExp(`(?:\\b${EV}|\\b(?=(?:${WD})s\\b))${LST}(?=\\s*(?:$|[,;\\n@]|\\d|(?:at|from|for|in|by|around|until|till|starting|beginning|morning|afternoon|evening|night|and|then)\\b))`,'gi');
/* "every mon, wed and fri" is one phrase, so its separators are hidden from the splitter */
const hide=t=>t.replace(/,/g,'\u0002').replace(/\band\b/gi,'\u0003\u0003\u0003'),show=t=>t.replace(/\u0002/g,',').replace(/\u0003{3}/g,'and');
const HAS=new RegExp(`\\b(?:every|each)\\s+(?:other\\s+)?(?:day|week|month|year|morning|afternoon|evening|night|${WS})|\\b(at|@)\\s*\\d|\\d\\s*(am|pm)\\b|\\d:\\d|\\b(noon|midnight|today|tonight|tomorrow|${WD})\\b|\\b(${MO})\\s+\\d`,'i');
function split(text){text=text.replace(LEAD,(_,a,b)=>a+hide(b)).replace(TAIL,hide);const out=[];let re=/\s*(?:[,;\n]+|\bthen\b)\s*(?:and\s+|then\s+)?/gi,i=0,m;const seg=(a,b)=>{const s=text.slice(a,b);if(!s.trim())return;
  const k=/\s+and\s+/gi;let j=0,q;while(q=k.exec(s)){if(HAS.test(s.slice(j,q.index))&&HAS.test(s.slice(q.index+q[0].length))){out.push({s:s.slice(j,q.index),at:a+j});j=q.index+q[0].length}}out.push({s:s.slice(j),at:a+j})};
 while(m=re.exec(text)){seg(i,m.index);i=m.index+m[0].length}seg(i,text.length);return out}
function parseOne(raw,base){let t=' '+raw.replace(/\s+/g,' ')+' ',d=null,h=null,mi=0,ap='',len=null,lead=false,m=null,g=false,part='',rep=null,end=null;const T=today();
 const take=(re,fn)=>{const x=re.exec(t);if(!x||fn(x)===false)return false;t=t.slice(0,x.index)+' '+t.slice(x.index+x[0].length);return x};
 const N=v=>!v?1:/^\d/.test(v)?Math.max(1,+v):2,wl=v=>[...new Set((v.match(new RegExp(WS,'gi'))||[]).map(x=>DN.findIndex(n=>n.slice(0,3).toLowerCase()===x.slice(0,3).toLowerCase())))],P='(?:\\s+(morning|afternoon|evening|night)\\b)?',is=(o,p)=>{rep=o;if(p)part=p.toLowerCase()};
 take(/\b(?:(?:every|each|on)\s+)?(?:the\s+)?(?:(\d{1,2})(?:st|nd|rd|th)|(last)\s+day)\s+of\s+(every|each|the)\s+month\b/i,x=>{if(!/every|each/i.test(x[0])||+x[1]>31||x[1]==='0')return false;is({e:'m',n:1,q:x[2]?31:+x[1]})})
 ||take(/\b(?:every|each)\s+(\d{1,2})(?:st|nd|rd|th)\b/i,x=>{if(+x[1]>31||x[1]==='0')return false;is({e:'m',n:1,q:+x[1]})})
 ||take(new RegExp(`\\b(?:every|each)\\s+(?:(other|second|\\d{1,2})\\s+)?(?:(weeks?)\\s+on\\s+)?(${WS}s?(?:\\s*(?:\\u0002|\\u0003{3}|&|\\s)+${WS}s?)*)\\b${P}`,'i'),x=>{if(x[1]&&/^\d/.test(x[1])&&!x[2])return false;is({e:'w',n:N(x[1]),w:wl(x[3])},x[4])})
 ||take(new RegExp(`\\b(?:on\\s+)?((?:${WD})s(?:\\s*(?:\\u0002|\\u0003{3}|&|\\s)+${WS}s?)*)\\b${P}`,'i'),x=>is({e:'w',n:1,w:wl(x[1])},x[2]))
 ||take(new RegExp(`\\b(?:(?:every|each|on)\\s+)?(?:week|work)days\\b${P}|\\b(?:every|each)\\s+(?:week|work)day\\b${P}`,'i'),x=>is({e:'w',n:1,w:[1,2,3,4,5]},x[1]||x[2]))
 ||take(new RegExp(`\\b(?:every|each)\\s+weekend\\b${P}|\\b(?:on\\s+)?weekends\\b${P}`,'i'),x=>is({e:'w',n:1,w:[6,0]},x[1]||x[2]))
 ||take(/\b(?:every|each)\s+(?:(other|second|\d{1,2})\s+)?(day|week|month|year|morning|afternoon|evening|night)s?\b/i,x=>{const u=x[2].toLowerCase();if(/^(morn|aft|eve|nig)/.test(u))is({e:'d',n:N(x[1])},u);else is({e:u[0],n:u==='year'?1:N(x[1])})})
 ||take(/\b(everyday|daily|weekly|monthly|yearly|annually)(?=\s*$|\s+(?:@|\d|(?:at|on|from|until|till|starting|beginning|by|in|for)\b))/i,x=>is({e:/^a/i.test(x[1])?'y':/^e/i.test(x[1])?'d':x[1][0].toLowerCase(),n:1}));
 if(rep)take(new RegExp(`\\b(?:until|till)\\s+(?:the\\s+end\\s+of\\s+)?(${MO})\\b\\.?(?:\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?!\\s*(?::|am|pm)))?`,'i'),x=>{const mo=MN.findIndex(n=>n.slice(0,3).toLowerCase()===x[1].slice(0,3).toLowerCase()),n=new Date(),f=y=>{const l=new Date(y,mo+1,0).getDate();return iso(new Date(y,mo,Math.min(l,+x[2]||l)))};end=f(n.getFullYear());if(end<T)end=f(n.getFullYear()+1)});
 take(/\bfor\s+half an hour\b/i,()=>{len=30});
 take(/\bfor\s+(an?|\d+(?:\.\d+)?)\s*(?:hours?|hrs?|h)\b(?:\s*(?:and\s+)?(\d+|a half)\s*(?:minutes?|mins?|m)?\b)?/i,x=>{len=Math.round((/^a/i.test(x[1])?1:+x[1])*60)+(x[2]?(/half/i.test(x[2])?30:+x[2]):0)});
 take(/\bfor\s+(\d+)\s*(?:minutes?|mins?|m)\b/i,x=>{len=+x[1]});
 const setT=(H,M,A)=>{h=+H;mi=M?(M.length===1?+M*10:+M):0;ap=(A||'').toLowerCase()[0]||'';if(h>24||mi>59){h=null;return false}};
 t=t.replace(new RegExp(`\\b(today|tomorrow|tmrw|${WD})\\s+(morning|afternoon|evening|night)\\b`,'i'),(x,a,b)=>a+' this '+b);
 take(/\b(?:in the|this|at)\s+(morning|afternoon|evening|night)\b/i,x=>{part=x[1].toLowerCase()});
 take(/\b(from\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*(?:-|–|to|until)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?(?=\s|$)/i,x=>{if(!x[1]&&!x[3]&&!x[4]&&!x[6]&&!x[7])return false;const e=+x[5]%12*60+(+x[6]||0),s=+x[2]%12*60+(+x[3]||0);len=(e-s+720)%720||60;const A=x[4]||(x[7]?(/p/i.test(x[7])===(+x[5]%12>=+x[2]%12)?'pm':'am'):'');return setT(x[2],x[3],A)});
 if(h==null)take(/\b(?:at|by|around)\s+(\d{1,2})(?::(\d{0,2}))?\s*(am|pm|a|p)?(?=\s|$)/i,x=>setT(x[1],x[2],x[3]));
 if(h==null)take(/@\s*(\d{1,2})(?::(\d{0,2}))?\s*(am|pm)?(?=\s|$)/i,x=>setT(x[1],x[2],x[3]));
 if(h==null)take(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i,x=>setT(x[1],x[2],x[3]));
 if(h==null)take(/\b(\d{1,2}):(\d{2})\b/,x=>setT(x[1],x[2]));
 if(h==null)take(/\b(?:at\s+)?noon\b/i,()=>{h=12;ap='p'});
 if(h==null)take(/\b(?:at\s+)?midnight\b/i,()=>{h=12;ap='a'});
 const day=(v,x)=>{d=v;lead=!t.slice(0,x.index).trim()};
 take(/\b(?:the )?day after tomorrow\b/i,x=>day(add(T,2),x))||take(/\b(?:tomorrow|tmrw|tmr)\b/i,x=>day(add(T,1),x))||take(/\btonight\b/i,x=>{day(T,x);part=part||'night'})||take(/\btoday\b/i,x=>day(T,x))
 ||take(/\bin (\d{1,3}|a) (day|week)s?\b/i,x=>day(add(T,(x[1]==='a'?1:+x[1])*(/w/i.test(x[2])?7:1)),x))||take(/\bnext week\b/i,x=>day(add(T,7),x))
 ||take(new RegExp(`\\b(?:on\\s+)?(${MO})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b`,'i'),x=>mdy(x[1],x[2],x))||take(new RegExp(`\\b(?:on\\s+)?(?:the\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(${MO})\\b`,'i'),x=>mdy(x[2],x[1],x))
 ||take(new RegExp(`\\b(?:(?:on|next|this)\\s+)?(${WD})\\b`,'i'),wd)||take(/\b(?:on|next|this)\s+(sun|mon|tues?|wed|thu(?:rs?)?|fri|sat)\b/i,wd)||take(/\b(mon|tues?|wed|thu(?:rs?)?|fri|sat|sun)(?=\s*$)/i,wd);
 function mdy(a,b,x){const mo=MN.findIndex(n=>n.slice(0,3).toLowerCase()===a.slice(0,3).toLowerCase()),n=new Date();let v=new Date(n.getFullYear(),mo,+b);if(v.getMonth()!==mo)return false;if(iso(v)<T)v=new Date(n.getFullYear()+1,mo,+b);day(iso(v),x)}
 function wd(x){const i=DN.findIndex(n=>n.slice(0,3).toLowerCase()===x[1].slice(0,3).toLowerCase());let n=(i-new Date().getDay()+7)%7;if(!n)n=/this/i.test(x[0])?0:7;day(add(T,n),x)}
 if(rep?.e==='m'&&!rep.q)take(/\b(?:on\s+)?(?:the\s+)?(\d{1,2})(?:st|nd|rd|th)\b/i,x=>{if(+x[1]<1||+x[1]>31)return false;rep.q=+x[1]});
 if(rep){const f=dt(d||base);if(rep.e==='w'&&!rep.w)rep.w=[f.getDay()];if(rep.e==='m')rep.q??=f.getDate();if(rep.e==='y'){rep.q=f.getDate();rep.mo=f.getMonth()}lead=false}
 const D=rep?first(rep,d||base):d||base;
 if(h!=null){const H=h%12*60+mi;if(ap)m=H+(ap==='p'?720:0);else if(h>12||h===0)m=h%24*60+mi;else if(part)m=H+(part==='morning'?0:720);
  else{g=true;const am=D===T?H>nowM()&&h>=6&&h<12:h>=7&&h<12;m=H+(am?0:720)}}
 else if(part){m={morning:540,afternoon:840,evening:1080,night:1200}[part];g=true}
 if(rep)d=first(rep,D===T&&m!=null&&m<nowM()?add(T,1):D);
 t=show(t).replace(/\s+/g,' ').trim().replace(/^(?:(?:at|on|by|and|then|i need to|i have to|i want to)\s+)+/i,'').replace(/(?:\s+(?:at|on|by|for|from|and|then|around|in|starting|beginning))+$/i,'').trim();
 return{ti:t.charAt(0).toUpperCase()+t.slice(1),d,m,g,len,lead,rep,end}}
function parse(text,base){let carry=null;return split(text).map(({s,at})=>{const r=parseOne(s,carry||base);if(r.d&&r.lead)carry=r.d;else if(r.d)carry=null;r.d=r.d||carry||base;r.at=at;return r}).filter(r=>r.ti||r.m!=null).map(r=>({...r,ti:r.ti||'Something'}))}

/* small ui helpers */
function patch(el,html){if(!el||el._h===html)return;const a=document.activeElement,k=el.contains(a)&&a.dataset.f;el._h=html;el.innerHTML=html;if(k)$(`[data-f="${k}"]`,el)?.focus({preventScroll:true})}
let tT;function toast(s,undo){const e=$('#toast');e.hidden=true;e.textContent=s+' ';if(undo){const b=document.createElement('button');b.className='lk';b.textContent='Undo';b.onclick=()=>{undo();e.hidden=true;refresh()};e.append(b)}void e.offsetWidth;e.hidden=false;clearTimeout(tT);tT=setTimeout(()=>e.hidden=true,undo?7000:3200)}
const back=(ids,f)=>{const o=ids.map(i=>[i,S[i]?{...S[i]}:null]);f();return()=>{for(const[i,v]of o)if(!v)del(i);else if(v.s){S[i]=v;local()}else put(i,v)}};
let P=null;
function closePop(){if(!P)return;const{el,a,sig}=P;P=null;sig.abort();el.classList.add('x');setTimeout(()=>el.remove(),still?0:160);if(a?.isConnected)a.focus({preventScroll:true})}
function pop(a,html,on={}){closePop();const el=document.createElement('div'),ac=new AbortController();el.className='pop g';el.setAttribute('role','dialog');el.innerHTML=html;document.body.append(el);
 const r=a.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight,x=Math.max(12,Math.min(r.left,innerWidth-w-12)),dn=r.bottom+8+h<innerHeight-8,y=dn?r.bottom+8:Math.max(12,Math.min(r.top-h-8,innerHeight-h-12));
 el.style.cssText=`left:${x}px;top:${y}px;transform-origin:${Math.max(0,Math.min(w,r.left+r.width/2-x))}px ${dn?'top':'bottom'}`;P={el,a,sig:ac};const o={signal:ac.signal};
 setTimeout(()=>addEventListener('pointerdown',e=>{if(!el.contains(e.target)){on.close?.();closePop()}},o));
 addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();closePop()}},{...o,capture:true});
 el.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b)on[b.dataset.p]?.(b,el)});el.addEventListener('change',e=>on.change?.(e.target,el));
 el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input')&&on.done){e.preventDefault();on.change?.(e.target,el);on.done()}});
 (el.querySelector('[data-z]')||el).focus?.();return el}
const hm=m=>m==null?'':`${p2(Math.floor(m/60))}:${p2(m%60)}`,unhm=s=>s?+s.slice(0,2)*60+ +s.slice(3):null;
const lens=v=>[[ '','No length'],...[15,30,45,60,90,120,180].map(n=>[n,ln(n)]),...(v&&![15,30,45,60,90,120,180].includes(v)?[[v,ln(v)]]:[])].map(([n,l])=>`<option value="${n}"${(v||'')===n?' selected':''}>${l}</option>`).join('');
const ck=(on,l,a,f)=>`<button class="ck" role="checkbox" aria-checked="${!!on}" aria-label="${esc(l)}" data-a="${a}" data-f="${esc(f||a)}">${ic(I.ck)}</button>`;

/* app state */
let view='today',sel=today(),wkBase=today(),wkMode='hours',ov=[],just='',added=null,open='g_s0',jd=today(),fm={ti:'',min:25},lastT=today();
const V={};
const NAV=[['today','Today'],['week','Week'],['goals','Goals'],['habits','Habits'],['focus','Focus'],['journal','Journal'],['settings','Settings']];
$('#rail').innerHTML='<i id="hl"></i>'+NAV.map(([k,l])=>`<button data-a="nav:${k}" class="${k==='settings'?'set':''}">${ic(I[k])}<span>${l}</span></button>`).join('');
function mark(){$$('#rail button').forEach((b,i)=>{const on=NAV[i][0]===view;on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');if(on){const h=$('#hl'),row=innerWidth<=760;h.style.width=b.offsetWidth+'px';if(!row)h.style.height=b.offsetHeight+'px';else h.style.height='';h.style.transform=`translate(${row?b.offsetLeft:0}px,${row?0:b.offsetTop}px)`}})}
let going=0;
async function go(v){if(v===view&&$('#main').firstChild)return;closePop();const M=$('#main'),n=++going;view=v;mark();document.body.classList.toggle('in',v!=='today');
 if(!still&&M.firstChild)await Promise.all($$('.g,h1,.date,#pv',M).map(e=>e.animate([{opacity:1},{opacity:0,transform:'translateY(-10px)'}],{duration:130,easing:'ease-in',fill:'forwards'}).finished.catch(()=>{})));
 if(n!==going)return;stopWater();M.innerHTML='';M.scrollTop=0;V[v].mount(M);
 if(!still)$$('.g,h1,.date',M).forEach((e,i)=>e.animate([{opacity:0,transform:'translateY(22px) scale(.985)'},{opacity:1,transform:'none'}],{duration:520,delay:Math.min(i,8)*45,easing:'cubic-bezier(.2,.9,.25,1)',fill:'backwards'}))}
function refresh(){const a=document.activeElement;if(view!=='today'&&a?.matches('#main input,#main textarea,#main select'))return a.addEventListener('blur',()=>setTimeout(refresh),{once:true});V[view].draw()}

/* today */
const tasks=d=>[...all('t').filter(t=>t.d===d),...all('r').filter(r=>on(r,d)&&(!S[oid(r.id,d)]||S[oid(r.id,d)].del)).map(r=>({id:oid(r.id,d),...virt(r.id,r,d)}))].sort((a,b)=>(a.m??1e4)-(b.m??1e4)||(a.c||0)-(b.c||0));
const streak=h=>{let d=today(),n=0;if(!h.log?.[d])d=add(d,-1);while(h.log?.[d]){n++;d=add(d,-1)}return n};
const rI=x=>x.r?ic(I.rep,'class="ri"')+'<span class="sr">repeats</span>':'';
const days=n=>`${n} day${n===1?'':'s'}`;
const water=(d=today())=>{const o=get('d_'+d);return o?.w?o.ml?o.w:o.w.map(n=>n*old()):[]},setW=w=>put('d_'+today(),{k:'d',ml:1,w}),sum=a=>a.reduce((x,y)=>x+y,0);
const habits=()=>all('h').sort((a,b)=>a.o-b.o);
V.today={mount(M){const h=new Date().getHours(),nm=set().name;M.innerHTML=`<div class="td"><div class="top"><div><p class="date" id="date"></p><h1 id="hi"></h1></div><div class="tr"><button id="rvb" class="chip" data-a="review" hidden></button><div id="smp" class="g"><span>Sample data</span><button data-a="fresh">Start fresh</button></div></div></div>
 <form class="bar g" id="bar"><label class="sr" for="say">Type your day in one sentence</label><input id="say" placeholder="Type your day in one sentence" autocomplete="off" enterkeyhint="done"><button type="button" class="ib mic" id="mic" aria-label="Speak your day" hidden>${ic(I.mic)}</button><button class="wh">Add</button></form><div id="pv" aria-live="polite"></div><section id="lo" class="g" aria-label="Left from before" hidden></section>
 <div class="cards"><section class="c g" id="ct"><div class="hd"><h2 id="tt"></h2><span id="tn"></span></div><div id="tl"></div></section>
 <section class="c g w"><canvas id="cup" width="352" height="526" role="img"></canvas><div class="i"><h2>Water</h2><p class="n" id="wa"></p><p id="wg" style="font-size:14px"></p><div class="bt" id="wb"></div><div style="margin-left:-9px"><button class="ib" data-a="wundo" aria-label="Undo last drink">${ic(I.undo)}</button><button class="ib" data-a="wedit" aria-label="Edit water">${ic(I.pen)}</button></div></div></section>
 <section class="c g h"><div class="hd"><h2>Habits</h2><span id="hn"></span></div><div id="hl2"></div></section>
 <section class="c g o"><div class="hd"><h2>Focus</h2><span id="fn"></span></div><div class="fo" id="fo"></div></section></div>
 <div id="strip" class="g"></div></div>`;
 const inp=$('#say');inp.value=draft;inp.oninput=()=>{draft=inp.value;added=null;chips()};$('#bar').onsubmit=e=>{e.preventDefault();commit()};micInit();
 cup.level=cup.goal=Math.min(1,sum(water())/set().goal);cup.white=cup.level>=1?1:0;cup.start();this.draw();chips()},
 draw(){const t=today(),s=set(),n=new Date(),h=n.getHours();if(!$('#ct'))return;
 $('#date').textContent=`${DN[n.getDay()]}, ${MN[n.getMonth()]} ${n.getDate()}`;$('#hi').textContent=`Good ${h<5||h>=17?'evening':h<12?'morning':'afternoon'}${s.name?', '+s.name:''}`;$('#smp').hidden=!isSample();$('#smp').style.display=isSample()?'':'none';
 const L=tasks(sel),dn=L.filter(x=>x.done).length;$('#tt').textContent=sel===t?'Today':`${sd(sel)}, ${md(sel)}`;$('#tn').textContent=L.length?`${dn} of ${L.length} done`:'';
 let out='',line=sel!==t||!L.length;const nl=`<div class="nw n"><span>Now</span><i></i><span>${tm(nowM())}</span></div>`;
 for(const x of L){if(!line&&(x.m==null||x.m>nowM())){out+=nl;line=true}out+=`<div class="r ${x.done?'dn':''} ${just===x.id?'just':''}" data-id="${x.id}">${ck(x.done,x.ti,'tck:'+x.id)}<button class="t" data-a="ted:${x.id}" data-f="ted:${x.id}"><span class="tx">${esc(x.ti)}</span>${rI(x)}</button><time class="n">${tm(x.m)}</time></div>`}if(!line)out+=nl;
 patch($('#tl'),out||`<p>Nothing planned yet.</p><div class="ex">${['gym at 8, call Sam tomorrow','yoga every Monday at 7pm'].map(x=>`<button class="chip" data-a="ex:${x}">${x}</button>`).join('')}</div>`);
 this.water();const H=habits();$('#hn').textContent=H.length?`${H.filter(x=>x.log?.[t]).length} of ${H.length}`:'';
 patch($('#hl2'),H.slice(0,5).map(x=>`<div class="r ${x.log?.[t]?'dn':''} ${just===x.id?'just':''}">${ck(x.log?.[t],x.ti,'hck:'+x.id)}<span class="t"><span class="tx">${esc(x.ti)}</span></span><span class="e n">${days(streak(x))}</span></div>`).join('')+(H.length>5?`<button class="lk" data-a="nav:habits">${H.length-5} more</button>`:'')||'<p>No habits yet.</p><div class="ex"><button class="chip" data-a="nav:habits">Add a habit</button></div>');
 const run=get('tm');$('#fn').textContent=fmin(t)+' min today';patch($('#fo'),run?`<button data-a="nav:focus"><span>${esc(run.ti||'Focus time')}</span><span class="n" id="mini" style="color:var(--time)">${left()}</span></button><button data-a="nav:focus">Open timer ${ic(I.play)}</button>`:[25,50,90].map(m=>`<button data-a="fgo:${m}" aria-label="Start ${m} minutes">${m} min ${ic(I.play)}</button>`).join(''));
 const from=0,D=Array.from({length:14},(_,i)=>add(t,i+from)),k=D.indexOf(sel);
 if(!$('#strip i'))$('#strip').innerHTML='<i></i>'+D.map(()=>'<button></button>').join('');
 $$('#strip button').forEach((b,i)=>{const d=D[i],c=tasks(d).length,x=dt(d);b.dataset.a='day:'+d;b.setAttribute('aria-pressed',d===sel);patch(b,`<span>${i?sd(d)+(x.getDate()===1?', '+MN[x.getMonth()].slice(0,3):''):'Today'}</span><b class="n">${x.getDate()}</b><span class="dots" aria-label="${c} planned">${'<u></u>'.repeat(Math.min(4,c))}${c>4?`&nbsp;+${c-4}`:''}</span>`)});
 this.hl(k);just='';lo();const w=rvWeek();$('#rvb').hidden=!w;if(w){$('#rvb').dataset.a='review:'+w;$('#rvb').innerHTML='Review your week '+ic(I.r)}},
 hl(k=0){const b=$$('#strip button')[Math.max(0,k)],i=$('#strip i');if(!b)return;i.style.width=b.offsetWidth+'px';i.style.opacity=k<0?0:1;i.style.transform=`translateX(${b.offsetLeft-6}px)`},
 water(){const g=set().goal,u=un(),w=sum(water()),full=w>=g-1;patch($('#wa'),`<span class="big">${wf(w)}<small> of ${wf(g)} ${u.n}</small></span>`);$('#wg').textContent=full?'Target reached':`${wf(g-w)} ${u.n} to go`;$('#cup').setAttribute('aria-label',`Glass of water, ${wf(w)} of ${wf(g)} ${u.n}`);patch($('#wb'),u.b.map(n=>`<button class="chip n" data-a="w:${n}" data-f="w:${n}" aria-label="Add ${n} ${u.n}">+${n}</button>`).join(''));cup.set(full?1:w/g)}};
let draft='';
const items=()=>parse(draft,sel).map((r,i)=>{const o=ov[i],src=r.d+'|'+r.m+'|'+r.g+(r.rep?repL(r.rep,r.end):'');if(o&&o.src!==src)delete ov[i];return ov[i]?{...r,...ov[i],src}:{...r,src}});
let shown=0;
function chips(){const el=$('#pv');if(!el)return;lo();if(added){el._h='';el.innerHTML=`<p class="ln">Added ${added.n} thing${added.n===1?'':'s'}. <button class="lk" data-a="unadd">Undo</button></p>`;shown=0;return}
 if(!draft.trim()){ov=[];shown=0;return patch(el,'')}
 const L=items();let hint=false;patch(el,L.map((r,i)=>{const q=r.g&&!hint;if(r.g)hint=true;return`<div class="pr ${i>=shown?'drop':''}"><b>${esc(r.ti)}</b><button class="chip" data-a="pd:${i}" data-f="pd:${i}">${r.rep?ic(I.rep,'class="ri"')+repL(r.rep,r.end)+(first(r.rep,today())===r.d?'':` <span class="dim">from ${dayName(r.d)}</span>`):dayName(r.d)}</button><button class="chip n" data-a="pt:${i}" data-f="pt:${i}">${r.m==null?'Add time':tm(r.m)+(r.g?'?':'')+(q?' <span class="dim">tap to change</span>':'')}${r.len?` <span class="dim">${ln(r.len)}</span>`:''}</button></div>`}).join(''));shown=L.length}
function commit(){const L=items(),bar=$('#bar');if(!L.length){bar.classList.remove('no');void bar.offsetWidth;bar.classList.add('no');return $('#say').focus()}
 stopMic();const keys=[],ids=L.map((r,i)=>{if(r.rep){const k='r_'+uid()+i;put(k,{k:'r',ti:r.ti,m:r.m,len:r.len,d:r.d,rep:r.rep,end:r.end||null,c:Date.now()+i});keys.push(k);return oid(k,r.d)}const id='t_'+uid()+i;put(id,{k:'t',ti:r.ti,d:r.d,m:r.m,len:r.len,done:0,c:Date.now()+i});keys.push(id);return id});
 draft='';$('#say').value='';ov=[];const ad=added={n:L.length,ids:keys};if(lefts().length)setTimeout(()=>{if(added===ad){added=null;chips()}},7000);chips();V.today.draw();if(innerWidth>760)$('#say').focus();fly(L,ids)}

/* what was left undone: asked about once a day, under the sentence bar */
const LK=KEY+'.later',later=()=>{try{return localStorage.getItem(LK)===today()}catch{return false}};
const lefts=()=>all('t').filter(x=>x.d<today()&&!x.done&&!x.r&&!x.s).sort((a,b)=>b.d.localeCompare(a.d)||(a.m??1e4)-(b.m??1e4));
function lo(){const e=$('#lo');if(!e)return;const L=draft.trim()||added||later()?[]:lefts(),v=L.length>0;$('#pv').style.display=v?'none':'';e.hidden=!v;
 patch(e,v?`<div class="hd"><h2>Left from before</h2><div><button class="chip" data-a="lall">${L.length>1?'Move all':'Move'}<span>to today</span></button><button class="lk" data-a="lno">Not now</button></div></div><div class="ll">${L.map(x=>`<div class="r" data-id="${x.id}">${ck(0,x.ti,'tck:'+x.id)}<span class="t"><span class="tx">${esc(x.ti)}</span><small>${dayName(x.d)}</small></span>${L.length>1?`<button class="chip" data-a="lt:${x.id}" aria-label="Move ${esc(x.ti)} to today">Today</button>`:''}<button class="ib" data-a="lp:${x.id}" aria-label="Pick another day for ${esc(x.ti)}">${ic(I.week)}</button><button class="ib" data-a="lx:${x.id}" aria-label="Delete ${esc(x.ti)}">${ic(I.del)}</button></div>`).join('')}</div>`:'')}
function move(ids,d){const T=today(),L=ids.map(get),src=ids.map(i=>$(`#lo [data-id="${i}"]`)?.getBoundingClientRect()),u=back(ids,()=>ids.forEach((i,j)=>upd(i,{d,m:d===T&&L[j].m!=null&&L[j].m<=nowM()?null:L[j].m})));
 if(d===T)sel=T;closePop();V.today.draw();fly(L.map(x=>({ti:x.ti,d})),ids,src);toast(`${ids.length>1?ids.length+' tasks moved':'Moved'} to ${d===T?'today':d===add(T,1)?'tomorrow':dayName(d)}.`,u)}

/* the falling pills */
const lensCache={};
function lens2(w,h){const k=w+'x'+h;if(lensCache[k])return lensCache[k];const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h),R=h/2,B=13;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const cx=Math.max(R,Math.min(w-R,i)),dx=i-cx,dy=j-R,l=Math.hypot(dx,dy)||1,e=Math.max(0,1-(R-l)/B),s=e*e*120,o=(j*w+i)*4;im.data[o]=128-dx/l*s;im.data[o+1]=128-dy/l*s;im.data[o+2]=0;im.data[o+3]=255}
 x.putImageData(im,0,0);const id='lens'+Object.keys(lensCache).length;$('#defs').insertAdjacentHTML('beforeend',`<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="30" xChannelSelector="R" yChannelSelector="G"/></filter>`);return lensCache[k]=id}
const chromium=!!window.chrome||/Chrom(e|ium)\//.test(navigator.userAgent);
function fly(L,ids,src){const box=$('#bar').getBoundingClientRect(),tl=$('#tl');let x=box.left+14;if(still)return;
 tl.classList.add('nt');ids.forEach((id,i)=>{const row=$(`.r[data-id="${id}"]`,tl);row?.classList.add('wait')});void tl.offsetHeight;$(`.r.wait`,tl)?.scrollIntoView({block:'nearest'});requestAnimationFrame(()=>tl.classList.remove('nt'));
 L.slice(0,12).forEach((r,i)=>{const row=$(`.r[data-id="${ids[i]}"]`,tl),cell=$(`#strip [data-a="day:${r.d}"]`),to=row||cell;if(!to)return;
  const e=document.createElement('div');e.className='fly';e.textContent=r.ti;document.body.append(e);const w=e.offsetWidth,h=e.offsetHeight;if(x+w>box.right-12)x=box.left+14+i*9;const f=src?.[i],x0=f?f.left+24:x,y0=f?f.top+f.height/2-h/2:box.top+box.height/2-h/2;x+=w+7;
  if(chromium)e.style.backdropFilter=`url(#${lens2(w,h)}) blur(1.2px) brightness(1.12)`;
  const q=to.getBoundingClientRect(),lb=$('#ct').getBoundingClientRect(),x1=row?q.left+24:q.left+q.width/2-w/2,y1=row?Math.min(lb.bottom-h,Math.max(lb.top,q.top+q.height/2-h/2)):q.top+q.height/2-h/2;
  const K=[],N=34,A=.3;for(let j=0;j<=N;j++){const p=j/N;let X=x0,Y=y0,s=1,o=1,sy=1;
   if(p<A){const a=p/A,b=1-Math.pow(1-a,3);s=.72+.28*b+Math.sin(a*Math.PI)*.05;o=Math.min(1,a*2.4)}
   else{const a=(p-A)/(1-A),y=a<.55?Math.pow(a/.55,2.1)*.6:1-Math.pow((1-a)/.45,2.3)*.4,xx=.5-Math.cos(Math.PI*Math.pow(a,1.25))/2,v=Math.sin(a*Math.PI);X=x0+(x1-x0)*xx;Y=y0+(y1-y0)*y;sy=1+v*.1;s=1-v*.045}
   K.push({offset:p,opacity:o,transform:`translate(${X}px,${Y}px) scale(${s},${s*sy})`})}
  const an=e.animate(K,{duration:860,delay:60+i*105,fill:'both',easing:'linear'});
  const land=()=>{(row?$(`.r[data-id="${ids[i]}"]`):null)?.classList.remove('wait');if(!row){cell.classList.remove('bump');void cell.offsetWidth;cell.classList.add('bump')}
   e.animate([{opacity:1,transform:`translate(${x1}px,${y1}px)`},{opacity:0,transform:`translate(${x1}px,${y1}px) scale(1.05,.7)`}],{duration:210,easing:'ease-out',fill:'forwards'}).finished.finally(()=>e.remove())};an.finished.then(land,land)});
 setTimeout(()=>$$('.r.wait').forEach(r=>r.classList.remove('wait')),1400+ids.length*110)}

/* water glass: a row of springs, a stream and bubbles */
let wraf=0;const stopWater=()=>{cancelAnimationFrame(wraf);wraf=0;cup.c=null};
const cup={c:null,level:0,goal:0,white:0,N:44,y:new Float32Array(44),v:new Float32Array(44),b:[],pour:0,tip:0,tail:0,
 start(){this.c=$('#cup')?.getContext('2d');this.pour=this.tip=this.tail=0;this.b=[];this.y.fill(0);this.v.fill(0);this.paint()},
 set(g){if(!this.c||Math.abs(g-this.goal)<1e-4)return;const up=g>this.goal;this.goal=g;if(still){this.level=g;this.white=g>=1?1:0;return this.paint()}if(up){if(!this.pour){this.tip=0;this.tail=0}this.pour=1}else for(let i=0;i<this.N;i++)this.v[i]+=Math.sin(i/this.N*6)*.9;this.run()},
 run(){if(wraf)return;let last=performance.now(),acc=0;const f=t=>{acc+=Math.min(50,t-last);last=t;while(acc>=16.6){this.step();acc-=16.6}this.paint();wraf=this.live()?requestAnimationFrame(f):0};wraf=requestAnimationFrame(f)},
 live(){let e=0;for(let i=0;i<this.N;i++)e+=Math.abs(this.y[i])+Math.abs(this.v[i]);return this.c&&(this.pour||e>.35||this.b.length||Math.abs(this.white-(this.goal>=1?1:0))>.01||Math.abs(this.goal-this.level)>.001)},
 step(){const{N,y,v}=this,m=26;if(this.pour){this.tip=Math.min(1,this.tip+.11);const hit=this.tip>=1;
   if(hit){const d=this.goal-this.level;this.level+=Math.max(.0016,Math.min(.0075,d*.045));if(this.level>=this.goal){this.level=this.goal;this.tail+=.09;if(this.tail>=1)this.pour=0}
    if(this.tail<.5){for(let k=-3;k<=3;k++)v[m+k]+=(1-Math.abs(k)/4)*(.3+Math.random()*.2);if(Math.random()<.3&&this.b.length<15)this.b.push({x:(Math.random()-.5)*13,y:9,r:1.3+Math.random()*2.5,vy:1.1+Math.random()*1.1,vx:(Math.random()-.5)*.5,l:1})}}}
  else if(this.level>this.goal)this.level+=Math.min(-.002,(this.goal-this.level)*.08),this.level<this.goal&&(this.level=this.goal);
  for(let i=0;i<N;i++){v[i]+=-.021*y[i];v[i]*=.955;y[i]+=v[i]}
  for(let p=0;p<3;p++)for(let i=0;i<N;i++){const l=y[Math.max(0,i-1)],r=y[Math.min(N-1,i+1)];v[i]+=(l+r-2*y[i])*.06}
  const a=y.reduce((s,q)=>s+q,0)/N;for(let i=0;i<N;i++)y[i]-=a;
  this.white+=((this.goal>=1&&this.level>.9?1:0)-this.white)*.028;
  this.b=this.b.filter(b=>{b.vy-=.045;b.y+=b.vy;b.x+=b.vx;b.l-=.009;return b.y>3&&b.l>0})},
 paint(){const c=this.c;if(!c)return;const{N,y}=this;const z=352/146;c.setTransform(z,0,0,z,0,0);c.clearRect(0,0,146,218);
  const T=34,B=206,cx=73,tw=55,bw=41,W=q=>bw+(tw-bw)*(B-q)/(B-T),ib=B-13,top=ib-(ib-T-12)*this.level,mix=(a,b,t)=>`rgb(${a.map((q,i)=>Math.round(q+(b[i]-q)*t))})`,w=this.white;
  c.lineCap=c.lineJoin='round';
  const body=new Path2D();body.moveTo(cx-tw,T);body.lineTo(cx-bw,B-9);body.quadraticCurveTo(cx-bw+1,B,cx-bw+10,B);body.lineTo(cx+bw-10,B);body.quadraticCurveTo(cx+bw-1,B,cx+bw,B-9);body.lineTo(cx+tw,T);
  const g0=c.createLinearGradient(cx-tw,0,cx+tw,0);g0.addColorStop(0,'rgba(220,230,255,.13)');g0.addColorStop(.2,'rgba(220,230,255,.02)');g0.addColorStop(.85,'rgba(220,230,255,.02)');g0.addColorStop(1,'rgba(220,230,255,.12)');c.fillStyle=g0;c.fill(body);
  if(this.level>.004){const wl=W(top)-3.5,X=i=>cx-wl+2*wl*i/(N-1),surf=(p,k,o,rev)=>{for(let j=0;j<N;j++){const i=rev?N-1-j:j,u=i/(N-1)*2-1;p.lineTo(X(i),top+y[i]*k+o*(1-u*u))}};
   const p=new Path2D();p.moveTo(X(0),top+y[0]);surf(p,1,3.2);p.lineTo(cx+W(ib)-3.5,ib-6);p.quadraticCurveTo(cx+W(ib)-4,ib,cx+W(ib)-11,ib);p.lineTo(cx-W(ib)+11,ib);p.quadraticCurveTo(cx-W(ib)+4,ib,cx-W(ib)+3.5,ib-6);p.closePath();
   const g=c.createLinearGradient(0,top,0,ib);g.addColorStop(0,mix([150,190,232],[126,172,226],w));g.addColorStop(.45,mix([96,144,216],[186,204,234],w));g.addColorStop(1,mix([62,112,212],[246,248,254],w));c.globalAlpha=.94;c.fillStyle=g;c.fill(p);c.globalAlpha=1;
   const bk=new Path2D();surf(bk,1,3.2);surf(bk,-.35,-4.2,true);bk.closePath();c.fillStyle='rgba(206,224,250,.5)';c.fill(bk);
   const s=new Path2D();surf(s,1,3.2);c.strokeStyle='#f4f8ff';c.lineWidth=1.9;c.stroke(s);
   c.save();c.clip(p);const hl=c.createLinearGradient(cx-tw,0,cx-tw+34,0);hl.addColorStop(.1,'rgba(255,255,255,0)');hl.addColorStop(.42,'rgba(255,255,255,.42)');hl.addColorStop(.62,'rgba(255,255,255,.05)');c.fillStyle=hl;c.fillRect(0,top,146,200);
   for(const b of this.b){c.globalAlpha=Math.min(1,b.l*1.4);c.beginPath();c.arc(cx+14+b.x,top+b.y,b.r,0,7);c.fillStyle='rgba(235,244,255,.22)';c.fill();c.strokeStyle='rgba(240,247,255,.95)';c.lineWidth=1.1;c.stroke()}c.restore();c.globalAlpha=1}
  if(this.pour){const x=cx+14,y1=top+y[26]+2,a=4+(y1-4)*this.tail,b=4+(y1-4)*this.tip,s=c.createLinearGradient(x-2.5,0,x+2.5,0);s.addColorStop(0,'rgba(150,184,232,.75)');s.addColorStop(.45,'#fff');s.addColorStop(1,'rgba(140,176,230,.7)');c.strokeStyle=s;c.lineWidth=4;c.beginPath();c.moveTo(x,a);c.lineTo(x+.01,Math.max(a+.1,b));c.stroke();if(this.tip>=1){c.strokeStyle='rgba(240,247,255,.75)';c.lineWidth=1;c.beginPath();c.ellipse(x,y1,8,2.2,0,0,7);c.stroke()}}
  c.strokeStyle='rgba(232,239,255,.55)';c.lineWidth=1.1;for(let i=0;i<5;i++){const q=T+22+i*24,l=i%2?6:11;c.beginPath();c.moveTo(cx+W(q)-5,q);c.lineTo(cx+W(q)-5-l,q);c.stroke()}
  c.strokeStyle='rgba(222,232,255,.45)';c.lineWidth=1.4;c.beginPath();c.moveTo(cx-W(ib)+4,ib+.5);c.lineTo(cx+W(ib)-4,ib+.5);c.stroke();
  c.strokeStyle='rgba(236,242,255,.95)';c.lineWidth=1.9;c.stroke(body);c.lineWidth=1.5;c.beginPath();c.ellipse(cx,T,tw,4.6,0,0,7);c.stroke()}};

/* week */
const hol=d=>d.slice(5)==='01-01'?"New Year's Day":'';
const wk0=d=>add(d,-((dt(d).getDay()+(set().sun?0:6))%7));
const wid=a=>'w_'+mon(add(a,1)),wp=a=>get(wid(a))?.p||[];
const some=(a,b)=>all('t').some(x=>x.d>=a&&x.d<=b)||all('f').some(x=>x.d>=a&&x.d<=b)||all('h').some(h=>Object.keys(h.log||{}).some(d=>d>=a&&d<=b))||all('r').some(o=>o.d<=b);
/* the review is offered on the last day of the week and the day after, until the next week's three things are written */
const rvWeek=()=>{const t=today(),a=wk0(t),w=t===add(a,6)?a:t===a&&!isSample()?add(a,-7):null;return w&&!wp(add(w,7)).some(x=>x?.t)&&some(w,add(w,6))?w:null};
const hrs=m=>m?ln(m):'0 min';
function review(a){const t=today(),D=Array.from({length:7},(_,i)=>add(a,i)),b=D[6],T=D.map(d=>{const L=tasks(d);return[L.filter(x=>x.done).length,L.length]}),tot=T.reduce((x,y)=>[x[0]+y[0],x[1]+y[1]],[0,0]),mx=Math.max(1,...T.map(x=>x[1]));
 const pa=add(a,-7),pv=D.map((_,i)=>tasks(add(pa,i))),pd=sum(pv.map(L=>L.filter(x=>x.done).length)),df=tot[0]-pd,cmp=sum(pv.map(L=>L.length))?(df?`${Math.abs(df)} ${df>0?'more':'fewer'} than the week before`:'Same as the week before'):'';
 const G=set().goal,W=D.map(d=>sum(water(d))),hit=W.filter(w=>w>=G-1).length,F=D.map(fmin),fm=Math.max(1,...F),u=un();
 const row=(n,l,l2,c)=>`<div class="mr"><div><b>${n}</b><span>${l}</span>${l2?`<span class="dim">${l2}</span>`:''}</div><div class="d7">${c.map((x,i)=>`<div class="${D[i]>t?'fu':''}" title="${sd(D[i])} ${md(D[i])}: ${x[1]}">${x[0]}</div>`).join('')}</div></div>`;
 const bar=(h,f)=>`<i class="br" style="height:${Math.max(h?6:2,Math.round(h*46))}px"><i style="height:${Math.round(f*100)}%"></i></i>`;
 const N=wp(add(a,7)),C=wp(a).map((x,i)=>[x,i]).filter(x=>x[0]?.t),nk=wid(add(a,7)).slice(2);
 return`<div class="sp rv"><section class="g p"><div class="mr hh7"><div></div><div class="d7">${D.map(d=>`<div class="${d===t?'now':''}">${sd(d)}<b class="n">${dt(d).getDate()}</b></div>`).join('')}</div></div>
 ${row('Tasks',tot[1]?`${tot[0]} of ${tot[1]} done`:'Nothing planned',cmp,T.map(([x,y])=>[bar(y/mx,y?x/y:0)+`<small class="n">${y?x+'/'+y:'–'}</small>`,`${x} of ${y} tasks done`]))}
 ${row('Water',`${wf(sum(W))} ${u.n}`,`Target reached on ${days(hit)}`,W.map(w=>{const p=Math.min(1,w/G),h=34*p;return[`<svg class="gl" viewBox="0 0 30 40" aria-hidden="true"><path d="M${6-3*p} ${37-h}H${24+3*p}L24 37H6z" fill="${w>=G-1?'#f3f6ff':'#7fa8ea'}" stroke="none"/><path d="M2.5 2L5.5 36a2 2 0 002 2h15a2 2 0 002-2L27.5 2"/></svg><small class="n">${w?wf(w):'–'}</small>`,`${wf(w)} of ${wf(G)} ${u.n}`]}))}
 ${row('Focus',hrs(sum(F)),'',F.map(f=>[bar(f/fm,1)+`<small class="n">${f||'–'}</small>`,`${f} minutes of focus`]))}
 ${habits().map(h=>{const L=D.map(d=>!!h.log?.[d]);return row(esc(h.ti),days(L.filter(Boolean).length),'',L.map(x=>[`<i class="hd7 ${x?'on':''}">${x?ic(I.ck):''}</i>`,x?'done':'not done']))}).join('')}</section>
 <section class="g p">${C.length?`<h2>What you chose for this week</h2><div style="margin:6px 0 22px">${C.map(([x,i])=>pick3(a,x,i)).join('')}</div>`:''}<h2>${a===wk0(t)?'Three things for next week':`Three things for ${md(add(a,7))} – ${md(add(a,13))}`}</h2><p class="dim" style="font-size:14px;margin:4px 0 12px">They’ll stay at the top of that week.</p><div class="t3">${[0,1,2].map(i=>`<label><span class="n">${i+1}</span><input class="fi" aria-label="Thing ${i+1}" autocomplete="off" enterkeyhint="done" data-c="wp:${nk}_${i}" value="${esc(N[i]?.t||'')}" placeholder="${['Most important','Next','One more'][i]}"></label>`).join('')}</div></section></div>`}
const pick3=(a,x,i)=>`<div class="r ${x.d?'dn':''} ${just===wid(a)+i?'just':''}">${ck(x.d,x.t,`wpt:${wid(a)}:${i}`)}<span class="t"><span class="tx">${esc(x.t)}</span></span></div>`;
const evB=(x,style='',sub='')=>`<div class="ev ${sub&&(x.len||0)<75?'sm':''} ${x.done?'dn':''} ${just===x.id?'just':''}" style="${style}" data-a="ted:${x.id}">${ck(x.done,x.ti,'tck:'+x.id)}<button class="t" data-a="ted:${x.id}" data-f="ted:${x.id}"><span class="tx">${esc(x.ti)}</span>${sub}</button></div>`;
V.week={mount(M){M.innerHTML=`<div class="pg"><div class="ph1"><h1 class="s" id="wt"></h1><button class="ib" data-a="wm:-1" aria-label="Earlier">${ic(I.l)}</button><button class="ib" data-a="wm:1" aria-label="Later">${ic(I.r)}</button><button class="chip" data-a="wm:0" id="wn"></button><div class="seg" style="margin-left:auto"><i></i>${['list','hours','month','review'].map(k=>`<button data-a="wmode:${k}">${k[0].toUpperCase()+k.slice(1)}</button>`).join('')}</div></div><div id="wc" style="display:contents"></div></div>`;this.sc=1;this.draw()},
 draw(){const t=today(),a=wk0(wkBase),D=Array.from({length:7},(_,i)=>add(a,i)),b=D[6],A=dt(a),Z=dt(b),mo=wkMode==='month',W=dt(wkBase);
 $('#wt').textContent=mo?`${MN[W.getMonth()]} ${W.getFullYear()}`:`${md(a)}${A.getFullYear()!==Z.getFullYear()&&Z.getFullYear()===new Date().getFullYear()?', '+A.getFullYear():''} – ${A.getMonth()===Z.getMonth()?Z.getDate():md(b)}, ${Z.getFullYear()}`;
 const w=$('#wn');w.textContent=mo?'This month':'This week';w.disabled=mo?wkBase.slice(0,7)===t.slice(0,7):a===wk0(t);w.style.opacity=w.disabled?.4:1;
 $$('#main .seg button').forEach((x,i)=>{const on=x.dataset.a==='wmode:'+wkMode;x.setAttribute('aria-pressed',on);if(on){const g=$('#main .seg i');g.style.width=x.offsetWidth+'px';g.style.transform=`translateX(${x.offsetLeft-3}px)`}});
 $('.pg').classList.toggle('fix',wkMode==='hours');const c=$('#wc'),old=$('.wk',c),C3=wp(a).map((x,i)=>x?.t?pick3(a,x,i):'').join(''),top3=C3?`<div class="k3 g">${C3}</div>`:'',pos=old&&wkMode==='hours'?[old.scrollLeft,old.scrollTop]:null;
 if(wkMode==='review')c.innerHTML=review(a);
 else if(wkMode==='list')c.innerHTML=top3+`<div class="g li">${D.map(d=>{const L=tasks(d);return`<section class="${d===t?'now':''}"><h3>${sd(d)} ${dt(d).getDate()}</h3><div>${hol(d)?`<p class="dim" style="font-size:14px">${hol(d)}</p>`:''}${L.map(x=>`<div class="r ${x.done?'dn':''} ${just===x.id?'just':''}">${ck(x.done,x.ti,'tck:'+x.id)}<button class="t" data-a="ted:${x.id}"><span class="tx">${esc(x.ti)}</span>${rI(x)}</button><time class="n">${tm(x.m)}${x.len?' · '+ln(x.len):''}</time></div>`).join('')}<button class="pl" style="padding:0 10px" data-a="tnew:${d}:" aria-label="Add to ${sd(d)} ${md(d)}">${ic(I.plus,'style="width:16px"')}</button></div></section>`}).join('')}</div>`;
 else if(mo){const f=wk0(wkBase.slice(0,8)+'01'),n=Math.ceil((Math.round((dt(iso(new Date(W.getFullYear(),W.getMonth()+1,0)))-dt(f))/864e5)+1)/7)*7;c.innerHTML=`<div class="g mo">${D.map(d=>`<span>${sd(d)}</span>`).join('')}${Array.from({length:n},(_,i)=>{const d=add(f,i),L=tasks(d);return`<button data-a="mday:${d}" class="${d===t?'now':''} ${d.slice(0,7)!==wkBase.slice(0,7)?'o':''}" aria-label="${md(d)}, ${L.length} planned"><b class="n">${dt(d).getDate()}</b>${L.slice(0,2).map(x=>`<em>${esc(x.ti)}</em>`).join('')}${L.length?`<span class="dots">${'<u></u>'.repeat(Math.min(4,L.length))}${L.length>4?`<s>&nbsp;+${L.length-4}</s>`:''}</span>`:''}</button>`}).join('')}</div>`}
 else{const H=48,lay=d=>{const L=tasks(d).filter(x=>x.m!=null),E=[];let g=[],end=-1;const fl=()=>{const n=Math.max(1,...g.map(e=>e.c+1));g.forEach(e=>e.n=n);g=[]};
   for(const x of L){const s=x.m,e=s+Math.max(x.len||0,55);if(s>=end)fl();const used=g.filter(q=>q.e>s).map(q=>q.c);let k=0;while(used.includes(k))k++;const o={x,s,e,c:k};g.push(o);E.push(o);end=Math.max(end,e)}fl();
   return E.map(o=>evB(o.x,`top:${o.s*H/60+1}px;height:${(o.e-o.s)*H/60-3}px;left:calc(${o.c/o.n*100}% + 3px);width:calc(${100/o.n}% - 6px)`,`<small class="n">${tm(o.s)}${rI(o.x)}</small>${o.x.len?`<small>${ln(o.x.len)}</small>`:''}`)).join('')};
  c.innerHTML=top3+`<div class="wk g" tabindex="0" aria-label="Week by hour"><div class="gr"><div class="co a"></div>${D.map(d=>`<div class="dh ${d===t?'now':''}">${sd(d)} <b class="n">${dt(d).getDate()}</b><small>${hol(d)}</small></div>`).join('')}<div class="co b">Any time</div>${D.map(d=>`<div class="an">${tasks(d).filter(x=>x.m==null).map(x=>evB(x)).join('')}<button class="pl" style="display:grid;place-items:center" data-a="tnew:${d}:" aria-label="Add to ${sd(d)} ${md(d)}">${ic(I.plus,'style="width:14px"')}</button></div>`).join('')}
  <div class="hr" style="height:${H*24}px">${Array.from({length:23},(_,i)=>`<span class="n" style="top:${(i+1)*H}px">${set().c24?p2(i+1)+':00':((i+1)%12||12)+(i<11?' AM':' PM')}</span>`).join('')}</div>${D.map(d=>`<div class="dc" data-a="slot:${d}">${lay(d)}${d===t?`<div class="nl" style="top:${nowM()*H/60}px"></div>`:''}</div>`).join('')}</div></div>`;
  const s=$('.wk',c);if(pos){s.scrollLeft=pos[0];s.scrollTop=pos[1]}else if(this.sc){s.scrollTop=H*8-14;const n=nowM()*H/60,ix=D.indexOf(t);if(ix>=0){if(ix>2)s.scrollLeft=(ix-1)*104;if(n>H*8+s.clientHeight-260)setTimeout(()=>s.isConnected&&s.scrollTo({top:n-s.clientHeight+250,behavior:still?'auto':'smooth'}),650)}}}
 this.sc=0;just=''}};
function editTask(a,id,neu){const x=get(id)||neu,rid=!neu&&x.r&&get(x.r)?x.r:null,d0=rid?id.slice(-10):x.d;let n={...x},all1=false;const key=o=>[o.ti.trim(),o.d,o.m,o.len].join('|');let was=key(x);
 const save=()=>{if(!n.ti.trim()||(key(n)===was&&!neu))return;was=key(n);const o={ti:n.ti.trim(),m:n.m,len:n.len};
  if(all1){upd(rid,o);own(rid,today()).filter(k=>S[k].k==='t').forEach(k=>upd(k,o));if(S[id]&&!S[id].del)upd(id,o)}else if(neu&&n.rep)put('r_'+uid(),{k:'r',...o,d:first(n.rep,n.d),rep:n.rep,end:null,c:Date.now()});else{const{rep,...z}=n;put(id,{...z,...o})}refresh()};
 const repeat=v=>{const rep=v&&repOf(v,rid?d0:n.d);if(neu){n.rep=rep||null;return}if(v==='cur'||(!v&&!rid))return;const nid='r_'+uid(),base=rid?d0:n.d,o={k:'r',ti:n.ti.trim()||x.ti,m:n.m,len:n.len,rep,d:rep&&first(rep,x.done?add(base,1):base),end:null,c:Date.now()};
  const u=back(rid?[rid,nid,...own(rid,d0)]:[id,nid],()=>{if(!rid){if(!x.done)del(id)}else stopRule(rid,rep?d0:add(d0,1));if(rep)put(nid,o)});closePop();refresh();toast(rep?repL(rep)+'.':'No longer repeats.',u)};
 const sel5=()=>repOpts(rid?get(rid).rep:n.rep,rid?d0:n.d);
 pop(a,`${rid?`<div class="seg sc" role="group" aria-label="What to change"><button data-p="sc" aria-pressed="true">Only ${md(d0)}</button><button data-p="sc" data-v="1" aria-pressed="false">Every time</button></div>`:''}<label for="e1">What</label><input class="fi" id="e1" data-z value="${esc(x.ti)}" placeholder="Something to do"><div class="two"><div class="one"><label for="e2">Day</label><input class="fi" type="date" id="e2" value="${x.d}"></div><div><label for="e3">Time</label><input class="fi" type="time" id="e3" value="${hm(x.m)}"></div>${rid?`<div class="evy"><label for="e4b">Length</label><select class="fi" id="e4b">${lens(x.len)}</select></div>`:''}</div><div class="one"><label for="e4">Length</label><select class="fi" id="e4">${lens(x.len)}</select></div><div class="${rid?'evy':''}"><label for="e5">Repeat</label><select class="fi" id="e5">${sel5()}</select></div><div class="ft">${neu?'<span></span>':rid?`<button class="del one" data-p="skip">${ic(I.x)}Skip this day</button><button class="del evy" data-p="stop">${ic(I.del)}Stop repeating</button>`:`<button class="del" data-p="rm">${ic(I.del)}Delete</button>`}<button class="wh" data-p="done">Done</button></div>`,
 {change(e,el){if(e?.id==='e5')return repeat(e.value);const L=$(e?.id==='e4b'||(!e&&all1)?'#e4b':'#e4',el);n={...n,ti:$('#e1',el).value,d:$('#e2',el).value||n.d,m:unhm($('#e3',el).value),len:+L.value||null};if(e?.id==='e2'&&!rid)$('#e5',el).innerHTML=sel5();if(!neu)save()},
  sc(b,el){all1=!!b.dataset.v;el.classList.toggle('all1',all1);$$('.sc button',el).forEach(q=>q.setAttribute('aria-pressed',q===b));const v=(all1?get(rid):get(id))||n;n={...n,ti:v.ti,m:v.m,len:v.len};was=key(n);$('#e1',el).value=n.ti;$('#e3',el).value=hm(n.m);$('#e4',el).value=$('#e4b',el).value=n.len||''},
  done(){const el=P?.el;if(el)this.change(null,el);if(neu)save();closePop()},rm(){const u=back([id],()=>del(id));closePop();refresh();toast('Deleted.',u)},
  skip(){const u=back([id],()=>put(id,{k:'x',d:d0}));closePop();refresh();toast('Skipped this day.',u)},stop(){const u=back([rid,...own(rid,d0)],()=>stopRule(rid,d0));closePop();refresh();toast('Stopped repeating.',u)}})}

/* goals */
const tYear=()=>{const d=new Date();return d.getMonth()===11?d.getFullYear()+1:d.getFullYear()};
const gprog=g=>{if(g.num){const h=g.hab&&get(g.hab),c=h?Object.keys(h.log||{}).filter(d=>d>=(g.c||'0')).length:g.cur||0;return[c,g.num,`${c} of ${g.num}${g.unit?' '+g.unit:''}`]}const s=g.st||[];return[s.filter(x=>x.d).length,s.length,s.length?`${s.filter(x=>x.d).length} of ${s.length} step${s.length===1?'':'s'}`:'No steps yet']};
V.goals={mount(M){M.innerHTML=`<div class="pg"><h1 class="s">What you want from ${tYear()}</h1><div class="sp"><section class="g p"><form class="row" id="gf"><label class="sr" for="gi">Add a goal</label><input class="fi" id="gi" placeholder="Add a goal, like: read 12 books" autocomplete="off"><button class="wh">Add goal</button></form><div id="gl"></div></section><section class="g p"><h2 style="margin-bottom:10px">${tYear()} by month</h2><div class="yr" id="gy"></div></section></div></div>`;
 $('#gf').onsubmit=e=>{e.preventDefault();let s=$('#gi').value.trim();if(!s)return;let by=12;s=s.replace(new RegExp(`\\s+by\\s+(${MO})\\b.*$`,'i'),(_,m)=>{by=MN.findIndex(x=>x.slice(0,3).toLowerCase()===m.slice(0,3).toLowerCase())+1;return''});const n=/\b(\d{1,6})\s+([a-z]+)/i.exec(s),id='g_'+uid();put(id,{k:'g',ti:s[0].toUpperCase()+s.slice(1),why:'',by,o:Date.now(),c:today(),st:[],cur:0,num:n?+n[1]:null,unit:n?n[2]:''});open=id;$('#gi').value='';this.draw()};this.draw()},
 draw(){const G=all('g').sort((a,b)=>a.o-b.o);
 patch($('#gl'),G.map(g=>{const[a,b,l]=gprog(g),op=g.id===open,pc=b?Math.min(100,a/b*100):0,i=g.id;return`<div class="go ${op?'op':''}"><button class="gt" data-a="gop:${i}" data-f="gop:${i}" aria-expanded="${op}"><b>${esc(g.ti)}</b><span class="n">${esc(l)} · by ${MN[g.by-1]}</span></button>${op||a?`<div class="pb"><i data-w="${i}" style="width:${pc}%"></i></div>`:''}${op?`<div class="gb"><input class="fi" aria-label="Goal" data-c="gti:${i}" data-f="gti" value="${esc(g.ti)}"><textarea class="fi" rows="2" aria-label="Why it matters" placeholder="Why it matters" data-c="gwhy:${i}">${esc(g.why)}</textarea>
 <div>${(g.st||[]).map((s,j)=>`<div class="r ${s.d?'dn':''} ${just===i+j?'just':''}">${ck(s.d,s.t,`gst:${i}:${j}`)}<span class="t"><span class="tx">${esc(s.t)}</span></span><button class="ib" data-a="gsx:${i}:${j}" aria-label="Remove ${esc(s.t)}">${ic(I.x)}</button></div>`).join('')}</div>
 <form class="row" data-s="gadd:${i}"><input class="fi" aria-label="Add a step" placeholder="Add a step" data-f="gadd"><button class="chip" style="min-height:42px">Add step</button></form>
 ${g.num&&!g.hab?`<div class="row"><span class="t" style="flex:1">Progress: ${esc(l)}</span><button class="chip" data-a="gn:${i}:-1" data-f="gn-" aria-label="One less">−1</button><button class="chip" data-a="gn:${i}:1" data-f="gn+" aria-label="One more">+1</button></div>`:''}
 <div class="two f"><div><label for="gn">Number to reach</label><input class="fi" id="gn" placeholder="100 workouts" data-c="gnum:${i}" value="${g.num?esc(g.num+' '+(g.unit||'')).trim():''}"></div><div><label for="gh">Count a habit</label><select class="fi" id="gh" data-c="ghab:${i}"><option value="">None</option>${habits().map(h=>`<option value="${h.id}"${g.hab===h.id?' selected':''}>${esc(h.ti)}</option>`).join('')}</select></div><div><label for="gm">Aim for</label><select class="fi" id="gm" data-c="gby:${i}">${MN.map((m,j)=>`<option value="${j+1}"${g.by===j+1?' selected':''}>${m}</option>`).join('')}</select></div></div>
 <div style="text-align:right"><button class="del" data-a="gdel:${i}">${ic(I.del)}Delete goal</button></div></div>`:'<div style="height:2px"></div>'}</div>`}).join('')||'<p style="padding:22px 4px 6px">Nothing here yet. Start with one thing you’d be glad to have done by December.</p>');
 for(const g of G){const el=$(`[data-w="${g.id}"]`),[a,b]=gprog(g),v=b?Math.min(100,a/b*100):0;if(el&&el.isConnected&&this.pw?.[g.id]!=null&&this.pw[g.id]!==v&&!still)el.animate([{width:this.pw[g.id]+'%'},{width:v+'%'}],{duration:600,easing:'cubic-bezier(.22,.8,.24,1)'});(this.pw??={})[g.id]=v}
 patch($('#gy'),MN.map((m,j)=>`<div><span class="dim">${m.slice(0,3)}</span><span>${G.filter(g=>g.by===j+1).map(g=>esc(g.ti)).join(', ')}</span></div>`).join(''));just=''}};

/* habits */
V.habits={mount(M){M.innerHTML=`<div class="pg"><h1 class="s">Habits</h1><section class="g p" style="max-width:980px"><form class="row" id="hf" style="margin-bottom:14px"><label class="sr" for="hi2">Add a habit</label><input class="fi" id="hi2" placeholder="Add a habit, like: read 20 pages" autocomplete="off"><button class="wh">Add habit</button></form><div id="ha"></div></section></div>`;
 $('#hf').onsubmit=e=>{e.preventDefault();const s=$('#hi2').value.trim();if(!s)return;put('h_'+uid(),{k:'h',ti:s[0].toUpperCase()+s.slice(1),o:Date.now(),log:{}});$('#hi2').value='';this.draw()};this.draw()},
 draw(){const t=today(),n=innerWidth<900?7:10,D=Array.from({length:n},(_,i)=>add(t,i-n+1));patch($('#ha'),habits().map(h=>`<div class="hb"><input class="fi" style="background:none;box-shadow:none;padding-left:0;font-weight:600" aria-label="Habit name" value="${esc(h.ti)}" data-c="hti:${h.id}"><div class="d">${D.map(d=>`<button class="${h.log?.[d]?'on':''} ${d===t?'t':''}" data-a="hlog:${h.id}:${d}" data-f="hl${h.id}${d}" aria-pressed="${!!h.log?.[d]}" aria-label="${esc(h.ti)}, ${sd(d)} ${md(d)}"><i></i>${sd(d)[0]}</button>`).join('')}</div><span class="n" style="text-align:right">${days(streak(h))}</span><button class="ib" data-a="hdel:${h.id}" aria-label="Delete ${esc(h.ti)}">${ic(I.x)}</button></div>`).join('')||'<p>No habits yet. Add one small thing you can do every day.</p>')}};

/* focus */
const fmin=d=>sum(all('f').filter(f=>f.d===d).map(f=>f.min));
const el=()=>{const t=get('tm');return t?t.el+(t.on?Date.now()-t.st:0):0};
const left=()=>{const t=get('tm'),s=Math.max(0,Math.ceil((t.dur-el())/1000));return p2(Math.floor(s/60))+':'+p2(s%60)};
let AC;const wake=()=>{try{AC??=new(window.AudioContext||window.webkitAudioContext)();AC.resume()}catch{}};
const chime=()=>{if(!AC||!set().snd)return;[523.25,659.25,783.99].forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+i*.32;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.13,t+.04);g.gain.exponentialRampToValueAtTime(.0001,t+2.2);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+2.3)})};
const startF=(min,ti)=>{wake();put('tm',{k:'tm',st:Date.now(),el:0,dur:min*6e4,on:1,ti:ti||''})};
function endF(save){const t=get('tm');if(!t)return;const m=Math.round(Math.min(el(),t.dur)/6e4);del('tm');if(save&&m>0){put('f_'+uid(),{k:'f',ti:t.ti||'Focus time',min:m,d:today(),c:Date.now()});toast(`${m} min saved`)}else if(save)toast('Less than a minute, so nothing was saved')}
const CR=2*Math.PI*46;
V.focus={mount(M){M.innerHTML=`<div class="pg"><h1 class="s">Focus</h1><div class="sp full"><section class="g fc" id="fc"></section><section class="g p" id="fs"></section></div></div>`;this.draw()},
 draw(){const t=get('tm'),s=set(),snd=`<button class="sw" role="switch" aria-checked="${!!s.snd}" data-a="set:snd" data-f="snd"><i></i>Soft sound when time is up</button>`;
 patch($('#fc'),t?`<div class="rg"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle id="arc" cx="50" cy="50" r="46" stroke-dasharray="${CR}" stroke-dashoffset="${CR*(1-Math.min(1,el()/t.dur))}"/></svg><div><b class="n" id="clk" role="timer">${left()}</b><span>${esc(t.ti||'Focus time')}</span></div></div><div class="a"><button class="wh" data-a="fpause" data-f="fp">${ic(t.on?I.pause:I.play,'style="width:16px"')}${t.on?'Pause':'Resume'}</button><button class="chip" style="min-height:42px" data-a="fend:1">${ic(I.ck)}Finish and save</button><button class="lk" style="text-decoration:none;font-weight:500;color:var(--dim)" data-a="fend:">Stop without saving</button></div>${snd}`
 :`<div class="rg"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/></svg><div><b class="n">${p2(fm.min)}:00</b><span>Ready when you are</span></div></div><div class="a">${[25,50,90].map(m=>`<button class="chip" style="min-height:42px;${fm.min===m?'background:rgba(190,206,255,.36)':''}" aria-pressed="${fm.min===m}" data-a="fmin:${m}" data-f="fm${m}">${m} min</button>`).join('')}</div><input class="fi" id="fti" style="max-width:300px;text-align:center" aria-label="What are you working on?" placeholder="What are you working on?" value="${esc(fm.ti)}"><button class="wh" data-a="fstart">${ic(I.play,'style="width:16px"')}Start</button>${snd}`);
 const L=all('f').sort((a,b)=>b.d.localeCompare(a.d)||(b.c||0)-(a.c||0));patch($('#fs'),`<h2>Time saved</h2><p class="big n" style="margin-top:8px">${fmin(today())} min</p><p class="dim" style="margin-bottom:14px;font-size:14px">today</p>${L.slice(0,14).map(f=>`<div class="sl"><span>${esc(f.ti)}</span><span class="dim n" style="font-size:14px">${f.min} min${f.d===today()?'':' · '+dayName(f.d).replace(/^\w+, /,'')}</span></div>`).join('')||'<p>Finished sessions show up here.</p>'}`)}};
setInterval(()=>{const t=get('tm');if(t?.on&&el()>=t.dur){chime();endF(1);V[view].draw()}else if(t){const c=$('#clk')||$('#mini');if(c)c.textContent=left();const a=$('#arc');if(a)a.style.strokeDashoffset=CR*(1-Math.min(1,el()/t.dur))}document.title=get('tm')?left()+' · focus':'2027 planner'},500);

/* journal */
V.journal={mount(M){M.innerHTML=`<div class="pg"><div class="ph1"><h1 class="s" id="jt"></h1><button class="ib" data-a="jg:-1" aria-label="Day before">${ic(I.l)}</button><button class="ib" data-a="jg:1" aria-label="Day after" id="jn">${ic(I.r)}</button></div><div class="sp full"><section class="g p" style="display:flex;flex-direction:column"><p class="dim" style="margin-bottom:8px">Something good, something hard, something for tomorrow.</p><textarea class="fi jr" id="jx" aria-label="Journal entry" placeholder="Write about your day"></textarea><p class="dim" id="jw" style="font-size:14px"></p></section><section class="g p" id="jl"></section></div></div>`;
 let T;const x=$('#jx');x.oninput=()=>{const d=jd,v=x.value;this.w();clearTimeout(T);this.save=()=>{v.trim()?put('j_'+d,{k:'j',d,tx:v}):get('j_'+d)&&del('j_'+d);this.save=null;this.list()};T=setTimeout(()=>this.save?.(),500)};x.onblur=()=>this.save?.();this.draw()},
 w(){const n=$('#jx').value.trim().split(/\s+/).filter(Boolean).length;$('#jw').textContent=n?`${n} word${n===1?'':'s'}, saved as you type`:'Saved as you type'},
 list(){patch($('#jl'),`<h2 style="margin-bottom:10px">Entries</h2>${all('j').sort((a,b)=>b.d.localeCompare(a.d)).map(j=>`<button class="je" data-a="jo:${j.d}"><b>${dayName(j.d)}</b><span>${esc(j.tx)}</span></button>`).join('')||'<p>Your days will collect here.</p>'}`)},
 draw(){$('#jt').textContent=jd===today()?'Today’s page':`${DN[dt(jd).getDay()]}, ${md(jd)}`;$('#jn').disabled=jd>=today();$('#jn').style.opacity=jd>=today()?.35:1;const v=get('j_'+jd)?.tx||'';if($('#jx').value!==v)$('#jx').value=v;this.w();this.list()}};

/* settings */
V.settings={mount(M){this.M=M;this.draw()},draw(){const s=set(),sw=(k,l)=>`<div class="l"><span>${l}</span><button class="sw" role="switch" aria-checked="${!!s[k]}" aria-label="${l}" data-a="set:${k}" data-f="set${k}"><i></i></button></div>`;
 this.M.innerHTML=`<div class="pg"><h1 class="s">Settings</h1><section class="g p f" style="max-width:640px"><h2>You</h2><div class="l"><label for="s1" style="margin:0;font-size:15px;color:inherit">Name in the greeting</label><input class="fi" id="s1" value="${esc(s.name)}" placeholder="Optional" data-c="sname"></div>
 <h2 style="margin-top:18px">Water</h2><div class="l"><label for="s2" style="margin:0;font-size:15px;color:inherit">Unit</label><select class="fi" id="s2" data-c="sunit">${[['L','Litres'],['ml','Millilitres'],['oz','Ounces']].map(([k,l])=>`<option value="${k}"${s.wu===k?' selected':''}>${l}</option>`).join('')}</select></div><div class="l"><label for="s3" style="margin:0;font-size:15px;color:inherit">Daily target (${un().n})</label><input class="fi" id="s3" type="number" step="${un().st}" min="${un().st}" inputmode="decimal" value="${wf(s.goal)}" data-c="starget"></div>
 <h2 style="margin-top:18px">Calendar and look</h2>${sw('c24','24-hour clock')}${sw('sun','Week starts on Sunday')}${sw('snow','Falling snow')}${sw('snd','Soft sound when focus time is up')}
 <h2 style="margin-top:18px">Your data</h2><p class="dim" style="font-size:14px;margin:4px 0 10px">${col?'Saved privately to your account and in this browser.':'Saved in this browser. Copy a backup now and then.'}</p><div class="row" style="flex-wrap:wrap"><button class="chip" style="min-height:42px" data-a="bcopy">Copy backup</button><button class="chip" style="min-height:42px" data-a="bload">Restore backup</button><button class="del" data-a="wipe">${ic(I.del)}Erase everything</button></div></section></div>`}};

/* clicks */
const A={
 nav:k=>go(k),day:d=>{sel=d;V.today.draw();if(draft)chips()},ex:(...a)=>{draft=a.join(':');$('#say').value=draft;added=null;shown=0;chips();$('#say').focus()},
 fresh(b){const o={...S};dropSample();refresh();toast('Sample data removed.',()=>{for(const k in o)if(o[k].s&&!S[k])S[k]=o[k];local()})},
 unadd(){added.ids.forEach(k=>{own(k).forEach(del);del(k)});added=null;$$('.fly').forEach(e=>e.remove());chips();V.today.draw()},
 tck(id){const n=!get(id).done;upd(id,{done:n?1:0});just=n?id:'';refresh()},hck(id){const h=get(id),l={...h.log},t=today();l[t]?delete l[t]:l[t]=1;upd(id,{log:l});just=l[t]?id:'';refresh()},
 ted(id,_,b){editTask(b,id)},tnew(d,m,b){editTask(b,'t_'+uid(),{k:'t',ti:'',d,m:m?+m:null,len:null,done:0,c:Date.now()})},
 slot(d,_,b,e){const y=e.clientY-b.getBoundingClientRect().top,m=Math.max(0,Math.min(1410,Math.floor(y/24)*30));editTask({getBoundingClientRect:()=>({left:e.clientX,right:e.clientX,top:e.clientY,bottom:e.clientY,width:0,height:0})},'t_'+uid(),{k:'t',ti:'',d,m,len:null,done:0,c:Date.now()})},
 lt(id){move([id],today())},lall(){move(lefts().map(x=>x.id),today())},lno(){try{localStorage.setItem(LK,today())}catch{}lo()},lx(id){const u=back([id],()=>del(id));refresh();toast('Deleted.',u)},
 lp(id,_,b){const t=today();pop(b,`<div class="o">${[1,2,3,4,5,6].map(n=>add(t,n)).map(d=>`<button data-p="d" data-d="${d}"><span>${dayName(d)}</span><span class="dim">${md(d)}</span></button>`).join('')}</div><label for="q1">Another day</label><input class="fi" type="date" id="q1" min="${t}">`,{d:x=>move([id],x.dataset.d),change:x=>x.value>=t&&move([id],x.value)})},
 review(a){wkBase=a;wkMode='review';go('week')},wpt(id,i){const p=get(id).p.map((x,j)=>j==i?{...x,d:x.d?0:1}:x);upd(id,{p});just=p[i].d?id+i:'';refresh()},
 pd(i,_,b){const r=items()[i],t=today(),pick=d=>{const rep=r.rep&&anchor(r.rep,d);ov[i]={...ov[i],rep,d:rep?first(rep,d):d,src:r.src};closePop();chips()};pop(b,`<div class="o">${[0,1,2,3,4,5,6].map(n=>add(t,n)).map(d=>`<button data-p="d" data-d="${d}" aria-pressed="${d===r.d}"><span>${dayName(d)}</span><span class="dim">${md(d)}</span></button>`).join('')}</div><div class="two"><div><label for="q1">Another day</label><input class="fi" type="date" id="q1" value="${r.d}"></div><div><label for="q9">Repeat</label><select class="fi" id="q9">${repOpts(r.rep,r.d)}</select></div></div>`,{d:x=>pick(x.dataset.d),change(x){if(x.id!=='q9')return x.value&&pick(x.value);if(x.value==='cur')return;const rep=x.value?repOf(x.value,r.d):null;ov[i]={...ov[i],rep,end:null,d:rep?first(rep,r.d):r.d,src:r.src};closePop();chips()}})},
 pt(i,_,b){const r=items()[i],up=o=>{ov[i]={...ov[i],...o,g:false,src:r.src};chips()},near=r.m==null?[540,720,840,1080]:[(r.m+720)%1440,r.m+30,r.m+60].filter(m=>m<1440);
  pop(b,`<div class="o">${r.g?`<button data-p="m" data-m="${r.m}"><span>Keep ${tm(r.m)}</span></button>`:''}${near.map((m,j)=>`<button data-p="m" data-m="${m}"><span>${tm(m)}</span>${r.m!=null&&!j?'<span class="dim">swap AM/PM</span>':''}</button>`).join('')}</div><div class="two"><div><label for="q2">Time</label><input class="fi" type="time" id="q2" value="${hm(r.m)}"></div><div><label for="q3">Length</label><select class="fi" id="q3">${lens(r.len)}</select></div></div>${r.m!=null?'<div class="ft"><button class="del" data-p="no">No time</button></div>':''}`,{m(x){up({m:+x.dataset.m});closePop()},no(){up({m:null});closePop()},change(x){x.id==='q2'?x.value&&up({m:unhm(x.value)}):up({len:+x.value||null,g:r.g})}})},
 w(n){setW([...water(),+n*un().f]);V.today.water()},wundo(){const w=water();if(!w.length)return;setW(w.slice(0,-1));V.today.water()},
 wedit(_,__,b){const u=un(),f=`class="fi" type="number" step="${u.st}" inputmode="decimal"`;pop(b,`<label for="w1">Drunk today (${u.n})</label><input ${f} data-z min="0" id="w1" value="${wf(sum(water()))}"><label for="w2">Daily target (${u.n})</label><input ${f} min="${u.st}" id="w2" value="${wf(set().goal)}"><div class="ft"><span></span><button class="wh" data-p="done">Done</button></div>`,{change(e){const v=Math.max(0,+e.value||0),same=e.id==='w1'?wf(sum(water())):wf(set().goal);if(String(v)===same)return;if(e.id==='w1')setW(v?[v*u.f]:[]);else if(v)upd('set',{k:'set',goal:v*u.f});V.today.water()},done:closePop})},
 fgo(m){startF(+m);go('focus')},fmin(m){fm.min=+m;fm.ti=$('#fti').value;refresh()},fstart(){startF(fm.min,$('#fti').value.trim());fm.ti='';V.focus.draw()},fpause(){const t=get('tm');wake();upd('tm',t.on?{on:0,el:el()}:{on:1,st:Date.now()});refresh()},fend(s){endF(!!s);refresh()},
 wm(n){const t=today();if(n==='0')wkBase=t;else if(wkMode==='month'){const d=dt(wkBase);wkBase=iso(new Date(d.getFullYear(),d.getMonth()+ +n,1))}else wkBase=add(wkBase,7*n);V.week.draw();if(!still)$$('#wc .ev,#wc .li,#wc .mo,#wc .rv').forEach(e=>e.animate([{opacity:0,transform:`translateX(${n*26}px)`},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.2,.9,.25,1)'}))},
 wmode(m){wkMode=m;V.week.sc=1;V.week.draw();if(!still)$('#wc').firstElementChild.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'})},mday(d){wkBase=d;A.wmode('hours')},
 gop(id){open=open===id?'':id;refresh()},gst(id,j){const st=get(id).st.map((s,i)=>i==j?{...s,d:s.d?0:1}:s);upd(id,{st});just=st[j].d?id+j:'';refresh()},gsx(id,j){const u=back([id],()=>upd(id,{st:get(id).st.filter((_,i)=>i!=j)}));refresh();toast('Step removed.',u)},gn(id,n){upd(id,{cur:Math.max(0,(get(id).cur||0)+ +n)});refresh()},gdel(id){const u=back([id],()=>del(id));refresh();toast('Goal deleted.',u)},
 hlog(id,d){const l={...get(id).log};l[d]?delete l[d]:l[d]=1;upd(id,{log:l});refresh()},hdel(id){const u=back([id],()=>del(id));refresh();toast('Habit deleted.',u)},
 jg(n){V.journal.save?.();jd=add(jd,+n);if(jd>today())jd=today();V.journal.draw()},jo(d){V.journal.save?.();jd=d;V.journal.draw()},
 set(k){upd('set',{k:'set',[k]:set()[k]?0:1});if(k==='snow')snow();refresh()},
 bcopy(){const t=JSON.stringify(Object.fromEntries(Object.entries(S).filter(([,o])=>!o.del)));navigator.clipboard.writeText(t).then(()=>toast('Backup copied. Paste it somewhere safe.'),()=>toast('Copying was blocked by the browser'))},
 bload(_,__,b){pop(b,`<label for="bk">Paste your backup</label><textarea class="fi" id="bk" data-z rows="5"></textarea><div class="ft"><span></span><button class="wh" data-p="ok">Restore</button></div>`,{ok(){try{const o=JSON.parse($('#bk').value),K=Object.entries(o).filter(([k,v])=>/^[\w-]{2,60}$/.test(k)&&v&&typeof v.k==='string');if(!K.length)throw 0;const u=back(K.map(k=>k[0]),()=>K.forEach(([k,v])=>put(k,v)));closePop();refresh();toast('Backup restored.',u)}catch{toast('That doesn’t look like a backup from this planner')}}})},
 wipe(_,__,b){if(b.dataset.y){for(const k in S)if(k!=='set')del(k);toast('Everything erased');refresh()}else{b.dataset.y=1;b.lastChild.textContent='Tap again to erase';setTimeout(()=>{if(b.isConnected){delete b.dataset.y;b.lastChild.textContent='Erase everything'}},4000)}}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled||b.closest('.pop'))return;const[a,x,y]=b.dataset.a.split(':');if(a==='ex')return A.ex(b.dataset.a.slice(3));A[a]?.(x,y,b,e)});
const C={wp:(i,v)=>{const[k,n]=i.split('_'),id='w_'+k,p=[0,1,2].map(j=>get(id)?.p?.[j]||{t:'',d:0});p[n]={t:v.trim(),d:p[n].t===v.trim()?p[n].d:0};put(id,{k:'w',p})},gti:(i,v)=>v.trim()&&upd(i,{ti:v.trim()}),gwhy:(i,v)=>upd(i,{why:v}),gnum:(i,v)=>{const m=/(\d[\d,]*)\s*(.*)/.exec(v);upd(i,m?{num:+m[1].replace(/,/g,''),unit:m[2].trim()}:{num:null,unit:''})},ghab:(i,v)=>upd(i,{hab:v,num:get(i).num||(v?100:null),c:get(i).c||today()}),gby:(i,v)=>upd(i,{by:+v}),hti:(i,v)=>v.trim()&&upd(i,{ti:v.trim()}),
 sname:(_,v)=>upd('set',{k:'set',name:v.trim().slice(0,30)}),starget:(_,v)=>+v>0&&upd('set',{k:'set',goal:+v*un().f}),sunit:(_,v)=>upd('set',{k:'set',wu:v})};
document.addEventListener('change',e=>{const c=e.target.dataset?.c;if(!c||e.target.closest('.pop'))return;const[a,i]=c.split(':');C[a]?.(i,e.target.value);refresh()});
document.addEventListener('submit',e=>{const s=e.target.dataset?.s;if(!s)return;e.preventDefault();const id=s.split(':')[1],i=$('input',e.target),v=i.value.trim();if(!v)return;upd(id,{st:[...(get(id).st||[]),{t:v,d:0}]});V.goals.draw()});
addEventListener('keydown',e=>{if(e.key==='/'&&!e.target.matches?.('input,textarea,select')&&!P){e.preventDefault();Promise.resolve(go('today')).then(()=>$('#say')?.focus())}});

/* voice */
let D9=null,SR=null,rec=false,pre='';const RS=window.SpeechRecognition||window.webkitSpeechRecognition;
const say=t=>{draft=(pre+' '+t).trim();const i=$('#say');if(i){i.value=draft;added=null;chips()}};
function micInit(){const b=$('#mic');if(!b)return;b.hidden=!(D9||(RS&&!window.claude?.use));b.classList.toggle('on',rec);b.onclick=()=>rec?stopMic():startMic()}
const micState=v=>{rec=v;$('#mic')?.classList.toggle('on',v)};
function startMic(){pre=draft;if(D9){D9.start().then(()=>{},e=>{micState(false);if(e?.code==='not_granted'){D9=null;micInit()}toast('Voice typing isn’t available. You can keep typing.')});return}
 SR=new RS();SR.interimResults=true;SR.continuous=true;SR.onresult=e=>say([...e.results].map(r=>r[0].transcript).join(' '));SR.onend=()=>micState(false);SR.onerror=()=>{micState(false);toast('Voice typing isn’t available. You can keep typing.')};try{SR.start();micState(true)}catch{}}
function stopMic(){if(!rec)return;micState(false);D9?D9.stop().catch(()=>{}):SR?.stop()}
async function voice(){const d=await window.claude?.use?.('dictation');if(!d)return;D9=d;d.onPartial(({text})=>rec&&say(text));d.onFinal(({text})=>{if(!rec)return;say(text);pre=draft});d.onState(({state})=>micState(state==='listening'));micInit()}

/* snow */
let sraf=0;function snow(){cancelAnimationFrame(sraf);const c=$('#snow'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;x.clearRect(0,0,c.width,c.height);if(!set().snow||still)return;
 const F=Array.from({length:Math.min(34,Math.round(innerWidth/42))},()=>({x:Math.random()*c.width,y:Math.random()*c.height,r:.7+Math.random()*1.3,s:.16+Math.random()*.34,p:Math.random()*7}));let l=0;
 const f=t=>{sraf=requestAnimationFrame(f);if(t-l<33)return;l=t;x.clearRect(0,0,c.width,c.height);x.fillStyle='#fff';for(const q of F){q.y+=q.s*2;q.x+=Math.sin(t/2600+q.p)*.28;if(q.y>c.height+4){q.y=-4;q.x=Math.random()*c.width}x.globalAlpha=.45+.45*Math.abs(Math.sin(t/3000+q.p));x.beginPath();x.arc(q.x,q.y,q.r,0,7);x.fill()}};sraf=requestAnimationFrame(f)}

/* start */
addEventListener('resize',()=>{mark();snow();if(view==='today')V.today.draw();if(view==='week')V.week.draw()});
addEventListener('storage',e=>{if(e.key===KEY){try{S=JSON.parse(e.newValue)||{}}catch{}refresh()}});
setInterval(()=>{if(document.hidden)return;const t=today();if(t!==lastT){if(sel===lastT)sel=t;if(jd===lastT&&view!=='journal')jd=t;lastT=t}if(!P&&(view==='today'||view==='week'))refresh()},20000);
const boot=s=>{if(s&&typeof s==='object'){draft=s.draft||'';sel=s.sel||sel;view=V[s.view]?s.view:'today'}const v=view;view='';go(v);snow();document.fonts?.ready.then(()=>{mark();if(view==='today')V.today.draw()})};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({draft,sel,view}));hot?.ready?hot.ready(boot):boot(hot?.data);
cloud().catch(()=>{});voice().catch(()=>{});
window.__planner={parse};
}
