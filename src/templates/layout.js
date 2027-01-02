const BASE_URL = 'https://examready-tool.vercel.app';

export function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderLayout({
  title,
  description,
  canonicalPath = '/',
  bodyHtml = '',
  headExtra = '',
  scripts = [],
  jsonLd = null,
}) {
  const canonicalUrl = `${BASE_URL}${canonicalPath === '/' ? '' : canonicalPath}`;
  const ogImageUrl = `${BASE_URL}/assets/og-image.png`;
  const scriptTags = scripts
    .map((src) => `<script type="module" src="${escapeHtml(src)}"></script>`)
    .join('\n  ');
  const jsonLdTags = (Array.isArray(jsonLd) ? jsonLd : jsonLd ? [jsonLd] : [])
    .map((item) => `<script type="application/ld+json">${JSON.stringify(item)}</script>`)
    .join('\n  ');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
    <meta name="google-site-verification" content="0YcuwicVA8iD-HXQrXVZoGiYxso1DNrPqyInvMY0oc0">
  <meta name="theme-color" content="#FFFFFF">
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="ExamReady">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta property="og:image" content="${escapeHtml(ogImageUrl)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${escapeHtml(description)}">
  <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
  <link rel="stylesheet" href="/vendor/inter/latin-400.css">
  <link rel="stylesheet" href="/vendor/inter/latin-500.css">
  <link rel="stylesheet" href="/vendor/inter/latin-600.css">
  <link rel="stylesheet" href="/vendor/inter/latin-700.css">
  <link rel="stylesheet" href="/assets/css/tokens.css">
  <link rel="stylesheet" href="/assets/css/base.css">
  <link rel="stylesheet" href="/assets/css/components.css">
  ${jsonLdTags}
  ${headExtra}
</head>
<body>
  <a class="skip-link" href="#main">Skip to main content</a>
  <header class="site-header">
    <div class="container site-header-inner">
      <a class="site-logo" href="/">
        <span class="site-logo-mark" aria-hidden="true">ER</span>
        <span>ExamReady</span>
      </a>
      <nav class="site-nav" aria-label="Primary">
        <a href="/">Tools</a>
        <a href="/about">About</a>
        <a href="/faq">FAQ</a>
        <a href="/contact">Contact</a>
      </nav>
    </div>
  </header>

  <main id="main" style="display: flex; flex-direction: column;">
    ${bodyHtml}
  </main>

  <footer class="site-footer">
    <div class="container site-footer-grid">
      <div>
        <p class="footer-heading">ExamReady</p>
        <p>© 2027 ExamReady, by Darsh Solanki</p>
        <p>Free browser-based file tools for students and job applicants in India.</p>
        <p style="margin-bottom: 0;">All processing runs locally in your browser. Files and passwords never leave your device.</p>
      </div>
      <div>
        <p class="footer-heading">Information</p>
        <ul class="site-footer-links">
          <li><a href="/about">About</a></li>
          <li><a href="/faq">FAQ</a></li>
          <li><a href="/contact">Contact</a></li>
        </ul>
      </div>
      <div>
        <p class="footer-heading">Legal</p>
        <ul class="site-footer-links">
          <li><a href="/privacy-policy">Privacy Policy</a></li>
          <li><a href="/terms-of-use">Terms of Use</a></li>
          <li><a href="/disclaimer">Disclaimer</a></li>
          <li><a href="/cookie-policy">Cookie Policy</a></li>
        </ul>
      </div>
    </div>
  </footer>
  <script>
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  </script>
  ${scriptTags}
</body>
</html>
`;
}

