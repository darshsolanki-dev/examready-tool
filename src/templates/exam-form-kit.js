import { escapeHtml } from './layout.js';

export function renderExamFormKitPage() {
  return `
    <div class="tool-page-wrap">
      <div class="container">
        <div class="tool-column">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <ol>
              <li><a href="/">Home</a></li>
              <li><a href="/">Exam &amp; Photo</a></li>
              <li aria-current="page">Exam Form Kit</li>
            </ol>
          </nav>

          <header class="tool-header">
            <h1>Exam Form Kit</h1>
            <p class="tool-lead">Prepare your passport photo, signature, and handwritten declaration in 3 steps, then download all three in one ZIP.</p>
          </header>

          <section id="efk-app" class="card tool-workspace" aria-label="Exam Form Kit workspace"></section>

          <section class="tool-section" aria-labelledby="heading-howto">
            <h2 id="heading-howto">How to use Exam Form Kit</h2>
            <ol class="steps-list">
              <li>Step 1: Upload and crop your passport photo, and check its width, height, and KB limits.</li>
              <li>Step 2: Upload and crop your signature with its dimensions and KB limits.</li>
              <li>Step 3: Upload and crop your handwritten declaration, then click Download All as ZIP.</li>
            </ol>
          </section>

          <section class="tool-section" aria-labelledby="heading-faq">
            <h2 id="heading-faq">Frequently asked questions</h2>
            <div class="faq-list">
              <details class="faq-item card">
                <summary>Are my photo, signature, or declaration uploaded?</summary>
                <p>No. Cropping, KB sizing, and ZIP creation all run locally inside your browser.</p>
              </details>
              <details class="faq-item card">
                <summary>Can I edit the pixel dimensions and KB limits?</summary>
                <p>Yes. Every step lets you edit Width, Height, Min KB, and Max KB. Always check your exam notification for exact requirements.</p>
              </details>
              <details class="faq-item card">
                <summary>What files are inside the downloaded ZIP?</summary>
                <p>The ZIP contains <code>passport-photo.jpg</code>, <code>signature.jpg</code>, and <code>declaration.jpg</code>, each verified to be within your chosen KB range.</p>
              </details>
            </div>
          </section>
        </div>
      </div>
    </div>
  `;
}
