/* App logic: tabs, filters, search, forms. Data lives in data.js, the map in map.js. */

var TABS=[["live","Live"],["map","Map"],["roads","Roads"],["deals","Deals"],["events","Events"],["game","Games"],["new","Tips"]];
var S={tab:"live",cat:{},q:{},view:"Metro",sel:null,msg:""};
var draft={},posted=[];
window.G={};window.C={};

try{var sv=JSON.parse(localStorage.getItem("hukc2")||"{}");
 if(sv.alerts)alerts=sv.alerts.filter(function(x){return x.id>1000}).map(function(x){if(x.cat==='Police')x.cat='Public safety';return x}).concat(alerts);if(sv.tips)tips=sv.tips;if(sv.g)G=sv.g;if(sv.p)posted=sv.p}catch(e){}
function save(){try{localStorage.setItem("hukc2",JSON.stringify({alerts:alerts,tips:tips,g:G,p:posted}))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function mp(q){return '<a class="map" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q)+'">Open in Maps</a>'}
function ago(m){return m<1?"Just now":m<60?m+" min ago":Math.round(m/60)+" hr ago"}
var ATAG={police:"blue",crash:"bad",hazard:"warn"};

var CFG={
 live:{title:"Live road and safety alerts",ph:"Search roads and areas…",cats:["All","Public safety","Crashes","Hazards"],items:function(){return alerts},
  top:'<p class="note" style="margin:0 0 4px">Safety first: alerts help you slow down and drive carefully around officers, crews and crashes. Follow all traffic laws.</p>',
  row:function(a){var on=C[a.id];return '<div class="card row rail-'+a.k+'"><div class="grow"><p class="t">'+esc(a.title)+' <span class="tg tg-'+ATAG[a.k]+'">'+a.cat+'</span>'+(a.src?' <span class="tg tg-teal">Official notice</span>':'')+'</p><p class="m">'+esc(a.where)+'</p><p class="m">'+ago(a.mins)+' · '+(a.n+(on?1:0))+' confirmed</p>'+mp(a.where+", Kansas City")+'</div><button class="btn" aria-pressed="'+!!on+'" onclick="C['+a.id+']=!C['+a.id+'];paint()">'+(on?"Confirmed":"Confirm")+'</button></div>'}},
 map:{title:"Map of KC",chip:function(x){return mapChip(x)},ph:"Search places, alerts, deals…",cats:["All","Alerts","Gas","Deals","Events","Games"],items:function(){return[]},row:function(){return""}},
 roads:{title:"Highways right now",ph:"Search a highway, e.g. I-70",cats:["All","Backed up","Slow","Clear"],items:function(){return roads},
  row:function(r){var p=Math.round(r.mph/r.norm*100);return '<div class="card row rail-'+r.c+'"><div class="shield" aria-hidden="true"><small>'+(r.n[0]==="I"?"INTERSTATE":"ROUTE")+'</small>'+r.n.replace("I-","")+'</div><div class="grow"><p class="t"><span class="tg tg-'+r.c+'">'+r.cat+'</span> '+r.tr+'</p><p class="m">'+esc(r.d)+'</p><p class="m">'+r.mph+' mph now · usually '+r.norm+'</p><div class="bar" role="img" aria-label="'+p+' percent of normal speed"><i style="width:'+p+'%;background:var(--'+r.c+')"></i></div>'+(r.why?'<p class="m">'+esc(r.why)+'</p>':'')+'</div></div>'}},
 deals:{title:"Deals and gas prices",ph:"Search stores, food, gas stations…",cats:["All","Restaurants","Grocery","Clothing","Gas"],
  top:'<p style="margin:0 0 4px"><button class="btn primary" onclick="S.tab=\'post\';S.msg=\'\';render();window.scrollTo(0,0)">Own a business? Post a deal</button></p>',
  items:function(){return posted.concat(deals.filter(function(d){return d.kind!=="gas"}),deals.filter(function(d){return d.kind==="gas"}).sort(function(a,b){return a.p-b.p}))},
  row:function(d){if(d.kind==="gas"){var c=d.ch<0?'<span class="up">▼ '+Math.abs(d.ch)+'¢ today</span>':d.ch>0?'<span class="down">▲ '+d.ch+'¢ today</span>':'<span class="m">No change</span>';
   return '<div class="card row rail-good"><div class="grow"><p class="t">'+esc(d.n)+' <span class="tg tg-good">Gas</span></p><p class="m">'+esc(d.a)+'</p>'+mp(d.n+" "+d.a)+'</div><div style="text-align:right"><div class="price">$'+d.p.toFixed(2)+'</div>'+c+'</div></div>'}
   return '<div class="card rail-purple"><p class="t">'+esc(d.n)+' <span class="tg tg-purple">'+d.cat+'</span>'+(d.mine?' <span class="tg tg-gold">New</span>':'')+'</p><p style="margin:2px 0">'+esc(d.d)+'</p><p class="m">'+esc(d.w)+' · '+esc(d.a)+'</p>'+mp(d.n+" "+d.a)+'</div>'}},
 events:{title:"Big events",ph:"Search events, venues, dates…",cats:["All","Convention Center","Lighting","Concerts","Family","Free"],items:function(){return events},
  row:function(e){return '<div class="card rail-teal"><p class="t">'+esc(e.n)+' <span class="tg tg-teal">'+e.cat+'</span></p><p class="m">'+esc(e.w)+' · '+esc(e.v)+'</p><p style="margin:4px 0 0">'+esc(e.d)+'</p>'+mp(e.v+" "+e.a)+'</div>'}},
 game:{title:"Game-day hangouts",ph:"Search teams or spots…",cats:["All","Chiefs","Royals","Sporting KC"],items:function(){return spots},
  row:function(s){var on=G[s.id];return '<div class="card row rail-red"><div class="grow"><p class="t">'+esc(s.n)+'</p><p class="m"><span class="tg tg-red">'+s.cat+'</span> '+(s.go+(on?1:0))+' going</p><p style="margin:4px 0 0">'+esc(s.d)+'</p>'+mp(s.n+" "+s.a)+'</div><button class="btn" aria-pressed="'+!!on+'" onclick="G['+s.id+']=!G['+s.id+'];save();paint()">'+(on?"I’m going":"Join in")+'</button></div>'}},
 new:{title:"New to KC? Locals put you on",ph:"Search tips…",cats:["All","Food","Free","Music","Neighborhoods"],items:function(){return tips.slice().sort(function(a,b){return b.v-a.v})},
  row:function(t){return '<div class="card row rail-gold"><div class="grow"><p class="t">'+esc(t.t)+'</p><p class="m">'+esc(t.by)+' · '+t.cat+'</p></div><button class="btn" aria-label="Upvote" onclick="up('+t.id+')">▲ '+t.v+'</button></div>'}}};

var FORMS={
 live:'<h2>Report an alert</h2><form class="card" onsubmit="return addAlert(event)"><select id="at" aria-label="Type"><option value="police|Public safety">Public safety notice</option><option value="crash|Crashes">Crash</option><option value="hazard|Hazards">Hazard</option></select><input id="aw" required placeholder="Where? (e.g. I-35 SB at 63rd)" aria-label="Location"><input id="ad" placeholder="What should drivers know?" aria-label="Details"><button class="btn primary">Post alert</button></form><p class="note">Alerts are for slowing down and moving over safely. Don’t use this app to avoid or interfere with law enforcement. Only post sobriety checkpoints that an agency has officially announced. Follow all traffic laws, and never use this app while driving.</p>',
 map:'',
 roads:'<p class="note">Sample data. A live version would pull from KC Scout and MoDOT/KDOT feeds.</p>',
 deals:'<p class="note">Sample deals and prices. Station and store addresses are approximate map searches, so the map finds the nearest match.</p>',
 events:'<p class="note">Sample events and dates. A live version would pull from venue calendars.</p>',
 new:'<h2>Put someone on</h2><form class="card" onsubmit="return addTip(event)"><select id="tc" aria-label="Category"><option>Food</option><option>Free</option><option>Music</option><option>Neighborhoods</option></select><textarea id="tt" required rows="3" placeholder="What should a first-timer do or try?" aria-label="Your tip"></textarea><input id="tb" placeholder="Your name and area (optional)" aria-label="Name and area"><button class="btn primary">Share tip</button></form>',
 game:'<p class="note">Check official team schedules for kickoff and first pitch times.</p>'};

function paint(){
 if(S.tab==="map")return mapPaint();
 var f=CFG[S.tab],c=S.cat[S.tab]||"All",q=(S.q[S.tab]||"").toLowerCase().trim();
 var l=f.items().filter(function(x){return(c==="All"||x.cat===c)&&(!q||Object.keys(x).map(function(k){return x[k]}).join(" ").toLowerCase().indexOf(q)>-1)});
 document.getElementById("list").innerHTML=l.length?l.map(f.row).join(""):'<p class="note">No matches. Clear the search or pick All.</p>';
 document.getElementById("cnt").textContent=l.length+(l.length===1?" result":" results");
}
function setCat(c){S.cat[S.tab]=c;render()}
function up(id){tips.forEach(function(t){if(t.id===id)t.v++});save();paint()}
function clearDraft(f){f.querySelectorAll("[id]").forEach(function(el){delete draft[el.id]})}
function val(i){return document.getElementById(i).value.trim()}

function addAlert(e){e.preventDefault();var t=document.getElementById("at").value.split("|"),w=val("aw");if(!w)return false;
 alerts.unshift({id:Date.now(),cat:t[1],k:t[0],title:val("ad")||t[1],where:w,mins:0,n:0});clearDraft(e.target);save();S.cat.live="All";render();return false}
function addTip(e){e.preventDefault();var t=val("tt");if(!t)return false;
 tips.push({id:Date.now(),cat:document.getElementById("tc").value,t:t,by:val("tb")||"A local",v:1});clearDraft(e.target);save();S.cat.new="All";render();return false}
function addDeal(e){e.preventDefault();var n=val("pn"),a=val("pa"),d=val("pd"),w=val("pw");if(!n||!a||!d||!w)return false;
 posted.unshift({kind:"deal",cat:document.getElementById("pc").value,n:n,a:a,d:d,w:w,mine:true});clearDraft(e.target);save();S.msg="Your deal for "+n+" is posted.";render();window.scrollTo(0,0);return false}
function rmDeal(i){posted.splice(i,1);save();render()}

function postPage(){
 var h='<p style="margin:14px 0 0"><button class="btn" onclick="S.tab=\'deals\';S.msg=\'\';render();window.scrollTo(0,0)">Back to deals</button></p><h2>Post a deal</h2><p class="m" style="margin:0 0 12px">For restaurants, grocery stores, and clothing stores in Kansas City, MO and KS.</p>';
 if(S.msg)h+='<div class="card rail-good" role="status"><p class="t">'+esc(S.msg)+'</p><button class="btn" style="margin-top:8px" onclick="S.tab=\'deals\';S.cat.deals=\'All\';S.q.deals=\'\';S.msg=\'\';render();window.scrollTo(0,0)">See it in Deals</button></div>';
 h+='<form class="card" onsubmit="return addDeal(event)">'+
  '<label class="l" for="pn">Business name</label><input id="pn" required maxlength="60" autocomplete="organization">'+
  '<label class="l" for="pc">Type of business</label><select id="pc"><option>Restaurants</option><option>Grocery</option><option>Clothing</option></select>'+
  '<label class="l" for="pa">Address</label><input id="pa" required maxlength="120" placeholder="1234 Main St, Kansas City, MO">'+
  '<label class="l" for="pd">What’s the deal?</label><textarea id="pd" required rows="3" maxlength="140" placeholder="Half-off appetizers at the bar"></textarea>'+
  '<label class="l" for="pw">When is it good?</label><input id="pw" required maxlength="50" placeholder="Weekdays 3–6 pm">'+
  '<button class="btn primary">Post deal</button></form>'+
  '<p class="note">In this prototype, posted deals show up only on this device. A live version would verify the business and review each deal before it goes out. Posted deals get a map link, but no map pin yet.</p>';
 if(posted.length){h+='<h2>Your posted deals</h2>'+posted.map(function(d,i){return '<div class="card row rail-purple"><div class="grow"><p class="t">'+esc(d.n)+' <span class="tg tg-purple">'+d.cat+'</span></p><p class="m">'+esc(d.d)+' · '+esc(d.w)+'</p></div><button class="btn" onclick="rmDeal('+i+')" aria-label="Remove deal for '+esc(d.n)+'">Remove</button></div>'}).join("")}
 return h;
}

function render(){
 var m=document.getElementById("main");
 if(S.tab==="post")m.innerHTML=postPage();
 else{var f=CFG[S.tab],c=S.cat[S.tab]||"All";
  m.innerHTML='<h2>'+f.title+'</h2>'+(f.top||"")+'<input id="q" type="search" placeholder="'+f.ph+'" aria-label="Search" value="'+esc(S.q[S.tab]||"")+'" oninput="S.q[S.tab]=this.value;paint()"><div class="chips" role="group" aria-label="Filter">'+f.cats.map(function(x){return '<button class="chip" aria-pressed="'+(x===c)+'" onclick="setCat(\''+x+'\')">'+(f.chip?f.chip(x):x)+'</button>'}).join("")+'</div><p class="m" id="cnt" aria-live="polite"></p><div id="list" style="margin-top:8px"></div>'+(FORMS[S.tab]||"")}
 document.getElementById("nav").innerHTML=TABS.map(function(t){var on=S.tab===t[0]||(S.tab==="post"&&t[0]==="deals");return '<button onclick="S.tab=\''+t[0]+'\';S.msg=\'\';render();window.scrollTo(0,0)"'+(on?' aria-current="page"':'')+'>'+t[1]+'</button>'}).join("");
 m.querySelectorAll("form [id]").forEach(function(el){if(draft[el.id]!==undefined)el.value=draft[el.id]});
 if(S.tab!=="post")paint();
}

// Keep half-typed form text when the page reloads or you switch tabs.
document.addEventListener("input",function(e){var t=e.target;if(t.id&&t.form)draft[t.id]=t.value});

function start(d){
 if(d&&d.S)for(var k in d.S)S[k]=d.S[k];
 if(d&&d.draft)draft=d.draft;
 render();
 var h=window.claude&&window.claude.hot;
 if(h&&h.snapshot)h.snapshot(function(){return{S:S,draft:draft}});
}
window.claude&&window.claude.hot&&window.claude.hot.ready?window.claude.hot.ready(start):start((window.claude&&window.claude.hot&&window.claude.hot.data)||{});

/* ---------- Theme sheet ---------- */
var THEME_OPEN=false;
function swatch(t){return '<span class="sw" aria-hidden="true"><i style="background:'+t.p1+'"></i><i style="background:'+t.p2+'"></i><i style="background:'+t.p3+'"></i></span>'}
function themeHTML(){
 var st=HUTheme.get(),T=HUTheme.THEMES;
 function grid(g){return T.filter(function(t){return t.g===g}).map(function(t){return '<button class="theme" data-pal="'+t.id+'" aria-pressed="'+(st.palette===t.id)+'" onclick="setPal(\''+t.id+'\')">'+swatch(t)+esc(t.name)+'</button>'}).join("")}
 var modes=[["auto","Auto"],["light","Light"],["dark","Dark"]].map(function(m){return '<button data-mode="'+m[0]+'" aria-pressed="'+(st.mode===m[0])+'" onclick="setMode(\''+m[0]+'\')">'+m[1]+'</button>'}).join("");
 return '<div class="panel" role="dialog" aria-modal="true" aria-labelledby="th"><div class="row" style="align-items:center;justify-content:space-between"><h3 id="th">Theme</h3><button class="btn" id="tclose" onclick="closeTheme()">Done</button></div>'+
  '<p class="m k">Light or dark</p><div class="seg" role="group" aria-label="Light or dark">'+modes+'</div>'+
  '<p class="m k">Team themes</p><div class="themes">'+grid("team")+'</div>'+
  '<p class="m k">Colors</p><div class="themes">'+grid("color")+'</div>'+
  '<p class="m k">Make your own</p><div class="pick"><label>Main <input type="color" id="c1" value="'+st.c1+'" oninput="setCustom()"></label><label>Accent <input type="color" id="c2" value="'+st.c2+'" oninput="setCustom()"></label><button class="btn" data-pal="custom" aria-pressed="'+(st.palette==="custom")+'" onclick="setCustom()">Use my colors</button></div>'+
  '<p class="note">Team themes borrow team-style colors only. They have no logos and aren’t affiliated with any team. Your choice is saved on this device.</p></div>';
}
function refreshTheme(){var st=HUTheme.get(),s=document.getElementById("sheet");if(!s)return;
 s.querySelectorAll("[data-mode]").forEach(function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-mode")===st.mode))});
 s.querySelectorAll("[data-pal]").forEach(function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-pal")===st.palette))});
 if(S.tab==="map")mapPaint()}
function setMode(m){HUTheme.set({mode:m});refreshTheme()}
function setPal(p){HUTheme.set({palette:p});refreshTheme()}
function setCustom(){HUTheme.set({palette:"custom",c1:document.getElementById("c1").value,c2:document.getElementById("c2").value});refreshTheme()}
function escClose(e){if(e.key==="Escape")closeTheme()}
function openTheme(){if(THEME_OPEN)return;THEME_OPEN=true;var d=document.createElement("div");d.className="sheet";d.id="sheet";d.onclick=function(e){if(e.target===d)closeTheme()};d.innerHTML=themeHTML();document.body.appendChild(d);document.addEventListener("keydown",escClose);document.getElementById("tclose").focus()}
function closeTheme(){var d=document.getElementById("sheet");if(d)d.remove();document.removeEventListener("keydown",escClose);if(THEME_OPEN){THEME_OPEN=false;var b=document.getElementById("themeBtn");if(b)b.focus()}}
