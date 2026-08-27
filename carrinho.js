// =========================================================
// carrinho.js — carrinho de compras (persistido em localStorage)
// Incluir este ficheiro em TODAS as páginas do site.
// =========================================================

const CHAVE_CARRINHO = "mb_carrinho";

/* ---------- Leitura / escrita ---------- */
function obterCarrinho() {
    try {
        const dados = localStorage.getItem(CHAVE_CARRINHO);
        return dados ? JSON.parse(dados) : [];
    } catch (erro) {
        console.error("Não foi possível ler o carrinho:", erro);
        return [];
    }
}

function guardarCarrinho(carrinho) {
    localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(carrinho));
    atualizarBadgeCarrinho();
    renderizarCarrinho();
}

/* ---------- Operações ---------- */
function adicionarAoCarrinho(produto) {
    const carrinho = obterCarrinho();
    const existente = carrinho.find((item) => item.id === produto.id);

    if (existente) {
        existente.quantidade += 1;
    } else {
        carrinho.push({ ...produto, quantidade: 1 });
    }

    guardarCarrinho(carrinho);
    mostrarConfirmacaoAdicionado(produto.nome);
    abrirCarrinho();
}

function alterarQuantidade(id, delta) {
    const carrinho = obterCarrinho();
    const item = carrinho.find((i) => i.id === id);
    if (!item) return;

    item.quantidade += delta;

    if (item.quantidade <= 0) {
        removerDoCarrinho(id);
        return;
    }

    guardarCarrinho(carrinho);
}

function removerDoCarrinho(id) {
    const carrinho = obterCarrinho().filter((item) => item.id !== id);
    guardarCarrinho(carrinho);
}

function limparCarrinho() {
    localStorage.removeItem(CHAVE_CARRINHO);
    atualizarBadgeCarrinho();
    renderizarCarrinho();
}

function calcularTotalQuantidade() {
    return obterCarrinho().reduce((total, item) => total + item.quantidade, 0);
}

function calcularTotalPreco() {
    return obterCarrinho().reduce((total, item) => total + item.quantidade * item.preco, 0);
}

function formatarPreco(valor) {
    return valor.toLocaleString("de-DE") + " Kz";
}

/* ---------- Interface (drawer lateral) ---------- */
function abrirCarrinho() {
    const drawer = document.getElementById("carrinho-lateral");
    const overlay = document.getElementById("overlay-carrinho");
    if (!drawer || !overlay) return;
    drawer.classList.add("aberto");
    overlay.classList.add("aberto");
}

function fecharCarrinho() {
    const drawer = document.getElementById("carrinho-lateral");
    const overlay = document.getElementById("overlay-carrinho");
    if (!drawer || !overlay) return;
    drawer.classList.remove("aberto");
    overlay.classList.remove("aberto");
}

function atualizarBadgeCarrinho() {
    const badge = document.getElementById("badge-carrinho");
    if (!badge) return;
    const total = calcularTotalQuantidade();
    badge.textContent = total;
    badge.classList.toggle("vazio", total === 0);
}

function renderizarCarrinho() {
    const lista = document.getElementById("lista-carrinho");
    const totalValor = document.getElementById("carrinho-total-valor");
    const btnFinalizar = document.getElementById("btn-finalizar-carrinho");
    if (!lista) return;

    const carrinho = obterCarrinho();

    if (carrinho.length === 0) {
        lista.innerHTML = '<p class="carrinho-vazio">O seu carrinho está vazio.<br>Adicione produtos para continuar.</p>';
        if (totalValor) totalValor.textContent = formatarPreco(0);
        if (btnFinalizar) btnFinalizar.classList.add("desativado");
        return;
    }

    if (btnFinalizar) btnFinalizar.classList.remove("desativado");

    lista.innerHTML = carrinho
        .map(
            (item) => `
        <div class="item-carrinho">
            <img src="${item.imagem}" alt="${item.nome}">
            <div class="item-carrinho-info">
                <span class="nome-item">${item.nome}</span>
                <span class="preco-item">${formatarPreco(item.preco)} / unidade</span>
                <div class="controlo-quantidade">
                    <button type="button" onclick="alterarQuantidade('${item.id}', -1)" aria-label="Diminuir quantidade">−</button>
                    <span>${item.quantidade}</span>
                    <button type="button" onclick="alterarQuantidade('${item.id}', 1)" aria-label="Aumentar quantidade">+</button>
                </div>
                <button type="button" class="btn-remover-item" onclick="removerDoCarrinho('${item.id}')">Remover</button>
            </div>
        </div>`
        )
        .join("");

    if (totalValor) totalValor.textContent = formatarPreco(calcularTotalPreco());
}

function mostrarConfirmacaoAdicionado(nomeProduto) {
    let aviso = document.getElementById("aviso-adicionado");
    if (!aviso) {
        aviso = document.createElement("div");
        aviso.id = "aviso-adicionado";
        aviso.style.cssText = "position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#28a745;color:#fff;padding:12px 22px;border-radius:8px;font-weight:bold;font-size:14px;z-index:99999;box-shadow:0 6px 18px rgba(0,0,0,.3);transition:opacity .3s;";
        document.body.appendChild(aviso);
    }
    aviso.textContent = `✓ ${nomeProduto} adicionado ao carrinho`;
    aviso.style.opacity = "1";
    clearTimeout(aviso._timeout);
    aviso._timeout = setTimeout(() => {
        aviso.style.opacity = "0";
    }, 2200);
}

/* ---------- Arranque ---------- */
document.addEventListener("DOMContentLoaded", () => {
    atualizarBadgeCarrinho();
    renderizarCarrinho();

    const overlay = document.getElementById("overlay-carrinho");
    if (overlay) overlay.addEventListener("click", fecharCarrinho);
});
