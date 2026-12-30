// Genera el PDF de la prueba técnica (solo texto visible) a partir de prueba-tecnica.md.
// Uso: node generar-pdf-prueba-tecnica.mjs [--html-out ruta.html]
// Convierte el markdown a HTML con estilos de impresión y lo imprime a PDF con
// Microsoft Edge o Google Chrome en modo headless (sin dependencias externas).
// Escribe en evaluador/prueba-tecnica.pdf y en proyecto/prueba-tecnica.pdf

import { writeFileSync, mkdirSync, readFileSync, existsSync, mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const evaluadorDir = resolve(__dirname, '..');
const proyectoDir = resolve(__dirname, '..', '..', 'proyecto');
mkdirSync(evaluadorDir, { recursive: true });
mkdirSync(proyectoDir, { recursive: true });

const mdPath = resolve(evaluadorDir, 'prueba-tecnica.md');
const md = readFileSync(mdPath, 'utf8').replace(/\r\n/g, '\n');

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function inline(text) {
  let html = escapeHtml(text);
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  return html;
}

function markdownToBody(md) {
  const lines = md.split('\n');
  const out = [];
  let listOpen = false;
  let headerOpen = false;

  const closeList = () => {
    if (listOpen) {
      out.push('</ul>');
      listOpen = false;
    }
  };
  const closeHeader = () => {
    if (headerOpen) {
      out.push('</header>');
      headerOpen = false;
    }
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === '') {
      i++;
      continue;
    }

    if (line.startsWith('# ')) {
      closeList();
      closeHeader();
      headerOpen = true;
      out.push('<header class="doc-header">');
      out.push('<div class="eyebrow">Interrapidísimo · Prueba técnica</div>');
      out.push(`<h1>${inline(line.slice(2).trim())}</h1>`);
      i++;
      continue;
    }

    if (line.startsWith('## ')) {
      closeList();
      closeHeader();
      out.push(`<h2>${inline(line.slice(3).trim())}</h2>`);
      i++;
      continue;
    }

    if (line.startsWith('### ')) {
      closeList();
      closeHeader();
      out.push(`<h3>${inline(line.slice(4).trim())}</h3>`);
      i++;
      continue;
    }

    if (line.startsWith('- ')) {
      closeHeader();
      if (!listOpen) {
        out.push('<ul>');
        listOpen = true;
      }
      let item = line.slice(2).trim();
      i++;
      while (
        i < lines.length &&
        lines[i].trim() !== '' &&
        !lines[i].startsWith('- ') &&
        !lines[i].startsWith('#') &&
        !lines[i].startsWith('## ') &&
        !lines[i].startsWith('### ')
      ) {
        item += ' ' + lines[i].trim();
        i++;
      }
      out.push(`<li>${inline(item)}</li>`);
      continue;
    }

    // Párrafo: unir líneas consecutivas hasta una línea en blanco o un bloque nuevo
    let paragraph = line.trim();
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].startsWith('- ') &&
      !lines[i].startsWith('# ') &&
      !lines[i].startsWith('## ') &&
      !lines[i].startsWith('### ')
    ) {
      paragraph += ' ' + lines[i].trim();
      i++;
    }

    const html = inline(paragraph);
    const isSubtitle = /^\*\*Cargo:\*\*/.test(paragraph) || /^Cargo:/.test(paragraph);
    if (headerOpen && isSubtitle) {
      out.push(`<p class="subtitle">${html}</p>`);
      out.push('</header>');
      headerOpen = false;
    } else {
      closeList();
      closeHeader();
      out.push(`<p>${html}</p>`);
    }
  }

  closeList();
  closeHeader();
  return out.join('\n');
}

const css = `
@page { size: A4; margin: 20mm 18mm 18mm 18mm; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif;
  color: #1f2937;
  font-size: 10.5pt;
  line-height: 1.55;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.doc-header {
  border-left: 5px solid #0f766e;
  padding: 2px 0 2px 16px;
  margin-bottom: 22px;
}
.eyebrow {
  font-size: 8pt;
  letter-spacing: 1.6px;
  text-transform: uppercase;
  color: #0f766e;
  font-weight: 700;
  margin-bottom: 6px;
}
h1 {
  font-size: 24pt;
  line-height: 1.15;
  color: #0f172a;
  margin: 0 0 10px 0;
  font-weight: 700;
}
.subtitle {
  font-size: 10.5pt;
  color: #475569;
  margin: 0;
}
h2 {
  font-size: 13.5pt;
  color: #0f172a;
  margin: 22px 0 8px 0;
  padding-bottom: 4px;
  border-bottom: 1px solid #cbd5e1;
  break-after: avoid;
}
h3 {
  font-size: 11pt;
  color: #0f766e;
  margin: 14px 0 4px 0;
  break-after: avoid;
}
p { margin: 0 0 9px 0; }
ul { margin: 2px 0 10px 0; padding-left: 18px; }
li { margin: 0 0 4px 0; padding-left: 2px; }
li::marker { color: #0f766e; }
code {
  font-family: "Cascadia Mono", Consolas, "Courier New", monospace;
  font-size: 9.2pt;
  background: #f1f5f9;
  padding: 1px 4px;
  border-radius: 3px;
  color: #0f172a;
}
strong { color: #0f172a; }
.doc-footer {
  margin-top: 26px;
  padding-top: 8px;
  border-top: 1px solid #e2e8f0;
  font-size: 8pt;
  color: #94a3b8;
  text-align: center;
}
p, li { orphans: 3; widows: 3; }
`;

const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Prueba técnica — Torre de Notificaciones</title>
<style>${css}</style>
</head>
<body>
${markdownToBody(md)}
<footer class="doc-footer">Prueba técnica · Torre de Notificaciones · Interrapidísimo</footer>
</body>
</html>
`;

function findBrowser() {
  const candidates = [
    process.env.BROWSER_PATH,
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    '/usr/bin/microsoft-edge',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
  ].filter(Boolean);
  return candidates.find((p) => existsSync(p));
}

const browser = findBrowser();
if (!browser) {
  console.error('No se encontró Microsoft Edge ni Google Chrome. Instala uno o define BROWSER_PATH.');
  process.exit(1);
}

const workDir = mkdtempSync(join(tmpdir(), 'prueba-tecnica-'));
const htmlPath = join(workDir, 'prueba-tecnica.html');
const tmpPdf = join(workDir, 'prueba-tecnica.pdf');
const profileDir = join(workDir, 'perfil');

writeFileSync(htmlPath, html, 'utf8');

const htmlOutIdx = process.argv.indexOf('--html-out');
if (htmlOutIdx !== -1 && process.argv[htmlOutIdx + 1]) {
  copyFileSync(htmlPath, resolve(process.argv[htmlOutIdx + 1]));
}

execFileSync(
  browser,
  [
    '--headless=new',
    '--disable-gpu',
    '--no-pdf-header-footer',
    '--print-to-pdf-no-header',
    `--user-data-dir=${profileDir}`,
    `--print-to-pdf=${tmpPdf}`,
    pathToFileURL(htmlPath).href
  ],
  { timeout: 120000, stdio: 'ignore' }
);

if (!existsSync(tmpPdf)) {
  console.error('El navegador no generó el PDF.');
  process.exit(1);
}

const pdf = readFileSync(tmpPdf);
if (pdf.subarray(0, 4).toString('latin1') !== '%PDF') {
  console.error('El archivo generado no es un PDF válido.');
  process.exit(1);
}

const evaluadorPath = resolve(evaluadorDir, 'prueba-tecnica.pdf');
const proyectoPath = resolve(proyectoDir, 'prueba-tecnica.pdf');
writeFileSync(evaluadorPath, pdf);
writeFileSync(proyectoPath, pdf);

try {
  rmSync(workDir, { recursive: true, force: true });
} catch {
  // la carpeta temporal se limpia sola si el navegador aún la tiene abierta
}

console.log(`Navegador: ${browser}`);
console.log(`Generado: ${evaluadorPath}`);
console.log(`Generado: ${proyectoPath}`);
console.log(`${pdf.length} bytes`);
