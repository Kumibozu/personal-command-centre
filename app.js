const $ = s => document.querySelector(s);
const STORE = "personal-command-centre-v1";
const defaultRoutine = [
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
const gym = [
 ["Monday","Upper A","Upper-body strength"],
 ["Tuesday","Lower A","Lower-body strength"],
 ["Wednesday","Rest","Recovery; no gym"],
 ["Thursday","Upper B","Upper-body strength"],
 ["Friday","Rest","Recovery; no gym"],
 ["Saturday","Lower B","Lower-body strength"],
 ["Sunday","Rest","Recovery / prepare for week"]
];
const seedTasks = [
 {id:"t1",title:"Drink water and get morning light",category:"Daily",days:[0,1,2,3,4,5,6],done:{}},
 {id:"t2",title:"Eat planned meals",category:"Daily",days:[0,1,2,3,4,5,6],done:{}},
 {id:"t3",title:"Prepare clothes and essentials for tomorrow",category:"Evening",days:[0,1,2,3,4,5,6],done:{}},
 {id:"t4",title:"Complete planned workout or recovery",category:"Fitness",days:[0,1,2,3,4,5,6],done:{}}
];
const seedProjects = [
 {id:"p1",name:"Brisbane home purchase",description:"Build deposit and emergency savings; research suitable properties.",status:"Active",tasks:["Maintain house savings habit","Build emergency fund","Progress toward higher-paying government office role"]},
 {id:"p2",name:"R31 Skyline project",description:"Keep the 1989 Skyline reliable and develop the retro JDM dashboard concept.",status:"Active",tasks:["Work through maintenance items","Plan dashboard build"]},
 {id:"p3",name:"Fitness & physique",description:"Build a lean, athletic physique with consistent training, nutrition and sleep.",status:"Active",tasks:["Follow weekly gym split","Track progress consistently"]}
];
let data = load();
function load(){try{const x=JSON.parse(localStorage.getItem(STORE));if(x)return {...defaults(),...x}}catch(e){}return defaults()}
function defaults(){return {routine:defaultRoutine.map(x=>({time:x[0],title:x[1],detail:x[2]})),tasks:seedTasks,projects:seedProjects,reminders:{enabled:false,morning:"08:00",afternoon:"15:00",evening:"19:00"},lastReminder:{},history:{}}}
function save(){localStorage.setItem(STORE,JSON.stringify(data));render()}
function dayKey(d=new Date()){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
function todayTasks(){const dow=new Date().getDay();return data.tasks.filter(t=>!t.days||t.days.includes(dow))}
function isDone(t){return !!(t.done&&t.done[dayKey()])}
function setDone(id,v){const t=data.tasks.find(x=>x.id===id);t.done=t.done||{};if(v)t.done[dayKey()]=true;else delete t.done[dayKey()];save()}
function currentGym(){return gym[new Date().getDay()===0?6:new Date().getDay()-1]}
function greeting(){const h=new Date().getHours();return h<12?"Good morning.":h<18?"Good afternoon.":"Good evening."}
function fmtDate(){return new Intl.DateTimeFormat("en-AU",{weekday:"short",day:"numeric",month:"short",timeZone:"Australia/Brisbane"}).format(new Date())}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function render(){
 $("#todayDate").textContent=fmtDate();$("#greeting").textContent=greeting();
 const todays=todayTasks(),done=todays.filter(isDone).length,pct=todays.length?Math.round(done/todays.length*100):0;
 $("#dayProgress").style.width=pct+"%";$("#progressText").textContent=`${done} of ${todays.length} tasks complete`;$("#progressPct").textContent=pct+"%";
 const g=currentGym();$("#workoutPill").textContent=g[1].toUpperCase();$("#workoutName").textContent=g[1];$("#workoutDetail").textContent=g[2];
 const now=new Date(),mins=now.getHours()*60+now.getMinutes(),next=data.routine.map(r=>({...r,m:+r.time.slice(0,2)*60+ +r.time.slice(3)})).find(r=>r.m>mins);
 $("#nextTime").textContent=next?next.time:"Tomorrow";$("#nextLabel").textContent=next?next.title:"Daily routine starts again";
 $("#todayTasks").innerHTML=todays.length?todays.map(taskHTML).join(""):'<div class="empty">No tasks scheduled for today.</div>';
 $("#upcoming").innerHTML=data.routine.filter(r=>{const m=+r.time.slice(0,2)*60+ +r.time.slice(3);return m>=mins}).slice(0,4).map(r=>routineHTML(r)).join("")||'<div class="empty">You have reached the end of today’s routine.</div>';
 $("#routineList").innerHTML=data.routine.map(r=>routineHTML(r,true)).join("");
 $("#gymList").innerHTML=gym.map((x,i)=>`<div class="routine-item"><div class="routine-time">${x[0].slice(0,3)}</div><div style="flex:1"><div class="row between"><strong>${x[1]}</strong>${i===((new Date().getDay()+6)%7)?'<span class="pill">TODAY</span>':''}</div><div class="small">${x[2]}</div></div></div>`).join("");
 const filter=$("#taskFilter")?.value||"all",all=data.tasks.filter(t=>filter==="all"||(filter==="open"&&!isDone(t))||(filter==="done"&&isDone(t)));
 $("#allTasks").innerHTML=all.length?all.map(taskHTML).join(""):'<div class="empty">Nothing here.</div>';
 $("#projectList").innerHTML=data.projects.length?data.projects.map(p=>`<div class="task"><div style="flex:1"><div class="row between"><strong>${esc(p.name)}</strong><span class="pill">${esc(p.status||"Active")}</span></div><div class="taskmeta">${esc(p.description||"")}</div>${(p.tasks||[]).length?`<ul class="small">${p.tasks.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}</div><button class="btn ghost" onclick="editProject('${p.id}')">Edit</button></div>`).join(""):'<div class="empty">No projects yet.</div>';
 $("#remindersEnabled").checked=!!data.reminders.enabled;$("#morningTime").value=data.reminders.morning;$("#afternoonTime").value=data.reminders.afternoon;$("#eveningTime").value=data.reminders.evening;
 $("#notificationStatus").textContent=("Notification" in window)?`Permission: ${Notification.permission}.`:"Notifications are not supported in this browser.";
}
function taskHTML(t){return `<div class="task ${isDone(t)?"done":""}"><input type="checkbox" ${isDone(t)?"checked":""} aria-label="Complete ${esc(t.title)}" onchange="setDone('${t.id}',this.checked)"><div style="flex:1"><div class="taskname">${esc(t.title)}</div><div class="taskmeta">${esc(t.category||"General")}</div></div></div>`}
function routineHTML(r,edit=false){return `<div class="routine-item"><div class="routine-time">${esc(r.time)}</div><div style="flex:1"><strong>${esc(r.title)}</strong><div class="small">${esc(r.detail)}</div></div>${edit?`<button class="btn ghost" onclick="editRoutine('${r.time}')">Edit</button>`:""}</div>`}
function showView(v){document.querySelectorAll(".view").forEach(x=>x.classList.toggle("active",x.id===v));document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x.dataset.view===v))}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
$("#taskFilter").addEventListener("change",render);
function openModal(title,html){$("#modalTitle").textContent=title;$("#modalBody").innerHTML=html;$("#modal").classList.add("open")}
function closeModal(){$("#modal").classList.remove("open")}
$("#closeModal").onclick=closeModal;$("#modal").addEventListener("click",e=>{if(e.target.id==="modal")closeModal()});
function taskForm(t={}){openModal(t.id?"Edit task":"New task",`<label>Task</label><input class="field" id="fTitle" value="${esc(t.title||"")}" placeholder="What needs doing?"><label>Category</label><input class="field" id="fCat" value="${esc(t.category||"General")}"><label>Repeat on</label><div class="small">Choose the days this task appears.</div><div class="btnrow" id="daysPick">${["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((d,i)=>`<label class="pill"><input type="checkbox" value="${i}" ${!t.days||t.days.includes(i)?"checked":""}> ${d}</label>`).join("")}</div><div class="btnrow" style="margin-top:16px"><button class="btn primary" id="saveTask">Save task</button>${t.id?'<button class="btn danger" id="deleteTask">Delete</button>':""}</div>`);
 $("#saveTask").onclick=()=>{const title=$("#fTitle").value.trim();if(!title)return;const days=[...$("#daysPick").querySelectorAll("input:checked")].map(x=>+x.value);if(t.id){Object.assign(t,{title,category:$("#fCat").value.trim(),days})}else data.tasks.push({id:"t"+Date.now(),title,category:$("#fCat").value.trim(),days,done:{}});save();closeModal()};
 if(t.id)$("#deleteTask").onclick=()=>{if(confirm("Delete this task?")){data.tasks=data.tasks.filter(x=>x.id!==t.id);save();closeModal()}}
}
$("#addTask").onclick=()=>taskForm();$("#addTaskHome").onclick=()=>taskForm();
function editRoutine(time){const r=data.routine.find(x=>x.time===time);openModal("Edit routine item",`<label>Time</label><input class="field" id="rTime" type="time" value="${r.time}"><label>Title</label><input class="field" id="rTitle" value="${esc(r.title)}"><label>Details</label><input class="field" id="rDetail" value="${esc(r.detail)}"><div class="btnrow" style="margin-top:15px"><button class="btn primary" id="saveRoutine">Save</button></div>`);$("#saveRoutine").onclick=()=>{r.time=$("#rTime").value;r.title=$("#rTitle").value.trim();r.detail=$("#rDetail").value.trim();data.routine.sort((a,b)=>a.time.localeCompare(b.time));save();closeModal()}}
$("#editRoutine").onclick=()=>openModal("Edit routine",`<p class="small">Tap an individual “Edit” button beside a routine item to change its time or details.</p><button class="btn primary" onclick="closeModal()">Done</button>`);
window.editRoutine=editRoutine;window.setDone=setDone;
function projectForm(p={}){openModal(p.id?"Edit project":"New project",`<label>Project name</label><input class="field" id="pName" value="${esc(p.name||"")}"><label>Description</label><textarea class="field" id="pDesc" rows="3">${esc(p.description||"")}</textarea><label>Status</label><select class="field" id="pStatus"><option ${p.status==="Active"?"selected":""}>Active</option><option ${p.status==="On hold"?"selected":""}>On hold</option><option ${p.status==="Completed"?"selected":""}>Completed</option></select><label>Next steps (one per line)</label><textarea class="field" id="pTasks" rows="4">${esc((p.tasks||[]).join("\n"))}</textarea><div class="btnrow" style="margin-top:15px"><button class="btn primary" id="saveProject">Save project</button>${p.id?'<button class="btn danger" id="deleteProject">Delete</button>':""}</div>`);
 $("#saveProject").onclick=()=>{const v={name:$("#pName").value.trim(),description:$("#pDesc").value.trim(),status:$("#pStatus").value,tasks:$("#pTasks").value.split("\n").map(x=>x.trim()).filter(Boolean)};if(!v.name)return;if(p.id)Object.assign(p,v);else data.projects.push({id:"p"+Date.now(),...v});save();closeModal()};
 if(p.id)$("#deleteProject").onclick=()=>{if(confirm("Delete this project?")){data.projects=data.projects.filter(x=>x.id!==p.id);save();closeModal()}}
}
$("#addProject").onclick=()=>projectForm();window.editProject=id=>projectForm(data.projects.find(x=>x.id===id));
$("#saveReminders").onclick=()=>{data.reminders={enabled:$("#remindersEnabled").checked,morning:$("#morningTime").value,afternoon:$("#afternoonTime").value,evening:$("#eveningTime").value};save();scheduleReminderCheck();alert("Reminder settings saved.")};
$("#requestNotifications").onclick=async()=>{if(!("Notification"in window)){alert("Notifications are not supported in this browser.");return}const p=await Notification.requestPermission();$("#notificationStatus").textContent=`Permission: ${p}.`;if(p==="granted")alert("Notifications allowed. Keep the app installed and open regularly; Android may still delay background delivery.")};
let reminderTimer=null;
function scheduleReminderCheck(){if(reminderTimer)clearInterval(reminderTimer);reminderTimer=null;if(!data.reminders.enabled||!("Notification"in window)||Notification.permission!=="granted")return;checkReminders();reminderTimer=setInterval(checkReminders,60000)}
function checkReminders(){if(!data.reminders.enabled||Notification.permission!=="granted")return;const d=new Date(),key=dayKey(),hm=`${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`;for(const [k,title,body] of [["morning","Morning check-in","Check your priorities, food and plan for the day."],["afternoon","Afternoon progress check","Review what is done and what still matters today."],["evening","Evening routine check-in","Prepare for tomorrow, complete your checklist and wind down."]]){if(hm===data.reminders[k]&&data.lastReminder[k]!==key){new Notification(title,{body,icon:"icon.svg",tag:k});data.lastReminder[k]=key;localStorage.setItem(STORE,JSON.stringify(data))}}}
$("#exportData").onclick=()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="command-centre-backup.json";a.click();URL.revokeObjectURL(a.href)};
$("#importData").onclick=()=>$("#importFile").click();$("#importFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const x=JSON.parse(await f.text());if(!x.tasks||!x.routine||!x.projects)throw Error();data={...defaults(),...x};save();alert("Backup imported.")}catch(err){alert("That file does not look like a valid Command Centre backup.")}e.target.value=""};
$("#resetData").onclick=()=>{if(confirm("This permanently clears this app's local data on this device. Export a backup first if you may need it. Continue?")){localStorage.removeItem(STORE);data=defaults();save()}};
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
render();scheduleReminderCheck();
