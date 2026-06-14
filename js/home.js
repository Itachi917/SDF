// ======================================================
// صَدف — Home Page Logic
// ======================================================

const HomePage = (() => {
  function init() {
    animateCounters();
    setupScrollReveal();
    generateParticles();
    renderCategories();
    renderTestimonials();
  }

  // ─── Animated Counters ───
  function animateCounters() {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.count);
          animateNumber(el, 0, target, 2000);
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(c => observer.observe(c));
  }

  function animateNumber(el, start, end, duration) {
    const startTime = performance.now();
    const suffix = el.dataset.suffix || '+';

    function update(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(start + (end - start) * eased);
      el.textContent = current.toLocaleString('ar-EG') + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  }

  // ─── Scroll Reveal ───
  function setupScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    if (!reveals.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });

    reveals.forEach(el => observer.observe(el));
  }

  // ─── Hero Particles ───
  function generateParticles() {
    const container = document.querySelector('.hero-particles');
    if (!container) return;
    container.innerHTML = '';

    const items = ['🐚', '🦪', '⚪', '✨', '💎'];
    for (let i = 0; i < 30; i++) {
      const particle = document.createElement('div');
      particle.className = 'hero-particle-emoji';
      particle.textContent = items[Math.floor(Math.random() * items.length)];
      particle.style.right = Math.random() * 100 + '%';
      particle.style.top = Math.random() * 100 + '%';
      particle.style.fontSize = (12 + Math.random() * 24) + 'px';
      particle.style.position = 'absolute';
      particle.style.userSelect = 'none';
      particle.style.pointerEvents = 'none';
      particle.style.opacity = (0.15 + Math.random() * 0.25).toString();
      
      // Animations
      const duration = (15 + Math.random() * 20) + 's';
      const delay = (Math.random() * -20) + 's'; // negative delay so they start at different points immediately
      particle.style.animation = `floatAndSpin ${duration} ease-in-out infinite`;
      particle.style.animationDelay = delay;

      container.appendChild(particle);
    }
  }

  // ─── Categories ───
  function renderCategories() {
    const grid = document.querySelector('.categories-grid');
    if (!grid) return;

    const templates = Store.getTemplates();
    const catColors = {
      birth: ['#93C5FD', '#3B82F6'],      // Sky blue
      birthday: ['#60A5FA', '#1D4ED8'],   // Medium blue
      wedding: ['#3B82F6', '#1E3A8A'],    // Royal blue
      graduation: ['#2563EB', '#172554'], // Navy blue
      other: ['#0EA5E9', '#0369A1']       // Cyan blue
    };

    CONFIG.categories.forEach(cat => {
      const count = templates.filter(t => t.category === cat.id).length;
      const [c1, c2] = catColors[cat.id] || ['#1E40AF', '#1E3A8A'];

      const card = document.createElement('a');
      card.href = `gallery.html?category=${cat.id}`;
      card.className = 'category-card reveal';
      card.innerHTML = `
        <div style="width:100%;height:100%;background:linear-gradient(135deg, ${c1}, ${c2});display:flex;align-items:center;justify-content:center;">
          <span style="font-size:4rem;opacity:0.3">${cat.icon}</span>
        </div>
        <div class="category-overlay">
          <h3>${cat.name}</h3>
          <div class="category-count">${cat.icon} ${count} قالب</div>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  // ─── Testimonials ───
  function renderTestimonials() {
    const slider = document.querySelector('.testimonials-slider');
    if (!slider) return;

    const reviews = [
      {
        name: 'أم محمد', title: 'عُمان',
        text: 'تجربة رائعة! صممت بشارة مولودي بدقائق والنتيجة كانت مبهرة. شكراً صَدف!',
        initials: 'أم'
      },
      {
        name: 'عبدالله الحارثي', title: 'الإمارات',
        text: 'استخدمت المنصة لتصميم دعوة زفافي وكانت النتيجة احترافية جداً. أنصح بها بشدة!',
        initials: 'عه'
      },
      {
        name: 'فاطمة الزدجالي', title: 'السعودية',
        text: 'سهولة في الاستخدام وتصاميم فخمة. أفضل منصة عربية للدعوات الرقمية بلا منازع.',
        initials: 'فز'
      },
      {
        name: 'خالد المعمري', title: 'الكويت',
        text: 'جودة عالية وأسعار معقولة. صممت دعوة تخرج ابنتي وكانت مميزة جداً.',
        initials: 'خم'
      },
      {
        name: 'نورة الرئيسي', title: 'البحرين',
        text: 'المنصة سهلة ومرنة والتحميل سريع. تجربة ممتازة من البداية للنهاية!',
        initials: 'نر'
      },
      {
        name: 'سالم البلوشي', title: 'قطر',
        text: 'دعم العملات الخليجية ميزة رائعة. والتصاميم تناسب جميع المناسبات. ممتاز!',
        initials: 'سب'
      }
    ];

    reviews.forEach(review => {
      const card = document.createElement('div');
      card.className = 'testimonial-card';
      card.innerHTML = `
        <div class="testimonial-stars">
          ${'<span>★</span>'.repeat(5)}
        </div>
        <p class="testimonial-text">${review.text}</p>
        <div class="testimonial-author">
          <div class="testimonial-avatar">${review.initials}</div>
          <div class="testimonial-author-info">
            <h4>${review.name}</h4>
            <p>${review.title}</p>
          </div>
        </div>
      `;
      slider.appendChild(card);
    });
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', HomePage.init);
