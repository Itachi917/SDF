// ======================================================
// صَدف — Navigation Bar Controller
// ======================================================

const Navbar = (() => {
  function init() {
    setupScroll();
    setupHamburger();
    setupActiveLink();
    setupCurrencySelector();
  }

  function setupScroll() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    const onScroll = () => {
      if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function setupHamburger() {
    const btn = document.querySelector('.navbar-hamburger');
    const links = document.querySelector('.navbar-links');
    const overlay = document.querySelector('.nav-overlay');

    if (!btn || !links) return;

    const toggle = () => {
      btn.classList.toggle('active');
      links.classList.toggle('open');
      if (overlay) overlay.classList.toggle('active');
      document.body.style.overflow = links.classList.contains('open') ? 'hidden' : '';
    };

    btn.addEventListener('click', toggle);
    if (overlay) overlay.addEventListener('click', toggle);

    // Close on link click
    links.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        if (links.classList.contains('open')) toggle();
      });
    });
  }

  function setupActiveLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const links = document.querySelectorAll('.navbar-links a');

    links.forEach(link => {
      const href = link.getAttribute('href');
      if (href === currentPage || (currentPage === '' && href === 'index.html')) {
        link.classList.add('active');
      }
    });
  }

  function setupCurrencySelector() {
    const select = document.getElementById('currencySelect');
    if (!select) return;

    select.value = Currency.getSelected();

    select.addEventListener('change', (e) => {
      Currency.setSelected(e.target.value);
      Toast.info(`تم تغيير العملة إلى ${Currency.getName()}`);
    });

    // Listen for external currency changes
    document.addEventListener('currencyChanged', (e) => {
      select.value = e.detail.currency;
    });
  }

  return { init };
})();

// Auto-init
document.addEventListener('DOMContentLoaded', Navbar.init);
