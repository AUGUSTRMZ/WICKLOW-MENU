(() => {
  'use strict';
  const form=document.querySelector('#access'),nav=document.querySelector('#roles'),result=document.querySelector('#result');
  const status=document.querySelector('#staffStatus');
  const buttons=[...nav.querySelectorAll('[data-view]')];
  let key=sessionStorage.getItem('wicklow.staff')||'', view='cocina', revision=0, changing=false;
  let rendered='';
  const node=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
  const actions={'Recibida':'Empezar preparación','En preparación':'Marcar lista','Lista para runner':'Tomar comanda','En entrega':'Marcar entregada'};
  const stage={cocina:['Recibida','En preparación'],runner:['Lista para runner','En entrega']};
  async function api(route,payload){
    const opts={headers:{Authorization:'Bearer '+key}};
    if(payload){
      opts.method='POST';opts.headers['Content-Type']='application/json';opts.body=JSON.stringify(payload);
    }
    const r=await fetch('/api/mesas/'+route,opts);
    const data=await r.json();
    if(!r.ok)throw Error(data.error||'Servicio no disponible');
    return data;
  }
  function qrCards(links){
    const print=node('button','Imprimir QR');
    print.className='no-print';print.onclick=()=>window.print();
    const panel=node('div','Escanea el QR desde tu mesa para enviar tu pedido.');
    panel.className='no-print';panel.append(document.createElement('br'),print);
    result.append(panel);
    for(const link of links){
      const card=node('article','');
      const image=document.createElement('img');image.src=link.qr;image.alt='Código QR de mesa '+link.mesa;
      const anchor=node('a','Abrir mesa '+link.mesa);anchor.href=link.url;
      card.append(node('h2','Mesa '+link.mesa),image,anchor);
      result.append(card);
    }
  }
  function orderCards(orders){
    const open=orders.filter(order=>stage[view].includes(order.status));
    if(!open.length)result.append(node('p',view==='runner'?'Todavía no hay comandas listas para entregar.':'Todavía no hay comandas para preparar.'));
    const groups=new Map();
    for(const order of open){
      if(!groups.has(order.table)){
        const group=node('section','');
        group.className='mesa-grupo';
        group.setAttribute('aria-label','Mesa '+order.table);
        group.append(node('h2','Mesa '+order.table));
        groups.set(order.table,group);
        result.append(group);
      }
      const card=node('article','');
      const list=node('ul','');
      order.items.forEach(item=>list.append(node('li',item.qty+' × '+item.name+(item.size?' · '+item.size:''))));
      const button=node('button',actions[order.status]);
      button.dataset.control=order.id;
      button.onclick=async()=>{
        if(changing)return;
        changing=true;
        button.disabled=true;
        try{
          await api('personal',{id:order.id,from:order.status,role:view});
          await refresh();
        }catch(e){await refresh();status.textContent=e.message}
        finally{changing=false;button.disabled=false}
      };
      card.append(node('h3','Comanda '+order.number+' · '+order.status),list,button);
      groups.get(order.table).append(card);
    }
  }
  function tableCards(tables){
    for(const table of tables){
      const card=node('article','');
      card.setAttribute('aria-label','Mesa '+table.table);
      const button=node('button',table.open?'Cerrar mesa':'Abrir mesa');
      button.dataset.control=table.table;
      button.onclick=async()=>{
        if(changing)return;
        changing=true;
        button.disabled=true;
        try{
          await api('turnos',{table:table.table,open:!table.open,expected:table.id});
          await refresh();
        }catch(error){await refresh();status.textContent=error.message}
        finally{changing=false;button.disabled=false}
      };
      card.append(node('h2','Mesa '+table.table),node('p',table.open?'Abierta · Puede pedir':'Cerrada · Carta disponible'),button);
      result.append(card);
    }
  }
  async function refresh(){
    const token=++revision;
    try{
      const route={qr:'qr',mesas:'turnos'}[view]||'personal';
      const data=await api(route);
      if(token!==revision)return;
      form.hidden=true;nav.hidden=false;status.textContent='';
      const snapshot=view+JSON.stringify(data);
      if(snapshot===rendered)return;
      const control=result.contains(document.activeElement)?document.activeElement.dataset.control:undefined;
      rendered=snapshot;
      result.replaceChildren();
      if(view==='qr')qrCards(data.links);
      else if(view==='mesas')tableCards(data.tables);
      else orderCards(data.orders);
      if(control){
        const replacement=[...result.querySelectorAll('[data-control]')].find(button=>button.dataset.control===control);
        (replacement||buttons.find(button=>button.dataset.view===view))?.focus({preventScroll:true});
      }
    }catch(error){
      if(token!==revision)return;
      status.textContent=error.message;
      if(nav.hidden)form.hidden=false;
    }
  }
  form.onsubmit=event=>{
    event.preventDefault();key=form.elements.clave.value.trim();form.reset();
    sessionStorage.setItem('wicklow.staff',key);refresh();
  };
  buttons.forEach(button=>{
    button.setAttribute('aria-pressed',String(view===button.dataset.view));
    button.onclick=()=>{
      view=button.dataset.view;
      rendered='';
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      result.replaceChildren();refresh();
    };
  });
  document.querySelector('#logout').onclick=()=>{
    ++revision;key='';sessionStorage.removeItem('wicklow.staff');form.hidden=false;
    nav.hidden=true;rendered='';result.replaceChildren();status.textContent='';
  };
  if(key)refresh();
  setInterval(()=>{if(key&&!document.hidden&&view!=='qr'&&!changing&&!nav.hidden)refresh()},3500);
})();
