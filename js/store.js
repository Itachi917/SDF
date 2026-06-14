// ======================================================
// صَدف — LocalStorage Data Store + Seed Data
// ======================================================

const Store = (() => {
  const KEYS = {
    templates: 'sadaf_templates',
    orders: 'sadaf_orders',
    settings: 'sadaf_settings',
    watermark: 'sadaf_watermark',
    session: 'sadaf_session',
    currency: 'sadaf_currency',
    seeded: 'sadaf_seeded_v3'
  };

  // ─── Helpers ───
  function get(key) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch { return null; }
  }

  function set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  // ─── Templates ───
  function getTemplates() {
    return get(KEYS.templates) || [];
  }

  function saveTemplates(templates) {
    set(KEYS.templates, templates);
  }

  function getTemplate(id) {
    return getTemplates().find(t => t.id === id) || null;
  }

  function addTemplate(template) {
    const templates = getTemplates();
    template.id = template.id || 'tpl_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
    template.createdAt = template.createdAt || new Date().toISOString();
    template.views = template.views || 0;
    template.purchases = template.purchases || 0;
    templates.push(template);
    saveTemplates(templates);
    return template;
  }

  function updateTemplate(id, updates) {
    const templates = getTemplates();
    const idx = templates.findIndex(t => t.id === id);
    if (idx !== -1) {
      templates[idx] = { ...templates[idx], ...updates };
      saveTemplates(templates);
      return templates[idx];
    }
    return null;
  }

  function deleteTemplate(id) {
    const templates = getTemplates().filter(t => t.id !== id);
    saveTemplates(templates);
  }

  function duplicateTemplate(id) {
    const tpl = getTemplate(id);
    if (!tpl) return null;
    const copy = { ...tpl };
    copy.id = 'tpl_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
    copy.name = tpl.name + ' (نسخة)';
    copy.createdAt = new Date().toISOString();
    copy.views = 0;
    copy.purchases = 0;
    const templates = getTemplates();
    templates.push(copy);
    saveTemplates(templates);
    return copy;
  }

  function incrementViews(id) {
    updateTemplate(id, { views: (getTemplate(id)?.views || 0) + 1 });
  }

  // ─── Orders ───
  function getOrders() {
    return get(KEYS.orders) || [];
  }

  function addOrder(order) {
    const orders = getOrders();
    order.id = 'ord_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
    order.createdAt = new Date().toISOString();
    order.status = order.status || 'paid';
    orders.push(order);
    set(KEYS.orders, orders);

    // Increment purchases on template
    if (order.templateId) {
      const tpl = getTemplate(order.templateId);
      if (tpl) updateTemplate(order.templateId, { purchases: (tpl.purchases || 0) + 1 });
    }

    return order;
  }

  function getOrdersByTemplate(templateId) {
    return getOrders().filter(o => o.templateId === templateId);
  }

  function isTemplatePurchased(templateId, format) {
    return getOrders().some(o =>
      o.templateId === templateId &&
      o.format === format &&
      o.status === 'paid'
    );
  }

  // ─── Settings ───
  function getSettings() {
    return get(KEYS.settings) || {
      pricePdf: CONFIG.defaultPricePdf,
      priceImg: CONFIG.defaultPriceImg,
      discount: 0,
      promoCode: '',
      promoDiscount: 0
    };
  }

  function saveSettings(settings) {
    set(KEYS.settings, settings);
  }

  // ─── Watermark ───
  function getWatermark() {
    return get(KEYS.watermark) || { ...CONFIG.defaultWatermark };
  }

  function saveWatermark(config) {
    set(KEYS.watermark, config);
  }

  // ─── Session ───
  function getSession() {
    return get(KEYS.session);
  }

  function setSession(data) {
    set(KEYS.session, data);
  }

  function clearSession() {
    localStorage.removeItem(KEYS.session);
  }

  function isLoggedIn() {
    const session = getSession();
    return session && session.loggedIn === true;
  }

  // ─── Currency ───
  function getSelectedCurrency() {
    return localStorage.getItem(KEYS.currency) || CONFIG.baseCurrency;
  }

  function setSelectedCurrency(code) {
    localStorage.setItem(KEYS.currency, code);
  }

  // ─── Seed Data ───
  function seed() {
    if (get(KEYS.seeded)) return;

    const templates = [
      // ── مواليد (Birth) ──
      {
        id: 'tpl_birth_1', name: 'بشارة مولود - سماوي', category: 'birth',
        pricePdf: 3, priceImg: 2, tags: ['مولود', 'بشارة', 'ولد'],
        bgColor: '#E0F2FE', textColor: '#1E3A5F', accentColor: '#60A5FA',
        previewBg: 'linear-gradient(135deg, #E0F2FE, #BFDBFE)',
        defaultTitle: 'بشارة مولود', defaultName: 'محمد',
        defaultDate: '٢٠٢٤/٠٦/١٥', defaultTime: '٣:٠٠ عصراً',
        defaultLocation: 'مسقط، عمان', defaultExtra: 'اللهم احفظه واجعله من الصالحين',
        views: 245, purchases: 67, createdAt: '2024-01-15T10:00:00Z'
      },
      {
        id: 'tpl_birth_2', name: 'بشارة مولودة - وردي', category: 'birth',
        pricePdf: 3, priceImg: 2, tags: ['مولودة', 'بشارة', 'بنت'],
        bgColor: '#FDF2F8', textColor: '#831843', accentColor: '#F472B6',
        previewBg: 'linear-gradient(135deg, #FDF2F8, #FBCFE8)',
        defaultTitle: 'بشارة مولودة', defaultName: 'فاطمة',
        defaultDate: '٢٠٢٤/٠٧/٢٠', defaultTime: '١٠:٠٠ صباحاً',
        defaultLocation: 'دبي، الإمارات', defaultExtra: 'اللهم احفظها وبارك فيها',
        views: 312, purchases: 89, createdAt: '2024-01-20T10:00:00Z'
      },
      {
        id: 'tpl_birth_3', name: 'بشارة توأم', category: 'birth',
        pricePdf: 3.5, priceImg: 2.5, tags: ['توأم', 'بشارة'],
        bgColor: '#F0FDF4', textColor: '#14532D', accentColor: '#4ADE80',
        previewBg: 'linear-gradient(135deg, #F0FDF4, #BBF7D0)',
        defaultTitle: 'بشارة توأم', defaultName: 'علي ونور',
        defaultDate: '٢٠٢٤/٠٨/١٠', defaultTime: '٢:٠٠ ظهراً',
        defaultLocation: 'الرياض، السعودية', defaultExtra: 'بارك الله في المولودين',
        views: 156, purchases: 34, createdAt: '2024-02-05T10:00:00Z'
      },
      {
        id: 'tpl_birth_4', name: 'سبوع مولود', category: 'birth',
        pricePdf: 2.5, priceImg: 1.5, tags: ['سبوع', 'مولود'],
        bgColor: '#FFFBEB', textColor: '#78350F', accentColor: '#FBBF24',
        previewBg: 'linear-gradient(135deg, #FFFBEB, #FDE68A)',
        defaultTitle: 'دعوة سبوع', defaultName: 'يوسف',
        defaultDate: '٢٠٢٤/٠٩/٠١', defaultTime: '٧:٠٠ مساءً',
        defaultLocation: 'المنامة، البحرين', defaultExtra: 'يسعدنا دعوتكم لحضور سبوع المولود',
        views: 198, purchases: 45, createdAt: '2024-02-10T10:00:00Z'
      },

      // ── أعياد ميلاد (Birthday) ──
      {
        id: 'tpl_bday_1', name: 'عيد ميلاد - أنيق', category: 'birthday',
        pricePdf: 2.5, priceImg: 1.5, tags: ['عيد ميلاد', 'حفلة'],
        bgColor: '#E0F2FE', textColor: '#1E3A8A', accentColor: '#60A5FA',
        previewBg: 'linear-gradient(135deg, #E0F2FE, #BFDBFE)',
        defaultTitle: 'دعوة عيد ميلاد', defaultName: 'سارة',
        defaultDate: '٢٠٢٤/١٠/١٥', defaultTime: '٥:٠٠ عصراً',
        defaultLocation: 'فندق الريتز كارلتون', defaultExtra: 'نتشرف بحضوركم',
        views: 456, purchases: 123, createdAt: '2024-02-15T10:00:00Z'
      },
      {
        id: 'tpl_bday_2', name: 'عيد ميلاد أطفال', category: 'birthday',
        pricePdf: 2, priceImg: 1.5, tags: ['أطفال', 'عيد ميلاد'],
        bgColor: '#FEF3C7', textColor: '#92400E', accentColor: '#F59E0B',
        previewBg: 'linear-gradient(135deg, #FEF3C7, #FDE68A)',
        defaultTitle: 'حفلة عيد ميلاد', defaultName: 'أحمد',
        defaultDate: '٢٠٢٤/١١/٠٥', defaultTime: '٤:٠٠ عصراً',
        defaultLocation: 'حديقة المرح', defaultExtra: '🎈 تعالوا نحتفل معنا! 🎈',
        views: 389, purchases: 98, createdAt: '2024-03-01T10:00:00Z'
      },
      {
        id: 'tpl_bday_3', name: 'عيد ميلاد ذهبي', category: 'birthday',
        pricePdf: 3, priceImg: 2, tags: ['ذهبي', 'فاخر', 'عيد ميلاد'],
        bgColor: '#1E3A8A', textColor: '#F5D98B', accentColor: '#D4AF37',
        previewBg: 'linear-gradient(135deg, #1E3A8A, #172554)',
        defaultTitle: 'دعوة عيد ميلاد', defaultName: 'خالد',
        defaultDate: '٢٠٢٤/١٢/٢٠', defaultTime: '٨:٠٠ مساءً',
        defaultLocation: 'قاعة الملكية', defaultExtra: 'حفل خاص ومميز',
        views: 278, purchases: 76, createdAt: '2024-03-10T10:00:00Z'
      },
      {
        id: 'tpl_bday_4', name: 'عيد ميلاد بالونات', category: 'birthday',
        pricePdf: 2, priceImg: 1.5, tags: ['بالونات', 'مرح', 'عيد ميلاد'],
        bgColor: '#ECFDF5', textColor: '#065F46', accentColor: '#34D399',
        previewBg: 'linear-gradient(135deg, #ECFDF5, #A7F3D0)',
        defaultTitle: 'عيد ميلاد سعيد', defaultName: 'ليلى',
        defaultDate: '٢٠٢٥/٠١/١٥', defaultTime: '٣:٣٠ عصراً',
        defaultLocation: 'منزل العائلة', defaultExtra: '🎂 كل عام وأنتِ بخير 🎂',
        views: 201, purchases: 55, createdAt: '2024-03-20T10:00:00Z'
      },

      // ── زواج (Wedding) ──
      {
        id: 'tpl_wed_1', name: 'دعوة زفاف - كلاسيك', category: 'wedding',
        pricePdf: 4, priceImg: 3, tags: ['زفاف', 'كلاسيك', 'فاخر'],
        bgColor: '#FFFBF0', textColor: '#5C3D0E', accentColor: '#D4AF37',
        previewBg: 'linear-gradient(135deg, #FFFBF0, #F5E6C8)',
        defaultTitle: 'دعوة زفاف', defaultName: 'أحمد و نورة',
        defaultDate: '٢٠٢٥/٠٣/١٥', defaultTime: '٨:٠٠ مساءً',
        defaultLocation: 'فندق شانغريلا، مسقط', defaultExtra: 'يتشرف آل الحارثي بدعوتكم',
        views: 567, purchases: 189, createdAt: '2024-04-01T10:00:00Z'
      },
      {
        id: 'tpl_wed_2', name: 'دعوة زفاف - ملكي', category: 'wedding',
        pricePdf: 5, priceImg: 3.5, tags: ['زفاف', 'ملكي', 'ذهبي'],
        bgColor: '#1E3A8A', textColor: '#F5D98B', accentColor: '#D4AF37',
        previewBg: 'linear-gradient(135deg, #1E3A8A, #172554)',
        defaultTitle: 'حفل زفاف', defaultName: 'عبدالله و مريم',
        defaultDate: '٢٠٢٥/٠٤/٢٠', defaultTime: '٩:٠٠ مساءً',
        defaultLocation: 'قصر البستان', defaultExtra: 'شرفونا بحضوركم الكريم',
        views: 890, purchases: 267, createdAt: '2024-04-15T10:00:00Z'
      },
      {
        id: 'tpl_wed_3', name: 'ملكة / عقد قران', category: 'wedding',
        pricePdf: 3.5, priceImg: 2.5, tags: ['ملكة', 'عقد قران'],
        bgColor: '#FFF1F2', textColor: '#9F1239', accentColor: '#FB7185',
        previewBg: 'linear-gradient(135deg, #FFF1F2, #FECDD3)',
        defaultTitle: 'دعوة ملكة', defaultName: 'سلطان و هاجر',
        defaultDate: '٢٠٢٥/٠٥/١٠', defaultTime: '٧:٣٠ مساءً',
        defaultLocation: 'قاعة الحياة', defaultExtra: 'اللهم بارك لهما وبارك عليهما',
        views: 423, purchases: 134, createdAt: '2024-05-01T10:00:00Z'
      },
      {
        id: 'tpl_wed_4', name: 'دعوة زفاف - ورد', category: 'wedding',
        pricePdf: 4, priceImg: 3, tags: ['زفاف', 'ورد', 'رومانسي'],
        bgColor: '#F0F9FF', textColor: '#0369A1', accentColor: '#38BDF8',
        previewBg: 'linear-gradient(135deg, #F0F9FF, #E0F2FE)',
        defaultTitle: 'ليلة العمر', defaultName: 'يوسف و دانة',
        defaultDate: '٢٠٢٥/٠٦/٠١', defaultTime: '٨:٣٠ مساءً',
        defaultLocation: 'منتجع أنانتارا', defaultExtra: 'يسرنا دعوتكم لمشاركتنا فرحتنا',
        views: 345, purchases: 98, createdAt: '2024-05-15T10:00:00Z'
      },

      // ── تخرج (Graduation) ──
      {
        id: 'tpl_grad_1', name: 'تخرج جامعي', category: 'graduation',
        pricePdf: 2.5, priceImg: 2, tags: ['تخرج', 'جامعة'],
        bgColor: '#EFF6FF', textColor: '#1E3A8A', accentColor: '#3B82F6',
        previewBg: 'linear-gradient(135deg, #EFF6FF, #BFDBFE)',
        defaultTitle: 'حفل تخرج', defaultName: 'نورة الهاشمي',
        defaultDate: '٢٠٢٥/٠٧/٠١', defaultTime: '٦:٠٠ مساءً',
        defaultLocation: 'جامعة السلطان قابوس', defaultExtra: 'بكالوريوس هندسة حاسب آلي 🎓',
        views: 534, purchases: 156, createdAt: '2024-06-01T10:00:00Z'
      },
      {
        id: 'tpl_grad_2', name: 'تخرج ذهبي', category: 'graduation',
        pricePdf: 3, priceImg: 2, tags: ['تخرج', 'ذهبي', 'فاخر'],
        bgColor: '#1E3A8A', textColor: '#F5D98B', accentColor: '#D4AF37',
        previewBg: 'linear-gradient(135deg, #1E3A8A, #172554)',
        defaultTitle: 'تهنئة تخرج', defaultName: 'خالد المنصوري',
        defaultDate: '٢٠٢٥/٠٧/١٥', defaultTime: '٥:٠٠ عصراً',
        defaultLocation: 'جامعة الإمارات', defaultExtra: 'ماجستير إدارة أعمال',
        views: 267, purchases: 78, createdAt: '2024-06-10T10:00:00Z'
      },
      {
        id: 'tpl_grad_3', name: 'تخرج من الثانوية', category: 'graduation',
        pricePdf: 2, priceImg: 1.5, tags: ['تخرج', 'ثانوية'],
        bgColor: '#F0FDFA', textColor: '#134E4A', accentColor: '#14B8A6',
        previewBg: 'linear-gradient(135deg, #F0FDFA, #99F6E4)',
        defaultTitle: 'تخرج من الثانوية', defaultName: 'عمر السيابي',
        defaultDate: '٢٠٢٥/٠٦/٢٠', defaultTime: '٤:٠٠ عصراً',
        defaultLocation: 'مدرسة السلطان', defaultExtra: 'بداية مشوار جديد 🌟',
        views: 178, purchases: 45, createdAt: '2024-06-15T10:00:00Z'
      },
      {
        id: 'tpl_grad_4', name: 'تخرج طب', category: 'graduation',
        pricePdf: 3, priceImg: 2, tags: ['تخرج', 'طب', 'دكتور'],
        bgColor: '#FEF2F2', textColor: '#7F1D1D', accentColor: '#EF4444',
        previewBg: 'linear-gradient(135deg, #FEF2F2, #FECACA)',
        defaultTitle: 'تخرج من كلية الطب', defaultName: 'د. سارة الرئيسي',
        defaultDate: '٢٠٢٥/٠٨/٠١', defaultTime: '٧:٠٠ مساءً',
        defaultLocation: 'كلية الطب والعلوم الصحية', defaultExtra: 'الحمد لله الذي بنعمته تتم الصالحات 🩺',
        views: 312, purchases: 89, createdAt: '2024-07-01T10:00:00Z'
      },

      // ── أخرى (Other) ──
      {
        id: 'tpl_other_1', name: 'دعوة عزيمة', category: 'other',
        pricePdf: 2, priceImg: 1.5, tags: ['عزيمة', 'غداء', 'عشاء'],
        bgColor: '#FFF7ED', textColor: '#7C2D12', accentColor: '#F97316',
        previewBg: 'linear-gradient(135deg, #FFF7ED, #FED7AA)',
        defaultTitle: 'دعوة عزيمة', defaultName: 'عائلة البلوشي',
        defaultDate: '٢٠٢٥/٠٩/١٠', defaultTime: '١:٠٠ ظهراً',
        defaultLocation: 'المنزل', defaultExtra: 'نتشرف بحضوركم على مائدة الغداء',
        views: 234, purchases: 56, createdAt: '2024-07-10T10:00:00Z'
      },
      {
        id: 'tpl_other_2', name: 'دعوة افتتاح', category: 'other',
        pricePdf: 3, priceImg: 2, tags: ['افتتاح', 'مشروع', 'تجاري'],
        bgColor: '#EFF6FF', textColor: '#1E40AF', accentColor: '#3B82F6',
        previewBg: 'linear-gradient(135deg, #EFF6FF, #DBEAFE)',
        defaultTitle: 'دعوة حفل افتتاح', defaultName: 'مؤسسة النجاح',
        defaultDate: '٢٠٢٥/١٠/٠١', defaultTime: '١٠:٠٠ صباحاً',
        defaultLocation: 'الموالح، مسقط', defaultExtra: 'يسرنا دعوتكم لحضور حفل الافتتاح الكبير',
        views: 189, purchases: 34, createdAt: '2024-07-15T10:00:00Z'
      },
      {
        id: 'tpl_other_3', name: 'دعوة حفل عقيقة', category: 'other',
        pricePdf: 2.5, priceImg: 1.5, tags: ['عقيقة', 'مولود'],
        bgColor: '#ECFDF5', textColor: '#064E3B', accentColor: '#10B981',
        previewBg: 'linear-gradient(135deg, #ECFDF5, #A7F3D0)',
        defaultTitle: 'دعوة عقيقة', defaultName: 'المولود عبدالرحمن',
        defaultDate: '٢٠٢٥/١١/١٥', defaultTime: '١٢:٣٠ ظهراً',
        defaultLocation: 'صلالة، عمان', defaultExtra: 'بارك الله في المولود',
        views: 145, purchases: 38, createdAt: '2024-08-01T10:00:00Z'
      },
      {
        id: 'tpl_other_4', name: 'دعوة ختان', category: 'other',
        pricePdf: 2, priceImg: 1.5, tags: ['ختان', 'حفلة'],
        bgColor: '#F0F9FF', textColor: '#0C4A6E', accentColor: '#0EA5E9',
        previewBg: 'linear-gradient(135deg, #F0F9FF, #BAE6FD)',
        defaultTitle: 'دعوة ختان', defaultName: 'الطفل سالم',
        defaultDate: '٢٠٢٥/١٢/٠١', defaultTime: '٦:٠٠ مساءً',
        defaultLocation: 'نزوى، عمان', defaultExtra: 'يسرنا دعوتكم لحضور حفل ختان ابننا',
        views: 123, purchases: 29, createdAt: '2024-08-10T10:00:00Z'
      }
    ];

    saveTemplates(templates);

    // Seed some sample orders
    const sampleOrders = [
      {
        id: 'ord_sample_1', templateId: 'tpl_wed_2', templateName: 'دعوة زفاف - ملكي',
        customerName: 'محمد الحارثي', customerEmail: 'mohammed@email.com',
        format: 'pdf', price: 5, currency: 'OMR', status: 'paid',
        createdAt: '2024-09-15T14:30:00Z', paypalOrderId: 'PAY-SAMPLE-001'
      },
      {
        id: 'ord_sample_2', templateId: 'tpl_birth_2', templateName: 'بشارة مولودة - وردي',
        customerName: 'فاطمة الزدجالي', customerEmail: 'fatma@email.com',
        format: 'img', price: 2, currency: 'OMR', status: 'paid',
        createdAt: '2024-09-20T10:00:00Z', paypalOrderId: 'PAY-SAMPLE-002'
      },
      {
        id: 'ord_sample_3', templateId: 'tpl_grad_1', templateName: 'تخرج جامعي',
        customerName: 'أحمد المعمري', customerEmail: 'ahmed@email.com',
        format: 'pdf', price: 2.5, currency: 'OMR', status: 'paid',
        createdAt: '2024-10-01T16:45:00Z', paypalOrderId: 'PAY-SAMPLE-003'
      },
      {
        id: 'ord_sample_4', templateId: 'tpl_bday_1', templateName: 'عيد ميلاد - أنيق',
        customerName: 'سارة الرئيسي', customerEmail: 'sara@email.com',
        format: 'img', price: 1.5, currency: 'OMR', status: 'paid',
        createdAt: '2024-10-05T09:15:00Z', paypalOrderId: 'PAY-SAMPLE-004'
      },
      {
        id: 'ord_sample_5', templateId: 'tpl_wed_1', templateName: 'دعوة زفاف - كلاسيك',
        customerName: 'عبدالله البلوشي', customerEmail: 'abdullah@email.com',
        format: 'pdf', price: 4, currency: 'OMR', status: 'paid',
        createdAt: '2024-10-10T20:30:00Z', paypalOrderId: 'PAY-SAMPLE-005'
      }
    ];

    set(KEYS.orders, sampleOrders);
    set(KEYS.seeded, true);
  }

  // Run seed on load
  seed();

  return {
    getTemplates, saveTemplates, getTemplate, addTemplate,
    updateTemplate, deleteTemplate, duplicateTemplate, incrementViews,
    getOrders, addOrder, getOrdersByTemplate, isTemplatePurchased,
    getSettings, saveSettings,
    getWatermark, saveWatermark,
    getSession, setSession, clearSession, isLoggedIn,
    getSelectedCurrency, setSelectedCurrency,
    seed
  };
})();
