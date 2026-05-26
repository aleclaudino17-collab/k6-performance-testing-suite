/**
 * @file config/environments.js
 * @description Configuração centralizada de ambientes.
 */

export const ENV = {
  baseUrl: __ENV.BASE_URL || 'https://test.k6.io',

  endpoints: {
    health: '/health.php',
    contacts: '/contacts.php',
    login: '/login.php',
    news: '/news.php',
    apiGet: 'https://httpbin.org/get',
    apiPost: 'https://httpbin.org/post'
  },

  defaultHeaders: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    'User-Agent': 'k6-performance-suite/1.0'
  }
};
