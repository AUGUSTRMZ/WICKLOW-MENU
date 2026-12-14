(() => {
  'use strict';
  const {presentationFor,label}=BoniCarta;
  const notice=$('cartaPedidoEstado');
  let noticeTimer;

  function orderButton(selectedItem,selectedTarget,anchor) {
    const control=document.createElement('button');
    control.className='carta-anotar';
    control.type='button';
    control.textContent='Anotar';
    control.onclick=()=>{
      const item=selectedItem();
      if(!item)return;
      const order=WicklowLibreta.add(item.id);
      if(!order)return;
      const {quantity,deposit}=order;
      notice.textContent='Anotado · '+quantity+' × '+label(item);
      clearTimeout(noticeTimer);
      noticeTimer=setTimeout(()=>{notice.textContent=''},2400);
      WicklowEnCarta.serve(item,selectedTarget(),anchor,deposit);
    };
    return control;
  }

  const food=orderButton(()=>{
    const row=menu[selected];
    return presentationFor(row,portions.get(row?.name)??0);
  },()=>stage.querySelector('.dish.active .plate'),stage);
  food.setAttribute('aria-describedby','name');
  $('portionChoices').after(food);

  const whisky=orderButton(()=>presentationFor(wData[wSelected]),()=>wNodes[wSelected]?.querySelector('.w-bottle'),$('wRoom'));
  whisky.setAttribute('aria-describedby','wTitle');
  $('wPrice').parentElement.after(whisky);

  function bindDrinks(selector,rows) {
    document.querySelectorAll(selector).forEach((card,index)=>{
      const sizes=[...card.querySelectorAll('.portion')];
      const selectedItem=()=>presentationFor(rows[index],Math.max(0,sizes.findIndex(
        size=>size.getAttribute('aria-pressed')==='true'
      )));
      const button=orderButton(selectedItem,()=>card,card);
      const describe=()=>button.setAttribute('aria-label','Anotar '+label(selectedItem()));
      describe();
      card.addEventListener('click',event=>{
        if(event.target.closest('.portion'))describe();
      });
      card.append(button);
    });
  }

  bindDrinks('#beerPages .beer-card',beerData);
  bindDrinks('#beerTarros .beer-tarro',beerTarroData);
})();
