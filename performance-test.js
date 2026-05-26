/**
 * @file performance-test.js
 * @description SCRIPT PRINCIPAL — Orquestrador de Testes de Performance
 * 
 * AUTOR: Alexandre Claudino
 * STACK: k6 (JavaScript) + Grafana Cloud (Free Tier)
 * 
 * USO:
 *   k6 run --env SCENARIO=smoke performance-test.js
 *   k6 run --out cloud --env SCENARIO=smoke performance-test.js
 * 
 * CENÁRIOS: smoke | load | stress | spike
 */

import { sleep } from 'k6';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.2/index.js';

import { ENV } from './config/environments.js';
import { Thresholds } from './config/thresholds.js';
import { httpGet, httpPost } from './lib/http-client.js';
import { 
  validateHealthEndpoint, 
  validateApiResponse,
  checkStatus200,
  checkBodyNotEmpty,
  checkResponseTime 
} from './lib/assertions.js';

const SCENARIO = __ENV.SCENARIO || 'smoke';

const scenarioConfigs = {
  smoke: {
    executor: 'constant-vus',
    vus: 1,
    duration: '30s',
    thresholds: Thresholds.smoke
  },
  load: {
    executor: 'ramping-vus',
    stages: [
      { duration: '2m', target: 25 },
      { duration: '3m', target: 50 },
      { duration: '5m', target: 100 },
      { duration: '5m', target: 100 },
      { duration: '3m', target: 50 },
      { duration: '2m', target: 0 }
    ],
    thresholds: Thresholds.load
  },
  stress: {
    executor: 'ramping-vus',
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
    thresholds: Thresholds.stress
  },
  spike: {
    executor: 'ramping-vus',
    stages: [
      { duration: '10s', target: 10000 },
      { duration: '30s', target: 10000 },
      { duration: '10s', target: 0 }
    ],
    thresholds: Thresholds.spike
  }
};

const activeConfig = scenarioConfigs[SCENARIO] || scenarioConfigs.smoke;

export const options = {
  scenarios: {
    [SCENARIO]: {
      executor: activeConfig.executor,
      ...(activeConfig.vus && { vus: activeConfig.vus }),
      ...(activeConfig.duration && { duration: activeConfig.duration }),
      ...(activeConfig.stages && { stages: activeConfig.stages }),
      exec: 'main'
    }
  },
  thresholds: activeConfig.thresholds,
  tags: {
    project: 'k6-performance-suite',
    environment: ENV.baseUrl.includes('test.k6.io') ? 'test' : 'production',
    scenario: SCENARIO,
    triggered_by: __ENV.CI ? 'ci-cd' : 'manual'
  },
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)', 'p(99)']
};

export default function main() {
  switch (SCENARIO) {
    case 'smoke': runSmokeFlow(); break;
    case 'load': runLoadFlow(); break;
    case 'stress': runStressFlow(); break;
    case 'spike': runSpikeFlow(); break;
    default: runSmokeFlow();
  }
}

function runSmokeFlow() {
  const healthRes = httpGet(ENV.endpoints.health);
  validateHealthEndpoint(healthRes);
  sleep(1);
}

function runLoadFlow() {
  const healthRes = httpGet(ENV.endpoints.health);
  checkStatus200(healthRes, 'load: health 200');
  sleep(Math.random() * 2 + 1);

  const getRes = httpGet(ENV.endpoints.apiGet, {
    tags: { endpoint: 'api_get', type: 'load' }
  });
  validateApiResponse(getRes);
  sleep(Math.random() * 3 + 2);

  const postRes = httpPost(ENV.endpoints.apiPost, {
    test: 'load-test',
    timestamp: Date.now()
  }, {
    tags: { endpoint: 'api_post', type: 'load' }
  });
  checkStatus200(postRes, 'load: POST 200');
  checkResponseTime(postRes, 200);
  sleep(1);
}

function runStressFlow() {
  const res = httpGet(ENV.endpoints.apiGet, {
    tags: { endpoint: 'stress_api', type: 'stress' }
  });
  check(res, {
    'stress: status valid': (r) => r.status === 200 || r.status >= 500
  });
  sleep(0.5);
}

function runSpikeFlow() {
  const res = httpGet(ENV.endpoints.health, {
    tags: { endpoint: 'spike_health', type: 'spike' }
  });
  if (res.status === 200) {
    // Sistema resistente ao pico
  }
}

export function handleSummary(data) {
  const scenario = SCENARIO.toUpperCase();
  const thresholdsPassed = Object.values(data.metrics)
    .filter(m => m.thresholds)
    .every(m => Object.values(m.thresholds).every(t => t.ok));

  console.log(`\n${'='.repeat(60)}`);
  console.log(`  K6 PERFORMANCE TEST SUITE — RELATÓRIO FINAL`);
  console.log(`  Cenário: ${scenario}`);
  console.log(`  Ambiente: ${ENV.baseUrl}`);
  console.log(`  Status: ${thresholdsPassed ? '✅ APROVADO' : '❌ REPROVADO'}`);
  console.log(`${'='.repeat(60)}\n`);

  return {
    'stdout': textSummary(data, { indent: ' ', enableColors: true }),
    [`results/${scenario}-summary.json`]: JSON.stringify(data, null, 2),
    [`results/${scenario}-report.html`]: generateHtmlReport(data, scenario, thresholdsPassed)
  };
}

function generateHtmlReport(data, scenario, passed) {
  const metrics = data.metrics;
  const p95 = metrics.http_req_duration?.values['p(95)']?.toFixed(2) || 'N/A';
  const p99 = metrics.http_req_duration?.values['p(99)']?.toFixed(2) || 'N/A';
  const errorRate = (metrics.http_req_failed?.values.rate * 100).toFixed(2) || '0.00';
  const rps = metrics.http_reqs?.values.rate?.toFixed(2) || 'N/A';

  return `<!DOCTYPE html>
<html>
<head>
  <title>K6 Report - ${scenario}</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; }
    .header { background: ${passed ? '#22c55e' : '#ef4444'}; color: white; padding: 20px; border-radius: 8px; }
    .metric { background: #f3f4f6; padding: 15px; margin: 10px 0; border-radius: 6px; }
    .metric h3 { margin: 0 0 5px 0; color: #374151; }
    .metric p { margin: 0; font-size: 24px; font-weight: bold; color: #111827; }
  </style>
</head>
<body>
  <div class="header">
    <h1>🚀 Relatório de Performance — ${scenario}</h1>
    <p>Status: ${passed ? 'APROVADO' : 'REPROVADO'}</p>
  </div>
  <div class="metric"><h3>Latência P95</h3><p>${p95} ms</p></div>
  <div class="metric"><h3>Latência P99</h3><p>${p99} ms</p></div>
  <div class="metric"><h3>Taxa de Erro</h3><p>${errorRate}%</p></div>
  <div class="metric"><h3>Throughput (RPS)</h3><p>${rps} req/s</p></div>
  <p style="margin-top: 30px; color: #6b7280; font-size: 12px;">
    Gerado por k6 Performance Testing Suite | Grafana Cloud Integration
  </p>
</body>
</html>`;
}
