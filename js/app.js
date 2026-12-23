/* Chagas Bakery: sabores, caixa, sacola e pedido pelo WhatsApp. */
(function () {
  'use strict';

  // ===== Dados da loja: edite aqui =====
  const LOJA = {
    whatsapp: '5513981875352',
    ifood: 'https://www.ifood.com.br/delivery/guaruja-sp/chagas-bakery---cookies--cia-barra-funda/0093a158-bdf6-4d1f-a33f-69276b730863'
  };

  // Sabores e preços do catálogo do WhatsApp da loja (prints de 12/12/2026).
  // As descrições estavam cortadas nos prints: conferir com a família.
  // Em cada sabor dá para pôr:
  //   ifood: 25         -> preço no iFood; se for maior, aparece "R$ X a menos que no iFood"
  //   disponivel: false -> aparece "Esgotado" e não dá para pedir (é o "estoque")
  //   destaque: true    -> vai para o topo só se a lista "abertura" de js/loja.js estiver vazia
  //   caixa: false      -> não entra na "Monte sua caixa"
  //   especial: true    -> selo "Edição especial" (Natal, Páscoa...)
  //   quantidade: 12    -> o cliente não consegue pedir mais do que isso
  const SABORES_PADRAO = [
    { id: 'coffee', nome: 'Coffee & Caramel', preco: 16, destaque: true, desc: 'Massa amanteigada com café e gotas de chocolate, recheio de caramelo salgado e flor de sal.' },
    { id: 'redvelvet', nome: 'Red Velvet', preco: 16, destaque: true, desc: 'Massa vermelha amanteigada com baunilha e recheio cremoso de 4 leites com cream cheese.' },
    { id: 'triplo', nome: 'Triplo Chocolate', preco: 16, destaque: true, desc: 'Massa amanteigada de cacau black, gotas de chocolate nobre e recheio cremoso de chocolate branco.' },
    { id: 'ninhonutella', nome: 'Ninho com Nutella', preco: 16, destaque: true, desc: 'Massa de leite com gotas de chocolate branco, recheio de Nutella e brigadeiro de leite Ninho, polvilhada com Ninho.' },
    { id: 'nutella', nome: 'Nutella', preco: 16, desc: 'Massa amanteigada com baunilha e gotas de chocolate, recheada de Nutella.' },
    { id: 'ninho', nome: 'Ninho', preco: 16, desc: 'Massa de leite com gotas de chocolate branco e recheio de brigadeiro de leite Ninho, polvilhada com Ninho.' },
    { id: 'nutellacrocante', nome: 'Nutella Crocante', preco: 17, desc: 'Nutella com um toque crocante.' },
    { id: 'kinder', nome: 'Kinder', preco: 17, desc: 'Massa amanteigada com baunilha e gotas de chocolate, com recheio cremoso de Kinder.' },
    { id: 'kinderbueno', nome: 'Kinder Bueno', preco: 17, destaque: true, desc: 'Massa de chocolate com Kinder Bueno.' },
    { id: 'kinderbuenowhite', nome: 'Kinder Bueno White', preco: 17, desc: 'Massa amanteigada com Kinder Bueno White.' },
    { id: 'napolitano', nome: 'Napolitano', preco: 15, destaque: true, desc: 'Massa de Ninho com gotas de chocolate, recheio de Nutella e brigadeiro de morango.' },
    { id: 'brigadeiro', nome: 'Brigadeiro', preco: 15, destaque: true, desc: 'Massa de cacau com recheio de brigadeiro gourmet cremoso.' },
    { id: 'chocolatissimo', nome: 'Chocolatíssimo', preco: 16, desc: 'Massa de cacau com gotas de chocolate ao leite e recheio cremoso de ganache meio amargo.' },
    { id: 'sonhodevalsa', nome: 'Sonho de Valsa', preco: 16.5, desc: 'Massa de chocolate com gotas de chocolate, recheio cremoso de Sonho de Valsa e o bombom por cima.' },
    { id: 'ovomaltine', nome: 'Ovomaltine', preco: 17, desc: 'Massa com baunilha, flocos de Ovomaltine e gotas de chocolate, com recheio cremoso e crocante de Ovomaltine.' },
    { id: 'biscoff', nome: 'Biscoff', preco: 20, desc: 'Massa com baunilha e gotas de chocolate, com recheio de creme Biscoff e o biscoito.' },
    { id: 'duo', nome: 'Duo', preco: 16, desc: 'Massa de chocolate com baunilha e gotas de chocolate, com recheio cremoso de chocolate e chocolate branco.' },
    { id: 'camafeu', nome: 'Camafeu', preco: 16, desc: 'Massa com baunilha e gotas de chocolate, com recheio de brigadeiro de noz-pecã.' },
    { id: 'bichodepe', nome: 'Bicho de Pé', preco: 15, desc: 'Massa com gotas de chocolate e recheio de bicho de pé, polvilhada com Nesquik.' },
    { id: 'castanha', nome: 'Castanha de Caju', preco: 15, desc: 'Massa amanteigada com castanha de caju.' },
    { id: 'smore', nome: 'S’more', preco: 15, desc: 'Massa amanteigada com gotas de chocolate, recheada de marshmallow.' },
    { id: 'nyc', nome: 'NYC (New York City)', preco: 11, destaque: true, desc: 'Massa amanteigada com baunilha, muita noz-pecã e gotas de chocolate.' },
    { id: 'americano', nome: 'Americano', preco: 10, desc: 'Massa de baunilha amanteigada com muito chocolate.' },
    { id: 'redvelvetfrutas', nome: 'Red Velvet com Frutas Vermelhas', preco: 16, desc: 'Massa vermelha amanteigada com baunilha, recheio cremoso de 4 leites com cream cheese e frutas vermelhas.' },
    { id: 'darkoreo', nome: 'Dark Oreo', preco: 16, desc: 'Massa de cacau black com gotas de chocolate branco, recheio cremoso de chocolate branco com pedaços de Oreo e mini Oreo por cima.' },
    { id: 'maracolate', nome: 'Maracolate', preco: 17, desc: 'Massa amanteigada de chocolate com gotas de chocolate e recheio de ganache de maracujá.' },
    { id: 'prestigio', nome: 'Prestígio', preco: 16, desc: 'Massa de chocolate com recheio cremoso de coco e coco ralado por cima.' },
    { id: 'ourobranco', nome: 'Ouro Branco', preco: 16.5, desc: 'Massa amanteigada com recheio cremoso e o bombom Ouro Branco por cima.' },
    { id: 'pistache', nome: 'Pistache', preco: 20, desc: 'Massa de pistache com recheio cremoso.' },
    { id: 'limao', nome: 'Limão', preco: 16, desc: 'Massa amanteigada com recheio cremoso de limão.' },
    { id: 'milhocomcoco', nome: 'Milho com Coco', preco: 16, desc: 'Massa de milho com coco.' },
    { id: 'sorvete', nome: 'Cookie + Sorvete', preco: 20.9, caixa: false, desc: 'Seu cookie favorito com uma bola de sorvete de creme ou chocolate.' }
  ];
  // Se existir a planilha do catálogo (js/catalogo.js), ela manda: só aparece o que está nela,
  // com o preço e o estoque dela. O que faltar (descrição, desenho) vem da lista acima.
  const SABORES = (function (planilha) {
    if (!planilha) return SABORES_PADRAO;
    const chave = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '');
    const porChave = {};
    SABORES_PADRAO.forEach(s => { porChave[s.id] = s; porChave[chave(s.nome)] = s; });
    const lista = planilha.map(item => {
      const base = porChave[item.id] || {};
      return Object.assign({ desc: '' }, base, item, {
        id: base.id || item.id,
        destaque: item.destaque != null ? item.destaque : !!base.destaque
      });
    });
    if (!lista.some(s => s.destaque)) lista.slice(0, 8).forEach(s => { s.destaque = true; });
    return lista;
  })(window.CHAGAS_CATALOGO);
  const NA_CAIXA = SABORES.filter(s => s.caixa !== false);
  const DESCONTO = { 4: 0.05, 6: 0.1, 12: 0.15 };
  const CHAVE = 'chagas-sacola-v1';

  const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const porId = {};
  SABORES.forEach(s => { porId[s.id] = s; });

  // ===== Imagens dos cookies =====
  // textos e fotos editáveis ficam em js/loja.js
  const L = window.CHAGAS_LOJA || {};
  const desenho = id => CookieArt.render(id, 440, { ratio: 0.42 }).canvas.toDataURL('image/png');
  const IMG = {}, SABOR_DA_FOTO = {};
  // ordem: foto da planilha, foto de js/loja.js, desenho
  SABORES.forEach(s => {
    const foto = s.foto || (L.fotos || {})[s.id];
    IMG[s.id] = foto || desenho(s.id);
    if (foto) SABOR_DA_FOTO[foto] = s.id;
  });
  const ehFoto = id => !/^data:/.test(IMG[id]);
  // foto que não carregar vira desenho, sem segurar o resto da página
  document.addEventListener('error', e => {
    const img = e.target, src = img.tagName === 'IMG' && img.getAttribute('src'), id = src && SABOR_DA_FOTO[src];
    if (!id) return;
    const troca = desenho(id);
    if (IMG[id] === src) IMG[id] = troca;
    img.src = troca;
    const card = img.closest('.sabor, .enc');
    if (card) card.classList.remove('com-foto');
  }, true);
  const DESTAQUES = AberturaReal.topo(L.abertura, SABORES);

  // ===== Estado da sacola =====
  function dadosPadrao() {
    return { receber: 'entrega', pagamento: 'Pix', naEntrega: '', troco: '', nome: '', endereco: '', bairro: '', quando: '', obs: '' };
  }
  function itemValido(it) {
    if (!it || !(it.qtd > 0)) return false;
    if (it.tipo === 'unidade') return !!porId[it.sabor];
    if (it.tipo === 'caixa') return DESCONTO[it.tam] != null && Array.isArray(it.sabores) && it.sabores.length === it.tam && it.sabores.every(id => porId[id]);
    return false;
  }
  function carregar() {
    try {
      const s = JSON.parse(localStorage.getItem(CHAVE));
      const comEstoque = it => (it.tipo === 'unidade' ? [it.sabor] : it.sabores).every(id => porId[id] && porId[id].disponivel !== false);
      if (s && Array.isArray(s.itens)) return { itens: s.itens.filter(it => itemValido(it) && comEstoque(it)), dados: Object.assign(dadosPadrao(), s.dados || {}) };
    } catch (e) { /* sacola nova */ }
    return { itens: [], dados: dadosPadrao() };
  }
  const estado = carregar();
  function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (e) { /* modo privado */ } }

  // Cartão fidelidade: os dados vêm de js/fidelidade.js (Supabase ou demonstração)
  const F = window.Fidelidade;
  const META = F.META;
  const CARTAO_VAZIO = { carimbos: 0, brinde: false, aguardando: 0, brindeAguardando: false };
  const fid = Object.assign({ conta: null }, CARTAO_VAZIO);
  const temBrinde = () => !!fid.conta && fid.brinde;

  function precoCaixa(tam, sabores) {
    const soma = sabores.reduce((t, id) => t + porId[id].preco, 0);
    return Math.round(soma * (1 - DESCONTO[tam]) * 100) / 100;
  }
  function precoItem(it) { return it.tipo === 'unidade' ? porId[it.sabor].preco * it.qtd : precoCaixa(it.tam, it.sabores) * it.qtd; }
  function total() { return estado.itens.reduce((t, it) => t + precoItem(it), 0); }
  function contagem() { return estado.itens.reduce((t, it) => t + (it.tipo === 'unidade' ? it.qtd : it.tam * it.qtd), 0); }
  function qtdUnidade(id) { const it = estado.itens.find(i => i.tipo === 'unidade' && i.sabor === id); return it ? it.qtd : 0; }
  function chaveCaixa(tam, sabores) { return tam + ':' + sabores.slice().sort().join(','); }

  // quantos de cada sabor existem na sacola, contando os das caixas
  function itensPorSabor() {
    const c = {};
    estado.itens.forEach(it => (it.tipo === 'unidade' ? [it.sabor] : it.sabores).forEach(id => { c[id] = (c[id] || 0) + it.qtd; }));
    return c;
  }
  // a loja tem mais estes? (sem quantidade informada = sem limite)
  function cabe(ids) {
    const c = itensPorSabor(), falta = ids.find(id => {
      c[id] = (c[id] || 0) + 1;
      return porId[id].quantidade != null && c[id] > porId[id].quantidade;
    });
    if (falta) avisar(`Só temos ${porId[falta].quantidade} de ${porId[falta].nome} hoje`);
    return !falta;
  }

  function mudarUnidade(id, delta) {
    let it = estado.itens.find(i => i.tipo === 'unidade' && i.sabor === id);
    if (!it) {
      if (delta <= 0) return;
      it = { tipo: 'unidade', sabor: id, qtd: 0 };
      estado.itens.push(it);
    }
    it.qtd += delta;
    if (it.qtd <= 0) estado.itens.splice(estado.itens.indexOf(it), 1);
    mudou();
  }
  function colocarCaixa(tam, sabores) {
    const k = chaveCaixa(tam, sabores);
    const it = estado.itens.find(i => i.tipo === 'caixa' && chaveCaixa(i.tam, i.sabores) === k);
    if (it) it.qtd++;
    else estado.itens.push({ tipo: 'caixa', tam, sabores: sabores.slice(), qtd: 1 });
    mudou();
  }
  function mudarItem(i, delta) {
    const it = estado.itens[i];
    if (!it) return;
    it.qtd += delta;
    if (it.qtd <= 0) estado.itens.splice(i, 1);
    mudou();
  }
  function mudou() { salvar(); renderTudo(); }

  // Mantém o foco do teclado no mesmo controle depois de redesenhar
  function comFoco(fn) {
    const a = document.activeElement;
    const zona = a && a.closest ? a.closest('[data-zona]') : null;
    const attr = a && a.attributes ? Array.from(a.attributes).find(x => x.name.indexOf('data-') === 0) : null;
    const nomeZona = zona && zona.dataset.zona;
    fn();
    if (!nomeZona) return;
    const nova = document.querySelector(`[data-zona="${nomeZona}"]`);
    if (!nova) return;
    const alvo = (attr && nova.querySelector(`[${attr.name}="${attr.value}"]`)) || nova.querySelector('button');
    if (alvo) alvo.focus();
    else $('.sacola-topo .fechar').focus();
  }

  // ===== Desenho da interface =====
  const temEstoque = id => porId[id].disponivel !== false;
  function economiaIfood(s) {
    if (!s.ifood || s.ifood <= s.preco) return '';
    return `<span class="economia-ifood">${brl(s.ifood - s.preco)} a menos que no iFood</span>`;
  }
  function controleCompra(id, rotulo) {
    const q = qtdUnidade(id), s = porId[id];
    if (!temEstoque(id)) return '<span class="esgotado">Esgotado</span>';
    if (!q) return `<button class="btn btn-principal btn-mais" type="button" data-add="${id}">${rotulo || 'Adicionar'}</button>`;
    return `<span class="passo" role="group" aria-label="Quantidade de ${s.nome} na sacola">` +
      `<button type="button" data-menos="${id}" aria-label="Tirar um ${s.nome}">−</button>` +
      `<output>${q}</output>` +
      `<button type="button" data-add="${id}" aria-label="Mais um ${s.nome}">+</button></span>`;
  }

  const SELOS = { 'Mais pedido': 'selo-mais', 'Novo': 'selo-novo', 'Edição limitada': 'selo-limitada' };
  function seloDe(s) {
    const t = (L.selos || {})[s.id] || (s.especial ? 'Edição limitada' : '');
    return t ? `<span class="selo-especial ${SELOS[t] || ''}">${t}</span>` : '';
  }
  const MAIS_PEDIDOS = (L.maisPedidos || []).filter(id => porId[id]).slice(0, 6);
  function cardSabor(s) {
    return `
      <li class="sabor${temEstoque(s.id) ? '' : ' sem-estoque'}${ehFoto(s.id) ? ' com-foto' : ''}">
        ${seloDe(s)}
        <img src="${IMG[s.id]}" alt="Cookie ${s.nome}" width="440" height="440" loading="lazy">
        <h3>${s.nome}</h3>
        <p>${s.desc}</p>
        ${economiaIfood(s)}
        <div class="sabor-compra">
          <span class="preco">${brl(s.preco)}</span>
          <span class="compra" data-zona="cat-${s.id}" data-sabor="${s.id}"></span>
        </div>
      </li>`;
  }
  function montarSabores() {
    const destaque = MAIS_PEDIDOS.map(id => porId[id]);
    $('.grade-destaque').innerHTML = destaque.map(cardSabor).join('');
    $('.grade-todos').innerHTML = SABORES.filter(s => !MAIS_PEDIDOS.includes(s.id)).map(cardSabor).join('');
    $$('.grade-titulo').forEach(h => { h.hidden = !destaque.length; });
    $('.grade-destaque').hidden = !destaque.length;
  }

  function renderCompras() {
    $$('.grade .compra').forEach(el => { el.innerHTML = controleCompra(el.dataset.sabor); });
    $('.produto-compra .compra').innerHTML = controleCompra(heroSabor, 'Adicionar à sacola');
  }

  function renderContadores() {
    const n = contagem();
    $('.contador').textContent = n;
    $('.barra').hidden = n === 0;
    $('.barra-qtd').textContent = n === 1 ? '1 cookie' : n + ' cookies';
    $('.barra-total').textContent = brl(total());
  }

  function resumoSabores(ids) {
    const c = {};
    ids.forEach(id => { c[id] = (c[id] || 0) + 1; });
    return Object.keys(c).map(id => `${c[id]} ${porId[id].nome}`).join(', ');
  }

  function passoItem(i, q, nome) {
    return `<span class="passo passo-pequeno" role="group" aria-label="Quantidade de ${nome}">` +
      `<button type="button" data-item-menos="${i}" aria-label="Tirar um: ${nome}">−</button><output>${q}</output>` +
      `<button type="button" data-item-mais="${i}" aria-label="Mais um: ${nome}">+</button></span>`;
  }

  function renderSacola() {
    const vazia = estado.itens.length === 0;
    $('.sacola-vazia').hidden = !vazia;
    $('.info-sacola').hidden = vazia;
    $('.pedido').hidden = vazia;
    $('.sacola-rodape').hidden = vazia;
    $('.itens').innerHTML = estado.itens.map((it, i) => {
      if (it.tipo === 'unidade') {
        const s = porId[it.sabor];
        return `<li class="item"><img src="${IMG[s.id]}" alt="">` +
          `<div><p class="item-nome">${s.nome}</p><p class="item-det">${brl(s.preco)} cada</p></div>` +
          `<div class="item-acoes">${passoItem(i, it.qtd, s.nome)}<p class="item-preco">${brl(precoItem(it))}</p></div></li>`;
      }
      const nome = `Caixa com ${it.tam}`;
      return `<li class="item"><span class="item-caixa" aria-hidden="true">${it.tam}</span>` +
        `<div><p class="item-nome">${nome}</p><p class="item-det">${resumoSabores(it.sabores)}</p></div>` +
        `<div class="item-acoes">${passoItem(i, it.qtd, nome)}<p class="item-preco">${brl(precoItem(it))}</p></div></li>`;
    }).join('') + (temBrinde() && !vazia
      ? `<li class="item item-brinde"><span class="item-caixa" aria-hidden="true">10º</span>` +
        `<div><p class="item-nome">Cookie de brinde</p><p class="item-det">Presente do cartão fidelidade. O sabor é combinado pelo WhatsApp.</p></div>` +
        `<div class="item-acoes"><p class="item-preco">Grátis</p></div></li>`
      : '');
    $('.total strong').textContent = brl(total());
  }

  function renderTudo() { renderContadores(); renderCompras(); renderSacola(); }

  // ===== Aviso e animação de compra =====
  let tAviso = 0;
  function avisar(txt) {
    const el = $('.aviso');
    el.textContent = txt;
    el.classList.add('visivel');
    clearTimeout(tAviso);
    tAviso = setTimeout(() => el.classList.remove('visivel'), 2600);
  }
  function voar(src, r) {
    const alvoEl = window.innerWidth < 900 && !$('.barra').hidden ? $('.barra') : $('.btn-sacola');
    if (reduzido || !r || !src) return;
    const alvo = alvoEl.getBoundingClientRect();
    const img = new Image();
    img.src = src;
    img.alt = '';
    img.className = 'voando';
    Object.assign(img.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    document.body.appendChild(img);
    const dx = alvo.left + alvo.width / 2 - (r.left + r.width / 2);
    const dy = alvo.top + alvo.height / 2 - (r.top + r.height / 2);
    const anim = img.animate([
      { transform: 'translate(0, 0) scale(1) rotate(0deg)', opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(.12) rotate(200deg)`, opacity: .8 }
    ], { duration: 650, easing: 'cubic-bezier(.55, 0, .75, .45)' });
    anim.onfinish = () => {
      img.remove();
      alvoEl.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 260 });
    };
  }

  // ===== Abertura: o cookie de verdade que se abre =====
  let heroSabor = DESTAQUES[0].id;
  const hero = (function () {
    const area = $('.palco-area'), cv = $('#cookie-aberto'), fundo = $('#toalhinha'), dica = $('.dica'), foto = $('.foto-partido');
    const ctx = cv.getContext('2d');
    const MARGEM = 0.085, ABRIR = 1900, FECHAR = 280;
    const receitas = {};
    (L.abertura || []).forEach(a => { receitas[a.id] = a; });
    let id = null, folha = null, p = 0, raf = 0, px = 0, naTela = false, esperando = false, toque = null;
    const suave = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(2 - 2 * t, 2) / 2);

    function desenhar() {
      ctx.clearRect(0, 0, px, px);
      if (folha) folha.desenhar(ctx, px, MARGEM, p);
    }
    function medir() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const novo = Math.round(area.clientWidth * dpr);
      if (!novo || novo === px) return;
      px = novo;
      cv.width = cv.height = px;
      fundo.width = fundo.height = px;
      const f = fundo.getContext('2d');
      f.clearRect(0, 0, px, px);
      f.drawImage(CookieArt.renderDoily(px), 0, 0);
      desenhar();
    }
    function animar(para, dur, fim) {
      cancelAnimationFrame(raf);
      if (reduzido) { p = para; desenhar(); if (fim) fim(); return; }
      const de = p, t0 = performance.now();
      const quadro = agora => {
        const t = Math.max(0, Math.min(1, (agora - t0) / dur));
        p = de + (para - de) * suave(t);
        desenhar();
        if (t < 1) raf = requestAnimationFrame(quadro);
        else if (fim) fim();
      };
      raf = requestAnimationFrame(quadro);
    }
    // abre quando o cookie está visível: no celular ele fica abaixo do texto
    function abrir() {
      p = reduzido ? 1 : 0;
      desenhar();
      if (reduzido) return;
      if (naTela) animar(1, ABRIR); else esperando = true;
    }
    function apareceu(sim) {
      naTela = sim;
      if (sim && esperando) { esperando = false; animar(1, ABRIR); }
    }

    // arrastar para qualquer lado junta as metades e abre conforme o dedo anda
    function seguir() {
      if (!toque || !toque.andou) return;
      p = reduzido ? toque.alvo : p + (toque.alvo - p) * 0.3;
      desenhar();
      raf = requestAnimationFrame(seguir);
    }
    cv.addEventListener('pointerdown', e => {
      if (!folha || e.button > 0) return;
      toque = { x: e.clientX, largura: cv.getBoundingClientRect().width, andou: false, alvo: 0 };
      try { cv.setPointerCapture(e.pointerId); } catch (erro) { /* sem captura, segue igual */ }
    });
    cv.addEventListener('pointermove', e => {
      if (!toque) return;
      const dx = e.clientX - toque.x;
      if (!toque.andou) {
        if (Math.abs(dx) <= AberturaReal.FOLGA) return;
        toque.andou = true;
        esperando = false;
        cancelAnimationFrame(raf);
        cv.classList.add('arrastando');
        dica.classList.add('sumiu');
        raf = requestAnimationFrame(seguir);
      }
      toque.alvo = AberturaReal.pDaDistancia(dx, toque.largura);
    });
    function soltar(e) {
      if (!toque) return;
      const andou = toque.andou;
      toque = null;
      cv.classList.remove('arrastando');
      if (andou) animar(1, 250 + (1 - p) * 1100);
      // toque parado repete a abertura; rolar a página não conta
      else if (e.type === 'pointerup' && !reduzido) animar(0, FECHAR, () => animar(1, ABRIR));
    }
    cv.addEventListener('pointerup', soltar);
    cv.addEventListener('pointercancel', soltar);

    if ('ResizeObserver' in window) new ResizeObserver(() => medir()).observe(area);
    else window.addEventListener('resize', medir);
    if ('IntersectionObserver' in window) new IntersectionObserver(v => apareceu(v[v.length - 1].intersectionRatio >= 0.5), { threshold: [0, 0.5] }).observe(area);
    else naTela = true;
    medir();
    return {
      // a foto do sabor aparece na hora; a abertura entra por cima quando a folha chega
      mostrar(novo) {
        if (novo === id) return;
        id = novo;
        if (folha) folha.soltar();
        folha = null;
        toque = null;
        esperando = false;
        cancelAnimationFrame(raf);
        foto.src = IMG[novo];
        area.classList.remove('pronta');
        desenhar();
        const receita = receitas[novo];
        if (!receita) return;
        AberturaReal.carregar(receita).then(f => {
          if (id !== novo) { f.soltar(); return; }
          folha = f;
          area.classList.add('pronta');
          if (!reduzido && cv.animate) cv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240 });
          abrir();
        }, () => { /* fica a foto do sabor */ });
      },
      retangulo() {
        const r = foto.getBoundingClientRect();
        return { left: r.left, top: r.top, width: r.width, height: r.height };
      }
    };
  })();

  function montarSeletor() {
    $('.seletor').innerHTML = DESTAQUES.map(s =>
      `<button type="button" role="radio" aria-checked="${s.id === heroSabor}" tabindex="${s.id === heroSabor ? 0 : -1}" aria-label="${s.nome}" data-ver="${s.id}"><img src="${IMG[s.id]}" alt=""></button>`
    ).join('');
  }
  function mostrarSabor(id, focar) {
    heroSabor = id;
    const s = porId[id];
    $('#hero-sabor').textContent = s.nome;
    $('#hero-desc').textContent = s.desc;
    $('#hero-preco').textContent = brl(s.preco);
    $('#cookie-aberto').setAttribute('aria-label', `Cookie ${s.nome} partido ao meio, mostrando o recheio`);
    $$('.seletor button').forEach(b => {
      const sim = b.dataset.ver === id;
      b.setAttribute('aria-checked', String(sim));
      b.tabIndex = sim ? 0 : -1;
      if (sim && focar) b.focus();
    });
    renderCompras();
    hero.mostrar(id);
  }
  $('.seletor').addEventListener('keydown', e => {
    const i = DESTAQUES.findIndex(s => s.id === heroSabor);
    let j = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % DESTAQUES.length;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + DESTAQUES.length) % DESTAQUES.length;
    if (e.key === 'Home') j = 0;
    if (e.key === 'End') j = DESTAQUES.length - 1;
    if (j < 0) return;
    e.preventDefault();
    mostrarSabor(DESTAQUES[j].id, true);
  });

  // ===== Monte sua caixa =====
  let caixaTam = 6, caixa = [];
  // Caixa Prova: 2 NYC e 2 Americano na caixa com 4 (preço = soma com o desconto da caixa)
  const PROVA = ['nyc', 'nyc', 'americano', 'americano'];
  function montarProva() {
    const existe = PROVA.every(id => porId[id] && porId[id].caixa !== false);
    $('.prova').hidden = !existe;
    if (!existe) return;
    $('[data-prova-preco]').textContent = brl(precoCaixa(4, PROVA));
    const temTudo = PROVA.every(temEstoque), b = $('[data-caixa-prova]');
    b.disabled = !temTudo;
    b.textContent = temTudo ? 'Montar a Caixa Prova' : 'Caixa Prova esgotada hoje';
  }
  function montarEscolha() {
    $('.escolha').innerHTML = NA_CAIXA.map(s =>
      `<li><button type="button" data-por="${s.id}"${temEstoque(s.id) ? '' : ' class="sem-estoque"'} aria-label="${temEstoque(s.id) ? 'Colocar ' + s.nome + ' na caixa' : s.nome + ' esgotado'}"><img src="${IMG[s.id]}" alt=""><span>${s.nome}</span><span class="na-caixa" data-conta="${s.id}" aria-hidden="true" hidden></span></button></li>`
    ).join('');
  }
  function renderCaixa(novo) {
    const vagas = $('.vagas');
    vagas.dataset.tam = caixaTam;
    let html = '';
    for (let i = 0; i < caixaTam; i++) {
      const id = caixa[i];
      html += id
        ? `<button type="button" class="vaga" data-tirar="${i}" aria-label="Tirar ${porId[id].nome} da caixa"><img src="${IMG[id]}" alt=""${i === novo ? ' class="caiu"' : ''}></button>`
        : '<span class="vaga" aria-hidden="true"></span>';
    }
    vagas.innerHTML = html;
    const falta = caixaTam - caixa.length, cheia = falta === 0;
    const pct = Math.round(DESCONTO[caixaTam] * 100);
    $('.caixa-status').textContent = cheia ? 'Caixa completa' : caixa.length ? `Falta${falta > 1 ? 'm' : ''} ${falta} ${falta > 1 ? 'cookies' : 'cookie'}` : `Escolha ${caixaTam} cookies`;
    const soma = caixa.reduce((t, id) => t + porId[id].preco, 0);
    const preco = caixa.length ? precoCaixa(caixaTam, caixa) : 0;
    $('.caixa-preco').textContent = brl(preco);
    $('.caixa-economia').textContent = caixa.length ? `já com ${pct}% de desconto: você economiza ${brl(soma - preco)}` : `${pct}% de desconto na caixa com ${caixaTam}`;
    $('[data-fechar-caixa]').disabled = !cheia;
    $('[data-completar]').disabled = cheia;
    $('[data-esvaziar-caixa]').disabled = caixa.length === 0;
    $$('[data-conta]').forEach(el => {
      const n = caixa.filter(x => x === el.dataset.conta).length;
      el.hidden = n === 0;
      el.textContent = '×' + n;
    });
    $$('[data-por]').forEach(b => { b.disabled = cheia || !temEstoque(b.dataset.por); });
  }
  $$('input[name="tam"]').forEach(r => r.addEventListener('change', () => {
    caixaTam = Number(r.value);
    if (caixa.length > caixaTam) {
      const tirados = caixa.length - caixaTam;
      caixa = caixa.slice(0, caixaTam);
      avisar(`${tirados} ${tirados > 1 ? 'cookies saíram' : 'cookie saiu'} para caber na caixa com ${caixaTam}`);
    }
    renderCaixa();
  }));

  // ===== Pedido pelo WhatsApp =====
  const form = $('#form-pedido');
  const CAMPOS = ['nome', 'endereco', 'bairro', 'quando', 'obs', 'troco'];
  function lerForm() {
    const d = estado.dados;
    d.receber = form.elements.receber.value;
    d.pagamento = form.elements.pagamento.value;
    d.naEntrega = form.elements.naEntrega.value;
    CAMPOS.forEach(k => { d[k] = form.elements[k].value.trim(); });
  }
  function preencherForm() {
    const d = estado.dados;
    form.elements.receber.value = d.receber;
    form.elements.pagamento.value = d.pagamento;
    if (!form.elements.pagamento.value) form.elements.pagamento.value = 'Pix'; // opção antiga salva no aparelho
    form.elements.naEntrega.value = d.naEntrega || '';
    CAMPOS.forEach(k => { form.elements[k].value = d[k] || ''; });
    alternarEntrega();
  }
  function alternarEntrega() {
    const entrega = form.elements.receber.value === 'entrega';
    $('.campos-entrega').hidden = !entrega;
    $('.campos-retirada').hidden = entrega;
    $('[data-pag-entrega]').textContent = entrega ? 'Pagar na entrega' : 'Pagar na retirada';
    $('[data-como-pagar]').textContent = entrega ? 'Como vai pagar na entrega?' : 'Como vai pagar na retirada?';
    $('.campos-na-entrega').hidden = form.elements.pagamento.value !== 'Na entrega';
    $('.campo-troco').hidden = form.elements.naEntrega.value !== 'dinheiro';
  }
  // texto do pagamento para a loja: com maquininha, o entregador precisa passar na loja antes
  function textoPagamento(d) {
    if (d.pagamento === 'Cartão') return 'Cartão por link';
    if (d.pagamento !== 'Na entrega') return d.pagamento;
    const entrega = d.receber === 'entrega', onde = entrega ? 'na entrega' : 'na retirada';
    if (d.naEntrega === 'maquininha') return `Cartão na maquininha, ${onde}${entrega ? ' (entregador: pegar a maquininha na loja)' : ''}`;
    return `Dinheiro, ${onde}${entrega ? ' (entregador cobra na hora)' : ''}${d.troco ? `. Troco para ${d.troco}` : '. Não pediu troco'}`;
  }
  function linhasItens() {
    const l = estado.itens.map(it => it.tipo === 'unidade'
      ? `- ${it.qtd}x ${porId[it.sabor].nome}: ${brl(precoItem(it))}`
      : `- ${it.qtd}x Caixa com ${it.tam} (${resumoSabores(it.sabores)}): ${brl(precoItem(it))}`);
    if (temBrinde()) l.push('- 1x Cookie de brinde do cartão fidelidade (10º pedido)');
    return l;
  }
  // 5 letras e números, sem os que se confundem (0 e O, 1, I e L)
  function novoCodigo() {
    const letras = 'ABCDEFGHJKMNPQRSTUVWXYZ', numeros = '23456789', todos = letras + numeros;
    const sorteio = crypto.getRandomValues(new Uint32Array(5));
    const c = Array.from(sorteio, n => todos[n % todos.length]).join('');
    return /[A-Z]/.test(c) && /\d/.test(c) ? c : novoCodigo();
  }
  function mensagem(codigo) {
    const d = estado.dados;
    const l = ['Olá, Chagas Bakery! Quero fazer um pedido:', ''].concat(linhasItens());
    l.push('', `Total dos cookies: ${brl(total())}`);
    if (fid.conta) {
      const c = fid.conta;
      l.push(`Cartão fidelidade: ${c.nome} ${c.sobrenome} (${c.email})`);
    }
    if (codigo) l.push(`Código do pedido: ${codigo}`);
    l.push(d.receber === 'entrega' ? `Entrega: ${d.endereco}, ${d.bairro}` : 'Vou retirar');
    if (d.quando) l.push(`Para quando: ${d.quando}`);
    l.push(`Pagamento: ${textoPagamento(d)}`);
    l.push(`Nome: ${d.nome}`);
    if (d.obs) l.push(`Observações: ${d.obs}`);
    return l.join('\n');
  }
  form.addEventListener('input', e => {
    if (e.target.getAttribute('aria-invalid') === 'true' && e.target.value.trim()) e.target.setAttribute('aria-invalid', 'false');
    lerForm();
    salvar();
  });
  form.addEventListener('change', () => { lerForm(); alternarEntrega(); salvar(); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    lerForm();
    salvar();
    if (window.ChagasFerias && window.ChagasFerias.ativo) {
      const caixa = form.querySelector('.erro');
      caixa.textContent = window.ChagasFerias.aviso;
      caixa.hidden = false;
      return;
    }
    const d = estado.dados, entrega = d.receber === 'entrega', erros = [];
    const marcar = (campo, ruim) => form.elements[campo].setAttribute('aria-invalid', ruim ? 'true' : 'false');
    marcar('nome', !d.nome);
    marcar('endereco', entrega && !d.endereco);
    marcar('bairro', entrega && !d.bairro);
    if (!d.nome) erros.push('Escreva seu nome para a gente saber de quem é o pedido.');
    if (entrega && (!d.endereco || !d.bairro)) erros.push('Preencha o endereço e o bairro, ou escolha retirada.');
    if (d.pagamento === 'Na entrega' && !d.naEntrega) erros.push('Escolha como vai pagar: maquininha ou dinheiro.');
    const naSacola = itensPorSabor();
    Object.keys(naSacola).forEach(id => {
      const max = porId[id].quantidade;
      if (max != null && naSacola[id] > max) erros.push(`Só temos ${max} de ${porId[id].nome} hoje, e a sacola tem ${naSacola[id]}.`);
    });
    const caixaErro = form.querySelector('.erro');
    if (erros.length) {
      caixaErro.textContent = erros.join(' ');
      caixaErro.hidden = false;
      const primeiro = form.querySelector('[aria-invalid="true"]');
      if (primeiro) primeiro.focus();
      return;
    }
    caixaErro.hidden = true;
    // o WhatsApp abre na hora (senão o celular bloqueia a janela); o registro no cartão vai em seguida
    const codigo = novoCodigo();
    // uma informação por linha: é daqui que o painel monta o texto para o entregador
    const linha = t => t.replace(/\s+/g, ' ').slice(0, 300);
    const detalhes = [entrega ? `Entrega: ${linha(`${d.endereco}, ${d.bairro}`)}` : 'Retirada', `Pagamento: ${linha(textoPagamento(d))}`];
    if (d.quando) detalhes.push(`Para quando: ${linha(d.quando)}`);
    if (d.obs) detalhes.push(`Observações: ${linha(d.obs)}`);
    const pedido = { codigo, resumo: linhasItens().concat('', detalhes).join('\n'), total: total(), brinde: temBrinde(), itens: naSacola, nome: d.nome };
    const valor = total();
    window.open(`https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(mensagem(codigo))}`, '_blank', 'noopener');
    $('.enviado').hidden = false;
    mostrarPagamento(d.pagamento, valor, codigo, d.receber === 'entrega', d.naEntrega);
    if (fid.conta) registrarNoCartao(pedido);
    // sem cartão, o pedido também vai para o painel da loja (é ele que baixa o estoque)
    else if (F.modo === 'online') F.registrarPedido(pedido).catch(() => avisar('O pedido vai pelo WhatsApp normalmente. É só tocar em enviar.'));
  });

  // ===== Pagamento depois do pedido =====
  const CFG = window.CHAGAS_CONFIG || {};
  const temPix = () => !!(CFG.pixChave && window.Pix);
  function mostrarPagamento(forma, valor, codigo, entrega, naEntrega) {
    const caixa = $('.pagar');
    if (forma === 'Pix' && temPix()) {
      const texto = Pix.copiaECola({ chave: CFG.pixChave, nome: CFG.pixNome, cidade: CFG.pixCidade, valor, codigo });
      caixa.innerHTML = `
        <p class="pagar-titulo">Pague com Pix: ${brl(valor)}</p>
        <div class="pagar-qr" role="img" aria-label="QR code do Pix">${Pix.qrSVG(texto)}</div>
        <p class="nota">No celular, toque em copiar e cole no app do banco, em "Pix copia e cola".</p>
        <button class="btn btn-principal" type="button" data-copiar-pix>Copiar código Pix</button>
        <p class="nota">${entrega ? 'Esse é o valor dos cookies. Se tiver taxa de entrega, a loja avisa no WhatsApp. ' : ''}Depois de pagar, mande o comprovante na conversa.</p>`;
      caixa.querySelector('[data-copiar-pix]').addEventListener('click', async e => {
        try { await navigator.clipboard.writeText(texto); e.target.textContent = 'Código copiado'; }
        catch (err) { window.prompt('Copie o código Pix:', texto); }
      });
      caixa.hidden = false;
    } else if (forma === 'Na entrega') {
      const comCartao = naEntrega === 'maquininha';
      caixa.innerHTML = `<p class="pagar-titulo">${comCartao ? 'Cartão na maquininha' : 'Pagamento em dinheiro'}</p><p class="nota">${entrega ? (comCartao ? 'O entregador leva a maquininha até você' : 'Você paga direto ao entregador') : 'Você paga quando retirar'}. ${entrega ? 'O total com a taxa de entrega a loja confirma no WhatsApp.' : ''}</p>`;
      caixa.hidden = false;
    } else if (forma === 'Cartão') {
      caixa.innerHTML = '<p class="pagar-titulo">Pagamento com cartão</p><p class="nota">A loja manda o link de pagamento do cartão na conversa do WhatsApp. É só abrir e pagar.</p>';
      caixa.hidden = false;
    } else {
      caixa.hidden = true;
      caixa.innerHTML = '';
    }
  }

  // ===== Sacola (janela lateral) =====
  const dlg = $('#sacola');
  function abrirSacola() {
    if (dlg.open) return;
    $('.enviado').hidden = true;
    dlg.showModal();
    $$('[aria-controls="sacola"]').forEach(b => b.setAttribute('aria-expanded', 'true'));
  }
  dlg.addEventListener('close', () => $$('[aria-controls="sacola"]').forEach(b => b.setAttribute('aria-expanded', 'false')));
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  // ===== Cliques =====
  document.addEventListener('click', e => {
    const t = e.target.closest('button, a');
    if (!t) return;
    const ds = t.dataset;
    if (ds.add) {
      const id = ds.add, primeiro = !qtdUnidade(id);
      let origem = null;
      if (t.closest('.produto')) origem = hero.retangulo();
      else if (t.closest('.sabor')) origem = t.closest('.sabor').querySelector('img').getBoundingClientRect();
      if (!cabe([id])) return;
      comFoco(() => mudarUnidade(id, 1));
      if (primeiro || origem) voar(IMG[id], origem);
      avisar(`${porId[id].nome} na sacola`);
    } else if (ds.menos) {
      comFoco(() => mudarUnidade(ds.menos, -1));
    } else if (ds.itemMais) {
      const it = estado.itens[Number(ds.itemMais)];
      if (it && cabe(it.tipo === 'unidade' ? [it.sabor] : it.sabores)) comFoco(() => mudarItem(Number(ds.itemMais), 1));
    } else if (ds.itemMenos) {
      comFoco(() => mudarItem(Number(ds.itemMenos), -1));
    } else if (ds.ver) {
      mostrarSabor(ds.ver);
    } else if (ds.por) {
      if (caixa.length >= caixaTam) return;
      if (!cabe(caixa.concat(ds.por))) return;
      caixa.push(ds.por);
      renderCaixa(caixa.length - 1);
    } else if (ds.tirar) {
      caixa.splice(Number(ds.tirar), 1);
      renderCaixa();
      const proximo = $('.vagas button') || $('[data-por]');
      if (proximo) proximo.focus();
    } else if (t.hasAttribute('data-caixa-prova')) {
      // atalho: monta a caixa com 4 com os clássicos; o resto segue o caminho normal da caixa
      if (!cabe(PROVA)) return;
      $('input[name="tam"][value="4"]').checked = true;
      caixaTam = 4;
      caixa = PROVA.slice();
      renderCaixa();
      $('.caixa-box').scrollIntoView({ behavior: reduzido ? 'auto' : 'smooth', block: 'center' });
      avisar('Caixa Prova montada. Agora é só colocar na sacola.');
    } else if (t.hasAttribute('data-completar')) {
      const ordem = NA_CAIXA.filter(s => temEstoque(s.id)).map(s => s.id).sort((a, b) => caixa.filter(x => x === a).length - caixa.filter(x => x === b).length);
      const c = itensPorSabor();
      caixa.forEach(id => { c[id] = (c[id] || 0) + 1; });
      let voltas = 0;
      while (caixa.length < caixaTam && voltas++ < caixaTam) {
        ordem.forEach(id => {
          const max = porId[id].quantidade;
          if (caixa.length >= caixaTam || (max != null && (c[id] || 0) >= max)) return;
          caixa.push(id);
          c[id] = (c[id] || 0) + 1;
        });
      }
      renderCaixa();
    } else if (t.hasAttribute('data-esvaziar-caixa')) {
      caixa = [];
      renderCaixa();
    } else if (t.hasAttribute('data-fechar-caixa')) {
      if (!cabe(caixa)) return;
      const tam = caixaTam, sabores = caixa.slice(), box = $('.caixa-box');
      colocarCaixa(tam, sabores);
      t.disabled = true;
      const terminar = () => {
        box.classList.remove('fechando');
        caixa = [];
        renderCaixa();
        avisar(`Caixa com ${tam} na sacola`);
      };
      if (reduzido) terminar();
      else {
        box.classList.add('fechando');
        setTimeout(() => {
          const r = $('.selo-tampa').getBoundingClientRect();
          voar(IMG[sabores[0]], { left: r.left, top: r.top, width: r.width, height: r.height });
        }, 600);
        setTimeout(terminar, 1150);
      }
    } else if (t.matches('.btn-sacola, .barra')) {
      abrirSacola();
    } else if (t.matches('.fechar')) {
      dlg.close();
    } else if (t.hasAttribute('data-fechar-sacola')) {
      dlg.close();
    } else if (t.hasAttribute('data-esvaziar-sacola')) {
      estado.itens = [];
      mudou();
      $('.enviado').hidden = true;
      $('.pagar').hidden = true;
      dlg.close();
      avisar('Sacola vazia');
    }
  });

  // ===== Cartão fidelidade =====
  const IMG_MASCOTE = CookieArt.render('mascote', 440, { ratio: 0.42 }).canvas.toDataURL('image/png');
  const mascote = $('.fid-mascote'), pote = $('.pote-dentro');
  // 9 lugares dentro do pote, de baixo para cima (left e bottom em % da área de dentro)
  const LUGARES = [
    [2, 0, -12], [32, 1, 8], [62, 0, -4],
    [16, 19, 14], [46, 20, -9], [74, 17, 6],
    [4, 38, 3], [34, 40, -14], [62, 37, 11]
  ];
  const SABORES_POTE = ['classico', 'nutella', 'redvelvet', 'ninho', 'kinder', 'brigadeiro', 'ovomaltine', 'biscoff', 'triplo']
    .map(desenho);
  let noPote = -1;
  function encherPote(qtd) {
    const antes = noPote < 0 || reduzido ? qtd : noPote;
    pote.innerHTML = LUGARES.slice(0, qtd).map(([x, y, g], i) =>
      `<img src="${SABORES_POTE[i]}" alt="" class="${i >= antes ? 'cai' : ''}" style="left:${x}%;bottom:${y}%;--giro:${g}deg;animation-delay:${(i - antes) * 0.18}s">`).join('');
    noPote = qtd;
    $('.pote-conta').textContent = `${qtd} de ${META - 1}`;
  }
  function animarClasse(el, nome) { el.classList.remove(nome); void el.offsetWidth; el.classList.add(nome); }

  function renderFid(novo) {
    const dentro = !!fid.conta;
    $('.fid-fora').hidden = dentro;
    $('.fid-dentro').hidden = !dentro;
    $('[data-fid-demo]').hidden = F.modo !== 'local';
    $('.fid-aviso').hidden = F.modo !== 'local';
    if (dentro) {
      const feitos = fid.brinde || fid.brindeAguardando ? META - 1 : Math.min(fid.carimbos, META - 1);
      const esperando = fid.aguardando
        ? ` ${fid.aguardando === 1 ? '1 pedido está' : fid.aguardando + ' pedidos estão'} esperando a loja confirmar.`
        : '';
      $('[data-fid-nome]').textContent = fid.conta.nome;
      $('.fid-status').textContent = fid.brinde
        ? 'Seu próximo pedido vem com um cookie de brinde!'
        : fid.brindeAguardando
          ? 'Seu pedido com o cookie de brinde está com a loja. Depois que ela confirmar, o cartão recomeça.'
          : feitos === 0
            ? 'Seu pote está vazio. Cada pedido coloca um cookie nele.' + esperando
            : `Você tem ${feitos} ${feitos > 1 ? 'carimbos' : 'carimbo'}. Depois de 9 pedidos, no 10º você ganha um cookie de graça.` + esperando;
      $('.selos').innerHTML = Array.from({ length: META }, (_, i) => {
        if (i === META - 1) return '<li class="selo brinde" aria-label="10º pedido: cookie de brinde">Brinde</li>';
        const cheio = i < feitos;
        return `<li class="selo${cheio ? ' cheio' : ''}${i === novo ? ' novo' : ''}" aria-label="Pedido ${i + 1}${cheio ? ', confirmado' : ''}">` +
          (cheio ? `<img src="${IMG_MASCOTE}" alt="">` : i + 1) + '</li>';
      }).join('');
    }
    const cheio = !!fid.conta && (fid.brinde || fid.brindeAguardando);
    encherPote(!fid.conta ? 0 : cheio ? META - 1 : Math.min(fid.carimbos, META - 1));
    mascote.classList.toggle('aberto', !!fid.conta && fid.brinde);
  }

  // busca o cartão de novo (no modo real, os carimbos mudam quando a loja confirma)
  async function atualizarFid() {
    try {
      fid.conta = await F.sessao();
      Object.assign(fid, fid.conta ? await F.cartao() : CARTAO_VAZIO);
    } catch (e) {
      Object.assign(fid, CARTAO_VAZIO);
    }
    renderSacola();
  }
  const chaveVisto = () => 'chagas-brinde-visto:' + (fid.conta ? fid.conta.email.toLowerCase() : '');
  function brindeJaComemorado() { try { return localStorage.getItem(chaveVisto()) === '1'; } catch (e) { return false; } }
  function marcarBrinde(visto) { try { visto ? localStorage.setItem(chaveVisto(), '1') : localStorage.removeItem(chaveVisto()); } catch (e) { /* modo privado */ } }

  function quandoSacolaFechar(fn) {
    if (dlg.open) dlg.addEventListener('close', () => setTimeout(fn, 300), { once: true });
    else fn();
  }
  function comemorar() {
    marcarBrinde(true);
    renderFid();
    animarClasse(mascote, 'festa');
    setTimeout(() => {
      // o cookie sai pela boca do pote, onde a tampa abriu
      const r = mascote.getBoundingClientRect();
      voar(IMG_MASCOTE, { left: r.left + r.width * 0.32, top: r.top + r.height * 0.02, width: r.width * 0.36, height: r.width * 0.36 });
      renderSacola();
      avisar('Seu 10º pedido vem com um cookie de brinde! Ele pulou para a sacola.');
    }, reduzido ? 0 : 1200);
  }
  // mostra o cartão e comemora se um brinde novo apareceu
  async function mostrarCartao(antes) {
    await atualizarFid();
    if (fid.brinde && !brindeJaComemorado()) { comemorar(); return; }
    if (!fid.brinde) marcarBrinde(false);
    const ganhou = antes && fid.carimbos > antes.carimbos;
    renderFid(ganhou ? Math.min(fid.carimbos, META - 1) - 1 : undefined);
    if (antes) animarClasse(mascote, 'pulo');
  }
  async function registrarNoCartao(pedido) {
    const antes = { carimbos: fid.carimbos };
    try {
      await F.registrarPedido(pedido);
    } catch (e) {
      avisar(`O pedido foi para o WhatsApp, mas não entrou no cartão. Mande o código ${pedido.codigo} para a loja.`);
      return;
    }
    quandoSacolaFechar(() => mostrarCartao(antes));
  }

  const fCad = $('#form-cadastro'), fEnt = $('#form-entrar');
  const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  function mostrarNoForm(f, msgs, campos, ok) {
    f.querySelectorAll('input').forEach(i => i.setAttribute('aria-invalid', campos.includes(i.name) ? 'true' : 'false'));
    const e = f.querySelector('.erro'), o = f.querySelector('.ok');
    e.textContent = msgs.join(' ');
    e.hidden = !msgs.length;
    if (o) { o.textContent = ok || ''; o.hidden = !ok; }
    if (campos.length) f.elements[campos[0]].focus();
    return msgs.length > 0;
  }
  async function enviarForm(f, acao) {
    const botao = f.querySelector('[type="submit"]'), texto = botao.textContent;
    botao.disabled = true;
    botao.textContent = 'Um momento…';
    try { await acao(); } catch (e) { mostrarNoForm(f, [e.message], []); } finally { botao.disabled = false; botao.textContent = texto; }
  }
  async function entrou(msg) {
    await mostrarCartao();
    animarClasse(mascote, 'pulo');
    avisar(msg);
  }
  fCad.addEventListener('submit', e => {
    e.preventDefault();
    const v = n => fCad.elements[n].value.trim(), msgs = [], campos = [];
    if (!v('nome')) { msgs.push('Escreva seu nome.'); campos.push('nome'); }
    if (!v('sobrenome')) { msgs.push('Escreva seu sobrenome.'); campos.push('sobrenome'); }
    if (!emailOk(v('email'))) { msgs.push('Confira o e-mail.'); campos.push('email'); }
    if (fCad.elements.senha.value.length < 6) { msgs.push('A senha precisa ter pelo menos 6 caracteres.'); campos.push('senha'); }
    if (!fCad.elements.aceite.checked) { msgs.push('Para criar o cartão, aceite a política de privacidade.'); campos.push('aceite'); }
    if (mostrarNoForm(fCad, msgs, campos)) return;
    enviarForm(fCad, async () => {
      const r = await F.cadastrar({ nome: v('nome'), sobrenome: v('sobrenome'), email: v('email'), senha: fCad.elements.senha.value });
      if (r.confirmar) {
        const email = v('email');
        fCad.reset();
        mostrarNoForm(fCad, [], [], `Quase lá! Enviamos um e-mail para ${email}. Abra o link para ativar o cartão e depois entre em "Já tenho cadastro".`);
        return;
      }
      fCad.reset();
      await entrou(`Cartão criado. Que bom ter você aqui, ${r.conta.nome}!`);
    });
  });
  fEnt.addEventListener('submit', e => {
    e.preventDefault();
    const email = fEnt.elements.email.value.trim();
    if (mostrarNoForm(fEnt, emailOk(email) ? [] : ['Confira o e-mail.'], emailOk(email) ? [] : ['email'])) return;
    enviarForm(fEnt, async () => {
      const conta = await F.entrar(email, fEnt.elements.senha.value);
      fEnt.reset();
      mostrarNoForm(fEnt, [], []);
      await entrou(`Olá de novo, ${conta.nome}!`);
    });
  });
  $$('[data-aba]').forEach(b => b.addEventListener('click', () => {
    const cad = b.dataset.aba === 'cadastro';
    $$('[data-aba]').forEach(x => x.setAttribute('aria-selected', String(x === b)));
    fCad.hidden = !cad;
    fEnt.hidden = cad;
  }));
  $('[data-fid-sair]').addEventListener('click', async () => { await F.sair(); await mostrarCartao(); });
  // só no modo demonstração: conta um pedido sem pedir nada
  $('[data-fid-demo]').addEventListener('click', () => registrarNoCartao({ codigo: 'DEMO', resumo: '', total: 0, brinde: temBrinde() }));
  F.aoMudar(() => mostrarCartao());
  // quem volta ao site vê os carimbos que a loja confirmou nesse meio-tempo
  document.addEventListener('visibilitychange', () => { if (!document.hidden && fid.conta && F.modo === 'online') mostrarCartao(); });

  // ===== Encomendas, banner, canais e informações (js/loja.js) =====
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function montarEncomendas() {
    const lista = L.encomendas || [];
    $('#encomendas').hidden = !lista.length;
    $('.enc-lista').innerHTML = lista.map(e => {
      const foto = e.foto;
      if (foto) SABOR_DA_FOTO[foto] = e.desenho || 'classico';
      const img = foto || CookieArt.render(e.desenho || 'classico', 440, { ratio: 0.42 }).canvas.toDataURL('image/png');
      const preco = e.preco ? esc(e.preco) : e.precoAPartir ? `A partir de ${brl(Number(e.precoAPartir))}` : 'Valor sob consulta';
      const msg = `Olá! Quero fazer uma encomenda de ${e.nome.toLowerCase()} para o dia ___.`;
      return `<li class="enc${foto ? ' com-foto' : ''}">
        <img src="${img}" alt="${foto ? esc(e.nome) : ''}" width="440" height="440" loading="lazy">
        <div class="enc-texto">
          <h3>${esc(e.nome)}</h3>
          <p>${esc(e.desc)}</p>
          <p class="enc-preco">${preco}</p>
          ${e.antecedencia ? `<p class="enc-prazo">Peça com ${esc(e.antecedencia)} de antecedência</p>` : ''}
          <a class="btn btn-principal" href="https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Pedir orçamento no WhatsApp</a>
        </div>
      </li>`;
    }).join('');
  }
  function montarBanner() {
    const b = L.banner || {};
    if (!b.ligado || !b.texto) return;
    $('[data-banner-texto]').textContent = b.texto;
    const a = $('[data-banner-link]');
    if (b.link && b.botao) { a.href = b.link; a.textContent = b.botao; } else a.remove();
    $('.faixa-sazonal').hidden = false;
  }
  // sem links para os apps: a ideia é o cliente pedir direto pelo WhatsApp
  function montarCanais() {
    $('[data-ifood]').textContent = 'Também estamos no iFood e na 99Food.';
  }
  function montarInfo() {
    const i = L.info || {}, combinar = 'Combinamos pelo WhatsApp';
    const linhas = [
      ['Bairros atendidos', i.bairros], ['Taxa de entrega', i.taxa], ['Dias e horários', i.horarios],
      ...(i.pedidoMinimo ? [['Pedido mínimo', i.pedidoMinimo]] : []),
      ['Pagamento', i.pagamento], ['Retirada', i.retirada]
    ];
    const html = linhas.map(([t, v]) => `<div><dt>${t}</dt><dd>${esc(v || combinar)}</dd></div>`).join('');
    $$('[data-info]').forEach(dl => { dl.innerHTML = html; });
  }

  // ===== Começo =====
  montarBanner();
  montarEncomendas();
  montarCanais();
  montarInfo();
  $('[data-total-sabores]').textContent = SABORES.length;
  montarSeletor();
  montarSabores();
  montarEscolha();
  montarProva();
  preencherForm();
  mostrarSabor(heroSabor);
  renderTudo();
  renderCaixa();
  renderFid();
  mostrarCartao();
})();
