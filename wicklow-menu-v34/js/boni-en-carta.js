(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const guide = document.querySelector('#boniGuide');
  const traveller = document.querySelector('#boniTraveller');
  const note = traveller.querySelector('.boni-note-pose');
  const cauldron = document.querySelector('#boniBookOpen .boni-gold-pot');
  const pointPath = 'assets/boni/rotulo-senala.webp';
  const title = guide.querySelector('strong');
  const action = guide.querySelector('[data-guide-add]');
  const back = guide.querySelector('[data-guide-back]');
  const dismiss = guide.querySelector('[data-guide-close]');
  let current = null;
  let revision = 0;
  let animation = null;
  const nextFrame = () => new Promise(requestAnimationFrame);

  function clear() {
    revision++;
    animation?.cancel();
    animation = null;
    current?.target.classList.remove('boni-found');
    current?.product?.classList.remove('boni-picked');
    current = null;
    delete traveller.dataset.arrived;
    delete traveller.dataset.noting;
    delete traveller.dataset.destination;
    traveller.hidden = true;
    WicklowGestos.stop(note);
    note.hidden = true;
    guide.hidden = true;
  }

  async function settle(moving, token) {
    const deadline = performance.now()+900;
    while (moving() && revision===token && performance.now()<deadline) await nextFrame();
    return revision===token;
  }

  function choosePortion(root, item) {
    if (!item.size) return;
    [...root.querySelectorAll('.portion')].find(button=>button.querySelector('span')?.textContent===item.size)?.click();
  }

  async function locate(item, token) {
    const dish = allFood.find(row=>row.name===item.name);
    if (dish) {
      selectSection('comida');
      selectFood(dish.cat);
      const index=menu.indexOf(dish);
      if (index<0) return null;
      dots[index].click();
      choosePortion(document.querySelector('#portionChoices'),item);
      if (!(await settle(()=>!!raf,token)))return null;
      return {target:stage.querySelector('.dish.active .plate'),anchor:stage};
    }
    if (item.group==='Cervezas'||item.group==='Tarros') {
      selectSection('cervezas');
      if (item.group==='Tarros') {
        beerSetFilter('tarros');
        const index=beerTarroData.findIndex(row=>row.name===item.name);
        const card=document.querySelectorAll('.beer-tarro')[index];
        if (!card)return null;
        choosePortion(card,item);
        return {target:card,anchor:card};
      }
      beerSetFilter('cervezas');
      const index=beerData.findIndex(row=>row.name===item.name);
      if (index<0||!(await settle(()=>beerBusy,token)))return null;
      const group=Math.floor(index/3);
      beerChoose(group);
      if (!(await settle(()=>beerBusy,token)))return null;
      const card=beerGroups[group]?.querySelectorAll('.beer-card')[index%3];
      if (!card)return null;
      choosePortion(card,item);
      return {target:card,anchor:card};
    }
    const whisky=wData.findIndex(row=>row.name===item.name);
    if (whisky>=0) {
      selectSection('whisky');
      wChoose(whisky);
      if (!(await settle(()=>!!wRaf,token)))return null;
      return {target:wNodes[whisky].querySelector('.w-bottle'),anchor:document.querySelector('#wRoom')};
    }
    return null;
  }

  function destination(target) {
    const rect=target.getBoundingClientRect();
    const width=traveller.offsetWidth,height=traveller.offsetHeight;
    const noting=traveller.hasAttribute('data-noting');
    const flip=(noting||rect.left<width*.76)&&innerWidth-rect.right>rect.left;
    const x=flip?rect.right-width*.18:rect.left-width*.82;
    const y=rect.top+rect.height*.42-height*.44;
    return {
      flip,
      x:Math.min(innerWidth-width-(noting?2:6),Math.max(noting?2:6,x)),
      y:Math.min(Math.max(8,innerHeight-height-130),Math.max(65,y)),
      visible:rect.bottom>76&&rect.top<innerHeight-105
    };
  }
  function position(point) {
    traveller.style.left=point.x+'px';
    traveller.style.top=point.y+'px';
    traveller.classList.toggle('boni-flip',point.flip);
    traveller.classList.toggle('boni-offscreen',!point.visible);
  }
  function followViewport() {
    if (!current||animation||traveller.hidden||traveller.dataset.destination)return;
    position(destination(current.target));
  }

  function track(target,anchor) {
    const product=target.matches('img')?target:target.querySelector('.beer-card-visual img');
    current={target,anchor,product};
  }

  function deliver(group,deposit) {
    const token=revision;
    animation?.cancel();
    animation=null;
    traveller.dataset.noting='';
    traveller.hidden=false;
    note.hidden=false;
    if(!destination(current.target).visible){
      current.anchor.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    }
    followViewport();
    return WicklowGestos.deliver(note,group,deposit,current.product,()=>{
      traveller.dataset.destination='caldero';
      traveller.classList.remove('boni-offscreen');
      return cauldron.getBoundingClientRect();
    }).finally(()=>{
      if(token!==revision)return;
      traveller.hidden=true;
      note.hidden=true;
      delete traveller.dataset.destination;
      if(guide.hidden)clear();
    });
  }

  function serve(item,target,anchor,deposit) {
    clear();
    if(reduced.matches||!target?.getClientRects().length){
      deposit();
      return;
    }
    track(target,anchor);
    WicklowGestos.preload();
    deliver(item.group,deposit);
  }

  async function show(item,{add,alreadyAdded,returnToBoni,unavailable}) {
    clear();
    const token=revision;
    const pointImg=traveller.querySelector('.boni-point-pose');
    if (!pointImg.getAttribute('src')) {
      pointImg.src=pointPath;
      pointImg.decode().then(()=>{traveller.dataset.pointReady=''}).catch(()=>{});
    }
    const result=await locate(item,token);
    if (token!==revision)return;
    if (!result?.target) {unavailable();return}
    result.anchor.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    await nextFrame();
    if (token!==revision)return;
    track(result.target,result.anchor);
    result.target.classList.add('boni-found');
    title.textContent=BoniCarta.label(item)+' · $'+item.price.toLocaleString('es-MX')+' MXN';
    action.textContent=alreadyAdded?'Anotado':'Anotar';
    action.disabled=alreadyAdded;
    action.onclick=()=>{
      const deposit=add();
      action.textContent='Anotado';
      action.disabled=true;
      deliver(item.group,deposit);
      back.focus({preventScroll:true});
    };
    back.onclick=()=>{clear();returnToBoni()};
    guide.hidden=false;
    back.focus({preventScroll:true});
    traveller.hidden=false;
    const to=destination(result.target);
    position(to);
    if(reduced.matches||!traveller.animate){
      traveller.dataset.arrived='';
      return;
    }
    const dock=document.querySelector('#boniChatOpen').getBoundingClientRect();
    const dx=dock.left-to.x;
    const dy=dock.top-traveller.offsetHeight*.63-to.y;
    animation=traveller.animate([
      {transform:'translate('+dx+'px,'+dy+'px) scale(.48)',opacity:.5},
      {transform:'translate('+dx*.45+'px,'+(dy*.47-19)+'px) scale(.81)',opacity:1,offset:.48},
      {transform:'translate('+dx*.13+'px,'+(dy*.20+5)+'px) scale(.98)',opacity:1,offset:.78},
      {transform:'translate(0,0) scale(1)',opacity:1}
    ],{duration:740,easing:'ease-out'});
    animation.onfinish=()=>{
      if (token!==revision)return;
      animation=null;
      traveller.dataset.arrived='';
      followViewport();
    };
  }

  dismiss.onclick=()=>{clear();document.querySelector('#boniChatOpen').focus({preventScroll:true})};
  guide.addEventListener('keydown',event=>{if(event.key.startsWith('Arrow'))event.stopPropagation()});
  window.addEventListener('scroll',followViewport,{passive:true});
  window.addEventListener('resize',followViewport);
  const controls='.category-strip button,#foodFilters button,#stage,#wRoom,#beerStage,.beer-filters,.beer-nav,.portion-choices,#brandHome,#openMenu';
  document.addEventListener('pointerdown',event=>{if(event.target.closest(controls))clear()},{passive:true});
  document.addEventListener('wheel',event=>{if(event.target.closest('#stage,#wRoom,#beerStage'))clear()},{passive:true});
  document.addEventListener('keydown',event=>{
    if (event.key==='Escape'&&!guide.hidden){dismiss.click();return}
    if (current&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)&&!event.target.closest('#boniChat,#boniGuide'))clear();
  });
  globalThis.WicklowEnCarta={show,serve,clear};
})();
