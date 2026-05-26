# 🚀 k6 Performance Testing Suite

[![k6 Smoke Test](https://github.com/aleclaudino17-collab/k6-performance-testing-suite/actions/workflows/k6-smoke-test.yml/badge.svg)](https://github.com/aleclaudino17-collab/k6-performance-testing-suite/actions/workflows/k6-smoke-test.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![k6 Version](https://img.shields.io/badge/k6-0.52.0-blue.svg)](https://k6.io)

> **Suite completa de testes de performance** construída com **k6 (JavaScript)** e integrada ao **Grafana Cloud** para visualização de métricas em tempo real. Ideal para portfólios de QA e Engenharia de Performance.

---

## 📋 Índice

- [Arquitetura](#-arquitetura)
- [Cenários de Teste](#-cenários-de-teste)
- [Thresholds & SLOs](#-thresholds--slos)
- [Como Executar](#-como-executar)
- [Integração Grafana Cloud](#-integração-grafana-cloud)
- [CI/CD GitHub Actions](#-cicd-github-actions)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Contato](#-contato)

---

## 🏗️ Arquitetura

```text
┌─────────────────┐     ┌──────────────┐     ┌─────────────────┐
│   VS Code / CI  │────▶│   k6 (JS)    │────▶│  Grafana Cloud  │
│  (GitHub Actions)│     │  Scenarios   │     │  (Dashboards)   │
└─────────────────┘     └──────────────┘     └─────────────────┘
         │                       │
         ▼                       ▼
   ┌──────────┐           ┌──────────────┐
   │  Smoke   │           │   Metrics    │
   │  Load    │           │  (Prometheus)│
   │  Stress  │           └──────────────┘
   │  Spike   │
   └──────────┘
```

**Stack Tecnológica:**
- **k6** — Engine de testes de carga em JavaScript (open-source)
- **Grafana Cloud** — Observabilidade e dashboards em tempo real (free tier: 500 VUh/mês)
- **GitHub Actions** — CI/CD automatizado com quality gates de performance

---

## 🎯 Cenários de Teste

| Cenário | VUs Máx | Duração | Objetivo | Thresholds |
|---------|---------|---------|----------|------------|
| **Smoke** | 1 | 30s | Validar baseline do sistema | p95 < 100ms, erro < 0.5% |
| **Load** | 100 | ~20m | Simular carga de produção real | p95 < 200ms, erro < 1% |
| **Stress** | 1.000 | ~20m | Encontrar ponto de ruptura | p95 < 1000ms, erro < 5% |
| **Spike** | 10.000 | 50s | Simular surto repentino (flash sale) | p95 < 2000ms, erro < 10% |

> ⚠️ **Grafana Cloud Free** limita a **50 VUs simultâneos** e **500 VUh/mês**. Para cenários Load (100 VUs), Stress (1000 VUs) e Spike (10000 VUs), execute **localmente** ou utilize o plano Pro.

---

## 🚦 Thresholds & SLOs

Os thresholds são os **quality gates** que transformam testes de carga em validações objetivas de SLOs (Service Level Objectives):

```javascript
// Exemplo de thresholds rigorosos
thresholds: {
  http_req_duration: ['p(95)<200', 'p(99)<500'],  // Latência
  http_req_failed: ['rate<<0.01'],                  // Disponibilidade 99%
  checks: ['rate==1.0']                            // Zero bugs funcionais
}
```

Se qualquer threshold for violado, o k6 retorna **exit code ≠ 0**, falhando o pipeline CI/CD automaticamente.

---

## 🚀 Como Executar

### Pré-requisitos

```bash
# macOS
brew install k6

# Windows (winget)
winget install k6

# Linux
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C202E48425
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update
sudo apt-get install k6
```

### Execução Local

```bash
# Clone o repositório
git clone https://github.com/aleclaudino17-collab/k6-performance-testing-suite.git
cd k6-performance-testing-suite

# Smoke Test (rápido — 30 segundos)
npm run test:smoke
# ou: k6 run --env SCENARIO=smoke performance-test.js

# Load Test (carga realista — ~20 minutos)
npm run test:load

# Stress Test (encontra ruptura — ~20 minutos)
npm run test:stress

# Spike Test (pico extremo — 50 segundos)
npm run test:spike
```

### Variáveis de Ambiente

```bash
# Alterar URL do sistema sob teste
export BASE_URL=https://sua-api.com

# Modo estrito (thresholds mais rigorosos)
export STRICT_MODE=true

# Executar cenário específico
export SCENARIO=load
```

---

## ☁️ Integração Grafana Cloud

### 1. Obter Token

Acesse [grafana.com/profile/api-keys](https://grafana.com/profile/api-keys) e gere um token de API.

### 2. Configurar

```bash
export K6_CLOUD_TOKEN=grc_seu_token_aqui
```

### 3. Executar com Streaming

```bash
# Streaming em tempo real para o Grafana Cloud
k6 run --out cloud --env SCENARIO=smoke performance-test.js

# Ou executar diretamente na infraestrutura cloud (distribuído)
k6 cloud --env SCENARIO=load performance-test.js
```

### 4. Visualizar Dashboards

Após a execução, acesse seu dashboard no Grafana Cloud para visualizar:
- Latência percentil (p50, p95, p99)
- Taxa de erro em tempo real
- Throughput (RPS)
- Comparação histórica entre execuções

---

## 🔄 CI/CD GitHub Actions

O pipeline executa automaticamente o **Smoke Test** a cada push na `main`, agindo como **quality gate de performance**:

```yaml
# .github/workflows/k6-smoke-test.yml
- name: 🧪 Run Smoke Test
  run: k6 run --env SCENARIO=smoke performance-test.js
```

**Fluxo do Pipeline:**
1. Push na branch → Trigger do workflow
2. Instalação do k6 (action oficial Grafana)
3. Execução do smoke test (1 VU, 30s)
4. Se thresholds passarem → ✅ Merge permitido
5. Se thresholds falharem → ❌ Pipeline bloqueado

---

## 📁 Estrutura do Projeto

```
k6-performance-testing-suite/
├── .github/workflows/k6-smoke-test.yml  # CI/CD
├── config/
│   ├── environments.js                  # URLs e configs
│   └── thresholds.js                    # SLOs reutilizáveis
├── scenarios/
│   ├── smoke.test.js                    # 1 VU baseline
│   ├── load.test.js                     # 100 VUs ramping
│   ├── stress.test.js                   # 1000 VUs ruptura
│   └── spike.test.js                    # 10000 VUs pico
├── lib/
│   ├── http-client.js                   # Client modular
│   └── assertions.js                    # Checks reutilizáveis
├── performance-test.js                  # Entry point principal
├── package.json                         # Scripts npm
├── .env.example                         # Template de variáveis
└── README.md                            # Documentação
```

---

## 👤 Contato

**Alexandre Claudino**
- 💼 [LinkedIn](https://www.linkedin.com/in/alexandreclaudino)
- 🐙 [GitHub](https://github.com/aleclaudino17-collab)

---

> *"Performance não é um recurso, é um requisito."* — Steve Souders
