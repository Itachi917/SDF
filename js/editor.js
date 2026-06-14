// ======================================================
// صَدف — Template Editor
// ======================================================

const EditorPage = (() => {
  let template = null;
  let canvas = null;
  let ctx = null;
  let textElements = [];
  let selectedElement = null;
  let isDragging = false;
  let dragOffset = { x: 0, y: 0 };
  let bgImage = null;
  let currentImageUrl = '';
  const CANVAS_W = 600;
  const CANVAS_H = 800;

  function init() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (!id) { window.location.href = 'gallery.html'; return; }

    template = Store.getTemplate(id);
    if (!template) { window.location.href = 'gallery.html'; return; }

    Store.incrementViews(id);
    setupCanvas();
    setupTextFields();
    setupFontSelector();
    setupTypographyControls();
    setupColorPicker();
    setupLayers();
    setupPurchaseBar();
    setupSections();
    listenCurrency();
    render();
  }

  function setupCanvas() {
    canvas = document.getElementById('editorCanvas');
    if (!canvas) return;
    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;
    ctx = canvas.getContext('2d');

    // Default text elements from template
    textElements = [
      {
        id: 'title', label: 'العنوان', text: template.defaultTitle || 'عنوان الدعوة',
        x: CANVAS_W / 2, y: 160, font: 'Reem Kufi', size: 36, weight: '700',
        color: template.textColor || '#1A1A2E', align: 'center',
        letterSpacing: 0, lineHeight: 1.4, rotation: 0, visible: true, zIndex: 5
      },
      {
        id: 'names', label: 'الأسماء', text: template.defaultName || 'الاسم',
        x: CANVAS_W / 2, y: 260, font: 'Cairo', size: 28, weight: '600',
        color: template.textColor || '#1A1A2E', align: 'center',
        letterSpacing: 1, lineHeight: 1.4, rotation: 0, visible: true, zIndex: 4
      },
      {
        id: 'date', label: 'التاريخ', text: template.defaultDate || 'التاريخ',
        x: CANVAS_W / 2, y: 380, font: 'Tajawal', size: 20, weight: '500',
        color: template.textColor || '#4B5563', align: 'center',
        letterSpacing: 0, lineHeight: 1.4, rotation: 0, visible: true, zIndex: 3
      },
      {
        id: 'time', label: 'الوقت', text: template.defaultTime || 'الوقت',
        x: CANVAS_W / 2, y: 430, font: 'Tajawal', size: 18, weight: '400',
        color: template.textColor || '#6B7280', align: 'center',
        letterSpacing: 0, lineHeight: 1.4, rotation: 0, visible: true, zIndex: 2
      },
      {
        id: 'location', label: 'المكان', text: template.defaultLocation || 'المكان',
        x: CANVAS_W / 2, y: 480, font: 'Tajawal', size: 18, weight: '400',
        color: template.textColor || '#6B7280', align: 'center',
        letterSpacing: 0, lineHeight: 1.4, rotation: 0, visible: true, zIndex: 1
      },
      {
        id: 'extra', label: 'نص إضافي', text: template.defaultExtra || '',
        x: CANVAS_W / 2, y: 580, font: 'Cairo', size: 16, weight: '400',
        color: template.textColor || '#9CA3AF', align: 'center',
        letterSpacing: 0, lineHeight: 1.6, rotation: 0, visible: true, zIndex: 0
      }
    ];

    // Canvas mouse events for drag
    canvas.addEventListener('mousedown', onCanvasMouseDown);
    canvas.addEventListener('mousemove', onCanvasMouseMove);
    canvas.addEventListener('mouseup', onCanvasMouseUp);
    canvas.addEventListener('mouseleave', onCanvasMouseUp);

    // Touch events
    canvas.addEventListener('touchstart', onTouchStart, { passive: false });
    canvas.addEventListener('touchmove', onTouchMove, { passive: false });
    canvas.addEventListener('touchend', onCanvasMouseUp);
  }

  function onCanvasMouseDown(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    handlePointerDown(x, y);
  }

  function onTouchStart(e) {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const x = (touch.clientX - rect.left) * scaleX;
    const y = (touch.clientY - rect.top) * scaleY;
    handlePointerDown(x, y);
  }

  function handlePointerDown(x, y) {
    // Find clicked element (reverse order for z-index)
    const sorted = [...textElements].filter(el => el.visible).sort((a, b) => b.zIndex - a.zIndex);
    selectedElement = null;

    for (const el of sorted) {
      ctx.save();
      ctx.font = `${el.weight} ${el.size}px "${el.font}", sans-serif`;
      const metrics = ctx.measureText(el.text);
      const w = metrics.width + 20;
      const h = el.size * 1.5;
      ctx.restore();

      let elX = el.x;
      if (el.align === 'center') elX -= w / 2;
      else if (el.align === 'left') elX -= w;

      if (x >= elX && x <= elX + w && y >= el.y - h / 2 && y <= el.y + h / 2) {
        const isEditable = !template.editableFields || template.editableFields.includes(el.id);
        if (!isEditable) continue;

        selectedElement = el;
        isDragging = true;
        dragOffset.x = x - el.x;
        dragOffset.y = y - el.y;
        canvas.style.cursor = 'grabbing';

        // Highlight in layer panel
        document.querySelectorAll('.layer-item').forEach(li => li.classList.remove('active'));
        const layerItem = document.querySelector(`.layer-item[data-id="${el.id}"]`);
        if (layerItem) layerItem.classList.add('active');

        updateControlsForElement(el);
        render();
        return;
      }
    }

    // Clicked empty space — deselect
    selectedElement = null;
    isDragging = false;
    render();
  }

  function onCanvasMouseMove(e) {
    if (!isDragging || !selectedElement) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    handlePointerMove(x, y);
  }

  function onTouchMove(e) {
    if (!isDragging || !selectedElement) return;
    e.preventDefault();
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const x = (touch.clientX - rect.left) * scaleX;
    const y = (touch.clientY - rect.top) * scaleY;
    handlePointerMove(x, y);
  }

  function handlePointerMove(x, y) {
    selectedElement.x = Math.max(20, Math.min(CANVAS_W - 20, x - dragOffset.x));
    selectedElement.y = Math.max(20, Math.min(CANVAS_H - 20, y - dragOffset.y));
    render();
  }

  function onCanvasMouseUp() {
    isDragging = false;
    canvas.style.cursor = 'default';
  }

  function render() {
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // Background
    drawBackground();

    // Draw decorative elements
    drawDecorations();

    // Sort by zIndex and draw text
    const sorted = [...textElements].filter(el => el.visible).sort((a, b) => a.zIndex - b.zIndex);
    sorted.forEach(el => drawTextElement(el));

    // Draw selection indicator
    if (selectedElement && selectedElement.visible) {
      drawSelection(selectedElement);
    }

    // Draw watermark
    drawWatermark();
  }

  function drawBackground() {
    if (template.imageUrl) {
      if (currentImageUrl !== template.imageUrl) {
        bgImage = new Image();
        bgImage.src = template.imageUrl;
        currentImageUrl = template.imageUrl;
        bgImage.onload = () => {
          render();
        };
      }
      if (bgImage && bgImage.complete && bgImage.naturalWidth > 0) {
        ctx.drawImage(bgImage, 0, 0, CANVAS_W, CANVAS_H);
        return;
      }
    }

    if (template.bgColor) {
      ctx.fillStyle = template.bgColor;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    } else {
      const grad = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
      grad.addColorStop(0, '#F4F8FF');
      grad.addColorStop(1, '#E0F2FE');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    // Inner border
    ctx.strokeStyle = template.accentColor || '#D4AF37';
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.3;
    const m = 24;
    const r = 12;
    ctx.beginPath();
    ctx.roundRect(m, m, CANVAS_W - m * 2, CANVAS_H - m * 2, r);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function drawDecorations() {
    if (template.imageUrl) return; // Skip default geometric lines if template has background image
    const accent = template.accentColor || '#D4AF37';

    // Top decorative line
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.4;
    const lineY = 100;
    const lineW = 80;
    ctx.beginPath();
    ctx.moveTo(CANVAS_W / 2 - lineW, lineY);
    ctx.lineTo(CANVAS_W / 2 + lineW, lineY);
    ctx.stroke();

    // Diamond
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(CANVAS_W / 2, lineY - 5);
    ctx.lineTo(CANVAS_W / 2 + 5, lineY);
    ctx.lineTo(CANVAS_W / 2, lineY + 5);
    ctx.lineTo(CANVAS_W / 2 - 5, lineY);
    ctx.closePath();
    ctx.fill();

    // Separator line between sections
    const sepY = 340;
    ctx.beginPath();
    ctx.moveTo(CANVAS_W / 2 - 40, sepY);
    ctx.lineTo(CANVAS_W / 2 + 40, sepY);
    ctx.stroke();

    ctx.globalAlpha = 1;
  }

  function drawTextElement(el) {
    ctx.save();
    ctx.translate(el.x, el.y);
    if (el.rotation) ctx.rotate(el.rotation * Math.PI / 180);

    ctx.font = `${el.weight} ${el.size}px "${el.font}", sans-serif`;
    ctx.fillStyle = el.color;
    ctx.textAlign = el.align || 'center';
    ctx.textBaseline = 'middle';

    if (el.letterSpacing > 0) {
      // Manual letter spacing
      const chars = el.text.split('');
      let offsetX = 0;
      if (el.align === 'center') {
        const totalW = chars.reduce((sum, c) => sum + ctx.measureText(c).width + el.letterSpacing, 0);
        offsetX = -totalW / 2;
      }
      chars.forEach(char => {
        ctx.fillText(char, offsetX, 0);
        offsetX += ctx.measureText(char).width + el.letterSpacing;
      });
    } else {
      ctx.fillText(el.text, 0, 0);
    }

    ctx.restore();
  }

  function drawSelection(el) {
    ctx.save();
    ctx.translate(el.x, el.y);
    ctx.font = `${el.weight} ${el.size}px "${el.font}", sans-serif`;
    const metrics = ctx.measureText(el.text);
    const w = metrics.width + 20;
    const h = el.size * 1.5;

    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.setLineDash([]);

    // Corner handles
    const corners = [[-w / 2, -h / 2], [w / 2, -h / 2], [-w / 2, h / 2], [w / 2, h / 2]];
    corners.forEach(([cx, cy]) => {
      ctx.fillStyle = '#3B82F6';
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    // Rotate handle
    ctx.fillStyle = '#D4AF37';
    ctx.beginPath();
    ctx.arc(0, -h / 2 - 18, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Line from top to rotate handle
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -h / 2);
    ctx.lineTo(0, -h / 2 - 14);
    ctx.stroke();

    ctx.restore();
  }

  function drawWatermark() {
    const wm = Store.getWatermark();
    if (!wm.enabled) return;

    ctx.save();
    ctx.globalAlpha = wm.opacity || 0.12;
    ctx.font = `700 ${wm.size || 40}px "${wm.font || 'Amiri'}", sans-serif`;
    ctx.fillStyle = wm.color || '#1E40AF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const cx = (wm.x / 100) * CANVAS_W;
    const cy = (wm.y / 100) * CANVAS_H;
    ctx.translate(cx, cy);
    ctx.rotate((wm.rotation || -30) * Math.PI / 180);
    ctx.fillText(wm.text || 'صَدف', 0, 0);
    ctx.restore();
  }

  function setupTextFields() {
    const fields = ['title', 'names', 'date', 'time', 'location', 'extra'];
    fields.forEach(fieldId => {
      const input = document.getElementById(`field-${fieldId}`);
      if (!input) return;

      const isEditable = !template.editableFields || template.editableFields.includes(fieldId);
      const container = input.closest('.editor-field');
      if (container) {
        container.style.display = isEditable ? 'block' : 'none';
      }

      const el = textElements.find(e => e.id === fieldId);
      if (el) input.value = el.text;

      input.addEventListener('input', (e) => {
        const el = textElements.find(e2 => e2.id === fieldId);
        if (el) {
          el.text = e.target.value;
          render();
        }
      });
    });
  }

  function setupFontSelector() {
    const container = document.getElementById('fontSelector');
    if (!container) return;

    CONFIG.fonts.forEach(font => {
      const btn = document.createElement('button');
      btn.className = 'font-option';
      btn.textContent = font.name;
      btn.style.fontFamily = `"${font.family}", sans-serif`;
      btn.dataset.font = font.family;

      btn.addEventListener('click', () => {
        container.querySelectorAll('.font-option').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (selectedElement) {
          selectedElement.font = font.family;
          render();
        }
      });

      container.appendChild(btn);
    });
  }

  function setupTypographyControls() {
    // Font size
    const sizeSlider = document.getElementById('fontSize');
    const sizeValue = document.getElementById('fontSizeValue');
    if (sizeSlider) {
      sizeSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        sizeValue.textContent = val + 'px';
        if (selectedElement) {
          selectedElement.size = val;
          render();
        }
      });
    }

    // Font weight
    const weightSelect = document.getElementById('fontWeight');
    if (weightSelect) {
      weightSelect.addEventListener('change', (e) => {
        if (selectedElement) {
          selectedElement.weight = e.target.value;
          render();
        }
      });
    }

    // Letter spacing
    const spacingSlider = document.getElementById('letterSpacing');
    const spacingValue = document.getElementById('letterSpacingValue');
    if (spacingSlider) {
      spacingSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        spacingValue.textContent = val + 'px';
        if (selectedElement) {
          selectedElement.letterSpacing = val;
          render();
        }
      });
    }

    // Line height
    const lhSlider = document.getElementById('lineHeight');
    const lhValue = document.getElementById('lineHeightValue');
    if (lhSlider) {
      lhSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        lhValue.textContent = val;
        if (selectedElement) {
          selectedElement.lineHeight = val;
          render();
        }
      });
    }

    // Rotation
    const rotSlider = document.getElementById('textRotation');
    const rotValue = document.getElementById('rotationValue');
    if (rotSlider) {
      rotSlider.addEventListener('input', (e) => {
        const val = parseInt(e.target.value);
        rotValue.textContent = val + '°';
        if (selectedElement) {
          selectedElement.rotation = val;
          render();
        }
      });
    }
  }

  function setupColorPicker() {
    const picker = document.getElementById('textColor');
    if (!picker) return;

    picker.addEventListener('input', (e) => {
      if (selectedElement) {
        selectedElement.color = e.target.value;
        render();
      }
    });

    // Color presets
    const presets = document.querySelectorAll('.color-preset');
    presets.forEach(preset => {
      preset.addEventListener('click', () => {
        const color = preset.dataset.color;
        picker.value = color;
        if (selectedElement) {
          selectedElement.color = color;
          render();
        }
        presets.forEach(p => p.classList.remove('active'));
        preset.classList.add('active');
      });
    });
  }

  function setupLayers() {
    renderLayers();
  }

  function renderLayers() {
    const panel = document.getElementById('layersPanel');
    if (!panel) return;

    panel.innerHTML = '';
    const sorted = [...textElements].sort((a, b) => b.zIndex - a.zIndex);
    sorted.forEach(el => {
      const isEditable = !template.editableFields || template.editableFields.includes(el.id);
      const item = document.createElement('div');
      item.className = `layer-item ${selectedElement?.id === el.id ? 'active' : ''} ${!isEditable ? 'locked' : ''}`;
      item.dataset.id = el.id;

      if (isEditable) {
        item.innerHTML = `
          <span class="layer-visibility ${el.visible ? 'visible' : ''}">${el.visible ? '👁️' : '👁️‍🗨️'}</span>
          <span class="layer-name">${el.label}</span>
          <div class="layer-actions">
            <button class="action-btn" title="رفع" onclick="EditorPage.moveLayer('${el.id}', 'up')">↑</button>
            <button class="action-btn" title="خفض" onclick="EditorPage.moveLayer('${el.id}', 'down')">↓</button>
          </div>
        `;

        item.querySelector('.layer-visibility').addEventListener('click', (e) => {
          e.stopPropagation();
          el.visible = !el.visible;
          renderLayers();
          render();
        });

        item.addEventListener('click', () => {
          selectedElement = el;
          updateControlsForElement(el);
          renderLayers();
          render();
        });
      } else {
        item.innerHTML = `
          <span class="layer-visibility locked" style="opacity:0.5;">🔒</span>
          <span class="layer-name" style="color:var(--clr-text-secondary);opacity:0.6;">${el.label} (مقفل)</span>
          <div></div>
        `;
      }

      panel.appendChild(item);
    });
  }

  function moveLayer(id, direction) {
    const el = textElements.find(e => e.id === id);
    if (!el) return;

    if (direction === 'up') {
      el.zIndex = Math.min(el.zIndex + 1, 10);
    } else {
      el.zIndex = Math.max(el.zIndex - 1, 0);
    }
    renderLayers();
    render();
  }

  function updateControlsForElement(el) {
    const sizeSlider = document.getElementById('fontSize');
    const sizeValue = document.getElementById('fontSizeValue');
    const weightSelect = document.getElementById('fontWeight');
    const colorPicker = document.getElementById('textColor');
    const spacingSlider = document.getElementById('letterSpacing');
    const spacingValue = document.getElementById('letterSpacingValue');
    const rotSlider = document.getElementById('textRotation');
    const rotValue = document.getElementById('rotationValue');

    if (sizeSlider) { sizeSlider.value = el.size; sizeValue.textContent = el.size + 'px'; }
    if (weightSelect) { weightSelect.value = el.weight; }
    if (colorPicker) { colorPicker.value = el.color; }
    if (spacingSlider) { spacingSlider.value = el.letterSpacing; spacingValue.textContent = el.letterSpacing + 'px'; }
    if (rotSlider) { rotSlider.value = el.rotation; rotValue.textContent = el.rotation + '°'; }

    // Highlight active font
    const fontBtns = document.querySelectorAll('.font-option');
    fontBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.font === el.font);
    });
  }

  function setupPurchaseBar() {
    const settings = Store.getSettings();
    const pricePdf = template.pricePdf || settings.pricePdf;
    const priceImg = template.priceImg || settings.priceImg;

    const pdfPrice = document.getElementById('pricePdf');
    const imgPrice = document.getElementById('priceImg');
    if (pdfPrice) pdfPrice.textContent = Currency.formatFromBase(pricePdf);
    if (imgPrice) imgPrice.textContent = Currency.formatFromBase(priceImg);

    // Download buttons
    const btnPdf = document.getElementById('btnDownloadPdf');
    const btnImg = document.getElementById('btnDownloadImg');

    if (btnPdf) {
      const purchased = Store.isTemplatePurchased(template.id, 'pdf');
      if (purchased) {
        btnPdf.textContent = '📥 تحميل PDF';
        btnPdf.onclick = () => downloadPdf();
      } else {
        btnPdf.textContent = `🛒 شراء PDF — ${Currency.formatFromBase(pricePdf)}`;
        btnPdf.onclick = () => handlePurchase('pdf', pricePdf);
      }
    }

    if (btnImg) {
      const purchased = Store.isTemplatePurchased(template.id, 'img');
      if (purchased) {
        btnImg.textContent = '📥 تحميل صورة';
        btnImg.onclick = () => downloadImage();
      } else {
        btnImg.textContent = `🛒 شراء صورة — ${Currency.formatFromBase(priceImg)}`;
        btnImg.onclick = () => handlePurchase('img', priceImg);
      }
    }
  }

  function handlePurchase(format, price) {
    // For demo: simulate PayPal payment
    const confirmed = confirm(`سيتم الدفع ${Currency.formatFromBase(price)} عبر PayPal.\n\nهذا وضع تجريبي — اضغط "موافق" لمحاكاة الدفع.`);
    if (!confirmed) return;

    // Create order
    Store.addOrder({
      templateId: template.id,
      templateName: template.name,
      customerName: 'عميل',
      customerEmail: 'customer@email.com',
      format: format,
      price: price,
      currency: CONFIG.baseCurrency,
      status: 'paid',
      paypalOrderId: 'DEMO-' + Date.now()
    });

    Toast.success(format === 'pdf' ? 'تم شراء نسخة PDF بنجاح!' : 'تم شراء الصورة بنجاح!');
    setupPurchaseBar(); // Refresh buttons
  }

  function downloadPdf() {
    // Render to canvas without selection
    const prevSelected = selectedElement;
    selectedElement = null;
    render();

    // Use jsPDF from CDN
    if (typeof jspdf === 'undefined') {
      Toast.info('جاري تحميل مكتبة PDF...');
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.2/jspdf.umd.min.js';
      script.onload = () => generatePdf();
      document.head.appendChild(script);
    } else {
      generatePdf();
    }

    selectedElement = prevSelected;
  }

  function generatePdf() {
    try {
      const { jsPDF } = jspdf;
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: [CANVAS_W, CANVAS_H] });
      const imgData = canvas.toDataURL('image/png', 1.0);
      pdf.addImage(imgData, 'PNG', 0, 0, CANVAS_W, CANVAS_H);
      pdf.save(`${template.name || 'invitation'}.pdf`);
      Toast.success('تم تحميل ملف PDF بنجاح! 📄');
    } catch (e) {
      Toast.error('حدث خطأ أثناء إنشاء PDF');
      console.error(e);
    }
  }

  function downloadImage() {
    const prevSelected = selectedElement;
    selectedElement = null;
    render();

    try {
      const link = document.createElement('a');
      link.download = `${template.name || 'invitation'}.png`;
      link.href = canvas.toDataURL('image/png', 1.0);
      link.click();
      Toast.success('تم تحميل الصورة بنجاح! 🖼️');
    } catch (e) {
      Toast.error('حدث خطأ أثناء تحميل الصورة');
    }

    selectedElement = prevSelected;
    render();
  }

  function setupSections() {
    document.querySelectorAll('.editor-section-title').forEach(title => {
      title.addEventListener('click', () => {
        title.closest('.editor-section').classList.toggle('collapsed');
      });
    });
  }

  function listenCurrency() {
    document.addEventListener('currencyChanged', () => {
      setupPurchaseBar();
    });
  }

  return { init, moveLayer, render };
})();

document.addEventListener('DOMContentLoaded', EditorPage.init);
