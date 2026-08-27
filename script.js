// =========================================================
// script.js — comportamento geral do site Mestrado Business
// (menu mobile, modo escuro, pesquisa, produtos, newsletter,
//  whatsapp flutuante e botão de voltar ao topo)
// =========================================================

/* ---------- MENU MOBILE ---------- */
function toggleMenu() {
    const menu = document.querySelector(".menu-container");
    if (menu) menu.classList.toggle("aberto");
}

/* ---------- MODO ESCURO ---------- */
function alternarModo() {
    document.body.classList.toggle("dark-mode");
    localStorage.setItem("mb_tema", document.body.classList.contains("dark-mode") ? "escuro" : "claro");
    atualizarIconeTema();
}

function atualizarIconeTema() {
    const btn = document.getElementById("btn-modo-escuro");
    if (!btn) return;
    btn.textContent = document.body.classList.contains("dark-mode") ? "☀️" : "🌙";
}

function aplicarTemaGuardado() {
    if (localStorage.getItem("mb_tema") === "escuro") {
        document.body.classList.add("dark-mode");
    }
}

/* ---------- PESQUISA DE PRODUTOS ---------- */
function pesquisarProdutos(termo) {
    const cartoes = document.querySelectorAll(".produto-item");
    const avisoNenhum = document.getElementById("aviso-pesquisa");
    const termoNormalizado = termo.trim().toLowerCase();
    let algumVisivel = false;

    cartoes.forEach((cartao) => {
        const nome = (cartao.dataset.nome || "").toLowerCase();
        const corresponde = termoNormalizado === "" || nome.includes(termoNormalizado);
        cartao.classList.toggle("escondido", !corresponde);
        if (corresponde) algumVisivel = true;
    });
    const categorias = document.querySelectorAll(".categoria-produtos");
    categorias.forEach((categoria) => {
        const algumNaCategoriaVisivel = Array.from(categoria.querySelectorAll(".produto-item"))
            .some((cartao) => !cartao.classList.contains("escondido"));
        categoria.classList.toggle("escondido", !algumNaCategoriaVisivel && termoNormalizado !== "");
    });
    if (avisoNenhum) {
        avisoNenhum.classList.toggle("visivel", !algumVisivel && termoNormalizado !== "");
    }
}

function configurarPesquisa() {
    const form = document.getElementById("form-pesquisa");
    const input = document.getElementById("pesquisa");
    if (!input) return;

    // Se estivermos na página inicial (onde os produtos existem), filtra em tempo real.
    const temProdutosNaPagina = document.querySelectorAll(".produto-item").length > 0;

    if (temProdutosNaPagina) {
        if (form) {
            form.addEventListener("submit", (evento) => {
                evento.preventDefault();
                pesquisarProdutos(input.value);
                document.getElementById("produtos-vitrine")?.scrollIntoView({ behavior: "smooth" });
            });
        }
        input.addEventListener("input", () => pesquisarProdutos(input.value));

        // Se veio de outra página com ?pesquisa=termo, aplica logo o filtro.
        const parametros = new URLSearchParams(window.location.search);
        const termoUrl = parametros.get("pesquisa");
        if (termoUrl) {
            input.value = termoUrl;
            pesquisarProdutos(termoUrl);
        }
    } else if (form) {
        // Nas restantes páginas, a pesquisa redireciona para a loja com o termo.
        form.addEventListener("submit", (evento) => {
            evento.preventDefault();
            const termo = encodeURIComponent(input.value.trim());
            window.location.href = `index.html?pesquisa=${termo}#produtos-vitrine`;
        });
    }
}

/* ---------- RENDERIZAÇÃO DOS PRODUTOS (página inicial) ---------- */
function renderizarProdutos() {
    const container = document.getElementById("produtos-container");
    if (!container || typeof obterCatalogoAgrupado === "undefined") return;

    const catalogo = obterCatalogoAgrupado();

    if (catalogo.length === 0) {
        container.innerHTML = '<p class="aviso-pesquisa visivel">Ainda não existem produtos disponíveis.</p>';
        return;
    }

    container.innerHTML = catalogo.map(
        (categoria) => `
        <section class="categoria-produtos">
            <h3 class="titulo-categoria">${categoria.categoria}</h3>
            <div class="grade-produtos">
                ${categoria.itens
                    .map(
                        (produto) => `
                    <div class="produto-item" data-nome="${produto.nome}">
                        <div class="produto-imagem">
                            <img src="${produto.imagem}" alt="${produto.nome}" loading="lazy">
                        </div>
                        <h3>${produto.nome}</h3>
                        <p class="preco">${formatarPreco(produto.preco)}</p>
                        <button type="button" class="btn-comprar" data-id="${produto.id}">Comprar</button>
                    </div>`
                    )
                    .join("")}
            </div>
        </section>`
    ).join("");

    // Delegação de eventos: um único listener trata todos os botões "Comprar".
    container.addEventListener("click", (evento) => {
        const botao = evento.target.closest(".btn-comprar");
        if (!botao) return;

        const produto = obterProdutos().find((p) => p.id === botao.dataset.id);
        if (produto) adicionarAoCarrinho(produto);
    });
}

/* ---------- NEWSLETTER ---------- */
function configurarNewsletter() {
    const form = document.getElementById("formularioNewsletter");
    if (!form) return;

    form.addEventListener("submit", (evento) => {
        evento.preventDefault();
        const bloco = document.getElementById("bloco-newsletter");
        const sucesso = document.getElementById("mensagem-sucesso-news");
        if (bloco) bloco.style.display = "none";
        if (sucesso) sucesso.style.display = "block";
    });
}

/* ---------- WHATSAPP FLUTUANTE ---------- */
function alternarJanelaWhatsapp() {
    const janela = document.getElementById("janela-whatsapp");
    if (janela) janela.classList.toggle("aberta");
}

function enviarDuvidaDireta() {
    const campo = document.getElementById("texto-duvida-direta");
    const mensagem = campo ? campo.value.trim() : "";

    if (mensagem === "") {
        alert("Por favor, escreva a sua pergunta antes de enviar.");
        return;
    }

    const numeroEmpresa = "244953612530";
    const link = `https://api.whatsapp.com/send?phone=${numeroEmpresa}&text=${encodeURIComponent(mensagem)}`;
    window.open(link, "_blank");
    campo.value = "";
    document.getElementById("janela-whatsapp")?.classList.remove("aberta");
}

/* ---------- BOTÃO VOLTAR AO TOPO ---------- */
function configurarBotaoTopo() {
    const btn = document.getElementById("btnTopo");
    if (!btn) return;

    btn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    window.addEventListener("scroll", () => {
        btn.classList.toggle("visivel", window.scrollY > 400);
    });
}

/* ---------- ARRANQUE ---------- */
aplicarTemaGuardado();

document.addEventListener("DOMContentLoaded", () => {
    atualizarIconeTema();
    renderizarProdutos();
    configurarPesquisa();
    configurarNewsletter();
    configurarBotaoTopo();
});
