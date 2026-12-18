(() => {
  'use strict';
  const {byId,label,plan,presentationFor,response,alcoholNotice,orderRequest,presentationKey,looksLikeOrder,canInterpretOrder}=BoniCarta;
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
  const state={lines:[],recent:[],max:null,soft:false,group:'',focus:'',starterOffset:Math.floor(Math.random()*1000)};
  let assistant=true, pending=false, lastFocus='', quiz=null;
  let sentLines=[];
  let visitRevision=0;
  let offeredControl=null;
  let pendingOrder=null;
  let pendingReview=null;
  let offeredMeal=[];
  let batchAdded=false;
  const historial=[];
  const esperando='Déjame revisar la carta.';
  const intentQuery=new Map(Object.entries({
    recomendar:'Qué me recomiendas', entrada:'Una entrada', plato:'Algo para cenar',
    bebida:'Una bebida', cerveza:'Una cerveza', whisky:'Un whisky', postre:'Un postre',
    complemento:'Qué acompaña mi pedido', sin_alcohol:'Una bebida sin alcohol',
    poca_hambre:'Algo ligero', otra:'Otra idea'
  }));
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
    return (animate=true)=>{
      if(pendingGold.delete(coin))paintGold(animate);
    };
  }
  function addBatch(lines){
    const updated=new Map(order);
    const additions=new Map();
    for(const {item,qty} of lines){
      updated.set(item.id,(updated.get(item.id)||0)+qty);
      additions.set(item.id,(additions.get(item.id)||0)+qty);
    }
    if(updated.size>30||[...updated.values()].some(qty=>qty>20)){
      say('Mi pedido admite hasta 30 presentaciones y 20 unidades por presentación. Ajusta las cantidades antes de anotar.');
      return false;
    }
    for(const [id,qty] of updated)order.set(id,qty);
    showBook(true);
    paintGold(true);
    const summary=[...additions].map(([id,qty])=>qty+' × '+label(byId.get(id))).join('; ');
    const confirmation='Anoté en Mi pedido: '+summary+'.';
    const notice=lines.map(({item})=>alcoholNotice(item)).find(Boolean);
    say(confirmation,[],{notice});
    noteStatus.textContent=confirmation;
    batchAdded=true;
    return true;
  }
  function clearPendingReview(){
    if(pendingReview)pendingReview.controls.forEach(control=>{control.disabled=true});
    pendingReview=null;
  }
  function confirmPendingReview(){
    if(!pendingReview)return;
    if(addBatch(pendingReview.lines))clearPendingReview();
  }
  function reviewOrder(lines){
    const summary=lines.map(({item,qty})=>qty+' × '+label(item)).join('; ');
    const total=lines.reduce((value,{item,qty})=>value+item.price*qty,0);
    const box=say('Entendí: '+summary+'. Total '+money(total)+'. ¿Lo anoto?',[],{notice:lines.map(({item})=>alcoholNotice(item)).find(Boolean)});
    const actions=node('div');
    actions.className='boni-variant-options';
    const confirm=button('Anotar pedido',()=>{if(pendingReview===review)confirmPendingReview()});
    const cancel=button('Cancelar',()=>{
      if(pendingReview!==review)return;
      clearPendingReview();
      say('Cancelé esta propuesta.');
    });
    const controls=[confirm,cancel];
    const review={lines,controls};
    for(const control of controls)control.className='boni-text-action';
    actions.append(...controls);
    box.append(actions);
    clearPendingReview();
    pendingReview=review;
  }
  function continueOrder(lines,review=false){
    if(!lines.length)return;
    const unresolved=lines.find(line=>line.options.length>1);
    if(!unresolved){
      pendingOrder=null;
      const selected=lines.map(({qty,options})=>({qty,item:options[0]}));
      return review ? reviewOrder(selected) : addBatch(selected);
    }
    const suggested=unresolved.family==='Hamburguesa' ? unresolved.options[0] : null;
    const prompt=suggested
      ? 'Para las '+unresolved.qty+' hamburguesas, te propongo '+suggested.name+' ($'+suggested.price+' MXN c/u). Confírmame si quieres esa o elige otra.'
      : unresolved.family ? '¿Qué tipo de '+unresolved.family+' quieres para las '+unresolved.qty+'? Esta parte sigue pendiente.'
      : '¿Qué presentación quieres para '+unresolved.qty+' × '+unresolved.options[0].name+'? Voy a anotar el pedido cuando esté completo.';
    const question=say(prompt);
    const buttons=unresolved.options.map(item=>{
      const control=button(unresolved.family ? label(item) : item.size||label(item),()=>resolveOrder(item));
      control.className='boni-text-action';
      return control;
    });
    const options=node('div');
    options.className='boni-variant-options';
    options.append(...buttons);
    question.append(options);
    pendingOrder={lines,unresolved,buttons,suggested,review};
  }
  function clearPendingOrder(){
    pendingOrder?.buttons.forEach(control=>{control.disabled=true});
    pendingOrder=null;
  }
  function resolveOrder(item){
    if(!pendingOrder?.unresolved.options.includes(item))return;
    const {lines,unresolved,review}=pendingOrder;
    const directFamily=unresolved.family&&!review;
    if(directFamily&&!addBatch([{item,qty:unresolved.qty}]))return;
    clearPendingOrder();
    continueOrder(directFamily ? lines.filter(line=>line!==unresolved)
      : lines.map(line=>line===unresolved ? {...line,options:[item]} : line),review);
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
    control.dataset.boniAccept='';
    control.setAttribute('aria-label','Anotar '+label(item)+' por '+money(item.price));
    function compact(){
      media.hidden=true;
      gesture.hidden=true;
      card.classList.add('boni-product-annotated');
      if(chatDelivery===gesture)chatDelivery=null;
    }
    function annotate(animate){
      if(annotated||card.dataset.annotated==='true')return;
      annotated=true;
      card.dataset.annotated='true';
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
        alreadyAdded:annotated||card.dataset.annotated==='true',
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
    if(text!==esperando){
      historial.push({rol:options.user?'cliente':'boni',texto:text});
      if(historial.length>20)historial.shift();
    }
    if(options.notice){
      const notice=node('p',options.notice);
      notice.className='boni-notice';
      body.append(notice);
    }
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
    if(section==='whisky')return $('whiskyProducts').hidden?null:presentationFor(wData[whiskyWheel.index]);
  }
  function syncFocus(focus){
    state.focus=focus?.id||'';
    if(state.focus!==lastFocus){
      lastFocus=state.focus;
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
    const reply=text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
    const requested=orderRequest(text,state);
    if(pendingReview){
      if(requested?.reference||/^(?:si|va|dale|confirmo|correcto)(?: por favor)?$/.test(reply)){
        confirmPendingReview();
        return;
      }
      if(/^(?:no|cancela|cancelar|olvidalo)$/.test(reply)){
        clearPendingReview();
        say('Cancelé esta propuesta.');
        return;
      }
      if(requested||looksLikeOrder(text))clearPendingReview();
      else{
        say('La propuesta sigue pendiente. Puedes decir «anótalo», «cancela» o escribir el pedido corregido.');
        return;
      }
    }
    if(pendingOrder&&(!requested||requested.reference)){
      const {unresolved,suggested}=pendingOrder;
      const selection=presentationKey(text).replace(/^(?:si|va|dale)\s+(?:quiero\s+)?/,'').replace(/^(?:de|la|el|las|los|esa|ese)\s+/,'');
      const confirmSuggested=suggested&&(requested?.reference||/^(?:si|va|dale)(?: (?:esa|ese|esas|esos)(?: hamburguesas?)?| por favor)?$/.test(reply));
      const item=confirmSuggested ? suggested : unresolved.options.find(variant=>{
        if(!unresolved.family)return presentationKey(variant.size)===selection;
        const name=presentationKey(variant.name);
        return selection===name||selection===name.slice(unresolved.family.length+1);
      });
      if(item){resolveOrder(item);return}
      if(/^(?:cancela|cancelar|olvidalo)$/.test(reply)){
        clearPendingOrder();
        say('Cancelé la anotación pendiente.');
        return;
      }
      // Con IA, otra frase (una pregunta, «la más ligera», otro pedido) sigue la conversación.
      if(!(assistant&&globalThis.BoniIA&&await conversar(text))){
        const options=unresolved.options.map(i=>unresolved.family ? i.name : i.size);
        say('Para seguir, elige '+options.join(' o ')+'. También puedes escribir «cancela».');
      }
      return;
    }
    // Con un modelo de lenguaje disponible, Boni conversa con él; la carta queda de respaldo.
    const offerOpen=offeredControl||offeredMeal.length||batchAdded;
    if(assistant&&!(requested?.reference&&offerOpen)&&await conversar(text))return;
    const useModel=assistant&&location.protocol!=='file:';
    const needsOrderModel=useModel&&looksLikeOrder(text)&&(!requested||requested.interpret);
    if(requested&&!needsOrderModel){
      if(!requested.reference){
        clearPendingOrder();
        const offeredId=offeredControl?.id;
        offeredControl=null;
        offeredMeal=[];
        batchAdded=false;
        if(requested.error){say(requested.error);return}
        continueOrder(requested.lines.map(line=>{
          const offered=line.options.find(item=>item.id===offeredId);
          return offered ? {...line,options:[offered]} : line;
        }));
      }else if(offeredMeal.length){
        const remaining=offeredMeal.filter(entry=>!entry.card.dataset.annotated);
        if(!remaining.length)say('Ya está anotado en Mi pedido.');
        else if(addBatch(remaining.map(({item})=>({item,qty:1})))){
          for(const entry of remaining){
            entry.card.dataset.annotated='true';
            entry.card.querySelector('[data-boni-accept]')?.replaceWith(node('span','Anotado'));
          }
        }
      }else if(batchAdded||offeredControl?.card.dataset.annotated){
        say('Ya está anotado en Mi pedido.');
      }else if(offeredControl?.control?.isConnected){
        offeredControl.control.click();
        say('Listo, quedó anotado en Mi pedido.');
      }else{
        say('Elige Anotar en la ficha del platillo que quieras agregar.');
      }
      return;
    }
    if(/^(?:otra idea|otra opcion|algo distinto|esa no|ese no)\b/.test(reply)){
      offeredControl=null;
      offeredMeal=[];
    }
    const products=[...new Set([...sentLines,...order.keys()])];
    const currentVisit=visitRevision;
    state.lines=products;
    const proposal={...state};
    let next=plan(text,proposal);
    let channel='Carta';
    const fromModel=async body=>{
      try{
        const r=await fetch('/api/boni',{
          method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(body.task==='order'?7200:3600),
          body:JSON.stringify({...body,order:products})
        });
        return r.ok ? await r.json() : null;
      }catch{return null}
    };
    const needsModel=useModel&&(needsOrderModel||next.interpret||next.choices?.length>1&&!next.text);
    const send=form.querySelector('button');
    let waiting;
    if(needsModel){
      pending=true;
      dialog.setAttribute('aria-busy','true');
      send.disabled=true;
      waiting=say('Déjame revisar la carta.');
    }
    try{
      let intent;
      if(!needsOrderModel&&useModel&&next.interpret){
        intent=await fromModel({task:'interpret',message:text.slice(0,300),group:state.group});
        if(currentVisit!==visitRevision)return;
      }
      if(needsOrderModel||(intent?.intent==='pedido'&&canInterpretOrder(text))){
        const result=await fromModel({task:'order',message:text.slice(0,300),soft:state.soft,max:state.max});
        if(currentVisit!==visitRevision)return;
        waiting?.closest('article')?.remove();
        const lines=Array.isArray(result?.lines) ? result.lines.map(({qty,ids,family})=>({
          qty,options:Array.isArray(ids) ? ids.map(id=>byId.get(id)).filter(Boolean) : [],family
        })) : [];
        if(!lines.length||lines.some(line=>!line.options.length||!Number.isInteger(line.qty)||line.qty<1||line.qty>20)){
          say(requested?.error||'No pude identificar el pedido completo. Dime cuántos quieres y qué productos de la carta elegiste.');
          return;
        }
        offeredControl=null;
        offeredMeal=[];
        batchAdded=false;
        continueOrder(lines,true);
        return;
      }
      if(useModel&&next.interpret){
        const query=intentQuery.get(intent?.intent);
        if(query){
          const revised={...state};
          next=plan(query,revised);
          Object.assign(proposal,revised);
          if(intent.source==='IA local'||intent.source==='IA')channel=intent.source;
        }else if(intent?.intent==='sin_recomendacion'){
          next={text:'Puedo ayudarte a elegir algo de la carta o buscar un complemento para tu pedido.'};
        }
      }
      Object.assign(state,proposal);
      waiting?.closest('article')?.remove();
      if(next.meal){
        offeredControl=null;
        batchAdded=false;
        const suffix=next.choices.length ? ' ¿Se te antoja? ¿Lo anoto? También puedes elegir cada ficha.' : '';
        const summary=say(next.text+suffix,next.choices,{notice:next.choices.map(alcoholNotice).find(Boolean)});
        const cards=summary.querySelectorAll('.boni-product');
        offeredMeal=next.choices.map((item,index)=>({item,card:cards[index]}));
        return;
      }
      if(next.text){say(next.text,next.choices);return}
      let chosen=next.choices[0];
      if(useModel&&next.choices.length>1){
        const result=await fromModel({
          options:next.choices.map(item=>item.id),focus:next.base,
          previous:state.recent,smallBite:next.smallBite
        });
        if(currentVisit!==visitRevision)return;
        const suggestion=next.choices.find(item=>item.id===result?.id);
        if(suggestion){
          chosen=suggestion;
          if(result.source==='IA local'||result.source==='IA')channel=result.source;
        }
      }
      const replyContext={...next,soft:state.soft};
      if(next.thirstNote)replyContext.base=null;
      const message=[response(chosen,replyContext),next.thirstNote,'¿Se te antoja? ¿Lo anoto?'].filter(Boolean).join(' ');
      const suggestion=say(message,[chosen],{alternative:true,source:channel,notice:alcoholNotice(chosen)});
      const control=suggestion.querySelector('[data-boni-accept]');
      offeredControl={id:chosen.id,control,card:control.closest('.boni-product')};
      offeredMeal=[];
      batchAdded=false;
      state.recent=[...state.recent,chosen.id].slice(-6);
    }
    finally{
      if(needsModel){
        waiting.closest('article')?.remove();
        pending=false;
        send.disabled=false;
        dialog.removeAttribute('aria-busy');
      }
    }
  }
  function familia(items){
    const names=[...new Set(items.map(item=>item.name))];
    if(names.length<2)return undefined;
    const words=names.map(name=>name.split(' '));
    const common=[];
    for(let i=0;words.every(w=>w[i]&&w[i]===words[0][i]);i++)common.push(words[0][i]);
    return common.join(' ')||'opción';
  }
  async function conversar(text){
    if(!globalThis.BoniIA||!globalThis.BoniPrompt)return false;
    const currentVisit=visitRevision;
    const send=form.querySelector('button');
    pending=true;
    dialog.setAttribute('aria-busy','true');
    send.disabled=true;
    const waiting=say(esperando);
    let r=null;
    try{
      r=await BoniIA.preguntar({
        mensaje:text,historial:historial.slice(0,-1),
        pedido:[...order].map(([id,cantidad])=>({id,cantidad})),ficha:state.focus||null,
        pendiente:pendingOrder ? pendingOrder.lines.map(({qty,options})=>qty+' × '+(options.length===1 ? label(options[0]) : options.map(o=>o.id).join(' o ')))
          : pendingReview ? pendingReview.lines.map(({qty,item})=>qty+' × '+item.id) : []
      });
    }finally{
      waiting.closest('article')?.remove();
      pending=false;
      send.disabled=false;
      dialog.removeAttribute('aria-busy');
    }
    if(!r||currentVisit!==visitRevision)return false;
    if(r.accion==='pedido'){
      clearPendingOrder();
      clearPendingReview();
      offeredControl=null;
      offeredMeal=[];
      batchAdded=false;
      if(r.respuesta)say(r.respuesta,[],{source:r.fuente});
      continueOrder(r.lineas.map(({cantidad,ids})=>{
        const options=ids.map(id=>byId.get(id));
        return {qty:cantidad,options,family:familia(options)};
      }),true);
      return true;
    }
    if(r.accion==='recomendar'){
      const items=r.productos.map(id=>byId.get(id));
      offeredMeal=[];
      batchAdded=false;
      const notice=items.map(alcoholNotice).find(Boolean);
      if(items.length===1){
        const suggestion=say(r.respuesta,items,{alternative:true,source:r.fuente,notice});
        const control=suggestion.querySelector('[data-boni-accept]');
        offeredControl=control ? {id:items[0].id,control,card:control.closest('.boni-product')} : null;
      }else{
        offeredControl=null;
        say(r.respuesta,items,{source:r.fuente,notice});
      }
      state.recent=[...state.recent,...r.productos].slice(-6);
      return true;
    }
    say(r.respuesta,[],{source:r.fuente});
    return true;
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
  for(const destination of [document.querySelector('#foodMain .copy'),document.querySelector('#whiskyGallery')]){
    const fragment=note.content.cloneNode(true);
    fragment.querySelector('[data-boni-dish]').onclick=()=>{
      open('chat');
      const item=byId.get(state.focus);
      if(item)ask('¿Con qué puedo acompañar '+item.name+'?');
    };
    destination.append(fragment);
  }
  globalThis.WicklowLibreta={
    setSentProducts:(ids,{newVisit=false}={})=>{
      sentLines=ids.filter(id=>byId.has(id));
      if(newVisit){
        visitRevision++;
        offeredControl=null;
        clearPendingOrder();
        clearPendingReview();
        offeredMeal=[];
        batchAdded=false;
        Object.assign(state,{max:null,soft:false,group:'',recent:[],starterProfile:null});
        stopChatGestures();
        log.replaceChildren();
        say('¡Qué gusto verte! ¿Buscas algo para compartir o un complemento para tu pedido?');
      }
    },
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
