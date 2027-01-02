import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderLayout } from './src/templates/layout.js';
import { renderHome } from './src/templates/home.js';
import { renderToolPage } from './src/templates/tool.js';
import { renderExamFormKitPage } from './src/templates/exam-form-kit.js';
import { PRESET_PAGES } from './src/data/preset-pages.js';
import { LEGAL_PAGES, renderLegalPage } from './src/templates/legal.js';
import { CATEGORIES, TOOLS } from './src/data/tools.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.join(__dirname, 'src');
const DIST_DIR = path.join(__dirname, 'dist');
const NODE_MODULES_DIR = path.join(__dirname, 'node_modules');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function copyInterFont() {
  const pkgDir = path.join(NODE_MODULES_DIR, '@fontsource', 'inter');
  const outDir = path.join(DIST_DIR, 'vendor', 'inter');
  const outFilesDir = path.join(outDir, 'files');
  mkdirSync(outFilesDir, { recursive: true });

  for (const weight of [400, 500, 600, 700]) {
    cpSync(path.join(pkgDir, `latin-${weight}.css`), path.join(outDir, `latin-${weight}.css`));
    cpSync(
      path.join(pkgDir, 'files', `inter-latin-${weight}-normal.woff2`),
      path.join(outFilesDir, `inter-latin-${weight}-normal.woff2`),
    );
  }
}

function copyPdfLib() {
  const src = path.join(NODE_MODULES_DIR, 'pdf-lib', 'dist', 'pdf-lib.esm.min.js');
  const outDir = path.join(DIST_DIR, 'vendor', 'pdf-lib');
  mkdirSync(outDir, { recursive: true });
  cpSync(src, path.join(outDir, 'pdf-lib.esm.min.js'));
}

function copyQpdf() {
  const srcDir = path.join(NODE_MODULES_DIR, '@neslinesli93', 'qpdf-wasm', 'dist');
  const outDir = path.join(DIST_DIR, 'vendor', 'qpdf');
  mkdirSync(outDir, { recursive: true });
  cpSync(path.join(srcDir, 'qpdf.js'), path.join(outDir, 'qpdf.js'));
  cpSync(path.join(srcDir, 'qpdf.wasm'), path.join(outDir, 'qpdf.wasm'));
}

function copyJsZip() {
  const src = path.join(NODE_MODULES_DIR, 'jszip', 'dist', 'jszip.min.js');
  const outDir = path.join(DIST_DIR, 'vendor', 'jszip');
  mkdirSync(outDir, { recursive: true });
  cpSync(src, path.join(outDir, 'jszip.min.js'));
}

function copyPdfJs() {
  const srcDir = path.join(NODE_MODULES_DIR, 'pdfjs-dist', 'build');
  const outDir = path.join(DIST_DIR, 'vendor', 'pdfjs');
  mkdirSync(outDir, { recursive: true });
  cpSync(path.join(srcDir, 'pdf.min.mjs'), path.join(outDir, 'pdf.min.mjs'));
  cpSync(path.join(srcDir, 'pdf.worker.min.mjs'), path.join(outDir, 'pdf.worker.min.mjs'));
}

function copyTesseract() {
  const srcDir = path.join(NODE_MODULES_DIR, 'tesseract.js', 'dist');
  const coreDir = path.join(NODE_MODULES_DIR, 'tesseract.js-core');
  const outDir = path.join(DIST_DIR, 'vendor', 'tesseract');
  const outCoreDir = path.join(outDir, 'core');
  mkdirSync(outCoreDir, { recursive: true });
  cpSync(path.join(srcDir, 'tesseract.esm.min.js'), path.join(outDir, 'tesseract.esm.min.js'));
  cpSync(path.join(srcDir, 'worker.min.js'), path.join(outDir, 'worker.min.js'));
  for (const name of [
    'tesseract-core.wasm.js',
    'tesseract-core.wasm',
    'tesseract-core-simd.wasm.js',
    'tesseract-core-simd.wasm',
    'tesseract-core-lstm.wasm.js',
    'tesseract-core-lstm.wasm',
    'tesseract-core-simd-lstm.wasm.js',
    'tesseract-core-simd-lstm.wasm',
  ]) {
    const p = path.join(coreDir, name);
    if (existsSync(p)) cpSync(p, path.join(outCoreDir, name));
  }
}

function copyQrCode() {
  const entry = path.join(NODE_MODULES_DIR, 'qrcode', 'lib', 'browser.js');
  const outDir = path.join(DIST_DIR, 'vendor', 'qrcode');
  mkdirSync(outDir, { recursive: true });

  const reqFromQrcode = createRequire(entry);
  const modules = new Map();
  function resolveCjs(fromFile, req) {
    if (!req.startsWith('.')) {
      return createRequire(fromFile).resolve(req);
    }
    let target = path.resolve(path.dirname(fromFile), req);
    if (!existsSync(target) || statSync(target).isDirectory()) {
      if (existsSync(`${target}.js`)) target = `${target}.js`;
      else if (existsSync(path.join(target, 'index.js'))) target = path.join(target, 'index.js');
    }
    return target;
  }

  function collect(filePath) {
    if (modules.has(filePath)) return;
    const code = readFileSync(filePath, 'utf8');
    modules.set(filePath, '');
    const reqRe = /require\(\s*['"]([^'"]+)['"]\s*\)/g;
    let match;
    while ((match = reqRe.exec(code)) !== null) {
      collect(resolveCjs(filePath, match[1]));
    }
    const rewritten = code.replace(reqRe, (_, req) => `__req(${JSON.stringify(resolveCjs(filePath, req))})`);
    modules.set(filePath, rewritten);
  }

  collect(entry);

  const chunks = [
    'const __mods = {}; const __cache = {};',
    'function __req(id) { if (__cache[id]) return __cache[id].exports; const m = { exports: {} }; __cache[id] = m; __mods[id](m, m.exports, __req); return m.exports; }',
  ];
  for (const [id, code] of modules.entries()) {
    chunks.push(`__mods[${JSON.stringify(id)}] = function(module, exports, require) {\n${code}\n};`);
  }
  chunks.push(`const QRCode = __req(${JSON.stringify(entry)}); export default QRCode;`);

  writeFileSync(path.join(outDir, 'qrcode.mjs'), chunks.join('\n'), 'utf8');
}

export function build() {
  rmSync(DIST_DIR, { recursive: true, force: true });
  mkdirSync(DIST_DIR, { recursive: true });

  cpSync(path.join(SRC_DIR, 'assets'), path.join(DIST_DIR, 'assets'), { recursive: true });
  copyInterFont();
  copyPdfLib();
  copyQpdf();
  copyJsZip();
  copyPdfJs();
  copyTesseract();
  copyQrCode();

  const vendorSrc = path.join(SRC_DIR, 'vendor');
  if (existsSync(vendorSrc)) {
    cpSync(vendorSrc, path.join(DIST_DIR, 'vendor'), { recursive: true });
  }

  const toolsSrc = path.join(SRC_DIR, 'tools');
  if (existsSync(toolsSrc)) {
    cpSync(toolsSrc, path.join(DIST_DIR, 'tools'), { recursive: true });
  }

  const builtTools = TOOLS.filter((t) => t.built);
  const builtCount = builtTools.length;
  const baseUrl = 'https://examready-tool.vercel.app';

  const makeBreadcrumb = (items) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  });

  const makeWebApp = (name, description, url) => ({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    description,
    url,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  });

  const indexHtml = renderLayout({
    title: 'ExamReady — Free Exam Photo, PDF & Document Tools',
    description:
      'Resize exam photos, signatures, and PDFs directly in your browser. Free, fast, and private.',
    canonicalPath: '/',
    bodyHtml: renderHome({ categories: CATEGORIES, tools: TOOLS }),
    scripts: ['/assets/js/home.js'],
    jsonLd: [
      makeWebApp(
        'ExamReady',
        'Free browser-based file tools for students and job applicants in India.',
        baseUrl,
      ),
    ],
  });

  writeFileSync(path.join(DIST_DIR, 'index.html'), indexHtml, 'utf8');

  // Render individual tool pages for built tools
  const toolsOutDir = path.join(DIST_DIR, 'tools');
  mkdirSync(toolsOutDir, { recursive: true });
  for (const tool of builtTools) {
    const category = CATEGORIES.find((c) => c.id === tool.category);
    const relatedTools = builtTools
      .filter((t) => t.category === tool.category && t.slug !== tool.slug)
      .slice(0, 4);
    const pageUrl = `${baseUrl}/tools/${tool.slug}`;
    const toolHtml = renderLayout({
      title: `${tool.name} — ExamReady`,
      description: tool.desc,
      canonicalPath: `/tools/${tool.slug}`,
      bodyHtml: renderToolPage({ tool, category, relatedTools }),
      scripts: ['/assets/js/tool-page.js'],
      jsonLd: [
        makeBreadcrumb([
          { name: 'Home', url: baseUrl },
          { name: category?.name || 'Tools', url: baseUrl },
          { name: tool.name, url: pageUrl },
        ]),
        makeWebApp(tool.name, tool.desc, pageUrl),
      ],
    });
    writeFileSync(path.join(toolsOutDir, `${tool.slug}.html`), toolHtml, 'utf8');
  }

  // Render Exam Form Kit page
  const kitDesc =
    'Crop and size your passport photo, signature, and handwritten declaration in 3 steps, then download all three in one ZIP.';
  writeFileSync(
    path.join(DIST_DIR, 'exam-form-kit.html'),
    renderLayout({
      title: 'Exam Form Kit — Photo, Signature & Declaration in One ZIP — ExamReady',
      description: kitDesc,
      canonicalPath: '/exam-form-kit',
      bodyHtml: renderExamFormKitPage(),
      scripts: ['/assets/js/exam-form-kit.js'],
      jsonLd: [
        makeBreadcrumb([
          { name: 'Home', url: baseUrl },
          { name: 'Exam & Photo', url: baseUrl },
          { name: 'Exam Form Kit', url: `${baseUrl}/exam-form-kit` },
        ]),
        makeWebApp('Exam Form Kit', kitDesc, `${baseUrl}/exam-form-kit`),
      ],
    }),
    'utf8',
  );

  // Render 4 preset size pages
  for (const page of PRESET_PAGES) {
    const category = CATEGORIES.find((c) => c.id === page.category);
    const relatedTools = builtTools
      .filter((t) => t.category === page.category && t.slug !== page.toolSlug)
      .slice(0, 4);
    const pageUrl = `${baseUrl}/${page.slug}`;
    const html = renderLayout({
      title: page.title,
      description: page.description,
      canonicalPath: `/${page.slug}`,
      bodyHtml: renderToolPage({ tool: page, category, relatedTools }),
      scripts: ['/assets/js/tool-page.js'],
      jsonLd: [
        makeBreadcrumb([
          { name: 'Home', url: baseUrl },
          { name: category?.name || 'Tools', url: baseUrl },
          { name: page.name, url: pageUrl },
        ]),
        makeWebApp(page.name, page.description, pageUrl),
      ],
    });
    writeFileSync(path.join(DIST_DIR, `${page.slug}.html`), html, 'utf8');
  }

  // Render legal and info pages
  for (const page of LEGAL_PAGES) {
    const canonicalPath = page.slug === '404' ? '/404' : `/${page.slug}`;
    const html = renderLayout({
      title: page.title,
      description: page.description,
      canonicalPath,
      bodyHtml: renderLegalPage(page),
      jsonLd: [
        makeBreadcrumb([
          { name: 'Home', url: baseUrl },
          { name: page.h1, url: `${baseUrl}${canonicalPath}` },
        ]),
      ],
    });
    writeFileSync(path.join(DIST_DIR, `${page.slug}.html`), html, 'utf8');
  }

  // Favicons and app icons (kept in src so they reach GitHub and Vercel)
  const refDir = path.join(__dirname, 'src', 'assets', 'icons');
  for (const icon of [
    'favicon.ico',
    'favicon-16x16.png',
    'favicon-32x32.png',
    'apple-touch-icon.png',
    'android-chrome-192x192.png',
    'android-chrome-512x512.png',
  ]) {
    const srcIcon = path.join(refDir, icon);
    if (existsSync(srcIcon)) {
      cpSync(srcIcon, path.join(DIST_DIR, icon));
    }
  }

  // robots.txt
  writeFileSync(
    path.join(DIST_DIR, 'robots.txt'),
    'User-agent: *\nAllow: /\nSitemap: https://examready-tool.vercel.app/sitemap.xml\n',
    'utf8',
  );

  // sitemap.xml
  const urls = [
    `${baseUrl}/`,
    `${baseUrl}/exam-form-kit`,
    ...builtTools.map((t) => `${baseUrl}/tools/${t.slug}`),
    ...PRESET_PAGES.map((p) => `${baseUrl}/${p.slug}`),
    ...LEGAL_PAGES.filter((p) => p.slug !== '404').map((p) => `${baseUrl}/${p.slug}`),
  ];
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${u}</loc></url>`)
    .join('\n')}\n</urlset>\n`;
  writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  // site.webmanifest
  // Keep id and name stable: the Microsoft Store app is built from this manifest
  const shortcut = (name, short_name, url) => ({
    name, short_name, url,
    icons: [{ src: '/android-chrome-192x192.png', sizes: '192x192' }],
  });
  const manifest = {
    id: 'https://examready-tool.vercel.app/',
    name: 'Photo Compressor ExamReady',
    short_name: 'ExamReady',
    description: 'Resize exam photos and signatures to KB limits, and use free image and PDF tools in your browser.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#FFFFFF',
    theme_color: '#FFFFFF',
    lang: 'en',
    dir: 'ltr',
    categories: ['utilities', 'productivity', 'photo'],
    icons: [
      { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    ],
    shortcuts: [
      shortcut('Passport Photo (20-50KB)', 'Passport', '/tools/passport-photo'),
      shortcut('Signature (10-20KB)', 'Signature', '/tools/signature-resize'),
      shortcut('Exam Form Kit', 'Form Kit', '/exam-form-kit'),
    ],
  };
  writeFileSync(path.join(DIST_DIR, 'site.webmanifest'), JSON.stringify(manifest, null, 2), 'utf8');

  // Service worker (sw.js)
  const swJs = `const CACHE_NAME = 'examready-v3';
const PRECACHE = [
  '/',
  '/assets/css/tokens.css',
  '/assets/css/base.css',
  '/assets/css/components.css',
  '/assets/js/home.js',
  '/assets/js/tool-page.js',
  '/assets/js/files.js',
  '/assets/js/ui.js',
  '/vendor/inter/latin-400.css',
  '/vendor/inter/latin-500.css',
  '/vendor/inter/latin-600.css',
  '/vendor/inter/latin-700.css',
  '/site.webmanifest',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
    ).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('/'))),
    );
    return;
  }

  // network first, so a new deploy reaches users; cache is only the offline copy
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || Response.error())),
  );
});
`;
  writeFileSync(path.join(DIST_DIR, 'sw.js'), swJs, 'utf8');

  console.log(`Built dist/ (${builtCount} built tools / ${TOOLS.length} registered).`);
}

function serve(port = Number(process.env.PORT) || 4173) {
  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', `http://localhost:${port}`);
    let pathname = decodeURIComponent(reqUrl.pathname);

    if (pathname === '/') pathname = '/index.html';
    let filePath = path.join(DIST_DIR, pathname);

    if (!filePath.startsWith(DIST_DIR)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
      const htmlCandidate = `${filePath}.html`;
      const indexCandidate = path.join(filePath, 'index.html');
      if (existsSync(htmlCandidate)) {
        filePath = htmlCandidate;
      } else if (existsSync(indexCandidate)) {
        filePath = indexCandidate;
      } else {
        const notFound = path.join(DIST_DIR, '404.html');
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(existsSync(notFound) ? readFileSync(notFound) : '404 Not Found');
        return;
      }
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(readFileSync(filePath));
  });

  server.listen(port, () => {
    console.log(`Serving dist/ at http://localhost:${port}`);
  });
}

build();
if (process.argv.includes('--serve')) {
  serve();
}

