(function () {
    const COLLAPSED_STORAGE_KEY = 'b2b_sidebar_collapsed';
    const MOBILE_BREAKPOINT = 768;

    const ROLE_CONFIGS = {
        wholesaler: {
            homeHref: 'wholesaler-dashboard.html',
            roleLabel: 'Wholesaler',
            defaultName: 'Wholesaler',
            defaultInitial: 'W',
            sections: [
                {
                    title: 'Main',
                    items: [
                        { href: 'wholesaler-dashboard.html', icon: 'fa-home', label: 'Dashboard' },
                        { href: 'products.html', icon: 'fa-box', label: 'Products' },
                        { href: 'orders.html', icon: 'fa-shopping-cart', label: 'Orders' },
                        { href: '#', icon: 'fa-warehouse', label: 'Inventory' }
                    ]
                },
                {
                    title: 'Business',
                    items: [
                        { href: '#', icon: 'fa-store', label: 'Retailers' },
                        { href: 'drivers.html', icon: 'fa-truck', label: 'Drivers', match: ['drivers.html', 'add-driver.html'] },
                        { href: 'payment-settings.html', icon: 'fa-money-bill-wave', label: 'Payments' },
                        { href: '#', icon: 'fa-chart-line', label: 'Reports' }
                    ]
                },
                {
                    title: 'Settings',
                    items: [
                        { href: '#', icon: 'fa-cog', label: 'Settings' }
                    ]
                }
            ]
        },
        retailer: {
            homeHref: 'retailer-dashboard.html',
            roleLabel: 'Retailer',
            defaultName: 'Retailer',
            defaultInitial: 'R',
            sections: [
                {
                    title: 'Main',
                    items: [
                        { href: 'retailer-dashboard.html', icon: 'fa-home', label: 'Dashboard' },
                        { href: 'retailer-wholesalers.html', icon: 'fa-store', label: 'Wholesalers' },
                        { href: 'retailer-products.html', icon: 'fa-box', label: 'Products' },
                        { href: 'retailer-orders.html', icon: 'fa-file-invoice', label: 'My Orders' }
                    ]
                },
                {
                    title: 'Account',
                    items: [
                        { href: '#', icon: 'fa-truck', label: 'Track Order' },
                        { href: '#', icon: 'fa-user', label: 'Profile' },
                        { href: '#', icon: 'fa-star', label: 'Reviews' },
                        { href: '#', icon: 'fa-cog', label: 'Settings' }
                    ]
                }
            ]
        },
        driver: {
            homeHref: 'driver-dashboard.html',
            roleLabel: 'Driver',
            defaultName: 'Driver',
            defaultInitial: 'D',
            showDriverStatus: true,
            sections: [
                {
                    title: 'Main',
                    items: [
                        { href: 'driver-dashboard.html', icon: 'fa-home', label: 'Dashboard' },
                        { href: '#', icon: 'fa-truck', label: "Today's Deliveries" },
                        { href: '#', icon: 'fa-map-marker-alt', label: 'Delivery Route' },
                        { href: 'driver-orders.html', icon: 'fa-box', label: 'Assigned Orders' },
                        { href: '#', icon: 'fa-check-circle', label: 'Delivered Orders' },
                        { href: '#', icon: '#', icon: 'fa-clock', label: 'Pending Deliveries', isPlaceholder: true }
                    ]
                },
                {
                    title: 'Account',
                    items: [
                        { href: '#', icon: 'fa-user', label: 'Profile' },
                        { href: '#', icon: 'fa-cog', label: 'Settings' }
                    ]
                }
            ]
        }
    };

    function getCurrentPageName() {
        const path = window.location.pathname || '';
        const file = path.split('/').pop();
        return file || 'index.html';
    }

    function getStoredUser(role, config) {
        try {
            const raw = localStorage.getItem(role);
            const user = raw ? JSON.parse(raw) : {};
            const displayName =
                role === 'retailer'
                    ? (user && (user.shopName || user.name)) || config.defaultName
                    : (user && user.name) || config.defaultName;
            const initial = (displayName || config.defaultInitial).trim().charAt(0).toUpperCase() || config.defaultInitial;
            return { displayName, initial };
        } catch (e) {
            return { displayName: config.defaultName, initial: config.defaultInitial };
        }
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function isItemActive(item, currentPage) {
        if (!item.href || item.href === '#') return false;
        if (Array.isArray(item.match)) {
            return item.match.includes(currentPage);
        }
        return item.href === currentPage;
    }

    function buildSidebarHtml(role, config) {
        const currentPage = getCurrentPageName();
        const { displayName, initial } = getStoredUser(role, config);

        const sectionsHtml = config.sections
            .map((section) => {
                const itemsHtml = section.items
                    .map((item) => {
                        const activeClass = isItemActive(item, currentPage) ? ' active' : '';
                        const ariaCurrent = activeClass ? ' aria-current="page"' : '';
                        return `
                            <a href="${item.href}" class="nav-item${activeClass}" title="${escapeHtml(item.label)}"${ariaCurrent}>
                                <i class="fa ${item.icon}" aria-hidden="true"></i>
                                <span>${escapeHtml(item.label)}</span>
                            </a>
                        `;
                    })
                    .join('');
                return `
                    <div class="nav-section">
                        <div class="nav-section-title">${escapeHtml(section.title)}</div>
                        ${itemsHtml}
                    </div>
                `;
            })
            .join('');

        const driverStatusHtml = config.showDriverStatus
            ? `
                <div class="driver-status-row">
                    <span id="driverStatusDot" class="badge badge-success status-dot"></span>
                    <span id="driverStatusText">Available</span>
                </div>
            `
            : '';

        return `
            <div class="sidebar-header">
                <a href="${config.homeHref}" class="sidebar-logo" aria-label="B2B Wala Home">B2B Wala</a>
                <button type="button" class="sidebar-toggle" id="sidebarToggle" aria-label="Collapse sidebar" aria-expanded="true">
                    <i class="fa fa-chevron-left" id="sidebarToggleIcon" aria-hidden="true"></i>
                </button>
                <button type="button" class="sidebar-mobile-close" id="sidebarMobileClose" aria-label="Close menu">
                    <i class="fa fa-times" aria-hidden="true"></i>
                </button>
            </div>

            <nav class="sidebar-nav" aria-label="${escapeHtml(config.roleLabel)} navigation">
                ${sectionsHtml}
            </nav>

            <div class="sidebar-footer">
                <div class="user-info">
                    <div class="user-avatar" id="userAvatar">${escapeHtml(initial)}</div>
                    <div class="user-details">
                        <div class="user-name" id="userName">${escapeHtml(displayName)}</div>
                        <div class="user-role">${escapeHtml(config.roleLabel)}</div>
                    </div>
                </div>
                ${driverStatusHtml}
                <a href="index.html" class="btn btn-secondary logout-btn w-full" title="Logout">
                    <i class="fa fa-sign-out-alt" aria-hidden="true"></i>
                    <span>Logout</span>
                </a>
            </div>
        `;
    }

    function ensureBackdrop() {
        let backdrop = document.getElementById('sidebarBackdrop');
        if (!backdrop) {
            backdrop = document.createElement('div');
            backdrop.id = 'sidebarBackdrop';
            backdrop.className = 'sidebar-backdrop';
            backdrop.setAttribute('aria-hidden', 'true');
            document.body.appendChild(backdrop);
        }
        return backdrop;
    }

    function setupSidebarInteractions(sidebar) {
        if (!sidebar || sidebar.dataset.sidebarInitialized === 'true') return;
        sidebar.dataset.sidebarInitialized = 'true';

        const toggle = document.getElementById('sidebarToggle');
        const icon = document.getElementById('sidebarToggleIcon');
        const mobileBtn = document.getElementById('mobileMenuBtn');
        const mobileClose = document.getElementById('sidebarMobileClose');
        const backdrop = ensureBackdrop();

        function syncCollapseIcon() {
            if (!icon) return;
            const collapsed = sidebar.classList.contains('collapsed');
            icon.classList.toggle('fa-chevron-left', !collapsed);
            icon.classList.toggle('fa-chevron-right', collapsed);
            if (toggle) {
                toggle.setAttribute('aria-expanded', String(!collapsed));
                toggle.setAttribute('aria-label', collapsed ? 'Expand sidebar' : 'Collapse sidebar');
            }
        }

        function setMobileOpen(isOpen) {
            sidebar.classList.toggle('open', isOpen);
            backdrop.classList.toggle('active', isOpen);
            document.body.classList.toggle('sidebar-open', isOpen);
            if (mobileBtn) {
                mobileBtn.setAttribute('aria-expanded', String(isOpen));
            }
        }

        // Restore desktop collapsed preference
        try {
            if (window.innerWidth > MOBILE_BREAKPOINT && localStorage.getItem(COLLAPSED_STORAGE_KEY) === 'true') {
                sidebar.classList.add('collapsed');
            }
        } catch (e) {
            // ignore storage access issues
        }
        syncCollapseIcon();

        if (toggle) {
            toggle.addEventListener('click', () => {
                sidebar.classList.toggle('collapsed');
                syncCollapseIcon();
                try {
                    localStorage.setItem(COLLAPSED_STORAGE_KEY, String(sidebar.classList.contains('collapsed')));
                } catch (e) {
                    // ignore
                }
            });
        }

        if (mobileBtn) {
            mobileBtn.setAttribute('aria-expanded', 'false');
            mobileBtn.setAttribute('aria-controls', 'sidebar');
            mobileBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                setMobileOpen(!sidebar.classList.contains('open'));
            });
        }

        if (mobileClose) {
            mobileClose.addEventListener('click', () => setMobileOpen(false));
        }

        backdrop.addEventListener('click', () => setMobileOpen(false));

        sidebar.addEventListener('click', (e) => {
            const link = e.target.closest('a.nav-item');
            if (link && window.innerWidth <= MOBILE_BREAKPOINT) {
                setMobileOpen(false);
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && sidebar.classList.contains('open')) {
                setMobileOpen(false);
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > MOBILE_BREAKPOINT) {
                setMobileOpen(false);
                try {
                    if (localStorage.getItem(COLLAPSED_STORAGE_KEY) === 'true') {
                        sidebar.classList.add('collapsed');
                    }
                } catch (e) {
                    // ignore
                }
                syncCollapseIcon();
            }
        });
    }

    function initAppSidebar(explicitRole) {
        const layout = document.querySelector('.sidebar-layout');
        const sidebar = document.getElementById('sidebar');
        if (!sidebar) return;

        const role =
            explicitRole ||
            sidebar.getAttribute('data-role') ||
            (layout && layout.getAttribute('data-role'));

        const config = role && ROLE_CONFIGS[role];
        if (config) {
            sidebar.innerHTML = buildSidebarHtml(role, config);
        }

        setupSidebarInteractions(sidebar);
    }

    window.initAppSidebar = initAppSidebar;

    if (document.getElementById('sidebar')) {
        initAppSidebar();
    } else if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => initAppSidebar());
    } else {
        initAppSidebar();
    }
})();
