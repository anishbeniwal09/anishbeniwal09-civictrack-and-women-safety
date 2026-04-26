const API_BASE = 'http://localhost:8081';

function getToken() {
    return localStorage.getItem('civic_token');
}

function redirectToLogin() {
    if (!getToken()) {
        window.location.href = 'index.html';
    }
}

function formatPercent(value, total) {
    if (!total) return '0%';
    return `${Math.round((value / total) * 100)}%`;
}

function renderTimeline(issues) {
    const timeline = document.getElementById('activityTimeline');
    if (!timeline) return;
    if (!issues.length) {
        timeline.innerHTML = '<p class="text-slate-500">No recent activity to display yet.</p>';
        return;
    }

    const sorted = [...issues].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 6);
    timeline.innerHTML = sorted.map(issue => `
        <article class="timeline-item">
            <div class="timeline-dot" aria-hidden="true"></div>
            <div class="timeline-content">
                <p class="timeline-time">${new Date(issue.createdAt).toLocaleString()}</p>
                <h3 class="font-semibold">${issue.title}</h3>
                <p class="text-sm text-slate-600 mt-1">Status: ${issue.status}</p>
            </div>
        </article>
    `).join('');
}

function initDashboard() {
    redirectToLogin();
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.clear();
            window.location.href = 'index.html';
        });
    }
    loadDashboardData();
    subscribeRealtimeUpdates();
}

async function loadDashboardData() {
    const token = getToken();
    const [allResponse, myResponse] = await Promise.all([
        fetch(`${API_BASE}/issues/all`),
        fetch(`${API_BASE}/issues/my`, {headers: {'Authorization': `Bearer ${token}`}})
    ]);
    const allIssues = await allResponse.json();
    const myIssues = myResponse.ok ? await myResponse.json() : [];

    document.getElementById('totalIssues').textContent = allIssues.length;
    document.getElementById('myIssuesCount').textContent = myIssues.length;

    const reportedCount = allIssues.filter(issue => issue.status === 'Reported').length;
    const progressCount = allIssues.filter(issue => issue.status === 'In Progress').length;
    const resolvedCount = allIssues.filter(issue => issue.status === 'Resolved').length;

    document.getElementById('reportedCount').textContent = reportedCount;
    document.getElementById('inProgressCount').textContent = progressCount;
    document.getElementById('resolvedCount').textContent = resolvedCount;
    document.getElementById('trendReported').textContent = formatPercent(reportedCount, allIssues.length);
    document.getElementById('trendProgress').textContent = formatPercent(progressCount, allIssues.length);
    document.getElementById('trendResolved').textContent = formatPercent(resolvedCount, allIssues.length);

    const latest = [...myIssues].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
    document.getElementById('latestStatus').textContent = latest ? `${latest.title} — ${latest.status}` : 'No reports yet';

    const recentList = document.getElementById('recentIssues');
    recentList.innerHTML = myIssues.slice(0, 5).map(issue => {
        return `<div class="rounded-xl border border-slate-200 p-4">
            <div class="flex items-center justify-between gap-3">
                <div>
                    <h3 class="font-semibold">${issue.title}</h3>
                    <p class="text-sm text-slate-500">${new Date(issue.createdAt).toLocaleString()}</p>
                </div>
                <span class="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">${issue.status}</span>
            </div>
            <p class="mt-3 text-slate-600">${issue.description.slice(0, 140)}...</p>
        </div>`;
    }).join('');

    renderTimeline(myIssues);
}

function subscribeRealtimeUpdates() {
    const eventSource = new EventSource(`${API_BASE}/issues/stream`);
    eventSource.addEventListener('issue-update', () => {
        loadDashboardData();
    });
    eventSource.onerror = () => {
        eventSource.close();
    };
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDashboard);
} else {
    initDashboard();
}
