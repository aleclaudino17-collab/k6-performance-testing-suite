/**
 * @file scenarios/smoke.test.js
 * @description SMOKE TEST — Validação de baseline com 1 VU.
 */

import { sleep } from 'k6';
import { Thresholds } from '../config/thresholds.js';
import { ENV } from '../config/environments.js';
import { httpGet } from '../lib/http-client.js';
import { validateHealthEndpoint } from '../lib/assertions.js';

export const options = {
  scenarios: {
    smoke_health: {
      executor: 'constant-vus',
      vus: 1,
      duration: '30s',
      exec: 'smokeHealthCheck'
    },
    smoke_api: {
      executor: 'constant-vus',
      vus: 1,
      duration: '30s',
      startTime: '5s',
      exec: 'smokeApiCheck'
    }
  },
  thresholds: {
    ...Thresholds.smoke,
    http_req_failed: [{
      threshold: 'rate<<0.005',
      abortOnFail: true,
      delayAbortEval: '5s'
    }]
  }
};

export function smokeHealthCheck() {
  const response = httpGet(ENV.endpoints.health);
  validateHealthEndpoint(response);
  sleep(1);
}

export function smokeApiCheck() {
  const response = httpGet(ENV.endpoints.apiGet, {
    tags: { scenario: 'smoke', endpoint: 'api_get' }
  });
  check(response, {
    'smoke: status 200': (r) => r.status === 200,
    'smoke: body has origin': (r) => r.body && r.body.includes('origin'),
    'smoke: response time < 100ms': (r) => r.timings.duration < 100
  });
  sleep(1);
}
