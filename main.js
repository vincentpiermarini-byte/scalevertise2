// ── NAVBAR SCROLL ──
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

// ── MOBILE MENU ──
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
hamburger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});
mobileMenu.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => mobileMenu.classList.remove('open'));
});

// ── REVEAL ON SCROLL ──
const revealEls = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const siblings = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
      const idx = siblings.indexOf(el);
      el.style.transitionDelay = `${idx * 80}ms`;
      el.classList.add('visible');
      revealObserver.unobserve(el);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

revealEls.forEach(el => revealObserver.observe(el));

// ── COUNTER ANIMATION ──
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const isDecimal = el.dataset.decimal === '1';
  const duration = 2000;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = eased * target;
    el.textContent = isDecimal
      ? (value / 10).toFixed(1)
      : Math.floor(value).toLocaleString();
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-number').forEach(el => counterObserver.observe(el));

// ── HERO PARTICLE TORNADO ──
(function initHeroParticles() {
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  let W, H, particles = [], animId;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', resize);
  resize();

  class Particle {
    constructor() { this.reset(); }

    reset() {
      this.angle = Math.random() * Math.PI * 2;
      this.radius = Math.random() * (W * 0.3) + 20;
      this.y = H * 0.9 - Math.random() * H * 0.75;
      this.speed = (Math.random() * 0.008 + 0.004) * (Math.random() < 0.5 ? 1 : -1);
      this.radiusSpeed = -(Math.random() * 0.4 + 0.15);
      this.opacity = Math.random() * 0.7 + 0.1;
      this.size = Math.random() * 2.5 + 0.5;
      this.color = Math.random() < 0.8
        ? `rgba(0,255,136,${this.opacity})`
        : `rgba(0,200,255,${this.opacity * 0.6})`;
      this.trail = [];
    }

    update() {
      this.trail.push({ x: this.x, y: this.y });
      if (this.trail.length > 8) this.trail.shift();
      this.angle += this.speed;
      const sway = Math.sin(this.y * 0.004 + Date.now() * 0.001) * 0.3;
      this.radius += this.radiusSpeed * 0.12 + sway;
      this.x = W / 2 + Math.cos(this.angle) * Math.max(this.radius, 0) * (1 - (H * 0.9 - this.y) / H * 0.6);
      if (this.radius <= 2 || this.y < 0 || this.y > H) this.reset();
    }

    draw() {
      if (this.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(this.trail[0].x, this.trail[0].y);
        for (let i = 1; i < this.trail.length; i++) {
          ctx.lineTo(this.trail[i].x, this.trail[i].y);
        }
        ctx.strokeStyle = this.color.replace(/[\d.]+\)$/, `${this.opacity * 0.3})`);
        ctx.lineWidth = this.size * 0.5;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();
    }
  }

  for (let i = 0; i < 200; i++) {
    const p = new Particle();
    p.angle = Math.random() * Math.PI * 2;
    p.y = Math.random() * H;
    particles.push(p);
  }

  function drawVortexCore() {
    const cx = W / 2, cy = H * 0.52;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 120);
    grad.addColorStop(0, 'rgba(0,255,136,0.12)');
    grad.addColorStop(0.5, 'rgba(0,255,136,0.04)');
    grad.addColorStop(1, 'transparent');
    ctx.beginPath();
    ctx.arc(cx, cy, 120, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
  }

  function animate() {
    animId = requestAnimationFrame(animate);
    ctx.clearRect(0, 0, W, H);
    drawVortexCore();
    particles.forEach(p => { p.update(); p.draw(); });
  }

  animate();

  // pause when off-screen to save CPU
  const heroObserver = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { if (!animId) animate(); }
    else { cancelAnimationFrame(animId); animId = null; }
  });
  heroObserver.observe(canvas);
})();

// ── CTA PARTICLE FIELD ──
(function initCtaParticles() {
  const canvas = document.getElementById('ctaCanvas');
  const ctx = canvas.getContext('2d');
  let W, H, nodes = [], animId;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    W = canvas.width = rect.width || window.innerWidth;
    H = canvas.height = rect.height || 600;
  }

  window.addEventListener('resize', () => { resize(); nodes = []; init(); });

  function init() {
    resize();
    nodes = [];
    const count = Math.min(Math.floor(W / 80), 40);
    for (let i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 2 + 1,
      });
    }
  }

  function animate() {
    animId = requestAnimationFrame(animate);
    ctx.clearRect(0, 0, W, H);

    nodes.forEach(n => {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
    });

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 160) {
          const alpha = (1 - dist / 160) * 0.15;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = `rgba(0,255,136,${alpha})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(nodes[i].x, nodes[i].y, nodes[i].r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,255,136,0.4)';
      ctx.fill();
    }
  }

  const observer = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { if (!animId) { init(); animate(); } }
    else { cancelAnimationFrame(animId); animId = null; }
  });

  observer.observe(canvas.parentElement);
  init();
  animate();
})();

// ── SMOOTH ANCHOR SCROLL ──
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});
