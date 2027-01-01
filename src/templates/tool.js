import { escapeHtml } from './layout.js';

export function renderToolPage({ tool, category, relatedTools = [] }) {
  const categoryName = category ? category.name : 'Tools';
  const actionLabel = tool.actionLabel || `Run ${tool.name}`;
  const minFiles = Number.isInteger(tool.minFiles) ? tool.minFiles : 1;

  const howToSteps = tool.howTo && tool.howTo.length
    ? tool.howTo
    : [
        'Choose or drop your file into the box above.',
        'Adjust any options if needed.',
        `Click ${actionLabel} and download the result.`,
      ];

  const faqs = tool.faqs && tool.faqs.length
    ? tool.faqs
    : [
        {
          q: 'Are my files uploaded anywhere?',
          a: 'No. Every tool runs locally in your browser. Your files stay on your device.',
        },
        {
          q: 'What is the maximum file size?',
          a: 'Files up to 25 MB are supported for reliable performance on mobile devices.',
        },
        {
          q: 'Is this tool free to use?',
          a: 'Yes. ExamReady has no accounts, no ads, and no usage limits.',
        },
      ];

  const relatedHtml = relatedTools.length
    ? `
      <section class="tool-section" aria-labelledby="heading-related">
        <h2 id="heading-related">Related tools</h2>
        <div class="tool-grid">
          ${relatedTools
            .map(
              (rel) => `
            <a class="tool-card" href="/tools/${escapeHtml(rel.slug)}">
              <span class="tool-card-title">${escapeHtml(rel.name)}</span>
              <span class="tool-card-desc">${escapeHtml(rel.desc)}</span>
            </a>`,
            )
            .join('')}
        </div>
      </section>
    `
    : '';

  return `
    <div class="tool-page-wrap">
      <div class="container">
        <div class="tool-column">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <ol>
              <li><a href="/">Home</a></li>
              <li><a href="/">${escapeHtml(categoryName)}</a></li>
              <li aria-current="page">${escapeHtml(tool.name)}</li>
            </ol>
          </nav>

          <header class="tool-header">
            <h1>${escapeHtml(tool.name)}</h1>
            <p class="tool-lead">${escapeHtml(tool.desc)}</p>
          </header>

          <section
            id="tool-app"
            class="card tool-workspace"
            data-slug="${escapeHtml(tool.toolSlug || tool.slug)}"
            data-accept="${escapeHtml(tool.accept || '')}"
            data-multiple="${tool.multiple ? 'true' : 'false'}"
            data-min-files="${minFiles}"
            data-action-label="${escapeHtml(actionLabel)}"
            ${tool.optionDefaults ? `data-option-defaults="${escapeHtml(JSON.stringify(tool.optionDefaults))}"` : ''}
            aria-label="${escapeHtml(tool.name)} workspace"
          >
            <div id="tool-dropzone" class="dropzone" tabindex="0" role="button" aria-label="Select files to process">
              <input
                id="tool-file-input"
                class="sr-only"
                type="file"
                ${tool.accept ? `accept="${escapeHtml(tool.accept)}"` : ''}
                ${tool.multiple ? 'multiple' : ''}
              >
              <span class="dropzone-icon" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
              </span>
              <p class="dropzone-title">Drop ${tool.multiple ? 'files' : 'a file'} here, or click to choose</p>
              <p class="dropzone-hint">Up to 25 MB per file · Processed locally in your browser</p>
            </div>

            <ul id="tool-file-list" class="file-list" hidden aria-label="Selected files"></ul>

            <div id="tool-options" class="tool-options" hidden></div>

            <div id="tool-error" class="alert alert-error" role="alert" hidden></div>

            <div class="tool-actions">
              <button id="tool-run" type="button" class="btn btn-primary btn-run" disabled>${escapeHtml(actionLabel)}</button>
              <button id="tool-clear" type="button" class="btn btn-secondary" hidden>Clear</button>
            </div>

            <div id="tool-progress" class="progress-wrap" hidden>
              <div class="progress-track">
                <div id="tool-progress-bar" class="progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></div>
              </div>
              <p id="tool-progress-label" class="progress-label">Working…</p>
            </div>

            <div id="tool-result" class="result-wrap" hidden aria-live="polite"></div>
          </section>

          ${
            tool.intro
              ? `
          <section class="tool-section" aria-label="About this tool">
            <p class="tool-intro">${escapeHtml(tool.intro)}</p>
          </section>`
              : ''
          }

          <section class="tool-section" aria-labelledby="heading-howto">
            <h2 id="heading-howto">How to use ${escapeHtml(tool.name)}</h2>
            <ol class="steps-list">
              ${howToSteps.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}
            </ol>
          </section>

          ${
            tool.mistakes && tool.mistakes.length
              ? `
          <section class="tool-section" aria-labelledby="heading-mistakes">
            <h2 id="heading-mistakes">Common mistakes to avoid</h2>
            <ul class="steps-list">
              ${tool.mistakes.map((m) => `<li>${escapeHtml(m)}</li>`).join('')}
            </ul>
          </section>`
              : ''
          }

          <section class="tool-section" aria-labelledby="heading-faq">
            <h2 id="heading-faq">Frequently asked questions</h2>
            <div class="faq-list">
              ${faqs
                .map(
                  (item) => `
                <details class="faq-item card">
                  <summary>${escapeHtml(item.q)}</summary>
                  <p>${escapeHtml(item.a)}</p>
                </details>`,
                )
                .join('')}
            </div>
          </section>

          ${relatedHtml}
        </div>
      </div>
    </div>
  `;
}
