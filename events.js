/* ============================================================
   EVENTS.JS — Events data, rendering, RSVP, filters, form
   ============================================================ */

let filteredEvents = [];
let activeCat = 'All';
let rsvps = JSON.parse(localStorage.getItem('ev_rsvps') || '[]');
let eventSearch = '';

// ─── Local storage fallback helpers ──────────────────────
function getLocalEvents() {
    return JSON.parse(localStorage.getItem('trove_local_events') || '[]');
}
function saveEventLocally(ev) {
    const local = getLocalEvents();
    const localEvent = {
        ...ev,
        id: 'local_' + Date.now(),
        createdAt: { seconds: Math.floor(Date.now() / 1000) }
    };
    local.unshift(localEvent);
    localStorage.setItem('trove_local_events', JSON.stringify(local));
    return localEvent;
}

// ─── Firestore Sync ───────────────────────────────────────
async function initFirestoreEvents() {
    if (!window.db) {
        setTimeout(initFirestoreEvents, 200);
        return;
    }
    // Pre-load local events immediately
    const localOnly = new Map();
    getLocalEvents().forEach(e => localOnly.set(String(e.id), e));
    window.allEventsData = Array.from(localOnly.values());
    filterEvents();

    window.db.collection("events").orderBy("createdAt", "desc")
        .onSnapshot((querySnapshot) => {
            const firestoreEvents = [];
            querySnapshot.forEach((doc) => {
                firestoreEvents.push({ id: doc.id, ...doc.data() });
            });
            mergeAndRenderEvents(firestoreEvents);
        }, (err) => {
            console.warn("Firestore unavailable, using local data only:", err.message);
            mergeAndRenderEvents([]);
        });

    function mergeAndRenderEvents(firestoreEvents) {
        const allEventsMap = new Map();
        firestoreEvents.forEach(e => allEventsMap.set(String(e.id), e));
        getLocalEvents().forEach(e => allEventsMap.set(String(e.id), e));
        const merged = Array.from(allEventsMap.values()).sort((a, b) => new Date(b.date) - new Date(a.date));
        window.allEventsData = merged;
        filterEvents();
        renderUpcomingStrip();
    }
}
initFirestoreEvents();

const catColors = {
    'Trekking': 'cat-trekking', 'Sports': 'cat-sports',
    'Social': 'cat-social', 'Workshop': 'cat-workshop',
    'Food': 'cat-food', 'Music': 'cat-music', 'Art': 'cat-art'
};

// ─── Render Events ───────────────────────────────────────
function renderEvents(list) {
    const grid = document.getElementById('events-grid');
    const countEl = document.getElementById('events-count');
    if (!grid) return;
    if (countEl) countEl.innerHTML = `<strong>${list.length}</strong> events found`;

    if (list.length === 0) {
        const isFiltered = activeCat !== 'All' || eventSearch;
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <div class="icon">🗓️</div>
      <h3>${isFiltered ? 'No events found' : 'No events yet'}</h3>
      <p>${isFiltered ? 'Try different filters.' : 'Be the first to create an event!'}</p>
    </div>`;
        return;
    }

    grid.innerHTML = list.map(ev => {
        const joined = rsvps.includes(String(ev.id));
        const spotsLeft = ev.capacity - ev.attendees;
        const pct = Math.round((ev.attendees / ev.capacity) * 100);
        const imgContent = ev.image
            ? `<img src="${ev.image}" alt="${ev.title}" loading="lazy">`
            : `<div style="width:100%;height:100%;background:${ev.gradient};display:flex;align-items:center;justify-content:center;font-size:4rem;">${ev.emoji}</div>`;

        // Mini avatar stack (random)
        const avatarColors = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#f43f5e', '#ec4899'];
        const avatars = Array.from({ length: Math.min(3, ev.attendees) }, (_, i) =>
            `<div class="av" style="background:${avatarColors[i % avatarColors.length]}">${String.fromCharCode(65 + i)}</div>`
        ).join('');

        return `
    <article class="event-card reveal" id="event-${ev.id}">
      <div class="event-img-wrap">
        ${imgContent}
        <div class="event-date-badge">
          <div class="day">${ev.day}</div>
          <div class="month">${ev.month}</div>
        </div>
        <span class="event-category-badge ${catColors[ev.category] || 'cat-social'}">${ev.category}</span>
      </div>
      <div class="event-body">
        <div class="event-title">${ev.title}</div>
        <div class="event-meta">
          <div class="event-meta-item"><span class="icon">📍</span>${ev.location}</div>
          <div class="event-meta-item"><span class="icon">🕐</span>${ev.time}</div>
          <div class="event-meta-item"><span class="icon">👤</span>Hosted by <strong style="color:var(--text-primary);margin-left:3px">${ev.host}</strong></div>
        </div>
        <div class="event-desc">${ev.desc}</div>
        <div style="margin-top:8px">
          <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--text-muted);margin-bottom:5px">
            <span id="count-label-${ev.id}"><strong id="count-${ev.id}" style="color:var(--text-primary)">${ev.attendees}</strong> going</span>
            <span>${spotsLeft > 0 ? spotsLeft + ' spots left' : '🔴 Full'}</span>
          </div>
          <div style="height:4px;background:rgba(255,255,255,0.08);border-radius:2px;overflow:hidden">
            <div style="width:${pct}%;height:100%;background:linear-gradient(90deg,var(--accent-green),var(--accent-amber));border-radius:2px"></div>
          </div>
        </div>
        <div class="event-footer">
          <div class="attendees-info">
            <div class="attendee-avatars">${avatars}</div>
            <span class="attendee-count" style="color:var(--text-muted);font-size:0.78rem">+${Math.max(0, ev.attendees - 3)} more</span>
          </div>
          <button class="btn-rsvp ${joined ? 'joined' : ''}" id="rsvp-${ev.id}" onclick="toggleRSVP('${ev.id}')" ${spotsLeft <= 0 && !joined ? 'disabled style="opacity:0.5;cursor:not-allowed"' : ''}>
            ${joined ? '✅ Joined' : (spotsLeft > 0 ? 'RSVP →' : 'Full')}
          </button>
        </div>
      </div>
    </article>`;
    }).join('');

    document.querySelectorAll('.event-card.reveal').forEach(el => {
        if (typeof revealObserver !== 'undefined') revealObserver.observe(el);
        else el.classList.add('visible');
    });
}

// ─── RSVP ─────────────────────────────────────────────────
function toggleRSVP(id) {
    if (sessionStorage.getItem('trove_verified') !== 'true') {
        if (typeof window.openLoginModal === 'function') window.openLoginModal();
        else showToast('Please log in to RSVP for events.', 'info');
        return;
    }
    const dataSource = window.allEventsData || EVENTS;
    const ev = dataSource.find(e => String(e.id) === String(id));
    if (!ev) return;
    const btn = document.getElementById(`rsvp-${id}`);
    const countEl = document.getElementById(`count-${id}`);
    const stringId = String(id);

    if (rsvps.includes(stringId)) {
        rsvps = rsvps.filter(r => r !== stringId);
        ev.attendees = Math.max(0, ev.attendees - 1);
        if (btn) { btn.classList.remove('joined'); btn.textContent = 'RSVP →'; }

        // Update Firestore if it's a Firestore event
        if (window.db && stringId.length > 10) {
            window.db.collection("events").doc(stringId).update({
                attendees: firebase.firestore.FieldValue.increment(-1)
            });
        }
        showToast('You left the event.', 'info');
    } else {
        if (ev.attendees >= ev.capacity) { showToast('This event is full!', 'warning'); return; }
        rsvps.push(stringId);
        ev.attendees += 1;
        if (btn) { btn.classList.add('joined'); btn.textContent = '✅ Joined'; }

        // Update Firestore if it's a Firestore event
        if (window.db && stringId.length > 10) {
            window.db.collection("events").doc(stringId).update({
                attendees: firebase.firestore.FieldValue.increment(1)
            });
        }
        showToast(`🎉 You're going to "${ev.title}"!`, 'success');
    }
    if (countEl) countEl.textContent = ev.attendees;
    localStorage.setItem('ev_rsvps', JSON.stringify(rsvps));
}
window.toggleRSVP = toggleRSVP;

// ─── Filters ─────────────────────────────────────────────
function filterEvents() {
    const dataSource = window.allEventsData || [];
    filteredEvents = dataSource.filter(ev => {
        const matchCat = activeCat === 'All' || ev.category === activeCat;
        const matchSearch = !eventSearch ||
            ev.title.toLowerCase().includes(eventSearch) ||
            ev.location.toLowerCase().includes(eventSearch) ||
            ev.desc.toLowerCase().includes(eventSearch) ||
            ev.host.toLowerCase().includes(eventSearch);
        return matchCat && matchSearch;
    });
    renderEvents(filteredEvents);
}

document.querySelectorAll('#ev-cat-chips .chip').forEach(chip => {
    chip.addEventListener('click', () => {
        document.querySelectorAll('#ev-cat-chips .chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        activeCat = chip.dataset.cat;
        filterEvents();
    });
});

document.getElementById('ev-search')?.addEventListener('input', e => {
    eventSearch = e.target.value.trim().toLowerCase();
    filterEvents();
});

// ─── Create Event Form ────────────────────────────────────
const createForm = document.getElementById('create-event-form');
if (createForm) {
    createForm.addEventListener('submit', e => {
        e.preventDefault();
        const form = e.target;
        const title = form.querySelector('#ev-title').value.trim();
        const location = form.querySelector('#ev-location').value.trim();
        const date = form.querySelector('#ev-date').value;
        const time = form.querySelector('#ev-time').value;
        const category = form.querySelector('#ev-category').value;
        const capacity = parseInt(form.querySelector('#ev-capacity').value) || 20;
        const desc = form.querySelector('#ev-desc').value.trim();

        if (!title || !location || !date || !category) {
            showToast('Please fill in all required fields.', 'warning');
            return;
        }

        const d = new Date(date);
        const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
        const emojis = { 'Trekking': '🏔️', 'Sports': '⚽', 'Social': '🥂', 'Workshop': '🛠️', 'Food': '🍽️', 'Music': '🎵', 'Art': '🎨' };

        const troveUser = window.getTroveUser ? window.getTroveUser() : null;
        const hostName = troveUser?.name || troveUser?.email?.split('@')[0] || 'Anonymous';
        const hostInitial = hostName.charAt(0).toUpperCase();
        const avatarColors = ['#10b981','#3b82f6','#8b5cf6','#f59e0b','#f43f5e','#ec4899'];
        const hostColor = avatarColors[hostInitial.charCodeAt(0) % avatarColors.length];

        const newEvent = {
            title, category,
            day: String(d.getDate()).padStart(2, '0'),
            month: months[d.getMonth()],
            date,
            location, time: time || 'TBD',
            capacity, attendees: 1,
            desc,
            image: null,
            gradient: 'linear-gradient(135deg, #1c2333, #2d3a4e)',
            emoji: emojis[category] || '📅',
            host: hostName, hostInitial, hostColor,
            createdBy: troveUser?.uid || null,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        };

        const publishEvent = (ev) => {
            const saved = saveEventLocally(ev);
            if (!window.allEventsData) window.allEventsData = [...EVENTS];
            window.allEventsData.unshift(saved);
            rsvps.push(String(saved.id));
            localStorage.setItem('ev_rsvps', JSON.stringify(rsvps));
            closeModal('create-event-modal');
            form.reset();
            filterEvents();
            renderUpcomingStrip();
            showToast(`🎊 "${title}" is now live!`, 'success');
        };

        if (window.db) {
            const { createdAt, ...evWithoutTs } = newEvent;
            window.db.collection("events").add({
                ...evWithoutTs,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            })
                .then((docRef) => {
                    rsvps.push(docRef.id);
                    localStorage.setItem('ev_rsvps', JSON.stringify(rsvps));
                    closeModal('create-event-modal');
                    form.reset();
                    showToast(`🎊 "${title}" is now live!`, 'success');
                })
                .catch(error => {
                    console.warn("Firestore blocked, saving locally:", error.message);
                    publishEvent(newEvent);
                });
        } else {
            publishEvent(newEvent);
        }
    });
}

// ─── Upcoming events strip for index.html ────────────────
function renderUpcomingStrip() {
    const upcomingStrip = document.getElementById('upcoming-events-strip');
    if (!upcomingStrip) return;

    const dataSource = window.allEventsData || [];
    const upcoming = dataSource.slice(0, 4);

    if (upcoming.length === 0) {
        upcomingStrip.innerHTML = '';
        const section = upcomingStrip.closest('section');
        if (section) section.style.display = 'none';
        return;
    }
    const section = upcomingStrip.closest('section');
    if (section) section.style.display = '';

    upcomingStrip.innerHTML = upcoming.map(ev => {
        const imgContent = ev.image
            ? `<img src="${ev.image}" alt="${ev.title}" style="width:100%;height:100%;object-fit:cover;">`
            : `<div style="width:100%;height:100%;background:${ev.gradient};display:flex;align-items:center;justify-content:center;font-size:2.5rem;">${ev.emoji}</div>`;
        return `<div class="featured-mini" onclick="location.href='events.html'" style="cursor:pointer;width:220px">
      <div style="height:120px;overflow:hidden;">${imgContent}</div>
      <div class="featured-mini-body">
        <div class="title">${ev.title}</div>
        <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px">${ev.day} ${ev.month} · ${ev.location.split(',')[0]}</div>
      </div>
    </div>`;
    }).join('');
}
renderUpcomingStrip();

// ─── Init ─────────────────────────────────────────────────
const _initEvGrid = document.getElementById('events-grid');
if (_initEvGrid) _initEvGrid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:60px;color:var(--text-muted)"><div class="loading-spinner"></div></div>';
