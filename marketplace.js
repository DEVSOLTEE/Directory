/* ============================================================
   MARKETPLACE.JS — Listings data, rendering, filters, form
   ============================================================ */

let filteredListings = [];
let activeCategory = 'All';
let activeCondition = 'All';
let searchQuery = '';
let favorites = JSON.parse(localStorage.getItem('mp_favorites') || '[]');

// ─── Local storage fallback helpers ──────────────────────
function getLocalListings() {
    return JSON.parse(localStorage.getItem('trove_local_listings') || '[]');
}
function saveListingLocally(listing) {
    const local = getLocalListings();
    const localListing = {
        ...listing,
        id: 'local_' + Date.now(),
        createdAt: { seconds: Math.floor(Date.now() / 1000) }
    };
    local.unshift(localListing);
    localStorage.setItem('trove_local_listings', JSON.stringify(local));
    return localListing;
}

// ─── Firestore Sync ───────────────────────────────────────
function initFirestoreListings() {
    // Show any localStorage listings immediately while Firestore loads
    const localOnly = new Map();
    getLocalListings().forEach(l => localOnly.set(String(l.id), l));
    window.allMarketplaceListings = Array.from(localOnly.values());
    applyFilters();

    // Merge: localStorage first (lower priority), Firestore second (wins)
    function mergeAndRender(firestoreListings) {
        const allListingsMap = new Map();
        getLocalListings().forEach(l => allListingsMap.set(String(l.id), l));
        firestoreListings.forEach(l => allListingsMap.set(String(l.id), l));
        window.allMarketplaceListings = Array.from(allListingsMap.values()).sort((a, b) => {
            const tA = a.createdAt ? (a.createdAt.seconds || a.createdAt._seconds || 0) : 0;
            const tB = b.createdAt ? (b.createdAt.seconds || b.createdAt._seconds || 0) : 0;
            return tB - tA;
        });
        applyFilters();
        renderFeaturedStrip();
    }

    window.db.collection("listings").orderBy("createdAt", "desc")
        .onSnapshot((snapshot) => {
            const firestoreListings = [];
            snapshot.forEach(doc => firestoreListings.push({ id: doc.id, ...doc.data() }));
            mergeAndRender(firestoreListings);
        }, (err) => {
            console.error("Firestore read error:", err.code, err.message);
            if (err.code === 'permission-denied') {
                showToast('⚠️ Database permission error — listings may not be visible to others. Check Firestore security rules.', 'error', 8000);
            }
            mergeAndRender([]);
        });
}
initFirestoreListings();

// ─── Render Listings ───────────────────────────────────────
function conditionBadgeClass(c) {
    return { 'New': 'badge-new', 'Like New': 'badge-like-new', 'Used': 'badge-used', 'For Parts': 'badge-for-parts' }[c] || 'badge-used';
}

function renderListings(list) {
    const grid = document.getElementById('listings-grid');
    const countEl = document.getElementById('results-count');
    if (!grid) return;

    if (countEl) countEl.innerHTML = `Showing <strong>${list.length}</strong> listings`;

    if (list.length === 0) {
        const isFiltered = activeCategory !== 'All' || activeCondition !== 'All' || searchQuery;
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <div class="icon">${isFiltered ? '🔍' : '🛍️'}</div>
      <h3>${isFiltered ? 'No listings found' : 'No listings yet'}</h3>
      <p>${isFiltered ? 'Try adjusting your filters or search term.' : 'Be the first to post something for sale!'}</p>
    </div>`;
        return;
    }

    grid.innerHTML = list.map(item => {
        const isFav = favorites.includes(String(item.id));
        const images = item.images || (item.image ? [item.image] : []);
        const mainImg = images[0] || null;

        const imgContent = mainImg
            ? `<img src="${mainImg}" alt="${item.title}" loading="lazy">`
            : `<div style="width:100%;height:100%;background:${item.gradient};display:flex;align-items:center;justify-content:center;font-size:3rem;">
          ${{ 'Electronics': '📱', 'Clothing': '👗', 'Books': '📚', 'Sports': '🏋️', 'Furniture': '🪑', 'Other': '🎸' }[item.category] || '📦'}
        </div>`;
        return `
    <a href="listing-detail.html?id=${item.id}" class="listing-card reveal" id="listing-${item.id}" style="text-decoration:none; color:inherit; display:block;">
      <div class="listing-img-wrap">
        ${imgContent}
        <div class="listing-badges">
          <span class="badge ${conditionBadgeClass(item.condition)}">${item.condition}</span>
          ${item.featured ? '<span class="badge badge-feature">Featured</span>' : ''}
        </div>
        <button class="btn-fav ${isFav ? 'active' : ''}" onclick="toggleFav(event, '${item.id}')" aria-label="Favorite" title="${isFav ? 'Remove from favorites' : 'Add to favorites'}">
          ${isFav ? '❤️' : '🤍'}
        </button>
      </div>
      <div class="listing-body">
        <div class="listing-category">${item.category}</div>
        <div class="listing-title">${item.title}</div>
        <div class="listing-desc">${item.desc}</div>
        <div class="listing-footer">
          <div class="listing-price"><span class="currency">${item.currency}</span>${item.price.toLocaleString()}</div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:2px">
            <div class="seller-info">
              <div class="seller-avatar" style="background:${item.sellerColor}">${item.sellerInitial}</div>
              <span class="seller-name">${item.seller}</span>
            </div>
            <span class="listing-time">${item.time}</span>
          </div>
        </div>
      </div>
    </a>`;
    }).join('');

    // Re-observe new elements for scroll reveal
    document.querySelectorAll('.listing-card.reveal').forEach(el => {
        if (typeof revealObserver !== 'undefined') revealObserver.observe(el);
        else el.classList.add('visible');
    });
}

// ─── Filter & Search ─────────────────────────────────────
function applyFilters() {
    const dataSource = window.allMarketplaceListings || [];
    filteredListings = dataSource.filter(item => {
        const matchCat = activeCategory === 'All' || item.category === activeCategory;
        const matchCond = activeCondition === 'All' || item.condition === activeCondition;
        const matchSearch = !searchQuery ||
            item.title.toLowerCase().includes(searchQuery) ||
            item.desc.toLowerCase().includes(searchQuery) ||
            item.category.toLowerCase().includes(searchQuery) ||
            item.seller.toLowerCase().includes(searchQuery);
        return matchCat && matchCond && matchSearch;
    });
    renderListings(filteredListings);
}

// Category chips
document.querySelectorAll('#category-chips .chip').forEach(chip => {
    chip.addEventListener('click', () => {
        document.querySelectorAll('#category-chips .chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        activeCategory = chip.dataset.cat;
        applyFilters();
    });
});

// Condition select
document.getElementById('condition-filter')?.addEventListener('change', e => {
    activeCondition = e.target.value;
    applyFilters();
});

// Search
document.getElementById('search-input')?.addEventListener('input', e => {
    searchQuery = e.target.value.trim().toLowerCase();
    applyFilters();
});

// ─── Favorites ────────────────────────────────────────────
function toggleFav(e, id) {
    e.stopPropagation();
    const btn = e.currentTarget;
    const stringId = String(id);
    if (favorites.includes(stringId)) {
        favorites = favorites.filter(f => f !== stringId);
        btn.classList.remove('active');
        btn.innerHTML = '🤍';
        showToast('Removed from favorites', 'info');
    } else {
        favorites.push(stringId);
        btn.classList.add('active');
        btn.innerHTML = '❤️';
        showToast('Added to favorites!', 'success');
    }
    localStorage.setItem('mp_favorites', JSON.stringify(favorites));
}
window.toggleFav = toggleFav;

// ─── View Listing ─────────────────────────────────────────
function viewListing(id) {
    location.href = `listing-detail.html?id=${id}`;
}
window.viewListing = viewListing;

// ─── Post Listing Form ────────────────────────────────────
const postForm = document.getElementById('post-listing-form');
if (postForm) {
    setupImageUpload('listing-image-input', 'listing-image-preview');

    // Clickable upload area
    document.getElementById('upload-area')?.addEventListener('click', () => {
        document.getElementById('listing-image-input')?.click();
    });

    postForm.addEventListener('submit', e => {
        e.preventDefault();
        const form = e.target;
        const title = form.querySelector('#l-title').value.trim();
        const price = parseFloat(form.querySelector('#l-price').value);
        const category = form.querySelector('#l-category').value;
        const condition = form.querySelector('#l-condition').value;
        const desc = form.querySelector('#l-desc').value.trim();
        const phone = form.querySelector('#l-phone')?.value.trim();

        if (!title || !price || !category || !condition || !phone) {
            showToast('Please fill in all required fields.', 'warning');
            return;
        }

        const imgPreviewEls = document.querySelectorAll('#listing-image-preview img');
        const images = Array.from(imgPreviewEls).map(img => img.src);

        // Save to Firestore
        const troveUser = window.getTroveUser ? window.getTroveUser() : null;
        const sellerName = troveUser?.name || troveUser?.email?.split('@')[0] || 'Anonymous';
        const sellerInitial = sellerName.charAt(0).toUpperCase();
        const avatarColors = ['#10b981','#3b82f6','#8b5cf6','#f59e0b','#f43f5e','#ec4899'];
        const sellerColor = avatarColors[sellerInitial.charCodeAt(0) % avatarColors.length];

        const newListing = {
            title, category, condition,
            price, currency: 'NPR ', desc,
            images: images,
            image: images[0] || null,
            gradient: 'linear-gradient(135deg, #1c2333, #2d3a4e)',
            seller: sellerName, sellerInitial, sellerColor,
            time: 'Just now', featured: false, phone: phone,
            postedBy: troveUser?.uid || null,
            createdAt: { seconds: Math.floor(Date.now() / 1000) }
        };

        const publishListing = (listing) => {
            const saved = saveListingLocally(listing);
            // Merge into live view immediately
            if (!window.allMarketplaceListings) window.allMarketplaceListings = [...LISTINGS];
            window.allMarketplaceListings.unshift(saved);
            closeModal('post-listing-modal');
            form.reset();
            document.getElementById('listing-image-preview').innerHTML = '';
            applyFilters();
            renderFeaturedStrip();
            showToast(`🎉 "${title}" listed successfully!`, 'success');
        };

        if (window.db) {
            const { createdAt, ...listingWithoutServerTs } = newListing;
            window.db.collection("listings").add({
                ...listingWithoutServerTs,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            })
                .then(() => {
                    closeModal('post-listing-modal');
                    form.reset();
                    document.getElementById('listing-image-preview').innerHTML = '';
                    showToast(`🎉 "${title}" listed! It's now live for everyone.`, 'success');
                })
                .catch(error => {
                    console.error("Firestore write failed:", error.code, error.message);
                    if (error.code === 'permission-denied') {
                        showToast('Could not save listing — please log in and try again.', 'error');
                    } else if (error.message?.includes('exceeds') || error.message?.includes('size')) {
                        showToast('Listing too large. Try removing some photos and resubmitting.', 'warning');
                    } else {
                        // Network / unknown — fall back to local and warn clearly
                        showToast('No internet connection — listing saved locally only. It won\'t be visible to others until you reconnect and repost.', 'warning', 6000);
                        publishListing(newListing);
                    }
                });
        } else {
            showToast('Still connecting to server, please wait a moment and try again.', 'warning');
        }
    });
}

// ─── Featured Strip (index.html) ─────────────────────────
function renderFeaturedStrip() {
    const featuredStrip = document.getElementById('featured-strip');
    if (!featuredStrip) return;

    const dataSource = window.allMarketplaceListings || [];
    const featured = dataSource.filter(l => l.featured).slice(0, 6);
    const display = featured.length > 0 ? featured : dataSource.slice(0, 6);

    if (display.length === 0) {
        featuredStrip.innerHTML = '';
        const section = featuredStrip.closest('section');
        if (section) section.style.display = 'none';
        return;
    }
    const section = featuredStrip.closest('section');
    if (section) section.style.display = '';

    featuredStrip.innerHTML = display.map(item => {
        const imgContent = item.image
            ? `<img src="${item.image}" alt="${item.title}">`
            : `<div style="height:120px;background:${item.gradient};display:flex;align-items:center;justify-content:center;font-size:2rem;">
          ${{ 'Electronics': '📱', 'Clothing': '👗', 'Books': '📚', 'Sports': '🏋️', 'Other': '🎸' }[item.category] || '📦'}
        </div>`;
        return `<div class="featured-mini" onclick="location.href='marketplace.html'" style="cursor:pointer">
      ${imgContent}
      <div class="featured-mini-body">
        <div class="title">${item.title}</div>
        <div class="price">${item.currency}${item.price.toLocaleString()}</div>
      </div>
    </div>`;
    }).join('');
}
renderFeaturedStrip();

// ─── Init ─────────────────────────────────────────────────
const _initGrid = document.getElementById('listings-grid');
if (_initGrid) _initGrid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--text-muted)"><div class="loading-spinner"></div></div>';

// Handle direct link actions (e.g. from Home page "Sell Now")
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.get('action') === 'post') {
    setTimeout(() => {
        if (typeof requireVerification === 'function') {
            requireVerification('post-listing-modal');
        }
    }, 500);
}
