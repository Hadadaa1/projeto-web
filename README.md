# Controle de Estoque de Produtos

Aplicação web de página única (Single Page Application) desenvolvida em front-end puro para gerenciamento de estoque de produtos. O sistema implementa todas as operações de **CRUD** (Criar, Ler, Atualizar e Deletar) com persistência de dados no navegador via **`localStorage`** e consulta em tempo real da cotação do dólar via API pública.

Projeto desenvolvido como Atividade Prática Avaliativa do componente curricular **Desenvolvimento Web I**.

---

## Funcionalidades

- **CRUD Completo:**
  - **Create (Criar):** cadastro de novos produtos com geração automática de ID único (`Date.now()`).
  - **Read (Ler):** listagem dinâmica em tabela construída via manipulação do DOM.
  - **Update (Atualizar):** carregamento dos dados de um item no formulário com destaque visual de modo de edição e opção de cancelamento.
  - **Delete (Deletar):** remoção de itens com diálogo de confirmação e limpeza automática caso o item excluído esteja em edição.
- **Persistência no Navegador:** salvamento e recuperação automática dos registros utilizando `localStorage` com serialização `JSON.stringify()` e `JSON.parse()`.
- **Painel de Resumo Dinâmico:** cálculo automático de total de produtos cadastrados, soma de unidades em estoque e valor total em reais (BRL) utilizando `.reduce()`.
- **Conversão de Moeda :** consumo assíncrono da [AwesomeAPI](https://docs.awesomeapi.com.br/api-de-moedas) via `fetch()` para exibir o valor equivalente do estoque em dólar (USD), com tratamento de erro para funcionamento offline.
- **Filtros em Tempo Real:** busca por nome combinada com filtro por categoria utilizando `.filter()`.
- **Indicadores Visuais de Estoque:** badges geradas automaticamente conforme a quantidade disponível:
  - **Normal:** 5 ou mais unidades (verde)
  - **Estoque Baixo:** de 1 a 4 unidades (amarelo)
  - **Esgotado:** 0 unidades (vermelho)
- **Validações Nativas e Responsividade:** validação de campos no HTML5 (`required`, `min`, `step`, `minlength`, `maxlength`) e layout adaptável para desktop, tablet e dispositivos móveis.

---

## Tecnologias e Conceitos Aplicados

- **HTML5 Semântico:** `<header>`, `<main>`, `<section>`, `<article>`, `<form>`, `<table>`, `<footer>` e atributos de acessibilidade (`aria-label`, `aria-labelledby`).
- **CSS3:** variáveis CSS (`:root`), CSS Grid (`auto-fit` / `minmax`), Flexbox, transições, estados `:hover` / `:focus` e *media queries*.
- **JavaScript Moderno (ES6+):**
  - Manipulação dinâmica do DOM (`querySelector`, `createElement`, `appendChild`, `classList`, `textContent`).
  - Controle de eventos (`submit` com `event.preventDefault()`, `click`, `input`, `change`).
  - Métodos de array: `.forEach()`, `.filter()`, `.map()`, `.reduce()` e `.find()`.
  - Formatação monetária com `Intl.NumberFormat`.
  - Requisições assíncronas com `async/await` e `fetch()`.
- **Web Storage API:** persistência local com `localStorage`.

---

## Estrutura de Arquivos

```text
controle-de-estoque/
├── index.html   # Estrutura semântica, formulário e tabela
├── style.css    # Estilização responsiva (Grid, Flexbox e badges)
├── script.js    # Lógica de estado, CRUD, localStorage, filtros e API
└── README.md    # Documentação do projeto
```

---

## Modelo de Dados (`localStorage`)

Os produtos são armazenados na chave `estoque_produtos` como um array de objetos em JSON:

```json
[
  {
    "id": 1733275200000,
    "nome": "Teclado Mecânico ABNT2",
    "categoria": "Periféricos",
    "preco": 249.9,
    "quantidade": 6
  }
]
```

Campos derivados como subtotal (`preco * quantidade`), status do estoque e totalizadores do painel são calculados em tempo de execução para manter a consistência dos dados.


## Autor
**Lucas Gabriel Hadada**

**João Vitor da Silva Rodrigues**
  
Curso Superior de Tecnologia em Análise e Desenvolvimento de Sistemas — IFPR Campus Cascavel  
Componente Curricular: Desenvolvimento Web I
