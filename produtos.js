// =========================================================
// produtos.js — catálogo de produtos da Mestrado Business
// Os produtos são guardados no localStorage, para que o
// Administrador consiga adicionar/eliminar produtos a partir
// do painel admin.html e as alterações fiquem guardadas no
// navegador (persistentes entre visitas).
// =========================================================

const CHAVE_PRODUTOS = "mb_produtos";

// Catálogo inicial (usado apenas na primeira visita, para semear o localStorage)
const CATALOGO_PADRAO = [
    { id: "modem-4g", nome: "Modem USB 4G Wi-Fi", preco: 25000, imagem: "../IMG/modem.webp", categoria: "Telecomunicações e Dispositivos" },
    { id: "iphone", nome: "iPhone (Recondicionado)", preco: 280000, imagem: "../IMG/iphone.webp", categoria: "Telecomunicações e Dispositivos" },
    { id: "lnb-duplo", nome: "LNB Universal Duplo", preco: 15000, imagem: "../IMG/lnb.webp", categoria: "Telecomunicações e Dispositivos" },
    { id: "box-zap", nome: "BOX ZAP", preco: 45000, imagem: "../IMG/boxzap.webp", categoria: "Equipamentos de Satélite e TV" },
    { id: "box-dstv", nome: "Box DStv", preco: 55000, imagem: "../IMG/boxdstv.webp", categoria: "Equipamentos de Satélite e TV" },
    { id: "antena-completa", nome: "Antena Completa", preco: 35000, imagem: "../IMG/antena.webp", categoria: "Equipamentos de Satélite e TV" },
    { id: "camera-seguranca", nome: "Câmara de Segurança Wi-Fi", preco: 32000, imagem: "../IMG/camera_de_seguranca.webp", categoria: "Equipamentos de Satélite e TV" },
    { id: "localizador", nome: "Localizador de Satélite", preco: 40000, imagem: "../IMG/localizador.webp", categoria: "Equipamentos de Satélite e TV" },
];

/* ---------- Leitura / escrita (localStorage) ---------- */
function obterProdutos() {
    try {
        const dados = localStorage.getItem(CHAVE_PRODUTOS);
        if (dados) return JSON.parse(dados);
    } catch (erro) {
        console.error("Não foi possível ler os produtos guardados:", erro);
    }
    // Primeira visita (ou dados corrompidos): semear com o catálogo padrão
    guardarProdutos(CATALOGO_PADRAO);
    return CATALOGO_PADRAO.slice();
}

function guardarProdutos(lista) {
    localStorage.setItem(CHAVE_PRODUTOS, JSON.stringify(lista));
}

/* ---------- Operações usadas pelo Painel Admin ---------- */
function adicionarProduto(produto) {
    const lista = obterProdutos();
    lista.push(produto);
    guardarProdutos(lista);
    return lista;
}

function eliminarProduto(id) {
    const lista = obterProdutos().filter((p) => p.id !== id);
    guardarProdutos(lista);
    return lista;
}

function gerarIdProduto(nome) {
    const base = nome
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    return (base || "produto") + "-" + Date.now();
}
/* ---------- Adicionar produto com imagem do computador ---------- */
const formAdmin = document.getElementById("form-adicionar-produto"); // Substitui pelo ID real do teu form

if (formAdmin) {
    formAdmin.addEventListener("submit", function (evento) {
        evento.preventDefault();

        const nome = document.getElementById("nome-produto").value;
        const preco = document.getElementById("preco-produto").value;
        const inputImagem = document.getElementById("imagem-produto"); // O teu input type="file"
        const ficheiro = inputImagem.files[0];

        if (!ficheiro) {
            alert("Por favor, seleciona uma imagem.");
            return;
        }

        const leitor = new FileReader();
        leitor.onload = function (e) {
            const novoProduto = {
                id: gerarIdProduto(nome),
                nome: nome,
                preco: preco,
                imagem: e.target.result // Insere a imagem do PC/telemóvel aqui
            };

            adicionarProduto(novoProduto);
            formAdmin.reset();
            alert("Produto guardado com sucesso!");
        };

        leitor.readAsDataURL(ficheiro);
    });
}

/* ---------- Agrupar por categoria (usado na vitrine da loja) ---------- */
function agruparProdutosPorCategoria(lista) {
    const mapa = {};
    lista.forEach((produto) => {
        const categoria = produto.categoria || "Outros Produtos";
        if (!mapa[categoria]) mapa[categoria] = [];
        mapa[categoria].push(produto);
    });
    return Object.keys(mapa).map((categoria) => ({ categoria, itens: mapa[categoria] }));
}

// Mantido por compatibilidade: lista agrupada por categoria, calculada a partir do localStorage.
function obterCatalogoAgrupado() {
    return agruparProdutosPorCategoria(obterProdutos());
}
