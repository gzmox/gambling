let currentUserId = localStorage.getItem('rbxUserId');
let currentUsername = localStorage.getItem('rbxUsername');
let balance = parseFloat(localStorage.getItem(`balance_${currentUserId}`)) || 1000.00;
let userSelection = 'heads';
let currentCode = "";

const isDashboard = document.querySelector('.layout') !== null;         
const isLanding   = document.querySelector('.landing-page') !== null;

const logoutModal = document.getElementById('logout-modal');
const logoutBtn = document.getElementById('logout-btn');
const cancelLogout = document.getElementById('cancel-logout');
const confirmLogout = document.getElementById('confirm-logout');

const authOverlay = document.getElementById('auth-overlay');
const step1 = document.getElementById('step-1');
const step2 = document.getElementById('step-2');
const usernameInput = document.getElementById('username-input');
const codeDisplay = document.getElementById('verify-code');
const authStatus = document.getElementById('auth-status');
const balanceDisplay = document.getElementById('balance-amount');

const withdrawBtn = document.getElementById('withdraw-btn');

window.onload = () => {
    if (currentUserId && currentUsername) {
        authOverlay.style.display = 'none';
        updateBalanceDisplay();
    }
};

function updateBalanceDisplay() {
    balanceDisplay.innerText = `$${balance.toLocaleString(undefined, {minimumFractionDigits: 2})}`;
}

document.getElementById('next-btn').addEventListener('click', async () => {
    currentUsername = usernameInput.value.trim();
    if (!currentUsername) {
        authStatus.innerText = 'Please enter a username!';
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
            
            currentCode = 'RBD-VERIFY-' + Math.random().toString(36).substring(2, 9).toUpperCase();
            codeDisplay.innerText = currentCode;
            
            step1.style.display = 'none';
            step2.style.display = 'block';
            authStatus.innerText = '';
        } else {
            authStatus.innerText = 'User not found or banned.';
            authStatus.style.color = "#e11d48";
        }
    } catch (err) {
        authStatus.innerText = 'Error connecting to Roblox. Try again later.';
        console.error(err);
    }
});

document.getElementById('verify-btn').addEventListener('click', async () => {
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

            localStorage.setItem('rbxUserId', currentUserId);
            localStorage.setItem('rbxUsername', currentUsername);

            showUsername();
            
            if (localStorage.getItem(`balance_${currentUserId}`) === null) {
                localStorage.setItem(`balance_${currentUserId}`, 1000.00);
                balance = 1000.00;
            } else {
                balance = parseFloat(localStorage.getItem(`balance_${currentUserId}`));
            }

            updateBalanceDisplay();

            setTimeout(() => {
                authOverlay.style.opacity = '0';
                authOverlay.style.pointerEvents = 'none';
                setTimeout(() => authOverlay.remove(), 500);
            }, 1500);
        } else {
            authStatus.innerText = 'Code not found in bio. Ensure you saved it exactly!';
            authStatus.style.color = "#e11d48";
        }
    } catch (err) {
        authStatus.innerText = 'Failed to check profile. Try again.';
        console.error(err);
    }
});

function checkAuthStatus() {
    const authOverlay = document.getElementById('auth-overlay');
    
    if (currentUserId && currentUsername) {
        if (authOverlay) authOverlay.style.display = 'none';
        showUsername();
        updateBalanceDisplay();
    } else {
        if (authOverlay) {
            authOverlay.style.display = 'flex'; 
            authOverlay.style.opacity = '1';
            authOverlay.style.pointerEvents = 'all';
        }
    }
}

function copyCode() {
    navigator.clipboard.writeText(currentCode);
    alert("Code copied!");
}

const coin = document.getElementById('coin');
const playBtn = document.getElementById('play-btn');
const gameStatus = document.getElementById('game-status');
const choiceBtns = document.querySelectorAll('.choice');

const quickBtns = document.querySelectorAll('.quick-btn');
const betInput = document.getElementById('bet-input');

quickBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        let currentBet = parseFloat(betInput.value) || 0;
        const type = btn.dataset.type;

        if (type === 'half') {
            betInput.value = Math.floor(currentBet / 2);
        } else if (type === 'double') {
            betInput.value = Math.min(Math.floor(currentBet * 2), Math.floor(balance));
        } else if (type === 'max') {
            betInput.value = Math.floor(balance);
        }
        
        if (betInput.value < 0) betInput.value = 0;
    });
});

choiceBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        choiceBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        userSelection = btn.dataset.pick;
    });
});
playBtn.addEventListener('click', () => {
    const betInput = document.getElementById('bet-input');
    const betAmount = parseInt(betInput.value);

    if (isNaN(betAmount) || betAmount > balance || betAmount <= 0) {
        gameStatus.style.color = "#e11d48";
        gameStatus.innerText = "Invalid bet or insufficient balance.";
        return;
    }

    quickBtns.forEach(btn => btn.disabled = true);
    playBtn.disabled = true;
    betInput.disabled = true; 
    choiceBtns.forEach(btn => btn.style.pointerEvents = 'none'); 
    
    gameStatus.style.color = "#555";
    gameStatus.innerText = "Flipping...";

    const isHeads = Math.random() < 0.5;
    const result = isHeads ? 'heads' : 'tails';
    const rotation = isHeads ? 1800 : 1980; 

    if (userSelection === result) {
        balance += betAmount;
    } else {
        balance -= betAmount;
    }
    localStorage.setItem(`balance_${currentUserId}`, balance);

    coin.style.transform = `rotateY(${rotation}deg)`;

    setTimeout(() => {
        if (userSelection === result) {
            gameStatus.innerText = `Winner! +$${betAmount}`;
            gameStatus.style.color = "#10b981";
        } else {
            gameStatus.innerText = `Lost $${betAmount}.`;
            gameStatus.style.color = "#111";
        }

        updateBalanceDisplay();

        playBtn.disabled = false;
        betInput.disabled = false;
        quickBtns.forEach(btn => btn.disabled = false);
        choiceBtns.forEach(btn => btn.style.pointerEvents = 'auto');

        setTimeout(() => {
            coin.style.transition = 'none';
            coin.style.transform = isHeads ? 'rotateY(0deg)' : 'rotateY(180deg)';
            setTimeout(() => coin.style.transition = 'transform 2.5s cubic-bezier(0.2, 0.8, 0.3, 1)', 50);
        }, 100);

    }, 2500); 
});

withdrawBtn?.addEventListener('click', () => {
    console.error("Bitch ass")
});

logoutBtn?.addEventListener('click', () => {
    if (logoutModal) {
        logoutModal.style.display = 'flex';
    }
});

cancelLogout?.addEventListener('click', () => {
    if (logoutModal) {
        logoutModal.style.display = 'none';
    }
});

confirmLogout?.addEventListener('click', () => {
    localStorage.removeItem('rbxUserId');
    localStorage.removeItem('rbxUsername');

    if (logoutModal) {
        logoutModal.style.display = 'none';
    }
    
    setTimeout(() => {
        window.location.href = 'home.html'; 
    }, 300);
});

logoutModal?.addEventListener('click', (e) => {
    if (e.target === logoutModal) {
        logoutModal.style.display = 'none';
    }
});

function showUsername() {
    const usernameDisplay = document.getElementById('username-display');
    if (usernameDisplay && currentUsername) {
        const formattedUsername = currentUsername.charAt(0).toUpperCase() + currentUsername.slice(1);
        usernameDisplay.innerText = formattedUsername;
    } else if (usernameDisplay) {
        usernameDisplay.innerText = 'Guest';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    checkAuthStatus();
});

document.addEventListener('DOMContentLoaded', () => {
    const usernameDisplay = document.getElementById('username-display');
    if (usernameDisplay && currentUsername) {
        usernameDisplay.innerText = currentUsername;
    } else if (usernameDisplay) {
        usernameDisplay.innerText = 'Guest';
    }
});

showUsername();

let crashInterval;
let currentMultiplier = 1.00;
let isGameRunning = false;
let crashPoint = 0;

const crashDisplay = document.getElementById('crash-multiplier');
const crashPlayBtn = document.getElementById('crash-play-btn');
const cashoutBtn = document.getElementById('cashout-btn');
const crashStatus = document.getElementById('crash-status');
const crashBetInput = document.getElementById('crash-bet-input');
const crashProgressBar = document.getElementById('crash-progress-bar');
const crashQuickBtns = document.querySelectorAll('.crash-quick-btn');

crashQuickBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        if (isGameRunning) return;
        let currentBet = parseFloat(crashBetInput.value) || 0;
        const type = btn.dataset.type;

        if (type === 'half') crashBetInput.value = (currentBet / 2).toFixed(2);
        else if (type === 'double') crashBetInput.value = Math.min(currentBet * 2, balance).toFixed(2);
        else if (type === 'max') crashBetInput.value = balance.toFixed(2);
    });
});

crashPlayBtn.addEventListener('click', () => {
    const betAmount = parseFloat(crashBetInput.value); 

    if (isNaN(betAmount) || betAmount > balance || betAmount <= 0) {
        crashStatus.innerText = "Invalid bet or insufficient balance.";
        crashStatus.style.color = "#e11d48";
        return;
    }

    isGameRunning = true;
    balance -= betAmount;
    localStorage.setItem(`balance_${currentUserId}`, balance);
    updateBalanceDisplay();

    crashPlayBtn.style.display = 'none';
    cashoutBtn.style.display = 'block';
    cashoutBtn.disabled = false;
    crashBetInput.disabled = true;
    crashQuickBtns.forEach(b => b.disabled = true);
    
    crashStatus.innerText = "Rising...";
    crashStatus.style.color = "#555";
    crashProgressBar.style.width = '0%';
    crashProgressBar.classList.remove('crashed-bar');
    
    currentMultiplier = 1.00;

    let rand = Math.random();
    crashPoint = (0.97 / (1 - rand)).toFixed(2);
    if (crashPoint < 1.00) crashPoint = 1.00;

    crashInterval = setInterval(() => {
        currentMultiplier += 0.01;
        crashDisplay.innerText = currentMultiplier.toFixed(2) + "x";
        
        let progressPercent = Math.min((currentMultiplier - 1) * 10, 100);
        crashProgressBar.style.width = progressPercent + "%";

        if (currentMultiplier >= crashPoint) {
            endCrashGame(false);
        }
    }, 100);
});

cashoutBtn.addEventListener('click', () => {
    if (!isGameRunning) return;

    const betAmount = parseFloat(crashBetInput.value);
    const winAmount = betAmount * currentMultiplier; 
    
    balance += winAmount;
    localStorage.setItem(`balance_${currentUserId}`, balance);
    updateBalanceDisplay();
    
    crashStatus.innerText = `Cashed out! +$${winAmount.toFixed(2)}`;
    crashStatus.style.color = "#10b981";
    
    endCrashGame(true);
});

function endCrashGame(won) {
    isGameRunning = false;
    clearInterval(crashInterval);
    cashoutBtn.disabled = true;

    if (!won) {
        crashStatus.innerText = `Crashed at ${currentMultiplier.toFixed(2)}x!`;
        crashStatus.style.color = "#e11d48";
        crashProgressBar.classList.add('crashed-bar'); 
    }

    setTimeout(() => {
        crashPlayBtn.style.display = 'block';
        cashoutBtn.style.display = 'none';
        crashBetInput.disabled = false;
        crashQuickBtns.forEach(b => b.disabled = false);
        crashDisplay.innerText = "1.00x";
        crashProgressBar.style.width = '0%';
    }, 2500);
}

const diceSlider = document.getElementById('dice-slider');
const targetDisplay = document.getElementById('target-display');
const diceMultiplierDisplay = document.getElementById('dice-multiplier-display');
const rollUnderBtn = document.getElementById('roll-under-btn');
const rollOverBtn = document.getElementById('roll-over-btn');
const dicePlayBtn = document.getElementById('dice-play-btn');
const diceRollDisplay = document.getElementById('dice-roll-display');
const diceStatus = document.getElementById('dice-status');
const diceBetInput = document.getElementById('dice-bet-input');

const diceQuickBtns = document.querySelectorAll('.dice-quick-btn');

let diceMode = 'under';

diceQuickBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        if (document.getElementById('dice-play-btn').disabled) return;

        let currentBet = parseFloat(diceBetInput.value) || 0;
        const type = btn.dataset.type;

        if (type === 'half') {
            diceBetInput.value = (currentBet / 2).toFixed(2);
        } else if (type === 'double') {
            diceBetInput.value = Math.min(currentBet * 2, balance).toFixed(2);
        } else if (type === 'max') {
            diceBetInput.value = balance.toFixed(2);
        }
        
        if (diceBetInput.value < 0) diceBetInput.value = 0;
    });
});

function updateDiceMultiplier() {
    const target = parseInt(diceSlider.value);
    let winChance = diceMode === 'under' ? target : (100 - target);
    let multiplier = (98 / winChance).toFixed(2);
    diceMultiplierDisplay.innerText = `Multiplier: ${multiplier}x`;
    targetDisplay.innerText = `Target: ${target}`;
}

rollUnderBtn.addEventListener('click', () => {
    diceMode = 'under';
    rollUnderBtn.classList.add('active');
    rollOverBtn.classList.remove('active');
    updateDiceMultiplier();
});

rollOverBtn.addEventListener('click', () => {
    diceMode = 'over';
    rollOverBtn.classList.add('active');
    rollUnderBtn.classList.remove('active');
    updateDiceMultiplier();
});

diceSlider.addEventListener('input', updateDiceMultiplier);

dicePlayBtn.addEventListener('click', () => {
    const betAmount = parseFloat(diceBetInput.value);
    if (isNaN(betAmount) || betAmount > balance || betAmount <= 0) {
        diceStatus.innerText = "Invalid Bet.";
        return;
    }

    balance -= betAmount;
    localStorage.setItem(`balance_${currentUserId}`, balance);
    updateBalanceDisplay();

    dicePlayBtn.disabled = true;
    diceSlider.disabled = true;

    let rolls = 0;
    const interval = setInterval(() => {
        diceRollDisplay.innerText = Math.floor(Math.random() * 100) + 1;
        rolls++;
        if (rolls > 10) {
            clearInterval(interval);
            finalizeDiceRoll(betAmount);
        }
    }, 50);
});

function finalizeDiceRoll(betAmount) {
    const result = Math.floor(Math.random() * 100) + 1;
    const target = parseInt(diceSlider.value);
    diceRollDisplay.innerText = result;

    let won = false;
    if (diceMode === 'under' && result < target) won = true;
    if (diceMode === 'over' && result > target) won = true;

    if (won) {
        let winChance = diceMode === 'under' ? target : (100 - target);
        let multiplier = 98 / winChance;
        let winTotal = betAmount * multiplier;
        
        balance += winTotal;
        diceStatus.innerText = `Winner! +$${winTotal.toFixed(2)}`;
        diceStatus.style.color = "#10b981";
    } else {
        diceStatus.innerText = "Unlucky, try again!";
        diceStatus.style.color = "#e11d48";
    }

    localStorage.setItem(`balance_${currentUserId}`, balance);
    updateBalanceDisplay();

    dicePlayBtn.disabled = false;
    diceSlider.disabled = false;
}

updateDiceMultiplier();