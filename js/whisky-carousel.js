const whiskyTabs=[...document.querySelectorAll('#whiskyGallery .scene-filters button')];
const families=['whisky','islay','american','speyside','blends'];
const whiskyWheel=createDrinkWheel('whisky',wData);
function showWhiskyCategory(category,draw){
  const enabled=wData.some(d=>d.family===category);
  $('whiskyProducts').hidden=!enabled;
  $('whiskySoon').hidden=enabled;
  whiskyTabs.forEach((tab,i)=>{
    const active=families[i]===category;
    tab.classList.toggle('active',active);
    tab.setAttribute('aria-pressed',String(active));
    if(active){
      const nav=tab.parentElement;
      nav.scrollLeft+=tab.getBoundingClientRect().left-nav.getBoundingClientRect().left+(tab.offsetWidth-nav.clientWidth)/2;
      if(!enabled)$('whiskySoon').querySelector('h2').textContent=tab.textContent;
    }
  });
  if(enabled)draw();
}
whiskyTabs.forEach((tab,i)=>tab.onclick=()=>whiskyWheel.setFilter(families[i]));
$('whiskySoon').querySelector('button').onclick=()=>{whiskyTabs[0].click();whiskyTabs[0].focus()};
function wChoose(i){
  const row=wData[i];
  whiskyWheel.setFilter(row.family);
  whiskyWheel.choose(wData.filter(d=>d.family===row.family).indexOf(row));
}

// Oro líquido: reflejo sobre el vidrio, luz ámbar y polvo dorado.
(()=>{
const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
canvas.width=canvas.height=900;canvas.className='ambience';
canvas.setAttribute('aria-hidden','true');
const {sin,cos,PI,pow}=Math, tau=2*PI;

let previous=-1,lastFrame=0,began=0,rafId=0;
const gallery=$('whiskyGallery'),products=$('whiskyProducts');
function glow(x,y,r,color){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'rgba(255,132,8,0)');
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
}
function ellipse(x,y,a,b,angle,c){
 ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,a,b,angle,0,tau);ctx.fill()
}

function frame(now){
 rafId=reduce?0:requestAnimationFrame(frame);
 if(!reduce && now-lastFrame<30)return;
 lastFrame=now;
 const i=whiskyWheel.index;
 if(i!==previous){
 previous=i;
 began=now;
 const orbit=whiskyWheel.groups[i].querySelector('.brew-orbit');
 orbit.prepend(canvas);
 if(location.protocol!=='file:'&&!orbit.querySelector('.shine')){
 const shine=document.createElement('span');
 shine.className='shine';
 shine.style.setProperty('--mask','url("'+new URL(wData[i].src,document.baseURI).href+'")');
 orbit.append(shine);
 }
 }
 const t=reduce?1:(now-began)/1000;
ctx.setTransform(1,0,0,1,450,450);ctx.clearRect(-450,-450,900,900);
 ctx.globalCompositeOperation='lighter';
 {
 glow(0,0,393,'rgba(244,145,18,.32)');
 for(let k=0;k<5;k++){
 ctx.save();ctx.rotate(.36+.25*sin(t*.7+k));ctx.scale(.48,1);
 glow(245*sin(t*.8+k*1.3),85*cos(t+k),284,'rgba(255,153,24,.23)');ctx.restore()
 }
 for(let k=0;k<18;k++){
 ctx.beginPath();ctx.moveTo(-305,-55+k*6);
 ctx.bezierCurveTo(-142,230*cos(.83*t+k*.055),103,330*sin(t*.72+k*.062),303,42-k*4);
 const l=ctx.createLinearGradient(-305,0,303,0);
 l.addColorStop(0,'transparent');l.addColorStop(.3,'#ffbc5814');l.addColorStop(.7,'#ffde8514');l.addColorStop(1,'transparent');
 ctx.strokeStyle=l;ctx.lineWidth=4;ctx.stroke()
 }
 }
 {
 const ember=false;
 for(let k=1;k<= (ember?64:138);k++){
 const u=(rand(k+34)+t*(ember?.16:.038)*(.65+rand(k)))%1;
 let y=342-u*684,x=(rand(k*2+6)-.5)*615+sin(t*1.1+k+u*5)*31;
 const a=sin(u*PI)*(.54+.46*sin(t*2.1+k))*(1-Math.min(1,Math.abs(x)/450)**4);
 ctx.globalAlpha=a;
 const r=.8+rand(k+87)**3*3;
 glow(x,y,r*5,ember?'#ff4800aa':'#ffc64555');
 ellipse(x,y,r*.74,r*(ember?2.4:1),.5*cos(t+k),ember?'#ff9027':'#ffe49b');
 if(!ember&&k%11===0){ellipse(x,y,.8,9,0,'#fff2bd');ellipse(x,y,.8,8,PI/2,'#fff2bd')}
 }
 ctx.globalAlpha=1
 }

}
function syncGold(){
 cancelAnimationFrame(rafId);
 if(!gallery.hidden&&!products.hidden&&!document.hidden)rafId=requestAnimationFrame(frame);
}
const observer=new MutationObserver(syncGold);
for(const node of [gallery,products])observer.observe(node,{attributes:true,attributeFilter:['hidden']});
if(reduce)observer.observe($('whiskyCount'),{childList:true});
document.addEventListener('visibilitychange',syncGold);
syncGold();
})();
