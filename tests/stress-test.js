import http from 'k6/http';
import { sleep, check } from 'k6';

export const options = {
  stages: [
    { duration: '1m', target: 50 },
    { duration: '1m', target: 100 },
    { duration: '1m', target: 150 },
    { duration: '1m', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.05'], // allow some failure under stress
  },
};

const BASE_URL = 'http://localhost:3000';

function random(min, max) {
  return Math.random() * (max - min) + min;
}

// Function to login and get token
function login(email, password) {
  const loginRes = http.post(`${BASE_URL}/api/auth/login`, JSON.stringify({
    email: email,
    password: password,
  }), {
    headers: { 'Content-Type': 'application/json' },
  });
  
  if (loginRes.status === 200) {
    const token = loginRes.json('token');
    return token;
  }
  return null;
}

export default function () {
  // Login with stress test user
  const token = login('stress@test.com', '123456');
  
  if (!token) {
    console.error('Login failed, skipping iteration');
    sleep(1);
    return;
  }
  
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  };
  
  const action = Math.random();

  // 🔥 HEAVY BROWSING (still included)
  if (action < 0.40) {
    const res = http.get(`${BASE_URL}/api/projects`, { headers });
    check(res, { 'browse status 200': (r) => r.status === 200 });
  }
  // 🔥 PROFILE ACCESS (moderate stress)
  else if (action < 0.55) {
    const res = http.get(`${BASE_URL}/api/users/profile`, { headers });
    check(res, { 'profile status 200': (r) => r.status === 200 });
  }
  // 🔥 CREATE POSTS WITH IMAGE (heavy operation)
  else if (action < 0.75) {
    const res = http.post(`${BASE_URL}/api/projects`, JSON.stringify({
      title: `Stress Test Post ${Date.now()}`,
      description: 'This post simulates heavy content',
      content: 'Stress test content with heavy load simulation',
    }), { headers });
    check(res, { 'create post status 201': (r) => r.status === 201 || r.status === 200 });
  }
  // 🔥 COMMENTS (HIGH WRITE LOAD)
  else if (action < 0.90) {
    const res = http.post(`${BASE_URL}/api/comments`, JSON.stringify({
      postId: '123',
      comment: `Stress test comment spam ${Date.now()}`,
    }), { headers });
    check(res, { 'create comment status 200': (r) => r.status === 200 || r.status === 201 });
  }
  // 🔥 MESSAGES (DB WRITE HEAVY)
  else {
    const res = http.post(`${BASE_URL}/api/messages`, JSON.stringify({
      subject: `Stress Report ${Date.now()}`,
      message: 'System behavior under load test',
    }), { headers });
    check(res, { 'send message status 200': (r) => r.status === 200 || r.status === 201 });
  }

  sleep(random(0.5, 1.5)); // less delay = more stress
}