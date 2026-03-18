/* ===========================
   FlowMind AI — Landing Page JS
=========================== */

// ─── Waitlist Form ─────────────────────────────────────────────
const form = document.getElementById('waitlistForm');
const success = document.getElementById('waitlistSuccess');
const submitBtn = document.getElementById('submitBtn');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = document.getElementById('nameInput').value.trim();
  const email = document.getElementById('emailInput').value.trim();

  if (!name || !email) return;

  // Button loading state
  submitBtn.disabled = true;
  submitBtn.textContent = 'Joining...';

  // Simulate async submission (replace with your real API call)
  await simulateSubmit({ name, email });

  // Persist to localStorage so the page remembers the signup
  saveToWaitlist({ name, email });

  // Show success state
  form.style.display = 'none';
  success.classList.add('visible');

  // Update social proof counter
  incrementWaitlistCount();
});

function simulateSubmit(data) {
  // Replace this with a real fetch() to your backend / Mailchimp / ConvertKit, e.g.:
  //
  // return fetch('/api/waitlist', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(data),
  // });
  //
  // Or for Formspree:
  // return fetch('https://formspree.io/f/YOUR_FORM_ID', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(data),
  // });

  console.log('Waitlist submission:', data);
  return new Promise((resolve) => setTimeout(resolve, 900));
}

function saveToWaitlist(entry) {
  try {
    const existing = JSON.parse(localStorage.getItem('flowmind_waitlist') || '[]');
    existing.push({ ...entry, joinedAt: new Date().toISOString() });
    localStorage.setItem('flowmind_waitlist', JSON.stringify(existing));
  } catch (_) {
    // localStorage not available
  }
}

function incrementWaitlistCount() {
  const proofEl = document.querySelector('.hero-social-proof strong');
  if (!proofEl) return;
  const current = parseInt(proofEl.textContent.replace(/,/g, ''), 10);
  if (!isNaN(current)) {
    proofEl.textContent = (current + 1).toLocaleString() + '+';
  }
}

// ─── Check if already on waitlist ──────────────────────────────
(function checkExistingSignup() {
  try {
    const existing = JSON.parse(localStorage.getItem('flowmind_waitlist') || '[]');
    if (existing.length > 0) {
      // Pre-fill name/email from last submission
      const last = existing[existing.length - 1];
      const nameInput = document.getElementById('nameInput');
      const emailInput = document.getElementById('emailInput');
      if (nameInput && last.name) nameInput.value = last.name;
      if (emailInput && last.email) emailInput.value = last.email;
    }
  } catch (_) {}
})();

// ─── Scroll Animations ─────────────────────────────────────────
const animateEls = document.querySelectorAll(
  '.feature-card, .step, .testimonial-card, .perk, .logo-pill'
);

animateEls.forEach((el) => el.classList.add('animate-on-scroll'));

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

animateEls.forEach((el) => observer.observe(el));

// ─── Staggered feature cards ────────────────────────────────────
document.querySelectorAll('.feature-card').forEach((card, i) => {
  card.style.transitionDelay = `${i * 80}ms`;
});

document.querySelectorAll('.testimonial-card').forEach((card, i) => {
  card.style.transitionDelay = `${i * 100}ms`;
});

// ─── Nav scroll effect ──────────────────────────────────────────
const nav = document.querySelector('.nav');
let lastScrollY = 0;

window.addEventListener('scroll', () => {
  const currentScrollY = window.scrollY;

  if (currentScrollY > 60) {
    nav.style.background = 'rgba(5, 6, 15, 0.95)';
    nav.style.boxShadow = '0 1px 24px rgba(0,0,0,0.4)';
  } else {
    nav.style.background = 'rgba(5, 6, 15, 0.8)';
    nav.style.boxShadow = 'none';
  }

  lastScrollY = currentScrollY;
}, { passive: true });

// ─── Smooth scroll for anchor links ────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ─── Animated waitlist counter ──────────────────────────────────
function animateCounter(el, from, to, duration = 1200) {
  const start = performance.now();
  const range = to - from;

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const current = Math.round(from + range * eased);
    el.textContent = current.toLocaleString() + '+';
    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

const counterEl = document.querySelector('.hero-social-proof strong');
if (counterEl) {
  const counterObserver = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        animateCounter(counterEl, 900, 1200);
        counterObserver.disconnect();
      }
    },
    { threshold: 0.5 }
  );
  counterObserver.observe(counterEl);
}
