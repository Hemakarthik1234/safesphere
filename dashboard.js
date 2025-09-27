/* ------------------------------
   Dashboard JavaScript
-------------------------------*/

// Global State & Elements
const initialState = {
    completedLessons: [],
    quizScores: [],
    activityLog: [],
    isLoggedIn: false,
    currentUser: null,
    users: {}, 
    lastKnownLocation: null,
    watchedVideos: [],           // store video ids marked as watched
    watchLaterVideos: [],        // store video ids saved for later
    scheduledDrills: [],         // {id, name, atISO, duration}
    emergencyContacts: {         // parent/guardian contacts for SOS
        parentPhone: "",
        parentWhatsapp: "",
        parentEmail: ""
    }
};

/* ------------------------------
   Admin / Teacher Dashboard
-------------------------------*/
function isAdminUser() {
    return appState.currentUser && (appState.currentUser.role === 'Teacher' || appState.currentUser.role === 'Admin' || appState.currentUser.role === 'teacher' || appState.currentUser.role === 'admin');
}

function openAdminUserModal(username) {
    const modal = document.getElementById('adminUserModal');
    const body = document.getElementById('adminUserModalBody');
    if (!modal || !body) return;
    const data = appState.users[username];
    if (!data) return;
    const s = data.state || { completedLessons: [], quizScores: [], activityLog: [] };
    const recent = (s.activityLog || []).slice(0, 10);
    const lessons = s.completedLessons || [];
    const quizzes = s.quizScores || [];
    body.innerHTML = `
        <h3 style="margin:0 0 8px 0;">${username} <small style="font-size:12px; color:var(--muted); font-weight:bold;">(${data.role})</small></h3>
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px,1fr)); gap:10px; margin:10px 0;">
            <div class="card" style="padding:10px;">
                <div style="font-size:12px; color:var(--muted); font-weight:bold;">Lessons Completed</div>
                <div style="font-weight:900; font-size:20px;">${lessons.length}</div>
            </div>
            <div class="card" style="padding:10px;">
                <div style="font-size:12px; color:var(--muted); font-weight:bold;">Quizzes Taken</div>
                <div style="font-weight:900; font-size:20px;">${quizzes.length}</div>
            </div>
        </div>
        <div class="card" style="padding:10px;">
            <h4 style="margin:0 0 8px 0;">Recent Activity</h4>
            ${recent.length ? `<ul style="margin:0; padding-left:18px;">${recent.map(a => `<li>${a.text || ''} <small style=\"color:var(--muted); font-weight:bold;\">(${a.date ? new Date(a.date).toLocaleString('en-IN') : ''})</small></li>`).join('')}</ul>` : '<div class="muted" style="font-weight:bold;">No activity</div>'}
        </div>
    `;
    modal.style.display = 'flex';
}

function closeAdminUserModal() {
    const modal = document.getElementById('adminUserModal');
    const body = document.getElementById('adminUserModalBody');
    if (body) body.innerHTML = '';
    if (modal) modal.style.display = 'none';
}

function renderAdmin() {
    if (!isAdminUser()) {
        showToast('Admin access only.');
        // Fallback to home when non-admin tries to access
        showSection('home');
        return;
    }

    // Overview cards
    const overview = document.getElementById('adminOverview');
    if (overview) {
        const totalUsers = Object.keys(appState.users || {}).length;
        const totalCourses = (typeof LESSONS !== 'undefined') ? LESSONS.length : 0;
        const totalVideos = ((typeof SAFETY_VIDEOS !== 'undefined') ? SAFETY_VIDEOS.length : 0) + ((typeof DRILL_VIDEOS !== 'undefined') ? DRILL_VIDEOS.length : 0);
        const totalScheduled = (appState.scheduledDrills || []).length;
        overview.innerHTML = [
            { label: 'Users', value: totalUsers, color: 'var(--primary)' },
            { label: 'Courses', value: totalCourses, color: 'var(--success)' },
            { label: 'Videos', value: totalVideos, color: 'var(--accent)' },
            { label: 'Scheduled Drills', value: totalScheduled, color: 'var(--danger)' }
        ].map(x => `
            <div style="text-align:center; padding:14px; background:#f8fafc; border-radius:10px;">
                <div style="font-size:2rem; font-weight:900; color:${x.color};">${x.value}</div>
                <div style="font-size:13px; color:var(--muted); font-weight:bold;">${x.label}</div>
            </div>
        `).join('');
    }

    // Bind search once
    const searchEl = document.getElementById('adminUserSearch');
    if (searchEl && !searchEl.dataset.bound) {
        searchEl.addEventListener('input', () => {
            adminUserQuery = searchEl.value.trim().toLowerCase();
            renderAdminUsers();
        });
        searchEl.dataset.bound = '1';
    }

    renderAdminUsers();
    renderAdminVideoStats();
    renderAdminDrills();
}

let adminUserQuery = '';

function renderAdminUsers() {
    const tbody = document.getElementById('adminUsersTable');
    if (!tbody) return;
    const entries = Object.entries(appState.users || {})
        .filter(([username]) => !adminUserQuery || username.toLowerCase().includes(adminUserQuery));

    // Update counters
    const totalUsers = Object.keys(appState.users || {}).length;
    const students = Object.values(appState.users || {}).filter(u => (u.role||'').toLowerCase() === 'student').length;
    const teachers = Object.values(appState.users || {}).filter(u => ['teacher','admin'].includes((u.role||'').toLowerCase())).length;
    const cUsers = document.getElementById('adminCountUsers');
    const cStud = document.getElementById('adminCountStudents');
    const cTeach = document.getElementById('adminCountTeachers');
    if (cUsers) cUsers.textContent = `Users: ${totalUsers}`;
    if (cStud) cStud.textContent = `Students: ${students}`;
    if (cTeach) cTeach.textContent = `Teachers: ${teachers}`;

    const rows = entries.map(([username, data]) => {
        const state = data.state || { completedLessons: [], quizScores: [], activityLog: [] };
        const last = (state.activityLog && state.activityLog[0]) ? new Date(state.activityLog[0].date).toLocaleString('en-IN') : '—';
        const quizzes = (state.quizScores || []).length;
        const lessons = (state.completedLessons || []).length;
        return `
            <tr onclick="openAdminUserModal('${username}')" style="cursor:pointer;">
                <td style="padding:8px; border-bottom:1px solid #f2f2f2; font-weight:900;">${username}</td>
                <td style="padding:8px; border-bottom:1px solid #f2f2f2;">${data.role}</td>
                <td style="padding:8px; border-bottom:1px solid #f2f2f2;">${lessons}</td>
                <td style="padding:8px; border-bottom:1px solid #f2f2f2;">${quizzes}</td>
                <td style="padding:8px; border-bottom:1px solid #f2f2f2;">${last}</td>
            </tr>
        `;
    });
    tbody.innerHTML = rows.join('') || '<tr><td colspan="5" style="padding:10px; color:var(--muted); font-weight:bold;">No users found.</td></tr>';
}

function renderAdminVideoStats() {
    const wrap = document.getElementById('adminVideoStats');
    if (!wrap) return;
    const saf = (typeof SAFETY_VIDEOS !== 'undefined') ? SAFETY_VIDEOS.length : 0;
    const dri = (typeof DRILL_VIDEOS !== 'undefined') ? DRILL_VIDEOS.length : 0;
    wrap.innerHTML = `
        <span class="badge" style="background:#eef; color:#335;">Safety: ${saf}</span>
        <span class="badge" style="background:#efe; color:#353;">Drills: ${dri}</span>
        <span class="badge" style="background:#ffe; color:#553;">Watched: ${appState.watchedVideos.length}</span>
        <span class="badge" style="background:#fee; color:#533;">Watch Later: ${appState.watchLaterVideos.length}</span>
    `;
}

function renderAdminDrills() {
    const wrap = document.getElementById('adminDrillsList');
    if (!wrap) return;
    if (!appState.scheduledDrills || appState.scheduledDrills.length === 0) {
        wrap.innerHTML = '<div class="muted" style="font-weight:bold;">No scheduled drills.</div>';
        return;
    }
    const items = [...appState.scheduledDrills].sort((a,b) => new Date(a.atISO) - new Date(b.atISO));
    wrap.innerHTML = items.map(d => `
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px; border:1px solid #eee; border-radius:8px;">
            <div>
                <div style="font-weight:900;">${d.name}</div>
                <div style="font-size:12px; color:var(--muted); font-weight:bold;">${new Date(d.atISO).toLocaleString()}</div>
            </div>
            <div style="display:flex; gap:8px;">
                <button class="btn btn-success" onclick="launchDrill('${d.name}', ${parseInt((d.duration||60),10)})">Start Now</button>
                <button class="btn" style="background:#fff;border:1px solid #eee;" onclick="cancelScheduledDrill('${d.id}')">Cancel</button>
            </div>
        </div>
    `).join('');
}

function adminExportVideoList() {
    let items = [];
    if (typeof SAFETY_VIDEOS !== 'undefined') items = items.concat(SAFETY_VIDEOS);
    if (typeof DRILL_VIDEOS !== 'undefined') items = items.concat(DRILL_VIDEOS);
    const rows = ['id,title,source,url'];
    items.forEach(v => rows.push([v.id, '"'+(v.title||'').replaceAll('"','""')+'"', v.source||'', v.url||''].join(',')));
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'video_library.csv';
    a.click();
}


// Load state and merge with initial state defaults
let appState = Object.assign({}, initialState, JSON.parse(localStorage.getItem('surakshaState') || '{}'));

if (!appState.users || typeof appState.users !== 'object') {
    appState.users = {};
}

/* ------------------------------
   Drill Scheduling (Reminders)
-------------------------------*/
let drillReminderTimer;

function scheduleDrillFromForm(e) {
    e.preventDefault();
    const name = document.getElementById('scheduleDrillName').value;
    const when = document.getElementById('scheduleDrillWhen').value; // datetime-local
    const duration = parseInt(document.getElementById('scheduleDrillDuration').value || '60', 10);
    if (!name || !when) {
        showToast('Please choose a drill and time.');
        return;
    }
    const atISO = new Date(when).toISOString();
    const id = 'sd_' + Math.random().toString(36).slice(2, 9);
    appState.scheduledDrills.push({ id, name, atISO, duration });
    addActivity(`Scheduled drill: ${name} at ${new Date(atISO).toLocaleString()}`);
    saveState();
    showToast('Drill scheduled. We will remind you.');
    renderScheduledDrills();
}

function renderScheduledDrills() {
    const wrap = document.getElementById('scheduledDrills');
    if (!wrap) return;
    if (!appState.scheduledDrills.length) {
        wrap.innerHTML = '<div class="muted" style="font-weight: bold;">No drills scheduled.</div>';
        return;
    }
    const items = [...appState.scheduledDrills].sort((a,b) => new Date(a.atISO) - new Date(b.atISO));
    wrap.innerHTML = items.map(d => `
        <div class="card" style="padding:12px; display:flex; align-items:center; justify-content:space-between; gap:8px;">
            <div>
                <div style="font-weight:900;">${d.name}</div>
                <div style="font-size:12px;color:var(--muted); font-weight: bold;">${new Date(d.atISO).toLocaleString()}</div>
            </div>
            <div style="display:flex; gap:8px;">
                <button class="btn btn-success" onclick="launchDrill('${d.name}', ${d.duration})">Start Now</button>
                <button class="btn" style="background:#fff;border:1px solid #eee;" onclick="cancelScheduledDrill('${d.id}')">Cancel</button>
            </div>
        </div>
    `).join('');
}

function cancelScheduledDrill(id) {
    const i = appState.scheduledDrills.findIndex(d => d.id === id);
    if (i !== -1) {
        const d = appState.scheduledDrills[i];
        appState.scheduledDrills.splice(i, 1);
        addActivity(`Cancelled scheduled drill: ${d.name}`);
        saveState();
        renderScheduledDrills();
        showToast('Scheduled drill canceled.');
    }
}

function startDrillReminderWatcher() {
    if (drillReminderTimer) clearInterval(drillReminderTimer);
    // Request Notification permission lazily
    if (window.Notification && Notification.permission === 'default') {
        Notification.requestPermission().catch(() => {});
    }
    drillReminderTimer = setInterval(() => {
        const now = Date.now();
        const due = appState.scheduledDrills.find(d => new Date(d.atISO).getTime() <= now && !d._fired);
        if (due) {
            due._fired = true;
            showToast(`Drill reminder: ${due.name}`);
            try {
                if (window.Notification && Notification.permission === 'granted') {
                    new Notification('Drill Reminder', { body: `${due.name} is due now.` });
                }
            } catch (_) {}
            // Offer quick start
            try { launchDrill(due.name, parseInt(due.duration||'60',10)); } catch (_) {}
            saveState();
        }
    }, 30000); // check every 30s
}

/* ------------------------------
   Watch Later Rendering (Home)
-------------------------------*/
function renderWatchLater() {
    const listEl = document.getElementById('watchLaterList');
    if (!listEl) return;
    const all = [...(typeof SAFETY_VIDEOS !== 'undefined' ? SAFETY_VIDEOS : []), ...(typeof DRILL_VIDEOS !== 'undefined' ? DRILL_VIDEOS : [])];
    const items = appState.watchLaterVideos
        .map(id => all.find(v => v.id === id))
        .filter(Boolean);
    if (items.length === 0) {
        listEl.innerHTML = 'No videos saved for later.';
        return;
    }
    listEl.innerHTML = items.map(v => `
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
            <div style="display:flex; align-items:center; gap:8px;">
                <img src="${v.thumb}" alt="thumb" style="width:56px; height:32px; object-fit:cover; border-radius:6px;">
                <span>${v.title}</span>
            </div>
            <div style="display:flex; gap:6px;">
                <button class="btn btn-primary" onclick="openVideoModal('${v.id}', '${escapeHtml(v.title)}', '${v.url}')">Play</button>
                <button class="btn" style="background:#fff;border:1px solid #eee;" onclick="toggleWatchLater('${v.id}')">Remove</button>
            </div>
        </div>
    `).join('');
}

// Utility: get normal watch URL from embed URL
function externalVideoUrl(embedUrl) {
    try {
        // Convert https://www.youtube.com/embed/VIDEOID -> https://www.youtube.com/watch?v=VIDEOID
        if (embedUrl.includes('/embed/')) {
            const id = embedUrl.split('/embed/')[1].split('?')[0];
            return `https://www.youtube.com/watch?v=${id}`;
        }
        return embedUrl;
    } catch (_) {
        return embedUrl;
    }
}

function markVideoWatched(id) {
    if (!appState.watchedVideos.includes(id)) {
        appState.watchedVideos.push(id);
        addActivity(`Marked video as watched: ${id}`);
        saveState();
    }
    renderVideoLists();
}

function toggleWatchLater(id) {
    const idx = appState.watchLaterVideos.indexOf(id);
    if (idx === -1) {
        appState.watchLaterVideos.push(id);
        addActivity(`Added to Watch Later: ${id}`);
    } else {
        appState.watchLaterVideos.splice(idx, 1);
        addActivity(`Removed from Watch Later: ${id}`);
    }
    saveState();
    renderVideoLists();
}

let quizQuestionIndex = 0;
let quizScore = 0;
let quizShuffled = [];
let drillInterval;
let drillTimerSeconds = 0;
let currentDrillName = '';
let drillStartTime;
let selectedQuizOption = null;
let scannerInterval;
let currentStream;

// DOM Elements
const sections = document.querySelectorAll('section');
const sidebar = document.getElementById('sidebar');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const lessonsListEl = document.getElementById('lessonsList');
const courseListEl = document.getElementById('courseList');
const activityLogEl = document.getElementById('activityLog');
const quizAreaEl = document.getElementById('quizArea');
const drillRunnerEl = document.getElementById('drillRunner');
const drillTitleEl = document.getElementById('drillTitle');
const drillTimerEl = document.getElementById('drillTimer');
const drillChecklistEl = document.getElementById('drillChecklist');
const sosButton = document.getElementById('sos-button');
const sosModal = document.getElementById('sos-modal');
const sosSirenAudio = document.getElementById('sosSirenAudio');
const sosBuzzerAudio = document.getElementById('sosBuzzerAudio');
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const scanResultEl = document.getElementById('scanResult');
const scanPreviewEl = document.getElementById('scanPreview');
const locationStatusEl = document.getElementById('locationStatus');
const locationCoordsEl = document.getElementById('locationCoords');
const locationMapEl = document.getElementById('locationMap');
const puzzleContainerEl = document.getElementById('puzzleContainer');

/* ------------------------------
   Core Functions
-------------------------------*/
function saveState() {
    localStorage.setItem('surakshaState', JSON.stringify(appState));
    updateProgress();
    renderLessons();
    renderActivityLog();
    renderWatchLater();
    renderScheduledDrills();
}

// Emergency Contacts: save/load helpers for Settings
function saveEmergencyContacts() {
    const phoneEl = document.getElementById('contactParentPhone');
    const waEl = document.getElementById('contactParentWhatsapp');
    const emailEl = document.getElementById('contactParentEmail');

    appState.emergencyContacts = {
        parentPhone: phoneEl ? (phoneEl.value || '').trim() : '',
        parentWhatsapp: waEl ? (waEl.value || '').trim() : '',
        parentEmail: emailEl ? (emailEl.value || '').trim() : ''
    };
    saveState();
    showToast('Emergency contacts saved.');
}

function loadEmergencyContactsIntoForm() {
    const contacts = appState.emergencyContacts || {};
    const phoneEl = document.getElementById('contactParentPhone');
    const waEl = document.getElementById('contactParentWhatsapp');
    const emailEl = document.getElementById('contactParentEmail');

    if (phoneEl) phoneEl.value = contacts.parentPhone || '';
    if (waEl) waEl.value = contacts.parentWhatsapp || '';
    if (emailEl) emailEl.value = contacts.parentEmail || '';
}

function updateAuthUI() {
    const usernameEl = document.getElementById('username');
    const roleLabelEl = document.getElementById('roleLabel');
    const dashboardUsernameEl = document.getElementById('dashboardUsername');
    const roleLabelDashboardEl = document.getElementById('roleLabelDashboard');
    const sosButtonEl = document.getElementById('sos-button');
    const adminNavBtn = document.getElementById('adminNavBtn');
    const mobileAdminNav = document.getElementById('mobileAdminNav');

    if (appState.isLoggedIn && appState.currentUser) {
        usernameEl.innerText = appState.currentUser.username;
        roleLabelEl.innerText = appState.currentUser.role;
        dashboardUsernameEl.innerText = appState.currentUser.username;
        roleLabelDashboardEl.innerText = appState.currentUser.role;
        sosButtonEl.style.display = 'flex';
        // Admin/Teacher gating
        const admin = isAdminUser();
        if (adminNavBtn) adminNavBtn.style.display = admin ? 'block' : 'none';
        if (mobileAdminNav) mobileAdminNav.style.display = admin ? 'flex' : 'none';
        
        // Load user-specific state upon login
        if (appState.users[appState.currentUser.username] && appState.users[appState.currentUser.username].state) {
            Object.assign(appState, appState.users[appState.currentUser.username].state);
        }
        saveState(); 
    } else {
        // Redirect to auth page if not logged in
        window.location.href = 'index.html';
    }
}

function showSection(id, callback = null) {
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    document.getElementById(id).classList.add('active');
    toggleMobileSidebar(false); 

    if (id === 'scanner') {
        stopScanner(); 
        scanResultEl.innerText = 'Awaiting scan...';
        scanPreviewEl.innerHTML = '';
    } else if (id !== 'drills') {
        cancelDrill(false); 
    }

    // Auto-init videos when opening Videos section (desktop/sidebar flow)
    if (id === 'videos') {
        try { initVideos(); } catch (e) { console.warn('initVideos error:', e); }
    }
    // Render admin dashboard on open
    if (id === 'admin') {
        try { renderAdmin(); } catch (e) { console.warn('renderAdmin error:', e); }
    }

    if (callback) {
        callback();
    }
}

function logout() {
    try {
        const username = appState.currentUser && appState.currentUser.username;
        const role = appState.currentUser && appState.currentUser.role;
        if (username) {
            // Ensure user entry exists before saving
            if (!appState.users[username]) {
                appState.users[username] = { role: role || 'Student', state: {} };
            }
            appState.users[username].state = {
                completedLessons: appState.completedLessons,
                quizScores: appState.quizScores,
                activityLog: appState.activityLog,
                lastKnownLocation: appState.lastKnownLocation
            };
        }
    } catch (e) {
        console.warn('Could not persist user state on logout:', e);
    }

    try {
        // Reset session state
        appState.isLoggedIn = false;
        appState.currentUser = null;
        Object.assign(appState, {
            completedLessons: initialState.completedLessons,
            quizScores: initialState.quizScores,
            activityLog: initialState.activityLog,
            lastKnownLocation: initialState.lastKnownLocation
        });
        saveState();
        showToast('Logged out successfully.');
    } finally {
        // Redirect to auth page (fallback to index.html)
        try { window.location.href = 'index.html'; } catch (_) {}
    }
}

function toggleLessonCompletion(id, isCompleted) {
    if (isCompleted) {
        if (!appState.completedLessons.includes(id)) {
            appState.completedLessons.push(id);
            addActivity(`Completed lesson: ${LESSONS.find(l => l.id === id).title}`);
            showToast('Lesson marked as complete! 🥳');
        }
    } else {
        appState.completedLessons = appState.completedLessons.filter(lid => lid !== id);
        addActivity(`Reset lesson status for ${LESSONS.find(l => l.id === id).title}`);
        showToast('Lesson progress reset.');
    }
    saveState();
}

function updateProgress() {
    const completedCount = appState.completedLessons.length;
    const total = LESSONS.length;
    const percentage = total > 0 ? (completedCount / total) * 100 : 0;
    progressFill.style.width = `${percentage}%`;
    progressText.innerText = `${Math.round(percentage)}%`;
}

function renderLessons() {
    lessonsListEl.innerHTML = ''; 
    courseListEl.innerHTML = ''; 

    const pendingLessons = LESSONS.filter(l => !appState.completedLessons.includes(l.id));
    const lessonsToShow = pendingLessons.slice(0, 3);

    if (lessonsToShow.length === 0) {
        lessonsListEl.innerHTML = '<div class="card" style="background:#e6f4ea; font-weight: bold;">All lessons complete! 🎉</div>';
    } else {
        lessonsToShow.forEach(lesson => {
            lessonsListEl.innerHTML += renderLessonItem(lesson, false);
        });
    }

    LESSONS.forEach(lesson => {
        courseListEl.innerHTML += renderLessonItem(lesson, true);
    });
}

function renderLessonItem(lesson, showCheckbox) {
    const isCompleted = appState.completedLessons.includes(lesson.id);
    return `
        <div class="card lesson">
            <div>
                <div style="font-weight: 900;">${lesson.title}</div>
                <div style="font-size:13px;color:var(--muted); font-weight: bold;">${lesson.summary}</div>
            </div>
            <div>
                <span class="badge ${isCompleted ? 'completed' : ''}">${isCompleted ? 'Completed' : 'Pending'}</span>
                ${showCheckbox ? `<br/><input type="checkbox" onchange="toggleLessonCompletion('${lesson.id}', this.checked)" ${isCompleted ? 'checked' : ''} style="margin-top:8px;">` : ''}
            </div>
        </div>
    `;
}

function renderActivityLog() {
    activityLogEl.innerHTML = '';
    if (appState.activityLog.length === 0) {
        activityLogEl.innerHTML = 'No recent activity yet.';
        return;
    }
    appState.activityLog.slice(0, 5).forEach(log => {
        const date = new Date(log.date).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' });
        const logItem = document.createElement('div');
        logItem.style.marginBottom = '5px';
        logItem.style.fontWeight = 'bold';
        logItem.innerHTML = `• ${log.text} <small style="color:var(--primary)">(${date})</small>`;
        activityLogEl.appendChild(logItem);
    });
}

function resetState() {
    if (confirm('Are you sure you want to delete ALL application data (progress, scores, users, activity)? This action cannot be undone.')) {
        localStorage.removeItem('surakshaState');
        appState = initialState; 
        showToast('All app data reset successfully! 🗑️');
        window.location.href = 'index.html';
    }
}

function toggleMobileSidebar(open = null) {
    
    if (!sidebar) {
        console.error('Sidebar element not found');
        return;
    }
    
    const isOpen = sidebar.classList.contains('mobile-open');
    
    if (open === null) {
        sidebar.classList.toggle('mobile-open');
    } else if (open === true) {
        sidebar.classList.add('mobile-open');
    } else if (open === false) {
        sidebar.classList.remove('mobile-open');
    }
    
    // Add/remove mobile overlay
    const overlay = document.getElementById('mobile-overlay');
    if (sidebar.classList.contains('mobile-open')) {
        if (!overlay) {
            createMobileOverlay();
        }
        // Prevent body scrolling when sidebar is open
        document.body.style.overflow = 'hidden';
    } else {
        if (overlay) {
            overlay.remove();
        }
        // Restore body scrolling
        document.body.style.overflow = '';
    }
    
    
}

function createMobileOverlay() {
    const overlay = document.createElement('div');
    overlay.id = 'mobile-overlay';
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.6);
        z-index: 150;
        display: block;
        opacity: 0;
        transition: opacity 0.3s ease;
    `;
    overlay.onclick = () => toggleMobileSidebar(false);
    document.body.appendChild(overlay);
    
    // Trigger fade-in animation
    setTimeout(() => {
        overlay.style.opacity = '1';
    }, 10);
}

// Enhanced showSection function for new mobile nav
function showSection(id, callback = null) {
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    document.getElementById(id).classList.add('active');
    
    // Close mobile navigation and update header
    if (window.innerWidth <= 768) {
        closeMobileNav();
        updateMobileHeader(id);
    }

    if (id === 'scanner') {
        stopScanner(); 
        scanResultEl.innerText = 'Awaiting scan...';
        scanPreviewEl.innerHTML = '';
    } else if (id !== 'drills') {
        cancelDrill(false); 
    }

    if (id === 'settings') {
        try { loadEmergencyContactsIntoForm(); } catch (_) {}
    }

    // Auto-init videos when opening Videos section (mobile nav flow)
    if (id === 'videos') {
        try { initVideos(); } catch (e) { console.warn('initVideos error:', e); }
    }
    // Render admin dashboard on open
    if (id === 'admin') {
        try { renderAdmin(); } catch (e) { console.warn('renderAdmin error:', e); }
    }

    if (callback) {
        callback();
    }
}

/* ------------------------------
   Puzzle Functions (Drag and Drop)
-------------------------------*/
let currentPuzzleItems = [];
let correctOrder = ['p2', 'p1', 'p5', 'p3', 'p4']; // The fixed correct ID order

function renderPuzzle() {
    puzzleContainerEl.innerHTML = '';
    
    // Shuffle the sequence for the user
    currentPuzzleItems = shuffleArray([...PUZZLE_SEQUENCE]);

    currentPuzzleItems.forEach((item, index) => {
        const el = document.createElement('div');
        el.className = 'puzzle-item';
        el.draggable = true;
        el.id = item.id;
        el.innerHTML = `<span>${index + 1}.</span> ${item.step}`;
        
        el.addEventListener('dragstart', dragStart);
        el.addEventListener('dragover', dragOver);
        el.addEventListener('drop', drop);
        el.addEventListener('dragleave', dragLeave);
        
        puzzleContainerEl.appendChild(el);
    });
    
    document.getElementById('puzzleMessage').style.display = 'none';
}

function dragStart(e) {
    e.dataTransfer.setData('text/plain', e.target.id);
    setTimeout(() => e.target.classList.add('dragged'), 0);
    
    const placeholder = document.createElement('div');
    placeholder.className = 'puzzle-placeholder';
    placeholder.id = 'placeholder';
    e.target.parentNode.insertBefore(placeholder, e.target.nextSibling);
}

function dragOver(e) {
    e.preventDefault();
    const placeholder = document.getElementById('placeholder');
    const target = e.target.closest('.puzzle-item');
    
    if (target && target.id !== e.dataTransfer.getData('text/plain')) {
        const rect = target.getBoundingClientRect();
        const centerY = rect.top + rect.height / 2;
        
        if (e.clientY < centerY) {
            target.parentNode.insertBefore(placeholder, target);
        } else {
            target.parentNode.insertBefore(placeholder, target.nextSibling);
        }
    }
}

function dragLeave(e) {
    // No action needed
}

function drop(e) {
    e.preventDefault();
    const draggedId = e.dataTransfer.getData('text/plain');
    const draggedEl = document.getElementById(draggedId);
    const placeholder = document.getElementById('placeholder');

    draggedEl.classList.remove('dragged');

    if (placeholder) {
        placeholder.parentNode.replaceChild(draggedEl, placeholder);
    }
    
    updatePuzzleOrderDisplay();
}

function updatePuzzleOrderDisplay() {
    const items = puzzleContainerEl.querySelectorAll('.puzzle-item');
    items.forEach((item, index) => {
        const span = item.querySelector('span');
        span.innerText = `${index + 1}.`;
    });
}

function checkPuzzle() {
    const currentOrder = Array.from(puzzleContainerEl.children).map(el => el.id);
    const messageEl = document.getElementById('puzzleMessage');

    let isCorrect = true;
    for (let i = 0; i < correctOrder.length; i++) {
        if (currentOrder[i] !== correctOrder[i]) {
            isCorrect = false;
            break;
        }
    }

    if (isCorrect) {
        messageEl.innerText = 'Correct Sequence! Well done, you know the Earthquake Drill steps. 🎉';
        messageEl.className = 'form-message success';
        addActivity('Completed Earthquake Sequence Puzzle correctly.');
    } else {
        messageEl.innerText = 'Incorrect Sequence. Review the steps and try again!';
        messageEl.className = 'form-message error';
        addActivity('Attempted Earthquake Sequence Puzzle (Failed).');
    }
    messageEl.style.display = 'block';
    saveState();
}

/* ------------------------------
   SOS / Emergency Functions
-------------------------------*/
let sosCurrentLocation = null; // { lat, lon, accuracy, link }

function toggleSOS(active, sirenPattern = 'emergency') {
    if (active) {
        sosModal.classList.add('active');
        sosButton.style.display = 'none';
        
        // --- ENHANCED SIREN ACTIVATION ---
        // Use the new enhanced siren system
        activateEnhancedSiren(sirenPattern);
        
        // Fallback to original audio if enhanced siren fails
        setTimeout(() => {
            if (!sirenState.isActive) {
                sosSirenAudio.currentTime = 0;
                sosSirenAudio.play().catch(e => {
                    console.log('Siren Play Failed (requires user interaction):', e);
                    showToast('Siren activation requires clicking "CALL 112" or "I Am Safe".');
                });
            }
        }, 500);
        // ------------------------

        // Start SOS workflow: fetch live location and update UI
        try { startSOSWorkflow(); } catch (e) { console.warn('startSOSWorkflow error:', e); }

    } else {
        sosModal.classList.remove('active');
        sosButton.style.display = 'flex';
        
        // --- ENHANCED SIREN DEACTIVATION ---
        deactivateEnhancedSiren();
        sosSirenAudio.pause();
        // --------------------------
    }
}

function markSafe() {
    toggleSOS(false);
    showToast('Emergency status cleared. Stay safe! 👍');
    addActivity('Self-reported safe status after potential emergency.');
}

// Test function for siren patterns (for development/testing)
function testSirenPattern(pattern) {
    console.log(`Testing siren pattern: ${pattern}`);
    activateEnhancedSiren(pattern);
    
    // Auto-deactivate after 5 seconds for testing
    setTimeout(() => {
        deactivateEnhancedSiren();
        console.log(`Test completed for pattern: ${pattern}`);
    }, 5000);
}

/* ------------------------------
   Drill Functions
-------------------------------*/
function startDrillDemo() {
    showSection('drills');
    launchDrill('Fire Evacuation', 90);
}

function launchDrill(name, duration) {
    currentDrillName = name;
    drillTimerSeconds = duration;
    drillStartTime = new Date().getTime();

    drillTitleEl.innerText = name;
    drillRunnerEl.style.display = 'block';

    drillChecklistEl.innerHTML = DRILL_CHECKLISTS[name].map((item, index) => `
        <label>
            <input type="checkbox" id="drill-task-${index}">
            ${item}
        </label>
    `).join('');

    updateDrillTimer();
    drillInterval = setInterval(updateDrillTimer, 1000);

    showToast(`${name} started! You have ${duration} seconds.`);
}

function updateDrillTimer() {
    if (drillTimerSeconds <= 0) {
        clearInterval(drillInterval);
        drillTimerEl.innerText = '00:00';
        showToast(`${currentDrillName} drill timed out! 🛑`);
        completeDrill(true);
        return;
    }

    const minutes = String(Math.floor(drillTimerSeconds / 60)).padStart(2, '0');
    const seconds = String(drillTimerSeconds % 60).padStart(2, '0');
    drillTimerEl.innerText = `${minutes}:${seconds}`;

    drillTimerSeconds--;
}

function completeDrill(timedOut = false) {
    clearInterval(drillInterval);
    drillRunnerEl.style.display = 'none';

    const checklistItems = document.querySelectorAll('#drillChecklist input[type="checkbox"]');
    const completedTasks = Array.from(checklistItems).filter(c => c.checked).length;
    const totalTasks = checklistItems.length;
    const timeTaken = Math.floor((new Date().getTime() - drillStartTime) / 1000);
    const message = timedOut
        ? `${currentDrillName} Drill failed (timed out). Tasks: ${completedTasks}/${totalTasks}.`
        : `${currentDrillName} Drill completed in ${timeTaken}s. Tasks: ${completedTasks}/${totalTasks}.`;

    addActivity(message);
    showToast(message);
}

function cancelDrill(showMsg = true) {
    clearInterval(drillInterval);
    drillRunnerEl.style.display = 'none';
    if (showMsg) {
        addActivity(`Cancelled ${currentDrillName} drill.`);
        showToast('Drill cancelled.');
    }
}

/* ------------------------------
   Quiz Functions
-------------------------------*/
function startQuiz() {
    quizShuffled = shuffleArray([...QUIZ]);
    quizQuestionIndex = 0;
    quizScore = 0;
    selectedQuizOption = null;
    renderQuizQuestion();
    addActivity('Started a new quick quiz.');
}

function renderQuizQuestion() {
    if (quizQuestionIndex >= quizShuffled.length) {
        endQuiz();
        return;
    }

    const qData = quizShuffled[quizQuestionIndex];
    const total = quizShuffled.length;

    const optionsHtml = qData.options.map(option => `
        <div class="opt" data-option="${option}" onclick="selectOption('${option}')">${option}</div>
    `).join('');

    quizAreaEl.innerHTML = `
        <div class="card">
            <h3>Question ${quizQuestionIndex + 1} of ${total}</h3>
            <p style="font-weight:900; font-size:1.1rem">${qData.q}</p>
            <div class="options" id="quizOptions">
                ${optionsHtml}
            </div>
            <button id="submitQuizBtn" onclick="submitAnswer()" class="btn btn-primary" style="margin-top:15px;" disabled>
                Submit Answer
            </button>
        </div>
    `;
    selectedQuizOption = null;
}

function selectOption(option) {
    selectedQuizOption = option;
    const optionsEl = document.querySelectorAll('#quizOptions .opt');
    optionsEl.forEach(el => el.classList.remove('selected'));
    document.querySelector(`.opt[data-option="${option}"]`).classList.add('selected');
    document.getElementById('submitQuizBtn').disabled = false;
}

function submitAnswer() {
    if (!selectedQuizOption) {
        showToast('Please select an option.');
        return;
    }

    const qData = quizShuffled[quizQuestionIndex];
    const correctAns = qData.ans;
    const isCorrect = selectedQuizOption === correctAns;

    if (isCorrect) {
        quizScore++;
        showToast('Correct! ✔️');
    } else {
        sosBuzzerAudio.currentTime = 0;
        sosBuzzerAudio.play().catch(e => console.log('Buzzer Play Failed:', e));
        showToast('Incorrect. ❌');
    }

    const optionsEl = document.querySelectorAll('#quizOptions .opt');
    optionsEl.forEach(el => {
        el.classList.remove('selected');
        el.onclick = null;
        if (el.dataset.option === correctAns) {
            el.classList.add('correct');
        } else if (el.dataset.option === selectedQuizOption) {
            el.classList.add('incorrect');
        }
    });
    document.getElementById('submitQuizBtn').disabled = true;

    const nextBtn = document.createElement('button');
    nextBtn.innerText = quizQuestionIndex + 1 < quizShuffled.length ? 'Next Question' : 'View Results';
    nextBtn.className = 'btn btn-success';
    nextBtn.style.marginTop = '15px';
    nextBtn.onclick = () => {
        quizQuestionIndex++;
        renderQuizQuestion();
    };
    quizAreaEl.querySelector('.card').appendChild(nextBtn);
}

function endQuiz() {
    const percentage = (quizScore / quizShuffled.length) * 100;
    const resultText = `Quiz finished! Score: ${quizScore}/${quizShuffled.length} (${percentage.toFixed(0)}%).`;

    appState.quizScores.push({ score: quizScore, total: quizShuffled.length, date: new Date().toISOString() });
    addActivity(resultText);
    saveState();

    quizAreaEl.innerHTML = `
        <div class="card" style="text-align:center;">
            <h3>Quiz Results</h3>
            <p style="font-size: 2rem; color: ${percentage > 60 ? 'var(--success)' : 'var(--danger)'}; font-weight: 900;">
                ${percentage.toFixed(0)}%
            </p>
            <p style="font-weight: bold;">You scored ${quizScore} out of ${quizShuffled.length} questions.</p>
            <button onclick="startQuiz()" class="btn btn-primary">Start New Quiz</button>
        </div>
    `;
}

/* ------------------------------
   Scanner Functions (QR Code)
-------------------------------*/
function tick() {
    if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.hidden = false;
        const ctx = canvas.getContext('2d');
        canvas.height = video.videoHeight;
        canvas.width = video.videoWidth;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inverterThreshold: 0.5
        });

        if (code) {
            handleScanResult(code.data);
            stopScanner();
            return;
        }
    }
    scannerInterval = requestAnimationFrame(tick);
}

function startScanner() {
    stopScanner();
    scanResultEl.innerText = 'Scanning...';
    scanPreviewEl.innerHTML = '';

    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
        .then(function(stream) {
            currentStream = stream;
            video.srcObject = stream;
            video.setAttribute("playsinline", true);
            video.play();
            requestAnimationFrame(tick);
            showToast('Camera started. Point at a QR code.');
        })
        .catch(function(err) {
            scanResultEl.innerText = `Error: Cannot access camera. ${err.name}.`;
            showToast('Error accessing camera.');
        });
}

function stopScanner() {
    cancelAnimationFrame(scannerInterval);
    if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
        video.srcObject = null;
        currentStream = null;
    }
    video.pause();
    canvas.hidden = true;
}

function scanFromFile(event) {
    const file = event.target.files[0];
    if (!file) return;

    const img = new Image();
    const reader = new FileReader();

    reader.onload = function(e) {
        img.onload = function() {
            const ctx = canvas.getContext('2d');
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0, img.width, img.height);

            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height, {
                inverterThreshold: 0.5
            });

            if (code) {
                handleScanResult(code.data);
            } else {
                scanResultEl.innerHTML = '<strong>No QR code detected in the image.</strong>';
                scanPreviewEl.innerHTML = '';
                showToast('No QR code found.');
            }
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function handleScanResult(data) {
    scanResultEl.innerHTML = `<strong>Scan Successful:</strong><br/> ${data}`;
    addActivity(`QR Code scanned: ${data.substring(0, 30)}...`);
    showToast('QR Code Scanned! 📸');

    try {
        const url = new URL(data);
        scanPreviewEl.innerHTML = `<a href="${data}" target="_blank" class="call-link" style="padding:10px; display:inline-block; background:var(--primary); font-weight: 800;">Open Link in New Tab</a>`;
    } catch (_) {
        scanPreviewEl.innerHTML = '<small style="color:var(--muted); font-weight: bold;">Content is not a recognized URL.</small>';
    }
}

/* ------------------------------
   Geolocation Functions
-------------------------------*/
function getLocation() {
    if (navigator.geolocation) {
        locationStatusEl.innerText = 'Searching for precise location...';
        navigator.geolocation.getCurrentPosition(showPosition, showError, { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 });
    } else {
        locationStatusEl.innerText = 'Geolocation is not supported by this browser.';
        locationCoordsEl.innerText = '';
        showToast('Geolocation not supported. 🗺️');
    }
}

function showPosition(position) {
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;
    const accuracy = position.coords.accuracy;

    appState.lastKnownLocation = { lat, lon, accuracy };
    saveState();

    locationStatusEl.innerText = 'Location Found!';
    locationCoordsEl.innerHTML = `Latitude: <strong style="font-weight: 900;">${lat.toFixed(5)}</strong>, Longitude: <strong style="font-weight: 900;">${lon.toFixed(5)}</strong><br>Accuracy: ±${accuracy.toFixed(1)} meters.`;

    updateMap(lat, lon);
    showToast('Location updated. 📍');
}

function showError(error) {
    switch(error.code) {
        case error.PERMISSION_DENIED:
            locationStatusEl.innerText = "Location access denied by the user.";
            break;
        case error.POSITION_UNAVAILABLE:
            locationStatusEl.innerText = "Location information is unavailable.";
            break;
        case error.TIMEOUT:
            locationStatusEl.innerText = "The request to get user location timed out.";
            break;
        case error.UNKNOWN_ERROR:
            locationStatusEl.innerText = "An unknown error occurred while getting location.";
            break;
    }
    locationCoordsEl.innerText = 'Could not retrieve location.';
    showToast('Error getting location.');
}

function updateMap(lat, lon) {
    // Note: Google Maps embedding requires an API key for production. This uses a simple placeholder link structure.
    const mapUrl = `https://maps.google.com/maps?q=${lat},${lon}&hl=en&z=16&output=embed`;
    locationMapEl.src = mapUrl;
}

/* ------------------------------
   Videos: Safety & Drill Library
-------------------------------*/
function initVideos() {
    const safetyWrap = document.getElementById('safetyVideos');
    const drillWrap = document.getElementById('drillVideos');
    if (!safetyWrap || !drillWrap) return;

    // Render once per session load
    if (!safetyWrap.dataset.rendered) {
        safetyWrap.innerHTML = SAFETY_VIDEOS.map(v => videoCardHTML(v)).join('');
        safetyWrap.dataset.rendered = '1';
    }
    if (!drillWrap.dataset.rendered) {
        drillWrap.innerHTML = DRILL_VIDEOS.map(v => videoCardHTML(v)).join('');
        drillWrap.dataset.rendered = '1';
    }
}

function videoCardHTML(v) {
    return `
        <div class="video-card" onclick="openVideoModal('${v.id}', '${escapeHtml(v.title)}', '${v.url}')">
            <div class="thumb" style="background-image:url('${v.thumb}')"></div>
            <div class="meta">
                <div class="title">${v.title}</div>
                <div class="sub">${v.duration}</div>
            </div>
        </div>
    `;
}

function switchVideoTab(tab) {
    const safety = document.getElementById('safetyVideos');
    const drills = document.getElementById('drillVideos');
    const tabSafety = document.getElementById('tabSafety');
    const tabDrills = document.getElementById('tabDrills');
    if (!safety || !drills) return;
    if (tab === 'safety') {
        safety.style.display = '';
        drills.style.display = 'none';
        if (tabSafety) tabSafety.className = 'btn btn-primary';
        if (tabDrills) { tabDrills.className = 'btn'; tabDrills.style.background = '#fff'; tabDrills.style.border = '1px solid #eee'; }
    } else {
        safety.style.display = 'none';
        drills.style.display = '';
        if (tabDrills) tabDrills.className = 'btn btn-primary';
        if (tabSafety) { tabSafety.className = 'btn'; tabSafety.style.background = '#fff'; tabSafety.style.border = '1px solid #eee'; }
    }
    // Ensure lists reflect current filters/state
    renderVideoLists();
}

function openVideoModal(id, title, url) {
    const modal = document.getElementById('videoModal');
    const wrap = document.getElementById('videoPlayerWrap');
    const titleEl = document.getElementById('videoTitle');
    if (!modal || !wrap) return;
    // Embed iframe
    wrap.innerHTML = `
        <div class="responsive-iframe">
            <iframe src="${url}" title="${escapeHtml(title)}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
        </div>
    `;
    if (titleEl) titleEl.textContent = title;
    modal.style.display = 'flex';
    addActivity(`Started video: ${title}`);
}

function closeVideoModal() {
    const modal = document.getElementById('videoModal');
    const wrap = document.getElementById('videoPlayerWrap');
    if (wrap) wrap.innerHTML = '';
    if (modal) modal.style.display = 'none';
}

// Utility: escape HTML for safety
function escapeHtml(str) {
    return String(str)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

/* ------------------------------
   Initialization
-------------------------------*/
function initializeApp() {
    // Check if a user is already logged in from a previous session
    if (!appState.currentUser || !appState.isLoggedIn) {
        window.location.href = 'index.html';
        return;
    }

    updateAuthUI();
    // If current user is Teacher/Admin, land on Admin dashboard for a distinct UI
    if (isAdminUser()) {
        try { showSection('admin'); renderAdmin(); } catch (e) { console.warn('admin init error', e); }
    }
    updateProgress();
    renderLessons();
    renderActivityLog();
    renderWatchLater();

    // Bind global Escape to close modals
    if (!window.__modalEscBound) {
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                try { closeVideoModal(); } catch (_) {}
                try { closeAdminUserModal(); } catch (_) {}
            }
        });
        window.__modalEscBound = true;
    }

    // Close modals when clicking backdrop
    const vm = document.getElementById('videoModal');
    if (vm && !vm.dataset.bound) {
        vm.addEventListener('click', (e) => { if (e.target === vm) closeVideoModal(); });
        vm.dataset.bound = '1';
    }
    const am = document.getElementById('adminUserModal');
    if (am && !am.dataset.bound) {
        am.addEventListener('click', (e) => { if (e.target === am) closeAdminUserModal(); });
        am.dataset.bound = '1';
    }

    if (appState.lastKnownLocation) {
        const { lat, lon, accuracy } = appState.lastKnownLocation;
        locationStatusEl.innerText = 'Last Known Location';
        locationCoordsEl.innerHTML = `Latitude: <strong style="font-weight: 900;">${lat.toFixed(5)}</strong>, Longitude: <strong style="font-weight: 900;">${lon.toFixed(5)}</strong><br>Accuracy: ±${accuracy.toFixed(1)} meters.`;
        updateMap(lat, lon);
    } else {
        updateMap(20.5937, 78.9629); 
        locationCoordsEl.innerText = 'No saved location data. Click "View Live Location" to check.';
    }
}

/* ------------------------------
   Course Functions
-------------------------------*/
function startCourse(courseName) {
    showToast(`Starting course: ${courseName}`);
    addActivity(`Started course: ${courseName}`);
    
    // Create course modal or redirect to course content
    showCourseModal(courseName);
}

function showCourseModal(courseName) {
    const courseContent = getCourseContent(courseName);
    
    // Create modal overlay
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        z-index: 1000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
        box-sizing: border-box;
    `;
    
    // Create modal content
    const modalContent = document.createElement('div');
    modalContent.className = 'course-modal-content';
    modalContent.style.cssText = `
        background: white;
        border-radius: 12px;
        padding: 30px;
        max-width: 600px;
        width: 100%;
        max-height: 80vh;
        overflow-y: auto;
        position: relative;
    `;
    
    // Add mobile-specific styling
    if (window.innerWidth <= 768) {
        modalContent.style.cssText += `
            max-width: 95%;
            margin: 10px;
            padding: 20px;
        `;
    }
    
    modalContent.innerHTML = `
        <button onclick="closeCourseModal()" style="
            position: absolute;
            top: 15px;
            right: 15px;
            background: none;
            border: none;
            font-size: 24px;
            cursor: pointer;
            color: #666;
        ">&times;</button>
        
        <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 20px;">
            <i class="${courseContent.icon}" style="font-size: 2.5rem; color: ${courseContent.color};"></i>
            <div>
                <h2 style="margin: 0; color: ${courseContent.color};">${courseName}</h2>
                <p style="margin: 5px 0; color: #666;">Duration: ${courseContent.duration}</p>
            </div>
        </div>
        
        <div style="margin-bottom: 20px;">
            <h3>Course Overview</h3>
            <p>${courseContent.description}</p>
        </div>
        
        <div style="margin-bottom: 20px;">
            <h3>Learning Objectives</h3>
            <ul>
                ${courseContent.objectives.map(obj => `<li>${obj}</li>`).join('')}
            </ul>
        </div>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h4>Course Content Preview</h4>
            <p>${courseContent.preview}</p>
        </div>
        
        <div style="display: flex; gap: 10px; justify-content: flex-end;">
            <button onclick="closeCourseModal()" class="btn" style="background: #6c757d; color: white;">
                Close
            </button>
            <button onclick="completeCourse('${courseName}')" class="btn btn-primary">
                <i class="fas fa-check"></i> Mark as Complete
            </button>
        </div>
    `;
    
    modal.appendChild(modalContent);
    document.body.appendChild(modal);
    
    // Add modal reference for closing
    window.currentCourseModal = modal;
}

function closeCourseModal() {
    if (window.currentCourseModal) {
        document.body.removeChild(window.currentCourseModal);
        window.currentCourseModal = null;
    }
}

function completeCourse(courseName) {
    // Add to completed courses if not already completed
    const courseId = getCourseId(courseName);
    if (!appState.completedLessons.includes(courseId)) {
        appState.completedLessons.push(courseId);
        addActivity(`Completed course: ${courseName}`);
        showToast(`Congratulations! You completed: ${courseName} 🎉`);
        saveState();
        updateCourseProgress();
    }
    
    closeCourseModal();
}

function getCourseId(courseName) {
    const courseMap = {
        'Fire Safety & Evacuation': 'l2',
        'Earthquake Preparedness': 'l3',
        'Basic First Aid': 'l6',
        'Flood Safety Measures': 'l4',
        'Road Safety & Awareness': 'l5',
        'Chemical Spill Safety': 'l7'
    };
    return courseMap[courseName] || 'l1';
}

function getCourseContent(courseName) {
    const courses = {
        'Fire Safety & Evacuation': {
            icon: 'fas fa-fire',
            color: '#dc2626',
            duration: '12 minutes',
            description: 'Learn essential fire prevention techniques, evacuation procedures, and how to use fire extinguishers effectively in emergency situations.',
            objectives: [
                'Understand the fire triangle and prevention methods',
                'Master the P.A.S.S. technique for fire extinguishers',
                'Identify safe evacuation routes and assembly points',
                'Learn emergency communication protocols'
            ],
            preview: 'This course covers fire safety fundamentals including fire prevention, proper use of fire extinguishers, evacuation procedures, and emergency response protocols. You\'ll learn practical skills that could save lives in fire emergencies.'
        },
        'Earthquake Preparedness': {
            icon: 'fas fa-home',
            color: '#7c3aed',
            duration: '10 minutes',
            description: 'Master the Drop-Cover-Hold technique and learn how to prepare your home and workplace for earthquakes.',
            objectives: [
                'Master the Drop, Cover, and Hold On technique',
                'Learn earthquake emergency kit preparation',
                'Identify safe spots in buildings',
                'Understand post-earthquake safety procedures'
            ],
            preview: 'This comprehensive course teaches earthquake preparedness from basic response techniques to advanced preparation strategies. Learn how to protect yourself and others during seismic events.'
        },
        'Basic First Aid': {
            icon: 'fas fa-heart',
            color: '#059669',
            duration: '15 minutes',
            description: 'Essential first aid skills for treating common injuries, from cuts and burns to sprains and emergency situations.',
            objectives: [
                'Learn wound cleaning and bandaging techniques',
                'Understand CPR basics and rescue breathing',
                'Master treatment for burns, cuts, and sprains',
                'Prioritize emergency response actions'
            ],
            preview: 'Develop life-saving first aid skills with hands-on techniques for treating injuries and medical emergencies. This course provides practical knowledge for emergency response situations.'
        },
        'Flood Safety Measures': {
            icon: 'fas fa-water',
            color: '#0ea5e9',
            duration: '9 minutes',
            description: 'Learn flood preparedness, evacuation strategies, and how to stay safe during and after flood situations.',
            objectives: [
                'Recognize flood warning signs and preparation steps',
                'Plan safe evacuation to higher ground',
                'Prepare emergency supply kit essentials',
                'Understand post-flood safety and cleanup'
            ],
            preview: 'Comprehensive flood safety training covering preparation, evacuation, and recovery. Learn to protect yourself and your property from flood-related dangers.'
        },
        'Road Safety & Awareness': {
            icon: 'fas fa-road',
            color: '#f59e0b',
            duration: '10 minutes',
            description: 'Comprehensive road safety training covering traffic rules, pedestrian safety, and safe travel practices.',
            objectives: [
                'Understand traffic signals and road signs',
                'Master safe pedestrian crossing techniques',
                'Learn vehicle safety and seat belt usage',
                'Improve night-time visibility and safety'
            ],
            preview: 'Essential road safety education covering pedestrian safety, vehicle safety, and traffic awareness. Reduce accident risk with proven safety techniques.'
        },
        'Chemical Spill Safety': {
            icon: 'fas fa-flask',
            color: '#8b5cf6',
            duration: '12 minutes',
            description: 'Learn to identify chemical hazards and respond safely to spills and chemical emergencies in various environments.',
            objectives: [
                'Identify chemical hazards and warning signs',
                'Understand personal protective equipment (PPE)',
                'Learn spill containment procedures',
                'Master emergency decontamination steps'
            ],
            preview: 'Advanced chemical safety training for handling hazardous materials and emergency response. Learn professional-grade safety protocols and emergency procedures.'
        }
    };
    
    return courses[courseName] || courses['Fire Safety & Evacuation'];
}

function updateCourseProgress() {
    // Update progress statistics in the course section
    const totalCourses = 6;
    const completedCourses = appState.completedLessons.length;
    const completionRate = Math.round((completedCourses / totalCourses) * 100);
    
    // Update progress display if elements exist
    const progressElements = document.querySelectorAll('[data-progress="courses"]');
    progressElements.forEach(el => {
        el.textContent = `${completedCourses}/${totalCourses}`;
    });
    
    showToast(`Course progress updated: ${completionRate}% complete`);
}

/* ------------------------------
   Modern Mobile Navigation Functions
-------------------------------*/
function openMobileNav() {
    const mobileNav = document.getElementById('mobileNav');
    if (mobileNav) {
        mobileNav.classList.add('active');
        document.body.style.overflow = 'hidden';
        console.log('Mobile nav opened');
    }
}

function closeMobileNav() {
    const mobileNav = document.getElementById('mobileNav');
    if (mobileNav) {
        mobileNav.classList.remove('active');
        document.body.style.overflow = '';
        console.log('Mobile nav closed');
    }
}

function updateMobileHeader(sectionName) {
    const headerTitle = document.getElementById('currentSectionTitle');
    if (headerTitle) {
        const sectionTitles = {
            'home': 'Dashboard',
            'courses': 'Courses',
            'drills': 'Drills',
            'games': 'Quizzes',
            'puzzles': 'Puzzles',
            'helplines': 'Helplines',
            'scanner': 'Scanner',
            'location': 'Location',
            'resources': 'Resources',
            'settings': 'Settings'
        };
        headerTitle.textContent = sectionTitles[sectionName] || 'Dashboard';
    }
}

// Make functions globally available
window.toggleMobileSidebar = toggleMobileSidebar;
window.showSection = showSection;
window.startCourse = startCourse;
window.closeCourseModal = closeCourseModal;
window.completeCourse = completeCourse;
window.openMobileNav = openMobileNav;
window.closeMobileNav = closeMobileNav;

// Initialize modern mobile navigation
document.addEventListener('DOMContentLoaded', function() {
    console.log('Initializing modern mobile navigation...');
    
    // Setup mobile navigation items
    const mobileNavItems = document.querySelectorAll('.mobile-nav-item[data-section]');
    mobileNavItems.forEach(item => {
        const section = item.getAttribute('data-section');
        item.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Mobile nav item clicked:', section);
            
            // Handle special sections with callbacks
            if (section === 'puzzles') {
                showSection(section, renderPuzzle);
            } else if (section === 'location') {
                showSection(section, getLocation);
            } else if (section === 'games') {
                showSection(section, startQuiz);
            } else {
                showSection(section);
            }
        });
    });
    
    // Update mobile profile info
    const mobileUsername = document.getElementById('mobileUsername');
    const mobileRole = document.getElementById('mobileRole');
    if (appState.currentUser) {
        if (mobileUsername) mobileUsername.textContent = appState.currentUser.username;
        if (mobileRole) mobileRole.textContent = appState.currentUser.role;
    }
    
    console.log('Modern mobile navigation initialized with', mobileNavItems.length, 'items');
    
    // Legacy support
    const mobileButton = document.querySelector('.mobile-menu-button');
    const sidebar = document.getElementById('sidebar');
    
    console.log('DOM loaded - Mobile button found:', !!mobileButton);
    console.log('DOM loaded - Sidebar found:', !!sidebar);
    console.log('Window width:', window.innerWidth);
    
    if (mobileButton) {
        // Add multiple event listeners for better compatibility
        mobileButton.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            console.log('Mobile button clicked');
            toggleMobileSidebar();
        });
        
        mobileButton.addEventListener('touchstart', function(e) {
            e.preventDefault();
            console.log('Mobile button touched');
            toggleMobileSidebar();
        });
        
        console.log('Mobile menu button event listeners added');
    }
    
    // Fix sidebar navigation buttons for mobile
    const sidebarButtons = document.querySelectorAll('.sidebar button');
    sidebarButtons.forEach((button, index) => {
        const onclickAttr = button.getAttribute('onclick');
        if (onclickAttr) {
            // Create a more robust event handler
            const handleButtonClick = function(e) {
                e.preventDefault();
                e.stopPropagation();
                console.log('Sidebar button activated:', onclickAttr);
                
                // Parse and execute the onclick function safely
                if (onclickAttr.includes('showSection')) {
                    // Handle showSection calls with optional callbacks
                    if (onclickAttr.includes('renderPuzzle')) {
                        console.log('Navigating to puzzles section');
                        showSection('puzzles', renderPuzzle);
                    } else if (onclickAttr.includes('getLocation')) {
                        console.log('Navigating to location section');
                        showSection('location', getLocation);
                    } else if (onclickAttr.includes('startQuiz')) {
                        console.log('Navigating to games section');
                        showSection('games', startQuiz);
                    } else {
                        const match = onclickAttr.match(/showSection\('([^']+)'/);
                        if (match) {
                            const sectionId = match[1];
                            console.log('Navigating to section:', sectionId);
                            showSection(sectionId);
                        }
                    }
                } else if (onclickAttr.includes('logout')) {
                    console.log('Logging out...');
                    logout();
                } else {
                    // Fallback: try to execute the original function
                    try {
                        eval(onclickAttr);
                    } catch (error) {
                        console.error('Error executing button function:', error);
                    }
                }
            };
            
            // Remove the original onclick to prevent conflicts
            button.removeAttribute('onclick');
            
            // Add multiple event types for better mobile compatibility
            button.addEventListener('click', handleButtonClick);
            button.addEventListener('touchend', handleButtonClick);
            
            // Add visual feedback
            button.addEventListener('touchstart', function(e) {
                button.style.transform = 'scale(0.98)';
                button.style.background = '#0056b3';
            });
            
            button.addEventListener('touchcancel', function(e) {
                button.style.transform = '';
                button.style.background = '';
            });
        }
    });
    
    console.log('Fixed', sidebarButtons.length, 'sidebar navigation buttons');
    
    // Test function - can be called from console
    window.testMobileMenu = function() {
        console.log('Testing mobile menu...');
        const sidebar = document.getElementById('sidebar');
        if (sidebar) {
            sidebar.classList.toggle('mobile-open');
            console.log('Sidebar classes after toggle:', sidebar.className);
        }
    };
});

window.onload = initializeApp;
