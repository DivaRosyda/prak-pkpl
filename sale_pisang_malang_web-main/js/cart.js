// cart.js (Modified)
import { db } from './firebase/config.js';
import { collection, getDocs, doc, query, where, deleteDoc, addDoc, setDoc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-firestore.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-auth.js";

const auth = getAuth();

async function fetchCartItems() {
    const user = auth.currentUser;

    if (user) {
        const userId = user.uid;
        const cartRef = collection(db, `carts/${userId}/items`);
        const cartItemsContainer = document.getElementById('cartSection'); // Target cart section

        try {
            const q = query(cartRef);
            const querySnapshot = await getDocs(q);

            if (querySnapshot.empty) {
                cartItemsContainer.innerHTML = `<p class="text-center">Your cart is empty.</p>`;
                return;
            }

            let cartItemsHTML = `
                <table class="table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Name</th>
                            <th>Price</th>
                            <th>Quantity</th>
                            <th>Subtotal</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
            `;

            let total = 0;
            let cartItems = [];

            querySnapshot.forEach((doc) => {
                const item = doc.data();
                const subtotal = item.price * item.quantity;
                total += subtotal;
                cartItems.push({ id: doc.id, ...item });

                cartItemsHTML += `
                    <tr>
                        <td><img src="${item.imageUrl}" alt="${item.name}" width="50"></td>
                        <td>${item.name}</td>
                        <td>Rp ${item.price}</td>
                        <td>${item.quantity}</td>
                        <td>Rp ${subtotal}</td>
                        <td>
                            <button class="btn btn-danger btn-sm delete-item-btn" data-doc-id="${doc.id}">
                                <i class="fas fa-trash"></i> Delete
                            </button>
                        </td>
                    </tr>
                `;
            });

            cartItemsHTML += `
                    </tbody>
                </table>
                <div class="text-end">
                    <h4>Total: Rp ${total}</h4>
                    <button class="btn btn-primary" id="checkoutBtn">Checkout</button>
                </div>
            `;

            cartItemsContainer.innerHTML = cartItemsHTML;

            const deleteButtons = document.querySelectorAll('.delete-item-btn');
            deleteButtons.forEach(button => {
                button.addEventListener('click', handleDeleteItem);
            });

            const checkoutBtn = document.getElementById('checkoutBtn');
            checkoutBtn.addEventListener('click', () => handleCheckout(userId, cartItems, total));

        } catch (error) {
            console.error("Error fetching cart items: ", error);
            cartItemsContainer.innerHTML = `<p class="text-center">Error loading cart items. Please try again later.</p>`;
        }
    } else {
        handleUserNotSignedIn();
    }
}

async function handleDeleteItem(event) {
    const docId = event.currentTarget.dataset.docId;
    const user = auth.currentUser;

    if (user) {
        const userId = user.uid;
        const cartItemRef = doc(db, `carts/${userId}/items/${docId}`);

        try {
            await deleteDoc(cartItemRef);
            console.log("Item removed from cart");
            // Use SweetAlert for success message
            Swal.fire({
                icon: 'success',
                title: 'Item removed from cart!',
                showConfirmButton: false,
                timer: 1500
            });
            // Refresh the cart display
            fetchCartItems();
        } catch (error) {
            console.error("Error removing item from cart: ", error);
            // Use SweetAlert for error message
            Swal.fire({
                icon: 'error',
                title: 'Oops...',
                text: 'Failed to remove item from cart. Please try again.',
            });
        }
    } else {
        // This shouldn't happen since only signed-in users can reach this point
        console.error("User not signed in.");
    }
}

async function handleCheckout(userId, cartItems, total) {
    const orderRef = collection(db, 'orders');

    try {
        // Create new order document
        const newOrder = await addDoc(orderRef, {
            userId: userId,
            items: cartItems,
            total: total,
            status: 'processing', // Initial status is 'processing'
            timestamp: new Date()
        });

        console.log("Order placed successfully:", newOrder.id);

        // Clear the user's cart
        const cartRef = collection(db, `carts/${userId}/items`);
        const cartSnapshot = await getDocs(cartRef);
        cartSnapshot.forEach(async (doc) => {
            await deleteDoc(doc.ref);
        });

        // Use SweetAlert for success message
        Swal.fire({
            icon: 'success',
            title: 'Order placed successfully!',
            showConfirmButton: false,
            timer: 1500
        });

        fetchCartItems(); // Refresh cart to show it's empty

        // Check if the user is the admin
        if (auth.currentUser.email === 'admin@gmail.com') {
            // Admin-specific action: update order status (example)
            const orderDocRef = doc(db, 'orders', newOrder.id);
            await updateOrderStatus(orderDocRef, 'success'); // You can change this to 'processing' or other statuses
        }

    } catch (error) {
        console.error("Error placing order: ", error);
        // Use SweetAlert for error message
        Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: 'Failed to place order. Please try again.',
        });
    }
}

// Function to update order status (restricted to admin)
window.updateOrderStatus = async (orderId, newStatus) => {
    const user = auth.currentUser;
    if (user && user.email === 'admin@gmail.com') {
      try {
        const orderRef = doc(db, 'orders', orderId);
        await updateDoc(orderRef, {
            status: newStatus
        });
        console.log("Order status updated to:", newStatus);
  
        // Show success message using SweetAlert2
        Swal.fire({
          icon: 'success',
          title: 'Order status updated!',
          text: `Order status has been updated to ${newStatus}.`,
          confirmButtonText: 'OK'
        });
  
        // Refresh the orders list
        fetchOrders();
      } catch (error) {
        console.error("Error updating order status: ", error);
  
        // Show error message using SweetAlert2
        Swal.fire({
          icon: 'error',
          title: 'Oops...',
          text: 'Failed to update order status.',
        });
      }
    } else {
      // Show error message using SweetAlert2
      Swal.fire({
        icon: 'error',
        title: 'Unauthorized',
        text: 'You are not authorized to perform this action.',
      });
    }
  };

function handleUserNotSignedIn() {
    const cartItemsContainer = document.getElementById('cartSection'); // Target cart section
    cartItemsContainer.innerHTML = `
        <h1 class="text-center">Please sign in to view your cart.</h1>
        <div class="text-center">
            <button class="btn btn-primary" id="signInBtn">Sign In</button>
        </div>
    `;

    const signInBtn = document.getElementById('signInBtn');
    signInBtn.addEventListener('click', () => {
        window.location.href = '../page/login.html';
    });
}

async function fetchOrders() {
    const user = auth.currentUser;

    if (user) {
        const userId = user.uid;
        const ordersRef = collection(db, 'orders');
        const ordersContainer = document.getElementById('orderSection'); // Target order section

        try {
            // Fetch only orders for the current user
            const q = query(ordersRef, where("userId", "==", userId));
            const querySnapshot = await getDocs(q);

            if (querySnapshot.empty) {
                ordersContainer.innerHTML = `<p class="text-center">You have no orders yet.</p>`;
                return;
            }

            let ordersHTML = `
                <table class="table">
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Date</th>
                            <th>Total</th>
                            <th>Status</th>
                            ${auth.currentUser.email === 'admin@gmail.com' ? '<th>Action</th>' : ''}
                        </tr>
                    </thead>
                    <tbody>
            `;

            querySnapshot.forEach((doc) => {
                const order = doc.data();
                const orderDate = order.timestamp.toDate().toLocaleDateString();

                ordersHTML += `
                    <tr>
                        <td>${doc.id}</td>
                        <td>${orderDate}</td>
                        <td>Rp ${order.total}</td>
                        <td>${order.status}</td>
                        ${auth.currentUser.email === 'admin@gmail.com' ? `<td><button class="btn btn-success btn-sm" data-order-id="${doc.id}" onclick="window.updateOrderStatus('${doc.id}', 'success')">Mark as Success</button></td>` : ''}
                    </tr>
                `;
            });

            ordersHTML += `
                    </tbody>
                </table>
            `;

            ordersContainer.innerHTML = ordersHTML;

        } catch (error) {
            console.error("Error fetching orders: ", error);
            ordersContainer.innerHTML = `<p class="text-center">Error loading orders. Please try again later.</p>`;
        }
    } else {
        // User is not signed in (shouldn't normally happen on this page)
        handleUserNotSignedIn();
    }
}

// Listen for authentication state changes
onAuthStateChanged(auth, (user) => {
    if (user) {
        console.log("User is signed in:", user.uid);
        fetchCartItems();
        fetchOrders();
    } else {
        console.log("User is signed out");
        handleUserNotSignedIn();
    }
});