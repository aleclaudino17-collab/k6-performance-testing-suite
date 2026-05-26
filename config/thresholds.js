/**
 * @file config/thresholds.js
 * @description Thresholds (SLOs) reutilizáveis por tipo de teste.
 */

export const Thresholds = {
  universal: {
    http_req_failed: ['rate<<0.01'],
    checks: ['rate==1.0']
  },

  smoke: {
    http_req_duration: ['p(95)<100', 'p(99)<200'],
    http_req_failed: ['rate<<0.005'],
    checks: ['rate==1.0']
  },

  load: {
    http_req_duration: ['p(95)<200', 'p(99)<500', 'avg<<150'],
    http_req_failed: ['rate<<0.01'],
    http_reqs: ['rate>50'],
    checks: ['rate>0.99']
  },

  stress: {
    http_req_duration: ['p(95)<1000', 'p(99)<3000'],
    http_req_failed: ['rate<<0.05'],
    checks: ['rate>0.95']
  },

  spike: {
    http_req_duration: ['p(95)<2000', 'p(99)<5000'],
    http_req_failed: ['rate<<0.10'],
    checks: ['rate>0.90']
  }
};
