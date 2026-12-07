const API = "https://b2b-wala.onrender.com";

let isAvailable = true;

document.addEventListener('DOMContentLoaded', async () => {
    await loadDashboard();
    setupAvailabilityToggle();
});

async function loadDashboard() {
    const driver = JSON.parse(localStorage.getItem('driver') || '{}');
    const driverId = driver._id;

    if (!driverId) {
        window.location.href = 'driver-login.html';
        return;
    }

    document.getElementById('welcomeName').textContent = driver.name || 'Driver';
    document.getElementById('userName').textContent = driver.name || 'Driver';
    document.getElementById('userAvatar').textContent = (driver.name || 'D')[0].toUpperCase();

    try {
        const ordersRes = await fetch(`${API}/api/orders/driver/${driverId}`);
        const ordersData = await ordersRes.json();
        const orders = ordersData.orders || [];

        updateStats(orders);
        renderTodaysDeliveries(orders.filter(o => o.status !== 'Delivered').slice(0, 10));
        renderDeliveryHistory(orders.filter(o => o.status === 'Delivered').slice(0, 10));
    } catch (error) {
        console.error('DASHBOARD ERROR:', error);
        showToast('Failed to load dashboard data', 'error');
    }
}

function updateStats(orders) {
    const assignedOrders = orders.filter(o => o.status !== 'Delivered').length;
    const pendingDeliveries = orders.filter(o => o.status === 'Assigned' || o.status === 'Out for Delivery').length;
    const deliveredOrders = orders.filter(o => o.status === 'Delivered').length;
    const todaysEarnings = orders
        .filter(o => {
            if (o.status !== 'Delivered' || !o.deliveredAt) return false;
            const deliveredDate = new Date(o.deliveredAt);
            const today = new Date();
            return deliveredDate.toDateString() === today.toDateString();
        })
        .reduce((sum, o) => sum + (o.deliveryFee || 0), 0);

    document.getElementById('assignedOrders').textContent = assignedOrders;
    document.getElementById('pendingDeliveries').textContent = pendingDeliveries;
    document.getElementById('deliveredOrders').textContent = deliveredOrders;
    document.getElementById('todaysEarnings').textContent = '₹' + todaysEarnings.toLocaleString('en-IN');
}

function renderTodaysDeliveries(orders) {
    const tbody = document.getElementById('todaysDeliveriesTable');
    if (orders.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6"><div class="empty-state"><i class="fa fa-truck empty-state-icon"></i><h3>No active deliveries</h3><p>You're all caught up!</p></div></td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = orders.map(order => {
        const statusClass = getStatusBadgeClass(order.status);
        let actionBtn = '';
        if (order.status === 'Assigned') {
            actionBtn = `<button class="btn btn-primary btn-sm" onclick="startDelivery('${order._id}')"><i class="fa fa-play"></i> Start</button>`;
        } else if (order.status === 'Out for Delivery') {
            actionBtn = `<button class="btn btn-success btn-sm" onclick="completeDelivery('${order._id}')"><i class="fa fa-check"></i> Complete</button>`;
        }

        return `
            <tr>
                <td>#${order._id?.slice(-6).toUpperCase() || 'N/A'}</td>
                <td>${escapeHtml(order.retailerName || 'Unknown')}</td>
                <td>${escapeHtml(order.deliveryAddress || 'N/A')}</td>
                <td>${order.items?.map(i => i.productName).join(', ') || 'N/A'}</td>
                <td><span class="badge ${statusClass}">${escapeHtml(order.status || 'Assigned')}</span></td>
                <td>${actionBtn}</td>
            </tr>
        `;
    }).join('');
}

function renderDeliveryHistory(orders) {
    const tbody = document.getElementById('deliveryHistoryTable');
    if (orders.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4"><div class="empty-state"><i class="fa fa-history empty-state-icon"></i><h3>No delivery history</h3><p>Completed deliveries will appear here</p></div></td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = orders.map(order => `
        <tr>
            <td>${formatDate(order.deliveredAt || order.createdAt)}</td>
            <td>1 Order</td>
            <td>₹${Number(order.deliveryFee || 0).toLocaleString('en-IN')}</td>
            <td><span class="badge badge-success">Completed</span></td>
        </tr>
    `).join('');
}

function getStatusBadgeClass(status) {
    const classes = {
        'Assigned': 'badge-primary',
        'Out for Delivery': 'badge-warning',
        'Delivered': 'badge-success',
        'Cancelled': 'badge-danger'
    };
    return classes[status] || 'badge-neutral';
}

function formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return 'N/A';
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function setupAvailabilityToggle() {
    const btn = document.getElementById('toggleAvailability');
    const icon = document.getElementById('availabilityIcon');
    const text = document.getElementById('availabilityText');
    const statusDot = document.getElementById('driverStatusDot');
    const statusText = document.getElementById('driverStatusText');

    btn?.addEventListener('click', () => {
        isAvailable = !isAvailable;
        if (isAvailable) {
            btn.classList.remove('btn-secondary');
            btn.classList.add('btn-primary');
            icon.className = 'fa fa-circle';
            text.textContent = 'Go Offline';
            statusDot.className = 'badge badge-success';
            statusText.textContent = 'Available';
            showToast('You are now available for deliveries', 'success');
        } else {
            btn.classList.remove('btn-primary');
            btn.classList.add('btn-secondary');
            icon.className = 'fa fa-pause-circle';
            text.textContent = 'Go Online';
            statusDot.className = 'badge badge-neutral';
            statusText.textContent = 'Offline';
            showToast('You are now offline', 'info');
        }
    });
}

async function startDelivery(orderId) {
    showToast('Starting delivery...', 'info');
    // TODO: Implement API call
}

async function completeDelivery(orderId) {
    showToast('Completing delivery...', 'info');
    // TODO: Implement API call
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icons = { success: 'fa-check-circle', error: 'fa-times-circle', info: 'fa-info-circle', warning: 'fa-exclamation-triangle' };
    toast.innerHTML = `<i class="fa ${icons[type]}"></i> ${message}`;
    container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}