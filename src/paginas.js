// Gera o HTML das páginas a partir de src/dados.js. Sem dependências.
import { dados as D } from './dados.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtInt = (n) => new Intl.NumberFormat('pt-BR').format(n);
const fmtNota = (n) => String(n).replace('.', ',');
const brl = (n) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(n);
const tel = D.telefone;
const end = D.endereco;
const subst = (s) => s.replace(/\{tel\}/g, tel.exibir);
const enderecoLinha = `${end.rua}, ${end.bairro}, ${end.cidade} - ${end.uf}, CEP ${end.cep}`;
const totalRodizio = D.rodizioMenu.reduce((n, c) => n + c.grupos.reduce((m, g) => m + g.itens.length, 0), 0);
const menorPreco = Math.min(...D.valores.faixas.map((f) => f.preco));
const waLink = (texto = '') => (D.whatsapp ? `https://wa.me/${D.whatsapp}${texto ? '?text=' + encodeURIComponent(texto) : ''}` : '');

const slug = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Botão "Quero Experimentar!": só aparece com JavaScript (classe .js), o resto do site funciona sem ele.
const qeBtn = ({ nome, cat, grupo = '', origem }) =>
  `<button type="button" class="qe" aria-pressed="false" data-qe="${esc(slug([origem, cat, grupo, nome].join('-')))}" data-nome="${esc(nome)}" data-cat="${esc(cat)}" data-grupo="${esc(grupo)}" data-origem="${esc(origem)}" aria-label="Quero experimentar: ${esc(nome)}">${ico.mais}${ico.ok}</button>`;

const linhas = (arr, cls = '') =>
  arr.map((l, i) => `<span class="ln ${cls}" style="--i:${i}"><span>${l}</span></span>`).join('');

function foto(slot, alt, { cls = '', rotulo = '' } = {}) {
  const src = D.fotos[slot];
  if (src) return `<figure class="foto ${cls}" data-cortina><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async"></figure>`;
  return `<figure class="foto ph ${cls}" data-cortina aria-hidden="true"><!-- TROCAR FOTO: slot "${slot}" em src/dados.js (fotos) --><figcaption>${esc(rotulo || alt)}<small>foto pendente</small></figcaption></figure>`;
}

const regua = () => '<span class="regua" aria-hidden="true"></span>';
const legenda = (t) => `<p class="legenda" data-rv>${t}</p>`;

const logo = (cls = '') => `<span class="logo ${cls}"><span class="logo-t">YOJIRO</span><span class="logo-s">SUSHI</span></span>`;
const hanko = (cls = '') => `<svg class="hanko ${cls}" viewBox="0 0 100 100" role="img" aria-label="Carimbo do Yojiro"><rect x="4" y="4" width="92" height="92" rx="5" fill="#D4141F"/><rect x="11" y="11" width="78" height="78" rx="2" fill="none" stroke="#EFE6D6" stroke-width="2.4"/><text x="50" y="72" text-anchor="middle" font-family="Dela Gothic One, sans-serif" font-size="66" fill="#EFE6D6">Y</text></svg>`;

const ico = {
  rel: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
  tel: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg>',
  mais: '<svg class="i-mais" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  ok: '<svg class="i-ok" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  menos: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>',
  esq: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  dir: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  fechar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".6"/></svg>',
  busca: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
  aviso: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l9 16H3Z"/><path d="M12 10v4.5M12 17.4v.2"/></svg>',
};

const hh = (s) => { const [h, m] = s.split(':'); return m === '00' ? `${h}h` : `${h}h${m}`; };
const turnosTxt = (turnos) => turnos.map(([a, f]) => `${hh(a)} às ${hh(f)}`).join(' e ');

function dadosCliente() {
  return {
    whatsapp: D.whatsapp, telefone: tel.exibir, telHref: tel.tel,
    nome: D.nome, endereco: enderecoLinha, instagram: D.instagram.usuario,
    horarios: D.horarios, feriados: D.feriados,
    valores: D.valores, reserva: D.reserva,
    galeria: D.galeria.map((g) => ({ src: g.src, alt: g.alt, legenda: g.legenda })),
    medicao: D.medicao, nota: D.google.nota, totalAvaliacoes: D.google.avaliacoes,
  };
}

// ------------------------------------------------------------------- Head ---
function head({ titulo, descricao, caminho, jsonld = [] }) {
  const url = D.dominio + caminho;
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descricao)}">
<meta name="theme-color" content="#0B0A0A">
<link rel="canonical" href="${url}">
<meta property="og:type" content="restaurant.restaurant">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="${esc(D.nome)}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descricao)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${D.dominio}/og.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Yojiro Sushi, rodízio japonês em São Vicente">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fontes/dela-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fontes/zen-kaku-gothic-new-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add('js')</script>
<link rel="stylesheet" href="/css/main.css">
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>`;
}

function jsonLdRestaurante() {
  const nomes = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const specs = D.horarios.flatMap((h) => h.turnos.map(([a, f]) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: h.dias.map((d) => nomes[d]), opens: a, closes: f === '00:00' ? '23:59' : f })));
  return {
    '@context': 'https://schema.org', '@type': 'Restaurant', '@id': D.dominio + '/#restaurante',
    name: D.nome, url: D.dominio + '/', image: D.dominio + '/og.jpg',
    description: 'Rodízio japonês all inclusive em São Vicente: rodízio completo e pratos exclusivos, com bebidas e sobremesas à vontade, no Itararé.',
    servesCuisine: ['Japonesa', 'Sushi', 'Rodízio'], priceRange: D.google.faixaPrecoLd,
    telephone: tel.tel, email: D.email || undefined, acceptsReservations: true, hasMap: D.google.linkMapa, hasMenu: D.dominio + '/#cardapio',
    address: { '@type': 'PostalAddress', streetAddress: end.rua, addressLocality: end.cidade, addressRegion: end.uf, postalCode: end.cep, addressCountry: 'BR' },
    openingHoursSpecification: specs,
    aggregateRating: { '@type': 'AggregateRating', ratingValue: String(D.google.nota), reviewCount: String(D.google.avaliacoes), bestRating: '5' },
    sameAs: [`https://www.instagram.com/${D.instagram.usuario}/`],
  };
}
const jsonLdFaq = () => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: D.faq.map((f) => ({ '@type': 'Question', name: f.p, acceptedAnswer: { '@type': 'Answer', text: subst(f.r) } })) });

// ------------------------------------------------------------------ Seções ---
const secAviso = () => (D.aviso.texto ? `<div class="aviso" role="region" aria-label="Aviso"><p>${esc(D.aviso.texto)}${D.aviso.link ? ` <a href="${esc(D.aviso.link)}">${esc(D.aviso.rotuloLink || 'Saiba mais')}</a>` : ''}</p></div>` : '');

function secTopo() {
  const links = [['rodizio', 'Rodízio'], ['valores', 'Valores'], ['cardapio', 'Cardápio'], ['ambiente', 'Ambiente'], ['horarios', 'Horários'], ['onde', 'Onde estamos']];
  return `<header class="topo" id="topo">
  <a class="topo-logo" href="#inicio" aria-label="Yojiro Sushi, voltar ao início">${logo()}</a>
  <nav class="nav" id="nav" aria-label="Principal">${links.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</nav>
  <p class="status" data-status role="status"><span class="status-ponto" aria-hidden="true"></span><span data-status-texto>Veja os horários</span></p>
  <a class="btn btn-verm topo-reservar" href="#reservar">Reservar</a>
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav"><span>Menu</span><span class="menu-btn-linhas" aria-hidden="true"></span></button>
  <div class="progresso" aria-hidden="true"><span></span></div>
</header>`;
}

function secHero() {
  const bg = D.fotos.hero ? `<img class="hero-foto" src="${esc(D.fotos.hero)}" alt="" fetchpriority="high" decoding="async">` : '';
  return `<section class="hero escuro" id="inicio" aria-labelledby="hero-titulo">
  ${bg}
  <div class="sol" aria-hidden="true"></div>
  <p class="v-jp hero-jp" lang="ja" aria-hidden="true">寿司</p>
  <div class="hero-cena" aria-hidden="true"><img class="cena-fallback" src="/img/cena-nigiri.webp" alt="" width="937" height="936"><canvas class="hero-canvas" width="10" height="10"></canvas></div>
  <div class="hero-conteudo">
    <p class="legenda hero-leg" data-rv>Restaurante japonês · ${esc(end.bairro)}, ${esc(end.cidade)}</p>
    <h1 id="hero-titulo" class="hero-h1">
      <span class="ln ln-a" style="--i:0"><span>Rodízio</span></span>
      <span class="ln ln-b" style="--i:1"><span>japonês</span></span>
      <span class="ln ln-c" style="--i:2"><span>em São Vicente.</span></span>
    </h1>
    <p class="hero-apoio" data-rv style="--d:3"><strong>ALL INCLUSIVE:</strong> comida, bebidas e sobremesas à vontade.</p>
    <ul class="hero-chips" data-rv style="--d:4"><li><strong>${totalRodizio}</strong> opções no rodízio</li><li>A partir de <strong>${brl(menorPreco)}</strong></li></ul>
    <p class="hero-acoes" data-rv style="--d:5"><a class="btn btn-verm btn-grande" href="#reservar">Reservar mesa</a><a class="link-texto" href="#rodizio-itens">O que entra no rodízio</a><a class="link-texto" href="#valores">Ver valores</a></p>
  </div>
  <div class="hero-faixa" data-rv style="--d:6">
    <a href="#avaliacoes" class="hero-nota"><strong>${fmtNota(D.google.nota)}</strong> no Google, ${fmtInt(D.google.avaliacoes)} avaliações</a>
    <span class="status status-hero" data-status><span class="status-ponto" aria-hidden="true"></span><span data-status-texto>Veja os horários</span></span>
    <span class="hero-bairro">${esc(end.bairro)}</span>
  </div>
</section>`;
}

function secFaixa() {
  const nomes = ['Carpaccio', 'Ceviche', 'Temaki', 'Sashimi', 'Niguiri', 'Uramaki', 'Guioza', 'Yakissoba', 'Harumaki', 'Chicken Katsu', 'Camarão na Chapa', 'Picanha', 'Sorvete'];
  const trilho = [...nomes, ...nomes].map((n) => `<li>${esc(n)}<i aria-hidden="true"></i></li>`).join('');
  return `<div class="faixa escuro" aria-hidden="true"><ul class="faixa-trilho">${trilho}</ul></div>`;
}

function listaRodizio() {
  const abas = D.rodizioMenu.map((c, i) => {
    const n = c.grupos.reduce((m, g) => m + g.itens.length, 0);
    return `<button type="button" class="aba" role="tab" id="aba-${c.id}" aria-controls="painel-${c.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span>${esc(c.nome)}</span><small>${n}</small></button>`;
  }).join('');
  const paineis = D.rodizioMenu.map((c, i) => {
    let k = 0;
    const grupos = c.grupos.map((g) => `<div class="rz-grupo">${g.nome ? `<h4 class="rz-grupo-nome">${esc(g.nome)}</h4>` : ''}<ul class="rz-itens">${g.itens.map((it) => `<li style="--i:${k++}"><span class="rz-nome">${esc(it)}</span>${qeBtn({ nome: it, cat: c.nome, grupo: g.nome || '', origem: 'Rodízio' })}</li>`).join('')}</ul></div>`).join('');
    return `<div class="painel" role="tabpanel" id="painel-${c.id}" aria-labelledby="aba-${c.id}" data-painel="${i}"><h3 class="painel-titulo">${esc(c.nome)}</h3>${grupos}</div>`;
  }).join('');
  return `<div class="rodizio-itens" id="rodizio-itens" aria-labelledby="rz-titulo">
    <header class="rz-cab">
      ${legenda('Tudo no rodízio')}
      <h3 id="rz-titulo" class="rz-titulo"><span class="rz-num" data-contar="${totalRodizio}">${totalRodizio}</span><span class="rz-txt">opções à mesa,<br>sem limite de rodadas.</span></h3>
    </header>
    <div class="qe-dica" data-rv>
      <div class="qe-dica-txt"><strong>Quero Experimentar!</strong><ol><li>Toque no <b>+</b> dos itens que quer provar</li><li>Revise a sua lista</li><li>Baixe a imagem e mostre na mesa</li></ol></div>
      <button type="button" class="btn btn-preto" data-qe-abrir>Ver minha lista <b data-qe-n>0</b></button>
    </div>
    <div class="abas" role="tablist" aria-label="Categorias do rodízio" data-rv>${abas}</div>
    <div class="paineis" data-rv style="--d:1">${paineis}</div>
    <p class="rz-nota" data-rv>Itens conforme o cardápio do rodízio. A disponibilidade pode variar no dia. Para ver bebidas, drinks e sobremesas à la carte, <a href="#cardapio">vá ao cardápio</a>.</p>
  </div>`;
}

function secRodizio() {
  return `<section class="rodizio papel" id="rodizio" aria-labelledby="rodizio-titulo">
  <p class="v-jp rodizio-jp" lang="ja" aria-hidden="true">食べ放題</p>
  <div class="rodizio-txt">
    ${legenda('Rodízio ALL INCLUSIVE')}
    <h2 id="rodizio-titulo" class="h2">${linhas(['Rodízio completo.', 'Pratos exclusivos.'])}</h2>
    <p class="rodizio-lead" data-rv>Bebidas e sobremesas à vontade, no mesmo valor. Sente, escolha e fique o tempo que a mesa pedir.</p>
    <ul class="incluso">
      ${D.rodizio.map((r, i) => `<li data-rv style="--d:${i}"><span class="incluso-t">${esc(r.t)}</span><span class="incluso-d">${esc(r.d)}</span></li>`).join('')}
    </ul>
    <p class="rodizio-acoes" data-rv><a class="btn btn-preto" href="#valores">Ver valores</a><a class="btn btn-contorno-escuro" href="#reservar">Reservar mesa</a></p>
  </div>
  <div class="rodizio-cena" aria-hidden="true"><img class="cena-fallback" src="/img/cena-hashi.webp" alt="" width="547" height="883"><canvas class="hashi-canvas" width="10" height="10"></canvas></div>
  ${listaRodizio()}
</section>`;
}

// Horário de cada faixa de preço, calculado a partir de D.horarios.
function horarioFaixa(id) {
  const dia = (d) => D.horarios.find((h) => h.dias.includes(d)).turnos;
  if (id === 'almoco') return turnosTxt([dia(1)[0]]);
  if (id === 'jantar-semana') return turnosTxt(dia(1).slice(-1));
  if (id === 'jantar-sexta') return turnosTxt(dia(5).slice(-1));
  return `Sábado ${turnosTxt(dia(6))}; domingo e feriados ${turnosTxt(dia(0))}`;
}

function secValores() {
  const v = D.valores;
  const kids = v.kids.map((k) => `<li><span class="linha-t">${esc(k.rotulo)}</span><span class="linha-r">${esc(k.regra)}</span></li>`).join('');
  return `<section class="valores escuro" id="valores" aria-labelledby="valores-titulo">
  <header class="valores-cab">
    ${legenda('Rodízio ALL INCLUSIVE, por pessoa')}
    <h2 id="valores-titulo" class="h2">${linhas(['Valores'])}</h2>
    <p class="valores-data" data-rv>Atualizado em ${esc(v.atualizadoEm)} (${esc(v.fonte)}). Confirme ao reservar.</p>
  </header>
  <div class="cartaz">
    ${hanko('cartaz-hanko')}
    <ul class="cartaz-lista">
      ${v.faixas.map((f) => `<li data-rv><div><span class="linha-t">${esc(f.rotulo)}</span><span class="linha-q">${esc(f.quando)}</span><span class="linha-q">${horarioFaixa(f.id)}</span></div><span class="preco">${brl(f.preco)}</span></li>`).join('')}
    </ul>
    <p class="cartaz-incluso" data-rv>${esc(v.incluso)}</p>
    <p class="cartaz-nota"><a href="#rodizio-itens">Ver as ${totalRodizio} opções incluídas no rodízio</a></p>
    <h3 class="cartaz-sub">Rodízio kids</h3>
    <ul class="cartaz-kids" data-rv>${kids}</ul>
    <p class="cartaz-nota">${esc(v.kidsNota)}</p>
    <h3 class="cartaz-sub">Condições especiais</h3>
    <ul class="cartaz-kids">${D.bomSaber.filter((b) => ['aniversariante', 'bariatricos'].includes(b.id)).map((b) => `<li><span class="linha-t">${esc(b.t)}</span><span class="linha-r">${esc(b.d)}</span></li>`).join('')}</ul>
    <p class="cartaz-nota">Confirme as condições ao reservar.</p>
  </div>
  <form class="calc" id="calc" data-rv style="--d:2" aria-labelledby="calc-titulo">
    <h3 id="calc-titulo" class="calc-titulo">Calcule o seu grupo</h3>
    <fieldset class="calc-faixas">
      <legend>Dia e período</legend>
      ${v.faixas.map((f, i) => `<label class="opcao"><input type="radio" name="faixa" value="${f.id}" ${i === 0 ? 'checked' : ''}><span class="opcao-t">${esc(f.rotulo)}, ${esc(f.quando.toLowerCase())}</span><span class="opcao-p">${brl(f.preco)}</span></label>`).join('')}
    </fieldset>
    <div class="calc-grade">
      ${[['adultos', 'Adultos', 'a partir de 11 anos, valor integral', 2], ['k610', 'Crianças de 6 a 10 anos', '50% do valor adulto', 0], ['k5', 'Crianças até 5 anos', 'não pagam', 0]].map(([id, t, s, val]) => `
      <div class="calc-linha"><div><label for="c-${id}">${t}</label><small>${s}</small></div>
        <div class="passo"><button type="button" class="passo-b" data-alvo="c-${id}" data-passo="-1" aria-label="Menos: ${t}">${ico.menos}</button><input id="c-${id}" type="number" inputmode="numeric" min="0" max="${D.reserva.maxPessoas}" value="${val}"><button type="button" class="passo-b" data-alvo="c-${id}" data-passo="1" aria-label="Mais: ${t}">${ico.mais}</button></div></div>`).join('')}
      ${v.bariatrico.ativo ? `<div class="calc-linha"><div><label for="c-bar">Bariátricos com documento</label><small>${v.bariatrico.percentual}% de desconto no rodízio</small></div>
        <div class="passo"><button type="button" class="passo-b" data-alvo="c-bar" data-passo="-1" aria-label="Menos: bariátricos">${ico.menos}</button><input id="c-bar" type="number" inputmode="numeric" min="0" max="${D.reserva.maxPessoas}" value="0"><button type="button" class="passo-b" data-alvo="c-bar" data-passo="1" aria-label="Mais: bariátricos">${ico.mais}</button></div></div>` : ''}
    </div>
    <div class="calc-total" aria-live="polite"><span>Total estimado</span><strong id="calc-valor">R$ 0,00</strong></div>
    <p class="calc-detalhe" id="calc-detalhe"></p>
    <p class="calc-nota">Valores sujeitos a confirmação. A conta final considera o dia e as regras do salão.</p>
    <a class="btn btn-verm" id="calc-reservar" href="#reservar">Reservar para este grupo</a>
  </form>
</section>`;
}

function secCardapio() {
  const cats = D.cardapio.categorias;
  const total = cats.reduce((n, c) => n + c.grupos.reduce((m, g) => m + g.itens.length, 0), 0);
  const grupoHtml = (g, cat) => {
    const itens = g.itens.map((it, i) => {
      const preco = it.preco != null ? `<em class="item-preco">${brl(it.preco)}</em>` : '';
      return `<li style="--i:${i}" data-busca="${esc((it.nome + ' ' + (it.descricao || '') + ' ' + g.nome + ' ' + cat.nome).toLowerCase())}"><strong>${esc(it.nome)}</strong>${it.descricao ? `<span>${esc(it.descricao)}</span>` : ''}${preco}${qeBtn({ nome: it.nome, cat: cat.nome, grupo: g.nome || '', origem: 'À la carte' })}</li>`;
    }).join('');
    return `<div class="grupo"><h4 class="grupo-nome"><span>${esc(g.nome)}</span>${g.precoGrupo != null ? `<em class="grupo-preco">${brl(g.precoGrupo)} cada</em>` : ''}</h4><ul class="itens">${itens}</ul></div>`;
  };
  return `<section class="cardapio papel" id="cardapio" aria-labelledby="cardapio-titulo">
  <div class="cardapio-palco escuro" aria-hidden="true">
    <div class="palco-fotos">${cats.map((c, i) => foto(c.foto, c.nome, { cls: `palco-foto ${i === 0 ? 'ativa' : ''}`, rotulo: c.nome })).join('')}</div>
    <img class="cena-fallback" src="/img/cena-obon.webp" alt="" width="660" height="884"><canvas class="obon-canvas" width="10" height="10"></canvas>
    <p class="palco-rotulo" data-palco-rotulo>${esc(cats[0].nome)}</p>
  </div>
  <div class="cardapio-txt">
    ${legenda('Cardápio digital')}
    <h2 id="cardapio-titulo" class="h2">${linhas(['Cardápio', 'completo.'])}</h2>
    <p class="cardapio-lead" data-rv>Os pratos e sobremesas do rodízio estão na <a href="#rodizio-itens">lista do rodízio</a>; abaixo ficam bebidas, drinks e sobremesas à la carte. A busca procura em tudo. Confirme com a equipe quais bebidas já estão incluídas no seu rodízio. Toque no + para juntar o que quer provar na sua lista <strong>Quero Experimentar!</strong>.</p>
    <nav class="atalhos" aria-label="Partes do cardápio"><a href="#rodizio-itens">Pratos do rodízio</a>${cats.map((c) => `<a href="#cat-${c.id}">${esc(c.nome)}</a>`).join('')}</nav>
    <div class="cardapio-ferr" data-rv>
      <label class="busca"><span class="sr-only">Buscar no cardápio</span>${ico.busca}<input type="search" id="busca" placeholder="Buscar: temaki, gin, petit gâteau..." ${total ? '' : 'disabled'} autocomplete="off"></label>
      ${D.cardapio.pdf ? `<a class="btn btn-contorno-escuro" href="${esc(D.cardapio.pdf)}" download>Baixar cardápio em PDF</a>` : ''}
    </div>
    <ul class="cat-lista" id="cat-lista">
      ${cats.map((c, i) => `<li class="cat ${i === 0 ? 'ativa' : ''}" id="cat-${c.id}" data-cat="${i}">
        <h3 class="cat-nome">${esc(c.nome)}</h3>
        ${c.grupos.map((g) => grupoHtml(g, c)).join('')}
      </li>`).join('')}
      <li class="cat cat-rz" hidden>
        <h3 class="cat-nome">No rodízio</h3>
        ${D.rodizioMenu.flatMap((c) => c.grupos.map((g) => `<div class="grupo"><h4 class="grupo-nome"><span>${esc(c.nome)}${g.nome ? ': ' + esc(g.nome) : ''}</span></h4><ul class="itens">${g.itens.map((it) => `<li data-busca="${esc([it, g.nome || '', c.nome, 'rodízio'].join(' '))}"><strong>${esc(it)}</strong>${qeBtn({ nome: it, cat: c.nome, grupo: g.nome || '', origem: 'Rodízio' })}</li>`).join('')}</ul></div>`)).join('')}
      </li>
    </ul>
    <p class="cardapio-aviso" id="cardapio-aviso" ${total ? 'hidden' : ''}>O cardápio completo está sendo atualizado. Pergunte no salão ou ligue para <a href="tel:${tel.tel}">${esc(tel.exibir)}</a>.</p>
    <p class="cardapio-aviso" id="busca-vazia" hidden>Nenhum item encontrado para essa busca.</p>
    <p class="cardapio-nota">Preços do cardápio impresso, sujeitos a alteração.</p>
  </div>
</section>`;
}

function secAmbiente() {
  return `<section class="ambiente escuro" id="ambiente" aria-labelledby="ambiente-titulo">
  <header class="amb-cab">
    ${legenda('Ambiente')}
    <h2 id="ambiente-titulo" class="h2">${linhas(['Por dentro', 'do Yojiro.'])}</h2>
    <div class="amb-ctl"><button type="button" class="seta-b" data-gal="-1" aria-label="Fotos anteriores">${ico.esq}</button><button type="button" class="seta-b" data-gal="1" aria-label="Próximas fotos">${ico.dir}</button></div>
  </header>
  <ul class="trilho" id="trilho-gal" tabindex="0" aria-label="Fotos do restaurante">
    ${D.galeria.map((g, i) => {
      const n = String(i + 1).padStart(2, '0');
      const cap = `<span class="gal-leg"><i>${n}</i>${esc(g.legenda)}</span>`;
      if (g.src) return `<li class="gal gal-${g.forma}"><button type="button" class="gal-b" data-abrir="${i}" aria-label="Ampliar: ${esc(g.legenda)}"><figure class="foto" data-cortina><img src="${esc(g.src)}" alt="${esc(g.alt)}" loading="lazy" decoding="async"></figure></button>${cap}</li>`;
      return `<li class="gal gal-${g.forma}"><figure class="foto ph" data-cortina aria-hidden="true"><!-- TROCAR FOTO: galeria[${i}] em src/dados.js --><figcaption>${esc(g.legenda)}<small>foto pendente</small></figcaption></figure>${cap}</li>`;
    }).join('')}
  </ul>
  <div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Foto ampliada" hidden>
    <button type="button" class="lb-fechar" aria-label="Fechar">${ico.fechar}</button>
    <button type="button" class="lb-nav lb-ant" aria-label="Foto anterior">${ico.esq}</button>
    <figure><img alt=""><figcaption></figcaption></figure>
    <button type="button" class="lb-nav lb-prox" aria-label="Próxima foto">${ico.dir}</button>
  </div>
</section>`;
}

function secBomSaber() {
  return `<section class="saber papel" id="bom-saber" aria-labelledby="saber-titulo">
  <header class="saber-cab">
    ${legenda('Bom saber')}
    <h2 id="saber-titulo" class="h2">${linhas(['Antes de', 'sentar à mesa.'])}</h2>
  </header>
  <ol class="saber-lista">
    ${D.bomSaber.map((b, i) => `<li data-rv><span class="saber-n">${String(i + 1).padStart(2, '0')}</span><h3>${esc(b.t)}</h3><p>${esc(b.d)}</p></li>`).join('')}
  </ol>
</section>`;
}

function secReservar() {
  const r = D.reserva;
  const passo = (id, rot, val, max) => `<div class="campo"><label for="${id}">${rot}</label><div class="passo"><button type="button" class="passo-b" data-alvo="${id}" data-passo="-1" aria-label="Menos: ${rot}">${ico.menos}</button><input id="${id}" name="${id}" type="number" inputmode="numeric" min="0" max="${max}" value="${val}"><button type="button" class="passo-b" data-alvo="${id}" data-passo="1" aria-label="Mais: ${rot}">${ico.mais}</button></div></div>`;
  return `<section class="reservar vermelho" id="reservar" aria-labelledby="reservar-titulo">
  <div class="reservar-esq">
    ${legenda('Reservar')}
    <h2 id="reservar-titulo" class="h2">${linhas(['Reserve', 'sua mesa.'])}</h2>
    <p class="reservar-txt" data-rv>Preencha o pedido. ${D.whatsapp ? 'A mensagem abre pronta no WhatsApp do Yojiro.' : 'O site escreve a mensagem e abre o seu WhatsApp com ela pronta.'} A reserva vale depois da confirmação da equipe.</p>
    <dl class="reservar-dados" data-rv>
      <div><dt>${ico.tel}<span>Telefone</span></dt><dd><a href="tel:${tel.tel}">${esc(tel.exibir)}</a></dd></div>
      <div><dt>${ico.rel}<span>Horários</span></dt><dd>${D.horarios.map((h) => `<span>${esc(h.rotulo)}: ${turnosTxt(h.turnos)}</span>`).join('')}</dd></div>
    </dl>
  </div>
  <form class="form-reserva" id="form-reserva" novalidate data-rv style="--d:2">
    <div class="campo campo-nome"><label for="f-nome">Seu nome</label><input id="f-nome" name="nome" type="text" autocomplete="given-name" required></div>
    <div class="campo"><label for="f-data">Data</label><input id="f-data" name="data" type="date" required></div>
    <div class="campo"><label for="f-hora">Horário</label><select id="f-hora" name="hora" required><option value="">Escolha a data</option></select></div>
    ${passo('f-adultos', 'Adultos', 2, r.maxPessoas)}
    ${passo('f-criancas', 'Crianças', 0, r.maxPessoas)}
    <div class="campo campo-ocasiao"><label for="f-ocasiao">Ocasião</label><select id="f-ocasiao" name="ocasiao">${r.ocasioes.map((o) => `<option>${esc(o)}</option>`).join('')}</select></div>
    <div class="campo campo-obs"><label for="f-obs">Observação <small>(opcional)</small></label><textarea id="f-obs" name="obs" rows="2" maxlength="300"></textarea></div>
    <p class="resumo-calc" id="resumo-calc" hidden><span id="resumo-calc-txt"></span> <button type="button" id="resumo-calc-x">Remover do pedido</button></p>
    <p class="resumo-calc" id="resumo-qe" hidden><span id="resumo-qe-txt"></span> <button type="button" data-qe-abrir>Ver lista</button></p>
    <p class="erro" id="f-erro" role="alert" aria-live="polite"></p>
    <button type="submit" class="btn btn-preto btn-grande">${D.whatsapp ? 'Enviar pelo WhatsApp' : 'Gerar mensagem para o WhatsApp'}</button>
    <div class="mensagem-pronta" id="msg-pronta" hidden>
      <label for="msg-texto">Mensagem do pedido</label>
      <textarea id="msg-texto" rows="7" readonly></textarea>
      <div class="msg-acoes"><a class="btn btn-preto" id="msg-wa" href="https://wa.me/" target="_blank" rel="noopener">Abrir no WhatsApp</a><button type="button" class="btn btn-contorno-claro" id="msg-copiar">Copiar mensagem</button><a class="btn btn-contorno-claro" href="tel:${tel.tel}">Ligar ${esc(tel.exibir)}</a></div>
      <p class="nota">No WhatsApp, escolha a conversa do restaurante. Se preferir, copie a mensagem ou ligue.</p>
    </div>
  </form>
</section>`;
}

function secAvaliacoes() {
  const g = D.google;
  return `<section class="aval papel" id="avaliacoes" aria-labelledby="aval-titulo">
  <div class="aval-nota-bloco">
    ${legenda('Avaliações')}
    <h2 id="aval-titulo" class="sr-only">Avaliações no Google</h2>
    <p class="aval-nota" aria-label="Nota ${fmtNota(g.nota)} de 5"><span data-contar="${g.nota}" data-dec="1">${fmtNota(g.nota)}</span></p>
    <p class="aval-total"><span data-contar="${g.avaliacoes}">${fmtInt(g.avaliacoes)}</span> avaliações no Google, em uma escala de 1 a 5. Dado de ${esc(g.atualizadoEm)}.</p>
    <a class="btn btn-preto" href="${esc(g.linkAvaliar)}" target="_blank" rel="noopener">Avaliar no Google</a>
    <a class="btn btn-contorno-escuro" href="${esc(g.linkMapa)}" target="_blank" rel="noopener">Ler as avaliações</a>
  </div>
  <div class="aval-textos">
    ${D.avaliacoes.map((a, i) => `<figure class="citacao citacao-${i + 1}" data-rv style="--d:${i}"><!-- [CONFIRMAR autorização] -->
      <blockquote><p>${esc(a.texto)}</p></blockquote>
      <figcaption><strong>${esc(a.nome)}</strong><span>avaliação no Google${a.detalhe ? '. ' + esc(a.detalhe) : ''}</span></figcaption>
    </figure>`).join('')}
  </div>
</section>`;
}

function secHorarios() {
  const feriadosTxt = D.horarios.find((h) => h.dias.includes(0));
  return `<section class="horarios escuro" id="horarios" aria-labelledby="horarios-titulo">
  <div class="hor-txt">
    ${legenda('Horários')}
    <h2 id="horarios-titulo" class="h2">${linhas(['Almoço e jantar.'])}</h2>
    <p class="hor-status" data-status role="status" data-rv><span class="status-ponto" aria-hidden="true"></span><span data-status-texto>Veja os horários</span></p>
    <table class="quadro" data-rv>
      <caption class="sr-only">Horário de funcionamento</caption>
      <tbody>
        ${D.horarios.map((h) => `<tr data-dias="${h.dias.join(',')}"><th scope="row">${esc(h.rotulo)}</th><td>${h.turnos.map(([a, f]) => `<span>${hh(a)} às ${hh(f)}</span>`).join('')}</td></tr>`).join('')}
      </tbody>
    </table>
    <p class="hor-nota" data-rv>Em feriados vale o horário de domingo (${turnosTxt(feriadosTxt.turnos)}). Mudanças aparecem na faixa de aviso do topo.</p>
  </div>
  <div class="hor-cena" aria-hidden="true"><img class="cena-fallback" src="/img/cena-lanterna.webp" alt="" width="588" height="731"><canvas class="lanterna-canvas" width="10" height="10"></canvas></div>
</section>`;
}

function secOnde() {
  const mapaQ = encodeURIComponent(`Yojiro Sushi, ${end.rua}, ${end.cidade}`);
  return `<section class="onde papel" id="onde" aria-labelledby="onde-titulo">
  <div class="onde-info">
    ${legenda('Onde estamos')}
    <h2 id="onde-titulo" class="h2">${linhas(['No Itararé,', 'em São Vicente.'])}</h2>
    <address class="onde-end" data-rv>${esc(end.rua)}<br>${esc(end.bairro)}, ${esc(end.cidade)} - ${esc(end.uf)}<br>CEP ${esc(end.cep)}</address>
    <p class="onde-plus" data-rv>Código Plus: ${esc(D.google.plusCode)}</p>
    <p class="onde-acoes" data-rv><a class="btn btn-preto" href="${esc(D.google.linkMapa)}" target="_blank" rel="noopener">Como chegar</a><a class="btn btn-contorno-escuro" href="tel:${tel.tel}">Ligar ${esc(tel.exibir)}</a>${D.whatsapp ? `<a class="btn btn-contorno-escuro" href="${waLink('Olá, Yojiro!')}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</p>
  </div>
  <div class="onde-mapa" data-rv><iframe title="Mapa: Yojiro Sushi, ${esc(end.rua)}, São Vicente" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${mapaQ}&output=embed"></iframe></div>
</section>`;
}

function secFaq() {
  return `<section class="faq escuro" id="faq" aria-labelledby="faq-titulo">
  <header>${legenda('Perguntas frequentes')}<h2 id="faq-titulo" class="h2">${linhas(['Dúvidas', 'antes de ir.'])}</h2></header>
  <div class="faq-lista">${D.faq.map((f) => `<details data-rv><summary><span>${esc(f.p)}</span><i aria-hidden="true"></i></summary><p>${esc(subst(f.r))}</p></details>`).join('')}</div>
</section>`;
}


function secExperimentar() {
  return `<button type="button" class="qe-barra" id="qe-barra" data-qe-abrir hidden aria-haspopup="dialog"><span>Quero Experimentar!</span><b data-qe-n>0</b></button>
<p class="qe-toast" id="qe-toast" role="status" aria-live="polite"></p>
<div class="qe-fundo" id="qe-fundo" hidden></div>
<aside class="qe-painel" id="qe-painel" role="dialog" aria-modal="true" aria-labelledby="qe-titulo" hidden>
  <header class="qe-cab">
    <h2 id="qe-titulo">Quero Experimentar!</h2>
    <button type="button" class="qe-fechar" data-qe-fechar aria-label="Fechar a lista">${ico.fechar}</button>
  </header>
  <div class="qe-abas" role="tablist" aria-label="Sua lista">
    <button type="button" role="tab" id="qe-aba-lista" aria-controls="qe-v-lista" aria-selected="true">Lista <b data-qe-n>0</b></button>
    <button type="button" role="tab" id="qe-aba-img" aria-controls="qe-v-img" aria-selected="false" tabindex="-1">Imagem</button>
  </div>
  <div class="qe-corpo">
    <section id="qe-v-lista" role="tabpanel" aria-labelledby="qe-aba-lista">
      <div class="campo qe-nome"><label for="qe-nome">Seu nome <small>(opcional, aparece na imagem)</small></label><input id="qe-nome" type="text" maxlength="30" autocomplete="given-name"></div>
      <div id="qe-lista" class="qe-lista"></div>
      <div class="qe-vazio" id="qe-vazio"><strong>Sua lista está vazia.</strong><span>Toque no <b>+</b> ao lado dos itens do rodízio ou do cardápio. A lista vira uma imagem com a marca do Yojiro para mostrar na mesa.</span><a class="btn btn-contorno-claro" href="#rodizio-itens" data-qe-fechar>Ver itens do rodízio</a></div>
    </section>
    <section id="qe-v-img" role="tabpanel" aria-labelledby="qe-aba-img" hidden>
      <figure class="qe-previa" id="qe-previa"><img alt="Prévia da imagem Quero Experimentar com os itens escolhidos" id="qe-previa-img"></figure>
      <p class="qe-previa-nota" id="qe-previa-nota">Assim a imagem vai sair. Não é um pedido: valores e disponibilidade são confirmados no restaurante.</p>
    </section>
  </div>
  <footer class="qe-acoes">
    <div class="qe-acoes-lin">
      <button type="button" class="btn btn-verm" id="qe-png">Baixar imagem</button>
      <button type="button" class="btn btn-contorno-claro" id="qe-pdf">Baixar PDF</button>
    </div>
    <div class="qe-acoes-lin">
      <button type="button" class="btn btn-contorno-claro" id="qe-compartilhar" hidden>Compartilhar</button>
      <a class="btn btn-contorno-claro" href="#reservar" id="qe-reservar" data-qe-fechar>Levar para a reserva</a>
    </div>
    <div class="qe-acoes-lin qe-acoes-fim"><p class="qe-status" id="qe-status" role="status" aria-live="polite"></p><button type="button" class="qe-limpar" id="qe-limpar">Limpar lista</button></div>
  </footer>
</aside>`;
}

function secRodape() {
  return `<footer class="rodape escuro">
  <div class="rodape-topo">
    <p class="rodape-nome" aria-hidden="true">YOJIRO</p>
    ${hanko('rodape-hanko')}
  </div>
  <div class="rodape-grade">
    <div class="rodape-marca">${logo()}<p>${esc(D.bio)}</p></div>
    <div><h3>Contato</h3><p><a href="tel:${tel.tel}">${esc(tel.exibir)}</a>${D.email ? `<br><a href="mailto:${esc(D.email)}">${esc(D.email)}</a>` : ''}</p>
      <p class="redes"><a href="https://www.instagram.com/${D.instagram.usuario}/" target="_blank" rel="noopener" aria-label="Instagram do Yojiro, ${D.instagram.seguidores} seguidores">${ico.ig}</a></p></div>
    <div><h3>Endereço</h3><p>${esc(end.rua)}<br>${esc(end.bairro)}, ${esc(end.cidade)} - ${esc(end.uf)}<br>CEP ${esc(end.cep)}</p></div>
    <div><h3>Navegue</h3><ul class="rodape-nav"><li><a href="#rodizio">Rodízio</a></li><li><a href="#rodizio-itens">O que entra no rodízio</a></li><li><a href="#valores">Valores</a></li><li><a href="#cardapio">Cardápio</a></li><li><a href="#ambiente">Ambiente</a></li><li><a href="#horarios">Horários</a></li><li><a href="#onde">Onde estamos</a></li>${D.cardapio.pdf ? `<li><a href="${esc(D.cardapio.pdf)}" download>Cardápio em PDF</a></li>` : ''}</ul></div>
  </div>
  <div class="rodape-fim"><p>© ${new Date().getFullYear()} ${esc(D.nome)}. Todos os direitos reservados.</p><p><a href="/privacidade.html">Política de privacidade</a><a href="/CREDITOS.txt">Créditos de imagem</a></p></div>
</footer>
<div class="barra-fixa"><a class="btn btn-verm" href="#reservar">Reservar mesa</a><a class="btn btn-contorno-claro" href="tel:${tel.tel}" aria-label="Ligar para o Yojiro">${ico.tel}</a></div>
<div class="cookies" id="cookies" role="dialog" aria-label="Aviso de privacidade" hidden>
  <p>Usamos medição de visitas só com a sua permissão. Veja a <a href="/privacidade.html">política de privacidade</a>.</p>
  <div><button type="button" class="btn btn-verm" data-cookie="sim">Aceitar</button><button type="button" class="btn btn-contorno-escuro" data-cookie="nao">Recusar</button></div>
</div>`;
}

export function paginaInicial() {
  const titulo = 'Rodízio japonês em São Vicente, all inclusive | Yojiro Sushi';
  const descricao = `Rodízio japonês all inclusive em São Vicente: pratos exclusivos, bebidas e sobremesas à vontade. Valores, calculadora do grupo, horários e reserva. Itararé.`;
  return `${head({ titulo, descricao, caminho: '/', jsonld: [jsonLdRestaurante(), jsonLdFaq()] })}
<body>
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
${secAviso()}
${secTopo()}
<main id="conteudo">
${secHero()}
${secFaixa()}
${secRodizio()}
${secValores()}
${secCardapio()}
${secAmbiente()}
${secBomSaber()}
${secReservar()}
${secAvaliacoes()}
${secHorarios()}
${secOnde()}
${secFaq()}
</main>
${secRodape()}
${secExperimentar()}
<script type="application/json" id="dados-site">${JSON.stringify(dadosCliente()).replace(/</g, '\\u003c')}</script>
<script src="/js/site.js" defer></script>
<script src="/js/experimentar.js" defer></script>
</body>
</html>
`;
}

export function paginaPrivacidade() {
  const p = D.privacidade;
  return `${head({ titulo: 'Política de privacidade | Yojiro Sushi', descricao: 'Como o site do Yojiro Sushi trata dados pessoais, cookies e medição de visitas, conforme a LGPD.', caminho: '/privacidade.html' })}
<body class="pagina-texto">
<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo topo-simples"><a class="topo-logo" href="/" aria-label="Yojiro Sushi, voltar ao site">${logo()}</a><a class="btn btn-contorno-claro" href="/">Voltar ao site</a></header>
<main id="conteudo" class="texto-longo">
  <h1>Política de privacidade</h1>
  <p><small>Atualizada em ${esc(p.atualizadoEm)}. Modelo inicial: revise com um profissional jurídico antes de publicar.</small></p>
  <h2>Quem somos</h2>
  <p>Este site é do ${esc(D.nome)}, ${esc(p.razaoSocial)}, CNPJ ${esc(p.cnpj)}, ${esc(enderecoLinha)}. Responsável pelos dados: ${esc(p.encarregado)}.${D.email ? ` Contato: ${esc(D.email)}.` : ''}</p>
  <h2>Quais dados tratamos</h2>
  <p>O formulário de reserva e a calculadora usam nome, data, horário, número de pessoas, ocasião e observação. Esses dados <strong>não são enviados para um servidor deste site</strong>: eles apenas montam uma mensagem que você envia por conta própria ao restaurante. O WhatsApp, quando usado, tem a sua própria política.</p>
  <p>A lista <strong>Quero Experimentar!</strong> (itens que você marca e o nome opcional) fica guardada <strong>só no seu aparelho</strong>, no armazenamento do navegador, e a imagem ou o PDF são gerados no próprio aparelho. Nada disso é enviado a um servidor deste site. Para apagar, use "Limpar lista" ou limpe os dados do navegador.</p>
  <p>O navegador guarda localmente o último nome digitado e a última escolha na calculadora, para facilitar uma próxima visita. Você pode apagar esses dados nos ajustes do navegador.</p>
  <h2>Medição de visitas e cookies</h2>
  <p>Quando configurados, usamos o Google Tag Manager e o Pixel do Facebook para entender o uso do site e medir anúncios. Eles <strong>só são carregados se você aceitar</strong> no aviso de cookies.</p>
  <h2>Mapa e conteúdo de terceiros</h2>
  <p>A seção Onde estamos exibe um mapa do Google Maps, que pode registrar dados técnicos como o endereço IP. Os links para Instagram, Google e outros serviços levam a sites com políticas próprias.</p>
  <h2>Seus direitos</h2>
  <p>Pela LGPD (Lei 13.709/2018), você pode pedir confirmação de tratamento, acesso, correção, eliminação e informações sobre compartilhamento. Fale com o restaurante pelo telefone ${esc(tel.exibir)}${D.email ? ` ou por ${esc(D.email)}` : ''}.</p>
</main>
</body>
</html>
`;
}

export const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${D.dominio}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>
  <url><loc>${D.dominio}/privacidade.html</loc><changefreq>yearly</changefreq><priority>0.2</priority></url>
</urlset>
`;
export const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${D.dominio}/sitemap.xml\n`;
