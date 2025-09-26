/* ------------------------------
   Authentication Page JavaScript
-------------------------------*/

// Load state from localStorage
const initialState = {
    users: {},
    isLoggedIn: false,
    currentUser: null
};

let appState = Object.assign({}, initialState, JSON.parse(localStorage.getItem('surakshaState') || '{}'));

if (!appState.users || typeof appState.users !== 'object') {
    appState.users = {};
}

/* ------------------------------
   Utility Functions
-------------------------------*/
function saveState() {
    localStorage.setItem('surakshaState', JSON.stringify(appState));
}

function showToast(message) {
    const toastEl = document.createElement('div');
    toastEl.className = 'toast';
    toastEl.innerText = message;
    document.getElementById('toasts').appendChild(toastEl);
    setTimeout(() => {
        toastEl.style.opacity = '0';
        toastEl.style.transform = 'translateY(10px)';
        setTimeout(() => toastEl.remove(), 300);
    }, 3000);
}

function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelector(`.auth-tab[onclick="switchTab('${tabName}')"]`).classList.add('active');
    
    // Update forms
    document.querySelectorAll('.auth-form').forEach(form => {
        form.classList.remove('active');
    });
    document.getElementById(tabName + 'Form').classList.add('active');
    
    // Clear any messages
    document.getElementById('loginMessage').style.display = 'none';
    document.getElementById('registerMessage').style.display = 'none';
}

/* ------------------------------
   Authentication Functions
-------------------------------*/
function registerUser() {
    const username = document.getElementById('regUsername').value.trim();
    const password = document.getElementById('regPassword').value;
    const role = document.getElementById('regRole').value;
    const messageEl = document.getElementById('registerMessage');

    messageEl.style.display = 'none';

    if (!username || !password) {
        messageEl.innerText = 'Username and Password are required.';
        messageEl.className = 'form-message error';
        messageEl.style.display = 'block';
        return;
    }

    if (appState.users[username]) {
        messageEl.innerText = 'Account with this username already exists.';
        messageEl.className = 'form-message error';
        messageEl.style.display = 'block';
        return;
    }

    appState.users[username] = {
        password: password,
        role: role,
        state: {
            completedLessons: [],
            quizScores: [],
            activityLog: [{ text: 'Account registered.', date: new Date().toISOString() }],
            lastKnownLocation: null
        }
    };
    
    appState.currentUser = { username: username, role: role };
    appState.isLoggedIn = true;
    saveState();

    messageEl.innerText = `Registration successful! Redirecting to dashboard...`;
    messageEl.className = 'form-message success';
    messageEl.style.display = 'block';

    showToast(`Welcome, ${username}!`);
    
    // Redirect to dashboard after a short delay
    setTimeout(() => {
        window.location.href = 'dashboard.html';
    }, 1500);
}

function loginUser() {
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    const messageEl = document.getElementById('loginMessage');

    messageEl.style.display = 'none';

    const user = appState.users[username];

    if (user && user.password === password) {
        appState.currentUser = { username: username, role: user.role };
        appState.isLoggedIn = true;
        saveState();
        
        messageEl.innerText = `Welcome back, ${username}! Redirecting...`;
        messageEl.className = 'form-message success';
        messageEl.style.display = 'block';
        showToast(`Welcome back, ${username}!`);
        
        // Redirect to dashboard after a short delay
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1000);
    } else {
        messageEl.innerText = 'Invalid username or password.';
        messageEl.className = 'form-message error';
        messageEl.style.display = 'block';
    }
}

/* ------------------------------
   Initialization
-------------------------------*/
function initializeAuth() {
    // Check if user is already logged in
    if (appState.isLoggedIn && appState.currentUser) {
        // Redirect to dashboard if already logged in
        window.location.href = 'dashboard.html';
        return;
    }
    
    // Focus on username field
    document.getElementById('loginUsername').focus();
}

// Initialize when page loads
window.onload = initializeAuth;
