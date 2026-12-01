const el = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const day = date => {
  const parts = new Intl.DateTimeFormat('en',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
  return ['year','month','day'].map(type=>parts.find(part=>part.type===type).value).join('-');
};
const offset = (value, n) => new Date(Date.parse(value + 'T12:00:00Z') + n*86400000).toISOString().slice(0,10);
const monday = value => offset(value,-((new Date(value+'T12:00:00Z').getUTCDay()+6)%7));
const today = day(new Date());
let week = monday(today);
const questions = [
  ['energy','Kaunsa kaam karte waqt time ka pata nahi chalta?','Coding, debugging, models evaluate karna, ya users se baat karna? Example likho.'],
  ['proof','Ab tak tumne kya independently banaya ya fix kiya?','Project, GitHub link, metric, ya kisi user ka feedback note karo.'],
  ['pain','Logon ki kaunsi repeat problem tumne khud dekhi hai?','Kaun face karta hai, kitni baar, aur aaj kaise solve karta hai?'],
  ['priority','Agale 90 din mein tumhari top priority kya hai?','Interview calls, deployable portfolio, ya pehla paid pilot? Apni reason likho.'],
  ['constraints','Kaunsa kaam tum apne schedule mein sustain kar sakte ho?','Weekly time aur budget ka use socho.']
];
const seed = {
  answers:{},
  paths:[
    {id:'java',title:'Java Backend Developer',kind:'Job path',need:'Teams ko reliable APIs, data workflows aur integrations maintain karne hote hain.',audience:'Product teams, service firms, SaaS startups',next:'Sample REST API mein pagination + tests add karo. 10 recent fresher JDs mein stack match count karo.',cost:0,hours:6},
    {id:'llm',title:'Generative AI / LLM Engineer',kind:'Job path',need:'Teams ko document search, workflow automation aur answer quality evaluation ki zaroorat ho sakti hai.',audience:'AI product teams, internal tooling teams',next:'RAG demo mein citations aur 20-question eval banao. Junior listings mein Python, deployment aur eval requirements tally karo.',cost:500,hours:8},
    {id:'ml',title:'Applied AI / ML Engineer',kind:'Job path',need:'Teams ko repeatable model evaluation, inference APIs aur error analysis chahiye.',audience:'Computer vision teams, applied ML startups',next:'Ek existing ML model ke failure cases aur inference latency record karo. 10 matching openings ya internships dekho.',cost:0,hours:6},
    {id:'coaching',title:'Coaching Inquiry Tracker',kind:'Business idea',need:'Missed inquiries aur delayed follow-ups se leads slip ho sakti hain.',audience:'Local coaching centre owners',next:'3 owners se lost leads aur existing tools poochho. Callback tracker demo dikha kar ₹499/month pilot quote test karo.',cost:500,hours:6},
    {id:'docs',title:'Document Q&A Assistant',kind:'Business idea',need:'Staff ko repeated policy ya onboarding questions ka verified answer chahiye ho sakta hai.',audience:'Small training teams and service businesses',next:'Public sample docs se cited demo banao. 3 buyers ke repeat questions aur ₹999 pilot ke paid intent ko log karo.',cost:1000,hours:8},
    {id:'report',title:'Spreadsheet Report Automation',kind:'Business idea',need:'Repeat weekly reports mein manual cleanup aur rework time le sakta hai.',audience:'Small agencies, operations teams',next:'Anonymized sample sheet par manual vs automated minutes measure karo. ₹750 setup quote par real response record karo.',cost:300,hours:5}
  ],
  experiments:[
    {id:'e1',title:'Spring Boot API polish',path:'java',status:'Planned',hours:4,cost:0,plan:'Kisi sample REST API mein pagination aur 3 integration tests add karo. README mein run steps likho.',outcome:'',interest:0,ability:0,need:0,signal:0},
    {id:'e2',title:'Cited RAG mini demo',path:'llm',status:'Planned',hours:5,cost:300,plan:'Public documents par 20 questions test karo. Citation correctness aur latency record karo.',outcome:'',interest:0,ability:0,need:0,signal:0},
    {id:'e3',title:'3 coaching owner interviews',path:'coaching',status:'Planned',hours:3,cost:0,plan:'Last missed follow-up ka example, current workflow aur paid pilot interest note karo.',outcome:'',interest:0,ability:0,need:0,signal:0}
  ],
  skills:[
    {id:'s1',title:'Java / Spring Boot',level:'Building projects',next:'REST API mein validation aur tests',proof:''},
    {id:'s2',title:'Python / ML evaluation',level:'Building projects',next:'Ek classifier ke false positives ka analysis',proof:''},
    {id:'s3',title:'LLM / RAG',level:'Exploring',next:'Citation accuracy ka baseline measure karo',proof:''},
    {id:'s4',title:'DSA & off-campus prep',level:'Building projects',next:'2 timed Java problems aur 5 tailored applications',proof:''}
  ],
  tasks:[
    {id:'t1',title:'Self-assessment ke 5 answers likho',date:today,hours:1,category:'Reflection',done:false},
    {id:'t2',title:'Spring Boot API ki 3 test cases likho',date:today,hours:1,category:'Build',done:false},
    {id:'t3',title:'5 fresher backend / AI roles shortlist karo',date:offset(week,4),hours:2,category:'Off-campus',done:false},
    {id:'t4',title:'Ek coaching owner ka follow-up workflow samjho',date:offset(week,5),hours:1,category:'Customer research',done:false}
  ],
  goals:[
    {id:'g1',title:'Pehle software pilot se income',kind:'Income',target:1000,current:0,date:offset(today,30),note:'Actual rupees received update karo.'},
    {id:'g2',title:'RAG evaluation questions complete karo',kind:'Learning',target:20,current:0,date:offset(today,14),note:'Unit: evaluated questions with citation checks.'},
    {id:'g3',title:'Tailored fresher applications',kind:'Learning',target:10,current:0,date:offset(today,14),note:'Unit: applications submitted.'}
  ]
};
const defaults = {title:'',stage:'Exploring',hours:10,budget:1000};
const key = 'career-compass-v1';
let state;
try { state = JSON.parse(localStorage.getItem(key)) || structuredClone(seed); } catch { state = structuredClone(seed); }
const hasProfile = () => Boolean(state.profile);
const workspace = () => state.profile || defaults;
const sections = [
  ['overview','⌂','Overview'],['assessment','◎','Self-assessment'],['experiments','⚗','Experiments'],['skills','◇','Skills'],['paths','▤','Paths & ideas'],['planner','▦','Weekly planner'],['goals','◉','Progress & goals'],['decision','⟡','Decision summary']
];
const money = value => '₹'+Number(value).toLocaleString('en-IN');
const intro = (title,desc,action='') => '<div class="between wrap intro"><div><h1>'+title+'</h1><p>'+desc+'</p></div>'+action+'</div>';
const btn = (group,label,id='') => '<button type="button" class="'+(id?'quiet':'')+'" data-edit="'+group+'" data-id="'+esc(id)+'">'+label+'</button>';
const link = (section,text) => '<a class="link" href="#'+section+'">'+text+'</a>';
const bar = (n,d) => '<div class="bar" role="progressbar" aria-label="Progress" aria-valuenow="'+Math.min(100,Math.round(d?n/d*100:0))+'"><span style="width:'+Math.min(100,d?n/d*100:0)+'%"></span></div>';
const empty = text => '<p class="empty">'+text+'</p>';
const rows = list => list.map(task=>'<div class="between row"><label class="check"><input type="checkbox" data-task="'+esc(task.id)+'" '+(task.done?'checked':'')+'><span class="'+(task.done?'checked':'')+'">'+esc(task.title)+'</span></label>'+btn('tasks','Edit',task.id)+'</div><small class="muted">'+esc(task.date)+' · '+esc(task.hours)+'h · '+esc(task.category)+'</small>').join('');
const pathName = id => state.paths.find(x=>x.id===id)?.title || 'Unlinked';
const weekTasks = () => state.tasks.filter(t=>t.date>=week&&t.date<=offset(week,6)).sort((a,b)=>a.date.localeCompare(b.date));
const done = xs => xs.filter(x=>x.done).length;
const completed = () => state.experiments.filter(x=>x.status==='Completed');
const score = path => {
  const results = completed().filter(x=>x.path===path.id&&x.outcome.trim()&&['interest','ability','need','signal'].every(k=>Number(x[k])>=1));
  const total = results.reduce((sum,x)=>sum+(Number(x.interest)+Number(x.ability)+Number(x.need)+Number(x.signal))*5,0);
  return {path,results,value:results.length?Math.round(total/results.length):null};
};
const rankings = kind => state.paths.filter(p=>p.kind===kind).map(score).sort((a,b)=>(b.value??-1)-(a.value??-1));
const best = kind => rankings(kind).filter(x=>x.value!==null);
const summary = kind => {
  const list = best(kind);
  if (!list.length) return '<h3>'+kind+'</h3><p>Abhi evidence pending hai.</p><small class="muted">Ek linked experiment complete karo, outcome likho aur chaaron scores bharo.</small>';
  const leaders=list.filter(x=>x.value===list[0].value);
  return '<h3>'+kind+'</h3><strong class="accent">'+leaders.map(x=>esc(x.path.title)).join(' / ')+' · '+list[0].value+'/100</strong><p>'+leaders.map(x=>x.results.length+' scored · '+esc(x.results.at(-1).outcome)).join('<br>')+'</p>'+(leaders.length>1?'<small class="muted">Tie break karne ke liye ek focused experiment chalao.</small>':'<small class="muted">'+esc(leaders[0].path.next)+'</small>');
};
const stat = (icon,label,n,note) => '<article class="card stat"><span><i>'+icon+'</i>'+label+'</span><strong>'+n+'</strong><span>'+note+'</span></article>';
const views = {
  overview() {
    const profile=workspace(), tasks=weekTasks(), count=questions.filter(([id])=>state.answers[id]?.trim()).length, income=state.goals.filter(g=>g.kind==='Income').reduce((a,g)=>a+Number(g.current),0);
    return '<section class="hero"><div class="art" aria-hidden="true">⟡</div><div class="eyebrow">'+esc(profile.stage)+' &nbsp; / &nbsp; '+esc(profile.hours)+' HRS/WEEK &nbsp; / &nbsp; '+money(profile.budget)+' EXPERIMENT BUDGET</div><h1>Apni direction<br><span class="accent">khud discover karo.</span></h1><p>Apne interests aur skills test karo. Real outcomes se career aur software business ka next step choose karo.</p>'+(hasProfile()?'<button data-go="assessment">'+(count?'Assessment dekho':'Self-assessment shuru karo')+'</button>':'<button data-edit="profile">Apna workspace setup karo</button>')+'</section><div class="stats">'+stat('◎','Self-assessment',count+'/5','Answers saved')+stat('⚗','Experiments',completed().length+'/'+state.experiments.length,'Completed')+stat('▦','Weekly tasks',done(tasks)+'/'+tasks.length,'Tasks complete')+stat('₹','Income logged',money(income),'Income goals se')+'</div><div class="split"><section class="card"><div class="between"><h2>Is hafte ka plan</h2>'+link('planner','Planner kholo')+'</div>'+bar(done(tasks),tasks.length)+(rows(tasks.slice(0,4))||empty('Is hafte task add karo.'))+'</section><section class="card"><div class="between"><h2>Decision snapshot</h2>'+link('decision','Summary dekho')+'</div><div class="row">'+summary('Job path')+'</div><div class="row">'+summary('Business idea')+'</div></section></div>';
  },
  assessment(){
    return intro('Self-assessment','Specific examples likho. In answers se apne next experiments choose karo.')+'<form id="assessment"><div class="grid">'+questions.map(([id,q,h])=>'<article class="card"><label class="field"><strong>'+q+'</strong><span class="muted">'+h+'</span><textarea name="'+id+'" placeholder="Apna answer likho…">'+esc(state.answers[id])+'</textarea></label></article>').join('')+'</div><div class="section"><button>Answers save karo</button></div></form>';
  },
  experiments(){
    return intro('Experiments','Chhota test plan karo. Outcome log karo aur evidence ke basis par score do.',btn('experiments','＋ Experiment'))+'<div class="grid">'+state.experiments.map(x=>'<article class="card"><span class="pill">'+esc(x.status)+'</span><span class="pill">'+esc(pathName(x.path))+'</span><h2>'+esc(x.title)+'</h2><p class="details">'+esc(x.plan)+'</p><p><small>'+esc(x.hours)+'h · '+money(x.cost)+'</small></p>'+(x.outcome?'<p class="details"><strong class="accent">Outcome</strong><br>'+esc(x.outcome)+'</p>':'')+'<p><small>Interest '+(x.interest||'—')+' · Skill '+(x.ability||'—')+' · Need '+(x.need||'—')+' · Signal '+(x.signal||'—')+'</small></p>'+btn('experiments','Edit / log outcome',x.id)+'</article>').join('')+'</div>'+(state.experiments.length?'':empty('Pehla experiment add karo.'));
  },
  skills(){
    return intro('Skills','Har skill ke liye next practice task aur proof record karo.',btn('skills','＋ Skill'))+'<div class="grid">'+state.skills.map(x=>'<article class="card"><span class="pill">'+esc(x.level)+'</span><h2>'+esc(x.title)+'</h2><p>'+esc(x.next)+'</p>'+(x.proof?'<p class="details">Proof · '+esc(x.proof)+'</p>':'')+btn('skills','Edit skill',x.id)+'</article>').join('')+'</div>'+(state.skills.length?'':empty('Pehli skill add karo.'));
  },
  paths(){
    return intro('Paths & business ideas','Fresher roles aur software ideas side by side dekho. Starter needs aur pilot prices test karne ke hypotheses hain.',btn('paths','＋ Path / idea'))+'<div class="card table"><table><thead><tr><th>Option</th><th>Need & audience</th><th>Next validation</th><th>Effort / cost</th><th>Evidence score</th></tr></thead><tbody>'+state.paths.map(x=>{const s=score(x);return '<tr><td><span class="pill">'+esc(x.kind)+'</span><br><strong>'+esc(x.title)+'</strong><p></p>'+btn('paths','Edit',x.id)+'</td><td>'+esc(x.need)+'<p>'+esc(x.audience)+'</p></td><td>'+esc(x.next)+'</td><td>'+esc(x.hours)+'h · '+money(x.cost)+'</td><td>'+(s.value===null?'Pending':s.value+'/100')+'<br><small class="muted">'+s.results.length+' scored</small></td></tr>';}).join('')+'</tbody></table>'+(state.paths.length?'':empty('Pehla option add karo.'))+'</div><section class="card section"><h2>Market context</h2><p>Economic Survey 2025–26 India ke liye application-specific AI par focus discuss karta hai. ICRIER ki 2025 MSME survey digitalisation aur business outcomes compare karti hai. Apne target employers ke current openings aur buyers ke actual workflows ko separately verify karo.</p><a class="link" href="https://www.indiabudget.gov.in/economicsurvey/doc/echapter.pdf#page=615" target="_blank" rel="noopener noreferrer">Economic Survey 2025–26</a> &nbsp; <a class="link" href="https://icrier.org/publications/annual-survey-of-micro-small-and-medium-enterprises-msmes-in-india-the-role-of-digitalisation-in-enterprise-development/" target="_blank" rel="noopener noreferrer">ICRIER MSME survey</a></section>';
  },
  planner(){
    const tasks=weekTasks(), hours=tasks.reduce((a,t)=>a+Number(t.hours),0);
    return intro('Weekly planner','Build, learning, off-campus applications aur customer research ko week mein schedule karo.',btn('tasks','＋ Task'))+'<section class="card"><div class="between wrap"><label class="field week">Week of<input type="date" id="week" value="'+week+'"></label><div class="between"><button data-week="-7" class="quiet">Pichhla hafta</button><button data-week="7" class="quiet">Agla hafta</button></div></div><p>'+week+' se '+offset(week,6)+' · '+hours+'h planned · '+done(tasks)+'/'+tasks.length+' done</p>'+(hours>Number(workspace().hours)?'<p>Plan '+esc(workspace().hours)+'h/week se zyada hai. Tasks reschedule kar sakte ho.</p>':'')+bar(done(tasks),tasks.length)+(rows(tasks)||empty('Is week ke liye task add karo.'))+'</section>';
  },
  goals(){
    const spend=completed().reduce((a,x)=>a+Number(x.cost),0), planned=state.experiments.filter(x=>x.status!=='Completed').reduce((a,x)=>a+Number(x.cost),0);
    return intro('Progress & goals','Income received aur learning milestones update karo.',btn('goals','＋ Goal'))+'<div class="stats">'+stat('⚗','Experiments done',completed().length,'Across all paths')+stat('✓','Tasks done',done(state.tasks),'Across all weeks')+stat('₹','Completed experiment cost',money(spend),'Logged cost')+stat('₹','Open experiment cost',money(planned),'Budget '+money(workspace().budget))+'</div>'+(spend+planned>Number(workspace().budget)?'<p>Logged aur open experiment cost tumhare budget se zyada hai.</p>':'')+'<div class="grid">'+state.goals.map(g=>'<article class="card"><span class="pill">'+esc(g.kind)+'</span><h2>'+esc(g.title)+'</h2><strong>'+(g.kind==='Income'?money(g.current)+' / '+money(g.target):esc(g.current)+' / '+esc(g.target))+'</strong>'+bar(g.current,g.target)+'<p>'+esc(g.note)+'</p><p><small>Target date · '+esc(g.date||'Open')+'</small></p>'+btn('goals','Update goal',g.id)+'</article>').join('')+'</div>'+(state.goals.length?'':empty('Pehla goal add karo.'));
  },
  decision(){
    return intro('Decision summary','Completed experiments automatically update your shortlist.')+'<div class="split"><article class="card">'+summary('Job path')+'</article><article class="card">'+summary('Business idea')+'</article></div><section class="card section"><h2>Evidence ranking</h2><p>Interest, capability, need aur signal ko equal weight milta hai. Har score 1–5 hai. Linked completed experiments with written outcomes aur saare scores ka average /100 dikh raha hai. Fresher role ka signal matching openings ya screening feedback hai. Business ke liye buyer commitment ya actual payment stronger signal hai.</p>'+['Job path','Business idea'].flatMap(kind=>rankings(kind)).map(({path,value,results})=>'<div class="between row"><span>'+esc(path.title)+' <small class="muted">· '+esc(path.kind)+' · '+results.length+' scored</small></span><strong>'+(value===null?'Pending':value+'/100')+'</strong></div>').join('')+'</section><section class="card section"><h2>Self-assessment notes</h2>'+questions.filter(([id])=>state.answers[id]?.trim()).map(([id,q])=>'<div class="row"><h3>'+q+'</h3><p class="details">'+esc(state.answers[id])+'</p></div>').join('')+(!questions.some(([id])=>state.answers[id]?.trim())?empty('Assessment answers save karo, phir results ke saath review karo.'):'')+'</section>';
  }
};
const nameField = ['title','Naam','required'];
const fieldSets = {
  profile:[['title','Naam ya workspace name','required'],['stage','Career stage',['Exploring','Student','Fresher / job seeker','Working professional','Career switcher','Building a business']],['hours','Available hours per week','target'],['budget','Experiment budget (₹)','number']],
  experiments:[nameField,['path','Linked path / idea','path'],['status','Status',['Planned','In progress','Completed']],['hours','Time spent / estimated (hours)','number'],['cost','Cost (₹)','number'],['plan','Experiment plan','textarea'],['outcome','Outcome, numbers ya evidence link','textarea'],['interest','Interest · dobara karna chahoge?','rating'],['ability','Capability · kitna independently deliver kiya?','rating'],['need','Need · problem kitni repeat ya urgent hai?','rating'],['signal','Signal · matching job evidence ya buyer commitment','rating']],
  skills:[nameField,['level','Current level',['Exploring','Building projects','Can deliver independently','Can mentor']],['next','Next practice step','textarea'],['proof','Proof / example','textarea']],
  paths:[nameField,['kind','Type',['Job path','Business idea']],['need','Problem / need','textarea'],['audience','Employer / buyer','text'],['next','Validation test / next step','textarea'],['hours','Estimated effort (hours)','number'],['cost','Estimated cost (₹)','number']],
  tasks:[nameField,['date','Date','date'],['hours','Planned hours','number'],['category','Category',['Reflection','Build','Learning','Off-campus','Customer research','Other']]],
  goals:[nameField,['kind','Type',['Income','Learning']],['target','Target (₹ ya learning units)','target'],['current','Current (₹ ya learning units)','number'],['date','Target date','date'],['note','Unit, details ya evidence','textarea']]
};
const singular = {experiments:'experiment',skills:'skill',paths:'path / idea',tasks:'task',goals:'goal'};
let editing;
let timer;
function say(message){
  el('toast').textContent=message;
  clearTimeout(timer);
  timer=setTimeout(()=>el('toast').textContent='',3400);
}
let account = null;
let revision = 0;
let pending = false;
let writing = false;
const guestData = structuredClone(state);
let hasGuestData = false;
try { hasGuestData = Boolean(localStorage.getItem(key)); } catch {}

function persist(){
  if (account) {
    pending = true;
    void sync();
    return false;
  }
  try { localStorage.setItem(key,JSON.stringify(state)); return true; }
  catch { say('Browser storage unavailable. Changes is session tak rahenge.'); return false; }
}
function render(){
  const requested=location.hash.slice(1);
  const current=sections.some(([id])=>id===requested)?requested:'overview';
  const profile=workspace();
  const name=profile.title||'Your workspace';
  el('profile').innerHTML='<b>'+esc(name.slice(0,2).toUpperCase())+'</b><div>'+esc(name)+'<small>'+esc(profile.stage)+'</small></div>';
  el('section-name').textContent=sections.find(([id])=>id===current)[2];
  el('nav').innerHTML=sections.map(([id,icon,label])=>'<a href="#'+id+'" '+(id===current?'class="active" aria-current="page"':'')+'><i aria-hidden="true">'+icon+'</i>'+label+'</a>').join('');
  el('content').innerHTML=views[current]();
}
function field([key,label,type],item){
  const value=item[key]??(type==='date'?(today>=week&&today<=offset(week,6)?today:week):type==='target'?1:0);
  let input;
  const rating=[['0','Select score'],['1','1 · Weak'],['2','2 · Limited'],['3','3 · Moderate'],['4','4 · Strong'],['5','5 · Very strong']];
  const opts=Array.isArray(type)?type.map(x=>[x,x]):type==='rating'?rating:type==='path'?[['','Choose an option'],...state.paths.map(x=>[x.id,x.title])]:null;
  if(opts) input='<select name="'+key+'">'+opts.map(([id,text])=>'<option value="'+esc(id)+'" '+(String(value)===id?'selected':'')+'>'+esc(text)+'</option>').join('')+'</select>';
  else if(type==='textarea') input='<textarea name="'+key+'">'+esc(item[key])+'</textarea>';
  else if(type==='number'||type==='target') input='<input type="number" required min="'+(type==='target'?1:0)+'" step="any" name="'+key+'" value="'+esc(value)+'">';
  else input='<input name="'+key+'" type="'+(type==='date'?'date':'text')+'" value="'+esc(type==='date'?value:item[key])+'" '+(type==='required'||type==='date'?'required':'')+'>';
  return '<label class="field">'+label+input+'</label>';
}
function openEditor(group,id){
  const item=group==='profile'?workspace():state[group].find(x=>x.id===id);
  editing={group,item};
  el('form-title').textContent=group==='profile'?'Workspace setup':(item?'Edit ':'Naya ')+singular[group];
  el('fields').innerHTML=fieldSets[group].map(f=>field(f,item||{})).join('');
  el('remove').hidden=!item||group==='profile';
  if(group==='profile') el('fields').insertAdjacentHTML('beforeend','<p><small>Tumhari entries isi browser mein save hoti hain. Browser data clear karne par entries delete ho jayengi.</small></p>');
  el('editor').showModal();
}
document.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button) return;
  const {go,edit,id,week:shift}=button.dataset;
  if(go) location.hash=go;
  if(edit) openEditor(edit,id);
  if(shift){week=offset(week,Number(shift));render();}
});
document.addEventListener('change',event=>{
  const input=event.target;
  if(input.dataset.task){
    const task=state.tasks.find(x=>x.id===input.dataset.task);
    task.done=input.checked;
    persist();
    render();
    [...document.querySelectorAll('[data-task]')].find(x=>x.dataset.task===task.id)?.focus();
  }
  if(input.id==='week'&&input.value){week=monday(input.value);render();}
});
document.addEventListener('submit',event=>{
  if(event.target.id!=='assessment') return;
  event.preventDefault();
  state.answers=Object.fromEntries(new FormData(event.target));
  if(persist()) say('Answers saved');
  render();
});
el('settings').onclick=()=>openEditor('profile');
el('quick').onclick=()=>openEditor('experiments');
el('close').onclick=()=>el('editor').close();
el('remove').onclick=()=>{
  const {group,item}=editing;
  if(group==='profile'||!item||!confirm('Is entry ko delete karein?')) return;
  state[group]=state[group].filter(x=>x.id!==item.id);
  if(group==='paths') state.experiments.forEach(x=>{if(x.path===item.id)x.path='';});
  el('editor').close();
  if(persist()) say('Entry deleted');
  render();
};
el('form').onsubmit=event=>{
  event.preventDefault();
  const {group,item}=editing;
  const data=Object.fromEntries(new FormData(event.target));
  if(!data.title.trim()){
    const title=event.target.elements.title;
    title.setCustomValidity('Naam likho');
    title.reportValidity();
    title.oninput=()=>title.setCustomValidity('');
    return;
  }
  for(const [key,,type] of fieldSets[group]){
    if(['number','rating','target'].includes(type)) data[key]=Number(data[key]);
    else data[key]=data[key].trim();
  }
  if(group==='profile') state.profile=data;
  else if(item) Object.assign(item,data);
  else state[group].push({...data,id:crypto.randomUUID(),...(group==='tasks'?{done:false}:{})});
  el('editor').close();
  if(persist()) say('Changes saved');
  render();
};
function setStatus(message, retry=false){
  el('account-status').textContent = message;
  el('retry-sync').hidden = !retry;
}

async function sync(){
  if (writing || !pending) return;
  writing = true;
  pending = false;
  setStatus('Account mein save ho raha hai…');
  try {
    const response = await fetch('/api/workspace', {
      method:'PUT',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({account,revision,data:state})
    });
    if (response.status === 409) {
      pending = true;
      setStatus('Workspace doosri tab ya device par badla hai. Apne unsaved changes note karke page reload karo.');
      return;
    }
    if (response.status === 413) {
      pending = true;
      setStatus('Workspace size limit se bada hai. Kuch notes chhote karke dobara save karo.');
      return;
    }
    if (!response.ok) throw new Error('Save failed');
    revision = (await response.json()).revision;
    el('import-guest').hidden = true;
    if (!pending) setStatus('Account mein saved');
  } catch {
    pending = true;
    setStatus('Account sync failed. Is tab ko khula rakho aur Retry sync dabao.',true);
    return;
  } finally {
    writing = false;
  }
  if (pending) void sync();
}

function startWorkspace(){
  el('content').inert = false;
  el('settings').disabled = false;
  el('quick').disabled = false;
  render();
}

async function loadWorkspace(){
  try {
    const response = await fetch('/api/workspace',{cache:'no-store'});
    const link = el('account-link');
    if (response.status === 401) {
      setStatus('Guest mode · Data isi browser mein saved');
      link.href='/signin-with-chatgpt?return_to=%2F';
      link.textContent='Sign in with ChatGPT';
    } else {
      if (!response.ok) throw new Error('Load failed');
      const saved = await response.json();
      account = saved.account;
      revision = saved.revision;
      state = saved.data ?? structuredClone(seed);
      setStatus(revision ? 'Account mein saved' : 'Signed in · Changes account mein save honge');
      link.href='/signout-with-chatgpt?return_to=%2F';
      link.textContent='Sign out';
      el('import-guest').hidden = !hasGuestData || revision !== 0;
    }
    link.hidden=false;
    startWorkspace();
  } catch {
    setStatus('Workspace load nahi hua. Retry sync dabao.',true);
  }
}

el('retry-sync').onclick=()=> account ? void sync() : void loadWorkspace();
el('import-guest').onclick=()=>{
  if (!account || revision || pending || writing) return;
  state = structuredClone(guestData);
  render();
  persist();
};
el('account-link').onclick=event=>{
  if (account && (pending || writing)) {
    event.preventDefault();
    say('Sign out se pehle changes sync karo.');
  }
};
window.addEventListener('beforeunload',event=>{
  if (account && (pending || writing)) {event.preventDefault();event.returnValue='';}
});
window.addEventListener('hashchange',()=>{
  if (!el('content').inert) render();
  window.scrollTo(0,0);
});
el('settings').disabled = true;
el('quick').disabled = true;
void loadWorkspace();
