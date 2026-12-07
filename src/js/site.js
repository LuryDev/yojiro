/* Yojiro Sushi — comportamento do site. Sem dependências. Os dados vêm de #dados-site (src/dados.js). */
(() => {
  'use strict';
  const D = JSON.parse(document.getElementById('dados-site').textContent);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const brl = (n) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(n);
  const guarda = {
    ler(k) { try { return localStorage.getItem(k); } catch { return null; } },
    gravar(k, v) { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } },
  };

  /* ------------------------------------------------------------ Revelar ao rolar */
  const alvos = $$('[data-rv], .ln, [data-cortina], .v-jp, .sol, .legenda, .cartaz');
  const mapa = new Map(); // elemento observado -> elementos revelados (clip-path zerado não é observável)
  alvos.forEach((el) => {
    const obs = el.hasAttribute('data-cortina') ? el.parentElement : el;
    if (!mapa.has(obs)) mapa.set(obs, []);
    mapa.get(obs).push(el);
  });
  const revelar = (el) => {
    if (el.classList.contains('cartaz')) { $('.cartaz-hanko', el)?.classList.add('bateu'); return; }
    el.classList.add('em');
  };
  if ('IntersectionObserver' in window && !reduzido) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      (mapa.get(e.target) || []).forEach(revelar);
      io.unobserve(e.target);
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    mapa.forEach((_, el) => io.observe(el));
  } else {
    alvos.forEach(revelar);
  }

  /* ------------------------------------------------------------ Contadores */
  $$('[data-contar]').forEach((el) => {
    if (reduzido || !('IntersectionObserver' in window)) return;
    const alvo = Number(el.dataset.contar);
    const dec = Number(el.dataset.dec || 0);
    const fmt = (v) => (dec ? v.toFixed(dec).replace('.', ',') : new Intl.NumberFormat('pt-BR').format(Math.round(v)));
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now(); const dur = 1500;
      const passo = (t) => { const p = Math.min(1, (t - t0) / dur); el.textContent = fmt(alvo * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(passo); };
      requestAnimationFrame(passo);
    }, { threshold: 0.6 });
    io.observe(el);
  });

  /* ------------------------------------------------------------ Barra de progresso (sem scroll-timeline) */
  if (!(window.CSS && CSS.supports('animation-timeline: scroll()'))) {
    let pend = false;
    addEventListener('scroll', () => {
      if (pend) return; pend = true;
      requestAnimationFrame(() => { pend = false; const h = document.documentElement; document.documentElement.style.setProperty('--prog', (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)).toFixed(4)); });
    }, { passive: true });
  }

  /* ------------------------------------------------------------ Menu */
  const btn = $('.menu-btn'); const nav = $('#nav');
  if (btn && nav) {
    const alternar = (abrir) => {
      nav.classList.toggle('aberto', abrir); btn.setAttribute('aria-expanded', String(abrir));
      $('span', btn).textContent = abrir ? 'Fechar' : 'Menu';
      document.body.style.overflow = abrir ? 'hidden' : '';
    };
    btn.addEventListener('click', () => alternar(!nav.classList.contains('aberto')));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) alternar(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('aberto')) { alternar(false); btn.focus(); } });
    matchMedia('(min-width: 1061px)').addEventListener('change', (m) => { if (m.matches) alternar(false); });
  }

  /* ------------------------------------------------------------ Horários: "Aberto agora" (fuso de São Paulo) */
  const partesSP = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short' });
  const DIAS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  function agoraSP(base = new Date()) {
    const p = Object.fromEntries(partesSP.formatToParts(base).map((x) => [x.type, x.value]));
    return { data: `${p.year}-${p.month}-${p.day}`, dow: DIAS[p.weekday], min: Number(p.hour) * 60 + Number(p.minute) };
  }
  const paraMin = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
  const paraFim = (s, ini) => { const f = paraMin(s); return f <= ini ? f + 1440 : f; }; // 00:00 e viradas de dia
  const somaDias = (data, n) => { const [y, m, d] = data.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1, d + n)); return { data: t.toISOString().slice(0, 10), dow: t.getUTCDay() }; };
  const feriadoDe = (data) => D.feriados.find((f) => (typeof f === 'string' ? f : f.data) === data);
  function turnosDe(data, dow) {
    const f = feriadoDe(data);
    if (f && typeof f === 'object') return f.turnos;
    const alvo = f ? 0 : dow;
    return (D.horarios.find((h) => h.dias.includes(alvo)) || { turnos: [] }).turnos;
  }
  const hhmm = (min) => { const m = ((min % 1440) + 1440) % 1440; if (m === 0) return 'meia-noite'; const h = Math.floor(m / 60); const r = m % 60; return r ? `${h}h${String(r).padStart(2, '0')}` : `${h}h`; };
  function estado() {
    const ag = agoraSP();
    // aberto por turno de hoje ou por virada de dia do turno de ontem
    for (const [a, f] of turnosDe(ag.data, ag.dow)) { const ini = paraMin(a); const fim = paraFim(f, ini); if (ag.min >= ini && ag.min < fim) return { aberto: true, ate: fim, ag }; }
    const ontem = somaDias(ag.data, -1);
    for (const [a, f] of turnosDe(ontem.data, ontem.dow)) { const ini = paraMin(a); const fim = paraFim(f, ini); if (fim > 1440 && ag.min < fim - 1440) return { aberto: true, ate: fim - 1440, ag }; }
    for (let i = 0; i < 8; i++) {
      const d = somaDias(ag.data, i);
      for (const [a] of turnosDe(d.data, d.dow)) { const ini = paraMin(a); if (i > 0 || ini > ag.min) return { aberto: false, abre: ini, quando: i, dow: d.dow, ag }; }
    }
    return { aberto: false, ag };
  }
  const NOMES = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  let lanterna = null;
  function pintarStatus() {
    const e = estado();
    let txt;
    if (e.aberto) txt = `Aberto agora, até ${e.ate % 1440 === 0 ? 'a meia-noite' : hhmm(e.ate)}`;
    else if (e.abre != null) txt = `Fechado, abre ${e.quando === 0 ? 'hoje' : e.quando === 1 ? 'amanhã' : NOMES[e.dow]} às ${hhmm(e.abre)}`;
    else txt = 'Veja os horários';
    $$('[data-status]').forEach((el) => { el.dataset.aberto = e.aberto ? '1' : '0'; $('[data-status-texto]', el).textContent = txt; });
    $$('.quadro tr').forEach((tr) => tr.classList.toggle('hoje', tr.dataset.dias.split(',').includes(String(feriadoDe(e.ag.data) ? 0 : e.ag.dow))));
    lanterna?.setAberto(e.aberto);
    return e;
  }
  pintarStatus();
  setInterval(pintarStatus, 60000);

  /* ------------------------------------------------------------ Botões de + e − */
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.passo-b'); if (!b) return;
    const inp = document.getElementById(b.dataset.alvo); if (!inp) return;
    const v = (Number(inp.value) || 0) + Number(b.dataset.passo);
    inp.value = Math.max(Number(inp.min || 0), Math.min(Number(inp.max || 99), v));
    inp.dispatchEvent(new Event('input', { bubbles: true }));
  });

  /* ------------------------------------------------------------ Calculadora */
  const calc = $('#calc');
  const V = D.valores;
  const ent = (id) => Math.max(0, Math.floor(Number($('#' + id)?.value) || 0));
  let ultimoCalc = null;
  if (calc) {
    const faixaAgora = () => {
      const e = estado().ag; const f = feriadoDe(e.data) ? 0 : e.dow; const h = e.min;
      if (f === 0 || f === 6) return 'fim-semana';
      if (h < 16 * 60) return 'almoco';
      return f === 5 ? 'jantar-sexta' : 'jantar-semana';
    };
    const salvo = guarda.ler('yojiro:calc');
    let ini = null; try { ini = salvo && JSON.parse(salvo); } catch { ini = null; }
    const marcar = (id) => { const r = $(`input[name=faixa][value="${id}"]`, calc); if (r) r.checked = true; };
    marcar(ini?.faixa || faixaAgora());
    if (ini) ['adultos', 'k610', 'k5', 'bar'].forEach((k) => { const el = $('#c-' + k); if (el && ini[k] != null) el.value = ini[k]; });
    const atualizar = () => {
      const id = $('input[name=faixa]:checked', calc).value;
      const faixa = V.faixas.find((f) => f.id === id);
      const a = ent('c-adultos'); const k = ent('c-k610'); const k5 = ent('c-k5'); const b = ent('c-bar');
      const pb = V.bariatrico?.ativo ? faixa.preco * (1 - V.bariatrico.percentual / 100) : faixa.preco;
      const total = a * faixa.preco + k * faixa.preco * 0.5 + b * pb;
      $('#calc-valor').textContent = brl(total);
      const partes = [];
      if (a) partes.push(`${a} ${a > 1 ? 'adultos' : 'adulto'} × ${brl(faixa.preco)}`);
      if (k) partes.push(`${k} ${k > 1 ? 'crianças' : 'criança'} de 6 a 10 × ${brl(faixa.preco / 2)}`);
      if (b) partes.push(`${b} ${b > 1 ? 'bariátricos' : 'bariátrico'} × ${brl(pb)}`);
      if (k5) partes.push(`${k5} ${k5 > 1 ? 'crianças' : 'criança'} até 5 anos sem custo`);
      $('#calc-detalhe').textContent = partes.join(' + ') || 'Informe quantas pessoas vão.';
      ultimoCalc = { faixa, a, k, k5, b, total };
      guarda.gravar('yojiro:calc', JSON.stringify({ faixa: id, adultos: a, k610: k, k5, bar: b }));
    };
    calc.addEventListener('input', atualizar);
    calc.addEventListener('change', atualizar);
    calc.addEventListener('submit', (e) => e.preventDefault());
    atualizar();
  }

  /* ------------------------------------------------------------ Reserva */
  const form = $('#form-reserva');
  if (form) {
    const R = D.reserva;
    const selHora = $('#f-hora'); const inpData = $('#f-data'); const erro = $('#f-erro');
    const hoje = agoraSP().data;
    inpData.min = hoje;
    const nomeSalvo = guarda.ler('yojiro:nome'); if (nomeSalvo) $('#f-nome').value = nomeSalvo;
    const opcoesHora = () => {
      selHora.innerHTML = '';
      const v = inpData.value;
      if (!v) { selHora.add(new Option('Escolha a data', '')); return; }
      const [y, m, d] = v.split('-').map(Number);
      const dow = new Date(y, m - 1, d).getDay();
      const ag = agoraSP(); const lista = [];
      for (const [a, f] of turnosDe(v, dow)) {
        const ini = paraMin(a); const fim = paraFim(f, ini) - R.minutosAntesDeFechar;
        for (let t = ini; t <= fim; t += R.passoMinutos) if (v > ag.data || t > ag.min + 30) lista.push(t);
      }
      if (!lista.length) { selHora.add(new Option(v === ag.data ? 'Sem horários restantes hoje' : 'Sem horários neste dia', '')); return; }
      selHora.add(new Option('Escolha o horário', ''));
      lista.forEach((t) => selHora.add(new Option(hhmm(t), hhmm(t))));
    };
    inpData.addEventListener('change', opcoesHora);

    // Estimativa vinda da calculadora
    let anexo = null;
    const resumo = $('#resumo-calc');
    $('#calc-reservar')?.addEventListener('click', () => {
      if (!ultimoCalc) return;
      anexo = ultimoCalc;
      $('#f-adultos').value = anexo.a + anexo.b;
      $('#f-criancas').value = anexo.k + anexo.k5;
      $('#resumo-calc-txt').textContent = `Estimativa da calculadora: ${brl(anexo.total)} (${anexo.faixa.rotulo.toLowerCase()}, ${anexo.faixa.quando.toLowerCase()}).`;
      resumo.hidden = false;
    });
    $('#resumo-calc-x')?.addEventListener('click', () => { anexo = null; resumo.hidden = true; });

    const ent2 = (id) => Math.max(0, Math.floor(Number($('#' + id).value) || 0));
    const DATA_BR = (v) => { const [y, m, d] = v.split('-').map(Number); const dt = new Date(y, m - 1, d); return `${NOMES[dt.getDay()]}, ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`; };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      $$('[aria-invalid]', form).forEach((x) => x.removeAttribute('aria-invalid'));
      const nome = $('#f-nome').value.trim(); const data = inpData.value; const hora = selHora.value;
      const ad = ent2('f-adultos'); const cr = ent2('f-criancas');
      const falta = [];
      if (!nome) falta.push($('#f-nome'));
      if (!data) falta.push(inpData);
      else if (!hora) falta.push(selHora);
      if (ad + cr < 1) falta.push($('#f-adultos'));
      if (ad + cr > R.maxPessoas) falta.push($('#f-adultos'));
      if (falta.length) {
        falta.forEach((x) => x.setAttribute('aria-invalid', 'true'));
        erro.textContent = !nome ? 'Informe o seu nome.' : !data ? 'Escolha a data da reserva.' : !hora ? 'Escolha um horário disponível.' : ad + cr > R.maxPessoas ? `Para mais de ${R.maxPessoas} pessoas, ligue para ${D.telefone}.` : 'Informe pelo menos uma pessoa.';
        falta[0].focus(); return;
      }
      erro.textContent = '';
      guarda.gravar('yojiro:nome', nome);
      const linhas = [
        'Olá, Yojiro! Quero pedir uma reserva.',
        `Nome: ${nome}`,
        `Data: ${DATA_BR(data)}, às ${hora}`,
        `Pessoas: ${ad} ${ad === 1 ? 'adulto' : 'adultos'}${cr ? ` e ${cr} ${cr === 1 ? 'criança' : 'crianças'}` : ''}`,
        `Ocasião: ${$('#f-ocasiao').value}`,
      ];
      const obs = $('#f-obs').value.trim(); if (obs) linhas.push(`Observação: ${obs}`);
      if (anexo) linhas.push(`Estimativa do site: ${brl(anexo.total)}`);
      const qe = window.yojiroQE?.texto?.(); if (qe) linhas.push(qe);
      linhas.push('Aguardo a confirmação, obrigado!');
      const texto = linhas.join('\n');
      if (D.whatsapp) { window.open(`https://wa.me/${D.whatsapp}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener'); return; }
      const pronta = $('#msg-pronta'); $('#msg-texto').value = texto; pronta.hidden = false;
      $('#msg-wa').href = `https://wa.me/?text=${encodeURIComponent(texto)}`;
      pronta.scrollIntoView({ behavior: reduzido ? 'auto' : 'smooth', block: 'nearest' });
    });
    $('#msg-copiar')?.addEventListener('click', async (e) => {
      const b = e.currentTarget; const ta = $('#msg-texto');
      try { await navigator.clipboard.writeText(ta.value); } catch { ta.select(); document.execCommand?.('copy'); }
      b.textContent = 'Mensagem copiada'; setTimeout(() => { b.textContent = 'Copiar mensagem'; }, 2200);
    });
  }

  /* ------------------------------------------------------------ Cardápio: categoria ativa e busca */
  const cats = $$('.cat');
  const palco = $('.cardapio-palco');
  if (cats.length && 'IntersectionObserver' in window) {
    const fotos = $$('.palco-foto'); const rot = $('[data-palco-rotulo]');
    const ativar = (i) => {
      cats.forEach((c, k) => c.classList.toggle('ativa', k === i));
      fotos.forEach((f, k) => f.classList.toggle('ativa', k === i));
      if (palco && fotos[i]) palco.classList.toggle('com-foto', !fotos[i].classList.contains('ph'));
      if (rot) rot.textContent = $('.cat-nome', cats[i]).textContent;
    };
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) ativar(cats.indexOf(e.target)); }), { rootMargin: '-42% 0px -48% 0px' });
    cats.forEach((c) => io.observe(c));
  }
  const busca = $('#busca');
  if (busca) {
    const vazia = $('#busca-vazia');
    busca.addEventListener('input', () => {
      const semAcento = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      const q = semAcento(busca.value.trim()); let achou = 0;
      cats.forEach((c) => {
        let n = 0;
        $$('.grupo', c).forEach((gr) => {
          let ng = 0;
          $$('.itens li', gr).forEach((li) => { const ok = !q || semAcento(li.dataset.busca).includes(q); li.hidden = !ok; if (ok) ng++; });
          gr.hidden = ng === 0; n += ng;
        });
        const soNaBusca = c.classList.contains('cat-rz');
        c.hidden = n === 0 || (soNaBusca && !q); if (!soNaBusca || q) achou += n;
      });
      vazia.hidden = !q || achou > 0;
      if (palco) palco.classList.toggle('busca', !!q);
    });
  }

  /* ------------------------------------------------------------ Rodízio: abas por categoria */
  const abas = $$('.aba'); const paineis = $$('.painel');
  if (abas.length && paineis.length) {
    const barra = $('.abas');
    const ir = (i, foco) => {
      abas.forEach((a, k) => { const on = k === i; a.setAttribute('aria-selected', String(on)); a.tabIndex = on ? 0 : -1; });
      paineis.forEach((p, k) => { p.hidden = k !== i; });
      const a = abas[i];
      if (foco) a.focus();
      if (barra) barra.scrollTo({ left: Math.max(0, a.offsetLeft - 20), behavior: reduzido ? 'auto' : 'smooth' });
    };
    abas.forEach((a, i) => {
      a.addEventListener('click', () => ir(i));
      a.addEventListener('keydown', (e) => {
        const n = abas.length; let alvo = null;
        if (e.key === 'ArrowRight') alvo = (i + 1) % n;
        else if (e.key === 'ArrowLeft') alvo = (i - 1 + n) % n;
        else if (e.key === 'Home') alvo = 0;
        else if (e.key === 'End') alvo = n - 1;
        if (alvo != null) { e.preventDefault(); ir(alvo, true); }
      });
    });
    ir(0);
  }

  /* ------------------------------------------------------------ Galeria */
  const trilho = $('#trilho-gal');
  if (trilho) {
    $$('[data-gal]').forEach((b) => b.addEventListener('click', () => trilho.scrollBy({ left: Number(b.dataset.gal) * trilho.clientWidth * 0.8, behavior: reduzido ? 'auto' : 'smooth' })));
    trilho.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') trilho.scrollBy({ left: 240 }); if (e.key === 'ArrowLeft') trilho.scrollBy({ left: -240 }); });
  }
  const lb = $('#lightbox');
  if (lb) {
    const lista = D.galeria.map((g, i) => ({ ...g, i })).filter((g) => g.src);
    let pos = 0; let origem = null;
    const img = $('img', lb); const cap = $('figcaption', lb);
    const mostrar = (p) => { pos = (p + lista.length) % lista.length; const g = lista[pos]; img.src = g.src; img.alt = g.alt; cap.textContent = g.legenda; };
    const abrir = (i) => { const k = lista.findIndex((g) => g.i === i); if (k < 0) return; origem = document.activeElement; mostrar(k); lb.hidden = false; document.body.style.overflow = 'hidden'; $('.lb-fechar', lb).focus(); };
    const fechar = () => { lb.hidden = true; document.body.style.overflow = ''; origem?.focus(); };
    $$('[data-abrir]').forEach((b) => b.addEventListener('click', () => abrir(Number(b.dataset.abrir))));
    $('.lb-fechar', lb).addEventListener('click', fechar);
    $('.lb-ant', lb).addEventListener('click', () => mostrar(pos - 1));
    $('.lb-prox', lb).addEventListener('click', () => mostrar(pos + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) fechar(); });
    addEventListener('keydown', (e) => {
      if (lb.hidden) return;
      if (e.key === 'Escape') fechar();
      if (e.key === 'ArrowLeft') mostrar(pos - 1);
      if (e.key === 'ArrowRight') mostrar(pos + 1);
      if (e.key === 'Tab') { const f = $$('button', lb); const a = f.indexOf(document.activeElement); e.preventDefault(); f[(a + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    });
  }

  /* ------------------------------------------------------------ Cenas 3D (carregadas sob demanda) */
  const temWebGL = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } };
  const aparelhoFraco = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
  const forcar3D = new URLSearchParams(location.search).get('3d') === '1'; // teste: ?3d=1 ignora a checagem de aparelho fraco
  const pode3D = !reduzido && (forcar3D || !aparelhoFraco) && temWebGL();
  let promessa3d = null;
  const carregar3D = () => (promessa3d ||= import('/js/cena3d.js'));
  if (pode3D && 'IntersectionObserver' in window) {
    const cenas = [['.hero-canvas', 'iniciarNigiri'], ['.hashi-canvas', 'iniciarHashi'], ['.obon-canvas', 'iniciarObon'], ['.lanterna-canvas', 'iniciarLanterna']];
    cenas.forEach(([sel, fn]) => {
      const cv = $(sel); if (!cv) return;
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if (!cv.offsetParent) return; // oculto neste tamanho de tela
        carregar3D().then((m) => {
          const r = m[fn](cv);
          if (fn === 'iniciarLanterna') { lanterna = r; r.setAberto(estado().aberto); }
          cv.parentElement.classList.add('tem3d');
        }).catch(() => {});
      }, { rootMargin: '300px 0px' });
      io.observe(cv.parentElement);
    });
  }

  /* ------------------------------------------------------------ Consentimento (LGPD) e medição */
  const ban = $('#cookies');
  const M = D.medicao || {};
  const temMedicao = M.gtm || M.pixelFacebook;
  function carregarMedicao() {
    if (M.gtm) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      const s = document.createElement('script'); s.async = true; s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(M.gtm)}`; document.head.appendChild(s);
    }
    if (M.pixelFacebook) {
      /* eslint-disable */
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
      /* eslint-enable */
      window.fbq('init', M.pixelFacebook); window.fbq('track', 'PageView');
    }
  }
  if (temMedicao && ban) {
    const c = guarda.ler('yojiro:cookies');
    if (c === 'sim') carregarMedicao();
    else if (c !== 'nao') ban.hidden = false;
    $$('[data-cookie]', ban).forEach((b) => b.addEventListener('click', () => {
      guarda.gravar('yojiro:cookies', b.dataset.cookie); ban.hidden = true;
      if (b.dataset.cookie === 'sim') carregarMedicao();
    }));
  }
})();
