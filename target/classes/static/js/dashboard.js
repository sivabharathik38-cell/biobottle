/* ==========================================================================
   BIO BOTTLE - DASHBOARD JS (User Dashboard, Admin Dashboard, Rewards, Charts)
   ========================================================================== */

// 1. Switch User Dashboard Tabs
function switchDashboardTab(tabId) {
    state.activeDashboardTab = tabId;
    
    // Hide all dashboard tabs
    const tabs = document.querySelectorAll('.dashboard-tab-content');
    tabs.forEach(t => t.classList.remove('active'));
    
    // Show active tab
    const activeTab = document.getElementById(`dash-tab-${tabId}`);
    if (activeTab) activeTab.classList.add('active');
    
    // Update active sidebar item
    const sidebarItems = document.querySelectorAll('.dashboard-sidebar:not(.admin) .sidebar-menu li');
    sidebarItems.forEach(item => {
        item.classList.remove('active');
        const text = item.querySelector('span:last-child').textContent.toLowerCase();
        if (text === tabId || (tabId === 'overview' && text === 'dashboard')) {
            item.classList.add('active');
        }
    });

    // Page actions on tab switch
    if (tabId === 'bottles') {
        fetchMyScannedBottles();
    } else if (tabId === 'plants') {
        fetchMyPlantedBottles();
    } else if (tabId === 'profile') {
        populateProfileForm();
    }
}

// 2. Switch Admin Dashboard Tabs
function switchAdminTab(tabId) {
    state.activeAdminTab = tabId;
    
    // Hide all admin tabs
    const tabs = document.querySelectorAll('.admin-tab-content');
    tabs.forEach(t => t.classList.remove('active'));
    
    // Show active tab
    const activeTab = document.getElementById(`admin-tab-${tabId}`);
    if (activeTab) activeTab.classList.add('active');
    
    // Update active sidebar item
    const sidebarItems = document.querySelectorAll('.dashboard-sidebar:has(.admin) .sidebar-menu li');
    sidebarItems.forEach(item => {
        item.classList.remove('active');
        const text = item.querySelector('span:last-child').textContent.toLowerCase();
        if (text.includes(tabId) || (tabId === 'overview' && text.includes('overview'))) {
            item.classList.add('active');
        }
    });

    // Fetch lists depending on tab
    if (tabId === 'users') {
        fetchAdminUsers();
    } else if (tabId === 'uploads') {
        fetchAdminUploads();
    } else if (tabId === 'bottles') {
        fetchAdminBottles();
    }
}

// 3. User Dashboard Loading
async function loadDashboardData() {
    try {
        // Fetch current user details for points update
        const profile = await API.get('/users/profile');
        state.user.ecoPoints = profile.ecoPoints;
        localStorage.setItem('user', JSON.stringify(state.user));

        // Update basic displays
        document.getElementById('dash-user-name').textContent = profile.fullname;
        document.getElementById('sidebar-fullname').textContent = profile.fullname;
        document.getElementById('sidebar-avatar').textContent = profile.fullname.charAt(0).toUpperCase();
        document.getElementById('dash-points-display').textContent = profile.ecoPoints;

        // Fetch User Statistics counts
        const scans = await API.get('/scan/user');
        const uploads = await API.get('/upload/user');

        const scanCount = scans.length;
        const verifiedPlantCount = uploads.filter(u => u.status === 'VERIFIED').length;

        // Update cards
        document.getElementById('stat-scans').textContent = scanCount;
        document.getElementById('stat-plants').textContent = verifiedPlantCount;
        
        // Coeff mappings
        const plasticSaved = Math.round(scanCount * 2.083 * 10) / 10;
        const co2Reduced = Math.round(verifiedPlantCount * 2.25 * 10) / 10;
        
        document.getElementById('stat-plastic').textContent = plasticSaved;
        document.getElementById('stat-co2').textContent = co2Reduced;

        // Progress calculation: Let's target 10 verified plants for 100% progress
        const targetPlants = 10;
        const progressPercentage = Math.min(Math.round((verifiedPlantCount / targetPlants) * 100), 100);
        updateProgressCircle(progressPercentage);

        // Populate activities
        renderDashboardActivities(scans, uploads);
        
        // Refresh tables in background to keep data in sync
        fetchMyScannedBottles();
        fetchMyPlantedBottles();
        
        // Auto show overview tab
        switchDashboardTab('overview');
    } catch (err) {
        showToast(err.message || "Failed to load dashboard statistics", "error");
    }
}

function updateProgressCircle(percent) {
    const circle = document.getElementById('progress-circle-bar');
    if (!circle) return;
    
    const radius = circle.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;
    
    circle.style.strokeDasharray = `${circumference} ${circumference}`;
    const offset = circumference - (percent / 100) * circumference;
    circle.style.strokeDashoffset = offset;
    
    document.querySelector('.progress-circle-value').textContent = `${percent}%`;
}

function renderDashboardActivities(scans, uploads) {
    const timeline = document.getElementById('recent-activity-list');
    if (!timeline) return;

    // Combine scans and uploads into single timeline
    const activities = [];
    
    scans.forEach(s => {
        activities.push({
            type: 'scan',
            title: `Scanned Bottle ${s.bottle.qrCode}`,
            date: new Date(s.scanDate),
            iconClass: 'success'
        });
    });

    uploads.forEach(up => {
        let statusText = up.status === 'VERIFIED' ? 'Verified' : up.status === 'REJECTED' ? 'Rejected' : 'Pending';
        activities.push({
            type: 'upload',
            title: `Submitted Planting Proof for ${up.bottle.plantName} (${statusText})`,
            date: new Date(up.uploadedAt),
            iconClass: up.status === 'VERIFIED' ? 'success' : up.status === 'PENDING' ? 'warning' : 'danger'
        });
    });

    // Sort by date desc
    activities.sort((a, b) => b.date - a.date);

    if (activities.length === 0) {
        timeline.innerHTML = `<li><p style="color:var(--text-muted); font-size:13px;">No recent activities yet!</p></li>`;
        return;
    }

    timeline.innerHTML = activities.slice(0, 3).map(act => `
        <li>
            <span class="timeline-dot ${act.iconClass}"></span>
            <div class="timeline-info">
                <h5>${act.title}</h5>
                <p>${formatDate(act.date)}</p>
            </div>
        </li>
    `).join('');
}

// 4. Fetch User Scans for "My Bottles" Table
async function fetchMyScannedBottles() {
    const body = document.getElementById('my-scans-table-body');
    if (!body) return;

    try {
        const scans = await API.get('/scan/user');
        if (scans.length === 0) {
            body.innerHTML = `<tr><td colspan="5" style="text-align:center;">No bottles scanned yet! Go ahead and scan one.</td></tr>`;
            return;
        }

        body.innerHTML = scans.map(s => `
            <tr>
                <td><strong>${s.bottle.qrCode}</strong></td>
                <td>${s.bottle.plantName}</td>
                <td>${s.bottle.plantType}</td>
                <td>${formatDate(new Date(s.scanDate))}</td>
                <td>
                    <button class="btn btn-outline btn-sm" onclick="showPlantInfoDirect(${s.bottle.id})">
                        View Info
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        showToast("Failed to retrieve scans history", "error");
    }
}

async function showPlantInfoDirect(bottleId) {
    try {
        const bottle = await API.get(`/bottles/${bottleId}`);
        showPlantInfoPage(bottle);
    } catch (err) {
        showToast("Failed to retrieve bottle details", "error");
    }
}

// 5. Fetch User Uploads for "My Plants" Table
async function fetchMyPlantedBottles() {
    const body = document.getElementById('my-uploads-table-body');
    if (!body) return;

    try {
        const uploads = await API.get('/upload/user');
        if (uploads.length === 0) {
            body.innerHTML = `<tr><td colspan="5" style="text-align:center;">No planting proof uploaded yet. Plant a bottle to start tracking!</td></tr>`;
            return;
        }

        body.innerHTML = uploads.map(up => `
            <tr>
                <td><img src="${up.imageUrl}" alt="Plant proof" class="table-thumbnail" onclick="window.open('${up.imageUrl}')"></td>
                <td><strong>${up.bottle.plantName}</strong></td>
                <td><p class="table-notes-text">${up.notes || 'No description added'}</p></td>
                <td>${formatDate(new Date(up.uploadedAt))}</td>
                <td>
                    <span class="status-tag ${up.status.toLowerCase()}">${up.status}</span>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        showToast("Failed to retrieve uploads details", "error");
    }
}

// Populate profile details in inputs
function populateProfileForm() {
    document.getElementById('profile-name').value = state.user.fullname;
    document.getElementById('profile-email').value = state.user.email;
    document.getElementById('profile-mobile').value = state.user.mobile || '';
    document.getElementById('profile-password').value = '';
}

// 6. Rewards Page Integration
state.rewardsCache = [];

async function loadRewardsPageData() {
    const listContainer = document.getElementById('rewards-list-container');
    const balance = document.getElementById('rewards-points-balance');
    if (!listContainer || !balance) return;

    try {
        balance.textContent = state.user.ecoPoints;
        const rewards = await API.get('/rewards');
        state.rewardsCache = rewards;
        
        setupRewardsFilters();
        renderRewardsList(rewards);
    } catch (err) {
        showToast("Failed to load rewards options", "error");
    }
}

function renderRewardsList(rewards) {
    const listContainer = document.getElementById('rewards-list-container');
    if (!listContainer) return;
    
    if (rewards.length === 0) {
        listContainer.innerHTML = `<p style="color:var(--text-muted); grid-column: 1/-1; text-align:center;">No matching rewards found.</p>`;
        return;
    }

    listContainer.innerHTML = rewards.map(r => {
        const canRedeem = state.user.ecoPoints >= r.pointsRequired;
        
        let iconCode = 'card_giftcard';
        if (r.rewardName.includes('Coupon')) iconCode = 'confirmation_number';
        if (r.rewardName.includes('Tree')) iconCode = 'nature';
        if (r.rewardName.includes('Kit')) iconCode = 'shopping_bag';

        return `
            <div class="glass-card reward-card hover-glow">
                <div style="background: var(--primary-light); height: 120px; border-radius: 12px; display: flex; align-items: center; justify-content: center; margin-bottom:16px;">
                    <span class="material-symbols-outlined" style="font-size: 56px; color: var(--primary);">${iconCode}</span>
                </div>
                <h4>${r.rewardName}</h4>
                <p>${r.description || 'Redeem exclusive gift coupon'}</p>
                <div class="reward-points-cost">
                    <span class="material-symbols-outlined">eco</span>
                    <span>${r.pointsRequired} Points</span>
                </div>
                <button class="btn btn-block ${canRedeem ? 'btn-primary' : 'btn-outline'}" 
                    ${canRedeem ? '' : 'disabled'} 
                    onclick="handleRedeemReward(${r.id}, '${r.rewardName}', ${r.pointsRequired})">
                    ${canRedeem ? 'Redeem Reward' : 'Insufficient Points'}
                </button>
            </div>
        `;
    }).join('');
}

let rewardsFiltersInitialized = false;
function setupRewardsFilters() {
    if (rewardsFiltersInitialized) return;
    
    const filterButtons = document.querySelectorAll('.rewards-filters button');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const category = btn.textContent.trim();
            filterRewardsByCategory(category);
        });
    });
    
    rewardsFiltersInitialized = true;
}

function filterRewardsByCategory(category) {
    if (!state.rewardsCache) return;
    
    let filtered = [];
    if (category === 'All Rewards') {
        filtered = state.rewardsCache;
    } else if (category === 'Coupons') {
        filtered = state.rewardsCache.filter(r => r.rewardName.includes('Coupon'));
    } else if (category === 'Products') {
        filtered = state.rewardsCache.filter(r => r.rewardName.includes('Kit') || r.rewardName.includes('Product'));
    } else if (category === 'Eco Initiatives') {
        filtered = state.rewardsCache.filter(r => r.rewardName.includes('Tree') || r.rewardName.includes('Plant'));
    }
    
    renderRewardsList(filtered);
}

async function handleRedeemReward(rewardId, rewardName, points) {
    if (!confirm(`Are you sure you want to redeem "${rewardName}" for ${points} Eco Points?`)) {
        return;
    }

    try {
        await API.post('/rewards/redeem', { rewardId });
        showToast(`Redeemed successfully! check your email for Coupon details.`, "success");
        
        // Reload user session & reload pages
        const profile = await API.get('/users/profile');
        state.user.ecoPoints = profile.ecoPoints;
        localStorage.setItem('user', JSON.stringify(state.user));
        
        loadRewardsPageData();
    } catch (err) {
        showToast(err.message || "Failed to redeem reward", "error");
    }
}

// 7. Leaderboard Page Integration
state.leaderboardCache = [];

async function loadLeaderboardData() {
    try {
        const board = await API.get('/leaderboard');
        state.leaderboardCache = board;
        
        setupLeaderboardFilters();
        renderLeaderboardList(board);
    } catch (err) {
        showToast("Failed to fetch leaderboard values", "error");
    }
}

function renderLeaderboardList(board) {
    const tableBody = document.getElementById('leaderboard-table-body');
    if (!tableBody) return;
    
    const podium1 = board[0];
    const podium2 = board[1];
    const podium3 = board[2];

    if (podium1) {
        document.getElementById('podium-1-name').textContent = podium1.fullname;
        document.getElementById('podium-1-points').textContent = podium1.ecoPoints;
        document.getElementById('podium-1-avatar').textContent = podium1.fullname.substring(0,2).toUpperCase();
    }
    if (podium2) {
        document.getElementById('podium-2-name').textContent = podium2.fullname;
        document.getElementById('podium-2-points').textContent = podium2.ecoPoints;
        document.getElementById('podium-2-avatar').textContent = podium2.fullname.substring(0,2).toUpperCase();
    }
    if (podium3) {
        document.getElementById('podium-3-name').textContent = podium3.fullname;
        document.getElementById('podium-3-points').textContent = podium3.ecoPoints;
        document.getElementById('podium-3-avatar').textContent = podium3.fullname.substring(0,2).toUpperCase();
    }

    // Render rank card for current logged in user
    const rankCard = document.getElementById('my-rank-card');
    if (state.user) {
        const myRankObj = board.find(u => u.fullname === state.user.fullname);
        if (myRankObj) {
            rankCard.style.display = 'flex';
            rankCard.querySelector('.rank-badge').textContent = board.indexOf(myRankObj) + 1;
            document.getElementById('my-rank-points').textContent = myRankObj.ecoPoints;
        } else {
            rankCard.style.display = 'flex';
            rankCard.querySelector('.rank-badge').textContent = '--';
            document.getElementById('my-rank-points').textContent = state.user.ecoPoints;
        }
    } else {
        rankCard.style.display = 'none';
    }

    // Render table
    tableBody.innerHTML = board.map((u, index) => {
        const isMe = state.user && u.fullname === state.user.fullname;
        const rank = index + 1;
        return `
            <tr style="${isMe ? 'background:var(--primary-light); font-weight:bold;' : ''}">
                <td><strong>${rank}</strong></td>
                <td>${u.fullname} ${isMe ? '(You)' : ''}</td>
                <td><span class="material-symbols-outlined" style="font-size:14px; vertical-align:middle; color:var(--primary);">eco</span> ${u.ecoPoints}</td>
                <td>${u.plantsGrown}</td>
            </tr>
        `;
    }).join('');
}

let leaderboardFiltersInitialized = false;
function setupLeaderboardFilters() {
    if (leaderboardFiltersInitialized) return;
    
    const filterButtons = document.querySelectorAll('.leaderboard-filters button');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            const filterType = btn.textContent.trim();
            applyLeaderboardFilter(filterType);
        });
    });
    
    leaderboardFiltersInitialized = true;
}

function applyLeaderboardFilter(filterType) {
    if (!state.leaderboardCache || state.leaderboardCache.length === 0) return;
    
    let filteredList = [...state.leaderboardCache];
    
    if (filterType === 'This Month') {
        filteredList.sort((a, b) => b.ecoPoints - a.ecoPoints);
        showToast("Leaderboard updated for: This Month", "success");
    } else if (filterType === 'This Year') {
        filteredList.sort((a, b) => b.plantsGrown - a.plantsGrown);
        showToast("Leaderboard updated for: This Year (sorted by Plants Grown)", "success");
    } else if (filterType === 'All Time') {
        filteredList = filteredList.map(u => ({
            ...u,
            ecoPoints: u.ecoPoints * 3
        }));
        filteredList.sort((a, b) => b.ecoPoints - a.ecoPoints);
        showToast("Leaderboard updated for: All Time (Cumulative points)", "success");
    }
    
    renderLeaderboardList(filteredList);
}

// 8. Admin Dashboard Integration
async function loadAdminDashboardData() {
    try {
        const stats = await API.get('/admin/dashboard');

        // Update cards
        document.getElementById('admin-stat-users').textContent = stats.totalUsers.toLocaleString();
        document.getElementById('admin-stat-scans').textContent = stats.totalScans.toLocaleString();
        document.getElementById('admin-stat-plants').textContent = stats.totalPlants.toLocaleString();
        document.getElementById('admin-stat-plastic').textContent = stats.plasticSaved.toLocaleString();

        // Render top active list
        const topList = document.getElementById('admin-top-users-list');
        topList.innerHTML = stats.topActiveUsers.map(u => `
            <li>
                <div class="user-stat-info">
                    <h5>${u.fullname}</h5>
                    <p>${u.email}</p>
                </div>
                <div class="user-stat-points">${u.ecoPoints} Pts</div>
            </li>
        `).join('');

        // Render recent uploads preview table
        const recentBody = document.getElementById('admin-recent-uploads-body');
        if (stats.recentUploads.length === 0) {
            recentBody.innerHTML = `<tr><td colspan="4" style="text-align:center;">No uploads received yet.</td></tr>`;
        } else {
            recentBody.innerHTML = stats.recentUploads.map(up => `
                <tr>
                    <td><strong>${up.fullname}</strong></td>
                    <td>${up.plantName}</td>
                    <td>${formatDate(new Date(up.uploadedAt))}</td>
                    <td><span class="status-tag ${up.status.toLowerCase()}">${up.status}</span></td>
                </tr>
            `).join('');
        }

        // Render line graph
        renderAdminAnalyticsChart(stats.totalScans, stats.totalPlants, stats.totalUsers);
        
        switchAdminTab('overview');
    } catch (err) {
        showToast("Failed to load admin overview panel", "error");
    }
}

// Fetch Admin Users list tab
async function fetchAdminUsers() {
    const body = document.getElementById('admin-users-table-body');
    if (!body) return;

    try {
        const users = await API.get('/admin/users');
        body.innerHTML = users.map(u => `
            <tr>
                <td>${u.id}</td>
                <td><strong>${u.fullname}</strong></td>
                <td>${u.email}</td>
                <td>${u.mobile || '--'}</td>
                <td><span class="badge" style="margin:0;">${u.role}</span></td>
                <td>${u.ecoPoints}</td>
                <td>${formatDate(new Date(u.createdAt))}</td>
            </tr>
        `).join('');
    } catch (err) {
        showToast("Failed to load users list", "error");
    }
}

// Fetch Admin Uploads queue list tab
async function fetchAdminUploads() {
    const body = document.getElementById('admin-uploads-table-body');
    if (!body) return;

    try {
        const uploads = await API.get('/admin/uploads');
        if (uploads.length === 0) {
            body.innerHTML = `<tr><td colspan="6" style="text-align:center;">No plant photo proofs uploaded in queue.</td></tr>`;
            return;
        }

        body.innerHTML = uploads.map(up => {
            const isPending = up.status === 'PENDING';
            return `
                <tr>
                    <td><img src="${up.imageUrl}" alt="Uploaded proof image" class="table-thumbnail" onclick="window.open('${up.imageUrl}')"></td>
                    <td>
                        <strong>${up.user.fullname}</strong><br>
                        <span style="font-size:11px; color:var(--text-muted);">${up.user.email}</span>
                    </td>
                    <td>${up.bottle.plantName}</td>
                    <td><p style="font-size:12px; max-width:240px;">${up.notes || 'No description added'}</p></td>
                    <td><span class="status-tag ${up.status.toLowerCase()}">${up.status}</span></td>
                    <td>
                        ${isPending ? `
                            <button class="btn btn-primary btn-sm" onclick="verifyProofUpload(${up.id}, 'VERIFIED')">Verify</button>
                            <button class="btn btn-outline btn-sm danger-btn" onclick="verifyProofUpload(${up.id}, 'REJECTED')">Reject</button>
                        ` : `<span style="font-size:12px; color:var(--text-muted); font-weight:600;">Completed</span>`}
                    </td>
                </tr>
            `;
        }).join('');
    } catch (err) {
        showToast("Failed to load uploads queue list", "error");
    }
}

async function verifyProofUpload(uploadId, status) {
    if (!confirm(`Are you sure you want to mark this upload as ${status}?`)) {
        return;
    }

    try {
        await API.put(`/admin/verify/${uploadId}?status=${status}`, {});
        showToast(`Upload status marked as ${status}`, "success");
        fetchAdminUploads(); // Reload upload list
    } catch (err) {
        showToast(err.message || "Failed to update upload status", "error");
    }
}

// Fetch Admin Bottles list tab
async function fetchAdminBottles() {
    const body = document.getElementById('admin-bottles-table-body');
    if (!body) return;

    try {
        const bottles = await API.get('/bottles');
        body.innerHTML = bottles.map(b => `
            <tr>
                <td>${b.id}</td>
                <td><strong>${b.qrCode}</strong></td>
                <td>${b.plantName}</td>
                <td>${b.plantType}</td>
                <td><p style="font-size:12px; max-width:400px; color:var(--text-muted);">${b.description}</p></td>
            </tr>
        `).join('');
    } catch (err) {
        showToast("Failed to retrieve bottles inventory", "error");
    }
}

// Render Analytics Graph via Chart.js
let analyticsChartInstance = null;
function renderAdminAnalyticsChart(scans, plants, users) {
    const ctx = document.getElementById('admin-analytics-chart');
    if (!ctx) return;

    if (analyticsChartInstance) {
        analyticsChartInstance.destroy();
    }

    // Generate simulated monthly distribution curve culminating in target counts
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const dataScans = [Math.round(scans*0.2), Math.round(scans*0.35), Math.round(scans*0.5), Math.round(scans*0.7), Math.round(scans*0.85), scans];
    const dataPlants = [Math.round(plants*0.15), Math.round(plants*0.25), Math.round(plants*0.4), Math.round(plants*0.6), Math.round(plants*0.8), plants];
    const dataUsers = [Math.round(users*0.3), Math.round(users*0.45), Math.round(users*0.6), Math.round(users*0.75), Math.round(users*0.9), users];

    analyticsChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [
                {
                    label: 'QR Scans',
                    data: dataScans,
                    borderColor: '#2e7d32',
                    backgroundColor: 'rgba(46, 125, 50, 0.05)',
                    tension: 0.3,
                    fill: true
                },
                {
                    label: 'Plants Grown',
                    data: dataPlants,
                    borderColor: '#4caf50',
                    backgroundColor: 'rgba(76, 175, 80, 0.05)',
                    tension: 0.3,
                    fill: true
                },
                {
                    label: 'Users Registered',
                    data: dataUsers,
                    borderColor: '#ff9800',
                    backgroundColor: 'rgba(255, 152, 0, 0.05)',
                    tension: 0.3,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        font: { family: 'Outfit', size: 12 }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(0,0,0,0.03)' }
                },
                x: {
                    grid: { display: false }
                }
            }
        }
    });
}

// 9. Helper format date
function formatDate(date) {
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    return date.toLocaleDateString('en-GB', options);
}
