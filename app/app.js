const FIELDS=["neck","chest","stomach","shoulder","sleeve","bicep","armhole","jacket_length","trouser_waist","hip","outseam","inseam","thigh","knee","ankle","front_rise"];
const STATUSES=["New","Measurements confirmed","In production","Quality check","Shipped from India","Received in US","Alterations","Delivered"];
const sb=supabase.createClient(window.SUITS_CONFIG.SUPABASE_URL, window.SUITS_CONFIG.SUPABASE_ANON_KEY);
let view="US"; let sideView="US"; let role="admin"; let sessionUser=null;
const cm=v=>{ if(v===undefined||v===null||v==="") return "-"; const n=parseFloat(v); if(isNaN(n)) return "-"; return (Math.round(n*2.54*2)/2).toString(); };
const $=id=>document.getElementById(id);
const fieldsEl=$("fields");
FIELDS.forEach(f=>{ fieldsEl.innerHTML+=`<div class="row"><label>${f.replaceAll("_"," ")}</label><input data-f="${f}" type="number" step="0.25" placeholder="inches"><span class="cm" data-cm="${f}"></span></div>`; });
fieldsEl.addEventListener("input",e=>{ const f=e.target.dataset.f; if(f) document.querySelector(`[data-cm="${f}"]`).textContent=e.target.value? cm(e.target.value)+" cm":""; });
function cmFirst(){ if(view==="IN") return true; if(view==="ORDERS") return role==="india" || sideView==="IN"; return false; }
function sideLabel(){ return cmFirst() ? "India Atelier" : "US Studio"; }
function setView(v){ if(v==="US" || v==="IN") sideView=v; view=v; applyView(); load(); }
function applyView(){
  const india = view==="IN";
  const orders = view==="ORDERS";
  $("usBtn").classList.toggle("active", view==="US");
  $("inBtn").classList.toggle("active", india);
  $("ordersBtn").classList.toggle("active", orders);
  $("newOrder").classList.toggle("hidden", india || orders);
  $("ordersSection").classList.toggle("hidden", false);
  $("viewNote").textContent = orders ? "Order status: this screen lists all orders with their current status. You can update the status from the dropdown on each order card, and add comments there too." : india ? "India Atelier: read only. Measurements show in cm first. You can comment and update order status." : "US Studio: enter measurements in inches. Cm shows next to each field as you type.";
}
async function load(){
  const {data,error}=await sb.from("orders").select("*,comments(*)").order("created_at",{ascending:false});
  if(error){ $("orders").innerHTML=`<div class="card msg err">${error.message}</div>`; return; }
  if(!data || !data.length){ $("orders").innerHTML=`<div class="card small">No orders yet.</div>`; return; }
  $("orders").innerHTML=data.map(o=>{
    const meas=FIELDS.filter(f=>o.measurements && o.measurements[f]).map(f=>{ const v=o.measurements[f]; return cmFirst() ? `<div>${f.replaceAll("_"," ")}: <b>${cm(v)} cm</b> <span class="cm">(${v} in)</span></div>` : `<div>${f.replaceAll("_"," ")}: <b>${v} in</b> <span class="cm">(${cm(v)} cm)</span></div>`; }).join("");
    const comments=(o.comments||[]).sort((a,b)=>new Date(a.created_at)-new Date(b.created_at)).map(c=>`<div class="comment"><span class="badge">${c.side}</span>${c.body}</div>`).join("");
    const statusOptions=STATUSES.map(s=>`<option value="${s}" ${s===o.status?"selected":""}>${s}</option>`).join("");
    return `<div class="card"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><b style="font-size:17px">${o.customer_name}</b><span class="pill">${o.status||"New"}</span></div>
    <div class="small">${o.style_notes||""}</div>
    <div class="grid">${meas||'<span class="small">No measurements saved.</span>'}</div>
    <label>Order status</label><select id="s-${o.id}">${statusOptions}</select>
    <button onclick="setStatus('${o.id}')">Update status</button>
    <div>${comments}</div>
    <input placeholder="Comment as ${sideLabel()}" id="c-${o.id}">
    <button class="ghost" onclick="commentOn('${o.id}')">Comment</button></div>`;
  }).join("");
}
window.setStatus=async id=>{ const el=$("s-"+id); const {error}=await sb.from("orders").update({status:el.value}).eq("id",id); if(error) alert(error.message); load(); };
window.commentOn=async id=>{ const el=$("c-"+id); if(!el.value.trim()) return; const {error}=await sb.from("comments").insert({order_id:id,side:sideLabel(),body:el.value.trim()}); if(error) alert(error.message); load(); };
$("save").onclick=async()=>{ const name=$("cust").value.trim(); if(!name){ $("msg").textContent="Customer name is required."; $("msg").className="msg err"; return; }
  const m={}; document.querySelectorAll("[data-f]").forEach(i=>{ if(i.value) m[i.dataset.f]=i.value; });
  const {error}=await sb.from("orders").insert({customer_name:name,style_notes:$("style").value,measurements:m,status:"New"});
  $("msg").textContent=error? error.message : "Saved."; $("msg").className="msg "+(error?"err":"good"); if(!error){ $("cust").value=""; $("style").value=""; document.querySelectorAll("[data-f]").forEach(i=>i.value=""); document.querySelectorAll("[data-cm]").forEach(s=>s.textContent=""); } load(); };
$("usBtn").onclick=()=>setView("US");
$("inBtn").onclick=()=>setView("IN");
$("ordersBtn").onclick=()=>setView("ORDERS");
$("loginBtn").onclick=async()=>{ $("loginMsg").textContent=""; const {error}=await sb.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value}); if(error){ $("loginMsg").textContent=error.message; $("loginMsg").className="msg err"; } };
$("signOut").onclick=async()=>{ await sb.auth.signOut(); };
function showApp(user){
  sessionUser=user; role=(user.user_metadata && user.user_metadata.role) || "admin"; role=String(role).toLowerCase();
  $("loginCard").classList.add("hidden"); $("app").classList.remove("hidden"); $("userBox").classList.remove("hidden");
  $("userInfo").textContent=user.email+" ("+role+")";
  if(role==="india"){ $("usBtn").disabled=true; setView("IN"); } else { $("usBtn").disabled=false; setView("US"); }
}
function showLogin(){ $("app").classList.add("hidden"); $("userBox").classList.add("hidden"); $("loginCard").classList.remove("hidden"); }
sb.auth.onAuthStateChange((_event,session)=>{ if(session && session.user) showApp(session.user); else showLogin(); });
(async()=>{ const {data}=await sb.auth.getSession(); if(data.session && data.session.user) showApp(data.session.user); else showLogin(); })();
