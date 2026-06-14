// ======================================================
// صَدف — Gallery Page Logic
// ======================================================

const GalleryPage = (() => {
  let currentCategory = 'all';
  let currentSort = 'newest';
  let searchQuery = '';

  function init() {
    readUrlParams();
    renderTemplates();
    setupFilters();
    setupSearch();
    setupSort();
    setupPreviewModal();
    listenCurrency();
  }

  function readUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('category');
    if (cat && CONFIG.categories.find(c => c.id === cat)) {
      currentCategory = cat;
    }
  }

  function getFilteredTemplates() {
    let templates = Store.getTemplates();

    // Category filter
    if (currentCategory !== 'all') {
      templates = templates.filter(t => t.category === currentCategory);
    }

    // Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      templates = templates.filter(t =>
        t.name.toLowerCase().includes(q) ||
        t.tags?.some(tag => tag.includes(q)) ||
        t.defaultTitle?.toLowerCase().includes(q)
      );
    }

    // Sort
    switch (currentSort) {
      case 'newest':
        templates.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'popular':
        templates.sort((a, b) => (b.purchases || 0) - (a.purchases || 0));
        break;
      case 'price-low':
        templates.sort((a, b) => (a.pricePdf || 0) - (b.pricePdf || 0));
        break;
      case 'price-high':
        templates.sort((a, b) => (b.pricePdf || 0) - (a.pricePdf || 0));
        break;
    }

    return templates;
  }

  function renderTemplates() {
    const grid = document.getElementById('templatesGrid');
    if (!grid) return;

    const templates = getFilteredTemplates();
    grid.innerHTML = '';

    if (templates.length === 0) {
      grid.innerHTML = `
        <div class="no-results" style="grid-column: 1/-1">
          <div class="no-results-icon">🔍</div>
          <h3>لا توجد نتائج</h3>
          <p>جرّب تغيير الفلتر أو البحث بكلمات مختلفة</p>
        </div>
      `;
      return;
    }

    const isHttp = window.location.protocol.startsWith('http');
    const editorPage = isHttp ? 'editor' : 'editor.html';

    templates.forEach(tpl => {
      const catInfo = CONFIG.categories.find(c => c.id === tpl.category) || { name: 'أخرى', icon: '🎉' };
      const cardBg = tpl.imageUrl ? `url(${tpl.imageUrl}) no-repeat center center / cover` : (tpl.previewBg || 'var(--grad-primary)');
      const showDeco = tpl.imageUrl ? 'display:none;' : '';
      const card = document.createElement('div');
      card.className = 'template-card';
      card.innerHTML = `
        <div class="template-card-image">
          <div style="width:100%;height:100%;background:${cardBg};display:flex;flex-direction:column;align-items:center;justify-content:center;padding:1.5rem;position:relative;">
            <div style="position:absolute;inset:0;border:2px solid rgba(255,255,255,0.15);margin:12px;border-radius:8px;${showDeco}"></div>
            <div style="font-family:'Reem Kufi',sans-serif;font-size:1.2rem;font-weight:700;color:${tpl.textColor || '#fff'};margin-bottom:0.5rem;text-align:center;">${tpl.defaultTitle || tpl.name}</div>
            <div style="font-family:'Cairo',sans-serif;font-size:0.8rem;color:${tpl.textColor || '#fff'};opacity:0.8;text-align:center;">${tpl.defaultName || ''}</div>
            <div style="width:40px;height:1px;background:${tpl.accentColor || '#D4AF37'};margin:0.75rem 0;${showDeco}"></div>
            <div style="font-family:'Tajawal',sans-serif;font-size:0.7rem;color:${tpl.textColor || '#fff'};opacity:0.6;text-align:center;">${tpl.defaultDate || ''}</div>
          </div>
          <span class="template-card-badge">${catInfo.icon} ${catInfo.name}</span>
          <button class="template-card-preview-btn" onclick="GalleryPage.showPreview('${tpl.id}')">
            <span>👁️ معاينة</span>
          </button>
        </div>
        <div class="template-card-info">
          <span class="template-card-category">${catInfo.name}</span>
          <h3 class="template-card-name">${tpl.name}</h3>
          <div class="template-card-price">
            <span class="price-value">${Currency.formatFromBase(tpl.pricePdf || 0)}</span>
          </div>
          <div class="template-card-actions">
            <a href="${editorPage}?id=${tpl.id}" class="btn btn-customize">✏️ تخصيص</a>
            <a href="${editorPage}?id=${tpl.id}&buy=1" class="btn btn-buy">🛒 شراء</a>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  function setupFilters() {
    const tabs = document.querySelectorAll('.filter-tab');
    tabs.forEach(tab => {
      // Set initial active state
      if (tab.dataset.category === currentCategory) {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
      }

      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentCategory = tab.dataset.category;
        renderTemplates();
      });
    });
  }

  function setupSearch() {
    const input = document.getElementById('gallerySearch');
    if (!input) return;

    let timeout;
    input.addEventListener('input', (e) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        searchQuery = e.target.value.trim();
        renderTemplates();
      }, 300);
    });
  }

  function setupSort() {
    const select = document.getElementById('gallerySort');
    if (!select) return;

    select.addEventListener('change', (e) => {
      currentSort = e.target.value;
      renderTemplates();
    });
  }

  function setupPreviewModal() {
    const modal = document.getElementById('previewModal');
    if (!modal) return;

    modal.querySelector('.preview-modal-bg').addEventListener('click', closePreview);
    modal.querySelector('.preview-modal-close').addEventListener('click', closePreview);
  }

  function showPreview(templateId) {
    const tpl = Store.getTemplate(templateId);
    if (!tpl) return;

    Store.incrementViews(templateId);

    const modal = document.getElementById('previewModal');
    const content = modal.querySelector('.preview-modal-content');

    const cardBg = tpl.imageUrl ? `url(${tpl.imageUrl}) no-repeat center center / cover` : (tpl.previewBg || 'var(--grad-primary)');
    const showDeco = tpl.imageUrl ? 'display:none;' : '';

    content.querySelector('.preview-image-container').innerHTML = `
      <div style="width:100%;aspect-ratio:3/4;background:${cardBg};display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem;position:relative;">
        <div style="position:absolute;inset:0;border:2px solid rgba(255,255,255,0.15);margin:16px;border-radius:12px;${showDeco}"></div>
        <div style="font-family:'Reem Kufi',sans-serif;font-size:1.8rem;font-weight:700;color:${tpl.textColor || '#fff'};margin-bottom:0.75rem;text-align:center;">${tpl.defaultTitle || tpl.name}</div>
        <div style="font-family:'Cairo',sans-serif;font-size:1.1rem;color:${tpl.textColor || '#fff'};opacity:0.8;text-align:center;">${tpl.defaultName || ''}</div>
        <div style="width:60px;height:2px;background:${tpl.accentColor || '#D4AF37'};margin:1rem 0;border-radius:2px;${showDeco}"></div>
        <div style="font-family:'Tajawal',sans-serif;font-size:0.9rem;color:${tpl.textColor || '#fff'};opacity:0.7;text-align:center;line-height:1.8;">${tpl.defaultDate || ''}<br>${tpl.defaultTime || ''}<br>${tpl.defaultLocation || ''}</div>
        <div style="margin-top:1rem;font-family:'Cairo',sans-serif;font-size:0.8rem;color:${tpl.textColor || '#fff'};opacity:0.5;text-align:center;">${tpl.defaultExtra || ''}</div>
      </div>
    `;

    const isHttp = window.location.protocol.startsWith('http');
    const editorPage = isHttp ? 'editor' : 'editor.html';

    content.querySelector('.preview-modal-info h3').textContent = tpl.name;
    content.querySelector('.preview-modal-info .price').textContent = Currency.formatFromBase(tpl.pricePdf || 0);
    content.querySelector('.btn-customize-preview').href = `${editorPage}?id=${tpl.id}`;
    content.querySelector('.btn-buy-preview').href = `${editorPage}?id=${tpl.id}&buy=1`;

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closePreview() {
    const modal = document.getElementById('previewModal');
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  function listenCurrency() {
    document.addEventListener('currencyChanged', () => {
      renderTemplates();
    });
  }

  return { init, showPreview, closePreview };
})();

document.addEventListener('DOMContentLoaded', GalleryPage.init);
