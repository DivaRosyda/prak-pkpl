// auth.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    updateProfile
} from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore, doc, setDoc } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDV-QlaodqO5U3jN9MT6JL1px-z97reRLQ",
    authDomain: "sale-pisang-malang-9e8be.firebaseapp.com",
    projectId: "sale-pisang-malang-9e8be",
    storageBucket: "sale-pisang-malang-9e8be.firebasestorage.app",
    messagingSenderId: "284059382139",
    appId: "1:284059382139:web:789d01d5d4a38e7219cdde",
    measurementId: "G-82RYPV9C2Z"
  };

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app); // Initialize Firestore

// Check if we are on the signup page
if (window.location.pathname.includes('signup.html')) {
    const form = document.querySelector('form');
    const emailInput = document.getElementById('floatingInput');
    const passwordInput = document.getElementById('floatingPassword');
    const nameInput = document.getElementById('floatingName');
    const confirmPasswordInput = document.getElementById('floatingConfirmPassword');

    if (form) {
        form.addEventListener('submit', (event) => {
            event.preventDefault();

            if (passwordInput.value !== confirmPasswordInput.value) {
                // alert('Passwords do not match!');
                Swal.fire({
                    icon: "error",
                    title: "Oops...",
                    text: "Passwords do not match!",
                  });
                return;
            }

            createUserWithEmailAndPassword(auth, emailInput.value, passwordInput.value)
                .then((userCredential) => {
                    const user = userCredential.user;
                    updateProfile(user, {
                        displayName: nameInput.value
                    }).then(() => {
                        // Add user data to Firestore
                        const userRef = doc(db, "users", user.uid);
                        setDoc(userRef, {
                            name: nameInput.value,
                            email: emailInput.value,
                            uid: user.uid // You can store the user's UID as well
                        })
                        .then(() => {
                            // alert('Registration successful!');
                            Swal.fire({
                                icon: "success",
                                title: "Registration successful!",
                                showConfirmButton: false,
                                timer: 1500,
                              }).then(() => {
                                window.location.href = 'login.html';
                              });
                        })
                        .catch((error) => {
                            console.error("Error writing document: ", error);
                            // alert('Registration failed: ' + error.message);
                            Swal.fire({
                                icon: "error",
                                title: "Oops...",
                                text: "Registration failed: " + error.message,
                            });
                        });
                    }).catch((error) => {
                        console.error('Error updating profile:', error);
                        // alert('Registration failed: ' + error.message);
                        Swal.fire({
                            icon: "error",
                            title: "Oops...",
                            text: "Registration failed: " + error.message,
                        });
                    });
                })
                .catch((error) => {
                    console.error('Registration failed:', error);
                    // alert('Registration failed: ' + error.message);
                    Swal.fire({
                        icon: "error",
                        title: "Oops...",
                        text: "Registration failed: " + error.message,
                    });
                });
        });
    }
}

// Check if we are on the login page
if (window.location.pathname.includes('login.html')) {
    const form = document.querySelector('form');
    const emailInput = document.getElementById('floatingInput');
    const passwordInput = document.getElementById('floatingPassword');

    if (form) {
        form.addEventListener('submit', (event) => {
            event.preventDefault();

            const email = emailInput.value;
            const password = passwordInput.value;

            if (email === 'admin@gmail.com' && password === 'admin123') {
                signInWithEmailAndPassword(auth, email, password)
                    .then((userCredential) => {
                        const user = userCredential.user;
                        sessionStorage.setItem('loggedIn', 'true');
                        sessionStorage.setItem('userName', 'Admin');
                        window.location.href = '../page/dashboard_admin/dashboard_index.html';
                    })
                    .catch((error) => {
                        console.error('Admin login failed:', error);
                        // alert('Admin login failed: ' + error.message);
                        Swal.fire({
                            icon: "error",
                            title: "Oops...",
                            text: "Admin login failed: " + error.message,
                        });
                    });
                return;
            }

            signInWithEmailAndPassword(auth, email, password)
                .then((userCredential) => {
                    const user = userCredential.user;
                    sessionStorage.setItem('loggedIn', 'true');
                    sessionStorage.setItem('userName', user.displayName);
                    window.location.href = '../index.html';
                })
                .catch((error) => {
                    console.error('Login failed:', error);
                    // alert('Login failed: ' + error.message);
                    Swal.fire({
                        icon: "error",
                        title: "Oops...",
                        text: "Login failed: " + error.message,
                    });
                });
        });
    }
}

function handleLogout() {
    signOut(auth).then(() => {
        // alert('Logout successful!');
        Swal.fire({
            icon: "success",
            title: "Logout successful!",
            showConfirmButton: false,
            timer: 1500,
          }).then(() => {
            sessionStorage.removeItem('loggedIn');
            sessionStorage.removeItem('userName');
            window.location.href = '../../index.html';
          });
    }).catch((error) => {
        console.error('Sign out error:', error);
        Swal.fire({
            icon: "error",
            title: "Oops...",
            text: "Sign out error: " + error.message,
        });
    });
}

export { handleLogout };