/* Cartão fidelidade: conversa com o Supabase (modo real) ou guarda no aparelho (modo demonstração).
   As duas versões têm as mesmas funções, então o resto do site não precisa saber qual está ativa. */
(function (g) {
  'use strict';
  const META = 10;
  const cfg = g.CHAGAS_CONFIG || {};
  const temConfig = !!(cfg.supabaseUrl && cfg.supabaseAnonKey);
  const online = temConfig && !!(g.supabase && g.supabase.createClient);

  function erroEmPortugues(e) {
    const m = String((e && e.message) || e || '');
    if (/invalid login credentials/i.test(m)) return 'E-mail ou senha não conferem.';
    if (/email not confirmed/i.test(m)) return 'Falta confirmar o e-mail. Abra o link que enviamos para você e tente de novo.';
    if (/already registered|already been registered|user already exists/i.test(m)) return 'Este e-mail já tem cadastro. Use "Já tenho cadastro".';
    if (/password/i.test(m) && /(least|short|weak)/i.test(m)) return 'A senha precisa ter pelo menos 6 caracteres.';
    if (/rate limit|too many/i.test(m)) return 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.';
    if (/fetch|network|failed to/i.test(m)) return 'Sem conexão com o servidor. Confira a internet e tente de novo.';
    return 'Não deu certo agora. Tente de novo em instantes.';
  }
  const falha = e => { throw new Error(erroEmPortugues(e)); };

  // ---------- modo real: Supabase ----------
  function criarOnline() {
    const sb = g.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
    let perfilCache = null;

    async function perfil(user) {
      if (perfilCache && perfilCache.id === user.id) return perfilCache.conta;
      const { data } = await sb.from('perfis').select('nome, sobrenome, email').eq('id', user.id).maybeSingle();
      const meta = user.user_metadata || {};
      const conta = {
        nome: (data && data.nome) || meta.nome || '',
        sobrenome: (data && data.sobrenome) || meta.sobrenome || '',
        email: (data && data.email) || user.email || ''
      };
      perfilCache = { id: user.id, conta };
      return conta;
    }

    return {
      modo: 'online',
      META,
      cliente: sb,
      async sessao() {
        const { data } = await sb.auth.getSession();
        const user = data && data.session && data.session.user;
        return user ? perfil(user) : null;
      },
      async cadastrar({ nome, sobrenome, email, senha }) {
        const volta = g.location.protocol.indexOf('http') === 0 ? g.location.href.split('#')[0] : undefined;
        const { data, error } = await sb.auth.signUp({
          email, password: senha,
          options: { data: { nome, sobrenome }, emailRedirectTo: volta }
        });
        if (error) falha(error);
        // quando o Supabase devolve usuário sem identidades, o e-mail já existia
        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          throw new Error('Este e-mail já tem cadastro. Use "Já tenho cadastro".');
        }
        if (!data.session) return { confirmar: true };
        return { conta: await perfil(data.user) };
      },
      async entrar(email, senha) {
        const { data, error } = await sb.auth.signInWithPassword({ email, password: senha });
        if (error) falha(error);
        return perfil(data.user);
      },
      async sair() {
        perfilCache = null;
        await sb.auth.signOut();
      },
      async cartao() {
        const { data, error } = await sb.rpc('meu_cartao');
        if (error) falha(error);
        const c = (Array.isArray(data) ? data[0] : data) || {};
        return {
          carimbos: c.carimbos || 0,
          brinde: !!c.brinde,
          aguardando: c.aguardando || 0,
          brindeAguardando: !!c.brinde_aguardando
        };
      },
      async registrarPedido({ codigo, resumo, total, brinde, itens, nome }) {
        const { error } = await sb.rpc('registrar_pedido', {
          p_codigo: codigo, p_resumo: resumo, p_total: total, p_brinde: !!brinde, p_itens: itens || {}, p_nome: nome || ''
        });
        if (error) falha(error);
      },
      aoMudar(fn) {
        sb.auth.onAuthStateChange(evento => {
          if (evento === 'SIGNED_OUT') perfilCache = null;
          if (evento === 'SIGNED_IN' || evento === 'SIGNED_OUT') setTimeout(fn, 0);
        });
      }
    };
  }

  // ---------- modo demonstração: tudo neste aparelho ----------
  function criarLocal() {
    const CHAVE = 'chagas-fidelidade-v1';
    const ler = () => {
      const padrao = { conta: null, logado: false, pedidos: 0, brinde: false };
      try { return Object.assign(padrao, JSON.parse(localStorage.getItem(CHAVE)) || {}); } catch (e) { return padrao; }
    };
    const gravar = s => { try { localStorage.setItem(CHAVE, JSON.stringify(s)); } catch (e) { /* modo privado */ } };
    async function resumoSenha(s) {
      const texto = 'chagas:' + s;
      if (g.crypto && crypto.subtle && g.TextEncoder) {
        const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
        return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('');
      }
      let h = 2166136261;
      for (let i = 0; i < texto.length; i++) { h ^= texto.charCodeAt(i); h = Math.imul(h, 16777619); }
      return 'f' + (h >>> 0).toString(16);
    }
    const publica = c => (c ? { nome: c.nome, sobrenome: c.sobrenome, email: c.email } : null);

    return {
      modo: 'local',
      META,
      async sessao() { const s = ler(); return s.logado ? publica(s.conta) : null; },
      async cadastrar({ nome, sobrenome, email, senha }) {
        const s = ler();
        const outraPessoa = !s.conta || s.conta.email.toLowerCase() !== email.toLowerCase();
        s.conta = { nome, sobrenome, email, senha: await resumoSenha(senha) };
        if (outraPessoa) { s.pedidos = 0; s.brinde = false; }
        s.logado = true;
        gravar(s);
        return { conta: publica(s.conta) };
      },
      async entrar(email, senha) {
        const s = ler();
        const ok = !!s.conta && s.conta.email.toLowerCase() === email.toLowerCase() && s.conta.senha === await resumoSenha(senha);
        if (!ok) throw new Error('E-mail ou senha não conferem. Se ainda não tem cadastro, use "Criar cadastro".');
        s.logado = true;
        gravar(s);
        return publica(s.conta);
      },
      async sair() { const s = ler(); s.logado = false; gravar(s); },
      async cartao() {
        const s = ler();
        return { carimbos: s.brinde ? META - 1 : s.pedidos, brinde: s.brinde, aguardando: 0, brindeAguardando: false };
      },
      // na demonstração o pedido já conta na hora (no modo real, só quando a loja confirma)
      async registrarPedido({ brinde }) {
        const s = ler();
        if (brinde && s.brinde) { s.brinde = false; s.pedidos = 0; }
        else { s.pedidos++; if (s.pedidos >= META - 1) s.brinde = true; }
        gravar(s);
      },
      aoMudar() { /* nada a observar */ }
    };
  }

  // configurado, mas a biblioteca não carregou (sem internet): avisa em vez de cair na demonstração
  function criarFora() {
    const semRede = async () => { throw new Error('Sem conexão com o servidor. Confira a internet e tente de novo.'); };
    return {
      modo: 'online', META,
      async sessao() { return null; },
      cadastrar: semRede, entrar: semRede, registrarPedido: semRede, cartao: semRede,
      async sair() {}, aoMudar() {}
    };
  }

  g.Fidelidade = online ? criarOnline() : temConfig ? criarFora() : criarLocal();
  g.Fidelidade.configFaltando = !temConfig;
  g.Fidelidade.semBiblioteca = temConfig && !online;
})(window);
