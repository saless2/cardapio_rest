// ==========================================
// 1. BANCO DE DADOS DO CARDÁPIO (JSON Dinâmico)
// ==========================================
const bancoDeDados = {
    "pratos-prontos": [
        { id: "p1", nome: "Omelete Completo", desc: "Acompanha arroz, feijão e salada fresca.", preco: 22.00 },
        { id: "p2", nome: "Peito de Frango", desc: "Acompanha arroz, feijão e fritas.", preco: 25.00 },
        { id: "p3", nome: "Parmegiana de Carne", desc: "Molho rústico, queijo. Com arroz e fritas.", preco: 36.00 }
    ],
    "salgados": [
        { id: "s1", nome: "Coxinha de Frango", desc: "Massa tradicional com recheio temperado.", preco: 7.00 },
        { id: "s2", nome: "Croissant", preco: 9.00, opcoes: ["Queijo", "Presunto e Queijo"] },
        { id: "s3", nome: "Pastel", preco: 8.00, opcoes: ["Queijo", "Carne", "Frango c/ Catupiry", "Pizza"] }
    ],
    "bebidas": [
        { id: "b1", nome: "Refrigerante Lata", preco: 6.00, opcoes: ["Coca-Cola", "Guaraná", "Sprite"] },
        { id: "b2", nome: "Refrigerante 2L", preco: 14.00, opcoes: ["Coca-Cola", "Guaraná Antarctica"] },
        { id: "b3", nome: "Café Expresso", desc: "Grãos moídos na hora.", preco: 5.00 }
    ]
};

const cardapioDaSemana = {
    0: { nome: "Macarronada", desc: "Com frango assado.", preco: 35.00 },
    1: { nome: "Virado à Paulista", desc: "Arroz, tutu, bisteca...", preco: 28.00 },
    2: { nome: "Bife a Rolê", desc: "Com purê de batatas.", preco: 30.00 },
    3: { nome: "Feijoada Light", desc: "Acompanha arroz, farofa e couve.", preco: 32.00 },
    4: { nome: "Prato Feito: Frango", desc: "Arroz, feijão e salada.", preco: 25.00 },
    5: { nome: "Filé de Peixe", desc: "Com arroz, pirão e salada.", preco: 29.00 },
    6: { nome: "Feijoada Completa", desc: "A tradicional.", preco: 38.00 }
};

let carrinho = [];
let total = 0;
let tempoEstimado = "15 a 20 minutos"; // Padrão

// ==========================================
// 2. INICIALIZAÇÃO E REGRAS DE HORÁRIO
// ==========================================
window.onload = function() {
    renderizarPratoDoDia();
    renderizarCatalogo(); // Desenha a tela a partir do JSON
    verificarRegrasDeHorario(); // Trava horário e define tempo de entrega
};

function verificarRegrasDeHorario() {
    const agora = new Date();
    const hora = agora.getHours();
    const min = agora.getMinutes();
    const tempoDecimal = hora + (min / 60);

    // Regra 1: Horário de Pico (Entre 12:00 e 13:30)
    if (tempoDecimal >= 12 && tempoDecimal <= 13.5) {
        tempoEstimado = "40 a 50 minutos";
        document.getElementById('aviso-pico').style.display = 'block';
    }

    // Atualiza o texto no modal
    document.getElementById('info-tempo-entrega').innerHTML = `<i class="fas fa-motorcycle"></i> Previsão de entrega: <strong>${tempoEstimado}</strong>`;

    // Regra 2: Trava de Funcionamento (Aberto das 08:00 às 18:00)
    const btnWhatsApp = document.getElementById('btn-enviar-whatsapp');
    if (hora < 8 || hora >= 18) {
        btnWhatsApp.disabled = true;
        btnWhatsApp.innerText = "Restaurante Fechado";
        btnWhatsApp.classList.add('btn-fechado');
        document.getElementById('info-tempo-entrega').innerHTML = `<i class="fas fa-store-slash"></i> Estamos fechados agora.`;
    }
}

// ==========================================
// 3. RENDERIZAÇÃO E BUSCA (A Mágica)
// ==========================================
function renderizarPratoDoDia() {
    const diaAtual = new Date().getDay();
    const prato = cardapioDaSemana[diaAtual];

    document.getElementById('conteudo-prato-dia').innerHTML = `
        <div class="item">
            <div class="info">
                <h3>${prato.nome}</h3>
                <p>${prato.desc}</p>
                <div class="preco-btn">
                    <span class="preco">R$ ${prato.preco.toFixed(2).replace('.', ',')}</span>
                    <button onclick="adicionarAoCarrinho('${prato.nome}', ${prato.preco})"><i class="fas fa-plus"></i></button>
                </div>
            </div>
        </div>
    `;
}

// Essa função varre o JSON e desenha o HTML de todas as categorias
function renderizarCatalogo(termoBusca = "") {
    for (const categoria in bancoDeDados) {
        const container = document.getElementById(`lista-${categoria}`);
        if (!container) continue;

        container.innerHTML = "";
        let html = "";

        bancoDeDados[categoria].forEach(item => {
            // Se tiver termo de busca e o nome não bater, pula o item
            if (termoBusca && !item.nome.toLowerCase().includes(termoBusca.toLowerCase())) return;

            // Monta os Chips se o item tiver "opcoes"
            let htmlOpcoes = "";
            if (item.opcoes) {
                htmlOpcoes += `<div class="opcoes-chips">`;
                item.opcoes.forEach((opcao, index) => {
                    const checked = index === 0 ? "checked" : "";
                    htmlOpcoes += `
                        <input type="radio" id="${item.id}-${index}" name="sabor-${item.id}" value="${opcao}" ${checked}>
                        <label for="${item.id}-${index}">${opcao}</label>
                    `;
                });
                htmlOpcoes += `</div>`;
            }

            html += `
            <div class="item">
                <div class="info">
                    <h3>${item.nome}</h3>
                    ${item.desc ? `<p>${item.desc}</p>` : ''}
                    ${htmlOpcoes}
                    <div class="preco-btn">
                        <span class="preco">R$ ${item.preco.toFixed(2).replace('.', ',')}</span>
                        <button onclick="prepararAdicao('${item.id}')"><i class="fas fa-plus"></i></button>
                    </div>
                </div>
            </div>`;
        });
        container.innerHTML = html;
    }
}

function filtrarCardapio() {
    const termo = document.getElementById('campo-busca').value;
    renderizarCatalogo(termo);
}

// ==========================================
// 4. LÓGICA DO CARRINHO
// ==========================================
function prepararAdicao(itemId) {
    let itemEncontrado;
    // Acha o item no banco de dados
    for (const cat in bancoDeDados) {
        const busca = bancoDeDados[cat].find(i => i.id === itemId);
        if (busca) itemEncontrado = busca;
    }

    let nomeFinal = itemEncontrado.nome;

    // Se tiver opções (Chips), pega a que estiver marcada
    if (itemEncontrado.opcoes) {
        const selecionado = document.querySelector(`input[name="sabor-${itemId}"]:checked`);
        if (selecionado) nomeFinal += ` (${selecionado.value})`;
    }

    adicionarAoCarrinho(nomeFinal, itemEncontrado.preco);
}

function adicionarAoCarrinho(nomeItem, precoItem) {
    carrinho.push({ nome: nomeItem, preco: precoItem });
    total += precoItem;
    atualizarBarraCarrinho();

    const alerta = document.getElementById('alerta-toast');
    alerta.classList.add('mostrar');
    setTimeout(() => alerta.classList.remove('mostrar'), 2000);
}

function removerDoCarrinho(index) {
    total -= carrinho[index].preco;
    carrinho.splice(index, 1);
    atualizarBarraCarrinho();
    renderizarItensModal();
    if (carrinho.length === 0) fecharModalCarrinho();
}

function atualizarBarraCarrinho() {
    const barra = document.getElementById('barra-carrinho');
    const resumo = document.getElementById('resumo-carrinho');
    if (carrinho.length > 0) {
        barra.classList.remove('oculto');
        resumo.innerText = `${carrinho.length} itens | R$ ${total.toFixed(2).replace('.', ',')}`;
    } else {
        barra.classList.add('oculto');
    }
}

function abrirModalCarrinho() {
    if (carrinho.length > 0) {
        document.getElementById('modal-carrinho').style.display = "flex";
        renderizarItensModal();
    }
}

function fecharModalCarrinho() { document.getElementById('modal-carrinho').style.display = "none"; }

function renderizarItensModal() {
    const lista = document.getElementById('lista-itens-modal');
    lista.innerHTML = "";
    carrinho.forEach((item, index) => {
        lista.innerHTML += `
            <li>
                <div><strong>${item.nome}</strong><br><span style="color:#2ed573;">R$ ${item.preco.toFixed(2).replace('.', ',')}</span></div>
                <button class="btn-remover" onclick="removerDoCarrinho(${index})"><i class="fas fa-trash"></i></button>
            </li>`;
    });
}

function verificarTroco() {
    const pag = document.querySelector('input[name="forma-pagamento"]:checked').value;
    document.getElementById('area-troco').style.display = (pag === 'Dinheiro') ? 'block' : 'none';
}

function enviarParaWhatsApp() {
    const numeroWhatsApp = "5511999999999";
    let texto = "Olá! Gostaria de pedir na minha sala:%0A%0A";

    carrinho.forEach((i, index) => { texto += `${index + 1}. ${i.nome} - R$ ${i.preco.toFixed(2).replace('.', ',')}%0A`; });

    texto += `%0A*Total: R$ ${total.toFixed(2).replace('.', ',')}*`;

    const obs = document.getElementById('obs-pedido').value;
    if (obs.trim()) texto += `%0A%0A*Observações/Sala:* ${obs}`;

    const pag = document.querySelector('input[name="forma-pagamento"]:checked').value;
    texto += `%0A*Pagamento:* ${pag}`;
    if (pag === 'Dinheiro') {
        const troco = document.getElementById('valor-troco').value;
        texto += troco ? `%0A*Troco para:* R$ ${parseFloat(troco).toFixed(2).replace('.', ',')}` : `%0A*Troco:* Não precisa`;
    }

    texto += `%0A*Previsão de entrega aceita:* ${tempoEstimado}%0A%0AAguardo confirmação!`;

    window.open(`https://wa.me/${numeroWhatsApp}?text=${texto}`, '_blank');
}