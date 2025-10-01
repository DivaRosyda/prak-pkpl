// main.js
import { db } from './firebase/config.js';
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-firestore.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-firestore.js";

// Fungsi untuk mengambil data produk dari Firestore
async function fetchProducts() {
    const productsCol = collection(db, 'items');
    const productSnapshot = await getDocs(productsCol);
    const productsList = productSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })); // Sertakan ID dokumen
    console.log('Data Produk:', productsList);
    return productsList;
}

const auth = getAuth();

// Fungsi untuk memilih 3 produk secara acak
function getRandomProducts(products, count = 3) {
    const shuffled = products.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
}

// Fungsi untuk menampilkan produk di halaman
async function displayFeaturedProducts() {
    const loading = document.getElementById('loading');
    loading.style.display = 'block';

    try {
        const products = await fetchProducts();
        const randomProducts = getRandomProducts(products);

        const productContainer = document.querySelector('.featured-products .row');
        productContainer.innerHTML = '';

        randomProducts.forEach(product => {
            const productCard = document.createElement('div');
            productCard.classList.add('col-md-4', 'mb-4');
            productCard.innerHTML = `
            <div class="card">
                <img src="${product.imageUrl}" class="card-img-top" alt="${product.name}">
                <div class="card-body">
                    <h5 class="card-title">${product.name}</h5>
                    <p class="card-text">${product.description}</p>
                    <a href="./page/product.html?id=${product.id}" class="btn btn-primary">Beli Sekarang</a>
                </div>
            </div>
            `;
            productContainer.appendChild(productCard);
        });

        loading.style.display = 'none';
    } catch (error) {
        console.error('Error fetching products:', error);
        loading.innerHTML = 'Terjadi kesalahan dalam memuat data produk.';
    }
}

// Panggil fungsi untuk menampilkan produk unggulan
displayFeaturedProducts();

function updateNavbar() {
    const loginNavItem = document.getElementById('loginNavItem');
    const loginLink = document.getElementById('loginLink');

    onAuthStateChanged(auth, (user) => {
        if (user) {
            // User is signed in, see docs for a list of available properties
            // https://firebase.google.com/docs/reference/js/firebase.User
            const uid = user.uid;

            // Get user data from Firestore
            const userRef = doc(db, "users", uid);
            getDoc(userRef).then((docSnap) => {
                if (docSnap.exists()) {
                    const userName = docSnap.data().name;
                    loginLink.textContent = `Hello, ${userName}`;
                    loginLink.href = '#'; // Prevent default navigation

                    // Add event listener for click
                    loginLink.addEventListener('click', handleLoginLinkClick);

                    // Remove logout function from onclick
                    loginNavItem.onclick = null;
                } else {
                    console.log("No such document!");
                }
            }).catch((error) => {
                console.log("Error getting document:", error);
            });
        } else {
            // User is signed out
            loginLink.textContent = 'Sign in';
            loginLink.href = '../page/login.html';
            loginNavItem.onclick = null;

            // Remove event listener if not logged in
            loginLink.removeEventListener('click', handleLoginLinkClick);
        }
    });
}

function handleLoginLinkClick(event) {
    event.preventDefault(); // Prevent page reload

    // Check if logout button already exists
    const existingLogoutButton = document.getElementById('logoutButton');
    if (existingLogoutButton) {
        existingLogoutButton.remove();
        return; // Exit the function if the button exists
    }

    // Create logout button
    const logoutButton = document.createElement('button');
    logoutButton.id = 'logoutButton';
    logoutButton.textContent = 'Logout';
    logoutButton.classList.add('btn', 'btn-danger', 'btn-sm', 'ms-2');
    logoutButton.onclick = logout;

    // Append the button next to the login link
    loginLink.parentNode.appendChild(logoutButton);
}

function logout() {
    signOut(auth)
        .then(() => {
            // Sign-out successful.
            updateNavbar();
            window.location.href = '../index.html';
        })
        .catch((error) => {
            // An error happened.
            console.error("Sign-out error:", error);
        });
}

updateNavbar();