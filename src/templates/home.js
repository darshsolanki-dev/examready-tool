import { bannerAd, nativeAd } from './ads.js';
import { escapeHtml } from './layout.js';

const CATEGORY_ICONS = {
  exam: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M15 8h2"/><path d="M15 12h2"/><path d="M7 16h10"/></svg>',
  image: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>',
  pdf: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 15h6"/><path d="M9 11h2"/></svg>',
  utilities: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8"/><path d="M8 10h2"/><path d="M14 10h2"/><path d="M8 14h2"/><path d="M14 14h2"/><path d="M8 18h8"/></svg>',
};

function renderToolCard(tool) {
  const keywords = (tool.keywords || []).join(' ');
  const iconSvg = CATEGORY_ICONS[tool.category] || CATEGORY_ICONS.utilities;
  return `
    <a
      class="tool-card"
      href="/tools/${escapeHtml(tool.slug)}"
      data-tool-card
      data-category="${escapeHtml(tool.category)}"
      data-search="${escapeHtml(`${tool.name} ${tool.desc} ${keywords}`.toLowerCase())}"
    >
      <span class="tool-card-icon tool-card-icon--${escapeHtml(tool.category)}">${iconSvg}</span>
      <span class="tool-card-title">${escapeHtml(tool.name)}</span>
      <span class="tool-card-desc">${escapeHtml(tool.desc)}</span>
    </a>
  `;
}

export function renderHome({ categories, tools }) {
  const builtTools = tools.filter((t) => t.built);
  const activeCategories = categories.filter((cat) =>
    builtTools.some((t) => t.category === cat.id),
  );

  const filterBar = builtTools.length
    ? `
      <div class="filter-bar" role="group" aria-label="Filter tools by category">
        <button type="button" class="filter-btn is-active" data-filter-cat="all" aria-pressed="true">All</button>
        ${activeCategories
          .map(
            (cat) => `
          <button type="button" class="filter-btn" data-filter-cat="${escapeHtml(cat.id)}" aria-pressed="false">${escapeHtml(cat.name)}</button>`,
          )
          .join('')}
      </div>
    `
    : '';

  const toolsGrid = builtTools.length
    ? `
      ${filterBar}
      <div class="tool-grid" id="tool-grid">
        ${builtTools.map(renderToolCard).join('')}
      </div>
      <p id="search-empty" class="alert" hidden style="margin-top: var(--space-4); background: var(--surface);">No tools match your search.</p>
    `
    : `
      <div class="card">
        <p style="margin-bottom: 0; color: var(--text-muted);">No tools are published yet. Tools appear here as each module is completed.</p>
      </div>
    `;

  return `
    <section class="hero">
      <div class="container">
        <div class="hero-inner">
          <h1>Exam photos, signatures, and PDFs sized right.</h1>
          <p class="hero-lead">Free, private file tools for students and job applicants in India. Everything runs in your browser — nothing is uploaded.</p>

          <div class="search-wrap">
            <label class="sr-only" for="tool-search">Search tools</label>
            <svg class="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
            </svg>
            <input
              id="tool-search"
              class="input search-input"
              type="search"
              placeholder="Search tools (e.g. merge pdf, passport photo)..."
              autocomplete="off"
            >
          </div>
        </div>
      </div>
    </section>

    <section class="catalog-section" aria-label="Available tools">
      <div class="container">
        <div class="card featured-kit">
          <div class="featured-kit-body">
            <span class="tool-card-icon tool-card-icon--exam">${CATEGORY_ICONS.exam}</span>
            <div>
              <h2 class="featured-kit-title">Exam Form Kit</h2>
              <p class="featured-kit-desc">Prepare your passport photo, signature, and handwritten declaration in 3 steps and download all three in one ZIP.</p>
            </div>
          </div>
          <a class="btn btn-primary" href="/exam-form-kit">Open Exam Form Kit</a>
        </div>
        ${toolsGrid}
      </div>
    </section>
    ${bannerAd()}
    ${nativeAd()}
  `;
}
