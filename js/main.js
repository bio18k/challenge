/**
 * CHALLENGE FITNESS CLUB — Main JavaScript
 * Author: Challenge Dev Team
 * Version: 2.0
 */

/* ============================================================
   SECRET ADMIN SHORTCUT — Alt + Win(Meta) + Shift
   Зажмите все три клавиши чтобы открыть панель управления
   ============================================================ */

const AdminShortcut = (() => {
  const pressed = new Set();

  document.addEventListener('keydown', (e) => {
    pressed.add(e.key);

    const alt   = pressed.has('Alt');
    const shift = pressed.has('Shift');
    const win   = pressed.has('Meta') || pressed.has('OS');

    if (alt && shift && win) {
      window.location.href = 'admin.html';
    }
  });

  document.addEventListener('keyup',  (e) => pressed.delete(e.key));
  window.addEventListener('blur', () => pressed.clear());
})();



/* ============================================================
   CONFIG — замените на свои данные
   ============================================================ */

const CONFIG = {
  telegramToken:  '8616270682:AAG4JCfoWS8KkwG6MoFfq_PUMUkDblA3xes',
  telegramChatId: '8472334933',
};


/* ============================================================
   CURSOR
   ============================================================ */

const Cursor = (() => {
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');

  if (!dot || !ring) return;

  let mouseX = 0, mouseY = 0;
  let ringX  = 0, ringY  = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left = mouseX + 'px';
    dot.style.top  = mouseY + 'px';
  });

  const animate = () => {
    ringX += (mouseX - ringX) * 0.1;
    ringY += (mouseY - ringY) * 0.1;
    ring.style.left = ringX + 'px';
    ring.style.top  = ringY + 'px';
    requestAnimationFrame(animate);
  };

  animate();
})();


/* ============================================================
   NAVBAR — scroll effect
   ============================================================ */

const Navbar = (() => {
  const nav = document.getElementById('navbar');
  if (!nav) return;

  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
})();


/* ============================================================
   MOBILE NAV
   ============================================================ */

const MobileNav = (() => {
  const nav         = document.getElementById('mobileNav');
  const openButton  = document.getElementById('navBurger');
  const closeButton = document.getElementById('mobileNavClose');

  if (!nav) return;

  const open  = () => nav.classList.add('open');
  const close = () => nav.classList.remove('open');

  openButton?.addEventListener('click', open);
  closeButton?.addEventListener('click', close);

  // Close on link click
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', close);
  });

  // Expose globally for inline onclick (fallback)
  window.openMobileNav  = open;
  window.closeMobileNav = close;
})();


/* ============================================================
   SMOOTH SCROLL
   ============================================================ */

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    const targetId = link.getAttribute('href');
    if (targetId === '#') return;

    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});


/* ============================================================
   SCROLL REVEAL
   ============================================================ */

const Reveal = (() => {
  const elements = document.querySelectorAll('.reveal');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, i * 70);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  elements.forEach(el => observer.observe(el));
})();


/* ============================================================
   KPI COUNTERS — animated numbers
   ============================================================ */

const Counters = (() => {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const animateCounter = (el) => {
    const target   = parseInt(el.dataset.count);
    const suffix   = el.textContent.replace(/[0-9]/g, '');
    const duration = 1500;
    const stepTime = 16;
    const increment = target / (duration / stepTime);
    let current = 0;

    const timer = setInterval(() => {
      current = Math.min(current + increment, target);
      el.textContent = Math.round(current) + suffix;
      if (current >= target) clearInterval(timer);
    }, stepTime);
  };

  const observer = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      counters.forEach(animateCounter);
      observer.disconnect();
    }
  }, { threshold: 0.5 });

  const statsEl = document.querySelector('.hero__stats');
  if (statsEl) observer.observe(statsEl);
})();


/* ============================================================
   NOTIFICATIONS
   ============================================================ */

const Notifications = (() => {
  const wrap = document.getElementById('notifications');

  const icons = {
    ok:    '✅',
    error: '❌',
    info:  '💬',
  };

  const show = (title, message = '', type = 'ok', duration = 4500) => {
    if (!wrap) return;

    const el = document.createElement('div');
    el.className = `notification notification--${type === 'ok' ? 'success' : type}`;

    el.innerHTML = `
      <div class="notification__bar"></div>
      <div class="notification__icon">${icons[type] || '🔔'}</div>
      <div class="notification__body">
        <div class="notification__title">${title}</div>
        ${message ? `<div class="notification__message">${message}</div>` : ''}
      </div>
      <button class="notification__close" aria-label="Закрыть">✕</button>
      <div class="notification__progress" style="animation-duration: ${duration}ms"></div>
    `;

    wrap.appendChild(el);

    // Trigger animation
    requestAnimationFrame(() => {
      requestAnimationFrame(() => el.classList.add('is-visible'));
    });

    // Auto close
    const timer = setTimeout(() => dismiss(el), duration);

    // Manual close
    el.querySelector('.notification__close').addEventListener('click', () => {
      clearTimeout(timer);
      dismiss(el);
    });
  };

  const dismiss = (el) => {
    if (!el || el.classList.contains('is-hiding')) return;
    el.classList.remove('is-visible');
    el.classList.add('is-hiding');
    setTimeout(() => el.remove(), 350);
  };

  return { show };
})();


/* ============================================================
   TELEGRAM — send lead notification
   ============================================================ */

const Telegram = (() => {
  const send = async (data) => {
    const { telegramToken, telegramChatId } = CONFIG;
    if (!telegramToken || !telegramChatId) return false;

    const text = [
      '🔔 *Новая заявка — CHALLENGE*',
      '',
      `👤 *Имя:* ${data.name}`,
      `📞 *Телефон:* ${data.phone}`,
      `🎯 *Зона:* ${data.zone || '—'}`,
      `💳 *Тариф:* ${data.plan || '—'}`,
      `💬 *Комментарий:* ${data.message || '—'}`,
      '',
      `🕐 ${new Date().toLocaleString('ru-RU')}`,
    ].join('\n');

    try {
      const response = await fetch(
        `https://api.telegram.org/bot${telegramToken}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id:    telegramChatId,
            text:       text,
            parse_mode: 'Markdown',
          }),
        }
      );
      return response.ok;
    } catch (err) {
      console.error('Telegram error:', err);
      return false;
    }
  };

  return { send };
})();


/* ============================================================
   CRM — save leads to localStorage
   ============================================================ */

const CRM = (() => {
  const STORAGE_KEY = 'challenge_leads';

  const getAll = () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  };

  const save = (lead) => {
    const leads = getAll();
    leads.unshift({
      ...lead,
      id:        Date.now(),
      status:    'new',
      note:      '',
      createdAt: new Date().toISOString(),
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
  };

  return { getAll, save };
})();


/* ============================================================
   CONTACT FORM
   ============================================================ */

const ContactForm = (() => {
  const form       = document.getElementById('contactForm');
  const submitBtn  = document.getElementById('submitBtn');
  const submitText = document.getElementById('submitText');

  if (!form) return;

  const setLoading = (loading) => {
    submitBtn.classList.toggle('loading', loading);
    submitText.textContent = loading ? 'Отправляем...' : 'Отправить заявку';
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name  = document.getElementById('fieldName').value.trim();
    const phone = document.getElementById('fieldPhone').value.trim();

    if (!name || !phone) {
      Notifications.show('Заполните форму', 'Введите имя и номер телефона', 'error');
      return;
    }

    const lead = {
      name,
      phone,
      zone:    document.getElementById('fieldZone').value,
      plan:    document.getElementById('fieldPlan').value,
      message: document.getElementById('fieldMessage').value.trim(),
    };

    setLoading(true);

    // Save to CRM
    CRM.save(lead);

    // Send to Telegram
    await Telegram.send(lead);

    setLoading(false);
    form.reset();

    Notifications.show(
      'Заявка принята! 🎉',
      'Мы перезвоним вам в течение 15 минут',
      'ok',
      6000
    );
  });
})();
