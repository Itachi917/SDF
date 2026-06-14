// ======================================================
// صَدف — Toast Notification System
// ======================================================

const Toast = (() => {
  let container = null;

  function init() {
    if (container) return;
    container = document.createElement('div');
    container.className = 'toast-container';
    container.setAttribute('aria-live', 'polite');
    document.body.appendChild(container);
  }

  function show(message, type = 'info', duration = 4000) {
    init();

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const icons = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ'
    };

    toast.innerHTML = `
      <div class="toast-icon">${icons[type] || icons.info}</div>
      <div class="toast-message">${message}</div>
      <button class="toast-close" aria-label="إغلاق">✕</button>
    `;

    // Style the toast
    Object.assign(toast.style, {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '14px 20px',
      borderRadius: '12px',
      background: getToastBg(type),
      color: '#fff',
      fontSize: '0.9rem',
      fontFamily: 'Tajawal, sans-serif',
      boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
      backdropFilter: 'blur(10px)',
      border: `1px solid ${getToastBorder(type)}`,
      transform: 'translateX(-100%) scale(0.8)',
      opacity: '0',
      transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
      maxWidth: '420px',
      direction: 'rtl'
    });

    const icon = toast.querySelector('.toast-icon');
    Object.assign(icon.style, {
      width: '28px',
      height: '28px',
      borderRadius: '50%',
      background: 'rgba(255,255,255,0.2)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '14px',
      flexShrink: '0'
    });

    const msg = toast.querySelector('.toast-message');
    Object.assign(msg.style, {
      flex: '1',
      lineHeight: '1.4'
    });

    const close = toast.querySelector('.toast-close');
    Object.assign(close.style, {
      background: 'none',
      border: 'none',
      color: 'rgba(255,255,255,0.6)',
      cursor: 'pointer',
      fontSize: '16px',
      padding: '4px',
      lineHeight: '1',
      transition: 'color 0.2s'
    });

    container.appendChild(toast);

    // Animate in
    requestAnimationFrame(() => {
      toast.style.transform = 'translateX(0) scale(1)';
      toast.style.opacity = '1';
    });

    // Close handler
    const dismiss = () => {
      toast.style.transform = 'translateX(-100%) scale(0.8)';
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 400);
    };

    close.addEventListener('click', dismiss);
    close.addEventListener('mouseenter', () => close.style.color = '#fff');
    close.addEventListener('mouseleave', () => close.style.color = 'rgba(255,255,255,0.6)');

    // Auto dismiss
    if (duration > 0) {
      setTimeout(dismiss, duration);
    }

    return toast;
  }

  function getToastBg(type) {
    const bgs = {
      success: 'linear-gradient(135deg, rgba(16, 185, 129, 0.95), rgba(5, 150, 105, 0.95))',
      error: 'linear-gradient(135deg, rgba(239, 68, 68, 0.95), rgba(220, 38, 38, 0.95))',
      warning: 'linear-gradient(135deg, rgba(245, 158, 11, 0.95), rgba(217, 119, 6, 0.95))',
      info: 'linear-gradient(135deg, rgba(107, 33, 168, 0.95), rgba(147, 51, 234, 0.95))'
    };
    return bgs[type] || bgs.info;
  }

  function getToastBorder(type) {
    const borders = {
      success: 'rgba(16, 185, 129, 0.3)',
      error: 'rgba(239, 68, 68, 0.3)',
      warning: 'rgba(245, 158, 11, 0.3)',
      info: 'rgba(147, 51, 234, 0.3)'
    };
    return borders[type] || borders.info;
  }

  return {
    success: (msg, dur) => show(msg, 'success', dur),
    error: (msg, dur) => show(msg, 'error', dur),
    warning: (msg, dur) => show(msg, 'warning', dur),
    info: (msg, dur) => show(msg, 'info', dur)
  };
})();
