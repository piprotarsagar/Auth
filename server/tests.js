// Test cases for User Registration System

// Note: Use a testing framework like Jest or Mocha to run these tests
// Example: npm test

describe('User Registration System Tests', () => {
  const API_URL = 'http://localhost:5000/api/auth';

  // Registration Tests
  describe('POST /api/auth/register', () => {
    test('Should register a new user with valid data', async () => {
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: `john${Date.now()}@example.com`,
        password: 'password123',
        passwordConfirm: 'password123',
      };

      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      expect(response.status).toBe(201);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.token).toBeDefined();
      expect(data.user.email).toBe(userData.email);
    });

    test('Should reject registration with missing fields', async () => {
      const userData = {
        firstName: 'John',
        email: 'john@example.com',
        // Missing lastName, password, passwordConfirm
      };

      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.success).toBe(false);
    });

    test('Should reject registration with mismatched passwords', async () => {
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: `john${Date.now()}@example.com`,
        password: 'password123',
        passwordConfirm: 'password456',
      };

      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.message).toContain('Passwords do not match');
    });

    test('Should reject duplicate email registration', async () => {
      const email = `duplicate${Date.now()}@example.com`;
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: email,
        password: 'password123',
        passwordConfirm: 'password123',
      };

      // First registration
      await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      // Second registration with same email
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.message).toContain('Email already registered');
    });

    test('Should reject password with less than 6 characters', async () => {
      const userData = {
        firstName: 'John',
        lastName: 'Doe',
        email: `john${Date.now()}@example.com`,
        password: 'pass',
        passwordConfirm: 'pass',
      };

      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.message).toContain('at least 6 characters');
    });
  });

  // Login Tests
  describe('POST /api/auth/login', () => {
    let testUser = {
      email: `logintest${Date.now()}@example.com`,
      password: 'password123',
    };

    beforeAll(async () => {
      // Create a test user
      await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: 'Test',
          lastName: 'User',
          email: testUser.email,
          password: testUser.password,
          passwordConfirm: testUser.password,
        }),
      });
    });

    test('Should login with valid credentials', async () => {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: testUser.email,
          password: testUser.password,
        }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.token).toBeDefined();
    });

    test('Should reject login with invalid email', async () => {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'nonexistent@example.com',
          password: 'password123',
        }),
      });

      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.message).toContain('Invalid credentials');
    });

    test('Should reject login with invalid password', async () => {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: testUser.email,
          password: 'wrongpassword',
        }),
      });

      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.message).toContain('Invalid credentials');
    });

    test('Should reject login with missing credentials', async () => {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: testUser.email }),
      });

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.success).toBe(false);
    });
  });

  // Profile Tests
  describe('GET /api/auth/me', () => {
    let token;

    beforeAll(async () => {
      const email = `profiletest${Date.now()}@example.com`;
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: 'Profile',
          lastName: 'Test',
          email: email,
          password: 'password123',
          passwordConfirm: 'password123',
        }),
      });
      const data = await response.json();
      token = data.token;
    });

    test('Should fetch user profile with valid token', async () => {
      const response = await fetch(`${API_URL}/me`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.user).toBeDefined();
      expect(data.user.email).toBeDefined();
    });

    test('Should reject request without token', async () => {
      const response = await fetch(`${API_URL}/me`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      expect(response.status).toBe(401);
    });
  });

  // Update Profile Tests
  describe('PUT /api/auth/updateprofile', () => {
    let token;

    beforeAll(async () => {
      const email = `updatetest${Date.now()}@example.com`;
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: 'Update',
          lastName: 'Test',
          email: email,
          password: 'password123',
          passwordConfirm: 'password123',
        }),
      });
      const data = await response.json();
      token = data.token;
    });

    test('Should update user profile', async () => {
      const response = await fetch(`${API_URL}/updateprofile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: 'Updated',
          lastName: 'Name',
          phoneNumber: '1234567890',
          bio: 'Updated bio',
        }),
      });

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.user.firstName).toBe('Updated');
      expect(data.user.lastName).toBe('Name');
    });
  });

  // Logout Tests
  describe('POST /api/auth/logout', () => {
    test('Should logout successfully', async () => {
      const response = await fetch(`${API_URL}/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.success).toBe(true);
    });
  });
});
