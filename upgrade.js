/* FALL RUSH progression + cosmetics */
(function(){
'use strict';
const K={wallet:'fr_wallet_v2',owned:'fr_owned_v3',daily:'fr_daily_v2',pass:'fr_pass_v2',clubs:'fr_clubs_v1',fx:'fr_fx_v1'};
const skins=[
 {id:0,name:'Blue Racer',gender:'male',rarity:'COMMON',color:0x278cff,cost:0,currency:'free'},
 {id:1,name:'Shadow Ninja',gender:'male',rarity:'COMMON',color:0x24233b,cost:0,currency:'free'},
 {id:2,name:'Red Racer',gender:'male',rarity:'COMMON',color:0xf04452,cost:0,currency:'free'},
 {id:3,name:'Cute Robot',gender:'male',rarity:'RARE',color:0x55c9ee,cost:500,currency:'coins'},
 {id:4,name:'Green Alien',gender:'male',rarity:'RARE',color:0x70dc55,cost:750,currency:'coins'},
 {id:5,name:'Royal Knight',gender:'male',rarity:'RARE',color:0x9aa9c4,cost:1000,currency:'coins'},
 {id:6,name:'Football Star',gender:'male',rarity:'RARE',color:0xffc928,cost:1000,currency:'coins'},
 {id:7,name:'Space Hero',gender:'male',rarity:'EPIC',color:0xeff6ff,cost:2000,currency:'coins'},
 {id:8,name:'Fire Hero',gender:'male',rarity:'EPIC',color:0xf05b35,cost:2500,currency:'coins'},
 {id:9,name:'Ice Hero',gender:'male',rarity:'EPIC',color:0x65d8f4,cost:3000,currency:'coins'},
 {id:10,name:'Golden King',gender:'male',rarity:'LEGENDARY',color:0xffc928,cost:4500,currency:'coins'},
 {id:11,name:'Rainbow Star',gender:'male',rarity:'LEGENDARY',color:0x9c68ff,cost:5000,currency:'coins'}
];
const victories=[{id:'wave',name:'Winner Wave',cost:0,currency:'free',rarity:'COMMON'},{id:'spin',name:'Victory Spin',cost:150,currency:'coins',rarity:'RARE'},{id:'super',name:'Super Pose',cost:300,currency:'coins',rarity:'EPIC'},{id:'star',name:'Star Burst',cost:15,currency:'gems',rarity:'LEGENDARY'}];
const trails=[{id:'puff',name:'Cloud Puffs',cost:0,currency:'free',color:0xffffff},{id:'spark',name:'Neon Sparks',cost:120,currency:'coins',color:0x4cc9f0},{id:'confetti',name:'Party Confetti',cost:250,currency:'coins',color:0xffc928},{id:'flame',name:'Fire Trail',cost:15,currency:'gems',color:0xff6b35}];
function read(k,d){try{const v=JSON.parse(localStorage.getItem(k)||'null');return v===null?d:v}catch(e){return d}}
let wallet=read(K.wallet,{coins:1250,gems:30}),owned=read(K.owned,[0,1,2]),xp=read(K.pass,0),clubs=read(K.clubs,[]);
const fx=read(K.fx,{});let ownedV=fx.ownedV||['wave'],ownedT=fx.ownedT||['puff'],victory=fx.victory||'wave',trail=fx.trail||'puff',claimed=fx.claimed||[];
function save(){try{localStorage.setItem(K.wallet,JSON.stringify(wallet));localStorage.setItem(K.owned,JSON.stringify(owned));localStorage.setItem(K.pass,JSON.stringify(xp));localStorage.setItem(K.clubs,JSON.stringify(clubs));localStorage.setItem(K.fx,JSON.stringify({ownedV,ownedT,victory,trail,claimed}))}catch(e){}}
window.frAwardTournamentReward=function(amount){amount=Math.max(0,Math.min(1000,Math.floor(Number(amount)||0)));wallet.coins+=amount;save();updateWallet();return amount};
const fmt=n=>Math.max(0,Math.floor(n)).toLocaleString('en-IN'),hex=c=>'#'+c.toString(16).padStart(6,'0');
function css(){if(document.getElementById('fr-style'))return;const s=document.createElement('style');s.id='fr-style';s.textContent='#fr-nav{position:fixed;left:50%;bottom:max(10px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(94vw,520px);display:grid;grid-template-columns:repeat(3,1fr);gap:7px;padding:9px;border:2px solid #9de3ff;border-radius:18px;background:linear-gradient(145deg,#24145feF,#4d2baeeF);box-shadow:0 8px 0 #171052;z-index:12}#fr-nav button{border:2px solid #fff;border-radius:12px;padding:10px 3px;background:linear-gradient(145deg,#6854dc,#34218d);color:white;font:900 12px system-ui;box-shadow:0 4px 0 #171052}#fr-panel{position:fixed;inset:0;z-index:25;display:none;align-items:center;justify-content:center;padding:10px;background:radial-gradient(ellipse at top,#7960ffdd,#160b50f5 75%)}#fr-panel.open{display:flex}#fr-box{width:min(96vw,760px);height:min(92vh,760px);overflow:auto;border:3px solid #a9e6ff;border-radius:22px;padding:13px;color:#fff;background:linear-gradient(145deg,#273baf,#32148e 55%,#5513a6);box-shadow:0 12px 0 #10083c}#fr-head{display:flex;align-items:center;justify-content:space-between;position:sticky;top:-13px;z-index:2;margin:-13px -13px 10px;padding:12px;background:linear-gradient(90deg,#1769c8,#5525bb);border-bottom:3px solid #8ee8ff}#fr-title{font-size:clamp(20px,5vw,28px);font-weight:1000;font-style:italic;text-shadow:0 3px #16105b}#fr-close{border:2px solid #fff;border-radius:10px;padding:7px 12px;background:#ff694f;color:#fff;font-weight:1000}#fr-wallet{display:flex;gap:8px;margin:8px 0}#fr-wallet span{flex:1;text-align:center;background:#111a52;border:2px solid #7ccfff;border-radius:10px;padding:8px;font-weight:1000}#fr-tabs{display:flex;gap:6px;overflow:auto;margin:9px 0}#fr-tabs button{flex:1;min-width:max-content;border:2px solid #8e8cff;border-radius:9px;padding:8px;background:#29206e;color:white;font-weight:900}#fr-tabs button.active{background:#ffca28;color:#2a155e}#fr-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(122px,1fr));gap:9px}.fr-card{min-width:0;text-align:center;padding:9px 7px;border:3px solid #6fc8ff;border-radius:14px;background:linear-gradient(160deg,#5937b9,#241c76);box-shadow:0 5px 0 #140c4d;cursor:pointer}.fr-card.epic{border-color:#ff70dc;background:linear-gradient(160deg,#8c32b7,#36106e)}.fr-card.legendary,.fr-card.mythic{border-color:#ffd65a;background:linear-gradient(160deg,#c45a26,#57207c)}.fr-avatar{width:76px;height:112px;margin:0 auto 4px;position:relative;filter:drop-shadow(0 5px 2px #0008);transform:translateZ(0)}.fr-avatar .head{position:absolute;z-index:4;left:24px;top:4px;width:29px;height:30px;border-radius:44% 44% 42% 42%;background:linear-gradient(135deg,#ffd0a7,#d98b62);border:2px solid #ffffffaa;box-shadow:inset -5px -4px 0 #0002}.fr-avatar .hair{position:absolute;z-index:5;left:24px;top:1px;width:29px;height:10px;border-radius:60% 60% 25% 25%;background:var(--accent);border:1px solid #ffffff88}.fr-avatar .eyes{position:absolute;z-index:6;left:31px;top:16px;width:4px;height:5px;border-radius:50%;background:#172044;box-shadow:11px 0 #172044}.fr-avatar .body{position:absolute;z-index:3;left:19px;top:34px;width:40px;height:37px;border-radius:12px 12px 9px 9px;background:linear-gradient(110deg,var(--skin),var(--accent),var(--skin));border:2px solid #ffffff99;box-shadow:inset -6px -4px 0 #0002}.fr-avatar .arm{position:absolute;z-index:2;top:38px;width:12px;height:31px;border-radius:9px;background:linear-gradient(90deg,#d98b62,#ffd0a7);border:1px solid #ffffff77}.fr-avatar .arm.left{left:9px;transform:rotate(9deg)}.fr-avatar .arm.right{right:9px;transform:rotate(-9deg)}.fr-avatar .leg{position:absolute;z-index:2;top:68px;width:14px;height:27px;border-radius:5px 5px 7px 7px;background:linear-gradient(90deg,#233b91,#5279e8);border:1px solid #ffffff77}.fr-avatar .leg.left{left:24px}.fr-avatar .leg.right{right:24px}.fr-avatar .shoe{position:absolute;z-index:3;top:91px;width:19px;height:10px;border-radius:5px 7px 4px 4px;background:#342b45;border-bottom:3px solid var(--accent)}.fr-avatar .shoe.left{left:20px}.fr-avatar .shoe.right{right:20px}.fr-avatar[data-skin="4"] .hair,.fr-avatar[data-skin="15"] .hair{height:17px;clip-path:polygon(0 100%,8% 0,28% 65%,50% 0,72% 65%,92% 0,100% 100%)}.fr-avatar[data-skin="14"] .hair{height:15px;background:#20213c}.fr-avatar[data-skin="20"] .hair,.fr-avatar[data-skin="21"] .hair,.fr-avatar[data-skin="24"] .hair,.fr-avatar[data-skin="25"] .hair{height:24px;top:-4px;border-radius:35% 35% 20% 20%;background:var(--accent)}.fr-avatar[data-skin="18"] .hair,.fr-avatar[data-skin="27"] .hair,.fr-avatar[data-skin="30"] .hair{height:20px;top:-2px;border-radius:50% 50% 15% 15%;background:var(--accent)}.fr-avatar[data-skin="9"] .body,.fr-avatar[data-skin="16"] .body,.fr-avatar[data-skin="31"] .body{box-shadow:0 0 9px var(--accent),inset -6px -4px 0 #0002}.fr-card b{display:block;font-size:13px}.fr-card b{display:block;font-size:13px}.fr-rarity{font-size:10px;font-weight:1000;letter-spacing:1px;color:#ffe36c;margin:3px}.fr-card small{font-size:11px;margin:2px 0 7px;color:#e3dcff}.fr-action{width:100%;border:2px solid #fff;border-radius:9px;padding:8px 5px;background:#ffc928;color:#27145d;font-weight:1000}.fr-action:disabled{background:#28c68b;color:#063d38}.fr-info{margin:9px 0;padding:10px;border-radius:11px;background:#11194e;font-size:12px;font-weight:700;line-height:1.5}.fr-calendar{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.fr-day{min-height:58px;border:2px solid #6cc9ff;border-radius:9px;background:linear-gradient(145deg,#2bba7d,#147b9e);color:white;font-weight:1000;padding:5px 2px;text-align:center}.fr-day.done{background:linear-gradient(145deg,#e2a02d,#ce5b35)}.fr-day.lock{opacity:.45;background:#25215f}.fr-day span{display:block;font-size:10px;margin-top:3px}.fr-claim{width:100%;margin:10px 0;border:2px solid #fff;border-radius:11px;padding:11px;background:#ffc928;color:#28145d;font-weight:1000}.fr-progress{height:13px;background:#100b42;border:2px solid #9ddcff;border-radius:12px;overflow:hidden;margin:8px 0}.fr-progress i{display:block;height:100%;background:linear-gradient(90deg,#2de4a4,#ffdc45)}.fr-tier,.fr-club{display:flex;align-items:center;gap:9px;padding:9px;margin:7px 0;border:1px solid #6bbaff;border-radius:11px;background:#20206b}.fr-tier strong{display:grid;place-items:center;background:#ffca28;color:#28145d;border-radius:8px;width:38px;height:38px}.fr-tier div{flex:1}.fr-tier button,.fr-club button{border:0;border-radius:8px;padding:8px;background:#ffc928;color:#26135b;font-weight:1000}.fr-input{width:100%;box-sizing:border-box;border:2px solid #8ad7ff;border-radius:10px;padding:10px;background:#17134f;color:white;font:700 14px system-ui;margin:5px 0}@media(max-width:420px){#fr-box{padding:10px}#fr-head{margin:-10px -10px 9px;padding:10px}.fr-day{min-height:53px;font-size:12px}}';document.head.appendChild(s)}
function buildPanel(){css();const p=document.createElement('div');p.id='fr-panel';p.innerHTML='<div id="fr-box"><div id="fr-head"><div id="fr-title">CHARACTER COLLECTION</div><button id="fr-close">✕</button></div><div id="fr-wallet"></div><div id="fr-tabs"></div><div id="fr-content"></div></div>';document.body.append(p);p.addEventListener('click',e=>{if(e.target===p)close()});document.getElementById('fr-close').onclick=close}
function updateWallet(){const w=document.getElementById('fr-wallet');if(w)w.innerHTML='<span>🪙 '+fmt(wallet.coins)+' COINS</span><span>💎 '+fmt(wallet.gems)+' DIAMONDS</span>';const a=document.querySelector('.currency.coin b'),b=document.querySelector('.currency.gem b');if(a)a.textContent=fmt(wallet.coins);if(b)b.textContent=fmt(wallet.gems)}
let page='skins',filter='all';
function open(p){page=p;document.getElementById('fr-panel').classList.add('open');render()}
function close(){document.getElementById('fr-panel').classList.remove('open')}
function setTabs(arr){const t=document.getElementById('fr-tabs');t.innerHTML=arr.map(x=>'<button data-filter="'+x[0]+'" class="'+(filter===x[0]?'active':'')+'">'+x[1]+'</button>').join('');t.querySelectorAll('button').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;render()})}
function button(label,fn,disabled){const b=document.createElement('button');b.className='fr-action';b.textContent=label;b.disabled=!!disabled;b.onclick=fn;return b}
function renderSkins(){
 setTabs([['all','ALL'],['owned','OWNED'],['common','COMMON'],['rare','RARE'],['epic','EPIC'],['legendary','LEGENDARY']]);
 const root=document.getElementById('fr-content');
 root.innerHTML='<div class="fr-info">12 UNIQUE CHARACTERS · Tap a card to preview the 3D model on the lobby stage. Unlock with coins, then equip it.</div><div id="fr-grid"></div><div class="fr-info" id="fr-info">Selected preview appears on the lobby character. Your collection saves on this device.</div>';
 const grid=document.getElementById('fr-grid');
 skins.filter(s=>filter==='owned'?owned.includes(s.id):filter==='all'?true:s.rarity.toLowerCase()===filter).forEach(s=>{
  const card=document.createElement('div');card.className='fr-card '+s.rarity.toLowerCase();
  const av=document.createElement('div');av.className='fr-avatar';av.dataset.skin=String(s.id);av.style.setProperty('--skin',hex(s.color));av.style.setProperty('--accent',hex((s.color^0x55aaff)&0xffffff));
  av.innerHTML='<i class="head"></i><i class="hair"></i><i class="eyes"></i><i class="body"></i><i class="arm left"></i><i class="arm right"></i><i class="leg left"></i><i class="leg right"></i><i class="shoe left"></i><i class="shoe right"></i>';
  const name=document.createElement('b');name.textContent=s.name;
  const rarity=document.createElement('div');rarity.className='fr-rarity';rarity.textContent=s.rarity;
  const cost=document.createElement('small');cost.textContent=s.cost===0?'STARTER':('🪙 '+fmt(s.cost)+' COINS');
  const has=owned.includes(s.id),selected=typeof mySkinId!=='undefined'&&mySkinId===s.id;
  card.onclick=()=>{mySkinId=s.id;myColor=s.color;if(typeof rebuildPlayer==='function')rebuildPlayer();const info=document.getElementById('fr-info');if(info)info.textContent='3D PREVIEW: '+s.name+' · '+s.rarity+'. Unlock or Equip to save this character.'};
  const act=button(has?(selected?'EQUIPPED':'EQUIP'):'UNLOCK',e=>{
   e.stopPropagation();
   if(!has){if(wallet.coins<s.cost){const info=document.getElementById('fr-info');if(info)info.textContent='Not enough coins yet. Complete races and daily rewards to earn more.';return}wallet.coins-=s.cost;owned.push(s.id)}
   mySkinId=s.id;myColor=s.color;
   try{localStorage.setItem('fr_skin',String(s.id));localStorage.setItem('fr_col',String(s.color))}catch(e){}
   if(typeof rebuildPlayer==='function')rebuildPlayer();save();render();
  },selected);
  card.append(av,name,rarity,cost,act);grid.append(card);
 });
}
function renderDaily(){setTabs([]);const now=new Date(),day=now.getDate(),today=now.getFullYear()+'-'+now.getMonth()+'-'+day,done=localStorage.getItem(K.daily)===today,coins=50+day*5,gems=day%7===0?3:0;const root=document.getElementById('fr-content');root.innerHTML='<div class="fr-info">🎁 DAILY REWARDS · Log in each day to collect your reward.</div><div class="fr-calendar">'+Array.from({length:25},(_,i)=>'<div class="fr-day '+(i+1<day?'done':i+1>day?'lock':'')+'">DAY '+(i+1)+'<span>'+(i%7===6?'💎 3':'🪙 '+(50+(i+1)*5))+'</span></div>').join('')+'</div><button class="fr-claim" id="fr-claim">'+(done?'CLAIMED TODAY':'🎁 CLAIM TODAY\'S REWARD')+'</button><div class="fr-info" id="fr-daily-status">'+(done?'Today\'s reward has already been collected.':'Today\'s reward: '+(gems?'💎 '+gems+' diamonds':'🪙 '+coins+' coins'))+'</div><div class="fr-info">Your daily reward progress is saved on this device.</div>';const claim=document.getElementById('fr-claim');claim.disabled=done;claim.onclick=()=>{if(localStorage.getItem(K.daily)===today)return;wallet.coins+=coins;wallet.gems+=gems;localStorage.setItem(K.daily,today);save();render()}}
function renderPass(){setTabs([]);const tier=Math.min(20,Math.floor(xp/100)),root=document.getElementById('fr-content');root.innerHTML='<div class="fr-info">⭐ PARTY PASS · Race complete karo, XP kamao aur rewards unlock karo.<br>XP: '+xp+' / 2000</div><div class="fr-progress"><i style="width:'+Math.min(100,xp/20)+'%"></i></div><div id="fr-tiers"></div><div class="fr-info">Har race complete karne par 100 XP milte hain.</div>';const box=document.getElementById('fr-tiers');for(let n=1;n<=20;n++){const gem=n%5===0,reward=gem?5:100+n*10,row=document.createElement('div');row.className='fr-tier';const no=document.createElement('strong');no.textContent=n;const label=document.createElement('div');label.innerHTML='<b>LEVEL '+n+'</b><br><small>'+(gem?'💎 '+reward+' diamonds':'🪙 '+reward+' coins')+'</small>';const claim=document.createElement('button');claim.textContent=claimed.includes(n)?'CLAIMED':n<=tier?'CLAIM':'LOCKED';claim.disabled=n>tier||claimed.includes(n);claim.onclick=()=>{if(gem)wallet.gems+=reward;else wallet.coins+=reward;claimed.push(n);save();render()};row.append(no,label,claim);box.append(row)}}
function renderClubs(){setTabs([]);const root=document.getElementById('fr-content');root.innerHTML='<div class="fr-info">🏆 CLUBS · Create Club ya available club join karo.<br>Abhi clubs ka local demo hai; online shared clubs server update ke baad connect honge.</div><input class="fr-input" id="fr-club-name" maxlength="18" placeholder="Club name (3–18 letters)"><button class="fr-claim" id="fr-create">＋ CREATE CLUB</button><div id="fr-club-list"></div>';document.getElementById('fr-create').onclick=()=>{const name=document.getElementById('fr-club-name').value.trim();if(name.length<3){document.getElementById('fr-club-name').placeholder='At least 3 letters chahiye';return}if(clubs.some(c=>c.name.toLowerCase()===name.toLowerCase()))return;if(clubs.length<20)clubs.unshift({name,members:1,joined:true,score:0});save();render()};const list=document.getElementById('fr-club-list');clubs.forEach(c=>{const row=document.createElement('div');row.className='fr-club';const b=document.createElement('b');b.textContent='🏅 '+c.name;const small=document.createElement('small');small.textContent=' · '+c.members+'/50 MEMBERS · '+c.score+' POINTS';const join=document.createElement('button');join.textContent=c.joined?'JOINED':'JOIN';join.disabled=!!c.joined;join.onclick=()=>{c.joined=true;c.members=Math.min(50,c.members+1);save();render()};row.append(b,small,join);list.append(row)})}
function renderCosmetics(which){setTabs([]);const arr=which==='victory'?victories:trails,has=which==='victory'?ownedV:ownedT,selected=which==='victory'?victory:trail,root=document.getElementById('fr-content');root.innerHTML='<div class="fr-info">'+(which==='victory'?'🎉 VICTORY ANIMATIONS · Finish ke baad apna celebration choose karo.':'👣 FOOTSTEPS · Race mein apna trail choose karo.')+'</div><div id="fr-grid"></div>';arr.forEach(x=>{const card=document.createElement('div');card.className='fr-card '+(x.rarity||'RARE').toLowerCase();const av=document.createElement('div');av.className='fr-avatar';av.style.setProperty('--skin',which==='victory'?'#ffc928':hex(x.color));av.style.setProperty('--accent','#ff75d1');av.innerHTML='<i class="head"></i><i class="hair"></i><i class="eyes"></i><i class="body"></i><i class="arm left"></i><i class="arm right"></i><i class="leg left"></i><i class="leg right"></i><i class="shoe left"></i><i class="shoe right"></i>';const n=document.createElement('b');n.textContent=x.name;const cost=document.createElement('small');cost.textContent=x.cost===0?'FREE':(x.currency==='gems'?'💎 ':'🪙 ')+x.cost;const own=has.includes(x.id),sel=selected===x.id;const act=button(sel?'EQUIPPED':own?'EQUIP':'UNLOCK',()=>{if(!own){if(x.currency==='gems'?wallet.gems<x.cost:wallet.coins<x.cost)return;if(x.currency==='gems')wallet.gems-=x.cost;else wallet.coins-=x.cost;has.push(x.id)}if(which==='victory')victory=x.id;else trail=x.id;save();render()},sel);card.append(av,n,cost,act);document.getElementById('fr-grid').append(card)})}
function render(){updateWallet();document.getElementById('fr-title').textContent=({skins:'CHARACTER COLLECTION',daily:'DAILY REWARDS',pass:'PARTY PASS',clubs:'CLUBS',victory:'VICTORY ANIMATIONS',trails:'FOOTSTEPS'})[page];if(page==='skins')renderSkins();else if(page==='daily')renderDaily();else if(page==='pass')renderPass();else if(page==='clubs')renderClubs();else renderCosmetics(page)}
function award(){wallet.coins+=100;xp=Math.min(2000,xp+100);save();updateWallet()}
let lastStep=0,particles=[];
function step(pos,on,speed,time){if(!on||speed<2||time-lastStep<.2)return;lastStep=time;const colors={puff:0xffffff,spark:0x4cc9f0,confetti:0xffc928,flame:0xff6b35},mesh=new THREE.Mesh(new THREE.SphereGeometry(.09,7,6),new THREE.MeshBasicMaterial({color:colors[trail]||0xffffff,transparent:true,opacity:.9}));mesh.position.set(pos.x+(Math.random()-.5)*.35,.12,pos.z+.45);scene.add(mesh);particles.push({mesh,life:.5})}
function tickParticles(dt){particles=particles.filter(p=>{p.life-=dt;p.mesh.position.y+=dt*.6;p.mesh.material.opacity=Math.max(0,p.life*1.8);if(p.life<=0){scene.remove(p.mesh);p.mesh.geometry.dispose();p.mesh.material.dispose();return false}return true})}
window.frOnStep=step;window.frUpdateParticles=tickParticles;window.frOnFinish=()=>{award();window.frVictoryPose=victory;const tag=document.createElement('div');tag.textContent='🏆 '+({wave:'WINNER!',spin:'VICTORY SPIN!',super:'SUPER POSE!',star:'STAR BURST!'}[victory]||'WINNER!')+'  +100 COINS';tag.style.cssText='position:fixed;z-index:18;left:50%;top:22%;transform:translateX(-50%);padding:13px 20px;border:3px solid white;border-radius:16px;background:linear-gradient(90deg,#ffb923,#ff4e9b);color:#32105f;font:1000 19px system-ui;box-shadow:0 7px 0 #542080;pointer-events:none;white-space:nowrap';document.body.append(tag);setTimeout(()=>tag.remove(),2200)};
function nav(){const host=document.querySelector('#menu');if(!host||document.getElementById('fr-nav'))return;const n=document.createElement('div');n.id='fr-nav';n.innerHTML='<button data-p="skins">🎨 CUSTOMIZE</button><button data-p="daily">🎡 LUCKY SPIN <i class="fr-alert">!</i></button><button data-p="skins">🛍️ SHOP</button><button data-p="friends">👥 PLAY WITH FRIENDS</button>';host.append(n);n.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(b.dataset.p==='friends'){host.classList.toggle('friends-open');return}filter='all';open(b.dataset.p)})}
function init(){css();buildPanel();nav();updateWallet()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.frAwardRace=award;
window.frOpenCollection=()=>{filter='all';open('skins')};
window.frOpenDailySpin=()=>open('daily');

/* Use the procedural character meshes defined in index.html. */
try{
  myGender=localStorage.getItem('fr_gender')==='female'?'female':'male';
  const sid=Number(localStorage.getItem('fr_skin')||0);
  if(Number.isInteger(sid)&&sid>=0&&sid<=11){mySkinId=sid;const found=skins.find(s=>s.id===sid);if(found){myColor=found.color;if(typeof rebuildPlayer==='function')rebuildPlayer()}}
}catch(e){}
function hideGenderToggle(){
  const gender=document.querySelector('.gender-pick');if(gender)gender.style.display='none';
  const oldGrid=document.getElementById('skin-grid');if(oldGrid)oldGrid.style.display='none';
  const labels=[...document.querySelectorAll('#menu .profile-label')];labels.forEach(x=>{if(/CHOOSE YOUR SKIN/i.test(x.textContent))x.style.display='none'});
}
hideGenderToggle();
const premiumStyle=document.createElement('style');
premiumStyle.textContent=`
#menu .home-card{background:linear-gradient(145deg,#182d78ee,#3520a5ee 58%,#5b20a0ee)!important;border:2px solid #9deaff!important;box-shadow:0 14px 0 #151052,0 22px 50px #08052c88!important;border-radius:24px!important}
#menu .home-brand h1{color:#fff!important;text-shadow:0 4px 0 #ffb928,0 8px 0 #141052!important;letter-spacing:-2px}
#menu .home-kicker,#menu .profile-label,#menu .home-section{color:#ffe36c!important}
#menu .currency{border:2px solid #7de5ff!important;box-shadow:0 4px 0 #101044!important}
#menu .home-play{background:linear-gradient(100deg,#ffe044,#ff9e1c)!important;color:#29145c!important;border:3px solid white!important;box-shadow:0 7px 0 #9b5412!important}
#fr-nav{bottom:max(9px,env(safe-area-inset-bottom))!important}
#fr-panel{backdrop-filter:blur(8px);justify-content:flex-end!important;background:linear-gradient(90deg,#10105a08 0%,#10105a22 32%,#100b50eF 45%,#100b50f5 100%)!important}#fr-box{width:min(64vw,820px)!important;height:min(94vh,820px)!important;margin-left:auto!important;background:linear-gradient(145deg,#273bafeF,#32148ef5 55%,#5513a6f5)!important}@media(max-width:650px){#fr-panel{justify-content:center!important;background:#160b50dd!important}#fr-box{width:96vw!important;height:92vh!important;margin:0!important}}#splash{background:radial-gradient(ellipse at 50% 35%,#5deaff 0%,#3861df 36%,#26136f 72%,#140b45 100%)!important;overflow:hidden}#splash:before{content:'✦   ✧     ✦       ✧    ✦';position:absolute;inset:8% 0 auto;text-align:center;font-size:clamp(24px,6vw,54px);letter-spacing:18px;color:#fff9;animation:frSparkle 3s ease-in-out infinite alternate}#splash .splash-logo{color:#fff!important;text-shadow:0 5px 0 #ffb928,0 10px 0 #1a145b!important;filter:drop-shadow(0 10px 25px #08052c88)}#splash .load-track{background:#17124f99!important}#splash #loadfill{background:linear-gradient(90deg,#ffe65b,#ff8d32,#ff4c9a)!important}@keyframes frSparkle{from{opacity:.35;transform:translateY(0)}to{opacity:1;transform:translateY(9px)}}
`;
document.head.appendChild(premiumStyle);
/* WebAudio starts on the first user gesture (mobile browsers block autoplay). */
let musicCtx=null,musicTimer=null,musicMode='off',musicStep=0;
function stopMusic(){if(musicTimer){clearTimeout(musicTimer);musicTimer=null}if(musicCtx){try{musicCtx.close()}catch(e){}musicCtx=null}musicMode='off'}
function startMusic(mode){
  if(localStorage.getItem('fr_music_muted')==='1')return;
  if(musicMode===mode&&musicCtx)return;
  stopMusic();musicMode=mode;
  try{
    musicCtx=new(window.AudioContext||window.webkitAudioContext)();
    const ctx=musicCtx,master=ctx.createGain(),compressor=ctx.createDynamicsCompressor();
    master.gain.value=mode==='intro'?.095:.052;
    compressor.threshold.value=-22;compressor.knee.value=18;compressor.ratio.value=3;compressor.attack.value=.008;compressor.release.value=.18;
    master.connect(compressor);compressor.connect(ctx.destination);
    const melody=[659.25,783.99,987.77,783.99,587.33,659.25,783.99,659.25,523.25,659.25,783.99,987.77,880,783.99,659.25,587.33];
    const bass=[130.81,130.81,174.61,174.61,196,196,146.83,146.83];
    const chords=[[261.63,329.63,392],[349.23,440,523.25],[392,493.88,587.33],[293.66,369.99,440]];
    const stepMs=mode==='intro'?170:210;
    function tone(freq,when,duration,volume,type='triangle',endFreq){
      const o=ctx.createOscillator(),g=ctx.createGain();
      o.type=type;o.frequency.setValueAtTime(freq,when);
      if(endFreq)o.frequency.exponentialRampToValueAtTime(endFreq,when+duration);
      g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(volume,when+.012);
      g.gain.exponentialRampToValueAtTime(.0001,when+duration);
      o.connect(g);g.connect(master);o.start(when);o.stop(when+duration+.02);
    }
    function kick(when){const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(125,when);o.frequency.exponentialRampToValueAtTime(48,when+.13);g.gain.setValueAtTime(.24,when);g.gain.exponentialRampToValueAtTime(.001,when+.15);o.connect(g);g.connect(master);o.start(when);o.stop(when+.16)}
    function hat(when,vol=.035){const n=ctx.createBufferSource(),buf=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.045),ctx.sampleRate),d=buf.getChannelData(0);for(let j=0;j<d.length;j++)d[j]=Math.random()*2-1;n.buffer=buf;const f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=6500;const g=ctx.createGain();g.gain.setValueAtTime(vol,when);g.gain.exponentialRampToValueAtTime(.001,when+.045);n.connect(f);f.connect(g);g.connect(master);n.start(when)}
    function clap(when){for(let j=0;j<3;j++)hat(when+j*.012,.055)}
    function play(){
      if(!musicCtx||musicMode!==mode)return;
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
      const t=ctx.currentTime+.025,step=musicStep%16,beat=step%4===0;
      if(step===0||step===8)kick(t);
      if(step===4||step===12)clap(t);
      if(step%2===0)hat(t,step%4===2?.025:.04);
      if(step%2===0){const note=melody[(musicStep/2|0)%melody.length];tone(note,t,.19,.075,'triangle');tone(note*2,t,.11,.018,'sine')}
      if(beat){const bn=bass[(musicStep/4|0)%bass.length];tone(bn,t,.32,.11,'sawtooth',bn*.96)}
      if(step===0||step===8){const chord=chords[(musicStep/8|0)%chords.length];chord.forEach((hz,k)=>tone(hz,t+.015,.48,.018,'sine'))}
      musicStep++;musicTimer=setTimeout(play,stepMs);
    }
    play();
  }catch(e){musicMode='off'}
}
const splash=document.getElementById('splash');
if(splash)splash.addEventListener('pointerdown',()=>startMusic('intro'),{passive:true});
const menu=document.getElementById('menu');
if(menu){
  menu.addEventListener('click',e=>{
    const id=e.target&&e.target.id;
    if(id==='play'||id==='quick'||id==='create'||id==='join')stopMusic();
  },true);
}
const observer=new MutationObserver(()=>{
  if(!menu)return;
  if(!menu.classList.contains('hide')&&!document.getElementById('fr-panel')?.classList.contains('open'))startMusic('lobby');
  else if(menu.classList.contains('hide'))stopMusic();
});
if(menu)observer.observe(menu,{attributes:true,attributeFilter:['class']});
const splashNode=document.getElementById('splash');
if(splashNode)new MutationObserver(()=>{if(splashNode.classList.contains('hide')&&menu&&!menu.classList.contains('hide'))startMusic('lobby')}).observe(splashNode,{attributes:true,attributeFilter:['class']});
document.addEventListener('pointerdown',()=>{if(splashNode&&splashNode.classList.contains('hide')&&menu&&!menu.classList.contains('hide'))startMusic('lobby')},{passive:true});
document.getElementById('mute')?.addEventListener('click',()=>{
  const mutedNow=localStorage.getItem('fr_music_muted')==='1';
  localStorage.setItem('fr_music_muted',mutedNow?'0':'1');
  if(mutedNow)startMusic(menu&&!menu.classList.contains('hide')?'lobby':'intro');else stopMusic();
});
/* keep the lobby character gently alive while idle */
const oldParticles=window.frUpdateParticles;
window.frUpdateParticles=function(dt){if(oldParticles)oldParticles(dt);if(menu&&!menu.classList.contains('hide')&&typeof me!=='undefined'&&me){const t=performance.now()/1000;me.position.y+=Math.sin(t*2.1)*.0009;me.rotation.y+=dt*.12}};

})();

/* FALL RUSH lobby refresh v2: bright party-royale layout and readable character stage. */
(function(){
'use strict';
const font=document.createElement('link');font.rel='stylesheet';font.href='https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&display=swap';document.head.appendChild(font);
const style=document.createElement('style');style.id='fr-lobby-refresh-v2';
style.textContent=`
#menu{position:fixed!important;inset:0!important;padding:0!important;overflow:hidden!important;display:flex!important;align-items:stretch!important;justify-content:stretch!important;background:radial-gradient(ellipse at 50% 44%,#ffffff00 0%,#ffffff18 37%,#8a83ff55 72%,#563acb88 100%)!important;font-family:'Fredoka',system-ui,sans-serif!important}
#menu:before,#menu:after{content:"";position:absolute;pointer-events:none;border-radius:50%;filter:blur(1px);opacity:.78}
#menu:before{width:32vw;height:13vw;left:32%;top:14%;background:radial-gradient(ellipse,#fff 0 28%,transparent 30%),radial-gradient(ellipse at 55% 60%,#fff 0 30%,transparent 32%);background-size:60% 100%,70% 100%;background-repeat:no-repeat;animation:frCloud 18s linear infinite}
#menu:after{width:26vw;height:11vw;right:8%;bottom:20%;background:radial-gradient(ellipse,#ffffff 0 28%,transparent 30%),radial-gradient(ellipse at 55% 60%,#ffffff 0 30%,transparent 32%);background-size:60% 100%,70% 100%;background-repeat:no-repeat;opacity:.48;animation:frCloud 23s linear infinite reverse}
@keyframes frCloud{0%{transform:translateX(-12px)}50%{transform:translateX(18px)}100%{transform:translateX(-12px)}}
#menu>.home-card{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;display:block!important;overflow:hidden!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;color:#fff!important}
#menu .home-brand{position:absolute!important;left:50%!important;top:13px!important;transform:translateX(-50%)!important;z-index:4!important;text-align:center!important;pointer-events:none}
#menu .home-brand h1{font-size:clamp(26px,4vw,42px)!important;line-height:.85!important;color:#fff!important;text-shadow:0 3px 0 #5740b8,0 6px 0 #39298a!important;margin:0!important}
#menu .home-kicker{display:none!important}#menu .home-brand p{margin:5px!important;color:#3c347c!important;font-weight:700!important;font-size:12px!important}
#menu .currency-row{position:absolute!important;right:18px!important;top:14px!important;z-index:12!important;display:flex!important;gap:9px!important}
#menu .currency{min-width:102px!important;display:grid!important;grid-template-columns:26px 1fr!important;grid-template-rows:auto auto!important;align-items:center!important;gap:0 5px!important;padding:7px 12px!important;border:2px solid #fff!important;border-radius:18px!important;background:linear-gradient(145deg,#fff,#e6f7ff)!important;color:#3c2a86!important;box-shadow:0 4px 0 #4b3bb0!important}
#menu .currency span{grid-row:1/3;font-size:22px!important}#menu .currency b{font-size:16px!important;line-height:1.05}#menu .currency small{font-size:9px!important;font-weight:900!important;letter-spacing:1px}
#menu .profile-label{position:absolute!important;left:18px!important;top:16px!important;width:210px!important;z-index:12!important;margin:0!important;color:#fff!important;text-shadow:0 2px 3px #39298a!important;font-size:12px!important;letter-spacing:1px!important}
#menu #name{position:absolute!important;left:18px!important;top:39px!important;width:210px!important;z-index:12!important;padding:9px 12px!important;border:2px solid #fff!important;border-radius:14px!important;background:#fff!important;color:#35236f!important;font:600 15px 'Fredoka',sans-serif!important;box-shadow:0 4px 0 #5644bd!important}
#menu #sw,#menu .gender-pick,#menu #skin-grid,#menu .profile-label~.profile-label{display:none!important}
#menu #lname{position:absolute!important;right:22px!important;bottom:116px!important;z-index:11!important;width:min(31vw,330px)!important;display:block!important;margin:0!important;padding:8px 12px!important;border:2px solid #fff!important;border-radius:15px!important;background:linear-gradient(145deg,#fff,#e9faff)!important;color:#3b2d83!important;text-align:center!important;font:700 15px 'Fredoka',sans-serif!important;box-shadow:0 4px 0 #4d40ad!important}
#menu #lv{position:absolute!important;right:22px!important;bottom:153px!important;z-index:11!important;width:min(31vw,330px)!important;max-height:72px!important;overflow:auto!important;display:flex!important;flex-wrap:wrap!important;justify-content:center!important;gap:4px!important;margin:0!important;padding:5px!important;border:2px solid #fff!important;border-radius:14px!important;background:#5542c9dd!important}
#menu #lv button{font:600 10px 'Fredoka',sans-serif!important;padding:4px 7px!important;border-radius:9px!important}
#menu .home-play{position:absolute!important;right:22px!important;bottom:20px!important;width:min(31vw,330px)!important;min-height:62px!important;margin:0!important;padding:13px!important;border:3px solid #fff!important;border-radius:20px!important;background:linear-gradient(180deg,#ffe96a,#ff9e16)!important;color:#663600!important;font:700 clamp(24px,3.4vw,36px) 'Fredoka',sans-serif!important;letter-spacing:2px!important;text-shadow:0 1px #fff8!important;box-shadow:0 8px 0 #c45b09,0 12px 22px #39298a66!important;animation:frPlayPulse 1.8s ease-in-out infinite}
@keyframes frPlayPulse{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
#menu .home-section{position:absolute!important;right:22px!important;bottom:91px!important;width:min(31vw,330px)!important;margin:0!important;text-align:center!important;color:#fff!important;font-size:12px!important;text-shadow:0 2px 3px #4938a8!important}
#menu #quick{position:absolute!important;right:calc(22px + min(31vw,330px) + 10px)!important;bottom:20px!important;width:130px!important;z-index:12!important}
#menu #create,#menu .row,#menu #err,#menu>.home-card>small{display:none!important}
#fr-nav{position:absolute!important;left:16px!important;top:50%!important;bottom:auto!important;transform:translateY(-50%)!important;width:clamp(112px,15vw,175px)!important;max-width:none!important;display:flex!important;flex-direction:column!important;gap:10px!important;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;z-index:15!important}
#fr-nav button{min-height:48px!important;text-align:center!important;padding:10px 7px!important;border:2px solid #fff!important;border-radius:15px!important;background:linear-gradient(145deg,#ff73b5,#7954ed)!important;color:white!important;box-shadow:0 5px 0 #4630a0!important;font:700 clamp(11px,1.3vw,15px) 'Fredoka',sans-serif!important;text-shadow:0 2px 2px #40258a!important}
#fr-nav button:active{transform:translateY(3px)!important;box-shadow:0 2px 0 #4630a0!important}
#fr-panel{font-family:'Fredoka',system-ui,sans-serif!important}
@media(max-width:700px){
 #menu .home-brand{top:8px!important;left:50%!important}#menu .home-brand h1{font-size:25px!important}
 #menu .profile-label{left:9px!important;top:8px!important;width:125px!important;font-size:10px!important}
 #menu #name{left:9px!important;top:27px!important;width:125px!important;padding:6px 8px!important;font-size:12px!important}
 #menu .currency-row{right:7px!important;top:7px!important;gap:4px!important}
 #menu .currency{min-width:66px!important;padding:4px 6px!important;border-radius:12px!important;grid-template-columns:18px 1fr!important;gap:0 3px!important}
 #menu .currency span{font-size:16px!important}#menu .currency b{font-size:12px!important}#menu .currency small{font-size:7px!important}
 #fr-nav{left:7px!important;width:100px!important;gap:7px!important}
 #fr-nav button{min-height:39px!important;padding:7px 3px!important;font-size:10px!important;border-radius:12px!important}
 #menu #lv{right:8px!important;bottom:126px!important;width:35vw!important;max-height:58px!important}
 #menu #lname{right:8px!important;bottom:96px!important;width:35vw!important;font-size:11px!important;padding:6px!important}
 #menu .home-section{right:8px!important;bottom:73px!important;width:35vw!important;font-size:10px!important}
 #menu .home-play{right:8px!important;bottom:8px!important;width:35vw!important;min-height:55px!important;padding:8px!important;font-size:24px!important}
 #menu #quick{right:calc(8px + 35vw + 6px)!important;bottom:8px!important;width:86px!important;font-size:10px!important;padding:9px 4px!important}
}
@media(max-height:430px){
 #menu .home-brand{top:5px!important}#menu .home-brand h1{font-size:22px!important}
 #menu #lv{bottom:104px!important;max-height:48px!important}#menu #lname{bottom:76px!important}
 #menu .home-section{bottom:58px!important}#menu .home-play{bottom:5px!important;min-height:46px!important}
}
`;
document.head.appendChild(style);
const menu=document.getElementById('menu');
const addPlus=(sel,id,label)=>{const box=document.querySelector(sel);if(!box||document.getElementById(id))return;const b=document.createElement('button');b.id=id;b.type='button';b.textContent='+';b.title=label;b.style.cssText='position:absolute;right:-7px;top:-8px;width:23px;height:23px;border:2px solid white;border-radius:50%;background:#ff9e16;color:#fff;font:700 17px Fredoka;box-shadow:0 2px 0 #a95700;z-index:20';b.onclick=()=>{const nav=document.querySelector('#fr-nav button[data-p="skins"]');if(nav)nav.click()};box.style.position='relative';box.appendChild(b)};
addPlus('.currency.coin','fr-coins-plus','Open shop');addPlus('.currency.gem','fr-gems-plus','Open shop');
let lobbyStage=false,oldBg=null,oldFog=null,oldVisible=[],lobbyPodium=null;
function ensureLobbyPodium(){
 if(lobbyPodium||typeof THREE==='undefined'||typeof scene==='undefined')return;
 lobbyPodium=new THREE.Group();
 const gold=new THREE.MeshStandardMaterial({color:0xffcf45,metalness:.72,roughness:.22,emissive:0x4b2800,emissiveIntensity:.22});
 const purple=new THREE.MeshStandardMaterial({color:0x6248e8,metalness:.42,roughness:.28,emissive:0x21106d,emissiveIntensity:.35});
 const cyan=new THREE.MeshStandardMaterial({color:0x45e8ff,metalness:.55,roughness:.2,emissive:0x0088aa,emissiveIntensity:.55});
 const base=new THREE.Mesh(new THREE.CylinderGeometry(1.72,1.9,.28,48),purple);base.position.y=-.22;lobbyPodium.add(base);
 const top=new THREE.Mesh(new THREE.CylinderGeometry(1.55,1.72,.16,48),gold);top.position.y=-.04;lobbyPodium.add(top);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(1.64,.075,10,48),cyan);rim.rotation.x=Math.PI/2;rim.position.y=.045;lobbyPodium.add(rim);
 const inner=new THREE.Mesh(new THREE.TorusGeometry(1.28,.035,8,48),gold);inner.rotation.x=Math.PI/2;inner.position.y=.052;lobbyPodium.add(inner);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;const star=new THREE.Mesh(new THREE.OctahedronGeometry(.13,0),gold);star.position.set(Math.cos(a)*1.82,.18,Math.sin(a)*1.82);lobbyPodium.add(star)}
 const cloudMat=new THREE.MeshLambertMaterial({color:0xffffff});
 for(let i=0;i<5;i++){const c=new THREE.Group(),x=(i%2?1:-1)*(2.7+(i%3)*.55),y=1.2+(i%3)*.48,z=-1.8-(i%2)*.7;for(let j=0;j<4;j++){const puff=new THREE.Mesh(new THREE.IcosahedronGeometry(.48+(j%2)*.1,1),cloudMat);puff.position.set((j-1.5)*.36,Math.sin(j)*.13,0);c.add(puff)}c.position.set(x,y,z);lobbyPodium.add(c)}
 for(let i=0;i<4;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.3,14,10),new THREE.MeshLambertMaterial({color:[0xff568c,0xffd34b,0x4ce4d0,0x9c7bff][i]}));b.position.set(i%2?3.4:-3.4,1.9+(i%3)*.45,(i-1.5)*.6);lobbyPodium.add(b);const string=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.7,5),cloudMat);string.position.set(b.position.x,b.position.y-.48,b.position.z);lobbyPodium.add(string)}
 lobbyPodium.userData.glowRing=rim;
 lobbyPodium.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 scene.add(lobbyPodium);
}
function showLobbyStage(){
 if(lobbyStage||typeof scene==='undefined'||typeof me==='undefined')return;
 ensureLobbyPodium();if(lobbyPodium)lobbyPodium.visible=true;
 lobbyStage=true;oldBg=scene.background?scene.background.clone():null;oldFog=scene.fog?scene.fog.clone():null;oldVisible=[];
 if(typeof plats!=='undefined')plats.forEach(p=>{if(p.m){oldVisible.push([p.m,p.m.visible]);p.m.visible=false}});
 if(typeof obs!=='undefined')obs.forEach(o=>{if(o.m){oldVisible.push([o.m,o.m.visible]);o.m.visible=false}});
 scene.background=new THREE.Color(0x83dcff);scene.fog=new THREE.Fog(0x83dcff,70,190);
 me.position.set(0,0,0);me.visible=true;
}
function hideLobbyStage(){if(!lobbyStage)return;if(lobbyPodium)lobbyPodium.visible=false;if(oldBg)scene.background=oldBg;if(oldFog)scene.fog=oldFog;oldVisible.forEach(v=>v[0].visible=v[1]);lobbyStage=false}
window.frLobbyTick=(dt,time)=>{
 if(!lobbyStage||typeof me==='undefined')return;
 me.position.y=.025+Math.sin(time*2.1)*.035;
 me.rotation.y=Math.sin(time*.65)*.075;
 if(me.userData&&me.userData.isAnimatedGLB&&typeof setCharacterAnimation==='function')setCharacterAnimation(me,'idle');
 if(lobbyPodium&&lobbyPodium.userData.glowRing){
  const ring=lobbyPodium.userData.glowRing;
  ring.rotation.z+=dt*.35;
  if(ring.material&&ring.material.emissiveIntensity!==undefined)ring.material.emissiveIntensity=.42+Math.sin(time*2.4)*.18;
 }
};
if(menu)new MutationObserver(()=>{if(menu.classList.contains('hide'))hideLobbyStage();else showLobbyStage()}).observe(menu,{attributes:true,attributeFilter:['class']});
if(menu&&!menu.classList.contains('hide'))showLobbyStage();
if(menu){let dragging=false,lastX=0;menu.addEventListener('pointerdown',e=>{if(menu.classList.contains('hide')||e.clientX<innerWidth*.27||e.clientX>innerWidth*.73)return;dragging=true;lastX=e.clientX;menu.setPointerCapture?.(e.pointerId)});menu.addEventListener('pointermove',e=>{if(!dragging||menu.classList.contains('hide')||typeof me==='undefined')return;const dx=e.clientX-lastX;lastX=e.clientX;me.rotation.y+=dx*.012});['pointerup','pointercancel','lostpointercapture'].forEach(n=>menu.addEventListener(n,()=>dragging=false))}
const name=document.getElementById('name');if(name){name.addEventListener('input',()=>{const label=document.querySelector('#menu .profile-label');if(label)label.textContent='👑 PLAYER PROFILE'})}

/* Carnival lobby polish and podium stage */
(function(){
 const st=document.createElement('style');st.id='fr-carnival-polish';st.textContent=`
 #menu .home-card{background:linear-gradient(145deg,#ffffff0d,#6c4bff12)!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important}
 #menu .currency{border:2px solid #ffffffaa!important;border-radius:18px!important;background:linear-gradient(145deg,#ffb52f,#f36b36)!important;box-shadow:0 5px 0 #a94725,0 8px 18px #26105a55!important}
 #menu .currency.gem{background:linear-gradient(145deg,#55eaff,#5866f5)!important;box-shadow:0 5px 0 #2739a0,0 8px 18px #26105a55!important}
 #menu .home-play{border:3px solid #fff!important;border-radius:22px!important;background:linear-gradient(180deg,#fff06a 0%,#ffbd24 55%,#ff8b21 100%)!important;color:#55225b!important;text-shadow:0 1px #fff8!important;box-shadow:0 8px 0 #b45a12,0 12px 22px #28105b66!important;animation:frPlayPulse 1.8s ease-in-out infinite}
 #menu .home-play:active{transform:translateY(5px)!important;box-shadow:0 3px 0 #b45a12!important}
 #fr-nav button{border:2px solid #fff!important;border-radius:16px!important;background:linear-gradient(145deg,#ff7db7,#8055f1 70%)!important;box-shadow:0 6px 0 #40268d,0 9px 18px #20105266!important;font-family:'Trebuchet MS',system-ui,sans-serif!important}
 #fr-nav button:nth-child(2){background:linear-gradient(145deg,#ffca43,#ff7d35)!important;color:#51205a!important;box-shadow:0 6px 0 #a94a17,0 9px 18px #20105266!important}
 #fr-nav button:active{transform:translateY(4px)!important;box-shadow:0 2px 0 #40268d!important}
 .fr-alert{display:inline-grid;place-items:center;width:17px;height:17px;border-radius:50%;background:#ff3d59;color:white;font-style:normal;font-size:12px;box-shadow:0 2px 0 #9d1937;animation:frAlert 1s ease-in-out infinite}
 @keyframes frAlert{50%{transform:scale(1.2) rotate(10deg)}}
 #menu.friends-open #create,#menu.friends-open .row,#menu.friends-open #err{display:flex!important;position:absolute!important;right:22px!important;bottom:150px!important;width:min(31vw,330px)!important;z-index:14!important}
 #menu.friends-open .row{bottom:95px!important;display:flex!important}
 #menu.friends-open #err{bottom:70px!important;display:block!important}
 #menu.friends-open #quick{bottom:20px!important}
 #menu .profile-label:before{content:'👑 ';color:#ffe36a}
 #menu .home-section{color:#fff!important;text-shadow:0 2px 4px #28105a!important}
 `;
 document.head.appendChild(st);
})();
})();

/* FALL RUSH tournaments + compact left-side lobby menu. */
(function(){
  'use strict';
  const css=document.createElement('style');
  css.id='fr-tournaments-compact-style';
  css.textContent=`
    #fr-nav{left:clamp(8px,1.8vw,20px)!important;right:auto!important;top:55%!important;bottom:auto!important;transform:translateY(-42%)!important;width:clamp(96px,12vw,148px)!important;max-width:148px!important;display:flex!important;flex-direction:column!important;gap:5px!important;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;z-index:15!important}
    #fr-nav button{width:100%!important;min-height:34px!important;padding:6px 4px!important;font-size:clamp(9px,1.05vw,12px)!important;line-height:1.1!important;border-radius:11px!important;box-shadow:0 3px 0 #40268d!important}
    #fr-nav #fr-tournaments{background:linear-gradient(145deg,#ffe36a,#ff922b)!important;color:#54245a!important;text-shadow:none!important;box-shadow:0 3px 0 #a94a17!important;border-color:#fff!important}
    #menu .profile-label{left:12px!important;top:15vh!important;width:clamp(100px,15vw,190px)!important;font-size:clamp(9px,1vw,12px)!important}
    #menu #name{left:12px!important;top:calc(15vh + 22px)!important;width:clamp(100px,15vw,190px)!important;padding:6px 9px!important;font-size:clamp(11px,1.1vw,14px)!important}
    #menu .home-play{right:calc(env(safe-area-inset-right,0px) + 12px)!important;bottom:calc(env(safe-area-inset-bottom,0px) + 12px)!important;width:clamp(125px,31vw,250px)!important;min-height:48px!important;padding:9px 10px!important;font-size:clamp(18px,2.5vw,27px)!important;box-sizing:border-box!important}
    #menu #quick{right:calc(env(safe-area-inset-right,0px) + clamp(140px,34vw,265px))!important;bottom:calc(env(safe-area-inset-bottom,0px) + 12px)!important;width:clamp(84px,17vw,125px)!important;min-height:44px!important;padding:8px 5px!important;box-sizing:border-box!important}
    #menu .home-section{right:calc(env(safe-area-inset-right,0px) + 12px)!important;bottom:calc(env(safe-area-inset-bottom,0px) + 66px)!important;width:clamp(125px,31vw,250px)!important}
    #fr-tournament-modal{position:fixed;inset:0;z-index:80;display:none;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;background:#100b38d9;backdrop-filter:blur(7px);font-family:system-ui,sans-serif}
    #fr-tournament-modal.open{display:flex}
    #fr-tournament-card{width:min(94vw,520px);max-height:86dvh;overflow:auto;border:3px solid #ffe28a;border-radius:22px;padding:16px;color:#fff;background:linear-gradient(145deg,#34206f,#602b9f 58%,#a54c3c);box-shadow:0 10px 0 #201047,0 18px 45px #0007}
    #fr-tournament-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}
    #fr-tournament-head h2{margin:0;font-size:clamp(21px,5vw,29px);color:#ffe36a;text-shadow:0 3px #4a236d}
    #fr-tournament-close{border:2px solid #fff;border-radius:10px;padding:8px 13px;background:#ff7444;color:#fff;font-weight:900}
    .fr-tournament-item{margin:9px 0;padding:12px;border:1px solid #ffffff55;border-radius:14px;background:#ffffff18}
    .fr-tournament-item strong{display:block;font-size:16px;color:#fff}
    .fr-tournament-item p{margin:5px 0 0;font-size:12px;line-height:1.4;color:#f4eaff}
    .fr-tournament-status{display:inline-block;margin-top:8px;padding:4px 9px;border-radius:20px;background:#ffe36a;color:#54245a;font-size:10px;font-weight:1000;letter-spacing:.6px}
    #fr-tournament-note{font-size:11px;line-height:1.4;color:#f2e9ff;opacity:.9;margin:12px 2px 0}
    @media(max-width:700px){#fr-nav{left:7px!important;width:clamp(88px,23vw,106px)!important;gap:4px!important}#fr-nav button{min-height:31px!important;padding:5px 3px!important;font-size:9px!important}#menu .profile-label{left:8px!important;top:14vh!important;width:100px!important}#menu #name{left:8px!important;top:calc(14vh + 19px)!important;width:100px!important}#menu .home-play{right:calc(env(safe-area-inset-right,0px) + 8px)!important;bottom:calc(env(safe-area-inset-bottom,0px) + 8px)!important;width:34vw!important;min-width:112px!important;min-height:46px!important;font-size:20px!important}#menu #quick{right:calc(env(safe-area-inset-right,0px) + 35vw + 10px)!important;bottom:calc(env(safe-area-inset-bottom,0px) + 8px)!important;width:86px!important;font-size:10px!important}#menu .home-section{right:calc(env(safe-area-inset-right,0px) + 8px)!important;bottom:calc(env(safe-area-inset-bottom,0px) + 58px)!important;width:34vw!important}}
    @media(max-height:430px){#fr-nav{top:53%!important;gap:3px!important}#fr-nav button{min-height:29px!important;padding:4px 2px!important}#menu .profile-label{top:12vh!important}#menu #name{top:calc(12vh + 19px)!important}#menu .home-play,#menu #quick{bottom:calc(env(safe-area-inset-bottom,0px) + 6px)!important}}
  `;
  document.head.appendChild(css);
  function openTournament(){const m=document.getElementById('fr-tournament-modal');if(m)m.classList.add('open')}
  function closeTournament(){const m=document.getElementById('fr-tournament-modal');if(m)m.classList.remove('open')}
  function install(){
    const nav=document.getElementById('fr-nav');
    if(nav&&!document.getElementById('fr-tournaments')){
      const b=document.createElement('button');b.id='fr-tournaments';b.type='button';b.textContent='🏆 TOURNAMENTS';b.addEventListener('click',openTournament);nav.appendChild(b);
    }
    if(!document.getElementById('fr-tournament-modal')){
      const m=document.createElement('div');m.id='fr-tournament-modal';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-labelledby','fr-tournament-title');
      m.innerHTML='<div id="fr-tournament-card"><div id="fr-tournament-head"><h2 id="fr-tournament-title">🏆 TOURNAMENTS</h2><button id="fr-tournament-close" type="button">CLOSE ✕</button></div><div class="fr-tournament-item"><strong>🌈 Sky Dash Sprint</strong><p>Solo obstacle-race practice. Play now and try to beat your own finish time. No entry fee.</p><span class="fr-tournament-status">PLAYABLE · SOLO PRACTICE</span><button id="fr-sky-dash-play" type="button" style="display:block;width:100%;margin-top:10px;padding:11px;border:2px solid #fff;border-radius:12px;background:#ffe36a;color:#54245a;font-weight:1000">▶ PLAY SKY DASH SPRINT</button></div><div class="fr-tournament-item"><strong>🏆 FALL RUSH MULTIPLAYER CUP</strong><p>Join 5–7 real players. One race decides the podium and coin rewards.</p><span class="fr-tournament-status">5–7 PLAYERS · LIVE MATCHMAKING</span><button id="fr-join-tournament" type="button" style="display:block;width:100%;margin-top:10px;padding:12px;border:2px solid #fff;border-radius:12px;background:linear-gradient(90deg,#35d6b2,#2196d2);color:#fff;font-weight:1000">🏁 JOIN MULTIPLAYER TOURNAMENT</button><div style="font-size:11px;margin-top:8px;line-height:1.5">🥇 1st: 1,000 coins · 🥈 2nd: 600 · 🥉 3rd: 350<br>4th: 200 · 5th: 100 · 6th: 50 · 7th: 25</div></div><div class="fr-tournament-item"><strong>👑 Crown Rush Cup</strong><p>6-map challenge · Race for your best finish time.</p><span class="fr-tournament-status">COMING SOON</span></div><div class="fr-tournament-item"><strong>⚡ Neon Night Run</strong><p>Cyber arena time trial · This event will open in a future update.</p><span class="fr-tournament-status">COMING SOON</span></div><p id="fr-tournament-note">Online tournament matchmaking, leaderboards and prize rewards are not available yet. Sky Dash Sprint is a solo practice event.</p></div>';
      document.body.appendChild(m);m.addEventListener('click',e=>{if(e.target===m)closeTournament()});m.querySelector('#fr-tournament-close').addEventListener('click',closeTournament);m.querySelector('#fr-sky-dash-play').addEventListener('click',()=>{closeTournament();const play=document.getElementById('play');if(play)play.click()});m.querySelector('#fr-join-tournament').addEventListener('click',()=>{closeTournament();document.dispatchEvent(new CustomEvent('fr:join-tournament'))});
    }
  }
  install();
  const watch=new MutationObserver(install);watch.observe(document.body,{childList:true,subtree:true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeTournament()});
})();

/* Modern Fall Rush lobby and three distinct play modes. */
(function(){
 'use strict';
 const menu=document.getElementById('menu');
 if(!menu||document.getElementById('fr-modern-lobby'))return;
 const style=document.createElement('style');style.id='fr-modern-lobby-style';
 style.textContent=`
 #menu{background:radial-gradient(ellipse at 52% 42%,#4a72e833 0,transparent 43%),linear-gradient(135deg,#10174d55,#43218d22 55%,#17134d44)!important}
 #menu>.home-card,#menu>#fr-nav{display:none!important}
 #fr-modern-lobby{position:absolute;inset:0;z-index:18;pointer-events:none;color:#fff;font-family:Trebuchet MS,system-ui,sans-serif}
 #fr-modern-lobby button,#fr-modern-lobby input{font:inherit;pointer-events:auto}
 .fr-top-profile{position:absolute;left:12px;top:12px;display:flex;align-items:center;gap:8px;padding:8px 10px;border:1px solid #ffffff88;border-radius:16px;background:linear-gradient(145deg,#20185fdc,#6440b9d9);box-shadow:0 5px 0 #160e45aa;min-width:175px;max-width:35vw}
 .fr-avatar-badge{width:36px;height:36px;display:grid;place-items:center;border-radius:12px;background:linear-gradient(145deg,#ffe36a,#ff8b38);font-size:21px}
 .fr-profile-copy{min-width:0;flex:1}.fr-profile-copy small{display:block;margin:0;color:#d8d4ff;font-size:9px;font-weight:900;letter-spacing:1px}
 .fr-profile-copy input{width:100%;max-width:145px;padding:2px 0;border:0;border-bottom:1px solid #ffffff66;border-radius:0;background:transparent;color:white;font-weight:900;font-size:13px;outline:none}
 .fr-settings{width:36px;height:36px;border:1px solid #ffffffaa;border-radius:11px;background:#ffffff22;color:white;font-size:19px;box-shadow:0 4px 0 #160e45aa}
 .fr-wallet-top{position:absolute;right:12px;top:12px;display:flex;gap:7px}
 .fr-wallet-pill{display:flex;align-items:center;gap:6px;min-width:82px;padding:8px 10px;border:1px solid #ffffffa8;border-radius:13px;background:linear-gradient(145deg,#ffb52f,#f36b36);color:#fff;box-shadow:0 5px 0 #a94725;font-weight:1000;font-size:12px}
 .fr-wallet-pill.gems{background:linear-gradient(145deg,#55eaff,#5866f5);box-shadow:0 5px 0 #2739a0}
 .fr-side-nav{position:absolute;left:12px;top:50%;transform:translateY(-43%);display:flex;flex-direction:column;gap:7px;width:clamp(105px,13vw,155px)}
 .fr-side-nav button{min-height:39px;padding:7px;border:2px solid #ffffffd9;border-radius:13px;background:linear-gradient(145deg,#ff7db7,#8055f1);color:white;text-align:left;font-size:11px;font-weight:1000;box-shadow:0 5px 0 #40268d}
 .fr-side-nav button:nth-child(2){background:linear-gradient(145deg,#ffca43,#ff7d35);color:#51205a;box-shadow:0 5px 0 #a94a17}
 .fr-mode-area{position:absolute;right:12px;bottom:12px;width:min(58vw,600px);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;pointer-events:auto}
 .fr-mode{min-width:0;min-height:70px;padding:9px 7px;border:2px solid #fff;border-radius:16px;background:linear-gradient(145deg,#6650d9,#39248e);color:#fff;text-align:left;box-shadow:0 6px 0 #1c155a}
 .fr-mode strong{display:block;font-size:clamp(10px,1.35vw,15px);line-height:1.15}.fr-mode small{display:block;margin:5px 0 0;color:#e4e0ff;font-size:8px;line-height:1.25}
 .fr-mode.solo{background:linear-gradient(145deg,#ffdf54,#ff982e);color:#54245a;box-shadow:0 6px 0 #a95713}.fr-mode.solo small{color:#633d55}
 .fr-mode.quick{background:linear-gradient(145deg,#40e2c0,#1787b8);box-shadow:0 6px 0 #105578}
 .fr-mode.friends{background:linear-gradient(145deg,#ff79b4,#9a45d7);box-shadow:0 6px 0 #51227e}
 #fr-mode-status{position:absolute;right:12px;bottom:94px;width:min(58vw,600px);text-align:right;color:#fff;font-size:10px;font-weight:800;text-shadow:0 2px 4px #211052}
 .fr-modal{position:absolute;inset:0;z-index:30;display:none;align-items:center;justify-content:center;padding:15px;background:#0d0a36c9;backdrop-filter:blur(7px);pointer-events:auto}.fr-modal.open{display:flex}
 .fr-modal-card{width:min(92vw,400px);max-height:88%;overflow:auto;padding:18px;border:2px solid #ffffffcc;border-radius:22px;background:linear-gradient(145deg,#27206f,#6334a6);box-shadow:0 9px 0 #160e45;color:#fff}
 .fr-modal-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px}.fr-modal-head h2{margin:0;color:#ffe36a;font-size:20px}
 .fr-modal-close{border:1px solid #fff;border-radius:10px;background:#ff7650;color:#fff;padding:7px 10px;font-weight:1000}
 .fr-modal-action{display:block;width:100%;margin:9px 0;padding:12px;border:2px solid #fff;border-radius:13px;background:linear-gradient(145deg,#ffca43,#ff8438);color:#52245b;font-weight:1000;box-shadow:0 4px 0 #a94a17}
 .fr-modal-action.secondary{background:linear-gradient(145deg,#5cdaee,#4a65df);color:#fff;box-shadow:0 4px 0 #2739a0}
 .fr-modal-card p{font-size:12px;line-height:1.5;color:#eee8ff}
 .fr-modal-card input{display:block;width:100%;box-sizing:border-box;margin:10px 0;padding:12px;border:2px solid #9be7ff;border-radius:12px;background:#17134f;color:#fff;text-align:center;font-size:22px;font-weight:1000;letter-spacing:5px;user-select:text}
 .fr-modal-error{min-height:17px;color:#ffe36a;font-size:11px;font-weight:900}
 @media(max-width:700px){.fr-top-profile{min-width:0;width:clamp(140px,30vw,195px);padding:6px}.fr-avatar-badge{width:31px;height:31px;font-size:17px}.fr-profile-copy input{max-width:88px;font-size:11px}.fr-wallet-top{gap:4px}.fr-wallet-pill{min-width:0;padding:6px;font-size:10px}.fr-side-nav{width:clamp(88px,19vw,110px);gap:5px}.fr-side-nav button{min-height:34px;padding:5px;font-size:9px}.fr-mode-area{width:min(61vw,460px);gap:5px}.fr-mode{min-height:59px;padding:6px 4px;border-radius:12px}.fr-mode strong{font-size:clamp(9px,1.9vw,12px)}.fr-mode small{font-size:7px}}
 @media(orientation:portrait){.fr-top-profile{top:8px;left:7px;width:46vw}.fr-wallet-top{top:8px;right:7px;flex-direction:column}.fr-side-nav{left:7px;top:48%;width:105px}.fr-mode-area{right:7px;bottom:10px;width:calc(100vw - 125px);grid-template-columns:1fr;gap:4px}.fr-mode{min-height:45px;padding:5px 8px}.fr-mode small{margin-top:2px}#fr-mode-status{right:7px;bottom:165px;width:calc(100vw - 130px)}}
 @media(max-height:430px) and (orientation:landscape){.fr-side-nav{gap:3px}.fr-side-nav button{min-height:29px;padding:4px}.fr-mode-area{bottom:7px}.fr-mode{min-height:52px;padding:5px}.fr-mode small{font-size:7px}#fr-mode-status{bottom:65px}}
 `;
 document.head.appendChild(style);
 const root=document.createElement('div');root.id='fr-modern-lobby';
 root.innerHTML=`
  <div class="fr-top-profile"><div class="fr-avatar-badge">👑</div><div class="fr-profile-copy"><small>PLAYER PROFILE · <span id="fr-player-level">LEVEL 1</span></small><input id="fr-player-name" maxlength="12" placeholder="Your name"></div><button class="fr-settings" id="fr-settings">⚙</button></div>
  <div class="fr-wallet-top"><div class="fr-wallet-pill">🪙 <span id="fr-coins">1,250</span></div><div class="fr-wallet-pill gems">💎 <span id="fr-gems">30</span></div></div>
  <nav class="fr-side-nav"><button id="fr-customize">🎨 CUSTOMIZE</button><button id="fr-shop">🛍️ SHOP</button><button id="fr-spin">🎡 LUCKY SPIN</button><button id="fr-tournaments-open">🏆 TOURNAMENTS</button></nav>
  <div id="fr-mode-status">Choose your race mode</div>
  <div class="fr-mode-area">
   <button class="fr-mode solo" id="fr-play-solo"><strong>▶ PLAY SOLO</strong><small>Practice on your own</small></button>
   <button class="fr-mode quick" id="fr-play-quick"><strong>⚡ QUICK MATCH</strong><small>Find real online players</small></button>
   <button class="fr-mode friends" id="fr-create-room"><strong>👥 CREATE ROOM</strong><small>Invite friends with a room code</small></button>
  </div>

  <div class="fr-modal" id="fr-room-modal"><div class="fr-modal-card"><div class="fr-modal-head"><h2>👥 PLAY WITH FRIENDS</h2><button class="fr-modal-close" data-close="fr-room-modal">✕</button></div><p>Create a private room or join your friend's 6-digit room code.</p><button class="fr-modal-action" id="fr-room-create">＋ CREATE PRIVATE ROOM</button><input id="fr-room-code" inputmode="numeric" maxlength="6" placeholder="6-DIGIT CODE"><button class="fr-modal-action secondary" id="fr-room-join">JOIN ROOM</button><div class="fr-modal-error" id="fr-room-error"></div></div></div>
  <div class="fr-modal" id="fr-settings-modal"><div class="fr-modal-card"><div class="fr-modal-head"><h2>⚙ SETTINGS</h2><button class="fr-modal-close" data-close="fr-settings-modal">✕</button></div><p>Game settings</p><button class="fr-modal-action secondary" id="fr-sound-toggle">🔊 SOUND ON / OFF</button><p>Fullscreen and landscape are attempted after your first tap. Some mobile browsers may require manual rotation.</p></div></div>
 `;
 menu.appendChild(root);
 const modeLayout=document.createElement('style');modeLayout.textContent=`#fr-modern-lobby .fr-mode-area{grid-template-columns:repeat(3,minmax(0,1fr))!important;width:min(62vw,620px)!important}#fr-modern-lobby .fr-mode{min-height:72px!important}#fr-modern-lobby #fr-mode-status{display:none!important}#fr-nav button[data-p="friends"],#menu #quick,#menu #create,#menu .row,#menu .home-section{display:none!important}@media(max-width:700px){#fr-modern-lobby .fr-mode-area{width:calc(100vw - 125px)!important;grid-template-columns:1fr!important;gap:5px!important}#fr-modern-lobby .fr-mode{min-height:48px!important;padding:6px 8px!important}}`;document.head.appendChild(modeLayout);

 const byId=id=>document.getElementById(id),oldNav=byId('fr-nav');
 const openModal=id=>{const el=byId(id);if(el)el.classList.add('open')},closeModal=id=>{const el=byId(id);if(el)el.classList.remove('open')};
 root.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>closeModal(b.dataset.close)));
 root.querySelectorAll('.fr-modal').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)m.classList.remove('open')}));
 byId('fr-player-name').value=byId('name').value||'';
 byId('fr-player-name').addEventListener('input',e=>{byId('name').value=e.target.value});
 byId('fr-settings').addEventListener('click',()=>openModal('fr-settings-modal'));
 byId('fr-sound-toggle').addEventListener('click',()=>{byId('mute').click();byId('fr-sound-toggle').textContent=byId('mute').textContent==='🔇'?'🔇 SOUND OFF':'🔊 SOUND ON'});
 byId('fr-customize').addEventListener('click',()=>{if(typeof window.frOpenCollection==='function')window.frOpenCollection()});
 byId('fr-shop').addEventListener('click',()=>{if(typeof window.frOpenCollection==='function')window.frOpenCollection()});
 byId('fr-spin').addEventListener('click',()=>{if(typeof window.frOpenDailySpin==='function')window.frOpenDailySpin()});
 byId('fr-tournaments-open').addEventListener('click',()=>{const b=byId('fr-tournaments');if(b)b.click()});
 byId('fr-play-solo').addEventListener('click',()=>{byId('fr-mode-status').textContent='Starting solo race…';byId('play').click()});
 byId('fr-play-quick').addEventListener('click',()=>{byId('quick').click()});
 byId('fr-create-room').addEventListener('click',()=>openModal('fr-room-modal'));
 byId('fr-room-create').addEventListener('click',()=>{closeModal('fr-room-modal');byId('create').click()});
 byId('fr-room-join').addEventListener('click',()=>{const code=byId('fr-room-code').value.replace(/\\D/g,'').slice(0,6);if(code.length!==6){byId('fr-room-error').textContent='Please enter the 6-digit room code.';return}byId('code').value=code;closeModal('fr-room-modal');byId('join').click()});
 function refresh(){try{byId('fr-player-level').textContent='LEVEL '+Math.max(1,Math.floor((JSON.parse(localStorage.getItem('fr_pass_v2')||'0')||0)/100)+1)}catch(e){}try{const w=JSON.parse(localStorage.getItem('fr_wallet_v2')||'{"coins":1250,"gems":30}');byId('fr-coins').textContent=Math.max(0,Math.floor(w.coins||0)).toLocaleString('en-IN');byId('fr-gems').textContent=Math.max(0,Math.floor(w.gems||0)).toLocaleString('en-IN')}catch(e){}byId('fr-player-name').value=byId('name').value||'Player'}
 refresh();setInterval(refresh,1800);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeModal('fr-settings-modal')}});
})();
