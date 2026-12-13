(() => {
"use strict";
const $ = id => document.getElementById(id);
const DAY = new Date().toISOString().slice(0,10);
const plans = [
  ["1 menit lari + 2 menit jalan","6 putaran","Membangun kebiasaan dan mengenali ritme tubuh."],
  ["90 detik lari + 2 menit jalan","6 putaran","Menambah sedikit waktu jogging dengan nyaman."],
  ["2 menit lari + 2 menit jalan","6 putaran","Melatih napas dan menjaga ritme yang stabil."],
  ["3 menit lari + 2 menit jalan","5 putaran","Meningkatkan daya tahan secara bertahap."],
  ["5 menit lari + 2 menit jalan","4 putaran","Membiasakan tubuh berlari dalam blok lebih panjang."],
  ["8 menit lari + 2 menit jalan","3 putaran","Menjaga konsistensi selama interval lari."],
  ["10 menit lari + 2 menit jalan","3 putaran","Membangun rasa percaya diri dan kontrol pace."],
  ["15 menit lari + 2 menit jalan","2 putaran","Merayakan fondasi lari yang sudah dibangun."]
];
const weekdays = ["Senin","Rabu","Jumat"];
const starterMeals = [
 {id:"m1",name:"Oatmeal pisang dan telur",time:"Sarapan",origin:"international",emoji:"🥣",desc:"Oat, pisang, dan telur rebus sebagai pilihan sarapan."},
 {id:"m2",name:"Nasi, ayam panggang, sayur bening",time:"Makan siang",origin:"indonesia",emoji:"🍚",desc:"Karbohidrat, protein, dan sayuran dalam satu piring."},
 {id:"m3",name:"Pisang dan yoghurt",time:"Camilan",origin:"international",emoji:"🍌",desc:"Camilan sederhana untuk mengisi energi."},
 {id:"m4",name:"Nasi merah, tempe, tumis kangkung",time:"Makan malam",origin:"indonesia",emoji:"🥬",desc:"Menu rumahan dengan sumber protein nabati."},
 {id:"m5",name:"Roti gandum, alpukat, telur",time:"Sarapan",origin:"international",emoji:"🥑",desc:"Pilihan sarapan dengan serat dan protein."},
 {id:"m6",name:"Gado-gado dan lontong",time:"Makan siang",origin:"indonesia",emoji:"🥗",desc:"Sayuran, tahu, dan saus kacang; sesuaikan porsinya."},
 {id:"m7",name:"Ubi kukus dan kacang",time:"Camilan",origin:"indonesia",emoji:"🍠",desc:"Camilan praktis dengan karbohidrat dan lemak nabati."},
 {id:"m8",name:"Pasta tuna dan sayuran",time:"Makan malam",origin:"international",emoji:"🍝",desc:"Pasta dengan tuna dan sayuran."}
];
const defaultState = () => ({
 checks:{}, notes:[], runs:[], xp:0, meals:starterMeals.map(x=>({...x,done:false})),
 water:{date:DAY,amount:0,goal:2000}, profile:{name:"Jerry",height:"",weight:"",goal:"habit"},
 preRun:{}, postRun:{}, daily:{date:DAY,checks:{}}
});
let state;
try { state = {...defaultState(), ...JSON.parse(localStorage.getItem("rwj-v2")||"{}")}; }
catch { state = defaultState(); }
state.checks ||= {}; state.notes ||= []; state.runs ||= []; state.meals ||= starterMeals.map(x=>({...x,done:false}));
state.profile ||= defaultState().profile; state.water ||= defaultState().water; state.preRun ||= {}; state.postRun ||= {};
if (!state.water || state.water.date !== DAY) state.water={date:DAY,amount:0,goal:state.water?.goal||2000};
if (!state.daily || state.daily.date !== DAY) state.daily={date:DAY,checks:{}};
let selectedWeek=Math.min(8,Math.max(1,Math.floor(Object.values(state.checks).filter(Boolean).length/3)+1));
let foodFilter="all", toastTimer=null, timer=null, timerSegments=[], timerIndex=0, timerRemaining=0;
const escapeHTML = s => String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function save(){localStorage.setItem("rwj-v2",JSON.stringify(state));}
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2300);}
function todayKey(){return new Date().toISOString().slice(0,10);}
function levelInfo(xp){const names=["New Runner","Active Starter","Pace Builder","Trail Explorer","Endurance Hero","Run Legend"];const level=Math.min(6,Math.floor(Math.max(0,xp)/100)+1);return {level,name:names[level-1],progress:level===6?100:xp%100,next:level*100};}
function award(points,reason){state.xp=(state.xp||0)+points;save();toast(`+${points} XP · ${reason}`);renderAll();}
function sessionsDone(){return Object.values(state.checks).filter(Boolean).length;}
function totalKm(){return state.runs.reduce((s,r)=>s+(Number(r.km)||0),0);}
function showView(name){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+name));document.querySelectorAll(".nav-item").forEach(v=>v.classList.toggle("active",v.dataset.view===name));if(name==="gps"&&window.initGPS)window.initGPS();if(name==="progress")renderProgress();window.scrollTo({top:0,behavior:"smooth"});}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.go)));
$("openProfile").addEventListener("click",()=>showView("profile"));

function renderHome(){
 const info=levelInfo(state.xp||0);$("helloName").textContent=state.profile.name||"Runner";$("topStreak").textContent=new Set(Object.keys(state.checks).filter(k=>state.checks[k]).map(k=>k.split("-")[0])).size;
 $("homeLevel").textContent="LEVEL "+info.level;$("homeSessions").textContent=sessionsDone();$("homeDistance").textContent=totalKm().toFixed(1);$("homeXp").textContent=state.xp||0;
 $("progressLevel").textContent=info.level;$("levelName").textContent=info.name;$("xpPercent").textContent=info.progress+"%";$("xpBar").style.width=info.progress+"%";$("xpCurrent").textContent=(state.xp||0)+" XP";$("xpNext").textContent=info.level===6?"Level maksimum tercapai":`${info.next-(state.xp||0)} XP menuju level ${info.level+1}`;
 const wk=Math.min(8,Math.max(1,Math.floor(sessionsDone()/3)+1));$("homeMission").textContent=wk>8?"Konsistensi adalah kemenangan":"Selesaikan sesi minggu "+wk;$("homeMissionText").textContent=wk>8?"Pertahankan kebiasaan baikmu.":"Target hari ini: bergerak dengan nyaman dan catat progresmu.";
 $("todayLabel").textContent=new Date().toLocaleDateString("id-ID",{weekday:"short",day:"numeric",month:"short"});
 const daily=[["warmup","Pemanasan 5–8 menit"],["move","Sesi gerak / latihan ringan"],["water","Cukupi minum sepanjang hari"],["reflect","Catat kondisi tubuhmu"]];
 $("dailyChecklist").innerHTML=daily.map(([k,label])=>`<label class="check-row ${state.daily.checks[k]?"done":""}"><input type="checkbox" data-daily="${k}" ${state.daily.checks[k]?"checked":""}><span>${label}</span></label>`).join("");
 document.querySelectorAll("[data-daily]").forEach(c=>c.addEventListener("change",()=>{state.daily.checks[c.dataset.daily]=c.checked;save();renderHome();if(c.checked)award(3,"kebiasaan baik");}));
}
function renderProgram(){
 $("weekSelector").innerHTML=plans.map((p,i)=>`<button class="week-btn ${selectedWeek===i+1?"active":""}" data-week="${i+1}">Minggu ${i+1}</button>`).join("");
 const p=plans[selectedWeek-1];$("programWeekTag").textContent="MINGGU "+selectedWeek;$("programTitle").textContent=p[0];$("programRounds").textContent=p[1];$("programFocus").textContent=p[2];
 const done=weekdays.filter((_,i)=>state.checks[`${selectedWeek}-${i}`]).length;$("weekDoneCount").textContent=done+"/3 selesai";
 $("weekChecklist").innerHTML=weekdays.map((d,i)=>{const k=`${selectedWeek}-${i}`,v=!!state.checks[k];return `<label class="check-session ${v?"done":""}"><input type="checkbox" data-session="${k}" ${v?"checked":""}><span><b>${d} · Sesi latihan</b><small>${v?"Sesi selesai — bagus!":"Tandai setelah latihan selesai"}</small></span></label>`}).join("");
 document.querySelectorAll("[data-week]").forEach(b=>b.addEventListener("click",()=>{selectedWeek=+b.dataset.week;renderProgram();}));
 document.querySelectorAll("[data-session]").forEach(c=>c.addEventListener("change",()=>{const k=c.dataset.session;if(c.checked&&!state.checks[k]){state.checks[k]=true;state.xp=(state.xp||0)+20;toast("+20 XP · Sesi latihan selesai");}else{delete state.checks[k];}save();renderAll();}));
 const pre=[["shoes","Sepatu dan pakaian nyaman"],["water","Minum secukupnya sebelum mulai"],["route","Pilih rute yang aman"],["warm","Pemanasan dinamis 5–8 menit"]];
 $("preRunChecklist").innerHTML=pre.map(([k,t])=>`<label class="check-row ${state.preRun[k]?"done":""}"><input type="checkbox" data-pre="${k}" ${state.preRun[k]?"checked":""}><span>${t}</span></label>`).join("");
 const post=[["cool","Jalan perlahan untuk pendinginan"],["stretch","Peregangan ringan tanpa memaksa"],["rehydrate","Minum dan pulihkan cairan"],["reflect","Periksa kondisi tubuh setelah latihan"]];
 $("postRunChecklist").innerHTML=post.map(([k,t])=>`<label class="check-row ${state.postRun[k]?"done":""}"><input type="checkbox" data-post="${k}" ${state.postRun[k]?"checked":""}><span>${t}</span></label>`).join("");
 document.querySelectorAll("[data-pre]").forEach(c=>c.addEventListener("change",()=>{state.preRun[c.dataset.pre]=c.checked;save();renderProgram();if(c.checked)award(2,"persiapan pra-lari");}));
 document.querySelectorAll("[data-post]").forEach(c=>c.addEventListener("change",()=>{state.postRun[c.dataset.post]=c.checked;save();renderProgram();if(c.checked)award(2,"pemulihan tercatat");}));
}
$("startProgramTimer").addEventListener("click",()=>{const p=plans[selectedWeek-1][0].match(/(\d+)\s*menit lari \+ (\d+)\s*menit jalan/);$("runMins").value=p?.[1]||1;$("walkMins").value=p?.[2]||2;$("rounds").value=parseInt(plans[selectedWeek-1][1])||6;buildTimer();showView("timer");});
function fmt(sec){return String(Math.floor(sec/60)).padStart(2,"0")+":"+String(sec%60).padStart(2,"0");}
function buildTimer(){if(timer)clearInterval(timer);timer=null;const run=Math.max(1,Math.min(30,+$("runMins").value||1))*60,walk=Math.max(1,Math.min(15,+$("walkMins").value||2))*60,n=Math.max(1,Math.min(12,+$("rounds").value||6));timerSegments=[];for(let i=0;i<n;i++){timerSegments.push({name:"JOGGING",duration:run},{name:"JALAN",duration:walk});}timerIndex=0;timerRemaining=timerSegments[0].duration;renderTimer();}
function renderTimer(){const seg=timerSegments[timerIndex];$("timerPhase").textContent=seg?.name||"SESI SELESAI";$("timerClock").textContent=fmt(timerRemaining);$("timerDetail").textContent=seg?`Putaran ${Math.floor(timerIndex/2)+1} dari ${timerSegments.length/2}`:"Atur interval lalu tekan mulai."; $("timerDots").innerHTML=timerSegments.map((_,i)=>`<span class="${i<timerIndex?"done":""}"></span>`).join("");}
function say(text){if($("voiceCue").checked&&"speechSynthesis"in window){speechSynthesis.cancel();speechSynthesis.speak(new SpeechSynthesisUtterance(text));}}
function timerTick(){if(timerRemaining>0){timerRemaining--;renderTimer();return;}timerIndex++;if(timerIndex>=timerSegments.length){clearInterval(timer);timer=null;$("timerPhase").textContent="SESI SELESAI";$("timerDetail").textContent="Hebat! Jalan santai dan lakukan pendinginan.";say("Sesi selesai. Bagus sekali.");if(navigator.vibrate)navigator.vibrate([150,80,150]);return;}timerRemaining=timerSegments[timerIndex].duration;renderTimer();say(timerSegments[timerIndex].name==="JOGGING"?"Mulai jogging":"Mulai jalan");if(navigator.vibrate)navigator.vibrate(120);}
$("timerStart").addEventListener("click",()=>{if(!timerSegments.length)buildTimer();if(timer)return;timer=setInterval(timerTick,1000);say("Mulai latihan");});
$("timerPause").addEventListener("click",()=>{if(timer){clearInterval(timer);timer=null;toast("Timer dijeda");}});
$("timerReset").addEventListener("click",buildTimer);
["runMins","walkMins","rounds"].forEach(id=>$(id).addEventListener("change",buildTimer));

function renderNutrition(){
 const meals=state.meals.filter(m=>foodFilter==="all"||m.origin===foodFilter);
 $("mealList").innerHTML=meals.length?meals.map(m=>`<article class="meal-card"><div class="meal-emoji">${escapeHTML(m.emoji||"🍽️")}</div><div><div class="meal-meta">${escapeHTML(m.time)} · ${m.origin==="indonesia"?"INDONESIA":"INTERNASIONAL"}</div><h3>${escapeHTML(m.name)}</h3><p>${escapeHTML(m.desc||"Menu pilihanmu.")}</p></div><div><label class="meal-check"><input type="checkbox" data-meal="${escapeHTML(m.id)}" ${m.done?"checked":""}> Dipilih</label>${m.custom?`<button class="meal-delete" data-delete-meal="${escapeHTML(m.id)}" aria-label="Hapus menu">×</button>`:""}</div></article>`).join(""):'<div class="empty-state">Belum ada menu pada kategori ini.</div>';
 document.querySelectorAll("[data-food-filter]").forEach(b=>b.classList.toggle("active",b.dataset.foodFilter===foodFilter));
 document.querySelectorAll("[data-meal]").forEach(c=>c.addEventListener("change",()=>{const m=state.meals.find(x=>x.id===c.dataset.meal);if(m){m.done=c.checked;save();if(c.checked)award(2,"pilihan menu tercatat");}}));
 document.querySelectorAll("[data-delete-meal]").forEach(b=>b.addEventListener("click",()=>{state.meals=state.meals.filter(x=>x.id!==b.dataset.deleteMeal);save();renderNutrition();toast("Menu dihapus");}));
}
document.querySelectorAll("[data-food-filter]").forEach(b=>b.addEventListener("click",()=>{foodFilter=b.dataset.foodFilter;renderNutrition();}));
$("addMeal").addEventListener("click",()=>{const name=$("newMealName").value.trim();if(!name){toast("Isi nama makanan terlebih dahulu");return;}state.meals.push({id:"custom-"+Date.now(),name,time:$("newMealTime").value,origin:$("newMealOrigin").value,emoji:"🍽️",desc:"Menu tambahan dari daftar pribadimu.",done:false,custom:true});$("newMealName").value="";save();renderNutrition();toast("Menu berhasil ditambahkan");});

function renderWater(){$("waterTotal").textContent=state.water.amount.toLocaleString("id-ID");$("waterGoal").value=state.water.goal;$("waterGoalText").textContent=`Target harian yang kamu atur: ${Number(state.water.goal).toLocaleString("id-ID")} ml`;$("waterBar").style.width=Math.min(100,state.water.amount/Math.max(1,state.water.goal)*100)+"%";}
document.querySelectorAll("[data-water]").forEach(b=>b.addEventListener("click",()=>{state.water.amount+=+b.dataset.water;save();renderWater();toast(`+${b.dataset.water} ml tercatat`);}));
$("saveWaterGoal").addEventListener("click",()=>{state.water.goal=Math.max(500,Math.min(6000,+$("waterGoal").value||2000));save();renderWater();toast("Target hidrasi diperbarui");});
$("resetWater").addEventListener("click",()=>{state.water.amount=0;save();renderWater();toast("Catatan air minum direset");});

const achievements=[
 ["first","🌱","Langkah Pertama","Selesaikan 1 sesi",()=>sessionsDone()>=1],
 ["five","🔥","Mulai Konsisten","Selesaikan 5 sesi",()=>sessionsDone()>=5],
 ["ten","🏃","Runner in Motion","Selesaikan 10 sesi",()=>sessionsDone()>=10],
 ["gps1","📍","Jelajah Pertama","Simpan 1 rekaman GPS",()=>state.runs.length>=1],
 ["fivekm","🛣️","Five Kilometer","Total GPS mencapai 5 km",()=>totalKm()>=5],
 ["journal","📔","Reflektif","Tulis 1 jurnal",()=>state.notes.length>=1],
 ["water","💧","Hydration Buddy","Catat 1.000 ml air",()=>state.water.amount>=1000],
 ["xp","⚡","XP Collector","Kumpulkan 100 XP",()=>(state.xp||0)>=100],
 ["eight","🏆","Program Finisher","Selesaikan 24 sesi checklist",()=>sessionsDone()>=24]
];
function renderProgress(){
 $("progressSessions").textContent=sessionsDone();$("progressKm").textContent=totalKm().toFixed(2);$("progressXp").textContent=state.xp||0;
 const vals=Array.from({length:8},(_,i)=>({label:"M"+(i+1),value:[0,1,2].filter(day=>state.checks[`${i+1}-${day}`]).length}));
 $("weeklyChart").innerHTML=vals.map(v=>`<div class="bar-column"><b>${v.value}/3</b><div class="bar" style="height:${Math.max(4,v.value/3*100)}%"></div><small>${v.label}</small></div>`).join("");
 $("achievementGrid").innerHTML=achievements.map(([id,emoji,name,desc,test])=>`<div class="achievement ${test()?"unlocked":""}"><span>${emoji}</span><b>${name}</b><small>${desc}</small></div>`).join("");
}
function renderJournal(){
 $("journalHistory").innerHTML=state.notes.length?state.notes.slice().reverse().map(n=>`<article class="history-item"><div><b>${escapeHTML(n.date)} · ${escapeHTML(n.mood||"📝")}</b><small>${escapeHTML(n.text)}${n.sleepHours?` · Tidur ${escapeHTML(n.sleepHours)} jam`:""}${n.fatigue?` · Kelelahan ${escapeHTML(n.fatigue)}`:""}</small></div></article>`).join(""):'<div class="empty-state">Belum ada catatan. Ceritakan satu hal kecil dari perjalananmu.</div>';
}
$("journalDate").value=DAY;
$("saveNote").addEventListener("click",()=>{const text=$("journalNote").value.trim();if(!text){toast("Tulis catatan terlebih dahulu");return;}state.notes.push({date:$("journalDate").value||DAY,mood:$("journalMood").value,sleepHours:$("sleepHours").value||"",fatigue:$("fatigueLevel").value,text});state.xp=(state.xp||0)+10;save();$("journalNote").value="";$("journalStatus").textContent="Catatan tersimpan di perangkat ini. +10 XP";renderAll();toast("+10 XP · Jurnal tersimpan");});
function renderProfile(){const p=state.profile;$("profileName").value=p.name||"Jerry";$("profileHeight").value=p.height||"";$("profileWeight").value=p.weight||"";$("profileGoal").value=p.goal||"habit";$("profileDisplayName").textContent=p.name||"Runner";const i=levelInfo(state.xp||0);$("profileLevel").textContent=`LEVEL ${i.level} · ${i.name.toUpperCase()}`;$("openProfile").textContent=(p.name||"J").charAt(0).toUpperCase();}
$("saveProfile").addEventListener("click",()=>{state.profile={name:$("profileName").value.trim()||"Runner",height:$("profileHeight").value,weight:$("profileWeight").value,goal:$("profileGoal").value};save();renderProfile();renderHome();toast("Profil disimpan");});
function exportData(){const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="run-with-jerry-backup.json";a.click();URL.revokeObjectURL(url);toast("Cadangan data dibuat");}
$("exportData").addEventListener("click",exportData);$("exportData2").addEventListener("click",exportData);
$("importData").addEventListener("change",async e=>{const file=e.target.files?.[0];if(!file)return;try{const imported=JSON.parse(await file.text());if(!imported||typeof imported!=="object")throw Error();state={...defaultState(),...imported};save();renderAll();toast("Cadangan berhasil diimpor");}catch{toast("File cadangan tidak valid");}e.target.value="";});
$("clearData").addEventListener("click",()=>{if(!confirm("Hapus seluruh data Run With Jerry dari perangkat ini? Tindakan ini tidak dapat dibatalkan."))return;state=defaultState();save();renderAll();toast("Data lokal telah direset");});
function renderAll(){renderHome();renderProgram();renderNutrition();renderWater();renderProgress();renderJournal();renderProfile();if(window.renderGPSHistory)window.renderGPSHistory();}
window.RWJ={get state(){return state;},save,award,toast,renderAll,escapeHTML};
buildTimer();renderAll();
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
})();
