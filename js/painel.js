/* Painel da loja: pedidos (confirmar baixa o estoque, cancelar devolve), cardápio e férias. */
(function () {
  'use strict';
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const cfg = window.CHAGAS_CONFIG || {};
  const brl = v => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const quando = d => new Date(d).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  // tudo que veio de cliente passa por aqui antes de ir para a tela
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function tela(nome) { $$('[data-tela]').forEach(s => { s.hidden = s.dataset.tela !== nome; }); }
  let tAviso = 0;
  function avisar(txt) {
    const el = $('.aviso');
    el.textContent = txt;
    el.classList.add('visivel');
    clearTimeout(tAviso);
    tAviso = setTimeout(() => el.classList.remove('visivel'), 2600);
  }

  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey || !window.supabase) { tela('sem-config'); return; }
  const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);

  let status = 'aguardando', pedidos = [], timer = 0;

  async function souDaLoja() {
    const { data, error } = await sb.rpc('e_admin');
    return !error && data === true;
  }

  async function carregar() {
    const { data, error } = await sb
      .from('pedidos')
      .select('id, codigo, resumo, total, brinde, status, criado_em, atualizado_em, cliente, nome, perfis(nome, sobrenome, email)')
      .eq('status', status)
      .order('criado_em', { ascending: status === 'aguardando' })
      .limit(100);
    if (error) { avisar('Não foi possível carregar os pedidos. Tente "Atualizar".'); return; }
    pedidos = data || [];
    const ids = Array.from(new Set(pedidos.map(p => p.cliente).filter(Boolean)));
    const carimbos = {};
    await Promise.all(ids.map(async id => {
      const r = await sb.rpc('carimbos_cliente', { uid: id });
      carimbos[id] = r.error ? null : r.data;
    }));
    pedidos.forEach(p => { p.carimbos = carimbos[p.cliente]; });
    desenhar();
    contarAguardando();
  }

  async function contarAguardando() {
    const { count } = await sb.from('pedidos').select('id', { count: 'exact', head: true }).eq('status', 'aguardando');
    $('[data-conta-aguardando]').textContent = count ? `(${count})` : '';
  }

  // ---------- entregador ----------
  const PORTAL_ENTREGA = 'https://portal.rapidinhodelivery.com/';
  const temEntrega = p => /^Entrega: /m.test(p.resumo || '');
  function textoEntregador(p) {
    const partes = String(p.resumo || '').split('\n\n');
    const detalhes = partes.pop().split('\n');
    const pega = r => { const l = detalhes.find(x => x.startsWith(r + ': ')); return l ? l.slice(r.length + 2) : ''; };
    const c = p.perfis || {}, pag = pega('Pagamento');
    const nome = p.nome || [c.nome, c.sobrenome].filter(Boolean).join(' ');
    const l = [`Entrega Chagas Bakery, pedido ${p.codigo}`, `Endereço: ${pega('Entrega')}`];
    if (nome) l.push(`Cliente: ${nome}`);
    if (pega('Para quando')) l.push(`Para quando: ${pega('Para quando')}`);
    l.push(`Pagamento: ${pag}`);
    l.push(/na entrega/.test(pag) ? `Cobrar do cliente: ${brl(p.total)} (só os cookies, sem a taxa de entrega)` : 'Não cobrar os cookies na entrega');
    if (pega('Observações')) l.push(`Observações: ${pega('Observações')}`);
    l.push('', 'Pedido:', partes.join('\n\n').replace(/: R\$\s?[\d.,]+$/gm, ''));
    return l.join('\n');
  }
  async function copiarEntregador(p) {
    const texto = textoEntregador(p);
    try { await navigator.clipboard.writeText(texto); avisar('Copiado. Agora é só colar para o entregador.'); }
    catch (e) { window.prompt('Copie o texto para o entregador:', texto); }
  }

  function desenhar() {
    const termo = $('[data-busca]').value.trim().toLowerCase();
    const lista = pedidos.filter(p => {
      if (!termo) return true;
      const c = p.perfis || {};
      return [p.codigo, p.nome, c.nome, c.sobrenome, c.email].join(' ').toLowerCase().includes(termo);
    });
    $('.pedidos-lista').innerHTML = lista.length ? lista.map(p => {
      const c = p.perfis || {};
      const cartao = p.carimbos == null ? '' : `<span class="etiqueta">Cartão: ${Math.min(p.carimbos, 9)} de 9 carimbos</span>`;
      const acoes = p.status === 'aguardando'
        ? `<button class="btn btn-principal" type="button" data-mudar="confirmado" data-id="${p.id}">Confirmar</button>
           <button class="btn btn-secundario" type="button" data-mudar="cancelado" data-id="${p.id}">Cancelar</button>`
        : (p.status === 'confirmado' ? `<button class="btn btn-secundario" type="button" data-mudar="cancelado" data-id="${p.id}">Cancelar e devolver ao estoque</button>` : '') +
          `<button class="link" type="button" data-mudar="aguardando" data-id="${p.id}">Voltar para aguardando</button>`;
      return `<li class="pedido-card">
        <div class="pedido-topo">
          <span class="pedido-codigo">${esc(p.codigo)}</span>
          <span class="pedido-quando">${quando(p.criado_em)}</span>
        </div>
        <p class="pedido-cliente">${p.cliente ? `${esc(c.nome)} ${esc(c.sobrenome)}<small>${esc(c.email)}</small>` : `${esc(p.nome) || 'Sem nome'}<small>Sem cartão fidelidade</small>`}</p>
        <pre class="pedido-resumo">${esc(p.resumo)}</pre>
        <div>${p.brinde ? '<span class="etiqueta brinde">Com cookie de brinde</span> ' : ''}${cartao}</div>
        ${temEntrega(p) && p.status !== 'cancelado' ? `<div class="pedido-entrega">
          <button class="btn btn-secundario" type="button" data-copiar-entrega="${p.id}">Copiar endereço e pedido</button>
          <a class="link" href="${PORTAL_ENTREGA}" target="_blank" rel="noopener">Abrir a Rapidinho</a>
        </div>` : ''}
        <div class="pedido-rodape">
          <span class="pedido-total">${brl(p.total)}</span>
          <div class="pedido-acoes">${acoes}</div>
        </div>
      </li>`;
    }).join('') : `<li class="vazio">${termo ? 'Nenhum pedido com essa busca.' : status === 'aguardando' ? 'Nenhum pedido esperando confirmação.' : 'Nada por aqui ainda.'}</li>`;
  }

  async function mudar(id, novo, botao) {
    botao.disabled = true;
    const { error } = await sb.from('pedidos').update({ status: novo }).eq('id', id);
    if (error) {
      botao.disabled = false;
      avisar(/Estoque insuficiente/.test(error.message) ? error.message + ' Ajuste o estoque ou fale com o cliente.' : 'Não deu certo. Tente de novo.');
      return;
    }
    avisar(novo === 'confirmado' ? 'Pedido confirmado. Os cookies saíram do estoque.' : novo === 'cancelado' ? 'Pedido cancelado.' : 'Pedido voltou para aguardando.');
    carregarSabores();
    carregar();
  }

  // ---------- partes do painel ----------
  $$('[data-parte]').forEach(b => b.addEventListener('click', () => {
    $$('[data-parte]').forEach(x => x.setAttribute('aria-selected', String(x === b)));
    $$('[data-mostra]').forEach(s => { s.hidden = s.dataset.mostra !== b.dataset.parte; });
    if (b.dataset.parte === 'cardapio') carregarSabores();
  }));

  // ---------- cardápio e estoque ----------
  const preco = t => { let v = String(t).trim().replace(/[^\d,.]/g, ''); if (v.includes(',')) v = v.replace(/\./g, '').replace(',', '.'); return v === '' ? NaN : Number(v); };
  const inteiro = t => (String(t).trim() === '' ? null : Math.max(0, Math.floor(Number(t))));
  let sabores = [];
  async function carregarSabores() {
    // não apaga o que a pessoa está digitando
    if ($('.sabores-lista .mexido')) return;
    const { data, error } = await sb.from('sabores').select('*').order('ordem').order('nome');
    if (error) { avisar('Não foi possível carregar o cardápio.'); return; }
    sabores = data || [];
    $('.sabores-lista').innerHTML = sabores.map(s => `
      <li class="sabor-linha${s.situacao === 'fora' ? ' fora' : ''}" data-id="${esc(s.id)}">
        <label class="campo nome">Sabor<input name="nome" maxlength="60" value="${esc(s.nome)}"></label>
        <label class="campo">Preço<input name="preco" inputmode="decimal" value="${Number(s.preco).toFixed(2).replace('.', ',')}"></label>
        <label class="campo">Quantidade<input name="quantidade" type="number" min="0" inputmode="numeric" value="${s.quantidade == null ? '' : s.quantidade}" placeholder="livre"></label>
        <label class="campo">No site<select name="situacao">
          ${[['no_cardapio', 'No cardápio'], ['esgotado', 'Esgotado'], ['fora', 'Fora do cardápio']].map(([v, t]) => `<option value="${v}"${v === s.situacao ? ' selected' : ''}>${t}</option>`).join('')}
        </select></label>
        <label class="aceite"><input type="checkbox" name="especial"${s.especial ? ' checked' : ''}> <span>Edição especial</span></label>
        <button class="btn btn-principal" type="button" data-salvar-sabor disabled>Salvar</button>
      </li>`).join('');
  }
  const lista = $('.sabores-lista');
  ['input', 'change'].forEach(ev => lista.addEventListener(ev, e => {
    const li = e.target.closest('li');
    li.classList.add('mexido');
    li.querySelector('[data-salvar-sabor]').disabled = false;
  }));
  lista.addEventListener('click', async e => {
    const b = e.target.closest('[data-salvar-sabor]');
    if (!b) return;
    const li = b.closest('li'), v = n => li.querySelector(`[name="${n}"]`);
    const novo = { nome: v('nome').value.trim(), preco: preco(v('preco').value), quantidade: inteiro(v('quantidade').value), situacao: v('situacao').value, especial: v('especial').checked };
    if (!novo.nome || !Number.isFinite(novo.preco)) { avisar('Confira o nome e o preço.'); return; }
    b.disabled = true;
    const { data, error } = await sb.from('sabores').update(novo).eq('id', li.dataset.id).select('id');
    if (error || !data.length) { b.disabled = false; avisar('Não salvou. Tente de novo.'); return; }
    li.classList.remove('mexido');
    li.classList.toggle('fora', novo.situacao === 'fora');
    avisar(`${novo.nome}: salvo.`);
  });
  const fSabor = $('#form-sabor');
  fSabor.addEventListener('submit', async e => {
    e.preventDefault();
    const el = fSabor.elements, erro = fSabor.querySelector('.erro');
    const nome = el.nome.value.trim(), valor = preco(el.preco.value);
    const id = nome.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 40);
    const falha = t => { erro.textContent = t; erro.hidden = false; };
    erro.hidden = true;
    if (!id || !Number.isFinite(valor)) { falha('Preencha o nome e o preço.'); return; }
    const { error } = await sb.from('sabores').insert({
      id, nome, preco: valor, descricao: el.descricao.value.trim(), quantidade: inteiro(el.quantidade.value),
      especial: el.especial.checked, ordem: el.especial.checked ? 1 : 1000
    });
    if (error) { falha(error.code === '23505' ? 'Esse sabor já existe na lista abaixo. Mude ele por lá.' : 'Não salvou. Tente de novo.'); return; }
    fSabor.reset();
    fSabor.closest('details').open = false;
    avisar(`${nome} entrou no cardápio.`);
    carregarSabores();
  });

  // ---------- modo férias ----------
  const fFerias = $('#form-ferias');
  const dataCurta = iso => { const [a, m, d] = iso.split('-'); return `${d}/${m}/${a}`; };
  function resumoFerias(l) {
    const hoje = new Date().toLocaleDateString('sv-SE');
    const ativo = l.ferias && (!l.volta || hoje < l.volta);
    $('[data-ferias-resumo]').textContent = ativo
      ? (l.volta ? `site em férias até ${dataCurta(l.volta)}` : 'site em férias, sem data de volta')
      : 'site aberto para pedidos';
    $('[data-ferias]').classList.toggle('ligado', ativo);
  }
  async function carregarFerias() {
    const { data, error } = await sb.from('loja').select('ferias, volta, mensagem').eq('id', 1).maybeSingle();
    if (error || !data) { $('[data-ferias-resumo]').textContent = 'não carregou (rode o banco.sql de novo)'; return; }
    fFerias.elements.ligado.checked = data.ferias;
    fFerias.elements.volta.value = data.volta || '';
    fFerias.elements.mensagem.value = data.mensagem || '';
    resumoFerias(data);
  }
  fFerias.addEventListener('submit', async e => {
    e.preventDefault();
    const erro = fFerias.querySelector('.erro'), botao = fFerias.querySelector('[type="submit"]');
    const novo = {
      ferias: fFerias.elements.ligado.checked,
      volta: fFerias.elements.volta.value || null,
      mensagem: fFerias.elements.mensagem.value.trim(),
      atualizado_em: new Date().toISOString()
    };
    erro.hidden = true;
    if (novo.ferias && novo.volta && novo.volta <= new Date().toLocaleDateString('sv-SE')) {
      erro.textContent = 'A data da volta precisa ser depois de hoje.';
      erro.hidden = false;
      return;
    }
    botao.disabled = true;
    const { error } = await sb.from('loja').update(novo).eq('id', 1);
    botao.disabled = false;
    if (error) { erro.textContent = 'Não salvou. Tente de novo.'; erro.hidden = false; return; }
    resumoFerias(novo);
    avisar(novo.ferias ? 'Pronto: o site está em modo férias.' : 'Pronto: o site voltou a receber pedidos.');
  });

  async function abrir() {
    const { data } = await sb.auth.getSession();
    if (!data.session) { $('[data-sair]').hidden = true; tela('login'); return; }
    if (!(await souDaLoja())) {
      await sb.auth.signOut();
      tela('login');
      const e = $('#form-login .erro');
      e.textContent = 'Esta conta não tem acesso ao painel. Peça para liberar o e-mail como conta da loja.';
      e.hidden = false;
      return;
    }
    $('[data-sair]').hidden = false;
    tela('pedidos');
    carregar();
    carregarFerias();
    carregarSabores();
    clearInterval(timer);
    timer = setInterval(() => { if (!document.hidden) carregar(); }, 30000);
  }

  $('#form-login').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, erro = f.querySelector('.erro'), botao = f.querySelector('[type="submit"]');
    erro.hidden = true;
    botao.disabled = true;
    const { error } = await sb.auth.signInWithPassword({ email: f.elements.email.value.trim(), password: f.elements.senha.value });
    botao.disabled = false;
    if (error) {
      erro.textContent = /invalid login/i.test(error.message) ? 'E-mail ou senha não conferem.' : 'Não deu certo agora. Tente de novo.';
      erro.hidden = false;
      return;
    }
    f.reset();
    abrir();
  });
  $('[data-sair]').addEventListener('click', async () => { clearInterval(timer); await sb.auth.signOut(); abrir(); });
  $('[data-atualizar]').addEventListener('click', carregar);
  $('[data-busca]').addEventListener('input', desenhar);
  $$('[data-status]').forEach(b => b.addEventListener('click', () => {
    status = b.dataset.status;
    $$('[data-status]').forEach(x => x.setAttribute('aria-selected', String(x === b)));
    $('[data-dica]').hidden = status !== 'aguardando';
    carregar();
  }));
  $('.pedidos-lista').addEventListener('click', e => {
    const copiar = e.target.closest('[data-copiar-entrega]');
    if (copiar) { copiarEntregador(pedidos.find(p => String(p.id) === copiar.dataset.copiarEntrega)); return; }
    const b = e.target.closest('[data-mudar]');
    if (b) mudar(Number(b.dataset.id), b.dataset.mudar, b);
  });

  abrir();
})();
