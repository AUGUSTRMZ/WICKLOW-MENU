function createDrinkWheel(category,beerData){
const isWhisky=category==='whisky';
const $=id=>document.getElementById(isWhisky?id.replace(/^beer/,'whisky'):id);
let beerIndex=0, beerFilter=category, beerSwipe=null, beerBusy=false, beerWheelTime=0;
let beerGroups=[], beerDots=[];
const catalog=beerData, pages=beerGroups, dotsByRow=beerDots;
const lastSelection=new Map();
function switchWhisky(f){
  if(beerData.length)lastSelection.set(beerData[0].family,beerIndex);
  cancelAnimationFrame(beerFrame);
  beerFrame=0;beerSwipe=null;beerBusy=false;beerWheelTime=0;
  beerFilter=f;
  const matches=catalog.map((d,i)=>d.family===f?i:-1).filter(i=>i>=0);
  if(matches.length){
    pages.forEach((page,i)=>{
      page.hidden=true;page.classList.remove('is-center');page.inert=true;
      page.setAttribute('aria-hidden','true');dotsByRow[i].hidden=true;
    });
    beerGroups=matches.map(i=>pages[i]);
    beerDots=matches.map(i=>dotsByRow[i]);
    beerData=matches.map(i=>catalog[i]);
    beerPos=beerTarget=beerIndex=lastSelection.get(f)||0;
  }
  showWhiskyCategory(f,beerDraw);
}
let beerPos=0, beerTarget=0, beerFrame=0;
const beerDelta=(i,pos)=>mod(i-pos+beerData.length/2,beerData.length)-beerData.length/2;
function beerLayout(){
  beerGroups.forEach((page,i)=>{
    const delta=beerDelta(i,beerPos);
    const angle=delta*1.04;
    const show=Math.abs(angle)<1.68;
    page.hidden=!show && i!==beerIndex;
    if(page.hidden)return;
    const product=page.querySelector('.brew-bottle'); if((!isWhisky||section===category)&&!product.hasAttribute('src'))product.src=beerData[i].src;
    const visual=page.querySelector('.beer-card-visual');
    const depth=Math.max(0,Math.cos(angle)), curve=Math.sin(angle);
    const scale=.18+.82*depth**1.44;
    const x=-.74*(1-depth), y=-.362*curve;
    page.style.zIndex=String(Math.round(depth*100));
    visual.style.transform='translate('+x*100+'%,'+y*100+'%) scale('+scale+') rotate('+curve*10+'deg)';
    visual.style.opacity=show?Math.min(1,(1.68-Math.abs(angle))/.58)*(.42+.58*depth):0;
  });
}
function beerDraw(){
  beerGroups.forEach((page,i)=>{
    const active=i===beerIndex;
    page.classList.toggle('is-center',active);
    page.inert=!active;
    page.setAttribute('aria-hidden',String(!active));
    beerDots[i].classList.toggle('active',active);
    beerDots[i].setAttribute('aria-current',String(active));
    const start=Math.min(Math.max(0,beerIndex-3),Math.max(0,beerData.length-7));
    beerDots[i].hidden=i<start||i>=start+7;
  });
  if(isWhisky && section===category){
    beerGroups[beerIndex].querySelectorAll('.brew-bit:empty').forEach(bit=>bit.append(img(bit.dataset.src,'brew-fruit')));
  }
  beerLayout();
  // Una sola capa de burbujas para toda la ruleta.
  if(!isWhisky)beerGroups[beerIndex].querySelector('.brew-orbit').prepend(beerFizz);
  $('beerCount').textContent=String(beerIndex+1).padStart(2,'0')+' / '+beerData.length;
  $('beerCount').setAttribute('aria-label',beerData[beerIndex].name+' '+$('beerCount').textContent);
}
function beerChoose(i,direction=0){
  const next=mod(i,beerData.length);
  const old=beerGroups[beerIndex];
  if(old.contains(document.activeElement))$('beerStage').focus({preventScroll:true});
  beerTarget+=direction||beerDelta(next,beerIndex);
  beerIndex=next;
  beerDraw();
  if(beerFrame)cancelAnimationFrame(beerFrame);
  const start=beerPos, time=performance.now();
  beerBusy=true;
  function turn(now){
    const t=reduce?1:Math.max(0,Math.min(1,(now-time)/570));
    beerPos=start+(beerTarget-start)*(1-(1-t)**3);
    beerLayout();
    if(t<1)beerFrame=requestAnimationFrame(turn);
    else{beerFrame=0;beerBusy=false;beerPos=beerTarget=beerIndex;}
  }
  turn(time);
}
function beerSetFilter(f){if(isWhisky)return switchWhisky(f);beerFilter=f;const b=f==='cervezas';$('beerProducts').hidden=!b;$('beerTarros').hidden=b;for(const [id,on] of [['beerFilterCervezas',b],['beerFilterTarros',!b]]){$(id).classList.toggle('active',on);$(id).setAttribute('aria-pressed',String(on))}if(b&&!beerBusy)beerDraw()}
const beerFizz=document.createElement('div');
beerFizz.className='brew-fizz';
beerFizz.setAttribute('aria-hidden','true');
for(let k=0;!isWhisky && k<48;k++){
  const bubble=document.createElement('i');
  const side=k%2 ? 1 : -1;
  const peak=5+rand(k+13)*60;
  const start=peak+18+rand(k+2)*(77-peak);
  const x=50+side*(10+rand(k+10)*34);
  const duration=1.75+rand(k+77)*2.1;
  const size=k%4===0 ? 2.6+rand(k+11)*1.4 : .65+rand(k+22)*1.55;
  bubble.style.cssText='left:'+x+'%;top:'+start+'%;--rise:'+(peak-start)+'cqi;--sway:'+
    (rand(k+94)*7-3.5)+'cqi;--diameter:'+size+'cqi;--period:'+duration+
    's;--phase:'+(-rand(k+140)*duration)+'s;--spin:'+Math.round(rand(k+86)*180)+'deg';
  beerFizz.append(bubble);
}
function beerBuild(){
  const positions=[[20,32,25],[81,60,26],[35,11,16],[73,84,19],[13,58,16],[87,31,15],[51,88,13]];
  beerData.forEach((d,index)=>{
    const page=document.createElement('div');
    page.className='brew-page';
    page.hidden=true;
    page.innerHTML='<article class="beer-card"><div class="beer-card-visual"><div class="brew-orbit"></div></div><div class="beer-info"><div class="eyebrow">Cheve</div><h3></h3><div class="beer-card-meta"></div><div class="brew-notes"></div><div class="portion-choices"></div></div></article>';
    if(isWhisky)page.querySelector('.eyebrow').textContent=d.family==='american'?'American / World':d.family==='whisky'?'Irish Whiskey':'Scotch Whisky';
    const orbit=page.querySelector('.brew-orbit');
    if(isWhisky)orbit.dataset.id=d.id;
    const bottle=new Image(); bottle.className='brew-bottle'; bottle.draggable=false; bottle.fetchPriority=index===beerIndex?'high':'auto';
    bottle.alt=d.name;
    if(d.draft) bottle.classList.add('brew-draft');
    orbit.append(bottle);
    positions.forEach(([x,y,size],k)=>{
      const a=d.aromas[k%d.aromas.length];
      const bit=document.createElement('span');
      bit.className='brew-bit';
      bit.style.cssText='left:'+x+'%;top:'+y+'%;width:'+size+'%;--rx:'+(50-x)*5+'%;--ry:'+(50-y)*5+'%;--tilt:'+(rand(index*17+k)*105-52)+'deg;--lag:'+(90+k*48)+'ms';
      if(isWhisky){
        bit.style.setProperty('--from-x',(50-x)*100/size+'%');
        bit.style.setProperty('--from-y',(50-y)*100/size+'%');
        bit.dataset.src=a.src;
      }else bit.append(img(a.src,'brew-fruit'));
      orbit.append(bit);
    });
    page.querySelector('h3').textContent=d.name;
    page.querySelector('.beer-card-meta').textContent=isWhisky?d.type:[d.draft&&'De barril',d.abv&&d.abv+' Alc. Vol.',d.ibu&&'IBU '+d.ibu].filter(Boolean).join(' · ');
    const notes=page.querySelector('.brew-notes');
    notes.textContent=d.aromas.map(a=>a.name).join(' · ');
    notes.title='Representación visual de notas aromáticas';
    const choices=page.querySelector('.portion-choices');
    choices.setAttribute('aria-label','Presentación de '+d.name);
    d.variants.forEach(([size,price],j)=>{
      const btn=document.createElement('button');
      btn.className='portion'+(!j?' active':'');
      btn.setAttribute('aria-pressed',String(!j));
      btn.innerHTML='<span>'+size+'</span><strong>$'+price+'</strong>';
      btn.onclick=()=>Array.from(choices.children).forEach(b=>{
        b.classList.toggle('active',b===btn);
        b.setAttribute('aria-pressed',String(b===btn));
      });
      choices.append(btn);
    });
    $('beerPages').append(page);
    beerGroups.push(page);
    const dot=document.createElement('button');
    dot.className='beer-page-dot';
    dot.setAttribute('aria-label',d.name);
    dot.onclick=()=>beerChoose(beerDots.indexOf(dot));
    $('beerBrands').append(dot);
    beerDots.push(dot);
  });
$('beerPrev').onclick=()=>beerChoose(beerIndex-1,-1);$('beerNext').onclick=()=>beerChoose(beerIndex+1,1);if(isWhisky){switchWhisky('whisky');return}
$('beerFilterCervezas').onclick=()=>beerSetFilter('cervezas');$('beerFilterTarros').onclick=()=>beerSetFilter('tarros');beerTarroData.forEach(d=>{const card=document.createElement('article');card.className='beer-tarro';const title=document.createElement('h3');title.textContent=d.name;const desc=document.createElement('p');desc.textContent=d.desc;const choices=document.createElement('div');choices.className='portion-choices';const price=document.createElement('div');price.className='beer-tarro-price';price.textContent='$'+d.prices[0]+' MXN';['325 ml','1 L'].forEach((size,j)=>{const b=document.createElement('button');b.className='portion'+(j===0?' active':'');b.setAttribute('aria-pressed',String(j===0));const l=document.createElement('span');l.textContent=size;const p=document.createElement('strong');p.textContent='$'+d.prices[j];b.append(l,p);b.onclick=()=>{choices.querySelectorAll('button').forEach((x,k)=>{x.classList.toggle('active',k===j);x.setAttribute('aria-pressed',String(k===j))});price.textContent='$'+d.prices[j]+' MXN'};choices.append(b)});const mug=new Image();mug.src=d.src;mug.alt=d.name;card.append(mug,title,desc,choices,price);$('beerTarros').append(card)});beerSetFilter('cervezas')}
const beerStage=$('beerStage');
beerStage.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary||e.target.closest('button,input,textarea,dialog'))return;
  if(beerFrame)cancelAnimationFrame(beerFrame);
  beerSwipe={x:e.clientX,y:e.clientY,pos:beerPos,id:e.pointerId};
  beerStage.setPointerCapture(e.pointerId);
});
function beerTravel(e){
  const dx=e.clientX-beerSwipe.x, dy=e.clientY-beerSwipe.y;
  return Math.abs(dy)>=Math.abs(dx)?dy:-dx;
}
beerStage.addEventListener('pointermove',e=>{
  if(!beerSwipe||e.pointerId!==beerSwipe.id||reduce)return;
  beerPos=beerSwipe.pos+Math.max(-1,Math.min(1,beerTravel(e)/Math.max(110,beerStage.clientHeight*.44)));
  beerLayout();
});
function releaseBeer(e){
  if(!beerSwipe||e.pointerId!==beerSwipe.id)return;
  const dist=beerTravel(e);
  let step=e.type==='pointerup'&&Math.abs(dist)>32?Math.sign(dist):0;
  if(e.type==='pointerup'&&Math.abs(dist)<8){
    for(const offset of [-1,1]){
      const rect=beerGroups[mod(beerIndex+offset,beerData.length)].querySelector('.brew-bottle').getBoundingClientRect();
      if(e.clientX>=rect.left&&e.clientX<=rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom)step=offset;
    }
  }
  beerSwipe=null;
  beerChoose(beerIndex+step,step);
}
beerStage.addEventListener('pointerup',releaseBeer);
beerStage.addEventListener('pointercancel',releaseBeer);
$('beerStage').addEventListener('wheel',e=>{if(Math.abs(e.deltaY)<4)return;e.preventDefault();const now=performance.now();if(!beerSwipe&&(!beerWheelTime||now-beerWheelTime>470)){beerWheelTime=now;const dir=e.deltaY>0?1:-1;beerChoose(beerIndex+dir,dir)}},{passive:false});
document.addEventListener('keydown',e=>{if(section!==category||(isWhisky?$('beerProducts').hidden:beerFilter!==category)||e.target.closest('input,textarea,dialog')||!$('categoryMenu').hidden)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const dir=e.key==='ArrowDown'?1:-1;beerChoose(beerIndex+dir,dir)}});
beerBuild();

return {choose:beerChoose,draw:beerDraw,setFilter:beerSetFilter,groups:pages,
 get index(){return catalog.indexOf(beerData[beerIndex])},get busy(){return beerBusy},get filter(){return beerFilter}};
}
const beerWheel=createDrinkWheel('cervezas',beerData);
const {choose:beerChoose,setFilter:beerSetFilter,groups:beerGroups}=beerWheel;
