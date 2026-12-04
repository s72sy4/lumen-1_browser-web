const root = document.documentElement;
const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.getElementById('main-nav');

const setHeaderState = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
setHeaderState();
window.addEventListener('scroll', setHeaderState, { passive: true });

const themeToggle = document.getElementById('theme-toggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');

const applyTheme = (theme) => {
  root.dataset.theme = theme;
  const dark = theme === 'dark';
  themeToggle.setAttribute('aria-pressed', String(dark));
  themeToggle.setAttribute('aria-label', dark ? 'Light Mode einschalten' : 'Dark Mode einschalten');
  themeToggle.title = dark ? 'Light Mode' : 'Dark Mode';
  themeToggle.textContent = dark ? 'Light Mode' : 'Dark Mode';
  themeMeta.setAttribute('content', dark ? '#1b1b1f' : '#f5f5f7');
};

let savedTheme;
try { savedTheme = localStorage.getItem('theme'); } catch (error) { savedTheme = null; }
applyTheme(savedTheme === 'dark' ? 'dark' : 'light');

themeToggle.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try { localStorage.setItem('theme', next); } catch (error) {}
});

menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!open));
  menuToggle.setAttribute('aria-label', open ? 'Menü öffnen' : 'Menü schließen');
  mainNav.classList.toggle('is-open', !open);
});

mainNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Menü öffnen');
    mainNav.classList.remove('is-open');
  });
});

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

const hexToRgba = (hex, alpha) => {
  const value = hex.replace('#', '');
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value;
  const num = parseInt(full, 16);
  return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
};

const mockContent = document.getElementById('mock-content');
const wallpaperName = document.getElementById('wallpaper-name');

document.querySelectorAll('.wallpaper-option').forEach((option) => {
  option.addEventListener('click', () => {
    const accent = option.dataset.accent;
    root.style.setProperty('--accent', accent);
    root.style.setProperty('--accent-soft', hexToRgba(accent, 0.16));
    mockContent.style.backgroundImage = `url("${option.dataset.image}")`;
    wallpaperName.textContent = option.dataset.name;
    document.querySelectorAll('.wallpaper-option').forEach((item) => item.classList.remove('is-active'));
    option.classList.add('is-active');
  });
});

const copyText = async (text) => {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  document.execCommand('copy');
  area.remove();
};

document.querySelectorAll('.copy-btn').forEach((button) => {
  button.addEventListener('click', async () => {
    const code = button.closest('.install-card').querySelector('pre code').innerText;
    const label = button.querySelector('span');
    try {
      await copyText(code);
      button.classList.add('is-copied');
      label.textContent = 'Kopiert!';
    } catch (error) {
      label.textContent = 'Fehlgeschlagen';
    }
    setTimeout(() => {
      button.classList.remove('is-copied');
      label.textContent = 'Kopieren';
    }, 2000);
  });
});

const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxClose = lightbox.querySelector('.lightbox-close');
let lastFocused = null;

document.querySelectorAll('.shot').forEach((shot) => {
  shot.addEventListener('click', () => {
    lastFocused = shot;
    lightboxImg.src = shot.dataset.full;
    lightboxImg.alt = shot.querySelector('img').alt;
    lightbox.hidden = false;
    document.body.classList.add('lightbox-open');
    lightboxClose.focus();
  });
});

const closeLightbox = () => {
  lightbox.hidden = true;
  lightboxImg.src = '';
  document.body.classList.remove('lightbox-open');
  if (lastFocused) lastFocused.focus();
};

lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !lightbox.hidden) closeLightbox();
});
