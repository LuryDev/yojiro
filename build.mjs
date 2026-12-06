// Gera a pasta dist/ (site estático). Uso: npm run build
import { build, transform } from 'esbuild';
import { createHash } from 'node:crypto';
import { mkdirSync, rmSync, cpSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { dados } from './src/dados.js';
import { paginaInicial, paginaPrivacidade, sitemap, robots } from './src/paginas.js';

const dist = new URL('./dist/', import.meta.url).pathname;
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist + 'js', { recursive: true });
mkdirSync(dist + 'css', { recursive: true });


// Arquivos estáticos (fontes, imagens, favicon, og)
cpSync(new URL('./public/', import.meta.url).pathname, dist, { recursive: true });
if (existsSync('CREDITOS.md')) writeFileSync(dist + 'CREDITOS.txt', readFileSync('CREDITOS.md', 'utf8'));

// CSS e JS (minificados). O hash vai na URL (?v=) para o navegador nunca misturar HTML novo com CSS/JS antigo em cache.
const css = await transform(readFileSync('src/css/main.css', 'utf8'), { loader: 'css', minify: true });
const jsSite = await transform(readFileSync('src/js/site.js', 'utf8'), { minify: true, target: 'es2020' });
const jsQE = await transform(readFileSync('src/js/experimentar.js', 'utf8'), { minify: true, target: 'es2020' });
const versao = createHash('sha1').update(css.code + jsSite.code + jsQE.code).digest('hex').slice(0, 8);
writeFileSync(dist + 'css/main.css', css.code);
writeFileSync(dist + 'js/site.js', jsSite.code.replace('/js/cena3d.js', '/js/cena3d.js?v=' + versao));
writeFileSync(dist + 'js/experimentar.js', jsQE.code);

// Páginas
const comVersao = (html) => html.replace(/(\/css\/main\.css|\/js\/site\.js|\/js\/experimentar\.js)(?=")/g, `$1?v=${versao}`);
writeFileSync(dist + 'index.html', comVersao(paginaInicial()));
writeFileSync(dist + 'privacidade.html', comVersao(paginaPrivacidade()));
writeFileSync(dist + 'sitemap.xml', sitemap());
writeFileSync(dist + 'robots.txt', robots());

// Cena 3D (Three.js só com o que usamos), carregada sob demanda pelo site.js
await build({
  entryPoints: ['src/js/cena3d.js'],
  outfile: dist + 'js/cena3d.js',
  bundle: true, minify: true, format: 'esm', target: 'es2020', legalComments: 'none',
});

console.log('\nBuild pronto em dist/');
if (dados.pendencias.length) {
  console.log('\nPENDÊNCIAS COM O YOJIRO ANTES DE PUBLICAR:');
  dados.pendencias.forEach((p) => console.log('  - ' + p));
}
