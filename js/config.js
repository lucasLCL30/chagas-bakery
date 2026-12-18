/* Configurações do site. O que estiver vazio fica desligado, e o site funciona do mesmo jeito.
   Passo a passo de cada item: GUIA-CATALOGO-E-PAGAMENTO.md e FIDELIDADE-PASSO-A-PASSO.md */
window.CHAGAS_CONFIG = {
  // Cartão fidelidade (Supabase > Project Settings > API)
  //  - supabaseUrl: o "Project URL"
  //  - supabaseAnonKey: a chave "Publishable" (sb_publishable_...) ou a antiga "anon public".
  //    Ela é pública e pode ficar no site. NUNCA coloque aqui a "Secret" nem a "service_role".
  supabaseUrl: 'https://lgladelhigxcrzaihrmp.supabase.co',
  supabaseAnonKey: 'sb_publishable_Vwhvp2n-ssUXGVHWWC2r_w_8Y-kkchs',

  // Catálogo: link da planilha do Google publicada como CSV
  // (Arquivo > Compartilhar > Publicar na Web > a aba do catálogo > "Valores separados por vírgula (.csv)")
  catalogoCSV: '',

  // Pix: quando o cliente escolhe Pix, o site mostra o QR code e o "copia e cola" com o valor
  //  - pixChave: CPF/CNPJ só números, e-mail, celular como +5513999999999, ou chave aleatória
  //  - pixNome: nome de quem recebe (como aparece no banco), até 25 letras
  //  - pixCidade: cidade de quem recebe, até 15 letras
  pixChave: '+5513981875352',
  pixNome: 'Chagas Bakery',
  pixCidade: 'Guaruja',

  // Modo férias. Com o Supabase ligado, use o botão "Férias" do painel (não precisa mexer aqui).
  // Sem o Supabase: ligado: true e a data de volta no formato 'AAAA-MM-DD'.
  // No dia da volta o site reabre sozinho.
  ferias: { ligado: false, volta: '', mensagem: '' }
};
