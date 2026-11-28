'use strict';
const KEY='habitFitTracker.v1';
const DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const TYPES=['Full-body','Upper-body','Lower-body','Core','Cardio','Walking/Running','Recovery/Stretching','Rest'];
const SECS=['Warm-up','Main','Cool-down'];
const $=s=>document.querySelector(s);
const uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=d=>{const z=new Date(d.getTime()-d.getTimezoneOffset()*6e4);return z.toISOString().slice(0,10)};
const parse=s=>new Date(s+'T00:00:00');
const addDays=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return fmt(d)};
const today=()=>fmt(new Date());
const wkStart=s=>addDays(s,-((parse(s).getDay()+6)%7));
const wkDates=s=>[...Array(7)].map((_,i)=>addDays(s,i));
const monthDates=m=>{const[y,mo]=m.split('-').map(Number);return[...Array(new Date(y,mo,0).getDate())].map((_,i)=>`${m}-${String(i+1).padStart(2,'0')}`)};
const pc=x=>Math.round(x*100)+'%';
const P={dash:'<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',habits:'<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9"/>',work:'<path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11"/>',steps:'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',prog:'<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',goals:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',data:'<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 19h16"/>',more:'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',del:'<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',moon:'<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>'};
const ic=(k,s=22)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[k]}</svg>`;
const NAV=[['dash','Dashboard'],['habits','Habits'],['work','Workouts'],['steps','Steps'],['prog','Progress'],['cal','Calendar'],['goals','Goals'],['profile','Profile'],['data','Export']];
const MORE=['prog','cal','goals','profile','data'];
function buildNav(){
  $('#side').innerHTML='<h1>My Tracker</h1>'+NAV.map(([k,l])=>`<button data-a="nav" data-v="${k}">${ic(k,20)}<span>${l}</span></button>`).join('')+'<button data-a="theme" data-l="1" id="themeBtn"></button>';
  $('#tabs').innerHTML=NAV.map(([k,l])=>`<button data-a="nav" data-v="${k}">${ic(k)}<span>${k=='dash'?'Home':l}</span></button>`).join('');
}
buildNav();
const QUOTES=[
['Today is victory over yourself of yesterday; tomorrow is your victory over lesser men.','Miyamoto Musashi'],
['Do nothing that is of no use.','Miyamoto Musashi'],
['Think lightly of yourself and deeply of the world.','Miyamoto Musashi'],
['Talent without working hard is nothing.','Cristiano Ronaldo'],
['Your love makes me strong, your hate makes me unstoppable.','Cristiano Ronaldo'],
['I have no enemies. Nobody has any enemies.','Thorfinn, Vinland Saga'],
['A true warrior needs no sword.','Thors, Vinland Saga'],
["Don't stop when you're tired. Stop when you're done.",'David Goggins'],
['Be uncommon amongst uncommon people.','David Goggins'],
['The only way you gain mental toughness is to do things you are not happy doing.','David Goggins'],
['Suffering is the true test of life.','David Goggins'],
['I fear not the man who has practiced 10,000 kicks once, but the man who has practiced one kick 10,000 times.','Bruce Lee'],
["Don't quit. Suffer now and live the rest of your life as a champion.",'Muhammad Ali'],
['I have failed over and over again in my life. That is why I succeed.','Michael Jordan'],
['We are what we repeatedly do. Excellence, then, is not an act, but a habit.','Will Durant'],
['A journey of a thousand miles begins with a single step.','Lao Tzu'],
['Discipline is the bridge between goals and accomplishment.','Jim Rohn'],
['No man is free who is not master of himself.','Epictetus'],
['The last three or four reps is what makes the muscle grow.','Arnold Schwarzenegger']];
const quoteHTML=()=>{const q=QUOTES[Math.floor(parse(today()).getTime()/864e5)%QUOTES.length];return`<blockquote class="quote">“${esc(q[0])}”<cite>— ${esc(q[1])}</cite></blockquote>`};

/* ---------- data ---------- */
const ex=(sec,name,sets,reps,dur,rest,notes='')=>({id:uid(),sec,name,sets,reps,dur,rest,notes});
const warm=()=>[ex('Warm-up','Jumping jacks',1,'30',2,0),ex('Warm-up','Arm circles & hip rolls',1,'10 each',2,0)];
const cool=()=>[ex('Cool-down','Full-body stretch',1,'hold 30s each',5,0,'Breathe slowly')];
const M=(n,s,r,d,rest,notes)=>ex('Main',n,s,r,d,rest,notes);
const dayOf=(name,type,mains)=>({name,type,items:[...warm(),...mains,...cool()]});
function seed(){
  const names=['Wake up early','Morning routine','Study Python','Practice DSA','University studies','Exercise / Workout','Walking','Drink enough water','Read / Learn something new','Sleep on time'];
  return{
    habits:names.map((n,i)=>({id:'h'+i,name:n,goal:[4,5].includes(i)?5:7})),
    log:{},wlog:{},sessions:[],
    miles:[{id:uid(),title:'Finish my first full week of workouts',done:false,date:''},{id:uid(),title:'Walk 30 minutes without stopping',done:false,date:''}],
    goals:[{id:uid(),cat:'Programming',title:'Solve 50 DSA problems',desc:'Arrays, strings, then recursion.',start:today(),target:addDays(today(),60),progress:0,status:'Active'}],
    plan:{
      Mon:dayOf('Full-body starter','Full-body',[M('Bodyweight squats',3,'12',4,45),M('Push-ups (knees ok)',3,'8',4,45),M('Glute bridges',3,'12',3,30),M('Plank',3,'20s',3,30)]),
      Tue:{name:'Easy walk',type:'Walking/Running',items:[M('Brisk walk',1,'-',30,0,'Comfortable pace')]},
      Wed:dayOf('Upper body + core','Upper-body',[M('Push-ups',3,'10',4,45),M('Chair dips',3,'8',4,45),M('Superman hold',3,'10',3,30),M('Crunches',3,'15',3,30)]),
      Thu:{name:'Recovery',type:'Recovery/Stretching',items:[M('Stretching or gentle yoga',1,'-',20,0,'Skip if you feel great? Still do it lightly.')]},
      Fri:dayOf('Lower body','Lower-body',[M('Lunges',3,'10 each',5,45),M('Squats',3,'15',4,45),M('Calf raises',3,'15',3,30),M('Wall sit',3,'30s',3,30)]),
      Sat:{name:'Cardio / jog',type:'Cardio',items:[M('Walk-jog intervals',1,'1 min jog / 2 min walk',25,0)]},
      Sun:{name:'Rest day',type:'Rest',items:[]}
    }};
}
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.habits&&s.plan)return s}catch(e){}return seed()}
const defaultSections=()=>[
 {id:uid(),name:'Warm-up',kind:'warm',items:warm()},
 {id:uid(),name:'Upper body',kind:'main',items:[M('Push-ups',3,'10',4,45),M('Chair dips',3,'8',4,45),M('Superman hold',3,'10',3,30)]},
 {id:uid(),name:'Lower body',kind:'main',items:[M('Squats',3,'15',4,45),M('Lunges',3,'10 each',5,45),M('Calf raises',3,'15',3,30)]},
 {id:uid(),name:'Core',kind:'main',items:[M('Plank',3,'20s',3,30),M('Crunches',3,'15',3,30)]},
 {id:uid(),name:'Cardio',kind:'main',items:[M('Brisk walk or jog',1,'-',20,0)]},
 {id:uid(),name:'Cool-down',kind:'cool',items:cool()}];
const sec=id=>S.sections.find(s=>s.id==id);
let S=load();
function fix(){S.prefs=Object.assign({theme:(typeof matchMedia!='undefined'&&matchMedia('(prefers-color-scheme:dark)').matches)?'dark':'light',stepGoal:8000,workoutGoal:4},S.prefs);S.steps??={};S.sections??=defaultSections();S.profile??={name:'',age:'',weight:'',height:'',target:''};document.documentElement.dataset.theme=S.prefs.theme;document.querySelectorAll('[data-a=theme]').forEach(b=>{const dk=S.prefs.theme=='dark';b.innerHTML=ic(dk?'sun':'moon',20)+(b.dataset.l?'<span>'+(dk?'Light mode':'Dark mode')+'</span>':'')})}
fix();
let ui={wd:today(),v:'dash',d:today(),mode:'week',wk:wkStart(today()),cal:today().slice(0,7),sel:today()};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const commit=()=>{fix();save();render()};

/* ---------- stats ---------- */
const dayPct=d=>{const n=S.habits.length;if(!n)return 0;const l=S.log[d]||{};return S.habits.filter(h=>l[h.id]).length/n};
const good=d=>dayPct(d)>=.7;
const upTo=ds=>ds.filter(d=>d<=today());
const avg=ds=>{ds=upTo(ds);return ds.length?ds.reduce((a,d)=>a+dayPct(d),0)/ds.length:0};
const habitRate=(id,ds)=>{ds=upTo(ds);return ds.length?ds.filter(d=>(S.log[d]||{})[id]).length/ds.length:0};
function streaks(){
  let t=today(),s=good(t)?t:addDays(t,-1),cur=0;
  while(good(s)){cur++;s=addDays(s,-1)}
  const ks=Object.keys(S.log).sort();let best=0,run=0;
  if(ks.length)for(let d=ks[0];d<=t;d=addDays(d,1)){run=good(d)?run+1:0;best=Math.max(best,run)}
  return{cur,best:Math.max(best,cur)};
}
const allItems=()=>S.sections.flatMap(s=>s.items.map(i=>({...i,kind:s.kind||'main'})));
const planOf=()=>({name:'Workout',type:'Body-part plan',items:allItems()});
const wl=d=>S.wlog[d]||{};
const dayDone=d=>allItems().some(i=>i.kind=='main'&&wl(d)[i.id]);
const wMins=d=>allItems().filter(i=>wl(d)[i.id]).reduce((a,i)=>a+(+i.dur||0),0);
const sessMins=ds=>S.sessions.filter(s=>ds.includes(s.date)).reduce((a,s)=>a+(+s.mins||0),0);
const bars=a=>`<div class="bars">${a.map(x=>`<div class="bar" title="${esc(x.t||x.l+': '+pc(x.v))}"><i style="height:${Math.max(x.v*100,2)}%"></i><span>${x.l}</span></div>`).join('')}</div>`;
const prog=p=>`<div class="prog"><i style="width:${Math.min(100,Math.max(0,p))}%"></i></div>`;

const ring=(p,label,sub,col='#e58f6b')=>`<div class="ringbox"><svg viewBox="0 0 120 120" width="130" height="130"><circle cx="60" cy="60" r="52" fill="none" stroke="var(--line)" stroke-width="10"/><circle class="arc" cx="60" cy="60" r="52" fill="none" stroke="${col}" stroke-width="10" stroke-linecap="round" stroke-dasharray="326.7" stroke-dashoffset="${326.7*(1-Math.min(1,Math.max(0,p)))}" transform="rotate(-90 60 60)"/><text x="60" y="65" text-anchor="middle" font-size="19" font-weight="700" fill="var(--ink)">${label}</text></svg><div class="ex">${sub}</div></div>`;
let tt;const toast=m=>{const e=$('#toast');e.textContent=m;e.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('show'),2600)};
const stepsOf=d=>S.steps[d]||0;
let live=null,lastStep=0,lp=9.8,rt=0;
function liveToggle(){
  if(live){removeEventListener('devicemotion',live);live=null;return render()}
  const D=window.DeviceMotionEvent;if(!D)return toast('No motion sensor on this device');
  const go=()=>{live=e=>{const a=e.accelerationIncludingGravity;if(!a)return;const m=Math.hypot(a.x||0,a.y||0,a.z||0);lp=lp*.9+m*.1;const n=Date.now();
    if(m-lp>2.2&&n-lastStep>320){lastStep=n;const t=today();S.steps[t]=stepsOf(t)+1;save();if(!rt)rt=setTimeout(()=>{rt=0;if(ui.v=='steps'||ui.v=='dash')render()},1000)}};
    addEventListener('devicemotion',live);render()};
  D.requestPermission?D.requestPermission().then(r=>r=='granted'?go():toast('Motion permission denied')):go();
}
function addSteps(n){const t=today(),b=stepsOf(t);S.steps[t]=Math.max(0,b+n);if(b<S.prefs.stepGoal&&S.steps[t]>=S.prefs.stepGoal)toast('🎉 Step goal reached!');commit()}

/* ---------- views ---------- */
const V={};
V.dash=()=>{
  const t=today(),st=streaks(),ws=wkStart(t),l=S.log[t]||{};
  const done=S.habits.filter(h=>l[h.id]).length;
  const d14=[...Array(14)].map((_,i)=>addDays(t,i-13)).map(d=>({l:d.slice(8),v:dayPct(d),t:d+': '+pc(dayPct(d))}));
  const w8=[...Array(8)].map((_,i)=>{const s=addDays(ws,(i-7)*7);return{l:s.slice(5),v:avg(wkDates(s))}});
  const last30=[...Array(30)].map((_,i)=>addDays(t,-i));
  const top=S.habits.map(h=>({n:h.name,r:habitRate(h.id,last30)})).sort((a,b)=>b.r-a.r).slice(0,5);
  let up=null;for(let i=0;i<8&&!up;i++){const d=addDays(t,i),p=planOf(d);if(p.items.length&&!(i==0&&dayDone(d)))up={d,p,i}}
  return`<div class="hero"><div><h2>Hello${S.profile.name?', '+esc(S.profile.name):''} 👋</h2><p class="sub">${new Date().toLocaleDateString(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</p></div>${quoteHTML()}</div>
  <div class="stats">
   <div class="stat c0"><b>${pc(dayPct(t))}</b><span>Today</span></div>
   <div class="stat c1"><b>${done}/${S.habits.length}</b><span>Habits done today</span></div>
   <div class="stat c2"><b>${pc(avg(wkDates(ws)))}</b><span>This week</span></div>
   <div class="stat c3"><b>${pc(avg(monthDates(t.slice(0,7))))}</b><span>This month</span></div>
   <div class="stat c4"><b>${st.cur} 🔥</b><span>Current streak</span></div>
   <div class="stat c0"><b>${st.best}</b><span>Longest streak</span></div></div>
  <div class="card"><h3>Today at a glance</h3><div class="rings">${ring(dayPct(t),pc(dayPct(t)),'Habits','#e58f6b')}${ring(stepsOf(t)/S.prefs.stepGoal,stepsOf(t).toLocaleString(),'Steps · goal '+S.prefs.stepGoal.toLocaleString(),'#7fcf95')}${(()=>{const it=planOf(t).items,f=it.length?it.filter(i=>wl(t)[i.id]).length/it.length:1;return ring(f,it.length?pc(f):'Rest','Workout','#9cc9f5')})()}</div></div>
  <p class="ex">A day counts toward your streak when you complete at least 70% of your habits.</p>
  <div class="grid"><div class="card"><h3>Last 14 days</h3>${bars(d14)}</div><div class="card"><h3>Last 8 weeks</h3>${bars(w8)}</div></div>
  <div class="grid"><div class="card"><h3>Most consistent habits (30 days)</h3>${top.map(x=>`<p style="margin:8px 0 3px">${esc(x.n)} <span class="ex">${pc(x.r)}</span></p>${prog(x.r*100)}`).join('')||'<p class="ex">Add a habit to begin.</p>'}</div>
  <div class="card"><h3>Upcoming workout</h3>${up?`<p><b>${esc(up.p.name)}</b> <span class="tag">${esc(up.p.type)}</span></p><p class="ex">${up.i==0?'Today':up.i==1?'Tomorrow':DAYS[(parse(up.d).getDay()+6)%7]} · ${up.p.items.reduce((a,i)=>a+(+i.dur||0),0)} min · ${up.p.items.length} exercises</p><button class="btn" data-a="gowork" data-d="${up.d}">Open workout</button>`:'<p class="ex">No workouts planned. Add exercises in the workout planner.</p>'}</div></div>`;
};

function range(){
  const d=ui.d;if(ui.mode=='day')return[d];
  return ui.mode=='week'?wkDates(wkStart(d)):monthDates(d.slice(0,7));
}
V.habits=()=>{
  const t=today(),ds=range(),w=wkDates(wkStart(ui.d)),M=ui.mode;
  const off=M=='month'?(parse(ds[0]).getDay()+6)%7:0;
  const lab=M=='day'?ds[0]:M=='week'?ds[0].slice(5)+' → '+ds[6].slice(5):parse(ds[0]).toLocaleDateString(undefined,{month:'long',year:'numeric'});
  const cards=S.habits.map(h=>{
    const n=w.filter(d=>(S.log[d]||{})[h.id]).length;
    const cells='<i></i>'.repeat(off)+ds.map(d=>`<label class="dc"><input type="checkbox" data-a="tick" data-h="${h.id}" data-d="${d}" ${(S.log[d]||{})[h.id]?'checked':''} ${d>t?'disabled':''}><span>${M=='week'?`<small>${DAYS[(parse(d).getDay()+6)%7]}</small>`:''}${M=='day'?'Mark as done':+d.slice(8)}</span></label>`).join('');
    return`<div class="card hb"><div class="row"><div class="sp"><b>${esc(h.name)}</b><div class="ex">Goal ${h.goal}/wk · ${n} this week · ${pc(habitRate(h.id,ds))}</div></div><button class="ib" data-a="hedit" data-h="${h.id}" title="Edit">${ic('edit',18)}</button><button class="ib del" data-a="hdel" data-h="${h.id}" title="Delete">${ic('del',18)}</button></div>${M=='month'?'<div class="dow">'+DAYS.map(x=>`<small>${x[0]}</small>`).join('')+'</div>':''}<div class="dgrid ${M}">${cells}</div></div>`}).join('');
  return`<h2>Daily habits</h2><p class="sub">Tap a day to mark a habit done. It saves automatically.</p>
  <div class="row"><div class="seg">${['day','week','month'].map(m=>`<button class="${M==m?'on':''}" data-a="mode" data-m="${m}">${m[0].toUpperCase()+m.slice(1)}</button>`).join('')}</div><button class="ib" data-a="step" data-n="-1">‹</button><b>${lab}</b><button class="ib" data-a="step" data-n="1">›</button><button class="ghost" data-a="todaybtn">Today</button><span class="sp"></span><button class="btn" data-a="hadd">+ Add habit</button></div>
  <div class="card row" style="margin-bottom:14px"><b class="sp">Overall completion</b><span class="tag">${pc(avg(ds))}</span></div><div class="hgrid">${cards}</div>`;
};

V.work=()=>{
  const d=ui.wd,t=today(),l=wl(d),all=allItems(),dn=all.filter(i=>l[i.id]).length;
  const secs=S.sections.map(s=>{
    const n=s.items.filter(i=>l[i.id]).length;
    return`<div class="card"><div class="row" style="margin-bottom:8px"><h3 class="sp" style="margin:0">${esc(s.name)}</h3><span class="tag">${n}/${s.items.length}</span><button class="ib" data-a="secren" data-s="${s.id}" title="Rename">${ic('edit',18)}</button><button class="ib del" data-a="secdel" data-s="${s.id}" title="Delete body part">${ic('del',18)}</button></div>${prog(s.items.length?n/s.items.length*100:0)}
    ${s.items.map(i=>`<div class="xr ${l[i.id]?'done':''}"><input type="checkbox" data-a="wtick" data-d="${d}" data-i="${i.id}" ${l[i.id]?'checked':''}><div class="sp"><div class="nm">${esc(i.name)}</div><div class="ex">${esc(i.sets)}×${esc(i.reps)} · ${esc(i.dur)} min · rest ${esc(i.rest)}s${i.notes?' · '+esc(i.notes):''}</div></div><button class="ib" data-a="exedit" data-s="${s.id}" data-i="${i.id}" title="Edit">${ic('edit',18)}</button><button class="ib del" data-a="exdel" data-s="${s.id}" data-i="${i.id}" title="Delete">${ic('del',18)}</button></div>`).join('')||'<p class="ex">No exercises yet.</p>'}
    <div class="row" style="margin:12px 0 0">${s.items.length?`<button class="ghost" data-a="secall" data-s="${s.id}">${n==s.items.length?'Clear all':'Mark all done'}</button>`:''}<button class="ghost" data-a="exadd" data-s="${s.id}">+ Exercise</button></div></div>`}).join('');
  return`<h2>Workout planner</h2><p class="sub">Exercises are grouped by body part. Tick what you did, and add your own body parts (neck, biceps, ...).</p>
  <div class="row"><button class="ib" data-a="wdate" data-n="-1">‹</button><b>${d==t?'Today':d}</b><button class="ib" data-a="wdate" data-n="1">›</button><button class="ghost" data-a="wdate" data-n="0">Today</button><span class="tag">${dn}/${all.length} done · ${wMins(d)} min</span><span class="sp"></span><button class="btn" data-a="secadd">+ Add body part</button></div>${secs||'<div class="card ex">No body parts yet. Add one to begin.</div>'}`;
};

V.profile=()=>{
  const p=S.profile,bmi=p.weight&&p.height?(p.weight/((p.height/100)**2)).toFixed(1):'-';
  const c=(v,l,k)=>`<div class="stat c${k}"><b>${esc(v||'-')}</b><span>${l}</span></div>`;
  return`<h2>Profile</h2><p class="sub">Your details personalise the app and stay on this device.</p>
  <div class="stats">${c(p.name,'Name',0)}${c(p.age,'Age',1)}${c(p.weight&&p.weight+' kg','Weight',2)}${c(p.height&&p.height+' cm','Height',3)}${c(bmi,'BMI',4)}${c(p.target&&p.target+' kg','Target weight',0)}</div>
  <p class="ex">Workout goal: ${S.prefs.workoutGoal} days per week · Step goal: ${S.prefs.stepGoal.toLocaleString()}</p><button class="btn" data-a="profile">Edit profile</button>`;
};

V.steps=()=>{
  const t=today(),g=S.prefs.stepGoal,st=stepsOf(t),d14=[...Array(14)].map((_,i)=>addDays(t,i-13));
  const mx=Math.max(g,...d14.map(stepsOf)),ks=Object.keys(S.steps).filter(d=>S.steps[d]>0),wt=wkDates(wkStart(t)).reduce((a,d)=>a+stepsOf(d),0);
  return`<h2>Steps</h2><p class="sub">Type in steps from your phone's health app, use quick-add, or try the live counter.</p>
  <div class="grid"><div class="card" style="text-align:center">${ring(st/g,st.toLocaleString(),'of '+g.toLocaleString()+' steps','#7fcf95')}
   <div class="row" style="justify-content:center;margin-top:12px"><button class="ghost" data-a="stadd" data-n="-500">−500</button><button class="ghost" data-a="stadd" data-n="500">+500</button><button class="ghost" data-a="stadd" data-n="1000">+1000</button></div>
   <div class="row" style="justify-content:center"><button class="btn" data-a="stset">Log steps</button><button class="ghost" data-a="stgoal">Set goal</button><button class="${live?'btn':'ghost'}" data-a="live">${live?'■ Stop live counter':'▶ Live counter'}</button></div>
   <p class="ex">The live counter is experimental. It counts only while this screen is on and the app is open, and needs a phone with a motion sensor.</p></div>
  <div class="card"><h3>Stats</h3><div class="stats" style="grid-template-columns:1fr 1fr">
   <div class="stat c2"><b>~${(st*.00075).toFixed(2)} km</b><span>Distance today</span></div><div class="stat c1"><b>~${Math.round(st*.04)}</b><span>Calories today</span></div>
   <div class="stat c3"><b>${wt.toLocaleString()}</b><span>This week</span></div><div class="stat c4"><b>${ks.filter(d=>S.steps[d]>=g).length}</b><span>Days goal reached</span></div>
   <div class="stat c0" style="grid-column:span 2"><b>${Math.max(0,...ks.map(stepsOf)).toLocaleString()}</b><span>Best day</span></div></div></div></div>
  <div class="card"><h3>Last 14 days (goal ${g.toLocaleString()})</h3>${bars(d14.map(d=>({l:d.slice(8),v:stepsOf(d)/mx,t:d+': '+stepsOf(d).toLocaleString()+' steps'})))}</div>`;
};

V.prog=()=>{
  const t=today(),ws=wkStart(t);
  const planned=S.prefs.workoutGoal||4;
  const doneDays=Object.keys(S.wlog).filter(dayDone);
  const w8=[...Array(8)].map((_,i)=>wkDates(addDays(ws,(i-7)*7)));
  const cons=w8.map(w=>({l:w[0].slice(5),v:Math.min(1,w.filter(dayDone).length/planned),t:w[0]+': '+w.filter(dayDone).length+'/'+planned+' workouts'}));
  const mins=w8.map(w=>w.reduce((a,d)=>a+wMins(d),0)+sessMins(w));const mx=Math.max(...mins,1);
  const mb=w8.map((w,i)=>({l:w[0].slice(5),v:mins[i]/mx,t:mins[i]+' min'}));
  const cnt=ty=>S.sessions.filter(s=>s.type==ty).length;
  const total=doneDays.reduce((a,d)=>a+wMins(d),0)+sessMins(S.sessions.map(s=>s.date));
  return`<h2>Exercise progress</h2><p class="sub">Workouts are counted when every exercise in a day is checked.</p>
  <div class="stats"><div class="stat c0"><b>${doneDays.length}</b><span>Workouts completed</span></div><div class="stat c1"><b>${w8[7].filter(dayDone).length}/${planned}</b><span>This week</span></div><div class="stat c2"><b>${cnt('Walking')}</b><span>Walking sessions</span></div><div class="stat c3"><b>${cnt('Running')}</b><span>Running sessions</span></div><div class="stat c4"><b>${total}</b><span>Total minutes</span></div></div>
  <div class="grid"><div class="card"><h3>Weekly workout consistency</h3>${bars(cons)}</div><div class="card"><h3>Exercise minutes per week</h3>${bars(mb)}</div></div>
  <div class="card"><div class="row"><h3 style="margin:0">Walks, runs and extra sessions</h3><span class="sp"></span><button class="btn" data-a="sadd">+ Log session</button></div>
  <table>${[...S.sessions].sort((a,b)=>b.date.localeCompare(a.date)).map(s=>`<tr><td>${s.date}</td><td>${esc(s.type)}</td><td>${esc(s.mins)} min</td><td class="l">${esc(s.notes)}</td><td><button class="sm" data-a="sdel" data-i="${s.id}">✕</button></td></tr>`).join('')||'<tr><td class="ex">No sessions logged yet.</td></tr>'}</table></div>
  <div class="card"><div class="row"><h3 style="margin:0">Fitness milestones</h3><span class="sp"></span><button class="btn" data-a="madd">+ Add milestone</button></div>
  <table>${S.miles.map(m=>`<tr><td style="width:30px"><input type="checkbox" data-a="mtick" data-i="${m.id}" ${m.done?'checked':''}></td><td class="l ${m.done?'ex':''}">${esc(m.title)}</td><td>${m.done?'Reached '+m.date:''}</td><td><button class="sm" data-a="mdel" data-i="${m.id}">✕</button></td></tr>`).join('')||'<tr><td class="ex">Add a milestone to aim for.</td></tr>'}</table></div>`;
};

V.cal=()=>{
  const t=today(),[y,m]=ui.cal.split('-').map(Number),ds=monthDates(ui.cal),off=(new Date(y,m-1,1).getDay()+6)%7;
  const cells=[...Array(off)].map(()=>'<div></div>').concat(ds.map(d=>{
    const p=dayPct(d),fut=d>t,pl=false;
    const cls=fut?'f':p>=.7?'g':p>=.4?'y':(S.log[d]?'r':'');
    const w=dayDone(d)?'🏋️':(pl&&!fut&&d<t?'🔸':'');
    return`<div class="day ${cls} ${ui.sel==d?'sel':''}" data-a="csel" data-d="${d}"><b>${+d.slice(8)}</b> ${w}<div>${fut?'':pc(p)}${!fut&&d<t&&p<.4?' ✗':''}</div></div>`}));
  const s=ui.sel,l=S.log[s]||{},pl=planOf(s),ss=S.sessions.filter(x=>x.date==s);
  return`<h2>Calendar &amp; history</h2><p class="sub">Green is a strong day, yellow is partial, pink and ✗ is a missed day. 🏋️ is a finished workout, 🔸 is a missed one.</p>
  <div class="row"><button class="ghost" data-a="cstep" data-n="-1">‹</button><h3 style="margin:0">${new Date(y,m-1,1).toLocaleDateString(undefined,{month:'long',year:'numeric'})}</h3><button class="ghost" data-a="cstep" data-n="1">›</button><button class="ghost" data-a="cstep" data-n="0">Today</button><span class="sp"></span><span class="ex">Month: ${pc(avg(ds))} habits · ${ds.filter(dayDone).length} workouts</span></div>
  <div class="card"><div class="cal">${DAYS.map(d=>`<div class="h">${d}</div>`).join('')}${cells.join('')}</div></div>
  <div class="card"><h3>${s}</h3><p><b>Habits:</b> ${S.habits.map(h=>`<span class="tag" style="background:${l[h.id]?'var(--green)':'var(--pink)'}">${l[h.id]?'✓':'✗'} ${esc(h.name)}</span>`).join(' ')}</p>
  <p><b>Workout:</b> ${esc(pl.name)} (${esc(pl.type)}) ${pl.items.length?(dayDone(s)?'completed ✓':s<t?'missed':'planned'):'rest day'}</p>${ss.length?`<p><b>Sessions:</b> ${ss.map(x=>esc(x.type)+' '+esc(x.mins)+' min').join(', ')}</p>`:''}</div>`;
};

V.goals=()=>`<h2>Personal goals</h2><p class="sub">Set targets for study, code, fitness and personal growth.</p><div class="row"><button class="btn" data-a="gadd">+ Add goal</button></div>
  <div class="grid">${S.goals.map(g=>`<div class="card"><div class="row"><span class="tag">${esc(g.cat)}</span><span class="tag" style="background:${g.status=='Completed'?'var(--green)':'var(--blue)'}">${g.status}</span></div><h3>${esc(g.title)}</h3><p class="ex">${esc(g.desc)}</p><p class="ex">${g.start||'?'} → ${g.target||'?'}</p>${prog(g.progress)}<p>${g.progress}%</p>
  <button class="ghost" data-a="gedit" data-i="${g.id}">Edit</button> <button class="ghost" data-a="gdone" data-i="${g.id}">${g.status=='Completed'?'Reopen':'Mark complete'}</button> <button class="sm" data-a="gdel" data-i="${g.id}">Delete</button></div>`).join('')||'<p class="ex">No goals yet.</p>'}</div>`;

V.data=()=>`<h2>Export &amp; data</h2><p class="sub">Your data lives in this browser. Export a backup now and then.</p>
  <div class="card"><div class="row"><button class="btn" data-a="expjson">Export JSON (full backup)</button><button class="btn" data-a="expcsv">Export CSV</button><button class="ghost" data-a="impjson">Import JSON backup</button><button class="ghost" data-a="reset">Reset to sample data</button></div></div>`;

function render(){
  document.querySelectorAll('#side button,#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.v==ui.v||(b.dataset.v=='more'&&MORE.includes(ui.v))));
  const av=$('#avatar');if(av)av.textContent=((S.profile.name||'?')[0]).toUpperCase();
  const tb=$('#tabs'),on=document.querySelector('#tabs button.on');if(tb&&on)tb.scrollLeft=on.offsetLeft-(tb.clientWidth-on.offsetWidth)/2;
  $('#view').innerHTML=V[ui.v]();
}

/* ---------- forms ---------- */
function form(title,fields,onSave){
  const f=$('#frm');
  f.innerHTML=`<h3>${title}</h3>`+fields.map(x=>{
    const v=esc(x.v??'');
    const c=x.t=='select'?`<select name="${x.k}">${x.o.map(o=>`<option ${o==x.v?'selected':''}>${o}</option>`).join('')}</select>`:x.t=='textarea'?`<textarea name="${x.k}" rows="3">${v}</textarea>`:`<input name="${x.k}" type="${x.t||'text'}" value="${v}" ${x.t=='number'?'min="0" step="any"':''} ${x.r?'required':''}>`;
    return`<label>${x.l}${c}</label>`}).join('')+`<div class="row"><button type="button" class="ghost" id="cx">Cancel</button><button class="btn">Save</button></div>`;
  $('#cx').onclick=()=>$('#dlg').close();
  f.onsubmit=e=>{e.preventDefault();onSave(Object.fromEntries(new FormData(f)));$('#dlg').close();commit()};
  $('#dlg').showModal();
}
const exFields=(i={})=>[{k:'name',l:'Exercise',v:i.name,r:1},{k:'sets',l:'Sets',t:'number',v:i.sets??3},{k:'reps',l:'Reps (or time, e.g. 30s)',v:i.reps??'10'},{k:'dur',l:'Duration (minutes)',t:'number',v:i.dur??5},{k:'rest',l:'Rest (seconds)',t:'number',v:i.rest??30},{k:'notes',l:'Notes',v:i.notes}];
const goalFields=(g={})=>[{k:'cat',l:'Category',t:'select',o:['Academic','Programming','Fitness','Personal development'],v:g.cat},{k:'title',l:'Title',v:g.title,r:1},{k:'desc',l:'Description',t:'textarea',v:g.desc},{k:'start',l:'Start date',t:'date',v:g.start||today()},{k:'target',l:'Target date',t:'date',v:g.target},{k:'progress',l:'Progress %',t:'number',v:g.progress??0},{k:'status',l:'Status',t:'select',o:['Active','Completed'],v:g.status}];
const findEx=(n,i)=>S.plan[n].items.find(x=>x.id==i);
const download=(name,text,type)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)};
const q=s=>`"${String(s??'').replace(/"/g,'""')}"`;

/* ---------- actions ---------- */
const A={
  profile:()=>{const p=S.profile;form(p.name?'Edit profile':'Welcome! Tell us about you',[{k:'name',l:'Your name',v:p.name,r:1},{k:'age',l:'Age',t:'number',v:p.age},{k:'weight',l:'Weight (kg)',t:'number',v:p.weight},{k:'height',l:'Height (cm)',t:'number',v:p.height},{k:'target',l:'Target weight (kg)',t:'number',v:p.target},{k:'wg',l:'Workout days per week',t:'number',v:S.prefs.workoutGoal},{k:'sg',l:'Daily step goal',t:'number',v:S.prefs.stepGoal}],o=>{S.profile={name:o.name.trim(),age:o.age,weight:o.weight,height:o.height,target:o.target};S.prefs.workoutGoal=Math.min(7,Math.max(1,+o.wg||4));S.prefs.stepGoal=Math.max(100,+o.sg||8000)})},
  wdate:b=>{const n=+b.dataset.n;ui.wd=n?addDays(ui.wd,n):today();render()},
  secadd:()=>form('Add body part',[{k:'name',l:'Body part (e.g. Neck, Biceps)',r:1}],o=>S.sections.push({id:uid(),name:o.name,kind:'main',items:[]})),
  secren:b=>{const s=sec(b.dataset.s);form('Rename body part',[{k:'name',l:'Name',v:s.name,r:1}],o=>{s.name=o.name})},
  secdel:b=>{const s=sec(b.dataset.s);if(confirm('Delete "'+s.name+'" and all its exercises?')){S.sections=S.sections.filter(x=>x!=s);commit()}},
  secall:b=>{const s=sec(b.dataset.s),l=(S.wlog[ui.wd]??={}),all=s.items.every(i=>l[i.id]);s.items.forEach(i=>l[i.id]=!all);commit()},
  exadd:b=>{const s=sec(b.dataset.s);form('Add exercise',exFields(),o=>{s.items.push({id:uid(),...o})})},
  exedit:b=>{const i=sec(b.dataset.s).items.find(x=>x.id==b.dataset.i);form('Edit exercise',exFields(i),o=>Object.assign(i,o))},
  exdel:b=>{if(!confirm('Delete this exercise?'))return;const s=sec(b.dataset.s);s.items=s.items.filter(x=>x.id!=b.dataset.i);commit()},
  theme:()=>{S.prefs.theme=S.prefs.theme=='dark'?'light':'dark';commit()},
  stadd:b=>addSteps(+b.dataset.n),
  stset:()=>form('Log steps',[{k:'date',l:'Date',t:'date',v:today(),r:1},{k:'n',l:'Total steps for that day',t:'number',v:stepsOf(today())}],o=>{S.steps[o.date]=+o.n||0}),
  stgoal:()=>form('Daily step goal',[{k:'g',l:'Steps per day',t:'number',v:S.prefs.stepGoal}],o=>{S.prefs.stepGoal=Math.max(100,+o.g||8000)}),
  live:liveToggle,
  nav:b=>{ui.v=b.dataset.v;const dl=$('#dlg');if(dl.open)dl.close();if(typeof scrollTo=='function')scrollTo(0,0);render()},
  more:()=>{const f=$('#frm');f.innerHTML='<h3>More</h3><div class="moregrid">'+MORE.map(k=>`<button type="button" class="ghost" data-a="nav" data-v="${k}">${ic(k,20)}<span>${NAV.find(n=>n[0]==k)[1]}</span></button>`).join('')+'</div><div class="row"><button type="button" class="ghost" data-a="theme" data-l="1"></button></div>';f.onsubmit=e=>e.preventDefault();fix();$('#dlg').showModal()},
  gowork:b=>{ui.wd=b.dataset.d;ui.v='work';render()},
  tick:b=>{(S.log[b.dataset.d]??={})[b.dataset.h]=b.checked;commit();if(b.checked&&dayPct(b.dataset.d)==1)toast('🌟 All habits done!')},
  mode:b=>{ui.mode=b.dataset.m;render()},
  step:b=>{const n=+b.dataset.n,d=parse(ui.d);
    if(ui.mode=='day')d.setDate(d.getDate()+n);else if(ui.mode=='week')d.setDate(d.getDate()+7*n);else{d.setDate(1);d.setMonth(d.getMonth()+n)}
    ui.d=fmt(d);render()},
  todaybtn:()=>{ui.d=today();render()},
  hadd:()=>form('Add habit',[{k:'name',l:'Habit',r:1},{k:'goal',l:'Goal (days per week)',t:'number',v:7}],o=>S.habits.push({id:uid(),name:o.name,goal:Math.min(7,+o.goal||7)})),
  hedit:b=>{const h=S.habits.find(x=>x.id==b.dataset.h);form('Edit habit',[{k:'name',l:'Habit',v:h.name,r:1},{k:'goal',l:'Goal (days per week)',t:'number',v:h.goal}],o=>{h.name=o.name;h.goal=Math.min(7,+o.goal||7)})},
  hdel:b=>{if(confirm('Delete this habit? Its past check-ins will no longer be counted.')){S.habits=S.habits.filter(x=>x.id!=b.dataset.h);commit()}},
  wtick:b=>{(S.wlog[b.dataset.d]??={})[b.dataset.i]=b.checked;commit();if(b.checked&&dayDone(b.dataset.d))toast('💪 Workout complete!')},
  wall:b=>{const d=b.dataset.d,all=dayDone(d);S.wlog[d]={};if(!all)S.plan[b.dataset.n].items.forEach(i=>S.wlog[d][i.id]=true);commit()},
  wstep:b=>{const n=+b.dataset.n;ui.wk=n?addDays(ui.wk,n):wkStart(today());render()},
  wadd:b=>form('Add exercise',exFields(),o=>S.plan[b.dataset.n].items.push({id:uid(),...o})),
  wedit:b=>{const i=findEx(b.dataset.n,b.dataset.i);form('Edit exercise',exFields(i),o=>Object.assign(i,o))},
  wclear:b=>{if(confirm('Remove all exercises from '+b.dataset.n+'? It becomes a rest day.')){S.plan[b.dataset.n].items=[];commit()}},
  wdel:b=>{if(!confirm('Delete this exercise?'))return;S.plan[b.dataset.n].items=S.plan[b.dataset.n].items.filter(x=>x.id!=b.dataset.i);commit()},
  wplan:b=>{const p=S.plan[b.dataset.n];form('Edit '+b.dataset.n,[{k:'name',l:'Workout name',v:p.name,r:1},{k:'type',l:'Category',t:'select',o:TYPES,v:p.type}],o=>Object.assign(p,o))},
  sadd:()=>form('Log session',[{k:'date',l:'Date',t:'date',v:today(),r:1},{k:'type',l:'Type',t:'select',o:['Walking','Running','Other'],v:'Walking'},{k:'mins',l:'Minutes',t:'number',v:30},{k:'notes',l:'Notes'}],o=>S.sessions.push({id:uid(),...o,mins:+o.mins||0})),
  sdel:b=>{S.sessions=S.sessions.filter(x=>x.id!=b.dataset.i);commit()},
  madd:()=>form('Add milestone',[{k:'title',l:'Milestone',r:1}],o=>S.miles.push({id:uid(),title:o.title,done:false,date:''})),
  mtick:b=>{const m=S.miles.find(x=>x.id==b.dataset.i);m.done=b.checked;m.date=b.checked?today():'';commit()},
  mdel:b=>{S.miles=S.miles.filter(x=>x.id!=b.dataset.i);commit()},
  csel:b=>{ui.sel=b.dataset.d;render()},
  cstep:b=>{const n=+b.dataset.n;if(!n)ui.cal=today().slice(0,7);else{const d=parse(ui.cal+'-01');d.setMonth(d.getMonth()+n);ui.cal=fmt(d).slice(0,7)}render()},
  gadd:()=>form('Add goal',goalFields({status:'Active'}),o=>S.goals.push({id:uid(),...o,progress:+o.progress||0})),
  gedit:b=>{const g=S.goals.find(x=>x.id==b.dataset.i);form('Edit goal',goalFields(g),o=>Object.assign(g,o,{progress:Math.min(100,+o.progress||0)}))},
  gdone:b=>{const g=S.goals.find(x=>x.id==b.dataset.i);const c=g.status=='Completed';g.status=c?'Active':'Completed';if(!c)g.progress=100;commit()},
  gdel:b=>{if(confirm('Delete this goal?')){S.goals=S.goals.filter(x=>x.id!=b.dataset.i);commit()}},
  expjson:()=>download('tracker-backup-'+today()+'.json',JSON.stringify(S,null,2),'application/json'),
  expcsv:()=>{
    const r=['type,date,name,value,extra'];
    Object.keys(S.log).sort().forEach(d=>S.habits.forEach(h=>r.push(['habit',d,q(h.name),(S.log[d]||{})[h.id]?1:0,''].join(','))));
    Object.keys(S.wlog).sort().forEach(d=>planOf(d).items.forEach(i=>r.push(['workout',d,q(i.name),wl(d)[i.id]?1:0,q(i.dur+' min')].join(','))));
    S.sessions.forEach(s=>r.push(['session',s.date,q(s.type),s.mins,q(s.notes)].join(',')));
    Object.keys(S.steps).sort().forEach(d=>r.push(['steps',d,'steps',S.steps[d],''].join(',')));
    S.goals.forEach(g=>r.push(['goal',g.start,q(g.title),g.progress,q(g.status+' target '+g.target)].join(',')));
    download('tracker-'+today()+'.csv',r.join('\n'),'text/csv');
  },
  impjson:()=>$('#file').click(),
  reset:()=>{if(confirm('Replace ALL your data with fresh sample data? Export a backup first if unsure.')){const p=S.prefs;S=seed();S.prefs=p;commit()}}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&A[b.dataset.a])A[b.dataset.a](b)});
$('#file').addEventListener('change',e=>{
  const f=e.target.files[0];if(!f)return;const r=new FileReader();
  r.onload=()=>{try{const s=JSON.parse(r.result);if(!s.habits||!s.plan)throw 0;if(confirm('Replace current data with this backup?')){S=s;commit()}}catch(x){alert('That file is not a valid tracker backup.')}};
  r.readAsText(f);e.target.value='';
});
render();
if(!S.prefs.onboarded){S.prefs.onboarded=true;save();setTimeout(()=>A.profile(),400)}
