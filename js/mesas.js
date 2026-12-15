(() => {
  'use strict';
  const params=new URLSearchParams(location.search);
  const mesa=params.get('mesa'), qr=params.get('qr');
  if(!mesa||!qr)return;
  const query=new URLSearchParams({mesa,qr});
  const state=document.querySelector('#mesaEstado');
  const button=document.querySelector('#mesaEnviar');
  const cancel=document.querySelector('#mesaCancelar');
  const tableLabel=document.querySelector('#boniMesa');
  const dock=document.querySelector('#boniDock');
  const receipt=document.querySelector('#boniSent');
  const gesture=document.querySelector('.boni-receipt .boni-gesture');
  const book=WicklowLibreta;
  const key='wicklow.mesa.'+mesa+'.'+qr;
  let pending=null, ticket=null, busy=false, authorized=false, active=false, visitId=null, polling=false;
  let confirming=false;
  let sentProducts=[];
  let notice='';
  let saved={};
  try {saved=JSON.parse(sessionStorage.getItem(key)||'{}')}catch{}
  function persist(){
    try {sessionStorage.setItem(key,JSON.stringify({visitId,pending,ticket,sentProducts,lines:book.lines()}))}catch{}
  }
  function paint(){
    button.hidden=!authorized||(!pending&&(!active||!book.lines().length));
    button.disabled=busy;
    button.textContent=pending?'Reintentar envío':confirming?'Confirmar envío':'Enviar comanda';
    cancel.hidden=!confirming||button.hidden;
  }
  async function request(route,options,tail=''){
    const result=await fetch('/api/mesas/'+route+'?'+query+tail,{signal:AbortSignal.timeout(8000),...options});
    const data=await result.json();
    if(!result.ok)throw Object.assign(Error(data.error||'Servicio ocupado'),{status:result.status,code:data.code});
    return data;
  }
  function showTicket(){
    if(ticket)state.textContent='Mesa '+mesa+' · Comanda '+ticket.number+' · '+ticket.status+(active?'':' · Mesa cerrada');
  }
  function showState(){
    showReceipt();
    if(confirming&&active)state.textContent='¿Está completo? Bonifacio enviará estos productos a cocina para la mesa '+mesa+'.';
    else if(notice)state.textContent=notice;
    else if(pending)state.textContent='Confirma el envío pendiente. Lo que anotes ahora se queda para el siguiente pedido.';
    else if(ticket)showTicket();
    else state.textContent='Mesa '+mesa+(active?' · Revisa tu libreta antes de enviar.':' · Cerrada. Pide al personal que la abra.');
  }
  function showReceipt(){
    receipt.hidden=!ticket;
    if(!ticket||receipt.dataset.id===ticket.id)return;
    receipt.dataset.id=ticket.id;
    const list=receipt.querySelector('ul');
    list.replaceChildren();
    for(const item of ticket.items){
      const row=document.createElement('li');
      row.textContent=item.qty+' × '+item.name+(item.size?' · '+item.size:'');
      list.append(row);
    }
    receipt.querySelector('.boni-total').textContent='Total enviado · $'+ticket.total.toLocaleString('es-MX')+' MXN';
  }
  function code(){
    if(crypto.randomUUID)return crypto.randomUUID();
    const hex=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
    return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
  }
  function mergeLines(previous,current){
    const quantities=new Map();
    for(const {id,qty} of [...previous,...current]) quantities.set(id,(quantities.get(id)||0)+qty);
    return [...quantities].map(([id,qty])=>({id,qty}));
  }
  function withoutPending(lines){
    const sent=new Map(pending.lines.map(line=>[line.id,line.qty]));
    return lines.map(line=>({...line,qty:line.qty-(sent.get(line.id)||0)})).filter(line=>line.qty>0);
  }
  async function sync(){
    if(polling||busy)return;
    polling=true;
    try{
      const session=await request('sesion');
      if(busy)return;
      active=session.open;
      if(!active)confirming=false;
      if(!authorized){
        authorized=true;
        tableLabel.textContent='Mesa '+mesa+' · Wicklow Irish Pub';
        dock.dataset.table='Mesa '+mesa;
        pending=saved.pending||null;
        visitId=saved.visitId??session.id;
        ticket=saved.ticket||null;
        if(saved.visitId===session.id){
          sentProducts=Array.isArray(saved.sentProducts)?saved.sentProducts:(ticket?.items||[]).map(item=>item.id);
          book.setSentProducts(sentProducts);
        }
        if(saved.visitId===session.id || pending){
          const previous=saved.lines||[];
          const draft=pending&&!pending.detached?withoutPending(previous):previous;
          if(pending)pending.detached=true;
          book.restore(mergeLines(draft,book.lines()));
        }
      }
      if(visitId!==session.id&&!pending){
        const previousVisit=visitId;
        visitId=session.id;
        ticket=null;
        sentProducts=[];
        book.setSentProducts(sentProducts,{newVisit:true});
        confirming=false;
        notice='';
        if(previousVisit)book.clear();
      }
      if(ticket&&!pending&&ticket.status!=='Entregada'){
        const id=ticket.id;
        try{
          const current=await request('comanda',undefined,'&id='+encodeURIComponent(id));
          if(ticket?.id===id&&!busy)ticket=current;
        }catch(error){
          if(error.status===404&&ticket?.id===id&&!busy)ticket=null;
        }
      }
      if(!busy){showState();paint();persist()}
    }catch(error){
      if(!authorized)state.textContent=error.status===403?error.message:'No pudimos conectar con el servicio de mesa.';
    }finally{polling=false}
  }
  sync();
  document.addEventListener('wicklow:libreta',()=>{
    confirming=false;
    if(authorized)persist();
    if(!busy){notice='';if(authorized)showState()}
    paint();
  });
  button.onclick=async()=>{
    if(!authorized || busy || (!active&&!pending))return;
    const lines=book.lines();
    if(!pending&&!lines.length)return;
    if(!pending&&(lines.length>30||lines.some(line=>line.qty>20))){
      notice='Puedes enviar hasta 30 presentaciones y 20 unidades por presentación.';
      showState();
      return;
    }
    if(!pending&&!confirming){
      confirming=true;
      paint();
      showState();
      cancel.focus();
      return;
    }
    let syncAfterSend=false;
    busy=true;
    confirming=false;
    notice='';
    if(!pending){
      pending={id:code(),visitId,lines,detached:true};
      book.clear();
    }
    persist();paint();
    state.textContent='Enviando comanda…';
    try{
      ticket=await request('comanda',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(pending)});
      if(ticket.visitId===visitId){
        sentProducts=[...new Set([...sentProducts,...ticket.items.map(item=>item.id)])];
        book.setSentProducts(sentProducts);
      }
      pending=null;
      showTicket();
      WicklowGestos.play(gesture,'brinda');
    }catch(error){
      if(error.status===400||error.status===409){
        const rejected=pending.lines;
        pending=null;
        book.restore(mergeLines(rejected,book.lines()));
        notice=error.message;
        if(error.code==='MESA_NO_DISPONIBLE'){active=false;syncAfterSend=true}
      }else notice='No pudimos confirmar el envío. Usa Reintentar envío para comprobar la misma comanda.';
    }finally{busy=false;persist();paint();showState()}
    if(syncAfterSend)sync();
  };
  cancel.onclick=()=>{confirming=false;paint();showState();button.focus()};
  const dialog=document.querySelector('#boniChat');
  function resetConfirmation(){
    if(confirming){confirming=false;paint();showState()}
  }
  dialog.addEventListener('close',resetConfirmation);
  dialog.addEventListener('wicklow:conversacion',resetConfirmation);
  setInterval(()=>{if(!document.hidden)sync()},3000);
})();
