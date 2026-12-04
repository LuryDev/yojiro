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
  // Itens citados na bio do Instagram e nas avaliações. [CONFIRMAR quais bebidas ficam incluídas]
  rodizio: [
    { t: 'Rodízio completo', d: 'Valor por pessoa, conforme o dia e o período.' },
    { t: 'Pratos exclusivos', d: 'Pratos da casa que acompanham o rodízio.' },
    { t: 'Bebidas à vontade', d: 'Incluídas no valor.' },
    { t: 'Sobremesas à vontade', d: 'Incluídas no valor.' },
  ],


  // ---------------------------------------------------------------- Cardápio ---
  // O cardápio hoje é um arquivo no Google Drive. [CONFIRMAR] envio do arquivo (PDF ou planilha).
  // NÃO inventar pratos. Quando vier, preencha "itens": [{ nome, descricao }].
  cardapio: {
    pdf: '', // ex.: '/cardapio-yojiro.pdf' (coloque o arquivo em public/)
    categorias: [
      { id: 'rodizio', nome: 'Rodízio completo', foto: 'cardapio-rodizio', itens: [] },
      { id: 'exclusivos', nome: 'Pratos exclusivos', foto: 'cardapio-exclusivos', itens: [] },
      { id: 'bebidas', nome: 'Bebidas', foto: 'cardapio-bebidas', itens: [] },
      { id: 'sobremesas', nome: 'Sobremesas', foto: 'cardapio-sobremesas', itens: [] },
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
    hero: '',
    'cardapio-rodizio': '',
    'cardapio-exclusivos': '',
    'cardapio-bebidas': '',
    'cardapio-sobremesas': '',
  },
  galeria: [
    { src: '', alt: 'Fachada do Yojiro de dia', legenda: 'Fachada', forma: 'alta' },
    { src: '', alt: 'Salão do Yojiro', legenda: 'Salão', forma: 'larga' },
    { src: '', alt: 'Mesa de rodízio', legenda: 'Mesa de rodízio', forma: 'media' },
    { src: '', alt: 'Prato exclusivo da casa', legenda: 'Prato exclusivo', forma: 'alta' },
    { src: '', alt: 'Sobremesa', legenda: 'Sobremesa', forma: 'media' },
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
    'Arquivo do cardápio (PDF), logo em arquivo e fotos reais com autorização',
    'Manobrista/estacionamento, acessibilidade, grupos e eventos',
    'Autorização para as avaliações e quem registra o domínio',
    'Conferir com quem lê japonês: 寿司 e 食べ放題',
    'Razão social, CNPJ e responsável pelos dados na política de privacidade (revisar com advogado)',
  ],
};
