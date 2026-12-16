
(function(){
var cv=document.getElementById('c'),x=cv.getContext('2d'),W=800,H=450;var RS=.5;
var $=function(i){return document.getElementById(i)};
// ---- CONTROLS SCREEN: opened from the main menu and the pause menu (CONTROLS button). Shows the controller layout for both aiming modes.
var CVW_ON=false,CVW_REL=false,CVW_HOLD=false;
(function(){
 var st=document.createElement('style');
 st.textContent="#cvw{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483100;display:flex;align-items:center;justify-content:center;background:rgba(5,6,20,.92);font-family:'Press Start 2P',monospace;color:#fff1e8}#cvw.hide{display:none}#cvwb{width:min(96vw,60rem);max-height:94vh;overflow-y:auto;box-sizing:border-box;padding:1.2rem 1.4rem;background:rgba(10,12,40,.97);border:4px solid #5f574f;box-shadow:8px 8px 0 #000}#cvwb h2{margin:0 0 .9rem;font-size:clamp(.8rem,2.6vw,1.2rem);font-weight:400;color:#ffec27;text-align:center;text-shadow:3px 3px 0 #7e2553}#cvwc{display:flex;gap:1rem;flex-wrap:wrap}.cvwp{flex:1 1 17rem;min-width:0;box-sizing:border-box;border:3px solid #5f574f;background:#0b0f2b;padding:.7rem .8rem}.cvwp.on{border-color:#ffec27}.cvwp h3{margin:0 0 .6rem;font-size:.6rem;font-weight:400;color:#29adff;text-align:center;line-height:1.6}.cvwr{display:flex;justify-content:space-between;gap:.6rem;font-size:.5rem;line-height:1.5;padding:.28rem 0;border-bottom:2px solid #1d2b53}.cvwr b{font-weight:400;color:#ffec27;flex:0 0 auto}.cvwr span{text-align:right}#cvwn{margin:.8rem 0 0;font-size:.45rem;line-height:1.9;color:#c2c3c7;text-align:center}#cvwx{display:block;margin:.9rem auto 0;font-family:inherit;font-size:.6rem;color:#fff1e8;background:#000;border:4px solid #ffec27;padding:.7rem 1.4rem;cursor:pointer}";
 document.head.appendChild(st);
 var ov=document.createElement('div');ov.id='cvw';ov.className='hide';
 ov.innerHTML='<div id="cvwb"><h2>CONTROLS</h2><div id="cvwc"></div><p id="cvwn"></p><button id="cvwx">CLOSE</button></div>';
 document.body.appendChild(ov);
 ov.addEventListener('click',function(e){if(e.target===ov)cvwHide()});
 document.getElementById('cvwx').onclick=function(){cvwHide()};
 addEventListener('keydown',function(e){if(!CVW_ON)return;e.stopPropagation();e.stopImmediatePropagation();var k=e.key;if(k==='Escape'||k==='Enter'||k===' '||k==='Backspace'){e.preventDefault();if(!e.repeat)cvwHide()}},true);
})();
// ---- PAUSE MENU DETAILS: a live info panel (mode, map, wave, kills, loadout...) shown under the PAUSED title
(function(){
 var st=document.createElement('style');
 st.textContent="#pinfo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.3rem 1.4rem;width:min(92vw,34rem);box-sizing:border-box;margin:0 0 .4rem;padding:.7rem .9rem;background:rgba(10,12,40,.9);border:4px solid var(--edge,#5f574f);box-shadow:5px 5px 0 #000;font-family:'Press Start 2P',monospace}#pinfo .pir{display:flex;justify-content:space-between;gap:.5rem;font-size:.5rem;line-height:1.6;padding:.2rem 0;border-bottom:2px solid #1d2b53;min-width:0}#pinfo .pir b{font-weight:400;color:#c2c3c7;flex:0 0 auto}#pinfo .pir span{color:#ffec27;text-align:right;min-width:0;overflow-wrap:anywhere}@media (max-width:520px){#pinfo{grid-template-columns:minmax(0,1fr)}}";
 document.head.appendChild(st);
 var p=document.getElementById('pause'),d=document.createElement('div');d.id='pinfo';
 var h=p.querySelector('h1');if(h&&h.nextSibling)p.insertBefore(d,h.nextSibling);else p.appendChild(d);
 var last='';
 function pinfoUpd(){
  if(!(paused&&run)){last='';return}
  var r=[],g=function(f){try{return f()}catch(e){return null}};
  var mode=stageOn?'STAGE':(gmode==='duel'?'DUEL':'ENDLESS CO-OP');
  r.push(['MODE',mode]);
  var mp=g(mgName);if(mp)r.push(['MAP',mp]);
  if(!stageOn&&gmode!=='duel'&&g(function(){return wave}))r.push(['WAVE',wave]);
  var gn=g(function(){return WEAPONS[wi].n});if(gn)r.push(['WEAPON',String(gn).toUpperCase()]);
  var ki=g(function(){return kl[0]|0}),as=g(function(){return asl[0]|0});
  if(ki!==null)r.push(['KILLS',ki]);
  if(as)r.push(['ASSISTS',as]);
  var hp=g(function(){return Math.max(0,Math.round(P.hp))+' / '+(P.mx||100)});if(hp)r.push(['HEALTH',hp]);
  var ln=g(function(){var q=ab(P),a=q.pick[0],u=q.pick[1];return [ABL_N[a>=0?a:ABL_LST[0][0]],ABL_N[u>=0?u:ABL_LST[1][0]]]});
  if(ln){r.push(['ABILITY',ln[0]]);r.push(['UTILITY',ln[1]])}
  var gd=g(function(){return fmtG(gold)});if(gd)r.push(['GOLD',gd]);
  r.push(['AIMING',aimKeys?'D-PAD / BUTTONS':'MOUSE / RIGHT STICK']);
  var k=JSON.stringify(r);if(k===last)return;last=k;
  d.innerHTML=r.map(function(x){return '<div class="pir"><b>'+x[0]+'</b><span>'+x[1]+'</span></div>'}).join('');
 }
 setInterval(function(){try{pinfoUpd()}catch(e){}},250);
})();

// ---- BETTER BUTTONS: pause menu + Controls screen
(function(){
 var st=document.createElement('style');
 st.textContent="#pause{gap:.8rem}#pause button{min-width:min(84vw,19rem);padding:.95rem 1.5rem;letter-spacing:.1em;text-transform:uppercase;text-align:center;background:linear-gradient(180deg,#2b3d7d,#1d2b53);color:#fff1e8;border:4px solid #5f574f;box-shadow:5px 5px 0 #000;transition:transform .1s,background .1s,box-shadow .1s,border-color .1s}#pause #pres{color:#00e436}#pause #pmenu{color:#ff77a8}#pause button:hover,#pause button.sel{background:linear-gradient(90deg,var(--gold),#ffa300);color:#000;border-color:#fff1e8;box-shadow:6px 6px 0 #7e2553,0 0 26px rgba(255,236,39,.45);transform:translateX(.7rem)}#pause button:active{transform:translate(.9rem,2px);box-shadow:3px 3px 0 #7e2553}#pause button:focus-visible{outline:3px solid #fff1e8;outline-offset:3px}#cvwx{transition:transform .1s,background .1s,color .1s;box-shadow:5px 5px 0 #7e2553;letter-spacing:.1em}#cvwx:hover,#cvwx:focus-visible{background:linear-gradient(90deg,var(--gold,#ffec27),#ffa300);color:#000;border-color:#fff1e8;outline:none}#cvwx:active{transform:translate(2px,2px);box-shadow:2px 2px 0 #7e2553}@media (max-width:600px){#pause button:hover,#pause button.sel{transform:none}#pause button.sel::before{display:none}}";
 document.head.appendChild(st);
 ['pres','popt','pctl','pmenu'].forEach(function(id,i){var b=document.getElementById(id);if(b)b.addEventListener('mouseenter',function(){if(paused&&run&&!optFromPause&&pSel!==i){try{pauseSel(i);mmSnd('mv')}catch(e){}}})});
})();

function cvwRows(rbJump){return [['A / CROSS','Jump'],['B / CIRCLE','Dash'],['Y / TRIANGLE','Change Aiming Mode'],['X / SQUARE','Reload'],['LB / L1',rbJump?'Jump':'Ability'],['RB / R1','Utility'],['LT / L2','Dash'],['RT / R2','Shoot'],['LS / L3','Ability'],['RS / R3','Utility']]}
function cvwShow(){
 var c=document.getElementById('cvwc'),h='';
 [['D-PAD AIMING MODE',0,!!aimKeys],['RIGHT STICK AIMING MODE',1,!aimKeys]].forEach(function(m){
  h+='<div class="cvwp'+(m[2]?' on':'')+'"><h3>'+m[0]+'</h3>';
  cvwRows(m[1]).forEach(function(r){h+='<div class="cvwr"><b>'+r[0]+'</b><span>'+r[1]+'</span></div>'});
  h+='</div>'});
 c.innerHTML=h;
 document.getElementById('cvwn').innerHTML='LEFT STICK / D-PAD LEFT-RIGHT: MOVE<br>D-PAD AIMING: D-PAD OR LEFT STICK UP/DOWN AIMS<br>RIGHT STICK AIMING: RIGHT STICK AIMS (D-PAD UP/DOWN ALSO USE ABILITY/UTILITY)<br>THE GOLD BOX IS YOUR CURRENT MODE';
 document.getElementById('cvw').classList.remove('hide');CVW_ON=true;CVW_REL=false;CVW_HOLD=false;
 try{document.getElementById('cvwx').focus()}catch(e){}}
function cvwHide(){if(!CVW_ON)return;CVW_ON=false;CVW_HOLD=true;document.getElementById('cvw').classList.add('hide');try{mmSnd('back')}catch(e){}}

// audio data lives in inert <script type="text/plain"> blocks and is only read when a song is actually needed
function B64G(k){var e=document.getElementById('b64_'+k);return e?e.textContent:''}
var stageOn=false,stageDone=false,stageBoss=null,stageT=0,stageEnd=0,stageClk=0,run=false,best=0,keys={},mouse={sx:600,sy:200,used:false},aimKeys=false,aimReset=false,tt=0,WW=1200,GY=420,GH=40,WB=456,camMin=.667,CAM_MAX=1.1,cam={x:0,y:0,z:1},elast=-1,P,foes,bul,parts,kills,wave,toSpawn,spawnT,last,flash=0;
var NET={on:false,role:'',G:[],E:{},cos:[],me:0,q:[],seq:0,nid:0,dashT:0,seqSeen:-1,last:0,lastIn:'',lastInT:0,uiT:0,rt:0,ke:0,lastHp:100,bak:null,dirty:false,snap:false};
var plats=[],platMul=[];
function rollPlats(){platMul=[];for(var i=0;i<90;i++)platMul.push(1+Math.floor(Math.random()*3))}rollPlats();
// ===== STAGE 1: HARVEST RUN (farm side-scrolling level) =====
var STG_CHW=6400,STG_CH=4,STG_W=STG_CHW*STG_CH,STG_SECN=15,STG_SEG=STG_W/STG_SECN,STG_FLAG=STG_W-160,STG_BOSSX=STG_FLAG-200,STG_WAKE=540,STG_Z=Math.ceil(STG_W/1600),STG_MINIF=[];
var STG_PL0=[[520,330,126],[700,260,126],[1180,340,189],[1500,300,126],[1700,230,126],[2150,330,252],[2520,270,126],[2700,200,126],[3000,330,189],[3350,300,252],[3700,230,126],[3900,330,126],[4300,310,252],[4650,240,126],[4850,330,189],[5250,330,126],[5400,260,126],[5700,330,252]];
// [x, y (feet), gun, hp]
var STG_FOES0=[
 [820,420,0,60],[1050,420,0,60],[1320,420,0,60],[760,258,0,60],
 [1800,420,1,60],[1950,420,0,60],[2250,420,1,60],[2420,420,5,80],[2580,268,0,60],[2760,198,1,60],[3050,420,4,80],
 [3300,420,1,70],[3500,420,5,80],[3760,228,6,50],[3980,420,4,90],[4200,420,1,70],[4380,308,5,80],[4700,238,1,70],[4600,420,9,80],
 [4950,420,5,90],[5100,420,1,90],[5300,420,4,100],[5450,258,6,60],[5600,420,9,90],[5780,328,3,90],[5880,420,1,100]];
// scenery [type, x, scale/dir]
var STG_PROPS0=[['barn',640,1],['mill',1160,1],['cow',1420,1],['scare',1300,1],['bale',1250,1],['corn',1750,300],['tractor',2020,1],['cow',2330,-1],['barn',2900,1],['bale',2480,1],['scare',3350,1],['cow',3080,1],['corn',3280,340],['bale',3620,1],['tractor',4020,-1],['barn',4420,1],['cow',4850,-1],['bale',4780,1],['mill',5240,1],['scare',5400,1],['cow',5560,1],['barn',5980,1.35],['bale',5650,1]];

// ---- the stage is 25,600px wide, split into 15 equal sections. It is the original 6,400px farm run as 4 chapters
// (every other one mirrored). Later chapters have extra gunmen with more HP and shuffled weapons.
var STG_PL=[],STG_FOES=[],STG_PROPS=[],STG_MINI=[],stageLvl=0;
var STG2={
 PL0:[[400,330,126],[526,255,126],[652,330,126],[1000,340,126],[1150,270,126],[1300,200,126],[1500,270,189],[1700,340,126],[1900,330,252],[2050,250,126],[2400,330,126],[2560,250,126],[2720,330,126],[3000,340,189],[3250,270,189],[3500,200,126],[3800,330,126],[3950,250,126],[4350,330,252],[4700,250,126],[4900,330,126],[5200,330,189],[5420,250,126],[5600,330,126],[5850,330,252]],
 // [x, y (feet), gun, hp]
 FOES0:[[800,420,1,70],[1000,420,0,70],[1250,420,4,80],[440,328,0,70],[570,253,1,70],[1180,268,5,80],[1340,198,6,60],[1600,268,4,80],[1750,420,2,80],[1980,420,1,80],[2100,248,5,80],[2300,420,4,90],[2440,328,0,70],[2600,248,6,60],[2750,328,1,80],[2900,420,9,90],[3060,338,4,90],[3330,268,5,90],[3550,198,6,70],[3700,420,2,90],[3880,420,1,90],[3840,328,5,90],[4000,248,4,90],[4400,328,9,100],[4750,248,6,70],[4950,328,1,90],[5150,420,4,100],[5260,328,5,100],[5470,248,6,70],[5650,328,1,100],[5900,328,9,110],[6000,420,2,110],[6100,420,1,110]],
 PROPS0:[['cactus',600,1],['arch',900,1],['wagon',1150,1],['dead',1400,1],['wanted',1650,1],['cactus',1850,1.3],['tumble',2000,1],['barrels',2300,1],['arch',2650,1.2],['cactus',2900,1],['dead',3150,1],['wagon',3400,1],['wanted',3650,1],['cactus',3850,1.2],['arch',4150,1],['barrels',4500,1],['tumble',4700,1],['cactus',4950,1],['dead',5300,1],['wagon',5600,1],['cactus',5800,1.3],['arch',6050,1]],
 TW:[2,4,5,9,1,6,4,9],SW:{0:4,1:2,2:9,4:5,5:1,6:6,9:9},HM:[1.1,1.25,1.4,1.6],bossProp:'saloon'};
var STG3={
 PL0:[[420,330,126],[600,260,126],[780,330,126],[1100,340,189],[1330,270,126],[1510,200,126],[1700,270,126],[1880,340,189],[2200,330,252],[2520,255,126],[2700,180,126],[2880,255,126],[3100,335,189],[3400,270,126],[3580,200,126],[3800,330,252],[4150,330,126],[4330,255,126],[4510,330,126],[4800,340,189],[5030,265,126],[5210,195,126],[5420,265,126],[5600,335,252],[5900,330,189]],
 // [x, y (feet), gun, hp]
 FOES0:[[470,328,0,75],[650,258,1,75],[760,420,1,75],[980,420,5,75],[1250,420,12,85],[1380,268,5,80],[1560,198,6,65],[1620,420,4,85],[1780,420,1,85],[2050,420,12,90],[2330,328,12,90],[2350,420,10,90],[2650,420,5,90],[2750,178,13,70],[3000,420,4,95],[3190,333,4,95],[3250,420,12,95],[3630,198,6,75],[3700,420,13,100],[3920,328,12,100],[3950,420,10,100],[4220,420,1,100],[4380,253,5,100],[4600,420,12,105],[4950,420,5,105],[5260,193,13,80],[5330,420,13,110],[5500,420,4,110],[5700,333,10,110],[5780,420,10,115],[5980,328,9,115],[6000,420,12,115],[6100,420,5,115]],
 PROPS0:[['lamp',560,1],['vent',820,1],['nsign',1050,1],['drum',1350,1],['ant',1600,1],['bill',1900,1.2],['lamp',2150,1],['vent',2420,1],['nsign',2650,1.1],['drum',2950,1],['ant',3200,1.2],['bill',3500,1],['lamp',3750,1],['vent',4050,1],['nsign',4350,1],['drum',4600,1],['ant',4900,1],['bill',5150,1.1],['lamp',5450,1],['vent',5700,1],['nsign',5900,1.2],['ant',6150,1]],
 TW:[12,5,10,9,13,1,12,4],SW:{0:12,1:10,4:9,5:13,6:13,9:13,10:10,12:12,13:13},HM:[1.2,1.35,1.55,1.8],bossProp:'hq'};
var STG4={
 PL0:[[400,335,126],[580,265,126],[760,335,126],[1080,340,189],[1310,270,126],[1490,200,126],[1670,270,126],[1850,340,189],[2180,330,252],[2500,260,126],[2680,190,126],[2860,260,126],[3100,335,189],[3380,270,126],[3560,200,126],[3780,330,252],[4120,330,126],[4310,260,126],[4500,330,126],[4780,340,189],[5010,265,126],[5200,195,126],[5410,265,126],[5600,335,252],[5920,330,189]],
 // [x, y (feet), gun, hp]
 FOES0:[[450,333,0,85],[640,263,1,85],[700,420,1,85],[900,420,0,85],[1000,420,5,90],[1150,338,5,90],[1200,420,12,90],[1370,268,12,90],[1540,198,6,70],[1600,420,4,90],[1760,420,1,90],[1930,338,12,95],[2050,420,12,95],[2260,328,13,100],[2350,420,10,95],[2450,420,5,95],[2560,258,9,95],[2620,420,13,100],[2740,188,6,75],[2980,420,4,100],[3170,333,5,100],[3250,420,12,100],[3440,268,12,100],[3610,198,13,80],[3700,420,13,105],[3880,328,12,105],[3950,420,10,105],[4200,420,1,105],[4370,258,9,105],[4600,420,12,110],[4700,420,5,110],[4860,338,5,110],[4950,420,13,115],[5070,263,12,110],[5250,193,13,85],[5300,420,10,115],[5520,420,4,115],[5700,333,10,115],[5800,420,13,120],[5990,328,13,120],[6000,420,12,120],[6100,420,5,125]],
 PROPS0:[['hedge',560,1],['torch',800,1],['statue',1050,1],['rbanner',1300,1],['fount',1600,1],['hedge',1850,1.2],['torch',2100,1],['rtower',2400,1],['rbanner',2650,1],['statue',2950,1],['chest',3200,1],['hedge',3450,1],['torch',3700,1],['fount',4000,1],['rbanner',4300,1],['statue',4550,1],['hedge',4800,1.2],['rtower',5100,1],['torch',5350,1],['rbanner',5650,1],['chest',5900,1],['statue',6150,1]],
 TW:[1,12,5,10,9,13,0,4],SW:{0:1,1:10,4:9,5:13,6:6,9:5,10:12,12:12,13:13},HM:[1.3,1.5,1.75,2.0],bossProp:'keep'};

// ===== STAGE 6: ROOFTOP RUSH (sunset rooftops with bottomless gaps: fall in and you are dead) =====
var STG6={PL0:STG4.PL0,FOES0:STG4.FOES0.map(function(d){return [d[0],d[1],d[2],Math.round(d[3]*1.1)]}),
 PROPS0:[['vent',620,1],['ant',880,1],['drum',1200,1],['lamp',1480,1],['bill',1750,1.1],['vent',2050,1],['nsign',2400,1],['ant',2700,1.1],['drum',3050,1],['lamp',3300,1],['bill',3650,1],['vent',3950,1],['ant',4250,1],['drum',4550,1],['nsign',4850,1.1],['lamp',5150,1],['vent',5450,1],['bill',5750,1],['ant',6050,1.1]],
 TW:STG4.TW,SW:STG4.SW,HM:[1.4,1.6,1.85,2.1],bossProp:'ant'};
// the gaps: kept away from the start, every section barrier, every medkit and the boss arena. Short enough to jump.
var ST6_G=null;
function st6Gaps(){if(ST6_G)return ST6_G;var G=[],ws=[110,125,100,135,115,120,105,130],wi=0,keep=[],i;
 for(i=1;i<STG_SECN;i++)keep.push(i*STG_SEG);
 for(i=1;i*2000<STG_FLAG-200;i++)keep.push(i*2000);
 keep.sort(function(a,b){return a-b});
 var cur=760,end=STG_FLAG-600,wins=[];
 keep.forEach(function(k){if(k-270>cur)wins.push([cur,k-270]);cur=Math.max(cur,k+270)});
 if(end>cur)wins.push([cur,end]);
 wins.forEach(function(w){var ww=w[1]-w[0],gw=ws[wi++%ws.length],n=Math.floor((ww-120)/(gw+300));
  if(n<1)return;var sp=(ww-n*gw)/(n+1);
  for(var k=0;k<n;k++)G.push([Math.round(w[0]+sp*(k+1)+gw*k),gw])});
 ST6_G=G;return G}
// move gunmen and scenery that would sit over a gap onto solid roof
function st6Fix(){var G=st6Gaps();function nudge(px,m,off){for(var q=0;q<G.length;q++){var g=G[q];if(px>g[0]-m&&px<g[0]+g[1]+m)return (px-g[0]<g[1]/2)?g[0]-off:g[0]+g[1]+off}return px}
 STG_FOES.forEach(function(d){if(d[1]===420)d[0]=nudge(d[0],40,70)});
 STG_PROPS.forEach(function(q){if(q[0]!=='corn')q[1]=nudge(q[1],60,90)})}
function rooftopStagePlat(p,i){var hw=W/cam.z/2+220;if(p.x>cam.x+hw||p.x+p.w<cam.x-hw)return;sprawlPlat(p,i)}
// the sunset skyline, with the sun and plane following the camera and the gaps drawn as dark chasms
function rooftopBack(){var w0=WW;WW=Math.round((cam.x+W/cam.z*.18)/.62);try{sprawlBack()}finally{WW=w0}}
function stageHat5(f){if(f.dead||f.hp<=0)return;var hx=f.x,hy=f.y-45;
 if(f.boss){x.fillStyle='#14082e';x.fillRect(hx-17,hy-3,34,5);x.fillRect(hx-10,hy-20,20,18);x.fillStyle='#ffd27a';x.fillRect(hx-10,hy-9,20,3);x.fillStyle='#ff7a59';x.fillRect(hx-10,hy-20,20,2)}
 else{x.fillStyle='#ffa300';x.fillRect(hx-9,hy-4,18,5);x.fillRect(hx-6,hy-9,12,6);x.fillStyle='#ffec27';x.fillRect(hx-9,hy,18,2)}}
function rooftopThumb(cv){var c=cv.getContext('2d'),i;c.imageSmoothingEnabled=false;
 var sk=['#1c0b3f','#5a2380','#c4457a','#ffb36b'];for(i=0;i<4;i++){c.fillStyle=sk[i];c.fillRect(0,i*14,120,14)}
 c.fillStyle='#ffd27a';c.beginPath();c.arc(84,32,13,0,6.3);c.fill();c.fillStyle='#ffe9b0';c.beginPath();c.arc(82,30,9,0,6.3);c.fill();
 c.fillStyle='#3d1a5c';[[0,26],[12,36],[26,30],[40,42],[54,28],[68,38],[82,30],[96,40],[108,32]].forEach(function(b){c.fillRect(b[0],56-b[1],13,b[1]+12)});
 c.fillStyle='#0a0414';c.fillRect(48,52,24,16);c.fillStyle='#ff5a78';c.fillRect(48,63,24,2);c.fillStyle='#ff8c64';c.fillRect(48,65,24,3);
 c.fillStyle='#1a0e2c';c.fillRect(0,52,48,16);c.fillRect(72,52,48,16);c.fillStyle='#ff7a59';c.fillRect(0,52,48,2);c.fillRect(72,52,48,2);
 c.fillStyle='#ffd27a';for(i=4;i<44;i+=10)c.fillRect(i,58,5,2);for(i=76;i<116;i+=10)c.fillRect(i,58,5,2);
 c.fillStyle='#29adff';c.fillRect(58,36,4,4);c.fillRect(59,40,2,7);c.fillRect(56,41,3,1);c.fillRect(61,41,3,1);c.fillRect(57,47,2,3);c.fillRect(61,46,2,4)}
// ===== STAGE 7: UNICORN MEADOW (pink candy hills, rainbows and unicorns, the Princess at Sparkle Castle) =====
var STG7={PL0:STG4.PL0,FOES0:STG4.FOES0.map(function(d){return [d[0],d[1],d[2],Math.round(d[3]*.9)]}),
 PROPS0:[['cherry',560,1],['unic',820,1],['lolly',1060,1],['rainbow',1320,1],['flowers',1600,1],['cherry',1850,1.2],['cupcake',2100,1],['unic',2380,1],['balloons',2650,1],['lolly',2900,1.2],['rainbow',3200,1.2],['flowers',3450,1],['cherry',3700,1],['unic',3980,1],['cupcake',4250,1],['balloons',4550,1],['lolly',4800,1],['rainbow',5100,1],['cherry',5380,1.2],['unic',5650,1],['flowers',5900,1],['cupcake',6150,1]],
 TW:STG4.TW,SW:STG4.SW,HM:[1.2,1.35,1.55,1.8],bossProp:'pcastle'};
var UNI_RB=['#ff4d6d','#ff9f43','#ffe14d','#6be585','#4dc3ff','#b86bff'],UNI_SP=['#ffe14d','#7de3ff','#b8f5a0','#ffffff','#c79bff'];
function uHeart(cx,cy,s,col){x.fillStyle=col;[[0,1,0,1,0],[1,1,1,1,1],[0,1,1,1,0],[0,0,1,0,0]].forEach(function(r,ry){r.forEach(function(v,rx){if(v)x.fillRect(cx+(rx-2)*s,cy+ry*s,s,s)})})}
function uSpark(cx,cy,s,col){x.fillStyle=col;x.fillRect(cx-s,cy,s*3,s);x.fillRect(cx,cy-s,s,s*3)}
// ---- sky: lavender to pink, a big rainbow, fluffy clouds, a pastel castle on lilac hills, mint and pink meadows
var uniStBgC=null;
function unicornStageBgUrl(){if(uniStBgC)return uniStBgC;var c=document.createElement('canvas');c.width=512;c.height=260;var g=c.getContext('2d'),i,xx;
 function R(col,a,b,w,h){g.fillStyle=col;g.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h))}
 var sk=['#b49cff','#c3a4ff','#d3abfb','#e3b1f6','#f3b7ef','#ffbde9','#ffc8ec','#ffd4f0'];for(i=0;i<sk.length;i++)R(sk[i],0,i*26,512,26);
 for(i=0;i<30;i++){var sx=(i*97+23)%512,sy=(i*47+9)%130;R('#ffffff',sx,sy,2,2);if(i%3===0){R('#ffffff',sx-2,sy,6,2);R('#ffffff',sx,sy-2,2,6)}}
 g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.arc(420,62,38,0,6.3);g.fill();g.fillStyle='#fff6c8';g.beginPath();g.arc(420,62,25,0,6.3);g.fill();g.fillStyle='#ffe98a';g.beginPath();g.arc(420,62,18,0,6.3);g.fill();
 g.lineWidth=7;UNI_RB.forEach(function(col,k){g.globalAlpha=.55;g.strokeStyle=col;g.beginPath();g.arc(200,236,176-k*7,Math.PI,0);g.stroke()});g.globalAlpha=1;
 function cloud(cx,cy,s){[[0,0,14],[16,-6,18],[34,0,14],[-14,4,10],[46,5,9]].forEach(function(q){g.fillStyle='#ffffff';g.beginPath();g.arc(cx+q[0]*s,cy+q[1]*s,q[2]*s,0,6.3);g.fill()});g.fillStyle='rgba(255,170,220,.35)';g.fillRect(cx-22*s,cy+9*s,78*s,5*s)}
 cloud(62,42,1);cloud(256,26,1.2);cloud(336,92,.9);cloud(468,52,1);cloud(132,100,.8);cloud(26,212,1.1);cloud(354,212,1.1);
 for(xx=0;xx<512;xx++){var h1=178+Math.round(Math.sin(xx/512*Math.PI*4)*10+Math.sin(xx/512*Math.PI*10)*4);R('#d9a8ff',xx,h1,1,260-h1)}
 function castle(cx,by,s){R('#f6b3df',cx-18*s,by-30*s,36*s,30*s);R('#f6b3df',cx-27*s,by-46*s,11*s,46*s);R('#f6b3df',cx+16*s,by-46*s,11*s,46*s);R('#f6b3df',cx-7*s,by-56*s,14*s,56*s);
  [[cx-27*s,cx-16*s,by-46*s,by-62*s],[cx+16*s,cx+27*s,by-46*s,by-62*s],[cx-7*s,cx+7*s,by-56*s,by-76*s]].forEach(function(t){g.fillStyle='#ff7fc4';g.beginPath();g.moveTo(t[0]-2*s,t[2]);g.lineTo((t[0]+t[1])/2,t[3]);g.lineTo(t[1]+2*s,t[2]);g.closePath();g.fill()});
  R('#ffe14d',cx-1*s,by-86*s,2*s,10*s);R('#ff5fa8',cx+1*s,by-86*s,7*s,4*s);R('#c98fc0',cx-3*s,by-14*s,6*s,14*s)}
 castle(92,184,1.2);castle(392,184,1);
 for(xx=0;xx<512;xx++){var h2=208+Math.round(Math.sin(xx/512*Math.PI*6+1)*6+Math.sin(xx/512*Math.PI*14)*2);R('#a9eed0',xx,h2,1,260-h2)}
 for(xx=8;xx<512;xx+=64){var tx=xx+((xx*5)%13);R('#8a5a44',tx-2,214,4,14);[[0,-2,10],[-9,4,7],[9,4,7]].forEach(function(q){g.fillStyle='#ff9ed2';g.beginPath();g.arc(tx+q[0],212+q[1],q[2],0,6.3);g.fill()});R('#ffc7e4',tx-4,206,4,3)}
 for(xx=0;xx<512;xx++){var h3=232+Math.round(Math.sin(xx/512*Math.PI*4+2)*5+Math.sin(xx/512*Math.PI*12)*2);R('#ffa6d8',xx,h3,1,260-h3);R('#ffc4e6',xx,h3,1,3)}
 R('#ff8fcf',0,250,512,10);
 for(xx=0;xx<512;xx+=14){R(UNI_SP[(xx/14|0)%5],xx,238+((xx*7)%11),3,3)}
 uniStBgC=c.toDataURL();return uniStBgC}
function unicornStageBg(){var b=$('bg');b.style.backgroundColor='#ffbde9';b.style.backgroundImage='url('+unicornStageBgUrl()+')'}
// ---- platforms: frosted pink ground with sprinkles and flowers, candy-stripe ledges with hanging hearts
function unicornStagePlat(p,i){
 if(i&&(p.x>cam.x+W/cam.z/2+150||p.x+p.w<cam.x-W/cam.z/2-150))return;
 if(i===0){var x0=Math.max(0,Math.floor((cam.x-470)/24)*24),x1=Math.min(p.w,cam.x+470),bx,by,q;
  x.fillStyle='#e864ae';x.fillRect(x0,p.y,x1-x0,GH+24);x.fillStyle='#d44f9a';
  for(by=p.y+12;by<p.y+GH+24;by+=14){for(bx=x0+((((by-p.y)/14)|0)%2?0:12);bx<x1;bx+=48)x.fillRect(bx,by,22,1)}
  for(bx=x0;bx<x1;bx+=24){q=(bx/24)|0;x.fillStyle=UNI_SP[q%5];x.fillRect(bx+6+(q*7)%11,p.y+14+(q*5)%30,4,2);x.fillStyle=UNI_SP[(q+2)%5];x.fillRect(bx+14,p.y+30+(q*3)%20,2,4)}
  x.fillStyle='#ffd1ea';x.fillRect(x0,p.y,x1-x0,6);x.fillStyle='#ffffff';x.fillRect(x0,p.y,x1-x0,2);
  for(bx=x0;bx<x1;bx+=24){q=(bx/24)|0;x.fillStyle='#ffd1ea';x.fillRect(bx+3,p.y+6,7,3+(q*5)%7);x.fillRect(bx+14,p.y+6,5,2+(q*3)%5);
   if(q%4===1){x.fillStyle='#5fcf7a';x.fillRect(bx+8,p.y-7,2,7);x.fillStyle=UNI_SP[(q+1)%5];x.fillRect(bx+5,p.y-9,8,3);x.fillRect(bx+8,p.y-12,2,9);x.fillStyle='#fff3a0';x.fillRect(bx+8,p.y-9,2,3)}}
  return}
 x.fillStyle='rgba(0,0,0,.14)';x.fillRect(p.x+4,p.y+12,p.w-8,3);
 x.fillStyle='#ff6fb5';x.fillRect(p.x,p.y,p.w,10);x.fillStyle='#ff93c9';x.fillRect(p.x,p.y,p.w,7);x.fillStyle='#ffd6ee';x.fillRect(p.x,p.y,p.w,4);x.fillStyle='#ffffff';x.fillRect(p.x,p.y,p.w,1);
 x.fillStyle='#ffffff';for(var sx=p.x+6;sx<p.x+p.w-8;sx+=14){x.fillRect(sx,p.y+5,5,2);x.fillRect(sx+3,p.y+7,5,2)}
 x.fillStyle='#d44f9a';x.fillRect(p.x,p.y,3,10);x.fillRect(p.x+p.w-3,p.y,3,10);
 var tw=Math.floor(performance.now()/300),k=0;
 for(var dx=p.x+12;dx<p.x+p.w-10;dx+=22,k++){if(k%2===0)uHeart(dx,p.y+11,2,'#ff5fa8');else if((tw+k)%2===0)uSpark(dx,p.y+14,2,'#fff3a0')}}
// ---- scenery
function sc_unic(s){var dir=s<0?-1:1,i,t=performance.now()/400;x.save();x.scale(dir,1);
 for(i=0;i<5;i++){x.fillStyle=UNI_RB[i];x.fillRect(-36-i-Math.round(Math.sin(t+i)*2),-38+i*6,12,6)}
 x.fillStyle='#fff6fb';x.fillRect(-26,-40,46,22);x.fillStyle='#ffd9ec';x.fillRect(-26,-22,46,4);
 [-24,-14,8,16].forEach(function(lx){x.fillStyle='#fff6fb';x.fillRect(lx,-20,7,20);x.fillStyle='#ff8fcf';x.fillRect(lx,-4,7,4)});
 x.fillStyle='#fff6fb';x.fillRect(14,-62,14,26);x.fillRect(20,-68,24,18);x.fillRect(38,-62,10,12);
 x.fillRect(22,-74,5,7);x.fillStyle='#ffb3dc';x.fillRect(23,-72,3,4);
 x.fillStyle='#3b1d4f';x.fillRect(33,-64,3,3);x.fillStyle='#ffffff';x.fillRect(33,-64,1,1);x.fillStyle='#ff8fcf';x.fillRect(44,-56,2,2);x.fillRect(30,-58,4,2);
 x.fillStyle='#ffd23f';x.beginPath();x.moveTo(30,-67);x.lineTo(35,-94);x.lineTo(40,-67);x.closePath();x.fill();x.fillStyle='#fff1a8';x.fillRect(32,-76,5,2);x.fillRect(33,-83,3,2);
 for(i=0;i<6;i++){x.fillStyle=UNI_RB[i%5];x.fillRect(10-(i%2)*3,-68+i*6,8,6)}
 uHeart(-6,-36,2,'#ff8fcf');
 x.restore()}
function sc_rainbow(s){x.save();x.scale(s,s);x.lineWidth=5;UNI_RB.forEach(function(col,k){x.strokeStyle=col;x.beginPath();x.arc(0,0,70-k*5,Math.PI,0);x.stroke()});
 [[-68,0],[68,0]].forEach(function(q){x.fillStyle='#ffffff';[[0,-4,12],[12,-2,9],[-12,-2,9]].forEach(function(c){x.beginPath();x.arc(q[0]+c[0],q[1]+c[1],c[2],0,6.3);x.fill()})});x.restore()}
function sc_cherry(s){x.save();x.scale(s,s);x.fillStyle='#8a5a44';x.fillRect(-5,-52,10,52);x.fillRect(-12,-44,8,3);x.fillRect(4,-38,10,3);
 [[0,-72,26,'#ff9ed2'],[-22,-58,18,'#ff9ed2'],[22,-58,18,'#ff9ed2'],[-10,-90,16,'#ff9ed2'],[12,-88,16,'#ff9ed2']].forEach(function(q){x.fillStyle=q[3];x.beginPath();x.arc(q[0],q[1],q[2],0,6.3);x.fill()});
 x.fillStyle='#ffc7e4';x.beginPath();x.arc(-6,-80,9,0,6.3);x.fill();x.beginPath();x.arc(14,-66,7,0,6.3);x.fill();
 uHeart(-14,-62,2,'#ff5fa8');uHeart(10,-78,2,'#ff5fa8');uHeart(0,-96,2,'#ff5fa8');uHeart(22,-58,2,'#ffffff');
 var t=performance.now()/600;x.fillStyle='#ffc7e4';for(var k=0;k<4;k++){var py=((t*9+k*14)%40);x.fillRect(-26+k*18+Math.round(Math.sin(t+k)*3),-34+py,3,2)}x.restore()}
function sc_lolly(s){x.save();x.scale(s,s);x.fillStyle='#ffffff';x.fillRect(-2,-52,4,52);x.fillStyle='#ffd1ea';x.fillRect(-2,-52,1,52);
 x.fillStyle='#ff5fb2';x.beginPath();x.arc(0,-66,17,0,6.3);x.fill();x.strokeStyle='#ffffff';x.lineWidth=3;x.beginPath();x.arc(0,-66,5,0,6.3);x.stroke();x.beginPath();x.arc(0,-66,11,.5,5.8);x.stroke();
 x.fillStyle='#ffffff';x.fillRect(-9,-79,3,3);uHeart(-4,-52,1,'#ff5fb2');x.fillStyle='#ff93c9';x.fillRect(-14,-46,28,3);x.restore()}
function sc_cupcake(){x.fillStyle='#7de3ff';x.beginPath();x.moveTo(-16,-22);x.lineTo(16,-22);x.lineTo(12,0);x.lineTo(-12,0);x.closePath();x.fill();
 x.fillStyle='#4dc3ff';for(var k=-10;k<=10;k+=6)x.fillRect(k,-22,2,22);
 x.fillStyle='#ffb3dc';x.beginPath();x.arc(0,-26,18,Math.PI,0);x.fill();x.fillStyle='#ff8fcf';x.beginPath();x.arc(0,-34,13,Math.PI,0);x.fill();x.fillStyle='#ff5fb2';x.beginPath();x.arc(0,-41,8,Math.PI,0);x.fill();
 x.fillStyle='#ff3d5a';x.beginPath();x.arc(0,-50,4,0,6.3);x.fill();x.fillStyle='#ffffff';x.fillRect(-12,-32,2,2);x.fillRect(6,-38,2,2);x.fillStyle='#ffe14d';x.fillRect(-4,-30,2,2);x.fillRect(10,-30,2,2)}
function sc_flowers(){[[-22,18,'#ff5fb2'],[0,28,'#ffe14d'],[22,20,'#c79bff'],[10,14,'#ffffff']].forEach(function(f,k){x.fillStyle='#5fcf7a';x.fillRect(f[0]-1,-f[1],2,f[1]);x.fillRect(f[0]+1,-f[1]*.5,5,2);
  x.fillStyle=f[2];x.beginPath();x.arc(f[0]-5,-f[1],4,0,6.3);x.fill();x.beginPath();x.arc(f[0]+5,-f[1],4,0,6.3);x.fill();x.beginPath();x.arc(f[0],-f[1]-5,4,0,6.3);x.fill();x.beginPath();x.arc(f[0],-f[1]+5,4,0,6.3);x.fill();
  x.fillStyle='#fff3a0';x.beginPath();x.arc(f[0],-f[1],3,0,6.3);x.fill()})}
function sc_balloons(){var t=performance.now()/700;[['#ff5fb2',-14,-70],['#b86bff',2,-84],['#4dc3ff',16,-68],['#ffe14d',6,-60]].forEach(function(b,k){var sw=Math.round(Math.sin(t+k)*3);
  x.strokeStyle='#ffffff';x.lineWidth=1;x.beginPath();x.moveTo(0,0);x.lineTo(b[1]+sw,b[2]+11);x.stroke();
  x.fillStyle=b[0];x.beginPath();x.arc(b[1]+sw,b[2],10,0,6.3);x.fill();x.fillStyle='rgba(255,255,255,.55)';x.fillRect(b[1]+sw-5,b[2]-6,3,3);x.fillStyle=b[0];x.fillRect(b[1]+sw-2,b[2]+9,4,3)});
 x.fillStyle='#ff93c9';x.fillRect(-4,-3,8,3)}
function sc_pcastle(s){x.save();x.scale(s,s);
 x.fillStyle='#ffd1ea';x.fillRect(-100,-90,200,90);x.fillStyle='#f3a6cf';for(var ly=-80;ly<0;ly+=12)x.fillRect(-100,ly,200,1);for(var lx=-90;lx<100;lx+=24){x.fillRect(lx,-78,1,12);x.fillRect(lx+12,-54,1,12)}
 x.fillStyle='#ffd1ea';x.fillRect(-124,-134,36,134);x.fillRect(88,-134,36,134);x.fillRect(-26,-176,52,176);
 x.fillStyle='#f3a6cf';x.fillRect(-124,-134,3,134);x.fillRect(121,-134,3,134);x.fillRect(-26,-176,3,176);x.fillRect(23,-176,3,176);
 [[-130,-88,-134,-170,'#ff5fb2'],[82,130,-134,-170,'#ff5fb2'],[-32,32,-176,-232,'#b86bff']].forEach(function(t){x.fillStyle=t[4];x.beginPath();x.moveTo(t[0],t[2]);x.lineTo((t[0]+t[1])/2,t[3]);x.lineTo(t[1],t[2]);x.closePath();x.fill()});
 x.fillStyle='#ffd23f';x.fillRect(-1,-248,3,18);x.fillRect(-107,-186,3,18);x.fillRect(105,-186,3,18);
 var wv=Math.round(Math.sin(performance.now()/220)*2);x.fillStyle='#ff5fa8';x.fillRect(2,-248,14+wv,8);x.fillRect(-104,-186,12+wv,6);x.fillRect(108,-186,12+wv,6);
 x.fillStyle='#8a4f9e';x.fillRect(-14,-50,28,50);x.beginPath();x.arc(0,-50,14,Math.PI,0);x.fill();x.fillStyle='#ffd23f';x.fillRect(8,-26,3,4);
 x.fillStyle='#ffffff';x.fillRect(-52,-96,104,14);x.fillStyle='#ff5fb2';x.fillRect(-52,-96,104,2);x.fillRect(-52,-84,104,2);
 x.textAlign='center';x.font="bold 7px 'Press Start 2P',monospace";x.fillStyle='#d44f9a';x.fillText('SPARKLE CASTLE',0,-86);
 uHeart(-110,-110,3,'#ff5fa8');uHeart(98,-110,3,'#ff5fa8');uHeart(-6,-150,3,'#ff5fa8');uHeart(-114,-60,3,'#ff93c9');uHeart(102,-60,3,'#ff93c9');
 var tw=Math.floor(performance.now()/260);[[-70,-130],[70,-130],[-60,-200],[60,-210],[-30,-250],[30,-246]].forEach(function(q,k){if((tw+k)%3!==0)uSpark(q[0],q[1],2,'#fff3a0')});
 x.restore()}
// a pink bow or a golden unicorn horn on the gunmen, a jeweled crown for the Princess
function stageHat6(f){if(f.dead||f.hp<=0)return;var hx=f.x,hy=f.y-45;
 if(f.boss){x.fillStyle='#ffd23f';x.fillRect(hx-15,hy-5,30,6);x.fillRect(hx-15,hy-15,5,11);x.fillRect(hx-3,hy-21,6,17);x.fillRect(hx+10,hy-15,5,11);
  x.fillStyle='#ff3d8f';x.fillRect(hx-2,hy-4,4,4);x.fillStyle='#7de3ff';x.fillRect(hx-12,hy-4,3,3);x.fillRect(hx+9,hy-4,3,3);x.fillStyle='#ffffff';x.fillRect(hx-14,hy-14,2,2);x.fillRect(hx-2,hy-20,2,2);x.fillRect(hx+11,hy-14,2,2)}
 else{if(f.uh===undefined)f.uh=Math.random()<.5?1:0;
  if(f.uh){x.fillStyle='#ffd23f';x.beginPath();x.moveTo(hx-3,hy+1);x.lineTo(hx,hy-14);x.lineTo(hx+3,hy+1);x.closePath();x.fill();x.fillStyle='#fff1a8';x.fillRect(hx-2,hy-4,4,1);x.fillRect(hx-1,hy-8,2,1);x.fillStyle='#ff8fcf';x.fillRect(hx-6,hy,12,3)}
  else{x.fillStyle='#ff4fa6';x.beginPath();x.moveTo(hx,hy-2);x.lineTo(hx-11,hy-9);x.lineTo(hx-11,hy+3);x.closePath();x.fill();x.beginPath();x.moveTo(hx,hy-2);x.lineTo(hx+11,hy-9);x.lineTo(hx+11,hy+3);x.closePath();x.fill();
   x.fillStyle='#ff93c9';x.fillRect(hx-2,hy-5,4,6);x.fillStyle='#ffffff';x.fillRect(hx-8,hy-5,2,2);x.fillRect(hx+6,hy-5,2,2)}}}
function unicornThumb(cv){var c=cv.getContext('2d'),i;c.imageSmoothingEnabled=false;
 var sk=['#b49cff','#d8a6f8','#ffb6e6','#ffd1ee'];for(i=0;i<4;i++){c.fillStyle=sk[i];c.fillRect(0,i*14,120,14)}
 c.fillStyle='#ffffff';for(i=0;i<12;i++)c.fillRect((i*37+5)%120,(i*17)%22,1,1);
 c.fillStyle='#fff6c8';c.beginPath();c.arc(104,12,6,0,6.3);c.fill();
 UNI_RB.forEach(function(col,k){c.strokeStyle=col;c.lineWidth=2.5;c.beginPath();c.arc(60,60,46-k*3,Math.PI,0);c.stroke()});
 c.fillStyle='#ffffff';[[16,18,7],[23,16,5],[96,14,7],[103,17,5],[10,50,7],[110,50,7],[18,52,6],[102,52,6]].forEach(function(q){c.beginPath();c.arc(q[0],q[1],q[2],0,6.3);c.fill()});
 c.fillStyle='#e0a8ff';c.beginPath();c.arc(18,76,34,Math.PI,0);c.fill();c.fillStyle='#b8f0d4';c.beginPath();c.arc(104,78,38,Math.PI,0);c.fill();
 c.fillStyle='#ffd1ea';c.fillRect(46,38,28,22);c.fillRect(41,32,8,28);c.fillRect(71,32,8,28);c.fillRect(55,24,10,36);
 c.fillStyle='#ff5fb2';[[40,50,32],[70,80,32]].forEach(function(t){c.beginPath();c.moveTo(t[0],t[2]);c.lineTo((t[0]+t[1])/2,t[2]-9);c.lineTo(t[1],t[2]);c.closePath();c.fill()});
 c.fillStyle='#b86bff';c.beginPath();c.moveTo(54,24);c.lineTo(60,12);c.lineTo(66,24);c.closePath();c.fill();c.fillStyle='#ffd23f';c.fillRect(60,6,1,7);c.fillStyle='#ff5fa8';c.fillRect(61,6,4,3);
 c.fillStyle='#8a4f9e';c.fillRect(57,50,6,10);c.fillStyle='#ffffff';c.fillRect(50,42,3,3);c.fillRect(67,42,3,3);
 c.fillStyle='#ff9ad0';c.fillRect(0,59,120,9);c.fillStyle='#ffd1ea';c.fillRect(0,59,120,2);
 c.fillStyle='#fff6fb';c.fillRect(6,50,13,6);c.fillRect(7,56,2,5);c.fillRect(10,56,2,5);c.fillRect(15,56,2,5);c.fillRect(17,44,4,8);c.fillRect(17,42,7,5);
 c.fillStyle='#ffd23f';c.fillRect(21,37,1,6);c.fillRect(20,39,2,3);c.fillStyle='#ff5fb2';c.fillRect(14,44,3,6);c.fillStyle='#4dc3ff';c.fillRect(13,48,3,3);
 c.fillStyle='#ff5fa8';[[34,56],[86,54],[96,58],[28,62]].forEach(function(h){c.fillRect(h[0],h[1],3,2);c.fillRect(h[0]+1,h[1]+2,1,1)})}
function stageBuild(l){
 var D=l===6?STG7:l===5?STG6:l===4?STG5:l===3?STG4:l===2?STG3:l?STG2:{PL0:STG_PL0,FOES0:STG_FOES0,PROPS0:STG_PROPS0,TW:[1,0,5,4,3,1,6,5],SW:{0:5,1:0,3:1,4:3,5:4,6:6,9:9},HM:[1,1.15,1.3,1.45],bossProp:'barn'};
 STG_PL=[];STG_FOES=[];STG_PROPS=[];STG_MINI=[];
 var TW=D.TW,tw=0,SW=D.SW,HM=D.HM;
 for(var k=0;k<STG_CH;k++){
  var o=k*STG_CHW,m=k%2===1,hm=HM[k];
  D.PL0.forEach(function(p){STG_PL.push([o+(m?STG_CHW-p[0]-p[2]:p[0]),p[1],p[2]])});
  D.FOES0.forEach(function(d,i){
   var fx=o+(m?STG_CHW-d[0]:d[0]),hp=Math.round(d[3]*hm),gk=k>=2?SW[d[2]]:d[2];
   STG_FOES.push([fx,d[1],gk,hp]);
   if(k>0&&d[1]===420&&(k>1||i%2===0)){STG_FOES.push([fx+(i%2?-120:120),420,TW[tw++%TW.length],hp])}
  });
  D.PROPS0.forEach(function(q){var t=q[0],px=q[1],sc=q[2];
   if(t==='barn'&&sc>1)return;
   if(m){px=t==='corn'?STG_CHW-px-sc:STG_CHW-px;if(t==='cow'||t==='tractor'||t==='wagon'||t==='unic')sc=-sc}
   STG_PROPS.push([t,o+px,sc])});
 }
 STG_PROPS.push([D.bossProp,STG_BOSSX-60,1.35]);
 // keep ground gunmen from spawning on top of each other
 var gf=STG_FOES.filter(function(d){return d[1]===420}).sort(function(a,b){return a[0]-b[0]});
 for(var gi=1;gi<gf.length;gi++)if(gf[gi][0]-gf[gi-1][0]<70)gf[gi][0]=gf[gi-1][0]+70;
 if(l===5)st6Fix();
}
stageBuild(0);
function stageMap(){WW=STG_W;camMin=W/WW;plats=[];if(stageLvl===5){var gx0=0;st6Gaps().forEach(function(g){plats.push({x:gx0,y:GY,w:g[0]-gx0,b:1});gx0=g[0]+g[1]});plats.push({x:gx0,y:GY,w:WW-gx0,b:1})}else plats.push({x:0,y:GY,w:WW});STG_PL.forEach(function(p){plats.push({x:p[0],y:p[1],w:p[2]})})}
// ---- MEDKITS: one every 2,000px along the whole stage, each heals 75 HP
var STG_EDMG=.5; // enemies in Stage mode deal this fraction of their normal damage
var STG_MED=[],MED_HEAL=75,MED_GAP=2000; // one medkit on the ground every MED_GAP px; // heals past 100 into the green overhealth bar, capped at 200 (same cap as kill heals)
function stageMeds(){STG_MED=[];for(var mx=MED_GAP;mx<STG_FLAG-200;mx+=MED_GAP)STG_MED.push({x:mx,y:GY,got:false})}
function stageMedPick(){var hu=stageHumans();
 STG_MED.forEach(function(m){if(m.got)return;
  for(var i=0;i<hu.length;i++){var e=hu[i];if(!e||e.dead||e.hp<=0||e.out||e.gone)continue;var cap=200;
   if(e.hp>=cap)continue;
   if(Math.abs(e.x-m.x)<26&&e.y>m.y-50&&e.y<m.y+12){m.got=true;e.hp=Math.min(cap,e.hp+MED_HEAL);sfx('revive');toast('+'+MED_HEAL+' HP');ui();break}}})}
var DKIND={med:{c:'#ff004d',ct:'#fff1e8',n:'MEDKIT'},shield:{c:'#29adff',ct:'#fff1e8',n:'SHIELD'},rage:{c:'#ffa300',ct:'#fff1e8',n:'RAGE'},srv:{c:'#00e436',ct:'#fff1e8',n:'SELF REVIVE'},armor:{c:'#9aa0ad',ct:'#fff1e8',n:'ARMOR'},poison:{c:'#7e2553',ct:'#fff1e8',n:'POISON'}};
// ---- ENDLESS UPGRADE DROPS: one random permanent +1% upgrade crate per wave; the first fighter to touch it keeps it for the run
var UPK={ud:'DAMAGE',uh:'HEALING',us:'SPEED',ur:'RELOAD',uf:'FIRE RATE',ua:'ARMOR'},UPK_L=['ud','uh','us','ur','uf','ua'],UPC={ud:'#ff004d',uh:'#ff77a8',us:'#ffec27',ur:'#83769c',uf:'#ffa300',ua:'#5f574f'},upSt=0,upW=0;
UPK_L.forEach(function(k){DKIND[k]={c:UPC[k],ct:'#fff1e8',n:UPK[k]+' UP'}});
// at the end of a cleared wave: drop one upgrade crate and hold the next wave until someone grabs it (or 14s pass)
function upGate(dt){if(NET.on&&NET.role==='join')return true;
 if(!upSt){var pl=plats[Math.floor(Math.random()*plats.length)];if(!pl)return true;var uk=UPK_L[Math.floor(Math.random()*UPK_L.length)],lo=pl.x+16,hi=pl.x+pl.w-16,mx=hi>lo?lo+Math.random()*(hi-lo):pl.x+pl.w/2;MD.push({k:uk,x:Math.round(mx),y:-80,ty:pl.y,got:false,pl:pl,ox:Math.round(mx)-pl.x});upSt=1;upW=14;sfx('wave');toast('WAVE CLEAR - GRAB THE '+DKIND[uk].n+'!');return false}
 upW-=dt;var has=false;for(var i=0;i<MD.length;i++)if(UPK[MD[i].k]&&!MD[i].got){has=true;break}
 if(!has||upW<=0){upSt=0;return true}return false}
function upM(e,k,s){return 1+((e&&e.ug&&e.ug[k])||0)*.01*s}
function upR(e,k){var v=Math.max(.4,1-((e&&e.ug&&e.ug[k])||0)*.01);if(k==='uf'&&e&&e.odT>0)v*=.5;return v}
function upA(e){return Math.max(.5,1-((e&&e.ug&&e.ug.ua)||0)*.01)}
function upGive(e,k){e.ug=e.ug||{};e.ug[k]=(e.ug[k]||0)+1;var n=e.ug[k];toast(e===P?(UPK[k]+' +1%  (TOTAL +'+n+'%)'):(UPK[k]+' UP - '+(e.hum?'PLAYER '+((e.id|0)+1):'TEAMMATE')))}
var UPR={ud:[[8,2,4,2],[7,4,6,7],[6,11,8,2]],uh:[[4,3,5,2],[11,3,5,2],[3,5,14,3],[4,8,12,2],[6,10,8,2],[8,12,4,1]],us:[[11,2,4,3],[9,5,4,3],[6,8,9,2],[6,10,4,3],[4,12,4,2]],ur:[[5,3,10,2],[5,11,10,2],[4,5,2,6],[14,5,2,6]],uf:[[4,3,2,2],[6,5,2,2],[8,7,2,2],[6,9,2,2],[4,11,2,2],[10,3,2,2],[12,5,2,2],[14,7,2,2],[12,9,2,2],[10,11,2,2]],ua:[[5,2,10,3],[5,5,10,5],[6,10,8,2],[8,12,4,2]]},UPI={};
UPK_L.forEach(function(k){var r='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 16" shape-rendering="crispEdges"><rect width="20" height="16" fill="'+UPC[k]+'"/><g fill="#fff1e8">';UPR[k].forEach(function(q){r+='<rect x="'+q[0]+'" y="'+q[1]+'" width="'+q[2]+'" height="'+q[3]+'"/>'});r+='</g>';if(k==='ur')r+='<rect x="11" y="3" width="6" height="2" fill="'+UPC[k]+'"/><g fill="#fff1e8"><rect x="12" y="1" width="2" height="5"/><rect x="14" y="3" width="3" height="1"/></g>';UPI[k]='data:image/svg+xml,'+encodeURIComponent(r+'</svg>')});
function upKey(f){var r='';if(f&&f.ug)for(var i=0;i<UPK_L.length;i++){var n=f.ug[UPK_L[i]];if(n)r+=UPK_L[i]+n+','}return r}
function upChips(f){var h='';if(f&&f.ug)UPK_L.forEach(function(k){var n=f.ug[k];if(n)h+='<span class="fi up" style="border-color:'+UPC[k]+'" title="'+UPK[k]+' +'+n+'%"><img alt="'+UPK[k]+'" src="'+UPI[k]+'"><b>+'+n+'%</b></span>'});return h}
function upIcon(X,Y,k){x.fillStyle=UPC[k];x.fillRect(X,Y,20,16);x.fillStyle='rgba(0,0,0,.28)';x.fillRect(X,Y+13,20,3);
 x.fillStyle='#ffec27';x.fillRect(X,Y,3,1);x.fillRect(X,Y,1,3);x.fillRect(X+17,Y,3,1);x.fillRect(X+19,Y,1,3);x.fillRect(X,Y+15,3,1);x.fillRect(X,Y+13,1,3);x.fillRect(X+17,Y+15,3,1);x.fillRect(X+19,Y+13,1,3);
 x.fillStyle='#fff1e8';
 if(k==='ud'){x.fillRect(X+8,Y+2,4,2);x.fillRect(X+7,Y+4,6,7);x.fillRect(X+6,Y+11,8,2)}
 else if(k==='uh'){x.fillRect(X+4,Y+3,5,2);x.fillRect(X+11,Y+3,5,2);x.fillRect(X+3,Y+5,14,3);x.fillRect(X+4,Y+8,12,2);x.fillRect(X+6,Y+10,8,2);x.fillRect(X+8,Y+12,4,1)}
 else if(k==='us'){x.fillRect(X+11,Y+2,4,3);x.fillRect(X+9,Y+5,4,3);x.fillRect(X+6,Y+8,9,2);x.fillRect(X+6,Y+10,4,3);x.fillRect(X+4,Y+12,4,2)}
 else if(k==='ur'){x.fillRect(X+5,Y+3,10,2);x.fillRect(X+5,Y+11,10,2);x.fillRect(X+4,Y+5,2,6);x.fillRect(X+14,Y+5,2,6);x.fillStyle=UPC[k];x.fillRect(X+11,Y+3,6,2);x.fillStyle='#fff1e8';x.fillRect(X+12,Y+1,2,5);x.fillRect(X+14,Y+3,3,1)}
 else if(k==='uf'){for(var q=0;q<2;q++){x.fillRect(X+4+q*6,Y+3,2,2);x.fillRect(X+6+q*6,Y+5,2,2);x.fillRect(X+8+q*6,Y+7,2,2);x.fillRect(X+6+q*6,Y+9,2,2);x.fillRect(X+4+q*6,Y+11,2,2)}}
 else{x.fillRect(X+5,Y+2,10,3);x.fillRect(X+5,Y+5,10,5);x.fillRect(X+6,Y+10,8,2);x.fillRect(X+8,Y+12,4,2)}}
function medBox(mx,my,i,t,fall,k){k=k||'med';var by=fall?0:Math.round(Math.sin(t/260+i)*2),X=mx-10,Y=my-18+by,D=DKIND[k]||DKIND.med;
 if(!fall){x.fillStyle='rgba(0,0,0,.28)';x.fillRect(mx-9,my-2,18,3)}
 else{x.fillStyle='#c2c3c7';for(var q=0;q<6;q++){x.fillRect(X-6+q,Y-26+q*4,1,4);x.fillRect(X+26-q,Y-26+q*4,1,4)}
  x.fillStyle='#000';x.fillRect(X-10,Y-37,40,12);x.fillRect(X-6,Y-43,32,8);x.fillRect(X-1,Y-47,22,6);
  x.fillStyle=D.c;x.fillRect(X-9,Y-36,38,10);x.fillRect(X-5,Y-42,30,7);x.fillRect(X,Y-46,20,5);
  x.fillStyle='#fff1e8';x.fillRect(X+4,Y-36,6,10);x.fillRect(X+16,Y-36,6,10);x.fillRect(X+8,Y-42,6,6)}
 x.fillStyle='#000';x.fillRect(X-1,Y-1,22,18);
 if(k==='shield'){x.fillStyle='#29adff';x.fillRect(X,Y,20,16);x.fillStyle='#1d2b53';x.fillRect(X,Y+13,20,3);
  x.fillStyle='#fff1e8';x.fillRect(X+5,Y+3,10,6);x.fillRect(X+6,Y+9,8,3);x.fillRect(X+8,Y+12,4,2)}
 else if(k==='rage'){x.fillStyle='#ffa300';x.fillRect(X,Y,20,16);x.fillStyle='#ab5236';x.fillRect(X,Y+13,20,3);
  x.fillStyle='#7e2553';x.fillRect(X+10,Y+2,4,5);x.fillRect(X+6,Y+6,8,3);x.fillRect(X+6,Y+9,4,5)}
 else if(k==='poison'){x.fillStyle='#7e2553';x.fillRect(X,Y,20,16);x.fillStyle='#1d2b53';x.fillRect(X,Y+13,20,3);x.fillStyle='#fff1e8';x.fillRect(X+5,Y+2,10,7);x.fillRect(X+7,Y+9,6,4);x.fillStyle='#000';x.fillRect(X+7,Y+5,2,2);x.fillRect(X+11,Y+5,2,2);x.fillStyle='#00e436';x.fillRect(X+1,Y+1,2,2);x.fillRect(X+17,Y+1,2,2)}
 else if(k==='armor'){x.fillStyle='#9aa0ad';x.fillRect(X,Y,20,16);x.fillStyle='#5f574f';x.fillRect(X,Y+13,20,3);x.fillStyle='#fff1e8';x.fillRect(X+4,Y+2,12,3);x.fillRect(X+3,Y+5,14,6);x.fillStyle='#83769c';x.fillRect(X+9,Y+3,2,9);x.fillRect(X+5,Y+11,10,2)}
 else if(k==='srv'){x.fillStyle='#00e436';x.fillRect(X,Y,20,16);x.fillStyle='#008751';x.fillRect(X,Y+13,20,3);x.fillStyle='#fff1e8';x.fillRect(X+8,Y+3,4,10);x.fillRect(X+5,Y+6,10,4)}
  else if(UPK[k]){upIcon(X,Y,k)}
  else{x.fillStyle='#fff1e8';x.fillRect(X,Y,20,16);x.fillStyle='#c2c3c7';x.fillRect(X,Y+13,20,3);
  x.fillStyle='#ff004d';x.fillRect(X+8,Y+3,4,10);x.fillRect(X+5,Y+6,10,4)}
 x.fillStyle='#fff1e8';x.fillRect(X+7,Y-4,6,3);x.fillStyle='#000';x.fillRect(X+6,Y-5,8,1)}
function stageMedDraw(){var t=performance.now(),vx0=cam.x-W/cam.z/2-40,vx1=cam.x+W/cam.z/2+40;
 STG_MED.forEach(function(m,i){if(m.got||m.x<vx0||m.x>vx1)return;medBox(m.x,m.y,i,t,false)})}
// ---- DUEL DROPS: parachute crates land on a random platform. MEDKIT (+75 HP) every 5-45s, SHIELD (8s, no damage) and RAGE (10s, double damage) every 20-60s
var MD=[],mdTs={med:20,shield:30,rage:40,srv:50,armor:45,poison:40},FXL=[],DK_RNG={med:[5,45],shield:[20,60],rage:[20,60],srv:[40,100],armor:[30,80],poison:[25,70]},DK_ID=['med','shield','rage','srv','ud','uh','us','ur','uf','ua','armor','poison'],SH_TIME=8,RG_TIME=10,ARMOR_MAX=100,PZ_TIME=7,PZ_RATE=.25;
var POOLS=[];
function poolAdd(b,pp){var o=b.o;POOLS.push({x:Math.max(pp.x+8,Math.min(pp.x+pp.w-8,b.x)),y:pp.y,w:46,t:7,o:o});if(POOLS.length>40)POOLS.shift();sfx('hit');for(var q=0;q<8;q++)parts.push({x:b.x,y:pp.y-2,vx:(Math.random()-.5)*160,vy:-60-Math.random()*140,l:.35,c:Math.random()<.5?'#00e436':'#008751',w:3,k:0,ns:1})}
function poolDraw(){var t=performance.now();POOLS.forEach(function(q){var f=q.t<1.5?Math.max(0,q.t/1.5):1,w=q.w,x0=Math.round(q.x-w/2);x.save();x.globalAlpha=.88*f;x.fillStyle='#008751';x.fillRect(x0+3,q.y-4,w-6,4);x.fillRect(x0,q.y-2,w,2);x.fillStyle='#00e436';x.fillRect(x0+6,q.y-4,w-12,1);
 for(var k=0;k<3;k++){var ph=(t/460+k*.37+q.x*.013)%1;x.globalAlpha=.9*f*(1-ph);x.fillStyle='#00e436';x.fillRect(Math.round(q.x-w/3+k*w/3),Math.round(q.y-4-ph*8),2,2)}x.restore()})}
function armHit(e,d){if(d>0&&MUTV.dm!==1)d*=MUTV.dm;if(TUT.on&&e===P&&d>0)return Math.max(0,Math.min(d,e.hp-20));var res=d;if(e&&e.ar>0&&d>0&&!(e.shT>0)){var a=Math.min(e.ar,d);e.ar-=a;if(e.ar<=0){e.ar=0;sfx('clang');for(var q=0;q<10;q++)parts.push({x:e.x+(Math.random()-.5)*14,y:e.y-8-Math.random()*30,vx:(Math.random()-.5)*300,vy:-80-Math.random()*220,l:.45,c:Math.random()<.5?'#c2c3c7':'#83769c',w:4,k:0,ns:1});if(e===P)toast('ARMOR BROKE')}res=d-a}if(res>=.5&&e&&!NET.on)dmgPop(e,res);return res}
function dkNext(k){var r=gmode==='endless'?(k==='srv'?[45,100]:k==='armor'?[40,90]:[14,34]):DK_RNG[k];return r[0]+Math.random()*(r[1]-r[0])}
function duelMedReset(){MD=[];FXL=[];POOLS=[];for(var k in DK_RNG)mdTs[k]=dkNext(k)}
function duelMedTick(dt){if(NET.on&&NET.role==='join')return;if(freeze||roundT>0)return;var endl=gmode==='endless';if(endl?stageOn:!duelDrops)return;
 for(var k in DK_RNG){if(TUT.on)break;if(endl&&k!=='med'&&k!=='srv'&&k!=='armor')continue;if(!endl&&duelKinds[k]===false)continue;mdTs[k]-=dt;if(mdTs[k]<=0){mdTs[k]=dkNext(k);if(endl&&MD.length>=2)continue;var pl=plats[Math.floor(Math.random()*plats.length)];
  if(pl){var lo=pl.x+16,hi=pl.x+pl.w-16,mx=hi>lo?lo+Math.random()*(hi-lo):pl.x+pl.w/2;MD.push({k:k,x:Math.round(mx),y:-80,ty:pl.y,got:false,pl:pl,ox:Math.round(mx)-pl.x});sfx('wave');toast(DKIND[k].n+' INCOMING')}}}
 var hu=endl?[P].concat(allies):[P].concat(foes);
 MD.forEach(function(m){if(m.pl){m.ty=m.pl.y;m.x=Math.round(m.pl.x+m.ox)}if(m.y<m.ty&&!m.ld){m.y=Math.min(m.ty,m.y+150*dt);if(m.y>=m.ty)m.ld=1;return}m.ld=1;m.y=m.ty;
  for(var i=0;i<hu.length;i++){var e=hu[i];if(!e||e.dead||e.hp<=0)continue;
   if(Math.abs(e.x-m.x)<26&&e.y>m.y-50&&e.y<m.y+12){
    if(m.k==='srv'){if(e.srv)continue;e.srv=1;SRFX.push({k:'pick',x:e.x,y:e.y,t:0,e:e});if(e===P)toast('SELF REVIVE - HOLD R WHEN DOWNED')}else if(m.k==='med'){if(e.hp>=200)continue;var mh=Math.round(MED_HEAL*upM(e,'uh',1));e.hp=Math.min(200,e.hp+mh);if(endl&&e===P)toast('+'+mh+' HP')}
    else if(m.k==='poison'){e.pz=PZ_TIME;if(e===P)toast('POISONED - '+PZ_TIME+'s')}
    else if(m.k==='armor'){if(e.ar>=ARMOR_MAX)continue;e.ar=ARMOR_MAX;if(e===P)toast('ARMOR - ABSORBS '+ARMOR_MAX+' DAMAGE')}
    else if(UPK[m.k]){upGive(e,m.k)}else if(m.k==='shield'){e.shT=SH_TIME;e.shHp=e.hp;if(e===P)toast('SHIELD - '+SH_TIME+'s')}
    else{e.dbT=RG_TIME;if(e===P)toast('RAGE - DOUBLE DAMAGE '+RG_TIME+'s')}
    m.got=true;sfx('revive');ui();break}}});
 MD=MD.filter(function(m){return !m.got});
 // active effects: a shield undoes any damage taken while it is up; rage is applied where bullets hit
 FXL=[];hu.forEach(function(e){if(e&&(e.dead||e.hp<=0))e.ar=0;if(!e||e.dead||e.hp<=0)return;
  if(e.shT>0){e.shT-=dt;if(e.hp<e.shHp){e.hp=e.shHp;if(e===P)flash=0}else e.shHp=e.hp;FXL.push([Math.round(e.x),Math.round(e.y),1])}
  if(e.dbT>0){e.dbT-=dt;FXL.push([Math.round(e.x),Math.round(e.y),2])}if(e.pz>0)FXL.push([Math.round(e.x),Math.round(e.y),4]);if(e.ar>0)FXL.push([Math.round(e.x),Math.round(e.y),3,Math.round(e.ar)])})}
function duelMedDraw(){var t=performance.now();
 FXL.forEach(function(f){if(f[2]===3){var fr=Math.max(0,Math.min(1,f[3]/ARMOR_MAX));x.beginPath();x.arc(f[0],f[1]-22,26,-1.5708,-1.5708+6.2832*fr);x.lineWidth=3;x.strokeStyle='#c2c3c7';x.stroke();x.beginPath();x.arc(f[0],f[1]-22,26,-1.5708,-1.5708+6.2832*fr);x.lineWidth=1;x.strokeStyle='#fff1e8';x.stroke();return}var pu=.5+.5*Math.sin(t/110),sh=f[2]===1;if(f[2]===4){x.beginPath();x.arc(f[0],f[1]-22,30+pu*3,0,6.2832);x.fillStyle='rgba(0,228,54,'+(.12+.08*pu)+')';x.fill();x.lineWidth=2;x.strokeStyle='#00e436';x.stroke();return}x.beginPath();x.arc(f[0],f[1]-22,sh?34:30+pu*3,0,6.2832);
  x.fillStyle=sh?'rgba(41,173,255,'+(.16+.08*pu)+')':'rgba(255,163,0,'+(.14+.1*pu)+')';x.fill();x.lineWidth=2;x.strokeStyle=sh?'#29adff':'#ff004d';x.stroke()});
 MD.forEach(function(m,i){medBox(m.x,m.y,i,t,m.y<m.ty-1,m.k)})}
function stageInit(){stageDone=false;stageEnd=0;stageT=0;stageClk=0;toSpawn=0;spawnT=99;wave=1;
 // enemies are not created yet: each one is spawned when a player reaches the 500px section it stands in
 stagePend=[];STG_MINIF=[];stageMeds();
 STG_FOES.forEach(function(d){stagePend.push({x:d[0],y:d[1]-2,gk:d[2],sp:95+stageLvl*12,hp:d[3]})});
 STG_MINI.forEach(function(d){stagePend.push({x:d.x,y:GY-2,gk:d.gk,sp:85,hp:d.hp,mini:1,col:'#ffa300'})});
 stageBoss=stageMakeBoss();stagePend.push({x:STG_BOSSX,boss:1});stageAll=stagePend.slice();stageCp=0;stageHumans().forEach(function(e){e.lives=sdc().lives;e.out=0;e.ll=0});
 banner='STAGE '+(stageLvl+1)+'\n'+['HARVEST RUN','CANYON PASS','NEON RUN','ROYAL KINGDOM','FROSTBITE PEAK','ROOFTOP RUSH','UNICORN MEADOW'][stageLvl|0];freeze=true;countT=3;cdN=0;cdText='3';sfx('wave')}
function stageFmt(s){s=Math.max(0,Math.floor(s));return Math.floor(s/60)+':'+(s%60<10?'0':'')+(s%60)}
var STG_STEP=STG_SEG,stagePend=[],stageAll=[],stageCp=0;
// bosses arrive with 5 minions (Endless boss waves and Stage bosses) and fire about 3x as often (see f.cd * .35 in the foe tick)
function bossEscort(b){for(var i=0,ne=stageOn?sdc().esc:5;i<ne;i++){var g;if(stageOn){g=mk(b.x-(i+1)*38,b.y,0);g.gk=STG_FOES.length?STG_FOES[Math.floor(Math.random()*STG_FOES.length)][2]:1;g.sp=95+(stageLvl|0)*12;g.hp=g.mx=60+(stageLvl|0)*25}
  else{g=mk(b.x+(b.x<WW/2?1:-1)*(i+1)*38,-10-i*8,0);g.sp=90+Math.min(wave*10,80);g.hp=g.mx=Math.round(60*(1+.25*(np-1)));g.gk=rndAny()}
  foes.push(g)}}
function stageMakeBoss(){var b=mk(STG_BOSSX,GY-2,0);b.gk=[9,2,12,13,10,1,9][stageLvl|0];b.sp=[80,92,100,105,112,118,105][stageLvl|0]*sdc().sp;b.hp=b.mx=Math.round([700,950,1250,1600,2000,2500,1800][stageLvl|0]*sdc().hp);b.col=['#ffec27','#ff8a3d','#00e5ff','#c23bff','#8fdcff','#ff7a59','#ff6fc8'][stageLvl|0];b.zz=1;b.boss=1;return b}
// every player has their own 3 lives: dying costs one, and with lives left you come back at the next checkpoint
function stageHumans(){return [P].concat(allies)}
function stageAnyLives(){return stageHumans().some(function(e){return e&&e.lives>0})}
function stageBring(e,x,y){e.dead=false;e.gone=false;e.hp=100;e.mx=Math.max(100,e.mx||0);e.dT=0;e.rvp=0;e.nh=0;e.vx=0;e.vy=0;e.lt=0;e.pd=0;e.dsh=0;e.mf=0;e.burst=0;e.holdR=false;e.rvBk=0;e.rvBt=0;e.lk=null;e.asst=null;e.rvBy=null;e.ll=0;e.x=x;e.y=y;if(e===P){ammo=MAG.slice();reloading=0}else{e.am=MAG[e.gk];e.rel=0}corpses=corpses.filter(function(c){return c.o!==e});splat(e,12)}
// whole team down: everyone who still has a life comes back at the last checkpoint and that section resets
var stBk=0,stBkEl=null;
function stBkShow(){if(stBkEl){try{stBkEl.remove()}catch(e){}stBkEl=null}var d=document.createElement('div');d.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;background:#000;z-index:99999;pointer-events:none;opacity:0;transition:opacity .3s';document.body.appendChild(d);stBkEl=d;void d.offsetWidth;d.style.opacity='1'}
function stBkHide(fade){stBk=0;var d=stBkEl;stBkEl=null;if(!d)return;if(fade){d.style.opacity='0';setTimeout(function(){try{d.remove()}catch(e){}},350)}else{try{d.remove()}catch(e){}}}
function stageRespawn(){ablClear(1);bossIntro=null;foes.length=0;bul=[];corpses=[];stagePend=stageAll.filter(function(d){return Math.floor(d.x/STG_STEP)>=stageCp});STG_MINIF=[];STG_MED.forEach(function(m){if(Math.floor(m.x/STG_STEP)>=stageCp)m.got=false});stageBoss=stageMakeBoss();
 var sx=stageCp>0?stageCp*STG_STEP-40:SX(),k=0;
 stageHumans().forEach(function(e){if(e.lives>0){stageBring(e,sx+(k%2?-1:1)*40*Math.ceil(k/2),GY);k++}});
 deadT=0;mpReset();startMusic();camSnap();ui();banner='TEAM DOWN\nBACK TO THE CHECKPOINT';freeze=true;countT=3;cdN=0;cdText='3';sfx('wave')}
function stageSpawn(d){var f;if(d.boss)f=stageBoss;else{f=mk(d.x,d.y,0);f.gk=d.gk;f.sp=d.sp*sdc().sp;f.hp=f.mx=Math.round(d.hp*sdc().hp);f.zz=1;if(d.mini){f.col=d.col;f.mini=1;STG_MINIF.push(f)}}foes.push(f);for(var i=0;i<8;i++)parts.push({x:f.x+(Math.random()-.5)*20,y:f.y-4-Math.random()*36,vx:(Math.random()-.5)*160,vy:-40-Math.random()*120,l:.5,c:'#fff1e8',w:4,k:0,ns:1})}
function stageLimit(){var m=1e9;foes.forEach(function(f){if(!f.dead&&f.hp>0&&f.x<m)m=f.x});return m>=1e9?1e9:(Math.floor(m/STG_STEP)+1)*STG_STEP}
function stageTick(dt){wave=1+Math.min(5,Math.floor(P.x/(STG_W/6)));
 var pc=stageDone?100:Math.max(0,Math.min(100,Math.round(P.x/STG_FLAG*100)));var w=$('w');if(w)w.textContent=pc+'%  LIVES '+stageHumans().map(function(e){return (allies.length?'P'+((e.id|0)+1)+':':'')+Math.max(0,e.lives|0)}).join(' ');
 if(stageDone){stageEnd-=dt;if(stageEnd<=0)stageFinish();return}
 if(freeze)return;if(!P.dead)stageClk+=dt;if(stageT>0)stageT-=dt;
 var px=P.dead?-1:P.x;allies.forEach(function(a){if(!a.dead&&a.x>px)px=a.x});var sec=Math.floor(px/STG_STEP);
 for(var si=stagePend.length-1;si>=0;si--)if(Math.floor(stagePend[si].x/STG_STEP)<=sec){stageSpawn(stagePend[si]);stagePend.splice(si,1)}
 stageMedPick();
 var lim=stageLimit(),gate=foes.indexOf(stageBoss)>=0,hit=0,fh=0;
 [P].concat(allies).forEach(function(e){if(e.dead||e.hp<=0)return;if(e.x>lim-4){e.x=lim-4;e.vx=0;hit=1}if(gate&&e.x>STG_FLAG-34){e.x=STG_FLAG-34;e.vx=0;fh=1}});
 var wipe=!stageHumans().some(function(e){return e&&!e.dead&&!e.out});
 stageHumans().forEach(function(e){if(!e||e.out)return;if(e.dead){if(!e.ll&&(e.gone||wipe)){e.ll=1;e.lives--;if(e.lives<=0){e.out=1;e.gone=true;toast(nameOf(e)+' is out of lives')}else toast(nameOf(e)+' lost a life - '+e.lives+' left')}}else e.ll=0});
 if(govTot>0&&stageAnyLives()){govAbort();deadT=Math.min(deadT,1.4)}
 var ca=1e9,cy=GY;stageHumans().forEach(function(e){if(!e.dead&&e.hp>0&&e.x<ca){ca=e.x;cy=e.y}});
 if(!stageDone&&ca<1e9&&Math.floor(ca/STG_STEP)>stageCp){stageCp=Math.floor(ca/STG_STEP);var rb=0;stageHumans().forEach(function(e){if(e.dead&&!e.out){stageBring(e,ca-20+rb*24,cy);rb++}});toast(stageCp===Math.floor(STG_BOSSX/STG_STEP)?'Boss checkpoint!':rb?'Checkpoint! Teammates are back':'Checkpoint!');sfx('revive');if(rb)ui()}
 var hu=[P].concat(allies).filter(function(e){return e&&!e.gone}),mn=1e9;hu.forEach(function(e){if(e.x<mn)mn=e.x});
 var spread=Math.max(240,W/cam.z-300),held=0;hu.forEach(function(e){if(!e.dead&&e.hp>0&&e.x>mn+spread){e.x=mn+spread;e.vx=0;held=1}});
 if((hit||fh||held)&&stageT<=0){toast(fh?'Beat the Farmer first!':hit?'Clear every enemy first!':'Wait for your friends!');stageT=2}
 if(!gate&&[P].concat(allies).some(function(e){return !e.dead&&e.hp>0&&e.x>=STG_FLAG-30}))stageWin()}
function stageWin(){dailyAdd('stage',1);stgClrMark(stageLvl|0);stageDone=true;stageEnd=2.4;sfx('wave');addGold(5000);banner='STAGE CLEAR!\nTIME '+stageFmt(stageClk);shake=.25;
 for(var i=0;i<40;i++)parts.push({x:P.x+(Math.random()-.5)*120,y:P.y-60-Math.random()*80,vx:(Math.random()-.5)*400,vy:-200-Math.random()*300,l:1.6,c:['#ffec27','#ff77a8','#29adff','#fff1e8'][i%4],w:6,k:0,ns:1})}
function stageFinish(){run=false;ui();stopMusic();$('t').textContent='STAGE CLEAR';$('d').textContent='Stage '+(stageLvl+1)+' ('+sdc().n+')   Kills: '+kl[0]+'   Assists: '+asl[0]+'   Time: '+stageFmt(stageClk);showEarned(runGold,0);$('go').textContent='Play again';loadMap(waveMap0);mmLobby()}
// ---- farm backdrop (CSS background, 512x260, tiles horizontally)
var farmBgC=null;
function farmBgUrl(){if(farmBgC)return farmBgC;var c=document.createElement('canvas');c.width=512;c.height=260;var g=c.getContext('2d');
 function R(col,a,b,w,h){g.fillStyle=col;g.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h))}
 var i,xx,yy,w;
 var sk=['#29adff','#3bb6ff','#5cc3ff','#7fd0ff','#a3dcff','#c6e8ff','#e3f2ff','#fff1c8'];for(i=0;i<sk.length;i++)R(sk[i],0,i*26,512,26);
 for(yy=-28;yy<=28;yy++){w=Math.floor(Math.sqrt(28*28-yy*yy));R('#ffec27',330-w,62+yy,w*2,1)}
 for(yy=-19;yy<=19;yy++){w=Math.floor(Math.sqrt(19*19-yy*yy));R('#fff6b0',330-w,62+yy,w*2,1)}
 [[34,36,62],[188,20,50],[420,46,66],[262,96,42]].forEach(function(q){R('#ffffff',q[0],q[1],q[2],8);R('#ffffff',q[0]+8,q[1]-6,q[2]-24,6);R('#d4ecff',q[0]+4,q[1]+8,q[2]-8,3)});
 for(xx=0;xx<512;xx++){var h1=168+Math.round(Math.sin(xx/512*Math.PI*4)*10+Math.sin(xx/512*Math.PI*8+1)*5);R('#7fd34a',xx,h1,1,260-h1);
  var h2=194+Math.round(Math.sin(xx/512*Math.PI*6+2)*8+Math.sin(xx/512*Math.PI*14)*3);R('#4fb838',xx,h2,1,260-h2)}
 // crop field bands (wheat / greens) with row ticks
 var bands=[[206,8,'#3f9e2f','#2f7d26'],[214,10,'#e8c040','#c99a2a'],[224,12,'#3f9e2f','#2f7d26'],[236,14,'#e8c040','#c99a2a'],[250,10,'#3f9e2f','#2f7d26']];
 bands.forEach(function(b){R(b[2],0,b[0],512,b[1]);for(var k=0;k<512;k+=6)R(b[3],k+((b[0]/2)%3),b[0]+1,1,b[1]-2)});
 // barn
 R('#b3322d',40,184,92,52);R('#7a1f1c',32,170,108,18);R('#7a1f1c',46,158,80,14);R('#d9534a',32,170,108,3);
 R('#fff1e8',68,200,36,36);R('#b3322d',71,203,30,33);g.strokeStyle='#fff1e8';g.lineWidth=2;g.beginPath();g.moveTo(71,203);g.lineTo(101,236);g.moveTo(101,203);g.lineTo(71,236);g.stroke();
 R('#fff1e8',78,172,20,12);R('#2b1810',80,174,16,8);R('#7a1f1c',40,184,6,52);
 // silo
 R('#c2c3c7',146,142,24,94);R('#9aa0b0',150,142,3,94);R('#9aa0b0',160,142,3,94);g.fillStyle='#8a8fa3';g.beginPath();g.arc(158,142,12,Math.PI,0);g.fill();
 // windmill
 g.fillStyle='#f4ead2';g.beginPath();g.moveTo(404,236);g.lineTo(436,236);g.lineTo(428,166);g.lineTo(412,166);g.fill();R('#d8ccb0',420,166,8,70);R('#b3322d',408,158,24,10);
 g.strokeStyle='#8b5a2b';g.lineWidth=4;g.beginPath();[0.4,1.97,3.54,5.11].forEach(function(a){g.moveTo(420,164);g.lineTo(420+Math.cos(a)*40,164+Math.sin(a)*40)});g.stroke();R('#5f4b32',417,161,6,6);
 // trees
 [[276,214],[470,218]].forEach(function(t){R('#8b5a2b',t[0]-2,t[1],4,22);g.fillStyle='#2f9e3f';g.beginPath();g.arc(t[0],t[1]-6,14,0,6.3);g.fill();g.fillStyle='#46c04f';g.beginPath();g.arc(t[0]-4,t[1]-10,7,0,6.3);g.fill()});
 // fence
 R('#a8703a',0,226,512,3);R('#a8703a',0,233,512,3);for(xx=4;xx<512;xx+=18)R('#8b5a2b',xx,220,3,18);
 farmBgC=c.toDataURL();return farmBgC}
function farmBg(){var b=$('bg');b.style.backgroundColor='#5cc3ff';b.style.backgroundImage='url('+farmBgUrl()+')'}
// ---- platforms: tilled soil ground + hay-bale / crate stacks
function stagePlat0(p,i){
  if(i&&(p.x>cam.x+W/cam.z/2+150||p.x+p.w<cam.x-W/cam.z/2-150))return;
 if(i===0){var x0=Math.max(0,Math.floor((cam.x-470)/24)*24),x1=Math.min(p.w,cam.x+470),bx;
  x.fillStyle='#ab5236';x.fillRect(x0,p.y,x1-x0,GH);x.fillStyle='#008751';x.fillRect(x0,p.y,x1-x0,6);
  x.fillStyle='#7e2553';for(bx=x0;bx<x1;bx+=24){var od=((bx/24)|0)%2;x.fillRect(bx+(od?0:12),p.y+14,14,4);x.fillRect(bx+(od?10:0),p.y+26,12,4)}
  x.fillStyle='#00e436';for(bx=x0;bx<x1;bx+=30){var hh=((bx*7)%5)%3;x.fillRect(bx,p.y-4-hh,2,4+hh);x.fillRect(bx-2,p.y-3,2,3);x.fillRect(bx+2,p.y-5,2,4)}
  return}
 var n=Math.ceil(p.w/63),crate=(i%3===0);
 for(var k=0;k<n;k++){var b0=p.x+k*63,bw=Math.min(63,p.x+p.w-b0);
  if(crate){x.fillStyle='#ab5236';x.fillRect(b0,p.y,bw,26);x.fillStyle='#5f574f';x.fillRect(b0,p.y,bw,3);x.fillRect(b0,p.y+23,bw,3);x.fillRect(b0,p.y,3,26);x.fillRect(b0+bw-3,p.y,3,26);
   x.strokeStyle='#7e2553';x.lineWidth=3;x.beginPath();x.moveTo(b0+4,p.y+4);x.lineTo(b0+bw-4,p.y+22);x.moveTo(b0+bw-4,p.y+4);x.lineTo(b0+4,p.y+22);x.stroke()}
  else{x.fillStyle='#ffa300';x.fillRect(b0,p.y,bw,26);x.fillStyle='#ffec27';x.fillRect(b0+1,p.y,bw-2,21);x.fillStyle='#fff1e8';x.fillRect(b0+1,p.y,bw-2,2);
   x.fillStyle='#ab5236';x.fillRect(b0+Math.round(bw*.3),p.y,3,26);x.fillRect(b0+Math.round(bw*.7),p.y,3,26);
   x.fillStyle='#ffa300';for(var t=0;t<bw-6;t+=8)x.fillRect(b0+t+3,p.y+7+((t*3)%10),4,2)}}}
// ---- farm scenery (drawn behind the action, culled to the camera)
function sc_barn(sc){x.save();x.scale(sc,sc);
 x.fillStyle='#ff004d';x.fillRect(-70,-70,140,70);x.fillStyle='#7e2553';x.fillRect(-82,-92,164,24);x.fillRect(-60,-112,120,20);x.fillStyle='#ab5236';x.fillRect(-82,-70,164,3);x.fillRect(-60,-92,120,3);
 x.fillStyle='#fff1e8';x.fillRect(-28,-54,56,54);x.fillStyle='#ff004d';x.fillRect(-24,-50,48,50);x.strokeStyle='#fff1e8';x.lineWidth=3;x.beginPath();x.moveTo(-24,-50);x.lineTo(24,0);x.moveTo(24,-50);x.lineTo(-24,0);x.stroke();
 x.fillStyle='#fff1e8';x.fillRect(-12,-104,24,16);x.fillStyle='#000';x.fillRect(-9,-101,18,10);x.fillStyle='#ffec27';x.fillRect(-9,-96,18,5);
 x.fillStyle='#7e2553';x.fillRect(-70,-70,6,70);x.fillRect(64,-70,6,70);
 x.fillStyle='#c2c3c7';x.fillRect(88,-110,24,110);x.fillStyle='#83769c';x.fillRect(92,-110,3,110);x.fillRect(104,-110,3,110);x.beginPath();x.arc(100,-110,12,Math.PI,0);x.fill();
 x.restore()}
function sc_mill(){x.fillStyle='#fff1e8';x.beginPath();x.moveTo(-18,0);x.lineTo(18,0);x.lineTo(9,-96);x.lineTo(-9,-96);x.fill();x.fillStyle='#c2c3c7';x.fillRect(4,-96,5,96);
 x.fillStyle='#ff004d';x.fillRect(-12,-106,24,12);x.fillStyle='#000';x.fillRect(-4,-30,8,30);
 var a0=performance.now()/2200;x.strokeStyle='#ab5236';x.lineWidth=5;x.beginPath();for(var k=0;k<4;k++){var a=a0+k*1.5708;x.moveTo(0,-102);x.lineTo(Math.cos(a)*50,-102+Math.sin(a)*50)}x.stroke();x.fillStyle='#5f574f';x.fillRect(-4,-106,8,8)}
function sc_cow(d){x.save();x.scale(d,1);var bob=Math.round(Math.sin(performance.now()/700+d*3)*1.5);
 x.fillStyle='#fff1e8';x.fillRect(-20,-30,40,20);x.fillStyle='#000';x.fillRect(-12,-28,10,9);x.fillRect(6,-24,9,7);
 x.fillStyle='#fff1e8';x.fillRect(-18,-10,5,10);x.fillRect(-8,-10,5,10);x.fillRect(6,-10,5,10);x.fillRect(14,-10,5,10);x.fillStyle='#c2c3c7';x.fillRect(-8,-10,5,10);x.fillRect(14,-10,5,10);
 x.fillStyle='#fff1e8';x.fillRect(20,-32+bob,13,13);x.fillStyle='#ff77a8';x.fillRect(28,-24+bob,7,6);x.fillStyle='#000';x.fillRect(24,-29+bob,2,2);x.fillStyle='#c2c3c7';x.fillRect(21,-35+bob,3,4);x.fillRect(29,-35+bob,3,4);
 x.fillStyle='#000';x.fillRect(-23,-28,4,12);x.restore()}
function sc_tractor(d){x.save();x.scale(d,1);
 x.fillStyle='#000';x.beginPath();x.arc(12,-17,17,0,6.3);x.fill();x.beginPath();x.arc(-24,-11,11,0,6.3);x.fill();x.fillStyle='#c2c3c7';x.beginPath();x.arc(12,-17,7,0,6.3);x.fill();x.beginPath();x.arc(-24,-11,4,0,6.3);x.fill();
 x.fillStyle='#00e436';x.fillRect(-34,-36,38,18);x.fillRect(2,-34,28,14);x.fillStyle='#008751';x.fillRect(-2,-54,26,22);x.fillStyle='#29adff';x.fillRect(2,-50,18,14);x.fillStyle='#5f574f';x.fillRect(-30,-48,4,14);
 x.fillStyle='#00e436';x.fillRect(-4,-58,30,5);x.restore()}
function sc_scare(){x.fillStyle='#ab5236';x.fillRect(-2,-64,4,64);x.fillRect(-22,-46,44,4);
 x.fillStyle='#ff004d';x.fillRect(-9,-52,18,24);x.fillStyle='#ffccaa';x.fillRect(-7,-68,14,14);x.fillStyle='#000';x.fillRect(-4,-63,2,2);x.fillRect(2,-63,2,2);
 x.fillStyle='#5f574f';x.fillRect(-12,-72,24,4);x.fillRect(-7,-80,14,9);x.fillStyle='#ffec27';x.fillRect(-26,-46,6,3);x.fillRect(20,-46,6,3);x.fillRect(-26,-43,3,3);x.fillRect(23,-43,3,3)}
function sc_bale(){var r=[[-14,0,14],[14,0,14],[0,-23,14]];r.forEach(function(q){x.fillStyle='#ffa300';x.beginPath();x.arc(q[0],q[1]-14,q[2],0,6.3);x.fill();x.fillStyle='#ffec27';x.beginPath();x.arc(q[0],q[1]-14,q[2]-3,0,6.3);x.fill();x.strokeStyle='#ffa300';x.lineWidth=2;x.beginPath();x.arc(q[0],q[1]-14,6,0,6.3);x.moveTo(q[0]-3,q[1]-14);x.lineTo(q[0]+9,q[1]-8);x.stroke()})}
function sc_corn(w){for(var cx=0;cx<w;cx+=15){var hh=50+((cx*13)%22);x.fillStyle='#008751';x.fillRect(cx,-hh,3,hh);x.fillStyle='#00e436';x.fillRect(cx-6,-hh*.62,6,3);x.fillRect(cx+3,-hh*.78,6,3);x.fillRect(cx-5,-hh*.4,5,3);x.fillStyle='#ffec27';x.fillRect(cx+3,-hh*.55,4,10)}}
function stageDrawWorld(){
 var vx0=cam.x-480,vx1=cam.x+480;
 // fence along the field edge
 var fa=Math.max(0,Math.floor(vx0/40)*40),fb=Math.min(WW,vx1);
 if(stageLvl===4){for(var fx=fa;fx<fb;fx+=40){x.fillStyle='#e8f6ff';x.fillRect(fx+4,GY-7,22,7);x.fillStyle='#ffffff';x.fillRect(fx+6,GY-7,18,2);x.fillStyle='#b7ecff';x.fillRect(fx+26,GY-4,7,4)}}else if(stageLvl===2){for(var fx=fa;fx<fb;fx+=40){x.fillStyle=(((fx/40)|0)%2)?'#00e5ff':'#ff2bd6';x.fillRect(fx+8,GY-6,16,3);x.fillStyle='rgba(255,43,214,.25)';x.fillRect(fx+4,GY-3,24,3)}}else if(stageLvl===3){x.fillStyle='#b9c0d3';x.fillRect(fa,GY-11,fb-fa,3);x.fillStyle='#ffec27';x.fillRect(fa,GY-11,fb-fa,1);for(var fx=fa;fx<fb;fx+=40){x.fillStyle='#8e96ab';x.fillRect(fx+4,GY-15,8,15);x.fillStyle='#c9cfdf';x.fillRect(fx+2,GY-18,12,4);x.fillStyle='#737b92';x.fillRect(fx+10,GY-15,2,15)}}else if(stageLvl===6){x.fillStyle='#ffd1ea';x.fillRect(fa,GY-10,fb-fa,2);x.fillRect(fa,GY-5,fb-fa,2);for(var fx=fa;fx<fb;fx+=20){x.fillStyle='#ffffff';x.fillRect(fx+4,GY-14,5,14);x.fillStyle='#ff8fcf';x.fillRect(fx+4,GY-16,5,3)}}else if(stageLvl===5){}else if(stageLvl){for(var fx=fa;fx<fb;fx+=40){var rq=(((fx/40)|0)*37)%11;x.fillStyle='#8c3a24';x.fillRect(fx+6,GY-8-rq%5,18+rq%7,8+rq%5);x.fillStyle='#c9763e';x.fillRect(fx+6,GY-8-rq%5,18+rq%7,2)}}else{x.fillStyle='#ab5236';x.fillRect(fa,GY-24,fb-fa,3);x.fillRect(fa,GY-13,fb-fa,3);x.fillStyle='#5f574f';for(var fx=fa;fx<fb;fx+=40)x.fillRect(fx,GY-30,4,30)}
 STG_PROPS.forEach(function(q){var px=q[1];if(px<vx0-260||px>vx1+260)return;x.save();x.translate(px,GY);
  if(q[0]==='barn')sc_barn(q[2]);else if(q[0]==='mill')sc_mill();else if(q[0]==='cow')sc_cow(q[2]);else if(q[0]==='tractor')sc_tractor(q[2]);else if(q[0]==='scare')sc_scare();else if(q[0]==='bale')sc_bale();else if(q[0]==='corn')sc_corn(q[2]);else if(q[0]==='saloon')sc_saloon(q[2]);else if(q[0]==='cactus')sc_cactus(q[2]);else if(q[0]==='arch')sc_arch(q[2]);else if(q[0]==='wagon')sc_wagon(q[2]);else if(q[0]==='dead')sc_dead();else if(q[0]==='wanted')sc_wanted();else if(q[0]==='tumble')sc_tumble();else if(q[0]==='barrels')sc_barrels();else if(q[0]==='lamp')sc_lamp();else if(q[0]==='nsign')sc_nsign(q[2]);else if(q[0]==='ant')sc_ant(q[2]);else if(q[0]==='vent')sc_vent();else if(q[0]==='bill')sc_bill(q[2]);else if(q[0]==='drum')sc_drum();else if(q[0]==='hq')sc_hq(q[2]);else if(q[0]==='rbanner')sc_rbanner();else if(q[0]==='torch')sc_torch();else if(q[0]==='statue')sc_statue();else if(q[0]==='fount')sc_fount();else if(q[0]==='hedge')sc_hedge(q[2]);else if(q[0]==='rtower')sc_rtower();else if(q[0]==='chest')sc_chest();else if(q[0]==='keep')sc_keep(q[2]);else if(q[0]==='pine')sc_pine(q[2]);else if(q[0]==='snowman')sc_snowman();else if(q[0]==='igloo')sc_igloo(q[2]);else if(q[0]==='ices')sc_ices(q[2]);else if(q[0]==='sled')sc_sled();else if(q[0]==='lodge')sc_lodge(q[2]);else if(q[0]==='unic')sc_unic(q[2]);else if(q[0]==='rainbow')sc_rainbow(q[2]);else if(q[0]==='cherry')sc_cherry(q[2]);else if(q[0]==='lolly')sc_lolly(q[2]);else if(q[0]==='cupcake')sc_cupcake();else if(q[0]==='flowers')sc_flowers();else if(q[0]==='balloons')sc_balloons();else if(q[0]==='pcastle')sc_pcastle(q[2]);
  x.restore()});
 stageMedDraw();
 x.textAlign='center';x.font="bold 10px 'Press Start 2P',monospace";
 x.fillStyle='#5f574f';x.fillRect(36,GY-62,4,62);x.fillRect(96,GY-62,4,62);x.fillStyle='#ab5236';x.fillRect(16,GY-82,104,26);x.fillStyle='#fff1e8';x.fillText('STAGE '+(stageLvl+1),68,GY-66);x.fillStyle='#ffec27';x.fillText(['FARM','CANYON','NEON','ROYAL','FROST','ROOFTOP','UNICORN'][stageLvl|0],68,GY-58);
 
  var gts=[];if(foes.indexOf(stageBoss)>=0)gts.push(STG_FLAG-26);var sl=stageLimit();if(sl<STG_FLAG&&Math.abs(sl-cam.x)<W/cam.z/2+100)gts.push(sl-14);
  gts.forEach(function(gx){var gp=.3+.15*Math.sin(performance.now()/160);x.fillStyle='rgba(255,0,77,'+gp+')';x.fillRect(gx,GY-210,10,210);x.fillStyle='rgba(255,236,39,.55)';for(var gy=0;gy<210;gy+=30)x.fillRect(gx,GY-210+gy,10,8)});
 var fx2=STG_FLAG;x.fillStyle='#c2c3c7';x.fillRect(fx2,GY-130,5,130);x.fillStyle='#ffec27';x.fillRect(fx2-2,GY-134,9,6);
 var wv=Math.sin(performance.now()/180);
 for(var r=0;r<4;r++)for(var c=0;c<6;c++){x.fillStyle=((r+c)%2)?'#000':'#fff1e8';x.fillRect(fx2+5+c*8,GY-128+r*8+Math.round(wv*c*.6),8,8)}
 x.fillStyle='#ffec27';x.fillText('FINISH',fx2+2,GY-142)}
// straw hats on the gunmen, a big brown hat for the Farmer
function stageHat0(f){if(f.dead||f.hp<=0)return;var hx=f.x,hy=f.y-45;
 if(f.boss||f.mini){x.fillStyle='#ab5236';x.fillRect(hx-16,hy-3,32,4);x.fillRect(hx-8,hy-12,16,10);x.fillStyle='#ff004d';x.fillRect(hx-8,hy-5,16,3)}
 else{x.fillStyle='#ffec27';x.fillRect(hx-12,hy-2,24,3);x.fillRect(hx-6,hy-8,12,7);x.fillStyle='#ab5236';x.fillRect(hx-6,hy-4,12,2)}}
function stageThumb0(cv){var c=cv.getContext('2d');c.imageSmoothingEnabled=false;
 c.fillStyle='#29adff';c.fillRect(0,0,120,68);c.fillStyle='#5cc3ff';c.fillRect(0,22,120,20);c.fillStyle='#ffec27';c.beginPath();c.arc(96,16,8,0,6.3);c.fill();
 c.fillStyle='#fff1e8';c.fillRect(14,12,22,5);c.fillRect(18,8,12,5);
 c.fillStyle='#4fb838';c.fillRect(0,40,120,28);c.fillStyle='#7fd34a';c.fillRect(0,36,120,8);
 c.fillStyle='#ffec27';c.fillRect(0,50,120,6);c.fillStyle='#3f9e2f';c.fillRect(0,56,120,6);
 c.fillStyle='#ff004d';c.fillRect(24,26,30,22);c.fillStyle='#7e2553';c.fillRect(20,20,38,8);c.fillRect(26,15,26,6);c.fillStyle='#fff1e8';c.fillRect(34,34,12,14);c.fillStyle='#c2c3c7';c.fillRect(60,16,8,32);
 c.fillStyle='#ab5236';for(var i=0;i<120;i+=10)c.fillRect(i,50,2,8)}
// ===== STAGE 2: CANYON PASS (sunset canyon: red rock, dusty orange sky, rocky ledges, the Outlaw) =====
var canyBgC=null;
function canyonBgUrl(){if(canyBgC)return canyBgC;var c=document.createElement('canvas');c.width=512;c.height=260;var g=c.getContext('2d');
 function R(col,a,b,w,h){g.fillStyle=col;g.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h))}
 function mesa(cx,w,top,bot,col,hi){[-512,0,512].forEach(function(o){var x0=cx+o-w/2;g.fillStyle=col;g.beginPath();g.moveTo(x0-12,bot);g.lineTo(x0+2,top+10);g.lineTo(x0+8,top);g.lineTo(x0+w-8,top);g.lineTo(x0+w-2,top+10);g.lineTo(x0+w+12,bot);g.closePath();g.fill();
  g.save();g.clip();g.fillStyle=hi;for(var k=0;k<9;k++)g.fillRect(x0-14,top+10+k*12,w+28,3);g.restore()})}
 var i,xx;
 var sk=['#4a2c6b','#6a3470','#8c3f6e','#b04c62','#d4604f','#ec8048','#f6a35a','#ffc87a'];for(i=0;i<sk.length;i++)R(sk[i],0,i*26,512,26);
 // sun sinking behind the far mesas, with a soft glow
 g.fillStyle='rgba(255,217,122,.22)';g.beginPath();g.arc(300,152,58,0,6.3);g.fill();
 g.fillStyle='#ffd97a';g.beginPath();g.arc(300,152,36,0,6.3);g.fill();g.fillStyle='#fff1b0';g.beginPath();g.arc(300,152,23,0,6.3);g.fill();
 // long dusty cloud streaks
 [[24,44,150],[200,70,110],[372,38,130],[90,96,90],[400,110,70]].forEach(function(q){R('#ffd29a',q[0],q[1],q[2],3);R('#f6a35a',q[0]+14,q[1]+4,q[2]-30,2)});
 // far mesas (purple haze), mid mesas (rust)
 mesa(70,100,122,210,'#8a4a6a','#9c5a78');mesa(190,46,138,210,'#8a4a6a','#9c5a78');mesa(430,110,116,210,'#8a4a6a','#9c5a78');
 mesa(30,70,152,230,'#b0502f','#c9663a');mesa(150,110,142,230,'#b0502f','#c9663a');mesa(290,60,160,230,'#b0502f','#c9663a');mesa(400,100,148,230,'#b0502f','#c9663a');
 // vultures
 g.strokeStyle='#2b1810';g.lineWidth=2;[[118,62],[136,72],[372,56]].forEach(function(b){g.beginPath();g.moveTo(b[0]-7,b[1]-2);g.lineTo(b[0],b[1]+2);g.lineTo(b[0]+7,b[1]-2);g.stroke()});
 // sandy dunes and the dark canyon floor
 for(xx=0;xx<512;xx++){var h1=196+Math.round(Math.sin(xx/512*Math.PI*4)*8+Math.sin(xx/512*Math.PI*10+1)*3);R('#d9803d',xx,h1,1,260-h1);
  var h2=224+Math.round(Math.sin(xx/512*Math.PI*6+2)*6+Math.sin(xx/512*Math.PI*14)*2);R('#a8452a',xx,h2,1,260-h2)}
 for(xx=0;xx<512;xx+=7)R('#c26a33',xx,214+((xx*5)%9),4,1);
 // saguaros and a dead tree on the dunes
 [[96,206,34],[388,204,42]].forEach(function(t){R('#2f7a45',t[0]-3,t[1]-t[2],6,t[2]+10);R('#2f7a45',t[0]-14,t[1]-t[2]*.6,4,12);R('#2f7a45',t[0]-14,t[1]-t[2]*.6+8,14,4);R('#2f7a45',t[0]+9,t[1]-t[2]*.4,4,12);R('#2f7a45',t[0],t[1]-t[2]*.4+8,12,4);R('#4fae5a',t[0]-1,t[1]-t[2],2,t[2]+8)});
 g.strokeStyle='#3b1f20';g.lineWidth=4;g.beginPath();g.moveTo(250,222);g.lineTo(250,190);g.moveTo(250,200);g.lineTo(238,188);g.moveTo(250,194);g.lineTo(262,180);g.stroke();
 // rock ledge with wagon-wheel ruts
 R('#7a2f1c',0,246,512,14);R('#a8452a',0,246,512,3);
 canyBgC=c.toDataURL();return canyBgC}
function canyonBg(){var b=$('bg');b.style.backgroundColor='#8c3f6e';b.style.backgroundImage='url('+canyonBgUrl()+')'}
// ---- platforms: red sandstone ground and ledges, wooden plank scaffolds
function stagePlat(p,i){if(stageLvl===6)unicornStagePlat(p,i);else if(stageLvl===5)rooftopStagePlat(p,i);else if(stageLvl===4)frostStagePlat(p,i);else if(stageLvl===3)royalStagePlat(p,i);else if(stageLvl===2)neonStagePlat(p,i);else if(stageLvl)canyonPlat(p,i);else stagePlat0(p,i)}
function canyonPlat(p,i){
 if(i&&(p.x>cam.x+W/cam.z/2+150||p.x+p.w<cam.x-W/cam.z/2-150))return;
 if(i===0){var x0=Math.max(0,Math.floor((cam.x-470)/24)*24),x1=Math.min(p.w,cam.x+470),bx,q;
  x.fillStyle='#8c3a24';x.fillRect(x0,p.y,x1-x0,GH);x.fillStyle='#e0a45e';x.fillRect(x0,p.y,x1-x0,5);x.fillStyle='#f0c27a';x.fillRect(x0,p.y,x1-x0,2);
  x.fillStyle='#b4502c';x.fillRect(x0,p.y+10,x1-x0,6);x.fillStyle='#6b2a1c';x.fillRect(x0,p.y+22,x1-x0,3);x.fillStyle='#a8452a';x.fillRect(x0,p.y+28,x1-x0,5);
  for(bx=x0;bx<x1;bx+=24){q=(bx/24)|0;x.fillStyle='#5a2418';x.fillRect(bx+(q%3)*7,p.y+6+(q%2)*8,2,9);x.fillStyle='#c9763e';x.fillRect(bx+4+(q*7)%14,p.y-3,5,3);x.fillStyle='#8c3a24';x.fillRect(bx+14,p.y-2,3,2)}
  x.fillStyle='#c4a24a';for(bx=x0;bx<x1;bx+=30){var hh=((bx*7)%5)%3;x.fillRect(bx,p.y-4-hh,2,4+hh);x.fillRect(bx+3,p.y-3,2,3)}
  return}
 var n=Math.ceil(p.w/63),wood=(i%3===0);
 for(var k=0;k<n;k++){var b0=p.x+k*63,bw=Math.min(63,p.x+p.w-b0);
  if(wood){x.fillStyle='#7a3d22';x.fillRect(b0+5,p.y+8,6,18);x.fillRect(b0+bw-11,p.y+8,6,18);x.strokeStyle='#5a2418';x.lineWidth=3;x.beginPath();x.moveTo(b0+8,p.y+10);x.lineTo(b0+bw-8,p.y+24);x.stroke();
   x.fillStyle='#c97a43';x.fillRect(b0,p.y,bw,10);x.fillStyle='#e0a064';x.fillRect(b0,p.y,bw,2);x.fillStyle='#5a2418';x.fillRect(b0+20,p.y,2,10);x.fillRect(b0+41,p.y,2,10);x.fillStyle='#2b1810';x.fillRect(b0+3,p.y+4,2,2);x.fillRect(b0+bw-5,p.y+4,2,2)}
  else{x.fillStyle='#c1673a';x.fillRect(b0,p.y,bw,26);x.fillStyle='#f0b070';x.fillRect(b0,p.y,bw,4);x.fillStyle='#a14a28';x.fillRect(b0,p.y+11+(k%2)*3,bw,3);x.fillRect(b0,p.y+19,bw,2);
   x.fillStyle='#8c3a24';x.fillRect(b0+bw-3,p.y+4,3,22);x.fillStyle='#7a2f1c';x.fillRect(b0+10+(k*9)%20,p.y+6,2,8);x.fillRect(b0+12+(k*9)%20,p.y+14,2,6)}}}
// ---- canyon scenery
function sc_cactus(s){x.save();x.scale(s,s);x.fillStyle='#2f7a45';x.fillRect(-7,-86,14,86);x.fillRect(-25,-56,18,7);x.fillRect(-25,-76,7,27);x.fillRect(7,-40,17,7);x.fillRect(17,-62,7,29);
 x.fillStyle='#4fae5a';x.fillRect(-3,-84,3,82);x.fillRect(-23,-74,2,23);x.fillRect(19,-60,2,25);x.fillStyle='#ff77a8';x.fillRect(-3,-92,6,6);x.restore()}
function sc_arch(s){x.save();x.scale(s,s);x.fillStyle='#9c4328';x.beginPath();x.moveTo(-96,0);x.lineTo(-80,-112);x.quadraticCurveTo(-62,-156,0,-156);x.quadraticCurveTo(62,-156,80,-112);x.lineTo(96,0);x.lineTo(50,0);x.lineTo(50,-80);x.quadraticCurveTo(42,-114,0,-114);x.quadraticCurveTo(-42,-114,-50,-80);x.lineTo(-50,0);x.closePath();x.fill();
 x.save();x.clip();x.fillStyle='#b4502c';for(var k=0;k<8;k++)x.fillRect(-100,-150+k*20,200,5);x.fillStyle='#7a3220';x.fillRect(50,-160,50,170);x.restore();x.restore()}
function sc_wagon(d){x.save();x.scale(d,1);x.fillStyle='#ab5236';x.fillRect(-34,-34,68,16);x.fillStyle='#7a3d22';x.fillRect(-34,-34,68,3);x.fillRect(-34,-22,68,2);
 x.fillStyle='#e8d9b0';x.beginPath();x.ellipse(0,-34,30,22,0,Math.PI,0);x.fill();x.fillStyle='#c9b88a';x.fillRect(-30,-36,60,3);x.fillStyle='#7a3d22';x.fillRect(34,-20,26,3);
 [[-20],[20]].forEach(function(w){x.fillStyle='#5a2418';x.beginPath();x.arc(w[0],-14,14,0,6.3);x.fill();x.fillStyle='#c9763e';x.beginPath();x.arc(w[0],-14,10,0,6.3);x.fill();x.fillStyle='#5a2418';x.beginPath();x.arc(w[0],-14,6,0,6.3);x.fill();x.strokeStyle='#c9763e';x.lineWidth=2;x.beginPath();x.moveTo(w[0]-10,-14);x.lineTo(w[0]+10,-14);x.moveTo(w[0],-24);x.lineTo(w[0],-4);x.stroke()});x.restore()}
function sc_dead(){x.strokeStyle='#4a2a1f';x.lineWidth=6;x.beginPath();x.moveTo(0,0);x.lineTo(0,-72);x.moveTo(0,-30);x.lineTo(-22,-52);x.moveTo(0,-46);x.lineTo(20,-70);x.moveTo(-22,-52);x.lineTo(-30,-50);x.moveTo(20,-70);x.lineTo(28,-68);x.stroke()}
function sc_wanted(){x.fillStyle='#7a3d22';x.fillRect(-2,-64,4,64);x.fillStyle='#e8d9b0';x.fillRect(-14,-72,28,34);x.fillStyle='#b3322d';x.fillRect(-14,-72,28,7);x.fillStyle='#2b1810';x.fillRect(-5,-60,10,10);x.fillRect(-9,-62,18,3);x.fillStyle='#c9b88a';x.fillRect(-10,-46,20,2);x.fillRect(-10,-42,14,2)}
function sc_tumble(){var t=performance.now()/260;x.save();x.translate(0,-14+Math.round(Math.abs(Math.sin(t))*3));x.rotate(t);x.strokeStyle='#a8742f';x.lineWidth=2;x.beginPath();x.arc(0,0,13,0,6.3);x.moveTo(-13,0);x.lineTo(13,0);x.moveTo(0,-13);x.lineTo(0,13);x.moveTo(-9,-9);x.lineTo(9,9);x.moveTo(9,-9);x.lineTo(-9,9);x.stroke();x.restore()}
function sc_barrels(){[[-18,0],[10,0],[-4,-26]].forEach(function(b){x.fillStyle='#8b4a2a';x.fillRect(b[0]-12,b[1]-26,24,26);x.fillStyle='#2b1810';x.fillRect(b[0]-12,b[1]-22,24,3);x.fillRect(b[0]-12,b[1]-8,24,3);x.fillStyle='#ab5236';x.fillRect(b[0]-9,b[1]-26,3,26)});
 x.fillStyle='#b3322d';x.fillRect(26,-22,26,22);x.fillStyle='#fff1e8';x.fillRect(31,-16,16,3);x.fillRect(37,-16,4,11)}
function sc_saloon(s){x.save();x.scale(s,s);x.fillStyle='#9a5a2e';x.fillRect(-80,-76,160,76);x.fillStyle='#7a3d22';for(var k=-72;k<80;k+=16)x.fillRect(k,-76,2,76);
 x.fillStyle='#ab5236';x.fillRect(-90,-118,180,44);x.fillStyle='#7a3d22';x.fillRect(-90,-118,180,4);x.fillRect(-90,-78,180,4);
 x.fillStyle='#e8d9b0';x.fillRect(-48,-110,96,26);x.fillStyle='#2b1810';x.textAlign='center';x.font="bold 8px 'Press Start 2P',monospace";x.fillText('SALOON',0,-92);
 x.fillStyle='#5a2418';x.fillRect(-18,-50,36,50);x.fillStyle='#2b1810';x.fillRect(-14,-46,28,46);x.fillStyle='#8b4a2a';x.fillRect(-16,-46,15,30);x.fillRect(1,-46,15,30);
 x.fillStyle='#ffd97a';x.fillRect(-66,-58,28,22);x.fillRect(38,-58,28,22);x.fillStyle='#5a2418';x.fillRect(-52,-58,2,22);x.fillRect(52,-58,2,22);
 x.fillStyle='#7a3d22';x.fillRect(-94,-8,188,4);x.fillRect(-90,-8,4,8);x.fillRect(86,-8,4,8);x.restore()}
function stageHat(f){if(!stageLvl){stageHat0(f);return}if(stageLvl===6){stageHat6(f);return}if(stageLvl===5){stageHat5(f);return}if(stageLvl===4){stageHat4(f);return}if(stageLvl===3){stageHat3(f);return}if(stageLvl===2){stageHat2(f);return}if(f.dead||f.hp<=0)return;var hx=f.x,hy=f.y-45;
 if(f.boss){x.fillStyle='#2b1810';x.fillRect(hx-20,hy-3,40,4);x.fillRect(hx-9,hy-16,18,14);x.fillStyle='#ffec27';x.fillRect(hx-9,hy-6,18,3);x.fillStyle='#ff004d';x.fillRect(hx-6,hy+8,12,4);x.fillStyle='#ffec27';x.fillRect(hx-3,f.y-30,7,7)}
 else{x.fillStyle='#7a3d22';x.fillRect(hx-14,hy-2,28,3);x.fillRect(hx-7,hy-10,14,9);x.fillStyle='#2b1810';x.fillRect(hx-7,hy-4,14,2)}}
function canyonThumb(cv){var c=cv.getContext('2d');c.imageSmoothingEnabled=false;
 var sk=['#6a3470','#b04c62','#ec8048','#ffc87a'];for(var i=0;i<4;i++){c.fillStyle=sk[i];c.fillRect(0,i*14,120,14)}
 c.fillStyle='#ffd97a';c.beginPath();c.arc(84,40,13,0,6.3);c.fill();c.fillStyle='#fff1b0';c.beginPath();c.arc(84,40,8,0,6.3);c.fill();
 c.fillStyle='#8a4a6a';c.fillRect(6,32,28,24);c.fillRect(10,28,20,6);c.fillRect(96,34,22,22);c.fillRect(100,30,14,6);
 c.fillStyle='#b0502f';c.fillRect(30,38,40,20);c.fillRect(36,33,28,7);c.fillStyle='#c9663a';c.fillRect(30,46,40,2);c.fillRect(30,52,40,2);c.fillRect(36,38,28,2);
 c.fillStyle='#d9803d';c.fillRect(0,50,120,18);c.fillStyle='#a8452a';c.fillRect(0,58,120,10);c.fillStyle='#e0a45e';c.fillRect(0,56,120,2);
 c.fillStyle='#2f7a45';c.fillRect(14,38,4,20);c.fillRect(8,42,6,3);c.fillRect(8,36,3,9);c.fillRect(18,44,6,3);c.fillRect(22,40,3,7);
 c.fillStyle='#2b1810';c.fillRect(74,24,10,2);c.fillRect(72,26,2,2);c.fillRect(84,26,2,2)}
function stageThumb(cv,l){if(l===undefined)l=stageLvl;if(l===6)unicornThumb(cv);else if(l===5)rooftopThumb(cv);else if(l===4)frostThumb(cv);else if(l===3)royalThumb(cv);else if(l===2)neonThumb(cv);else if(l)canyonThumb(cv);else stageThumb0(cv)}
// ===== STAGE 3: NEON RUN (night city: rooftop ledges, neon signs, the Enforcer at Neon Corp HQ) =====
function neonStagePlat(p,i){
 if(i&&(p.x>cam.x+W/cam.z/2+150||p.x+p.w<cam.x-W/cam.z/2-150))return;
 if(i===0){var x0=Math.max(0,Math.floor((cam.x-470)/48)*48),x1=Math.min(p.w,cam.x+470),bx;
  x.fillStyle='#0f0a24';x.fillRect(x0,p.y,x1-x0,GH);x.fillStyle='#ff2bd6';x.fillRect(x0,p.y,x1-x0,3);x.fillStyle='#29adff';x.fillRect(x0,p.y+3,x1-x0,1);
  x.fillStyle='#ffec27';for(bx=x0;bx<x1;bx+=48)x.fillRect(bx,p.y+16,20,3);
  x.fillStyle='#2a1f5c';for(bx=x0+24;bx<x1;bx+=48)x.fillRect(bx,p.y+26,20,3);return}
 neonPlat(p,i)}
function sc_lamp(){x.fillStyle='#1c1140';x.fillRect(-3,-96,6,96);x.fillRect(-3,-98,26,5);x.fillRect(-7,-6,14,6);
 var g=.55+.25*Math.sin(performance.now()/400);x.fillStyle='rgba(0,229,255,'+(g*.25)+')';x.beginPath();x.arc(20,-90,20,0,6.3);x.fill();
 x.fillStyle='#00e5ff';x.fillRect(16,-94,10,5);x.fillStyle='#e8fbff';x.fillRect(18,-93,6,2)}
function sc_nsign(s){x.save();x.scale(s,s);var on=((performance.now()/500|0)%7)!==5;
 x.fillStyle='#1c1140';x.fillRect(-3,-74,6,74);x.fillStyle='#0f0a24';x.fillRect(-34,-124,68,50);
 x.strokeStyle=on?'#ff2bd6':'#6b1a5c';x.lineWidth=3;x.strokeRect(-32,-122,64,46);
 x.fillStyle=on?'#ffec27':'#6b5c1f';x.textAlign='center';x.font="bold 9px 'Press Start 2P',monospace";x.fillText('RAMEN',0,-103);
 x.fillStyle=on?'#00e5ff':'#0f5a66';x.fillRect(-24,-92,48,3);x.restore()}
function sc_ant(s){x.save();x.scale(s,s);x.strokeStyle='#3b2f7a';x.lineWidth=2;x.beginPath();x.moveTo(-14,0);x.lineTo(-3,-170);x.moveTo(14,0);x.lineTo(3,-170);
 for(var k=0;k<6;k++){var yy=-k*28,w1=14-k*1.8,w2=14-(k+1)*1.8;x.moveTo(-w1,yy);x.lineTo(w2,yy-28);x.moveTo(w1,yy);x.lineTo(-w2,yy-28)}x.stroke();
 x.fillStyle='#2a1f5c';x.fillRect(-18,-6,36,6);x.fillStyle='#00e5ff';x.fillRect(-9,-100,18,2);x.fillRect(-6,-140,12,2);
 x.fillStyle=((performance.now()/500|0)%2)?'#ff004d':'#5a0020';x.fillRect(-3,-178,6,7);x.restore()}
function sc_vent(){x.fillStyle='#2a1f5c';x.fillRect(-30,-34,60,34);x.fillStyle='#3b2f7a';x.fillRect(-30,-34,60,4);
 x.fillStyle='#120a2a';x.fillRect(-22,-26,20,18);x.fillRect(2,-26,20,18);x.fillStyle='#00e5ff';x.fillRect(-22,-26,20,2);x.fillRect(2,-26,20,2);
 var a=performance.now()/90;[[-12,1],[12,-1]].forEach(function(f){x.save();x.translate(f[0],-17);x.rotate(a*f[1]);x.fillStyle='#8a86a8';x.fillRect(-8,-1,16,2);x.fillRect(-1,-8,2,16);x.restore()});
 x.fillStyle='#ff2bd6';x.fillRect(-30,-2,60,2)}
function sc_bill(s){x.save();x.scale(s,s);x.fillStyle='#1c1140';x.fillRect(-50,-60,6,60);x.fillRect(44,-60,6,60);x.fillRect(-56,-4,18,4);x.fillRect(38,-4,18,4);
 x.fillStyle='#0f0a24';x.fillRect(-62,-130,124,72);x.strokeStyle='#29adff';x.lineWidth=3;x.strokeRect(-60,-128,120,68);
 var t=performance.now()/700;x.fillStyle='#ff2bd6';x.fillRect(-52,-118,40,6);x.fillStyle='#ffec27';x.fillRect(-52,-106,64,6);
 x.fillStyle='#00e5ff';x.fillRect(-52,-94,10+((t%3)*14|0),6);x.fillStyle='#ff77a8';x.beginPath();x.arc(36,-96,16,0,6.3);x.fill();
 x.fillStyle='#0f0a24';for(var k=0;k<4;k++)x.fillRect(20,-92+k*5,32,2);x.restore()}
function sc_drum(){[[-16,0],[12,0]].forEach(function(b){x.fillStyle='#1f6b4a';x.fillRect(b[0]-11,b[1]-28,22,28);x.fillStyle='#0f0a24';x.fillRect(b[0]-11,b[1]-22,22,3);x.fillRect(b[0]-11,b[1]-9,22,3);
  x.fillStyle='#00e436';x.fillRect(b[0]-8,b[1]-28,3,28);x.fillStyle='#ffec27';x.fillRect(b[0]-3,b[1]-17,6,6)});
 x.fillStyle='rgba(0,228,54,.18)';x.fillRect(-26,-3,52,3)}
function sc_hq(s){x.save();x.scale(s,s);x.fillStyle='#0f0a24';x.fillRect(-70,-150,140,150);x.fillStyle='#1c1140';x.fillRect(-70,-150,8,150);x.fillRect(62,-150,8,150);
 x.fillStyle='#ff2bd6';x.fillRect(-70,-152,140,4);x.fillStyle='#29adff';x.fillRect(-70,-148,140,2);
 for(var wy=-136;wy<-72;wy+=16)for(var wx=-54;wx<52;wx+=22){var hh=(((wx+90)*7+(wy+200)*13)>>2)%5;x.fillStyle=hh<2?'#29adff':hh<3?'#ffec27':'#2a1f5c';x.fillRect(wx,wy,12,8)}
 x.fillStyle='#e8fbff';x.fillRect(-48,-68,96,16);x.fillStyle='#0f0a24';x.textAlign='center';x.font="bold 8px 'Press Start 2P',monospace";x.fillText('NEON CORP',0,-56);
 x.fillStyle='#120a2a';x.fillRect(-18,-48,36,48);x.fillStyle='#00e5ff';x.fillRect(-20,-50,40,3);x.fillRect(-20,-50,3,50);x.fillRect(17,-50,3,50);
 x.fillStyle='#29adff';x.fillRect(-14,-44,12,44);x.fillRect(2,-44,12,44);x.fillStyle='#e8fbff';x.fillRect(-13,-44,3,44);x.fillRect(3,-44,3,44);
 x.fillStyle='#3b2f7a';x.fillRect(-2,-190,4,40);x.fillStyle=((performance.now()/400|0)%2)?'#ff004d':'#5a0020';x.fillRect(-3,-194,6,6);x.restore()}
// visors and mohawks on the gunmen, a spiked helmet for the Enforcer
function stageHat2(f){if(f.dead||f.hp<=0)return;var hx=f.x,hy=f.y-45;
 if(f.boss){x.fillStyle='#14082e';x.fillRect(hx-18,hy-4,36,6);x.fillRect(hx-12,hy-16,24,13);x.fillStyle='#00e5ff';x.fillRect(hx-18,hy-4,36,2);x.fillRect(hx-10,hy-10,20,3);
  x.fillStyle='#ff2bd6';x.fillRect(hx-2,hy-24,4,9);x.fillRect(hx-7,hy-20,14,3);x.fillStyle='#ff004d';x.fillRect(hx-1,hy-27,2,3)}
 else{x.fillStyle='#ff2bd6';x.fillRect(hx-2,hy-8,4,7);x.fillRect(hx-6,hy-5,4,4);x.fillRect(hx+2,hy-5,4,4);x.fillStyle='#00e5ff';x.fillRect(hx-8,hy+4,16,3)}}
function neonThumb(cv){var c=cv.getContext('2d'),i;c.imageSmoothingEnabled=false;
 var sk=['#120a3a','#2a0f5c','#5b1b6e','#a02a7a'];for(i=0;i<4;i++){c.fillStyle=sk[i];c.fillRect(0,i*14,120,14)}
 c.fillStyle='#ffec27';c.beginPath();c.arc(84,34,14,0,6.3);c.fill();c.fillStyle='#ff77a8';for(i=0;i<5;i++)c.fillRect(70,30+i*5,28,2);
 c.fillStyle='#2a1450';[[0,30,14],[16,22,12],[30,34,10],[44,26,14],[60,32,12],[76,20,10],[90,28,14],[106,24,14]].forEach(function(b){c.fillRect(b[0],60-b[1],b[2],b[1]+8)});
 [[4,28,20],[30,38,18],[56,24,22],[86,34,18]].forEach(function(b,k){c.fillStyle='#120a2a';c.fillRect(b[0],62-b[1],b[2],b[1]+6);
  for(var wy=62-b[1]+4;wy<58;wy+=6)for(var wx=b[0]+3;wx<b[0]+b[2]-3;wx+=5)if(((wx*7+wy*3+k)%5)<2){c.fillStyle=['#ffec27','#29adff','#ff77a8'][(wx+wy)%3];c.fillRect(wx,wy,2,3)}});
 c.fillStyle='#0f0a24';c.fillRect(0,58,120,10);c.fillStyle='#ff2bd6';c.fillRect(0,58,120,2);c.fillStyle='#29adff';c.fillRect(0,60,120,1);
 c.fillStyle='#ffec27';for(i=0;i<120;i+=12)c.fillRect(i+2,64,6,1)}

// ===== STAGE 4: ROYAL KINGDOM (sunlit castle courtyard: stone ramparts, banners, fountains, the King at the Royal Keep) =====
var royStBgC=null;
function royalStageBgUrl(){if(royStBgC)return royStBgC;var c=document.createElement('canvas');c.width=512;c.height=260;var g=c.getContext('2d'),i,xx;
 function R(col,a,b,w,h){g.fillStyle=col;g.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h))}
 function tower(cx,w,top,bot,col,hi,roof){[-512,0,512].forEach(function(o){var x0=cx+o-w/2,k,ax=cx+o;R(col,x0,top,w,bot-top);R(hi,x0,top,3,bot-top);
  for(k=x0-3;k<x0+w+3-6;k+=10)R(col,k,top-8,6,8);R(col,x0-4,top-2,w+8,4);
  g.fillStyle=roof;g.beginPath();g.moveTo(x0-3,top-8);g.lineTo(ax,top-8-w*.9);g.lineTo(x0+w+3,top-8);g.closePath();g.fill();
  R('#3b2f2f',ax-1,top-8-w*.9-10,2,11);R('#e03030',ax+1,top-8-w*.9-10,9,4);R('#ffec27',ax+1,top-8-w*.9-10,9,1);
  R('#2a3560',ax-2,top+14,4,10)})}
 var sk=['#3d8ff0','#4da6ff','#6bb8ff','#8fcaff','#b0dcff','#c9e8ff','#dff3ff','#f0faff'];for(i=0;i<sk.length;i++)R(sk[i],0,i*26,512,26);
 g.fillStyle='rgba(255,246,168,.35)';g.beginPath();g.arc(420,58,44,0,6.3);g.fill();g.fillStyle='#fff6a8';g.beginPath();g.arc(420,58,30,0,6.3);g.fill();g.fillStyle='#ffec27';g.beginPath();g.arc(420,58,19,0,6.3);g.fill();
 [[30,40,58],[170,66,44],[300,28,66],[470,92,40]].forEach(function(q){R('#fff',q[0],q[1],q[2],9);R('#fff',q[0]+10,q[1]-6,q[2]-26,7);R('#e8f4ff',q[0]+4,q[1]+9,q[2]-12,4)});
 for(xx=0;xx<512;xx++){var h1=170+Math.round(Math.sin(xx/512*Math.PI*4)*10+Math.sin(xx/512*Math.PI*10+1)*4);R('#9ec1e6',xx,h1,1,260-h1)}
 tower(70,30,128,200,'#aab3c8','#c4cbdc','#2a5fd1');tower(250,44,100,200,'#aab3c8','#c4cbdc','#c23b3b');tower(420,28,138,200,'#aab3c8','#c4cbdc','#2a5fd1');
 R('#aab3c8',0,176,512,50);R('#c4cbdc',0,176,512,3);R('#8e96ab',0,222,512,4);
 for(xx=0;xx<512;xx+=16){R('#aab3c8',xx,166,10,10);R('#c4cbdc',xx,166,10,2);R('#8e96ab',xx+7,166,3,10)}
 for(xx=0;xx<512;xx+=8){var rw=((xx/8)|0)%6;if(rw===0){R('#8e96ab',xx,190,1,10);R('#8e96ab',xx,212,1,10)}}
 R('#8e96ab',0,188,512,1);R('#8e96ab',0,200,512,1);R('#8e96ab',0,212,512,1);
 [[150],[340],[500]].forEach(function(b){[-512,0,512].forEach(function(o){var bx=b[0]+o;R('#ffec27',bx-8,180,16,2);R('#c0182f',bx-7,182,14,26);for(var k=0;k<7;k++)R('#c0182f',bx-7+k,208+k,14-k*2,1);R('#ffec27',bx-3,190,6,2);R('#ffec27',bx-1,187,2,5)})});
 for(xx=0;xx<512;xx++){var h2=232+Math.round(Math.sin(xx/512*Math.PI*6+2)*4+Math.sin(xx/512*Math.PI*14)*2);R('#4a9a56',xx,h2,1,260-h2)}
 for(xx=0;xx<512;xx+=6){R('#6fbf73',xx,236+((xx*7)%9),3,2)}
 R('#3f7f4a',0,250,512,10);
 for(xx=0;xx<512;xx+=22){var fl=(xx*5)%4;R(['#ff77a8','#ffec27','#fff','#c23bff'][fl],xx+4,244+((xx*3)%7),3,3)}
 royStBgC=c.toDataURL();return royStBgC}
function royalStageBg(){var b=$('bg');b.style.backgroundColor='#4da6ff';b.style.backgroundImage='url('+royalStageBgUrl()+')'}
// ---- platforms: cobbled courtyard floor with a red carpet, stone battlement ledges with gold trim
function royalStagePlat(p,i){
 if(i&&(p.x>cam.x+W/cam.z/2+150||p.x+p.w<cam.x-W/cam.z/2-150))return;
 if(i===0){var x0=Math.max(0,Math.floor((cam.x-470)/24)*24),x1=Math.min(p.w,cam.x+470),bx,by,q;
  x.fillStyle='#6b6f80';x.fillRect(x0,p.y,x1-x0,GH+24);x.fillStyle='#565a6b';
  for(by=p.y+10;by<p.y+GH+24;by+=14){x.fillRect(x0,by,x1-x0,1);for(bx=x0+((((by-p.y)/14)|0)%2?0:12);bx<x1;bx+=24)x.fillRect(bx,by,1,14)}
  x.fillStyle='#9aa0b4';x.fillRect(x0,p.y,x1-x0,4);x.fillStyle='#d6dbea';x.fillRect(x0,p.y,x1-x0,1);
  var c0=Math.floor(x0/480)*480;for(;c0<x1;c0+=480){var cs=c0+80,cw=320;if(cs+cw<x0||cs>x1)continue;x.fillStyle='#a3123c';x.fillRect(cs,p.y,cw,5);x.fillStyle='#c0182f';x.fillRect(cs,p.y+5,cw,3);x.fillStyle='#ffec27';x.fillRect(cs,p.y,cw,1);x.fillRect(cs,p.y+4,cw,1)}
  for(bx=x0;bx<x1;bx+=24){q=(bx/24)|0;if(q%5===0){x.fillStyle='#4a9a56';x.fillRect(bx+8,p.y-2,2,3);x.fillRect(bx+11,p.y-3,2,4)}}
  return}
 royalPlat(p,i)}
// ---- scenery
function sc_rbanner(){var t=performance.now()/260,w=Math.round(Math.sin(t)*2);x.fillStyle='#3b2f2f';x.fillRect(-2,-124,4,124);x.fillStyle='#ffec27';x.fillRect(-4,-128,8,5);x.fillRect(-12,-118,24,3);
 x.fillStyle='#c0182f';x.fillRect(-10+w,-115,20,58);for(var k=0;k<10;k++)x.fillRect(-10+w+k,-57+k,20-k*2,1);
 x.fillStyle='#ffec27';x.fillRect(-5+w,-100,10,3);x.fillRect(-5+w,-95,2,5);x.fillRect(-1+w,-98,2,8);x.fillRect(3+w,-95,2,5)}
function sc_torch(){x.fillStyle='#3b3b4f';x.fillRect(-2,-58,4,58);x.fillRect(-9,-4,18,4);x.fillRect(-9,-66,18,8);x.fillStyle='#5f574f';x.fillRect(-9,-66,18,2);
 var t=performance.now()/90,f=Math.round(Math.sin(t)*2+Math.sin(t*1.7)*2);x.fillStyle='rgba(255,163,0,.16)';x.beginPath();x.arc(0,-78,26,0,6.3);x.fill();
 x.fillStyle='#ff004d';x.fillRect(-6,-74,12,8);x.fillStyle='#ffa300';x.fillRect(-5,-82-f,10,14+f);x.fillStyle='#ffec27';x.fillRect(-3,-78-f,6,10+f)}
function sc_statue(){x.fillStyle='#737b92';x.fillRect(-20,-10,40,10);x.fillStyle='#8e96ab';x.fillRect(-16,-26,32,16);x.fillStyle='#c9cfdf';x.fillRect(-16,-26,32,3);
 x.fillStyle='#b9c0d3';x.fillRect(-8,-66,16,40);x.fillRect(-7,-82,14,14);x.fillStyle='#8e96ab';x.fillRect(-7,-76,14,3);x.fillStyle='#5f6a85';x.fillRect(-4,-76,8,2);
 x.fillStyle='#c0182f';x.fillRect(-1,-90,3,9);x.fillStyle='#2a5fd1';x.fillRect(-18,-62,11,18);x.fillStyle='#ffec27';x.fillRect(-14,-60,3,14);x.fillRect(-17,-55,9,3);
 x.fillStyle='#c9cfdf';x.fillRect(10,-98,3,56);x.fillStyle='#ffec27';x.fillRect(7,-60,9,3)}
function sc_fount(){x.fillStyle='#737b92';x.fillRect(-38,-14,76,14);x.fillStyle='#8e96ab';x.fillRect(-36,-22,72,10);x.fillStyle='#c9cfdf';x.fillRect(-36,-22,72,3);
 x.fillStyle='#5cc3ff';x.fillRect(-30,-20,60,6);x.fillStyle='#bfe9ff';x.fillRect(-30,-20,60,1);
 x.fillStyle='#b9c0d3';x.fillRect(-5,-56,10,36);x.fillRect(-16,-60,32,6);x.fillStyle='#c9cfdf';x.fillRect(-16,-60,32,2);
 var t=performance.now()/200;for(var k=0;k<5;k++){var a=((t+k*.2)%1),dx=(k-2)*9;x.fillStyle='#bfe9ff';x.fillRect(Math.round(dx*(.4+a)),Math.round(-62-Math.sin(a*3.14)*16+a*a*30),3,3)}
 x.fillStyle='#5cc3ff';x.fillRect(-14,-52,4,2);x.fillRect(10,-52,4,2)}
function sc_hedge(s){x.save();x.scale(s,s);x.fillStyle='#2f7a45';x.fillRect(-32,-26,64,26);x.fillRect(-26,-32,52,8);x.fillStyle='#4fae5a';x.fillRect(-32,-26,64,3);x.fillRect(-26,-32,52,3);
 x.fillStyle='#276a3a';for(var k=-28;k<30;k+=10)x.fillRect(k,-14,4,12);
 [[-22,-20,'#ff77a8'],[-6,-26,'#ffec27'],[10,-18,'#fff'],[22,-24,'#c23bff'],[-14,-8,'#fff'],[4,-10,'#ff77a8']].forEach(function(f){x.fillStyle=f[2];x.fillRect(f[0],f[1],4,4)});x.restore()}
function sc_rtower(){x.fillStyle='#98a1b8';x.fillRect(-28,-130,56,130);x.fillStyle='#b4bbcf';x.fillRect(-28,-130,5,130);x.fillStyle='#7c859d';x.fillRect(22,-130,6,130);
 for(var by=-118;by<0;by+=14){x.fillRect(-28,by,56,1)}
 x.fillStyle='#98a1b8';x.fillRect(-34,-136,68,10);x.fillStyle='#b4bbcf';x.fillRect(-34,-136,68,2);
 for(var k=-34;k<30;k+=16){x.fillStyle='#b4bbcf';x.fillRect(k,-148,9,12);x.fillStyle='#7c859d';x.fillRect(k+6,-148,3,12)}
 x.fillStyle='#4a5272';x.fillRect(-16,-52,32,52);x.fillRect(-12,-60,24,10);x.fillStyle='#5a3d22';x.fillRect(-13,-50,26,50);x.fillRect(-9,-57,18,8);x.fillStyle='#3b2815';for(var q=-9;q<13;q+=6)x.fillRect(q,-50,2,50);
 x.fillStyle='#ffec27';x.fillRect(-4,-26,3,3);x.fillRect(2,-26,3,3);
 x.fillStyle='#1d2547';x.fillRect(-3,-104,6,20);x.fillRect(-3,-78,6,12);
 x.fillStyle='#3b2f2f';x.fillRect(-1,-174,2,28);var w=Math.round(Math.sin(performance.now()/250)*2);x.fillStyle='#e03030';x.fillRect(1,-174+w,14,6);x.fillStyle='#ffec27';x.fillRect(1,-174+w,14,1)}
function sc_chest(){x.fillStyle='#ffec27';x.fillRect(-26,-6,10,6);x.fillRect(-22,-10,10,4);x.fillRect(-30,-3,8,3);x.fillStyle='#ffa300';x.fillRect(-26,-3,4,3);x.fillRect(-20,-8,4,2);
 x.fillStyle='#7a3d22';x.fillRect(-14,-20,36,20);x.fillStyle='#ab5236';x.fillRect(-14,-32,36,12);x.fillRect(-12,-36,32,5);x.fillStyle='#5a2418';x.fillRect(-14,-21,36,2);
 x.fillStyle='#ffec27';x.fillRect(-14,-32,4,32);x.fillRect(18,-32,4,32);x.fillRect(2,-32,4,32);x.fillRect(-14,-21,36,2);x.fillStyle='#fff1e8';x.fillRect(2,-24,4,5);
 var tw=((performance.now()/300)|0)%4;x.fillStyle='#fff';x.fillRect(-24+tw*14,-14-tw*4,2,2);x.fillRect(-23+tw*14,-16-tw*4,1,6)}
function sc_keep(s){x.save();x.scale(s,s);
 x.fillStyle='#98a1b8';x.fillRect(-110,-112,220,112);x.fillStyle='#7c859d';for(var by=-98;by<0;by+=14){x.fillRect(-110,by,220,1);for(var bx=-110+(((by+98)/14)%2?0:10);bx<110;bx+=20)x.fillRect(bx,by,1,14)}
 x.fillStyle='#b4bbcf';x.fillRect(-110,-112,220,3);
 for(var k=-110;k<100;k+=22){x.fillStyle='#98a1b8';x.fillRect(k,-124,14,12);x.fillStyle='#b4bbcf';x.fillRect(k,-124,14,2)}
 [-1,1].forEach(function(d){var tx=d*104;x.fillStyle='#98a1b8';x.fillRect(tx-22,-196,44,196);x.fillStyle='#b4bbcf';x.fillRect(tx-22,-196,5,196);x.fillStyle='#7c859d';x.fillRect(tx+16,-196,6,196);
  x.fillStyle='#c23b3b';x.beginPath();x.moveTo(tx-28,-204);x.lineTo(tx,-250);x.lineTo(tx+28,-204);x.closePath();x.fill();x.fillStyle='rgba(0,0,0,.18)';x.beginPath();x.moveTo(tx,-250);x.lineTo(tx+28,-204);x.lineTo(tx+2,-204);x.closePath();x.fill();
  x.fillStyle='#ffec27';x.fillRect(tx-1,-258,3,10);x.fillStyle='#1d2547';x.fillRect(tx-4,-168,8,22);x.fillRect(tx-4,-120,8,16)});
 x.fillStyle='#98a1b8';x.fillRect(-52,-176,104,70);x.fillStyle='#b4bbcf';x.fillRect(-52,-176,104,3);
 for(var k2=-52;k2<46;k2+=20){x.fillStyle='#b4bbcf';x.fillRect(k2,-188,12,12);x.fillStyle='#7c859d';x.fillRect(k2+8,-188,4,12)}
 x.fillStyle='#2a5fd1';x.beginPath();x.moveTo(-34,-188);x.lineTo(0,-232);x.lineTo(34,-188);x.closePath();x.fill();x.fillStyle='#ffec27';x.fillRect(-1,-242,3,12);
 var w=Math.round(Math.sin(performance.now()/220)*2);x.fillStyle='#e03030';x.fillRect(2,-242+w,16,6);
 x.fillStyle='#ffec27';x.fillRect(-26,-146,52,16);x.fillStyle='#3b2815';x.textAlign='center';x.font="bold 8px 'Press Start 2P',monospace";x.fillText('ROYAL KEEP',0,-134);
 x.fillStyle='#4a5272';x.fillRect(-26,-96,52,96);x.fillRect(-20,-106,40,12);x.fillStyle='#1d2547';x.fillRect(-22,-92,44,92);x.fillRect(-16,-102,32,12);
 x.fillStyle='#5a3d22';x.fillRect(-20,-90,40,90);x.fillStyle='#3b2815';for(var q=-16;q<20;q+=8)x.fillRect(q,-90,2,90);x.fillStyle='#ffec27';x.fillRect(-5,-44,3,3);x.fillRect(3,-44,3,3);
 x.fillStyle='#c0182f';x.fillRect(-90,-96,18,40);x.fillRect(72,-96,18,40);x.fillStyle='#ffec27';x.fillRect(-84,-82,6,3);x.fillRect(78,-82,6,3);x.restore()}
// steel helmets with red plumes on the guards, a jeweled gold crown for the King
function stageHat3(f){if(f.dead||f.hp<=0)return;var hx=f.x,hy=f.y-45;
 if(f.boss){x.fillStyle='#ffec27';x.fillRect(hx-13,hy-6,26,7);x.fillRect(hx-13,hy-14,5,9);x.fillRect(hx-3,hy-18,6,13);x.fillRect(hx+8,hy-14,5,9);
  x.fillStyle='#ffa300';x.fillRect(hx-13,hy-1,26,2);x.fillStyle='#ff004d';x.fillRect(hx-2,hy-4,4,3);x.fillStyle='#29adff';x.fillRect(hx-10,hy-4,3,3);x.fillRect(hx+7,hy-4,3,3);
  x.fillStyle='#fff1e8';x.fillRect(hx-1,hy-21,2,3)}
 else{x.fillStyle='#c9cfdf';x.fillRect(hx-7,hy-7,14,8);x.fillStyle='#e8ecf5';x.fillRect(hx-7,hy-7,14,2);x.fillStyle='#5f6a85';x.fillRect(hx-7,hy,14,2);
  x.fillStyle='#c0182f';x.fillRect(hx-1,hy-14,3,7);x.fillRect(hx-3,hy-12,3,3)}}
function royalThumb(cv){var c=cv.getContext('2d'),i;c.imageSmoothingEnabled=false;
 var sk=['#3d8ff0','#6bb8ff','#b0dcff','#dff3ff'];for(i=0;i<4;i++){c.fillStyle=sk[i];c.fillRect(0,i*14,120,14)}
 c.fillStyle='#fff6a8';c.beginPath();c.arc(98,14,10,0,6.3);c.fill();c.fillStyle='#ffec27';c.beginPath();c.arc(98,14,6,0,6.3);c.fill();
 c.fillStyle='#fff';c.fillRect(12,10,22,4);c.fillRect(16,7,12,4);c.fillRect(56,20,18,4);
 c.fillStyle='#9ec1e6';c.fillRect(0,36,120,22);
 c.fillStyle='#aab3c8';c.fillRect(0,38,120,22);c.fillStyle='#c4cbdc';c.fillRect(0,38,120,2);for(i=0;i<120;i+=8){c.fillRect(i,34,5,4)}
 c.fillStyle='#98a1b8';c.fillRect(8,22,14,38);c.fillRect(98,24,14,36);c.fillRect(44,14,32,46);
 c.fillStyle='#b4bbcf';c.fillRect(8,22,2,38);c.fillRect(98,24,2,36);c.fillRect(44,14,3,46);
 for(i=44;i<76;i+=8)c.fillRect(i,10,5,5);for(i=8;i<22;i+=6)c.fillRect(i,18,4,4);for(i=98;i<112;i+=6)c.fillRect(i,20,4,4);
 c.fillStyle='#2a5fd1';c.beginPath();c.moveTo(6,18);c.lineTo(15,4);c.lineTo(24,18);c.fill();c.beginPath();c.moveTo(96,20);c.lineTo(105,6);c.lineTo(114,20);c.fill();
 c.fillStyle='#c23b3b';c.beginPath();c.moveTo(42,10);c.lineTo(60,-4);c.lineTo(78,10);c.fill();
 c.fillStyle='#ffec27';c.fillRect(59,-4,2,6);c.fillStyle='#e03030';c.fillRect(61,-3,8,3);
 c.fillStyle='#1d2547';c.fillRect(54,42,12,18);c.fillRect(56,38,8,6);c.fillStyle='#5a3d22';c.fillRect(55,44,10,16);c.fillRect(57,40,6,5);
 c.fillStyle='#c0182f';c.fillRect(28,42,5,14);c.fillRect(86,42,5,14);c.fillStyle='#ffec27';c.fillRect(28,42,5,1);c.fillRect(86,42,5,1);
 c.fillStyle='#6b6f80';c.fillRect(0,58,120,10);c.fillStyle='#9aa0b4';c.fillRect(0,58,120,2);c.fillStyle='#a3123c';c.fillRect(34,58,52,3);c.fillStyle='#ffec27';c.fillRect(34,58,52,1)}
// ===== STAGE 5: FROSTBITE PEAK (arctic night: aurora sky, snowy pines, ice ledges, the Yeti at the Frost Lodge) =====
var STG5={
 PL0:STG4.PL0,
 FOES0:STG4.FOES0.map(function(d,i){return [d[0],d[1],(d[2]===0&&i%2===0)?15:d[2],Math.round(d[3]*1.15)]}),
 PROPS0:[['pine',560,1],['snowman',800,1],['igloo',1050,1],['ices',1300,1],['pine',1600,1.3],['sled',1850,1],['snowman',2100,1],['ices',2400,1.2],['pine',2650,1],['igloo',2950,1],['sled',3200,1],['pine',3450,1.2],['snowman',3700,1],['ices',4000,1],['igloo',4300,1],['pine',4550,1.3],['snowman',4800,1],['sled',5100,1],['ices',5350,1],['pine',5650,1.2],['igloo',5900,1],['pine',6150,1]],
 TW:[15,12,5,10,9,13,15,4],SW:{0:15,1:10,4:9,5:13,6:6,9:5,10:12,12:12,13:13,15:15},HM:[1.45,1.65,1.9,2.2],bossProp:'lodge'};
var frzStBgC=null;
function frostStageBgUrl(){if(frzStBgC)return frzStBgC;var c=document.createElement('canvas');c.width=512;c.height=260;var g=c.getContext('2d'),i,xx;
 function R(col,a,b,w,h){g.fillStyle=col;g.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h))}
 var sk=['#0b1030','#101a44','#162458','#1d3068','#274080','#31528f','#3d6a9c','#4d83a8'];for(i=0;i<sk.length;i++)R(sk[i],0,i*26,512,26);
 for(i=0;i<46;i++){var sx=(i*89+13)%512,sy=(i*53+7)%120;R(i%5===0?'#ffffff':'#bcd4ff',sx,sy,i%7===0?2:1,i%7===0?2:1)}
 for(xx=0;xx<512;xx+=2){var ay=60+Math.round(Math.sin(xx/512*Math.PI*4)*14+Math.sin(xx/512*Math.PI*10)*5);R('rgba(80,255,170,.16)',xx,ay,2,34);R('rgba(120,255,210,.20)',xx,ay+6,2,14);R('rgba(190,120,255,.12)',xx,ay+30,2,18)}
 g.fillStyle='rgba(232,246,255,.25)';g.beginPath();g.arc(96,52,30,0,6.3);g.fill();g.fillStyle='#e8f6ff';g.beginPath();g.arc(96,52,21,0,6.3);g.fill();g.fillStyle='#c8dcf0';g.beginPath();g.arc(90,48,4,0,6.3);g.fill();g.beginPath();g.arc(103,57,3,0,6.3);g.fill();
 function mtn(cx,top,hw,col,cap,base){[-512,0,512].forEach(function(o){var a=cx+o;g.fillStyle=col;g.beginPath();g.moveTo(a-hw,base);g.lineTo(a,top);g.lineTo(a+hw,base);g.closePath();g.fill();g.fillStyle=cap;g.beginPath();g.moveTo(a-hw*.34,top+(base-top)*.34);g.lineTo(a,top);g.lineTo(a+hw*.34,top+(base-top)*.34);g.lineTo(a+hw*.12,top+(base-top)*.28);g.lineTo(a,top+(base-top)*.38);g.lineTo(a-hw*.14,top+(base-top)*.3);g.closePath();g.fill()})}
 mtn(60,110,92,'#3d5a8a','#e8f6ff',200);mtn(190,84,110,'#35527f','#e8f6ff',200);mtn(330,118,84,'#3d5a8a','#e8f6ff',200);mtn(450,96,100,'#35527f','#e8f6ff',200);
 for(xx=0;xx<512;xx++){var h1=186+Math.round(Math.sin(xx/512*Math.PI*4)*8+Math.sin(xx/512*Math.PI*12+1)*3);R('#9fc3e6',xx,h1,1,260-h1)}
 for(xx=0;xx<512;xx+=16){var th=18+((xx*7)%11),tx=xx+((xx*5)%7);g.fillStyle='#143a40';g.beginPath();g.moveTo(tx-8,222);g.lineTo(tx,222-th);g.lineTo(tx+8,222);g.closePath();g.fill();g.fillStyle='#e8f6ff';g.beginPath();g.moveTo(tx-4,222-th*.45);g.lineTo(tx,222-th);g.lineTo(tx+4,222-th*.45);g.closePath();g.fill()}
 for(xx=0;xx<512;xx++){var h2=226+Math.round(Math.sin(xx/512*Math.PI*6+2)*4+Math.sin(xx/512*Math.PI*14)*2);R('#d4eaf9',xx,h2,1,260-h2)}
 for(xx=0;xx<512;xx+=6){R('#ffffff',xx,230+((xx*7)%9),3,2)}
 R('#bfe0f7',0,250,512,10);
 frzStBgC=c.toDataURL();return frzStBgC}
function frostStageBg(){var b=$('bg');b.style.backgroundColor='#101a44';b.style.backgroundImage='url('+frostStageBgUrl()+')'}
// ---- platforms: packed-snow ground with ice cracks, glassy ice-slab ledges with icicles
function frostStagePlat(p,i){
 if(i&&(p.x>cam.x+W/cam.z/2+150||p.x+p.w<cam.x-W/cam.z/2-150))return;
 if(i===0){var x0=Math.max(0,Math.floor((cam.x-470)/24)*24),x1=Math.min(p.w,cam.x+470),bx,by,q;
  x.fillStyle='#3b4a6b';x.fillRect(x0,p.y,x1-x0,GH+24);x.fillStyle='#2f3c5a';
  for(by=p.y+12;by<p.y+GH+24;by+=14){for(bx=x0+((((by-p.y)/14)|0)%2?0:12);bx<x1;bx+=48)x.fillRect(bx,by,22,1)}
  x.fillStyle='#e8f6ff';x.fillRect(x0,p.y,x1-x0,5);x.fillStyle='#ffffff';x.fillRect(x0,p.y,x1-x0,2);x.fillStyle='#b7ecff';x.fillRect(x0,p.y+5,x1-x0,2);
  for(bx=x0;bx<x1;bx+=24){q=(bx/24)|0;if(q%4===0){x.fillStyle='#e8f6ff';x.fillRect(bx+5,p.y-2,12,3);x.fillStyle='#ffffff';x.fillRect(bx+7,p.y-3,8,1)}}
  return}
 x.fillStyle='rgba(0,0,0,.16)';x.fillRect(p.x+4,p.y+12,p.w-8,3);
 x.fillStyle='#5fb6e6';x.fillRect(p.x,p.y,p.w,10);x.fillStyle='#8fdcff';x.fillRect(p.x,p.y,p.w,7);x.fillStyle='#e8f6ff';x.fillRect(p.x,p.y,p.w,4);x.fillStyle='#ffffff';x.fillRect(p.x,p.y,p.w,1);
 x.fillStyle='#b7ecff';x.fillRect(p.x,p.y,3,10);x.fillRect(p.x+p.w-3,p.y,3,10);
 for(var dx=p.x+8;dx<p.x+p.w-6;dx+=16){var ih=4+((dx*7)%7);x.fillStyle='#b7ecff';x.fillRect(dx,p.y+10,3,ih);x.fillStyle='#e8f6ff';x.fillRect(dx+1,p.y+10+ih,1,2)}}
// ---- scenery
function sc_pine(s){x.save();x.scale(s,s);x.fillStyle='#4a3020';x.fillRect(-4,-16,8,16);
 [[-18,34,40],[-44,28,38],[-68,21,34]].forEach(function(q){x.fillStyle='#1f5f4a';x.beginPath();x.moveTo(-q[1],q[0]);x.lineTo(0,q[0]-q[2]);x.lineTo(q[1],q[0]);x.closePath();x.fill();x.fillStyle='#e8f6ff';x.beginPath();x.moveTo(-q[1]*.55,q[0]-q[2]*.45);x.lineTo(0,q[0]-q[2]);x.lineTo(q[1]*.55,q[0]-q[2]*.45);x.closePath();x.fill()});x.restore()}
function sc_snowman(){x.fillStyle='#e8f6ff';[[0,-14,15],[0,-38,11],[0,-55,8]].forEach(function(q){x.beginPath();x.arc(q[0],q[1],q[2],0,6.3);x.fill()});
 x.fillStyle='#b7ecff';x.fillRect(-12,-18,24,3);x.fillStyle='#1d2f4f';x.fillRect(-4,-58,2,2);x.fillRect(2,-58,2,2);x.fillRect(-2,-40,3,3);x.fillRect(-2,-30,3,3);
 x.fillStyle='#ff8a3d';x.fillRect(0,-55,10,3);x.fillStyle='#4a3020';x.fillRect(-26,-46,16,2);x.fillRect(10,-44,16,2);
 x.fillStyle='#1d2f4f';x.fillRect(-9,-68,18,3);x.fillRect(-6,-78,12,10);x.fillStyle='#ff004d';x.fillRect(-6,-71,12,2)}
function sc_igloo(s){x.save();x.scale(s,s);x.fillStyle='#d6ecff';x.beginPath();x.arc(0,0,44,Math.PI,0);x.fill();
 x.fillStyle='#b7d8f2';for(var k=0;k<4;k++)x.fillRect(-44+k*5,-8-k*10,88-k*10,1);for(var k2=-30;k2<=30;k2+=15){x.fillRect(k2,-34,1,12);x.fillRect(k2+7,-16,1,10)}
 x.fillStyle='#1d2f4f';x.fillRect(-11,-20,22,20);x.beginPath();x.arc(0,-20,11,Math.PI,0);x.fill();x.fillStyle='#8fdcff';x.fillRect(-14,-23,3,23);x.fillRect(11,-23,3,23);
 x.fillStyle='#e8f6ff';x.fillRect(-46,-3,92,3);x.restore()}
function sc_ices(s){x.save();x.scale(s,s);[[-18,22,9],[-4,44,12],[12,30,10],[24,16,7]].forEach(function(q){x.fillStyle='#8fdcff';x.beginPath();x.moveTo(q[0]-q[2],0);x.lineTo(q[0],-q[1]);x.lineTo(q[0]+q[2],0);x.closePath();x.fill();x.fillStyle='#d6f3ff';x.beginPath();x.moveTo(q[0]-q[2],0);x.lineTo(q[0],-q[1]);x.lineTo(q[0]-q[2]*.2,0);x.closePath();x.fill()});x.restore()}
function sc_sled(){x.fillStyle='#4a3020';x.fillRect(-26,-6,52,3);x.fillRect(-26,-12,3,9);x.fillRect(23,-12,3,9);x.fillStyle='#b7ecff';x.fillRect(-30,-4,6,2);x.fillRect(-32,-8,3,5);
 x.fillStyle='#ab5236';x.fillRect(-18,-24,22,18);x.fillStyle='#ffa300';x.fillRect(-18,-16,22,3);x.fillStyle='#e8f6ff';x.fillRect(-18,-24,22,3);x.fillStyle='#29adff';x.fillRect(8,-20,12,14);x.fillStyle='#e8f6ff';x.fillRect(8,-20,12,3)}
function sc_lodge(s){x.save();x.scale(s,s);
 x.fillStyle='#6b4a2b';x.fillRect(-100,-96,200,96);x.fillStyle='#4f3520';for(var ly=-86;ly<0;ly+=12)x.fillRect(-100,ly,200,2);x.fillStyle='#8a6038';x.fillRect(-100,-96,200,3);
 x.fillStyle='#737b92';x.fillRect(48,-172,18,52);x.fillStyle='#e8f6ff';x.fillRect(46,-176,22,6);
 x.fillStyle='#3a4a6b';x.beginPath();x.moveTo(-116,-96);x.lineTo(0,-168);x.lineTo(116,-96);x.closePath();x.fill();
 x.fillStyle='#e8f6ff';x.beginPath();x.moveTo(-116,-96);x.lineTo(0,-168);x.lineTo(116,-96);x.lineTo(104,-96);x.lineTo(0,-156);x.lineTo(-104,-96);x.closePath();x.fill();
 var t=performance.now()/500;x.fillStyle='rgba(232,246,255,.5)';x.fillRect(52+Math.round(Math.sin(t)*3),-192,10,8);x.fillRect(56+Math.round(Math.sin(t+1)*4),-208,8,8);x.fillRect(60+Math.round(Math.sin(t+2)*5),-222,6,6);
 x.fillStyle='#2a1a0e';x.fillRect(-14,-52,28,52);x.fillStyle='#ffa300';x.fillRect(-60,-72,24,22);x.fillRect(36,-72,24,22);x.fillStyle='#3a2a1a';x.fillRect(-49,-72,2,22);x.fillRect(47,-72,2,22);x.fillRect(-60,-62,24,2);x.fillRect(36,-62,24,2);
 x.fillStyle='#8fdcff';x.fillRect(-52,-92,104,14);x.fillStyle='#1d2f4f';x.textAlign='center';x.font="bold 7px 'Press Start 2P',monospace";x.fillText('FROST LODGE',0,-82);
 x.fillStyle='#e8f6ff';x.fillRect(-100,-100,200,4);x.restore()}
function stageHat4(f){if(f.dead||f.hp<=0)return;var hx=f.x,hy=f.y-45;
 if(f.boss){x.fillStyle='#e8f6ff';x.fillRect(hx-14,hy-8,28,9);x.fillStyle='#b7ecff';x.fillRect(hx-14,hy-2,28,3);x.fillStyle='#8fdcff';x.fillRect(hx-17,hy-17,5,11);x.fillRect(hx+12,hy-17,5,11);x.fillRect(hx-3,hy-21,6,13);
  x.fillStyle='#ffffff';x.fillRect(hx-17,hy-17,2,11);x.fillRect(hx+12,hy-17,2,11);x.fillStyle='#ff004d';x.fillRect(hx-5,hy-4,3,2);x.fillRect(hx+3,hy-4,3,2)}
 else{x.fillStyle='#29adff';x.fillRect(hx-7,hy-6,14,7);x.fillStyle='#ffffff';x.fillRect(hx-8,hy,16,3);x.fillStyle='#e8f6ff';x.fillRect(hx-2,hy-10,4,4);x.fillStyle='#1d2f4f';x.fillRect(hx-7,hy-6,14,1)}}
function frostThumb(cv){var c=cv.getContext('2d'),i;c.imageSmoothingEnabled=false;
 var sk=['#0b1030','#182a5c','#274a86','#3d6a9c'];for(i=0;i<4;i++){c.fillStyle=sk[i];c.fillRect(0,i*14,120,14)}
 c.fillStyle='rgba(80,255,170,.22)';c.fillRect(0,12,120,8);c.fillStyle='rgba(190,120,255,.16)';c.fillRect(0,22,120,6);
 c.fillStyle='#ffffff';for(i=0;i<14;i++)c.fillRect((i*37+5)%120,(i*17)%24,1,1);
 c.fillStyle='#e8f6ff';c.beginPath();c.arc(100,13,7,0,6.3);c.fill();
 [[18,20,30],[60,8,38],[100,24,28]].forEach(function(m){c.fillStyle='#3d5a8a';c.beginPath();c.moveTo(m[0]-m[2],54);c.lineTo(m[0],m[1]);c.lineTo(m[0]+m[2],54);c.closePath();c.fill();c.fillStyle='#e8f6ff';c.beginPath();c.moveTo(m[0]-m[2]*.34,m[1]+(54-m[1])*.34);c.lineTo(m[0],m[1]);c.lineTo(m[0]+m[2]*.34,m[1]+(54-m[1])*.34);c.closePath();c.fill()});
 c.fillStyle='#d4eaf9';c.fillRect(0,50,120,18);
 c.fillStyle='#6b4a2b';c.fillRect(46,40,28,20);c.fillStyle='#3a4a6b';c.beginPath();c.moveTo(42,40);c.lineTo(60,28);c.lineTo(78,40);c.closePath();c.fill();c.fillStyle='#e8f6ff';c.fillRect(42,39,36,2);c.fillRect(60,30,8,2);
 c.fillStyle='#2a1a0e';c.fillRect(57,48,6,12);c.fillStyle='#ffa300';c.fillRect(49,44,5,5);c.fillRect(66,44,5,5);
 [[12,56,1],[28,58,.8],[96,56,1],[110,58,.8]].forEach(function(p){c.fillStyle='#1f5f4a';c.beginPath();c.moveTo(p[0]-7*p[2],p[1]);c.lineTo(p[0],p[1]-20*p[2]);c.lineTo(p[0]+7*p[2],p[1]);c.closePath();c.fill();c.fillStyle='#e8f6ff';c.fillRect(p[0]-2,p[1]-18*p[2],4,2)});
 c.fillStyle='#e8f6ff';c.fillRect(0,60,120,8);c.fillStyle='#ffffff';c.fillRect(0,60,120,1);c.fillStyle='#bfe0f7';c.fillRect(0,64,120,4)}
// everyone has to stay on screen: the side a living player has fallen off blinks red
function stageEdgeWarn(){if(stageDone||freeze)return;var L=0,R=0;
 var hu=[P].concat(allies).filter(function(e){return e&&!e.gone}),mn=1e9,ld=-1e9,sp=Math.max(240,W/cam.z-300);hu.forEach(function(e){if(e.x<mn)mn=e.x;if(!e.dead&&e.hp>0&&e.x>ld)ld=e.x});if(ld-mn>sp*.8){L=1;R=1}
 if(!L&&!R)return;var a=.18+.22*(Math.sin(performance.now()/110)*.5+.5),bw=Math.max(60,W*.12);x.save();
 [[L,0,1],[R,W,-1]].forEach(function(q){if(!q[0])return;var g=x.createLinearGradient(q[1],0,q[1]+q[2]*bw,0);g.addColorStop(0,'rgba(255,0,77,'+(a*2.2)+')');g.addColorStop(1,'rgba(255,0,77,0)');x.fillStyle=g;x.fillRect(q[2]>0?0:W-bw,0,bw,H)});x.restore()}
function bossCrown(f){var cx=f.x,cy=f.y;x.fillStyle='#000';x.fillRect(cx-11,cy-60,22,10);x.fillStyle='#ffec27';x.fillRect(cx-9,cy-52,18,4);x.fillRect(cx-9,cy-58,4,7);x.fillRect(cx-2,cy-61,4,10);x.fillRect(cx+5,cy-58,4,7);x.fillStyle='#ff004d';x.fillRect(cx-1,cy-51,2,2)}
function endBossBar(){var b=null;for(var i=0;i<foes.length;i++){var f=foes[i];if(f.eb&&!f.dead&&f.hp>0){b=f;break}}if(!b)return;var bw=260,bx=W/2-bw/2,by=20,tx='BOSS - WAVE '+wave;x.fillStyle='#000';x.fillRect(bx-3,by-3,bw+6,16);x.fillStyle='#5f574f';x.fillRect(bx,by,bw,10);x.fillStyle='#ffa300';x.fillRect(bx,by,bw*Math.max(0,Math.min(1,b.hp/(b.mx||1))),10);x.textAlign='center';x.font="bold 10px 'Press Start 2P',monospace";x.fillStyle='#000';x.fillText(tx,W/2+1,by+26);x.fillStyle='#fff1e8';x.fillText(tx,W/2,by+25)}
function bossDown(f){if(!NET.on&&!TUT.on)SLO.slow=1;var g=1000+wave*50;if(f.lk&&f.lk!==P&&f.lk.net&&NET.on)netGold(f.lk.net,g);else addGold(g);toast('BOSS DOWN!  +'+g+' GOLD');shake=Math.max(shake,.35)}
function stageBossBar(){
 var mw=300,mx=W/2-mw/2,my=12;x.fillStyle='#000';x.fillRect(mx-3,my-3,mw+6,12);x.fillStyle='#5f574f';x.fillRect(mx,my,mw,6);
 var pf=Math.max(0,Math.min(1,P.x/STG_FLAG));x.fillStyle='#29adff';x.fillRect(mx,my,mw*pf,6);
 for(var z=1;z<STG_SECN;z++){x.fillStyle='#000';x.fillRect(mx+mw*(z*STG_SEG/STG_FLAG)-1,my,2,6)}
  STG_MINIF.forEach(function(m){if(foes.indexOf(m)>=0){x.fillStyle='#ffa300';x.fillRect(mx+mw*(m.x/STG_FLAG)-2,my-2,4,10)}});stagePend.forEach(function(d){if(d.mini){x.fillStyle='#ffa300';x.fillRect(mx+mw*(d.x/STG_FLAG)-2,my-2,4,10)}});
 x.fillStyle='#ffec27';x.fillRect(mx+mw-3,my-3,6,12);x.fillStyle='#ff004d';x.fillRect(mx+mw*(STG_BOSSX/STG_FLAG)-2,my-2,4,10);
 x.fillStyle='#fff1e8';x.fillRect(mx+mw*pf-2,my-4,4,14);
 STG_MINIF.forEach(function(m){if(m.zz||m.hp<=0||stageDone||foes.indexOf(m)<0)return;var bw=220,bx=W/2-bw/2,by=44;x.fillStyle='#000';x.fillRect(bx-3,by-3,bw+6,16);x.fillStyle='#5f574f';x.fillRect(bx,by,bw,10);x.fillStyle='#ffa300';x.fillRect(bx,by,bw*Math.max(0,m.hp/m.mx),10);x.textAlign='center';x.font="bold 10px 'Press Start 2P',monospace";x.fillStyle='#000';x.fillText('THE BRUTE',W/2+1,by+26);x.fillStyle='#fff1e8';x.fillText('THE BRUTE',W/2,by+25)});
 var b=stageBoss;if(!b||b.zz||b.hp<=0||stageDone||foes.indexOf(b)<0)return;
 var bw=260,bx=W/2-bw/2,by=44;x.fillStyle='#000';x.fillRect(bx-3,by-3,bw+6,16);x.fillStyle='#5f574f';x.fillRect(bx,by,bw,10);x.fillStyle=['#ffec27','#ff8a3d','#00e5ff','#c23bff','#8fdcff','#ff7a59','#ff6fc8'][stageLvl|0];x.fillRect(bx,by,bw*Math.max(0,b.hp/b.mx),10);
 x.textAlign='center';x.font="bold 10px 'Press Start 2P',monospace";x.fillStyle='#000';x.fillText(['THE FARMER','THE OUTLAW','THE ENFORCER','THE KING','THE YETI','THE BARON','THE PRINCESS'][stageLvl|0],W/2+1,by+26);x.fillStyle='#fff1e8';x.fillText(['THE FARMER','THE OUTLAW','THE ENFORCER','THE KING','THE YETI','THE BARON','THE PRINCESS'][stageLvl|0],W/2,by+25)}

function layout(){
 W=Math.round(Math.max(480,Math.min(3000,H*innerWidth/innerHeight))/4)*4;
 WW=Math.round(W*(rngMap()?3:mapSel===1?3:mapSel===9?4:mapSel===2?2:mapSel===3?1.8:mapSel===4?1.7:mapSel===5||mapSel===6||mapSel===7||mapSel===8||mapSel===11||mapSel===12?1.8:1.5)/4)*4;camMin=W/WW;cv.width=W*RS;cv.height=H*RS;
 WB=mapSel===1||mapSel===9?560:mapSel===2||mapSel===3||mapSel===4||mapSel===5||mapSel===6||mapSel===7||mapSel===8||mapSel===11||mapSel===12?476:456;plats=[{x:0,y:GY,w:WW}];if(stageOn){stageMap();return}if(rngMap()){rangePlats();return}var pk=0,fx=Math.max(1,WW/1200);if(mapSel===1){bigPlats();return}if(mapSel===2){planePlats();return}if(mapSel===3){icePlats();return}if(mapSel===4){royalPlats();return}if(mapSel===5){skyPlats();return}if(mapSel===6){lavaPlats();return}if(mapSel===7){constPlats();return}if(mapSel===8){hallPlats();return}if(mapSel===9){sprawlPlats();return}if(mapSel===11){boatPlats();return}if(mapSel===12){shockPlats();return}
 [[320,-420,-200,200,420],[230,-310,-110,110,310],[150,-420,-210,0,210,420],[70,-300,-100,100,300]].forEach(function(r){for(var i=1;i<r.length;i++){var pw=63*(platMul[pk++]||1);plats.push({x:Math.max(0,Math.min(WW-pw,Math.round(WW/2+r[i]*fx-pw/2))),y:r[0],w:pw})}})}
var WEAPONS=[
 {n:'1911',d:'Hard-hitting .45. Two shots drop a foe.',cd:.32,dmg:115,sp:850,life:1.2,pel:1,spr:.02,kick:60},
 {n:'AK-47',d:'Strong, fast and a little wild.',cd:.11,dmg:22,sp:900,life:1.1,pel:1,spr:.08,kick:35},
 {n:'Thompson',d:'50-round drum. Chews through foes.',cd:.075,dmg:15,sp:800,life:1,pel:1,spr:.14,kick:25},
 {n:'Stinger',d:'Tiny SMG. Super fast, low damage.',cd:.06,dmg:22.86,sp:860,life:.9,pel:1,spr:.12,kick:15},
 {n:'Pump Gauge',d:'Pump shotgun. Brutal up close.',cd:.85,dmg:20,sp:760,life:.32,pel:6,spr:.34,kick:280},
 {n:'Burst Pistol',d:'Burst pistol. 3 shots per pull.',cd:.5,dmg:48,sp:840,life:1.1,pel:1,spr:.05,kick:45,burst:3},
 {n:'Sniper',d:'Heavy rifle. Huge damage and pierces, but it takes two hits to kill. Slow cycle, 1 round, long reload.',cd:1.5,dmg:120,sp:1500,life:1,pel:1,spr:0,kick:320,pierce:1},
 {n:'Katana',d:'Melee blade. Lunges, cuts through foes and slices bullets out of the air. R = air slice.',cd:.5,dmg:90,sp:520,life:.12,pel:1,spr:0,kick:0,pierce:1,melee:1,lg:200},
 {n:'Sledge',d:'Huge slow hammer. Wind-up, then a crushing blow that launches foes. R = air slice.',cd:.95,dmg:260,sp:520,life:.12,pel:1,spr:0,kick:0,pierce:1,melee:1,hammer:1,kb:420,lg:140},
 {n:'Burst Rifle',d:'Burst rifle. 3 harder-hitting shots per pull, more range and a bigger mag.',cd:.55,dmg:30,sp:920,life:1.25,pel:1,spr:.04,kick:40,burst:3},
 {n:'Minigun',d:'Spinning barrels. Shreds everything, huge 200-round belt, slow reload.',cd:.045,dmg:12,sp:880,life:1,pel:1,spr:.17,kick:14},
 {n:'Plinker',d:'Free full-auto toy. Rapid fire, decent damage, tiny 20-round mag.',cd:.07,dmg:39,sp:840,life:.8,pel:1,spr:.13,kick:12},
 {n:'Laser Rifle',d:'Energy rifle. Fast red bolts, dead-on accuracy and solid damage. 25-shot cell, fires 12 bolts a second.',cd:.0833,dmg:34,sp:1500,life:1,pel:1,spr:.004,kick:20,laser:1},
 {n:'Bolt Rifle',d:'Bolt-action rifle. 5 rounds, long bolt cycle. Each hit takes a third of a full health bar and pierces.',cd:1,dmg:34,sp:1700,life:1,pel:1,spr:0,kick:220,pierce:1},
 {n:'Flamethrower',d:'Short-range fire stream. Passes through foes and sets them on fire for burn damage. 150-round tank.',cd:.05,dmg:10,sp:430,life:.42,pel:1,spr:.3,kick:4,pierce:1,flame:1},
 {n:'Acid Gun',d:'Lobs acid globs. No direct damage: poisons for 40 damage per second. Globs that miss and hit the floor leave acid pools.',cd:.38,dmg:0,sp:700,life:1.6,pel:1,spr:.05,kick:30,acid:1},
 {n:'Spreader',d:'Fires a slug that bursts into 5 shots after 1 second, or the moment it hits someone. Each fragment does 1/5 damage.',cd:.083,dmg:26,sp:450,life:1,pel:1,spr:.05,kick:12,split:1},
 {n:'Snowball Launcher',d:'Lobs fluffy snowballs in an arc. Every hit takes one bar (10%) of health. 24-ball hopper and a cold puff of snow on every hit.',cd:.22,dmg:18,sp:640,life:1.8,pel:1,spr:.05,kick:22,snow:1},
 {n:'Spear',d:'Long-reach thrust. Pokes foes from afar, lunges forward and pierces everything in a line. Cannot deflect bullets. R = air slice.',cd:.42,dmg:80,sp:760,life:.15,pel:1,spr:0,kick:0,pierce:1,melee:1,lg:260,nodf:1,rr:[-.1,0,.1]},
 {n:'Scythe',d:'Reaper scythe. Swings 4 times a second for 30 damage a hit in a wide sweeping arc, and lets you dash in mid-air (once per jump). Cannot deflect bullets. R = air slice.',cd:.25,dmg:60,sp:520,life:.14,pel:1,spr:0,kick:0,pierce:1,melee:1,lg:170,nodf:1,fd:30,airdash:1,rr:[-.5,-.25,0,.25,.5]},
 {n:'Fists',d:'Bare knuckles. Always free. Quick punches with a short reach. R = air slice.',cd:.28,dmg:40,sp:440,life:.1,pel:1,spr:0,kick:0,pierce:1,melee:1,lg:110,nodf:1,rr:[-.2,0,.2]},
 {n:'RPG',d:'Rocket launcher. One rocket per reload. A direct hit takes a whole health bar, but the blast does less the farther you are from it, and it hurts YOU too. Slow reload.',cd:.7,dmg:0,sp:520,life:3,pel:1,spr:.01,kick:260,rk:1},
 {n:'Pumpkin Cannon',d:'Lobs pumpkins in an arc. They burst on impact in a spooky splash: a direct hit takes almost half a health bar, and anyone near the blast is hurt less the farther away they are. Safe for you, but the blast still shoves you. 6-pumpkin hopper.',cd:.55,dmg:0,sp:620,life:2.4,pel:1,spr:.03,kick:70,pk:1},
 {n:'Double Barrel',d:'Sawed-off two-shooter. Two shells, each a wide blast of 6 pellets that is brutal up close. Fire both barrels back to back, then a slow reload.',cd:.22,dmg:48,sp:760,life:.3,pel:6,spr:.4,kick:300},
 {n:'Raygun',d:'Retro alien raygun. Fires big green energy orbs that detonate on contact, or at the end of their flight, in an area blast. A direct hit does double damage, and the blast hurts less the farther you are from the center. Safe for you, but it still shoves you. 12-shot cell.',cd:.3,dmg:15,sp:900,life:1.1,pel:1,spr:.01,kick:40,rz:1},
 {n:'Auto Gauge',d:'Full-auto shotgun. Hold the trigger for 5 blasts a second, each 2/3 the damage of the Pump Gauge. Same tight, brutal-up-close range. 12-shell drum, slow reload.',cd:.2,dmg:13.33,sp:760,life:.32,pel:6,spr:.34,kick:90},
 {n:'Seeker',d:'Homing launcher. Every bullet curves after the nearest foe by itself. Hold the trigger to charge: you start with 1 bullet and gain 1 more for every second held, up to 5, then release to fire them all in a fan. Each bullet does 2/3 of a 1911 shot. Tap as fast as you can for rapid single shots, with no delay between taps. 20-round mag.',cd:.1,dmg:41,sp:640,life:2.6,pel:1,spr:0,kick:20,seek:1},
 {n:'Vacuum',d:'Hold fire to suck in foes. Anyone pulled into the nozzle takes 1/3 of their health, is held for 1 second, then gets blasted out in a cloud of dust and takes extra damage based on how hard they hit the ground. Infinite ammo. R = spit out a random junk object that hits as hard as a 1911.',cd:.05,dmg:0,sp:0,life:.1,pel:0,spr:0,kick:0,vac:1},
 {n:'Grenade Launcher',d:'Bouncing 40mm launcher. Lobs grenades in an arc that bounce off floors and walls, detonating on a direct hit or after 1.5s. Safe for you, shoves everyone nearby. 6-round drum.',cd:.45,dmg:0,sp:680,life:1.5,pel:1,spr:.03,kick:80,gl:1},
 {n:'Pulse Carbine',d:'Pinpoint carbine with near-zero spread like the Laser Rifle, fast fire rate and Stinger damage. 30-round mag.',cd:.116,dmg:22.86,sp:1350,life:1,pel:1,spr:.004,kick:16}];
var music=null;function musEl(){if(!music){music=new Audio('data:audio/mpeg;base64,'+B64G('MUSIC'));music.volume=.28;music.loop=true;music.volume=.55}return music}
// ---- NEON CITY MUSIC: "Neon City Battle", plays on the Neon City map in Endless and Duel (follows the map when waves swap it)

// Each song remembers where it stopped: leaving a level pauses its song, coming back picks up from that spot.
var MPOS={},MPST={};
function mpReset(){MPOS={};MPST={}}
function mpStart(k,src,buf){if(mgWait)return;var d=buf.duration||0,o=d>0?(MPOS[k]||0)%d:0;try{src.start(0,o)}catch(e){o=0;src.start(0)}MPST[k]={t:AC.currentTime,o:o,d:d}}
function mpSave(k){var m=MPST[k];MPST[k]=null;if(m&&m.d>0&&AC)MPOS[k]=(m.o+Math.max(0,AC.currentTime-m.t))%m.d}
var nnBuf=null,nnLoading=false,nnFail=false,nnSrc=null,nnGain=null,musKey='';
function nnKill(){if(nnSrc){mpSave('nn');try{nnSrc.stop()}catch(e){}try{nnSrc.disconnect()}catch(e){}nnSrc=null}}
function nnPlay(){if(!((!stageOn&&mapSel===1||stageOn&&stageLvl===2)&&!nnFail&&AC))return false;
 if(nnBuf){if(!nnSrc){nnSrc=AC.createBufferSource();nnSrc.buffer=nnBuf;nnSrc.loop=true;nnGain=AC.createGain();nnGain.gain.value=.59;nnSrc.connect(nnGain);nnGain.connect(AC.destination);mpStart('nn',nnSrc,nnBuf)}}
 else if(!nnLoading){nnLoading=true;try{decodeB64(B64G('NN'),function(b){nnBuf=b;nnLoading=false;resumeMusic()},function(){nnLoading=false;nnFail=true;resumeMusic()})}catch(e){nnLoading=false;nnFail=true}}
 if(AC.state==='suspended'){try{AC.resume()}catch(e){}}
 return true}
// ---- AIRPLANE MUSIC: "Afterburner", plays on the Airplane map in Endless and Duel (follows the map when waves swap it)

var afBuf=null,afLoading=false,afFail=false,afSrc=null,afGain=null;
function afKill(){if(afSrc){mpSave('af');try{afSrc.stop()}catch(e){}try{afSrc.disconnect()}catch(e){}afSrc=null}}
function afPlay(){if(!(!stageOn&&mapSel===2&&!afFail&&AC))return false;
  if(afBuf){if(!afSrc){afSrc=AC.createBufferSource();afSrc.buffer=afBuf;afSrc.loop=true;afGain=AC.createGain();afGain.gain.value=.54;afSrc.connect(afGain);afGain.connect(AC.destination);mpStart('af',afSrc,afBuf)}}
  else if(!afLoading){afLoading=true;try{decodeB64(B64G('AF'),function(b){afBuf=b;afLoading=false;resumeMusic()},function(){afLoading=false;afFail=true;resumeMusic()})}catch(e){afLoading=false;afFail=true}}
  if(AC.state==='suspended'){try{AC.resume()}catch(e){}}
  return true}
// ---- ICE KING'S ROOM MUSIC: "Frostbite Siege", plays on the Ice King's Room map in Endless and Duel (follows the map when waves swap it)

var fsBuf=null,fsLoading=false,fsFail=false,fsSrc=null,fsGain=null;
function fsKill(){if(fsSrc){mpSave('fs');try{fsSrc.stop()}catch(e){}try{fsSrc.disconnect()}catch(e){}fsSrc=null}}
function fsPlay(){if(!(((!stageOn&&mapSel===3)||(stageOn&&stageLvl===4))&&!fsFail&&AC))return false;
  if(fsBuf){if(!fsSrc){fsSrc=AC.createBufferSource();fsSrc.buffer=fsBuf;fsSrc.loop=true;fsGain=AC.createGain();fsGain.gain.value=.66;fsSrc.connect(fsGain);fsGain.connect(AC.destination);mpStart('fs',fsSrc,fsBuf)}}
  else if(!fsLoading){fsLoading=true;try{decodeB64(B64G('FS'),function(b){fsBuf=b;fsLoading=false;resumeMusic()},function(){fsLoading=false;fsFail=true;resumeMusic()})}catch(e){fsLoading=false;fsFail=true}}
  if(AC.state==='suspended'){try{AC.resume()}catch(e){}}
  return true}
// ---- ROYAL KINGDOM MUSIC: "The Last Arrow (Instrumental)", plays on the Royal Kingdom map in Endless and Duel (follows the map when waves swap it)

var rkBuf=null,rkLoading=false,rkFail=false,rkSrc=null,rkGain=null;
function rkKill(){if(rkSrc){mpSave('rk');try{rkSrc.stop()}catch(e){}try{rkSrc.disconnect()}catch(e){}rkSrc=null}}
function rkPlay(){if(!(((!stageOn&&mapSel===4)||(stageOn&&stageLvl===3))&&!rkFail&&AC))return false;
  if(rkBuf){if(!rkSrc){rkSrc=AC.createBufferSource();rkSrc.buffer=rkBuf;rkSrc.loop=true;rkGain=AC.createGain();rkGain.gain.value=.62;rkSrc.connect(rkGain);rkGain.connect(AC.destination);mpStart('rk',rkSrc,rkBuf)}}
  else if(!rkLoading){rkLoading=true;try{decodeB64(B64G('RK'),function(b){rkBuf=b;rkLoading=false;resumeMusic()},function(){rkLoading=false;rkFail=true;resumeMusic()})}catch(e){rkLoading=false;rkFail=true}}
  if(AC.state==='suspended'){try{AC.resume()}catch(e){}}
  return true}
// ---- RAINBOW SKIES MUSIC: "Prismatic Siege", plays on the Rainbow Skies map in Endless and Duel (follows the map when waves swap it)

var psBuf=null,psLoading=false,psFail=false,psSrc=null,psGain=null;
function psKill(){if(psSrc){mpSave('ps');try{psSrc.stop()}catch(e){}try{psSrc.disconnect()}catch(e){}psSrc=null}}
function psPlay(){if(!(((!stageOn&&mapSel===5)||(stageOn&&stageLvl===6))&&!psFail&&AC))return false;
  if(psBuf){if(!psSrc){psSrc=AC.createBufferSource();psSrc.buffer=psBuf;psSrc.loop=true;psGain=AC.createGain();psGain.gain.value=.6;psSrc.connect(psGain);psGain.connect(AC.destination);mpStart('ps',psSrc,psBuf)}}
  else if(!psLoading){psLoading=true;try{decodeB64(B64G('PS'),function(b){psBuf=b;psLoading=false;resumeMusic()},function(){psLoading=false;psFail=true;resumeMusic()})}catch(e){psLoading=false;psFail=true}}
  if(AC.state==='suspended'){try{AC.resume()}catch(e){}}
  return true}
// ---- LAVA FORGE MUSIC: "High-Stakes Combat (Cover)", plays on the Lava Forge map in Endless and Duel (follows the map when waves swap it)

var lfBuf=null,lfLoading=false,lfFail=false,lfSrc=null,lfGain=null;
function lfKill(){if(lfSrc){mpSave('lf');try{lfSrc.stop()}catch(e){}try{lfSrc.disconnect()}catch(e){}lfSrc=null}}
function lfPlay(){if(!(!stageOn&&mapSel===6&&!lfFail&&AC))return false;
  if(lfBuf){if(!lfSrc){lfSrc=AC.createBufferSource();lfSrc.buffer=lfBuf;lfSrc.loop=true;lfGain=AC.createGain();lfGain.gain.value=.6;lfSrc.connect(lfGain);lfGain.connect(AC.destination);mpStart('lf',lfSrc,lfBuf)}}
  else if(!lfLoading){lfLoading=true;try{decodeB64(B64G('LF'),function(b){lfBuf=b;lfLoading=false;resumeMusic()},function(){lfLoading=false;lfFail=true;resumeMusic()})}catch(e){lfLoading=false;lfFail=true}}
  if(AC.state==='suspended'){try{AC.resume()}catch(e){}}
  return true}
// ---- CONSTRUCTION SITE MUSIC: "Construction Zone Combat", plays on the Construction Site map in Endless and Duel (follows the map when waves swap it)

var czBuf=null,czLoading=false,czFail=false,czSrc=null,czGain=null;
function czKill(){if(czSrc){mpSave('cz');try{czSrc.stop()}catch(e){}try{czSrc.disconnect()}catch(e){}czSrc=null}}
function czPlay(){if(!(!stageOn&&mapSel===7&&!czFail&&AC))return false;
  if(czBuf){if(!czSrc){czSrc=AC.createBufferSource();czSrc.buffer=czBuf;czSrc.loop=true;czGain=AC.createGain();czGain.gain.value=.6;czSrc.connect(czGain);czGain.connect(AC.destination);mpStart('cz',czSrc,czBuf)}}
  else if(!czLoading){czLoading=true;try{decodeB64(B64G('CZ'),function(b){czBuf=b;czLoading=false;resumeMusic()},function(){czLoading=false;czFail=true;resumeMusic()})}catch(e){czLoading=false;czFail=true}}
  if(AC.state==='suspended'){try{AC.resume()}catch(e){}}
  return true}
// ---- HAUNTED GRAVEYARD MUSIC: "Graveyard March", plays on the Haunted Graveyard map in Endless and Duel (follows the map when waves swap it)

var gmBuf=null,gmLoading=false,gmFail=false,gmSrc=null,gmGain=null;
function gmKill(){if(gmSrc){mpSave('gm');try{gmSrc.stop()}catch(e){}try{gmSrc.disconnect()}catch(e){}gmSrc=null}}
function gmPlay(){if(!(!stageOn&&mapSel===8&&!gmFail&&AC))return false;
  if(gmBuf){if(!gmSrc){gmSrc=AC.createBufferSource();gmSrc.buffer=gmBuf;gmSrc.loop=true;gmGain=AC.createGain();gmGain.gain.value=.6;gmSrc.connect(gmGain);gmGain.connect(AC.destination);mpStart('gm',gmSrc,gmBuf)}}
  else if(!gmLoading){gmLoading=true;try{decodeB64(B64G('GM'),function(b){gmBuf=b;gmLoading=false;resumeMusic()},function(){gmLoading=false;gmFail=true;resumeMusic()})}catch(e){gmLoading=false;gmFail=true}}
  if(AC.state==='suspended'){try{AC.resume()}catch(e){}}
  return true}
// ---- SKYLINE SPRAWL MUSIC: "Skyline Sprawl", plays on the Skyline Sprawl map in Endless and Duel (follows the map when waves swap it)

var sqBuf=null,sqLoading=false,sqFail=false,sqSrc=null,sqGain=null;
function sqKill(){if(sqSrc){mpSave('sq');try{sqSrc.stop()}catch(e){}try{sqSrc.disconnect()}catch(e){}sqSrc=null}}
function sqPlay(){if(!(!stageOn&&mapSel===9&&!sqFail&&AC))return false;
  if(sqBuf){if(!sqSrc){sqSrc=AC.createBufferSource();sqSrc.buffer=sqBuf;sqSrc.loop=true;sqGain=AC.createGain();sqGain.gain.value=.62;sqSrc.connect(sqGain);sqGain.connect(AC.destination);mpStart('sq',sqSrc,sqBuf)}}
  else if(!sqLoading){sqLoading=true;try{decodeB64(B64G('SQ'),function(b){sqBuf=b;sqLoading=false;resumeMusic()},function(){sqLoading=false;sqFail=true;resumeMusic()})}catch(e){sqLoading=false;sqFail=true}}
  if(AC.state==='suspended'){try{AC.resume()}catch(e){}}
  return true}
// ---- SHOOTING RANGE MUSIC: "Target Practice", plays in the Shooting Range (practice) and on the range duel map

var tpBuf=null,tpLoading=false,tpFail=false,tpSrc=null,tpGain=null;
function tpKill(){if(tpSrc){mpSave('tp');try{tpSrc.stop()}catch(e){}try{tpSrc.disconnect()}catch(e){}tpSrc=null}}
function tpPlay(){if(!(rngMap()&&!tpFail&&AC))return false;
  if(tpBuf){if(!tpSrc){tpSrc=AC.createBufferSource();tpSrc.buffer=tpBuf;tpSrc.loop=true;tpGain=AC.createGain();tpGain.gain.value=.6;tpSrc.connect(tpGain);tpGain.connect(AC.destination);mpStart('tp',tpSrc,tpBuf)}}
  else if(!tpLoading){tpLoading=true;try{decodeB64(B64G('TP'),function(b){tpBuf=b;tpLoading=false;resumeMusic()},function(){tpLoading=false;tpFail=true;resumeMusic()})}catch(e){tpLoading=false;tpFail=true}}
  if(AC.state==='suspended'){try{AC.resume()}catch(e){}}
  return true}
// ---- BOSS MUSIC: "Boss Protocol", plays while a boss is awake in Stage mode and Endless, then the map's own track comes back

var bsBuf=null,bsLoading=false,bsFail=false,bsSrc=null,bsGain=null;
function bossLive(){if(!run)return false;if(stageOn){var b=stageBoss;return !!(b&&!b.zz&&b.hp>0&&!stageDone&&foes.indexOf(b)>=0)}if(gmode==='endless'){for(var i=0;i<foes.length;i++){var f=foes[i];if(f.eb&&!f.dead&&f.hp>0)return true}}return false}
function bsKill(){if(bsSrc){try{bsSrc.stop()}catch(e){}try{bsSrc.disconnect()}catch(e){}bsSrc=null}}
function bsPlay(){if(!(AC&&!bsFail&&bossLive()))return false;
  if(bsBuf){if(!bsSrc){bsSrc=AC.createBufferSource();bsSrc.buffer=bsBuf;bsSrc.loop=true;bsGain=AC.createGain();bsGain.gain.value=.6;bsSrc.connect(bsGain);bsGain.connect(AC.destination);bsSrc.start(0)}}
  else{if(!bsLoading){bsLoading=true;try{decodeB64(B64G('BS'),function(b){bsBuf=b;bsLoading=false;if(bossLive()&&musicWant){killMusicSrc()}resumeMusic()},function(){bsLoading=false;bsFail=true;resumeMusic()})}catch(e){bsLoading=false;bsFail=true}}return false}
  if(AC.state==='suspended'){try{AC.resume()}catch(e){}}
  return true}
function musMapCheck(){var k=bossLive()?'boss':(rngMap()?'rng':(stageOn?'s'+stageLvl:'m'+mapSel));if(k===musKey)return;var first=!musKey;musKey=k;if(first||!run||!musicWant)return;killMusicSrc();resumeMusic()}
// ---- STAGE 1 MUSIC: "Town Square Trade (Instrumental)", embedded and played through Web Audio like the main track

var s1Buf=null,s1Loading=false,s1Fail=false,s1Src=null,s1Gain=null;
function s1Kill(){if(s1Src){mpSave('s1');try{s1Src.stop()}catch(e){}try{s1Src.disconnect()}catch(e){}s1Src=null}}
function s1Play(){if(!(stageOn&&stageLvl===0&&!s1Fail&&AC))return false;
 if(s1Buf){if(!s1Src){s1Src=AC.createBufferSource();s1Src.buffer=s1Buf;s1Src.loop=true;s1Gain=AC.createGain();s1Gain.gain.value=.64;s1Src.connect(s1Gain);s1Gain.connect(AC.destination);mpStart('s1',s1Src,s1Buf)}}
 else if(!s1Loading){s1Loading=true;try{decodeB64(B64G('S1'),function(b){s1Buf=b;s1Loading=false;resumeMusic()},function(){s1Loading=false;s1Fail=true;resumeMusic()})}catch(e){s1Loading=false;s1Fail=true}}
 if(AC.state==='suspended'){try{AC.resume()}catch(e){}}
 return true}
// ---- STAGE 6 MUSIC: "Above the City", embedded and played through Web Audio like the other tracks

var atBuf=null,atLoading=false,atFail=false,atSrc=null,atGain=null;
function atKill(){if(atSrc){mpSave('at');try{atSrc.stop()}catch(e){}try{atSrc.disconnect()}catch(e){}atSrc=null}}
function atPlay(){if(!(stageOn&&stageLvl===5&&!atFail&&AC))return false;
 if(atBuf){if(!atSrc){atSrc=AC.createBufferSource();atSrc.buffer=atBuf;atSrc.loop=true;atGain=AC.createGain();atGain.gain.value=.64;atSrc.connect(atGain);atGain.connect(AC.destination);mpStart('at',atSrc,atBuf)}}
 else if(!atLoading){atLoading=true;try{decodeB64(B64G('AT'),function(b){atBuf=b;atLoading=false;resumeMusic()},function(){atLoading=false;atFail=true;resumeMusic()})}catch(e){atLoading=false;atFail=true}}
 if(AC.state==='suspended'){try{AC.resume()}catch(e){}}
 return true}
// ---- LUXURY YACHT MUSIC: "Superyacht Showdown", plays on the Luxury Yacht map in Endless and Duel (follows the map when waves swap it)

var sfBuf=null,sfLoading=false,sfFail=false,sfSrc=null,sfGain=null;
function sfKill(){if(sfSrc){mpSave('sf');try{sfSrc.stop()}catch(e){}try{sfSrc.disconnect()}catch(e){}sfSrc=null}}
function sfPlay(){if(!(!stageOn&&mapSel===12&&!sfFail&&AC))return false;
 if(sfBuf){if(!sfSrc){sfSrc=AC.createBufferSource();sfSrc.buffer=sfBuf;sfSrc.loop=true;sfGain=AC.createGain();sfGain.gain.value=.6;sfSrc.connect(sfGain);sfGain.connect(AC.destination);mpStart('sf',sfSrc,sfBuf)}}
 else if(!sfLoading){sfLoading=true;try{decodeB64(B64G('SF'),function(b){sfBuf=b;sfLoading=false;resumeMusic()},function(){sfLoading=false;sfFail=true;resumeMusic()})}catch(e){sfLoading=false;sfFail=true}}
 if(AC.state==='suspended'){try{AC.resume()}catch(e){}}
 return true}
var ytBuf=null,ytLoading=false,ytFail=false,ytSrc=null,ytGain=null;
function ytKill(){if(ytSrc){mpSave('yt');try{ytSrc.stop()}catch(e){}try{ytSrc.disconnect()}catch(e){}ytSrc=null}}
function ytPlay(){if(!(!stageOn&&mapSel===11&&!ytFail&&AC))return false;
 if(ytBuf){if(!ytSrc){ytSrc=AC.createBufferSource();ytSrc.buffer=ytBuf;ytSrc.loop=true;ytGain=AC.createGain();ytGain.gain.value=.6;ytSrc.connect(ytGain);ytGain.connect(AC.destination);mpStart('yt',ytSrc,ytBuf)}}
 else if(!ytLoading){ytLoading=true;try{decodeB64(B64G('YT'),function(b){ytBuf=b;ytLoading=false;resumeMusic()},function(){ytLoading=false;ytFail=true;resumeMusic()})}catch(e){ytLoading=false;ytFail=true}}
 if(AC.state==='suspended'){try{AC.resume()}catch(e){}}
 return true}
var musOn=true,musicWant=false,musBuf=null,musSrc=null,musGain=null,musLoading=false,musFail=false;
var mgPend=0;
 function decodeB64(b64,ok,bad){mgPend++;var dn=false;function fin(){if(!dn){dn=true;mgPend--}}try{var bin=atob(b64),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);AC.decodeAudioData(u.buffer,function(b){fin();ok(b)},function(e){fin();if(bad)bad(e)})}catch(e){fin();throw e}}
// Music is played through Web Audio (same engine as the sound effects), which works in setups that block <audio> elements.
function loadMusicBuf(){if(musBuf||musLoading||musFail||!AC)return;musLoading=true;try{decodeB64(B64G('MUSIC'),function(b){musBuf=b;musLoading=false;resumeMusic()},function(){musLoading=false;musFail=true;resumeMusic()})}catch(e){musLoading=false;musFail=true}}
function loadDeath(){if(deathBuf||!AC)return;try{decodeB64(B64G('DEATH'),function(b){deathBuf=b},function(){})}catch(e){}}
// ---- STAGE 2 MUSIC: "Western Desert", embedded and played through Web Audio like the other tracks

var s2Buf=null,s2Loading=false,s2Fail=false,s2Src=null,s2Gain=null;
function s2Kill(){if(s2Src){mpSave('s2');try{s2Src.stop()}catch(e){}try{s2Src.disconnect()}catch(e){}s2Src=null}}
function s2Rewind(){s2Kill()}
function s2Play(){if(!(stageOn&&stageLvl===1&&!s2Fail&&AC))return false;
 if(s2Buf){if(!s2Src){s2Src=AC.createBufferSource();s2Src.buffer=s2Buf;s2Src.loop=true;s2Gain=AC.createGain();s2Gain.gain.value=.64;s2Src.connect(s2Gain);s2Gain.connect(AC.destination);mpStart('s2',s2Src,s2Buf)}}
 else if(!s2Loading){s2Loading=true;try{decodeB64(B64G('S2'),function(b){s2Buf=b;s2Loading=false;resumeMusic()},function(){s2Loading=false;s2Fail=true;resumeMusic()})}catch(e){s2Loading=false;s2Fail=true}}
 if(AC.state==='suspended'){try{AC.resume()}catch(e){}}
 return true}
function killMusicSrc(){bsKill();tpKill();s2Kill();s1Kill();nnKill();afKill();fsKill();rkKill();psKill();lfKill();czKill();gmKill();sqKill();atKill();ytKill();sfKill();if(musSrc){mpSave('def');try{musSrc.stop()}catch(e){}try{musSrc.disconnect()}catch(e){}musSrc=null}}
function tryMusicEl(first){if(!snd||!musicWant)return;var m=musEl();if(!m.paused)return;try{var pr=m.play();if(pr&&pr.catch)pr.catch(function(){if(first)toast('Click or press a key to turn on music')})}catch(e){}}
// match-win song: "Stage Clear" (5.5 s), embedded and played once the level song has faded out. If it can't be decoded, a synthesized fanfare plays instead.
var mwinBuf=null;
function loadMwin(){if(mwinBuf||!AC)return;try{decodeB64(B64G('MWIN'),function(b){mwinBuf=b},function(){})}catch(e){}}
var rwHoldUntil=0,mwGain=null,mwNow=0;
function mwTune(){if(!snd||!AC)return;
 if(mwinBuf){mwGain=AC.createGain();mwGain.gain.value=1;mwGain.connect(AC.destination);var ws=AC.createBufferSource(),wg=AC.createGain();ws.buffer=mwinBuf;wg.gain.value=.8;ws.connect(wg);wg.connect(mwGain);ws.start(AC.currentTime+.05);return}
 var t0=AC.currentTime+.05;mwGain=AC.createGain();mwGain.gain.value=1;mwGain.connect(master);
 function N(m,b,l,type,vol){var o=AC.createOscillator(),g=AC.createGain(),st=t0+b*.5,d=l*.5;o.type=type;o.frequency.value=440*Math.pow(2,(m-69)/12);g.gain.setValueAtTime(0,st);g.gain.linearRampToValueAtTime(vol,st+.01);g.gain.setValueAtTime(vol,st+Math.max(.02,d*.65));g.gain.exponentialRampToValueAtTime(.0001,st+d);o.connect(g);g.connect(mwGain);o.start(st);o.stop(st+d+.05)}
 [[0,67,.5],[.5,72,.5],[1,76,.5],[1.5,79,.5],[2,84,1.5],[3.5,79,.5],[4,81,.5],[4.5,84,.5],[5,88,1],[6,86,.5],[6.5,83,.5],[7,79,1],[8,79,.5],[8.5,84,.5],[9,88,.5],[9.5,91,.5]].forEach(function(n){N(n[1],n[0],n[2],'square',.2);N(n[1]-12,n[0],n[2],'triangle',.2)});
 [[0,48],[2,48],[4,41],[6,43],[8,48]].forEach(function(n){N(n[1],n[0],2,'triangle',.3)});
 [84,88,91].forEach(function(m){N(m,10,2,'square',.14);N(m-12,10,2,'triangle',.18)});N(48,10,2,'triangle',.3);N(36,10,2,'triangle',.3)}
function resumeMusic(){
 if(!musicWant||!snd||paused)return;
 if(performance.now()<rwHoldUntil)return; // round-win tune is playing: keep the song off until the next round

 if(bsPlay())return;
 if(tpPlay())return;
 if(s2Play())return;
 if(atPlay())return;
 if(s1Play())return;
 if(nnPlay())return;
 if(afPlay())return;
 if(fsPlay())return;
 if(rkPlay())return;
 if(psPlay())return;
 if(lfPlay())return;
 if(czPlay())return;
 if(gmPlay())return;
 if(sqPlay())return;
 if(ytPlay())return;
  if(sfPlay())return;
 if(AC&&!musFail){
  if(musBuf){if(!musSrc){musSrc=AC.createBufferSource();musSrc.buffer=musBuf;musSrc.loop=true;musGain=AC.createGain();musGain.gain.value=.40;musSrc.connect(musGain);musGain.connect(AC.destination);mpStart('def',musSrc,musBuf)}}
  else loadMusicBuf();
  if(AC.state==='suspended'){try{AC.resume()}catch(e){}}
 }else tryMusicEl(false)}
function startMusic(){loadSfx();rwHoldUntil=0;menuMusicOff();musKey=rngMap()?'rng':(stageOn?'s'+stageLvl:'m'+mapSel);musicWant=musOn;killMusicSrc();try{if(music)music.pause()}catch(e){}resumeMusic();
 setTimeout(function(){if(run&&musicWant&&snd&&AC&&AC.state==='suspended')toast('Click or press a key to turn on music');else if(run&&musicWant&&snd&&(!AC||musFail))tryMusicEl(true)},900)}
function stopMusic(){musicWant=false;rwHoldUntil=0;try{if(mwGain&&AC){mwGain.gain.cancelScheduledValues(AC.currentTime);mwGain.gain.setTargetAtTime(0,AC.currentTime,.03)}}catch(e){}mwGain=null;killMusicSrc();s2Rewind();try{if(music)music.pause()}catch(e){}}
// ---- MENU THEME: driving heavy metal loop (132 BPM, E minor) with a 4-bar all-out blast section every 12 bars, synthesized live. Plays only on the main menu.
var mthT=null,mthNext=0,mthStep=0,mthBus=null,mthOut=null,mthEcho=null,mthNB=null,mthGtrIn=null;
var MTH_ROOT=[40,40,36,38,40,40,43,38];
var MTH_CH=[[0,2,3,6,8,10,11,14],[0,2,4,6,8,10,12,14,15]];
var MTH_ME=[[[0,71,4],[6,69,2],[8,67,4]],[[0,64,3],[4,67,3],[8,69,4],[12,71,4]],[[0,72,4],[6,71,2],[8,67,6]],[[0,74,4],[6,71,2],[8,69,4],[12,66,4]],[[0,76,4],[6,74,2],[8,71,4],[12,69,4]],[[0,67,3],[4,71,3],[8,74,6]],[[0,74,4],[6,71,2],[8,67,4],[12,71,4]],[[0,69,4],[6,66,2],[8,62,8]]];
function mthF(m){return 440*Math.pow(2,(m-69)/12)}
function mthTone(f,t,len,type,vol,att,dest){var o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(dest||mthBus);o.start(t);o.stop(t+len+.05)}
function mthGtr(root,t,len,vol){var g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);g.connect(mthGtrIn);
 [0,7,12].forEach(function(iv){[-9,9].forEach(function(dt){var o=AC.createOscillator();o.type='sawtooth';o.frequency.value=mthF(root+iv);o.detune.value=dt;o.connect(g);o.start(t);o.stop(t+len+.05)})})}
function mthNoise(t,len,vol,type,freq){var src=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();src.buffer=mthNB;f.type=type;f.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);src.connect(f);f.connect(g);g.connect(mthBus);src.start(t);src.stop(t+len+.02)}
function mthKickD(t,v){var o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(45,t+.1);g.gain.setValueAtTime(v||.7,t);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(g);g.connect(mthBus);o.start(t);o.stop(t+.25)}
function mthTom(t,f){var o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.55,t+.25);g.gain.setValueAtTime(.45,t);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.connect(g);g.connect(mthBus);o.start(t);o.stop(t+.32)}
function mthSched(){if(!AC)return;var sd=60/132/4;
 while(mthNext<AC.currentTime+.35){var st=mthStep,s=st%16,cyc=Math.floor(st/16)%12,ins=cyc>=8,bar=ins?cyc-4:cyc,r=MTH_ROOT[bar],t=mthNext,chug=ins?(s%2===0||s%4===3):MTH_CH[bar%2].indexOf(s)>=0;
  if(chug){var open=(s===0||s===8);mthGtr(r,t,open?3.2*sd:.9*sd,open?.05:.04);mthTone(mthF(r-12),t,open?3*sd:.9*sd,'triangle',.3,.005)}
  if(ins)mthKickD(t,s%4===0?.65:.45);else if(s===0||s===8||(s===6&&bar%2)||(s===10&&bar%2===0)||(s===3&&bar%2===0)||(s===14&&bar%2)||(s===2&&bar%4===3))mthKickD(t);
  if(ins?s%2===0:(s===4||s===12)){mthNoise(t,.2,.16,'bandpass',2000);mthNoise(t,.1,.07,'bandpass',1200);mthTone(200,t,.12,'triangle',.12,.002)}
  if(s===15&&bar%2)mthNoise(t,.07,.06,'bandpass',2200);
  if(bar%4===3&&s>=12&&s%2===0)mthNoise(t,.08,.08,'bandpass',2400);
  mthNoise(t,.04,s%2===0?.035:.017,'highpass',8000);
  if(s%4===2)mthNoise(t,.12,.03,'highpass',6500);
  if(s===0&&(bar%4===0||ins))mthNoise(t,1.1,.09,'highpass',5500);
  if(ins&&s>=12&&bar!==7)mthTom(t,[260,220,180,140][s-12]);
  if(cyc===7&&s>=8)mthNoise(t,.06,.04+(s-8)*.012,'bandpass',2400);
  if(bar===7&&s>=12)mthTom(t,[210,180,150,120][s-12]);
  MTH_ME[bar].forEach(function(q){if(q[0]===s)mthTone(mthF(q[1]),t,q[2]*sd,'sawtooth',.05,.012,mthEcho)});
  mthNext+=sd;mthStep++}}
function mthSynthOn(){if(mthT||run||!snd||!musOn||!AC)return;
 try{var now=AC.currentTime;mthNB=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);var d=mthNB.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  mthOut=AC.createGain();mthOut.gain.setValueAtTime(0,now);mthOut.gain.linearRampToValueAtTime(.25,now+1.5);
  var lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=6000;mthBus=AC.createGain();mthBus.connect(lp);lp.connect(mthOut);mthOut.connect(AC.destination);
  var ws=AC.createWaveShaper(),cv2=new Float32Array(1024);for(var j=0;j<1024;j++){var xx=j*2/1023-1;cv2[j]=(1+40)*xx/(1+40*Math.abs(xx))}ws.curve=cv2;
  var glp=AC.createBiquadFilter();glp.type='lowpass';glp.frequency.value=2600;var gg=AC.createGain();gg.gain.value=.5;
  mthGtrIn=AC.createGain();mthGtrIn.gain.value=1;mthGtrIn.connect(ws);ws.connect(glp);glp.connect(gg);gg.connect(mthBus);
  var dl=AC.createDelay(2),fb=AC.createGain(),dlp=AC.createBiquadFilter();dl.delayTime.value=.45;fb.gain.value=.25;dlp.type='lowpass';dlp.frequency.value=2000;
  mthEcho=AC.createGain();mthEcho.connect(mthBus);mthEcho.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(dlp);dlp.connect(mthBus);
  mthNext=now+.15;mthStep=0;mthT=setInterval(mthSched,90)}catch(e){mthT=null}}
function mthSynthOff(){if(!mthT)return;clearInterval(mthT);mthT=null;var o=mthOut,b=mthBus;
 try{o.gain.cancelScheduledValues(AC.currentTime);o.gain.setValueAtTime(o.gain.value,AC.currentTime);o.gain.linearRampToValueAtTime(0,AC.currentTime+.35)}catch(e){}
 setTimeout(function(){try{b.disconnect();o.disconnect()}catch(e){}},500)}
// ---- MAIN MENU THEME: "Neon City Combat", embedded and looped through Web Audio (the old synth tune above is only a fallback if decoding fails)

var mnBuf=null,mnLoading=false,mnFail=false,mnSrc=null,mnWant=false,MN_VOL=.5,mnLoop=null;
// Main menu song = 75 BPM (3.2s bars): a 4-bar quiet intro that plays once, then bars 5-52 loop forever. The ending hit + reverb tail
// (the file's last 2 bars) is blended onto the loop start instead of leaving a silent gap. Positions are found from the first sound in the
// decoded audio, so they stay right even if a browser keeps or trims the MP3's encoder padding.
var MN_LP={bar:3.2,intro:4,end:52,gOff:-.004,tail:.5,tailS:6.4,xf:0};
function mnLoopPrep(b){try{var sr=b.sampleRate,n=b.length,d=b.getChannelData(0),i=0;while(i<n&&Math.abs(d[i])<.004)i++;
 var t0=i/sr,g=t0+MN_LP.gOff,LSs=Math.round((g+MN_LP.intro*MN_LP.bar)*sr),LEs=Math.round((g+MN_LP.end*MN_LP.bar)*sr);
 if(!(LSs>0&&LEs>LSs+sr*10&&LEs<=n))return{b:b,loop:false,t0:Math.max(0,t0-.002)};
 var tl=Math.max(0,Math.min(n-LEs,Math.round(MN_LP.tailS*sr),LEs-LSs)),X=Math.round((MN_LP.xf||0)*sr),nb=AC.createBuffer(b.numberOfChannels,LEs,sr),c,k;
 for(c=0;c<b.numberOfChannels;c++){var sd=b.getChannelData(c),od=nb.getChannelData(c);od.set(sd.subarray(0,LEs));for(k=0;k<tl;k++)od[LSs+k]+=sd[LEs+k]*MN_LP.tail;
  if(X>0&&LSs>X)for(k=0;k<X;k++){var w=k/X*1.5708;od[LEs-X+k]=sd[LEs-X+k]*Math.cos(w)+sd[LSs-X+k]*Math.sin(w)}}
 return{b:nb,loop:true,t0:Math.max(0,t0-.002),ls:LSs/sr,le:LEs/sr}}catch(e){return{b:b,loop:false,t0:0}}}
function menuMusicOn(){if(run||!snd||!musOn||!AC||jbOn)return;mnWant=true;
 if(mnFail){mthSynthOn();return}
 if(mnSrc||mthT)return;
 if(mnBuf){try{var now=AC.currentTime,g=AC.createGain();g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(MN_VOL,now+1.5);var src=AC.createBufferSource();src.buffer=mnBuf;src.loop=true;if(mnLoop&&mnLoop.loop){src.loopStart=mnLoop.ls;src.loopEnd=mnLoop.le;src.connect(g);g.connect(AC.destination);src.start(0,mnLoop.t0)}else{src.connect(g);g.connect(AC.destination);src.start(0,mnLoop?mnLoop.t0:0)}mnSrc={s:src,g:g}}catch(e){mnFail=true;mthSynthOn()}}
 else if(!mnLoading){mnLoading=true;try{decodeB64(B64G('MENU'),function(b){mnLoop=mnLoopPrep(b);mnBuf=mnLoop.b;mnLoading=false;if(mnWant&&!run&&snd&&musOn)menuMusicOn()},function(){mnLoading=false;mnFail=true;if(mnWant&&!run&&snd&&musOn)mthSynthOn()})}catch(e){mnLoading=false;mnFail=true;mthSynthOn()}}}
function menuMusicOff(){mnWant=false;mthSynthOff();if(!mnSrc)return;var o=mnSrc;mnSrc=null;
 try{o.g.gain.cancelScheduledValues(AC.currentTime);o.g.gain.setValueAtTime(o.g.gain.value,AC.currentTime);o.g.gain.linearRampToValueAtTime(0,AC.currentTime+.35)}catch(e){}
 setTimeout(function(){try{o.s.stop()}catch(e){}try{o.s.disconnect();o.g.disconnect()}catch(e){}},500)}
function mthGesture(){if(run)return;ac();menuMusicOn()}
document.addEventListener('pointerdown',mthGesture,true);document.addEventListener('keydown',mthGesture,true);
// ---- SKINS: cosmetic hats/accessories you can buy in the Armory (use < > to switch between WEAPONS and SKINS)
var SKEY='stixelshot2.skins',armTab=0,skinSel=0,skinOwn=[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];
var SKINS=[{n:'Default',d:'The classic stick fighter.',p:0},{n:'Headband',d:'A red headband with trailing tails.',p:1500},{n:'Shades',d:'Too cool to lose.',p:3000},{n:'Top Hat',d:'Dapper and deadly.',p:5000},{n:'Horns',d:'Devilish good looks.',p:8000},{n:'Halo',d:'Angelic... mostly.',p:12000},{n:'Ninja Mask',d:'Silent and stylish.',p:20000},{n:'Crown',d:'Fit for the champion.',p:50000},{n:'Nightcap',d:'A droopy nightcap with a pom-pom. Perfect for bedtime brawls.',p:2000},{n:'Farmer Hat',d:'The straw hat worn by every gunman on the farm. Looks better on you.',p:3000},{n:'Cowboy Hat',d:'The brown hat worn by every outlaw in Canyon Pass. Yeehaw.',p:2000},{n:'Neon Visor',d:'The pink mohawk and cyan visor worn by every gunman in Neon Run. Looks better on you.',p:2500},{n:'Snow Hat',d:'A cozy knit beanie with a fluffy pom-pom, dusted in fresh snow. Stay warm out there.',p:2500},{n:'Unicorn Mask',d:'A pink unicorn mask with a golden horn and a rainbow mane. Matches the Fluffy Pink Suit.',p:10000},{n:'Dinosaur Mask',d:'A green dinosaur mask with orange back spikes, yellow eyes and a toothy grin.',p:10000},{n:'Void Helm',d:'A black helm wreathed in living cyan flame, with glowing eyes that flicker in the dark. Matches the Void Suit.',p:75000},{n:'Rainbow Mask',d:'A shimmering mask that flows through every colour of the rainbow, with sparkling eyes. Matches the Rainbow Suit.',p:10000},{n:'Army Helmet',d:'A camo combat helmet with a chin strap. Matches the Army outfit.',p:3000},{n:'Angel Halo',d:'A glowing golden halo that floats and bobs above your head, with a twinkle of light. Matches the Angel Suit.',p:75000},{n:'Gold Helm',d:'A shining solid-gold crown helm studded with jewels and a bright glint. Reward for 5,000 total kills. Matches the Gold Suit.',p:0},{n:'Diamond Helm',d:'A faceted crystal helm topped with a huge diamond that throws rainbow sparkles. Reward for 10,000 total kills. Matches the Diamond Suit.',p:0},{n:'Bronze Helm',d:'A sturdy bronze helm with a warm polished sheen and a raised crest. Reward for 1,000 total kills. Matches the Bronze Suit.',p:0},{n:'Silver Helm',d:'A gleaming silver crown helm with three points and a blue gem. Reward for 2,500 total kills. Matches the Silver Suit.',p:0},{n:'Pride Bandana',d:'LIMITED - only available during Pride Month (June). A rainbow pride-flag headband with trailing tails. Wear it loud and proud. Matches the Pride Outfit. Once you own it, it is yours to keep all year.',p:5000,lim:'pride'}];
var BKEY='stixelshot2.bskins',bskSel=0,bskOwn=[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];
var BSKINS=[{n:'Default',d:'The classic stick fighter.',p:0},{n:'Pajamas',d:'Striped pajama top and trousers. Works with any accessory.',p:6000},{n:'Army',d:'Camo fatigues and combat boots. Matches the Army Helmet. Works with any accessory.',p:3000},{n:"Farmer's Overalls",d:'Denim overalls over a red work shirt, with brass buttons and muddy boots. Works with any accessory.',p:8000},{n:'Cowboy Outfit',d:'Cream shirt, leather vest, red bandana, fringed chaps and spurred boots. Works with any accessory.',p:9000},{n:'Fluffy Pink Suit',d:'A soft, fluffy pink suit with a rainbow tail and little white hooves. Matches the Unicorn Mask. Works with any accessory.',p:12000},{n:'Snow Jacket',d:'A puffy blue winter jacket with a white fur collar and cuffs, snow pants and boots. Matches the Snow Hat. Works with any accessory.',p:7500},{n:'Dino Suit',d:'A scaly green dinosaur suit with orange back spikes, a pale belly, a spiky tail and clawed feet. Matches the Dinosaur Mask. Works with any accessory.',p:12000},{n:'Void Suit',d:'Pitch-black armor with glowing cyan veins that pulse and flow, a shimmering aura and drifting embers. Matches the Void Helm. Works with any accessory.',p:75000},{n:'Rainbow Suit',d:'A dazzling suit whose stripes flow through every colour of the rainbow, with twinkling sparkles. Matches the Rainbow Mask. Works with any accessory.',p:15000},{n:'Angel Suit',d:'A white-and-gold robe with a golden sash and belt, a softly glowing aura and big feathered wings that flap, with feathers drifting down. Matches the Angel Halo. Works with any accessory.',p:75000},{n:'Gold Suit',d:'Solid shining gold armor with a jeweled belt, a bright glint that sweeps over it and twinkling sparkles. Reward for 5,000 total kills. Matches the Gold Helm. Works with any accessory.',p:0},{n:'Diamond Suit',d:'Crystal-clear faceted diamond armor with a prism glint and rainbow sparkles. Reward for 10,000 total kills. Matches the Diamond Helm. Works with any accessory.',p:0},{n:'Bronze Suit',d:'Warm polished bronze armor with a studded belt and a soft glint that sweeps over it. Reward for 1,000 total kills. Matches the Bronze Helm. Works with any accessory.',p:0},{n:'Silver Suit',d:'Gleaming silver armor with a bright glint that sweeps over it and twinkling sparkles. Reward for 2,500 total kills. Matches the Silver Helm. Works with any accessory.',p:0},{n:'Pride Outfit',d:'LIMITED - only available during Pride Month (June). A rainbow pride-flag tee over navy trousers and white sneakers. Matches the Pride Bandana. Works with any accessory. Once you own it, it is yours to keep all year.',p:8000,lim:'pride'}];
// avatars for everyone who isn't P1: local players keep their own saved look (owned items only), bots wear a random outfit when "Bot avatars" is on
var botAv=true,botFit=[],botPrev=false,LFKEY='stixelshot2.lfit',lfit=[];
(function(){for(var i=0;i<8;i++)lfit[i]=[0,0];try{var d=JSON.parse(localStorage.getItem(LFKEY)||'null');if(Array.isArray(d))for(var i=0;i<8&&i<d.length;i++)if(Array.isArray(d[i])){var a=+d[i][0],b=+d[i][1];if(a>=0&&a<SKINS.length)lfit[i][0]=a|0;if(b>=0&&b<BSKINS.length)lfit[i][1]=b|0}}catch(e){}})();
function lfitSave(){if(TUT.rng)return;try{localStorage.setItem(LFKEY,JSON.stringify(lfit))}catch(e){}}
function lfitOk(i){var f=lfit[i]||[0,0];return[skinOwn[f[0]]?f[0]:0,bskOwn[f[1]]?f[1]:0]}
function fitFor(i){if(hum[i]&&i>0)return lfitOk(i);if(!botAv)return[0,0];if(!botFit[i])botFit[i]=[skRnd(),bsRnd()];return botFit[i]}
function lfitCyc(i,k,d){var own=k?bskOwn:skinOwn,n=own.length,v=lfit[i][k],j;for(j=0;j<n;j++){v=(v+d+n)%n;if(own[v])break}lfit[i][k]=v;lfitSave()}
function bskSave(){if(TUT.rng)return;try{localStorage.setItem(BKEY,JSON.stringify({s:bskSel,o:bskOwn}))}catch(e){}}
(function(){try{var d=JSON.parse(localStorage.getItem(BKEY)||'null');if(d){if(d.o)for(var i=0;i<bskOwn.length;i++)bskOwn[i]=d.o[i]?1:bskOwn[i];if(typeof d.s==='number'&&d.s>=0&&d.s<BSKINS.length&&bskOwn[d.s])bskSel=d.s}}catch(e){}})();
function skinSave(){if(TUT.rng)return;try{localStorage.setItem(SKEY,JSON.stringify({s:skinSel,o:skinOwn}))}catch(e){}}
(function(){try{var d=JSON.parse(localStorage.getItem(SKEY)||'null');if(d){if(d.o)for(var i=0;i<skinOwn.length;i++)skinOwn[i]=d.o[i]?1:skinOwn[i];if(typeof d.s==='number'&&d.s>=0&&d.s<SKINS.length&&skinOwn[d.s])skinSel=d.s}}catch(e){}})();

// ---- PREMIUM SKINS (Armory tab 7). Paid cosmetics sold on itch.io: the buyer gets a one-time code, enters it here, and the server (Supabase) records what their account key owns. Nothing here changes how a match plays.
var PREM_URL='https://mbqlhcemsdkcqtvvkpff.supabase.co',PREM_KEY='sb_publishable_1PsG8Z83aHbsFWhFyLyKEw_TmOOqCy2',PREM_BUY='';
var PREM_ITEMS=[{sku:'skin_void',n:'Void Skin',price:'$0.99',h:15,b:8,d:'The Void Helm and the Void Suit as one set: pitch-black armor with glowing cyan veins, drifting embers and a helm wreathed in living cyan flame.'},{sku:'skin_angel',n:'Angel Skin',price:'$0.99',h:18,b:10,d:'The Angel Halo and the Angel Suit as one set: a white-and-gold robe, a glowing aura, big feathered wings that flap and a floating golden halo.'}];
var PKKEY='stixelshot.pkey',POKEY='stixelshot.powned',PREM={key:'',owned:[],busy:false,mode:'',msg:'',msgRow:-1,last:0};
(function(){try{PREM.key=localStorage.getItem(PKKEY)||'';var o=JSON.parse(localStorage.getItem(POKEY)||'[]');if(Array.isArray(o))PREM.owned=o.filter(function(q){return typeof q==='string'})}catch(e){}})();
function premSku(k,i){for(var q=0;q<PREM_ITEMS.length;q++)if(PREM_ITEMS[q][k]===i)return PREM_ITEMS[q].sku;if(typeof REW_ITEMS!=='undefined')for(q=0;q<REW_ITEMS.length;q++)if(REW_ITEMS[q][k]===i)return REW_ITEMS[q].sku;return null}
function premItem(sku){for(var q=0;q<PREM_ITEMS.length;q++)if(PREM_ITEMS[q].sku===sku)return PREM_ITEMS[q];return null}
function premHas(sku){return PREM.owned.indexOf(sku)>=0}
function premTxt(k,i){var r=rewBy(premSku(k,i));if(r)return 'REWARD - '+rewN(r.kills)+' TOTAL KILLS ('+rewN(Math.max(0,r.kills-KILLS.t))+' MORE NEEDED)';return 'PREMIUM - PURCHASING COMING SOON'}
function premNeed(k,i){var r=rewBy(premSku(k,i));if(r)toast('REWARD SKIN - get '+rewN(r.kills)+' total kills to unlock it');else toast('PREMIUM SKIN - redeem a code in Armory CLOTHES > PREMIUM');sfx('locked')}
function premOwnSave(){try{localStorage.setItem(POKEY,JSON.stringify(PREM.owned))}catch(e){}}
// premium skins are owned only while the server (or its last saved answer) says so; gold can't unlock them
function premApply(sv){if(typeof TUT!=='undefined'&&TUT&&TUT.rng)return;PREM_ITEMS.forEach(function(p){var o=premHas(p.sku)?1:0;skinOwn[p.h]=o;bskOwn[p.b]=o;if(!o){if(skinSel===p.h)skinSel=0;if(bskSel===p.b)bskSel=0}});if(sv){skinSave();bskSave()}}
premApply(false);
function premRpc(fn,body,cb){var done=false,t=setTimeout(function(){if(!done){done=true;cb(false,'timeout')}},12000);
 function fin(ok,j){if(done)return;done=true;clearTimeout(t);cb(ok,j)}
 try{fetch(PREM_URL+'/rest/v1/rpc/'+fn,{method:'POST',headers:{'apikey':PREM_KEY,'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){return r.text().then(function(tx){var j=null;try{j=JSON.parse(tx)}catch(e){}fin(r.ok,j)})}).catch(function(){fin(false,'net')})}catch(e){fin(false,'net')}}
function premErr(j){return(j==='timeout'||j==='net')?'Could not reach the server. Check your connection and try again.':(j&&j.message&&/bad key/i.test(j.message))?'Your saved key was not recognised. Use RESTORE A KEY.':'Something went wrong. Please try again.'}
function premRefresh(force){if(!PREM.key||PREM.busy)return;var t=Date.now();if(!force&&PREM.last&&t-PREM.last<15000)return;PREM.last=t;
 premRpc('get_owned',{p_key:PREM.key},function(ok,j){if(!ok)return;if(Array.isArray(j))PREM.owned=j;else if(j===null)PREM.owned=[];else return;premOwnSave();premApply(true);try{if(mmS==='arm')mmArmUi()}catch(e){}})}
setTimeout(function(){premRefresh(true)},2000);
function premRows(){var r=PREM_ITEMS.map(function(p){return{n:p.n}});r.push({n:'Redeem a code'});r.push({n:'Account key'});return r}
function premMsg(t){PREM.msg=t;PREM.msgRow=mmSel.arm;if(mmS==='arm'&&armTab===6)$('ar-k').textContent=t}
function premInStart(mode){if(PREM.busy)return;PREM.mode=mode;var e=$('ar-in');e.placeholder=mode==='code'?'ENTER YOUR CODE':'PASTE YOUR ACCOUNT KEY';e.value='';e.style.display='block';premMsg(mode==='code'?'Type or paste your code, then press ENTER. ESC cancels.':'Paste your key, then press ENTER. ESC cancels.');e.focus()}
function premInHide(){var e=$('ar-in');if(e&&e.style.display!=='none'){e.style.display='none';e.value='';try{e.blur()}catch(x){}}}
(function(){var e=$('ar-in');e.addEventListener('keydown',function(ev){ev.stopPropagation();if(ev.key==='Enter'){ev.preventDefault();var v=e.value;if(!v.trim())return;premInHide();if(PREM.mode==='key')premRestore(v);else premSubmitCode(v)}else if(ev.key==='Escape'){ev.preventDefault();premInHide();premMsg('')}});e.addEventListener('blur',function(){setTimeout(premInHide,150)})})();
function premSubmitCode(code){if(PREM.busy)return;PREM.busy=true;premMsg('Checking your code...');
 function go(){premRpc('redeem_code',{p_key:PREM.key,p_code:code.trim()},function(ok,j){PREM.busy=false;
  if(!ok){premMsg(premErr(j));return}
  if(j===null||typeof j!=='string'){premMsg('That code is not valid, or it has already been used.');sfx('locked');return}
  if(PREM.owned.indexOf(j)<0)PREM.owned.push(j);premOwnSave();premApply(true);
  var it=premItem(j);
  if(PREM.newKey){PREM.newKey=false;mmSel.arm=PREM_ITEMS.length+1;premMsg((it?it.n.toUpperCase()+' UNLOCKED! ':'Code accepted. ')+'SAVE YOUR ACCOUNT KEY BELOW - it is the only way to get your skins back on another device.')}
  else premMsg(it?it.n.toUpperCase()+' UNLOCKED! Pick it in the list to equip it.':'Code accepted, but this version of the game does not know that item yet.');
  mmSnd('ok');toast(it?'Unlocked '+it.n:'Code accepted');if(mmS==='arm')mmArmUi()})}
 if(PREM.key){go();return}
 premRpc('new_player',{},function(ok,j){if(!ok||typeof j!=='string'){PREM.busy=false;premMsg(premErr(j));return}PREM.key=j;PREM.newKey=true;try{localStorage.setItem(PKKEY,j)}catch(e){}go()})}
function premRestore(k){if(PREM.busy)return;k=k.trim().toUpperCase();PREM.busy=true;premMsg('Checking your key...');
 premRpc('get_owned',{p_key:k},function(ok,j){PREM.busy=false;if(!ok){premMsg(premErr(j));return}
  if(!Array.isArray(j)){premMsg('That key was not found. Check it and try again.');sfx('locked');return}
  PREM.key=k;try{localStorage.setItem(PKKEY,k)}catch(e){}PREM.owned=j;premOwnSave();premApply(true);
  premMsg(j.length?'Key restored. Your premium skins are back.':'Key restored. It has no premium skins yet.');mmSnd('ok');if(mmS==='arm')mmArmUi()})}
function premCopy(){try{navigator.clipboard.writeText(PREM.key).then(function(){toast('Key copied')},function(){premMsg('Could not copy. Select the key above and copy it by hand.')})}catch(e){premMsg('Could not copy. Select the key above and copy it by hand.')}}
function premBuy(){if(PREM_BUY){try{window.open(PREM_BUY,'_blank','noopener')}catch(e){}}else{toast('Store link coming soon');sfx('locked')}}
function premAct(i){var n=PREM_ITEMS.length;
 if(i<n){var p=PREM_ITEMS[i];if(premHas(p.sku)){skinSel=p.h;bskSel=p.b;skinSave();bskSave();toast('Equipped '+p.n);mmSnd('ok');mmArmUi()}else{mmSel.arm=n;mmArmUi();premInStart('code')}}
 else if(i===n)premInStart('code');
 else if(PREM.key)premCopy();else premInStart('key')}
// full-body preview for premium sets: a stick figure wearing the set's outfit and head item, redrawn about 16 times a second so animated sets (wings, halo, flames) move
var PREM_ARM={8:'#0b0b14',10:'#fff8e7'};
function premFigure(c,p){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,72,30);c.save();c.translate(36,29);c.scale(.5,.5);
 c.strokeStyle='#29adff';c.fillStyle='#29adff';c.lineWidth=6;c.lineCap=gfxSm?'round':'square';c.beginPath();c.moveTo(0,-14);c.lineTo(-6,0);c.moveTo(0,-14);c.lineTo(6,0);c.moveTo(0,-14);c.lineTo(0,-30);c.stroke();
 outfitDraw(c,p.b,{x:0,g:0,dir:1},0,0);
 c.lineCap='butt';c.lineWidth=7;c.strokeStyle=PREM_ARM[p.b]||'#29adff';c.beginPath();c.moveTo(0,-27);c.lineTo(-8,-18);c.moveTo(0,-27);c.lineTo(8,-18);c.stroke();
 if(p.b===8){c.fillStyle='#00e5ff';c.fillRect(-10,-19,2,2);c.fillRect(8,-19,2,2)}
 c.fillStyle='#29adff';c.beginPath();c.arc(0,-37,8,0,6.3);c.fill();skinDraw(c,p.h,0,-37);c.restore()}
setInterval(function(){try{if(mmS==='arm'&&armTab===6&&PREM_ITEMS[mmSel.arm])premFigure(mmArmCtx,PREM_ITEMS[mmSel.arm])}catch(e){}},60);
// ---- REWARDS (Armory tab 8): skins earned by total kills, not bought. Bronze at 1,000 kills, Silver at 2,500, Gold at 5,000, Diamond at 10,000. Each is a matching head item + suit; they unlock by themselves when your total kills reach the goal.
var REW_ITEMS=[{sku:'rw_bronze',n:'Bronze Skin',kills:1000,h:21,b:13,d:'Reward for 1,000 total kills. The Bronze Helm and the Bronze Suit as one set: warm polished bronze armor with a studded belt and a soft glint that sweeps over the suit.'},{sku:'rw_silver',n:'Silver Skin',kills:2500,h:22,b:14,d:'Reward for 2,500 total kills. The Silver Helm and the Silver Suit as one set: gleaming silver armor with a blue gem, a bright glint that sweeps over the suit and twinkling sparkles.'},{sku:'rw_gold',n:'Gold Skin',kills:5000,h:19,b:11,d:'Reward for 5,000 total kills. The Gold Helm and the Gold Suit as one set: solid shining gold armor with jewels, a bright glint that sweeps over the suit and twinkling sparkles.'},{sku:'rw_diamond',n:'Diamond Skin',kills:10000,h:20,b:12,d:'Reward for 10,000 total kills. The Diamond Helm and the Diamond Suit as one set: crystal-clear faceted armor topped with a huge diamond, with a prism glint and rainbow sparkles.'}];
PREM_ARM[11]='#ffd23f';PREM_ARM[12]='#8fe8ff';PREM_ARM[13]='#cd7f32';PREM_ARM[14]='#c9d1d9';
function rewN(n){return(+n||0).toLocaleString('en-US')}
function rewBy(sku){if(!sku)return null;for(var q=0;q<REW_ITEMS.length;q++)if(REW_ITEMS[q].sku===sku)return REW_ITEMS[q];return null}
function rewHas(r){return KILLS.t>=r.kills}
function rewCheck(ann){if(typeof TUT!=='undefined'&&TUT&&TUT.rng)return;var ch=false;REW_ITEMS.forEach(function(r){var o=rewHas(r)?1:0,was=skinOwn[r.h]&&bskOwn[r.b];if(skinOwn[r.h]!==o||bskOwn[r.b]!==o)ch=true;skinOwn[r.h]=o;bskOwn[r.b]=o;if(!o){if(skinSel===r.h)skinSel=0;if(bskSel===r.b)bskSel=0}else if(ann&&!was){toast('REWARD UNLOCKED: '+r.n.toUpperCase()+' - equip it in Armory CLOTHES > REWARDS');try{sfx('wave')}catch(e){}}});if(ch){skinSave();bskSave()}}
setInterval(function(){try{if(mmS==='arm'&&armTab===7&&REW_ITEMS[mmSel.arm])premFigure(mmArmCtx,REW_ITEMS[mmSel.arm])}catch(e){}},60);
function mmRewUi(){var pos=mmSel.arm,n=REW_ITEMS.length,L=$('alist').children;hdrS.textContent='ARMORY: CLOTHES  <  >';
 for(var k=0;k<L.length;k++){var r=REW_ITEMS[k],has=!!r&&rewHas(r);L[k].classList.toggle('sel',k===pos);L[k].classList.toggle('eq',!!r&&has&&skinSel===r.h&&bskSel===r.b);L[k].classList.toggle('lk',!!r&&!has);var pe=L[k].querySelector('.pr');if(pe&&r){pe.textContent=has?'':rewN(r.kills)+' KILLS';pe.classList.toggle('prem',!has)}}
 if(L[pos]&&L[pos].scrollIntoView)try{L[pos].scrollIntoView({block:'nearest'})}catch(e){}
 var r=REW_ITEMS[pos];if(!r)return;var has=rewHas(r),pct=Math.min(100,Math.round(KILLS.t/r.kills*100));
 $('ar-n').textContent=r.n.toUpperCase();$('ar-d').textContent=r.d;
 $('ar-s').innerHTML='<div class="sb"><b>KILLS</b><span class="tr"><i style="width:'+pct+'%"></i></span><em>'+rewN(Math.min(KILLS.t,r.kills))+' / '+rewN(r.kills)+'</em></div>';
 var ap=$('ar-p'),eq=has&&skinSel===r.h&&bskSel===r.b;ap.className=has?(eq?'eqd':'own'):'lkd';
 ap.textContent=has?(eq?'EQUIPPED':'UNLOCKED - CLICK / ENTER TO EQUIP'):'LOCKED - '+rewN(r.kills-KILLS.t)+' MORE KILLS NEEDED';
 premFigure(mmArmCtx,r)}
function rewAct(i){var r=REW_ITEMS[i];if(!r)return;if(!rewHas(r)){toast('Need '+rewN(r.kills-KILLS.t)+' more kills');sfx('locked');mmArmUi();return}skinSel=r.h;bskSel=r.b;skinSave();bskSave();toast('Equipped '+r.n);mmSnd('ok');mmArmUi()}
// animated skins: which head items / suits move (they read the clock), so menus and the HUD redraw them a few times a second
var ANIM_H=[15,16,18,19,20,21,22],ANIM_B=[8,9,10,11,12,13,14];
function skinAnim(sk,bsk){return ANIM_H.indexOf(sk)>=0||ANIM_B.indexOf(bsk)>=0}
function mmSkinPrev(i){var c=mmArmCtx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,72,30);c.fillStyle='#29adff';c.beginPath();c.arc(36,22,8,0,6.3);c.fill();c.fillRect(33,28,6,2);skinDraw(c,i,36,22)}
function limSeason(){var n;try{n=ntOk()?ntDate():new Date()}catch(e){n=new Date()}return n.getMonth()===5}
function limOff(t,k){var q=(t==='h'?SKINS:BSKINS)[k];return !!(q&&q.lim==='pride'&&!limSeason())}
function limMsg(){return 'LIMITED - ONLY AVAILABLE IN JUNE (PRIDE MONTH)'}
function skRnd(){var a=[],k;for(k=0;k<SKINS.length;k++)if(!limOff('h',k))a.push(k);return a[Math.floor(Math.random()*a.length)]}
function bsRnd(){var a=[],k;for(k=0;k<BSKINS.length;k++)if(!limOff('b',k))a.push(k);return a[Math.floor(Math.random()*a.length)]}
function mmBSkinPrev(i){var sk=BSKINS[i];var c=mmArmCtx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,72,30);c.save();c.translate(36,29);c.scale(.5,.5);c.strokeStyle='#29adff';c.fillStyle='#29adff';c.lineWidth=6;c.lineCap='square';c.beginPath();c.moveTo(0,-14);c.lineTo(-6,0);c.moveTo(0,-14);c.lineTo(6,0);c.moveTo(0,-14);c.lineTo(0,-30);c.moveTo(0,-27);c.lineTo(-11,-15);c.moveTo(0,-27);c.lineTo(11,-15);c.stroke();c.beginPath();c.arc(0,-37,8,0,6.3);c.fill();if(i===1){pjBody(c,{x:0,g:0},0,0);c.lineCap='butt';c.lineWidth=7;c.strokeStyle='#ff77a8';c.beginPath();c.moveTo(0,-27);c.lineTo(-8,-18);c.moveTo(0,-27);c.lineTo(8,-18);c.stroke();c.strokeStyle='#fff1e8';c.lineWidth=3;c.beginPath();c.moveTo(-7.5,-18.5);c.lineTo(-9,-17);c.moveTo(7.5,-18.5);c.lineTo(9,-17);c.stroke()}else if(i===2){armyBody(c,{x:0,g:0},0,0);c.lineCap='butt';c.lineWidth=7;c.strokeStyle='#4b6b34';c.beginPath();c.moveTo(0,-27);c.lineTo(-8,-18);c.moveTo(0,-27);c.lineTo(8,-18);c.stroke()}else if(i===3){overallBody(c,{x:0,g:0},0,0);c.lineCap='butt';c.lineWidth=7;c.strokeStyle='#ff004d';c.beginPath();c.moveTo(0,-27);c.lineTo(-8,-18);c.moveTo(0,-27);c.lineTo(8,-18);c.stroke()}else if(i===4){cowBody(c,{x:0,g:0},0,0);c.lineCap='butt';c.lineWidth=7;c.strokeStyle='#e8d9b0';c.beginPath();c.moveTo(0,-27);c.lineTo(-8,-18);c.moveTo(0,-27);c.lineTo(8,-18);c.stroke()}else if(i===5){fluffBody(c,{x:0,g:0,dir:1},0,0);c.lineCap='butt';c.lineWidth=8;c.strokeStyle='#ffb3d1';c.beginPath();c.moveTo(0,-27);c.lineTo(-8,-18);c.moveTo(0,-27);c.lineTo(8,-18);c.stroke();c.fillStyle='#ffe3f0';c.fillRect(-12,-20,4,3);c.fillRect(8,-20,4,3)}else if(i===6){snowBody(c,{x:0,g:0},0,0);c.lineCap='butt';c.lineWidth=8;c.strokeStyle='#29adff';c.beginPath();c.moveTo(0,-27);c.lineTo(-8,-18);c.moveTo(0,-27);c.lineTo(8,-18);c.stroke();c.fillStyle='#fff1e8';c.fillRect(-12,-20,4,3);c.fillRect(8,-20,4,3)}else if(i===7){dinoBody(c,{x:0,g:0,dir:1},0,0);c.lineCap='butt';c.lineWidth=8;c.strokeStyle='#2fb34a';c.beginPath();c.moveTo(0,-27);c.lineTo(-8,-18);c.moveTo(0,-27);c.lineTo(8,-18);c.stroke();c.fillStyle='#fff1e8';c.fillRect(-12,-19,2,2);c.fillRect(10,-19,2,2)}else if(i===8){voidBody(c,{x:0,g:0},0,0);c.lineCap='butt';c.lineWidth=7;c.strokeStyle='#0b0b14';c.beginPath();c.moveTo(0,-27);c.lineTo(-8,-18);c.moveTo(0,-27);c.lineTo(8,-18);c.stroke();c.fillStyle='#00e5ff';c.fillRect(-10,-19,2,2);c.fillRect(8,-19,2,2)}else if(i===9){rainbowBody(c,{x:0,g:0},0,0);c.lineCap='butt';c.lineWidth=7;c.strokeStyle='#ff77a8';c.beginPath();c.moveTo(0,-27);c.lineTo(-8,-18);c.stroke();c.strokeStyle='#29adff';c.beginPath();c.moveTo(0,-27);c.lineTo(8,-18);c.stroke()}else if(i===10){angelBody(c,{x:0,g:0},0,0);c.lineCap='butt';c.lineWidth=7;c.strokeStyle='#fff8e7';c.beginPath();c.moveTo(0,-27);c.lineTo(-8,-18);c.moveTo(0,-27);c.lineTo(8,-18);c.stroke()}else if(i>=11&&i<=14){outfitDraw(c,i,{x:0,g:0},0,0);c.lineCap='butt';c.lineWidth=7;c.strokeStyle=({11:'#ffd23f',12:'#8fe8ff',13:'#cd7f32',14:'#c9d1d9'})[i];c.beginPath();c.moveTo(0,-27);c.lineTo(-8,-18);c.moveTo(0,-27);c.lineTo(8,-18);c.stroke()}else if(i===15){prideBody(c,{x:0,g:0},0,0);c.lineCap='butt';c.lineWidth=7;c.strokeStyle='#fff1e8';c.beginPath();c.moveTo(0,-27);c.lineTo(-8,-18);c.moveTo(0,-27);c.lineTo(8,-18);c.stroke()}if(skinSel)skinDraw(c,skinSel,0,-37);c.restore();}
setInterval(function(){try{if(mmS!=='arm'||(armTab!==1&&armTab!==2))return;var i=mmSel.arm;if(armTab===2){if(SKINS[i]&&ANIM_H.indexOf(i)>=0)mmSkinPrev(i)}else if(BSKINS[i]&&(ANIM_B.indexOf(i)>=0||ANIM_H.indexOf(skinSel)>=0))mmBSkinPrev(i)}catch(e){}},60);
setInterval(function(){try{if(run&&!paused&&P&&skinAnim(skinSel,0))drawHead()}catch(e){}},66);
setInterval(function(){try{var L=document.querySelectorAll('canvas.dchar,#joinpv');for(var q=0;q<L.length;q++){var d=L[q]._dw;if(d&&!d[1]&&skinAnim(d[2],d[3]))dwChar(L[q],d[0],d[1],d[2],d[3])}}catch(e){}},70);
function mmPremUi(){var pos=mmSel.arm,n=PREM_ITEMS.length,L=$('alist').children,c=mmArmCtx;hdrS.textContent='ARMORY: CLOTHES  <  >';
 premRefresh(false);
 if(PREM.msgRow!==pos){PREM.msg='';PREM.msgRow=pos;premInHide()}
 for(var k=0;k<L.length;k++){var has=k<n&&premHas(PREM_ITEMS[k].sku);L[k].classList.toggle('sel',k===pos);L[k].classList.toggle('eq',has);L[k].classList.toggle('lk',k<n&&!has)}
 if(L[pos]&&L[pos].scrollIntoView)try{L[pos].scrollIntoView({block:'nearest'})}catch(e){}
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,72,30);
 var ap=$('ar-p'),b=$('ar-b');b.innerHTML='';
 function mk(t,cl,f){var e=document.createElement('button');e.textContent=t;e.className=cl;e.onclick=function(ev){ev.stopPropagation();if(mmS==='arm')f()};b.appendChild(e)}
 if(pos<n){var p=PREM_ITEMS[pos],own=premHas(p.sku);
  $('ar-n').textContent=p.n.toUpperCase();$('ar-d').textContent=p.d;
  $('ar-s').innerHTML='<div class="sb ld"><b>PRICE</b><em>COMING SOON</em></div><div class="sb ld"><b>INCLUDES</b><em>'+SKINS[p.h].n.toUpperCase()+' + '+BSKINS[p.b].n.toUpperCase()+'</em></div>';
  premFigure(c,p);
  var eq=own&&skinSel===p.h&&bskSel===p.b;ap.className=own?(eq?'eqd':'own'):'lkd';
  ap.textContent=own?(eq?'EQUIPPED':'OWNED - CLICK / ENTER TO EQUIP'):'LOCKED - PURCHASING IS COMING SOON';
  if(own)mk('EQUIP','sv',function(){premAct(pos)});else{mk('BUY - COMING SOON','sv',premBuy);mk('REDEEM A CODE','',function(){mmSel.arm=n;mmArmUi();premInStart('code')})}}
 else if(pos===n){
  $('ar-n').textContent='REDEEM A CODE';$('ar-d').textContent='Bought a premium skin on itch.io? Enter the code you were given to unlock it. Each code works once.';$('ar-s').innerHTML='';
  ap.className='buy';ap.textContent='CLICK / ENTER TO TYPE YOUR CODE';mk('ENTER CODE','sv',function(){premInStart('code')})}
 else{
  $('ar-n').textContent='ACCOUNT KEY';
  $('ar-d').textContent=PREM.key?'This key is your account. Anyone who has it can use your premium skins, and it cannot be recovered if you lose it, so save it somewhere safe.':'You get a key automatically the first time you redeem a code. If you already have one from another device, restore it here.';
  $('ar-s').innerHTML=PREM.key?'<div class="sb ld"><b>KEY</b><em>'+PREM.key+'</em></div>':'';
  ap.className=PREM.key?'own':'buy';ap.textContent=PREM.key?'CLICK / ENTER TO COPY YOUR KEY':'CLICK / ENTER TO RESTORE A KEY';
  if(PREM.key)mk('COPY KEY','sv',premCopy);mk('RESTORE A KEY','',function(){premInStart('key')})}
 $('ar-k').textContent=PREM.msg}
function skinDraw(c,k,hx,hy){c.save();
 if(k===23){var pc=['#e40303','#ff8c00','#ffed00','#008026','#004dff','#750787'],pj;for(pj=0;pj<6;pj++){c.fillStyle=pc[pj];c.fillRect(hx-8,hy-6+pj,16,1);c.fillRect(hx-14,hy-5+pj*.5,6,1);c.fillRect(hx-15,hy-2+pj*.5,5,1)}c.fillStyle='#000';c.fillRect(hx-8,hy-7,16,1);c.fillRect(hx-8,hy,16,1)}
 else if(k===1){c.fillStyle='#ff004d';c.fillRect(hx-8,hy-4,16,3);c.fillRect(hx-14,hy-3,6,2);c.fillRect(hx-15,hy,5,2)}
 else if(k===2){c.fillStyle='#000';c.fillRect(hx-8,hy-3,16,5);c.fillStyle='#c2c3c7';c.fillRect(hx-6,hy-2,3,1);c.fillRect(hx+2,hy-2,3,1)}
 else if(k===3){c.fillStyle='#000';c.fillRect(hx-11,hy-8,22,3);c.fillRect(hx-6,hy-20,12,12);c.fillStyle='#ff004d';c.fillRect(hx-6,hy-12,12,2)}
 else if(k===4){c.fillStyle='#ff004d';c.beginPath();c.moveTo(hx-7,hy-5);c.lineTo(hx-12,hy-16);c.lineTo(hx-2,hy-8);c.fill();c.beginPath();c.moveTo(hx+7,hy-5);c.lineTo(hx+12,hy-16);c.lineTo(hx+2,hy-8);c.fill()}
 else if(k===5){c.strokeStyle='#ffec27';c.lineWidth=2;c.beginPath();c.ellipse(hx,hy-14,8,3,0,0,6.3);c.stroke()}
 else if(k===6){c.fillStyle='#1d2b53';c.fillRect(hx-8,hy-4,16,7);c.fillStyle='#fff1e8';c.fillRect(hx-5,hy-2,3,2);c.fillRect(hx+2,hy-2,3,2)}
 else if(k===7){c.fillStyle='#ffec27';c.fillRect(hx-7,hy-14,14,6);c.fillRect(hx-7,hy-18,3,4);c.fillRect(hx-2,hy-19,3,5);c.fillRect(hx+4,hy-18,3,4);c.fillStyle='#ff004d';c.fillRect(hx-1,hy-12,2,2)}
 else if(k===8){c.fillStyle='#ff77a8';c.fillRect(hx-8,hy-12,16,6);c.fillRect(hx-6,hy-16,12,4);c.fillRect(hx-3,hy-19,8,3);c.fillRect(hx+4,hy-17,5,3);c.fillRect(hx+8,hy-14,3,5);c.fillStyle='#fff1e8';c.fillRect(hx-8,hy-8,16,3);c.fillRect(hx+8,hy-9,5,5);c.fillRect(hx-3,hy-15,2,2)}
 else if(k===9){c.fillStyle='#ffec27';c.fillRect(hx-12,hy-10,24,3);c.fillRect(hx-6,hy-16,12,7);c.fillStyle='#ab5236';c.fillRect(hx-6,hy-12,12,2)}
 else if(k===10){c.fillStyle='#7a3d22';c.fillRect(hx-13,hy-10,26,3);c.fillRect(hx-15,hy-13,4,4);c.fillRect(hx+11,hy-13,4,4);c.fillRect(hx-6,hy-18,12,9);c.fillStyle='#5a2418';c.fillRect(hx-1,hy-18,2,3);c.fillStyle='#ab5236';c.fillRect(hx-13,hy-10,26,1);c.fillStyle='#2b1810';c.fillRect(hx-6,hy-13,12,2);c.fillStyle='#ffec27';c.fillRect(hx-1,hy-13,2,2)}
 else if(k===11){c.fillStyle='#ff2bd6';c.fillRect(hx-2,hy-16,4,7);c.fillRect(hx-6,hy-13,4,4);c.fillRect(hx+2,hy-13,4,4);c.fillStyle='#00e5ff';c.fillRect(hx-8,hy-4,16,3)}
 else if(k===12){c.fillStyle='#29adff';c.fillRect(hx-7,hy-15,14,5);c.fillRect(hx-5,hy-17,10,2);c.fillStyle='#fff1e8';c.fillRect(hx-9,hy-10,18,4);c.fillRect(hx-4,hy-18,8,2);c.fillRect(hx-7,hy-14,3,2);c.fillRect(hx+4,hy-13,3,2);c.fillRect(hx-2,hy-20,4,3);c.fillStyle='#c2c3c7';c.fillRect(hx-6,hy-10,1,4);c.fillRect(hx-2,hy-10,1,4);c.fillRect(hx+2,hy-10,1,4);c.fillRect(hx+5,hy-10,1,4);c.fillRect(hx,hy-19,2,2)}
 else if(k===13){var mg=c.createLinearGradient(0,hy-8,0,hy+8);c.fillStyle='#ffb3d1';c.beginPath();c.arc(hx,hy,8.6,0,6.3);c.fill();c.fillStyle='#ff4fa3';c.fillRect(hx-9,hy-5,3,13);c.fillRect(hx+6,hy-5,3,13);c.fillStyle='#b36bff';c.fillRect(hx-9,hy+2,3,3);c.fillRect(hx+6,hy+2,3,3);c.fillStyle='#4fd9ff';c.fillRect(hx-9,hy+6,3,3);c.fillRect(hx+6,hy+6,3,3);c.fillStyle='#ff4fa3';c.fillRect(hx-6,hy-9,7,3);c.fillStyle='#b36bff';c.fillRect(hx+1,hy-9,5,2);c.fillStyle='#ffb3d1';c.beginPath();c.moveTo(hx-8,hy-6);c.lineTo(hx-10,hy-15);c.lineTo(hx-3,hy-9);c.fill();c.beginPath();c.moveTo(hx+8,hy-6);c.lineTo(hx+10,hy-15);c.lineTo(hx+3,hy-9);c.fill();c.fillStyle='#ff77a8';c.beginPath();c.moveTo(hx-8,hy-8);c.lineTo(hx-9,hy-13);c.lineTo(hx-5,hy-9);c.fill();c.beginPath();c.moveTo(hx+8,hy-8);c.lineTo(hx+9,hy-13);c.lineTo(hx+5,hy-9);c.fill();c.fillStyle='#fff1e8';c.beginPath();c.moveTo(hx-3,hy-8);c.lineTo(hx,hy-21);c.lineTo(hx+3,hy-8);c.closePath();c.fill();c.fillStyle='#ffec27';c.fillRect(hx-2,hy-11,4,1);c.fillRect(hx-1,hy-14,3,1);c.fillRect(hx-1,hy-17,2,1);c.fillStyle='#ffe3f0';c.fillRect(hx-5,hy+1,10,6);c.fillStyle='#e0508f';c.fillRect(hx-3,hy+3,2,2);c.fillRect(hx+1,hy+3,2,2);c.fillStyle='#2b1840';c.fillRect(hx-6,hy-4,3,4);c.fillRect(hx+3,hy-4,3,4);c.fillStyle='#fff1e8';c.fillRect(hx-5,hy-4,1,1);c.fillRect(hx+4,hy-4,1,1);c.fillStyle='#ff77a8';c.fillRect(hx-7,hy,2,2);c.fillRect(hx+5,hy,2,2)}
 else if(k===14){c.fillStyle='#2fb34a';c.beginPath();c.arc(hx,hy,8.6,0,6.3);c.fill();c.fillStyle='#8be08a';c.fillRect(hx-6,hy+2,12,5);c.fillStyle='#ffa300';c.beginPath();c.moveTo(hx-7,hy-6);c.lineTo(hx-5,hy-14);c.lineTo(hx-2,hy-8);c.fill();c.beginPath();c.moveTo(hx-3,hy-8);c.lineTo(hx,hy-16);c.lineTo(hx+3,hy-8);c.fill();c.beginPath();c.moveTo(hx+2,hy-8);c.lineTo(hx+5,hy-14);c.lineTo(hx+7,hy-5);c.fill();c.fillStyle='#1f8a38';c.fillRect(hx-6,hy-6,2,2);c.fillRect(hx+4,hy-5,3,2);c.fillRect(hx-1,hy-7,2,2);c.fillStyle='#ffec27';c.fillRect(hx-6,hy-3,4,4);c.fillRect(hx+2,hy-3,4,4);c.fillStyle='#000';c.fillRect(hx-4,hy-3,1,4);c.fillRect(hx+4,hy-3,1,4);c.fillStyle='#1f8a38';c.fillRect(hx-7,hy-5,5,1);c.fillRect(hx+2,hy-5,5,1);c.fillStyle='#1f6a2a';c.fillRect(hx-3,hy+3,1,1);c.fillRect(hx+2,hy+3,1,1);c.fillStyle='#fff1e8';for(var dq=-6;dq<6;dq+=3)c.fillRect(hx+dq,hy+6,2,2)}
 else if(k===15){var vt=performance.now()/1000,vp=.5+.5*Math.sin(vt*4),vj,vb,vh;c.fillStyle='#0b0b14';c.beginPath();c.arc(hx,hy,8.6,0,6.3);c.fill();c.strokeStyle='#00e5ff';c.lineWidth=1;c.globalAlpha=.35+.45*vp;c.beginPath();c.arc(hx,hy,8.6,0,6.3);c.stroke();for(vj=0;vj<3;vj++){vb=hx-5+vj*5;vh=8+4*Math.sin(vt*7+vj*2);c.globalAlpha=.5+.3*vp;c.fillStyle=vj===1?'#c9ffff':'#00e5ff';c.beginPath();c.moveTo(vb-2,hy-7);c.lineTo(vb+Math.sin(vt*5+vj)*2,hy-7-vh);c.lineTo(vb+2,hy-7);c.fill()}c.globalAlpha=Math.sin(vt*23)>.93?.35:1;c.fillStyle='#00e5ff';c.shadowColor='#00e5ff';c.shadowBlur=5;c.fillRect(hx-6,hy-3,4,2);c.fillRect(hx+2,hy-3,4,2);c.shadowBlur=0;c.globalAlpha=.2+.5*vp;c.fillRect(hx-4,hy+4,8,1);c.globalAlpha=1}
 else if(k===16){var rt=performance.now()/1000,rj;c.save();c.beginPath();c.arc(hx,hy,8.6,0,6.3);c.clip();for(rj=0;rj<7;rj++){c.fillStyle='hsl('+((rj*50+rt*110)%360)+',95%,58%)';c.fillRect(hx-9,hy-9+rj*2.6,18,2.8)}c.restore();c.fillStyle='#fff';c.fillRect(hx-6,hy-4,4,4);c.fillRect(hx+2,hy-4,4,4);c.fillStyle='#2b1840';c.fillRect(hx-5,hy-3,2,3);c.fillRect(hx+3,hy-3,2,3);c.fillStyle='#fff';c.globalAlpha=.4+.6*Math.abs(Math.sin(rt*5));c.fillRect(hx-6,hy-8,2,2);c.fillRect(hx+4,hy+3,2,2);c.globalAlpha=1}
 else if(k===17){
  c.strokeStyle='#2b2b2b';c.lineWidth=1;c.beginPath();c.moveTo(hx-8,hy-.5);c.lineTo(hx-5.5,hy+7);c.moveTo(hx+8,hy-.5);c.lineTo(hx+5.5,hy+7);c.stroke();
  c.fillStyle='#4b6b34';c.beginPath();c.arc(hx,hy-1,9.4,Math.PI,0);c.closePath();c.fill();
  c.fillStyle='#2d4a24';c.fillRect(hx-6,hy-8,3,3);c.fillRect(hx+1,hy-9,4,2);c.fillRect(hx+3,hy-6,3,3);
  c.fillStyle='#8a7a4a';c.fillRect(hx-2,hy-7,3,2);c.fillRect(hx-8,hy-4,2,2);c.fillRect(hx+5,hy-3.5,2,1.5);
  c.fillStyle='#5a3e1e';c.fillRect(hx-9.4,hy-5,18.8,1.6);
  c.fillStyle='#3a5428';c.fillRect(hx-11,hy-3,22,2.5);c.fillStyle='#2d4a24';c.fillRect(hx-11,hy-1,22,.8);
  c.fillStyle='rgba(255,255,255,.18)';c.fillRect(hx-4,hy-9.6,5,1.4)}
 else if(k===18){var ht=performance.now()/1000,hp=.5+.5*Math.sin(ht*3),hyy=hy-15+Math.sin(ht*2.2)*1.3;
  c.fillStyle='#fff2b0';c.globalAlpha=.08+.08*hp;c.beginPath();c.arc(hx,hy,12,0,6.3);c.fill();
  c.globalAlpha=.22+.2*hp;c.lineWidth=5;c.strokeStyle='#ffd34e';c.beginPath();c.ellipse(hx,hyy,9,3.4,0,0,6.3);c.stroke();
  c.globalAlpha=1;c.lineWidth=2;c.strokeStyle='#ffd34e';c.beginPath();c.ellipse(hx,hyy,8.5,3,0,0,6.3);c.stroke();
  c.lineWidth=.8;c.strokeStyle='#fffbe0';c.beginPath();c.ellipse(hx,hyy-.4,8.5,3,0,Math.PI*1.05,Math.PI*1.95);c.stroke();
  c.globalAlpha=Math.max(0,Math.sin(ht*5));c.fillStyle='#fff';c.fillRect(hx+7,hyy-2,1,4);c.fillRect(hx+5.5,hyy-.5,4,1);c.globalAlpha=1}
 else if(k===19){var gt=performance.now()/1000,gj;
  c.fillStyle='#e0a500';c.beginPath();c.arc(hx,hy-1,8.8,Math.PI,0);c.closePath();c.fill();
  c.fillStyle='#ffd23f';for(gj=-6;gj<=6;gj+=6){c.beginPath();c.moveTo(hx+gj-3,hy-7.5);c.lineTo(hx+gj,hy-13-(gj?0:3));c.lineTo(hx+gj+3,hy-7.5);c.closePath();c.fill()}
  c.fillStyle='#ff004d';c.fillRect(hx-1,hy-17,2,2);c.fillStyle='#00e436';c.fillRect(hx-7,hy-14,2,2);c.fillRect(hx+5,hy-14,2,2);
  c.strokeStyle='#fff3a8';c.lineWidth=1.5;c.beginPath();c.arc(hx,hy-1,6.8,Math.PI*1.1,Math.PI*1.55);c.stroke();
  c.fillStyle='#8a5a00';c.fillRect(hx-8.8,hy-2,17.6,2);c.fillStyle='#fff3a8';c.fillRect(hx-8.8,hy-2,17.6,.8);
  c.globalAlpha=Math.max(0,Math.sin(gt*4));c.fillStyle='#fff';c.fillRect(hx-5,hy-8,1,3);c.fillRect(hx-6,hy-7,3,1);c.globalAlpha=1}
 else if(k===20){var dt2=performance.now()/1000,dh=(dt2*140)%360;
  c.fillStyle='#5ccfff';c.beginPath();c.arc(hx,hy-1,8.8,Math.PI,0);c.closePath();c.fill();
  c.strokeStyle='#e9fcff';c.lineWidth=1.5;c.beginPath();c.arc(hx,hy-1,6.8,Math.PI*1.1,Math.PI*1.55);c.stroke();
  c.fillStyle='#2fa8e8';c.fillRect(hx-8.8,hy-2,17.6,2);c.fillStyle='#e9fcff';c.fillRect(hx-8.8,hy-2,17.6,.8);c.fillRect(hx-5,hy-1.7,1.5,1.5);c.fillRect(hx+3.5,hy-1.7,1.5,1.5);
  c.fillStyle='#e9fcff';c.beginPath();c.moveTo(hx,hy-20);c.lineTo(hx+5.5,hy-14);c.lineTo(hx,hy-8.5);c.lineTo(hx-5.5,hy-14);c.closePath();c.fill();
  c.fillStyle='#bdf3ff';c.beginPath();c.moveTo(hx,hy-20);c.lineTo(hx-5.5,hy-14);c.lineTo(hx,hy-14);c.closePath();c.fill();
  c.fillStyle='#8fe8ff';c.beginPath();c.moveTo(hx,hy-14);c.lineTo(hx+5.5,hy-14);c.lineTo(hx,hy-8.5);c.closePath();c.fill();
  c.strokeStyle='#2fa8e8';c.lineWidth=.8;c.beginPath();c.moveTo(hx,hy-20);c.lineTo(hx+5.5,hy-14);c.lineTo(hx,hy-8.5);c.lineTo(hx-5.5,hy-14);c.closePath();c.moveTo(hx-5.5,hy-14);c.lineTo(hx+5.5,hy-14);c.moveTo(hx,hy-20);c.lineTo(hx,hy-8.5);c.stroke();
  c.globalAlpha=Math.max(0,Math.sin(dt2*5));c.fillStyle='hsl('+dh+',100%,90%)';c.fillRect(hx+4,hy-19,1,4);c.fillRect(hx+2.5,hy-17.5,4,1);c.globalAlpha=1}
 else if(k===21){var bt=performance.now()/1000;
  c.fillStyle='#a55a2a';c.beginPath();c.arc(hx,hy-1,8.8,Math.PI,0);c.closePath();c.fill();
  c.fillStyle='#cd7f32';c.beginPath();c.moveTo(hx-2.5,hy-8.5);c.lineTo(hx,hy-14);c.lineTo(hx+2.5,hy-8.5);c.closePath();c.fill();
  c.fillStyle='#7a3f1a';c.fillRect(hx-1,hy-9,2,8);
  c.strokeStyle='#f0b98a';c.lineWidth=1.5;c.beginPath();c.arc(hx,hy-1,6.8,Math.PI*1.1,Math.PI*1.55);c.stroke();
  c.fillStyle='#5a2d10';c.fillRect(hx-8.8,hy-2,17.6,2);c.fillStyle='#f0b98a';c.fillRect(hx-8.8,hy-2,17.6,.8);c.fillStyle='#ffe3cc';c.fillRect(hx-5,hy-1.7,1.5,1.5);c.fillRect(hx+3.5,hy-1.7,1.5,1.5);
  c.globalAlpha=Math.max(0,Math.sin(bt*4));c.fillStyle='#fff';c.fillRect(hx-5,hy-8,1,3);c.fillRect(hx-6,hy-7,3,1);c.globalAlpha=1}
 else if(k===22){var st=performance.now()/1000,sj;
  c.fillStyle='#9aa3ad';c.beginPath();c.arc(hx,hy-1,8.8,Math.PI,0);c.closePath();c.fill();
  c.fillStyle='#c9d1d9';for(sj=-6;sj<=6;sj+=6){c.beginPath();c.moveTo(hx+sj-3,hy-7.5);c.lineTo(hx+sj,hy-13-(sj?0:3));c.lineTo(hx+sj+3,hy-7.5);c.closePath();c.fill()}
  c.fillStyle='#29adff';c.fillRect(hx-1,hy-17,2,2);c.fillStyle='#8fe8ff';c.fillRect(hx-7,hy-14,2,2);c.fillRect(hx+5,hy-14,2,2);
  c.strokeStyle='#f4f8fc';c.lineWidth=1.5;c.beginPath();c.arc(hx,hy-1,6.8,Math.PI*1.1,Math.PI*1.55);c.stroke();
  c.fillStyle='#4a525a';c.fillRect(hx-8.8,hy-2,17.6,2);c.fillStyle='#f4f8fc';c.fillRect(hx-8.8,hy-2,17.6,.8);
  c.globalAlpha=Math.max(0,Math.sin(st*4.4));c.fillStyle='#fff';c.fillRect(hx+3,hy-8,1,3);c.fillRect(hx+2,hy-7,3,1);c.globalAlpha=1}
 c.restore()}
// pajama outfit: striped top + trousers drawn over the body (e = fighter, fy = feet y, sw = leg swing)
// army outfit: camo fatigues + belt + combat boots drawn over the body (same args as pjBody)
function armyBody(c,e,fy,sw){c.save();c.lineCap='butt';c.lineWidth=7;c.strokeStyle='#4b6b34';c.beginPath();c.moveTo(e.x,fy-30);c.lineTo(e.x,fy-14);c.stroke();c.fillStyle='#2d4a24';c.fillRect(e.x-4,fy-27,3,3);c.fillRect(e.x+1,fy-23,3,3);c.fillRect(e.x-3,fy-19,3,2);c.fillStyle='#8a7a4a';c.fillRect(e.x+1,fy-28,3,2);c.fillRect(e.x-4,fy-22,2,2);c.fillStyle='#5a3e1e';c.fillRect(e.x-4,fy-16,8,2);var lx=e.g?sw:6;c.lineWidth=7;c.strokeStyle='#4b6b34';c.beginPath();c.moveTo(e.x,fy-14);c.lineTo(e.x-lx*.75,fy-3.5);c.moveTo(e.x,fy-14);c.lineTo(e.x+lx*.75,fy-3.5);c.stroke();c.strokeStyle='#2d4a24';c.lineWidth=3;c.beginPath();c.moveTo(e.x-lx*.4,fy-8);c.lineTo(e.x-lx*.5,fy-6);c.moveTo(e.x+lx*.4,fy-8);c.lineTo(e.x+lx*.5,fy-6);c.stroke();c.strokeStyle='#2b2b2b';c.lineWidth=6;c.beginPath();c.moveTo(e.x-lx*.75,fy-3.5);c.lineTo(e.x-lx,fy);c.moveTo(e.x+lx*.75,fy-3.5);c.lineTo(e.x+lx,fy);c.stroke();c.restore()}
// farmer's overalls: red work shirt up top, denim bib + trousers, brass buttons, brown boots (same args as pjBody)
function overallBody(c,e,fy,sw){c.save();c.lineCap='butt';c.lineWidth=7;c.strokeStyle='#ff004d';c.beginPath();c.moveTo(e.x,fy-30);c.lineTo(e.x,fy-24);c.stroke();c.strokeStyle='#3b5ba5';c.beginPath();c.moveTo(e.x,fy-25);c.lineTo(e.x,fy-14);c.stroke();c.fillStyle='#2f4a8a';c.fillRect(e.x-2,fy-22,4,4);c.fillStyle='#ffec27';c.fillRect(e.x-3,fy-26,2,2);c.fillRect(e.x+1,fy-26,2,2);var lx=e.g?sw:6;c.lineWidth=7;c.strokeStyle='#3b5ba5';c.beginPath();c.moveTo(e.x,fy-14);c.lineTo(e.x-lx*.75,fy-3.5);c.moveTo(e.x,fy-14);c.lineTo(e.x+lx*.75,fy-3.5);c.stroke();c.strokeStyle='#ffec27';c.lineWidth=3;c.beginPath();c.moveTo(e.x-lx*.4,fy-8);c.lineTo(e.x-lx*.5,fy-6);c.stroke();c.strokeStyle='#ab5236';c.lineWidth=6;c.beginPath();c.moveTo(e.x-lx*.75,fy-3.5);c.lineTo(e.x-lx,fy);c.moveTo(e.x+lx*.75,fy-3.5);c.lineTo(e.x+lx,fy);c.stroke();c.restore()}
// cowboy outfit: cream shirt, brown leather vest, red bandana, fringed chaps, spurred boots (same args as pjBody)
function cowBody(c,e,fy,sw){c.save();c.lineCap='butt';c.lineWidth=7;c.strokeStyle='#e8d9b0';c.beginPath();c.moveTo(e.x,fy-30);c.lineTo(e.x,fy-14);c.stroke();c.fillStyle='#7a3d22';c.fillRect(e.x-4,fy-29,3,13);c.fillRect(e.x+1,fy-29,3,13);c.fillStyle='#ff004d';c.fillRect(e.x-4,fy-31,8,3);c.fillRect(e.x-1,fy-28,2,3);c.fillStyle='#2b1810';c.fillRect(e.x-4,fy-17,8,2);c.fillStyle='#ffec27';c.fillRect(e.x-1,fy-17,2,2);var lx=e.g?sw:6;c.lineWidth=7;c.strokeStyle='#ab5236';c.beginPath();c.moveTo(e.x,fy-14);c.lineTo(e.x-lx*.75,fy-3.5);c.moveTo(e.x,fy-14);c.lineTo(e.x+lx*.75,fy-3.5);c.stroke();c.strokeStyle='#7a3d22';c.lineWidth=2;c.beginPath();c.moveTo(e.x-lx*.45,fy-9);c.lineTo(e.x-lx*.55,fy-6);c.moveTo(e.x+lx*.45,fy-9);c.lineTo(e.x+lx*.55,fy-6);c.stroke();c.strokeStyle='#2b1810';c.lineWidth=6;c.beginPath();c.moveTo(e.x-lx*.75,fy-3.5);c.lineTo(e.x-lx,fy);c.moveTo(e.x+lx*.75,fy-3.5);c.lineTo(e.x+lx,fy);c.stroke();c.fillStyle='#ffec27';c.fillRect(e.x-lx*.9-2,fy-3,2,2);c.fillRect(e.x+lx*.9,fy-3,2,2);c.restore()}
function fluffBody(c,e,fy,sw){c.save();c.lineCap='butt';var lx=e.g?sw:6,d=e.dir||1,tx=e.x-d*8;c.fillStyle='#ff4fa3';c.fillRect(tx-2,fy-21,4,3);c.fillRect(tx-d*2-2,fy-18,4,6);c.fillStyle='#b36bff';c.fillRect(tx-d*3-2,fy-13,4,5);c.fillStyle='#4fd9ff';c.fillRect(tx-d*3-2,fy-9,4,3);c.lineWidth=10;c.strokeStyle='#ffb3d1';c.beginPath();c.moveTo(e.x,fy-31);c.lineTo(e.x,fy-14);c.stroke();c.fillStyle='#ffe3f0';c.fillRect(e.x-6,fy-30,3,3);c.fillRect(e.x+3,fy-28,3,3);c.fillRect(e.x-6,fy-24,3,3);c.fillRect(e.x+3,fy-22,3,3);c.fillRect(e.x-6,fy-18,3,3);c.fillRect(e.x+3,fy-16,3,3);c.fillRect(e.x-2,fy-27,4,6);c.fillStyle='#ff8fbf';c.fillRect(e.x-3,fy-20,2,2);c.fillRect(e.x+1,fy-25,2,2);c.fillRect(e.x-1,fy-16,2,2);c.fillStyle='#ffec27';c.fillRect(e.x-1,fy-26,2,2);c.lineWidth=8;c.strokeStyle='#ffb3d1';c.beginPath();c.moveTo(e.x,fy-14);c.lineTo(e.x-lx*.75,fy-3.5);c.moveTo(e.x,fy-14);c.lineTo(e.x+lx*.75,fy-3.5);c.stroke();c.fillStyle='#ffe3f0';c.fillRect(e.x-lx*.4-3,fy-10,3,3);c.fillRect(e.x+lx*.4,fy-9,3,3);c.strokeStyle='#fff1e8';c.lineWidth=6;c.beginPath();c.moveTo(e.x-lx*.75,fy-3.5);c.lineTo(e.x-lx,fy);c.moveTo(e.x+lx*.75,fy-3.5);c.lineTo(e.x+lx,fy);c.stroke();c.fillStyle='#ffe3f0';c.fillRect(e.x-lx*.75-4,fy-6,2,3);c.fillRect(e.x+lx*.75+2,fy-6,2,3);c.restore()}
function snowBody(c,e,fy,sw){c.save();c.lineCap='butt';var lx=e.g?sw:6;c.lineWidth=9;c.strokeStyle='#29adff';c.beginPath();c.moveTo(e.x,fy-31);c.lineTo(e.x,fy-14);c.stroke();c.fillStyle='#1f8fd6';c.fillRect(e.x-5,fy-24,10,1);c.fillRect(e.x-5,fy-19,10,1);c.fillRect(e.x-5,fy-15,10,2);c.fillStyle='#fff1e8';c.fillRect(e.x-6,fy-33,12,4);c.fillRect(e.x-1,fy-29,2,14);c.fillRect(e.x-3,fy-30,2,2);c.fillRect(e.x+1,fy-30,2,2);c.fillRect(e.x-4,fy-27,2,1);c.fillRect(e.x+2,fy-22,2,1);c.fillRect(e.x-3,fy-17,2,1);c.lineWidth=7;c.strokeStyle='#1d2b53';c.beginPath();c.moveTo(e.x,fy-14);c.lineTo(e.x-lx*.75,fy-3.5);c.moveTo(e.x,fy-14);c.lineTo(e.x+lx*.75,fy-3.5);c.stroke();c.fillStyle='#fff1e8';c.fillRect(e.x-lx*.4-2,fy-9,2,1);c.fillRect(e.x+lx*.4,fy-8,2,1);c.strokeStyle='#c2c3c7';c.lineWidth=6;c.beginPath();c.moveTo(e.x-lx*.75,fy-3.5);c.lineTo(e.x-lx,fy);c.moveTo(e.x+lx*.75,fy-3.5);c.lineTo(e.x+lx,fy);c.stroke();c.fillStyle='#fff1e8';c.fillRect(e.x-lx*.75-3,fy-6,6,2);c.fillRect(e.x+lx*.75-3,fy-6,6,2);c.restore()}
function dinoBody(c,e,fy,sw){c.save();c.lineCap='butt';var lx=e.g?sw:6,d=e.dir||1,j;c.lineWidth=5;c.strokeStyle='#2fb34a';c.beginPath();c.moveTo(e.x-d*3,fy-17);c.lineTo(e.x-d*12,fy-11);c.lineTo(e.x-d*19,fy-13);c.stroke();c.fillStyle='#ffa300';c.fillRect(e.x-d*9-1,fy-17,3,3);c.fillRect(e.x-d*14-1,fy-16,3,3);c.lineWidth=9;c.strokeStyle='#2fb34a';c.beginPath();c.moveTo(e.x,fy-31);c.lineTo(e.x,fy-14);c.stroke();c.fillStyle='#8be08a';c.fillRect(e.x-2,fy-29,4,14);c.fillStyle='#6fc97a';c.fillRect(e.x-2,fy-25,4,1);c.fillRect(e.x-2,fy-21,4,1);c.fillRect(e.x-2,fy-17,4,1);c.fillStyle='#1f8a38';c.fillRect(e.x-5,fy-28,2,2);c.fillRect(e.x+3,fy-23,2,2);c.fillRect(e.x-5,fy-18,2,2);c.fillStyle='#ffa300';for(j=0;j<3;j++){c.beginPath();c.moveTo(e.x-d*4,fy-30+j*6);c.lineTo(e.x-d*10,fy-27+j*6);c.lineTo(e.x-d*4,fy-24+j*6);c.fill()}c.lineWidth=8;c.strokeStyle='#2fb34a';c.beginPath();c.moveTo(e.x,fy-14);c.lineTo(e.x-lx*.75,fy-3.5);c.moveTo(e.x,fy-14);c.lineTo(e.x+lx*.75,fy-3.5);c.stroke();c.fillStyle='#1f8a38';c.fillRect(e.x-lx*.4-3,fy-10,3,2);c.fillRect(e.x+lx*.4,fy-9,3,2);c.strokeStyle='#1f8a38';c.lineWidth=6;c.beginPath();c.moveTo(e.x-lx*.75,fy-3.5);c.lineTo(e.x-lx,fy);c.moveTo(e.x+lx*.75,fy-3.5);c.lineTo(e.x+lx,fy);c.stroke();c.fillStyle='#fff1e8';c.fillRect(e.x-lx-3,fy-2,2,2);c.fillRect(e.x-lx+1,fy-2,2,2);c.fillRect(e.x+lx-3,fy-2,2,2);c.fillRect(e.x+lx+1,fy-2,2,2);c.restore()}
function voidBody(c,e,fy,sw){c.save();c.lineCap='butt';var vt=performance.now()/1000,vp=.5+.5*Math.sin(vt*4),lx=e.g?sw:6,vj;c.globalAlpha=.07+.08*vp;c.fillStyle='#00e5ff';c.beginPath();c.ellipse(e.x,fy-18,13,23,0,0,6.3);c.fill();c.globalAlpha=1;c.lineWidth=8;c.strokeStyle='#0b0b14';c.beginPath();c.moveTo(e.x,fy-31);c.lineTo(e.x,fy-14);c.stroke();c.lineWidth=7;c.beginPath();c.moveTo(e.x,fy-14);c.lineTo(e.x-lx*.75,fy-3.5);c.moveTo(e.x,fy-14);c.lineTo(e.x+lx*.75,fy-3.5);c.stroke();c.strokeStyle='#000';c.lineWidth=6;c.beginPath();c.moveTo(e.x-lx*.75,fy-3.5);c.lineTo(e.x-lx,fy);c.moveTo(e.x+lx*.75,fy-3.5);c.lineTo(e.x+lx,fy);c.stroke();c.shadowColor='#00e5ff';c.shadowBlur=5;c.fillStyle='#00e5ff';c.strokeStyle='#00e5ff';c.globalAlpha=.5+.5*vp;c.fillRect(e.x-2,fy-27,4,4);c.fillStyle='#c9ffff';c.fillRect(e.x-1,fy-26,2,2);c.fillStyle='#00e5ff';c.globalAlpha=.55;c.fillRect(e.x-1,fy-31,1,17);for(vj=0;vj<3;vj++){c.globalAlpha=.95;c.fillRect(e.x-1,fy-31+((vt*14+vj*6)%17),2,3)}c.globalAlpha=.4+.4*vp;c.lineWidth=1.5;c.beginPath();c.moveTo(e.x-lx*.2,fy-12);c.lineTo(e.x-lx*.65,fy-5);c.moveTo(e.x+lx*.2,fy-12);c.lineTo(e.x+lx*.65,fy-5);c.stroke();c.fillRect(e.x-lx-3,fy-1,5,1);c.fillRect(e.x+lx-2,fy-1,5,1);c.fillRect(e.x-4,fy-15,8,1);for(vj=0;vj<4;vj++){c.globalAlpha=Math.max(0,.9-((vt*16+vj*7)%26)/26);c.fillRect(e.x+Math.sin(vt*2+vj*2)*9,fy-34-((vt*16+vj*7)%26),2,2)}c.restore()}
function rainbowBody(c,e,fy,sw){c.save();c.lineCap='butt';var rt=performance.now()/1000,lx=e.g?sw:6,j,h=rt*110;for(j=0;j<7;j++){c.fillStyle='hsl('+((j*50+h)%360)+',95%,58%)';c.fillRect(e.x-4,fy-31+j*2.45,8,2.7)}c.lineWidth=7;c.strokeStyle='hsl('+(h%360)+',95%,58%)';c.beginPath();c.moveTo(e.x,fy-14);c.lineTo(e.x-lx*.75,fy-3.5);c.stroke();c.strokeStyle='hsl('+((h+180)%360)+',95%,58%)';c.beginPath();c.moveTo(e.x,fy-14);c.lineTo(e.x+lx*.75,fy-3.5);c.stroke();c.lineWidth=5;c.strokeStyle='hsl('+((h+60)%360)+',95%,58%)';c.beginPath();c.moveTo(e.x-lx*.75,fy-3.5);c.lineTo(e.x-lx,fy);c.stroke();c.strokeStyle='hsl('+((h+240)%360)+',95%,58%)';c.beginPath();c.moveTo(e.x+lx*.75,fy-3.5);c.lineTo(e.x+lx,fy);c.stroke();c.fillStyle='#fff';c.fillRect(e.x-lx-3,fy-2,4,2);c.fillRect(e.x+lx-1,fy-2,4,2);c.globalAlpha=.5+.5*Math.sin(rt*9);c.fillRect(e.x-3+(Math.floor(rt*6)%3)*3,fy-28+(Math.floor(rt*8)%5)*3,2,2);c.globalAlpha=1;c.restore()}
// angel suit: white-and-gold robe, sash, belt and sandals, a glowing aura, big feathered wings that flap and drifting feathers (same args as voidBody)
function angelBody(c,e,fy,sw){c.save();c.lineCap='butt';
 var at=performance.now()/1000,ap=.5+.5*Math.sin(at*3),lx=e.g?sw:6,d=e.dir||1,j,w,rx=e.x-d*2,ry=fy-29,sg=Math.sin(at*2.5)*1.5;
 c.fillStyle='#fff2b0';c.globalAlpha=.06+.06*ap;c.beginPath();c.ellipse(e.x,fy-18,17,28,0,0,6.3);c.fill();
 c.globalAlpha=.1+.1*ap;c.beginPath();c.ellipse(e.x,fy-18,11,21,0,0,6.3);c.fill();
 for(w=0;w<2;w++){var sd=w?d:-d,th=.55+.48*Math.sin(at*8),sc=w?.92:1;
  for(j=0;j<6;j++){var L=(26-j*2.6)*sc;c.save();c.translate(e.x+sd*2,ry);c.rotate(sd*(th+j*.17));
   c.globalAlpha=.3;c.fillStyle='#ffe9a8';c.beginPath();c.ellipse(0,-L/2,5.4,L/2+1.5,0,0,6.3);c.fill();
   c.globalAlpha=w?.92:1;c.fillStyle=w?'#f1f6ff':'#ffffff';c.strokeStyle='#ffe9a8';c.lineWidth=.8;c.beginPath();c.ellipse(0,-L/2,3.2,L/2,0,0,6.3);c.fill();c.stroke();
   c.restore()}}
 c.globalAlpha=1;c.lineWidth=8;c.strokeStyle='#fff8e7';c.beginPath();c.moveTo(e.x,fy-31);c.lineTo(e.x,fy-14);c.stroke();
 c.lineWidth=7;c.beginPath();c.moveTo(e.x,fy-14);c.lineTo(e.x-lx*.75,fy-3.5);c.moveTo(e.x,fy-14);c.lineTo(e.x+lx*.75,fy-3.5);c.stroke();
 c.lineWidth=5;c.beginPath();c.moveTo(e.x-lx*.75,fy-3.5);c.lineTo(e.x-lx,fy);c.moveTo(e.x+lx*.75,fy-3.5);c.lineTo(e.x+lx,fy);c.stroke();
 c.fillStyle='#ffd34e';c.fillRect(e.x-lx-3,fy-2,5,2);c.fillRect(e.x+lx-2,fy-2,5,2);
 c.fillStyle='#ffffff';c.beginPath();c.moveTo(e.x-5.5,fy-16);c.lineTo(e.x+5.5,fy-16);c.lineTo(e.x+9+sg,fy-6);c.lineTo(e.x-9+sg,fy-6);c.closePath();c.fill();
 c.strokeStyle='#dbe8ff';c.lineWidth=.8;c.beginPath();c.moveTo(e.x-2,fy-15);c.lineTo(e.x-4+sg,fy-7);c.moveTo(e.x+2,fy-15);c.lineTo(e.x+4+sg,fy-7);c.stroke();
 c.strokeStyle='#ffd34e';c.lineWidth=1.4;c.beginPath();c.moveTo(e.x-9+sg,fy-6);c.lineTo(e.x+9+sg,fy-6);c.stroke();
 c.fillStyle='#ffd34e';c.fillRect(e.x-4,fy-31,8,2);c.fillRect(e.x-5,fy-17,10,2);
 c.strokeStyle='#ffd34e';c.lineWidth=2.2;c.beginPath();c.moveTo(e.x-4,fy-29);c.lineTo(e.x+4,fy-18);c.stroke();
 c.fillStyle='#8fe8ff';c.globalAlpha=.6+.4*ap;c.fillRect(e.x-1.5,fy-26,3,3);c.fillStyle='#fff';c.fillRect(e.x-.5,fy-25,1,1);
 c.fillStyle='#ffe27a';for(j=0;j<4;j++){var q=(at*14+j*7)%28;c.globalAlpha=Math.max(0,.9-q/28);c.fillRect(e.x+Math.sin(at*2+j*2)*10,fy-34-q,2,2)}
 c.fillStyle='#fff';for(j=0;j<3;j++){var ph=(at*.5+j*.33)%1;c.globalAlpha=(1-ph)*.9;c.save();c.translate(e.x-d*6+Math.sin(at*2+j*2.1)*9,fy-36+ph*38);c.rotate(Math.sin(at*3+j)*.8);c.beginPath();c.ellipse(0,0,1.2,3,0,0,6.3);c.fill();c.restore()}
 c.globalAlpha=1;c.restore()}
// reward suits (Armory REWARDS tab): solid gold for 5,000 total kills, diamond for 10,000. Same args as voidBody.
function goldBody(c,e,fy,sw){c.save();c.lineCap='butt';var t=performance.now()/1000,lx=e.g?sw:6,j,sy,ph;
 c.globalAlpha=.08+.05*Math.sin(t*3);c.fillStyle='#ffd34e';c.beginPath();c.ellipse(e.x,fy-18,12,22,0,0,6.3);c.fill();c.globalAlpha=1;
 c.lineWidth=8;c.strokeStyle='#e0a500';c.beginPath();c.moveTo(e.x,fy-31);c.lineTo(e.x,fy-14);c.stroke();
 c.lineWidth=4;c.strokeStyle='#ffd23f';c.beginPath();c.moveTo(e.x-1,fy-31);c.lineTo(e.x-1,fy-14);c.stroke();
 c.lineWidth=1.5;c.strokeStyle='#fff3a8';c.beginPath();c.moveTo(e.x-2,fy-30);c.lineTo(e.x-2,fy-16);c.stroke();
 c.fillStyle='#b8860b';c.fillRect(e.x-2,fy-27,4,4);c.fillStyle='#fff3a8';c.fillRect(e.x-1,fy-26,2,2);
 c.fillStyle='#8a5a00';c.fillRect(e.x-4,fy-17,8,2);c.fillStyle='#fff3a8';c.fillRect(e.x-1.5,fy-17,3,2);
 c.lineWidth=7;c.strokeStyle='#e0a500';c.beginPath();c.moveTo(e.x,fy-14);c.lineTo(e.x-lx*.75,fy-3.5);c.moveTo(e.x,fy-14);c.lineTo(e.x+lx*.75,fy-3.5);c.stroke();
 c.lineWidth=2.5;c.strokeStyle='#ffd23f';c.beginPath();c.moveTo(e.x-1,fy-14);c.lineTo(e.x-lx*.75-1,fy-3.5);c.moveTo(e.x-1,fy-14);c.lineTo(e.x+lx*.75-1,fy-3.5);c.stroke();
 c.lineWidth=6;c.strokeStyle='#b8860b';c.beginPath();c.moveTo(e.x-lx*.75,fy-3.5);c.lineTo(e.x-lx,fy);c.moveTo(e.x+lx*.75,fy-3.5);c.lineTo(e.x+lx,fy);c.stroke();
 c.fillStyle='#fff3a8';c.fillRect(e.x-lx-3,fy-1,5,1);c.fillRect(e.x+lx-2,fy-1,5,1);
 ph=(t*.7)%1.6;if(ph<1){sy=fy-31+ph*16;c.globalAlpha=.85*Math.sin(ph*3.1416);c.fillStyle='#fffbe0';c.fillRect(e.x-4,sy,8,2)}
 for(j=0;j<3;j++){var b=Math.floor(t*2+j*.7),px=e.x+(((b*37+j*11)%19)-9),py=fy-34+((b*53+j*7)%34);c.globalAlpha=Math.max(0,Math.sin(((t*2+j*.7)%1)*3.1416));c.fillStyle='#fff';c.fillRect(px-1.5,py,4,1);c.fillRect(px,py-1.5,1,4)}
 c.globalAlpha=1;c.restore()}
function bronzeBody(c,e,fy,sw){c.save();c.lineCap='butt';var t=performance.now()/1000,lx=e.g?sw:6,j,sy,ph;
 c.globalAlpha=.08+.05*Math.sin(t*3);c.fillStyle='#d9894a';c.beginPath();c.ellipse(e.x,fy-18,12,22,0,0,6.3);c.fill();c.globalAlpha=1;
 c.lineWidth=8;c.strokeStyle='#a55a2a';c.beginPath();c.moveTo(e.x,fy-31);c.lineTo(e.x,fy-14);c.stroke();
 c.lineWidth=4;c.strokeStyle='#cd7f32';c.beginPath();c.moveTo(e.x-1,fy-31);c.lineTo(e.x-1,fy-14);c.stroke();
 c.lineWidth=1.5;c.strokeStyle='#f0b98a';c.beginPath();c.moveTo(e.x-2,fy-30);c.lineTo(e.x-2,fy-16);c.stroke();
 c.fillStyle='#7a3f1a';c.fillRect(e.x-2,fy-27,4,4);c.fillStyle='#f0b98a';c.fillRect(e.x-1,fy-26,2,2);
 c.fillStyle='#5a2d10';c.fillRect(e.x-4,fy-17,8,2);c.fillStyle='#f0b98a';c.fillRect(e.x-1.5,fy-17,3,2);
 c.lineWidth=7;c.strokeStyle='#a55a2a';c.beginPath();c.moveTo(e.x,fy-14);c.lineTo(e.x-lx*.75,fy-3.5);c.moveTo(e.x,fy-14);c.lineTo(e.x+lx*.75,fy-3.5);c.stroke();
 c.lineWidth=2.5;c.strokeStyle='#cd7f32';c.beginPath();c.moveTo(e.x-1,fy-14);c.lineTo(e.x-lx*.75-1,fy-3.5);c.moveTo(e.x-1,fy-14);c.lineTo(e.x+lx*.75-1,fy-3.5);c.stroke();
 c.lineWidth=6;c.strokeStyle='#7a3f1a';c.beginPath();c.moveTo(e.x-lx*.75,fy-3.5);c.lineTo(e.x-lx,fy);c.moveTo(e.x+lx*.75,fy-3.5);c.lineTo(e.x+lx,fy);c.stroke();
 c.fillStyle='#f0b98a';c.fillRect(e.x-lx-3,fy-1,5,1);c.fillRect(e.x+lx-2,fy-1,5,1);
 ph=(t*.7)%1.6;if(ph<1){sy=fy-31+ph*16;c.globalAlpha=.85*Math.sin(ph*3.1416);c.fillStyle='#ffe3cc';c.fillRect(e.x-4,sy,8,2)}
 for(j=0;j<3;j++){var b=Math.floor(t*2+j*.7),px=e.x+(((b*37+j*11)%19)-9),py=fy-34+((b*53+j*7)%34);c.globalAlpha=Math.max(0,Math.sin(((t*2+j*.7)%1)*3.1416));c.fillStyle='#fff';c.fillRect(px-1.5,py,4,1);c.fillRect(px,py-1.5,1,4)}
 c.globalAlpha=1;c.restore()}
function silverBody(c,e,fy,sw){c.save();c.lineCap='butt';var t=performance.now()/1000,lx=e.g?sw:6,j,sy,ph;
 c.globalAlpha=.08+.05*Math.sin(t*3);c.fillStyle='#dfe6ee';c.beginPath();c.ellipse(e.x,fy-18,12,22,0,0,6.3);c.fill();c.globalAlpha=1;
 c.lineWidth=8;c.strokeStyle='#9aa3ad';c.beginPath();c.moveTo(e.x,fy-31);c.lineTo(e.x,fy-14);c.stroke();
 c.lineWidth=4;c.strokeStyle='#c9d1d9';c.beginPath();c.moveTo(e.x-1,fy-31);c.lineTo(e.x-1,fy-14);c.stroke();
 c.lineWidth=1.5;c.strokeStyle='#f4f8fc';c.beginPath();c.moveTo(e.x-2,fy-30);c.lineTo(e.x-2,fy-16);c.stroke();
 c.fillStyle='#6b747e';c.fillRect(e.x-2,fy-27,4,4);c.fillStyle='#f4f8fc';c.fillRect(e.x-1,fy-26,2,2);
 c.fillStyle='#4a525a';c.fillRect(e.x-4,fy-17,8,2);c.fillStyle='#f4f8fc';c.fillRect(e.x-1.5,fy-17,3,2);
 c.lineWidth=7;c.strokeStyle='#9aa3ad';c.beginPath();c.moveTo(e.x,fy-14);c.lineTo(e.x-lx*.75,fy-3.5);c.moveTo(e.x,fy-14);c.lineTo(e.x+lx*.75,fy-3.5);c.stroke();
 c.lineWidth=2.5;c.strokeStyle='#c9d1d9';c.beginPath();c.moveTo(e.x-1,fy-14);c.lineTo(e.x-lx*.75-1,fy-3.5);c.moveTo(e.x-1,fy-14);c.lineTo(e.x+lx*.75-1,fy-3.5);c.stroke();
 c.lineWidth=6;c.strokeStyle='#6b747e';c.beginPath();c.moveTo(e.x-lx*.75,fy-3.5);c.lineTo(e.x-lx,fy);c.moveTo(e.x+lx*.75,fy-3.5);c.lineTo(e.x+lx,fy);c.stroke();
 c.fillStyle='#f4f8fc';c.fillRect(e.x-lx-3,fy-1,5,1);c.fillRect(e.x+lx-2,fy-1,5,1);
 ph=(t*.7)%1.6;if(ph<1){sy=fy-31+ph*16;c.globalAlpha=.85*Math.sin(ph*3.1416);c.fillStyle='#ffffff';c.fillRect(e.x-4,sy,8,2)}
 for(j=0;j<3;j++){var b=Math.floor(t*2+j*.7),px=e.x+(((b*37+j*11)%19)-9),py=fy-34+((b*53+j*7)%34);c.globalAlpha=Math.max(0,Math.sin(((t*2+j*.7)%1)*3.1416));c.fillStyle='#fff';c.fillRect(px-1.5,py,4,1);c.fillRect(px,py-1.5,1,4)}
 c.globalAlpha=1;c.restore()}
function diamondBody(c,e,fy,sw){c.save();c.lineCap='butt';var t=performance.now()/1000,lx=e.g?sw:6,j,sy,ph,hu=(t*140)%360;
 c.globalAlpha=.1+.06*Math.sin(t*3);c.fillStyle='#8fe8ff';c.beginPath();c.ellipse(e.x,fy-18,13,23,0,0,6.3);c.fill();c.globalAlpha=1;
 c.lineWidth=8;c.strokeStyle='#5ccfff';c.beginPath();c.moveTo(e.x,fy-31);c.lineTo(e.x,fy-14);c.stroke();
 c.lineWidth=4;c.strokeStyle='#bdf3ff';c.beginPath();c.moveTo(e.x-1,fy-31);c.lineTo(e.x-1,fy-14);c.stroke();
 c.lineWidth=1;c.strokeStyle='#ffffff';c.beginPath();c.moveTo(e.x-4,fy-28);c.lineTo(e.x+4,fy-22);c.moveTo(e.x+4,fy-28);c.lineTo(e.x-4,fy-22);c.moveTo(e.x-4,fy-21);c.lineTo(e.x+4,fy-16);c.moveTo(e.x,fy-31);c.lineTo(e.x,fy-15);c.stroke();
 c.fillStyle='#e9fcff';c.beginPath();c.moveTo(e.x,fy-28);c.lineTo(e.x+3,fy-24.5);c.lineTo(e.x,fy-21);c.lineTo(e.x-3,fy-24.5);c.closePath();c.fill();
 c.fillStyle='#2fa8e8';c.fillRect(e.x-4,fy-17,8,2);c.fillStyle='#fff';c.fillRect(e.x-1.5,fy-17,3,2);
 c.lineWidth=7;c.strokeStyle='#5ccfff';c.beginPath();c.moveTo(e.x,fy-14);c.lineTo(e.x-lx*.75,fy-3.5);c.moveTo(e.x,fy-14);c.lineTo(e.x+lx*.75,fy-3.5);c.stroke();
 c.lineWidth=2.5;c.strokeStyle='#e9fcff';c.beginPath();c.moveTo(e.x-1,fy-14);c.lineTo(e.x-lx*.75-1,fy-3.5);c.moveTo(e.x-1,fy-14);c.lineTo(e.x+lx*.75-1,fy-3.5);c.stroke();
 c.lineWidth=6;c.strokeStyle='#2fa8e8';c.beginPath();c.moveTo(e.x-lx*.75,fy-3.5);c.lineTo(e.x-lx,fy);c.moveTo(e.x+lx*.75,fy-3.5);c.lineTo(e.x+lx,fy);c.stroke();
 c.fillStyle='#e9fcff';c.fillRect(e.x-lx-3,fy-1,5,1);c.fillRect(e.x+lx-2,fy-1,5,1);
 ph=(t*.8)%1.5;if(ph<1){sy=fy-31+ph*16;c.globalAlpha=.9*Math.sin(ph*3.1416);c.fillStyle='hsl('+hu+',100%,88%)';c.fillRect(e.x-4,sy,8,2)}
 for(j=0;j<4;j++){var b=Math.floor(t*2.4+j*.6),px=e.x+(((b*41+j*13)%21)-10),py=fy-35+((b*47+j*9)%36);c.globalAlpha=Math.max(0,Math.sin(((t*2.4+j*.6)%1)*3.1416));c.fillStyle='hsl('+((hu+j*80)%360)+',100%,88%)';c.fillRect(px-1.5,py,4,1);c.fillRect(px,py-1.5,1,4)}
 c.globalAlpha=1;c.restore()}
function prideBody(c,e,fy,sw){c.save();c.lineCap='butt';var pc=['#e40303','#ff8c00','#ffed00','#008026','#004dff','#750787'],i;for(i=0;i<6;i++){c.fillStyle=pc[i];c.fillRect(e.x-4,fy-30+i*2.67,8,2.8)}var lx=e.g?sw:6;c.lineWidth=7;c.strokeStyle='#1d2b53';c.beginPath();c.moveTo(e.x,fy-14);c.lineTo(e.x-lx*.75,fy-3.5);c.moveTo(e.x,fy-14);c.lineTo(e.x+lx*.75,fy-3.5);c.stroke();c.strokeStyle='#fff1e8';c.lineWidth=3;c.beginPath();c.moveTo(e.x-lx*.5,fy-7);c.lineTo(e.x-lx*.6,fy-5);c.moveTo(e.x+lx*.5,fy-7);c.lineTo(e.x+lx*.6,fy-5);c.stroke();c.restore()}
function outfitDraw(c,k,e,fy,sw){if(k===15)prideBody(c,e,fy,sw);else if(k===1)pjBody(c,e,fy,sw);else if(k===2)armyBody(c,e,fy,sw);else if(k===3)overallBody(c,e,fy,sw);else if(k===4)cowBody(c,e,fy,sw);else if(k===5)fluffBody(c,e,fy,sw);else if(k===6)snowBody(c,e,fy,sw);else if(k===7)dinoBody(c,e,fy,sw);else if(k===8)voidBody(c,e,fy,sw);else if(k===9)rainbowBody(c,e,fy,sw);else if(k===10)angelBody(c,e,fy,sw);else if(k===11)goldBody(c,e,fy,sw);else if(k===12)diamondBody(c,e,fy,sw);else if(k===13)bronzeBody(c,e,fy,sw);else if(k===14)silverBody(c,e,fy,sw)}
function pjBody(c,e,fy,sw){c.save();c.lineCap='butt';c.lineWidth=7;c.strokeStyle='#ff77a8';c.beginPath();c.moveTo(e.x,fy-30);c.lineTo(e.x,fy-14);c.stroke();c.fillStyle='#fff1e8';c.fillRect(e.x-4,fy-27,8,2);c.fillRect(e.x-4,fy-22,8,2);c.fillRect(e.x-4,fy-17,8,2);var lx=e.g?sw:6;c.lineWidth=7;c.strokeStyle='#ff77a8';c.beginPath();c.moveTo(e.x,fy-14);c.lineTo(e.x-lx*.75,fy-3.5);c.moveTo(e.x,fy-14);c.lineTo(e.x+lx*.75,fy-3.5);c.stroke();c.strokeStyle='#fff1e8';c.lineWidth=3;c.beginPath();c.moveTo(e.x-lx*.5,fy-7);c.lineTo(e.x-lx*.6,fy-5);c.moveTo(e.x+lx*.5,fy-7);c.lineTo(e.x+lx*.6,fy-5);c.stroke();c.restore()}
function mmSkinUi(){var i=mmSel.arm,sk=SKINS[i],L=$('alist').children;
 hdrS.textContent='ARMORY: CLOTHES  <  >';
 for(var k=0;k<L.length;k++){L[k].classList.toggle('sel',k===i);L[k].classList.toggle('eq',k===skinSel);L[k].classList.toggle('lk',!skinOwn[k]);var pe=L[k].querySelector('.pr');if(pe){var pk=!skinOwn[k]&&premSku('h',k);pe.textContent=skinOwn[k]?'':pk?(rewBy(pk)?'REWARD':'PREMIUM'):limOff('h',k)?'LIMITED':fmtG(SKINS[k].p);pe.classList.toggle('prem',!!pk)}}
 if(L[i]&&L[i].scrollIntoView)try{L[i].scrollIntoView({block:'nearest'})}catch(e){}
 $('ar-n').textContent=sk.n.toUpperCase();$('ar-d').textContent=sk.d;$('ar-s').innerHTML='';
 mmSkinPrev(i)
 var ap=$('ar-p');ap.className=(!skinOwn[i]&&(premSku('h',i)||limOff('h',i)))?'lkd':skinOwn[i]?(i===skinSel?'eqd':'own'):(gold>=sk.p?'buy':'lkd');
 ap.textContent=(!skinOwn[i]&&limOff('h',i))?limMsg():(!skinOwn[i]&&premSku('h',i))?premTxt('h',i):skinOwn[i]?(i===skinSel?'EQUIPPED':'OWNED - CLICK / ENTER TO EQUIP'):(gold>=sk.p?'PRICE '+fmtG(sk.p)+' GOLD - CLICK / ENTER TO BUY':'LOCKED - '+fmtG(sk.p)+' GOLD ('+fmtG(sk.p-gold)+' MORE NEEDED)')}
function mmSkinEquip(i){var bought=false,sk=SKINS[i];if(!skinOwn[i]){if(limOff('h',i)){toast(limMsg());sfx('locked');mmArmUi();return}if(premSku('h',i)){premNeed('h',i);return}if(gold<sk.p){toast('Need '+fmtG(sk.p-gold)+' more gold');sfx('locked');mmArmUi();return}gold-=sk.p;skinOwn[i]=1;bought=true;goldSave();goldUi()}skinSel=i;skinSave();toast((bought?'Bought & equipped ':'Equipped ')+sk.n);mmSnd('ok');mmArmUi()}
function mmBSkinUi(){var i=mmSel.arm,sk=BSKINS[i],L=$('alist').children;hdrS.textContent='ARMORY: CLOTHES  <  >';
 for(var k=0;k<L.length;k++){L[k].classList.toggle('sel',k===i);L[k].classList.toggle('eq',k===bskSel);L[k].classList.toggle('lk',!bskOwn[k]);var pe=L[k].querySelector('.pr');if(pe){var pk=!bskOwn[k]&&premSku('b',k);pe.textContent=bskOwn[k]?'':pk?(rewBy(pk)?'REWARD':'PREMIUM'):limOff('b',k)?'LIMITED':fmtG(BSKINS[k].p);pe.classList.toggle('prem',!!pk)}}
 if(L[i]&&L[i].scrollIntoView)try{L[i].scrollIntoView({block:'nearest'})}catch(e){}
 $('ar-n').textContent=sk.n.toUpperCase();$('ar-d').textContent=sk.d;$('ar-s').innerHTML='';
 mmBSkinPrev(i);
 var ap=$('ar-p');ap.className=(!bskOwn[i]&&(premSku('b',i)||limOff('b',i)))?'lkd':bskOwn[i]?(i===bskSel?'eqd':'own'):(gold>=sk.p?'buy':'lkd');
 ap.textContent=(!bskOwn[i]&&limOff('b',i))?limMsg():(!bskOwn[i]&&premSku('b',i))?premTxt('b',i):bskOwn[i]?(i===bskSel?'EQUIPPED':'OWNED - CLICK / ENTER TO EQUIP'):(gold>=sk.p?'PRICE '+fmtG(sk.p)+' GOLD - CLICK / ENTER TO BUY':'LOCKED - '+fmtG(sk.p)+' GOLD ('+fmtG(sk.p-gold)+' MORE NEEDED)')}
function mmBSkinEquip(i){var bought=false,sk=BSKINS[i];if(!bskOwn[i]){if(limOff('b',i)){toast(limMsg());sfx('locked');mmArmUi();return}if(premSku('b',i)){premNeed('b',i);return}if(gold<sk.p){toast('Need '+fmtG(sk.p-gold)+' more gold');sfx('locked');mmArmUi();return}gold-=sk.p;bskOwn[i]=1;bought=true;goldSave();goldUi()}bskSel=i;bskSave();toast((bought?'Bought & equipped ':'Equipped ')+sk.n);mmSnd('ok');mmArmUi()}
var hdrS=document.querySelector('#sc-arm .hdr span');hdrS.style.cursor='pointer';
hdrS.onclick=function(){if(mmS!=='arm')return;armTabStep(1);mmSel.arm=armSelIdx();mmBuildArm();mmArmUi();mmSnd('mv')};


setInterval(function(){if(run&&musicWant)resumeMusic()},600);
var deathSnd=null,deathBuf=null;

// ---- STAGE GAME OVER: level song fades out over 1s, "GAME OVER" drops in, the game-over jingle plays, then back to the menu
var goverBuf=null,goverSrc=null,govTot=0,govStopped=0,govPlayed=0;
function loadGover(){if(goverBuf||!AC)return;try{decodeB64(B64G('GOVER'),function(b){goverBuf=b},function(){})}catch(e){}}
function govWanted(){return stageOn?stageLastDeath():(gmode==='endless'&&!NET.on)}
function stageLastDeath(){if(!stageOn)return false;return [P].concat(allies).every(function(a){return (a.lives|0)<=((a.dead&&!a.ll)?1:0)})}
function govStart(){if(govTot>0)return;var d=goverBuf?goverBuf.duration:5.20;govTot=1+.8+d+.5;govStopped=0;govPlayed=0;deadT=govTot;
 try{if(AC){var t=AC.currentTime;[s1Gain,s2Gain,nnGain,musGain,afGain,fsGain,rkGain,psGain,lfGain,atGain].forEach(function(g){if(g&&g.gain){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+1)}})}}catch(e){}}
function govStep(){var el=govTot-deadT;
 if(!govStopped&&el>=1){govStopped=1;stopMusic()}
 if(!govPlayed&&el>=1.8){govPlayed=1;try{ac();if(snd&&AC&&goverBuf){goverSrc=AC.createBufferSource();goverSrc.buffer=goverBuf;var g=AC.createGain();g.gain.value=.7;goverSrc.connect(g);g.connect(AC.destination);goverSrc.start()}}catch(e){}}}
function govAbort(){govTot=0;govTm.forEach(clearTimeout);govTm=[];govLeaving=0;if(govOv){try{govOv.remove()}catch(e){}govOv=null}if(goverSrc){try{goverSrc.stop()}catch(e){}try{goverSrc.disconnect()}catch(e){}goverSrc=null}}
function govDraw(x){if(!(govTot>0))return;var el=govTot-deadT;if(el<1)return;var p=Math.min(1,(el-1)/.8),n=7.5625,q;
 if(p<1/2.75)q=n*p*p;else if(p<2/2.75){p-=1.5/2.75;q=n*p*p+.75}else if(p<2.5/2.75){p-=2.25/2.75;q=n*p*p+.9375}else{p-=2.625/2.75;q=n*p*p+.984375}
 var pp=Math.min(1,(el-1)/.8),ty=(typeof H==='number'&&H>0?H/2:150),y=-50+(ty+50)*q;
 x.save();x.globalAlpha=.5*pp;x.fillStyle='#000';x.fillRect(-60,-60,W+120,(typeof H==='number'?H:400)+120);x.globalAlpha=1;
 x.textAlign='center';x.font="bold 44px 'Press Start 2P',monospace";x.fillStyle='#7e2553';x.fillText('GAME OVER',W/2+4,y+4);x.fillStyle='#ff004d';x.fillText('GAME OVER',W/2,y);if(!stageOn){x.font="bold 20px 'Press Start 2P',monospace";x.fillStyle='#000';x.fillText('WAVE '+wave,W/2+2,y+46);x.fillStyle='#fff';x.fillText('WAVE '+wave,W/2,y+44)}x.restore()}
var reviveSnd=null,reviveBuf=null;
function loadRevive(){if(reviveBuf||!AC)return;try{decodeB64(B64G('REVIVE'),function(b){reviveBuf=b},function(){})}catch(e){}}

var boomBuf=null,boomLoading=false;
function loadBoom(){if(boomBuf||boomLoading||!AC)return;boomLoading=true;try{decodeB64(B64G('BOOM'),function(b){boomBuf=b},function(){boomLoading=false})}catch(e){boomLoading=false}}
var shootBuf=null;
function loadShoot(){loadBoom();if(shootBuf||!AC)return;try{decodeB64(B64G('SHOOT'),function(b){shootBuf=b},function(){})}catch(e){}}
function playShoot(rate,vol){if(!snd||!AC||!shootBuf)return false;var src=AC.createBufferSource(),g=AC.createGain();src.buffer=shootBuf;src.playbackRate.value=rate*(.96+Math.random()*.08);g.gain.value=vol*sfxMul;src.connect(g);g.connect(master);src.start();return true}
var AC=null,master=null,pauseLP=null,pauseG=null,pmOn=false,pmVol=null,snd=true,nbuf=null,sfxMul=1,sfxMulT=0;
var masterVol=100,volNode=null;
(function(){try{var d=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'volume');if(d&&d.set&&!d.set._sv){var ns=function(v){this._rv=v;d.set.call(this,Math.max(0,Math.min(1,v*masterVol/100)))};ns._sv=1;Object.defineProperty(HTMLMediaElement.prototype,'volume',{configurable:true,get:function(){return this._rv==null?d.get.call(this):this._rv},set:ns})}}catch(e){}})();
function volApply(){try{if(volNode&&AC)volNode.gain.setTargetAtTime(masterVol/100,AC.currentTime,.02)}catch(e){}try{[typeof music!=='undefined'?music:0,typeof lockedEl!=='undefined'?lockedEl:0,typeof deathSnd!=='undefined'?deathSnd:0,typeof reviveSnd!=='undefined'?reviveSnd:0].forEach(function(a){if(a&&a._rv!=null)a.volume=a._rv})}catch(e){}}
// PAUSE MUFFLE: pausing no longer freezes the audio engine. The music keeps playing, run through a low-pass filter (muffled, a bit quieter), and opens back up on resume.
function pmSync(){var want=false;try{want=!!(paused&&run)}catch(e){}if(want===pmOn)return;pmOn=want;
 try{if(AC&&pauseLP&&pauseG){var t=AC.currentTime;pauseLP.frequency.cancelScheduledValues(t);pauseLP.frequency.setTargetAtTime(want?600:22050,t,.07);pauseG.gain.cancelScheduledValues(t);pauseG.gain.setTargetAtTime(want?.8:1,t,.07)}}catch(e){}
 try{if(music){if(want){if(pmVol==null){pmVol=music.volume;music.volume=pmVol*.3}}else if(pmVol!=null){music.volume=pmVol;pmVol=null}}}catch(e){}}
setInterval(pmSync,50);
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();volNode=AC.createGain();volNode.gain.value=masterVol/100;pauseLP=AC.createBiquadFilter();pauseLP.type='lowpass';pauseLP.frequency.value=22050;pauseLP.Q.value=.7;pauseG=AC.createGain();volNode.connect(pauseLP);pauseLP.connect(pauseG);pauseG.connect(AC.destination);Object.defineProperty(AC,'destination',{configurable:true,get:function(){return volNode}});master=AC.createGain();master.gain.value=.25;master.connect(AC.destination);}catch(e){}}if(AC&&AC.state==='suspended'&&!paused)AC.resume();return AC}
// sound effects are only loaded once a match starts (startMusic runs at every match start)
var sfxReq=false;
function loadSfx(){if(sfxReq||!AC)return;sfxReq=true;loadShoot();loadDeath();loadGover();loadMwin();loadRevive();loadLocked()}
function tone(f1,f2,dur,type,vol){if(!snd||!AC)return;var t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+dur);g.gain.setValueAtTime(vol*sfxMul,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur)}
function noise(dur,vol,fq){if(!snd||!AC)return;if(!nbuf){nbuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);var d=nbuf.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1}var t=AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nbuf;f.type='lowpass';f.frequency.value=fq;g.gain.setValueAtTime(vol*sfxMul,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+dur)}
var SFX={
 26:function(){tone(1400,2200,.1,'sine',.14);tone(500,1200,.12,'triangle',.07)},
 28:function(){tone(170,55,.14,'triangle',.28);tone(95,38,.16,'sine',.24);noise(.09,.35,900)},
 match:function(){if(!snd||!AC||!boomBuf)return;var s=AC.createBufferSource(),g=AC.createGain();s.buffer=boomBuf;g.gain.value=1;s.connect(g);g.connect(master);s.start()},
 0:function(){if(playShoot(.9,1))return;noise(.08,.5,3000);tone(300,80,.1,'square',.2)},
 1:function(){if(playShoot(.8,1))return;noise(.08,.5,3500);tone(260,70,.1,'square',.2)},
 2:function(){if(playShoot(1,.8))return;noise(.06,.4,3500);tone(350,100,.06,'square',.15)},
 3:function(){if(playShoot(1.3,.5))return;noise(.05,.35,4000);tone(400,120,.05,'square',.12)},
 4:function(){if(playShoot(.65,1))return;noise(.3,.8,1800);tone(150,40,.25,'square',.3)},
 5:function(){if(playShoot(1.15,.7))return;noise(.05,.4,3800);tone(380,110,.05,'square',.14)},
 9:function(){if(playShoot(1.0,.8))return;noise(.05,.4,3600);tone(340,100,.06,'square',.14)},
 10:function(){if(playShoot(1.4,.45))return;noise(.04,.3,3200);tone(260,90,.04,'square',.1)},
 11:function(){if(playShoot(1.55,.35))return;noise(.03,.25,3400);tone(430,130,.04,'square',.09)},
 12:function(){tone(1700,260,.14,'sawtooth',.13);tone(820,160,.1,'square',.07);noise(.03,.2,6500)},
 6:function(){if(playShoot(.5,1))return;noise(.4,.8,5000);tone(900,60,.35,'square',.3)},
 13:function(){if(playShoot(.58,1))return;noise(.34,.8,4600);tone(820,70,.3,'square',.28)},
 15:function(){tone(600,220,.16,'triangle',.18);noise(.08,.25,1500)},
 16:function(){if(playShoot(.75,.9))return;noise(.1,.45,2600);tone(520,150,.14,'triangle',.2)},
 17:function(){noise(.12,.4,1400);tone(320,110,.14,'sine',.22)},
 14:function(){SFX._f=(SFX._f||0)+1;if(SFX._f%3)return;noise(.11,.3,1700);tone(140,60,.1,'sawtooth',.05)},
 22:function(){noise(.12,.4,900);tone(320,110,.16,'sine',.22)},
 23:function(){if(playShoot(.55,1))return;noise(.34,.9,1500);tone(120,32,.28,'square',.34)},
 rzb:function(){noise(.18,.5,2200);tone(520,70,.22,'sawtooth',.22);tone(1200,300,.12,'sine',.1)},
 25:function(){if(playShoot(.8,.9))return;noise(.2,.8,1900);tone(170,45,.18,'square',.28)},
 24:function(){tone(1500,420,.2,'sine',.16);tone(300,1100,.16,'triangle',.07);tone(2300,700,.1,'sine',.05)},
 21:function(){noise(.3,.55,700);tone(240,50,.28,'sawtooth',.2)},
 20:function(){noise(.08,.45,2600);tone(180,70,.09,'square',.12)},
 19:function(){noise(.16,.4,4200);tone(900,260,.15,'sawtooth',.07)},
 18:function(){noise(.12,.38,5200);tone(1100,420,.11,'sawtooth',.06)},
 7:function(){noise(.14,.4,6000);tone(1400,350,.12,'sawtooth',.07)},
 8:function(){noise(.22,.3,1500);tone(320,110,.22,'sawtooth',.06)},
 alarm:function(){tone(880,880,.14,'square',.12);setTimeout(function(){tone(660,660,.14,'square',.12)},150)},
 whoosh:function(){noise(.8,.5,1800);tone(200,60,.7,'sawtooth',.07)},
 air:function(){noise(.25,.35,5000);tone(900,200,.3,'sawtooth',.08)},
 thud:function(){noise(.14,.7,900);tone(120,35,.2,'square',.28)},
 clang:function(){tone(1800,900,.08,'square',.12);noise(.04,.3,7000)},
 dry:function(){noise(.03,.3,6000);tone(900,700,.03,'square',.05)},
 reload:function(){noise(.05,.3,2500);tone(220,140,.06,'square',.1)},
 cock:function(){noise(.06,.4,3000);tone(130,90,.07,'square',.15)},
 foe:function(){tone(500,200,.08,'square',.08)},
 hit:function(){noise(.06,.3,2500)},
 hurt:function(){tone(220,60,.2,'square',.3);noise(.1,.3,1200)},
 kill:function(){tone(500,100,.25,'triangle',.3);noise(.15,.3,1500)},
 jump:function(){tone(250,600,.12,'triangle',.15)},
 mwin:function(){if(!snd||!AC)return;if(performance.now()<rwHoldUntil)return;
  var q=mwNow;mwNow=0;var fd=q?.2:1,dl=q?250:1000,tn=q?30:1000;
  try{var t=AC.currentTime;[s1Gain,s2Gain,nnGain,musGain,afGain,fsGain,rkGain,psGain,lfGain,atGain].forEach(function(g){if(g&&g.gain){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+fd)}})}catch(e){}
  rwHoldUntil=performance.now()+8000;
  setTimeout(function(){if(performance.now()<rwHoldUntil)killMusicSrc()},dl);
  setTimeout(function(){if(paused||!run||!(performance.now()<rwHoldUntil))return;mwTune()},tn)},
 wave:function(){[520,660,780].forEach(function(f,i){setTimeout(function(){tone(f,f,.12,'square',.12)},i*110)})},
 locked:function(){if(!snd)return;if(AC&&lockedBuf){var ls=AC.createBufferSource(),lg=AC.createGain();ls.buffer=lockedBuf;lg.gain.value=1.4;ls.connect(lg);lg.connect(master);ls.start();return}try{if(!lockedEl)lockedEl=new Audio('data:audio/wav;base64,'+B64G('LOCKED'));lockedEl.currentTime=0;lockedEl.volume=.5;var lp=lockedEl.play();if(lp&&lp.catch)lp.catch(function(){})}catch(e){}},
 over:function(){if(!snd)return;if(AC&&deathBuf){var ds=AC.createBufferSource(),dg=AC.createGain();ds.buffer=deathBuf;dg.gain.value=.45;ds.connect(dg);dg.connect(master);ds.start();return}try{if(!deathSnd){deathSnd=new Audio('data:audio/mpeg;base64,'+B64G('DEATH'));deathSnd.volume=.45}deathSnd.currentTime=0;deathSnd.play().catch(function(){})}catch(e){}},
 revive:function(){if(!snd)return;if(AC&&reviveBuf){var rs=AC.createBufferSource(),rg=AC.createGain();rs.buffer=reviveBuf;rg.gain.value=.6;rs.connect(rg);rg.connect(master);rs.start();return}try{if(!reviveSnd){reviveSnd=new Audio('data:audio/wav;base64,'+B64G('REVIVE'));reviveSnd.volume=.6}reviveSnd.currentTime=0;reviveSnd.play().catch(function(){})}catch(e){}}};
var sfxN=0;
var GUN_VOL=2.6;
function sfx(n){sfxN++;if(NET.on&&NET.role==='host'&&run&&n!=='hurt'&&NET.q.length<40)NET.q.push(n);try{ac();if(SFX[n]){var sm0=sfxMul;if(typeof n==='number')sfxMul=sm0*GUN_VOL;try{SFX[n]()}finally{sfxMul=sm0}}}catch(e){}}
// fallback click sound: any button/card that doesn't play its own sound gets one
document.addEventListener('click',function(e){var el=e.target&&e.target.closest?e.target.closest('button,.card,.wp,.gb,.tgl,[role=button]'):null;if(!el||(run&&!paused))return;var n0=sfxN;
 setTimeout(function(){if(sfxN===n0)mmSnd(/(^|\s)go(\s|$)/.test(el.className||'')?'go':'ok')},0)},true);
function mute(){snd=!snd;if(!snd){stopMusic();menuMusicOff();try{if(jbPlaying)jbPause()}catch(e){}}else if(!run)menuMusicOn();else if(run&&musOn){musicWant=true;killMusicSrc();resumeMusic()}$('mu').textContent=snd?'\uD83D\uDD0A':'\uD83D\uDD07';if(snd)sfx('jump')}
$('mu').onclick=mute;
function musUi(){$('mst').classList.toggle('on',musOn);$('mst').textContent='Music: '+(musOn?'ON':'OFF')}
$('mst').onclick=function(){musOn=!musOn;musUi();if(!musOn){stopMusic();menuMusicOff()}else if(run&&snd)startMusic();else if(!run)menuMusicOn()};musUi();
addEventListener('pointerdown',ac);
var wi=0,MAG=[7,30,50,40,6,15,1,9999,9999,24,200,20,25,5,150,18,30,24,9999,9999,9999,1,6,2,12,12,20,9999,6,30],RLT=[1.3,2,2.6,1.4,2.2,1.4,3,1,1,1.8,3.4,1.2,1.9,2.8,2.6,2.2,1.8,1.5,1,1,1,2.6,2.2,1.9,2.2,2.4,2.1,1,2.4,1.6],ammo=MAG.slice(),reloading=0,relMax=1,lh=0,corpses=[],stains=[],deadT=0,shake=0,gmode='endless',sc=[0,0,0,0,0,0,0,0],np=1,npD=2,npE=1,rnd=1,freeze=false,roundT=0,banner='',countT=0,goT=0,cdText='',cdN=0,rwin=null,rw=null,C=null;
function doReload(){if(NET.on&&NET.role==='join')return;if(P.dead&&ctlOn())return;if(paused||(run&&revTgt(P)))return;if(run&&wi===27){vacJunk(P);return}if(run&&WEAPONS[wi].melee){airSlice(P);return}if(!run||reloading>0||ammo[wi]>=MAG[wi])return;reloading=RLT[wi]*upR(P,'ur');relMax=reloading;P.burst=0;sfx('reload');ui()}
var SETKEY='stixelshot2.settings';
// ---- DUEL WAVES (Endless sub-mode): back-to-back 1v1 / 2v2 stock duels against CPUs; lose a match and the run is over
var DWV={on:0,fmt:0,dif:2,best:0,active:0,n:0,k:0,a:0,fm:0,bk:null};
(function(){try{var d=JSON.parse(localStorage.getItem('stixelshot2.dwv')||'null');if(d&&typeof d==='object'){DWV.on=d.on?1:0;DWV.fmt=d.fmt?1:0;if(d.dif>=0&&d.dif<=4)DWV.dif=Math.round(d.dif);if(d.best>0)DWV.best=Math.min(9999,Math.round(d.best))}}catch(e){}})();
function dwvSave(){try{localStorage.setItem('stixelshot2.dwv',JSON.stringify({on:DWV.on,fmt:DWV.fmt,dif:DWV.dif,best:DWV.best}))}catch(e){}}
function dwvUi(){return gmode==='endless'&&!stageOn&&!dwOn&&!NET.on&&!!DWV.on&&!run}
function dwvSync(){if(dwvUi()){var w=DWV.fmt?2:1;if(np!==w)np=w}}
function dwvSet(on){on=on?1:0;if(on===DWV.on)return;DWV.on=on;if(!on)np=Math.max(1,Math.min(4,npE));dwvSave()}
function dwvSummary(){return 'Duel Waves '+(DWV.fm?'2V2':'1V1')+'   Matches won: '+DWV.n+'   Best: '+DWV.best+'   Kills: '+DWV.k+'   Assists: '+DWV.a}
function dwvGo(){if(DWV.active){if(run)return;dwvRestore()}
 var mate=DWV.fmt&&hum[1]?1:0;
 if(mate&&!padHas(1)){toast('P2 NEEDS A CONTROLLER: PRESS A ON ONE');try{sfx('locked')}catch(e){}return}
 mmSnd('go');mmGo(function(){dwvBegin(mate);start();setTimeout(function(){if(DWV.active&&run)try{toastL('MATCH 1',2600)}catch(e){}},500)})}
function dwvBegin(mate){var f=DWV.fmt?1:0,i;
 DWV.bk={gm:gmode,np:np,npD:npD,npE:npE,hum:hum.slice(),tms:tms.slice(),dfs:dfs.slice(),hgun:hgun.slice(),tm:dwTeams,rv:revDuel,ff:duelFF,sty:duelStyle,ft:duelFT,stk:duelStk,tl:duelTL,dr:duelDrops,hz:duelHaz,mut:duelMut,mr:mapRand,map:mapSel};
 DWV.active=1;DWV.n=0;DWV.k=0;DWV.a=0;DWV.fm=f;DWV.mate=null;
 gmode='duel';np=f?4:2;dwTeams=true;
 tms[0]=0;tms[1]=f?0:1;tms[2]=1;tms[3]=1;
 hum[0]=1;hum[1]=f?mate:0;hum[2]=0;hum[3]=0;
 for(i=1;i<4;i++)dfs[i]=DWV.dif;
 if(!f)hgun[1]=-1;hgun[2]=-1;hgun[3]=-1;
 revDuel=true;duelFF=false;duelStyle='rounds';duelFT=5;duelStk=3;duelTL=45;duelDrops=true;duelHaz=true;duelMut=false;mapRand=true;cpuGuns=[]}
function dwvRestore(){var b=DWV.bk;DWV.active=0;if(!b)return;DWV.bk=null;
 for(var i=0;i<8;i++){hum[i]=b.hum[i];tms[i]=b.tms[i];dfs[i]=b.dfs[i];hgun[i]=b.hgun[i]}
 npD=b.npD;npE=b.npE;dwTeams=b.tm;revDuel=b.rv;duelFF=b.ff;duelStyle=b.sty;if(b.ft!==undefined)duelFT=b.ft;duelStk=b.stk;duelTL=b.tl;duelDrops=b.dr;duelHaz=b.hz;duelMut=b.mut;mapRand=b.mr;cpuGuns=[];
 try{setMode(b.gm)}catch(e){}
 try{loadMap(b.map)}catch(e){}}
// called when a match ends (from nextRound): win = next match on a new random map, loss = game over
function dwvAfter(){var m0=Math.max.apply(null,sc.slice(0,np)),wt0=stkOn()?STK.wt:tms[sc.indexOf(m0)],won=wt0===tms[0],draw=wt0<0;
 DWV.k+=(kl[0]|0);DWV.a+=(asl[0]|0);
 if(won){DWV.n++;if(DWV.n>DWV.best)DWV.best=DWV.n;dwvSave();if(hum[0]){dailyAdd('match',1);dailyAdd('win',1);addGold(WIN_G)}dwvNext();return false}
 if(draw){dwvNext();return false}
 matchPaid=true;if(hum[0])dailyAdd('match',1);
 run=false;HELI=null;stopMusic();mpReset();try{if(music)music.currentTime=0}catch(e){}
 $('t').textContent='GAME OVER';$('d').textContent=dwvSummary();showEarned(runGold,0);$('go').textContent='Play again';mmLobby();return false}
function dwvNext(){var rg=runGold;stopMusic();mpReset();try{if(music)music.currentTime=0}catch(e){}var mg=(DWV.fm&&!hum[1]&&cpuGuns[1]!==undefined)?cpuGuns[1]:undefined;cpuGuns=[];if(mg!==undefined)cpuGuns[1]=mg;startNow();runGold=rg;try{mgBegin()}catch(e){}setTimeout(function(){if(DWV.active&&run)try{toastL('MATCH '+(DWV.n+1),2600)}catch(e){}},500)}

// ---- profile screen: username, current avatar, kills, current loadout
function profUi(){
 try{
  $('pfname').textContent=uname||'NO USERNAME SET';
  var sv0=mmArmCtx,c=$('pfav').getContext('2d');
  try{mmArmCtx=c;mmBSkinPrev(bskSel)}catch(e){}finally{mmArmCtx=sv0}
  $('pfavt').innerHTML='HAT: '+(SKINS[skinSel]?SKINS[skinSel].n:'Default').toUpperCase()+'<br>OUTFIT: '+(BSKINS[bskSel]?BSKINS[bskSel].n:'Default').toUpperCase();
  var cur=ldCur(),gc=$('pfgun').getContext('2d'),sv=x;
  gc.setTransform(1,0,0,1,0,0);gc.clearRect(0,0,72,30);
  if(cur.g>=0){x=gc;var gi=cur.g;x.translate(gi===7?3:gi===8?9:gi===21?22:14,15);if(gi===7||gi===8)x.scale(.85,.85);else if(gi===21)x.scale(.78,.78);try{gun(gi,'#fff1e8',false,true)}catch(e){}x.setTransform(1,0,0,1,0,0);x=sv}
  else{gc.fillStyle='#fff1e8';gc.font='14px monospace';gc.textAlign='center';gc.fillText('?',36,20)}
  $('pfld').innerHTML='<div class="pfr"><b>GUN</b><em>'+ldGunName(cur.g)+'</em></div><div class="pfr"><b>ABILITY</b><em>'+ABL_N[cur.a]+'</em></div><div class="pfr"><b>UTILITY</b><em>'+ABL_N[cur.u]+'</em></div>';
  var h='<div class="pfr"><b>TOTAL KILLS</b><em>'+fmtG(KILLS.t|0)+'</em></div>',ix=[];
  for(var i=0;i<WEAPONS.length;i++)if((KILLS.w[i]|0)>0)ix.push(i);
  ix.sort(function(a,b){return KILLS.w[b]-KILLS.w[a]||a-b});
  if(!ix.length)h+='<div class="pfr"><b>NO WEAPON KILLS YET</b><em></em></div>';
  for(var k=0;k<ix.length&&k<5;k++)h+='<div class="pfr"><b>'+(k?'':'TOP: ')+WEAPONS[ix[k]].n.toUpperCase()+'</b><em>'+fmtG(KILLS.w[ix[k]]|0)+'</em></div>';
  $('pfk').innerHTML=h;
 }catch(e){}
}
(function(){var b=$('pfedit');if(b)b.onclick=function(){if(mmS==='profile'){mmSnd('ok');unOpen(false)}}})();
// ---- viewing other players' profiles (online lobby)
var pvOn=false;
function myProf(){var cur=ldCur(),ix=[],i;for(i=0;i<WEAPONS.length;i++)if((KILLS.w[i]|0)>0)ix.push(i);ix.sort(function(a,b){return KILLS.w[b]-KILLS.w[a]||a-b});
 return{k:KILLS.t|0,kw:ix.slice(0,5).map(function(q){return[q,KILLS.w[q]|0]}),g:cur.g,a:cur.a,u:cur.u,sk:skinSel,bs:bskSel}}
function pfSan(o){if(!o||typeof o!=='object')return null;var r=function(v,lo,hi,d){v=Math.round(+v);return(v>=lo&&v<=hi)?v:d};
 return{k:r(o.k,0,1e9,0),kw:(Array.isArray(o.kw)?o.kw:[]).slice(0,5).map(function(a){return Array.isArray(a)?[r(a[0],0,WEAPONS.length-1,-1),r(a[1],1,1e9,0)]:[-1,0]}).filter(function(a){return a[0]>=0&&a[1]>0}),
  g:r(o.g,-1,WEAPONS.length-1,-1),a:r(o.a,0,ABL_N.length-1,0),u:r(o.u,0,ABL_N.length-1,2),sk:r(o.sk,0,SKINS.length-1,0),bs:r(o.bs,0,BSKINS.length-1,0)}}
function pvGet(i){try{if(ON.role==='host')return i===0?pfSan(myProf()):pfSan((onOpenG()[i-1]||{}).pf);return pfSan(((ON.lob&&ON.lob.pf)||[])[i])}catch(e){return null}}
function pvOpen(i){var pf=pvGet(i);if(!pf){toast('PROFILE NOT AVAILABLE');try{sfx('locked')}catch(e){}return}
 pvShowData(onNm(i)||('PLAYER '+(i+1)),pf)}
function pvShowData(name,pf){if(!pf){toast('PROFILE NOT AVAILABLE');try{sfx('locked')}catch(e){}return}
 try{
  $('pvname').textContent=name||'PLAYER';
  var sv0=mmArmCtx,sk0=skinSel;try{mmArmCtx=$('pvav').getContext('2d');skinSel=pf.sk;mmBSkinPrev(pf.bs)}catch(e){}finally{mmArmCtx=sv0;skinSel=sk0}
  $('pvavt').innerHTML='HAT: '+SKINS[pf.sk].n.toUpperCase()+'<br>OUTFIT: '+BSKINS[pf.bs].n.toUpperCase();
  var gc=$('pvgun').getContext('2d'),sv=x;gc.setTransform(1,0,0,1,0,0);gc.clearRect(0,0,72,30);
  if(pf.g>=0){x=gc;var gi=pf.g;x.translate(gi===7?3:gi===8?9:gi===21?22:14,15);if(gi===7||gi===8)x.scale(.85,.85);else if(gi===21)x.scale(.78,.78);try{gun(gi,'#fff1e8',false,true)}catch(e){}x.setTransform(1,0,0,1,0,0);x=sv}
  else{gc.fillStyle='#fff1e8';gc.font='14px monospace';gc.textAlign='center';gc.fillText('?',36,20)}
  $('pvld').innerHTML='<div class="pfr"><b>GUN</b><em>'+ldGunName(pf.g)+'</em></div><div class="pfr"><b>ABILITY</b><em>'+ABL_N[pf.a]+'</em></div><div class="pfr"><b>UTILITY</b><em>'+ABL_N[pf.u]+'</em></div>';
  var h='<div class="pfr"><b>TOTAL KILLS</b><em>'+fmtG(pf.k)+'</em></div>';
  if(!pf.kw.length)h+='<div class="pfr"><b>NO WEAPON KILLS YET</b><em></em></div>';
  pf.kw.forEach(function(q,k){h+='<div class="pfr"><b>'+(k?'':'TOP: ')+WEAPONS[q[0]].n.toUpperCase()+'</b><em>'+fmtG(q[1])+'</em></div>'});
  $('pvk').innerHTML=h;
 }catch(e){}
 pvOn=true;$('pvmod').classList.remove('hide');try{mmSnd('ok')}catch(e){}}
function pvClose(){pvOn=false;$('pvmod').classList.add('hide');try{mmSnd('back')}catch(e){}}
(function(){var b=$('pvx');if(b)b.onclick=pvClose;var m=$('pvmod');if(m)m.addEventListener('click',function(e){if(e.target===m)pvClose()})})();
// ---- CASUAL MATCHMAKING (Online > MATCHMAKING): pick 1v1 - 4v4, queue with random players, vote for a map, then the host starts the match by itself.
// Fixed rules for these matches: teams, 5 stocks, hazards on, all drops, 3:00 time limit. The host's own duel settings are put back afterwards.
var CQ={on:0,sz:0,step:0,cd:0,msg:'',tries:0,bak:null,mgT:0,mg:0,pt:0,q:0,pcode:'',w:0},cqOn=false,CQL=[],CQf=0,CQ_CD=10,CQB={};
// match size 5 = 4-PLAYER FREE FOR ALL (4 players, no teams); sizes 1-4 are 1v1 - 4v4
function cqNeed(n){return n===5?4:2*n}
function cqLbl(n){return n===5?'4-PLAYER FFA':n+'V'+n}
// WEEKLY MUTATOR queue (CQ.w=1): same as casual, but this week's mutator is on for everyone. Only players on the same week are matched together.
function cqWk(){return CQ.w?mutWeek()+1:0}
function cqTtl(){return CQ.w?'WEEKLY MUTATOR':'CASUAL'}
function cqPickCasual(){CQ.w=0;CQ.step=0;mmSnd('go');cqSetList();cqUi()}
function cqPickWeekly(){if(!ntOk()){toast('WEEKLY MUTATORS NEED AN INTERNET CONNECTION');sfx('locked');ntSync();return}CQ.w=1;CQ.step=0;mmSnd('go');cqSetList();cqUi()}
function cqPre(){if(!CQ.bak)CQ.bak={ff:duelFF,stk:duelStk,haz:duelHaz,drops:duelDrops,tl:duelTL,mut:duelMut,sty:duelStyle,kinds:JSON.parse(JSON.stringify(duelKinds))};
 duelFF=false;duelStk=5;duelFT=5;duelHaz=true;duelDrops=true;duelTL=90;duelMut=false;duelStyle='rounds';for(var k in duelKinds)duelKinds[k]=true;cqHide()}
function cqRestore(){MUTV={g:1,s:1,dm:1,t:1};var b=CQ.bak;if(!b)return;CQ.bak=null;duelFF=!!b.ff;duelStk=b.stk;duelHaz=b.haz;duelDrops=b.drops;duelTL=b.tl;duelMut=b.mut;duelStyle=b.sty;for(var k in b.kinds)duelKinds[k]=b.kinds[k]}
function cqHide(){cqOn=false;var m=$('cqmod');if(m)m.classList.add('hide')}
function cqClose(){CQ.on=0;CQ.pt=0;CQ.q=0;CQ.cd=0;cqRestore();cqHide()}
function cqFocus(){for(var i=0;i<CQL.length;i++){CQL[i].el.classList.toggle('on',i===CQf);CQL[i].el.classList.toggle('sel',i===CQf)}}
function cqThumb(cv,n){var c=cv.getContext('2d');c.imageSmoothingEnabled=false;var g=c.createLinearGradient(0,0,0,68);g.addColorStop(0,'#2b3d7d');g.addColorStop(1,'#0a0d2a');c.fillStyle=g;c.fillRect(0,0,120,68);
 c.fillStyle='#ff77a8';c.fillRect(0,56,120,12);c.fillStyle='#1d2b53';c.fillRect(0,58,120,10);
 function fig(px,py,col,dir){c.fillStyle=col;c.fillRect(px,py,6,6);c.fillRect(px+2,py+6,2,10);c.fillRect(px-2,py+8,10,2);c.fillRect(px,py+16,2,6);c.fillRect(px+4,py+16,2,6);c.fillStyle='#c2c3c7';c.fillRect(dir>0?px+8:px-6,py+8,6,3)}
 if(n===5){var cl=['#29adff','#ff004d','#00e436','#ffec27'];for(var j=0;j<4;j++)fig(16+j*26,34,cl[j],j<2?1:-1);c.fillStyle='#ffec27';c.font='bold 10px monospace';c.textAlign='center';c.fillText('FFA',60,16);return}
 var sp=n===1?0:n===2?14:n===3?12:10;
 for(var i=0;i<n;i++){fig(46-i*sp-(n>1?0:0),34-(i%2)*0,'#29adff',1);fig(68+i*sp,34,'#ff004d',-1)}
 c.fillStyle='#ffec27';c.font='bold 10px monospace';c.textAlign='center';c.fillText('VS',60,16)}
function cqSetList(){CQf=0;if(CQ.step===2)CQL=[{el:CQB.mc,fn:cqPickCasual},{el:CQB.mw,fn:cqPickWeekly},{el:CQB.mr,fn:cqRanked},{el:CQB.bk2,fn:cqBack}];
 else if(CQ.step===3)CQL=[{el:CQB.lv3,fn:cqLeaveParty}];
 else if(CQ.step===0){CQL=CQB.sz.map(function(b,i){return{el:b,fn:function(){cqPick(i+1)}}});
  if(CQ.pt===1)CQL.push({el:CQB.plv,fn:cqLeaveParty});else CQL.push({el:CQB.pcr,fn:cqCreateParty},{el:CQB.pin,fn:function(){CQB.pin.focus()}},{el:CQB.pjn,fn:cqJoinParty});
  CQL.push({el:CQB.bk,fn:cqSizeBack})}
 else CQL=[{el:CQB.vl,fn:function(){cqVote(1)},lr:cqVote},{el:CQB.cx,fn:cqCancel}];cqFocus()}
function cqHover(el){for(var i=0;i<CQL.length;i++)if(CQL[i].el===el&&CQf!==i){CQf=i;cqFocus();try{mmSnd('mv')}catch(e){}}}
function cqRanked(){mmSnd('back');var c=CQB.mr;c.classList.remove('nope');void c.offsetWidth;c.classList.add('nope');setTimeout(function(){c.classList.remove('nope')},350)}
function cqSizeBack(){mmSnd('back');if(CQ.on)cqLeaveAll();CQ.step=2;CQ.msg='';cqSetList();cqUi()}
function cqOpen(msg,st){CQ.on=0;CQ.pt=0;CQ.q=0;CQ.step=(st===undefined?2:st);CQ.cd=0;CQ.msg=msg||'';cqOn=true;$('cqmod').classList.remove('hide');cqSetList();cqUi()}
function cqLeaveAll(){fmStop();onStop();CQ.on=0;CQ.pt=0;CQ.q=0;CQ.sz=0;CQ.cd=0;cqRestore();ON.myMv=-1;ON.lob=null}
function cqBack(){if(CQ.on)cqLeaveAll();cqHide();CQ.msg='';mmSnd('back');mmGo(function(){mmShow('onmode')})}
function cqCancel(){mmSnd('back');
 if(CQ.pt===1&&ON.role==='host'&&!NET.on){CQ.q=0;CQ.sz=0;CQ.cd=0;dirUnreg(ON.code);ON.myMv=-1;CQ.step=0;CQ.msg='';onLobSend();cqSetList();cqUi();return}
 cqLeaveAll();CQ.step=0;CQ.msg='';cqSetList();cqUi()}
// ---- PARTY CODE: open a party (a private room with a code), friends join it, then you queue together
function cqCreateParty(){CQ.on=1;CQ.pt=1;CQ.q=0;CQ.sz=0;CQ.msg='';ON.myMv=-1;ON.lob=null;mmSnd('go');onStop();onClearErr();fmStop();onSet('OPENING PARTY...');onHost();cqHostInit();cqSetList();cqUi()}
function cqJoinParty(){var c=String($('cqpin').value||'').trim().toUpperCase();if(c.length<5){toast('ENTER THE 5 LETTER PARTY CODE');sfx('locked');return}
 CQ.on=1;CQ.pt=2;CQ.q=0;CQ.sz=0;CQ.step=3;CQ.pcode=c;CQ.msg='';ON.myMv=-1;ON.lob=null;mmSnd('go');onStop();onClearErr();fmStop();onSet('JOINING PARTY...');cqSetList();cqProfile();cqUi();onJoin(c)}
function cqLeaveParty(){mmSnd('back');cqLeaveAll();CQ.step=0;CQ.msg='';cqSetList();cqUi()}
function cqPartyFail(m){cqLeaveAll();CQ.step=0;CQ.msg=m;cqSetList();cqUi();sfx('locked')}
function cqPartyChips(box,nm,pl,me){box.innerHTML='';for(var i=0;i<nm.length;i++)box.appendChild(onChip(String(nm[i]||'P'+(i+1)).toUpperCase()+(i===0?' - LEADER':'')+(i===me?' - YOU':''),'#29adff',(pl[i]===undefined?-1:pl[i]),i===me))}
function cqPickParty(n){if(CQ.w&&!ntOk()){toast('WEEKLY MUTATORS NEED AN INTERNET CONNECTION');sfx('locked');ntSync();return}if(!ON.up||!ON.lbc||!ON.lbc.isJoinedToRoom()){toast('CONNECTING TO SERVER - PLEASE WAIT');sfx('locked');return}var mem=1+onOpenG().length;if(mem>cqNeed(n)){toast('YOUR PARTY IS TOO BIG FOR '+cqLbl(n));sfx('locked');return}
 CQ.sz=n;CQ.q=1;CQ.step=1;CQ.cd=0;CQ.msg='';CQ.tries=0;CQ.mgT=0;ON.cfg={m:'duel',map:0,fmt:(n===5?0:1),rv:1,cpu:0,dif:2};ON.myMv=-1;mmSnd('go');cqSetList();cqProfile();dirReg();onLobSend();cqUi()}
function cqPick(n){if(CQ.w&&!ntOk()){toast('WEEKLY MUTATORS NEED AN INTERNET CONNECTION');sfx('locked');ntSync();return}if(CQ.pt===1&&ON.role==='host'){cqPickParty(n);return}if(CQ.connBusy)return;
 CQ.connBusy=1;CQ.msg='CONNECTING TO GAME SERVERS...';cqUi();
 phEnsure(function(lbc){
  CQ.connBusy=0;
  if(!cqOn||CQ.step!==0)return;
  if(!lbc){CQ.msg=(ON.lastErr===32757)?'SERVER FULL (MAX 20 PLAYERS) - TRY AGAIN SOON':'COULD NOT CONNECT TO GAME SERVERS';cqUi();sfx('locked');toast(CQ.msg);return}
  CQ.sz=n;CQ.q=1;CQ.pt=0;CQ.step=1;CQ.on=1;CQ.cd=0;CQ.msg='';CQ.tries=0;CQ.mgT=0;CQ.mg=0;ON.myMv=-1;ON.lob=null;mmSnd('go');
  onStop();onClearErr();fmStop();FM.on=1;var my=FM.id;onSet('SEARCHING FOR A GAME...');cqSetList();cqProfile();cqUi();fmSearch(my);
 })}
function cqHostInit(){ON.cfg={m:'duel',map:0,fmt:1,rv:1,cpu:0,dif:2}}
function cqVote(d){if(!CQ.on)return;d=d<0?-1:1;var tt=cqNeed(CQ.sz),m=ON.myMv>=0?ON.myMv:-1,k=0,N=MAPS.length+1;
 do{m=(((m+1+d)%N)+N)%N-1;k++}while(m>=0&&!mapOk(m,tt)&&k<N+1);mmSnd('ok');setMyVote(m)}
function cqKey(a){if(a==='back'){if(CQ.step===1)cqCancel();else if(CQ.step===0)cqSizeBack();else cqBack();return}
 var L=CQL;if(!L.length)return;
 if(a==='up'||a==='down'){CQf=(CQf+(a==='up'?-1:1)+L.length)%L.length;cqFocus();mmSnd('mv')}
 else if(a==='left'||a==='right'){var it=L[CQf];if(it&&it.lr)it.lr(a==='left'?-1:1);else if(CQ.step!==1){CQf=(CQf+(a==='left'?-1:1)+L.length)%L.length;cqFocus();mmSnd('mv')}}
 else if(a==='ok'){var it2=L[CQf];if(it2){mmSnd('ok');it2.fn()}}}
function cqProfile(){var sv=x;try{var pf=pfSan(myProf());if(!pf)return;
 $('cqname').textContent=(nsan(uname)||'PLAYER').toUpperCase();
 var sv0=mmArmCtx,sk0=skinSel;try{mmArmCtx=$('cqav').getContext('2d');skinSel=pf.sk;mmBSkinPrev(pf.bs)}catch(e){}finally{mmArmCtx=sv0;skinSel=sk0}
 $('cqavt').innerHTML='HAT: '+SKINS[pf.sk].n.toUpperCase()+'<br>OUTFIT: '+BSKINS[pf.bs].n.toUpperCase();
 var gc=$('cqgun').getContext('2d');gc.setTransform(1,0,0,1,0,0);gc.clearRect(0,0,72,30);
 if(pf.g>=0){x=gc;var gi=pf.g;x.translate(gi===7?3:gi===8?9:gi===21?22:14,15);if(gi===7||gi===8)x.scale(.85,.85);else if(gi===21)x.scale(.78,.78);try{gun(gi,'#fff1e8',false,true)}catch(e){}x.setTransform(1,0,0,1,0,0)}
 else{gc.fillStyle='#fff1e8';gc.font='14px monospace';gc.textAlign='center';gc.fillText('?',36,20)}
 $('cqld').innerHTML='<div class="pfr"><b>GUN</b><em>'+ldGunName(pf.g)+'</em></div><div class="pfr"><b>ABILITY</b><em>'+ABL_N[pf.a]+'</em></div><div class="pfr"><b>UTILITY</b><em>'+ABL_N[pf.u]+'</em></div><div class="pfr"><b>TOTAL KILLS</b><em>'+fmtG(pf.k)+'</em></div>'
 }catch(e){}finally{x=sv}}
function cqUi(){if(!cqOn&&!CQ.on)return;if(NET.on){cqHide();return}if(!cqOn)return;
 if(CQ.pt===2&&ON.role==='join'&&ON.lob){var qn=ON.lob.qs|0;if(qn>0){CQ.w=ON.lob.qw?1:0;if(CQ.step!==1){CQ.sz=qn;CQ.q=1;CQ.step=1;cqSetList()}}else if(CQ.step!==3){CQ.sz=0;CQ.q=0;CQ.step=3;cqSetList()}}
 if(CQ.pt===0&&CQ.q&&ON.role==='join'&&ON.lob&&ON.lob.qs===0&&!NET.on){cqRetry();return}
 var s0=CQ.step===0,s2=CQ.step===2,s3=CQ.step===3;$('cqt').textContent=s2?'MATCHMAKING':cqTtl()+' MATCHMAKING';$('cqpanel').classList.toggle('wide',s0||s2);$('cqs2').classList.toggle('hide',!s2);$('cqs0').classList.toggle('hide',!s0);$('cqs1').classList.toggle('hide',CQ.step!==1);$('cqs3').classList.toggle('hide',!s3);
 if(s2){var wd=CQB.mw&&CQB.mw.querySelector('.cd');if(wd){var wm=mutCur();wd.textContent='THIS WEEK: '+wm.n+' - '+wm.d}return}
 if(s3){var L3=ON.lob,G3=L3&&L3.nm?L3.nm:[];$('cq3c').textContent=CQ.pcode;cqPartyChips($('cq3m'),G3,(L3&&L3.pl)||[],L3?(L3.me|0):-1);$('cq3s').textContent=L3?'WAITING FOR THE PARTY LEADER TO START QUEUING...':'JOINING PARTY...';return}
 if(s0){var par=CQ.pt===1;$('cqp0').classList.toggle('hide',par);$('cqp1').classList.toggle('hide',!par);
  if(par){$('cqpcode').textContent=(ON.up&&ON.code)?ON.code:'OPENING...';var Gp=onOpenG();cqPartyChips($('cqpmem'),[nsan(uname)].concat(Gp.map(function(g){return g.n||''})),[wi].concat(Gp.map(function(g){return g.wi})),0)}
  $('cqrul').textContent=(CQ.w?'THIS WEEK: '+mutCur().n+' - '+mutCur().d+' - ':'')+'TEAMS OR FFA - 5 STOCKS - HAZARDS ON - ALL DROPS - 3:00 TIME LIMIT - MAP VOTE';var r=$('cqres');r.textContent=CQ.msg||'';r.classList.toggle('hide',!CQ.msg);return}
 var H=ON.role==='host',L=ON.lob,need=cqNeed(CQ.sz),G=H?onOpenG():[],have=H?1+G.length:((L&&L.pl&&L.pl.length)||1),cd=H?CQ.cd:((L&&L.cd)|0);
 $('cqmeta').textContent=cqTtl()+' '+cqLbl(CQ.sz)+(CQ.w?' ('+mutCur().n+')':'')+' - '+Math.min(have,need)+'/'+need+' PLAYERS'+((CQ.pt===1&&ON.code)?' - PARTY '+ON.code:'')+(cd>0?' - MATCH FOUND! STARTING IN '+cd:'');
 $('cqst').textContent=cd>0?'VOTE FOR A MAP - MOST VOTES WINS':(ON.role?(have>=need?'GETTING READY...':'WAITING FOR MORE PLAYERS...'):'SEARCHING FOR A MATCH...');
 var nm=H?[nsan(uname)].concat(G.map(function(g){return g.n||''})):((L&&L.nm)||[]),pl=H?[wi].concat(G.map(function(g){return g.wi})):((L&&L.pl)||[]),me=H?0:((L&&L.me)|0),box=$('cqplr');box.innerHTML='';
 var FFA=CQ.sz===5,TR=FFA?1:2,FC=['#29adff','#ff004d','#00e436','#ffec27'];for(var t=0;t<TR;t++){var row=document.createElement('div');row.className='cqtr';var lb=document.createElement('div');lb.className='cqtl';lb.textContent=FFA?'FREE FOR ALL':'TEAM '+(t+1);row.appendChild(lb);
  for(var i=t;i<need;i+=TR){var ch;if(i<have){ch=onChip((String(nm[i]||'P'+(i+1)).toUpperCase())+(i===me?' YOU':''),FFA?FC[i%4]:(t?'#ff004d':'#29adff'),(pl[i]===undefined?-1:pl[i]),i===me)}
   else{ch=document.createElement('div');ch.className='onp cqe';var sp=document.createElement('span');sp.textContent='WAITING...';ch.appendChild(sp)}row.appendChild(ch)}
  box.appendChild(row)}
 var mine=ON.myMv>=0?ON.myMv:-1;CQB.vl.querySelector('.mbi').textContent='YOUR MAP VOTE: '+(mine>=0?MAPS[mine].n.toUpperCase():'NONE');$('cqvs').textContent=voteSummary()}
function cqMerge(){if(CQ.mg)return;CQ.mg=1;var my=ON.id;
 dirGet(function(l){CQ.mg=0;if(!CQ.on||ON.role!=='host'||NET.on||my!==ON.id||onOpenG().length)return;
  var c=(l||[]).filter(function(r){return r.qs===CQ.sz&&(r.qw|0)===cqWk()&&!r.g&&r.c!==ON.code&&r.n<cqNeed(CQ.sz)&&(r.n>1||r.c<ON.code)});if(!c.length)return;
  c.sort(function(a,b){return b.n-a.n});var r=c[0];CQ.tries=0;onStop();onClearErr();fmStop();ON.myMv=-1;FM.on=1;FM.joining=1;FM.cur=r.c;onSet('MATCH FOUND! JOINING ROOM '+r.c+'...');onJoin(r.c)})}
function cqRetry(){FM.joining=0;onStop();onClearErr();fmStop();ON.myMv=-1;CQ.cd=0;FM.on=1;var my=FM.id;onSet('SEARCHING FOR A GAME...');cqUi();FM.t=setTimeout(function(){fmSearch(my)},500+Math.random()*1000)}
function cqErr(a,b){if(!CQ.on)return false;if(NET.on){cqClose();return false}
 if(CQ.pt>0){cqPartyFail(CQ.pt===2?(a==='ROOM NOT FOUND'?'PARTY NOT FOUND - CHECK THE CODE':a==='ROOM IS FULL'?'THAT PARTY IS FULL':a==='MATCH IN PROGRESS'?'THAT PARTY IS IN A MATCH RIGHT NOW - TRY AGAIN SOON':a==='DISCONNECTED'?'THE PARTY WAS CLOSED':'COULD NOT JOIN THE PARTY'):'COULD NOT OPEN A PARTY - CHECK YOUR CONNECTION');return true}
 var rt=(a==='ROOM IS FULL'||a==='MATCH IN PROGRESS'||a==='ROOM NOT FOUND'||a==='DISCONNECTED');
 if(rt&&CQ.tries++<8){cqRetry();return true}cqClose();return false}
function cqAfter(msg){CQ.on=0;CQ.pt=0;CQ.q=0;CQ.cd=0;cqRestore();fmStop();onStop();ON.myMv=-1;ON.lob=null;try{mmShow('online')}catch(e){}cqOpen(String(msg||'').replace(/\n+/g,'\n'),0)}
function cqTick(){if(!CQ.on)return;
 if(CQ.q&&ON.role==='host'&&!NET.on&&ON.up){var need=cqNeed(CQ.sz),have=onNH();
  if(have>=need){if(CQ.cd<=0){CQ.cd=CQ_CD;onLobSend()}else{CQ.cd--;if(CQ.cd<=0){CQ.cd=0;netHostGo();return}onLobSend()}}
  else{if(CQ.cd){CQ.cd=0;onLobSend()}if(have===1&&++CQ.mgT>=6){CQ.mgT=0;cqMerge()}}}
 cqUi()}
setInterval(function(){try{cqTick()}catch(e){}},1000);
(function(){var sz=$('cqsz'),i;if(!sz)return;CQB.sz=[];
 for(i=1;i<=5;i++)(function(n){var b=document.createElement('button');b.className='card';
  b.innerHTML='<span class="cf"><span class="ci"><canvas class="thumb" width="120" height="68"></canvas><h3>'+(n===5?'FFA':n+'V'+n)+'</h3><span class="cd">'+['One on one. Just you against another player.','Team up with one partner against two.','Three on three. Work together with two partners.','Four on four. A full team fight.','Four players, every fighter for themselves. Last one standing wins.'][n-1]+'</span><span class="cd" style="display:block;margin-top:.35rem;color:#ffec27">MATCH TIME: ~'+[180,180,200,210,200][n-1]+' SEC</span><span class="tags"><span>'+cqNeed(n)+' PLAYERS</span><span>'+(n===5?'FREE FOR ALL':'TEAMS')+'</span><span>MAP VOTE</span></span></span></span>';
  cqThumb(b.querySelector('canvas'),n);b.onclick=function(){cqPick(n)};b.onmouseenter=function(){cqHover(b)};sz.appendChild(b);CQB.sz.push(b)})(i);
 CQB.bk=dwBtn('BACK','');CQB.bk.onclick=cqSizeBack;CQB.bk.onmouseenter=function(){cqHover(CQB.bk)};$('cqbkw').appendChild(CQB.bk);
 CQB.pcr=dwBtn('CREATE PARTY','');CQB.pcr.onclick=cqCreateParty;CQB.pcr.onmouseenter=function(){cqHover(CQB.pcr)};
 CQB.pin=document.createElement('input');CQB.pin.id='cqpin';CQB.pin.maxLength=5;CQB.pin.placeholder='CODE';CQB.pin.autocomplete='off';CQB.pin.spellcheck=false;
 CQB.pin.oninput=function(){var v=CQB.pin.value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(v!==CQB.pin.value)CQB.pin.value=v};
 CQB.pin.onkeydown=function(e){e.stopPropagation();if(e.key==='Enter'){e.preventDefault();cqJoinParty()}else if(e.key==='Escape'||e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();CQB.pin.blur();if(e.key!=='Escape')cqKey(e.key==='ArrowUp'?'up':'down')}};
 CQB.pin.onfocus=function(){cqHover(CQB.pin)};CQB.pin.onmouseenter=function(){cqHover(CQB.pin)};
 CQB.pjn=dwBtn('JOIN PARTY','');CQB.pjn.onclick=cqJoinParty;CQB.pjn.onmouseenter=function(){cqHover(CQB.pjn)};
 var p0=$('cqp0');p0.appendChild(CQB.pcr);p0.appendChild(CQB.pin);p0.appendChild(CQB.pjn);
 CQB.plv=dwBtn('LEAVE PARTY','');CQB.plv.onclick=cqLeaveParty;CQB.plv.onmouseenter=function(){cqHover(CQB.plv)};$('cqplw').appendChild(CQB.plv);
 CQB.lv3=dwBtn('LEAVE PARTY','');CQB.lv3.onclick=cqLeaveParty;CQB.lv3.onmouseenter=function(){cqHover(CQB.lv3)};$('cq3lw').appendChild(CQB.lv3);
 CQB.bk2=dwBtn('BACK','');CQB.bk2.onclick=cqBack;CQB.bk2.onmouseenter=function(){cqHover(CQB.bk2)};$('cqbk2w').appendChild(CQB.bk2);
 var md=$('cqmd');
 function mcard(t,d,tags,soon,drw){var b=document.createElement('button');b.className='card'+(soon?' soon':'');b.innerHTML='<span class="cf">'+(soon?'<span class="mtag">COMING SOON</span>':'')+'<span class="ci"><canvas class="thumb" width="120" height="68"></canvas><h3>'+t+'</h3><span class="cd">'+d+'</span><span class="tags">'+tags.map(function(x){return '<span>'+x+'</span>'}).join('')+'</span></span></span>';drw(b.querySelector('canvas'));b.onmouseenter=function(){cqHover(b)};md.appendChild(b);return b}
 CQB.mc=mcard('CASUAL','Relaxed matches with random players. Pick 1v1, 2v2, 3v3, 4v4 or a 4-player FFA, vote for a map and play.',['1V1 - 4V4','TEAMS','MAP VOTE'],0,function(c){cqThumb(c,2)});
 CQB.mc.onclick=cqPickCasual;
 CQB.mw=mcard('WEEKLY MUTATOR','A new rule twist every week, the same for everyone. Pick 1v1, 2v2, 3v3, 4v4 or a 4-player FFA.',['1V1 - 4V4','FFA','NEW EVERY WEEK'],0,function(c){var q=c.getContext('2d'),i,hw;q.imageSmoothingEnabled=false;q.fillStyle='#0a0d2a';q.fillRect(0,0,120,68);
  q.fillStyle='#83769c';q.fillRect(50,10,20,4);q.fillRect(54,14,12,16);
  for(i=0;i<28;i++){hw=6+Math.floor(i*.85);q.fillStyle='#83769c';q.fillRect(60-hw-2,30+i,2*hw+4,1)}
  for(i=0;i<26;i++){hw=6+Math.floor(i*.85);q.fillStyle=i<3?'#a8ff9e':'#00e436';if(i>=3||true)q.fillRect(60-hw,32+i,2*hw,1)}
  q.fillStyle='#fff1e8';q.fillRect(52,42,4,4);q.fillRect(66,48,4,4);q.fillRect(58,52,3,3);
  q.fillStyle='#ffec27';q.fillRect(60,2,4,4);q.fillRect(72,6,3,3);q.fillStyle='#ff77a8';q.fillRect(48,4,3,3);q.fillRect(66,0,3,3);
  q.fillStyle='#ffec27';q.fillRect(14,20,4,12);q.fillRect(10,26,8,4);q.fillRect(98,34,4,12);q.fillRect(94,40,8,4)});
 CQB.mw.onclick=cqPickWeekly;
 CQB.mr=mcard('RANKED','Climb the ranks against players of your skill level.',['SKILL BASED','RANKS','SEASONS'],1,function(c){var q=c.getContext('2d');q.fillStyle='#0a0d2a';q.fillRect(0,0,120,68);q.fillStyle='#ffec27';q.fillRect(44,40,32,8);q.fillRect(50,30,20,10);q.fillRect(44,18,6,12);q.fillRect(70,18,6,12);q.fillRect(50,12,20,18);q.fillStyle='#ff9d00';q.fillRect(54,16,12,10)});
 CQB.mr.onclick=cqRanked;
 var vr=$('cqvr');CQB.vp=dwBtn('&lt;','arr');CQB.vn=dwBtn('&gt;','arr');CQB.vl=dwBtn('YOUR MAP VOTE: NONE','');
 CQB.vp.onclick=function(){cqVote(-1)};CQB.vn.onclick=function(){cqVote(1)};CQB.vl.onclick=function(){cqVote(1)};CQB.vl.onmouseenter=function(){cqHover(CQB.vl)};
 vr.appendChild(CQB.vp);vr.appendChild(CQB.vl);vr.appendChild(CQB.vn);
 CQB.cx=dwBtn('CANCEL','');CQB.cx.onclick=cqCancel;CQB.cx.onmouseenter=function(){cqHover(CQB.cx)};$('cqcxw').appendChild(CQB.cx)})();
// ---- online map votes
function onVotes(){try{if(ON.role==='host')return[ON.myMv>=0?ON.myMv:-1].concat(onOpenG().map(function(g){return g.mv>=0?g.mv:-1}));return((ON.lob&&ON.lob.vt)||[]).map(function(v){v=Math.round(+v);return(v>=0&&v<MAPS.length)?v:-1})}catch(e){return[]}}
function voteWinner(n){var cnt={},best=0,ws=[];onVotes().forEach(function(v){if(v>=0&&v<MAPS.length&&mapOk(v,n))cnt[v]=(cnt[v]||0)+1});
 Object.keys(cnt).forEach(function(k){if(cnt[k]>best){best=cnt[k];ws=[+k]}else if(cnt[k]===best)ws.push(+k)});return ws.length?ws[Math.floor(Math.random()*ws.length)]:-1}
function voteSummary(){var cnt={},o=[];onVotes().forEach(function(v){if(v>=0)cnt[v]=(cnt[v]||0)+1});Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a]||a-b}).forEach(function(k){o.push(MAPS[k].n.toUpperCase()+' x'+cnt[k])});return o.length?'MAP VOTES: '+o.join(' - ')+' (MOST VOTES WINS, TIES ARE RANDOM)':'MAP VOTES: NONE YET - THE HOST PICKS THE MAP'}
function setMyVote(m){ON.myMv=m;if(ON.role==='host')onLobSend();else{onSendHi();onRender()}}
// ---- online usernames
function nsan(v){return String(v||'').replace(/[^A-Za-z0-9 _-]/g,'').replace(/\s+/g,' ').trim().slice(0,14)}
function netNm(e){if(!NET.on||!NET.nms||!e)return'';if(!(e.hum||e===P))return'';var n=NET.nms[e.id|0];return n?String(n).toUpperCase():''}
function onNm(i){try{if(!ON.role)return'';var a=ON.role==='host'?[nsan(uname)].concat(onOpenG().map(function(g){return g.n||''})):((ON.lob&&ON.lob.nm)||[]);var q=a[i];return q?String(q).toUpperCase():''}catch(e){return''}}
// ---- username (settings row + first-run prompt)
var UNKEY='stixelshot2.username',uname='',unOn=false,unFirst=false,unAsked=false;
(function(){try{uname=(localStorage.getItem(UNKEY)||'').slice(0,14)}catch(e){}})();
function unClean(v){return String(v||'').replace(/\s+/g,' ').trim()}
function unValid(v){if(v.length<3)return'AT LEAST 3 CHARACTERS';if(v.length>14)return'MAX 14 CHARACTERS';if(!/^[A-Za-z0-9 _-]+$/.test(v))return'LETTERS, NUMBERS, SPACE, _ AND - ONLY';return''}
function unOpen(first){unFirst=!!first;unOn=true;var m=$('unmod'),e=$('unin');$('untitle').textContent=first?'WELCOME! PICK A USERNAME':(uname?'CHANGE USERNAME':'CHOOSE A USERNAME');$('uncx').querySelector('.mbi').textContent=first?'SKIP':'CANCEL';$('unerr').textContent='';e.value=uname||'';m.classList.remove('hide');try{e.focus();e.select()}catch(x){}setTimeout(function(){try{e.focus();e.select()}catch(x){}},30)}
function unClose(){unOn=false;$('unmod').classList.add('hide');try{$('unin').blur()}catch(e){}if(mmS==='opts'&&typeof mmOptsUi==='function')mmOptsUi();if(mmS==='profile')profUi()}
function unSubmit(){var v=unClean($('unin').value),er=unValid(v);if(er){$('unerr').textContent=er;try{sfx('locked')}catch(e){}return}uname=v;try{localStorage.setItem(UNKEY,uname)}catch(e){}unClose();try{mmSnd('ok')}catch(e){}toast('USERNAME: '+uname.toUpperCase())}
function unCancel(){unClose();try{mmSnd('back')}catch(e){}}
// ---- first-run texture chooser (pixelated vs smooth), shown once before the username prompt
var GFXASK='stixelshot2.gfxchosen',GFXPEND='stixelshot2.gfxpending',gfxOn=false,gfxPick=0,gfxAskedNow=false;
var gfxNeeded=(function(){try{if(localStorage.getItem(GFXASK))return false;return !localStorage.getItem(SETKEY)||localStorage.getItem(GFXPEND)==='1'}catch(e){return false}})();
function gfxDrawPrev(){var col='#ff004d';paintHead($('gfxpxc').getContext('2d'),100,col,false,null);var c=$('gfxsmc').getContext('2d'),k=2,S=26/12,ox=11,oy=21;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,96,96);c.fillStyle=col;c.beginPath();c.arc(24*k,34*k,13*k,0,Math.PI*2);c.fill();c.fillStyle='#000';[4,8].forEach(function(gx){c.beginPath();c.arc((ox+gx*S)*k,(oy+5*S)*k,S*k*.95,0,Math.PI*2);c.fill()});c.strokeStyle='#000';c.lineWidth=S*k*.8;c.lineCap='round';c.beginPath();c.moveTo((ox+4.5*S)*k,(oy+8.4*S)*k);c.quadraticCurveTo((ox+6*S)*k,(oy+10.2*S)*k,(ox+7.5*S)*k,(oy+8.4*S)*k);c.stroke()}
function gfxUi(){$('gfxpx').classList.toggle('on',gfxPick===0);$('gfxsm').classList.toggle('on',gfxPick===1)}
function gfxOpen(){gfxOn=true;gfxAskedNow=true;gfxPick=0;try{localStorage.setItem(GFXPEND,'1')}catch(e){}gfxDrawPrev();gfxUi();$('gfxmod').classList.remove('hide')}
function gfxConfirm(){gfxSm=gfxPick===1;gfxApply();gfxOn=false;gfxNeeded=false;$('gfxmod').classList.add('hide');try{localStorage.setItem(GFXASK,'1');localStorage.removeItem(GFXPEND)}catch(e){}try{saveSet()}catch(e){}try{mmSnd('ok')}catch(e){}unAuto('main')}
function gfxMove(){gfxPick=gfxPick?0:1;gfxUi();try{mmSnd('mv')}catch(e){}}
function gfxKey(a){if(a==='left'||a==='right'||a==='up'||a==='down'||a==='ArrowLeft'||a==='ArrowRight'||a==='ArrowUp'||a==='ArrowDown'||a==='a'||a==='d'||a==='A'||a==='D'||a==='Tab')gfxMove();else if(a==='ok'||a==='Enter'||a===' ')gfxConfirm()}
(function(){$('gfxpx').onclick=function(){gfxPick=0;gfxUi();gfxConfirm()};$('gfxsm').onclick=function(){gfxPick=1;gfxUi();gfxConfirm()};$('gfxpx').onmouseenter=function(){if(gfxPick!==0){gfxPick=0;gfxUi()}};$('gfxsm').onmouseenter=function(){if(gfxPick!==1){gfxPick=1;gfxUi()}}})();
function unAuto(n){if(n==='main'&&gfxNeeded&&!gfxOn){gfxOpen();return}if(n==='main'&&!uname&&!unAsked&&!unOn&&!gfxOn){unAsked=true;unOpen(true)}}
(function(){var e=$('unin');e.addEventListener('keydown',function(ev){ev.stopPropagation();if(ev.key==='Enter'){ev.preventDefault();unSubmit()}else if(ev.key==='Escape'){ev.preventDefault();unCancel()}});e.addEventListener('input',function(){$('unerr').textContent=''});$('unok').onclick=unSubmit;$('uncx').onclick=unCancel})();

var padOn=(function(){try{return matchMedia('(pointer:coarse)').matches}catch(e){return false}})();
function padApply(){document.body.classList.toggle('padon',!!padOn)}
// ---- GOLD + WEAPON UNLOCKS ----
var gfxSm=false;function gfxApply(){document.body.classList.toggle('smooth',gfxSm);rsApply()}
// SMOOTH = real high-res rendering: 4x the pixels, no 16-colour crush, anti-aliased shapes, round limbs
function rsApply(){var r=gfxSm?2:.5;if(RS===r&&cv.width===W*r)return;RS=r;cv.width=W*RS;cv.height=H*RS;try{if(typeof run!=='undefined'&&run)draw()}catch(e){}}
var GKEY='stixelshot2.gold',PRICE=[0,10000,4000,6000,3000,500,100000,25000,500000,1000,115000,0,60000,40000,30000,45000,10000,8000,18000,25000,0,30000,22000,12000,150000,35000,50000,60000,28000,12000],KILL_G=100,ASSIST_G=500,WIN_G=1000,gold=0,owned=[1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0],runGold=0,matchPaid=false;
var lockedBuf=null,lockedEl=null;
function loadLocked(){if(lockedBuf||!AC)return;try{decodeB64(B64G('LOCKED'),function(b){lockedBuf=b},function(){})}catch(e){}}
var WORD=WEAPONS.map(function(w,i){return i}).sort(function(a,b){return PRICE[a]-PRICE[b]||a-b});
function armW(p){return armTab===0?WORD[p]:p}
function ABL_TL(){return armTab===4?ABL_LST[1]:ABL_LST[0]}
function armSelIdx(){if(armTab>=6)return 0;if(armTab===5){for(var q=0;q<LDS.length;q++)if(ldIsCur(LDS[q]))return q;return 0}return armTab>=3?ABL_TL().indexOf(loOk(0)[armTab-3]):armTab===2?skinSel:armTab===1?bskSel:WORD.indexOf(wi)}
function mmLoUi(){var pos=mmSel.arm,i=ABL_TL()[pos],g=ABL_GRP[i],L=$('alist').children;hdrS.textContent=armTab===4?'ARMORY: UTILITIES  <  >':'ARMORY: ABILITIES  <  >';
 for(var k=0;k<L.length;k++){var q=ABL_TL()[k];L[k].classList.toggle('sel',k===pos);L[k].classList.toggle('eq',loOk(0)[ABL_GRP[q]]===q);L[k].classList.toggle('lk',!abOwn[q]);var pe=L[k].querySelector('.pr');if(pe)pe.textContent=abOwn[q]?ABL_GN[ABL_GRP[q]]:fmtG(ABL_P[q])}
 if(L[pos]&&L[pos].scrollIntoView)try{L[pos].scrollIntoView({block:'nearest'})}catch(e){}
 $('ar-n').textContent=ABL_N[i];$('ar-d').textContent=ABL_D[i]+'. ('+ABL_GN[g]+': you can equip one ability and one utility per match.)';
 var c=mmArmCtx;c.setTransform(1,0,0,1,20,-1);ablIcon(c,i);c.setTransform(1,0,0,1,0,0);
 $('ar-s').innerHTML='<div class="sb"><b>COOLDOWN</b><span class="tr"><i style="width:'+Math.round(ABL_MAX[i]/32*100)+'%"></i></span><em>'+ABL_MAX[i]+'s</em></div>';
 var ap=$('ar-p'),eq=loOk(0)[g]===i,pr=ABL_P[i];ap.className=abOwn[i]?(eq?'eqd':'own'):(gold>=pr?'buy':'lkd');
 ap.textContent=abOwn[i]?(eq?'EQUIPPED AS YOUR '+ABL_GN[g]:'OWNED - CLICK / ENTER TO EQUIP AS YOUR '+ABL_GN[g]):(gold>=pr?'PRICE '+fmtG(pr)+' GOLD - CLICK / ENTER TO BUY':'LOCKED - '+fmtG(pr)+' GOLD ('+fmtG(pr-gold)+' MORE NEEDED)')}
function mmLoEquip(i){var bought=false,pr=ABL_P[i];if(!abOwn[i]){if(gold<pr){toast('Need '+fmtG(pr-gold)+' more gold');sfx('locked');mmLoUi();return}gold-=pr;abOwn[i]=1;bought=true;abOwnSave();goldSave();goldUi()}
 LO[0][ABL_GRP[i]]=i;loSave();toast((bought?'Bought & equipped ':'Equipped ')+ABL_N[i]+' ('+ABL_GN[ABL_GRP[i]].toLowerCase()+')');mmSnd('ok');mmLoUi()}

// ---- LOADOUTS (Armory tab 6): 5 slots, each saves your gun + ability + utility. ENTER / click equips a filled slot (or saves into an empty one), E saves your current setup into the slot, DEL clears it.
var LDKEY='stixelshot.loadouts',LDS=[null,null,null,null,null];
function ldStore(){if(TUT.rng)return;try{localStorage.setItem(LDKEY,JSON.stringify(LDS))}catch(e){}}
function ldCur(){var l=loOk(0);return{g:p1Rnd?-1:wi,a:l[0],u:l[1]}}
function ldIsCur(s){if(!s)return false;var c=ldCur();return s.g===c.g&&s.a===c.a&&s.u===c.u}
var ldRen=-1;
function ldName(i){var s=LDS[i];return s&&s.n?s.n:'LOADOUT '+(i+1)}
function ldRenStart(i){if(!LDS[i]){toast('Save something in this slot first');sfx('locked');return}ldRen=i;var e=$('ar-name');$('ar-n').style.display='none';e.style.display='block';e.value=LDS[i].n||'';e.focus();e.select()}
function ldRenEnd(ok){if(ldRen<0)return;var i=ldRen,e=$('ar-name');ldRen=-1;var v=e.value.replace(/\s+/g,' ').trim().slice(0,14);e.style.display='none';$('ar-n').style.display='';e.blur();if(ok&&LDS[i]){if(v)LDS[i].n=v;else delete LDS[i].n;ldStore();toast(v?'Renamed to '+v.toUpperCase():'Name reset')}if(mmS==='arm')mmArmUi()}
(function(){var e=$('ar-name');e.addEventListener('keydown',function(ev){ev.stopPropagation();if(ev.key==='Enter'){ev.preventDefault();ldRenEnd(true)}else if(ev.key==='Escape'){ev.preventDefault();ldRenEnd(false)}});e.addEventListener('blur',function(){ldRenEnd(true)})})();
function ldGunName(g){return g<0?'RANDOM':WEAPONS[g].n.toUpperCase()}
function ldSaveSlot(i){var o=LDS[i];LDS[i]=ldCur();if(o&&o.n)LDS[i].n=o.n;ldStore();toast('Saved to '+ldName(i).toUpperCase());mmSnd('ok');mmArmUi()}
function ldClear(i){if(!LDS[i]){mmSnd('mv');return}var nm=ldName(i);LDS[i]=null;ldStore();toast('Cleared '+nm.toUpperCase());mmSnd('mv');mmArmUi()}
function ldEquip(i){var s=LDS[i];if(!s){ldSaveSlot(i);return}
 if((s.g>=0&&!owned[s.g])||!abOwn[s.a]||!abOwn[s.u]){toast('This loadout has locked items');sfx('locked');return}
 if(s.g<0){p1Rnd=true}else pick(s.g);
 LO[0][0]=s.a;LO[0][1]=s.u;loSave();saveSet();toast('Equipped '+ldName(i).toUpperCase());mmSnd('ok');mmArmUi()}
function mmLdUi(){if(ldRen>=0&&ldRen!==mmSel.arm)ldRenEnd(true);var pos=mmSel.arm,s=LDS[pos],L=$('alist').children,cur=ldCur();hdrS.textContent='ARMORY: LOADOUTS  <  >';
 for(var k=0;k<L.length;k++){L[k].classList.toggle('sel',k===pos);L[k].classList.toggle('eq',ldIsCur(LDS[k]));L[k].classList.toggle('lk',!LDS[k]);var ls=L[k].querySelector('.mbi span');if(ls)ls.textContent=(k+1)+'. '+ldName(k).toUpperCase()}
 if(L[pos]&&L[pos].scrollIntoView)try{L[pos].scrollIntoView({block:'nearest'})}catch(e){}
 $('ar-n').textContent=ldName(pos).toUpperCase();
 var sv=x;x=mmArmCtx;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,72,30);if(s&&s.g>=0){var gi=s.g;x.translate(gi===7?3:gi===8?9:gi===21?22:14,15);if(gi===7||gi===8)x.scale(.85,.85);else if(gi===21)x.scale(.78,.78);gun(gi,'#fff1e8',false,true)}x.setTransform(1,0,0,1,0,0);x=sv;
 $('ar-d').textContent=s?'Your saved gun, ability and utility. Equip it to use all three in your next match.':'Empty slot. Set up your gun, ability and utility, then SAVE to store them here.';
 $('ar-s').innerHTML=s?'<div class="sb ld"><b>GUN</b><em>'+ldGunName(s.g)+'</em></div><div class="sb ld"><b>ABILITY</b><em>'+ABL_N[s.a]+'</em></div><div class="sb ld"><b>UTILITY</b><em>'+ABL_N[s.u]+'</em></div>':'';
 $('ar-k').textContent='YOUR CURRENT SETUP: '+ldGunName(cur.g)+' / '+ABL_N[cur.a]+' / '+ABL_N[cur.u];
 var ap=$('ar-p');ap.className=s?(ldIsCur(s)?'eqd':'own'):'buy';ap.textContent=s?(ldIsCur(s)?'EQUIPPED':'CLICK / ENTER TO EQUIP'):'EMPTY - CLICK / ENTER TO SAVE YOUR CURRENT SETUP HERE';
 var b=$('ar-b');b.innerHTML='';
 function mk(t,c,f){var e=document.createElement('button');e.textContent=t;e.className=c;e.onclick=function(ev){ev.stopPropagation();if(mmS==='arm')f()};b.appendChild(e)}
 if(s)mk('EQUIP','',function(){ldEquip(mmSel.arm)});
 if(s)mk('RENAME','',function(){ldRenStart(mmSel.arm)});
 mk(s?'OVERWRITE WITH CURRENT':'SAVE CURRENT','sv',function(){ldSaveSlot(mmSel.arm)});
 if(s)mk('CLEAR','cl',function(){ldClear(mmSel.arm)})}
function goldSave(){if(TUT.rng)return;try{localStorage.setItem(GKEY,JSON.stringify({g:gold,o:owned}))}catch(e){}}
function goldLoad(){var d=null;try{d=JSON.parse(localStorage.getItem(GKEY)||'null')}catch(e){}
 if(d&&typeof d==='object'){if(isFinite(d.g)&&d.g>=0)gold=Math.floor(d.g);if(Array.isArray(d.o))for(var i=0;i<owned.length;i++)owned[i]=d.o[i]?1:0}
 for(var j=0;j<PRICE.length;j++)if(!PRICE[j])owned[j]=1;owned[0]=1}
function fmtG(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
function nextOwned(d){var n=WEAPONS.length,p=WORD.indexOf(wi);for(var k=0;k<n;k++){p=(p+d+n)%n;if(owned[WORD[p]])return WORD[p]}return wi}
function goldUi(){killHud();var t=fmtG(gold),a=$('gold'),b=$('goldm');if(a)a.textContent=t;if(b)b.textContent=t;
 document.querySelectorAll('#weps .wp').forEach(function(e,j){e.classList.toggle('lk',!owned[WORD[j]])})}
function cpuSlot(i){return i>0&&!hum[i]}
function gunOk(i,k){return !!owned[k]||cpuSlot(i)}
function rndAny(){return WORD[Math.floor(Math.random()*WORD.length)]}
function rndOwned(){var a=[];for(var i=0;i<owned.length;i++)if(owned[i])a.push(i);return a[Math.floor(Math.random()*a.length)]}
function cycG(c,d,si){var p=c<0?-1:WORD.indexOf(c);for(var k=0;k<=WEAPONS.length;k++){p+=d;if(p>WORD.length-1)p=-1;if(p<-1)p=WORD.length-1;if(p<0)return -1;if(owned[WORD[p]]||(si>0&&!hum[si]))return WORD[p]}return -1}
function showEarned(n,b){var e=$('gearn');if(!e)return;e.innerHTML='<i class="gc"></i> +'+fmtG(n)+' GOLD EARNED'+(b?' <small>(MATCH WIN +'+fmtG(b)+')</small>':'');e.classList.remove('hide')}
var TUT={on:0,i:0};function addGold(n){if(TUT.on)return;gold+=n;runGold+=n;goldSave();goldUi()}
// ASSIST: anyone (other than the killer) who damaged the victim in the last 10s gets ASSIST_G gold; remote players are paid through the same 'gold' message as kills
function asstPay(v,ng){var as=v.asst,k=v.lk;v.asst=null;if(!as||!k)return;var now=performance.now();for(var i=0;i<as.length;i++){var a=as[i].o;if(!a||a===k||a===v||now-as[i].t>10000)continue;if(gmode==='duel'&&a.tm===v.tm)continue;var ax=a===P?0:a.id;if(ax>=0&&ax<8)asl[ax]++;if(ng)continue;if(a===P){if(gmode==='endless'||hum[0])addGold(ASSIST_G)}else if(a.net&&NET.on)netGold(a.net,ASSIST_G)}}
goldLoad();
var ecl=['#29adff','#ff77a8','#ffec27','#fff1e8'],EPAL=[['BLUE','#29adff'],['YELLOW','#ffec27'],['GREEN','#00e436'],['WHITE','#fff1e8'],['PINK','#ff77a8'],['ORANGE','#ff7a1a'],['BROWN','#8b5a2b'],['BLACK','#333333']];
function ecName(i){for(var k=0;k<EPAL.length;k++)if(EPAL[k][1]===ecl[i])return EPAL[k][0];return 'CUSTOM'}
function ecCycle(i){var k=-1,n;for(var q=0;q<EPAL.length;q++)if(EPAL[q][1]===ecl[i])k=q;for(var t=0;t<EPAL.length;t++){k=(k+1)%EPAL.length;var used=false;for(var j=0;j<np;j++)if(j!==i&&ecl[j]===EPAL[k][1])used=true;if(!used)break}ecl[i]=EPAL[k][1]}
function nsv(k,v){return NET.on&&NET.bak&&NET.bak[k]!==undefined?NET.bak[k]:v}
function saveSet(){if(TUT.rng||window.__imp||DWV.active)return;try{localStorage.setItem(SETKEY,JSON.stringify({gm:nsv('gm',gmode),npD:nsv('npD',npD),npE:nsv('npE',npE),hum:nsv('hum',hum),tms:nsv('tms',tms),dfs:nsv('dfs',dfs),hgun:nsv('hgun',hgun),wi:nsv('wi',wi),rv:nsv('rv',revDuel),ff:nsv('ff',duelFF),ft:duelFT,sty:duelStyle,sk:duelStk,dp:duelDrops,hz:duelHaz,mut:duelMut,tl:duelTL,pch:duelChute,dk:duelKinds,mus:musOn,snd:snd,mv:masterVol,hb:showHb,hud:hudOn,aim:aimKeys,ar:aimReset,rw:p1Rnd,gfx:gfxSm,bld:bloodOn,shk:shakeOn,ao:ammoOver,dn:dmgNum,aop:ammoPer,aa:aimAssistOn,bav:botAv,pad:padOn,ec:ecl}))}catch(e){}}
function loadSet(){var d=null;try{d=JSON.parse(localStorage.getItem(SETKEY)||'null')}catch(e){}
 if(d&&typeof d==='object'){
  var ar=function(a,lo,hi,t){if(Array.isArray(a)&&a.length>=4)for(var i=0;i<Math.min(a.length,8);i++){var v=+a[i];if(v>=lo&&v<=hi)t[i]=Math.round(v)}};
  ar(d.hum,0,1,hum);ar(d.tms,0,7,tms);ar(d.dfs,0,4,dfs);ar(d.hgun,-1,WEAPONS.length-1,hgun);
  if(d.npD>=2&&d.npD<=8)npD=Math.round(d.npD);if(d.npE>=1&&d.npE<=4)npE=Math.round(d.npE);
  if(d.wi>=0&&d.wi<WEAPONS.length)wi=Math.round(d.wi);
  if(Array.isArray(d.ec))for(var ei=0;ei<4;ei++)if(typeof d.ec[ei]==='string'&&/^#[0-9a-f]{6}$/i.test(d.ec[ei]))ecl[ei]=d.ec[ei];if(typeof d.rv==='boolean')revDuel=d.rv;if(typeof d.ff==='boolean')duelFF=d.ff;if(typeof d.ft==='number'&&d.ft>=3&&d.ft<=10)duelFT=d.ft|0;if(typeof d.sk==='number'&&d.sk>=1&&d.sk<=10)duelStk=d.sk|0;if(typeof d.dp==='boolean')duelDrops=d.dp;if(typeof d.hz==='boolean')duelHaz=d.hz;if(typeof d.mut==='boolean')duelMut=d.mut;if(typeof d.tl==='number'&&(DUR_L.indexOf(d.tl)>=0))duelTL=d.tl;if(typeof d.pch==='boolean')duelChute=d.pch;if(d.dk&&typeof d.dk==='object')for(var dk_ in duelKinds)if(typeof d.dk[dk_]==='boolean')duelKinds[dk_]=d.dk[dk_];if(typeof d.mus==='boolean')musOn=d.mus;if(typeof d.snd==='boolean')snd=d.snd;if(typeof d.mv==='number'&&d.mv>=0&&d.mv<=100)masterVol=Math.round(d.mv);
  if(typeof d.pad==='boolean')padOn=d.pad;if(typeof d.bav==='boolean')botAv=d.bav;if(typeof d.hb==='boolean')showHb=d.hb;if(typeof d.hud==='boolean'){hudOn=d.hud;hudApply()}if(typeof d.aim==='boolean')aimKeys=d.aim;if(typeof d.ar==='boolean')aimReset=d.ar;if(typeof d.gfx==='boolean'){gfxSm=d.gfx;gfxApply()}if(typeof d.bld==='boolean')bloodOn=d.bld;if(typeof d.shk==='boolean')shakeOn=d.shk;if(typeof d.ao==='boolean')ammoOver=d.ao;if(typeof d.dn==='boolean')dmgNum=d.dn;if(d.aop&&typeof d.aop==='object')ammoPer=d.aop;if(typeof d.aa==='boolean')aimAssistOn=d.aa;
  if(d.gm==='duel'||d.gm==='endless')gmode=d.gm}
 if(!owned[wi])wi=0;for(var q=0;q<8;q++)if(hgun[q]>=0&&!owned[hgun[q]]&&(q===0||hum[q]))hgun[q]=-1;setMode(gmode);pick(wi);if(d&&d.rw===true)p1Rnd=true;musUi();padApply();$('mu').textContent=snd?'\uD83D\uDD0A':'\uD83D\uDD07'}
addEventListener('pagehide',saveSet);addEventListener('beforeunload',saveSet);document.addEventListener('visibilitychange',function(){if(document.hidden)saveSet()});
function pick(i){if(run&&!TUT.rng)return;if(!owned[i]){toast('LOCKED - '+fmtG(PRICE[i])+' GOLD (buy in Armory)');sfx('locked');return}p1Rnd=false;wi=i;reloading=0;$('g').textContent=WEAPONS[i].n;document.querySelectorAll('#weps .wp').forEach(function(b,j){b.classList.toggle('on',j===i);b.setAttribute('aria-pressed',j===i)});drawGunIcon();if(P){P.cd=.15;ui()}}
WORD.forEach(function(q,i){var w=WEAPONS[q];var b=document.createElement('button');b.className='wp';b.innerHTML='<b>'+(i+1)+'. '+w.n+'</b><small>'+w.d+'</small>';b.onclick=function(){pick(q)};$('weps').appendChild(b)});goldUi();

$('rl').addEventListener('pointerdown',function(e){e.preventDefault();keys.r=1;doReload()});['pointerup','pointerleave','pointercancel'].forEach(function(n){$('rl').addEventListener(n,function(){keys.r=0})});
$('dashb').addEventListener('pointerdown',function(e){e.preventDefault();dashP()});
var EW=[
 {pel:1,sp:560,dm:1.1,spr:.2,life:1.2,kick:40,rg:480,dy:110,cd:function(w){return Math.max(.7,1.6-w*.08)},cr:.6},
 {pel:1,sp:600,dm:.75,spr:.35,life:1.1,kick:30,rg:520,dy:110,cd:function(w){return Math.max(.3,.7-w*.03)},cr:.3},
 {pel:1,sp:560,dm:.5,spr:.45,life:1,kick:20,rg:420,dy:110,cd:function(w){return Math.max(.2,.45-w*.02)},cr:.2},
 {pel:1,sp:560,dm:.4,spr:.4,life:.9,kick:15,rg:380,dy:110,cd:function(w){return Math.max(.22,.5-w*.02)},cr:.2},
 {pel:5,sp:480,dm:.5,spr:.55,life:.4,kick:200,rg:260,dy:110,cd:function(w){return Math.max(1.2,2.2-w*.1)},cr:.6},
 {pel:3,sp:560,dm:.45,spr:.12,life:1.1,kick:40,rg:460,dy:110,cd:function(w){return Math.max(.9,1.8-w*.08)},cr:.5},
 {pel:1,sp:1000,dm:2,spr:.08,life:1.2,kick:200,rg:700,dy:150,cd:function(w){return Math.max(1.8,3-w*.1)},cr:.8}];
EW[10]={pel:1,sp:600,dm:.4,spr:.4,life:1,kick:15,rg:480,dy:110,cd:function(w){return Math.max(.12,.3-w*.01)},cr:.2};
EW[11]={pel:1,sp:560,dm:.3,spr:.4,life:.8,kick:12,rg:360,dy:110,cd:function(w){return Math.max(.14,.35-w*.015)},cr:.2};
EW[12]={pel:1,sp:900,dm:.6,spr:.05,life:1.2,kick:20,rg:560,dy:110,cd:function(w){return Math.max(.5,1.1-w*.05)},cr:.3};
EW[13]={pel:1,sp:1000,dm:1.2,spr:.06,life:1.2,kick:160,rg:680,dy:150,cd:function(w){return Math.max(1.3,2.4-w*.1)},cr:.7};
EW[9]={pel:3,sp:600,dm:.5,spr:.1,life:1.25,kick:40,rg:520,dy:110,cd:function(w){return Math.max(.8,1.6-w*.08)},cr:.5};
EW[17]={pel:1,sp:560,dm:.5,spr:.25,life:1.5,kick:20,rg:440,dy:110,cd:function(w){return Math.max(.4,.9-w*.04)},cr:.3};
// enemies can be handed any weapon the player owns, so every non-melee gun needs an entry here (a missing one threw an error every frame and froze Endless for good)
EW[14]={pel:1,sp:480,dm:.3,spr:.3,life:.45,kick:6,rg:220,dy:110,cd:function(w){return Math.max(.1,.26-w*.01)},cr:.15};
EW[15]={pel:1,sp:560,dm:.6,spr:.1,life:1.4,kick:20,rg:420,dy:110,cd:function(w){return Math.max(.6,1.3-w*.05)},cr:.4};
EW[16]={pel:1,sp:520,dm:.5,spr:.1,life:1.5,kick:12,rg:440,dy:110,cd:function(w){return Math.max(.5,1.1-w*.05)},cr:.3};
EW[28]={pel:1,sp:580,dm:.5,spr:.06,life:1.5,kick:60,rg:480,dy:140,cd:function(w){return Math.max(.7,1.4-w*.05)},cr:.4};
EW[29]={pel:1,sp:820,dm:.45,spr:.03,life:1.1,kick:16,rg:540,dy:110,cd:function(w){return Math.max(.35,.75-w*.03)},cr:.3};
function mk(px,py,team){return{x:px,y:py,vx:0,vy:0,hp:team?100:60,gpa:team?0:undefined,team:team,dir:team?1:-1,cd:0,g:false,ang:0,t:Math.random()*9,jt:1+Math.random()*2}}
function hudP(){if(NET.on&&NET.role==='join'){var all=[P].concat(allies,foes);for(var i=0;i<all.length;i++)if((all[i].id|0)===0&&all[i].hum)return all[i];for(var j=0;j<all.length;j++)if((all[j].id|0)===0)return all[j]}return P}
function ui(){var hpP=hudP(),hid=(hpP.id|0),hg=(hpP===P?wi:(hpP.gk|0)),hrel=(hpP===P?reloading:(hpP.rel||0)),ham=(hpP===P?ammo[wi]:(hpP.am||0));try{$('w').textContent=wave}catch(e){}try{tlUi()}catch(e){}$('ds').textContent=sc.slice(0,np).join(' - ');$('dr').textContent=rnd;var sk0=stkOn();$('dsl').textContent=sk0?(DWV.active?'Match '+(DWV.n+1)+' - Stocks':'Stocks'):'Score';$('drw').classList.toggle('hide',sk0);$('dk').textContent=(DWV.active?DWV.k:0)+(kl[hid]|0);$('dasst').textContent=(DWV.active?DWV.a:0)+(asl[hid]|0);$('dstat').classList.toggle('hide',gmode!=='duel');[].forEach.call(document.querySelectorAll('.es'),function(n){n.classList.toggle('hide',gmode==='duel')});try{drawHead()}catch(e){}var du=(gmode==='endless'?((NET.on&&NET.role==='join')?([P].concat(allies).filter(function(f){return f!==hpP}).length>0):allies.length>0):(gmode==='duel'))&&run;$('ehud').classList.toggle('hide',!du);if(du){try{eui(1)}catch(e){}}var hp=Math.max(0,hpP.hp);$('fill').style.width=Math.min(100,hp)+'%';$('fill').style.background=hp<30?'#ff004d':(gmode==='duel'?fc(hpP):(hpP.col||'#29adff'));$('over').style.width=Math.min(100,Math.max(0,hp-100))+'%';$('bar').setAttribute('aria-valuenow',Math.round(hp));$('oh').classList.toggle('hide',hpP.hp<=100);$('k').textContent=kl[hid];$('w').textContent=wave;$('b').textContent=best;$('a').textContent=hrel>0?'Reloading':(WEAPONS[hg].melee?'R: Slice':(WEAPONS[hg].vac?'R: Shoot Trash':ham+'/'+MAG[hg]))}
var mapRand=false,rndHold=0,p1Rnd=false;
// Random map picked in the duel setup: show a mystery '?' scene instead of the map that was rolled for the preview
function rndView(){return mapRand&&!rndHold&&!run&&!stageOn&&gmode==='duel'&&!NET.on}
function rndDraw(){var t=performance.now()/1000;x.fillStyle='#1b2150';x.fillRect(-200,GY,WW+400,GH+40);x.fillStyle='#83769c';x.fillRect(-200,GY,WW+400,5);
 x.textAlign='center';x.font="bold 150px 'Press Start 2P',monospace";x.fillStyle='#83769c';x.fillText('?',WW/2,GY-150+Math.round(Math.sin(t*2)*8));
 x.font="bold 20px 'Press Start 2P',monospace";x.fillStyle='#c2c3c7';x.fillText('RANDOM MAP',WW/2,GY-60)}
function mapPickRand(){var L=[],i;for(i=0;i<MAPS.length;i++)if(mapOk(i)&&i!==mapSel)L.push(i);if(!L.length)for(i=0;i<MAPS.length;i++)if(mapOk(i))L.push(i);loadMap(L.length?L[Math.floor(Math.random()*L.length)]:0)}
// ---- LOADING SCREEN BETWEEN MATCHES: the match is set up behind it and frozen until the map's song is loaded (songs are only decoded when a map needs them)
var mgWait=false,mgT0=0,mgMin=0;
function mgName(){try{if(stageOn)return 'STAGE '+(stageLvl+1);return (MAPS[mapSel].n||'').toUpperCase()}catch(e){return ''}}
function mgUnload(){if(!musSrc&&musBuf&&!musLoading)musBuf=null;
 if(!nnSrc&&nnBuf&&!nnLoading)nnBuf=null;if(!afSrc&&afBuf&&!afLoading)afBuf=null;if(!fsSrc&&fsBuf&&!fsLoading)fsBuf=null;if(!rkSrc&&rkBuf&&!rkLoading)rkBuf=null;
 if(!psSrc&&psBuf&&!psLoading)psBuf=null;if(!lfSrc&&lfBuf&&!lfLoading)lfBuf=null;if(!czSrc&&czBuf&&!czLoading)czBuf=null;if(!gmSrc&&gmBuf&&!gmLoading)gmBuf=null;
 if(!sqSrc&&sqBuf&&!sqLoading)sqBuf=null;if(!tpSrc&&tpBuf&&!tpLoading)tpBuf=null;if(!s1Src&&s1Buf&&!s1Loading)s1Buf=null;if(!s2Src&&s2Buf&&!s2Loading)s2Buf=null;
 if(!atSrc&&atBuf&&!atLoading)atBuf=null;if(!ytSrc&&ytBuf&&!ytLoading)ytBuf=null;if(!sfSrc&&sfBuf&&!sfLoading)sfBuf=null}
function mgEnd(){if(!mgWait)return;mgWait=false;mgFigs=[];var o=$('mgl');if(o)o.classList.add('hide');for(var k in keys)keys[k]=0;last=performance.now();try{killMusicSrc();mpReset();resumeMusic()}catch(e){}try{mgUnload()}catch(e){}}
function mgTick(){if(!mgWait)return;var el=performance.now()-mgT0;
 var t=$('mglt');if(t)t.textContent='LOADING'+'...'.slice(0,Math.floor(el/300)%4);
 mgFrame(el);if((el>=mgMin&&mgPend===0)||el>30000){mgEnd();return}requestAnimationFrame(mgTick)}
var mgFigs=[],mgGroups=0,mgVs=false;
// one big fighter, drawn with the game's own body / outfit / hat / gun art (unit box: x -14..56, y -62..4)
function mgFig(f,t){var c=f.cv,W=c.width,H=c.height,k=H/64,g=c.getContext('2d'),sv=x,col=f.col,dir=f.dir;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);
 g.setTransform(dir>0?k:-k,0,0,k,dir>0?16*k:W-16*k,58*k);
 try{var gr=g.createRadialGradient(8,-22,2,8,-22,46);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=.22;g.fillStyle=gr;g.fillRect(-16,-58,70,64)}catch(e){}
 g.globalAlpha=.28;g.fillStyle=col;g.beginPath();g.ellipse(8,1.5,34,5,0,0,6.3);g.fill();
 g.globalAlpha=1;g.fillStyle='rgba(0,0,0,.55)';g.beginPath();g.ellipse(8,1.5,26,3.2,0,0,6.3);g.fill();
 g.save();var br=(Math.sin(t*2.4+f.ph)+1)*.45;g.translate(0,-br);
 var ac2=col==='#ffec27'?'#ff77a8':'#ffec27';
 // wavy scarf + headband tails (behind the body)
 g.lineCap='round';g.lineJoin='round';
 function rib(x0,y0,n,len,w0,amp,sp,cl){for(var pass=0;pass<2;pass++)for(var i=1;i<=n;i++){var xa=x0-(i-1)*len,xb=x0-i*len,ya=y0+Math.sin(t*sp-(i-1)*.9+f.ph)*amp*(i-1)/n+(i-1)*.45,yb=y0+Math.sin(t*sp-i*.9+f.ph)*amp*i/n+i*.45;g.strokeStyle=pass?cl:'#000';g.lineWidth=w0*(1-i/(n+2))+(pass?0:1.6);g.beginPath();g.moveTo(xa,ya);g.lineTo(xb,yb);g.stroke()}}
 rib(-2,-29,5,2.7,4.6,2.2,5,ac2);rib(-7,-40.5,4,2.2,2.6,1.6,7,ac2);
 g.lineCap='square';g.lineJoin='miter';
 function body(w,sc){g.lineWidth=w;g.strokeStyle=sc;g.beginPath();g.moveTo(0,-14);g.lineTo(-6,0);g.moveTo(0,-14);g.lineTo(6,0);g.moveTo(0,-14);g.lineTo(0,-30);g.stroke()}
 body(8.5,'#000');body(6,col);
 // shading: light edge on the back, shadow on the front, boots, knee pads, belt, chest plate
 g.save();g.globalAlpha=.3;g.lineWidth=1.6;g.strokeStyle='#fff';g.beginPath();g.moveTo(-1.8,-14);g.lineTo(-7.6,0);g.moveTo(-1.8,-14);g.lineTo(-1.8,-30);g.moveTo(1.8,-14);g.lineTo(4.4,0);g.stroke();
 g.strokeStyle='#000';g.beginPath();g.moveTo(1.9,-14);g.lineTo(1.9,-30);g.moveTo(-1.2,-14);g.lineTo(-4.4,0);g.stroke();g.restore();
 g.fillStyle='#1b1530';g.fillRect(-10,-3.2,8,3.6);g.fillRect(3,-3.2,9.5,3.6);g.fillStyle='#6b7090';g.fillRect(-10,-.4,8,.8);g.fillRect(3,-.4,9.5,.8);g.fillStyle=col;g.fillRect(-9.2,-3.2,5.2,1);g.fillRect(3.8,-3.2,5.2,1);
 g.fillStyle='rgba(0,0,0,.45)';g.fillRect(-5.2,-8.6,3.2,3.2);g.fillRect(2.2,-8.6,3.2,3.2);
 g.fillStyle='rgba(255,255,255,.2)';g.fillRect(-2.6,-29,5.2,10.5);
 g.fillStyle='#241f38';g.fillRect(-3.6,-17.2,7.2,2.2);g.fillStyle='#ffec27';g.fillRect(.6,-17,2,1.8);
 g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=1;g.beginPath();g.moveTo(-2.8,-29);g.lineTo(2.8,-19.5);g.stroke();
 if(f.bs){try{outfitDraw(g,f.bs,{x:0,g:0,dir:1},0,0)}catch(e){}}
 var ac=col;try{if(f.bs&&PREM_ARM[f.bs])ac=PREM_ARM[f.bs]}catch(e){}
 g.lineCap='butt';g.lineWidth=9;g.strokeStyle='#000';g.beginPath();g.moveTo(0,-27);g.lineTo(-8,-18);g.stroke();
 g.lineWidth=6;g.strokeStyle=ac;g.beginPath();g.moveTo(0,-27);g.lineTo(-8,-18);g.stroke();
 g.fillStyle='#1b1530';g.fillRect(-11,-20.5,5,4.2);
 g.fillStyle='rgba(0,0,0,.35)';g.fillRect(-3,-29.5,6,2);g.fillStyle=ac2;g.globalAlpha=.9;g.fillRect(-3.4,-30,6.8,2.6);g.globalAlpha=1;
 g.save();g.translate(0,-27);x=g;try{gun(f.gk,ac,false,false)}catch(e){}x=sv;g.restore();
 // head
 g.fillStyle='#000';g.beginPath();g.arc(0,-37,9.8,0,6.3);g.fill();
 var hg=g.createRadialGradient(-2.5,-40,1,0,-37,9);hg.addColorStop(0,'#fff');hg.addColorStop(.25,col);hg.addColorStop(1,col);
 g.fillStyle=col;g.beginPath();g.arc(0,-37,8,0,6.3);g.fill();
 g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.ellipse(-3.2,-41.2,3,1.6,-.5,0,6.3);g.fill();
 g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=1.8;g.beginPath();g.arc(0,-37,6.4,.1,1.5);g.stroke();
 g.fillStyle='#241f38';g.fillRect(-8,-41.8,16,1.8);g.fillStyle=ac2;g.fillRect(-8,-41.8,16,.7);
 g.fillStyle='#000';g.fillRect(1,-40,2,3.5);g.fillRect(5,-40,2,3.5);
 g.fillStyle='#fff';g.fillRect(1,-40,1,1);g.fillRect(5,-40,1,1);
 g.fillStyle='rgba(0,0,0,.4)';g.fillRect(3,-32.6,4,.9);
 try{if(f.sk)skinDraw(g,f.sk,0,-37)}catch(e){}
 g.restore()}
function mgFrame(el){mgFigs.forEach(function(f){try{mgFig(f,el/1000)}catch(e){}})}
function mgSize(){var n=mgFigs.length;if(!n)return;var el=$('mglpl'),duel=(mgVs&&n===2),
 H=Math.max(60,Math.min(innerHeight*(duel?.9:.84),(innerWidth*.98-(mgGroups*20+n*12+(mgGroups-1)*16))/(n*1.1+(mgVs&&!duel?.3:0)))),W=Math.round(H*70/64),dp=Math.min(2,window.devicePixelRatio||1);
 mgFigs.forEach(function(f){f.cv.style.height=H+'px';f.cv.style.width=W+'px';f.cv.width=Math.round(W*dp);f.cv.height=Math.round(H*dp)});
 el.style.setProperty('--mgn',Math.max(8,Math.min(16,H*.045))+'px');el.style.setProperty('--mgt',Math.max(8,Math.min(14,H*.04))+'px');el.style.setProperty('--mgv',Math.round(H*.2)+'px');
 el.classList.toggle('mgduel',duel);
 mgFrame(performance.now()-mgT0)}
addEventListener('resize',function(){if(mgWait)try{mgSize()}catch(e){}});
function mgRe(){if(mgWait)try{mgSize()}catch(e){}}
['fullscreenchange','webkitfullscreenchange','orientationchange'].forEach(function(ev){addEventListener(ev,function(){mgRe();setTimeout(mgRe,120);setTimeout(mgRe,500)});document.addEventListener(ev,function(){mgRe();setTimeout(mgRe,120);setTimeout(mgRe,500)})});
function mgPlayers(){var el=$('mglpl');if(!el)return;el.textContent='';mgFigs=[];var G=[],i;
 function fighter(i){if(i===0)return P;var r=null;foes.concat(allies).forEach(function(e){if(e.id===i)r=e});return r}
 if(gmode==='duel'&&!stageOn){var order=[],by={};for(i=0;i<np;i++){var t=tms[i];if(!by[t]){by[t]=[];order.push(t)}var f=fighter(i);
   by[t].push({n:i?nm2(i):p1n(),c:tcol(i),sk:i?(f&&f.skn)||0:skinSel,bs:i?(f&&f.bsk)||0:bskSel,gk:i?(f&&f.gk!=null?f.gk:(cpuGuns[i]||0)):wi})}
  order.forEach(function(t){G.push({m:by[t],tc:TC[t],tn:by[t].length>1?TN[t]+' TEAM':''})})}
 else{var fs=[P].concat(allies);G.push({m:fs.map(function(f,k){var me=(f===P);return{n:me?p1n():nm2(f.id!=null?f.id:k),c:f.col||'#29adff',sk:me?skinSel:(f.skn||0),bs:me?bskSel:(f.bsk||0),gk:me?wi:(f.gk||0)}}),tc:'',tn:''})}
 var vs=G.length===2;mgGroups=G.length;mgVs=vs;
 G.forEach(function(g,gi){if(vs&&gi===1){var v=document.createElement('div');v.className='mglvs';v.textContent='VS';el.appendChild(v)}
  var d=document.createElement('div');d.className='mglg';if(g.tn){d.style.borderColor=g.tc;var h=document.createElement('div');h.className='mglgn';h.style.color=g.tc;h.textContent=g.tn;d.appendChild(h)}
  var row=document.createElement('div');row.className='mglrow';var dir=(vs&&gi===1)?-1:1;
  g.m.forEach(function(m){var q=document.createElement('div');q.className='mglp1';var cv=document.createElement('canvas');q.appendChild(cv);var nm=document.createElement('span');nm.textContent=m.n;nm.style.color=g.tn?g.tc:m.c;q.appendChild(nm);row.appendChild(q);mgFigs.push({cv:cv,col:m.c,sk:m.sk,bs:m.bs,gk:m.gk,dir:dir,ph:mgFigs.length*1.3})});
  d.appendChild(row);el.appendChild(d)});
 mgSize()}
function mgBegin(){var o=$('mgl');if(!o)return;mgWait=true;mgT0=performance.now();$('mglm').textContent=mgName();try{mgPlayers()}catch(e){}try{$('mglp').textContent=mmTipTxt(Math.floor(Math.random()*MMTIPS.length))}catch(e){$('mglp').textContent=''}
 o.classList.remove('hide');requestAnimationFrame(mgTick)}
function start(){if(mgWait)return;startNow();if(NET.on||!run)return;mgBegin()}
function startNow(){slomoReset();stBkHide();ablClear();mutApply();if(mapSel===7)craneReset();DRP=null;HELI=null;rndHold=1;if(mapRand&&gmode==='duel'&&!NET.on&&!stageOn)mapPickRand();else if(gmode==='endless'&&!stageOn&&!NET.on&&!dwOn&&!TUT.on&&!TUT.rng)mapPickRand();duelMedReset();planeReset();if(NET.on||gmode!=='endless')stageOn=false;if(stageOn){mapSel=0;mapBg(0);if(stageLvl===6)unicornStageBg();else if(stageLvl===4)frostStageBg();else if(stageLvl===3)royalStageBg();else if(stageLvl===2)mapBg(1);else if(stageLvl===5)mapBg(9);else if(stageLvl)canyonBg();else farmBg()}else mapBg(mapSel);rndHold=0;try{$('w').parentNode.firstChild.nodeValue=stageOn?'Progress ':'Wave '}catch(e){}var kf0=$('kfeed');if(kf0)kf0.innerHTML='';if(!botPrev)botFit=[];botPrev=false;if(!owned[wi])wi=0;if(p1Rnd&&!(NET.on&&NET.role==='join')){var kr=p1Rnd;pick(rndOwned());p1Rnd=kr}runGold=0;matchPaid=false;if($('gearn'))$('gearn').classList.add('hide');saveSet();goldUi();paused=false;hidePause();ac();rollPlats();layout();startMusic();ammo=MAG.slice();reloading=0;corpses=[];stains=[];deadT=0;shake=0;P=mk(SX(),GY,1);P.tm=0;if(gmode==='endless'){P.col=ecl[0];waveMap0=mapSel}allies=[];if(gmode==='endless')for(var ai=1;ai<np;ai++){if((stageOn||TUT.rng)&&(!hum[ai]||!padHas(ai)))continue;var al=mkCpu(SX()+(ai%2?-1:1)*60*Math.ceil(ai/2),ai,GY);al.team=1;al.tm=0;al.col=ecl[ai]||ALC[ai];al.am=MAG[al.gk];if(NET.on&&NET.role==='host'&&hum[ai])al.net=ai;allies.push(al)}foes=[];bul=[];parts=[];kills=0;kl=[0,0,0,0,0,0,0,0],asl=[0,0,0,0,0,0,0,0];wave=1;toSpawn=Math.round(3*(1+.7*(np-1)));bossPend=false;upSt=0;CTL=null;CSEL=null;bossIntro=null;spawnT=1;run=true;$('msg').classList.add('hide');mmHide();last=performance.now();freeze=false;roundT=0;banner='';countT=0;goT=0;cdText='';if(gmode==='duel'){sc=[0,0,0,0,0,0,0,0];if(stkOn())for(var si0=0;si0<np;si0++)sc[si0]=duelStk;rnd=1;toSpawn=0;cpuGuns=[];newRound()}if(gmode==='endless')buildEh();if(stageOn)stageInit();if(gmode==='endless')dropInit(1);camSnap();ui();requestAnimationFrame(loop)}
$('go').onclick=start;$('tut').onclick=function(){$('tutt').classList.toggle('hide')};
function toastL(m,ms){var o=$('toast');o.textContent=m;o.style.whiteSpace='normal';o.style.maxWidth='92%';o.style.textAlign='center';o.style.opacity=1;clearTimeout(tt);tt=setTimeout(function(){o.style.opacity=0;o.style.whiteSpace='';o.style.maxWidth='';o.style.textAlign=''},ms||6000)}
function toast(m){var o=$('toast');o.textContent=m;o.style.opacity=1;clearTimeout(tt);tt=setTimeout(function(){o.style.opacity=0},1300)}
function nk(e){var k=e.key.toLowerCase(),h=0;if(!h){if(k==='arrowleft')return 'a';if(k==='arrowright')return 'd';if(k==='arrowup')return 'up';if(k==='arrowdown')return 'down'}else{if(k==='j')return 'xj';if(k==='e')return 'j'}if(k==='w')return 'up';if(k==='s')return 'down';if(k===' ')return 'w';return k}
addEventListener('keydown',function(e){var k=nk(e);ac();keys[k]=1;if(!e.repeat&&!paused&&ctlOn()){if(k==='e'){if(CTL)ctlCycle(1);else ctlSel(1)}else if(k==='q'){if(CTL)ctlCycle(-1);else ctlSel(-1)}else if(k==='x'&&CTL){CTL=null;toast('CPU RELEASED')}}if(k==='shift'&&!e.repeat)dashP();if(k==='m')mute();if(k==='h'&&!e.repeat){showHb=!showHb;toast(showHb?'Hitboxes: on':'Hitboxes: off')}if(k==='u'&&!e.repeat){hudOn=!hudOn;hudApply();toast(hudOn?'HUD: on':'HUD: off');try{saveSet()}catch(_){}}if(k==='z'&&!e.repeat){aimKeys=!aimKeys;toast(aimKeys?'Aim: buttons (W/S)':'Aim: cursor')}if(k==='f'&&!e.repeat)toggleFs();if(k==='r'&&!e.repeat)doReload();if(!run&&mmS==='lobby'&&!e.repeat){if(k==='q')pick(nextOwned(1));else if(/^[0-9]$/.test(k))pick(WORD[(+k+9)%10]);else if(k==='a')setMode('endless');else if(k==='d')setMode('duel')}if(!run&&mmS==='lobby'&&k==='enter')start();if(k==='w'||k==='up'||k==='down'||(run&&(k.indexOf('arrow')===0||k==='/'||k==='\''||k==='.')))e.preventDefault()});
addEventListener('keyup',function(e){keys[nk(e)]=0});
function mp(e){var r=cv.getBoundingClientRect();mouse.sx=(e.clientX-r.left)/r.width*W;mouse.sy=(e.clientY-r.top)/r.height*H;mouse.used=true;mouse.t=performance.now()}
cv.addEventListener('pointermove',function(e){mp(e);if(e.pointerType==='mouse'&&Math.abs(e.movementX)+Math.abs(e.movementY)>1){gpOn=false;setUiPad(false)}});
cv.addEventListener('pointerdown',function(e){mp(e);keys.j=1});
addEventListener('pointerup',function(){keys.j=0});
document.querySelectorAll('#pad button[data-k]').forEach(function(b){
 b.addEventListener('pointerdown',function(e){e.preventDefault();keys[b.dataset.k]=1;if(b.dataset.k==='j'||b.dataset.k==='a'||b.dataset.k==='d')mouse.used=false});
 b.addEventListener('pointerup',function(){keys[b.dataset.k]=0});
 b.addEventListener('pointerleave',function(){keys[b.dataset.k]=0})});
function dust(e){for(var i=0;i<2;i++)parts.push({x:e.x-e.dsd*(6+Math.random()*8),y:e.y-4-Math.random()*20,vx:-e.dsd*(40+Math.random()*90),vy:-20-Math.random()*70,l:.3+Math.random()*.25,c:Math.random()<.5?'#c2c3c7':'#fff1e8',w:4+Math.floor(Math.random()*2)*2,k:0,ns:1})}
function dashGo(e,d){if(e.dead||e.hp<=0||e.dsh>0||e.dcd>0||freeze)return;if(!e.g){if(e.vcFly>0&&!e.vcDU){e.vcDU=1}else{var dw=WEAPONS[(e===P&&!P.cpu)?wi:e.gk];if(e.adU)return;if(!(dw&&dw.airdash)&&!(e===P&&!P.cpu)&&!e.hum&&!e.net&&e!==CTL)return;e.adU=1}}e.dsd=d>0?1:-1;e.dsh=.16;e.abI=Math.max(e.abI||0,.3);e.dcd=0;e.dpt=0;sfx('jump');for(var i=0;i<4;i++)dust(e)}
function dashP(){if(P.dead&&ctlOn()&&CTL){ctlDash=1;return}if(NET.on&&NET.role==='join'){NET.dashT=performance.now()+160;return}if(!run||paused||P.cpu||P.dead)return;dashGo(P,((keys.d?1:0)-(keys.a?1:0))||P.dir)}
// ---- MID-AIR PARACHUTE (duels, toggle in the duel settings): a fresh jump press while airborne opens the chute (e.mc); pressing jump again folds it up. Falling speed is capped until you land.
// While ANY chute is open (this one or the helicopter-drop chute) you float through the mid-air platforms: only the ground stops you, or cancel the chute above a platform to land on it. Humans only.
function chuteJump(e,jump,dt){var ed=jump&&!e.jw;e.jw=jump?1:0;if(e.g)e.nc=0;if(!e.pc)e.jrl=0;else if(!jump)e.jrl=1;
 function puff(){for(var k=0;k<5;k++)parts.push({x:e.x+(Math.random()-.5)*20,y:e.y-3,vx:(Math.random()-.5)*120,vy:-Math.random()*60,l:.3,c:k%2?'#fff1e8':'#c2c3c7',w:4,k:0,ns:1})}
 function shut(){if(e.mc){e.mc=0;if(e.pc){e.pc=0;puff()}}}
 if(true||gmode!=='duel'||stageOn||TUT.on||e.dead||e.hp<=0||e.gone||e.dh||e.rd||e.g||e.vy<-100){if(e.mc&&(e.g||e.vy<-100||!duelChute||e.dead||e.hp<=0||e.gone))shut();else if(e.mc&&(e.dh||e.rd||gmode!=='duel'||stageOn)){e.mc=0}return}
 if(ed&&e.mc)shut();
 else if(ed&&e.pc&&e.jrl){e.pc=0;e.nc=1;e.jrl=0;puff()}
 else if(ed&&!e.pc){e.mc=1;sfx('whoosh')}
 if(e.mc){if(e.vy>0)e.pc=1;if(e.pc&&e.vy>125)e.vy=Math.max(125,e.vy-5400*dt)}}
// EDGE PLATFORMS: a platform that ends within EDGE_PLAT of the level edge keeps going past it (hitbox only), so a dash into the wall
// (fighters are pinned 12px inside the edge) can never leave you standing on nothing. Moving beams, sucked-out fighters and the Airplane roof (you fall off its ends on purpose) are left alone.
var EDGE_PLAT=48,EDGE_EXT=80;
var CSC=1.5;
var HPAD=8; // extra hitbox padding (px) for shots fired by human players
var SSC=1.5; // movement speed multiplier (run + dash) // character size multiplier (art, hitbox, muzzle, wall distances)
function platLo(p,sk){return(!sk&&p.k!=='beam'&&p.k!=='r'&&p.x<=EDGE_PLAT)?-EDGE_EXT:p.x-6}
function platHi(p,sk){return(!sk&&p.k!=='beam'&&p.k!=='r'&&p.x+p.w>=WW-EDGE_PLAT)?WW+EDGE_EXT:p.x+p.w+6}
function chuteThru(e,p){return false}
function phys(e,dt){
 if(e.snT>0){e.vx=0;e.lt=0;e.dsh=0;if(e.g&&e.vy<0)e.vy=0}
 if(e.g)e.adU=0;if(e.dcd>0)e.dcd-=dt;if(e.dsh>0){e.dsh-=dt;e.vx=e.dsd*680*SSC;e.vy=0;e.dpt-=dt;if(e.dpt<=0){e.dpt=.02;dust(e)}}
 if((mapSel===1||mapSel===9||(mapSel===6&&lavaPits())||(mapSel===11&&boatPits()))&&aiOK(e))pitGuard(e);if(mapSel===7&&aiOK(e))craneGuard(e);if(mapSel===12&&aiOK(e))shockGuard(e);e.vy+=1800*dt*MUTV.g;e.x+=e.vx*dt*upM(e,'us',1)*(e.spT>0?1.6:1)*MUTV.s;if(e.lt>0){e.lt-=dt;e.x+=e.lgv*dt}if(e.pd>0){e.pd-=dt;if(e.pd<=0&&e.hp>0&&!e.dead){if(e.pair){e.pair=0;airNow(e,e.pa)}else slashNow(e,e.pa,e.pw)}}var py=e.y,_bwg=e.g;e.y+=e.vy*dt;e.g=false;
 plats.forEach(function(p){if(chuteThru(e,p))return;var sy=p.y,bo=p.by!==undefined;if(bo)sy+=(e.x-p.cx)*p.sl;if(e.vy>=0&&e.x>platLo(p,e.suck)&&e.x<platHi(p,e.suck)&&(bo?((py<=sy+6&&e.y>=sy)||(_bwg&&py<=sy&&e.y>=sy-6)):(py<=sy&&e.y>=sy))){e.y=sy;if(p.k==='c'&&mapSel===5&&!stageOn)skyBounce(e);else{if(e.vcFly>0)vacLand(e,e.vy);e.vy=0;e.g=true}}});
 if(mapSel===3&&!stageOn&&e.y<ICE_CY+46){e.y=ICE_CY+46;if(e.vy<0)e.vy=0}if(!e.suck)e.x=Math.max(12*CSC,Math.min(WW-12*CSC,e.x));if(mapSel===1||mapSel===9||(mapSel===6&&lavaPits())||(mapSel===11&&boatPits())||(stageOn&&stageLvl===5)){if(e.y>(mapSel===6||mapSel===11?GY+34:H+220)&&e.hp>0&&!e.dead){if(heliFalling(e)&&heliSave(e)){}else{if(mapSel===6)lavaSplash(e);else if(mapSel===11)boatSplash(e);if(gmode==='endless'&&!stageOn&&(e===P||allies.indexOf(e)>=0)&&plats.length){var tp=plats[Math.floor(Math.random()*plats.length)];e.x=tp.x+Math.min(14,tp.w/2)+Math.random()*Math.max(0,tp.w-28);e.y=tp.y;e.vx=0;e.vy=0;e.hp=0;e.lk=null;e.dz='FELL'}else{e.hp=0;hzDie(e,'FELL');e.fell=true}}}}else if(e.y>H+80){e.y=-20;e.x=WW/2}}
function snowPuff(b){for(var q=0;q<8;q++)parts.push({x:b.x,y:b.y,vx:(Math.random()-.5)*240,vy:-Math.random()*190,l:.4,c:q%3?'#fff1e8':'#c2e8ff',w:4,k:0,ns:1});if(typeof sfx==='function')sfx('hit')}
function shoot(e,a,sp,dmg,life,pierce,kick){var gk=(e===P&&!P.cpu)?wi:e.gk;bul.push({x:e.x+Math.cos(a)*20*CSC,y:e.y-26*CSC+Math.sin(a)*20*CSC,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,team:e.team,o:e,dmg:dmg,life:life||1.2,pierce:pierce,hit:[],ls:gk===12?1:0,fm:gk===14?1:0,b3:gk===13?1:0,ac:gk===15?1:0,gr:gk===28?820:gk===22?760:gk===15?420:gk===17?300:0,sn:gk===17?1:0,sp5:gk===16?1:0,l0:life||1.2,rk:gk===21?1:0,pk:gk===22?1:0,rz:gk===24?1:0,sek:gk===26?1:0,gl:gk===28?1:0,an:(aimAssistOn&&((e===P&&!P.cpu)?(gpOn&&!aimKeys):(e.hum&&!e.aimK&&!e.net)))?1:0});e.vx-=Math.cos(a)*(kick||40);e.mf=.06}
// ---- SEEKER: homing bullets + hold-to-charge volleys (1 bullet, +1 per second held, max 5). Charging halves your move speed.
var SEEK_MAX=5;
function seekN(c){return Math.min(SEEK_MAX,1+Math.floor(c.sch||0))}
function seekLive(c){var n=0;for(var i=0;i<bul.length;i++){var b=bul[i];if(b&&b.sek&&b.o===c&&b.life>0)n++}return n}
// ---- FRIENDLY FIRE (duels): sameTm(e,o) is true when o's attack must skip e. Old rule = same team is immune. With duelFF ON living teammates can be hurt (the shooter themself and downed teammates stay immune).
function sameTm(e,o){if(!(gmode==='duel'&&o&&e.tm===o.tm))return false;if(e===o||!duelFF)return true;return !!(e.dead||e.hp<=0||e.gone)}
function seekOk(e,b){return e!==b.o&&!e.dead&&e.hp>0&&!e.gone&&!e.fin&&!e.dh&&!e.rd&&!(gmode==='duel'&&b.o&&e.tm===b.o.tm)}
function seekSteer(b,dt,tg){b.age=(b.age||0)+dt;var T=b.tk;if(!T||!seekOk(T,b)){T=null;var bd=1e9;tg.forEach(function(e){if(!seekOk(e,b))return;var d=Math.hypot(e.x-b.x,(e.y-22)-b.y);if(d<bd){bd=d;T=e}});b.tk=T}
 if(!T||b.age<.1)return;var sp=Math.hypot(b.vx,b.vy)||1,a=Math.atan2(b.vy,b.vx),d=Math.atan2((T.y-22*CSC)-b.y,T.x-b.x)-a;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;var m=9*dt;a+=Math.max(-m,Math.min(m,d));b.vx=Math.cos(a)*sp;b.vy=Math.sin(a)*sp}
function seekShot(c){if(c.ghT>0||seekLive(c)>=SEEK_MAX)return;var isP=(c===P&&!P.cpu);if(isP){if(ammo[wi]<=0)return;ammo[wi]--;ui()}else{if(c.am<=0)return;c.am--}
 var n=c.sn||1,i=c.si||0,w=WEAPONS[26];shoot(c,c.ang+(i-(n-1)/2)*.3,w.sp,w.dmg,w.life,0,i?0:w.kick);sfx(26)}
function seekTick(c,held,dt){var isP=(c===P&&!P.cpu),am=isP?ammo[wi]:c.am,rel=isP?reloading:c.rel;
 if(c.dead||c.hp<=0||c.gone){c.sq=0;c.sch=0;c.schg=0;return}
 if(c.sq>0){c.sqt-=dt;if(c.sqt<=0){seekShot(c);c.sq--;c.si=(c.si||0)+1;c.sqt=.06;if(c.sq<=0&&!(c===P&&!P.cpu))c.cd=Math.max(c.cd,WEAPONS[26].cd*upR(c,'uf'))}}
 if(c.sq>0||c.ghT>0||rel>0||countT>0){c.sch=0;c.schg=0;return}
 if(held){if(am<=0){c.sch=0;c.schg=0;if(c.cd<=0){if(isP){sfx('dry');c.cd=.35}else{c.rel=RLT[26]*upR(c,'ur');c.burst=0;sfx('reload')}}return}
  if(c.cd<=0){c.sch=Math.min(SEEK_MAX-1,(c.sch||0)+dt);c.schg=1}}
 else if(c.schg){var n=Math.min(seekN(c),am,SEEK_MAX-seekLive(c));c.schg=0;c.sch=0;if(n>0){c.sn=n;c.si=0;c.sq=n;c.sqt=0}else if(isP&&am>0){try{sfx('dry')}catch(e){}}}}
function seekPips(e){if(e.dead)return;var n=seekN(e),fr=(e.sch||0)>=SEEK_MAX-1?0:(e.sch||0)%1;x.save();for(var i=0;i<SEEK_MAX;i++){var px=e.x-20+i*8,py=e.y-76;x.fillStyle='#000';x.fillRect(px-1,py-1,8,8);x.fillStyle=i<n?'#29adff':'#1d2b53';x.fillRect(px,py,6,6);if(i===n&&n<SEEK_MAX){x.fillStyle='#8fdcff';x.fillRect(px,py+6-6*fr,6,6*fr)}}x.restore()}
var hbx=[],showHb=false,hudOn=true;function hudApply(){if(document.body)document.body.classList.toggle('nohud',!hudOn)}
function slashNow(e,a,w){var h=[],rays=[];(w.hammer?[-.5,-.17,.17,.5]:(w.rr||[-.32,0,.32])).forEach(function(d){var aa=a+d;bul.push({x:e.x+Math.cos(aa)*14*CSC,y:e.y-26*CSC+Math.sin(aa)*14*CSC,vx:Math.cos(aa)*w.sp,vy:Math.sin(aa)*w.sp,team:e.team,o:e,dmg:w.dmg,life:w.life,pierce:1,hit:h,sl:1,df:(w.hammer||w.nodf)?0:1,kb:w.kb,fd:w.fd});rays.push([e.x+Math.cos(aa)*14*CSC,e.y-26*CSC+Math.sin(aa)*14*CSC,e.x+Math.cos(aa)*(14*CSC+w.sp*w.life),e.y-26*CSC+Math.sin(aa)*(14*CSC+w.sp*w.life)])});hbx.push({r:rays,t:performance.now()+450,o:e});e.lgv=(Math.cos(a)>=0?1:-1)*(w.lg||300);e.lt=.1;if(w.hammer){shake=Math.max(shake,.14);sfx('thud');var dr=Math.cos(a)>=0?1:-1;for(var q=0;q<8;q++)parts.push({x:e.x+dr*(50+Math.random()*30),y:e.y-4,vx:dr*Math.random()*160+(Math.random()-.5)*120,vy:-60-Math.random()*200,l:.35,c:q%2?'#c2c3c7':'#ab5236',w:4,k:0,ns:1})}}
function airNow(e,a){var h=[],dm=gmode==='duel'?200:100;[-18,0,18].forEach(function(o){bul.push({x:e.x+Math.cos(a)*20*CSC-Math.sin(a)*o,y:e.y-26*CSC+Math.sin(a)*20*CSC+Math.cos(a)*o,vx:Math.cos(a)*700,vy:Math.sin(a)*700,team:e.team,o:e,dmg:dm,life:1.3,pierce:1,hit:h,sl:1,ws:o?1:2})});sfx('air')}
function airSlice(e){if(!run||freeze||countT>0||e.ghT>0||e.dead||e.hp<=0||e.mf>0||(e.acT||0)>performance.now())return;var w=WEAPONS[(e.team&&!e.cpu)?wi:e.gk];if(!w||!w.melee)return;e.acT=performance.now()+3000;var a=e.ang||0;if(w.hammer){e.mf=e.md=.3;e.pd=.18;e.pa=a;e.pw=w;e.pair=1}else{e.mf=e.md=KD;airNow(e,a)}}
function drawWind(b){var a=Math.atan2(b.vy,b.vx),k=Math.min(1,b.life/.25);x.save();x.translate(b.x,b.y);x.rotate(a);x.scale(k,k);x.lineCap='butt';x.strokeStyle='#fff1e8';x.lineWidth=6;x.beginPath();x.arc(-16,0,34,-1,1);x.stroke();x.strokeStyle='#29adff';x.lineWidth=3;x.beginPath();x.arc(-16,0,26,-.9,.9);x.stroke();x.restore()}
function slash(e,a,w){if(w.hammer){e.mf=e.md=.3;e.pd=.18;e.pa=a;e.pw=w}else{e.mf=e.md=KD;slashNow(e,a,w)}}
// ---- PUMPKIN CANNON: lobs pumpkins that burst on impact. Splash damage falls off in a straight line with distance (a direct hit counts as dead centre).
// It never hurts the shooter, but the blast still shoves them a little.
var PK_R=120;
function pkFx(bx,by){var i,a,sp,C=['#e8590c','#ff8a2a','#b8400a'];
 for(i=0;i<30;i++){a=Math.random()*6.283;sp=60+Math.random()*340;parts.push({x:bx,y:by,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-90,l:.4+Math.random()*.5,c:C[i%3],w:4+Math.floor(Math.random()*3)*2,k:0,ns:1})}
 for(i=0;i<10;i++){a=Math.random()*6.283;sp=100+Math.random()*300;parts.push({x:bx,y:by,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-120,l:.6+Math.random()*.4,c:'#fff1e8',w:4,k:0,ns:1})}
 for(i=0;i<8;i++){a=Math.random()*6.283;sp=80+Math.random()*220;parts.push({x:bx,y:by,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-60,l:.5,c:'#2b6a2f',w:4,k:0,ns:1})}
 for(i=0;i<14;i++){a=i/14*6.283;parts.push({x:bx,y:by,vx:Math.cos(a)*400,vy:Math.sin(a)*400,l:.22,c:'#ffa300',w:4,k:0,ns:1})}
 shake=Math.max(shake,.3);sfx('thud')}
function pkBoom(bx,by,o,hit){pkFx(bx,by);
 [P].concat(foes,allies).forEach(function(e){if(!e||e.dead||e.hp<=0||e.gone||e.dh||e.rd||(e.dum&&!e.rng)||e.zz)return;
  var dx=e.x-bx,dy=(e.y-22*CSC)-by,d=e===hit?0:Math.sqrt(dx*dx+dy*dy);if(d>=PK_R)return;var f=1-d/PK_R;
  if(e===o){if(!e.boss&&!e.eb){e.lt=.18;e.lgv=(dx>=0?1:-1)*140*f;e.vy=Math.min(e.vy,-180*f)}return}
  if(o&&(gmode==='duel'?sameTm(e,o):e.team===o.team))return;
  if(e.dsh>0||e.abI>0)return;
  var dmg=(e.mx||100)*.45*f*(e===hit?1.25:1);
  if(e.boss||e.eb)dmg=Math.min(dmg,e===hit?90:60*f);
  e.hp-=armHit(e,dmg*upA(e));revCancel(e);e.nh=0;splat(e,8,dx);
  if(o){e.lk=o;e.lkT=performance.now();e.lkW=(o===P?wi:o.gk);e.lkH=false;e.hitT=performance.now()}
  if(!e.boss&&!e.eb&&e.hp>0){e.lt=.22;e.lgv=(dx>=0?1:-1)*(180+220*f);e.vy=-260-160*f}
  if(e===P){flash=.2;P.nh=0;ui();if(performance.now()-lh>120){lh=performance.now();sfx('hurt')}}})}
function pkStep(b,dt,tg){var py=b.y,i,e,pp,hit=null;b.x+=b.vx*dt;b.y+=b.vy*dt;b.rt=(b.rt||0)+dt*9*(b.vx>=0?1:-1);
 b.tr=(b.tr||0)-dt;if(b.tr<=0){b.tr=.03;parts.push({x:b.x,y:b.y,vx:(Math.random()-.5)*40,vy:-10-Math.random()*30,l:.3,c:Math.random()<.5?'#ffa300':'#e8590c',w:4,k:0,ns:1})}
 for(i=0;i<tg.length;i++){e=tg[i];if(!e||e===b.o||e.dead||e.hp<=0||e.gone||e.dh||e.rd||(e.dum&&!e.rng)||e.zz||e.dsh>0||e.abI>0)continue;
  if(b.o&&gmode==='duel'&&sameTm(e,b.o))continue;
  if(Math.abs(b.x-e.x)<16&&b.y>e.y-46&&b.y<e.y+2){hit=e;break}}
 if(hit){pkBoom(b.x,b.y,b.o,hit);b.life=0;return}
 if(b.vy>0)for(i=0;i<plats.length;i++){pp=plats[i];if(b.x>=pp.x&&b.x<=pp.x+pp.w&&py<=pp.y&&b.y>=pp.y){pkBoom(b.x,pp.y-3,b.o,null);b.life=0;return}}
 if(b.x<4||b.x>WW-4){pkBoom(Math.max(4,Math.min(WW-4,b.x)),b.y,b.o,null);b.life=0}}
var RZ_R=100;
function rzFx(bx,by){var i,a,sp,C=['#00e436','#7dff9c','#008751'];
 for(i=0;i<34;i++){a=Math.random()*6.283;sp=60+Math.random()*340;parts.push({x:bx,y:by,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-60,l:.35+Math.random()*.4,c:C[i%3],w:4+Math.floor(Math.random()*3)*2,k:0,ns:1})}
 for(i=0;i<8;i++){a=Math.random()*6.283;sp=40+Math.random()*160;parts.push({x:bx,y:by,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-40,l:.55+Math.random()*.3,c:'#fff1e8',w:4,k:0,ns:1})}
 for(i=0;i<16;i++){a=i/16*6.283;parts.push({x:bx,y:by,vx:Math.cos(a)*440,vy:Math.sin(a)*440,l:.22,c:i%2?'#fff1e8':'#7dff9c',w:4,k:0,ns:1})}
 shake=Math.max(shake,.22);sfx('rzb')}
function rzBoom(bx,by,o,hit){rzFx(bx,by);
 var base=gmode==='duel'?10:15,nf=gmode==='endless'&&o&&o!==P&&!o.team;
 [P].concat(foes,allies).forEach(function(e){if(!e||e.dead||e.hp<=0||e.gone||e.dh||e.rd||(e.dum&&!e.rng)||e.zz)return;
  var dx=e.x-bx,dy=(e.y-22*CSC)-by,d=e===hit?0:Math.sqrt(dx*dx+dy*dy);if(d>=RZ_R)return;var f=1-d/RZ_R;
  if(e===o){if(!e.boss&&!e.eb){e.lt=.16;e.lgv=(dx>=0?1:-1)*120*f;e.vy=Math.min(e.vy,-160*f)}return}
  if(o&&(gmode==='duel'?sameTm(e,o):e.team===o.team))return;
  if(e.dsh>0||e.abI>0)return;
  var dmg=base*f*(e===hit?2:1)*(nf?.6:1)*(o?(o.dbT>0?2:1)*upM(o,'ud',1)*(stageOn&&o.team===0?STG_EDMG:1):1);
  e.hp-=armHit(e,dmg*upA(e));revCancel(e);e.nh=0;splat(e,8,dx);
  if(o){e.lk=o;e.lkT=performance.now();e.lkW=(o===P?wi:o.gk);e.lkH=false;e.hitT=performance.now()}
  if(!e.boss&&!e.eb&&e.hp>0){e.lt=.2;e.lgv=(dx>=0?1:-1)*(140+180*f);e.vy=-220-140*f}
  if(e===P){flash=.2;P.nh=0;ui();if(performance.now()-lh>120){lh=performance.now();sfx('hurt')}}})}
function rzStep(b,dt,tg){var py=b.y,i,e,pp,hit=null;b.x+=b.vx*dt;b.y+=b.vy*dt;
 b.tr=(b.tr||0)-dt;if(b.tr<=0){b.tr=.02;parts.push({x:b.x,y:b.y,vx:(Math.random()-.5)*50,vy:(Math.random()-.5)*50,l:.25,c:Math.random()<.5?'#00e436':'#7dff9c',w:3,k:0,ns:1})}
 for(i=0;i<tg.length;i++){e=tg[i];if(!e||e===b.o||e.dead||e.hp<=0||e.gone||e.dh||e.rd||(e.dum&&!e.rng)||e.zz||e.dsh>0||e.abI>0)continue;
  if(b.o&&gmode==='duel'&&sameTm(e,b.o))continue;
  if(Math.abs(b.x-e.x)<15&&b.y>e.y-46&&b.y<e.y+2){hit=e;break}}
 if(hit){b.xp=1;rzBoom(b.x,b.y,b.o,hit);b.life=0;return}
 if(b.vy>0)for(i=0;i<plats.length;i++){pp=plats[i];if(b.x>=pp.x&&b.x<=pp.x+pp.w&&py<=pp.y&&b.y>=pp.y){b.xp=1;rzBoom(b.x,pp.y-3,b.o,null);b.life=0;return}}
 if(b.x<4||b.x>WW-4){b.xp=1;rzBoom(Math.max(4,Math.min(WW-4,b.x)),b.y,b.o,null);b.life=0}}
function drawPumpkin(b){x.save();x.translate(b.x,b.y);x.rotate(b.rt||0);
 x.fillStyle='#b8400a';x.beginPath();x.arc(0,0,9,0,6.3);x.fill();x.fillStyle='#e8590c';x.beginPath();x.arc(0,0,8,0,6.3);x.fill();x.fillStyle='#ff8a2a';x.beginPath();x.arc(-2,-2,4.5,0,6.3);x.fill();
 x.fillStyle='#b8400a';x.fillRect(-1,-8,2,16);x.fillRect(-5,-6,1,12);x.fillRect(4,-6,1,12);
 x.fillStyle='#2b6a2f';x.fillRect(-1,-12,3,5);x.fillStyle='#ffd23f';x.fillRect(-4,-2,3,3);x.fillRect(2,-2,3,3);x.fillRect(-3,3,7,2);x.restore()}
var GL_R=130;
function glFx(bx,by){var i,a,sp,C=['#ffec27','#ffa300','#ff004d'];
 for(i=0;i<36;i++){a=Math.random()*6.283;sp=70+Math.random()*380;parts.push({x:bx,y:by,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-70,l:.35+Math.random()*.45,c:C[i%3],w:4+Math.floor(Math.random()*3)*2,k:0,ns:1})}
 for(i=0;i<16;i++){a=i/16*6.283;parts.push({x:bx,y:by,vx:Math.cos(a)*460,vy:Math.sin(a)*460,l:.24,c:'#fff1e8',w:4,k:0,ns:1})}
 for(i=0;i<10;i++)parts.push({x:bx+(Math.random()-.5)*36,y:by-Math.random()*20,vx:(Math.random()-.5)*110,vy:-40-Math.random()*110,l:.7+Math.random()*.4,c:'#5f574f',w:7,k:0,ns:1});
 shake=Math.max(shake,.32);sfx('thud')}
function glBoom(bx,by,o,hit){glFx(bx,by);
 [P].concat(foes,allies).forEach(function(e){if(!e||e.dead||e.hp<=0||e.gone||e.dh||e.rd||(e.dum&&!e.rng)||e.zz)return;
  var dx=e.x-bx,dy=(e.y-22*CSC)-by,d=e===hit?0:Math.sqrt(dx*dx+dy*dy);if(d>=GL_R)return;var f=1-d/GL_R;
  if(e===o){if(!e.boss&&!e.eb){e.lt=.18;e.lgv=(dx>=0?1:-1)*150*f;e.vy=Math.min(e.vy,-200*f)}return}
  if(o&&(gmode==='duel'?sameTm(e,o):e.team===o.team))return;
  if(e.dsh>0||e.abI>0)return;
  var dmg=(e.mx||100)*.5*f*(e===hit?1.2:1);
  if(e.boss||e.eb)dmg=Math.min(dmg,e===hit?95:65*f);
  e.hp-=armHit(e,dmg*upA(e));revCancel(e);e.nh=0;splat(e,9,dx);
  if(o){e.lk=o;e.lkT=performance.now();e.lkW=(o===P?wi:o.gk);e.lkH=false;e.hitT=performance.now()}
  if(!e.boss&&!e.eb&&e.hp>0){e.lt=.22;e.lgv=(dx>=0?1:-1)*(190+230*f);e.vy=-270-160*f}
  if(e===P){flash=.2;P.nh=0;ui();if(performance.now()-lh>120){lh=performance.now();sfx('hurt')}}})}
function glStep(b,dt,tg){var py=b.y,i,e,pp,hit=null;b.x+=b.vx*dt;b.y+=b.vy*dt;b.rt=(b.rt||0)+dt*(b.vx>=0?1:-1)*Math.min(14,Math.abs(b.vx)*.03);
 b.tr=(b.tr||0)-dt;if(b.tr<=0){b.tr=.035;parts.push({x:b.x,y:b.y,vx:(Math.random()-.5)*30,vy:-15-Math.random()*25,l:.28,c:'#c2c3c7',w:3,k:0,ns:1})}
 for(i=0;i<tg.length;i++){e=tg[i];if(!e||e===b.o||e.dead||e.hp<=0||e.gone||e.dh||e.rd||(e.dum&&!e.rng)||e.zz||e.dsh>0||e.abI>0)continue;
  if(b.o&&gmode==='duel'&&sameTm(e,b.o))continue;
  if(Math.abs(b.x-e.x)<15&&b.y>e.y-46&&b.y<e.y+2){hit=e;break}}
 if(hit){b.xp=1;glBoom(b.x,b.y,b.o,hit);b.life=0;return}
 if(b.vy>0)for(i=0;i<plats.length;i++){pp=plats[i];if(b.x>=pp.x&&b.x<=pp.x+pp.w&&py<=pp.y&&b.y>=pp.y){b.y=pp.y-2;b.vy=Math.abs(b.vy)<90?0:-Math.abs(b.vy)*.58;b.vx*=.84;if(b.vy<-80)try{sfx('clang')}catch(er){}break}}
 if(b.x<4){b.x=4;b.vx=Math.abs(b.vx)*.75}else if(b.x>WW-4){b.x=WW-4;b.vx=-Math.abs(b.vx)*.75}}
function drawGrenade(b){x.save();x.translate(b.x,b.y);x.rotate(b.rt||0);
 x.fillStyle='#2f3a1d';x.fillRect(-5,-4,10,8);x.fillStyle='#4f5d2f';x.fillRect(-4,-3,8,6);
 x.fillStyle='#ffec27';x.fillRect(1,-3,2,6);
 if(b.life<.5&&Math.floor(b.life*16)%2===0){x.fillStyle='#ff004d';x.fillRect(-1,-1,2,2)}
 x.restore()}
// ---- RPG: a rocket that flies straight and speeds up, then explodes on a direct hit, on any platform it lands on, or at the map edge.
// Damage is a whole health bar at the centre of the blast (a direct hit counts as dead centre, times three so armour cannot save you)
// and falls off in a straight line to nothing at the edge. The blast hurts the shooter too, and shoves everyone around it.
var RPG_R=170;
function rpgFx(bx,by){var i,a,sp;
 for(i=0;i<46;i++){a=Math.random()*6.283;sp=60+Math.random()*420;parts.push({x:bx,y:by,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-60,l:.35+Math.random()*.5,c:i%4===0?'#fff1e8':i%4===1?'#ffec27':i%4===2?'#ffa300':'#ff004d',w:4+Math.floor(Math.random()*3)*2,k:0,ns:1})}
 for(i=0;i<22;i++){a=i/22*6.283;parts.push({x:bx,y:by,vx:Math.cos(a)*520,vy:Math.sin(a)*520,l:.28,c:'#fff1e8',w:4,k:0,ns:1})}
 for(i=0;i<14;i++)parts.push({x:bx+(Math.random()-.5)*50,y:by-Math.random()*30,vx:(Math.random()-.5)*120,vy:-40-Math.random()*120,l:.8+Math.random()*.6,c:'#5f574f',w:8,k:0,ns:1});
 shake=Math.max(shake,.5);sfx('thud')}
function rpgBoom(bx,by,o,hit){rpgFx(bx,by);
 [P].concat(foes,allies).forEach(function(e){if(!e||e.dead||e.hp<=0||e.gone||e.dh||e.rd||(e.dum&&!e.rng)||e.zz)return;
  if(e!==o&&o&&(gmode==='duel'?sameTm(e,o):e.team===o.team))return;
  if(e.dsh>0||e.abI>0)return;
  var nf=gmode==='endless'&&o&&o!==P&&!o.team,RR=nf?115:RPG_R,dx=e.x-bx,dy=(e.y-22*CSC)-by,d=e===hit?0:Math.sqrt(dx*dx+dy*dy);if(d>=RR)return;
  var f=1-d/RR,full=e.mx||100,dmg=nf?full*f*(e===hit?.5:.4):(e===hit?3:1)*full*f;
  if(e.boss||e.eb)dmg=Math.min(dmg,e===hit?260:160*f);
  e.hp-=armHit(e,dmg*upA(e));revCancel(e);e.nh=0;splat(e,10,dx);
  if(e!==o&&o){e.lk=o;e.lkT=performance.now();e.lkW=(o===P?wi:o.gk);e.lkH=false;e.hitT=performance.now()}
  if(!e.boss&&!e.eb&&e.hp>0){e.lt=.25;e.lgv=(dx>=0?1:-1)*(260+300*f);e.vy=-300-200*f}
  if(e===P){flash=.25;P.nh=0;ui();if(performance.now()-lh>120){lh=performance.now();sfx('hurt')}}})}
function rpgStep(b,dt,tg){var px=b.x,py=b.y,sp=Math.hypot(b.vx,b.vy),i,e,pp,hit=null;
 if(sp<(b.slow?400:820)){var k=1+1.6*dt;b.vx*=k;b.vy*=k}
 b.x+=b.vx*dt;b.y+=b.vy*dt;
 b.tr=(b.tr||0)-dt;if(b.tr<=0){b.tr=.012;parts.push({x:b.x-b.vx*.02,y:b.y-b.vy*.02,vx:(Math.random()-.5)*50,vy:-20-Math.random()*40,l:.45,c:Math.random()<.5?'#c2c3c7':'#ffa300',w:4,k:0,ns:1})}
 for(i=0;i<tg.length;i++){e=tg[i];if(!e||e===b.o||e.dead||e.hp<=0||e.gone||e.dh||e.rd||(e.dum&&!e.rng)||e.zz||e.dsh>0||e.abI>0)continue;
  if(b.o&&gmode==='duel'&&sameTm(e,b.o))continue;
  if(Math.abs(b.x-e.x)<14&&b.y>e.y-44&&b.y<e.y+2){hit=e;break}}
 if(hit){rpgBoom(b.x,b.y,b.o,hit);b.life=0;return}
 if(b.vy>0)for(i=0;i<plats.length;i++){pp=plats[i];if(b.x>=pp.x&&b.x<=pp.x+pp.w&&py<=pp.y&&b.y>=pp.y){rpgBoom(b.x,pp.y-3,b.o,null);b.life=0;return}}
 if(b.x<4||b.x>WW-4){rpgBoom(Math.max(4,Math.min(WW-4,b.x)),b.y,b.o,null);b.life=0}}
function drawRocket(b){var a=Math.atan2(b.vy,b.vx),fl=Math.sin(performance.now()/30)>0;x.save();x.translate(b.x,b.y);x.rotate(a);
 x.fillStyle=fl?'#ffec27':'#ffa300';x.fillRect(-20,-2,8,4);x.fillStyle='#ff004d';x.fillRect(-17,-1,5,2);
 x.fillStyle='#c2c3c7';x.fillRect(-12,-3,16,6);x.fillStyle='#fff1e8';x.fillRect(-12,-3,16,1.5);
 x.fillStyle='#7e2553';x.fillRect(-12,-6,5,3);x.fillRect(-12,3,5,3);
 x.fillStyle='#ff004d';x.beginPath();x.moveTo(4,-4);x.lineTo(14,0);x.lineTo(4,4);x.closePath();x.fill();x.restore()}
function shotOnce(w){if(P.ghT>0||P.vcT>0)return;if(w.vac){vacPull(P,.05);ammo[wi]=MAG[wi];return}if(w.melee){slash(P,P.ang,w);sfx(wi);return}ammo[wi]--;ui();for(var i=0;i<w.pel;i++){shoot(P,P.ang+(Math.random()-.5)*w.spr,w.sp*(1-Math.random()*.1),w.dmg,w.life,w.pierce,i?0:w.kick)}sfx(wi)}
function fire(){if(mgWait)return;if(countT>0||reloading>0||P.ghT>0||P.vcT>0)return;if(ammo[wi]<=0){sfx('dry');P.cd=.35;return}var w=WEAPONS[wi];shotOnce(w);if(w.burst){P.burst=w.burst-1;P.bt=.065}P.cd=w.cd*upR(P,'uf')}
var BC=['#ff004d','#ff004d','#7e2553','#ff77a8'];var bloodOn=true,shakeOn=true,ammoOver=true,dmgNum=true,DMGN=[],ammoPer={},aimAssistOn=true;
function dmgPop(e,v){if(!dmgNum||!e||!(v>=.5))return;var n=Math.max(1,Math.round(v));DMGN.push({x:e.x+(Math.random()-.5)*14,y:e.y-50,vy:-65,v:n,l:.65,c:n>=40?'#ffec27':(e===P?'#ff004d':'#fff1e8')});if(DMGN.length>40)DMGN.shift()}
function dmgTick(dt){for(var i=DMGN.length-1;i>=0;i--){var q=DMGN[i];q.y+=q.vy*dt;q.vy+=90*dt;q.l-=dt;if(q.l<=0)DMGN.splice(i,1)}}
function dmgDraw(){if(!dmgNum||!DMGN.length)return;x.save();x.font='bold 11px monospace';x.textAlign='center';for(var i=0;i<DMGN.length;i++){var q=DMGN[i];x.globalAlpha=Math.max(0,Math.min(1,q.l/.25));x.fillStyle='#000';x.fillText(q.v,q.x+1,q.y+1);x.fillStyle=q.c;x.fillText(q.v,q.x,q.y)}x.restore()}
function ecol(e){return fc(e)}
function splat(e,n,bx){if(!bloodOn)return;for(var i=0;i<(n||8);i++)parts.push({x:e.x+(Math.random()-.5)*8,y:e.y-8-Math.random()*26,vx:(Math.random()-.5)*260+(bx||0)*.18,vy:-Math.random()*340,l:1.6,c:BC[Math.floor(Math.random()*BC.length)],w:4+Math.floor(Math.random()*3)*2,k:0})}
function chunks(e){if(!bloodOn)return;for(var i=0;i<5;i++)parts.push({x:e.x,y:e.y-20,vx:(Math.random()-.5)*320,vy:-120-Math.random()*280,l:2.5,c:ecol(e),w:8,k:1})}
// ===== RAGDOLL BODIES: every body is an 11-point skeleton (head, chest, hip, 2 elbows, 2 hands, 2 knees, 2 feet) simulated with position-based physics =====
var RG_P=[[0,-37,7],[0,-29,3],[0,-14,3],[-4.5,-24,2.5],[-8,-19.5,2.5],[4.5,-25,2.5],[8.5,-21.5,2.5],[-3,-8,3],[-5.5,-2.5,3],[3,-8,3],[5.5,-2.5,3]];
var RG_J=[[0,1,0],[1,2,0],[1,3,0],[3,4,0],[1,5,0],[5,6,0],[2,7,0],[7,8,0],[2,9,0],[9,10,0],[0,2,1,18],[2,8,1,7],[2,10,1,7],[1,4,1,5],[1,6,1,5]];
var RG_L=RG_J.map(function(j){var a=RG_P[j[0]],b=RG_P[j[1]];return j[3]!==undefined?j[3]:Math.hypot(a[0]-b[0],a[1]-b[1])});
// A downed fighter lies there as a STIFF body (revivable). Only when they bleed out (revive timer over, gave up, nobody left to revive them) does the body go limp and become a ragdoll.
function corpse(e){corpses.push({x:e.x,y:e.y,vx:-(e.dir||1)*(60+Math.random()*120),vy:-260-Math.random()*120,rot:0,d:Math.random()<.5?-1:1,col:ecol(e),lay:false,pool:0,o:e,bs:e===P?bskSel:(e.bsk||0),sk:e===P?skinSel:(e.skn||0),dr:e.dir||1,ov:Math.max(0,-(e.hp||0)),age:0});if(corpses.length>24)corpses.shift()}
function stiffDone(c){var o=c.o;return !o||!o.dead||o.gone||o.fin}
function stiffW(c,lx,ly){var oy=c.lay?c.y-4:c.y-14,sn=Math.sin(c.rot),cs=Math.cos(c.rot),b=ly+14;return[c.x+lx*cs-b*sn,oy+lx*sn+b*cs]}
function stiffRag(c){
 if(c.rg||c.fall)return;
 if(c.y>H+40){c.lay=true;c.fall=1;return}
 var q=[],i,r,w,fresh=!c.lay&&(c.age||0)<.2,hx=c.x,hy=c.y-14,sy=1e9,bot=-1e9,vx,vy,wv,nz;
 for(i=0;i<RG_P.length;i++){r=RG_P[i];w=stiffW(c,r[0],r[1]);q.push({x:w[0],y:w[1],r:r[2],vx:0,vy:0,ox:w[0],oy:w[1],on:0,pvy:0})}
 // keep every point above the platform the body is on (a point that starts under a platform would fall through it)
 plats.forEach(function(pl){if(c.x>platLo(pl)&&c.x<platHi(pl)&&pl.y>=c.y-6&&pl.y<sy)sy=pl.y});
 q.forEach(function(p){if(p.y+p.r>bot)bot=p.y+p.r});
 if(sy<1e9&&bot>sy){var up=bot-sy;q.forEach(function(p){p.y-=up;p.oy-=up})}
 if(c.lay){vx=0;vy=-(100+Math.random()*60);wv=0;nz=24}
 else if(fresh){vx=c.vx;vy=c.vy;wv=c.d*(3+Math.random()*5);nz=50}
 else{vx=c.vx;vy=c.vy;wv=c.d*8;nz=50}
 q.forEach(function(p){p.vx=vx-wv*(p.y-hy)+(Math.random()-.5)*nz;p.vy=vy+wv*(p.x-hx)+(Math.random()-.5)*nz});
 c.rg={p:q,t:0,rest:0,tip:0,cr:c.cr?1:0,cut:0};c.lay=false;c.cvt=1;c.vx=0;c.vy=0;
 if(bloodOn){var pc=Math.min(.8,.05+(c.ov||0)/150),li;for(li=0;li<4;li++)if(Math.random()<pc)rgCut(c,li)}}
function rgShift(c,dx,dy,keep){var f=function(p){p.x+=dx;p.y+=dy;p.ox+=dx;p.oy+=dy;if(!keep){p.vx=0;p.vy=0}};c.rg.p.forEach(f);limbs.forEach(function(l){if(l.c===c)l.p.forEach(f)})}
function rgKick(c){var R=c.rg,vx=c.vx,vy=c.vy,w=(Math.random()-.5)*5,hp=R.p[2];R.p.forEach(function(p){p.vx+=vx*.9-w*(p.y-hp.y)+(Math.random()-.5)*30;p.vy+=vy*.9+w*(p.x-hp.x)+(Math.random()-.5)*30});c.vx=0;c.vy=0;R.rest=0;R.t=Math.min(R.t,3);R.tip=0}
var limbs=[],RG_LG=[[3,4,1],[5,6,1],[7,8,2],[9,10,2]];
function rgStep(c,dt){
 if(c.lay){if(bloodOn)c.pool=Math.min(30,c.pool+dt*22);return}
 var R=c.rg,q=R.p,n=q.length,st=Math.max(1,Math.min(6,Math.ceil(dt*100))),h=dt/st,s,i,k,j,p,a,b,dx,dy,d,df,on=0,J,pl;
 for(s=0;s<st;s++){
  on=0;
  for(i=0;i<n;i++){p=q[i];if(p.off)continue;p.vy+=1800*h;p.pvy=p.vy;p.ox=p.x;p.oy=p.y;p.x+=p.vx*h;p.y+=p.vy*h;p.on=0}
  for(k=0;k<5;k++){
   for(j=0;j<RG_J.length;j++){J=RG_J[j];a=q[J[0]];b=q[J[1]];if(a.off||b.off)continue;dx=b.x-a.x;dy=b.y-a.y;d=Math.hypot(dx,dy)||.0001;
    if(J[2]===1&&d>=RG_L[j])continue;
    df=(d-RG_L[j])/d*.5;a.x+=dx*df;a.y+=dy*df;b.x-=dx*df;b.y-=dy*df}
   for(i=0;i<n;i++){p=q[i];if(p.off)continue;if(p.x<5)p.x=5;else if(p.x>WW-5)p.x=WW-5;
    for(j=0;j<plats.length;j++){pl=plats[j];if(p.x>platLo(pl)&&p.x<platHi(pl)&&p.oy+p.r<=pl.y+3&&p.y+p.r>pl.y){p.y=pl.y-p.r;p.on=1;if(pl.k==='beam')R.cr=1}}}
  }
  var damp=Math.exp(-.7*h),fr=Math.exp(-11*h);
  for(i=0;i<n;i++){p=q[i];if(p.off)continue;p.vx=(p.x-p.ox)/h*damp;p.vy=(p.y-p.oy)/h*damp;if(p.on){p.vx*=fr;if(p.pvy>320)p.vy=-p.pvy*.2;on++}}
 }
 var sp=0,sx=0,by=-1e9,bt,cnt=0;for(i=0;i<n;i++){p=q[i];if(p.off)continue;cnt++;sp+=p.vx*p.vx+p.vy*p.vy;sx+=p.x;bt=p.y+p.r;if(bt>by)by=bt}
 sp/=cnt;c.x=sx/cnt;c.y=by;c.rot=Math.atan2(q[1].x-q[2].x,-(q[1].y-q[2].y));if(R.cr)c.cr=1;
 R.t+=dt;if(on>0&&sp<500)R.rest+=dt;else R.rest=0;
 if(q[2].y>H+80){c.lay=true;return}
 if(R.rest>.25){var hp=q[2],ch=q[1];
  if(R.tip<4&&ch.y<hp.y-9&&Math.abs(ch.x-hp.x)<7){R.tip++;R.rest=0;var tp=(Math.random()<.5?-1:1)*(70+Math.random()*60);q[0].vx+=tp;q[1].vx+=tp*.6}
  else if(R.rest>.4||R.t>7){c.lay=true;q.forEach(function(p){p.vx=0;p.vy=0})}}
 else if(R.t>7&&on>0&&sp<4000){c.lay=true;q.forEach(function(p){p.vx=0;p.vy=0})}}
// a limb that has been cut off: a 3-point chain (root, middle, end) with its own physics
function rgCut(c,li){var R=c.rg,g=RG_LG[li];if(!R||(R.cut&(1<<li)))return false;var q=R.p,pa=q[g[0]],pb=q[g[1]],pr=q[g[2]];R.cut|=1<<li;pa.off=1;pb.off=1;
 var mk=function(p,rr){return{x:p.x,y:p.y,vx:p.vx,vy:p.vy,ox:p.x,oy:p.y,r:rr,on:0,pvy:0}},kx=(Math.random()-.5)*260,ky=-120-Math.random()*220,
 l={c:c,li:li,col:c.col,w:li<2?5:6,bs:c.bs,dr:c.dr,L:[Math.hypot(pa.x-pr.x,pa.y-pr.y),Math.hypot(pb.x-pa.x,pb.y-pa.y)],m:5,lay:false,rest:0,p:[mk(pr,2.5),mk(pa,pa.r),mk(pb,pb.r)]};
 l.p.forEach(function(p){p.vx+=kx;p.vy+=ky});
 limbs.push(l);if(limbs.length>80)limbs.shift();
 splat({x:pr.x,y:pr.y+10},10,kx);sfx('hit');c.lay=false;R.rest=0;R.t=Math.min(R.t,3);R.tip=0;return true}
function rgMaybeCut(c,b){if(!bloodOn||!c.rg)return;if(Math.random()>((b.rk||b.rz)?.9:.3))return;var R=c.rg,best=-1,bd=1e9;
 RG_LG.forEach(function(g,li){if(R.cut&(1<<li))return;var p=R.p[g[0]],d=Math.hypot(p.x-b.x,p.y-b.y);if(d<bd){bd=d;best=li}});
 if(best>=0&&bd<26)rgCut(c,best)}
function rgLimbStep(l,dt){if(l.lay)return;var q=l.p,st=Math.max(1,Math.min(6,Math.ceil(dt*100))),h=dt/st,s,i,k,j,p,pl,on=0,dx,dy,d,df,a,b,L;
 for(s=0;s<st;s++){on=0;
  for(i=0;i<3;i++){p=q[i];p.vy+=1800*h;p.pvy=p.vy;p.ox=p.x;p.oy=p.y;p.x+=p.vx*h;p.y+=p.vy*h;p.on=0}
  for(k=0;k<4;k++){
   for(j=0;j<3;j++){a=q[j===2?0:j];b=q[j===2?2:j+1];dx=b.x-a.x;dy=b.y-a.y;d=Math.hypot(dx,dy)||.0001;L=j===2?l.m:l.L[j];if(j===2&&d>=L)continue;df=(d-L)/d*.5;a.x+=dx*df;a.y+=dy*df;b.x-=dx*df;b.y-=dy*df}
   for(i=0;i<3;i++){p=q[i];if(p.x<5)p.x=5;else if(p.x>WW-5)p.x=WW-5;
    for(j=0;j<plats.length;j++){pl=plats[j];if(p.x>platLo(pl)&&p.x<platHi(pl)&&p.oy+p.r<=pl.y+3&&p.y+p.r>pl.y){p.y=pl.y-p.r;p.on=1}}}
  }
  var damp=Math.exp(-.7*h),fr=Math.exp(-11*h);
  for(i=0;i<3;i++){p=q[i];p.vx=(p.x-p.ox)/h*damp;p.vy=(p.y-p.oy)/h*damp;if(p.on){p.vx*=fr;if(p.pvy>320)p.vy=-p.pvy*.25;on++}}
 }
 var sp=0;for(i=0;i<3;i++)sp+=q[i].vx*q[i].vx+q[i].vy*q[i].vy;sp/=3;
 if(on>0&&sp<500)l.rest+=dt;else l.rest=0;
 if(l.rest>.35||q[1].y>H+80){l.lay=true;q.forEach(function(p){p.vx=0;p.vy=0})}}
function rgLimbDraw(l){var p=l.p;x.save();x.translate(p[0].x,p[0].y);x.scale(CSC,CSC);x.translate(-p[0].x,-p[0].y);x.strokeStyle=l.col;x.lineCap=gfxSm?'round':'square';x.lineJoin='round';x.lineWidth=l.w;x.beginPath();x.moveTo(p[0].x,p[0].y);x.lineTo(p[1].x,p[1].y);x.lineTo(p[2].x,p[2].y);x.stroke();x.restore();
 if(l.li>=2&&l.bs){var fo={x:0,g:0,dir:l.dr||1},sg=l.li===2?-1:1;rgPiece(l.bs,fo,p[0],p[1],0,-14,sg*3,-7,rgSeg(0,-14,sg*3,-7,5.5,1.5));rgPiece(l.bs,fo,p[1],p[2],sg*3,-7,sg*6,0,rgSeg(sg*3,-7,sg*6,0,5.5,2.5))}
 if(bloodOn){x.fillStyle='#ff004d';x.fillRect(p[0].x-2,p[0].y-2,4,4)}}
function rgSeg(sx,sy,ex,ey,hw,e){var dx=ex-sx,dy=ey-sy,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,nx=-uy*hw,ny=ux*hw,x0=sx-ux*e,y0=sy-uy*e,x1=ex+ux*e,y1=ey+uy*e;return[x0+nx,y0+ny,x1+nx,y1+ny,x1-nx,y1-ny,x0-nx,y0-ny]}
function rgPiece(cbs,fo,a,b,sx,sy,ex,ey,poly){var an=Math.atan2(b.y-a.y,b.x-a.x)-Math.atan2(ey-sy,ex-sx),i;x.save();x.translate(a.x,a.y);x.rotate(an);x.translate(-sx,-sy);x.beginPath();x.moveTo(poly[0],poly[1]);for(i=2;i<poly.length;i+=2)x.lineTo(poly[i],poly[i+1]);x.closePath();x.clip();outfitDraw(x,cbs,fo,0,0);x.restore()}
function rgDraw(c){var q=c.rg.p,hd=q[0],ch=q[1],hp=q[2],o=c.o,cbs=c.bs!==undefined?c.bs:(o?(o===P?bskSel:(o.bsk||0)):0),csk=c.sk!==undefined?c.sk:(o?(o===P?skinSel:(o.skn||0)):0);
 x.save();x.strokeStyle=c.col;x.lineCap=gfxSm?'round':'square';x.lineJoin='round';
 x.lineWidth=6;x.beginPath();if(!q[7].off){x.moveTo(hp.x,hp.y);x.lineTo(q[7].x,q[7].y);x.lineTo(q[8].x,q[8].y)}if(!q[9].off){x.moveTo(hp.x,hp.y);x.lineTo(q[9].x,q[9].y);x.lineTo(q[10].x,q[10].y)}x.moveTo(hp.x,hp.y);x.lineTo(ch.x,ch.y);x.lineTo(hd.x,hd.y);x.stroke();
 x.lineWidth=5;x.beginPath();if(!q[3].off){x.moveTo(ch.x,ch.y);x.lineTo(q[3].x,q[3].y);x.lineTo(q[4].x,q[4].y)}if(!q[5].off){x.moveTo(ch.x,ch.y);x.lineTo(q[5].x,q[5].y);x.lineTo(q[6].x,q[6].y)}x.stroke();
 x.restore();
 if(cbs){var fo={x:0,g:0,dir:c.dr||(o&&o.dir)||1};
  rgPiece(cbs,fo,hp,ch,0,-14,0,-29,[-22,-34,22,-34,22,-12.5,-22,-12.5]);
  if(!q[7].off){rgPiece(cbs,fo,hp,q[7],0,-14,-3,-7,rgSeg(0,-14,-3,-7,5.5,1.5));rgPiece(cbs,fo,q[7],q[8],-3,-7,-6,0,rgSeg(-3,-7,-6,0,5.5,2.5))}
  if(!q[9].off){rgPiece(cbs,fo,hp,q[9],0,-14,3,-7,rgSeg(0,-14,3,-7,5.5,1.5));rgPiece(cbs,fo,q[9],q[10],3,-7,6,0,rgSeg(3,-7,6,0,5.5,2.5))}}
 if(bloodOn)RG_LG.forEach(function(g){if(q[g[0]].off){var r=q[g[2]];x.fillStyle='#ff004d';x.fillRect(r.x-2,r.y-2,4,4)}});
 x.save();x.translate(hd.x,hd.y);x.rotate(Math.atan2(hd.x-ch.x,-(hd.y-ch.y)));x.translate(0,37);
 x.beginPath();x.arc(0,-37,8,0,6.3);x.fillStyle=c.col;x.fill();if(csk)skinDraw(x,csk,0,-37);
 if(o&&o.dead&&!o.gone&&!o.fin&&mateAlive(o)){var wt=performance.now(),wb=Math.sin(wt/70)*.7;x.strokeStyle='#000';x.lineWidth=1.6;x.lineCap='round';x.lineJoin='round';x.beginPath();
  x.moveTo(-7,-42);x.lineTo(-3,-39.5);x.lineTo(-7,-37);x.moveTo(7,-42);x.lineTo(3,-39.5);x.lineTo(7,-37);
  x.moveTo(-5,-32+wb);x.lineTo(-2.5,-34.5-wb);x.lineTo(0,-32+wb);x.lineTo(2.5,-34.5-wb);x.lineTo(5,-32+wb);x.stroke();
  x.fillStyle='#29adff';var tf=(wt/260)%1;x.fillRect(-8,-36+tf*7,2,2);x.fillRect(6,-36+((tf+.5)%1)*7,2,2)}
 x.restore()}
function camTarget(){if(HELI&&HELI.st){var a0=HELI.hy-120,a1=WB+14;return{x:300,y:(a0+a1)/2,z:Math.max(camMin,Math.min(CAM_MAX,W/1100,H/(a1-a0)))}}if(heliCam()){var ty0=HELI.hy-120,ty1=WB+14;return{x:WW/2,y:(ty0+ty1)/2,z:Math.max(camMin,Math.min(CAM_MAX,W/(WW+120),H/(ty1-ty0)))}}if(stageOn){var s_=P.dead?null:P;if(!s_)for(var q_=0;q_<allies.length;q_++)if(!allies[q_].dead){s_=allies[q_];break}if(!s_)return null;var g0=1e9,g1=-1e9;[P].concat(allies).forEach(function(e){if(e.dead||e.hp<=0)return;if(e.x<g0)g0=e.x;if(e.x>g1)g1=e.x});return {x:(g0+g1)/2+(s_.dir||1)*90,y:s_.y-75,z:1}}if(typeof TUT!=='undefined'&&TUT&&TUT.on&&TUT.rng){var s2=P.dead?null:P,q2;if(!s2){for(q2=0;q2<allies.length;q2++)if(!allies[q2].dead&&allies[q2].hp>0){s2=allies[q2];break}}if(!s2){for(q2=0;q2<foes.length;q2++)if(!foes[q2].dead&&foes[q2].hp>0){s2=foes[q2];break}}if(s2){var h0=1e9,h1=-1e9;[P].concat(allies).forEach(function(e){if(e.dead||e.hp<=0)return;if(e.x<h0)h0=e.x;if(e.x>h1)h1=e.x});if(h0>h1){h0=h1=s2.x}return {x:(h0+h1)/2+(s2.dir||1)*90,y:s2.y-75,z:1}}}var a=[];if(!P.dead)a.push(P);foes.forEach(function(f){if(!f.dead)a.push(f)});allies.forEach(function(f){if(!f.dead)a.push(f)});if(!a.length)return null;var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;a.forEach(function(e){var t=e.y-75;if(e!==P&&!NET.on)t=Math.max(t,-30);x0=Math.min(x0,e.x);x1=Math.max(x1,e.x);y0=Math.min(y0,t);y1=Math.max(y1,e.y+4)});
 // crates/drops always stay in frame until picked up (no distance limit)
 MD.forEach(function(m){if(m.got)return;x0=Math.min(x0,m.x-20);x1=Math.max(x1,m.x+20);y0=Math.min(y0,m.ty-45);y1=Math.max(y1,m.ty+4)});
 return{x:(x0+x1)/2,y:(y0+y1)/2,z:Math.max(camMin,Math.min(CAM_MAX,W/(x1-x0+340),H/(y1-y0+110)))}}
var RSLO=0;
var killE=null; // fighter that died last in the current duel round (the camera zooms in on the round winner when the round ends, or on this fighter if nobody won)
// ---- BOSS INTRO: when a boss wakes (Stage) or drops in (Endless) the game freezes for a moment, the camera zooms in on it and its name shows
var bossIntro=null,ENAMES=['THE BRUTE','IRON JAW','BIG HEAT','THE WARDEN','THE EXECUTIONER','CAPTAIN CHAOS','DOOMSDAY DAN','THE REAPER'];
function bossIntroStart(b){if(NET.on||TUT.on||freeze||bossIntro||!b)return;var nm=stageOn?['THE FARMER','THE OUTLAW','THE ENFORCER','THE KING','THE YETI','THE BARON','THE PRINCESS'][stageLvl|0]:ENAMES[(Math.max(1,Math.round(wave/10))-1)%ENAMES.length];
 bossIntro={b:b,t:0,d:2.8,name:nm,sub:stageOn?'STAGE '+((stageLvl|0)+1)+' BOSS':'WAVE '+wave+' BOSS',col:b.col||'#ffa300'};freeze=true;shake=Math.max(shake,.3)}
function bossIntroDraw(){if(!bossIntro)return;var bi=bossIntro,t=bi.t,e=Math.max(0,Math.min(1,t/.4,(bi.d-t)/.4)),bar=Math.round(46*e);x.fillStyle='#000';x.fillRect(0,0,W,bar);x.fillRect(0,H-bar,W,bar);
 var a=Math.max(0,Math.min(1,(t-.45)/.3,(bi.d-t)/.3));if(a<=0)return;x.save();x.globalAlpha=a;x.textAlign='center';
 x.font="bold 26px 'Press Start 2P',monospace";x.fillStyle='#7e2553';x.fillText(bi.name,W/2+3,H-78+3);x.fillStyle=bi.col;x.fillText(bi.name,W/2,H-78);
 x.font="bold 10px 'Press Start 2P',monospace";x.fillStyle='#000';x.fillText(bi.sub,W/2+1,H-57);x.fillStyle='#fff1e8';x.fillText(bi.sub,W/2,H-58);x.restore()}
function camClamp(){var vw=W/cam.z,vh=H/cam.z;cam.x=Math.max(vw/2,Math.min(WW-vw/2,cam.x));cam.y=Math.min(WB-vh/2,cam.y)}
function camSnap(){var t=camTarget();if(t){cam.x=t.x;cam.y=t.y;cam.z=t.z}camClamp()}
function camUpdate(dt){if(bossIntro&&bossIntro.b){var bi_=bossIntro.b,k_=1-Math.exp(-dt*5),kz_=1-Math.exp(-dt*3.5);cam.x+=(bi_.x-cam.x)*k_;cam.y+=(bi_.y-40-cam.y)*k_;cam.z+=(1.85-cam.z)*kz_;camClamp();return}var t=camTarget();if(t){var k=1-Math.exp(-dt*5),kz=1-Math.exp(-dt*3);cam.x+=(t.x-cam.x)*k;cam.y+=(t.y-cam.y)*k;cam.z+=(t.z-cam.z)*kz}camClamp()}
var EH=[];
var rk={},hum=[1,0,0,0,0,0,0,0];
addEventListener('keydown',function(e){rk[e.code]=1});addEventListener('keyup',function(e){rk[e.code]=0});addEventListener('blur',function(){rk={}});
function ah(){if(gmode!=='duel')return 0;for(var i=1;i<np;i++)if(hum[i])return 1;return 0}
function p1n(){return np===2&&!ah()&&hum[0]?'YOU':'PLAYER 1'}
function nm(f){var q=netNm(f);return q||(f.hum?'PLAYER '+(f.id+1):'CPU '+f.id)}
function nm2(i){var q=(NET.on&&NET.nms&&hum[i]&&NET.nms[i])?String(NET.nms[i]).toUpperCase():'';return q||(hum[i]?'PLAYER '+(i+1):'CPU '+i)}
var allies=[],ALC=['','#ff77a8','#ffec27','#fff1e8'],tms=[0,1,2,3,4,5,6,7],TC=['#29adff','#ff004d','#ffec27','#00e436','#ffffff','#8b5a2b','#ff7a1a','#333333'],TN=['BLUE','RED','YELLOW','GREEN','WHITE','BROWN','ORANGE','BLACK'],dfs=[2,2,2,2,2,2,2,2],DN=['Ez','Easy','Medium','Hard','Suicide'],
// players sharing a team get different shades of the team color (1st = base, then lighter / darker / palest)
SHD=[[0,0],[1,.3],[0,.22],[1,.52]],DIFF=[{spd:1,er:4.5,at:1.2,dg:0,cx:1,ps:1.8,ld:0},{spd:1,er:3,at:.8,dg:.03,cx:1,ps:1.5,ld:.08},{spd:1,er:2.2,at:.5,dg:.07,cx:1,ps:1.3,ld:.15},{spd:1,er:1.3,at:.3,dg:.13,cx:1,ps:.9,ld:.4},{spd:1,er:0,at:0,dg:.6,cx:1,ps:0,ld:1}];
function fc(e){return e.col||(e.team?'#29adff':'#ff004d')}
function tmCount(t){var n=0;for(var i=0;i<np;i++)if(tms[i]===t)n++;return n}
function teamAdd(t,v){for(var i=0;i<np;i++)if(tms[i]===t)sc[i]+=v}
var padMap={},padAsk=null,pap={};
function padList(){return [].filter.call(navigator.getGamepads?navigator.getGamepads():[],function(g){return g&&g.connected})}
function p1Pad(){if(padAsk!==null)return null;var L=padList(),i;for(i=0;i<L.length;i++)if(padMap[L[i].index]===0)return L[i];return null}
function padPrompt(g){padAsk=g.index;var d=$('pap');d.innerHTML='';var q=document.createElement('p');q.textContent='Controller '+(g.index+1)+' detected. Which player is it?';d.appendChild(q);[[PF(g)[0]+': P1',0],[PF(g)[1]+': P2',1],[PF(g)[2]+': P3',2],[PF(g)[3]+': P4',3],['P5',4],['P6',5],['P7',6],['P8',7],['Ignore',-1]].forEach(function(o){var b=document.createElement('button');b.className='wp';b.textContent=o[0];b.onclick=function(){padAssign(g.index,o[1])};d.appendChild(b)});d.classList.remove('hide')}
var pdis={};
function padAssign(ix,s){padAsk=null;$('pap').classList.add('hide');if(s<0){pdis[ix]=performance.now()+1200;toast('Skipped - press a button to be asked again');return}if(s>0&&(dwvUi()||DWV.active)&&(s>1||!DWV.fmt)){toast('DUEL WAVES: '+(DWV.fmt?'ONLY P1 AND P2':'ONLY P1')+' CAN PLAY');return}padMap[ix]=s;if(s>0){hum[s]=1;if(!dwvUi()){np=Math.max(np,s+1);if(gmode==='duel')npD=np;else npE=np}}hbUi();toast('Controller '+(ix+1)+' = P'+(s+1)+(s>0?' (human)':''))}
addEventListener('gamepaddisconnected',function(e){delete padMap[e.gamepad.index];if(padAsk===e.gamepad.index){padAsk=null;$('pap').classList.add('hide')}});
setInterval(function(){if(run){if(padAsk!==null){padAsk=null;$('pap').classList.add('hide')}return}var L=padList(),g;
 if(padAsk!==null){g=L.filter(function(p){return p.index===padAsk})[0];if(!g)return;for(var b=0;b<4;b++){var pr=!!(g.buttons[b]&&g.buttons[b].pressed),k='a'+b;if(pr&&!pap[k]&&(gmode==='duel'||np>1||b===0)){padAssign(g.index,b);pap={a0:1,a1:1,a2:1,a3:1};return}pap[k]=pr}return}
 L.forEach(function(g){if(mmS==='duel'||padAsk!==null||padMap[g.index]!==undefined||(pdis[g.index]||0)>performance.now())return;for(var b=0;b<g.buttons.length;b++)if(g.buttons[b]&&g.buttons[b].pressed){padPrompt(g);pap={a0:1,a1:1,a2:1,a3:1};return}})},80);
[].forEach.call(document.querySelectorAll('.tb'),function(b){b.onclick=function(){if(run)return;var i=+b.dataset.i;tms[i]=(tms[i]+1)%8;hbUi()}});
[].forEach.call(document.querySelectorAll('.dx'),function(b){b.onclick=function(){if(run)return;var i=+b.dataset.i;dfs[i]=(dfs[i]+1)%5;hbUi()}});
var hgun=[-1,-1,-1,-1,-1,-1,-1,-1],hpe={};setTimeout(hbUi,0);
// ---- INTERNET: daily tasks and weekly mutators only work while you are online. The game checks the connection (and reads the real date from a time server when one answers, so changing the device clock does nothing). Offline they say "needs internet" and don't run or count.
var NT={ok:false,srv:false,base:0,perf:0,busy:false,fail:0,at:0},NT_SRC=[
 {u:'https://worldtimeapi.org/api/timezone/Etc/UTC',p:function(d){return d&&d.unixtime?d.unixtime*1000:Date.parse(d&&d.utc_datetime)}},
 {u:'https://timeapi.io/api/Time/current/zone?timeZone=UTC',p:function(d){return Date.parse(String(d&&d.dateTime).replace(/(\.\d{3})\d*$/,'$1')+'Z')}},
 {u:'https://worldclockapi.com/api/json/utc/now',p:function(d){return Date.parse(d&&d.currentDateTime)}},
 {u:'https://cdn.jsdelivr.net/npm/photon-javascript-sdk@0.0.3/package.json',h:1,p:function(d){return Date.parse(d)}}];
function ntOk(){return !!(NT&&NT.ok&&navigator.onLine!==false)}
function ntNow(){return NT.base+(performance.now()-NT.perf)}
function ntDate(){return new Date(ntNow())}
function ntUi(){try{if(typeof mmS!=='undefined'&&mmS==='main')mmMainUi()}catch(e){}try{var m=$('dsmod');if(m&&!m.classList.contains('hide'))dsUi()}catch(e){}}
function ntSync(cb){
 if(NT.busy)return;
 if(navigator.onLine===false){NT.ok=false;ntUi();if(cb)try{cb(false)}catch(e){}return}
 NT.busy=true;var i=0,reach=false;
 function done(ok){NT.busy=false;if(ok){NT.fail=0;NT.ok=true;NT.at=performance.now()}else{NT.fail++;if(NT.fail>=2)NT.ok=false}ntUi();if(cb)try{cb(ntOk())}catch(e){}}
 function got(ms,srv){NT.base=ms;NT.perf=performance.now();NT.srv=srv;done(true)}
 function lim(ms){var c=window.AbortController?new AbortController():null,t=setTimeout(function(){try{c&&c.abort()}catch(e){}},ms);return{sig:c?c.signal:undefined,end:function(){clearTimeout(t)}}}
 (function next(){
  if(i>=NT_SRC.length){if(reach)got(Date.now(),false);else done(false);return}
  var s=NT_SRC[i++],L=lim(5000);
  fetch(s.u,{cache:'no-store',signal:L.sig}).then(function(r){if(!r.ok)throw 0;return s.h?r.headers.get('date'):r.json()}).then(function(d){L.end();var ms=s.p(d);if(!(ms>1.7e12&&ms<4.1e12))throw 0;return ms}).then(function(ms){got(ms,true)},function(){L.end();
   var L2=lim(4000);
   fetch(s.u,{mode:'no-cors',cache:'no-store',signal:L2.sig}).then(function(){L2.end();reach=true;next()},function(){L2.end();next()})})
 })()
}
ntSync();setInterval(function(){ntSync()},300000);
addEventListener('online',function(){ntSync()});addEventListener('offline',function(){NT.ok=false;ntUi()});
document.addEventListener('visibilitychange',function(){if(!document.hidden&&performance.now()-NT.at>60000)ntSync()});
// ---- WEEKLY MUTATOR: one rule twist per week (same for everyone), switchable in the duel settings. Offline duels only. Add entries to MUTS to grow the pool.
var MUTS=[{n:'LOW GRAVITY',d:'Everyone floats: gravity is about half.',g:.55,s:1},{n:'TURBO',d:'Everyone moves 30% faster.',g:1,s:1.3},{n:'GLASS CANNON',d:'Everyone takes double damage.',dm:2},{n:'SLOW MOTION',d:'The whole game runs at 70% speed.',t:.7}];
var MUTV={g:1,s:1,dm:1,t:1};
// ---- GAME SPEED / SLOW-MO / WALL JUMP (added) -------------------------------------------------
// GSPD: the whole game clock runs this much faster (1 = original speed).
var GSPD=1;
// SLO: slow-motion. slow = real seconds of slow-mo left, k = speed during slow-mo, pend = round-end waiting for the slow-mo to finish.
var SLO={slow:0,k:.22,pend:null,w:null,go:0};
// the final kill of a duel round/match plays in slow motion first, then the usual round-end freeze runs
var _roundFin0=roundFin;
roundFin=function(w){
 if(SLO.go)return _roundFin0(w);
 if(SLO.pend)return;
 if(NET.on||TUT.on)return _roundFin0(w);
 SLO.pend=_roundFin0;SLO.w=w;SLO.slow=1.1;shake=Math.max(shake,.4);
};
function slomoReset(){SLO.pend=null;SLO.w=null;SLO.slow=0}
// WALL JUMP: the edges of the map are walls. Hold toward one in mid-air to slide down it, press jump to kick off it.
var WJ_X=14*CSC;
// PLATFORM WALLS: the two ends of a platform count as a wall from its top edge down 80px. Hold toward it in mid-air to slide, press jump to kick off.
function pwSide(e,mv){var i,p,sy,lo,hi;
 for(i=0;i<plats.length;i++){p=plats[i];sy=(p.by!==undefined)?p.y+(e.x-p.cx)*p.sl:p.y;
  if(e.y<sy-2||e.y>sy+80*CSC)continue;lo=p.x;hi=p.x+p.w;
  if(lo>EDGE_PLAT&&e.x>=lo-16*CSC&&e.x<lo){if(mv===1&&e.x>lo-12*CSC)e.x=lo-12*CSC;return 1}
  if(hi<WW-EDGE_PLAT&&e.x>hi&&e.x<=hi+16*CSC){if(mv===-1&&e.x<hi+12*CSC)e.x=hi+12*CSC;return -1}}
 return 0}
function wjSide(e){if(e.x<=WJ_X)return -1;if(e.x>=WW-WJ_X)return 1;return 0}
function wjTick(e,jump,mv,dt){
 var ed=jump&&!e.wjP;e.wjP=jump?1:0;
 if(e.g){e.wjn=0;return false}
 if(e.dead||e.hp<=0||e.gone||e.dsh>0||e.suck||e.snT>0||e.vcFly>0||e.ghT>0)return false;
 var s=wjSide(e);if(!s)return false;
 if(mv===s&&e.vy>130){e.vy=130;if(Math.random()<dt*25)parts.push({x:e.x+s*7,y:e.y-6,vx:-s*20,vy:25,l:.25,c:'#c2c3c7',w:3,k:0,ns:1})}
 if(ed&&(e.wjn|0)<3){
  e.wjn=(e.wjn|0)+1;e.vy=-600;e.lt=.24;e.lgv=-s*440;e.wkT=performance.now();e.wks=s;
  for(var q=0;q<7;q++)parts.push({x:e.x+s*8,y:e.y-4-Math.random()*14,vx:-s*(40+Math.random()*140),vy:(Math.random()-.5)*140,l:.35,c:q%2?'#fff1e8':'#c2c3c7',w:4,k:0,ns:1});
  sfx('jump');return true}
 return false}

// ---- TIME LIMIT (duels, offline): per round (per match in Stocks). Off, or 1:00 to 10:00 in 30s steps. When it runs out only STOCKS count (health is ignored): the team with the most stocks wins; tied stocks go to sudden death.
var DUR_L=[45,60,75,90,0],duelTL=90,tlRem=0;
function tlOn(){return duelTL>0&&gmode==='duel'&&(!NET.on||(NET.role==='host'&&CQ.on))&&!stageOn&&!TUT.on}
function tlFmt(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function tlName(s){var m=Math.floor(s/60),r=s%60;return (m?m+' MIN':'')+(m&&r?' ':'')+(r?r+' SEC':'')}
function tlUi(){var el=$('dtmr');if(!el)return;var on=run&&(tlOn()||(NET.on&&NET.role==='join'&&NET.tlg>0));el.classList.toggle('hide',!on);if(!on)return;var v=$('tlv');v.textContent=tlFmt(tlRem);el.classList.toggle('sd',!!tlSD);v.style.color=(tlSD||tlRem>30)?'':'#ff004d'}
var tlWarned=0,tlWT=0,tlSD=0;
function tlLow(){return tlOn()&&run&&((tlRem>0&&tlRem<=15)||!!tlSD)}
// song speeds up (and pitches up a little) for the last 30 seconds of the timer
function musRate(r){var L=[];try{L=[bsSrc,s2Src,s1Src,nnSrc,afSrc,fsSrc,rkSrc,psSrc,lfSrc,musSrc]}catch(e){}
 L.forEach(function(s){try{if(s&&s.playbackRate&&s.playbackRate.value!==r)s.playbackRate.value=r}catch(e){}});try{if(music&&music.playbackRate!==r)music.playbackRate=r}catch(e){}}
function tlWarn(msg){var el=$('tlw');if(!el)return;el.textContent=msg||'30 SECONDS LEFT!';el.classList.remove('hide');try{sfx('match')}catch(e){}clearTimeout(tlWT);tlWT=setTimeout(function(){el.classList.add('hide')},3200)}
setInterval(function(){try{tlUi();mutUi();stkBanner();musRate(tlLow()?1.5:1)}catch(e){}},100);
function tlTick(dt){if(!tlOn()||tlRem<=0||freeze||countT>0||roundT>0||DRP)return;var p=Math.ceil(tlRem);tlRem-=dt;if(!tlWarned&&tlRem<=15){tlWarned=1;tlWarn();musRate(1.5)}if(Math.ceil(tlRem)!==p)tlUi();if(tlRem<=0){tlRem=0;tlUi();tlEnd()}}
function tlEnd(){var T={},A=[],stk=stkOn();
 [P].concat(foes).forEach(function(e){var live=(!e.dead&&e.hp>0)||(e.dead&&!e.gone&&srvHas(e))||(e.stk&&(e.rsT>0||e.rd))||(stk&&e.stkDn&&e.dead&&!e.gone);
  var t=T[e.tm];if(!t){t=T[e.tm]={tm:e.tm,hp:0,st:0,n:0,m:[],rep:e};A.push(t)}
  var h=live?Math.max(0,e.hp):0;t.hp+=h;t.n++;t.m.push({n:e===P?'P1':(e.hum?'P'+((e.id|0)+1):'CPU '+(e.id|0)),c:tcol(stkIx(e)),b:Math.min(100,h),o:Math.max(0,h-100),s:(stk?(sc[stkIx(e)]|0):0)});
  if(stk)t.st+=(sc[stkIx(e)]|0);if(live&&e.hp>t.rep.hp)t.rep=e});
 // Teams and Stocks free-for-all: play the stock sequence first (most stocks wins; stocks tied -> sudden death. Health is NOT counted in Stocks)
 if(A.some(function(t){return t.n>1})||(stk&&A.length>1)){tlSeq(A);return}
 tlResolve(A,0)}
function tlResolve(A,useHp){A.sort(function(a,b){return (b.st-a.st)||(useHp?b.hp-a.hp:0)});
 var tie=A.length>1&&A[0].st===A[1].st&&(!useHp||Math.round(A[0].hp)===Math.round(A[1].hp));
 if(tie){
  if(stkOn()){
   // Sudden death in Stocks: only the tied leaders fight on, on one stock each. Everyone else is out, and the arena resets like a fresh round (everyone respawns at full health, drops and bullets cleared, short countdown).
   var topTm=A.filter(function(t){return t.st===A[0].st&&(!useHp||Math.round(t.hp)===Math.round(A[0].hp))}).map(function(t){return t.tm});
   [P].concat(foes).forEach(function(e){var i=stkIx(e);if(topTm.indexOf(e.tm)<0)sc[i]=0;else if((sc[i]|0)>0)sc[i]=1});
   freeze=true;tlRem=0;
   setTimeout(function(){if(!run||!stkOn())return;newRound();tlSD=1;tlRem=0;
    [P].concat(foes).forEach(function(e){if((sc[stkIx(e)]|0)<=0){e.hp=0;e.dead=true;e.gone=true;e.fin=true;e.stkDn=0;e.stk=0;e.rsT=0}});
    banner='SUDDEN DEATH\nNEXT KILL WINS';tlUi();tlWarn('SUDDEN DEATH!');sfx('match');ui()},0);
   return}
  tlSD=1;[P].concat(foes).forEach(function(e){var i=stkIx(e);if((sc[i]|0)>0)sc[i]=1});tlWarn('SUDDEN DEATH!');sfx('match');freeze=false;ui();return}
 var w=A[0]?A[0].rep:null;stkEnd(w);banner='TIME UP\n'+banner;sfx('match');ui()}
// ---- TEAM TIME-UP SEQUENCE: every teammate's stocks rack up into the team total (in Stocks that is all that counts; the team health bar + overhealth only play outside Stocks)
function tlSeq(A){freeze=true;var old=$('hpseq');if(old)old.remove();
 A.sort(function(a,b){return a.tm-b.tm});
 var S=Math.max.apply(null,A.map(function(t){return Math.max(t.hp,t.n*100)})),M=Math.max.apply(null,A.map(function(t){return t.m.length})),anyO=A.some(function(t){return t.hp>t.m.reduce(function(s,m){return s+m.b},0)}),
  so=stkOn(),el=document.createElement('div');el.id='hpseq';
 var h='<div class="hst">TIME UP!</div><div class="hsu" id="hpsub">TOTAL STOCKS</div>';
 A.forEach(function(t,i){h+='<div class="hrow" id="hpr'+i+'"><div class="hhd"><span style="color:'+TC[t.tm]+'">'+TN[t.tm]+'</span><span class="hsk">STOCKS <em id="hpk'+i+'">0</em></span><b id="hpt'+i+'"'+(so?' style="display:none"':'')+'>0</b></div><div class="hstk" id="hps'+i+'"></div><div class="hbar"'+(so?' style="display:none"':'')+'>'
  +t.m.map(function(m){return '<i class="hseg" data-w="'+(m.b/S*100)+'" style="background:'+m.c+'"><u>'+m.n+'</u></i>'}).join('')
  +t.m.map(function(m){return '<i class="hseg o" data-w="'+(m.o/S*100)+'"></i>'}).join('')+'</div></div>'});
 h+='<div class="hres" id="hpres"></div>';el.innerHTML=h;document.body.appendChild(el);try{sfx('whoosh')}catch(e){}
 var cum=A.map(function(){return 0}),cs=A.map(function(){return 0}),segs=A.map(function(t,i){return el.querySelectorAll('#hpr'+i+' .hseg')}),T0=1100,DT=750,SD=650,k;
 // phase 1: every teammate's stocks rack up into the team's stock total
 function putS(i,k){var t=A[i],m=t.m[k];if(!m)return;var box=$('hps'+i),n;for(n=0;n<m.s;n++){var p=document.createElement('i');p.style.background=m.c;box.appendChild(p)}cs[i]+=m.s;$('hpk'+i).textContent=cs[i]}
 for(k=0;k<M;k++)(function(k){setTimeout(function(){A.forEach(function(t,i){putS(i,k)});try{sfx('hit')}catch(e){}},T0+k*SD)})(k);
 var tS=T0+M*SD+500;
 // phase 2: team health bar
 if(!so)setTimeout(function(){var s=$('hpsub');if(s)s.textContent='TEAM HEALTH'},tS);
 function put(i,k,over){var t=A[i],m=t.m[k];if(!m)return;var s=segs[i][over?t.m.length+k:k];s.style.width=s.getAttribute('data-w')+'%';cum[i]+=over?m.o:m.b;$('hpt'+i).textContent=Math.round(cum[i])}
 if(!so)for(k=0;k<M;k++)(function(k){setTimeout(function(){A.forEach(function(t,i){put(i,k,0)});try{sfx('hit')}catch(e){}},tS+500+k*DT)})(k);
 var tEnd=so?tS:tS+500+M*DT;
 if(anyO&&!so){setTimeout(function(){var s=$('hpsub');if(s)s.textContent='+ OVERHEALTH'},tEnd);
  for(var k2=0;k2<M;k2++)(function(k){setTimeout(function(){A.forEach(function(t,i){put(i,k,1)});try{sfx('revive')}catch(e){}},tEnd+500+k*DT)})(k2);tEnd+=500+M*DT}
 setTimeout(function(){var B=A.slice().sort(function(a,b){return (b.st-a.st)||(so?0:b.hp-a.hp)}),tie=B.length>1&&B[0].st===B[1].st&&(so||Math.round(B[0].hp)===Math.round(B[1].hp)),r=$('hpres');
  if(r)r.textContent=tie?(so?'STOCKS TIED - SUDDEN DEATH!':'DEAD EVEN - SUDDEN DEATH!'):(B.length>1&&B[0].st===B[1].st?'STOCKS TIED - '+TN[B[0].tm]+' HAS MORE HP':TN[B[0].tm]+' HAS MORE STOCKS');
  if(!tie){var wr=$('hpr'+A.indexOf(B[0]));if(wr)wr.classList.add('win')}try{sfx('match')}catch(e){}},tEnd+400);
 setTimeout(function(){var e2=$('hpseq');if(e2)e2.remove();tlResolve(A,so?0:1)},tEnd+3200)}
function mutWeek(){var n=ntOk()?ntDate():new Date();return Math.floor((Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())-Date.UTC(1970,0,5))/(7*864e5))}
function mutCur(){var w=mutWeek();return MUTS[(Math.imul(w,2654435761)>>>0)%MUTS.length]}
function mutQ(){return !!(CQ.on&&CQ.w&&NET.on&&NET.role==='host'&&gmode==='duel'&&!stageOn&&!TUT.on)}
function mutOn(){return mutQ()||(duelMut&&ntOk()&&gmode==='duel'&&!NET.on&&!stageOn&&!TUT.on)}
function mutTxt(i){var m=MUTS[i];return m?'WEEKLY MUTATOR: '+m.n+' - '+m.d:''}
function mutUi(){var el=$('mutlb');if(!el)return;var m=(run&&NET.on&&NET.mu>=0)?MUTS[NET.mu]:null;el.classList.toggle('hide',!m);if(m&&el.dataset.n!==m.n){el.dataset.n=m.n;el.textContent='MUTATOR: '+m.n}}
function mutApply(){var m=mutOn()?mutCur():null;MUTV=m?{g:m.g||1,s:m.s||1,dm:m.dm||1,t:m.t||1}:{g:1,s:1,dm:1,t:1};if(m&&run)setTimeout(function(){try{toast('WEEKLY MUTATOR: '+m.n)}catch(e){}},400)}
var revDuel=true,duelFF=false,duelChute=true,duelKinds={med:true,shield:true,rage:true,srv:true,armor:true,poison:true},duelFT=5,duelDrops=true,duelHaz=true,duelMut=false,duelStyle='rounds',duelStk=3,STK={res:'',wt:-1},STK_T=6,GUN_DMG=.7;
// ---- STOCKS style (duels): every fighter has duelStk lives. Dying costs a stock and you respawn after a short delay (2.5s shield); when only one team still has stocks the match ends.
function stkOn(){return gmode==='duel'&&duelStyle==='stocks'&&!stageOn&&!TUT.on}
function stkIx(f){return (f===P&&!(NET.on&&NET.role==='join'))?0:(f.id|0)}
function stkLose(f){var i=stkIx(f);sc[i]=Math.max(0,(sc[i]|0)-1);return sc[i]>0}
// a downed fighter in Stocks only loses the stock once the revive window is over (timer, giving up, or nobody left to revive them)
function stkFinal(e){e.stkDn=0;e.rvp=0;e.gup=0;e.holdR=false;e.gone=true;if(stkLose(e)){e.stk=1;e.rsT=stkRT()}else e.fin=true;ui()}
function stkFace(f){var all=[P].concat(foes),ne=null,nd=1e9;all.forEach(function(o){if(o!==f&&!o.dead&&!o.gone&&o.hp>0){var d=Math.abs(o.x-f.x);if(d<nd){nd=d;ne=o}}});f.dir=ne&&ne.x<f.x?-1:1;f.ang=f.dir>0?0:Math.PI}
function stkReinit(f,x,y){var isP=f===P,id=isP?0:(f.id|0),k;
 var n=isP?(hum[0]?mk(x,y,1):mkCpu(x,0,y)):mkCpu(x,id,y);
 if(isP){n.tm=tms[0];n.col=tcol(0);if(!hum[0]){n.gk=wi;n.am=MAG[wi]}}
 var kn=f.net,kd=f.nid;
 for(k in f)delete f[k];
 for(k in n)f[k]=n[k];
 if(kn!==undefined)f.net=kn;if(kd)f.nid=kd;
 corpses.forEach(function(c){if(c.o===f)c.o=null});
 if(isP){ammo=MAG.slice();reloading=0}
 stkFace(f)}
function stkSpawn(f){var sp=spawnPts(np),best=sp[0],bd=-1,all=[P].concat(foes);
 sp.forEach(function(q){var d=1e9;all.forEach(function(o){if(o!==f&&!o.dead&&!o.gone&&o.hp>0)d=Math.min(d,Math.abs(o.x-q.x)+Math.abs(o.y-q.y)*.6)});if(d>bd){bd=d;best=q}});
 stkReinit(f,best.x,best.y);f.shT=2.5;
 if(f===P)camSnap();
 sfx('revive');ui()}
function stkRT(){return STK_T}
function stkTick(dt){if(freeze||roundT>0)return;[P].concat(foes).forEach(function(f){if(f.stk&&f.rsT>0){f.rsT-=dt;if(f.rsT<=0){f.rsT=0;if(heliOn())heliEnter(f);else stkSpawn(f)}}})}
// ---- HELICOPTER: in Stocks the helicopter keeps circling over the arena after the opening drop. Anyone who loses a stock is carried up into it, can bail out after 3s (jump button) and is thrown out after 10s. The camera only follows it while you are riding.
function heliOn(){return !!(HELI&&HELI.pat&&!HELI.net)}
function heliHum(e){return e===P?!P.cpu:!!e.hum}
function heliJumpReq(e){if(e===P){if(P.cpu)return 0;if(keys.w)return 1;var g=padFor({id:0});return (g&&((g.buttons[0]&&g.buttons[0].pressed)||(!aimKeys&&g.buttons[4]&&g.buttons[4].pressed)))?1:0}return e.hum?(humanIn(e).jump?1:0):0}
function heliPuff(e,d){for(var k=0;k<6;k++)parts.push({x:e.x+(Math.random()-.5)*16,y:e.y-10,vx:(Math.random()-.5)*160-(d||0)*60,vy:-Math.random()*90,l:.35,c:k%2?'#fff1e8':'#c2c3c7',w:4,k:0,ns:1})}
// opening drop: CPUs still jump above their own spawn point; people jump with the jump button (once the helicopter is over the map) or are forced out when it reaches the end of the map
function heliOut(q,d){var e=q.e;if(HELI.st||!heliHum(e)){return d.dir>0?HELI.x>=q.rx:HELI.x<=q.rx}
 var inMap=HELI.x>=30&&HELI.x<=WW-30,end=d.dir>0?HELI.x>=WW-40:HELI.x<=40,rq=heliJumpReq(e);
 if(!rq)e.rdRel=1;
 if(end){q.rx=Math.max(30,Math.min(WW-30,HELI.x));return 1}
 if(inMap&&rq&&e.rdRel){q.rx=HELI.x;return 1}
 return 0}
// Fell into a death trap (pit, lava, plane) while still dropping out of the helicopter? No death: teleport to a random platform and keep falling gently (parachute stays).
function heliFalling(e){var i,q;if(DRP)for(i=0;i<DRP.list.length;i++){q=DRP.list[i];if(q.e===e&&q.out&&!q.done)return true}return !!(HELI&&HELI.chs&&HELI.chs.indexOf(e)>=0)}
function heliSave(e){var L=plats.filter(function(p){return (p.k!=='r'||mapSel===7)&&p.k!=='beam'&&p.w>=40});if(!L.length)return false;var tp=L[Math.floor(Math.random()*L.length)];
 e.x=tp.x+Math.min(20,tp.w/2)+Math.random()*Math.max(0,tp.w-40);e.y=tp.y-70;e.vx=0;e.vy=40;e.lk=null;
 for(var k=0;k<8;k++)parts.push({x:e.x+(Math.random()-.5)*18,y:e.y-10,vx:(Math.random()-.5)*180,vy:-Math.random()*100,l:.4,c:k%2?'#29adff':'#fff1e8',w:4,k:0,ns:1});
 sfx('whoosh');if(e===P){camSnap();try{toast('TELEPORTED!')}catch(x){}}return true}
function heliPat(d){var H=HELI;H.pat=1;H.cx=WW/2;H.ax=(WW+380)/2;H.ay=45;H.th=d.dir>0?0:Math.PI;H.w=Math.max(.35,H.spd*.8/H.ax);H.rid=[];H.chs=[]}
function heliEnter(f){var H=HELI;f.rd=1;f.dh=1;f.rdT=0;f.rdRel=0;f.rdGo=3.2+Math.random()*2.6;f.x=H.x;f.y=H.y+30;f.vx=0;f.vy=0;f.hp=0;H.rid.push(f);sfx('whoosh');ui()}
function heliDrop(e){var H=HELI,i=H.rid.indexOf(e);if(i>=0)H.rid.splice(i,1);
 var px=Math.max(30,Math.min(WW-30,H.x));stkReinit(e,px,H.y+30);e.vy=40;e.mc=0;e.nc=0;e.pc=1;e.pcT=0;e.shT=2.5;H.chs.push(e);heliPuff(e,H.dir);sfx('jump');if(e===P)camSnap();ui()}
function heliPatTick(dt){var H=HELI,i,e,k;if(!H||!H.pat||H.net||roundT>0)return;
 var ox=H.x;H.th+=H.w*dt;H.x=H.cx+H.ax*Math.cos(H.th);H.y=H.hy+H.ay*Math.sin(H.th)+Math.sin(performance.now()/1000*2.6)*3;
 var vx=(H.x-ox)/Math.max(dt,.001);if(Math.abs(vx)>20)H.dir=vx>0?1:-1;H.spd=Math.abs(vx);H.t+=dt;
 if(freeze)return;
 for(i=H.rid.length-1;i>=0;i--){e=H.rid[i];if(!e||!e.rd){H.rid.splice(i,1);continue}
  e.x=H.x;e.y=H.y+30;e.vx=0;e.vy=0;e.rdT+=dt;
  var go=false;
  if(e.rdT>=10)go=true;
  else if(!heliHum(e)){if(e.rdT>=e.rdGo)go=true}
  else{var rq=heliJumpReq(e);if(!rq)e.rdRel=1;else if(e.rdRel&&e.rdT>=3)go=true}
  if(go)heliDrop(e)}
 for(i=H.chs.length-1;i>=0;i--){e=H.chs[i];if(!e.pc||e.dead||e.gone){H.chs.splice(i,1);continue}
  e.pcT=(e.pcT||0)+dt;if(e.pcT>.3&&e.vy>=0)e.vy=Math.max(125,e.vy-5400*dt);
  if(e.g&&e.pcT>.4){e.pc=0;H.chs.splice(i,1);for(k=0;k<5;k++)parts.push({x:e.x+(Math.random()-.5)*20,y:e.y-3,vx:(Math.random()-.5)*120,vy:-Math.random()*60,l:.3,c:k%2?'#fff1e8':'#c2c3c7',w:4,k:0,ns:1})}}}
function heliCam(){return !!HELI&&(!HELI.pat||(run&&!!P.dh))}
// Stocks: anyone who is out but still has stocks left shows a BACK IN 3 / 2 / 1 countdown where they went down
function stkLabels(){if(!stkOn())return;var L=[];[P].concat(foes).forEach(function(e){if(e&&e.stk&&e.rsT>0&&!e.gone)L.push({x:Math.max(50,Math.min(WW-50,e.x)),y:Math.min(e.y-40,GY-12),t:'BACK IN '+Math.ceil(e.rsT)})});
 if(!L.length)return;var z=cam.z||1,fs=Math.round(11/z);
 x.save();x.font="bold "+fs+"px 'Press Start 2P',monospace";x.textAlign='center';x.lineWidth=Math.max(2,3/z);x.strokeStyle='#000';x.fillStyle='#ffec27';
 L.forEach(function(q){x.strokeText(q.t,q.x,q.y);x.fillText(q.t,q.x,q.y)});x.restore()}
function stkBanner(){var el=$('stkb');if(!el)return;var on=run&&stkOn()&&P&&P.stk&&P.rsT>0&&!P.gone;el.classList.toggle('hide',!on);if(on)el.textContent='BACK IN '+Math.ceil(P.rsT)}
function heliLabels(){var H=HELI,L=[];if(!H||H.net||H.st)return;
 var nmf=function(e){return e===P?'P1':'P'+((e.id|0)+1)};
 if(DRP)DRP.list.forEach(function(q){if(!q.out&&heliHum(q.e))L.push(nmf(q.e)+': JUMP')});
 if(H.rid)H.rid.forEach(function(e){if(heliHum(e)&&!e.net){var t=e.rdT||0;L.push(nmf(e)+(t<3?': JUMP IN '+Math.ceil(3-t):': JUMP!  '+Math.max(1,Math.ceil(10-t))))}});
 if(!L.length)return;var z=cam.z||1,fs=Math.round(11/z);
 x.save();x.font="bold "+fs+"px 'Press Start 2P',monospace";x.textAlign='center';x.lineWidth=Math.max(2,3/z);x.strokeStyle='#000';x.fillStyle='#fff1e8';
 L.forEach(function(t,i){var py=H.y-56/z*.6-i*(fs+5);x.strokeText(t,H.x,py);x.fillText(t,H.x,py)});x.restore()}
function stkEnd(w){roundT=7;freeze=true;rwin=w||null;STK.wt=w?w.tm:-1;
 if(!w){STK.res='DRAW';banner='DRAW\nNOBODY WINS'}
 else{var i=w===P?0:(w.id|0),mem=tmCount(w.tm);STK.res=mem>1?TN[w.tm]+' TEAM WINS':(i?nm2(i)+' WINS':(p1n()==='YOU'?'YOU WIN':'PLAYER 1 WINS'));if(DWV.active&&w.tm!==tms[0]){banner='MATCH LOST\nGAME OVER';sfx('over')}else{banner=(DWV.active?'MATCH '+(DWV.n+1)+' CLEARED\n':'')+STK.res+'\nTHE MATCH!';mwNow=1;sfx('mwin')}}
 ui()}
function hbUi(){var du=gmode==='duel';$('rvt').classList.toggle('hide',!du);$('rvt').classList.toggle('on',revDuel);$('rvt').textContent='Revives: '+(revDuel?'ON':'OFF');['dcap','dfc'].forEach(function(k){$(k).classList.toggle('hide',np<2)});['tcap','tmc'].forEach(function(k){$(k).classList.toggle('hide',!du)});[].forEach.call(document.querySelectorAll('.tb'),function(b){var i=+b.dataset.i;b.classList.toggle('hide',i>=np);b.style.color=tcol(i);b.textContent=(i?(hum[i]?'P'+(i+1):'CPU '+i):'P1')+': '+TN[tms[i]]});[].forEach.call(document.querySelectorAll('.dx'),function(b){var i=+b.dataset.i;b.classList.toggle('hide',i>=np||!!hum[i]);b.textContent=(i?'CPU '+i:'P1 CPU')+': '+DN[dfs[i]]});[].forEach.call(document.querySelectorAll('.pc'),function(o){o.classList.toggle('on',+o.dataset.n===np)});$('hpc').classList.toggle('hide',np<2);$('hgc').classList.toggle('hide',np<2);[].forEach.call(document.querySelectorAll('.hg'),function(b){var i=+b.dataset.i;b.classList.toggle('hide',i>=np);b.textContent=(hum[i]?'P'+(i+1):'CPU '+i)+' gun: '+(hgun[i]<0?'Random':WEAPONS[hgun[i]].n)});[].forEach.call(document.querySelectorAll('.hb'),function(b){var i=+b.dataset.i;b.classList.toggle('hide',i>=np||(!i&&gmode!=='duel'));b.classList.toggle('on',!!hum[i]);b.textContent='P'+(i+1)+': '+(hum[i]?'HUMAN':'CPU')});if(mmS==='duel'&&dwStep>0)dwRender()}
[].forEach.call(document.querySelectorAll('.hb'),function(b){b.onclick=function(){if(run)return;var i=+b.dataset.i;hum[i]^=1;hbUi()}});
[].forEach.call(document.querySelectorAll('.hg'),function(b){b.onclick=function(){if(run)return;var i=+b.dataset.i;hgun[i]=cycG(hgun[i],1,i);hbUi()}});
setInterval(function(){if(run||gmode!=='duel')return;for(var i=1;i<np;i++)if(hum[i]){var g=padFor({id:i});if(!g)continue;[4,5].forEach(function(b){var pr=!!(g.buttons[b]&&g.buttons[b].pressed),k=i+'_'+b;if(pr&&!hpe[k]){hgun[i]=cycG(hgun[i],b===5?1:-1,i);hbUi()}hpe[k]=pr})}},80);
var HK=[0,0,0,0,0,0,0,0],kl=[0,0,0,0,0,0,0,0],asl=[0,0,0,0,0,0,0,0];
function padFor(c){var L=padList();for(var i=0;i<L.length;i++)if(padMap[L[i].index]===c.id)return L[i];return null}
// ---- KILL COUNTER: lifetime kills (total and per weapon) saved on this device and shown in the Armory
var KKEY='stixelshot2.kills',KILLS={t:0,w:[]};
(function(){for(var i=0;i<WEAPONS.length;i++)KILLS.w[i]=0;try{var d=JSON.parse(localStorage.getItem(KKEY)||'null');if(d){if(+d.t>0)KILLS.t=Math.floor(+d.t);if(Array.isArray(d.w))for(var i=0;i<WEAPONS.length&&i<d.w.length;i++)if(+d.w[i]>0)KILLS.w[i]=Math.floor(+d.w[i])}}catch(e){}})();
function killHud(){if(!KILLS)return;var m=$('killm'),i=$('killsk');if(m)m.textContent=(typeof fmtG==='function'?fmtG(KILLS.t):''+KILLS.t);if(i&&typeof HS_IMG==='string'&&i.getAttribute('src')!==HS_IMG)i.setAttribute('src',HS_IMG)}
function killsSave(){try{localStorage.setItem(KKEY,JSON.stringify(KILLS))}catch(e){}}
function killAdd(w,f){if(TUT.on||(f&&(f.dum||(gmode==='duel'&&f.tm===P.tm))))return;KILLS.t++;rewCheck(true);dailyAdd('kill',1);if(f&&f.lkH)dailyAdd('hs',1);if(typeof w==='number'&&w>=0&&w<WEAPONS.length&&w===Math.floor(w))KILLS.w[w]++;killsSave();killHud()}
try{rewCheck(false)}catch(e){}
function killUi(){var e=$('ar-k');if(!e)return;var tx='TOTAL KILLS: '+KILLS.t;if(armTab===0){var wk=WORD[mmSel.arm];if(wk!==undefined&&WEAPONS[wk])tx='KILLS WITH THE '+WEAPONS[wk].n.toUpperCase()+': '+KILLS.w[wk]+'   -   TOTAL KILLS: '+KILLS.t}e.textContent=tx}
// ---- TAKE OVER A CPU (Endless): while you are down, press E (Q = previous) to control a living CPU teammate until you are revived. X hands it back.
var CTL=null,CSEL=null,ctlRW=false,ctlDash=0,ctlPA=false,ctlPD=false,ctlPR=false;
function ctlOk(a){return !!a&&!a.dead&&a.hp>0&&!a.gone&&allies.indexOf(a)>=0&&!a.hum}
function ctlOn(){return run&&gmode==='endless'&&!stageOn&&!NET.on&&!!P&&P.dead}
function ctlList(){return allies.filter(ctlOk)}
function ctlSel(d){var L=ctlList();if(!L.length){CSEL=null;return}var i=L.indexOf(CSEL);i=i<0?(d<0?L.length-1:0):(i+d+L.length)%L.length;CSEL=L[i];sfx('cock')}
function ctlTake(a){CTL=a;CSEL=a;ctlRW=true;a.rvBk=0;toast('CONTROLLING '+nameOf(a)+' - '+WEAPONS[a.gk].n);sfx('cock')}
function ctlCycle(d){var L=ctlList();if(!L.length){CTL=null;return}var i=L.indexOf(CTL);i=i<0?(d>0?0:L.length-1):(i+d+L.length)%L.length;ctlTake(L[i])}
function ctlTick(){if(CTL&&!(ctlOn()&&ctlOk(CTL))){var was=ctlOn();CTL=null;if(was)toast('YOUR CPU WENT DOWN - PICK ANOTHER')}
 var on=ctlOn(),a=!!keys.a,d=!!keys.d,r=!!(keys.r||gpRel);
 if(!on){CSEL=null}else{if(!ctlOk(CSEL))ctlSel(0);if(!CTL){if(a&&!ctlPA)ctlSel(-1);if(d&&!ctlPD)ctlSel(1);if(r&&!ctlPR&&CSEL)ctlTake(CSEL)}}
 ctlPA=a;ctlPD=d;ctlPR=r;ctlHint()}
function ctlHint(){var on=ctlOn(),pad=!!uiPad;for(var i=0;i<EH.length;i++){var e=EH[i];if(!e.ch)continue;var t='',c='';if(on&&ctlOk(e.f)){if(e.f===CTL){t='CONTROLLING - '+(pad?'BACK':'X')+' TO RELEASE';c='on'}else if(!CTL){if(e.f===CSEL){t='> PUSH '+PK('reload')+' TO CONTROL <';c='sel'}else{t=pad?'LEFT/RIGHT TO PICK':'A/D OR CLICK TO PICK'}}}
  var k=t+'|'+c;if(e.ct!==k){e.ct=k;e.ch.textContent=t;e.ch.className='ctlh'+(t?'':' hide')+(c?' '+c:'')}}}

function ctlIn(c){var o={mv:(keys.d?1:0)-(keys.a?1:0),jump:keys.w?1:0,av:(keys.down?1:0)-(keys.up?1:0),sh:keys.j?1:0,rl:((keys.r||gpRel)&&!ctlRW)?1:0,dash:(keys.shift||ctlDash)?1:0,ang:null};ctlDash=0;if(!keys.r&&!gpRel)ctlRW=false;
 if(!o.av){if(gpOn&&!aimKeys){if(P.gpa===undefined)P.gpa=c.dir>0?0:Math.PI;if(gpStickOn)P.gpa=gpStickAng;else if(aimReset)P.gpa=c.dir>0?0:Math.PI;o.ang=P.gpa}
  else if(mouse.used&&!aimKeys&&(!aimReset||keys.j||performance.now()-(mouse.t||0)<800)){var mwx=cam.x+(mouse.sx-W/2)/cam.z,mwy=cam.y+(mouse.sy-H/2)/cam.z;o.ang=Math.atan2(mwy-(c.y-26),mwx-c.x)}}
 return o}
function ctlHud(){if(!ctlOn())return;var n=ctlList().length;if(!n&&!CTL)return;x.textAlign='center';x.font="bold 8px 'Press Start 2P',monospace";
 var tx=CTL?('CONTROLLING '+nameOf(CTL)+'  -  Q/E SWITCH  -  '+(uiPad?'BACK':'X')+' RELEASE'):'CHOOSE A CPU TO CONTROL UNTIL YOU ARE REVIVED';
 x.fillStyle='#000';x.fillText(tx,W/2+1,H-29);x.fillStyle='#ffec27';x.fillText(tx,W/2,H-30);
 if(CTL){var sx=Math.round((CTL.x-cam.x)*cam.z+W/2),sy=Math.round((CTL.y-cam.y)*cam.z+H/2-64*cam.z);x.fillStyle='#000';x.beginPath();x.moveTo(sx-8,sy-13);x.lineTo(sx+8,sy-13);x.lineTo(sx,sy+1);x.closePath();x.fill();x.fillStyle='#ffec27';x.beginPath();x.moveTo(sx-5,sy-11);x.lineTo(sx+5,sy-11);x.lineTo(sx,sy-3);x.closePath();x.fill()}}
function humanIn(c){if(c===CTL)return ctlIn(c);if(c.net){var ng=NET.G[c.net-1];if(!ng||ng.left||performance.now()-ng.inT>600)return{mv:0,jump:0,av:0,sh:0,rl:0,dash:0,ang:null};return Object.assign({},ng.inp)}var k=HK[c.id],o={mv:0,jump:0,av:0,sh:0,rl:0,dash:0,ang:null};if(k){o.mv=(rk[k.r]?1:0)-(rk[k.l]?1:0);o.jump=rk[k.j];o.av=(rk[k.d]?1:0)-(rk[k.u]?1:0);o.sh=rk[k.s];o.rl=rk[k.rl]}
 var gp=padFor(c);if(gp){var b=gp.buttons,ax=gp.axes,B=function(n){var q=b[n];return !!q&&(q.pressed||q.value>.5)},lx=ax[0]||0,ly=ax[1]||0,rx=ax[2]||0,ry=ax[3]||0,stk=Math.hypot(rx,ry),L=B(14)||lx<-.4,R=B(15)||lx>.4,U=B(12)||ly<-.6,D=B(13)||ly>.6;
 if(B(3)&&!c.trp){if(c.aimK){c.aimK=false;c.aimR=false}else if(!c.aimR)c.aimR=true;else{c.aimK=true;c.aimR=false}toast('P'+(c.id+1)+(c.aimK?' aim: buttons (D-pad)':c.aimR?' aim: right stick (aim reset)':' aim: right stick'))}c.trp=B(3);if(B(8)&&!c.trs){var _ao=ammoPer[c.id];_ao=(_ao===undefined?ammoOver:_ao);ammoPer[c.id]=!_ao;toast('P'+(c.id+1)+' ammo bar: '+(_ao?'off':'on'));try{saveSet()}catch(_e){}}c.trs=B(8);
 if(L||R)o.mv=(R?1:0)-(L?1:0);if(B(0)||(!c.aimK&&B(4)))o.jump=1;if(B(7)||(b[7]&&b[7].value>.3))o.sh=1;if(B(2))o.rl=1;if(B(1)||B(6))o.dash=1;
 if(c.aimK){o.av=(D?1:0)-(U?1:0);o.ang=null}else{if(c.gpa===undefined)c.gpa=c.dir>0?0:Math.PI;if(stk>.35)c.gpa=Math.atan2(ry,rx);else if(c.aimR)c.gpa=c.dir>0?0:Math.PI;o.ang=c.gpa}}return o}
function humanTick(c,dt){var o=humanIn(c),w=WEAPONS[c.gk];c.holdR=false;if(!o.rl)c.rvBk=0;if(revOn()&&o.rl&&revTgt(c)){if(!c.rvBk)c.holdR=true;o.rl=0}
 c.vx=o.mv*230*SSC;if(o.mv)c.dir=o.mv;if(o.dash&&!c.dpw)dashGo(c,o.mv||c.dir);c.dpw=o.dash;var _wk=wjTick(c,o.jump?1:0,o.mv,dt);if(o.jump&&c.g){c.vy=-640;sfx('jump')}chuteJump(c,o.jump&&!_wk?1:0,dt);ablDJ(c,o.jump&&!_wk?1:0,dt);
 if(o.ang!==null){c.ang=o.ang;c.dir=Math.cos(c.ang)>=0?1:-1}else if(o.av)c.ang=Math.atan2(o.av,c.dir>0?1:-1);else c.ang=c.dir>0?0:Math.PI;
 c.cd-=dt;if(c.rel>0){c.rel-=dt;if(c.rel<=0){c.rel=0;c.am=MAG[c.gk];sfx('cock')}}
 if(o.rl&&!c.rlE&&c.gk===27)vacJunk(c);else if(o.rl&&!c.rlE&&w.melee)airSlice(c);c.rlE=o.rl;
 if(o.rl&&c.rel<=0&&c.am<MAG[c.gk]){c.rel=RLT[c.gk]*upR(c,'ur');c.burst=0;sfx('reload')}
 if(c.burst>0){c.bt-=dt;if(c.bt<=0){if(c.am>0&&c.rel<=0)cpuShot(c,w);c.burst--;c.bt=.065}}
 if(c.gk===26)seekTick(c,o.sh,dt);else if(o.sh&&c.cd<=0&&c.rel<=0){if(c.am>0){cpuShot(c,w);if(w.burst){c.burst=w.burst-1;c.bt=.065}c.cd=w.cd*upR(c,'uf')}else{c.rel=RLT[c.gk]*upR(c,'ur');c.burst=0;sfx('reload')}}
 phys(c,dt);c.t+=Math.abs(c.vx)*dt*.06}
function hudW(){var vw=innerWidth,cards=[].slice.call(document.querySelectorAll('#ehud .dbig')),n=cards.length+1,cw=340,sc=Math.min(1,(vw-24-(n-1)*8)/(n*cw)),st=n>1?(vw-24-cw*sc)/(n-1):0;document.documentElement.style.setProperty('--cs',sc);cards.forEach(function(c,i){var slot=(gmode==='duel'&&cards.length===2)?(i===0?2:1):i+1;c.style.left=(12+st*slot)+'px'})}
addEventListener('resize',hudW);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(hudW);
function foeGun(ctx,k){var sv=x;x=ctx;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,72,30);x.translate(k===7?3:k===8?9:k===18||k===19?2:k===21?20:14,15);if(k===7||k===8)x.scale(.85,.85);else if(k===18||k===19)x.scale(.74,.74);else if(k===21)x.scale(.8,.8);gun(k,'#fff1e8',false,true);x.setTransform(1,0,0,1,0,0);x=sv}
function ablSlotsHtml(){var s='';for(var g=0;g<2;g++)s+='<div class="ablslot emp"><canvas width="32" height="32"></canvas><span class="ablk"></span><i class="ablc"></i><b class="ablt"></b></div>';return s}
function buildEh(){var h=$('ehud');h.innerHTML='';EH=[];var hpP=hudP(),L=(NET.on&&NET.role==='join')?([P].concat(gmode==='endless'?allies:foes).filter(function(f){return f!==hpP}).sort(function(a,b){return (a.id|0)-(b.id|0)})):(gmode==='endless'?allies:foes),PH=joinPh(),big=L.length>=1||PH.length>0;h.classList.toggle('duel1',big);h.classList.toggle('duelm',big&&(L.length+PH.length)>1);h.style.setProperty('--n',Math.max(1,L.length+PH.length));if(big){var sp=document.createElement('div');sp.className='esp';h.appendChild(sp);hudW()}L.forEach(function(f){var d=document.createElement('div');
if(big){d.className='ec dbig'+(gmode==='duel'&&foes.length===2&&f.id===1?' dlast':'');d.innerHTML='<canvas class="eh dh" width="48" height="48" aria-label="'+nm(f)+'"></canvas><div class="hcol"><div class="drow"><div class="eb dbar" role="progressbar" aria-label="'+nm(f)+' health" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><i class="ef"></i><i class="eo"></i></div><div class="drv hide"></div><b class="doh hide">(Overhealth)</b></div><div class="ctlh hide"></div><div class="fxr"></div><div class="ablhud sm'+'">'+ablSlotsHtml()+'</div><div class="dgun"><canvas class="dgc" width="72" height="30" aria-label="Current gun"></canvas><div class="dgt"><b class="dg"></b><span>Ammo <b class="da"></b></span><span>Kills <b class="dk">0</b></span><span>Assists <b class="dast">0</b></span></div></div></div';h.appendChild(d);d.querySelector('.dg').textContent=WEAPONS[f.gk].n;foeGun(d.querySelector('.dgc').getContext('2d'),f.gk);var chEl=d.querySelector('.ctlh');if(chEl&&gmode==='endless')chEl.onclick=function(){if(ctlOn()&&ctlOk(f)&&!CTL)ctlTake(f)};EH.push({f:f,ch:chEl,ct:'',fx:d.querySelector('.fxr'),ab:d.querySelector('.ablhud'),b:d.querySelector('.eb'),i:d.querySelector('.ef'),o:d.querySelector('.eo'),rv:d.querySelector('.drv'),rt:'',oh:d.querySelector('.doh'),am:d.querySelector('.da'),kv:d.querySelector('.dk'),kt:-1,av:d.querySelector('.dast'),at2:-1,at:'',x:d.querySelector('.dh').getContext('2d'),l:-1});return}
d.className='ec';d.innerHTML='<div class="erow"><div class="eb" role="progressbar" aria-label="CPU '+f.id+' health" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><i class="ef"></i></div><canvas class="eh" width="48" height="48"></canvas></div><div class="fxr"></div><div class="egt">'+nm(f)+' \u00b7 '+WEAPONS[f.gk].n+'</div>';h.appendChild(d);EH.push({f:f,fx:d.querySelector('.fxr'),b:d.querySelector('.eb'),i:d.querySelector('.ef'),x:d.querySelector('canvas').getContext('2d'),l:-1})});PH.forEach(function(q){var d=document.createElement('div');d.className='ec dbig jph';d.innerHTML='<b class="jpl">P'+(q+1)+'</b><span class="jpt">PRESS '+PL('pause')+'</span>';h.appendChild(d)});hudW()}
function eui(F){if(F)hudW();var hpP=hudP(),pd=!!hpP.dead;$('bar').classList.toggle('hide',pd);$('prv').classList.toggle('hide',!pd);if(pd)rvHud($('prv'),hpP);EH.forEach(function(e){var f=e.f;if(e.kv){var kk=kl[f===P?(P.id||0):(f.kid!==undefined?f.kid:f.id)]||0;if(e.kt!==kk){e.kt=kk;e.kv.textContent=kk}}if(e.av){var aa=asl[f===P?(P.id||0):(f.kid!==undefined?f.kid:f.id)]||0;if(e.at2!==aa){e.at2=aa;e.av.textContent=aa}}if(e.rv){var dd=!!f.dead||!!f.fin;e.b.classList.toggle('hide',dd);e.rv.classList.toggle('hide',!dd);if(dd)rvHud(e.rv,f)}if(e.am){var fg=(f===P?wi:f.gk),fa=(f===P?ammo[wi]:f.am),fr=(f===P?reloading:f.rel);var at=fr>0?'Reloading':(WEAPONS[fg].melee?'R: Slice':(WEAPONS[fg].vac?'R: Shoot Trash':fa+'/'+MAG[fg]));if(e.at!==at){e.at=at;e.am.textContent=at}}var pc=Math.max(0,Math.min(100,f.hp/(f.mx||100)*100));var cr=crying(f),hk=f===P?skinSel:(f.skn||0);if(!F&&pc===e.l&&cr===e.cs&&hk===e.hk)return;e.cs=cr;e.hk=hk;e.l=pc;e.i.style.width=pc+'%';e.i.style.background=e.o?(pc<30?'#ff004d':f.col):f.col;if(e.o){e.o.style.width=Math.min(100,Math.max(0,f.hp-100))+'%';e.oh.classList.toggle('hide',f.hp<=100)}e.b.setAttribute('aria-valuenow',Math.round(pc));paintHead(e.x,f.hp,f.col,cr,hk)})}
function loop(n){
 if(!run)return;if(paused||mgWait){last=n;requestAnimationFrame(loop);return}if(EH.length)eui(0);var _rdt=Math.max(0,Math.min(.033,(n-last)/1000));if(SLO.slow>0){SLO.slow-=_rdt;if(SLO.slow<=0&&SLO.pend){var _sf=SLO.pend,_sw=SLO.w;slomoReset();if(gmode==='duel'&&!NET.on&&!freeze&&roundT<=0){SLO.go=1;try{_sf(_sw)}finally{SLO.go=0}}}}var dt=_rdt*MUTV.t*GSPD*(SLO.slow>0?SLO.k:1);last=n;musMapCheck();
 // end of a duel round: freeze everything (fighters, bullets, particles, bodies, camera) until the pause is over
 var rSlo=gmode==='duel'&&roundT>0&&RSLO&&!NET.on&&!stkOn();
 if(rSlo){shake=0;var kt0=rwin||killE;if(kt0){var kc0=null,ci0;for(ci0=0;ci0<corpses.length;ci0++)if(corpses[ci0].o===kt0){kc0=corpses[ci0];break}var kk0=1-Math.exp(-dt*4);cam.x+=((kc0?kc0.x:kt0.x)-cam.x)*kk0;cam.y+=((kc0?kc0.y:kt0.y)-22-cam.y)*kk0;cam.z+=(2.3-cam.z)*kk0;camClamp()}
  roundT-=dt;if(roundT<=0){if(!nextRound()){draw();return}draw();requestAnimationFrame(loop);return}dt*=.25}
 else if(gmode==='duel'&&roundT>0){shake=0;
  var kt=rwin||killE;if(kt){var kc=null,ci;for(ci=0;ci<corpses.length;ci++)if(corpses[ci].o===kt){kc=corpses[ci];break}var kk2=1-Math.exp(-dt*4);cam.x+=((kc?kc.x:kt.x)-cam.x)*kk2;cam.y+=((kc?kc.y:kt.y)-22-cam.y)*kk2;cam.z+=(2.3-cam.z)*kk2;camClamp()}
  roundT-=dt;if(roundT<=0&&!nextRound()){draw();return}draw();requestAnimationFrame(loop);return}
 dropTick(dt);heliPatTick(dt);if(!rSlo)camUpdate(dt);if(!(keys.r||gpRel))P.rvBk=0;P.holdR=!P.dead&&revOn()&&!P.cpu&&!freeze&&!P.rvBk&&!!(keys.r||gpRel);
 // player
 if(P.cpu&&!P.dead){if(freeze){P.vx=0;phys(P,dt)}else{P.nh=(P.nh||0)+dt;if(P.nh>=10&&P.hp>0&&P.hp<100){P.hp=Math.min(100,P.hp+10*dt);P.uT=(P.uT||0)+dt;if(P.uT>.1){P.uT=0;ui()}}if(!cpuRevive(P,dt)){cpuAI(P,dt);ablAI(P,dt)}}}else if(!P.dead&&!freeze){P.nh=(P.nh||0)+dt;if(P.nh>=10&&P.hp>0&&P.hp<100){P.hp=Math.min(100,P.hp+10*dt);P.uT=(P.uT||0)+dt;if(P.uT>.1){P.uT=0;ui()}}var mv=(keys.d?1:0)-(keys.a?1:0);P.vx=mv*230*SSC;if(mv)P.dir=mv;
 var _wk=wjTick(P,keys.w?1:0,mv,dt);if(keys.w&&P.g){P.vy=-640;sfx('jump')}chuteJump(P,keys.w&&!_wk?1:0,dt);
 var av=(keys.down?1:0)-(keys.up?1:0);
 if(av){P.ang=Math.atan2(av,P.dir>0?1:-1)}
 else if(gpOn&&!aimKeys){if(P.gpa===undefined)P.gpa=P.dir>0?0:Math.PI;if(gpStickOn)P.gpa=gpStickAng;else if(aimReset)P.gpa=P.dir>0?0:Math.PI;P.ang=P.gpa;P.dir=Math.cos(P.ang)>=0?1:-1}
 else if(mouse.used&&!aimKeys&&(!aimReset||keys.j||performance.now()-(mouse.t||0)<800)){var mwx=cam.x+(mouse.sx-W/2)/cam.z,mwy=cam.y+(mouse.sy-H/2)/cam.z;P.ang=Math.atan2(mwy-(P.y-26*CSC),mwx-P.x);P.dir=Math.cos(P.ang)>=0?1:-1}else P.ang=P.dir>0?0:Math.PI;
 P.cd-=dt;if(P.burst>0){P.bt-=dt;if(P.bt<=0){if(ammo[wi]>0&&reloading<=0)shotOnce(WEAPONS[wi]);P.burst--;P.bt=.065}}if(reloading>0){reloading-=dt;if(reloading<=0){reloading=0;ammo[wi]=MAG[wi];sfx('cock');ui()}}if(wi===26)seekTick(P,keys.j,dt);else{P.sch=0;P.schg=0;if(keys.j&&P.cd<=0)fire()}
 phys(P,dt);P.t+=Math.abs(P.vx)*dt*.06}else if(!P.dead){P.vx=0;phys(P,dt)}
 // spawn
 ctlTick();allies.forEach(function(a){if(a.dead)return;if(freeze){a.vx=0;phys(a,dt)}else if(a.hum||a===CTL)humanTick(a,dt);else if(!cpuRevive(a,dt)){cpuAI(a,dt);ablAI(a,dt)}});
 spawnT-=dt;if((!P.dead||anyAl())&&toSpawn>0&&!freeze&&spawnT<=0){var f=mk(Math.random()<.5?(mapSel===11?boatX0()+30:30):(mapSel===2?WW-300:(mapSel===11?boatX1()-30:WW-30)),-10,0);if(bossPend){bossPend=false;f.sp=110;f.hp=f.mx=Math.round((500+wave*50)*(1+.5*(np-1)));f.gk=[9,4,10,12][Math.floor(Math.random()*4)];f.col='#ffa300';f.boss=1;f.eb=1;sfx('wave');shake=Math.max(shake,.3)}else{f.sp=90+Math.min(wave*10,80);f.hp=f.mx=Math.round(60*(1+.25*(np-1)));f.gk=rndAny()}foes.push(f);if(f.eb){bossIntroStart(f)}toSpawn--;spawnT=1.6/(1+.3*(np-1))}
 // foes
 foes.forEach(function(f){
  if(f.dead)return;if(f.dum){f.vx=0;phys(f,dt);return}if(gmode==='duel'&&!freeze&&f.hp>0){f.nh=(f.nh||0)+dt;if(f.nh>=10&&f.hp<100)f.hp=Math.min(100,f.hp+10*dt)}
  if(f.zz){if(P.dead||Math.abs(P.x-f.x)>STG_WAKE){f.vx=0;phys(f,dt);return}f.zz=0;if(f.boss){sfx('wave');bossEscort(f);bossIntroStart(f)}}
  if(freeze||(P.dead&&gmode!=='duel'&&!anyAl())){f.vx=0;phys(f,dt);return}
  if(f.cpu){if(f.hum)humanTick(f,dt);else if(!cpuRevive(f,dt)){cpuAI(f,dt);ablAI(f,dt)}return}
  var T0=nearAl(f);if(!T0){f.vx=0;phys(f,dt);return}
  var dx=T0.x-f.x,dy=T0.y-f.y;f.dir=dx>0?1:-1;
  var mw=WEAPONS[f.gk];if(mw.melee){var rch=mw.hammer?70:78;f.ang=Math.atan2(dy,dx);if(!f.dsh&&Math.abs(dx)>170&&Math.random()<.35*dt)dashGo(f,f.dir);f.vx=(f.pd>0||f.mf>0)?0:(Math.abs(dx)>rch*.6?f.dir*f.sp*1.2*SSC:0);f.jt-=dt;if(f.jt<=0&&f.g){if(dy<-60||Math.random()<.2)f.vy=-640;f.jt=1.2+Math.random()*1.8}f.cd-=dt;if(f.cd<=0&&!(f.pd>0)&&Math.abs(dx)<rch+20&&Math.abs(dy)<60){slash(f,f.ang,Object.assign({},mw,{dmg:mw.hammer?30+wave*3:18+wave*2,nodf:1}));sfx(f.gk);f.cd=mw.cd*1.8+Math.random()*.6}phys(f,dt);f.t+=Math.abs(f.vx)*dt*.06;return}
  f.vx=Math.abs(dx)>160?f.dir*f.sp*SSC:(Math.abs(dx)<90?-f.dir*f.sp*.6*SSC:0);
  f.jt-=dt;if(f.jt<=0&&f.g){if(dy<-60||Math.random()<.3)f.vy=-640;f.jt=1.5+Math.random()*2}
  var ew=EW[f.gk]||EW[0];f.cd-=dt;if(f.cd<=0&&Math.abs(dy)<ew.dy&&Math.abs(dx)<ew.rg){f.ang=Math.atan2(T0.y-26*CSC-(f.y-26*CSC),dx)+(Math.random()-.5)*ew.spr*.5;var bd=Math.max(8,10+wave);for(var q=0;q<ew.pel;q++)shoot(f,f.ang+(ew.pel>1?(Math.random()-.5)*ew.spr:0),ew.sp,Math.round(bd*ew.dm*(f.boss?(f.eb?1.5:2):1)*(stageOn?sdc().dmg:1)),ew.life,0,q?0:ew.kick);sfx(f.gk);f.cd=(ew.cd(wave)+Math.random()*ew.cr)*(f.boss?.35:1)*(stageOn?sdc().cd:1)}
  else if(f.cd>0)f.ang=Math.atan2(T0.y-f.y,dx);
  phys(f,dt);f.t+=Math.abs(f.vx)*dt*.06});
 // bullets
 bul.forEach(function(b){b.life-=dt;if(b.gr)b.vy+=b.gr*dt;
  if(b.df)bul.forEach(function(o){if(!o.sl&&o.life>0&&o.o!==b.o&&(gmode==='duel'?o.o.tm!==b.o.tm:o.team!==b.team)&&Math.abs(o.x-b.x)<44&&Math.abs(o.y-b.y)<36){o.life=0;o.nosp=1;sfx('clang');for(var q=0;q<6;q++)parts.push({x:o.x,y:o.y,vx:(Math.random()-.5)*320,vy:-Math.random()*220,l:.3,c:Math.random()<.5?'#ffec27':'#fff1e8',w:4,k:0,ns:1})}});
  var tg=gmode==='duel'?[P].concat(foes).filter(function(e){return !e.gone}):(b.team?foes:[P].concat(allies).filter(function(a){return !a.gone})),st=Math.max(b.gl?1:0,Math.ceil(Math.hypot(b.vx,b.vy)*dt/8));
  for(var s=0;s<st&&b.life>0;s++){if(b.sek)seekSteer(b,dt/st,tg);if(b.an&&!b.gr&&!b.ls&&!b.sl&&!b.rk&&!b.pk&&!b.rz&&!b.sek&&!b.gl)aimNudge(b,dt/st);if(b.rk||b.pk||b.rz||b.gl){(b.rk?rpgStep:b.rz?rzStep:b.gl?glStep:pkStep)(b,dt/st,tg);continue}b.x+=b.vx*dt/st;b.y+=b.vy*dt/st;if(mapSel===3)iceShot(b);if(b.gr&&b.vy>0){var py0=b.y-b.vy*dt/st;for(var pi=0;pi<plats.length;pi++){var pp=plats[pi];if(b.x>=pp.x&&b.x<=pp.x+pp.w&&py0<=pp.y&&b.y>=pp.y){if(b.sn)snowPuff(b);else poolAdd(b,pp);b.life=0;break}}if(b.life<=0)break}
   tg.forEach(function(e){if(b.life>0&&b.hit.indexOf(e)<0&&e!==b.o&&!(e.dsh>0||e.abI>0)&&(gmode!=='duel'||!sameTm(e,b.o))&&Math.abs(b.x-e.x)<(e.dead?16:10)*CSC+((b.o&&(b.o===P||b.o.hum))?HPAD:0)&&b.y>e.y-(e.dead?16:42)*CSC-((b.o&&(b.o===P||b.o.hum))?HPAD:0)&&b.y<e.y+((b.o&&(b.o===P||b.o.hum))?HPAD*.5:0)){var hd=(b.o&&b.o.dbT>0?2:1)*upM(b.o,'ud',1)*(stageOn&&b.o&&b.o.team===0?STG_EDMG:1)*(b.fd?b.fd:b.sn?(gmode==='duel'?(e.mx||100)/10:10):b.b3&&gmode==='duel'&&!e.dead?(e.mx||100)/3:.5*(gmode==='duel'?b.dmg*.5:b.dmg));if(e.dead){e.dT=(e.dT||0)+hd/RV_HITD*(b.fm?.03:1);if(!b.fm){splat(e,6,b.vx);sfx('hit')}b.hit.push(e);if(!b.pierce)b.life=0;return}e.hp-=armHit(e,hd*GUN_DMG*upA(e));revCancel(e);splat(e,(b.fm||b.ac||b.sn)?3:10,b.vx);shake=Math.max(shake,e===P?.18:.07);if(e===P){if(performance.now()-lh>120){lh=performance.now();sfx('hurt')}}else if(!b.fm||Math.random()<.2)sfx('hit');b.hit.push(e);e.nh=0;if(b.fm){e.bn=3;e.bnBy=b.o}if(b.ac){e.ac=1.5;e.acBy=b.o}if(b.sn)snowPuff(b);if(b.kb){e.lt=.22;e.lgv=(b.vx>=0?1:-1)*b.kb;e.vy=-340;shake=Math.max(shake,.2)}e.lk=b.o;e.lkT=performance.now();if(b.o&&b.o!==e){var as_=e.asst||(e.asst=[]),ai_=-1;for(var q_=0;q_<as_.length;q_++)if(as_[q_].o===b.o)ai_=q_;if(ai_<0)as_.push({o:b.o,t:e.lkT});else as_[ai_].t=e.lkT}e.lkW=b.o===P?wi:b.o.gk;e.lkH=!b.sl&&b.y<e.y-31*CSC;if(!b.pierce)b.life=0;if(e===P){flash=.15;P.nh=0;ui()}}});corpses.forEach(function(c){if(!c.rg&&!c.fall&&stiffDone(c))stiffRag(c);if(b.life<=0||b.ws||b.fm||b.hit.indexOf(c)>=0||(c.o&&c.o.dead&&!c.o.gone))return;if(c.lay?(Math.abs(b.x-c.x)<32*CSC&&b.y>c.y-32*CSC&&b.y<c.y+3):(Math.abs(b.x-c.x)<14*CSC&&b.y>c.y-40*CSC&&b.y<c.y)){b.hit.push(c);var dr=b.vx>=0?1:-1;c.lay=false;c.d=dr;c.vx=dr*(70+Math.random()*90)+(b.kb?dr*b.kb:0);c.vy=-(150+Math.random()*130)-(b.kb?200:0);if(c.rg){rgKick(c);rgMaybeCut(c,b)}splat({x:c.x,y:c.y+6},7,b.vx);sfx('hit');shake=Math.max(shake,.05)}})}});
 bul.forEach(function(b){if((b.rz||b.gl)&&b.life<=0&&!b.xp&&!b.nosp&&b.x>-20&&b.x<WW+20&&b.y<H+80&&b.y>-700){b.xp=1;(b.gl?glBoom:rzBoom)(b.x,b.y,b.o,null)}});
 var nsp=[];bul.forEach(function(b){if(b.sp5&&!b.frag&&b.life<=0&&!b.nosp&&b.x>-20&&b.x<WW+20&&b.y<H+80&&b.y>-700){var a0=Math.atan2(b.vy,b.vx),v0=Math.max(520,Math.hypot(b.vx,b.vy)*1.2);[-.5,-.25,0,.25,.5].forEach(function(d){nsp.push({x:b.x,y:b.y,vx:Math.cos(a0+d)*v0,vy:Math.sin(a0+d)*v0,team:b.team,o:b.o,dmg:b.dmg/5,life:.7,l0:.7,pierce:0,hit:b.hit.slice(),ls:0,fm:0,b3:0,ac:0,gr:0,sp5:1,frag:1})});for(var q=0;q<8;q++)parts.push({x:b.x,y:b.y,vx:(Math.random()-.5)*300,vy:(Math.random()-.5)*300,l:.25,c:Math.random()<.5?'#ffa300':'#fff1e8',w:4,k:0,ns:1});sfx('clang')}});if(nsp.length)bul=bul.concat(nsp);
 bul=bul.filter(function(b){return b.life>0&&b.x>-20&&b.x<WW+20&&b.y<H+80&&b.y>-700});
 if(!freeze&&countT<=0)[P].concat(foes,allies).forEach(function(e){if(!(e.bn>0))return;e.bn-=dt;if(e.dead||e.hp<=0||e.gone){e.bn=0;return}var bo=e.bnBy;if(!(e.dsh>0||e.abI>0)){e.hp-=armHit(e,GUN_DMG*(gmode==='duel'?5:10)*(bo?(bo.dbT>0?2:1)*upM(bo,'ud',1)*(stageOn&&bo.team===0?STG_EDMG:1):1)*upA(e)*dt);e.nh=0;if(bo&&bo!==e){e.lk=bo;e.lkT=performance.now();e.lkW=14;e.lkH=false}}
  if(Math.random()<dt*30){var fc=Math.random();parts.push({x:e.x+(Math.random()-.5)*12,y:e.y-6-Math.random()*30,vx:(Math.random()-.5)*50,vy:-300-Math.random()*80,l:.3,c:fc<.3?'#ffec27':fc<.7?'#ffa300':'#ff004d',w:3+Math.random()*3,k:0,ns:1})}});
 if(!freeze&&countT<=0){
  POOLS.forEach(function(pq){pq.t-=dt;if(pq.t<=0)return;var o=pq.o,tg2=gmode==='duel'?[P].concat(foes):(o&&o.team?foes:[P].concat(allies));tg2.forEach(function(e){if(!e||e===o||e.dead||e.hp<=0||e.gone||e.dsh>0||e.abI>0)return;if(gmode==='duel'&&o&&sameTm(e,o))return;if(Math.abs(e.x-pq.x)<pq.w/2&&e.y>pq.y-8&&e.y<pq.y+8){e.ac=Math.max(e.ac||0,.6);e.acBy=o}})});
  POOLS=POOLS.filter(function(pq){return pq.t>0});
  [P].concat(foes,allies).forEach(function(e){if(e.pz>0){e.pz-=dt;if(e.dead||e.hp<=0||e.gone)e.pz=0;else if(!(e.dsh>0||e.abI>0)){e.hp-=armHit(e,(gmode==='duel'?20:40)*PZ_RATE*upA(e)*dt);e.nh=0;if(Math.random()<dt*14)parts.push({x:e.x+(Math.random()-.5)*12,y:e.y-6-Math.random()*30,vx:(Math.random()-.5)*40,vy:-220-Math.random()*60,l:.35,c:Math.random()<.5?'#00e436':'#008751',w:3+Math.random()*2,k:0,ns:1})}}if(!(e.ac>0))return;e.ac-=dt;if(e.dead||e.hp<=0||e.gone){e.ac=0;return}var bo=e.acBy;if(!(e.dsh>0||e.abI>0)){e.hp-=armHit(e,GUN_DMG*(gmode==='duel'?20:40)*(bo?(bo.dbT>0?2:1)*upM(bo,'ud',1)*(stageOn&&bo.team===0?STG_EDMG:1):1)*upA(e)*dt);e.nh=0;if(bo&&bo!==e){e.lk=bo;e.lkT=performance.now();e.lkW=15;e.lkH=false}}
   if(Math.random()<dt*24){parts.push({x:e.x+(Math.random()-.5)*12,y:e.y-6-Math.random()*30,vx:(Math.random()-.5)*40,vy:-220-Math.random()*60,l:.35,c:Math.random()<.5?'#00e436':'#008751',w:3+Math.random()*2,k:0,ns:1})}})}
 ablTick(dt);foes=foes.filter(function(f){if(f.dead)return true;if(f.hp<=0){var sC=stkOn()&&!freeze&&roundT<=0,sDn=sC&&!f.fell&&(mateAlive(f)||srvHas(f)),kp=sC&&!sDn&&stkLose(f);kfAdd(f,gmode==='duel'&&!freeze&&mateAlive(f)&&(!sC||sDn));asstPay(f);if(gmode==='duel')killE=f;if(f.lk){var ki=f.lk===P?0:f.lk.id;if(ki>=0&&ki<8)kl[ki]++;if(f.lk===P)killAdd(f.lkW,f);if(f.lk===P&&(gmode==='endless'||(hum[0]&&f.tm!==P.tm)))addGold(KILL_G);else if(f.lk.net&&NET.on&&(gmode==='endless'||f.tm!==f.lk.tm))netGold(f.lk.net,KILL_G)}sfx('kill');if(gmode==='duel')sfx('over');if(gmode==='endless'&&!stageOn&&f.lk&&f.lk!==f&&!f.lk.dead&&f.lk.hp>0&&(f.lk===P||allies.indexOf(f.lk)>=0))f.lk.hp=Math.min(Math.max(100,f.lk.mx||0),f.lk.hp+10*upM(f.lk,'uh',1));if(f.vn)f.vn=0;else{splat(f,36);chunks(f);corpse(f);shake=Math.max(shake,.16)}if(gmode!=='duel'){kills++;if(kills>best)best=kills}if(f.eb)bossDown(f);if(kp){f.hp=0;f.dead=true;f.gone=true;f.stk=1;f.rsT=stkRT();f.dT=0;f.rvp=0;f.gup=0;f.holdR=false;f.burst=0;f.rvBk=0;ui();return true}if(sDn){f.hp=0;f.dead=true;f.gone=false;f.stkDn=1;f.dT=0;f.rvp=0;f.gup=0;f.holdR=false;f.burst=0;f.rvBk=0;ui();return true}if(gmode==='duel'&&!freeze&&!stkOn()&&(mateAlive(f)||srvHas(f))){f.hp=0;f.dead=true;f.dT=0;f.rvp=0;f.gone=false;f.holdR=false;f.burst=0;f.rvBk=0;ui();return true}if(gmode==='duel')f.fin=true;ui();return false}return true});
 if(P.hp<=0&&!P.dead){var pC=stkOn()&&!freeze&&roundT<=0,pDn=pC&&!P.fell&&(mateAlive(P)||srvHas(P)),skk=pC&&!pDn&&stkLose(P);kfAdd(P,(gmode!=='duel'||!freeze)&&mateAlive(P)&&(!pC||pDn));asstPay(P);if(gmode==='duel')killE=P;if(gmode==='duel'&&P.lk&&P.lk!==P){var pk=P.lk.id;if(pk>=0&&pk<8)kl[pk]++;if(P.lk.net&&NET.on&&P.lk.tm!==P.tm)netGold(P.lk.net,KILL_G);asstPay(P,1)}P.dead=true;if(P.vn){P.vn=0;if(gmode==='endless')corpse(P)}else{splat(P,40);chunks(P);corpse(P);shake=.3}sfx('over');if(gmode!=='duel'){P.dT=0;P.rvp=0;P.gone=false;if(!anyAl()&&!srvAny()){if(govWanted())govStart();else{deadT=1.4;stopMusic()}}}else{P.dT=0;P.rvp=0;P.gup=0;P.hp=0;P.holdR=false;P.rvBk=0;P.gone=freeze||(!mateAlive(P)&&!srvHas(P));if(pDn){P.gone=false;P.stkDn=1}else if(pC){P.gone=true;if(skk){P.stk=1;P.rsT=stkRT()}}}ui()}
 allies.forEach(function(a){if(!a.dead&&a.hp<=0){kfAdd(a,mateAlive(a));a.dead=true;a.dT=0;a.rvp=0;a.gone=false;sfx('kill');if(a.vn){a.vn=0;if(gmode==='endless')corpse(a)}else{splat(a,36);chunks(a);corpse(a);shake=Math.max(shake,.16)}ui();if(P.dead&&!anyAl()&&!(deadT>0)&&!srvAny()){if(govWanted())govStart();else{deadT=1.4;stopMusic()}}}});
 if(gmode==='duel')tlTick(dt);
 if(gmode==='duel'&&roundT<=0&&!freeze)roundCheck();
 else if(gmode==='duel'&&(freeze||roundT>0)&&rwin&&rwin.hp<=0&&!stkOn()){teamAdd(rwin.tm,-1);rwin=null;banner='DRAW';ui()}
 parts.forEach(function(p){p.vy+=900*dt;p.x+=p.vx*dt;var py=p.y;p.y+=p.vy*dt;
  if(p.vy>0)for(var pi=0;pi<plats.length;pi++){var pl=plats[pi];if(p.x>pl.x&&p.x<pl.x+pl.w&&py<=pl.y&&p.y>=pl.y){if(!p.ns){stains.push({x:p.x,y:pl.y,w:p.w,h:p.k?6:3,c:p.c,cr:pl.k==='beam'?1:0});if(stains.length>500)stains.shift()}p.l=0;break}}
  p.l-=dt});parts=parts.filter(function(p){return p.l>0});RVFX.forEach(function(r){r.t+=dt});RVFX=RVFX.filter(function(r){return r.t<.9});srfxStep(dt);dmgTick(dt);
 corpses.forEach(function(c){c.age=(c.age||0)+dt;if(!c.rg&&!c.fall&&stiffDone(c))stiffRag(c);if(c.rg){rgStep(c,dt);return}if(!c.lay){c.vy+=1800*dt;c.x+=c.vx*dt;var cy=c.y;c.y+=c.vy*dt;c.rot+=dt*10*c.d;plats.forEach(function(pl){if(c.vy>=0&&c.x>platLo(pl)&&c.x<platHi(pl)&&cy<=pl.y&&c.y>=pl.y){c.y=pl.y;c.vy=0;c.lay=true;c.rot=c.d*1.5708;if(pl.k==='beam')c.cr=1}});if(c.x<10||c.x>WW-10)c.vx=0;if(c.y>H+80)c.lay=true}else if(bloodOn)c.pool=Math.min(30,c.pool+dt*22)});
 // bodies now stay until the round/map resets (no 45s timer)
 corpses=corpses.filter(function(c){if(true)return true;if(bloodOn&&c.lay&&c.pool>0){stains.push({x:c.x,y:c.y+1,w:c.pool+8,h:5,c:'#7e2553',cr:c.cr||0});stains.push({x:c.x,y:c.y-2,w:c.pool,h:3,c:'#ff004d',cr:c.cr||0})}return false});
 limbs=limbs.filter(function(l){if(corpses.indexOf(l.c)<0)return false;rgLimbStep(l,dt);return true});
 if((gmode==='endless'&&allies.length)||gmode==='duel')reviveTick(dt);
 if(stkOn()&&!(NET.on&&NET.role==='join'))stkTick(dt);
 guTick(dt);
 if(gmode==='duel'||(gmode==='endless'&&!stageOn)){duelMedTick(dt);srvTick(dt);fxIc()}else if(stageOn)fxIc();
 planeTick(dt);iceTick(dt);skyTick(dt);lavaTick(dt);boatTick(dt);shockTick(dt);craneTick(dt);
 if(TUT.on)tutTick(dt);else if(stageOn)stageTick(dt);else if(gmode==='endless'&&toSpawn===0&&foes.length===0&&!freeze&&upGate(dt)){sfx('wave');wave++;bestWaveSave(wave);try{$('w').textContent=wave}catch(e){}dailyMax('wave',wave);try{waveRevive()}catch(e){}toSpawn=Math.round((2+wave)*(1+.7*(np-1)));if(wave%5===0){bossPend=true;toSpawn=Math.ceil(toSpawn/2)+1}spawnT=1.5;waveSwap();ui()}
 eui();if(flash>0)flash-=dt;if(shake>0)shake-=dt;P.mf-=dt;foes.forEach(function(f){f.mf-=dt});allies.forEach(function(f){f.mf-=dt});
 if(bossIntro){bossIntro.t+=dt;if(bossIntro.t>=bossIntro.d){bossIntro=null;if(!(countT>0))freeze=false}}
 if(countT>0){countT-=dt;if(countT<=0){countT=0;freeze=false;banner='';cdText='GO!';goT=.7;sfx('wave')}else{var cn=Math.ceil(countT);cdText=''+cn;if(cn!==cdN){cdN=cn;sfx('cock')}}}
 if(goT>0){goT-=dt;if(goT<=0)cdText=''}
 if(roundT>0){roundT-=dt;if(roundT<=0&&!nextRound()){draw();return}}
 draw();
 if(P.dead&&gmode==='endless'&&deadT>0){if(govTot>0)govStep();deadT-=dt;if(deadT<=0){if(stageOn&&stageAnyLives()){if(!stBk){stBk=1;govAbort();stBkShow();deadT=2}else{stBkHide(1);last=performance.now();stageRespawn();requestAnimationFrame(loop);return}}else{govAbort();run=false;mpReset();ui();$('t').textContent='GAME OVER';$('d').textContent=stageOn?('Stage '+(stageLvl+1)+'   Kills: '+kl[0]+'   Assists: '+asl[0]+'   Progress: '+Math.round(Math.max(0,Math.min(1,P.x/STG_FLAG))*100)+'%'):('Kills: '+kl[0]+'   Assists: '+asl[0]+'   Wave: '+wave);showEarned(runGold,0);$('go').textContent='Play again';loadMap(waveMap0);mmLobby();return}}}
 requestAnimationFrame(loop)}
// ---- RELOAD ANIMATIONS: while a fighter reloads, the gun comes up a little and they swap the magazine / shells / bolt / rocket by hand. Purely visual: it follows the reload timer that already exists (player, CPUs and online players all use it).
var RLM={on:0,dx:0,dy:0,rot:0,al:1,hx:null,hy:null,k:0,p:0};
function rlE(t){return t<=0?0:t>=1?1:t*t*(3-2*t)}
function rlS(p,a,b){return rlE((p-a)/(b-a))}
// wraps the part of a gun picture that moves during a reload (the magazine, tank, bolt handle...)
function RM(on,px,py){if(on){x.save();if(RLM.on){x.translate(RLM.dx,RLM.dy);if(RLM.rot){x.translate(px||0,py||0);x.rotate(RLM.rot);x.translate(-(px||0),-(py||0))}x.globalAlpha*=RLM.al}}else x.restore()}
// t: kind of reload. mag = new magazine slides out of the grip, mod = a part of the picture slides out and back (d: 1 down, -1 up), bolt, pump, brk (break-open), rpg, pmk (pumpkin)
var RLS={0:{t:'mag',cx:12,w:4,L:8,cy:10},3:{t:'mag',cx:13,w:4,L:9,cy:10},5:{t:'mag',cx:12.5,w:4,L:9,cy:14},11:{t:'mag',cx:13,w:3.5,L:8,cy:8},9:{t:'mag',cx:16,w:4.5,L:10,cy:1},
 1:{t:'mod',d:1,dist:26,hx:21,hy:7},2:{t:'mod',d:1,dist:24,hx:12,hy:8},10:{t:'mod',d:1,dist:22,hx:11,hy:8},14:{t:'mod',d:1,dist:22,hx:16,hy:8},
 12:{t:'mod',d:-1,dist:15,ph:9,hx:12,hy:-4},15:{t:'mod',d:-1,dist:17,ph:10,hx:15,hy:-9},16:{t:'mod',d:-1,dist:16,ph:9,hx:13,hy:-8},17:{t:'mod',d:-1,dist:17,ph:10,hx:14,hy:-10},
 4:{t:'pump'},23:{t:'brk'},6:{t:'bolt',n:1,px:11,py:-5,hx:11,hy:-11,rx:9,top:-5},13:{t:'bolt',n:3,px:13,py:-7,hx:13,hy:-12,rx:17,top:-7},21:{t:'rpg'},22:{t:'pmk'},28:{t:'mod',d:1,dist:18,hx:20,hy:6}};
// how far through its reload a fighter is: 0 to 1, or -1 when not reloading (or the weapon never reloads)
function relProg(e,gk){if(e.dead||gk==null||!(MAG[gk]<9999))return -1;var rl=e===P?reloading:(e.rel||0);if(!(rl>0))return -1;var rm=e===P?relMax:((RLT[gk]||1)*(upR(e,'ur')||1));if(!(rm>0))return -1;return Math.max(0,Math.min(1,1-rl/rm))}
function relW(p){return rlS(p,0,.12)*rlS(1-p,0,.1)}
// the gun is lifted to a slightly raised, level pose while the hands work on it
function relAim(a,w){if(w<=0)return a;var t=Math.cos(a)>=0?-.35:Math.PI+.35,c=Math.cos(a)*(1-w)+Math.cos(t)*w,s=Math.sin(a)*(1-w)+Math.sin(t)*w;return Math.atan2(s,c)}
function relSet(k,p){var S=RLS[k],R=RLM;if(!S)return;R.on=1;R.k=k;R.p=p;R.dx=0;R.dy=0;R.rot=0;R.al=1;R.hx=null;R.hy=null;
 var t,u,i,h0=OFF[k]||11,d=S.d||1,D=S.dist||24,PH=S.ph||Math.min(D,12),hx,hy;
 function to(fx,fy,a,b){var q=rlS(p,a,b);R.hx=h0+(fx-h0)*q;R.hy=3+(fy-3)*q}
 function back(fx,fy,a,b){var q=rlS(p,a,b);if(p>=b)return;R.hx=fx+(h0-fx)*q;R.hy=fy+(3-fy)*q}
 if(S.t==='mod'){hx=S.hx;hy=S.hy;
  if(p<.12)to(hx,hy,0,.12);
  else if(p<.38){t=rlS(p,.12,.38);R.dy=d*D*t*t;R.dx=-3*t;R.al=1-t*t;R.hx=hx+R.dx;R.hy=hy+d*Math.min(PH,D)*t}
  else if(p<.5){R.al=0;t=rlS(p,.38,.5);R.hx=hx-4*t;R.hy=hy+d*(PH+(D-PH)*t)}
  else if(p<.76){t=rlS(p,.5,.76);R.dy=d*D*(1-t);R.al=Math.min(1,t*4);R.hx=hx;R.hy=hy+R.dy+d*3}
  else if(p<.84){t=(p-.76)/.08;R.dy=-d*1.6*Math.sin(Math.PI*t);R.hx=hx;R.hy=hy+R.dy}
  else back(hx,hy,.84,.95)}
 else if(S.t==='mag'){hx=S.cx;hy=S.cy+4;
  if(p<.12)to(hx,hy,0,.12);
  else if(p<.38){t=rlS(p,.12,.38);R.hx=hx;R.hy=hy+Math.min((S.L+22)*t*t,10)}
  else if(p<.5){t=rlS(p,.38,.5);R.hx=hx-5*t;R.hy=hy+10+12*t}
  else if(p<.76){t=rlS(p,.5,.76);R.hx=hx;R.hy=S.cy+(S.L+22)*(1-t)+3}
  else if(p<.84){t=(p-.76)/.08;R.hx=hx;R.hy=S.cy+3-1.5*Math.sin(Math.PI*t)}
  else back(hx,S.cy+3,.84,.95)}
 else if(S.t==='bolt'){hx=S.hx;hy=S.hy;
  if(p<.12)to(hx,hy,0,.12);
  else if(p<.24){t=rlS(p,.12,.24);R.rot=-1.05*t;R.hx=hx-2*t;R.hy=hy}
  else if(p<.4){t=rlS(p,.24,.4);R.rot=-1.05;R.dx=-10*t;R.hx=hx-2+R.dx;R.hy=hy}
  else if(p<.68){t=rlS(p,.4,.68);R.rot=-1.05;R.dx=-10;u=(p-.4)/.28*S.n;i=u-Math.floor(u);R.hx=S.rx-3;R.hy=S.top-5-5*(i<.5?rlS(i,0,.5):1-rlS(i,.5,1))}
  else if(p<.8){t=rlS(p,.68,.8);R.rot=-1.05;R.dx=-10*(1-t);R.hx=hx-2+R.dx;R.hy=hy}
  else if(p<.88){t=rlS(p,.8,.88);R.rot=-1.05*(1-t);R.hx=hx-2*(1-t);R.hy=hy}
  else back(hx,hy,.88,.96)}
 else if(S.t==='pump'){
  if(p<.12)to(15,10,0,.12);
  else if(p<.64){u=(p-.12)/.16;i=u-Math.floor(u);R.hx=15;R.hy=i<.75?5+14*(1-rlS(i,0,.75)):5+17*rlS(i,.75,1)}
  else if(p<.66)to(30,3,.64,.66);
  else if(p<.86){t=(p-.66)/.2;R.dx=-7*Math.sin(Math.PI*t);R.hx=30+R.dx;R.hy=3}
  else back(30,3,.86,.95)}
 else if(S.t==='brk'){
  R.rot=.55*rlS(p,.1,.24)*(1-rlS(p,.7,.8));
  if(p<.1)to(18,-10,0,.1);else if(p<.7){R.hx=18;R.hy=-10-2*Math.sin(p*30)}else back(18,-10,.7,.82);
  if(p>=.82){R.hx=null;R.hy=null}}
 else if(S.t==='rpg'){
  if(p<.08)R.al=1-rlS(p,0,.08);else if(p<.32)R.al=0;else R.al=rlS(p,.32,.5);
  R.dx=p<.32?14:p<.62?14*(1-rlS(p,.32,.62)):-1.5*Math.sin(Math.PI*rlS(p,.62,.72));
  if(p<.08)to(46,5,0,.08);else if(p<.32){t=rlS(p,.08,.32);R.hx=46+8*t;R.hy=5+8*t}
  else if(p<.62){R.hx=48+R.dx;R.hy=5}else back(48,5,.62,.78)}
 else if(S.t==='pmk'){
  if(p<.14)to(36,-24,0,.14);
  else if(p<.6){t=rlS(p,.14,.56);R.hx=36-5*t;R.hy=-26+22*t-5}
  else back(33,-12,.6,.78)}
}
function relMag(cx,w,L,cy,dy,al,dir){if(al<=.02)return;x.save();x.beginPath();if(dir>0)x.rect(cx-30,cy,60,90);else x.rect(cx-30,cy-90,60,90);x.clip();x.globalAlpha*=al;
 var y0=dir>0?cy-L+dy:cy+dy,x0=cx-w/2;x.fillStyle='#7e7a8c';x.fillRect(x0,y0,w,L);x.fillStyle='#4a4558';x.fillRect(x0,y0+L-2,w,2);x.fillStyle='#ffec27';x.fillRect(x0+1,y0,w-2,1.5);x.restore()}
function relShell(sx,sy,al,rot){x.save();x.globalAlpha*=al;x.translate(sx,sy);if(rot)x.rotate(rot);x.fillStyle='#ff004d';x.fillRect(-1.8,-4,3.6,5);x.fillStyle='#ffa300';x.fillRect(-1.8,1,3.6,2.5);x.restore()}
function relFx(k){var S=RLS[k],R=RLM,p=R.p,i,t,a0,b0,L;if(!S)return;
 if(S.t==='mag'){L=S.L+22;
  if(p>.12&&p<.42){t=rlS(p,.12,.38);relMag(S.cx,S.w,S.L,S.cy,L*t*t,1-t*t,1)}
  if(p>.5&&p<.8){t=rlS(p,.5,.76);relMag(S.cx,S.w,S.L,S.cy,L*(1-t),Math.min(1,t*4),1)}}
 else if(S.t==='bolt'){
  if(k===6){var hl=rlS(p,0,.1)*(1-rlS(p,.9,.98));if(hl>.02){x.save();x.globalAlpha*=hl;x.translate(R.dx,R.dy);x.translate(S.px,S.py);x.rotate(R.rot);x.translate(-S.px,-S.py);x.fillStyle='#c2c3c7';x.fillRect(S.px-1,S.py-5,2,5);x.fillRect(S.px-3,S.py-6,6,2.5);x.restore()}}
  for(i=0;i<S.n;i++){a0=.4+i*(.28/S.n);b0=a0+.28/S.n*1.1;if(p>a0&&p<b0){t=rlS(p,a0,b0);x.save();x.beginPath();x.rect(S.rx-20,S.top-60,40,60);x.clip();x.fillStyle='#ffa300';x.fillRect(S.rx-1.2,S.top-15+14*t,2.4,5.5);x.fillStyle='#c2c3c7';x.fillRect(S.rx-1.2,S.top-15+14*t,2.4,2);x.restore()}}}
 else if(S.t==='pump'){
  for(i=0;i<3;i++){a0=.12+i*.16;b0=a0+.14;if(p>a0&&p<b0){t=rlS(p,a0,b0);x.save();x.beginPath();x.rect(0,1,50,60);x.clip();relShell(15,-2+18*(1-t)+3,1,0);x.restore()}}}
 else if(S.t==='brk'){
  for(i=0;i<2;i++){
   if(p>.24&&p<.5){t=(p-.24)/.26;relShell(16+i*3-(10+5*i)*t,-5-(26+8*i)*t+36*t*t,1-t*t,-3*t*(1+i))}
   a0=.44+i*.07;b0=a0+.14;if(p>a0&&p<.82){t=rlS(p,a0,b0);relShell(16+i*3,-26+21*t,p<.7?1:1-rlS(p,.7,.8),0)}}}
 else if(S.t==='pmk'){
  if(p>.14&&p<.6){t=rlS(p,.14,.56);x.save();x.beginPath();x.rect(10,-90,50,80);x.clip();var px=36-6*t,py=-26+24*t;x.fillStyle='#e8590c';x.beginPath();x.arc(px,py,5.5,0,6.3);x.fill();x.fillStyle='#b8400a';x.fillRect(px-1,py-5,2,10);x.fillStyle='#2b6a2f';x.fillRect(px-1,py-8,3,3);x.restore()}}
}
var MZ=[28,49,44,30,47,27,49,0,0,50,52,32,50,54,52,46,46,48,0,0,0],OFF=[0,28,24,18,29,0,17,3,3,22,26,20,26,24,26,24,24,24,3,3,3],KD=.16,kp=0;MZ[23]=50;OFF[23]=26;MZ[24]=48;OFF[24]=22;MZ[25]=48;OFF[25]=24;MZ[26]=46;OFF[26]=24;MZ[27]=44;OFF[27]=22;MZ[28]=48;OFF[28]=24;MZ[29]=50;OFF[29]=24;
function gun(k,col,fl,na){
 var K='#c2c3c7',D='#5f574f',Wd='#ab5236';
 x.lineCap=gfxSm?'round':'square';x.strokeStyle=col;x.lineWidth=6;
 if(!na){x.beginPath();x.moveTo(0,0);x.lineTo(11,3);x.stroke();if(RLM.on&&RLM.hx!=null){x.beginPath();x.moveTo(0,0);x.lineTo(RLM.hx,RLM.hy);x.stroke()}else if(OFF[k]){x.beginPath();x.moveTo(0,0);x.lineTo(OFF[k],3);x.stroke()}}
 if(k===0){
  x.fillStyle=K;x.fillRect(8,-6,19,6);x.fillStyle=D;x.fillRect(8,-1,19,1.5);x.fillRect(7,-8,3,2);
  x.fillStyle=Wd;x.fillRect(9,0,6,10);x.fillStyle=D;x.fillRect(15,1,5,2)}
 else if(k===1){
  x.fillStyle=Wd;x.fillRect(-10,-4,12,6);
  x.fillStyle=K;x.fillRect(22,-6,22,2);
  x.fillStyle=D;x.fillRect(2,-5,18,6);
  x.fillStyle=Wd;x.fillRect(20,-4,14,5);
  x.fillStyle=K;x.fillRect(34,-3,14,2);x.fillRect(44,-6,2,3);
  RM(1);x.fillStyle=D;x.beginPath();x.moveTo(14,1);x.lineTo(20,1);x.lineTo(25,12);x.lineTo(19,12);x.closePath();x.fill();RM(0);
  x.fillStyle=Wd;x.fillRect(8,1,5,8)}
 else if(k===2){
  x.fillStyle=Wd;x.fillRect(-8,-3,10,5);
  RM(1);x.fillStyle=D;x.beginPath();x.arc(12,8,7,0,6.3);x.fill();x.fillStyle=K;x.beginPath();x.arc(12,8,2.5,0,6.3);x.fill();RM(0);
  x.fillStyle=D;x.fillRect(2,-5,16,7);
  x.fillStyle=K;x.fillRect(18,-4,22,4);
  for(var i=0;i<6;i++){x.fillStyle=D;x.fillRect(20+i*3.5,-5,1.5,6)}
  x.fillStyle=K;x.fillRect(40,-4,4,4);
  x.fillStyle=Wd;x.fillRect(22,0,4,9);x.fillRect(8,1,4,6)}
 else if(k===3){
  x.fillStyle=D;x.fillRect(-4,-3,11,2.5);
  x.fillStyle=K;x.fillRect(6,-5,16,6);x.fillStyle=D;x.fillRect(8,-7,10,2);
  x.fillStyle=K;x.fillRect(22,-4,8,2.5);
  x.fillStyle=D;x.fillRect(11,1,4,9);x.fillRect(7,1,4,6);x.fillStyle=K;x.fillRect(18,1,3,4)}
 else if(k===4){
  x.fillStyle=Wd;x.fillRect(-9,-3,16,5);
  x.fillStyle=K;x.fillRect(7,-5,13,6);x.fillRect(20,-4,27,2.5);
  x.fillStyle=D;x.fillRect(20,-1,23,2.5);
  RM(1);x.fillStyle=Wd;x.fillRect(25,-1,10,5);RM(0)}
 else if(k===5){
  x.fillStyle=K;x.fillRect(8,-6,19,6);
  x.fillStyle=D;x.fillRect(18,-6,2,3);x.fillRect(22,-6,2,3);x.fillRect(8,-8,2,2);x.fillRect(25,-8,2,2);
  x.fillRect(9,0,6,9);x.fillRect(10,9,5,5);
  x.fillStyle='#ffec27';x.fillRect(12,-4,2,2)}
 else if(k===9){
  x.fillStyle=Wd;x.fillRect(-10,-4,13,6);
  x.fillStyle=D;x.fillRect(3,-6,17,7);
  x.fillStyle=K;x.fillRect(20,-5,26,3);x.fillRect(44,-7,2,3);
  x.fillStyle=D;x.fillRect(22,-2,15,4);
  x.fillStyle=Wd;x.fillRect(8,1,4,8);x.fillRect(26,2,4,5);
  x.fillStyle='#ffec27';x.fillRect(13,-4,3,2)}
 else if(k===10){
  var sp3=fl?((performance.now()/35|0)%3):0;
  x.fillStyle=Wd;x.fillRect(-10,-4,12,6);
  x.fillStyle=D;x.fillRect(2,-8,18,11);
  x.fillStyle=K;for(var bi=0;bi<3;bi++)x.fillRect(20,-10+((bi+sp3)%3)*4,32,2.5);
  x.fillStyle=D;x.fillRect(28,-11,3,14);x.fillRect(42,-11,3,14);
  x.fillStyle=K;x.fillRect(50,-11,3,14);
  RM(1);x.fillStyle=D;x.fillRect(5,3,13,10);x.fillStyle='#ffec27';x.fillRect(7,5,9,2);x.fillRect(7,9,9,2);RM(0);
  x.fillStyle=Wd;x.fillRect(22,3,4,8)}
 else if(k===7){
  x.save();
  if(fl){x.translate(11,3);x.rotate(-1.3+2.3*kp);x.translate(-11,-3)}
  x.fillStyle='#7e2553';x.fillRect(-2,1,20,4);
  x.fillStyle='#ff77a8';for(var ti=0;ti<5;ti++)x.fillRect(1+ti*4,1,2,4);
  x.fillStyle='#ffa300';x.fillRect(18,-3,3,12);
  x.fillStyle='#c2c3c7';x.beginPath();x.moveTo(21,.5);x.lineTo(48,-.5);x.lineTo(74,-4);x.lineTo(50,3);x.lineTo(21,4.5);x.closePath();x.fill();
  x.fillStyle='#fff1e8';x.fillRect(21,.5,40,1.5);
  x.restore();
  if(fl&&kp>.05){var s1=-1.3+2.3*kp;x.lineCap='butt';x.strokeStyle='#fff1e8';x.lineWidth=5;x.beginPath();x.arc(11,3,60,Math.max(-1.3,s1-1.1),s1);x.stroke();x.strokeStyle='#29adff';x.lineWidth=3;x.beginPath();x.arc(11,3,53,Math.max(-1.3,s1-.9),s1);x.stroke()}}
 else if(k===8){
  var H8=function(q){return q<.6?-2+q/.6*.3:-1.7+(q-.6)/.4*2.9};
  x.save();
  if(fl){x.translate(11,3);x.rotate(H8(kp));x.translate(-11,-3)}
  x.fillStyle=Wd;x.fillRect(-4,1,54,4);
  x.fillStyle='#5f574f';x.fillRect(46,-9,20,22);
  x.fillStyle='#c2c3c7';x.fillRect(46,-9,20,4);x.fillRect(46,-9,3,22);
  x.fillStyle='#000';x.fillRect(45,0,22,3);
  x.fillStyle='#ffa300';x.fillRect(40,0,4,6);
  x.restore();
  if(fl&&kp>.62){x.lineCap='butt';x.strokeStyle='#fff1e8';x.lineWidth=5;x.beginPath();x.arc(11,3,56,H8(Math.max(.6,kp-.16)),H8(kp));x.stroke()}}
 else if(k===18){
  var T18=function(q){return q<.3?-q/.3*8:q<.6?-8+(q-.3)/.3*30:22-(q-.6)/.4*22};
  x.save();
  if(fl){x.translate(T18(kp),0)}
  x.fillStyle=Wd;x.fillRect(-6,1,72,3.5);x.fillStyle='#7e5030';x.fillRect(-6,1,72,1);
  x.fillStyle=D;x.fillRect(-9,0,4,5.5);
  x.fillStyle='#ff004d';x.fillRect(58,2.5,5,7);x.fillStyle='#7e2553';x.fillRect(58,7,5,2.5);
  x.fillStyle='#ffa300';x.fillRect(62,.5,3,6);
  x.fillStyle=K;x.beginPath();x.moveTo(65,-3);x.lineTo(90,2.5);x.lineTo(65,8);x.lineTo(68,2.5);x.closePath();x.fill();
  x.fillStyle='#fff1e8';x.beginPath();x.moveTo(67,0);x.lineTo(86,2.5);x.lineTo(67,3);x.closePath();x.fill();
  x.restore();
  if(fl&&kp>.3&&kp<.85){var tq=T18(kp);x.lineCap='butt';x.strokeStyle='#fff1e8';x.lineWidth=2;[-3,2.5,8].forEach(function(yy){x.beginPath();x.moveTo(30+tq,yy);x.lineTo(96+tq*.6,yy);x.stroke()});x.strokeStyle='#29adff';x.lineWidth=1.5;x.beginPath();x.moveTo(40+tq,2.5);x.lineTo(104+tq*.6,2.5);x.stroke()}}
 else if(k===19){
  x.save();
  if(fl){x.translate(11,3);x.rotate(-1.3+2.3*kp);x.translate(-11,-3)}
  x.fillStyle=Wd;x.fillRect(-6,1,62,3.5);x.fillStyle='#7e5030';x.fillRect(-6,1,62,1);
  x.fillStyle='#7e2553';x.fillRect(6,0,9,5.5);x.fillStyle=D;x.fillRect(-9,0,4,5.5);
  x.fillStyle=Wd;x.fillRect(26,4,3,10);
  x.fillStyle='#5f574f';x.fillRect(50,-2,8,7);
  x.fillStyle='#c2c3c7';x.beginPath();x.moveTo(52,0);x.quadraticCurveTo(64,-22,94,-6);x.quadraticCurveTo(68,-11,58,5);x.closePath();x.fill();
  x.strokeStyle='#fff1e8';x.lineWidth=1.5;x.lineCap='butt';x.beginPath();x.moveTo(54,-1);x.quadraticCurveTo(66,-19,92,-6.5);x.stroke();
  x.restore();
  if(fl&&kp>.05){var s9=-1.3+2.3*kp;x.lineCap='butt';x.strokeStyle='#fff1e8';x.lineWidth=5;x.beginPath();x.arc(11,3,64,Math.max(-1.3,s9-1.2),s9);x.stroke();x.strokeStyle='#b36bff';x.lineWidth=3;x.beginPath();x.arc(11,3,57,Math.max(-1.3,s9-1),s9);x.stroke()}}
 else if(k===20){
  var T20=function(q){return q<.3?-q/.3*5:q<.6?-5+(q-.3)/.3*26:21-(q-.6)/.4*21};
  x.save();
  if(fl){x.translate(T20(kp),0)}
  x.fillStyle='#c2003d';x.beginPath();x.arc(9,10,5,0,6.3);x.fill();x.fillStyle='#fff1e8';x.fillRect(4,8,5,5);
  x.fillStyle='#fff1e8';x.fillRect(6,-2,7,10);x.fillStyle='#c2c3c7';x.fillRect(6,1,7,1.5);x.fillRect(6,5,7,1.5);
  x.fillStyle='#ff004d';x.beginPath();x.arc(19,3,7,0,6.3);x.fill();x.fillStyle='#ff77a8';x.beginPath();x.arc(20,1,3.2,0,6.3);x.fill();
  x.fillStyle='#7e2553';x.fillRect(24,-1,1.5,8);x.fillRect(11,4,6,1.5);
  x.restore();
  if(fl&&kp>.3&&kp<.85){var tq=T20(kp);x.lineCap='butt';x.strokeStyle='#fff1e8';x.lineWidth=2;[-2,3,8].forEach(function(yy){x.beginPath();x.moveTo(6+tq,yy);x.lineTo(40+tq*.6,yy);x.stroke()})}}
 else if(k===29){
  x.fillStyle=D;x.fillRect(-10,-3,16,5);x.fillStyle='#1d2b53';x.fillRect(6,-6,20,7);x.fillStyle=K;x.fillRect(26,-5,22,3);x.fillStyle='#29adff';x.fillRect(10,-4,12,2);x.fillRect(14,-9,6,3);
  RM(1,16,4);x.fillStyle=D;x.fillRect(15,1,4,10);x.fillStyle='#29adff';x.fillRect(16,2,2,7);RM(0);
  x.fillStyle=D;x.fillRect(5,1,4,8);if(fl){x.fillStyle='#29adff';x.fillRect(48,-6,6,5)}}
 else if(k===28){
  x.fillStyle='#4f5d2f';x.fillRect(-10,-4,16,6);x.fillStyle='#2f3a1d';x.fillRect(-10,0,16,2);
  x.fillStyle=K;x.fillRect(6,-6,18,6);x.fillStyle=D;x.fillRect(6,-1,18,2);
  RM(1,16,2);x.fillStyle=D;x.fillRect(11,-2,12,11);x.fillStyle='#6d7d42';x.fillRect(12,-1,10,9);x.fillStyle='#ffec27';x.fillRect(14,1,2,5);x.fillRect(18,1,2,5);RM(0);
  x.fillStyle='#4f5d2f';x.fillRect(24,-6,22,6);x.fillStyle=D;x.fillRect(43,-7,4,8);
  x.fillStyle='#ffa300';x.fillRect(45,-9,2,2);
  x.fillStyle=D;x.fillRect(5,2,4,8);x.fillRect(29,0,3,6)}
 else if(k===27){
  x.fillStyle=D;x.fillRect(-6,-6,16,9);x.fillStyle='#fff1e8';x.fillRect(-4,-13,11,7);x.fillStyle=Wd;x.fillRect(8,1,5,9);
  x.fillStyle=K;x.fillRect(10,-5,20,5);x.fillStyle=D;x.fillRect(16,-3,10,1.5);
  x.fillStyle='#29adff';x.fillRect(29,-11,5,15);x.fillStyle='#000';x.fillRect(33,-9,2,11)}
 else if(k===26){
  x.fillStyle=Wd;x.fillRect(-8,-3,14,5);x.fillStyle=D;x.fillRect(-8,-3,14,1.5);
  x.fillStyle=K;x.fillRect(6,-6,22,8);x.fillStyle=D;x.fillRect(6,0,22,2);
  x.fillStyle=K;x.fillRect(28,-4,18,4);
  x.fillStyle='#29adff';x.fillRect(11,-4,10,3);x.fillStyle='#8fdcff';x.fillRect(13,-3.5,6,1.5);
  x.fillStyle='#29adff';x.beginPath();x.arc(47,-2,3.2,0,6.2832);x.fill();x.fillStyle='#fff1e8';x.beginPath();x.arc(47.5,-2.5,1.2,0,6.2832);x.fill();
  x.fillStyle=D;x.fillRect(0,2,3,7)}
 else if(k===25){
  x.fillStyle=Wd;x.fillRect(-10,-3,17,5);x.fillStyle='#7e5030';x.fillRect(-10,-3,17,1.5);
  x.fillStyle=K;x.fillRect(7,-6,16,7);x.fillStyle=D;x.fillRect(7,-1,16,2);
  x.fillStyle=K;x.fillRect(23,-5,24,3.5);x.fillStyle=D;x.fillRect(23,-2,24,1.2);
  x.fillStyle='#ff8a2a';x.fillRect(44,-6.5,3.5,6);
  x.fillStyle=Wd;x.fillRect(28,-1,10,4);
  x.fillStyle=D;x.fillRect(0,2,3,7);
  RM(1,15,8);x.fillStyle=D;x.beginPath();x.arc(15,8,6.5,0,6.2832);x.fill();x.fillStyle=K;x.beginPath();x.arc(15,8,4.5,0,6.2832);x.fill();x.fillStyle=D;x.fillRect(14,5,2,6);x.fillRect(12,7,6,2);RM(0)}
 else if(k===23){
  x.fillStyle=Wd;x.fillRect(-11,-3,18,6);x.fillStyle='#7e5030';x.fillRect(-11,-3,18,2);
  x.fillStyle=D;x.fillRect(5,-6,9,8);x.fillRect(6,-8,3,2);
  RM(1,14,2);x.fillStyle=K;x.fillRect(12,-6,35,3.5);x.fillRect(12,-2,35,3.5);x.fillStyle=D;x.fillRect(12,-2.6,35,1);
  x.fillStyle=K;x.fillRect(45,-7.5,3,11);
  x.fillStyle=Wd;x.fillRect(22,1.5,13,4);RM(0);x.fillStyle=D;x.fillRect(8,2,3,7)}
 else if(k===21){
  x.fillStyle='#4f5d2f';x.fillRect(-12,-6,52,9);x.fillStyle='#6d7d42';x.fillRect(-12,-6,52,2.5);x.fillStyle='#2f3a1d';x.fillRect(-12,1.5,52,1.5);
  x.fillStyle='#3a3a3a';x.fillRect(-17,-8,7,13);x.fillStyle='#1d1d1d';x.fillRect(-18,-5,2,7);
  x.fillStyle='#3a3a3a';x.fillRect(38,-9,6,15);x.fillStyle='#5f574f';x.fillRect(38,-9,6,2);
  RM(1);x.fillStyle='#ff004d';x.beginPath();x.moveTo(44,-5);x.lineTo(56,-1.5);x.lineTo(44,2);x.closePath();x.fill();x.fillStyle='#ffa300';x.fillRect(42,-4,3,5);RM(0);
  x.fillStyle=D;x.fillRect(6,3,4,11);x.fillRect(22,3,3,7);
  x.fillStyle='#c2c3c7';x.fillRect(12,-10,11,2);x.fillRect(14,-12,2,2);x.fillRect(20,-12,2,2)}
 else if(k===22){
  x.fillStyle='#b8400a';x.fillRect(-9,-8,36,13);x.fillStyle='#e8590c';x.fillRect(-9,-8,36,10);x.fillStyle='#ff8a2a';x.fillRect(-5,-7,5,8);
  x.fillStyle='#b8400a';x.fillRect(2,-8,1.5,13);x.fillRect(12,-8,1.5,13);x.fillRect(21,-8,1.5,13);
  x.fillStyle='#2b6a2f';x.fillRect(9,-14,4,7);x.fillStyle='#3f8f45';x.fillRect(11,-16,3,3);
  x.fillStyle='#3a1d0a';x.fillRect(27,-10,6,17);x.fillStyle='#1b0d05';x.fillRect(30,-7,3,11);x.fillStyle='#ffd23f';x.fillRect(28,-5,2,2);x.fillRect(28,0,2,2);
  x.fillStyle=D;x.fillRect(2,5,4,10);x.fillRect(16,5,3,7)}
 else if(k===24){
  x.fillStyle=D;x.fillRect(-7,-4,10,7);
  x.fillStyle='#e8ecf2';x.beginPath();x.arc(1,-2,6.5,0,6.2832);x.fill();x.fillStyle='#fff1e8';x.beginPath();x.arc(-1,-4,2.2,0,6.2832);x.fill();
  x.fillStyle=K;x.fillRect(2,-6,26,7);x.fillStyle='#fff1e8';x.fillRect(2,-6,26,1.5);x.fillStyle=D;x.fillRect(2,0,26,1.5);
  x.fillStyle='#ff004d';x.beginPath();x.moveTo(4,-6);x.lineTo(10,-14);x.lineTo(17,-6);x.closePath();x.fill();x.fillStyle='#ff77a8';x.fillRect(9,-10,2,3);
  x.fillStyle='#00e436';x.fillRect(13,-8,2.5,10);x.fillRect(18,-8,2.5,10);x.fillRect(23,-8,2.5,10);x.fillStyle='#7dff9c';x.fillRect(13,-8,2.5,2);x.fillRect(18,-8,2.5,2);x.fillRect(23,-8,2.5,2);
  x.fillStyle=D;x.fillRect(28,-4.5,12,3);
  x.fillStyle='#008751';x.beginPath();x.arc(42,-3,5,0,6.2832);x.fill();x.fillStyle='#00e436';x.beginPath();x.arc(42,-3,3.6,0,6.2832);x.fill();x.fillStyle='#fff1e8';x.fillRect(41,-4.5,2,2);
  x.fillStyle=Wd;x.fillRect(8,1,6,9);x.fillStyle=D;x.fillRect(15,1,4,2)}
 else if(k===12){
  x.fillStyle=D;x.fillRect(-8,-4,12,6);
  x.fillStyle=K;x.fillRect(2,-7,22,8);x.fillStyle=D;x.fillRect(2,-1,22,1.5);
  RM(1);x.fillStyle='#29adff';x.fillRect(6,-5,13,3);x.fillStyle='#fff1e8';x.fillRect(8,-4.5,5,1.2);RM(0);
  x.fillStyle=D;x.fillRect(24,-5,22,4);x.fillStyle=K;x.fillRect(24,-6,22,1.5);x.fillRect(32,-8,3,3);
  x.fillStyle='#ff004d';x.fillRect(44,-6,5,7);x.fillStyle='#ff77a8';x.fillRect(46,-4,3,3);
  x.fillStyle=Wd;x.fillRect(10,1,5,9);x.fillStyle=D;x.fillRect(28,0,3,6)}
 else if(k===13){
  x.fillStyle=Wd;x.fillRect(-10,-4,15,8);x.fillStyle='#7e5030';x.fillRect(-10,-4,15,2);
  x.fillStyle=D;x.fillRect(5,-6,22,6);x.fillStyle=K;x.fillRect(5,-7,22,1.5);
  RM(1,13,-7);x.fillStyle=K;x.fillRect(12,-12,2,5);x.fillRect(10,-13,6,2.5);RM(0);
  x.fillStyle=Wd;x.fillRect(27,-5,16,5);
  x.fillStyle=K;x.fillRect(27,-4,28,2.5);x.fillRect(50,-7,2,3);x.fillStyle=D;x.fillRect(21,-9,2,3);
  x.fillStyle=D;x.fillRect(10,0,3,7)}
 else if(k===11){
  x.fillStyle=D;x.fillRect(-4,-3,11,2.5);
  x.fillStyle=K;x.fillRect(6,-5,15,5);x.fillStyle=D;x.fillRect(8,-7,8,2);
  x.fillStyle=K;x.fillRect(21,-4,9,2.5);x.fillStyle='#ffa300';x.fillRect(29,-4.5,3,3.5);
  x.fillStyle=D;x.fillRect(11,0,4,8);x.fillRect(7,0,4,6)}
 else if(k===14){
  x.fillStyle=Wd;x.fillRect(-8,-4,14,5);
  x.fillStyle=D;x.fillRect(4,-6,18,8);
  RM(1);x.fillStyle='#ff004d';x.fillRect(8,3,16,9);x.fillStyle='#7e2553';x.fillRect(8,9,16,3);x.fillStyle='#fff1e8';x.fillRect(10,5,2,4);RM(0);
  x.fillStyle=K;x.fillRect(22,-5,22,3);x.fillStyle=D;x.fillRect(36,-7,3,7);
  x.fillStyle=K;x.fillRect(44,-6,5,5);x.fillStyle=D;x.fillRect(44,-6,5,1.5);
  x.fillStyle='#ffa300';x.fillRect(49,-5,3,3);x.fillStyle='#ffec27';x.fillRect(50,-4.5,2,1.5)}
 else if(k===15){
  x.fillStyle=Wd;x.fillRect(-8,-4,14,5);
  x.fillStyle=D;x.fillRect(4,-6,20,8);
  RM(1);x.fillStyle='#008751';x.fillRect(8,-12,14,7);x.fillStyle='#00e436';x.fillRect(10,-11,10,4);x.fillStyle='#fff1e8';x.fillRect(11,-11,3,1.5);RM(0);
  x.fillStyle=K;x.fillRect(24,-5,16,4);x.fillStyle=D;x.fillRect(36,-7,3,8);
  x.fillStyle=K;x.fillRect(40,-6,4,6);x.fillStyle='#00e436';x.fillRect(44,-4,2,2);
  x.fillStyle=Wd;x.fillRect(10,2,5,8)}
 else if(k===16){
  x.fillStyle=Wd;x.fillRect(-8,-4,14,5);
  x.fillStyle=D;x.fillRect(4,-6,20,8);
  RM(1);x.fillStyle='#ff004d';x.fillRect(8,-10,10,4);x.fillStyle='#fff1e8';x.fillRect(9,-9,3,1.5);RM(0);
  x.fillStyle=K;x.fillRect(24,-5,14,4);
  x.fillStyle='#ffa300';x.fillRect(38,-9,4,12);x.fillStyle='#ffec27';x.fillRect(42,-10,4,3);x.fillRect(42,-5,4,3);x.fillRect(42,0,4,3);
  x.fillStyle=Wd;x.fillRect(10,2,5,8)}
 else if(k===17){
  x.fillStyle=Wd;x.fillRect(-8,-4,14,5);
  x.fillStyle='#29adff';x.fillRect(4,-6,20,8);x.fillStyle='#1f8fd6';x.fillRect(4,0,20,2);
  RM(1);x.fillStyle='#c2e8ff';x.fillRect(8,-13,12,7);x.fillStyle='#fff1e8';x.fillRect(9,-12,4,4);x.fillRect(14,-11,4,4);x.fillRect(11,-9,3,2);RM(0);
  x.fillStyle='#fff1e8';x.fillRect(5,-8,5,2);x.fillRect(20,-8,4,2);
  x.fillStyle=K;x.fillRect(24,-6,16,6);x.fillStyle='#fff1e8';x.fillRect(24,-8,10,2);
  x.fillStyle='#29adff';x.fillRect(40,-10,6,14);x.fillStyle='#fff1e8';x.fillRect(40,-10,6,3);
  x.fillStyle=Wd;x.fillRect(10,2,5,8)}
 else{
  x.fillStyle=Wd;x.fillRect(-8,-4,16,5);x.fillStyle=K;x.fillRect(8,-5,14,6);x.fillRect(22,-4,27,3);x.fillRect(14,-10,16,4);x.fillRect(16,-7,2,2);x.fillRect(26,-7,2,2);x.fillStyle='#29adff';x.fillRect(29,-9.5,3,3);x.strokeStyle=K;x.lineWidth=4;x.beginPath();x.moveTo(40,-1);x.lineTo(37,7);x.moveTo(40,-1);x.lineTo(43,7);x.stroke()}
 if(RLM.on)relFx(k);
 if(fl&&(k<7||k>8)&&k!==27){var m=MZ[k];x.fillStyle=k===17?'#c2e8ff':k===12?'#ff004d':k===26?'#29adff':k===24?'#00ff9c':k===14?'#ff7a00':k===15?'#00e436':'#ffec27';x.beginPath();x.moveTo(m,-2);x.lineTo(m+6,-8);x.lineTo(m+7,-3);x.lineTo(m+14,-2);x.lineTo(m+7,0);x.lineTo(m+6,5);x.closePath();x.fill();x.fillStyle='#fff1e8';x.beginPath();x.arc(m+3,-2,3,0,6.3);x.fill()}
}
function tinkc(c){var n=parseInt(c.slice(1),16),l=.3*(n>>16&255)+.59*(n>>8&255)+.11*(n&255);return l<115?'#fff1e8':'#000'}
function tag(e,t,c){var w=t.length*10+10,ty=e.y-92-22;x.fillStyle='#000';x.fillRect(e.x-w/2-2,ty-15,w+4,17);x.fillStyle=c;x.fillRect(e.x-w/2,ty-13,w,13);x.fillStyle=tinkc(c);x.font="bold 10px 'Press Start 2P',monospace";x.textAlign='center';x.fillText(t,e.x,ty-3);x.fillStyle=c;x.beginPath();x.moveTo(e.x-5,ty+2);x.lineTo(e.x+5,ty+2);x.lineTo(e.x,ty+8);x.fill()}
function glowMan(f,c){if(f.hum&&countT>0&&Math.floor(performance.now()/200)%2)c='#fff1e8';var gl=f.nh>=10&&f.hp<100&&gmode==='duel';if(gl){x.shadowColor='#00e436';x.shadowBlur=6+3*Math.sin(performance.now()/150)}man(f,c);x.shadowBlur=0;x.shadowColor='transparent';if(f.cpu&&gmode==='duel'&&!f.suck)tag(f,f.hum?'P'+(f.id+1):'CPU'+f.id,f.col||c)}
// GHOST LOOK: the 16-colour crush() step snaps every blended pixel to the palette, so a flat 25% alpha makes the ghost vanish on many backgrounds.
// Instead the figure is drawn solid on an offscreen layer and only 1 pixel in 4 is kept (75% transparent, still readable on every background).
var GHL=null,GHM=null,GHX=null;
function ghostBegin(){var cw=x.canvas.width,ch=x.canvas.height;if(!GHL)GHL=document.createElement('canvas');if(GHL.width!==cw||GHL.height!==ch){GHL.width=cw;GHL.height=ch}
 var lc=GHL.getContext('2d');lc.setTransform(1,0,0,1,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';lc.clearRect(0,0,cw,ch);lc.setTransform(x.getTransform());GHX=x;x=lc;return lc}
function ghostEnd(lc){var m=GHX;GHX=null;x=m;lc.setTransform(1,0,0,1,0,0);
 if(!GHM){var t=document.createElement('canvas');t.width=2;t.height=2;t.getContext('2d').fillRect(0,0,1,1);GHM=lc.createPattern(t,'repeat')}
 lc.globalCompositeOperation='destination-in';lc.fillStyle=GHM;lc.fillRect(0,0,lc.canvas.width,lc.canvas.height);lc.globalCompositeOperation='source-over';
 m.save();m.setTransform(1,0,0,1,0,0);m.globalAlpha=1;m.drawImage(lc.canvas,0,0);m.restore()}
function man(e,col){if(e.vcT>0)return;if(e.schg)seekPips(e);if(!(e.ghT>0)||e.suck){man0(e,col,null);return}
 var gx=null;try{gx=ghostBegin()}catch(err){if(GHX){x=GHX;GHX=null}gx=null}
 try{man0(e,col,gx)}finally{if(gx&&GHX)ghostEnd(gx)}}
function man0(e,col,gx){if(e.suck){var sa=Math.max(0,(e.suckT||0)/.35-.4)/.6;if(sa<=0)return;x.globalAlpha=sa}else if(e.ghT>0){if(!gx)x.globalAlpha=.25}else if(e.dsh>0)x.globalAlpha=.45;else if(e.abI>0&&e.abI<=.3)x.globalAlpha=.7;
 x.save();x.translate(e.x,e.y);x.scale(CSC,CSC);x.translate(-e.x,-e.y);
 var sw=Math.sin(e.t)*10,fy=e.y,rt=(e.rvOn&&e.rvAt&&e.rvAt.dead&&!e.rvAt.gone&&e.rvAt.rvp>0&&!e.dead&&!(e.ghT>0))?e.rvAt:null,rd=1,ln=.2,rf=0;if(rt){var rdx=rt.x-e.x;rd=rdx<0?-1:rdx>0?1:(e.dir<0?-1:1);ln=Math.min(.55,.18+Math.abs(rdx)/80);rf=Math.min(1,rt.rvp/RV_NEED);x.save();x.translate(e.x,fy);x.transform(1,0,-rd*ln,.74,0,0);x.translate(-e.x,-fy);sw=7}
 var wth=0;if(!e.g&&!e.dead&&!rt&&!e.suck&&!e.gone){var _wp=e.wkT?1-(performance.now()-e.wkT)/320:0;if(_wp>0)wth=-(e.wks||1)*1.1*_wp;else{var _ws=wjSide(e);if(_ws&&e.vy>=0)wth=-_ws*.8}}
 if(wth){x.save();x.translate(e.x,fy-14);x.rotate(wth);x.translate(-e.x,-(fy-14))}
 x.strokeStyle=col;x.lineWidth=6;x.lineCap=gfxSm?'round':'square';
 x.beginPath();x.moveTo(e.x,fy-14);x.lineTo(e.x-(e.g?sw:6),fy);x.moveTo(e.x,fy-14);x.lineTo(e.x+(e.g?sw:6),fy);
 x.moveTo(e.x,fy-14);x.lineTo(e.x,fy-30);x.stroke();
 var bsk=e===P?bskSel:(e.bsk||0),skn=e===P?skinSel:(e.skn||0);if(bsk===1)pjBody(x,e,fy,sw);else if(bsk===2)armyBody(x,e,fy,sw);else if(bsk===3)overallBody(x,e,fy,sw);else if(bsk===4)cowBody(x,e,fy,sw);else if(bsk===5)fluffBody(x,e,fy,sw);else if(bsk===6)snowBody(x,e,fy,sw);else if(bsk===7)dinoBody(x,e,fy,sw);else if(bsk===8)voidBody(x,e,fy,sw);else if(bsk===9)rainbowBody(x,e,fy,sw);else if(bsk===10)angelBody(x,e,fy,sw);else if(bsk===11)goldBody(x,e,fy,sw);else if(bsk===12)diamondBody(x,e,fy,sw);else if(bsk===13)bronzeBody(x,e,fy,sw);else if(bsk===14)silverBody(x,e,fy,sw);else if(bsk===15)prideBody(x,e,fy,sw);
 var hx0=e.x,hy0=fy-37;if(rt){x.restore();hx0=e.x+rd*ln*37;hy0=fy-27.4}x.beginPath();x.arc(hx0,hy0,8,0,6.3);x.fillStyle=col;x.fill();if(skn)skinDraw(x,skn,hx0,hy0);if(wth)x.restore();
 var a=e.team?e.ang:(e.ang||0);if(!e.team&&Math.cos(a)*e.dir<0)a=e.dir>0?0:Math.PI;
 var sx=e.x,sy=fy-26,gk=(e.team&&!e.cpu)?wi:e.gk;if(wth){sx=e.x+12*Math.sin(wth);sy=fy-14-12*Math.cos(wth)}
 kp=e.mf>0?1-e.mf/(e.md||KD):0;var rlp=relProg(e,gk);if(rlp>=0)a=relAim(a,relW(rlp));if(!(e.ghT>0)&&!rt){x.save();x.translate(sx,sy);x.rotate(a);if(Math.cos(a)<0)x.scale(1,-1);if(rlp>=0)relSet(gk,rlp);gun(gk,col,e.mf>0&&rlp<0);RLM.on=0;x.restore()}
 if(rt){var shX=e.x+rd*ln*26,shY=fy-19.2,Tx=rt.x-rd*6,Ty=rt.y-9,ss=rf<.5?0:rf<.65?Math.pow((rf-.5)/.15,2):1,pp=rf<.65?0:(rf-.65)/.35,tpx=Tx-rd*3*(1-ss),tpy=Ty-17*(1-ss)+(rf<.5?Math.sin(rf*60)*1.2:0),ux=tpx-shX,uy=tpy-shY,ul=Math.hypot(ux,uy)||1;ux/=ul;uy/=ul;var hdX=tpx-ux*11,hdY=tpy-uy*11,hh=-22+16*pp;
  x.strokeStyle=col;x.lineWidth=4;x.lineCap=gfxSm?'round':'square';x.beginPath();x.moveTo(shX,shY);x.lineTo(hdX,hdY);x.stroke();
  x.save();x.translate(tpx,tpy);x.rotate(Math.atan2(uy,ux));x.translate(-4,0);
  x.fillStyle='#1d2b53';x.fillRect(-23,-4,18,8);x.fillStyle='#c2e8ff';x.fillRect(-22,-3,16,6);x.fillStyle='#00e436';x.fillRect(hh,-3,-6-hh,6);
  x.fillStyle='#83769c';x.fillRect(hh-8,-1,8,2);x.fillStyle='#ff004d';x.fillRect(hh-1,-3,2,6);x.fillRect(hh-11,-4,3,8);
  x.fillStyle='#83769c';x.fillRect(-7,-2,2,4);x.fillStyle='#fff1e8';x.fillRect(-6,-1,10,2);
  x.restore();x.fillStyle=col;x.fillRect(hdX-3,hdY-3,6,6)}
 x.restore();
 // hp bar
 if(gx&&GHX)ghostEnd(gx);else if(e.ghT>0)x.globalAlpha=1;var mx=e.mx||(e.team?100:60);x.fillStyle='#5f574f';x.fillRect(e.x-15,fy-81,30,6);x.fillStyle=col;x.fillRect(e.x-15,fy-81,30*Math.min(1,Math.max(0,e.hp)/mx),6);if(e.hp>100){x.fillStyle='#00e436';x.fillRect(e.x-15,fy-81,30*Math.min(1,(e.hp-100)/100),6)}x.globalAlpha=1;var tgn=netNm(e);if(tgn&&!e.suck){x.save();x.textAlign='center';x.font="bold 7px 'Press Start 2P',monospace";x.fillStyle='#000';x.fillText(tgn,e.x+1,fy-86);x.fillStyle='#fff1e8';x.fillText(tgn,e.x,fy-87);x.restore()}}
var PAL=[[0,0,0],[29,43,83],[126,37,83],[0,135,81],[171,82,54],[95,87,79],[194,195,199],[255,241,232],[255,0,77],[255,163,0],[255,236,39],[0,228,54],[41,173,255],[131,118,156],[255,119,168],[255,204,170]],qc={};
function crush(){if(gfxSm)return;
 var im=x.getImageData(0,0,cv.width,cv.height),d=im.data;
 for(var i=0;i<d.length;i+=4){
  if(d[i+3]<128){d[i+3]=0;continue}
  var key=(d[i]<<16)|(d[i+1]<<8)|d[i+2],c=qc[key];
  if(!c){var bi=0,bd=1e9;for(var j=0;j<16;j++){var dr=d[i]-PAL[j][0],dg=d[i+1]-PAL[j][1],db=d[i+2]-PAL[j][2],dd=dr*dr+dg*dg+db*db;if(dd<bd){bd=dd;bi=j}}c=qc[key]=PAL[bi]}
  d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}
 x.putImageData(im,0,0)}
var PIMG=new Image();PIMG.src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAD8AAAAQCAYAAAChpac8AAAA8ElEQVR4nOWXuw3CMBRFj6mZIBJiBKp02YE2Sp0RqBggFSOkjhiAEdJRZQEkFIkJ6E1BEkw+5AfEVm5h2Vd6Tz7XdmHBS5J5SYhsIo+31aQ7+bVcK0VldK2UBTMFRz35KTb1L9WB54MMPYfl4cr+vKkUBnZirH/Zngg9p1j7UQwZOMACEH4Uc9+tCeyk0tBUvw28vHi7AXnDXCb5rpW2gtcZRQBqQ7Wx7r4fxZ3Am0ypFpukPuDwfPNliazIKPUFh3p4MCyAIeDQDA+GBDAUHD7Dg+YBjAGHdnjQNICx4NANHjQL4BvgQwp0/QP0Bgd4ACTR6oizWfGfAAAAAElFTkSuQmCC';
function drawPlat(p){
 // 63px sprite: left cap = cols 0-10, grass/dirt repeats every 6px in cols 11-44, right cap = cols 45-62.
 // Wider platforms keep the caps and extend the repeating middle, so one platform looks like one platform.
 if(p.w<=63){x.drawImage(PIMG,p.x,p.y,63,16);return}
 var L=p.w-29,r=((L-4)%6+6)%6;L+=r>3?6-r:-r;
 var ox=p.x+Math.round((p.w-(L+29))/2);
 x.drawImage(PIMG,0,0,11,16,ox,p.y,11,16);
 for(var pos=0;pos<L;pos+=30){var cw=Math.min(30,L-pos);x.drawImage(PIMG,11,0,cw,16,ox+11+pos,p.y,cw,16)}
 x.drawImage(PIMG,45,0,18,16,ox+11+L,p.y,18,16)}
function draw(){$('bg').style.backgroundPositionX=stageOn?(-Math.round(cam.x*.18))+'px':(mapSel===2?(-Math.round(performance.now()/1000*70))+'px':(cam.x/WW*100)+'%');
 var shx=shake>0&&shakeOn?(Math.random()-.5)*shake*40:0,shy=shake>0&&shakeOn?(Math.random()-.5)*shake*40:0;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);x.setTransform(RS,0,0,RS,shx*RS*2,shy*RS*2);x.translate(W/2,H/2);x.scale(cam.z,cam.z);x.translate(-cam.x,-cam.y);
 
 if(rndView())rndDraw();else if(mapSel===2&&!stageOn)planeBack();else if(mapSel===3&&!stageOn)iceBack();else if(mapSel===4&&!stageOn)royalBack();else if(mapSel===5&&!stageOn)skyBack();else if(mapSel===6&&!stageOn)lavaBack();else if(mapSel===7&&!stageOn)craneBack();else if(mapSel===8&&!stageOn)hallBack();else if(mapSel===9&&!stageOn)sprawlBack();else if(mapSel===11&&!stageOn)boatBack();else if(mapSel===12&&!stageOn)shockBack();else if(stageOn&&stageLvl===5)rooftopBack();else if(rngMap())rangeBack();
 plats.forEach(function(p,i){if(rndView())return;if(stageOn){stagePlat(p,i);return}if(rngMap()){rangePlat(p,i);return}if(mapSel===2){planePlat(p,i);return}if(mapSel===3){icePlat(p,i);return}if(mapSel===4){royalPlat(p,i);return}if(mapSel===5){skyPlat(p,i);return}if(mapSel===6){lavaPlat(p,i);return}if(mapSel===7){cranePlat(p,i);return}if(mapSel===8){hallPlat(p,i);return}if(mapSel===9){sprawlPlat(p,i);return}if(mapSel===11){boatPlat(p,i);return}if(mapSel===12){shockPlat(p,i);return}if(mapSel===1){neonPlat(p,i);return}if(i&&PIMG.naturalWidth){x.imageSmoothingEnabled=gfxSm;drawPlat(p);return}x.fillStyle='#ab5236';x.fillRect(p.x,p.y,p.w,i?10:GH);x.fillStyle='#008751';x.fillRect(p.x,p.y,p.w,6);if(!i){x.fillStyle='#7e2553';for(var bx=p.x;bx<p.x+p.w;bx+=40)x.fillRect(bx+(bx/40%2?0:20),p.y+14,18,4)}});
 if(stageOn)stageDrawWorld();
 if(POOLS.length)poolDraw();
 if((MD.length||FXL.length)&&(gmode==='duel'||gmode==='endless'||(NET.on&&NET.role==='join')))duelMedDraw();
 if(bloodOn)stains.forEach(function(t){x.fillStyle=t.c;x.fillRect(t.x-t.w/2,t.y-t.h+2,t.w,t.h)});
 corpses.forEach(function(c){
  if(bloodOn&&(c.lay||c.cvt)&&c.pool>0){x.fillStyle='#7e2553';x.fillRect(c.x-c.pool/2-4,c.y-2,c.pool+8,5);x.fillStyle='#ff004d';x.fillRect(c.x-c.pool/2,c.y-3,c.pool,3)}
  x.save();x.translate(c.x,c.y);x.scale(CSC,CSC);x.translate(-c.x,-c.y);
  if(c.rg){rgDraw(c)}else{
  x.save();x.translate(c.x,c.lay?c.y-4:c.y-14);x.rotate(c.rot);x.translate(0,14);
  x.strokeStyle=c.col;x.lineWidth=6;x.lineCap=gfxSm?'round':'square';x.beginPath();
  x.moveTo(0,-14);x.lineTo(-6,0);x.moveTo(0,-14);x.lineTo(7,-2);x.moveTo(0,-14);x.lineTo(0,-30);
  x.moveTo(0,-28);x.lineTo(-9,-20);x.moveTo(0,-28);x.lineTo(9,-22);x.stroke();
  var cbs=c.bs!==undefined?c.bs:(c.o?(c.o===P?bskSel:(c.o.bsk||0)):0),csk=c.sk!==undefined?c.sk:(c.o?(c.o===P?skinSel:(c.o.skn||0)):0);if(cbs)outfitDraw(x,cbs,{x:0,g:0,dir:c.dr||(c.o&&c.o.dir)||1},0,0);
  x.beginPath();x.arc(0,-37,8,0,6.3);x.fillStyle=c.col;x.fill();if(csk)skinDraw(x,csk,0,-37);
  if(c.o&&c.o.dead&&!c.o.gone&&!c.o.fin&&mateAlive(c.o)){var wt=performance.now(),wb=Math.sin(wt/70)*.7;x.strokeStyle='#000';x.lineWidth=1.6;x.lineCap='round';x.lineJoin='round';x.beginPath();
   x.moveTo(-7,-42);x.lineTo(-3,-39.5);x.lineTo(-7,-37);x.moveTo(7,-42);x.lineTo(3,-39.5);x.lineTo(7,-37);
   x.moveTo(-5,-32+wb);x.lineTo(-2.5,-34.5-wb);x.lineTo(0,-32+wb);x.lineTo(2.5,-34.5-wb);x.lineTo(5,-32+wb);x.stroke();
   x.fillStyle='#29adff';var tf=(wt/260)%1;x.fillRect(-8,-36+tf*7,2,2);x.fillRect(6,-36+((tf+.5)%1)*7,2,2)}
  x.restore()}
  x.restore();
  if(c.lay&&c.o&&(c.o.fin||(c.o===P&&P.gone&&!P.stk&&!((gmode==='endless'&&anyAl())||(gmode==='duel'&&mateAlive(P)))))){x.font="bold 10px 'Press Start 2P',monospace";x.textAlign='center';x.fillStyle='#5f574f';x.fillText('DEAD',c.x,c.y-38*CSC)}});
 limbs.forEach(function(l){if(!l.c||corpses.indexOf(l.c)>=0)rgLimbDraw(l)});
 parts.forEach(function(p){x.fillStyle=p.c;x.fillRect(p.x,p.y,p.w||6,p.w||6)});
 RVFX.forEach(function(r){rvBeamDraw(x,r)});srChargeAll(x);srfxDraw(x);
 try{[P].concat(gmode==='duel'?foes:allies).forEach(function(e){if(!e||!e.dead||e.gone||!(e.rvp>0)||!e.rvBy||!e.rvBy.rvOn)return;var f=Math.min(1,e.rvp/RV_NEED),p=f<.65?0:(f-.65)/.35,rd=e.x>e.rvBy.x?1:-1;if(p>0){x.save();x.globalAlpha=.4*p;x.fillStyle='#7dff9c';x.beginPath();x.arc(e.x-rd*6,e.y-9,6+12*p,0,6.2832);x.fill();x.restore()}})}catch(er){}
 foes.forEach(function(f){if(f.dh)return;if(stageOn&&Math.abs(f.x-cam.x)>W/cam.z/2+150)return;if(f.dead){x.font="bold 10px 'Press Start 2P',monospace";x.textAlign='center';x.fillStyle=f.col;revDraw(f);return}glowMan(f,f.eb?'#ffa300':(f.col||'#ff004d'));if(stageOn)stageHat(f);if(f.eb)bossCrown(f)});allies.forEach(function(f){if(f.dh)return;if(!f.dead){glowMan(f,f.col);tag(f,f.hum?'P'+(f.id+1):'CPU'+f.id,f.col)}else{x.font="bold 10px 'Press Start 2P',monospace";x.textAlign='center';x.fillStyle=f.col;revDraw(f)}});if(P.dead&&((gmode==='endless'&&(anyAl()||srvHas(P)))||(gmode==='duel'&&(mateAlive(P)||srvHas(P))&&!(P.gone&&P.stk)))){x.font="bold 10px 'Press Start 2P',monospace";x.textAlign='center';x.fillStyle=fc(P);revDraw(P)}
if(!P.dead&&!P.dh){var gl=P.nh>=10&&P.hp<100;if(gl){x.shadowColor='#00e436';x.shadowBlur=6+3*Math.sin(performance.now()/150)}man(P,(!P.cpu&&countT>0&&Math.floor(performance.now()/200)%2)?'#fff1e8':fc(P));x.shadowBlur=0;x.shadowColor='transparent';var ty=P.suck?-9999:P.y-92;x.fillStyle='#000';x.fillRect(P.x-17,ty-15,34,17);x.fillStyle=fc(P);x.fillRect(P.x-15,ty-13,30,13);x.fillStyle=tinkc(fc(P));x.font="bold 10px 'Press Start 2P',monospace";x.textAlign='center';x.fillText(P.cpu?'AI':((NET.on&&NET.role==='join'?NET.me+1:1)+'P'),P.x,ty-3);x.fillStyle=fc(P);x.beginPath();x.moveTo(P.x-5,ty+2);x.lineTo(P.x+5,ty+2);x.lineTo(P.x,ty+8);x.fill()}
 foes.concat(allies).forEach(function(c){if(c&&!c.dead&&!c.gone&&c!==P&&(c.hum||(NET.on&&NET.role==='join'&&gmode==='duel'))&&c.rel>0){var rm=(RLT[c.gk]||1)*(upR(c,'ur')||1);x.fillStyle='#5f574f';x.fillRect(c.x-16,c.y-70,32,6);x.fillStyle='#fff1e8';x.fillRect(c.x-16,c.y-70,32*Math.max(0,Math.min(1,1-c.rel/rm)),6)}});
 try{foes.concat(allies).forEach(function(c){if(!c||c===P||c.dead||c.gone||c.dh||c.suck||!c.hum||c.net)return;var on=ammoPer[c.id];if(on===undefined)on=ammoOver;if(!on||WEAPONS[c.gk].melee||!(MAG[c.gk]<9999)||!(c.am>0))return;var cx=MAG[c.gk],cv=Math.max(0,c.am),cf=Math.max(0,Math.min(1,cv/cx)),cc=c.rel>0?'#5f574f':(cf<=.25?'#ff004d':(cf<=.5?'#ffa300':'#ffec27')),cy=c.y-80;x.fillStyle='#000';x.fillRect(c.x-18,cy-1,36,7);x.fillStyle='#5f574f';x.fillRect(c.x-16,cy,32,5);x.fillStyle=cc;if(cx<=30){var w2=32/cx;for(var i2=0;i2<cv;i2++)x.fillRect(Math.round(c.x-16+i2*w2),cy,Math.max(1,Math.ceil(w2)-(w2>=3?1:0)),5)}else x.fillRect(c.x-16,cy,32*cf,5)})}catch(er){}
 if(P.dead){}else if(WEAPONS[wi].melee&&(P.acT||0)>performance.now()){x.fillStyle='#5f574f';x.fillRect(P.x-16,P.y-70,32,6);x.fillStyle='#29adff';x.fillRect(P.x-16,P.y-70,32*(1-(P.acT-performance.now())/3000),6)}else if(reloading>0){x.fillStyle='#5f574f';x.fillRect(P.x-16,P.y-70,32,6);x.fillStyle='#fff1e8';x.fillRect(P.x-16,P.y-70,32*(1-reloading/relMax),6)}
 else if(ammo[wi]<=0){x.fillStyle=(uiPad?(gpKind()==='ps'?'#ff4fa3':'#29adff'):'#ffec27');x.font=(PK('reload').length>2?'bold 9px':'bold 18px')+" 'Press Start 2P',monospace";x.textAlign='center';x.strokeStyle='#000';x.lineWidth=4;x.lineJoin='round';x.strokeText(PK('reload'),P.x,P.y-64);x.fillText(PK('reload'),P.x,P.y-64)}
 try{if(ammoOver&&!P.dead&&!P.dh&&!P.suck&&!WEAPONS[wi].melee&&MAG[wi]<9999&&ammo[wi]>0){var amx=MAG[wi],amv=Math.max(0,ammo[wi]),amf=Math.max(0,Math.min(1,amv/amx)),amc=reloading>0?'#5f574f':(amf<=.25?'#ff004d':(amf<=.5?'#ffa300':'#ffec27')),amy=P.y-80;x.fillStyle='#000';x.fillRect(P.x-18,amy-1,36,7);x.fillStyle='#5f574f';x.fillRect(P.x-16,amy,32,5);if(amx<=30){var sw=32/amx;x.fillStyle=amc;for(var ai=0;ai<amv;ai++){x.fillRect(Math.round(P.x-16+ai*sw),amy,Math.max(1,Math.ceil(sw)-(sw>=3?1:0)),5)}}else{x.fillStyle=amc;x.fillRect(P.x-16,amy,32*amf,5)}}}catch(er){}
 foes.forEach(function(f){if(f.cpu&&!f.dead&&f.rel>0){x.fillStyle='#5f574f';x.fillRect(f.x-16,f.y-70,32,6);x.fillStyle='#fff1e8';x.fillRect(f.x-16,f.y-70,32*(1-f.rel/RLT[f.gk]),6)}});
 bul.forEach(function(b){if(b.jk!==undefined){drawJunk(b);return}if(b.rk){drawRocket(b);return}if(b.pk){drawPumpkin(b);return}if(b.gl){drawGrenade(b);return}if(b.ws===2){drawWind(b);return}if(b.sl)return;if(b.sp5){var sr=b.frag?2.5:5.5;x.fillStyle='#ff6a00';x.beginPath();x.arc(b.x,b.y,sr,0,6.2832);x.fill();x.fillStyle='#fff1e8';x.fillRect(Math.round(b.x-1),Math.round(b.y-1),2,2);return}if(b.sn){x.fillStyle='#c2e8ff';x.beginPath();x.arc(b.x,b.y,5,0,6.2832);x.fill();x.fillStyle='#fff1e8';x.beginPath();x.arc(b.x-1,b.y-1,3.6,0,6.2832);x.fill();return}if(b.ac){x.fillStyle='#008751';x.beginPath();x.arc(b.x,b.y,5,0,6.2832);x.fill();x.fillStyle='#00e436';x.beginPath();x.arc(b.x,b.y,3.5,0,6.2832);x.fill();x.fillStyle='#fff1e8';x.fillRect(Math.round(b.x-2),Math.round(b.y-2),2,2);return}if(b.fm){var ag=Math.max(0,Math.min(1,1-b.life/(b.l0||.42))),rz=Math.round(4+ag*12),fx0=Math.round(b.x-rz/2),fy0=Math.round(b.y-ag*18-rz/2);x.save();x.globalAlpha=ag>.75?Math.max(0,(1-ag)/.25):.95;x.fillStyle=ag<.18?'#fff1e8':ag<.4?'#ffec27':ag<.7?'#ffa300':'#ff004d';x.fillRect(fx0,fy0,rz,rz);if(ag<.7){x.fillStyle=ag<.4?'#fff1e8':'#ffec27';x.fillRect(fx0+Math.round(rz/4),fy0+Math.round(rz/4),Math.round(rz/2),Math.round(rz/2))}x.restore();return}if(b.sek){var sa=Math.atan2(b.vy,b.vx);x.save();x.translate(b.x,b.y);x.rotate(sa);x.fillStyle='rgba(41,173,255,.3)';x.fillRect(-24,-2.5,24,5);x.fillStyle='#8fdcff';x.fillRect(-12,-1.5,12,3);x.fillStyle='#29adff';x.beginPath();x.arc(0,0,4.5,0,6.2832);x.fill();x.fillStyle='#fff1e8';x.beginPath();x.arc(1,0,2,0,6.2832);x.fill();x.restore();return}if(b.rz){var rza=Math.atan2(b.vy,b.vx),rzc=Math.cos(rza),rzs=Math.sin(rza),rzr=7+Math.sin(performance.now()/55+b.x*.04)*1.5;x.save();x.lineCap='round';x.beginPath();x.moveTo(b.x-rzc*20,b.y-rzs*20);x.lineTo(b.x,b.y);x.strokeStyle='rgba(0,228,54,.45)';x.lineWidth=5;x.stroke();x.globalAlpha=.3;x.fillStyle='#00e436';x.beginPath();x.arc(b.x,b.y,rzr+4.5,0,6.2832);x.fill();x.globalAlpha=1;x.fillStyle='#008751';x.beginPath();x.arc(b.x,b.y,rzr,0,6.2832);x.fill();x.fillStyle='#7dff9c';x.beginPath();x.arc(b.x,b.y,rzr-2.2,0,6.2832);x.fill();x.fillStyle='#fff1e8';x.beginPath();x.arc(b.x,b.y,1.9,0,6.2832);x.fill();x.restore();return}if(b.ls){var la=Math.atan2(b.vy,b.vx),lc=Math.cos(la),ln=Math.sin(la);x.save();x.lineCap='round';x.beginPath();x.moveTo(b.x-lc*24,b.y-ln*24);x.lineTo(b.x,b.y);x.strokeStyle='#ff004d';x.lineWidth=5;x.stroke();x.strokeStyle='#fff1e8';x.lineWidth=2;x.stroke();x.restore();return}x.fillStyle=b.team?'#ffec27':'#ffa300';x.fillRect(b.x-3,b.y-3,6,6)});
 if(mapSel===5&&!stageOn)uniDraw();if(mapSel===6&&!stageOn)lavaFront();if(mapSel===11&&!stageOn)boatFront();if(mapSel===12&&!stageOn)shockFront();if(mapSel===7&&!stageOn)craneFront();
  heliDraw();chuteDraw();ablDraw();dmgDraw();
 var nowT=performance.now();hbx=hbx.filter(function(h){return h.t>nowT});
 if(showHb){
  x.lineWidth=2;x.lineCap='butt';
  // platform landing surfaces (entities land when within 6px of either end)
  x.strokeStyle='#29adff';x.beginPath();plats.forEach(function(p){x.moveTo(p.x-6,p.y);x.lineTo(p.x+p.w+6,p.y)});x.stroke();
  // fighter hurtboxes: every living fighter
  x.strokeStyle='#ffec27';
  [P].concat(foes,allies).forEach(function(e){if(e&&!e.dead&&e.hp>0)x.strokeRect(e.x-10,e.y-42,20,42)});
  // bullets: hit-tested as a single point
  x.strokeStyle='#fff1e8';x.beginPath();bul.forEach(function(b){if(b.sl&&!b.ws)return;x.moveTo(b.x-4,b.y);x.lineTo(b.x+4,b.y);x.moveTo(b.x,b.y-4);x.lineTo(b.x,b.y+4)});x.stroke();
  // melee slash rays
  x.strokeStyle='#ff004d';
  hbx.forEach(function(h){var r=h.r;x.beginPath();r.forEach(function(q){x.moveTo(q[0],q[1]);x.lineTo(q[2],q[3])});x.moveTo(r[0][2],r[0][3]);for(var i=1;i<r.length;i++)x.lineTo(r[i][2],r[i][3]);x.stroke();r.forEach(function(q){x.strokeRect(q[2]-3,q[3]-3,6,6)})})}
 // match-win spotlight: everything goes dark except a pool of light around the winner
 var spT=(rwin||killE);if(banner&&banner.indexOf('THE MATCH')>=0&&spT&&roundT>0&&!stageOn){var spA=Math.min(1,Math.max(0,(7-roundT)/.9)),spx=spT.x,spy=spT.y-24,spR=46+Math.sin(performance.now()/260)*3,spV=W/cam.z+60,spH=H/cam.z+60,spg;
  spg=x.createRadialGradient(spx,spy,spR*.55,spx,spy,spR*2.6);spg.addColorStop(0,'rgba(0,0,0,0)');spg.addColorStop(.45,'rgba(0,0,6,'+(.45*spA)+')');spg.addColorStop(1,'rgba(0,0,6,'+(.93*spA)+')');
  x.fillStyle=spg;x.fillRect(cam.x-spV/2,cam.y-spH/2,spV,spH);
  spg=x.createLinearGradient(0,cam.y-spH/2,0,spT.y);spg.addColorStop(0,'rgba(255,244,190,0)');spg.addColorStop(1,'rgba(255,244,190,'+(.2*spA)+')');
  x.fillStyle=spg;x.beginPath();x.moveTo(spx-16,cam.y-spH/2);x.lineTo(spx+16,cam.y-spH/2);x.lineTo(spx+spR*1.1,spT.y);x.lineTo(spx-spR*1.1,spT.y);x.closePath();x.fill();
  x.fillStyle='rgba(255,236,150,'+(.28*spA)+')';x.beginPath();x.ellipse(spx,spT.y+1,spR*1.05,6,0,0,7);x.fill()}
 x.setTransform(RS,0,0,RS,shx*RS*2,shy*RS*2);if(banner){x.textAlign='center';banner.split('\n').forEach(function(t,i){var yy=i?150+i*28:150;x.font=(i?"bold 14px":"bold 28px")+" 'Press Start 2P',monospace";x.fillStyle='#7e2553';x.fillText(t,W/2+3,yy+3);x.fillStyle=i?'#fff1e8':'#ffec27';x.fillText(t,W/2,yy)})}
 bossIntroDraw();if(cdText){x.textAlign='center';x.font="bold 56px 'Press Start 2P',monospace";x.fillStyle='#7e2553';x.fillText(cdText,W/2+4,244);x.fillStyle='#fff1e8';x.fillText(cdText,W/2,240)}
 govDraw(x);
 if(stageOn){stageBossBar();stageEdgeWarn()}else if(gmode==='endless')endBossBar();ctlHud();
 
 x.setTransform(1,0,0,1,0,0);crush()}
var gctx=$('gunc').getContext('2d'),hctx=$('headc').getContext('2d');
var HEAD=['....XXXX....','..XXXXXXXX..','.XXXXXXXXXX.','.XXXXXXXXXX.','XXXXXXXXXXXX','XXXXXXXXXXXX','XXXXXXXXXXXX','XXXXXXXXXXXX','.XXXXXXXXXX.','.XXXXXXXXXX.','..XXXXXXXX..','....XXXX....'];
function drawGunIcon(){var sv=x;x=gctx;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,72,30);x.translate(wi===7?3:wi===8?9:wi===18||wi===19?2:14,15);if(wi===7||wi===8)x.scale(.85,.85);else if(wi===18||wi===19)x.scale(.74,.74);gun(wi,'#fff1e8',false,true);x.setTransform(1,0,0,1,0,0);x=sv}
function drawHead(){var hpP=hudP();paintHead(hctx,hpP.hp,fc(hpP),crying(hpP),hpP===P?skinSel:(hpP.skn||0))}
function crying(e){return !!(e.dead&&!e.gone&&!e.fin&&mateAlive(e))}
function paintHead(hctx,h,col,cry,sk){
  // 48x48 canvas: the 12x12 face is drawn big in the lower part, leaving room above it for the hat
  var S=26/12,ox=11,oy=21;
  hctx.setTransform(1,0,0,1,0,0);hctx.clearRect(0,0,48,48);
  function R(i,j,w,hh){var x0=Math.round(ox+i*S),y0=Math.round(oy+j*S),x1=Math.round(ox+(i+w)*S),y1=Math.round(oy+(j+hh)*S);hctx.fillRect(x0,y0,x1-x0,y1-y0)}
  hctx.fillStyle=col;
  HEAD.forEach(function(r,y){for(var i=0;i<12;i++)if(r.charAt(i)==='X')R(i,y,1,1)});
  hctx.fillStyle='#000';
  if(cry){[[2,3],[3,4],[2,5],[9,3],[8,4],[9,5],[3,9],[4,8],[5,8],[6,8],[7,8],[8,9]].forEach(function(q){R(q[0],q[1],1,1)});var cn=parseInt(col.slice(1),16),cl=.3*(cn>>16&255)+.59*(cn>>8&255)+.11*(cn&255);hctx.fillStyle=cl>190?'#29adff':'#fff1e8';[[2,6],[2,7],[2,8],[9,6],[9,7],[9,8]].forEach(function(q){R(q[0],q[1],1,1)})}
  else if(h<=0){[[2,4],[4,4],[3,5],[2,6],[4,6],[7,4],[9,4],[8,5],[7,6],[9,6],[4,9],[5,9],[6,9],[7,9]].forEach(function(q){R(q[0],q[1],1,1)})}
  else{R(3,4,2,2);R(7,4,2,2);
   var m=h<30?[[4,9],[5,8],[6,8],[7,9]]:[[4,8],[5,9],[6,9],[7,8]];m.forEach(function(q){R(q[0],q[1],1,1)})}
  // the player's equipped hat, drawn by the same code as the in-game character (head radius 8 there)
  if(sk){hctx.save();hctx.translate(24,34);hctx.scale(26/16,26/16);skinDraw(hctx,sk,0,0);hctx.restore()}
  // downed (can still be revived): big red arrow pointing down beside the face
  if(cry){hctx.save();hctx.lineJoin='miter';hctx.lineWidth=2;hctx.strokeStyle='#000';hctx.fillStyle='#ff004d';hctx.beginPath();hctx.moveTo(39,10);hctx.lineTo(45,10);hctx.lineTo(45,30);hctx.lineTo(47,30);hctx.lineTo(42,46);hctx.lineTo(37,30);hctx.lineTo(39,30);hctx.closePath();hctx.stroke();hctx.fill();hctx.restore()}}
function setMode(m){if(run)return;gmode=m;stageOn=false;[].forEach.call(document.querySelectorAll('.md'),function(b){var on=b.dataset.m===m;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});np=m==='duel'?Math.max(2,npD):npE;[].forEach.call(document.querySelectorAll('.pc'),function(o){o.classList.toggle('hide',m==='duel'&&o.dataset.n==='1')});hbUi();ui()}
$('rvt').onclick=function(){if(run)return;revDuel=!revDuel;hbUi()};
[].forEach.call(document.querySelectorAll('.pc'),function(b){b.onclick=function(){if(run)return;np=+b.dataset.n;if(gmode==='duel')npD=np;else npE=np;hbUi();[].forEach.call(document.querySelectorAll('.pc'),function(o){o.classList.toggle('on',o===b)})}});
[].forEach.call(document.querySelectorAll('.md'),function(b){b.onclick=function(){setMode(b.dataset.m)}});
var cpuGuns=[];
function tshade(h,m,a){var n=parseInt(h.slice(1),16),r=n>>16&255,g=n>>8&255,b=n&255;if(m){r+=(255-r)*a;g+=(255-g)*a;b+=(255-b)*a}else{r*=1-a;g*=1-a;b*=1-a}return '#'+[r,g,b].map(function(v){v=Math.round(v);return (v<16?'0':'')+v.toString(16)}).join('')}
function tcol(i){var t=tms[i],r=0,n=0;for(var j=0;j<np;j++)if(tms[j]===t){if(j<i)r++;n++}if(n<2)return TC[t];var sh=SHD[Math.min(r,3)];return sh[1]?tshade(TC[t],sh[0],sh[1]):TC[t]}
function mkCpu(x,i,y){var cs=!hum[i],g=(hgun[i]>=0&&(owned[hgun[i]]||cs||(NET.on&&NET.role==='host'&&hum[i])))?hgun[i]:cpuGuns[i];if(g===undefined||(!owned[g]&&!cs)){g=cs?rndAny():rndOwned();cpuGuns[i]=g}var c=mk(x,y===undefined?GY:y,0);c.cpu=1;c.id=i;c.tm=tms[i];c.col=tcol(i);var ft=(NET.on&&NET.role==='host'&&hum[i]&&NET.G[i-1])?[NET.G[i-1].sk|0,NET.G[i-1].bs|0]:(i>0?fitFor(i):null);if(ft){c.skn=ft[0];c.bsk=ft[1]}c.hp=100;c.mx=100;c.gk=g;c.dir=-1;c.am=MAG[g];c.rel=0;c.cd=.7;c.jt=0;c.dd=0;c.sw=0;c.mv=1;c.aimT=0;c.pauseT=0;c.streak=0;c.burst=0;c.bt=0;c.hum=hum[i]?1:0;return c}
function spawnPts(n){var ix=plats.map(function(_,i){return i}),out=[],k;
 for(k=ix.length-1;k>0;k--){var j=Math.floor(Math.random()*(k+1)),t=ix[k];ix[k]=ix[j];ix[j]=t}
 for(k=0;k<n;k++){var pl=plats[ix[k]],m=Math.min(16,pl.w/2),px=pl.x+m+Math.random()*(pl.w-2*m);out.push({x:Math.round(px),y:pl.y})}
 return out}
var waveMap0=0,bossPend=false;
// Endless: after each cleared wave, load a different random map, move everyone to its spawn, and run a short countdown
function waveSwap(){var opts=[],i;for(i=0;i<MAPS.length;i++)if(i!==mapSel&&mapOk(i))opts.push(i);var ni=opts.length?opts[Math.floor(Math.random()*opts.length)]:mapSel;
 rollPlats();loadMap(ni);bul=[];parts=[];stains=[];MD=[];
 var fs=[P].concat(allies);fs.forEach(function(f,k){f.x=SX()+(k%2?-1:1)*60*Math.ceil(k/2);f.y=GY;f.vx=0;f.vy=0});
 corpses=corpses.filter(function(c){return c.o&&fs.indexOf(c.o)>=0});corpses.forEach(function(c){var ox_=c.x,oy_=c.y;c.x=c.o.x;c.y=GY;c.vx=0;c.vy=0;if(c.rg)rgShift(c,c.x-ox_,c.y-oy_)});
 camSnap();banner='WAVE '+wave+(bossPend?' - BOSS':'')+'\n'+MAPS[ni].n.toUpperCase();freeze=true;countT=3;cdN=0;cdText='3';if(NET.on&&NET.role==='host')netSendMap()}
function newRound(){slomoReset();ablClear(1);tlRem=tlOn()?duelTL:0;tlWarned=0;tlSD=0;var _w=$('tlw');if(_w)_w.classList.add('hide');tlUi();planeReset();FXL=[];POOLS=[];killE=null;RSLO=0;bul=[];freeze=false;roundT=0;banner='';rwin=null;
 // bodies stay between rounds (they vanish on their own after 45 seconds); they just let go of the old fighters
 corpses.forEach(function(c){c.o=null});if(stains.length>500)stains.splice(0,stains.length-500);
ammo=MAG.slice();reloading=0;
 // each fighter spawns on its own random platform (ground included), at a random spot on it
 var sp=spawnPts(np),i;
 P=hum[0]?mk(sp[0].x,sp[0].y,1):mkCpu(sp[0].x,0,sp[0].y);P.tm=tms[0];P.col=tcol(0);if(!hum[0]){P.gk=wi;P.am=MAG[wi]}foes=[];for(i=1;i<np;i++)foes.push(mkCpu(sp[i].x,i,sp[i].y));if(NET.on&&NET.role==='host'){NET.seq++;foes.forEach(function(f){if(f.hum&&NET.G[f.id-1]&&!NET.G[f.id-1].left)f.net=f.id})}
 [P].concat(foes).forEach(function(a,k){var nb=null,bd=1e9;sp.forEach(function(q,j){if(j!==k){var d=Math.abs(q.x-sp[k].x);if(d<bd){bd=d;nb=q}}});a.dir=nb&&nb.x<sp[k].x?-1:1});
 P.ang=P.dir>0?0:Math.PI;
 buildEh();camSnap();ui();
 banner=matchMsg()||(stkOn()?(DWV.active?'MATCH '+(DWV.n+1)+'\n':'')+duelStk+(duelStk===1?' STOCK':' STOCKS'):'ROUND '+rnd);if(banner.indexOf('MATCH POINT')===0||banner.indexOf('SUDDEN')===0)sfx('match');freeze=true;countT=3;cdN=0;cdText='3';dropInit()}
function matchMsg(){if(stkOn())return '';var T=duelFT,mp=[],i;for(i=0;i<np;i++)if(sc[i]>=T-1)mp.push(i);
 if(!mp.length)return '';
 if(mp.length===np)return 'SUDDEN DEATH\nNEXT KILL WINS';
 return 'MATCH POINT\n'+mp.map(function(i){return i?((np>2||hum[i])?nm2(i):'CPU'):p1n()}).join(' & ')}
function roundCheck(){var al=[P].concat(foes).filter(function(e){return (!e.dead&&e.hp>0)||(e.dead&&!e.gone&&srvHas(e))||(e.stk&&(e.rsT>0||e.rd))||(stkOn()&&e.stkDn&&e.dead&&!e.gone)});if(al.some(function(e){return e.tm!==al[0].tm}))return;roundFin(al[0])}
function roundFin(w){if(stkOn()){stkEnd(w||null);return}roundT=2;freeze=true;rwin=w||null;RSLO=0;
 if(!w)banner='DRAW';else{teamAdd(w.tm,1);var mem=tmCount(w.tm);banner=mem>1?TN[w.tm]+' TEAM WINS':(w===P?(p1n()==='YOU'?'YOU WIN':'PLAYER 1 WINS'):((np>2||w.hum)?nm(w)+' WINS':'ROUND LOST'));if(Math.max.apply(null,sc.slice(0,np))>=duelFT){banner=mwTitle()+'\nTHE MATCH!';roundT=7;mwNow=1;sfx('mwin')}else if(w.tm===P.tm)sfx('wave');if(!NET.on&&!stageOn){RSLO=1;freeze=false}}ui()}
function mwTitle(){var m=Math.max.apply(null,sc.slice(0,np)),i=sc.indexOf(m),wt=tms[i];return tmCount(wt)>1?TN[wt]+' TEAM WINS':(i?nm2(i)+' WINS':(p1n()==='YOU'?'YOU WIN':'PLAYER 1 WINS'))}
function nextRound(){var m=Math.max.apply(null,sc.slice(0,np));
 if(DWV.active&&(m>=duelFT||stkOn()))return dwvAfter();
 if(m>=duelFT||stkOn()){run=false;HELI=null;stopMusic();mpReset();try{if(music)music.currentTime=0}catch(e){}var i=sc.indexOf(m),wt=stkOn()?STK.wt:tms[i],wonG=0;if(!matchPaid){matchPaid=true;if(hum[0]){dailyAdd('match',1);if(tms[0]===wt)dailyAdd('win',1)}if(hum[0]&&tms[0]===wt){wonG=WIN_G;addGold(WIN_G)}}$('t').textContent=stkOn()?(STK.wt<0?'DRAW':STK.res+' THE MATCH!'):mwTitle()+' THE MATCH!';$('d').textContent='Final: '+sc.slice(0,np).map(function(v,j){return (j?nm2(j):'Player 1')+' '+v+(stkOn()?(v===1?' stock':' stocks'):'')+' ('+kl[j]+'K '+asl[j]+'A)'}).join('   ');showEarned(runGold,wonG);$('go').textContent='Play again';mmLobby();return false}
 rnd++;newRound();return true}
function cpuShot(c,w){if(c.ghT>0||c.vcT>0)return;if(w.vac){vacPull(c,.05);c.am=MAG[27];return}if(c.gk===26){var sn=Math.min(c.am,1+Math.floor(Math.random()*3));if(sn>0){c.sn=sn;c.si=0;c.sq=sn;c.sqt=0}return}if(w.melee){slash(c,c.ang,w);sfx(c.gk);return}c.am--;for(var i=0;i<w.pel;i++)shoot(c,c.ang+(Math.random()-.5)*w.spr,w.sp*(1-Math.random()*.1),w.dmg,w.life,w.pierce,i?0:w.kick);if(c.gk===21&&gmode==='endless'&&!c.team&&bul.length){var rb=bul[bul.length-1];if(rb&&rb.rk&&rb.o===c){rb.vx*=.55;rb.vy*=.55;rb.slow=1}}sfx(c.gk)}
function anyAl(){return allies.some(function(a){return !a.dead})}
function nearAl(f){var r=null,bd=1e9;(P.dead?[]:[P]).concat(allies).forEach(function(e){if(!e.dead&&e.hp>0){var d=Math.abs(e.x-f.x)+Math.abs(e.y-f.y)*.5;if(d<bd){bd=d;r=e}}});return r}
var RV_T=30,RV_NEED=3,RV_DECAY=1,RV_RNG=34,RV_DY=44,RV_HITD=2;
// ---- GIVE UP (every mode): while downed, hold reload (R / X / square) for GU_NEED seconds to give up. The red bar fills exactly like a revive bar. With a self revive, holding the button revives you instead.
var GU_NEED=1;
function guCan(e){return !!e&&e.dead&&!e.gone&&!e.out&&!e.fin&&!srvHas(e)}
function giveUp(e){e.gup=0;e.rvp=0;e.holdR=false;if(e.stkDn)stkFinal(e);else{e.gone=true;if(gmode==='endless'&&!stageOn)toast(nameOf(e)+' is dead');endCheck()}ui()}
function guTick(dt){if(TUT.on||(NET.on&&NET.role==='join'))return;
 var L=stageOn?[P].concat(allies):[P].concat(gmode==='duel'?foes:allies);
 L.forEach(function(e){if(!e)return;
  var hu=(e===P&&!e.cpu)||!!e.hum;
  if(!hu||!guCan(e)||freeze||(e===P&&ctlOn()&&CTL)){e.gup=0;return}
  var h=e===P?!!(keys.r||gpRel):!!humanIn(e).rl;
  if(h)e.gup=Math.min(GU_NEED,(e.gup||0)+dt);else e.gup=Math.max(0,(e.gup||0)-RV_DECAY*dt);
  if(e.gup>=GU_NEED)giveUp(e)})}
// ---- SELF REVIVE (secret): any fighter (players, allies, CPUs) can pick up the green drop crate: no toast, no HUD icon. The next time that fighter is downed, they hold R (CPUs just do it after a short delay) for RV_NEED seconds to get back up.
var SH_IMG='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 7 8" shape-rendering="crispEdges"><path fill="#29adff" d="M0 0h7v4h-1v2h-1v1h-1v1h-1v-1h-1v-1h-1v-2h-1z"/><path fill="#fff1e8" d="M1 1h2v3h-1v1h-1z"/></svg>'),RG_IMG='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 7 8" shape-rendering="crispEdges"><path fill="#ffa300" d="M3 0h1v2h1v1h1v3h-1v1h-1v1h-2v-1h-1v-1h-1v-3h1v-1h1z"/><path fill="#ffec27" d="M3 4h1v1h1v1h-1v1h-1v-1h-1v-1h1z"/></svg>'),AR_IMG='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 7 8" shape-rendering="crispEdges"><path fill="#c2c3c7" d="M0 0h7v4h-1v2h-1v1h-1v1h-1v-1h-1v-1h-1v-2h-1z"/><path fill="#83769c" d="M3 1h1v5h-1z"/><path fill="#fff1e8" d="M1 1h2v2h-2z"/></svg>'),SR_IMG='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 7 7" shape-rendering="crispEdges"><path fill="#00e436" d="M0 0h7v7h-7z"/><path fill="#fff1e8" d="M3 1h1v2h2v1h-2v2h-1v-2h-2v-1h2z"/></svg>');
// icons under the health bar: self revive, shield (seconds left) and rage (seconds left)
function fxIc(){var L=[];if($('fxrow'))L.push([P,$('fxrow')]);EH.forEach(function(e){if(e.fx)L.push([e.f,e.fx])});
 L.forEach(function(a){var f=a[0],el=a[1],sr=f.srv>0,sh=f.shT>0?Math.ceil(f.shT):0,rg=f.dbT>0?Math.ceil(f.dbT):0,ar=f.ar>0?Math.ceil(f.ar):0,lv=stkOn()?Math.max(0,sc[stkIx(f)]|0):(stageOn&&f.lives!=null?Math.max(0,f.lives|0):-1),k=(sr?'S':'')+'|'+sh+'|'+rg+'|'+ar+'|'+upKey(f)+'|'+lv;if(el._k===k)return;el._k=k;var h='';
  if(lv>=0)h+='<span class="fi lv" title="'+(stkOn()?'Stocks':'Lives')+' left"><b>x'+lv+'</b></span>';
  if(sr)h+='<span class="fi sr" title="Self revive: hold R when downed"><img alt="Self revive" src="'+SR_IMG+'"></span>';
  if(sh)h+='<span class="fi sh" title="Shield"><img alt="Shield" src="'+SH_IMG+'"><b>'+sh+'</b></span>';
  if(rg)h+='<span class="fi rg" title="Rage"><img alt="Rage" src="'+RG_IMG+'"><b>'+rg+'</b></span>';
  if(ar)h+='<span class="fi ar" style="border-color:#c2c3c7" title="Armor"><img alt="Armor" src="'+AR_IMG+'"><b>'+ar+'</b></span>';
  h+=upChips(f);el.innerHTML=h})}
function ablRvHas(e){try{return !!e&&ablActive()&&ab(e).pick[0]===24&&!ab(e).rvU}catch(er){return false}}
function srvHas(e){return !!e&&(e.srv>0||ablRvHas(e))&&!e.fell&&!stageOn&&(gmode==='duel'||gmode==='endless')}
function srvList(){return [P].concat(gmode==='duel'?foes:allies)}
function srvAny(){return srvList().some(function(e){return e&&e.dead&&!e.gone&&srvHas(e)})}
function endCheck(){if(gmode==='endless'&&P.dead&&!anyAl()&&!srvAny()&&!(deadT>0)){if(govWanted())govStart();else{deadT=1.4;stopMusic()}}}
function srvTick(dt){if(NET.on&&NET.role==='join')return;
 var own=gmode==='endless'&&(!allies.length||![P].concat(allies).some(function(a){return !a.dead}));
 srvList().forEach(function(e){if(!e)return;
  if(!e.dead||e.gone||freeze||!srvHas(e)){e.srp=0;e.srw=0;return}
  if(own&&!allies.length){e.dT=(e.dT||0)+dt;if(e.dT>=RV_T){e.gone=true;e.srp=0;kfBleed(e);endCheck();return}}
  var h;if(!(e.srv>0))h=false;else if(e===P&&!e.cpu)h=!!(keys.r||gpRel);else if(e.hum)h=!!humanIn(e).rl;else{e.srw=(e.srw||0)+dt;h=e.srw>1+((e.id||0)%3)*.4}
  if(h)e.srp=Math.min(RV_NEED,(e.srp||0)+dt);else e.srp=Math.max(0,(e.srp||0)-RV_DECAY*dt);
  if(e.srp>=RV_NEED){e.srv=0;e.srp=0;e.srw=0;if(killE===e)killE=null;SRSELF=e;try{reviveDo(e)}finally{SRSELF=null}}})}
// RV_HITD: damage that costs a downed player 1 second of their countdown. Damage to a reviver cancels their revive (progress on that body resets, R must be re-pressed).
// RV_T: seconds a downed teammate has. RV_NEED: seconds R must be held next to them. RV_DECAY: progress lost per second when nobody is reviving.
// ---- kill feed (top right): KILLER [gun] VICTIM [skull if headshot]
var HS_IMG='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 7 8" shape-rendering="crispEdges"><path fill="#fff1e8" d="M1 0h5v1h1v4h-1v1h-1v2h-3v-2h-1v-1h-1v-4h1z"/><path fill="#000" d="M1 2h2v2h-2zM4 2h2v2h-2zM3 4h1v1h-1z"/></svg>');try{killHud()}catch(e){}
var REV_IMG='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 7 7" shape-rendering="crispEdges"><path fill="#00e436" d="M2 0h3v2h2v3h-2v2h-3v-2h-2v-3h2z"/></svg>');
var DN_IMG='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="35 8 14 40"><path fill="#ff004d" stroke="#000" stroke-width="2" stroke-linejoin="miter" d="M39 10h6v20h2l-5 16-5-16h2z"/></svg>');
function kfName(e){if(e===P)return 'PLAYER 1';if(e.cpu&&e.id!==undefined)return e.hum?'PLAYER '+(e.id+1):'CPU '+e.id;return 'ENEMY'}
function kfShow(d){var f=$('kfeed');if(!f||!d)return;var r=document.createElement('div');r.className='kf'+(d.rv?' rv':'');
 function nm(t,c){var q=document.createElement('span');q.textContent=t;q.style.color=c||'#fff1e8';q.style.textShadow='1px 1px 0 #000';return q}
 if(d.bo){r.appendChild(nm(d.v,d.vc));r.appendChild(nm('BLED OUT','#ff004d'));if(d.k){r.appendChild(nm('KILL:','#83769c'));r.appendChild(nm(d.k,d.kc))}f.appendChild(r);while(f.children.length>5)f.removeChild(f.firstChild);setTimeout(function(){r.classList.add('out');setTimeout(function(){if(r.parentNode)r.parentNode.removeChild(r)},500)},5000);return}
 if(d.k&&(d.rv||!d.z)){r.appendChild(nm(d.k,d.kc));if(d.rv){var ri=document.createElement('img');ri.className='kh';ri.src=REV_IMG;r.appendChild(ri)}else if(typeof d.w==='number'&&d.w>=0&&d.w<WEAPONS.length){var g=document.createElement('img');g.src=mmGunImg(d.w);r.appendChild(g)}}
 r.appendChild(nm(d.v,d.vc));
 if(d.z){r.appendChild(nm(d.z==='FELL'||d.z==='SUCKED OUT'?d.z:'DIED TO '+d.z,'#c2c3c7'));if(d.k){r.appendChild(nm('KILL:','#83769c'));r.appendChild(nm(d.k,d.kc))}}
 else if(d.h){var h=document.createElement('img');h.className='kh';h.src=HS_IMG;r.appendChild(h)}
 else if(!d.k)r.appendChild(nm(d.f===2?'SUCKED OUT':d.f?'FELL':'DIED','#c2c3c7'));
 if(d.dn){var dn=document.createElement('img');dn.className='kh';dn.src=DN_IMG;r.appendChild(dn)}
 f.appendChild(r);while(f.children.length>5)f.removeChild(f.firstChild);
 setTimeout(function(){r.classList.add('out');setTimeout(function(){if(r.parentNode)r.parentNode.removeChild(r)},500)},5000)}
// HAZARD DEATHS: the kill feed names the hazard that killed you (dz, used once), but whoever damaged you in the last 5 seconds still gets the kill (lk is kept)
function hzDie(e,why){e.dz=why;if(!(e.lk&&e.lk!==e&&performance.now()-(e.lkT||0)<5000&&(gmode!=='duel'||e.lk.tm!==e.tm)))e.lk=null}
function kfAdd(v,dn){var k=v.lk,d={v:kfName(v),vc:v.col||'#fff1e8',f:v.fell===2?2:!!v.fell,dn:!!dn};if(v.dz){d.z=v.dz;v.dz=null}
 if(k&&k!==v){d.k=kfName(k);d.kc=k.col||'#fff1e8';d.w=v.lkW;d.h=!!v.lkH}
 kfShow(d);kfSend(d)}
function kfSend(d){if(NET.on&&NET.role==='host')NET.G.forEach(function(g){if(!g.left)try{g.c.send({t:'kf',d:d})}catch(e){}})}
function kfBleed(v){var k=v.lk,d={v:kfName(v),vc:v.col||'#fff1e8',bo:1};if(k&&k!==v){d.k=kfName(k);d.kc=k.col||'#fff1e8'}kfShow(d);kfSend(d)}
function kfRev(r,v){if(!r||r===v)return;var d={k:kfName(r),kc:r.col||'#fff1e8',v:kfName(v),vc:v.col||'#fff1e8',rv:1};kfShow(d);kfSend(d)}
function nameOf(e){return e===P?'PLAYER 1':(e.hum?'PLAYER '+(e.id+1):'CPU '+e.id)}
function revOn(){return gmode==='endless'||(gmode==='duel'&&revDuel)}
// teammates of e: endless = P + CPU allies, duel = anyone on the same team (tm)
function mates(e){if(gmode==='endless')return [P].concat(allies).filter(function(m){return m!==e});if(gmode==='duel'&&revDuel)return [P].concat(foes).filter(function(m){return m!==e&&m.tm===e.tm});return []}
function mateAlive(e){return mates(e).some(function(m){return !m.dead&&m.hp>0})}
function revFoes(c){if(gmode==='duel')return [P].concat(foes).filter(function(m){return m.tm!==c.tm&&!m.dead&&m.hp>0});return foes}
// taking damage no longer cancels a revive
function revCancel(e){e.hitT=performance.now()}
// true while this fighter is being attacked: hit recently, enemy shots heading its way, or a living enemy close by
function underFire(c){var n=performance.now();if(c.hitT&&n-c.hitT<1800)return true;var i,b,e,L=[P].concat(foes);
 for(i=0;i<bul.length;i++){b=bul[i];if(b.life>0&&b.o&&b.o!==c&&b.o.tm!==c.tm&&Math.abs(b.x-c.x)<260&&Math.abs(b.y-(c.y-20))<80&&(b.sl||(b.x-c.x)*b.vx<0))return true}
 for(i=0;i<L.length;i++){e=L[i];if(e!==c&&!e.dead&&e.hp>0&&e.tm!==c.tm&&Math.abs(e.x-c.x)<320&&Math.abs(e.y-c.y)<140)return true}
 return false}
// nearest downed (not yet gone) enemy that this CPU can shoot to run down its revive timer
function cpuFinish(c){if(gmode!=='duel'||!revOn())return null;var r=null,bd=1e9;[P].concat(foes).forEach(function(e){if(e!==c&&e.dead&&!e.gone&&e.tm!==c.tm){var d=Math.abs(e.x-c.x)+Math.abs(e.y-c.y)*.5;if(d<bd){bd=d;r=e}}});return r}
function revTgt(r){if(!revOn()||!r||r.dead||r.hp<=0||freeze)return null;var b=null,bd=1e9;mates(r).forEach(function(e){if(e.dead&&!e.gone){var dx=Math.abs(e.x-r.x),dy=Math.abs(e.y-r.y);if(dx<=RV_RNG&&dy<=RV_DY&&dx<bd){bd=dx;b=e}}});return b}
function rvBeamDraw(x,r){var k=Math.min(1,r.t/.9),al=1-k,h=125*Math.min(1,.25+k*3),pw=Math.max(4,20*(1-k*.7));x.save();x.globalAlpha=Math.max(0,al)*.6;x.fillStyle='#0b3d1e';x.fillRect(r.x-pw/2-3,r.y-h,pw+6,h);x.globalAlpha=Math.max(0,al)*.75;x.fillStyle='#7dff9c';x.fillRect(r.x-pw/2,r.y-h,pw,h);x.globalAlpha=Math.max(0,al)*.85;x.fillStyle='#fff1e8';x.fillRect(r.x-pw/5,r.y-h,pw*.4,h);x.globalAlpha=Math.max(0,al);x.lineWidth=8;x.strokeStyle='#0b3d1e';x.beginPath();x.ellipse(r.x,r.y-2,10+k*72,3+k*13,0,0,6.2832);x.stroke();x.lineWidth=4;x.strokeStyle='#7dff9c';x.beginPath();x.ellipse(r.x,r.y-2,10+k*72,3+k*13,0,0,6.2832);x.stroke();x.lineWidth=2;x.strokeStyle='#fff1e8';x.beginPath();x.ellipse(r.x,r.y-2,6+k*48,2+k*8,0,0,6.2832);x.stroke();x.restore()}
// ---- SELF REVIVE ANIMATIONS: pickup (green plus flies in), charging (hold R: orbiting plus signs + rising sparks + ring), revive burst (double shockwave, radiating plus signs, big plus and SELF REVIVE text). Used by the game and the Animation Tester.
var SRFX=[],SRSELF=null,SR_BT=1.2,SR_PT=.8;
function srfxStep(dt){SRFX.forEach(function(f){f.t+=dt});SRFX=SRFX.filter(function(f){return f.t<(f.k==='rev'?SR_BT:SR_PT)})}
function srfxDraw(x){SRFX.forEach(function(f){var fx=f.k==='pick'&&f.e?f.e.x:f.x,fy=f.k==='pick'&&f.e?f.e.y:f.y;if(f.k==='rev')srBurst(x,fx,fy,f.t);else srPick(x,fx,fy,f.t)})}
function srChargeAll(x){try{var tm=performance.now()/1000;[P].concat(gmode==='duel'?foes:allies).forEach(function(e){if(e&&e.dead&&!e.gone&&e.srp>0&&srvHas(e))srCharge(x,e.x,e.y,Math.min(1,e.srp/RV_NEED),tm,e===P?fc(P):e.col)})}catch(er){}}
function srPlus(x,cx,cy,s,c){cx=Math.round(cx);cy=Math.round(cy);x.fillStyle='#0b3d1e';x.fillRect(cx-s*1.5-1,cy-s/2-1,s*3+2,s+2);x.fillRect(cx-s/2-1,cy-s*1.5-1,s+2,s*3+2);x.fillStyle=c;x.fillRect(cx-s*1.5,cy-s/2,s*3,s);x.fillRect(cx-s/2,cy-s*1.5,s,s*3)}
function srRing(x,cx,cy,rx,ry,lw,c,al){if(al<=0)return;x.globalAlpha=al;x.lineWidth=lw+3;x.strokeStyle='#0b3d1e';x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,6.2832);x.stroke();x.lineWidth=lw;x.strokeStyle=c;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,6.2832);x.stroke()}
// cx,cy = the fighter's feet. p = hold progress 0..1, tm = time in seconds
function srCharge(x,cx,cy,p,tm,col){col=col||'#29adff';var by=cy-12,i;x.save();
 srRing(x,cx,cy-2,14+p*16+Math.sin(tm*9)*1.5*p,4+p*5,3,'#7dff9c',.3+.6*p);
 if(p>.5)srRing(x,cx,cy-2,8+p*10,3+p*3,1,'#fff1e8',(p-.5)*1.4);
 if(p>.7){x.globalAlpha=(p-.7)/.3*(.3+.1*Math.sin(tm*30));x.fillStyle='#7dff9c';x.beginPath();x.arc(cx,by,18+p*10,0,6.2832);x.fill()}
 for(i=0;i<8;i++){var ph=(tm*(.8+p*.9)+i/8)%1,px=cx+Math.sin(i*7.3)*(20-7*ph),py=cy-4-ph*(34+p*26);x.globalAlpha=(1-ph)*(.3+.7*p);x.fillStyle=i%2?'#7dff9c':'#fff1e8';x.fillRect(Math.round(px),Math.round(py),ph>.6?2:3,ph>.6?2:3)}
 var n=2+Math.floor(p*3);for(i=0;i<n;i++){var a=tm*3+i*6.2832/n,r=30-14*p;x.globalAlpha=.5+.5*p;srPlus(x,cx+Math.cos(a)*r,by+Math.sin(a)*r*.45,2,i%2?'#7dff9c':'#00e436')}
 if(p>.03){var sa=Math.min(1,p/.08),sx=cx,sy,pl=0,sh=0;
  if(p<.22){var u=p/.22;sy=cy-8-36*(1-(1-u)*(1-u))}
  else if(p<.78){sy=cy-44+Math.sin(tm*6)*1.5;sh=(p-.22)/.56}
  else{var u2=(p-.78)/.22;sy=cy-44+34*u2*u2;pl=u2>.7?(u2-.7)/.3:0;sh=1}
  sx+=Math.sin(tm*45)*1.3*sh;
  if(p>=.22&&p<.8){x.globalAlpha=.25+.35*sh;x.fillStyle='#7dff9c';x.beginPath();x.arc(sx,sy-14,10+8*sh+Math.sin(tm*12)*2,0,6.2832);x.fill()}
  x.globalAlpha=sa;x.strokeStyle='#000';x.lineWidth=7;x.lineCap='square';x.beginPath();x.moveTo(cx-10,cy-10);x.lineTo(sx,sy-15);x.stroke();x.strokeStyle=col;x.lineWidth=4;x.beginPath();x.moveTo(cx-10,cy-10);x.lineTo(sx,sy-15);x.stroke();
  srSyringe(x,sx,sy,0,pl,sa);
  x.globalAlpha=sa;x.fillStyle='#000';x.fillRect(Math.round(sx)-6,sy-20,12,7);x.fillStyle=col;x.fillRect(Math.round(sx)-5,sy-19,10,5)}
 x.restore()}
// syringe, needle tip at (tx,ty). pl = plunger pushed 0..1, rot = rotation, al = alpha
function srSyringe(x,tx,ty,rot,pl,al){x.save();x.globalAlpha=al;x.translate(Math.round(tx),Math.round(ty));x.rotate(rot);
 x.fillStyle='#c2c3c7';x.fillRect(-1,-9,2,9);
 x.fillStyle='#000';x.fillRect(-5,-24,10,16);x.fillStyle='#fff1e8';x.fillRect(-4,-23,8,14);
 var lh=Math.round(12*(1-pl));x.fillStyle='#00e436';x.fillRect(-3,-10-lh,6,lh);x.fillStyle='#7dff9c';x.fillRect(-3,-10-lh,2,lh);
 var pd=Math.round(pl*10);x.fillStyle='#000';x.fillRect(-7,-27,14,3);x.fillRect(-2,-37+pd,4,11);x.fillRect(-5,-40+pd,10,4);
 x.fillStyle='#c2c3c7';x.fillRect(-6,-26,12,1);x.fillRect(-1,-36+pd,2,10);x.fillStyle='#ff004d';x.fillRect(-4,-39+pd,8,2);
 x.restore()}
// t = seconds since the revive, 0..SR_BT. Fighter is standing up at the centre.
function srBurst(x,cx,cy,t){var k=Math.min(1,t/SR_BT),al=1-k,by=cy-22,i;x.save();
 if(t<.18){x.globalAlpha=(1-t/.18)*.75;x.fillStyle='#fff1e8';x.beginPath();x.arc(cx,by,14+t*160,0,6.2832);x.fill()}
 srRing(x,cx,cy-2,8+k*92,3+k*17,3,'#00e436',al);
 if(k>.12){var kk=(k-.12)/.88;srRing(x,cx,cy-2,6+kk*62,2+kk*11,1,'#fff1e8',1-kk)}
 if(t<.6){var q=t/.6;srSyringe(x,cx+q*46,cy-26-(90*q-150*q*q),q*9,1,1-q)}
 var e1=1-(1-k)*(1-k);for(i=0;i<8;i++){var a=i*Math.PI/4+.4,d=12+e1*64;x.globalAlpha=al;srPlus(x,cx+Math.cos(a)*d,by+Math.sin(a)*d*.8,k<.5?2:1,i%2?'#7dff9c':'#fff1e8')}
 var pop=k<.2?k/.2:1;x.globalAlpha=k>.6?(1-k)/.4:1;if(pop>0)srPlus(x,cx,cy-62-k*30,Math.max(1,Math.round(4*pop)),'#7dff9c');
 if(k>.08){x.globalAlpha=k>.55?(1-k)/.45:1;x.font="bold 8px 'Press Start 2P',monospace";x.textAlign='center';x.lineJoin='round';x.lineWidth=4;x.strokeStyle='#000';x.fillStyle='#7dff9c';var ty=cy-88-k*18;x.strokeText('SELF REVIVE',cx,ty);x.fillText('SELF REVIVE',cx,ty)}
 x.restore()}
// t = seconds since the pickup, 0..SR_PT
function srPick(x,cx,cy,t){var k=Math.min(1,t/SR_PT),by=cy-22,i;x.save();
 var r=44*(1-k)+6;x.globalAlpha=1-k*.6;srRing(x,cx,by,r,r*.8,2,'#7dff9c',1-k*.6);
 for(i=0;i<6;i++){var a=i*1.0472+k*2,d=34*(1-k)+4;x.globalAlpha=1-k;x.fillStyle=i%2?'#7dff9c':'#fff1e8';x.fillRect(Math.round(cx+Math.cos(a)*d),Math.round(by+Math.sin(a)*d*.8),3,3)}
 var sz=Math.max(2,Math.round(8*(1-k*.6))),iy=cy-78+k*52;x.globalAlpha=k>.75?(1-k)/.25:1;x.fillStyle='#000';x.fillRect(Math.round(cx-sz/2-1),Math.round(iy-sz/2-1),sz+2,sz+2);x.fillStyle='#00e436';x.fillRect(Math.round(cx-sz/2),Math.round(iy-sz/2),sz,sz);x.fillStyle='#fff1e8';var u=Math.max(1,Math.round(sz/7));x.fillRect(Math.round(cx-u/2),Math.round(iy-2*u),u,4*u);x.fillRect(Math.round(cx-2*u),Math.round(iy-u/2),4*u,u);
 x.restore()}
var RVFX=[];function reviveDo(e){if(e.rvBy===P)dailyAdd('rev',1);kfRev(e.rvBy,e);e.rvBy=null;e.dead=false;e.gone=false;e.hp=100;e.dT=0;e.rvp=0;e.stkDn=0;e.gup=0;e.nh=0;e.vx=0;e.vy=0;e.lt=0;e.pd=0;e.dsh=0;e.mf=0;e.burst=0;e.holdR=false;e.rvBk=0;e.rvBt=0;e.lk=null;e.asst=null;e.fell=0;e.dz=null;e.vn=0;e.gw=0;e.ar=0;e.ac=0;
 if(e===P&&!e.cpu){ammo=MAG.slice();reloading=0}else{e.am=MAG[e.gk];e.rel=0}
 corpses=corpses.filter(function(c){return c.o!==e});sfx('revive');RVFX.push({x:e.x,y:e.y,t:0});if(SRSELF===e)SRFX.push({k:'rev',x:e.x,y:e.y,t:0});for(var rq=0;rq<22;rq++)parts.push({x:e.x+(Math.random()-.5)*28,y:e.y-4-Math.random()*10,vx:(Math.random()-.5)*50,vy:-260-Math.random()*240,l:.5+Math.random()*.45,c:rq%3===0?'#fff1e8':rq%3===1?'#7dff9c':'#00e436',w:4,k:0,ns:1});splat(e,12);if(gmode!=='duel')toast(nameOf(e)+' is back!');ui()}
function waveRevive(){if(gmode!=='endless'||stageOn||deadT>0)return;[P].concat(allies).forEach(function(e){if(!e||!e.dead)return;if(e.gone){e.gw=(e.gw||0)+1;if(e.gw<5)return}for(var ci=0;ci<corpses.length;ci++)if(corpses[ci].o===e){e.x=corpses[ci].x;e.y=corpses[ci].y;break}e.rvBy=null;reviveDo(e)});ui()}
function reviveTick(dt){var all=[P].concat(gmode==='duel'?foes:allies),live=all.filter(function(e){return !e.dead});if(!live.length&&!stkOn())return;
 var held=[];all.forEach(function(r){r.rvOn=0});live.forEach(function(r){if(r.holdR){var t=revTgt(r);if(t){held.push(t);t.rvBy=r;r.rvOn=1;r.rvAt=t}}});
 all.forEach(function(e){if(!e.dead)return;
  // the body follows its corpse (it gets knocked back when they die), so revive range is measured from where the body lies
  for(var ci=0;ci<corpses.length;ci++)if(corpses[ci].o===e){e.x=corpses[ci].x;e.y=corpses[ci].y;break}
  if(e.gone)return;
  if(e.fell&&gmode==='duel'&&[P].concat(foes).some(function(m){return m!==e&&m.tm===e.tm})){e.gone=true;e.rvp=0;if(e.stkDn)stkFinal(e);ui();return}
  if(gmode==='duel'){if(!mateAlive(e)&&!srvHas(e)){e.gone=true;e.rvp=0;if(e.stkDn)stkFinal(e);ui();return}if(freeze)return}if(held.indexOf(e)<0)e.dT=(e.dT||0)+dt;
  if(held.indexOf(e)>=0)e.rvp=Math.min(RV_NEED,(e.rvp||0)+dt);else if(e.rvp>0)e.rvp=Math.max(0,e.rvp-RV_DECAY*dt);
  if(e.rvp>=RV_NEED){reviveDo(e);return}
  if(e.dT>=RV_T){e.gone=true;e.rvp=0;kfBleed(e);if(e.stkDn)stkFinal(e);if(gmode!=='duel')toast(nameOf(e)+' is dead');endCheck();ui()}});
 if(gmode==='endless')banner=''}
function supp(px,py){for(var i=0;i<plats.length;i++){var q=plats[i];if(Math.abs(q.y-py)<3&&px>=q.x-6&&px<=q.x+q.w+6)return true}return false}
function climbGoal(c,T){var S=null;for(var i=0;i<plats.length;i++){var q=plats[i];if(Math.abs(q.y-c.y)<3&&c.x>=q.x-6&&c.x<=q.x+q.w+6)S=q}
 var s0=S?S.x:0,s1=S?S.x+S.w:WW,best=null,bd=1e9;
 for(var k=1;k<plats.length;k++){var q=plats[k];if(q.y<c.y-8&&q.y>c.y-108){var gap=Math.max(0,q.x-s1,s0-(q.x+q.w));if(gap>85)continue;
  var tx=Math.max(q.x,Math.min(q.x+q.w,T.x)),d=Math.abs(tx-T.x)+Math.abs(q.y-T.y)*.5;if(d<bd){bd=d;best=q}}}
 if(!best)return null;c.rvQ=best;
 var lo=Math.max(s0,best.x+4),hi=Math.min(s1,best.x+best.w-4);
 if(lo<=hi)return Math.max(lo,Math.min(hi,c.x));
 return best.x>s1?s1-6:s0+6}
// CPU teammates: if a mate is down and this CPU is the closest living CPU and no foe is on top of it, go hold "R" on them.
function cpuRevive(c,dt){c.holdR=false;if(!revOn())return false;if(c.rvBk){c.rvBt-=dt;if(c.rvBt<=0)c.rvBk=0;else return false}
 var T=null,bd=1e9;mates(c).forEach(function(e){if(e.dead&&!e.gone){var d=Math.abs(e.x-c.x)+Math.abs(e.y-c.y)*.5;if(d<bd){bd=d;T=e}}});
 if(!T)return false;
 var ms=mates(c);for(var i=0;i<ms.length;i++){var o=ms[i];if(!o.dead&&o.cpu&&!o.hum&&Math.abs(o.x-T.x)+Math.abs(o.y-T.y)*.5<bd)return false}
 var tr=T.dT>RV_T-20?70:(T.rvp>0?110:170);
 var en=revFoes(c);for(var j=0;j<en.length;j++){var f=en[j];if(f.hp>0&&Math.abs(f.x-c.x)<tr&&Math.abs(f.y-c.y)<130)return false}
 var dx=T.x-c.x,dy=T.y-c.y,ad=Math.abs(dx);c.dir=dx>0?1:-1;c.burst=0;
 if(c.rel>0){c.rel-=dt;if(c.rel<=0){c.rel=0;c.am=MAG[c.gk]}}
 c.jt-=dt;
 if(ad<=RV_RNG-8&&Math.abs(dy)<=RV_DY){c.vx=0;c.holdR=true;c.ang=Math.atan2(.8,c.dir)}
 else{var gx=T.x,climb=false;if(dy<-105){if(c.g||c.rvGx===undefined)c.rvGx=climbGoal(c,T);if(c.rvGx!==null){climb=true;gx=(!c.g&&c.rvQ)?Math.max(c.rvQ.x+8,Math.min(c.rvQ.x+c.rvQ.w-8,c.x)):c.rvGx}}else c.rvGx=undefined;
  var mdx=gx-c.x,mv=Math.abs(mdx)>10?(mdx>0?1:-1):0;
  if(dy>90&&c.g&&ad<90){var pl=null;for(var k=1;k<plats.length;k++){var q=plats[k];if(Math.abs(q.y-c.y)<3&&c.x>=q.x&&c.x<=q.x+q.w)pl=q}if(pl)mv=(c.x-pl.x<pl.x+pl.w-c.x)?-1:1}
  c.vx=mv*230*SSC;
  if(c.g&&c.jt<=0){
   if(dy<-40&&(climb?Math.abs(c.x-gx)<20:ad<260)){c.vy=-640;c.jt=.55+Math.random()*.5}
   else if(mv&&Math.abs(dy)<60&&!supp(c.x+mv*30,c.y)){c.vy=-640;c.jt=.8}}}
 phys(c,dt);c.t+=Math.abs(c.vx)*dt*.06;return true}
function bkTxt(e){if(stkOn()&&e.stk&&!e.fin)return 'RESPAWNING...';if(gmode!=='endless'||stageOn||!e.gone||!e.dead)return 'DEAD';var n=Math.max(1,5-(e.gw||0));return 'BACK IN '+n+(n===1?' WAVE':' WAVES')}
function revDraw(e){x.font="bold 10px 'Press Start 2P',monospace";x.textAlign='center';
 if(e.gone){x.fillStyle='#5f574f';x.fillText(bkTxt(e),e.x,e.y-38);return}
 var gu=(e.gup||0)>0;x.fillStyle=e===P?fc(P):e.col;x.fillText(gu?'GIVING UP':'REVIVE '+Math.ceil(RV_T-(e.dT||0))+'s',e.x,e.y-38);
 var p=gu?e.gup/GU_NEED:Math.max(e.rvp||0,e.srp||0)/RV_NEED;x.fillStyle='#000';x.fillRect(e.x-19,e.y-34,38,10);x.fillStyle='#5f574f';x.fillRect(e.x-17,e.y-32,34,6);x.fillStyle=gu?'#ff004d':'#00e436';x.fillRect(e.x-17,e.y-32,34*p,6)}
function rvHud(el,e){var gu=!(e.gone||e.fin)&&(e.gup||0)>0,dn=e.gone||e.fin||(!mateAlive(e)&&!srvHas(e)),t=dn?(e.gone?bkTxt(e):(stkOn()&&!e.fin&&(sc[stkIx(e)]|0)>1?'RESPAWNING...':'DEAD')):(gu?'GIVING UP':'REVIVE '+Math.ceil(RV_T-(e.dT||0))+'s'),pc=gu?Math.round(e.gup/GU_NEED*100):Math.round(Math.max(e.rvp||0,e.srp||0)/RV_NEED*100),k=t+'|'+pc+(gu?'r':'g');if(el._k!==k){el._k=k;el.textContent=t;el.style.background=dn?'#000':'linear-gradient(90deg,'+(gu?'#a3002f':'#008751')+' '+pc+'%,#000 '+pc+'%)'}}
function cpuTarget(c){var r=null,bd=1e9;(P.dead?[]:[P]).concat(foes).forEach(function(e){if(e!==c&&e.hp>0&&e.tm!==c.tm&&!(stageOn&&(e.zz||Math.abs(e.x-c.x)>900))){var d=Math.abs(e.x-c.x)+Math.abs(e.y-c.y)*.5;if(d<bd){bd=d;r=e}}});return r}
// CPUs in duels sometimes go for landed crates: each CPU rolls once per crate (medkits are likelier when hurt), ignores ones too high to jump to, and keeps shooting while it walks over
function cpuDropGoal(c){if(!(gmode==='duel'?duelDrops:(gmode==='endless'&&!stageOn&&c.team===1))||!MD.length||c.hp<=0)return null;var best=null,bd=1e9;
 for(var i=0;i<MD.length;i++){var m=MD[i];if(m.got||!m.ld||m.k==='poison')continue;if(m.k==='med'&&c.hp>=200)continue;
  m.cw=m.cw||{};if(m.cw[c.id]===undefined)m.cw[c.id]=Math.random()<(m.k==='med'?(c.hp<60?.95:c.hp<100?.6:.25):.65);
  if(!m.cw[c.id]||m.ty<c.y-115)continue;
  var d=Math.abs(m.x-c.x)+Math.abs(m.ty-c.y)*1.5;if(d<bd&&d<1100){bd=d;best=m}}
 return best}
// after a wave, CPU teammates run to the upgrade crate it drops (they race you if you're alive: you keep it when you're closer)
function cpuUpGo(c,dt){if(gmode!=='endless'||stageOn||NET.on||c.hp<=0||!MD.length)return false;var m=null,bd=1e9;
 for(var i=0;i<MD.length;i++){var q=MD[i];if(q.got||!UPK[q.k])continue;var d=Math.abs(q.x-c.x)+Math.abs(q.ty-c.y)*1.5;if(d<bd){bd=d;m=q}}
 if(!m)return false;if(!P.dead&&Math.abs(m.x-P.x)+Math.abs(m.ty-P.y)*1.5<bd)return false;
 var T={x:m.x,y:m.ty},dx=T.x-c.x,dy=T.y-c.y,ad=Math.abs(dx),gx=T.x,climb=false;
 if(dy<-20){if(c.g||c.rvGx===undefined)c.rvGx=climbGoal(c,T);if(c.rvGx!==null){climb=true;gx=(!c.g&&c.rvQ)?Math.max(c.rvQ.x+8,Math.min(c.rvQ.x+c.rvQ.w-8,c.x)):c.rvGx}}else c.rvGx=undefined;
 var mdx=gx-c.x,mv=Math.abs(mdx)>10?(mdx>0?1:-1):0;
 if(dy>90&&c.g&&ad<90){var pl=null;for(var k=1;k<plats.length;k++){var q2=plats[k];if(Math.abs(q2.y-c.y)<3&&c.x>=q2.x&&c.x<=q2.x+q2.w)pl=q2}if(pl)mv=(c.x-pl.x<pl.x+pl.w-c.x)?-1:1}
 if(mapSel===1&&c.y>=GY-3){var pL=plats[0].x+plats[0].w,pR=1e9;for(var k2=1;k2<plats.length;k2++){var q3=plats[k2];if(q3.y===GY&&q3.x>=pL&&q3.x<pR)pR=q3.x}if(pR<1e9&&((mv>0&&c.x>pL-50&&c.x<pR)||(mv<0&&c.x<pR+50&&c.x>pL)))mv=0}
 c.vx=mv*230*SSC;if(mv)c.dir=mv;c.jt=(c.jt||0)-dt;
 if(c.g&&c.jt<=0){if(dy<-20&&(climb?Math.abs(c.x-gx)<20:ad<260)){c.vy=-640;c.jt=.55+Math.random()*.5}else if(mv&&Math.abs(dy)<60&&!supp(c.x+mv*30,c.y)){c.vy=-640;c.jt=.8}}
 phys(c,dt);c.t+=Math.abs(c.vx)*dt*.06;return true}
function cpuAI(c,dt){var T=cpuTarget(c),fin=0;if(!T||!underFire(c)){var DT=cpuFinish(c);if(DT){T=DT;fin=1}}if(!T){if(cpuUpGo(c,dt))return;if(stageOn&&c.team===1&&!P.dead){var fdx=P.x-c.x;if(Math.abs(fdx)>1100){c.x=P.x-Math.sign(P.dir||1)*70;c.y=P.y-4;c.vy=0}else if(Math.abs(fdx)>110){c.dir=fdx>0?1:-1;c.vx=c.dir*215;c.jt=(c.jt||0)-dt;if(c.g&&c.jt<=0&&(P.y<c.y-50||Math.random()<.01)){c.vy=-640;c.jt=.9}}else c.vx=0}else c.vx=0;phys(c,dt);return}var D=DIFF[dfs[c.id]];
 var w=WEAPONS[c.gk],dx=T.x-c.x,dy=T.y-c.y,ad=Math.abs(dx),rng=c.gk===26?420:c.gk===25?170:c.gk===24?280:c.gk===23?140:c.gk===22?260:c.gk===21?360:c.gk===20?42:c.gk===19?75:c.gk===18?70:c.gk===17?250:c.gk===16?300:c.gk===15?230:c.gk===14?105:[260,320,240,230,170,260,480,30,20,300,300,230,380,520][c.gk],maxR=c.gk===26?680:c.gk===25?260:c.gk===24?560:c.gk===23?230:c.gk===22?520:c.gk===21?640:c.gk===20?60:c.gk===19?100:c.gk===18?112:c.gk===17?480:c.gk===16?560:c.gk===15?420:c.gk===14?175:[520,640,480,440,260,520,900,82,70,600,560,520,760,900][c.gk];
 c.dir=dx>0?1:-1;
 if(c.rel>0){c.rel-=dt;if(c.rel<=0){c.rel=0;c.am=MAG[c.gk];sfx('cock')}}
 if(c.rel<=0&&(c.am<=0||(c.am<MAG[c.gk]*.25&&ad>rng+120))){c.rel=RLT[c.gk]*upR(c,'ur')*(c.gk===21&&gmode==='endless'&&!c.team?2:1);c.burst=0;sfx('reload')}
 c.sw-=dt;if(c.sw<=0){c.sw=.6+Math.random()*.9;c.mv=Math.random()<.5?-1:1}
 var gl=cpuDropGoal(c),mv=ad>rng+50?c.dir:(ad<rng-70?-c.dir:c.mv);
 if(c.x<50&&mv<0)mv=1;if(c.x>WW-50&&mv>0)mv=-1;
 if(dy>90&&c.g&&ad<90){var pl=null;for(var i=1;i<plats.length;i++){var q=plats[i];if(Math.abs(q.y-c.y)<3&&c.x>=q.x&&c.x<=q.x+q.w)pl=q}if(pl)mv=(c.x-pl.x<pl.x+pl.w-c.x)?-1:1}
 if(gl&&Math.abs(gl.x-c.x)>6&&(!underFire(c)||Math.abs(gl.x-c.x)<170))mv=gl.x>c.x?1:-1;
 c.vx=mv*230*SSC*D.spd;
 if(!c.dsh&&dfs[c.id]>=2&&!(c.dcd>0)){var vth=vacThreat(c);if(vth&&Math.random()<(dfs[c.id]>=4?14:dfs[c.id]>=3?8:5)*dt){dashGo(c,c.x>=vth.x?1:-1)}}
 if(!c.dsh){var dr0=Math.random();if(ad>rng+150&&dr0<.55*D.spd*dt)dashGo(c,c.dir);else if(!w.melee&&ad<rng-90&&c.x>110&&c.x<WW-110&&dr0<.45*dt)dashGo(c,-c.dir)}
 c.jt-=dt;c.dd-=dt;
 if(c.g&&c.jt<=0){if(dy<-60&&ad<260){c.vy=-640;c.jt=.55+Math.random()*.5}else if(Math.random()<.01){c.vy=-640;c.jt=1}}
 if(gl&&c.g&&c.jt<=0&&gl.ty<c.y-50&&Math.abs(gl.x-c.x)<240){c.vy=-640;c.jt=.5}
 if(c.g&&c.dd<=0&&Math.random()<D.dg){bul.forEach(function(b){if(b.o!==c&&Math.abs(b.y-(c.y-20))<28&&((b.vx>0&&b.x<c.x&&c.x-b.x<170)||(b.vx<0&&b.x>c.x&&b.x-c.x<170))){c.vy=-640;c.dd=.8}})}
 if(ad<maxR)c.aimT+=dt;else c.aimT=0;
 {var ax=T.x,ay=T.y;if(D.ld&&!fin){var tt=Math.hypot(dx,dy)/w.sp*D.ld;ax+=(T.vx||0)*tt;ay+=(T.g?0:(T.vy||0))*tt}c.ang=(fin?Math.atan2(T.y-8*CSC-(c.y-26*CSC),dx):Math.atan2(ay-c.y,ax-c.x))+(Math.random()-.5)*(c.gk===6||c.gk===13?.03:.07)*D.er+(c.gk===15?(dx>0?-1:1)*Math.min(.6,420*ad/(2*700*700)):c.gk===17?(dx>0?-1:1)*Math.min(.5,300*ad/(2*640*640)):c.gk===22?(dx>0?-1:1)*Math.min(.6,760*ad/(2*620*620)):0)}
 c.cd-=dt;if(c.pauseT>0)c.pauseT-=dt;if(c.gk===26)seekTick(c,0,dt);
 if(c.burst>0){c.bt-=dt;if(c.bt<=0){if(c.am>0&&c.rel<=0)cpuShot(c,w);c.burst--;c.bt=.065}}
 if(c.rel<=0&&c.cd<=0&&c.pauseT<=0&&ad<maxR&&c.aimT>D.at&&c.am>0){
  cpuShot(c,w);if(w.burst){c.burst=w.burst-1;c.bt=.065}
  c.cd=(w.cd+Math.random()*(c.gk===4||c.gk===6||c.gk===13||c.gk===0||c.gk===23?.35:.08))*D.cx*upR(c,'uf');
  c.streak++;if(w.cd<.2&&c.streak>5+Math.random()*7){c.streak=0;c.pauseT=(.25+Math.random()*.5)*D.ps}}
 if(w.melee&&ad>150&&ad<700&&Math.abs(dy)<70&&Math.random()<.015)airSlice(c);
 phys(c,dt);c.t+=Math.abs(c.vx)*dt*.06}
var paused=false,T0=$('t').textContent,D0=$('d').textContent;
var optFromPause=false,pSel=0,PB=['pres','popt','pctl','pmenu'];
function pauseSel(i){pSel=(i+PB.length)%PB.length;PB.forEach(function(id,k){$(id).classList.toggle('sel',k===pSel)});try{$(PB[pSel]).focus()}catch(e){}}
function pauseAct(){$(PB[pSel]).click()}
PB.forEach(function(id,k){$(id).onmouseenter=function(){if(paused)pauseSel(k)}});
function hidePause(){$('pause').classList.add('hide')}
function showPause(){if(!run||paused||mgWait)return;if(NET.on){toast('PRESS ESC TO LEAVE THE MATCH');return}paused=true;for(var k in keys)keys[k]=0;rk={};$('pause').classList.remove('hide');pmSync();pauseSel(0)}
function resumeGame(){if(!paused||govLeaving)return;paused=false;pmSync();hidePause();last=performance.now();try{if(AC&&AC.state==='suspended')AC.resume()}catch(e){}resumeMusic()}
// AUTO-PAUSE: leaving the tab/page drops the game into the paused + muffled state (not in online matches)
document.addEventListener('visibilitychange',function(){if(document.hidden){try{showPause()}catch(e){}}});
window.addEventListener('pagehide',function(){try{showPause()}catch(e){}});
var govLeaving=0,govTm=[],govOv=null;
function govLeave(){if(govLeaving)return;govLeaving=1;try{ac();if(AC&&AC.state==='suspended')AC.resume()}catch(e){}
 var d=goverBuf?goverBuf.duration:5.20;
 try{if(AC){var t=AC.currentTime;[s1Gain,s2Gain,nnGain,musGain,afGain,fsGain,rkGain,psGain,lfGain,atGain].forEach(function(g){if(g&&g.gain){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+1)}})}}catch(e){}
 hidePause();
 govTm.push(setTimeout(function(){stopMusic();
  var o=document.createElement('div');o.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:99999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;pointer-events:all';
  var h=document.createElement('div');h.textContent='GAME OVER';h.style.cssText="font:bold 44px 'Press Start 2P',monospace;color:#ff004d;text-shadow:4px 4px 0 #7e2553;white-space:nowrap;animation:govdrop .8s cubic-bezier(.3,.9,.4,1) both";
  if(!document.getElementById('govkf')){var st=document.createElement('style');st.id='govkf';st.textContent='@keyframes govdrop{0%{transform:translateY(-70vh)}55%{transform:translateY(0)}70%{transform:translateY(-9vh)}85%{transform:translateY(0)}92%{transform:translateY(-2.5vh)}100%{transform:translateY(0)}}';document.head.appendChild(st)}
  o.appendChild(h);document.body.appendChild(o);govOv=o},1000));
 govTm.push(setTimeout(function(){try{if(snd&&AC&&goverBuf){goverSrc=AC.createBufferSource();goverSrc.buffer=goverBuf;var g=AC.createGain();g.gain.value=.7;goverSrc.connect(g);g.connect(AC.destination);goverSrc.start()}}catch(e){}},1800));
 govTm.push(setTimeout(function(){toMenu2()},1800+d*1000+500))}
// LOCAL DUEL: ending the match from the pause menu runs the normal end-of-match flow, but the result is NO CONTEST (no winner, no win gold, no daily win/match credit)
function noContest(){govAbort();paused=false;hidePause();run=false;HELI=null;stopMusic();mpReset();try{if(music)music.currentTime=0}catch(e){}matchPaid=true;try{if(AC&&AC.state==='suspended')AC.resume()}catch(e){}
 $('t').textContent='NO CONTEST';$('d').textContent='Final: '+sc.slice(0,np).map(function(v,j){return (j?nm2(j):'Player 1')+' '+v+(stkOn()?(v===1?' stock':' stocks'):'')+' ('+kl[j]+'K '+asl[j]+'A)'}).join('   ');
 if(DWV.active){DWV.k+=(kl[0]|0);DWV.a+=(asl[0]|0);$('t').textContent='RUN ENDED';$('d').textContent=dwvSummary()}showEarned(runGold,0);$('go').textContent='Play again';menuMusicOn();mmLobby()}
function toMenu(){if(!paused||govLeaving)return;if(stageOn&&run){govLeave();return}if(run&&gmode==='duel'&&!NET.on&&!TUT.on){noContest();return}toMenu2()}
function toMenu2(){govAbort();paused=false;hidePause();run=false;if(DWV.active)dwvRestore();tutOff();stopMusic();try{if(AC&&AC.state==='suspended')AC.resume()}catch(e){}menuMusicOn();$('t').textContent=T0;$('d').textContent=D0;$('go').textContent='Start';mmShow('main');ui()}
// Options from the pause menu: opens the normal options screen over the paused game; BACK returns to the pause menu
function pauseOpts(){if(!paused||optFromPause||mmS!=='game')return;optFromPause=true;hidePause();mmSnd('ok');mmGo(function(){mmShow('opts')})}
$('pres').onclick=resumeGame;$('popt').onclick=pauseOpts;$('pctl').onclick=cvwShow;$('pmenu').onclick=toMenu;
addEventListener('keydown',function(e){if(paused&&run&&!optFromPause&&(e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();e.stopPropagation();if(!e.repeat)pauseSel(pSel+(e.key==='ArrowUp'?-1:1));return}if(e.key==='Enter'&&run&&!optFromPause){e.preventDefault();if(!e.repeat){if(paused)pauseAct();else showPause()}}},true);
layout();P=mk(WW/2,GY,1);foes=[];bul=[];parts=[];kills=0;kl=[0,0,0,0,0,0,0,0],asl=[0,0,0,0,0,0,0,0];wave=1;camSnap();ui();loadSet();

// ---- Controller support (Gamepad API) ----
// Aim modes (Y/Triangle toggles, same as the Z key; B/Circle dashes):
//  stick mode   : right stick aims AND sets facing; movement/D-pad buttons never turn you; D-pad/left-stick up-down don't aim
//  button mode  : right stick is ignored; D-pad or left stick up/down aims; moving turns you (like WASD)
var gpRel=false,gpOn=false,gpStickOn=false,gpStickAng=0,gpHeld={},gpEdge={},gpRunWas=false,gpMenuAt=0;
var GPK={a:1,d:1,w:1,j:1,up:1,down:1};
function gpSet(k,on){if(on){keys[k]=1;gpHeld[k]=1}else if(gpHeld[k]){keys[k]=0;gpHeld[k]=0}}
function gpPress(id,on){var was=gpEdge[id];gpEdge[id]=on;return on&&!was}
// ---- STICK CURSORS: in every menu the LEFT STICK of a controller moves a mouse-like cursor. A clicks whatever is under it, the right stick scrolls lists,
// and the D-pad (or any key / the real mouse) hides player 1's cursor again and goes back to normal navigation.
// Every player who has a controller assigned gets their OWN cursor (coloured like them, labelled P1, P2...). The MENU CURSORS option can limit it to player 1 only.
var VCKEY='stixelshot.menucursors',vcAll=true;
try{if(localStorage.getItem(VCKEY)==='0')vcAll=false}catch(e){}
function vcSave(){try{localStorage.setItem(VCKEY,vcAll?'1':'0')}catch(e){}if(!vcAll)for(var k in VCS)if(k!=='0')vcHide(VCS[k])}
var VCS={};
function vcGet(sl){return VCS[sl]||(VCS[sl]={on:false,x:0,y:0,t:0,hov:null,sup:0,el:null,s:sl})}
function vcEl(c){if(!c.el){var d=document.createElement('div');d.className='vcur';d.innerHTML='<svg viewBox="0 0 12 16" shape-rendering="crispEdges"><path d="M1 1 L1 13 L4 10 L6.4 15 L8.6 14 L6.2 9.2 L10.4 9.2 Z"/></svg><b></b>';document.body.appendChild(d);c.el=d}return c.el}
function vcCtx(){return (!run&&mmS!=='title'&&mmS!=='warn'&&mmS!=='wait'&&!mmLoading)||(run&&paused)}
function vcLeave(c){if(c.hov){try{c.hov.dispatchEvent(new MouseEvent('mouseleave',{bubbles:false,view:window}))}catch(e){}c.hov=null}}
function vcHide(c){if(!c.on)return;c.on=false;c.sup=0;vcEl(c).style.display='none';vcLeave(c)}
function vcTarget(c){var e=document.elementFromPoint(c.x,c.y);
 while(e&&e!==document.body&&e!==document.documentElement){if(e.onclick||e.tagName==='BUTTON'||e.tagName==='INPUT'||e.tagName==='SELECT'||e.tagName==='TEXTAREA'||e.tagName==='A')return e;e=e.parentElement}return null}
function vcFire(c,el,type,bub){try{el.dispatchEvent(new MouseEvent(type,{bubbles:bub,cancelable:true,clientX:c.x,clientY:c.y,view:window}))}catch(e){}}
function vcColor(c){var col='#fff1e8';if(vcAll){try{col=dwCol(c.s)||col}catch(e){}}return col}
function vcStep(c,lx,ly,ry,aDown,dp,ctx,first){var now=performance.now(),dt=Math.min(.05,Math.max(0,(now-(c.t||now))/1000)),mag=Math.hypot(lx,ly);c.t=now;
 if(!ctx||dp){vcHide(c);return}
 if(c.sup&&!aDown)c.sup=0;
 if(mag>.22){
  if(!c.on){var sel=first?document.querySelector('.sel'):null,r=sel&&sel.getBoundingClientRect&&sel.getBoundingClientRect();
   if(r&&r.width>0&&r.bottom>0&&r.top<innerHeight){c.x=r.left+r.width/2;c.y=r.top+r.height/2}else{c.x=innerWidth/2+c.s*26;c.y=innerHeight/2+c.s*18}
   c.on=true;vcEl(c).style.display='block'}
  var k=(mag-.22)/.78,sp=Math.min(innerWidth,1400)*1.05*k*k+90*k;
  c.x=Math.max(0,Math.min(innerWidth-2,c.x+lx/mag*sp*dt));c.y=Math.max(0,Math.min(innerHeight-2,c.y+ly/mag*sp*dt))}
 if(!c.on)return;
 var el=vcEl(c);el.style.setProperty('--vc',vcColor(c));el.lastChild.textContent=vcAll?'P'+(c.s+1):'';
 el.style.transform='translate('+Math.round(c.x)+'px,'+Math.round(c.y)+'px)';
 var t=vcTarget(c);el.classList.toggle('hot',!!t);
 if(t!==c.hov){vcLeave(c);c.hov=t;if(t){vcFire(c,t,'mouseover',true);vcFire(c,t,'mouseenter',false)}}
 if(Math.abs(ry)>.3){var e=document.elementFromPoint(c.x,c.y),cs;while(e&&e!==document.documentElement){cs=getComputedStyle(e);if((cs.overflowY==='auto'||cs.overflowY==='scroll')&&e.scrollHeight>e.clientHeight+2){e.scrollTop+=ry*720*dt;break}e=e.parentElement}}
 if(!c.sup&&gpPress('vca'+c.s,aDown)){if(t){vcFire(c,t,'mousedown',true);vcFire(c,t,'mouseup',true);if(t.focus&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))try{t.focus()}catch(e){}vcFire(c,t,'click',true);c.sup=1}}
 else if(c.sup)gpPress('vca'+c.s,aDown)}
// the cursors of every other player (player 1's is driven from gpPoll because it also drives the normal menu navigation)
function vcOthers(){var want=vcAll&&!run&&vcCtx()&&!(typeof VT!=='undefined'&&VT.on),seen={};
 if(want)padList().forEach(function(g){var sl=padMap[g.index];if(sl===undefined||sl===0||padAsk===g.index)return;seen[sl]=1;
  var A=function(n){return g.axes[n]||0},Bt=function(n){var b=g.buttons[n];return !!b&&(b.pressed||b.value>.5)};
  vcStep(vcGet(sl),A(0),A(1),A(3),Bt(0),Bt(12)||Bt(13)||Bt(14)||Bt(15),true,false)});
 for(var k in VCS)if(k!=='0'&&!seen[k])vcHide(VCS[k])}
addEventListener('mousemove',function(e){if(e.isTrusted)vcHide(vcGet(0))},true);
addEventListener('keydown',function(e){if(e.isTrusted)vcHide(vcGet(0))},true);
function gpPoll(){gpRel=false;vcOthers();
 var pads=navigator.getGamepads?navigator.getGamepads():[],g=null,i;
 g=p1Pad();
 if(run!==gpRunWas){gpRunWas=run;if(!run)gpMenuAt=performance.now()+600}
 if(!g){gpStickOn=false;for(var k in GPK)gpSet(k,false);vcHide(vcGet(0));return}
 var B=function(n){var b=g.buttons[n];return !!b&&(b.pressed||b.value>.5)},A=function(n){return g.axes[n]||0};
 var lx=A(0),ly=A(1),rx=A(2),ry=A(3),stk=Math.hypot(rx,ry);
 if(CVW_ON||CVW_HOLD){var anyB=false,bi;for(bi=0;bi<g.buttons.length;bi++)if(B(bi))anyB=true;if(!anyB)CVW_REL=true;if(CVW_ON&&CVW_REL&&(B(0)||B(1)||B(9)))cvwHide();if(anyB){for(var e1 in gpEdge)gpEdge[e1]=true}else if(!CVW_ON){for(var e2 in gpEdge)gpEdge[e2]=false;CVW_HOLD=false}return}
 var vctx=vcCtx(),L=B(14)||(lx<-.4&&!vctx),R=B(15)||(lx>.4&&!vctx),U=B(12)||(ly<-.6&&!vctx),D=B(13)||(ly>.6&&!vctx);
 var any=L||R||U||D||B(0)||B(1)||B(2)||B(3)||B(4)||B(5)||B(6)||B(7)||B(9)||stk>.35||Math.hypot(lx,ly)>.4;
 if(any){gpOn=true;setUiPad(true)}
 var vc0=vcGet(0);vcStep(vc0,lx,ly,ry,B(0),B(12)||B(13)||B(14)||B(15),vctx,true);if(vctx&&vc0.sup){var Braw=B;B=function(n){return n===0?false:Braw(n)}}
 if(gpPress('tri',B(3))){if(aimKeys){aimKeys=false;aimReset=false}else if(!aimReset)aimReset=true;else{aimKeys=true;aimReset=false}toast(aimKeys?'Aim: buttons (D-pad)':aimReset?'Aim: cursor / right stick (aim reset)':'Aim: cursor / right stick')}
 if(gpPress('cir',B(1))&&run)dashP();
 if(!run){
  gpStickOn=false;for(var k2 in GPK)gpSet(k2,false);
  var nowT=performance.now();
  if(mmS!=='lobby'){mmPad(L,R,U,D,B,any,nowT);return}
  if(gpPress('ml',L))setMode('endless');
  if(gpPress('mr',R))setMode('duel');
  if(gpPress('lb',B(4)))pick(nextOwned(-1));
  if(gpPress('rb',B(5)))pick(nextOwned(1));
  if(gmode==='duel'){
   var pcb=[].slice.call(document.querySelectorAll('.pc')),ci=0;pcb.forEach(function(b,j){if(b.classList.contains('on'))ci=j});
   if(gpPress('mu',U)&&ci>0)pcb[ci-1].click();
   if(gpPress('md',D)&&ci<pcb.length-1)pcb[ci+1].click();
  }
  if(gpPress('go',B(0)||B(9))&&nowT>=gpMenuAt)start();
  if(gpPress('lbk',B(1))&&nowT>=gpMenuAt)mmShow('main');
  return}
 // in-game
 if(paused){gpStickOn=false;for(var k3 in GPK)gpSet(k3,false);if(optFromPause){mmPad(L,R,U,D,B,any,performance.now());return}
  if(gpPress('pu',U))pauseSel(pSel-1);if(gpPress('pd',D))pauseSel(pSel+1);
  if(gpPress('pa',B(0)))pauseAct();
  if(gpPress('pb',B(1))||gpPress('pst',B(9)))resumeGame();
  return}
 if(gpPress('pst',B(9))){showPause()}
 gpSet('a',L);gpSet('d',R);
 gpSet('w',B(0)||(!aimKeys&&B(4)));
 gpSet('j',B(7)||(g.buttons[7]&&g.buttons[7].value>.3));
 if(aimKeys){ // button mode: right stick disabled, up/down buttons aim
  gpStickOn=false;gpSet('up',U);gpSet('down',D)}
 else{ // stick mode: only the right stick aims/turns
  gpStickOn=stk>.35;if(gpStickOn)gpStickAng=Math.atan2(ry,rx);gpSet('up',false);gpSet('down',false)}
 gpRel=B(2);if(gpPress('rl',B(2)))doReload();if(gpPress('ctlx',B(8))&&ctlOn()&&CTL){CTL=null;toast('CPU RELEASED')}
 if(gpPress('dash2',B(6))&&run)dashP();
}
// ---- CONTROLLER RUMBLE: vibrates the pad of every human player (Gamepad vibrationActuator - Chrome / Edge). Fire, melee, dash, reload, getting hurt (burns, poison, explosions too), dying, reviving and big blasts (screen shake). Toggle: OPTIONS > CONTROLLER RUMBLE.
var RUMKEY='stixelshot.rumble',rumOn=true,rumEnd={},rumPow={},rumLive=false,rumShk=0,rumRl=0,rumW=typeof WeakMap!=='undefined'?new WeakMap():null,rumST=typeof WeakMap!=='undefined'?new WeakMap():null;
try{if(localStorage.getItem(RUMKEY)==='0')rumOn=false}catch(e){}
function rumStop(){rumLive=false;rumEnd={};rumPow={};try{padList().forEach(function(g){var a=g.vibrationActuator;if(a&&a.reset)a.reset()})}catch(e){}}
function rumSave(){try{localStorage.setItem(RUMKEY,rumOn?'1':'0')}catch(e){}if(!rumOn)rumStop()}
function rumRaw(g,weak,strong,ms){try{var a=g.vibrationActuator;weak=Math.max(0,Math.min(1,weak));strong=Math.max(0,Math.min(1,strong));
 if(a&&a.playEffect){var pr=a.playEffect('dual-rumble',{startDelay:0,duration:ms,weakMagnitude:weak,strongMagnitude:strong});if(pr&&pr.catch)pr.catch(function(){})}
 else if(g.hapticActuators&&g.hapticActuators[0]&&g.hapticActuators[0].pulse)g.hapticActuators[0].pulse(Math.max(weak,strong),ms)}catch(e){}}
function rumTest(){var g=p1Pad();if(g)rumRaw(g,.5,.6,220)}
function rumHuman(e){return !!e&&!e.net&&!e.cpu&&(e===P||!!e.hum)}
function rumble(e,weak,strong,ms){
 if(!rumOn||!run||paused||!rumHuman(e))return;
 var g=padFor({id:e===P?0:(e.id|0)});if(!g)return;
 var now=performance.now(),k=g.index,pw=Math.max(weak,strong);
 if(rumEnd[k]>now&&rumPow[k]>pw+.2)return; // a weak tick never cuts off a strong rumble that is still playing
 rumEnd[k]=now+ms;rumPow[k]=pw;rumLive=true;rumRaw(g,weak,strong,ms)}
function rumShot(e,kick){if(!rumOn||!rumST||!rumHuman(e))return;var n=performance.now(),l=rumST.get(e);if(l!==undefined&&n-l<30)return;rumST.set(e,n);
 var kk=kick||40,s=Math.max(.12,Math.min(.88,.12+kk/420));rumble(e,s*.6,s,Math.round(40+Math.min(kk,300)/6))}
var _rmShoot=shoot,_rmSlash=slash,_rmDash=dashGo;
shoot=function(e,a,sp,dmg,life,pierce,kick){var r=_rmShoot.apply(this,arguments);try{rumShot(e,kick)}catch(x){}return r};
slash=function(e,a,w){var r=_rmSlash.apply(this,arguments);try{if(w&&w.hammer)rumble(e,.2,.3,70);else rumble(e,.4,.45,90)}catch(x){}return r};
dashGo=function(e,d){var was=!!e&&e.dsh>0,r=_rmDash.apply(this,arguments);try{if(e&&!was&&e.dsh>0)rumble(e,.35,.12,70)}catch(x){}return r};
function rumPoll(){
 if(!rumOn)return;
 if(paused){if(rumLive)rumStop();return}
 if(!run){rumShk=0;rumRl=0;return}
 var all=[P].concat(foes||[],allies||[]),sk=shake||0;
 if(rumW)all.forEach(function(e){
  if(!rumHuman(e))return;
  var tot=(e.hp||0)+(e.ar||0),dead=!!e.dead||e.hp<=0,r=rumW.get(e);
  if(!r){rumW.set(e,{t:tot,d:dead});return}
  if(dead&&!r.d)rumble(e,1,1,600); // died
  else if(!dead&&r.d)rumble(e,.3,.3,220); // back up
  else if(!dead&&tot<r.t-.05){var d=r.t-tot;rumble(e,Math.min(1,.2+d/45),Math.min(1,.25+d/60),Math.round(110+Math.min(d,80)*3.5))} // hurt (health + armor lost)
  r.t=tot;r.d=dead});
 if(sk>rumShk+.03){var sp=Math.min(1,sk*1.8);all.forEach(function(e){rumble(e,sp*.7,sp,Math.round(120+sk*500))})} // explosions / slams
 rumShk=sk;
 var rl=reloading>0?1:0;if(rl!==rumRl){if(P&&!P.cpu){if(rl)rumble(P,.25,0,40);else if(ammo[wi]>0)rumble(P,0,.4,60)}rumRl=rl}}
function gpLoop(){try{gpPoll()}catch(e){}try{rumPoll()}catch(e){}requestAnimationFrame(gpLoop)}
addEventListener('gamepadconnected',function(){toast(run&&(gmode==='endless')&&!NET.on?'Controller connected - press '+PL('pause')+' to join':'Controller connected')});
requestAnimationFrame(gpLoop);
function toggleFs(){try{var d=document,r=d.fullscreenElement?d.exitFullscreen():d.documentElement.requestFullscreen();if(r&&r.catch)r.catch(function(){})}catch(err){}}
$('fs').onclick=toggleFs;
addEventListener('resize',function(){if(run)return;var ow=W;layout();if(W!==ow){corpses=[];stains=[]}P.x=SX();camSnap();draw()});
draw();

// ===================== TUTORIAL =====================
// A guided practice run (Grassy Fields, pistol, 1 player). You cannot die and earn no gold. N skips a step.
function tutK(s){return '<kbd>'+s+'</kbd>'}
var tutDone=0;try{tutDone=localStorage.getItem('stixelfight.tutdone')?1:0}catch(e){}
function tutTc(){return !uiPad&&!!TUT.touch}
function tutRl(){return tutTc()?tutK('\u21bb'):tutK(PK('reload'))}
function tutSh(){return gpKind()==='ps'?'R2':'RT'}
function tutDsh(){return gpKind()==='ps'?'\u25CB / L2':'B / LT'}
var TUS=[
 {t:'MOVE',
  d:function(){if(uiPad)return 'Use the '+tutK('L-STICK')+' or '+tutK('D-PAD')+' to move left and right.';if(tutTc())return 'Hold '+tutK('\u25c0')+' and '+tutK('\u25b6')+' to move left and right.';return 'Press '+tutK('A')+' and '+tutK('D')+', or the arrow keys, to move left and right.'},
  init:function(){TUT.px=P.x;TUT.v=0},
  tick:function(){TUT.v+=Math.abs(P.x-TUT.px);TUT.px=P.x;return TUT.v/500}},
 {t:'JUMP',
  d:function(){return (tutTc()?'Tap '+tutK('\u25b2'):'Press '+tutK(uiPad?PL('jump'):'SPACE'))+' to jump. Jump three times to continue.'},
  init:function(){TUT.pg=P.g;TUT.v=0},
  tick:function(){if(TUT.pg&&!P.g&&P.vy<-200)TUT.v++;TUT.pg=P.g;return TUT.v/3}},
 {t:'SHOOT',clr:1,
  d:function(){return (uiPad?'Aim with the '+tutK('R-STICK')+' and hold '+tutK(tutSh())+' to fire.':tutTc()?'Hold '+tutK('\ud83d\udd2b')+' to fire. Use '+tutK('\u2197')+' and '+tutK('\u2198')+' to aim up and down.':'Aim with your mouse and press '+tutK('CLICK')+' or '+tutK('J')+' to fire.')+' Hit all three targets.'+(ammo[wi]<=0?' Out of ammo? Press '+tutRl()+' to reload.':'')},
  init:function(){TUT.dum=[];[P.x-420,P.x+320,P.x+560].forEach(function(px){px=Math.max(70,Math.min(WW-70,px));var f=mk(px,GY,0);f.dum=1;f.sp=0;f.hp=f.mx=60;f.gk=0;f.dir=P.x<px?-1:1;foes.push(f);TUT.dum.push(f)})},
  tick:function(){var n=0;TUT.dum.forEach(function(f){if(f.hp<=0||f.dead||foes.indexOf(f)<0)n++});return n/3}},
 {t:'AIMING',
  d:function(){if(tutTc())return 'Use '+tutK('\u2197')+' and '+tutK('\u2198')+' to aim up and down. Try both to continue.';return uiPad?'Press '+tutK(PL('aim'))+' to change your aiming mode. Do this twice to continue.':'Press '+tutK('Z')+' to change your aiming mode. Cursor mode aims with the mouse; button mode aims with '+tutK('W')+' and '+tutK('S')+'. Press it twice to continue.'},
  init:function(){TUT.v=0;TUT.su=0;TUT.sd=0;TUT.ak=(aimKeys?1:0)+(aimReset?2:0)},
  tick:function(){var k=(aimKeys?1:0)+(aimReset?2:0);if(k!==TUT.ak){TUT.ak=k;TUT.v++}if(keys.up)TUT.su=1;if(keys.down)TUT.sd=1;return tutTc()?(TUT.su+TUT.sd)/2:TUT.v/2}},
 {t:'RELOAD',
  d:function(){return 'Press '+tutRl()+' to reload your weapon. Keep an eye on the ammo counter in the top left.'},
  init:function(){TUT.v=0;var m=MAG[wi];if(ammo[wi]>Math.ceil(m/2))ammo[wi]=Math.max(1,Math.ceil(m/2));ui()},
  tick:function(){if(reloading>0)TUT.v=1;return TUT.v?(reloading<=0?1:.7):0}},
 {t:'DASH',
  d:function(){return (tutTc()?'Tap '+tutK('\u26a1'):'Press '+tutK(uiPad?tutDsh():'SHIFT'))+' to dash. Dash three times. You are invincible while dashing on the ground.'},
  init:function(){TUT.v=0;TUT.pd=0},
  tick:function(){var d=P.dsh>0;if(d&&!TUT.pd)TUT.v++;TUT.pd=d;return TUT.v/3}},
 {t:'ABILITY',
  d:function(){var a=window.tutAbl(0);return (a.tc?'Tap the ability icon under your health bar':'Press '+tutK(a.k))+' to use your ABILITY: '+a.n+' ('+a.d+'). Abilities are Blink, Sprint, Nano Pulse, Overdrive, Shockwave, Leap, Barrier, Shadow Step, Ground Slam, Adrenaline, Ghost, Recall and Revive (Jetpack is a utility). You pick one in the Armory and it recharges after each use. Use it once.'},
  init:function(){TUT.abl=1;window.tutAbl(0,1)},
  tick:function(){return window.tutAbl(0).cd>0?1:0}},
 {t:'UTILITY',
  d:function(){var a=window.tutAbl(1);return (a.tc?'Tap the utility icon under your health bar':'Press '+tutK(a.k))+' to use your UTILITY: '+a.n+' ('+a.d+'). Utilities are Grenade, Sentry, Mine, Airstrike, Medic Station, Cluster Bomb, Fire Bomb, Attack Drone, Gravity Well, Ammo Crate and Bear Trap. You get one ability and one utility, and the cooldown shows under your health bar. Use it once.'},
  init:function(){TUT.abl=1;window.tutAbl(1,1)},
  tick:function(){return window.tutAbl(1).cd>0?1:0}},
 {t:'MEDKIT',
  d:function(){return 'You have been hurt. Medkits, shields, rage, armor and poison crates parachute in from the sky. Walk into the medkit to restore 75 HP.'},
  init:function(){P.hp=40;TUT.md=null;var pl=plats[0];if(pl){var lo=pl.x+16,hi=pl.x+pl.w-16,mx=Math.round(Math.max(lo,Math.min(hi,P.x<WW/2?P.x+380:P.x-380)));TUT.md={k:'med',x:mx,y:-80,ty:pl.y,got:false,pl:pl,ox:mx-pl.x};MD.push(TUT.md);sfx('wave')}ui()},
  tick:function(){return(!TUT.md||MD.indexOf(TUT.md)<0)?1:0}},
 {t:'FIGHT',clr:1,
  d:function(){return 'Two gunmen are attacking. Use everything you have learned to defeat them. You cannot die during the tutorial.'},
  init:function(){[30,WW-30].forEach(function(px){var f=mk(px,-10,0);f.sp=90;f.hp=f.mx=60;f.gk=0;foes.push(f)});sfx('wave')},
  tick:function(){return 1-foes.length/2}},
 {t:'REVIVE',clrA:1,
  d:function(){return 'Your teammate is down. Walk up to them and hold '+tutRl()+' for 3 seconds to revive them. A downed player has only 30 seconds, so act quickly.'},
  init:function(){var a=mkCpu(Math.max(70,Math.min(WW-70,P.x<WW/2?P.x+330:P.x-330)),1,GY);a.team=1;a.tm=0;a.col=ecl[1]||ALC[1];a.gk=0;a.am=MAG[0];a.hp=0;a.vn=1;allies=[a];TUT.al=a;buildEh();sfx('kill')},
  tick:function(){var a=TUT.al;if(!a)return 1;if(a.dead){a.dT=0;return Math.min(.95,(a.rvp||0)/RV_NEED)}return a.hp>0?1:0}},
 {t:'TUTORIAL COMPLETE',info:9,win:1,
  init:function(){tutDone=1;try{localStorage.setItem('stixelfight.tutdone','1')}catch(e){}sfx('wave');toast('TUTORIAL COMPLETE!')},
  d:function(){return 'Well done! You have learned everything you need. Choose PLAY for Endless waves or Duels, or ONLINE to team up with friends. Visit the ARMORY to unlock new weapons and abilities, and pick your ability and utility in the ABILITIES and UTILITIES tabs.'}}];
function tutUi(p){var s=TUS[TUT.i],el=$('tut');if(!s||!el)return;el.classList.remove('hide');
 var d=s.d(),ok=TUT.ok>0||!!s.win,tc=tutTc(),k=TUT.i+'|'+d+'|'+(uiPad?1:0)+'|'+(tc?1:0)+'|'+(ok?1:0);
 if(k!==TUT.key){TUT.key=k;el.classList.toggle('ok',ok);
  el.innerHTML='<div class="tn">TUTORIAL '+(TUT.i+1)+' / '+TUS.length+'</div><div class="tt">'+(s.win?s.t:ok?'COMPLETE!':s.t)+'</div><div class="td">'+d+'</div><div class="tb"><i></i></div>'+(tc?'<div class="tbtn"><button id="tskip">SKIP STEP</button><button id="tleave">PAUSE / LEAVE</button></div>':'<div class="ts">'+(uiPad?'':tutK('N')+' SKIP STEP &nbsp; ')+tutK(PK('pause'))+' PAUSE / LEAVE</div>')}
 var bi=el.querySelector('.tb i');if(bi)bi.style.width=Math.round(Math.max(0,Math.min(1,p))*100)+'%'}
function tutNext(){if(!TUT.on||TUT.fin)return;var s=TUS[TUT.i];if(s&&s.clr)foes=[];if(s&&s.clrA){allies=[];corpses=[];buildEh()}
 TUT.ok=0;TUT.i++;if(TUT.i>=TUS.length){tutFinish();return}TUT.it=0;TUT.key='';var n=TUS[TUT.i];if(n.init)n.init();tutUi(0)}
function tutFinish(){if(TUT.fin)return;TUT.fin=1;$('tut').classList.add('hide');mmGo(function(){if(TUT.on)toMenu2()})}
function tutTick(dt){if(!TUT.on||TUT.fin)return;if(TUT.rng){rngTick(dt);return}var s=TUS[TUT.i];if(!s)return;
 if(TUT.ok>0){TUT.ok-=dt;if(TUT.ok<=0){tutNext();return}tutUi(1);return}
 var p;if(s.info){TUT.it=(TUT.it||0)+dt;p=TUT.it/s.info}else p=s.tick();
 if(p>=1){if(s.info){tutNext();return}TUT.ok=.9;sfx('revive');tutUi(1);return}
 tutUi(p)}
// ---- SHOOTING RANGE MAP: "Dead Center Range". A dedicated arena that is only used while you are inside the Shooting Range (TUT.rng), so no other map, menu list or online code is touched.
// Earth berm + sandbag wall backstop, a steel gantry with numbered lane signs over the target spots, a range-control tower with a flashing beacon, wind socks, and a painted measuring tape along the floor.
// The tape numbers are in the same units as the Armory's RANGE stat, measured from the firing line (0) where you start - so a gun with RANGE 850 reaches the 800 mark.
var rangeSkC=null,rangeFgC=null,RNG_Q=[.08,.2,.32,.64,.74,.84,.93]; // RNG_Q = where the ground targets stand (rngTargets) - the numbered lane signs hang over these
function rngMap(){return !stageOn&&(mapSel===10||(typeof TUT!=='undefined'&&!!TUT&&!!TUT.on&&!!TUT.rng))}
function rangePlats(){var t1=GY-86,t2=GY-166,t3=GY-244,t4=GY-322,k=Math.min(1,(WW/2-80)/620),cx=WW/2;
 plats=[{x:0,y:GY,w:WW}];
 // sandbag bunkers + a wooden firing bench on tier 1, steel catwalks, concrete pads, and the control-tower deck on top. Every step is 78-86px, so the whole climb is reachable.
 [[-620,t1,104],[620,t1,104],[0,t1,170],[-424,t2,104],[424,t2,104],[-228,t3,108],[228,t3,108],[0,t4,140]].forEach(function(q){plats.push({x:Math.round(cx+q[0]*k-q[2]/2),y:q[1],w:q[2]})});
 [[-860,t1,104],[860,t1,104],[-1000,t2,104],[1000,t2,104],[-1120,t1,104],[1120,t1,104]].forEach(function(q){if(Math.abs(q[0])+q[2]/2<=WW/2-40)plats.push({x:Math.round(cx+q[0]-q[2]/2),y:q[1],w:q[2]})})}
function rangeBuild(){var cx=Math.round(WW/2),HB=WB+12,s=document.createElement('canvas'),f=document.createElement('canvas'),g,i,k,y,bx,by,t,d,ty=GY-322;
 s.width=f.width=WW;s.height=GY;f.height=HB;
 // ---- sky layer (the drifting clouds are drawn on top of this, under everything else)
 g=s.getContext('2d');
 for(y=0;y<GY;y+=4){g.fillStyle=mmMix('#3f9fec','#f3fbff',y/GY);g.fillRect(0,y,WW,4)}
 g.fillStyle='#fffbd6';g.beginPath();g.arc(Math.round(WW*.16),84,38,0,7);g.fill();g.fillStyle='#ffec27';g.beginPath();g.arc(Math.round(WW*.16),84,24,0,7);g.fill();
 var nm=Math.max(5,Math.round(WW/260));
 for(i=0;i<nm;i++){var mx=Math.round(WW*(i+.5)/nm),mw=190+((i*53)%80),mh=64+((i*71)%56),my=GY-100;
  g.fillStyle='#b4a0cb';g.beginPath();g.moveTo(mx-mw/2,my);g.lineTo(mx-mw/2+26,my-mh);g.lineTo(mx+mw/2-26,my-mh);g.lineTo(mx+mw/2,my);g.closePath();g.fill();
  g.fillStyle='#9a86b4';g.beginPath();g.moveTo(mx+mw/2-26,my-mh);g.lineTo(mx+mw/2,my);g.lineTo(mx+mw/2-34,my);g.closePath();g.fill()}
 // ---- everything in front of the sky (transparent canvas), floor included
 g=f.getContext('2d');
 // earth berm backstop
 for(bx=0;bx<WW;bx+=4){t=GY-132+Math.round(Math.sin(bx*.0061)*11+Math.sin(bx*.0187+1)*5);
  g.fillStyle='#b98c58';g.fillRect(bx,t,4,GY-t);g.fillStyle='#d1a870';g.fillRect(bx,t,4,5);
  by=GY-92+Math.round(Math.sin(bx*.01+2)*4);g.fillStyle='#a67b4a';g.fillRect(bx,by,4,3);
  by=GY-60+Math.round(Math.sin(bx*.013+4)*3);g.fillStyle='#c79b64';g.fillRect(bx,by,4,3);
  if((bx*7+13)%11<2){by=t+12+((bx*13)%70);if(by<GY-44){g.fillStyle='#8c6338';g.fillRect(bx,by,3,3)}}
  if((bx*5+3)%17<1){by=t+10+((bx*29)%60);if(by<GY-44){g.fillStyle='#d8b985';g.fillRect(bx,by,3,2)}}}
 // bullet-pocked patches in the earth behind every lane
 RNG_Q.forEach(function(q){var px=Math.round(WW*q);g.fillStyle='rgba(70,40,15,.22)';g.beginPath();g.arc(px,GY-82,30,0,7);g.fill();g.fillStyle='rgba(70,40,15,.28)';g.beginPath();g.arc(px,GY-82,17,0,7);g.fill()});
 // sandbag wall along the foot of the berm
 for(k=0;k<3;k++){by=GY-13*(k+1);for(bx=(k%2?-15:0);bx<WW;bx+=30){g.fillStyle='#d9b56e';g.fillRect(bx,by,28,12);g.fillStyle='#ecd292';g.fillRect(bx,by,28,2);g.fillStyle='#a98a4c';g.fillRect(bx,by+10,28,2);g.fillStyle='#bf9a55';g.fillRect(bx+13,by+3,2,5)}}
 // steel gantry across the top
 g.fillStyle='#4b5260';g.fillRect(0,14,WW,4);g.fillRect(0,28,WW,4);g.fillStyle='#8a94a8';g.fillRect(0,14,WW,1);
 g.strokeStyle='#6a7384';g.lineWidth=2;g.beginPath();for(bx=0;bx<WW;bx+=24){g.moveTo(bx,28);g.lineTo(bx+12,18);g.lineTo(bx+24,28)}g.stroke();
 // support columns (placed between the lanes so they never hide a target)
 [.02,.14,.26,.69,.79,.885,.98].forEach(function(q){var px=Math.round(WW*q)-4;g.fillStyle='#586070';g.fillRect(px,32,8,GY-32);g.fillStyle='#7a8398';g.fillRect(px,32,2,GY-32);g.fillStyle='#3f4655';g.fillRect(px+6,32,2,GY-32);g.fillStyle='#ffec27';for(by=GY-92;by<GY-34;by+=16)g.fillRect(px,by,8,6)});
 // numbered lane signs hanging over the ground targets
 g.textAlign='center';g.font="bold 14px 'Press Start 2P',monospace";
 RNG_Q.forEach(function(q,j){var px=Math.round(WW*q);g.fillStyle='#3f4655';g.fillRect(px-11,32,2,8);g.fillRect(px+9,32,2,8);
  g.fillStyle='#fff1e8';g.fillRect(px-17,40,34,26);g.fillStyle='#0f5c3a';g.fillRect(px-15,42,30,22);g.fillStyle='#fff1e8';g.fillText(String(j+1),px,59)});
 // painted boards either side of the tower
 [[-185,'SHOOTING'],[185,'RANGE']].forEach(function(b){var px=cx+b[0]-72;g.fillStyle='#5a3d22';g.fillRect(px+14,GY-88,5,50);g.fillRect(px+125,GY-88,5,50);g.fillStyle='#fff1e8';g.fillRect(px,GY-124,144,36);g.fillStyle='#1b2433';g.fillRect(px+3,GY-121,138,30);g.fillStyle='#ffec27';g.fillText(b[1],px+72,GY-100)});
 // range-control tower (its balcony is the top platform)
 [-46,46].forEach(function(o){g.fillStyle='#586070';g.fillRect(cx+o-4,ty,8,GY-ty);g.fillStyle='#7a8398';g.fillRect(cx+o-4,ty,2,GY-ty)});
 g.strokeStyle='#6a7384';g.lineWidth=2;g.beginPath();for(by=ty;by<GY-60;by+=70){g.moveTo(cx-42,by);g.lineTo(cx+42,by+70);g.moveTo(cx+42,by);g.lineTo(cx-42,by+70)}g.stroke();
 g.fillStyle='#586070';for(by=ty+70;by<GY-30;by+=70)g.fillRect(cx-46,by,92,5);
 g.fillStyle='#8a94a8';g.fillRect(cx-56,ty-40,112,40);g.fillStyle='#4b5260';g.fillRect(cx-60,ty-46,120,6);g.fillStyle='#aab3c4';g.fillRect(cx-56,ty-40,112,2);
 g.fillStyle='#1d2b53';g.fillRect(cx-48,ty-32,96,18);for(i=0;i<6;i++){g.fillStyle=i%2?'#ffec27':'#fff1e8';g.fillRect(cx-44+i*16,ty-29,10,6)}
 g.fillStyle='#586070';g.fillRect(cx-2,ty-56,4,10);
 // wind sock masts (the socks themselves are animated in rangeBack)
 [.035,.965].forEach(function(q){var px=Math.round(WW*q);g.fillStyle='#c9ccd2';g.fillRect(px-1,GY-190,3,152);g.fillStyle='#ff7a1a';g.fillRect(px-2,GY-192,5,4)});
 // concrete floor with a painted measuring tape (0 = firing line; numbers match the Armory RANGE stat)
 g.fillStyle='#a6acb7';g.fillRect(0,GY,WW,HB-GY);g.fillStyle='#d5d9e0';g.fillRect(0,GY,WW,3);g.fillStyle='#c0c5cf';g.fillRect(0,GY+3,WW,5);
 g.fillStyle='#7d8491';for(bx=0;bx<WW;bx+=96)g.fillRect(bx,GY+8,2,HB-GY-8);
 g.fillStyle='#20242e';g.fillRect(0,GY+9,WW,22);g.font="bold 12px 'Press Start 2P',monospace";g.textAlign='left';
 for(d=0;d<=WW/2;d+=50){for(k=-1;k<=1;k+=2){if(d===0&&k>0)continue;bx=cx+d*k;if(bx<0||bx>WW)continue;
   g.fillStyle='#fff1e8';g.fillRect(bx-1,GY+9,2,d%100?5:9);
   if(d>0&&d%200===0){g.fillStyle='#ffec27';g.fillText(String(d),bx+4,GY+28)}}}
 for(k=0;k<8;k++){g.fillStyle=k%2?'#20242e':'#ffec27';g.fillRect(cx-24+k*6,GY+9,6,22)}
 rangeSkC=s;rangeFgC=f}
function rangeBack(){if(!rangeSkC||!rangeFgC||rangeFgC.width!==WW||rangeFgC.height!==WB+12)rangeBuild();
 var t=performance.now()/1000,k,j,px,py,cx=Math.round(WW/2);
 x.fillStyle='#3f9fec';x.fillRect(0,-700,WW,700);x.imageSmoothingEnabled=false;x.drawImage(rangeSkC,0,0);
 // drifting clouds sit behind the gantry, tower and berm
 x.fillStyle='rgba(255,255,255,.85)';for(k=0;k<6;k++){px=Math.round(((k*337+t*(5+k%3*3))%(WW+260))-130);py=70+((k*47)%80);x.fillRect(px,py,64,7);x.fillRect(px+14,py-6,38,7);x.fillRect(px+30,py+7,34,4)}
 x.drawImage(rangeFgC,0,0);
 // control-tower beacon: red / amber
 py=GY-322-60;j=((t*1.6)%1)<.5;x.fillStyle=j?'rgba(255,0,77,.28)':'rgba(255,163,0,.28)';x.fillRect(cx-10,py-10,20,20);x.fillStyle=j?'#ff004d':'#ffa300';x.fillRect(cx-4,py-4,8,8);
 // wind socks
 [.035,.965].forEach(function(q,n){var mx=Math.round(WW*q),my=GY-188,m;for(m=0;m<5;m++){x.fillStyle=m%2?'#fff1e8':'#ff7a1a';x.fillRect(mx+2+m*9,my+Math.round(Math.sin(t*3+m*.7+n)*2)+m,9,Math.max(4,Math.round(12-m*1.8)))}})}
function rangePlat(p,i){if(i===0)return; // the floor is baked into the background
 var tier=Math.round((GY-p.y)/80),bx,m;
 x.fillStyle='rgba(0,0,0,.18)';x.fillRect(p.x+4,p.y+14,p.w-8,3);
 if(tier===1&&p.w>=150){ // wooden firing bench: legs to the floor, sandbag rests on top
  x.fillStyle='#7a4f2a';x.fillRect(p.x+8,p.y+8,8,GY-p.y-8);x.fillRect(p.x+p.w-16,p.y+8,8,GY-p.y-8);x.fillRect(p.x+16,p.y+40,p.w-32,4);
  x.fillStyle='#b7803f';x.fillRect(p.x,p.y,p.w,9);x.fillStyle='#d9a05a';x.fillRect(p.x,p.y,p.w,2);x.fillStyle='#8f5f2e';x.fillRect(p.x,p.y+7,p.w,2);
  x.fillStyle='#9a6a36';for(bx=p.x+34;bx<p.x+p.w-6;bx+=34)x.fillRect(bx,p.y+2,1,6);
  x.fillStyle='#d9b56e';x.fillRect(p.x+26,p.y-7,30,7);x.fillRect(p.x+p.w-56,p.y-7,30,7);x.fillStyle='#ecd292';x.fillRect(p.x+26,p.y-7,30,2);x.fillRect(p.x+p.w-56,p.y-7,30,2)}
 else if(tier===1){ // sandbag bunker, two rows
  for(m=0;m<2;m++)for(bx=p.x+(m?13:0)-(m?26:0);bx<p.x+p.w;bx+=26){var lx=Math.max(p.x,bx),rx=Math.min(p.x+p.w,bx+26);if(rx-lx<4)continue;x.fillStyle='#d9b56e';x.fillRect(lx,p.y+m*12,rx-lx-1,11);x.fillStyle='#ecd292';x.fillRect(lx,p.y+m*12,rx-lx-1,2);x.fillStyle='#a98a4c';x.fillRect(lx,p.y+m*12+9,rx-lx-1,2)}}
 else if(tier===2){ // steel catwalk with grating, hazard edge and rails
  x.fillStyle='#6a7384';x.fillRect(p.x,p.y,p.w,7);x.fillStyle='#b6bdca';x.fillRect(p.x,p.y,p.w,2);x.fillStyle='#4a5160';for(bx=p.x+6;bx<p.x+p.w-4;bx+=10)x.fillRect(bx,p.y+3,5,2);
  for(bx=p.x;bx<p.x+p.w;bx+=8){x.fillStyle=((bx-p.x)/8|0)%2?'#20242e':'#ffec27';x.fillRect(bx,p.y+7,Math.min(8,p.x+p.w-bx),3)}
  x.fillStyle='#586070';x.fillRect(p.x+6,p.y+10,4,10);x.fillRect(p.x+p.w-10,p.y+10,4,10);
  x.fillStyle='#9aa3b4';x.fillRect(p.x+2,p.y-16,3,16);x.fillRect(p.x+p.w-5,p.y-16,3,16);x.fillRect(p.x+2,p.y-16,p.w-4,2)}
 else if(tier===3){ // concrete observation pad with a red/white edge and a lamp
  x.fillStyle='#b3b9c4';x.fillRect(p.x,p.y,p.w,12);x.fillStyle='#e1e5ec';x.fillRect(p.x,p.y,p.w,2);x.fillStyle='#8a909c';x.fillRect(p.x,p.y+10,p.w,2);
  for(bx=p.x;bx<p.x+p.w;bx+=10){x.fillStyle=((bx-p.x)/10|0)%2?'#fff1e8':'#ff004d';x.fillRect(bx,p.y+5,Math.min(10,p.x+p.w-bx),3)}
  x.fillStyle='#586070';x.fillRect(p.x+p.w-8,p.y-22,3,22);x.fillStyle='#ffec27';x.fillRect(p.x+p.w-12,p.y-26,11,4);x.fillStyle='rgba(255,236,39,.22)';x.fillRect(p.x+p.w-16,p.y-30,19,12)}
 else { // control-tower balcony: hazard edge, railing and a hanging lamp
  x.fillStyle='#4f5870';x.fillRect(p.x,p.y,p.w,8);x.fillStyle='#aab3c4';x.fillRect(p.x,p.y,p.w,2);
  for(bx=p.x;bx<p.x+p.w;bx+=8){x.fillStyle=((bx-p.x)/8|0)%2?'#20242e':'#ffec27';x.fillRect(bx,p.y+8,Math.min(8,p.x+p.w-bx),3)}
  x.fillStyle='#c9ccd2';for(bx=p.x+2;bx<p.x+p.w-2;bx+=24)x.fillRect(bx,p.y-18,3,18);x.fillRect(p.x+p.w-5,p.y-18,3,18);x.fillRect(p.x+2,p.y-18,p.w-4,2);x.fillRect(p.x+2,p.y-9,p.w-4,1);
  x.fillStyle='#586070';x.fillRect(p.x+p.w/2-1,p.y+11,2,6);x.fillStyle='#ffec27';x.fillRect(p.x+p.w/2-4,p.y+17,8,4)}}
// ---- SHOOTING RANGE (4th card on the PLAY screen). A sandbox on the tutorial's rules: you can't die, no gold, no stats, nothing is saved. EVERY gun, accessory, skin and ability is unlocked while you are in it (your real unlocks are put back when you leave). Press B or tap ARMORY to open the Armory in the middle of the range and swap anything. Targets respawn, some strafe, and one is a tough dummy for measuring damage per second.
var RNG={bk:null,tg:[],arm:0,dmg:[],last:0,tot:0,t:0,ui:0};
function rngMk(o){var f=mk(o.x,o.y,0);f.dum=1;f.rng=1;f.sp=0;f.hp=f.mx=o.hp;f.gk=0;f.dir=P.x<o.x?-1:1;f.bx=o.x;f.by=o.y;f.mv=o.mv||0;f.ph=f.hp;foes.push(f);return f}
function rngTargets(){var sp=[],gx=P.x;
 foes=foes.filter(function(f){return !f.rng});RNG.tg=[];
 RNG_Q.forEach(function(q){sp.push({x:WW*q,y:GY,hp:100})});
 sp.push({x:Math.min(WW-80,gx+110),y:GY,hp:99999});
 sp.push({x:WW*.25,y:GY,hp:100,mv:130});sp.push({x:WW*.75,y:GY,hp:100,mv:130});
 plats.filter(function(p){return p.y<GY-30&&p.w>=40}).sort(function(a,b){return Math.abs(a.x+a.w/2-gx)-Math.abs(b.x+b.w/2-gx)}).slice(0,5).forEach(function(p){sp.push({x:p.x+p.w/2,y:p.y,hp:100})});
 sp.forEach(function(o){RNG.tg.push(rngMk(o))})}
function rngPanel(){var el=$('tut');if(!el)return;el.classList.remove('hide','ok');
 el.innerHTML='<div class="tn">SHOOTING RANGE</div><div class="tt" id="rgn"></div><div class="td">DPS <b id="rgd">0</b> &nbsp; LAST HIT <b id="rgl">0</b> &nbsp; TOTAL <b id="rgt">0</b></div><div class="tbtn"><button id="tarm">ARMORY (B)</button><button id="trst">RESET (N)</button><button id="tleave">PAUSE</button></div>';rngUi()}
function rngUi(){var e=$('rgd');if(!e)return;var s=0,i;for(i=0;i<RNG.dmg.length;i++)s+=RNG.dmg[i].d;
 e.textContent=Math.round(s/3);$('rgl').textContent=RNG.last;$('rgt').textContent=Math.round(RNG.tot);$('rgn').textContent=WEAPONS[wi].n.toUpperCase()}
function rngStart(){if(run||TUT.on)return;
 RNG.bk={owned:owned.slice(),skinOwn:skinOwn.slice(),bskOwn:bskOwn.slice(),abOwn:abOwn.slice(),skinSel:skinSel,bskSel:bskSel,lo:JSON.stringify(LO)};
 TUT.bk={ak:aimKeys,ar:aimReset,gm:gmode,np:np,npD:npD,npE:npE,map:mapSel,wi:wi,stage:stageOn,best:best};
 TUT.touch=!!padOn&&(function(){try{return matchMedia('(pointer:coarse)').matches}catch(e){return false}})()?1:0;TUT.on=1;TUT.rng=1;TUT.abl=1;TUT.fin=0;TUT.i=0;TUT.it=0;TUT.ok=0;TUT.key='';
 var k;for(k=0;k<owned.length;k++)owned[k]=1;for(k=0;k<skinOwn.length;k++)skinOwn[k]=1;for(k=0;k<bskOwn.length;k++)bskOwn[k]=1;for(k=0;k<abOwn.length;k++)abOwn[k]=1;
 try{setMode('endless')}catch(e){}
 stageOn=false;np=1;for(var hi=1;hi<8;hi++)if(hum[hi]&&padHas(hi))np=hi+1;mapSel=0;
 start();
 ammo=MAG.slice();reloading=0;toSpawn=0;spawnT=999;foes=[];allies=[];MD=[];
 RNG.arm=0;RNG.dmg=[];RNG.last=0;RNG.tot=0;RNG.t=0;RNG.ui=0;
 try{$('g').textContent=WEAPONS[wi].n;drawGunIcon()}catch(e){}
 document.body.classList.add('tut');ui();
 rngTargets();rngPanel();toast('SHOOTING RANGE - EVERYTHING IS UNLOCKED. PRESS B FOR THE ARMORY')}
function rngOff(){var b=RNG.bk,i;TUT.rng=0;RNG.arm=0;RNG.tg=[];RNG.bk=null;try{layout();mapBg(mapSel)}catch(e){}
 if(b){for(i=0;i<owned.length;i++)owned[i]=b.owned[i]?1:0;for(i=0;i<skinOwn.length;i++)skinOwn[i]=b.skinOwn[i]?1:0;for(i=0;i<bskOwn.length;i++)bskOwn[i]=b.bskOwn[i]?1:0;for(i=0;i<abOwn.length;i++)abOwn[i]=b.abOwn[i]?1:0;
  skinSel=b.skinSel;bskSel=b.bskSel;try{var lo=JSON.parse(b.lo);for(i=0;i<LO.length;i++)if(lo[i])LO[i]=lo[i]}catch(e){}}
 try{var t=$('tut');if(t)t.innerHTML=''}catch(e){}}
function rngReset(){if(!TUT.rng||!run||paused)return;rngTargets();RNG.dmg=[];RNG.last=0;RNG.tot=0;rngUi();sfx('revive');toast('TARGETS RESET')}
function rngTick(dt){RNG.t+=dt;var i,f,hp,d;
 for(i=0;i<RNG.tg.length;i++){f=RNG.tg[i];
  hp=Math.max(0,f.hp);d=f.ph-hp;if(d>.01){RNG.dmg.push({t:RNG.t,d:d});RNG.last=Math.round(d);RNG.tot+=d}f.ph=hp;
  if(f.dead||f.hp<=0||foes.indexOf(f)<0){f.rz=(f.rz==null?1.3:f.rz)-dt;if(f.rz<=0)RNG.tg[i]=rngMk({x:f.bx,y:f.by,hp:f.mx,mv:f.mv});continue}
  if(f.mv){f.x=f.bx+Math.sin(RNG.t*1.2+i*1.7)*f.mv;f.dir=Math.cos(RNG.t*1.2+i*1.7)>0?1:-1}}
 while(RNG.dmg.length&&RNG.t-RNG.dmg[0].t>3)RNG.dmg.shift();
 if(P&&!P.dead&&P.hp<100)P.hp=Math.min(100,P.hp+60*dt);
 RNG.ui-=dt;if(RNG.ui<=0){RNG.ui=.2;rngUi()}}
function rngArmory(){if(!TUT.rng||!run||paused||mmS!=='game'||RNG.arm)return;RNG.arm=1;paused=true;for(var k in keys)keys[k]=0;rk={};mmSnd('ok');mmGo(function(){mmShow('arm')})}
// after the Armory closes: carry the new gun / abilities into the range
function rngApply(){if(!P)return;ammo=MAG.slice();reloading=0;try{delete ABL.S[0]}catch(e){}
 try{$('g').textContent=WEAPONS[wi].n;drawGunIcon()}catch(e){}
 try{ablBuildTray()}catch(e){}
 ui();rngUi()}
function rngThumb(cv){cv=cv||$('thr');if(!cv)return;var t=mmT,c=cv.getContext('2d'),gyy=58,i,bx,by;c.imageSmoothingEnabled=false;
 mmThumbSky(c,'#29adff','#c2e8ff',120,68,gyy);
 c.fillStyle='#b98c58';c.fillRect(0,gyy-16,120,16);c.fillStyle='#d1a870';c.fillRect(0,gyy-16,120,2);for(i=0;i<8;i++){c.fillStyle='#d9b56e';c.fillRect(i*16,gyy-6,15,6);c.fillStyle='#ecd292';c.fillRect(i*16,gyy-6,15,1)}
 c.fillStyle='#a6acb7';c.fillRect(0,gyy,120,10);c.fillStyle='#d5d9e0';c.fillRect(0,gyy,120,1);c.fillStyle='#20242e';c.fillRect(0,gyy+2,120,5);c.fillStyle='#fff1e8';for(i=3;i<120;i+=12)c.fillRect(i,gyy+2,1,i%24===3?4:2);
 mmFig(c,18,gyy,'#fff1e8',1,{flash:(t*2.2%1)<.14});
 for(i=0;i<3;i++){bx=52+i*24;by=gyy-17-(i===1?7:0);c.fillStyle='#5f574f';c.fillRect(bx-1,by+6,2,gyy-by-6);
  c.fillStyle='#fff1e8';c.beginPath();c.arc(bx,by,8,0,6.3);c.fill();c.fillStyle='#ff004d';c.beginPath();c.arc(bx,by,6,0,6.3);c.fill();c.fillStyle='#fff1e8';c.beginPath();c.arc(bx,by,4,0,6.3);c.fill();c.fillStyle='#ff004d';c.beginPath();c.arc(bx,by,2,0,6.3);c.fill()}
 c.fillStyle='#ffec27';c.fillRect((26+((t*150)%22))|0,gyy-17,4,1)}
addEventListener('keydown',function(e){if(TUT.rng&&run&&!paused&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&mmS==='game'&&(e.key==='b'||e.key==='B')){e.preventDefault();rngArmory()}});
(function(){var el=$('tut');if(el)el.addEventListener('pointerdown',function(e){var t=e.target&&e.target.id;if(!TUT.rng)return;if(t==='tarm'){e.preventDefault();e.stopPropagation();rngArmory()}else if(t==='trst'){e.preventDefault();e.stopPropagation();rngReset()}})})();
function tutStart(){if(run||TUT.on)return;
 TUT.bk={ak:aimKeys,ar:aimReset,gm:gmode,np:np,npD:npD,npE:npE,map:mapSel,wi:wi,stage:stageOn,best:best};
 TUT.touch=!!padOn&&(function(){try{return matchMedia('(pointer:coarse)').matches}catch(e){return false}})()?1:0;TUT.on=1;TUT.abl=0;TUT.fin=0;TUT.i=0;TUT.it=0;TUT.ok=0;TUT.key='';
 try{setMode('endless')}catch(e){}
 stageOn=false;np=1;mapSel=0;wi=0;
 start();
 wi=0;ammo=MAG.slice();reloading=0;toSpawn=0;spawnT=999;foes=[];allies=[];MD=[];
 try{$('g').textContent=WEAPONS[0].n;drawGunIcon()}catch(e){}
 document.body.classList.add('tut');ui();
 TUS[0].init();tutUi(0);toast('TUTORIAL - YOU CANNOT DIE')}
function tutOff(){if(!TUT.on)return;if(TUT.rng)rngOff();TUT.on=0;try{mmBuildMain()}catch(e){}document.body.classList.remove('tut');var el=$('tut');if(el)el.classList.add('hide');
 var b=TUT.bk;TUT.bk=null;foes=[];bul=[];parts=[];allies=[];MD=[];if(!b)return;
 try{setMode(b.gm)}catch(e){}
 aimKeys=b.ak;aimReset=b.ar;stageOn=b.stage;np=b.np;npD=b.npD;npE=b.npE;wi=b.wi;best=b.best;ammo=MAG.slice();reloading=0;
 if(mapSel!==b.map){try{loadMap(b.map)}catch(e){}}
 try{$('g').textContent=WEAPONS[wi].n;drawGunIcon()}catch(e){}
 saveSet();ui()}
addEventListener('keydown',function(e){if(TUT.on)TUT.touch=0;if(TUT.on&&run&&!paused&&!e.repeat&&(e.key==='n'||e.key==='N')){if(TUT.rng)rngReset();else tutNext()}});
addEventListener('pointerdown',function(e){if(TUT.on)TUT.touch=(e.pointerType==='touch'&&!!padOn)?1:0},true);
(function(){var el=$('tut');if(el)el.addEventListener('pointerdown',function(e){var t=e.target&&e.target.id;if(t==='tskip'){e.preventDefault();e.stopPropagation();tutNext()}else if(t==='tleave'){e.preventDefault();e.stopPropagation();showPause()}})})();

// ===================== MAIN MENU =====================
// mmS: title | main | mode | opts | arm | how | lobby (the setup screen) | game | wait (transition)
var mmS='warn',mmSel={main:0,mode:1,opts:0,arm:0,how:0,online:0,onmode:0},mmEl=$('mm'),mmBgc=$('mmc').getContext('2d'),mmArmCtx=$('armc').getContext('2d');
mmBgc.imageSmoothingEnabled=false;
var MMSCR=['warn','title','main','mode','stage','opts','arm','daily','music','anim','how','duel','online','onmode','profile'];
var MMHINT={
 main:'<kbd>UP</kbd><kbd>DOWN</kbd> MOVE &nbsp; <kbd>ENTER</kbd> SELECT &nbsp; <kbd>ESC</kbd> BACK',
 mode:'<kbd>LEFT</kbd><kbd>RIGHT</kbd> CHOOSE &nbsp; <kbd>ENTER</kbd> SELECT &nbsp; <kbd>ESC</kbd> BACK',
 opts:'<kbd>UP</kbd><kbd>DOWN</kbd> MOVE &nbsp; <kbd>ENTER</kbd> TOGGLE &nbsp; <kbd>ESC</kbd> BACK',
 arm:'<kbd>UP</kbd><kbd>DOWN</kbd> BROWSE &nbsp; <kbd>ENTER</kbd> EQUIP &nbsp; <kbd>ESC</kbd> BACK',
 how:'<kbd>LEFT</kbd><kbd>RIGHT</kbd> PAGE &nbsp; <kbd>ESC</kbd> BACK'};
var MMTIPS=['Dashing makes you invincible for a split second - but only on the ground.','Hold {revive} next to a downed teammate for 3 seconds to revive them.','Shooting a downed player takes 1 second off their timer for every 2 damage.','Taking damage no longer interrupts a revive, so keep holding R even under fire!','The sniper holds one bullet and pierces everything. Make it count.','Medkits heal 75 HP and can push you past 100, adding a green overhealth bar on top of your health bar.','Teammates can not hurt each other. Pick teams in the Duel setup.','Press {aim} to switch between cursor aiming and button aiming.','Press {pause} during a fight to pause.','Katana slices bullets out of the air. Press {reload} for an air slice.','When you are downed, hold {reload} for 1 second to give up. With a self revive, holding it revives you instead.'];
var MMMAIN=[
 {id:'play',t:'PLAY',s:'CHOOSE A MODE'},
 {id:'online',t:'ONLINE',s:'PARTY - MATCHMAKING'},
 {id:'tut',t:'TUTORIAL',s:'LEARN THE BASICS'},
 {id:'arm',t:'ARMORY',s:'PICK YOUR WEAPON'},
 {id:'profile',t:'PROFILE',s:'KILLS - AVATAR - LOADOUT'},
 {id:'lb',t:'LEADERBOARD',s:'KILLS - GOLD - WAVES - DUEL WAVES'},
 {id:'daily',t:'DAILY TASKS',s:'EARN BONUS GOLD'},
 {id:'opts',t:'OPTIONS',s:'SOUND AND GAMEPLAY'},
 {id:'music',t:'MUSIC PLAYER',s:'LISTEN TO THE SONGS'},
 {id:'ctrl',t:'CONTROLS',s:'CONTROLLER BUTTONS'},
 {id:'how',t:'HOW TO PLAY',s:'CONTROLS AND TIPS'},
 {id:'quit',t:'QUIT',s:'EXIT THE GAME'}];

function mmSnd(k){sfxMul=k==='mv'?1:3;clearTimeout(sfxMulT);sfxMulT=setTimeout(function(){sfxMul=1},k==='go'?500:200);sfx(k==='mv'?'cock':k==='go'?'wave':'jump')}
function mmScr(n){if(n!=='duel')document.body.classList.remove('dsb');MMSCR.forEach(function(k){$('sc-'+k).classList.toggle('hide',k!==n)});$('mmhint').innerHTML=mmHint(n);mmTitleTxt()}
function mmShow(n){if(jbOn&&n!=='music'){try{jbLeave()}catch(e){}}if(anOn&&n!=='anim'){try{animLeave()}catch(e){}}if(n==='online')stageOn=false;mmS=n;mmEl.classList.remove('hide');$('msg').classList.add('hide');document.body.classList.add('inmenu');mmScr(n);mmEnter(n);mmBgStart();mmTipNext();onBar();unAuto(n);if(dwOn===1&&(n==='mode'||n==='stage')){try{onLobPush()}catch(e){}}}
function mmLobby(){if(NET.on){netEnd();return}if(DWV.active)dwvRestore();
 var ge=$('gearn'),gt=(ge&&!ge.classList.contains('hide'))?ge.textContent.replace(/\s+/g,' ').trim():'',rs=(($('t').textContent||'')+(($('d').textContent||'')?'  -  '+$('d').textContent:'')).replace(/\s+/g,' ').trim();
 mmShow('duel');dwStep=1;dwR=0;dwC=0;dwRender(true);
 if(rs)toastL(rs+(gt?'  -  '+gt:''),7000)}
function mmHide(){mmS='game';mmEl.classList.add('hide');document.body.classList.remove('inmenu');mmBgStop()}
function mmGo(fn){var w=$('wipe');mmS='wait';w.classList.remove('run');void w.offsetWidth;w.classList.add('run');setTimeout(fn,210)}
function mmEnter(n){
 if(n==='main')mmMainUi();
 else if(n==='mode'){mmSel.mode=gmode==='duel'?1:0;mmModeUi()}
 else if(n==='stage'){mmSel.stage=0;mmStageUi();try{stageThumb($('th3'),0);stageThumb($('th4'),1);stageThumb($('th5'),2);stageThumb($('th6'),3);stageThumb($('th7'),4);stageThumb($('th8'),5);stageThumb($('th9'),6)}catch(e){}}
 else if(n==='opts'){mmSel.opts=0;mmOptsUi()}
 else if(n==='arm'){armTab=0;mmSel.arm=WORD.indexOf(wi);mmBuildArm();mmArmUi()}
 else if(n==='profile'){profUi()}
 else if(n==='daily'){mmSel.daily=0;dailyBuild();dailyUi()}
 else if(n==='how'){mmSel.how=0;mmHowUi()}
 else if(n==='music')jbEnter();
 else if(n==='anim')animEnter();
 else if(n==='onmode'){mmSel.onmode=0;mmOnUi()}
 else if(n==='online')onEnter()
 else if(n==='duel'){botFit=[];dwStep=(dwOn===2||ON.ret||(gmode==='duel'&&!dwOn&&!stageOn))?1:0;dwR=0;dwC=dwStep?0:(etype()?(DWV.on?1:0):(mapRand?0:mapSel+1));dwRender(true)}}
function mmBack(){if(RNG.arm){RNG.arm=0;mmSnd('back');mmGo(function(){mmHide();rngApply();paused=false;last=performance.now();try{if(AC&&AC.state==='suspended')AC.resume()}catch(e){}});return}mmSnd('back');saveSet();if(optFromPause){mmGo(function(){mmHide();optFromPause=false;$('pause').classList.remove('hide');pauseSel(PB.indexOf('popt'))});return}mmGo(function(){mmShow('main')})}

// ---- online (Photon Realtime JS SDK): host a room, up to 7 friends join with its code. The host picks ENDLESS CO-OP or a DUEL, adds CPUs and starts the match.
// The host runs the whole real game; guests send their controls and draw what the host sends back.
// ---- DEDICATED SERVER URL: deployed Render WebSocket server
var SRV_URL='wss://stixelshot-server.onrender.com';
var ON={lock:false,peer:null,ws:null,conn:null,G:[],role:'',tmr:0,pingT:0,id:0,up:false,sel:'host',rtt:0,lob:null,cfg:{m:'endless',map:0,fmt:0,rv:1,cpu:0,dif:2}},
 ON_CHARS='ABCDEFGHJKMNPQRSTUVWXYZ23456789',ON_MAXG=7,ONFMT=['FREE FOR ALL','TEAMS','HUMANS VS CPUS'],ONL=[];

// ---- ONLINE ROOM ON THE REAL MENU. The host walks the normal Mode > Map > Players screens; guests see the same Players screen (read-only except their own gun).
// dwOn: 0 = not in a room, 1 = hosting a room, 2 = guest in a room
var dwOn=0;
var FM={auto:0,on:0,id:0,t:0,tries:0,dfail:0,rechecked:0,joining:0,mm:0,cur:'',bad:{}};
function onNH(){return 1+onOpenG().length}
function onMode(){return dwOn===2&&ON.lob&&ON.lob.cfg?ON.lob.cfg.m:gmode}
function onBar(){onLockShow();var b=$('onbar'),on=dwOn&&(mmS==='mode'||mmS==='duel'||mmS==='wait');b.classList.toggle('hide',!on);if(!on)return;
 var h=dwOn===1;$('onbc').textContent=h?((FM.mm&&!onOpenG().length)?'FINDING AN OPPONENT...':'ROOM CODE  '+$('oncode').textContent+(ON.lock?'  LOCKED':'')):'ONLINE ROOM';
 $('onbs').textContent=h?onNP(onNH())+' CONNECTED':(ON.wait?'LOBBY JOINED - WAITING FOR GAME TO END':'WAITING FOR THE HOST TO START');$('onbp').textContent=$('onping').textContent}
// the host's offline settings are saved when the room opens and restored when it closes, so a connected friend never leaks into offline play
function onSnapSave(){ON.snap={hum:hum.slice(),tms:tms.slice(),hgun:hgun.slice(),dfs:dfs.slice(),ecl:ecl.slice(),rv:revDuel,ff:duelFF,sty:duelStyle,gm:gmode,np:np,npD:npD,npE:npE,map:mapSel,tm:dwTeams}}
function onSnapLoad(){var b=ON.snap,i;if(!b)return;ON.snap=null;
 for(i=0;i<8;i++){hum[i]=b.hum[i];tms[i]=b.tms[i];hgun[i]=b.hgun[i];dfs[i]=b.dfs[i]}for(i=0;i<b.ecl.length;i++)ecl[i]=b.ecl[i];
 revDuel=b.rv;duelFF=!!b.ff;dwTeams=b.tm;try{setMode(b.gm)}catch(e){}np=b.np;npD=b.npD;npE=b.npE;if(mapSel!==b.map){try{loadMap(b.map)}catch(e){}}}
// slot 0 = host, then every connected guest, then CPUs. Keeps the CPU settings when friends join or leave.
function onSlots(){var nh=onNH(),mx=dwMax(),i;
 if(ON.nhPrev!==undefined&&ON.nhPrev!==nh){var o=ON.nhPrev,cnt=Math.max(0,np-o),cf=[];for(i=0;i<cnt;i++)cf.push([tms[o+i],dfs[o+i],hgun[o+i]]);
  np=Math.min(mx,nh+cnt);for(i=0;i<np-nh;i++){tms[nh+i]=cf[i][0];dfs[nh+i]=cf[i][1];hgun[nh+i]=cf[i][2]}}
 ON.nhPrev=nh;if(np<nh)np=nh;if(np<dwMin())np=dwMin();if(np>mx)np=mx;
 for(i=0;i<8;i++)hum[i]=i<nh?1:0;
 if(gmode==='duel')npD=np;else npE=np}
function onCfgNow(){if(CQ.on)return{m:'duel',map:(ON.cfg&&ON.cfg.map)|0,fmt:(CQ.sz===5?0:1),rv:1,sty:0,cpu:0,dif:2};var nh=onNH();return{m:gmode,map:mapSel,fmt:dwTeams?1:0,rv:revDuel?1:0,sty:duelStyle==='stocks'?1:0,cpu:Math.max(0,np-nh),dif:dfs[nh]===undefined?2:dfs[nh]}}
function onSlotData(){var G=onOpenG(),nh=G.length+1,out=[],i;
 for(i=0;i<np;i++)out.push({k:i===0?0:i<nh?1:2,c:dwCol(i),g:i===0?wi:i<nh?G[i-1].wi:hgun[i],sk:i===0?skinSel:i<nh?G[i-1].sk:fitFor(i)[0],bs:i===0?bskSel:i<nh?G[i-1].bs:fitFor(i)[1],d:dfs[i],e:gmode==='endless'?ecName(i):TN[tms[i]]});
 return out}
function onToSetup(){if(CQ.on)return;if(mmS!=='online'||!ON.role)return;var h=ON.role==='host';dwOn=h?1:2;ON.nhPrev=undefined;ON.res='';if(h&&!ON.snap)onSnapSave();mmSnd('go');
 mmGo(function(){if(!ON.role||!ON.peer){dwOn=0;mmShow('online');return}if(h){setMode(gmode);mmShow('mode')}else mmShow('duel')})}
function onBackToRoom(msg){if(CQ.on){cqAfter(msg);return}if(!ON.role||!ON.peer){dwOn=0;mmShow('online');return}
 dwOn=ON.role==='host'?1:2;ON.res=msg||'';ON.ret=1;mmShow('duel');ON.ret=0}
function onLeave(){fmStop();dwOn=0;onStop();mmSnd('back');mmGo(function(){mmShow('online')})}
function onSet(m){$('onstat').textContent=m}
function onClearErr(){$('onerr').classList.add('hide')}
function onOpenG(){return ON.G.filter(function(g){return g.ok})}
function onStop(){clearInterval(ON.regT);ON.code='';ON.id++;clearTimeout(ON.tmr);clearInterval(ON.pingT);dwOn=0;if(ON.snap)onSnapLoad();
 ON.G=[];try{if(ON.ws&&ON.ws.readyState===1)ON.ws.send(JSON.stringify({t:'leave'}))}catch(e){}
 ON.conn=ON.peer=null;ON.role='';ON.up=false;ON.lob=null;ON.wait=0;$('oncodebox').classList.add('hide');$('onping').textContent=''}
function onReset(){ON.myMv=-1;fmStop();onStop();onClearErr();$('oncodein').value='';$('oncodein').blur();ON.sel='host';onSet('HOST A ROOM OR JOIN ONE FROM THE LIST');onRender()}
function onErr(a,b){if(cqErr(a,b))return;fmStop();if(NET.on&&run){netCleanup();mmShow('online')}dwOn=0;if(mmS==='duel'||mmS==='mode')mmShow('online');var id=ON.id;onStop();ON.id=id+1;$('onerr1').textContent=a;$('onerr2').textContent=b;$('onerr').classList.remove('hide');onSet('');ON.sel='host';onRender();sfx('locked');toast(a)}
function onFail(err){var t=err&&err.type;if(FM.on&&FM.joining&&fmJoinFail())return;if(t==='notfound'||t===32758)return onErr('ROOM NOT FOUND','CHECK THE CODE AND TRY AGAIN');if(t==='full'||t===32765)return onErr('ROOM IS FULL','THIS ROOM ALREADY HAS 8 PLAYERS');if(t===32764)return onErr('ROOM CLOSED','THAT ROOM IS NO LONGER OPEN');onErr('CANNOT CONNECT TO SERVER',navigator.onLine===false?'YOU APPEAR TO BE OFFLINE':'MAKE SURE THE DEDICATED SERVER IS RUNNING AT '+SRV_URL)}
function onLoadLib(cb){srvEnsure(function(ws){cb(!!ws)})}
function onNP(n){return n+' PLAYER'+(n>1?'S':'')}

// ---- lobby screen: roster + host options (everything is a navigable list so keyboard, mouse and controller all work)
function onCol(i,nh,C){if(C.m==='endless')return ecl[i]||ALC[i]||'#fff1e8';return TC[C.fmt===0?i:C.fmt===1?i%2:(i<nh?0:1)]}
function onChip(txt,col,g,you){var d=document.createElement('div');d.className='onp'+(you?' you':'');var s=document.createElement('i');s.style.background=col;d.appendChild(s);var t=document.createElement('span');t.textContent=txt;d.appendChild(t);
 if(g>=0&&WEAPONS[g]){var im=document.createElement('img');im.alt=WEAPONS[g].n;im.title=WEAPONS[g].n;im.src=mmGunImg(g);d.appendChild(im)}else{var r=document.createElement('em');r.textContent='RND';d.appendChild(r)}return d}
function onAdd(k,el,fn,lr){ONL.push({k:k,el:el,fn:fn,lr:!!lr});
 el.onmouseenter=function(){if(mmS==='online'&&ON.sel!==k){ON.sel=k;onNavUi();mmSnd('mv')}};
 el.onclick=function(){if(mmS!=='online')return;ON.sel=k;onNavUi();onAct(k,1,'ok')}}
function onAct(k,d,kind){var it=null;ONL.forEach(function(q){if(q.k===k)it=q});if(!it)return;if(kind==='lr'&&!it.lr)return;mmSnd('ok');it.fn(d)}
function onNav(mv){if(!ONL.length)return;var i=0;ONL.forEach(function(q,j){if(q.k===ON.sel)i=j});i=(i+mv+ONL.length)%ONL.length;ON.sel=ONL[i].k;onNavUi();mmSnd('mv')}
function onNavUi(){var ok=false;ONL.forEach(function(q){if(q.k===ON.sel)ok=true});if(!ok&&ONL.length)ON.sel=ONL[0].k;
 ONL.forEach(function(q){q.el.classList.toggle('sel',q.k===ON.sel)});
 var s=ONL.filter(function(q){return q.k===ON.sel})[0];if(s&&s.el.scrollIntoView&&mmS==='online')try{s.el.scrollIntoView({block:'nearest'})}catch(e){}}
function onRender(){
 var H=ON.role==='host',st=!ON.role?'idle':H?(ON.up?'host':'conn'):((ON.conn&&ON.conn.open)?'guest':'conn'),
  C=H?ON.cfg:((ON.lob&&ON.lob.cfg)||ON.cfg),G=H?onOpenG():[],
  pl=H?[wi].concat(G.map(function(g){return g.wi})):((ON.lob&&ON.lob.pl)||[wi]),nh=pl.length,me=H?0:((ON.lob&&ON.lob.me)||1),
  endl=C.m==='endless',cap=endl?4:8,nc=Math.max(0,Math.min(C.cpu|0,cap-nh)),i;
 $('onh').textContent=st==='idle'?(FM.on?'MATCHMAKING':'HOST OR JOIN'):st==='host'?'YOUR ROOM':st==='guest'?'IN THE ROOM':'CONNECTING...';
 var sI=st==='idle'&&!FM.on;$('onfind').classList.toggle('hide',!(st==='idle'&&FM.on));$('onhost').classList.toggle('hide',!sI);$('onjrow').classList.toggle('hide',!sI);$('onlh').classList.toggle('hide',!sI);$('onlist').classList.toggle('hide',!sI);$('onnote').classList.toggle('hide',!sI);
 $('oncodebox').classList.toggle('hide',st!=='host');$('onroom').classList.toggle('hide',st!=='host'&&st!=='guest');
 $('onstart').classList.toggle('hide',st!=='host');
 $('oncodetxt').textContent=ON.lock?'CODE REQUIRED - YOUR ROOM IS NOT IN THE ROOM LIST':'YOUR ROOM IS IN THE ROOM LIST - CODE (OPTIONAL)';
 $('onnote').textContent=(ON.lock?'LOCKED: YOUR ROOM WILL NOT BE LISTED - FRIENDS MUST TYPE ITS CODE. ':'')+ON_NOTE;
 onLockShow();
 ONL=[];
 if(mmS==='online'&&(st==='idle'||st==='host'))ONL.push({k:'lock',el:$('onlock'),fn:onLockToggle,lr:false});
 var RL=$('onlist');RL.innerHTML='';
 if(st==='idle'&&FM.on){onAdd('find',$('onfind'),function(){onFind()})}else if(st==='idle'){onAdd('host',$('onhost'),function(){FM.mm=0;onHost()});
  var rl=(DIR.cache||[]).filter(function(r){return !r.qs});
  if(!rl.length){var em=document.createElement('div');em.className='emp';em.textContent=DIR.got?'NO OPEN ROOMS - HOST ONE!':(DIR.fails>=3?'ROOM LIST UNAVAILABLE - ENTER A CODE BELOW':'SEARCHING FOR ROOMS...');RL.appendChild(em)}
  rl.forEach(function(r){var full=r.n>=8,b=dwBtn('ROOM '+r.c+' - '+(r.m==='duel'?'DUEL':'ENDLESS CO-OP')+' - '+MAPS[r.map].n.toUpperCase()+' - '+r.n+'/8'+(r.g?' - IN MATCH':'')+(full?' - FULL':''),full?'full':'');RL.appendChild(b);onAdd('room:'+r.c,b,function(){if(full){toast('ROOM IS FULL');sfx('locked');return}onJoin(r.c)})});
  onAdd('code',$('onin'),function(){$('oncodein').focus()});onAdd('join',$('onjoin'),function(){onJoin()})}
 var R=$('onros'),O=$('onopts');R.innerHTML='';O.innerHTML='';
 if(st==='host'||st==='guest'){
  if(st==='guest'){var sm=document.createElement('div');sm.id='onsum';sm.textContent=(endl?'ENDLESS CO-OP':'DUEL')+' - '+MAPS[C.map].n.toUpperCase()+(endl?'':' - '+ONFMT[C.fmt]+' - REVIVES '+(C.rv?'ON':'OFF'))+(nc?' - '+nc+' CPU'+(nc>1?'S':''):'');R.appendChild(sm)}
  var rw=document.createElement('div');rw.className='onrw';R.appendChild(rw);
  for(i=0;i<nh;i++)(function(ii){var ch=onChip((onNm(ii)||'P'+(ii+1))+(ii===0?' HOST':'')+(ii===me?' YOU':''),onCol(ii,nh,C),pl[ii],ii===me);ch.style.cursor='pointer';ch.title='VIEW PROFILE';ch.onclick=function(){pvOpen(ii)};var col=document.createElement('div');col.style.cssText='display:flex;flex-direction:column;align-items:stretch;gap:.25rem';col.appendChild(ch);var pb=dwBtn('VIEW PROFILE','');var pbi=pb.querySelector('.mbf');if(pbi)pbi.style.cssText='padding:.3rem .5rem;font-size:.4rem';col.appendChild(pb);onAdd('pv'+ii,pb,function(){pvOpen(ii)});rw.appendChild(col)})(i);
  for(i=0;i<nc;i++)rw.appendChild(onChip('CPU',onCol(nh+i,nh,C),-1,false));
  var hn=document.createElement('div');hn.className='pft';hn.style.textAlign='center';hn.style.margin='.3rem 0';hn.textContent='CLICK A PLAYER TO VIEW THEIR PROFILE';R.appendChild(hn);
  var opt=function(k,label,fn){var b=dwBtn(label,'');O.appendChild(b);onAdd(k,b,fn,1)};
  if(H){
   opt('mode','MODE: '+(endl?'ENDLESS CO-OP':'DUEL'),function(){ON.cfg.m=endl?'duel':'endless';onLobSend()});
   opt('map','MAP (IF NO VOTES): '+MAPS[C.map].n.toUpperCase(),function(d){var tt=nh+nc,m=C.map,k=0;do{m=(m+d+MAPS.length)%MAPS.length;k++}while(!mapOk(m,tt)&&k<MAPS.length);ON.cfg.map=m;onLobSend()});
   if(!endl){opt('fmt','FORMAT: '+ONFMT[C.fmt],function(d){ON.cfg.fmt=(C.fmt+d+3)%3;onLobSend()});opt('rv','REVIVES: '+(C.rv?'ON':'OFF'),function(){ON.cfg.rv=C.rv?0:1;onLobSend()})}
   var cm=Math.max(0,cap-nh);
   opt('cpu',(endl?'CPU ALLIES: ':'CPU PLAYERS: ')+nc,function(d){ON.cfg.cpu=d>0?(nc>=cm?0:nc+1):(nc<=0?cm:nc-1);onLobSend()});
   if(nc)opt('dif','CPU LEVEL: '+DN[C.dif].toUpperCase(),function(d){ON.cfg.dif=(C.dif+d+5)%5;onLobSend()})}
  var mine=ON.myMv>=0?ON.myMv:-1;opt('vote','YOUR MAP VOTE: '+(mine>=0?MAPS[mine].n.toUpperCase():'NONE'),function(d){d=d<0?-1:1;var tt=nh+nc,m=mine,k=0,N=MAPS.length+1;do{m=(((m+1+d)%N)+N)%N-1;k++}while(m>=0&&!mapOk(m,tt)&&k<N+1);setMyVote(m)});
  var vsum=document.createElement('div');vsum.className='pft';vsum.style.textAlign='center';vsum.style.margin='.3rem 0';vsum.textContent=voteSummary();R.appendChild(vsum);
  opt('gun','YOUR GUN: '+WEAPONS[wi].n.toUpperCase(),function(d){pick(nextOwned(d>0?1:-1));if(H)onLobSend();else{onSendHi();onRender()}});
  if(st==='host')onAdd('start',$('onstart'),function(){netHostGo()})}
 onNavUi();if(CQ.on)cqUi()}
function mmOnUi(){onRender()}
function onEnter(){if(ON.role&&ON.peer)onRender();else onReset();DIR.cache=[];DIR.got=0;DIR.fails=0;dirStart();if(FM.auto){FM.auto=0;if(!ON.role)onFind()}}
function onCfg(){var C=ON.cfg,cap=C.m==='endless'?4:8;C.cpu=Math.max(0,Math.min(C.cpu|0,cap-1-onOpenG().length))}
function onLobPush(){if(ON.role!=='host')return;onSlots();var C=onCfgNow();ON.cfg=C;
 if(ON.ws&&ON.ws.readyState===1){try{ON.ws.send(JSON.stringify({t:'cfg',cfg:C,cd:(CQ.on?(CQ.cd|0):0),qs:(CQ.on&&CQ.q?CQ.sz:0),qw:(CQ.on&&CQ.q&&CQ.w)?1:0,q:FM.mm?1:0,cm:((!NET.on&&!(dwOn===1&&mmS==='duel'))?1:0)}))}catch(e){}}
 onSendHi()}
function onLobSend(){if(ON.role!=='host')return;try{var tt=onNH()+(ON.cfg.cpu|0);if(!mapOk(ON.cfg.map,tt))ON.cfg.map=mapFirstOk(tt,ON.cfg.map)}catch(e){}if(dwOn===1&&mmS==='duel'){onLobPush();dwRender();return}onLobPush();if(dwOn!==1)onRender();onBar()}
function onSendHi(){if(ON.ws&&ON.ws.readyState===1)try{ON.ws.send(JSON.stringify({t:'hi',wi:wi,sk:skinSel,bs:bskSel,n:uname,pf:myProf(),mv:(ON.myMv>=0?ON.myMv:-1),lo:loOk(0)}))}catch(e){}}

// ---- ROOM LOCK: the lock button (top-left, next to the connection chip) makes a room CODE-ONLY. A locked room is not put in the public room list, so friends must type its code.
// It works before hosting (click it, or UP from HOST GAME) and while hosting (button or the L key on the Mode / Players screens).
var ON_NOTE='UP TO 8 PLAYERS - DUELS (ENDLESS CO-OP: UP TO 4) - THE HOST SETS UP THE MATCH IN THE NORMAL GAME MENU',
 ON_LK=['<svg viewBox="0 0 10 12" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true"><path d="M3 0h4v1H3zM2 1h6v1H2zM2 2h2v3H2zM6 2h2v1H6z"/><path fill-rule="evenodd" d="M1 5h8v6H1zM4 7h2v3H4z"/></svg>',
        '<svg viewBox="0 0 10 12" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true"><path d="M3 0h4v1H3zM2 1h6v1H2zM2 2h2v3H2zM6 2h2v3H6z"/><path fill-rule="evenodd" d="M1 5h8v6H1zM4 7h2v3H4z"/></svg>'];
function onLockOk(){return !!ON&&((mmS==='online'&&ON.role!=='join')||(dwOn===1&&ON.role==='host'&&(mmS==='mode'||mmS==='duel')))}
function onLockUi(){var b=$('onlock'),on=ON.lock?1:0;if(b.getAttribute('data-s')!==''+on){b.setAttribute('data-s',''+on);b.innerHTML=ON_LK[on]}
 b.classList.toggle('on',!!on);b.title=on?'CODE REQUIRED - YOUR ROOM IS HIDDEN FROM THE ROOM LIST (CLICK OR PRESS L TO UNLOCK)':'ROOM IS LISTED - CLICK OR PRESS L TO REQUIRE A CODE';b.setAttribute('aria-label',b.title)}
function onLockShow(){var b=$('onlock');if(!b)return;var s=onLockOk();b.classList.toggle('hide',!s);if(s)onLockUi();if(mmS!=='online')b.classList.remove('sel')}
function dirHide(code){}
function onLockToggle(){ON.lock=!ON.lock;onLockUi();
 if(ON.role==='host'&&ON.up&&ON.ws&&ON.ws.readyState===1){try{ON.ws.send(JSON.stringify({t:'lock',lock:ON.lock}))}catch(e){}}
 toast(ON.lock?'CODE REQUIRED - ROOM HIDDEN FROM THE LIST':'ROOM IS IN THE ROOM LIST');
 onBar();if(mmS==='online')onRender();if(typeof mmPromptRefresh==='function')mmPromptRefresh()}
(function(){var b=$('onlock');
 b.addEventListener('mousedown',function(e){e.preventDefault()});
 b.addEventListener('click',function(e){e.preventDefault();if(mmLoading||!onLockOk())return;mmSnd('ok');onLockToggle()});
 b.addEventListener('mouseenter',function(){if(mmS==='online'&&ON.sel!=='lock'&&ONL.some(function(q){return q.k==='lock'})){ON.sel='lock';onNavUi();mmSnd('mv')}});
 addEventListener('keydown',function(e){if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||mmLoading)return;if(e.key!=='l'&&e.key!=='L')return;var t=e.target&&e.target.tagName;if(t==='INPUT'||t==='TEXTAREA')return;if(!onLockOk())return;e.preventDefault();mmSnd('ok');onLockToggle()},true)})();

function pingMs(){
 if(ON.rtt>0)return ON.rtt|0;
 return 0;
}
var LB={on:0,tab:'kills',kills:[],gold:[],wave:[],dw:[],got:0},bestWave=0;
(function(){try{bestWave=Math.max(0,Math.round(+localStorage.getItem('stixelshot.bestwave')||0))}catch(e){}})();
function bestWaveSave(w){if((w|0)>bestWave){bestWave=w|0;try{localStorage.setItem('stixelshot.bestwave',String(bestWave))}catch(e){}}}
function lbId(){
 var k='stixelshot.lbid',v='';
 try{v=localStorage.getItem(k)||''}catch(e){}
 if(!v){v='p'+Math.random().toString(36).slice(2,10)+Date.now().toString(36);try{localStorage.setItem(k,v)}catch(e){}}
 return v;
}
function lbSync(){
 if(!ON.ws||ON.ws.readyState!==1)return;
 try{ON.ws.send(JSON.stringify({t:'lb_set',id:lbId(),n:nsan(uname)||'PLAYER',k:KILLS.t|0,g:gold|0,w:bestWave|0,dw:(DWV&&DWV.best)|0,pf:myProf()}))}catch(e){}
}
function lbRender(){
 var box=$('lblist');if(!box)return;
 $('lbtk').classList.toggle('on',LB.tab==='kills');
 $('lbtg').classList.toggle('on',LB.tab==='gold');
 if($('lbtw'))$('lbtw').classList.toggle('on',LB.tab==='wave');
 if($('lbtd'))$('lbtd').classList.toggle('on',LB.tab==='dw');
 var arr=LB.tab==='kills'?LB.kills:LB.tab==='gold'?LB.gold:LB.tab==='wave'?LB.wave:LB.dw,me=nsan(uname).toUpperCase(),myId=lbId();
 if(!LB.got){box.innerHTML='<div class="emp">LOADING LEADERBOARD...</div>';return}
 if(!arr.length){box.innerHTML='<div class="emp">NO SCORES YET - SET A USERNAME IN PROFILE AND PLAY!</div>';return}
 box.innerHTML='';
 arr.forEach(function(r,i){
  var isMe=(r.id&&r.id===myId)||(me&&r.n===me);
  var d=document.createElement('div');d.className='lbr'+(isMe?' you':'');
  d.title='CLICK TO VIEW PROFILE';
  var val=LB.tab==='kills'?fmtG(r.v)+' KILLS':LB.tab==='gold'?fmtG(r.v)+' GOLD':LB.tab==='wave'?'WAVE '+fmtG(r.v):fmtG(r.v)+' WINS';
  d.innerHTML='<b>#'+(i+1)+'</b><span></span><em>'+val+'</em>';
  d.querySelector('span').textContent=r.n;
  d.onclick=function(){var pf=pfSan(r.pf);if(!pf){toast('PROFILE NOT AVAILABLE');try{sfx('locked')}catch(e){}return}mmSnd('ok');pvShowData(r.n,pf)};
  box.appendChild(d);
 });
}
function lbOpen(){
 LB.on=1;LB.got=0;$('lbmod').classList.remove('hide');lbRender();
 srvEnsure(function(ws){
  if(!ws||ws.readyState!==1){$('lblist').innerHTML='<div class="emp">COULD NOT REACH SERVER</div>';return}
  lbSync();
  try{ws.send(JSON.stringify({t:'lb_get'}))}catch(e){}
 });
}
function lbClose(){LB.on=0;$('lbmod').classList.add('hide');try{mmSnd('back')}catch(e){}}
var OCM={on:0,tok:0};
function ocmOpen(){
 if(ON.ws&&ON.ws.readyState===1){mmGo(function(){mmShow('onmode')});return}
 OCM.on=1;$('onconnmod').classList.remove('hide');ocmTry();
}
function ocmTry(){
 var tok=++OCM.tok;
 $('ocmt').textContent='CONNECTING TO ONLINE SERVERS...';
 $('ocmp').textContent='WAKING UP THE SERVER - THIS MAY TAKE A FEW SECONDS';
 $('ocmr').classList.add('hide');$('ocmr').classList.remove('sel');
 $('ocmc').textContent='CANCEL';$('ocmc').classList.add('sel');
 srvEnsure(function(ws){
  if(!OCM.on||tok!==OCM.tok)return;
  if(ws&&ws.readyState===1){OCM.on=0;$('onconnmod').classList.add('hide');mmGo(function(){mmShow('onmode')});return}
  $('ocmt').textContent='COULD NOT CONNECT TO SERVER';
  $('ocmp').textContent='THE SERVER MAY BE WAKING UP OR UNREACHABLE';
  $('ocmr').classList.remove('hide');$('ocmr').classList.add('sel');
  $('ocmc').textContent='BACK';$('ocmc').classList.remove('sel');
 });
}
function ocmClose(){OCM.on=0;OCM.tok++;$('onconnmod').classList.add('hide');try{mmSnd('back')}catch(e){}}
(function(){
 if($('lbtk'))$('lbtk').onclick=function(){LB.tab='kills';mmSnd('mv');lbRender()};
 if($('lbtg'))$('lbtg').onclick=function(){LB.tab='gold';mmSnd('mv');lbRender()};
 if($('lbtw'))$('lbtw').onclick=function(){LB.tab='wave';mmSnd('mv');lbRender()};
 if($('lbtd'))$('lbtd').onclick=function(){LB.tab='dw';mmSnd('mv');lbRender()};
 if($('lbx'))$('lbx').onclick=lbClose;
 if($('ocmr'))$('ocmr').onclick=function(){mmSnd('ok');ocmTry()};
 if($('ocmc'))$('ocmc').onclick=ocmClose;
 addEventListener('keydown',function(e){if(OCM.on&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();ocmClose();return}if(LB.on&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();lbClose()}},true);
})();
function pingUi(){
 var el=$('pinghud');if(!el)return;
 var show=!!(run&&NET.on);
 el.classList.toggle('hide',!show);
 var ms=pingMs(),txt=ms>0?('PING '+ms+' MS'):'';
 if(show){
  el.textContent=ms>0?('PING '+ms+' MS'):'PING --';
  el.style.color=ms<=0?'#c2c3c7':ms<80?'#00e436':ms<160?'#ffec27':'#ff004d';
 }
 if(ON.role&&txt){$('onping').textContent=txt;onBar()}
}
setInterval(pingUi,1000);
// ---- connecting (Dedicated Node.js WebSocket Server): all players connect as guests
function srvConn(){
 var c={open:true,send:function(d){
  if(!c.open||!ON.ws||ON.ws.readyState!==1)return;
  try{ON.ws.send(JSON.stringify(d))}catch(e){}
 },close:function(){c.open=false}};
 return c;
}
function onWireGuestOpen(my){
 if(my!==ON.id)return;clearTimeout(ON.tmr);fmDone();onSet('CONNECTED! WAITING FOR THE HOST TO START...');mmSnd('go');ON.sel='gun';onSendHi();onRender();onToSetup()
}

var DIR={cache:[],got:0,fails:0,t:0,findCb:null,wait:[],busy:0,pingT:0};
function dirClean(r){if(!r||typeof r!=='object'||typeof r.c!=='string'||!/^[A-Z0-9]{5}$/.test(r.c))return null;var mp=Math.round(+r.map);return{c:r.c,m:r.m==='duel'?'duel':'endless',map:(mp>=0&&mp<MAPS.length)?mp:0,n:Math.max(1,Math.min(8,Math.round(+r.n)||1)),g:r.g?1:0,q:r.q?1:0,qs:Math.max(0,Math.min(5,Math.round(+r.qs)||0)),qw:Math.max(0,Math.min(99999,Math.round(+r.qw)||0)),ts:Date.now()}}
function dirSet(l){DIR.cache=l.slice(0,40).map(dirClean).filter(Boolean).sort(function(a,b){return ((a.n>=8)-(b.n>=8))||(b.n-a.n)});DIR.got=1;DIR.fails=0;var fcb=DIR.findCb;if(fcb){DIR.findCb=null;fcb(DIR.cache.slice())}onRooms()}
function phFlush(ok){var w=DIR.wait;DIR.wait=[];DIR.busy=0;w.forEach(function(fn){try{fn(ok?ON.ws:null)}catch(e){}})}
function srvEnsure(cb){
 if(ON.ws&&ON.ws.readyState===1){cb(ON.ws);return}
 DIR.wait.push(cb);
 if(DIR.busy)return;
 DIR.busy=1;
 var ws;
 try{ws=new WebSocket(SRV_URL)}catch(e){DIR.fails++;phFlush(false);return}
 ON.ws=ws;
 var to=setTimeout(function(){if(ws.readyState!==1){try{ws.close()}catch(e){}DIR.fails++;phFlush(false)}},25000);
 ws.onopen=function(){
  clearTimeout(to);DIR.fails=0;
  clearInterval(DIR.pingT);
  DIR.pingT=setInterval(function(){if(ws.readyState===1)try{ws.send(JSON.stringify({t:'ping',s:Date.now()}))}catch(e){}},2000);
  try{ws.send(JSON.stringify({t:'ping',s:Date.now()}))}catch(e){}
  lbSync();
  phFlush(true);
 };
 ws.onmessage=function(ev){
  var d;try{d=JSON.parse(ev.data)}catch(e){return}
  if(!d||typeof d!=='object')return;
  if(d.t==='pong'){ON.rtt=Math.max(0,Date.now()-d.s);return}
  if(d.t==='rooms'&&Array.isArray(d.l)){dirSet(d.l);return}
  if(d.t==='lb'){LB.kills=d.kills||[];LB.gold=d.gold||[];LB.wave=d.wave||[];LB.dw=d.dw||[];LB.got=1;lbRender();return}
  if(d.t==='hosted'){
   clearTimeout(ON.tmr);fmDone();ON.up=true;ON.peer=ws;ON.conn=srvConn();ON.code=d.code;
   $('oncode').textContent=ON.code;onSet('WAITING FOR PLAYERS TO JOIN...');ON.sel='mode';onRender();onToSetup();return;
  }
  if(d.t==='joined'){
   ON.peer=ws;ON.conn=srvConn();ON.code=d.code;onWireGuestOpen(ON.id);return;
  }
  if(d.t==='role'&&d.leader){
   ON.role='host';ON.up=true;if(dwOn===2)dwOn=1;onRender();return;
  }
  if(d.t==='rej'){onFail({type:d.why||'notfound'});return}
  if(d.t==='lob'){
   ON.wait=0;ON.lob=d;
   if(ON.role==='host'){
    var pl=d.pl||[wi],nm=d.nm||[nsan(uname)],pf=d.pf||[myProf()],vt=d.vt||[-1];
    ON.G=[];
    for(var k=1;k<pl.length;k++)ON.G.push({ok:true,wi:pl[k]|0,sk:0,bs:0,n:nm[k]||'',pf:pf[k]||null,mv:vt[k]!==undefined?vt[k]:-1,c:srvConn()});
    if(!NET.on){if(dwOn===1&&mmS==='duel'){if(dwStep!==0){ON._fromLob=1;dwRender();ON._fromLob=0}}else onRender();onBar()}
    return;
   }
  }
  netMsgGuest(d);
 };
 ws.onclose=function(){
  clearTimeout(to);clearInterval(DIR.pingT);
  if(ON.ws===ws)ON.ws=null;
  if(DIR.wait.length){DIR.fails++;phFlush(false)}
  if(ON.role==='host'||ON.role==='join'){
   if(ON.up||(ON.conn&&ON.conn.open))onErr('DISCONNECTED','THE CONNECTION TO THE SERVER DROPPED');
   else onFail();
  }
 };
 ws.onerror=function(){};
}
function phEnsure(cb){srvEnsure(cb)}
function dirPoll(){srvEnsure(function(ws){if(ws&&ws.readyState===1)try{ws.send(JSON.stringify({t:'list'}))}catch(e){}})}
function dirReg(){onLobPush()}
function dirUnreg(){}
function dirStart(){if(!DIR.t)DIR.t=setInterval(function(){if(mmS==='online'&&!ON.role)dirPoll()},4000);dirPoll()}
function onRooms(){if(mmS==='online'&&!ON.role)onRender()}

function dirGet(cb){
 var done=0,to=setTimeout(function(){if(!done){done=1;DIR.findCb=null;cb(null)}},7000);
 srvEnsure(function(ws){
  if(!ws||ws.readyState!==1){if(!done){done=1;clearTimeout(to);cb(null)}return}
  DIR.findCb=function(l){if(done)return;done=1;clearTimeout(to);cb(l)};
  try{ws.send(JSON.stringify({t:'list'}))}catch(e){}
 });
}
function fmPick(l){var ok=(l||[]).filter(function(r){return !r.g&&!FM.bad[r.c]&&(CQ.on?(r.qs===CQ.sz&&(r.qw|0)===cqWk()&&r.n<cqNeed(CQ.sz)):(!r.qs&&r.n<(r.m==='endless'?4:8)))});
 var q=ok.filter(function(r){return r.q}),pool=q.length?q:ok;return pool.length?pool[Math.floor(Math.random()*pool.length)]:null}
function fmStop(){FM.on=0;FM.joining=0;FM.mm=0;FM.id++;FM.tries=0;FM.dfail=0;FM.rechecked=0;FM.cur='';FM.bad={};clearTimeout(FM.t);DIR.findCb=null}
function fmDone(){if(!FM.on&&!FM.joining)return;FM.on=0;FM.joining=0;clearTimeout(FM.t)}
function fmJoinFail(){if(FM.cur)FM.bad[FM.cur]=1;FM.joining=0;if(++FM.tries>5)return false;
 var my=FM.id;onStop();onClearErr();onSet('ROOM UNAVAILABLE - SEARCHING AGAIN...');onRender();FM.t=setTimeout(function(){fmSearch(my)},700);return true}
function fmSearch(my){if(my!==FM.id||!FM.on)return;onSet('SEARCHING FOR A GAME...');
 dirGet(function(l){if(my!==FM.id||!FM.on)return;
  if(l===null){if(++FM.dfail<4){FM.t=setTimeout(function(){fmSearch(my)},1500);return}l=[]}
  var r=fmPick(l);
  if(r){FM.cur=r.c;FM.joining=1;FM.rechecked=0;onSet('MATCH FOUND! JOINING ROOM '+r.c+'...');onJoin(r.c);return}
  if(!FM.rechecked){FM.rechecked=1;FM.t=setTimeout(function(){fmSearch(my)},600+Math.random()*1800);return}
  fmHost()})}
function fmHost(){FM.on=0;FM.mm=1;if(ON.lock){ON.lock=false;onLockUi()}onSet('NO ONE WAITING - OPENING A ROOM FOR THE NEXT PLAYER...');onHost();if(CQ.on)cqHostInit()}
function onFind(){if(FM.on){fmStop();onStop();mmGo(function(){mmShow('onmode')});return}
 onStop();onClearErr();fmStop();FM.on=1;var my=FM.id;onSet('SEARCHING FOR A GAME...');onRender();fmSearch(my)}
function onHost(){
 onStop();onClearErr();var my=ON.id;ON.role='host';ON.cfg.m=gmode;ON.cfg.map=mapSel;ON.up=false;onSet('CONNECTING TO SERVER...');onRender();
 ON.tmr=setTimeout(function(){if(my===ON.id)onFail()},12000);
 srvEnsure(function(ws){
  if(my!==ON.id)return;if(!ws||ws.readyState!==1)return onFail();
  var vis=ON.lock||!!(CQ.on&&!CQ.q);
  try{ws.send(JSON.stringify({t:'host',lock:vis,cfg:ON.cfg,q:FM.mm?1:0,qs:CQ.on?CQ.sz:0,qw:(CQ.on&&CQ.w)?mutWeek()+1:0,hi:{wi:wi,sk:skinSel,bs:bskSel,n:uname,pf:myProf(),mv:(ON.myMv>=0?ON.myMv:-1),lo:loOk(0)}}))}catch(e){onFail(e)}
 });
}
function onJoin(cc){
 var code=(typeof cc==='string'?cc:$('oncodein').value).trim().toUpperCase();if(code.length<5){toast('ENTER THE 5 LETTER CODE');sfx('locked');return}
 onStop();onClearErr();var my=ON.id;ON.role='join';onSet('CONNECTING TO SERVER...');onRender();
 ON.tmr=setTimeout(function(){if(my===ON.id)onFail()},12000);
 srvEnsure(function(ws){
  if(my!==ON.id)return;if(!ws||ws.readyState!==1)return onFail();
  onSet('FINDING ROOM '+code+'...');
  try{ws.send(JSON.stringify({t:'join',code:code,hi:{wi:wi,sk:skinSel,bs:bskSel,n:uname,pf:myProf(),mv:(ON.myMv>=0?ON.myMv:-1),lo:loOk(0)}}))}catch(e){onFail(e)}
 });
}

// ---- messages
function netCleanIn(o){var m=o.mv>0?1:o.mv<0?-1:0,a=o.av>0?1:o.av<0?-1:0,an=(typeof o.ang==='number'&&isFinite(o.ang))?Math.max(-7,Math.min(7,o.ang)):null;return{mv:m,jump:o.jump?1:0,av:a,sh:o.sh?1:0,rl:o.rl?1:0,dash:o.dash?1:0,ab1:o.ab1?1:0,ab2:o.ab2?1:0,ang:an}}
function netMsgHost(d,g){var t=d.t;if(g)g.inT=performance.now();
 if(t==='ping'){try{g.c.send({t:'pong',s:d.s})}catch(e){}g.rtt=Math.max(0,Math.min(9999,+d.r||0));var m=0;onOpenG().forEach(function(x){m=Math.max(m,x.rtt)});$('onping').textContent=m?'PING '+m+' MS':'';onBar()}
 else if(t==='hi'){var w=Math.round(+d.wi),sk=Math.round(+d.sk),bs=Math.round(+d.bs);g.wi=(w>=0&&w<WEAPONS.length)?w:0;g.sk=(sk>=0&&sk<SKINS.length)?sk:0;g.bs=(bs>=0&&bs<BSKINS.length)?bs:0;g.n=nsan(d.n);g.pf=pfSan(d.pf);var mv_=Math.round(+d.mv);g.mv=(mv_>=0&&mv_<MAPS.length)?mv_:-1;if(!NET.on)onLobSend()}
 else if(t==='in'&&NET.on&&NET.role==='host'){if(d.o&&typeof d.o==='object'){g.inp=netCleanIn(d.o);g.inT=performance.now()}}
 else if(t==='leave'&&NET.on&&NET.role==='host')netGuestLeft(g)}
function netMsgGuest(d){var t=d.t;
 if(t==='pong'){ON.rtt=Math.max(0,Date.now()-d.s);$('onping').textContent='PING '+ON.rtt+' MS';onBar()}
 else if(t==='kf'){kfShow(d.d)}
 else if(t==='wait'){ON.wait=1;onSet('LOBBY JOINED - WAITING FOR GAME TO END');toast('LOBBY JOINED - WAITING FOR GAME TO END');onBar();if(dwOn===2&&mmS==='duel')dwRender();else onRender()}
 else if(t==='lob'){ON.wait=0;ON.lob=d;if(!NET.on){if(dwOn===2&&mmS==='duel')dwRender();else onRender()}}
 else if(t==='rej')onErr(d.why==='busy'?'MATCH IN PROGRESS':'ROOM IS FULL',d.why==='busy'?'WAIT FOR THE MATCH TO END, THEN TRY AGAIN':'THIS ROOM ALREADY HAS 8 PLAYERS');
 else if(t==='go'&&!NET.on)netJoinStart(d);
 else if(t==='map'&&NET.on&&NET.role==='join')netGotMap(d);
 else if(t==='s'&&NET.on&&NET.role==='join'){try{netApply(d)}catch(e){}}
 else if(t==='gold'&&NET.on&&NET.role==='join'){var n=Math.round(+d.n);if(n>0&&n<=100000)addGold(n)}
 else if(t==='end'&&NET.on&&NET.role==='join')netGotEnd(d)}

// ---- host: start a match with everyone in the room
function r1(v){return Math.round((v||0)*10)/10}
function netHostGo(){
 if(ON.role!=='host'||NET.on||(mmS!=='online'&&!(dwOn===1&&mmS==='duel')))return;
 if(CQ.on)cqPre();
 var G=onOpenG();
 var real=dwOn===1;if(real)onSlots();var C=real?onCfgNow():ON.cfg,endl=C.m==='endless',cap=endl?4:8,nh=1+G.length,nc=Math.max(0,Math.min(C.cpu|0,cap-nh)),n=nh+nc;if(endl&&nh>4){toast('ENDLESS CO-OP IS UP TO 4 PLAYERS - SWITCH TO DUEL');sfx('locked');return}if(!endl&&n<2){nc=1;n=2}
 var vw=voteWinner(n);if(vw>=0){C.map=vw;if(real)selMap(vw);else ON.cfg.map=vw;try{toast('MAP VOTE: '+MAPS[vw].n.toUpperCase()+' WINS')}catch(e){}}
 if(!mapOk(C.map,n)){var fm=mapFirstOk(n,C.map);C.map=fm;if(real)selMap(fm);else ON.cfg.map=fm}
 C.cpu=nc;C.mu=(mutQ()?MUTS.indexOf(mutCur()):-1);
 if(ON.ws&&ON.ws.readyState===1){try{ON.ws.send(JSON.stringify({t:'start',cfg:C}))}catch(e){}}
}
function netSendMap(){NET.G.forEach(function(g){if(g.left)return;try{g.c.send({t:'map',map:mapSel,WW:WW,WB:WB,plats:plats})}catch(e){}})}
function netGold(slot,n){var g=NET.G[slot-1];if(g&&!g.left&&g.c.open)try{g.c.send({t:'gold',n:n})}catch(e){}}
function netEnt(e,k,nowT){var isP=e===P;if(!e.nid)e.nid=++NET.nid;
 var fl=(e.dead?1:0)|(e.fin?2:0)|(e.gone?4:0)|(e.g?8:0)|((e.hum||isP)?16:0)|(e.eb?32:0)|(e.dh?64:0)|(e.pc?128:0),u=isP?0:((e.cpu||e.hum)?e.id:-1);
 return[e.nid,k,u,Math.round(e.x),Math.round(e.y),Math.round(e.vx||0),Math.round(e.vy||0),e.hp>0?Math.ceil(e.hp):0,e.mx||100,e.dir>0?1:-1,Math.round((e.ang||0)*100),Math.round((e.t||0)*20),fl,
  Math.round((e.dsh||0)*100),Math.round(Math.max(0,e.mf||0)*100),Math.round((e.md||0)*100),Math.round((isP?reloading:(e.rel||0))*100),isP?ammo[wi]:(e.am||0),isP?wi:(e.gk||0),Math.round((e.nh||0)*10),Math.round((e.dT||0)*10),Math.round((e.rvp||0)*100),
  e.acT?Math.max(0,Math.round(e.acT-nowT)):0,e.tm===undefined?0:e.tm,k===1?(e.col||(e.team?'#29adff':'#ff004d')):'',e.ug?UPK_L.map(function(q){return e.ug[q]|0}).join('.'):'',Math.round((e.gup||0)*100),e.schg?Math.round((e.sch||0)*10)+1:0,
  ((e.abI>0?1:0)|(e.ghT>0?2:0)|(e.odT>0?4:0)|(e.spT>0?8:0)|(e.slm>0?16:0)|(e.abHl>0?32:0)),Math.round((e.jpT!==undefined?e.jpT:0)*10)]}
function ablSnap(){
 if(!ablActive())return null;
 var cds={};
 ablUsers().forEach(function(u){var a=ab(u);cds[ablKey(u)]={p:a.pick,c:a.cd.map(function(v){return Math.round((v||0)*10)/10})}});
 return{
  g:ABL.g.map(function(g){return[Math.round(g.x),Math.round(g.y),g.k|0,Math.round(g.f*100)]}),
  tu:ABL.turs.map(function(T){return[Math.round(T.x),Math.round(T.y),Math.round((T.ang||0)*100),Math.round(T.t*10),(T.o&&T.o.col)||'']}),
  mn:ABL.mines.map(function(m){return[Math.round(m.x),Math.round(m.y),m.arm>0?1:0,(m.o&&m.o.col)||'']}),
  tr:ABL.traps.map(function(m){return[Math.round(m.x),Math.round(m.y),m.arm>0?1:0,m.cl>0?1:0,(m.o&&m.o.col)||'']}),
  st:ABL.stas.map(function(T){return[Math.round(T.x),Math.round(T.y),Math.round(T.t*10)]}),
  fi:ABL.fires.map(function(F){return[Math.round(F.x),Math.round(F.y),F.w|0,Math.round(F.t*10)]}),
  dr:ABL.drones.map(function(D){return[Math.round(D.x),Math.round(D.y),Math.round((D.ang||0)*100),Math.round(D.ph*10),Math.round(D.t*10),(D.o&&D.o.col)||'']}),
  wl:ABL.wells.map(function(W){return[Math.round(W.x),Math.round(W.y),W.R|0,Math.round(W.t*10)]}),
  fx:ABL.fx.map(function(f){return[Math.round(f.x),Math.round(f.y),Math.round(f.t*100),Math.round(f.d*100),f.r|0,f.c|0]}),
  cd:cds
 };
}
function ablApply(ab0){
 if(!ab0)return;
 ABL.g=(ab0.g||[]).map(function(g){return{x:g[0],y:g[1],k:g[2],f:g[3]/100}});
 ABL.turs=(ab0.tu||[]).map(function(T){return{x:T[0],y:T[1],ang:T[2]/100,t:T[3]/10,o:{col:T[4]}}});
 ABL.mines=(ab0.mn||[]).map(function(m){return{x:m[0],y:m[1],arm:m[2],o:{col:m[3]}}});
 ABL.traps=(ab0.tr||[]).map(function(m){return{x:m[0],y:m[1],arm:m[2],cl:m[3],o:{col:m[4]}}});
 ABL.stas=(ab0.st||[]).map(function(T){return{x:T[0],y:T[1],t:T[2]/10}});
 ABL.fires=(ab0.fi||[]).map(function(F){return{x:F[0],y:F[1],w:F[2],t:F[3]/10}});
 ABL.drones=(ab0.dr||[]).map(function(D){return{x:D[0],y:D[1],ang:D[2]/100,ph:D[3]/10,t:D[4]/10,o:{col:D[5]}}});
 ABL.wells=(ab0.wl||[]).map(function(W){return{x:W[0],y:W[1],R:W[2],t:W[3]/10}});
 ABL.fx=(ab0.fx||[]).map(function(f){return{x:f[0],y:f[1],t:f[2]/100,d:f[3]/100,r:f[4],c:f[5]}});
 if(ab0.cd&&P){
  var mc=ab0.cd[NET.me];
  if(mc){var a=ab(P);if(Array.isArray(mc.p))a.pick=mc.p.slice();if(Array.isArray(mc.c))a.cd=mc.c.slice();ablTrayUi()}
 }
}
function netHostSnap(){
 if(!NET.on||NET.role!=='host'||!run)return;
 var G=NET.G.filter(function(g){return !g.left&&g.c&&g.c.open});if(!G.length)return;
 var nowT=performance.now(),endl=gmode==='endless',i,E=[],B=[],Pt=[],C;
 E.push(netEnt(P,1,nowT));for(i=0;i<allies.length;i++)E.push(netEnt(allies[i],1,nowT));for(i=0;i<foes.length;i++)E.push(netEnt(foes[i],endl?0:1,nowT));
 for(i=0;i<bul.length;i++){var b=bul[i];if(b.sl&&!b.ws)continue;B.push([Math.round(b.x),Math.round(b.y),Math.round(b.vx),Math.round(b.vy),b.team?1:0,b.ws||0,Math.round(Math.max(0,b.life)*100),b.fm?1:0,b.ac?1:0,b.sn?1:0,b.rk?1:0,b.pk?1:0,b.rz?1:0,b.sek?1:0,b.gl?1:0])}
 for(i=0;i<parts.length&&Pt.length<80;i++){var p=parts[i];if(p.s)continue;p.s=1;Pt.push([Math.round(p.x),Math.round(p.y),Math.round(p.vx),Math.round(p.vy),Math.round(p.l*100),p.c,p.w||6,p.k?1:0,p.ns?1:0])}
 C=corpses.map(function(k){var bx=Math.round(k.x),by=Math.round(k.y),pp=null;if(k.rg){pp=[];k.rg.p.forEach(function(p){pp.push(Math.round((p.x-bx)*2)/2,Math.round((p.y-by)*2)/2)})}return[bx,by,Math.round(k.rot*100),k.d,k.col,k.lay?1:0,Math.round(k.pool),(k.o&&k.o.nid)||0,pp,k.bs|0,k.sk|0,k.rg?k.rg.cut:0]});
 var s={t:'s',tl:(tlOn()?Math.ceil(tlRem):-1),sd:(tlSD?1:0),n:NET.seq,e:E,b:B,p:Pt,c:C,lm:limbs.slice(0,40).map(function(l){var r=function(v){return Math.round(v*2)/2},p=l.p;return[r(p[0].x),r(p[0].y),r(p[1].x),r(p[1].y),r(p[2].x),r(p[2].y),l.li,l.w,l.col,l.bs|0,l.dr|0]}),sc:sc.slice(0,np),kl:kl.slice(0,np),al:asl.slice(0,np),rnd:rnd,w:wave,bn:banner,cd:cdText,cT:Math.round(countT*100),rt:Math.round(roundT*100),ke:((rwin||killE)&&(rwin||killE).nid)||0,sk:Math.round(shake*100),m:MD.map(function(m){return[m.x,Math.round(m.y),m.ty,Math.max(0,DK_ID.indexOf(m.k))]}),fx:FXL,pl:POOLS.map(function(q){return[Math.round(q.x),Math.round(q.y),q.w,Math.round(q.t*10)]}),dz:DOOR.s,dq:Math.round(DOOR.o*100),ic:iceSnap(),uc:skySnap(),lv:lavaSnap(),bt:boatSnap(),cr:craneSnap(),sk:shockSnap(),hl:HELI?[Math.round(HELI.x),Math.round(HELI.y),HELI.dir,Math.round(HELI.t*100),Math.round(HELI.hy),Math.round(HELI.spd),HELI.pat?1:0]:0,q:NET.q.splice(0,24),ab:ablSnap()};
 G.forEach(function(g){var dc=g.c.dataChannel;if(dc&&dc.bufferedAmount>150000)return;try{g.c.send(s)}catch(e){}})}
setInterval(netHostSnap,28);
// a guest left mid-match: a CPU takes over their fighter. If nobody is left, the match ends.
function netGuestLeft(g){
 if(g.left)return;g.left=true;var slot=NET.G.indexOf(g)+1;if(slot<1)return;
 [P].concat(allies,foes).forEach(function(e){if(e.net===slot){e.net=0;e.hum=0}});hum[slot]=0;
 toast('PLAYER '+(slot+1)+' LEFT - A CPU TAKES OVER')}
function netCleanup(){
 if(!NET.on)return;cqRestore();NET.tlg=0;var b=NET.bak,i;NET.on=false;NET.role='';run=false;paused=false;hidePause();try{stopMusic()}catch(e){}
 if(b){for(i=0;i<8;i++){hum[i]=b.hum[i];tms[i]=b.tms[i];hgun[i]=b.hgun[i];dfs[i]=b.dfs[i]}revDuel=b.rv;duelFF=!!b.ff;gmode=b.gm;np=b.np;npD=b.npD;npE=b.npE;wi=b.wi;mapSel=b.map;try{mapBg(mapSel)}catch(e){}layout()}
 ammo=MAG.slice();reloading=0;corpses=[];stains=[];bul=[];parts=[];foes=[];allies=[];banner='';cdText='';countT=0;freeze=false;roundT=0;NET.E={};NET.G=[];
 $('ehud').classList.add('hide');try{pick(wi)}catch(e){}saveSet();hbUi();try{menuMusicOn()}catch(e){}}
// the match is over (round limit reached / everyone down): tell everyone how it went and go back to the room
function netEnd(){
 var msg,G=NET.G;
 if(gmode==='duel'){var m=Math.max.apply(null,sc.slice(0,np)),wi0=sc.indexOf(m),wt=stkOn()?STK.wt:tms[wi0];G.forEach(function(g,j){if(!g.left&&tms[j+1]===wt)netGold(j+1,WIN_G)});
  msg=mwTitle()+' THE MATCH!\n'+sc.slice(0,np).map(function(v,j){return nm2(j)+' '+v}).join('   ')}
 else{var ks=[];for(var i=0;i<1+G.length;i++)ks.push(nm2(i)+' '+kl[i]+' (A '+asl[i]+')');msg='GAME OVER - YOU REACHED WAVE '+wave+'\nKILLS: '+ks.join('   ')}
 G.forEach(function(g){if(!g.left)try{g.c.send({t:'end',msg:msg})}catch(e){}});
 var gd=runGold>0?'\n+'+fmtG(runGold)+' GOLD EARNED':'';
 netCleanup();onBackToRoom(msg+gd);sfx('wave')}
function netGotEnd(d){
 var msg=String(d.msg||'THE MATCH ENDED').slice(0,200)+(runGold>0?'\n+'+fmtG(runGold)+' GOLD EARNED':'');
 netCleanup();onBackToRoom(msg)}
function netQuit(){
 if(NET.role==='host'){NET.G.forEach(function(g){if(!g.left)try{g.c.send({t:'end',msg:'THE HOST LEFT THE MATCH'})}catch(e){}})}else{try{ON.conn.send({t:'leave'})}catch(e){}}
 netCleanup();onBackToRoom('YOU LEFT THE MATCH')}
addEventListener('keydown',function(e){if(NET.on&&run&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();netQuit()}},true);
// host: drop guests that stopped sending anything (closed laptop, dead connection)
setInterval(function(){if(!NET.on||NET.role!=='host')return;var n=performance.now();NET.G.forEach(function(g){if(!g.left&&n-g.inT>7000)netGuestLeft(g)})},1000);

// ---- guest side: build the match from what the host says, then just draw it
function netJoinStart(m){
 var i;if(CQ.on)cqHide();NET.bak={hum:hum.slice(),tms:tms.slice(),rv:revDuel,ff:duelFF,sty:duelStyle,gm:gmode,np:np,npD:npD,npE:npE,wi:wi,map:mapSel,hgun:hgun.slice(),dfs:dfs.slice()};
 NET.on=true;NET.role='join';NET.me=m.me|0;NET.mu=(m.mu>=0&&MUTS[m.mu|0])?(m.mu|0):-1;NET.cos=m.cos||[];NET.nms=(m.nms||[]).map(nsan);NET.E={};NET.seqSeen=-1;NET.last=performance.now();NET.lastIn='';NET.lastInT=0;NET.uiT=0;NET.rt=0;NET.ke=0;NET.lastHp=100;NET.dirty=false;NET.snap=true;
 gmode=m.m==='duel'?'duel':'endless';np=Math.max(1,Math.min(8,m.np|0));
 for(i=0;i<8;i++){hum[i]=(m.hum&&m.hum[i])?1:0;tms[i]=(m.tms&&m.tms[i]!==undefined)?m.tms[i]:i}
 revDuel=!!m.rv;duelStyle=m.sty?'stocks':'rounds';if(gmode==='duel')npD=np;else npE=np;
 foes=[];allies=[];bul=[];parts=[];corpses=[];stains=[];P=mk(0,GY,1);P.id=NET.me;P.hum=1;run=false;
 loadMap(m.map);WW=m.WW;WB=m.WB;plats=m.plats;camMin=W/WW;
 sc=[0,0,0,0,0,0,0,0];kl=[0,0,0,0,0,0,0,0],asl=[0,0,0,0,0,0,0,0];rnd=1;toSpawn=0;paused=false;hidePause();govAbort();ac();startMusic();ammo=MAG.slice();reloading=0;deadT=0;shake=0;kills=0;wave=1;runGold=0;
 run=true;$('msg').classList.add('hide');mmHide();last=performance.now();freeze=false;roundT=0;banner='';countT=0;goT=0;cdText='';EH=[];$('ehud').classList.add('hide');
 try{ablClear();LO[NET.me]=loOk(0);ab(P).pick=LO[NET.me].slice();ablTrayUi()}catch(e){}
 if(NET.mu>=0)setTimeout(function(){try{toastL(mutTxt(NET.mu),4500)}catch(e){}},700);
 requestAnimationFrame(netLoop)}
function netGotMap(d){mapSel=d.map|0;try{mapBg(mapSel)}catch(e){}WW=d.WW;WB=d.WB;plats=d.plats;camMin=W/WW;stains=[];bul=[];parts=[]}
function netNewRound(){
 corpses.forEach(function(c){if(bloodOn&&c.lay&&c.pool>0){stains.push({x:c.x,y:c.y+1,w:c.pool+8,h:5,c:'#7e2553',cr:c.cr||0});stains.push({x:c.x,y:c.y-2,w:c.pool,h:3,c:'#ff004d',cr:c.cr||0})}});corpses=[];if(stains.length>500)stains.splice(0,stains.length-500);
 bul=[];parts=[];killE=null;allies=[];foes=[];NET.E={};NET.dirty=true;NET.snap=true;
 P=mk(0,GY,1);P.id=NET.me;P.hum=1;NET.lastHp=100;ammo=MAG.slice();reloading=0}
function netDec(a){return{i:a[0],k:a[1],u:a[2],x:a[3],y:a[4],vx:a[5],vy:a[6],hp:a[7],mx:a[8],dir:a[9],ang:a[10]/100,t:a[11]/20,fl:a[12],dsh:a[13]/100,mf:a[14]/100,md:a[15]/100,rel:a[16]/100,am:a[17],gk:a[18],nh:a[19]/10,dT:a[20]/10,rvp:a[21]/100,acT:a[22],tm:a[23],col:a[24],ug:a[25],gu:(a[26]||0)/100,sg:a[27]?1:0,sch:a[27]?(a[27]-1)/10:0,abf:a[28]|0,jpt:(a[29]||0)/10}}
function netMake(a){var e;
 if(a.u===NET.me&&a.k===1){e=P;e.x=a.x;e.y=a.y}
 else if(a.k===1){e=mk(a.x,a.y,gmode==='endless'?1:0);e.cpu=1;e.id=a.u;NET.dirty=true}
 else e=mk(a.x,a.y,0);
 var cs=a.u>=0?NET.cos[a.u]:null;if(cs){e.skn=cs[0];e.bsk=cs[1]}
 e.tx=a.x;e.ty=a.y;return e}
function netF(e,a){var now=performance.now();
 var _ohp=e.hp;e.tx=a.x;e.ty=a.y;e.vx=a.vx;e.vy=a.vy;e.hp=a.hp;if(NET.on&&NET.role==='join'&&_ohp>0&&a.hp<_ohp&&_ohp-a.hp>=1&&!e.dead)dmgPop(e,_ohp-a.hp);e.mx=a.mx;e.dir=a.dir;e.ang=a.ang;e.t=a.t;
 e.dead=!!(a.fl&1);e.fin=!!(a.fl&2);e.gone=!!(a.fl&4);e.g=!!(a.fl&8);e.eb=!!(a.fl&32);e.dh=!!(a.fl&64);e.pc=(a.fl&128)?1:0;if(e!==P)e.hum=(a.fl&16)?1:0;
 e.dsh=a.dsh;e.mf=a.mf;e.md=a.md;e.rel=a.rel;e.am=a.am;e.gk=a.gk;e.nh=a.nh;e.dT=a.dT;e.rvp=a.rvp;e.gup=a.gu||0;e.schg=a.sg;e.sch=a.sch;e.acT=a.acT?now+a.acT:0;e.tm=a.tm;if(a.col)e.col=a.col;
 e.abI=(a.abf&1)?1:0;e.ghT=(a.abf&2)?1:0;e.odT=(a.abf&4)?1:0;e.spT=(a.abf&8)?1:0;e.slm=(a.abf&16)?1:0;e.abHl=(a.abf&32)?1:0;e.jpT=a.jpt;
 if(a.ug!==undefined){var uu=a.ug?String(a.ug).split('.'):[];if(uu.length||e.ug){e.ug=e.ug||{};UPK_L.forEach(function(q,qi){e.ug[q]=+uu[qi]||0})}}}
function netApply(s){
 NET.last=performance.now();if(s.tl!==undefined){NET.tlg=s.tl>=0?1:0;if(s.tl>=0){tlRem=s.tl;tlSD=s.sd?1:0}}
 if(s.hl){var hh=s.hl;if(!HELI||!HELI.net)HELI={x:hh[0],y:hh[1],dir:hh[2],t:hh[3]/100,hy:hh[4],spd:hh[5],pat:hh[6]|0,net:1,ln:performance.now()};else{HELI.pat=hh[6]|0;HELI.x+=(hh[0]-HELI.x)*.6;HELI.y=hh[1];HELI.dir=hh[2];HELI.t=hh[3]/100;HELI.hy=hh[4];HELI.spd=hh[5]}}else if(HELI&&HELI.net)HELI=null;
 MD=(s.m||[]).map(function(a){return{k:DK_ID[a[3]|0]||'med',x:a[0],y:a[1],ty:a[2],got:false}});FXL=s.fx||[];POOLS=(s.pl||[]).map(function(a){return{x:a[0],y:a[1],w:a[2],t:a[3]/10}});if(s.dz!==undefined){DOOR.s=s.dz;DOOR.to=s.dq/100}if(s.ic)iceApply(s.ic);if(s.uc)skyApply(s.uc);if(s.lv)lavaApply(s.lv);if(s.bt)boatApply(s.bt);if(s.cr)craneApply(s.cr);if(s.sk)shockApply(s.sk);
 if(s.n!==NET.seqSeen){NET.seqSeen=s.n;netNewRound()}
 var seen={},mAl=[],mFo=[],i,a,e,endl=gmode==='endless';
 for(i=0;i<s.e.length;i++){a=netDec(s.e[i]);e=NET.E[a.i];if(!e){e=netMake(a);NET.E[a.i]=e}netF(e,a);seen[a.i]=1;
  if(e===P)continue;if(a.k===1&&endl)mAl.push(e);else mFo.push(e)}
 for(var k in NET.E)if(!seen[k])delete NET.E[k];
 allies=mAl;foes=mFo;
 if(NET.dirty){NET.dirty=false;buildEh();ui()}
 if(NET.snap){NET.snap=false;for(i=0;i<s.e.length;i++){var q=NET.E[s.e[i][0]];if(q){q.x=q.tx;q.y=q.ty}}camSnap()}
 if(P.hp<NET.lastHp-.5){flash=.15;if(performance.now()-lh>120){lh=performance.now();sfx('hurt')}}NET.lastHp=P.hp;
 wi=P.gk;ammo[wi]=P.am;reloading=P.rel;relMax=RLT[wi]||1;
 var oRK=bul.filter(function(q){return q.rk||q.pk||q.rz||q.gl});bul=s.b.map(function(b){return{x:b[0],y:b[1],vx:b[2],vy:b[3],team:b[4],ws:b[5],sl:b[5]?1:0,life:b[6]/100,fm:b[7]?1:0,ac:b[8]?1:0,sn:b[9]?1:0,rk:b[10]?1:0,pk:b[11]?1:0,rz:b[12]?1:0,sek:b[13]?1:0,gl:b[14]?1:0,l0:.42}});oRK.forEach(function(q){if(!bul.some(function(n){return (n.rk||n.pk||n.rz||n.gl)&&Math.hypot(n.x-q.x,n.y-q.y)<90}))(q.pk?pkFx:q.rz?rzFx:q.gl?glFx:rpgFx)(q.x+q.vx*.02,q.y+q.vy*.02)});
 s.p.forEach(function(p){if(bloodOn||p[8])parts.push({x:p[0],y:p[1],vx:p[2],vy:p[3],l:p[4]/100,c:p[5],w:p[6],k:p[7],ns:p[8]})});
 corpses=s.c.map(function(c){var o={x:c[0],y:c[1],vx:0,vy:0,rot:c[2]/100,d:c[3],col:c[4],lay:!!c[5],pool:c[6],o:NET.E[c[7]]||null},f=c[8],pp,i;if(f&&f.length>=22){pp=[];for(i=0;i+1<f.length;i+=2)pp.push({x:c[0]+f[i],y:c[1]+f[i+1],r:3});o.rg={p:pp,t:0,rest:0,tip:0,cr:0};o.bs=c[9]|0;o.sk=c[10]|0;o.rg.cut=c[11]|0;RG_LG.forEach(function(g,li){if(o.rg.cut&(1<<li)){o.rg.p[g[0]].off=1;o.rg.p[g[1]].off=1}})}return o});
 limbs=(s.lm||[]).map(function(m){return{c:null,li:m[6],w:m[7],col:m[8],bs:m[9],dr:m[10],p:[{x:m[0],y:m[1]},{x:m[2],y:m[3]},{x:m[4],y:m[5]}]}});
 for(i=0;i<s.sc.length;i++){sc[i]=s.sc[i];kl[i]=s.kl[i];asl[i]=s.al?(s.al[i]|0):0}
 rnd=s.rnd;wave=s.w;if(gmode==='endless'&&wave>bestWave)bestWaveSave(wave);banner=s.bn;cdText=s.cd;countT=s.cT/100;NET.rt=s.rt/100;NET.ke=s.ke;shake=Math.max(shake,s.sk/100);
 if(s.ab)try{ablApply(s.ab)}catch(e){}
 s.q.forEach(function(n){sfx(n)})}
function netSendIn(){
 var c=ON.conn;if(!c||!c.open)return;var mv=(keys.d?1:0)-(keys.a?1:0),av=(keys.down?1:0)-(keys.up?1:0),ang=null;
 if(!av&&mouse.used&&!aimKeys&&(!aimReset||keys.j||performance.now()-(mouse.t||0)<800)){var mwx=cam.x+(mouse.sx-W/2)/cam.z,mwy=cam.y+(mouse.sy-H/2)/cam.z;ang=Math.round(Math.atan2(mwy-(P.y-26),mwx-P.x)*100)/100}
 else if(!av&&gpOn&&!aimKeys&&gpStickOn)ang=Math.round(gpStickAng*100)/100;
 var nowT=performance.now(),o={mv:mv,jump:keys.w?1:0,av:av,sh:keys.j?1:0,rl:(keys.r||gpRel)?1:0,dash:nowT<NET.dashT?1:0,ab1:nowT<NET.ab1T?1:0,ab2:nowT<NET.ab2T?1:0,ang:ang},j=JSON.stringify(o);
 if(j===NET.lastIn&&nowT-NET.lastInT<100)return;NET.lastIn=j;NET.lastInT=nowT;try{c.send({t:'in',o:o})}catch(e){}}
// send input immediately after key/mouse event updates keys instead of waiting for next frame
['keydown','keyup','mousedown','mouseup'].forEach(function(ev){addEventListener(ev,function(){if(NET.on&&NET.role==='join'&&run)setTimeout(netSendIn,0)})});
// keep the host from thinking we left when this tab is in the background or unfocused
setInterval(function(){if(NET.on&&NET.role==='join'&&performance.now()-NET.lastInT>900){var c=ON.conn;if(c&&c.open)try{NET.lastInT=performance.now();c.send({t:'in',o:{mv:0,jump:0,av:0,sh:0,rl:0,dash:0,ang:null}})}catch(e){}}},1000);
function netLoop(n){
 if(!run||!NET.on||NET.role!=='join')return;
 var dt=Math.max(0,Math.min(.033,(n-last)/1000));last=n;
 if(performance.now()-NET.last>7000){netQuitLost();return}
 netSendIn();
 var ks=1-Math.exp(-dt*25),kp=1-Math.exp(-dt*45),act=!P.dead&&!P.dh&&countT<=0,pmv=act?((keys.d?1:0)-(keys.a?1:0)):0;
 if(act){
  if(mouse.used&&!aimKeys&&(!aimReset||keys.j||performance.now()-(mouse.t||0)<800)){
   var mwx=cam.x+(mouse.sx-W/2)/cam.z,mwy=cam.y+(mouse.sy-H/2)/cam.z;
   P.ang=Math.atan2(mwy-(P.y-26),mwx-P.x);
  }
 }
 [P].concat(foes,allies).forEach(function(e){if(e.tx===undefined)return;
  if(e===P&&act){
   if(pmv){P.dir=pmv;P.x=Math.max(12*CSC,Math.min(WW-12*CSC,P.x+pmv*230*SSC*dt));if(Math.abs(P.tx-P.x)>90)P.x+=(P.tx-P.x)*(1-Math.exp(-dt*10))}
   else{P.x+=(P.tx-P.x)*kp}
   P.y+=(P.ty-P.y)*kp;
  }
  else{var k0=(e===P)?kp:ks;if(Math.abs(e.tx-e.x)>250||Math.abs(e.ty-e.y)>250){e.x=e.tx;e.y=e.ty}else{e.x+=(e.tx-e.x)*k0;e.y+=(e.ty-e.y)*k0}}
  if(e.mf>0)e.mf-=dt;if(e.dsh>0)e.dsh-=dt});
 bul.forEach(function(b){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt});
 parts.forEach(function(p){p.vy+=900*dt;p.x+=p.vx*dt;var py=p.y;p.y+=p.vy*dt;
  if(p.vy>0)for(var pi=0;pi<plats.length;pi++){var pl=plats[pi];if(p.x>pl.x&&p.x<pl.x+pl.w&&py<=pl.y&&p.y>=pl.y){if(!p.ns){stains.push({x:p.x,y:pl.y,w:p.w,h:p.k?6:3,c:p.c,cr:pl.k==='beam'?1:0});if(stains.length>500)stains.shift()}p.l=0;break}}
  p.l-=dt});parts=parts.filter(function(p){return p.l>0});RVFX.forEach(function(r){r.t+=dt});RVFX=RVFX.filter(function(r){return r.t<.9});srfxStep(dt);dmgTick(dt);
 var ko=(NET.rt>0&&NET.ke)?NET.E[NET.ke]:null;
 if(ko){var kc=null,ci;for(ci=0;ci<corpses.length;ci++)if(corpses[ci].o===ko){kc=corpses[ci];break}var kk2=1-Math.exp(-dt*4);cam.x+=((kc?kc.x:ko.x)-cam.x)*kk2;cam.y+=((kc?kc.y:ko.y)-22-cam.y)*kk2;cam.z+=(2.3-cam.z)*kk2;camClamp()}
 else camUpdate(dt);
 if(flash>0)flash-=dt;if(shake>0)shake-=dt;
 if(n-NET.uiT>100){NET.uiT=n;ui()}eui(0);
 draw();requestAnimationFrame(netLoop)}
function netQuitLost(){netCleanup();mmShow('online');onErr('DISCONNECTED','NO DATA FROM THE HOST. THE CONNECTION WAS LOST.')}
(function(){var I=$('oncodein');
 I.addEventListener('focus',function(){ON.sel='code';onNavUi()});
 I.addEventListener('input',function(){this.value=this.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5)});
 I.addEventListener('keydown',function(e){e.stopPropagation();
  if(e.key==='Enter'){e.preventDefault();ON.sel='join';onNavUi();onJoin()}
  else if(e.key==='Escape'){e.preventDefault();this.blur()}
  else if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();this.blur();onNav(e.key==='ArrowUp'?-1:1)}})})();


function mmTitleGo(){if(mmS!=='title'||NC.st==='check')return;mmSnd('go');mmGo(function(){mmShow('main')})}
 function warnGo(){if(mmS!=='warn'||mmLoading)return;try{ac()}catch(e){}mmSnd('go');mmGo(function(){mmShow('title');if(NC.st==='fail')ncShow(false)})}

// ---- main list
function mmBuildMain(){var L=$('mlist');L.innerHTML='';MMMAIN.forEach(function(it,i){var b=document.createElement('button');b.className='mb'+(it.id==='tut'&&tutDone?' tdone':'');b.style.setProperty('--i',i);b.innerHTML='<span class="mbf"><span class="mbi"><span class="mbt">'+it.t+'</span><span class="mbs">'+(it.id==='tut'&&tutDone?'COMPLETE - REPLAY ANYTIME':it.s)+'</span></span></span>';b.onmouseenter=function(){if(mmS==='main'&&mmSel.main!==i){mmSel.main=i;mmMainUi();mmSnd('mv')}};b.onclick=function(){if(mmS!=='main')return;mmSel.main=i;mmMainUi();mmMainGo(i)};L.appendChild(b)})}
// ---- MUSIC PLAYER (main menu): plays any song in the game by itself. Its own audio chain, separate from the level music; the menu theme pauses while it is open.
var JB_SONGS=[
 {n:'Press Start',w:'MAIN MENU',b:function(){return B64G('MENU')},g:.5},
 {n:'Pixel Pastures',w:'GRASSY FIELDS',b:function(){return B64G('MUSIC')},g:.4},
 {n:'Town Square Trade',w:'STAGE 1',b:function(){return B64G('S1')},g:.64},
 {n:'Western Desert',w:'STAGE 2',b:function(){return B64G('S2')},g:.64},
 {n:'Neon City Battle',w:'NEON CITY / STAGE 3',b:function(){return B64G('NN')},g:.59},
 {n:'Above the City',w:'STAGE 6',b:function(){return B64G('AT')},g:.64},
 {n:'Afterburner',w:'AIRPLANE',b:function(){return B64G('AF')},g:.54},
 {n:'Frostbite Siege',w:"ICE KING'S ROOM / STAGE 5",b:function(){return B64G('FS')},g:.66},
 {n:'The Last Arrow',w:'ROYAL KINGDOM',b:function(){return B64G('RK')},g:.62},
 {n:'Prismatic Siege',w:'RAINBOW SKIES',b:function(){return B64G('PS')},g:.6},
 {n:'High-Stakes Combat',w:'LAVA FORGE',b:function(){return B64G('LF')},g:.6},
 {n:'Construction Zone Combat',w:'CONSTRUCTION SITE',b:function(){return B64G('CZ')},g:.6},
 {n:'Graveyard March',w:'HAUNTED GRAVEYARD',b:function(){return B64G('GM')},g:.6},
 {n:'Skyline Sprawl',w:'SKYLINE SPRAWL',b:function(){return B64G('SQ')},g:.62},
 {n:'Superyacht Showdown',w:'LUXURY YACHT',b:function(){return B64G('YT')},g:.6},
 {n:'Shock Factory (Retro Mix)',w:'SHOCK FACTORY',b:function(){return B64G('SF')},g:.6},
 {n:'Target Practice',w:'SHOOTING RANGE',b:function(){return B64G('TP')},g:.6},
 {n:'Boss Protocol',w:'BOSS FIGHTS',b:function(){return B64G('BS')},g:.6}],
 jbLoop=false,jbShuf=false,
 jbOn=false,jbSel=0,jbCur=-1,jbBuf=null,jbSrc=null,jbGain=null,jbT0=0,jbO=0,jbPlaying=false,jbLoading=false,jbTok=0,jbReq=0,jbTick=0,jbWired=false;
function jbFmt(s){s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2)}
function jbPos(){if(!jbBuf||!AC)return 0;var d=jbBuf.duration||1;return jbPlaying?(jbO+(AC.currentTime-jbT0))%d:jbO%d}
function jbKill(){jbTok++;if(jbSrc){try{jbSrc.onended=null;jbSrc.stop()}catch(e){}try{jbSrc.disconnect()}catch(e){}jbSrc=null}if(jbGain){try{jbGain.disconnect()}catch(e){}jbGain=null}}
function jbStart(off){jbKill();if(!jbBuf||!AC||jbCur<0)return;var d=jbBuf.duration||0;if(!(off>=0)||off>=d)off=0;var tok=jbTok;
 jbSrc=AC.createBufferSource();jbSrc.buffer=jbBuf;jbSrc.loop=jbLoop;jbGain=AC.createGain();jbGain.gain.value=Math.min(1,(JB_SONGS[jbCur].g||.6)*1.2);jbSrc.connect(jbGain);jbGain.connect(AC.destination);
 jbSrc.onended=function(){if(tok!==jbTok)return;jbPlaying=false;jbNext(1)};
 try{if(AC.state==='suspended')AC.resume()}catch(e){}
 jbSrc.start(0,off);jbO=off;jbT0=AC.currentTime;jbPlaying=true;jbUi()}
function jbPause(){if(!jbPlaying)return;jbO=jbPos();jbKill();jbPlaying=false;jbUi()}
function jbPlay(i){ac();if(!AC)return;if(!snd){toast('SOUND IS MUTED');return}
 if(i===jbCur&&jbBuf){if(jbPlaying)jbPause();else jbStart(jbO);return}
 if(i===jbCur&&jbLoading)return;
 jbKill();jbPlaying=false;jbBuf=null;jbCur=i;jbSel=i;jbO=0;jbLoading=true;var rq=++jbReq;jbUi();
 try{decodeB64(JB_SONGS[i].b(),function(b){if(rq!==jbReq||!jbOn)return;jbLoading=false;jbBuf=b;jbStart(0)},function(){if(rq!==jbReq)return;jbLoading=false;jbCur=-1;toast('COULD NOT LOAD THAT SONG');jbUi()})}catch(e){jbLoading=false;jbCur=-1;jbUi()}}
function jbNext(d){var n=JB_SONGS.length,i;if(jbShuf&&n>1){do{i=Math.floor(Math.random()*n)}while(i===jbCur)}else i=((jbCur<0?jbSel:jbCur)+d+n)%n;jbPlay(i)}
function jbPrev(){if(jbBuf&&jbPos()>3){jbStart(0);return}jbNext(-1)}
function jbSeek(f){if(!jbBuf)return;var o=Math.max(0,Math.min(.999,f))*jbBuf.duration;if(jbPlaying)jbStart(o);else{jbO=o;jbUi()}}
function jbToggleLoop(){jbLoop=!jbLoop;if(jbSrc)jbSrc.loop=jbLoop;mmSnd('mv');jbUi()}
function jbToggleShuf(){jbShuf=!jbShuf;mmSnd('mv');jbUi()}
function jbStop(){jbReq++;jbKill();jbPlaying=false;jbBuf=null;jbCur=-1;jbLoading=false;jbO=0}
function jbProg(){if(!jbOn)return;var d=jbBuf?jbBuf.duration:0,p=jbPos();$('jbfill').style.width=(d?Math.min(100,p/d*100):0)+'%';$('jbcur').textContent=jbFmt(p);$('jbdur').textContent=jbFmt(d)}
function jbUi(){var L=$('jblist');if(!L)return;L=L.children;var s=jbCur>=0?JB_SONGS[jbCur]:null,i;
 for(i=0;i<L.length;i++){L[i].classList.toggle('sel',i===jbSel);L[i].classList.toggle('cur',i===jbCur)}
 try{var r=L[jbSel];if(r&&r.scrollIntoView)r.scrollIntoView({block:'nearest'})}catch(e){}
 $('jbt').textContent=jbLoading?'LOADING...':(s?s.n.toUpperCase():'NOTHING PLAYING');
 $('jbs').textContent=s?s.w+(jbPlaying||jbLoading?'':'  -  PAUSED'):'PICK A SONG BELOW';
 $('jbplay').textContent=jbPlaying?'PAUSE':'PLAY';$('jbloop').textContent='LOOP: '+(jbLoop?'ON':'OFF');$('jbloop').classList.toggle('on',jbLoop);$('jbshuf').textContent='SHUFFLE: '+(jbShuf?'ON':'OFF');$('jbshuf').classList.toggle('on',jbShuf);
 $('jbvol').value=masterVol;$('jbvv').textContent=masterVol+'%';jbProg()}
function jbBuild(){var L=$('jblist');if(!jbWired){jbWired=true;
  [['jbprev',function(){jbPrev()}],['jbplay',function(){jbPlay(jbCur>=0?jbCur:jbSel)}],['jbnext',function(){jbNext(1)}],['jbloop',jbToggleLoop],['jbshuf',jbToggleShuf]].forEach(function(q){var b=$(q[0]);b.onmousedown=function(e){e.preventDefault()};b.onclick=function(){if(mmS!=='music')return;mmSnd('ok');q[1]()}});
  $('jbbar').onclick=function(e){var r=this.getBoundingClientRect();jbSeek((e.clientX-r.left)/r.width)};
  var v=$('jbvol');v.oninput=function(){masterVol=+v.value;volApply();$('jbvv').textContent=masterVol+'%'};v.onchange=function(){saveSet();v.blur()}}
 if(L.children.length===JB_SONGS.length)return;L.innerHTML='';
 JB_SONGS.forEach(function(s,i){var b=document.createElement('button');b.className='orow jbrow';b.type='button';b.tabIndex=-1;b.style.setProperty('--i',i);
  b.innerHTML='<span class="mbf"><span class="mbi"><span>'+(i+1)+'. '+s.n.toUpperCase()+'</span><b class="jbw">'+s.w+'</b></span></span>';
  b.onmousedown=function(e){e.preventDefault()};b.onmouseenter=function(){if(mmS==='music'&&jbSel!==i){jbSel=i;jbUi();mmSnd('mv')}};
  b.onclick=function(){if(mmS!=='music')return;jbSel=i;mmSnd('ok');jbPlay(i)};L.appendChild(b)})}

// ---- ANIMATION TESTER (main menu): replays the revive animations on a dummy fighter. Speed, loop, pause and seek.
var AN_SPD=[.25,.5,1,2],anOn=0,anSel=0,anT=0,anPrev=-1,anSpd=2,anLp=true,anPs=false,anRaf=0,anLast=0,anCtx=null,anWired=false;
var AN=[
 {n:'SELF REVIVE - FULL',w:'PICKUP, DOWNED, SYRINGE STAB, REVIVE',d:7.8,snd:[.3,5.8],o:{pick:.3,fall:1.5,hold:[2.8,3],burst:5.8}},
 {n:'SELF REVIVE - PICKUP',w:'CRATE GRABBED',d:1.6,snd:[.3],o:{pick:.3}},
 {n:'SELF REVIVE - CHARGING',w:'GRAB THE SYRINGE, RAISE IT, STAB IT IN',d:3.8,snd:[],o:{down:1,hold:[.3,3]}},
 {n:'SELF REVIVE - BURST',w:'BACK ON YOUR FEET',d:2,snd:[.3],o:{down:1,burst:.3}},
 {n:'TEAMMATE REVIVE - BEAM',w:'THE CURRENT TEAMMATE REVIVE',d:3,snd:[2],o:{down:1,hold:[.3,1.5],burst:2,mate:1}}];
function anFig(x,cx,gy,k,col){x.save();x.translate(cx+23*k,gy-3*k);x.rotate(-1.5708*k);x.lineCap='square';x.strokeStyle=col;x.fillStyle=col;x.lineWidth=4;x.fillRect(-6,-46,12,12);x.beginPath();x.moveTo(0,-34);x.lineTo(0,-16);x.moveTo(0,-16);x.lineTo(-7,0);x.moveTo(0,-16);x.lineTo(7,0);x.moveTo(0,-30);x.lineTo(-9,-20);x.moveTo(0,-30);x.lineTo(9,-20);x.stroke();x.restore()}
function anSeq(x,t,o){var cx=240,gy=168,k=o.down?1:0,bt=o.burst>=0?t-o.burst:-1,hp=o.hold?Math.max(0,Math.min(1,(t-o.hold[0])/o.hold[1])):0;
 if(o.fall>=0&&t>=o.fall)k=Math.min(1,(t-o.fall)/.25);
 if(bt>=0){var u=Math.min(1,bt/.35);k=(1-u)*(1-u)}
 x.fillStyle='#0b1030';x.fillRect(0,0,480,200);x.fillStyle='#1d2b53';x.fillRect(0,gy,480,32);x.fillStyle='#c2c3c7';x.fillRect(0,gy,480,3);
 var downed=bt<0&&k>=1,fx=function(){
  if(o.pick>=0){var pt=t-o.pick;if(pt>=0&&pt<SR_PT)srPick(x,cx,gy,pt)}
  if(o.hold&&!o.mate&&hp>0&&bt<0)srCharge(x,cx,gy,hp,t,'#29adff');
  if(bt>=0){if(!o.mate&&bt<SR_BT)srBurst(x,cx,gy,bt);if(bt<.9)rvBeamDraw(x,{x:cx,y:gy,t:bt})}
  if(o.mate&&hp>.65&&bt<0){var p=(hp-.65)/.35;x.save();x.globalAlpha=.4*p;x.fillStyle='#7dff9c';x.beginPath();x.arc(cx-6,gy-9,6+12*p,0,6.2832);x.fill();x.restore()}};
 if(downed){anFig(x,cx,gy,k,'#29adff');fx()}else{fx();anFig(x,cx,gy,k,'#29adff')}
 x.font="bold 10px 'Press Start 2P',monospace";x.textAlign='center';
 if(downed){x.fillStyle='#29adff';x.fillText('REVIVE '+(30-Math.floor(t))+'s',cx,gy-38);x.fillStyle='#000';x.fillRect(cx-19,gy-34,38,10);x.fillStyle='#5f574f';x.fillRect(cx-17,gy-32,34,6);x.fillStyle='#00e436';x.fillRect(cx-17,gy-32,34*hp,6)}
 if(o.pick>=0&&t>=o.pick+.25&&!(bt>=0)){var s2=Math.min(1,(t-o.pick-.25)/.22),sc=1+.7*(1-s2),sz=Math.round(14*sc);x.fillStyle='#000';x.fillRect(14,14,40,40);x.fillStyle='#1d2b53';x.fillRect(16,16,36,36);x.fillStyle='#00e436';x.fillRect(34-sz/2,34-sz/2,sz,sz);x.fillStyle='#fff1e8';x.fillRect(34-sz/6,34-sz*.36,sz/3,sz*.72);x.fillRect(34-sz*.36,34-sz/6,sz*.72,sz/3);x.font="bold 6px 'Press Start 2P',monospace";x.textAlign='left';x.fillStyle='#83769c';x.fillText('HUD ICON',14,66)}}
function anDraw(){if(!anCtx)return;var a=AN[anSel],t=Math.min(anT,a.d);anSeq(anCtx,t,a.o);var f=$('anfill');if(f)f.style.width=Math.min(100,t/a.d*100)+'%';$('ancur').textContent=t.toFixed(2)+'s'}
function anFrame(ts){if(!anOn)return;anRaf=requestAnimationFrame(anFrame);var dt=Math.min(.1,Math.max(0,(ts-anLast)/1000));anLast=ts;var a=AN[anSel];
 if(!anPs){var pv=anT;anT+=dt*AN_SPD[anSpd];a.snd.forEach(function(sn){if(pv<sn&&anT>=sn){try{sfx('revive')}catch(e){}}});
  if(anT>=a.d+.5){if(anLp)anT=0;else anT=a.d+.5}}
 anDraw()}
function anReplay(){anT=0;anPs=false;anUi()}
function anUi(){var a=AN[anSel];$('ant').textContent=a.n;$('and').textContent=a.w;$('andur').textContent=a.d.toFixed(2)+'s';$('anpause').textContent=anPs?'RESUME':'PAUSE';$('anpause').classList.toggle('on',anPs);$('anloop').textContent='LOOP: '+(anLp?'ON':'OFF');$('anloop').classList.toggle('on',anLp);$('anspd').textContent='SPEED: '+AN_SPD[anSpd]+'x';var L=$('anlist').children;for(var i=0;i<L.length;i++){L[i].classList.toggle('sel',i===anSel);L[i].classList.toggle('cur',i===anSel)}try{var r=L[anSel];if(r&&r.scrollIntoView)r.scrollIntoView({block:'nearest'})}catch(e){}}
function anPick(i){anSel=i;anT=0;anPs=false;anUi()}
function anBuild(){var L=$('anlist');if(!anWired){anWired=true;
  [['anreplay',function(){anReplay()}],['anpause',function(){anPs=!anPs;anUi()}],['anloop',function(){anLp=!anLp;anUi()}],['anspd',function(){anSpd=(anSpd+1)%AN_SPD.length;anUi()}]].forEach(function(q){var b=$(q[0]);b.onmousedown=function(e){e.preventDefault()};b.onclick=function(){if(mmS!=='anim')return;mmSnd('ok');q[1]()}});
  $('anbar').onclick=function(e){var r=this.getBoundingClientRect();anT=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*AN[anSel].d;anPrev=-1;anUi()}}
 if(L.children.length===AN.length)return;L.innerHTML='';
 AN.forEach(function(a,i){var b=document.createElement('button');b.className='orow jbrow';b.type='button';b.tabIndex=-1;b.style.setProperty('--i',i);
  b.innerHTML='<span class="mbf"><span class="mbi"><span>'+(i+1)+'. '+a.n+'</span><b class="jbw">'+a.d.toFixed(1)+'s</b></span></span>';
  b.onmousedown=function(e){e.preventDefault()};b.onmouseenter=function(){if(mmS==='anim'&&anSel!==i){anSel=i;anUi();mmSnd('mv')}};
  b.onclick=function(){if(mmS!=='anim')return;mmSnd('ok');anPick(i)};L.appendChild(b)})}
function animEnter(){anOn=1;try{ac()}catch(e){}anBuild();anCtx=$('anc').getContext('2d');anCtx.imageSmoothingEnabled=false;anT=0;anPs=false;anUi();anLast=performance.now();cancelAnimationFrame(anRaf);anRaf=requestAnimationFrame(anFrame)}
function animLeave(){anOn=0;cancelAnimationFrame(anRaf)}
function jbEnter(){jbOn=true;try{menuMusicOff()}catch(e){}ac();jbBuild();jbSel=Math.max(0,jbCur);jbUi();clearInterval(jbTick);jbTick=setInterval(jbProg,200)}
function jbLeave(){jbOn=false;clearInterval(jbTick);jbStop();try{menuMusicOn()}catch(e){}}
function mmMainDesc(id){
 if(id==='play')return['Endless co-op waves, or Duels against CPUs and friends. Set up players, teams and difficulty.','MODES: ENDLESS / DUEL'];
 if(id==='tut')return['A short, hands-on practice covering movement, shooting, aiming, reloading, dashing, healing and reviving. You cannot die.',tutDone?'COMPLETE - REPLAY ANYTIME':'10 SHORT STEPS - ABOUT 2 MINUTES'];
 if(id==='online'&&NC.st==='off')return['You started the game offline, so online play is unavailable. Reload the page to check your connection again.','UNAVAILABLE OFFLINE'];
  if(id==='online')return['PARTY: host a room and share the code, or join a friend with theirs. MATCHMAKING: coming soon.','PEER TO PEER - UP TO 8 PLAYERS'];
 if(id==='arm')return['Browse all '+WEAPONS.length+' weapons. Spend gold to unlock new ones.','EQUIPPED: '+WEAPONS[wi].n.toUpperCase()+' - GOLD: '+fmtG(gold)];
 if(id==='lb')return['Top players ranked by Most Kills and Most Gold on the server.','YOUR KILLS: '+fmtG(KILLS.t|0)+' - GOLD: '+fmtG(gold)];
 if(id==='opts')return['Music, sound, revives, hitboxes, aim mode and fullscreen.','MUSIC '+(musOn?'ON':'OFF')+' - SOUND '+(snd?'ON':'OFF')];
 if(id==='daily')return['Three new tasks every day: kills, headshots, wins, revives and more. Finish them for gold, plus a bonus and a streak for clearing all three. Needs an internet connection.',dailySub()];
 if(id==='anim')return['Preview the self revive animations (pickup, charging and the revive burst) next to the teammate revive beam. Slow them down, loop them or replay them.',AN.length+' ANIMATIONS'];
 if(id==='music')return['Listen to every song in the game: the menu theme, each map and stage song and the boss track. Play them all, loop a song or shuffle.',JB_SONGS.length+' SONGS'];
 if(id==='ctrl')return['See every controller button for D-pad aiming and right stick aiming.','D-PAD AIM - RIGHT STICK AIM'];
 if(id==='quit')return['Close the game.','SEE YOU NEXT TIME'];
 return['Movement, dashing, reviving and controller layouts.','4 QUICK PAGES']}
function mmMainUi(){var L=$('mlist').children;try{for(var di=0;di<MMMAIN.length;di++)if(MMMAIN[di].id==='daily'&&L[di]){var dsb=L[di].querySelector('.mbs');if(dsb)dsb.textContent=dailySub()}}catch(e){}for(var i=0;i<L.length;i++)L[i].classList.toggle('sel',i===mmSel.main);try{var sl_=L[mmSel.main];if(sl_&&sl_.scrollIntoView)sl_.scrollIntoView({block:'nearest'})}catch(e){}var it=MMMAIN[mmSel.main],d=mmMainDesc(it.id),inf=$('mminfo');inf.classList.remove('pop');void inf.offsetWidth;inf.classList.add('pop');$('mi-t').textContent=it.t;$('mi-d').textContent=d[0];$('mi-x').textContent=d[1]}
function quitGame(){govAbort();try{menuMusicOff();stopMusic()}catch(e){}
 var o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:99999;background:#000;color:#ffd84a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.2rem;font-family:"Press Start 2P",monospace;text-align:center';
 o.innerHTML='<div style="font-size:clamp(1rem,4vw,2rem)">THANKS FOR PLAYING</div><div style="font-size:.6rem;color:#83769c">YOU CAN CLOSE THIS TAB. REFRESH TO PLAY AGAIN.</div>';
 setTimeout(function(){document.body.appendChild(o)},250);
 try{window.close()}catch(e){}}
function mmMainGo(i){var id=MMMAIN[i].id;
  if(id==='daily'&&!ntOk()){mmSnd('back');var db=$('mlist').children[i];if(db){db.classList.remove('nope');void db.offsetWidth;db.classList.add('nope');setTimeout(function(){db.classList.remove('nope')},350)}toast('DAILY TASKS NEED AN INTERNET CONNECTION');ntSync();return}
  if(id==='online'&&NC.st==='off'){mmSnd('back');var ob=$('mlist').children[i];if(ob){ob.classList.remove('nope');void ob.offsetWidth;ob.classList.add('nope');setTimeout(function(){ob.classList.remove('nope')},350)}return}
 if(id==='tut'){if(NET.on||dwOn){mmSnd('back');toast('LEAVE THE ONLINE ROOM FIRST');return}mmSnd('go');mmGo(function(){tutStart()});return}
 if(id==='quit'){mmSnd('back');quitGame();return}
 if(id==='ctrl'){mmSnd('ok');cvwShow();return}
 if(id==='lb'){mmSnd('ok');lbOpen();return}
 if(id==='online'){mmSnd('ok');ocmOpen();return}
 mmSnd('ok');mmGo(function(){mmShow(id==='play'?'mode':id)})}

// ---- mode select
function mmOnUi(){var c=document.querySelectorAll('#sc-onmode .card');for(var i=0;i<c.length;i++)c[i].classList.toggle('sel',i===mmSel.onmode)}
function mmOnGo(i){if(i===1){mmSnd('go');mmGo(function(){mmShow('online');cqOpen('',2)});return}mmSnd('go');mmGo(function(){mmShow('online')})}
function mmModeUi(){var c=document.querySelectorAll('#sc-mode .card');for(var i=0;i<c.length;i++)c[i].classList.toggle('sel',i===mmSel.mode)}
// ---- STAGE DIFFICULTY: picked on the Stage setup screen (DIFFICULTY button), saved on this device
var SDKEY='stixelfight.stagediff',stgDiff=1,SD=[{n:'EASY',hp:.7,dmg:.7,cd:1.35,sp:.9,lives:5,esc:3},{n:'NORMAL',hp:1,dmg:1,cd:1,sp:1,lives:3,esc:5},{n:'HARD',hp:1.4,dmg:1.35,cd:.8,sp:1.1,lives:2,esc:7},{n:'INSANE',hp:1.9,dmg:1.8,cd:.65,sp:1.2,lives:1,esc:9}];
(function(){try{var d=parseInt(localStorage.getItem(SDKEY),10);if(d>=0&&d<SD.length)stgDiff=d}catch(e){}})();
function sdc(){return SD[stgDiff]||SD[1]}
function sdSave(){try{localStorage.setItem(SDKEY,String(stgDiff))}catch(e){}}
var STGCLR_KEY='stixelfight.stageclear',stgClr=[0,0,0,0,0,0,0];
(function(){try{var d=JSON.parse(localStorage.getItem(STGCLR_KEY)||'null');if(Array.isArray(d))for(var i=0;i<stgClr.length;i++)stgClr[i]=d[i]?1:0}catch(e){}})();
function stgClrMark(i){if(i<0||i>=stgClr.length||stgClr[i])return;stgClr[i]=1;try{localStorage.setItem(STGCLR_KEY,JSON.stringify(stgClr))}catch(e){}}
function mmStageUi(){var c=document.querySelectorAll('#sc-stage .card');for(var i=0;i<c.length;i++){c[i].classList.toggle('sel',i===(mmSel.stage|0));c[i].classList.toggle('cleared',!!stgClr[i]);c[i].classList.toggle('locked',stgLocked(i))}var sc=c[mmSel.stage|0];if(sc&&sc.scrollIntoView)try{sc.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})}catch(e){}}
(function(){var cs=document.querySelector('#sc-stage .cards');if(cs)cs.addEventListener('wheel',function(e){if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){cs.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false})})();
// stages available in the select screen
var STAGES=[{n:'STAGE 1'},{n:'STAGE 2'},{n:'STAGE 3'},{n:'STAGE 4'},{n:'STAGE 5'},{n:'STAGE 6'},{n:'STAGE 7'}];
function stgLocked(i){return (i===1&&!stgClr[0])||(i===2&&!stgClr[1])||(i===3&&!stgClr[2])||(i===4&&!stgClr[3])||(i===5&&!stgClr[4])}
function mmStageGo(i){if(!STAGES[i])return;if(stgLocked(i)){toast('LOCKED - BEAT STAGE '+i+' FIRST');sfx('locked');return}stageLvl=i;stageBuild(i);mmSnd('go');mmGo(function(){setMode('endless');stageOn=true;np=1;mmShow('duel');dwStep=1;dwR=0;dwC=0;dwRender(true)})}
function mmModeGo(i){if(i===3){if(NET.on||dwOn){mmSnd('back');toast('LEAVE THE ONLINE ROOM FIRST');return}mmSnd('go');mmGo(function(){rngStart()});return}if(i===2){mmSnd('go');mmGo(function(){setMode('endless');stageOn=false;mmShow('stage')});return}var m=i===1?'duel':'endless';mmSnd('go');mmGo(function(){setMode(m);stageOn=false;mmShow('duel')})}

// ---- options
// ---- SAVE IMPORT / EXPORT (Options screen): every stixelshot/stixelfight key in localStorage as one JSON file ----
var SVRE=/^stixel(shot|fight)\d*\./;
function svKeys(){var o={};try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(SVRE.test(k))o[k]=localStorage.getItem(k)}}catch(e){}return o}
function svExport(){try{saveSet()}catch(e){}
 var d={game:'stixelshot',v:1,saved:new Date().toISOString(),data:svKeys()};
 try{var b=new Blob([JSON.stringify(d)],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='stixelshot-save.json';document.body.appendChild(a);a.click();document.body.removeChild(a);setTimeout(function(){URL.revokeObjectURL(u)},4000);toast('SAVE EXPORTED')}catch(e){toast('EXPORT FAILED')}}
function svApply(txt){var d;try{d=JSON.parse(txt)}catch(e){toast('NOT A VALID SAVE FILE');return}
 if(!d||d.game!=='stixelshot'||!d.data||typeof d.data!=='object'){toast('NOT A STIXELSHOT SAVE');return}
 var n=0;window.__imp=1;
 try{for(var k in d.data){if(SVRE.test(k)&&typeof d.data[k]==='string'){localStorage.setItem(k,d.data[k]);n++}}}catch(e){window.__imp=0;toast('IMPORT FAILED');return}
 if(!n){window.__imp=0;toast('SAVE FILE IS EMPTY');return}
 toast('SAVE IMPORTED - RELOADING');setTimeout(function(){location.reload()},900)}
function svImport(){var inp=document.createElement('input');inp.type='file';inp.accept='.json,application/json';inp.style.display='none';
 inp.onchange=function(){var f=inp.files&&inp.files[0];if(document.body.contains(inp))document.body.removeChild(inp);if(!f)return;var r=new FileReader();r.onload=function(){svApply(String(r.result))};r.onerror=function(){toast('COULD NOT READ FILE')};r.readAsText(f)};
 document.body.appendChild(inp);inp.click()}
var MMOPT=[
 {t:'USERNAME',txt:function(){return uname||'NOT SET'},f:function(){unOpen(false)}},
 {t:'MUSIC',g:function(){return musOn},f:function(){$('mst').onclick()}},
 {t:'SOUND',g:function(){return snd},f:function(){mute()}},
 {t:'VOLUME',vol:1,g:function(){return masterVol},f:function(d){volStep(d||1)}},
 {t:'BLOOD',g:function(){return bloodOn},f:function(){bloodOn=!bloodOn}},
 {t:'SCREEN SHAKE',g:function(){return shakeOn},f:function(){shakeOn=!shakeOn}},
 {t:'SHOW HITBOXES',g:function(){return showHb},f:function(){showHb=!showHb}},
 {t:'AIM ASSIST',g:function(){return aimAssistOn},f:function(){aimAssistOn=!aimAssistOn}},
 {t:'AMMO ABOVE HEAD',g:function(){return ammoOver},f:function(){ammoOver=!ammoOver}},
 {t:'DAMAGE NUMBERS',g:function(){return dmgNum},f:function(){dmgNum=!dmgNum}},
 {t:'SHOW HUD',g:function(){return hudOn},f:function(){hudOn=!hudOn;hudApply()}},
 {t:'AIM MODE',g:function(){return aimKeys},v:['CURSOR','BUTTONS'],f:function(){aimKeys=!aimKeys}},
 {t:'AIM RESET',av:function(){return !aimKeys},g:function(){return aimReset},f:function(){aimReset=!aimReset}},
 {t:'TOUCH BUTTONS',g:function(){return padOn},f:function(){padOn=!padOn;padApply()}},
 {t:'BOT AVATARS',g:function(){return botAv},f:function(){botAv=!botAv}},
 {t:'GRAPHICS',g:function(){return gfxSm},v:['PIXELATED','SMOOTH'],f:function(){gfxSm=!gfxSm;gfxApply()}},
 {t:'FULLSCREEN',g:function(){return !!document.fullscreenElement},f:function(){toggleFs();setTimeout(mmOptsUi,400)}},
 {t:'MENU CURSORS',g:function(){return vcAll},v:['PLAYER 1 ONLY','EVERY PLAYER'],f:function(){vcAll=!vcAll;vcSave()}},
 {t:'CONTROLLER RUMBLE',g:function(){return rumOn},f:function(){rumOn=!rumOn;rumSave();if(rumOn)rumTest()}},
 {t:'ANIMATION TESTER',f:function(){mmGo(function(){mmShow('anim')})}},
 {t:'EXPORT SAVE',f:svExport},
 {t:'IMPORT SAVE',f:svImport},
 {t:'BACK',f:function(){mmBack()}}];
function mmBuildOpts(){var L=$('olist');L.innerHTML='';MMOPT.forEach(function(o,i){var b=document.createElement('button');b.className='orow';b.style.setProperty('--i',i);b.innerHTML='<span class="mbf"><span class="mbi"><span>'+o.t+'</span><b class="ov"></b></span></span>';b.onmouseenter=function(){if(mmS==='opts'&&mmSel.opts!==i){mmSel.opts=i;mmOptsUi();mmSnd('mv')}};b.onclick=function(){if(mmS!=='opts')return;mmSel.opts=i;mmOptDo(i)};
  if(o.vol){var sl=document.createElement('input');sl.type='range';sl.min=0;sl.max=100;sl.step=1;sl.className='vsl';sl.oninput=function(){masterVol=+sl.value;volApply();var ov=b.querySelector('.ov');ov.textContent=masterVol+'%'};sl.onchange=function(){saveSet()};sl.onclick=function(e){e.stopPropagation()};sl.onpointerdown=function(e){e.stopPropagation();mmSel.opts=i;mmOptsUi()};b.querySelector('.mbi').insertBefore(sl,b.querySelector('.ov'))}
  L.appendChild(b)})}
function mmOptsUi(){var L=$('olist').children;MMOPT.forEach(function(o,i){var r=L[i],v=r.querySelector('.ov');r.classList.toggle('sel',i===mmSel.opts);if(i===mmSel.opts&&r.scrollIntoView)try{r.scrollIntoView({block:'nearest'})}catch(e){}r.classList.toggle('dis',!!(o.av&&!o.av()));if(o.txt){v.style.display='';v.textContent=o.txt();v.className='ov '+(uname?'on':'off');return}if(!o.g){v.style.display='none';return}if(o.vol){v.textContent=masterVol+'%';v.className='ov '+(masterVol>0?'on':'off');var vs=r.querySelector('.vsl');if(vs)vs.value=masterVol;return}if(o.av&&!o.av()){v.textContent='N/A';v.className='ov off';return}var on=!!o.g();v.textContent=o.v?o.v[on?1:0]:(on?'ON':'OFF');v.className='ov '+(o.v?'nt':(on?'on':'off'))})}
function volSet(v){masterVol=Math.max(0,Math.min(100,Math.round(v)));volApply();saveSet();mmOptsUi()}
function volStep(d){volSet(d>0&&masterVol>=100?0:masterVol+d*10)}
function mmOptDo(i,dir){var o=MMOPT[i];if(o.txt){mmSnd('ok');o.f();return}if(o.vol){mmSnd('mv');if(dir)volSet(masterVol+dir*10);else volStep(1);return}if(o.av&&!o.av()){sfx('locked');toast('AIM RESET ONLY WORKS IN CURSOR MODE');return}mmSnd('ok');o.f();if(o.g)saveSet();mmOptsUi()}

// ---- armory
function mmWStat(i){var w=WEAPONS[i],pel=Math.min(w.pel||1,6),br=w.burst||1,tot=w.acid?60:w.gl?50:w.dmg*pel*br,rate=br/w.cd,mel=!!w.melee;
 var dv=w.acid?'40/s':w.gl?'50':w.dmg>=300&&!mel?'KILL':(pel>1?w.dmg+'x'+pel:(br>1?w.dmg+'x'+br:''+w.dmg));
 return[
  ['DAMAGE',Math.min(1,Math.log(1+tot)/Math.log(801)),dv],
  ['RATE',Math.min(1,rate/16),(mel?1/w.cd:rate).toFixed(1)+'/s'],
  ['MAG',mel?1:Math.min(1,Math.log(1+MAG[i])/Math.log(51)),mel?'INF':''+MAG[i]],
  ['RANGE',mel?Math.min(1,(w.lg||150)/760):Math.min(1,w.sp*w.life/1700),mel?'MELEE':''+Math.round(w.sp*w.life)]]}
var armClo=2,SUBT=[2,1,8,7,6];
function inClo(t){return t===1||t===2||t===6||t===7||t===8}
function armGrp(i){var s=premSku(armTab===2?'h':'b',i);if(!s){var lq=(armTab===2?SKINS:BSKINS)[i];return lq&&lq.lim?3:0}return s?(rewBy(s)?1:2):0}
function armVis(i){return(armTab!==1&&armTab!==2)||armGrp(i)===0}
function armSubHint(){return inClo(armTab)?' &nbsp; <kbd>'+(uiPad?(gpKind()==='ps'?'L1</kbd><kbd>R1':'LB</kbd><kbd>RB'):'E</kbd><kbd>Q')+'</kbd> LISTS':''}
function armTabStep(d){var T=[0,-1,3,4,5],k=inClo(armTab)?1:T.indexOf(armTab);k=(k+d+T.length)%T.length;armTab=T[k]===-1?armClo:T[k]}
var LIM_ITEMS=[{t:'h',k:23},{t:'b',k:15}];
function limIt(i){var q=LIM_ITEMS[i];if(!q)return null;var h=q.t==='h';return{t:q.t,k:q.k,o:h?SKINS[q.k]:BSKINS[q.k],own:h?skinOwn[q.k]:bskOwn[q.k],sel:h?skinSel:bskSel}}
function mmLimUi(){var pos=mmSel.arm,L=$('alist').children,it=limIt(pos),k;hdrS.textContent='ARMORY: CLOTHES  <  >';
 for(k=0;k<L.length;k++){var q=limIt(k);if(!q)continue;L[k].classList.toggle('sel',k===pos);L[k].classList.toggle('eq',q.sel===q.k);L[k].classList.toggle('lk',!q.own);var pe=L[k].querySelector('.pr');if(pe){pe.textContent=q.own?'':limOff(q.t,q.k)?'LIMITED':fmtG(q.o.p);pe.classList.remove('prem')}}
 if(!it)return;if(L[pos]&&L[pos].scrollIntoView)try{L[pos].scrollIntoView({block:'nearest'})}catch(e){}
 $('ar-n').textContent=it.o.n.toUpperCase();$('ar-d').textContent=it.o.d;$('ar-s').innerHTML='';
 if(it.t==='h')mmSkinPrev(it.k);else mmBSkinPrev(it.k);
 var ap=$('ar-p'),off=!it.own&&limOff(it.t,it.k);ap.className=off?'lkd':it.own?(it.sel===it.k?'eqd':'own'):(gold>=it.o.p?'buy':'lkd');
 ap.textContent=off?limMsg():it.own?(it.sel===it.k?'EQUIPPED':'OWNED - CLICK / ENTER TO EQUIP'):(gold>=it.o.p?'PRICE '+fmtG(it.o.p)+' GOLD - CLICK / ENTER TO BUY':'LOCKED - '+fmtG(it.o.p)+' GOLD ('+fmtG(it.o.p-gold)+' MORE NEEDED)')}
function limAct(i){var it=limIt(i);if(!it)return;if(it.t==='h')mmSkinEquip(it.k);else mmBSkinEquip(it.k)}
function armFilter(){var L=$('alist').children,c=0,k,sb=$('armsub'),two=inClo(armTab);
 for(k=0;k<L.length;k++){var v=armVis(k);L[k].style.display=v?'':'none';if(v){c++;var sp=L[k].querySelector('.mbi>span');if(sp){var t=sp.textContent;sp.textContent=c+'.'+t.slice(t.indexOf('.')+1)}}}
 if(!sb)return;sb.style.display=two?'block':'none';if(!two)return;
 var nm=['HATS','CLOTHES','LIMITED','REWARDS','PREMIUM'],a=SUBT.indexOf(armTab);sb.innerHTML='<button data-d="-1">&lt;</button>'+nm.map(function(n,q){return'<button data-s="'+q+'"'+(q===a?' class="on"':'')+'>'+n+'</button>'}).join('')+'<button data-d="1">&gt;</button>'}
function armSubSet(q){if(mmS!=='arm'||!inClo(armTab))return;armTab=SUBT[(q+SUBT.length)%SUBT.length];mmSel.arm=armSelIdx();mmBuildArm();mmArmUi();mmSnd('mv')}
(function(){var sb=document.getElementById('armsub');if(sb)sb.onclick=function(e){var t=e.target;if(!t||!t.getAttribute)return;e.stopPropagation();if(t.getAttribute('data-s')!==null)armSubSet(+t.getAttribute('data-s'));else if(t.getAttribute('data-d')!==null)armSubSet(SUBT.indexOf(armTab)+(+t.getAttribute('data-d')))}})();
function mmBuildArm(){if(inClo(armTab))armClo=armTab;if(armTab===1||armTab===2){var n0=(armTab===2?SKINS:BSKINS).length,q0;if(!armVis(mmSel.arm))for(q0=0;q0<n0;q0++)if(armVis(q0)){mmSel.arm=q0;break}}var L=$('alist');L.innerHTML='';(armTab===8?LIM_ITEMS.map(function(q){return{n:(q.t==='h'?SKINS:BSKINS)[q.k].n}}):armTab===7?REW_ITEMS.map(function(q){return{n:q.n}}):armTab===6?premRows():armTab===5?LDS.map(function(q,i){return{n:'LOADOUT '+(i+1)}}):armTab>=3?ABL_TL().map(function(q){return{n:ABL_N[q]}}):armTab===2?SKINS:armTab===1?BSKINS:WORD.map(function(q){return WEAPONS[q]})).forEach(function(w,i){var b=document.createElement('button');b.className='arow';b.style.setProperty('--i',i);b.innerHTML='<span class="mbf"><span class="mbi"><span>'+(i+1)+'. '+w.n.toUpperCase()+'</span><small class="eq">EQUIPPED</small><small class="pr"></small></span></span>';b.onmouseenter=function(){if(mmS==='arm'&&mmSel.arm!==i){mmSel.arm=i;mmArmUi();mmSnd('mv')}};if(armTab===5||armTab===6){var pp=b.querySelector('.pr');if(pp)pp.remove()}b.onclick=function(){if(mmS!=='arm')return;mmSel.arm=i;mmEquip(armW(i))};L.appendChild(b)});armFilter()}
function mmArmUi(){if(armTab!==5&&ldRen>=0)ldRenEnd(true);killUi();try{if(mmS==='arm')$('mmhint').innerHTML=mmHint('arm')}catch(e){}$('ar-b').style.display=(armTab===5||armTab===6)?'flex':'none';if(armTab!==6)premInHide();if(armTab===8){mmLimUi();return}if(armTab===7){mmRewUi();return}if(armTab===6){mmPremUi();return}if(armTab===5){mmLdUi();return}if(armTab>=3){mmLoUi();return}if(armTab===2){mmSkinUi();return}if(armTab===1){mmBSkinUi();return}hdrS.textContent='ARMORY: WEAPONS  <  >';var pos=mmSel.arm,i=WORD[pos],w=WEAPONS[i],L=$('alist').children;for(var k=0;k<L.length;k++){var q=WORD[k];L[k].classList.toggle('sel',k===pos);L[k].classList.toggle('eq',q===wi);L[k].classList.toggle('lk',!owned[q]);var pe=L[k].querySelector('.pr');if(pe)pe.textContent=owned[q]?'':fmtG(PRICE[q])}
 if(L[pos]&&L[pos].scrollIntoView)try{L[pos].scrollIntoView({block:'nearest'})}catch(e){}
 $('ar-n').textContent=w.n.toUpperCase();$('ar-d').textContent=w.d;
 var sv=x;x=mmArmCtx;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,72,30);x.translate(i===7?3:i===8?9:i===21?22:14,15);if(i===7||i===8)x.scale(.85,.85);else if(i===21)x.scale(.78,.78);gun(i,'#fff1e8',false,true);x.setTransform(1,0,0,1,0,0);x=sv;
 var h='';mmWStat(i).forEach(function(s){h+='<div class="sb"><b>'+s[0]+'</b><span class="tr"><i style="width:'+Math.round(s[1]*100)+'%"></i></span><em>'+s[2]+'</em></div>'});$('ar-s').innerHTML=h;var ap=$('ar-p');ap.className=owned[i]?(i===wi?'eqd':'own'):(gold>=PRICE[i]?'buy':'lkd');ap.textContent=owned[i]?(i===wi?'EQUIPPED':'OWNED - CLICK / ENTER TO EQUIP'):(gold>=PRICE[i]?'PRICE '+fmtG(PRICE[i])+' GOLD - CLICK / ENTER TO BUY':'LOCKED - '+fmtG(PRICE[i])+' GOLD ('+fmtG(PRICE[i]-gold)+' MORE NEEDED)')}
function mmEquip(i){if(armTab===8){limAct(i);return}if(armTab===7){rewAct(i);return}if(armTab===6){premAct(i);return}if(armTab===5){ldEquip(i);return}if(armTab>=3){mmLoEquip(ABL_TL()[i]);return}if(armTab===2){mmSkinEquip(i);return}if(armTab===1){mmBSkinEquip(i);return}var bought=false;if(!owned[i]){if(gold<PRICE[i]){toast('Need '+fmtG(PRICE[i]-gold)+' more gold');sfx('locked');mmArmUi();return}gold-=PRICE[i];owned[i]=1;bought=true;goldSave();goldUi()}pick(i);saveSet();toast((bought?'Bought & equipped ':'Equipped ')+WEAPONS[i].n);mmSnd('ok');mmArmUi()}

// ---- how to play
function mmHowPages(){var ps=gpKind()==='ps',shoot=ps?'R2':'RT',dsh=ps?'\u25CB / L2':'B / LT';
 var tail=[['MEDKITS','Stage: found all over the map. Duel: medkits, shields, rage, armor and poison crates parachute in from the sky. Medkit +75 HP, armor soaks up 100 damage. The skull crate poisons you for 7 seconds (a quarter of the acid gun damage, about 35 total), so avoid it']];
 var p1=uiPad?[['L-STICK / D-PAD','Move left and right'],[PL('jump'),'Jump'],[shoot,'Shoot'],['R-STICK','Aim (D-PAD aims in button mode)'],[PL('reload'),'Reload - or air slice with melee'],[PL('aim'),'Switch stick / button aiming'],[PL('pause'),'Pause during a fight']]
  :[['A D / ARROWS','Move left and right'],['SPACE','Jump'],['CLICK / J','Shoot (aim with the mouse)'],['W S / UP DOWN','Aim up or down in button mode'],['R','Reload - or air slice with melee'],['Z','Switch cursor / button aiming'],['ENTER','Pause during a fight']];
 var p2=[[uiPad?dsh:'SHIFT','Dash - you are invincible while dashing, but only on the ground'],['HOLD '+PK('revive'),'Next to a downed teammate for 3 seconds to revive them'],['TIMER','A downed player has 30 seconds. Every 2 damage they take costs 1 second'],['UNDER FIRE','Taking damage does not interrupt a revive - keep holding R'],['GIVE UP','When you are downed, hold '+PK('reload')+' for 1 second to give up (a self revive revives you instead)']].concat(tail);
 return[
 {t:'MOVE AND FIGHT',r:p1},{t:'DASH AND REVIVE',r:p2},{t:'ABILITIES',r:ablHow()},
 {t:'GAME MODES',r:[['ENDLESS','Survive waves of gunmen with 1-4 players. Teammates can be CPUs or humans'],['DUEL','Free-for-all or teams against CPUs and friends. Win rounds, first to the round target wins. Set the rounds to win and the time limit in the duel settings (top right)'],['TEAMS','Teammates cannot hurt each other and can revive each other'],['SETUP','Pick CPU difficulty, teams and each opponent\'s gun in the lobby'],['ONLINE','Host a room and share its code. Up to 8 friends play Duels together (Endless co-op is up to 4)']]},
 {t:'CONTROLLER',r:[['STICKS','Left stick or D-pad moves, right stick aims'],[PL('jump')+' / '+shoot,'Jump / shoot'],[PL('reload'),'Reload'],['SELECT','Show / hide the ammo bar over players 2 and up'],[dsh,'Dash'],[PL('aim'),'Switch aim mode'],[PL('pause'),'Pause'],['MENUS','D-pad moves, '+PL('confirm')+' selects, '+PL('back')+' goes back']]}]}
function mmHowUi(){var pg=mmHowPages(),p=pg[mmSel.how],h='';p.r.forEach(function(r){h+='<div class="hl"><span class="hk"><kbd>'+r[0]+'</kbd></span><span>'+r[1]+'</span></div>'});$('hb-t').textContent=p.t;$('hb-r').innerHTML=h;var d='';pg.forEach(function(_,i){d+='<i'+(i===mmSel.how?' class="on"':'')+'></i>'});$('hdots').innerHTML=d}

// ---- device-aware button prompts (keyboard names vs controller button names)
var uiPad=false;
function gpKind(g0){var g=g0||null;if(!g){try{g=p1Pad()}catch(e){}}if(!g){try{g=padList()[0]||null}catch(e){}}var id=((g&&g.id)||'').toLowerCase();return /playstation|dualshock|dualsense|054c|wireless controller/.test(id)&&!/045e|xbox|xinput/.test(id)?'ps':'xb'}
function PF(g0){return gpKind(g0)==='ps'?['\u2715','\u25CB','\u25A1','\u25B3']:['A','B','X','Y']}
function ctlText(){var any=0;try{any=padList().length}catch(e){}var ps=gpKind()==='ps',N=ps?['\u2715','\u25CB','\u25A1','\u25B3']:['A','B','X','Y'],sh=ps?'R2':'RT',sh2=ps?'R1':'RB',dh=ps?'L2':'LT',lb=ps?'L1':'LB',rb=ps?'R1':'RB';
 var t=$('tutt');if(t){if(t.dataset.o===undefined)t.dataset.o=t.textContent;var x=t.dataset.o;if(any){
  x=x.split('(A = P1, B = P2, X = P3, Y = P4)').join('('+N[0]+' = P1, '+N[1]+' = P2, '+N[2]+' = P3, '+N[3]+' = P4)');
  x=x.split('Left stick moves, A jumps, right stick aims, RT shoots, X reloads.').join('Left stick moves, '+N[0]+' jumps, right stick aims, '+sh+' shoots, '+N[2]+' reloads.');
  x=x.split("(or press LB/RB on a human's controller)").join('(or press '+lb+'/'+rb+" on a human's controller)");
  x=x.split('A jumps, RT shoots, X reloads. Y (Triangle) switches aiming. B (Circle) or LT dashes').join(N[0]+' jumps, '+sh+' shoots, '+N[2]+' reloads. '+N[3]+' switches aiming. '+N[1]+' or '+dh+' dashes');
  x=x.split('LB/RB picks the gun').join(lb+'/'+rb+' picks the gun');
  x=x.split('and A or Start begins.').join('and '+N[0]+' or '+(ps?'Options':'Start')+' begins.')}
  t.textContent=x}
 var h=$('gfxhint');if(h)h.textContent='ARROWS / D-PAD TO PICK, ENTER / '+PL('confirm')+' TO CONFIRM'}
addEventListener('gamepadconnected',function(){setTimeout(function(){try{ctlText()}catch(e){}},60)});
addEventListener('gamepaddisconnected',function(){setTimeout(function(){try{ctlText()}catch(e){}},60)});
try{ctlText()}catch(e){}
function PL(a){var M=gpKind()==='ps'?{reload:'\u25A1',revive:'\u25A1',jump:'\u2715',dash:'\u25CB',shoot:'R2',confirm:'\u2715',back:'\u25CB',pause:'OPTIONS',aim:'\u25B3'}:{reload:'X',revive:'X',jump:'A',dash:'B',shoot:'RT',confirm:'A',back:'B',pause:'START',aim:'Y'};return M[a]||a}
function aimNudge(b,d){var o=b.o;if(!o||b.life<=0)return;var sp=Math.sqrt(b.vx*b.vx+b.vy*b.vy);if(sp<1)return;var a=Math.atan2(b.vy,b.vx),best=null,bs=1e9,bd=0;try{[P].concat(foes,allies).forEach(function(t){if(!t||t===o||t.dead||t.gone||!(t.hp>0))return;if(gmode==='duel'?sameTm(o,t):o.team===t.team)return;var dx=t.x-b.x,dy=t.y-26*CSC-b.y,dd=Math.sqrt(dx*dx+dy*dy);if(dd<20||dd>720)return;var ta=Math.atan2(dy,dx),df=Math.atan2(Math.sin(ta-a),Math.cos(ta-a));if(Math.abs(df)>.35)return;var sc=Math.abs(df)*500+dd*.25;if(sc<bs){bs=sc;bd=df;best=t}})}catch(e){}if(!best)return;var m=1.1*d,t2=Math.abs(bd)<m?bd:(bd>0?m:-m);a+=t2;b.vx=Math.cos(a)*sp;b.vy=Math.sin(a)*sp}

// ---- VACUUM: hold fire to suck foes in, 1/3 health on grab, held 1s, then launched out in dust. R spits random junk.
var VAC={R:270,ANG:.55,HOLD:1};
function vacFoe(o,t){return t&&t!==o&&!t.dead&&t.hp>0&&!t.gone&&!t.dh&&!t.rd&&!(t.dum&&!t.rng)&&!t.zz&&!t.boss&&!t.eb&&!(t.dsh>0)&&!(t.abI>0)&&!(t.ghT>0)&&!(t.vcT>0)&&!(t.vcCd>0)&&!(gmode==='duel'?sameTm(o,t):o.team===t.team)}
function vacThreat(c){var L=[P].concat(foes,allies),i,o,w;for(i=0;i<L.length;i++){o=L[i];if(!o||o===c||o.dead||o.hp<=0||o.gone||o.dh||o.vcT>0||o.ghT>0)continue;w=WEAPONS[(o===P&&!P.cpu)?wi:o.gk];if(!w||!w.vac)continue;if(!vacFoe(o,c))continue;var dx=c.x-o.x,dy=c.y-o.y;if(dx*dx+dy*dy<(VAC.R+40)*(VAC.R+40))return o}return null}
function vacDust(x0,y0,n,sp0){var i,a,sp,C=['#c2c3c7','#83769c','#ab5236','#fff1e8'];for(i=0;i<n;i++){a=Math.random()*6.283;sp=40+Math.random()*sp0;parts.push({x:x0,y:y0,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-30,l:.4+Math.random()*.4,c:C[i%4],w:3+Math.floor(Math.random()*3)*2,k:0,ns:1})}}
function vacPull(o,dt){if(!o||o.vcT>0||o.ghT>0||o.dead||o.hp<=0)return;var a=o.ang||0,ca=Math.cos(a),sa=Math.sin(a),nx=o.x+ca*30,ny=o.y-24+sa*30;
 if(Math.random()<.7){var r=60+Math.random()*(VAC.R-60),da=(Math.random()-.5)*VAC.ANG*1.6,px=o.x+Math.cos(a+da)*r,py=o.y-24+Math.sin(a+da)*r;parts.push({x:px,y:py,vx:(nx-px)*5,vy:(ny-py)*5,l:.2,c:Math.random()<.5?'#c2c3c7':'#fff1e8',w:3,k:0,ns:1})}
 [P].concat(foes,allies).forEach(function(t){if(!vacFoe(o,t))return;var dx=t.x-nx,dy=(t.y-22)-ny,d=Math.sqrt(dx*dx+dy*dy)||1;
  if(d<36){vacGrab(o,t);return}
  var ta=Math.atan2(t.y-22-(o.y-24),t.x-o.x),df=Math.atan2(Math.sin(ta-a),Math.cos(ta-a));if(d>VAC.R||Math.abs(df)>VAC.ANG)return;
  var sp=360+440*(1-d/VAC.R);t.lt=.12;t.lgv=-dx/d*sp;t.vy=Math.min(t.vy,-dy/d*sp*.6-90)})}
// IMPACT DAMAGE: a foe blasted out of the vacuum takes damage when they hit the ground, scaled by how hard they land (vertical speed + some of the blast's sideways momentum). Soft landings do nothing, a hard slam is up to 50% max health.
function vacLand(t,vy){t.vcFly=0;if(!t||t.dead||t.hp<=0||t.gone||t.boss||t.eb)return;var v=vy+((t.lt>0)?Math.abs(t.lgv||0)*.3:0),f=Math.min(.5,Math.max(0,(v-200)/1400));if(f<=0)return;var o=t.vcO,dmg=(t.mx||100)*f;t.hp-=armHit(t,dmg);if(o&&o!==t){t.lk=o;t.lkT=performance.now()}t.hitT=performance.now();vacDust(t.x,t.y-4,6+Math.floor(f*30),120+f*500);shake=Math.max(shake,.1+f*.5);sfx(f>.2?'thud':'hurt');if(t===P){flash=.15+f*.4;ui()}}
function vacGrab(o,t){t.vcFly=0;t.vcT=VAC.HOLD;t.vcO=o;var dmg=(t.mx||100)/3;t.hp-=armHit(t,dmg*upA(t));revCancel(t);t.nh=0;
 t.lk=o;t.lkT=performance.now();t.lkW=(o===P?wi:o.gk);t.lkH=false;t.hitT=performance.now();
 vacDust(t.x,t.y-22,10,160);sfx('hurt');if(t===P){flash=.2;ui()}}
function vacTick(dt){if(freeze)return;[P].concat(foes,allies).forEach(function(t){if(t&&t.vcCd>0)t.vcCd-=dt;if(t&&t.vcFly>0)t.vcFly-=dt;if(!t||!(t.vcT>0))return;var o=t.vcO;
  if(t.dead||t.hp<=0||!o||o.dead||o.hp<=0||o.gone){t.vcT=0;return}
  t.vcT-=dt;var a=o.ang||0,ca=Math.cos(a),sa=Math.sin(a);
  if(t.vcT>0){t.x=o.x+ca*26;t.y=o.y-2+sa*26;t.vx=0;t.vy=0;t.lt=0;t.lgv=0;if(Math.random()<.5)vacDust(o.x+ca*30,o.y-24+sa*30,1,60);return}
  t.vcT=0;t.vcCd=1;t.vcFly=3;t.vcDU=0;t.x=o.x+ca*34;t.y=o.y-2+sa*34;t.lt=.4;t.lgv=ca*1000;t.vy=sa*700-120;t.lk=o;t.lkT=performance.now();t.lkW=(o===P?wi:o.gk);
  vacDust(t.x,t.y-22,26,300);shake=Math.max(shake,.18);sfx('whoosh')})}
function vacJunk(o){if(!o||o.dead||o.hp<=0||o.ghT>0||o.vcT>0||countT>0||freeze)return;var now=performance.now();if(o.vjT&&now<o.vjT)return;o.vjT=now+700;
 var a=o.ang||0,i,n=3;for(i=0;i<n;i++){shoot(o,a+(i-1)*.12+(Math.random()-.5)*.06,700+Math.random()*160,40,1.1,0,i?0:60);var b=bul[bul.length-1];b.jk=Math.floor(Math.random()*5);b.jr=Math.random()*6.283}
 vacDust(o.x+Math.cos(a)*30,o.y-24+Math.sin(a)*30,8,140);sfx('whoosh')}
function drawJunk(b){var t=performance.now()/90+(b.jr||0),k=b.jk|0;x.save();x.translate(b.x,b.y);x.rotate(t);
 if(k===0){x.fillStyle='#ab5236';x.fillRect(-7,-4,14,8);x.fillStyle='#000';x.fillRect(-7,-4,14,1)}
 else if(k===1){x.fillStyle='#c2c3c7';x.fillRect(-5,-6,10,12);x.fillStyle='#29adff';x.fillRect(-5,-2,10,3)}
 else if(k===2){x.fillStyle='#ff004d';x.fillRect(-8,-5,16,10);x.fillStyle='#fff1e8';x.fillRect(-6,-3,12,2)}
 else if(k===3){x.fillStyle='#ffa300';x.fillRect(-3,-8,6,12);x.fillStyle='#5f574f';x.fillRect(-7,3,14,5)}
 else{x.fillStyle='#83769c';x.fillRect(-6,-6,12,12);x.fillStyle='#fff1e8';x.fillRect(-2,-2,4,4)}
 x.restore()}
function PK(a){if(uiPad)return PL(a);var K={reload:'R',revive:'R',jump:'SPACE',dash:'SHIFT',shoot:'CLICK',confirm:'ENTER',back:'ESC',pause:'ENTER',aim:'Z'};return K[a]||a}
function setUiPad(v){if(uiPad===v)return;uiPad=v;var _l=document.getElementById('mmleg');if(_l)_l.style.display=v?'flex':'none';try{mmPromptRefresh()}catch(e){}}
function mmHint(n){var ok='<kbd>'+PK('confirm')+'</kbd>',bk='<kbd>'+PK('back')+'</kbd>',ud=uiPad?'<kbd>D-PAD</kbd>':'<kbd>UP</kbd><kbd>DOWN</kbd>',lr=uiPad?'<kbd>D-PAD</kbd>':'<kbd>LEFT</kbd><kbd>RIGHT</kbd>';
 return(({profile:ok+' CHANGE NAME &nbsp; '+bk+' BACK',warn:ok+' NEXT',main:ud+' MOVE &nbsp; '+ok+' SELECT &nbsp; '+bk+' BACK',mode:lr+' CHOOSE &nbsp; '+ok+' SELECT &nbsp; '+bk+' BACK',onmode:lr+' CHOOSE &nbsp; '+ok+' SELECT &nbsp; '+bk+' BACK',stage:lr+' CHOOSE &nbsp; '+ok+' SELECT &nbsp; '+bk+' BACK',opts:ud+' MOVE &nbsp; '+ok+' TOGGLE &nbsp; '+bk+' BACK',arm:ud+' BROWSE &nbsp; '+ok+' EQUIP &nbsp; '+bk+' BACK'+(armTab===5?' &nbsp; <kbd>'+(uiPad?(gpKind()==='ps'?'\u25A1':'X'):'E')+'</kbd> SAVE &nbsp; <kbd>'+(uiPad?(gpKind()==='ps'?'\u25B3':'Y'):'DEL')+'</kbd> CLEAR'+(uiPad?'':' &nbsp; <kbd>R</kbd> RENAME'):'')+armSubHint(),daily:ud+' MOVE &nbsp; '+ok+' CLAIM &nbsp; '+bk+' BACK',music:ud+' SONG &nbsp; '+ok+' PLAY / PAUSE &nbsp; '+lr+' PREV / NEXT &nbsp; '+(uiPad?'':'<kbd>L</kbd> LOOP &nbsp; <kbd>M</kbd> SHUFFLE &nbsp; ')+bk+' BACK',anim:ud+' ANIMATION &nbsp; '+lr+' SPEED &nbsp; '+ok+' REPLAY &nbsp; '+(uiPad?'':'<kbd>L</kbd> LOOP &nbsp; <kbd>P</kbd> PAUSE &nbsp; ')+bk+' BACK',how:lr+' PAGE &nbsp; '+bk+' BACK',net:lr+' CHOOSE &nbsp; '+ok+' SELECT',online:ud+' MOVE &nbsp; '+ok+' SELECT &nbsp; '+bk+' BACK',duel:'<kbd>'+(uiPad?'D-PAD':'ARROWS')+'</kbd> MOVE &nbsp; '+ok+' SELECT &nbsp; '+bk+' BACK'})[n]||'')+((n==='online'||n==='mode'||n==='duel')&&onLockOk()?' &nbsp; <kbd>L</kbd> LOCK':'')}
function mmTitleTxt(){if(typeof ncChip==='function')ncChip();$('ps2').textContent=NC&&NC.st==='check'?'CHECKING CONNECTION...':uiPad?'PRESS ANY BUTTON':'CLICK  -  ENTER  -  ANY CONTROLLER BUTTON'}
function mmTipTxt(i){return 'TIP: '+MMTIPS[i].replace(/\{(\w+)\}/g,function(_,k){return PK(k)})}
function mmPromptRefresh(){if(mmS==='game'||mmS==='lobby')return;$('mmhint').innerHTML=mmHint(mmS);mmTitleTxt();if(mmS==='how')mmHowUi()}

// ---- input
function mmKey(a){
 if(cqOn){cqKey(a);return true}
 if(pvOn){if(a==='ok'||a==='back')pvClose();return true}
 if(gfxOn){gfxKey(a);return true}
 if(unOn)return true;
 var n=mmS;if(n==='net')return ncKey(a);if(n==='warn'||n==='title'||n==='wait'||n==='game'||n==='lobby')return false;
 var mv=a==='up'?-1:a==='down'?1:0,lr=a==='left'?-1:a==='right'?1:0;
 if(n==='main'){
  if(mv){mmSel.main=(mmSel.main+mv+MMMAIN.length)%MMMAIN.length;mmMainUi();mmSnd('mv')}
  else if(a==='ok')mmMainGo(mmSel.main);
  else if(a==='back'){mmSnd('back');mmGo(function(){mmShow('title')})}
  return true}
 if(n==='mode'){
  if(lr||mv){mmSel.mode=(mmSel.mode+(lr||mv)+4)%4;mmModeUi();mmSnd('mv')}
  else if(a==='ok')mmModeGo(mmSel.mode);
  else if(a==='back'){if(dwOn)onLeave();else mmBack()}
  return true}
 if(n==='onmode'){
  if(lr||mv){mmSel.onmode=(mmSel.onmode+(lr||mv)+2)%2;mmOnUi();mmSnd('mv')}
  else if(a==='ok')mmOnGo(mmSel.onmode);
  else if(a==='back')mmBack();
  return true}
 if(n==='stage'){
  if(lr||mv){var sn=STAGES.length;mmSel.stage=((mmSel.stage|0)+(lr||mv)+sn)%sn;mmStageUi();mmSnd('mv')}
  else if(a==='ok')mmStageGo(mmSel.stage|0);
  else if(a==='back'){stageOn=false;mmSnd('back');mmGo(function(){mmShow('mode')})}
  return true}
 if(n==='opts'){
  if(mv){mmSel.opts=(mmSel.opts+mv+MMOPT.length)%MMOPT.length;mmOptsUi();mmSnd('mv')}
  else if(a==='ok'||lr)mmOptDo(mmSel.opts,lr);
  else if(a==='back')mmBack();
  return true}
 if(n==='daily'){
  if(mv){mmSel.daily=((mmSel.daily|0)+mv+4)%4;dailyUi();mmSnd('mv')}
  else if(a==='ok')dailyClaim(mmSel.daily|0);
  else if(a==='back')mmBack();
  return true}
 if(n==='arm'){
  if(lr){armTabStep(lr);mmSel.arm=armSelIdx();mmBuildArm();mmArmUi();mmSnd('mv')}
  else if(mv&&(armTab===1||armTab===2)){var AL2=(armTab===2?SKINS:BSKINS).length,j2=mmSel.arm,t2=0;do{j2=(j2+mv+AL2)%AL2;t2++}while(!armVis(j2)&&t2<=AL2);mmSel.arm=j2;mmArmUi();mmSnd('mv')}
  else if(mv){var AL=(armTab===8?LIM_ITEMS:armTab===7?REW_ITEMS:armTab===6?premRows():armTab===5?LDS:armTab>=3?ABL_TL():armTab===2?SKINS:armTab===1?BSKINS:WEAPONS).length;if(AL){mmSel.arm=(mmSel.arm+mv+AL)%AL;mmArmUi();mmSnd('mv')}}
  else if(a==='ok')mmEquip(armW(mmSel.arm));
  else if(a==='subn')armSubSet(SUBT.indexOf(armTab)+1);
  else if(a==='subp')armSubSet(SUBT.indexOf(armTab)-1);
  else if(a==='save'&&armTab===5)ldSaveSlot(mmSel.arm);
  else if(a==='clear'&&armTab===5)ldClear(mmSel.arm);
  else if(a==='rename'&&armTab===5)ldRenStart(mmSel.arm);
  else if(a==='back')mmBack();
  return true}
 if(n==='online'){
  if(mv)onNav(mv);
  else if(a==='ok')onAct(ON.sel,1,'ok');
  else if(lr)onAct(ON.sel,lr,'lr');
  else if(a==='back'){fmStop();onStop();mmSnd('back');mmGo(function(){mmShow('onmode')})}
  return true}
 if(n==='duel'){dwKey(a);return true}
 if(n==='profile'){
  if(a==='ok'){mmSnd('ok');unOpen(false)}else if(a==='back')mmBack();
  return true}
 if(n==='music'){
  if(mv){jbSel=(jbSel+mv+JB_SONGS.length)%JB_SONGS.length;jbUi();mmSnd('mv')}
  else if(lr<0)jbPrev();
  else if(lr>0)jbNext(1);
  else if(a==='ok')jbPlay(jbSel);
  else if(a==='jbloop')jbToggleLoop();
  else if(a==='jbshuf')jbToggleShuf();
  else if(a==='back')mmBack();
  return true}
 if(n==='anim'){
  if(mv){anPick((anSel+mv+AN.length)%AN.length);mmSnd('mv')}
  else if(lr){anSpd=Math.max(0,Math.min(AN_SPD.length-1,anSpd+lr));anUi();mmSnd('mv')}
  else if(a==='ok'){anReplay();mmSnd('ok')}
  else if(a==='anloop'){anLp=!anLp;anUi();mmSnd('mv')}
  else if(a==='anpause'){anPs=!anPs;anUi();mmSnd('mv')}
  else if(a==='back'){mmSnd('back');mmGo(function(){mmShow('opts')})}
  return true}
 if(n==='how'){
  if(lr||mv){mmSel.how=(mmSel.how+(lr||mv)+4)%4;mmHowUi();mmSnd('mv')}
  else if(a==='ok'){if(mmSel.how<4-1){mmSel.how++;mmHowUi();mmSnd('mv')}else mmBack()}
  else if(a==='back')mmBack();
  return true}
 return false}
addEventListener('keydown',function(e){
 if(!e.repeat&&!/^(Shift|Control|Alt|Meta|CapsLock)$/.test(e.key))setUiPad(false);
 if(mmLoading){e.preventDefault();e.stopPropagation();return}
 if(e.target&&(e.target.id==='oncodein'||e.target.id==='cqpin'||e.target.id==='ar-name'||e.target.id==='ar-in'||e.target.id==='unin'))return;
 if(typeof gfxOn!=='undefined'&&gfxOn){e.preventDefault();e.stopPropagation();gfxKey(e.key);return}
 if(typeof unOn!=='undefined'&&unOn){e.preventDefault();e.stopPropagation();var ui_=$('unin');if(ui_)ui_.focus();return}
 if(pvOn){e.preventDefault();e.stopPropagation();if(e.key==='Escape'||e.key==='Enter'||e.key===' '||e.key==='Backspace')pvClose();return}
 if(mmS==='game')return;
 if(mmS==='lobby'){if(e.key==='Escape'&&!run){e.preventDefault();e.stopPropagation();mmSnd('back');mmGo(function(){mmShow('main')})}return}
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 var k=e.key,K=k.toLowerCase();
 if(/^F\d+$/.test(k)||k==='Shift'||k==='Control'||k==='Alt'||k==='Meta'||k==='CapsLock'||k==='Tab')return;
 ac();
 if(mmS==='wait'){e.preventDefault();e.stopPropagation();return}
 if(mmS==='warn'){e.preventDefault();e.stopPropagation();if(!e.repeat&&(k==='Enter'||k===' '))warnGo();return}
 if(mmS==='title'){e.preventDefault();e.stopPropagation();if(!e.repeat)mmTitleGo();return}
 var a=(k==='ArrowUp'||K==='w')?'up':(k==='ArrowDown'||K==='s')?'down':(k==='ArrowLeft'||K==='a')?'left':(k==='ArrowRight'||K==='d')?'right':(k==='Enter'||k===' ')?'ok':(k==='Escape'||k==='Backspace')?'back':(mmS==='anim'&&K==='l')?'anloop':(mmS==='anim'&&K==='p')?'anpause':(mmS==='music'&&K==='l')?'jbloop':(mmS==='music'&&K==='m')?'jbshuf':(mmS==='arm'&&armTab===5&&K==='e')?'save':(mmS==='arm'&&armTab===5&&(k==='Delete'||K==='x'))?'clear':(mmS==='arm'&&armTab===5&&K==='r')?'rename':(mmS==='arm'&&inClo(armTab)&&K==='e')?'subn':(mmS==='arm'&&inClo(armTab)&&K==='q')?'subp':'';
 if(a&&mmKey(a)){e.preventDefault();e.stopPropagation()}
},true);
function mmPad(L,R,U,D,B,any,nowT){
 if(mmLoading)return;
 if(mmS==='warn'){if(gpPress('mmwarn',B(0)||B(9))&&nowT>=gpMenuAt)warnGo();return}
 if(mmS==='title'){if(gpPress('mmany',any)&&nowT>=gpMenuAt)mmTitleGo();return}
 if(gpPress('mmu',U))mmKey('up');if(gpPress('mmd',D))mmKey('down');if(gpPress('mml',L))mmKey('left');if(gpPress('mmr',R))mmKey('right');
 if(gpPress('mma',B(0)||B(9)))mmKey('ok');if(gpPress('mmb',B(1)))mmKey('back');if(mmS==='arm'&&armTab===5){if(gpPress('mmsv',B(2)))mmKey('save');if(gpPress('mmcl',B(3)))mmKey('clear')}if(mmS==='arm'&&inClo(armTab)){if(gpPress('mmsn',B(5)))mmKey('subn');if(gpPress('mmsp',B(4)))mmKey('subp')}}

// ---- tips
var mmTipI=Math.floor(Math.random()*MMTIPS.length);
function mmTipNext(){var t=$('tip');t.style.opacity=0;setTimeout(function(){mmTipI=(mmTipI+1)%MMTIPS.length;t.textContent=mmTipTxt(mmTipI);t.style.opacity=1},300)}
setInterval(function(){if(mmS!=='game'&&mmS!=='lobby')mmTipNext()},5200);

// ---- animated background (low-res canvas, scaled up)
var mmBgOn=false,mmBgLast=0,mmRaf=0,mmT=0,mmCyc=-1,mmFired=[],mmBul=[],mmPart=[],mmShake=0,mmKO=0,mmFl={b:0,r:0},mmHitFx=false,mmRevFx=false,mmStars=[],mmEmb=[];
for(var mi=0;mi<46;mi++)mmStars.push({x:Math.random()*320,y:Math.random()*80,p:Math.random()*6});
for(var mj=0;mj<38;mj++)mmEmb.push({x:Math.random()*320,y:Math.random()*180,s:8+Math.random()*22,p:Math.random()*6,c:['#ffa300','#ff004d','#ffec27'][mj%3]});
var MMSCH=[[.6,'b'],[.9,'r'],[1.4,'b'],[2.0,'r'],[2.2,'b'],[3.0,'b'],[3.1,'r'],[3.8,'b'],[4.0,'r'],[4.3,'k'],[12.4,'b'],[12.7,'r'],[13.2,'b'],[13.5,'r'],[14.0,'b'],[14.3,'r']];
function mmBgStart(){if(mmBgOn)return;mmBgOn=true;mmBgLast=performance.now();mmRaf=requestAnimationFrame(mmLoop)}
function mmBgStop(){mmBgOn=false;cancelAnimationFrame(mmRaf)}
function mmLoop(n){if(!mmBgOn)return;var dt=Math.min(.05,(n-mmBgLast)/1000);mmBgLast=n;mmT+=dt;try{mmDraw(dt)}catch(e){}mmRaf=requestAnimationFrame(mmLoop)}
function mmMix(a,b,t){var A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16),r=(A>>16&255)+((B>>16&255)-(A>>16&255))*t,g=(A>>8&255)+((B>>8&255)-(A>>8&255))*t,l=(A&255)+((B&255)-(A&255))*t;return 'rgb('+(r|0)+','+(g|0)+','+(l|0)+')'}
function mmTxt(c,s,px,py,sz,col,al){c.font=sz+"px 'Press Start 2P',monospace";c.textAlign=al||'center';c.fillStyle='#000';c.fillText(s,px+1,py+1);c.fillStyle=col;c.fillText(s,px,py)}
function mmSpark(px,py,n,cols,sp){for(var i=0;i<n;i++){var a=Math.random()*6.283,v=(sp||60)*(.3+Math.random());mmPart.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,g:140,l:.5+Math.random()*.6,s:Math.random()<.4?2:1,c:cols[i%cols.length]})}}
// pixel stickman drawn facing +x in local space (mirrored for dir<0). o: walk, ph, jy, flash, dead, fall (0..1)
function mmFig(c,px,py,col,dir,o){o=o||{};var sw=o.walk?Math.round(Math.sin(mmT*13+(o.ph||0))*2):0,jy=Math.round(o.jy||0);
 c.save();c.translate(Math.round(px),Math.round(py-jy));c.scale(dir<0?-1:1,1);c.fillStyle=col;
 if(o.dead){var f=o.fall==null?1:o.fall;
  if(f<1){c.rotate(-f*Math.PI/2);c.fillRect(-1,-16,3,9);c.fillRect(-3,-8,2,8);c.fillRect(1,-8,2,8);c.fillRect(-2,-24,5,8);c.fillRect(-3,-23,7,6)}
  else{c.fillRect(-17,-3,17,3);c.fillRect(-24,-6,7,6);c.fillRect(-23,-7,5,8);c.fillStyle='#000';c.fillRect(-22,-4,1,1);c.fillRect(-20,-4,1,1);c.fillStyle='#29adff';c.fillRect(-23,-2+Math.floor((mmT*7)%3),1,1)}
 }else{
  c.fillRect(-1,-16,3,9);c.fillRect(-3+sw,-8,2,8);c.fillRect(1-sw,-8,2,8);c.fillRect(-2,-24,5,8);c.fillRect(-3,-23,7,6);
  c.fillStyle='#000';c.fillRect(1,-21,1,2);c.fillRect(-1,-21,1,2);
  c.fillStyle=col;c.fillRect(0,-15,6,2);c.fillStyle='#c2c3c7';c.fillRect(5,-16,6,2);c.fillStyle='#ab5236';c.fillRect(6,-14,2,3);
  if(o.flash){c.fillStyle='#ffec27';c.fillRect(11,-18,4,5);c.fillStyle='#fff1e8';c.fillRect(11,-16,3,1)}}
 c.restore()}
function mmDraw(dt){var c=mmBgc,gy=146,t=mmT;
 c.save();if(mmShake>0&&shakeOn){c.translate(Math.round((Math.random()-.5)*mmShake*2),Math.round((Math.random()-.5)*mmShake*2));mmShake=Math.max(0,mmShake-dt*14)}
 // sky
 for(var y=0;y<112;y+=3){var q=y/110;c.fillStyle=q<.55?mmMix('#0b0f2b','#7e2553',q/.55):mmMix('#7e2553','#ff6a3d',(q-.55)/.45);c.fillRect(-4,y,330,3)}
 // stars
 mmStars.forEach(function(s){if(Math.sin(t*2+s.p)>-.2){c.fillStyle='#fff1e8';c.fillRect(s.x|0,s.y|0,1,1)}});
 // retro sun
 for(var sy=60;sy<110;sy++){var dy=sy-100,r=40;if(Math.abs(dy)>r)continue;if(sy>84&&(sy%6)<(sy-84)/5)continue;var hw=Math.sqrt(r*r-dy*dy);c.fillStyle=mmMix('#ffec27','#ff2d6f',(sy-60)/50);c.fillRect((160-hw)|0,sy,(hw*2)|0,1)}
 // mountains (parallax)
 [[1.3,104,24,'#2a1a4a',3],[3.1,109,15,'#190d30',7]].forEach(function(m){c.fillStyle=m[3];for(var mx=-2;mx<324;mx+=2){var u=mx+t*m[4],h=Math.min(109,m[1]-m[2]*(.5+.35*Math.sin(u*.035+m[0])+.3*Math.sin(u*.09+m[0]*2)));c.fillRect(mx,h|0,2,112-(h|0))}});
 // ground + grid
 c.fillStyle='#120a2a';c.fillRect(-4,110,330,72);
 c.strokeStyle='rgba(255,0,120,.45)';c.lineWidth=1;c.beginPath();for(var gi=-9;gi<=9;gi++){c.moveTo(160+gi*3,110);c.lineTo(160+gi*36,182)}c.stroke();
 for(var gk=0;gk<9;gk++){var z=(gk+(t*.5)%1)/9,gyy=110+72*z*z;c.fillStyle='rgba(255,0,120,'+(.15+z*.45)+')';c.fillRect(-4,gyy|0,330,1)}
 c.fillStyle='#29adff';c.fillRect(-4,gy,330,1);c.fillStyle='rgba(41,173,255,.25)';c.fillRect(-4,gy+1,330,2);
 // scripted duel + revive loop
 var T=15,tt=t%T,cyc=Math.floor(t/T),t0=cyc*T;
 if(cyc!==mmCyc){mmCyc=cyc;mmFired=[];mmBul=[];mmHitFx=false;mmRevFx=false}
 var bxF=function(a){return 72+9*Math.sin(a*1.7)},rxF=function(a){return 248+9*Math.sin(a*1.3+2)},sm=function(k){k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)};
 var hitT=5.2,deadX=rxF(t0+hitT),bx=bxF(t),rx=rxF(t),walkB=false,walkR=false,rDead=false,rFall=1,revP=0,rcol='#ff004d';
 if(tt>=hitT&&tt<10.6){rx=deadX;rDead=true;rFall=Math.min(1,(tt-hitT)/.35)}
 if(tt>=6.2&&tt<7.6){var k=sm((tt-6.2)/1.4),sx=bxF(t0+6.2);bx=sx+(deadX-34-sx)*k;walkB=true}
 else if(tt>=7.6&&tt<10.6){bx=deadX-34;revP=(tt-7.6)/3}
 else if(tt>=10.6&&tt<12.2){var k2=sm((tt-10.6)/1.5);bx=(deadX-34)+(bxF(t)-(deadX-34))*k2;rx=deadX+(rxF(t)-deadX)*k2;walkB=walkR=tt<12.1}
 if(tt>=hitT&&!mmHitFx&&tt<hitT+1){mmHitFx=true;mmSpark(deadX,gy-12,18,['#ff004d','#fff1e8','#ffa300'],80);mmShake=4;mmKO=1.4}
 if(tt>=10.6&&!mmRevFx&&tt<11.6){mmRevFx=true;mmSpark(rx+(-12),gy-10,26,['#fff1e8','#29adff','#ffec27'],70)}
 if(tt>=10.6&&tt<10.85)rcol='#fff1e8';
 // fire schedule
 MMSCH.forEach(function(s,i){if(mmFired[i]||tt<s[0])return;mmFired[i]=1;if(s[1]==='r'&&rDead)return;
  if(s[1]==='b'||s[1]==='k'){var sx0=bx+11,b={x:sx0,y:gy-15,vx:165,c:'#ffec27'};if(s[1]==='k'){b.kill=1;b.vx=(deadX-4-sx0)/(hitT-s[0])}mmBul.push(b);mmFl.b=.08}
  else{mmBul.push({x:rx-11,y:gy-15,vx:-165,c:'#ffa300'});mmFl.r=.08}});
 // dodge hops (bullets pass underneath)
 var jyB=0,jyR=0;mmBul.forEach(function(b){if(b.kill)return;if(b.vx<0){var d=b.x-bx;if(d>0&&d<46)jyB=Math.max(jyB,20*Math.sin(Math.PI*(1-d/46)))}else{var d2=rx-b.x;if(d2>0&&d2<46)jyR=Math.max(jyR,20*Math.sin(Math.PI*(1-d2/46)))}});
 mmFl.b=Math.max(0,mmFl.b-dt);mmFl.r=Math.max(0,mmFl.r-dt);
 mmFig(c,bx,gy,'#29adff',1,{walk:walkB,jy:jyB,flash:mmFl.b>0});
 if(rDead)mmFig(c,rx,gy,'#ff004d',-1,{dead:1,fall:rFall});else mmFig(c,rx,gy,rcol,-1,{walk:walkR,jy:jyR,flash:mmFl.r>0});
 // bullets
 mmBul=mmBul.filter(function(b){b.x+=b.vx*dt;if(b.kill&&tt>=hitT)return false;c.fillStyle=b.c;c.fillRect((b.vx>0?b.x-3:b.x)|0,b.y|0,4,1);c.fillStyle='rgba(255,236,39,.35)';c.fillRect((b.vx>0?b.x-9:b.x+4)|0,b.y|0,5,1);return b.x>-10&&b.x<330});
 // revive ring
 if(tt>=7.6&&tt<10.6){var cx=deadX+12,cyy=gy-8;c.lineWidth=2;c.strokeStyle='#3a2a5a';c.beginPath();c.arc(cx,cyy,13,0,6.283);c.stroke();c.strokeStyle='#ffec27';c.beginPath();c.arc(cx,cyy,13,-1.5708,-1.5708+6.283*revP);c.stroke();
  mmTxt(c,'REVIVING',cx,gy-30,7,'#29adff');c.fillStyle='#000';c.fillRect((bx-6)|0,gy-40,12,11);c.fillStyle=(Math.floor(t*4)%2)?'#ffec27':'#fff1e8';c.fillRect((bx-5)|0,gy-39,10,9);mmTxt(c,'R',bx|0,gy-31,7,'#000')}
 if(mmKO>0){mmKO-=dt;mmTxt(c,'K.O.',160+Math.round(Math.sin(t*40)*(mmKO>1.1?2:0)),56,22,'#ff004d')}
 if(tt>=10.6&&tt<11.9)mmTxt(c,'REVIVED!',(rx)|0,(gy-34-(tt-10.6)*14)|0,8,'#ffec27');
 // sparks
 mmPart=mmPart.filter(function(p){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;p.l-=dt;c.fillStyle=p.c;c.fillRect(p.x|0,p.y|0,p.s,p.s);return p.l>0});
 // embers
 mmEmb.forEach(function(e){e.y-=e.s*dt;e.x+=Math.sin(t*1.5+e.p)*6*dt;if(e.y<-3){e.y=184;e.x=Math.random()*320}c.fillStyle=e.c;c.fillRect(e.x|0,e.y|0,1,1)});
 c.restore();
 if(mmS==='mode')mmThumbs();else if(mmS==='onmode')mmOnThumbs()}
function mmThumbSky(c,a,b,w,h,gyy){for(var y=0;y<gyy;y+=3){c.fillStyle=mmMix(a,b,y/gyy);c.fillRect(0,y,w,3)}c.fillStyle='#120a2a';c.fillRect(0,gyy,w,h-gyy);c.fillStyle='#29adff';c.fillRect(0,gyy,w,1)}
function mmOnThumbs(){var t=mmT,gyy=58,a=$('thP').getContext('2d'),b=$('thM').getContext('2d');a.imageSmoothingEnabled=false;b.imageSmoothingEnabled=false;
 // PARTY: four friends on one rooftop, waving shots at each other, with a room-code tag
 mmThumbSky(a,'#1d2b53','#29adff',120,68,gyy);
 [['#29adff',16,1],['#ffec27',42,1],['#00e436',70,-1],['#ff77a8',98,-1]].forEach(function(f,i){mmFig(a,f[1],gyy-Math.max(0,Math.round(Math.sin(t*5+i*1.4)*3)),f[0],f[2],{flash:((t*1.7+i*.4)%1)<.1})});
 mmTxt(a,'ROOM  K7QX',60,11,7,'#ffec27');
 // MATCHMAKING: a radar sweep over a dark map with blips (greyed out by the card anyway)
 b.fillStyle='#0f1638';b.fillRect(0,0,120,68);b.strokeStyle='#29adff';b.lineWidth=1;[12,22,32].forEach(function(r){b.beginPath();b.arc(60,36,r,0,6.2832);b.stroke()});
 b.beginPath();b.moveTo(60,36);b.lineTo(60+Math.cos(t*2.2)*34,36+Math.sin(t*2.2)*34);b.strokeStyle='#00e436';b.lineWidth=2;b.stroke();
 [[78,22],[44,48],[84,46],[38,26]].forEach(function(q,i){if(((t*2.2-Math.atan2(q[1]-36,q[0]-60))%6.2832+6.2832)%6.2832<2.2){b.fillStyle='#ffec27';b.fillRect(q[0],q[1],3,3)}});
 mmTxt(b,'SEARCHING...',60,64,6,'#83769c')}
function mmThumbs(){rngThumb();var t=mmT,c=$('th0').getContext('2d'),gyy=58;c.imageSmoothingEnabled=false;
 mmThumbSky(c,'#2a1a4a','#ff6a3d',120,68,gyy);
 mmFig(c,20,gyy,'#29adff',1,{flash:(t*3%1)<.15});
 for(var k=0;k<2;k++){var bxx=30+((t*90+k*55)%90);c.fillStyle='#ffec27';c.fillRect(bxx|0,gyy-15,3,1)}
 for(var i=0;i<4;i++){var rx2=116-((t*10+i*26)%76);mmFig(c,rx2,gyy,'#ff004d',-1,{walk:1,ph:i*1.7})}
 mmTxt(c,'WAVE 7',4,9,7,'#ffec27','left');
 var d=$('th1').getContext('2d');d.imageSmoothingEnabled=false;
 mmThumbSky(d,'#1d2b53','#7e2553',120,68,gyy);
 mmFig(d,22,gyy,'#29adff',1,{flash:(t*2.2%1)<.12});mmFig(d,98,gyy,'#ff004d',-1,{flash:((t*2.2+.5)%1)<.12});
 var b1=30+((t*80)%64),b2=90-((t*80+30)%64);d.fillStyle='#ffec27';d.fillRect(b1|0,gyy-15,3,1);d.fillStyle='#ffa300';d.fillRect(b2|0,gyy-15,3,1);
 if((t*4%1)<.6){d.strokeStyle='#ffec27';d.lineWidth=2;d.beginPath();d.moveTo(60,4);d.lineTo(54,16);d.lineTo(63,19);d.lineTo(56,32);d.stroke()}
 mmTxt(d,'VS',60,46,14+Math.round(Math.sin(t*6)*1.5),'#fff1e8');
 var e=$('th2').getContext('2d');e.imageSmoothingEnabled=false;
 mmThumbSky(e,'#0f1638','#4b1d52',120,68,gyy);
 // two platforms; the hero shoots, jumps to the other one, shoots, jumps back, forever (4.8s loop). Enemies keep firing at wherever he is.
 var HA=function(tt){var m=((tt%4.8)+4.8)%4.8,q;if(m<1.4)return{x:24,y:44,d:1,st:1};if(m<2.4){q=m-1.4;return{x:24+36*q,y:44-6*q-10*Math.sin(Math.PI*q),d:1,st:0}}if(m<3.8)return{x:60,y:38,d:1,st:1};q=m-3.8;return{x:60-36*q,y:38+6*q-10*Math.sin(Math.PI*q),d:-1,st:0}};
 e.fillStyle='#5f574f';e.fillRect(0,47,5,11);e.fillRect(0,44,34,3);e.fillRect(58,41,4,17);e.fillRect(46,38,28,3);e.fillStyle='#c2c3c7';e.fillRect(0,44,34,1);e.fillRect(46,38,28,1);
 for(var k=0;k<3;k++){var tf=Math.floor(t/.3)*.3-k*.3,ag=t-tf,h2=HA(tf);if(h2.st&&ag<.55){e.fillStyle='#fff1e8';e.fillRect(Math.round(h2.x+11+ag*110),Math.round(h2.y-15),3,1)}}
 [[100,0],[112,.2]].forEach(function(q){for(var k=0;k<2;k++){var tf=Math.floor((t+q[1])/.45)*.45-q[1]-k*.45,ag=t-tf;if(ag<0||ag>=.5)continue;var tg=HA(tf+.35),u=ag/.5,mx=q[0]-11,my=gyy-15;e.fillStyle='#ffec27';e.fillRect(Math.round(mx+(tg.x-mx)*u),Math.round(my+(tg.y-14-my)*u),2,2)}});
 [[100,0],[112,.2]].forEach(function(q){mmFig(e,q[0],gyy,'#ff004d',-1,{flash:((t+q[1])%.45)<.08})});
 var hh=HA(t);mmFig(e,hh.x,hh.y,'#29adff',hh.d,{flash:hh.st&&(t%.3)<.08});
 mmTxt(e,'STAGE',88,11,8,'#ffec27')}

// ---- HELI DROP (duels, round 1): a helicopter flies across the arena and every fighter jumps out above their own spawn point, then the usual 3-2-1 starts.
// The helicopter is built from THREE separate sprites (pre-rendered canvases): the body, the main rotor and the tail rotor, so the rotors can spin on their own.
// Not used on the two indoor maps (Airplane, Ice King's Room). Online: the host sends the helicopter in every snapshot (hl) and a "riding" flag per fighter (fl bit 64) and a parachute flag (fl bit 128).
var HELI=null,DRP=null,HSP=null;
function heliSprites(){if(HSP)return HSP;var u=3;
 function mkc(w,h){var c=document.createElement('canvas');c.width=w*u;c.height=h*u;var g=c.getContext('2d');g.imageSmoothingEnabled=false;return {c:c,g:g}}
 function R(g,col,a,b,w,h){g.fillStyle=col;g.fillRect(a*u,b*u,w*u,h*u)}
 // 1) BODY (nose points right)
 var B=mkc(52,21),g=B.g;
 R(g,'#5f574f',1,1,4,9);R(g,'#8d8f99',1,1,1,9);R(g,'#ff004d',2,1,2,2);          // tail fin
 R(g,'#5f574f',4,7,16,3);R(g,'#8d8f99',4,7,16,1);R(g,'#5f574f',6,10,6,1);        // tail boom + stabilizer
 R(g,'#5f574f',18,5,26,12);R(g,'#5f574f',20,3,22,2);R(g,'#1d2b53',18,15,26,2);    // cabin
 R(g,'#5f574f',24,1,12,2);R(g,'#8d8f99',24,1,12,1);R(g,'#0b0f2b',23,2,1,2);        // engine cowl + exhaust
 R(g,'#ffa300',18,12,26,2);                                                        // stripe
 R(g,'#3a3a45',22,6,11,6);R(g,'#1d2b53',23,7,9,4);                                 // side door
 R(g,'#29adff',35,5,9,6);R(g,'#1c8ad9',35,9,9,2);R(g,'#fff1e8',36,6,3,2);          // cockpit glass
 R(g,'#5f574f',44,9,4,6);R(g,'#29adff',44,7,3,4);R(g,'#5f574f',44,15,3,1);         // nose
 R(g,'#8d8f99',24,16,1,4);R(g,'#8d8f99',38,16,1,4);R(g,'#c2c3c7',20,19,28,1);R(g,'#c2c3c7',48,18,2,1); // skids
 R(g,'#c2c3c7',29,0,2,2);                                                          // rotor mast
 // 2) MAIN ROTOR (own sprite)
 var M=mkc(60,3),m=M.g;R(m,'#c2c3c7',0,1,60,1);R(m,'#8d8f99',3,2,54,1);R(m,'#ff004d',0,1,3,1);R(m,'#ff004d',57,1,3,1);R(m,'#5f574f',28,0,4,3);
 // 3) TAIL ROTOR (own sprite)
 var T=mkc(9,9),t=T.g;R(t,'#c2c3c7',4,0,1,9);R(t,'#c2c3c7',0,4,9,1);R(t,'#5f574f',3,3,3,3);
 return HSP={body:B.c,rotor:M.c,tail:T.c,bw:B.c.width,bh:B.c.height,rw:M.c.width,rh:M.c.height,tw:T.c.width,th:T.c.height,mx:30*u,my:.5*u,tx:3*u,ty:3.5*u}}
function heliDraw(){if(!HELI||(HELI.pat&&!run))return;var S=heliSprites(),tm=performance.now()/1000,d=HELI.dir||1;
 if(HELI.net){var nn=performance.now(),dd=Math.min(.1,(nn-HELI.ln)/1000);HELI.ln=nn;HELI.x+=d*HELI.spd*dd}
 x.save();x.translate(HELI.x,HELI.y);x.rotate(d*.07);x.scale(d,1);x.imageSmoothingEnabled=false;
 x.drawImage(S.body,-S.bw/2,-S.bh/2);
 var sw=S.rw*(.2+.8*Math.abs(Math.cos(tm*34)));
 x.globalAlpha=.92;x.drawImage(S.rotor,S.mx-S.bw/2-sw/2,S.my-S.bh/2-S.rh/2,sw,S.rh);x.globalAlpha=1;
 x.save();x.translate(S.tx-S.bw/2,S.ty-S.bh/2);x.rotate(tm*46);x.drawImage(S.tail,-S.tw/2,-S.th/2);x.restore();
 x.restore();heliLabels();stkLabels()}
function chuteDraw(){var tm=performance.now()/1000,now=performance.now();
 [P].concat(foes,allies).forEach(function(e){
  if(!e||!e.pc||e.dead||e.gone){if(e&&e.pcAt)e.pcAt=0;return}
  if(!e.pcAt)e.pcAt=now;var s=Math.min(1,(now-e.pcAt)/250),sw=Math.sin(tm*2.2+e.x*.05)*3,r=30*s,cx=e.x+sw,cy=e.y-46-30*s-4,col=(e===P?fc(P):e.col)||'#ff004d';
  x.save();x.lineCap='round';
  x.strokeStyle='#c2c3c7';x.lineWidth=1.6;x.beginPath();x.moveTo(cx-r,cy);x.lineTo(e.x-4,e.y-30);x.moveTo(cx+r,cy);x.lineTo(e.x+4,e.y-30);x.moveTo(cx-r*.5,cy);x.lineTo(e.x-1,e.y-44);x.moveTo(cx+r*.5,cy);x.lineTo(e.x+1,e.y-44);x.stroke();
  x.beginPath();x.ellipse(cx,cy,r,r*.72,0,Math.PI,0);x.closePath();x.fillStyle=col;x.fill();
  x.save();x.clip();x.fillStyle='#fff1e8';x.fillRect(cx-r*.62,cy-r,r*.34,r);x.fillRect(cx+r*.28,cy-r,r*.34,r);x.restore();
  x.lineWidth=2;x.strokeStyle='#000';x.beginPath();x.ellipse(cx,cy,r,r*.72,0,Math.PI,0);x.closePath();x.stroke();
  x.restore()})}
function dropInit(solo){DRP=null;HELI=null;
 if(solo){if(gmode!=='endless'||TUT.on||(!stageOn&&(mapSel===2||mapSel===3))||(NET.on&&NET.role!=='host'))return}
 else if(gmode!=='duel'||rnd!==1||stageOn||TUT.on||mapSel===2||mapSel===3||(NET.on&&NET.role!=='host'))return;
 var fs=solo?[P].concat(allies):[P].concat(foes),top=1e9;plats.forEach(function(p){if(p.k==='beam')return;if((p.k!=='r'||mapSel===7)&&p.y<top)top=p.y});
 if(mapSel===7&&!stageOn)top=Math.min(top,craneHov());var hy=Math.min(GY-410,Math.max(-520,Math.min(top,GY)-170)),dir=Math.random()<.5?1:-1,D=Math.max(4.2,Math.min(7.6,(WW+420)/350));
 var stg=!!(solo&&stageOn);if(stg){hy=GY-300;dir=1;D=4.6}
 DRP={t:0,D:D,dir:dir,x0:stg?-190:(dir>0?-190:WW+190),x1:stg?560:(dir>0?WW+190:-190),hy:hy,bn:banner,list:fs.map(function(e){return{e:e,rx:e.x,out:0}})};
 HELI={x:DRP.x0,y:hy,hy:hy,dir:dir,t:0,st:stg?1:0,spd:Math.abs(DRP.x1-DRP.x0)/D};
 fs.forEach(function(e){e.dh=1;e.vx=0;e.vy=0;e.x=HELI.x;e.y=hy+30});
 banner='';countT=0;cdN=0;cdText='';if(solo)freeze=true;sfx('whoosh');camSnap()}
function dropTick(dt){if(!DRP)return;
 var d=DRP,f,all=true,i,q,e,k;d.t+=dt;f=Math.min(1,d.t/d.D);
 HELI.x=d.x0+(d.x1-d.x0)*f;HELI.y=d.hy+Math.sin(d.t*2.6)*4;HELI.t=d.t;
 for(i=0;i<d.list.length;i++){q=d.list[i];e=q.e;
  if(!q.out){
   if(heliOut(q,d)){q.out=1;q.rt=d.t;e.nc=0;e.mc=0;e.dh=0;e.x=q.rx;e.y=HELI.y+30;e.vx=0;e.vy=40;sfx('jump');
    for(k=0;k<6;k++)parts.push({x:e.x+(Math.random()-.5)*16,y:e.y-10,vx:(Math.random()-.5)*160-d.dir*60,vy:-Math.random()*90,l:.35,c:k%2?'#fff1e8':'#c2c3c7',w:4,k:0,ns:1});all=false}
   else{e.dh=1;e.x=HELI.x;e.y=HELI.y+30;e.vx=0;e.vy=0;all=false}}
  else if(!q.done&&!e.g&&!e.dead){all=false;
   // short free-fall, then the parachute opens and slows the fall to a gentle float
   if(heliHum(e))chuteJump(e,heliJumpReq(e)?1:0,dt);
   if(d.t-q.rt>.3&&!e.nc&&!e.mc){e.pc=1;if(e.vy>=0)e.vy=Math.max(125,e.vy-5400*dt)}
   if(e.vy<0&&d.t-q.rt>.4)q.done=1}
  else{q.done=1;if(e.pc){e.pc=0;for(k=0;k<5;k++)parts.push({x:e.x+(Math.random()-.5)*20,y:e.y-3,vx:(Math.random()-.5)*120,vy:-Math.random()*60,l:.3,c:k%2?'#fff1e8':'#c2c3c7',w:4,k:0,ns:1})}}}
 if((d.t>=d.D&&all)||d.t>=d.D+12)dropEnd()}
function dropEnd(){var d=DRP;DRP=null;if(stkOn()&&HELI&&!HELI.st&&!HELI.net)heliPat(d);else HELI=null;d.list.forEach(function(q){q.e.dh=0;q.e.pc=0});banner=d.bn;countT=3;cdN=0;cdText='3'}

// ---- maps (add yours to MAPS and build them in loadMap)
var MAPS=[{n:'Grassy Fields',d:'The original grassy arena.'},{n:'Neon City',d:'Two rooftops. Mind the gap.',hz:1},{n:'Airplane',d:'Overhead bins, seats and two deadly doors.',hz:1},{n:"Ice King's Room",d:'A frozen throne hall. Icicles fall from the ceiling.',hz:1},{n:'Royal Kingdom',d:'A sunlit castle courtyard. Rule the ramparts.'},{n:'Rainbow Skies',d:'Bouncy clouds and rainbow bridges. Watch for the unicorn.',hz:1},{n:'Lava Forge',d:'Lava pits are instant death. Meteors rain from the sky.',hz:1},{n:'Construction Site',d:'A crane swings a steel beam overhead. Ride it, but never get crushed.',hz:1},{n:'Haunted Graveyard',d:'A blood-red moon, a haunted house, bats and ghosts. Happy Halloween!'},{n:'Skyline Sprawl',d:'A sunset megacity: seven tiers of rooftops and three bottomless pits. Room for all 8.'},{n:'Dead Center Range',d:'A shooting range arena: sandbag bunkers, steel catwalks and a control tower. No hazards. Room for all 8.'},{n:'Luxury Yacht',d:'A luxury yacht at sea: stand on the roofs, the water kills. The boat keeps getting bumped, and every 15-30 seconds a huge splash showers the deck with giant water drops that hurl back anyone they hit. Take cover under a roof!',hz:1},{n:'Shock Factory',d:'Three electrified floor panels pulse in a rolling wave: safe, yellow warning, then a live zap. A zap is instant, but it only downs you (it is not a pit), so your team can revive you once the panel goes quiet. Raised platforms are always safe.',hz:1}],mapSel=0;
// Max total players (humans + CPUs) per map. The Airplane cabin and the Ice King's Room are cramped, and the Rainbow Skies clouds and the Construction Site beam get chaotic with a crowd. Every other map is capped at 6; only Neon City and Skyline Sprawl allow the full 8.
var MAPMAX=[6,8,4,4,6,6,6,6,6,8,8,4,6];
function mapOk(i,n){return (n===undefined?np:n)<=(MAPMAX[i]||8)}
function mapRndOk(n){var L=[],i;for(i=0;i<MAPS.length;i++)if(mapOk(i,n))L.push(i);return L.length?L[Math.floor(Math.random()*L.length)]:0}
function mapFirstOk(n,from){var i,k;for(k=0;k<MAPS.length;k++){i=((from||0)+k)%MAPS.length;if(mapOk(i,n))return i}return 0}
// loadMap(i) is where your own map code goes. Right now only map 0 (the built-in layout) exists, so anything else crashes on purpose.
// ---- Map 9: HAUNTED GRAVEYARD (Halloween). Blood-red moon, a haunted house, bats, drifting ghosts, fog and the odd lightning flash.
// Nothing here can hurt you: it is all atmosphere, so there is no hazards toggle for it.
var hallBgC=null;
function hallPlats(){var t1=GY-86,t2=GY-166,t3=GY-244;
 plats=[{x:0,y:GY,w:WW}];
 [.08,.28,.72,.92].forEach(function(f){plats.push({x:Math.round(WW*f-50),y:t1,w:100})});
 [.18,.50,.82].forEach(function(f){var w=f===.5?140:100;plats.push({x:Math.round(WW*f-w/2),y:t2,w:w})});
 [.34,.66].forEach(function(f){plats.push({x:Math.round(WW*f-50),y:t3,w:100})})}
function hallWins(){var cx=Math.round(WW/2);return [[cx-52,GY-125],[cx+22,GY-125],[cx-91,GY-195],[cx-18,GY-185]]}
function hallPump(g,px,by,s,lit){var w=10*s,h=8*s;
 g.fillStyle='#e8590c';g.fillRect(px+s,by-h,w-2*s,h);g.fillRect(px,by-h+2*s,w,h-3*s);
 g.fillStyle='#ff8a2a';g.fillRect(px+2*s,by-h+s,2*s,h-2*s);
 g.fillStyle='#b8400a';g.fillRect(px+w-3*s,by-h+s,s,h-2*s);
 g.fillStyle='#2b6a2f';g.fillRect(px+(w>>1)-(s>>1),by-h-2*s,s,2*s+1);
 if(lit){g.fillStyle='#ffd23f';g.fillRect(px+2*s,by-h+3*s,2*s,2*s);g.fillRect(px+w-4*s,by-h+3*s,2*s,2*s);g.fillRect(px+3*s,by-2*s-(s>>1),w-6*s,s)}}
function hallTree(g,bx,by,h,sd){var k,ty,tx,dir,len;g.strokeStyle='#0a0412';g.lineCap='round';g.lineWidth=Math.max(3,h/14);
 g.beginPath();g.moveTo(bx,by);g.lineTo(bx+sd*4,by-h);g.stroke();
 for(k=0;k<5;k++){ty=by-h*(.35+k*.13);tx=bx+sd*4*(.35+k*.13);dir=(k%2?1:-1)*sd;len=h*(.32-k*.03);
  g.lineWidth=Math.max(2,h/26);g.beginPath();g.moveTo(tx,ty);g.lineTo(tx+dir*len,ty-len*.7);g.stroke();
  g.lineWidth=1.5;g.beginPath();g.moveTo(tx+dir*len*.6,ty-len*.42);g.lineTo(tx+dir*len*.95,ty-len*.4);g.stroke()}}
function hallStone(g,sx,by,w,h,cross){g.fillStyle='#3a3550';
 if(cross){g.fillRect(sx+(w>>1)-3,by-h,6,h);g.fillRect(sx+(w>>1)-9,by-h+8,18,5);g.fillStyle='#524c6c';g.fillRect(sx+(w>>1)-3,by-h,2,h);return}
 g.fillRect(sx,by-h+(w>>1),w,h-(w>>1));g.beginPath();g.arc(sx+w/2,by-h+w/2,w/2,Math.PI,0);g.fill();
 g.fillStyle='#524c6c';g.fillRect(sx,by-h+(w>>1),2,h-(w>>1));g.fillStyle='#262238';g.fillRect(sx+(w>>2),by-(h>>1),w>>1,2);g.fillRect(sx+(w>>2),by-(h>>1)+5,w>>1,2)}
function hallBuild(){var c=document.createElement('canvas');c.width=WW;c.height=GY;var g=c.getContext('2d'),i,k,y,bx,by,cx=Math.round(WW/2),mx=Math.round(WW*.8),sx,sy;
 for(y=0;y<GY;y+=4){g.fillStyle=mmMix('#07031a','#5a1c3c',y/GY);g.fillRect(0,y,WW,4)}
 g.fillStyle='rgba(255,106,0,.10)';g.fillRect(0,GY-170,WW,170);g.fillStyle='rgba(255,106,0,.08)';g.fillRect(0,GY-90,WW,90);
 for(k=0;k<WW/8;k++){sx=(k*97+13)%WW;sy=(k*53+7)%(GY-120);g.globalAlpha=.4+(k%4)*.15;g.fillStyle=k%5===0?'#ffe9b0':'#cfc3ff';g.fillRect(sx,sy,k%7===0?2:1,k%7===0?2:1)}g.globalAlpha=1;
 g.fillStyle='rgba(255,140,40,.12)';g.beginPath();g.arc(mx,90,84,0,7);g.fill();
 g.fillStyle='#ffb347';g.beginPath();g.arc(mx,90,50,0,7);g.fill();g.fillStyle='#ffc766';g.beginPath();g.arc(mx-6,84,42,0,7);g.fill();
 g.fillStyle='#f08a2c';[[-18,-6,8],[10,14,10],[18,-20,6],[-6,24,5]].forEach(function(q){g.beginPath();g.arc(mx+q[0],90+q[1],q[2],0,7);g.fill()});
 g.fillStyle='#1a0b2e';for(bx=0;bx<WW;bx+=8){k=60+Math.round(Math.sin(bx*.009)*30+Math.sin(bx*.031)*12);g.fillRect(bx,GY-k-50,8,k+50)}
 g.fillStyle='#120720';for(bx=0;bx<WW;bx+=8){k=30+Math.round(Math.sin(bx*.017+2)*14);g.fillRect(bx,GY-k-18,8,k+18)}
 [[.07,170,1],[.20,140,-1],[.36,190,1],[.64,150,-1],[.80,180,1],[.94,130,-1]].forEach(function(q){hallTree(g,Math.round(WW*q[0]),GY,q[1],q[2])});
 // the haunted house
 g.fillStyle='#1d1233';g.fillRect(cx-70,GY-150,140,150);g.fillRect(cx-100,GY-210,44,210);
 g.fillStyle='#120a22';g.beginPath();g.moveTo(cx-106,GY-210);g.lineTo(cx-78,GY-264);g.lineTo(cx-50,GY-210);g.closePath();g.fill();
 g.beginPath();g.moveTo(cx-80,GY-150);g.lineTo(cx,GY-218);g.lineTo(cx+80,GY-150);g.closePath();g.fill();
 g.fillStyle='#1d1233';g.fillRect(cx+40,GY-222,14,52);g.fillStyle='#120a22';g.fillRect(cx+38,GY-226,18,5);
 g.fillStyle='#2a1c4a';g.fillRect(cx-70,GY-150,3,150);g.fillRect(cx-100,GY-210,3,210);
 hallWins().forEach(function(w){g.fillStyle='#ffa300';g.fillRect(w[0],w[1],14,20);g.fillStyle='#1d1233';g.fillRect(w[0]+6,w[1],2,20);g.fillRect(w[0],w[1]+9,14,2)});
 g.fillStyle='#0a0412';g.fillRect(cx-12,GY-50,24,50);g.beginPath();g.arc(cx,GY-50,12,Math.PI,0);g.fill();g.fillStyle='#ffa300';g.fillRect(cx+5,GY-26,2,2);
 // graveyard
 for(bx=36;bx<WW-40;bx+=64+((bx*13)%52)){if(Math.abs(bx-cx)<120)continue;hallStone(g,bx,GY,16+((bx*3)%9),26+((bx*7)%26),bx%3===0)}
 for(bx=90;bx<WW-60;bx+=170+((bx*11)%90)){if(Math.abs(bx-cx)<110)continue;hallPump(g,bx,GY,2+(bx%2),true)}
 g.fillStyle='#0a0412';for(bx=0;bx<WW;bx+=9){g.fillRect(bx,GY-30,2,30);g.fillRect(bx-1,GY-34,4,5)}g.fillRect(0,GY-22,WW,2);g.fillRect(0,GY-10,WW,2);
 return hallBgC=c}
function hallBat(px,py,up){x.fillStyle='#0a0412';x.fillRect(px-2,py,4,4);x.fillRect(px-3,py-2,2,2);x.fillRect(px+1,py-2,2,2);
 if(up){x.fillRect(px-9,py-4,6,2);x.fillRect(px-6,py-2,3,2);x.fillRect(px+3,py-4,6,2);x.fillRect(px+3,py-2,3,2)}
 else{x.fillRect(px-9,py+1,6,2);x.fillRect(px-6,py,3,2);x.fillRect(px+3,py+1,6,2);x.fillRect(px+3,py,3,2)}}
function hallGhost(px,py,a,t){x.globalAlpha=a;x.fillStyle='#e8e4ff';x.fillRect(px-9,py-14,18,22);x.fillRect(px-11,py-10,22,14);x.fillRect(px-7,py-17,14,3);
 for(var w=0;w<4;w++)x.fillRect(px-11+w*6,py+8+((w+Math.floor(t*4))%2)*3,5,5);
 x.fillStyle='#1b1030';x.fillRect(px-5,py-8,3,5);x.fillRect(px+2,py-8,3,5);x.fillRect(px-2,py,4,3);x.globalAlpha=1}
function hallBack(){if(!hallBgC||hallBgC.width!==WW)hallBuild();
 var t=performance.now()/1000,k,fx,lf;
 x.fillStyle='#07031a';x.fillRect(0,-700,WW,700);x.imageSmoothingEnabled=false;x.drawImage(hallBgC,0,0);
 hallWins().forEach(function(w,j){x.fillStyle='rgba(29,18,51,'+(.2+.25*Math.sin(t*(3+j)+j*2)).toFixed(2)+')';x.fillRect(w[0]+1,w[1]+1,12,18)});
 x.fillStyle='rgba(20,8,40,.75)';for(k=0;k<3;k++){fx=Math.round(((k*330+t*(7+k*3))%(WW+300))-150);x.fillRect(fx,50+k*34,140,6);x.fillRect(fx+30,44+k*34,80,5)}
 for(k=0;k<6;k++){hallBat(Math.round(((k*311+t*(46+k*9))%(WW+200))-100),Math.round(40+k*19+Math.sin(t*2.3+k)*14),Math.sin(t*14+k*2)>0)}
 for(k=0;k<3;k++)hallGhost(Math.round(((k*420+t*(14+k*5))%(WW+160))-80),Math.round(GY-170-k*38+Math.sin(t*1.7+k*2)*10),.3+.1*Math.sin(t*2+k),t);
 for(k=0;k<3;k++){x.fillStyle='rgba(190,170,230,.09)';for(fx=-((t*(8+k*5)+k*140)%220);fx<WW;fx+=220)x.fillRect(Math.round(fx),GY-34-k*14,160,6+k*2)}
 lf=t%11;if(lf<.09||(lf>.2&&lf<.26)){x.fillStyle='rgba(235,225,255,.22)';x.fillRect(0,-700,WW,700+GY)}}
function hallPlat(p,i){
 if(i===0){x.fillStyle='#2a1a2e';x.fillRect(p.x,p.y,p.w,GH+24);x.fillStyle='#3b2640';for(var bx=p.x+6;bx<p.x+p.w;bx+=22){x.fillRect(bx,p.y+10+((bx*5)%9),6,3)}
  x.fillStyle='#4b3a62';x.fillRect(p.x,p.y,p.w,5);x.fillStyle='#6a4f8a';x.fillRect(p.x,p.y,p.w,1);
  x.fillStyle='#2f6a3a';for(var gx=p.x+3;gx<p.x+p.w;gx+=14){x.fillRect(gx,p.y-2,2,2);x.fillRect(gx+5,p.y-1,2,1)}return}
 x.fillStyle='rgba(0,0,0,.2)';x.fillRect(p.x+4,p.y+12,p.w-8,3);
 x.fillStyle='#403b55';x.fillRect(p.x,p.y,p.w,10);x.fillStyle='#2b2740';x.fillRect(p.x,p.y+7,p.w,3);x.fillStyle='#6b6680';x.fillRect(p.x,p.y,p.w,3);x.fillStyle='#857fa0';x.fillRect(p.x,p.y,p.w,1);
 x.fillStyle='#262238';x.fillRect(p.x+((i*23)%Math.max(8,p.w-30))+8,p.y+3,1,5);x.fillRect(p.x+p.w-16-((i*11)%12),p.y+4,1,4);
 x.fillStyle='#3f7a4a';x.fillRect(p.x+4,p.y+3,8,2);x.fillRect(p.x+p.w-16,p.y+4,10,2);
 x.fillStyle='#e8e4ff';x.fillRect(p.x,p.y+10,1,6);x.fillRect(p.x+1,p.y+10,3,1);x.fillRect(p.x+3,p.y+12,1,1);x.fillRect(p.x+p.w-1,p.y+10,1,6);x.fillRect(p.x+p.w-4,p.y+10,3,1);x.fillRect(p.x+p.w-4,p.y+12,1,1);
 if(i%3!==2){var px=i%2?p.x+10:p.x+p.w-24;x.fillStyle='rgba(255,140,0,.16)';x.fillRect(px-5,p.y-17,22,17);hallPump(x,px,p.y,1+(i%2),true)}}
// ---- Map 10: SKYLINE SPRAWL. A sunset megacity, 4 screens wide (a bit narrower than before) but much taller: seven tiers of rooftop ledges and a street with three bottomless pits (skybridges cross them). No hazards toggle. Allows all 8 players.
function sprH(n){n=Math.floor(n)|0;n=Math.imul(n^(n>>>15),2246822519);n=Math.imul(n^(n>>>13),3266489917);n^=n>>>16;return (n>>>0)/4294967296}
function sprawlPlats(){var st=250,pf=[.22,.5,.78],pwid=170,x0=0,n=Math.floor((WW-200)/st);
 plats=[];
 pf.forEach(function(f){var px=Math.round(WW*f-pwid/2);plats.push({x:x0,y:GY,w:px-x0,b:1});x0=px+pwid});
 plats.push({x:x0,y:GY,w:WW-x0,b:1});
 for(var t=0;t<7;t++){var ty=GY-80*(t+1),off=(t%2)*st/2;
  for(var k=0;k<n;k++){if(t>=4&&k%2)continue;
   var pw=Math.round(80+sprH(k*7+t*131)*50),cx=100+off+k*st+Math.round((sprH(k*13+t*57)-.5)*32);
   if(t===2&&pf.some(function(f){return Math.abs(cx-WW*f)<200}))continue;
   if(cx-pw/2<20||cx+pw/2>WW-20)continue;
   plats.push({x:Math.round(cx-pw/2),y:ty,w:pw})}}
 pf.forEach(function(f){plats.push({x:Math.round(WW*f-130),y:GY-240,w:260})})}
function sprawlBack(){var z=cam.z,hw=W/2/z+80,x0=cam.x-hw,x1=cam.x+hw,t=performance.now()/1000,sxp=Math.round(WW*.62),i,r,bh,lx,sh,a,b,row,col,hh,wy,g,px,pw;
 x.fillStyle='rgba(255,200,120,.22)';x.beginPath();x.arc(sxp,GY-300,130,0,7);x.fill();
 x.fillStyle='#ffd27a';x.beginPath();x.arc(sxp,GY-300,72,0,7);x.fill();x.fillStyle='#ffe9b0';x.beginPath();x.arc(sxp-8,GY-310,58,0,7);x.fill();
 var bx=Math.round(((t*22)%(WW+600))-300);x.fillStyle='#3a1c5c';x.beginPath();x.ellipse(bx,GY-470,46,13,0,0,7);x.fill();x.fillRect(bx-8,GY-460,16,5);x.fillStyle='#ffd27a';x.fillRect(bx+14,GY-473,12,3);
 [{f:.35,c:'#6b2d73',lo:260,hi:560,w:56,s:11,wn:0},{f:.6,c:'#3d1a5c',lo:170,hi:420,w:46,s:23,wn:1},{f:.85,c:'#22103f',lo:70,hi:260,w:40,s:37,wn:1}].forEach(function(L){
  sh=cam.x*(1-L.f);a=Math.floor((x0-sh)/L.w)-1;b=Math.ceil((x1-sh)/L.w)+1;
  for(i=a;i<=b;i++){r=sprH(i*31+L.s);bh=Math.round(L.lo+r*(L.hi-L.lo));lx=Math.round(i*L.w+sh);x.fillStyle=L.c;x.fillRect(lx,GY-bh,L.w-3,bh+60);
   if(r>.78){x.fillRect(lx+(L.w>>1)-1,GY-bh-20,2,20);x.fillStyle=((t*1.5+i)%2<1)?'#ff004d':'#5a1030';x.fillRect(lx+(L.w>>1)-1,GY-bh-22,2,2)}
   if(L.wn&&z>.4){for(row=0;row*10+8<bh-14;row++){wy=GY-bh+8+row*10;for(col=0;col<(L.w-8)/8;col++){hh=sprH(i*131+row*17+col+L.s);if(hh<.34){x.fillStyle=hh<.26?'#ffd27a':'#ff8fb1';x.fillRect(lx+4+col*8,wy,3,4)}}}}}});
 // the three pits: dark chasms cut into the street, with a red glow rising from the bottom
 g=plats.filter(function(q){return q.b}).sort(function(m,n){return m.x-n.x});
 for(i=1;i<g.length;i++){px=g[i-1].x+g[i-1].w;pw=g[i].x-px;if(pw<=0||px+pw<x0||px>x1)continue;
  x.fillStyle='#0a0414';x.fillRect(px,GY-4,pw,900);
  x.fillStyle='rgba(255,90,120,.16)';x.fillRect(px,GY+150,pw,70);x.fillStyle='rgba(255,90,120,.28)';x.fillRect(px,GY+220,pw,90);x.fillStyle='rgba(255,140,100,.45)';x.fillRect(px,GY+310,pw,30)}
 x.fillStyle='rgba(255,140,100,.10)';x.fillRect(x0,GY-130,x1-x0,130)}
function sprawlPlat(p,i){var t=performance.now()/600,hw=W/2/cam.z+80,lo,hi,bx;
 if(p.b){x.fillStyle='#1a0e2c';x.fillRect(p.x,p.y,p.w,700);x.fillStyle='#2b1845';x.fillRect(p.x,p.y,p.w,6);x.fillRect(p.x,p.y,6,700);x.fillRect(p.x+p.w-6,p.y,6,700);x.fillStyle='#ff7a59';x.fillRect(p.x,p.y,p.w,2);
  lo=Math.floor(Math.max(p.x,cam.x-hw)/60)*60;hi=Math.min(p.x+p.w-30,cam.x+hw);
  x.fillStyle='#ffd27a';for(bx=lo+10;bx<hi;bx+=60)if(bx>p.x+30)x.fillRect(bx,p.y+16,24,3);
  x.fillStyle='#32205a';for(bx=lo+40;bx<hi;bx+=120)if(bx>p.x+30)x.fillRect(bx,p.y+26,40,2);
  for(bx=0;bx<24;bx+=8){x.fillStyle=(bx%16)?'#1a0e2c':'#ffd27a';if(p.x>0)x.fillRect(p.x+6+bx,p.y,8,4);if(p.x+p.w<WW-1)x.fillRect(p.x+p.w-30+bx,p.y,8,4)}
  return}
 x.fillStyle='rgba(0,0,0,.22)';x.fillRect(p.x+4,p.y+12,p.w-8,3);
 x.fillStyle='#3d2a63';x.fillRect(p.x,p.y,p.w,10);x.fillStyle='#2a1a47';x.fillRect(p.x,p.y+7,p.w,3);
 x.fillStyle='#ff7a59';x.fillRect(p.x,p.y,p.w,2);x.fillStyle='#ffd27a';x.fillRect(p.x,p.y,p.w,1);
 var r=sprH(Math.round(p.x)*3+i),px=p.x+8+Math.floor(r*Math.max(1,p.w-34));
 if(r<.3){x.fillStyle='#6b6f8a';x.fillRect(px,p.y-9,16,9);x.fillStyle='#4b4f6a';x.fillRect(px+2,p.y-7,12,2);x.fillRect(px+2,p.y-3,12,2)}
 else if(r<.55&&p.w>=90){x.fillStyle='#8a5a44';x.fillRect(px,p.y-18,14,14);x.fillStyle='#5e3b2c';x.fillRect(px+1,p.y-4,2,4);x.fillRect(px+11,p.y-4,2,4);x.fillStyle='#a8715a';x.fillRect(px,p.y-18,14,2)}
 else if(r<.7){x.fillStyle='#4b4f6a';x.fillRect(px,p.y-22,2,22);x.fillStyle=((t+i)%2<1)?'#ff004d':'#5a1030';x.fillRect(px,p.y-24,2,2)}}
// ---- Map 11: LUXURY YACHT. A white luxury yacht in the middle of the sea: the teak main deck and the cabin roofs are the platforms. The sea on both sides kills instantly.
// The boat is always getting little bumps (a tiny hop for everyone standing on it). Every 15-30 seconds a huge wave hits (with a short warning) and launches everyone who is standing on something: jump just before it to dodge it.
// Hazards off in a duel = a boat as wide as the whole arena: no sea, no bumps.
var BT=null;
var BW=null;
function boatReset(){BW=null;BT={t:1.5+Math.random()*1.5,big:15+Math.random()*15,w1:0}}
function boatOn(){return mapSel===11&&!stageOn&&(gmode!=='duel'||duelHaz)}
function boatX0(){return(plats.length&&plats[0].k==='d')?plats[0].x:Math.round(WW*.2)}
function boatX1(){return(plats.length&&plats[0].k==='d')?plats[0].x+plats[0].w:Math.round(WW*.8)}
function boatPits(){return mapSel===11&&!stageOn&&plats.length>0&&plats[0].k==='d'&&plats[0].w<WW-40}
function boatPlats(){var on=boatOn(),x0=on?Math.round(WW*.2):0,x1=on?Math.round(WW*.8):WW,cm=Math.round(WW/2),s=Math.round(WW*.6),t1=GY-88,t2=GY-172,t3=GY-252;
 plats=[{x:x0,y:GY,w:x1-x0,k:'d'}];
 [[.14,150,t1],[.5,200,t1],[.86,150,t1],[.3,130,t2],[.7,130,t2],[.5,170,t3]].forEach(function(q){plats.push({x:Math.round(cm+(q[0]-.5)*s-q[1]/2),y:q[2],w:q[1],k:'r'})});
 plats.forEach(function(p){p.by=p.y;p.cx=p.x+p.w/2;p.sl=0})}
function boatPartsAt(px,py,n,sp){for(var q=0;q<n;q++)parts.push({x:px+(Math.random()-.5)*30,y:py,vx:(Math.random()-.5)*sp,vy:-80-Math.random()*sp,l:.6+Math.random()*.4,c:q%3===0?'#ffffff':q%3===1?'#9fdcff':'#3fa9f5',w:4,k:0,ns:1})}
function boatSplash(e){boatPartsAt(e.x,GY+30,18,380);shake=Math.max(shake,.25);sfx('hit')}
// everyone standing on something (not mid-air) gets thrown up; fighters already in the air are left alone
function boatKick(v){[P].concat(foes,allies).forEach(function(e){if(!e||e.dead||e.hp<=0||e.gone||e.suck||e.dsh>0||!e.g)return;e.vy=-v;e.g=false})}
function boatSmall(){shake=Math.max(shake,.09);boatKick(110+Math.random()*50);boatPartsAt(Math.random()<.5?boatX0():boatX1(),GY+30,5,140)}
// BIG SPLASH: a huge splash erupts in the sea beside one end of the boat and showers the deck with GIANT water drops.
// Every drop that hits a fighter hurls them back a long way. Drops splat on roofs, so standing under a roof is cover.
function boatHurt(e,dr){if(e.abI>0||e.ghT>0||e.hp<=0)return;var d=Math.round((e.mx||100)*(.1+Math.min(.1,dr.r/200)));e.hp-=armHit(e,d);e.nh=0;revCancel(e);splat(e,8,0);
 if(e.hp<=0)hzDie(e,'THE BIG SPLASH');
 if(e===P){flash=.2;sfx('hurt');ui()}}
function boatBig(){shake=Math.max(shake,.5);sfx('hit');var d=Math.random()<.5?1:-1;BW={dir:d,zx:d>0?boatX0()-30:boatX1()+30,t:0,n:0,N:40,drops:[]};boatPartsAt(BW.zx,GY+30,50,700)}
function boatWaveTick(dt){if(!BW)return;var d=BW.dir,now=performance.now(),i,dr,want;BW.t+=dt;
 want=Math.min(BW.N,Math.ceil(BW.t/.7*BW.N)+20);
 while(BW.n<want){BW.n++;BW.drops.push({x:BW.zx+(Math.random()-.5)*220,y:GY+30,vx:d*(220+Math.random()*600),vy:-(420+Math.random()*400),r:6+Math.random()*Math.random()*14})}
 shake=Math.max(shake,BW.t<1?.25:.1);
 for(i=BW.drops.length-1;i>=0;i--){dr=BW.drops[i];var oy=dr.y;dr.vy+=1400*dt;dr.x+=dr.vx*dt;dr.y+=dr.vy*dt;var gone=false;
  if(dr.y>GY+36){gone=true;boatPartsAt(dr.x,GY+30,3,200)}
  else if(dr.vy>0){for(var k=0;k<plats.length;k++){var p=plats[k];if(dr.x>p.x&&dr.x<p.x+p.w&&oy<=p.y&&dr.y>=p.y){gone=true;boatPartsAt(dr.x,p.y,4,260);break}}}
  if(!gone){[P].concat(foes,allies).forEach(function(e){if(gone||!e||e.dead||e.hp<=0||e.gone||e.suck||e.dsh>0||(e.bwT||0)>now)return;
   if(Math.abs(dr.x-e.x)<dr.r+16&&Math.abs(dr.y-(e.y-24))<dr.r+30){gone=true;e.bwT=now+900;e.vy=-320;e.g=false;e.lt=.3;e.lgv=(dr.vx>=0?1:-1)*500;boatPartsAt(e.x,e.y-20,12,480);sfx('hit');boatHurt(e,dr)}})}
  if(gone)BW.drops.splice(i,1)}
 if(BW.n>=BW.N&&!BW.drops.length)BW=null}
function boatWaveDraw(){if(!BW)return;var t=performance.now()/1000,y0=GY+30,q,h,kk=1-BW.t/.8,i,dr,an,c,sn,r;
 if(kk>0){for(q=-5;q<=5;q++){h=(280-Math.abs(q)*44)*kk+Math.round(Math.sin(t*25+q)*10);if(h<6)continue;x.globalAlpha=.9;x.fillStyle='#2a8fe0';x.fillRect(BW.zx+q*22-11,y0-h,22,h+40);x.fillStyle='#58b8ff';x.fillRect(BW.zx+q*22-11,y0-h+10,22,14);x.fillStyle='#ffffff';x.fillRect(BW.zx+q*22-11,y0-h-6,22,16)}}
 x.globalAlpha=.94;
 for(i=0;i<BW.drops.length;i++){dr=BW.drops[i];r=dr.r;an=Math.atan2(dr.vy,dr.vx);c=Math.cos(an);sn=Math.sin(an);
  x.fillStyle='#0f5fa8';x.beginPath();x.moveTo(dr.x+sn*r,dr.y-c*r);x.lineTo(dr.x-sn*r,dr.y+c*r);x.lineTo(dr.x-c*r*2.3,dr.y-sn*r*2.3);x.closePath();x.fill();
  x.beginPath();x.arc(dr.x,dr.y,r,0,7);x.fill();
  x.fillStyle='#2a8fe0';x.beginPath();x.arc(dr.x-r*.12,dr.y-r*.12,r*.76,0,7);x.fill();
  x.fillStyle='#58b8ff';x.beginPath();x.arc(dr.x-r*.2,dr.y-r*.22,r*.45,0,7);x.fill();
  x.fillStyle='#ffffff';x.fillRect(Math.round(dr.x-r*.55),Math.round(dr.y-r*.6),Math.max(3,Math.round(r*.3)),Math.max(3,Math.round(r*.3)))}
 x.globalAlpha=1}
// ---- YACHT ROCKING: the boat itself tilts one way for 0.5 s, then back the other way for 0.5 s (1 s cycle).
// The whole boat (hull + cabins + roofs) turns as one rigid piece about a pivot; every platform tilts with it, and players standing on it ride along.
var ROCK_A=.03,ROCK_PV=-120;
function rockAng(){return Math.sin(performance.now()/1000*Math.PI*2)*ROCK_A}
function rockOn(){return mapSel===11&&!stageOn&&boatPits()}
function boatRockSet(){if(!(mapSel===11&&!stageOn&&plats.length&&plats[0].by!==undefined))return;var a=rockOn()?rockAng():0,sn=Math.sin(a),cs=Math.cos(a),tn=Math.tan(a),cm=Math.round(WW/2),pv=GY+ROCK_PV;
 plats.forEach(function(p){if(p.by===undefined)return;p.y=p.by+(p.cx-cm)*sn+(p.by-pv)*(cs-1);p.sl=tn})}
function boatTick(dt){boatRockSet();if(mapSel!==11||stageOn)return;if(!BT)boatReset();
 if(NET.on&&NET.role==='join')return;
 if(freeze||roundT>0)return;
 boatWaveTick(dt);
 if(!boatOn()){BW=null;BT.t=1.5+Math.random()*1.5;BT.big=15+Math.random()*15;BT.w1=0;return}
 BT.big-=dt;shake=Math.max(shake,.016);boatPartsAt(boatX1()+8,GY+30,1,170);boatPartsAt(boatX0()-8,GY+30,1,170);
 if(BT.big>0&&BT.big<=1.6){if(!BT.w1){BT.w1=1;sfx('alarm')}shake=Math.max(shake,.04+(1.6-BT.big)*.05);return}
 if(BT.big<=0){BT.big=15+Math.random()*15;BT.w1=0;BT.t=2+Math.random()*1.5;boatBig();return}
 BT.t-=dt;if(BT.t<=0){BT.t=.9+Math.random()*1.9;boatSmall()}}
function boatSnap(){if(mapSel!==11||!BT)return 0;return[Math.max(1,Math.min(99,Math.round(BT.big*10)))]}
function boatApply(a){if(mapSel!==11)return;if(!BT)boatReset();BT.big=a[0]/10}
function boatBack(){var t=performance.now()/1000,hw=W/2/cam.z+120,xa=Math.max(-200,Math.floor((cam.x-hw)/36)*36),xb=Math.min(WW+200,cam.x+hw),k,g,hy=GY-70+Math.round(Math.sin(t*1.3)*2+Math.sin(t*9)*shake*8),sx=Math.round(WW*.74);
 g=x.createLinearGradient(0,-900,0,hy);g.addColorStop(0,'#3d9bf0');g.addColorStop(.6,'#8fd3ff');g.addColorStop(1,'#e4f6ff');x.fillStyle=g;x.fillRect(-200,-900,WW+400,hy+900);
 x.fillStyle='rgba(255,240,170,.28)';x.beginPath();x.arc(sx,GY-330,110,0,7);x.fill();x.fillStyle='#fff3b0';x.beginPath();x.arc(sx,GY-330,56,0,7);x.fill();x.fillStyle='#ffe066';x.beginPath();x.arc(sx,GY-330,44,0,7);x.fill();
 for(k=0;k<7;k++){var cx=Math.round((((k*389-t*(80+k*24))%(WW+500)+(WW+500))%(WW+500))-250),cy=GY-420+(k%3)*64;x.fillStyle='rgba(255,255,255,.85)';x.fillRect(cx,cy,90+k%3*30,14);x.fillRect(cx+16,cy-10,56+k%2*20,12);x.fillRect(cx+30,cy-18,30,10)}
 [[.07,240,80],[.93,320,66]].forEach(function(q){var ix=Math.round(((((WW*q[0]-t*42)%(WW+500))+(WW+500))%(WW+500))-250);x.fillStyle='#5f9fb4';x.beginPath();x.moveTo(ix-q[1]/2,hy);x.lineTo(ix-q[1]*.12,hy-q[2]);x.lineTo(ix+q[1]*.1,hy-q[2]*.8);x.lineTo(ix+q[1]/2,hy);x.closePath();x.fill();x.fillStyle='#4f9a6a';x.fillRect(ix-q[1]*.12,hy-q[2],q[1]*.22,6)});
 g=x.createLinearGradient(0,hy,0,GY+900);g.addColorStop(0,'#5cc0ff');g.addColorStop(.12,'#2a8fe0');g.addColorStop(1,'#0a3a7a');x.fillStyle=g;x.fillRect(-200,hy,WW+400,GY+900-hy);
 for(k=xa;k<xb;k+=36){if(Math.sin(t*3+k*.7)>.2){x.fillStyle='rgba(255,255,255,.55)';x.fillRect(k+((k*7)%20),hy+8+((k*13)%52),8,2)}}
 // speed lines: white streaks rip past to the left, faster the nearer they are
 for(k=0;k<30;k++){var sy=hy+8+((k*37)%140),sp=300+(sy-hy)*6+(k%4)*70,sl=40+(k*53)%100,sxp=(((k*251-t*sp)%(WW+400))+(WW+400))%(WW+400)-200;x.fillStyle='rgba(255,255,255,'+(.16+(sy-hy)/560)+')';x.fillRect(sxp,sy,sl,2)}
 for(k=0;k<10;k++){var sy2=GY-400+((k*71)%300),sp2=700+(k%5)*160,sl2=80+(k*61)%140,sxq=(((k*337-t*sp2)%(WW+400))+(WW+400))%(WW+400)-200;x.fillStyle='rgba(255,255,255,.22)';x.fillRect(sxq,sy2,sl2,2)}
 for(k=0;k<3;k++){var gx=Math.round(((k*517+t*(30+k*8))%(WW+300))-150),gy=GY-300-k*46+Math.round(Math.sin(t*2+k)*8),up=Math.sin(t*8+k)>0;x.fillStyle='#ffffff';x.fillRect(gx-1,gy,3,2);x.fillRect(gx-7,gy+(up?-3:1),6,2);x.fillRect(gx+2,gy+(up?-3:1),6,2)}}
function boatHull(p){var x0=p.x,x1=p.x+p.w,y=p.y,k,bx,fx=function(yy,s){return s?x1+34-68*(yy-y)/72:x0-14+40*(yy-y)/72};
 x.fillStyle='#f4f7fb';x.beginPath();x.moveTo(x0-14,y);x.lineTo(x1+34,y);x.lineTo(x1-34,y+72);x.lineTo(x0+26,y+72);x.closePath();x.fill();
 x.fillStyle='#1d3a6e';x.beginPath();x.moveTo(fx(y+46,0),y+46);x.lineTo(fx(y+46,1),y+46);x.lineTo(x1-34,y+72);x.lineTo(x0+26,y+72);x.closePath();x.fill();
 x.fillStyle='#ffd75e';x.beginPath();x.moveTo(fx(y+40,0),y+40);x.lineTo(fx(y+40,1),y+40);x.lineTo(fx(y+43,1),y+43);x.lineTo(fx(y+43,0),y+43);x.closePath();x.fill();
 for(bx=x0+40;bx<x1-30;bx+=64){x.fillStyle='#ffd75e';x.beginPath();x.arc(bx,y+24,7,0,7);x.fill();x.fillStyle='#2b6fb8';x.beginPath();x.arc(bx,y+24,5,0,7);x.fill();x.fillStyle='#bfe6ff';x.fillRect(bx-3,y+21,3,2)}
 x.fillStyle='#c8914f';x.fillRect(x0-10,y,p.w+36,9);x.fillStyle='#8e5f30';x.fillRect(x0-10,y+4,p.w+36,1);for(bx=x0+6;bx<x1+20;bx+=26){x.fillRect(bx,y,1,4);x.fillRect(bx+13,y+5,1,4)}
 x.fillStyle='#ffd75e';x.fillRect(x0-10,y,p.w+36,1);
 x.fillStyle='#e8eef6';[x0+4,x1-104].forEach(function(rx){for(var q=0;q<=100;q+=20)x.fillRect(rx+q,y-16,2,16);x.fillRect(rx,y-16,102,2)})}
function boatPlat(p,i){if(!rockOn()||p.by===undefined){boatPlatDraw(p,i);return}
 var a=rockAng(),cm=Math.round(WW/2),pv=GY+ROCK_PV,sv=plats.map(function(q){return q.y});
 plats.forEach(function(q){if(q.by!==undefined)q.y=q.by});
 x.save();x.translate(cm,pv);x.rotate(a);x.translate(-cm,-pv);boatPlatDraw(p,i);x.restore();
 plats.forEach(function(q,j){q.y=sv[j]})}
function boatPlatDraw(p,i){var t=performance.now()/1000,k,q,lo=null,bx,h,r,rows,px;
 if(p.k==='d'){boatHull(p);return}
 for(k=0;k<plats.length;k++){q=plats[k];if(q===p||q.y<=p.y)continue;if(Math.min(p.x+p.w,q.x+q.w)-Math.max(p.x,q.x)>=p.w*.5&&(lo===null||q.y<lo.y))lo=q}
 h=(lo?lo.y:GY)-(p.y+10);
 if(h>20){x.fillStyle='#eaf1f8';x.fillRect(p.x+7,p.y+10,p.w-14,h);x.fillStyle='#c9d6e4';x.fillRect(p.x+7,p.y+10,3,h);x.fillRect(p.x+p.w-10,p.y+10,3,h);
  rows=Math.max(1,Math.floor((h-16)/42));
  for(r=0;r<rows;r++)for(bx=p.x+20;bx<p.x+p.w-30;bx+=30){var wy=p.y+22+r*42;x.fillStyle='#2b4f86';x.fillRect(bx,wy,16,18);x.fillStyle='#7fb6ff';x.fillRect(bx,wy,16,2);x.fillRect(bx+2,wy+4,3,10)}
  if(lo&&lo.k==='d'){x.fillStyle='#8a5a2b';x.fillRect(p.x+Math.round(p.w/2)-7,p.y+10+h-26,14,26);x.fillStyle='#ffd75e';x.fillRect(p.x+Math.round(p.w/2)+3,p.y+10+h-14,2,2)}}
 x.fillStyle='#ffffff';x.fillRect(p.x,p.y,p.w,5);x.fillStyle='#d5e0ec';x.fillRect(p.x,p.y+5,p.w,3);x.fillStyle='#1d3a6e';x.fillRect(p.x,p.y+8,p.w,3);
 for(bx=p.x;bx<p.x+p.w-4;bx+=10){x.fillStyle=((bx-p.x)/10%2)?'#ffffff':'#1d3a6e';x.fillRect(bx,p.y+11,10,4)}
 x.fillStyle='#ffd75e';x.fillRect(p.x,p.y,p.w,1);x.fillRect(p.x,p.y,2,11);x.fillRect(p.x+p.w-2,p.y,2,11);
 if(p.y<=GY-250){var mx=p.x+Math.round(p.w*.25);x.fillStyle='#e6edf6';x.fillRect(mx,p.y-40,3,40);x.fillRect(mx-7+Math.round(Math.sin(t*3)*7),p.y-44,16,3);x.fillStyle='#ff004d';var fl=14+Math.round(Math.sin(t*14)*3);x.fillRect(mx-fl,p.y-40,fl,6);
  x.fillStyle='#e6edf6';x.fillRect(p.x+Math.round(p.w*.75),p.y-26,2,26);x.fillRect(p.x+Math.round(p.w*.75)-6,p.y-22,14,2)}
 else if(p.w>=130){px=p.x+10;x.fillStyle='#f4f7fb';x.fillRect(px,p.y-4,18,3);x.fillStyle='#1d3a6e';x.fillRect(px,p.y-1,18,1);x.fillStyle='#f4f7fb';x.fillRect(px,p.y-9,3,6);
  px=p.x+p.w-26;x.fillStyle='#ffd75e';x.fillRect(px+10,p.y-28,2,28);for(r=0;r<5;r++){x.fillStyle=r%2?'#ffffff':'#ff4d6d';x.fillRect(px+11-(14-r*3),p.y-30+r*3,(14-r*3)*2,3)}}}
function boatFront(){var t=performance.now()/1000,hw=W/2/cam.z+120,xa=Math.max(-200,Math.floor((cam.x-hw)/8)*8),xb=Math.min(WW+200,cam.x+hw),y0=GY+30,k,wy;
 x.globalAlpha=.6;x.fillStyle='#1478c8';x.fillRect(xa,y0,xb-xa,900);x.globalAlpha=.3;x.fillStyle='#08306a';x.fillRect(xa,y0+70,xb-xa,830);x.globalAlpha=1;
 for(k=xa;k<xb;k+=8){wy=y0+Math.round(Math.sin(t*8+k*.05)*3+Math.sin(t*4.5+k*.017)*2);x.fillStyle='#58b8ff';x.fillRect(k,wy-3,8,6);if(((k>>3)+Math.floor(t*22))%9===0){x.fillStyle='#eaf8ff';x.fillRect(k,wy-4,8,2)}}
 if(boatPits()){var bx0=boatX0(),bx1=boatX1(),q2;
  for(q2=0;q2<26;q2++){var sy3=y0+10+((q2*31)%150),sp3=520+(q2%5)*150,sl3=60+(q2*47)%130,sx3=(((q2*313-t*sp3)%(WW+400))+(WW+400))%(WW+400)-200;x.fillStyle='rgba(255,255,255,'+(.42-(sy3-y0)/520)+')';x.fillRect(sx3,sy3,sl3,2)}
  for(q2=0;q2<28;q2++){var fh=3+Math.round(Math.abs(Math.sin(t*17+q2*1.3))*6*(1-q2/32));x.globalAlpha=Math.max(0,.95-q2/30);x.fillStyle='#ffffff';x.fillRect(bx0-12-q2*11,y0-fh+2,12,fh+5);if(q2%2===0){x.fillStyle='#bfe9ff';x.fillRect(bx0-4-q2*11-Math.round(Math.sin(t*9+q2)*4),y0+9+(q2%3)*7,14,3)}}
  for(q2=0;q2<10;q2++){var bh=Math.round((11-q2)*1.7+Math.abs(Math.sin(t*15+q2))*5);x.globalAlpha=.95;x.fillStyle=q2%3?'#ffffff':'#d8f2ff';x.fillRect(bx1+4+q2*6,y0+3-bh,7,bh+4)}
  x.globalAlpha=1}
 if(boatPits()){[boatX0()-6,boatX1()-4].forEach(function(fx,j){for(var q=0;q<5;q++){x.fillStyle='rgba(255,255,255,.85)';x.fillRect(fx-10+q*7+Math.round(Math.sin(t*3+q+j)*3),y0-4+(q%2)*3,8,4)}})}
 boatWaveDraw();
 if(BT&&BT.big>0&&BT.big<=1.6){var ty=cam.y-H/(2*cam.z)+70/cam.z,fs=Math.round(18/cam.z);x.textAlign='center';x.font='bold '+fs+"px 'Press Start 2P',monospace";x.fillStyle='#000';x.fillText('BIG SPLASH - TAKE COVER!',cam.x+2/cam.z,ty+2/cam.z);x.fillStyle=(Math.floor(t*8)%2)?'#ff004d':'#ffec27';x.fillText('BIG SPLASH - TAKE COVER!',cam.x,ty)}}
function boatThumb(c){var y;for(y=0;y<40;y+=2){c.fillStyle=mmMix('#5fb8ff','#d8f2ff',y/40);c.fillRect(0,y,120,2)}
 c.fillStyle='#ffec27';c.fillRect(96,6,10,10);c.fillStyle='#fff';c.fillRect(10,8,22,3);c.fillRect(15,5,10,3);c.fillRect(64,14,20,3);c.fillRect(68,11,10,3);
 for(y=38;y<68;y+=2){c.fillStyle=mmMix('#2a8fe0','#0b4a9a',(y-38)/30);c.fillRect(0,y,120,2)}
 c.fillStyle='#e6edf6';[[24,38,18],[50,38,22],[80,38,16],[34,30,14],[70,30,14],[48,22,24]].forEach(function(q){c.fillRect(q[0],q[1]+2,q[2],8);c.fillStyle='#2b4f86';c.fillRect(q[0]+3,q[1]+5,3,3);c.fillRect(q[0]+q[2]-7,q[1]+5,3,3);c.fillStyle='#e6edf6'});
 c.fillStyle='#ffffff';[[22,37,22],[48,37,26],[78,37,20],[32,29,18],[68,29,18],[46,21,28]].forEach(function(q){c.fillRect(q[0],q[1],q[2],2);c.fillStyle='#1d3a6e';c.fillRect(q[0],q[1]+2,q[2],1);c.fillStyle='#ffffff'});
 c.fillStyle='#f4f7fb';c.beginPath();c.moveTo(14,46);c.lineTo(106,46);c.lineTo(96,58);c.lineTo(22,58);c.closePath();c.fill();
 c.fillStyle='#1d3a6e';c.beginPath();c.moveTo(19,53);c.lineTo(102,53);c.lineTo(96,58);c.lineTo(22,58);c.closePath();c.fill();c.fillStyle='#ffd75e';c.fillRect(18,52,84,1);c.fillStyle='#c8914f';c.fillRect(14,45,92,2);
 c.fillStyle='rgba(20,120,200,.65)';c.fillRect(0,55,120,13);c.fillStyle='#e6f6ff';[[8,55],[30,56],[52,55],[74,57],[96,55],[112,56]].forEach(function(q){c.fillRect(q[0],q[1],8,1)});c.fillStyle='#fff';c.fillRect(10,53,6,2);c.fillRect(100,53,6,2)}
function loadMap(i){mapSel=i;planeReset();mapBg(i);layout();if(!run){corpses=[];stains=[];P.x=SX();camSnap();draw()}}

// ---- Map 2: NEON CITY (twice as wide as Classic, five tiers of rooftops)
function SX(){return stageOn?120:mapSel===1||mapSel===2?Math.round(WW*.25):mapSel===9?Math.round(WW*.36):WW/2}
function bigPlats(){var gap=Math.round(WW*.1/4)*4,bw=Math.round((WW-gap)/2),tiers=[320,230,150,70,-10],pk=0;
 plats=(gmode==='duel'&&!duelHaz)?[{x:0,y:GY,w:WW,b:1}]:[{x:0,y:GY,w:bw,b:1},{x:WW-bw,y:GY,w:bw,b:1}];
 [[0,bw],[WW-bw,WW]].forEach(function(r){var span=r[1]-r[0]-160,N=Math.max(2,Math.floor(span/215)),st=span/N,mid=(r[0]+r[1])/2;
  tiers.forEach(function(ty,t){var n=(t%2)?N-1:N;
   for(var k=0;k<n;k++){var pw=63*(platMul[pk++]||1),cx=mid+(k-(n-1)/2)*st;
    plats.push({x:Math.max(r[0]+10,Math.min(r[1]-10-pw,Math.round(cx-pw/2))),y:ty,w:pw})}})});
 [[325,0],[230,-70],[230,70],[150,0],[70,-70],[70,70],[-10,0]].forEach(function(g){plats.push({x:Math.round(WW/2+g[1]-31),y:g[0],w:63})})}
// AI never walks, dashes or jumps into the pit
function aiOK(e){return !e.hum&&(e!==P||e.cpu)}
function pitSafe(nx,ey){for(var i=0;i<plats.length;i++){var q=plats[i];if(nx>=q.x-6&&nx<=q.x+q.w+6&&q.y>=ey-4)return true}return false}
function pitGuard(e){if(!e.g||e.hp<=0||e.dead)return;
 if(e.vx){var d=e.vx>0?1:-1,la=e.dsh>0?130:26;if(!pitSafe(e.x+d*la,e.y)){e.vx=0;if(e.dsh>0)e.dsh=0}}
 if(e.vy<0&&!pitSafe(e.x+(e.vx||0)*.72,e.y-110))e.vy=0}
function neonPlat(p,i){var t=performance.now()/600;
 if(p.b){x.fillStyle='#0f0a24';x.fillRect(p.x,p.y,p.w,800);x.fillStyle='#1c1140';x.fillRect(p.x,p.y,6,800);x.fillRect(p.x+p.w-6,p.y,6,800);
  x.fillStyle='#ff2bd6';x.fillRect(p.x,p.y,p.w,3);x.fillStyle='#29adff';x.fillRect(p.x,p.y+3,p.w,1);
  x.fillStyle='#ffec27';for(var bx=p.x+10;bx<p.x+p.w-20;bx+=48)x.fillRect(bx,p.y+8,20,2);
  for(var wy=p.y+16;wy<p.y+150;wy+=14)for(var wx=p.x+20;wx<p.x+p.w-20;wx+=26){var hh=((wx*7+wy*13)>>2)%7;if(hh<3){x.fillStyle=hh===0?'#29adff':hh===1?'#ffec27':'#ff77a8';x.fillRect(wx,wy,8,8)}}
  return}
 if(i===0){x.fillStyle='#0f0a24';x.fillRect(p.x,p.y,p.w,GH);x.fillStyle='#ff2bd6';x.fillRect(p.x,p.y,p.w,3);x.fillStyle='#29adff';x.fillRect(p.x,p.y+3,p.w,1);
  x.fillStyle='#ffec27';for(var bx=p.x;bx<p.x+p.w;bx+=48){x.fillRect(bx,p.y+16,20,3)}
  x.fillStyle='#2a1f5c';for(var bx2=p.x+24;bx2<p.x+p.w;bx2+=48){x.fillRect(bx2,p.y+26,20,3)}return}
 x.fillStyle='#2a1f5c';x.fillRect(p.x,p.y,p.w,10);x.fillStyle='#00e5ff';x.fillRect(p.x,p.y,p.w,3);
 x.fillStyle='#ff2bd6';x.fillRect(p.x,p.y,4,10);x.fillRect(p.x+p.w-4,p.y,4,10);
 x.fillStyle='#120a2a';x.fillRect(p.x+4,p.y+7,p.w-8,3);
 x.fillStyle=((t+p.x/63)%2<1)?'#ffec27':'#ff77a8';for(var lx=p.x+10;lx<p.x+p.w-8;lx+=14)x.fillRect(lx,p.y+5,3,2)}
var bgCache=null;
function neonBgUrl(){if(bgCache)return bgCache;var c=document.createElement('canvas');c.width=512;c.height=260;var g=c.getContext('2d'),s=7;
 function rnd(){s=(s*1664525+1013904223)>>>0;return s/4294967296}
 var cols=['#120a3a','#2a0f5c','#5b1b6e','#a02a7a','#ff4fa3'];for(var y=0;y<260;y+=2){var f=Math.min(1,y/200),ci=f*(cols.length-1),a=cols[Math.floor(ci)],b=cols[Math.min(cols.length-1,Math.floor(ci)+1)];g.fillStyle=mmMix(a,b,ci-Math.floor(ci));g.fillRect(0,y,512,2)}
 g.fillStyle='#fff1e8';for(var i=0;i<70;i++)g.fillRect(Math.floor(rnd()*512),Math.floor(rnd()*110),1,1);
 g.fillStyle='#ffec27';g.beginPath();g.arc(370,150,48,0,7);g.fill();g.fillStyle='#ff77a8';for(var sy=128;sy<198;sy+=8){g.fillRect(320,sy,100,sy>160?3:1+((sy-128)>>4))}
 function layer(col,minH,maxH,minW,maxW,win,seed){s=seed;var xx=0;while(xx<512){var w=minW+Math.floor(rnd()*(maxW-minW)),h=minH+Math.floor(rnd()*(maxH-minH));if(xx+w>512)w=512-xx;g.fillStyle=col;g.fillRect(xx,260-h,w,h);
  if(win){for(var wy=260-h+6;wy<252;wy+=8)for(var wx=xx+3;wx<xx+w-3;wx+=6)if(rnd()<.28){g.fillStyle=['#ffec27','#29adff','#ff77a8'][Math.floor(rnd()*3)];g.fillRect(wx,wy,2,3)}}
  if(w>20&&rnd()<.35){g.fillStyle=col;g.fillRect(xx+(w>>1),260-h-12,1,12);g.fillStyle='#ff004d';g.fillRect(xx+(w>>1),260-h-13,1,1)}xx+=w}}
 layer('#2a1450',60,120,18,40,false,11);layer('#120a2a',30,90,16,34,true,23);
 return bgCache=c.toDataURL()}
function mapBg(i){var b=$('bg');if(rndView()){b.style.backgroundColor='#0b0f2b';b.style.backgroundImage='';return}if(rngMap()){b.style.backgroundColor='#3f9fec';b.style.backgroundImage='';return}if(i===1){b.style.backgroundColor='#14082e';b.style.backgroundImage='url('+neonBgUrl()+')'}else if(i===2){b.style.backgroundColor='#3a86ff';b.style.backgroundImage='url('+planeBgUrl()+')'}else if(i===3){b.style.backgroundColor='#0e2238';b.style.backgroundImage=''}else if(i===4){b.style.backgroundColor='#4da6ff';b.style.backgroundImage=''}else if(i===5){b.style.backgroundColor='#2d6fd6';b.style.backgroundImage=''}else if(i===6){b.style.backgroundColor='#2a0a06';b.style.backgroundImage=''}else if(i===7){b.style.backgroundColor='#7a4e8a';b.style.backgroundImage=''}else if(i===8){b.style.backgroundColor='#07031a';b.style.backgroundImage=''}else if(i===9){b.style.backgroundColor='#7b2d8e';b.style.backgroundImage='linear-gradient(#1c0b3f,#5a2380 35%,#c4457a 70%,#ffb36b)'}else if(i===11){b.style.backgroundColor='#8fd3ff';b.style.backgroundImage=''}else if(i===12){b.style.backgroundColor='#0b1220';b.style.backgroundImage=''}else{b.style.backgroundColor='';b.style.backgroundImage=''}}
function mapUi(){var b=document.querySelectorAll('#maps .wp');for(var i=0;i<b.length;i++){b[i].classList.toggle('on',i===mapSel);b[i].setAttribute('aria-pressed',i===mapSel)}}
function selMap(i){if(run)return;loadMap(i);mapSel=i;mapUi()}

// ---- Map 3: AIRPLANE (one row of overhead bins, a row of chairs, and a cabin door that opens mid-flight and sucks people out)
var DOOR={s:0,t:7,o:0,to:0,bt:0},PDH=110,PCY=176,planeBgCache=null;
// Door suction: DOOR_RANGE = how far from a door the pull reaches. CPUs and players are treated identically.
var DOOR_RANGE=320;
function planeReset(){DOOR={s:0,t:6+Math.random()*3,o:0,to:0,bt:0};iceReset();skyReset();lavaReset();boatReset();shockReset()}
function doorOn(){return mapSel===2&&!stageOn&&(gmode!=='duel'||duelHaz)}
function planePlats(){var SY=GY-36,BY=GY-100,lim=WW-250,pitch=128,n=Math.max(1,Math.floor((lim-80)/pitch)+1),nb=Math.max(2,Math.round(WW/520)),k,md=WW/2,sx,bx;
 plats=[{x:0,y:GY,w:WW}];
 for(k=0;k<n;k++){sx=80+k*pitch-26;if(sx+52>md-70&&sx-2<md+70)continue;plats.push({x:sx,y:SY,w:52,k:'s'})}
 for(k=0;k<nb;k++){bx=Math.round(40+(k+1)*lim/(nb+1)-85);if(bx+170>md-60&&bx<md+60)bx=(bx+85<md)?Math.round(md-60-170):Math.round(md+60);plats.push({x:bx,y:BY,w:170,k:'b'})}
 plats.push({x:WW-294,y:BY,w:170,k:'b'});
 plats.push({x:Math.round(md-38),y:GY-176,w:76,k:'d'});plats.push({x:WW-64,y:GY-176,w:64,k:'d'});
 plats.push({x:24,y:PCY-24,w:WW-48,k:'r'})}
function planeKill(e){if(heliFalling(e)&&heliSave(e))return;e.vn=1;
 if(gmode==='endless'&&(e===P||allies.indexOf(e)>=0)&&plats.length){var tp=plats[Math.floor(Math.random()*plats.length)];e.x=tp.x+Math.min(14,tp.w/2)+Math.random()*Math.max(0,tp.w-28);e.y=tp.y;e.vx=0;e.vy=0;e.hp=0;e.lk=null;e.dz='SUCKED OUT';e.fell=2}
 else{e.hp=0;hzDie(e,'SUCKED OUT');e.fell=2}}
function planeTick(dt){
 if(mapSel!==2||stageOn)return;
 if(NET.on&&NET.role==='join')return;
 if(freeze||roundT>0)return;
 if(!doorOn()){DOOR.s=0;DOOR.o=0;DOOR.to=0;DOOR.t=6;return}
 DOOR.t-=dt;
 if(DOOR.t<=0){
  if(DOOR.s===0){DOOR.s=1;DOOR.t=1.5;DOOR.bt=0}
  else if(DOOR.s===1){DOOR.s=2;DOOR.t=3.8;sfx('whoosh')}
  else{DOOR.s=0;DOOR.t=6+Math.random()*3.5}}
 if(DOOR.s===1){DOOR.bt-=dt;if(DOOR.bt<=0){DOOR.bt=.5;sfx('alarm')}}
 var tg=DOOR.s===2?1:0;DOOR.o+=(tg>DOOR.o?1:-1)*Math.min(Math.abs(tg-DOOR.o),dt*2.2);
 [P].concat(foes,allies).forEach(function(e){
  if(!e||e.dead||e.hp<=0||e.gone)return;
  if(e.suck){e.x+=(e.stx-e.x)*Math.min(1,dt*14);e.vx=0;e.vy=-200;e.suckT-=dt;if(e.suckT<=0){e.suck=0;planeKill(e)}return}
  if(DOOR.o<.45)return;
  var dd=WW-e.x,md=WW/2-e.x,am=Math.abs(md),cb=e.y>GY-PDH*DOOR.o;
  if(e.y>PCY-16){if(dd<DOOR_RANGE)e.x+=110*(1-dd/DOOR_RANGE)*DOOR.o*dt;if(am<DOOR_RANGE)e.x+=(md>0?1:-1)*110*(1-am/DOOR_RANGE)*DOOR.o*dt}
  if(e.x>=WW-46&&cb){e.suck=1;e.stx=WW-24;e.suckT=.35;e.vx=0;if(e.dsh>0)e.dsh=0}
  else if(am<=22&&cb){e.suck=1;e.stx=WW/2+3;e.suckT=.35;e.vx=0;if(e.dsh>0)e.dsh=0}})}
function planeBgUrl(){if(planeBgCache)return planeBgCache;var c=document.createElement('canvas');c.width=512;c.height=260;var g=c.getContext('2d'),s=5;
 function rnd(){s=(s*1664525+1013904223)>>>0;return s/4294967296}
 for(var y=0;y<260;y+=2){g.fillStyle=mmMix('#2a6fe0','#cfeeff',Math.min(1,y/230));g.fillRect(0,y,512,2)}
 for(var i=0;i<14;i++){var cx=Math.floor(rnd()*470),cy=30+Math.floor(rnd()*190),w=40+Math.floor(rnd()*70);g.fillStyle='#fff';g.fillRect(cx,cy,w,8);g.fillRect(cx+8,cy-6,w-22,6);g.fillRect(cx+14,cy+8,w-30,5);g.fillStyle='#e3f2ff';g.fillRect(cx,cy+6,w,2)}
 return planeBgCache=c.toDataURL()}
function planeBack(){var t=performance.now()/1000,CY=PCY,i,k;
 if(NET.on&&NET.role==='join')DOOR.o+=(DOOR.to-DOOR.o)*.35;
 // roof skin, ceiling, wall
 x.fillStyle='#dfe6ee';x.fillRect(0,CY-24,WW,24);x.fillStyle='#fff';x.fillRect(0,CY-24,WW,3);x.fillStyle='#9aa7b4';x.fillRect(0,CY-5,WW,5);
 x.fillStyle='#8896a4';for(i=20;i<WW;i+=40)x.fillRect(i,CY-14,3,3);
 x.fillStyle='#efe7d6';x.fillRect(0,CY,WW,18);x.fillStyle='#fff6c2';for(i=30;i<WW-60;i+=96)x.fillRect(i,CY+6,60,4);
 x.fillStyle='#d9cfba';x.fillRect(0,CY+18,WW,GY-CY-18);
 x.fillStyle='#c4b69a';x.fillRect(0,330,WW,GY-330);x.fillStyle='#8a7b62';x.fillRect(0,330,WW,3);
 x.fillStyle='#c8bda5';for(i=0;i<WW;i+=128)x.fillRect(i+2,CY+18,2,312);
 x.fillStyle='#a89a80';x.fillRect(0,CY+18,22,GY-CY-18);
 // windows (one per chair row)
 for(i=1;i<plats.length;i++){var p=plats[i];if(p.k!=='s')continue;var wx=p.x+6,wy=CY+30,h=((p.x*7)>>3)%3;
  x.fillStyle='#8a7b62';x.fillRect(wx-3,wy-3,46,44);x.fillStyle='#d9cfba';x.fillRect(wx-3,wy-3,3,3);x.fillRect(wx+40,wy-3,3,3);x.fillRect(wx-3,wy+38,3,3);x.fillRect(wx+40,wy+38,3,3);
  x.fillStyle='#7cc8ff';x.fillRect(wx,wy,40,38);x.fillStyle='#bfe9ff';x.fillRect(wx,wy+22,40,16);
  x.save();x.beginPath();x.rect(wx,wy,40,38);x.clip();
  x.fillStyle='#fff';for(k=0;k<2;k++){var cx=Math.round(wx+46-((t*(80+k*30)+h*23+p.x*.37+k*41)%92)),cy=wy+11+k*9+h*2;x.fillRect(cx,cy+3,16,5);x.fillRect(cx+4,cy,8,3)}
  x.fillStyle='rgba(255,255,255,.55)';for(k=0;k<3;k++)x.fillRect(Math.round(wx+44-((t*260+k*37+p.x)%90)),wy+8+k*11,10,1);
  x.restore();
  x.fillStyle='#efe7d6';x.fillRect(wx,wy,40,6+h*8)}
 // cabin door (end wall)
 planeDoor(WW-52,0,t);planeDoor(WW/2-26,1,t)}
function planeDoor(dx,mid,t){var dy=GY-PDH,o=DOOR.o,k;
 x.fillStyle='#7a6e58';x.fillRect(dx,dy-12,52,PDH+12);
 x.fillStyle='#6ec6ff';x.fillRect(dx+6,dy,46,PDH);x.fillStyle='#bfe9ff';x.fillRect(dx+6,dy+PDH*.55,46,PDH*.45);
 if(o>.05){x.fillStyle='#fff';for(k=0;k<10;k++)x.fillRect(dx+6+((t*900+k*29)%46),dy+10+((k*37)%(PDH-14)),14,2)}
 var ph=Math.round(PDH*(1-o));
 x.fillStyle='#f1ece0';x.fillRect(dx+6,dy,46,ph);x.fillStyle='#c8bda5';x.fillRect(dx+6,dy+ph-4,46,4);
 if(ph>40){x.fillStyle='#7cc8ff';x.fillRect(dx+20,dy+14,18,18);x.fillStyle='#8a7b62';x.fillRect(dx+20,dy+14,18,2)}
 if(ph>PDH*.55+10){x.fillStyle='#8a7b62';x.fillRect(dx+10,dy+PDH*.55,12,4)}
 x.fillStyle='#0b6623';x.fillRect(dx+4,dy-34,46,18);x.fillStyle='#fff';x.font="bold 10px 'Press Start 2P',monospace";x.textAlign='center';x.fillText('EXIT',dx+27,dy-21);
 if(DOOR.s===1&&Math.floor(t*4)%2===0){x.fillStyle='#ff004d';x.fillRect(dx+4,dy-46,46,8);x.fillRect(dx-8,dy,5,PDH);x.fillStyle='#ff004d';x.fillText('! DOOR !',dx-60,dy-4)}
 // wind rushing toward the door
 if(o>.05){x.globalAlpha=Math.min(1,o)*.7;x.fillStyle='#fff';for(k=0;k<16;k++){var u=(t*520+k*131)%330,yy=GY-8-((k*53)%(PDH+30)),ln=18+(k%3)*8;if(mid){var dc=330-u;x.fillRect(k%2?dx+26+dc:dx+26-dc-ln,yy,ln,2)}else x.fillRect(dx-u,yy,ln,2)}x.globalAlpha=1}}
function planePlat(p,i){
 if(p.k==='r')return;
 if(p.k==='d'){x.fillStyle='#8a7b62';x.fillRect(p.x+3,p.y+8,4,GY-PDH-12-(p.y+8));x.fillRect(p.x+p.w-7,p.y+8,4,GY-PDH-12-(p.y+8));
  x.fillStyle='#e8dfca';x.fillRect(p.x,p.y,p.w,8);x.fillStyle='#fff';x.fillRect(p.x,p.y,p.w,2);x.fillStyle='#b9ac91';x.fillRect(p.x,p.y+6,p.w,2);return}
 if(i===0){x.fillStyle='#2b3a67';x.fillRect(p.x,p.y,p.w,GH);x.fillStyle='#c2c3c7';x.fillRect(p.x,p.y,p.w,3);
  x.fillStyle='#ab5236';for(var bx=p.x+8;bx<p.x+p.w;bx+=32)x.fillRect(bx,p.y+12,14,4);
  x.fillStyle='#1d2a4f';x.fillRect(p.x,p.y+34,p.w,6);x.fillStyle='#9aa7b4';x.fillRect(p.x,p.y+GH,p.w,24);return}
 if(p.k==='s'){x.fillStyle='#8d8f99';x.fillRect(p.x+26,p.y+14,6,GY-p.y-14);
  x.fillStyle='#2f6fd1';x.fillRect(p.x,p.y-44,14,56);x.fillStyle='#f2f2f2';x.fillRect(p.x-2,p.y-52,18,12);
  x.fillStyle='#2f6fd1';x.fillRect(p.x+14,p.y,38,9);x.fillStyle='#6fa3ff';x.fillRect(p.x+14,p.y,38,2);x.fillStyle='#244f96';x.fillRect(p.x+14,p.y+9,38,5);return}
 x.fillStyle='rgba(0,0,0,.18)';x.fillRect(p.x+4,p.y+36,p.w-8,4);
 x.fillStyle='#e8dfca';x.fillRect(p.x,p.y,p.w,36);x.fillStyle='#b9ac91';x.fillRect(p.x,p.y+30,p.w,6);
 x.fillStyle='#fff';x.fillRect(p.x,p.y,p.w,3);x.fillStyle='#c8bda5';x.fillRect(p.x,p.y,4,36);x.fillRect(p.x+p.w-4,p.y,4,36);
 x.fillStyle='#8a7b62';x.fillRect(p.x+p.w/2-14,p.y+14,28,5)}


// ---- Map 4: ICE KING'S ROOM (frozen throne hall). Every 10-15s one ceiling icicle shakes loose and falls.
// Damage: small 25, medium 50, large = instant kill. Dashing through one dodges it. Hazards toggle (duels) turns the falling off.
var ICE=null,ICE_CY=64,ICE_SZ=[{w:14,l:26,d:25},{w:22,l:44,d:50},{w:30,l:66,d:999}],iceBgC=null,iceSpr=[];
function iceReset(){ICE={a:null,ww:0,t:10+Math.random()*5}}
function iceNP(){return Math.max(4,Math.round(WW/300))}
function iceOn(){return mapSel===3&&!stageOn&&(gmode!=='duel'||duelHaz)}
function iceEnsure(){if(!ICE)iceReset();if(ICE.a&&ICE.ww===WW)return;
 var n=Math.max(8,Math.round(WW/78)),pat=[0,1,2,0,1,0,2,1,0,2,1],a=[],i,h;
 for(i=0;i<n;i++){h=((i*2654435761)>>>0)%1000/1000;a.push({x:Math.round(40+i*(WW-80)/(n-1)+(h-.5)*24),s:pat[i%pat.length],st:0,sk:0,y:0,vy:0,gr:1,rt:0})}
 ICE.a=a;ICE.ww=WW}
function icePlats(){var dy=GY-44,t1=GY-86,t2=GY-166,t3=GY-244;
 plats=[{x:0,y:GY,w:WW},{x:Math.round(WW/2-100),y:dy,w:200,k:'dais'}];
 [.13,.30,.70,.87].forEach(function(f){plats.push({x:Math.round(WW*f-55),y:t1,w:110,k:'l'})});
 [.22,.38,.62,.78].forEach(function(f){plats.push({x:Math.round(WW*f-55),y:t2,w:110,k:'l'})});
 plats.push({x:Math.round(WW/2-95),y:t3,w:190,k:'l'})}
function iceChip(px,py){parts.push({x:px,y:py,vx:(Math.random()-.5)*60,vy:20+Math.random()*50,l:.55,c:Math.random()<.5?'#dff4ff':'#8fd3ff',w:2,k:0,ns:1})}
function iceBurst(px,py,s){var n=10+s*7,cs=['#ffffff','#dff4ff','#8fd3ff','#4aa0e0'],q;for(q=0;q<n;q++)parts.push({x:px+(Math.random()-.5)*10,y:py-2,vx:(Math.random()-.5)*(240+s*80),vy:-60-Math.random()*(200+s*60),l:.7,c:cs[Math.floor(Math.random()*cs.length)],w:s?4:2+(q%2)*2,k:0,ns:1})}
function iceShot(b){if(b.life<=0||!ICE||!ICE.a||b.y<ICE_CY||b.y>ICE_CY+70||!iceOn())return;
 if(NET.on&&NET.role==='join')return;
 for(var i=0;i<ICE.a.length;i++){var c=ICE.a[i];if(c.st>1||(c.st===0&&c.gr<.35))continue;
  var sz=ICE_SZ[c.s],len=sz.l*(c.st===0?c.gr:1),dy=b.y-ICE_CY;if(dy>len)continue;
  if(Math.abs(b.x-c.x)<sz.w*.5*(1-dy/len)+3){c.st=2;c.vy=0;c.sk=0;c.by=b.o?{o:b.o,t:performance.now()}:null;sfx('clang');for(var q=0;q<6;q++)iceChip(c.x+(Math.random()-.5)*sz.w,ICE_CY+Math.random()*len);if(!b.pierce)b.life=0;return}}}
function iceShatter(c,ty){c.by=null;var sz=ICE_SZ[c.s];c.st=3;c.rt=7;c.y=0;c.vy=0;iceBurst(c.x,ty,c.s);sfx(c.s===2?'clang':'hit');if(c.s===2)shake=Math.max(shake,.25)}
function iceHurt(e,sz,by){var big=sz.d>=100;
 if(big)e.hp=0;else e.hp-=armHit(e,sz.d);
 e.nh=0;revCancel(e);splat(e,big?18:9,0);shake=Math.max(shake,big?.45:.2);
 if(by&&by.o&&by.o!==e&&performance.now()-by.t<5000&&(gmode==='duel'?by.o.tm!==e.tm:by.o.team!==e.team)){e.lk=by.o;e.lkT=performance.now();e.lkW=by.o===P?wi:by.o.gk;e.lkH=false}
 if(e.hp<=0)hzDie(e,'ICE');
 if(e===P){flash=.2;sfx('hurt');ui()}else sfx('hit')}
function iceHit(c){var sz=ICE_SZ[c.s],top=ICE_CY+c.y,tip=top+sz.l,hw=9+sz.w*.3,hit=false;
 [P].concat(foes,allies).forEach(function(e){if(hit||!e||e.dead||e.hp<=0||e.gone||e.suck||e.dsh>0)return;
  if(Math.abs(c.x-e.x)<hw&&tip>=e.y-42&&top<=e.y){hit=true;iceHurt(e,sz,c.by)}});
 if(hit)iceShatter(c,Math.min(tip,GY))}
function iceTick(dt){if(mapSel!==3||stageOn)return;iceEnsure();
 if(NET.on&&NET.role==='join')return;
 if(freeze||roundT>0)return;
 var A=ICE.a,i,c,sz,j,p,oy,tip0,tip1;
 if(!iceOn()){for(i=0;i<A.length;i++){c=A[i];c.st=0;c.sk=0;c.y=0;c.vy=0;c.gr=1}ICE.t=10+Math.random()*5;return}
 ICE.t-=dt;
 if(ICE.t<=0){ICE.t=10+Math.random()*5;var ok=[];for(i=0;i<A.length;i++)if(A[i].st===0&&A[i].gr>=1)ok.push(A[i]);
  if(ok.length){c=ok[Math.floor(Math.random()*ok.length)];c.st=1;c.sk=0;sfx('clang')}}
 for(i=0;i<A.length;i++){c=A[i];sz=ICE_SZ[c.s];
  if(c.st===0){if(c.gr<1)c.gr=Math.min(1,c.gr+dt/1.6)}
  else if(c.st===1){c.sk+=dt;if(Math.random()<dt*16)iceChip(c.x+(Math.random()-.5)*sz.w,ICE_CY+Math.random()*sz.l);if(c.sk>=1.2){c.st=2;c.vy=0}}
  else if(c.st===2){oy=c.y;tip0=ICE_CY+oy+sz.l;c.vy=Math.min(1425,c.vy+3375*dt);c.y+=c.vy*dt;tip1=ICE_CY+c.y+sz.l;
   iceHit(c);
   if(c.st===2){for(j=0;j<plats.length;j++){p=plats[j];if(p.k==='r')continue;if(tip0<=p.y&&tip1>=p.y&&c.x>p.x&&c.x<p.x+p.w){iceShatter(c,p.y);break}}}}
  else if(c.st===3){c.rt-=dt;if(c.rt<=0){c.st=0;c.gr=0;c.y=0;c.vy=0;c.sk=0}}}}
function iceSnap(){if(mapSel!==3||!ICE||!ICE.a)return 0;return ICE.a.map(function(c){return[c.st,Math.round(c.y),Math.round(c.sk*100),Math.round(c.gr*100)]})}
function iceApply(a){if(mapSel!==3)return;iceEnsure();var A=ICE.a,i,c,pv,py;
 for(i=0;i<A.length&&i<a.length;i++){c=A[i];pv=c.st;py=c.y;c.st=a[i][0];c.y=a[i][1];c.sk=a[i][2]/100;c.gr=a[i][3]/100;
  if(pv===2&&c.st!==2)iceBurst(c.x,Math.min(ICE_CY+py+ICE_SZ[c.s].l,GY),c.s)}}
function iceSprite(s){if(iceSpr[s])return iceSpr[s];var sz=ICE_SZ[s],c=document.createElement('canvas');c.width=sz.w;c.height=sz.l;var g=c.getContext('2d'),r,f,w2,q;
 for(r=0;r<sz.l;r+=2){f=1-r/sz.l;w2=Math.max(2,Math.round(sz.w*f/2)*2);q=Math.max(2,Math.round(w2/4/2)*2);
  g.fillStyle='#8fd3ff';g.fillRect((sz.w-w2)/2,r,w2,2);g.fillStyle='#e8f8ff';g.fillRect((sz.w-w2)/2,r,q,2);g.fillStyle='#4aa0e0';g.fillRect((sz.w+w2)/2-q,r,q,2)}
 return iceSpr[s]=c}
function iceDraw(c,t){if(c.st===3)return;var sz=ICE_SZ[c.s],sp=iceSprite(c.s),len=Math.max(4,Math.round(sz.l*(c.st===0?c.gr:1))),
 jx=c.st===1?Math.round(Math.sin(c.sk*70)*(1+c.sk*2)):0,top=Math.round(ICE_CY+c.y-1);
 x.imageSmoothingEnabled=false;x.drawImage(sp,Math.round(c.x-sz.w/2)+jx,top,sz.w,len);
 if(c.st===1&&Math.floor(c.sk*14)%2===0){x.globalAlpha=.4;x.fillStyle='#fff';x.fillRect(Math.round(c.x-sz.w/2)+jx,top,sz.w,Math.round(len*.5));x.globalAlpha=1}
 if(c.st===0)return;
 if(c.st===2){x.globalAlpha=.25;x.fillStyle='#dff4ff';x.fillRect(Math.round(c.x-1),top-Math.min(40,Math.round(c.vy*.05)),2,Math.min(40,Math.round(c.vy*.05)));x.globalAlpha=1}}
function iceBuild(){var c=document.createElement('canvas');c.width=WW;c.height=GY;var g=c.getContext('2d'),i,k,by,bx,np=iceNP(),sp=WW/np,px,wx;
 g.fillStyle='#1b3a5c';g.fillRect(0,0,WW,GY);
 g.fillStyle='#16304d';for(by=ICE_CY;by<GY;by+=26){g.fillRect(0,by,WW,2);for(bx=((by-ICE_CY)/26%2)?0:32;bx<WW;bx+=64)g.fillRect(bx,by,2,26)}
 g.fillStyle='rgba(159,208,238,.07)';g.fillRect(0,ICE_CY,WW,110);
 // tall windows between the pillars
 for(i=0;i<np;i++){wx=Math.round(sp*(i+.5));
  g.fillStyle='#4a7aa6';g.fillRect(wx-34,120,68,150);g.fillRect(wx-28,106,56,14);g.fillRect(wx-18,96,36,10);
  g.fillStyle='#0b1d3a';g.fillRect(wx-30,124,60,142);g.fillRect(wx-24,110,48,14);g.fillRect(wx-14,100,28,10);
  g.fillStyle='#fff1e8';for(k=0;k<7;k++)g.fillRect(wx-26+((k*37+i*11)%52),114+((k*53+i*7)%140),2,2);
  if(i%2===0){g.fillStyle='#dff4ff';g.fillRect(wx+6,134,12,12);g.fillStyle='#0b1d3a';g.fillRect(wx+10,132,12,10)}
  g.fillStyle='#4a7aa6';g.fillRect(wx-1,100,3,170);g.fillRect(wx-30,190,60,3);g.fillStyle='#7cc8ff';g.fillRect(wx-38,270,76,6)}
 // pillars
 for(i=0;i<=np;i++){px=Math.round(sp*i);
  g.fillStyle='#5b8fb8';g.fillRect(px-14,ICE_CY,28,GY-ICE_CY);g.fillStyle='#8fc4e6';g.fillRect(px-14,ICE_CY,22,GY-ICE_CY);g.fillStyle='#dff4ff';g.fillRect(px-14,ICE_CY,4,GY-ICE_CY);
  g.fillStyle='#bfe9ff';g.fillRect(px-19,ICE_CY,38,10);g.fillRect(px-19,GY-14,38,14);g.fillStyle='#4a8fc2';g.fillRect(px-19,ICE_CY+8,38,2);g.fillRect(px-19,GY-14,38,2)}
 // royal banners
 for(i=1;i<np;i++){px=Math.round(sp*i);
  g.fillStyle='#fff1e8';g.fillRect(px-17,ICE_CY+10,34,104);for(k=0;k<26;k++)g.fillRect(Math.round(px-17+k*.65),ICE_CY+114+k,Math.round(34-k*1.3),1);
  g.fillStyle='#2a5fd1';g.fillRect(px-15,ICE_CY+10,30,102);for(k=0;k<24;k++)g.fillRect(Math.round(px-15+k*.6),ICE_CY+112+k,Math.round(30-k*1.2),1);
  g.fillStyle='#ffec27';g.fillRect(px-7,ICE_CY+40,14,4);g.fillRect(px-7,ICE_CY+34,3,6);g.fillRect(px-1,ICE_CY+31,3,9);g.fillRect(px+4,ICE_CY+34,3,6);g.fillStyle='#ff004d';g.fillRect(px-1,ICE_CY+41,3,2)}
 // the throne
 var tx=Math.round(WW/2),ty=GY-44;
 g.fillStyle='#3d79a8';g.fillRect(tx-38,ty-104,76,104);g.fillStyle='#5aa0d2';g.fillRect(tx-34,ty-100,68,100);g.fillStyle='#8fc4e6';g.fillRect(tx-28,ty-92,56,60);g.fillStyle='#bfe9ff';g.fillRect(tx-28,ty-92,6,60);
 [[-38,24],[-14,32],[10,32],[26,24]].forEach(function(q){g.fillStyle='#bfe9ff';g.fillRect(tx+q[0],ty-104-q[1],12,q[1]);g.fillStyle='#8fd3ff';g.fillRect(tx+q[0]+8,ty-104-q[1],4,q[1])});
 g.fillStyle='#ffec27';g.fillRect(tx-8,ty-118,16,6);g.fillStyle='#ff004d';g.fillRect(tx-4,ty-114,8,8);
 g.fillStyle='#a3123c';g.fillRect(tx-30,ty-34,60,14);g.fillStyle='#ff004d';g.fillRect(tx-30,ty-34,60,3);
 g.fillStyle='#5aa0d2';g.fillRect(tx-44,ty-46,14,46);g.fillRect(tx+30,ty-46,14,46);g.fillStyle='#bfe9ff';g.fillRect(tx-44,ty-46,14,4);g.fillRect(tx+30,ty-46,14,4);
 // ceiling + side walls
 g.fillStyle='#244566';g.fillRect(0,0,WW,ICE_CY);g.fillStyle='#1b3a5c';for(bx=0;bx<WW;bx+=56)g.fillRect(bx,0,2,ICE_CY-10);
 g.fillStyle='#9fd0ee';g.fillRect(0,ICE_CY-10,WW,10);g.fillStyle='#dff4ff';g.fillRect(0,ICE_CY-10,WW,2);g.fillStyle='#4a8fc2';g.fillRect(0,ICE_CY-3,WW,3);
 g.fillStyle='#bfe9ff';for(bx=0;bx<WW;bx+=14)g.fillRect(bx,ICE_CY,8,2+((bx*7)%3)*2);
 g.fillStyle='#244566';g.fillRect(0,0,14,GY);g.fillRect(WW-14,0,14,GY);g.fillStyle='#9fd0ee';g.fillRect(14,ICE_CY,3,GY-ICE_CY);g.fillRect(WW-17,ICE_CY,3,GY-ICE_CY);
 return iceBgC=c}
function iceBack(){iceEnsure();if(!iceBgC||iceBgC.width!==WW)iceBuild();
 var t=performance.now()/1000,i,k,np=iceNP(),sp=WW/np,px,ty,h;
 x.fillStyle='#244566';x.fillRect(0,-700,WW,700);x.imageSmoothingEnabled=false;x.drawImage(iceBgC,0,0);
 // blue torches on the pillars
 for(i=1;i<np;i++){px=Math.round(sp*i);ty=GY-110;
  x.globalAlpha=.1+.04*Math.sin(t*9+i);x.fillStyle='#7cf0ff';x.fillRect(px-28,ty-44,56,66);x.globalAlpha=1;
  x.fillStyle='#3b2f2f';x.fillRect(px-6,ty,12,6);x.fillRect(px-2,ty+6,4,8);
  h=12+Math.round((Math.sin(t*14+i*2)+1)*3.5);x.fillStyle='#29adff';x.fillRect(px-5,ty-h,10,h);x.fillStyle='#7cf0ff';x.fillRect(px-3,ty-h+3,6,h-3);x.fillStyle='#fff';x.fillRect(px-1,ty-h+6,2,Math.max(2,h-8))}
 // drifting frost
 x.fillStyle='rgba(223,244,255,.7)';for(k=0;k<26;k++)x.fillRect(Math.round((k*131+t*(10+k%5*4))%WW),Math.round(ICE_CY+8+((k*71+t*(14+k%4*6))%(GY-ICE_CY-16))),2,2);
 for(i=0;i<ICE.a.length;i++)iceDraw(ICE.a[i],t)}
function icePlat(p,i){
 if(i===0){x.fillStyle='#35688f';x.fillRect(p.x,p.y,p.w,GH+24);x.fillStyle='#2a557a';for(var bx=p.x;bx<p.x+p.w;bx+=48)x.fillRect(bx,p.y+4,2,GH+20);x.fillRect(p.x,p.y+22,p.w,2);
  x.fillStyle='rgba(223,244,255,.18)';for(bx=p.x+10;bx<p.x+p.w;bx+=96)x.fillRect(bx,p.y+8,34,3);
  x.fillStyle='#9fd0ee';x.fillRect(p.x,p.y,p.w,4);x.fillStyle='#dff4ff';x.fillRect(p.x,p.y,p.w,1);
  var cw=Math.min(340,Math.round(p.w/2)),c0=Math.round(p.x+p.w/2-cw/2);x.fillStyle='#a3123c';x.fillRect(c0,p.y,cw,5);x.fillStyle='#ffec27';x.fillRect(c0,p.y,cw,1);x.fillRect(c0,p.y+4,cw,1);return}
 if(p.k==='dais'){x.fillStyle='#3d79a8';x.fillRect(p.x,p.y,p.w,GY-p.y);x.fillStyle='#5aa0d2';x.fillRect(p.x+4,p.y+4,p.w-8,GY-p.y-4);
  x.fillStyle='#bfe9ff';x.fillRect(p.x,p.y,p.w,4);x.fillStyle='#dff4ff';x.fillRect(p.x,p.y,p.w,1);x.fillStyle='#ffec27';x.fillRect(p.x,p.y+4,p.w,2);
  x.fillStyle='#a3123c';x.fillRect(p.x+18,p.y,p.w-36,3);x.fillStyle='#4a8fc2';x.fillRect(p.x+4,p.y+22,p.w-8,2);return}
 x.fillStyle='rgba(0,0,0,.16)';x.fillRect(p.x+4,p.y+12,p.w-8,3);
 x.fillStyle='#7cc8ff';x.fillRect(p.x,p.y,p.w,10);x.fillStyle='#4a8fc2';x.fillRect(p.x,p.y+7,p.w,3);x.fillStyle='#dff4ff';x.fillRect(p.x,p.y,p.w,3);
 x.fillStyle='#bfe9ff';x.fillRect(p.x,p.y,3,10);x.fillRect(p.x+p.w-3,p.y,3,10);
 for(var dx=p.x+10+((p.x*7)%9);dx<p.x+p.w-10;dx+=22){var dl=((dx*13)%3);x.fillStyle='#bfe9ff';x.fillRect(dx,p.y+10,6,3);x.fillRect(dx+1,p.y+13,4,3);x.fillRect(dx+2,p.y+16,2,2+dl*2)}}

// ---- Map 5: ROYAL KINGDOM (sunlit castle courtyard)
var royalBgC=null;
function royalNT(){return Math.max(4,Math.round(WW/330))}
function royalTowerX(i,nt){return Math.round(WW*(i+.5)/nt)}
function royalPlats(){var t1=GY-86,t2=GY-166,t3=GY-244;
 plats=[{x:0,y:GY,w:WW}];
 [.10,.30,.70,.90].forEach(function(f){plats.push({x:Math.round(WW*f-55),y:t1,w:110})});
 [.20,.50,.80].forEach(function(f){var w=f===.5?150:110;plats.push({x:Math.round(WW*f-w/2),y:t2,w:w})});
 [.35,.65].forEach(function(f){plats.push({x:Math.round(WW*f-50),y:t3,w:100})})}
function royalTower(g,cx,w,top,rh,roof){var h=GY-top,x0=cx-(w>>1),bx,by,k;
 g.fillStyle='#98a1b8';g.fillRect(x0,top,w,h);g.fillStyle='#b4bbcf';g.fillRect(x0,top,5,h);g.fillStyle='#7c859d';g.fillRect(x0+w-6,top,6,h);
 g.fillStyle='#7c859d';for(by=top+12;by<GY;by+=14){g.fillRect(x0,by,w,1);for(bx=x0+(((by-top)/14)%2?0:10);bx<x0+w;bx+=20)g.fillRect(bx,by,1,14)}
 g.fillStyle='#98a1b8';g.fillRect(x0-6,top-4,w+12,10);g.fillStyle='#b4bbcf';g.fillRect(x0-6,top-4,w+12,2);
 for(k=x0-6;k<x0+w+6-8;k+=16){g.fillStyle='#b4bbcf';g.fillRect(k,top-14,9,10);g.fillStyle='#7c859d';g.fillRect(k+6,top-14,3,10)}
 g.fillStyle=roof;g.beginPath();g.moveTo(x0-2,top-14);g.lineTo(cx,top-14-rh);g.lineTo(x0+w+2,top-14);g.closePath();g.fill();
 g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.moveTo(cx,top-14-rh);g.lineTo(x0+w+2,top-14);g.lineTo(cx+2,top-14);g.closePath();g.fill();
 g.fillStyle='#ffec27';g.fillRect(cx-2,top-14-rh-6,4,8);
 for(by=top+34;by<GY-60;by+=70){g.fillStyle='#4a5272';g.fillRect(cx-9,by,18,26);g.fillRect(cx-6,by-5,12,6);g.fillStyle='#1d2547';g.fillRect(cx-7,by+2,14,24);g.fillRect(cx-4,by-3,8,6);g.fillStyle='#ffec27';g.fillRect(cx-1,by+6,2,2)}}
function royalBuild(){var c=document.createElement('canvas');c.width=WW;c.height=GY;var g=c.getContext('2d'),i,k,y,bx,by,nt=royalNT(),tx,cx=Math.round(WW/2);
 for(y=0;y<GY;y+=4){g.fillStyle=mmMix('#4da6ff','#d8f1ff',y/GY);g.fillRect(0,y,WW,4)}
 g.fillStyle='#fff6a8';g.beginPath();g.arc(Math.round(WW*.82),86,40,0,7);g.fill();g.fillStyle='#ffec27';g.beginPath();g.arc(Math.round(WW*.82),86,26,0,7);g.fill();
 g.fillStyle='#9ec1e6';for(bx=0;bx<WW;bx+=8){k=70+Math.round(Math.sin(bx*.011)*34+Math.sin(bx*.037)*14);g.fillRect(bx,GY-k-60,8,k+60)}
 g.fillStyle='#6fbf73';for(bx=0;bx<WW;bx+=8){k=26+Math.round(Math.sin(bx*.019+2)*14);g.fillRect(bx,GY-k-24,8,k+24)}
 g.fillStyle='#4a9a56';for(bx=0;bx<WW;bx+=4){if((bx*7)%11<3)g.fillRect(bx,GY-44-((bx*5)%9),3,3)}
 // curtain wall with battlements
 var wt=GY-120;g.fillStyle='#a2abc0';g.fillRect(0,wt,WW,120);g.fillStyle='#808aa3';
 for(by=wt+14;by<GY;by+=14){g.fillRect(0,by,WW,1);for(bx=((by-wt)/14%2)?0:12;bx<WW;bx+=24)g.fillRect(bx,by,1,14)}
 g.fillStyle='#b9c0d3';g.fillRect(0,wt,WW,3);
 for(bx=0;bx<WW;bx+=32){g.fillStyle='#a2abc0';g.fillRect(bx,wt-14,18,14);g.fillStyle='#b9c0d3';g.fillRect(bx,wt-14,18,2);g.fillStyle='#808aa3';g.fillRect(bx+14,wt-14,4,14)}
 // towers (skip the ones that would clip the keep)
 for(i=0;i<nt;i++){tx=royalTowerX(i,nt);if(Math.abs(tx-cx)<150)continue;royalTower(g,tx,66,GY-236+((i*37)%3)*14,52,i%2?'#2a5fd1':'#c23b3b')}
 // great keep with gate
 royalTower(g,cx,150,GY-300,70,'#c23b3b');
 g.fillStyle='#ffec27';g.fillRect(cx-6,GY-300-14-70-10,12,3);
 g.fillStyle='#4a5272';g.fillRect(cx-26,GY-84,52,84);g.fillRect(cx-20,GY-96,40,14);g.fillRect(cx-12,GY-104,24,10);
 g.fillStyle='#1d2547';g.fillRect(cx-22,GY-80,44,80);g.fillRect(cx-16,GY-92,32,14);g.fillRect(cx-8,GY-100,16,10);
 g.fillStyle='#5a3d22';g.fillRect(cx-20,GY-78,40,78);g.fillStyle='#3b2815';for(k=cx-16;k<cx+18;k+=8)g.fillRect(k,GY-78,2,78);g.fillStyle='#ffec27';g.fillRect(cx-5,GY-40,3,3);g.fillRect(cx+3,GY-40,3,3);
 // royal banners on the wall
 for(i=0;i<nt;i++){tx=royalTowerX(i,nt)+Math.round(WW/nt/2);if(tx>WW-30||Math.abs(tx-cx)<110)continue;
  g.fillStyle='#ffec27';g.fillRect(tx-13,wt+8,26,3);g.fillStyle='#c0182f';g.fillRect(tx-11,wt+10,22,52);for(k=0;k<10;k++)g.fillRect(tx-11+k,wt+62+k,22-k*2,1);
  g.fillStyle='#ffec27';g.fillRect(tx-6,wt+30,12,3);g.fillRect(tx-6,wt+25,2,5);g.fillRect(tx-1,wt+22,2,8);g.fillRect(tx+4,wt+25,2,5)}
 return royalBgC=c}
function royalBack(){if(!royalBgC||royalBgC.width!==WW)royalBuild();
 var t=performance.now()/1000,i,k,nt=royalNT(),cx=Math.round(WW/2),tx,tip,fy;
 x.fillStyle='#4da6ff';x.fillRect(0,-700,WW,700);x.imageSmoothingEnabled=false;x.drawImage(royalBgC,0,0);
 // drifting clouds
 x.fillStyle='rgba(255,255,255,.92)';for(k=0;k<7;k++){var cxx=Math.round(((k*271+t*(6+k%3*3))%(WW+240))-120),cyy=14+((k*53)%70);x.fillRect(cxx,cyy,58,10);x.fillRect(cxx+10,cyy-7,34,8);x.fillRect(cxx+20,cyy+8,30,5)}
 // waving pennants
 for(i=-1;i<nt;i++){if(i<0){tx=cx;tip=GY-300-14-70-10}else{tx=royalTowerX(i,nt);if(Math.abs(tx-cx)<150)continue;tip=GY-236+((i*37)%3)*14-14-52-6}
  x.fillStyle='#3b2f2f';x.fillRect(tx-1,tip-14,2,16);
  for(k=0;k<14;k++){fy=tip-14+Math.round(Math.sin(t*5+k*.55+i)*2);x.fillStyle=k%5<2?'#ffec27':'#e03030';x.fillRect(tx+1+k*2,fy,2,9-(k>>2))}}}
function royalPlat(p,i){
 if(i===0){x.fillStyle='#6b6f80';x.fillRect(p.x,p.y,p.w,GH+24);x.fillStyle='#565a6b';for(var by=p.y+10;by<p.y+GH+24;by+=14){x.fillRect(p.x,by,p.w,1);for(var bx=p.x+(((by-p.y)/14|0)%2?0:12);bx<p.x+p.w;bx+=24)x.fillRect(bx,by,1,14)}
  x.fillStyle='#9aa0b4';x.fillRect(p.x,p.y,p.w,4);x.fillStyle='#d6dbea';x.fillRect(p.x,p.y,p.w,1);
  var cw=Math.min(340,Math.round(p.w/2)),c0=Math.round(p.x+p.w/2-cw/2);x.fillStyle='#a3123c';x.fillRect(c0,p.y,cw,5);x.fillStyle='#ffec27';x.fillRect(c0,p.y,cw,1);x.fillRect(c0,p.y+4,cw,1);return}
 x.fillStyle='rgba(0,0,0,.16)';x.fillRect(p.x+4,p.y+12,p.w-8,3);
 x.fillStyle='#8e96ab';x.fillRect(p.x,p.y,p.w,10);x.fillStyle='#737b92';x.fillRect(p.x,p.y+7,p.w,3);x.fillStyle='#c9cfdf';x.fillRect(p.x,p.y,p.w,3);
 x.fillStyle='#ffec27';x.fillRect(p.x,p.y+3,p.w,1);
 x.fillStyle='#737b92';for(var dx=p.x+12;dx<p.x+p.w-6;dx+=18)x.fillRect(dx,p.y+4,1,6);
 x.fillStyle='#b9c0d3';x.fillRect(p.x,p.y,3,10);x.fillRect(p.x+p.w-3,p.y,3,10);
 x.fillStyle='#7c859d';x.fillRect(p.x+6,p.y+10,8,3);x.fillRect(p.x+p.w-14,p.y+10,8,3);x.fillRect(p.x+8,p.y+13,4,2);x.fillRect(p.x+p.w-12,p.y+13,4,2)}

// ---- Map 6: RAINBOW SKIES. Rainbow bridges + bouncy clouds high in the sky. Every 7-20s a unicorn charges across the whole map
// (1.6s warning first): it deals half your max HP and launches you up. Jump (or dash) over it. Hazards toggle (duels) turns the unicorn off.
var UNI=null,SKY_BOUNCE=880,SKY_COL=['#ff004d','#ffa300','#ffec27','#00e436','#29adff','#83769c','#ff77a8'];
function skyReset(){UNI={s:0,t:7+Math.random()*13,x:0,d:1,y:GY,hit:[]}}
function skyOn(){return mapSel===5&&!stageOn&&(gmode!=='duel'||duelHaz)}
function skyPlats(){var t1=GY-86,t2=GY-166,t3=GY-244;
 plats=[{x:0,y:GY,w:WW,k:'g'}];
 [[.10,'c'],[.30,'r'],[.50,'c'],[.70,'r'],[.90,'c']].forEach(function(q){plats.push({x:Math.round(WW*q[0]-55),y:t1,w:110,k:q[1]})});
 [[.20,'r'],[.40,'c'],[.60,'c'],[.80,'r']].forEach(function(q){plats.push({x:Math.round(WW*q[0]-55),y:t2,w:110,k:q[1]})});
 [[.30,'c'],[.50,'r'],[.70,'c']].forEach(function(q){var w=q[1]==='r'?150:110;plats.push({x:Math.round(WW*q[0]-w/2),y:t3,w:w,k:q[1]})})}
function skyBounce(e){e.vy=-SKY_BOUNCE;e.g=false;for(var q=0;q<6;q++)parts.push({x:e.x+(Math.random()-.5)*20,y:e.y,vx:(Math.random()-.5)*160,vy:-40-Math.random()*120,l:.4,c:q%2?'#fff':'#ffd6ec',w:3,k:0,ns:1});if(e===P)sfx('jump')}
function skyHurt(e){var d=Math.round((e.mx||100)*.5);e.hp-=armHit(e,d);e.vy=-1000;e.g=false;e.nh=0;revCancel(e);splat(e,12,0);shake=Math.max(shake,.4);
 if(e.hp<=0)hzDie(e,'THE UNICORN');
 if(e===P){flash=.25;sfx('hurt');ui()}else sfx('hit')}
function skyTick(dt){if(mapSel!==5||stageOn)return;if(!UNI)skyReset();
 if(NET.on&&NET.role==='join')return;
 if(freeze||roundT>0)return;
 var U=UNI;
 if(!skyOn()){U.s=0;U.t=7+Math.random()*13;return}
 if(U.s===0){U.t-=dt;if(U.t<=0){U.s=1;U.t=1.6;U.d=Math.random()<.5?1:-1;U.y=GY-Math.round(Math.random()*260);U.hit=[];U.x=U.d>0?-140:WW+140;sfx('alarm')}return}
 if(U.s===1){U.t-=dt;if(U.t<=0){U.s=2;sfx('whoosh')}return}
 U.x+=U.d*1700*dt;
 if(Math.random()<dt*60)parts.push({x:U.x-U.d*60,y:(U.y||GY)-20-Math.random()*60,vx:-U.d*40,vy:-20-Math.random()*60,l:.6,c:SKY_COL[Math.floor(Math.random()*7)],w:5,k:0,ns:1});
 [P].concat(foes,allies).forEach(function(e){
  if(!e||e.dead||e.hp<=0||e.gone||e.suck||e.dsh>0||U.hit.indexOf(e)>=0)return;
  var dy=(U.y||GY)-GY;if(Math.abs(e.x-U.x)<48&&e.y>=GY-130+dy&&e.y<=GY+30+dy){U.hit.push(e);skyHurt(e)}});
 if((U.d>0&&U.x>WW+200)||(U.d<0&&U.x<-200)){U.s=0;U.t=7+Math.random()*13}}
function skySnap(){if(mapSel!==5||!UNI)return 0;return[UNI.s,Math.round(UNI.x),UNI.d,Math.round(UNI.y||GY)]}
function skyApply(a){if(mapSel!==5)return;if(!UNI)skyReset();UNI.s=a[0];UNI.x=a[1];UNI.d=a[2];UNI.y=a[3]!==undefined?a[3]:GY}

// ---- LAVA FORGE (map 6): lava pits in the floor kill instantly. Meteors rain from the sky and deal damage (not a kill). Hazards off in a duel = solid floor and no meteors.
var LV=null;
// ---- CONSTRUCTION SITE: a gantry crane carries a wide steel beam left and right. Stand on top of it to ride along. Now and then the cable snaps and the beam drops: anyone under it is crushed (instant kill).
var CR=null,CR_BW=300,CR_BH=16;
function craneHov(){return GY-340}
function craneJy(){return Math.min(WB-H/camMin+10,craneHov()-120)}
function craneOn(){return mapSel===7&&!stageOn&&(gmode!=='duel'||duelHaz)}
function craneReset(){if(CR&&CR.p){var i=plats.indexOf(CR.p);if(i>=0)plats.splice(i,1)}CR={x:Math.round(WW*.2),top:craneHov(),st:0,t:7+Math.random()*5,dir:1,vy:0,p:{x:Math.round(WW*.2),y:craneHov(),w:CR_BW,k:'beam'}}}
function craneOnBeam(px,py){return (CR&&craneOn()&&Math.abs(py-CR.top)<=4&&px>=CR.x-6&&px<=CR.x+CR_BW+6)?1:0}
function craneCarry(dx,dy){if(!dx&&!dy)return;var m=function(o){if(o&&o.cr){o.x+=dx;o.y+=dy}};stains.forEach(m);corpses.forEach(function(o){m(o);if(o&&o.cr&&o.rg)rgShift(o,dx,dy,1)});if(typeof ABL!=='undefined'&&ABL){(ABL.turs||[]).forEach(m);(ABL.mines||[]).forEach(m);(ABL.traps||[]).forEach(m);(ABL.stas||[]).forEach(m);Object.keys(ABL.S||{}).forEach(function(k){m(ABL.S[k].rc)})}}
function craneEnsure(){if(!CR)craneReset();var i=plats.indexOf(CR.p);if(craneOn()){if(i<0)plats.push(CR.p)}else if(i>=0)plats.splice(i,1)}
function constPlats(){plats=[{x:0,y:GY,w:WW}];
 [[.12,GY-90,140],[.34,GY-90,140],[.66,GY-90,140],[.88,GY-90,140],[.22,GY-172,130],[.50,GY-172,170],[.78,GY-172,130],[.36,GY-252,120],[.64,GY-252,120]].forEach(function(q){plats.push({x:Math.round(WW*q[0]-q[2]/2),y:q[1],w:q[2],k:'r'})});craneEnsure()}
function cranePuff(px,py,n){for(var q=0;q<n;q++)parts.push({x:px+(Math.random()-.5)*CR_BW,y:py,vx:(Math.random()-.5)*300,vy:-30-Math.random()*140,l:.5+Math.random()*.4,c:q%3?'#c9b79c':'#8d7b68',w:4,k:0,ns:1})}
function craneKill(e){e.hp=0;hzDie(e,'THE CRANE');try{revCancel(e)}catch(x2){}splat(e,18,0);shake=Math.max(shake,.5);if(e===P){flash=.3;sfx('hurt');ui()}else sfx('hit')}
function craneCrush(){var bx=CR.x,top=CR.top,bot=top+CR_BH;[P].concat(foes,allies).forEach(function(e){if(!e||e.dead||e.hp<=0||e.gone||e.suck)return;
 if(e.x>bx-8&&e.x<bx+CR_BW+8&&e.y>top+8&&e.y-62<bot&&e.y<=GY+4)craneKill(e)})}
function craneSlam(){cranePuff(CR.x+CR_BW/2,GY-4,26);shake=Math.max(shake,.6);sfx('thud');sfx('clang')}
function craneTick(dt){if(mapSel!==7||stageOn)return;craneEnsure();if(!craneOn())return;var p=CR.p;
 if((NET.on&&NET.role==='join')||freeze||roundT>0){p.x=CR.x;p.y=CR.top;return}
 var ox=CR.x,ot=CR.top,hov=craneHov(),gnd=GY-CR_BH,xmin=36,xmax=WW-36-CR_BW;CR.t-=dt;
 if(CR.st===0){CR.top=hov;CR.x+=CR.dir*125*dt;if(CR.x>=xmax){CR.x=xmax;CR.dir=-1}if(CR.x<=xmin){CR.x=xmin;CR.dir=1}if(CR.t<=0){CR.st=1;CR.t=1.1;sfx('alarm')}}
 else if(CR.st===1){CR.top=hov;if(CR.t<=0){CR.st=2;CR.vy=0;sfx('whoosh')}}
 else if(CR.st===2){CR.vy+=2400*dt;CR.top=Math.min(gnd,CR.top+CR.vy*dt);craneCrush();if(CR.top>=gnd){CR.st=3;CR.t=3.2;CR.vy=0;craneSlam()}}
 else if(CR.st===3){CR.top=gnd;if(CR.t<=0)CR.st=4}
 else{CR.top=Math.max(hov,CR.top-230*dt);if(CR.top<=hov){CR.st=0;CR.t=8+Math.random()*6}}
 var dx=CR.x-ox,dy=CR.top-ot;craneCarry(dx,dy);
 if(dx||dy)[P].concat(foes,allies).forEach(function(e){if(!e||e.dead||e.hp<=0||e.gone||e.suck)return;if(e.g&&Math.abs(e.y-ot)<=4&&e.x>=ox-6&&e.x<=ox+CR_BW+6){e.x+=dx;e.y=CR.top;e.vy=0}});
 p.x=CR.x;p.y=CR.top}
// CPUs run out from under the beam once the alarm sounds
function craneGuard(e){if(!CR||CR.st<1||CR.st>2||!e.g||e.hp<=0||e.dead)return;var bx=CR.x;if(e.x>bx-70&&e.x<bx+CR_BW+70&&e.y>CR.top+8){var d=e.x<bx+CR_BW/2?-1:1;e.vx=d*Math.max(Math.abs(e.vx||0),220)}}
function craneSnap(){if(mapSel!==7||!CR||!craneOn())return 0;return [Math.round(CR.x),Math.round(CR.top),CR.st,Math.round(CR.t*10)]}
function craneApply(a){if(mapSel!==7)return;if(!CR)craneReset();var ox2=CR.x,ot2=CR.top;CR.x=a[0];CR.top=a[1];CR.st=a[2];CR.t=a[3]/10;craneCarry(CR.x-ox2,CR.top-ot2);if(CR.p){CR.p.x=CR.x;CR.p.y=CR.top}}
function craneBack(){var t=performance.now()/1000,k,g=x.createLinearGradient(0,-900,0,GY+120);
 g.addColorStop(0,'#1d2347');g.addColorStop(.45,'#7a4e8a');g.addColorStop(.75,'#e8795a');g.addColorStop(1,'#ffc46b');x.fillStyle=g;x.fillRect(-200,-900,WW+400,GY+1020);
 x.fillStyle='#ffe29a';x.fillRect(Math.round(WW*.68),GY-250,64,64);x.fillStyle='#fff3c4';x.fillRect(Math.round(WW*.68)+8,GY-242,48,48);
 [[.08,260,300],[.30,200,230],[.50,300,340],[.73,220,260],[.92,260,310]].forEach(function(b){var cx=Math.round(WW*b[0]),w=b[1],h=b[2],l=cx-w/2,fl,cc,st=Math.round(w/4);
  x.fillStyle='rgba(43,45,66,.5)';x.fillRect(l,GY-h,w,h);x.fillStyle='#3a3d5c';
  for(fl=0;fl<=h;fl+=46)x.fillRect(l-6,GY-fl-6,w+12,6);
  for(cc=0;cc<=w;cc+=st)x.fillRect(l+cc-3,GY-h,6,h);
  x.fillStyle='#8d99ae';for(cc=0;cc<=w;cc+=st)x.fillRect(l+cc-1,GY-h-18,2,18)});
 // far away tower cranes
 [[.20,.62],[.62,.80],[.86,.55]].forEach(function(c2){var cx=Math.round(WW*c2[0]),th=Math.round(GY-120-c2[1]*160);x.fillStyle='#2b2d42';x.fillRect(cx,th,5,GY-th);x.fillRect(cx-60,th,150,5);x.fillRect(cx+70,th+5,3,26);x.fillRect(cx-70,th-4,12,12)});

}
function cranePlat(p,i){var bx;
 if(p.k==='beam'){craneBeam(p);return}
 if(i===0){x.fillStyle='#5e432a';x.fillRect(p.x,p.y,p.w,900);x.fillStyle='#7b5b3a';x.fillRect(p.x,p.y,p.w,GH);x.fillStyle='#a67c52';x.fillRect(p.x,p.y,p.w,5);
  for(bx=p.x;bx<p.x+p.w;bx+=36){x.fillStyle=(bx/36|0)%2?'#5e432a':'#9c7a52';x.fillRect(bx+((bx*7)%17),p.y+12,10,4)}
  for(bx=p.x+200;bx<p.x+p.w-60;bx+=520){x.fillStyle='#9a9a9a';x.fillRect(bx,p.y-14,46,14);x.fillStyle='#ffd23f';x.fillRect(bx,p.y-14,10,14);x.fillRect(bx+22,p.y-14,10,14)}return}
 x.fillStyle='#4b3a28';x.fillRect(p.x+6,p.y+10,4,GY-p.y-10);x.fillRect(p.x+p.w-10,p.y+10,4,GY-p.y-10);
 x.fillStyle='#e9a23b';x.fillRect(p.x,p.y,p.w,10);x.fillStyle='#ffd166';x.fillRect(p.x,p.y,p.w,3);x.fillStyle='#8a5a1e';x.fillRect(p.x,p.y+8,p.w,2);
 x.fillStyle='#5b3a12';for(bx=p.x+8;bx<p.x+p.w-6;bx+=20)x.fillRect(bx,p.y+5,3,3)}
function craneBeam(p){var t=performance.now()/1000,bx=p.x,top=p.y,cx=bx+CR_BW/2,jy=craneJy(),hookY=top-46,st=CR?CR.st:0,k;
 x.fillStyle='#f2b632';x.fillRect(cx-90,jy-10,180,12);x.fillStyle='#8a5a1e';x.fillRect(cx-90,jy+0,180,3);for(k=0;k<8;k++){x.fillStyle=k%2?'#111':'#ffd23f';x.fillRect(cx-90+k*22,jy-10,11,4)}
 x.fillStyle='#2b2d42';x.fillRect(cx-24,jy-2,48,22);x.fillStyle='#f2b632';x.fillRect(cx-24,jy-2,48,5);x.fillStyle='#111';x.fillRect(cx-20,jy+18,8,5);x.fillRect(cx+12,jy+18,8,5);
 if(st===2||st===3){var sw=Math.sin(t*6)*(st===3?5:12),ey=jy+22+(st===3?70:40);x.strokeStyle='#d0d0d0';x.lineWidth=2;x.beginPath();x.moveTo(cx,jy+20);x.lineTo(cx+sw,ey);x.stroke();
  if(st===2||CR.t>2.8){x.fillStyle='#ffec27';for(k=0;k<6;k++)x.fillRect(cx+sw+(Math.random()-.5)*26,ey+(Math.random()-.5)*16,3,3)}}
 else{x.strokeStyle='#d0d0d0';x.lineWidth=2;x.beginPath();x.moveTo(cx,jy+20);x.lineTo(cx,hookY);x.moveTo(cx,hookY);x.lineTo(bx+16,top);x.moveTo(cx,hookY);x.lineTo(bx+CR_BW-16,top);x.stroke();
  x.fillStyle='#ffd166';x.fillRect(cx-5,hookY-4,10,9);
  if(st===1){x.fillStyle='#ffec27';for(k=0;k<5;k++)x.fillRect(cx+(Math.random()-.5)*18,hookY-10+(Math.random()-.5)*14,3,3)}}
 var fl=(st===1||st===2)&&Math.floor(t*10)%2===0;
 x.fillStyle=fl?'#ff004d':'#d9531e';x.fillRect(bx,top,CR_BW,CR_BH);x.fillStyle=fl?'#ffd0d0':'#ff8a4d';x.fillRect(bx,top,CR_BW,3);x.fillStyle='#7a2a10';x.fillRect(bx,top+CR_BH-3,CR_BW,3);
 for(k=0;k<4;k++){x.fillStyle=k%2?'#111':'#ffd23f';x.fillRect(bx+k*10,top+3,10,CR_BH-6);x.fillRect(bx+CR_BW-40+k*10,top+3,10,CR_BH-6)}
 x.fillStyle='#4a1a08';for(k=bx+50;k<bx+CR_BW-50;k+=22)x.fillRect(k,top+6,3,3)}
function craneFront(){if(!CR||!craneOn()||(CR.st!==1&&CR.st!==2))return;var t=performance.now()/1000;
 x.globalAlpha=.08+.07*Math.abs(Math.sin(t*14));x.fillStyle='#ff004d';x.fillRect(CR.x,CR.top+CR_BH,CR_BW,GY-CR.top-CR_BH);x.globalAlpha=.25+.2*Math.abs(Math.sin(t*14));x.fillRect(CR.x,GY-3,CR_BW,6);x.fillRect(CR.x,GY-64,3,61);x.fillRect(CR.x+CR_BW-3,GY-64,3,61);x.globalAlpha=1}

// ---- Map 12: SHOCK FACTORY. The floor is split into three electrified panel zones that pulse in a rolling wave: safe, then a yellow warning, then a live zap.
// A zap is instant, but it only DOWNS you (it is not a pit): your team can revive you once the panel goes quiet. Standing on a raised platform or jumping keeps you safe.
var SK=null,SKC=8;
function shockReset(){SK={t:0}}
function shockOn(){return mapSel===12&&!stageOn&&(gmode!=='duel'||duelHaz)}
function shockZ(px){return Math.max(0,Math.min(2,Math.floor(px/(WW/3))))}
function shockSt(z,ah){if(!SK||!shockOn())return 0;var l=((SK.t+(ah||0)+z*SKC/3)%SKC+SKC)%SKC;return l<4.2?0:l<5.6?1:l<7.2?2:0}
function shockPlats(){var t1=GY-90,t2=GY-170,t3=GY-250;plats=[{x:0,y:GY,w:WW,k:'g'}];
 [.10,.30,.70,.90].forEach(function(q){plats.push({x:Math.round(WW*q-55),y:t1,w:110,k:'r'})});
 [.20,.50,.80].forEach(function(q){plats.push({x:Math.round(WW*q-60),y:t2,w:120,k:'r'})});
 [.35,.65].forEach(function(q){plats.push({x:Math.round(WW*q-50),y:t3,w:100,k:'r'})})}
function shockSpark(px,py,n){for(var q=0;q<n;q++)parts.push({x:px+(Math.random()-.5)*30,y:py,vx:(Math.random()-.5)*380,vy:-80-Math.random()*320,l:.4+Math.random()*.3,c:q%3===0?'#ffffff':q%3===1?'#7df9ff':'#ffec27',w:3,k:0,ns:1})}
function shockZap(e){e.hp=0;e.vy=-340;e.g=false;e.nh=0;revCancel(e);hzDie(e,'ELECTRICITY');shockSpark(e.x,e.y-20,22);shake=Math.max(shake,.3);if(e===P){flash=.25;sfx('hurt');ui()}else sfx('hit')}
function shockTick(dt){if(mapSel!==12||stageOn)return;if(!SK)shockReset();if(freeze||roundT>0)return;if(!shockOn())return;
 var pz=[0,0,0].map(function(_,z){return shockSt(z,0)});SK.t+=dt;
 var nz=[0,1,2].map(function(z){return shockSt(z,0)});for(var z=0;z<3;z++){if(nz[z]===1&&pz[z]===0)sfx('alarm')}
 if(NET.on&&NET.role==='join')return;
 [P].concat(foes,allies).forEach(function(e){if(!e||e.dead||e.hp<=0||e.gone||e.suck||e.ghT>0||!e.g||e.y<GY-3)return;if(nz[shockZ(e.x)]===2)shockZap(e)})}
function shockSnap(){if(mapSel!==12||!SK||!shockOn())return 0;return [Math.round(SK.t*10)]}
function shockApply(a){if(mapSel!==12)return;if(!SK)shockReset();SK.t=a[0]/10}
function shockGuard(e){if(!shockOn()||!e.g||e.hp<=0||e.dead||e.y<GY-3)return;var z=shockZ(e.x),k,best=-1,bd=1e9,cx,d;
 if(shockSt(z,0)>0||shockSt(z,.9)>0){for(k=0;k<3;k++)if(shockSt(k,0)===0&&shockSt(k,1.8)===0){cx=(k+.5)*WW/3;d=Math.abs(cx-e.x);if(d<bd){bd=d;best=cx}}
  if(best<0)for(k=0;k<3;k++)if(shockSt(k,0)===0){cx=(k+.5)*WW/3;d=Math.abs(cx-e.x);if(d<bd){bd=d;best=cx}}
  if(best>=0)e.vx=(best>e.x?1:-1)*Math.max(Math.abs(e.vx||0),250)}
 else if(e.vx){var dd=e.vx>0?1:-1,n2=shockZ(e.x+dd*34);if(n2!==z&&(shockSt(n2,0)>0||shockSt(n2,.8)>0))e.vx=0}}
function shockBack(){var t=performance.now()/1000,k,g=x.createLinearGradient(0,-900,0,GY+120);
 g.addColorStop(0,'#070b14');g.addColorStop(.6,'#142132');g.addColorStop(1,'#26384d');x.fillStyle=g;x.fillRect(-200,-900,WW+400,GY+1020);
 x.fillStyle='#0d1624';for(k=0;k<9;k++){var bx=Math.round(WW*(k+.5)/9)-14;x.fillRect(bx,-900,28,GY+900)}
 x.fillStyle='#1b2a3f';for(k=0;k<9;k++){var bx2=Math.round(WW*(k+.5)/9)-14;x.fillRect(bx2,-900,4,GY+900)}
 x.fillStyle='#0d1624';for(k=0;k<6;k++)x.fillRect(-200,GY-60-k*70,WW+400,10);
 for(k=0;k<4;k++){var cx=Math.round(WW*k/3);x.fillStyle='#2a3b52';x.fillRect(cx-9,GY-150,18,150);x.fillStyle='#3d5470';x.fillRect(cx-14,GY-160,28,12);var on=Math.floor(t*4+k)%2===0;x.fillStyle=on?'#7df9ff':'#2a6a78';x.fillRect(cx-5,GY-178,10,18)}
 for(k=0;k<WW/70;k++){var lx=Math.round(k*70+20),fl=((t*3+k*1.7)%9)<.25;x.fillStyle=fl?'#ffffff':'#3a5170';x.fillRect(lx,-120+(k%3)*30,10,6)}}
function shockPlat(p,i){
 if(p.k==='g'){x.fillStyle='#0f151f';x.fillRect(p.x,p.y,p.w,900);x.fillStyle='#1d2938';x.fillRect(p.x,p.y,p.w,GH);x.fillStyle='#3d5470';x.fillRect(p.x,p.y,p.w,4);
  for(var bx=p.x;bx<p.x+p.w;bx+=24){x.fillStyle=(bx/24|0)%2?'#ffd23f':'#111';x.fillRect(bx,p.y+8,12,5)}
  x.fillStyle='#2a3b52';for(var zx=1;zx<3;zx++)x.fillRect(Math.round(WW*zx/3)-3,p.y,6,GH);return}
 x.fillStyle='#2a3b52';x.fillRect(p.x,p.y,p.w,10);x.fillStyle='#5b7a99';x.fillRect(p.x,p.y,p.w,3);
 x.fillStyle='#ffd23f';x.fillRect(p.x,p.y,4,10);x.fillRect(p.x+p.w-4,p.y,4,10);x.fillStyle='#111a26';x.fillRect(p.x+4,p.y+7,p.w-8,3)}
function shockFront(){if(!SK||!shockOn())return;var t=performance.now()/1000,z,zw=WW/3,st,x0,q,warn=false;
 for(z=0;z<3;z++){st=shockSt(z,0);x0=Math.round(z*zw);
  if(st===1){warn=true;var bl=Math.floor(t*8)%2===0;x.globalAlpha=bl?.55:.22;x.fillStyle='#ffd23f';x.fillRect(x0,GY-8,Math.round(zw),8);x.globalAlpha=bl?.16:.06;x.fillRect(x0,GY-70,Math.round(zw),62);x.globalAlpha=1}
  else if(st===2){x.globalAlpha=.28+.14*Math.abs(Math.sin(t*40));x.fillStyle='#7df9ff';x.fillRect(x0,GY-80,Math.round(zw),80);x.globalAlpha=1;x.fillStyle='#ffffff';x.fillRect(x0,GY-5,Math.round(zw),5);
   x.strokeStyle='#e8ffff';x.lineWidth=2;for(q=0;q<7;q++){var ax=x0+Math.random()*zw,ay=GY,n,w2;x.beginPath();x.moveTo(ax,ay);for(n=0;n<5;n++){ax+=(Math.random()-.5)*26;ay-=8+Math.random()*12;x.lineTo(ax,ay)}x.stroke()}}}
 if(warn&&Math.floor(t*6)%2){x.font="bold 16px 'Press Start 2P',monospace";x.textAlign='center';x.fillStyle='#ffd23f';x.fillText('LIVE FLOOR!',cam.x,GY-110)}}
function shockThumb(c){var y,k;for(y=0;y<68;y+=2){c.fillStyle=mmMix('#070b14','#2a3b52',Math.min(1,y/60));c.fillRect(0,y,120,2)}
 c.fillStyle='#0d1624';for(k=0;k<7;k++)c.fillRect(8+k*17,0,6,56);
 c.fillStyle='#141a24';c.fillRect(0,54,120,14);c.fillStyle='#3d5470';c.fillRect(0,54,120,2);
 c.fillStyle='#ffd23f';for(k=0;k<120;k+=10)c.fillRect(k,58,5,2);
 c.fillStyle='#7df9ff';c.fillRect(40,51,40,3);c.fillStyle='#ffffff';c.fillRect(40,53,40,1);
 c.strokeStyle='#e8ffff';c.lineWidth=1;c.beginPath();c.moveTo(52,52);c.lineTo(48,46);c.lineTo(55,42);c.lineTo(50,36);c.moveTo(68,52);c.lineTo(72,45);c.lineTo(66,40);c.stroke();
 c.fillStyle='#ffd23f';c.fillRect(0,52,40,2);c.fillRect(80,52,40,2);
 c.fillStyle='#5b7a99';[[10,42,24],[86,42,24],[30,30,22],[68,30,22],[48,18,24]].forEach(function(p){c.fillRect(p[0],p[1],p[2],3)})}
function lavaReset(){LV={m:[],t:4+Math.random()*3}}
function lavaOn(){return mapSel===6&&!stageOn&&(gmode!=='duel'||duelHaz)}
function lavaPits(){if(mapSel!==6||stageOn)return false;var n=0;for(var i=0;i<plats.length;i++)if(plats[i].k==='g')n++;return n>1}
function lavaGaps(){var g=plats.filter(function(p){return p.k==='g'}).sort(function(a,b){return a.x-b.x}),o=[];for(var i=1;i<g.length;i++)o.push([g[i-1].x+g[i-1].w,g[i].x]);return o}
function lavaPlats(){var t1=GY-90,t2=GY-170,t3=GY-250,on=lavaOn(),pw=260,c1=Math.round(WW*.28),c2=Math.round(WW*.72);
 if(on){plats=[{x:0,y:GY,w:c1-pw/2,k:'g'},{x:c1+pw/2,y:GY,w:c2-c1-pw,k:'g'},{x:c2+pw/2,y:GY,w:WW-c2-pw/2,k:'g'}];plats.push({x:c1-50,y:t1,w:100,k:'r'},{x:c2-50,y:t1,w:100,k:'r'})}
 else plats=[{x:0,y:GY,w:WW,k:'g'}];
 [.10,.50,.90].forEach(function(q){plats.push({x:Math.round(WW*q-55),y:t1,w:110,k:'r'})});
 [.20,.40,.60,.80].forEach(function(q){plats.push({x:Math.round(WW*q-55),y:t2,w:110,k:'r'})});
 [[.30,110],[.50,150],[.70,110]].forEach(function(q){plats.push({x:Math.round(WW*q[0]-q[1]/2),y:t3,w:q[1],k:'r'})})}
function lavaPartsAt(px,py,n,sp){for(var q=0;q<n;q++)parts.push({x:px+(Math.random()-.5)*24,y:py,vx:(Math.random()-.5)*sp,vy:-60-Math.random()*sp,l:.5+Math.random()*.3,c:q%3===0?'#ffec27':q%3===1?'#ffa300':'#ff4a14',w:4,k:0,ns:1})}
function lavaSplash(e){lavaPartsAt(e.x,GY+16,16,340);shake=Math.max(shake,.3);sfx('hit')}
function lavaHurt(e,d){e.hp-=armHit(e,d);e.vy=-460;e.g=false;e.nh=0;revCancel(e);splat(e,8,0);shake=Math.max(shake,.25);
 if(e.hp<=0)hzDie(e,'LAVA');
 if(e===P){flash=.2;sfx('hurt');ui()}else sfx('hit')}
function lavaBoom(mx,my){lavaPartsAt(mx,my,26,420);shake=Math.max(shake,.4);sfx('hit');
 [P].concat(foes,allies).forEach(function(e){if(!e||e.dead||e.hp<=0||e.gone||e.suck||e.dsh>0)return;var dx=e.x-mx,dy=(e.y-28)-my;if(dx*dx+dy*dy<70*70)lavaHurt(e,30)})}
function lavaTick(dt){if(mapSel!==6||stageOn)return;if(!LV)lavaReset();
 if(NET.on&&NET.role==='join')return;
 if(freeze||roundT>0)return;
 if(!lavaOn()){LV.m=[];LV.t=4+Math.random()*3;return}
 LV.t-=dt;
 if(LV.t<=0){var n=1+Math.floor(Math.random()*3);for(var k=0;k<n;k++)LV.m.push({x:Math.round(60+Math.random()*(WW-120)),y:-600,py:-600,s:0,w:1.3});LV.t=5+Math.random()*5;sfx('alarm')}
 for(var i=LV.m.length-1;i>=0;i--){var m=LV.m[i];
  if(m.s===0){m.w-=dt;if(m.w<=0){m.s=1;sfx('whoosh')}continue}
  m.py=m.y;m.y+=1100*dt;var hy=null,j,p;
  for(j=0;j<plats.length;j++){p=plats[j];if(m.x>=p.x&&m.x<=p.x+p.w&&m.py<=p.y&&m.y>=p.y&&(hy===null||p.y<hy))hy=p.y}
  if(hy!==null){lavaBoom(m.x,hy);LV.m.splice(i,1);continue}
  var hit=false;[P].concat(foes,allies).forEach(function(e){if(hit||!e||e.dead||e.hp<=0||e.gone||e.suck||e.dsh>0)return;if(Math.abs(e.x-m.x)<28&&m.y>e.y-70&&m.y<e.y+12)hit=true});
  if(hit){lavaBoom(m.x,m.y);LV.m.splice(i,1);continue}
  if(m.y>GY+30){lavaPartsAt(m.x,GY+16,14,300);sfx('hit');LV.m.splice(i,1)}}}
function lavaSnap(){if(mapSel!==6||!LV)return 0;return LV.m.map(function(m){return[Math.round(m.x),Math.round(m.y),m.s,Math.round(m.w*10)]})}
function lavaApply(a){if(mapSel!==6)return;if(!LV)lavaReset();LV.m=a.map(function(q){return{x:q[0],y:q[1],py:q[1],s:q[2],w:q[3]/10}})}
function lavaBack(){var t=performance.now()/1000,k,g=x.createLinearGradient(0,-900,0,GY+120);
 g.addColorStop(0,'#12030a');g.addColorStop(.55,'#4a0f12');g.addColorStop(.85,'#a8321a');g.addColorStop(1,'#ff7a2a');x.fillStyle=g;x.fillRect(-200,-900,WW+400,GY+1020);
 [[.16,300,560],[.52,400,700],[.86,280,520]].forEach(function(v){var cx=Math.round(WW*v[0]),h=v[1],w=v[2];
  x.fillStyle='#240a0d';x.beginPath();x.moveTo(cx-w/2,GY+80);x.lineTo(cx-38,GY+80-h);x.lineTo(cx+38,GY+80-h);x.lineTo(cx+w/2,GY+80);x.closePath();x.fill();
  x.fillStyle='#ff5a1f';x.fillRect(cx-36,GY+76-h,72,7);x.fillStyle='#ffd23f';x.fillRect(cx-18,GY+73-h,36,4);
  x.fillStyle='rgba(255,90,31,.5)';for(k=0;k<3;k++){var ry=Math.round(((t*30+k*70)%h)),rx=cx+(k-1)*10+Math.round(Math.sin(t*2+k)*3);x.fillRect(rx-2,GY+76-h+ry,4,10)}});
 for(k=0;k<26;k++){var ex=Math.round(((k*137+Math.sin(t+k)*40)%(WW+80))),ey=Math.round(GY+60-((t*(30+k%5*12)+k*79)%640));x.fillStyle=k%2?'#ffa300':'#ff5a1f';x.globalAlpha=.8;x.fillRect(ex,ey,3,3)}x.globalAlpha=1}
function lavaPlat(p,i){
 if(p.k==='g'){x.fillStyle='#1b0b0b';x.fillRect(p.x,p.y,p.w,900);x.fillStyle='#2e1414';x.fillRect(p.x,p.y,8,900);x.fillRect(p.x+p.w-8,p.y,8,900);
  x.fillStyle='#3a1a14';x.fillRect(p.x,p.y,p.w,GH);x.fillStyle='#6b2a1c';x.fillRect(p.x,p.y,p.w,4);
  x.fillStyle='#ff5a1f';for(var bx=p.x+14;bx<p.x+p.w-30;bx+=56)x.fillRect(bx+((bx/56|0)%2?10:28),p.y+18,16,2);
  x.fillStyle='#ffa300';x.fillRect(p.x,p.y,3,GH);x.fillRect(p.x+p.w-3,p.y,3,GH);return}
 x.fillStyle='#3a1a14';x.fillRect(p.x,p.y,p.w,10);x.fillStyle='#6b2a1c';x.fillRect(p.x,p.y,p.w,3);
 x.fillStyle='#241010';x.fillRect(p.x,p.y,4,10);x.fillRect(p.x+p.w-4,p.y,4,10);
 x.fillStyle='#ff5a1f';x.globalAlpha=.65;x.fillRect(p.x+5,p.y+8,p.w-10,2);x.globalAlpha=1}
function lavaFront(){var t=performance.now()/1000,q,G=lavaGaps();
 G.forEach(function(g){var gx=g[0],gw=g[1]-g[0];
  x.globalAlpha=.94;x.fillStyle='#ff4a14';x.fillRect(gx,GY+16,gw,900);
  x.fillStyle='#ff8a1e';for(q=0;q<gw;q+=8){x.fillRect(gx+q,GY+14+Math.round(Math.sin(t*3+(gx+q)*.06)*3),8,5)}
  x.fillStyle='#ffd23f';for(q=0;q<gw;q+=34){x.fillRect(gx+q+6,GY+24+Math.round((Math.sin(t*2+q+gx)*.5+.5)*12),6,3)}
  x.globalAlpha=1});
 if(!LV)return;var y0=cam.y-H/(2*cam.z),warn=false;
 LV.m.forEach(function(m){
  if(m.s===0){warn=true;x.globalAlpha=.10+.10*Math.abs(Math.sin(t*12));x.fillStyle='#ff004d';x.fillRect(m.x-14,y0,28,GY+40-y0);x.globalAlpha=1;return}
  for(q=1;q<7;q++){x.globalAlpha=.55-q*.07;x.fillStyle=q%2?'#ff4a14':'#ffa300';x.fillRect(m.x-10+((q*7)%9)-4,m.y-q*18-10,16-q,14)}x.globalAlpha=1;
  x.fillStyle='#ff4a14';x.fillRect(m.x-17,m.y-17,34,34);x.fillStyle='#ffa300';x.fillRect(m.x-11,m.y-11,22,22);x.fillStyle='#ffec27';x.fillRect(m.x-5,m.y-5,10,10)});
 if(warn&&Math.floor(t*6)%2){x.font="bold 16px 'Press Start 2P',monospace";x.textAlign='center';x.fillStyle='#ff4a14';x.fillText('METEORS!',cam.x,y0+60)}}
function skyBack(){var t=performance.now()/1000,k,i,g=x.createLinearGradient(0,-900,0,GY+120);
 g.addColorStop(0,'#2d6fd6');g.addColorStop(.6,'#8fd0ff');g.addColorStop(1,'#ffd6ec');x.fillStyle=g;x.fillRect(-200,-900,WW+400,GY+1020);
 x.fillStyle='#fff6a8';x.fillRect(Math.round(WW*.84)-24,GY-340,48,48);x.fillStyle='#ffec27';x.fillRect(Math.round(WW*.84)-18,GY-334,36,36);
 x.globalAlpha=.55;x.lineWidth=8;for(i=0;i<7;i++){x.strokeStyle=SKY_COL[i];x.beginPath();x.arc(WW/2,GY+70,360-i*8,Math.PI,0);x.stroke()}x.globalAlpha=1;
 x.fillStyle='rgba(255,255,255,.9)';for(k=0;k<9;k++){var cx=Math.round(((k*263+t*(5+k%3*4))%(WW+280))-140),cy=GY-300+((k*71)%200);x.fillRect(cx,cy,64,10);x.fillRect(cx+10,cy-8,38,9);x.fillRect(cx+22,cy+9,34,5)}}
function skyPlat(p,i){var t=performance.now()/1000,q,bx;
 if(p.k==='g'){x.fillStyle='#ffd6ec';x.fillRect(p.x,p.y+10,p.w,GH+14);x.fillStyle='#fff';x.fillRect(p.x,p.y,p.w,GH);
  for(bx=p.x;bx<p.x+p.w;bx+=44){x.fillStyle='#fff';x.fillRect(bx+6,p.y-5,30,7);x.fillStyle='#dff0ff';x.fillRect(bx,p.y+GH-8,44,8)}
  x.fillStyle='#bfe0ff';x.fillRect(p.x,p.y+GH,p.w,3);return}
 if(p.k==='r'){for(q=0;q<5;q++){x.fillStyle=SKY_COL[q];x.fillRect(p.x,p.y+q*2,p.w,2)}
  x.fillStyle='rgba(255,255,255,.55)';x.fillRect(p.x,p.y,p.w,1);x.fillStyle='#fff';x.fillRect(p.x-3,p.y-2,6,12);x.fillRect(p.x+p.w-3,p.y-2,6,12);return}
 var wob=Math.round(Math.sin(t*3+p.x*.05)*1.5);
 x.fillStyle='#cfe6ff';x.fillRect(p.x+2,p.y+6+wob,p.w-4,8);x.fillStyle='#fff';x.fillRect(p.x,p.y+wob,p.w,9);
 x.fillRect(p.x+10,p.y-5+wob,34,8);x.fillRect(p.x+p.w-46,p.y-4+wob,32,7);x.fillStyle='#ffd6ec';x.fillRect(p.x+6,p.y+8+wob,p.w-12,2);
 x.fillStyle='#ff77a8';x.fillRect(p.x+p.w/2-4,p.y+2+wob,8,2)}
function uniDraw(){var U=UNI;if(!U||mapSel!==5||stageOn)return;var t=performance.now()/1000,q;
 if(U.s===1){if(Math.floor(t*6)%2){x.font="bold 16px 'Press Start 2P',monospace";x.textAlign='center';x.fillStyle=SKY_COL[Math.floor(t*10)%7];
   x.fillText((U.d>0?'>> ':'<< ')+'UNICORN!'+(U.d>0?' >>':' <<'),cam.x,cam.y-H/(2*cam.z)+60)}
  x.globalAlpha=.12+.1*Math.abs(Math.sin(t*10));for(q=0;q<7;q++){x.fillStyle=SKY_COL[q];x.fillRect(-200,(U.y||GY)-68+q*5,WW+400,5)}x.globalAlpha=1;return}
 if(U.s!==2)return;
 x.save();x.translate(Math.round(U.x),Math.round(U.y||GY));x.scale(U.d,1);
 x.globalAlpha=.8;for(q=0;q<7;q++){x.fillStyle=SKY_COL[q];x.fillRect(-300,-68+q*5,270,5)}x.globalAlpha=1;
 var lg=Math.round(Math.sin(t*28)*8);
 x.fillStyle='#e8e8f4';x.fillRect(-30,-4-0,9,4);
 x.fillStyle='#fff';x.fillRect(-32,-70,64,30);x.fillRect(14,-86,22,22);x.fillRect(28,-80,22,14);
 x.fillRect(-26,-40,9,40+lg*0);x.fillRect(-12,-40+0,9,34);x.fillRect(8,-40,9,34);x.fillRect(22,-40,9,40);
 x.fillStyle='#c9c9e0';x.fillRect(-12+lg,-8,9,8);x.fillRect(22-lg,-2,9,4);
 x.fillStyle='#ffd23f';x.fillRect(38,-104,5,18);x.fillRect(39,-110,3,8);
 x.fillStyle='#ff77a8';x.fillRect(10,-92,8,28);x.fillStyle='#29adff';x.fillRect(4,-88,6,22);
 x.fillStyle='#ff004d';x.fillRect(-46,-66,14,6);x.fillStyle='#ffa300';x.fillRect(-48,-60,14,6);x.fillStyle='#ffec27';x.fillRect(-46,-54,12,6);
 x.fillStyle='#000';x.fillRect(38,-80,4,4);x.restore()}

MAPS.forEach(function(m,i){var b=document.createElement('button');b.className='wp';b.innerHTML='<b>'+m.n+'</b><small>'+m.d+'</small>';b.onclick=function(){selMap(i)};$('maps').appendChild(b)});
mapUi();

// ---- duel setup wizard: 1 MAP -> 2 PLAYERS (+AI toggles) -> 3 GUNS for every player
var dwStep=0,dwR=0,dwC=0,dwRows=[],DWT=['1  MAP','2  PLAYERS','3  GUNS'],mmGunImgs=[];
function mmGunImg(i){if(mmGunImgs[i])return mmGunImgs[i];var c=document.createElement('canvas');c.width=72;c.height=30;var sv=x;x=c.getContext('2d');x.translate(i===7?3:i===8?9:i===21?22:14,15);if(i===7||i===8)x.scale(.85,.85);else if(i===21)x.scale(.78,.78);gun(i,'#fff1e8',false,true);x=sv;return mmGunImgs[i]=c.toDataURL()}
function dwBtn(h,cls){var b=document.createElement('button');b.className='dbtn'+(cls?' '+cls:'');b.innerHTML='<span class="mbf"><span class="mbi">'+h+'</span></span>';return b}
function dwRow(B,els,lab,extra){var r=document.createElement('div');r.className='dprow';if(lab)r.appendChild(lab);if(extra){var g=document.createElement('div');g.className='gstrip';els.forEach(function(e){g.appendChild(e)});r.appendChild(g);r.appendChild(extra)}else els.forEach(function(e){r.appendChild(e)});B.appendChild(r);dwRows.push(els)}
function dwCol(i){return gmode==='endless'?ecl[i]:tcol(i)}
function dwMax(){return gmode==='endless'?(dwvUi()?(DWV.fmt?2:1):4):8}
function dwMin(){return gmode==='endless'?(dwvUi()?(DWV.fmt?2:1):1):2}
function dwSetN(n){np=n;if(gmode==='duel')npD=n;else npE=n}
// free-for-all: nobody may share a colour (adding CPUs/controllers or changing colours could leave duplicates)
function ffaFix(){if(gmode!=='duel'||dwTeams)return;var used={},i,c;for(i=0;i<np;i++){if(used[tms[i]]){for(c=0;c<8&&used[c];c++);tms[i]=c}used[tms[i]]=1}}
function dwTitle(B,t){var d=document.createElement('div');d.className='dwt';d.textContent=t;B.appendChild(d)}
function dwNote(B,t){var d=document.createElement('div');d.className='dwn';d.textContent=t;B.appendChild(d)}
function dwLab(i){var l=document.createElement('span');l.className='dpl';var c=dwCol(i);l.style.background=c;l.style.color=tinkc(c);l.textContent=(onNm(i)||'P'+(i+1)).slice(0,8);return l}
function dwMapThumb(cv,i){var c=cv.getContext('2d');c.imageSmoothingEnabled=false;
 if(i===0){for(var y=0;y<68;y+=2){c.fillStyle=mmMix('#3d8bff','#bfe9ff',Math.min(1,y/58));c.fillRect(0,y,120,2)}
  c.fillStyle='#ffec27';c.fillRect(92,8,12,12);c.fillStyle='#fff1e8';[[14,14,18,4],[20,11,10,3],[56,22,20,4],[62,19,10,3]].forEach(function(q){c.fillRect(q[0],q[1],q[2],q[3])});
  c.fillStyle='#2f9e44';[[0,48,36,12],[26,44,44,16],[64,50,56,10]].forEach(function(q){c.fillRect(q[0],q[1],q[2],q[3])});
  c.fillStyle='#8b5a2b';c.fillRect(0,62,120,6);c.fillStyle='#00e436';c.fillRect(0,58,120,4);c.fillStyle='#5ee06a';c.fillRect(0,58,120,1);
  [[8,44,28],[46,32,28],[84,44,28],[28,20,22],[70,18,22]].forEach(function(q){c.fillStyle='#8b5a2b';c.fillRect(q[0],q[1]+2,q[2],3);c.fillStyle='#00e436';c.fillRect(q[0],q[1],q[2],2)})}
 else if(i===1){mmThumbSky(c,'#1a0b3b','#ff4fa3',120,68,58);c.fillStyle='#ffec27';c.fillRect(82,24,14,14);c.fillStyle='#2a1450';[[0,36,12],[12,28,10],[22,40,14],[36,32,12],[48,38,10],[58,26,14],[72,36,12],[84,40,14],[98,30,10],[108,36,12]].forEach(function(q){c.fillRect(q[0],58-q[1]+10,q[2],q[1])});
  c.fillStyle='#00e5ff';[[6,48,18],[40,48,18],[76,48,18],[24,38,14],[58,38,14],[94,38,14],[10,28,12],[48,28,12],[84,28,12],[30,18,10],[66,18,10]].forEach(function(q){c.fillRect(q[0],q[1],q[2],2)})}
 else if(i===2){for(var y=0;y<68;y+=2){c.fillStyle=mmMix('#2a6fe0','#cfeeff',Math.min(1,y/60));c.fillRect(0,y,120,2)}
  c.fillStyle='#fff';c.fillRect(8,6,26,4);c.fillRect(12,3,14,3);c.fillRect(80,10,28,4);c.fillRect(86,7,14,3);
  c.fillStyle='#dfe6ee';c.fillRect(0,16,120,5);c.fillStyle='#d9cfba';c.fillRect(0,21,120,37);c.fillStyle='#7cc8ff';[10,32,54,76].forEach(function(wx){c.fillRect(wx,25,10,8)});
  c.fillStyle='#e8dfca';[[16,36,26],[52,36,26],[88,36,18]].forEach(function(q){c.fillRect(q[0],q[1],q[2],5);c.fillStyle='#b9ac91';c.fillRect(q[0],q[1]+4,q[2],1);c.fillStyle='#e8dfca'});
  c.fillStyle='#2f6fd1';[8,30,52,74].forEach(function(cx){c.fillRect(cx,46,4,12);c.fillRect(cx,54,12,4)});
  c.fillStyle='#2b3a67';c.fillRect(0,58,120,10);c.fillStyle='#c2c3c7';c.fillRect(0,58,120,1);
  c.fillStyle='#7a6e58';c.fillRect(108,36,12,22);c.fillStyle='#6ec6ff';c.fillRect(111,39,9,19);c.fillStyle='#ff004d';c.fillRect(112,31,6,3)}
 else if(i===3){c.fillStyle='#1b3a5c';c.fillRect(0,0,120,68);c.fillStyle='#16304d';for(var by=14;by<58;by+=8)c.fillRect(0,by,120,1);
  c.fillStyle='#0b1d3a';[18,60,102].forEach(function(wx){c.fillRect(wx-6,18,12,26);c.fillRect(wx-4,15,8,4);c.fillStyle='#fff1e8';c.fillRect(wx-3,22,1,1);c.fillRect(wx+2,28,1,1);c.fillStyle='#0b1d3a'});
  c.fillStyle='#244566';c.fillRect(0,0,120,10);c.fillStyle='#9fd0ee';c.fillRect(0,9,120,2);
  [[5,3],[17,2],[29,4],[43,2],[55,5],[68,2],[80,4],[94,2],[108,3]].forEach(function(q){c.fillStyle='#dff4ff';c.fillRect(q[0],11,4,q[1]*2);c.fillStyle='#8fd3ff';c.fillRect(q[0]+1,11+q[1]*2,2,2)});
  c.fillStyle='#5aa0d2';c.fillRect(52,38,16,20);c.fillRect(50,46,4,12);c.fillRect(66,46,4,12);c.fillStyle='#ff004d';c.fillRect(56,48,8,3);c.fillStyle='#ffec27';c.fillRect(53,35,2,3);c.fillRect(59,33,2,5);c.fillRect(65,35,2,3);
  [[6,46,26],[88,46,26],[22,36,20],[78,36,20],[44,25,32]].forEach(function(q){c.fillStyle='#7cc8ff';c.fillRect(q[0],q[1],q[2],3);c.fillStyle='#dff4ff';c.fillRect(q[0],q[1],q[2],1)});
  c.fillStyle='#35688f';c.fillRect(0,58,120,10);c.fillStyle='#9fd0ee';c.fillRect(0,58,120,2);c.fillStyle='#a3123c';c.fillRect(38,58,44,2)}
 else if(i===5){for(var y=0;y<68;y+=2){c.fillStyle=mmMix('#2d6fd6','#ffd6ec',Math.min(1,y/62));c.fillRect(0,y,120,2)}
  c.fillStyle='#fff6a8';c.fillRect(92,8,12,12);
  [[8,42,30,'r'],[46,42,28,'c'],[82,42,30,'r'],[22,28,26,'c'],[70,28,28,'r'],[44,14,32,'c']].forEach(function(q){if(q[3]==='r'){['#ff004d','#ffa300','#ffec27','#00e436','#29adff'].forEach(function(col,k){c.fillStyle=col;c.fillRect(q[0],q[1]+k,q[2],1)})}else{c.fillStyle='#fff';c.fillRect(q[0],q[1],q[2],4);c.fillRect(q[0]+4,q[1]-2,q[2]-12,3);c.fillStyle='#cfe6ff';c.fillRect(q[0]+2,q[1]+3,q[2]-4,2)}});
  c.fillStyle='#fff';c.fillRect(0,58,120,10);c.fillStyle='#ffd6ec';c.fillRect(0,64,120,4);c.fillRect(10,56,22,3);c.fillRect(70,56,26,3);
  c.fillStyle='#fff';c.fillRect(52,48,14,6);c.fillRect(62,44,6,6);c.fillStyle='#ffd23f';c.fillRect(66,40,2,5);c.fillStyle='#ff77a8';c.fillRect(60,44,2,6);c.fillStyle='#ff004d';c.fillRect(44,48,8,1);c.fillStyle='#29adff';c.fillRect(44,50,8,1)}
 else if(i===4){for(var y=0;y<68;y+=2){c.fillStyle=mmMix('#4da6ff','#d8f1ff',Math.min(1,y/58));c.fillRect(0,y,120,2)}
  c.fillStyle='#ffec27';c.fillRect(94,8,12,12);c.fillStyle='#fff';c.fillRect(10,10,24,4);c.fillRect(16,7,12,3);c.fillRect(56,16,22,4);
  c.fillStyle='#6fbf73';[[0,46,40,12],[34,42,50,16],[80,46,40,12]].forEach(function(q){c.fillRect(q[0],q[1],q[2],q[3])});
  c.fillStyle='#a2abc0';c.fillRect(0,40,120,20);c.fillStyle='#b9c0d3';c.fillRect(0,40,120,2);for(var mx=0;mx<120;mx+=10){c.fillStyle='#a2abc0';c.fillRect(mx,36,6,4)}
  [[10,26],[100,26]].forEach(function(q){c.fillStyle='#98a1b8';c.fillRect(q[0]-6,q[1],12,34);c.fillStyle='#2a5fd1';c.fillRect(q[0]-8,q[1]-8,16,8);c.fillRect(q[0]-5,q[1]-14,10,6);c.fillStyle='#4a5272';c.fillRect(q[0]-1,q[1]+8,3,6)});
  c.fillStyle='#98a1b8';c.fillRect(46,16,28,44);c.fillStyle='#c23b3b';c.fillRect(44,8,32,8);c.fillRect(50,2,20,6);c.fillStyle='#ffec27';c.fillRect(59,0,2,3);c.fillStyle='#1d2547';c.fillRect(54,42,12,18);c.fillRect(57,24,6,8);
  c.fillStyle='#6b6f80';c.fillRect(0,58,120,10);c.fillStyle='#9aa0b4';c.fillRect(0,58,120,2);c.fillStyle='#a3123c';c.fillRect(38,58,44,2);
  [[6,46,24],[90,46,24],[26,36,18],[76,36,18],[46,26,28]].forEach(function(q){c.fillStyle='#8e96ab';c.fillRect(q[0],q[1],q[2],3);c.fillStyle='#c9cfdf';c.fillRect(q[0],q[1],q[2],1);c.fillStyle='#ffec27';c.fillRect(q[0],q[1]+1,q[2],1)})}
 else if(i===6){for(var y=0;y<68;y+=2){c.fillStyle=mmMix('#12030a','#ff7a2a',Math.min(1,y/60));c.fillRect(0,y,120,2)}
  c.fillStyle='#2a0c10';for(var r=0;r<30;r++)c.fillRect(60-6-r,28+r,12+r*2,1);c.fillStyle='#ff5a1f';c.fillRect(54,26,12,3);c.fillStyle='#ffd23f';c.fillRect(57,25,6,2);
  c.fillStyle='#1b0b0b';[[0,56,32,12],[50,56,20,12],[88,56,32,12]].forEach(function(q){c.fillRect(q[0],q[1],q[2],q[3]);c.fillStyle='#6b2a1c';c.fillRect(q[0],q[1],q[2],2);c.fillStyle='#1b0b0b'});
  c.fillStyle='#ff4a14';c.fillRect(32,58,18,10);c.fillRect(70,58,18,10);c.fillStyle='#ffd23f';c.fillRect(36,60,4,2);c.fillRect(76,62,4,2);
  [[36,44,12],[74,44,12],[6,36,18],[50,34,20],[96,36,18]].forEach(function(q){c.fillStyle='#6b2a1c';c.fillRect(q[0],q[1],q[2],3);c.fillStyle='#ff5a1f';c.fillRect(q[0]+2,q[1]+3,q[2]-4,1)});
  c.fillStyle='#ff4a14';c.fillRect(84,12,6,2);c.fillRect(85,4,4,8);c.fillStyle='#ffa300';c.fillRect(82,14,10,8);c.fillStyle='#ffec27';c.fillRect(85,16,4,4)}
 else if(i===7){for(var ty=0;ty<68;ty+=2){c.fillStyle=mmMix('#3a3d6e','#ffc46b',Math.min(1,ty/58));c.fillRect(0,ty,120,2)}
  c.fillStyle='#ffe29a';c.fillRect(90,16,12,12);
  [[6,30,22],[40,20,26],[78,34,20]].forEach(function(q){c.fillStyle='#3a3d5c';c.fillRect(q[0],58-q[1],q[2],q[1]);c.fillStyle='#262846';for(var fy=58-q[1]+6;fy<58;fy+=8)c.fillRect(q[0],fy,q[2],1)});
  c.fillStyle='#f2b632';c.fillRect(4,6,3,52);c.fillRect(113,6,3,52);c.fillRect(4,6,112,4);
  c.fillStyle='#2b2d42';c.fillRect(52,10,9,5);c.fillStyle='#d0d0d0';c.fillRect(56,15,1,17);c.fillRect(40,31,17,1);c.fillRect(56,31,17,1);
  c.fillStyle='#d9531e';c.fillRect(34,32,52,4);c.fillStyle='#ffd23f';c.fillRect(34,32,6,4);c.fillRect(80,32,6,4);
  c.fillStyle='#e9a23b';[[10,44,22],[88,44,22],[48,22,24],[14,26,16],[90,26,16]].forEach(function(q){c.fillRect(q[0],q[1],q[2],2)});
  c.fillStyle='#7b5b3a';c.fillRect(0,58,120,10);c.fillStyle='#a67c52';c.fillRect(0,58,120,2)}
 else if(i===8){for(var hy=0;hy<68;hy+=2){c.fillStyle=mmMix('#07031a','#5a1c3c',Math.min(1,hy/60));c.fillRect(0,hy,120,2)}
  c.fillStyle='#ffb347';c.beginPath();c.arc(94,16,10,0,7);c.fill();c.fillStyle='#ffc766';c.beginPath();c.arc(92,14,8,0,7);c.fill();
  c.fillStyle='#cfc3ff';[[8,6],[24,14],[40,5],[66,10],[108,36],[14,30]].forEach(function(q){c.fillRect(q[0],q[1],1,1)});
  c.fillStyle='#0a0412';c.fillRect(8,24,2,34);c.fillRect(4,28,5,1);c.fillRect(10,34,5,1);c.fillRect(106,22,2,36);c.fillRect(102,30,5,1);c.fillRect(108,36,5,1);
  c.fillStyle='#1d1233';c.fillRect(46,30,30,28);c.fillRect(38,22,10,36);c.beginPath();c.moveTo(36,22);c.lineTo(43,12);c.lineTo(50,22);c.fill();c.beginPath();c.moveTo(44,30);c.lineTo(61,18);c.lineTo(78,30);c.fill();
  c.fillStyle='#ffa300';c.fillRect(50,34,4,5);c.fillRect(66,34,4,5);c.fillRect(41,26,3,4);
  c.fillStyle='#3a3550';[[18,48,6,10],[28,50,5,8],[84,47,6,11],[96,50,5,8]].forEach(function(q){c.fillRect(q[0],q[1],q[2],q[3])});
  c.fillStyle='#403b55';[[6,42,26],[88,42,26],[48,26,24]].forEach(function(q){c.fillRect(q[0],q[1],q[2],3);c.fillStyle='#857fa0';c.fillRect(q[0],q[1],q[2],1);c.fillStyle='#403b55'});
  c.fillStyle='#e8590c';c.fillRect(12,38,7,4);c.fillStyle='#ffd23f';c.fillRect(13,39,1,1);c.fillRect(16,39,1,1);
  c.fillStyle='#0a0412';c.fillRect(20,12,5,1);c.fillRect(22,11,1,3);c.fillRect(70,8,5,1);c.fillRect(72,7,1,3);
  c.fillStyle='#2a1a2e';c.fillRect(0,58,120,10);c.fillStyle='#6a4f8a';c.fillRect(0,58,120,2)}
 else if(i===9){for(var sy=0;sy<68;sy+=2){c.fillStyle=mmMix('#1c0b3f','#ffb36b',Math.min(1,sy/58));c.fillRect(0,sy,120,2)}
  c.fillStyle='#ffd27a';c.beginPath();c.arc(80,34,9,0,7);c.fill();
  c.fillStyle='#6b2d73';[[0,50,10],[10,58,8],[18,44,12],[30,56,9],[39,62,10],[49,46,12],[61,58,9],[70,64,10],[80,48,12],[92,58,9],[101,52,10],[111,60,9]].forEach(function(q){c.fillRect(q[0],58-q[1],q[2],q[1])});
  c.fillStyle='#2a1450';[[4,34,9],[16,28,11],[34,38,8],[46,30,12],[64,36,9],[78,28,12],[96,38,9],[108,30,12]].forEach(function(q){c.fillRect(q[0],58-q[1],q[2],q[1])});
  [[6,50,16],[34,50,14],[62,50,16],[90,50,16],[20,43,14],[48,43,14],[76,43,14],[102,43,12],[6,36,14],[34,36,14],[62,36,14],[90,36,14],[20,29,14],[76,29,14],[48,22,14],[102,22,12],[20,15,14],[76,15,14]].forEach(function(q){c.fillStyle='#3d2a63';c.fillRect(q[0],q[1],q[2],3);c.fillStyle='#ff7a59';c.fillRect(q[0],q[1],q[2],1)});
  c.fillStyle='#1a0e2c';[[0,24],[32,24],[64,24],[96,24]].forEach(function(q){c.fillRect(q[0],58,q[1],10);c.fillStyle='#ff7a59';c.fillRect(q[0],58,q[1],1);c.fillStyle='#1a0e2c'});
  c.fillStyle='#0a0414';[[24,8],[56,8],[88,8]].forEach(function(q){c.fillRect(q[0],58,q[1],10);c.fillStyle='#ff5a78';c.fillRect(q[0],66,q[1],2);c.fillStyle='#0a0414'})}
 else if(i===10){rngThumb(cv)}
  else if(i===11){boatThumb(c)}else if(i===12){shockThumb(c)}
 else{c.fillStyle='#0b0f2b';c.fillRect(0,0,120,68);mmTxt(c,'?',60,46,28,'#83769c')}}
function etype(){return gmode==='endless'&&!stageOn&&!dwOn&&!NET.on}
function dwType(B){dwTitle(B,'CHOOSE A TYPE');var wrap=document.createElement('div');wrap.className='cards';var els=[];
 [['WAVES','Survive waves of gunmen with CPU allies or friends. The map changes every wave.',0,0],['DUEL WAVES','Back-to-back 1v1 or 2v2 duels against CPUs. Win a match to move on, lose and the run is over. New random map every match.',MAPS.length,1]].forEach(function(q){
  var b=document.createElement('button');b.className='card'+((DWV.on?1:0)===q[3]?' cur':'');
  b.innerHTML='<span class="cf"><span class="ci"><canvas class="thumb" width="120" height="68"></canvas><h3>'+q[0]+'</h3><span class="cd">'+q[1]+'</span></span></span>';
  dwMapThumb(b.querySelector('canvas'),q[2]);
  b.onclick=function(){if(mmS!=='duel')return;dwvSet(q[3]);hbUi();dwNext()};wrap.appendChild(b);els.push(b)});
 B.appendChild(wrap);dwRows.push(els)}
function dwNext(){mmSnd('go');dwStep=Math.min(1,dwStep+1);dwR=0;dwC=0;dwRender(true)}
function dwMap(B){dwTitle(B,'CHOOSE A MAP');var wrap=document.createElement('div');wrap.className='cards';var els=[];
 var rb=document.createElement('button');rb.className='card'+(mapRand?' cur':'');rb.innerHTML='<span class="cf"><span class="ci"><canvas class="thumb" width="120" height="68"></canvas><h3>RANDOM</h3><span class="cd">A different map every match.</span></span></span>';dwMapThumb(rb.querySelector('canvas'),MAPS.length);
 rb.onclick=function(){if(mmS!=='duel')return;mapRand=true;selMap(mapRndOk());dwNext()};wrap.appendChild(rb);els.push(rb);
 MAPS.forEach(function(m,i){var b=document.createElement('button');b.className='card'+(i===mapSel&&!mapRand?' cur':'')+(mapOk(i)?'':' dis');b.innerHTML='<span class="cf"><span class="ci"><canvas class="thumb" width="120" height="68"></canvas><h3>'+m.n.toUpperCase()+'</h3><span class="cd">'+(mapOk(i)?m.d:'Too crowded: up to '+MAPMAX[i]+' players only.')+'</span></span></span>';dwMapThumb(b.querySelector('canvas'),i);
  b.onclick=function(){if(mmS!=='duel')return;if(!mapOk(i)){try{mmSnd('back')}catch(e){}return}mapRand=false;selMap(i);dwNext()};wrap.appendChild(b);els.push(b)});
 B.appendChild(wrap);dwRows.push(els)}
function dwPlayers(B){dwTitle(B,'HOW MANY PLAYERS?');
 dwRow(B,[2,3,4,5,6,7,8].map(function(n){var b=dwBtn(n+' PLAYERS',np===n?'on':'');b.onclick=function(){np=n;npD=n;hbUi()};return b}));
 for(var i=0;i<np;i++)(function(i){
  var h=dwBtn(hum[i]?'HUMAN':'CPU (AI)',hum[i]?'on':'');h.onclick=function(){hum[i]^=1;hbUi()};
  var t=dwBtn(TN[tms[i]]+' TEAM','');t.style.color=tcol(i);t.onclick=function(){tms[i]=(tms[i]+1)%8;hbUi()};
  var els=[h,t];if(!hum[i]){var d=dwBtn('AI: '+DN[dfs[i]],'');d.onclick=function(){dfs[i]=(dfs[i]+1)%5;hbUi()};els.push(d)}
  dwRow(B,els,dwLab(i))})(i);
 var rv=dwBtn('REVIVES: '+(revDuel?'ON':'OFF'),revDuel?'on':'');rv.onclick=function(){revDuel=!revDuel;hbUi()};var ffb=dwBtn('FRIENDLY FIRE: '+(duelFF?'ON':'OFF'),duelFF?'on':'');ffb.onclick=function(){duelFF=!duelFF;saveSet();hbUi()};dwRow(B,[rv,ffb]);
 dwNote(B,'P1 uses the keyboard and mouse. Other HUMAN players need their own controller: press any button on it and pick which player it is.');
 var nx=dwBtn('NEXT','go');nx.onclick=dwNext;dwRow(B,[nx])}
function dwGuns(B){dwTitle(B,'PICK A GUN FOR EVERY PLAYER');
 for(var i=0;i<np;i++)(function(i){var els=[],cur=i===0?wi:hgun[i];
  if(i>0){var r=dwBtn('<span class="rn">RANDOM</span>',cur<0?'gb on':'gb');r.onclick=function(){hgun[i]=-1;hbUi()};els.push(r)}
  WORD.forEach(function(k){var w=WEAPONS[k];var b=dwBtn('<img alt="'+w.n+'" title="'+w.n+'" src="'+mmGunImg(k)+'">',(cur===k?'gb on':'gb')+(!gunOk(i,k)?' lk':''));b.onclick=function(){if(!gunOk(i,k)){toast('LOCKED - '+fmtG(PRICE[k])+' GOLD (buy in Armory)');sfx('locked');return}if(i===0)pick(k);else hgun[i]=k;hbUi()};els.push(b)});
  var nm=document.createElement('span');nm.className='gname';nm.textContent=cur<0?'RANDOM':WEAPONS[cur].n.toUpperCase();
  dwRow(B,els,dwLab(i),nm)})(i);
 var go=dwBtn('START MATCH','go');go.onclick=function(){if(mmS!=='duel')return;mmSnd('go');mmGo(function(){start()})};dwRow(B,[go])}
function dwFocus(){[].forEach.call(document.querySelectorAll('#dwbody .dbtn,#dwbody .card,#dsbtn'),function(e){e.classList.remove('sel')});var r=dwRows[dwR];if(r&&r[dwC]){r[dwC].classList.add('sel');if(r[dwC].scrollIntoView)try{r[dwC].scrollIntoView({block:'nearest',inline:'nearest'})}catch(e){}}}
var dwTeams=false;

// ---- MAP VOTE (offline duels): after setup, every HUMAN votes for a map. CPUs never vote. Most votes wins, ties are random.
var VT={on:0,cur:{},lk:{},res:0,t:0,els:[]},vtJp={};
function voteMode(){return gmode==='duel'&&!dwOn&&!stageOn&&!NET.on&&mmS==='duel'}
function voteVoters(){var v=[];for(var i=0;i<np;i++)if(i===0||hum[i])v.push(i);return v}
function voteOpen(){var vs=voteVoters();
 if(!vs.length){mapRand=true;selMap(mapRndOk());mmSnd('go');mmGo(function(){start()});return}
 VT.on=1;VT.res=0;VT.t=performance.now();VT.cur={};VT.lk={};vtJp={};VT.kb=0;
 vs.forEach(function(i){VT.cur[i]=(mapRand||!mapOk(mapSel))?0:mapSel+1;VT.lk[i]=0});
 voteBuild();$('mvote').classList.remove('hide');voteFit();voteScroll(1);mmSnd('go')}
function voteBuild(){var Pn=$('mvp');Pn.innerHTML='';var t=document.createElement('div');t.className='dwt';t.textContent='VOTE FOR A MAP';Pn.appendChild(t);
 var w=document.createElement('div');w.className='cards';VT.els=[];
 for(var k=0;k<=MAPS.length;k++)(function(k){var m=k?MAPS[k-1]:null,b=document.createElement('button');b.className='card'+(k&&!mapOk(k-1)?' dis':'');
  b.innerHTML='<span class="cf"><span class="ci"><canvas class="thumb" width="120" height="68"></canvas><h3>'+(m?m.n.toUpperCase()+(mapOk(k-1)?'':' (MAX '+MAPMAX[k-1]+')'):'RANDOM')+'</h3><span class="vch"></span></span></span>';
  dwMapThumb(b.querySelector('canvas'),k?k-1:MAPS.length);b.onclick=function(){voteClick(k)};w.appendChild(b);VT.els.push(b)})(k);
 Pn.appendChild(w);var n=document.createElement('div');n.className='dwn';n.id='mvn';Pn.appendChild(n);voteUi()}
// glide the list so the highlighted map sits in the middle of the screen (instant on first open)
// shrink the card grid so ALL maps and EVERY player's vote chips are on screen at once (no scrolling to follow one player)
function voteFit(){var P=$('mvp'),c=P&&P.querySelector('.cards');if(!c||!P.clientHeight)return;c.style.zoom='';var ov=P.scrollHeight-P.clientHeight;if(ov>1){var h=c.offsetHeight;c.style.zoom=Math.max(.3,(h-ov-2)/h)}}
addEventListener('resize',function(){if(VT.on)voteFit()});
function voteScroll(inst){var P=$('mvp'),sc=VT.els[VT.cur[VT.kb||0]];if(!P||!sc||!P.clientHeight)return;try{var pr=P.getBoundingClientRect(),cr=sc.getBoundingClientRect(),y=P.scrollTop+(cr.top-pr.top)-(P.clientHeight-cr.height)/2;y=Math.max(0,Math.min(P.scrollHeight-P.clientHeight,y));if(Math.abs(y-P.scrollTop)<2)return;P.scrollTo({top:y,behavior:inst?'auto':'smooth'})}catch(e){}}
function voteUi(){var vs=Object.keys(VT.cur).map(Number),left=0;
 vs.forEach(function(i){if(!VT.lk[i])left++});
 VT.els.forEach(function(b,k){var ch=b.querySelector('.vch');ch.innerHTML='';var any=false;
  vs.forEach(function(i){if(VT.cur[i]===k){any=true;var l=dwLab(i);l.classList.add(VT.lk[i]?'vl':'vb');ch.appendChild(l)}});
  b.classList.toggle('hv',any);b.classList.toggle('sel',VT.cur[VT.kb||0]===k)});
 voteScroll(0)
 if(!VT.res)$('mvn').textContent=(left?'WAITING FOR '+left+(left===1?' PLAYER':' PLAYERS')+' TO LOCK IN. ':'')+voteKbHint()+'MOVE: ARROWS / D-PAD   VOTE: ENTER / '+PL('confirm')+'   CHANGE VOTE: BACK / '+PL('back')+'   MOST VOTES WINS, TIES ARE RANDOM. CPUS DO NOT VOTE.';voteFit()}
function voteMove(i,d){if(!VT.on||VT.res||VT.cur[i]===undefined||VT.lk[i])return;var n=MAPS.length+1,c=VT.cur[i],t=0;do{c=(c+d+n)%n;t++}while(c>0&&!mapOk(c-1)&&t<n);if(c>0&&!mapOk(c-1))return;VT.cur[i]=c;mmSnd('mv');voteUi()}
function voteLock(i){if(!VT.on||VT.res||VT.cur[i]===undefined||VT.lk[i]||performance.now()-VT.t<350)return;if(VT.cur[i]>0&&!mapOk(VT.cur[i]-1))return;VT.lk[i]=1;mmSnd('ok');if(i===VT.kb)voteAdv();voteUi();
 var all=true;Object.keys(VT.cur).forEach(function(k){if(!VT.lk[k])all=false});if(all)voteResolve()}
function voteClick(k){var s=VT.kb||0;if(!VT.on||VT.res||VT.cur[s]===undefined)return;if(k>0&&!mapOk(k-1))return;VT.lk[s]=0;VT.cur[s]=k;voteLock(s)}
function voteCancel(){VT.on=0;VT.res=0;$('mvote').classList.add('hide');mmSnd('back');dwRender()}
// keyboard/mouse votes for P1 and for every human slot without its own controller; TAB switches who the keyboard is voting as
function voteKbList(){return Object.keys(VT.cur).map(Number).filter(function(i){return i===0||!padHas(i)})}
function voteKbHint(){var l=voteKbList();return l.length>1?'KEYBOARD/MOUSE IS VOTING AS '+(onNm(VT.kb)||'P'+(VT.kb+1))+' (TAB: SWITCH PLAYER).   ':''}
function voteAdv(){var l=voteKbList(),i=l.indexOf(VT.kb),k;for(k=1;k<=l.length;k++){var c=l[(i+k)%l.length];if(!VT.lk[c]){VT.kb=c;return}}}
function voteTab(d){var l=voteKbList();if(l.length<2)return;var i=l.indexOf(VT.kb);VT.kb=l[(i+d+l.length)%l.length];mmSnd('mv');voteUi()}
addEventListener('keydown',function(e){if(!VT.on||VT.res||e.code!=='Tab')return;e.preventDefault();e.stopPropagation();voteTab(e.shiftKey?-1:1)},true);
function voteKey(a){if(VT.res)return;var s=VT.kb||0;
 if(a==='back'){if(VT.lk[s]){VT.lk[s]=0;mmSnd('back');voteUi()}else{var l=voteKbList(),p=-1;l.forEach(function(q){if(VT.lk[q])p=q});if(p>=0){VT.kb=p;VT.lk[p]=0;mmSnd('back');voteUi()}else voteCancel()}return}
 if(VT.cur[s]===undefined)return;
 if(a==='left')voteMove(s,-1);else if(a==='right')voteMove(s,1);else if(a==='up')voteMove(s,-3);else if(a==='down')voteMove(s,3);else if(a==='ok')voteLock(s)}
function voteResolve(){VT.res=1;var ks=Object.keys(VT.cur),tl={};ks.forEach(function(k){tl[VT.cur[k]]=(tl[VT.cur[k]]||0)+1});
 var mx=0,c=[];Object.keys(tl).forEach(function(k){k=+k;if(tl[k]>mx){mx=tl[k];c=[k]}else if(tl[k]===mx)c.push(k)});
 var w=c[Math.floor(Math.random()*c.length)];
 VT.els.forEach(function(b,k){b.classList.toggle('vw',k===w)});
 $('mvn').textContent=(c.length>1?'TIE - PICKED AT RANDOM:  ':'')+(w?MAPS[w-1].n.toUpperCase():'RANDOM MAP')+(c.length>1?'':' WINS');mmSnd('go');
 setTimeout(function(){if(!VT.on)return;VT.on=0;VT.res=0;$('mvote').classList.add('hide');
  if(w===0){mapRand=true;selMap(mapRndOk())}else{mapRand=false;selMap(w-1)}
  mmGo(function(){start()})},1500)}
// other humans vote with their own controllers (P1's controller goes through the normal menu input)
setInterval(function(){if(!VT.on||VT.res)return;padList().forEach(function(g){var s=padMap[g.index];if(!s||VT.cur[s]===undefined)return;
 var bt=function(i){return !!(g.buttons[i]&&g.buttons[i].pressed)},ax=(g.axes&&g.axes[0])||0,ay=(g.axes&&g.axes[1])||0,st={l:bt(14)||ax<-.6,r:bt(15)||ax>.6,u:bt(12)||ay<-.6,d:bt(13)||ay>.6,a:bt(0),b:bt(1)},was=vtJp[g.index]||{};vtJp[g.index]=st;
 if(st.l&&!was.l)voteMove(s,-1);if(st.r&&!was.r)voteMove(s,1);if(st.u&&!was.u)voteMove(s,-3);if(st.d&&!was.d)voteMove(s,3);if(st.a&&!was.a)voteLock(s);if(st.b&&!was.b&&VT.lk[s]){VT.lk[s]=0;mmSnd('back');voteUi()}})},60);
function dwHead(B){var d=document.createElement('div');d.className='dgs';d.textContent=dwOn?((dwOn===2&&ON.lob&&ON.lob.cm)?'ONLINE LOBBY':'ONLINE '+(onMode()==='endless'?'ENDLESS':'DUEL')):(gmode==='endless'?(stageOn?'STAGE '+(stageLvl+1)+' SETUP':'ENDLESS SETUP'):'GAME SETUP');B.appendChild(d)}
function dwChar(cv,col,dim,sk,bsk){cv._dw=[col,dim,sk,bsk];var c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.clearRect(0,0,48,56);var k=dim?'#3a3560':col,e=dim?'#2a2548':'#000';
 c.fillStyle=k;c.fillRect(16,4,16,16);c.fillStyle=e;c.fillRect(20,9,3,4);c.fillRect(27,9,3,4);c.fillRect(21,15,6,2);
 c.fillStyle=k;c.fillRect(22,20,4,18);c.fillRect(12,24,10,3);c.fillRect(26,24,12,3);c.fillRect(20,38,3,14);c.fillRect(25,38,3,14);if(bsk===1){c.fillStyle='#ff77a8';c.fillRect(22,20,4,18);c.fillRect(12,24,10,3);c.fillRect(26,24,12,3);c.fillRect(20,38,3,10);c.fillRect(25,38,3,10);c.fillStyle='#fff1e8';c.fillRect(22,23,4,1);c.fillRect(22,28,4,1);c.fillRect(22,33,4,1)}if(bsk===2){c.fillStyle='#4b6b34';c.fillRect(22,20,4,18);c.fillRect(12,24,10,3);c.fillRect(26,24,12,3);c.fillRect(20,38,3,10);c.fillRect(25,38,3,10);c.fillStyle='#2d4a24';c.fillRect(22,22,2,2);c.fillRect(24,27,2,2);c.fillRect(22,32,2,2);c.fillStyle='#2b2b2b';c.fillRect(20,48,3,4);c.fillRect(25,48,3,4)}if(bsk===3){c.fillStyle='#ff004d';c.fillRect(22,20,4,6);c.fillRect(12,24,10,3);c.fillRect(26,24,12,3);c.fillStyle='#3b5ba5';c.fillRect(22,26,4,12);c.fillRect(20,38,3,10);c.fillRect(25,38,3,10);c.fillStyle='#ffec27';c.fillRect(22,26,1,1);c.fillRect(25,26,1,1);c.fillStyle='#ab5236';c.fillRect(20,48,3,4);c.fillRect(25,48,3,4)}if(bsk===4){c.fillStyle='#e8d9b0';c.fillRect(22,20,4,18);c.fillRect(12,24,10,3);c.fillRect(26,24,12,3);c.fillStyle='#7a3d22';c.fillRect(21,22,2,12);c.fillRect(25,22,2,12);c.fillStyle='#ff004d';c.fillRect(21,19,6,2);c.fillStyle='#2b1810';c.fillRect(22,34,4,2);c.fillStyle='#ffec27';c.fillRect(23,34,2,2);c.fillStyle='#ab5236';c.fillRect(20,38,3,10);c.fillRect(25,38,3,10);c.fillStyle='#2b1810';c.fillRect(20,48,3,4);c.fillRect(25,48,3,4)}if(bsk===5){c.fillStyle='#ff4fa3';c.fillRect(17,28,3,5);c.fillStyle='#b36bff';c.fillRect(16,33,3,3);c.fillStyle='#ffb3d1';c.fillRect(21,20,6,18);c.fillRect(12,24,10,4);c.fillRect(26,24,12,4);c.fillRect(20,38,3,10);c.fillRect(25,38,3,10);c.fillStyle='#ffe3f0';c.fillRect(21,21,2,2);c.fillRect(25,26,2,2);c.fillRect(22,32,2,2);c.fillRect(12,28,3,2);c.fillRect(35,28,3,2);c.fillStyle='#fff1e8';c.fillRect(20,48,3,4);c.fillRect(25,48,3,4)}if(bsk===6){c.fillStyle='#29adff';c.fillRect(21,20,6,16);c.fillRect(12,24,10,4);c.fillRect(26,24,12,4);c.fillStyle='#1f8fd6';c.fillRect(21,26,6,1);c.fillRect(21,31,6,1);c.fillStyle='#fff1e8';c.fillRect(20,18,8,3);c.fillRect(23,21,1,14);c.fillRect(12,24,2,4);c.fillRect(36,24,2,4);c.fillStyle='#1d2b53';c.fillRect(21,36,6,2);c.fillRect(20,38,3,10);c.fillRect(25,38,3,10);c.fillStyle='#c2c3c7';c.fillRect(20,48,3,4);c.fillRect(25,48,3,4)}if(bsk===7){c.fillStyle='#2fb34a';c.fillRect(14,34,7,3);c.fillRect(10,36,5,3);c.fillRect(21,20,6,18);c.fillRect(12,24,10,4);c.fillRect(26,24,12,4);c.fillRect(20,38,3,10);c.fillRect(25,38,3,10);c.fillStyle='#8be08a';c.fillRect(23,21,2,14);c.fillStyle='#ffa300';c.fillRect(18,21,3,2);c.fillRect(18,27,3,2);c.fillRect(18,33,3,2);c.fillStyle='#1f8a38';c.fillRect(20,48,3,4);c.fillRect(25,48,3,4);c.fillStyle='#fff1e8';c.fillRect(12,28,2,2);c.fillRect(36,28,2,2)}if(bsk===8){c.fillStyle='#0b0b14';c.fillRect(21,20,6,18);c.fillRect(12,24,10,4);c.fillRect(26,24,12,4);c.fillRect(20,38,3,10);c.fillRect(25,38,3,10);c.fillStyle='#000';c.fillRect(20,48,3,4);c.fillRect(25,48,3,4);c.fillStyle='#00e5ff';c.fillRect(23,21,1,14);c.fillRect(22,25,3,3);c.fillRect(20,40,1,7);c.fillRect(27,40,1,7);c.fillRect(12,25,10,1);c.fillRect(26,25,12,1)}if(bsk===9){var rc=['#ff004d','#ffa300','#ffec27','#00e436','#29adff','#b36bff'],rj;for(rj=0;rj<6;rj++){c.fillStyle=rc[rj];c.fillRect(21,20+rj*3,6,3);c.fillRect(12+rj*2,24,2,4);c.fillRect(26+rj*2,24,2,4)}c.fillStyle='#ff004d';c.fillRect(20,38,3,10);c.fillStyle='#29adff';c.fillRect(25,38,3,10);c.fillStyle='#fff1e8';c.fillRect(20,48,3,4);c.fillRect(25,48,3,4)}if(bsk===11){c.fillStyle='#e0a500';c.fillRect(21,20,6,18);c.fillRect(12,24,10,4);c.fillRect(26,24,12,4);c.fillRect(20,38,3,10);c.fillRect(25,38,3,10);c.fillStyle='#fff3a8';c.fillRect(23,21,2,14);c.fillRect(12,24,10,1);c.fillRect(26,24,12,1);c.fillStyle='#b8860b';c.fillRect(20,48,3,4);c.fillRect(25,48,3,4)}if(bsk===12){c.fillStyle='#5ccfff';c.fillRect(21,20,6,18);c.fillRect(12,24,10,4);c.fillRect(26,24,12,4);c.fillRect(20,38,3,10);c.fillRect(25,38,3,10);c.fillStyle='#e9fcff';c.fillRect(23,21,2,14);c.fillRect(12,24,10,1);c.fillRect(26,24,12,1);c.fillStyle='#2fa8e8';c.fillRect(20,48,3,4);c.fillRect(25,48,3,4)}if(bsk===13){c.fillStyle='#a55a2a';c.fillRect(21,20,6,18);c.fillRect(12,24,10,4);c.fillRect(26,24,12,4);c.fillRect(20,38,3,10);c.fillRect(25,38,3,10);c.fillStyle='#f0b98a';c.fillRect(23,21,2,14);c.fillRect(12,24,10,1);c.fillRect(26,24,12,1);c.fillStyle='#7a3f1a';c.fillRect(20,48,3,4);c.fillRect(25,48,3,4)}if(bsk===14){c.fillStyle='#9aa3ad';c.fillRect(21,20,6,18);c.fillRect(12,24,10,4);c.fillRect(26,24,12,4);c.fillRect(20,38,3,10);c.fillRect(25,38,3,10);c.fillStyle='#f4f8fc';c.fillRect(23,21,2,14);c.fillRect(12,24,10,1);c.fillRect(26,24,12,1);c.fillStyle='#6b747e';c.fillRect(20,48,3,4);c.fillRect(25,48,3,4)}if(bsk>=8&&!dim){c.save();c.imageSmoothingEnabled=true;outfitDraw(c,bsk,{x:24,g:0,dir:1},52,0);c.restore()}if(sk)skinDraw(c,sk,24,12)}
function dwRender(first){dwvSync();if(!run&&!stageOn)mapBg(mapSel);if(dwOn===1)onSlots();ffaFix();var dsShow=gmode==='duel'&&!stageOn&&dwOn!==2;$('dsbtn').classList.toggle('hide',!dsShow);document.body.classList.toggle('dsb',dsShow);$('dwtabs').innerHTML='';var B=$('dwbody'),sc0=B.scrollTop;B.innerHTML='';dwRows=[];
 dwHead(B);if(dwStep===0)(etype()?dwType(B):dwMap(B));else if(dwOn)dwRoom(B);else{
 // map picker
 var mr=document.createElement('div');mr.className='dprow dmap';
 var mc=document.createElement('div');mc.className='dmapc';var mcv=document.createElement('canvas');mcv.width=120;mcv.height=68;mcv.className='thumb';var vtm=voteMode(),rvm=((mapRand||vtm)&&gmode==='duel'&&!stageOn)||dwvUi()||etype();dwMapThumb(mcv,rvm?MAPS.length:mapSel);if(stageOn)stageThumb(mcv);mc.appendChild(mcv);
 var mt=document.createElement('span');mt.textContent=stageOn?['HARVEST FARM','CANYON PASS','NEON RUN','ROYAL KINGDOM','FROSTBITE PEAK','ROOFTOP RUSH','UNICORN MEADOW'][stageLvl|0]:(vtm?'MAP: VOTE AFTER SETUP':rvm?(etype()&&!dwvUi()?'RANDOM MAP EVERY WAVE':'RANDOM'):MAPS[mapSel].n.toUpperCase());mc.appendChild(mt);
 mr.appendChild(mc);B.appendChild(mr);
 if(gmode==='endless'&&!stageOn){var dwr=[];
  if(DWV.on){var dwf=dwBtn('FORMAT: '+(DWV.fmt?'2V2':'1V1'),'');dwf.onclick=function(){if(mmS!=='duel')return;DWV.fmt=DWV.fmt?0:1;dwvSync();dwvSave();mmSnd('mv');hbUi();dwRender()};dwr.push(dwf);
   var dwd=dwBtn('CPU DIFFICULTY: '+DN[DWV.dif].toUpperCase(),'');dwd.onclick=function(){if(mmS!=='duel')return;DWV.dif=(DWV.dif+1)%5;dwvSave();mmSnd('mv');dwRender()};dwr.push(dwd)}
  if(dwr.length)dwRow(B,dwr)}
 // one column per player slot
 var cols=document.createElement('div');cols.className='dcols';var r1=[],r2=[],rA=[],r3=[],r4=[],r5=[],r6=[],r7=[],ENDL=gmode==='endless';
 for(var i=0;i<dwMax();i++)(function(i){var col=document.createElement('div');col.className='dcol'+(i<np?'':' empty');
  if(i<np){
   var hd=document.createElement('div');hd.className='dhead';hd.appendChild(dwLab(i));
   if(i>=dwMin()&&i===np-1){var rm=dwBtn('X','arr');rm.title='Remove player';rm.onclick=function(){for(var k in padMap)if(padMap[k]===i)delete padMap[k];hum[i]=0;hgun[i]=-1;dwSetN(np-1);hbUi();dwRender()};hd.appendChild(rm);r3.push(rm)}
   col.appendChild(hd);
   var cv=document.createElement('canvas');cv.width=48;cv.height=56;cv.className='dchar';botPrev=true;var lf=i===0?[skinSel,bskSel]:fitFor(i);dwChar(cv,dwCol(i),false,lf[0],lf[1]);col.appendChild(cv);
   if(!ENDL){var t=dwBtn((dwTeams?'TEAM: ':'COLOR: ')+TN[tms[i]],'');t.style.color=tcol(i);t.onclick=function(){var nt=(tms[i]+1)%8;
    if(!dwTeams){for(var tries=0;tries<8;tries++){var used=false;for(var j=0;j<np;j++)if(j!==i&&tms[j]===nt)used=true;if(!used)break;nt=(nt+1)%8}}
    tms[i]=nt;hbUi();dwRender()};col.appendChild(t);r1.push(t)}else if(!dwvUi()){var cb=dwBtn('COLOR: '+ecName(i),'');cb.style.color=ecl[i];cb.onclick=function(){ecCycle(i);hbUi();dwRender()};col.appendChild(cb);r1.push(cb)}
   var cur=i===0?(p1Rnd?-1:wi):hgun[i];
   var gr=document.createElement('div');gr.className='dgun';
   var gp=dwBtn('&lt;','arr'),gn=dwBtn('&gt;','arr');
   function cyc(d){var nv=cycG(cur,d,i);if(i===0){if(nv<0)p1Rnd=true;else pick(nv)}else hgun[i]=nv;hbUi();dwRender()}
   gp.onclick=function(){cyc(-1)};gn.onclick=function(){cyc(1)};
   gr.appendChild(gp);
   if(cur<0){var rs=document.createElement('span');rs.className='gname';rs.textContent='RND';rs.style.width='3.4rem';rs.style.textAlign='center';gr.appendChild(rs)}
   else{var im=document.createElement('img');im.alt=WEAPONS[cur].n;im.src=mmGunImg(cur);gr.appendChild(im)}
   gr.appendChild(gn);col.appendChild(gr);r2.push(gp);r2.push(gn);
   var nm=document.createElement('span');nm.className='gname';nm.textContent=cur<0?'RANDOM':WEAPONS[cur].n.toUpperCase();if(cur>=0)col.appendChild(nm);
   if(i>0){var pab=dwBtn('P'+(i+1)+' ARMORY','');pab.onclick=function(){paOpen(i)};col.appendChild(pab);rA.push(pab)}
   var bx=document.createElement('div');bx.className='dbtns';
   if(ENDL&&i===0){var yb=document.createElement('div');yb.className='djoin';yb.textContent='YOU';bx.appendChild(yb)}else{var ty=dwBtn(hum[i]||stageOn?'HUMAN':'CPU',hum[i]||stageOn?'on':'');if(stageOn)hum[i]=1;ty.onclick=function(){if(stageOn)return;hum[i]^=1;hbUi();dwRender()};bx.appendChild(ty);r3.push(ty)}
   if(!hum[i]&&!(ENDL&&i===0)&&!dwvUi()){var df=dwBtn('AI: '+DN[dfs[i]],'');df.onclick=function(){dfs[i]=(dfs[i]+1)%5;hbUi();dwRender()};bx.appendChild(df);r3.push(df)}
   col.appendChild(bx);
   if(stageOn&&i>0&&!padHas(i)){var wn=document.createElement('div');wn.className='djoin';wn.textContent='Push A on a controller to claim this slot';col.appendChild(wn)}
   if(hum[i]&&i>0){var ft2=lfitOk(i);[['HAT: ',SKINS,0,r4],['BODY: ',BSKINS,1,r5]].forEach(function(q){var fb=dwBtn(q[0]+q[1][ft2[q[2]]].n.toUpperCase(),'');fb.onclick=function(){lfitCyc(i,q[2],1);mmSnd('mv');dwRender()};col.appendChild(fb);q[3].push(fb)});
    [['ABILITY: ',0,r6],['UTILITY: ',1,r7]].forEach(function(q){var ab2=dwBtn(q[0]+ABL_N[loOk(i)[q[1]]],'');ab2.onclick=function(){loCyc(i,q[1]);mmSnd('mv');dwRender()};col.appendChild(ab2);q[2].push(ab2)})}
  }else{
   col.appendChild(dwLab(i));
   var cv2=document.createElement('canvas');cv2.width=48;cv2.height=56;cv2.className='dchar';dwChar(cv2,'#000',true);col.appendChild(cv2);
   var ad=dwBtn(stageOn?'ADD PLAYER':ENDL?'ADD ALLY':'ADD CPU','');ad.onclick=function(){if(mmS!=='duel'||np>=dwMax())return;if(!ENDL)tms[np]=dwTeams?np%2:np;hum[np]=stageOn?1:0;hgun[np]=-1;delete botFit[np];dwSetN(np+1);mmSnd('go');hbUi();dwRender()};col.appendChild(ad);r1.push(ad)
   var jn=document.createElement('div');jn.className='djoin';jn.textContent=stageOn?'Or Push A On A Spare Gamepad to Join':'Or Push A On Gamepad to Join';col.appendChild(jn)
  }
  cols.appendChild(col)})(i);
 B.appendChild(cols);if(r1.length)dwRows.push(r1);if(r2.length)dwRows.push(r2);if(rA.length)dwRows.push(rA);if(r3.length)dwRows.push(r3);if(r4.length)dwRows.push(r4);if(r5.length)dwRows.push(r5);if(r6.length)dwRows.push(r6);if(r7.length)dwRows.push(r7);
 var bt=[];if(!ENDL){var md=dwBtn('MODE: '+(dwTeams?'TEAMS':'FREE FOR ALL'),dwTeams?'on':'');md.onclick=function(){dwTeams=!dwTeams;for(var q=0;q<np;q++)tms[q]=dwTeams?q%2:q;hbUi();dwRender()};bt.push(md);}
 if(stageOn){var sdb=dwBtn('DIFFICULTY: '+sdc().n,'');sdb.style.color=['#00e436','#fff1e8','#ffa300','#ff004d'][stgDiff]||'#fff1e8';sdb.onclick=function(){stgDiff=(stgDiff+1)%SD.length;sdSave();mmSnd('mv');dwRender()};bt.push(sdb)}
 var go=dwBtn(ENDL?'START':'START MATCH','go');go.onclick=function(){if(mmS!=='duel')return;if(dwvUi()){dwvGo();return}if(voteMode()){voteOpen();return}mmSnd('go');mmGo(function(){start()})};bt.push(go);
 dwRow(B,bt);
 dwNote(B,ENDL?(stageOn?'Fight your way through '+['the farm','the canyon','the neon city','the royal kingdom','the frozen peaks','the sunset rooftops','the unicorn meadow'][stageLvl|0]+' in fifteen sections: a barrier at the end of every section that stays shut until you clear every enemy, with enemies ahead only appearing once you cross into the next section, then '+['the Farmer','the Outlaw','the Enforcer','the King','the Yeti','the Baron','the Princess'][stageLvl|0]+' at the flag. There are no CPU allies in Stage mode, but friends can join on controllers. Everyone has their own '+sdc().lives+' '+(sdc().lives===1?'life':'lives')+', and a downed player comes back at the next checkpoint, including one right before '+['the Farmer','the Outlaw','the Enforcer','the King','the Yeti','the Baron','the Princess'][stageLvl|0]+'. You gain 25 HP for every kill.':(dwvUi()?'Match after match: every match is a first-to-5 rounds duel, on a random map. 1V1 is you against one CPU. 2V2 is you and a teammate against two CPUs, and your teammate can be a CPU or a friend on a controller. Every CPU, your teammate included, uses the CPU difficulty set here. Win a match to move on to the next one. Lose a match and the run is over, so see how many matches you can last.':'Survive waves of gunmen together on a random map that changes every wave. Allies can be CPUs or friends on controllers. You gain 25 HP for every kill.')):'P1 uses the keyboard and mouse. Press '+PL('confirm')+' on a controller to add it as a human player. After you press START MATCH, every human votes for a map (CPUs do not vote).');
 }
 if(first===true){B.classList.remove('in');void B.offsetWidth;B.classList.add('in')}
 if(!$('dsbtn').classList.contains('hide'))dwRows.push([$('dsbtn')]);
 dwR=Math.max(0,Math.min(dwR,dwRows.length-1));dwC=Math.max(0,Math.min(dwC,dwRows[dwR].length-1));
 dwRows.forEach(function(row,r){row.forEach(function(el,c){el.onmouseenter=function(){if(mmS==='duel'&&(dwR!==r||dwC!==c)){dwR=r;dwC=c;dwFocus();mmSnd('mv')}}})});
 dwFocus();B.scrollTop=sc0;if(dwOn===1&&!ON._fromLob)onLobPush();onBar()}
// press A on a not-yet-used controller while on this screen = join as the next human player

// ---- the online Players screen: same columns as the offline setup. Host edits everything except guests' guns; guests only pick their own gun.
function dwLabC(i,c){var l=document.createElement('span');l.className='dpl';l.style.background=c;l.style.color=tinkc(c);l.textContent=(onNm(i)||'P'+(i+1)).slice(0,8);return l}
function dwRoom(B){
 botPrev=true;var H=dwOn===1,L=H?null:ON.lob,C=H?onCfgNow():((L&&L.cfg)||{m:'endless',map:0,fmt:0,rv:1,cpu:0}),ENDL=C.m==='endless',
  S=H?onSlotData():((L&&L.sl&&L.sl.length)?L.sl:[{k:0,c:'#29adff',g:wi,sk:skinSel,bs:bskSel,d:2,e:'BLUE'}]),
  me=H?0:Math.max(0,Math.min((L&&L.me)||0,S.length-1)),r1=[],r2=[],r3=[],r4=[],i;
 if(!H&&S[me])S[me].g=wi;
 if(!H&&L&&L.cm){var cmm=document.createElement('div');cmm.className='onres';cmm.textContent='CHOOSING GAME MODE...';B.appendChild(cmm);dwNote(B,'The host is choosing the game mode. The room will appear as soon as they are done.');var lvb=dwBtn('LEAVE ROOM','');lvb.onclick=function(){onLeave()};dwRow(B,[lvb]);return}
 if(ON.res){var rs=document.createElement('div');rs.className='onres';rs.textContent=ON.res;B.appendChild(rs)}
 var mr=document.createElement('div');mr.className='dprow dmap';var mc=document.createElement('div');mc.className='dmapc';var mcv=document.createElement('canvas');mcv.width=120;mcv.height=68;mcv.className='thumb';dwMapThumb(mcv,C.map);mc.appendChild(mcv);
 var mt=document.createElement('span');mt.textContent=MAPS[C.map].n.toUpperCase();mc.appendChild(mt);mr.appendChild(mc);B.appendChild(mr);
 var cols=document.createElement('div');cols.className='dcols',mx=H?dwMax():S.length;
 for(i=0;i<mx;i++)(function(i){var s=S[i],col=document.createElement('div');
  if(!s){col.className='dcol empty';col.appendChild(dwLab(i));var cv2=document.createElement('canvas');cv2.width=48;cv2.height=56;cv2.className='dchar';dwChar(cv2,'#000',true);col.appendChild(cv2);
   var ad=dwBtn(ENDL?'ADD ALLY':'ADD CPU','');ad.onclick=function(){if(mmS!=='duel'||np>=dwMax())return;if(!ENDL)tms[np]=dwTeams?np%2:np;hum[np]=0;hgun[np]=-1;delete botFit[np];dwSetN(np+1);mmSnd('go');dwRender()};col.appendChild(ad);r1.push(ad);
   var jn=document.createElement('div');jn.className='djoin';jn.textContent='Friends join with the room code';col.appendChild(jn);cols.appendChild(col);return}
  col.className='dcol'+(i===me?' you':'');
  var hd=document.createElement('div');hd.className='dhead';hd.appendChild(dwLabC(i,s.c));
  if(H&&s.k===2&&i===np-1){var rm=dwBtn('X','arr');rm.title='Remove CPU';rm.onclick=function(){hum[i]=0;hgun[i]=-1;dwSetN(np-1);dwRender()};hd.appendChild(rm);r3.push(rm)}
  col.appendChild(hd);
  var cv=document.createElement('canvas');cv.width=48;cv.height=56;cv.className='dchar';dwChar(cv,s.c,false,s.sk,s.bs);col.appendChild(cv);
  if(H){
   if(!ENDL){var t=dwBtn((dwTeams?'TEAM: ':'COLOR: ')+TN[tms[i]],'');t.style.color=s.c;t.onclick=function(){var nt=(tms[i]+1)%8;
    if(!dwTeams){for(var tries=0;tries<8;tries++){var used=false;for(var j=0;j<np;j++)if(j!==i&&tms[j]===nt)used=true;if(!used)break;nt=(nt+1)%8}}
    tms[i]=nt;dwRender()};col.appendChild(t);r1.push(t)}
   else{var cb=dwBtn('COLOR: '+ecName(i),'');cb.style.color=ecl[i];cb.onclick=function(){ecCycle(i);dwRender()};col.appendChild(cb);r1.push(cb)}
  }else{var lb=document.createElement('span');lb.className='gname';lb.style.color=s.c;lb.textContent=(ENDL?'COLOR: ':C.fmt?'TEAM: ':'COLOR: ')+s.e;col.appendChild(lb)}
  var cur=(i===me&&H&&p1Rnd)?-1:s.g,canG=H?s.k!==1:i===me,gr=document.createElement('div');gr.className='dgun';
  if(canG){var gp=dwBtn('&lt;','arr'),gn=dwBtn('&gt;','arr');
   var cyc=function(d){if(i===me){var k=cycG((H&&p1Rnd)?-1:wi,d);if(k<0&&!H)k=cycG(k,d);if(k<0)p1Rnd=true;else pick(k);if(!H)onSendHi()}else hgun[i]=cycG(hgun[i],d,i);dwRender()};
   gp.onclick=function(){cyc(-1)};gn.onclick=function(){cyc(1)};gr.appendChild(gp);r2.push(gp);
   if(cur<0){var rs2=document.createElement('span');rs2.className='gname';rs2.textContent='RND';rs2.style.width='3.4rem';rs2.style.textAlign='center';gr.appendChild(rs2)}
   else{var im=document.createElement('img');im.alt=WEAPONS[cur].n;im.src=mmGunImg(cur);gr.appendChild(im)}
   gr.appendChild(gn);r2.push(gn)}
  else{if(cur<0){var rs3=document.createElement('span');rs3.className='gname';rs3.textContent='RND';rs3.style.width='3.4rem';rs3.style.textAlign='center';gr.appendChild(rs3)}else{var im2=document.createElement('img');im2.alt=WEAPONS[cur].n;im2.src=mmGunImg(cur);gr.appendChild(im2)}}
  col.appendChild(gr);
  var nm=document.createElement('span');nm.className='gname';nm.textContent=cur<0?'RANDOM':WEAPONS[cur].n.toUpperCase();if(cur>=0)col.appendChild(nm);
  var bx=document.createElement('div');bx.className='dbtns';
  var tg=document.createElement('div');tg.className='dtag'+(i===me?' me':'');tg.textContent=s.k===0?(i===me?'HOST - YOU':'HOST'):s.k===1?(i===me?'YOU':'PLAYER'):'CPU';bx.appendChild(tg);
  if(s.k!==2){var pfb=dwBtn('PROFILE','');var pfi=pfb.querySelector('.mbf');if(pfi)pfi.style.cssText='padding:.3rem .5rem;font-size:.45rem';pfb.title='View '+(onNm(i)||('P'+(i+1)))+' profile';pfb.onclick=function(){pvOpen(i)};bx.appendChild(pfb);r4.push(pfb)}
  if(s.k===2){if(H){var df=dwBtn('AI: '+DN[dfs[i]],'');df.onclick=function(){dfs[i]=(dfs[i]+1)%5;dwRender()};bx.appendChild(df);r3.push(df)}
   else{var dd=document.createElement('div');dd.className='dtag';dd.textContent='AI: '+DN[s.d];bx.appendChild(dd)}}
  col.appendChild(bx);cols.appendChild(col)})(i);
 B.appendChild(cols);if(r1.length)dwRows.push(r1);if(r2.length)dwRows.push(r2);if(r3.length)dwRows.push(r3);if(r4.length)dwRows.push(r4);
 if(!ENDL){var mineV=ON.myMv>=0?ON.myMv:-1,ttV=S.length;
  var vcyc=function(d){var m=mineV,k=0,N=MAPS.length+1;do{m=(((m+1+d)%N)+N)%N-1;k++}while(m>=0&&!mapOk(m,ttV)&&k<N+1);ON.myMv=m;if(H)onLobSend();else{onSendHi();dwRender()}};
  var vp=dwBtn('&lt;','arr'),vn=dwBtn('&gt;','arr'),vl=dwBtn('YOUR MAP VOTE: '+(mineV>=0?MAPS[mineV].n.toUpperCase():'NONE'),'');
  vp.onclick=function(){vcyc(-1)};vn.onclick=function(){vcyc(1)};vl.onclick=function(){vcyc(1)};
  dwRow(B,[vp,vl,vn]);dwNote(B,voteSummary())}
 if(H){var bt=[];
  if(!ENDL){var md=dwBtn('MODE: '+(dwTeams?'TEAMS':'FREE FOR ALL'),dwTeams?'on':'');md.onclick=function(){dwTeams=!dwTeams;for(var q=0;q<np;q++)tms[q]=dwTeams?q%2:q;dwRender()};bt.push(md);}
  var go=dwBtn('START MATCH','go');go.onclick=function(){if(mmS!=='duel')return;netHostGo()};bt.push(go);dwRow(B,bt);
  dwNote(B,onOpenG().length?'Guests pick their own gun. Press BACK to change the map or the mode.':'You can start now and friends can still join with the room code. They wait in the lobby until the match ends.')}
 else{var inf=document.createElement('div');inf.className='dstat';inf.textContent=(ENDL?'ENDLESS CO-OP':(C.fmt?'TEAMS':'FREE FOR ALL')+(C.sty?' - STOCKS':'')+' - REVIVES '+(C.rv?'ON':'OFF'))+' - '+MAPS[C.map].n.toUpperCase();B.appendChild(inf);
  dwNote(B,(ON.wait?'Lobby joined - waiting for the game to end. ':'Waiting for the host to start the match. ')+'Use the arrows on your own fighter to pick your gun.')}}
var dwJp={};
function padHas(i){for(var k in padMap)if(padMap[k]===i)return true;return false}
setInterval(function(){if(dwOn||mmS!=='duel'||run||dwStep!==1||VT.on)return;padList().forEach(function(g){var pr=!!(g.buttons[0]&&g.buttons[0].pressed),was=dwJp[g.index];dwJp[g.index]=pr;if(!pr||was||padMap[g.index]!==undefined)return;
 if(dwvUi()){if(DWV.fmt&&!padHas(1)){padMap[g.index]=1;hum[1]=1;toast('Controller '+(g.index+1)+' joined as P2 (teammate)');mmSnd('go');hbUi();dwRender()}else toast(DWV.fmt?'TEAMMATE SLOT IS TAKEN':'SWITCH TO 2V2 TO ADD A TEAMMATE');return}
 var mapped=Object.keys(padMap).map(function(k){return padMap[k]}),fl=-1;if(stageOn)for(var q=1;q<np;q++)if(hum[q]&&mapped.indexOf(q)<0){fl=q;break}if(fl<0&&np>=dwMax()){toast('LOBBY FULL');return}var sl=fl>=0?fl:np;padMap[g.index]=sl;if(gmode!=='endless')tms[sl]=dwTeams?sl%2:sl;hum[sl]=1;hgun[sl]=-1;if(fl<0)dwSetN(np+1);toast('Controller '+(g.index+1)+' joined as P'+(sl+1));mmSnd('go');hbUi();dwRender()})},80);
function dwKey(a){
 if(paIsOpen()){paKey(a);return}
 if(VT.on){voteKey(a);return}
 if(dsIsOpen()){if(a==='up'||a==='down'){dsSel=(dsSel+(a==='up'?-1:1)+dsRows().length)%dsRows().length;dsUi();mmSnd('mv')}else if(a==='left'||a==='right')dsAdj(a==='left'?-1:1);else if(a==='ok')dsAct(dsSel,0);else if(a==='back')dsBack();return}
 if(a==='up'||a==='down'){dwR=(dwR+(a==='up'?-1:1)+dwRows.length)%dwRows.length;dwC=Math.min(dwC,dwRows[dwR].length-1);dwFocus();mmSnd('mv')}
 else if(a==='left'||a==='right'){var n=dwRows[dwR].length;dwC=(dwC+(a==='left'?-1:1)+n)%n;dwFocus();mmSnd('mv')}
 else if(a==='ok'){mmSnd('ok');dwRows[dwR][dwC].click()}
 else if(a==='back'){if(dwOn===2){onLeave();return}mmSnd('back');if(dwStep>0&&!stageOn&&!(gmode==='duel'&&!dwOn)){dwStep--;dwR=0;dwC=0;dwRender()}else mmGo(function(){mmShow(stageOn?'stage':'mode')})}}

// ---- PLAYER ARMORY: players 2-8 open their own armory from the duel / endless setup screen (button under their gun).
// Same shop as the main Armory (shared gold): guns, hats, bodies, abilities and utilities, saved for that slot.
var PA={i:1,tab:0,sel:0};
function paTabs(i){return hum[i]?['WEAPONS','HATS','BODIES','ABILITIES','UTILITIES']:['WEAPONS']}
function paList(){var i=PA.i,t=PA.tab,L=[],f,g,lo;
 if(t===0){var cur=hgun[i];L.push({k:-1,n:'RANDOM',own:1,price:0,eq:cur<0,d:'A random gun from the ones you own, picked when the match starts.'});
  WORD.forEach(function(k){L.push({k:k,n:WEAPONS[k].n,own:owned[k],price:PRICE[k],eq:cur===k,d:WEAPONS[k].d,img:mmGunImg(k)})})}
 else if(t===1){f=lfitOk(i);SKINS.forEach(function(q,k){L.push({k:k,n:q.n,own:skinOwn[k],prem:premSku('h',k),lim:limOff('h',k),price:q.p,eq:f[0]===k,d:q.d})})}
 else if(t===2){f=lfitOk(i);BSKINS.forEach(function(q,k){L.push({k:k,n:q.n,own:bskOwn[k],prem:premSku('b',k),lim:limOff('b',k),price:q.p,eq:f[1]===k,d:q.d})})}
 else{g=t-3;lo=loOk(i);ABL_LST[g].forEach(function(k){L.push({k:k,n:ABL_N[k],own:abOwn[k],price:ABL_P[k],eq:lo[g]===k,d:ABL_D[k]+(k===22?' (always on, no cooldown)':k===24?' (one use per match)':'. Cooldown '+ABL_MAX[k]+'s')+'. ('+ABL_GN[g]+': one ability and one utility per match.)'})})}
 return L}
function paIsOpen(){return !$('pamod').classList.contains('hide')}
function paEqIdx(){var L=paList(),j;for(j=0;j<L.length;j++)if(L[j].eq)return j;return 0}
function paOpen(i){PA.i=i;PA.tab=0;PA.sel=paEqIdx();$('pamod').classList.remove('hide');paBuild();mmSnd('go')}
function paClose(){mmSnd('back');$('pamod').classList.add('hide');saveSet();hbUi();dwRender()}
function paBuild(){var i=PA.i,P_=$('papanel'),tabs=paTabs(i),L,h,cv,fit,b,it,k;P_.innerHTML='';if(PA.tab>=tabs.length)PA.tab=0;
 h=document.createElement('div');h.className='pah';h.appendChild(dwLab(i));
 var tt=document.createElement('span');tt.className='pat';tt.textContent='ARMORY';h.appendChild(tt);
 cv=document.createElement('canvas');cv.width=48;cv.height=56;cv.className='dchar';fit=hum[i]?lfitOk(i):fitFor(i);dwChar(cv,dwCol(i),false,fit[0],fit[1]);h.appendChild(cv);
 var gd=document.createElement('span');gd.className='pag';gd.textContent='GOLD '+fmtG(gold);h.appendChild(gd);P_.appendChild(h);
 var tb=document.createElement('div');tb.id='patabs';tabs.forEach(function(n,j){var t=dwBtn(n,j===PA.tab?'on':'');t.onclick=function(){PA.tab=j;PA.sel=paEqIdx();mmSnd('mv');paBuild()};tb.appendChild(t)});P_.appendChild(tb);
 L=paList();if(PA.sel>=L.length)PA.sel=0;
 var rw=document.createElement('div');rw.id='parows';
 L.forEach(function(it,j){var b=document.createElement('button');b.className='orow'+(it.own?'':' cl')+(j===PA.sel?' sel':'');
  var st=it.eq?'EQUIPPED':it.own?'OWNED':it.lim?'LIMITED':fmtG(it.price)+' G';
  b.innerHTML='<span class="mbf"><span class="mbi"><span>'+(it.img?'<img alt="" src="'+it.img+'">':'')+it.n.toUpperCase()+'</span><b class="ov '+(it.eq?'on':it.own?'nt':'off')+'">'+st+'</b></span></span>';
  b.onmouseenter=function(){if(PA.sel!==j){PA.sel=j;paSelUi()}};b.onclick=function(){PA.sel=j;paAct()};rw.appendChild(b)});
 P_.appendChild(rw);
 var ds=document.createElement('div');ds.id='padesc';P_.appendChild(ds);
 var hn=document.createElement('div');hn.id='pahint';hn.textContent='LEFT / RIGHT: TAB    UP / DOWN: PICK    ENTER / '+PL('confirm')+': EQUIP OR BUY    ESC / '+PL('back')+': CLOSE';P_.appendChild(hn);
 $('pamod').onclick=function(e){if(e.target===$('pamod'))paClose()};
 paSelUi()}
function paSelUi(){var R=$('parows'),L=paList(),it=L[PA.sel],ds=$('padesc');if(!R)return;
 [].forEach.call(R.children,function(r,j){r.classList.toggle('sel',j===PA.sel)});
 if(it){var pr=it.own?'':it.prem?(rewBy(it.prem)?'  REWARD - UNLOCKED AT '+rewN(rewBy(it.prem).kills)+' TOTAL KILLS (SEE ARMORY CLOTHES > REWARDS)':'  PREMIUM - REDEEM A CODE IN THE ARMORY (CLOTHES > PREMIUM)'):it.lim?'  '+limMsg():(gold>=it.price?'  PRICE '+fmtG(it.price)+' GOLD - PRESS ENTER TO BUY':'  LOCKED - '+fmtG(it.price-gold)+' MORE GOLD NEEDED');ds.textContent=(it.d||'')+pr;
  var r=R.children[PA.sel];if(r&&r.scrollIntoView)try{r.scrollIntoView({block:'nearest'})}catch(e){}}}
function paAct(){var i=PA.i,t=PA.tab,L=paList(),it=L[PA.sel],bought=false,g;if(!it)return;
 if(!it.own){if((t===1&&premSku('h',it.k))||(t===2&&premSku('b',it.k))){premNeed(t===1?'h':'b',it.k);return}if((t===1||t===2)&&limOff(t===1?'h':'b',it.k)){toast(limMsg());sfx('locked');return}if(gold<it.price){toast('Need '+fmtG(it.price-gold)+' more gold');sfx('locked');return}
  gold-=it.price;bought=true;
  if(t===0)owned[it.k]=1;else if(t===1){skinOwn[it.k]=1;skinSave()}else if(t===2){bskOwn[it.k]=1;bskSave()}else{abOwn[it.k]=1;abOwnSave()}
  goldSave();goldUi()}
 if(!lfit[i])lfit[i]=[0,0];
 if(t===0)hgun[i]=it.k;else if(t===1){lfit[i][0]=it.k;lfitSave()}else if(t===2){lfit[i][1]=it.k;lfitSave()}else{g=t-3;LO[i][g]=it.k;loSave()}
 saveSet();toast((bought?'Bought & equipped ':'Equipped ')+it.n);mmSnd('ok');paBuild()}
function paKey(a){var tabs=paTabs(PA.i),n=paList().length;
 if(a==='up'||a==='down'){PA.sel=(PA.sel+(a==='up'?-1:1)+n)%n;paSelUi();mmSnd('mv')}
 else if(a==='left'||a==='right'){PA.tab=(PA.tab+(a==='left'?-1:1)+tabs.length)%tabs.length;PA.sel=paEqIdx();mmSnd('mv');paBuild()}
 else if(a==='ok')paAct();
 else if(a==='back')paClose()}

// ---- duel settings popup: first-to, drops, revives
var dsSel=0,dsBuilt=false;
var DSROWS=[
 {t:'ROUNDS TO WIN',av:function(){return true},v:function(){return 'FIRST TO '+duelFT},f:function(d){duelFT+=(d||1);if(duelFT>10)duelFT=3;if(duelFT<3)duelFT=10}},
 {t:'DROPS',g:function(){return duelDrops},f:function(){duelDrops=!duelDrops}},
 {t:'DROP TYPES',go:1,av:function(){return true},v:function(){return '>'},f:function(){dsGo(1)}},
 {t:'HAZARDS',g:function(){return duelHaz},av:function(){return voteMode()||!!(MAPS[mapSel]&&MAPS[mapSel].hz)},f:function(){duelHaz=!duelHaz;if(!run&&(mapSel===1||mapSel===6||mapSel===7||mapSel===11||mapSel===12))loadMap(mapSel)}},
 {t:'REVIVES',av:function(){return true},g:function(){return revDuel},f:function(){revDuel=!revDuel;hbUi()}},
 {t:'FRIENDLY FIRE',av:function(){return true},g:function(){return duelFF},f:function(){duelFF=!duelFF;hbUi()}},
 {t:'TIME LIMIT',av:function(){return !NET.on},v:function(){return duelTL?tlName(duelTL):'DISABLED'},f:function(d){var n=DUR_L.length,i=DUR_L.indexOf(duelTL);if(i<0)i=0;i=(i+(d||1)+n)%n;duelTL=DUR_L[i]}},
 {t:'WEEKLY MUTATOR',av:function(){return !NET.on&&ntOk()},na:function(){return NET.on?'N/A':(NT.busy&&!NT.ok?'CHECKING...':'NEEDS INTERNET')},no:function(){if(!NET.on&&!ntOk()){toast('WEEKLY MUTATORS NEED AN INTERNET CONNECTION');sfx('locked');ntSync()}},v:function(){return duelMut?'ON: '+mutCur().n:'OFF'},f:function(){duelMut=!duelMut;toast(duelMut?'THIS WEEK: '+mutCur().n+' - '+mutCur().d:'WEEKLY MUTATOR OFF')}},
 {t:'DONE',done:1}];
var DDROWS=['med','shield','rage','srv','armor','poison'].map(function(k){return{t:DKIND[k].n,g:function(){return duelKinds[k]!==false},f:function(){duelKinds[k]=!(duelKinds[k]!==false)}}}).concat([{t:'BACK',done:1}]);
var dsPg=0,dsNote='';
function dsRows(){return dsPg?DDROWS:DSROWS}
function dsTitle(){var t=document.querySelector('#dspanel .dwt'),n=document.querySelector('#dspanel .dwn');if(!dsNote)dsNote=n.textContent;t.textContent=dsPg?'DROP TYPES':'DUEL SETTINGS';n.textContent=dsPg?'Choose which crates can parachute in during duels. The main DROPS switch must also be ON. Poison: the skull crate poisons whoever touches it.':dsNote}
function dsGo(n){dsPg=n;dsSel=0;if(!n)for(var i=0;i<DSROWS.length;i++)if(DSROWS[i].go)dsSel=i;dsBuild();dsTitle();dsUi()}
function dsBack(){if(dsPg){mmSnd('back');saveSet();dsGo(0)}else dsClose()}
function dsIsOpen(){return !$('dsmod').classList.contains('hide')}
function dsBuild(){var L=$('dsrows');L.innerHTML='';dsRows().forEach(function(o,i){var b=document.createElement('button');b.className='orow';b.style.setProperty('--i',i);b.innerHTML='<span class="mbf"><span class="mbi"><span>'+o.t+'</span><b class="ov"></b></span></span>';b.onmouseenter=function(){if(dsIsOpen()&&dsSel!==i){dsSel=i;dsUi();mmSnd('mv')}};b.onclick=function(){if(!dsIsOpen())return;dsSel=i;dsAct(i,0)};L.appendChild(b)});
 $('dsmod').onclick=function(e){if(e.target===$('dsmod'))dsClose()}}
function dsUi(){var L=$('dsrows').children;dsRows().forEach(function(o,i){var r=L[i],v=r.querySelector('.ov');r.classList.toggle('sel',i===dsSel);r.classList.toggle('dis',!!(o.av&&!o.av()));if(o.done){v.style.display='none';return}if(o.av&&!o.av()){v.textContent=o.na?o.na():'N/A';v.className='ov off';return}if(o.v){v.textContent=o.v();v.className='ov nt'}else{var on=!!o.g();v.textContent=on?'ON':'OFF';v.className='ov '+(on?'on':'off')}})}
function dsOpen(){dsPg=0;dsBuild();dsBuilt=true;dsTitle();dsSel=0;$('dsmod').classList.remove('hide');dsUi()}
function dsClose(){mmSnd('back');dsPg=0;dsTitle();$('dsmod').classList.add('hide');saveSet();dwRender()}
function dsAct(i,d){var o=dsRows()[i];if(o.done){dsBack();return}if(o.av&&!o.av()){if(o.no)o.no();return}mmSnd('ok');o.f(d);saveSet();dsUi()}
function dsAdj(d){var o=dsRows()[dsSel];if(o.done||o.go||(o.av&&!o.av()))return;mmSnd('mv');o.f(o.v?d:0);saveSet();dsUi()}
$('dsbtn').onclick=function(){if(mmS!=='duel'||dsIsOpen())return;mmSnd('ok');dsOpen()};

// ---- init
function mmInit(){
 mmBuildMain();mmBuildOpts();mmBuildArm();
 var cs=document.querySelectorAll('#sc-mode .card');for(var i=0;i<cs.length;i++)(function(i){cs[i].onmouseenter=function(){if(mmS==='mode'&&mmSel.mode!==i){mmSel.mode=i;mmModeUi();mmSnd('mv')}};cs[i].onclick=function(){if(mmS!=='mode')return;mmSel.mode=i;mmModeUi();mmModeGo(i)}})(i);
 var cs3=document.querySelectorAll('#sc-onmode .card');for(var i3=0;i3<cs3.length;i3++)(function(i){cs3[i].onmouseenter=function(){if(mmS==='onmode'&&mmSel.onmode!==i){mmSel.onmode=i;mmOnUi();mmSnd('mv')}};cs3[i].onclick=function(){if(mmS!=='onmode')return;mmSel.onmode=i;mmOnUi();mmOnGo(i)}})(i3);
 var cs2=document.querySelectorAll('#sc-stage .card');for(var i2=0;i2<cs2.length;i2++)(function(i){cs2[i].onmouseenter=function(){if(mmS==='stage'&&mmSel.stage!==i){mmSel.stage=i;mmStageUi();mmSnd('mv')}};cs2[i].onclick=function(){if(mmS!=='stage')return;mmSel.stage=i;mmStageUi();mmStageGo(i)}})(i2);
 var bk=document.querySelectorAll('.mback');for(var j=0;j<bk.length;j++)bk[j].onclick=function(){if(mmS==='wait'||mmS==='title')return;mmKey('back')};
 $('sc-title').onclick=mmTitleGo;$('wnext').onclick=warnGo;
 $('chg').onclick=function(){if(run||mmS!=='lobby')return;mmSnd('ok');mmGo(function(){mmShow('duel')})};
 $('bm').onclick=function(){if(run||mmS!=='lobby')return;mmSnd('back');mmGo(function(){mmShow('main')})};
 mmShow('warn')}
// ---- loading screen: waits for fonts + page load (min ~2.6s) so it never just flashes by
var mmLoading=true,ldT=0,ldP=0,ldLast=0,ldFont=false,ldPage=document.readyState==='complete',ldDone=false,ldBul=[],ldNext=.5,ldCtx=$('ldc').getContext('2d');
ldCtx.imageSmoothingEnabled=false;
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){ldFont=true});else ldFont=true;
addEventListener('load',function(){ldPage=true});
var LDST=[[.25,'LOADING SPRITES'],[.5,'TUNING GUNS'],[.75,'SHARPENING KATANAS'],[.97,'CHARGING REVIVES'],[2,'READY!']];
function ldStart(){var nj=$('ldnojs');if(nj)nj.style.display='none';ldLast=performance.now();$('ldtip').textContent=mmTipTxt(Math.floor(Math.random()*MMTIPS.length));requestAnimationFrame(ldLoop)}
function ldLoop(n){if(ldDone)return;var dt=Math.min(.05,(n-ldLast)/1000);ldLast=n;ldT+=dt;mmT+=dt;
 var cap=(ldFont&&ldPage)?1:.9;ldP=Math.min(Math.min(cap,ldT/.9),ldP+dt*.9);
 $('ldfill').style.width=Math.round(ldP*100)+'%';$('ldtxt').textContent='LOADING'+'...'.slice(0,Math.floor(ldT*3)%4);
 for(var i=0;i<LDST.length;i++)if(ldP<LDST[i][0]){$('ldst').textContent=LDST[i][1];break}
 try{ldDraw(dt)}catch(e){}
 if(ldP>=1){ldFinish();return}
 requestAnimationFrame(ldLoop)}
function ldDraw(dt){var c=ldCtx,gy=42;c.clearRect(0,0,160,48);
 c.fillStyle='#29adff';c.fillRect(0,gy,160,1);c.fillStyle='rgba(41,173,255,.25)';c.fillRect(0,gy+1,160,2);
 c.fillStyle='rgba(255,0,120,.5)';for(var k=0;k<14;k++){c.fillRect(((k*14-ldT*70)%196+196)%196-18,gy+3+(k%2)*2,6,1)}
 ldNext-=dt;if(ldNext<=0){ldNext=.85;ldBul.push({x:30,vx:120})}
 var jy=0;ldBul.forEach(function(b){var d=78-b.x;if(d>0&&d<30)jy=Math.max(jy,15*Math.sin(Math.PI*(1-d/30)))});
 mmFig(c,18,gy,'#ff004d',1,{walk:1,ph:2,flash:ldNext>.78});
 mmFig(c,78,gy,'#29adff',1,{walk:1,jy:jy});
 ldBul=ldBul.filter(function(b){b.x+=b.vx*dt;c.fillStyle='#ffa300';c.fillRect(b.x|0,gy-15,4,1);c.fillStyle='rgba(255,163,0,.35)';c.fillRect((b.x-6)|0,gy-15,6,1);return b.x<170})}
function ldFinish(){ldDone=true;$('ldfill').style.width='100%';$('ldtxt').textContent='READY!';$('ldst').textContent='READY!';
 setTimeout(function(){$('load').classList.add('out');setTimeout(function(){mmLoading=false;$('load').classList.add('hide');if(NC.st==='fail'&&mmS!=='warn')ncShow(false)},700)},350)}

// ---- startup connection check: if the online service can't be reached, ask to RETRY or PLAY OFFLINE (offline = online play unavailable)
var NC={st:'check',sel:0,busy:false,prev:'title'};
function ncTest(cb){var fin=false,t=setTimeout(function(){if(!fin){fin=true;cb(false)}},7000);function d(ok){if(fin)return;fin=true;clearTimeout(t);cb(ok)}if(navigator.onLine===false)return d(false);if(ntOk())return d(true);try{fetch('https://cdn.jsdelivr.net/npm/photon-realtime@4.4.0/package.json',{cache:'no-store'}).then(function(r){d(!!r&&r.ok)}).catch(function(){d(false)})}catch(e){d(false)}}
function ncChip(){var c=$('ncchip'),m={check:['#ffec27','ONLINE: CHECKING...'],ok:['#00e436','ONLINE: CONNECTED'],fail:['#ff004d','ONLINE: NO CONNECTION'],off:['#83769c','OFFLINE MODE']}[NC.st];if(c&&m){c.style.color=m[0];c.textContent=m[1]}}
function ncUi(){$('ncr').classList.toggle('sel',NC.sel===0);$('nco').classList.toggle('sel',NC.sel===1)}
function ncShow(again){if(mmS==='wait'){setTimeout(function(){ncShow(again)},250);return}$('netchk').classList.remove('hide');if(mmS!=='net'){NC.prev=mmS;mmS='net'}NC.sel=0;NC.busy=false;ncUi();
 $('nct').textContent=again?'STILL NO CONNECTION':'NO CONNECTION';
 $('ncp').textContent=navigator.onLine===false?'YOU APPEAR TO BE OFFLINE. ONLINE PLAY NEEDS AN INTERNET CONNECTION.':'COULD NOT REACH THE ONLINE SERVICE. CHECK YOUR INTERNET CONNECTION.';
 $('ncr').disabled=false;$('ncr').textContent='RETRY';$('nco').disabled=false;$('mmhint').innerHTML=mmHint('net')}
function ncHide(){$('netchk').classList.add('hide');mmS=NC.prev||'title';$('mmhint').innerHTML=mmHint(mmS);mmTitleTxt()}
function ncApply(){var off=NC.st==='off';MMMAIN.forEach(function(it,i){if(it.id!=='online')return;var b=$('mlist').children[i];if(!b)return;b.classList.toggle('off',off);var m=b.querySelector('.mbs');if(m)m.textContent=off?'UNAVAILABLE OFFLINE':it.s});if(mmS==='main')mmMainUi()}
function ncAct(i){if(NC.busy)return;
 if(i===0){NC.busy=true;mmSnd('ok');$('ncr').disabled=true;$('nco').disabled=true;$('ncr').textContent='CHECKING...';$('ncp').textContent='CHECKING YOUR CONNECTION...';
  ncTest(function(ok){NC.busy=false;if(ok){NC.st='ok';mmSnd('go');ncHide()}else{NC.st='fail';ncShow(true)}})}
 else{NC.st='off';mmSnd('ok');ncApply();ncHide()}}
function ncKey(a){if(NC.busy)return true;if(a==='left'||a==='right'||a==='up'||a==='down'){NC.sel=1-NC.sel;ncUi();mmSnd('mv')}else if(a==='ok')ncAct(NC.sel);return true}
$('ncr').onclick=function(){NC.sel=0;ncUi();ncAct(0)};$('nco').onclick=function(){NC.sel=1;ncUi();ncAct(1)};
$('ncr').onmouseenter=function(){if(!NC.busy&&NC.sel!==0){NC.sel=0;ncUi();mmSnd('mv')}};$('nco').onmouseenter=function(){if(!NC.busy&&NC.sel!==1){NC.sel=1;ncUi();mmSnd('mv')}};
ncTest(function(ok){if(ok){NC.st='ok';mmTitleTxt();return}NC.st='fail';mmTitleTxt();if(!mmLoading&&mmS!=='warn')ncShow(false)});
mmInit();ldStart();


// ---- JOIN MID-FIGHT (Endless + Stage, local). Empty player slots show PRESS START in the HUD. A spare controller presses START, picks a gun with the D-pad and presses A.
// The new player gets a random colour and a random outfit (hat + body). If every slot is already taken in Endless, the joiner takes over a CPU teammate.
var joinOn=false,joinPad=-1,joinRow=0,joinGi=0,joinSlot=-1,joinTake=null,joinGuns=[],joinEdge={},joinEl=null,joinCol='',joinFit=[0,0],joinPs=false;
function joinAllowed(){return run&&gmode==='endless'&&!NET.on&&!TUT.on}
function joinMissing(){var o=[];for(var q=1;q<4;q++)if(!allies.some(function(a){return a.id===q}))o.push(q);return o}
function joinPh(){return joinAllowed()?joinMissing():[]}
function joinRoll(){var used=[P.col||ecl[0]];allies.forEach(function(a){if(a!==joinTake)used.push(a.col)});
 var fr=EPAL.filter(function(c){return used.indexOf(c[1])<0});if(!fr.length)fr=EPAL.slice();
 joinCol=fr[Math.floor(Math.random()*fr.length)][1];joinFit=[skRnd(),bsRnd()]}
function joinUi(){if(!joinEl){joinEl=document.createElement('div');joinEl.id='joinm';joinEl.style.cssText="position:fixed;left:50%;bottom:5%;transform:translateX(-50%);z-index:60;pointer-events:none;background:rgba(11,15,43,.92);border:4px solid #fff1e8;box-shadow:6px 6px 0 #000;padding:14px 18px;font:11px 'Press Start 2P',monospace;color:#fff1e8;min-width:340px;text-align:center;image-rendering:pixelated";document.body.appendChild(joinEl)}
 var k=joinGuns[joinGi],cn='',q,h='<div style="color:#ffec27;margin-bottom:10px">PLAYER '+(joinSlot+1)+(joinTake?' TAKING OVER A CPU':' JOINING')+'</div>';
 for(q=0;q<EPAL.length;q++)if(EPAL[q][1]===joinCol)cn=EPAL[q][0];
 h+='<div style="display:flex;align-items:center;justify-content:center;gap:14px;margin:6px 0 10px"><canvas id="joinpv" width="48" height="56" style="width:72px;height:84px;image-rendering:pixelated"></canvas><div style="text-align:left;line-height:1.8;font-size:9px;color:#c2c3c7">YOUR LOOK<br><span style="color:'+joinCol+'">'+(cn||'RANDOM')+'</span><br>RANDOM OUTFIT</div></div>';
 h+='<div style="display:flex;align-items:center;justify-content:center;gap:10px;margin:7px 0;padding:6px 8px;'+(joinRow===0?'background:#29adff;color:#0b0f2b':'')+'"><span style="width:60px;text-align:left">GUN</span><span>&#9664;</span><span style="min-width:150px;display:flex;align-items:center;justify-content:center;gap:8px"><img src="'+mmGunImg(k)+'" style="width:72px;height:30px;background:#0b0f2b"><span>'+WEAPONS[k].n.toUpperCase()+'</span></span><span>&#9654;</span></div>';
 h+='<div style="margin:9px 0 4px;padding:7px;'+(joinRow===1?'background:#00e436;color:#0b0f2b':'border:2px solid #5f574f')+'">JOIN THE FIGHT</div>';
 h+='<div style="margin-top:8px;font-size:8px;color:#83769c;line-height:1.7">D-PAD: CHOOSE &nbsp; '+(joinPs?'\u2715':'A')+': JOIN &nbsp; '+(joinPs?'\u25CB':'B')+': CANCEL</div>';
 joinEl.innerHTML=h;
 try{var pv=joinEl.querySelector('#joinpv');if(pv)dwChar(pv,joinCol,false,joinFit[0],joinFit[1])}catch(e){}}
function joinOpen(g){var sl=joinMissing()[0],tk=null;
 if(sl===undefined){tk=allies.filter(function(a){return !a.hum&&a.id>=1&&a.id<=3&&a!==CTL})[0];if(!tk){toast('Game is full');return}sl=tk.id}
 joinSlot=sl;joinTake=tk;joinPad=g.index;joinRow=0;joinEdge={};joinPs=/playstation|dualshock|dualsense|054c|wireless controller/.test((g.id||'').toLowerCase());
 joinGuns=WORD.filter(function(k){return owned[k]});if(!joinGuns.length)joinGuns=[0];
 joinRoll();
 joinGi=Math.max(0,joinGuns.indexOf(hgun[sl]>=0?hgun[sl]:wi));joinOn=true;joinUi();joinEdge['s'+g.index]=true;sfx('go')}
function joinClose(){joinOn=false;joinPad=-1;joinTake=null;if(joinEl){try{joinEl.remove()}catch(e){}joinEl=null}}
function joinMove(dx,dy){if(!joinOn)return;if(dy)joinRow=(joinRow+dy+2)%2;if(dx&&joinRow===0)joinGi=(joinGi+dx+joinGuns.length)%joinGuns.length;joinUi()}
function joinGo(){if(!joinOn)return;var sl=joinSlot,k=joinGuns[joinGi],col=joinCol,fit=joinFit.slice(),pd=joinPad,tk=joinTake;
 if(!joinAllowed()){joinClose();return}
 if(tk){var ti=allies.indexOf(tk);if(ti<0){joinClose();return}allies.splice(ti,1);if(CTL===tk)CTL=null;corpses=corpses.filter(function(c){return c.o!==tk})}
 else if(allies.some(function(a){return a.id===sl})){joinClose();return}
 for(var q in padMap)if(padMap[q]===sl)delete padMap[q];
 padMap[pd]=sl;hum[sl]=1;hgun[sl]=k;ecl[sl]=col;np=Math.max(np,sl+1);npE=np;
 var hu=[P].concat(allies).filter(function(e){return e&&!e.dead&&!e.out&&!e.gone&&e.hp>0}),an=hu[0],bx=an?an.x:(P.dead?cam.x:P.x),by=an?an.y-4:GY;
 var al=mkCpu(bx+(sl%2?-1:1)*50,sl,by);al.team=1;al.tm=0;al.col=col;al.skn=fit[0];al.bsk=fit[1];al.am=MAG[al.gk];al.dir=1;
 if(stageOn){al.lives=sdc().lives;al.out=0;al.ll=0}
 allies.push(al);
 for(var n=0;n<12;n++)parts.push({x:bx,y:by-10,vx:(Math.random()-.5)*220,vy:-Math.random()*180,l:.45,c:n%2?col:'#fff1e8',w:4,k:0,ns:1});
 buildEh();hudW();ui();sfx('wave');toast('PLAYER '+(sl+1)+' JOINED');joinClose()}
function joinTick(){
 if(!joinAllowed()||paused){if(joinOn)joinClose();return}
 var L=padList(),ed=function(id,on){var w=joinEdge[id];joinEdge[id]=on;return on&&!w};
 if(!joinOn){L.forEach(function(g){if(joinOn||padMap[g.index]!==undefined)return;var pr=!!(g.buttons[9]&&g.buttons[9].pressed);if(ed('s'+g.index,pr))joinOpen(g)});return}
 var g=L.filter(function(q){return q.index===joinPad})[0];if(!g){joinClose();return}
 var B=function(n){var b=g.buttons[n];return !!b&&(b.pressed||b.value>.5)},lx=g.axes[0]||0,ly=g.axes[1]||0;
 if(ed('u',B(12)||ly<-.6))joinMove(0,-1);if(ed('d',B(13)||ly>.6))joinMove(0,1);if(ed('l',B(14)||lx<-.6))joinMove(-1,0);if(ed('r',B(15)||lx>.6))joinMove(1,0);
 if(ed('a',B(0))){joinGo();return}if(ed('b',B(1)))joinClose()}
setInterval(function(){try{joinTick()}catch(e){}},60);


// ======================================================================
// ---- ABILITIES & UTILITIES (offline modes: Endless, Stage, Duel. Off in online matches and the tutorial)
// 1 BLINK   2 BARRIER   3 GRENADE   4 SENTRY   5 NANO PULSE   6 MINE   + double jump
// Keyboard: 1 = your ability, 2 = your utility (whichever you equipped), on-screen tray (tap), or controller: D-PAD UP or L3 = your ability, D-PAD DOWN or R3 = your utility
// ======================================================================
var ABKEY='stixelshot.abilities',ablOn=true;
try{if(localStorage.getItem(ABKEY)==='0')localStorage.removeItem(ABKEY)}catch(e){}
function ablSave(){try{localStorage.setItem(ABKEY,ablOn?'1':'0')}catch(e){}}
var JP_MAX=3;
var ABL_N=['BLINK','SPRINT','GRENADE','SENTRY','NANO PULSE','MINE','OVERDRIVE','SHOCKWAVE','LEAP','AIRSTRIKE','MEDIC STATION','CLUSTER BOMB','BARRIER','SHADOW STEP','GROUND SLAM','ADRENALINE','FIRE BOMB','ATTACK DRONE','GRAVITY WELL','AMMO CRATE','GHOST','BEAR TRAP','JETPACK','RECALL','REVIVE'],
 ABL_D=['Hop forward in the direction you move or face','Run 60% faster for 5 seconds','Frag grenade, lobbed along your aim','Auto-turret for 12 seconds','Heals you and nearby teammates','Proximity mine, up to 3 at once','Fire twice as fast for 6 seconds','Blast around you that damages foes and shoves them away','Launch yourself high into the air','Calls down a line of bombs ahead of you','Healing pad that mends you and teammates standing on it for 10 seconds','Grenade that bursts into smaller bombs','An energy shield that blocks all damage for 3 seconds','Teleport behind the nearest foe','Dive down from mid-air and blast the foes around where you land','Instantly heal 35 HP and run faster for 3 seconds','Bottle that bursts into flames and burns foes in the area for 4 seconds','A drone that follows you and shoots foes for 14 seconds','Drags nearby foes toward a point ahead of you for 3.5 seconds','Refills your ammo and nearby teammates, and heals 12 HP','Turn into a ghost for 5 seconds: you cannot take damage, but you cannot shoot either. Use it again to cancel early','Hidden steel trap, up to 2 at once. A foe who steps on it takes damage and is pinned in place for 2.5 seconds','Always-on jetpack utility: hold jump to fly. Flying burns fuel (3 seconds worth) and it refills when you stop, faster on the ground. Nothing to press','Saves your spot the first time you use it. Use it again to teleport back to that spot. Cooldown starts after you teleport','Instantly bring back the nearest downed teammate, or yourself if you are the one down. One use per match'],
 ABL_MAX=[5,14,7,25,28,6,22,14,6,30,28,12,22,12,15,20,15,32,24,18,25,16,22,15,1],ABL_PADK=['L3','L3','R3','R3','L3','R3','L3','L3','L3','R3','R3','R3','L3','L3','L3','L3','R3','R3','R3','R3','L3','R3','R3','L3','L3'],ABL_KEYS='1234567890-=cvtgyuio';
// group 0 = ABILITIES (blink, barrier, nano pulse), group 1 = UTILITIES (grenade, sentry, mine). You get ONE of each per run: the first one you use is locked in.
var ABL_GRP=[0,0,1,1,0,1,0,0,0,1,1,1,0,0,0,0,1,1,1,1,0,1,1,0,0],ABL_GN=['ABILITY','UTILITY'],ABL_LST=[[0,1,4,6,7,8,12,13,14,15,20,23,24],[2,3,5,9,10,11,16,17,18,19,21,22]],ABL_ORD=[0,1,4,6,7,8,12,13,14,15,20,23,24,2,3,5,9,10,11,16,17,18,19,21,22];
// loadouts chosen before the match: LO[slot]=[ability,utility]. Player 1 picks in the Armory (ABILITIES and UTILITIES tabs), other local players in the lobby. CPUs roll random ones.
var LOKEY='stixelshot.loadout',LO=[];
(function(){for(var i=0;i<8;i++)LO[i]=[0,2];try{var d=JSON.parse(localStorage.getItem(LOKEY)||'null');if(Array.isArray(d))for(var i=0;i<8&&i<d.length;i++)if(Array.isArray(d[i])){var a=+d[i][0],u=+d[i][1];if(ABL_LST[0].indexOf(a)>=0)LO[i][0]=a;if(ABL_LST[1].indexOf(u)>=0)LO[i][1]=u}}catch(e){}})();
function loSave(){if(TUT.rng)return;try{localStorage.setItem(LOKEY,JSON.stringify(LO))}catch(e){}}
// abilities and utilities are unlocked with gold in the Armory (Blink and Grenade are free). Local players share this device's unlocks.
var ABOKEY='stixelshot.abown',ABL_P=[0,3000,0,6000,5000,3500,4500,4000,3000,8000,7000,5500,6500,5500,4800,4000,6000,8500,7500,4500,6000,5000,7000,5000,9000],abOwn=[1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];
(function(){try{var d=JSON.parse(localStorage.getItem(ABOKEY)||'null');if(Array.isArray(d))for(var i=0;i<25;i++)if(d[i])abOwn[i]=1}catch(e){}})();
function abOwnSave(){if(TUT.rng)return;try{localStorage.setItem(ABOKEY,JSON.stringify(abOwn))}catch(e){}}
function loOk(i){var l=LO[i]||LO[0];return[abOwn[l[0]]?l[0]:0,abOwn[l[1]]?l[1]:2]}
function loCyc(i,g){var L=ABL_LST[g],v=L.indexOf(LO[i][g]),j;for(j=0;j<L.length;j++){v=(v+1)%L.length;if(abOwn[L[v]])break}LO[i][g]=L[v];loSave()}
(function(){try{var d=JSON.parse(localStorage.getItem(LDKEY)||'null');if(Array.isArray(d))for(var i=0;i<LDS.length&&i<d.length;i++){var q=d[i];if(q&&typeof q==='object'){var g=+q.g,a=+q.a,u=+q.u;if(isFinite(g)&&g>=-1&&g<WEAPONS.length&&ABL_LST[0].indexOf(a)>=0&&ABL_LST[1].indexOf(u)>=0)LDS[i]={g:g|0,a:a,u:u};if(typeof q.n==='string'&&q.n.trim())LDS[i].n=q.n.trim().slice(0,14)}}}catch(e){}})();
var ABL={S:{},g:[],turs:[],mines:[],traps:[],stas:[],strk:[],fx:[],fires:[],drones:[],wells:[],hT:0}; // S = per-fighter state (cooldowns, picks), keyed by fighter id (0 = player 1)

function ablHow(){var p=!!uiPad;return[
 [p?'L3':'1','BLINK - hop forward in the direction you move or face (5s)'],
 [p?'L3':'1','SPRINT - run 60% faster for 5 seconds (14s)'],
 [p?'R3 / RB':'2','GRENADE - lobbed along your aim, blows on contact or after 1.5s. The blast also launches you (7s)'],
 [p?'R3 / RB':'2','SENTRY - drops an auto-turret on the ground for 12 seconds (25s)'],
 [p?'L3':'1','NANO PULSE - heals you and nearby teammates over 3 seconds (28s)'],
 [p?'R3 / RB':'2','MINE - arms after a moment, then blows when a foe walks over it. Up to 3 (6s)'],
 [p?'L3':'1','OVERDRIVE - your weapon fires twice as fast for 6 seconds (22s)'],
 [p?'L3':'1','SHOCKWAVE - a blast around you that damages foes and shoves them away (14s)'],
 [p?'L3':'1','LEAP - launches you high into the air (6s)'],
 [p?'R3 / RB':'2','AIRSTRIKE - a line of bombs rains down ahead of you after a moment (30s)'],
 [p?'R3 / RB':'2','MEDIC STATION - a healing pad for 10 seconds that mends you and teammates standing on it (28s)'],
 [p?'R3 / RB':'2','CLUSTER BOMB - a grenade that bursts into smaller bombs (12s)'],
 [p?'L3':'1','BARRIER - an energy shield that blocks all damage for 3 seconds (22s)'],
 [p?'L3':'1','SHADOW STEP - teleport behind the nearest foe (12s)'],
 [p?'L3':'1','GROUND SLAM - jump, then dive: the landing blasts foes around you (15s)'],
 [p?'L3':'1','ADRENALINE - instantly heals 35 HP and a 3 second speed boost (20s)'],
 [p?'R3 / RB':'2','FIRE BOMB - a bottle that bursts into flames that burn foes for 4 seconds (15s)'],
 [p?'R3 / RB':'2','ATTACK DRONE - a drone follows you and shoots foes for 14 seconds (32s)'],
 [p?'R3 / RB':'2','GRAVITY WELL - drags nearby foes toward a point ahead of you for 3.5 seconds (24s)'],
 [p?'R3 / RB':'2','AMMO CRATE - refills your ammo and your nearby teammates, and heals 12 HP (18s)'],
 [p?'L3':'1','GHOST - for 5 seconds you turn see-through and cannot be hurt, but you cannot shoot. Press it again to cancel early (25s)'],
 [p?'R3 / RB':'2','BEAR TRAP - a hidden steel trap on the ground, up to 2. A foe who steps on one is bitten and pinned in place for 2.5 seconds (16s)'],
 [p?'R3 / RB':'2','JETPACK (utility) - always on: HOLD JUMP to fly. Flying burns fuel (3 seconds worth) and it refills when you stop, faster on the ground. No button to press'],
 [p?'L3':'1','RECALL - the first press saves your spot, the next press teleports you back to it. The cooldown (15s) starts when you teleport'],
 [p?'L3':'1','REVIVE - instantly brings back the nearest downed teammate, or you if you are the one down. One use per match'],
 ['JUMP TWICE','Double jump: press jump again in mid-air'],
 ['ONE OF EACH','You use ONE ability (Blink, Sprint, Nano Pulse, Overdrive, Shockwave, Leap, Barrier, Shadow Step, Ground Slam, Adrenaline, Ghost, Recall, Revive) and ONE utility (Grenade, Sentry, Mine, Airstrike, Medic Station, Cluster Bomb, Fire Bomb, Attack Drone, Gravity Well, Ammo Crate, Bear Trap, Jetpack) per match. Unlock them with gold and pick them in the Armory (ABILITIES and UTILITIES tabs); the others are greyed out. On keyboard your ability is always the 1 key and your utility is always the 2 key'],
 ['CPUS + LOCAL PLAYERS','CPUs pick a random ability and utility and use them on their own. Local players pick theirs in the lobby and use the same buttons on their own controller'],
 ['OPTIONS','They are off in online matches (the tutorial teaches them)']]}

function ablActive(){return (TUT.on?!!TUT.abl:ablOn)&&run&&!!P}
function ablIsAI(u){return !!u&&!!u.cpu&&!u.hum&&u!==CTL}
function ablKU(){return(ctlOn()&&CTL&&ctlOk(CTL))?CTL:P}
function ablUsers(){return(gmode==='duel'?[P].concat(foes):[P].concat(allies)).filter(function(e){return !!e})}
function ablKey(u){return u===P?0:(u.id|0)}
function ablHumanOf(u){return !!u&&((u===P&&!u.cpu)||(!!u.cpu&&!!u.hum))}
function abNew(u){var n={ad:0,cd:new Array(25).fill(0),pick:[-1,-1],dj:0,air:0,wp:0,ai:0,init:0,bd:0,ga:null};if(u&&ablHumanOf(u)){n.pick=loOk(ablKey(u))}return n}
function ab(u){var k=ablKey(u);return ABL.S[k]||(ABL.S[k]=abNew(u))}
function ablAlive(u){return !!u&&!u.dead&&u.hp>0&&!u.gone&&!u.dh&&!u.rd}
function ablReady(){return ablActive()&&!paused&&!freeze&&!(countT>0)&&!bossIntro&&!(gmode==='duel'&&roundT>0)}
function ablLocked(i,u){var g=ABL_GRP[i],p=ab(u).pick[g];return p>=0&&p!==i}
function ablFoes(u,ff){var L=gmode==='duel'?[P].concat(foes).filter(function(e){return e&&e!==u&&(e.tm!==u.tm||(ff&&duelFF))}):foes;
 return L.filter(function(e){return e&&!e.dead&&e.hp>0&&!e.gone&&!(e.dum&&!e.rng)&&!e.zz&&!e.dh&&!e.rd})}
function ablMsg(u,t){if(ablIsAI(u))return;toast((u===ablKU()?'':'P'+((u.id|0)+1)+': ')+t)}
function ablHurt(u,e,d,bx){if(e.dsh>0||e.abI>0)return;
 d*=upM(u,'ud',1)*(u.dbT>0?2:1);
 e.hp-=armHit(e,d*upA(e));revCancel(e);e.nh=0;splat(e,6,bx||0);shake=Math.max(shake,.1);
 e.lk=u;e.lkT=performance.now();e.lkW=(u===P?wi:u.gk);e.lkH=false;e.hitT=performance.now()}
function ablPuff(px,py,col,n){for(var i=0;i<n;i++)parts.push({x:px+(Math.random()-.5)*14,y:py-Math.random()*10,vx:(Math.random()-.5)*160,vy:-Math.random()*120,l:.3+Math.random()*.2,c:col||'#c2c3c7',w:4,k:0,ns:1})}
function ablAny(){return ABL.g.length||ABL.turs.length||ABL.mines.length||ABL.traps.length||ABL.stas.length||ABL.strk.length||ABL.fx.length||ABL.fires.length||ABL.drones.length||ABL.wells.length||Object.keys(ABL.S).length}
// keep=1 (new duel round): wipe cooldowns and deployables but keep who picked what
function ablClear(keep){var old=ABL.S;ABL.S={};
 if(keep)for(var k in old){var n=abNew();n.pick=old[k].pick;n.init=old[k].init;n.rvU=old[k].rvU;n.cd[24]=old[k].cd[24];ABL.S[k]=n}
 ABL.g=[];ABL.turs=[];ABL.mines=[];ABL.traps=[];ABL.stas=[];ABL.strk=[];ABL.fx=[];ABL.fires=[];ABL.drones=[];ABL.wells=[];ABL.hT=0;
 try{[P].concat(foes,allies).forEach(function(e){if(e){e.abHl=0;e.abI=0;e.ghT=0;e.odT=0;e.spT=0;e.slm=0;e.snT=0;e.jpT=JP_MAX;e.jpX=0;e.jpD=0;e.jpF=0}})}catch(e){}}

// ---- explosions (grenade + mine) by fighter u: damage falls off with distance, foes get knocked back, u gets launched a little (no self damage)
function ablBoom(bx,by,R,dmax,dmin,selfKick,u){var mm=gmode==='duel'?.7:1,i;
 ablFoes(u,1).forEach(function(e){var dx=e.x-bx,dy=(e.y-22)-by,d=Math.sqrt(dx*dx+dy*dy);if(d>=R)return;var f=1-d/R;
  ablHurt(u,e,(dmin+(dmax-dmin)*f)*mm,dx);
  if(!e.boss&&!e.eb&&e.hp>0){e.lt=.22;e.lgv=(dx>=0?1:-1)*(240+260*f);e.vy=-260-160*f}});
 if(selfKick&&ablAlive(u)){var sx=u.x-bx,sy=(u.y-22)-by,sd=Math.sqrt(sx*sx+sy*sy),SR=R*.8;if(sd<SR){var sf=1-sd/SR;u.lt=.2;u.lgv=(sx>=0?1:-1)*220*sf;u.vy=Math.min(u.vy,-380*sf-80)}}
 for(i=0;i<28;i++){var a=Math.random()*6.283,s=80+Math.random()*340;parts.push({x:bx,y:by,vx:Math.cos(a)*s,vy:Math.sin(a)*s-80,l:.35+Math.random()*.35,c:i%3===0?'#fff1e8':i%3===1?'#ffec27':'#ffa300',w:4+Math.floor(Math.random()*2)*2,k:0,ns:1})}
 ABL.fx.push({x:bx,y:by,t:0,d:.38,r:R,c:0});shake=Math.max(shake,.3);sfx('thud')}

// ---- the six abilities. Each takes the fighter using it and returns true when it fired (so a failed use costs no cooldown)
function ablGround(tx,y){for(var i=0;i<plats.length;i++){var p=plats[i];if(tx>p.x-6&&tx<p.x+p.w+6&&p.y>=y-40&&p.y<=y+260)return true}return false}
function ablBlink(u){var a=ab(u),hk=u===ablKU()&&!ablIsAI(u),d=a.bd||(hk?((keys.d?1:0)-(keys.a?1:0)):0)||Math.sign(u.vx||0)||u.dir||1,st,nx=0,ok=false;a.bd=0;
 for(st=240;st>=60;st-=20){var tx=u.x+d*st;if(tx<24||tx>WW-24)continue;if(ablGround(tx,u.y)){nx=tx;ok=true;break}}
 if(!ok){ablMsg(u,'NO LANDING SPOT');if(!ablIsAI(u))sfx('locked');return false}
 for(var i=0;i<10;i++)parts.push({x:u.x+(nx-u.x)*i/9,y:u.y-8-Math.random()*30,vx:(Math.random()-.5)*60,vy:-20-Math.random()*50,l:.35,c:i%2?'#00e5ff':'#fff1e8',w:4,k:0,ns:1});
 ABL.fx.push({x:u.x,y:u.y-22,t:0,d:.3,r:30,c:3});u.x=nx;u.abI=Math.max(u.abI||0,.3);ABL.fx.push({x:nx,y:u.y-22,t:0,d:.3,r:30,c:3});sfx('whoosh');return true}
function ablSprint(u){u.spT=Math.max(u.spT||0,5);ABL.fx.push({x:u.x,y:u.y-22,t:0,d:.3,r:36,c:3});ablPuff(u.x,u.y-2,'#00e5ff',8);sfx('whoosh');ablMsg(u,'SPRINT - 5s');return true}
function ablGrenade(u,kd){var a=ab(u),an=a.ga!==null?a.ga:(u.ang||0),sp=560;a.ga=null;ABL.g.push({o:u,k:kd||0,x:u.x+Math.cos(an)*14,y:u.y-30+Math.sin(an)*14,vx:Math.cos(an)*sp+(u.vx||0)*.4,vy:Math.sin(an)*sp-140,f:kd===1?1.2:1.5,r:0});sfx('whoosh');return true}
function ablSentry(u){if(!u.g){ablMsg(u,'LAND FIRST - THE SENTRY NEEDS THE GROUND');if(!ablIsAI(u))sfx('locked');return false}
 ABL.turs=ABL.turs.filter(function(t){return t.o!==u});
 ABL.turs.push({o:u,cr:craneOnBeam(u.x,u.y),x:u.x,y:u.y,t:12,cd:.35,ang:u.dir>0?0:Math.PI});ablPuff(u.x,u.y-2,'#c2c3c7',8);sfx('cock');return true}
function ablPulse(u){var L=[u];(gmode==='duel'?[P].concat(foes):[P].concat(allies)).forEach(function(e){if(e&&e!==u&&(gmode!=='duel'||e.tm===u.tm)&&!e.dead&&e.hp>0&&!e.gone&&Math.abs(e.x-u.x)<300)L.push(e)});
 L.forEach(function(e){e.abHl=3;e.abHr=16*upM(e,'uh',1)});ABL.fx.push({x:u.x,y:u.y-20,t:0,d:.6,r:100,c:1});sfx('revive');ablMsg(u,'NANO PULSE');return true}
function ablMine(u){if(!u.g){ablMsg(u,'LAND FIRST - MINES NEED THE GROUND');if(!ablIsAI(u))sfx('locked');return false}
 var own=ABL.mines.filter(function(m){return m.o===u});while(own.length>=3){var o0=own.shift();ABL.mines.splice(ABL.mines.indexOf(o0),1)}
 ABL.mines.push({o:u,cr:craneOnBeam(u.x,u.y),x:u.x,y:u.y,arm:.9,t:40});ablPuff(u.x,u.y-2,'#83769c',5);sfx('cock');return true}
function ablOverdrive(u){u.odT=Math.max(u.odT||0,6);ABL.fx.push({x:u.x,y:u.y-22,t:0,d:.45,r:44,c:4});ablPuff(u.x,u.y-4,'#ff004d',8);sfx('revive');ablMsg(u,'OVERDRIVE - FIRING TWICE AS FAST 6s');return true}
function ablShockwave(u){var R=150;ablFoes(u,1).forEach(function(e){var dx=e.x-u.x,dy=e.y-u.y,d=Math.sqrt(dx*dx+dy*dy);if(d>=R)return;var f=1-d/R;
  ablHurt(u,e,(14+16*f)*(gmode==='duel'?.7:1),dx);
  if(!e.boss&&!e.eb&&e.hp>0){e.lt=.3;e.lgv=(dx>=0?1:-1)*(380+220*f);e.vy=-300-120*f}});
 ABL.fx.push({x:u.x,y:u.y-12,t:0,d:.4,r:R,c:5});ABL.fx.push({x:u.x,y:u.y-12,t:.08,d:.4,r:R*.6,c:5});ablPuff(u.x,u.y-2,'#c9b79c',12);shake=Math.max(shake,.25);sfx('thud');return true}
function ablLeap(u){u.vy=-880;u.g=false;ablPuff(u.x,u.y-2,'#fff1e8',8);ABL.fx.push({x:u.x,y:u.y-4,t:0,d:.3,r:34,c:1});sfx('jump');return true}
function ablAirstrike(u){var a=ab(u),d=a.ad||(u.dir>0?1:-1),xs=[],k,px;a.ad=0;
 for(k=0;k<5;k++){px=u.x+d*(110+k*70);if(px<24||px>WW-24)continue;xs.push(Math.round(px))}
 if(!xs.length){ablMsg(u,'NO ROOM FOR AN AIRSTRIKE');if(!ablIsAI(u))sfx('locked');return false}
 ABL.strk.push({o:u,xs:xs,t:.8,k:0,gap:0});ablMsg(u,'AIRSTRIKE INCOMING');sfx('alarm');return true}
function ablMedic(u){if(!u.g){ablMsg(u,'LAND FIRST - THE MEDIC STATION NEEDS THE GROUND');if(!ablIsAI(u))sfx('locked');return false}
 ABL.stas=ABL.stas.filter(function(t){return t.o!==u});
 ABL.stas.push({o:u,cr:craneOnBeam(u.x,u.y),x:u.x,y:u.y,t:10});ablPuff(u.x,u.y-2,'#00e436',8);sfx('cock');return true}
function ablCluster(u){return ablGrenade(u,1)}

// ---- NEW abilities: 12 BARRIER, 13 SHADOW STEP, 14 GROUND SLAM, 15 ADRENALINE   NEW utilities: 16 FIRE BOMB, 17 ATTACK DRONE, 18 GRAVITY WELL, 19 AMMO CRATE
function ablBarrier(u){u.abI=Math.max(u.abI||0,3);ABL.fx.push({x:u.x,y:u.y-22,t:0,d:.4,r:42,c:3});ablPuff(u.x,u.y-20,'#29adff',8);sfx('cock');ablMsg(u,'BARRIER - IMMUNE FOR 3s');return true}
function ablShadow(u){var T=null,bd=1e9;ablFoes(u).forEach(function(e){var d=Math.abs(e.x-u.x)+Math.abs(e.y-u.y)*.5;if(d<bd){bd=d;T=e}});
 if(!T){ablMsg(u,'NO TARGET FOR SHADOW STEP');if(!ablIsAI(u))sfx('locked');return false}
 var s=T.x>=u.x?1:-1,tx=T.x+s*46;if(tx<24||tx>WW-24||!ablGround(tx,T.y)){tx=T.x-s*46;if(tx<24||tx>WW-24||!ablGround(tx,T.y)){ablMsg(u,'NO LANDING SPOT');if(!ablIsAI(u))sfx('locked');return false}}
 var ox=u.x,oy=u.y;for(var i=0;i<10;i++)parts.push({x:ox+(Math.random()-.5)*14,y:oy-6-Math.random()*34,vx:(Math.random()-.5)*80,vy:-20-Math.random()*60,l:.4,c:i%2?'#83769c':'#1d2b53',w:4,k:0,ns:1});
 ABL.fx.push({x:ox,y:oy-22,t:0,d:.3,r:30,c:4});u.x=tx;u.y=T.y;u.vx=0;u.vy=0;u.dir=T.x>tx?1:-1;u.abI=Math.max(u.abI||0,.35);
 ABL.fx.push({x:tx,y:u.y-22,t:0,d:.3,r:30,c:4});for(var j=0;j<10;j++)parts.push({x:tx+(Math.random()-.5)*14,y:u.y-6-Math.random()*34,vx:(Math.random()-.5)*80,vy:-20-Math.random()*60,l:.4,c:j%2?'#ff77a8':'#83769c',w:4,k:0,ns:1});
 sfx('whoosh');return true}
function ablSlam(u){if(u.g){ablMsg(u,'JUMP FIRST - GROUND SLAM NEEDS AIR');if(!ablIsAI(u))sfx('locked');return false}
 u.slm=1.8;u.vy=Math.max(u.vy,1400);ablPuff(u.x,u.y-20,'#fff1e8',6);sfx('whoosh');return true}
function ablSlamBlast(u){var R=140;ablFoes(u,1).forEach(function(e){var dx=e.x-u.x,dy=e.y-u.y,d=Math.sqrt(dx*dx+dy*dy);if(d>=R)return;var f=1-d/R;
  ablHurt(u,e,(18+26*f)*(gmode==='duel'?.7:1),dx);
  if(!e.boss&&!e.eb&&e.hp>0){e.lt=.3;e.lgv=(dx>=0?1:-1)*(300+240*f);e.vy=-380-160*f}});
 ABL.fx.push({x:u.x,y:u.y-6,t:0,d:.45,r:R,c:5});ABL.fx.push({x:u.x,y:u.y-6,t:.1,d:.4,r:R*.55,c:5});ablPuff(u.x,u.y-2,'#c9b79c',14);shake=Math.max(shake,.45);sfx('thud')}
function ablGhost(u){u.ghT=Math.max(u.ghT||0,5);u.abI=Math.max(u.abI||0,5);ABL.fx.push({x:u.x,y:u.y-22,t:0,d:.4,r:40,c:4});ablPuff(u.x,u.y-20,'#c2c3c7',10);sfx('whoosh');ablMsg(u,'GHOST - 5s: NO DAMAGE, NO SHOOTING');return true}
function ablAdren(u){var cap=u.mx||100;u.hp=Math.min(cap,u.hp+35);u.spT=Math.max(u.spT||0,3);ABL.fx.push({x:u.x,y:u.y-22,t:0,d:.45,r:34,c:1});ablPuff(u.x,u.y-8,'#00e436',8);sfx('revive');ablMsg(u,'ADRENALINE +35 HP');if(u===P)ui();return true}
function ablFireBomb(u){return ablGrenade(u,4)}
function ablFireSpawn(g){ABL.fires.push({o:g.o,x:g.x,y:g.y,t:4.5,tk:0,w:50});ABL.fx.push({x:g.x,y:g.y-6,t:0,d:.3,r:50,c:0});ablPuff(g.x,g.y-4,'#ffa300',10);sfx('thud')}
function ablDrone(u){ABL.drones=ABL.drones.filter(function(D){return D.o!==u});ABL.drones.push({o:u,x:u.x,y:u.y-70,t:14,cd:.4,ang:0,ph:Math.random()*6});ablPuff(u.x,u.y-60,'#c2c3c7',8);sfx('cock');return true}
function ablWell(u){var a=ab(u),d=a.wd||(u.dir>0?1:-1),px=(a.wx!=null?a.wx:u.x+d*150);a.wd=0;a.wx=null;px=Math.max(24,Math.min(WW-24,px));
 ABL.wells=ABL.wells.filter(function(W){return W.o!==u});ABL.wells.push({o:u,x:px,y:u.y-26,t:3.5,tk:.3,R:190});ABL.fx.push({x:px,y:u.y-26,t:0,d:.4,r:60,c:4});sfx('alarm');return true}
function ablAmmo(u){var L=[u];(gmode==='duel'?[P].concat(foes):[P].concat(allies)).forEach(function(e){if(e&&e!==u&&(gmode!=='duel'||e.tm===u.tm)&&!e.dead&&e.hp>0&&!e.gone&&Math.abs(e.x-u.x)<300)L.push(e)});
 L.forEach(function(e){if(e===P){ammo[wi]=MAG[wi];reloading=0;ui()}else if(typeof e.am==='number'&&e.gk!=null){e.am=MAG[e.gk];e.rel=0}
  var cap=e.mx||100;if(e.hp<cap)e.hp=Math.min(cap,e.hp+12)});
 ABL.fx.push({x:u.x,y:u.y-20,t:0,d:.5,r:90,c:1});ablPuff(u.x,u.y-10,'#ffec27',8);sfx('revive');ablMsg(u,'AMMO REFILLED');if(u===P)ui();return true}
function ablBear(u){if(!u.g){ablMsg(u,'LAND FIRST - THE BEAR TRAP NEEDS THE GROUND');if(!ablIsAI(u))sfx('locked');return false}
 var own=ABL.traps.filter(function(m){return m.o===u});while(own.length>=2){var o0=own.shift();ABL.traps.splice(ABL.traps.indexOf(o0),1)}
 ABL.traps.push({o:u,cr:craneOnBeam(u.x,u.y),x:u.x,y:u.y,arm:.8,t:45,cl:0,v:null});ablPuff(u.x,u.y-2,'#c2c3c7',6);sfx('cock');return true}
function ablHasJet(u){return !!u&&ablActive()&&ab(u).pick[1]===22}
function ablJetFuel(u){if(!(u.jpT>=0))u.jpT=JP_MAX;return u.jpT}
// the jetpack is a PASSIVE utility: if it is your utility you always wear it. Pressing the utility button just reminds you how it works.
function ablJet(u){if(!ablIsAI(u)){var n=performance.now();if(n-(u.jpM||0)>2500){u.jpM=n;ablMsg(u,'JETPACK IS ALWAYS ON - HOLD JUMP TO FLY')}}return false}
function ablJetPush(u,dt){if(!ablHasJet(u)||u.dead||u.hp<=0||u.gone||u.suck||u.dsh>0||u.snT>0)return false;var f=ablJetFuel(u);if(u.jpX||f<=0)return false;var now=performance.now();
 if(now-(u.jpF||0)>1500&&f>=JP_MAX-.05&&!ablIsAI(u)&&u===ablKU())dailyAdd('abl',1);
 var top=1e9;plats.forEach(function(p){if(p.y<top)top=p.y});
 u.jpT=Math.max(0,f-dt);u.jpF=now;u.jpD=.6;
 if(u.y>top-200){u.g=false;u.vy=Math.max(-420,u.vy-3800*dt)}else if(u.vy<0)u.vy*=Math.max(0,1-6*dt);
 if(Math.random()<dt*70)parts.push({x:u.x-(u.dir>0?1:-1)*9+(Math.random()-.5)*6,y:u.y-16,vx:(Math.random()-.5)*90,vy:160+Math.random()*180,l:.3+Math.random()*.15,c:['#ff6a00','#ffa300','#ffec27','#c2c3c7'][Math.floor(Math.random()*4)],w:4,k:0,ns:1});
 if(u.jpT<=0){u.jpX=1;ablMsg(u,'OUT OF FUEL')}
 return true}
// every frame for anyone wearing a jetpack: CPUs fly toward foes above them, and the tank refills while you are not thrusting
function ablJetTick(e,dt){
 if(!ablAlive(e)){e.jpT=JP_MAX;e.jpX=0;e.jpD=0;return}
 if(ablIsAI(e)){var jT=null,jd=1e9;ablFoes(e).forEach(function(q){var dd=Math.abs(q.x-e.x)+Math.abs(q.y-e.y)*.5;if(dd<jd){jd=dd;jT=q}});if(jT&&jT.y<e.y-30)ablJetPush(e,dt)}
 var f=ablJetFuel(e),th=performance.now()-(e.jpF||0)<140;
 if(th)e.jpD=.6;
 else{if(e.jpD>0)e.jpD-=dt;if(f<JP_MAX){if(e.g)e.jpT=Math.min(JP_MAX,f+dt*1.8);else if(!(e.jpD>0))e.jpT=Math.min(JP_MAX,f+dt*.7)}}
 if(e.jpX&&e.jpT>=.6)e.jpX=0}
function ablJetDraw(e,t){var d=e.dir>0?-1:1,bx=e.x+d*9,by=e.y-38;
 x.fillStyle='#000';x.fillRect(bx-5,by-1,10,20);x.fillStyle='#c2c3c7';x.fillRect(bx-4,by,8,16);x.fillStyle='#5f574f';x.fillRect(bx-4,by+7,8,2);x.fillStyle='#ff004d';x.fillRect(bx-4,by-2,8,3);
 if(t-(e.jpF||0)<140){var fl=6+Math.floor(Math.random()*8);x.fillStyle='#ff6a00';x.fillRect(bx-4,by+16,8,fl);x.fillStyle='#ffec27';x.fillRect(bx-2,by+16,4,Math.max(2,fl-4))}
 var fu=ablJetFuel(e);if(fu<JP_MAX-.01||t-(e.jpF||0)<400){x.fillStyle='#000';x.fillRect(e.x-13,e.y-69,26,5);x.fillStyle='#5f574f';x.fillRect(e.x-12,e.y-68,24,3);x.fillStyle=e.jpX?'#ff004d':'#ffa300';x.fillRect(e.x-12,e.y-68,Math.round(24*fu/JP_MAX),3)}}
// RECALL: first use saves your spot, second use teleports you back to it (cooldown starts on the teleport)
function ablRecall(u){var a=ab(u),ai=ablIsAI(u),i,ox,oy,tx,ty;
 if(!a.rc){if(u.suck||u.dsh>0){ablMsg(u,'CANNOT SAVE A SPOT RIGHT NOW');if(!ai)sfx('locked');return false}
  a.rc={x:u.x,y:u.y,cr:craneOnBeam(u.x,u.y)};a.rcS=1;ABL.fx.push({x:u.x,y:u.y-22,t:0,d:.4,r:34,c:3});ablPuff(u.x,u.y-4,'#29adff',10);sfx('cock');ablMsg(u,'SPOT SAVED - USE RECALL AGAIN TO RETURN');return true}
 if(u.suck){ablMsg(u,'CANNOT RECALL RIGHT NOW');if(!ai)sfx('locked');return false}
 ox=u.x;oy=u.y;tx=Math.max(24,Math.min(WW-24,a.rc.x));ty=a.rc.y;a.rc=null;a.rcS=0;
 for(i=0;i<10;i++)parts.push({x:ox+(Math.random()-.5)*14,y:oy-6-Math.random()*34,vx:(Math.random()-.5)*80,vy:-20-Math.random()*60,l:.4,c:i%2?'#29adff':'#fff1e8',w:4,k:0,ns:1});
 ABL.fx.push({x:ox,y:oy-22,t:0,d:.3,r:30,c:3});u.x=tx;u.y=ty;u.vx=0;u.vy=0;u.abI=Math.max(u.abI||0,.3);
 ABL.fx.push({x:tx,y:ty-22,t:0,d:.3,r:30,c:3});for(i=0;i<10;i++)parts.push({x:tx+(Math.random()-.5)*14,y:ty-6-Math.random()*34,vx:(Math.random()-.5)*80,vy:-20-Math.random()*60,l:.4,c:i%2?'#29adff':'#fff1e8',w:4,k:0,ns:1});
 sfx('whoosh');ablMsg(u,'RECALLED');return true}

// REVIVE: once per match. Alive = instantly stand up the nearest downed teammate. Downed yourself = instantly stand yourself back up.
function ablRevive(u){var a=ab(u),ai=ablIsAI(u),T=null,bd=1e9,i;
 if(a.rvU){ablMsg(u,'REVIVE ALREADY USED THIS MATCH');if(!ai)sfx('locked');return false}
 if(!revOn()){ablMsg(u,'REVIVING IS OFF IN THIS MODE');if(!ai)sfx('locked');return false}
 if(u.dead){if(u.gone){ablMsg(u,'TOO LATE TO REVIVE');if(!ai)sfx('locked');return false}
  a.rvU=1;u.rvBy=null;if(killE===u)killE=null;SRSELF=u;try{reviveDo(u)}finally{SRSELF=null}ablMsg(u,'SELF REVIVE USED');return true}
 mates(u).forEach(function(m){if(m&&m.dead&&!m.gone){var d=Math.abs(m.x-u.x)+Math.abs(m.y-u.y)*.5;if(d<bd){bd=d;T=m}}});
 if(!T){ablMsg(u,'NO DOWNED TEAMMATE TO REVIVE');if(!ai)sfx('locked');return false}
 a.rvU=1;T.rvBy=u;if(killE===T)killE=null;reviveDo(T);ABL.fx.push({x:T.x,y:T.y-22,t:0,d:.4,r:40,c:3});ablMsg(u,'TEAMMATE REVIVED');return true}
var ABL_FN=[ablBlink,ablSprint,function(u){return ablGrenade(u,0)},ablSentry,ablPulse,ablMine,ablOverdrive,ablShockwave,ablLeap,ablAirstrike,ablMedic,ablCluster,ablBarrier,ablShadow,ablSlam,ablAdren,ablFireBomb,ablDrone,ablWell,ablAmmo,ablGhost,ablBear,ablJet,ablRecall,ablRevive];
// i = which one (0-5), u = who (defaults to whoever the keyboard / P1 controller is driving). One ability + one utility each: the first of each group they use is locked in.
function ablUse(i,u){u=u||ablKU();if(!u||ablIsAI(u)||!ablReady()||!(ablAlive(u)||(i===24&&u.dead&&!u.gone)))return false;return ablTry(i,u)}
function ablTry(i,u){var a=ab(u),g=ABL_GRP[i],hu=!ablIsAI(u);
 if(ablLocked(i,u)){ablMsg(u,'LOCKED - YOU PICKED '+ABL_N[a.pick[g]]+' AS YOUR '+ABL_GN[g]);if(hu)sfx('locked');return false}
 if(i===20&&u.ghT>0){u.ghT=0;u.abI=0;ABL.fx.push({x:u.x,y:u.y-22,t:0,d:.3,r:34,c:4});ablPuff(u.x,u.y-20,'#c2c3c7',8);sfx('whoosh');ablMsg(u,'GHOST CANCELLED');ablTrayUi();return true}
  if(a.cd[i]>0){if(hu)sfx('dry');return false}
 if(ABL_FN[i](u)){if(u===ablKU()&&hu)dailyAdd('abl',1);a.pick[g]=i;a.cd[i]=(i===23&&a.rcS)?.6:ABL_MAX[i];if(i===23)a.rcS=0;ablTrayUi();return true}return false}

// ---- double jump: press jump again in mid-air (players only, not CPUs)
function ablDJ(u,w,dt){if(!ablActive()||!ablReady()||!ablAlive(u))return;var a=ab(u);if(u.g){a.dj=0;a.air=0}else a.air+=dt;
 if(ablHasJet(u)){if(w)ablJetPush(u,dt);a.wp=w?1:0;return}
 if(w&&!a.wp&&!u.g&&!a.dj&&a.air>.07&&!u.mc&&!u.pc&&!(u.dsh>0)&&!wjSide(u)){u.vy=-560;a.dj=1;ablPuff(u.x,u.y-2,'#fff1e8',6);sfx('jump')}
 a.wp=w?1:0}

// ---- CPU brain: called right after cpuAI for every AI fighter. Each CPU gets a random ability + utility and uses them when it makes sense
function ablAI(u,dt){if(TUT.on||!ablReady()||!ablAlive(u)||u.dsh>0)return;var a=ab(u);a.ai-=dt;if(a.ai>0)return;a.ai=.2+Math.random()*.15;
 if(!a.init){a.init=1;if(DWV.active&&DWV.fm&&!hum[1]&&u.id===1&&DWV.mate){a.pick=DWV.mate.slice()}else{if(a.pick[0]<0)a.pick[0]=ABL_LST[0][Math.floor(Math.random()*ABL_LST[0].length)];if(a.pick[1]<0)a.pick[1]=ABL_LST[1][Math.floor(Math.random()*ABL_LST[1].length)];if(DWV.active&&DWV.fm&&!hum[1]&&u.id===1)DWV.mate=a.pick.slice()}}
 var T=null,bd=1e9;ablFoes(u).forEach(function(e){var d=Math.abs(e.x-u.x)+Math.abs(e.y-u.y)*.5;if(d<bd){bd=d;T=e}});
 var near=T?Math.abs(T.x-u.x):9999,dy=T?T.y-u.y:0,hp=u.hp/(u.mx||100),hurt=underFire(u),A=a.pick[0],X=a.pick[1];
 var rdy=function(i){return a.cd[i]<=0&&!ablLocked(i,u)};
 if(A===1&&rdy(1)&&T&&((hurt&&hp<.6)||near>260)&&Math.random()<.5)ablTry(1,u);
 else if(A===4&&rdy(4)&&hp<.65&&(!hurt||hp<.4))ablTry(4,u);
 else if(A===0&&rdy(0)&&hurt&&T&&near<260&&hp<.7){a.bd=T.x>u.x?-1:1;ablTry(0,u)}
 else if(A===6&&rdy(6)&&T&&near<420&&Math.random()<.45)ablTry(6,u);
 else if(A===7&&rdy(7)&&T&&near<135&&Math.abs(dy)<110)ablTry(7,u);
 else if(A===8&&rdy(8)&&u.g&&((T&&dy<-110&&near<380&&Math.random()<.5)||(hurt&&hp<.45&&Math.random()<.4)))ablTry(8,u);
 else if(A===12&&rdy(12)&&hurt&&hp<.55&&Math.random()<.6)ablTry(12,u);
 else if(A===13&&rdy(13)&&T&&near>200&&near<650&&Math.random()<.35)ablTry(13,u);
 else if(A===14&&rdy(14)&&!u.g&&T&&near<150&&dy>10&&Math.random()<.7)ablTry(14,u);
 else if(A===15&&rdy(15)&&hp<.5)ablTry(15,u);
 else if(A===20&&rdy(20)&&hurt&&hp<.5&&Math.random()<.5)ablTry(20,u);
 else if(A===24&&rdy(24)&&!a.rvU&&mates(u).some(function(m){return m&&m.dead&&!m.gone}))ablTry(24,u);
 else if(A===23&&rdy(23)&&((!a.rc&&u.g&&hp>.8&&!hurt&&Math.random()<.25)||(a.rc&&hurt&&hp<.35&&Math.random()<.6)))ablTry(23,u);
 
 if(!T)return;
 if((X===2||X===11||X===16)&&rdy(X)&&near>110&&near<430&&Math.abs(dy)<170&&Math.random()<.5){var s=T.x>u.x?1:-1;
  a.ga=s>0?Math.atan2((T.y-30)-(u.y-30),T.x-u.x)-.2:Math.atan2((T.y-30)-(u.y-30),T.x-u.x)+.2;ablTry(X,u);a.ga=null}
 else if(X===3&&rdy(3)&&u.g&&near<480&&Math.abs(dy)<200)ablTry(3,u);
 else if(X===5&&rdy(5)&&u.g&&near>120&&near<420&&Math.random()<.35)ablTry(5,u);
 else if(X===9&&rdy(9)&&near>140&&near<520&&Math.abs(dy)<220&&Math.random()<.4){a.ad=T.x>u.x?1:-1;ablTry(9,u)}
 else if(X===10&&rdy(10)&&u.g&&hp<.6&&(!hurt||hp<.35))ablTry(10,u);
 else if(X===17&&rdy(17)&&near<520&&Math.random()<.4)ablTry(17,u);
 else if(X===18&&rdy(18)&&near>90&&near<420&&Math.abs(dy)<150&&Math.random()<.4){a.wd=T.x>u.x?1:-1;a.wx=T.x;ablTry(18,u)}
 else if(X===19&&rdy(19)&&u.gk!=null&&MAG[u.gk]<9999&&typeof u.am==='number'&&u.am<MAG[u.gk]*.3)ablTry(19,u);
 else if(X===21&&rdy(21)&&u.g&&near>90&&near<380&&Math.abs(dy)<120&&Math.random()<.35)ablTry(21,u)}

// ---- per-frame update (called from the main loop just before deaths are checked, so blast kills count the same frame)
function ablTick(dt){try{vacTick(dt)}catch(e){}
 if(!ablActive()){if(ablAny())ablClear();return}
 if(freeze||countT>0)return;
 ablUsers().forEach(function(u){var a=ab(u),j;for(j=0;j<25;j++)if(a.cd[j]>0&&!(j===24&&a.rvU))a.cd[j]=Math.max(0,a.cd[j]-dt)});
 [P].concat(foes,allies).forEach(function(e){if(e&&e.abI>0){if(!ablAlive(e))e.abI=0;else e.abI-=dt}if(e&&e.ghT>0){if(!ablAlive(e))e.ghT=0;else e.ghT-=dt}if(e&&ablHasJet(e))ablJetTick(e,dt);if(e&&e.odT>0){if(!ablAlive(e))e.odT=0;else e.odT-=dt}if(e&&e.snT>0){if(!ablAlive(e))e.snT=0;else e.snT-=dt}if(e&&e.spT>0){if(!ablAlive(e))e.spT=0;else{e.spT-=dt;if(Math.random()<dt*30)ablPuff(e.x,e.y-2,'#00e5ff',1)}}});
 if(!P.cpu)ablDJ(P,keys.w?1:0,dt);
 if(NET.on&&NET.role==='host'){
  ablUsers().forEach(function(u){
   if(u===P||!u.net)return;
   var hi=humanIn(u);
   ablDJ(u,hi.jump,dt);
   var ng=NET.G[u.id];
   if(ng&&ng.inp){
    if(ng.inp.ab1&&!ng._ab1)ablUse(ab(u).pick[0]>=0?ab(u).pick[0]:ABL_LST[0][0],u);
    if(ng.inp.ab2&&!ng._ab2)ablUse(ab(u).pick[1]>=0?ab(u).pick[1]:ABL_LST[1][0],u);
    ng._ab1=!!ng.inp.ab1;ng._ab2=!!ng.inp.ab2;
   }
  });
 }
 // heal pulse
 [P].concat(foes,allies).forEach(function(e){if(!e||!(e.abHl>0))return;e.abHl-=dt;if(e.dead||e.hp<=0||e.gone){e.abHl=0;return}
  var cap=e.mx||100;if(e.hp<cap){e.hp=Math.min(cap,e.hp+(e.abHr||16)*dt);if(e===P){ABL.hT+=dt;if(ABL.hT>.1){ABL.hT=0;ui()}}}
  if(Math.random()<dt*14)parts.push({x:e.x+(Math.random()-.5)*16,y:e.y-4-Math.random()*30,vx:0,vy:-60-Math.random()*40,l:.5,c:'#00e436',w:4,k:0,ns:1})});
 // grenades
 ABL.g=ABL.g.filter(function(g){g.f-=dt;g.r+=dt*8;g.vy+=1000*dt;var oy=g.y;g.x+=g.vx*dt;g.y+=g.vy*dt;
  if(g.x<8){g.x=8;g.vx=Math.abs(g.vx)*.5}else if(g.x>WW-8){g.x=WW-8;g.vx=-Math.abs(g.vx)*.5}
  if(g.vy>0)for(var k=0;k<plats.length;k++){var p=plats[k];if(g.x>=p.x-4&&g.x<=p.x+p.w+4&&oy<=p.y&&g.y>=p.y){if(g.k===2||g.k===4){g.f=0;g.y=p.y;break}g.y=p.y;g.vy=-g.vy*.4;g.vx*=.6;if(Math.abs(g.vy)<90)g.vy=0;break}}
  if(g.y>H+260)return false;
  var hit=false;ablFoes(g.o,1).forEach(function(e){if(Math.abs(e.x-g.x)<16&&g.y>e.y-46&&g.y<e.y+4)hit=true});
  if(hit||g.f<=0){if(g.k===2)ablBoom(g.x,g.y-4,95,60,24,false,g.o);else if(g.k===4)ablFireSpawn(g);else if(g.k===3)ablBoom(g.x,g.y-4,70,34,14,false,g.o);
   else if(g.k===1){ablBoom(g.x,g.y-4,105,55,22,true,g.o);for(var bq=0;bq<4;bq++){var ba=-2.6+bq*.55+(Math.random()-.5)*.2,bs=250+Math.random()*100;ABL.g.push({o:g.o,k:3,x:g.x,y:g.y-8,vx:Math.cos(ba)*bs,vy:Math.sin(ba)*bs,f:.5+Math.random()*.25,r:0})}}
   else ablBoom(g.x,g.y-4,125,70,28,true,g.o);return false}return true});
 // airstrike runs: after a short delay a bomb falls every beat
 ABL.strk=ABL.strk.filter(function(S){S.t-=dt;if(S.t>0)return true;S.gap-=dt;if(S.gap<=0&&S.k<S.xs.length){ABL.g.push({o:S.o,k:2,x:S.xs[S.k],y:GY-720,vx:0,vy:260,f:6,r:0});S.k++;S.gap=.16}return S.k<S.xs.length});
 // medic stations: heal teammates standing on the pad
 ABL.stas=ABL.stas.filter(function(T){T.t-=dt;var u=T.o;
  (gmode==='duel'?[P].concat(foes):[P].concat(allies)).forEach(function(e){if(!e||e.dead||e.hp<=0||e.gone)return;if(gmode==='duel'&&e.tm!==u.tm)return;
   if(Math.abs(e.x-T.x)<32&&e.y>T.y-70&&e.y<T.y+20){var cap=e.mx||100;if(e.hp<cap){e.hp=Math.min(cap,e.hp+10*upM(e,'uh',1)*dt);if(e===P){ABL.hT+=dt;if(ABL.hT>.1){ABL.hT=0;ui()}}
    if(Math.random()<dt*12)parts.push({x:e.x+(Math.random()-.5)*16,y:e.y-4-Math.random()*30,vx:0,vy:-60-Math.random()*40,l:.5,c:'#00e436',w:4,k:0,ns:1})}}});
  if(T.t<=0){ablPuff(T.x,T.y-10,'#00e436',8);return false}return true});
 // ground slam: dive until we touch down, then blast
 [P].concat(foes,allies).forEach(function(e){if(!e||!(e.slm>0))return;if(!ablAlive(e)){e.slm=0;return}e.slm-=dt;if(!e.g)e.vy=Math.max(e.vy,1400);else{e.slm=0;ablSlamBlast(e)}});
 // fire patches burn foes standing in them
 ABL.fires=ABL.fires.filter(function(F){F.t-=dt;F.tk-=dt;
  if(F.tk<=0){F.tk=.3;ablFoes(F.o,1).forEach(function(e){if(Math.abs(e.x-F.x)<F.w&&e.y>F.y-60&&e.y<F.y+24)ablHurt(F.o,e,gmode==='duel'?3.6:5,0)})}
  if(Math.random()<dt*30)parts.push({x:F.x+(Math.random()-.5)*F.w*1.6,y:F.y-2,vx:0,vy:-60-Math.random()*60,l:.4,c:['#ff004d','#ffa300','#ffec27'][Math.floor(Math.random()*3)],w:4,k:0,ns:1});
  return F.t>0});
 // gravity wells drag foes in
 ABL.wells=ABL.wells.filter(function(W){W.t-=dt;W.tk-=dt;var dm=false;if(W.tk<=0){W.tk=.5;dm=true}
  ablFoes(W.o,1).forEach(function(e){var dx=W.x-e.x,dy=W.y-(e.y-22);if(Math.abs(dx)<W.R&&Math.abs(dy)<150&&!e.boss&&!e.eb){var f=1-Math.abs(dx)/W.R;e.lt=Math.max(e.lt||0,.1);e.lgv=Math.abs(dx)<10?0:(dx>=0?1:-1)*(90+200*f);if(dm)ablHurt(W.o,e,gmode==='duel'?2:3,dx)}});
  if(Math.random()<dt*40){var a2=Math.random()*6.283,r2=W.R*(.5+Math.random()*.5);parts.push({x:W.x+Math.cos(a2)*r2,y:W.y+Math.sin(a2)*r2*.6,vx:-Math.cos(a2)*r2*2.2,vy:-Math.sin(a2)*r2*1.3,l:.45,c:'#ff77a8',w:4,k:0,ns:1})}
  if(W.t<=0){ablPuff(W.x,W.y,'#83769c',10);return false}return true});
 // attack drones hover by their owner and shoot the nearest foe
 ABL.drones=ABL.drones.filter(function(D){var u=D.o;D.t-=dt;D.cd-=dt;D.ph+=dt*4;if(!ablAlive(u)||D.t<=0){ablPuff(D.x,D.y,'#c2c3c7',10);return false}
  var tx=u.x-(u.dir>0?1:-1)*36,ty=u.y-88;D.x+=(tx-D.x)*Math.min(1,dt*6);D.y+=(ty-D.y)*Math.min(1,dt*6);
  var best=null,bd=1e9;ablFoes(u).forEach(function(e){var dx=e.x-D.x,dy=(e.y-22)-D.y,d=Math.sqrt(dx*dx+dy*dy);if(d<460&&d<bd){bd=d;best=e}});
  if(best){var a=Math.atan2((best.y-22)-D.y,best.x-D.x);D.ang=a;
   if(D.cd<=0){D.cd=.28;var aa=a+(Math.random()-.5)*.1,dm=gmode==='duel'?11:7;
    bul.push({x:D.x+Math.cos(aa)*16,y:D.y+5+Math.sin(aa)*16,vx:Math.cos(aa)*820,vy:Math.sin(aa)*820,team:u.team,o:u,dmg:dm,life:.8,pierce:0,hit:[],ls:0,fm:0,b3:0,ac:0,gr:0,sn:0,sp5:0,l0:.8});sfx(3)}}
  return true});
 // sentries (one per fighter)
 ABL.turs=ABL.turs.filter(function(T){var u=T.o;T.t-=dt;T.cd-=dt;
  var best=null,bd=1e9;ablFoes(u).forEach(function(e){var dx=e.x-T.x,dy=(e.y-22)-(T.y-20),d=Math.sqrt(dx*dx+dy*dy);if(d<520&&Math.abs(dy)<260&&d<bd){bd=d;best=e}});
  if(best){var a=Math.atan2((best.y-22)-(T.y-20),best.x-T.x);T.ang=a;
   if(T.cd<=0){T.cd=.26;var aa=a+(Math.random()-.5)*.08,dm=gmode==='duel'?20:12;
    bul.push({x:T.x+Math.cos(aa)*20,y:T.y-20+Math.sin(aa)*20,vx:Math.cos(aa)*820,vy:Math.sin(aa)*820,team:u.team,o:u,dmg:dm,life:.8,pierce:0,hit:[],ls:0,fm:0,b3:0,ac:0,gr:0,sn:0,sp5:0,l0:.8});sfx(3)}}
  if(T.t<=0){ablPuff(T.x,T.y-10,'#c2c3c7',10);return false}return true});
 // bear traps (up to 2 each): arm, then snap shut on the first foe who steps on one - bite + pinned in place
 ABL.traps=ABL.traps.filter(function(m){
  if(m.cl>0){m.cl-=dt;var v=m.v;if(v&&v.snT>0&&ablAlive(v))v.x+=(m.x-v.x)*Math.min(1,dt*8);return m.cl>0}
  m.t-=dt;if(m.arm>0)m.arm-=dt;if(m.t<=0)return false;
  if(m.arm<=0){var hit=null;ablFoes(m.o,1).forEach(function(e){if(!hit&&!(e.dsh>0)&&!(e.abI>0)&&Math.abs(e.x-m.x)<20&&e.y>m.y-10&&e.y<m.y+16)hit=e});
   if(hit){var sn=gmode==='duel'?2:2.5;ablHurt(m.o,hit,gmode==='duel'?17:24,0);
    if(!hit.boss&&!hit.eb&&hit.hp>0){hit.snT=Math.max(hit.snT||0,sn);hit.vx=0;hit.lt=0;hit.dsh=0;m.cl=sn;m.v=hit;if(ablHumanOf(hit))ablMsg(hit,'CAUGHT IN A BEAR TRAP - STUCK '+sn+'s')}else{m.cl=.8;m.v=null}
    ablPuff(m.x,m.y-6,'#ff004d',8);ablPuff(m.x,m.y-6,'#c2c3c7',6);ABL.fx.push({x:m.x,y:m.y-6,t:0,d:.25,r:34,c:4});shake=Math.max(shake,.2);sfx('thud')}}
  return true});
 // mines (up to 3 each)
 ABL.mines=ABL.mines.filter(function(m){m.t-=dt;if(m.arm>0)m.arm-=dt;if(m.t<=0)return false;
  if(m.arm<=0){var trig=false;ablFoes(m.o,1).forEach(function(e){if(Math.abs(e.x-m.x)<36&&e.y>m.y-48&&e.y<m.y+16)trig=true});
   if(trig){ablBoom(m.x,m.y-6,105,80,34,true,m.o);return false}}return true});
 ABL.fx.forEach(function(f){f.t+=dt});ABL.fx=ABL.fx.filter(function(f){return f.t<f.d})}

// ---- world drawing (called inside the camera transform, after fighters and bullets)
function ablDraw(){if(!ablActive())return;
 var AL=[P].concat(foes,allies);
 if(!(ABL.g.length||ABL.turs.length||ABL.mines.length||ABL.traps.length||ABL.stas.length||ABL.fx.length||Object.keys(ABL.S).some(function(k){return ABL.S[k].rc})||AL.some(function(e){return e&&(e.abI>0||e.abHl>0||e.odT>0||e.spT>0||e.slm>0||ablHasJet(e))})||ABL.fires.length||ABL.drones.length||ABL.wells.length))return;
 var t=performance.now();x.save();x.lineCap='butt';
 AL.forEach(function(e){if(e&&ablHasJet(e)&&!e.dead&&e.hp>0&&!e.gone)ablJetDraw(e,t)});
 AL.forEach(function(e){if(!e||ablIsAI(e)||!ABL.S[ablKey(e)])return;var r=ABL.S[ablKey(e)].rc;if(!r)return;var pu=.5+.5*Math.sin(t/220);
  x.globalAlpha=.25+.2*pu;x.fillStyle='#29adff';x.fillRect(r.x-2,r.y-60,4,60);x.globalAlpha=.5+.3*pu;x.fillStyle='#29adff';x.fillRect(r.x-14,r.y-3,28,3);x.fillRect(r.x-9,r.y-6,18,3);
  x.globalAlpha=1;x.fillStyle='#000';x.fillRect(r.x-1,r.y-34,3,34);x.fillStyle='#fff1e8';x.fillRect(r.x,r.y-33,1,32);x.fillStyle='#000';x.fillRect(r.x+1,r.y-35,13,10);x.fillStyle=e.col||'#29adff';x.fillRect(r.x+2,r.y-34,11,8);x.fillStyle='#fff1e8';x.fillRect(r.x+5,r.y-32,5,2)});
 ABL.traps.forEach(function(m){var cl=m.cl>0,tt=performance.now();x.fillStyle='#000';x.fillRect(m.x-13,m.y-5,26,5);x.fillStyle='#5f574f';x.fillRect(m.x-12,m.y-4,24,3);x.fillStyle='#83769c';x.fillRect(m.x+12,m.y-3,8,2);x.fillStyle='#000';x.fillRect(m.x+19,m.y-5,3,5);
  if(!cl){x.lineCap='butt';[-1,1].forEach(function(s){var bx=m.x+s*11,tx=m.x+s*5;x.strokeStyle='#000';x.lineWidth=5;x.beginPath();x.moveTo(bx,m.y-4);x.lineTo(tx,m.y-17);x.stroke();x.strokeStyle='#c2c3c7';x.lineWidth=3;x.beginPath();x.moveTo(bx,m.y-4);x.lineTo(tx,m.y-17);x.stroke();
    x.fillStyle='#fff1e8';for(var q=1;q<=3;q++){var fx2=bx+(tx-bx)*q/3-s*3,fy2=m.y-4-13*q/3;x.fillRect(fx2-1,fy2-1,3,3)}});
   var on2=m.arm>0?(Math.floor(tt/90)%2):(Math.floor(tt/500)%2);x.fillStyle=m.arm>0?(on2?'#ffec27':'#5f574f'):(on2?'#ff004d':'#7e2553');x.fillRect(m.x-1,m.y-4,3,2)}
  else{x.fillStyle='#000';x.fillRect(m.x-12,m.y-10,24,6);x.fillStyle='#c2c3c7';x.fillRect(m.x-11,m.y-9,22,4);x.fillStyle='#fff1e8';for(var q2=0;q2<11;q2++)x.fillRect(m.x-11+q2*2,m.y-11+(q2%2)*1,2,2);x.fillStyle=(m.o&&m.o.col)||'#ff004d';x.fillRect(m.x-1,m.y-8,3,2)}});
 ABL.mines.forEach(function(m){x.fillStyle='#000';x.fillRect(m.x-9,m.y-6,18,6);x.fillStyle='#5f574f';x.fillRect(m.x-8,m.y-5,16,4);x.fillStyle=(m.o&&m.o.col)||'#83769c';x.fillRect(m.x-6,m.y-7,12,2);
  var on=m.arm>0?(Math.floor(t/90)%2):(Math.floor(t/420)%2);x.fillStyle=m.arm>0?(on?'#ffec27':'#5f574f'):(on?'#ff004d':'#7e2553');x.fillRect(m.x-1,m.y-9,3,3)});
 ABL.turs.forEach(function(T){x.fillStyle='#000';x.fillRect(T.x-12,T.y-8,24,8);x.fillStyle='#5f574f';x.fillRect(T.x-11,T.y-7,22,6);x.fillRect(T.x-6,T.y-13,12,6);
  x.fillStyle='#83769c';x.fillRect(T.x-8,T.y-22,16,10);x.fillStyle=(T.o&&T.o.col)||'#1d2b53';x.fillRect(T.x-8,T.y-14,16,2);
  x.save();x.translate(T.x,T.y-20);x.rotate(T.ang);x.fillStyle='#000';x.fillRect(0,-3,24,6);x.fillStyle='#c2c3c7';x.fillRect(0,-2,23,4);x.fillStyle='#fff1e8';x.fillRect(18,-2,5,1);x.restore();
  x.fillStyle='#ff004d';x.fillRect(T.x-5,T.y-19,3,3);
  x.fillStyle='#5f574f';x.fillRect(T.x-12,T.y-30,24,3);x.fillStyle='#00e436';x.fillRect(T.x-12,T.y-30,24*Math.max(0,T.t/12),3)});
 ABL.stas.forEach(function(T){var pu=.5+.5*Math.sin(t/200);x.fillStyle='#000';x.fillRect(T.x-30,T.y-5,60,5);x.fillStyle='#5f574f';x.fillRect(T.x-29,T.y-4,58,3);x.globalAlpha=.2+.2*pu;x.fillStyle='#00e436';x.fillRect(T.x-28,T.y-34,56,30);x.globalAlpha=1;
  x.fillStyle='#fff1e8';x.fillRect(T.x-3,T.y-24,6,16);x.fillRect(T.x-8,T.y-19,16,6);x.fillStyle='#ff004d';x.fillRect(T.x-2,T.y-23,4,14);x.fillRect(T.x-7,T.y-18,14,4);
  x.fillStyle='#5f574f';x.fillRect(T.x-14,T.y-40,28,3);x.fillStyle='#00e436';x.fillRect(T.x-14,T.y-40,28*Math.max(0,T.t/10),3)});
 ABL.fires.forEach(function(F){var k=Math.min(1,F.t/.6);x.globalAlpha=k;for(var q=-3;q<=3;q++){var fx=F.x+q*14,hh=14+10*Math.abs(Math.sin(t/90+q*1.7));x.fillStyle=['#ff004d','#ffa300','#ffec27'][(q+3+Math.floor(t/110))%3];x.fillRect(fx-5,F.y-hh,10,hh);x.fillStyle='#ffec27';x.fillRect(fx-2,F.y-hh*.55,4,hh*.55)}x.globalAlpha=1});
 ABL.wells.forEach(function(W){var a=t/300;x.save();x.translate(W.x,W.y);x.globalAlpha=Math.min(1,W.t/.5);x.fillStyle='#1d0b2e';x.beginPath();x.arc(0,0,16,0,6.2832);x.fill();x.lineWidth=3;for(var q=0;q<3;q++){x.strokeStyle=['#7e2553','#83769c','#ff77a8'][q];x.beginPath();x.arc(0,0,22+q*14,a*(q+1),a*(q+1)+2.2);x.stroke()}x.globalAlpha=.18;x.strokeStyle='#83769c';x.lineWidth=2;x.beginPath();x.arc(0,0,W.R,0,6.2832);x.stroke();x.restore()});
 ABL.drones.forEach(function(D){var bob=Math.sin(D.ph)*2,pw=Math.floor(t/50)%2?12:6;x.fillStyle='#000';x.fillRect(D.x-11,D.y-6+bob,22,12);x.fillStyle='#5f574f';x.fillRect(D.x-10,D.y-5+bob,20,10);x.fillStyle=(D.o&&D.o.col)||'#29adff';x.fillRect(D.x-10,D.y-5+bob,20,3);x.fillStyle=Math.floor(t/120)%2?'#ff004d':'#7e2553';x.fillRect(D.x-2,D.y-1+bob,4,3);
  x.fillStyle='#c2c3c7';x.fillRect(D.x-pw-4,D.y-9+bob,pw,2);x.fillRect(D.x+4,D.y-9+bob,pw,2);
  x.save();x.translate(D.x,D.y+5+bob);x.rotate(D.ang);x.fillStyle='#000';x.fillRect(0,-2,15,4);x.fillStyle='#c2c3c7';x.fillRect(0,-1,14,2);x.restore();
  x.fillStyle='#5f574f';x.fillRect(D.x-12,D.y-16+bob,24,3);x.fillStyle='#00e436';x.fillRect(D.x-12,D.y-16+bob,24*Math.max(0,D.t/14),3)});
 AL.forEach(function(e){if(e&&e.slm>0&&!e.g&&ablAlive(e)){x.globalAlpha=.5;x.fillStyle='#fff1e8';x.fillRect(e.x-3,e.y-74,6,40);x.fillRect(e.x-1,e.y-90,2,16);x.globalAlpha=1}});
 ABL.g.forEach(function(g){x.fillStyle='#000';x.fillRect(g.x-5,g.y-11,10,12);x.fillStyle=g.k===2?'#a8341f':g.k===4?'#ff6a00':(g.k===1||g.k===3)?'#e0a31a':'#2fb34a';x.fillRect(g.x-4,g.y-10,8,10);x.fillStyle='#00873f';x.fillRect(g.x-4,g.y-4,8,2);
  x.fillStyle='#c2c3c7';x.fillRect(g.x-2,g.y-13,4,3);var bl=Math.floor(g.f*(g.f<.6?14:6))%2;x.fillStyle=bl?'#ff004d':'#ffec27';x.fillRect(g.x-1,g.y-8,2,2)});
 ABL.fx.forEach(function(f){var k=Math.min(1,f.t/f.d),r=f.r*(f.c===0?(1-Math.pow(1-k,3)):k),al=1-k;
  if(f.c===0){x.globalAlpha=al*.55;x.fillStyle='#ffa300';x.beginPath();x.arc(f.x,f.y,r,0,6.2832);x.fill();x.globalAlpha=al*.85;x.fillStyle='#fff1e8';x.beginPath();x.arc(f.x,f.y,r*.5,0,6.2832);x.fill()}
  x.globalAlpha=al;x.lineWidth=3;x.strokeStyle=['#ffec27','#00e436','#29adff','#00e5ff','#ff004d','#ffa300'][f.c];x.beginPath();x.arc(f.x,f.y,Math.max(1,r),0,6.2832);x.stroke();x.globalAlpha=1});
 AL.forEach(function(e){if(!e||!ablAlive(e)||!(e.abI>.35)||e.ghT>0)return;var pu=.5+.5*Math.sin(t/110),fl=e.abI<1&&Math.floor(t/90)%2;if(!fl){x.beginPath();x.arc(e.x,e.y-22,30,0,6.2832);x.fillStyle='rgba(41,173,255,'+(.16+.1*pu)+')';x.fill();x.lineWidth=2;x.strokeStyle='#29adff';x.stroke();
  x.lineWidth=1;x.strokeStyle='rgba(255,241,232,.6)';x.beginPath();x.arc(e.x,e.y-22,26,-2.4,-1.2);x.stroke()}});
 AL.forEach(function(e){if(e&&e.abHl>0&&!e.dead){x.globalAlpha=.25+.2*Math.sin(t/120);x.fillStyle='#00e436';x.beginPath();x.arc(e.x,e.y-22,24,0,6.2832);x.fill();x.globalAlpha=1}});
 AL.forEach(function(e){if(!e||!ablAlive(e))return;if(e.odT>0){x.globalAlpha=(e.odT<1?.2:.32)+.18*Math.sin(t/70);x.fillStyle='#ff6a00';x.beginPath();x.arc(e.x,e.y-22,27,0,6.2832);x.fill();x.globalAlpha=1}
  if(e.spT>0){var sd=e.dir>0?-1:1;x.globalAlpha=.55;x.fillStyle='#00e5ff';x.fillRect(e.x+sd*14-(sd>0?0:22),e.y-34,22,2);x.fillRect(e.x+sd*20-(sd>0?0:28),e.y-24,28,2);x.fillRect(e.x+sd*12-(sd>0?0:18),e.y-14,18,2);x.globalAlpha=1}});
 x.restore()}

// ======================================================================
// ---- DAILY TASKS: three new tasks every day (local midnight), gold for each, plus a bonus + streak for finishing all three
// ======================================================================
var DTKEY='stixelshot.daily',DT=null;
var DT_DEF={
 kill:{t:function(n){return'GET '+n+' KILLS'},tiers:[[10,500],[25,1200],[50,2500]]},
 hs:{t:function(n){return'GET '+n+' HEADSHOT KILLS'},tiers:[[3,700],[8,1800],[15,3200]]},
 abl:{t:function(n){return'USE ABILITIES OR UTILITIES '+n+' TIMES'},tiers:[[5,500],[12,1200],[25,2500]]},
 rev:{t:function(n){return'REVIVE '+n+(n>1?' TEAMMATES':' TEAMMATE')},tiers:[[1,600],[3,1500]]},
 wave:{t:function(n){return'REACH WAVE '+n+' IN ENDLESS'},tiers:[[3,600],[6,1500],[10,3000]]},
 win:{t:function(n){return'WIN '+n+(n>1?' DUELS':' DUEL')},tiers:[[1,1000],[2,2200]]},
 match:{t:function(n){return'PLAY '+n+(n>1?' DUELS':' DUEL')},tiers:[[1,400],[3,1200]]},
 stage:{t:function(){return'CLEAR A STAGE'},tiers:[[1,2000]]}};
function dtKey(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function dtRng(str){var h=2166136261;for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}var s=h>>>0;
 return function(){s=(s+0x6D2B79F5)|0;var t=Math.imul(s^s>>>15,1|s);t=(t+Math.imul(t^t>>>7,61|t))^t;return((t^t>>>14)>>>0)/4294967296}}
function dtSave(){try{localStorage.setItem(DTKEY,JSON.stringify(DT))}catch(e){}}
function dtGen(key){var r=dtRng('stixelshot-daily-'+key),ids=Object.keys(DT_DEF),i,j,t;
 for(i=ids.length-1;i>0;i--){j=Math.floor(r()*(i+1));t=ids[i];ids[i]=ids[j];ids[j]=t}
 var pick=ids.slice(0,3);if(['kill','hs','abl'].indexOf(pick[0])<0&&pick.indexOf('kill')<0&&pick.indexOf('hs')<0&&pick.indexOf('abl')<0)pick[0]='kill';
 return pick.map(function(id){var T=DT_DEF[id].tiers,ti=T[Math.floor(r()*T.length)];return{i:id,n:ti[0],g:ti[1],p:0,c:0}})}
// make sure the saved state is for today (new day = new tasks; the streak survives only if yesterday's bonus was claimed)
function dtRoll(){if(!ntOk()){if(!DT){try{var d0=JSON.parse(localStorage.getItem(DTKEY)||'null');if(d0&&typeof d0.d==='string'&&Array.isArray(d0.k))DT=d0}catch(e){}}return DT||{d:'',k:[{i:'kill',n:1,g:0,p:0,c:0},{i:'kill',n:1,g:0,p:0,c:0},{i:'kill',n:1,g:0,p:0,c:0}],b:0,s:0}}
 var now=ntDate(),key=dtKey(now);
 if(!DT){try{var d=JSON.parse(localStorage.getItem(DTKEY)||'null');if(d&&typeof d.d==='string'&&Array.isArray(d.k))DT=d}catch(e){}}
 if(DT&&DT.d===key)return DT;
 var y=new Date(now.getTime());y.setDate(y.getDate()-1);var keep=DT&&DT.b&&DT.d===dtKey(y);
 DT={d:key,k:dtGen(key),b:0,s:keep?(DT.s|0):0};dtSave();return DT}
function dtDone(){dtRoll();return DT.k.filter(function(t){return t.p>=t.n}).length}
function dtClaimable(){if(!ntOk())return false;dtRoll();return DT.k.some(function(t){return t.p>=t.n&&!t.c})||(DT.k.every(function(t){return t.c})&&!DT.b)}
function dailySub(){if(!DT_DEF)return'EARN BONUS GOLD';if(!ntOk())return NT&&NT.busy&&!NT.ok?'CHECKING CONNECTION...':'NEEDS INTERNET';return dtClaimable()?'REWARD READY - CLAIM IT!':dtDone()+'/3 DONE TODAY'}
function dtText(t){return DT_DEF[t.i].t(t.n)}
function dailyOk(){return !NET.on&&!TUT.on&&!!P&&ntOk()}
function dailyAdd(id,n){if(!dailyOk())return;dtRoll();var hit=0;DT.k.forEach(function(t){if(t.i!==id||t.p>=t.n)return;t.p=Math.min(t.n,t.p+(n||1));hit=1;if(t.p>=t.n)toast('DAILY TASK DONE: '+dtText(t)+' - CLAIM IT IN THE MENU')});if(hit)dtSave()}
function dailyMax(id,v){if(!dailyOk()||gmode!=='endless'||stageOn)return;dtRoll();var hit=0;DT.k.forEach(function(t){if(t.i!==id||t.p>=t.n||v<=t.p)return;t.p=Math.min(t.n,v);hit=1;if(t.p>=t.n)toast('DAILY TASK DONE: '+dtText(t)+' - CLAIM IT IN THE MENU')});if(hit)dtSave()}
function dtBonus(){return 1500+250*Math.min(DT.s|0,6)}
function dailyBuild(){dtRoll();var L=$('dlist');L.innerHTML='';
 for(var i=0;i<4;i++){(function(i){var b=document.createElement('button');b.className='orow';b.style.setProperty('--i',i);
  b.innerHTML='<span class="mbf"><span class="mbi"><span class="dt"></span><span class="dv"></span></span><i class="dpf"></i></span>';
  b.onmouseenter=function(){if(mmS==='daily'&&mmSel.daily!==i){mmSel.daily=i;dailyUi();mmSnd('mv')}};
  b.onclick=function(){if(mmS!=='daily')return;mmSel.daily=i;dailyUi();dailyClaim(i)};L.appendChild(b)})(i)}}
function dailyUi(){dtRoll();var L=$('dlist').children,all=DT.k.every(function(t){return t.c});
 for(var i=0;i<4;i++){var r=L[i];if(!r)continue;r.classList.toggle('sel',i===(mmSel.daily|0));var tx=r.querySelector('.dt'),vl=r.querySelector('.dv'),pf=r.querySelector('.dpf'),dn=false,cl=false;
  if(i<3){var t=DT.k[i];dn=t.p>=t.n;cl=!!t.c;tx.textContent=(i+1)+'. '+dtText(t);vl.textContent=cl?'CLAIMED':dn?'CLAIM +'+fmtG(t.g):t.p+'/'+t.n+'  +'+fmtG(t.g);pf.style.width=Math.round(t.p/t.n*100)+'%'}
  else{dn=all&&!DT.b;cl=!!DT.b;tx.textContent='ALL 3 DONE BONUS'+((DT.s|0)>0?'  (STREAK '+DT.s+')':'');vl.textContent=cl?'CLAIMED':all?'CLAIM +'+fmtG(dtBonus()):'CLAIM ALL 3 FIRST';pf.style.width=(all?100:0)+'%'}
  r.classList.toggle('dn',dn&&!cl);r.classList.toggle('cl',cl)}
 var nt=$('dnote');if(nt)nt.textContent='NEW TASKS EVERY DAY AT MIDNIGHT  -  STREAK: '+(DT.s|0)+(DT.s===1?' DAY':' DAYS')+'  -  GOLD: '+fmtG(gold)}
function dailyClaim(i){if(!ntOk()){toast('DAILY TASKS NEED AN INTERNET CONNECTION');sfx('locked');ntSync();return}dtRoll();var g=0;
 if(i<3){var t=DT.k[i];if(t.c){mmSnd('back');return}if(t.p<t.n){toast(t.p+'/'+t.n+' - KEEP GOING');sfx('locked');return}t.c=1;g=t.g}
 else{if(DT.b){mmSnd('back');return}if(!DT.k.every(function(q){return q.c})){toast('CLAIM ALL 3 TASKS FIRST');sfx('locked');return}g=dtBonus();DT.b=1;DT.s=(DT.s|0)+1}
 gold+=g;goldSave();goldUi();dtSave();toast('+'+fmtG(g)+' GOLD');mmSnd('ok');sfx('revive');dailyUi()}

// ---- on-screen tray (also tappable on touch screens)
function ablIcon(c,i){c.clearRect(0,0,32,32);
 if(i===0){c.fillStyle='#00e5ff';[2,12].forEach(function(o){c.beginPath();c.moveTo(o+2,8);c.lineTo(o+10,16);c.lineTo(o+2,24);c.lineTo(o+2,19);c.lineTo(o+6,16);c.lineTo(o+2,13);c.closePath();c.fill()});c.fillStyle='#fff1e8';c.fillRect(25,10,3,12)}
 else if(i===1){c.fillStyle='#00e5ff';[4,15].forEach(function(o){c.beginPath();c.moveTo(o,6);c.lineTo(o+9,16);c.lineTo(o,26);c.lineTo(o+4,26);c.lineTo(o+13,16);c.lineTo(o+4,6);c.closePath();c.fill()});c.fillStyle='#fff1e8';c.fillRect(2,12,6,2);c.fillRect(2,18,8,2)}
 else if(i===2){c.fillStyle='#2fb34a';c.fillRect(8,14,16,13);c.fillRect(10,11,12,3);c.fillStyle='#00873f';c.fillRect(8,21,16,3);c.fillStyle='#5f574f';c.fillRect(13,6,6,5);c.fillStyle='#c2c3c7';c.fillRect(19,7,8,2);c.fillRect(25,7,2,8);c.fillStyle='#ffec27';c.fillRect(11,16,3,3)}
 else if(i===3){c.fillStyle='#5f574f';c.fillRect(6,24,20,5);c.fillRect(11,19,10,5);c.fillStyle='#83769c';c.fillRect(8,11,14,9);c.fillStyle='#c2c3c7';c.fillRect(20,13,10,4);c.fillStyle='#ff004d';c.fillRect(11,14,3,3)}
 else if(i===4){c.strokeStyle='#00e436';c.lineWidth=3;c.beginPath();c.arc(16,16,12,0,6.3);c.stroke();c.fillStyle='#fff1e8';c.fillRect(13,7,6,18);c.fillRect(7,13,18,6);c.fillStyle='#00e436';c.fillRect(14,9,4,14);c.fillRect(9,14,14,4)}
 else if(i===6){c.fillStyle='#ff004d';c.beginPath();c.moveTo(19,2);c.lineTo(7,18);c.lineTo(14,18);c.lineTo(11,30);c.lineTo(25,12);c.lineTo(18,12);c.closePath();c.fill();c.fillStyle='#ffec27';c.beginPath();c.moveTo(18,7);c.lineTo(12,17);c.lineTo(17,17);c.lineTo(15,25);c.lineTo(21,14);c.lineTo(17,14);c.closePath();c.fill()}
 else if(i===7){c.lineWidth=3;c.strokeStyle='#ffa300';[5,10,14].forEach(function(r){c.beginPath();c.arc(16,19,r,3.4,6.0);c.stroke()});c.fillStyle='#fff1e8';c.fillRect(13,16,6,6);c.fillStyle='#ff004d';c.fillRect(14,17,4,4)}
 else if(i===8){c.fillStyle='#00e436';c.beginPath();c.moveTo(16,2);c.lineTo(27,14);c.lineTo(20,14);c.lineTo(20,24);c.lineTo(12,24);c.lineTo(12,14);c.lineTo(5,14);c.closePath();c.fill();c.fillStyle='#fff1e8';c.fillRect(8,27,16,3);c.fillRect(14,6,4,8)}
 else if(i===9){c.fillStyle='#a8341f';c.beginPath();c.ellipse(16,17,6,10,0,0,6.3);c.fill();c.fillStyle='#d9531e';c.beginPath();c.ellipse(16,16,4,8,0,0,6.3);c.fill();c.fillStyle='#c2c3c7';c.fillRect(9,4,14,3);c.fillRect(13,2,6,3);c.fillStyle='#fff1e8';c.fillRect(4,6,2,9);c.fillRect(26,9,2,9);c.fillRect(2,12,2,7)}
 else if(i===10){c.fillStyle='#5f574f';c.fillRect(3,25,26,5);c.fillStyle='#83769c';c.fillRect(5,24,22,2);c.fillStyle='#fff1e8';c.fillRect(13,4,6,19);c.fillRect(6,10,20,7);c.fillStyle='#ff004d';c.fillRect(14,6,4,15);c.fillRect(8,12,16,3)}
 else if(i===11){c.fillStyle='#e0a31a';c.beginPath();c.arc(12,19,9,0,6.3);c.fill();c.fillStyle='#8a5a1e';c.fillRect(9,15,6,3);c.fillStyle='#c2c3c7';c.fillRect(10,7,5,4);c.fillStyle='#ff004d';[[25,9],[27,21],[22,28]].forEach(function(q){c.beginPath();c.arc(q[0],q[1],3,0,6.3);c.fill()})}
 else if(i===12){c.fillStyle='#29adff';c.beginPath();c.moveTo(16,3);c.lineTo(28,8);c.lineTo(26,20);c.lineTo(16,29);c.lineTo(6,20);c.lineTo(4,8);c.closePath();c.fill();c.fillStyle='#1d2b53';c.beginPath();c.moveTo(16,8);c.lineTo(23,11);c.lineTo(22,19);c.lineTo(16,24);c.lineTo(10,19);c.lineTo(9,11);c.closePath();c.fill();c.fillStyle='#fff1e8';c.fillRect(12,12,3,8);c.fillRect(12,12,8,2)}
 else if(i===13){c.globalAlpha=.4;c.fillStyle='#83769c';c.fillRect(2,8,6,6);c.fillRect(1,14,8,12);c.globalAlpha=1;c.fillStyle='#ff77a8';c.beginPath();c.moveTo(10,14);c.lineTo(16,18);c.lineTo(10,22);c.closePath();c.fill();c.fillStyle='#1d2b53';c.fillRect(21,5,6,6);c.fillRect(19,11,10,12);c.fillRect(19,23,4,6);c.fillRect(25,23,4,6);c.fillStyle='#ff004d';c.fillRect(23,7,3,2)}
 else if(i===14){c.fillStyle='#ffa300';c.beginPath();c.moveTo(16,24);c.lineTo(6,12);c.lineTo(13,12);c.lineTo(13,2);c.lineTo(19,2);c.lineTo(19,12);c.lineTo(26,12);c.closePath();c.fill();c.fillStyle='#fff1e8';c.fillRect(3,26,26,3);c.fillStyle='#ff004d';c.fillRect(8,24,3,2);c.fillRect(21,24,3,2)}
 else if(i===15){c.fillStyle='#fff1e8';c.fillRect(10,4,12,3);c.fillStyle='#c2c3c7';c.fillRect(12,8,8,16);c.fillStyle='#ff004d';c.fillRect(13,12,6,10);c.fillStyle='#fff1e8';c.fillRect(15,24,2,6);c.fillStyle='#00e436';c.fillRect(25,5,2,7);c.fillRect(22,8,8,2)}
 else if(i===16){c.fillStyle='#ffa300';c.beginPath();c.moveTo(16,0);c.lineTo(22,9);c.lineTo(10,9);c.closePath();c.fill();c.fillStyle='#ffec27';c.fillRect(15,4,2,5);c.fillStyle='#fff1e8';c.fillRect(14,8,4,4);c.fillStyle='#2fb34a';c.fillRect(14,11,4,4);c.fillRect(10,15,12,13);c.fillStyle='#00873f';c.fillRect(10,22,12,3);c.fillStyle='#ff6a00';c.fillRect(12,17,3,4)}
 else if(i===17){c.fillStyle='#c2c3c7';c.fillRect(3,8,10,2);c.fillRect(19,8,10,2);c.fillStyle='#5f574f';c.fillRect(7,9,2,6);c.fillRect(23,9,2,6);c.fillRect(8,14,16,8);c.fillStyle='#83769c';c.fillRect(10,12,12,3);c.fillStyle='#ff004d';c.fillRect(14,16,4,3);c.fillStyle='#c2c3c7';c.fillRect(15,22,2,7);c.fillRect(13,28,6,2)}
 else if(i===18){c.fillStyle='#1d0b2e';c.beginPath();c.arc(16,16,7,0,6.3);c.fill();c.lineWidth=3;c.strokeStyle='#ff77a8';c.beginPath();c.arc(16,16,11,.4,4.4);c.stroke();c.strokeStyle='#83769c';c.beginPath();c.arc(16,16,14,3.5,7.3);c.stroke();c.fillStyle='#fff1e8';c.fillRect(15,15,2,2)}
 else if(i===19){c.fillStyle='#ffec27';c.fillRect(10,4,3,8);c.fillRect(15,4,3,8);c.fillRect(20,4,3,8);c.fillStyle='#ff6a00';c.fillRect(10,2,3,3);c.fillRect(15,2,3,3);c.fillRect(20,2,3,3);c.fillStyle='#8a5a1e';c.fillRect(5,11,22,17);c.fillStyle='#c2a15a';c.fillRect(5,11,22,4);c.fillStyle='#5f574f';c.fillRect(5,19,22,3);c.fillStyle='#fff1e8';c.fillRect(14,22,4,3)}
 else if(i===20){c.fillStyle='#fff1e8';c.beginPath();c.arc(16,13,9,Math.PI,0);c.lineTo(25,28);c.lineTo(21,24);c.lineTo(16,28);c.lineTo(11,24);c.lineTo(7,28);c.closePath();c.fill();c.fillStyle='#c2c3c7';c.fillRect(7,22,18,2);c.fillStyle='#1d2b53';c.fillRect(11,11,3,5);c.fillRect(18,11,3,5);c.fillStyle='#ff77a8';c.fillRect(14,19,4,2)}
 else if(i===22){c.fillStyle='#000';c.fillRect(6,5,9,19);c.fillRect(17,5,9,19);c.fillStyle='#c2c3c7';c.fillRect(7,7,7,16);c.fillRect(18,7,7,16);c.fillStyle='#fff1e8';c.fillRect(8,8,2,13);c.fillRect(19,8,2,13);c.fillStyle='#5f574f';c.fillRect(6,14,20,3);c.fillStyle='#ff004d';c.fillRect(7,3,7,3);c.fillRect(18,3,7,3);c.fillStyle='#ff6a00';c.fillRect(8,24,5,6);c.fillRect(19,24,5,6);c.fillStyle='#ffec27';c.fillRect(9,24,3,3);c.fillRect(20,24,3,3)}
 else if(i===21){c.fillStyle='#000';c.fillRect(3,23,26,6);c.fillStyle='#5f574f';c.fillRect(4,24,24,4);c.fillStyle='#83769c';c.fillRect(13,25,6,2);c.lineCap='butt';[-1,1].forEach(function(s){var bx=16+s*11,tx=16+s*5;c.strokeStyle='#000';c.lineWidth=6;c.beginPath();c.moveTo(bx,23);c.lineTo(tx,5);c.stroke();c.strokeStyle='#c2c3c7';c.lineWidth=4;c.beginPath();c.moveTo(bx,23);c.lineTo(tx,5);c.stroke();c.fillStyle='#fff1e8';for(var q=1;q<=4;q++){c.fillRect(bx+(tx-bx)*q/4-s*4-1,23-18*q/4-1,3,3)}});c.fillStyle='#ff004d';c.fillRect(15,24,3,3)}
 else if(i===24){c.fillStyle='#000';c.fillRect(11,3,10,26);c.fillRect(3,11,26,10);c.fillStyle='#00e436';c.fillRect(12,4,8,24);c.fillRect(4,12,24,8);c.fillStyle='#7dff9c';c.fillRect(13,5,3,10);c.fillRect(5,13,10,3);c.fillStyle='#fff1e8';c.fillRect(14,6,1,6)}
 else if(i===23){c.strokeStyle='#000';c.lineWidth=5;c.beginPath();c.arc(16,17,10,.7,5.5);c.stroke();c.strokeStyle='#29adff';c.lineWidth=3;c.beginPath();c.arc(16,17,10,.7,5.5);c.stroke();c.fillStyle='#29adff';c.beginPath();c.moveTo(29,10);c.lineTo(29,21);c.lineTo(20,18);c.closePath();c.fill();c.fillStyle='#fff1e8';c.fillRect(14,9,3,14);c.fillStyle='#ff004d';c.fillRect(17,9,7,5);c.fillStyle='#83769c';c.fillRect(11,23,9,3)}
 else{c.fillStyle='#5f574f';c.beginPath();c.ellipse(16,22,13,6,0,0,6.3);c.fill();c.fillStyle='#83769c';c.beginPath();c.ellipse(16,20,11,5,0,0,6.3);c.fill();c.fillStyle='#ff004d';c.fillRect(14,11,4,6);c.fillStyle='#c2c3c7';[[5,14],[25,14],[10,10],[22,10]].forEach(function(q){c.fillRect(q[0],q[1],2,4)})}}
// ---- the HUD slots sit under your health bar and show YOUR picked ability + utility (also tappable on touch screens)
function ablBuildTray(){var t=$('ablhud');if(!t)return;
 for(var g=0;g<2;g++){(function(g){var s=document.createElement('div');s.className='ablslot emp';s.setAttribute('role','button');
  s.innerHTML='<canvas width="32" height="32"></canvas><span class="ablk"></span><i class="ablc"></i><b class="ablt"></b>';
  s.addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();var u=ablKU(),p=u?ab(u).pick[g]:-1;if(p>=0)ablUse(p)});
  t.appendChild(s)})(g)}}
function ablTrayUi(){var t=$('ablhud');if(!t||!t.children.length)return;var u=ablKU(),show=ablActive()&&!!u&&!ablIsAI(u);t.classList.toggle('on',show);if(!show)return;
 var S=t.children,pad=!!uiPad,alive=ablAlive(u),a=ab(u),mn=ABL.mines.filter(function(m){return m.o===u}).length,tn=ABL.traps.filter(function(m){return m.o===u}).length;
 for(var g=0;g<2;g++){var s=S[g],i=a.pick[g];s.classList.toggle('emp',i<0);
  if(i<0){s.dataset.i='';s.title='';s.classList.remove('rdy','act');s.classList.toggle('dim',!alive);s.querySelector('.ablc').style.height='0%';s.querySelector('.ablt').textContent='';s.querySelector('.ablk').textContent='';continue}
  if(s.dataset.i!==String(i)){s.dataset.i=String(i);s.title=ABL_N[i]+' - '+ABL_D[i];s.setAttribute('aria-label',ABL_N[i]);ablIcon(s.querySelector('canvas').getContext('2d'),i)}
  var cd=a.cd[i],on=(i===1&&u.spT>0)||(i===6&&u.odT>0)||(i===3&&ABL.turs.some(function(T){return T.o===u}))||(i===4&&u.abHl>0)||(i===12&&u.abI>.35)||(i===20&&u.ghT>0)||(i===22&&performance.now()-(u.jpF||0)<140)||(i===15&&u.spT>0)||(i===17&&ABL.drones.some(function(T){return T.o===u}))||(i===18&&ABL.wells.some(function(T){return T.o===u}))||(i===21&&tn>0)||(i===23&&!!a.rc);
  s.classList.toggle('rdy',(i===22?(!u.jpX&&ablJetFuel(u)>0):cd<=0)&&(alive||(i===24&&ablRvHas(u))));s.classList.toggle('act',!!on);s.classList.toggle('dim',!(alive||(i===24&&ablRvHas(u))));
  s.querySelector('.ablc').style.height=(i===22?Math.round((1-ablJetFuel(u)/JP_MAX)*100):(cd>0?Math.round(cd/ABL_MAX[i]*100):0))+'%';
  s.querySelector('.ablt').textContent=cd>0?(i===24?'X':Math.ceil(cd)):(i===5&&mn?'x'+mn:i===21&&tn?'x'+tn:'');
  s.querySelector('.ablk').textContent=pad?ABL_PADK[i]:(g?'2':'1')}}
// ---- the same slots under every other fighter's health bar (CPUs and local players): their ability + utility with live cooldowns
function ablEhUi(){var act=ablActive();EH.forEach(function(e){var t=e.ab;if(!t)return;var u=e.f,show=act&&!!u;t.classList.toggle('on',show);if(!show)return;
 var S=t.children,alive=ablAlive(u),a=ab(u),mn=ABL.mines.filter(function(m){return m.o===u}).length,tn=ABL.traps.filter(function(m){return m.o===u}).length;
 for(var g=0;g<2;g++){var s=S[g],i=a.pick[g];s.classList.toggle('emp',i<0);
  if(i<0){s.dataset.i='';s.title='';s.classList.remove('rdy','act');s.classList.toggle('dim',!alive);s.querySelector('.ablc').style.height='0%';s.querySelector('.ablt').textContent='';continue}
  if(s.dataset.i!==String(i)){s.dataset.i=String(i);s.title=ABL_N[i]+' - '+ABL_D[i];s.setAttribute('aria-label',ABL_N[i]);ablIcon(s.querySelector('canvas').getContext('2d'),i)}
  var cd=a.cd[i],on=(i===1&&u.spT>0)||(i===6&&u.odT>0)||(i===3&&ABL.turs.some(function(T){return T.o===u}))||(i===4&&u.abHl>0)||(i===12&&u.abI>.35)||(i===20&&u.ghT>0)||(i===22&&performance.now()-(u.jpF||0)<140)||(i===15&&u.spT>0)||(i===17&&ABL.drones.some(function(T){return T.o===u}))||(i===18&&ABL.wells.some(function(T){return T.o===u}))||(i===21&&tn>0)||(i===23&&!!a.rc);
  s.classList.toggle('rdy',(i===22?(!u.jpX&&ablJetFuel(u)>0):cd<=0)&&(alive||(i===24&&ablRvHas(u))));s.classList.toggle('act',!!on);s.classList.toggle('dim',!(alive||(i===24&&ablRvHas(u))));
  s.querySelector('.ablc').style.height=(i===22?Math.round((1-ablJetFuel(u)/JP_MAX)*100):(cd>0?Math.round(cd/ABL_MAX[i]*100):0))+'%';
  s.querySelector('.ablt').textContent=cd>0?(i===24?'X':Math.ceil(cd)):(i===5&&mn?'x'+mn:i===21&&tn?'x'+tn:'');var kb=s.querySelector('.ablk');if(kb){var kt='';if(u.hum&&!u.net&&u!==P){var pk=ABL_PADK[i]||'';kt=u.aimK?(pk.split('/')[1]||pk):pk}kb.textContent=kt}}})}
// tutorial helper: g = 0 ability / 1 utility. Returns the player's pick (name, description, cooldown left, the button to press). reset=1 clears cooldowns first.
window.tutAbl=function(g,reset){var u=P,a=ab(u);if(reset)a.cd=new Array(25).fill(0);var i=a.pick[g];if(i<0)i=ABL_LST[g][0];
 var pad=!!uiPad,tc=tutTc(),k=pad?(g?'R3 / D-PAD DOWN':'L3 / D-PAD UP'):(g?'2':'1');
 return{i:i,n:ABL_N[i],d:ABL_D[i],cd:a.cd[i],k:k,pad:pad,tc:tc}};
ablBuildTray();setInterval(function(){try{ablTrayUi();ablEhUi()}catch(e){}},120);

// ---- input: key 1 = your ABILITY, key 2 = your UTILITY, whichever you equipped (player 1, or the CPU you are controlling)
addEventListener('keydown',function(e){if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.key.length!==1)return;var tg=e.target&&e.target.tagName;if(tg==='INPUT'||tg==='TEXTAREA')return;
 var g=e.key==='1'?0:e.key==='2'?1:-1;if(g<0||!ablActive())return;
 if(NET.on&&NET.role==='join'){if(g===0)NET.ab1T=performance.now()+180;else NET.ab2T=performance.now()+180;setTimeout(netSendIn,0);return}
 var u=ablKU();if(!u)return;var pk=ab(u).pick[g];ablUse(pk>=0?pk:ABL_LST[g][0])});
// ---- input: controllers. Every local player uses the same buttons on their own pad: D-PAD UP or L3 = your ability, D-PAD DOWN or R3 = your utility (D-pad only in stick-aim mode, since it aims in button mode)
var ablPW={};
function ablPadEd(id,on){var was=ablPW[id];ablPW[id]=on;return on&&!was}
function ablPadOne(u,g,pre,dpadOk){var B=function(n){var b=g.buttons[n];return !!b&&(b.pressed||b.value>.5)},a=ab(u);
 var up=B(10)||(dpadOk&&B(12))||(!dpadOk&&B(4)),dn=B(11)||(dpadOk&&B(13))||B(5);
 if(ablPadEd(pre+'ab',up)){var i=a.pick[0];ablUse(i>=0?i:ABL_LST[0][0],u)}
 if(ablPadEd(pre+'ut',dn)){var j=a.pick[1];ablUse(j>=0?j:ABL_LST[1][0],u)}}
function ablPadTick(){if(!ablReady())return;var ku=ablKU(),g=p1Pad();
 if(g&&ku&&!ablIsAI(ku))ablPadOne(ku,g,'k0',!aimKeys);
 ablUsers().forEach(function(u){if(u===ku||!u.hum||u.net)return;var pg=padFor(u);if(pg)ablPadOne(u,pg,'p'+(u.id|0),!u.aimK)})}
setInterval(function(){try{ablPadTick()}catch(e){}},30);



// ======================================================================
// ---- UPDATE NOTICE: tells players when a newer version of the game has been released.
// HOW TO USE: 1) host a tiny file such as  {"version":2,"note":"Short description of what is new"}  somewhere public (GitHub Pages / gist / any static host)
//             2) paste its address into UPD.check and your itch.io page address into UPD.itch below
//             3) each time you release a new build, raise GAME_VERSION in that new build and raise "version" in the hosted file.
// Players on the older build see the notice; players on the newest build see nothing. Leave UPD.check empty to turn the notice off.
// ======================================================================
var GAME_VERSION=3,UPD={check:'https://raw.githubusercontent.com/tzgames2023-boop/stixelshot-version/main/version.json',itch:''};
(function(){var shown=0;
 function updShow(d){if(shown)return;shown=1;
  var o=document.createElement('div');o.id='updnote';o.setAttribute('role','dialog');o.setAttribute('aria-label','Update available');
  o.style.cssText='position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,6,.78);font-family:"Press Start 2P",monospace;padding:16px;box-sizing:border-box';
  var p=document.createElement('div');p.style.cssText='max-width:560px;width:100%;background:#1d2b53;border:4px solid #fff1e8;box-shadow:6px 6px 0 #000;padding:22px 20px;color:#fff1e8;text-align:center;line-height:1.7;box-sizing:border-box';
  function el(tag,css,txt){var e=document.createElement(tag);e.style.cssText=css;if(txt)e.textContent=txt;return e}
  p.appendChild(el('div','font-size:16px;color:#ffec27;margin-bottom:14px','UPDATE AVAILABLE'));
  p.appendChild(el('div','font-size:10px;margin-bottom:12px','Dear player, you are currently running an outdated version of this game.'));
  p.appendChild(el('div','font-size:10px;margin-bottom:12px','A newer version has been released, and we kindly ask that you return to itch.io to download it so that you may enjoy the latest improvements and content.'));
  if(d&&d.note)p.appendChild(el('div','font-size:9px;color:#00e436;margin-bottom:12px','WHAT IS NEW: '+String(d.note).slice(0,200)));
  p.appendChild(el('div','font-size:9px;color:#c2c3c7;margin-bottom:16px','Thank you for playing, and for your continued support.'));
  var r=el('div','display:flex;gap:10px;justify-content:center;flex-wrap:wrap');
  function btn(txt,bg,fn){var b=el('button','font-family:inherit;font-size:10px;padding:10px 14px;cursor:pointer;border:3px solid #fff1e8;color:#fff1e8;background:'+bg,txt);b.onclick=fn;return b}
  if(UPD.itch)r.appendChild(btn('GO TO ITCH.IO','#7e2553',function(){try{window.open(UPD.itch,'_blank','noopener')}catch(e){}}));
  r.appendChild(btn('REMIND ME LATER','#5f574f',function(){if(o.parentNode)o.parentNode.removeChild(o)}));
  p.appendChild(r);o.appendChild(p);document.body.appendChild(o)}
 function updWait(d){if(shown)return;if(typeof run!=='undefined'&&run){setTimeout(function(){updWait(d)},2000);return}updShow(d)}
 function updCheck(){if(!UPD.check||!window.fetch)return;
  try{fetch(UPD.check+(UPD.check.indexOf('?')<0?'?':'&')+'t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){if(d&&+d.version>GAME_VERSION)updWait(d)}).catch(function(){})}catch(e){}}
 setTimeout(updCheck,2500)})();

})();
