/* Contas e busca, sem tocar na página. Também roda no Node, para os testes. */
(function (raiz) {
  const simples = (texto) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

  function buscar(alimentos, texto, limite = 8) {
    const palavras = simples(texto).split(/[\s,]+/).filter(Boolean);
    if (!palavras.length) return [];
    return alimentos
      .map((alimento, indice) => ({ alimento, indice, nome: simples(alimento[0]) }))
      .filter(({ nome }) => palavras.every((p) => nome.includes(p)))
      .sort((a, b) => b.nome.startsWith(palavras[0]) - a.nome.startsWith(palavras[0]) || a.nome.length - b.nome.length)
      .slice(0, limite);
  }

  const porcao = ([nome, kcal, proteina, carboidrato, gordura], gramas) => ({
    nome, gramas,
    kcal: (kcal * gramas) / 100, proteina: (proteina * gramas) / 100,
    carboidrato: (carboidrato * gramas) / 100, gordura: (gordura * gramas) / 100,
  });

  const somar = (itens) => itens.reduce((t, i) => ({
    kcal: t.kcal + i.kcal, proteina: t.proteina + i.proteina,
    carboidrato: t.carboidrato + i.carboidrato, gordura: t.gordura + i.gordura,
  }), { kcal: 0, proteina: 0, carboidrato: 0, gordura: 0 });

  const chave = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  function semanaDe(data) {
    const segunda = new Date(data.getFullYear(), data.getMonth(), data.getDate() - ((data.getDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, i) => new Date(segunda.getFullYear(), segunda.getMonth(), segunda.getDate() + i));
  }

  const api = { buscar, porcao, somar, chave, semanaDe };
  if (typeof module !== 'undefined') module.exports = api;
  else raiz.Calculo = api;
})(this);
