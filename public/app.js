const $ = id => document.getElementById(id);
let allPlayers = [];
function value(v, suffix="") { return v === undefined || v === null || v === "" ? "—" : `${v}${suffix}`; }
function renderRows(id, rows, columns, empty) {
  const el=$(id);
  if(!Array.isArray(rows)||!rows.length){el.innerHTML=`<tr><td colspan="${columns}" class="empty">${empty}</td></tr>`;return;}
  el.innerHTML=rows.map(row=>`<tr>${row.map(x=>`<td>${esc(x ?? "—")}</td>`).join("")}</tr>`).join("");
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function paint(data){
 const m=data.metrics||{};
 $("rating").textContent=value(m.rating);
 $("battlesCount").textContent=value(m.battles ?? ((data.battles||[]).length || undefined));
 $("wins").textContent=value(m.wins);
 $("losses").textContent=value(m.losses);
 $("winrate").textContent=value(m.winrate,"%");
 $("playersCount").textContent=value(m.players ?? (data.players||[]).length);
 $("lastSync").textContent=data.updatedAt?`SYNC: ${new Date(data.updatedAt).toLocaleString("ru-RU")}`:"SYNC: НЕ НАСТРОЕН";
 $("syncMessage").textContent=data.message||"Данные обновлены.";
 allPlayers=data.players||[];
 filterPlayers();
 renderRows("battlesTable",(data.battles||[]).map(b=>[b.date,b.opponent,b.type,b.result]),4,"НЕТ ДАННЫХ О БОЯХ");
}
function filterPlayers(){
 const q=$("playerSearch").value.toLowerCase();
 const found=allPlayers.filter(p=>`${p.name||""} ${p.status||""}`.toLowerCase().includes(q));
 $("playersInfo").textContent=`${found.length} PLAYERS`;
 renderRows("playersTable",found.map((p,i)=>[String(i+1).padStart(2,"0"),p.name,p.status,p.stats||"—"]),4,"НЕТ ИГРОКОВ");
}
async function load(){
 try{const r=await fetch("/api/stats",{cache:"no-store"});if(!r.ok)throw Error("HTTP "+r.status);paint(await r.json());}
 catch(e){$("syncMessage").textContent="Не удалось загрузить локальную статистику: "+e.message;}
}
$("playerSearch").addEventListener("input",filterPlayers);
document.querySelectorAll("nav a").forEach(a=>a.addEventListener("click",()=>{document.querySelectorAll("nav a").forEach(x=>x.classList.remove("active"));a.classList.add("active")}));
load();setInterval(load,60000);
// Interactive clothing viewer: pointer drag and keyboard-friendly controls.
(() => {
 const stage = document.getElementById('garmentStage');
 const model = document.getElementById('garmentModel');
 if (!stage || !model) return;
 let rotY = 0, rotX = -2, dragging = false, lastX = 0, lastY = 0;
 const label = document.getElementById('rotationValue');
 const paint = () => {
   model.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
   label.textContent = `ROTATION ${String(((Math.round(rotY)%360)+360)%360).padStart(3,'0')}°`;
 };
 stage.addEventListener('pointerdown', e => { dragging=true; lastX=e.clientX; lastY=e.clientY; stage.classList.add('dragging'); stage.setPointerCapture(e.pointerId); });
 stage.addEventListener('pointermove', e => { if(!dragging)return; rotY += (e.clientX-lastX)*0.65; rotX = Math.max(-12,Math.min(12,rotX+(e.clientY-lastY)*0.18)); lastX=e.clientX; lastY=e.clientY; paint(); });
 const stop = () => { dragging=false; stage.classList.remove('dragging'); };
 stage.addEventListener('pointerup',stop); stage.addEventListener('pointercancel',stop); stage.addEventListener('lostpointercapture',stop);
 document.getElementById('turnLeft').addEventListener('click',()=>{rotY-=25;paint();});
 document.getElementById('turnRight').addEventListener('click',()=>{rotY+=25;paint();});
 document.getElementById('resetView').addEventListener('click',()=>{rotY=0;rotX=-2;paint();});
 paint();
})();
