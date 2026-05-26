/**
 * @file scenarios/load.test.js
 * @description LOAD TEST — 100 VUs com ramping gradual.
 */

import { sleep } from 'k6';
import { Thresholds } from '../config/thresholds.js';
import { ENV } from '../config/environments.js';
import { httpGet, httpPost } from '../lib/http-client.js';
import { validateApiResponse, checkStatus200, checkBodyNotEmpty } from '../lib/assertions.js';

export const options = {
  scenarios: {
    load_ramping: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '2m', target: 25 },
        { duration: '3m', target: 50 },
        { duration: '5m', target: 100 },
        { duration: '5m', target: 100 },
        { duration: '3m', target: 50 },
        { duration: '2m', target: 0 }
      ],
      exec: 'loadMainFlow'
    },
    load_constant_rate: {
      executor: 'constant-arrival-rate',
      rate: 30,
      timeUnit: '1s',
      duration: '10m',
      preAllocatedVUs: 50,
      maxVUs: 100,
      startTime: '2m',
      exec: 'loadApiEndpoint'
    }
  },
  thresholds: Thresholds.load
};

export function loadMainFlow() {
  const healthRes = httpGet(ENV.endpoints.health);
  checkStatus200(healthRes, 'load: health status 200');
  sleep(Math.random() * 2 + 1);

  const contactsRes = httpGet(ENV.endpoints.contacts);
  checkStatus200(contactsRes, 'load: contacts status 200');
  checkBodyNotEmpty(contactsRes);
  sleep(Math.random() * 3 + 2);

  const apiRes = httpGet(ENV.endpoints.apiGet, {
    tags: { scenario: 'load', endpoint: 'api_get' }
  });
  validateApiResponse(apiRes);
  sleep(1);
}

export function loadApiEndpoint() {
  const payload = {
    timestamp: new Date().toISOString(),
    testId: `load-${__VU}-${__ITER}`
  };
  const response = httpPost(ENV.endpoints.apiPost, payload, {
    tags: { scenario: 'load', endpoint: 'api_post' }
  });
  check(response, {
    'load: POST status 200': (r) => r.status === 200,
    'load: POST response time < 200ms': (r) => r.timings.duration < 200
  });
}
