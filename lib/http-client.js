/**
 * @file lib/http-client.js
 * @description Client HTTP modular.
 */

import http from 'k6/http';
import { ENV } from '../config/environments.js';

export function httpGet(endpoint, params = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${ENV.baseUrl}${endpoint}`;
  const defaultParams = {
    headers: ENV.defaultHeaders,
    tags: { endpoint: endpoint.replace(/^\//, '').split('.')[0] || 'unknown' },
    timeout: '10s'
  };
  return http.get(url, { ...defaultParams, ...params });
}

export function httpPost(endpoint, payload, params = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${ENV.baseUrl}${endpoint}`;
  const defaultParams = {
    headers: ENV.defaultHeaders,
    tags: { endpoint: endpoint.replace(/^\//, '').split('.')[0] || 'unknown' },
    timeout: '10s'
  };
  return http.post(url, JSON.stringify(payload), { ...defaultParams, ...params });
}
