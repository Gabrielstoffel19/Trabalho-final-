let estoque = JSON.parse(localStorage.getItem('estoque')) || [];
let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];

const TipoBebida = Object.freeze({
  CERVEJA: 'Cerveja',
  DESTILADO: 'Destilado',
  VINHO: 'Vinho',
  CACHACA_LAZARO: 'Cachaça Lázaro',
});

const ImagemBebida = Object.freeze({
  'Cerveja': 'cerveja.png',
  'Destilado': 'destilado.png',
  'Vinho': 'vinho.png',
  'Cachaça Lázaro': 'cachaca_lazaro.png',
});

/* ==========================
   RENDERIZA ESTOQUE
========================== */

if (document.getElementById('tabelaEstoque')) {
  estoque.forEach(bebida => renderizar(bebida));
}

/* ==========================
   RENDERIZA PRODUTOS
========================== */

if (document.getElementById('containerProdutos')) {
  estoque.forEach(bebida => {
    const div = document.createElement('div');
    div.classList.add('produto');

    div.innerHTML = `
      <div class="infosProduto">
        <div class="imgProduto">
          <img src="${ImagemBebida[bebida.tipo]}" alt="${bebida.tipo}" />
        </div>
        <div class="detalhesProduto">
          <span><strong>${bebida.nome}</strong></span>
          <span>R$ ${bebida.valor}</span>
          <input type="number" min="1" value="1" id="qtd_${bebida.nome}" />
        </div>
      </div>
      <div class="acaoProduto">
        <button onclick="adicionarCarrinho('${bebida.nome}', '${bebida.valor}')">Adicionar ao carrinho</button>
      </div>
    `;

    document.getElementById('containerProdutos').appendChild(div);
  });
}

/* ==========================
   FUNÇÕES DO ESTOQUE
========================== */

function adicionarItemEstoque() {
  const bebida = {
    nome: document.getElementById('nomeProduto').value,
    valor: document.getElementById('valorProduto').value,
    quantidade: document.getElementById('qtdProduto').value,
    tipo: document.getElementById('tipoProduto').value
  };

  if (!validarItensPreenchidos(bebida) || !validarItemExistenteEstoque(bebida)) {
    return;
  }

  estoque.push(bebida);
  localStorage.setItem('estoque', JSON.stringify(estoque));

  renderizar(bebida);

  document.getElementById('formBebida').reset();
}

function renderizar(bebida) {
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td>${bebida.nome}</td>
    <td>R$ ${bebida.valor}</td>
    <td>${bebida.quantidade}</td>
    <td>${bebida.tipo}</td>
  `;
  document.getElementById('tabelaEstoque').appendChild(tr);
}

function resetarEstoque() {
  estoque = [];
  localStorage.removeItem('estoque');
  document.getElementById('tabelaEstoque').innerHTML = '';
}

function validarItensPreenchidos(bebida) {
  if (!bebida.nome || !bebida.valor || !bebida.quantidade || !bebida.tipo) {
    alert('Por favor, preencha todos os campos.');
    return false;
  }
  return true;
}

function validarItemExistenteEstoque(bebida) {
  const itemExistente = getBebidaPorNome(bebida.nome);
  if (itemExistente) {
    alert('Este produto já existe no estoque.');
    return false;
  }
  return true;
}

function getBebidaPorNome(nome) {
  return estoque.find(bebida => bebida.nome === nome);
}

/* ==========================
   FUNÇÕES DO CARRINHO
========================== */

function adicionarCarrinho(nome, valor) {
  const quantidade = document.getElementById(`qtd_${nome}`).value;
  const item = { nome, valor, quantidade };

  let quantidadeParaCarrinho = parseInt(quantidade);
  let quantidadeEmEstoque = parseInt(getBebidaPorNome(nome).quantidade);

  if (quantidadeParaCarrinho > quantidadeEmEstoque) {
    alert('Quantidade solicitada excede o estoque disponível.');
    return;
  }

  carrinho.push(item);
  localStorage.setItem('carrinho', JSON.stringify(carrinho));
  renderizarCarrinho();
}

function renderizarCarrinho() {
  if (!document.getElementById('listaCarrinho')) return;

  const sidebar = document.getElementById("carrinhoSidebar");

  document.getElementById('listaCarrinho').innerHTML = '';
  let totalPedido = 0;

  if (carrinho.length === 0) {
    if (sidebar) sidebar.classList.remove("aberto");
    document.getElementById('totalPedido').innerHTML = "";
    return;
  } else {
    if (sidebar) sidebar.classList.add("aberto");
  }

  carrinho.forEach(item => {
    const li = document.createElement('li');
    li.innerHTML = `${item.nome} - R$ ${item.valor} - Qtd: ${item.quantidade}`;
    totalPedido += parseFloat(item.valor) * parseInt(item.quantidade);
    document.getElementById('listaCarrinho').appendChild(li);
  });

  document.getElementById('totalPedido').innerHTML = `Total: R$ ${totalPedido.toFixed(2)}`;
}

function finalizarPedido() {
  if (carrinho.length === 0) {
    alert('O carrinho está vazio. Adicione produtos antes de finalizar o pedido.');
    return;
  }

  carrinho.forEach(item => {
    const bebida = getBebidaPorNome(item.nome);
    if (bebida) {
      bebida.quantidade -= parseInt(item.quantidade);
      if (bebida.quantidade <= 0) {
        estoque = estoque.filter(b => b.nome !== bebida.nome);
      }
    }
  });

  localStorage.setItem('estoque', JSON.stringify(estoque));

  carrinho.length = 0;
  localStorage.removeItem('carrinho');

  renderizarCarrinho();

  alert('Pedido finalizado com sucesso!');
}

function resetarCarrinho() {
  carrinho = [];
  localStorage.removeItem('carrinho');
  renderizarCarrinho();
}

/* ==========================
   SIDEBAR DO CARRINHO
========================== */

function abrirCarrinho() {
  const sidebar = document.getElementById("carrinhoSidebar");
  if (sidebar) sidebar.classList.add("aberto");
}

function fecharCarrinho() {
  const sidebar = document.getElementById("carrinhoSidebar");
  if (sidebar) sidebar.classList.remove("aberto");
}

/* ==========================
   VERIFICAÇÃO DE IDADE (PRODUTOS)
========================== */

function verificarIdade() {
  const modal = document.getElementById("fundoModal");
  if (!modal) return;

  modal.style.display = "flex";
}

function permitirAcesso() {
  document.getElementById("fundoModal").style.display = "none";
}

function negarAcesso() {
  window.location.href = "index.html";
}

/* ==========================
   SENHA PARA ACESSAR ESTOQUE
========================== */

function pedirSenhaEstoque() {
  const modal = document.getElementById("modalSenha");
  const conteudo = document.getElementById("conteudoEstoque");

  if (!modal || !conteudo) return;

  conteudo.style.display = "none";
  modal.style.display = "flex";
}

function verificarSenhaEstoque() {
  const senhaDigitada = document.getElementById("senhaEstoque").value;

  if (senhaDigitada === "SENHA") {
    document.getElementById("modalSenha").style.display = "none";
    document.getElementById("conteudoEstoque").style.display = "block";
  } else {
    alert("Senha incorreta!");
    window.location.href = "index.html";
  }
}

/* ==========================
   POPULA SELECT DO ESTOQUE
========================== */

const select = document.getElementById('tipoProduto');

if (select) {
  Object.values(TipoBebida).forEach(tipo => {
    const option = document.createElement('option');
    option.value = tipo;
    option.textContent = tipo;
    select.appendChild(option);
  });
}

/* ==========================
   EVENTOS AO CARREGAR PÁGINA
========================== */

window.addEventListener("load", function () {
  renderizarCarrinho();

  // se estiver na página produtos, pede idade
  if (document.getElementById("fundoModal")) {
    verificarIdade();
  }

  // se estiver na página estoque, pede senha
  if (document.getElementById("modalSenha")) {
    pedirSenhaEstoque();
  }
});