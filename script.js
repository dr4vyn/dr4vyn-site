'use strict';

/* ============================================================
   dr4vyn — Portfolio interactions
   C++ Cheat Developer & Python Engineer
   ============================================================ */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Matrix rain canvas ---------- */
(function initMatrixCanvas() {
  const canvas = document.getElementById('matrix-canvas');
  if (!canvas || prefersReducedMotion) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const chars = '01DR4VYN<>/{}[]$#*';
  const fontSize = 14;
  let columns = 0;
  let drops = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    columns = Math.max(1, Math.floor(canvas.width / fontSize));
    drops = Array.from({ length: columns }, () => Math.random() * (canvas.height / fontSize));
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  let lastTime = 0;
  function draw(now) {
    window.requestAnimationFrame(draw);
    if (now - lastTime < 55) return;
    lastTime = now;

    ctx.fillStyle = 'rgba(5, 7, 10, 0.12)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.font = `${fontSize}px "JetBrains Mono", monospace`;
    for (let i = 0; i < drops.length; i += 1) {
      const char = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillStyle = i % 7 === 0 ? '#67e8f9' : '#34d399';
      ctx.fillText(char, i * fontSize, drops[i] * fontSize);

      if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i] += 1;
    }
  }

  window.requestAnimationFrame(draw);
})();

/* ---------- Typewriter ---------- */
(function initTypewriter() {
  const target = document.getElementById('typewriter-text');
  if (!target) return;

  const roles = ['C++ Cheat Developer', 'Python Engineer', 'Reverse Engineer'];

  if (prefersReducedMotion) {
    target.textContent = roles[0];
    return;
  }

  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function tick() {
    const role = roles[roleIndex];

    if (!isDeleting) {
      charIndex += 1;
      target.textContent = role.slice(0, charIndex);

      if (charIndex === role.length) {
        isDeleting = true;
        window.setTimeout(tick, 1700);
        return;
      }
      window.setTimeout(tick, 85);
    } else {
      charIndex -= 1;
      target.textContent = role.slice(0, charIndex);

      if (charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        window.setTimeout(tick, 320);
        return;
      }
      window.setTimeout(tick, 42);
    }
  }

  window.setTimeout(tick, 650);
})();

/* ---------- Scroll reveal ---------- */
(function initReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const showAll = () => elements.forEach((el) => el.classList.add('is-visible'));

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    showAll();
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -8% 0px' }
  );

  elements.forEach((el) => observer.observe(el));
})();

/* ---------- Header, scroll progress & active nav ---------- */
(function initScrollUI() {
  const header = document.getElementById('header');
  const progressBar = document.getElementById('scroll-bar');
  const links = Array.from(document.querySelectorAll('.nav__link'));
  const sections = links
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  let ticking = false;

  function update() {
    const y = window.scrollY || document.documentElement.scrollTop;

    if (header) header.classList.toggle('is-scrolled', y > 12);

    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
      progressBar.style.transform = `scaleX(${progress})`;
    }

    let currentId = '';
    const marker = window.innerHeight * 0.35;
    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= marker && rect.bottom > marker) currentId = section.id;
    });

    links.forEach((link) => {
      const active = link.getAttribute('href') === `#${currentId}`;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });

    ticking = false;
  }

  function requestUpdate() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  update();
})();

/* ---------- Mobile navigation ---------- */
(function initMobileNav() {
  const nav = document.querySelector('.nav');
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('nav-menu');
  const header = document.getElementById('header');
  if (!nav || !toggle || !menu) return;

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
    if (header) header.classList.toggle('is-open', open);
  }

  function closeMenu() {
    setMenu(false);
  }

  toggle.addEventListener('click', () => {
    setMenu(!nav.classList.contains('is-open'));
  });

  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMenu();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      closeMenu();
      toggle.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (!nav.classList.contains('is-open')) return;
    if (!nav.contains(event.target)) closeMenu();
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 860 && nav.classList.contains('is-open')) closeMenu();
  });
})();

/* ---------- CURSOR SPOTLIGHT ---------- */
(function initSpotlight() {
  const cards = document.querySelectorAll('.spotlight');

  cards.forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });
  });
})();

/* ---------- Mini terminal commands ---------- */
(function initMiniTerminal() {
  const box = document.getElementById('mini-terminal');
  const buttons = document.querySelectorAll('.term-cmd');
  if (!box || !buttons.length) return;

  const defaultHTML = box.innerHTML;

  const outputs = {
    help: [
      '<p><span class="term-user">root@dr4vyn:~$</span> help</p>',
      '<p class="term-out">&gt; komutlar: <strong>stack</strong> | <strong>contact</strong> | <strong>reset</strong></p>'
    ].join(''),
    stack: [
      '<p><span class="term-user">root@dr4vyn:~$</span> stack</p>',
      '<p class="term-out">&gt; C++ (Win32, Memory, Reverse) &amp; Python (Bots, Scripts)</p>'
    ].join(''),
    contact: [
      '<p><span class="term-user">root@dr4vyn:~$</span> contact</p>',
      '<p class="term-out">&gt; Discord: <strong>p86w</strong> | IG: <strong>@dr4vyn_v1</strong></p>'
    ].join('')
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cmd = btn.dataset.cmd;
      if (cmd === 'reset') {
        box.innerHTML = defaultHTML;
        return;
      }
      if (outputs[cmd]) {
        box.innerHTML = outputs[cmd];
      }
    });
  });
})();

/* ---------- Toast ---------- */
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');
let toastTimer = null;

function showToast(message) {
  if (!toast || !toastMessage) return;
  toastMessage.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2500);
}

/* ---------- Copy Discord username (p86w) ---------- */
(function initDiscordCopy() {
  const button = document.getElementById('copy-discord');
  if (!button) return;

  const label = button.querySelector('.copy-btn__text');
  const username = button.dataset.username || 'p86w';
  let resetTimer = null;

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (error) {}

    try {
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.top = '-9999px';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      field.setSelectionRange(0, field.value.length);
      const ok = document.execCommand('copy');
      document.body.removeChild(field);
      return ok;
    } catch (error) {
      return false;
    }
  }

  button.addEventListener('click', async () => {
    const ok = await copyText(username);

    if (!ok) {
      showToast(`Kopyalanamadı — kullanıcı adı: ${username}`);
      return;
    }

    button.classList.add('is-copied');
    if (label) label.textContent = 'Kopyalandı';
    showToast('Discord kullanıcı adı kopyalandı');

    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      button.classList.remove('is-copied');
      if (label) label.textContent = 'Kopyala';
    }, 2400);
  });
})();

/* ---------- Current year ---------- */
(function initYear() {
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();