const $ = s => document.querySelector(s);
const STORE="personal-command-centre-v1";
const DAYS=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const defaultRoutine=[
 ["04:15","Wake up","Get out of bed, water, make bed"],
 ["04:30","Morning light & coffee","A little time outside as daylight allows"],
 ["05:00","Breakfast & personal time","Eat, plan the day, avoid morning scrolling"],
 ["06:30","Get ready for work","Wash, dress, pack food and essentials"],
 ["07:20","Leave for work","Commute"],
 ["07:30","Work","Workday; take breaks and stay hydrated"],
 ["17:30","Get home","Approximate finish; varies with work"],
 ["17:40","Quick shower & reset","Short shower after work if needed"],
 ["18:00","Dinner & decompress","Eat and prepare for training / recovery"],
 ["19:00","Gym or recovery","Follow weekly split; keep rest days restful"],
 ["20:15","Post-gym shower & prepare","Shower, set out clothes, prep tomorrow"],
 ["20:45","Wind down","Phone away from morning routine; calm evening"],
 ["21:00","Sleep target","Aim for a consistent bedtime"]
];
const GYM_OPTIONS=[["rest","Rest day"],["upper","Upper body"],["lower","Lower body"]];
const DEFAULT_GYM_SCHEDULE=["rest","upper","lower","rest","upper","rest","lower"];
function normalizeGymDay(v){return v==="upperA"||v==="upperB"?"upper":v==="lowerA"||v==="lowerB"?"lower":GYM_OPTIONS.some(x=>x[0]===v)?v:"rest"}
function gymSchedule(){return Array.isArray(data.gymSchedule)&&data.gymSchedule.length===7?data.gymSchedule.map(normalizeGymDay):DEFAULT_GYM_SCHEDULE.slice()}
function gymDayLabel(value){return GYM_OPTIONS.find(x=>x[0]===normalizeGymDay(value))?.[1]||"Rest day"}
function gymDayDescription(value){value=normalizeGymDay(value);return value==="rest"?"Recovery; no gym":value==="upper"?"Upper-body session":"Lower-body session"}
const seedTasks=[
 {id:"t1",title:"Drink water and get morning light",category:"Daily",priority:"Normal",days:[0,1,2,3,4,5,6],done:{}},
 {id:"t2",title:"Eat planned meals",category:"Daily",priority:"Normal",days:[0,1,2,3,4,5,6],done:{}},
 {id:"t3",title:"Prepare clothes and essentials for tomorrow",category:"Evening",priority:"Normal",days:[0,1,2,3,4,5,6],done:{}},
 {id:"t4",title:"Complete planned workout or recovery",category:"Fitness",priority:"Normal",days:[0,1,2,3,4,5,6],done:{}}
];
const seedProjects=[
 {id:"p1",name:"Brisbane home purchase",description:"Build deposit and emergency savings; research suitable properties.",status:"Active",tasks:["Maintain house savings habit","Build emergency fund","Progress toward higher-paying government office role"].map(title=>({id:uid(),title,done:false}))},
 {id:"p2",name:"R31 Skyline project",description:"Keep the 1989 Skyline reliable and develop the retro JDM dashboard concept.",status:"Active",tasks:["Work through maintenance items","Plan dashboard build"].map(title=>({id:uid(),title,done:false}))},
 {id:"p3",name:"Fitness & physique",description:"Build a lean, athletic physique with consistent training, nutrition and sleep.",status:"Active",tasks:["Follow weekly gym split","Track progress consistently"].map(title=>({id:uid(),title,done:false}))}
];
function uid(){return "x"+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function defaults(){return {routine:defaultRoutine.map((x,i)=>({id:"r"+i,time:x[0],title:x[1],detail:x[2],days:[0,1,2,3,4,5,6]})),tasks:seedTasks.map(x=>({...x})),projects:seedProjects,reminders:{enabled:false,morning:"08:00",afternoon:"15:00",evening:"19:00"},lastReminder:{},history:{},gymLogs:{},gymMode:"hypertrophy",gymSelections:{upper:{warm:[1,2,3],cool:[1,2,3]},lower:{warm:[1,2,3],cool:[1,2,3]}},gymSchedule:DEFAULT_GYM_SCHEDULE.slice(),savings:{houseTarget:0,houseSaved:0,emergencyTarget:0,emergencySaved:0}}}
function migrate(x){const d=defaults();const out={...d,...x};out.routine=(out.routine||d.routine).map((r,i)=>({...r,id:r.id||"r"+i,days:Array.isArray(r.days)?r.days:[0,1,2,3,4,5,6]}));out.tasks=(out.tasks||[]).map(t=>({...t,priority:t.priority||"Normal",category:t.category||"General",days:Array.isArray(t.days)?t.days:[0,1,2,3,4,5,6],done:t.done&&typeof t.done==="object"?t.done:{}}));out.projects=(out.projects||[]).map(p=>({...p,tasks:(p.tasks||[]).map(t=>typeof t==="string"?{id:uid(),title:t,done:false}:{...t,id:t.id||uid(),done:!!t.done})}));out.savings={...d.savings,...(out.savings||{})};out.reminders={...d.reminders,...(out.reminders||{})};out.lastReminder=out.lastReminder||{};out.history=out.history||{};out.gymLogs=out.gymLogs||{};out.gymMode=out.gymMode||"hypertrophy";out.gymSelections=out.gymSelections||{upper:{warm:[1,2,3],cool:[1,2]},lower:{warm:[1,2,3],cool:[1,2]}};out.gymSchedule=Array.isArray(out.gymSchedule)&&out.gymSchedule.length===7?out.gymSchedule.map(normalizeGymDay):DEFAULT_GYM_SCHEDULE.slice();return out}
function load(){try{const raw=localStorage.getItem(STORE);return raw?migrate(JSON.parse(raw)):defaults()}catch(e){console.error("Could not load local data",e);return defaults()}}
let data=load(),saveError=false;
function persist(){try{localStorage.setItem(STORE,JSON.stringify(data));saveError=false;return true}catch(e){saveError=true;console.error(e);alert("Could not save. Your browser storage may be full or unavailable. Export a backup and free storage before continuing.");return false}}
function save(){if(persist())render()}
function dayKey(d=new Date()){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function todayTasks(){const dow=new Date().getDay();return data.tasks.filter(t=>!t.days||t.days.includes(dow))}
function isDone(t,date=dayKey()){return !!(t.done&&t.done[date])}
function setDone(id,v){const t=data.tasks.find(x=>x.id===id);if(!t)return;t.done=t.done||{};if(v)t.done[dayKey()]=true;else delete t.done[dayKey()];save();if(v&&window.ccTaskFeedback)window.ccTaskFeedback(id)}
function currentGym(){const d=new Date().getDay(),v=gymSchedule()[d];return [["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][d],gymDayLabel(v),gymDayDescription(v)]}
function greeting(){const h=new Date().getHours();return h<12?"Good morning.":h<18?"Good afternoon.":"Good evening."}
function fmtDate(){return new Intl.DateTimeFormat("en-AU",{weekday:"short",day:"numeric",month:"short",timeZone:"Australia/Brisbane"}).format(new Date())}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function safeDate(s){if(!s)return null;const d=new Date(s+"T12:00:00");return Number.isNaN(d.getTime())?null:d}
function priorityRank(p){return ({Urgent:0,High:1,Normal:2,Low:3})[p]??2}
function taskHTML(t){const due=safeDate(t.dueDate),late=due&&t.dueDate<dayKey()&&!isDone(t),dueText=due?due.toLocaleDateString("en-AU",{day:"numeric",month:"short"}):"";return '<div class="task '+(isDone(t)?"done":"")+'"><input type="checkbox" '+(isDone(t)?"checked":"")+' aria-label="Complete '+esc(t.title)+'" onchange="setDone(\''+esc(t.id)+'\',this.checked)"><div class="taskbody"><div class="taskname">'+esc(t.title)+'</div><div class="taskmeta">'+esc(t.category||"General")+' · '+esc(t.priority||"Normal")+(dueText?' · <span class="'+(late?"late":"")+'">'+(late?"Overdue · ":"Due ")+dueText+"</span>":"")+'</div>'+(t.notes?'<div class="small tasknotes">'+esc(t.notes)+'</div>':"")+'</div><div class="taskactions"><button class="btn ghost compact" onclick="editTask(\''+esc(t.id)+'\')">Edit</button><button class="btn ghost compact danger" onclick="deleteTask(\''+esc(t.id)+'\')">×</button></div></div>'}
function routineHTML(r,edit=false){return '<div class="routine-item"><div class="routine-time">'+esc(r.time)+'</div><div style="flex:1"><strong>'+esc(r.title)+'</strong><div class="small">'+esc(r.detail)+'</div><div class="taskmeta">'+(r.days||DAYS.map((_,i)=>i)).map(i=>DAYS[i]).join(" · ")+'</div></div>'+(edit?'<button class="btn ghost compact" onclick="editRoutine(\''+esc(r.id)+'\')">Edit</button>':"")+'</div>'}
function showView(v){document.querySelectorAll(".view").forEach(x=>x.classList.toggle("active",x.id===v));document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x.dataset.view===v));if(v==="progress")renderProgress();if(v==="gym")renderGym();window.scrollTo({top:0,behavior:document.documentElement.classList.contains("reduce-motion")?"auto":"smooth"})}
document.querySelectorAll(".tab[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
document.querySelectorAll("[data-open-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.openView)));
$("#taskFilter").addEventListener("change",render);$("#priorityFilter").addEventListener("change",render);
function openModal(title,html){$("#modalTitle").textContent=title;$("#modalBody").innerHTML=html;$("#modal").classList.add("open")}
function closeModal(){$("#modal").classList.remove("open")}
$("#closeModal").onclick=closeModal;$("#modal").addEventListener("click",e=>{if(e.target.id==="modal")closeModal()});
function daysPicker(selected){return '<div class="day-picker" id="daysPick">'+DAYS.map((d,i)=>'<label class="day-option"><input type="checkbox" value="'+i+'" '+(selected.includes(i)?"checked":"")+'> '+d+'</label>').join("")+'</div>'}
function pickedDays(){return [...$("#daysPick").querySelectorAll("input:checked")].map(x=>+x.value)}
function taskForm(t){const editing=!!t;const v=t||{};openModal(editing?"Edit task":"New task",'<label>Task</label><input class="field" id="fTitle" value="'+esc(v.title||"")+'" placeholder="What needs doing?"><label>Category</label><input class="field" id="fCat" value="'+esc(v.category||"General")+'"><label>Priority</label><select class="field" id="fPriority">'+["Low","Normal","High","Urgent"].map(p=>'<option '+((v.priority||"Normal")===p?"selected":"")+'>'+p+'</option>').join("")+'</select><label>Due date</label><input class="field" id="fDue" type="date" value="'+esc(v.dueDate||"")+'"><label>Notes</label><textarea class="field" id="fNotes" rows="3" placeholder="Optional details">'+esc(v.notes||"")+'</textarea><label>Repeat on</label>'+daysPicker(v.days||[0,1,2,3,4,5,6])+'<div class="btnrow" style="margin-top:16px"><button class="btn primary" id="saveTask">Save task</button>'+(editing?'<button class="btn danger" id="deleteTaskModal">Delete</button>':"")+'</div>');
 $("#saveTask").onclick=()=>{const title=$("#fTitle").value.trim(),days=pickedDays();if(!title){alert("Enter a task name.");return}if(!days.length){alert("Choose at least one repeat day.");return}const val={title,category:$("#fCat").value.trim()||"General",priority:$("#fPriority").value,dueDate:$("#fDue").value,notes:$("#fNotes").value.trim(),days};if(editing)Object.assign(v,val);else data.tasks.push({id:uid(),...val,done:{}});if(save())closeModal()};
 if(editing)$("#deleteTaskModal").onclick=()=>deleteTask(v.id,true)
}
function editTask(id){const t=data.tasks.find(x=>x.id===id);if(t)taskForm(t)}
function deleteTask(id,fromModal=false){const t=data.tasks.find(x=>x.id===id);if(!t)return;if(confirm('Delete "'+t.title+'"? This cannot be undone unless you restore a backup.')){data.tasks=data.tasks.filter(x=>x.id!==id);if(save()&&fromModal)closeModal()}}
window.editTask=editTask;window.deleteTask=deleteTask;window.setDone=setDone;
$("#addTask").onclick=()=>taskForm();$("#addTaskHome").onclick=()=>taskForm();
function editRoutine(id){const r=data.routine.find(x=>x.id===id);if(!r)return;openRoutineForm(r)}
function openRoutineForm(r){const editing=!!r,v=r||{time:"08:00",title:"",detail:"",days:[0,1,2,3,4,5,6]};openModal(editing?"Edit routine item":"Add routine item",'<label>Time</label><input class="field" id="rTime" type="time" value="'+esc(v.time)+'"><label>Title</label><input class="field" id="rTitle" value="'+esc(v.title)+'"><label>Details</label><input class="field" id="rDetail" value="'+esc(v.detail)+'"><label>Show on</label>'+daysPicker(v.days||[0,1,2,3,4,5,6])+'<div class="btnrow" style="margin-top:15px"><button class="btn primary" id="saveRoutine">Save</button>'+(editing?'<button class="btn danger" id="deleteRoutine">Delete</button>':"")+'</div>');$("#saveRoutine").onclick=()=>{const time=$("#rTime").value,title=$("#rTitle").value.trim(),days=pickedDays();if(!time||!title||!days.length){alert("Enter a time, title and at least one day.");return}if(data.routine.some(x=>x.id!==v.id&&x.time===time&&x.days.some(d=>days.includes(d)))){if(!confirm("Another routine item uses this time on one or more selected days. Save anyway?"))return}Object.assign(v,{time,title,detail:$("#rDetail").value.trim(),days});if(!editing)data.routine.push({...v,id:uid()});data.routine.sort((a,b)=>a.time.localeCompare(b.time));if(save())closeModal()};if(editing)$("#deleteRoutine").onclick=()=>{if(confirm("Delete this routine item?")){data.routine=data.routine.filter(x=>x.id!==v.id);if(save())closeModal()}}}
$("#editRoutine").onclick=()=>openRoutineForm();window.editRoutine=editRoutine;
function projectForm(p){const editing=!!p,v=p||{name:"",description:"",status:"Active",tasks:[]};openModal(editing?"Edit project":"New project",'<label>Project name</label><input class="field" id="pName" value="'+esc(v.name)+'"><label>Description</label><textarea class="field" id="pDesc" rows="3">'+esc(v.description||"")+'</textarea><label>Status</label><select class="field" id="pStatus">'+["Active","On hold","Completed"].map(s=>'<option '+((v.status||"Active")===s?"selected":"")+'>'+s+'</option>').join("")+'</select><label>Project tasks (one per line)</label><textarea class="field" id="pTasks" rows="5">'+esc((v.tasks||[]).map(t=>t.title).join("\n"))+'</textarea><div class="small">Existing task completion is preserved when its title remains unchanged.</div><div class="btnrow" style="margin-top:15px"><button class="btn primary" id="saveProject">Save project</button>'+(editing?'<button class="btn danger" id="deleteProject">Delete</button>':"")+'</div>');$("#saveProject").onclick=()=>{const name=$("#pName").value.trim();if(!name){alert("Enter a project name.");return}const old=v.tasks||[],tasks=$("#pTasks").value.split("\n").map(s=>s.trim()).filter(Boolean).map(title=>old.find(t=>t.title===title)||{id:uid(),title,done:false});const val={name,description:$("#pDesc").value.trim(),status:$("#pStatus").value,tasks};if(editing)Object.assign(v,val);else data.projects.push({id:uid(),...val});if(save())closeModal()};if(editing)$("#deleteProject").onclick=()=>{if(confirm("Delete this project and its task list?")){data.projects=data.projects.filter(x=>x.id!==v.id);if(save())closeModal()}}}
window.editProject=id=>{const p=data.projects.find(x=>x.id===id);if(p)projectForm(p)};window.toggleProjectTask=(pid,tid,checked)=>{const p=data.projects.find(x=>x.id===pid),t=p?.tasks.find(x=>x.id===tid);if(t){t.done=checked;save()}};
$("#addProject").onclick=()=>projectForm();
function renderProjects(){$("#projectList").innerHTML=data.projects.length?data.projects.map(p=>{const done=p.tasks.filter(t=>t.done).length,total=p.tasks.length,pct=total?Math.round(done/total*100):0;return '<div class="project-card"><div class="row between"><strong>'+esc(p.name)+'</strong><span class="pill">'+esc(p.status||"Active")+'</span></div><div class="taskmeta">'+esc(p.description||"")+'</div><div class="progress"><span style="width:'+pct+'%"></span></div><div class="small">'+done+' of '+total+' project steps complete</div>'+(total?'<div class="project-steps">'+p.tasks.map(t=>'<label class="project-step"><input type="checkbox" '+(t.done?"checked":"")+' onchange="toggleProjectTask(\''+p.id+'\',\''+t.id+'\',this.checked)"><span class="'+(t.done?"strike":"")+'">'+esc(t.title)+'</span></label>').join("")+'</div>':"")+'<button class="btn ghost compact" onclick="editProject(\''+p.id+'\')">Edit project</button></div>'}).join(""):'<div class="empty">No projects yet.</div>'}
function renderProgress(){const keys=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return dayKey(d)}),rows=keys.map(k=>{const applicable=data.tasks.filter(t=>!t.days||t.days.includes(new Date(k+"T12:00:00").getDay()));const done=applicable.filter(t=>isDone(t,k)).length;return {k,done,total:applicable.length,pct:applicable.length?Math.round(done/applicable.length*100):0}});const total=rows.reduce((a,r)=>a+r.total,0),completed=rows.reduce((a,r)=>a+r.done,0);$("#progressStats").innerHTML='<div class="grid2"><div class="card"><div class="small">7-day completion</div><div class="metric">'+(total?Math.round(completed/total*100):0)+'%</div><div class="small">'+completed+' / '+total+' task instances</div></div><div class="card"><div class="small">Active projects</div><div class="metric">'+data.projects.filter(p=>p.status==="Active").length+'</div><div class="small">'+data.projects.length+' total projects</div></div></div>'+rows.map(r=>'<div class="history-row"><div class="row between"><strong>'+new Date(r.k+"T12:00:00").toLocaleDateString("en-AU",{weekday:"short",day:"numeric",month:"short"})+'</strong><span class="small">'+r.done+'/'+r.total+' · '+r.pct+'%</span></div><div class="progress"><span style="width:'+r.pct+'%"></span></div></div>').join("");const completedDates=new Set(data.tasks.flatMap(t=>Object.keys(t.done||{}).filter(k=>t.done[k])));$("#gymStats").innerHTML='<div class="card"><div class="small">Workout split</div>'+gymSchedule().map((v,i)=>'<div class="routine-item"><div style="flex:1"><strong>'+["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][i]+' · '+gymDayLabel(v)+'</strong><div class="small">'+gymDayDescription(v)+'</div></div></div>').join("")+'</div><p class="small">Task history is stored locally. Gym sessions are not automatically marked complete; use a Fitness task to track them.</p>'}

const gymProgram={
 upper:{
  title:"Upper Body Session",
  exercises:["Chest Press","Seated Row","Shoulder Press","Lat Pulldown","Bicep Curl","Triceps Extension","Rotary Torso"],
  warm:[["Cardio","5–10 minutes","Bike, treadmill, cross trainer, stairmaster or rower"],["Arm Circles","8 reps","Forward, back and alternating; start small and gradually increase"],["Stick Shoulder Rotations & Dislocates","10 reps each side","Hold a stick with a wide grip and move it slowly overhead and behind you"],["Bent Over Thoracic Rotations","10 reps each side","Hinge forward, rotate your chest and reach one arm upward"],["Lying I-Raise, Y-Raise & W-Raise","10 reps each","Lie face down and lift arms in I, Y and W positions"],["Thread-the-Needle","8 reps each side","On hands and knees, reach one arm underneath your chest, then rotate it open"],["Dead Hang","20–30 seconds","Hang from a secure pull-up bar with shoulders controlled"]],
  cool:[["Cardio","5–10 minutes","Easy bike, treadmill, cross trainer, stairmaster or rower"],["Lying Pec","20 sec each side × 2","Lie on your back with one arm open to the side; keep the stretch gentle"],["Wall Shoulder Flexion","20 sec each side × 2","Face a wall and slide your arms upward without arching your lower back"],["Arm Crossover","20 sec each side × 2","Bring one arm across your chest and support it with the opposite arm"],["Wall Bicep","20 sec each side × 2","Place your palm on a wall with the arm extended and gently turn away"],["Tricep Overhead","20 sec each side × 2","Raise one arm, bend the elbow and gently guide it with the other hand"]]
 },
 lower:{
  title:"Lower Body Session",
  exercises:["Leg Press","Leg Extension","Prone Leg Curl","Glute","Low Back","Abdominal","Adductor/Abductor"],
  warm:[["Cardio","5–10 minutes","Bike, treadmill, cross trainer, stairmaster or rower"],["Leg Swings","8 reps each leg","Swing forward/back, side-to-side and backward with control"],["Wall March","10 reps each leg","Face a wall, brace lightly and alternate lifting your knees"],["World’s Greatest Stretch","8 reps each side","Step into a long lunge, lower your hips and rotate/reach upward"],["Hip 90-90","8 reps each side","Sit with both knees bent at about 90 degrees and rotate them side to side"],["Touch the Grass","8 reps each side","Hinge at the hips and reach toward the floor with control"],["Single-Leg RDL Bodyweight","8 reps each side","Balance on one leg, hinge forward and extend the other leg behind you"]],
  cool:[["Cardio","5–10 minutes","Easy bike, treadmill, cross trainer, stairmaster or rower"],["Lying Leg Over","20 sec each side × 2","Lie on your back and guide one bent knee across your body"],["Lying Figure 4","20 sec each side × 2","Cross one ankle over the opposite thigh and draw the legs toward you"],["Seated Hamstring","20 sec each side × 2","Sit with one leg extended and hinge forward from the hips"],["Standing Quadriceps","20 sec each side × 2","Stand tall, hold one ankle behind you and keep knees close"],["Standing Calf","20 sec each side × 2","Place hands on a wall, step one foot back and press its heel down"]]
 }
};
const gymModes={
 strength:{label:"Strength",tempo:"3.1.3",reps:"8–10",sets:3,rest:"60 seconds",rpe:"8–10 RPE"},
 hypertrophy:{label:"Hypertrophy",tempo:"4.1.4",reps:"10–12",sets:3,rest:"30 seconds",rpe:"6–8 RPE"}
};
function gymSplitForDay(d=new Date().getDay()){const v=gymSchedule()[d];return v==="rest"?"rest":v.startsWith("upper")?"upper":"lower"}
function setGymDay(day,value){if(day<0||day>6||!GYM_OPTIONS.some(x=>x[0]===value))return;data.gymSchedule=gymSchedule().slice();data.gymSchedule[day]=value;if(persist()){render();if($("#gym")?.classList.contains("active"))renderGym()}}
window.setGymDay=setGymDay;
function gymSessionKey(){return dayKey()+"_"+gymSplitForDay()+"_"+(data.gymMode||"hypertrophy")}
function gymLog(){data.gymLogs=data.gymLogs||{};const k=gymSessionKey();if(!data.gymLogs[k])data.gymLogs[k]={warm:[],exercise:{},cool:[]};return data.gymLogs[k]}
function gymCheck(section,index,checked,setIndex){const log=gymLog();if(section==="exercise"){const name=String(index);log.exercise[name]=log.exercise[name]||[];log.exercise[name][setIndex]=checked}else{const arr=log[section]||[];if(checked&&!arr.includes(index))arr.push(index);if(!checked)log[section]=arr.filter(x=>x!==index);else log[section]=arr}persist();renderGym()}
function setGymMode(mode){if(!gymModes[mode])return;data.gymMode=mode;persist();renderGym()}
function gymExerciseGuide(name){
 const n=name.toLowerCase(),ink="#e9eee8",gold="#d5b36d",dim="#819087";
 const P=(d,col=ink,w=3)=>'<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 const H=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="6" fill="none" stroke="'+ink+'" stroke-width="2.5"/>';
 const M=d=>P(d,dim,3);let a="",b="",arrow="",setup="",cues="";
 if(n==="chest press"){a=M("M18 22V91 M18 82H79 M29 81V92 M58 81V92 M25 35V76")+H(43,34)+P("M43 41L43 65L54 77 M43 47L28 55L25 43 M43 47L57 56L65 43");b=M("M18 22V91 M18 82H79 M29 81V92 M58 81V92 M25 35V76")+H(43,34)+P("M43 41L43 65L54 77 M43 47L25 37L18 29 M43 47L64 37L72 29");arrow=P("M22 55L12 43",gold,2);setup="Set the seat so handles line up around mid-chest. Keep your back against the pad and feet flat.";cues="Press forward smoothly without locking your elbows. Return until you feel a comfortable chest stretch; keep shoulders down."}
 else if(n==="seated row"){a=M("M12 82H86 M20 82V91 M71 82V91 M18 25V76")+H(40,34)+P("M40 41L42 65L56 78 M40 47L25 57L15 55 M40 47L55 57L70 57")+M("M72 52H88");b=M("M12 82H86 M20 82V91 M71 82V91 M18 25V76")+H(40,34)+P("M40 41L42 65L56 78 M40 47L28 56L54 55 M40 47L54 56L74 55")+M("M72 52H88");arrow=P("M74 42L60 42",gold,2);setup="Sit tall with feet braced and knees slightly bent. Hold the handle with a neutral spine.";cues="Pull the handle toward your lower ribs, driving elbows back. Pause briefly, then extend your arms without rounding your back or rocking."}
 else if(n==="shoulder press"){a=M("M20 80H78 M27 80V91 M67 80V91 M22 28V77")+H(48,28)+P("M48 35V64L58 78 M48 42L28 52L28 34 M48 42L68 52L68 34");b=M("M20 80H78 M27 80V91 M67 80V91 M22 28V77")+H(48,28)+P("M48 35V64L58 78 M48 42L28 25L28 10 M48 42L68 25L68 10");arrow=P("M78 48V24",gold,2);setup="Adjust the seat so handles start around shoulder or ear height. Keep your back supported and feet planted.";cues="Press overhead in a controlled path, stopping before your elbows lock. Lower slowly; avoid arching your lower back."}
 else if(n==="lat pulldown"){a=M("M12 15H88 M20 15V90 M80 15V90 M20 84H80")+H(49,37)+P("M49 44V67L59 83 M49 49L31 31L24 17 M49 49L67 31L74 17")+M("M24 17H74");b=M("M12 15H88 M20 15V90 M80 15V90 M20 84H80")+H(49,37)+P("M49 44V67L59 83 M49 49L30 57L26 39 M49 49L68 57L72 39")+M("M26 39H72");arrow=P("M82 20V47",gold,2);setup="Secure your thighs under the pads. Take a grip slightly wider than shoulder width and sit tall with a small lean back.";cues="Pull the bar toward your upper chest by driving elbows down. Do not pull behind your neck or swing your torso."}
 else if(n==="bicep curl"){a=H(48,24)+P("M48 31V60L40 83 M48 60L58 83 M48 39L30 55L30 77 M48 39L66 55L66 77")+M("M24 78H72");b=H(48,24)+P("M48 31V60L40 83 M48 60L58 83 M48 39L30 55L42 37 M48 39L66 55L54 37")+M("M24 78H72");arrow=P("M25 70Q16 54 29 42",gold,2);setup="Sit or stand tall with elbows close to your sides. Hold the handles with palms facing up if the machine allows.";cues="Curl the handles toward your shoulders without moving your upper arms. Lower slowly and avoid swinging."}
 else if(n==="triceps extension"){a=H(48,24)+P("M48 31V60L40 83 M48 60L58 83 M48 39L30 25L30 47 M48 39L66 25L66 47")+M("M18 18V86 M18 18H78");b=H(48,24)+P("M48 31V60L40 83 M48 60L58 83 M48 39L30 47L30 75 M48 39L66 47L66 75")+M("M18 18V86 M18 18H78");arrow=P("M78 40V69",gold,2);setup="Set the cable or machine so your elbows begin bent and stay close to your sides.";cues="Extend your elbows to press the handle down. Keep upper arms still, then return slowly without letting the stack slam."}
 else if(n==="rotary torso"){a=M("M15 78H83 M22 78V90 M75 78V90 M50 30V75 M30 42H70")+H(50,19)+P("M50 25V57 M50 35L35 47 M50 35L65 47");b=M("M15 78H83 M22 78V90 M75 78V90 M50 30V75 M30 42H70")+H(55,19)+P("M55 25L48 57 M55 35L35 39 M55 35L72 50");arrow=P("M26 24Q12 39 27 54",gold,2);setup="Adjust the seat and torso pads so the machine's pivot aligns with your waist. Sit upright and brace gently.";cues="Rotate your torso through a small, comfortable range. Move slowly in both directions; do not yank, bounce or force the end range."}
 else if(n==="leg press"){a=M("M12 22L31 22L31 82 M31 82H85 M68 20L85 20 M76 20V37")+H(39,40)+P("M39 47L52 62L60 76 M39 47L27 63L24 77 M39 52L59 49L74 34");b=M("M12 22L31 22L31 82 M31 82H85 M68 20L85 20 M76 20V37")+H(39,40)+P("M39 47L52 62L60 76 M39 47L27 63L24 77 M39 52L47 42L67 34");arrow=P("M72 44L85 44",gold,2);setup="Place feet about shoulder-width apart on the platform. Keep your hips and lower back supported by the seat.";cues="Lower the platform until knees bend comfortably without your pelvis curling off the pad. Press through your whole foot; do not lock your knees."}
 else if(n==="leg extension"){a=M("M16 72H80 M26 72V87 M26 72L43 49 M43 49L67 49 M67 49V76")+H(42,24)+P("M42 31V49L61 50L68 76 M42 36L28 48L23 65");b=M("M16 72H80 M26 72V87 M26 72L43 49 M43 49L67 49 M67 49V76")+H(42,24)+P("M42 31V49L61 50L78 43 M42 36L28 48L23 65");arrow=P("M68 80Q82 72 82 57",gold,2);setup="Align your knee joint with the machine's pivot. Set the lower pad just above your ankles and sit back against the support.";cues="Straighten your knees smoothly without snapping them locked. Lower the weight slowly and keep your hips on the seat."}
 else if(n==="prone leg curl"){a=M("M12 74H86 M18 74V87 M78 74V87")+H(26,42)+P("M32 46L53 55L73 55L76 75 M53 55L42 72");b=M("M12 74H86 M18 74V87 M78 74V87")+H(26,42)+P("M32 46L53 55L73 55L62 37 M53 55L42 72");arrow=P("M82 72Q91 56 78 43",gold,2);setup="Lie face down with knees aligned to the machine pivot. Position the roller just above the backs of your ankles.";cues="Curl your heels toward your buttocks without lifting your hips. Lower the weight slowly and keep the movement controlled."}
 else if(n==="glute"){a=M("M10 78H88 M22 78V88 M76 78V88")+H(35,32)+P("M41 38L53 57L66 61 M53 57L45 78 M66 61L75 75 M41 42L25 57L18 68");b=M("M10 78H88 M22 78V88 M76 78V88")+H(35,32)+P("M41 38L53 57L66 61 M53 57L45 78 M66 61L86 43 M41 42L25 57L18 68");arrow=P("M69 36L86 36",gold,2);setup="If this is the glute kickback machine, position your hips against the support and place the working foot on the pad. Brace your torso.";cues="Drive the working leg backward by squeezing your glute. Keep your pelvis level and avoid arching your lower back. Use a short, controlled range."}
 else if(n==="low back"){a=M("M17 78H84 M27 78V89 M74 78V89 M26 40H67")+H(42,23)+P("M42 30L42 52L60 69 M42 39L25 50 M42 39L62 50");b=M("M17 78H84 M27 78V89 M74 78V89 M26 40H67")+H(42,23)+P("M42 30L42 52L43 77 M42 39L25 50 M42 39L62 50");arrow=P("M72 69Q82 53 68 40",gold,2);setup="Set the machine pivot around your hips and position the pad securely. Start with a neutral spine and brace your abdomen.";cues="Move through a comfortable hip-and-back extension range, finishing in a straight line. Do not over-arch or force the movement."}
 else if(n==="abdominal"){a=M("M16 18V86 M16 18H82 M22 80H80")+H(43,28)+P("M43 35L43 60L57 77 M43 42L27 55L18 45 M43 42L61 55L73 45");b=M("M16 18V86 M16 18H82 M22 80H80")+H(49,39)+P("M48 45L42 62L57 77 M48 48L31 59L25 49 M48 48L61 58L70 49");arrow=P("M76 38Q84 55 69 65",gold,2);setup="Adjust the seat and pads so you can brace comfortably. Keep your feet planted and hands on the handles or pads.";cues="Curl your ribs toward your pelvis by contracting your abs. Exhale as you crunch, then return slowly. Avoid pulling on your neck or jerking."}
 else if(n.includes("adductor")||n.includes("abductor")){a=M("M12 78H86 M20 78V89 M78 78V89")+H(48,22)+P("M48 29V54 M48 36L27 48 M48 36L69 48 M48 54L30 76 M48 54L66 76");b=M("M12 78H86 M20 78V89 M78 78V89")+H(48,22)+P("M48 29V54 M48 36L27 48 M48 36L69 48 M48 54L18 76 M48 54L78 76");arrow=P("M22 62L12 62 M74 62L84 62",gold,2);setup="Sit with your back supported and place your legs against the pads. Adjust the start position so the stretch is comfortable.";cues="Move the pads apart to train the outer hips (abduction), or bring them together to train the inner thighs (adduction). Use a controlled range and avoid bouncing."} else {a=M("M12 78H86 M20 78V89 M78 78V89")+H(48,22)+P("M48 29V54 M48 36L27 48 M48 36L69 48 M48 54L30 76 M48 54L66 76");b=M("M12 78H86 M20 78V89 M78 78V89")+H(48,22)+P("M48 29V54 M48 36L27 48 M48 36L69 48 M48 54L18 76 M48 54L78 76");arrow=P("M22 62L12 62 M74 62L84 62",gold,2);setup="Sit with your back supported and place your legs against the pads. Adjust the start position so the stretch is comfortable.";cues="Move the pads apart to train the outer hips (abduction), or bring them together to train the inner thighs (adduction). Use a controlled range and avoid bouncing."}
 const panel=(x,label,fig)=>'<rect x="'+x+'" y="2" width="146" height="112" rx="10" fill="#17221b" stroke="#35463a"/><text x="'+(x+9)+'" y="15" fill="'+gold+'" font-size="8" font-weight="700" letter-spacing="1">'+label+'</text><g transform="translate('+(x+13)+',14)">'+fig+'</g>';
 return {svg:'<svg viewBox="0 0 302 118" role="img" aria-label="Two-position exercise guide for '+esc(name)+'" width="100%" height="100%">'+panel(2,"START POSITION",a)+panel(154,"MOVEMENT",b)+'<path d="M147 56H155 M151 52L155 56L151 60" stroke="'+gold+'" stroke-width="2" fill="none"/>'+arrow+'</svg>',setup,cues};
}
function gymItemDone(section,index,log){return section==="exercise"?(log.exercise[String(index)]||[]).every(Boolean)&&((log.exercise[String(index)]||[]).length===3):(log[section]||[]).includes(index)}

function gymSelections(){data.gymSelections=data.gymSelections||{};for(const p of ["upper","lower"])if(!data.gymSelections[p])data.gymSelections[p]={warm:[1,2,3],cool:[1,2,3]};else{data.gymSelections[p].warm=data.gymSelections[p].warm||[1,2,3];data.gymSelections[p].cool=data.gymSelections[p].cool||[1,2,3];while(data.gymSelections[p].cool.length<3){const next=[1,2,3,4,5].find(i=>!data.gymSelections[p].cool.includes(i));if(next===undefined)break;data.gymSelections[p].cool.push(next)}};return data.gymSelections}
function gymHowToSvg(name){
 const n=name.toLowerCase(),line='#e9eee8',gold='#d5b36d',muted='#819087';
 const head=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="6" fill="none" stroke="'+line+'" stroke-width="2.5"/>';
 const path=(d,color=line,w=3)=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
 let p1="",p2="",arrows="";
 if(n.includes("arm circles")){p1=head(42,24)+path("M42 32V53 M42 37L17 37 M42 37L67 37 M42 53L29 78 M42 53L55 78");p2=head(42,24)+path("M42 32V53 M42 37L20 14 M42 37L64 14 M42 53L29 78 M42 53L55 78");arrows=path("M12 48Q4 29 18 17 M62 17Q78 29 70 48",gold,2)}
 else if(n.includes("stick shoulder")){p1=head(42,24)+path("M42 32V54 M42 38L15 38 M42 38L69 38 M12 32H72 M42 54L29 78 M42 54L55 78");p2=head(42,24)+path("M42 32V54 M42 38L20 10 M42 38L64 10 M16 8L68 8 M42 54L29 78 M42 54L55 78");arrows=path("M76 52Q87 31 72 15",gold,2)}
 else if(n.includes("thoracic")){p1=head(45,22)+path("M45 29L37 53 L19 59 M37 53L57 61 M37 53L31 79 M57 61L65 78");p2=head(49,22)+path("M49 29L37 53 L19 59 M37 53L66 35 M37 53L31 79 M57 61L65 78");arrows=path("M67 53Q81 41 73 26",gold,2)}
 else if(n.includes("i-raise")||n.includes("y-raise")||n.includes("w-raise")){p1=head(40,53)+path("M47 57L75 57 M56 57L55 77 M64 57L67 77 M52 56L30 64 M52 56L23 55");p2=head(40,53)+path("M47 57L75 57 M56 57L55 77 M64 57L67 77 M52 56L22 34 M52 56L19 31");arrows=path("M14 47Q9 32 21 24",gold,2)}
 else if(n.includes("thread")){p1=head(34,34)+path("M40 39L65 52L77 73 M49 45L23 60L18 77 M65 52L58 77 M65 52L84 66");p2=head(34,34)+path("M40 39L65 52L77 73 M49 45L23 60L18 77 M65 52L58 77 M65 52L82 24");arrows=path("M75 51Q91 39 84 24",gold,2)}
 else if(n.includes("dead hang")){p1=path("M10 13H80 M30 14V29 M60 14V29")+head(45,35)+path("M45 42V62 M30 29L45 42L60 29 M45 62L34 81 M45 62L57 81");p2=p1;arrows=path("M73 49V70 M69 65L73 71L77 65",gold,2)}
 else if(n.includes("leg swings")){p1=head(42,22)+path("M42 30V54 M42 37L26 48 M42 37L58 48 M42 54L31 78 M42 54L57 78");p2=head(42,22)+path("M42 30V54 M42 37L26 48 M42 37L58 48 M42 54L31 78 M42 54L72 43");arrows=path("M56 79Q78 67 76 48",gold,2)}
 else if(n.includes("wall march")){p1=head(42,22)+path("M42 30V55 M42 37L24 47 M42 37L58 47 M42 55L31 78 M42 55L57 78");p2=head(42,22)+path("M42 30V55 M42 37L24 47 M42 37L58 47 M42 55L31 78 M42 55L67 42L75 48");arrows=path("M67 65Q81 53 73 42",gold,2)}
 else if(n.includes("world")){p1=head(42,23)+path("M42 31L45 54L61 61 M45 54L26 62 M26 62L15 79 M61 61L71 79 M45 37L24 42 M45 37L61 25");p2=head(42,23)+path("M42 31L45 54L61 61 M45 54L26 62 M26 62L15 79 M61 61L71 79 M45 37L24 42 M45 37L57 7");arrows=path("M70 34Q83 20 69 9",gold,2)}
 else if(n.includes("90-90")){p1=head(42,22)+path("M42 30V51 M42 51L19 66L18 78 M42 51L66 65L68 78 M19 66L41 66");p2=head(42,22)+path("M42 30V51 M42 51L24 67L22 78 M42 51L69 58L77 70 M42 51L53 67");arrows=path("M18 50Q4 63 17 76 M70 76Q86 64 73 51",gold,2)}
 else if(n.includes("touch the grass")){p1=head(42,20)+path("M42 28V55 M42 36L24 46 M42 36L59 46 M42 55L31 79 M42 55L57 79");p2=head(52,32)+path("M47 39L27 55L12 70 M27 55L48 64 M48 64L62 80 M48 64L72 77 M47 39L33 34");arrows=path("M70 36Q82 49 68 61",gold,2)}
 else if(n.includes("single-leg")){p1=head(42,22)+path("M42 30V55 M42 37L24 47 M42 37L59 47 M42 55L31 78 M42 55L57 78");p2=head(52,30)+path("M47 37L31 53L17 64 M31 53L51 62 M51 62L62 80 M51 62L78 46 M47 37L32 32");arrows=path("M70 70Q83 57 81 42",gold,2)}
 else if(n.includes("lying pec")){p1=head(22,55)+path("M29 55H65 M40 55V76 M54 55V76 M43 55L42 32 M43 55L60 32");p2=head(22,55)+path("M29 55H65 M40 55V76 M54 55V76 M43 55L12 55 M43 55L78 55");arrows=path("M61 26Q75 17 83 31",gold,2)}
 else if(n.includes("shoulder flexion")){p1=head(42,22)+path("M42 30V55 M42 37L24 47 M42 37L59 47 M42 55L31 78 M42 55L57 78");p2=head(42,22)+path("M42 30V55 M42 37L28 9 M42 37L56 9 M42 55L31 78 M42 55L57 78");arrows=path("M70 47Q82 27 65 10",gold,2)}
 else if(n.includes("arm crossover")){p1=head(42,22)+path("M42 30V55 M42 37L14 37 M42 37L70 37 M42 55L31 78 M42 55L57 78");p2=head(42,22)+path("M42 30V55 M42 37L14 37 M42 37L58 48 M42 55L31 78 M42 55L57 78");arrows=path("M70 23Q57 15 49 29",gold,2)}
 else if(n.includes("wall bicep")){p1=head(42,22)+path("M42 30V55 M42 37L16 22 M42 37L64 22 M42 55L31 78 M42 55L57 78")+path("M12 8V78",muted,2);p2=head(42,22)+path("M42 30V55 M42 37L16 22 M42 37L64 22 M42 55L31 78 M42 55L57 78")+path("M12 8V78",muted,2);arrows=path("M64 47Q78 34 67 20",gold,2)}
 else if(n.includes("tricep")){p1=head(42,22)+path("M42 30V55 M42 37L23 46 M42 37L58 8 M42 55L31 78 M42 55L57 78");p2=head(42,22)+path("M42 30V55 M42 37L23 46 M42 37L54 23L67 35 M42 55L31 78 M42 55L57 78");arrows=path("M70 13Q83 26 72 39",gold,2)}
 else if(n.includes("leg over")){p1=head(22,56)+path("M29 56H62 M44 56L43 34L55 24 M44 56L63 34L74 24");p2=head(22,56)+path("M29 56H62 M44 56L43 34L55 24 M44 56L70 49L80 56");arrows=path("M76 27Q89 42 80 55",gold,2)}
 else if(n.includes("figure 4")){p1=head(22,56)+path("M29 56H62 M44 56L43 34L55 24 M44 56L61 40L72 28");p2=head(22,56)+path("M29 56H62 M44 56L43 34L55 24 M44 56L59 41L71 54");arrows=path("M75 25Q87 39 75 51",gold,2)}
 else if(n.includes("hamstring")){p1=head(42,22)+path("M42 30V55 M42 55L18 55L15 78 M42 55L63 55L67 78 M42 37L24 47 M42 37L59 47");p2=head(52,28)+path("M47 36L28 55L15 55L13 78 M28 55L61 55L67 78 M47 36L34 29");arrows=path("M68 39Q79 52 67 61",gold,2)}
 else if(n.includes("quadriceps")){p1=head(42,22)+path("M42 30V55 M42 37L24 47 M42 37L59 47 M42 55L31 78 M42 55L57 78");p2=head(42,22)+path("M42 30V55 M42 37L24 47 M42 37L59 47 M42 55L31 78 M42 55L59 59L48 40");arrows=path("M70 67Q82 55 70 43",gold,2)}
 else if(n.includes("calf")){p1=head(42,22)+path("M42 30V55 M42 37L24 47 M42 37L59 47 M42 55L31 78 M42 55L57 78");p2=head(42,22)+path("M42 30V55 M42 37L24 47 M42 37L59 47 M42 55L31 78 M42 55L69 78");arrows=path("M68 66Q78 56 69 46",gold,2)}
 else {p1=head(42,22)+path("M42 30V55 M42 37L24 47 M42 37L59 47 M42 55L31 78 M42 55L57 78");p2=head(42,22)+path("M42 30V55 M42 37L18 31 M42 37L66 31 M42 55L31 78 M42 55L57 78");arrows=path("M68 47Q79 32 68 18",gold,2)}
 const panel=(x,label,figure)=>'<rect x="'+x+'" y="2" width="140" height="112" rx="10" fill="#17221b" stroke="#35463a"/><text x="'+(x+9)+'" y="15" fill="'+gold+'" font-size="8" font-weight="700" letter-spacing="1">'+label+'</text><g transform="translate('+(x+23)+',12)">'+figure+'</g>';
 return '<svg viewBox="0 0 300 118" role="img" aria-label="Two-step movement guide for '+esc(name)+'" width="100%" height="100%">'+panel(2,"START",p1)+panel(158,"MOVEMENT",p2)+'<path d="M145 57H155 M151 53L155 57L151 61" stroke="'+gold+'" stroke-width="2" fill="none"/>'+arrows+'</svg>';
}
function gymOptionEditor(split,section,items,limit){const chosen=gymSelections()[split][section]||[];return '<div class="gym-option-group"><div class="row between"><strong>'+(section==="warm"?"Warm-up movements":"Cool-down stretches")+'</strong><span class="small">'+chosen.length+' / '+limit+' selected</span></div>'+items.slice(1).map((it,j)=>{const ix=j+1,yes=chosen.includes(ix),off=!yes&&chosen.length>=limit;return '<label class="gym-option"><input type="checkbox" '+(yes?"checked ":"")+(off?"disabled ":"")+'data-split="'+split+'" data-section="'+section+'" data-index="'+ix+'" onchange="setGymSelection(this.dataset.split,this.dataset.section,+this.dataset.index,this.checked)"><span class="gym-option-image">'+gymHowToSvg(it[0])+'</span><span class="gym-option-copy"><strong>'+esc(it[0])+'</strong><span class="small">'+esc(it[1])+'</span><span class="small">'+esc(it[2])+'</span></span></label>'}).join("")+'</div>'}
function setGymSelection(split,section,index,checked){if(!["upper","lower"].includes(split)||!["warm","cool"].includes(section))return;const arr=gymSelections()[split][section].slice(),limit=3;if(checked&&!arr.includes(index)){if(arr.length>=limit)return;arr.push(index)}else if(!checked){const n=arr.indexOf(index);if(n>=0)arr.splice(n,1)}data.gymSelections[split][section]=arr.sort((x,y)=>x-y);persist();renderGym()}
function toggleGymOptions(){data.gymOptionsOpen=!data.gymOptionsOpen;renderGym()}
window.setGymSelection=setGymSelection;window.toggleGymOptions=toggleGymOptions;

function gymChecklist(items,section,log,split){const picks=gymSelections()[split][section]||[];return [0,...picks].map(i=>{const it=items[i],done=gymItemDone(section,i,log);return '<div class="gym-check-card"><div class="gym-check-visual">'+gymHowToSvg(it[0])+'</div><label class="gym-check '+(done?"checked":"")+'"><input type="checkbox" '+(done?"checked":"")+' data-section="'+section+'" data-index="'+i+'" onchange="gymCheck(this.dataset.section,+this.dataset.index,this.checked)"><span class="gym-check-main"><strong>'+esc(it[0])+'</strong><span class="small">'+esc(it[1])+'</span><span class="small">'+esc(it[2]||"")+'</span></span></label></div>'}).join("")}

function gymExerciseCards(items,mode,log){return items.map((name,i)=>{const arr=log.exercise[String(i)]||[],complete=arr.filter(Boolean).length,g=gymExerciseGuide(name);return '<div class="gym-exercise"><div class="gym-exercise-top"><div class="gym-exercise-art">'+g.svg+'</div><div class="gym-ex-info"><strong>'+esc(name)+'</strong><div class="small">'+mode.reps+' reps · '+mode.sets+' sets · '+mode.tempo+' tempo</div><div class="gym-set-row">'+Array.from({length:mode.sets},(_,s)=>'<label class="gym-set"><input type="checkbox" '+(arr[s]?"checked":"")+' onchange="gymCheck(\'exercise\','+i+',this.checked,'+s+')"> Set '+(s+1)+'</label>').join("")+'</div></div><span class="gym-count">'+complete+'/'+mode.sets+'</span></div><div class="gym-exercise-instructions"><p><strong>Setup:</strong> '+esc(g.setup)+'</p><p><strong>Movement:</strong> '+esc(g.cues)+'</p></div></div>'}).join("")}
function renderGym(){
 const host=$("#gymContent");if(!host)return;
 const day=new Date().getDay(),split=gymSplitForDay(day),dayPlan=gymSchedule()[day],mode=gymModes[data.gymMode||"hypertrophy"];
 const dayName=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][day];
 if(split==="rest"){
 let next=null;
 for(let offset=1;offset<=7;offset++){const candidate=(day+offset)%7;if(gymSplitForDay(candidate)!=="rest"){next=candidate;break}}
 const nextText=next===null?"No workout is assigned this week yet.":"Your next session is "+["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][next]+": "+gymDayLabel(gymSchedule()[next])+".";
 host.innerHTML='<div class="card"><div class="eyebrow">'+dayName+'</div><h2>Recovery day</h2><p class="small">No gym session is scheduled today. '+nextText+'</p><button class="btn" onclick="showView(\'schedule\')">Edit weekly schedule</button></div>';
 return;
 }
 const plan=gymProgram[split],log=gymLog(),picks=gymSelections()[split],total=plan.exercises.length*mode.sets+1+picks.warm.length+1+picks.cool.length;
 const done=plan.exercises.reduce((n,_,i)=>n+(log.exercise[String(i)]||[]).filter(Boolean).length,0)+[0,...picks.warm].filter(i=>(log.warm||[]).includes(i)).length+[0,...picks.cool].filter(i=>(log.cool||[]).includes(i)).length;
 host.innerHTML='<div class="gym-day-hero"><div><div class="eyebrow">'+dayName+' · '+plan.title+'</div><div class="gym-completion">'+done+' / '+total+' checks complete</div><div class="progress"><span style="width:'+Math.round(done/total*100)+'%"></span></div></div><span class="pill">'+Math.round(done/total*100)+'%</span></div>'+
 '<div class="btnrow"><button class="btn" onclick="toggleGymOptions()">'+(data.gymOptionsOpen?"Hide warm-up/cool-down choices":"Choose warm-up & cool-down")+'</button></div>'+(data.gymOptionsOpen?'<div class="card gym-options-panel"><p class="small">Cardio is included automatically. Choose 3 of the 6 warm-up movements and 3 of the 5 cool-down stretches for this body split.</p>'+gymOptionEditor(split,"warm",plan.warm,3)+gymOptionEditor(split,"cool",plan.cool,2)+'</div>':"") +'<div class="gym-mode"><button class="btn '+(data.gymMode==="strength"?"primary":"")+'" onclick="setGymMode(\'strength\')">Strength</button><button class="btn '+((data.gymMode||"hypertrophy")==="hypertrophy"?"primary":"")+'" onclick="setGymMode(\'hypertrophy\')">Hypertrophy</button></div>'+
 '<div class="gym-program-grid"><div><span class="small">Tempo</span><strong>'+mode.tempo+'</strong></div><div><span class="small">Reps</span><strong>'+mode.reps+'</strong></div><div><span class="small">Sets</span><strong>'+mode.sets+'</strong></div><div><span class="small">Rest</span><strong>'+mode.rest+'</strong></div><div><span class="small">Intensity</span><strong>'+mode.rpe+'</strong></div></div>'+
 '<div class="notice">Use controlled repetitions and the target effort shown. Stop an exercise if it causes pain. The Abdominal and Rotary Torso machines are optional if they cause discomfort.</div>'+
 '<div class="section-head"><h2>Warm-up</h2><span class="small">Cardio + 3 chosen movements</span></div><div class="card">'+gymChecklist(plan.warm,"warm",log,split)+'</div>'+
 '<div class="section-head"><h2>Main workout</h2><span class="small">'+plan.exercises.length+' exercises</span></div><div class="card">'+gymExerciseCards(plan.exercises,mode,log)+'</div>'+
 '<div class="gym-rest-note">Rest '+mode.rest+' between sets · Target '+mode.rpe+' · Tempo '+mode.tempo+'</div>'+
 '<div class="section-head"><h2>Cool-down</h2><span class="small">Cardio + 3 chosen stretches</span></div><div class="card">'+gymChecklist(plan.cool,"cool",log,split)+'</div>'+
 '<div class="btnrow"><button class="btn" onclick="resetGymSession()">Reset today’s gym checklist</button></div>'+
 '<p class="small gym-footnote">Your checkmarks are saved on this phone for today’s session and selected training mode.</p>';
}
function resetGymSession(){if(!confirm("Clear today's gym checklist for this training mode?"))return;const k=gymSessionKey();if(data.gymLogs)delete data.gymLogs[k];persist();renderGym()}
window.setGymMode=setGymMode;window.gymCheck=gymCheck;window.resetGymSession=resetGymSession;

function render(){
 $("#todayDate").textContent=fmtDate();$("#greeting").textContent=greeting();if($("#gymContent")&&$("#gym")?.classList.contains("active"))renderGym();
 const todays=todayTasks(),done=todays.filter(isDone).length,pct=todays.length?Math.round(done/todays.length*100):0;
 $("#dayProgress").style.width=pct+"%";$("#progressText").textContent=done+" of "+todays.length+" tasks complete";$("#progressPct").textContent=pct+"%";
 const g=currentGym();$("#workoutPill").textContent=g[1].toUpperCase();$("#workoutName").textContent=g[1];$("#workoutDetail").textContent=g[2];
 const now=new Date(),mins=now.getHours()*60+now.getMinutes(),today=new Date().getDay(),next=data.routine.filter(r=>r.days.includes(today)).map(r=>({...r,m:+r.time.slice(0,2)*60+ +r.time.slice(3)})).find(r=>r.m>mins);
 $("#nextTime").textContent=next?next.time:"Tomorrow";$("#nextLabel").textContent=next?next.title:"Daily routine starts again";
 $("#todayTasks").innerHTML=todays.length?todays.map(taskHTML).join(""):'<div class="empty">No tasks scheduled for today.</div>';
 $("#upcoming").innerHTML=data.routine.filter(r=>r.days.includes(today)).filter(r=>+r.time.slice(0,2)*60+ +r.time.slice(3)>=mins).slice(0,4).map(r=>routineHTML(r)).join("")||'<div class="empty">You have reached the end of today’s routine.</div>';
 $("#routineList").innerHTML=data.routine.map(r=>routineHTML(r,true)).join("");
 $("#gymList").innerHTML=gymSchedule().map((v,i)=>'<div class="gym-schedule-row"><div class="gym-schedule-day">'+["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][i]+'</div><select class="field gym-day-select" aria-label="'+["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][i]+' workout" onchange="setGymDay('+i+',this.value)">'+GYM_OPTIONS.map(o=>'<option value="'+o[0]+'" '+(v===o[0]?"selected":"")+'>'+o[1]+'</option>').join("")+'</select>'+(i===new Date().getDay()?'<span class="pill">TODAY</span>':"")+'</div>').join("")+'<p class="small">Choose a workout or rest day for each day. Changes save automatically on this phone.</p>';
 const filter=$("#taskFilter")?.value||"all",all=data.tasks.filter(t=>filter==="all"||(filter==="open"&&!isDone(t))||(filter==="done"&&isDone(t))).sort((a,b)=>priorityRank(a.priority)-priorityRank(b.priority)||(a.dueDate||"9999").localeCompare(b.dueDate||"9999"));
 $("#allTasks").innerHTML=all.length?all.map(taskHTML).join(""):'<div class="empty">Nothing here.</div>';
 renderProjects();
 $("#remindersEnabled").checked=!!data.reminders.enabled;$("#morningTime").value=data.reminders.morning;$("#afternoonTime").value=data.reminders.afternoon;$("#eveningTime").value=data.reminders.evening;
 $("#notificationStatus").textContent=("Notification" in window)?"Permission: "+Notification.permission+".":"Notifications are not supported in this browser.";
 $("#houseTarget").value=data.savings.houseTarget||"";$("#houseSaved").value=data.savings.houseSaved||"";$("#emergencyTarget").value=data.savings.emergencyTarget||"";$("#emergencySaved").value=data.savings.emergencySaved||"";
 const ht=+data.savings.houseTarget||0,hs=+data.savings.houseSaved||0,et=+data.savings.emergencyTarget||0,es=+data.savings.emergencySaved||0;$("#savingsOverview").innerHTML=[["House deposit",hs,ht],["Emergency fund",es,et]].map(x=>'<div class="saving-row"><div class="row between"><strong>'+x[0]+'</strong><span class="small">$'+x[1].toLocaleString("en-AU")+' / $'+x[2].toLocaleString("en-AU")+'</span></div><div class="progress"><span style="width:'+(x[2]?Math.min(100,x[1]/x[2]*100):0)+'%"></span></div></div>').join("");
}
$("#saveSavings").onclick=()=>{data.savings={houseTarget:Math.max(0,+$("#houseTarget").value||0),houseSaved:Math.max(0,+$("#houseSaved").value||0),emergencyTarget:Math.max(0,+$("#emergencyTarget").value||0),emergencySaved:Math.max(0,+$("#emergencySaved").value||0)};save()};
$("#saveReminders").onclick=()=>{data.reminders={enabled:$("#remindersEnabled").checked,morning:$("#morningTime").value||"08:00",afternoon:$("#afternoonTime").value||"15:00",evening:$("#eveningTime").value||"19:00"};save();scheduleReminderCheck();alert("Reminder settings saved.")};
$("#requestNotifications").onclick=async()=>{if(!("Notification"in window)){alert("Notifications are not supported in this browser.");return}try{const p=await Notification.requestPermission();$("#notificationStatus").textContent="Permission: "+p+".";if(p==="granted")alert("Notifications allowed. Reminder delivery still depends on Android allowing this app to run in the background.")}catch(e){alert("Could not request notification permission in this browser.")}};
let reminderTimer=null;
function scheduleReminderCheck(){if(reminderTimer)clearInterval(reminderTimer);reminderTimer=null;if(!data.reminders.enabled||!("Notification"in window)||Notification.permission!=="granted")return;checkReminders();reminderTimer=setInterval(checkReminders,60000)}
function checkReminders(){if(!data.reminders.enabled||!("Notification"in window)||Notification.permission!=="granted")return;const d=new Date(),key=dayKey(),hm=String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");for(const [k,title,body] of [["morning","Morning check-in","Check your priorities, food and plan for the day."],["afternoon","Afternoon progress check","Review what is done and what still matters today."],["evening","Evening routine check-in","Prepare for tomorrow, complete your checklist and wind down."]]){const target=data.reminders[k],last=data.lastReminder[k];if(target&&hm>=target&&last!==key){const [hh,mm]=target.split(":").map(Number),elapsed=d.getHours()*60+d.getMinutes()-(hh*60+mm);if(elapsed<=120){try{new Notification(title,{body,icon:"icon.svg",tag:k})}catch(e){console.warn(e)}}data.lastReminder[k]=key;persist()}}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkReminders()});
$("#exportData").onclick=()=>{try{const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="command-centre-backup-"+dayKey()+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}catch(e){alert("Backup export failed.")}};
function importBackupText(raw){try{const x=JSON.parse(String(raw||"").replace(/^\\uFEFF/,"").trim());if(!x||!Array.isArray(x.tasks)||!Array.isArray(x.routine)||!Array.isArray(x.projects))throw Error("Missing required data");if(!confirm("Importing replaces your current tasks, routine, projects and settings. Export your current data first. Continue?"))return false;const previous=data;data=migrate(x);if(!persist()){data=previous;throw Error("Storage write failed")}render();alert("Backup imported successfully.");return true}catch(err){console.warn("Backup import failed",err);alert("Import failed. Choose a Command Centre JSON backup or paste its complete contents. Your existing data has been preserved.");return false}}
$("#importData").onclick=()=>$("#importFile").click();
$("#importFile").onchange=async e=>{const f=e.target.files&&e.target.files[0];if(!f)return;try{importBackupText(await f.text())}catch(err){alert("Could not read that file. Try the paste-backup option instead.")}finally{e.target.value=""}};
$("#importPastedBackup")?.addEventListener("click",()=>{const box=$("#pasteBackup");if(!box?.value.trim()){alert("Paste the backup's complete JSON contents first.");return}if(importBackupText(box.value))box.value=""});
$("#resetData").onclick=()=>{if(confirm("This permanently clears this app's local data on this device. Export a backup first. Continue?")){try{localStorage.removeItem(STORE);data=defaults();save()}catch(e){alert("Could not reset local storage.")}}};
if("serviceWorker"in navigator&&location.protocol.startsWith("http")){let refreshing=false;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(refreshing)return;refreshing=true;location.reload()});navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"}).then(reg=>{reg.update().catch(()=>{});document.addEventListener("visibilitychange",()=>{if(!document.hidden)reg.update().catch(()=>{})});reg.addEventListener("updatefound",()=>{const worker=reg.installing;worker?.addEventListener("statechange",()=>{if(worker.state==="installed"&&navigator.serviceWorker.controller)console.info("Command Centre update installed; refreshing automatically.")})})}).catch(e=>console.warn("Service worker registration failed",e))}
render();scheduleReminderCheck();
function initCommandCentreV3(){
const d={calendar:[],financeLog:[],habits:[{id:"water",name:"Drink water"},{id:"sleep",name:"Meet sleep target"}],habitLog:{},mealLog:[],shoppingList:[],notesV3:[]};
Object.keys(d).forEach(k=>{if(data[k]===undefined)data[k]=d[k]});
let offset=0;
function draw(){
const start=new Date();start.setHours(12,0,0,0);start.setDate(start.getDate()-start.getDay()+offset*7);
const days=Array.from({length:7},(_,i)=>{const x=new Date(start);x.setDate(x.getDate()+i);return x});
$("#weekTitle").textContent=start.toLocaleDateString("en-AU",{day:"numeric",month:"short"})+" week";
$("#weekDays").innerHTML=days.map(x=>"<div class=\"week-day\"><strong>"+DAYS[x.getDay()]+" "+x.getDate()+"</strong>"+data.calendar.filter(e=>e.date===dayKey(x)).map(e=>"<span class=\"week-event\">"+esc(e.title)+"</span>").join("")+"</div>").join("");
$("#eventList").innerHTML=data.calendar.map(e=>"<p>"+esc(e.date)+" "+esc(e.title)+"</p>").join("");
const tx=data.financeLog;const total=t=>tx.filter(x=>x.type===t).reduce((s,x)=>s+x.amount,0);
$("#financeStats").innerHTML=["income","expense","saving"].map(t=>"<div class=\"card\"><strong>"+t+"</strong><div class=\"metric\">$"+total(t).toFixed(2)+"</div></div>").join("");
const f=data.savings||{};["houseTarget","houseSaved","emergencyTarget","emergencySaved"].forEach(k=>$("#v"+k[0].toUpperCase()+k.slice(1)).value=f[k]||0);
$("#fundProgress").textContent="House: $"+(f.houseSaved||0)+" / $"+(f.houseTarget||0)+" · Emergency: $"+(f.emergencySaved||0)+" / $"+(f.emergencyTarget||0);
const meals=data.mealLog.filter(m=>m.date===dayKey());
$("#nutritionStats").textContent="Today: "+meals.reduce((s,m)=>s+(m.kcal||0),0)+" kcal · "+meals.reduce((s,m)=>s+(m.protein||0),0)+"g protein";
$("#vMealList").innerHTML=meals.map(m=>"<p>"+esc(m.name)+" · "+m.kcal+" kcal · "+m.protein+"g protein</p>").join("");
$("#vShopList").innerHTML=data.shoppingList.map(x=>"<p>"+(x.done?"✓ ":"□ ")+esc(x.name)+"</p>").join("");
const log=data.habitLog[dayKey()]||{};$("#vHabitStats").textContent=data.habits.filter(x=>log[x.id]).length+" / "+data.habits.length+" completed";
$("#vHabitList").innerHTML=data.habits.map(x=>"<label class=\"v3-habit\"><input type=\"checkbox\" data-v3habit=\""+x.id+"\" "+(log[x.id]?"checked":"")+">"+esc(x.name)+"</label>").join("");
$("#vNoteList").innerHTML=data.notesV3.map(x=>"<p><strong>"+esc(x.title)+"</strong><br>"+esc(x.body)+"</p>").join("");
}
$("#prevWeek").onclick=()=>{offset--;draw()};$("#nextWeek").onclick=()=>{offset++;draw()};
$("#addEvent").onclick=()=>{openModal("Add event","<label>Event</label><input class=\"field\" id=\"v3title\"><label>Date</label><input class=\"field\" type=\"date\" id=\"v3date\" value=\""+dayKey()+"\"><label>Time</label><input class=\"field\" type=\"time\" id=\"v3time\"><button class=\"btn primary\" id=\"v3save\">Save</button>");$("#v3save").onclick=()=>{const title=$("#v3title").value.trim();if(!title)return;data.calendar.push({id:uid(),title,date:$("#v3date").value,time:$("#v3time").value});save();closeModal()}};
$("#vSaveFunds").onclick=()=>{data.savings={houseTarget:+$("#vHouseTarget").value||0,houseSaved:+$("#vHouseSaved").value||0,emergencyTarget:+$("#vEmergencyTarget").value||0,emergencySaved:+$("#vEmergencySaved").value||0};save()};
$("#vFinAdd").onclick=()=>{const amount=+$("#vFinAmount").value,description=$("#vFinDesc").value.trim();if(amount<=0||!description)return;data.financeLog.push({id:uid(),type:$("#vFinType").value,amount,description,date:$("#vFinDate").value||dayKey()});save()};
$("#vMealAdd").onclick=()=>{const name=$("#vMealName").value.trim();if(!name)return;data.mealLog.push({id:uid(),name,date:dayKey(),kcal:+$("#vMealKcal").value||0,protein:+$("#vMealProtein").value||0,carbs:+$("#vMealCarbs").value||0,fat:+$("#vMealFat").value||0,ingredients:$("#vMealIngredients").value});save()};
$("#vShopAdd").onclick=()=>{const name=$("#vShopItem").value.trim();if(name){data.shoppingList.push({id:uid(),name,done:false});save()}};
$("#vHabitList").addEventListener("change",e=>{const id=e.target.dataset.v3habit;if(!id)return;data.habitLog[dayKey()]=data.habitLog[dayKey()]||{};data.habitLog[dayKey()][id]=e.target.checked;save()});
$("#vHabitAdd").onclick=()=>{const name=prompt("Habit name");if(name)data.habits.push({id:uid(),name:name});save()};
$("#vNoteAdd").onclick=()=>{const title=$("#vNoteTitle").value.trim(),body=$("#vNoteBody").value.trim();if(!title&&!body)return;data.notesV3.push({id:uid(),title:title||"Note",body});save()};
$("#vSearch").oninput=()=>{const q=$("#vSearch").value.toLowerCase();const all=[...data.tasks.map(x=>"Task: "+x.title),...data.projects.map(x=>"Project: "+x.name),...data.routine.map(x=>"Routine: "+x.title),...data.notesV3.map(x=>"Note: "+x.title+" "+x.body)];$("#vSearchResults").innerHTML=all.filter(x=>x.toLowerCase().includes(q)).map(x=>"<p>"+esc(x)+"</p>").join("")};
$("#moreToggle").onclick=()=>$("#moreMenu").classList.toggle("open");
const priorSaveV3=save;save=function(){priorSaveV3();draw()};
const priorShowV3=showView;showView=function(v){priorShowV3(v);draw()};
if(!Array.isArray(data.exerciseHistory))data.exerciseHistory=[];
if(!Array.isArray(data.bodyWeightHistory))data.bodyWeightHistory=[];
function drawExerciseHistory(){const host=$("#vExerciseHistory");host.innerHTML="";data.exerciseHistory.slice(-12).reverse().forEach(x=>{const p=document.createElement("p");p.textContent=x.date+" · "+x.name+" · "+x.weight+" kg × "+x.reps+" reps";host.appendChild(p)});if(data.bodyWeightHistory.length){const b=data.bodyWeightHistory[data.bodyWeightHistory.length-1];const p=document.createElement("p");p.textContent="Latest body weight: "+b.weight+" kg ("+b.date+")";host.appendChild(p)}}
$("#vLogExercise").onclick=()=>{const name=$("#vExerciseName").value.trim(),weight=+$("#vExerciseWeight").value,reps=+$("#vExerciseReps").value,bw=+$("#vBodyWeight").value;if(!name||weight<0||reps<=0)return alert("Enter an exercise, weight and reps.");data.exerciseHistory.push({id:uid(),name,weight,reps,date:dayKey()});if(bw>0)data.bodyWeightHistory.push({date:dayKey(),weight:bw});save();drawExerciseHistory()};
drawExerciseHistory();
draw();
}
initCommandCentreV3();

/* V4: integrated dashboard, linked planner, actionable tracking and quick capture */
(function initV4(){
 const $q=s=>document.querySelector(s);
 const money=n=>"$"+(Number(n)||0).toLocaleString("en-AU",{maximumFractionDigits:0});
 const pct=(a,b)=>b>0?Math.min(100,Math.max(0,a/b*100)):0;
 const go=v=>{showView(v);document.querySelectorAll(".view").forEach(x=>{if(x.id===v)x.scrollIntoView({block:"start",behavior:"smooth"})})};
 const ensure=()=>{
  if(!data.nutritionTargets)data.nutritionTargets={kcal:2500,protein:140,carbs:328,fat:70};
  if(!data.financeSettings)data.financeSettings={weeklySavings:1000};
  if(!Array.isArray(data.recipes))data.recipes=[];
  data.projects.forEach(p=>{if(!p.priority)p.priority="Normal";if(!p.status)p.status="Active"});
 };
 ensure();
 function quickAdd(){
  openModal("Quick add",'<div class="filter-grid">'+[
   ["Task","tasks"],["Calendar event","planner"],["Expense or saving","finance"],["Meal","nutrition"],["Note","notes"],["Project","projects"],["Gym result","progress"]
  ].map(x=>'<button class="btn" data-quick="'+x[1]+'">'+x[0]+'</button>').join("")+'</div>');
  $q("#modalBody").querySelectorAll("[data-quick]").forEach(b=>b.onclick=()=>{
   const v=b.dataset.quick;closeModal();go(v);
   if(v==="tasks")taskForm();else if(v==="projects")projectForm();else if(v==="planner")$q("#addEvent").click();
   else if(v==="finance")$q("#vFinAmount").focus();else if(v==="nutrition")$q("#vMealName").focus();
   else if(v==="notes")$q("#vNoteTitle").focus();else if(v==="progress")$q("#vExerciseName").focus();
  });
 }
 $q("#quickAdd").addEventListener("click",quickAdd);
 function dueTasks(){return data.tasks.filter(t=>t.dueDate&&!isDone(t)).sort((a,b)=>a.dueDate.localeCompare(b.dueDate)).slice(0,4)}
 function habitStats(){
  const today=data.habitLog[dayKey()]||{},done=data.habits.filter(h=>today[h.id]).length;
  let streak=0;for(let i=0;i<365;i++){const d=new Date();d.setDate(d.getDate()-i);const k=dayKey(d),log=data.habitLog[k]||{};if(data.habits.length&&data.habits.every(h=>log[h.id]))streak++;else if(i===0)continue;else break}
  return {done,total:data.habits.length,streak};
 }
 function renderDashboard(){
  const host=$q("#commandDashboard");if(!host)return;
  const f=data.savings||{},fs=data.financeSettings||{},nt=data.nutritionTargets||{};
  const hPct=pct(+f.houseSaved,+f.houseTarget),ePct=pct(+f.emergencySaved,+f.emergencyTarget);
  const meals=(data.mealLog||[]).filter(m=>m.date===dayKey());
  const sums={kcal:0,protein:0,carbs:0,fat:0};meals.forEach(m=>Object.keys(sums).forEach(k=>sums[k]+=Number(m[k])||0));
  const hs=habitStats(),tasks=dueTasks(),weekStart=new Date();weekStart.setDate(weekStart.getDate()-weekStart.getDay());weekStart.setHours(0,0,0,0);
  const tx=(data.financeLog||[]).filter(x=>x.date>=dayKey(new Date(weekStart)));
  const saved=tx.filter(x=>x.type==="saving").reduce((s,x)=>s+x.amount,0);
  const workout=gymDayLabel(gymSchedule()[new Date().getDay()]);
  host.innerHTML='<div class="section-head"><h2>Personal dashboard</h2><span class="small">Live overview</span></div>'+
   '<div class="dash-grid">'+
   '<div class="dash-card"><h3>House deposit</h3><div class="dash-value">'+money(f.houseSaved)+'</div><div class="small">of '+money(f.houseTarget)+'</div><div class="dash-progress"><span style="width:'+hPct+'%"></span></div><div class="small">'+Math.round(hPct)+'% complete</div></div>'+
   '<div class="dash-card"><h3>Emergency fund</h3><div class="dash-value">'+money(f.emergencySaved)+'</div><div class="small">of '+money(f.emergencyTarget)+'</div><div class="dash-progress"><span style="width:'+ePct+'%"></span></div><div class="small">'+Math.round(ePct)+'% complete</div></div>'+
   '<div class="dash-card"><h3>Nutrition today</h3><div class="dash-value">'+Math.round(sums.kcal)+' <span class="small">kcal</span></div><div class="small">'+Math.round(sums.protein)+'g protein · '+Math.round(sums.carbs)+'g carbs · '+Math.round(sums.fat)+'g fat</div><div class="dash-progress"><span style="width:'+pct(sums.kcal,nt.kcal)+'%"></span></div><button class="dash-action" data-go="nutrition">Open nutrition</button></div>'+
   '<div class="dash-card"><h3>Habits today</h3><div class="dash-value">'+hs.done+'/'+hs.total+'</div><div class="small">'+(hs.total?Math.round(hs.done/hs.total*100):0)+'% complete · '+hs.streak+' day streak</div><div class="dash-progress"><span style="width:'+pct(hs.done,hs.total)+'%"></span></div><button class="dash-action" data-go="habits">Open habits</button></div>'+
   '<div class="dash-card"><h3>Savings this week</h3><div class="dash-value">'+money(saved)+'</div><div class="small">Target '+money(fs.weeklySavings||1000)+' · '+money(Math.max(0,(fs.weeklySavings||1000)-saved))+' to go</div><div class="dash-progress"><span style="width:'+pct(saved,fs.weeklySavings||1000)+'%"></span></div><button class="dash-action" data-go="finance">Open finance</button></div>'+
   '<div class="dash-card"><h3>Training today</h3><div class="dash-value">'+esc(workout)+'</div><div class="small">'+esc(gymDayDescription(gymSchedule()[new Date().getDay()]))+'</div><button class="dash-action" data-go="gym">Open workout</button></div></div>'+
   '<div class="card"><div class="row between"><h3>Upcoming deadlines</h3><button class="dash-action" data-go="tasks">All tasks</button></div>'+
   (tasks.length?tasks.map(t=>'<div class="dash-line"><span>'+esc(t.title)+'</span><strong>'+esc(t.dueDate)+'</strong></div>').join(""):'<div class="small">No upcoming task deadlines.</div>')+'</div>'+
   '<div class="card"><div class="row between"><h3>Project overview</h3><button class="dash-action" data-go="projects">Projects</button></div>'+
   data.projects.filter(p=>p.status!=="Completed").slice(0,4).map(p=>'<div class="dash-line"><span>'+esc(p.name)+'</span><strong>'+esc(p.priority||"Normal")+'</strong></div>').join("")+'</div>'+
   '<div class="card"><div class="row between"><h3>Weekly review</h3><button class="dash-action" data-go="progress">Progress</button></div><div class="small">Savings logged this week: '+money(saved)+'. Habit completion today: '+hs.done+'/'+hs.total+'. Outstanding deadlines: '+tasks.length+'.</div></div>';
  host.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>go(b.dataset.go));
 }
 // Enrich project metadata without changing existing project task IDs or completion.
 const baseProjectForm=projectForm;
 projectForm=function(p){
  const v=p||{name:"",description:"",status:"Active",tasks:[],priority:"Normal",dueDate:"",link:""};
  const old=v.tasks||[];
  openModal(p?"Edit project":"New project",'<label>Project name</label><input class="field" id="pName" value="'+esc(v.name)+'"><label>Description</label><textarea class="field" id="pDesc" rows="3">'+esc(v.description||"")+'</textarea><div class="formrow"><div><label>Priority</label><select class="field" id="pPriority">'+["Low","Normal","High","Urgent"].map(s=>'<option '+((v.priority||"Normal")===s?"selected":"")+'>'+s+'</option>').join("")+'</select></div><div><label>Target date</label><input class="field" id="pDue" type="date" value="'+esc(v.dueDate||"")+'"></div></div><label>Reference link</label><input class="field" id="pLink" type="url" placeholder="https://" value="'+esc(v.link||"")+'"><label>Status</label><select class="field" id="pStatus">'+["Active","On hold","Completed"].map(s=>'<option '+((v.status||"Active")===s?"selected":"")+'>'+s+'</option>').join("")+'</select><label>Project tasks (one per line)</label><textarea class="field" id="pTasks" rows="5">'+esc(old.map(t=>t.title).join("\n"))+'</textarea><div class="btnrow" style="margin-top:15px"><button class="btn primary" id="saveProject">Save project</button>'+(p?'<button class="btn danger" id="deleteProject">Delete</button>':"")+'</div>');
  $q("#saveProject").onclick=()=>{const name=$q("#pName").value.trim();if(!name)return alert("Enter a project name.");const tasks=$q("#pTasks").value.split("\n").map(s=>s.trim()).filter(Boolean).map(title=>old.find(t=>t.title===title)||{id:uid(),title,done:false});const val={name,description:$q("#pDesc").value.trim(),priority:$q("#pPriority").value,dueDate:$q("#pDue").value,link:$q("#pLink").value.trim(),status:$q("#pStatus").value,tasks};if(p)Object.assign(p,val);else data.projects.push({id:uid(),...val});if(save())closeModal()};
  if(p)$q("#deleteProject").onclick=()=>{if(confirm("Delete this project?")){data.projects=data.projects.filter(x=>x.id!==p.id);if(save())closeModal()}};
 };
 // Weekly savings target and forward estimate, with existing transactions retained.
 function financeEnhance(){
  const host=$q("#finance");if(!host||$q("#weeklySavingsTarget"))return;
  const card=document.createElement("div");card.className="card";card.innerHTML='<h3>Weekly savings target & forecast</h3><label>Weekly savings target ($)</label><input class="field" id="weeklySavingsTarget" type="number" min="0"><div id="savingsForecast" class="small" style="margin-top:10px"></div>';
  host.insertBefore(card,host.children[1]||null);
  $q("#weeklySavingsTarget").value=data.financeSettings.weeklySavings||1000;
  $q("#weeklySavingsTarget").onchange=()=>{data.financeSettings.weeklySavings=Math.max(0,+$q("#weeklySavingsTarget").value||0);save()};
 }
 function forecast(){
  const f=data.savings||{},weekly=Number(data.financeSettings.weeklySavings)||0;
  const hLeft=Math.max(0,(+f.houseTarget||0)-(+f.houseSaved||0)),eLeft=Math.max(0,(+f.emergencyTarget||0)-(+f.emergencySaved||0));
  const weeks=weekly>0?Math.ceil(Math.max(hLeft,eLeft)/weekly):null;
  const host=$q("#savingsForecast");if(host)host.textContent=weeks===null?"Set a weekly target above to estimate your timeline.":"At "+money(weekly)+" per week, the slower of the two goals is approximately "+weeks+" weeks away ("+Math.ceil(weeks/4.345)+" months), assuming contributions stay consistent.";
 }
 // Nutrition targets reflect the user's selected macro plan; all fields remain editable.
 function nutritionEnhance(){
  const host=$q("#nutrition");if(!host||$q("#nutritionTargetsCard"))return;
  const card=document.createElement("div");card.className="card";card.id="nutritionTargetsCard";
  card.innerHTML='<h3>Daily nutrition targets</h3><div class="formrow"><div><label>Calories</label><input class="field" id="ntKcal" type="number"></div><div><label>Protein (g)</label><input class="field" id="ntProtein" type="number"></div><div><label>Carbohydrates (g)</label><input class="field" id="ntCarbs" type="number"></div><div><label>Fat (g)</label><input class="field" id="ntFat" type="number"></div></div><button class="btn primary" id="ntSave">Save targets</button><div id="ntProgress" class="small" style="margin-top:10px"></div>';
  host.insertBefore(card,host.children[1]||null);
  ["Kcal","Protein","Carbs","Fat"].forEach(k=>$q("#nt"+k).value=data.nutritionTargets[k.toLowerCase()]||0);
  $q("#ntSave").onclick=()=>{data.nutritionTargets={kcal:+$q("#ntKcal").value||0,protein:+$q("#ntProtein").value||0,carbs:+$q("#ntCarbs").value||0,fat:+$q("#ntFat").value||0};save()};
 }
 function macroProgress(){
  const meals=(data.mealLog||[]).filter(m=>m.date===dayKey()),keys=["kcal","protein","carbs","fat"],s={};keys.forEach(k=>s[k]=meals.reduce((a,m)=>a+(Number(m[k])||0),0));
  const host=$q("#ntProgress");if(host)host.innerHTML=keys.map(k=>'<div class="dash-line"><span>'+k.toUpperCase()+'</span><strong>'+Math.round(s[k])+' / '+(data.nutritionTargets[k]||0)+'</strong></div>').join("");
 }
 // Gym records: show per-exercise best, personal records and recent body-weight trend.
 function gymHistoryEnhance(){
  const host=$q("#progress");if(!host||$q("#gymHistoryInsights"))return;
  const card=document.createElement("div");card.className="card";card.id="gymHistoryInsights";card.innerHTML='<h3>Strength and body-weight trends</h3><div id="gymPRs"></div><div id="bodyWeightTrend" class="small"></div>';
  host.insertBefore(card,host.children[1]||null);
 }
 function drawGymInsights(){
  const pr=$q("#gymPRs");if(!pr)return;
  const groups={};(data.exerciseHistory||[]).forEach(x=>{const n=x.name.toLowerCase();if(!groups[n]||x.weight>groups[n].weight)groups[n]=x});
  pr.innerHTML=Object.keys(groups).length?Object.values(groups).sort((a,b)=>b.weight-a.weight).slice(0,8).map(x=>'<div class="dash-line"><span>'+esc(x.name)+'</span><strong>'+x.weight+' kg × '+x.reps+'</strong></div>').join(""):'<div class="small">Log exercise results to build your personal records.</div>';
  const bw=(data.bodyWeightHistory||[]).slice(-7);const plot=$q("#bodyWeightTrend");if(bw.length){const min=Math.min(...bw.map(x=>x.weight)),max=Math.max(...bw.map(x=>x.weight)),range=Math.max(1,max-min);plot.innerHTML='<div class="chart-bars">'+bw.map(x=>'<div class="chart-bar" style="height:'+Math.max(12,25+(x.weight-min)/range*65)+'%"><span>'+esc(x.date.slice(5))+'</span></div>').join("")+'</div><div class="small">Body weight history, kg: '+bw.map(x=>x.weight).join(" · ")+'</div>'}else plot.textContent="Add body weight when logging a session to see your trend.";
 }
 // Planner combines manual events with dated tasks, routines and gym sessions.
 function integratePlanner(){
  const host=$q("#planner");if(!host||$q("#plannerIntegration"))return;
  const card=document.createElement("div");card.className="card";card.id="plannerIntegration";card.innerHTML='<h3>Integrated weekly schedule</h3><div id="integratedWeek"></div>';
  host.insertBefore(card,host.children[1]||null);
 }
 function drawIntegratedWeek(){
  const host=$q("#integratedWeek");if(!host)return;
  const base=new Date();base.setHours(12,0,0,0);base.setDate(base.getDate()-base.getDay());
  const days=Array.from({length:7},(_,i)=>{const d=new Date(base);d.setDate(d.getDate()+i);return d});
  host.innerHTML=days.map(d=>{
   const key=dayKey(d),dow=d.getDay(),items=[];
   data.routine.filter(r=>(r.days||[]).includes(dow)).forEach(r=>items.push({time:r.time,title:r.title,type:"Routine"}));
   const gym=gymSchedule()[dow];if(gym!=="rest")items.push({time:"",title:gymDayLabel(gym),type:"Gym"});
   data.tasks.filter(t=>t.dueDate===key&&!isDone(t)).forEach(t=>items.push({time:"",title:t.title,type:"Task"}));
   (data.calendar||[]).filter(e=>e.date===key).forEach(e=>items.push({time:e.time||"",title:e.title,type:"Event"}));
   return '<div class="dash-line"><strong>'+d.toLocaleDateString("en-AU",{weekday:"short",day:"numeric"})+'</strong><span style="text-align:right">'+(items.length?items.sort((a,b)=>(a.time||"99").localeCompare(b.time||"99")).map(x=>'<span class="pill">'+esc(x.type)+'</span> '+(x.time?esc(x.time)+" ":"")+esc(x.title)).join("<br>"):'<span class="small">No items</span>')+'</span></div>';
  }).join("");
 }
 // Universal search returns clickable destinations, not dead text.
 const oldSearch=$q("#vSearch");
 if(oldSearch)oldSearch.oninput=()=>{
  const q=oldSearch.value.trim().toLowerCase(),host=$q("#vSearchResults");if(!q){host.innerHTML='<div class="small">Start typing to search your command centre.</div>';return}
  const hits=[
   ...data.tasks.filter(x=>(x.title+" "+(x.notes||"")).toLowerCase().includes(q)).map(x=>({label:"Task · "+x.title,view:"tasks",action:()=>editTask(x.id)})),
   ...data.projects.filter(x=>(x.name+" "+(x.description||"")).toLowerCase().includes(q)).map(x=>({label:"Project · "+x.name,view:"projects",action:()=>{go("projects");editProject(x.id)}})),
   ...data.routine.filter(x=>(x.title+" "+(x.detail||"")).toLowerCase().includes(q)).map(x=>({label:"Routine · "+x.title,view:"schedule",action:()=>{go("schedule");editRoutine(x.id)}})),
   ...(data.notesV3||[]).filter(x=>(x.title+" "+x.body).toLowerCase().includes(q)).map(x=>({label:"Note · "+x.title,view:"notes"})),
   ...(data.mealLog||[]).filter(x=>x.name.toLowerCase().includes(q)).map(x=>({label:"Meal · "+x.name,view:"nutrition"}))
  ];
  host.innerHTML=hits.length?hits.map((x,i)=>'<button class="btn" data-hit="'+i+'" style="display:block;width:100%;text-align:left;margin:5px 0">'+esc(x.label)+'</button>').join(""):'<div class="small">No matches.</div>';
  host.querySelectorAll("[data-hit]").forEach(b=>b.onclick=()=>hits[+b.dataset.hit].action?hits[+b.dataset.hit].action():go(hits[+b.dataset.hit].view));
  window.__ccSearchHits=hits;
 };
 // Add edit/delete actions to transactions and meals while preserving existing records.
 function enhanceHistoryLists(){
  const txhost=$q("#vFinHistory");if(txhost){txhost.innerHTML=(data.financeLog||[]).slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,20).map(x=>'<div class="dash-line"><span>'+esc(x.date)+' · '+esc(x.description)+'</span><span>'+money(x.amount)+' <button class="dash-action" data-del-tx="'+x.id+'">×</button></span></div>').join("")||'<div class="small">No transactions recorded yet.</div>';txhost.querySelectorAll("[data-del-tx]").forEach(b=>b.onclick=()=>{if(confirm("Delete this transaction?")){data.financeLog=data.financeLog.filter(x=>x.id!==b.dataset.delTx);save()}})}
  const mhost=$q("#vMealList");if(mhost){const meals=(data.mealLog||[]).filter(m=>m.date===dayKey());mhost.innerHTML=meals.map(x=>'<div class="dash-line"><span>'+esc(x.name)+' · '+(x.kcal||0)+' kcal · '+(x.protein||0)+'g P</span><button class="dash-action" data-del-meal="'+x.id+'">Delete</button></div>').join("")||'<div class="small">No meals logged today.</div>';mhost.querySelectorAll("[data-del-meal]").forEach(b=>b.onclick=()=>{if(confirm("Delete this meal entry?")){data.mealLog=data.mealLog.filter(x=>x.id!==b.dataset.delMeal);save()}})}
  const shop=$q("#vShopList");if(shop){shop.innerHTML=(data.shoppingList||[]).map(x=>'<label class="v3-habit"><input type="checkbox" data-shop="'+x.id+'" '+(x.done?"checked":"")+'> '+esc(x.name)+' <button class="dash-action" type="button" data-shop-del="'+x.id+'">×</button></label>').join("")||'<div class="small">Your shopping list is empty.</div>';shop.querySelectorAll("[data-shop]").forEach(b=>b.onchange=()=>{const x=data.shoppingList.find(y=>y.id===b.dataset.shop);if(x){x.done=b.checked;save()}});shop.querySelectorAll("[data-shop-del]").forEach(b=>b.onclick=e=>{e.preventDefault();data.shoppingList=data.shoppingList.filter(x=>x.id!==b.dataset.shopDel);save()})}
 }
 // Keep existing v3 drawing and base rendering, then refresh enhancements.
 const oldSave=save;
 save=function(){oldSave();ensure();renderDashboard();forecast();macroProgress();drawGymInsights();drawIntegratedWeek();enhanceHistoryLists()};
 const oldShow=showView;
 showView=function(v){oldShow(v);renderDashboard();forecast();macroProgress();drawGymInsights();drawIntegratedWeek();enhanceHistoryLists()};
 const oldRender=render;
 render=function(){oldRender();ensure();renderDashboard();forecast();macroProgress();drawGymInsights();drawIntegratedWeek();enhanceHistoryLists()};
 financeEnhance();nutritionEnhance();gymHistoryEnhance();integratePlanner();
 // refresh after inserting the new panels
 renderDashboard();forecast();macroProgress();drawGymInsights();drawIntegratedWeek();enhanceHistoryLists();
 // Daily routine items and training should appear on the planner's existing weekly grid too.
 const originalDraw=window.__ccV3Draw;
})();


/* V4.1: event management and reusable meal templates */
(function(){
 const $e=s=>document.querySelector(s);
 if(!Array.isArray(data.recipes))data.recipes=[];
 function eventForm(ev){
  const v=ev||{title:"",date:dayKey(),time:"",notes:""};
  openModal(ev?"Edit calendar event":"Add calendar event",'<label>Event</label><input class="field" id="evTitle" value="'+esc(v.title)+'"><label>Date</label><input class="field" id="evDate" type="date" value="'+esc(v.date||dayKey())+'"><label>Time</label><input class="field" id="evTime" type="time" value="'+esc(v.time||"")+'"><label>Notes</label><textarea class="field" id="evNotes" rows="2">'+esc(v.notes||"")+'</textarea><div class="btnrow" style="margin-top:14px"><button class="btn primary" id="evSave">Save event</button>'+(ev?'<button class="btn danger" id="evDelete">Delete</button>':"")+'</div>');
  $e("#evSave").onclick=()=>{const title=$e("#evTitle").value.trim(),date=$e("#evDate").value;if(!title||!date)return alert("Enter an event name and date.");const val={title,date,time:$e("#evTime").value,notes:$e("#evNotes").value.trim()};if(ev)Object.assign(ev,val);else data.calendar.push({id:uid(),...val});if(save())closeModal()};
  if(ev)$e("#evDelete").onclick=()=>{if(confirm("Delete this calendar event?")){data.calendar=data.calendar.filter(z=>z.id!==ev.id);if(save())closeModal()}};
 }
 $e("#addEvent").onclick=()=>eventForm();
 function eventHistory(){
  const host=$e("#eventList");if(!host)return;
  const events=(data.calendar||[]).slice().sort((a,b)=>(a.date+" "+(a.time||"")).localeCompare(b.date+" "+(b.time||"")));
  host.innerHTML=events.length?events.map(ev=>'<div class="dash-line"><span><strong>'+esc(ev.date)+'</strong> '+esc(ev.time||"")+' · '+esc(ev.title)+(ev.notes?'<div class="small">'+esc(ev.notes)+'</div>':"")+'</span><span class="inline-actions"><button class="dash-action" data-event-edit="'+ev.id+'">Edit</button><button class="dash-action" data-event-del="'+ev.id+'">×</button></span></div>').join(""):'<div class="small">No calendar events yet.</div>';
  host.querySelectorAll("[data-event-edit]").forEach(b=>b.onclick=()=>{const ev=data.calendar.find(z=>z.id===b.dataset.eventEdit);if(ev)eventForm(ev)});
  host.querySelectorAll("[data-event-del]").forEach(b=>b.onclick=()=>{if(confirm("Delete this event?")){data.calendar=data.calendar.filter(z=>z.id!==b.dataset.eventDel);save()}});
 }
 function recipePanel(){
  const host=$e("#nutrition");if(!host||$e("#recipePanel"))return;
  const card=document.createElement("div");card.className="card";card.id="recipePanel";card.innerHTML='<div class="row between"><h3>Saved meals & recipes</h3><button class="dash-action" id="recipeNew">＋ Save recipe</button></div><div id="recipeList"></div>';
  host.appendChild(card);
  $e("#recipeNew").onclick=()=>openModal("Save a recipe",'<label>Recipe name</label><input class="field" id="rName"><label>Calories</label><input class="field" id="rKcal" type="number"><div class="formrow"><div><label>Protein (g)</label><input class="field" id="rProtein" type="number"></div><div><label>Carbs (g)</label><input class="field" id="rCarbs" type="number"></div><div><label>Fat (g)</label><input class="field" id="rFat" type="number"></div></div><label>Ingredients and quantities</label><textarea class="field" id="rIngredients"></textarea><button class="btn primary" id="rSave">Save recipe</button>');
  $e("#rSave").onclick=()=>{const name=$e("#rName").value.trim();if(!name)return alert("Enter a recipe name.");data.recipes.push({id:uid(),name,kcal:+$e("#rKcal").value||0,protein:+$e("#rProtein").value||0,carbs:+$e("#rCarbs").value||0,fat:+$e("#rFat").value||0,ingredients:$e("#rIngredients").value});if(save())closeModal()};
 }
 function drawRecipes(){
  const host=$e("#recipeList");if(!host)return;
  host.innerHTML=data.recipes.length?data.recipes.map(r=>'<div class="dash-line"><span><strong>'+esc(r.name)+'</strong><div class="small">'+r.kcal+' kcal · '+r.protein+'g P · '+r.carbs+'g C · '+r.fat+'g F</div><div class="small">'+esc(r.ingredients||"")+'</div></span><span class="inline-actions"><button class="dash-action" data-recipe-use="'+r.id+'">Log today</button><button class="dash-action" data-recipe-del="'+r.id+'">×</button></span></div>').join(""):'<div class="small">Save frequently prepared meals here to log them again in one tap.</div>';
  host.querySelectorAll("[data-recipe-use]").forEach(b=>b.onclick=()=>{const r=data.recipes.find(z=>z.id===b.dataset.recipeUse);if(r){data.mealLog.push({id:uid(),name:r.name,date:dayKey(),kcal:r.kcal,protein:r.protein,carbs:r.carbs,fat:r.fat,ingredients:r.ingredients});save()}});
  host.querySelectorAll("[data-recipe-del]").forEach(b=>b.onclick=()=>{if(confirm("Delete this saved recipe?")){data.recipes=data.recipes.filter(z=>z.id!==b.dataset.recipeDel);save()}});
 }
 const prevSave=save;
 save=function(){prevSave();eventHistory();drawRecipes()};
 const prevShow=showView;
 showView=function(v){prevShow(v);eventHistory();drawRecipes()};
 eventHistory();recipePanel();drawRecipes();
})();


/* Final polish: visible project metadata, edit existing records, and simple trends */
(function(){
 const $p=s=>document.querySelector(s);
 renderProjects=function(){
  const host=$p("#projectList");if(!host)return;
  host.innerHTML=data.projects.length?data.projects.map(p=>{
   const done=(p.tasks||[]).filter(t=>t.done).length,total=(p.tasks||[]).length,progress=total?Math.round(done/total*100):0;
   return '<div class="project-card"><div class="row between"><strong>'+esc(p.name)+'</strong><span class="pill">'+esc(p.status||"Active")+'</span></div><div class="taskmeta">'+esc(p.description||"")+'</div><div class="small">Priority: '+esc(p.priority||"Normal")+(p.dueDate?' · Target: '+esc(p.dueDate):"")+'</div>'+(p.link?'<div class="small"><a href="'+esc(p.link)+'" target="_blank" rel="noopener" style="color:var(--accent)">Open project reference</a></div>':"")+'<div class="progress"><span style="width:'+progress+'%"></span></div><div class="small">'+done+' of '+total+' project steps complete</div>'+(total?'<div class="project-steps">'+p.tasks.map(t=>'<label class="project-step"><input type="checkbox" '+(t.done?"checked":"")+' onchange="toggleProjectTask(\''+p.id+'\',\''+t.id+'\',this.checked)"><span class="'+(t.done?"strike":"")+'">'+esc(t.title)+'</span></label>').join("")+'</div>':"")+'<button class="btn ghost compact" onclick="editProject(\''+p.id+'\')">Edit project</button></div>';
  }).join(""):'<div class="empty">No projects yet.</div>';
 };
 function editTransaction(id){
  const t=data.financeLog.find(x=>x.id===id);if(!t)return;
  openModal("Edit transaction",'<label>Type</label><select class="field" id="txType">'+["income","expense","saving"].map(v=>'<option '+(t.type===v?"selected":"")+'>'+v+'</option>').join("")+'</select><label>Amount</label><input class="field" id="txAmount" type="number" value="'+t.amount+'"><label>Description</label><input class="field" id="txDesc" value="'+esc(t.description)+'"><label>Date</label><input class="field" id="txDate" type="date" value="'+esc(t.date)+'"><button class="btn primary" id="txSave">Save changes</button>');
  $p("#txSave").onclick=()=>{const amount=+$p("#txAmount").value,description=$p("#txDesc").value.trim();if(amount<=0||!description)return alert("Enter a valid amount and description.");Object.assign(t,{type:$p("#txType").value,amount,description,date:$p("#txDate").value||dayKey()});if(save())closeModal()};
 }
 function editMeal(id){
  const m=data.mealLog.find(x=>x.id===id);if(!m)return;
  openModal("Edit meal",'<label>Meal name</label><input class="field" id="emName" value="'+esc(m.name)+'"><div class="formrow"><div><label>Calories</label><input class="field" id="emKcal" type="number" value="'+(m.kcal||0)+'"></div><div><label>Protein</label><input class="field" id="emProtein" type="number" value="'+(m.protein||0)+'"></div><div><label>Carbs</label><input class="field" id="emCarbs" type="number" value="'+(m.carbs||0)+'"></div><div><label>Fat</label><input class="field" id="emFat" type="number" value="'+(m.fat||0)+'"></div></div><label>Ingredients</label><textarea class="field" id="emIngredients">'+esc(m.ingredients||"")+'</textarea><button class="btn primary" id="emSave">Save changes</button>');
  $p("#emSave").onclick=()=>{const name=$p("#emName").value.trim();if(!name)return alert("Enter a meal name.");Object.assign(m,{name,kcal:+$p("#emKcal").value||0,protein:+$p("#emProtein").value||0,carbs:+$p("#emCarbs").value||0,fat:+$p("#emFat").value||0,ingredients:$p("#emIngredients").value});if(save())closeModal()};
 }
 const priorSave=save;
 save=function(){priorSave();bindRecordEditors();};
 const priorHistory=window.__ccNoop;
 // Attach edit handlers after the current history renderer has rebuilt its rows.
 const baseEnhance=window.__ccHistoryRenderer;
 function bindRecordEditors(){
  const tx=$p("#vFinHistory");if(tx){tx.querySelectorAll("[data-del-tx]").forEach(b=>{const edit=document.createElement("button");edit.className="dash-action";edit.textContent="Edit";edit.onclick=()=>editTransaction(b.dataset.delTx);b.parentNode.insertBefore(edit,b)});}
  const meals=$p("#vMealList");if(meals){meals.querySelectorAll("[data-del-meal]").forEach(b=>{const edit=document.createElement("button");edit.className="dash-action";edit.textContent="Edit";edit.onclick=()=>editMeal(b.dataset.delMeal);b.parentNode.insertBefore(edit,b)});}
 }
const prevShow=showView;showView=function(v){prevShow(v);bindRecordEditors()};
 const prevRender=render;render=function(){prevRender();bindRecordEditors()};
 // Add a compact actual body-weight plot; measurements remain manually entered.
 const plot=$p("#bodyWeightTrend");
 if(plot){const vals=(data.bodyWeightHistory||[]).slice(-7);if(vals.length){const min=Math.min(...vals.map(x=>x.weight)),max=Math.max(...vals.map(x=>x.weight)),range=Math.max(1,max-min);plot.innerHTML='<div class="chart-bars">'+vals.map(x=>'<div class="chart-bar" style="height:'+Math.max(12,25+(x.weight-min)/range*65)+'%"><span>'+esc(x.date.slice(5))+'</span></div>').join("")+'</div><div class="small">Body weight history, kg: '+vals.map(x=>x.weight).join(" · ")+'</div>'}}
 bindRecordEditors();
})();

(function(){
 const KEY="ccInteractionPrefs",defaults={sound:true,visual:true,haptic:true,reduced:false};
 let prefs={...defaults};try{prefs={...defaults,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch(e){}
 const ids={sound:"soundEffectsEnabled",visual:"visualEffectsEnabled",haptic:"hapticEffectsEnabled",reduced:"reducedMotionEnabled"};
 const $=s=>document.querySelector(s);let audio=null;
 function persist(){try{localStorage.setItem(KEY,JSON.stringify(prefs))}catch(e){}}
 function getAudio(){
  const C=window.AudioContext||window.webkitAudioContext;
  if(!C)throw new Error("Web Audio is not supported by this browser");
  if(!audio)audio=new C();
  return audio;
 }
 async function tone(freq=660,duration=.35,volume=.35){
  if(!prefs.sound)throw new Error("Sound effects are switched off in Settings");
  const ctx=getAudio();
  if(ctx.state!=="running")await ctx.resume();
  if(ctx.state!=="running")throw new Error("Audio context did not start (state: "+ctx.state+")");
  const now=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.type="sine";osc.frequency.setValueAtTime(freq,now);
  gain.gain.setValueAtTime(.0001,now);
  gain.gain.linearRampToValueAtTime(volume,now+.04);
  gain.gain.setValueAtTime(volume,now+Math.max(.08,duration-.07));
  gain.gain.linearRampToValueAtTime(.0001,now+duration);
  osc.connect(gain);gain.connect(ctx.destination);osc.start(now);osc.stop(now+duration+.03);
  return ctx;
 }
 async function chime(){try{await tone(440,.35,.3);setTimeout(()=>tone(554,.35,.3).catch(()=>{}),420);setTimeout(()=>tone(659,.45,.3).catch(()=>{}),850)}catch(e){console.warn("Command Centre sound:",e)}}
 Object.entries(ids).forEach(([k,id])=>{const el=$("#"+id);if(el){el.checked=!!prefs[k];el.addEventListener("change",()=>{prefs[k]=el.checked;persist();if(k==="reduced")document.documentElement.classList.toggle("reduce-motion",prefs.reduced);if(k==="sound"&&prefs.sound)chime()})}});
 document.documentElement.classList.toggle("reduce-motion",prefs.reduced);
 function burst(id){if(!prefs.visual||prefs.reduced)return;const input=Array.from(document.querySelectorAll(".task input[type=checkbox]")).find(x=>x.getAttribute("onchange")?.includes(id));const row=input?.closest(".task");if(!row)return;row.classList.remove("completing");void row.offsetWidth;row.classList.add("completing");const b=document.createElement("span");b.className="completion-burst";row.appendChild(b);for(let i=0;i<12;i++){const p=document.createElement("i"),angle=2*Math.PI*i/12,d=22+(i%3)*7;p.style.setProperty("--dx",Math.cos(angle)*d+"px");p.style.setProperty("--dy",Math.sin(angle)*d+"px");p.style.setProperty("--burst-color",["#c4a46a","#8ea98e","#e9d6a5","#d88b7d"][i%4]);b.appendChild(p)}setTimeout(()=>b.remove(),700);setTimeout(()=>row.classList.remove("completing"),500)}
 window.ccTaskFeedback=function(id){burst(id);chime();if(prefs.haptic&&navigator.vibrate)navigator.vibrate(24)};
 window.ccPreviewEffects=async function(){
  const status=$("#effectsStatus"),button=$("#testEffects");
  if(status)status.textContent="Testing audio…";
  if(button&&prefs.visual&&!prefs.reduced){button.classList.remove("tap-flash");void button.offsetWidth;button.classList.add("tap-flash")}
  if(prefs.haptic&&navigator.vibrate)navigator.vibrate(18);
  try{
   await tone(660,.65,.38);
   if(status)status.textContent="Audio started. A second tone should play shortly.";
   setTimeout(()=>tone(880,.5,.38).catch(e=>{if(status)status.textContent="Second tone failed: "+e.message}),750);
  }catch(e){
   console.error("Preview effects failed:",e);
   if(status)status.textContent="Sound test failed: "+(e&&e.message?e.message:String(e));
  }
 };
 $("#testEffects")?.addEventListener("click",()=>window.ccPreviewEffects());
 document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||b.id==="testEffects"||b.classList.contains("tab"))return;if(prefs.sound)tone(520,.09,.09).catch(()=>{})},{passive:true});
})();


/* V5: richer task planning, training progression, routine insights and analysis exports */
(function(){
 const q=s=>document.querySelector(s);
 const arr=x=>Array.isArray(x)?x:[];
 const num=x=>Number(x)||0;
 const dl=(name,content,type="text/csv;charset=utf-8")=>{
  const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
 };
 const csv=rows=>{
  if(!rows.length)return "";
  const keys=[...new Set(rows.flatMap(x=>Object.keys(x)))];
  const cell=v=>'"'+String(v??"").replace(/"/g,'""')+'"';
  return [keys.map(cell).join(","),...rows.map(r=>keys.map(k=>cell(r[k])).join(","))].join("\r\n");
 };
 const nutritionRows=()=>arr(data.mealLog).slice().sort((a,b)=>(a.date||"").localeCompare(b.date||"")).map(m=>({
  date:m.date||"",meal:m.name||"",meal_type:m.mealType||"",time:m.time||"",calories:num(m.kcal),
  protein_g:num(m.protein),carbohydrates_g:num(m.carbs),fat_g:num(m.fat),ingredients:m.ingredients||"",notes:m.notes||""
 }));
 const exerciseRows=()=>arr(data.exerciseHistory).slice().sort((a,b)=>(a.date||"").localeCompare(b.date||"")).map(x=>({
  date:x.date||"",exercise:x.name||"",weight_kg:num(x.weight),reps:num(x.reps),sets:num(x.sets)||1,
  estimated_1rm_kg:x.weight&&x.reps?Math.round(num(x.weight)*(1+num(x.reps)/30)*10)/10:"",
  rpe:x.rpe??"",bodyweight_kg:x.bodyweight??"",notes:x.notes||""
 }));
 const analysisPackage=()=>({
  schema:"personal-command-centre-analysis-v1",exported_at:new Date().toISOString(),timezone:"Australia/Brisbane",
  instructions:"Nutrition meals are individual meal entries. Exercise history rows are user-entered performance records. gymLogs contains session checklist completion, not measured sets. Units: kg, kcal, grams.",
  nutrition:{daily_targets:data.nutritionTargets||{},meal_entries:nutritionRows(),saved_recipes:arr(data.recipes)},
  training:{exercise_history:exerciseRows(),bodyweight_history:arr(data.bodyWeightHistory),gym_schedule:arr(data.gymSchedule),gym_mode:data.gymMode||"",session_checklists:data.gymLogs||{}},
  relevant_context:{age_years:22,height_cm:177,goal:"lean athletic body recomposition",notes:"User-entered data may be incomplete; do not infer missing meals or workouts."}
 });
 function exportCard(hostId,title,kind){
  const host=q("#"+hostId);if(!host||q("#"+kind+"ExportCard"))return;
  const card=document.createElement("div");card.className="card";card.id=kind+"ExportCard";
  card.innerHTML='<h3>'+title+'</h3><p class="small">Download clean, dated records for spreadsheet review or upload them into ChatGPT for analysis.</p><div class="btnrow"><button class="btn" data-export="'+kind+'-csv">Export CSV</button><button class="btn primary" data-export="'+kind+'-json">Export combined JSON</button></div>';
  host.appendChild(card);
  card.querySelectorAll("[data-export]").forEach(b=>b.onclick=()=>{
   if(b.dataset.export.endsWith("-json"))dl("command-centre-fitness-analysis-"+dayKey()+".json",JSON.stringify(analysisPackage(),null,2),"application/json");
   else if(kind==="nutrition")dl("nutrition-meal-log-"+dayKey()+".csv",csv(nutritionRows()));
   else dl("exercise-training-log-"+dayKey()+".csv",csv(exerciseRows()));
  });
 }
 // The full backup remains unchanged; these focused exports are easier to analyse.
 function addAnalysisExports(){
  exportCard("nutrition","Nutrition data export","nutrition");
  exportCard("progress","Exercise data export","exercise");
  const host=q("#settings");
  if(host&&!q("#analysisExportCard")){
   const card=document.createElement("div");card.className="card";card.id="analysisExportCard";
   card.innerHTML='<h3>ChatGPT analysis package</h3><p class="small">One JSON file containing nutrition targets and meal entries, exercise records, bodyweight history, gym schedule and workout checklist history. It does not send anything automatically.</p><button class="btn primary" id="exportAnalysisPackage">Export combined analysis file</button>';
   host.insertBefore(card,host.querySelector(".bottom-note")||null);
   q("#exportAnalysisPackage").onclick=()=>dl("command-centre-analysis-"+dayKey()+".json",JSON.stringify(analysisPackage(),null,2),"application/json");
  }
 }
 // Add practical task estimates and subtasks while preserving the original task form and fields.
 const baseTaskForm=taskForm;
 taskForm=function(t){
  baseTaskForm(t);
  const host=q("#modalBody");if(!host)return;
  const extra=document.createElement("div");extra.innerHTML=
   '<label>Estimated time (minutes)</label><input class="field" id="fDuration" type="number" min="0" step="5" placeholder="e.g. 30" value="'+(t?.estimatedMinutes||"")+'">'+
   '<label>Subtasks (one per line)</label><textarea class="field" id="fSubtasks" rows="3" placeholder="Break this task into smaller steps">'+arr(t?.subtasks).map(x=>typeof x==="string"?x:x.title).join("\n")+'</textarea>'+
   '<p class="small">Subtask completion is tracked independently.</p>';
  const notes=q("#fNotes");if(notes?.parentElement)notes.parentElement.after(extra);else host.appendChild(extra);
  const saveBtn=q("#saveTask");
  if(saveBtn)saveBtn.onclick=()=>{
   const title=q("#fTitle").value.trim(),days=pickedDays();if(!title)return alert("Enter a task name.");if(!days.length)return alert("Choose at least one repeat day.");
   const old=arr(t?.subtasks),subs=q("#fSubtasks").value.split("\n").map(x=>x.trim()).filter(Boolean).map(title=>old.find(z=>(typeof z==="string"?z:z.title)===title)||{id:uid(),title,done:false});
   const val={title,category:q("#fCat").value.trim()||"General",priority:q("#fPriority").value,dueDate:q("#fDue").value,notes:q("#fNotes").value.trim(),days,estimatedMinutes:Math.max(0,num(q("#fDuration").value)),subtasks:subs};
   if(t)Object.assign(t,val);else data.tasks.push({id:uid(),...val,done:{}});
   if(save())closeModal();
  };
 };
 const baseTaskHTML=taskHTML;
 taskHTML=function(t){
  const html=baseTaskHTML(t),subs=arr(t.subtasks);
  if(!subs.length)return html;
  const done=subs.filter(x=>typeof x==="object"&&x.done).length;
  const controls='<div class="small" style="margin:5px 0 0 30px">Subtasks '+done+'/'+subs.length+'</div>'+
   '<div style="margin-left:30px">'+subs.map((x,i)=>{const z=typeof x==="string"?{title:x,done:false}:x;return '<label class="small" style="display:flex;gap:7px;align-items:center;padding:3px 0"><input type="checkbox" '+(z.done?"checked":"")+' onchange="toggleTaskSubtask(\''+esc(t.id)+'\','+i+',this.checked)"> '+esc(z.title)+'</label>'}).join("")+'</div>';
  return html.replace('</div><div class="taskactions">', '</div>'+controls+'<div class="taskactions">');
 };
 window.toggleTaskSubtask=(id,index,checked)=>{
  const t=data.tasks.find(x=>x.id===id);if(!t)return;t.subtasks=arr(t.subtasks).map(x=>typeof x==="string"?{id:uid(),title:x,done:false}:x);
  if(t.subtasks[index])t.subtasks[index].done=checked;save();
 };
 // More useful task metadata in the list.
 const oldTaskHtml=taskHTML;
 taskHTML=function(t){
  let h=oldTaskHtml(t);
  if(t.estimatedMinutes)h=h.replace(esc(t.priority||"Normal"),esc(t.priority||"Normal")+" · "+t.estimatedMinutes+" min");
  return h;
 };
 // Progressive-overload helper: compare the latest entry with the previous entry for each movement.
 function drawProgression(){
  const host=q("#gymProgression");if(!host)return;
  const groups={};exerciseRows().forEach(x=>{const k=x.exercise.toLowerCase();(groups[k]??=[]).push(x)});
  const rows=Object.values(groups).map(a=>a.sort((x,y)=>x.date.localeCompare(y.date))).map(a=>{
   const latest=a[a.length-1],prev=a.length>1?a[a.length-2]:null;
   const est=latest.estimated_1rm_kg,prior=prev?.estimated_1rm_kg;
   let note="First logged result";
   if(prev){note=est>prior+0.1?"Estimated strength is up":est<prior-0.1?"Estimated strength is down":"Estimated strength is broadly unchanged"}
   return {latest,prev,note};
  }).sort((a,b)=>a.latest.exercise.localeCompare(b.latest.exercise));
  host.innerHTML=rows.length?rows.map(x=>'<div class="dash-line"><span><strong>'+esc(x.latest.exercise)+'</strong><div class="small">Latest: '+x.latest.weight_kg+' kg × '+x.latest.reps+' · '+x.latest.date+(x.prev?'<br>Previous: '+x.prev.weight_kg+' kg × '+x.prev.reps+' · '+x.prev.date:"")+'</div></span><span class="small">'+x.note+'<br>e1RM '+x.latest.estimated_1rm_kg+' kg</span></div>').join(""):'<div class="small">Log a few sessions to see movement-by-movement trends.</div>';
 }
 function addProgression(){
  const host=q("#progress");if(!host||q("#gymProgressionCard"))return;
  const card=document.createElement("div");card.className="card";card.id="gymProgressionCard";
  card.innerHTML='<h3>Progressive overload</h3><p class="small">Estimated one-rep max uses the Epley formula. It is a rough trend indicator, not a measured max or a prescription to increase weight.</p><div id="gymProgression"></div>';
  host.appendChild(card);
 }
 // Exercise log gains sets, effort and notes. Existing entries remain valid.
 function enhanceExerciseLog(){
  const form=q("#vLogExercise")?.parentElement;if(!form||q("#vExerciseSets"))return;
  const extra=document.createElement("div");extra.className="formrow";extra.innerHTML='<div><label for="vExerciseSets">Sets</label><input class="field" id="vExerciseSets" type="number" min="1" value="3"></div><div><label for="vExerciseRpe">RPE (optional)</label><input class="field" id="vExerciseRpe" type="number" min="1" max="10" step=".5" placeholder="1–10"></div>';
  q("#vLogExercise").before(extra);
  const note=document.createElement("input");note.className="field";note.id="vExerciseNotes";note.placeholder="Notes (optional: machine, form, pain, etc.)";q("#vLogExercise").before(note);
  q("#vLogExercise").onclick=()=>{
   const name=q("#vExerciseName").value.trim(),weight=Number(q("#vExerciseWeight").value),reps=Number(q("#vExerciseReps").value),bw=Number(q("#vBodyWeight").value),sets=Math.max(1,Number(q("#vExerciseSets").value)||1),rpe=q("#vExerciseRpe").value;
   if(!name||!Number.isFinite(weight)||weight<0||reps<=0)return alert("Enter an exercise, weight and reps.");
   data.exerciseHistory=data.exerciseHistory||[];data.bodyWeightHistory=data.bodyWeightHistory||[];
   data.exerciseHistory.push({id:uid(),name,weight,reps,sets,date:dayKey(),rpe:rpe?Number(rpe):"",bodyweight:bw>0?bw:"",notes:q("#vExerciseNotes").value.trim()});
   if(bw>0)data.bodyWeightHistory.push({date:dayKey(),weight:bw});
   save();drawExerciseLog();
  };
 }
 function drawExerciseLog(){
  const host=q("#vExerciseHistory");if(!host)return;
  host.innerHTML=arr(data.exerciseHistory).slice(-15).reverse().map(x=>'<div class="dash-line"><span>'+esc(x.date)+' · '+esc(x.name)+'<div class="small">'+x.weight+' kg × '+x.reps+(x.sets?' · '+x.sets+' sets':'')+(x.rpe?' · RPE '+x.rpe:'')+(x.notes?' · '+esc(x.notes):"")+'</div></span></div>').join("")||'<div class="small">No exercise records yet.</div>';
  if(arr(data.bodyWeightHistory).length){const b=data.bodyWeightHistory[data.bodyWeightHistory.length-1];host.innerHTML+='<div class="small">Latest bodyweight: '+b.weight+' kg · '+b.date+'</div>'}
 }
 // Rest timer is intentionally manual-start; it never runs a notification or alarm in the background.
 function addRestTimer(){
  const host=q("#gym");if(!host||q("#restTimerCard"))return;
  const card=document.createElement("div");card.className="card";card.id="restTimerCard";
  card.innerHTML='<div class="row between"><h3>Rest timer</h3><strong id="restTimerDisplay" style="font-size:25px;font-variant-numeric:tabular-nums">01:30</strong></div><div class="btnrow"><button class="btn" data-rest="30">30 sec</button><button class="btn" data-rest="60">60 sec</button><button class="btn" data-rest="90">90 sec</button><button class="btn" data-rest="120">2 min</button></div><div class="btnrow" style="margin-top:8px"><button class="btn primary" id="restStart">Start</button><button class="btn" id="restPause">Pause</button><button class="btn" id="restReset">Reset</button></div><div class="small" id="restTimerStatus">Choose a duration, then start.</div>';
  host.appendChild(card);
  let remaining=90,total=90,timer=null;
  const display=()=>{q("#restTimerDisplay").textContent=String(Math.floor(remaining/60)).padStart(2,"0")+":"+String(remaining%60).padStart(2,"0")};
  card.querySelectorAll("[data-rest]").forEach(b=>b.onclick=()=>{clearInterval(timer);timer=null;remaining=total=Number(b.dataset.rest);display();q("#restTimerStatus").textContent="Ready."});
  q("#restStart").onclick=()=>{if(timer)return;q("#restTimerStatus").textContent="Rest timer running.";timer=setInterval(()=>{remaining=Math.max(0,remaining-1);display();if(!remaining){clearInterval(timer);timer=null;q("#restTimerStatus").textContent="Rest complete. Start your next set when ready."}},1000)};
  q("#restPause").onclick=()=>{clearInterval(timer);timer=null;q("#restTimerStatus").textContent="Paused."};
  q("#restReset").onclick=()=>{clearInterval(timer);timer=null;remaining=total;display();q("#restTimerStatus").textContent="Reset."};
 }
 // Daily nutrition history: averages are calculated only from dates with at least one logged meal.
 function addNutritionAverages(){
  const host=q("#nutrition");if(!host||q("#nutritionHistoryCard"))return;
  const card=document.createElement("div");card.className="card";card.id="nutritionHistoryCard";card.innerHTML='<h3>Nutrition consistency · 7 days</h3><div id="nutritionWeekStats"></div>';
  host.appendChild(card);
 }
 function drawNutritionAverages(){
  const host=q("#nutritionWeekStats");if(!host)return;
  const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return dayKey(d)});
  const rows=days.map(date=>{const meals=arr(data.mealLog).filter(m=>m.date===date);return {date,count:meals.length,kcal:meals.reduce((a,m)=>a+num(m.kcal),0),protein:meals.reduce((a,m)=>a+num(m.protein),0),carbs:meals.reduce((a,m)=>a+num(m.carbs),0),fat:meals.reduce((a,m)=>a+num(m.fat),0)}});
  const logged=rows.filter(x=>x.count),avg=k=>logged.length?Math.round(logged.reduce((a,x)=>a+x[k],0)/logged.length):0;
  host.innerHTML='<div class="grid2"><div><div class="metric">'+avg("kcal")+'</div><div class="small">Average kcal / logged day</div></div><div><div class="metric">'+avg("protein")+'g</div><div class="small">Average protein / logged day</div></div></div>'+
   rows.map(x=>'<div class="dash-line"><strong>'+new Date(x.date+"T12:00:00").toLocaleDateString("en-AU",{weekday:"short",day:"numeric"})+'</strong><span class="small">'+(x.count?Math.round(x.kcal)+' kcal · '+Math.round(x.protein)+'g P · '+Math.round(x.carbs)+'g C · '+Math.round(x.fat)+'g F':'No meals logged')+'</span></div>').join("")+
   '<p class="small">Averages exclude days with no logged meals; incomplete logging can make totals look artificially low.</p>';
 }
 // Habit history and routine progress, with explicit blank days rather than treating them as failures.
 function addHabitHistory(){
  const host=q("#habits");if(!host||q("#habitHistoryCard"))return;
  const card=document.createElement("div");card.className="card";card.id="habitHistoryCard";card.innerHTML='<h3>Habit history · 7 days</h3><div id="habitHistoryRows"></div>';
  host.appendChild(card);
 }
 function drawHabitHistory(){
  const host=q("#habitHistoryRows");if(!host)return;
  host.innerHTML=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const k=dayKey(d),log=data.habitLog?.[k]||{},done=arr(data.habits).filter(h=>log[h.id]).length,total=arr(data.habits).length;return '<div class="dash-line"><strong>'+d.toLocaleDateString("en-AU",{weekday:"short",day:"numeric"})+'</strong><span class="small">'+done+'/'+total+' habits · '+(total?Math.round(done/total*100):0)+'%</span></div>'}).join("");
 }
 const priorSave=save;
 save=function(){priorSave();drawProgression();drawExerciseLog();drawNutritionAverages();drawHabitHistory()};
 const priorShow=showView;
 showView=function(v){priorShow(v);if(v==="gym")addRestTimer();drawProgression();drawExerciseLog();drawNutritionAverages();drawHabitHistory()};
 const priorGymRender=renderGym;
 renderGym=function(){priorGymRender();addRestTimer()};
 addAnalysisExports();addProgression();enhanceExerciseLog();addRestTimer();addNutritionAverages();addHabitHistory();
 drawProgression();drawExerciseLog();drawNutritionAverages();drawHabitHistory();
})();
