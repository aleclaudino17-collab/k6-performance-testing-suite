/**
 * @file lib/assertions.js
 * @description Checks reutilizáveis.
 */

import { check } from 'k6';

export function checkStatus200(response, label = 'status is 200') {
  check(response, { [label]: (r) => r.status === 200 });
}

export function checkBodyNotEmpty(response) {
  check(response, {
    'body is not empty': (r) => r.body && r.body.length > 0,
    'body length > 100 bytes': (r) => r.body && r.body.length > 100
  });
}

export function checkBodyContains(response, text) {
  check(response, {
    [`body contains "${text}"`]: (r) => r.body && r.body.includes(text)
  });
}

export function checkResponseTime(response, maxMs = 500) {
  check(response, {
    [`response time < ${maxMs}ms`]: (r) => r.timings.duration < maxMs
  });
}

export function validateHealthEndpoint(response) {
  check(response, {
    'health: status 200': (r) => r.status === 200,
    'health: body not empty': (r) => r.body && r.body.length > 0,
    'health: response time < 200ms': (r) => r.timings.duration < 200
  });
}

export function validateApiResponse(response) {
  check(response, {
    'API: status 200': (r) => r.status === 200,
    'API: content-type is JSON': (r) => r.headers['Content-Type'] && r.headers['Content-Type'].includes('application/json'),
    'API: body is valid JSON': (r) => {
      try { r.json(); return true; } catch (e) { return false; }
    },
    'API: response time < 300ms': (r) => r.timings.duration < 300
  });
}
