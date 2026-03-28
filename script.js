// ============================================
// CONFIGURAÇÕES DA LOJA - MODIFIQUE AQUI!
// ============================================

// Configurações da Faixa Superior
const BANNER_CONFIG = {
    nomeLoja: "Imperium Lounge",
    slogan: "Catalogo de venda",
    imagemFundo: "",
    corFundo: "#790808ff",
    altura: 60,
};

// Produtos iniciais do catálogo (vazio)
const PRODUTOS_INICIAIS = [];

// ============================================
// FIM DAS CONFIGURAÇÕES
// ============================================

let catalogo = [...PRODUTOS_INICIAIS];
let carrinho = [];
let comandas = [];
let comandaEditando = null;

// Aplicar configurações da faixa
function aplicarConfigBanner() {
    const banner = document.getElementById('topBanner');
    const nomeElement = document.getElementById('lojaNome');
    const sloganElement = document.getElementById('lojaSlogan');
    
    if (nomeElement) nomeElement.textContent = BANNER_CONFIG.nomeLoja;
    if (sloganElement) sloganElement.textContent = BANNER_CONFIG.slogan;
    
    if (banner) {
        banner.style.paddingTop = `${BANNER_CONFIG.altura}px`;
        banner.style.paddingBottom = `${BANNER_CONFIG.altura}px`;
    }
    
    if (BANNER_CONFIG.imagemFundo && BANNER_CONFIG.imagemFundo.trim() !== "") {
        banner.style.backgroundImage = `url('${BANNER_CONFIG.imagemFundo}')`;
        banner.style.backgroundSize = 'cover';
        banner.style.backgroundPosition = 'center';
        banner.style.backgroundColor = 'transparent';
    } else {
        banner.style.backgroundImage = `linear-gradient(135deg, ${BANNER_CONFIG.corFundo} 0%, #991b1b 100%)`;
        banner.style.backgroundColor = BANNER_CONFIG.corFundo;
    }
}

// Carregar dados do localStorage
function carregarDados() {
    const catalogoSalvo = localStorage.getItem('catalogo');
    if (catalogoSalvo) {
        catalogo = JSON.parse(catalogoSalvo);
    } else {
        catalogo = [...PRODUTOS_INICIAIS];
        salvarCatalogo();
    }
    
    const comandasSalvas = localStorage.getItem('comandas');
    if (comandasSalvas) {
        comandas = JSON.parse(comandasSalvas);
    }
}

// Salvar catálogo no localStorage
function salvarCatalogo() {
    localStorage.setItem('catalogo', JSON.stringify(catalogo));
}

// Salvar comandas no localStorage
function salvarComandas() {
    localStorage.setItem('comandas', JSON.stringify(comandas));
}

// Renderizar catálogo
function renderizarCatalogo() {
    const container = document.getElementById('catalogoContainer');
    if (!container) return;
    
    if (catalogo.length === 0) {
        container.innerHTML = `
            <div class="empty-catalog">
                <p>📦 Catálogo vazio</p>
                <p>Clique em "Adicionar Produto" para começar!</p>
                <button onclick="abrirModalAdicionar()" class="btn-primary">+ Adicionar Primeiro Produto</button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = '';
    catalogo.forEach(produto => {
        const card = document.createElement('div');
        card.className = 'produto-card';
        card.innerHTML = `
            <div>
                <h3>${produto.nome}</h3>
                <p class="preco">R$ ${produto.preco.toFixed(2)}</p>
            </div>
            <div>
                <button onclick="adicionarAoCarrinho(${produto.id})" class="btn-primary">Adicionar ao Carrinho</button>
                <button onclick="removerDoCatalogo(${produto.id})" class="btn-remover-catalogo">Remover Produto</button>
            </div>
        `;
        container.appendChild(card);
    });
}

// Remover produto do catálogo
function removerDoCatalogo(produtoId) {
    const produto = catalogo.find(p => p.id === produtoId);
    if (!produto) return;
    
    if (confirm(`Tem certeza que deseja remover "${produto.nome}" do catálogo?`)) {
        catalogo = catalogo.filter(p => p.id !== produtoId);
        salvarCatalogo();
        renderizarCatalogo();
        
        const itemNoCarrinho = carrinho.find(item => item.id === produtoId);
        if (itemNoCarrinho) {
            carrinho = carrinho.filter(item => item.id !== produtoId);
            renderizarCarrinho();
            alert(`${produto.nome} também foi removido do carrinho!`);
        }
        
        alert(`${produto.nome} removido do catálogo com sucesso!`);
    }
}

// Adicionar ao carrinho
function adicionarAoCarrinho(produtoId) {
    const produto = catalogo.find(p => p.id === produtoId);
    if (!produto) return;
    
    const itemCarrinho = carrinho.find(item => item.id === produtoId);
    if (itemCarrinho) {
        itemCarrinho.quantidade++;
    } else {
        carrinho.push({
            id: produto.id,
            nome: produto.nome,
            preco: produto.preco,
            quantidade: 1
        });
    }
    
    renderizarCarrinho();
    alert(`${produto.nome} adicionado ao carrinho!`);
}

// Renderizar carrinho
function renderizarCarrinho() {
    const container = document.getElementById('carrinhoContainer');
    const totalElement = document.getElementById('carrinhoTotal');
    
    if (!container) return;
    
    if (carrinho.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 40px;">Carrinho vazio</p>';
        if (totalElement) totalElement.innerHTML = '';
        return;
    }
    
    container.innerHTML = '';
    let total = 0;
    
    carrinho.forEach((item, index) => {
        const subtotal = item.preco * item.quantidade;
        total += subtotal;
        
        const itemDiv = document.createElement('div');
        itemDiv.className = 'carrinho-item';
        itemDiv.innerHTML = `
            <div class="carrinho-item-info">
                <h4>${item.nome}</h4>
                <p>R$ ${item.preco.toFixed(2)}</p>
                <div class="quantidade-control">
                    <button onclick="alterarQuantidade(${index}, -1)">-</button>
                    <span style="min-width: 30px; text-align: center;">${item.quantidade}</span>
                    <button onclick="alterarQuantidade(${index}, 1)">+</button>
                    <button onclick="removerDoCarrinho(${index})" class="btn-remover-carrinho">Remover</button>
                </div>
            </div>
            <div class="subtotal">
                <strong>R$ ${subtotal.toFixed(2)}</strong>
            </div>
        `;
        container.appendChild(itemDiv);
    });
    
    if (totalElement) {
        totalElement.innerHTML = `Total: R$ ${total.toFixed(2)}`;
    }
}

// Alterar quantidade
function alterarQuantidade(index, delta) {
    if (carrinho[index]) {
        carrinho[index].quantidade += delta;
        if (carrinho[index].quantidade <= 0) {
            carrinho.splice(index, 1);
        }
        renderizarCarrinho();
    }
}

// Remover do carrinho
function removerDoCarrinho(index) {
    carrinho.splice(index, 1);
    renderizarCarrinho();
}

// Finalizar comanda
function finalizarComanda() {
    if (carrinho.length === 0) {
        alert('Carrinho vazio!');
        return;
    }
    
    const modal = document.getElementById('modalComanda');
    modal.style.display = 'block';
}

// Salvar comanda
function salvarComanda(nome) {
    if (carrinho.length === 0) return;
    
    const total = carrinho.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);
    
    const comanda = {
        id: Date.now(),
        nome: nome,
        data: new Date().toLocaleString(),
        itens: [...carrinho],
        total: total
    };
    
    comandas.unshift(comanda);
    salvarComandas();
    carrinho = [];
    renderizarCarrinho();
    renderizarComandas();
    
    alert(`Comanda "${nome}" salva com sucesso!`);
}

// Abrir modal para adicionar itens à comanda existente
function abrirModalAdicionarItens(comandaId) {
    const comanda = comandas.find(c => c.id === comandaId);
    if (!comanda) return;
    
    comandaEditando = comanda;
    
    const modal = document.getElementById('modalAddItemComanda');
    const comandaInfo = document.getElementById('comandaInfo');
    const produtosDisponiveis = document.getElementById('produtosDisponiveis');
    const title = document.getElementById('addItemComandaTitle');
    
    title.textContent = `Adicionar Itens à Comanda: ${comanda.nome}`;
    comandaInfo.innerHTML = `
        <strong>Comanda:</strong> ${comanda.nome}<br>
        <strong>Data:</strong> ${comanda.data}<br>
        <strong>Total atual:</strong> R$ ${comanda.total.toFixed(2)}
    `;
    
    // Mostrar produtos disponíveis no catálogo
    if (catalogo.length === 0) {
        produtosDisponiveis.innerHTML = '<p style="text-align: center; padding: 20px;">Nenhum produto disponível no catálogo.</p>';
    } else {
        produtosDisponiveis.innerHTML = '';
        catalogo.forEach(produto => {
            const produtoDiv = document.createElement('div');
            produtoDiv.className = 'produto-item-select';
            produtoDiv.innerHTML = `
                <div class="produto-info">
                    <strong>${produto.nome}</strong><br>
                    <span class="preco">R$ ${produto.preco.toFixed(2)}</span>
                </div>
                <div class="quantidade-select">
                    <input type="number" id="qtd_${produto.id}" value="1" min="1" style="width: 60px;">
                    <button onclick="adicionarItemComanda(${comanda.id}, ${produto.id})">Adicionar</button>
                </div>
            `;
            produtosDisponiveis.appendChild(produtoDiv);
        });
    }
    
    modal.style.display = 'block';
}

// Adicionar item à comanda existente
function adicionarItemComanda(comandaId, produtoId) {
    const comanda = comandas.find(c => c.id === comandaId);
    if (!comanda) return;
    
    const produto = catalogo.find(p => p.id === produtoId);
    if (!produto) return;
    
    const quantidadeInput = document.getElementById(`qtd_${produtoId}`);
    const quantidade = parseInt(quantidadeInput.value);
    
    if (isNaN(quantidade) || quantidade <= 0) {
        alert('Quantidade inválida!');
        return;
    }
    
    // Verificar se o item já existe na comanda
    const itemExistente = comanda.itens.find(item => item.id === produtoId);
    
    if (itemExistente) {
        itemExistente.quantidade += quantidade;
    } else {
        comanda.itens.push({
            id: produto.id,
            nome: produto.nome,
            preco: produto.preco,
            quantidade: quantidade
        });
    }
    
    // Recalcular total da comanda
    comanda.total = comanda.itens.reduce((sum, item) => sum + (item.preco * item.quantidade), 0);
    
    // Atualizar data da última modificação
    comanda.data = new Date().toLocaleString();
    
    salvarComandas();
    renderizarComandas();
    
    alert(`${quantidade}x ${produto.nome} adicionado à comanda "${comanda.nome}"!`);
    
    // Fechar modal e reabrir para mostrar atualização
    fecharModalAddItem();
    abrirModalAdicionarItens(comandaId);
}

// Fechar modal de adicionar itens
function fecharModalAddItem() {
    const modal = document.getElementById('modalAddItemComanda');
    modal.style.display = 'none';
    comandaEditando = null;
}

// Renderizar comandas
function renderizarComandas() {
    const container = document.getElementById('comandasContainer');
    if (!container) return;
    
    if (comandas.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 40px;">Nenhuma comanda salva</p>';
        return;
    }
    
    container.innerHTML = '';
    comandas.forEach(comanda => {
        const comandaDiv = document.createElement('div');
        comandaDiv.className = 'comanda-card';
        
        let itensHtml = '';
        comanda.itens.forEach(item => {
            itensHtml += `
                <div class="comanda-item">
                    <span>${item.nome} x ${item.quantidade}</span>
                    <span>R$ ${(item.preco * item.quantidade).toFixed(2)}</span>
                </div>
            `;
        });
        
        comandaDiv.innerHTML = `
            <div class="comanda-header">
                <div>
                    <h3>${comanda.nome}</h3>
                    <p>${comanda.data}</p>
                </div>
                <div class="comanda-actions">
                    <button onclick="abrirModalAdicionarItens(${comanda.id})" class="btn-edit-comanda">+ Adicionar Itens</button>
                    <button onclick="excluirComanda(${comanda.id})" class="btn-danger">Excluir</button>
                </div>
            </div>
            <div class="comanda-items">
                ${itensHtml}
            </div>
            <div class="comanda-total">
                <strong>Total: R$ ${comanda.total.toFixed(2)}</strong>
            </div>
        `;
        container.appendChild(comandaDiv);
    });
}

// Excluir comanda
function excluirComanda(id) {
    if (confirm('Tem certeza que deseja excluir esta comanda?')) {
        comandas = comandas.filter(c => c.id !== id);
        salvarComandas();
        renderizarComandas();
    }
}

// Adicionar produto
function adicionarProduto(event) {
    event.preventDefault();
    
    const nome = document.getElementById('produtoNome').value;
    const preco = parseFloat(document.getElementById('produtoPreco').value);
    
    if (nome && preco > 0) {
        const novoId = Math.max(...catalogo.map(p => p.id), 0) + 1;
        catalogo.push({
            id: novoId,
            nome: nome,
            preco: preco
        });
        
        salvarCatalogo();
        renderizarCatalogo();
        
        document.getElementById('addProdutoForm').reset();
        fecharModal();
        alert('Produto adicionado com sucesso!');
    } else {
        alert('Por favor, preencha todos os campos corretamente!');
    }
}

// Navegação entre seções
function navegacao() {
    const catalogoBtn = document.getElementById('catalogoBtn');
    const carrinhoBtn = document.getElementById('carrinhoBtn');
    const comandasBtn = document.getElementById('comandasBtn');
    const catalogoSection = document.getElementById('catalogoSection');
    const carrinhoSection = document.getElementById('carrinhoSection');
    const comandasSection = document.getElementById('comandasSection');
    
    catalogoBtn.addEventListener('click', () => {
        setActiveSection(catalogoSection, carrinhoSection, comandasSection);
        setActiveButton(catalogoBtn, carrinhoBtn, comandasBtn);
        renderizarCatalogo();
    });
    
    carrinhoBtn.addEventListener('click', () => {
        setActiveSection(carrinhoSection, catalogoSection, comandasSection);
        setActiveButton(carrinhoBtn, catalogoBtn, comandasBtn);
        renderizarCarrinho();
    });
    
    comandasBtn.addEventListener('click', () => {
        setActiveSection(comandasSection, catalogoSection, carrinhoSection);
        setActiveButton(comandasBtn, catalogoBtn, carrinhoBtn);
        renderizarComandas();
    });
}

function setActiveSection(active, ...others) {
    active.classList.add('active');
    others.forEach(section => section.classList.remove('active'));
}

function setActiveButton(active, ...others) {
    active.classList.add('active');
    others.forEach(button => button.classList.remove('active'));
}

// Modal functions
function abrirModalAdicionar() {
    const modal = document.getElementById('modal');
    modal.style.display = 'block';
}

function fecharModal() {
    const modal = document.getElementById('modal');
    modal.style.display = 'none';
}

function fecharModalComanda() {
    const modal = document.getElementById('modalComanda');
    modal.style.display = 'none';
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    carregarDados();
    aplicarConfigBanner();
    renderizarCatalogo();
    renderizarCarrinho();
    renderizarComandas();
    navegacao();
    
    const addProdutoBtn = document.getElementById('addProdutoBtn');
    if (addProdutoBtn) {
        addProdutoBtn.addEventListener('click', abrirModalAdicionar);
    }
    
    const finalizarComandaBtn = document.getElementById('finalizarComandaBtn');
    if (finalizarComandaBtn) {
        finalizarComandaBtn.addEventListener('click', finalizarComanda);
    }
    
    const closeModal = document.querySelector('.close');
    if (closeModal) {
        closeModal.addEventListener('click', fecharModal);
    }
    
    const closeComandaModal = document.querySelector('.close-comanda');
    if (closeComandaModal) {
        closeComandaModal.addEventListener('click', fecharModalComanda);
    }
    
    const closeAddItemModal = document.querySelector('.close-add-item');
    if (closeAddItemModal) {
        closeAddItemModal.addEventListener('click', fecharModalAddItem);
    }
    
    const confirmarAdicionarItens = document.getElementById('confirmarAdicionarItens');
    if (confirmarAdicionarItens) {
        confirmarAdicionarItens.addEventListener('click', () => {
            fecharModalAddItem();
        });
    }
    
    const addProdutoForm = document.getElementById('addProdutoForm');
    if (addProdutoForm) {
        addProdutoForm.addEventListener('submit', adicionarProduto);
    }
    
    const comandaForm = document.getElementById('comandaForm');
    if (comandaForm) {
        comandaForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const nome = document.getElementById('comandaNome').value;
            if (nome) {
                salvarComanda(nome);
                fecharModalComanda();
                document.getElementById('comandaForm').reset();
            }
        });
    }
    
    window.addEventListener('click', (e) => {
        const modal = document.getElementById('modal');
        const modalComanda = document.getElementById('modalComanda');
        const modalAddItem = document.getElementById('modalAddItemComanda');
        if (e.target === modal) fecharModal();
        if (e.target === modalComanda) fecharModalComanda();
        if (e.target === modalAddItem) fecharModalAddItem();
    });
});

// Tornar funções globais para o HTML
window.adicionarAoCarrinho = adicionarAoCarrinho;
window.alterarQuantidade = alterarQuantidade;
window.removerDoCarrinho = removerDoCarrinho;
window.removerDoCatalogo = removerDoCatalogo;
window.excluirComanda = excluirComanda;
window.abrirModalAdicionar = abrirModalAdicionar;
window.abrirModalAdicionarItens = abrirModalAdicionarItens;
window.adicionarItemComanda = adicionarItemComanda;
window.fecharModalAddItem = fecharModalAddItem;