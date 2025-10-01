import { db } from '../../js/firebase/config.js';
import { collection, getDocs, doc, updateDoc, query, where, getDoc } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-firestore.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-auth.js";

const auth = getAuth();

async function fetchOrders() {
    const ordersContainer = document.querySelector('main');

    try {
        const ordersRef = collection(db, 'orders');
        const q = query(ordersRef);
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            ordersContainer.innerHTML = `<p class="text-center">No orders found.</p>`;
            return;
        }

        let ordersHTML = `
            <div class="table-responsive">
                <table class="table table-striped">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>User</th>
                            <th>Email</th>
                            <th>Date</th>
                            <th>Total</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        for (const orderDoc of querySnapshot.docs) {
            const order = orderDoc.data();
            const orderDate = order.timestamp.toDate().toLocaleDateString();

            let userName = order.userId;
            let userEmail = '';

            try {
                const userRef = doc(db, 'users', order.userId);
                const userSnap = await getDoc(userRef);
                if (userSnap.exists()) {
                    userName = userSnap.data().name || order.userId;
                    userEmail = userSnap.data().email;
                }
            } catch (error) {
                console.error("Error fetching user info:", error);
            }

            // Updated status box styling
            let statusStyle = '';
            switch (order.status) {
                case 'success':
                    statusStyle = `
                        background-color: #4CAF50;
                        color: white;
                        padding: 6px 12px;
                        border-radius: 4px;
                        display: inline-block;
                        font-weight: 500;
                    `;
                    break;
                case 'processing':
                    statusStyle = `
                        background-color: #FFC107;
                        color: black;
                        padding: 6px 12px;
                        border-radius: 4px;
                        display: inline-block;
                        font-weight: 500;
                    `;
                    break;
                default:
                    statusStyle = `
                        background-color: #9E9E9E;
                        color: white;
                        padding: 6px 12px;
                        border-radius: 4px;
                        display: inline-block;
                        font-weight: 500;
                    `;
            }

            ordersHTML += `
                <tr>
                    <td>${orderDoc.id}</td>
                    <td>${userName}</td>
                    <td>${userEmail}</td>
                    <td>${orderDate}</td>
                    <td>Rp ${order.total}</td>
                    <td><span style="${statusStyle}">${order.status}</span></td>
                    <td>
                        <button class="btn btn-sm btn-primary" data-order-id="${orderDoc.id}" onclick="handleViewOrder('${orderDoc.id}')">View</button>
                        ${auth.currentUser && auth.currentUser.email === 'admin@gmail.com' ? `<button class="btn btn-sm btn-success" data-order-id="${orderDoc.id}" onclick="handleUpdateStatus('${orderDoc.id}', 'success')">Mark as Success</button>` : ''}
                    </td>
                </tr>
            `;
        }

        ordersHTML += `
                    </tbody>
                </table>
            </div>
        `;

        ordersContainer.innerHTML = ordersHTML;

    } catch (error) {
        console.error("Error fetching orders: ", error);
        ordersContainer.innerHTML = `<p class="text-center">Error loading orders. Please try again later.</p>`;
    }
}

// Rest of the code remains the same...
window.handleUpdateStatus = async (orderId, newStatus) => {
    onAuthStateChanged(auth, async (user) => {
        if (user) {
            if (user.email !== 'admin@gmail.com') {
                Swal.fire({
                    icon: 'error',
                    title: 'Unauthorized',
                    text: 'You are not authorized to update order status.',
                });
                return;
            }
    
            try {
                const orderRef = doc(db, 'orders', orderId);
                await updateDoc(orderRef, {
                    status: newStatus
                });
                console.log("Order status updated to:", newStatus);
                fetchOrders();
            } catch (error) {
                console.error("Error updating order status: ", error);
                Swal.fire({
                    icon: 'error',
                    title: 'Oops...',
                    text: 'Failed to update order status.',
                });
            }
        } else {
            Swal.fire({
                icon: 'warning',
                title: 'Please Log In',
                text: 'Please log in to update order status.',
            }).then((result) => {
                if (result.isConfirmed) {
                  window.location.href = "../page/login.html";
                }
            });
        }
    });
};

window.handleViewOrder = async (orderId) => {
    try {
        // Fetch the order details
        const orderRef = doc(db, 'orders', orderId);
        const orderSnap = await getDoc(orderRef);
        
        if (!orderSnap.exists()) {
            Swal.fire({
                icon: 'error',
                title: 'Order not found',
                text: 'The requested order could not be found.',
            });
            return;
        }

        const orderData = orderSnap.data();
        const orderDate = orderData.timestamp.toDate().toLocaleString();

        // Create HTML for items list
        let itemsHTML = orderData.items.map(item => `
            <div class="d-flex align-items-center mb-2">
                <img src="${item.imageUrl}" alt="${item.name}" style="width: 50px; height: 50px; object-fit: cover; margin-right: 10px;">
                <div>
                    <div><strong>${item.name}</strong></div>
                    <div>Quantity: ${item.quantity}</div>
                    <div>Price: Rp ${item.price.toLocaleString()}</div>
                    <div>Subtotal: Rp ${(item.price * item.quantity).toLocaleString()}</div>
                </div>
            </div>
        `).join('');

        // Create status badge HTML
        let statusBadge = '';
        switch (orderData.status) {
            case 'success':
                statusBadge = '<span class="badge bg-success">Success</span>';
                break;
            case 'processing':
                statusBadge = '<span class="badge bg-warning text-dark">Processing</span>';
                break;
            default:
                statusBadge = '<span class="badge bg-secondary">Unknown</span>';
        }

        Swal.fire({
            title: `Order Details - #${orderId}`,
            html: `
                <div class="text-start">
                    <div class="mb-3">
                        <strong>Order Date:</strong><br>
                        ${orderDate}
                    </div>
                    <div class="mb-3">
                        <strong>Status:</strong><br>
                        ${statusBadge}
                    </div>
                    <div class="mb-3">
                        <strong>Items Ordered:</strong>
                        <div class="mt-2">
                            ${itemsHTML}
                        </div>
                    </div>
                    <div class="mt-3">
                        <strong>Total Amount:</strong><br>
                        Rp ${orderData.total.toLocaleString()}
                    </div>
                </div>
            `,
            width: 600,
            showConfirmButton: true,
            confirmButtonText: 'Close',
            customClass: {
                container: 'order-details-modal'
            }
        });

    } catch (error) {
        console.error("Error fetching order details: ", error);
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Failed to load order details. Please try again.',
        });
    }
};

onAuthStateChanged(auth, (user) => {
    if (user) {
        console.log("User is signed in:", user.uid);
        fetchOrders();
    } else {
        console.log("User is signed out");
        Swal.fire({
            title: 'Please Sign In',
            text: 'You need to be signed in to view orders.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sign In',
            cancelButtonText: 'Cancel'
        }).then((result) => {
            if (result.isConfirmed) {
                window.location.href = '../page/login.html';
            } else {
                const ordersContainer = document.querySelector('.container');
                ordersContainer.innerHTML = `<p class="text-center">Please sign in to view orders.</p>`;
            }
        });
    }
});