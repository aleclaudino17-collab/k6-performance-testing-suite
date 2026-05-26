/**
 * @file scenarios/spike.test.js
 * @description SPIKE TEST — Surto de 10.000 VUs em segundos.
 */

import { sleep } from 'k6';
import { Thresholds } from '../config/thresholds.js';
import { ENV } from '../config/environments.js';
import { httpGet } from '../lib/http-client.js';

export const options = {
  scenarios: {
    spike_instant: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '10s', target: 10000 },
        { duration: '30s', target: 10000 },
        { duration: '10s', target: 0 }
      ],
      exec: 'spikeEndpoint'
    }
  },
  thresholds: {
    ...Thresholds.spike,
    http_req_failed: ['rate<<0.10']
  }
};

export function spikeEndpoint() {
  const response = httpGet(ENV.endpoints.health, {
    tags: { scenario: 'spike', endpoint: 'spike_health' }
  });
  if (response.status === 200) {
    // Sistema resistente ao pico
  }
}
