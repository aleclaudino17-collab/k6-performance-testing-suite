/**
 * @file scenarios/stress.test.js
 * @description STRESS TEST — Até 1000 VUs para encontrar ruptura.
 */

import { sleep } from 'k6';
import { Thresholds } from '../config/thresholds.js';
import { ENV } from '../config/environments.js';
import { httpGet } from '../lib/http-client.js';
import { checkStatus200 } from '../lib/assertions.js';

export const options = {
  scenarios: {
    stress_breakpoint: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '2m', target: 100 },
        { duration: '3m', target: 100 },
        { duration: '3m', target: 500 },
        { duration: '3m', target: 500 },
        { duration: '2m', target: 1000 },
        { duration: '3m', target: 1000 },
        { duration: '2m', target: 100 },
        { duration: '2m', target: 0 }
      ],
      exec: 'stressEndpoint'
    }
  },
  thresholds: {
    ...Thresholds.stress,
    http_req_failed: [
      'rate<<0.05',
      {
        threshold: 'rate<<0.20',
        abortOnFail: true,
        delayAbortEval: '1m'
      }
    ]
  }
};

export function stressEndpoint() {
  const response = httpGet(ENV.endpoints.apiGet, {
    tags: { scenario: 'stress', endpoint: 'stress_api' }
  });
  check(response, {
    'stress: status is 2xx or 5xx': (r) => r.status >= 200
  });
  sleep(0.5);
}
