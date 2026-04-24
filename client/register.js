const API_URL = 'http://localhost:5000/api/auth';

const registerForm = document.getElementById('registerForm');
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
  const generalError = document.getElementById('generalError');
  if (generalError) {
    generalError.textContent = '';
    generalError.classList.remove('show');
  }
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

  // First Name validation
  if (!data.firstName || data.firstName.trim().length === 0) {
    showError('firstName', 'First name is required');
    isValid = false;
  } else if (data.firstName.length > 50) {
    showError('firstName', 'First name cannot exceed 50 characters');
    isValid = false;
  }

  // Last Name validation
  if (!data.lastName || data.lastName.trim().length === 0) {
    showError('lastName', 'Last name is required');
    isValid = false;
  } else if (data.lastName.length > 50) {
    showError('lastName', 'Last name cannot exceed 50 characters');
    isValid = false;
  }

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
  } else if (data.password.length < 6) {
    showError('password', 'Password must be at least 6 characters');
    isValid = false;
  }

  // Confirm password validation
  if (data.password !== data.passwordConfirm) {
    showError('passwordConfirm', 'Passwords do not match');
    isValid = false;
  }

  return isValid;
}

// Handle form submission
registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const formData = {
    firstName: document.getElementById('firstName').value,
    lastName: document.getElementById('lastName').value,
    email: document.getElementById('email').value,
    password: document.getElementById('password').value,
    passwordConfirm: document.getElementById('passwordConfirm').value,
  };

  // Validate form
  if (!validateForm(formData)) {
    return;
  }

  try {
    const response = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData),
      credentials: 'include',
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Registration failed');
    }

    // Store token in localStorage
    if (data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    }

    // Show success message and redirect
    alert('Registration successful! Redirecting to profile...');
    window.location.href = 'profile.html';
  } catch (error) {
    showError('general', error.message || 'Registration failed. Please try again.');
  }
});
