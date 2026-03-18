
const loader = document.getElementById('siteLoader');
window.addEventListener('load', () => {
  setTimeout(() => loader?.classList.add('hidden'), 900);
});

const cursorGlow = document.getElementById('cursorGlow');
window.addEventListener('mousemove', (event) => {
  if (!cursorGlow || window.matchMedia('(max-width: 780px)').matches) return;
  cursorGlow.style.transform = `translate(${event.clientX - 140}px, ${event.clientY - 140}px)`;
});

const scrollProgress = document.getElementById('scrollProgress');
window.addEventListener('scroll', () => {
  const doc = document.documentElement;
  const total = doc.scrollHeight - doc.clientHeight;
  const progress = total > 0 ? (window.scrollY / total) * 100 : 0;
  if (scrollProgress) scrollProgress.style.width = `${progress}%`;
}, { passive: true });

const sectionDockLinks = document.querySelectorAll('.section-dock a');
const trackedSections = [...document.querySelectorAll('main section[id], main[id]')];
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id || 'top';
      sectionDockLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
      });
    }
  });
}, { threshold: 0.35 });
document.querySelectorAll('#top, #services, #portfolio, #case-study, #matrix, #store, #contact').forEach(sec => {
  const el = typeof sec === 'string' ? document.querySelector(sec) : sec;
  if (el) sectionObserver.observe(el);
});

const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('nav');
menuToggle?.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});
document.querySelectorAll('.nav a').forEach(link => {
  link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  });
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.14 });
document.querySelectorAll('.reveal').forEach((el, idx) => {
  el.style.transitionDelay = `${Math.min(idx * 55, 180)}ms`;
  revealObserver.observe(el);
});

const heroTilt = document.getElementById('heroTilt');
const heroOni = document.getElementById('heroOni');
if (heroTilt && window.matchMedia('(min-width: 900px)').matches) {
  heroTilt.addEventListener('mousemove', (event) => {
    const rect = heroTilt.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * 7;
    const rotateX = (0.5 - py) * 7;
    heroTilt.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    if (heroOni) heroOni.style.transform = `translate(${(px - 0.5) * 18}px, ${(py - 0.5) * -14}px)`;
  });
  heroTilt.addEventListener('mouseleave', () => {
    heroTilt.style.transform = 'rotateX(0deg) rotateY(0deg)';
    if (heroOni) heroOni.style.transform = '';
  });
}

const images = window.KAOS_PORTFOLIO_IMAGES || [];
const categories = images.map((_, index) => index < 3 ? 'hud' : index < 7 ? 'admin' : index < 10 ? 'systems' : 'ui');

const imageEl = document.getElementById('slideshowImage');
const frameEl = document.getElementById('slideshowFrame');
const titleEl = document.getElementById('slideshowTitle');
const metaTitleEl = document.getElementById('slideshowMetaTitle');
const categoryEl = document.getElementById('slideshowCategory');
const progressEl = document.getElementById('slideProgressBar');
const thumbRow = document.getElementById('thumbRow');
const prevBtn = document.getElementById('prevSlide');
const nextBtn = document.getElementById('nextSlide');
const filterButtons = document.querySelectorAll('.filter-btn');
const cards = document.querySelectorAll('#portfolioGrid .portfolio-card');

let currentIndex = 0;
let intervalId = null;
let progressRAF = null;
let activeFilter = 'all';
const slideDuration = 5000;

function prettyName(path) {
  const file = path.split('/').pop() || 'Portfolio image';
  return file.replace(/\.[^.]+$/, '');
}
function titleCase(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
function filteredIndices() {
  return images.map((_, idx) => idx).filter(idx => activeFilter === 'all' || categories[idx] === activeFilter);
}
function renderThumbs() {
  if (!thumbRow) return;
  thumbRow.innerHTML = '';
  filteredIndices().forEach((index) => {
    const src = images[index];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = index === currentIndex ? 'active' : '';
    btn.setAttribute('aria-label', `Show slide ${index + 1}`);
    const img = document.createElement('img');
    img.src = src;
    img.alt = prettyName(src);
    btn.appendChild(img);
    btn.addEventListener('click', () => goToSlide(index, true));
    thumbRow.appendChild(btn);
  });
}
function startProgress() {
  cancelAnimationFrame(progressRAF);
  const start = performance.now();
  function animate(time) {
    const progress = Math.min((time - start) / slideDuration, 1);
    if (progressEl) progressEl.style.width = `${progress * 100}%`;
    if (progress < 1) progressRAF = requestAnimationFrame(animate);
  }
  progressRAF = requestAnimationFrame(animate);
}
function renderSlide() {
  if (!images.length || !imageEl) return;
  const src = images[currentIndex];
  frameEl?.classList.add('is-transitioning');
  imageEl.src = src;
  imageEl.alt = prettyName(src);
  if (titleEl) titleEl.textContent = prettyName(src);
  if (metaTitleEl) metaTitleEl.textContent = prettyName(src);
  if (categoryEl) categoryEl.textContent = titleCase(categories[currentIndex]);
  if (progressEl) progressEl.style.width = '0%';
  renderThumbs();
  startProgress();
  window.setTimeout(() => frameEl?.classList.remove('is-transitioning'), 420);
}
function restartLoop() {
  clearInterval(intervalId);
  intervalId = setInterval(() => {
    const pool = filteredIndices();
    const currentPoolIndex = pool.indexOf(currentIndex);
    const nextPoolIndex = (currentPoolIndex + 1) % pool.length;
    currentIndex = pool[nextPoolIndex];
    renderSlide();
  }, slideDuration);
}
function goToSlide(index, resetLoop = false) {
  currentIndex = index;
  renderSlide();
  if (resetLoop) restartLoop();
}
prevBtn?.addEventListener('click', () => {
  const pool = filteredIndices();
  const currentPoolIndex = pool.indexOf(currentIndex);
  const nextPoolIndex = (currentPoolIndex - 1 + pool.length) % pool.length;
  goToSlide(pool[nextPoolIndex], true);
});
nextBtn?.addEventListener('click', () => {
  const pool = filteredIndices();
  const currentPoolIndex = pool.indexOf(currentIndex);
  const nextPoolIndex = (currentPoolIndex + 1) % pool.length;
  goToSlide(pool[nextPoolIndex], true);
});
filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    activeFilter = btn.dataset.filter;
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    cards.forEach(card => {
      const match = activeFilter === 'all' || card.dataset.category === activeFilter;
      card.classList.toggle('hidden-card', !match);
    });
    const pool = filteredIndices();
    currentIndex = pool[0] ?? 0;
    renderSlide();
    restartLoop();
  });
});
if (images.length) {
  renderSlide();
  restartLoop();
}

const modal = document.getElementById('projectModal');
const modalImage = document.getElementById('modalImage');
const modalTitle = document.getElementById('modalTitle');
const modalCopy = document.getElementById('modalCopy');
document.querySelectorAll('.modal-open').forEach(btn => {
  btn.addEventListener('click', () => {
    modalImage.src = btn.dataset.image;
    modalImage.alt = btn.dataset.title;
    modalTitle.textContent = btn.dataset.title;
    modalCopy.textContent = btn.dataset.copy;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  });
});
document.querySelectorAll('[data-close-modal]').forEach(el => {
  el.addEventListener('click', () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  });
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    modal?.classList.remove('open');
    modal?.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
});


// Theme toggle
const toggle = document.getElementById('themeToggle');
toggle?.addEventListener('click', () => {
  document.documentElement.classList.toggle('light');
  const isLight = document.documentElement.classList.contains('light');
  localStorage.setItem('kaos-theme', isLight ? 'light' : 'dark');
});

// Performance: pause animations on tab hidden
document.addEventListener("visibilitychange", () => {
  if(document.hidden){
    document.body.classList.add("paused");
  } else {
    document.body.classList.remove("paused");
  }
});


async function loadStoreData() {
  try {
    const res = await fetch('/api/store/listings');
    if (!res.ok) return;
    const payload = await res.json();
    const cards = document.querySelectorAll('.store-showcase .store-card');
    const packages = Array.isArray(payload.packages) ? payload.packages.slice(0, 3) : [];
    packages.forEach((pkg, idx) => {
      const card = cards[idx];
      if (!card) return;
      const h3 = card.querySelector('h3');
      const price = card.querySelector('.store-price');
      const desc = card.querySelector('p:not(.store-price)');
      const btn = card.querySelector('.btn');
      if (h3) h3.textContent = pkg.name || h3.textContent;
      if (price) price.textContent = pkg.price || price.textContent;
      if (desc) desc.textContent = pkg.description || desc.textContent;
      if (btn && pkg.url) btn.setAttribute('href', pkg.url);
    });
  } catch (err) {
    console.warn('Store API unavailable', err);
  }
}
document.getElementById('refreshStoreBtn')?.addEventListener('click', loadStoreData);
window.addEventListener('load', loadStoreData);


// V7: subtle dock/quick-actions harmony
const quickActions = document.querySelector('.quick-actions');
let lastScrollY = window.scrollY;
window.addEventListener('scroll', () => {
  if (!quickActions) return;
  const current = window.scrollY;
  quickActions.style.transform = current > lastScrollY
    ? (window.matchMedia('(max-width: 780px)').matches ? 'translateY(84px)' : 'translateX(-50%) translateY(84px)')
    : (window.matchMedia('(max-width: 780px)').matches ? 'translateY(0)' : 'translateX(-50%) translateY(0)');
  lastScrollY = current;
}, { passive: true });


const API_BASE = window.KAOS_API_BASE || 'http://localhost:3000/api';
const tokenKey = 'kaos_v10_token';

function getToken() {
  return localStorage.getItem(tokenKey) || '';
}
function setToken(token) {
  localStorage.setItem(tokenKey, token);
}
function authHeaders() {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${getToken()}`
  };
}

const authTabs = document.querySelectorAll('[data-auth-tab]');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const authStatus = document.getElementById('authStatus');
const projectList = document.getElementById('projectList');
const loadProjectsBtn = document.getElementById('loadProjectsBtn');
const aiLog = document.getElementById('aiLog');
const aiForm = document.getElementById('aiForm');
const aiInput = document.getElementById('aiInput');

authTabs.forEach(btn => {
  btn.addEventListener('click', () => {
    authTabs.forEach(tab => tab.classList.remove('active'));
    btn.classList.add('active');
    const mode = btn.dataset.authTab;
    loginForm?.classList.toggle('hidden-form', mode !== 'login');
    registerForm?.classList.toggle('hidden-form', mode !== 'register');
  });
});

function setAuthStatus(message, ok = true) {
  if (!authStatus) return;
  authStatus.textContent = message;
  authStatus.style.color = ok ? 'var(--cyan2)' : '#ff9aa8';
}

loginForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(loginForm).entries());
  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const payload = await res.json();
    if (!payload.ok) throw new Error(payload.message || 'Login failed');
    setToken(payload.token);
    setAuthStatus(`Signed in as ${payload.user.name}. Dashboard unlocked.`);
    await loadProjects();
  } catch (err) {
    setAuthStatus(String(err), false);
  }
});

registerForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(registerForm).entries());
  try {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const payload = await res.json();
    if (!payload.ok) throw new Error(payload.message || 'Registration failed');
    setToken(payload.token);
    setAuthStatus(`Account created for ${payload.user.name}. Dashboard unlocked.`);
    await loadProjects();
  } catch (err) {
    setAuthStatus(String(err), false);
  }
});

function renderProjects(projects) {
  if (!projectList) return;
  if (!projects.length) {
    projectList.innerHTML = '<div class="project-empty">No projects found for this account yet.</div>';
    return;
  }

  projectList.innerHTML = projects.map(project => `
    <article class="project-card">
      <h4>${project.title}</h4>
      <div class="project-meta">
        <span>${project.status}</span>
        <span>${project.framework}</span>
        <span>${project.progress}% complete</span>
      </div>
      <div class="project-progress"><span style="width:${project.progress}%"></span></div>
      <div class="milestone-list">
        ${(project.milestones || []).map(m => `
          <div class="milestone-item ${m.done ? 'done' : ''}">
            ${m.done ? '✔' : '•'} ${m.name}
          </div>
        `).join('')}
      </div>
      <div class="update-list" style="margin-top:12px;">
        ${(project.updates || []).map(u => `
          <div class="update-item"><strong>${u.date}</strong><br>${u.text}</div>
        `).join('')}
      </div>
    </article>
  `).join('');
}

async function loadProjects() {
  try {
    const res = await fetch(`${API_BASE}/projects`, { headers: authHeaders() });
    const payload = await res.json();
    if (!payload.ok) throw new Error(payload.message || 'Failed to load projects');
    renderProjects(payload.projects || []);
  } catch (err) {
    if (projectList) {
      projectList.innerHTML = `<div class="project-empty">${String(err)}</div>`;
    }
  }
}
loadProjectsBtn?.addEventListener('click', loadProjects);

function addAiLine(role, text) {
  if (!aiLog) return;
  const div = document.createElement('div');
  div.className = `ai-line ${role}`;
  div.textContent = text;
  aiLog.appendChild(div);
  aiLog.scrollTop = aiLog.scrollHeight;
}

aiForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const message = aiInput?.value?.trim();
  if (!message) return;
  if (!getToken()) {
    addAiLine('assistant', 'Please sign in first so I can reference your real project dashboard.');
    return;
  }

  addAiLine('user', message);
  aiInput.value = '';

  try {
    const res = await fetch(`${API_BASE}/ai/chat`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ message })
    });
    const payload = await res.json();
    if (!payload.ok) throw new Error(payload.message || 'Assistant request failed');
    addAiLine('assistant', payload.reply);
  } catch (err) {
    addAiLine('assistant', String(err));
  }
});
