// dashboard.js
import { db } from '../../js/firebase/config.js';
import { collection, getDocs, query, where, orderBy, limit } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-firestore.js";

async function fetchDashboardData() {
    try {
        // Fetch orders
        const ordersRef = collection(db, 'orders');
        const ordersSnap = await getDocs(ordersRef);
        const orders = ordersSnap.docs.map(doc => doc.data());

        // Fetch products
        const itemsRef = collection(db, 'items');
        const itemsSnap = await getDocs(itemsRef);
        const items = itemsSnap.docs.map(doc => doc.data());

        // Fetch users
        const usersRef = collection(db, 'users');
        const usersSnap = await getDocs(usersRef);
        const users = usersSnap.docs.map(doc => doc.data());

        // Calculate metrics
        const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
        const totalOrders = orders.length;
        const totalProducts = items.length;
        const totalCustomers = users.length;

        // Get recent orders
        const recentOrders = orders
            .sort((a, b) => b.timestamp - a.timestamp)
            .slice(0, 5);

        // Get top selling products
        const productSales = {};
        orders.forEach(order => {
            order.items.forEach(item => {
                productSales[item.name] = (productSales[item.name] || 0) + item.quantity;
            });
        });

        const topProducts = Object.entries(productSales)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 5);

        updateDashboard({
            totalRevenue,
            totalOrders,
            totalProducts,
            totalCustomers,
            recentOrders,
            topProducts
        });

    } catch (error) {
        console.error('Error fetching dashboard data:', error);
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Failed to load dashboard data'
        });
    }
}

function updateDashboard(data) {
    const mainContent = document.querySelector('main');
    
    const dashboardHTML = `
        <div class="container-fluid py-4">
            <!-- Bento Grid Layout -->
            <div class="row g-4">
                <!-- Revenue Card -->
                <div class="col-md-3">
                    <div class="card h-100 border-0 shadow-sm">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-center">
                                <div>
                                    <h6 class="text-muted mb-2">Total Revenue</h6>
                                    <h3 class="mb-0">Rp ${data.totalRevenue.toLocaleString()}</h3>
                                </div>
                                <div class="bg-primary bg-opacity-10 p-3 rounded">
                                    <i class="bi bi-currency-dollar text-primary fs-4"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Orders Card -->
                <div class="col-md-3">
                    <div class="card h-100 border-0 shadow-sm">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-center">
                                <div>
                                    <h6 class="text-muted mb-2">Total Orders</h6>
                                    <h3 class="mb-0">${data.totalOrders}</h3>
                                </div>
                                <div class="bg-success bg-opacity-10 p-3 rounded">
                                    <i class="bi bi-bag-check text-success fs-4"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Products Card -->
                <div class="col-md-3">
                    <div class="card h-100 border-0 shadow-sm">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-center">
                                <div>
                                    <h6 class="text-muted mb-2">Total Products</h6>
                                    <h3 class="mb-0">${data.totalProducts}</h3>
                                </div>
                                <div class="bg-warning bg-opacity-10 p-3 rounded">
                                    <i class="bi bi-box-seam text-warning fs-4"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Customers Card -->
                <div class="col-md-3">
                    <div class="card h-100 border-0 shadow-sm">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-center">
                                <div>
                                    <h6 class="text-muted mb-2">Total Customers</h6>
                                    <h3 class="mb-0">${data.totalCustomers}</h3>
                                </div>
                                <div class="bg-info bg-opacity-10 p-3 rounded">
                                    <i class="bi bi-people text-info fs-4"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Recent Orders -->
                <div class="col-md-8">
                    <div class="card border-0 shadow-sm">
                        <div class="card-body">
                            <h5 class="card-title mb-4">Recent Orders</h5>
                            <div class="table-responsive">
                                <table class="table table-hover">
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>Items</th>
                                            <th>Total</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${data.recentOrders.map(order => `
                                            <tr>
                                                <td>${order.timestamp.toDate().toLocaleDateString()}</td>
                                                <td>${order.items.length} items</td>
                                                <td>Rp ${order.total.toLocaleString()}</td>
                                                <td>
                                                    <span class="badge ${order.status === 'success' ? 'bg-success' : 'bg-warning'}">
                                                        ${order.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Top Products -->
                <div class="col-md-4">
                    <div class="card border-0 shadow-sm h-100">
                        <div class="card-body">
                            <h5 class="card-title mb-4">Top Selling Products</h5>
                            <div class="list-group list-group-flush">
                                ${data.topProducts.map(([name, quantity]) => `
                                    <div class="list-group-item border-0 d-flex justify-content-between align-items-center">
                                        <div>
                                            <h6 class="mb-0">${name}</h6>
                                            <small class="text-muted">Total sold: ${quantity}</small>
                                        </div>
                                        <span class="badge bg-primary rounded-pill">${quantity}</span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    mainContent.innerHTML = dashboardHTML;
}

// Initialize dashboard
fetchDashboardData();