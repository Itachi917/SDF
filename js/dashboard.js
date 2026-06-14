// ======================================================
// صدف — Admin Dashboard
// ======================================================

const DashboardPage = (() => {
  let currentPanel = 'analytics';

  function init() {
    setupLogin();
    setupNavigation();
    checkSession();
    setupImageUploadListener();
  }

  function setupLogin() {
    const form = document.getElementById('loginForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const user = document.getElementById('loginUser').value.trim();
      const pass = document.getElementById('loginPass').value;
      const errorEl = document.getElementById('loginError');

      if (user === CONFIG.adminUser && pass === CONFIG.adminPass) {
        Store.setSession({ loggedIn: true, user: user, loginTime: Date.now() });
        errorEl.classList.remove('visible');
        showDashboard();
        Toast.success('مرحباً بك في لوحة التحكم!');
      } else {
        errorEl.classList.add('visible');
        Toast.error('اسم المستخدم أو كلمة المرور غير صحيحة');
      }
    });
  }

  function checkSession() {
    if (Store.isLoggedIn()) {
      showDashboard();
    }
  }

  function showDashboard() {
    const login = document.getElementById('dashLogin');
    const dashboard = document.getElementById('dashboard');
    if (login) login.style.display = 'none';
    if (dashboard) dashboard.classList.add('active');
    switchPanel('analytics');
  }

  function logout() {
    Store.clearSession();
    const login = document.getElementById('dashLogin');
    const dashboard = document.getElementById('dashboard');
    if (dashboard) dashboard.classList.remove('active');
    if (login) login.style.display = 'flex';
    Toast.info('تم تسجيل الخروج');
  }

  function setupNavigation() {
    document.querySelectorAll('.dash-nav-item[data-panel]').forEach(item => {
      item.addEventListener('click', () => {
        switchPanel(item.dataset.panel);
      });
    });

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', logout);
  }

  function switchPanel(panelId) {
    currentPanel = panelId;

    // Update nav
    document.querySelectorAll('.dash-nav-item[data-panel]').forEach(item => {
      item.classList.toggle('active', item.dataset.panel === panelId);
    });

    // Update panels
    document.querySelectorAll('.dash-panel').forEach(panel => {
      panel.classList.toggle('active', panel.id === `panel-${panelId}`);
    });

    // Update header
    const titles = {
      analytics: '📊 الإحصائيات',
      templates: '📋 إدارة القوالب',
      categories: '📁 إدارة الفئات',
      pricing: '💰 إدارة الأسعار',
      watermark: '🔒 العلامة المائية',
      sales: '🛒 إدارة المبيعات'
    };
    const header = document.querySelector('.dash-header h1');
    if (header) header.textContent = titles[panelId] || panelId;

    // Load panel data
    switch (panelId) {
      case 'analytics': loadAnalytics(); break;
      case 'templates': loadTemplates(); break;
      case 'categories': loadCategories(); break;
      case 'pricing': loadPricing(); break;
      case 'watermark': loadWatermark(); break;
      case 'sales': loadSales(); break;
    }
  }

  // ═══ ANALYTICS ═══
  function loadAnalytics() {
    const templates = Store.getTemplates();
    const orders = Store.getOrders();

    // Stat cards
    document.getElementById('statTemplates').textContent = templates.length;
    document.getElementById('statSales').textContent = orders.length;
    document.getElementById('statRevenue').textContent =
      Currency.formatFromBase(orders.reduce((sum, o) => sum + (o.price || 0), 0));
    document.getElementById('statDownloads').textContent =
      orders.filter(o => o.status === 'paid').length;

    // Charts
    loadCharts(templates, orders);
  }

  function loadCharts(templates, orders) {
    // Sales chart
    const salesCtx = document.getElementById('salesChart');
    if (salesCtx && typeof Chart !== 'undefined') {
      if (salesCtx._chartInstance) salesCtx._chartInstance.destroy();

      const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
        'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

      // Generate monthly data from orders
      const monthlyData = new Array(12).fill(0);
      orders.forEach(o => {
        const month = new Date(o.createdAt).getMonth();
        monthlyData[month] += o.price || 0;
      });

      salesCtx._chartInstance = new Chart(salesCtx, {
        type: 'line',
        data: {
          labels: months,
          datasets: [{
            label: 'الإيرادات (ر.ع)',
            data: monthlyData,
            borderColor: '#3B82F6',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#1E40AF',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointRadius: 5
          }]
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false } },
          scales: {
            y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
            x: { grid: { display: false } }
          }
        }
      });
    }

    // Category chart
    const catCtx = document.getElementById('categoryChart');
    if (catCtx && typeof Chart !== 'undefined') {
      if (catCtx._chartInstance) catCtx._chartInstance.destroy();

      const catData = {};
      CONFIG.categories.forEach(c => catData[c.id] = 0);
      templates.forEach(t => {
        if (catData[t.category] !== undefined) catData[t.category]++;
      });

      catCtx._chartInstance = new Chart(catCtx, {
        type: 'doughnut',
        data: {
          labels: CONFIG.categories.map(c => c.name),
          datasets: [{
            data: Object.values(catData),
            backgroundColor: ['#93C5FD', '#60A5FA', '#3B82F6', '#1E40AF', '#0EA5E9'],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          plugins: {
            legend: { position: 'bottom', labels: { font: { family: 'Tajawal' }, padding: 16 } }
          }
        }
      });
    }
  }

  // ═══ TEMPLATES ═══
  function loadTemplates() {
    const tbody = document.getElementById('templatesTableBody');
    if (!tbody) return;

    const templates = Store.getTemplates();
    tbody.innerHTML = '';

    templates.forEach(tpl => {
      const catInfo = CONFIG.categories.find(c => c.id === tpl.category) || { name: '—', icon: '' };
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>
          <div style="width:40px;height:54px;border-radius:6px;background:${tpl.previewBg || 'var(--grad-primary)'};display:flex;align-items:center;justify-content:center;">
            <span style="font-size:0.5rem;color:${tpl.textColor || '#fff'};font-weight:700;">${tpl.defaultTitle?.substring(0, 4) || '—'}</span>
          </div>
        </td>
        <td><strong>${tpl.name}</strong></td>
        <td>${catInfo.icon} ${catInfo.name}</td>
        <td>${Currency.formatFromBase(tpl.pricePdf || 0)}</td>
        <td>${tpl.views || 0}</td>
        <td>${tpl.purchases || 0}</td>
        <td>
          <div class="action-btns">
            <button class="action-btn" title="تعديل" onclick="DashboardPage.editTemplate('${tpl.id}')">✏️</button>
            <button class="action-btn" title="نسخ" onclick="DashboardPage.duplicateTemplate('${tpl.id}')">📋</button>
            <button class="action-btn delete" title="حذف" onclick="DashboardPage.deleteTemplate('${tpl.id}')">🗑️</button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  function addTemplate() {
    showTemplateModal();
  }

  function editTemplate(id) {
    const tpl = Store.getTemplate(id);
    if (!tpl) return;
    showTemplateModal(tpl);
  }

  function showTemplateModal(tpl = null) {
    const overlay = document.getElementById('templateModal');
    overlay.classList.add('active');

    const form = document.getElementById('templateForm');
    const title = overlay.querySelector('h2 span');
    title.textContent = tpl ? 'تعديل القالب' : 'إضافة قالب جديد';

    // Fill form
    form.elements['tplName'].value = tpl?.name || '';
    form.elements['tplCategory'].value = tpl?.category || 'birth';
    form.elements['tplPricePdf'].value = tpl?.pricePdf || 3;
    form.elements['tplPriceImg'].value = tpl?.priceImg || 2;
    form.elements['tplBgColor'].value = tpl?.bgColor || '#FAF5FF';
    form.elements['tplTextColor'].value = tpl?.textColor || '#1A1A2E';
    form.elements['tplAccentColor'].value = tpl?.accentColor || '#D4AF37';
    form.elements['tplTitle'].value = tpl?.defaultTitle || '';
    form.elements['tplNames'].value = tpl?.defaultName || '';
    form.elements['tplDate'].value = tpl?.defaultDate || '';
    form.elements['tplTime'].value = tpl?.defaultTime || '';
    form.elements['tplLocation'].value = tpl?.defaultLocation || '';
    form.elements['tplExtra'].value = tpl?.defaultExtra || '';

    // Image setup
    const imageInput = document.getElementById('tplImage');
    const imageDataInput = document.getElementById('tplImageData');
    const previewContainer = document.getElementById('tplImagePreviewContainer');
    const previewImg = document.getElementById('tplImagePreview');

    if (imageInput) imageInput.value = '';
    if (imageDataInput) imageDataInput.value = tpl?.imageUrl || '';
    if (tpl?.imageUrl) {
      if (previewImg) previewImg.src = tpl.imageUrl;
      if (previewContainer) previewContainer.style.display = 'block';
    } else {
      if (previewImg) previewImg.src = '';
      if (previewContainer) previewContainer.style.display = 'none';
    }

    // Checkboxes setup
    const fields = ['title', 'names', 'date', 'time', 'location', 'extra'];
    fields.forEach(f => {
      const chk = form.elements[`edit_${f}`];
      if (chk) {
        if (!tpl) {
          chk.checked = true;
        } else {
          chk.checked = !tpl.editableFields || tpl.editableFields.includes(f);
        }
      }
    });

    form.dataset.editId = tpl?.id || '';

    form.onsubmit = (e) => {
      e.preventDefault();

      const editableFields = [];
      fields.forEach(f => {
        if (form.elements[`edit_${f}`] && form.elements[`edit_${f}`].checked) {
          editableFields.push(f);
        }
      });

      const data = {
        name: form.elements['tplName'].value,
        category: form.elements['tplCategory'].value,
        pricePdf: parseFloat(form.elements['tplPricePdf'].value),
        priceImg: parseFloat(form.elements['tplPriceImg'].value),
        bgColor: form.elements['tplBgColor'].value,
        textColor: form.elements['tplTextColor'].value,
        accentColor: form.elements['tplAccentColor'].value,
        previewBg: `linear-gradient(135deg, ${form.elements['tplBgColor'].value}, ${form.elements['tplAccentColor'].value}22)`,
        defaultTitle: form.elements['tplTitle'].value,
        defaultName: form.elements['tplNames'].value,
        defaultDate: form.elements['tplDate'].value,
        defaultTime: form.elements['tplTime'].value,
        defaultLocation: form.elements['tplLocation'].value,
        defaultExtra: form.elements['tplExtra'].value,
        tags: [form.elements['tplCategory'].value],
        imageUrl: form.elements['tplImageData'].value || '',
        editableFields: editableFields
      };

      if (form.dataset.editId) {
        Store.updateTemplate(form.dataset.editId, data);
        Toast.success('تم تحديث القالب بنجاح');
      } else {
        Store.addTemplate(data);
        Toast.success('تم إضافة القالب بنجاح');
      }

      closeTemplateModal();
      loadTemplates();
    };
  }

  function closeTemplateModal() {
    document.getElementById('templateModal').classList.remove('active');
  }

  function duplicateTemplate(id) {
    Store.duplicateTemplate(id);
    Toast.success('تم نسخ القالب');
    loadTemplates();
  }

  function deleteTemplate(id) {
    if (!confirm('هل أنت متأكد من حذف هذا القالب؟')) return;
    Store.deleteTemplate(id);
    Toast.success('تم حذف القالب');
    loadTemplates();
  }

  // ═══ CATEGORIES ═══
  function loadCategories() {
    const list = document.getElementById('categoriesList');
    if (!list) return;

    list.innerHTML = '';
    const templates = Store.getTemplates();

    CONFIG.categories.forEach(cat => {
      const count = templates.filter(t => t.category === cat.id).length;
      const item = document.createElement('div');
      item.className = 'card';
      item.style.cssText = 'padding:1rem 1.5rem;display:flex;align-items:center;justify-content:space-between;margin-bottom:0.75rem;';
      item.innerHTML = `
        <div style="display:flex;align-items:center;gap:0.75rem;">
          <span style="font-size:1.5rem;">${cat.icon}</span>
          <div>
            <strong>${cat.name}</strong>
            <span style="font-size:0.8rem;color:var(--clr-text-secondary);margin-right:0.5rem;">${count} قالب</span>
          </div>
        </div>
        <div class="badge badge-primary">${cat.id}</div>
      `;
      list.appendChild(item);
    });
  }

  // ═══ PRICING ═══
  function loadPricing() {
    const settings = Store.getSettings();
    const pdfInput = document.getElementById('pricingPdf');
    const imgInput = document.getElementById('pricingImg');
    const discountInput = document.getElementById('pricingDiscount');

    if (pdfInput) pdfInput.value = settings.pricePdf;
    if (imgInput) imgInput.value = settings.priceImg;
    if (discountInput) discountInput.value = settings.discount || 0;

    const saveBtn = document.getElementById('savePricing');
    if (saveBtn) {
      saveBtn.onclick = () => {
        Store.saveSettings({
          ...settings,
          pricePdf: parseFloat(pdfInput.value),
          priceImg: parseFloat(imgInput.value),
          discount: parseFloat(discountInput.value)
        });
        Toast.success('تم حفظ إعدادات الأسعار');
      };
    }
  }

  // ═══ WATERMARK ═══
  function loadWatermark() {
    const wm = Store.getWatermark();
    const fields = {
      wmText: wm.text,
      wmFont: wm.font,
      wmSize: wm.size,
      wmColor: wm.color,
      wmOpacity: wm.opacity,
      wmRotation: wm.rotation,
      wmX: wm.x,
      wmY: wm.y,
      wmEnabled: wm.enabled
    };

    Object.entries(fields).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (el.type === 'checkbox') el.checked = val;
      else el.value = val;
    });

    // Update value displays
    updateWmDisplay('wmSize', wm.size + 'px');
    updateWmDisplay('wmOpacity', (wm.opacity * 100).toFixed(0) + '%');
    updateWmDisplay('wmRotation', wm.rotation + '°');
    updateWmDisplay('wmX', wm.x + '%');
    updateWmDisplay('wmY', wm.y + '%');

    // Live preview
    renderWatermarkPreview(wm);

    // Listeners
    ['wmText', 'wmFont', 'wmSize', 'wmColor', 'wmOpacity', 'wmRotation', 'wmX', 'wmY', 'wmEnabled'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        const newWm = getCurrentWatermark();
        renderWatermarkPreview(newWm);
        updateRangeDisplays(newWm);
      });
    });

    const saveBtn = document.getElementById('saveWatermark');
    if (saveBtn) {
      saveBtn.onclick = () => {
        Store.saveWatermark(getCurrentWatermark());
        Toast.success('تم حفظ إعدادات العلامة المائية');
      };
    }
  }

  function updateWmDisplay(id, val) {
    const display = document.querySelector(`[data-display="${id}"]`);
    if (display) display.textContent = val;
  }

  function updateRangeDisplays(wm) {
    updateWmDisplay('wmSize', wm.size + 'px');
    updateWmDisplay('wmOpacity', (wm.opacity * 100).toFixed(0) + '%');
    updateWmDisplay('wmRotation', wm.rotation + '°');
    updateWmDisplay('wmX', wm.x + '%');
    updateWmDisplay('wmY', wm.y + '%');
  }

  function getCurrentWatermark() {
    return {
      text: document.getElementById('wmText')?.value || 'صَدف',
      font: document.getElementById('wmFont')?.value || 'Amiri',
      size: parseInt(document.getElementById('wmSize')?.value || 40),
      color: document.getElementById('wmColor')?.value || '#1E40AF',
      opacity: parseFloat(document.getElementById('wmOpacity')?.value || 0.12),
      rotation: parseInt(document.getElementById('wmRotation')?.value || -30),
      x: parseInt(document.getElementById('wmX')?.value || 50),
      y: parseInt(document.getElementById('wmY')?.value || 50),
      enabled: document.getElementById('wmEnabled')?.checked ?? true
    };
  }

  function renderWatermarkPreview(wm) {
    const canvas = document.getElementById('wmPreviewCanvas');
    if (!canvas) return;

    canvas.width = 400;
    canvas.height = 500;
    const ctx = canvas.getContext('2d');

    // Background
    const grad = ctx.createLinearGradient(0, 0, 400, 500);
    grad.addColorStop(0, '#F4F8FF');
    grad.addColorStop(1, '#E0F2FE');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 400, 500);

    // Inner border
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.3;
    ctx.strokeRect(16, 16, 368, 468);
    ctx.globalAlpha = 1;

    // Sample text
    ctx.fillStyle = '#1E293B';
    ctx.font = '700 24px "Amiri", serif';
    ctx.textAlign = 'center';
    ctx.fillText('دعوة زفاف', 200, 160);
    ctx.font = '500 18px "Cairo", sans-serif';
    ctx.fillText('أحمد و نورة', 200, 210);
    ctx.font = '400 14px "Tajawal", sans-serif';
    ctx.fillStyle = '#64748B';
    ctx.fillText('٢٠٢٥/٠٣/١٥', 200, 270);

    // Watermark
    if (wm.enabled) {
      ctx.save();
      ctx.globalAlpha = wm.opacity;
      ctx.font = `700 ${wm.size}px "${wm.font}", sans-serif`;
      ctx.fillStyle = wm.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const cx = (wm.x / 100) * 400;
      const cy = (wm.y / 100) * 500;
      ctx.translate(cx, cy);
      ctx.rotate(wm.rotation * Math.PI / 180);
      ctx.fillText(wm.text, 0, 0);
      ctx.restore();
    }
  }

  function setupImageUploadListener() {
    const fileInput = document.getElementById('tplImage');
    const hiddenInput = document.getElementById('tplImageData');
    const previewContainer = document.getElementById('tplImagePreviewContainer');
    const previewImg = document.getElementById('tplImagePreview');
    const removeBtn = document.getElementById('btnRemoveTplImage');

    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
          if (hiddenInput) hiddenInput.value = event.target.result;
          if (previewImg) previewImg.src = event.target.result;
          if (previewContainer) previewContainer.style.display = 'block';
        };
        reader.readAsDataURL(file);
      });
    }

    if (removeBtn) {
      removeBtn.addEventListener('click', () => {
        if (fileInput) fileInput.value = '';
        if (hiddenInput) hiddenInput.value = '';
        if (previewContainer) previewContainer.style.display = 'none';
        if (previewImg) previewImg.src = '';
      });
    }
  }

  // ═══ SALES ═══
  function loadSales() {
    const tbody = document.getElementById('salesTableBody');
    if (!tbody) return;

    const orders = Store.getOrders().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    tbody.innerHTML = '';

    orders.forEach(order => {
      const date = new Date(order.createdAt);
      const formattedDate = date.toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' });
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${order.id?.substring(0, 12) || '—'}</td>
        <td>${order.templateName || '—'}</td>
        <td>${order.customerName || '—'}</td>
        <td>${order.format === 'pdf' ? '📄 PDF' : '🖼️ صورة'}</td>
        <td>${Currency.formatFromBase(order.price || 0)}</td>
        <td><span class="status status-${order.status === 'paid' ? 'paid' : 'pending'}">${order.status === 'paid' ? 'مدفوع' : 'معلق'}</span></td>
        <td>${formattedDate}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  return {
    init, logout, switchPanel,
    addTemplate, editTemplate, deleteTemplate, duplicateTemplate,
    closeTemplateModal
  };
})();

document.addEventListener('DOMContentLoaded', DashboardPage.init);
