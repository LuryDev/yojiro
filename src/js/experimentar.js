/* Yojiro Sushi — "Quero Experimentar!": o cliente marca o que quer provar e leva a lista (imagem ou PDF com a marca do Yojiro).
   Sem dependências. A lista fica só neste aparelho (localStorage); nada é enviado a servidor. */
(() => {
  'use strict';
  const D = JSON.parse(document.getElementById('dados-site').textContent);
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CHAVE = 'yojiro:qe';
  const CHAVE_NOME = 'yojiro:qe-nome';
  const guarda = {
    ler(k) { try { return localStorage.getItem(k); } catch { return null; } },
    gravar(k, v) { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } },
  };

  const painel = $('#qe-painel');
  if (!painel) return;
  const fundo = $('#qe-fundo');
  const barra = $('#qe-barra');
  const lista = $('#qe-lista');
  const vazio = $('#qe-vazio');
  const status = $('#qe-status');
  const campoNome = $('#qe-nome');
  const previa = $('#qe-previa');
  const previaImg = $('#qe-previa-img');

  const ORIGENS = ['Rodízio', 'À la carte'];
  let itens = [];
  try {
    const bruto = JSON.parse(guarda.ler(CHAVE) || '[]');
    if (Array.isArray(bruto)) itens = bruto.filter((i) => i && typeof i.id === 'string' && typeof i.nome === 'string').slice(0, 200)
      .map((i) => ({ id: i.id, nome: i.nome.slice(0, 120), cat: String(i.cat || '').slice(0, 60), grupo: String(i.grupo || '').slice(0, 60), origem: ORIGENS.includes(i.origem) ? i.origem : 'Rodízio' }));
  } catch { itens = []; }
  campoNome.value = guarda.ler(CHAVE_NOME) || '';

  const salvar = () => guarda.gravar(CHAVE, JSON.stringify(itens));
  const tem = (id) => itens.some((i) => i.id === id);

  // Ordem do cardápio no site (rodízio primeiro, depois à la carte); itens fora da página vão para o fim.
  const ordenados = () => {
    const pos = new Map($$('.qe').map((b, k) => [b.dataset.qe, k]));
    return [...itens].sort((a, b) => (pos.get(a.id) ?? 1e6) - (pos.get(b.id) ?? 1e6));
  };
  const porOrigem = () => ORIGENS.map((o) => [o, ordenados().filter((i) => i.origem === o)]).filter(([, l]) => l.length);

  /* ------------------------------------------------------------ Tela */
  let timerPrevia = 0;
  const plural = (n) => `${n} ${n === 1 ? 'item' : 'itens'}`;
  const sincronizar = () => {
    $$('.qe').forEach((b) => b.setAttribute('aria-pressed', String(tem(b.dataset.qe))));
    $$('[data-qe-n]').forEach((e) => { e.textContent = String(itens.length); });
    const aberto = !painel.hidden;
    if (barra) barra.hidden = itens.length === 0 || aberto;
    const resumo = $('#resumo-qe');
    if (resumo) {
      resumo.hidden = itens.length === 0;
      $('#resumo-qe-txt').textContent = `Sua lista Quero Experimentar! (${plural(itens.length)}) vai junto com a mensagem.`;
    }
    desenharLista();
    if (aberto) { clearTimeout(timerPrevia); timerPrevia = setTimeout(atualizarPrevia, 300); }
  };

  const desenharLista = () => {
    lista.textContent = '';
    const grupos = porOrigem();
    vazio.hidden = itens.length > 0;
    $('#qe-png').disabled = $('#qe-pdf').disabled = $('#qe-limpar').disabled = itens.length === 0;
    const comp = $('#qe-compartilhar'); if (comp) comp.disabled = itens.length === 0;
    grupos.forEach(([origem, lst]) => {
      const sec = document.createElement('section'); sec.className = 'qe-sec';
      const h = document.createElement('h3'); h.textContent = origem === 'Rodízio' ? 'No rodízio' : 'À la carte'; sec.append(h);
      const cats = [...new Set(lst.map((i) => i.cat))];
      cats.forEach((cat) => {
        const sub = document.createElement('h4'); sub.textContent = cat; sec.append(sub);
        const ul = document.createElement('ul');
        lst.filter((i) => i.cat === cat).forEach((i) => {
          const li = document.createElement('li');
          const t = document.createElement('span'); t.textContent = i.nome;
          if (i.grupo && i.grupo !== cat) { const g = document.createElement('small'); g.textContent = i.grupo; t.append(g); }
          const x = document.createElement('button'); x.type = 'button'; x.className = 'qe-rem'; x.dataset.rem = i.id;
          x.setAttribute('aria-label', `Remover da lista: ${i.nome}`); x.textContent = '×';
          li.append(t, x); ul.append(li);
        });
        sec.append(ul);
      });
      lista.append(sec);
    });
  };

  const alternar = (btn) => {
    const id = btn.dataset.qe;
    if (tem(id)) itens = itens.filter((i) => i.id !== id);
    else itens.push({ id, nome: btn.dataset.nome, cat: btn.dataset.cat, grupo: btn.dataset.grupo, origem: btn.dataset.origem });
    salvar(); sincronizar();
    if (barra && !barra.hidden && !reduzido) { barra.classList.remove('pop'); void barra.offsetWidth; barra.classList.add('pop'); }
  };

  /* ------------------------------------------------------------ Abrir e fechar */
  let abridor = null;
  const focaveis = () => $$('button:not([disabled]), a[href], input, [tabindex]:not([tabindex="-1"])', painel).filter((e) => !e.hidden && e.offsetParent !== null);
  const abrir = (de) => {
    abridor = de || document.activeElement;
    painel.hidden = false; fundo.hidden = false;
    document.documentElement.classList.add('qe-aberto');
    void painel.offsetWidth;
    painel.classList.add('aberto'); fundo.classList.add('aberto');
    sincronizar();
    $('.qe-fechar', painel).focus({ preventScroll: true });
  };
  const fechar = () => {
    if (painel.hidden) return;
    painel.classList.remove('aberto'); fundo.classList.remove('aberto');
    document.documentElement.classList.remove('qe-aberto');
    const fim = () => { painel.hidden = true; fundo.hidden = true; sincronizar(); };
    if (reduzido) fim(); else setTimeout(fim, 520);
    if (abridor && abridor.focus && document.contains(abridor)) abridor.focus({ preventScroll: true });
    status.textContent = '';
  };

  document.addEventListener('click', (e) => {
    const t = e.target;
    const add = t.closest('.qe'); if (add) { alternar(add); return; }
    const rem = t.closest('[data-rem]');
    if (rem) { itens = itens.filter((i) => i.id !== rem.dataset.rem); salvar(); sincronizar(); return; }
    const ab = t.closest('[data-qe-abrir]'); if (ab) { abrir(ab); return; }
    if (t.closest('[data-qe-fechar]') || t === fundo) fechar();
  });
  document.addEventListener('keydown', (e) => {
    if (painel.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); fechar(); return; }
    if (e.key !== 'Tab') return;
    const f = focaveis(); if (!f.length) return;
    const a = f[0]; const z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  campoNome.addEventListener('input', () => { guarda.gravar(CHAVE_NOME, campoNome.value.trim()); clearTimeout(timerPrevia); timerPrevia = setTimeout(atualizarPrevia, 400); });
  $('#qe-limpar').addEventListener('click', () => { itens = []; salvar(); sincronizar(); status.textContent = 'Lista limpa.'; });

  /* ------------------------------------------------------------ Imagem */
  const COR = { fundo: '#0B0A0A', papel: '#EFE6D6', verm: '#D4141F', vermClaro: '#EF3B45', suave: 'rgba(239,230,214,.7)', linha: 'rgba(239,230,214,.24)' };
  const F_TIT = '"Dela Gothic One","Archivo Black","Arial Black",sans-serif';
  const F_TXT = '"Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",system-ui,sans-serif';
  let promessaFontes = null;
  const fontes = () => (promessaFontes ||= Promise.all([
    document.fonts.load(`400 40px ${F_TIT}`, 'Quero Experimentar! 寿司'),
    document.fonts.load(`500 30px ${F_TXT}`, 'Quero'),
    document.fonts.load(`700 30px ${F_TXT}`, 'Quero'),
  ]).catch(() => {}));

  const quebrar = (ctx, texto, maxW) => {
    const out = []; let atual = '';
    texto.split(/\s+/).forEach((p) => {
      const t = atual ? `${atual} ${p}` : p;
      if (ctx.measureText(t).width <= maxW || !atual) atual = t; else { out.push(atual); atual = p; }
    });
    if (atual) out.push(atual);
    return out;
  };
  const ajustar = (ctx, texto, familia, peso, max, maxW) => {
    let s = max;
    do { ctx.font = `${peso} ${s}px ${familia}`; s -= 2; } while (ctx.measureText(texto).width > maxW && s > 20);
    return s + 2;
  };
  const espacado = (ctx, texto, x, y, sp) => { let cx = x; for (const ch of texto) { ctx.fillText(ch, cx, y); cx += ctx.measureText(ch).width + sp; } return cx; };

  const pintar = (ctx, W, desenhar) => {
    const M = 72; const maxW = W - M * 2; let y = 0;
    const T = (txt, x, yy) => { if (desenhar) ctx.fillText(txt, x, yy); };
    ctx.textBaseline = 'alphabetic';
    // marca
    if (desenhar) {
      ctx.fillStyle = COR.verm; ctx.fillRect(0, 0, W, 14);
      ctx.fillStyle = COR.papel; ctx.font = `400 64px ${F_TIT}`; ctx.fillText('YOJIRO', M, 138);
      ctx.fillStyle = COR.vermClaro; ctx.font = `700 22px ${F_TXT}`; espacado(ctx, 'SUSHI', M + 4, 176, 16);
      const hx = W - M - 112; const hy = 76;
      ctx.fillStyle = COR.verm; ctx.fillRect(hx, hy, 112, 112);
      ctx.strokeStyle = COR.papel; ctx.lineWidth = 3; ctx.strokeRect(hx + 8, hy + 8, 96, 96);
      ctx.fillStyle = COR.papel; ctx.font = `400 42px ${F_TIT}`; ctx.textAlign = 'center';
      ctx.fillText('寿', hx + 56, hy + 56); ctx.fillText('司', hx + 56, hy + 98); ctx.textAlign = 'left';
    }
    y = 250;
    // título
    const s1 = ajustar(ctx, 'Quero', F_TIT, 400, 150, maxW);
    if (desenhar) { ctx.fillStyle = COR.papel; ctx.font = `400 ${s1}px ${F_TIT}`; ctx.fillText('Quero', M, y + s1 * 0.86); }
    y += s1 * 1.02;
    const s2 = ajustar(ctx, 'Experimentar!', F_TIT, 400, 120, maxW);
    if (desenhar) { ctx.fillStyle = COR.vermClaro; ctx.font = `400 ${s2}px ${F_TIT}`; ctx.fillText('Experimentar!', M, y + s2 * 0.86); }
    y += s2 * 1.12 + 26;
    const nome = campoNome.value.trim();
    if (desenhar) { ctx.fillStyle = COR.papel; ctx.font = `700 36px ${F_TXT}`; }
    T(nome ? `Lista de ${nome}` : 'Minha lista para a mesa', M, y + 30); y += 52;
    if (desenhar) { ctx.fillStyle = COR.suave; ctx.font = `500 25px ${F_TXT}`; }
    T(`${plural(itens.length)} · montada em ${new Date().toLocaleDateString('pt-BR')}`, M, y + 22); y += 62;
    if (desenhar) { ctx.fillStyle = COR.linha; ctx.fillRect(M, y, maxW, 2); }
    y += 52;

    const colW = (maxW - 56) / 2;
    porOrigem().forEach(([origem, lst]) => {
      if (desenhar) { ctx.fillStyle = COR.verm; ctx.fillRect(M, y - 22, 36, 6); ctx.fillStyle = COR.vermClaro; ctx.font = `700 24px ${F_TXT}`; espacado(ctx, origem === 'Rodízio' ? 'NO RODÍZIO' : 'À LA CARTE', M + 54, y - 12, 7); }
      y += 36;
      [...new Set(lst.map((i) => i.cat))].forEach((cat) => {
        if (desenhar) { ctx.fillStyle = COR.papel; ctx.font = `400 38px ${F_TIT}`; }
        T(cat, M, y + 30); y += 62;
        const doCat = lst.filter((i) => i.cat === cat);
        [...new Set(doCat.map((i) => i.grupo))].forEach((grupo) => {
          if (grupo && grupo !== cat) {
            if (desenhar) { ctx.fillStyle = COR.suave; ctx.font = `700 21px ${F_TXT}`; espacado(ctx, grupo.toUpperCase(), M, y + 14, 4); }
            y += 38;
          }
          const its = doCat.filter((i) => i.grupo === grupo);
          ctx.font = `500 31px ${F_TXT}`;
          for (let k = 0; k < its.length; k += 2) {
            const a = quebrar(ctx, its[k].nome, colW - 34);
            const b = its[k + 1] ? quebrar(ctx, its[k + 1].nome, colW - 34) : [];
            const n = Math.max(a.length, b.length);
            if (desenhar) {
              ctx.fillStyle = COR.papel; ctx.font = `500 31px ${F_TXT}`;
              [a, b].forEach((ls, c) => {
                if (!ls.length) return;
                const x = M + c * (colW + 56);
                ctx.save(); ctx.fillStyle = COR.verm; ctx.fillRect(x, y + 8, 13, 13); ctx.restore();
                ls.forEach((ln, r) => ctx.fillText(ln, x + 34, y + 26 + r * 40));
              });
            }
            y += n * 40 + 16;
          }
          y += 8;
        });
        y += 18;
      });
      y += 18;
    });

    // rodapé
    if (desenhar) { ctx.fillStyle = COR.linha; ctx.fillRect(M, y, maxW, 2); }
    y += 56;
    if (desenhar) { ctx.fillStyle = COR.papel; ctx.font = `700 30px ${F_TXT}`; }
    T('Mostre esta lista ao garçom e peça sem esquecer nada.', M, y); y += 44;
    if (desenhar) { ctx.fillStyle = COR.suave; ctx.font = `500 22px ${F_TXT}`; }
    const aviso = quebrar(ctx, 'Lista de desejos, não é um pedido. Valores e disponibilidade são confirmados no restaurante.', maxW);
    aviso.forEach((ln) => { T(ln, M, y); y += 32; });
    y += 22;
    if (desenhar) { ctx.fillStyle = COR.papel; ctx.font = `700 24px ${F_TXT}`; }
    T(`${D.nome || 'Yojiro Sushi'} · ${D.telefone}${D.instagram ? ` · @${D.instagram}` : ''}`, M, y); y += 34;
    if (desenhar) { ctx.fillStyle = COR.suave; ctx.font = `500 21px ${F_TXT}`; }
    quebrar(ctx, D.endereco || '', maxW).forEach((ln) => { T(ln, M, y); y += 30; });
    y += 40;
    if (desenhar) { ctx.fillStyle = COR.verm; ctx.fillRect(0, ctx.canvas.height - 14, W, 14); }
    return y;
  };

  const montarCanvas = async () => {
    await fontes();
    const W = 1080;
    const c = document.createElement('canvas'); c.width = W; c.height = 400;
    let h = pintar(c.getContext('2d'), W, false);
    h = Math.max(Math.ceil(h), 1350);
    c.width = W; c.height = h; // redimensionar limpa o canvas
    const ctx = c.getContext('2d');
    ctx.fillStyle = COR.fundo; ctx.fillRect(0, 0, W, h);
    pintar(ctx, W, true);
    return c;
  };
  const paraBlob = (c, tipo, q) => new Promise((ok, falha) => c.toBlob((b) => (b ? ok(b) : falha(new Error('canvas'))), tipo, q));

  let urlPrevia = '';
  let versaoPrevia = 0;
  const atualizarPrevia = async () => {
    if (painel.hidden) return;
    if (!itens.length) { previa.hidden = true; return; }
    const v = ++versaoPrevia;
    try {
      const c = await montarCanvas(); const b = await paraBlob(c, 'image/jpeg', 0.82);
      if (v !== versaoPrevia) return;
      if (urlPrevia) URL.revokeObjectURL(urlPrevia);
      urlPrevia = URL.createObjectURL(b); previaImg.src = urlPrevia; previa.hidden = false;
    } catch { previa.hidden = true; }
  };

  /* ------------------------------------------------------------ PDF (uma página, imagem JPEG embutida) */
  const montarPdf = (jpeg, w, h) => {
    const enc = new TextEncoder(); const partes = []; const offs = []; let tam = 0;
    const add = (u8) => { partes.push(u8); tam += u8.length; };
    const txt = (s) => add(enc.encode(s));
    const obj = (n, corpo) => { offs[n] = tam; txt(`${n} 0 obj\n${corpo}\nendobj\n`); };
    const pw = 595.28; const ph = +(pw * h / w).toFixed(2);
    txt('%PDF-1.4\n');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
    offs[4] = tam;
    txt(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);
    add(jpeg); txt('\nendstream\nendobj\n');
    const cont = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
    obj(5, `<< /Length ${cont.length} >>\nstream\n${cont}\nendstream`);
    const xref = tam;
    let x = 'xref\n0 6\n0000000000 65535 f \n';
    for (let n = 1; n <= 5; n++) x += `${String(offs[n]).padStart(10, '0')} 00000 n \n`;
    txt(`${x}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    const out = new Uint8Array(tam); let p = 0; partes.forEach((u) => { out.set(u, p); p += u.length; });
    return new Blob([out], { type: 'application/pdf' });
  };

  /* ------------------------------------------------------------ Ações */
  const baixar = (blob, nome) => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
  const ocupado = (btn, f) => async () => {
    if (!itens.length) return;
    const t = btn.textContent; btn.disabled = true; btn.textContent = 'Gerando…';
    try { await f(); } catch { status.textContent = 'Não foi possível gerar agora. Tente de novo.'; }
    btn.textContent = t; btn.disabled = itens.length === 0;
  };
  const NOME_ARQ = 'quero-experimentar-yojiro';
  $('#qe-png').addEventListener('click', ocupado($('#qe-png'), async () => {
    const b = await paraBlob(await montarCanvas(), 'image/png'); baixar(b, `${NOME_ARQ}.png`); status.textContent = 'Imagem baixada.';
  }));
  $('#qe-pdf').addEventListener('click', ocupado($('#qe-pdf'), async () => {
    const c = await montarCanvas(); const jpg = new Uint8Array(await (await paraBlob(c, 'image/jpeg', 0.92)).arrayBuffer());
    baixar(montarPdf(jpg, c.width, c.height), `${NOME_ARQ}.pdf`); status.textContent = 'PDF baixado.';
  }));
  const bComp = $('#qe-compartilhar');
  try {
    const teste = new File([''], 't.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [teste] })) bComp.hidden = false;
  } catch { /* sem compartilhamento de arquivos */ }
  bComp.addEventListener('click', ocupado(bComp, async () => {
    const b = await paraBlob(await montarCanvas(), 'image/png');
    try { await navigator.share({ files: [new File([b], `${NOME_ARQ}.png`, { type: 'image/png' })], title: 'Quero Experimentar! · Yojiro Sushi' }); status.textContent = ''; }
    catch (e) { if (e && e.name !== 'AbortError') status.textContent = 'Não foi possível compartilhar. Use "Baixar imagem".'; }
  }));

  // Texto para a mensagem de reserva (usado pelo formulário em site.js)
  window.yojiroQE = {
    quantidade: () => itens.length,
    texto: () => {
      if (!itens.length) return '';
      const linhas = ['Quero experimentar (lista do site):'];
      porOrigem().forEach(([o, l]) => {
        const nomes = l.map((i) => i.nome);
        const mostra = nomes.slice(0, 25).join(', ') + (nomes.length > 25 ? ` e mais ${nomes.length - 25}` : '');
        linhas.push(`${o === 'Rodízio' ? 'No rodízio' : 'À la carte'}: ${mostra}`);
      });
      return linhas.join('\n');
    },
  };

  sincronizar();
})();
