document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const authSection = document.getElementById('auth-section');
  const profileSection = document.getElementById('profile-section');
  const alertContainer = document.getElementById('alert-container');

  // User Profile Elements
  const userDisplayName = document.getElementById('user-display-name');
  const userIdDisplay = document.getElementById('user-id');
  const userEmailDisplay = document.getElementById('user-email-display');
  const updateNameInput = document.getElementById('update-name');
  const updateEmailInput = document.getElementById('update-email');

  // Forms and Buttons
  const updateForm = document.getElementById('update-form');
  const logoutBtn = document.getElementById('logout-btn');
  const deleteBtn = document.getElementById('delete-btn');

  // Base API URL
  const API_URL = 'http://localhost:5000/api/users';

  // Current logged in user state
  let currentUser = null;

  // Check if user is stored in localStorage
  const storedUser = localStorage.getItem('user');
  if (storedUser) {
    currentUser = JSON.parse(storedUser);
    showProfile();
  }

  // --- UI Helpers ---
  function showAlert(message, type = 'error') {
    alertContainer.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
    setTimeout(() => {
      alertContainer.innerHTML = '';
    }, 4000);
  }

  function switchTab(isLogin) {
    if (isLogin) {
      tabLogin.classList.add('active');
      tabRegister.classList.remove('active');
      loginForm.classList.remove('hidden');
      registerForm.classList.add('hidden');
    } else {
      tabRegister.classList.add('active');
      tabLogin.classList.remove('active');
      registerForm.classList.remove('hidden');
      loginForm.classList.add('hidden');
    }
    alertContainer.innerHTML = '';
  }

  function showProfile() {
    authSection.classList.add('hidden');
    profileSection.classList.remove('hidden');
    profileSection.classList.add('fade-in');
    
    // Populate Data
    userDisplayName.textContent = currentUser.name;
    userIdDisplay.textContent = currentUser._id;
    userEmailDisplay.textContent = currentUser.email;
    
    // Pre-fill update form
    updateNameInput.value = currentUser.name;
    updateEmailInput.value = currentUser.email;
  }

  function showAuth() {
    authSection.classList.remove('hidden');
    profileSection.classList.add('hidden');
    currentUser = null;
    localStorage.removeItem('user');
    switchTab(true); // Default to login
  }

  // --- Event Listeners ---

  // Tab switching
  tabLogin.addEventListener('click', () => switchTab(true));
  tabRegister.addEventListener('click', () => switchTab(false));

  // Logout
  logoutBtn.addEventListener('click', showAuth);

  // 1. REGISTER USER (CREATE)
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;

    try {
      const res = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();

      if (data.success) {
        showAlert('Registration successful! Please login.', 'success');
        registerForm.reset();
        switchTab(true);
      } else {
        showAlert(data.message || 'Registration failed');
      }
    } catch (err) {
      showAlert('Server error occurred');
    }
  });

  // 2. LOGIN USER (READ - Authentication)
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
      const res = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();

      if (data.success) {
        currentUser = data.data;
        localStorage.setItem('user', JSON.stringify(currentUser));
        showProfile();
        loginForm.reset();
      } else {
        showAlert(data.message || 'Login failed');
      }
    } catch (err) {
      showAlert('Server error occurred');
    }
  });

  // 3. UPDATE USER (UPDATE)
  updateForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = updateNameInput.value;
    const email = updateEmailInput.value;

    try {
      const res = await fetch(`${API_URL}/${currentUser._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email })
      });
      const data = await res.json();

      if (data.success) {
        currentUser = data.data;
        localStorage.setItem('user', JSON.stringify(currentUser));
        showProfile();
        showAlert('Profile updated successfully!', 'success');
      } else {
        showAlert(data.message || 'Update failed');
      }
    } catch (err) {
      showAlert('Server error occurred');
    }
  });

  // 4. DELETE USER (DELETE)
  deleteBtn.addEventListener('click', async () => {
    if (confirm('Are you absolutely sure you want to delete your account? This cannot be undone.')) {
      try {
        const res = await fetch(`${API_URL}/${currentUser._id}`, {
          method: 'DELETE'
        });
        const data = await res.json();

        if (data.success) {
          showAlert('Account deleted successfully', 'success');
          showAuth();
        } else {
          showAlert(data.message || 'Delete failed');
        }
      } catch (err) {
        showAlert('Server error occurred');
      }
    }
  });

});
