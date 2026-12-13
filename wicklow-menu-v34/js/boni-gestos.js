(() => {
  'use strict';
  const clips={
    presenta:{frames:30,ms:1210,file:'assets/boni/rotulo-presenta.webp'},
    brinda:{frames:36,ms:1450,file:'assets/boni/rotulo-brinda.webp'}
  };
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const running=new WeakMap();
  function preload(){
    if(reduced.matches)return;
    Object.values(clips).forEach(clip=>{
      const sprite=new Image();
      sprite.src=clip.file;
    });
  }
  async function play(stage,name){
    if(reduced.matches||!stage)return;
    const clip=clips[name];
    const token={};
    running.set(stage,token);
    const sprite=new Image();
    sprite.src=clip.file;
    sprite.alt='';
    sprite.className='boni-sprite';
    sprite.style.width=(clip.frames*100)+'%';
    try{await sprite.decode()}catch{return}
    if(!stage.isConnected||running.get(stage)!==token||reduced.matches)return;
    stage.querySelector('.boni-sprite')?.remove();
    stage.append(sprite);
    stage.dataset.gesto=name;
    const motion=sprite.animate(
      [{transform:'translateX(0)'},{transform:'translateX(-'+((clip.frames-1)*100/clip.frames)+'%)'}],
      {duration:clip.ms,easing:'steps('+(clip.frames-1)+', end)'}
    );
    function finish(){
      sprite.remove();
      if(running.get(stage)===token){
        running.delete(stage);
        delete stage.dataset.gesto;
      }
    }
    motion.onfinish=finish;
    motion.oncancel=finish;
  }
  globalThis.WicklowGestos={play,preload};
})();
