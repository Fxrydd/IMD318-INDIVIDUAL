// ===== Theme =====
const root = document.documentElement;
const saved = localStorage.getItem('theme');
if (saved) root.setAttribute('data-theme', saved);
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-theme-toggle]');
  if (!t) return;
  const cur = root.getAttribute('data-theme') === 'dark' ? '' : 'dark';
  if (cur) root.setAttribute('data-theme', cur); else root.removeAttribute('data-theme');
  localStorage.setItem('theme', cur);
});

// ===== Mobile nav =====
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-menu-btn]')) {
    document.querySelector('.nav-links').classList.toggle('open');
  }
});

// ===== Active link =====
const path = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a').forEach(a => {
  if (a.getAttribute('href') === path) a.classList.add('active');
});

// ===== Reveal on scroll =====
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      // animate bars
      e.target.querySelectorAll('.bar > span').forEach(s => {
        s.style.width = s.dataset.w || '0%';
      });
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// ===== Hero carousel =====
const slides = document.querySelectorAll('.slide');
const dots = document.querySelectorAll('.slider-dots button');
let idx = 0;
function showSlide(i) {
  slides.forEach((s, n) => s.classList.toggle('active', n === i));
  dots.forEach((d, n) => d.classList.toggle('active', n === i));
  idx = i;
}
if (slides.length) {
  showSlide(0);
  setInterval(() => showSlide((idx + 1) % slides.length), 5000);
  dots.forEach((d, n) => d.addEventListener('click', () => showSlide(n)));
}

// ===== Parallax layers =====
const parallaxEls = document.querySelectorAll('[data-parallax]');
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  parallaxEls.forEach(el => {
    const speed = parseFloat(el.dataset.parallax) || 0.3;
    el.style.transform = `translateY(${y * speed}px)`;
  });
}, { passive: true });

// ===== Back to top =====
const topBtn = document.querySelector('.top-btn');
window.addEventListener('scroll', () => {
  if (topBtn) topBtn.classList.toggle('show', window.scrollY > 400);
}, { passive: true });
if (topBtn) topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ===== Lightbox =====
const lb = document.querySelector('.lightbox');
const lbImg = lb?.querySelector('img');
document.querySelectorAll('[data-lightbox]').forEach(img => {
  img.addEventListener('click', () => {
    lbImg.src = img.dataset.full || img.src;
    lb.classList.add('open');
  });
});
lb?.addEventListener('click', () => lb.classList.remove('open'));

// ===== Custom cursor =====
const cursor = document.createElement('div');
const ring = document.createElement('div');
cursor.className = 'cursor'; ring.className = 'cursor-ring';
document.body.append(cursor, ring);
let rx = 0, ry = 0, tx = 0, ty = 0;
document.addEventListener('mousemove', (e) => {
  cursor.style.left = e.clientX + 'px';
  cursor.style.top = e.clientY + 'px';
  tx = e.clientX; ty = e.clientY;
});
function loop() {
  rx += (tx - rx) * 0.15; ry += (ty - ry) * 0.15;
  ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
  requestAnimationFrame(loop);
}
loop();
document.querySelectorAll('a, button, [data-lightbox]').forEach(el => {
  el.addEventListener('mouseenter', () => ring.classList.add('hover'));
  el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
});

// ===== Contact form =====
const form = document.querySelector('.form');
form?.addEventListener('submit', (e) => {
  e.preventDefault();
  const btn = form.querySelector('button');
  btn.textContent = 'Thank you! ✨';
  setTimeout(() => { btn.textContent = 'Send Message'; form.reset(); }, 2200);
});

// ===== Background music (persists across pages) =====
(function(){
  const SRC = "multo.mp3";
  const audio = new Audio(SRC);
  audio.loop = true;
  audio.preload = "auto";
  audio.volume = 0.5;

  // Restore playback position & mute across navigation
  const savedTime = parseFloat(sessionStorage.getItem('bgm-time') || '0');
  const savedMuted = localStorage.getItem('bgm-muted') === '1';
  if (!isNaN(savedTime)) audio.currentTime = savedTime;
  audio.muted = savedMuted;

  setInterval(() => { sessionStorage.setItem('bgm-time', audio.currentTime); }, 1000);
  window.addEventListener('beforeunload', () => {
    sessionStorage.setItem('bgm-time', audio.currentTime);
  });

  // Floating toggle button
  const btn = document.createElement('button');
  btn.className = 'bgm-btn';
  btn.setAttribute('aria-label', 'Toggle background music');
  btn.innerHTML = audio.muted ? '🔈' : '🔊';
  document.body.appendChild(btn);

  const style = document.createElement('style');
  style.textContent = `
    .bgm-btn{position:fixed;bottom:20px;left:20px;z-index:9999;
      width:46px;height:46px;border-radius:50%;border:none;cursor:pointer;
      background:rgba(0,0,0,.7);color:#fff;font-size:20px;
      display:flex;align-items:center;justify-content:center;
      box-shadow:0 4px 14px rgba(0,0,0,.25);transition:transform .2s;}
    .bgm-btn:hover{transform:scale(1.1);}
  `;
  document.head.appendChild(style);

  function updateIcon(){ btn.innerHTML = audio.muted || audio.paused ? '🔈' : '🔊'; }

  btn.addEventListener('click', async () => {
    if (audio.paused) {
      audio.muted = false;
      try { await audio.play(); } catch(e){}
    } else {
      audio.muted = !audio.muted;
      if (audio.muted) localStorage.setItem('bgm-muted','1');
      else localStorage.removeItem('bgm-muted');
    }
    updateIcon();
  });

  // Try autoplay (may be blocked until first user gesture)
  const tryPlay = () => audio.play().then(updateIcon).catch(()=>{});
  tryPlay();
  const resume = () => { tryPlay(); document.removeEventListener('click', resume); document.removeEventListener('keydown', resume); };
  document.addEventListener('click', resume);
  document.addEventListener('keydown', resume);
})();
