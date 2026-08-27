// =========================================================
// comentarios.js — comentários/testemunhos dos clientes
// Guardados em localStorage, para que qualquer pessoa possa
// escrever o seu comentário e ele fique visível no site.
// =========================================================

const CHAVE_COMENTARIOS = "mb_comentarios";

// Comentários iniciais, usados apenas na primeira visita para
// o mural não começar totalmente vazio.
const COMENTARIOS_PADRAO = [
    {
        nome: "Mateus António",
        cidade: "Luanda",
        estrelas: 5,
        texto: "Excelente atendimento! O meu iPhone chegou super rápido aqui em Luanda. Recomendo muito a Mestrado Business!",
    },
    {
        nome: "Sofia Lombo",
        cidade: "Luanda",
        estrelas: 5,
        texto: "A Box ZAP superou as minhas expectativas. Transformou a minha TV antiga numa Smart TV super veloz.",
    },
    {
        nome: "Carlos Silva",
        cidade: "Benguela",
        estrelas: 4,
        texto: "Gostei muito da câmara de segurança Wi-Fi. Muito prática e fácil de instalar. Atendimento nota 10.",
    },
    {
        nome: "Nanvia António",
        cidade: "Lubango",
        estrelas: 5,
        texto: "Comprei o modem 4G para o meu filho e ele adorou. Sinal estável e entrega rápida. Empresa de muita confiança.",
    },
];

function obterComentarios() {
    try {
        const dados = localStorage.getItem(CHAVE_COMENTARIOS);
        if (dados) return JSON.parse(dados);
    } catch (erro) {
        console.error("Não foi possível ler os comentários guardados:", erro);
    }
    guardarComentarios(COMENTARIOS_PADRAO);
    return COMENTARIOS_PADRAO.slice();
}

function guardarComentarios(lista) {
    localStorage.setItem(CHAVE_COMENTARIOS, JSON.stringify(lista));
}

function adicionarComentario(comentario) {
    const lista = obterComentarios();
    lista.unshift(comentario);
    guardarComentarios(lista);
    return lista;
}

function escaparHtml(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML;
}

function renderizarComentarios() {
    const grade = document.getElementById("grade-comentarios");
    if (!grade) return;

    const lista = obterComentarios();

    if (lista.length === 0) {
        grade.innerHTML = '<p class="aviso-sem-comentarios">Ainda não há comentários. Seja o primeiro a partilhar a sua opinião!</p>';
        return;
    }

    grade.innerHTML = lista
        .map((comentario) => {
            const estrelas = "★".repeat(comentario.estrelas) + "☆".repeat(5 - comentario.estrelas);
            const inicial = (comentario.nome || "?").trim().charAt(0).toUpperCase();
            return `
        <div class="cartao-comentario">
            <div class="perfil-cliente">
                <div class="foto-perfil foto-perfil-inicial">${inicial}</div>
                <div class="info-cliente">
                    <strong class="nome-cliente">${escaparHtml(comentario.nome)}</strong>
                    <span class="cidade-cliente">${escaparHtml(comentario.cidade || "")}</span>
                </div>
            </div>
            <div class="estrelas">${estrelas}</div>
            <p class="texto-comentario">"${escaparHtml(comentario.texto)}"</p>
        </div>`;
        })
        .join("");
}

function configurarFormularioComentario() {
    const form = document.getElementById("form-comentario");
    if (!form) return;

    form.addEventListener("submit", (evento) => {
        evento.preventDefault();

        const nome = document.getElementById("nome-comentario").value.trim();
        const cidade = document.getElementById("cidade-comentario").value.trim();
        const estrelas = parseInt(document.getElementById("estrelas-comentario").value, 10);
        const texto = document.getElementById("texto-comentario-input").value.trim();

        if (!nome || !texto) return;

        adicionarComentario({ nome, cidade, estrelas: estrelas || 5, texto });
        renderizarComentarios();
        form.reset();
        document.getElementById("estrelas-comentario").value = "5";
    });
}

document.addEventListener("DOMContentLoaded", () => {
    renderizarComentarios();
    configurarFormularioComentario();
});
