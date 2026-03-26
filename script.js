let carrinho = [];
let total = 0;

// Configuração dos Pratos de Segunda a Domingo
const cardapioDaSemana = {
    0: { nome: "Macarronada de Domingo", desc: "Massa fresca com molho rústico e frango assado.", preco: 35.00, img: "https://via.placeholder.com/100" },
    1: { nome: "Virado à Paulista", desc: "Arroz, tutu, bisteca, couve, ovo e banana frita.", preco: 28.00, img: "https://via.placeholder.com/100" },
    2: { nome: "Bife a Rolê", desc: "Acompanha purê de batatas cremoso e arroz branco.", preco: 30.00, img: "https://via.placeholder.com/100" },
    3: { nome: "Feijoada Completa", desc: "Acompanha arroz, farofa, couve e laranja.", preco: 32.00, img: "https://via.placeholder.com/100" },
    4: { nome: "Prato Feito: Frango Assado", desc: "Frango suculento com arroz, feijão e salada.", preco: 25.00, img: "https://via.placeholder.com/100" },
    5: { nome: "Filé de Peixe Empanado", desc: "Com arroz, feijão, pirão e salada.", preco: 29.00, img: "https://via.placeholder.com/100" },
    6: { nome: "Feijoada de Sábado", desc: "A tradicional com todos os pertences.", preco: 38.00, img: "https://via.placeholder.com/100" }
};

// Carrega o prato correto assim que a página abre
window.onload = function() {
    // getDay() retorna 0 para domingo, 1 para segunda...
    const diaAtual = new Date().getDay();
    const pratoDeHoje = cardapioDaSemana[diaAtual];

    const containerPrato = document.getElementById('conteudo-prato-dia');
    containerPrato.innerHTML = `
        <div class="item">
            <div class="info">
                <h3>${pratoDeHoje.nome}</h3>
                <p>${pratoDeHoje.desc}</p>
                <div class="preco-btn">
                    <span class="preco">R$ ${pratoDeHoje.preco.toFixed(2).replace('.', ',')}</span>
                    <button onclick="adicionarAoCarrinho('${pratoDeHoje.nome}', ${pratoDeHoje.preco})"><i class="fas fa-plus"></i></button>
                </div>
            </div>
        </div>
    `;

    // Garante que o modal comece oculto
    document.getElementById('modal-carrinho').style.display = "none";
};

function adicionarAoCarrinho(nomeItem, precoItem) {
    carrinho.push({ nome: nomeItem, preco: precoItem });
    total += precoItem;
    atualizarBarraCarrinho();
    mostrarAlerta();
}

function removerDoCarrinho(index) {
    total -= carrinho[index].preco;
    carrinho.splice(index, 1); // Remove o item da lista
    atualizarBarraCarrinho();
    renderizarItensModal(); // Atualiza a tela do modal

    if (carrinho.length === 0) {
        fecharModalCarrinho();
    }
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

function mostrarAlerta() {
    const alerta = document.getElementById('alerta-toast');
    alerta.classList.add('mostrar');

    // Esconde depois de 2 segundos
    setTimeout(() => {
        alerta.classList.remove('mostrar');
    }, 2000);
}

// Funções do Modal (Ver pedido e apagar)
function abrirModalCarrinho() {
    if (carrinho.length > 0) {
        document.getElementById('modal-carrinho').style.display = "flex";
        renderizarItensModal();
    }
}

function fecharModalCarrinho() {
    document.getElementById('modal-carrinho').style.display = "none";
}

function renderizarItensModal() {
    const lista = document.getElementById('lista-itens-modal');
    lista.innerHTML = ""; // Limpa antes de recriar

    carrinho.forEach((item, index) => {
        lista.innerHTML += `
            <li>
                <div>
                    <strong>${item.nome}</strong><br>
                    <span style="color: #2ed573;">R$ ${item.preco.toFixed(2).replace('.', ',')}</span>
                </div>
                <button class="btn-remover" onclick="removerDoCarrinho(${index})"><i class="fas fa-trash"></i></button>
            </li>
        `;
    });
}

// Mostra ou esconde o campo de troco dependendo da forma de pagamento
function verificarTroco() {
    const formaPagamento = document.querySelector('input[name="forma-pagamento"]:checked').value;
    const areaTroco = document.getElementById('area-troco');

    if (formaPagamento === 'Dinheiro') {
        areaTroco.style.display = 'block';
    } else {
        areaTroco.style.display = 'none';
    }
}

// Envia os dados completos
function enviarParaWhatsApp() {
    const numeroWhatsApp = "5511999999999";
    let textoPedido = "Olá! Gostaria de fazer o seguinte pedido:%0A%0A";

    // Lista os itens
    carrinho.forEach((item, index) => {
        textoPedido += `${index + 1}. ${item.nome} - R$ ${item.preco.toFixed(2).replace('.', ',')}%0A`;
    });

    textoPedido += `%0A*Total: R$ ${total.toFixed(2).replace('.', ',')}*`;

    // Captura as Observações
    const obs = document.getElementById('obs-pedido').value;
    if (obs.trim() !== "") {
        textoPedido += `%0A%0A*Observações:* ${obs}`;
    }

    // Captura a Forma de Pagamento e Troco
    const pagamento = document.querySelector('input[name="forma-pagamento"]:checked').value;
    textoPedido += `%0A%0A*Forma de Pagamento:* ${pagamento}`;

    if (pagamento === 'Dinheiro') {
        const troco = document.getElementById('valor-troco').value;
        if (troco) {
            textoPedido += `%0A*Troco para:* R$ ${parseFloat(troco).toFixed(2).replace('.', ',')}`;
        } else {
            textoPedido += `%0A*Troco:* Não precisa`;
        }
    }

    textoPedido += "%0A%0AAguardo confirmação!";

    const url = `https://wa.me/${numeroWhatsApp}?text=${textoPedido}`;
    window.open(url, '_blank');
}