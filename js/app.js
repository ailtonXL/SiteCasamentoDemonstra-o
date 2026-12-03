/*
 * Demonstração estática do modelo de site de casamento.
 * Tudo é simulado no navegador. Nada é enviado a servidor algum.
 * O estado fica no localStorage; se ele falhar (modo privado, bloqueio),
 * a página continua funcionando com um estado só em memória.
 */
(function () {
    'use strict';

    var STORAGE_KEY = 'demoCasamento.v1';
    var EVENT_DATE = new Date('2027-09-18T16:00:00-03:00').getTime();

    var STEPS = [
        { view: 'inicio', title: 'Início',
          note: 'A página inicial apresenta o casal com foto de capa, contagem regressiva até o grande dia, galeria de fotos em carrossel e atalhos para as principais áreas do site.' },
        { view: 'historia', title: 'Nossa história',
          note: 'Uma página para os noivos contarem como se conheceram, com galeria própria. O texto e as fotos são editáveis pelo casal.' },
        { view: 'presentes', title: 'Lista de presentes',
          note: 'Os presentes são cadastrados pelo administrador com foto, descrição e valor. Há também a opção de valor livre. Experimente adicionar um item ao carrinho.' },
        { view: 'carrinho', title: 'Carrinho e pagamento',
          note: 'O convidado revisa o carrinho, informa o nome e escolhe a forma de pagamento: o site aceita Pix e cartão de crédito pelo Mercado Pago. Na versão real, o convidado é levado ao checkout seguro do Mercado Pago. Aqui o pagamento é apenas simulado: nenhum dinheiro é movimentado.' },
        { view: 'convidado', title: 'Área do convidado',
          note: 'Somente convidados cadastrados entram. Depois do login aparecem os locais da cerimônia e da recepção e o botão para confirmar presença. Use a conta fictícia mostrada na tela.' },
        { view: 'admin', title: 'Painel do administrador',
          note: 'Os noivos acompanham confirmações e pedidos em um só lugar. Nesta demonstração o painel é somente leitura e mistura dados de exemplo com o que você fez no tour.' }
    ];
    var VIEWS = STEPS.map(function (s) { return s.view; });
    var END_VIEW = 'fim';

    function $(id) { return document.getElementById(id); }

    /* ---------------- Armazenamento resiliente ---------------- */
    var memoryStore = null;
    var storageOk = true;

    function defaultState() {
        return { cart: [], orders: [], loggedIn: false, confirmed: false, tourCollapsed: false, lastStep: 0 };
    }

    function loadState() {
        try {
            var raw = window.localStorage.getItem(STORAGE_KEY);
            if (!raw) return defaultState();
            var parsed = JSON.parse(raw);
            var base = defaultState();
            Object.keys(base).forEach(function (k) { if (parsed && parsed[k] !== undefined) base[k] = parsed[k]; });
            if (!Array.isArray(base.cart)) base.cart = [];
            if (!Array.isArray(base.orders)) base.orders = [];
            return base;
        } catch (e) {
            storageOk = false;
            return memoryStore ? JSON.parse(JSON.stringify(memoryStore)) : defaultState();
        }
    }

    function saveState() {
        memoryStore = JSON.parse(JSON.stringify(state));
        if (!storageOk) return;
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) {
            storageOk = false;
        }
    }

    function clearState() {
        try { window.localStorage.removeItem(STORAGE_KEY); } catch (e) { /* segue em memória */ }
        memoryStore = null;
        state = defaultState();
    }

    var state = loadState();

    /* ---------------- Utilidades ---------------- */
    var money = (function () {
        try {
            var f = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
            return function (v) { return f.format(v); };
        } catch (e) {
            return function (v) { return 'R$ ' + Number(v).toFixed(2).replace('.', ','); };
        }
    })();

    function el(tag, attrs, children) {
        var node = document.createElement(tag);
        if (attrs) Object.keys(attrs).forEach(function (k) {
            if (k === 'text') node.textContent = attrs[k];
            else if (k === 'className') node.className = attrs[k];
            else node.setAttribute(k, attrs[k]);
        });
        (children || []).forEach(function (c) { if (c) node.appendChild(c); });
        return node;
    }

    function notify(text, type) {
        var box = $('messages');
        if (!box) return;
        var msg = el('div', { className: 'message message-guest ' + (type || 'success') }, [el('span', { text: text })]);
        box.appendChild(msg);
        setTimeout(function () {
            msg.classList.add('message-dismissing');
            setTimeout(function () { if (msg.parentNode) msg.parentNode.removeChild(msg); }, 260);
        }, 3200);
    }

    /* ---------------- Dados (fetch relativo) ---------------- */
    var gifts = [];
    var guestsData = { contaDemo: { usuario: 'convidado_demo', senha: 'demo123', nome: 'Gabriel Exemplo' }, convidados: [], pedidosExemplo: [] };

    function getJSON(path) {
        return fetch(path, { cache: 'no-cache' }).then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status + ' em ' + path);
            return r.json();
        });
    }

    /* ---------------- Contagem regressiva ---------------- */
    function tickCountdown() {
        var diff = Math.max(0, EVENT_DATE - Date.now());
        var values = [
            Math.floor(diff / 86400000),
            Math.floor((diff % 86400000) / 3600000),
            Math.floor((diff % 3600000) / 60000),
            Math.floor((diff % 60000) / 1000)
        ];
        ['days', 'hours', 'minutes', 'seconds'].forEach(function (id, i) {
            var node = $(id);
            if (node) node.textContent = String(values[i]).padStart(2, '0');
        });
    }

    /* ---------------- Presentes ---------------- */
    function renderGifts() {
        var list = $('giftList');
        list.textContent = '';
        gifts.forEach(function (g) {
            var body = el('div', { className: 'card-body' }, [
                el('h2', { className: 'card-title', text: g.nome }),
                el('p', { className: 'card-desc', text: g.descricao }),
                g.valorLivre ? el('span', { className: 'price', text: 'Valor livre' }) : el('span', { className: 'price', text: money(g.preco) })
            ]);
            var form = el('form', { className: 'card-form' });
            var amountInput = null;
            if (g.valorLivre) {
                var inputId = 'valor-' + g.id;
                amountInput = el('input', { type: 'number', id: inputId, min: '10', step: '10', value: '100', inputmode: 'decimal', className: 'amount-input' });
                form.appendChild(el('label', { 'for': inputId, className: 'amount-label', text: 'Valor (R$)' }));
                form.appendChild(amountInput);
            }
            form.appendChild(el('button', { type: 'submit', className: 'btn-add-cart', text: 'Adicionar ao carrinho' }));
            form.addEventListener('submit', function (ev) {
                ev.preventDefault();
                var valor = g.preco;
                if (g.valorLivre) {
                    valor = Number(String(amountInput.value).replace(',', '.'));
                    if (!isFinite(valor) || valor < 10) {
                        notify('Informe um valor de pelo menos R$ 10,00.', 'warning');
                        amountInput.focus();
                        return;
                    }
                }
                addToCart(g, valor);
            });
            list.appendChild(el('li', { className: 'card' }, [
                el('img', { className: 'card-img', src: g.imagem, alt: g.alt || g.nome, loading: 'lazy', decoding: 'async', width: '640', height: '480' }),
                body,
                form
            ]));
        });
    }

    function addToCart(g, valor) {
        state.cart.push({ id: g.id, nome: g.nome, valor: Math.round(valor * 100) / 100 });
        saveState();
        renderCart();
        notify('"' + g.nome + '" foi adicionado ao carrinho.');
    }

    /* ---------------- Carrinho e Pix fictício ---------------- */
    function cartTotal() {
        return state.cart.reduce(function (sum, i) { return sum + Number(i.valor || 0); }, 0);
    }

    function renderCart() {
        var badge = $('cartBadge');
        badge.textContent = String(state.cart.length);
        badge.hidden = state.cart.length === 0;

        var filled = state.cart.length > 0;
        $('cartEmpty').hidden = filled;
        $('cartFilled').hidden = !filled;
        var tbody = $('cartItems');
        tbody.textContent = '';
        state.cart.forEach(function (item, index) {
            var remove = el('button', { type: 'button', className: 'remove-btn', text: 'Remover', 'aria-label': 'Remover ' + item.nome });
            remove.addEventListener('click', function () {
                state.cart.splice(index, 1);
                saveState();
                renderCart();
                hidePayCards();
            });
            tbody.appendChild(el('tr', null, [
                el('td', { text: item.nome }),
                el('td', { text: money(item.valor) }),
                el('td', null, [remove])
            ]));
        });
        $('cartTotal').textContent = money(cartTotal());
    }

    function setupCart() {
        $('cartAddSample').addEventListener('click', function () {
            var sample = gifts[0] || { id: 'lua-de-mel', nome: 'Cota da lua de mel', preco: 300 };
            addToCart(sample, sample.preco || 100);
        });
        $('checkoutForm').addEventListener('submit', function (ev) {
            ev.preventDefault();
            var name = $('buyerName').value.trim();
            $('buyerError').hidden = !!name;
            if (!name) { $('buyerName').focus(); return; }
            var checked = document.querySelector('input[name="payMethod"]:checked');
            var card = checked && checked.value === 'cartao';
            var target = card ? $('cardCard') : $('pixCard');
            $('pixValue').textContent = money(cartTotal());
            $('cardValue').textContent = money(cartTotal());
            hidePayCards();
            $('orderDone').hidden = true;
            target.hidden = false;
            // Rola até os botões do pagamento; scroll-padding-bottom (demo.css)
            // impede que eles parem atrás da barra fixa do tour.
            target.querySelector('.modal-actions').scrollIntoView({ behavior: 'smooth', block: 'end' });
        });
        $('cancelPay').addEventListener('click', hidePayCards);
        $('cancelCard').addEventListener('click', hidePayCards);
        $('simulatePay').addEventListener('click', function () { simulatePayment('Pago via Pix (simulado)'); });
        $('simulateCard').addEventListener('click', function () { simulatePayment('Pago no cartão (simulado)'); });
    }

    function hidePayCards() {
        $('pixCard').hidden = true;
        $('cardCard').hidden = true;
    }

    function simulatePayment(status) {
        if (!state.cart.length) return;
        var order = {
            id: 'DEMO-' + String(Date.now()).slice(-6),
            comprador: $('buyerName').value.trim() || 'Convidado da demonstração',
            presente: state.cart.map(function (i) { return i.nome; }).join(', '),
            valor: cartTotal(),
            status: status,
            seu: true
        };
        state.orders.push(order);
        state.cart = [];
        saveState();
        renderCart();
        renderAdmin();
        hidePayCards();
        $('orderId').textContent = order.id;
        $('orderDone').hidden = false;
        notify('Pagamento simulado com sucesso. Nenhum valor foi cobrado.');
    }

    /* ---------------- Área do convidado ---------------- */
    function renderGuest() {
        var logged = !!state.loggedIn;
        $('loginCard').hidden = logged;
        $('guestCard').hidden = !logged;
        $('guestName').textContent = guestsData.contaDemo.nome;
        $('navGuest').textContent = logged ? 'Minha área' : 'Entrar';
        var status = $('presenceStatus');
        var btn = $('confirmPresenceBtn');
        if (state.confirmed) {
            status.textContent = 'Presença confirmada. Obrigado!';
            status.classList.add('is-confirmed');
            btn.disabled = true;
            btn.textContent = 'Presença confirmada';
        } else {
            status.textContent = 'Sua presença ainda não foi confirmada.';
            status.classList.remove('is-confirmed');
            btn.disabled = false;
            btn.textContent = 'Confirmar presença';
        }
    }

    function openModal(m) { m.classList.add('active'); m.setAttribute('aria-hidden', 'false'); }
    function closeModal(m) { m.classList.remove('active'); m.setAttribute('aria-hidden', 'true'); }

    function setupGuest() {
        $('fillDemo').addEventListener('click', function () {
            $('loginUser').value = guestsData.contaDemo.usuario;
            $('loginPass').value = guestsData.contaDemo.senha;
        });
        $('loginForm').addEventListener('submit', function (ev) {
            ev.preventDefault();
            var ok = $('loginUser').value.trim() === guestsData.contaDemo.usuario &&
                     $('loginPass').value === guestsData.contaDemo.senha;
            $('loginError').hidden = ok;
            if (!ok) return;
            state.loggedIn = true;
            saveState();
            renderGuest();
            notify('Login simulado realizado.');
        });
        $('logoutBtn').addEventListener('click', function () {
            state.loggedIn = false;
            saveState();
            renderGuest();
        });
        var modal = $('confirmModal');
        $('confirmPresenceBtn').addEventListener('click', function () { openModal(modal); $('confirmSubmitBtn').focus(); });
        $('cancelConfirmBtn').addEventListener('click', function () { closeModal(modal); });
        modal.addEventListener('click', function (ev) { if (ev.target === modal) closeModal(modal); });
        document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closeModal(modal); });
        $('confirmSubmitBtn').addEventListener('click', function () {
            state.confirmed = true;
            saveState();
            closeModal(modal);
            renderGuest();
            renderAdmin();
            notify('Presença confirmada (simulação).');
        });
    }

    /* ---------------- Painel do administrador ---------------- */
    function renderAdmin() {
        var demoUser = guestsData.contaDemo.usuario;
        var guests = guestsData.convidados.map(function (g) {
            var copy = { nome: g.nome, usuario: g.usuario, acompanhantes: g.acompanhantes || 0, confirmado: !!g.confirmado };
            if (g.usuario === demoUser) copy.confirmado = !!state.confirmed;
            return copy;
        });
        var orders = guestsData.pedidosExemplo.concat(state.orders);
        var confirmed = guests.filter(function (g) { return g.confirmado; });
        var people = confirmed.reduce(function (s, g) { return s + 1 + g.acompanhantes; }, 0);
        var paid = orders.filter(function (o) { return /^Pago/.test(o.status); })
                         .reduce(function (s, o) { return s + Number(o.valor || 0); }, 0);

        var stats = $('stats');
        stats.textContent = '';
        [
            ['Convidados cadastrados', String(guests.length)],
            ['Presenças confirmadas', confirmed.length + ' de ' + guests.length],
            ['Pessoas esperadas', String(people)],
            ['Presentes (simulado)', money(paid)]
        ].forEach(function (s) {
            stats.appendChild(el('div', { className: 'stat' }, [
                el('span', { className: 'stat-value', text: s[1] }),
                el('span', { className: 'stat-label', text: s[0] })
            ]));
        });

        var gt = $('guestTable');
        gt.textContent = '';
        guests.forEach(function (g) {
            gt.appendChild(el('tr', g.usuario === demoUser ? { className: 'row-you' } : null, [
                el('td', { text: g.nome + (g.usuario === demoUser ? ' (você)' : '') }),
                el('td', { text: g.usuario }),
                el('td', { text: String(g.acompanhantes) }),
                el('td', null, [el('span', { className: 'pill ' + (g.confirmado ? 'pill-ok' : 'pill-wait'), text: g.confirmado ? 'Confirmado' : 'Pendente' })])
            ]));
        });

        var ot = $('orderTable');
        ot.textContent = '';
        orders.forEach(function (o) {
            ot.appendChild(el('tr', o.seu ? { className: 'row-you' } : null, [
                el('td', { text: o.comprador + (o.seu ? ' (você)' : '') }),
                el('td', { text: o.presente }),
                el('td', { text: money(o.valor) }),
                el('td', null, [el('span', { className: 'pill ' + (/^Pago/.test(o.status) ? 'pill-ok' : 'pill-wait'), text: o.status })])
            ]));
        });
    }

    /* ---------------- Rotas e tour ---------------- */
    function currentView() {
        var h = (window.location.hash || '').replace('#', '');
        if (h === END_VIEW) return END_VIEW;
        return VIEWS.indexOf(h) >= 0 ? h : 'capa';
    }

    function renderDots(active) {
        var dots = $('tourDots');
        dots.textContent = '';
        STEPS.forEach(function (_, i) {
            dots.appendChild(el('li', { className: i === active ? 'is-active' : (i < active ? 'is-done' : '') }));
        });
    }

    function applyTourCollapsed() {
        var collapsed = !!state.tourCollapsed;
        $('tour').classList.toggle('is-collapsed', collapsed);
        $('tourBody').hidden = collapsed;
        $('tourToggle').textContent = collapsed ? 'Mostrar nota' : 'Ocultar nota';
        $('tourToggle').setAttribute('aria-expanded', String(!collapsed));
    }

    /* A barra do tour é fixa e muda de altura (nota aberta/oculta, largura da
       tela, quebra de texto). O espaço reservado no fim da página acompanha a
       altura real dela em vez de um valor fixo. */
    function updateTourSpace() {
        var tour = $('tour');
        var space = 0;
        if (!tour.hidden) {
            var rect = tour.getBoundingClientRect();
            space = Math.ceil(window.innerHeight - rect.top) + 12;
        }
        document.documentElement.style.setProperty('--tour-space', space + 'px');
    }

    function watchTourSize() {
        if (window.ResizeObserver) new ResizeObserver(updateTourSpace).observe($('tour'));
        window.addEventListener('resize', updateTourSpace);
    }

    function show(view) {
        var isEnd = view === END_VIEW;
        var isCover = view === 'capa';
        var fullScreen = isCover || isEnd;
        document.body.classList.toggle('is-cover', fullScreen);
        $('capa').hidden = !isCover;
        $('fim').hidden = !isEnd;
        $('tour').hidden = fullScreen;
        updateTourSpace();
        document.querySelectorAll('.view').forEach(function (v) {
            v.hidden = v.getAttribute('data-view') !== view;
        });
        document.querySelectorAll('[data-nav]').forEach(function (a) {
            if (a.getAttribute('data-nav') === view) a.setAttribute('aria-current', 'page');
            else a.removeAttribute('aria-current');
        });
        if (isCover) { document.title = 'Modelo de site de casamento: demonstração'; return; }
        if (isEnd) {
            document.title = 'Fim da apresentação · Demonstração';
            window.scrollTo(0, 0);
            return;
        }

        var index = VIEWS.indexOf(view);
        var step = STEPS[index];
        state.lastStep = index;
        saveState();
        $('tourStep').textContent = 'Etapa ' + (index + 1) + ' de ' + STEPS.length;
        $('tourTitle').textContent = step.title;
        $('tourNote').textContent = step.note;
        $('tourPrev').textContent = index === 0 ? 'Capa' : 'Anterior';
        $('tourNext').textContent = index === STEPS.length - 1 ? 'Concluir' : 'Próximo';
        renderDots(index);
        document.title = step.title + ' · Demonstração';
        window.scrollTo(0, 0);
        window.dispatchEvent(new Event('resize'));
    }

    function go(view) {
        var target = view === 'capa' ? '' : view;
        if (currentView() === view) { show(view); return; }
        if (target) window.location.hash = target;
        else if (window.history && window.history.pushState) {
            window.history.pushState(null, '', window.location.pathname + window.location.search);
            show('capa');
        } else window.location.hash = '';
    }

    function setupTour() {
        $('tourPrev').addEventListener('click', function () {
            var i = VIEWS.indexOf(currentView());
            go(i <= 0 ? 'capa' : VIEWS[i - 1]);
        });
        $('tourNext').addEventListener('click', function () {
            var i = VIEWS.indexOf(currentView());
            go(i >= STEPS.length - 1 ? END_VIEW : VIEWS[i + 1]);
        });
        $('tourToggle').addEventListener('click', function () {
            state.tourCollapsed = !state.tourCollapsed;
            saveState();
            applyTourCollapsed();
        });
        $('endCover').addEventListener('click', function () { go('capa'); });
        $('demoReset').addEventListener('click', function () {
            clearState();
            $('buyerName').value = '';
            $('loginUser').value = '';
            $('loginPass').value = '';
            hidePayCards();
            $('orderDone').hidden = true;
            renderAll();
            applyTourCollapsed();
            go('capa');
            notify('Demonstração reiniciada.', 'info');
        });
        window.addEventListener('hashchange', function () { show(currentView()); });
        window.addEventListener('popstate', function () { show(currentView()); });
    }

    function renderAll() {
        renderCart();
        renderGuest();
        renderAdmin();
    }

    /* ---------------- Início ---------------- */
    function init() {
        setupTour();
        watchTourSize();
        setupCart();
        setupGuest();
        applyTourCollapsed();
        renderAll();
        show(currentView());
        tickCountdown();
        setInterval(tickCountdown, 1000);

        if (!storageOk) notify('O navegador bloqueou o armazenamento local. A demonstração funciona, mas não guarda o progresso.', 'info');

        Promise.all([
            getJSON('data/presentes.json').then(function (d) { gifts = Array.isArray(d) ? d : []; renderGifts(); })
                .catch(function () { $('giftsError').hidden = false; }),
            getJSON('data/convidados.json').then(function (d) {
                if (d && d.contaDemo) guestsData.contaDemo = d.contaDemo;
                if (d && Array.isArray(d.convidados)) guestsData.convidados = d.convidados;
                if (d && Array.isArray(d.pedidosExemplo)) guestsData.pedidosExemplo = d.pedidosExemplo;
                $('demoUser').textContent = guestsData.contaDemo.usuario;
                $('demoPass').textContent = guestsData.contaDemo.senha;
            }).catch(function () { /* mantém a conta demo padrão */ })
        ]).then(renderAll);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
