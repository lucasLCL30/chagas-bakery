/* Modo férias: mostra um aviso grande e trava o envio de pedidos até o dia da volta.
   Lê do Supabase (botão "Férias" do painel) e, se não houver Supabase, do js/config.js. */
(function () {
  'use strict';
  const cfg = window.CHAGAS_CONFIG || {};
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hoje = () => new Date().toLocaleDateString('sv-SE'); // AAAA-MM-DD no fuso do celular

  function diaPorExtenso(iso) {
    const [a, m, d] = iso.split('-').map(Number);
    return new Date(a, m - 1, d).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  async function lerEstado() {
    if (cfg.supabaseUrl && cfg.supabaseAnonKey) {
      try {
        const r = await fetch(cfg.supabaseUrl.replace(/\/$/, '') + '/rest/v1/loja?id=eq.1&select=ferias,volta,mensagem', {
          headers: { apikey: cfg.supabaseAnonKey }, cache: 'no-store'
        });
        if (r.ok) {
          const [l] = await r.json();
          if (l) return { ligado: l.ferias, volta: l.volta || '', mensagem: l.mensagem || '' };
        }
      } catch (e) { /* sem internet: usa o config */ }
    }
    return cfg.ferias || {};
  }

  function mostrar(estado) {
    const volta = estado.volta ? diaPorExtenso(estado.volta) : '';
    const quando = volta ? `Voltamos ${volta}.` : 'Voltamos em breve.';
    window.ChagasFerias = { ativo: true, aviso: `Estamos de férias. ${quando} Até lá, não recebemos pedidos pelo site.` };

    const faixa = document.createElement('div');
    faixa.className = 'ferias-faixa';
    faixa.innerHTML = `<strong>Estamos de férias.</strong> ${esc(quando)} <button type="button" class="link">Ver aviso</button>`;
    document.body.prepend(faixa);

    const tela = document.createElement('div');
    tela.className = 'ferias';
    tela.setAttribute('role', 'dialog');
    tela.setAttribute('aria-modal', 'true');
    tela.setAttribute('aria-labelledby', 'ferias-titulo');
    tela.innerHTML = `
      <div class="ferias-cartao">
        <h2 id="ferias-titulo">Estamos de férias!</h2>
        <p class="ferias-volta">${volta ? `Voltamos <strong>${esc(volta)}</strong>.` : 'Voltamos em breve.'}</p>
        ${estado.mensagem ? `<p class="ferias-msg">${esc(estado.mensagem)}</p>` : ''}
        <p class="ferias-nota">Até lá, o site não recebe pedidos. Você pode olhar o cardápio à vontade.</p>
        <div class="ferias-acoes">
          <a class="btn btn-principal" href="https://instagram.com/chagasbakery" target="_blank" rel="noopener">Acompanhar no Instagram</a>
          <button class="btn btn-secundario" type="button" data-fechar>Ver o cardápio</button>
        </div>
      </div>`;
    document.body.append(tela);
    document.documentElement.classList.add('em-ferias');

    const fechar = () => { tela.hidden = true; document.documentElement.classList.remove('ferias-aberto'); };
    const abrir = () => { tela.hidden = false; document.documentElement.classList.add('ferias-aberto'); tela.querySelector('[data-fechar]').focus(); };
    tela.querySelector('[data-fechar]').addEventListener('click', fechar);
    tela.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
    faixa.querySelector('button').addEventListener('click', abrir);
    abrir();
  }

  lerEstado().then(estado => {
    if (estado && estado.ligado && (!estado.volta || hoje() < estado.volta)) mostrar(estado);
  });
})();
