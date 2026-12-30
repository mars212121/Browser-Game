import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const assetsDir = path.join(distDir, 'assets');
const outPath = path.join(rootDir, 'index.html');

const devHtmlPath = path.join(distDir, 'dev.html');
const devHtml = fs.readFileSync(devHtmlPath, 'utf8');
const assets = fs.readdirSync(assetsDir);

const cssFiles = assets.filter((f) => f.endsWith('.css'));
const jsFiles = assets.filter((f) => f.endsWith('.js'));

if (cssFiles.length !== 1 || jsFiles.length !== 1) {
  throw new Error(
    `Expected exactly 1 CSS and 1 JS asset in dist/assets/, found css=${JSON.stringify(cssFiles)} js=${JSON.stringify(jsFiles)}`,
  );
}

const cssFile = cssFiles[0];
const jsFile = jsFiles[0];
const css = fs.readFileSync(path.join(assetsDir, cssFile), 'utf8');
const js = fs.readFileSync(path.join(assetsDir, jsFile), 'utf8');

let html = devHtml;
html = html.replace(/<script[^>]*src="[^"]*assets\/[^"]+"[^>]*><\/script>\s*/gi, '');
html = html.replace(
  /<link[^>]*href="[^"]*assets\/[^"]+"[^>]*>\s*/gi,
  () => `<style>${css}</style>\n  `,
);
html = html.replace(/<\/body>/i, () => `  <script>${js}</script>\n  </body>`);

fs.writeFileSync(outPath, html, 'utf8');

// Strict validation
const readBack = fs.readFileSync(outPath, 'utf8');
if (/assets\//i.test(readBack)) {
  throw new Error('Found lingering assets/ reference in generated index.html');
}
if (/type=["']module["']/i.test(readBack)) {
  throw new Error('Found type="module" script in generated index.html');
}

const styleMatch = readBack.match(/<style>([\s\S]*?)<\/style>/);
const scriptMatch = readBack.match(/<script>([\s\S]*?)<\/script>/);
if (!styleMatch || styleMatch[1] !== css) {
  throw new Error('CSS parity mismatch between dist/assets/ and bridgebreaker/index.html');
}
if (!scriptMatch || scriptMatch[1] !== js) {
  throw new Error('JS parity mismatch between dist/assets/ and bridgebreaker/index.html');
}

// Validate classic script JS syntax
new Function(scriptMatch[1]);

console.log(
  `Synced ${outPath} (css=${Buffer.byteLength(css)}B, js=${Buffer.byteLength(js)}B, total=${Buffer.byteLength(readBack)}B)`,
);
