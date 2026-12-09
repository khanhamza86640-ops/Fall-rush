/* FALL RUSH progression + cosmetics */
(function(){
'use strict';
const K={wallet:'fr_wallet_v2',owned:'fr_owned_v2',daily:'fr_daily_v2',pass:'fr_pass_v2',clubs:'fr_clubs_v1',fx:'fr_fx_v1'};
const skins=[
{id:0,name:'Street Boy',gender:'male',rarity:'COMMON',color:0xff4f6d,cost:0,currency:'free'},
{id:1,name:'Sunny Runner',gender:'male',rarity:'COMMON',color:0xffc928,cost:0,currency:'free'},
{id:2,name:'Mint Boy',gender:'male',rarity:'RARE',color:0x3ddc97,cost:0,currency:'free'},
{id:3,name:'Aqua Runner',gender:'male',rarity:'RARE',color:0x4cc9f0,cost:250,currency:'coins'},
{id:4,name:'Royal Boy',gender:'male',rarity:'EPIC',color:0xb072ff,cost:400,currency:'coins'},
{id:5,name:'Bubble Pop',gender:'male',rarity:'EPIC',color:0xff8fab,cost:550,currency:'coins'},
{id:6,name:'Fire Boy',gender:'male',rarity:'LEGENDARY',color:0xff9a3c,cost:700,currency:'coins'},
{id:7,name:'Jungle Scout',gender:'male',rarity:'RARE',color:0x20c7c9,cost:25,currency:'gems'},
{id:8,name:'Neon Boy',gender:'male',rarity:'LEGENDARY',color:0x7c4dff,cost:40,currency:'gems'},
{id:9,name:'Star Mage',gender:'male',rarity:'MYTHIC',color:0x222b55,cost:60,currency:'gems'},
{id:10,name:'Skater Boy',gender:'male',rarity:'RARE',color:0x20a4f3,cost:300,currency:'coins'},
{id:11,name:'Pop Star',gender:'male',rarity:'RARE',color:0xff5ca8,cost:300,currency:'coins'},
{id:12,name:'Cobalt Hero',gender:'male',rarity:'EPIC',color:0x3155db,cost:500,currency:'coins'},
{id:13,name:'Candy Hero',gender:'male',rarity:'EPIC',color:0xf48acb,cost:500,currency:'coins'},
{id:14,name:'Shadow Ninja',gender:'male',rarity:'LEGENDARY',color:0x34334f,cost:900,currency:'coins'},
{id:15,name:'Golden Knight',gender:'male',rarity:'LEGENDARY',color:0xf5b82e,cost:900,currency:'coins'},
{id:16,name:'Cosmic Boy',gender:'male',rarity:'MYTHIC',color:0x5b46c8,cost:75,currency:'gems'},
{id:17,name:'Crystal Guard',gender:'male',rarity:'MYTHIC',color:0x56d9e8,cost:75,currency:'gems'},
{id:18,name:'Dino Boy',gender:'male',rarity:'EPIC',color:0x65b84a,cost:650,currency:'coins'},
{id:19,name:'Daisy Hero',gender:'male',rarity:'EPIC',color:0xff91a4,cost:650,currency:'coins'}
,{id:20,name:'Frost Guardian',gender:'male',rarity:'LEGENDARY',color:0x75dff5,cost:950,currency:'coins'}
,{id:21,name:'Volcano Knight',gender:'male',rarity:'MYTHIC',color:0xe94b32,cost:85,currency:'gems'}
,{id:22,name:'Galaxy Pilot',gender:'male',rarity:'EPIC',color:0x4856d8,cost:750,currency:'coins'}
,{id:23,name:'Desert Ranger',gender:'male',rarity:'RARE',color:0xc58b48,cost:450,currency:'coins'}
,{id:24,name:'Mecha Titan',gender:'male',rarity:'MYTHIC',color:0x36c9bb,cost:95,currency:'gems'}
,{id:25,name:'Royal Samurai',gender:'male',rarity:'LEGENDARY',color:0xc32e50,cost:1100,currency:'coins'}
,{id:26,name:'Jelly Knight',gender:'male',rarity:'EPIC',color:0x58c8ed,cost:800,currency:'coins'}
,{id:27,name:'Pumpkin Hero',gender:'male',rarity:'RARE',color:0xff8a24,cost:500,currency:'coins'}
,{id:28,name:'Thunder Ace',gender:'male',rarity:'MYTHIC',color:0xf4d32e,cost:110,currency:'gems'}
,{id:29,name:'Deep Sea Diver',gender:'male',rarity:'EPIC',color:0x2376b9,cost:850,currency:'coins'}
,{id:30,name:'Emerald Beast',gender:'male',rarity:'LEGENDARY',color:0x28a86b,cost:1200,currency:'coins'}
,{id:31,name:'Neon Phantom',gender:'male',rarity:'MYTHIC',color:0xb44cff,cost:125,currency:'gems'}];
const victories=[{id:'wave',name:'Winner Wave',cost:0,currency:'free',rarity:'COMMON'},{id:'spin',name:'Victory Spin',cost:150,currency:'coins',rarity:'RARE'},{id:'super',name:'Super Pose',cost:300,currency:'coins',rarity:'EPIC'},{id:'star',name:'Star Burst',cost:15,currency:'gems',rarity:'LEGENDARY'}];
const trails=[{id:'puff',name:'Cloud Puffs',cost:0,currency:'free',color:0xffffff},{id:'spark',name:'Neon Sparks',cost:120,currency:'coins',color:0x4cc9f0},{id:'confetti',name:'Party Confetti',cost:250,currency:'coins',color:0xffc928},{id:'flame',name:'Fire Trail',cost:15,currency:'gems',color:0xff6b35}];
function read(k,d){try{const v=JSON.parse(localStorage.getItem(k)||'null');return v===null?d:v}catch(e){return d}}
let wallet=read(K.wallet,{coins:1250,gems:30}),owned=read(K.owned,[0,1,2]),xp=read(K.pass,0),clubs=read(K.clubs,[]);
const fx=read(K.fx,{});let ownedV=fx.ownedV||['wave'],ownedT=fx.ownedT||['puff'],victory=fx.victory||'wave',trail=fx.trail||'puff',claimed=fx.claimed||[];
function save(){try{localStorage.setItem(K.wallet,JSON.stringify(wallet));localStorage.setItem(K.owned,JSON.stringify(owned));localStorage.setItem(K.pass,JSON.stringify(xp));localStorage.setItem(K.clubs,JSON.stringify(clubs));localStorage.setItem(K.fx,JSON.stringify({ownedV,ownedT,victory,trail,claimed}))}catch(e){}}
const fmt=n=>Math.max(0,Math.floor(n)).toLocaleString('en-IN'),hex=c=>'#'+c.toString(16).padStart(6,'0');
function css(){if(document.getElementById('fr-style'))return;const s=document.createElement('style');s.id='fr-style';s.textContent='#fr-nav{position:fixed;left:50%;bottom:max(10px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(94vw,520px);display:grid;grid-template-columns:repeat(3,1fr);gap:7px;padding:9px;border:2px solid #9de3ff;border-radius:18px;background:linear-gradient(145deg,#24145feF,#4d2baeeF);box-shadow:0 8px 0 #171052;z-index:12}#fr-nav button{border:2px solid #fff;border-radius:12px;padding:10px 3px;background:linear-gradient(145deg,#6854dc,#34218d);color:white;font:900 12px system-ui;box-shadow:0 4px 0 #171052}#fr-panel{position:fixed;inset:0;z-index:25;display:none;align-items:center;justify-content:center;padding:10px;background:radial-gradient(ellipse at top,#7960ffdd,#160b50f5 75%)}#fr-panel.open{display:flex}#fr-box{width:min(96vw,760px);height:min(92vh,760px);overflow:auto;border:3px solid #a9e6ff;border-radius:22px;padding:13px;color:#fff;background:linear-gradient(145deg,#273baf,#32148e 55%,#5513a6);box-shadow:0 12px 0 #10083c}#fr-head{display:flex;align-items:center;justify-content:space-between;position:sticky;top:-13px;z-index:2;margin:-13px -13px 10px;padding:12px;background:linear-gradient(90deg,#1769c8,#5525bb);border-bottom:3px solid #8ee8ff}#fr-title{font-size:clamp(20px,5vw,28px);font-weight:1000;font-style:italic;text-shadow:0 3px #16105b}#fr-close{border:2px solid #fff;border-radius:10px;padding:7px 12px;background:#ff694f;color:#fff;font-weight:1000}#fr-wallet{display:flex;gap:8px;margin:8px 0}#fr-wallet span{flex:1;text-align:center;background:#111a52;border:2px solid #7ccfff;border-radius:10px;padding:8px;font-weight:1000}#fr-tabs{display:flex;gap:6px;overflow:auto;margin:9px 0}#fr-tabs button{flex:1;min-width:max-content;border:2px solid #8e8cff;border-radius:9px;padding:8px;background:#29206e;color:white;font-weight:900}#fr-tabs button.active{background:#ffca28;color:#2a155e}#fr-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(122px,1fr));gap:9px}.fr-card{min-width:0;text-align:center;padding:9px 7px;border:3px solid #6fc8ff;border-radius:14px;background:linear-gradient(160deg,#5937b9,#241c76);box-shadow:0 5px 0 #140c4d;cursor:pointer}.fr-card.epic{border-color:#ff70dc;background:linear-gradient(160deg,#8c32b7,#36106e)}.fr-card.legendary,.fr-card.mythic{border-color:#ffd65a;background:linear-gradient(160deg,#c45a26,#57207c)}.fr-avatar{width:76px;height:112px;margin:0 auto 4px;position:relative;filter:drop-shadow(0 5px 2px #0008);transform:translateZ(0)}.fr-avatar .head{position:absolute;z-index:4;left:24px;top:4px;width:29px;height:30px;border-radius:44% 44% 42% 42%;background:linear-gradient(135deg,#ffd0a7,#d98b62);border:2px solid #ffffffaa;box-shadow:inset -5px -4px 0 #0002}.fr-avatar .hair{position:absolute;z-index:5;left:24px;top:1px;width:29px;height:10px;border-radius:60% 60% 25% 25%;background:var(--accent);border:1px solid #ffffff88}.fr-avatar .eyes{position:absolute;z-index:6;left:31px;top:16px;width:4px;height:5px;border-radius:50%;background:#172044;box-shadow:11px 0 #172044}.fr-avatar .body{position:absolute;z-index:3;left:19px;top:34px;width:40px;height:37px;border-radius:12px 12px 9px 9px;background:linear-gradient(110deg,var(--skin),var(--accent),var(--skin));border:2px solid #ffffff99;box-shadow:inset -6px -4px 0 #0002}.fr-avatar .arm{position:absolute;z-index:2;top:38px;width:12px;height:31px;border-radius:9px;background:linear-gradient(90deg,#d98b62,#ffd0a7);border:1px solid #ffffff77}.fr-avatar .arm.left{left:9px;transform:rotate(9deg)}.fr-avatar .arm.right{right:9px;transform:rotate(-9deg)}.fr-avatar .leg{position:absolute;z-index:2;top:68px;width:14px;height:27px;border-radius:5px 5px 7px 7px;background:linear-gradient(90deg,#233b91,#5279e8);border:1px solid #ffffff77}.fr-avatar .leg.left{left:24px}.fr-avatar .leg.right{right:24px}.fr-avatar .shoe{position:absolute;z-index:3;top:91px;width:19px;height:10px;border-radius:5px 7px 4px 4px;background:#342b45;border-bottom:3px solid var(--accent)}.fr-avatar .shoe.left{left:20px}.fr-avatar .shoe.right{right:20px}.fr-avatar[data-skin="4"] .hair,.fr-avatar[data-skin="15"] .hair{height:17px;clip-path:polygon(0 100%,8% 0,28% 65%,50% 0,72% 65%,92% 0,100% 100%)}.fr-avatar[data-skin="14"] .hair{height:15px;background:#20213c}.fr-avatar[data-skin="20"] .hair,.fr-avatar[data-skin="21"] .hair,.fr-avatar[data-skin="24"] .hair,.fr-avatar[data-skin="25"] .hair{height:24px;top:-4px;border-radius:35% 35% 20% 20%;background:var(--accent)}.fr-avatar[data-skin="18"] .hair,.fr-avatar[data-skin="27"] .hair,.fr-avatar[data-skin="30"] .hair{height:20px;top:-2px;border-radius:50% 50% 15% 15%;background:var(--accent)}.fr-avatar[data-skin="9"] .body,.fr-avatar[data-skin="16"] .body,.fr-avatar[data-skin="31"] .body{box-shadow:0 0 9px var(--accent),inset -6px -4px 0 #0002}.fr-card b{display:block;font-size:13px}.fr-card b{display:block;font-size:13px}.fr-rarity{font-size:10px;font-weight:1000;letter-spacing:1px;color:#ffe36c;margin:3px}.fr-card small{font-size:11px;margin:2px 0 7px;color:#e3dcff}.fr-action{width:100%;border:2px solid #fff;border-radius:9px;padding:8px 5px;background:#ffc928;color:#27145d;font-weight:1000}.fr-action:disabled{background:#28c68b;color:#063d38}.fr-info{margin:9px 0;padding:10px;border-radius:11px;background:#11194e;font-size:12px;font-weight:700;line-height:1.5}.fr-calendar{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.fr-day{min-height:58px;border:2px solid #6cc9ff;border-radius:9px;background:linear-gradient(145deg,#2bba7d,#147b9e);color:white;font-weight:1000;padding:5px 2px;text-align:center}.fr-day.done{background:linear-gradient(145deg,#e2a02d,#ce5b35)}.fr-day.lock{opacity:.45;background:#25215f}.fr-day span{display:block;font-size:10px;margin-top:3px}.fr-claim{width:100%;margin:10px 0;border:2px solid #fff;border-radius:11px;padding:11px;background:#ffc928;color:#28145d;font-weight:1000}.fr-progress{height:13px;background:#100b42;border:2px solid #9ddcff;border-radius:12px;overflow:hidden;margin:8px 0}.fr-progress i{display:block;height:100%;background:linear-gradient(90deg,#2de4a4,#ffdc45)}.fr-tier,.fr-club{display:flex;align-items:center;gap:9px;padding:9px;margin:7px 0;border:1px solid #6bbaff;border-radius:11px;background:#20206b}.fr-tier strong{display:grid;place-items:center;background:#ffca28;color:#28145d;border-radius:8px;width:38px;height:38px}.fr-tier div{flex:1}.fr-tier button,.fr-club button{border:0;border-radius:8px;padding:8px;background:#ffc928;color:#26135b;font-weight:1000}.fr-input{width:100%;box-sizing:border-box;border:2px solid #8ad7ff;border-radius:10px;padding:10px;background:#17134f;color:white;font:700 14px system-ui;margin:5px 0}@media(max-width:420px){#fr-box{padding:10px}#fr-head{margin:-10px -10px 9px;padding:10px}.fr-day{min-height:53px;font-size:12px}}';document.head.appendChild(s)}
function buildPanel(){css();const p=document.createElement('div');p.id='fr-panel';p.innerHTML='<div id="fr-box"><div id="fr-head"><div id="fr-title">CHARACTER COLLECTION</div><button id="fr-close">✕</button></div><div id="fr-wallet"></div><div id="fr-tabs"></div><div id="fr-content"></div></div>';document.body.append(p);p.addEventListener('click',e=>{if(e.target===p)close()});document.getElementById('fr-close').onclick=close}
function updateWallet(){const w=document.getElementById('fr-wallet');if(w)w.innerHTML='<span>🪙 '+fmt(wallet.coins)+' COINS</span><span>💎 '+fmt(wallet.gems)+' DIAMONDS</span>';const a=document.querySelector('.currency.coin b'),b=document.querySelector('.currency.gem b');if(a)a.textContent=fmt(wallet.coins);if(b)b.textContent=fmt(wallet.gems)}
let page='skins',filter='all';
function open(p){page=p;document.getElementById('fr-panel').classList.add('open');render()}
function close(){document.getElementById('fr-panel').classList.remove('open')}
function setTabs(arr){const t=document.getElementById('fr-tabs');t.innerHTML=arr.map(x=>'<button data-filter="'+x[0]+'" class="'+(filter===x[0]?'active':'')+'">'+x[1]+'</button>').join('');t.querySelectorAll('button').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;render()})}
function button(label,fn,disabled){const b=document.createElement('button');b.className='fr-action';b.textContent=label;b.disabled=!!disabled;b.onclick=fn;return b}
function renderSkins(){setTabs([['all','ALL'],['male','ALL SKINS'],['owned','OWNED'],['coins','COINS'],['gems','DIAMONDS']]);const root=document.getElementById('fr-content');root.innerHTML='<div id="fr-grid"></div><div class="fr-info" id="fr-info">Choose a skin to preview it on your 3D runner, then equip it. Collection saves on this device.</div>';const grid=document.getElementById('fr-grid');skins.filter(s=>filter==='owned'?owned.includes(s.id):filter==='male'?s.gender==='male':filter==='coins'?s.currency==='coins':filter==='gems'?s.currency==='gems':true).forEach(s=>{const card=document.createElement('div');card.className='fr-card '+s.rarity.toLowerCase();const av=document.createElement('div');av.className='fr-avatar';av.dataset.skin=String(s.id);av.style.setProperty('--skin',hex(s.color));av.style.setProperty('--accent',hex((s.color^0x55aaff)&0xffffff));av.innerHTML='<i class="head"></i><i class="hair"></i><i class="eyes"></i><i class="body"></i><i class="arm left"></i><i class="arm right"></i><i class="leg left"></i><i class="leg right"></i><i class="shoe left"></i><i class="shoe right"></i>';const name=document.createElement('b');name.textContent=s.name;const rarity=document.createElement('div');rarity.className='fr-rarity';rarity.textContent='♂ BOY · '+s.rarity;const cost=document.createElement('small');cost.textContent=s.cost===0?'STARTER':(s.currency==='gems'?'💎 ':'🪙 ')+s.cost;const has=owned.includes(s.id),selected=typeof mySkinId!=='undefined'&&mySkinId===s.id;card.onclick=()=>{mySkinId=s.id;myColor=s.color;try{localStorage.setItem('fr_gender',myGender||'male')}catch(e){}if(typeof rebuildPlayer==='function')rebuildPlayer();const info=document.getElementById('fr-info');if(info)info.textContent='Preview: '+s.name+' — left side par full 3D character dekho. Unlock ya Equip dabao save karne ke liye.'};const act=button(has?(selected?'EQUIPPED':'EQUIP'):'UNLOCK',e=>{e.stopPropagation();if(!has){if(s.currency==='gems'?wallet.gems<s.cost:wallet.coins<s.cost){document.getElementById('fr-info').textContent='Not enough currency. Complete races to earn more!';return}if(s.currency==='gems')wallet.gems-=s.cost;else wallet.coins-=s.cost;owned.push(s.id)}mySkinId=s.id;myColor=s.color;try{localStorage.setItem('fr_skin',String(s.id));localStorage.setItem('fr_col',String(s.color));localStorage.setItem('fr_gender',myGender||'male')}catch(e){}if(typeof rebuildPlayer==='function')rebuildPlayer();save();render()},selected);card.append(av,name,rarity,cost,act);grid.append(card)})}
function renderDaily(){setTabs([]);const now=new Date(),day=now.getDate(),today=now.getFullYear()+'-'+now.getMonth()+'-'+day,done=localStorage.getItem(K.daily)===today;const root=document.getElementById('fr-content');root.innerHTML='<div class="fr-info">🎁 DAILY REWARDS · Roz login karo aur reward lo!</div><div class="fr-calendar">'+Array.from({length:25},(_,i)=>'<div class="fr-day '+(i+1<day?'done':i+1>day?'lock':'')+'">DAY '+(i+1)+'<span>'+(i%7===6?'💎 3':'🪙 '+(50+(i+1)*5))+'</span></div>').join('')+'</div><button class="fr-claim" id="fr-claim">'+(done?'CLAIMED TODAY':'🎁 CLAIM TODAY\'S REWARD')+'</button><div class="fr-info">Ek din mein ek reward. Progress isi phone mein save hoti hai.</div>';document.getElementById('fr-claim').disabled=done;document.getElementById('fr-claim').onclick=()=>{const coins=50+day*5,gems=day%7===0?3:0;wallet.coins+=coins;wallet.gems+=gems;localStorage.setItem(K.daily,today);save();render()}}
function renderPass(){setTabs([]);const tier=Math.min(20,Math.floor(xp/100)),root=document.getElementById('fr-content');root.innerHTML='<div class="fr-info">⭐ PARTY PASS · Race complete karo, XP kamao aur rewards unlock karo.<br>XP: '+xp+' / 2000</div><div class="fr-progress"><i style="width:'+Math.min(100,xp/20)+'%"></i></div><div id="fr-tiers"></div><div class="fr-info">Har race complete karne par 100 XP milte hain.</div>';const box=document.getElementById('fr-tiers');for(let n=1;n<=20;n++){const gem=n%5===0,reward=gem?5:100+n*10,row=document.createElement('div');row.className='fr-tier';const no=document.createElement('strong');no.textContent=n;const label=document.createElement('div');label.innerHTML='<b>LEVEL '+n+'</b><br><small>'+(gem?'💎 '+reward+' diamonds':'🪙 '+reward+' coins')+'</small>';const claim=document.createElement('button');claim.textContent=claimed.includes(n)?'CLAIMED':n<=tier?'CLAIM':'LOCKED';claim.disabled=n>tier||claimed.includes(n);claim.onclick=()=>{if(gem)wallet.gems+=reward;else wallet.coins+=reward;claimed.push(n);save();render()};row.append(no,label,claim);box.append(row)}}
function renderClubs(){setTabs([]);const root=document.getElementById('fr-content');root.innerHTML='<div class="fr-info">🏆 CLUBS · Create Club ya available club join karo.<br>Abhi clubs ka local demo hai; online shared clubs server update ke baad connect honge.</div><input class="fr-input" id="fr-club-name" maxlength="18" placeholder="Club name (3–18 letters)"><button class="fr-claim" id="fr-create">＋ CREATE CLUB</button><div id="fr-club-list"></div>';document.getElementById('fr-create').onclick=()=>{const name=document.getElementById('fr-club-name').value.trim();if(name.length<3){document.getElementById('fr-club-name').placeholder='At least 3 letters chahiye';return}if(clubs.some(c=>c.name.toLowerCase()===name.toLowerCase()))return;if(clubs.length<20)clubs.unshift({name,members:1,joined:true,score:0});save();render()};const list=document.getElementById('fr-club-list');clubs.forEach(c=>{const row=document.createElement('div');row.className='fr-club';const b=document.createElement('b');b.textContent='🏅 '+c.name;const small=document.createElement('small');small.textContent=' · '+c.members+'/50 MEMBERS · '+c.score+' POINTS';const join=document.createElement('button');join.textContent=c.joined?'JOINED':'JOIN';join.disabled=!!c.joined;join.onclick=()=>{c.joined=true;c.members=Math.min(50,c.members+1);save();render()};row.append(b,small,join);list.append(row)})}
function renderCosmetics(which){setTabs([]);const arr=which==='victory'?victories:trails,has=which==='victory'?ownedV:ownedT,selected=which==='victory'?victory:trail,root=document.getElementById('fr-content');root.innerHTML='<div class="fr-info">'+(which==='victory'?'🎉 VICTORY ANIMATIONS · Finish ke baad apna celebration choose karo.':'👣 FOOTSTEPS · Race mein apna trail choose karo.')+'</div><div id="fr-grid"></div>';arr.forEach(x=>{const card=document.createElement('div');card.className='fr-card '+(x.rarity||'RARE').toLowerCase();const av=document.createElement('div');av.className='fr-avatar';av.style.setProperty('--skin',which==='victory'?'#ffc928':hex(x.color));av.style.setProperty('--accent','#ff75d1');av.innerHTML='<i class="head"></i><i class="hair"></i><i class="eyes"></i><i class="body"></i><i class="arm left"></i><i class="arm right"></i><i class="leg left"></i><i class="leg right"></i><i class="shoe left"></i><i class="shoe right"></i>';const n=document.createElement('b');n.textContent=x.name;const cost=document.createElement('small');cost.textContent=x.cost===0?'FREE':(x.currency==='gems'?'💎 ':'🪙 ')+x.cost;const own=has.includes(x.id),sel=selected===x.id;const act=button(sel?'EQUIPPED':own?'EQUIP':'UNLOCK',()=>{if(!own){if(x.currency==='gems'?wallet.gems<x.cost:wallet.coins<x.cost)return;if(x.currency==='gems')wallet.gems-=x.cost;else wallet.coins-=x.cost;has.push(x.id)}if(which==='victory')victory=x.id;else trail=x.id;save();render()},sel);card.append(av,n,cost,act);document.getElementById('fr-grid').append(card)})}
function render(){updateWallet();document.getElementById('fr-title').textContent=({skins:'CHARACTER COLLECTION',daily:'DAILY REWARDS',pass:'PARTY PASS',clubs:'CLUBS',victory:'VICTORY ANIMATIONS',trails:'FOOTSTEPS'})[page];if(page==='skins')renderSkins();else if(page==='daily')renderDaily();else if(page==='pass')renderPass();else if(page==='clubs')renderClubs();else renderCosmetics(page)}
function award(){wallet.coins+=100;xp=Math.min(2000,xp+100);save();updateWallet()}
let lastStep=0,particles=[];
function step(pos,on,speed,time){if(!on||speed<2||time-lastStep<.2)return;lastStep=time;const colors={puff:0xffffff,spark:0x4cc9f0,confetti:0xffc928,flame:0xff6b35},mesh=new THREE.Mesh(new THREE.SphereGeometry(.09,7,6),new THREE.MeshBasicMaterial({color:colors[trail]||0xffffff,transparent:true,opacity:.9}));mesh.position.set(pos.x+(Math.random()-.5)*.35,.12,pos.z+.45);scene.add(mesh);particles.push({mesh,life:.5})}
function tickParticles(dt){particles=particles.filter(p=>{p.life-=dt;p.mesh.position.y+=dt*.6;p.mesh.material.opacity=Math.max(0,p.life*1.8);if(p.life<=0){scene.remove(p.mesh);p.mesh.geometry.dispose();p.mesh.material.dispose();return false}return true})}
window.frOnStep=step;window.frUpdateParticles=tickParticles;window.frOnFinish=()=>{award();window.frVictoryPose=victory;const tag=document.createElement('div');tag.textContent='🏆 '+({wave:'WINNER!',spin:'VICTORY SPIN!',super:'SUPER POSE!',star:'STAR BURST!'}[victory]||'WINNER!')+'  +100 COINS';tag.style.cssText='position:fixed;z-index:18;left:50%;top:22%;transform:translateX(-50%);padding:13px 20px;border:3px solid white;border-radius:16px;background:linear-gradient(90deg,#ffb923,#ff4e9b);color:#32105f;font:1000 19px system-ui;box-shadow:0 7px 0 #542080;pointer-events:none;white-space:nowrap';document.body.append(tag);setTimeout(()=>tag.remove(),2200)};
function nav(){const host=document.querySelector('#menu');if(!host||document.getElementById('fr-nav'))return;const n=document.createElement('div');n.id='fr-nav';n.innerHTML='<button data-p="skins">🦸 SKINS</button><button data-p="daily">🎁 DAILY</button><button data-p="pass">⭐ PASS</button><button data-p="clubs">🏆 CLUBS</button><button data-p="victory">🎉 VICTORY</button><button data-p="trails">👣 FOOTSTEPS</button>';host.append(n);n.querySelectorAll('button').forEach(b=>b.onclick=()=>{filter='all';open(b.dataset.p)})}
function init(){css();buildPanel();nav();updateWallet()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.frAwardRace=award;

/* Premium lobby ambience, single male avatar, and expanded 3D costume set. */
function addPremiumSkinParts(g,id){
  if(!window.THREE||id<20)return;
  const M=THREE.Mesh,mat=(c,metal=0)=>new THREE.MeshStandardMaterial({color:c,roughness:.38,metalness:metal});
  const gold=mat(0xffd45b,.65),dark=mat(0x20264a,.35),accent=mat([0x75dff5,0xe94b32,0x4856d8,0xc58b48,0x36c9bb,0xc32e50,0x58c8ed,0xff8a24,0xf4d32e,0x2376b9,0x28a86b,0xb44cff][id-20],.25);
  const sphere=(parent,x,y,z,sx,sy,sz,ma)=>{const o=new M(new THREE.SphereGeometry(1,16,12),ma);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o};
  const box=(parent,x,y,z,sx,sy,sz,ma)=>{const o=new M(new THREE.BoxGeometry(sx,sy,sz),ma);o.position.set(x,y,z);parent.add(o);return o};
  if(id===20){sphere(g,0,1.96,-.27,.48,.48,.42,accent);[-1,1].forEach(s=>{const h=new M(new THREE.ConeGeometry(.13,.42,8),gold);h.position.set(s*.28,2.35,-.12);h.rotation.z=s*-.5;g.add(h)})}
  if(id===21||id===25){const crown=new M(new THREE.ConeGeometry(.46,.42,6),gold);crown.position.y=2.35;g.add(crown);box(g,0,1.18,-.36,.72,.7,.1,accent)}
  if(id===22||id===24){const helmet=sphere(g,0,2.02,0,.49,.43,.43,accent);sphere(g,0,1.98,.39,.25,.13,.07,gold);[-1,1].forEach(s=>box(g,s*.43,1.35,0,.18,.38,.28,dark))}
  if(id===23||id===27||id===29){const hat=new M( new THREE.CylinderGeometry(.24,.32,.18,12),accent);hat.position.y=2.33;g.add(hat);box(g,0,2.24,.18,.72,.06,.3,gold);if(id===29)sphere(g,0,1.3,-.38,.34,.42,.18,accent)}
  if(id===26||id===30){[-1,1].forEach(s=>{const ear=new M(new THREE.ConeGeometry(.17,.42,7),accent);ear.position.set(s*.31,2.34,-.02);ear.rotation.z=s*.3;g.add(ear)});sphere(g,0,1.15,-.38,.44,.38,.18,dark)}
  if(id===28||id===31){[-1,1].forEach(s=>{const wing=new M(new THREE.ConeGeometry(.2,.72,8),accent);wing.position.set(s*.48,1.45,-.27);wing.rotation.z=s*-.85;g.add(wing)});const star=new M(new THREE.OctahedronGeometry(.17),gold);star.position.set(0,1.42,.37);g.add(star)}
  if(id===24||id===30){[-1,1].forEach(s=>sphere(g,s*.45,1.42,.02,.16,.19,.18,gold))}
  if(id===25){const sword=box(g,.48,1.04,-.05,.1,.68,.12,gold);sword.rotation.z=-.35}
  if(id===31){const halo=new M(new THREE.TorusGeometry(.43,.055,8,32),gold);halo.position.y=2.48;halo.rotation.x=.3;g.add(halo)}
}
if(typeof makeChar==='function'&&!window.frPremiumChar){
  const baseMakeChar=makeChar;
  makeChar=function(color,id){const original=Number(id)||0;const maleModel=({1:0,3:2,5:4,9:8,11:10,13:12,19:18})[original]??original;const g=baseMakeChar(color,maleModel);addPremiumSkinParts(g,original);return g};
  window.frPremiumChar=true;
}
try{
  myGender=localStorage.getItem('fr_gender')==='female'?'female':'male';
  const sid=Number(localStorage.getItem('fr_skin')||0);
  if(Number.isInteger(sid)&&sid>=0&&sid<=31){mySkinId=sid;const found=skins.find(s=>s.id===sid);if(found){myColor=found.color;if(typeof rebuildPlayer==='function')rebuildPlayer()}}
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
  try{musicCtx=new(window.AudioContext||window.webkitAudioContext)();const ctx=musicCtx;const master=ctx.createGain();master.gain.value=mode==='intro'?.065:.027;master.connect(ctx.destination);
    const intro=[261.63,329.63,392,523.25,392,329.63,293.66,349.23,440,587.33,440,349.23];
    const lobby=[261.63,329.63,392,329.63,293.66,349.23,440,349.23,220,261.63,329.63,261.63];
    const seq=mode==='intro'?intro:lobby,tempo=mode==='intro'?190:520;
    const play=()=>{if(!musicCtx||musicMode!==mode)return;const now=ctx.currentTime,base=seq[musicStep%seq.length];[base,base*1.25].forEach((hz,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=i?'sine':'triangle';o.frequency.value=hz;g.gain.setValueAtTime(i?.13:.34,now);g.gain.exponentialRampToValueAtTime(.001,now+(mode==='intro'?.22:.62));o.connect(g);g.connect(master);o.start(now);o.stop(now+(mode==='intro'?.23:.64))});musicStep++;musicTimer=setTimeout(play,tempo)};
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

/* FALL RUSH lobby refresh: full-screen reference-inspired layout + real gender toggle. */
(function(){
'use strict';
const css=document.createElement('style');
css.id='fr-lobby-refresh';
css.textContent=
'#menu{position:fixed!important;inset:0!important;padding:0!important;overflow:hidden!important;align-items:stretch!important;justify-content:stretch!important;background:radial-gradient(ellipse at 50% 45%,#1b1b30 0%,#080811 65%,#030307 100%)!important}'+
'#menu>.home-card{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;display:block!important;overflow:hidden!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important}'+
'#menu .home-brand{position:absolute!important;top:18px!important;left:22px!important;z-index:4!important;text-align:left!important}'+
'#menu .home-brand h1{font-size:clamp(32px,6vw,58px)!important;color:#fff!important;text-shadow:0 3px 0 #555!important}'+
'#menu .home-brand p,#menu .home-kicker{color:#aaa!important}'+
'#menu .currency-row{position:absolute!important;top:14px!important;right:16px!important;left:auto!important;z-index:5!important;display:flex!important;gap:8px!important}'+
'#menu .currency{background:#171722!important;border:1px solid #ffffff33!important;border-radius:16px!important;padding:7px 10px!important}'+
'#menu .profile-label,#menu #name,#menu #sw,#menu .gender-pick,#menu #skin-grid{position:absolute!important;left:20px!important;width:min(30vw,280px)!important;z-index:5!important}'+
'#menu .profile-label{top:126px!important;color:#aaa!important;text-align:left!important}'+
'#menu #name{top:150px!important;background:#191927!important;color:white!important}'+
'#menu #sw{top:198px!important}'+
'#menu .gender-pick{top:240px!important;display:flex!important;gap:8px!important}'+
'#menu .profile-label:nth-of-type(2){top:294px!important}'+
'#menu #skin-grid{top:318px!important;max-height:22vh!important;overflow:auto!important}'+
'#menu #lname,#menu #lv{display:none!important}'+
'#menu .home-play{position:absolute!important;right:22px!important;bottom:20px!important;width:min(34vw,300px)!important;margin:0!important;padding:16px!important;font-size:clamp(20px,3vw,30px)!important;z-index:6!important}'+
'#menu .home-section{position:absolute!important;right:22px!important;bottom:88px!important;width:min(34vw,300px)!important;text-align:center!important;color:#aaa!important}'+
'#menu #quick,#menu #create,#menu .row,#menu #err,#menu>.home-card>small{display:none!important}'+
'#fr-nav{position:absolute!important;left:18px!important;top:50%!important;bottom:auto!important;transform:translateY(-50%)!important;width:150px!important;max-width:22vw!important;display:flex!important;flex-direction:column!important;gap:7px!important;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;z-index:10!important}'+
'#fr-nav button{min-height:40px!important;text-align:left!important;padding:9px 11px!important;border:1px solid #ffffff2b!important;border-radius:11px!important;background:#171725dd!important;box-shadow:none!important;font-size:12px!important}'+
'@media(max-width:700px){#menu .home-brand{top:10px!important;left:12px!important}#menu .currency-row{top:9px!important;right:8px!important}#menu .currency{padding:5px!important;min-width:65px!important}#menu .profile-label,#menu #name,#menu #sw,#menu .gender-pick,#menu #skin-grid{left:10px!important;width:31vw!important}#menu .profile-label{top:104px!important}#menu #name{top:128px!important}#menu #sw{top:174px!important}#menu .gender-pick{top:214px!important}#menu .profile-label:nth-of-type(2){top:260px!important}#menu #skin-grid{top:284px!important;max-height:20vh!important}#fr-nav{left:8px!important;width:112px!important;max-width:25vw!important;gap:5px!important}#fr-nav button{font-size:10px!important;min-height:34px!important;padding:7px 6px!important}#menu .home-play{right:10px!important;bottom:12px!important;width:34vw!important;padding:12px!important}#menu .home-section{right:10px!important;bottom:69px!important;width:34vw!important}}'+
'@media(max-height:430px){#menu .profile-label{top:80px!important}#menu #name{top:102px!important}#menu #sw{top:145px!important}#menu .gender-pick{top:180px!important}#menu .profile-label:nth-of-type(2){top:220px!important}#menu #skin-grid{top:242px!important;max-height:20vh!important}}';
document.head.appendChild(css);

/* Restore the BOY/GIRL controls that the earlier add-on hid. */
try{myGender=localStorage.getItem('fr_gender')==='female'?'female':'male'}catch(e){myGender='male'}
const row=document.querySelector('#menu .gender-pick');
if(row){
 row.style.display='flex';
 const boy=document.getElementById('boy'),girl=document.getElementById('girl');
 if(boy&&girl){
  boy.style.display='inline-flex';girl.style.display='inline-flex';
  boy.classList.toggle('selected',myGender==='male');girl.classList.toggle('selected',myGender==='female');
  boy.onclick=()=>setGender('male');girl.onclick=()=>setGender('female');
 }
}
function setGender(g){
 myGender=g;
 try{localStorage.setItem('fr_gender',g)}catch(e){}
 document.getElementById('boy')?.classList.toggle('selected',g==='male');
 document.getElementById('girl')?.classList.toggle('selected',g==='female');
 if(typeof rebuildPlayer==='function')rebuildPlayer();
}

/* Turn the race course into a clean dark lobby stage while the menu is open. */
let lobbyStage=false,oldBg=null,oldFog=null,oldVisible=[];
function showLobbyStage(){
 if(lobbyStage||typeof scene==='undefined'||typeof me==='undefined')return;
 lobbyStage=true;oldBg=scene.background?scene.background.clone():null;oldFog=scene.fog?scene.fog.clone():null;oldVisible=[];
 if(typeof plats!=='undefined')plats.forEach(p=>{if(p.m){oldVisible.push([p.m,p.m.visible]);p.m.visible=false}});
 if(typeof obs!=='undefined')obs.forEach(o=>{if(o.m){oldVisible.push([o.m,o.m.visible]);o.m.visible=false}});
 scene.background=new THREE.Color(0x080811);scene.fog=new THREE.Fog(0x080811,45,160);
 me.position.set(0,0,0);me.visible=true;
}
function hideLobbyStage(){
 if(!lobbyStage)return;
 if(oldBg)scene.background=oldBg;if(oldFog)scene.fog=oldFog;
 oldVisible.forEach(v=>v[0].visible=v[1]);lobbyStage=false;
}
const menu=document.getElementById('menu');
if(menu)new MutationObserver(()=>{
 if(!menu.classList.contains('hide'))showLobbyStage();else hideLobbyStage();
}).observe(menu,{attributes:true,attributeFilter:['class']});
if(menu&&!menu.classList.contains('hide'))showLobbyStage();
})();
