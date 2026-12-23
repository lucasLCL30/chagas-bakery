/* Cookie de verdade abrindo no topo.
   Cada sabor tem uma folha de imagens em img/abertura/ com os quadros do vídeo em grade,
   do cookie fechado (primeiro) ao aberto (último). A lista fica em js/loja.js, em "abertura". */
(function (g) {
  'use strict';
  const FOLGA = 6;          // px que o dedo anda antes de contar como arraste
  const CURSO = 0.32;       // parte da largura que abre o cookie por inteiro
  const ESPERA = 20000;     // ms até desistir da folha e ficar com a foto

  // p vai de 0 (fechado) a 1 (aberto)
  function quadroDe(p, total) {
    return Math.max(0, Math.min(total - 1, Math.round(p * (total - 1))));
  }
  function celula(i, colunas, lado) {
    return { x: (i % colunas) * lado, y: Math.floor(i / colunas) * lado };
  }
  function pDaDistancia(dx, largura) {
    return Math.max(0, Math.min(1, (Math.abs(dx) - FOLGA) / (largura * CURSO)));
  }

  // sabores do topo, na ordem da lista; quem saiu do cardápio é ignorado
  function topo(lista, sabores) {
    const escolhidos = (lista || []).map(a => sabores.find(s => s.id === a.id)).filter(Boolean);
    if (escolhidos.length) return escolhidos;
    const destaques = sabores.filter(s => s.destaque);
    return destaques.length ? destaques : sabores.slice(0, 1);
  }

  // um quadro dentro do círculo da toalhinha
  function pintar(ctx, px, margem, quadro) {
    const d = px * (1 - 2 * margem);
    ctx.save();
    ctx.beginPath();
    ctx.arc(px / 2, px / 2, d / 2 + 0.5, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(quadro, px * margem, px * margem, d, d);
    ctx.restore();
  }

  // separa a folha em quadros pequenos: desenhar direto da folha inteira trava o arraste
  async function separar(img, cfg) {
    const lado = img.naturalWidth / cfg.colunas, imagens = [];
    if (img.decode) await img.decode();
    const folha = window.createImageBitmap ? await createImageBitmap(img) : img;
    for (let i = 0; i < cfg.quadros; i++) {
      const { x, y } = celula(i, cfg.colunas, lado);
      if (window.createImageBitmap) { imagens.push(createImageBitmap(folha, x, y, lado, lado)); continue; }
      const c = document.createElement('canvas');
      c.width = c.height = lado;
      c.getContext('2d').drawImage(folha, -x, -y);
      imagens.push(c);
    }
    const prontas = await Promise.all(imagens);
    if (folha.close) folha.close();
    return { lado, imagens: prontas, desenhar(ctx, px, margem, p) { pintar(ctx, px, margem, prontas[quadroDe(p, prontas.length)]); }, soltar() { prontas.forEach(q => q.close && q.close()); } };
  }
  function carregar(cfg) {
    return new Promise((ok, falha) => {
      const img = new Image(), t = setTimeout(() => falha(new Error('demorou demais')), ESPERA);
      img.fetchPriority = 'high';
      img.onerror = () => { clearTimeout(t); falha(new Error('não carregou')); };
      img.onload = () => { clearTimeout(t); separar(img, cfg).then(ok, falha); };
      img.src = cfg.arquivo;
    });
  }

  g.AberturaReal = { FOLGA, quadroDe, celula, pDaDistancia, topo, carregar };
})(window);
