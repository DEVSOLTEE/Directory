/* ============================================================
   MAIN.JS — Shared utilities, navigation, modals, toasts
   ============================================================ */

// ─── Navbar ──────────────────────────────────────────────
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('nav-hamburger');
const navLinks = document.getElementById('nav-links');

window.addEventListener('scroll', () => {
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 20);
  const backTop = document.getElementById('back-top');
  if (backTop) backTop.classList.toggle('visible', window.scrollY > 400);
});

if (hamburger) {
  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
}

// Close mobile nav when link clicked
document.querySelectorAll('.nav-links a').forEach(a => {
  a.addEventListener('click', () => navLinks?.classList.remove('open'));
});

// Active nav link
const currentPage = location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a').forEach(a => {
  const href = a.getAttribute('href');
  if (href === currentPage || (currentPage === '' && href === 'index.html')) {
    a.classList.add('active');
  }
});

// Back to top
document.getElementById('back-top')?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ─── Toast ────────────────────────────────────────────────
function showToast(message, type = 'success', duration = 3500) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const icons = { success: '✅', info: 'ℹ️', warning: '⚠️', error: '❌' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${icons[type] || icons.success}</span><span>${message}</span>`;
  container.appendChild(toast);
  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add('show'));
  });
  setTimeout(() => {
    toast.classList.remove('show');
    toast.addEventListener('transitionend', () => toast.remove());
  }, duration);
}
window.showToast = showToast;

// ─── Modal ────────────────────────────────────────────────
function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('open');
  document.body.style.overflow = '';
}
window.openModal = openModal;
window.closeModal = closeModal;

// Close modal on backdrop click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeModal(overlay.id);
  });
});

// Close on Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(m => closeModal(m.id));
  }
});

// ─── Scroll Reveal ────────────────────────────────────────
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ─── Image upload preview ─────────────────────────────────
function setupImageUpload(inputId, previewId) {
  const input = document.getElementById(inputId);
  const preview = document.getElementById(previewId);
  if (!input || !preview) return;

  let selectedFiles = [];

  input.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    if (selectedFiles.length + files.length > 3) {
      showToast('Maximum 3 photos allowed.', 'warning');
      input.value = ''; // clear to allow re-selection
      return;
    }

    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          // Compress image using canvas
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Max dimension 800px — keeps base64 well under Firestore's 1MB doc limit
          const maxDim = 800;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round(height * maxDim / width);
              width = maxDim;
            } else {
              width = Math.round(width * maxDim / height);
              height = maxDim;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          // Start at quality 0.65, step down until under 120KB (3 images = ~360KB, safe for Firestore)
          let quality = 0.65;
          let dataUrl = canvas.toDataURL('image/jpeg', quality);
          while (dataUrl.length > 120000 && quality > 0.2) {
            quality -= 0.1;
            dataUrl = canvas.toDataURL('image/jpeg', quality);
          }

          if (dataUrl.length > 120000) {
            showToast('Image too large even after compression. Try a smaller photo.', 'warning');
            return;
          }

          const id = Date.now() + Math.random();
          selectedFiles.push({ id, src: dataUrl });
          renderPreviews();
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
    input.value = ''; // clear to allow re-selection
  });

  function renderPreviews() {
    preview.innerHTML = selectedFiles.map((file, index) => `
      <div class="img-preview-wrap" data-id="${file.id}">
        <img src="${file.src}" alt="Preview">
        <button type="button" class="remove-img-btn" onclick="removeListingImage('${file.id}', '${previewId}')">✕</button>
      </div>
    `).join('');
  }

  window.removeListingImage = function (id, pId) {
    selectedFiles = selectedFiles.filter(f => String(f.id) !== String(id));
    const p = document.getElementById(pId);
    if (p) {
      const item = p.querySelector(`[data-id="${id}"]`);
      if (item) item.remove();
    }
  };
}
window.setupImageUpload = setupImageUpload;
