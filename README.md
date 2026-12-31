# Agenda Calórica

**[Abrir a agenda](https://yashirof.github.io/Agenda-Calorica/)**

Anote o que comeu em cada dia da semana e veja calorias, proteína, carboidrato e gordura.

![Agenda com o gráfico da semana e a lista de alimentos do dia](docs/tela.png)

- 591 alimentos brasileiros, com busca que ignora acentos
- Funciona sem internet, sem cadastro e no celular
- As anotações ficam só no seu navegador

## Como rodar

Baixe o projeto e abra o `index.html`. Não precisa instalar nada.

Para rodar os testes, com Node.js:

```bash
node --test
```

## O que mudou na versão 2

A primeira versão era um programa em Python que dependia de uma API que saiu do ar. Agora é um site, com os dados dentro do projeto.

## Dados

[TACO, Tabela Brasileira de Composição de Alimentos](https://nepa.unicamp.br/), do NEPA/Unicamp, a partir dos arquivos do projeto [taco-api](https://github.com/raulfdm/taco-api). Alimentos sem calorias na tabela ficaram de fora. São valores médios e não substituem a orientação de um nutricionista.

## Créditos

A primeira versão teve commits de younk.
