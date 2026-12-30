// Only an explicit user action opens a serial port. No firmware is installed here.
window.Board=(()=>{
 let port=null,reader=null,writer=null,handshake='',epoch=0,watch,beat,value='',sending=false,opened=false;
 let status='offline';
 const set=v=>{status=v;window.dispatchEvent(new Event('boardchange'))};
 function supported(){return !!navigator.serial?.requestPort}
 async function stop(reason='offline'){
  ++epoch;clearTimeout(watch);clearInterval(beat);handshake='';opened=false;sending=false;
  let p=port,r=reader,w=writer;port=reader=writer=null;
  set(reason);
  try{if(r){await r.cancel();r.releaseLock()}}catch{}
  try{if(w){await w.close();w.releaseLock()}}catch{}
  try{if(p)await p.close()}catch{}
 }
 async function send(){
  if(!opened||!writer||sending||!value)return;
  const id=epoch,frame=value;sending=true;
  try{
   await writer.write(new TextEncoder().encode(frame+'\n'));
   if(id!==epoch)return;
   clearTimeout(watch);
   if(handshake!==frame)set('linking');
   watch=setTimeout(()=>{if(id===epoch)stop('fail')},3500);
  }catch{if(id===epoch)stop('fail')}
  finally{if(id===epoch){sending=false;if(frame!==value)send()}}
 }
 async function connect(){
  if(port)return stop();
  if(!supported())return set('unavailable');
  if(status==='linking')return;
  const id=++epoch;set('linking');
  try{
   const p=await navigator.serial.requestPort();
   if(epoch!==id)return;
   port=p;await p.open({baudRate:115200});if(epoch!==id){await p.close();return}
   const r=reader=p.readable.getReader();writer=p.writable.getWriter();
   const dec=new TextDecoder();let buf='';
   setTimeout(()=>{if(epoch===id){opened=true;send();beat=setInterval(send,12000)}},2000);
   while(epoch===id){
    const part=await r.read();if(epoch!==id)return;
    if(part.done)throw Error('closed');
    buf+=dec.decode(part.value,{stream:true});
    if(buf.length>1024)throw Error('invalid');
    const lines=buf.split('\n');buf=lines.pop();
    for(const line of lines){
     if(opened&&line.trim()==='OK '+value){clearTimeout(watch);handshake=value;set('online')}
     if(opened&&line.trim()==='ERR QO1')throw Error('frame')
    }
   }
  }catch(e){if(epoch===id)stop(e.name==='NotFoundError'?'offline':'fail')}
 }
 return {supported,connect,stop,connected:()=>!!port,state:()=>status,
  update:(i,p,k)=>{const f=['QO1',i,p,k].join(',');if(f!==value){value=f;if(opened){handshake='';set('linking');send()}}}}
})();
