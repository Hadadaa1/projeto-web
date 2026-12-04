// ==========================================================================
// 1. Constantes, Estado em Memória e Referências do DOM
// ==========================================================================
const CHAVE_STORAGE = "estoque_produtos";
const URL_COTACAO_USD = "https://economia.awesomeapi.com.br/json/last/USD-BRL";

let produtos = [];
let idEmEdicao = null;
let cotacaoDolar = null;

// Painel de resumo
const elResumoProdutos = document.querySelector("#resumo-produtos");
const elResumoUnidades = document.querySelector("#resumo-unidades");
const elResumoValorBrl = document.querySelector("#resumo-valor-brl");
const elResumoValorUsd = document.querySelector("#resumo-valor-usd");

// Formulário
const painelFormulario = document.querySelector(".painel-formulario");
const tituloFormulario = document.querySelector("#titulo-formulario");
const formProduto = document.querySelector("#form-produto");
const inputNome = document.querySelector("#nome");
const selectCategoria = document.querySelector("#categoria");
const inputPreco = document.querySelector("#preco");
const inputQuantidade = document.querySelector("#quantidade");
const btnSalvar = document.querySelector("#btn-salvar");
const btnCancelar = document.querySelector("#btn-cancelar");

// Listagem e filtros
const inputBusca = document.querySelector("#filtro-busca");
const selectFiltroCategoria = document.querySelector("#filtro-categoria");
const tbodyLista = document.querySelector("#lista-produtos");
const elMensagemVazia = document.querySelector("#mensagem-vazia");

// ==========================================================================
// 2. Formatadores e Regras de Negócio Auxiliares
// ==========================================================================
const formatadorBRL = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const formatadorUSD = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function obterStatusEstoque(quantidade) {
  if (quantidade === 0) {
    return { texto: "Esgotado", classe: "badge-esgotado" };
  }
  if (quantidade < 5) {
    return { texto: "Estoque Baixo", classe: "badge-baixo" };
  }
  return { texto: "Normal", classe: "badge-normal" };
}

// ==========================================================================
// 3. Persistência no LocalStorage
// ==========================================================================
function salvarNoStorage() {
  localStorage.setItem(CHAVE_STORAGE, JSON.stringify(produtos));
}

function carregarDoStorage() {
  const dadosSalvos = localStorage.getItem(CHAVE_STORAGE);
  if (!dadosSalvos) return [];

  try {
    const parsed = JSON.parse(dadosSalvos);
    return Array.isArray(parsed) ? parsed : [];
  } catch (erro) {
    console.error("Erro ao ler dados do localStorage:", erro);
    return [];
  }
}

// ==========================================================================
// 4. Consumo de API Pública (Bônus via fetch)
// ==========================================================================
async function buscarCotacaoDolar() {
  try {
    const resposta = await fetch(URL_COTACAO_USD);
    if (!resposta.ok) {
      throw new Error(`Status HTTP ${resposta.status}`);
    }

    const dados = await resposta.json();
    const valorBid = Number(dados?.USDBRL?.bid);

    if (!Number.isNaN(valorBid) && valorBid > 0) {
      cotacaoDolar = valorBid;
      atualizarResumo();
    }
  } catch (erro) {
    console.warn("Não foi possível obter a cotação do dólar:", erro);
    elResumoValorUsd.textContent = "Indisponível";
  }
}

// ==========================================================================
// 5. Operações do CRUD
// ==========================================================================
function criarProduto(dadosProduto) {
  const novoProduto = {
    id: Date.now(),
    ...dadosProduto,
  };

  produtos.push(novoProduto);
}

function atualizarProduto(id, dadosAtualizados) {
  produtos = produtos.map((produto) =>
    produto.id === id ? { ...produto, ...dadosAtualizados } : produto
  );
}

function excluirProduto(id) {
  const produtoAlvo = produtos.find((item) => item.id === id);
  if (!produtoAlvo) return;

  const confirmou = window.confirm(
    `Deseja excluir o produto "${produtoAlvo.nome}" do estoque?`
  );
  if (!confirmou) return;

  produtos = produtos.filter((produto) => produto.id !== id);

  if (idEmEdicao === id) {
    cancelarEdicao();
  }

  salvarNoStorage();
  renderizar();
}

function iniciarEdicao(id) {
  const produto = produtos.find((item) => item.id === id);
  if (!produto) return;

  idEmEdicao = produto.id;

  inputNome.value = produto.nome;
  selectCategoria.value = produto.categoria;
  inputPreco.value = produto.preco;
  inputQuantidade.value = produto.quantidade;

  tituloFormulario.textContent = "Editando Produto";
  btnSalvar.textContent = "Salvar Alterações";
  btnCancelar.classList.remove("hidden");
  painelFormulario.classList.add("modo-edicao");

  painelFormulario.scrollIntoView({ behavior: "smooth", block: "start" });
  inputNome.focus();
}

function cancelarEdicao() {
  idEmEdicao = null;
  formProduto.reset();

  tituloFormulario.textContent = "Cadastrar Novo Produto";
  btnSalvar.textContent = "Adicionar Produto";
  btnCancelar.classList.add("hidden");
  painelFormulario.classList.remove("modo-edicao");
}

// ==========================================================================
// 6. Filtros, Resumo (.reduce) e Renderização no DOM (Read)
// ==========================================================================
function obterProdutosFiltrados() {
  const termoBusca = inputBusca.value.trim().toLowerCase();
  const categoriaSelecionada = selectFiltroCategoria.value;

  return produtos.filter((produto) => {
    const correspondeNome = produto.nome.toLowerCase().includes(termoBusca);
    const correspondeCategoria =
      categoriaSelecionada === "" || produto.categoria === categoriaSelecionada;

    return correspondeNome && correspondeCategoria;
  });
}

function atualizarResumo() {
  const totalProdutos = produtos.length;

  const totalUnidades = produtos.reduce(
    (acumulador, item) => acumulador + item.quantidade,
    0
  );

  const valorTotalBRL = produtos.reduce(
    (acumulador, item) => acumulador + item.preco * item.quantidade,
    0
  );

  elResumoProdutos.textContent = String(totalProdutos);
  elResumoUnidades.textContent = String(totalUnidades);
  elResumoValorBrl.textContent = formatadorBRL.format(valorTotalBRL);

  if (cotacaoDolar) {
    const valorTotalUSD = valorTotalBRL / cotacaoDolar;
    elResumoValorUsd.textContent = formatadorUSD.format(valorTotalUSD);
  }
}

function criarCelulaTexto(conteudo) {
  const td = document.createElement("td");
  td.textContent = conteudo;
  return td;
}

function criarLinhaProduto(produto) {
  const tr = document.createElement("tr");
  const subtotal = produto.preco * produto.quantidade;
  const status = obterStatusEstoque(produto.quantidade);

  tr.appendChild(criarCelulaTexto(produto.nome));
  tr.appendChild(criarCelulaTexto(produto.categoria));
  tr.appendChild(criarCelulaTexto(formatadorBRL.format(produto.preco)));
  tr.appendChild(criarCelulaTexto(String(produto.quantidade)));
  tr.appendChild(criarCelulaTexto(formatadorBRL.format(subtotal)));

  // Célula do badge de status
  const tdStatus = document.createElement("td");
  const badge = document.createElement("span");
  badge.classList.add("badge", status.classe);
  badge.textContent = status.texto;
  tdStatus.appendChild(badge);
  tr.appendChild(tdStatus);

  // Célula de ações (Editar / Excluir)
  const tdAcoes = document.createElement("td");
  const grupoAcoes = document.createElement("div");
  grupoAcoes.classList.add("acoes-tabela");

  const btnEditar = document.createElement("button");
  btnEditar.type = "button";
  btnEditar.classList.add("btn", "btn-acao", "btn-editar");
  btnEditar.textContent = "Editar";
  btnEditar.addEventListener("click", () => iniciarEdicao(produto.id));

  const btnExcluir = document.createElement("button");
  btnExcluir.type = "button";
  btnExcluir.classList.add("btn", "btn-acao", "btn-excluir");
  btnExcluir.textContent = "Excluir";
  btnExcluir.addEventListener("click", () => excluirProduto(produto.id));

  grupoAcoes.appendChild(btnEditar);
  grupoAcoes.appendChild(btnExcluir);
  tdAcoes.appendChild(grupoAcoes);
  tr.appendChild(tdAcoes);

  return tr;
}

function renderizar() {
  const listaFiltrada = obterProdutosFiltrados();

  tbodyLista.innerHTML = "";

  listaFiltrada.forEach((produto) => {
    const linha = criarLinhaProduto(produto);
    tbodyLista.appendChild(linha);
  });

  // Controle da mensagem de estado vazio
  if (produtos.length === 0) {
    elMensagemVazia.textContent =
      "Nenhum produto cadastrado. Utilize o formulário acima para começar.";
    elMensagemVazia.classList.remove("hidden");
  } else if (listaFiltrada.length === 0) {
    elMensagemVazia.textContent =
      "Nenhum produto encontrado para os filtros aplicados.";
    elMensagemVazia.classList.remove("hidden");
  } else {
    elMensagemVazia.classList.add("hidden");
  }

  atualizarResumo();
}

// ==========================================================================
// 7. Eventos e Inicialização
// ==========================================================================
formProduto.addEventListener("submit", (event) => {
  event.preventDefault();

  const dadosFormulario = {
    nome: inputNome.value.trim(),
    categoria: selectCategoria.value,
    preco: Number(inputPreco.value),
    quantidade: Number.parseInt(inputQuantidade.value, 10),
  };

  if (!dadosFormulario.nome || Number.isNaN(dadosFormulario.preco)) {
    return;
  }

  if (idEmEdicao === null) {
    criarProduto(dadosFormulario);
  } else {
    atualizarProduto(idEmEdicao, dadosFormulario);
  }

  salvarNoStorage();
  cancelarEdicao();
  renderizar();
});

btnCancelar.addEventListener("click", cancelarEdicao);
inputBusca.addEventListener("input", renderizar);
selectFiltroCategoria.addEventListener("change", renderizar);

function inicializar() {
  produtos = carregarDoStorage();
  renderizar();
  buscarCotacaoDolar();
}

inicializar();