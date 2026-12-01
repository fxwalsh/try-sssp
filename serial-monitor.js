const BAUD=115200;
const c=document.getElementById('connectButton');
const d=document.getElementById('disconnectButton');
const x=document.getElementById('clearButton');
const s=document.getElementById('status');
const g=document.getElementById('log');
const L=document.getElementById('light');
const N=document.getElementById('sound');
const R=document.getElementById('rotary');
const B=document.getElementById('button');
let p,r,on=false;
const st=t=>s.textContent=t;
const flag=v=>{c.disabled=v;d.disabled=!v};
const row=t=>{g.textContent+=t+'\n';g.scrollTop=g.scrollHeight};
const reset=()=>{L.textContent='-';N.textContent='-';R.textContent='-';B.textContent='-'};
const paint=o=>{
  L.textContent=o.light??'-';N.textContent=o.sound??'-';R.textContent=o.rotary??'-';
  B.textContent=o.button===true?'Pressed':o.button===false?'Released':'-';
};
const parse=t=>{
  const m=t.trim();if(!m)return;row(m);
  try{paint(JSON.parse(m))}catch{}
};
const loop=async()=>{
  const td=new TextDecoder();let b='';
  while(p&&p.readable&&on){
    r=p.readable.getReader();
    try{while(on){
      const {value,done}=await r.read();if(done)break;
      b+=td.decode(value,{stream:true});
      const a=b.split(/\r?\n/);b=a.pop()||'';for(const l of a)parse(l);
    }}finally{r.releaseLock();r=undefined}
  }
};
const off=async()=>{
  on=false;if(r)await r.cancel();if(p)await p.close();
  p=undefined;flag(false);st('Disconnected');
};
const onClick=async()=>{
  if(!('serial' in navigator)){st('Web Serial unavailable');return}
  try{p=await navigator.serial.requestPort();await p.open({baudRate:BAUD});
    on=true;flag(true);st('Connected');loop().catch(async e=>{row('[error] '+e.message);await off()})
  }catch(e){st('Connect failed: '+e.message)}
};
c.addEventListener('click',onClick);
d.addEventListener('click',()=>off().catch(e=>st('Disconnect failed: '+e.message)));
x.addEventListener('click',()=>{g.textContent='';reset()});
navigator.serial?.addEventListener('disconnect',()=>{if(p)off().catch(()=>{})});
reset();
flag(false);
