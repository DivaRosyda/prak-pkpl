const form = document.querySelector('form');
const emailInput = document.getElementById('floatingInput');
const passwordInput = document.getElementById('floatingPassword');

const dbName = 'userDB';
const dbVersion = 1;
let db;

const openDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(dbName, dbVersion);

    request.onerror = (event) => {
      reject(event.target.error);
    };

    request.onsuccess = (event) => {
      db = event.target.result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      db = event.target.result;
      const objectStore = db.createObjectStore('users', { keyPath: 'email' });
      objectStore.createIndex('name', 'name', { unique: false });
    };
  });
};

const addUser = (user) => {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['users'], 'readwrite');
    const objectStore = transaction.objectStore('users');
    const request = objectStore.add(user);

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = (event) => {
      reject(event.target.error);
    };
  });
};

const getUser = (email) => {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['users'], 'readonly');
    const objectStore = transaction.objectStore('users');
    const request = objectStore.get(email);

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = (event) => {
      reject(event.target.error);
    };
  });
};

if (document.getElementById('floatingName')) {
  const nameInput = document.getElementById('floatingName');
  const confirmPasswordInput = document.getElementById('floatingConfirmPassword');
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (passwordInput.value !== confirmPasswordInput.value) {
      alert('Passwords do not match!');
      return;
    }

    const user = {
      name: nameInput.value,
      email: emailInput.value,
      password: passwordInput.value,
    };

    try {
      await openDB();
      const userExists = await getUser(user.email);

      if (userExists) {
        alert('Email already registered!');
        return;
      }

      await addUser(user);
      window.location.href = 'login.html';
    } catch (error) {
      console.error('Registration failed:', error);
    }
  });
} else {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const email = emailInput.value;
    const password = passwordInput.value;

    try {
      await openDB();

      if (email === 'admin@gmail.com' && password === 'admin') {
        sessionStorage.setItem('loggedIn', 'true');
        sessionStorage.setItem('userName', 'Admin');
        window.location.href = '../page/dashboard_admin/dashboard_index.html';
        return;
      }

      const user = await getUser(email);

      if (user && user.password === password) {
        sessionStorage.setItem('loggedIn', 'true');
        sessionStorage.setItem('userName', user.name);
        window.location.href = '../index.html';
      } else {
        alert('Invalid email or password!');
      }
    } catch (error) {
      console.error('Login failed:', error);
    }
  });
}
