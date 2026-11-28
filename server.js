const WebSocket = require("ws");
const http = require("http");
const server = http.createServer((req,res)=>{res.writeHead(200,{"content-type":"text/plain"});res.end("FALL RUSH multiplayer server is running");});
const wss = new WebSocket.Server({server});
const rooms = new Map();
let nextId=1;
const send=(ws,obj)=>{if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(obj));};
function code(){let c;do{c=String(Math.floor(100000+Math.random()*900000));}while(rooms.has(c));return c;}
function broadcast(room,obj){for(const p of room.players.values())send(p.ws,obj);}
function players(room){return [...room.players.values()].map(p=>({id:p.id,name:p.name,host:p.id===room.host}));}
function updateRoom(room){broadcast(room,{type:"players",players:players(room)});}
function remove(ws){const p=ws.player;if(!p)return;const room=rooms.get(p.room);if(room){room.players.delete(p.id);if(room.players.size===0)rooms.delete(room.code);else{if(room.host===p.id)room.host=room.players.keys().next().value;updateRoom(room);}}ws.player=null;}
wss.on("connection",ws=>{
 const id=String(nextId++);ws.player={id,name:"Player",room:null};send(ws,{type:"hello",id});
 ws.on("message",raw=>{
  let m;try{m=JSON.parse(raw.toString())}catch{return}
  const p=ws.player;if(!p)return;
  if(m.type==="quick"){
   let room=[...rooms.values()].find(r=>r.quick&&r.players.size<8&&!r.started);
   if(!room){room={code:code(),host:id,players:new Map(),quick:true,started:false};rooms.set(room.code,room);}
   joinRoom(ws,room,m.name);
  }else if(m.type==="create"){
   const c=code(),room={code:c,host:id,players:new Map(),quick:false,started:false};rooms.set(c,room);joinRoom(ws,room,m.name);
  }else if(m.type==="join"){
   const room=rooms.get(String(m.code||""));if(!room){send(ws,{type:"err",message:"Room not found"});return;}
   if(room.started||room.players.size>=8){send(ws,{type:"err",message:"Room is full or match started"});return;}joinRoom(ws,room,m.name);
  }else if(m.type==="leave"){remove(ws)}
  else if(m.type==="start"){
   const room=rooms.get(p.room);if(!room||room.host!==p.id)return;room.started=true;broadcast(room,{type:"start"});
  }else if(m.type==="s"){
   const room=rooms.get(p.room);if(!room)return;
   for(const other of room.players.values())if(other.id!==p.id)send(other.ws,{type:"s",id:p.id,x:+m.x||0,y:+m.y||0,z:+m.z||0,p:+m.p||0});
  }else if(m.type==="fin"){
   const room=rooms.get(p.room);if(!room)return;p.time=Number(m.time)||999999;
   if([...room.players.values()].every(x=>x.time)){let results=[...room.players.values()].map(x=>({name:x.name,time:x.time})).sort((a,b)=>a.time-b.time);broadcast(room,{type:"results",results});room.started=false;for(const x of room.players.values())x.time=null;}
  }
 });
 ws.on("close",()=>remove(ws));
});
function joinRoom(ws,room,name){const p=ws.player;p.name=String(name||"Player").slice(0,18);p.room=room.code;p.time=null;room.players.set(p.id,p);send(ws,{type:"room",code:room.code,host:room.host===p.id,players:players(room)});updateRoom(room);}
const port=process.env.PORT||10000;server.listen(port,()=>console.log("FALL RUSH server listening on "+port));
