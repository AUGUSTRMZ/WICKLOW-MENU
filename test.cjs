const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { items, plan, orderRequest, alcoholNotice, looksLikeOrder, canInterpretOrder, mentionedOrderNames } = require('./carta-servidor.cjs');

test('Cheve y tarros disponibles para pedidos', () => {
  const drinks = items.filter(i => ['Cervezas','Tarros'].includes(i.group));
  assert.equal(drinks.length, 33);
  assert.equal(new Set(drinks.map(i => i.id)).size, drinks.length);
  assert.equal(new Set(drinks.map(i => i.image)).size, 25);
  for (const [group, count, variants] of [['Cervezas',22,27],['Tarros',3,6]]) {
    const rows = drinks.filter(i => i.group === group);
    assert.equal(rows.length, variants);
    assert.equal(new Set(rows.map(i => i.name)).size, count);
    for (const row of rows) {
      assert.ok(row.price > 0 && Number.isFinite(row.price), row.name);
      assert.match(row.size, /^(325 ml|330 ml|355 ml|440 ml|500 ml|750 ml|1 L)$/);
      assert.ok(fs.statSync(row.image).size > 0, row.image);
    }
  }
});

test('Bonifacio respeta cantidades y presentaciones del catálogo actualizado', () => {
  const request = orderRequest('Anótame dos Heineken de 330 ml y unos nachos');
  assert.deepEqual(Array.from(request.lines, ({ qty, options }) => {
    assert.equal(options.length, 1);
    return [qty, options[0].name, options[0].size, options[0].price];
  }), [
    [2, 'Heineken', '330 ml', 85],
    [1, 'Wicklow Chili Nachos', '', 190]
  ]);
  const pending = orderRequest('Anótame dos Heineken y unos nachos');
  assert.equal(pending.lines[0].options.length, 2);
  assert.equal(pending.lines[1].qty, 1);
  assert.ok(orderRequest('Anota dos Heineken de 330 ml y algo que no existe').error);
});

test('Heineken 0.0 conserva su ficha de cerveza y se ofrece sin leyenda de alcohol', () => {
  const recommendation = plan('Recomiéndame una bebida sin alcohol', {});
  assert.equal(recommendation.choices.length, 1);
  const [item] = recommendation.choices;
  assert.equal(item.name, 'Heineken 0.0');
  assert.equal(item.group, 'Cervezas');
  assert.equal(alcoholNotice(item), '');
  assert.ok(alcoholNotice(items.find(product => product.id === 'heineken-0')));
  assert.equal(orderRequest('Anótame dos Heineken 0.0').lines[0].qty, 2);
});

test('Un pedido con «quiero» y confirmación final conserva los dos grupos y cantidades', () => {
  const { lines } = orderRequest('Quiero dos hamburguesas y dos bohemias y anótalas');
  assert.equal(lines.length, 2);
  assert.deepEqual(Array.from(lines, line => [line.qty, line.family]), [[2, 'Hamburguesa'], [2, 'Bohemia']]);
  assert.ok(lines[0].options.some(item => item.name === 'Hamburguesa envuelta en tocino'));
  assert.ok(lines[1].options.some(item => item.name === 'Bohemia Pilsner'));
  assert.equal(orderRequest('Quiero una hamburguesa y un precio aproximado'), null);
});

test('Boni anota cerveza individual y hamburguesa clásica en las dos frases reportadas', () => {
  for(const text of [
    'Estoy en una cita chill de cojenes, quiero dos cervezas, no importa cuál anótala y dame dos hamburguesas clásicas',
    'Quiero dos cervezas y dos hamburguesas clásicas'
  ]){
    const { lines }=orderRequest(text);
    assert.deepEqual(Array.from(lines, ({qty,options})=>[qty,options.length,options[0].id]), [
      [2,1,'tecate-light-0'], [2,1,'hamburguesa-de-res-0']
    ]);
  }
  const { lines }=orderRequest('Anótame dos cervezas sin alcohol y dos hamburguesas clásicas');
  assert.equal(lines[0].options[0].name,'Heineken 0.0');
  assert.equal(orderRequest('No quiero dos cervezas y dos hamburguesas clásicas'),null);
});

test('El pedido con surtido de Bohemia conserva la cantidad total y el resto del mensaje', () => {
  const text = 'Voy a pistear con mis amigos, queremos 5 cheves bohemia no importa cual, siquieres una de cada una y cinco hamburguesas clasicas, anotalas';
  const { lines } = orderRequest(text);
  assert.deepEqual(Array.from(lines, ({ qty, options }) => [qty, options[0].name]), [
    [2, 'Bohemia Cristal'], [1, 'Bohemia Pilsner'], [1, 'Bohemia Vienna'], [1, 'Bohemia Weizen'],
    [5, 'Hamburguesa de res']
  ]);
  const simple = orderRequest('Queremos 5 cheves Bohemia y cinco hamburguesas clásicas');
  assert.equal(simple.lines[0].qty, 5);
  assert.equal(simple.lines[0].options.length, 4);
  assert.equal(simple.lines[1].qty, 5);
  assert.ok(orderRequest(text, { soft: true }).error);
});

test('Las tres formas de la captura resuelven el mismo surtido y las cinco hamburguesas', () => {
  for(const burgers of ['cinco hamburguesas de res','5hamburguesas clasicas','5 hamburguesas clasicas']){
    const message='Voy a pistear con mis amigos, queremos 5 cheves bohemia no importa cual, siquieres una de cada una y '+burgers+', anotalas';
    const { lines }=orderRequest(message);
    assert.deepEqual(Array.from(lines, ({qty,options})=>[qty,options[0].id]), [
      [2,'bohemia-cristal-0'], [1,'bohemia-pilsner-0'], [1,'bohemia-vienna-0'], [1,'bohemia-weizen-0'],
      [5,'hamburguesa-de-res-0']
    ]);
  }
  assert.deepEqual(Array.from(mentionedOrderNames('Me haces 5hamburguesas de res')), ['Hamburguesa de res']);
});

test('Las expresiones de servicio conservan cantidades y separan consultas de pedidos', () => {
  const { lines }=orderRequest('Nos traes un par de Heineken de 330 ml y una orden de nachos');
  assert.deepEqual(Array.from(lines, ({qty,options})=>[qty,options[0].id]), [[2,'heineken-0'],[1,'wicklow-chili-nachos-0']]);
  assert.ok(looksLikeOrder('¿Me armas dos Bohemia Pilsner?'));
  assert.equal(canInterpretOrder('¿Qué me recomiendas antes de pedir dos cervezas?'),false);
  assert.equal(canInterpretOrder('No quiero dos cervezas'),false);
  assert.deepEqual(Array.from(mentionedOrderNames('Me armas dos Heineken 0.0 y una orden de nachos')), [
    'Heineken 0.0','Wicklow Chili Nachos'
  ]);
});

test('«Quiero dos ...» con un solo producto o familia se anota sin modelo', () => {
  const names = text => JSON.parse(JSON.stringify(orderRequest(text).lines.map(({qty, options}) => [qty, [...new Set(options.map(item => item.name))]])));
  assert.deepEqual(names('Quiero dos hamburguesas con tocino'), [[2, ['Hamburguesa envuelta en tocino']]]);
  assert.deepEqual(names('Quiero dos cervezas xx'), [[2, ['XX Lager', 'XX Ámbar']]]);
  assert.deepEqual(names('Quiero tres Guinness'), [[3, ['Guinness']]]);
  assert.equal(orderRequest('Quiero una cerveza'), null);
  assert.equal(orderRequest('Quiero algo rico'), null);
});

test('Las «claves» del menú reconocen nombres coloquiales y plurales', () => {
  const names = text => JSON.parse(JSON.stringify(orderRequest(text).lines.map(({qty, family, options}) => [qty, family || '', [...new Set(options.map(item => item.name))]])));
  assert.deepEqual(names('Quiero dos equis'), [[2, 'XX', ['XX Lager', 'XX Ámbar']]]);
  assert.deepEqual(names('Anótame dos hamburguesas envueltas en tocino'), [[2, '', ['Hamburguesa envuelta en tocino']]]);
  assert.deepEqual(names('Anota dos alitas y una XX Lager de litro'), [[2, '', ['Wicklow Little Wings']], [1, '', ['XX Lager']]]);
  assert.deepEqual(names('Quiero dos pizzas Wicklow'), [[2, '', ['Pizza Wicklow']]]);
});
