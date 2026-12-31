(() => {
  const { buscar, porcao, somar, chave, semanaDe } = window.Calculo;
  const $ = (id) => document.getElementById(id);
  const inteiro = (n) => Math.round(n).toLocaleString('pt-BR');
  const GUARDADO = 'agenda-calorica';

  let agenda = {};
  try { agenda = JSON.parse(localStorage.getItem(GUARDADO)) ?? {}; } catch { /* começa vazia */ }
  let dia = new Date();
  let escolhido = null;
  let achados = [];
  let marcado = -1;

  const itensDe = (data) => (Array.isArray(agenda[chave(data)]) ? agenda[chave(data)] : []);

  function guardar(itens) {
    if (itens.length) agenda[chave(dia)] = itens; else delete agenda[chave(dia)];
    try { localStorage.setItem(GUARDADO, JSON.stringify(agenda)); }
    catch { $('aviso').textContent = 'Este navegador não deixou salvar. As anotações somem ao fechar a página.'; }
    desenhar();
  }

  function criar(tag, texto, classe) {
    const el = document.createElement(tag);
    if (texto !== undefined) el.textContent = texto;
    if (classe) el.className = classe;
    return el;
  }

  function desenhar() {
    const semana = semanaDe(dia);
    const totais = semana.map((d) => somar(itensDe(d)).kcal);
    const maior = Math.max(...totais, 1);
    const curta = { day: 'numeric', month: 'short' };
    $('periodo').textContent = `${semana[0].toLocaleDateString('pt-BR', curta)} a ${semana[6].toLocaleDateString('pt-BR', curta)}`;

    $('dias').replaceChildren(...semana.map((d, i) => {
      const botao = criar('button');
      botao.type = 'button';
      if (chave(d) === chave(dia)) botao.setAttribute('aria-current', 'date');
      const barra = criar('span', undefined, 'barra');
      barra.style.setProperty('--altura', totais[i] / maior);
      botao.append(barra, criar('b', d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')), criar('small', totais[i] ? inteiro(totais[i]) : '–'));
      botao.setAttribute('aria-label', `${d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}, ${inteiro(totais[i])} kcal`);
      botao.onclick = () => { dia = d; desenhar(); $('dias').children[i].focus(); };
      return botao;
    }));

    const itens = itensDe(dia);
    const total = somar(itens);
    $('titulo-dia').textContent = dia.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    $('total').textContent = inteiro(total.kcal);
    $('nutrientes').replaceChildren(...[['Proteína', total.proteina], ['Carboidrato', total.carboidrato], ['Gordura', total.gordura]].map(([nome, valor]) => {
      const grupo = criar('div');
      grupo.append(criar('dt', nome), criar('dd', `${inteiro(valor)} g`));
      return grupo;
    }));
    $('vazio').hidden = itens.length > 0;
    $('lista').replaceChildren(...itens.map((item, i) => {
      const linha = criar('li');
      const tirar = criar('button', 'Remover');
      tirar.type = 'button';
      tirar.setAttribute('aria-label', `Remover ${item.nome}`);
      tirar.onclick = () => { guardar(itens.filter((_, j) => j !== i)); $('alimento').focus(); };
      linha.append(criar('span', item.nome, 'nome'), criar('span', `${item.gramas.toLocaleString('pt-BR')} g`), criar('strong', `${inteiro(item.kcal)} kcal`), tirar);
      return linha;
    }));
  }

  function mostrarSugestoes() {
    const campo = $('alimento');
    $('sugestoes').hidden = !achados.length;
    campo.setAttribute('aria-expanded', String(achados.length > 0));
    $('sugestoes').replaceChildren(...achados.map(({ alimento }, i) => {
      const li = criar('li');
      li.id = `sugestao-${i}`;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(i === marcado));
      li.append(criar('span', alimento[0]), criar('small', `${inteiro(alimento[1])} kcal`));
      li.onpointerdown = (e) => { e.preventDefault(); escolher(i); };
      return li;
    }));
    if (marcado >= 0) {
      campo.setAttribute('aria-activedescendant', `sugestao-${marcado}`);
      $(`sugestao-${marcado}`).scrollIntoView({ block: 'nearest' });
    } else campo.removeAttribute('aria-activedescendant');
  }

  function escolher(i) {
    escolhido = achados[i].alimento;
    $('alimento').value = escolhido[0];
    achados = []; marcado = -1;
    mostrarSugestoes();
    $('aviso').textContent = '';
    $('gramas').focus();
    $('gramas').select();
  }

  $('alimento').addEventListener('input', (e) => {
    escolhido = null; marcado = -1;
    achados = buscar(window.ALIMENTOS, e.target.value);
    $('aviso').textContent = e.target.value.trim().length > 2 && !achados.length ? 'Não achei esse alimento. Tente um nome mais simples.' : '';
    mostrarSugestoes();
  });
  $('alimento').addEventListener('keydown', (e) => {
    if (!achados.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      marcado = (marcado + (e.key === 'ArrowDown' ? 1 : -1) + achados.length) % achados.length;
      mostrarSugestoes();
    } else if (e.key === 'Enter') { e.preventDefault(); escolher(Math.max(marcado, 0)); }
    else if (e.key === 'Escape') { achados = []; mostrarSugestoes(); }
  });
  $('alimento').addEventListener('blur', () => { achados = []; marcado = -1; mostrarSugestoes(); });

  $('formulario').addEventListener('submit', (e) => {
    e.preventDefault();
    const gramas = Number($('gramas').value);
    if (!escolhido) { $('aviso').textContent = 'Escolha um alimento da lista.'; $('alimento').focus(); return; }
    guardar([...itensDe(dia), porcao(escolhido, gramas)]);
    escolhido = null;
    $('alimento').value = ''; $('gramas').value = 100;
    $('alimento').focus();
  });

  const mover = (dias) => () => { dia = new Date(dia.getFullYear(), dia.getMonth(), dia.getDate() + dias); desenhar(); };
  $('anterior').onclick = mover(-7);
  $('proxima').onclick = mover(7);
  desenhar();
})();
