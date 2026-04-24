const API_URL = 'http://localhost:5000/api/auth';

const profileCard = document.getElementById('profileCard');
const editForm = document.getElementById('editForm');
const editBtn = document.getElementById('editBtn');
const cancelBtn = document.getElementById('cancelBtn');
const updateProfileForm = document.getElementById('updateProfileForm');
const logoutBtn = document.getElementById('logoutBtn');
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');

let currentUser = null;

// Check if user is logged in
function checkAuth() {
  const token = localStorage.getItem('token');
  if (!token) {
    alert('Please log in first');
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

// Hamburger menu toggle
hamburger.addEventListener('click', () => {
  navMenu.classList.toggle('active');
});

// Get auth token
function getToken() {
  return localStorage.getItem('token');
}

// Fetch user profile
async function fetchUserProfile() {
  try {
    const token = getToken();
    const response = await fetch(`${API_URL}/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch profile');
    }

    currentUser = data.user;
    displayProfile(currentUser);
  } catch (error) {
    console.error('Error:', error);
    alert('Failed to load profile. Please log in again.');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
  }
}

// Display user profile
function displayProfile(user) {
  document.getElementById('fullName').textContent = `${user.firstName} ${user.lastName}`;
  document.getElementById('email').textContent = user.email;
  document.getElementById('phoneNumber').textContent = user.phoneNumber || '-';
  document.getElementById('bio').textContent = user.bio || '-';

  if (user.createdAt) {
    const date = new Date(user.createdAt);
    document.getElementById('joinDate').textContent = date.toLocaleDateString();
  }

  // Set form values for editing
  document.getElementById('editFirstName').value = user.firstName;
  document.getElementById('editLastName').value = user.lastName;
  document.getElementById('editPhoneNumber').value = user.phoneNumber || '';
  document.getElementById('editBio').value = user.bio || '';
}

// Show edit form
editBtn.addEventListener('click', () => {
  profileCard.style.display = 'none';
  editForm.style.display = 'block';
});

// Hide edit form
cancelBtn.addEventListener('click', () => {
  profileCard.style.display = 'block';
  editForm.style.display = 'none';
});

// Handle profile update
updateProfileForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const formData = {
    firstName: document.getElementById('editFirstName').value,
    lastName: document.getElementById('editLastName').value,
    phoneNumber: document.getElementById('editPhoneNumber').value,
    bio: document.getElementById('editBio').value,
  };

  try {
    const token = getToken();
    const response = await fetch(`${API_URL}/updateprofile`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(formData),
      credentials: 'include',
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to update profile');
    }

    currentUser = data.user;
    displayProfile(currentUser);
    alert('Profile updated successfully!');
    profileCard.style.display = 'block';
    editForm.style.display = 'none';
  } catch (error) {
    console.error('Error:', error);
    alert('Failed to update profile: ' + error.message);
  }
});

// Handle logout
logoutBtn.addEventListener('click', async (e) => {
  e.preventDefault();

  try {
    const response = await fetch(`${API_URL}/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Logout failed');
    }

    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    alert('Logged out successfully!');
    window.location.href = 'login.html';
  } catch (error) {
    console.error('Error:', error);
    alert('Logout failed: ' + error.message);
  }
});

// Initialize page
if (checkAuth()) {
  fetchUserProfile();
}
