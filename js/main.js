selectSection(location.hash.slice(1)||'comida');
(() => {
const paths={comida:'<path d="M5 3v8M8 3v8M11 3v8M5 8h6M8 11v10M18 3c-3 3-3 8 0 10h2V3h-2M20 13v8"/>',cervezas:'<path d="M4 6h12v14H4zM16 9h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3M7 10v6M10 10v6M13 10v6M4 6c-2-3 3-5 5-3 2-2 6-1 7 3"/>',whisky:'<path d="M4 5h16l-2 15H6zM6 12h12M10 14l3-1 2 3-3 2z"/>',cocteles:'<path d="M3 4h18l-9 10zM12 14v6M7 20h10M15 4l4-3M7 8h10"/>',destilados:'<path d="M9 3h6v4l3 4v9a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-9l3-4zM9 5h6M6 13h12M10 16h4"/>',aperitivos:'<path d="M7 3h10l2 7c0 4-3 6-7 6s-7-2-7-6zM6 10h12M12 16v5M8 21h8"/>','sin-alcohol':'<path d="M5 8h14l-2 13H7zM10 8l3-6h5M9 12h6"/>',economia:'<path d="M3 8l8-5h10v10l-9 9-9-9zM17 7h.01M8 16l7-7M9 10h.01M14 16h.01"/>'};
const strip=document.getElementById('categoryStrip');
for(const b of strip.querySelectorAll('.cat-tab')){const key=b.dataset.section; const label=b.textContent; const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('class','nav-icon');icon.setAttribute('aria-hidden','true');icon.innerHTML=paths[key]||'';const text=document.createElement('span');text.textContent=label;b.replaceChildren(icon,text);}
const tab=strip.querySelector('.active');
if(tab)strip.scrollLeft=Math.max(0,tab.offsetLeft-strip.offsetLeft-strip.clientWidth/2+tab.offsetWidth/2);
if(typeof size==='function'&&isFood(section))requestAnimationFrame(size);
})();
