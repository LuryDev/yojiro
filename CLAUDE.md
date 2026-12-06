# CLAUDE.md: site novo do Yojiro Sushi (São Vicente - SP)

Leia este arquivo inteiro antes de mexer em qualquer coisa. Responda em português do Brasil.

## Quem é o usuário e o que ele quer

Luiz Miguel, estudante de Informática para Internet (Etec) que faz sites como freelancer. Está montando o primeiro site do restaurante japonês **Yojiro Sushi** (Av. Presidente Wilson, 65, Itararé, São Vicente - SP), que hoje só tem Instagram (@yojirosushisaovicente) e ficha do Google.

O pedido original está em `contexto/PROMPT-Yojiro-Sushi.md` e `contexto/referencias/` (prints). Pontos que o prompt exige:

- Direção: vintage + oriental + minimalista, usando a identidade do Yojiro, animações de rolagem e até 4 objetos 3D detalhados. **Não pode parecer feito por IA nem template** (é o requisito mais importante).
- Cores: #0B0A0A, #D4141F, branco, #EFE6D6, #1A1716, #8E1219. Sem rosa/magenta, degradê roxo, glow, fundo quadriculado ou pontilhado, nem fonte serifada.
- Fontes: Dela Gothic One (títulos), Zen Kaku Gothic New (texto), rótulos em caixa-alta espaçada.
- Logo só em texto (não redesenhar pincel nem hashis vermelhos); pedir o arquivo ao dono.
- Toques vintage: grão de papel de arroz, numeração, carimbo hanko (quadrado vermelho com "Y"), filetes finos, texto vertical. Japonês só o confirmado: 寿司 e 食べ放題 (marcado [CONFIRMAR]).
- 14 seções, cada uma com layout próprio: aviso, menu (com "Aberto agora" e "Reservar" fixo no celular), hero, rodízio, valores + calculadora, cardápio com busca e botão de PDF, ambiente, bom saber, reservar, avaliações, horários, onde estamos, FAQ, rodapé.
- Animações de 500 a 900 ms, só transform/opacity/clip-path, respeitando prefers-reduced-motion. SEO local com JSON-LD (Restaurant e FAQPage), sitemap, robots, viewport que permite zoom. Dados num objeto único e editável. Meta: Lighthouse acima de 90 no celular.
- Entrega: ZIP com LEIA-ME, git iniciado, pronto para a Vercel.

## Estado atual: pronto para entregar, faltam só insumos do dono

Tudo está implementado e testado (Chromium/Playwright em 1440, 1024, 768 e 390 px; sem erros de console, sem rolagem horizontal; "Aberto agora" testado com relógio simulado em turnos, virada de meia-noite e feriado; calculadora e formulário conferidos).

Não verificados por falta de rede no ambiente: **Lighthouse** (o `npx lighthouse` foi negado pelo classificador do ambiente; foram medidos pesos: HTML ≈ 9 KB gz, CSS ≈ 8 KB gz, JS ≈ 6 KB gz, fontes ≈ 90 KB, cena3d ≈ 136 KB gz carregada sob demanda) e o **iframe do Google Maps**.

## Pedido pendente que vale para os dois sites (Dojô e Yojiro)

O usuário disse: "as fotos é pra vc pegar num banco grátis na internet". O ambiente **não conseguiu**: o proxy de saída devolve 403/000 para images.unsplash.com, images.pexels.com, pixabay.com e upload.wikimedia.org. Não se contorna. Se a sessão nova tiver a mesma restrição: (1) o usuário libera os domínios em claude.ai > Configurações > Capacidades, ou (2) anexa as fotos, ou (3) use outra via legítima (navegador conectado). Ao receber fotos: WebP até 1600 px em `public/img/`, preencher `fotos` e `galeria[].src` em `src/dados.js`, escrever `alt`, registrar autor/link/licença em `CREDITOS.md` e rodar `npm run build`. Nunca dizer que foto de banco é do Yojiro; não usar prints do Instagram sem autorização; sem foto de pessoa pública. Com foto no `hero`, conferir o contraste do título (`.hero-foto`, opacidade .35).

## Pendências que dependem do Yojiro (não inventar)

Lista em `dados.pendencias` (aparece a cada build): valores atuais (vieram de um story de ago/2026), regras kids, bebidas incluídas, bariátricos 20% e aniversariante, horários e feriados, WhatsApp e e-mail (`whatsapp` vazio: o formulário gera mensagem para copiar + botão de ligar), PDF e itens do cardápio, logo, fotos, manobrista/grupos (comentados em `bomSaber`), autorização das avaliações, domínio (`yojirosushi.com.br` é palpite), revisão do 寿司/食べ放題, dados da política de privacidade.

## Comandos

```bash
npm install
npm run build      # dist/
npm run dev        # build + serve em http://localhost:4173  (use ?3d=1 para forçar o 3D em máquina fraca)
```

## Arquitetura e convenções

- `src/dados.js` é a única fonte do conteúdo. `src/paginas.js` gera o HTML (funções `secXxx`, `linhas()`, `foto()`, `head()`, JSON-LD). `src/css/main.css`, `src/js/site.js` e `src/js/cena3d.js` (Three.js, importado sob demanda e empacotado pelo esbuild em `build.mjs`).
- Fontes hospedadas via fontsource (sem CDN). Os kanji usam recortes `.woff` com `unicode-range` por caractere em `public/fontes/jp-*.woff`; se mudar o texto japonês, gere novos recortes com `pyftsubset`.
- As imagens `public/img/cena-*.webp` são renderizações transparentes das cenas 3D usadas como fallback; se mudar uma cena, regenere (captura com Playwright e WebGL via SwiftShader: `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`).
- Armadilhas já resolvidas: IntersectionObserver zera alvos com `clip-path` total (observe o pai); `backdrop-filter` cria bloco de contenção para filhos `position: fixed` (o menu mobile quebra); text-stroke em fonte variável mostra contornos sobrepostos; o ambiente do teste reporta 2 núcleos, então o 3D só liga com `?3d=1`.
- Commits terminam com as linhas de atribuição pedidas pelo ambiente. Nunca use rede fora dos gerenciadores de pacote e do GitHub.

## Atualização (dez/2026)

- Objetos 3D refeitos sem formas de caixa (prato redondo com dois nigiri, hashi sobre seixo, bandeja oval, chōchin). As imagens `public/img/cena-*.webp` foram regeneradas; se mudar `cena3d.js`, regenere (página de teste que importa `dist/js/cena3d.js`, canvas transparente, Playwright com SwiftShader).
- Rodízio em destaque: faixa de itens, contador, abas por categoria (`rodizioMenu`). Cardápio agora é à la carte (bebidas, drinks, sobremesas) com preços.
- `CARDÁPIO.pdf` do usuário é do Shin-Gourmet (outra marca, preços de rodízio diferentes): itens usados, valores do site mantidos, tudo marcado [CONFIRMAR].


## Quero Experimentar! (dez/2026)
O cliente toca no + de cada item (rodízio e à la carte), monta a lista e baixa uma **imagem (PNG) ou PDF** com a marca do Yojiro, ou compartilha. A lista também entra na mensagem de reserva.
- No painel: abas Lista e Imagem (prévia), quantidade por item (1 a 9), nome opcional, baixar PNG/PDF, compartilhar e levar para a reserva.
- Código: `src/js/experimentar.js` (seleção, painel, canvas, PDF), botões gerados em `src/paginas.js` (`qeBtn`, `secExperimentar`), estilos no fim de `src/css/main.css`.
- A lista fica só no aparelho do cliente (localStorage); nada vai a servidor. A imagem não mostra preços, porque os valores à la carte ainda estão [CONFIRMAR].
- Itens vêm de `rodizioMenu` e `cardapio` em `src/dados.js`: ao trocar um item, o botão e a imagem acompanham.
- Ainda não existe painel para o dono editar o cardápio: hoje a edição é em `src/dados.js` e novo deploy.
- `whatsapp` em `src/dados.js` está vazio: a reserva gera a mensagem para copiar e o telefone para ligar. Preencher o número quando o restaurante confirmar.

## Cache
O build coloca `?v=<hash>` nas URLs de CSS e JS (`build.mjs`), para o navegador nunca misturar HTML novo com CSS/JS antigo. Sempre publique a pasta `dist/` inteira.
