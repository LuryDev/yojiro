// ============================================================================
//  YOJIRO SUSHI — DADOS DO SITE (fonte única)
//  Menu, rodapé, mapa, SEO, calculadora, reserva e "Aberto agora" leem este arquivo.
//  Edite e rode:  npm run build   (a Vercel faz isso sozinha a cada envio)
//  [CONFIRMAR] = ainda precisa do OK do Yojiro antes de publicar.
// ============================================================================

export const dados = {
  // ---------------------------------------------------------------- Marca ---
  nome: 'Yojiro Sushi',
  dominio: 'https://yojirosushi.com.br', // [CONFIRMAR] disponibilidade e quem registra
  instagram: { usuario: 'yojirosushisaovicente', seguidores: '56,5 mil' },
  email: '', // [CONFIRMAR]. Vazio = não aparece.
  bio: 'Rodízio completo e pratos exclusivos. Bebidas e sobremesas à vontade!',

  // ------------------------------------------------------------- Endereço ---
  endereco: {
    rua: 'Av. Presidente Wilson, 65',
    bairro: 'Itararé',
    cidade: 'São Vicente',
    uf: 'SP',
    cep: '11320-001',
  },

  // ------------------------------------------------------------- Contatos ---
  telefone: { exibir: '(13) 3395-5244', tel: '+551333955244' },
  // [CONFIRMAR] número de WhatsApp para reservas, só dígitos com DDI. Ex.: '5513999999999'.
  // Vazio: o formulário gera a mensagem para copiar e o site oferece ligar para o telefone fixo.
  whatsapp: '',

  // ------------------------------------------------------------- Horários ---
  // [CONFIRMAR] (story do Instagram). dias: 0 = domingo ... 6 = sábado. fecha '00:00' = meia-noite.
  horarios: [
    { rotulo: 'Segunda a quinta', dias: [1, 2, 3, 4], turnos: [['12:00', '15:00'], ['18:30', '23:00']] },
    { rotulo: 'Sexta', dias: [5], turnos: [['12:00', '15:00'], ['18:30', '00:00']] },
    { rotulo: 'Sábado', dias: [6], turnos: [['12:00', '00:00']] },
    { rotulo: 'Domingo e feriados', dias: [0], turnos: [['12:00', '23:00']] },
  ],
  // Feriados usam o horário de domingo e o preço de fim de semana. [CONFIRMAR a lista e o horário]
  // Para um feriado com horário diferente, use um objeto: { data: '2026-12-31', turnos: [['18:30', '01:00']] }
  feriados: [
    '2026-12-25', '2027-01-01', '2027-01-22', '2027-03-26', '2027-04-21', '2027-05-01',
    '2027-05-27', '2027-07-09', '2027-09-07', '2027-10-12', '2027-11-02', '2027-11-15', '2027-11-20',
  ],
  // Faixa de aviso no topo. Vazio = escondida.
  aviso: { texto: '', link: '', rotuloLink: '' },

  // ---------------------------------------------------------------- Google ---
  google: {
    nota: 4.6,
    avaliacoes: 2711,
    faixaPreco: 'R$ 120 a R$ 140 por pessoa',
    faixaPrecoLd: 'R$ 120–R$ 140',
    atualizadoEm: 'dez/2026',
    linkAvaliar: 'https://www.google.com/maps/search/?api=1&query=Yojiro+Sushi+S%C3%A3o+Vicente',
    linkMapa: 'https://www.google.com/maps/search/?api=1&query=Yojiro+Sushi+Av.+Presidente+Wilson+65+S%C3%A3o+Vicente',
    plusCode: '2JHH+7V Itararé, São Vicente - SP',
  },

  // ---------------------------------------------------------------- Valores ---
  // Story "Valores" do Instagram, publicado há ~17 semanas. [CONFIRMAR se ainda valem]
  valores: {
    atualizadoEm: 'ago/2026',
    fonte: 'story do Instagram',
    faixas: [
      { id: 'almoco', rotulo: 'Almoço', quando: 'Segunda a sexta, exceto feriados', preco: 99.9 },
      { id: 'jantar-semana', rotulo: 'Jantar', quando: 'Segunda a quinta, exceto feriados', preco: 134.9 },
      { id: 'jantar-sexta', rotulo: 'Jantar', quando: 'Sexta-feira', preco: 139.9 },
      { id: 'fim-semana', rotulo: 'Almoço e jantar', quando: 'Sábado, domingo e feriados', preco: 139.9 },
    ],
    incluso: 'Bebidas e sobremesas à vontade no rodízio.', // [CONFIRMAR quais bebidas]
    kids: [
      { id: 'ate5', rotulo: 'Até 5 anos', regra: 'Não pagam', fator: 0 },
      { id: '6a10', rotulo: '6 a 10 anos', regra: '50% do valor adulto', fator: 0.5 },
      { id: '11mais', rotulo: 'A partir de 11 anos', regra: 'Valor integral', fator: 1 },
    ],
    kidsNota: 'Mediante apresentação de documento.',
    // Desconto de 20% para bariátricos no rodízio, com documento. [CONFIRMAR se continua] (story de ~132 semanas)
    bariatrico: { ativo: true, percentual: 20 },
  },

  // ---------------------------------------------------------------- Rodízio ---
  // Destaques citados na bio do Instagram e nas avaliações. [CONFIRMAR quais bebidas ficam incluídas]
  rodizio: [
    { t: 'Rodízio completo', d: 'Valor por pessoa, conforme o dia e o período.' },
    { t: 'Pratos exclusivos', d: 'Pratos da casa que acompanham o rodízio.' },
    { t: 'Bebidas à vontade', d: 'Incluídas no valor.' },
    { t: 'Sobremesas à vontade', d: 'Incluídas no valor.' },
  ],

  // O que entra no rodízio, por grupo. Fonte: arquivo CARDÁPIO.pdf enviado pelo dono do projeto (8 páginas).
  // [CONFIRMAR] O PDF traz a marca "Shin-Gourmet Japanese Cuisine" e preços de rodízio diferentes dos do Yojiro
  // (almoço R$ 89,90 / fim de semana e jantar R$ 119,90). Só os NOMES dos itens foram usados; os valores do site
  // continuam sendo os de `valores`. Grafias mantidas como no PDF (ex.: "Jhou's", "Acelgamaki", "Missoshiro").
  rodizioMenu: [
    { id: 'frias', nome: 'Entradas frias', grupos: [{ itens: ['Carpaccio Salmão', 'Carpaccio Tilápia', 'Carpaccio Peixe Prego', 'Ceviche', 'Pedra de Sal', 'Tartar', 'Sunomono'] }] },
    { id: 'temakis', nome: 'Temakis', grupos: [{ itens: ['Salmão', 'Atum', 'Peixe Prego', 'Tilápia', 'Skin', 'Salmão Grelhado', 'Salmão com Doritos', 'Temaki Empanado', 'Shimeji', 'Ovas', 'Califórnia', 'Kani'] }] },
    { id: 'sashimis', nome: 'Sashimis', grupos: [{ itens: ['Salmão', 'Atum', 'Peixe Prego', 'Tilápia', 'Kani'] }] },
    { id: 'sushis', nome: 'Sushis', grupos: [
      { nome: 'Niguiris', itens: ['Salmão', 'Atum', 'Peixe Prego', 'Tilápia', 'Kani', 'Camarão'] },
      { nome: 'Jhou’s', itens: ['Salmão', 'Geleia', 'Shimeji', 'Couve', 'Frito', 'Ebitem', 'Enrolado de Shimeji', 'Enrolado de Camarão'] },
      { nome: 'Hossomakis', itens: ['Salmonmaki', 'Kappamaki', 'Kanimaki', 'Tekkamaki', 'Acelgamaki'] },
      { nome: 'Makisushis', itens: ['Uramaki Salmão', 'Uramaki Filadélfia', 'Uramaki Skin', 'Uramaki Califórnia', 'Uramaki Ebitem'] },
    ] },
    { id: 'quentes', nome: 'Entradas quentes', grupos: [{ itens: ['Guioza', 'Harumaki de Queijo', 'Harumaki de Legumes', 'Lula à Dorê', 'Camarão Empanado', 'Camarão Recheado com catupiry', 'Chicken Katsu', 'Croquete Salmão', 'Robata de carne com queijo', 'Batata frita', 'Gohan', 'Missoshiro', 'Yakissoba misto'] }] },
    { id: 'pratos', nome: 'Pratos quentes', grupos: [{ itens: ['Salmão Grelhado', 'Tilápia Grelhada', 'Shimeji', 'Picanha', 'Lula na Chapa', 'Camarão na Chapa', 'Frango na Chapa'] }] },
    { id: 'doces', nome: 'Sobremesas', grupos: [
      { nome: 'Incluídas no rodízio', itens: ['Banana com Chocolate', 'Banana com doce de Leite', 'Banana com Geleia', 'Harumaki de Chocolate', 'Harumaki de Doce de Leite'] },
      { nome: 'Cortesia, por rodízio consumido', itens: ['Sorvete de Chocolate', 'Sorvete de Creme', 'Sorvete de Mamão Papaia'] },
    ] },
  ],

  // ---------------------------------------------------------------- Cardápio ---
  // À la carte: bebidas, drinks e sobremesas, com preços do CARDÁPIO.pdf. [CONFIRMAR] preços, nomes e quais
  // bebidas já estão incluídas no rodízio (o PDF lista refrigerantes e sucos com preço). O PDF NÃO é oferecido
  // para download no site porque leva a marca Shin-Gourmet e os valores de rodízio do outro restaurante.
  // Correções de grafia feitas na transcrição: Royal Salute, Negroni, Martini, Moscow Mule, xarope, albumina, geleia. Demais nomes de drinks seguem o PDF.
  // `precoGrupo`: um preço único para todo o grupo. `preco`: preço do item.
  cardapio: {
    pdf: '', // só preencha com um PDF que seja do Yojiro (ex.: '/cardapio-yojiro.pdf', arquivo em public/)
    categorias: [
      { id: 'bebidas', nome: 'Bebidas', foto: 'cardapio-bebidas', grupos: [
        { nome: 'Refrigerantes e águas', itens: [
          { nome: 'Refrigerantes lata', preco: 8.7 }, { nome: 'H2OH! Limão', preco: 10.1 }, { nome: 'H2OH! Limoneto', preco: 10.1 },
          { nome: 'Schweppes Citrus', preco: 8.3 }, { nome: 'Água sem gás', preco: 7.2 }, { nome: 'Água com gás', preco: 7.6 } ] },
        { nome: 'Sucos naturais', precoGrupo: 10.49, itens: ['Laranja', 'Abacaxi', 'Melancia', 'Limão', 'Maracujá', 'Morango', 'Kiwi'].map((nome) => ({ nome })) },
        { nome: 'Sucos com água de coco', precoGrupo: 13.9, itens: ['Abacaxi', 'Melancia', 'Limão', 'Morango', 'Lichia'].map((nome) => ({ nome: nome + ' com água de coco' })) },
        { nome: 'Sucos especiais', precoGrupo: 14.9, itens: ['Limonada Suíça', 'Suco Babaloo', 'Suco Melancia Limoneto'].map((nome) => ({ nome })) },
        { nome: 'Long neck', itens: [
          { nome: 'Heineken', preco: 12.3 }, { nome: 'Heineken Zero', preco: 12.3 }, { nome: 'Stella Artois', preco: 12.3 },
          { nome: 'Corona', preco: 13.9 }, { nome: 'Budweiser', preco: 12.3 } ] },
        { nome: 'Cervejas 600 ml', itens: [{ nome: 'Original', preco: 16.9 }, { nome: 'Heineken', preco: 19.9 }] },
        { nome: 'Saquês', itens: [{ nome: 'Dose nacional', preco: 24.9 }, { nome: 'Garrafa nacional', preco: 82.9 }] },
        { nome: 'Coquetéis', itens: [
          { nome: 'Caipirinhas', preco: 26.9 }, { nome: 'Caipirinha de cerveja', preco: 28.9 }, { nome: 'Caipiroska Smirnoff', preco: 32.9 },
          { nome: 'Caipiroska Absolut', preco: 34.9 }, { nome: 'Saquerinha', preco: 29.9 } ] },
        { nome: 'Destilados (dose)', itens: [
          { nome: 'Whisky 8 anos', preco: 25.9 }, { nome: 'Whisky 12 anos', preco: 29.9 }, { nome: 'Whisky Green Label 15 anos', preco: 36.9 },
          { nome: 'Whisky 18 anos', preco: 41.9 }, { nome: 'Royal Salute', preco: 110.9 }, { nome: 'Whisky Blue Label', preco: 105.9 },
          { nome: 'Sagatiba', preco: 22.9 }, { nome: 'Smirnoff', preco: 23.9 }, { nome: 'Absolut', preco: 27.9 }, { nome: 'Licor 43', preco: 29.9 } ] },
      ] },
      { id: 'drinks', nome: 'Drinks', foto: 'cardapio-drinks', grupos: [
        { nome: 'Clássicos e da casa', itens: [
          { nome: 'Marguerita', descricao: 'Tequila, limão, curaçau blue', preco: 28.9 },
          { nome: 'Pinacolada', descricao: 'Bacardi, abacaxi, leite de coco, leite condensado', preco: 26.9 },
          { nome: 'Mojito', descricao: 'Bacardi, hortelã, limão, água com gás', preco: 26.9 },
          { nome: 'Sangria', descricao: 'Vinho, frutas, soda', preco: 25.9 },
          { nome: 'Negroni', descricao: 'Gin, Campari, Martini', preco: 29.9 },
          { nome: 'Amor e Amora', descricao: 'Bacardi, frutas vermelhas, soda, espuma de gengibre', preco: 26.9 },
          { nome: 'Coquetel de Frutas', descricao: 'Frutas da preferência, leite condensado, laranja', preco: 25.9 },
          { nome: 'Sex on the Beach', descricao: 'Bacardi, laranja, pêssego, groselha', preco: 26.9 },
          { nome: 'The Bland', descricao: 'Bacardi, abacaxi, maracujá, albumina, gengibre', preco: 29.9 },
          { nome: 'Moscow Mule', descricao: 'Vodka, xarope de gengibre, espuma de gengibre', preco: 29.9 },
        ] },
        { nome: 'Gins', itens: [
          { nome: 'Gin Tropical', descricao: 'Gin, laranja, limão siciliano, Red Bull tropical', preco: 34.99 },
          { nome: 'Tangerina Gin', descricao: 'Gin, tangerina, tônica, capim-santo', preco: 34.99 },
          { nome: 'Gin Especial Cheff', descricao: 'Gin, kiwi, maçã verde, espuma de gengibre', preco: 34.99 },
          { nome: 'Shory', descricao: 'Gin, xarope de morango, xarope de orzata, limão siciliano, espuma de carvão ativado, morango em rodelas, tomilho', preco: 34.99 },
          { nome: 'Amarena Gin', descricao: 'Gin, xarope de cereja amarena, tônica, espuma cítrica, amarena frutto', preco: 34.99 },
          { nome: 'Apple Gin', descricao: 'Gin, xarope de maçã verde, tônica', preco: 34.99 },
          { nome: 'Energy Mellon', descricao: 'Gin, xarope de melância, Red Bull, siciliano frutto, hortelã', preco: 34.99 },
          { nome: 'Santory Gin', descricao: 'Gin, xarope de maçã verde, xarope tropical blue, tônica, espuma cítrica', preco: 34.99 },
          { nome: 'Sweet Gin', descricao: 'Gin, xarope, morango em pedaços, tônica, espuma cítrica', preco: 34.99 },
          { nome: 'Tangergin', descricao: 'Gin, xarope de tangerina, tônica, laranja frutto, hortelã, mix sour, gengibre', preco: 34.99 },
          { nome: 'Tropical Chef', descricao: 'Gin, xarope de maracujá, tropical blue, Red Bull, laranja frutto, hortelã', preco: 34.99 },
          { nome: 'Passion Gin', descricao: 'Gin, xarope de maracujá, tônica, espuma cítrica, sementes de mar', preco: 34.99 },
        ] },
        { nome: 'Autorais da casa', itens: [
          { nome: 'Coquetel Shin', descricao: 'Vodka, xarope de coco, xarope de maracujá, espuma de carvão ativado, coco ralado', preco: 29.9 },
          { nome: 'Chef Koehler', descricao: 'Bourbon, licor 43, cranberry, limão siciliano, albumina', preco: 29.9 },
          { nome: 'Coehler Mule', descricao: 'Vodka vanilla, mix sour, gengibre, espuma cítrica autoral, limão siciliano desidratado', preco: 29.9 },
          { nome: 'Tayo', descricao: 'Vodka, xarope de manga, xarope de abacaxi, suco de limão, amarena frutto, albumina', preco: 29.9 },
          { nome: 'Furawazu', descricao: 'Rum ouro, xarope de bagas, xarope de pêssego, licor peach tree, albumina', preco: 27.99 },
          { nome: 'Kami', descricao: 'Vodka, xarope de melão, xarope tropical blue, suco de limão, água gaseificada, hortelã, espuma cítrica', preco: 27.9 },
          { nome: 'Wisky Affter', descricao: 'Whisky, xarope de gengibre, limoncello, albumina, glicose', preco: 34.9 },
        ] },
        { nome: 'Sem álcool', itens: [
          { nome: 'Napolitã', descricao: 'Maçã, soda marítimo, xarope especial mix', preco: 16.9 },
          { nome: 'Grem Soud', descricao: 'Soda marítimo, limão, xarope de maçã verde', preco: 16.9 },
          { nome: 'Amor mais amora', descricao: 'Xarope de frutas vermelhas, limoncello, soda marítimo, espuma de gengibre', preco: 16.9 },
          { nome: 'Soda Italiana', descricao: 'Água com gás, especiarias, xarope frutado (sabores a consultar)', preco: 13.9 },
        ] },
      ] },
      { id: 'sobremesas', nome: 'Sobremesas', foto: 'cardapio-sobremesas', grupos: [
        { nome: 'À la carte', itens: [
          { nome: 'Petit Gâteau', preco: 26.9 }, { nome: 'Grand Gâteau', preco: 29.9 }, { nome: 'Taça de Nutella', preco: 33.3 },
          { nome: 'Creme de Papaia', preco: 26.9 }, { nome: 'Banana Flambada', preco: 29.9 }, { nome: 'Serenna', preco: 29.9 },
          { nome: 'Especial Shin', preco: 32.9 }, { nome: 'Tempurá de Sorvete', preco: 24.9 }, { nome: 'Frutas Flambadas', preco: 23.9 },
          { nome: 'Sorvete alcoólico', preco: 14.9 }, { nome: 'Café', preco: 4.9 } ] },
      ] },
    ],
  },

  // -------------------------------------------------------------- Bom saber ---
  // Só itens confirmados. "verificar" mostra um aviso curto no site.
  bomSaber: [
    { id: 'criancas', t: 'Crianças', d: 'Até 5 anos não pagam. De 6 a 10 anos pagam 50% do valor adulto. A partir de 11 anos, valor integral. Mediante apresentação de documento.' },
    { id: 'aniversariante', t: 'Aniversariante do dia', d: 'Ganha um pétit gateau de cortesia.', verificar: true }, // story antigo [CONFIRMAR regras]
    { id: 'bariatricos', t: 'Bariátricos', d: '20% de desconto no rodízio, apresentando documento.', verificar: true }, // story antigo [CONFIRMAR]
    { id: 'acessivel', t: 'Acessibilidade', d: 'O restaurante está marcado como acessível no Google.' },
    { id: 'viagem', t: 'Para viagem e entrega sem contato', d: 'Refeição no local, para viagem e entrega sem contato, conforme a ficha do Google.' },
    // [CONFIRMAR] e só então ativar:
    // { id: 'manobrista', t: 'Manobrista na entrada', d: '...' },
    // { id: 'grupos', t: 'Grupos e eventos', d: '...' },
  ],

  // ------------------------------------------------------------- Reservas ---
  reserva: {
    ocasioes: ['Jantar ou almoço comum', 'Aniversário', 'Encontro a dois', 'Comemoração em grupo', 'Reunião de trabalho'],
    passoMinutos: 30,
    minutosAntesDeFechar: 60, // último horário oferecido = fechamento menos isto [CONFIRMAR regra da casa]
    maxPessoas: 30,
  },

  // ------------------------------------------------------------ Avaliações ---
  // Trechos de avaliações públicas do Google. [CONFIRMAR autorização] antes de publicar.
  avaliacoes: [
    {
      nome: 'Gabriel Joshua',
      texto: 'Logo na entrada, na hora de estacionar, vieram para fora e me ajudaram a manobrar o carro. O atendimento excepcional e a comida deliciosa, com uma variedade enorme de pratos. Sem falar da bebida, que é inclusa no mesmo valor, juntamente das sobremesas. Recomendo muito e voltarei com certeza.',
      detalhe: 'Salão silencioso e sem espera, segundo a avaliação.',
    },
    {
      nome: 'gab unger',
      texto: 'As comidas da melhor qualidade e todos funcionários super atenciosos e simpáticos.',
      detalhe: '',
    },
  ],

  // ---------------------------------------------------------------- Imagens ---
  // Sem foto = espaço marcado "foto pendente". Preencha com '/img/arquivo.webp' (arquivos em public/img/).
  fotos: {
    hero: '/img/mesa-rodizio.webp', // foto de banco (ilustrativa), ver CREDITOS.md
    'cardapio-bebidas': '',
    'cardapio-drinks': '/img/drink.webp', // foto de banco (ilustrativa)
    'cardapio-sobremesas': '/img/sobremesa.webp', // foto de banco (ilustrativa)
  },
  galeria: [
    { src: '', alt: 'Fachada do Yojiro de dia', legenda: 'Fachada', forma: 'alta' },
    { src: '', alt: 'Salão do Yojiro', legenda: 'Salão', forma: 'larga' },
    { src: '/img/mesa-rodizio.webp', alt: 'Foto ilustrativa de banco de imagens: tábua redonda de madeira com sushis, makis e hashi vermelho sobre fundo escuro', legenda: 'Mesa de rodízio (ilustrativa)', forma: 'media' },
    { src: '/img/prato-exclusivo.webp', alt: 'Foto ilustrativa de banco de imagens: dois sushis com tartare de peixe e cebolinha em prato branco', legenda: 'Prato exclusivo (ilustrativa)', forma: 'alta' },
    { src: '/img/sobremesa.webp', alt: 'Foto ilustrativa de banco de imagens: mini bolos de chocolate em um suporte branco', legenda: 'Sobremesa (ilustrativa)', forma: 'media' },
    { src: '', alt: 'Equipe do Yojiro', legenda: 'Equipe', forma: 'larga' },
  ],

  // ------------------------------------------------------------------- FAQ ---
  // Só dados confirmados. {tel} é trocado pelo telefone.
  faq: [
    { p: 'Como funciona o rodízio?', r: 'O rodízio é completo e inclui pratos exclusivos da casa, com bebidas e sobremesas à vontade. O valor muda conforme o dia e o período; veja a tabela de valores e use a calculadora para o seu grupo.' },
    { p: 'Quanto pagam as crianças?', r: 'Até 5 anos não pagam. De 6 a 10 anos pagam 50% do valor adulto. A partir de 11 anos, valor integral. A regra vale mediante apresentação de documento.' },
    { p: 'Como faço a reserva?', r: 'Pelo formulário do site: você escolhe data, horário, adultos e crianças e o site monta a mensagem do pedido. Também dá para ligar para {tel}. A reserva vale depois da confirmação da equipe.' },
    { p: 'Aniversariante tem alguma cortesia?', r: 'O aniversariante do dia ganha um pétit gateau de cortesia. Confirme as regras ao reservar.' },
    { p: 'Existe desconto para bariátricos?', r: 'Há 20% de desconto no rodízio para bariátricos, apresentando documento. Confirme ao reservar.' },
    { p: 'O restaurante abre em feriado?', r: 'Sim, com o horário de domingo. A faixa de aviso no topo do site mostra qualquer mudança. Na dúvida, ligue para {tel}.' },
  ],

  medicao: { gtm: '', pixelFacebook: '' }, // [CONFIRMAR IDs]

  privacidade: {
    razaoSocial: '[CONFIRMAR razão social]',
    cnpj: '[CONFIRMAR CNPJ]',
    encarregado: '[CONFIRMAR responsável pelos dados]',
    atualizadoEm: '04/12/2026',
  },

  pendencias: [
    'Valores atuais (o story tem meses), regras kids e quais bebidas ficam incluídas',
    'Se bariátricos (20%) e aniversariante (pétit gateau) continuam valendo',
    'Horários atuais e lista/horário de feriados',
    'Número do WhatsApp para reservas e e-mail',
    'Fotos de banco (Unsplash e Pexels) estão no site como ilustrativas: trocar por fotos reais do Yojiro, principalmente fachada, salão e equipe',
    'CARDÁPIO.pdf enviado é do "Shin-Gourmet" (logo, preços de rodízio e nome "Especial Shin" diferentes): confirmar que o cardápio é mesmo do Yojiro, os preços à la carte e quais bebidas entram no rodízio. Pedir também o PDF do Yojiro, a logo e fotos reais com autorização',
    'Manobrista/estacionamento, acessibilidade, grupos e eventos',
    'Autorização para as avaliações e quem registra o domínio',
    'Conferir com quem lê japonês: 寿司 e 食べ放題',
    'Razão social, CNPJ e responsável pelos dados na política de privacidade (revisar com advogado)',
  ],
};
