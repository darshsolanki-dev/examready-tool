// Adsterra units. Use only on home and info pages, never on tool pages.
const KEY_NATIVE = 'e5c3d6799cf2b5c1812dda749caac534';
const KEY_BANNER = '4b66fc1eecc30745a6dedf9e10a8cda7';

const wrap = (inner, extra = '') => `
  <aside class="ad-slot ${extra}" aria-label="Advertisement">
    <p class="ad-label">Advertisement</p>
    ${inner}
  </aside>`;

export const nativeAd = () => wrap(`
    <script async data-cfasync="false" src="https://bauval.org/21/${KEY_NATIVE}"></script>
    <div id="container-${KEY_NATIVE}"></div>`);

// 728x90 does not fit phones, so it is only requested on wide screens
export const bannerAd = () => wrap(`
    <script>
      if (window.matchMedia('(min-width: 800px)').matches) {
        window.atOptions = { key: '${KEY_BANNER}', format: 'iframe', height: 90, width: 728, params: {} };
        document.write('<script src="https://bauval.org/22/${KEY_BANNER}"><\\/script>');
      }
    </script>`, 'ad-wide');
