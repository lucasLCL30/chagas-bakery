/* Textos e fotos que mudam com frequência. Edite só os valores entre aspas.
   O que ficar vazio ('' ou null) some do site ou mostra um texto neutro, sem quebrar nada. */
window.CHAGAS_LOJA = {

  // ===== 1. FOTOS =====
  // Coloque os arquivos na pasta img/fotos/ e escreva o nome aqui.
  // Enquanto a foto não existir, o site mostra o desenho do cookie.
  // fotos: a foto quadrada do sabor, usada nos cards, na caixa e na sacola.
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
    americano: 'img/fotos/americano.jpg',
    ninho: 'img/fotos/ninho.jpg',
    nutellacrocante: 'img/fotos/nutellacrocante.jpg',
    kinderbueno: 'img/fotos/kinderbueno.jpg',
    kinderbuenowhite: 'img/fotos/kinderbuenowhite.jpg',
    napolitano: 'img/fotos/napolitano.jpg',
    brigadeiro: 'img/fotos/brigadeiro.jpg',
    ovomaltine: 'img/fotos/ovomaltine.jpg',
    duo: 'img/fotos/duo.jpg',
    bichodepe: 'img/fotos/bichodepe.jpg',
    castanha: 'img/fotos/castanha.jpg',
    smore: 'img/fotos/smore.jpg',
    sorvete: 'img/fotos/sorvete.jpg',
    darkoreo: 'img/fotos/darkoreo.jpg',
    maracolate: 'img/fotos/maracolate.jpg',
    prestigio: 'img/fotos/prestigio.jpg',
    ourobranco: 'img/fotos/ourobranco.jpg',
    pistache: 'img/fotos/pistache.jpg',
    limao: 'img/fotos/limao.jpg',
    milhocomcoco: 'img/fotos/milhocomcoco.jpg'
  },

  // topo: as fotos e os vídeos da abertura. Cada visita mostra 4 fotos e 4 vídeos; a próxima pega os seguintes da lista.
  // Tem "video" (duração em segundos) = vídeo; não tem = foto. Os arquivos ficam em img/topo/ com o nome do id.
  // As fotos 1, 5 e 9 são as que abrem a página: se trocar, mude também no começo do index.html.
  // Sabor que sair do cardápio ou esgotar no painel some daqui sozinho.
  topo: [
    { id: 'sonhodevalsa', nome: 'Sonho de Valsa', alt: 'Cookie Sonho de Valsa aberto, com o creme esticando entre as duas metades' },
    { id: 'biscoff', nome: 'Biscoff', alt: 'Cookie com creme de Biscoff por cima e o biscoito' },
    { id: 'limao', nome: 'Limão', alt: 'Cookies de limão empilhados, com recheio cremoso escorrendo' },
    { id: 'coffee', nome: 'Coffee & Caramel', alt: 'Metade de um cookie Coffee & Caramel, com caramelo escorrendo' },
    { id: 'triplo', nome: 'Triplo Chocolate', alt: 'Cookie Triplo Chocolate aberto, com massa escura e recheio branco cremoso' },
    { id: 'castanha', nome: 'Castanha de Caju', alt: 'Cookie Castanha de Caju aberto, com recheio cremoso e pedaços de castanha' },
    { id: 'nyc', nome: 'NYC (New York City)', alt: 'Metades de cookie NYC empilhadas, com noz-pecã e gotas de chocolate' },
    { id: 'duo', nome: 'Duo', alt: 'Cookie Duo aberto, com recheio de chocolate e de chocolate branco' },
    { id: 'ovomaltine', nome: 'Ovomaltine', alt: 'Cookie Ovomaltine aberto, com recheio cremoso brilhando' },
    { id: 'ourobranco', nome: 'Ouro Branco', alt: 'Cookie Ouro Branco aberto, com o bombom partido e recheio cremoso' },
    { id: 'nutellacrocante', nome: 'Nutella Crocante', alt: 'Cookie Nutella Crocante inteiro, com Nutella e pedaços crocantes por cima' },
    { id: 'smore', nome: 'S’more', alt: 'Cookie S’more aberto, com o marshmallow esticando' },

    { id: 'redvelvet', nome: 'Red Velvet', video: 3.2, alt: 'Cookie Red Velvet sendo aberto, com recheio branco cremoso' },
    { id: 'kinder', nome: 'Kinder', video: 2.9, alt: 'Cookie Kinder sendo aberto, com recheio de chocolate escorrendo' },
    { id: 'americano', nome: 'Americano', video: 3.2, alt: 'Cookie Americano sendo aberto, com chocolate derretido' },
    { id: 'ninhonutella', nome: 'Ninho com Nutella', video: 3, alt: 'Cookie Ninho com Nutella sendo aberto, com Nutella e brigadeiro de Ninho' },
    { id: 'nutella', nome: 'Nutella', video: 3, alt: 'Cookie de Nutella sendo aberto, com o creme esticando entre as duas metades' },
    { id: 'camafeu', nome: 'Camafeu', video: 2.8, alt: 'Cookie Camafeu sendo aberto, com recheio de noz-pecã' },
    { id: 'pistache', nome: 'Pistache', video: 3, alt: 'Cookie de Pistache sendo aberto, com o recheio esticando' },
    { id: 'chocolatissimo', nome: 'Chocolatíssimo', video: 3, alt: 'Cookie Chocolatíssimo sendo aberto, com ganache brilhando' }
  ],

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
    texto: 'Cookie pie e mini cookies por encomenda: peça com 2 dias de antecedência',
    link: '#encomendas',
    botao: 'Encomendar'
  },

  // ===== 3. ENCOMENDAS =====
  // preco: texto pronto (ex.: 'R$ 10 a cada 6 unidades'), ou use precoAPartir: número (ex.: 120) ou null. antecedencia: texto (ex.: '48h') ou ''.
  // foto: 'img/fotos/arquivo.jpg' ou ''. Sem foto, aparece um desenho.
  encomendas: [
    { id: 'cookietonie', nome: 'Cookietone', desc: 'Nosso chocotone de cookie, para a ceia e para presentear.', precoAPartir: 55, antecedencia: '2 dias', foto: 'img/fotos/cookietonie.jpg', desenho: 'triplo' },
    { id: 'tortas', nome: 'Cookie pie', desc: 'Torta de cookie para aniversário e comemorações.', precoAPartir: 150, antecedencia: '2 dias', foto: '', desenho: 'nutella' },
    { id: 'mini', nome: 'Mini cookies', desc: 'Pequenos, para festas, eventos e mesas de doces.', preco: 'R$ 10 a cada 6 unidades', antecedencia: '2 dias', foto: '', desenho: 'americano' },
    { id: 'presente', nome: 'Caixas para presente e empresas', desc: 'Caixas montadas para presentear clientes, equipes e amigos.', preco: 'O valor varia conforme a caixa', antecedencia: '2 dias', foto: 'img/fotos/presente.jpg', desenho: 'redvelvet' }
  ],

  // ===== 5. INFORMAÇÕES PRÁTICAS =====
  // Deixe '' no que ainda não decidiu: aparece "combinamos pelo WhatsApp".
  info: {
    bairros: 'Quase todo o Guarujá. Confirme o seu bairro pelo WhatsApp.',
    taxa: 'De R$ 9 a R$ 25, conforme a distância. Pode ter acréscimo em dia de chuva ou feriado.',
    horarios: 'Quarta, das 18h às 23h15. Nos outros dias, das 11h às 23h15.',
    pedidoMinimo: 'R$ 25',
    pagamento: 'Pix, cartão (por link ou na maquininha) e dinheiro',
    retirada: 'Em Guarujá. Passamos o endereço pelo WhatsApp depois do pedido.'
  }
};
