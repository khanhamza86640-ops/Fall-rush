/* Offline checks for FALL RUSH. Run:  node test-fallrush.js   (no network, no `ws` needed: sockets are faked)
   Put it in the same folder as index.html and server.js. */
const fs=require('fs'),path=require('path'),cp=require('child_process'),assert=require('assert');
const dir=__dirname,html=fs.readFileSync(path.join(dir,'index.html'),'utf8'),srv=fs.readFileSync(path.join(dir,'server.js'),'utf8');
let pass=0;const ok=(c,m)=>{assert(c,'FAILED: '+m);pass++;console.log('  ok  '+m)};
/* --- timer tracking so we can prove nothing is left running --- */
const live=new Set(),_st=global.setTimeout,_ct=global.clearTimeout;
global.setTimeout=(f,ms,...a)=>{const h=_st(()=>{live.delete(h);f(...a)},ms);live.add(h);return h};
global.clearTimeout=h=>{live.delete(h);_ct(h)};
const sleep=ms=>new Promise(r=>_st(r,ms));
(async()=>{
console.log('1. syntax');
const clientJs=html.split('<script>')[1].split('</script>')[0];fs.writeFileSync('/tmp/_client.js',clientJs);
for(const f of [path.join(dir,'server.js'),'/tmp/_client.js'])cp.execFileSync(process.execPath,['--check',f]);ok(true,'server.js and the index.html script pass node --check');
ok(html.includes('function makeChar(color,skinId=mySkinId){')&&html.includes('const g=new THREE.Group(),skin=Number(skinId)||0;'),'current 3D runner character factory and skin support present');
console.log('2. level generator (client copy vs server copy)');
const blk=s=>s.split('//#GEN_START')[1].split('//#GEN_END')[0];ok(blk(html)===blk(srv),'generator source is byte-identical in client and server');
const G=new Function(blk(srv)+';return{genLevel,levelLen,GEN_SEED,BASE}')(),G2=new Function(blk(html)+';return{genLevel,levelLen,GEN_SEED}')();
let same=true,bad=[];for(let n=1;n<=3000;n++){const a=G.genLevel(n,G.GEN_SEED),b=G2.genLevel(n,G2.GEN_SEED);if(JSON.stringify(a)!==JSON.stringify(b)||G.levelLen(a)!==G2.levelLen(b))same=false}
ok(same,'levels 1-3000 identical for client and server');
ok(JSON.stringify(G.genLevel(777,'FALLRUSH-1'))===JSON.stringify(G.genLevel(777,'FALLRUSH-1')),'same seed+level -> same course on repeat');
ok(JSON.stringify(G.genLevel(777,'FALLRUSH-1'))!==JSON.stringify(G.genLevel(777,'OTHER')),'different seed -> different course');
ok(G.BASE.length===8&&G.genLevel(8,'x')===G.BASE[7],'original 8 levels kept as levels 1-8');
const uniq=new Set();for(let n=9;n<=500;n++)uniq.add(JSON.stringify(G.genLevel(n,G.GEN_SEED).s));ok(uniq.size===492,'levels 9-500 are all different layouts');
for(let n=9;n<=5000;n++){const L=G.genLevel(n,G.GEN_SEED);let haz=0;for(const s of L.s){const [t,a,b,c,d]=s;
 if(t==='hop'){if(!(c<=3.5&&b<=2.1))bad.push([n,s])}else if(t==='steps'){if(!(b<=4&&c>=3.1&&d>=3))bad.push([n,s])}else if(t==='bridge'){if(!(b>=1.8))bad.push([n,s])}
 else if(t==='sweep'){if(!(b<=2.2))bad.push([n,s])}else if(t==='gauntlet'||t==='swing'){if(!(b<=2.1))bad.push([n,s])}else if(t==='spin'){if(!(b<=2.5))bad.push([n,s])}else if(t==='rise'){if(!(b<=2.2))bad.push([n,s])}else if(t==='slide'){if(!(b<=2.0))bad.push([n,s])}
 if(!['flat','cp'].includes(t)){haz++;if(haz>3)bad.push([n,'no checkpoint within 3 hazards'])}if(t==='cp')haz=0}
 if(!isFinite(G.levelLen(L)))bad.push([n,'len'])}
ok(bad.length===0,'levels 9-5000 stay inside the playable parameter limits (hop gap<=3.5, step gap<=4, speeds<=2.5, bridge>=1.8, checkpoint every <=3 hazards) '+(bad[0]?JSON.stringify(bad[0]):''));
const avg=(a,b)=>{let s=0;for(let n=a;n<=b;n++)s+=G.levelLen(G.genLevel(n,G.GEN_SEED));return s/(b-a+1)};
ok(avg(9,20)<avg(60,80)&&G.levelLen(G.genLevel(9,G.GEN_SEED))>200,'courses get longer as level number grows (avg len L9-20 '+Math.round(avg(9,20))+' -> L60-80 '+Math.round(avg(60,80))+')');
console.log('3. client/server message compatibility');
const cSend=new Set([...clientJs.matchAll(/(?:net\(\{|stringify\(\{)t:'(\w+)'/g)].map(m=>m[1]));[...clientJs.matchAll(/choose\('(\w+)'\)/g)].forEach(m=>cSend.add(m[1]));
const sHandles=new Set([...srv.split('switch(m.t){')[1].split("catch(e){console.error('msg error'")[0].matchAll(/case '(\w+)'/g)].map(m=>m[1]));
const cHandles=new Set([...clientJs.split('function onMsg')[1].split('function updRemotes')[0].matchAll(/case '(\w+)'/g)].map(m=>m[1]));
const sSends=new Set([...srv.matchAll(/\{t:'(\w+)'/g)].map(m=>m[1]));
console.log('     client sends:',[...cSend].join(' '));console.log('     server handles:',[...sHandles].join(' '));
ok([...cSend].every(t=>sHandles.has(t)),'every message the client sends is handled by the server');
ok([...sSends].every(t=>cHandles.has(t)),'every message the server sends is handled by the client ('+[...sSends].join(' ')+')');
/* --- Hub simulations with fake sockets --- */
const {Hub,CFG}=require(path.join(dir,'server.js'));
Object.assign(CFG,{COUNT_MS:30,CAP_MS:150,QUICK_WAIT:120,QUICK_FULL:40,READY_WAIT:250,READY_FAST:40,RESULTS_MS:400,MAX_SPEED:1e9,MIN_TIME:0});
const hub=new Hub();let uidN=0;
class Cl{constructor(name){this.name=name;this.msgs=[];this.ws={readyState:1,send:s=>this.msgs.push(JSON.parse(s))};this.p=hub.connect(this.ws);this.uid=(''+(++uidN)).padStart(24,'a')}
 tx(o){hub.message(this.p,JSON.stringify(o))}
 of(t){return this.msgs.filter(m=>m.t===t)}last(t){const a=this.of(t);return a[a.length-1]}
 prof(extra){return{name:this.name,color:0xff4f6d,uid:this.uid,ul:1,tok:'',...extra}}
 async finish(){await sleep(30);this.tx({t:'s',x:0,y:1,z:-9999,r:0,vx:0,vz:0,g:1,st:0});await sleep(40);this.tx({t:'fin'})}
 st(){return this.last('room')&&this.last('room').st}}
const quiet=()=>sleep(CFG.READY_FAST+90);
console.log('4. private room: create / join / independent NEXT LEVEL vs BACK TO LOBBY');
let A=new Cl('Ann'),B=new Cl('Bob');A.tx({t:'create',level:1,...A.prof()});const code=A.last('room').code;ok(/^\d{6}$/.test(code)&&A.last('room').level===1,'create -> 6-digit code, level 1');
B.tx({t:'join',code,...B.prof()});ok(B.last('room').players.length===2,'join by code works');
A.tx({t:'start'});const sa=A.last('start'),sb=B.last('start');ok(sa&&sb&&sa.rid===sb.rid&&sa.seed===sb.seed&&sa.level===1&&sa.pl.length===2,'both get the same start message (level, seed, race id, 2 racers)');
ok(JSON.stringify(G.genLevel(sa.level,sa.seed))===JSON.stringify(G2.genLevel(sb.level,sb.seed)),'both players build the identical course from that message');
A.tx({t:'start'});ok(A.of('start').length===1,'duplicate start ignored');
await sleep(40);A.tx({t:'s',x:1,y:1,z:-5,r:0,vx:0,vz:1,g:1,st:0});await sleep(10);ok(B.of('s').length===1&&A.of('s').length===0,'positions are relayed to the other racer only');
await A.finish();ok(A.last('fin')&&A.last('fin').pos===1,'server validated finish #1');ok(A.last('prog')&&A.last('prog').ul===2,'server issued a signed progress token (level 2 unlocked)');
await B.finish();await sleep(30);const ra=A.last('results'),rb=B.last('results');ok(ra&&rb&&ra.ranking.map(r=>r.name).join()==='Ann,Bob'&&ra.fin&&rb.fin,'both receive results with ranking Ann,Bob');
A.tx({t:'next',rid:ra.rid});A.tx({t:'next',rid:ra.rid});B.tx({t:'lobby',rid:rb.rid});
ok(A.st()==='ready'&&A.last('room').level===2,'Ann chose NEXT: she is queued for level 2');ok(B.st()==='lobby','Bob chose BACK TO LOBBY: he is in the lobby, nothing forced on him');
await quiet();const s2=A.last('start');ok(s2&&s2.level===2&&s2.pl.length===1&&A.of('start').length===2,'Ann\'s level-2 race started alone, exactly once (no duplicate from double click)');
ok(B.of('start').length===1&&B.st()==='lobby','Bob did not get dragged into it');
B.tx({t:'start'});ok(B.of('start').length===2&&B.last('start').level===1,'Bob (lobby) can start his own level-1 race while Ann races level 2 (host is busy -> not blocked)');
await sleep(60);const n0=B.of('s').length;A.tx({t:'s',x:0,y:1,z:-3,r:0,vx:0,vz:0,g:1,st:0});await sleep(10);ok(B.of('s').length===n0,'no position leaks between different heats (Ann on level 2, Bob on level 1)');
console.log('5. disconnects');
B.tx({t:'s',x:0,y:1,z:-9999,r:0,vx:0,vz:0,g:1,st:0});hub.disconnect(B.p);ok(hub.rooms.get(code).members.length===1&&hub.rooms.get(code).host===A.p.id,'racer disconnect removes him, host stays/passes on');
await A.finish();await sleep(40);ok(A.last('results')&&A.last('results').level===2,'remaining racer still gets results (no waiting for the dropped player)');
A.tx({t:'lobby',rid:A.last('results').rid});hub.disconnect(A.p);ok(!hub.rooms.has(code),'empty room is deleted');
/* disconnect while others are queued */
let C1=new Cl('C1'),C2=new Cl('C2'),C3=new Cl('C3');C1.tx({t:'create',level:1,...C1.prof()});const c2=C1.last('room').code;C2.tx({t:'join',code:c2,...C2.prof()});C3.tx({t:'join',code:c2,...C3.prof()});
C1.tx({t:'start'});await sleep(40);await C1.finish();await C2.finish();await sleep(30);hub.disconnect(C3.p);await sleep(30);
ok(C1.last('results')&&C1.last('results').ranking.length===2,'racer dropping out does not stall the heat');
C1.tx({t:'next',rid:C1.last('results').rid});C2.tx({t:'next',rid:C2.last('results').rid});await quiet();ok(C1.last('start').level===2&&C1.last('start').pl.length===2,'two players who both chose NEXT race together at level 2');
await sleep(40);const m0=C2.of('s').length;C1.tx({t:'s',x:0,y:1,z:-5,r:0,vx:0,vz:0,g:1,st:0});await sleep(10);ok(C2.of('s').length===m0+1,'...and see each other');
hub.disconnect(C1.p);hub.disconnect(C2.p);
/* decision timeout */
let D1=new Cl('D1'),D2=new Cl('D2');D1.tx({t:'create',level:1,...D1.prof()});D2.tx({t:'join',code:D1.last('room').code,...D2.prof()});D1.tx({t:'start'});await sleep(40);await D1.finish();await D2.finish();await sleep(30);
D1.tx({t:'next',rid:D1.last('results').rid});await sleep(CFG.READY_WAIT+80);ok(D1.last('start')&&D1.last('start').pl.length===1,'one player undecided on results cannot hold the other back past READY_WAIT ('+CFG.READY_WAIT+'ms)');
await sleep(CFG.RESULTS_MS+100);ok(D2.st()==='lobby','undecided player is sent to the lobby after the results timeout');
hub.disconnect(D1.p);hub.disconnect(D2.p);
console.log('5b. player who does not finish (DNF) retries while the finisher moves on');
let F1=new Cl('F1'),F2=new Cl('F2');F1.tx({t:'create',level:1,...F1.prof()});F2.tx({t:'join',code:F1.last('room').code,...F2.prof()});F1.tx({t:'start'});await sleep(40);await F1.finish();await sleep(CFG.CAP_MS+80);
const rf1=F1.last('results'),rf2=F2.last('results');ok(rf1&&rf2&&rf1.fin&&!rf2.fin&&rf2.ranking[1].time===null,'race ends after the cap; F2 is listed as did-not-finish');
F1.tx({t:'next',rid:rf1.rid});F2.tx({t:'next',rid:rf2.rid});ok(F1.last('room').level===2&&F2.last('room').level===1,'finisher queues level 2, DNF player queues a retry of level 1 (separate groups)');
await quiet();ok(F1.last('start').level===2&&F1.last('start').pl.length===1&&F2.last('start').level===1&&F2.last('start').pl.length===1,'two independent heats on different levels, each with only its own players');
hub.disconnect(F1.p);hub.disconnect(F2.p);
console.log('6. quick match');
let Q1=new Cl('Q1'),Q2=new Cl('Q2'),Q3=new Cl('Q3'),Q5=new Cl('Q5');Q1.tx({t:'quick',level:1,...Q1.prof()});Q2.tx({t:'quick',level:1,...Q2.prof()});Q3.tx({t:'quick',level:2,...Q3.prof({ul:1})});
ok(Q1.last('room').code===Q2.last('room').code&&Q3.last('room').code!==Q1.last('room').code,'same level -> same lobby; other level -> other lobby');
ok(Q3.last('room').level===2,'quick level 2 allowed (<= free levels)');
await sleep(CFG.QUICK_WAIT+80);ok(Q1.last('start')&&Q2.last('start')&&!Q3.last('start'),'quick race starts with 2 players; the lone level-2 player keeps waiting');
await sleep(40);await Q1.finish();await Q2.finish();await sleep(30);
Q1.tx({t:'next',rid:Q1.last('results').rid});Q2.tx({t:'lobby',rid:Q2.last('results').rid});
ok(Q1.last('room').code===Q3.last('room').code&&Q1.last('room').level===2,'Q1 pressed NEXT: matched into the level-2 lobby with Q3');ok(Q2.st()==='lobby'&&Q2.last('room').level===1&&Q2.last('room').players.length===1,'Q2 pressed BACK TO LOBBY: stays in his own level-1 lobby');
await sleep(CFG.QUICK_WAIT+80);ok(Q1.last('start').level===2&&Q3.last('start').level===2&&Q1.last('start').pl.length===2,'Q1 and Q3 race together on level 2');
Q5.tx({t:'quick',level:1,...Q5.prof()});ok(Q5.last('room').code===Q2.last('room').code,'a new level-1 player joins Q2 in the level-1 lobby');
for(const c of [Q1,Q2,Q3,Q5])hub.disconnect(c.p);
console.log('7. validation & progress');
let V=new Cl('V');for(const bad of ['x',-1,0,3.5,1e9,null,{}]){V.tx({t:'create',level:bad,...V.prof()});}ok(V.of('err').length===7&&!V.p.room,'invalid level numbers rejected on create (7/7)');
V.tx({t:'create',level:60,...V.prof()});ok(V.last('room').level===8,'unverified player asking for level 60 is clamped to 8');hub.disconnect(V.p);
V=new Cl('V2');V.tx({t:'create',level:60,...V.prof({ul:60,tok:'0'.repeat(32)})});ok(V.last('room').level===8,'forged progress token ignored');hub.disconnect(V.p);
V=new Cl('V3');V.tx({t:'create',level:500,...V.prof({ul:500,tok:hub.sign(V.uid,500)})});ok(V.last('room').level===500,'server-signed token unlocks level 500');
V.tx({t:'setlevel',level:501});ok(V.last('err').m==='Level locked','setlevel above own progress refused');V.tx({t:'setlevel',level:'9'});ok(V.of('err').length===2,'setlevel with non-integer refused');
V.tx({t:'start'});await sleep(40);ok(V.last('start').level===500&&JSON.stringify(G.genLevel(500,V.last('start').seed)).length>50,'level 500 race starts with a generated course');
await V.finish();await sleep(30);ok(V.last('prog').ul===501,'finishing level 500 -> verified progress 501');V.tx({t:'next',rid:V.last('results').rid});await quiet();ok(V.last('start').level===501,'NEXT LEVEL from 500 starts level 501');hub.disconnect(V.p);
let X=new Cl('Xa'),Y=new Cl('Ya');X.tx({t:'create',level:1,...X.prof()});for(let i=0;i<3;i++){const c=new Cl('f'+i);c.tx({t:'join',code:X.last('room').code,...c.prof()});}
Y.tx({t:'join',code:X.last('room').code,...Y.prof()});ok(Y.last('err').m==='Room is full','5th player refused (max 4)');Y.tx({t:'join',code:'123456',...Y.prof()});ok(Y.last('err').m==='Room not found','unknown code refused');
X.tx({t:'start'});await sleep(30);ok(X.last('start').pl.length===4,'4 players race together');
Y.tx({t:'quick',level:1,...Y.prof()});Y.tx({t:'join',code:Y.last('room').code,...Y.prof()});ok(Y.of('err').some(e=>e.m==='Already in a room'),'a second join/create while in a room is refused');
console.log('8. cheating checks');
CFG.MIN_TIME=5;let E1=new Cl('E1');E1.tx({t:'create',level:1,...E1.prof()});E1.tx({t:'start'});await sleep(50);E1.tx({t:'fin'});ok(!E1.last('fin'),'finish without ever reaching the finish line rejected');
await E1.finish();ok(!E1.last('fin'),'impossibly fast finish rejected (MIN_TIME)');CFG.MIN_TIME=0;E1.tx({t:'s',x:0,y:1,z:-5,r:0,vx:0,vz:0,g:1,st:0});await sleep(40);E1.tx({t:'s',x:0,y:1,z:-9999,r:0,vx:0,vz:0,g:1,st:0});E1.tx({t:'fin'});ok(E1.last('fin'),'legit finish accepted afterwards');
E1.tx({t:'s',x:NaN,y:1,z:1,r:0,vx:0,vz:0});hub.message(E1.p,'{bad json');hub.message(E1.p,JSON.stringify({t:'next',rid:'x'}));ok(true,'garbage / NaN / stale messages do not crash the hub');
console.log('9. cleanup');
hub.shutdown();await sleep(CFG.RESULTS_MS+CFG.CAP_MS+300);ok(hub.rooms.size===0&&live.size===0,'after shutdown no rooms and no pending timers remain ('+live.size+' timers)');
console.log('\nALL '+pass+' CHECKS PASSED');
})().catch(e=>{console.error(e.message||e);process.exit(1)});
