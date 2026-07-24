let currentHostname = '';

const globalToggle = document.getElementById('globalToggle');
const siteOverride = document.getElementById('siteOverride');
const siteHide = document.getElementById('siteHide');
const siteActionContainer = document.getElementById('siteActionContainer');

chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
  if (tabs[0]?.url) {
    currentHostname = new URL(tabs[0].url).hostname;
    loadSettings();
  }
});

function loadSettings() {
  chrome.storage.sync.get(['globalEnabled', 'siteSettings', 'customSelectors'], (data) => {
    const globalEnabled = !!data.globalEnabled;
    const siteSettings = data.siteSettings || {};
    const customSelectors = data.customSelectors || [];

    globalToggle.checked = globalEnabled;

    // 站点单独设置
    const siteValue = siteSettings[currentHostname];
    if (siteValue !== undefined) {
      siteOverride.checked = true;
      siteHide.checked = siteValue;
      siteActionContainer.style.display = 'flex';
    } else {
      siteOverride.checked = false;
      siteActionContainer.style.display = 'none';
    }

    renderCustomList(customSelectors);
    renderSiteList(siteSettings);
  });
}

function saveAndNotify() {
  chrome.runtime.sendMessage({ action: 'updateSettings' });
}

// 全局开关
globalToggle.addEventListener('change', () => {
  chrome.storage.sync.set({ globalEnabled: globalToggle.checked });
  saveAndNotify();
  setTimeout(loadSettings, 50);
});

// 站点覆盖
siteOverride.addEventListener('change', () => {
  chrome.storage.sync.get('siteSettings', (data) => {
    const siteSettings = data.siteSettings || {};
    if (siteOverride.checked) {
      siteSettings[currentHostname] = siteHide.checked;
      siteActionContainer.style.display = 'flex';
    } else {
      delete siteSettings[currentHostname];
      siteActionContainer.style.display = 'none';
    }
    chrome.storage.sync.set({ siteSettings });
    saveAndNotify();
    setTimeout(loadSettings, 50);
  });
});

siteHide.addEventListener('change', () => {
  chrome.storage.sync.get('siteSettings', (data) => {
    const siteSettings = data.siteSettings || {};
    siteSettings[currentHostname] = siteHide.checked;
    chrome.storage.sync.set({ siteSettings });
    saveAndNotify();
  });
});

// 自定义选择器
document.getElementById('addCustom').addEventListener('click', () => {
  const input = document.getElementById('customInput');
  const val = input.value.trim();
  if (!val) return;

  chrome.storage.sync.get('customSelectors', (data) => {
    const list = data.customSelectors || [];
    if (!list.includes(val)) {
      list.push(val);
      chrome.storage.sync.set({ customSelectors: list });
      renderCustomList(list);
      saveAndNotify();
    }
    input.value = '';
  });
});

function renderCustomList(list) {
  const container = document.getElementById('customList');
  container.innerHTML = '';
  list.forEach((sel, index) => {
    const div = document.createElement('div');
    div.className = 'item';
    div.innerHTML = `
      <span>${sel}</span>
      <span class="delete" data-index="${index}">×</span>
    `;
    container.appendChild(div);
  });

  container.querySelectorAll('.delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.index);
      chrome.storage.sync.get('customSelectors', (data) => {
        const list = data.customSelectors || [];
        list.splice(idx, 1);
        chrome.storage.sync.set({ customSelectors: list });
        renderCustomList(list);
        saveAndNotify();
      });
    });
  });
}

function renderSiteList(siteSettings) {
  const container = document.getElementById('siteList');
  container.innerHTML = '';
  Object.keys(siteSettings).forEach(host => {
    const div = document.createElement('div');
    div.className = 'item';
    div.innerHTML = `
      <span>${host}</span>
      <span>${siteSettings[host] ? '✅ 隐藏' : '❌ 显示'}</span>
    `;
    container.appendChild(div);
  });
}