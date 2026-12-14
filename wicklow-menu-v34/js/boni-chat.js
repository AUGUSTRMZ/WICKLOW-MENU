(() => {
  'use strict';
  const {byId,label,plan,presentationFor,response}=BoniCarta;
  const portrait='assets/boni/rotulo-inicio.png';
  const notePortrait='assets/boni/rotulo-libreta-abierta.png';
  const dialog=document.querySelector('#boniChat');
  const log=dialog.querySelector('.boni-log');
  const form=dialog.querySelector('form');
  const input=form.querySelector('input');
  const book=dialog.querySelector('.boni-book');
  const opener=document.querySelector('#boniChatOpen');
  const bookOpener=document.querySelector('#boniBookOpen');
  const conversation=document.querySelector('#boniConversation');
  const orderPanel=document.querySelector('#boniOrder');
  const viewToggle=dialog.querySelector('#boniViewToggle');
  const chatGold=viewToggle.firstElementChild;
  const viewLabel=viewToggle.lastElementChild;
  const heading=dialog.querySelector('h2');
  const title=heading.firstElementChild;
  const goldMeters=[bookOpener.querySelector('.boni-gold-meter'),chatGold];
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const optionsMenu=dialog.querySelector('.boni-options');
  const optionsToggle=optionsMenu.querySelector('summary');
  const noteStatus=dialog.querySelector('.boni-note-status');
  const order=new Map();
  const pendingGold=new Set();
  let orderCount=0, goldRevision=0;
  const state={lines:[],recent:[],max:null,soft:false,group:'',focus:''};
  let assistant=true, pending=false, lastFocus='', quiz=null;
  let presentation=null, chatDelivery=null;
  let returnToMenu=false;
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
  function paintGold(animate=false){
    const revision=++goldRevision;
    const count=orderCount-pendingGold.size;
    const level=[1,3,5,8].filter(minimum=>count>=minimum).length;
    const setLevel=()=>{
      if(revision===goldRevision)goldMeters.forEach(meter=>{meter.dataset.level=level});
    };
    const coins=goldMeters.map(meter=>meter.querySelector('.boni-gold-coin'));
    coins.forEach(coin=>coin.getAnimations?.().forEach(motion=>motion.cancel()));
    if(!animate||reduceMotion.matches||!coins[0].animate){setLevel();return}
    const drops=coins.map(coin=>coin.animate([
      {transform:'translate(-50%,-24px) rotateY(70deg)',opacity:0},
      {opacity:1,offset:.22},
      {transform:'translate(-50%,4px) rotateY(0deg)',opacity:1,offset:.75},
      {transform:'translate(-50%,10px) rotateY(-45deg)',opacity:0}
    ],{duration:380,easing:'ease-in'}).finished);
    Promise.allSettled(drops).then(setLevel);
  }
  function showBook(keepPending=false){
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
    orderCount=count;
    if(!keepPending){
      pendingGold.clear();
      paintGold();
    }
    state.lines=[...order.keys()];
    dialog.querySelector('.boni-total').textContent=count?'Total · '+money(total):'Libreta vacía';
    document.querySelector('#boniBookCount').textContent=String(count);
    bookOpener.setAttribute('aria-label',count?'Mi pedido, '+count+(count===1?' producto':' productos'):'Mi pedido');
    document.dispatchEvent(new Event('wicklow:libreta'));
  }
  function add(item){
    order.set(item.id,(order.get(item.id)||0)+1);
    const coin={};
    pendingGold.add(coin);
    showBook(true);
    noteStatus.textContent='Anoté '+label(item)+' en tu libreta.';
    return ()=>{
      if(pendingGold.delete(coin))paintGold(true);
    };
  }
  function setView(view,fromMenu=false){
    const showingOrder=view==='book';
    const returningToChat=!showingOrder&&!orderPanel.hidden;
    returnToMenu=showingOrder&&fromMenu;
    if(showingOrder){
      closeOptions();
      stopChatGestures();
    }
    conversation.hidden=showingOrder;
    orderPanel.hidden=!showingOrder;
    title.textContent=showingOrder?'Mi pedido':'Habla con Boni';
    viewLabel.textContent=returnToMenu?'Volver a la carta':showingOrder?'Volver al chat':'Mi pedido';
    (showingOrder?heading:viewToggle).prepend(chatGold);
    if(returnToMenu)viewToggle.removeAttribute('aria-controls');
    else viewToggle.setAttribute('aria-controls',showingOrder?'boniConversation':'boniOrder');
    if(!showingOrder)log.scrollTop=log.scrollHeight;
    if(returningToChat)dialog.dispatchEvent(new Event('wicklow:conversacion'));
  }
  function closeOptions(){
    if(!optionsMenu.open)return;
    if(optionsMenu.contains(document.activeElement))optionsToggle.focus();
    optionsMenu.open=false;
  }
  function hidePresentation(stage=presentation){
    if(!stage||stage!==presentation)return;
    presentation=null;
    WicklowGestos.stop(stage);
    stage.hidden=true;
    const media=stage.parentElement;
    if(!media.querySelector(':scope > img'))media.hidden=true;
  }
  function stopChatGestures(){
    hidePresentation();
    if(chatDelivery)WicklowGestos.stop(chatDelivery);
  }
  function recommendationCard(item,presenting=false){
    const card=node('div');
    card.className='boni-product';
    const media=node('div');
    media.className='boni-product-media';
    const photo=item.image?image(item.image):null;
    media.hidden=!photo&&!presenting;
    if(photo)media.append(photo);
    const gesture=node('span');
    gesture.className='boni-gesture';
    gesture.hidden=!presenting;
    gesture.setAttribute('aria-hidden','true');
    const pose=image(presenting?portrait:notePortrait);
    gesture.append(pose);
    media.append(gesture);
    const copy=node('div');
    copy.className='boni-product-copy';
    copy.append(node('strong',label(item)),node('p',money(item.price)));
    let annotated=false;
    const control=button('Anotar',()=>annotate(true));
    control.setAttribute('aria-label','Anotar '+label(item)+' por '+money(item.price));
    function compact(){
      media.hidden=true;
      gesture.hidden=true;
      card.classList.add('boni-product-annotated');
      if(chatDelivery===gesture)chatDelivery=null;
    }
    function annotate(animate){
      annotated=true;
      const deposit=add(item);
      if(document.activeElement===control)locate.focus({preventScroll:true});
      const status=node('span','Anotado');
      status.className='boni-annotated';
      control.replaceWith(status);
      hidePresentation();
      if(animate){
        chatDelivery=gesture;
        pose.src=notePortrait;
        media.hidden=false;
        gesture.hidden=false;
        WicklowGestos.deliver(gesture,item.group,deposit,photo).finally(compact);
      }else{
        compact();
      }
      return deposit;
    }
    const actions=node('div');
    actions.className='boni-product-actions';
    const locate=button('Ver en la carta',()=>{
      dialog.close();
      WicklowEnCarta.show(item,{
        alreadyAdded:annotated,
        add:()=>annotate(false),
        returnToBoni:()=>open('chat',true),
        unavailable:()=>{
          open('chat',true);
          say('No encontré cómo abrir esa ficha en la carta. Puedes anotarla desde mi sugerencia.');
        }
      });
    });
    locate.className='boni-text-action';
    locate.setAttribute('aria-label','Ver '+label(item)+' en la carta');
    actions.append(locate,control);
    copy.append(actions);
    card.append(media,copy);
    return card;
  }
  function say(text,choices=[],options={}){
    const wrap=node('article');
    wrap.className=options.user?'boni-user':'boni-answer';
    const body=node('div');
    if(options.source){
      const marker=node('small',options.source);
      marker.className='boni-origin';
      body.append(marker);
    }
    body.append(node('p',text));
    const presenting=options.alternative&&!chatDelivery&&!reduceMotion.matches&&dialog.open&&!conversation.hidden;
    choices.forEach(item=>body.append(recommendationCard(item,presenting)));
    if(options.alternative){
      log.querySelectorAll('.boni-followup').forEach(previous=>previous.remove());
      const tools=node('div');
      tools.className='boni-followup';
      const alternative=button('Otra idea',()=>ask('Otra idea'));
      alternative.className='boni-text-action';
      tools.append(alternative);
      body.append(tools);
    }
    wrap.append(body);
    log.append(wrap);
    while(log.childElementCount>24)log.firstElementChild.remove();
    log.scrollTop=log.scrollHeight;
    if(presenting){
      hidePresentation();
      const stage=body.querySelector('.boni-product .boni-gesture');
      presentation=stage;
      WicklowGestos.play(stage,'presenta').finally(()=>hidePresentation(stage));
    }
    return body;
  }
  function focusedProduct(){
    if(section==='comida'){
      const food=menu[selected];
      return presentationFor(food,portions.get(food?.name)??0);
    }
    if(section==='whisky')return presentationFor(wData[wSelected]);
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
    current.replaceChildren();
    if(focus)current.append(recommendationCard(focus));
  }
  function open(view,keepFocus=false){
    WicklowEnCarta.clear();
    WicklowGestos.preload();
    if(!pending&&!keepFocus)syncFocus(focusedProduct());
    if(!dialog.open)dialog.showModal();
    setView(view,view==='book');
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
      closeOptions();
      state.recent=[];
    };
  }
  dialog.querySelectorAll('[data-query]').forEach(control=>control.onclick=()=>{
    if(pending)return;
    closeOptions();
    ask(control.dataset.query);
  });
  form.onsubmit=event=>{
    event.preventDefault();
    if(!pending&&input.value.trim()){ask(input.value.trim());input.value=''}
  };
  opener.onclick=()=>open('chat');
  bookOpener.onclick=()=>open('book');
  viewToggle.onclick=()=>{
    if(returnToMenu)dialog.close();
    else setView(conversation.hidden?'chat':'book');
  };
  document.querySelector('#boniReto').onclick=()=>{
    closeOptions();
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
    add:id=>{
      const item=byId.get(id);
      if(!item)return null;
      const deposit=add(item);
      return {quantity:order.get(id),deposit};
    },
    clear:()=>{order.clear();showBook()},
    restore:lines=>{
      order.clear();
      for(const {id,qty} of lines)if(byId.has(id)&&Number.isInteger(qty)&&qty>0)order.set(id,qty);
      showBook();
    }
  };
  dialog.querySelector('.boni-close').onclick=()=>dialog.close();
  dialog.addEventListener('keydown',event=>{
    event.stopPropagation();
    if(event.key==='Escape'&&optionsMenu.open){
      event.preventDefault();
      closeOptions();
    }
  });
  dialog.addEventListener('close',()=>{
    closeOptions();
    stopChatGestures();
  });
  showBook();
  say('¡Qué gusto verte! ¿Buscas algo para compartir o un complemento para tu pedido?');
  if(new URLSearchParams(location.search).get('bot')==='prueba'){
    const greeting=document.querySelector('#boniWelcome');
    if(greeting.open)greeting.addEventListener('close',()=>open('chat'),{once:true});
    else open('chat');
  }
})();
