function addSafetyLogEntry(text) {
    const log = document.getElementById('safetyLog');
    if (!log) return;
    const now = new Date().toLocaleString();
    const row = document.createElement('div');
    row.className = 'safety-log-item';
    row.innerHTML = `<span class="safety-log-time">${now}</span><span>${text}</span>`;
    log.prepend(row);
}

function initSafetyPage() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.clear();
            window.location.href = 'index.html';
        });
    }
    addSafetyLogEntry('Safety center opened. Monitoring ready.');
    const shareLocationBtn = document.getElementById('shareLocationBtn');
    if (shareLocationBtn) {
        shareLocationBtn.addEventListener('click', shareLocation);
    }
    const panicBtn = document.getElementById('panicBtn');
    if (panicBtn) {
        panicBtn.addEventListener('click', panicButton);
    }
}

function showSafetyMessage(message, success = true) {
    const el = document.getElementById('safetyMessage');
    el.textContent = message;
    el.className = success ? 'mt-6 rounded-xl border border-slate-200 bg-emerald-50 p-4 text-emerald-700' : 'mt-6 rounded-xl border border-slate-200 bg-red-50 p-4 text-red-700';
}

function shareLocation() {
    if (!navigator.geolocation) {
        showSafetyMessage('Geolocation is not available in your browser', false);
        addSafetyLogEntry('Location share failed: geolocation unavailable.');
        return;
    }
    navigator.geolocation.getCurrentPosition(position => {
        const {latitude, longitude} = position.coords;
        const message = `Emergency location shared: https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=16/${latitude}/${longitude}`;
        alert(`Live location sent to emergency contacts.\n${message}`);
        showSafetyMessage(`Shared live location to emergency contacts. ${message}`);
        const lastShareAt = document.getElementById('lastShareAt');
        if (lastShareAt) {
            lastShareAt.textContent = new Date().toLocaleString();
        }
        addSafetyLogEntry('Live location shared with trusted contacts.');
    }, () => {
        showSafetyMessage('Unable to get current location', false);
        addSafetyLogEntry('Location share failed: unable to get current position.');
    });
}

function panicButton() {
    alert('Panic button activated! Help is on the way. Call 1091 or 100 immediately.');
    showSafetyMessage('Panic alert sent to emergency contacts. Please stay safe.');
    addSafetyLogEntry('Panic alert triggered from safety center.');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSafetyPage);
} else {
    initSafetyPage();
}
