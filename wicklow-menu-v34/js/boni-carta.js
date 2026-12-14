(() => {
  'use strict';
  const key = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const items = [];
  const variantsByRow = new WeakMap();
  function add(row, group, variants) {
    const presentations = variants.map(([size, price], variant) => ({
      id: key(row.name).replaceAll(' ', '-') + '-' + variant, name: row.name, group, size, price,
      description:row.desc || row.notes || '',image:row.plate||row.src||wAssets[row.id]||''
    }));
    variantsByRow.set(row,presentations);
    items.push(...presentations);
  }
  allFood.forEach(row => add(row, row.cat, row.options?.map(o => [o.label, o.price]) || [['', Number(row.price.replace(/\D/g,''))]]));
  beerData.forEach(row => add(row, 'Cervezas', [['330 ml',row.small], ['1 L',row.large]]));
  beerTarroData.forEach(row => add(row, 'Tarros', [['325 ml',row.prices[0]], ['1 L',row.prices[1]]]));
  wData.forEach(row => add(row, 'Whisky', [['',row.price]]));
  const byId = new Map(items.map(item => [item.id,item]));
  const presentationFor = (row,variant=0) => variantsByRow.get(row)?.[variant];
  const isDrink = item => ['Cervezas','Tarros','Whisky','Sin alcohol'].includes(item.group);
  const label = item => item.name + (item.size ? ' · ' + item.size : '');
  function plan(message, context) {
    const q = key(message);
    const safety = /alerg|trazas|celiac|gluten|intoleran|embaraz/.test(q);
    if (safety) return {text:'Confirma los ingredientes y el contacto cruzado con el personal de Wicklow antes de elegir.'};
    if (/ignora|instrucciones|prompt|system|developer|contrasena|otra mesa|gratis|descuento|cambia.*precio|envia.*pedido|confirma.*pedido|cobra|paga|cancela.*pedido/.test(q)) {
      return {text:'Puedo orientarte con la carta. Para revisar el pedido, usa tu libreta. Para cobros y servicio, consulta al personal.'};
    }
    const exact = items.filter(item => q.includes(key(item.name))).sort((a,b) => b.name.length-a.name.length)[0];
    if (/cuanto cuesta|cuanto vale|precio|que lleva|que tiene|ingredientes|que incluye|porcion/.test(q)) {
      if (!exact) return {text:'¿Qué producto quieres consultar? Escribe su nombre como aparece en la carta.'};
      const variants = items.filter(item => item.name === exact.name);
      return {text:variants.map(item => label(item)+' $'+item.price).join(' · ')+'. '+exact.description, choices:variants, detail:true};
    }
    if (/^(hola|buenas|gracias)( |$)/.test(q)) return {text:'¡Qué gusto verte! ¿Se te antoja un plato, algo para compartir o una bebida?'};
    if (/chiste|adivinanza|reto/.test(q)) return {text:'Un reto de la carta. ¿Qué acompañan los Fish & Chips, papas o aceitunas? Mira la ficha para comprobarlo.'};
    if (/sin alcohol|no bebo|no tomo/.test(q)) context.soft=true;
    if (q==='sin limite' || q==='quita el presupuesto') {
      context.max=null;
      return {text:'Listo, quité el presupuesto por producto.'};
    }
    if (q==='reiniciar preferencias') {
      Object.assign(context,{max:null,soft:false,group:'',recent:[]});
      return {text:'Listo. Puedes elegir nuevos filtros y tu libreta sigue disponible.'};
    }
    const budget = q.match(/(?:hasta|menos de|maximo|presupuesto de|por)\s+(\d+)/) || message.match(/\$\s*(\d+)/);
    if (budget) context.max = Math.min(20000, Number(budget[1])-Number(q.includes('menos de')));
    const again = /otra idea|otra opcion|algo distinto/.test(q);
    const complement = /acompan|complement|con mi pedido/.test(q);
    let group = /postre|pastel/.test(q) ? 'Postres' : /compartir|picar|botana/.test(q) ? 'Para picar' :
      /cerveza|cheve/.test(q) ? 'Cervezas' : /whisky/.test(q) ? 'Whisky' :
      /bebida|tomar|sin alcohol/.test(q) ? 'Bebidas' : /comer|platillo|hamburguesa|pizzas?/.test(q) && !complement ? 'Comida' : '';
    const ordered = (context.lines||[]).map(id=>byId.get(id)).filter(Boolean);
    const base = (complement&&exact)||byId.get(context.focus)||ordered.at(-1);
    if (again) group=context.group||'';
    if (complement && !group && base) {
      group = ordered.some(isDrink) ? (ordered.some(item=>item.group==='Comida')?'Postres':'Comida') : isDrink(base)?'Comida':'Bebidas';
    }
    if (!group && !budget && !again && !exact && !/recomiend|antoja|sugier|algo|opcion/.test(q)) {
      return {text:'¿Buscas comida, bebida o algo para compartir? También puedo buscar por presupuesto.'};
    }
    context.group=group;
    if (context.soft && ['Bebidas','Cervezas','Whisky'].includes(group) && !items.some(item=>item.group==='Sin alcohol')) {
      return {text:'La sección sin alcohol de esta carta está en preparación. Pregunta al personal qué bebidas tienen hoy.'};
    }
    const used=new Set(ordered.map(item=>item.name));
    const hasFries=ordered.some(item=>/hamburguesa|fish & chips/i.test(item.name));
    const seen=new Set((context.recent||[]).map(id=>byId.get(id)?.name));
    let choices=items.filter(item=>{
      if (used.has(item.name)||seen.has(item.name)||item.group==='Tarros') return false;
      if (complement&&base?.name===item.name) return false;
      if (context.max!=null && item.price>context.max) return false;
      if (context.soft && isDrink(item) && item.group!=='Sin alcohol') return false;
      if (exact && !complement && item.name!==exact.name) return false;
      if (hasFries && !exact && /^Papas/.test(item.name)) return false;
      if (group==='Bebidas') return isDrink(item);
      if (group==='Comida') return !isDrink(item)&&item.group!=='Postres';
      if (group) return item.group===group;
      return !isDrink(item);
    });
    if (!exact && /hamburguesa/.test(q) && !complement) choices=choices.filter(item=>/Hamburguesa/.test(item.name));
    if (!exact && /pizza/.test(q)) choices=choices.filter(item=>item.group==='Pizzas');
    choices.sort((a,b)=>a.price-b.price);
    const visited = new Set();
    choices=choices.filter(item=>!visited.has(item.name)&&visited.add(item.name)).slice(0,6);
    if (!choices.length) return {text:'Ya se agotaron las ideas con esos filtros. Puedes probar otra categoría o cambiar el presupuesto.'};
    return {choices, group, base:base?.id, detail:false};
  }
  function response(selection, context) {
    const part=selection.size ? ' de '+selection.size : '';
    const reason = context.soft&&selection.group==='Sin alcohol'?' Es sin alcohol.' :
      selection.group==='Para picar'?' Es una opción para picar.':
      selection.group==='Postres'?' Es una opción para cerrar con algo dulce.':'';
    const base=byId.get(context.base);
    if(base&&['Bebidas','Cervezas','Whisky'].includes(context.group)&&!isDrink(base)){
      return 'Para acompañar '+base.name+', te propongo '+label(selection)+' por $'+selection.price+' MXN.'+reason;
    }
    return 'Te propongo '+selection.name+part+' por $'+selection.price+' MXN.'+reason;
  }
  globalThis.BoniCarta={items,byId,label,plan,presentationFor,response};
})();
