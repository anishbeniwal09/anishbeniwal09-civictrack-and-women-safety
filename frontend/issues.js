const API_BASE = 'http://localhost:8081';

function getToken() {
    return localStorage.getItem('civic_token');
}

function isAdmin() {
    return localStorage.getItem('civic_role') === 'ADMIN';
}

function initIssuesPage() {
    const token = getToken();
    if (!token) {
        window.location.href = 'index.html';
        return;
    }
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.clear();
            window.location.href = 'index.html';
        });
    }
    const filterBtn = document.getElementById('filterBtn');
    if (filterBtn) {
        filterBtn.addEventListener('click', loadIssues);
    }
    loadIssues();
    subscribeRealtimeUpdates();
}

async function loadIssues() {
    const filterEmail = document.getElementById('filterEmail').value.trim().toLowerCase();
    const response = await fetch(`${API_BASE}/issues/all`);
    const issues = await response.json();
    const filtered = filterEmail ? issues.filter(issue => issue.email.toLowerCase().includes(filterEmail)) : issues;
    renderSections(filtered);
    renderAllIssues(filtered);
}

function renderSections(issues) {
    const reported = issues.filter(issue => issue.status === 'Reported');
    const inProgress = issues.filter(issue => issue.status === 'In Progress');
    const resolved = issues.filter(issue => issue.status === 'Resolved');
    document.getElementById('reportedSection').innerHTML = reported.map(renderIssueSnippet).join('');
    document.getElementById('inProgressSection').innerHTML = inProgress.map(renderIssueSnippet).join('');
    document.getElementById('resolvedSection').innerHTML = resolved.map(renderIssueSnippet).join('');
}

function renderIssueSnippet(issue) {
    return `<div class="rounded-xl border border-slate-200 p-4 bg-slate-50">
        <h3 class="font-semibold">${issue.title}</h3>
        <p class="text-sm text-slate-500">${issue.email}</p>
        <div class="mt-2 text-sm text-slate-600">${issue.description.slice(0, 90)}...</div>
    </div>`;
}

function renderAllIssues(issues) {
    const container = document.getElementById('allIssues');
    container.innerHTML = issues.map(issue => {
        const imgUrls = issue.imageUrls ? issue.imageUrls.split(',') : [];
        const mapLink = `https://www.openstreetmap.org/?mlat=${issue.latitude}&mlon=${issue.longitude}#map=16/${issue.latitude}/${issue.longitude}`;
        const statusOptions = isAdmin() ? `
            <select data-issue-id="${issue.id}" class="mt-2 rounded-lg border border-slate-300 px-3 py-2">
                <option ${issue.status === 'Reported' ? 'selected' : ''}>Reported</option>
                <option ${issue.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                <option ${issue.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
            </select>
            <button data-id="${issue.id}" class="update-status btn-primary ml-3 px-3 py-2">Update</button>` : '';
        return `<div class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div class="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h3 class="text-xl font-semibold">${issue.title}</h3>
                        <p class="text-sm text-slate-500">${issue.email}</p>
                    </div>
                    <span class="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">${issue.status}</span>
                </div>
                <p class="mt-4 text-slate-600">${issue.description}</p>
                <div class="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                        ${imgUrls.map(url => `<img src="${url}" class="h-32 w-full rounded-lg object-cover" alt="issue image" />`).join('')}
                    </div>
                    <div class="rounded-xl border border-slate-200 p-4">
                        <p class="text-sm text-slate-500">Latitude: ${issue.latitude}</p>
                        <p class="text-sm text-slate-500">Longitude: ${issue.longitude}</p>
                        <p class="mt-2 text-sm"><a href="${mapLink}" target="_blank" class="accent-text hover:underline">Open location in map</a></p>
                    </div>
                </div>
                <div class="mt-4 flex flex-wrap items-center gap-3">${statusOptions}</div>
            </div>`;
    }).join('');
    addStatusUpdateHandlers();
}

function addStatusUpdateHandlers() {
    document.querySelectorAll('.update-status').forEach(button => {
        button.addEventListener('click', async () => {
            const id = button.getAttribute('data-id');
            const select = document.querySelector(`select[data-issue-id="${id}"]`);
            if (!select) return;
            const status = select.value;
            const token = getToken();
            await fetch(`${API_BASE}/issues/update-status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({issueId: id, status})
            });
            loadIssues();
        });
    });
}

function subscribeRealtimeUpdates() {
    const eventSource = new EventSource(`${API_BASE}/issues/stream`);
    eventSource.addEventListener('issue-update', () => {
        loadIssues();
    });
    eventSource.onerror = () => eventSource.close();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initIssuesPage);
} else {
    initIssuesPage();
}
