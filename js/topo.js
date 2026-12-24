/* O que aparece antes de tudo: a faixa do topo e a abertura, com fotos e vídeos dos cookies se revezando.
   A lista fica em js/loja.js, em "topo". Os arquivos ficam em img/topo/:
   ID-pc e ID-cel, um jogo para o computador (em pé) e outro para o celular (mais de perto).
   Foto = .webp; vídeo = .mp4 e .webp (o último quadro, para quando o vídeo não abre). */
(function (g) {
  'use strict';
  const L = g.CHAGAS_LOJA || {}, CADA = 4, FOTO = 2.6, DESISTE = 6000;
  const $ = s => document.querySelector(s);
  const curto = nome => nome.replace(/ \(.*\)$/, ''); // 'NYC (New York City)' não cabe na linha do nome

  // 4 fotos e 4 vídeos por visita, alternados; a visita seguinte pega os próximos da lista
  function mistura(lista, visita) {
    const tira = video => {
      const l = lista.filter(c => !!c.video === video);
      return Array.from({ length: Math.min(CADA, l.length) }, (_, i) => l[(visita * CADA + i) % l.length]);
    };
    const fotos = tira(false), videos = tira(true), r = [];
    for (let i = 0; i < CADA; i++) r.push(fotos[i], videos[i]);
    return r.filter(Boolean);
  }

  function faixa() {
    const b = L.banner || {}, el = $('.faixa-sazonal'), a = $('[data-banner-link]');
    if (!b.ligado || !b.texto) return;
    $('[data-banner-texto]').textContent = b.texto;
    if (b.link && b.botao) { a.href = b.link; a.textContent = b.botao; } else a.remove();
    el.hidden = false;
    medir(el, '--faixa');
  }
  // a abertura ocupa o que sobra da tela embaixo da faixa e do cabeçalho
  function medir(el, nome) {
    const f = () => document.documentElement.style.setProperty(nome, el.offsetHeight + 'px');
    f();
    if ('ResizeObserver' in g) new ResizeObserver(f).observe(el);
  }

  let cardapio = () => {};
  function abrir() {
    medir($('.topo'), '--topo');
    const palco = $('.palco'), trilho = $('.trilho'), nome = $('.palco .nome'), pausa = $('.pausa');
    const lista = L.topo || [], cenas = mistura(lista, g.VISITA || 0);
    if (!cenas.length) return;
    const largo = g.LARGO || g.matchMedia('(min-width: 900px)'); // a mesma medida do css/style.css
    const arquivo = (c, fim) => `img/topo/${c.arquivo || c.id}-${largo.matches ? 'pc' : 'cel'}.${fim}`;
    const tamanho = e => { e.width = 696; e.height = largo.matches ? 928 : 766; };
    const rede = navigator.connection || {}, quieto = g.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // internet fraca, economia de dados ou movimento reduzido: o vídeo vira a foto do cookie aberto
    const soFoto = quieto || rede.saveData || /2g/.test(rede.effectiveType || ''), auto = !quieto && !rede.saveData;
    let atual = 0, pedido = 0, pausado = false, escondido = false, comCardapio = false;
    palco.classList.toggle('auto', auto);

    const rotular = c => c.barra.setAttribute('aria-label', c.nome + (c.video && !soFoto ? ', vídeo' : ', foto'));
    function novaBarra(c) {
      const b = c.barra = document.createElement('button');
      b.type = 'button';
      b.addEventListener('click', e => { e.stopPropagation(); ir(cenas.indexOf(c)); });
      rotular(c);
      return b;
    }
    function mostrarNome(c) {
      nome.querySelector('b').textContent = curto(c.nome);
      nome.href = comCardapio ? '#sabor-' + c.id : '#sabores';
    }

    function montarFoto(c) {
      const i = new Image();
      i.alt = c.alt; tamanho(i);
      if (c.foco) i.style.objectPosition = c.foco;
      if (c === cenas[0]) i.fetchPriority = 'high';
      c.filme = null;
      c.el.replaceChildren(i);
      i.src = arquivo(c, 'webp');
      return i.decode().catch(() => { /* sem foto fica só o fundo e o nome */ });
    }
    function preparar(c) {
      if (c.pronta) return c.pronta;
      c.el = document.createElement('div');
      c.el.className = 'cena';
      palco.prepend(c.el);
      if (!c.video || soFoto) return (c.pronta = montarFoto(c));
      const v = c.filme = document.createElement('video');
      v.muted = true; v.setAttribute('muted', ''); v.playsInline = true; v.preload = 'auto'; tamanho(v); v.tabIndex = -1;
      if (c.foco) v.style.objectPosition = c.foco;
      v.setAttribute('role', 'img'); v.setAttribute('aria-label', c.alt);
      c.el.append(v);
      return (c.pronta = new Promise(pronto => {
        // iPhone com pouca bateria nem carrega o vídeo: depois de um tempo, fica a foto
        const trocar = () => { clearTimeout(t); pronto(c.filme === v ? montarFoto(c) : null); }, t = setTimeout(trocar, DESISTE);
        v.addEventListener('canplaythrough', () => { clearTimeout(t); pronto(); }, { once: true });
        v.addEventListener('error', trocar, { once: true });
        v.src = arquivo(c, 'mp4');
        v.load();
      }));
    }

    function correr() {
      const para = pausado || escondido, v = cenas[atual].filme;
      palco.classList.toggle('parado', para);
      if (v && !v.ended) { if (para) v.pause(); else v.play().catch(() => { /* fica no quadro atual */ }); }
    }
    async function ir(i) {
      const vez = ++pedido;
      i = (i + cenas.length) % cenas.length;
      const c = cenas[i];
      await preparar(c);
      if (vez !== pedido) return; // a pessoa já pediu outra
      if (c.filme) {
        c.filme.currentTime = pausado ? c.video - 0.1 : 0; // pausado: mostra o cookie já aberto
        try { await c.filme.play(); } catch (e) { if (e.name === 'NotAllowedError') await montarFoto(c); }
        if (vez !== pedido) return;
      }
      if (cenas[atual] !== c && cenas[atual].filme) cenas[atual].filme.pause();
      palco.querySelectorAll('.cena').forEach(el => el.classList.remove('vista', 'anda'));
      cenas.forEach((o, k) => { o.barra.className = k < i ? 'foi' : ''; o.barra.removeAttribute('aria-current'); });
      void c.barra.offsetWidth; // recomeça a barrinha
      atual = i;
      palco.style.setProperty('--t', (c.filme ? c.video + 0.5 : FOTO) + 's');
      c.el.classList.add('vista');
      c.barra.setAttribute('aria-current', 'true');
      mostrarNome(c);
      palco.dataset.cena = c.id;
      c.barra.classList.add(auto ? 'anda' : 'cheia');
      if (auto && !c.filme) c.el.classList.add('anda');
      correr();
      if (auto) preparar(cenas[(i + 1) % cenas.length]);
    }

    // quando o cardápio chega: sabor que saiu ou esgotou dá lugar a outro da lista
    cardapio = sabores => {
      const venda = {};
      sabores.forEach(s => { if (s.disponivel !== false) venda[s.id] = s; });
      if (!lista.some(c => venda[c.id])) return;
      comCardapio = true;
      const vendo = cenas[atual], trocou = !venda[vendo.id];
      for (let i = cenas.length - 1; i >= 0; i--) {
        const c = cenas[i];
        if (venda[c.id]) continue;
        const outra = lista.find(o => venda[o.id] && !cenas.includes(o) && !!o.video === !!c.video);
        if (c.el) { c.el.remove(); c.pronta = null; c.filme = null; }
        if (outra) { cenas[i] = outra; c.barra.replaceWith(novaBarra(outra)); } else { cenas.splice(i, 1); c.barra.remove(); }
      }
      cenas.forEach(c => { c.nome = venda[c.id].nome; rotular(c); });
      if (trocou) { atual = Math.min(atual, cenas.length - 1); ir(atual); } else { atual = cenas.indexOf(vendo); mostrarNome(vendo); }
    };

    cenas.forEach(c => trilho.append(novaBarra(c)));
    preparar(cenas[0]);
    cenas[0].el.classList.add('vista');
    mostrarNome(cenas[0]);

    trilho.addEventListener('animationend', () => ir(atual + 1));
    nome.addEventListener('click', e => e.stopPropagation());
    pausa.addEventListener('click', e => {
      e.stopPropagation();
      pausado = !pausado;
      pausa.setAttribute('aria-pressed', String(pausado));
      correr();
    });

    // toque passa para a próxima; arrastar para o lado vai e volta
    let x0 = 0, y0 = 0, arrastou = false;
    palco.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; arrastou = false; }, { passive: true });
    palco.addEventListener('touchend', e => {
      const x = e.changedTouches[0].clientX - x0, y = e.changedTouches[0].clientY - y0;
      if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.4) { arrastou = true; ir(atual + (x < 0 ? 1 : -1)); }
    }, { passive: true });
    palco.addEventListener('click', () => { if (!arrastou) ir(atual + 1); arrastou = false; });

    // a janela mudou de largura (ou o tablet virou): troca para o outro jogo de imagens sem apagar a que está na tela
    largo.addEventListener('change', async () => {
      const velhas = cenas.filter(c => c.el).map(c => c.el);
      cenas.forEach(c => { if (c.filme) c.filme.pause(); c.el = c.pronta = c.filme = null; });
      await ir(atual);
      velhas.forEach(e => e.remove());
    });

    // fora da tela ou em outra aba: para tudo
    let longe = false;
    const ver = () => { escondido = longe || document.hidden; correr(); };
    if ('IntersectionObserver' in g) new IntersectionObserver(l => { longe = l[l.length - 1].intersectionRatio < 0.25; ver(); }, { threshold: [0, 0.25, 0.5] }).observe(palco);
    document.addEventListener('visibilitychange', ver);
    // só começa depois da página pronta, para não atrasar a primeira foto
    if (document.readyState === 'complete') ir(0); else g.addEventListener('load', () => { if (!pedido) ir(0); });
  }

  g.Topo = { mistura, faixa, abrir, cardapio: s => cardapio(s) };
})(window);
