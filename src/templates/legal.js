import { escapeHtml } from './layout.js';
import { nativeAd } from './ads.js';

export const LEGAL_PAGES = [
  {
    slug: 'about',
    title: 'About ExamReady — Free Browser File Tools',
    h1: 'About ExamReady',
    description: 'Learn how ExamReady helps students and job applicants resize photos, signatures, and PDFs privately in the browser.',
    body: `
      <p><strong>ExamReady</strong> is a collection of 44 free browser-based file tools built for students and job applicants in India.</p>
      <h2>Who makes it</h2>
      <p>ExamReady is built and maintained by <strong>Darsh Solanki</strong>. Questions and bug reports are welcome at <a href="mailto:darshsolanki55@gmail.com">darshsolanki55@gmail.com</a>.</p>
      <h2>Why ExamReady exists</h2>
      <p>Application portals often require strict pixel dimensions, KB limits, or clean PDF formatting. ExamReady lets you prepare passport photos, signatures, handwritten declarations, and PDFs in seconds without installing software or uploading personal documents to third-party servers.</p>
      <h2>How it works</h2>
      <ul>
        <li><strong>100% browser processing:</strong> Image cropping, compression, PDF editing, and calculations run locally on your device using JavaScript and WebAssembly.</li>
        <li><strong>No accounts or limits:</strong> No sign-up, no watermarks, and no usage caps. The home and information pages show advertisements; tool pages do not.</li>
        <li><strong>Fast on mobile:</strong> Designed to work cleanly at 360px width and on entry-level Android phones.</li>
      </ul>
    `,
  },
  {
    slug: 'contact',
    title: 'Contact — ExamReady',
    h1: 'Contact',
    description: 'Contact ExamReady to report a bug, suggest a tool, or ask a question.',
    body: `
      <p>If you notice a bug, have a suggestion for a new tool, or need to report an issue with an output file, please email:</p>
      <p><a class="btn btn-primary" href="mailto:darshsolanki55@gmail.com">darshsolanki55@gmail.com</a></p>
      <p>Please include the tool name, your browser/device, and a short description of what happened. Do not attach sensitive personal documents unless necessary.</p>
    `,
  },
  {
    slug: 'privacy-policy',
    title: 'Privacy Policy — ExamReady',
    h1: 'Privacy Policy',
    description: 'How ExamReady handles your files and data: all processing stays in your browser.',
    body: `
      <p>ExamReady is built to keep your documents private.</p>
      <h2>1. Your files stay in your browser</h2>
      <p>All file processing — including photo resizing, cropping, PDF merging, splitting, locking, unlocking, and calculators — runs locally inside your web browser. Your files and PDF passwords are never uploaded to our servers, never stored, and never shared.</p>
      <h2>2. OCR language data</h2>
      <p>The <strong>Image to Text (OCR)</strong> tool runs OCR locally in your browser using Tesseract.js, and downloads its trained language data files (English and Hindi) from <code>cdn.jsdelivr.net</code> when you run OCR. Your image itself is never sent to <code>cdn.jsdelivr.net</code> or any other server.</p>
      <h2>3. No accounts, ads, or analytics</h2>
      <p>ExamReady does not require accounts or run its own analytics. The home, About and FAQ pages show advertisements from Adsterra. Adsterra and its partners may receive your IP address and browser details, and may set cookies. Tool pages, where you add files, do not load ad scripts.</p>
      <h2>4. Hosting server logs</h2>
      <p>Like most static websites, our hosting provider may automatically record standard server access logs (such as IP address, browser user-agent, requested URL, and timestamp) to keep the site reliable and secure.</p>
      <h2>5. Contact</h2>
      <p>Questions about privacy? Email <a href="mailto:darshsolanki55@gmail.com">darshsolanki55@gmail.com</a>.</p>
    `,
  },
  {
    slug: 'terms-of-use',
    title: 'Terms of Use — ExamReady',
    h1: 'Terms of Use',
    description: 'Terms of use for ExamReady free browser-based file tools.',
    body: `
      <p>By using ExamReady, you agree to these simple terms.</p>
      <h2>1. Free for personal and educational use</h2>
      <p>All tools on ExamReady are provided free of charge, as-is, without warranties of any kind.</p>
      <h2>2. Your responsibility</h2>
      <p>You are responsible for the files you process and for verifying that the output meets the exact specifications of your exam or application notification before submitting.</p>
      <p>For tools such as <strong>Unlock PDF</strong>, you may only unlock PDFs that you own or have explicit permission to unlock.</p>
      <h2>3. Availability</h2>
      <p>We may update, improve, or modify tools at any time without prior notice.</p>
    `,
  },
  {
    slug: 'disclaimer',
    title: 'Disclaimer — ExamReady',
    h1: 'Disclaimer',
    description: 'ExamReady is an independent utility site and is not affiliated with any government body or exam authority.',
    body: `
      <p><strong>ExamReady is not affiliated with, endorsed by, or connected to any government body, public service commission, or examination authority.</strong></p>
      <p>Any photo dimensions or KB ranges shown as presets (such as 350×450 px or 20–50 KB) are common examples only and are fully editable. Requirements vary by exam and can change at any time.</p>
      <p>Always check your official exam notification and admission portal instructions before uploading your final files.</p>
    `,
  },
  {
    slug: 'cookie-policy',
    title: 'Cookie Policy — ExamReady',
    h1: 'Cookie Policy',
    description: 'How advertising cookies are used on ExamReady.',
    body: `
      <p>The home, About and FAQ pages show advertisements from Adsterra, which may set cookies or use similar technologies to deliver and measure ads. Tool pages do not load ad scripts. You can block or delete cookies in your browser settings.</p>
      <p>Your browser may cache static site files (HTML, CSS, JavaScript, and fonts) locally using standard browser caching and a service worker so tools load quickly and work offline.</p>
    `,
  },
  {
    slug: 'faq',
    title: 'Frequently Asked Questions — ExamReady',
    h1: 'Frequently Asked Questions',
    description: 'Answers to common questions about ExamReady photo, signature, and PDF tools.',
    body: `
      <h2>Are my photos, signatures, or PDFs uploaded to a server?</h2>
      <p>No. Every tool runs locally in your browser. Your files and PDF passwords never leave your device.</p>
      <h2>Is ExamReady really free?</h2>
      <p>Yes. There are no accounts, no watermarks, and no daily limits. The home, About and FAQ pages show ads; tool pages do not.</p>
      <h2>Are the preset photo and signature sizes official?</h2>
      <p>Presets are common starting points and are editable. Always check your official exam notification for exact pixel dimensions and KB limits.</p>
      <h2>Can I use ExamReady offline?</h2>
      <p>Yes. Once visited, core pages and tools are cached for offline use. Note that Image to Text (OCR) needs internet access the first time to download language data from <code>cdn.jsdelivr.net</code>.</p>
      <h2>How do I report an issue?</h2>
      <p>Email <a href="mailto:darshsolanki55@gmail.com">darshsolanki55@gmail.com</a> with the tool name and what happened.</p>
    `,
  },
  {
    slug: '404',
    title: 'Page Not Found — ExamReady',
    h1: 'Page not found',
    description: 'The requested page could not be found on ExamReady.',
    body: `
      <p>The page you are looking for does not exist or may have moved.</p>
      <p><a class="btn btn-primary" href="/">Back to all tools</a></p>
    `,
  },
];

export function renderLegalPage(page) {
  return `
    <div class="tool-page-wrap">
      <div class="container">
        <div class="tool-column">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <ol>
              <li><a href="/">Home</a></li>
              <li aria-current="page">${escapeHtml(page.h1)}</li>
            </ol>
          </nav>

          <article class="card prose">
            <h1>${escapeHtml(page.h1)}</h1>
            ${page.body}
          </article>
          ${page.slug === 'about' || page.slug === 'faq' ? nativeAd() : ''}
        </div>
      </div>
    </div>
  `;
}

