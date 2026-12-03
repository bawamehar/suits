const FIELDS=["neck","chest","stomach","shoulder","sleeve","bicep","armhole","jacket_length","trouser_waist","hip","outseam","inseam","thigh","knee","ankle","front_rise"];
let view="US"; const sb=supabase.createClient(window.SUITS_CONFIG.SUPABASE_URL, window.SUITS_CONFIG.SUPABASE_ANON_KEY);
const cm=v=>v? (Math.round(parseFloat(v)*2.54*2)/2).toString():"—";
const fields=document.getElementById("fields");
FIELDS.forEach(f=>{fields.innerHTML+=`<div class="row"><label>${f.replaceAll("_"," ")}</label><input data-f="${f}" type="number" step="0.25" placeholder="inches"><span data-cm="${f}"></span></div>`});
fields.addEventListener("input",e=>{const f=e.target.dataset.f; if(f) document.querySelector(`[data-cm="${f}"]`).textContent=cm(e.target.value)+" cm"});
async function load(){const {data}=await sb.from("orders").select("*,comments(*)").order("created_at",{ascending:false});
 document.getElementById("orders").innerHTML=(data||[]).map(o=>`<div class="card"><b>${o.customer_name}</b> — ${o.style_notes||""}<br>`+
 FIELDS.map(f=>{const v=o.measurements[f]; if(!v) return ""; return view==="US"? `${f}: ${v} in (${cm(v)} cm)<br>`:`${f}: ${cm(v)} cm (${v} in)<br>`}).join("")+
 `<div>${(o.comments||[]).map(c=>`<p><span class="badge">${c.side}</span> ${c.body}</p>`).join("")}</div>
 <input placeholder="Comment as ${view==="US"?"US Studio":"India Atelier"}" id="c-${o.id}"><button onclick="comment('${o.id}')">Comment</button></div>`).join("")}
window.comment=async id=>{const el=document.getElementById("c-"+id); if(!el.value) return;
 await sb.from("comments").insert({order_id:id,side:view==="US"?"US Studio":"India Atelier",body:el.value}); load()};
document.getElementById("save").onclick=async()=>{const m={}; document.querySelectorAll("[data-f]").forEach(i=>{if(i.value)m[i.dataset.f]=i.value});
 const {error}=await sb.from("orders").insert({customer_name:document.getElementById("cust").value,style_notes:document.getElementById("style").value,measurements:m});
 document.getElementById("msg").textContent=error?error.message:"Saved."; load()};
usBtn.onclick=()=>{view="US";load()}; inBtn.onclick=()=>{view="IN";load()}; load();
