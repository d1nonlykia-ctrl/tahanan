(function(){
var K0="tahanan-v1",K=K0,tab="rooms",S,guest=false,q="";
var month=new Date().toISOString().slice(0,7);
function load(){try{var r=localStorage.getItem(K);if(r)return JSON.parse(r)}catch(e){}
return {rooms:[],tenants:[],paid:{}}}
function save(){if(guest)return;try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
S={rooms:[],tenants:[],paid:{}};
function $(s){return document.querySelector(s)}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function peso(n){return "₱"+Number(n).toLocaleString("en-PH")}
function nextId(a){return a.reduce(function(m,x){return Math.max(m,x.id)},0)+1}
function tenantOf(rid){return S.tenants.filter(function(t){return t.room===rid})[0]}
function roomOf(id){return S.rooms.filter(function(r){return r.id===id})[0]}
function isPaid(tid){return !!S.paid[tid+"|"+month]}
var METHODS=["Cash","GCash","Maya","Bank transfer"];
function methodOf(tid){var v=S.paid[tid+"|"+month];return typeof v==="string"?v:"Cash"}
function stats(){alerts();
  var occ=S.rooms.filter(function(r){return tenantOf(r.id)}).length,due=0,got=0;
  S.tenants.forEach(function(t){var r=roomOf(t.room);if(!r)return;if(isPaid(t.id))got+=r.rate;else due+=r.rate});
  $("#stats").innerHTML=
   '<div class="st"><b>'+occ+' / '+S.rooms.length+'</b><span>Rooms occupied</span></div>'+
   '<div class="st"><b>'+S.tenants.length+'</b><span>Tenants</span></div>'+
   '<div class="st"><b>'+peso(got)+'</b><span>Collected this month</span></div>'+
   '<div class="st"><b>'+peso(due)+'</b><span>Still due</span></div>';
}
function rooms(){
  var h='<form class="bar"><input name="n" placeholder="Room name" required aria-label="Room name"><input name="r" type="number" min="0" placeholder="Monthly rent (₱)" required aria-label="Monthly rent"><button class="p">Add room</button></form>';
  if(!S.rooms.length)return h+'<div class="empty">No rooms yet. Add your first room above.</div>';
  return h+'<div class="grid">'+S.rooms.map(function(r){var t=tenantOf(r.id);
    return '<div class="rm'+(t?' occ':'')+'"><h3>'+esc(r.name)+'</h3><div>'+peso(r.rate)+' <small>per month</small></div><p style="margin:8px 0">'+(t?'<span class="tag o">'+esc(t.name)+'</span>':'<span class="tag">Vacant</span>')+'</p><button class="x" data-del-room="'+r.id+'">Remove room</button></div>'}).join('')+'</div>';
}
function tenants(){
  var vac=S.rooms.filter(function(r){return !tenantOf(r.id)});
  var h='<form class="bar"><input name="n" placeholder="Tenant name" required aria-label="Tenant name"><input name="p" placeholder="Phone" aria-label="Phone"><select name="r" required aria-label="Room"><option value="">Choose a vacant room</option>'+vac.map(function(r){return '<option value="'+r.id+'">'+esc(r.name)+'</option>'}).join('')+'</select><button class="p">Add tenant</button></form>';
  if(!S.tenants.length)return h+'<div class="empty">No tenants yet. Add a tenant and assign a room.</div>';
  h+='<input id="q" type="search" placeholder="Search tenants by name, phone or room" aria-label="Search tenants" value="'+esc(q)+'" style="margin-bottom:12px">';var list=S.tenants.filter(function(t){var r=roomOf(t.room);return (t.name+" "+(t.phone||"")+" "+(r?r.name:"")).toLowerCase().indexOf(q.toLowerCase())>-1});if(!list.length)return h+'<div class="empty">No tenants match your search.</div>';return h+'<div class="list">'+list.map(function(t){var r=roomOf(t.room);
    return '<div class="row"><div><b>'+esc(t.name)+'</b><div class="mu">'+esc(t.phone||"No phone")+'</div></div><div class="r"><span class="tag o">'+(r?esc(r.name):"No room")+'</span><button class="x" data-del-ten="'+t.id+'">Remove</button></div></div>'}).join('')+'</div>';
}
function pay(){
  var h='<div class="bar"><label class="mu" for="m" style="align-self:center">Month</label><input type="month" id="m" value="'+month+'"></div>';
  if(!S.tenants.length)return h+'<div class="empty">Add tenants first to track their rent.</div>';
  return h+'<div class="list">'+S.tenants.map(function(t){var r=roomOf(t.room),p=isPaid(t.id);
    return '<div class="row"><div><b>'+esc(t.name)+'</b><div class="mu">'+(r?esc(r.name)+' · '+peso(r.rate):"No room")+'</div></div><div class="r"><span class="tag '+(p?'':'w')+'">'+(p?'Paid · '+esc(methodOf(t.id)):'Unpaid')+'</span>'+(p?'':'<select class="pm" data-pm="'+t.id+'" aria-label="Payment method">'+METHODS.map(function(m){return '<option>'+m+'</option>'}).join('')+'</select>')+(p?'':'<button data-rem="'+t.id+'">Copy reminder</button>')+'<button data-pay="'+t.id+'">'+(p?'Mark unpaid':'Mark paid')+'</button></div>'+'</div>'}).join('')+'</div>';
}
function render(){
  stats();
  document.querySelectorAll("#tabs button").forEach(function(b){b.setAttribute("aria-selected",b.dataset.t===tab)});
  $("#view").innerHTML=tab==="rooms"?rooms():tab==="tenants"?tenants():pay();
}
document.addEventListener("click",function(e){
  var b=e.target.closest("button");if(!b)return;
  if(b.dataset.t){tab=b.dataset.t;render()}
  else if(b.dataset.delRoom){var id=+b.dataset.delRoom;S.rooms=S.rooms.filter(function(r){return r.id!==id});S.tenants.forEach(function(t){if(t.room===id)t.room=null});save();render()}
  else if(b.dataset.delTen){var tid=+b.dataset.delTen;S.tenants=S.tenants.filter(function(t){return t.id!==tid});save();render()}
  else if(b.dataset.rem){var tn=S.tenants.filter(function(x){return x.id===+b.dataset.rem})[0];if(!tn)return;var rm=roomOf(tn.room),sl=document.querySelector('select[data-pm="'+b.dataset.rem+'"]'),pm=sl?sl.value:"Cash",msg="Hi "+tn.name+", friendly reminder that your rent for "+month+(rm?" ("+peso(rm.rate)+")":"")+" is due. Pay via "+pm+". Salamat!";try{navigator.clipboard.writeText(msg).then(function(){b.textContent="Copied"},function(){b.textContent="Copy failed"})}catch(x){b.textContent="Copy failed"}}
  else if(b.dataset.pay){var k=b.dataset.pay+"|"+month;if(S.paid[k])delete S.paid[k];else S.paid[k]=(document.querySelector('select[data-pm="'+b.dataset.pay+'"]')||{value:"Cash"}).value;save();render()}
  else if(b.id==="nb"){$("#np").hidden=!$("#np").hidden}
  else if(b.id==="en"){enable()}
  else if(b.id==="th"){var d=document.documentElement,dark=d.dataset.theme?d.dataset.theme==="dark":matchMedia("(prefers-color-scheme:dark)").matches;d.dataset.theme=dark?"light":"dark"}
});
document.addEventListener("submit",function(e){
  if(e.target.id==="af")return;e.preventDefault();var v=new FormData(e.target);
  if(tab==="rooms")S.rooms.push({id:nextId(S.rooms),name:v.get("n").trim(),rate:+v.get("r")});
  else S.tenants.push({id:nextId(S.tenants),name:v.get("n").trim(),phone:v.get("p").trim(),room:+v.get("r")});
  save();render();
});
document.addEventListener("change",function(e){if(e.target.id==="dd"){S.due=Math.min(28,Math.max(1,+e.target.value||5));save();render();return}if(e.target.id==="m"&&e.target.value){month=e.target.value;render()}});
var UK="tahanan-users",SK="tahanan-session",mode="in";
function users(){try{return JSON.parse(localStorage.getItem(UK)||"{}")}catch(e){return {}}}
function hash(p){return crypto.subtle.digest("SHA-256",new TextEncoder().encode(p)).then(function(b){return Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,"0")}).join("")})}
function err(m){$("#ae").textContent=m}
function enter(u,g){guest=!!g;if(!g){try{localStorage.setItem(SK,u)}catch(e){}}K=K0+":"+(g?"\u0001guest":u);S=load();S.pay=S.pay||{};$("#auth").hidden=true;$("#app").hidden=false;$("#who").textContent=g?"Guest (nothing is saved)":u;$("#so").textContent=g?"Leave guest mode":"Sign out";render();$("#np").hidden=!notes().some(function(x){return x.c});push()}
function authUI(){var up=mode==="up";$("#at").textContent=up?"Create an account to manage your boarding house.":"Sign in to manage your boarding house.";$("#ab").textContent=up?"Create account":"Sign in";$("#as").textContent=up?"Have an account? Sign in":"New here? Create an account";err("");$("#af").p.autocomplete=up?"new-password":"current-password"}
$("#as").onclick=function(){mode=mode==="up"?"in":"up";authUI()};
$("#so").onclick=function(){try{localStorage.removeItem(SK)}catch(e){}$("#app").hidden=true;$("#auth").hidden=false;$("#af").reset();authUI()};
$("#af").addEventListener("submit",function(e){e.preventDefault();var u=this.u.value.trim().toLowerCase(),p=this.p.value,us=users();
hash(p).then(function(h){
if(mode==="up"){if(us[u]){err("That username is taken. Sign in instead.");return}us[u]=h;try{localStorage.setItem(UK,JSON.stringify(us))}catch(x){err("Could not save the account in this browser.");return}enter(u)}
else{if(us[u]!==h){err("Wrong username or password.");return}enter(u)}})});
$("#ag").onclick=function(){enter("guest",true)};
document.addEventListener("input",function(e){if(e.target.id==="q"){q=e.target.value;var pos=e.target.selectionStart;render();var el=$("#q");el.focus();el.setSelectionRange(pos,pos)}});
function notes(){var d=new Date(),cm=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"),due=S.due||5,out=[];S.tenants.forEach(function(t){var r=roomOf(t.room);if(!r||S.paid[t.id+"|"+cm])return;var df=due-d.getDate();if(df<0)out.push({c:"w",x:t.name+" is "+(-df)+" day"+(df===-1?"":"s")+" overdue ("+peso(r.rate)+")"});else if(df<=3)out.push({c:"o",x:t.name+(df===0?": rent is due today":": rent is due in "+df+" day"+(df===1?"":"s"))+" ("+peso(r.rate)+")"})});out.sort(function(a,b){return (a.c==="w"?0:1)-(b.c==="w"?0:1)});var v=S.rooms.length-S.rooms.filter(function(r){return tenantOf(r.id)}).length;if(v)out.push({c:"",x:v+" vacant room"+(v===1?"":"s")});return out}
function alerts(){var n=notes(),c=n.filter(function(x){return x.c}).length,on="Notification" in window&&Notification.permission==="granted";$("#nc").textContent=c;$("#np").innerHTML=(n.length?n.map(function(x){return '<div class="row"><span>'+esc(x.x)+'</span>'+(x.c?'<span class="tag '+x.c+'">'+(x.c==="w"?"Overdue":"Due soon")+'</span>':'')+'</div>'}).join(''):'<div class="empty">All caught up. No rent due soon.</div>')+'<div class="row"><span><label class="mu" for="dd">Rent is due on day </label><input id="dd" type="number" min="1" max="28" value="'+(S.due||5)+'" style="width:80px"></span><button id="en" type="button">'+(on?"Device alerts on":"Enable device alerts")+'</button></div>'}
function push(){try{var n=notes().filter(function(x){return x.c});if(n.length&&Notification.permission==="granted")new Notification("Tahanan rent reminder",{body:n.length+" reminder"+(n.length===1?"":"s")+": "+n[0].x})}catch(x){}}
function enable(){var e=$("#en");try{Notification.requestPermission().then(function(p){if(e)e.textContent=p==="granted"?"Device alerts on":"Alerts blocked";if(p==="granted")push()})}catch(x){if(e)e.textContent="Not supported here"}}
setInterval(function(){if(!$("#app").hidden)render()},3600000);
var sm=null;
document.querySelectorAll("[data-s]").forEach(function(b){b.onclick=function(){sm=b.dataset.s;$("#sp").hidden=false;$("#sl span").textContent=sm==="phone"?"Phone number":(sm==="google"?"Google":"Facebook")+" email";$("#si").value="";$("#si").type=sm==="phone"?"tel":"email";$("#si").focus();err("")}});
function social(){var v=$("#si").value.trim(),ok=sm==="phone"?v.replace(/\D/g,"").length>=10:/^\S+@\S+\.\S+$/.test(v);if(!ok){err(sm==="phone"?"Enter a valid phone number.":"Enter a valid email address.");return}enter(sm+":"+(sm==="phone"?v.replace(/[^\d+]/g,""):v.toLowerCase()))}
$("#sc").onclick=social;
$("#si").addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();social()}});
var s0=null;try{s0=localStorage.getItem(SK)}catch(e){}
authUI();if(s0&&(users()[s0]||/^(google|facebook|phone):/.test(s0)))enter(s0);
})();
