const API = "https://b2b-wala.onrender.com";
const LOCAL_API = "http://localhost:5000";
const IS_LOCAL = ["localhost", "127.0.0.1"].includes(window.location.hostname);

window.handleProductImageError = function (img) {
    const fallback = img.getAttribute('data-fallback-src');
    if (fallback && img.src !== fallback) {
        img.removeAttribute('data-fallback-src');
        img.src = fallback;
        return;
    }
    const placeholder = document.createElement('div');
    placeholder.className = 'product-image-placeholder';
    placeholder.style.width = '40px';
    placeholder.style.height = '40px';
    placeholder.innerHTML = '<i class="fa fa-box"></i>';
    img.replaceWith(placeholder);
};

document.addEventListener('DOMContentLoaded', async () => {
    await loadDashboard();
});

async function loadDashboard() {
    const wholesaler = JSON.parse(localStorage.getItem('wholesaler') || '{}');
    const wholesalerId = localStorage.getItem('wholesalerId');

    if (!wholesalerId) {
        window.location.href = 'wholesaler-login.html';
        return;
    }

    document.getElementById('welcomeName').textContent = wholesaler.name || 'Wholesaler';
    document.getElementById('userName').textContent = wholesaler.name || 'Wholesaler';
    document.getElementById('userAvatar').textContent = (wholesaler.name || 'W')[0].toUpperCase();

    try {
        const [productsRes, ordersRes] = await Promise.all([
            fetch(`${API}/api/products/wholesaler/${wholesalerId}`),
            fetch(`${API}/api/orders/wholesaler/${wholesalerId}`)
        ]);

        const productsData = await productsRes.json();
        const ordersData = await ordersRes.json();

        const products = productsData.products || [];
        const orders = ordersData.orders || [];

        updateStats(products, orders);
        renderRecentOrders(orders.slice(0, 5));
        renderLowStock(products.filter(p => p.stock <= 10).slice(0, 5));
    } catch (error) {
        console.error('DASHBOARD ERROR:', error);
        showToast('Failed to load dashboard data', 'error');
    }
}

function updateStats(products, orders) {
    const totalProducts = products.length;
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(o => o.status === 'Pending').length;
    const todaysSales = orders
        .filter(o => {
            const orderDate = new Date(o.createdAt);
            const today = new Date();
            return orderDate.toDateString() === today.toDateString();
        })
        .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    document.getElementById('totalProducts').textContent = totalProducts;
    document.getElementById('totalOrders').textContent = totalOrders;
    document.getElementById('pendingOrders').textContent = pendingOrders;
    document.getElementById('todaysSales').textContent = '₹' + todaysSales.toLocaleString('en-IN');
}

function renderRecentOrders(orders) {
    const tbody = document.getElementById('recentOrdersTable');
    if (orders.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6"><div class="empty-state"><i class="fa fa-shopping-cart empty-state-icon"></i><h3>No orders yet</h3><p>Orders will appear here</p></div></td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = orders.map(order => `
        <tr>
            <td>#${order._id?.slice(-6).toUpperCase() || 'N/A'}</td>
            <td>${escapeHtml(order.retailerName || 'Unknown')}</td>
            <td>${order.items?.length || 0} items</td>
            <td>₹${Number(order.totalAmount || 0).toLocaleString('en-IN')}</td>
            <td><span class="badge ${getStatusBadgeClass(order.status)}">${escapeHtml(order.status || 'Pending')}</span></td>
            <td>${formatDate(order.createdAt)}</td>
        </tr>
    `).join('');
}

function renderLowStock(products) {
    const tbody = document.getElementById('lowStockTable');
    if (products.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4"><div class="empty-state"><i class="fa fa-check-circle empty-state-icon" style="color: var(--success)"></i><h3>All stocked up!</h3><p>No low stock products</p></div></td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = products.map(product => `
        <tr>
            <td>
                <div style="display: flex; align-items: center; gap: 10px;">
                    ${product.image
                        ? `<img src="${IS_LOCAL ? LOCAL_API : API}/uploads/${encodeURIComponent(product.image)}"${IS_LOCAL ? ` data-fallback-src="${API}/uploads/${encodeURIComponent(product.image)}"` : ''} alt="" style="width: 40px; height: 40px; border-radius: 8px; object-fit: cover;" onerror="handleProductImageError(this)">`
                        : '<div class="product-image-placeholder" style="width: 40px; height: 40px;"><i class="fa fa-box"></i></div>'}
                    <span>${escapeHtml(product.productName)}</span>
                </div>
            </td>
            <td>${escapeHtml(product.category)}</td>
            <td>${product.stock} ${product.unit || 'Piece'}</td>
            <td><span class="badge ${product.stock === 0 ? 'badge-danger' : 'badge-warning'}">${product.stock === 0 ? 'Out of Stock' : 'Low Stock'}</span></td>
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