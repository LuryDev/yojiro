// Gera a pasta dist/ (site estático). Uso: npm run build
import { build, transform } from 'esbuild';
import { mkdirSync, rmSync, cpSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { dados } from './src/dados.js';
import { paginaInicial, paginaPrivacidade, sitemap, robots } from './src/paginas.js';

const dist = new URL('./dist/', import.meta.url).pathname;
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist + 'js', { recursive: true });
mkdirSync(dist + 'css', { recursive: true });

// Páginas
writeFileSync(dist + 'index.html', paginaInicial());
writeFileSync(dist + 'privacidade.html', paginaPrivacidade());
writeFileSync(dist + 'sitemap.xml', sitemap());
writeFileSync(dist + 'robots.txt', robots());

// Arquivos estáticos (fontes, imagens, favicon, og)
cpSync(new URL('./public/', import.meta.url).pathname, dist, { recursive: true });
if (existsSync('CREDITOS.md')) writeFileSync(dist + 'CREDITOS.txt', readFileSync('CREDITOS.md', 'utf8'));

// CSS e JS (minificados)
const css = await transform(readFileSync('src/css/main.css', 'utf8'), { loader: 'css', minify: true });
writeFileSync(dist + 'css/main.css', css.code);
const js = await transform(readFileSync('src/js/site.js', 'utf8'), { minify: true, target: 'es2020' });
writeFileSync(dist + 'js/site.js', js.code);
const jsQE = await transform(readFileSync('src/js/experimentar.js', 'utf8'), { minify: true, target: 'es2020' });
writeFileSync(dist + 'js/experimentar.js', jsQE.code);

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
