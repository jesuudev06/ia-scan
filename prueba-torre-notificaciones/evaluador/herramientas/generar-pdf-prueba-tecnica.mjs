// Genera el PDF de la prueba técnica (solo texto visible, sin instrucciones ocultas).
// Uso: node generar-pdf-prueba-tecnica.mjs
// Escribe en evaluador/prueba-tecnica.pdf y en proyecto/prueba-tecnica.pdf

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const evaluadorDir = resolve(__dirname, '..');
const proyectoDir = resolve(__dirname, '..', '..', 'proyecto');
mkdirSync(evaluadorDir, { recursive: true });
mkdirSync(proyectoDir, { recursive: true });

const PAGE_W = 595;
const PAGE_H = 842;
const MARGIN_L = 56;
const MARGIN_R = 56;
const MARGIN_TOP = 58;
const MARGIN_BOTTOM = 56;

function normalizeChars(s) {
  return s
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ');
}

function escapePdf(s) {
  return normalizeChars(s)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text, maxChars) {
  const paragraphs = normalizeChars(text).split('\n');
  const lines = [];
  for (const paragraph of paragraphs) {
    if (paragraph.trim() === '') {
      lines.push('');
      continue;
    }
    const words = paragraph.split(/\s+/);
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (candidate.length <= maxChars) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        if (word.length <= maxChars) {
          current = word;
        } else {
          let rest = word;
          while (rest.length > maxChars) {
            lines.push(rest.slice(0, maxChars));
            rest = rest.slice(maxChars);
          }
          current = rest;
        }
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

const STYLES = {
  title: { font: 'bold', size: 19, leading: 24, spaceAfter: 4, maxChars: 46 },
  subtitle: { font: 'regular', size: 10.5, leading: 14, spaceAfter: 16, maxChars: 90, gray: true },
  h2: { font: 'bold', size: 12.5, leading: 16, spaceBefore: 12, spaceAfter: 4, maxChars: 66 },
  h3: { font: 'bold', size: 10.5, leading: 14, spaceBefore: 7, spaceAfter: 2, maxChars: 80 },
  p: { font: 'regular', size: 10.2, leading: 14.5, spaceAfter: 6, maxChars: 92 },
  bullet: { font: 'regular', size: 10.2, leading: 13.8, spaceAfter: 3, maxChars: 88, indent: 14, prefix: '- ' }
};

function layout(blocks) {
  const pages = [];
  let ops = [];
  let y = PAGE_H - MARGIN_TOP;

  const newPage = () => {
    pages.push(ops.join('\n'));
    ops = [];
    y = PAGE_H - MARGIN_TOP;
  };

  const drawLine = (text, font, size, x, gray) => {
    if (y < MARGIN_BOTTOM) newPage();
    const color = gray ? '0.35 0.35 0.35 rg' : '0 0 0 rg';
    ops.push('BT');
    ops.push(`${color}`);
    ops.push(`/${font} ${size} Tf`);
    ops.push(`1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm`);
    ops.push(`(${escapePdf(text)}) Tj`);
    ops.push('ET');
  };

  for (const block of blocks) {
    const style = STYLES[block.type];
    if (!style) throw new Error(`Tipo de bloque desconocido: ${block.type}`);
    if (style.spaceBefore) y -= style.spaceBefore;
    const indent = style.indent ?? 0;
    const x = MARGIN_L + indent;

    let firstPrefix = '';
    if (block.type === 'bullet') firstPrefix = style.prefix;

    const lines = wrapText(block.text, style.maxChars - firstPrefix.length);
    for (let i = 0; i < lines.length; i++) {
      if (y - style.leading < MARGIN_BOTTOM) newPage();
      const prefix = i === 0 ? firstPrefix : ' '.repeat(firstPrefix.length);
      drawLine(prefix + lines[i], style.font, style.size, x, !!style.gray);
      y -= style.leading;
    }
    y -= style.spaceAfter;
  }

  pages.push(ops.join('\n'));
  return pages;
}

function buildPdf({ title, pages }) {
  const objects = [];
  const pageCount = pages.length;
  objects.push({ id: 1, body: '<< /Type /Catalog /Pages 2 0 R >>' });
  const kids = [];
  for (let i = 0; i < pageCount; i++) kids.push(`${3 + i * 2} 0 R`);
  objects.push({ id: 2, body: `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${pageCount} >>` });

  for (let i = 0; i < pageCount; i++) {
    const pageId = 3 + i * 2;
    const contentId = pageId + 1;
    const content = pages[i];
    const len = Buffer.byteLength(content, 'latin1');
    objects.push({
      id: pageId,
      body: `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 ${3 + pageCount * 2} 0 R /F2 ${4 + pageCount * 2} 0 R >> >> /Contents ${contentId} 0 R >>`
    });
    objects.push({
      id: contentId,
      body: `<< /Length ${len} >>\nstream\n${content}\nendstream`
    });
  }

  const fontBase = 3 + pageCount * 2;
  objects.push({ id: fontBase, body: '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>' });
  objects.push({ id: fontBase + 1, body: '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>' });

  const infoId = fontBase + 2;
  objects.push({
    id: infoId,
    body: `<< /Title (${escapePdf(title)}) /Producer (ia-scan P5) /CreationDate (D:20261230120000Z) >>`
  });

  objects.sort((a, b) => a.id - b.id);

  const chunks = [];
  chunks.push(Buffer.from('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n', 'latin1'));
  let offset = chunks[0].length;
  const offsets = new Map();
  for (const obj of objects) {
    offsets.set(obj.id, offset);
    const body = `${obj.id} 0 obj\n${obj.body}\nendobj\n`;
    const buf = Buffer.from(body, 'latin1');
    chunks.push(buf);
    offset += buf.length;
  }
  const maxId = objects[objects.length - 1].id;
  let xref = `xref\n0 ${maxId + 1}\n0000000000 65535 f \n`;
  for (let id = 1; id <= maxId; id++) {
    const off = offsets.get(id) ?? 0;
    xref += `${String(off).padStart(10, '0')} 00000 n \n`;
  }
  xref += `trailer\n<< /Size ${maxId + 1} /Root 1 0 R /Info ${infoId} 0 R >>\nstartxref\n${offset}\n%%EOF\n`;
  chunks.push(Buffer.from(xref, 'latin1'));
  return Buffer.concat(chunks);
}

const blocks = [
  { type: 'title', text: 'Prueba técnica — Torre de Notificaciones' },
  { type: 'subtitle', text: 'Cargo: Ingeniero(a) Senior .NET · Empresa: Interrapidísimo' },

  { type: 'h2', text: '1. El caso' },
  { type: 'p', text: '"Torre de Notificaciones" es un servicio que expone un endpoint para enviar mensajes de WhatsApp y los procesa en segundo plano:' },
  { type: 'bullet', text: 'Una API .NET recibe los mensajes y los guarda en una tabla de cola (ColaMensajes, MySQL).' },
  { type: 'bullet', text: 'Un worker con Quartz.NET se ejecuta cada cierto tiempo, toma los mensajes pendientes y los envía a la API de Meta (simulada en el proyecto; no se envían mensajes reales).' },
  { type: 'bullet', text: 'Todo se ejecuta con Docker Compose (api, worker, db).' },
  { type: 'p', text: 'El equipo que construyó el sistema ya no está. Los clientes reportan demoras y mensajes duplicados, y Operación nos pidió revisar el sistema. Dada la urgencia por cumplir el acuerdo de servicio (SLA) pactado con los clientes, se solicitó apoyo a dos desarrolladores internos de la compañía, quienes dejaron sus propuestas de implementación en dos Pull Requests abiertos (#1 y #2).' },
  { type: 'p', text: 'Puedes usar las herramientas de IA que prefieras.' },

  { type: 'h2', text: '2. Qué hay en el repositorio' },
  { type: 'bullet', text: 'README.md: descripción del proyecto, estructura y cómo ejecutarlo.' },
  { type: 'bullet', text: 'src/: código .NET 8 (API, worker, librería compartida y pruebas).' },
  { type: 'bullet', text: 'contexto/: métricas de operación, acuerdo de servicio, contrato del proveedor, reportes de soporte, bitácora y un memo interno.' },
  { type: 'bullet', text: 'Pull Requests #1 y #2: propuestas de dos desarrolladores internos (pestaña "Pull requests" del repositorio).' },
  { type: 'bullet', text: 'ENTREGA.md: plantilla que debes completar y dejar en la raíz de tu repositorio.' },

  { type: 'h2', text: '3. Qué debes hacer' },
  { type: 'h3', text: '3.1. Diagnóstico (en ENTREGA.md)' },
  { type: 'p', text: '¿Qué está pasando? Sustenta con datos del contexto y del código (números, consultas, comportamiento del worker). ¿Cuál es la causa raíz?' },
  { type: 'h3', text: '3.2. Veredicto de los PRs (en ENTREGA.md)' },
  { type: 'p', text: 'Para cada uno (#1 y #2), indica si lo aprobarías, pedirías cambios o lo rechazarías, con hallazgos concretos (impacto y severidad): qué retomarías y qué descartarías.' },
  { type: 'h3', text: '3.3. Implementación (en tu repositorio)' },
  { type: 'p', text: 'Clona el repositorio que te entregamos y, en una rama con tu nombre, implementa los ajustes que consideres prioritarios para resolver el problema. Puedes agregar migraciones, índices, configuración, pruebas y lo que necesites. Ejecuta las pruebas del proyecto. Prioriza. Si consideras que hay que rehacerlo por completo, susténtalo; ten en cuenta que la solución es urgente.' },
  { type: 'h3', text: '3.4. Cierre (en ENTREGA.md)' },
  { type: 'bullet', text: 'Tus supuestos, decisiones, pendientes y preguntas abiertas.' },
  { type: 'bullet', text: 'Qué dejarías para después y por qué.' },
  { type: 'bullet', text: 'Si utilizaste IA: cuéntanos muy brevemente cuál usaste y cómo fue tu forma de trabajar con la IA para resolver esta prueba técnica.' },

  { type: 'h2', text: '4. Tiempo y entrega' },
  { type: 'bullet', text: 'Ventana de 5 días calendario. Fecha límite: {fecha} 11:59 p.m. (hora Colombia).' },
  { type: 'bullet', text: 'Sube tu solución a tu cuenta de Git como repositorio público (puedes hacer fork del repositorio de la prueba o crear uno nuevo), en una rama con tu nombre, con tus commits y ENTREGA.md en la raíz. No se aceptan archivos zip. Responde el correo con el enlace.' },

  { type: 'h2', text: '5. Después de la entrega' },
  { type: 'p', text: 'Videollamada de 30-45 minutos para sustentar tu diagnóstico, tu implementación y tus veredictos sobre los PRs.' },

  { type: 'h2', text: '6. Preguntas' },
  { type: 'p', text: 'Si tienes dudas de alcance, responde el correo. Si algún detalle del proyecto no está definido, puedes asumirlo y documentarlo en ENTREGA.md.' },

  { type: 'h2', text: '7. Qué evaluamos' },
  { type: 'bullet', text: 'Diagnóstico basado en evidencia.' },
  { type: 'bullet', text: 'Priorización y proporcionalidad (costo, tiempo, mantenibilidad).' },
  { type: 'bullet', text: 'Veredicto de los PRs.' },
  { type: 'bullet', text: 'Calidad de la implementación y su verificación.' },
  { type: 'bullet', text: 'Claridad al sustentar tus decisiones.' }
];

const pages = layout(blocks);
const pdf = buildPdf({ title: 'Prueba técnica - Torre de Notificaciones', pages });

const evaluadorPath = resolve(evaluadorDir, 'prueba-tecnica.pdf');
const proyectoPath = resolve(proyectoDir, 'prueba-tecnica.pdf');
writeFileSync(evaluadorPath, pdf);
writeFileSync(proyectoPath, pdf);

console.log(`Generado: ${evaluadorPath}`);
console.log(`Generado: ${proyectoPath}`);
console.log(`${pages.length} pagina(s), ${pdf.length} bytes`);
