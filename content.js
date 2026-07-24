let styleElement = null;
let currentSettings = {
  globalEnabled: false,
  siteSettings: {},
  customSelectors: []
};

const DEFAULT_SELECTORS = [
  'header',
  '.header',
  '.top-bar',
  '.topbar',
  '.navbar',
  '.nav-bar',
  '.site-header',
  '.main-header',
  '.global-header',
  '.app-header',
  'nav[role="banner"]',
  '#Top',
  '.ant-layout-header',
];

function shouldHide(hostname) {
  const siteSetting = currentSettings.siteSettings[hostname];
  if (siteSetting !== undefined) return siteSetting;
  return currentSettings.globalEnabled;
}

function getMergedSelectors() {
  const custom = currentSettings.customSelectors || [];
  return [...DEFAULT_SELECTORS, ...custom].join(',\n      ');
}

function applyHiding() {
  const hide = shouldHide(window.location.hostname);

  if (hide && !styleElement) {
    styleElement = document.createElement('style');
    styleElement.textContent = `
      ${getMergedSelectors()} {
        display: none !important;
        visibility: hidden !important;
        height: 0 !important;
        min-height: 0 !important;
        padding: 0 !important;
        margin: 0 !important;
        opacity: 0 !important;
      }
    `;
    document.documentElement.appendChild(styleElement);
  } else if (!hide && styleElement) {
    styleElement.remove();
    styleElement = null;
  }
}

function loadSettings() {
  chrome.storage.sync.get(['globalEnabled', 'siteSettings', 'customSelectors'], (data) => {
    if (chrome.runtime.lastError) {
      console.warn('Hide Topbar: storage read failed', chrome.runtime.lastError.message);
      return;
    }
    currentSettings.globalEnabled = !!data.globalEnabled;
    currentSettings.siteSettings = data.siteSettings || {};
    currentSettings.customSelectors = data.customSelectors || [];
    applyHiding();
  });
}

loadSettings();

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === 'updateSettings') {
    loadSettings();
  }
});

let debounceTimer;
const observer = new MutationObserver(() => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(applyHiding, 150);
});
observer.observe(document.documentElement, { childList: true, subtree: true });
