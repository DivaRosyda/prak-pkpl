// customer.js
import { db } from '../../js/firebase/config.js';
import { collection, getDocs, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-firestore.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-auth.js";

const auth = getAuth();

async function fetchCustomers() {
    const customersContainer = document.querySelector('main');

    try {
        const usersRef = collection(db, 'users');
        const querySnapshot = await getDocs(usersRef);

        if (querySnapshot.empty) {
            customersContainer.innerHTML = `<p class="text-center">No customers found.</p>`;
            return;
        }

        let customersHTML = `
            <div class="table-responsive">
                <table class="table table-striped">
                    <thead>
                        <tr>
                            <th>User ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        querySnapshot.forEach((doc) => {
            const user = doc.data();
            customersHTML += `
                <tr>
                    <td>${doc.id}</td>
                    <td>${user.name || 'N/A'}</td>
                    <td>${user.email}</td>
                    <td>
                        <button class="btn btn-sm btn-danger" data-user-id="${doc.id}" onclick="handleDeleteCustomer('${doc.id}')">Delete</button>
                    </td>
                </tr>
            `;
        });

        customersHTML += `
                    </tbody>
                </table>
            </div>
        `;

        customersContainer.innerHTML = customersHTML;

    } catch (error) {
        console.error("Error fetching customers: ", error);
        customersContainer.innerHTML = `<p class="text-center">Error loading customers. Please try again later.</p>`;
    }
}

// Function to handle deleting a customer
window.handleDeleteCustomer = async (userId) => {
    if (confirm(`Are you sure you want to delete the user with ID: ${userId}?`)) {
        try {
            const userRef = doc(db, 'users', userId);
            await deleteDoc(userRef);
            console.log("User deleted successfully");
            fetchCustomers(); // Refresh the customer list
        } catch (error) {
            console.error("Error deleting customer: ", error);
            alert("Failed to delete customer. Please try again.");
        }
    }
};

// Check if the current user is an admin
function isAdmin(user) {
    return user && user.email === 'admin@gmail.com';
}

// Listen for authentication state changes
onAuthStateChanged(auth, (user) => {
    if (isAdmin(user)) {
        console.log("Admin user is signed in:", user.uid);
        fetchCustomers();
    } else {
        console.log("User is not an admin or is signed out");
        // Redirect to login page or show appropriate message
        const customersContainer = document.querySelector('main');
        customersContainer.innerHTML = `<p class="text-center">You must be an admin to view this page.</p>`;
    }
});