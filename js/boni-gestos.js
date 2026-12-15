(() => {
  'use strict';
  const clips={
    presenta:{frames:30,ms:1210,file:'assets/boni/rotulo-presenta.webp'},
    anota:{frames:8,ms:1840,file:'assets/boni/rotulo-anota.png',sequence:[0,1,2,3,4,5,4,5,4,5,6,7,7]},
    anotaBreve:{frames:8,ms:940,file:'assets/boni/rotulo-anota.png',sequence:[2,3,4,5,6,7]},
    toque:{frames:8,ms:290,file:'assets/boni/rotulo-anota.png',sequence:[6,7,7,6]},
    plato:{frames:12,ms:1550,file:'assets/boni/rotulo-servicio.png',sequence:[0,0,1,2,1,2,1,2,3,3,3]},
    bebida:{frames:12,ms:1550,file:'assets/boni/rotulo-servicio.png',sequence:[4,4,5,6,5,6,5,6,7,7,7]},
    regresa:{frames:12,ms:1120,file:'assets/boni/rotulo-servicio.png',sequence:[8,9,8,9,8,9,10,11,11,11]},
    brinda:{frames:36,ms:1450,file:'assets/boni/rotulo-brinda.webp'}
  };
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const running=new WeakMap();
  const deliveries=new WeakMap();
  let activeDelivery=null;
  let deliveryCount=0;
  let preloaded=false;
  function preload(){
    if(reduced.matches||preloaded)return;
    preloaded=true;
    new Set(Object.values(clips).map(clip=>clip.file)).forEach(file=>{
      const sprite=new Image();
      sprite.src=file;
    });
  }
  function stopClip(stage){
    const current=running.get(stage);
    if(!current)return;
    running.delete(stage);
    current.motion?.cancel();
    current.sprite.remove();
    delete stage.dataset.gesto;
  }
  function stop(stage){
    const delivery=deliveries.get(stage);
    deliveries.delete(stage);
    if(activeDelivery===delivery)activeDelivery=null;
    delivery?.motion?.cancel();
    delivery?.pickup?.cancel();
    delivery?.effect?.remove();
    stopClip(stage);
  }
  async function play(stage,name,onStart,pace=1){
    const clip=clips[name];
    if(!stage||!clip)return;
    stopClip(stage);
    if(reduced.matches||!stage.animate)return;
    const sprite=new Image();
    sprite.src=clip.file;
    sprite.alt='';
    sprite.className='boni-sprite';
    sprite.style.width=(clip.frames*100)+'%';
    const current={sprite,motion:null};
    running.set(stage,current);
    try{await sprite.decode()}catch{
      if(running.get(stage)===current)stopClip(stage);
      return;
    }
    if(running.get(stage)!==current)return;
    if(!stage.isConnected||reduced.matches){stopClip(stage);return}
    stage.append(sprite);
    stage.dataset.gesto=name;
    const frame=index=>'translateX('+(-index*100/clip.frames)+'%)';
    const poses=clip.sequence?.map(index=>({transform:frame(index),easing:'steps(1, end)'}));
    const duration=clip.ms*pace;
    current.motion=sprite.animate(poses||[{transform:frame(0)},{transform:frame(clip.frames-1)}],{
      duration,easing:poses?'linear':'steps('+(clip.frames-1)+', end)'
    });
    onStart?.(duration);
    function finish(){
      sprite.remove();
      if(running.get(stage)===current){
        running.delete(stage);
        delete stage.dataset.gesto;
      }
    }
    current.motion.onfinish=finish;
    current.motion.oncancel=finish;
    return current.motion.finished.then(()=>true,()=>false);
  }
  function liftProduct(stage,product,duration){
    if(!product?.isConnected||!product.animate)return;
    const image=product.getBoundingClientRect();
    const actor=stage.getBoundingClientRect();
    if(!image.width||!actor.width)return;
    const dx=actor.left+actor.width*.52-(image.left+image.width*.5);
    const dy=actor.top+actor.height*.49-(image.top+image.height*.5);
    const scale=Math.min(.85,actor.width*.38/Math.max(image.width,image.height));
    return product.animate([
      {translate:'0px 0px',scale:1,opacity:1},
      {translate:(dx*.22)+'px '+(dy*.22-5)+'px',scale:1-(1-scale)*.3,opacity:1,offset:.36},
      {translate:dx+'px '+dy+'px',scale,opacity:0}
    ],{duration,easing:'cubic-bezier(.31,.08,.32,1)',fill:'forwards'});
  }
  function castSpark(contact,product,cauldron,stage,action){
    const image=contact.getBoundingClientRect();
    const pot=cauldron.getBoundingClientRect();
    const actor=stage.getBoundingClientRect();
    if(!image.width||!pot.width||!actor.width)return;
    const facingRight=actor.left+actor.width/2<image.left+image.width/2;
    const x=image.left+image.width*(facingRight ? .045 : .955);
    const y=Math.max(image.top+image.height*.14,Math.min(image.bottom-image.height*.14,actor.top+actor.height*.38));
    const dx=pot.left+pot.width/2-x;
    const dy=pot.top+pot.height*.39-y;
    const trail=document.createElement('span');
    trail.className='boni-magic-flight';
    trail.setAttribute('aria-hidden','true');
    trail.style.left=x+'px';
    trail.style.top=y+'px';
    const spark=document.createElement('span');
    spark.className='boni-magic-spark';
    const coin=document.createElement('span');
    coin.className='boni-magic-coin';
    trail.append(spark,coin);
    document.body.append(trail);
    action.effect=trail;
    const move=(x,y)=>'translate('+x+'px,'+y+'px)';
    const duration=870;
    const timing={duration,fill:'both'};
    spark.animate([
      {scale:.22,opacity:0},{scale:1.7,opacity:1,offset:.13},
      {scale:.55,opacity:1,offset:.69},{scale:.24,opacity:0,offset:.79},
      {scale:0,opacity:0}
    ],timing);
    coin.animate([
      {opacity:0,transform:'rotateY(75deg)'},{opacity:0,offset:.68},
      {opacity:1,transform:'rotateY(0deg)',offset:.82},{opacity:1,offset:.91},
      {opacity:0,transform:'rotateY(-45deg)'}
    ],timing);
    action.pickup=product?.animate([
      {opacity:1,filter:'brightness(1)'},
      {opacity:1,filter:'brightness(1.65)',offset:.23},
      {opacity:0,filter:'brightness(1.35)'}
    ],{duration:270,fill:'forwards'});
    action.motion=trail.animate([
      {transform:move(0,0)},
      {transform:move(0,0),offset:.14,easing:'ease-in'},
      {transform:move(dx*.35,dy*.32-54),offset:.47,easing:'ease-out'},
      {transform:move(dx,dy-13),offset:.78,easing:'ease-in'},
      {transform:move(dx,dy)}
    ],timing);
  }
  async function enchant(stage,contact,product,cauldron,deposit){
    if(activeDelivery&&activeDelivery.stage!==stage)stop(activeDelivery.stage);
    stop(stage);
    const action={stage};
    deliveries.set(stage,action);
    activeDelivery=action;
    const active=()=>deliveries.get(stage)===action&&stage.isConnected;
    stage.querySelector('img').src='assets/boni/rotulo-libreta-abierta.png';
    try{
      const clip=deliveryCount++%2===1?'anotaBreve':'anota';
      if(!await play(stage,clip)||!active())return;
      if(!contact.isConnected)return;
      await play(stage,'toque',()=>castSpark(contact,product,cauldron,stage,action));
      if(!active())return;
      await action.motion?.finished.catch(()=>{});
    }finally{
      if(deliveries.get(stage)===action)stop(stage);
      deposit(false);
    }
  }
  async function deliver(stage,group,onReturn,product){
    if(activeDelivery&&activeDelivery.stage!==stage)stop(activeDelivery.stage);
    stop(stage);
    const pose=stage.querySelector('img');
    pose.src='assets/boni/rotulo-libreta-abierta.png';
    const action={stage,motion:null,pickup:null};
    activeDelivery=action;
    deliveries.set(stage,action);
    const active=()=>deliveries.get(stage)===action&&stage.isConnected;
    function clearProduct(){
      if(active())product?.classList.add('boni-picked');
      action.pickup?.cancel();
      action.pickup=null;
    }
    function move(steps,ms){
      const previous=action.motion;
      action.motion=stage.animate(steps,{duration:ms,fill:'both'});
      previous?.cancel();
      return action.motion;
    }
    let reported=false;
    function report(){
      if(reported)return;
      reported=true;
      onReturn();
    }
    const load=['Cervezas','Tarros','Whisky','Sin alcohol'].includes(group)?'bebida':'plato';
    const quick=deliveryCount++%2===1;
    const pace=quick ? .64 : 1;
    const resting='translate3d(0,0,0) scale(1)';
    const away=quick?'translate3d(66%,-24%,0) scale(.22)':'translate3d(60%,-38%,0) scale(.19)';
    try{
      if(!await play(stage,quick?'anotaBreve':'anota')||!active())return;
      const pickupMs=quick?230:320;
      action.pickup=liftProduct(stage,product,pickupMs);
      const lifted=action.pickup?'translate3d(0,-2%,0) scale(1.02)':resting;
      if(action.pickup){
        move([{transform:resting},{transform:lifted}],pickupMs);
        await action.pickup.finished.catch(()=>{});
        if(!active())return;
      }
      clearProduct();
      if(!await play(stage,load,ms=>move([
        {transform:lifted,opacity:1},
        {transform:'translate3d(4%,-1%,0) scale(.98)',opacity:1,offset:.2,easing:'cubic-bezier(.28,.06,.42,1)'},
        {transform:away,opacity:1,offset:.9},
        {transform:away,opacity:0}
      ],ms),pace)||!active())return;
      pose.src='assets/boni/rotulo-regreso.png';
      await play(stage,'regresa',ms=>{
        move([
          {transform:away,opacity:0},
          {transform:away,opacity:1,offset:.12,easing:'cubic-bezier(.24,.58,.38,1)'},
          {transform:resting,opacity:1}
        ],ms);
        report();
      },pace);
    }finally{
      if(deliveries.get(stage)===action){
        clearProduct();
        action.motion?.cancel();
        deliveries.delete(stage);
      }
      if(activeDelivery===action)activeDelivery=null;
      report();
    }
  }
  globalThis.WicklowGestos={play,preload,stop,deliver,enchant};
})();
