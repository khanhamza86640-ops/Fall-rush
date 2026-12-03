/* FALL RUSH upgrade layer: local wallet, character shop and customization. */
(function(){
'use strict';
const KEY='fr_wallet_v1', SKINKEY='fr_skins_v1', DAILY='fr_daily_v1';
const palette=[0xff4f6d,0xffc928,0x3ddc97,0x4cc9f0,0xb072ff,0xff8fab,0xff9a3c,0x20c7c9,0x7c4dff,0x222b55];
const catalog=[
 {id:0,name:'Cherry Pop',color:0xff4f6d,cost:0,kind:'starter'},
 {id:1,name:'Sunshine',color:0xffc928,cost:0,kind:'starter'},
 {id:2,name:'Mint Dash',color:0x3ddc97,cost:0,kind:'starter'},
 {id:3,name:'Sky Buddy',color:0x4cc9f0,cost:250,kind:'coins'},
 {id:4,name:'Royal Purple',color:0xb072ff,cost:400,kind:'coins'},
 {id:5,name:'Cotton Candy',color:0xff8fab,cost:550,kind:'coins'},
 {id:6,name:'Tangerine',color:0xff9a3c,cost:700,kind:'coins'},
 {id:7,name:'Aqua Star',color:0x20c7c9,cost:25,kind:'gems'},
 {id:8,name:'Violet Legend',color:0x7c4dff,cost:40,kind:'gems'},
 {id:9,name:'Midnight',color:0x222b55,cost:60,kind:'gems'}
];
let wallet={coins:1000,gems:100};
try{const old=JSON.parse(localStorage.getItem(KEY)||'null');if(old&&Number.isFinite(old.coins)&&Number.isFinite(old.gems))wallet=old}catch(e){}
let owned=[0,1,2];try{const x=JSON.parse(localStorage.getItem(SKINKEY)||'null');if(Array.isArray(x))owned=x}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(wallet));localStorage.setItem(SKINKEY,JSON.stringify(owned))}catch(e){}}
function money(n){return Math.max(0,Math.floor(n)).toLocaleString('en-IN')}
function colorHex(c){return '#'+c.toString(16).padStart(6,'0')}
function ensureStyle(){
 const s=document.createElement('style');s.textContent=
 '#fr-extra{display:flex;gap:7px;margin-top:9px}#fr-extra .btn{margin:0;flex:1;padding:10px 4px;font-size:13px}#fr-panel{position:fixed;inset:0;z-index:20;background:#20134ddd;display:none;align-items:center;justify-content:center;padding:14px}#fr-panel.open{display:flex}#fr-box{width:min(94vw,520px);max-height:90vh;overflow:auto;background:linear-gradient(145deg,#fff,#e8e3ff);border:3px solid #fff;border-radius:24px;padding:16px;color:#2b1b5a;box-shadow:0 12px 0 #0004}#fr-head{display:flex;align-items:center;justify-content:space-between;gap:8px}#fr-head h2{margin:0;font-size:25px}#fr-close{border:0;border-radius:12px;padding:8px 12px;background:#2b1b5a;color:white;font-weight:900}#fr-wallet{display:flex;gap:8px;margin:12px 0}#fr-wallet span{flex:1;background:#2b1b5a;color:white;border-radius:12px;padding:9px;text-align:center;font-weight:900}#fr-items{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px} .fr-item{background:#f1efff;border:2px solid #d7d0ff;border-radius:16px;padding:10px;text-align:center} .fr-avatar{width:55px;height:55px;border-radius:45% 45% 42% 42%;margin:2px auto 8px;position:relative;box-shadow:inset -7px -8px 0 #0002,0 4px 0 #0002} .fr-eyes{position:absolute;left:14px;right:14px;top:21px;display:flex;justify-content:space-between}.fr-eyes i{width:8px;height:12px;border-radius:50%;background:white;box-shadow:inset 0 -3px 0 #333} .fr-item b{display:block;font-size:13px}.fr-item small{margin:3px 0 7px;font-size:11px}.fr-buy{border:0;border-radius:10px;background:#ff3d8b;color:#fff;padding:8px 10px;font-weight:900;width:100%}.fr-buy:disabled{background:#28a879}.fr-tabs{display:flex;gap:7px;margin:10px 0}.fr-tabs button{flex:1;border:0;border-radius:10px;padding:9px;background:#dcd6ff;color:#2b1b5a;font-weight:900}.fr-tabs button.active{background:#4a6cff;color:white}#fr-note{font-size:12px;font-weight:700;min-height:18px;margin-top:8px}#fr-daily{width:100%;border:0;border-radius:12px;background:#ffc928;color:#2b1b5a;padding:11px;font-weight:1000;margin:8px 0}';
 document.head.appendChild(s);
}
function addPanel(){
 ensureStyle();
 const host=document.querySelector('#menu .home-card');if(!host)return;
 const actions=document.createElement('div');actions.id='fr-extra';
 actions.innerHTML='<button class="btn sec" id="fr-shop">🛍️ SHOP</button><button class="btn sec" id="fr-custom">🎨 CUSTOMIZE</button><button class="btn sec" id="fr-daily-open">🎁 DAILY</button>';
 const anchor=host.querySelector('.home-section');host.insertBefore(actions,anchor);
 const panel=document.createElement('div');panel.id='fr-panel';panel.innerHTML='<div id="fr-box"><div id="fr-head"><h2 id="fr-title">CHARACTER SHOP</h2><button id="fr-close">✕ CLOSE</button></div><div id="fr-wallet"></div><button id="fr-daily">🎁 CLAIM DAILY REWARD</button><div class="fr-tabs"><button class="active" data-tab="all">ALL</button><button data-tab="owned">OWNED</button><button data-tab="coins">COINS</button><button data-tab="gems">DIAMONDS</button></div><div id="fr-items"></div><div id="fr-note">Unlock skins with coins or diamonds. Your collection is saved on this device.</div></div>';
 document.body.appendChild(panel);
 document.getElementById('fr-close').onclick=close;
 document.getElementById('fr-shop').onclick=()=>open('shop');
 document.getElementById('fr-custom').onclick=()=>open('custom');
 document.getElementById('fr-daily-open').onclick=()=>open('daily');
 panel.addEventListener('click',e=>{if(e.target===panel)close()});
 panel.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{panel.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));render(b.dataset.tab)});
 document.getElementById('fr-daily').onclick=claimDaily;
 render('all');updateWallet();
}
function updateWallet(){
 const a=document.querySelector('.currency.coin b'),b=document.querySelector('.currency.gem b');
 if(a)a.textContent=money(wallet.coins);if(b)b.textContent=money(wallet.gems);
 const w=document.getElementById('fr-wallet');if(w)w.innerHTML='<span>🪙 '+money(wallet.coins)+' COINS</span><span>💎 '+money(wallet.gems)+' DIAMONDS</span>';
}
let tab='all',mode='shop';
function render(filter){
 tab=filter||'all';const box=document.getElementById('fr-items');if(!box)return;box.textContent='';
 catalog.filter(c=>filter==='owned'?owned.includes(c.id):filter==='coins'?c.kind==='coins':filter==='gems'?c.kind==='gems':true).forEach(c=>{
 const item=document.createElement('div');item.className='fr-item';
 const av=document.createElement('div');av.className='fr-avatar';av.style.background=colorHex(c.color);av.innerHTML='<span class="fr-eyes"><i></i><i></i></span>';
 const name=document.createElement('b');name.textContent=c.name;
 const cost=document.createElement('small');cost.textContent=c.cost===0?'FREE':(c.kind==='gems'?'💎 ':'🪙 ')+c.cost;
 const btn=document.createElement('button');btn.className='fr-buy';
 const isOwned=owned.includes(c.id),isSelected=(typeof myColor!=='undefined'&&myColor===c.color);
 btn.textContent=isOwned?(isSelected?'EQUIPPED':'EQUIP'):'UNLOCK';
 btn.disabled=isOwned&&isSelected;
 btn.onclick=()=>{if(!isOwned){if(c.kind==='gems'?wallet.gems<c.cost:wallet.coins<c.cost){note('Not enough currency yet. Play matches and claim daily rewards.');return}if(c.kind==='gems')wallet.gems-=c.cost;else wallet.coins-=c.cost;owned.push(c.id);save();note(c.name+' unlocked!')}if(typeof myColor!=='undefined'){myColor=c.color;try{localStorage.setItem('fr_col',myColor)}catch(e){}if(typeof rebuildPlayer==='function')rebuildPlayer();const sw=document.getElementById('sw');if(sw){[...sw.children].forEach(x=>x.classList.remove('on'));const idx=palette.indexOf(c.color);if(idx>=0&&sw.children[idx])sw.children[idx].classList.add('on')}}save();updateWallet();render(tab)};
 item.append(av,name,cost,btn);box.appendChild(item);
 });
 updateWallet();
}
function note(s){const n=document.getElementById('fr-note');if(n)n.textContent=s}
function open(which){mode=which;const p=document.getElementById('fr-panel');if(!p)return;p.classList.add('open');document.getElementById('fr-title').textContent=which==='custom'?'CHARACTER CUSTOMIZATION':which==='daily'?'DAILY REWARD':'CHARACTER SHOP';const tabs=p.querySelector('.fr-tabs');tabs.style.display=which==='daily'?'none':'flex';document.getElementById('fr-daily').style.display=which==='daily'?'block':'block';render(which==='custom'?'owned':'all');if(which==='daily')note('Come back every day for a free diamond reward.');}
function close(){const p=document.getElementById('fr-panel');if(p)p.classList.remove('open')}
function claimDaily(){const today=new Date().toISOString().slice(0,10);let last='';try{last=localStorage.getItem(DAILY)||''}catch(e){}if(last===today){note('Daily reward already claimed. Come back tomorrow!');return}wallet.gems+=10;try{localStorage.setItem(DAILY,today)}catch(e){}save();updateWallet();note('Success! +10 diamonds added.');}
function reward(coins,gems){wallet.coins+=coins||0;wallet.gems+=gems||0;save();updateWallet();note('Match reward: +'+(coins||0)+' coins'+(gems?' and +'+gems+' diamonds':''));}
function patchRewards(){
 if(typeof window.finish==='function'&&!window.finish.__frPatched){const old=window.finish;window.finish=function(){if(typeof online!=='undefined'&&!online)reward(100,0);return old.apply(this,arguments)};window.finish.__frPatched=true}
 if(typeof window.showResults==='function'&&!window.showResults.__frPatched){const old=window.showResults;window.showResults=function(ranking){const mine=ranking&&ranking.findIndex(x=>typeof myId!=='undefined'&&x.id===myId);if(mine===0)reward(150,2);else if(mine>0)reward(75,0);return old.apply(this,arguments)};window.showResults.__frPatched=true}
}
function init(){addPanel();patchRewards();setInterval(patchRewards,1000);updateWallet();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();