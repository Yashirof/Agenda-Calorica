const assert = require('node:assert/strict');
const { test } = require('node:test');
const { buscar, porcao, somar, chave, semanaDe } = require('../calculo.js');
global.window = {};
require('../dados/alimentos.js');

test('busca sem acento e em qualquer ordem', () => {
  assert.match(buscar(window.ALIMENTOS, 'feijao')[0].alimento[0], /^Feijão/);
  assert.match(buscar(window.ALIMENTOS, 'cozido arroz')[0].alimento[0], /^Arroz.*cozido/);
  assert.deepEqual(buscar(window.ALIMENTOS, '  '), []);
});
test('porção e soma', () => {
  const p = porcao(['x', 120, 10, 20, 5], 50);
  assert.equal(p.kcal, 60);
  assert.equal(somar([p, p]).proteina, 10);
});
test('semana começa na segunda, mesmo no domingo e na virada do ano', () => {
  assert.equal(chave(semanaDe(new Date(2027, 0, 3))[0]), '2026-12-28');
  assert.equal(chave(semanaDe(new Date(2026, 11, 28))[6]), '2027-01-03');
});
test('tabela completa e com números', () => {
  assert.ok(window.ALIMENTOS.length > 500);
  for (const [nome, ...n] of window.ALIMENTOS) assert.ok(nome && n.length === 4 && n.every((v) => v >= 0 && v < 1000), nome);
});
