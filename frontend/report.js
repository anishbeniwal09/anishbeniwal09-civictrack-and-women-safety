const API_BASE = 'http://localhost:8081';
let map;
let marker;

function showMessage(selector, message, success = true) {
    const el = document.getElementById(selector);
    if (!el) return;
    el.textContent = message;
    el.className = success ? 'mt-4 text-center text-sm text-emerald-600' : 'mt-4 text-center text-sm text-red-600';
}

function getToken() {
    return localStorage.getItem('civic_token');
}

function redirectToLogin() {
    if (!getToken()) {
        window.location.href = 'index.html';
    }
}

function initMap(lat = 20.5937, lng = 78.9629) {
    map = L.map('map').setView([lat, lng], 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    marker = L.marker([lat, lng], {draggable: true}).addTo(map);
    marker.on('dragend', event => {
        const position = event.target.getLatLng();
        setLocationFields(position.lat, position.lng);
    });
}

function setLocationFields(lat, lng) {
    document.getElementById('latitude').value = lat.toFixed(6);
    document.getElementById('longitude').value = lng.toFixed(6);
}

function updateDescriptionCounter() {
    const description = document.getElementById('description');
    const counter = document.getElementById('descCounter');
    if (!description || !counter) return;
    counter.textContent = `${description.value.length}/500`;
}

function renderImagePreview() {
    const input = document.getElementById('images');
    const preview = document.getElementById('imagePreview');
    if (!input || !preview) return;
    const files = Array.from(input.files || []).slice(0, 5);

    if (!files.length) {
        preview.innerHTML = '';
        return;
    }

    preview.innerHTML = files.map(file => {
        const src = URL.createObjectURL(file);
        return `<figure class="preview-thumb"><img src="${src}" alt="Selected evidence image" /></figure>`;
    }).join('');
}

function initReportPage() {
    redirectToLogin();
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.clear();
            window.location.href = 'index.html';
        });
    }
    const token = getToken();
    if (!token) {
        showMessage('message', 'Please sign in before reporting an issue.', false);
        setTimeout(() => window.location.href = 'index.html', 1000);
        return;
    }
    document.getElementById('email').value = localStorage.getItem('civic_email') || '';
    initMap();
    updateDescriptionCounter();

    const descriptionInput = document.getElementById('description');
    if (descriptionInput) {
        descriptionInput.addEventListener('input', updateDescriptionCounter);
    }

    const imagesInput = document.getElementById('images');
    if (imagesInput) {
        imagesInput.addEventListener('change', renderImagePreview);
    }

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(pos => {
            const {latitude, longitude} = pos.coords;
            map.setView([latitude, longitude], 13);
            marker.setLatLng([latitude, longitude]);
            setLocationFields(latitude, longitude);
            showMessage('message', 'Location detected automatically.', true);
        }, () => {
            showMessage('message', 'Unable to detect location automatically. Please set your location manually.', false);
        }, {enableHighAccuracy: true, timeout: 8000});
    } else {
        showMessage('message', 'Geolocation is not supported by this browser.', false);
    }

    document.getElementById('geoBtn').addEventListener('click', () => {
        if (!navigator.geolocation) {
            showMessage('message', 'Geolocation not supported', false);
            return;
        }
        navigator.geolocation.getCurrentPosition(r => {
            const {latitude, longitude} = r.coords;
            map.setView([latitude, longitude], 13);
            marker.setLatLng([latitude, longitude]);
            setLocationFields(latitude, longitude);
            showMessage('message', 'Location updated automatically');
        }, () => showMessage('message', 'Unable to detect location', false), {enableHighAccuracy: true, timeout: 8000});
    });

    document.getElementById('reportForm').addEventListener('submit', async event => {
        event.preventDefault();
        const title = document.getElementById('title').value.trim();
        const description = document.getElementById('description').value.trim();
        const email = document.getElementById('email').value.trim();
        const latitude = parseFloat(document.getElementById('latitude').value);
        const longitude = parseFloat(document.getElementById('longitude').value);
        const anonymous = document.getElementById('anonymous').checked;
        const images = document.getElementById('images').files;
        const currentToken = getToken();

        if (!currentToken) {
            showMessage('message', 'Your session has expired. Please log in again.', false);
            setTimeout(() => window.location.href = 'index.html', 1000);
            return;
        }

        if (!title || !description) {
            showMessage('message', 'Please enter title and description.', false);
            return;
        }
        if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
            showMessage('message', 'Please provide a valid location before submitting.', false);
            return;
        }

        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', description);
        formData.append('latitude', latitude);
        formData.append('longitude', longitude);
        formData.append('email', email);
        formData.append('anonymous', anonymous);
        for (let i = 0; i < Math.min(images.length, 5); i++) {
            formData.append('images', images[i]);
        }

        try {
            const response = await fetch(`${API_BASE}/issues/create`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${currentToken}`
                },
                body: formData
            });
            const data = await response.json();
            if (!response.ok) {
                showMessage('message', data.message || `Failed to report issue: ${response.status}`, false);
                return;
            }
            showMessage('message', 'Issue reported successfully. Redirecting to issues page...', true);
            document.getElementById('reportForm').reset();
            renderImagePreview();
            updateDescriptionCounter();
            setTimeout(() => window.location.href = 'issues.html', 1500);
        } catch (error) {
            showMessage('message', 'Submission failed: ' + error.message, false);
        }
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initReportPage);
} else {
    initReportPage();
}
