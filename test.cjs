const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { items } = require('./carta-servidor.cjs');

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
