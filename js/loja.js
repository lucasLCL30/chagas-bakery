/* Textos e fotos que mudam com frequência. Edite só os valores entre aspas.
   O que ficar vazio ('' ou null) some do site ou mostra um texto neutro, sem quebrar nada. */
window.CHAGAS_LOJA = {

  // ===== 1. FOTOS =====
  // Coloque os arquivos na pasta img/fotos/ e escreva o nome aqui.
  // Enquanto a foto não existir, o site mostra o desenho do cookie.
  // fotosPartido: foto parada no topo, por sabor. Quem tiver foto aqui perde a animação de abrir o cookie.
  // fotos: a foto quadrada do sabor, usada nos cards, na caixa e na sacola.
  fotosPartido: {},
  fotos: {
    coffee: 'img/fotos/coffee.jpg',
    redvelvet: 'img/fotos/redvelvet.jpg',
    ninhonutella: 'img/fotos/ninhonutella.jpg',
    kinder: 'img/fotos/kinder.jpg',
    triplo: 'img/fotos/triplo.jpg',
    nutella: 'img/fotos/nutella.jpg',
    chocolatissimo: 'img/fotos/chocolatissimo.jpg',
    sonhodevalsa: 'img/fotos/sonhodevalsa.jpg',
    biscoff: 'img/fotos/biscoff.jpg',
    camafeu: 'img/fotos/camafeu.jpg',
    nyc: 'img/fotos/nyc.jpg',
    americano: 'img/fotos/americano.jpg'
  },

  // ===== 2. MAIS PEDIDOS E SELOS =====
  // De 4 a 6 sabores, na ordem em que aparecem.
  maisPedidos: ['coffee', 'redvelvet', 'ninhonutella', 'kinder', 'triplo'],
  // Selo em cima do sabor: 'Mais pedido', 'Novo' ou 'Edição limitada'.
  // (O sabor marcado como "edição especial" no painel já ganha o selo 'Edição limitada'.)
  selos: {
    coffee: 'Mais pedido'
  },

  // ===== 3. BANNER DO TOPO (Natal, Páscoa, verão...) =====
  banner: {
    ligado: true,
    texto: 'Chocotone de cookie: encomendas abertas para o Natal',
    link: '#encomendas',
    botao: 'Encomendar'
  },

  // ===== 3. ENCOMENDAS =====
  // precoAPartir: número (ex.: 120) ou null. antecedencia: texto (ex.: '48h') ou ''.
  // foto: 'img/fotos/arquivo.jpg' ou ''. Sem foto, aparece um desenho.
  encomendas: [
    { id: 'cookietonie', nome: 'Cookietonie', desc: 'Nosso chocotone de cookie, para a ceia e para presentear.', precoAPartir: 10, antecedencia: '', foto: '', desenho: 'triplo' },
    { id: 'tortas', nome: 'Tortas', desc: 'Torta de cookie para aniversário e comemorações.', precoAPartir: 10, antecedencia: '', foto: '', desenho: 'nutella' },
    { id: 'mini', nome: 'Mini cookies', desc: 'Pequenos, para festas, eventos e mesas de doces.', precoAPartir: 10, antecedencia: '', foto: '', desenho: 'americano' },
    { id: 'presente', nome: 'Caixas para presente e empresas', desc: 'Caixas montadas para presentear clientes, equipes e amigos.', precoAPartir: 10, antecedencia: '', foto: '', desenho: 'redvelvet' }
  ],

  // ===== 5. INFORMAÇÕES PRÁTICAS =====
  // Deixe '' no que ainda não decidiu: aparece "combinamos pelo WhatsApp".
  info: {
    bairros: '',
    taxa: '',
    horarios: '',
    pagamento: 'Pix, cartão (por link ou na maquininha) e dinheiro',
    retirada: ''
  }
};
