/* Map tab.
   1. If map tiles can load (the app running on its own page), show a real street map with Leaflet
      and CARTO/OpenStreetMap tiles. Light and dark tiles follow the theme.
   2. If they can't (some previews block outside images), show a simple drawn map of the metro instead.
   The pins and detail card are the same either way. */

var LEAF_CSS="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
var LEAF_JS="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
var CLUS_CSS="https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.5.3/MarkerCluster.min.css";
var CLUS_JS="https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.5.3/leaflet.markercluster.min.js";
/* OpenStreetMap's own tiles: free for light use with attribution. Dark mode darkens them with CSS. */
var TILE_URL="https://tile.openstreetmap.org/{z}/{x}/{y}.png";
var PROBE_TILE="https://tile.openstreetmap.org/10/242/391.png";
var RVIEW={"Metro":[[39.05,-94.6],10],"Downtown":[[39.092,-94.585],14],"Plaza & Midtown":[[39.0315,-94.58],13],"Stadiums":[[39.055,-94.4825],14],"KCK":[[39.08,-94.725],11]};

var MAPMODE=null,PROBING=false,LM=null,LTILE=null,LTILEMODE=null,LGROUP=null;

/* ---------- Drawn fallback geometry ---------- */
var LA0=38.92,LA1=39.15,LN0=-94.86,LN1=-94.46,MW=1000,MH=739,UPK=28.9; // UPK = map units per km
var VN=["Metro","Downtown","Plaza & Midtown","Stadiums","KCK"];
var VIEWS={"Metro":null,"Downtown":[-94.585,39.092,5.2],"Plaza & Midtown":[-94.58,39.0315,8.2],"Stadiums":[-94.4825,39.055,6],"KCK":[-94.725,39.08,21.6]};
var RIVERS=[
 {w:11,pts:[[-94.64,39.15],[-94.612,39.13],[-94.604,39.115],[-94.585,39.112],[-94.56,39.117],[-94.52,39.13],[-94.47,39.15]]},
 {w:5,pts:[[-94.86,39.06],[-94.80,39.072],[-94.74,39.09],[-94.69,39.102],[-94.65,39.107],[-94.604,39.115]]}];
var HW=[
 {n:"I-70",lab:2,pts:[[-94.86,39.065],[-94.75,39.08],[-94.66,39.098],[-94.605,39.103],[-94.565,39.098],[-94.50,39.068],[-94.46,39.06]]},
 {n:"I-35",lab:2,pts:[[-94.76,38.93],[-94.72,38.97],[-94.66,39.02],[-94.62,39.07],[-94.60,39.098],[-94.585,39.13],[-94.56,39.15]]},
 {n:"I-29",lab:1,pts:[[-94.60,39.108],[-94.625,39.13],[-94.66,39.15]]},
 {n:"US-71",lab:1,pts:[[-94.565,39.092],[-94.55,39.05],[-94.54,38.99],[-94.535,38.93]]},
 {n:"I-435",lab:2,pts:[[-94.86,38.945],[-94.70,38.932],[-94.60,38.93],[-94.50,38.95],[-94.465,39.0],[-94.462,39.07],[-94.472,39.13]]}];
// [lat, lng, half-height deg, half-width deg]
var PARKS=[[38.99,-94.525,.010,.014],[39.0405,-94.5975,.0035,.0045],[39.0735,-94.5885,.004,.003]];
// [name, lat, lng, show at Metro zoom]
var PLACES=[["Downtown",39.1075,-94.5905,0],["Kansas City, KS",39.135,-94.755,1],["Overland Park",38.975,-94.67,1],["Plaza",39.0305,-94.5909,0],["Westport",39.0605,-94.5985,0],["Sports complex",39.0545,-94.5,0],["Swope Park",38.972,-94.525,1],["Legends",39.1,-94.82,0],["Brookside",39.0005,-94.5925,0]];

function X(lng){return(lng-LN0)/(LN1-LN0)*MW}
function Y(lat){return(LA1-lat)/(LA1-LA0)*MH}

/* ---------- Pins (shared) ---------- */
function pins(){
 var L=[];
 alerts.forEach(function(a){var ll=AL[a.id];if(ll)L.push({id:"a"+a.id,t:"Alerts",k:a.k,n:a.title,s:a.where+" · "+ago(a.mins),ll:ll,q:a.where+", Kansas City"})});
 posted.concat(deals).forEach(function(d){var ll=!d.mine&&LLN[d.n];if(ll)L.push({id:"d"+d.n,t:d.kind==="gas"?"Gas":"Deals",n:d.n,s:d.kind==="gas"?"$"+d.p.toFixed(2)+" · "+d.a:d.d+" · "+d.w,ll:ll,q:d.n+" "+d.a})});
 events.forEach(function(e){var ll=LLN[e.n];if(ll)L.push({id:"e"+e.n,t:"Events",n:e.n,s:e.w+" · "+e.v,ll:ll,q:e.v+" "+e.a})});
 spots.forEach(function(s){var ll=LLN[s.n];if(ll)L.push({id:"g"+s.id,t:"Games",n:s.n,s:s.cat+" · "+s.d,ll:ll,q:s.n+" "+s.a})});
 return L;
}
function pinColor(p){return p.t==="Alerts"?(p.k==="police"?"var(--police)":p.k==="crash"?"var(--bad)":"var(--warn)"):p.t==="Gas"?"var(--good)":p.t==="Deals"?"var(--purple)":p.t==="Events"?"var(--teal)":"var(--red)"}
function pinRail(p){return p.t==="Alerts"?p.k:{Gas:"good",Deals:"purple",Events:"teal",Games:"red"}[p.t]}
function visPins(){var c=S.cat.map||"All",q=(S.q.map||"").toLowerCase().trim();
 return pins().filter(function(p){return(c==="All"||p.t===c)&&(!q||(p.n+" "+p.s+" "+p.t).toLowerCase().indexOf(q)>-1)})}

/* One pin drawing: shape + letter (+ selection ring). r is the radius, sw the outline width, fs the letter size. */
function pinGlyph(p,x,y,r,sw,fs,sel,letter){
 var col=pinColor(p),ink=col==="var(--warn)"?"#0B1F3A":p.t==="Games"?"var(--onp1)":"var(--pinink)";
 var st='style="fill:'+col+';stroke:var(--surface);stroke-width:'+sw+'"',ch={Alerts:"!",Gas:"G",Deals:"$",Events:"E",Games:"★"}[p.t],sh,dy=p.t==="Events"?r*.25:0;
 if(p.t==="Alerts")sh='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" '+st+'/>';
 else if(p.t==="Gas")sh='<rect x="'+(x-r)+'" y="'+(y-r)+'" width="'+2*r+'" height="'+2*r+'" rx="'+r*.25+'" '+st+'/>';
 else if(p.t==="Deals")sh='<polygon points="'+x+','+(y-r*1.3)+' '+(x+r*1.3)+','+y+' '+x+','+(y+r*1.3)+' '+(x-r*1.3)+','+y+'" '+st+'/>';
 else if(p.t==="Events")sh='<polygon points="'+x+','+(y-r*1.3)+' '+(x+r*1.25)+','+(y+r)+' '+(x-r*1.25)+','+(y+r)+'" '+st+'/>';
 else{var h=[];for(var a=0;a<6;a++){var an=Math.PI/6+a*Math.PI/3;h.push((x+r*1.15*Math.cos(an)).toFixed(1)+","+(y+r*1.15*Math.sin(an)).toFixed(1))}sh='<polygon points="'+h.join(" ")+'" '+st+'/>'}
 return(sel?'<circle cx="'+x+'" cy="'+y+'" r="'+r*1.7+'" style="fill:none;stroke:var(--ink);stroke-width:'+sw*1.4+'"/>':'')+sh+
  (letter?'<text x="'+x+'" y="'+(y+dy+fs*.35)+'" style="fill:'+ink+';font-size:'+fs+'px;font-weight:700;text-anchor:middle;pointer-events:none">'+ch+'</text>':'');
}

/* ---------- Shared page pieces ---------- */
var KEYCAT=["Alerts","Gas","Deals","Events","Games"];
var CATNAME={Alerts:"Road alerts",Gas:"Gas prices",Deals:"Deals",Events:"Events",Games:"Game-day spots"};
function glyphSvg(t,k){return '<svg class="ki" viewBox="0 0 26 26" aria-hidden="true">'+pinGlyph({t:t,k:k||"police"},13,13,8.5,1.6,10,false,true)+'</svg>'}
/* Filter chips on the map tab show the pin each category uses, plus how many there are. */
function mapChip(x){var all=pins(),n=x==="All"?all.length:all.filter(function(p){return p.t===x}).length;
 return(x==="All"?"":glyphSvg(x))+esc(x==="All"?"Everything":CATNAME[x])+' <span class="n">'+n+'</span>'}
function ensureSkeleton(el){
 var cv=document.getElementById("mapcv");
 if(cv&&el.contains(cv))return;
 destroyReal();
 el.innerHTML='<p class="m k2">Jump to</p><div class="chips" id="mapviews" role="group" aria-label="Jump to an area"></div><div id="mapcv"></div><div id="mapdetail" style="margin-top:10px"></div><div class="mapkey card" id="mapkey"></div><p class="note" id="mapnote"></p>';
 if(MAPMODE==="real")createReal();else initDrawn();
}
function paintShared(vis,cur,inView){
 var real=MAPMODE==="real";
 document.getElementById("mapviews").innerHTML=VN.map(function(v,i){return '<button class="chip" aria-pressed="'+(S.view===v)+'" onclick="setView('+i+')">'+esc(v)+'</button>'}).join("");
 document.getElementById("mapdetail").innerHTML=cur?'<div class="card rail-'+pinRail(cur)+'"><div class="row" style="align-items:center">'+glyphSvg(cur.t,cur.k)+'<div class="grow"><p class="t">'+esc(cur.n)+'</p><p class="m">'+esc(CATNAME[cur.t])+' · '+esc(cur.s)+'</p></div><button class="btn" onclick="S.sel=null;mapPaint()" aria-label="Close details">Close</button></div>'+mp(cur.q)+'</div>':'<p class="note" style="margin:0">'+(inView?'Tap any pin to see what it is.':vis.length?'Nothing here. Zoom out or pick Metro.':'Nothing matches. Clear the search or pick Everything.')+'</p>';
 var dot=function(c,l){return '<span><i class="sw-dot" style="background:var(--'+c+')"></i>'+l+'</span>'};
 var ln=function(c,l){return '<span><i class="sw-line" style="background:var(--'+c+')"></i>'+l+'</span>'};
 document.getElementById("mapkey").innerHTML='<p class="t" style="margin-bottom:8px">Map key</p>'+
  '<div class="krow">'+KEYCAT.map(function(t){return '<span>'+glyphSvg(t)+esc(CATNAME[t])+'</span>'}).join("")+'</div>'+
  '<div class="krow"><b>Road alert colors</b>'+dot("police","Public safety")+dot("bad","Crash")+dot("warn","Hazard")+'</div>'+
  (real?'':'<div class="krow"><b>Highway traffic</b>'+ln("bad","Backed up")+ln("warn","Slow")+ln("good","Clear")+'</div>'+
  '')+'<div class="krow"><span><i class="sw-cl">3</i>A group of nearby places. Tap it to zoom in.</span></div>'+
  '<p class="m" style="margin-top:4px">'+(real?'Drag to move around. Use + and − to zoom.':'Drag to move around. Use + and −, pinch, or scroll to zoom.')+'</p>';
 document.getElementById("mapnote").textContent=real?'Pin spots are approximate sample positions. Use Open in Maps for exact directions.':'This is a simple drawing of the metro, not a street map. Pin spots are approximate sample positions. Use Open in Maps for real directions.';
 document.getElementById("cnt").textContent=inView+(inView===1?" place":" places")+(real?"":" on screen")+(vis.length>inView?" ("+vis.length+" total)":"");
}

function mapPaint(){
 var el=document.getElementById("list");if(!el)return;
 if(MAPMODE===null){if(!document.getElementById("maploading"))el.innerHTML='<p class="note" id="maploading">Loading map…</p>';probeMap();return}
 ensureSkeleton(el);
 var vis=visPins();window.__vis=vis;
 var cur=null;vis.forEach(function(p){if(p.id===S.sel)cur=p});if(!cur)S.sel=null;
 if(MAPMODE==="real"){updateReal(vis,cur);paintShared(vis,cur,vis.length)}
 else drawMap(vis,cur);
}
function setView(i){S.view=VN[i];S.sel=null;S.mw=null;
 if(MAPMODE==="real"&&LM){var v=RVIEW[S.view],calm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;if(calm||!LM.flyTo)LM.setView(v[0],v[1]);else LM.flyTo(v[0],v[1],{duration:.7})}
 mapPaint()}
function selPin(i){S.sel=window.__vis[i].id;mapPaint();var n=document.querySelector('[data-i="'+i+'"]');if(n&&n.focus)n.focus({preventScroll:true})}

/* ---------- Real street map (Leaflet) ---------- */
function probeMap(){
 if(MAPMODE!==null||PROBING)return;PROBING=true;
 var done=false,t;
 function fin(ok){if(done)return;done=true;clearTimeout(t);PROBING=false;MAPMODE=ok?"real":"draw";if(S.tab==="map")mapPaint()}
 t=setTimeout(function(){fin(false)},5000);
 try{
  var css=document.createElement("link");css.rel="stylesheet";css.href=LEAF_CSS;document.head.appendChild(css);
  var sc=document.createElement("script");sc.src=LEAF_JS;
  sc.onload=function(){
   // grouping of nearby pins (optional: the map still works if this doesn't load)
   var cc=document.createElement("link");cc.rel="stylesheet";cc.href=CLUS_CSS;document.head.appendChild(cc);
   var cs=document.createElement("script");cs.src=CLUS_JS;cs.onload=function(){if(S.tab==="map"&&MAPMODE==="real")mapPaint()};document.head.appendChild(cs);
   var im=new Image();im.onload=function(){fin(!!window.L)};im.onerror=function(){fin(false)};im.src=PROBE_TILE};
  sc.onerror=function(){fin(false)};
  document.head.appendChild(sc);
 }catch(e){fin(false)}
}
function destroyReal(){if(LM){try{LM.remove()}catch(e){}}LM=null;LTILE=null;LTILEMODE=null;LGROUP=null}
function createReal(){
 var cv=document.getElementById("mapcv"),v=RVIEW[S.view]||RVIEW.Metro;
 cv.className="lmap";cv.setAttribute("role","application");cv.setAttribute("aria-label","Street map of Kansas City");
 LM=L.map(cv,{scrollWheelZoom:false});
 LM.setView(v[0],v[1]);
 LGROUP=null;
 setTimeout(function(){if(LM)LM.invalidateSize()},60);
}
function updateReal(vis,cur){
 if(!LM)return;
 var dark=document.documentElement.getAttribute("data-mode")==="dark",cv;
 if(!LTILE){LTILE=L.tileLayer(TILE_URL,{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(LM)}
 cv=document.getElementById("mapcv");if(cv)cv.classList.toggle("ldark",dark);
 if(!LGROUP||(L.markerClusterGroup&&!LGROUP.__cl)){if(LGROUP)LM.removeLayer(LGROUP);
  LGROUP=L.markerClusterGroup?L.markerClusterGroup({showCoverageOnHover:false,maxClusterRadius:40,spiderfyOnMaxZoom:true,iconCreateFunction:function(c){return L.divIcon({className:"pinicon",html:'<span class="lcl">'+c.getChildCount()+'</span>',iconSize:[36,36],iconAnchor:[18,18]})}}):L.layerGroup();
  LGROUP.__cl=!!L.markerClusterGroup;LGROUP.addTo(LM)}
 LGROUP.clearLayers();
 vis.forEach(function(p){
  var sel=p===cur,svg='<svg viewBox="0 0 40 40" aria-hidden="true">'+pinGlyph(p,20,20,11,1.8,12,sel,true)+'</svg>';
  var m=L.marker(p.ll,{icon:L.divIcon({className:"pinicon",html:svg,iconSize:[40,40],iconAnchor:[20,20]}),title:p.n+", "+p.t,alt:p.n,keyboard:true,zIndexOffset:sel?1000:0});
  m.on("click",function(){S.sel=p.id;mapPaint()});
  m.addTo(LGROUP);
 });
}

/* ---------- Drawn fallback map ----------
   Zoom and pan state lives in S: S.mx, S.my (centre, map units) and S.mw (visible width, map units).
   S.mw null means "fit the area chosen in S.view". */
var MINW=2.4*UPK,CLR=30,DRAG=null,PTRS={},RAF=0;
function cvSize(){var el=document.getElementById("mapcv");return[el.clientWidth||480,el.clientHeight||360]}
function fitW(){var z=cvSize();return Math.max(MW,MH*z[0]/z[1])}
function resolveView(){if(!(S.view in VIEWS))S.view="Metro";var v=VIEWS[S.view];if(!v){S.mx=MW/2;S.my=MH/2;S.mw=fitW()}else{S.mx=X(v[0]);S.my=Y(v[1]);S.mw=v[2]*UPK}}
function vbox(){if(S.mw==null)resolveView();var z=cvSize(),w=S.mw,h=w*z[1]/z[0];return[S.mx-w/2,S.my-h/2,w,h]}
function clampView(){if(S.mw==null||!isFinite(S.mw))resolveView();var mx=fitW();S.mw=Math.max(MINW,Math.min(mx,S.mw));S.mx=Math.max(0,Math.min(MW,S.mx));S.my=Math.max(0,Math.min(MH,S.my))}
function zoomBy(f,ax,ay){if(S.mw==null)resolveView();var w0=S.mw;S.mw*=f;clampView();var r=S.mw/w0;
 if(ax!=null){S.mx=ax+(S.mx-ax)*r;S.my=ay+(S.my-ay)*r;clampView()}S.view="";queue()}
function queue(){if(RAF)return;RAF=requestAnimationFrame(function(){RAF=0;mapPaint()})}
function toUnits(cx,cy){var el=document.getElementById("mapcv"),r=el.getBoundingClientRect(),b=vbox();return[b[0]+(cx-r.left)/r.width*b[2],b[1]+(cy-r.top)/r.height*b[3]]}

function initDrawn(){
 var cv=document.getElementById("mapcv");cv.className="dmap";cv.setAttribute("aria-label","Drawn map of Kansas City");
 cv.innerHTML='<div id="mapsvg"></div><div class="zoom" role="group" aria-label="Zoom"><button type="button" id="zin" aria-label="Zoom in">+</button><button type="button" id="zout" aria-label="Zoom out">−</button></div>';
 document.getElementById("zin").onclick=function(){zoomBy(1/1.8)};
 document.getElementById("zout").onclick=function(){zoomBy(1.8)};
 cv.addEventListener("wheel",function(e){e.preventDefault();var a=toUnits(e.clientX,e.clientY);zoomBy(Math.exp(Math.max(-120,Math.min(120,e.deltaY))*.004),a[0],a[1])},{passive:false});
 cv.addEventListener("pointerdown",function(e){if(e.target.closest(".zoom"))return;if(e.pointerType==="mouse"&&e.button!==0)return;
  PTRS[e.pointerId]=[e.clientX,e.clientY];if(!DRAG)DRAG={moved:false};DRAG.pinch=null});
 window.addEventListener("pointermove",function(e){var p=PTRS[e.pointerId];if(!p||!DRAG)return;
  var ids=Object.keys(PTRS),el=document.getElementById("mapcv");if(!el)return;var r=el.getBoundingClientRect(),b=vbox();
  if(ids.length>=2){var a=PTRS[ids[0]],c=PTRS[ids[1]],d0=Math.hypot(a[0]-c[0],a[1]-c[1]);PTRS[e.pointerId]=[e.clientX,e.clientY];a=PTRS[ids[0]];c=PTRS[ids[1]];
   var d1=Math.hypot(a[0]-c[0],a[1]-c[1]);if(d0>0&&d1>0){var m=toUnits((a[0]+c[0])/2,(a[1]+c[1])/2);DRAG.moved=true;zoomBy(d0/d1,m[0],m[1])}return}
  var dx=e.clientX-p[0],dy=e.clientY-p[1];if(!DRAG.moved&&Math.hypot(dx,dy)<6)return;
  if(!DRAG.moved){DRAG.moved=true;el.classList.add("drag")}
  PTRS[e.pointerId]=[e.clientX,e.clientY];S.mx-=dx*b[2]/r.width;S.my-=dy*b[3]/r.height;clampView();S.view="";queue()});
 function up(e){if(!PTRS[e.pointerId])return;delete PTRS[e.pointerId];if(!Object.keys(PTRS).length){var el=document.getElementById("mapcv");if(el)el.classList.remove("drag");setTimeout(function(){if(!Object.keys(PTRS).length)DRAG=null},0)}}
 window.addEventListener("pointerup",up);window.addEventListener("pointercancel",up);
 cv.addEventListener("click",function(e){if(DRAG&&DRAG.moved)return;if(e.target.closest(".zoom"))return;pick(e.target)});
 cv.addEventListener("keydown",function(e){
  if(e.key==="+"||e.key==="="){e.preventDefault();zoomBy(1/1.8);return}
  if(e.key==="-"||e.key==="_"){e.preventDefault();zoomBy(1.8);return}
  if((e.key==="Enter"||e.key===" ")&&e.target.closest("[data-i],[data-cl]")){e.preventDefault();pick(e.target)}});
}
function pick(t){
 var g=t.closest("[data-i]");if(g){selPin(+g.getAttribute("data-i"));return}
 var c=t.closest("[data-cl]");if(c){var p=c.getAttribute("data-cl").split(",");zoomBy(1/2.6,+p[0],+p[1]);S.mx=+p[0];S.my=+p[1];clampView();
  setTimeout(function(){var n=document.querySelector("#mapsvg [data-i],#mapsvg [data-cl]");if(n)n.focus({preventScroll:true})},40);return}
 if(S.sel){S.sel=null;mapPaint()}
}

function drawMap(vis,cur){
 var el=document.getElementById("mapsvg"),cw=cvSize()[0];clampView();var b=vbox(),PX=b[2]/cw,far=b[2]>20*UPK,close=b[2]<=11*UPK;
 function px(n){return n*PX}
 function inB(x,y,m){m=m||0;return x>=b[0]-m&&x<=b[0]+b[2]+m&&y>=b[1]-m&&y<=b[1]+b[3]+m}
 function pt(lng,lat){return X(lng).toFixed(1)+","+Y(lat).toFixed(1)}
 function line(pts){return pts.map(function(p){return pt(p[0],p[1])}).join(" ")}
 var s='<svg viewBox="'+b.map(function(n){return n.toFixed(1)}).join(" ")+'" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Map pins">';
 s+='<rect x="-2000" y="-2000" width="5000" height="5000" style="fill:var(--mapland)"/>';
 PARKS.forEach(function(k){s+='<ellipse cx="'+X(k[1])+'" cy="'+Y(k[0])+'" rx="'+k[3]/(LN1-LN0)*MW+'" ry="'+k[2]/(LA1-LA0)*MH+'" style="fill:var(--good);opacity:.14"/>'});
 RIVERS.forEach(function(r){s+='<polyline points="'+line(r.pts)+'" style="fill:none;stroke:var(--mapwater);stroke-width:'+Math.max(r.w,px(4))+';stroke-linecap:round;stroke-linejoin:round"/>'});
 s+='<line x1="'+X(-94.6078)+'" y1="'+Y(38.92)+'" x2="'+X(-94.6078)+'" y2="'+Y(39.1136)+'" style="stroke:var(--muted);opacity:.5;stroke-width:'+px(1.2)+';stroke-dasharray:'+px(6)+' '+px(5)+'"/>';
 // Highways: a light casing with the traffic colour inside
 HW.forEach(function(h){var rd=roads.filter(function(r){return r.n===h.n})[0],col=rd?"var(--"+rd.c+")":"var(--muted)";
  s+='<polyline points="'+line(h.pts)+'" style="fill:none;stroke:var(--surface);stroke-width:'+px(7)+';stroke-linecap:round;stroke-linejoin:round"/><polyline points="'+line(h.pts)+'" style="fill:none;stroke:'+col+';stroke-width:'+px(3.5)+';stroke-linecap:round;stroke-linejoin:round;opacity:.85"/>'});
 var halo='paint-order:stroke;stroke:var(--mapland);stroke-width:'+px(3.5)+'px;stroke-linejoin:round';
 PLACES.forEach(function(p){if(far&&!p[3])return;var x=X(p[2]),y=Y(p[1]);if(!inB(x,y))return;s+='<text x="'+x+'" y="'+y+'" style="fill:var(--muted);opacity:.9;font-size:'+px(12)+'px;font-weight:600;text-anchor:middle;'+halo+'">'+p[0]+'</text>'});
 s+='<g style="fill:var(--muted);opacity:.75;font-style:italic;font-size:'+px(11.5)+'px;'+halo+'"><text x="'+(X(-94.6078)-px(8))+'" y="'+Y(38.968)+'" text-anchor="end">Kansas</text><text x="'+(X(-94.6078)+px(8))+'" y="'+Y(38.968)+'">Missouri</text><text x="'+X(-94.50)+'" y="'+Y(39.138)+'">Missouri River</text><text x="'+X(-94.78)+'" y="'+Y(39.094)+'">Kansas River</text></g>';
 // Highway signs: neutral green, like real road signs, so they don't look like pins
 HW.forEach(function(h){var p=h.pts[h.lab],x=X(p[0]),y=Y(p[1]);
  s+='<rect x="'+(x-px(19))+'" y="'+(y-px(8.5))+'" width="'+px(38)+'" height="'+px(17)+'" rx="'+px(3)+'" style="fill:var(--sign);stroke:var(--surface);stroke-width:'+px(1.4)+'"/><text x="'+x+'" y="'+(y+px(4))+'" style="fill:#fff;font-size:'+px(11)+'px;font-weight:700;text-anchor:middle">'+h.n+'</text>'});
 // Pins in view, grouped when they would overlap
 var inv=[];vis.forEach(function(p,i){if(inB(X(p.ll[1]),Y(p.ll[0]),px(12)))inv.push(i)});
 var curIn=cur&&inv.indexOf(vis.indexOf(cur))>-1?cur:null;if(!curIn)S.sel=null;
 var cl=[],group=S.mw>MINW*1.05;
 inv.forEach(function(i){var p=vis[i],x=X(p.ll[1]),y=Y(p.ll[0]);
  if(group&&p!==curIn)for(var j=0;j<cl.length;j++){var c=cl[j];if(!c.sel&&Math.hypot(c.x-x,c.y-y)<px(CLR)){c.m.push(i);c.x+=(x-c.x)/c.m.length;c.y+=(y-c.y)/c.m.length;return}}
  cl.push({x:x,y:y,m:[i],sel:p===curIn})});
 var tip='',boxes=cl.map(function(c){var r=px(c.m.length>1?16:13);return[c.x-r,c.y-r,c.x+r,c.y+r]}),labels='',marks='';
 function hit(a){return boxes.some(function(q){return a[0]<q[2]&&a[2]>q[0]&&a[1]<q[3]&&a[3]>q[1]})}
 cl.sort(function(a,c){return a.sel-c.sel}).forEach(function(c){
  if(c.m.length>1){var r=px(16),names=c.m.map(function(i){return vis[i].n});
   marks+='<g tabindex="0" role="button" data-cl="'+c.x.toFixed(1)+','+c.y.toFixed(1)+'" aria-label="'+esc(c.m.length+" places: "+names.join(", ")+". Zoom in")+'" style="cursor:pointer"><circle cx="'+c.x+'" cy="'+(c.y+px(1.5))+'" r="'+r+'" style="fill:#000;opacity:.18"/><circle cx="'+c.x+'" cy="'+c.y+'" r="'+r+'" style="fill:var(--ink);stroke:var(--surface);stroke-width:'+px(3)+'"/><text x="'+c.x+'" y="'+(c.y+px(5))+'" style="fill:var(--surface);font-size:'+px(14)+'px;font-weight:700;text-anchor:middle;pointer-events:none">'+c.m.length+'</text><circle cx="'+c.x+'" cy="'+c.y+'" r="'+px(22)+'" style="fill:transparent"/></g>';
   return}
  var i=c.m[0],p=vis[i],sel=c.sel,r=px(sel?13:11);
  marks+='<g tabindex="0" role="button" data-i="'+i+'" aria-label="'+esc(p.n+", "+CATNAME[p.t])+'" style="cursor:pointer"><circle cx="'+c.x+'" cy="'+(c.y+px(1.5))+'" r="'+r*1.15+'" style="fill:#000;opacity:.18"/>'+pinGlyph(p,c.x,c.y,r,px(2.2),px(12),sel,true)+'<circle cx="'+c.x+'" cy="'+c.y+'" r="'+px(22)+'" style="fill:transparent"/></g>';
  if(sel){var nm=p.n.length>30?p.n.slice(0,29)+"…":p.n,w=px(nm.length*7.4+20),h=px(26),cx=Math.max(b[0]+w/2+px(4),Math.min(b[0]+b[2]-w/2-px(4),c.x)),ty=c.y-r*1.7-px(8)-h;if(ty<b[1]+px(4))ty=c.y+r*1.7+px(8);
   tip='<g style="pointer-events:none"><rect x="'+(cx-w/2)+'" y="'+ty+'" width="'+w+'" height="'+h+'" rx="'+px(4)+'" style="fill:var(--ink)"/><text x="'+cx+'" y="'+(ty+h/2+px(4.8))+'" style="fill:var(--surface);font-size:'+px(13.5)+'px;font-weight:700;text-anchor:middle">'+esc(nm)+'</text></g>'}
  else if(close){var nm=p.n.length>24?p.n.slice(0,23)+"…":p.n,w=px(nm.length*(sel?7.2:6.7)+6),gap=px(sel?27:17),fitsR=c.x+gap+w<=b[0]+b[2]-px(6),fitsL=c.x-gap-w>=b[0]+px(6),bx=function(l){var x=l?c.x-gap-w:c.x+gap;return[x,c.y-px(8),x+w,c.y+px(8)]},left=!fitsR;
   if(hit(bx(left))&&(left?fitsR:fitsL)&&!hit(bx(!left)))left=!left;var box=bx(left),x0=box[0];
   if(sel||!hit(box)){boxes.push(box);labels+='<text x="'+(left?x0+w:x0)+'" y="'+(c.y+px(4.5))+'" style="fill:var(--ink);font-size:'+px(sel?13.5:12.5)+'px;font-weight:700;text-anchor:'+(left?'end':'start')+';pointer-events:none;'+halo+'">'+esc(nm)+'</text>'}}
 });
 s+=labels+marks+tip+'</svg>';
 el.innerHTML=s;
 var zi=document.getElementById("zin"),zo=document.getElementById("zout");if(zi)zi.disabled=S.mw<=MINW*1.01;if(zo)zo.disabled=S.mw>=fitW()*.99;
 paintShared(vis,curIn,inv.length);
}

window.addEventListener("resize",function(){if(S.tab!=="map")return;if(MAPMODE==="real"&&LM)LM.invalidateSize();else if(MAPMODE==="draw")mapPaint()});
