let styleElement = null;
let currentSettings = { globalEnabled: false, siteSettings: {} };

const topBarSelectors = [
  '#Top',                    // V2EX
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
  '[class*="header" i]:first-child',
  '[id*="header" i]:first-child',
  // NACOS 可能的选择器
  '.ant-layout-header',
  '.nacos-header',
  '.header-container',
  'div[style*="position: fixed"]',
  'div[style*="top: 0"]'
].join(', ');

function shouldHide(hostname) {
  const siteSetting = currentSettings.siteSettings[hostname];
  if (siteSetting !== undefined) return siteSetting;
  return currentSettings.globalEnabled;
}

function applyHiding() {
  const hide = shouldHide(window.location.hostname);
  
  if (hide && !styleElement) {
    styleElement = document.createElement('style');
    styleElement.textContent = `
      ${topBarSelectors} {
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

// 加载保存的设置
chrome.storage.sync.get(['globalEnabled', 'siteSettings'], (data) => {
  currentSettings.globalEnabled = !!data.globalEnabled;
  currentSettings.siteSettings = data.siteSettings || {};
  applyHiding();
});

// 监听来自 popup 的更新
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === 'updateSettings') {
    chrome.storage.sync.get(['globalEnabled', 'siteSettings'], (data) => {
      currentSettings.globalEnabled = !!data.globalEnabled;
      currentSettings.siteSettings = data.siteSettings || {};
      applyHiding();
    });
  }
});

const observer = new MutationObserver(applyHiding);
observer.observe(document.documentElement, { childList: true, subtree: true });