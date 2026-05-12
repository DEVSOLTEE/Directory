/* ============================================================
   LISTING-DETAIL.JS — Reads listing ID from URL, renders detail
   ============================================================ */

(function () {
  const params = new URLSearchParams(location.search);
  const idParam = params.get('id');
  const container = document.getElementById('detail-content');
  const breadcrumbTitle = document.getElementById('breadcrumb-title');

  if (!container) return;

  async function init() {
    if (!idParam) {
      container.innerHTML = `
        <div class="not-found-box">
          <div class="icon">🛍️</div>
          <h2>No Listing Selected</h2>
          <p>Please go back to the marketplace and select an item to view.</p>
          <a href="marketplace.html" class="btn btn-primary btn-lg">← Back to Marketplace</a>
        </div>`;
      if (breadcrumbTitle) breadcrumbTitle.textContent = 'No item selected';
      return;
    }

    let item = null;
    if (typeof window.dbWaitAttempts === 'undefined') window.dbWaitAttempts = 0;
    const maxDbWait = 15;

    const localListings = JSON.parse(localStorage.getItem('trove_local_listings') || '[]');
    item = localListings.find(l => String(l.id) === String(idParam)) || null;

    if (!item && !String(idParam).startsWith('local_') && idParam.length > 5) {
      if (!window.db && window.dbWaitAttempts < maxDbWait) {
        window.dbWaitAttempts++;
        await new Promise(resolve => setTimeout(resolve, 333));
        return init();
      }
      if (window.db) {
        try {
          const doc = await window.db.collection('listings').doc(idParam).get();
          if (doc.exists) item = { id: doc.id, ...doc.data() };
        } catch (err) {
          console.error('Error fetching listing:', err);
        }
      }
    }

    if (!item) {
      container.innerHTML = `
        <div class="not-found-box">
          <div class="icon">🔍</div>
          <h2>Listing Not Found</h2>
          <p>This listing may have been removed or doesn't exist.</p>
          <a href="marketplace.html" class="btn btn-primary btn-lg">← Back to Marketplace</a>
        </div>`;
      return;
    }

    renderDetail(item);

    if (String(item.id).length > 5) {
      initOffers(String(item.id));
    } else {
      const listEl = document.getElementById('offers-list');
      if (listEl) listEl.innerHTML = `
        <div class="empty-offers">
          <div style="font-size:2rem;margin-bottom:10px">💬</div>
          <p>Offers are available for user-posted listings.</p>
        </div>`;
    }
  }

  /* ── Render ──────────────────────────────────────────────── */
  function renderDetail(item) {
    document.title = `${item.title} — Trove`;
    if (breadcrumbTitle) breadcrumbTitle.textContent = item.title;

    const condBadgeClass = conditionBadgeClass(item.condition);
    const condEmoji = { New: '✅', 'Like New': '💎', Used: '👍', 'For Parts': '🔧' }[item.condition] || '👍';
    const catEmoji = { Electronics: '📱', Clothing: '👗', Books: '📚', Sports: '🏋️', Furniture: '🪑', Other: '🎸' }[item.category] || '📦';

    const images = item.images || (item.image ? [item.image] : []);
    const mainImg = images[0] || null;
    const imgContent = mainImg
      ? `<img src="${mainImg}" alt="${item.title}" id="main-detail-img">`
      : `<div class="main-img-placeholder" style="background:${item.gradient}">${catEmoji}</div>`;

    const thumbGrid = images.length > 1
      ? `<div class="thumb-grid">
          ${images.map((img, i) => `
            <div class="thumb-item ${i === 0 ? 'active' : ''}" onclick="switchMainImage('${img}', this)">
              <img src="${img}" alt="">
            </div>`).join('')}
        </div>` : '';

    const isFav = (JSON.parse(localStorage.getItem('mp_favorites') || '[]')).includes(String(item.id));
    const adId = typeof item.id === 'number' ? 'TR-' + String(item.id).padStart(6, '0') : item.id;
    const adCount = 3 + (String(adId).charCodeAt(0) % 15);
    const hasOffers = String(item.id).length > 5;

    container.innerHTML = `

      <!-- LEFT: image + seller -->
      <div class="gallery">
        <div class="main-img-wrap">
          ${imgContent}
          <div class="img-badges">
            <span class="badge ${condBadgeClass}">${item.condition}</span>
            ${item.featured ? '<span class="badge badge-feature">Featured</span>' : ''}
          </div>
          <div class="img-share">
            <button class="btn-share" onclick="shareItem()" title="Share listing">🔗</button>
          </div>
        </div>
        ${thumbGrid}

        <div class="views-row">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          <span>${item.views || 0} views</span>
        </div>

        <div class="seller-card">
          <div class="seller-top">
            <div class="seller-card-avatar" style="background:${item.sellerColor}">${item.sellerInitial}</div>
            <div class="seller-card-info">
              <div class="seller-card-name">${item.seller}</div>
              ${item.phone ? `<div class="seller-card-phone">${item.phone}</div>` : ''}
              <div class="seller-card-meta">No reviews yet</div>
            </div>
            <span class="seller-ads-badge">${adCount} ads</span>
          </div>
          <div class="seller-rating-row">
            <span class="review-stars-display" id="seller-stars">
              <span class="s">☆</span><span class="s">☆</span><span class="s">☆</span><span class="s">☆</span><span class="s">☆</span>
            </span>
            <span class="seller-reviews" id="seller-review-count">No reviews yet</span>
            <button class="btn-write-review" onclick="openReviewModal('${item.seller.replace(/'/g, "\\'")}')">✍ Review</button>
          </div>
          <div class="seller-actions">
            <button class="btn btn-ghost" id="detail-fav-btn" onclick="toggleDetailFav('${item.id}')">
              ${isFav ? '❤️ Saved' : '🔖 Save'}
            </button>
            <button class="btn btn-primary" onclick="contactSeller('${item.seller.replace(/'/g, "\\'")}', '${item.title.replace(/'/g, "\\'")}', '${item.phone || ''}')">
              💬 Start a chat
            </button>
          </div>
        </div>

        <p class="safety-note">Note: We recommend you physically inspect the product/service before making payment. Avoid advance payments to unverified sellers.</p>
      </div>

      <!-- CENTER: detail panel -->
      <div class="detail-panel">
        <h1 class="detail-title">${item.title}</h1>
        <div class="detail-price-wrap">
          <div class="detail-price"><span class="cur">${item.currency} </span>${item.price.toLocaleString()}</div>
        </div>

        <div class="detail-tabs">
          <button class="detail-tab active" onclick="switchDetailTab('desc', this)">Description</button>
          <button class="detail-tab" onclick="switchDetailTab('comments', this)">Comments</button>
          <button class="detail-tab" onclick="switchDetailTab('location', this)">Location</button>
          <span class="detail-tab-more" title="More">⋮</span>
        </div>

        <!-- Description tab -->
        <div class="tab-content active" id="tab-desc">
          <div class="detail-desc">${item.desc}</div>

          <h3 class="general-heading">General</h3>
          <table class="info-table">
            <tr><td>AD ID</td><td>${adId}</td></tr>
            <tr><td>Location</td><td>📍 Kathmandu, Nepal</td></tr>
            <tr><td>Condition</td><td>${condEmoji} ${item.condition}</td></tr>
            <tr><td>Category</td><td>${catEmoji} ${item.category}</td></tr>
            <tr><td>Listed</td><td>📅 ${item.time}</td></tr>
          </table>
        </div>

        <!-- Comments tab -->
        <div class="tab-content" id="tab-comments">
          ${hasOffers ? `
            <div style="margin-bottom:16px">
              <button class="btn btn-make-offer btn-full"
                onclick="openOfferModal('${item.title.replace(/'/g, "\\'")}', '${item.currency}', ${item.price}, '${item.id}')">
                🤝 Make an Offer
              </button>
            </div>
            <div id="offers-list" class="offers-list">
              <div class="loading-spinner"></div>
            </div>
          ` : `
            <div class="empty-offers">
              <div style="font-size:2rem;margin-bottom:10px">💬</div>
              <p>Offers are available for user-posted listings.</p>
            </div>
          `}
        </div>

        <!-- Location tab -->
        <div class="tab-content" id="tab-location">
          <div class="location-content">
            <span style="font-size:1.6rem">📍</span>
            <div>
              <div style="font-weight:600;margin-bottom:4px">Kathmandu, Nepal</div>
              <div style="font-size:0.82rem;color:var(--text-muted)">Exact location shared upon contact</div>
            </div>
          </div>
        </div>
      </div>

      <!-- RIGHT: similar products -->
      <div class="similar-sidebar">
        <h3 class="similar-title">Similar Products</h3>
        <div class="similar-grid" id="similar-grid">
          <div style="grid-column:1/-1"><div class="loading-spinner"></div></div>
        </div>
      </div>
    `;

    /* Populate similar products from Firestore */
    const simGrid = document.getElementById('similar-grid');
    if (simGrid && window.db) {
      window.db.collection('listings')
        .where('category', '==', item.category)
        .limit(7)
        .get()
        .then(snapshot => {
          const related = [];
          snapshot.forEach(doc => {
            if (String(doc.id) !== String(item.id)) related.push({ id: doc.id, ...doc.data() });
          });
          if (related.length === 0) {
            simGrid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--text-muted);font-size:0.85rem;padding:20px">No similar products found</div>`;
          } else {
            simGrid.innerHTML = related.slice(0, 6).map(r => {
              const rImages = r.images || (r.image ? [r.image] : []);
              const rMainImg = rImages[0];
              const rCatEmoji = { Electronics: '📱', Clothing: '👗', Books: '📚', Sports: '🏋️', Furniture: '🪑', Other: '🎸' }[r.category] || '📦';
              const rFav = (JSON.parse(localStorage.getItem('mp_favorites') || '[]')).includes(String(r.id));
              return `
                <a href="listing-detail.html?id=${r.id}" class="similar-card">
                  ${rMainImg
                    ? `<img class="similar-card-img" src="${rMainImg}" alt="${r.title}" loading="lazy">`
                    : `<div class="similar-card-placeholder" style="background:${r.gradient || 'linear-gradient(135deg,#1c2333,#2d3a4e)'}">${rCatEmoji}</div>`}
                  <div class="similar-card-body">
                    <div class="similar-card-title">${r.title}</div>
                    <div class="similar-card-row">
                      <span class="similar-card-price">${r.currency || 'NPR '}${(r.price || 0).toLocaleString()}</span>
                      <button class="btn-sim-save" onclick="event.preventDefault();toggleFav(event,'${r.id}')" title="Save">${rFav ? '❤️' : '🤍'}</button>
                    </div>
                    <div style="margin-top:5px">
                      <span class="badge ${conditionBadgeClass(r.condition)}" style="font-size:0.62rem">${r.condition}</span>
                    </div>
                  </div>
                </a>`;
            }).join('');
          }
        })
        .catch(() => {
          simGrid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--text-muted);font-size:0.85rem;padding:20px">No similar products found</div>`;
        });
    } else if (simGrid) {
      simGrid.innerHTML = `<div style="grid-column:1/-1;text-align:center;color:var(--text-muted);font-size:0.85rem;padding:20px">No similar products found</div>`;
    }

    document.querySelectorAll('.reveal').forEach(el => {
      if (typeof revealObserver !== 'undefined') revealObserver.observe(el);
      else el.classList.add('visible');
    });

    loadSellerReviews(item.seller);
  }

  init();

  /* ── Helpers ─────────────────────────────────────────────── */
  function conditionBadgeClass(c) {
    return { New: 'badge-new', 'Like New': 'badge-like-new', Used: 'badge-used', 'For Parts': 'badge-for-parts' }[c] || 'badge-used';
  }

  window.switchDetailTab = function (tabId, btn) {
    document.querySelectorAll('.detail-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    if (btn) btn.classList.add('active');
    const content = document.getElementById('tab-' + tabId);
    if (content) content.classList.add('active');
  };

  window.toggleDetailFav = function (id) {
    let favs = JSON.parse(localStorage.getItem('mp_favorites') || '[]');
    const stringId = String(id);
    const btn = document.getElementById('detail-fav-btn');
    if (favs.includes(stringId)) {
      favs = favs.filter(f => f !== stringId);
      if (btn) btn.innerHTML = '🔖 Save';
      showToast('Removed from favorites', 'info');
    } else {
      favs.push(stringId);
      if (btn) btn.innerHTML = '❤️ Saved';
      showToast('Saved to favorites!', 'success');
    }
    localStorage.setItem('mp_favorites', JSON.stringify(favs));
  };

  window.contactSeller = function (sellerName, itemTitle, phone) {
    if (!phone) {
      showToast(`This seller hasn't provided a contact number yet.`, 'info');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    const message = encodeURIComponent(`Hi ${sellerName}, I'm interested in your "${itemTitle}" listed on Trove.`);
    showToast(`Opening WhatsApp to contact ${sellerName}… 🚀`, 'success');
    setTimeout(() => window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank'), 800);
  };

  let currentListingIdForOffer = null;
  window.openOfferModal = function (title, currency, price, listingId) {
    if (typeof requireVerification === 'function' && sessionStorage.getItem('trove_verified') !== 'true') {
      requireVerification('offer-modal');
      return;
    }
    currentListingIdForOffer = listingId;
    const hint = document.getElementById('offer-hint');
    if (hint) hint.textContent = `Listed at ${currency}${price.toLocaleString()} — suggest a fair price`;
    openModal('offer-modal');
  };

  window.submitOffer = function () {
    const price = document.getElementById('offer-price')?.value;
    const message = document.getElementById('offer-msg')?.value.trim();
    if (!price || parseFloat(price) <= 0) { showToast('Please enter a valid offer amount.', 'warning'); return; }
    if (!window.db) { showToast('System synchronizing, please try again...', 'warning'); return; }

    const troveUser = window.getTroveUser ? window.getTroveUser() : null;
    const avatarColors = ['#10b981','#3b82f6','#8b5cf6','#f59e0b','#f43f5e','#ec4899'];
    const userName = troveUser?.name || troveUser?.email?.split('@')[0] || 'Anonymous';
    const userInitial = userName.charAt(0).toUpperCase();
    const userColor = avatarColors[userInitial.charCodeAt(0) % avatarColors.length];

    window.db.collection('listings').doc(currentListingIdForOffer).collection('offers').add({
      amount: parseFloat(price),
      message: message || 'No message provided.',
      timestamp: firebase.firestore.FieldValue.serverTimestamp(),
      user: { name: userName, initials: userInitial, color: userColor },
      isVerified: true
    }).then(() => {
      closeModal('offer-modal');
      showToast('Offer sent and posted publicly! 🤝', 'success');
      document.getElementById('offer-price').value = '';
      document.getElementById('offer-msg').value = '';
    }).catch(err => {
      console.error('Error submitting offer:', err);
      showToast('Failed to post offer. Please try again.', 'error');
    });
  };

  async function initOffers(listingId) {
    const listContainer = document.getElementById('offers-list');
    if (!listContainer) return;

    let attempts = 0;
    while (!window.db && attempts < 10) {
      await new Promise(r => setTimeout(r, 500));
      attempts++;
    }

    if (!window.db) {
      listContainer.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:20px">Offline or connecting…</p>';
      return;
    }

    window.db.collection('listings').doc(listingId).collection('offers').orderBy('timestamp', 'desc')
      .onSnapshot(snapshot => {
        if (snapshot.empty) {
          listContainer.innerHTML = `
            <div class="empty-offers">
              <div style="font-size:2rem;margin-bottom:10px">💬</div>
              <p>No offers yet. Be the first to make an offer!</p>
            </div>`;
          return;
        }
        listContainer.innerHTML = snapshot.docs.map(doc => {
          const data = doc.data();
          const timeStr = data.timestamp
            ? new Date(data.timestamp.seconds * 1000).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
            : 'Pending…';
          return `
            <div class="offer-item">
              <div class="offer-avatar" style="background:${data.user.color}">${data.user.initials}</div>
              <div class="offer-content">
                <div class="offer-user-row">
                  <span class="offer-username">${data.user.name}</span>
                  ${data.isVerified ? '<span class="offer-verified-badge">Verified</span>' : ''}
                  <span class="offer-time">${timeStr}</span>
                </div>
                <div class="offer-amount">NPR ${data.amount.toLocaleString()}</div>
                <div class="offer-message">${data.message}</div>
              </div>
            </div>`;
        }).join('');
      }, err => {
        console.error('Offers sync error:', err);
        listContainer.innerHTML = '<p style="text-align:center;color:var(--accent-rose)">Failed to load offers.</p>';
      });
  }

  window.switchMainImage = function (src, el) {
    const mainImg = document.getElementById('main-detail-img');
    if (mainImg) mainImg.src = src;
    document.querySelectorAll('.thumb-item').forEach(t => t.classList.remove('active'));
    if (el) el.classList.add('active');
  };

  window.shareItem = function () {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(location.href).then(() => showToast('Link copied to clipboard! 🔗', 'success'));
    } else {
      showToast('Link: ' + location.href, 'info');
    }
  };

  /* ── Review system ─────────────────────────────────────── */
  const STAR_LABELS = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];
  let _selectedStar = 0;
  let _currentReviewSeller = '';

  function reviewKey(seller) {
    return 'trove_reviews_' + seller.toLowerCase().replace(/\s+/g, '_');
  }

  function getReviews(seller) {
    return JSON.parse(localStorage.getItem(reviewKey(seller)) || '[]');
  }

  function loadSellerReviews(seller) {
    const reviews = getReviews(seller);
    const starsEl = document.getElementById('seller-stars');
    const countEl = document.getElementById('seller-review-count');
    if (!starsEl || !countEl) return;

    if (reviews.length === 0) {
      countEl.textContent = 'No reviews yet';
      return;
    }

    const avg = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
    const rounded = Math.round(avg * 10) / 10;
    const filled = Math.round(avg);

    starsEl.querySelectorAll('.s').forEach((s, i) => {
      s.classList.toggle('filled', i < filled);
      s.textContent = i < filled ? '★' : '☆';
    });
    countEl.textContent = `${rounded} · ${reviews.length} review${reviews.length > 1 ? 's' : ''}`;
  }

  window.openReviewModal = function (seller) {
    _currentReviewSeller = seller;
    _selectedStar = 0;
    document.getElementById('review-seller-name').textContent = seller;
    document.getElementById('review-text').value = '';
    document.getElementById('star-label').textContent = 'Tap a star to rate';
    document.querySelectorAll('#review-star-picker .sp-star').forEach(s => s.classList.remove('lit'));

    const reviews = getReviews(seller);
    const existingEl = document.getElementById('existing-reviews');
    if (existingEl) {
      if (reviews.length === 0) {
        existingEl.innerHTML = '';
      } else {
        existingEl.innerHTML = `
          <div style="border-top:1px solid var(--border);margin-top:20px;padding-top:16px">
            <div style="font-size:0.82rem;font-weight:600;color:var(--text-secondary);margin-bottom:10px">${reviews.length} Review${reviews.length > 1 ? 's' : ''}</div>
            <div class="review-list">
              ${reviews.slice().reverse().map(r => `
                <div class="review-item">
                  <div class="review-item-header">
                    <span class="review-item-stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>
                    <span class="review-item-date">${new Date(r.ts).toLocaleDateString(undefined, { month:'short', day:'numeric', year:'numeric' })}</span>
                  </div>
                  ${r.text ? `<div class="review-item-text">${r.text}</div>` : ''}
                </div>`).join('')}
            </div>
          </div>`;
      }
    }

    openModal('review-modal');
  };

  window.hoverStar = function (n) {
    document.querySelectorAll('#review-star-picker .sp-star').forEach((s, i) => {
      s.classList.toggle('lit', i < n);
    });
    document.getElementById('star-label').textContent = STAR_LABELS[n];
  };

  window.resetStars = function () {
    document.querySelectorAll('#review-star-picker .sp-star').forEach((s, i) => {
      s.classList.toggle('lit', i < _selectedStar);
    });
    document.getElementById('star-label').textContent = _selectedStar ? STAR_LABELS[_selectedStar] : 'Tap a star to rate';
  };

  window.selectStar = function (n) {
    _selectedStar = n;
    resetStars();
  };

  window.submitReview = function () {
    if (_selectedStar === 0) {
      showToast('Please select a star rating first.', 'warning');
      return;
    }
    const text = (document.getElementById('review-text')?.value || '').trim();
    const reviews = getReviews(_currentReviewSeller);
    reviews.push({ rating: _selectedStar, text, ts: Date.now() });
    localStorage.setItem(reviewKey(_currentReviewSeller), JSON.stringify(reviews));
    closeModal('review-modal');
    loadSellerReviews(_currentReviewSeller);
    showToast('Review posted! Thanks for your feedback. ⭐', 'success');
  };

})();
