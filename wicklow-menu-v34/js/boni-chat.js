(() => {
  'use strict';
  const {items,byId,label,plan,response}=BoniCarta;
  const portrait='assets/boni/rotulo-inicio.png';
  const dialog=document.querySelector('#boniChat');
  const log=dialog.querySelector('.boni-log');
  const form=dialog.querySelector('form');
  const input=form.querySelector('input');
  const book=dialog.querySelector('.boni-book');
  const opener=document.querySelector('#boniChatOpen');
  const bookOpener=document.querySelector('#boniBookOpen');
  const conversation=document.querySelector('#boniConversation');
  const orderPanel=document.querySelector('#boniOrder');
  const viewButtons=[...dialog.querySelectorAll('[data-boni-view]')];
  const order=new Map();
  const state={lines:[],recent:[],max:null,soft:false,group:'',focus:''};
  let assistant=true, pending=false, lastFocus='', quiz=null;
  let gesturesReady=false;
  const money=value=>'$'+value.toLocaleString('es-MX')+' MXN';
  const node=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text});
  function button(label,action){
    const element=node('button',label);
    element.type='button';
    element.onclick=action;
    return element;
  }
  function image(url){
    const element=node('img');
    element.src=url;
    element.alt='';
    element.loading='lazy';
    return element;
  }
  function showBook(){
    book.replaceChildren();
    let total=0,count=0;
    for(const [id,qty] of order){
      const item=byId.get(id);
      total+=qty*item.price;
      count+=qty;
      const row=node('li');
      const name=node('span',qty+' × '+label(item));
      const price=node('strong',money(qty*item.price));
      const remove=button('−',()=>{
        if(qty===1)order.delete(id);
        else order.set(id,qty-1);
        showBook();
      });
      remove.setAttribute('aria-label','Quitar una unidad de '+label(item));
      row.append(name,price,remove);
      book.append(row);
    }
    if(!count)book.append(node('li','Los productos que anotes aparecerán aquí.'));
    state.lines=[...order.keys()];
    dialog.querySelector('.boni-total').textContent=count?'Total · '+money(total):'Libreta vacía';
    document.querySelector('#boniBookCount').textContent=String(count);
    bookOpener.setAttribute('aria-label',count?'Mi pedido, '+count+' productos':'Mi pedido');
    document.dispatchEvent(new Event('wicklow:libreta'));
  }
  function add(item,control){
    noteItem(item);
    control.textContent='Anotado · '+label(item);
    control.disabled=true;
  }
  function noteItem(item){
    order.set(item.id,(order.get(item.id)||0)+1);
    showBook();
  }
  function setView(view){
    conversation.hidden=view!=='chat';
    orderPanel.hidden=view!=='book';
    dialog.querySelector('h2').textContent=view==='book'?'Mi pedido':'Habla con Boni';
    viewButtons.forEach(control=>control.setAttribute('aria-pressed',String(control.dataset.boniView===view)));
    if(view==='chat')log.scrollTop=log.scrollHeight;
  }
  function recommendationCard(item){
    const card=node('div');
    card.className='boni-product';
    if(item.image)card.append(image(item.image));
    const copy=node('div');
    copy.append(node('strong',label(item)),node('p',money(item.price)));
    const control=button(item.group==='Cervezas'?'Anotar bebida':'Anotar producto',()=>add(item,control));
    control.setAttribute('aria-label','Anotar '+label(item)+' por '+money(item.price));
    const actions=node('div');
    actions.className='boni-product-actions';
    const locate=button('Ver en la carta',()=>{
      dialog.close();
      WicklowEnCarta.show(item,{
        alreadyAdded:control.disabled,
        add:()=>{noteItem(item);control.textContent='Anotado · '+label(item);control.disabled=true},
        returnToBoni:()=>open('chat',true),
        unavailable:()=>{
          open('chat',true);
          say('No encontré cómo abrir esa ficha en la carta. Puedes anotarla desde mi sugerencia.');
        }
      });
    });
    locate.setAttribute('aria-label','Ver '+label(item)+' en la carta');
    actions.append(locate,control);
    copy.append(actions);
    card.append(copy);
    return card;
  }
  function say(text,choices=[],options={}){
    const wrap=node('article');
    wrap.className=options.user?'boni-user':'boni-answer';
    const body=node('div');
    if(options.alternative){
      wrap.classList.add('boni-performance');
      const stage=node('span');
      stage.className='boni-gesture';
      stage.setAttribute('aria-hidden','true');
      stage.append(image(portrait));
      wrap.append(stage);
    }else if(!options.user)wrap.append(image(portrait));
    if(options.source){
      const marker=node('small',options.source);
      marker.className='boni-origin';
      body.append(marker);
    }
    body.append(node('p',text));
    choices.forEach(item=>body.append(recommendationCard(item)));
    if(options.alternative){
      log.querySelectorAll('.boni-followup').forEach(previous=>previous.remove());
      const tools=node('div');
      tools.className='boni-followup';
      tools.append(button('Otra idea',()=>ask('Otra idea')),button('Ver mi pedido',()=>setView('book')));
      body.append(tools);
    }
    wrap.append(body);
    log.append(wrap);
    while(log.childElementCount>24)log.firstElementChild.remove();
    log.scrollTop=log.scrollHeight;
    if(options.alternative)WicklowGestos.play(wrap.querySelector('.boni-gesture'),'presenta');
    return body;
  }
  function focusedProduct(){
    const food=section==='comida'?menu[selected]:null;
    const whisky=section==='whisky'?wData[wSelected]:null;
    const visible=food||whisky;
    if(!visible)return null;
    const variants=items.filter(item=>item.name===visible.name);
    return variants[food?(portions.get(food.name)||0):0]||null;
  }
  function syncFocus(focus){
    state.focus=focus?.id||'';
    if(state.focus!==lastFocus){
      lastFocus=state.focus;
      state.recent=[];
      state.group='';
    }
    const current=dialog.querySelector('.boni-current');
    current.hidden=!focus;
    if(!focus)return;
    current.textContent='Anotar '+label(focus)+' · '+money(focus.price);
    current.onclick=()=>add(focus,current);
    current.disabled=false;
  }
  function open(view,keepFocus=false){
    WicklowEnCarta.clear();
    if(!gesturesReady){gesturesReady=true;WicklowGestos.preload()}
    if(!pending&&!keepFocus)syncFocus(focusedProduct());
    if(!dialog.open)dialog.showModal();
    setView(view);
  }
  async function ask(text){
    if(!text || pending)return;
    say(text,[],{user:true});
    const next=plan(text,state);
    if(next.text){say(next.text,next.choices);return}
    let chosen=next.choices[0];
    let channel='Carta';
    const context={group:next.group,base:next.base,soft:state.soft};
    const showRecommendation=()=>{
      say(response(chosen,context),[chosen],{alternative:true,source:channel});
      state.recent=[...state.recent,chosen.id].slice(-6);
    };
    if(!assistant||location.protocol==='file:'||next.choices.length===1){showRecommendation();return}
    pending=true;
    dialog.setAttribute('aria-busy','true');
    const send=form.querySelector('button');
    send.disabled=true;
    const waiting=say('Déjame ver qué queda bien con tu elección.');
    try{
      const r=await fetch('/api/boni',{
        method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(3600),
        body:JSON.stringify({options:next.choices.map(item=>item.id),order:state.lines,focus:next.base})
      });
      if(r.ok){
        const result=await r.json();
        const suggestion=next.choices.find(item=>item.id===result.id);
        if(suggestion){
          chosen=suggestion;
          if(result.source==='IA local'||result.source==='IA')channel=result.source;
        }
      }
    }catch{/* La recomendación de la carta sigue disponible. */}
    finally{
      waiting.closest('article')?.remove();
      pending=false;
      send.disabled=false;
      dialog.removeAttribute('aria-busy');
      showRecommendation();
    }
  }
  for(const control of dialog.querySelectorAll('[data-mode]')){
    control.onclick=()=>{
      if(pending)return;
      assistant=control.dataset.mode==='ia';
      dialog.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b===control)));
      form.hidden=!assistant;
      state.recent=[];
      say(assistant?'Dime qué se te antoja o qué quieres consultar.':'Elige una opción para empezar.');
    };
  }
  dialog.querySelectorAll('[data-query]').forEach(control=>control.onclick=()=>ask(control.dataset.query));
  form.onsubmit=event=>{
    event.preventDefault();
    if(!pending&&input.value.trim()){ask(input.value.trim());input.value=''}
  };
  opener.onclick=()=>open('chat');
  bookOpener.onclick=()=>open('book');
  viewButtons.forEach(control=>control.onclick=()=>setView(control.dataset.boniView));
  document.querySelector('#boniReto').onclick=()=>{
    if(quiz?.isConnected){quiz.closest('article').scrollIntoView({block:'nearest'});return}
    quiz=say('Reto de Wicklow. ¿Qué acompaña a los Fish & Chips?');
    const feedback=node('p');
    feedback.className='boni-quiz-feedback';
    feedback.setAttribute('role','status');
    const controls=['Papas belgas y mushy peas','Aceitunas y limón'].map((answer,i)=>
      button(answer,()=>{
        controls.forEach(control=>control.disabled=true);
        feedback.textContent=i===0?'¡Correcto! Las papas belgas y los mushy peas vienen en la ficha.':'Casi. La carta dice papas belgas y mushy peas.';
      }));
    quiz.append(...controls,feedback);
    log.scrollTop=log.scrollHeight;
  };

  // The existing carousels remain the source for the product and presentation in view.
  const note=document.querySelector('#boniDishNote');
  for(const destination of [document.querySelector('#foodMain .copy'),document.querySelector('#whiskyGallery .w-copy')]){
    const fragment=note.content.cloneNode(true);
    fragment.querySelector('[data-boni-dish]').onclick=()=>{
      open('chat');
      const item=byId.get(state.focus);
      if(item)ask('¿Con qué puedo acompañar '+item.name+'?');
    };
    destination.append(fragment);
  }
  globalThis.WicklowLibreta={
    lines:()=>[...order].map(([id,qty])=>({id,qty})),
    clear:()=>{order.clear();showBook()},
    restore:lines=>{
      order.clear();
      for(const {id,qty} of lines)if(byId.has(id)&&Number.isInteger(qty)&&qty>0)order.set(id,qty);
      showBook();
    }
  };
  dialog.querySelector('.boni-close').onclick=()=>dialog.close();
  dialog.addEventListener('keydown',event=>event.stopPropagation());
  showBook();
  say('¡Qué gusto verte! ¿Buscas algo para compartir o un complemento para tu pedido?');
  if(new URLSearchParams(location.search).get('bot')==='prueba'){
    const greeting=document.querySelector('#boniWelcome');
    if(greeting.open)greeting.addEventListener('close',()=>open('chat'),{once:true});
    else open('chat');
  }
})();
