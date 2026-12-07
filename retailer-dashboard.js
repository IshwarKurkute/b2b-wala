const API = "https://b2b-wala.onrender.com";

document.addEventListener('DOMContentLoaded', async () => {
    await loadDashboard();
});

async function loadDashboard() {
    const retailer = JSON.parse(localStorage.getItem('retailer') || '{}');
    const retailerId = retailer._id;

    if (!retailerId) {
        window.location.href = 'retailer-login.html';
        return;
    }

    document.getElementById('welcomeName').textContent = retailer.shopName || 'Retailer';
    document.getElementById('userName').textContent = retailer.shopName || 'Retailer';
    document.getElementById('userAvatar').textContent = (retailer.shopName || 'R')[0].toUpperCase();

    try {
        const ordersRes = await fetch(`${API}/api/orders/retailer/${retailerId}`);
        const ordersData = await ordersRes.json();
        const orders = ordersData.orders || [];

        updateStats(orders);
        renderRecentOrders(orders.slice(0, 5));
    } catch (error) {
        console.error('DASHBOARD ERROR:', error);
        showToast('Failed to load dashboard data', 'error');
    }
}

function updateStats(orders) {
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(o => o.status === 'Pending' || o.status === 'Confirmed' || o.status === 'Processing').length;
    const deliveredOrders = orders.filter(o => o.status === 'Delivered').length;
    const totalSpend = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    document.getElementById('totalOrders').textContent = totalOrders;
    document.getElementById('pendingOrders').textContent = pendingOrders;
    document.getElementById('deliveredOrders').textContent = deliveredOrders;
    document.getElementById('totalSpend').textContent = '₹' + totalSpend.toLocaleString('en-IN');
}

function renderRecentOrders(orders) {
    const tbody = document.getElementById('recentOrdersTable');
    if (orders.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6"><div class="empty-state"><i class="fa fa-shopping-cart empty-state-icon"></i><h3>No orders yet</h3><p>Start shopping from wholesalers</p></div></td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = orders.map(order => `
        <tr>
            <td>#${order._id?.slice(-6).toUpperCase() || 'N/A'}</td>
            <td>${escapeHtml(order.wholesalerName || 'Unknown')}</td>
            <td>${order.items?.length || 0} items</td>
            <td>₹${Number(order.totalAmount || 0).toLocaleString('en-IN')}</td>
            <td><span class="badge ${getStatusBadgeClass(order.status)}">${escapeHtml(order.status || 'Pending')}</span></td>
            <td>${formatDate(order.createdAt)}</td>
        </tr>
    `).join('');
}

function getStatusBadgeClass(status) {
    const classes = {
        'Pending': 'badge-warning',
        'Confirmed': 'badge-primary',
        'Processing': 'badge-primary',
        'Shipped': 'badge-primary',
        'Out for Delivery': 'badge-primary',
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