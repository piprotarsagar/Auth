const API_URL = 'http://localhost:5000/api/auth';

const loginForm = document.getElementById('loginForm');
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');

// Hamburger menu toggle
hamburger.addEventListener('click', () => {
  navMenu.classList.toggle('active');
});

// Clear error messages
function clearErrors() {
  document.querySelectorAll('.error').forEach(error => {
    error.textContent = '';
    error.classList.remove('show');
  });
}

// Show error message
function showError(fieldName, message) {
  const errorElement = document.getElementById(`${fieldName}Error`);
  if (errorElement) {
    errorElement.textContent = message;
    errorElement.classList.add('show');
  }
}

// Validate form inputs
function validateForm(data) {
  clearErrors();
  let isValid = true;

  // Email validation
  const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
  if (!data.email || !emailRegex.test(data.email)) {
    showError('email', 'Please provide a valid email address');
    isValid = false;
  }

  // Password validation
  if (!data.password) {
    showError('password', 'Password is required');
    isValid = false;
  }

  return isValid;
}

// Handle form submission
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const formData = {
    email: document.getElementById('email').value,
    password: document.getElementById('password').value,
  };

  // Validate form
  if (!validateForm(formData)) {
    return;
  }

  try {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData),
      credentials: 'include',
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Login failed');
    }

    // Store token in localStorage
    if (data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    }

    // Show success message and redirect
    alert('Login successful! Redirecting to profile...');
    window.location.href = 'profile.html';
  } catch (error) {
    showError('general', error.message || 'Login failed. Please try again.');
  }
});
