/* Theme engine. Loaded in <head> so the saved theme applies before the page draws.
   Each theme gives four colors: p1 (main), p2 (accent), p3 (third stripe), hdr (header and nav).
   Light/dark, readable text colors and dark-mode versions are worked out here.
   Team themes use team-style colors only: no logos, and not affiliated with any team. */
(function(){
 var KEY="hukc-theme";
 var THEMES=[
  {id:"chiefs",g:"team",name:"Chiefs",p1:"#E31837",p2:"#FFB81C",p3:"#FFFFFF",hdr:"#7A1022"},
  {id:"royals",g:"team",name:"Royals",p1:"#004687",p2:"#BD9B60",p3:"#7AB2DD",hdr:"#00305F"},
  {id:"sporting",g:"team",name:"Sporting KC",p1:"#002F65",p2:"#91B0D5",p3:"#FFFFFF",hdr:"#00234D"},
  {id:"current",g:"team",name:"KC Current",p1:"#CB333B",p2:"#64CCC9",p3:"#FFFFFF",hdr:"#091F2C"},
  {id:"monarchs",g:"team",name:"KC Monarchs",p1:"#1B2A5C",p2:"#C8102E",p3:"#F3E9D2",hdr:"#101B3F"},
  {id:"symbol",g:"team",name:"KC Symbol",p1:"#0A5CB8",p2:"#E0A800",p3:"#9CC9EA",hdr:"#08305F"},
  {id:"kc",g:"color",name:"KC Classic",p1:"#E31837",p2:"#FFB81C",p3:"#004687",hdr:"#0B1F3A"},
  {id:"ocean",g:"color",name:"Ocean",p1:"#0B6FB8",p2:"#F2B705",p3:"#7FC4E8",hdr:"#0A2540"},
  {id:"forest",g:"color",name:"Forest",p1:"#1B7F47",p2:"#F4C430",p3:"#8CCB9B",hdr:"#0F3B27"},
  {id:"sunset",g:"color",name:"Sunset",p1:"#D9480F",p2:"#FFC145",p3:"#FFE0A3",hdr:"#3A1A0D"},
  {id:"violet",g:"color",name:"Violet",p1:"#6B3FA0",p2:"#F5C542",p3:"#CDB6EE",hdr:"#24123F"},
  {id:"graphite",g:"color",name:"Graphite",p1:"#374151",p2:"#FBBF24",p3:"#D1D5DB",hdr:"#111827"}];
 var DEFAULT={mode:"auto",palette:"kc",c1:"#E31837",c2:"#FFB81C"};
 var DARK_INK="#0B1626",st=load(),root=document.documentElement;

 function load(){var o={};try{o=JSON.parse(localStorage.getItem(KEY)||"{}")}catch(e){}return{mode:o.mode||DEFAULT.mode,palette:o.palette||DEFAULT.palette,c1:o.c1||DEFAULT.c1,c2:o.c2||DEFAULT.c2}}
 function save(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
 function hex(c){c=c.replace("#","");if(c.length===3)c=c.split("").map(function(x){return x+x}).join("");return[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)]}
 function toHex(a){return"#"+a.map(function(v){return("0"+Math.max(0,Math.min(255,Math.round(v))).toString(16)).slice(-2)}).join("")}
 function lum(c){var a=hex(c).map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*a[0]+.7152*a[1]+.0722*a[2]}
 function cr(a,b){var x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
 function mix(a,b,t){var x=hex(a),y=hex(b);return toHex([x[0]+(y[0]-x[0])*t,x[1]+(y[1]-x[1])*t,x[2]+(y[2]-x[2])*t])}
 function on(c){return cr(c,"#FFFFFF")>=cr(c,DARK_INK)?"#FFFFFF":DARK_INK}
 function ensure(c,bg,min,toward){var n=0;while(cr(c,bg)<min&&n<25){c=mix(c,toward,.1);n++}return c}
 function theme(){
  if(st.palette==="custom")return{p1:st.c1,p2:st.c2,p3:mix(st.c1,"#FFFFFF",.55),hdr:mix(st.c1,"#000000",.62)};
  for(var i=0;i<THEMES.length;i++)if(THEMES[i].id===st.palette)return THEMES[i];
  return THEMES[0];
 }
 function mode(){return st.mode==="auto"?(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):st.mode}
 function apply(){
  var m=mode(),dark=m==="dark",t=theme(),surf=dark?"#111E33":"#FFFFFF";
  var p1=t.p1,p2=t.p2,p3=t.p3,hdr=t.hdr;
  if(dark){p1=ensure(p1,surf,3,"#FFFFFF");p3=ensure(p3,surf,2,"#FFFFFF");hdr=mix(hdr,"#000000",.5)}
  hdr=ensure(hdr,"#FFFFFF",7,"#000000"); // white header text stays readable
  var link=[p1,p3].concat(dark?["#8CBEF2"]:["#004687"]).filter(function(c){return cr(c,surf)>=4.5})[0]||(dark?"#8CBEF2":"#004687");
  var acc=cr(p2,hdr)>=3?p2:cr(p3,hdr)>=3?p3:"#FFFFFF";
  var v={"--p1":p1,"--p2":p2,"--p3":p3,"--hdr":hdr,"--onp1":on(p1),"--onp2":on(p2),"--link":link,"--brandacc":acc};
  for(var k in v)root.style.setProperty(k,v[k]);
  root.setAttribute("data-mode",m);root.setAttribute("data-palette",st.palette);
 }
 function set(patch){for(var k in patch)st[k]=patch[k];save();apply()}
 if(window.matchMedia)try{matchMedia("(prefers-color-scheme: dark)").addEventListener("change",function(){if(st.mode==="auto")apply()})}catch(e){}
 window.HUTheme={THEMES:THEMES,get:function(){return st},set:set,apply:apply,mix:mix};
 apply();
})();
