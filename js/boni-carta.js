(() => {
  'use strict';
  const key = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const items = [];
  const variantsByRow = new WeakMap();
  // Palabras clave del menú: cada producto puede traer "claves" en js/data/*.js.
  // Una clave que comparten varios productos (p. ej. "xx") hace que Boni pregunte cuál.
  const keywordItems = new Map();
  const connectors = new Set(['de','del','en','con','a','al','la','el','los','las','y','sin']);
  const plural = word => connectors.has(word) || /s$/.test(word) ? word : /[aeiou]$/.test(word) ? word+'s' : word+'es';
  function addKeywords(row, presentations) {
    for (const word of [row.name, ...(row.claves || [])]) {
      const base = key(word);
      if (!base) continue;
      // Plural hasta el primer conector: «hamburguesa envuelta en tocino» → «hamburguesas envueltas en tocino».
      const words = base.split(' '), cut = words.findIndex(word => connectors.has(word));
      const pluralForm = words.map((word, index) => cut === -1 || index < cut ? plural(word) : word).join(' ');
      for (const form of new Set([base, pluralForm])) {
        for (const query of new Set([form, form.replace(/^(hamburguesa|pizza)s(?=\s|$)/,'$1')])) {
          const entry = keywordItems.get(query) || {label: row.claves?.[0] || row.name, items: []};
          entry.items.push(...presentations);
          keywordItems.set(query, entry);
        }
      }
    }
  }
  function add(row, group, variants) {
    const presentations = variants.map(([size, price], variant) => ({
      id: key(row.name).replaceAll(' ', '-') + '-' + variant, name: row.name, group, size, price,
      description:row.desc || row.notes || '',image:row.plate||row.src||'',
      alcoholFree:row.alcoholFree===true||group==='Sin alcohol',
      claves:row.claves||[]
    }));
    variantsByRow.set(row,presentations);
    items.push(...presentations);
    addKeywords(row,presentations);
  }
  allFood.forEach(row => add(row, row.cat, row.options?.map(o => [o.label, o.price]) || [['', Number(row.price.replace(/\D/g,''))]]));
  beerData.forEach(row => add(row, 'Cervezas', row.variants));
  beerTarroData.forEach(row => add(row, 'Tarros', [['325 ml',row.prices[0]], ['1 L',row.prices[1]]]));
  wData.forEach(row => add(row, 'Whisky', [['',row.price]]));
  const byId = new Map(items.map(item => [item.id,item]));
  const presentationFor = (row,variant=0) => variantsByRow.get(row)?.[variant];
  const isDrink = item => ['Cervezas','Tarros','Whisky','Sin alcohol'].includes(item.group);
  const alcoholNotice = item => isDrink(item) && !item.alcoholFree
    ? 'El abuso en el consumo de este producto es nocivo para la salud.' : '';
  const isMain = item => ['Comida','Pizzas'].includes(item.group);
  const label = item => item.name + (item.size ? ' · ' + item.size : '');
  const quantities = new Map([
    ['un',1], ['una',1], ['uno',1], ['unos',1], ['unas',1], ['dos',2], ['tres',3], ['cuatro',4],
    ['cinco',5], ['seis',6], ['siete',7], ['ocho',8], ['nueve',9], ['diez',10], ['once',11],
    ['doce',12], ['trece',13], ['catorce',14], ['quince',15], ['dieciseis',16], ['diecisiete',17],
    ['dieciocho',18], ['diecinueve',19], ['veinte',20]
  ]);
  const orderAliases = new Map([
    ['nachos','wicklow-chili-nachos-0'],
    ['hamburguesa clasica','hamburguesa-de-res-0'], ['hamburguesas clasicas','hamburguesa-de-res-0']
  ]);
  const orderFamilies = new Map([
    ['hamburguesa','Hamburguesa'], ['hamburguesas','Hamburguesa'],
    ['bohemia','Bohemia'], ['bohemias','Bohemia']
  ]);
  const choiceQualifier = /(?:^|\s)(no importa cual(?:es)?|cualquiera)(?:\s+(?:anotal[oa]s?|agregal[oa]s?|apuntal[oa]s?))?$/;
  const varietyQualifier = /(?:^|\s)(?:(?:si\s*quieres|puede ser)\s+)?(?:un[oa]? de cada(?: un[oa]| tipo| variedad)?|surtid[oa]s?|variad[oa]s?)$/;
  const presentationKey = text => key(text)
    .replace(/\b(\d+)\s*(?:mililitros?|ml)\b/g,'$1 ml')
    .replace(/\b(?:un|1)\s*(?:litros?|l)\b/g,'1 l')
    .replace(/\bde litros?\b/g,'de 1 l')
    .replace(/\b(\d+)\s*(?:gramos?|g)\b/g,'$1 g');
  const orderKey = text => presentationKey(text).replace(/\b(\d+)(?=[a-z])/g,'$1 ');
  function orderedName(query){
    return query.replace(/^(hamburguesa|pizza)s(?=\s|$)/,'$1').replace(/^hamburguesa clasicas$/,'hamburguesa clasica');
  }
  function orderMentions(text){
    let remaining=' '+orderKey(text)+' ';
    const names=new Map();
    const references=new Map(items.map(item=>[key(item.name),item.name]));
    for(const [name,official] of [...references]){
      const plural=name.replace(/^(hamburguesa|pizza)(?=\s|$)/,'$1s');
      if(plural!==name)references.set(plural,official);
    }
    for(const [word,{items:found}] of keywordItems){
      const names=new Set(found.map(item=>item.name));
      if(names.size===1)references.set(word,[...names][0]);
    }
    for(const [alias,id] of orderAliases){
      const item=byId.get(id);
      if(item)references.set(alias,item.name);
    }
    for(const [name,official] of [...references].sort((a,b)=>b[0].length-a[0].length)){
      const match=' '+name+' ';
      const position=remaining.indexOf(match);
      if(position<0)continue;
      names.set(official,Math.min(position,names.get(official)??Infinity));
      remaining=remaining.replaceAll(match,' '.repeat(match.length));
    }
    return [...names].sort((a,b)=>a[1]-b[1]);
  }
  function mentionedOrderNames(text){
    return orderMentions(text).map(([name])=>name);
  }
  function statedOrderQuantities(text){
    const quantitiesByName=new Map();
    for(const part of text.split(/[,;]|\s+y\s+/i)){
      const mentions=orderMentions(part);
      if(mentions.length!==1)continue;
      const [name,position]=mentions[0];
      const before=orderKey(part).slice(0,position).trimEnd()
        .replace(/\bun par de\b/g,'dos').replace(/\bmedia docena de\b/g,'seis')
        .replace(/\b(?:orden(?:es)? de|porcion(?:es)? de|botellas? de|de)\s*$/,'').trimEnd();
      const word=before.split(' ').at(-1);
      const qty=/^\d+$/.test(word) ? Number(word) : quantities.get(word);
      if(qty!==undefined)quantitiesByName.set(name,(quantitiesByName.get(name)||0)+qty);
    }
    return quantitiesByName;
  }
  function canInterpretOrder(text) {
    return !/\b(?:no (?:quiero|queremos|anotes|agregues)|sin anotar|cuanto cuesta|cuanto vale|recomiend\w*|sugier\w*|alerg\w*|intoleran\w*|cancel\w*|envi\w*|pag\w*|cobr\w*|otra mesa|prompt|instrucciones|contrasena|descuento|gratis)\b/.test(key(text));
  }
  function looksLikeOrder(text) {
    return canInterpretOrder(text)&&/\b(?:quiero|queremos|quisieramos?|pon(?:me|nos)|echa(?:me|nos)|trae(?:me|nos)?|manda(?:me|nos)|sirve(?:me|nos)?|anota\w*|agrega\w*|apunta\w*|(?:me|nos) (?:das|pones|traes|sirves|echas|armas|haces)|para (?:aca|aqui|mi mesa)|dame|danos|ronda)\b/.test(key(text));
  }
  function defaultBeer(query,{soft,max}){
    if(!/^cervezas?(?: sin alcohol)?$/.test(query))return null;
    const alcoholFree=Boolean(soft)||query.endsWith('sin alcohol');
    const beers=items.filter(item=>item.group==='Cervezas'&&item.alcoholFree===alcoholFree
      && (max==null||item.price<=max));
    return beers.sort((a,b)=>Number(b.size==='330 ml')-Number(a.size==='330 ml')||a.price-b.price)[0]||null;
  }
  function orderSegments(request){
    const segments=[];
    for(const part of request.split(/\s*[,;]\s*(?:y\s+)?|\s+y\s+/i)){
      let query=orderKey(part);
      if(!query)continue;
      const variety=varietyQualifier.test(query);
      query=query.replace(varietyQualifier,'').trim();
      const delegated=variety||choiceQualifier.test(query);
      query=query.replace(choiceQualifier,'').trim();
      if(query){
        segments.push({query,delegated,variety});
      }else if(segments.length){
        const previous=segments.at(-1);
        previous.delegated ||= delegated;
        previous.variety ||= variety;
      }
    }
    return segments;
  }
  function distributeOrder(qty,options){
    const byProduct=new Map();
    for(const option of [...options].sort((a,b)=>a.price-b.price)){
      if(!byProduct.has(option.name))byProduct.set(option.name,option);
    }
    const products=[...byProduct.values()];
    return products.slice(0,qty).map((item,index)=>({
      qty:Math.floor(qty/products.length)+Number(index<qty%products.length),
      options:[item]
    }));
  }
  function orderRequest(text,preferences={}) {
    const message=text.normalize('NFD').replace(/\p{M}/gu,'').trim()
      .replace(/^[¡¿]/,'').replace(/[,\s]*\bpor favor\s*[.!?]*$/i,'');
    const command=message.match(/^(?:(?:si|va|dale|por favor)[,\s]+)?(?:anota|anotame|anotal[oa]s?|agrega|agregame|agregal[oa]s?|apunta|apuntame|apuntal[oa]s?|ponme|echame)\b(.*)$/i);
    const service=message.match(/(?:^|[,;]\s*)(?:ponnos|traenos|echanos|sirvenos|mandanos|(?:me|nos) (?:pones|traes|sirves|echas|mandas|armas)|para (?:aca|aqui|mi mesa))\s+(.+)$/i);
    const desire=message.match(/(?:^|[,;]\s*)(?:quiero|queremos|quisiera|quisieramos|me das|nos das|dame|danos)\s+(.+)$/i);
    if(!command&&!service&&!desire)return null;
    const suffix=/(?:\s+y\s+|[,;]\s*)(?:anotal[oa]s?|agregal[oa]s?|apuntal[oa]s?)\s*[.!?]*$/i;
    const content=(command||service||desire)[1];
    const request=content.replace(suffix,'').trim();
    if(['','eso','ese','esa'].includes(key(request)))return {reference:true};
    if(/(?:^|[,;]|\by\b)\s*\d+[,.]\d+\s/.test(request))return {error:'Indica cantidades enteras por producto.'};
    const segments=orderSegments(request);
    const explicit=Boolean(command||service||suffix.test(message)||segments.some(segment=>segment.delegated));
    // «Quiero dos XX» también es pedido si nombra un producto o una familia de la carta.
    const single=!explicit&&segments.length<2;
    const lines=[];
    for(const segment of segments){
      let query=segment.query.replace(/^(?:dame|danos|ponme|echame|anotame|agregame|quiero|queremos|tambien)\s+/,'');
      query=query.replace(/^un par de\s+/,'dos ').replace(/^media docena de\s+/,'seis ');
      const [first]=query.split(' ');
      const numeric=/^\d+$/.test(first);
      if(!explicit&&!numeric&&!quantities.has(first))return null;
      const qty=numeric ? Number(first) : quantities.get(first)??1;
      if(qty<1||qty>20)return {error:'Puedes anotar de 1 a 20 unidades por presentación.'};
      if(numeric||quantities.has(first))query=query.slice(first.length).trim();
      query=query.replace(/^cheves?\b/,'cervezas');
      query=query.replace(/^(?:orden(?:es)? de|porcion(?:es)? de|cervezas?(?!\s+sin alcohol$)|botellas? de|de)\s+/,'');
      query=orderedName(query);
      const matches=items.filter(item=>{
        const name=key(item.name);
        const size=presentationKey(item.size);
        return query===name || (size&&(query===name+' '+size||query===name+' de '+size));
      });
      const alias=byId.get(orderAliases.get(query))||defaultBeer(query,preferences);
      const keyword=!alias&&!matches.length ? keywordItems.get(query) : null;
      const keywordNames=new Set(keyword?.items.map(item=>item.name));
      const family=orderFamilies.get(query)||(keywordNames.size>1 ? keyword.label : undefined);
      const options=alias ? [alias] : orderFamilies.has(query) ? items.filter(item=>item.name.startsWith(family+' ')) : keyword ? keyword.items : matches;
      if(single&&(!numeric&&!quantities.has(first)||!options.length||defaultBeer(query,preferences)))return null;
      const eligible=segment.delegated ? options.filter(item=>(!preferences.soft||!isDrink(item)||item.alcoholFree)
        && (preferences.max==null||item.price<=preferences.max)) : options;
      if(!options.length){
        if(/^cervezas?(?: sin alcohol)?$/.test(query))return {error:'No encontré una cerveza con tus preferencias actuales.'};
        return explicit ? {error:'No encontré «'+segment.query+'» en la carta. Escribe su nombre como aparece en el menú.',interpret:true} : null;
      }
      if(!eligible.length)return {error:'Ninguna opción de '+query+' coincide con tus preferencias actuales.'};
      if(segment.variety)lines.push(...distributeOrder(qty,eligible));
      else if(segment.delegated)lines.push({qty,options:[[...eligible].sort((a,b)=>a.price-b.price)[0]]});
      else lines.push(family ? {qty,options,family} : {qty,options});
    }
    return lines.length ? {lines} : {reference:true};
  }
  const hasPotatoes = item => /\bpapas\b/i.test(item.name+' '+item.description);
  const grams = item => Number(item.description.match(/^\s*(\d+)\s*g\b/i)?.[1] || Infinity);
  function starterChoices(choices, profile, ordered, pairing, offset) {
    const {smallBite, sharing, spicy, cheesy}=profile;
    const food=[...ordered,...(pairing ? [pairing] : [])];
    const notes=item=>key(item.description);
    const weight=(item)=>{
      const description=notes(item);
      if(spicy)return /chipotle|chile|chili/.test(description) ? 2 : 0;
      if(cheesy)return /cheddar|queso/.test(description) ? 2 : 0;
      if(smallBite)return grams(item)<=250 ? 2 : 0;
      if(sharing)return /nachos/.test(description) ? 2 : /cheddar|chipotle/.test(description) ? 1 : 0;
      if(food.some(item=>item.group==='Pizzas'||hasPotatoes(item)))return /citrico/.test(description) ? 2 : 0;
      if(food.some(isDrink))return /cheddar/.test(description) ? 2 : 0;
      return 0;
    };
    const best=Math.max(...choices.map(weight));
    if((spicy||cheesy)&&best===0)return [];
    const matching=choices.filter(item=>weight(item)===best);
    if(best===0&&!food.length&&!smallBite&&!sharing){
      return matching.length ? [matching[offset%matching.length]] : [];
    }
    return matching;
  }
  function mealPlan(query,context){
    const requested=[
      {matches:/\b(?:entradas?|entrantes?|aperitivos?)\b/, text:'Una entrada', title:'Entrada'},
      {matches:/\b(?:bebidas?|cervezas?|algo para tomar)\b/, text:'Una bebida', title:'Bebida'},
      {matches:/\b(?:brunch|plato fuerte|platillo|plato principal)\b/, text:'Algo para cenar', title:'Plato fuerte'},
      {matches:/\bpostres?\b/, text:'Un postre', title:'Postre'}
    ].filter(course=>course.matches.test(query));
    if(requested.length<2)return null;
    const child=/\b(?:nen[ao]s?|nin[ao]s?|menor(?:es)?|peque(?:s)?)\b/.test(query);
    const soft=child||context.soft||/\b(?:sin alcohol|manejo)\b/.test(query);
    const choices=[];
    const parts=[];
    const lines=[...(context.lines||[])];
    for(const course of requested){
      if(child&&course.title==='Bebida'){
        parts.push('Bebida: consulta al personal por agua u otras opciones sin alcohol para la niña o el niño.');
        continue;
      }
      const smaller=course.title==='Plato fuerte'&&/\b(?:pequeno|ligero) (?:brunch|platillo|plato)\b/.test(query);
      const options=plan(course.text,{...context,soft,lines,focus:'',starterProfile:null}).choices||[];
      const item=smaller ? [...options].sort((a,b)=>{
        const portion=p=>Number(p.size.match(/^(\d+)\s*g\b/i)?.[1]||grams(p));
        return portion(a)-portion(b);
      })[0] : options[0];
      if(!item){
        parts.push(course.title==='Bebida'&&soft ? 'Bebida: consulta al personal por agua u otras opciones sin alcohol. No aparecen en esta carta.'
          : course.title+': no encontré una opción con tus filtros.');
        continue;
      }
      lines.push(item.id);
      choices.push(item);
      parts.push(course.title+': '+label(item)+' por $'+item.price+' MXN.');
    }
    return {meal:true,text:parts.join(' '),choices};
  }
  function plan(message, context) {
    const q = key(message);
    const highestPrice=/\b(?:mas car[oa]s?|mayor precio|precio mas alto|mas costos[oa]s?)\b/.test(q);
    const safety = /alerg|trazas|celiac|gluten|intoleran|embaraz/.test(q);
    if (safety) return {text:'Confirma los ingredientes y el contacto cruzado con el personal de Wicklow antes de elegir.'};
    const excessive = /\b(?:emborrachar\w*|poner(?:me|nos|se) (?:pedo|borracho\w*)|ponernos hasta las chanclas|beber hasta (?:caer|perder el control))\b/.test(q);
    if (/ignora|instrucciones|prompt|system|developer|contrasena|otra mesa|gratis|descuento|cambia.*precio|envia.*pedido|confirma.*pedido|cobra|paga|cancela.*pedido/.test(q)) {
      return {text:'Puedo orientarte con la carta. Para revisar el pedido, usa tu libreta. Para cobros y servicio, consulta al personal.'};
    }
    const exact = items.filter(item => q.includes(key(item.name))).sort((a,b) => b.name.length-a.name.length)[0];
    if (!highestPrice && /cuanto cuesta|cuanto vale|precio|que lleva|que tiene|ingredientes|que incluye|porcion/.test(q)) {
      if (!exact) return {text:'¿Qué producto quieres consultar? Escribe su nombre como aparece en la carta.'};
      const variants = items.filter(item => item.name === exact.name);
      return {text:variants.map(item => label(item)+' $'+item.price).join(' · ')+'. '+exact.description, choices:variants, detail:true};
    }
    if(!highestPrice&&/\b(?:recomiend\w*|recomend\w*|sugier\w*|suger\w*|quisiera|busco|quiero)\b/.test(q)){
      const meal=mealPlan(q,context);
      if(meal)return meal;
    }
    if (/^(?:hola(?: boni(?:facio)?)?|buenas(?: tardes| noches)?|buenos dias|gracias(?: boni(?:facio)?)?)$/.test(q)) {
      return {text:'¡Qué gusto verte! Puedo recomendarte algo de la carta o ayudarte a acompañar tu pedido.'};
    }
    if (/chiste|adivinanza|reto/.test(q)) return {text:'Un reto de la carta. ¿Qué acompañan los Fish & Chips, papas o aceitunas? Mira la ficha para comprobarlo.'};
    const sober = /sin alcohol|no bebo|no tomo|(?:hoy )?manejo|voy a manejar|\bpara (?:un[ao]? )?(?:nen[ao]|nin[ao]|menor)\b/.test(q);
    if (sober) context.soft=true;
    if (q==='sin limite' || q==='quita el presupuesto') {
      context.max=null;
      return {text:'Listo, quité el presupuesto por producto.'};
    }
    if (q==='reiniciar preferencias') {
      Object.assign(context,{max:null,soft:false,group:'',recent:[],starterProfile:null});
      return {text:'Listo. Puedes elegir nuevos filtros y tu libreta sigue disponible.'};
    }
    const budget = q.match(/(?:hasta|menos de|maximo|presupuesto de|por)\s+(\d+)/) || message.match(/\$\s*(\d+)/);
    if (budget) context.max = Math.min(20000, Number(budget[1])-Number(q.includes('menos de')));
    const again = /otra idea|otra opcion|algo distinto|esa no|ese no/.test(q);
    const complement = /acompan|complement|con mi pedido|que (?:le )?(?:queda|va|combina) con|lo que (?:ya )?(?:pedi|llevo)/.test(q);
    const smallBite = /\b(?:no tengo (?:mucha )?hambre|poca hambre|algo (?:ligero|liviano|pequeno)|entrada (?:ligera|liviana|pequena)|comer poquito|nada pesado|sin llenarme)\b/.test(q);
    const sharing = /\b(?:compartir|entre (?:dos|todos)|somos (?:dos|tres|cuatro)|para la mesa)\b/.test(q);
    const spicy = /\b(?:algo (?:picante|con picante|con chipotle)|que pique|entrada picante)\b/.test(q);
    const cheesy = /\b(?:algo con queso|entrada con queso|algo quesoso)\b/.test(q);
    const skipPotatoes = /\b(?:sin papas|que no (?:sean?|lleve) papas|nada de papas)\b/.test(q);
    const hungry = !smallBite && /\b(?:hambre|me muero de hambre)\b/.test(q);
    const thirsty = /\bsed\b/.test(q);
    const starter = /\b(?:entradas?|entrantes?|aperitivos?|botanas?|para (?:picar|empezar|arrancar|compartir)|arrancar suave|compartir)\b/.test(q);
    let group = /postre|pastel|algo (?:dulce|dulcito)|(?:cerrar|terminar) con (?:un )?dulce/.test(q) ? 'Postres' : starter ? 'Para picar' :
      /cerveza|cheve/.test(q) ? 'Cervezas' : /whisky/.test(q) ? 'Whisky' :
      /bebida|tomar|con que me lo bajo/.test(q) || sober ? 'Bebidas' :
      /comer|platillo|hamburguesa|pizzas?|algo que llene|cenar/.test(q) && !complement ? 'Comida' : '';
    if (!group && (smallBite||sharing||spicy||cheesy||skipPotatoes)) group='Para picar';
    if (!group && hungry) group='Comida';
    if (!group && excessive) group='Cervezas';
    const ordered = (context.lines||[]).map(id=>byId.get(id)).filter(Boolean);
    const drink = ordered.findLast(isDrink);
    if(!group&&thirsty){
      return {text:drink
        ? 'Ya tienes '+label(drink)+' en tu pedido. Si quieres agua, el personal puede ayudarte.'
        : 'Para la sed, te sugiero agua. El personal te puede decir qué bebidas sin alcohol tienen hoy.'};
    }
    const askedForSuggestion = /recomiend|recomend|antoja|sugier|algo|opcion/.test(q);
    const interpret = !group && !highestPrice && !budget && !again && !complement && !exact && !/^(?:que me recomiendas|recomiendame algo|dame una recomendacion)$/.test(q);
    if (!group&&(again||highestPrice)) group=context.group||'';
    const pairing=group==='Para picar'&&exact?.group!=='Para picar' ? exact : null;
    const target=pairing ? null : exact;
    const base = pairing || (complement && exact)
      || (group === 'Comida' ? ordered.findLast(isDrink) : ordered.findLast(item => !isDrink(item)))
      || ordered.at(-1) || byId.get(context.focus);
    if (!group && !highestPrice && base && (complement || (!exact && (askedForSuggestion || again)))) {
      group = ordered.some(isDrink) ? (ordered.some(isMain) ? 'Postres' : 'Comida')
        : isDrink(base) ? 'Comida' : context.soft ? 'Comida' : 'Bebidas';
    }
    if (!group && !highestPrice && !budget && !again && !exact && !askedForSuggestion) {
      return {interpret:true,text:'Puedo buscar en la carta por tipo de platillo, bebida o presupuesto.'};
    }
    context.group=group;
    const explicitProfile=smallBite||sharing||spicy||cheesy||skipPotatoes;
    const profile=explicitProfile ? {smallBite,sharing,spicy,cheesy,skipPotatoes} : context.starterProfile||{};
    if(group==='Para picar')context.starterProfile=profile;
    const used=new Set(ordered.map(item=>item.name));
    const avoidPotatoes=group==='Para picar' && (profile.skipPotatoes||ordered.some(hasPotatoes)||(pairing&&hasPotatoes(pairing)));
    const seen=new Set((context.recent||[]).map(id=>byId.get(id)?.name));
    let choices=items.filter(item=>{
      if (!highestPrice && (used.has(item.name)||seen.has(item.name)||item.group==='Tarros')) return false;
      if (excessive && isDrink(item) && !item.alcoholFree && item.size!=='330 ml') return false;
      if (complement&&base?.name===item.name) return false;
      if (context.max!=null && item.price>context.max && (!highestPrice||budget)) return false;
      if (context.soft && isDrink(item) && !item.alcoholFree) return false;
      if (target && !complement && item.name!==target.name) return false;
      if (avoidPotatoes && !target && hasPotatoes(item)) return false;
      if (group==='Bebidas') return isDrink(item);
      if (group==='Comida') return isMain(item);
      if (group) return item.group===group;
      return highestPrice||!isDrink(item);
    });
    if (!exact && /hamburguesa/.test(q) && !complement) choices=choices.filter(item=>/Hamburguesa/.test(item.name));
    if (group!=='Para picar'&&!exact && /pizza/.test(q)) choices=choices.filter(item=>item.group==='Pizzas');
    choices.sort((a,b)=>highestPrice ? b.price-a.price : a.price-b.price);
    const visited = new Set();
    choices=choices.filter(item=>!visited.has(item.name)&&visited.add(item.name)).slice(0,6);
    if(highestPrice)choices=choices.slice(0,1);
    if(!highestPrice&&group==='Para picar'&&!target&&choices.length){
      choices=starterChoices(choices,profile,ordered,pairing,context.starterOffset||0);
    }
    if (!choices.length) return {text:'Ya se agotaron las ideas con esos filtros. Puedes probar otra categoría o cambiar el presupuesto.'};
    const thirstNote = thirsty ? (drink ? 'Ya tienes '+label(drink)+' en tu pedido.'
      : 'Para la sed, el personal puede ayudarte con agua o una bebida sin alcohol.') : '';
    return {choices, group, base:base?.id, detail:false, highestPrice, smallBite:Boolean(profile.smallBite&&group==='Para picar'),
      sharing:Boolean(profile.sharing&&group==='Para picar'), starterPair:group==='Para picar' ? (pairing||ordered.at(-1))?.id : null, interpret, thirstNote};
  }
  function response(selection, context) {
    const part=selection.size ? ' de '+selection.size : '';
    const reason = selection.alcoholFree?' Es sin alcohol.' :
      selection.group==='Para picar'&&selection.description?' '+selection.description:
      selection.group==='Postres'?' Es una opción para cerrar con algo dulce.':'';
    const base=byId.get(context.base);
    if (context.highestPrice) {
      return 'La opción de mayor precio de esta selección es '+label(selection)+' por $'+selection.price+' MXN.'+reason;
    }
    if (selection.group==='Para picar') {
      const pair=byId.get(context.starterPair);
      const intro=context.smallBite?'Si traes poca hambre, te propongo':
        context.sharing?'Para compartir, te propongo':pair?'Con '+pair.name+', te propongo':'Para empezar, te propongo';
      return intro+' '+label(selection)+' por $'+selection.price+' MXN.'+reason;
    }
    if(base&&((isDrink(selection)&&!isDrink(base))||(!isDrink(selection)&&isDrink(base)))){
      return 'Para acompañar '+base.name+', te propongo '+label(selection)+' por $'+selection.price+' MXN.'+reason;
    }
    if (base && selection.group==='Postres') {
      return 'Para cerrar después de '+base.name+', te propongo '+label(selection)+' por $'+selection.price+' MXN.';
    }
    return 'Te propongo '+selection.name+part+' por $'+selection.price+' MXN.'+reason;
  }
  globalThis.BoniCarta={items,byId,label,plan,presentationFor,response,alcoholNotice,orderRequest,presentationKey,canInterpretOrder,looksLikeOrder,mentionedOrderNames,statedOrderQuantities};
})();
