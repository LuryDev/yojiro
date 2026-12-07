# Novo site do Yojiro Sushi (São Vicente - SP)

Site estático (HTML, CSS e JavaScript), sem framework. Todo o conteúdo editável fica em **`src/dados.js`**. Menu, rodapé, mapa, SEO, calculadora, formulário de reserva e "Aberto agora" leem esse arquivo.

## Antes de publicar

O site ainda não tem fotos do Yojiro nem algumas informações que só o restaurante confirma. A lista está no fim de `src/dados.js` (campo `pendencias`) e aparece no terminal a cada build. Resumo:

- Valores atuais: os de `valores.faixas` vieram de um story do Instagram de ago/2026. Confirme também as regras kids, o desconto de bariátricos (20%) e quais bebidas estão incluídas.
- Horários e feriados (a lista de `feriados` usa o horário de domingo).
- Número de WhatsApp para reservas e e-mail. Enquanto `whatsapp` estiver vazio, o formulário gera uma mensagem para copiar e há botão de ligar para (13) 3395-5244.
- Cardápio: os itens vieram do `CARDÁPIO.pdf` enviado, que leva a marca **Shin-Gourmet** e valores de rodízio diferentes dos do Yojiro. Confirme que é mesmo o cardápio do Yojiro, os preços à la carte e quais bebidas entram no rodízio. O PDF não é oferecido para download (`cardapio.pdf` vazio).
- Logo em arquivo e fotos reais com autorização.
- Manobrista/estacionamento, grupos e eventos (estão comentados em `bomSaber`).
- Autorização para usar os trechos das avaliações.
- Quem registra o domínio (`yojirosushi.com.br` é um palpite; confirme).
- Conferir com quem lê japonês: 寿司 e 食べ放題.
- Política de privacidade: é um modelo. Preencha razão social e CNPJ e peça revisão jurídica.

## Rodar no computador

```bash
npm install
npm run build        # gera a pasta dist/
npm run dev          # gera e abre em http://localhost:4173
```

Para ver os objetos 3D em um aparelho que o site considera fraco (poucos núcleos ou pouca memória), abra a página com `?3d=1` no final do endereço.

## Como trocar as coisas (tudo em `src/dados.js`)

| O que | Onde |
|---|---|
| Endereço, telefone, WhatsApp, e-mail, Instagram | `endereco`, `telefone`, `whatsapp`, `email`, `instagram` |
| Horários | `horarios` (0 = domingo ... 6 = sábado; `'00:00'` como fechamento = meia-noite; vários turnos por dia) |
| Feriados | `feriados`: texto `'2026-12-25'` (usa horário de domingo) ou `{ data: '2026-12-31', turnos: [['18:30','01:00']] }` |
| Faixa de aviso no topo | `aviso.texto` (vazio esconde a faixa) |
| Nota e total de avaliações | `google.nota`, `google.avaliacoes`, `google.atualizadoEm` |
| Valores do rodízio, kids e bariátricos | `valores` (a calculadora usa esses números) |
| O que entra no rodízio | `rodizioMenu` (grupos e itens; a contagem "76 opções" é calculada) |
| Cardápio à la carte | `cardapio.categorias[].grupos[].itens` (`{ nome, descricao, preco }`, ou `precoGrupo` no grupo); PDF em `cardapio.pdf` |
| Avaliações em texto | `avaliacoes` |
| Perguntas frequentes | `faq` (`{tel}` vira o telefone) |
| Google Tag Manager e Pixel | `medicao.gtm`, `medicao.pixelFacebook` |

Depois de editar, rode `npm run build` (na Vercel isso é automático a cada envio ao GitHub).

### Fotos

1. Coloque os arquivos (de preferência WebP, até 1600 px de largura) em `public/img/`.
2. Em `src/dados.js`, preencha o caminho em `fotos` (por exemplo `hero: '/img/hero.webp'`) e em `galeria[].src`.
3. Onde não há foto aparece um espaço marcado "foto pendente". No HTML gerado há um comentário `TROCAR FOTO` em cada um.

Use só fotos do próprio Yojiro, com autorização. Se usar foto de banco gratuito, registre em `CREDITOS.md` e não diga que é do restaurante.

### Logo

O site monta "YOJIRO / SUSHI" só com texto (Dela Gothic One). O pincel e os hashis vermelhos da identidade não foram redesenhados. Quando o dono enviar o arquivo da logo, troque a função `logo()` em `src/paginas.js` por uma tag `<img>`.

## Publicar na Vercel e apontar o domínio

1. Crie um repositório no GitHub e envie esta pasta (`git remote add origin ...` e `git push -u origin main`).
2. Na Vercel: Add New, Project, escolha o repositório. O `vercel.json` já define o build (`npm run build`) e a saída (`dist`).
3. Em Settings, Domains, adicione o domínio e o `www`. A Vercel mostra os registros DNS a criar no provedor do domínio.
4. Troque `dominio` em `src/dados.js` pelo endereço real (ele vale para canonical, OG, sitemap e dados estruturados) e rode o build de novo.
5. Envie `/sitemap.xml` no Google Search Console.
6. Coloque o endereço do site no Perfil da Empresa no Google e troque o linklist.bio do Instagram (`@yojirosushisaovicente`) pelo link do site.

## Animações e acessibilidade

- Título com varredura em `clip-path`, carimbo (hanko) que "bate" no cartaz de valores, contadores e barra de progresso. Só `transform`, `opacity` e `clip-path` são animados, entre 500 e 900 ms. A barra de progresso e a saída do sol do hero usam CSS ligado à rolagem onde o navegador suporta; o resto entra por IntersectionObserver.
- Os quatro objetos 3D (nigiri no início, hashi no rodízio, obon no cardápio, chōchin nos horários) carregam só quando estão perto da tela. A lanterna acende quando o restaurante está aberto. Sem WebGL, em aparelho fraco ou com "reduzir movimento", aparece uma imagem estática do mesmo objeto.
- O zoom por pinça está liberado no celular. Foco visível, rótulos de formulário e contraste foram revisados.

## Privacidade (LGPD)

- O formulário de reserva e a calculadora não enviam dados para servidor: só montam uma mensagem.
- O aviso de cookies só aparece se houver ID de GTM ou Pixel em `medicao`, e a medição só carrega depois do "Aceitar".
- O navegador guarda apenas o último nome digitado, a última escolha da calculadora e a resposta do aviso de cookies.

## Estrutura

```
src/dados.js        conteúdo editável
src/paginas.js      gera o HTML (seções, SEO, JSON-LD)
src/css/main.css    estilos
src/js/site.js      comportamento (reserva, calculadora, status, busca, rolagem)
src/js/cena3d.js    objetos 3D (Three.js, carregado sob demanda)
public/             fontes, ícones, imagem de compartilhamento, pasta img/
build.mjs           gera dist/
dist/               site pronto
contexto/           prompt original e prints de referência
```


## Foto de banco (dez/2026)
Só a foto do topo do site é de banco gratuito (Pexels), marcada como ilustrativa nos créditos. Fachada, salão, equipe e pratos seguem como "foto pendente". Troque pela foto real do Yojiro em `src/dados.js` (`fotos.hero` e `galeria`).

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

## Revisão da proposta (07/12/2026)
- "ALL INCLUSIVE" no topo, rodízio, valores, FAQ e SEO. Horários e condições especiais junto da tabela de preços.
- Cardápio: atalhos e busca que inclui os pratos do rodízio (sem diferenciar acentos).
- Reserva: sem o número do restaurante, "Abrir no WhatsApp" abre a mensagem pronta e o cliente escolhe a conversa. Com `whatsapp` preenchido, vai direto para o restaurante.
- `dominio` agora é o endereço publicado (yojiro-nine.vercel.app). Isso substitui o palpite yojirosushi.com.br citado acima.
- Continua pendente: fotos reais, logo, número do WhatsApp, confirmação de preços/cardápio e painel de edição para o dono (hoje: `src/dados.js` + novo deploy).
