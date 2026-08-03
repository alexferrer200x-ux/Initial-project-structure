import http from 'k6/http';
import { check } from 'k6';

export const options = {
  vus: 1,
  iterations: 1,
};

export default function () {
  const base =
    __ENV.API_URL || 'http://localhost:3000/api';

  console.log(`Testing API: ${base}`);

  // Health check
  const health = http.get(`${base}/health`);

  console.log(`HEALTH STATUS: ${health.status}`);
  console.log(`HEALTH BODY: ${health.body}`);

  check(health, {
    'health 200': (r) => r.status === 200,
  });

  // Test user
  const userId = '69daf5120fa228039b77995d';

  const user = http.get(`${base}/users/${userId}`);

  console.log(`USER STATUS: ${user.status}`);
  console.log(`USER BODY: ${user.body}`);

  check(user, {
    'user endpoint returns 200': (r) =>
      r.status === 200,
  });
}