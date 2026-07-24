let currentHostname = '';
let activeTabId = null;

/* ---- Theme toggle ---- */
const themeToggle = document.getElementById('themeToggle');
const themeIconSun = document.getElementById('themeIconSun');
const themeIconMoon = document.getElementById('themeIconMoon');

function setTheme(theme) {
  const isLight = theme === 'light';
  if (isLight) {
    document.body.classList.add('light');
    themeIconSun.style.display = 'none';
    themeIconMoon.style.display = '';
  } else {
    document.body.classList.remove('light');
    themeIconSun.style.display = '';
    themeIconMoon.style.display = 'none';
  }
}

themeToggle.addEventListener('click', () => {
  const isLight = document.body.classList.contains('light');
  const next = isLight ? 'dark' : 'light';
  setTheme(next);
  chrome.storage.sync.set({ theme: next });
});

chrome.storage.sync.get('theme', (data) => {
  setTheme(data.theme || 'dark');
});

/* ---- Core ---- */

function escapeHtml(str) {
  const el = document.createElement('span');
  el.textContent = str;
  return el.innerHTML;
}

const globalToggle = document.getElementById('globalToggle');
const siteOverride = document.getElementById('siteOverride');
const siteSearch = document.getElementById('siteSearch');

chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
  if (tabs[0]?.url) {
    activeTabId = tabs[0].id;
    currentHostname = new URL(tabs[0].url).hostname;
    document.getElementById('currentHostnameDisplay').textContent = currentHostname;
    loadSettings();
  }
});

function loadSettings() {
  chrome.storage.sync.get(['globalEnabled', 'siteSettings', 'customSelectors'], (data) => {
    if (chrome.runtime.lastError) {
      console.warn('Hide Topbar: storage read failed', chrome.runtime.lastError.message);
      document.getElementById('statusText').textContent = '⚠ 加载失败';
      return;
    }
    const globalEnabled = !!data.globalEnabled;
    const siteSettings = data.siteSettings || {};
    const customSelectors = data.customSelectors || [];

    globalToggle.checked = globalEnabled;

    // Simplified: single toggle for per-site override (ON = hidden)
    siteOverride.checked = !!siteSettings[currentHostname];

    renderCustomList(customSelectors);
    renderSiteList(siteSettings);
  });
}

function notifyContentScript() {
  if (activeTabId == null) return;
  chrome.tabs.sendMessage(activeTabId, { action: 'updateSettings' }, () => {
    void chrome.runtime.lastError;
  });
}

function toggleSite(hostname) {
  chrome.storage.sync.get('siteSettings', (data) => {
    if (chrome.runtime.lastError) return;
    const siteSettings = data.siteSettings || {};
    siteSettings[hostname] = !siteSettings[hostname];
    chrome.storage.sync.set({ siteSettings }, () => {
      if (chrome.runtime.lastError) return;
      notifyContentScript();
      loadSettings();
    });
  });
}

function removeSite(hostname) {
  chrome.storage.sync.get('siteSettings', (data) => {
    if (chrome.runtime.lastError) return;
    const siteSettings = data.siteSettings || {};
    delete siteSettings[hostname];
    chrome.storage.sync.set({ siteSettings }, () => {
      if (chrome.runtime.lastError) return;
      notifyContentScript();
      loadSettings();
    });
  });
}

// Event delegation for site list
document.getElementById('siteList').addEventListener('change', (e) => {
  const toggle = e.target.closest('.toggle-btn input');
  if (!toggle || !toggle.dataset.hostname) return;
  toggleSite(toggle.dataset.hostname);
});

document.getElementById('siteList').addEventListener('click', (e) => {
  const btn = e.target.closest('.site-delete');
  if (!btn) return;
  removeSite(btn.dataset.hostname);
});

// Search filter
siteSearch.addEventListener('input', () => {
  const query = siteSearch.value.toLowerCase();
  const items = document.querySelectorAll('#siteList .site-item');
  let visible = 0;
  items.forEach(item => {
    const domain = item.querySelector('.site-domain');
    if (!domain) return;
    const match = domain.textContent.toLowerCase().includes(query);
    item.style.display = match ? '' : 'none';
    if (match) visible++;
  });
  // Show empty state if all filtered out
  const list = document.getElementById('siteList');
  const existing = list.querySelector('.empty-state');
  if (visible === 0 && items.length > 0 && query) {
    if (!existing) {
      const el = document.createElement('div');
      el.className = 'empty-state';
      el.textContent = '无匹配结果';
      list.appendChild(el);
    }
  } else if (existing) {
    existing.remove();
  }
});

// Enter key in custom input
document.getElementById('customInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') document.getElementById('addCustom').click();
});

globalToggle.addEventListener('change', () => {
  chrome.storage.sync.set({ globalEnabled: globalToggle.checked }, () => {
    if (chrome.runtime.lastError) {
      console.warn('Hide Topbar: storage write failed', chrome.runtime.lastError.message);
      globalToggle.checked = !globalToggle.checked;
      return;
    }
    notifyContentScript();
    chrome.storage.sync.get('siteSettings', (data) => {
      renderSiteList(data.siteSettings || {});
    });
  });
});

// Simplified per-site override: single toggle
siteOverride.addEventListener('change', () => {
  chrome.storage.sync.get('siteSettings', (data) => {
    if (chrome.runtime.lastError) {
      console.warn('Hide Topbar: storage read failed', chrome.runtime.lastError.message);
      siteOverride.checked = !siteOverride.checked;
      return;
    }
    const siteSettings = data.siteSettings || {};
    if (siteOverride.checked) {
      siteSettings[currentHostname] = true;
    } else {
      delete siteSettings[currentHostname];
    }
    chrome.storage.sync.set({ siteSettings }, () => {
      if (chrome.runtime.lastError) {
        console.warn('Hide Topbar: storage write failed', chrome.runtime.lastError.message);
        return;
      }
      notifyContentScript();
      renderSiteList(siteSettings);
    });
  });
});

document.getElementById('addCustom').addEventListener('click', () => {
  const input = document.getElementById('customInput');
  const val = input.value.trim();
  if (!val) return;

  chrome.storage.sync.get('customSelectors', (data) => {
    if (chrome.runtime.lastError) return;
    const list = data.customSelectors || [];
    if (!list.includes(val)) {
      list.push(val);
      chrome.storage.sync.set({ customSelectors: list }, () => {
        if (chrome.runtime.lastError) return;
        renderCustomList(list);
        notifyContentScript();
      });
    }
    input.value = '';
  });
});

function renderCustomList(list) {
  const container = document.getElementById('customList');
  container.innerHTML = '';
  list.forEach((sel, index) => {
    const div = document.createElement('div');
    div.className = 'selector-item';
    div.innerHTML = `
      <span class="site-domain" style="flex:1;">${escapeHtml(sel)}</span>
      <button class="site-delete" data-custom-index="${index}" title="移除">&times;</button>
    `;
    container.appendChild(div);
  });

  container.querySelectorAll('.site-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.customIndex);
      chrome.storage.sync.get('customSelectors', (data) => {
        if (chrome.runtime.lastError) return;
        const list = data.customSelectors || [];
        list.splice(idx, 1);
        chrome.storage.sync.set({ customSelectors: list }, () => {
          if (chrome.runtime.lastError) return;
          renderCustomList(list);
          notifyContentScript();
        });
      });
    });
  });
}

function renderSiteList(siteSettings) {
  const container = document.getElementById('siteList');
  container.innerHTML = '';
  const hosts = Object.keys(siteSettings);
  document.getElementById('siteCount').textContent = hosts.length;

  if (hosts.length === 0) {
    container.innerHTML = '<div class="empty-state">暂无记录</div>';
    return;
  }

  hosts.forEach(host => {
    const hidden = siteSettings[host];
    const div = document.createElement('div');
    div.className = 'site-item';
    div.innerHTML = `
      <div class="site-favicon">
        <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
          <circle cx="4.5" cy="4.5" r="3.5" stroke="#3a3a3a" stroke-width="1"/>
          <path d="M2.5 4.5c0-1.1.9-2 2-2" stroke="#3a3a3a" stroke-width="1" stroke-linecap="round"/>
        </svg>
      </div>
      <span class="site-domain">${escapeHtml(host)}</span>
      <label class="toggle-btn">
        <input type="checkbox" data-hostname="${escapeHtml(host)}" ${hidden ? 'checked' : ''}>
        <span class="toggle-btn-dot"></span>
        <span class="toggle-btn-on">ON</span>
        <span class="toggle-btn-off">OFF</span>
      </label>
      <button class="site-delete" data-hostname="${escapeHtml(host)}" title="移除">&times;</button>
    `;
    container.appendChild(div);
  });
}
