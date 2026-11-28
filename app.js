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
const defGroups=()=>{const m=(n,s,r,d,rest)=>ex('Main',n,s,r,d,rest);return[
 {id:uid(),name:'Warm-up',items:[m('Jumping jacks',1,'30',2,0),m('Arm circles & hip rolls',1,'10 each',2,0)]},
 {id:uid(),name:'Upper body',items:[m('Push-ups',3,'10',4,45),m('Chair dips',3,'8',4,45),m('Superman hold',3,'10',3,30)]},
 {id:uid(),name:'Lower body',items:[m('Squats',3,'15',4,45),m('Lunges',3,'10 each',5,45),m('Glute bridges',3,'12',3,30),m('Calf raises',3,'15',3,30),m('Wall sit',3,'30s',3,30)]},
 {id:uid(),name:'Core',items:[m('Plank',3,'20s',3,30),m('Crunches',3,'15',3,30)]},
 {id:uid(),name:'Cardio',items:[m('Brisk walk',1,'-',30,0),m('Walk-jog intervals',1,'1 min jog / 2 min walk',25,0)]},
 {id:uid(),name:'Cool-down & stretching',items:[m('Full-body stretch',1,'hold 30s each',5,0),m('Gentle yoga',1,'-',20,0)]}]};
function norm(s){s.steps??={};s.groups??=defGroups();s.profile={name:'',age:'',gender:'',height:'',weight:'',target:'',...s.profile};s.set={theme:'auto',goal:8000,stride:75,wkGoal:4,...s.set};return s}
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.habits&&s.plan)return norm(s)}catch(e){}return norm(seed())}
let S=load();
let ui={v:'dash',d:today(),mode:'week',wk:wkStart(today()),cal:today().slice(0,7),sel:today(),wd:today()};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const commit=()=>{save();render()};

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
const planOf=d=>S.plan[DAYS[(parse(d).getDay()+6)%7]];
const wl=d=>S.wlog[d]||{};
const allItems=()=>S.groups.flatMap(g=>g.items);
const dayDone=d=>allItems().some(i=>wl(d)[i.id]);
const wMins=d=>allItems().filter(i=>wl(d)[i.id]).reduce((a,i)=>a+(+i.dur||0),0);
const sessMins=ds=>S.sessions.filter(s=>ds.includes(s.date)).reduce((a,s)=>a+(+s.mins||0),0);
const bars=a=>`<div class="bars">${a.map(x=>`<div class="bar" title="${esc(x.t||x.l+': '+pc(x.v))}"><i style="height:${Math.max(x.v*100,2)}%"></i><span>${x.l}</span></div>`).join('')}</div>`;
const prog=p=>`<div class="prog"><i style="width:${Math.min(100,Math.max(0,p))}%"></i></div>`;

/* ---------- theme, toast, steps ---------- */
let snap=null,tt,live=null,wake=null;
const mq=matchMedia('(prefers-color-scheme: dark)');
function applyTheme(){const t=S.set.theme,dark=t=='dark'||(t=='auto'&&mq.matches);document.documentElement.dataset.theme=dark?'dark':'light';
  document.querySelector('meta[name=theme-color]').content=dark?'#14141b':'#ffe0cc';
  $('#themeBtn').textContent={auto:'🌗 Theme: Auto',light:'☀️ Theme: Light',dark:'🌙 Theme: Dark'}[t]}
mq.addEventListener('change',applyTheme);
function toast(m,u){const t=$('#toast');t.innerHTML=esc(m)+(u?' <button data-a="undo">Undo</button>':'');t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),5000)}
function del(m,fn){snap=JSON.stringify(S);fn();commit();toast(m,1)}
const stepsOf=d=>+S.steps[d]||0,stepsHit=d=>stepsOf(d)>=S.set.goal;
const ring=(p,big,small,col)=>{const c=2*Math.PI*42;return`<div class="rg"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" class="rt"/><circle cx="50" cy="50" r="42" class="rp" style="stroke:${col};stroke-dasharray:${c*Math.min(1,p)} ${c}"/><text x="50" y="55" text-anchor="middle">${big}</text></svg><span>${small}</span></div>`};
async function startLive(){
  if(!('DeviceMotionEvent'in window))return toast('Motion sensors are not available on this device');
  try{if(DeviceMotionEvent.requestPermission&&await DeviceMotionEvent.requestPermission()!=='granted')return toast('Motion permission denied')}catch(e){return toast('Could not get motion permission')}
  let lp=9.8,last=0,up=false,n=0;
  live=e=>{const a=e.accelerationIncludingGravity;if(!a)return;const m=Math.hypot(a.x||0,a.y||0,a.z||0);lp=lp*.9+m*.1;const hp=m-lp,t=Date.now();
    if(hp>1.8&&!up&&t-last>320){up=true;last=t;S.steps[today()]=stepsOf(today())+1;if(++n%5==0){save();if(ui.v=='steps'||ui.v=='dash')render()}}else if(hp<.5)up=false};
  addEventListener('devicemotion',live);try{wake=await navigator.wakeLock?.request('screen')}catch(e){}
  render()}
function stopLive(){removeEventListener('devicemotion',live);live=null;try{wake?.release()}catch(e){}save();render()}

/* ---------- views ---------- */
const V={};
V.dash=()=>{
  const t=today(),st=streaks(),ws=wkStart(t),l=S.log[t]||{};
  const done=S.habits.filter(h=>l[h.id]).length;
  const d14=[...Array(14)].map((_,i)=>addDays(t,i-13)).map(d=>({l:d.slice(8),v:dayPct(d),t:d+': '+pc(dayPct(d))}));
  const w8=[...Array(8)].map((_,i)=>{const s=addDays(ws,(i-7)*7);return{l:s.slice(5),v:avg(wkDates(s))}});
  const last30=[...Array(30)].map((_,i)=>addDays(t,-i));
  const top=S.habits.map(h=>({n:h.name,r:habitRate(h.id,last30)})).sort((a,b)=>b.r-a.r).slice(0,5);
  return`<h2>Hello${S.profile.name?' '+esc(S.profile.name):''} 👋</h2><p class="sub">${new Date().toLocaleDateString(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</p>
  <div class="stats">
   <div class="stat c0"><b>${pc(dayPct(t))}</b><span>Today</span></div>
   <div class="stat c1"><b>${done}/${S.habits.length}</b><span>Habits done today</span></div>
   <div class="stat c2"><b>${pc(avg(wkDates(ws)))}</b><span>This week</span></div>
   <div class="stat c3"><b>${pc(avg(monthDates(t.slice(0,7))))}</b><span>This month</span></div>
   <div class="stat c4"><b>${st.cur} 🔥</b><span>Current streak</span></div>
   <div class="stat c0"><b>${st.best}</b><span>Longest streak</span></div></div>
  <div class="card rings">${ring(dayPct(t),pc(dayPct(t)),'Habits','#e58f6b')}${ring(stepsOf(t)/S.set.goal,stepsOf(t).toLocaleString(),'Steps / '+S.set.goal.toLocaleString(),'#5aa9e6')}${ring(dayDone(t)?1:0,dayDone(t)?'✓':'…','Workout','#7fcf95')}</div>
  <p class="ex">A day counts toward your streak when you complete at least 70% of your habits.</p>
  <div class="grid"><div class="card"><h3>Last 14 days</h3>${bars(d14)}</div><div class="card"><h3>Last 8 weeks</h3>${bars(w8)}</div></div>
  <div class="grid"><div class="card"><h3>Most consistent habits (30 days)</h3>${top.map(x=>`<p style="margin:8px 0 3px">${esc(x.n)} <span class="ex">${pc(x.r)}</span></p>${prog(x.r*100)}`).join('')||'<p class="ex">Add a habit to begin.</p>'}</div>
  <div class="card"><h3>This week's workouts</h3><p style="font-size:26px;margin:4px 0"><b>${wkDates(ws).filter(dayDone).length}/${S.set.wkGoal}</b> <span class="ex">days</span></p>${prog(wkDates(ws).filter(dayDone).length/S.set.wkGoal*100)}<p class="ex">${wMins(t)} min logged today</p><button class="btn" data-a="nav" data-v="work">Open workout planner</button></div></div>`;
};

function range(){
  const d=ui.d;if(ui.mode=='day')return[d];
  return ui.mode=='week'?wkDates(wkStart(d)):monthDates(d.slice(0,7));
}
V.habits=()=>{
  const t=today(),ds=range();
  const head=ds.map(d=>`<th>${ui.mode=='month'?d.slice(8):ui.mode=='day'?d:DAYS[(parse(d).getDay()+6)%7]+' '+d.slice(8)}</th>`).join('');
  const w=wkDates(wkStart(ui.d));
  const rows=S.habits.map(h=>{
    const n=w.filter(d=>(S.log[d]||{})[h.id]).length;
    return`<tr><td>${esc(h.name)}<div class="ex">Goal ${h.goal}/wk · ${n} this week</div></td>`+
    ds.map(d=>`<td><input type="checkbox" data-a="tick" data-h="${h.id}" data-d="${d}" ${(S.log[d]||{})[h.id]?'checked':''} ${d>t?'disabled':''}></td>`).join('')+
    `<td>${pc(habitRate(h.id,ds))}</td><td><button class="sm" data-a="hedit" data-h="${h.id}">Edit</button><button class="sm" data-a="hdel" data-h="${h.id}">Delete</button></td></tr>`}).join('');
  return`<h2>Daily habits</h2><p class="sub">Tick habits as you finish them. Everything saves automatically.</p>
  <div class="row"><div class="seg">${['day','week','month'].map(m=>`<button class="${ui.mode==m?'on':''}" data-a="mode" data-m="${m}">${m[0].toUpperCase()+m.slice(1)}</button>`).join('')}</div>
  <button class="ghost" data-a="step" data-n="-1">‹ Previous</button><button class="ghost" data-a="step" data-n="1">Next ›</button><button class="ghost" data-a="todaybtn">Today</button><span class="sp"></span><button class="btn" data-a="hadd">+ Add habit</button></div>
  <div class="card"><table><tr><th>Habit</th>${head}<th>Done</th><th></th></tr>${rows}
  <tr><th>Daily total</th>${ds.map(d=>`<th>${pc(dayPct(d))}</th>`).join('')}<th>${pc(avg(ds))}</th><th></th></tr></table></div>`;
};

V.work=()=>{
  const d=ui.wd,t=today(),lab=d==t?'Today':d==addDays(t,-1)?'Yesterday':d==addDays(t,1)?'Tomorrow':DAYS[(parse(d).getDay()+6)%7];
  const cards=S.groups.map(g=>{const all=g.items.length&&g.items.every(i=>wl(d)[i.id]);
    const rows=g.items.map(i=>`<tr class="${wl(d)[i.id]?'done':''}"><td style="width:30px"><input type="checkbox" data-a="wtick" data-d="${d}" data-i="${i.id}" ${wl(d)[i.id]?'checked':''}></td><td class="l">${esc(i.name)}<div class="ex">${esc(i.notes)}</div></td><td>${esc(i.sets)}×${esc(i.reps)}</td><td>${esc(i.dur)} min</td><td>rest ${esc(i.rest)}s</td><td><button class="sm" data-a="wedit" data-g="${g.id}" data-i="${i.id}">Edit</button></td><td><button class="sm" data-a="wdel" data-g="${g.id}" data-i="${i.id}" title="Delete exercise" aria-label="Delete exercise">🗑</button></td></tr>`).join('')||'<tr><td class="l ex">No exercises yet. Add one with “+ Exercise”.</td></tr>';
    return`<div class="card"><div class="row"><h3 style="margin:0">${esc(g.name)}</h3>${all?'<span class="tag" style="background:var(--green)">Done ✓</span>':''}<span class="sp"></span>${g.items.length?`<button class="ghost" data-a="wall" data-g="${g.id}">${all?'Clear all':'Mark all done'}</button>`:''}<button class="ghost" data-a="wadd" data-g="${g.id}">+ Exercise</button><button class="sm" data-a="secren" data-g="${g.id}">Rename</button><button class="sm" data-a="secdel" data-g="${g.id}" title="Delete section" aria-label="Delete section">🗑</button></div><table>${rows}</table></div>`}).join('');
  return`<h2>Workout planner</h2><p class="sub">Exercises are grouped by body part. Tick what you did, and add your own exercises or body-part sections (neck, biceps…).</p>
  <div class="row"><button class="ghost" data-a="wday" data-n="-1">‹</button><b>${lab}</b><button class="ghost" data-a="wday" data-n="1">›</button><button class="ghost" data-a="wday">Today</button><span class="sp"></span><button class="btn" data-a="secadd">+ Add body part</button></div>${cards}`;
};
V.profile=()=>{const p=S.profile,bmi=p.weight&&p.height?(p.weight/((p.height/100)**2)).toFixed(1):'–',v=(x,u='')=>x?esc(x)+u:'–';
  return`<h2>Profile</h2><p class="sub">Your details personalise the app and stay on this device.</p>
  <div class="stats"><div class="stat c0"><b>${v(p.name)}</b><span>Name</span></div><div class="stat c1"><b>${v(p.age)}</b><span>Age</span></div><div class="stat c2"><b>${v(p.weight,' kg')}</b><span>Weight</span></div><div class="stat c3"><b>${v(p.height,' cm')}</b><span>Height</span></div><div class="stat c4"><b>${bmi}</b><span>BMI</span></div><div class="stat c0"><b>${v(p.target,' kg')}</b><span>Target weight</span></div></div>
  <p class="ex">${p.gender?esc(p.gender)+' · ':''}Workout goal: ${S.set.wkGoal} days per week</p><div class="row"><button class="btn" data-a="profile">Edit profile</button></div>`};

V.prog=()=>{
  const t=today(),ws=wkStart(t);
  const planned=S.set.wkGoal;
  const doneDays=Object.keys(S.wlog).filter(dayDone);
  const w8=[...Array(8)].map((_,i)=>wkDates(addDays(ws,(i-7)*7)));
  const cons=w8.map(w=>({l:w[0].slice(5),v:Math.min(1,w.filter(dayDone).length/planned),t:w[0]+': '+w.filter(dayDone).length+'/'+planned+' workouts'}));
  const mins=w8.map(w=>w.reduce((a,d)=>a+wMins(d),0)+sessMins(w));const mx=Math.max(...mins,1);
  const mb=w8.map((w,i)=>({l:w[0].slice(5),v:mins[i]/mx,t:mins[i]+' min'}));
  const cnt=ty=>S.sessions.filter(s=>s.type==ty).length;
  const total=doneDays.reduce((a,d)=>a+wMins(d),0)+sessMins(S.sessions.map(s=>s.date));
  return`<h2>Exercise progress</h2><p class="sub">A day counts as a workout when you tick at least one exercise.</p>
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
    const p=dayPct(d),fut=d>t;
    const cls=fut?'f':p>=.7?'g':p>=.4?'y':(S.log[d]?'r':'');
    const w=dayDone(d)?'🏋️':'';
    return`<div class="day ${cls} ${ui.sel==d?'sel':''}" data-a="csel" data-d="${d}"><b>${+d.slice(8)}</b> ${w}<div>${fut?'':pc(p)}${!fut&&d<t&&p<.4?' ✗':''}</div></div>`}));
  const s=ui.sel,l=S.log[s]||{},ss=S.sessions.filter(x=>x.date==s);
  return`<h2>Calendar &amp; history</h2><p class="sub">Green is a strong day, yellow is partial, pink and ✗ is a missed day. 🏋️ marks a day with a logged workout.</p>
  <div class="row"><button class="ghost" data-a="cstep" data-n="-1">‹</button><h3 style="margin:0">${new Date(y,m-1,1).toLocaleDateString(undefined,{month:'long',year:'numeric'})}</h3><button class="ghost" data-a="cstep" data-n="1">›</button><button class="ghost" data-a="cstep" data-n="0">Today</button><span class="sp"></span><span class="ex">Month: ${pc(avg(ds))} habits · ${ds.filter(dayDone).length} workouts</span></div>
  <div class="card"><div class="cal">${DAYS.map(d=>`<div class="h">${d}</div>`).join('')}${cells.join('')}</div></div>
  <div class="card"><h3>${s}</h3><p><b>Habits:</b> ${S.habits.map(h=>`<span class="tag" style="background:${l[h.id]?'var(--green)':'var(--pink)'}">${l[h.id]?'✓':'✗'} ${esc(h.name)}</span>`).join(' ')}</p>
  <p><b>Workout:</b> ${dayDone(s)?allItems().filter(i=>wl(s)[i.id]).map(i=>esc(i.name)).join(', '):'none logged'}</p>${ss.length?`<p><b>Sessions:</b> ${ss.map(x=>esc(x.type)+' '+esc(x.mins)+' min').join(', ')}</p>`:''}</div>`;
};

V.goals=()=>`<h2>Personal goals</h2><p class="sub">Set targets for study, code, fitness and personal growth.</p><div class="row"><button class="btn" data-a="gadd">+ Add goal</button></div>
  <div class="grid">${S.goals.map(g=>`<div class="card"><div class="row"><span class="tag">${esc(g.cat)}</span><span class="tag" style="background:${g.status=='Completed'?'var(--green)':'var(--blue)'}">${g.status}</span></div><h3>${esc(g.title)}</h3><p class="ex">${esc(g.desc)}</p><p class="ex">${g.start||'?'} → ${g.target||'?'}</p>${prog(g.progress)}<p>${g.progress}%</p>
  <button class="ghost" data-a="gedit" data-i="${g.id}">Edit</button> <button class="ghost" data-a="gdone" data-i="${g.id}">${g.status=='Completed'?'Reopen':'Mark complete'}</button> <button class="sm" data-a="gdel" data-i="${g.id}">Delete</button></div>`).join('')||'<p class="ex">No goals yet.</p>'}</div>`;

V.data=()=>`<h2>Export &amp; data</h2><p class="sub">Your data lives in this browser. Export a backup now and then.</p>
  <div class="card"><div class="row"><button class="btn" data-a="expjson">Export JSON (full backup)</button><button class="btn" data-a="expcsv">Export CSV</button><button class="ghost" data-a="impjson">Import JSON backup</button><button class="ghost" data-a="reset">Reset to sample data</button></div></div>`;

V.steps=()=>{
  const t=today(),g=S.set.goal,s=stepsOf(t),km=x=>(x*S.set.stride/1e5).toFixed(2),kc=x=>Math.round(x*.04);
  const d7=[...Array(7)].map((_,i)=>addDays(t,i-6));
  const b=d7.map(d=>({l:DAYS[(parse(d).getDay()+6)%7],v:Math.min(1,stepsOf(d)/g),t:d+': '+stepsOf(d).toLocaleString()+' steps'}));
  const best=Math.max(0,...Object.keys(S.steps).map(stepsOf)),a7=Math.round(d7.reduce((a,d)=>a+stepsOf(d),0)/7);
  let run=0,x=stepsHit(t)?t:addDays(t,-1);while(stepsHit(x)){run++;x=addDays(x,-1)}
  return`<h2>Steps</h2><p class="sub">Count steps live with your phone's motion sensor, or add them from your watch or phone's health app.</p>
  <div class="grid"><div class="card" style="text-align:center">${ring(s/g,s.toLocaleString(),pc(Math.min(1,s/g))+' of '+g.toLocaleString()+' goal','#5aa9e6')}
   <p class="ex">${km(s)} km · ~${kc(s)} kcal</p>
   <div class="row" style="justify-content:center"><button class="btn" data-a="live">${live?'■ Stop live counting':'▶ Start live counting'}</button></div>
   <div class="row" style="justify-content:center"><button class="ghost" data-a="stepadd" data-n="-500">−500</button><button class="ghost" data-a="stepadd" data-n="500">+500</button><button class="ghost" data-a="stepadd" data-n="1000">+1000</button><button class="ghost" data-a="stepset">Set / log</button><button class="ghost" data-a="stepgoal">Goal</button></div>
   <p class="ex">${live?'🟢 Counting… keep this page open with the screen on and the phone in a pocket.':'Live counting works only while this page is open (browsers can’t count in the background).'}</p></div>
   <div><div class="stats"><div class="stat c2"><b>${a7.toLocaleString()}</b><span>7-day average</span></div><div class="stat c4"><b>${run} 🔥</b><span>Goal streak</span></div><div class="stat c3"><b>${best.toLocaleString()}</b><span>Best day</span></div></div>
   <div class="card"><h3>Last 7 days</h3>${bars(b)}</div></div></div>
  <div class="card"><h3>History</h3><table><tr><th>Date</th><th>Steps</th><th>Km</th><th>kcal</th><th>Goal</th></tr>${[...d7].reverse().map(d=>`<tr><td>${d}</td><td>${stepsOf(d).toLocaleString()}</td><td>${km(stepsOf(d))}</td><td>${kc(stepsOf(d))}</td><td>${stepsHit(d)?'✅':'–'}</td></tr>`).join('')}</table></div>`;
};

function render(){
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v==ui.v));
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
const grp=g=>S.groups.find(x=>x.id==g),findEx=(g,i)=>grp(g).items.find(x=>x.id==i);
const download=(name,text,type)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)};
const q=s=>`"${String(s??'').replace(/"/g,'""')}"`;

/* ---------- actions ---------- */
const A={
  nav:b=>{ui.v=b.dataset.v;render()},
  gowork:b=>{ui.wk=wkStart(b.dataset.d);ui.v='work';render()},
  tick:b=>{(S.log[b.dataset.d]??={})[b.dataset.h]=b.checked;commit()},
  mode:b=>{ui.mode=b.dataset.m;render()},
  step:b=>{const n=+b.dataset.n,d=parse(ui.d);
    if(ui.mode=='day')d.setDate(d.getDate()+n);else if(ui.mode=='week')d.setDate(d.getDate()+7*n);else{d.setDate(1);d.setMonth(d.getMonth()+n)}
    ui.d=fmt(d);render()},
  todaybtn:()=>{ui.d=today();render()},
  hadd:()=>form('Add habit',[{k:'name',l:'Habit',r:1},{k:'goal',l:'Goal (days per week)',t:'number',v:7}],o=>S.habits.push({id:uid(),name:o.name,goal:Math.min(7,+o.goal||7)})),
  hedit:b=>{const h=S.habits.find(x=>x.id==b.dataset.h);form('Edit habit',[{k:'name',l:'Habit',v:h.name,r:1},{k:'goal',l:'Goal (days per week)',t:'number',v:h.goal}],o=>{h.name=o.name;h.goal=Math.min(7,+o.goal||7)})},
  hdel:b=>{if(confirm('Delete this habit? Its past check-ins will no longer be counted.')){S.habits=S.habits.filter(x=>x.id!=b.dataset.h);commit()}},
  wtick:b=>{(S.wlog[b.dataset.d]??={})[b.dataset.i]=b.checked;commit()},
  wadd:b=>form('Add exercise',exFields(),o=>grp(b.dataset.g).items.push({id:uid(),...o})),
  wedit:b=>{const i=findEx(b.dataset.g,b.dataset.i);form('Edit exercise',exFields(i),o=>Object.assign(i,o))},
  wdel:b=>del('Exercise deleted',()=>{const g=grp(b.dataset.g);g.items=g.items.filter(x=>x.id!=b.dataset.i)}),
  wall:b=>{const d=ui.wd,g=grp(b.dataset.g),all=g.items.every(i=>wl(d)[i.id]);(S.wlog[d]??={});g.items.forEach(i=>S.wlog[d][i.id]=!all);commit()},
  wday:b=>{ui.wd=b.dataset.n?addDays(ui.wd,+b.dataset.n):today();render()},
  secadd:()=>form('Add body part / section',[{k:'name',l:'Name (e.g. Neck, Biceps, Shoulders)',r:1}],o=>S.groups.push({id:uid(),name:o.name,items:[]})),
  secren:b=>{const g=grp(b.dataset.g);form('Rename section',[{k:'name',l:'Name',v:g.name,r:1}],o=>{g.name=o.name})},
  secdel:b=>del('Section deleted',()=>{S.groups=S.groups.filter(x=>x.id!=b.dataset.g)}),
  profile:()=>form('Your profile',[{k:'name',l:'Name',v:S.profile.name,r:1},{k:'age',l:'Age',t:'number',v:S.profile.age},{k:'gender',l:'Gender',t:'select',o:['','Female','Male','Other'],v:S.profile.gender},{k:'height',l:'Height (cm)',t:'number',v:S.profile.height},{k:'weight',l:'Weight (kg)',t:'number',v:S.profile.weight},{k:'target',l:'Target weight (kg)',t:'number',v:S.profile.target},{k:'wkGoal',l:'Workout days per week (goal)',t:'number',v:S.set.wkGoal}],o=>{const{wkGoal,...p}=o;Object.assign(S.profile,p);S.set.wkGoal=Math.min(7,Math.max(1,+wkGoal||4))}),
  undo:()=>{if(snap){S=JSON.parse(snap);snap=null;commit();$('#toast').classList.remove('show')}},
  theme:()=>{const o=['auto','light','dark'];S.set.theme=o[(o.indexOf(S.set.theme)+1)%3];applyTheme();save()},
  stepadd:b=>{S.steps[today()]=Math.max(0,stepsOf(today())+ +b.dataset.n);commit()},
  stepset:()=>form('Log steps',[{k:'date',l:'Date',t:'date',v:today(),r:1},{k:'n',l:'Total steps for that day',t:'number',v:stepsOf(today())}],o=>{S.steps[o.date]=+o.n||0}),
  stepgoal:()=>form('Step settings',[{k:'goal',l:'Daily goal (steps)',t:'number',v:S.set.goal},{k:'stride',l:'Stride length (cm)',t:'number',v:S.set.stride}],o=>{S.set.goal=Math.max(1,+o.goal||8000);S.set.stride=+o.stride||75}),
  live:()=>live?stopLive():startLive(),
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
    Object.keys(S.wlog).sort().forEach(d=>allItems().forEach(i=>r.push(['workout',d,q(i.name),wl(d)[i.id]?1:0,q(i.dur+' min')].join(','))));
    S.sessions.forEach(s=>r.push(['session',s.date,q(s.type),s.mins,q(s.notes)].join(',')));
    S.goals.forEach(g=>r.push(['goal',g.start,q(g.title),g.progress,q(g.status+' target '+g.target)].join(',')));
    download('tracker-'+today()+'.csv',r.join('\n'),'text/csv');
  },
  impjson:()=>$('#file').click(),
  reset:()=>{if(confirm('Replace ALL your data with fresh sample data? Export a backup first if unsure.')){S=norm(seed());commit()}}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&A[b.dataset.a])A[b.dataset.a](b)});
$('#file').addEventListener('change',e=>{
  const f=e.target.files[0];if(!f)return;const r=new FileReader();
  r.onload=()=>{try{const s=JSON.parse(r.result);if(!s.habits||!s.plan)throw 0;if(confirm('Replace current data with this backup?')){S=norm(s);commit()}}catch(x){alert('That file is not a valid tracker backup.')}};
  r.readAsText(f);e.target.value='';
});
applyTheme();render();if(!S.profile.name)setTimeout(()=>A.profile(),400);
