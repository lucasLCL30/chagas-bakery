/* Catálogo do site. Com o Supabase ligado, vem do painel da loja (aba Cardápio).
   Sem ele, pode vir de uma planilha do Google (publicada como CSV).
   Se js/config.js tiver catalogoCSV, o site lê a planilha toda vez que abre:
   tirou um sabor, mudou preço ou zerou a quantidade lá, muda aqui.
   Aceita os nomes de coluna em português e também os do formato da Meta
   (id, title, description, availability, price, image_link, quantity_to_sell_on_facebook),
   para a mesma planilha servir de fonte ao catálogo do WhatsApp.
   Sem planilha (ou se ela não abrir), o site usa a lista de sabores do app.js. */
(function (g) {
  'use strict';
  const cfg = g.CHAGAS_CONFIG || {};

  function lerCSV(texto) {
    const linhas = [];
    let campo = '', linha = [], aspas = false;
    texto = texto.replace(/^﻿/, '');
    // o separador é o que aparece na primeira linha: vírgula (Google) ou ponto e vírgula (Excel em português)
    const primeira = texto.split(/\r?\n/)[0];
    const sep = (primeira.match(/;/g) || []).length > (primeira.match(/,/g) || []).length ? ';' : ',';
    for (let i = 0; i < texto.length; i++) {
      const c = texto[i];
      if (aspas) {
        if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
        else if (c === '"') aspas = false;
        else campo += c;
      } else if (c === '"') aspas = true;
      else if (c === sep) { linha.push(campo); campo = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && texto[i + 1] === '\n') i++;
        linha.push(campo); campo = '';
        if (linha.some(v => v.trim())) linhas.push(linha);
        linha = [];
      } else campo += c;
    }
    linha.push(campo);
    if (linha.some(v => v.trim())) linhas.push(linha);
    return linhas;
  }

  const semAcento = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const slug = s => semAcento(s).replace(/[^a-z0-9]+/g, '');
  const sim = v => ['sim', 's', 'yes', 'x', '1', 'true', 'verdadeiro', 'in stock', 'disponivel', 'em estoque'].includes(semAcento(v));
  const nao = v => ['nao', 'n', 'no', '0', 'false', 'falso', 'out of stock', 'esgotado', 'indisponivel'].includes(semAcento(v));
  function numero(v) {
    let t = String(v || '').replace(/[^\d,.\-]/g, '');
    if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
    const n = parseFloat(t);
    return Number.isFinite(n) ? n : null;
  }
  // nome da coluna na planilha -> campo do site
  const COLUNAS = {
    id: 'id', codigo: 'id',
    nome: 'nome', sabor: 'nome', title: 'nome',
    descricao: 'desc', description: 'desc',
    preco: 'preco', price: 'preco', valor: 'preco',
    disponivel: 'disponivel', availability: 'disponivel', estoque: 'disponivel',
    quantidade: 'quantidade', quantity_to_sell_on_facebook: 'quantidade', inventory: 'quantidade',
    foto: 'foto', image_link: 'foto', imagem: 'foto',
    destaque: 'destaque', especial: 'especial', 'edicao especial': 'especial', caixa: 'caixa', ifood: 'ifood', 'preco ifood': 'ifood'
  };

  function montar(linhas) {
    if (linhas.length < 2) return null;
    const cab = linhas[0].map(h => COLUNAS[semAcento(h)] || null);
    if (!cab.includes('nome')) return null;
    const itens = [];
    linhas.slice(1).forEach(l => {
      const r = {};
      cab.forEach((campo, i) => { if (campo && l[i] != null && String(l[i]).trim() !== '') r[campo] = String(l[i]).trim(); });
      if (!r.nome) return;
      const preco = numero(r.preco);
      if (preco == null) return;
      const item = { id: r.id ? slug(r.id) : slug(r.nome), nome: r.nome, preco };
      if (r.desc) item.desc = r.desc;
      const qtd = numero(r.quantidade);
      if (qtd != null) item.quantidade = qtd;
      if ((r.disponivel && nao(r.disponivel)) || (qtd != null && qtd <= 0)) item.disponivel = false;
      if (r.foto && /^https:\/\//i.test(r.foto)) item.foto = r.foto;
      if (r.destaque != null) item.destaque = sim(r.destaque);
      if (r.especial != null && sim(r.especial)) item.especial = true;
      if (r.caixa != null && nao(r.caixa)) item.caixa = false;
      const ifood = numero(r.ifood);
      if (ifood != null) item.ifood = ifood;
      itens.push(item);
    });
    return itens.length ? itens : null;
  }

  // cardápio do painel
  async function carregarBanco() {
    if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) return null;
    const ctrl = g.AbortController ? new AbortController() : null;
    const t = setTimeout(() => ctrl && ctrl.abort(), 5000);
    try {
      const r = await fetch(cfg.supabaseUrl.replace(/\/$/, '') + '/rest/v1/sabores?select=*&situacao=neq.fora&order=ordem,nome', {
        headers: { apikey: cfg.supabaseAnonKey }, cache: 'no-store', signal: ctrl && ctrl.signal
      });
      if (!r.ok) return null;
      const limpo = s => String(s || '').replace(/[<>]/g, '');
      const itens = (await r.json()).map(s => {
        const item = { id: s.id, nome: limpo(s.nome), preco: Number(s.preco), desc: limpo(s.descricao), destaque: s.destaque, especial: s.especial };
        if (s.quantidade != null) item.quantidade = s.quantidade;
        if (s.situacao === 'esgotado' || s.quantidade === 0) item.disponivel = false;
        if (!s.caixa) item.caixa = false;
        return item;
      });
      return itens.length ? itens : null;
    } catch (e) {
      return null;
    } finally {
      clearTimeout(t);
    }
  }

  async function carregar() {
    const doBanco = await carregarBanco();
    if (doBanco) return doBanco;
    if (!cfg.catalogoCSV) return null;
    const ctrl = g.AbortController ? new AbortController() : null;
    const t = setTimeout(() => ctrl && ctrl.abort(), 5000);
    try {
      const r = await fetch(cfg.catalogoCSV, { cache: 'no-store', signal: ctrl && ctrl.signal });
      if (!r.ok) return null;
      return montar(lerCSV(await r.text()));
    } catch (e) {
      return null;
    } finally {
      clearTimeout(t);
    }
  }

  // confere quais fotos de js/loja.js já existem; as que faltam ficam com o desenho
  function verificarFotos() {
    const loja = g.CHAGAS_LOJA || {};
    const urls = new Set();
    [loja.fotos, loja.fotosPartido].forEach(m => Object.values(m || {}).forEach(u => u && urls.add(u)));
    (loja.encomendas || []).forEach(e => e.foto && urls.add(e.foto));
    const ok = new Set();
    return Promise.all(Array.from(urls).map(u => new Promise(fim => {
      const img = new Image(), t = setTimeout(fim, 4000);
      img.onload = () => { ok.add(u); clearTimeout(t); fim(); };
      img.onerror = () => { clearTimeout(t); fim(); };
      img.src = u;
    }))).then(() => { g.CHAGAS_FOTOS_OK = ok; });
  }

  g.ChagasCatalogo = { lerCSV, montar };
  Promise.all([carregar(), verificarFotos()]).then(([itens]) => {
    g.CHAGAS_CATALOGO = itens;
    const s = document.createElement('script');
    s.src = 'js/app.js';
    document.body.appendChild(s);
  });
})(window);
