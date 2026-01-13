// landing-script.js
// Only handles login modal + bio verification for the landing page

// Persistent State (shared with dashboard via localStorage)
let currentUserId = localStorage.getItem('rbxUserId');
let currentUsername = localStorage.getItem('rbxUsername');
let currentCode = "";

// UI Elements (only elements that exist on home.html)
const authOverlay = document.getElementById('auth-overlay');
const step1 = document.getElementById('step-1');
const step2 = document.getElementById('step-2');
const usernameInput = document.getElementById('username-input');
const codeDisplay = document.getElementById('verify-code');
const authStatus = document.getElementById('auth-status');

const isHomePage = document.body.classList.contains('landing-page');
const isDashboard = document.querySelector('.layout') !== null;
// Helper - open/close modal

function tryAutoRedirect() {
    window.location.replace('index.html');
}

window.openLogin = function() {
    tryAutoRedirect();
};

window.closeLogin = function() {
    if (authOverlay) {
        authOverlay.style.display = 'none';
    }
};

// STEP 1: Find user & generate code
document.getElementById('next-btn')?.addEventListener('click', async () => {
    currentUsername = usernameInput.value.trim();
    
    if (!currentUsername) {
        authStatus.innerText = 'Please enter a username!';
        authStatus.style.color = "#e11d48";
        return;
    }

    authStatus.innerText = 'Finding user...';
    authStatus.style.color = "#555";

    try {
        const targetUrl = 'https://users.roblox.com/v1/usernames/users';
        const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(targetUrl)}`;

        const response = await fetch(proxyUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usernames: [currentUsername], excludeBannedUsers: true })
        });

        const data = await response.json();

        if (data.data && data.data.length > 0) {
            currentUserId = data.data[0].id;
            
            // Generate verification code
            currentCode = 'RBD-VERIFY-' + Math.random().toString(36).substring(2, 9).toUpperCase();
            codeDisplay.innerText = currentCode;
            
            // UI Transition
            step1.style.display = 'none';
            step2.style.display = 'block';
            authStatus.innerText = '';
        } else {
            authStatus.innerText = 'User not found or banned.';
            authStatus.style.color = "#e11d48";
        }
    } catch (err) {
        authStatus.innerText = 'Error connecting to Roblox. Try again later.';
        authStatus.style.color = "#e11d48";
        console.error(err);
    }
});

// STEP 2: Verify bio
document.getElementById('verify-btn')?.addEventListener('click', async () => {
    if (!currentUserId) return;

    authStatus.innerText = 'Checking profile...';
    authStatus.style.color = "#555";

    try {
        const targetUrl = `https://users.roblox.com/v1/users/${currentUserId}`;
        const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(targetUrl)}`;
        
        const response = await fetch(proxyUrl);
        const profile = await response.json();

        if (profile.description?.includes(currentCode)) {
            authStatus.style.color = '#10b981';
            authStatus.innerText = `Success! Logged in as ${currentUsername}`;

            // Save session
            localStorage.setItem('rbxUserId', currentUserId);
            localStorage.setItem('rbxUsername', currentUsername);

            // Initialize balance for new users
            if (localStorage.getItem(`balance_${currentUserId}`) === null) {
                localStorage.setItem(`balance_${currentUserId}`, "1000.00");
            }

            authStatus.innerText = "Redirecting to dashboard...";

            // Small delay → redirect
            setTimeout(() => {
                window.location.href = 'index.html';  // or 'dashboard.html' — whatever your dashboard file is called
            }, 1200);
        } else {
            authStatus.innerText = 'Code not found in bio. Make sure you saved it exactly!';
            authStatus.style.color = "#e11d48";
        }
    } catch (err) {
        authStatus.innerText = 'Failed to check profile. Try again.';
        authStatus.style.color = "#e11d48";
        console.error(err);
    }
});

function redirectIfAlreadyLoggedIn() {
    if (currentUserId && currentUsername) {
        if (isHomePage) {
            window.location.replace('index.html'); 
        }
    }
}

redirectIfAlreadyLoggedIn();

document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
        redirectIfAlreadyLoggedIn();
    }
});

// Copy code helper
window.copyCode = function() {
    if (currentCode) {
        navigator.clipboard.writeText(currentCode);
        alert("Verification code copied to clipboard!");
    }
};