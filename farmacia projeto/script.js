
const vitrine = document.getElementById("vitrine");
const pesquisa = document.getElementById("pesquisa");
const filtroCategoria = document.getElementById("filtroCategoria");
const contadorCarrinho = document.getElementById("contadorCarrinho");
const mensagem = document.getElementById("mensagem");

const modalCompra = document.getElementById("modalCompra");
const finalizarCompra = document.getElementById("finalizarCompra");
const fecharModal = document.getElementById("fecharModal");

let produtos = [];
let quantidadeCarrinho = 0;

const moeda = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL"
});

// Carregar produtos do arquivo JSON
async function carregarProdutos() {
    try {
        const resposta = await fetch("produtos.json");

        if (!resposta.ok) {
            throw new Error("Não foi possível carregar os produtos.");
        }

        produtos = await resposta.json();

        carregarCategorias();
        renderizarProdutos(produtos);

    } catch (erro) {
        mensagem.textContent =
            "⚠️ Nossa farmácia está temporariamente indisponível. Tente novamente!";
        console.error(erro);
    }
}

// Criar opções de categorias automaticamente
function carregarCategorias() {
    const categorias = [...new Set(
        produtos.map(produto => produto.categoria)
    )];

    categorias.forEach(categoria => {
        const opcao = document.createElement("option");
        opcao.value = categoria;
        opcao.textContent = categoria;
        filtroCategoria.appendChild(opcao);
    });
}

// Criar os cards dos produtos
function renderizarProdutos(lista) {
    vitrine.innerHTML = "";

    if (lista.length === 0) {
        vitrine.innerHTML = "<p>Nenhum tratamento encontrado...</p>";
        return;
    }

    lista.forEach(produto => {
        const card = document.createElement("div");

        card.classList.add("card");

        if (!produto.emEstoque) {
            card.classList.add("esgotado");
        }

        card.innerHTML = `
            <div class="imagem-produto">
                <img src="${produto.imagem}" alt="${produto.nome}"
                     onerror="this.style.display='none'">

                ${produto.emEstoque
                    ? ""
                    : '<span class="etiqueta">ESGOTADO</span>'}
            </div>

            <div class="informacoes">
                <span class="categoria">${produto.categoria}</span>

                <h3>${produto.nome}</h3>

                <p class="preco">${moeda.format(produto.preco)}</p>

                <button
                    class="botao-comprar"
                    ${!produto.emEstoque ? "disabled" : ""}
                >
                    ${produto.emEstoque
                        ? "Adicionar ao carrinho"
                        : "Indisponível"}
                </button>
            </div>
        `;

        const botao = card.querySelector(".botao-comprar");

        if (produto.emEstoque) {
            botao.addEventListener("click", () => {
                adicionarCarrinho();
            });
        }

        vitrine.appendChild(card);
    });
}

// Adicionar produto ao carrinho
function adicionarCarrinho() {
    quantidadeCarrinho++;

    contadorCarrinho.textContent = quantidadeCarrinho;

    document.body.classList.remove("susto");

    // Reinicia a animação
    void document.body.offsetWidth;

    document.body.classList.add("susto");

    setTimeout(() => {
        document.body.classList.remove("susto");
    }, 500);
}

// Filtrar por categoria e pesquisar produtos
function filtrarProdutos() {
    const categoriaSelecionada = filtroCategoria.value;
    const textoPesquisa = pesquisa.value.toLowerCase();

    const resultado = produtos.filter(produto => {
        const categoriaCorreta =
            categoriaSelecionada === "Todos" ||
            produto.categoria === categoriaSelecionada;

        const nomeCorreto =
            produto.nome.toLowerCase().includes(textoPesquisa);

        return categoriaCorreta && nomeCorreto;
    });

    renderizarProdutos(resultado);
}

// Eventos dos filtros
filtroCategoria.addEventListener("change", filtrarProdutos);
pesquisa.addEventListener("input", filtrarProdutos);

// Finalizar compra
finalizarCompra.addEventListener("click", () => {
    if (quantidadeCarrinho === 0) {
        alert("Seu carrinho está vazio! Escolha um tratamento primeiro.");
        return;
    }

    modalCompra.classList.add("ativo");
});

// Fechar a mensagem do palhaço
fecharModal.addEventListener("click", () => {
    modalCompra.classList.remove("ativo");
    quantidadeCarrinho = 0;
    contadorCarrinho.textContent = "0";
});

// Iniciar a loja
carregarProdutos();
