import http from 'k6/http';
import { sleep, check, group } from 'k6';
import { Trend, Rate, Counter } from 'k6/metrics';

// Custom metrics
const postDuration = new Trend('post_duration');
const loginDuration = new Trend('login_duration');
const errorRate = new Rate('error_rate');
const successfulRequests = new Counter('successful_requests');
const failedRequests = new Counter('failed_requests');

export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '1m', target: 20 },
    { duration: '2m', target: 50 },
    { duration: '1m', target: 20 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<500'],
    'post_duration': ['p(95)<1000'],
    'login_duration': ['p(95)<2000'],
    error_rate: ['rate<0.05'],
  },
};

const BASE_URL = 'http://localhost:3000';

// Your actual users from the database
const USERS = [
  { 
    email: 'admin@test.com', 
    password: 'admin123', // You'll need the actual password
    name: 'Admin User09',
    role: 'admin'
  },
  { 
    email: 'coke@coke.com', 
    password: 'coke123', // You'll need the actual password
    name: 'coke',
    role: 'user'
  },
  { 
    email: 'test@account.com', 
    password: 'testaccount', // You'll need the actual password
    name: 'testaccount01',
    role: 'user'
  },
  { 
    email: 'Sample@account.com', 
    password: 'sampleaccount', // You'll need the actual password
    name: 'Sample Account',
    role: 'user'
  }
];

// Get a random user for each virtual user
function getRandomUser() {
  return USERS[Math.floor(Math.random() * USERS.length)];
}

function random(min, max) {
  return Math.random() * (max - min) + min;
}

function login(email, password) {
  const startTime = new Date();
  const loginRes = http.post(`${BASE_URL}/api/auth/login`, JSON.stringify({
    email: email,
    password: password,
  }), {
    headers: { 'Content-Type': 'application/json' },
  });
  
  loginDuration.add(new Date() - startTime);
  
  if (loginRes.status === 200) {
    const token = loginRes.json('token');
    return { token, email };
  }
  
  console.log(`Login failed for ${email}: Status ${loginRes.status}`);
  errorRate.add(1);
  failedRequests.add(1);
  return null;
}

function getAuthHeaders(token) {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  };
}

export default function () {
  // Get a random user for this iteration
  const user = getRandomUser();
  
  // Login with the random user
  const auth = login(user.email, user.password);
  
  if (!auth) {
    console.log(`Skipping iteration - login failed for ${user.email}`);
    sleep(2);
    return;
  }
  
  const headers = getAuthHeaders(auth.token);
  successfulRequests.add(1);
  
  const action = Math.random();
  
  if (action < 0.50) {
    group('Browse Operations', function() {
      const browseAction = Math.random();
      
      if (browseAction < 0.60) {
        const res = http.get(`${BASE_URL}/api/projects`, { headers });
        check(res, { 'get projects status 200': (r) => r.status === 200 });
        if (res.status === 200) successfulRequests.add(1);
        else errorRate.add(1);
      } else if (browseAction < 0.85) {
        const res = http.get(`${BASE_URL}/api/users/profile`, { headers });
        check(res, { 'get profile status 200': (r) => r.status === 200 });
        if (res.status === 200) successfulRequests.add(1);
        else errorRate.add(1);
      } else {
        const res = http.get(`${BASE_URL}/api/messages`, { headers });
        if (res.status === 200) successfulRequests.add(1);
        else errorRate.add(1);
      }
    });
  } else if (action < 0.80) {
    group('Create Operations', function() {
      const startTime = new Date();
      const createAction = Math.random();
      
      if (createAction < 0.60) {
        const res = http.post(`${BASE_URL}/api/projects`, JSON.stringify({
          title: `[LOAD TEST] ${user.name}'s Post ${Date.now()}`,
          description: 'This post was created during automated load testing',
          content: 'Load test content - feel free to delete this post',
          tags: ['load-test', 'automated'],
        }), { headers });
        
        postDuration.add(new Date() - startTime);
        check(res, { 'create project status 201': (r) => r.status === 201 });
        if (res.status === 201) successfulRequests.add(1);
        else errorRate.add(1);
      } else if (createAction < 0.85) {
        const res = http.post(`${BASE_URL}/api/comments`, JSON.stringify({
          projectId: '69cacdf5e28e77f04c30f0c5', // Using admin's first project as example
          comment: `Load test comment from ${user.name} at ${Date.now()}`,
        }), { headers });
        
        if (res.status === 200 || res.status === 201) successfulRequests.add(1);
        else errorRate.add(1);
      } else {
        const res = http.post(`${BASE_URL}/api/messages`, JSON.stringify({
          subject: `Load Test Message from ${user.name}`,
          message: 'This is an automated load test message. Please ignore.',
        }), { headers });
        
        if (res.status === 200 || res.status === 201) successfulRequests.add(1);
        else errorRate.add(1);
      }
    });
  } else {
    group('Update Operations', function() {
      const res = http.put(`${BASE_URL}/api/users/profile`, JSON.stringify({
        name: user.name, // Keep same name to avoid clutter
        lastLoadTest: new Date().toISOString(),
      }), { headers });
      
      check(res, { 'update profile status 200': (r) => r.status === 200 });
      if (res.status === 200) successfulRequests.add(1);
      else errorRate.add(1);
    });
  }
  
  sleep(random(1, 3));
}

export function setup() {
  console.log('🚀 Starting load test...');
  console.log(`📍 Base URL: ${BASE_URL}`);
  console.log(`👥 Available test users: ${USERS.length}`);
  USERS.forEach(u => console.log(`   - ${u.email} (${u.role})`));
  
  const healthCheck = http.get(`${BASE_URL}/api/projects`);
  if (healthCheck.status !== 200) {
    console.error(`❌ Backend not accessible at ${BASE_URL}`);
    return;
  }
  
  console.log('✅ Backend is accessible');
}