(() => {
"use strict";
const $ = id => document.getElementById(id);
const RWJ = window.RWJ;
let map=null,line=null,marker=null,watchId=null,points=[],meters=0,startAt=0,elapsedBefore=0,mode="idle",lastSpeed=0,tick=null;
const rad=x=>x*Math.PI/180;
function distance(a,b){const R=6371000,dLat=rad(b.lat-a.lat),dLng=rad(b.lng-a.lng),v=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLng/2)**2;return 2*R*Math.asin(Math.sqrt(v));}
function elapsed(){return elapsedBefore+(mode==="recording"?Math.floor((Date.now()-startAt)/1000):0);}
function fmt(s){return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");}
function stats(){const sec=elapsed(),km=meters/1000,pace=km>.03?sec/60/km:0;$("gpsDistance").textContent=km.toFixed(2);$("gpsDuration").textContent=fmt(sec);$("gpsPace").textContent=pace?`${Math.floor(pace)}:${String(Math.floor(pace%1*60)).padStart(2,"0")}`:"—";$("gpsSpeed").textContent=lastSpeed.toFixed(1);}
function initMap(){if(map||!window.L)return;map=L.map("map",{zoomControl:false}).setView([-6.2,106.816],13);L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}).addTo(map);line=L.polyline([],{color:"#1e9b68",weight:5}).addTo(map);}
function draw(){if(!map)return;const ll=points.map(p=>[p.lat,p.lng]);line.setLatLngs(ll);if(ll.length){if(!marker)marker=L.circleMarker(ll.at(-1),{radius:7,color:"#fff",weight:3,fillColor:"#1e9b68",fillOpacity:1}).addTo(map);else marker.setLatLng(ll.at(-1));if(ll.length===1)map.setView(ll[0],16);else map.fitBounds(line.getBounds(),{padding:[25,25]});}}
async function stopWatch(){if(watchId!==null){if(window.RWJGeo){try{await window.RWJGeo.clearWatch({id:watchId});}catch{}}else if(navigator.geolocation)navigator.geolocation.clearWatch(watchId);watchId=null;}}
function setControls(){ $("gpsStart").disabled=mode==="recording";$("gpsPause").disabled=mode!=="recording";$("gpsFinish").disabled=mode!=="recording"&&mode!=="paused";$("gpsStart").textContent=mode==="paused"?"Lanjutkan":"● Mulai GPS";$("gpsStatus").textContent=mode==="recording"?"SEDANG MEREKAM":mode==="paused"?"DIJEDA":mode==="finished"?"SESI SELESAI":"SIAP MEREKAM";}
async function start(){
 const native=!!window.RWJGeo;
 if(!native&&!navigator.geolocation){$("gpsMessage").textContent="Perangkat tidak mendukung GPS.";return;}
 if(!native&&!window.isSecureContext){$("gpsMessage").textContent="GPS browser membutuhkan koneksi HTTPS.";return;}
 if(native){try{const p=await window.RWJGeo.requestPermissions();if(p.location!=="granted"&&p.coarseLocation!=="granted"){$("gpsMessage").textContent="Izin lokasi belum diberikan. Aktifkan izin lokasi aplikasi.";return;}}catch(e){$("gpsMessage").textContent="Izin lokasi gagal: "+(e.message||e);return;}}
 initMap();if(map)setTimeout(()=>map.invalidateSize(),150);
 if(mode==="idle"||mode==="finished"){points=[];meters=0;elapsedBefore=0;lastSpeed=0;if(line)line.setLatLngs([]);if(marker){map.removeLayer(marker);marker=null;}}
 mode="recording";startAt=Date.now();setControls();$("gpsMessage").textContent="Mencari sinyal GPS… pastikan izin lokasi aktif.";
 if(tick)clearInterval(tick);tick=setInterval(stats,1000);
 const onPosition=pos=>{const c={lat:pos.coords.latitude,lng:pos.coords.longitude,accuracy:pos.coords.accuracy,time:pos.timestamp};if(c.accuracy>45){$("gpsMessage").textContent=`Akurasi GPS ${Math.round(c.accuracy)} m. Menunggu sinyal lebih baik.`;return;}if(points.length){const d=distance(points[points.length-1],c);if(d<3)return;if(d>100&&pos.coords.speed==null)return;meters+=d;}points.push(c);if(points.length>2000)points=points.filter((_,i)=>i%2===0);lastSpeed=pos.coords.speed!=null?Math.max(0,pos.coords.speed*3.6):(meters/Math.max(1,elapsed()))*3.6;draw();stats();$("gpsMessage").textContent=`GPS aktif · akurasi sekitar ${Math.round(c.accuracy)} m`;};
 const onError=err=>{$("gpsMessage").textContent=({1:"Izin lokasi ditolak. Periksa pengaturan aplikasi.",2:"Sinyal lokasi tidak tersedia. Coba area terbuka.",3:"GPS terlalu lama merespons. Coba lagi."})[err.code]||"Gagal membaca GPS.";stopWatch();mode="paused";setControls();};
 if(native){try{watchId=await window.RWJGeo.watchPosition({enableHighAccuracy:true,timeout:20000,maximumAge:1000},(pos,err)=>{if(err)onError({code:err.code===1?1:2});else if(pos)onPosition(pos);});}catch(e){onError({code:2});}}
 else watchId=navigator.geolocation.watchPosition(onPosition,onError,{enableHighAccuracy:true,maximumAge:1000,timeout:20000});
}
async function pause(){if(mode!=="recording")return;elapsedBefore=elapsed();await stopWatch();mode="paused";setControls();$("gpsMessage").textContent="Rekaman dijeda.";stats();}
async function finish(){if(mode==="recording")elapsedBefore=elapsed();await stopWatch();if(tick)clearInterval(tick);tick=null;const sec=elapsedBefore,km=meters/1000;if(points.length){RWJ.state.runs.push({date:new Date().toLocaleString("id-ID"),km,seconds:sec,pace:km?sec/60/km:0,points});RWJ.state.xp=(RWJ.state.xp||0)+Math.max(10,Math.round(km*10));RWJ.save();RWJ.renderAll();$("gpsMessage").textContent=`Sesi tersimpan: ${km.toFixed(2)} km · ${fmt(sec)}.`;RWJ.toast("Rekaman GPS tersimpan · XP bertambah");}else $("gpsMessage").textContent="Belum ada titik GPS. Sesi tidak disimpan.";mode="finished";setControls();stats();}
function renderHistory(){const runs=RWJ.state.runs||[];$("gpsRunCount").textContent=runs.length+" rekaman";$("gpsHistory").innerHTML=runs.length?runs.slice().reverse().map(r=>`<article class="history-item"><div><b>${RWJ.escapeHTML(r.date)}</b><small>${fmt(r.seconds)} · Pace ${r.pace?`${Math.floor(r.pace)}:${String(Math.floor(r.pace%1*60)).padStart(2,"0")}`:"—"} min/km</small></div><span class="history-value">${Number(r.km).toFixed(2)} km</span></article>`).join(""):'<div class="empty-state">Belum ada rekaman. Rekam sesi pertamamu saat siap.</div>';}
$("gpsStart").addEventListener("click",start);$("gpsPause").addEventListener("click",pause);$("gpsFinish").addEventListener("click",finish);
window.initGPS=()=>{initMap();if(map)setTimeout(()=>map.invalidateSize(),180);renderHistory();};
window.renderGPSHistory=renderHistory;
renderHistory();stats();setControls();
})();