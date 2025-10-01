// product.js
import { db } from './firebase/config.js';
import { collection, getDocs, doc, setDoc, getDoc, addDoc } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-firestore.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-auth.js";

const auth = getAuth();

// Function to fetch items from Firestore
async function fetchItems() {
    const loadingElement = document.getElementById("loading");
    const itemList = document.getElementById("item-list");

    try {
        loadingElement.style.display = "flex"; // Show loading spinner

        const querySnapshot = await getDocs(collection(db, "items"));

        querySnapshot.forEach((doc) => {
            const itemData = doc.data();
            const itemCard = `
                <div class="col-12 col-md-4 mb-4">
                    <div class="card">
                        <img src="${itemData.imageUrl}" class="card-img-top" alt="${itemData.name}">
                        <div class="card-body">
                            <h5 class="card-title">${itemData.name}</h5>
                            <p class="card-text">Description: ${itemData.description}</p>
                            <p class="card-text">Price: ${itemData.harga}</p>
                            <button class="btn btn-primary add-to-cart-btn" data-item-id="${doc.id}">
                                <i class="fas fa-shopping-cart"></i> Add to Cart
                            </button>
                        </div>
                    </div>
                </div>
            `;
            itemList.innerHTML += itemCard;
        });

        // Add event listeners to "Add to Cart" buttons after they are created
        const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
        addToCartButtons.forEach(button => {
            button.addEventListener('click', handleAddToCart);
        });

    } catch (error) {
        console.error("Error fetching items: ", error);
        loadingElement.innerHTML = `<p>Failed to load data. Please try again later.</p>`;
    } finally {
        loadingElement.remove();
    }
}

async function handleAddToCart(event) {
    const itemId = event.currentTarget.dataset.itemId;

    // Get the currently authenticated user
    const user = auth.currentUser;

    if (user) {
        // User is signed in
        const userId = user.uid;

        // Get item data from Firestore
        const itemDocRef = doc(db, "items", itemId);
        const itemDocSnap = await getDoc(itemDocRef);

        if (itemDocSnap.exists()) {
            const itemData = itemDocSnap.data();

            // Add item to the user's cart in Firestore
            const cartItem = {
                itemId: itemId,
                name: itemData.name,
                price: itemData.harga,
                imageUrl: itemData.imageUrl,
                quantity: 1, // You can add quantity selection later
            };

            // Use addDoc to automatically generate a unique ID for each item in the cart
            const cartRef = collection(db, `carts/${userId}/items`);
            try {
                await addDoc(cartRef, cartItem);
                console.log("Item added to cart:", cartItem);
                // alert("Item added to cart!");
                Swal.fire({
                    icon: 'success',
                    title: 'Item added to cart!',
                    showConfirmButton: false,
                    timer: 1500
                })
            } catch (error) {
                console.error("Error adding item to cart: ", error);
                // alert("Failed to add item to cart. Please try again.");
                Swal.fire({
                    icon: 'error',
                    title: 'Oops...',
                    text: 'Failed to add item to cart. Please try again.',
                })
            }
        } else {
            console.error("Item not found.");
            // alert("Item not found.");
            Swal.fire({
                icon: 'error',
                title: 'Oops...',
                text: 'Item not found.',
            })
        }
    } else {
        // User is not signed in
        // alert("Please sign in to add items to your cart.");
        Swal.fire({
            icon: 'warning',
            title: 'Please sign in',
            text: 'Please sign in to add items to your cart.',
        }).then((result) => {
            if (result.isConfirmed) {
                window.location.href = "../page/login.html";
            }
        })
    }
}

// Listen for authentication state changes
onAuthStateChanged(auth, (user) => {
    if (user) {
        // User is signed in
        console.log("User is signed in:", user.uid);
    } else {
        // User is signed out
        console.log("User is signed out");
    }
});

document.addEventListener("DOMContentLoaded", function() {
    fetchItems();
});